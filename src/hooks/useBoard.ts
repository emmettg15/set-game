import { useCallback, useEffect, useRef, useState } from 'react';
import {
  makeDeck,
  hasSet,
  isSet,
  mulberry32,
  shuffled,
  type Card,
} from '../lib/set';
import type { CardState } from '../components/Card';

interface Engine {
  board: Card[];
  deck: Card[];
}

interface UseBoardOptions {
  /** When the board has no set, automatically deal 3 more (timed modes). */
  autoEnsureSet?: boolean;
  /** Optional seed for a deterministic shuffle (used by tests/practice). */
  seed?: number;
  onValidSet?: (cards: Card[]) => void;
  onInvalidSet?: (cards: Card[]) => void;
}

const BASE_SIZE = 12;

function dealNew(seed?: number): Engine {
  const full =
    seed === undefined
      ? shuffled(makeDeck(), Math.random)
      : shuffled(makeDeck(), mulberry32(seed));
  return { board: full.slice(0, BASE_SIZE), deck: full.slice(BASE_SIZE) };
}

/** Remove the 3 cards at `indices`; replace in place (or shrink if board>12). */
function removeAndRefill(e: Engine, indices: number[], autoEnsureSet: boolean): Engine {
  const remove = new Set(indices);
  let deck = e.deck.slice();
  let board: Card[];

  if (e.board.length > BASE_SIZE) {
    // We previously dealt extra cards — shrink back toward 12, no refill.
    board = e.board.filter((_, i) => !remove.has(i));
  } else {
    // Replace each removed slot with a fresh card to keep positions stable.
    board = [];
    for (let i = 0; i < e.board.length; i++) {
      if (!remove.has(i)) {
        board.push(e.board[i]);
      } else if (deck.length > 0) {
        board.push(deck[0]);
        deck = deck.slice(1);
      }
      // else: out of cards — slot disappears (board shrinks below 12).
    }
  }

  let next: Engine = { board, deck };
  if (autoEnsureSet) next = ensureSet(next);
  return next;
}

/** While no set exists and cards remain, deal 3 more. */
function ensureSet(e: Engine): Engine {
  let { board, deck } = e;
  while (!hasSet(board) && deck.length >= 3) {
    board = board.concat(deck.slice(0, 3));
    deck = deck.slice(3);
  }
  return { board, deck };
}

export function useBoard(options: UseBoardOptions = {}) {
  const { autoEnsureSet = false, seed, onValidSet, onInvalidSet } = options;
  const [engine, setEngine] = useState<Engine>(() => {
    const e = dealNew(seed);
    return autoEnsureSet ? ensureSet(e) : e;
  });
  const [selected, setSelected] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ kind: CardState; indices: number[] } | null>(null);
  const busy = useRef(false);

  // Keep latest callbacks without re-binding select().
  const cbRef = useRef({ onValidSet, onInvalidSet });
  cbRef.current = { onValidSet, onInvalidSet };

  const clearFeedbackTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (clearFeedbackTimer.current) window.clearTimeout(clearFeedbackTimer.current);
    },
    [],
  );

  const select = useCallback((index: number) => {
    if (busy.current) return;
    setSelected((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  }, []);

  // Evaluate as a commit effect (never inside a state updater) so React's
  // StrictMode double-invocation of updaters can't fire it twice.
  useEffect(() => {
    if (selected.length !== 3 || busy.current) return;
    busy.current = true;
    const idxs = selected;
    const cards = idxs.map((i) => engine.board[i]);
    const valid = isSet(cards[0], cards[1], cards[2]);
    setFeedback({ kind: valid ? 'correct' : 'wrong', indices: idxs });

    clearFeedbackTimer.current = window.setTimeout(() => {
      if (valid) {
        setEngine((e) => removeAndRefill(e, idxs, autoEnsureSet));
        cbRef.current.onValidSet?.(cards);
      } else {
        cbRef.current.onInvalidSet?.(cards);
      }
      setSelected([]);
      setFeedback(null);
      busy.current = false;
    }, valid ? 480 : 520);
  }, [selected, engine.board, autoEnsureSet]);

  const dealThreeMore = useCallback(() => {
    setEngine((e) => {
      if (e.deck.length < 3) return e;
      return { board: e.board.concat(e.deck.slice(0, 3)), deck: e.deck.slice(3) };
    });
  }, []);

  const reset = useCallback(
    (newSeed?: number) => {
      if (clearFeedbackTimer.current) window.clearTimeout(clearFeedbackTimer.current);
      busy.current = false;
      setSelected([]);
      setFeedback(null);
      const e = dealNew(newSeed ?? seed);
      setEngine(autoEnsureSet ? ensureSet(e) : e);
    },
    [autoEnsureSet, seed],
  );

  const noSetOnBoard = !hasSet(engine.board);
  const gameOver = noSetOnBoard && engine.deck.length < 3;

  const states: Record<number, CardState> = {};
  if (feedback) for (const i of feedback.indices) states[i] = feedback.kind;

  return {
    board: engine.board,
    deckRemaining: engine.deck.length,
    selected,
    states,
    noSetOnBoard,
    gameOver,
    select,
    dealThreeMore,
    reset,
  };
}
