import type { Card } from './cards';
import { isSet, thirdCardAttrs } from './isSet';
import { attrsToId } from './cards';

export type Triple = [number, number, number];

/**
 * Return every index-triple [i,j,k] (i<j<k) of `board` that forms a valid SET.
 * O(n^2) using the "third card" invariant: for each pair, compute the unique
 * completing card and check whether it is present later in the board.
 */
export function findAllSets(board: Card[]): Triple[] {
  const n = board.length;
  const indexById = new Map<number, number>();
  for (let i = 0; i < n; i++) indexById.set(board[i].id, i);

  const out: Triple[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const thirdId = attrsToId(thirdCardAttrs(board[i].attrs, board[j].attrs));
      const k = indexById.get(thirdId);
      // Only count when k > j so each set is reported exactly once.
      if (k !== undefined && k > j) out.push([i, j, k]);
    }
  }
  return out;
}

/** True if at least one SET exists on the board. */
export function hasSet(board: Card[]): boolean {
  const n = board.length;
  const ids = new Set(board.map((c) => c.id));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const thirdId = attrsToId(thirdCardAttrs(board[i].attrs, board[j].attrs));
      if (ids.has(thirdId) && board[i].id !== thirdId && board[j].id !== thirdId) {
        return true;
      }
    }
  }
  return false;
}

/** Find one valid SET on the board, or null if none exists. */
export function findOneSet(board: Card[]): Triple | null {
  const sets = findAllSets(board);
  return sets.length > 0 ? sets[0] : null;
}

// Re-export for callers that want the public-facing isSet alongside findAllSets.
export { isSet };
