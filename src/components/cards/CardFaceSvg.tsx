import { memo } from 'react';
import type { Card, Suit } from '../../game/types.ts';
import { isRedSuit } from '../../game/logic/cardUtils.ts';

interface SuitGlyphProps {
  suit: Suit;
  size: number;
  x: number;
  y: number;
  color: string;
  rotate?: number;
}

function SuitGlyph({ suit, size, x, y, color, rotate = 0 }: SuitGlyphProps) {
  const transform = `translate(${x} ${y}) rotate(${rotate}) scale(${size / 100})`;
  return (
    <g transform={transform} fill={color}>
      {suit === 'spades' && (
        <path d="M0-48 C14-26 42-10 42 14 C42 30 28 38 14 34 C9 32 5 29 3 26 C4 36 10 44 18 48 L-18 48 C-10 44 -4 36 -3 26 C-5 29 -9 32 -14 34 C-28 38 -42 30 -42 14 C-42-10 -14-26 0-48 Z" />
      )}
      {suit === 'hearts' && (
        <path d="M0 44 C-16 30 -44 10 -44-16 C-44-34 -30-46 -15-46 C-6-46 0-40 0-32 C0-40 6-46 15-46 C30-46 44-34 44-16 C44 10 16 30 0 44 Z" />
      )}
      {suit === 'diamonds' && <path d="M0-48 L36 0 L0 48 L-36 0 Z" />}
      {suit === 'clubs' && (
        <path d="M0-46 C12-46 22-36 22-24 C22-17 18-10 12-6 C16-9 21-11 26-11 C38-11 46-1 46 11 C46 23 36 33 24 33 C14 33 6 26 4 17 C5 31 10 41 19 48 L-19 48 C-10 41 -5 31 -4 17 C-6 26 -14 33 -24 33 C-36 33 -46 23 -46 11 C-46-1 -38-11 -26-11 C-21-11 -16-9 -12-6 C-18-10 -22-17 -22-24 C-22-36 -12-46 0-46 Z" />
      )}
    </g>
  );
}

/** Standard casino pip coordinates normalized to viewBox 0 0 140 200 */
const PIP_LAYOUTS: Record<string, Array<{ x: number; y: number; r?: number }>> = {
  '2': [
    { x: 70, y: 46 },
    { x: 70, y: 154, r: 180 },
  ],
  '3': [
    { x: 70, y: 44 },
    { x: 70, y: 100 },
    { x: 70, y: 156, r: 180 },
  ],
  '4': [
    { x: 46, y: 46 },
    { x: 94, y: 46 },
    { x: 46, y: 154, r: 180 },
    { x: 94, y: 154, r: 180 },
  ],
  '5': [
    { x: 46, y: 46 },
    { x: 94, y: 46 },
    { x: 70, y: 100 },
    { x: 46, y: 154, r: 180 },
    { x: 94, y: 154, r: 180 },
  ],
  '6': [
    { x: 46, y: 46 },
    { x: 94, y: 46 },
    { x: 46, y: 100 },
    { x: 94, y: 100 },
    { x: 46, y: 154, r: 180 },
    { x: 94, y: 154, r: 180 },
  ],
  '7': [
    { x: 46, y: 46 },
    { x: 94, y: 46 },
    { x: 70, y: 73 },
    { x: 46, y: 100 },
    { x: 94, y: 100 },
    { x: 46, y: 154, r: 180 },
    { x: 94, y: 154, r: 180 },
  ],
  '8': [
    { x: 46, y: 44 },
    { x: 94, y: 44 },
    { x: 70, y: 72 },
    { x: 46, y: 100 },
    { x: 94, y: 100 },
    { x: 70, y: 128, r: 180 },
    { x: 46, y: 156, r: 180 },
    { x: 94, y: 156, r: 180 },
  ],
  '9': [
    { x: 45, y: 42 },
    { x: 95, y: 42 },
    { x: 45, y: 80 },
    { x: 95, y: 80 },
    { x: 70, y: 100 },
    { x: 45, y: 120, r: 180 },
    { x: 95, y: 120, r: 180 },
    { x: 45, y: 158, r: 180 },
    { x: 95, y: 158, r: 180 },
  ],
  '10': [
    { x: 45, y: 42 },
    { x: 95, y: 42 },
    { x: 70, y: 61 },
    { x: 45, y: 80 },
    { x: 95, y: 80 },
    { x: 45, y: 120, r: 180 },
    { x: 95, y: 120, r: 180 },
    { x: 70, y: 139, r: 180 },
    { x: 45, y: 158, r: 180 },
    { x: 95, y: 158, r: 180 },
  ],
};

function CourtEmblem({ rank, suit, color }: { rank: 'J' | 'Q' | 'K'; suit: Suit; color: string }) {
  const gold = '#b88d3a';
  const dark = '#1d2228';
  const secondary = isRedSuit(suit) ? '#8f1f2a' : '#1b3146';

  return (
    <g>
      {/* Ornate court inner frame */}
      <rect
        x="29"
        y="34"
        width="82"
        height="132"
        rx="4"
        fill="#f4eee0"
        stroke={gold}
        strokeWidth="1.25"
      />
      <rect
        x="33"
        y="38"
        width="74"
        height="124"
        rx="2"
        fill="none"
        stroke={secondary}
        strokeOpacity="0.35"
        strokeWidth="0.75"
      />

      {/* Geometric double-headed luxury motif */}
      <path d="M33 100 L107 100" stroke={gold} strokeWidth="0.8" strokeOpacity="0.6" />
      <path
        d="M44 46 L70 38 L96 46 L96 74 Q70 90 44 74 Z"
        fill={secondary}
        fillOpacity="0.12"
        stroke={gold}
        strokeWidth="0.9"
      />
      <path
        d="M44 154 L70 162 L96 154 L96 126 Q70 110 44 126 Z"
        fill={secondary}
        fillOpacity="0.12"
        stroke={gold}
        strokeWidth="0.9"
      />

      {/* Crown / Crest iconography */}
      {rank === 'K' && (
        <>
          <path
            d="M52 67 L55 51 L63 60 L70 47 L77 60 L85 51 L88 67 Z"
            fill={gold}
            stroke={dark}
            strokeWidth="0.8"
          />
          <path
            d="M52 133 L55 149 L63 140 L70 153 L77 140 L85 149 L88 133 Z"
            fill={gold}
            stroke={dark}
            strokeWidth="0.8"
          />
        </>
      )}
      {rank === 'Q' && (
        <>
          <path
            d="M55 67 L59 53 L70 61 L81 53 L85 67 Z"
            fill={gold}
            stroke={dark}
            strokeWidth="0.8"
          />
          <circle cx="70" cy="49" r="3.2" fill={color} />
          <path
            d="M55 133 L59 147 L70 139 L81 147 L85 133 Z"
            fill={gold}
            stroke={dark}
            strokeWidth="0.8"
          />
          <circle cx="70" cy="151" r="3.2" fill={color} />
        </>
      )}
      {rank === 'J' && (
        <>
          <path
            d="M57 67 L70 48 L83 67 L70 73 Z"
            fill={secondary}
            stroke={gold}
            strokeWidth="1"
          />
          <path
            d="M57 133 L70 152 L83 133 L70 127 Z"
            fill={secondary}
            stroke={gold}
            strokeWidth="1"
          />
        </>
      )}

      {/* Center medallion */}
      <circle cx="70" cy="100" r="19" fill="#fbf8f1" stroke={gold} strokeWidth="1.2" />
      <circle
        cx="70"
        cy="100"
        r="15"
        fill="none"
        stroke={secondary}
        strokeOpacity="0.25"
        strokeWidth="0.7"
      />
      <SuitGlyph suit={suit} size={20} x={70} y={100} color={color} />

      {/* Court rank letter accents */}
      <text
        x="70"
        y="88"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fill={dark}
      >
        {rank}
      </text>
      <text
        x="70"
        y="120"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fill={dark}
      >
        {rank}
      </text>
    </g>
  );
}

export const CardFaceSvg = memo(function CardFaceSvg({
  card,
  showValueBadge = false,
}: {
  card: Card;
  showValueBadge?: boolean;
}) {
  const isRed = isRedSuit(card.suit);
  const color = isRed ? '#b4232d' : '#171c22';
  const pips = PIP_LAYOUTS[card.rank];

  return (
    <svg
      viewBox="0 0 140 200"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${card.rank} of ${card.suit}`}
    >
      <defs>
        <linearGradient id={`linen-${card.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="55%" stopColor="#f8f4ea" />
          <stop offset="100%" stopColor="#eee6d5" />
        </linearGradient>
      </defs>

      {/* Card ivory stock */}
      <rect
        x="1"
        y="1"
        width="138"
        height="198"
        rx="10"
        fill={`url(#linen-${card.id})`}
        stroke="#d8ccb4"
        strokeWidth="1.2"
      />
      {/* Subtle hairline inlay */}
      <rect
        x="6"
        y="6"
        width="128"
        height="188"
        rx="6"
        fill="none"
        stroke="#c9b48a"
        strokeWidth="0.6"
        strokeOpacity="0.45"
      />

      {/* Top-left index */}
      <text
        x="16"
        y="27"
        textAnchor="middle"
        fontSize={card.rank === '10' ? '18' : '21'}
        fontWeight="700"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fill={color}
        letterSpacing={card.rank === '10' ? '-0.8' : '0'}
      >
        {card.rank}
      </text>
      <SuitGlyph suit={card.suit} size={13} x={16} y={40} color={color} />

      {/* Bottom-right index (rotated 180) */}
      <g transform="rotate(180 70 100)">
        <text
          x="16"
          y="27"
          textAnchor="middle"
          fontSize={card.rank === '10' ? '18' : '21'}
          fontWeight="700"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fill={color}
          letterSpacing={card.rank === '10' ? '-0.8' : '0'}
        >
          {card.rank}
        </text>
        <SuitGlyph suit={card.suit} size={13} x={16} y={40} color={color} />
      </g>

      {/* Center artwork */}
      {card.rank === 'A' && (
        <g>
          <circle
            cx="70"
            cy="100"
            r="34"
            fill="none"
            stroke="#c59c44"
            strokeWidth="0.9"
            strokeOpacity="0.7"
          />
          <circle
            cx="70"
            cy="100"
            r="29"
            fill="none"
            stroke={color}
            strokeWidth="0.5"
            strokeOpacity="0.2"
          />
          <SuitGlyph suit={card.suit} size={48} x={70} y={100} color={color} />
        </g>
      )}

      {(card.rank === 'J' || card.rank === 'Q' || card.rank === 'K') && (
        <CourtEmblem rank={card.rank} suit={card.suit} color={color} />
      )}

      {pips &&
        pips.map((pip, idx) => (
          <SuitGlyph
            key={idx}
            suit={card.suit}
            size={21}
            x={pip.x}
            y={pip.y}
            rotate={pip.r ?? 0}
            color={color}
          />
        ))}

      {/* Optional compact Baccarat value indicator in corner */}
      {showValueBadge && (
        <g transform="translate(118 18)">
          <rect
            x="-10"
            y="-9"
            width="20"
            height="17"
            rx="4"
            fill="#143d2c"
            fillOpacity="0.92"
          />
          <text
            x="0"
            y="3.5"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fontFamily="'JetBrains Mono', monospace"
            fill="#e9cd83"
          >
            {card.value}
          </text>
        </g>
      )}
    </svg>
  );
});

export const CardBackSvg = memo(function CardBackSvg() {
  return (
    <svg
      viewBox="0 0 140 200"
      className="h-full w-full select-none"
      role="img"
      aria-label="Card back"
    >
      <defs>
        <pattern id="guilloche" width="12" height="12" patternUnits="userSpaceOnUse">
          <path
            d="M6 0 L12 6 L6 12 L0 6 Z"
            fill="none"
            stroke="#d4ae5c"
            strokeWidth="0.6"
            strokeOpacity="0.45"
          />
        </pattern>
        <linearGradient id="burgundy-back" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6a1b26" />
          <stop offset="50%" stopColor="#4f121b" />
          <stop offset="100%" stopColor="#350b12" />
        </linearGradient>
      </defs>

      <rect x="1" y="1" width="138" height="198" rx="10" fill="#fbf6eb" stroke="#d5c6ab" />
      <rect x="8" y="8" width="124" height="184" rx="6" fill="url(#burgundy-back)" />
      <rect
        x="12"
        y="12"
        width="116"
        height="176"
        rx="4"
        fill="url(#guilloche)"
        stroke="#cfa855"
        strokeWidth="1.2"
      />
      <rect
        x="16"
        y="16"
        width="108"
        height="168"
        rx="3"
        fill="none"
        stroke="#e7cb83"
        strokeWidth="0.6"
        strokeOpacity="0.65"
      />

      {/* Central crest diamond */}
      <g transform="translate(70 100)">
        <path
          d="M0-30 L22 0 L0 30 L-22 0 Z"
          fill="#4a1119"
          stroke="#dfb965"
          strokeWidth="1.4"
        />
        <path
          d="M0-20 L14 0 L0 20 L-14 0 Z"
          fill="none"
          stroke="#dfb965"
          strokeWidth="0.8"
        />
        <circle cx="0" cy="0" r="4.5" fill="#e4c274" />
      </g>
    </svg>
  );
});
