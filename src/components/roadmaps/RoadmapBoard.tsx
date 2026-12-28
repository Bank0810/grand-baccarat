import { memo, useEffect, useRef } from 'react';
import type { DerivedMark, DerivedRoadCell, Language, RoadmapData } from '../../game/types.ts';
import { getCopy } from '../../game/i18n.ts';

const PLAYER_BLUE = '#3b82c4';
const BANKER_RED = '#cf4a50';
const TIE_GREEN = '#38a169';
const GRID_LINE = 'rgba(201, 162, 75, 0.14)';

function DerivedMarkGlyph({
  mark,
  kind,
  size = 12,
}: {
  mark: DerivedMark | null;
  kind: 'bigEye' | 'small' | 'cockroach';
  size?: number;
}) {
  if (!mark) {
    return (
      <span className="inline-block text-[10px] text-[#70857a]" aria-hidden="true">
        —
      </span>
    );
  }
  const color = mark === 'red' ? BANKER_RED : PLAYER_BLUE;
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-label={mark === 'red' ? 'Red' : 'Blue'}>
      {kind === 'bigEye' && (
        <circle cx="6" cy="6" r="4" fill="none" stroke={color} strokeWidth="2" />
      )}
      {kind === 'small' && <circle cx="6" cy="6" r="4.2" fill={color} />}
      {kind === 'cockroach' && (
        <line
          x1="2.2"
          y1="9.8"
          x2="9.8"
          y2="2.2"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function DerivedGrid({
  title,
  cells,
  totalCols,
  minCols,
  kind,
  cellSize = 14,
}: {
  title: string;
  cells: DerivedRoadCell[];
  totalCols: number;
  minCols: number;
  kind: 'bigEye' | 'small' | 'cockroach';
  cellSize?: number;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cols = Math.max(minCols, totalCols + 2);
  const width = cols * cellSize;
  const height = 6 * cellSize;

  useEffect(() => {
    if (scrollRef.current && totalCols > minCols - 2) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [totalCols, minCols]);

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#b9c6be]">
        <span className="truncate">{title}</span>
        <span className="font-mono text-[10px] tabular-nums text-[#7e9186]">{cells.length}</span>
      </div>
      <div
        ref={scrollRef}
        className="overflow-x-auto rounded-md border border-[#c9a24b]/20 bg-[#081711]/90"
      >
        <svg width={width} height={height} className="block">
          {/* Grid lines */}
          {Array.from({ length: cols + 1 }).map((_, c) => (
            <line
              key={`v-${c}`}
              x1={c * cellSize}
              y1={0}
              x2={c * cellSize}
              y2={height}
              stroke={GRID_LINE}
              strokeWidth="0.7"
            />
          ))}
          {Array.from({ length: 7 }).map((_, r) => (
            <line
              key={`h-${r}`}
              x1={0}
              y1={r * cellSize}
              x2={width}
              y2={r * cellSize}
              stroke={GRID_LINE}
              strokeWidth="0.7"
            />
          ))}

          {cells.map((cell, idx) => {
            const cx = cell.col * cellSize + cellSize / 2;
            const cy = cell.row * cellSize + cellSize / 2;
            const color = cell.mark === 'red' ? BANKER_RED : PLAYER_BLUE;
            const radius = cellSize * 0.34;
            return (
              <g key={`${cell.roundNumber}-${idx}`}>
                <title>Round {cell.roundNumber}: {cell.mark}</title>
                {kind === 'bigEye' && (
                  <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color} strokeWidth="1.9" />
                )}
                {kind === 'small' && <circle cx={cx} cy={cy} r={radius + 0.3} fill={color} />}
                {kind === 'cockroach' && (
                  <line
                    x1={cx - radius}
                    y1={cy + radius}
                    x2={cx + radius}
                    y2={cy - radius}
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface RoadmapBoardProps {
  roadmaps: RoadmapData;
  language: Language;
  compact?: boolean;
  onSelectRound?: (roundNumber: number) => void;
}

export const RoadmapBoard = memo(function RoadmapBoard({
  roadmaps,
  language,
  compact = false,
  onSelectRound,
}: RoadmapBoardProps) {
  const t = getCopy(language);
  const bigRoadScrollRef = useRef<HTMLDivElement>(null);
  const beadScrollRef = useRef<HTMLDivElement>(null);

  const bigCell = compact ? 22 : 28;
  const minBigCols = compact ? 24 : 28;
  const bigCols = Math.max(minBigCols, roadmaps.bigRoadCols + 3);
  const bigWidth = bigCols * bigCell;
  const bigHeight = 6 * bigCell;

  const beadCell = compact ? 22 : 28;
  const minBeadCols = compact ? 8 : 14;
  const beadMaxCol = roadmaps.beadPlate.reduce((max, item) => Math.max(max, item.col), -1);
  const beadCols = Math.max(minBeadCols, beadMaxCol + 2);
  const beadWidth = beadCols * beadCell;
  const beadHeight = 6 * beadCell;

  useEffect(() => {
    if (bigRoadScrollRef.current && roadmaps.bigRoadCols > minBigCols - 3) {
      bigRoadScrollRef.current.scrollLeft = bigRoadScrollRef.current.scrollWidth;
    }
  }, [roadmaps.bigRoadCols, minBigCols]);

  useEffect(() => {
    if (beadScrollRef.current && beadMaxCol > minBeadCols - 2) {
      beadScrollRef.current.scrollLeft = beadScrollRef.current.scrollWidth;
    }
  }, [beadMaxCol, minBeadCols]);

  const hasData = roadmaps.beadPlate.length > 0;

  return (
    <section
      aria-label={t.roadmaps.title}
      className={`rounded-xl border border-[#c9a24b]/25 bg-[#0b1f18]/90 shadow-lg ${
        compact ? 'p-3.5 sm:p-4' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header row with quiet legend */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="font-display text-lg font-semibold text-[#f1dfb1] sm:text-xl">
            {t.roadmaps.bigRoad}
          </h2>
          {roadmaps.bigRoadLeadingTies > 0 && (
            <span className="font-mono text-xs tabular-nums text-[#74c69d]">
              {t.roadmaps.leadingTies}: {roadmaps.bigRoadLeadingTies}
            </span>
          )}
        </div>

        {/* Next outcome derived preview (analytical only) */}
        <div className="flex items-center gap-4 text-xs text-[#b8c6be]">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-[#7ab5e8]">{t.roadmaps.ifPlayer}</span>
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifPlayer.bigEye} kind="bigEye" />
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifPlayer.small} kind="small" />
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifPlayer.cockroach} kind="cockroach" />
          </div>
          <span className="text-[#4a6155]" aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-[#e67a80]">{t.roadmaps.ifBanker}</span>
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifBanker.bigEye} kind="bigEye" />
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifBanker.small} kind="small" />
            <DerivedMarkGlyph mark={roadmaps.nextPrediction.ifBanker.cockroach} kind="cockroach" />
          </div>
        </div>
      </div>

      {/* Main Big Road Grid */}
      <div
        ref={bigRoadScrollRef}
        className="overflow-x-auto rounded-lg border border-[#c9a24b]/22 bg-[#07150f]"
      >
        <svg width={bigWidth} height={bigHeight} className="block">
          {Array.from({ length: bigCols + 1 }).map((_, c) => (
            <line
              key={`bv-${c}`}
              x1={c * bigCell}
              y1={0}
              x2={c * bigCell}
              y2={bigHeight}
              stroke={GRID_LINE}
              strokeWidth="0.8"
            />
          ))}
          {Array.from({ length: 7 }).map((_, r) => (
            <line
              key={`bh-${r}`}
              x1={0}
              y1={r * bigCell}
              x2={bigWidth}
              y2={r * bigCell}
              stroke={GRID_LINE}
              strokeWidth="0.8"
            />
          ))}

          {!hasData && (
            <text
              x="16"
              y={bigHeight / 2 + 4}
              fontSize="12"
              fill="#6a8175"
              fontFamily="'DM Sans', system-ui, sans-serif"
            >
              {t.roadmaps.empty}
            </text>
          )}

          {roadmaps.bigRoad.map((cell) => {
            const cx = cell.col * bigCell + bigCell / 2;
            const cy = cell.row * bigCell + bigCell / 2;
            const color = cell.outcome === 'BANKER' ? BANKER_RED : PLAYER_BLUE;
            const radius = bigCell * 0.36;

            return (
              <g
                key={`big-${cell.roundNumber}`}
                onClick={onSelectRound ? () => onSelectRound(cell.roundNumber) : undefined}
                className={onSelectRound ? 'cursor-pointer' : undefined}
              >
                <title>
                  Round {cell.roundNumber}: {cell.outcome} ({cell.score})
                  {cell.ties > 0 ? ` · ${cell.ties} Tie` : ''}
                  {cell.playerPair ? ' · Player Pair' : ''}
                  {cell.bankerPair ? ' · Banker Pair' : ''}
                </title>
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={compact ? 2.2 : 2.6}
                />

                {/* Tie diagonal slash & count */}
                {cell.ties > 0 && (
                  <>
                    <line
                      x1={cx - radius * 0.85}
                      y1={cy + radius * 0.85}
                      x2={cx + radius * 0.85}
                      y2={cy - radius * 0.85}
                      stroke={TIE_GREEN}
                      strokeWidth={compact ? 1.8 : 2.1}
                      strokeLinecap="round"
                    />
                    {cell.ties > 1 && (
                      <text
                        x={cx}
                        y={cy + 3.2}
                        textAnchor="middle"
                        fontSize={compact ? 8 : 9.5}
                        fontWeight="700"
                        fontFamily="'JetBrains Mono', monospace"
                        fill="#7ae5ad"
                      >
                        {cell.ties}
                      </text>
                    )}
                  </>
                )}

                {/* Pair corner dots (Banker top-left red, Player bottom-right blue) */}
                {cell.bankerPair && (
                  <circle
                    cx={cx - radius * 0.68}
                    cy={cy - radius * 0.68}
                    r={compact ? 2.2 : 2.8}
                    fill={BANKER_RED}
                    stroke="#07150f"
                    strokeWidth="0.6"
                  />
                )}
                {cell.playerPair && (
                  <circle
                    cx={cx + radius * 0.68}
                    cy={cy + radius * 0.68}
                    r={compact ? 2.2 : 2.8}
                    fill={PLAYER_BLUE}
                    stroke="#07150f"
                    strokeWidth="0.6"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Three Derived Roads */}
      <div className={`mt-3 grid grid-cols-1 gap-3 md:grid-cols-3 ${compact ? '' : 'mt-5 gap-4'}`}>
        <DerivedGrid
          title={t.roadmaps.bigEyeBoy}
          cells={roadmaps.bigEyeBoy}
          totalCols={roadmaps.bigEyeCols}
          minCols={compact ? 14 : 18}
          kind="bigEye"
          cellSize={compact ? 13 : 16}
        />
        <DerivedGrid
          title={t.roadmaps.smallRoad}
          cells={roadmaps.smallRoad}
          totalCols={roadmaps.smallRoadCols}
          minCols={compact ? 14 : 18}
          kind="small"
          cellSize={compact ? 13 : 16}
        />
        <DerivedGrid
          title={t.roadmaps.cockroachRoad}
          cells={roadmaps.cockroachRoad}
          totalCols={roadmaps.cockroachCols}
          minCols={compact ? 14 : 18}
          kind="cockroach"
          cellSize={compact ? 13 : 16}
        />
      </div>

      {/* Full view includes Bead Plate & Legend */}
      {!compact && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#f1dfb1]">
              {t.roadmaps.beadPlate}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#9cb0a5]">
              <span>{t.roadmaps.redMeaning}</span>
              <span aria-hidden="true">·</span>
              <span>{t.roadmaps.blueMeaning}</span>
              <span aria-hidden="true">·</span>
              <span>{t.roadmaps.tieSlash}</span>
            </div>
          </div>

          <div
            ref={beadScrollRef}
            className="overflow-x-auto rounded-lg border border-[#c9a24b]/22 bg-[#07150f]"
          >
            <svg width={beadWidth} height={beadHeight} className="block">
              {Array.from({ length: beadCols + 1 }).map((_, c) => (
                <line
                  key={`pv-${c}`}
                  x1={c * beadCell}
                  y1={0}
                  x2={c * beadCell}
                  y2={beadHeight}
                  stroke={GRID_LINE}
                  strokeWidth="0.8"
                />
              ))}
              {Array.from({ length: 7 }).map((_, r) => (
                <line
                  key={`ph-${r}`}
                  x1={0}
                  y1={r * beadCell}
                  x2={beadWidth}
                  y2={r * beadCell}
                  stroke={GRID_LINE}
                  strokeWidth="0.8"
                />
              ))}

              {roadmaps.beadPlate.map((item) => {
                const cx = item.col * beadCell + beadCell / 2;
                const cy = item.row * beadCell + beadCell / 2;
                const fill =
                  item.outcome === 'BANKER'
                    ? BANKER_RED
                    : item.outcome === 'PLAYER'
                      ? PLAYER_BLUE
                      : TIE_GREEN;
                const label = item.outcome === 'BANKER' ? 'B' : item.outcome === 'PLAYER' ? 'P' : 'T';
                const radius = beadCell * 0.37;

                return (
                  <g
                    key={`bead-${item.roundNumber}`}
                    onClick={onSelectRound ? () => onSelectRound(item.roundNumber) : undefined}
                    className={onSelectRound ? 'cursor-pointer' : undefined}
                  >
                    <title>Round {item.roundNumber}: {item.outcome}</title>
                    <circle cx={cx} cy={cy} r={radius} fill={fill} />
                    <text
                      x={cx}
                      y={cy + 3.8}
                      textAnchor="middle"
                      fontSize={compact ? 10 : 11}
                      fontWeight="700"
                      fontFamily="'DM Sans', system-ui, sans-serif"
                      fill="#ffffff"
                    >
                      {label}
                    </text>
                    {item.bankerPair && (
                      <circle
                        cx={cx - radius * 0.68}
                        cy={cy - radius * 0.68}
                        r="2.8"
                        fill="#ff7b82"
                        stroke="#07150f"
                        strokeWidth="0.8"
                      />
                    )}
                    {item.playerPair && (
                      <circle
                        cx={cx + radius * 0.68}
                        cy={cy + radius * 0.68}
                        r="2.8"
                        fill="#89c4ff"
                        stroke="#07150f"
                        strokeWidth="0.8"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </section>
  );
});
