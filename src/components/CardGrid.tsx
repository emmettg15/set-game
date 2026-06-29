import { Card, type CardState } from './Card';
import type { Card as CardModel } from '../lib/set';
import './CardGrid.css';

interface CardGridProps {
  cards: CardModel[];
  selected: number[];
  /** Map of board-index -> visual state override (e.g. hint/correct/wrong). */
  states?: Record<number, CardState>;
  disabled?: boolean;
  colorblind?: boolean;
  onCardClick?: (index: number, card: CardModel) => void;
}

export function CardGrid({
  cards,
  selected,
  states = {},
  disabled = false,
  colorblind = false,
  onCardClick,
}: CardGridProps) {
  return (
    <div className="card-grid" data-large={cards.length > 12 ? 'true' : 'false'}>
      {cards.map((card, i) => (
        <Card
          key={card.id}
          card={card}
          selected={selected.includes(i)}
          state={states[i] ?? 'idle'}
          colorblind={colorblind}
          disabled={disabled}
          onClick={() => onCardClick?.(i, card)}
        />
      ))}
    </div>
  );
}
