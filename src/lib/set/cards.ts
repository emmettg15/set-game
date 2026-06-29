/**
 * Core card model for SET.
 *
 * Each card has 4 attributes, each with 3 possible values, encoded as an
 * integer tuple in {0,1,2}: [number, color, shape, shading].
 *
 *   number:  0 -> 1 symbol,  1 -> 2 symbols, 2 -> 3 symbols
 *   color:   0 -> red,       1 -> green,     2 -> purple
 *   shape:   0 -> oval,      1 -> diamond,   2 -> squiggle
 *   shading: 0 -> solid,     1 -> striped,   2 -> open
 *
 * The id is the base-3 encoding of the tuple (0..80), so it is unique and
 * stable across deck shuffles.
 */

export type Attr = 0 | 1 | 2;
export type Attrs = [Attr, Attr, Attr, Attr];

export interface Card {
  /** Unique id 0..80 (base-3 encoding of attrs). */
  id: number;
  attrs: Attrs;
}

export const COLORS = ['red', 'green', 'purple'] as const;
export const SHAPES = ['oval', 'diamond', 'squiggle'] as const;
export const SHADINGS = ['solid', 'striped', 'open'] as const;
export const COUNTS = [1, 2, 3] as const;

export type ColorName = (typeof COLORS)[number];
export type ShapeName = (typeof SHAPES)[number];
export type ShadingName = (typeof SHADINGS)[number];

/** Convenience accessors for a card's decoded attributes. */
export const cardCount = (c: Card): 1 | 2 | 3 => COUNTS[c.attrs[0]];
export const cardColor = (c: Card): ColorName => COLORS[c.attrs[1]];
export const cardShape = (c: Card): ShapeName => SHAPES[c.attrs[2]];
export const cardShading = (c: Card): ShadingName => SHADINGS[c.attrs[3]];

/** Encode an attribute tuple to its unique id (0..80). */
export function attrsToId(attrs: Attrs): number {
  return attrs[0] * 27 + attrs[1] * 9 + attrs[2] * 3 + attrs[3];
}

/** Build the full 81-card deck. Cards are returned in id order. */
export function makeDeck(): Card[] {
  const deck: Card[] = [];
  for (let n = 0; n < 3; n++) {
    for (let c = 0; c < 3; c++) {
      for (let s = 0; s < 3; s++) {
        for (let h = 0; h < 3; h++) {
          const attrs: Attrs = [n as Attr, c as Attr, s as Attr, h as Attr];
          deck.push({ id: attrsToId(attrs), attrs });
        }
      }
    }
  }
  return deck;
}
