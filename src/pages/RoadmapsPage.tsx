import type { GameStatistics, Language, RoadmapData } from '../game/types.ts';
import { getCopy } from '../game/i18n.ts';
import { RoadmapBoard } from '../components/roadmaps/RoadmapBoard.tsx';

interface RoadmapsPageProps {
  roadmaps: RoadmapData;
  statistics: GameStatistics;
  language: Language;
  onSelectRound: (roundNumber: number) => void;
}

export default function RoadmapsPage({
  roadmaps,
  statistics,
  language,
  onSelectRound,
}: RoadmapsPageProps) {
  const t = getCopy(language);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#f3dfb0] sm:text-4xl">
            {t.roadmaps.title}
          </h1>
          <p className="mt-1 text-sm text-[#a8bbb0]">
            {t.stats.totalHands}: <span className="font-mono tabular-nums text-[#e6d19a]">{statistics.totalRounds}</span>
            {' · '}
            {t.table.player}: <span className="font-mono tabular-nums text-[#8fc1ee]">{statistics.playerWins}</span>
            {' · '}
            {t.table.banker}: <span className="font-mono tabular-nums text-[#f09a9f]">{statistics.bankerWins}</span>
            {' · '}
            {t.table.tie}: <span className="font-mono tabular-nums text-[#7ad1a3]">{statistics.ties}</span>
          </p>
        </div>
      </div>

      <RoadmapBoard
        roadmaps={roadmaps}
        language={language}
        onSelectRound={onSelectRound}
      />
    </div>
  );
}
