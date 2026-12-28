import type { Card, Rank, Suit } from '../types.ts';

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] as const;

export const RANKS: readonly Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
] as const;

export function getBaccaratValue(rank: Rank): number {
  if (rank === 'A') return 1;
  if (rank === '10' || rank === 'J' || rank === 'Q' || rank === 'K') return 0;
  return Number(rank);
}

export function createCard(deckIndex: number, suit: Suit, rank: Rank): Card {
  return {
    id: `d${deckIndex}-${suit}-${rank}`,
    deckIndex,
    suit,
    rank,
    value: getBaccaratValue(rank),
  };
}

export function calculateHandScore(cards: readonly Card[]): number {
  let total = 0;
  for (let i = 0; i < cards.length; i += 1) {
    total += cards[i].value;
  }
  return total % 10;
}

export function isNaturalScore(score: number): boolean {
  return score === 8 || score === 9;
}

export function isPair(cards: readonly Card[]): boolean {
  return cards.length >= 2 && cards[0].rank === cards[1].rank;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
  }
}

export function formatCardLabel(card: Card): string {
  return `${card.rank}${getSuitSymbol(card.suit)}`;
}
