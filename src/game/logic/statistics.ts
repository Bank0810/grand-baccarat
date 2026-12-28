import type { GameStatistics, Outcome, RoundResult } from '../types.ts';

function pct(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export function calculateStatistics(history: readonly RoundResult[]): GameStatistics {
  const totalRounds = history.length;
  let playerWins = 0;
  let bankerWins = 0;
  let ties = 0;
  let naturals = 0;
  let playerPairs = 0;
  let bankerPairs = 0;
  let playerThirdDraws = 0;
  let bankerThirdDraws = 0;

  let currentStreakSide: 'PLAYER' | 'BANKER' | null = null;
  let currentStreakCount = 0;
  let longestPlayerStreak = 0;
  let longestBankerStreak = 0;

  const playerScoreDistribution = Array.from({ length: 10 }, () => 0);
  const bankerScoreDistribution = Array.from({ length: 10 }, () => 0);

  for (let i = 0; i < history.length; i += 1) {
    const r = history[i];
    playerScoreDistribution[r.playerScore] += 1;
    bankerScoreDistribution[r.bankerScore] += 1;

    if (r.isNatural) naturals += 1;
    if (r.playerPair) playerPairs += 1;
    if (r.bankerPair) bankerPairs += 1;
    if (r.playerDrewThird) playerThirdDraws += 1;
    if (r.bankerDrewThird) bankerThirdDraws += 1;

    if (r.outcome === 'PLAYER') {
      playerWins += 1;
      if (currentStreakSide === 'PLAYER') {
        currentStreakCount += 1;
      } else {
        currentStreakSide = 'PLAYER';
        currentStreakCount = 1;
      }
      if (currentStreakCount > longestPlayerStreak) {
        longestPlayerStreak = currentStreakCount;
      }
    } else if (r.outcome === 'BANKER') {
      bankerWins += 1;
      if (currentStreakSide === 'BANKER') {
        currentStreakCount += 1;
      } else {
        currentStreakSide = 'BANKER';
        currentStreakCount = 1;
      }
      if (currentStreakCount > longestBankerStreak) {
        longestBankerStreak = currentStreakCount;
      }
    } else {
      ties += 1;
      // Ties do not break non-tie streaks in standard Baccarat tracking
    }
  }

  const nonTieTotal = playerWins + bankerWins;
  const recentOutcomes: Outcome[] = history.slice(-12).map((r) => r.outcome);

  return {
    totalRounds,
    playerWins,
    bankerWins,
    ties,
    playerWinPct: pct(playerWins, totalRounds),
    bankerWinPct: pct(bankerWins, totalRounds),
    tiePct: pct(ties, totalRounds),
    playerWinNoTiePct: pct(playerWins, nonTieTotal),
    bankerWinNoTiePct: pct(bankerWins, nonTieTotal),
    naturals,
    naturalPct: pct(naturals, totalRounds),
    playerPairs,
    bankerPairs,
    playerThirdDraws,
    bankerThirdDraws,
    currentStreak: {
      side: currentStreakSide,
      count: currentStreakCount,
    },
    longestPlayerStreak,
    longestBankerStreak,
    playerScoreDistribution,
    bankerScoreDistribution,
    recentOutcomes,
  };
}
