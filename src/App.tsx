import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppShell, type AppView } from './components/layout/AppShell.tsx';
import { TablePage } from './pages/TablePage.tsx';
import { SettingsModal } from './components/modals/SettingsModal.tsx';
import { TutorialModal } from './components/modals/TutorialModal.tsx';
import { OfflineIndicator } from './components/pwa/OfflineIndicator.tsx';
import { useBaccaratGame } from './hooks/useBaccaratGame.ts';
import type { RoundResult } from './game/types.ts';

// Lazy-load secondary analytical views for lean initial bundle
const RoadmapsPage = lazy(() => import('./pages/RoadmapsPage.tsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.tsx'));
const HistoryPage = lazy(() => import('./pages/HistoryPage.tsx'));

function ViewFallback() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-[#c9a24b]/18 bg-[#0b1f18]/70 text-sm text-[#9cb0a5]">
      Loading view...
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('table');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const game = useBaccaratGame();

  const handlePrimaryAction = useCallback(() => {
    if (activeView !== 'table') {
      setActiveView('table');
    }
    if (game.phase === 'SHOE_COMPLETE') {
      game.startNewShoe();
    } else {
      game.dealHand();
    }
  }, [activeView, game]);

  const handleReplayRound = useCallback(
    (round: RoundResult) => {
      setActiveView('table');
      game.replayRound(round);
    },
    [game],
  );

  const handleReplayByNumber = useCallback(
    (roundNumber: number) => {
      const target = game.history.find((r) => r.roundNumber === roundNumber);
      if (target) {
        handleReplayRound(target);
      }
    },
    [game.history, handleReplayRound],
  );

  const handleReplayLast = useCallback(() => {
    if (game.currentRound) {
      game.replayRound(game.currentRound);
    }
  }, [game]);

  // Keyboard shortcuts (Space to Deal, R to Replay last hand)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen || tutorialOpen) {
        if (e.key === 'Escape') {
          setSettingsOpen(false);
          setTutorialOpen(false);
        }
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handlePrimaryAction();
      } else if ((e.key === 'r' || e.key === 'R') && game.currentRound && !game.isBusy) {
        e.preventDefault();
        handleReplayLast();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, tutorialOpen, handlePrimaryAction, handleReplayLast, game.currentRound, game.isBusy]);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeView={activeView}
        language={game.settings.language}
        isBusy={game.isBusy}
        shoeComplete={game.phase === 'SHOE_COMPLETE'}
        onNavigate={setActiveView}
        onPrimaryAction={handlePrimaryAction}
      >
        {activeView === 'table' && (
          <TablePage
            phase={game.phase}
            settings={game.settings}
            playerSlots={game.playerSlots}
            bankerSlots={game.bankerSlots}
            displayedPlayerScore={game.displayedPlayerScore}
            displayedBankerScore={game.displayedBankerScore}
            currentRound={game.currentRound}
            replayingRoundNumber={game.replayingRoundNumber}
            shoeNumber={game.shoe.shoeNumber}
            roundNumber={game.history.length + 1}
            remainingCards={game.remainingCards}
            burnedCount={game.shoe.burnedCards.length}
            shoeProgress={game.shoeProgress}
            dealDuration={game.dealDuration}
            autoDeal={game.autoDeal}
            isBusy={game.isBusy}
            roadmaps={game.roadmaps}
            statistics={game.statistics}
            onDeal={game.dealHand}
            onNewShoe={() => game.startNewShoe()}
            onReplayLast={handleReplayLast}
            onReplayByNumber={handleReplayByNumber}
            onToggleAutoDeal={game.toggleAutoDeal}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        )}

        {activeView !== 'table' && (
          <Suspense fallback={<ViewFallback />}>
            {activeView === 'roadmaps' && (
              <RoadmapsPage
                roadmaps={game.roadmaps}
                statistics={game.statistics}
                language={game.settings.language}
                onSelectRound={handleReplayByNumber}
              />
            )}
            {activeView === 'statistics' && (
              <AnalyticsPage
                statistics={game.statistics}
                shoeProgress={game.shoeProgress}
                remainingCards={game.remainingCards}
                totalCards={game.shoe.totalCards}
                shoeNumber={game.shoe.shoeNumber}
                language={game.settings.language}
              />
            )}
            {activeView === 'history' && (
              <HistoryPage
                history={game.history}
                language={game.settings.language}
                onReplayRound={handleReplayRound}
              />
            )}
          </Suspense>
        )}
      </AppShell>

      <SettingsModal
        open={settingsOpen}
        settings={game.settings}
        onClose={() => setSettingsOpen(false)}
        onUpdate={game.updateSettings}
        onResetAll={game.resetAll}
      />

      <TutorialModal
        open={tutorialOpen}
        language={game.settings.language}
        onClose={() => setTutorialOpen(false)}
      />

      <OfflineIndicator language={game.settings.language} />
    </MotionConfig>
  );
}
