import type { GameStatistics, Language } from '../game/types.ts';
import { getCopy } from '../game/i18n.ts';

interface AnalyticsPageProps {
  statistics: GameStatistics;
  shoeProgress: number;
  remainingCards: number;
  totalCards: number;
  shoeNumber: number;
  language: Language;
}

export default function AnalyticsPage({
  statistics,
  shoeProgress,
  remainingCards,
  totalCards,
  shoeNumber,
  language,
}: AnalyticsPageProps) {
  const t = getCopy(language);
  const maxDist = Math.max(
    1,
    ...statistics.playerScoreDistribution,
    ...statistics.bankerScoreDistribution,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#f3dfb0] sm:text-4xl">
          {t.stats.title}
        </h1>
        <p className="mt-1 text-sm text-[#a8bbb0]">{t.stats.subtitle}</p>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#c9a24b]/22 bg-[#0b1f18]/90 p-5">
          <div className="text-xs font-medium text-[#9fb3a8]">{t.stats.totalHands}</div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#f4e4bc]">
            {statistics.totalRounds}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#8ca095]">
            {t.table.shoe} {shoeNumber} · {shoeProgress}%
          </div>
        </div>

        <div className="rounded-xl border border-[#3b82c4]/30 bg-[#0b1f18]/90 p-5">
          <div className="text-xs font-medium text-[#8fc1ee]">{t.stats.playerWins}</div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#7ab5e8]">
            {statistics.playerWins}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#9eb5c7]">
            {statistics.playerWinPct}% · {t.stats.noTieRatio} {statistics.playerWinNoTiePct}%
          </div>
        </div>

        <div className="rounded-xl border border-[#cf4a50]/30 bg-[#0b1f18]/90 p-5">
          <div className="text-xs font-medium text-[#f09ca0]">{t.stats.bankerWins}</div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#e67a80]">
            {statistics.bankerWins}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#c4a2a4]">
            {statistics.bankerWinPct}% · {t.stats.noTieRatio} {statistics.bankerWinNoTiePct}%
          </div>
        </div>

        <div className="rounded-xl border border-[#38a169]/30 bg-[#0b1f18]/90 p-5">
          <div className="text-xs font-medium text-[#85d4aa]">{t.stats.ties}</div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#67ca95]">
            {statistics.ties}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#9abca9]">
            {statistics.tiePct}%
          </div>
        </div>
      </div>

      {/* Outcome Ratio Bar */}
      <section className="rounded-xl border border-[#c9a24b]/22 bg-[#0b1f18]/90 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <h2 className="font-display text-xl font-semibold text-[#f1dfb1]">
            {t.stats.shoeHealth}
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#a7bab0]">
            {totalCards - remainingCards} / {totalCards} cards dealt ({remainingCards} left)
          </span>
        </div>

        <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#07150f]">
          {statistics.totalRounds > 0 ? (
            <>
              <div
                style={{ width: `${statistics.playerWinPct}%` }}
                className="bg-[#3b82c4] transition-all duration-300"
                title={`Player ${statistics.playerWinPct}%`}
              />
              <div
                style={{ width: `${statistics.tiePct}%` }}
                className="bg-[#38a169] transition-all duration-300"
                title={`Tie ${statistics.tiePct}%`}
              />
              <div
                style={{ width: `${statistics.bankerWinPct}%` }}
                className="bg-[#cf4a50] transition-all duration-300"
                title={`Banker ${statistics.bankerWinPct}%`}
              />
            </>
          ) : (
            <div className="w-full bg-[#142c22]" />
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#c9a24b]/15 pt-5 sm:grid-cols-3">
          <div>
            <div className="text-xs text-[#9cb0a5]">{t.stats.naturals}</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#f2dba0]">
              {statistics.naturals} <span className="text-xs text-[#8ea197]">({statistics.naturalPct}%)</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9cb0a5]">{t.stats.pairs}</div>
            <div className="mt-1 font-mono text-sm tabular-nums text-[#dce5df]">
              {t.stats.playerPair}: {statistics.playerPairs} · {t.stats.bankerPair}: {statistics.bankerPairs}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9cb0a5]">{t.stats.longestStreak}</div>
            <div className="mt-1 font-mono text-sm tabular-nums text-[#dce5df]">
              <span className="text-[#85bef0]">P: {statistics.longestPlayerStreak}</span>
              {' · '}
              <span className="text-[#ed8f94]">B: {statistics.longestBankerStreak}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Score 0-9 Distribution Chart */}
      <section className="rounded-xl border border-[#c9a24b]/22 bg-[#0b1f18]/90 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#f1dfb1]">
            {t.stats.scoreDistribution}
          </h2>
          <div className="flex items-center gap-4 text-xs text-[#b5c4bb]">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#3b82c4]" />
              {t.table.player}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#cf4a50]" />
              {t.table.banker}
            </span>
          </div>
        </div>

        {statistics.totalRounds === 0 ? (
          <p className="py-10 text-center text-sm text-[#85998e]">{t.stats.empty}</p>
        ) : (
          <div className="grid grid-cols-10 items-end gap-2 pt-4 sm:gap-3">
            {Array.from({ length: 10 }).map((_, score) => {
              const pCount = statistics.playerScoreDistribution[score];
              const bCount = statistics.bankerScoreDistribution[score];
              const pHeight = Math.round((pCount / maxDist) * 140);
              const bHeight = Math.round((bCount / maxDist) * 140);
              return (
                <div key={score} className="flex flex-col items-center gap-2">
                  <div className="flex h-[150px] items-end gap-1">
                    <div
                      className="w-2.5 rounded-t-sm bg-[#3b82c4]/90 transition-all duration-300 sm:w-4"
                      style={{ height: `${Math.max(pCount > 0 ? 4 : 0, pHeight)}px` }}
                      title={`Player score ${score}: ${pCount}`}
                    />
                    <div
                      className="w-2.5 rounded-t-sm bg-[#cf4a50]/90 transition-all duration-300 sm:w-4"
                      style={{ height: `${Math.max(bCount > 0 ? 4 : 0, bHeight)}px` }}
                      title={`Banker score ${score}: ${bCount}`}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#d8e1dc]">
                    {score}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
