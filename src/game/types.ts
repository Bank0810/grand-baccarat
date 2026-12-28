export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export interface Card {
  /** Unique identifier within a shoe (e.g., "d0-spades-A") */
  id: string;
  deckIndex: number;
  suit: Suit;
  rank: Rank;
  /** Baccarat point value (A=1, 2-9=face, 10/J/Q/K=0) */
  value: number;
}

export type Outcome = 'PLAYER' | 'BANKER' | 'TIE';

export type DeckCount = 6 | 8;

export type AnimationSpeed = 'slow' | 'normal' | 'fast' | 'instant';

export type Language = 'en' | 'th';

export type GamePhase =
  | 'IDLE'
  | 'SHUFFLING'
  | 'DEALING_INITIAL'
  | 'PLAYER_THIRD'
  | 'BANKER_THIRD'
  | 'RESOLVING'
  | 'ROUND_COMPLETE'
  | 'REPLAYING'
  | 'SHOE_COMPLETE';

export interface RuleExplanation {
  code:
    | 'NATURAL_PLAYER'
    | 'NATURAL_BANKER'
    | 'NATURAL_TIE'
    | 'PLAYER_STAND_6_7'
    | 'PLAYER_DRAW_0_5'
    | 'BANKER_STAND_ON_PLAYER_STAND'
    | 'BANKER_DRAW_ON_PLAYER_STAND'
    | 'BANKER_DRAW_RULE'
    | 'BANKER_STAND_RULE';
  en: string;
  th: string;
}

export interface RoundResult {
  roundNumber: number;
  shoeNumber: number;
  timestamp: number;
  playerCards: Card[];
  bankerCards: Card[];
  playerInitialScore: number;
  bankerInitialScore: number;
  playerScore: number;
  bankerScore: number;
  playerDrewThird: boolean;
  bankerDrewThird: boolean;
  outcome: Outcome;
  isNatural: boolean;
  playerPair: boolean;
  bankerPair: boolean;
  explanations: RuleExplanation[];
}

export interface ShoeState {
  shoeNumber: number;
  deckCount: DeckCount;
  totalCards: number;
  cards: Card[];
  cursor: number;
  cutCardRemaining: number;
  burnedCards: Card[];
  needsReshuffle: boolean;
}

export interface GameSettings {
  deckCount: DeckCount;
  soundEnabled: boolean;
  volume: number;
  animationSpeed: AnimationSpeed;
  language: Language;
  showCardValues: boolean;
  autoBurn: boolean;
}

export interface PersistedGameState {
  schemaVersion: number;
  shoe: ShoeState;
  history: RoundResult[];
  lastRound: RoundResult | null;
  settings: GameSettings;
}

export interface BigRoadEntry {
  outcome: 'PLAYER' | 'BANKER';
  roundNumber: number;
  ties: number;
  playerPair: boolean;
  bankerPair: boolean;
  isNatural: boolean;
  score: number;
}

export interface BigRoadCell extends BigRoadEntry {
  col: number;
  row: number;
  logicalCol: number;
  logicalRow: number;
}

export type DerivedMark = 'red' | 'blue';

export interface DerivedRoadCell {
  mark: DerivedMark;
  col: number;
  row: number;
  roundNumber: number;
}

export interface RoadmapData {
  beadPlate: Array<{
    outcome: Outcome;
    roundNumber: number;
    playerPair: boolean;
    bankerPair: boolean;
    isNatural: boolean;
    col: number;
    row: number;
  }>;
  bigRoad: BigRoadCell[];
  bigRoadCols: number;
  bigRoadLeadingTies: number;
  bigEyeBoy: DerivedRoadCell[];
  bigEyeCols: number;
  smallRoad: DerivedRoadCell[];
  smallRoadCols: number;
  cockroachRoad: DerivedRoadCell[];
  cockroachCols: number;
  nextPrediction: {
    ifPlayer: {
      bigEye: DerivedMark | null;
      small: DerivedMark | null;
      cockroach: DerivedMark | null;
    };
    ifBanker: {
      bigEye: DerivedMark | null;
      small: DerivedMark | null;
      cockroach: DerivedMark | null;
    };
  };
}

export interface GameStatistics {
  totalRounds: number;
  playerWins: number;
  bankerWins: number;
  ties: number;
  playerWinPct: number;
  bankerWinPct: number;
  tiePct: number;
  playerWinNoTiePct: number;
  bankerWinNoTiePct: number;
  naturals: number;
  naturalPct: number;
  playerPairs: number;
  bankerPairs: number;
  playerThirdDraws: number;
  bankerThirdDraws: number;
  currentStreak: {
    side: 'PLAYER' | 'BANKER' | null;
    count: number;
  };
  longestPlayerStreak: number;
  longestBankerStreak: number;
  playerScoreDistribution: number[];
  bankerScoreDistribution: number[];
  recentOutcomes: Outcome[];
}

export interface DealStep {
  target: 'PLAYER' | 'BANKER';
  cardIndex: 0 | 1 | 2;
  card: Card;
  isThirdCard: boolean;
}
