import { memo, useId } from 'react';
import {
  cardColor,
  cardCount,
  cardShape,
  cardShading,
  type Card as CardModel,
} from '../lib/set';
import { SHAPE_PATHS, SYMBOL_H, SYMBOL_W } from './shapes';
import './Card.css';

export type CardState = 'idle' | 'correct' | 'wrong' | 'hint';

interface CardProps {
  card: CardModel;
  selected?: boolean;
  state?: CardState;
  colorblind?: boolean;
  disabled?: boolean;
  onClick?: (card: CardModel) => void;
}

const COLOR_VAR: Record<ReturnType<typeof cardColor>, string> = {
  red: 'var(--set-red)',
  green: 'var(--set-green)',
  purple: 'var(--set-purple)',
};

const COLOR_GLYPH: Record<ReturnType<typeof cardColor>, string> = {
  red: 'R',
  green: 'G',
  purple: 'P',
};

// Card drawing canvas.
const CARD_W = 220;
const CARD_H = 132;
const GAP = 16;

function CardImpl({
  card,
  selected = false,
  state = 'idle',
  colorblind = false,
  disabled = false,
  onClick,
}: CardProps) {
  const uid = useId().replace(/:/g, '');
  const stripeId = `stripe-${uid}`;

  const color = cardColor(card);
  const shape = cardShape(card);
  const shading = cardShading(card);
  const count = cardCount(card);

  const path = SHAPE_PATHS[shape];

  // Lay `count` symbols out in a horizontal row, centered on the canvas.
  const totalW = count * SYMBOL_W + (count - 1) * GAP;
  const startX = (CARD_W - totalW) / 2;
  const startY = (CARD_H - SYMBOL_H) / 2;

  const fill =
    shading === 'solid'
      ? 'currentColor'
      : shading === 'striped'
        ? `url(#${stripeId})`
        : 'none';

  const a11yLabel = `${count} ${color} ${shading} ${shape}${count > 1 ? 's' : ''}`;

  return (
    <button
      type="button"
      className={[
        'set-card',
        selected ? 'is-selected' : '',
        `state-${state}`,
        disabled ? 'is-disabled' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={selected}
      aria-label={a11yLabel}
      disabled={disabled}
      onClick={() => onClick?.(card)}
    >
      {colorblind && <span className="cb-glyph" aria-hidden="true">{COLOR_GLYPH[color]}</span>}
      <svg
        className="set-card-svg"
        viewBox={`0 0 ${CARD_W} ${CARD_H}`}
        style={{ color: COLOR_VAR[color] }}
        role="img"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={stripeId}
            patternUnits="userSpaceOnUse"
            width="6"
            height="6"
            patternTransform="rotate(0)"
          >
            <line x1="0" y1="3" x2="6" y2="3" stroke="currentColor" strokeWidth="2.4" />
          </pattern>
        </defs>
        {Array.from({ length: count }, (_, i) => (
          <g key={i} transform={`translate(${startX + i * (SYMBOL_W + GAP)}, ${startY})`}>
            <path
              d={path}
              fill={fill}
              stroke="currentColor"
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    </button>
  );
}

export const Card = memo(CardImpl);
