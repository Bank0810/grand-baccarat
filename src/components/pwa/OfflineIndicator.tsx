import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import type { Language } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';

export function OfflineIndicator({ language }: { language: Language }) {
  const isOnline = useOnlineStatus();
  const t = getCopy(language);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-18 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-400/40 bg-[#2b200c]/95 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-xl backdrop-blur-md md:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-300" />
      <span className="whitespace-nowrap">{t.pwa.offlineBanner}</span>
    </div>
  );
}
