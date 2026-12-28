import type { DealStep, GamePhase, RoundResult, ShoeState } from '../types.ts';
import { buildRoundResult, evaluateBaccaratHand } from '../logic/rules.ts';
import { canDealAnotherRound, drawCardFromShoe } from './shoe.ts';

/**
 * Valid phase transitions for the Baccarat game state machine.
 */
const ALLOWED_TRANSITIONS: Record<GamePhase, readonly GamePhase[]> = {
  IDLE: ['SHUFFLING', 'DEALING_INITIAL', 'REPLAYING', 'SHOE_COMPLETE'],
  SHUFFLING: ['IDLE', 'SHOE_COMPLETE'],
  DEALING_INITIAL: ['PLAYER_THIRD', 'BANKER_THIRD', 'RESOLVING', 'ROUND_COMPLETE', 'IDLE'],
  PLAYER_THIRD: ['BANKER_THIRD', 'RESOLVING', 'ROUND_COMPLETE', 'IDLE'],
  BANKER_THIRD: ['RESOLVING', 'ROUND_COMPLETE', 'IDLE'],
  RESOLVING: ['ROUND_COMPLETE', 'SHOE_COMPLETE', 'IDLE'],
  ROUND_COMPLETE: ['DEALING_INITIAL', 'SHUFFLING', 'REPLAYING', 'SHOE_COMPLETE', 'IDLE'],
  REPLAYING: ['ROUND_COMPLETE', 'IDLE', 'SHOE_COMPLETE'],
  SHOE_COMPLETE: ['SHUFFLING', 'IDLE', 'REPLAYING'],
};

export function canTransition(from: GamePhase, to: GamePhase): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function transitionPhase(from: GamePhase, to: GamePhase): GamePhase {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid state transition: ${from} -> ${to}`);
  }
  return to;
}

/**
 * Authoritatively deals and evaluates one complete round from the shoe BEFORE any animation runs.
 * Standard dealing order: Player 1, Banker 1, Player 2, Banker 2, optional Player 3, optional Banker 3.
 */
export function executeRoundFromShoe(
  shoe: ShoeState,
  roundNumber: number,
  timestamp: number = Date.now(),
): {
  round: RoundResult;
  nextShoe: ShoeState;
  steps: DealStep[];
} {
  if (!canDealAnotherRound(shoe)) {
    throw new Error('Shoe requires reshuffle before dealing another round.');
  }

  let currentShoe = shoe;
  const pull = () => {
    const res = drawCardFromShoe(currentShoe);
    currentShoe = res.nextShoe;
    return res.card;
  };

  // Standard Baccarat initial deal order alternates P1, B1, P2, B2
  const p1 = pull();
  const b1 = pull();
  const p2 = pull();
  const b2 = pull();

  const evaluated = evaluateBaccaratHand([p1, p2], [b1, b2], pull);
  const round = buildRoundResult(roundNumber, shoe.shoeNumber, evaluated, timestamp);
  const steps = buildDealSteps(round);

  // Flag reshuffle if fewer than 6 cards remain after this round
  const remainingAfter = currentShoe.cards.length - currentShoe.cursor;
  if (remainingAfter < 6 || remainingAfter <= currentShoe.cutCardRemaining) {
    currentShoe = {
      ...currentShoe,
      needsReshuffle: true,
    };
  }

  return {
    round,
    nextShoe: currentShoe,
    steps,
  };
}

/**
 * Produces the ordered visual timeline for a completed RoundResult (used for live deal & replay).
 */
export function buildDealSteps(round: RoundResult): DealStep[] {
  const steps: DealStep[] = [
    { target: 'PLAYER', cardIndex: 0, card: round.playerCards[0], isThirdCard: false },
    { target: 'BANKER', cardIndex: 0, card: round.bankerCards[0], isThirdCard: false },
    { target: 'PLAYER', cardIndex: 1, card: round.playerCards[1], isThirdCard: false },
    { target: 'BANKER', cardIndex: 1, card: round.bankerCards[1], isThirdCard: false },
  ];

  if (round.playerDrewThird && round.playerCards[2]) {
    steps.push({
      target: 'PLAYER',
      cardIndex: 2,
      card: round.playerCards[2],
      isThirdCard: true,
    });
  }

  if (round.bankerDrewThird && round.bankerCards[2]) {
    steps.push({
      target: 'BANKER',
      cardIndex: 2,
      card: round.bankerCards[2],
      isThirdCard: true,
    });
  }

  return steps;
}
