import { describe, it, expect } from 'vitest';
import {
  makeDeck,
  attrsToId,
  isSet,
  thirdCardAttrs,
  findAllSets,
  generateDailyBoard,
  localDateStr,
  DAILY_MIN_SETS,
  type Card,
  type Attrs,
} from './index';

const card = (attrs: Attrs): Card => ({ id: attrsToId(attrs), attrs });

describe('makeDeck', () => {
  it('produces exactly 81 cards', () => {
    expect(makeDeck()).toHaveLength(81);
  });

  it('produces all-unique ids covering 0..80', () => {
    const ids = makeDeck().map((c) => c.id);
    expect(new Set(ids).size).toBe(81);
    expect(Math.min(...ids)).toBe(0);
    expect(Math.max(...ids)).toBe(80);
  });

  it('produces all-unique attribute tuples', () => {
    const keys = makeDeck().map((c) => c.attrs.join(''));
    expect(new Set(keys).size).toBe(81);
  });
});

describe('isSet truth table', () => {
  it('all-same on every attribute is a set', () => {
    // [1,r,oval,*] with shading all-different
    const a = card([1, 0, 0, 0]);
    const b = card([1, 0, 0, 1]);
    const c = card([1, 0, 0, 2]);
    expect(isSet(a, b, c)).toBe(true);
  });

  it('all-different on every attribute is a set', () => {
    const a = card([0, 0, 0, 0]);
    const b = card([1, 1, 1, 1]);
    const c = card([2, 2, 2, 2]);
    expect(isSet(a, b, c)).toBe(true);
  });

  it('exactly-two-same on one attribute is NOT a set', () => {
    // numbers 0,0,1 -> sum 1, not divisible by 3
    const a = card([0, 0, 0, 0]);
    const b = card([0, 1, 1, 1]);
    const c = card([1, 2, 2, 2]);
    expect(isSet(a, b, c)).toBe(false);
  });

  it('matches the third-card invariant for every pair', () => {
    const deck = makeDeck();
    // sample some pairs
    for (let i = 0; i < deck.length; i += 7) {
      for (let j = i + 1; j < deck.length; j += 11) {
        const third = card(thirdCardAttrs(deck[i].attrs, deck[j].attrs));
        expect(isSet(deck[i], deck[j], third)).toBe(true);
      }
    }
  });
});

describe('thirdCardAttrs', () => {
  it('returns the same value when both equal', () => {
    expect(thirdCardAttrs([0, 1, 2, 0], [0, 1, 2, 0])).toEqual([0, 1, 2, 0]);
  });

  it('returns 3-a-b when different', () => {
    expect(thirdCardAttrs([0, 0, 0, 0], [1, 1, 1, 1])).toEqual([2, 2, 2, 2]);
  });

  it('the computed third card always completes a set', () => {
    const a = card([2, 0, 1, 2]);
    const b = card([0, 0, 2, 1]);
    const c = card(thirdCardAttrs(a.attrs, b.attrs));
    expect(isSet(a, b, c)).toBe(true);
  });
});

describe('findAllSets', () => {
  it('finds the correct sets on a small known board', () => {
    // Board of 4 cards. Sets among them:
    //  - [1r oval solid], [1r oval striped], [1r oval open]  (all-same #/c/shape, diff shading)
    const c0 = card([0, 0, 0, 0]); // 1 red oval solid
    const c1 = card([0, 0, 0, 1]); // 1 red oval striped
    const c2 = card([0, 0, 0, 2]); // 1 red oval open
    const c3 = card([1, 1, 1, 1]); // 2 green diamond striped (no set with the trio above)
    const sets = findAllSets([c0, c1, c2, c3]);
    expect(sets).toEqual([[0, 1, 2]]);
  });

  it('reports each set exactly once and matches isSet', () => {
    const deck = makeDeck();
    const board = deck.slice(0, 12);
    const sets = findAllSets(board);
    // de-duplication check
    const keys = sets.map((t) => t.join(','));
    expect(new Set(keys).size).toBe(sets.length);
    // every reported triple is genuinely a set
    for (const [i, j, k] of sets) {
      expect(isSet(board[i], board[j], board[k])).toBe(true);
    }
  });

  it('returns no sets for a deliberately set-free pair', () => {
    const a = card([0, 0, 0, 0]);
    const b = card([0, 0, 0, 1]);
    expect(findAllSets([a, b])).toEqual([]);
  });
});

describe('daily board generation', () => {
  it('is deterministic for a given date', () => {
    const a = generateDailyBoard('2026-03-14');
    const b = generateDailyBoard('2026-03-14');
    expect(a.board.map((c) => c.id)).toEqual(b.board.map((c) => c.id));
    expect(a.seed).toBe(b.seed);
    expect(a.attempt).toBe(b.attempt);
  });

  it('always yields a 12-card board with >= 6 distinct sets', () => {
    const dates = [
      '2026-01-01',
      '2026-02-29' /* not a real date but still hashable */,
      '2026-06-29',
      '2026-12-31',
      '2027-07-04',
      '2030-10-10',
    ];
    for (const d of dates) {
      const db = generateDailyBoard(d);
      expect(db.board).toHaveLength(12);
      expect(db.setCount).toBe(findAllSets(db.board).length);
      expect(db.setCount).toBeGreaterThanOrEqual(DAILY_MIN_SETS);
    }
  });

  it('different dates generally produce different boards', () => {
    const a = generateDailyBoard('2026-06-01');
    const b = generateDailyBoard('2026-06-02');
    expect(a.board.map((c) => c.id)).not.toEqual(b.board.map((c) => c.id));
  });
});

describe('localDateStr', () => {
  it('formats a date as zero-padded YYYY-MM-DD', () => {
    expect(localDateStr(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(localDateStr(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});
