import type { ShapeName } from '../lib/set';

/**
 * Classic SET symbols, drawn portrait (taller than wide) inside a 0..50 (x) by
 * 0..100 (y) box, then placed side-by-side in a horizontal row by the Card
 * component. Paths are closed so they can be filled (solid / striped) or
 * stroked only (open).
 */
export const SYMBOL_W = 50;
export const SYMBOL_H = 100;

export const SHAPE_PATHS: Record<ShapeName, string> = {
  // Vertical stadium / pill.
  oval:
    'M4,25 a21,21 0 0 1 42,0 v50 a21,21 0 0 1 -42,0 Z',
  // Tall rhombus.
  diamond:
    'M25,2 L48,50 L25,98 L2,50 Z',
  // Classic SET squiggle — a vertical S-curve (transpose of the well-tested
  // landscape squiggle, so the silhouette reads correctly and stripes stay flat).
  squiggle:
    'M30,14 C14,12 9,28 15,44 C20,58 24,70 16,84 C11,93 18,98 27,94 ' +
    'C40,92 44,74 38,58 C33,44 29,30 37,16 C41,9 35,5 30,14 Z',
};
