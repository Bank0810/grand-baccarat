import { BookOpen, SlidersHorizontal } from 'lucide-react';
import type {
  GamePhase,
  GameSettings,
  GameStatistics,
  RoadmapData,
  RoundResult,
} from '../game/types.ts';
import type { TableCardSlot } from '../hooks/useBaccaratGame.ts';
import { getCopy } from '../game/i18n.ts';
import { BaccaratTable } from '../components/table/BaccaratTable.tsx';
import { RoadmapBoard } from '../components/roadmaps/RoadmapBoard.tsx';

interface TablePageProps {
  phase: GamePhase;
  settings: GameSettings;
  playerSlots: TableCardSlot[];
  bankerSlots: TableCardSlot[];
  displayedPlayerScore: number | null;
  displayedBankerScore: number | null;
  currentRound: RoundResult | null;
  replayingRoundNumber: number | null;
  shoeNumber: number;
  roundNumber: number;
  remainingCards: number;
  burnedCount: number;
  shoeProgress: number;
  dealDuration: number;
  autoDeal: boolean;
  isBusy: boolean;
  roadmaps: RoadmapData;
  statistics: GameStatistics;
  onDeal: () => void;
  onNewShoe: () => void;
  onReplayLast: () => void;
  onReplayByNumber: (roundNumber: number) => void;
  onToggleAutoDeal: () => void;
  onOpenSettings: () => void;
  onOpenTutorial: () => void;
}

export function TablePage({
  phase,
  settings,
  playerSlots,
  bankerSlots,
  displayedPlayerScore,
  displayedBankerScore,
  currentRound,
  replayingRoundNumber,
  shoeNumber,
  roundNumber,
  remainingCards,
  burnedCount,
  shoeProgress,
  dealDuration,
  autoDeal,
  isBusy,
  roadmaps,
  statistics,
  onDeal,
  onNewShoe,
  onReplayLast,
  onReplayByNumber,
  onToggleAutoDeal,
  onOpenSettings,
  onOpenTutorial,
}: TablePageProps) {
  const t = getCopy(settings.language);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Workspace Summary & Utility Triggers (outside header to honor Top Bar Contract) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#c7d3cc] sm:text-sm">
          <span className="font-mono tabular-nums text-[#94c4f0]">
            {t.table.player}: {statistics.playerWins}
          </span>
          <span className="text-[#566e62]" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#f09a9f]">
            {t.table.banker}: {statistics.bankerWins}
          </span>
          <span className="text-[#566e62]" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#83d4a9]">
            {t.table.tie}: {statistics.ties}
          </span>
          <span className="hidden text-[#566e62] sm:inline" aria-hidden="true">·</span>
          <span className="hidden font-mono tabular-nums text-[#d8ccb2] sm:inline">
            {statistics.totalRounds} {t.stats.totalHands}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTutorial}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#c9a24b]/25 bg-[#0c2119]/85 px-3 py-1.5 text-xs font-medium text-[#dce5df] transition-colors hover:border-[#c9a24b]/60 hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{t.actions.tutorial}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#c9a24b]/25 bg-[#0c2119]/85 px-3 py-1.5 text-xs font-medium text-[#dce5df] transition-colors hover:border-[#c9a24b]/60 hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.actions.settings}</span>
          </button>
        </div>
      </div>

      {/* Dimensional Table Centerpiece */}
      <BaccaratTable
        phase={phase}
        language={settings.language}
        playerSlots={playerSlots}
        bankerSlots={bankerSlots}
        displayedPlayerScore={displayedPlayerScore}
        displayedBankerScore={displayedBankerScore}
        currentRound={currentRound}
        replayingRoundNumber={replayingRoundNumber}
        shoeNumber={shoeNumber}
        roundNumber={roundNumber}
        deckCount={settings.deckCount}
        remainingCards={remainingCards}
        burnedCount={burnedCount}
        shoeProgress={shoeProgress}
        showCardValues={settings.showCardValues}
        dealDuration={dealDuration}
        autoDeal={autoDeal}
        isBusy={isBusy}
        onDeal={onDeal}
        onNewShoe={onNewShoe}
        onReplayLast={onReplayLast}
        onToggleAutoDeal={onToggleAutoDeal}
      />

      {/* Integrated Live Compact Scoreboard */}
      <RoadmapBoard
        roadmaps={roadmaps}
        language={settings.language}
        compact
        onSelectRound={onReplayByNumber}
      />
    </div>
  );
}
