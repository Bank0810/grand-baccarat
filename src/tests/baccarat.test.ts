import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateHandScore,
  createCard,
  getBaccaratValue,
  isNaturalScore,
  isPair,
} from '../game/logic/cardUtils.ts';
import {
  determineOutcome,
  evaluateBaccaratHand,
  shouldBankerDraw,
  shouldPlayerDraw,
} from '../game/logic/rules.ts';
import {
  buildAllRoadmaps,
  buildBigRoad,
  buildLogicalBigRoad,
} from '../game/logic/roadmaps.ts';
import { calculateStatistics } from '../game/logic/statistics.ts';
import { createSeededRng } from '../game/engine/rng.ts';
import { fisherYatesShuffle } from '../game/engine/shuffle.ts';
import {
  canDealAnotherRound,
  createShoe,
  drawCardFromShoe,
  verifyShoeIntegrity,
} from '../game/engine/shoe.ts';
import {
  canTransition,
  executeRoundFromShoe,
  transitionPhase,
} from '../game/engine/stateMachine.ts';
import type { Card, Outcome, Rank, RoundResult } from '../game/types.ts';

const card = (rank: Rank, idSuffix = '0'): Card => ({
  ...createCard(0, 'spades', rank),
  id: `test-${rank}-${idSuffix}`,
});

function mockRound(
  roundNumber: number,
  outcome: Outcome,
  overrides: Partial<RoundResult> = {},
): RoundResult {
  return {
    roundNumber,
    shoeNumber: 1,
    timestamp: roundNumber * 1000,
    playerCards: [card('9', `p1-${roundNumber}`), card('10', `p2-${roundNumber}`)],
    bankerCards: [card('7', `b1-${roundNumber}`), card('10', `b2-${roundNumber}`)],
    playerInitialScore: outcome === 'PLAYER' ? 9 : outcome === 'BANKER' ? 5 : 7,
    bankerInitialScore: outcome === 'BANKER' ? 9 : outcome === 'PLAYER' ? 5 : 7,
    playerScore: outcome === 'PLAYER' ? 9 : outcome === 'BANKER' ? 5 : 7,
    bankerScore: outcome === 'BANKER' ? 9 : outcome === 'PLAYER' ? 5 : 7,
    playerDrewThird: false,
    bankerDrewThird: false,
    outcome,
    isNatural: false,
    playerPair: false,
    bankerPair: false,
    explanations: [],
    ...overrides,
  };
}

describe('Card values & scoring', () => {
  it('assigns standard Baccarat point values to all ranks', () => {
    assert.equal(getBaccaratValue('A'), 1);
    assert.equal(getBaccaratValue('2'), 2);
    assert.equal(getBaccaratValue('9'), 9);
    assert.equal(getBaccaratValue('10'), 0);
    assert.equal(getBaccaratValue('J'), 0);
    assert.equal(getBaccaratValue('Q'), 0);
    assert.equal(getBaccaratValue('K'), 0);
  });

  it('calculates hand score modulo 10', () => {
    assert.equal(calculateHandScore([card('7'), card('8')]), 5);
    assert.equal(calculateHandScore([card('10'), card('K')]), 0);
    assert.equal(calculateHandScore([card('A'), card('8')]), 9);
    assert.equal(calculateHandScore([card('9'), card('9'), card('9')]), 7);
  });

  it('detects naturals and pairs accurately', () => {
    assert.equal(isNaturalScore(8), true);
    assert.equal(isNaturalScore(9), true);
    assert.equal(isNaturalScore(7), false);
    assert.equal(isPair([card('Q', '1'), card('Q', '2')]), true);
    assert.equal(isPair([card('10', '1'), card('J', '2')]), false);
  });
});

describe('Baccarat third-card rules (full tableau)', () => {
  it('applies Player draw/stand rules correctly', () => {
    for (let s = 0; s <= 5; s += 1) {
      assert.equal(shouldPlayerDraw(s), true, `Player should draw on ${s}`);
    }
    assert.equal(shouldPlayerDraw(6), false);
    assert.equal(shouldPlayerDraw(7), false);
  });

  it('applies Banker rules when Player stands (null 3rd card)', () => {
    for (let b = 0; b <= 5; b += 1) {
      assert.equal(shouldBankerDraw(b, null), true, `Banker should draw on ${b}`);
    }
    assert.equal(shouldBankerDraw(6, null), false);
    assert.equal(shouldBankerDraw(7, null), false);
  });

  it('verifies every cell of Banker drawing tableau against Player 3rd card (0–9)', () => {
    const expected: Record<number, number[]> = {
      0: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      2: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      3: [0, 1, 2, 3, 4, 5, 6, 7, 9], // stands on 8
      4: [2, 3, 4, 5, 6, 7],
      5: [4, 5, 6, 7],
      6: [6, 7],
      7: [],
    };

    for (let b = 0; b <= 7; b += 1) {
      for (let p3 = 0; p3 <= 9; p3 += 1) {
        const shouldDraw = expected[b].includes(p3);
        assert.equal(
          shouldBankerDraw(b, p3),
          shouldDraw,
          `Banker ${b} vs Player 3rd ${p3} expected ${shouldDraw}`,
        );
      }
    }
  });

  it('halts immediately on Natural 8 or 9 without pulling extra cards', () => {
    let draws = 0;
    const result = evaluateBaccaratHand(
      [card('4', '1'), card('5', '2')], // 9
      [card('2', '3'), card('A', '4')], // 3 (would otherwise draw)
      () => {
        draws += 1;
        return card('K', `extra-${draws}`);
      },
    );
    assert.equal(draws, 0);
    assert.equal(result.isNatural, true);
    assert.equal(result.playerDrewThird, false);
    assert.equal(result.bankerDrewThird, false);
    assert.equal(result.outcome, 'PLAYER');
  });

  it('handles Banker standing on 3 when Player draws 8', () => {
    const extraQueue = [card('8', 'p3'), card('9', 'b3')];
    let idx = 0;
    const result = evaluateBaccaratHand(
      [card('A', '1'), card('4', '2')], // 5 -> draws 8 -> total 3
      [card('A', '3'), card('2', '4')], // 3 -> vs p3=8 -> MUST STAND
      () => extraQueue[idx++],
    );
    assert.equal(result.playerDrewThird, true);
    assert.equal(result.bankerDrewThird, false);
    assert.equal(result.playerScore, 3);
    assert.equal(result.bankerScore, 3);
    assert.equal(result.outcome, 'TIE');
  });

  it('handles Banker drawing on 6 when Player draws 7', () => {
    const extraQueue = [card('7', 'p3'), card('2', 'b3')];
    let idx = 0;
    const result = evaluateBaccaratHand(
      [card('2', '1'), card('2', '2')], // 4 -> draws 7 -> total 1
      [card('3', '3'), card('3', '4')], // 6 -> vs p3=7 -> draws 2 -> total 8
      () => extraQueue[idx++],
    );
    assert.equal(result.playerDrewThird, true);
    assert.equal(result.bankerDrewThird, true);
    assert.equal(result.bankerScore, 8);
    assert.equal(result.outcome, 'BANKER');
  });

  it('determines all three outcomes', () => {
    assert.equal(determineOutcome(9, 4), 'PLAYER');
    assert.equal(determineOutcome(2, 7), 'BANKER');
    assert.equal(determineOutcome(6, 6), 'TIE');
  });
});

describe('RNG, Fisher-Yates shuffle & Card Shoe integrity', () => {
  it('produces identical shuffles with the same deterministic seed', () => {
    const items = Array.from({ length: 52 }, (_, i) => i);
    const a = fisherYatesShuffle(items, createSeededRng(42));
    const b = fisherYatesShuffle(items, createSeededRng(42));
    const c = fisherYatesShuffle(items, createSeededRng(99));
    assert.deepEqual(a, b);
    assert.notDeepEqual(a, c);
  });

  it('builds valid 6-deck (312) and 8-deck (416) shoes with zero duplicates', () => {
    const shoe6 = createShoe(6, 1, { rng: createSeededRng(1001), autoBurn: true });
    assert.equal(shoe6.totalCards, 312);
    assert.equal(verifyShoeIntegrity(shoe6).valid, true);
    assert.ok(shoe6.burnedCards.length >= 2 && shoe6.burnedCards.length <= 11);

    const shoe8 = createShoe(8, 2, { rng: createSeededRng(2002), autoBurn: false });
    assert.equal(shoe8.totalCards, 416);
    assert.equal(verifyShoeIntegrity(shoe8).valid, true);
    assert.equal(shoe8.burnedCards.length, 0);
  });

  it('never draws duplicate card IDs across an entire shoe', () => {
    let shoe = createShoe(6, 1, { rng: createSeededRng(777), autoBurn: true });
    const seenIds = new Set(shoe.burnedCards.map((c) => c.id));
    let rounds = 0;

    while (canDealAnotherRound(shoe)) {
      rounds += 1;
      const exec = executeRoundFromShoe(shoe, rounds);
      for (const c of [...exec.round.playerCards, ...exec.round.bankerCards]) {
        assert.equal(seenIds.has(c.id), false, `Duplicate card dealt: ${c.id}`);
        seenIds.add(c.id);
      }
      shoe = exec.nextShoe;
    }

    assert.ok(rounds > 40, `Expected full shoe of rounds, got ${rounds}`);
    assert.equal(shoe.needsReshuffle, true);
  });

  it('throws if drawing past the end of an exhausted shoe', () => {
    let shoe = createShoe(6, 1, { rng: createSeededRng(5), autoBurn: false });
    shoe = { ...shoe, cursor: shoe.cards.length };
    assert.throws(() => drawCardFromShoe(shoe));
  });
});

describe('Game state machine', () => {
  it('enforces valid phase transitions', () => {
    assert.equal(canTransition('IDLE', 'DEALING_INITIAL'), true);
    assert.equal(transitionPhase('DEALING_INITIAL', 'PLAYER_THIRD'), 'PLAYER_THIRD');
    assert.equal(canTransition('SHUFFLING', 'BANKER_THIRD'), false);
    assert.throws(() => transitionPhase('SHUFFLING', 'BANKER_THIRD'));
  });
});

describe('Roadmaps & Statistics', () => {
  it('tracks leading ties and overlays subsequent ties on the previous Big Road entry', () => {
    const history: RoundResult[] = [
      mockRound(1, 'TIE'),
      mockRound(2, 'PLAYER'),
      mockRound(3, 'TIE'),
      mockRound(4, 'TIE'),
      mockRound(5, 'BANKER'),
    ];
    const logical = buildLogicalBigRoad(history);
    assert.equal(logical.leadingTies, 1);
    assert.equal(logical.columns.length, 2);
    assert.equal(logical.columns[0][0].ties, 2);
    assert.equal(logical.columns[1][0].outcome, 'BANKER');
  });

  it('bends Big Road streaks right into dragon tail after row 6', () => {
    const streak: RoundResult[] = Array.from({ length: 8 }, (_, idx) =>
      mockRound(idx + 1, 'BANKER'),
    );
    const big = buildBigRoad(streak);
    assert.equal(big.cells.length, 8);
    assert.equal(big.cells[5].col, 0);
    assert.equal(big.cells[5].row, 5);
    assert.equal(big.cells[6].col, 1);
    assert.equal(big.cells[6].row, 5);
    assert.equal(big.cells[7].col, 2);
    assert.equal(big.cells[7].row, 5);
  });

  it('computes Big Eye Boy, Small Road, and Cockroach Road derived marks', () => {
    const seq: Outcome[] = [
      'BANKER', 'BANKER',
      'PLAYER', 'PLAYER',
      'BANKER', 'BANKER',
      'PLAYER', 'PLAYER',
      'BANKER', 'BANKER',
      'PLAYER', 'BANKER',
    ];
    const history = seq.map((outcome, i) => mockRound(i + 1, outcome));
    const roadmaps = buildAllRoadmaps(history);

    assert.equal(roadmaps.beadPlate.length, seq.length);
    assert.ok(roadmaps.bigEyeBoy.length > 0);
    assert.ok(roadmaps.smallRoad.length > 0);
    assert.ok(roadmaps.cockroachRoad.length > 0);
    assert.ok(roadmaps.nextPrediction.ifPlayer.bigEye !== null);
    assert.ok(roadmaps.nextPrediction.ifBanker.bigEye !== null);
  });

  it('calculates accurate session statistics including streaks without tie breaks', () => {
    const history: RoundResult[] = [
      mockRound(1, 'PLAYER', { isNatural: true, playerPair: true }),
      mockRound(2, 'TIE'),
      mockRound(3, 'PLAYER'),
      mockRound(4, 'BANKER', { bankerDrewThird: true }),
      mockRound(5, 'BANKER', { bankerPair: true }),
      mockRound(6, 'BANKER'),
    ];
    const stats = calculateStatistics(history);
    assert.equal(stats.totalRounds, 6);
    assert.equal(stats.playerWins, 2);
    assert.equal(stats.bankerWins, 3);
    assert.equal(stats.ties, 1);
    assert.equal(stats.naturals, 1);
    assert.equal(stats.playerPairs, 1);
    assert.equal(stats.bankerPairs, 1);
    assert.equal(stats.bankerThirdDraws, 1);
    assert.equal(stats.longestPlayerStreak, 2);
    assert.equal(stats.longestBankerStreak, 3);
    assert.deepEqual(stats.currentStreak, { side: 'BANKER', count: 3 });
  });
});
