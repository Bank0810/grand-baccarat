import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall.ts';
import type { Language } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'inline' | 'row';
}

export function PWAInstallButton({ language, variant = 'inline' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = getCopy(language);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'row'
            ? 'flex w-full min-h-[44px] items-center justify-between rounded-lg border border-[#c9a24b]/35 bg-[#123326]/70 px-4 py-2.5 text-sm font-medium text-[#f4ebd3] transition-colors hover:border-[#e3c57c]/70 hover:bg-[#174030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3c57c]'
            : 'inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#c9a24b]/40 bg-[#112e23]/80 px-3 py-1.5 text-xs font-medium text-[#e8cf8b] whitespace-nowrap shrink-0 transition-colors hover:border-[#e3c57c] hover:bg-[#173c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3c57c]'
        }
      >
        <span className="inline-flex items-center gap-2">
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>{t.actions.install}</span>
        </span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#c9a24b]/35 bg-[#0f231b] p-6 text-[#f2ece0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="ios-install-title"
                className="font-display text-2xl font-semibold text-[#f3d997]"
              >
                {t.pwa.iosTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={t.actions.close}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#b7c3bc] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#d7e0da]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-xs text-[#e3c57c]">1.</span>
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  {t.pwa.iosStep1}
                  <Share className="inline h-4 w-4 text-[#e3c57c]" />
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-xs text-[#e3c57c]">2.</span>
                <span>{t.pwa.iosStep2}</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 min-h-[44px] w-full rounded-lg bg-[#c9a24b] px-4 py-2 text-sm font-semibold text-[#0d1c16] transition-colors hover:bg-[#dcb968]"
            >
              {t.actions.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
