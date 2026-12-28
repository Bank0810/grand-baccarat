import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { TABLE_TEXTURES } from '../../assets/textures.ts';
import type { GamePhase, Language, RoundResult } from '../../game/types.ts';
import type { TableCardSlot } from '../../hooks/useBaccaratGame.ts';
import { getCopy } from '../../game/i18n.ts';
import { PlayingCard } from '../cards/PlayingCard.tsx';
import { CardBackSvg } from '../cards/CardFaceSvg.tsx';

interface BaccaratTableProps {
  phase: GamePhase;
  language: Language;
  playerSlots: TableCardSlot[];
  bankerSlots: TableCardSlot[];
  displayedPlayerScore: number | null;
  displayedBankerScore: number | null;
  currentRound: RoundResult | null;
  replayingRoundNumber: number | null;
  shoeNumber: number;
  roundNumber: number;
  deckCount: 6 | 8;
  remainingCards: number;
  burnedCount: number;
  shoeProgress: number;
  showCardValues: boolean;
  dealDuration: number;
  autoDeal: boolean;
  isBusy: boolean;
  onDeal: () => void;
  onNewShoe: () => void;
  onReplayLast: () => void;
  onToggleAutoDeal: () => void;
}

export function BaccaratTable({
  phase,
  language,
  playerSlots,
  bankerSlots,
  displayedPlayerScore,
  displayedBankerScore,
  currentRound,
  replayingRoundNumber,
  shoeNumber,
  roundNumber,
  deckCount,
  remainingCards,
  burnedCount,
  shoeProgress,
  showCardValues,
  dealDuration,
  autoDeal,
  isBusy,
  onDeal,
  onNewShoe,
  onReplayLast,
  onToggleAutoDeal,
}: BaccaratTableProps) {
  const t = getCopy(language);
  const showOutcome =
    (phase === 'ROUND_COMPLETE' || phase === 'SHOE_COMPLETE') && currentRound !== null;
  const playerWon = showOutcome && currentRound.outcome === 'PLAYER';
  const bankerWon = showOutcome && currentRound.outcome === 'BANKER';
  const isTie = showOutcome && currentRound.outcome === 'TIE';

  const announcement = (() => {
    if (phase === 'SHUFFLING') return t.table.shuffling;
    if (phase === 'REPLAYING' && replayingRoundNumber !== null) {
      return `${t.table.replaying} #${replayingRoundNumber}`;
    }
    if (phase === 'SHOE_COMPLETE' && !currentRound) return t.table.shoeComplete;
    if (showOutcome && currentRound) {
      const base =
        currentRound.outcome === 'PLAYER'
          ? t.table.playerWins
          : currentRound.outcome === 'BANKER'
            ? t.table.bankerWins
            : t.table.tieResult;
      const suffix = currentRound.isNatural
        ? ` · ${t.table.natural} ${Math.max(currentRound.playerScore, currentRound.bankerScore)}`
        : ` · ${currentRound.playerScore} – ${currentRound.bankerScore}`;
      return `${base}${suffix}`;
    }
    if (isBusy) return t.actions.dealing;
    return t.table.idlePrompt;
  })();

  return (
    <div className="space-y-4">
      {/* Curved Burled Walnut Mahogany Rail */}
      <div
        className="relative rounded-[28px] p-[10px] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.85),0_2px_0_rgba(255,220,145,0.16)_inset] sm:rounded-[38px] sm:p-[14px] lg:rounded-[48px] lg:p-[18px]"
        style={{
          backgroundImage: `linear-gradient(155deg, rgba(64,34,18,0.52), rgba(18,9,5,0.72)), url(${TABLE_TEXTURES.walnut})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Brushed Brass Inner Bezel */}
        <div className="relative rounded-[20px] border border-[#c9a24b]/45 bg-[#062419] p-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.65)_inset] sm:rounded-[28px] lg:rounded-[34px]">
          {/* Recessed Emerald Baize Felt */}
          <div
            className="relative overflow-hidden rounded-[18px] px-3 py-5 shadow-[0_18px_40px_rgba(0,0,0,0.55)_inset] sm:rounded-[26px] sm:px-6 sm:py-7 lg:rounded-[32px] lg:px-10 lg:py-9"
            style={{
              backgroundImage: `radial-gradient(ellipse 72% 68% at 50% 42%, rgba(28,118,82,0.42) 0%, rgba(10,54,37,0.35) 55%, rgba(4,20,14,0.78) 100%), url(${TABLE_TEXTURES.felt})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Subtle Gold Stitched Felt Geometry */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#e3c57c]/18 sm:inset-5 sm:rounded-[22px] lg:rounded-[26px]"
            />

            {/* Gentle ambient winner light shimmer (restrained, GPU-only opacity) */}
            <AnimatePresence>
              {showOutcome && currentRound?.isNatural && (
                <motion.div
                  key={`natural-glow-${currentRound.roundNumber}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.42, 0.16] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: playerWon
                      ? 'radial-gradient(circle at 30% 48%, rgba(86,162,235,0.38), transparent 52%)'
                      : bankerWon
                        ? 'radial-gradient(circle at 70% 48%, rgba(224,88,96,0.38), transparent 52%)'
                        : 'radial-gradient(circle at 50% 48%, rgba(227,197,124,0.34), transparent 55%)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* Top Table Metadata Strip (zero pills, quiet editorial typography) */}
            <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#d6ccb4]/85 sm:mb-7">
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span>
                  {t.table.shoe} {shoeNumber}
                </span>
                <span className="text-[#c9a24b]/50" aria-hidden="true">·</span>
                <span>{deckCount} Decks</span>
                <span className="text-[#c9a24b]/50" aria-hidden="true">·</span>
                <span>
                  {t.table.round} {currentRound ? currentRound.roundNumber : roundNumber}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span>
                  {remainingCards} {t.table.cardsLeft}
                </span>
                {burnedCount > 0 && (
                  <>
                    <span className="text-[#c9a24b]/50" aria-hidden="true">·</span>
                    <span className="text-[#b8c4bc]">
                      {t.table.burned} {burnedCount}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Main Playing Field: Discard Tray | Player | Divider | Banker | Shoe Dispenser */}
            <div className="relative z-10 grid grid-cols-2 items-center gap-3 sm:gap-6 lg:grid-cols-[92px_1fr_1px_1fr_92px] lg:gap-7">
              {/* Left Discard Tray (Desktop) */}
              <div className="hidden flex-col items-center gap-2 lg:flex">
                <div className="relative h-[86px] w-[60px] rounded-md border border-[#c9a24b]/30 bg-black/35 p-1 shadow-[0_6px_14px_rgba(0,0,0,0.45)_inset]">
                  {burnedCount > 0 && (
                    <div className="relative h-full w-full opacity-80">
                      <div className="absolute inset-0 translate-y-[2px]">
                        <CardBackSvg />
                      </div>
                      <div className="absolute inset-0">
                        <CardBackSvg />
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-wide text-[#c8bfaa]/75">
                  {t.table.discardTray}
                </span>
              </div>

              {/* PLAYER Zone */}
              <div
                className={`relative flex min-h-[168px] flex-col items-center justify-between rounded-2xl px-2 py-3.5 transition-colors duration-300 sm:min-h-[218px] sm:px-5 sm:py-5 ${
                  playerWon
                    ? 'bg-[#2a6db0]/18 ring-1 ring-[#6fb2f0]/70'
                    : 'bg-black/15 ring-1 ring-[#e3c57c]/16'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-semibold tracking-wider text-[#b6d7f7] sm:text-2xl">
                      {t.table.player}
                    </span>
                    {showOutcome && currentRound.playerPair && (
                      <span className="text-[11px] font-medium text-[#7fb9f0]">
                        {t.table.pair}
                      </span>
                    )}
                  </div>
                  <motion.div
                    key={`pscore-${displayedPlayerScore ?? 'empty'}`}
                    initial={{ scale: 0.82, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-lg font-bold tabular-nums shadow-inner sm:h-11 sm:w-11 sm:text-xl ${
                      playerWon
                        ? 'bg-[#3b82c4] text-white ring-2 ring-[#9dd0ff]'
                        : 'border border-[#c9a24b]/45 bg-[#091c15]/90 text-[#f3dfae]'
                    }`}
                    aria-label={`Player score ${displayedPlayerScore ?? 0}`}
                  >
                    {displayedPlayerScore ?? '–'}
                  </motion.div>
                </div>

                {/* Card Hand Area */}
                <div className="flex min-h-[96px] w-full items-center justify-center gap-1.5 sm:min-h-[126px] sm:gap-3">
                  <AnimatePresence mode="popLayout">
                    {playerSlots.map((slot) => (
                      <PlayingCard
                        key={slot.card.id}
                        card={slot.card}
                        revealed={slot.revealed}
                        isThirdCard={slot.isThirdCard}
                        showValueBadge={showCardValues}
                        dealDuration={dealDuration}
                        side="PLAYER"
                      />
                    ))}
                  </AnimatePresence>
                  {playerSlots.length === 0 && (
                    <div className="flex items-center gap-2 opacity-25" aria-hidden="true">
                      <div className="h-[84px] w-[58px] rounded-md border border-dashed border-[#e3c57c] sm:h-[114px] sm:w-[80px] lg:h-[136px] lg:w-[95px]" />
                      <div className="h-[84px] w-[58px] rounded-md border border-dashed border-[#e3c57c] sm:h-[114px] sm:w-[80px] lg:h-[136px] lg:w-[95px]" />
                    </div>
                  )}
                </div>

                <div className="min-h-[18px] text-[11px] font-medium text-[#8fc1ee]">
                  {playerWon ? (currentRound?.isNatural ? `${t.table.natural} · ` : '') + t.table.playerWins : isTie ? t.table.tie : ''}
                </div>
              </div>

              {/* Vertical hairline brass divider (Desktop) */}
              <div
                aria-hidden="true"
                className="hidden h-44 w-px bg-gradient-to-b from-transparent via-[#c9a24b]/45 to-transparent lg:block"
              />

              {/* BANKER Zone */}
              <div
                className={`relative flex min-h-[168px] flex-col items-center justify-between rounded-2xl px-2 py-3.5 transition-colors duration-300 sm:min-h-[218px] sm:px-5 sm:py-5 ${
                  bankerWon
                    ? 'bg-[#b3323a]/20 ring-1 ring-[#ef8288]/70'
                    : 'bg-black/15 ring-1 ring-[#e3c57c]/16'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-semibold tracking-wider text-[#f3b5b9] sm:text-2xl">
                      {t.table.banker}
                    </span>
                    {showOutcome && currentRound.bankerPair && (
                      <span className="text-[11px] font-medium text-[#ef8d93]">
                        {t.table.pair}
                      </span>
                    )}
                  </div>
                  <motion.div
                    key={`bscore-${displayedBankerScore ?? 'empty'}`}
                    initial={{ scale: 0.82, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-lg font-bold tabular-nums shadow-inner sm:h-11 sm:w-11 sm:text-xl ${
                      bankerWon
                        ? 'bg-[#cf4a50] text-white ring-2 ring-[#ffb4b8]'
                        : 'border border-[#c9a24b]/45 bg-[#091c15]/90 text-[#f3dfae]'
                    }`}
                    aria-label={`Banker score ${displayedBankerScore ?? 0}`}
                  >
                    {displayedBankerScore ?? '–'}
                  </motion.div>
                </div>

                {/* Card Hand Area */}
                <div className="flex min-h-[96px] w-full items-center justify-center gap-1.5 sm:min-h-[126px] sm:gap-3">
                  <AnimatePresence mode="popLayout">
                    {bankerSlots.map((slot) => (
                      <PlayingCard
                        key={slot.card.id}
                        card={slot.card}
                        revealed={slot.revealed}
                        isThirdCard={slot.isThirdCard}
                        showValueBadge={showCardValues}
                        dealDuration={dealDuration}
                        side="BANKER"
                      />
                    ))}
                  </AnimatePresence>
                  {bankerSlots.length === 0 && (
                    <div className="flex items-center gap-2 opacity-25" aria-hidden="true">
                      <div className="h-[84px] w-[58px] rounded-md border border-dashed border-[#e3c57c] sm:h-[114px] sm:w-[80px] lg:h-[136px] lg:w-[95px]" />
                      <div className="h-[84px] w-[58px] rounded-md border border-dashed border-[#e3c57c] sm:h-[114px] sm:w-[80px] lg:h-[136px] lg:w-[95px]" />
                    </div>
                  )}
                </div>

                <div className="min-h-[18px] text-[11px] font-medium text-[#f2989d]">
                  {bankerWon ? (currentRound?.isNatural ? `${t.table.natural} · ` : '') + t.table.bankerWins : isTie ? t.table.tie : ''}
                </div>
              </div>

              {/* Right Card Shoe Dispenser (Desktop) */}
              <div className="hidden flex-col items-center gap-2 lg:flex">
                <div className="relative h-[86px] w-[60px] rounded-md border border-[#c9a24b]/45 bg-[#120d0a] p-1 shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
                  <motion.div
                    animate={phase === 'SHUFFLING' ? { y: [-3, 3, -3, 0], rotate: [-2, 2, 0] } : {}}
                    transition={{ duration: 0.45 }}
                    className="relative h-full w-full"
                  >
                    <div className="absolute inset-0 translate-y-[4px] opacity-70">
                      <CardBackSvg />
                    </div>
                    <div className="absolute inset-0 translate-y-[2px] opacity-85">
                      <CardBackSvg />
                    </div>
                    <div className="absolute inset-0">
                      <CardBackSvg />
                    </div>
                  </motion.div>
                </div>
                <div className="w-[60px]">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-black/45">
                    <div
                      className="h-full bg-[#c9a24b] transition-all duration-300"
                      style={{ width: `${Math.max(4, 100 - shoeProgress)}%` }}
                    />
                  </div>
                </div>
                <span className="text-[11px] font-medium tracking-wide text-[#c8bfaa]/75">
                  {t.table.shoeDispenser}
                </span>
              </div>
            </div>

            {/* Center Announcement & Rule Explanation */}
            <div className="relative z-10 mt-5 text-center sm:mt-6">
              <div
                aria-live="polite"
                className={`font-display text-xl font-semibold tracking-wide sm:text-2xl ${
                  playerWon
                    ? 'text-[#9ecaf5]'
                    : bankerWon
                      ? 'text-[#f4a4a8]'
                      : isTie
                        ? 'text-[#7fd3a6]'
                        : 'text-[#efe2be]'
                }`}
              >
                {announcement}
              </div>

              {showOutcome && currentRound.explanations.length > 0 && (
                <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-[#cad6ce]/85 sm:text-[13px]">
                  {currentRound.explanations.map((ex) => ex[language]).join(' ')}
                </p>
              )}

              {!showOutcome && (
                <p className="mt-1 text-xs text-[#9cb4a6]/80">{t.table.simulationNote}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Control Bar Below Rail */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c9a24b]/22 bg-[#0b1e17]/90 px-4 py-3 shadow-lg">
        <div className="flex flex-wrap items-center gap-2.5">
          {phase === 'SHOE_COMPLETE' ? (
            <button
              type="button"
              onClick={onNewShoe}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9a24b] px-6 py-2.5 text-sm font-semibold text-[#0b1a14] shadow-md transition-colors hover:bg-[#dfb963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7ca80]"
            >
              <Shuffle className="h-4 w-4" />
              <span className="whitespace-nowrap">{t.actions.newShoe}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onDeal}
              disabled={isBusy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9a24b] px-6 py-2.5 text-sm font-semibold text-[#0b1a14] shadow-md transition-colors hover:bg-[#dfb963] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7ca80]"
            >
              <Layers className="h-4 w-4" />
              <span className="whitespace-nowrap">
                {isBusy ? t.actions.dealing : t.actions.deal}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAutoDeal}
            disabled={phase === 'SHOE_COMPLETE' || phase === 'SHUFFLING'}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm ${
              autoDeal
                ? 'border-[#e3c57c] bg-[#c9a24b]/20 text-[#f3dca0]'
                : 'border-[#c9a24b]/30 bg-[#102920] text-[#dce5df] hover:border-[#c9a24b]/60 hover:text-white'
            }`}
          >
            {autoDeal ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{autoDeal ? t.table.stopAuto : t.table.autoDeal}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayLast}
            disabled={!currentRound || isBusy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#c9a24b]/25 bg-[#0f261e] px-3.5 py-2 text-xs font-medium text-[#d5e0d9] whitespace-nowrap transition-colors hover:border-[#c9a24b]/55 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">{t.actions.replay}</span>
            <span className="sm:hidden">{t.actions.replayShort}</span>
          </button>

          <button
            type="button"
            onClick={onNewShoe}
            disabled={phase === 'SHUFFLING'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#c9a24b]/25 bg-[#0f261e] px-3.5 py-2 text-xs font-medium text-[#d5e0d9] whitespace-nowrap transition-colors hover:border-[#c9a24b]/55 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            <Shuffle className="h-4 w-4" />
            <span>{t.actions.newShoe}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
