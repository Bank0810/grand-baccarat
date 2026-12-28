import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Language, Outcome, RoundResult } from '../game/types.ts';
import { formatCardLabel, isRedSuit } from '../game/logic/cardUtils.ts';
import { getCopy } from '../game/i18n.ts';

interface HistoryPageProps {
  history: RoundResult[];
  language: Language;
  onReplayRound: (round: RoundResult) => void;
}

export default function HistoryPage({ history, language, onReplayRound }: HistoryPageProps) {
  const [filter, setFilter] = useState<'ALL' | Outcome>('ALL');
  const t = getCopy(language);

  const filtered = useMemo(() => {
    const list = filter === 'ALL' ? history : history.filter((r) => r.outcome === filter);
    return list.slice().reverse();
  }, [history, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#f3dfb0] sm:text-4xl">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-[#a8bbb0]">{t.history.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#07140f] p-1">
          {(['ALL', 'PLAYER', 'BANKER', 'TIE'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filter === key
                  ? 'bg-[#c9a24b] text-[#0c1c15]'
                  : 'text-[#b9c8bf] hover:text-white'
              }`}
            >
              {key === 'ALL'
                ? t.history.filterAll
                : key === 'PLAYER'
                  ? t.table.player
                  : key === 'BANKER'
                    ? t.table.banker
                    : t.table.tie}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#c9a24b]/20 bg-[#0b1f18]/90 px-6 py-16 text-center text-sm text-[#8ea197]">
          {t.history.empty}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#c9a24b]/22 bg-[#0b1f18]/90 shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#c9a24b]/18 bg-[#071610] text-xs text-[#dfc682]">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.history.round}</th>
                  <th className="px-4 py-3 font-medium">{t.history.outcome}</th>
                  <th className="px-4 py-3 font-medium">{t.history.playerHand}</th>
                  <th className="px-4 py-3 font-medium">{t.history.bankerHand}</th>
                  <th className="px-4 py-3 font-medium">{t.history.ruleNotes}</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c9a24b]/12">
                {filtered.map((round) => {
                  const outcomeColor =
                    round.outcome === 'PLAYER'
                      ? 'text-[#7ab5e8]'
                      : round.outcome === 'BANKER'
                        ? 'text-[#ed868c]'
                        : 'text-[#77cf9f]';
                  return (
                    <tr
                      key={`${round.shoeNumber}-${round.roundNumber}`}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#c4d1c9]">
                        #{round.roundNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className={`font-semibold ${outcomeColor}`}>
                          {round.outcome === 'PLAYER'
                            ? t.table.player
                            : round.outcome === 'BANKER'
                              ? t.table.banker
                              : t.table.tie}
                        </div>
                        <div className="text-[11px] text-[#8fa398]">
                          {round.isNatural ? t.table.natural : ''}
                          {round.isNatural && (round.playerPair || round.bankerPair) ? ' · ' : ''}
                          {round.playerPair ? 'P-Pair ' : ''}
                          {round.bankerPair ? 'B-Pair' : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                          <span className="font-bold text-white">{round.playerScore}</span>
                          <span className="text-[#4e675a]">/</span>
                          <span className="flex gap-1.5">
                            {round.playerCards.map((c) => (
                              <span
                                key={c.id}
                                className={isRedSuit(c.suit) ? 'text-[#f28f95]' : 'text-[#dde6e0]'}
                              >
                                {formatCardLabel(c)}
                              </span>
                            ))}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                          <span className="font-bold text-white">{round.bankerScore}</span>
                          <span className="text-[#4e675a]">/</span>
                          <span className="flex gap-1.5">
                            {round.bankerCards.map((c) => (
                              <span
                                key={c.id}
                                className={isRedSuit(c.suit) ? 'text-[#f28f95]' : 'text-[#dde6e0]'}
                              >
                                {formatCardLabel(c)}
                              </span>
                            ))}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-3 text-xs leading-relaxed text-[#a8bbb0]">
                        {round.explanations.map((e) => e[language]).join(' ')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onReplayRound(round)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#c9a24b]/30 bg-[#102920] px-3 py-1.5 text-xs font-medium text-[#e8cf8b] transition-colors hover:border-[#e3c57c] hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{t.history.replayBtn}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
