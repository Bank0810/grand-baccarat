import { memo } from 'react';
import { motion } from 'framer-motion';
import type { Card } from '../../game/types.ts';
import { CardBackSvg, CardFaceSvg } from './CardFaceSvg.tsx';

interface PlayingCardProps {
  card: Card;
  revealed: boolean;
  isThirdCard?: boolean;
  showValueBadge?: boolean;
  dealDuration?: number;
  side: 'PLAYER' | 'BANKER';
  sizeClass?: string;
}

export const PlayingCard = memo(function PlayingCard({
  card,
  revealed,
  isThirdCard = false,
  showValueBadge = false,
  dealDuration = 0.34,
  side,
  sizeClass = 'w-[62px] h-[88px] sm:w-[82px] sm:h-[117px] lg:w-[98px] lg:h-[140px]',
}: PlayingCardProps) {
  const dealX = side === 'PLAYER' ? 160 : 110;

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: dealX,
        y: -90,
        scale: 0.72,
        rotate: isThirdCard ? 70 : -12,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: isThirdCard ? 90 : 0,
      }}
      exit={{
        opacity: 0,
        x: -140,
        y: -40,
        scale: 0.85,
        transition: { duration: Math.min(0.24, dealDuration * 0.75) },
      }}
      transition={{
        duration: dealDuration,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`relative shrink-0 [perspective:1000px] ${sizeClass} ${
        isThirdCard ? 'mx-3 sm:mx-4 lg:mx-5' : ''
      }`}
    >
      <motion.div
        animate={{ rotateY: revealed ? 0 : 180 }}
        transition={{
          duration: Math.max(0.18, dealDuration * 0.85),
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative h-full w-full rounded-[8px] shadow-[0_14px_24px_-6px_rgba(0,0,0,0.65),0_4px_8px_-2px_rgba(0,0,0,0.45)] [transform-style:preserve-3d]"
      >
        {/* Front face */}
        <div className="absolute inset-0 [backface-visibility:hidden]">
          <CardFaceSvg card={card} showValueBadge={showValueBadge} />
        </div>

        {/* Back face */}
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <CardBackSvg />
        </div>
      </motion.div>
    </motion.div>
  );
});
