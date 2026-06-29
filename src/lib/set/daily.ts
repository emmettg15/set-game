import type { Card } from './cards';
import { makeDeck } from './cards';
import { findAllSets } from './findSets';
import { hashOf, mulberry32, shuffled } from './rng';

export interface DailyBoard {
  /** The date string this board was generated for (YYYY-MM-DD). */
  dateStr: string;
  /** The 12 fixed cards. */
  board: Card[];
  /** Seed actually used (after any retries). */
  seed: number;
  /** Retry attempt that produced the accepted board (0-based). */
  attempt: number;
  /** Number of distinct sets present on the board. */
  setCount: number;
}

/** Minimum distinct sets a daily board must contain. */
export const DAILY_MIN_SETS = 6;
/** Preferred upper bound — boards with more sets are easier, so bias below this. */
export const DAILY_MAX_SETS = 10;
/** Number of distinct sets the player must find to win the daily. */
export const DAILY_TARGET_FOUND = 6;

/** Format a Date into a local YYYY-MM-DD string (no timezone shift). */
export function localDateStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Deterministically generate the daily board for a given date string.
 *
 * The same `dateStr` always yields the identical board on every client:
 *  1. seed the PRNG from a hash of the date,
 *  2. shuffle the full 81-card deck and take the first 12,
 *  3. require >= DAILY_MIN_SETS distinct sets; prefer the 6..DAILY_MAX_SETS band,
 *  4. on failure, re-hash "dateStr#attempt" and retry deterministically.
 *
 * To bias toward the preferred band without risking non-termination, the first
 * pass over attempts only accepts boards in [MIN, MAX]; if no such board is
 * found within a bounded number of attempts, a second pass accepts any board
 * with >= MIN. Both passes are deterministic, so all clients agree.
 */
export function generateDailyBoard(dateStr: string): DailyBoard {
  const deck = makeDeck();
  const MAX_ATTEMPTS = 200;

  const build = (attempt: number) => {
    const seed = attempt === 0 ? hashOf(dateStr) : hashOf(`${dateStr}#${attempt}`);
    const board = shuffled(deck, mulberry32(seed)).slice(0, 12);
    const setCount = findAllSets(board).length;
    return { seed, board, setCount, attempt };
  };

  // Pass 1: prefer the [MIN, MAX] band.
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const r = build(attempt);
    if (r.setCount >= DAILY_MIN_SETS && r.setCount <= DAILY_MAX_SETS) {
      return { dateStr, ...r };
    }
  }

  // Pass 2: accept any board with >= MIN (guarantees a result).
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const r = build(attempt);
    if (r.setCount >= DAILY_MIN_SETS) {
      return { dateStr, ...r };
    }
  }

  // Extremely unlikely fallback: keep advancing until >= MIN.
  let attempt = MAX_ATTEMPTS;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const r = build(attempt);
    if (r.setCount >= DAILY_MIN_SETS) return { dateStr, ...r };
    attempt++;
  }
}

/** A stable integer "puzzle number" for display (days since the launch epoch). */
const EPOCH = Date.UTC(2026, 0, 1); // 2026-01-01
export function dailyNumber(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  return Math.floor((t - EPOCH) / 86400000) + 1;
}
