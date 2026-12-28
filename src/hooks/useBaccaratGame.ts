import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnimationSpeed,
  Card,
  DeckCount,
  GamePhase,
  GameSettings,
  RoundResult,
  ShoeState,
} from '../game/types.ts';
import { calculateHandScore } from '../game/logic/cardUtils.ts';
import { buildAllRoadmaps } from '../game/logic/roadmaps.ts';
import { calculateStatistics } from '../game/logic/statistics.ts';
import {
  canDealAnotherRound,
  createShoe,
  getRemainingCards,
  getShoeProgress,
} from '../game/engine/shoe.ts';
import { buildDealSteps, executeRoundFromShoe } from '../game/engine/stateMachine.ts';
import {
  clearPersistedState,
  DEFAULT_SETTINGS,
  loadPersistedState,
  savePersistedState,
} from '../game/engine/storage.ts';
import { audioEngine } from '../game/engine/audioEngine.ts';

const SPEED_MS: Record<AnimationSpeed, { step: number; flip: number; dealSec: number }> = {
  slow: { step: 780, flip: 420, dealSec: 0.56 },
  normal: { step: 470, flip: 250, dealSec: 0.34 },
  fast: { step: 230, flip: 120, dealSec: 0.2 },
  instant: { step: 0, flip: 0, dealSec: 0.08 },
};

export interface TableCardSlot {
  card: Card;
  revealed: boolean;
  isThirdCard: boolean;
}

export function useBaccaratGame() {
  const initialState = useMemo(() => {
    const saved = loadPersistedState();
    if (saved) return saved;
    const settings = DEFAULT_SETTINGS;
    return {
      shoe: createShoe(settings.deckCount, 1, { autoBurn: settings.autoBurn }),
      history: [] as RoundResult[],
      lastRound: null as RoundResult | null,
      settings,
    };
  }, []);

  const [shoe, setShoe] = useState<ShoeState>(initialState.shoe);
  const [history, setHistory] = useState<RoundResult[]>(initialState.history);
  const [settings, setSettings] = useState<GameSettings>(initialState.settings);
  const [phase, setPhase] = useState<GamePhase>(
    canDealAnotherRound(initialState.shoe) ? 'IDLE' : 'SHOE_COMPLETE',
  );
  const [currentRound, setCurrentRound] = useState<RoundResult | null>(initialState.lastRound);
  const [replayingRoundNumber, setReplayingRoundNumber] = useState<number | null>(null);
  const [autoDeal, setAutoDeal] = useState(false);

  const [playerSlots, setPlayerSlots] = useState<TableCardSlot[]>(() =>
    initialState.lastRound
      ? initialState.lastRound.playerCards.map((c, idx) => ({
          card: c,
          revealed: true,
          isThirdCard: idx === 2,
        }))
      : [],
  );
  const [bankerSlots, setBankerSlots] = useState<TableCardSlot[]>(() =>
    initialState.lastRound
      ? initialState.lastRound.bankerCards.map((c, idx) => ({
          card: c,
          revealed: true,
          isThirdCard: idx === 2,
        }))
      : [],
  );

  // Refs to prevent stale closures and cleanly clear timers on unmount
  const timersRef = useRef<number[]>([]);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const shoeRef = useRef(shoe);
  shoeRef.current = shoe;
  const historyRef = useRef(history);
  historyRef.current = history;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  // Persist shoe, history, settings to localStorage whenever committed state changes
  useEffect(() => {
    savePersistedState({
      shoe,
      history,
      lastRound: currentRound,
      settings,
    });
  }, [shoe, history, currentRound, settings]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const getTiming = useCallback(() => {
    if (prefersReducedMotion || settingsRef.current.animationSpeed === 'instant') {
      return SPEED_MS.instant;
    }
    return SPEED_MS[settingsRef.current.animationSpeed];
  }, [prefersReducedMotion]);

  const animateRoundTimeline = useCallback(
    (round: RoundResult, isReplay: boolean, onComplete: () => void) => {
      clearTimers();
      const timing = getTiming();
      const steps = buildDealSteps(round);

      setPlayerSlots([]);
      setBankerSlots([]);

      if (timing.step === 0) {
        setPlayerSlots(
          round.playerCards.map((c, idx) => ({
            card: c,
            revealed: true,
            isThirdCard: idx === 2,
          })),
        );
        setBankerSlots(
          round.bankerCards.map((c, idx) => ({
            card: c,
            revealed: true,
            isThirdCard: idx === 2,
          })),
        );
        if (settingsRef.current.soundEnabled && !isReplay) {
          audioEngine.playRoundResult(round.outcome, round.isNatural, settingsRef.current.volume);
        }
        onComplete();
        return;
      }

      setPhase(isReplay ? 'REPLAYING' : 'DEALING_INITIAL');

      let cursorMs = 60;

      steps.forEach((step) => {
        const cardDelay = cursorMs;
        cursorMs += timing.step;

        schedule(() => {
          if (!isReplay && step.isThirdCard) {
            setPhase(step.target === 'PLAYER' ? 'PLAYER_THIRD' : 'BANKER_THIRD');
          }

          if (settingsRef.current.soundEnabled) {
            audioEngine.playCardDeal(settingsRef.current.volume);
          }

          const newSlot: TableCardSlot = {
            card: step.card,
            revealed: false,
            isThirdCard: step.isThirdCard,
          };

          if (step.target === 'PLAYER') {
            setPlayerSlots((prev) => [...prev, newSlot]);
          } else {
            setBankerSlots((prev) => [...prev, newSlot]);
          }
        }, cardDelay);

        schedule(() => {
          if (settingsRef.current.soundEnabled) {
            audioEngine.playCardFlip(settingsRef.current.volume);
          }
          if (step.target === 'PLAYER') {
            setPlayerSlots((prev) =>
              prev.map((slot) => (slot.card.id === step.card.id ? { ...slot, revealed: true } : slot)),
            );
          } else {
            setBankerSlots((prev) =>
              prev.map((slot) => (slot.card.id === step.card.id ? { ...slot, revealed: true } : slot)),
            );
          }
        }, cardDelay + timing.flip);
      });

      // Resolving pause before announcing outcome
      schedule(() => {
        if (!isReplay) setPhase('RESOLVING');
      }, cursorMs);

      schedule(() => {
        if (settingsRef.current.soundEnabled) {
          audioEngine.playRoundResult(round.outcome, round.isNatural, settingsRef.current.volume);
        }
        onComplete();
      }, cursorMs + Math.max(160, Math.round(timing.step * 0.45)));
    },
    [clearTimers, getTiming, schedule],
  );

  const dealHand = useCallback(() => {
    const activePhase = phaseRef.current;
    if (
      activePhase === 'DEALING_INITIAL' ||
      activePhase === 'PLAYER_THIRD' ||
      activePhase === 'BANKER_THIRD' ||
      activePhase === 'RESOLVING' ||
      activePhase === 'SHUFFLING' ||
      activePhase === 'REPLAYING'
    ) {
      return;
    }

    if (!canDealAnotherRound(shoeRef.current)) {
      setPhase('SHOE_COMPLETE');
      setAutoDeal(false);
      return;
    }

    const roundNumber = historyRef.current.length + 1;
    const { round, nextShoe } = executeRoundFromShoe(shoeRef.current, roundNumber);

    setReplayingRoundNumber(null);
    setShoe(nextShoe);
    setCurrentRound(round);

    animateRoundTimeline(round, false, () => {
      setHistory((prev) => [...prev, round]);
      setPhase(canDealAnotherRound(nextShoe) ? 'ROUND_COMPLETE' : 'SHOE_COMPLETE');
      if (!canDealAnotherRound(nextShoe)) {
        setAutoDeal(false);
      }
    });
  }, [animateRoundTimeline]);

  // Auto-deal loop when enabled
  useEffect(() => {
    if (!autoDeal) return;
    if (phase === 'SHOE_COMPLETE' || phase === 'SHUFFLING' || phase === 'REPLAYING') {
      setAutoDeal(false);
      return;
    }
    if (phase === 'IDLE' || phase === 'ROUND_COMPLETE') {
      const pauseMs =
        settings.animationSpeed === 'instant'
          ? 350
          : settings.animationSpeed === 'fast'
            ? 700
            : 1350;
      const id = window.setTimeout(() => {
        dealHand();
      }, pauseMs);
      return () => window.clearTimeout(id);
    }
  }, [autoDeal, phase, dealHand, settings.animationSpeed]);

  const startNewShoe = useCallback(
    (overrideDeckCount?: DeckCount) => {
      clearTimers();
      setAutoDeal(false);
      setReplayingRoundNumber(null);

      const deckCount = overrideDeckCount ?? settingsRef.current.deckCount;
      const nextShoeNumber = shoeRef.current.shoeNumber + 1;

      setPhase('SHUFFLING');
      setPlayerSlots([]);
      setBankerSlots([]);
      setCurrentRound(null);

      if (settingsRef.current.soundEnabled) {
        audioEngine.playShuffle(settingsRef.current.volume);
      }

      const freshShoe = createShoe(deckCount, nextShoeNumber, {
        autoBurn: settingsRef.current.autoBurn,
      });

      const shuffleMs =
        prefersReducedMotion || settingsRef.current.animationSpeed === 'instant' ? 0 : 620;

      schedule(() => {
        setShoe(freshShoe);
        setPhase('IDLE');
      }, shuffleMs);
    },
    [clearTimers, prefersReducedMotion, schedule],
  );

  const resetAll = useCallback(() => {
    clearTimers();
    setAutoDeal(false);
    setReplayingRoundNumber(null);
    clearPersistedState();

    const deckCount = settingsRef.current.deckCount;
    const freshShoe = createShoe(deckCount, 1, { autoBurn: settingsRef.current.autoBurn });
    setHistory([]);
    setCurrentRound(null);
    setPlayerSlots([]);
    setBankerSlots([]);
    setShoe(freshShoe);
    setPhase('IDLE');

    if (settingsRef.current.soundEnabled) {
      audioEngine.playShuffle(settingsRef.current.volume);
    }
  }, [clearTimers]);

  const replayRound = useCallback(
    (round: RoundResult) => {
      setAutoDeal(false);
      setReplayingRoundNumber(round.roundNumber);
      setCurrentRound(round);

      animateRoundTimeline(round, true, () => {
        setReplayingRoundNumber(null);
        setPhase(canDealAnotherRound(shoeRef.current) ? 'ROUND_COMPLETE' : 'SHOE_COMPLETE');
      });
    },
    [animateRoundTimeline],
  );

  const updateSettings = useCallback(
    (partial: Partial<GameSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        return next;
      });

      if (partial.deckCount && partial.deckCount !== settingsRef.current.deckCount) {
        startNewShoe(partial.deckCount);
      }
    },
    [startNewShoe],
  );

  const toggleAutoDeal = useCallback(() => {
    setAutoDeal((prev) => !prev);
  }, []);

  // Derived live displayed scores (only summing revealed cards so score doesn't spoil animation)
  const displayedPlayerScore = useMemo(() => {
    const revealedCards = playerSlots.filter((s) => s.revealed).map((s) => s.card);
    return revealedCards.length > 0 ? calculateHandScore(revealedCards) : null;
  }, [playerSlots]);

  const displayedBankerScore = useMemo(() => {
    const revealedCards = bankerSlots.filter((s) => s.revealed).map((s) => s.card);
    return revealedCards.length > 0 ? calculateHandScore(revealedCards) : null;
  }, [bankerSlots]);

  const roadmaps = useMemo(() => buildAllRoadmaps(history), [history]);
  const statistics = useMemo(() => calculateStatistics(history), [history]);
  const remainingCards = useMemo(() => getRemainingCards(shoe), [shoe]);
  const shoeProgress = useMemo(() => getShoeProgress(shoe), [shoe]);

  const isBusy =
    phase === 'DEALING_INITIAL' ||
    phase === 'PLAYER_THIRD' ||
    phase === 'BANKER_THIRD' ||
    phase === 'RESOLVING' ||
    phase === 'SHUFFLING' ||
    phase === 'REPLAYING';

  const dealDuration = getTiming().dealSec;

  return {
    shoe,
    history,
    settings,
    phase,
    isBusy,
    currentRound,
    replayingRoundNumber,
    autoDeal,
    playerSlots,
    bankerSlots,
    displayedPlayerScore,
    displayedBankerScore,
    roadmaps,
    statistics,
    remainingCards,
    shoeProgress,
    dealDuration,
    dealHand,
    startNewShoe,
    resetAll,
    replayRound,
    updateSettings,
    toggleAutoDeal,
  };
}
