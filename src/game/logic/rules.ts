import type { Card, Outcome, RoundResult, RuleExplanation } from '../types.ts';
import { calculateHandScore, isNaturalScore, isPair } from './cardUtils.ts';

/**
 * Standard Punto Banco rule for Player's third card.
 * Called only after confirming neither hand is a Natural (8 or 9).
 */
export function shouldPlayerDraw(playerInitialScore: number): boolean {
  return playerInitialScore >= 0 && playerInitialScore <= 5;
}

/**
 * Standard Punto Banco tableau for Banker's third card.
 * Called only after confirming neither hand is a Natural (8 or 9).
 */
export function shouldBankerDraw(
  bankerInitialScore: number,
  playerThirdCardValue: number | null,
): boolean {
  if (bankerInitialScore >= 7) {
    return false;
  }

  // If Player stood (6 or 7), Banker draws on 0-5 and stands on 6-7
  if (playerThirdCardValue === null) {
    return bankerInitialScore <= 5;
  }

  // If Player drew a third card, follow standard Baccarat drawing tableau
  switch (bankerInitialScore) {
    case 0:
    case 1:
    case 2:
      return true;
    case 3:
      return playerThirdCardValue !== 8;
    case 4:
      return playerThirdCardValue >= 2 && playerThirdCardValue <= 7;
    case 5:
      return playerThirdCardValue >= 4 && playerThirdCardValue <= 7;
    case 6:
      return playerThirdCardValue === 6 || playerThirdCardValue === 7;
    default:
      return false;
  }
}

export function determineOutcome(playerScore: number, bankerScore: number): Outcome {
  if (playerScore > bankerScore) return 'PLAYER';
  if (bankerScore > playerScore) return 'BANKER';
  return 'TIE';
}

export interface EvaluatedHand {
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

/**
 * Pure deterministic Baccarat hand evaluator.
 * Accepts the initial 2 Player cards, initial 2 Banker cards, and optional callback
 * to pull a third card from the shoe only when rules require it.
 */
export function evaluateBaccaratHand(
  initialPlayerCards: [Card, Card],
  initialBankerCards: [Card, Card],
  drawNextCard: () => Card,
): EvaluatedHand {
  const playerCards: Card[] = [initialPlayerCards[0], initialPlayerCards[1]];
  const bankerCards: Card[] = [initialBankerCards[0], initialBankerCards[1]];

  const playerInitialScore = calculateHandScore(playerCards);
  const bankerInitialScore = calculateHandScore(bankerCards);

  const playerNatural = isNaturalScore(playerInitialScore);
  const bankerNatural = isNaturalScore(bankerInitialScore);
  const isNatural = playerNatural || bankerNatural;

  const explanations: RuleExplanation[] = [];
  let playerDrewThird = false;
  let bankerDrewThird = false;

  if (isNatural) {
    if (playerNatural && bankerNatural && playerInitialScore === bankerInitialScore) {
      explanations.push({
        code: 'NATURAL_TIE',
        en: `Both hands scored a Natural ${playerInitialScore}. No third cards drawn.`,
        th: `ทั้งสองฝ่ายได้ไพ่แนชเชอรัล ${playerInitialScore} แต้ม ไม่จั่วไพ่ใบที่ 3`,
      });
    } else if (playerInitialScore >= bankerInitialScore) {
      explanations.push({
        code: 'NATURAL_PLAYER',
        en: `Player holds a Natural ${playerInitialScore}. Round ends immediately.`,
        th: `Player ได้ไพ่แนชเชอรัล ${playerInitialScore} แต้ม จบรอบทันที`,
      });
    } else {
      explanations.push({
        code: 'NATURAL_BANKER',
        en: `Banker holds a Natural ${bankerInitialScore}. Round ends immediately.`,
        th: `Banker ได้ไพ่แนชเชอรัล ${bankerInitialScore} แต้ม จบรอบทันที`,
      });
    }
  } else {
    let playerThirdValue: number | null = null;

    if (shouldPlayerDraw(playerInitialScore)) {
      const p3 = drawNextCard();
      playerCards.push(p3);
      playerDrewThird = true;
      playerThirdValue = p3.value;
      explanations.push({
        code: 'PLAYER_DRAW_0_5',
        en: `Player drew ${p3.rank} (value ${p3.value}) on ${playerInitialScore}.`,
        th: `Player มี ${playerInitialScore} แต้ม จึงจั่วใบที่ 3 ได้ ${p3.rank} (ค่า ${p3.value})`,
      });
    } else {
      explanations.push({
        code: 'PLAYER_STAND_6_7',
        en: `Player stood on ${playerInitialScore}.`,
        th: `Player อยู่ไพ่ที่ ${playerInitialScore} แต้ม`,
      });
    }

    if (shouldBankerDraw(bankerInitialScore, playerThirdValue)) {
      const b3 = drawNextCard();
      bankerCards.push(b3);
      bankerDrewThird = true;
      if (playerThirdValue === null) {
        explanations.push({
          code: 'BANKER_DRAW_ON_PLAYER_STAND',
          en: `Player stood, so Banker drew ${b3.rank} (value ${b3.value}) on ${bankerInitialScore}.`,
          th: `Player อยู่ไพ่ Banker มี ${bankerInitialScore} แต้ม จึงจั่วได้ ${b3.rank} (ค่า ${b3.value})`,
        });
      } else {
        explanations.push({
          code: 'BANKER_DRAW_RULE',
          en: `With Banker ${bankerInitialScore} vs Player 3rd card ${playerThirdValue}, Banker drew ${b3.rank}.`,
          th: `Banker ${bankerInitialScore} แต้ม และใบที่ 3 ของ Player ค่า ${playerThirdValue} จึงจั่วได้ ${b3.rank}`,
        });
      }
    } else {
      if (playerThirdValue === null) {
        explanations.push({
          code: 'BANKER_STAND_ON_PLAYER_STAND',
          en: `Banker stood on ${bankerInitialScore}.`,
          th: `Banker อยู่ไพ่ที่ ${bankerInitialScore} แต้ม`,
        });
      } else {
        explanations.push({
          code: 'BANKER_STAND_RULE',
          en: `With Banker ${bankerInitialScore} vs Player 3rd card ${playerThirdValue}, Banker stood.`,
          th: `Banker ${bankerInitialScore} แต้ม และใบที่ 3 ของ Player ค่า ${playerThirdValue} จึงอยู่ไพ่`,
        });
      }
    }
  }

  const playerScore = calculateHandScore(playerCards);
  const bankerScore = calculateHandScore(bankerCards);
  const outcome = determineOutcome(playerScore, bankerScore);

  return {
    playerCards,
    bankerCards,
    playerInitialScore,
    bankerInitialScore,
    playerScore,
    bankerScore,
    playerDrewThird,
    bankerDrewThird,
    outcome,
    isNatural,
    playerPair: isPair(playerCards),
    bankerPair: isPair(bankerCards),
    explanations,
  };
}

export function buildRoundResult(
  roundNumber: number,
  shoeNumber: number,
  evaluated: EvaluatedHand,
  timestamp: number = Date.now(),
): RoundResult {
  return {
    roundNumber,
    shoeNumber,
    timestamp,
    ...evaluated,
  };
}
