import { useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import type { AnimationSpeed, DeckCount, GameSettings } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';
import { PWAInstallButton } from '../pwa/PWAInstallButton.tsx';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onClose: () => void;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onResetAll: () => void;
}

const SPEED_OPTIONS: AnimationSpeed[] = ['slow', 'normal', 'fast', 'instant'];
const DECK_OPTIONS: DeckCount[] = [6, 8];

export function SettingsModal({
  open,
  settings,
  onClose,
  onUpdate,
  onResetAll,
}: SettingsModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const t = getCopy(settings.language);

  if (!open) return null;

  const handleClose = () => {
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={handleClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#c9a24b]/35 bg-[#0c1f18] p-5 text-[#f2ece0] shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#c9a24b]/18 pb-4">
          <h2 id="settings-modal-title" className="font-display text-2xl font-semibold text-[#f3d997]">
            {t.settings.title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.actions.close}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#b7c3bc] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Language */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#b9c8bf]">
              {t.settings.language}
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#07140f] p-1">
              {(['en', 'th'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdate({ language: lang })}
                  className={`min-h-[40px] rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    settings.language === lang
                      ? 'bg-[#c9a24b] text-[#0c1c15]'
                      : 'text-[#c3d0c8] hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'ไทย (Thai)'}
                </button>
              ))}
            </div>
          </div>

          {/* Shoe Size */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#b9c8bf]">
              {t.settings.deckCount}
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#07140f] p-1">
              {DECK_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onUpdate({ deckCount: count })}
                  className={`min-h-[40px] rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    settings.deckCount === count
                      ? 'bg-[#c9a24b] text-[#0c1c15]'
                      : 'text-[#c3d0c8] hover:text-white'
                  }`}
                >
                  {count === 6 ? t.settings.decks6 : t.settings.decks8}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-[#8ea297]">{t.settings.deckChangeNote}</p>
          </div>

          {/* Animation Speed */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#b9c8bf]">
              {t.settings.speed}
            </label>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#07140f] p-1">
              {SPEED_OPTIONS.map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onUpdate({ animationSpeed: speed })}
                  className={`min-h-[40px] rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    settings.animationSpeed === speed
                      ? 'bg-[#c9a24b] text-[#0c1c15]'
                      : 'text-[#c3d0c8] hover:text-white'
                  }`}
                >
                  {t.settings.speeds[speed]}
                </button>
              ))}
            </div>
          </div>

          {/* Sound & Volume */}
          <div className="space-y-3 border-t border-[#c9a24b]/15 pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#e4ebe6]">{t.settings.sound}</span>
              <button
                type="button"
                onClick={() => onUpdate({ soundEnabled: !settings.soundEnabled })}
                aria-pressed={settings.soundEnabled}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  settings.soundEnabled
                    ? 'border-[#c9a24b]/60 bg-[#c9a24b]/18 text-[#f2da9a]'
                    : 'border-[#4a6257] bg-[#07140f] text-[#9eb0a5]'
                }`}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                <span>{settings.soundEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>

            {settings.soundEnabled && (
              <div className="flex items-center gap-3">
                <span className="w-16 text-xs text-[#9cb0a5]">{t.settings.volume}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.volume}
                  onChange={(e) => onUpdate({ volume: Number(e.target.value) })}
                  aria-label={t.settings.volume}
                  className="h-2 flex-1 cursor-pointer accent-[#c9a24b]"
                />
                <span className="w-9 text-right font-mono text-xs tabular-nums text-[#d8e1dc]">
                  {Math.round(settings.volume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Preferences Toggles */}
          <div className="space-y-3 border-t border-[#c9a24b]/15 pt-4">
            <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
              <span className="text-sm text-[#e4ebe6]">{t.settings.showValues}</span>
              <input
                type="checkbox"
                checked={settings.showCardValues}
                onChange={(e) => onUpdate({ showCardValues: e.target.checked })}
                className="h-4 w-4 accent-[#c9a24b]"
              />
            </label>
            <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
              <span className="text-sm text-[#e4ebe6]">{t.settings.autoBurn}</span>
              <input
                type="checkbox"
                checked={settings.autoBurn}
                onChange={(e) => onUpdate({ autoBurn: e.target.checked })}
                className="h-4 w-4 accent-[#c9a24b]"
              />
            </label>
          </div>

          {/* PWA Install Row */}
          <PWAInstallButton language={settings.language} variant="row" />

          {/* Reset All (2-step safe confirmation) */}
          <div className="border-t border-[#c9a24b]/15 pt-4">
            <p className="mb-3 text-xs leading-relaxed text-[#9cb0a5]">{t.settings.resetDesc}</p>
            {confirmingReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmingReset(false);
                    onClose();
                  }}
                  className="min-h-[44px] flex-1 rounded-lg bg-[#b93840] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#cf464f]"
                >
                  {t.actions.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-[44px] rounded-lg border border-[#4f675b] px-4 py-2 text-sm font-medium text-[#d8e1dc] transition-colors hover:bg-white/5"
                >
                  {t.actions.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="min-h-[44px] w-full rounded-lg border border-[#cf4a50]/45 bg-[#331316]/60 px-4 py-2 text-sm font-medium text-[#f2a3a7] transition-colors hover:border-[#e6646b] hover:bg-[#44191d]"
              >
                {t.actions.resetAll}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
