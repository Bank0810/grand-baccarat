import type { ReactNode } from 'react';
import { BarChart3, Grid3X3, History, Layers } from 'lucide-react';
import { TABLE_TEXTURES } from '../../assets/textures.ts';
import type { Language } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';
import { PWAInstallButton } from '../pwa/PWAInstallButton.tsx';

export type AppView = 'table' | 'roadmaps' | 'statistics' | 'history';

interface AppShellProps {
  activeView: AppView;
  language: Language;
  isBusy: boolean;
  shoeComplete: boolean;
  onNavigate: (view: AppView) => void;
  onPrimaryAction: () => void;
  children: ReactNode;
}

export function AppShell({
  activeView,
  language,
  isBusy,
  shoeComplete,
  onNavigate,
  onPrimaryAction,
  children,
}: AppShellProps) {
  const t = getCopy(language);

  const navItems: Array<{ id: AppView; label: string; icon: typeof Layers }> = [
    { id: 'table', label: t.nav.table, icon: Layers },
    { id: 'roadmaps', label: t.nav.roadmaps, icon: Grid3X3 },
    { id: 'statistics', label: t.nav.statistics, icon: BarChart3 },
    { id: 'history', label: t.nav.history, icon: History },
  ];

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#06110d] text-[#f2ece0]"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(5,14,10,0.82) 0%, rgba(5,15,11,0.92) 60%, rgba(4,11,8,0.97) 100%), url(${TABLE_TEXTURES.salon})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Top Bar — Strict 3-Zone Contract on Desktop, Compact 48px on Mobile */}
      <header className="sticky top-0 z-30 border-b border-[#c9a24b]/20 bg-[#071610]/90 pt-safe backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('table')}
            className="font-display text-xl font-semibold tracking-wide text-[#f0d897] whitespace-nowrap shrink-0 transition-colors hover:text-[#fae8b4] sm:text-2xl"
          >
            {t.brand}
          </button>

          {/* Zone 2: Clean single-line text nav links (Desktop) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#f3dc9e]'
                      : 'text-[#b7c6be] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[2px] h-px bg-[#c9a24b]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onPrimaryAction}
              disabled={isBusy}
              className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-[#c9a24b] px-3.5 py-1.5 text-xs font-semibold text-[#0b1a14] whitespace-nowrap shrink-0 transition-colors hover:bg-[#dfb963] disabled:cursor-not-allowed disabled:opacity-55 sm:min-h-[40px] sm:px-5 sm:text-sm"
            >
              {shoeComplete
                ? t.actions.newShoe
                : isBusy
                  ? t.actions.dealing
                  : t.actions.deal}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1280px] px-3 py-4 pb-24 sm:px-6 sm:py-6 md:pb-10 lg:px-8">
        {children}
      </main>

      {/* Quiet Footer (Desktop) */}
      <footer className="hidden border-t border-[#c9a24b]/12 py-5 md:block">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 text-xs text-[#8da196] lg:px-8">
          <span>{t.table.simulationNote}</span>
          <PWAInstallButton language={language} />
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (56px + safe area; combined sticky height stays well under 15% of viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#c9a24b]/22 bg-[#071610]/95 pb-safe backdrop-blur-md md:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive ? 'text-[#f0d897]' : 'text-[#9cb0a5] active:text-white'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
