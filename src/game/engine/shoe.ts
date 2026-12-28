import type { Card, DeckCount, ShoeState } from '../types.ts';
import { createCard, RANKS, SUITS } from '../logic/cardUtils.ts';
import type { RngProvider } from './rng.ts';
import { createSecureRng } from './rng.ts';
import { fisherYatesShuffle } from './shuffle.ts';

export const DEFAULT_CUT_CARD_REMAINING = 14;

/**
 * Generates an ordered multi-deck set of cards where every card instance
 * has a unique ID (d{deckIndex}-{suit}-{rank}).
 */
export function createMultiDeck(deckCount: DeckCount): Card[] {
  const cards: Card[] = [];
  for (let d = 0; d < deckCount; d += 1) {
    for (let s = 0; s < SUITS.length; s += 1) {
      for (let r = 0; r < RANKS.length; r += 1) {
        cards.push(createCard(d, SUITS[s], RANKS[r]));
      }
    }
  }
  return cards;
}

/**
 * Creates a freshly shuffled Baccarat shoe with optional casino-style opening burn.
 * Opening burn rule: reveal the top card; burn additional cards equal to its point value
 * (with 10, J, Q, K burning 10 cards).
 */
export function createShoe(
  deckCount: DeckCount,
  shoeNumber: number = 1,
  options: {
    rng?: RngProvider;
    cutCardRemaining?: number;
    autoBurn?: boolean;
  } = {},
): ShoeState {
  const rng = options.rng ?? createSecureRng();
  const cutCardRemaining = options.cutCardRemaining ?? DEFAULT_CUT_CARD_REMAINING;
  const autoBurn = options.autoBurn ?? true;

  const shuffled = fisherYatesShuffle(createMultiDeck(deckCount), rng);
  let cursor = 0;
  const burnedCards: Card[] = [];

  if (autoBurn && shuffled.length > cutCardRemaining + 12) {
    const indicator = shuffled[cursor];
    cursor += 1;
    burnedCards.push(indicator);

    const burnCount = indicator.value === 0 ? 10 : indicator.value;
    for (let i = 0; i < burnCount; i += 1) {
      burnedCards.push(shuffled[cursor]);
      cursor += 1;
    }
  }

  return {
    shoeNumber,
    deckCount,
    totalCards: shuffled.length,
    cards: shuffled,
    cursor,
    cutCardRemaining,
    burnedCards,
    needsReshuffle: shuffled.length - cursor <= cutCardRemaining,
  };
}

export function getRemainingCards(shoe: ShoeState): number {
  return Math.max(0, shoe.cards.length - shoe.cursor);
}

export function getShoeProgress(shoe: ShoeState): number {
  if (shoe.totalCards === 0) return 0;
  return Math.min(100, Math.round((shoe.cursor / shoe.totalCards) * 100));
}

export function canDealAnotherRound(shoe: ShoeState): boolean {
  // Need at least 6 cards to guarantee a full round without running out, plus respect cut card
  return !shoe.needsReshuffle && getRemainingCards(shoe) >= 6;
}

/**
 * Pure draw from the shoe returning the drawn card and a new immutable ShoeState.
 */
export function drawCardFromShoe(shoe: ShoeState): { card: Card; nextShoe: ShoeState } {
  if (shoe.cursor >= shoe.cards.length) {
    throw new Error('Cannot draw card from an exhausted shoe.');
  }

  const card = shoe.cards[shoe.cursor];
  const nextCursor = shoe.cursor + 1;
  const remaining = shoe.cards.length - nextCursor;

  return {
    card,
    nextShoe: {
      ...shoe,
      cursor: nextCursor,
      needsReshuffle: remaining <= shoe.cutCardRemaining,
    },
  };
}

/**
 * Verifies shoe integrity: exact card count and zero duplicate card IDs.
 */
export function verifyShoeIntegrity(shoe: ShoeState): {
  valid: boolean;
  uniqueCount: number;
  expectedCount: number;
} {
  const seen = new Set<string>();
  for (let i = 0; i < shoe.cards.length; i += 1) {
    seen.add(shoe.cards[i].id);
  }
  const expectedCount = shoe.deckCount * 52;
  return {
    valid: shoe.cards.length === expectedCount && seen.size === expectedCount,
    uniqueCount: seen.size,
    expectedCount,
  };
}
