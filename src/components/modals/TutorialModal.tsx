import { useState } from 'react';
import { X } from 'lucide-react';
import type { Language } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';

interface TutorialModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

type TutorialTab = 'basics' | 'thirdCard' | 'roads';

const BANKER_TABLEAU = [
  { total: '0, 1, 2', draws: 'Always Draw', stands: '—' },
  { total: '3', draws: '0–7, 9', stands: '8' },
  { total: '4', draws: '2–7', stands: '0–1, 8–9' },
  { total: '5', draws: '4–7', stands: '0–3, 8–9' },
  { total: '6', draws: '6–7', stands: '0–5, 8–9' },
  { total: '7', draws: '—', stands: 'Always Stand' },
  { total: '8, 9', draws: 'Natural', stands: 'Natural' },
];

export function TutorialModal({ open, language, onClose }: TutorialModalProps) {
  const [tab, setTab] = useState<TutorialTab>('basics');
  const t = getCopy(language);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#c9a24b]/35 bg-[#0c1f18] p-5 text-[#f2ece0] shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#c9a24b]/18 pb-4">
          <h2 id="tutorial-modal-title" className="font-display text-2xl font-semibold text-[#f3d997]">
            {t.tutorial.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#b7c3bc] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-[#07140f] p-1">
          {(['basics', 'thirdCard', 'roads'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-[40px] rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                tab === key
                  ? 'bg-[#c9a24b] text-[#0c1c15]'
                  : 'text-[#c3d0c8] hover:text-white'
              }`}
            >
              {t.tutorial.tabs[key]}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#d9e2dc]">
          {tab === 'basics' && (
            <>
              <p>{t.tutorial.basicsIntro}</p>
              <div className="overflow-hidden rounded-lg border border-[#c9a24b]/22">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#081711] text-xs text-[#e2c67c]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Cards</th>
                      <th className="px-4 py-2.5 font-medium">Points</th>
                      <th className="px-4 py-2.5 font-medium">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c9a24b]/12">
                    {t.tutorial.valueRows.map((row) => (
                      <tr key={row.cards}>
                        <td className="px-4 py-2.5 font-mono font-semibold text-white">
                          {row.cards}
                        </td>
                        <td className="px-4 py-2.5 font-mono tabular-nums text-[#f0d998]">
                          {row.value}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[#aebfb5]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="rounded-lg bg-[#102920] p-3.5 text-xs text-[#d6e0d9]">
                {t.tutorial.naturalNote}
              </p>
            </>
          )}

          {tab === 'thirdCard' && (
            <>
              <div className="rounded-lg bg-[#102920] p-3.5">
                <h3 className="font-semibold text-[#99c8f2]">{t.tutorial.thirdPlayerTitle}</h3>
                <p className="mt-1 text-xs text-[#d4dfd8]">{t.tutorial.thirdPlayerBody}</p>
              </div>

              <div>
                <h3 className="mb-2 font-semibold text-[#f3a8ac]">{t.tutorial.thirdBankerTitle}</h3>
                <p className="mb-3 text-xs text-[#aebfb5]">{t.tutorial.thirdBankerIfStand}</p>
                <div className="overflow-x-auto rounded-lg border border-[#c9a24b]/22">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#081711] text-[#e2c67c]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Banker Total</th>
                        <th className="px-3 py-2 font-medium">Draws on Player 3rd Card</th>
                        <th className="px-3 py-2 font-medium">Stands on</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c9a24b]/12 font-mono tabular-nums">
                      {BANKER_TABLEAU.map((row) => (
                        <tr key={row.total}>
                          <td className="px-3 py-2 font-semibold text-white">{row.total}</td>
                          <td className="px-3 py-2 text-[#a7dec0]">{row.draws}</td>
                          <td className="px-3 py-2 text-[#d7b6b8]">{row.stands}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'roads' && (
            <div className="space-y-3">
              {t.tutorial.roadsDesc.map((road) => (
                <div key={road.name} className="border-b border-[#c9a24b]/15 pb-3 last:border-b-0">
                  <h3 className="font-display text-lg font-semibold text-[#f2dba0]">{road.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#c6d3cb]">{road.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[44px] w-full rounded-lg bg-[#c9a24b] px-4 py-2 text-sm font-semibold text-[#0c1c15] transition-colors hover:bg-[#dfb963]"
        >
          {t.actions.close}
        </button>
      </div>
    </div>
  );
}
