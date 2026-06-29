import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardGrid } from '../../components/CardGrid';
import { GameShell } from '../../components/GameShell';
import { useBoard } from '../../hooks/useBoard';
import { useStopwatch, formatTime } from '../../hooks/useTimer';
import { findOneSet } from '../../lib/set';
import { useApp } from '../../state/AppContext';
import type { ModeProps } from '../registry';
import type { CardState } from '../../components/Card';
import './classic.css';

export function ClassicMode({ onExit }: ModeProps) {
  const { settings, update } = useApp();
  const timer = useStopwatch();
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintReveal, setHintReveal] = useState(0); // 0,1,2 cards shown
  const startedRef = useRef(false);
  const savedRef = useRef(false);

  const onValidSet = useCallback(() => {
    setScore((s) => s + 1);
    setHintReveal(0);
  }, []);
  const onInvalidSet = useCallback(() => setMistakes((m) => m + 1), []);

  const board = useBoard({ autoEnsureSet: false, onValidSet, onInvalidSet });

  const handleClick = useCallback(
    (index: number) => {
      if (!startedRef.current) {
        startedRef.current = true;
        timer.start();
      }
      board.select(index);
    },
    [board, timer],
  );

  const restart = useCallback(() => {
    startedRef.current = false;
    savedRef.current = false;
    setScore(0);
    setMistakes(0);
    setHintsUsed(0);
    setHintReveal(0);
    timer.reset();
    board.reset();
  }, [board, timer]);

  const hint = useMemo(() => findOneSet(board.board), [board.board]);

  const showHint = useCallback(() => {
    if (!hint) return;
    setHintReveal((r) => Math.min(2, r + 1));
    setHintsUsed((h) => h + 1);
  }, [hint]);

  // Merge hint highlights into the state map.
  const states: Record<number, CardState> = { ...board.states };
  if (hint && hintReveal > 0) {
    for (let i = 0; i < hintReveal && i < hint.length; i++) {
      if (states[hint[i]] === undefined) states[hint[i]] = 'hint';
    }
  }

  const finished = board.gameOver;
  useEffect(() => {
    if (finished && startedRef.current && !savedRef.current) {
      savedRef.current = true;
      timer.stop();
      update((d) => ({
        ...d,
        classic: {
          gamesPlayed: d.classic.gamesPlayed + 1,
          totalSets: d.classic.totalSets + score,
        },
      }));
    }
  }, [finished, score, timer, update]);

  const attempts = score + mistakes;
  const accuracy = attempts === 0 ? 100 : Math.round((score / attempts) * 100);

  return (
    <GameShell
      title="Classic"
      onExit={onExit}
      status={
        <>
          <span className="pill">⭐ {score}</span>
          <span className="pill clock">{formatTime(timer.elapsedMs)}</span>
        </>
      }
      hud={
        <div className="classic-substatus">
          <span className="pill">Deck {board.deckRemaining}</span>
          <span className="pill">Misses {mistakes}</span>
        </div>
      }
      footer={
        !finished && (
          <>
            <button
              className="btn"
              onClick={showHint}
              disabled={!hint || hintReveal >= 2}
            >
              💡 Hint{hintsUsed > 0 ? ` (${hintsUsed})` : ''}
            </button>
            {board.noSetOnBoard && board.deckRemaining >= 3 && (
              <button className="btn btn-primary" onClick={board.dealThreeMore}>
                Deal 3 more
              </button>
            )}
          </>
        )
      }
    >
      {finished ? (
        <div className="summary card-surface">
          <h2>Deck cleared! 🎉</h2>
          <div className="summary-grid">
            <div><span>{score}</span>sets found</div>
            <div><span>{formatTime(timer.elapsedMs)}</span>time</div>
            <div><span>{accuracy}%</span>accuracy</div>
            <div><span>{hintsUsed}</span>hints used</div>
          </div>
          <div className="summary-actions">
            <button className="btn btn-primary" onClick={restart}>
              Play again
            </button>
            <button className="btn" onClick={onExit}>Back to menu</button>
          </div>
        </div>
      ) : (
        <CardGrid
          cards={board.board}
          selected={board.selected}
          states={states}
          colorblind={settings.colorblind}
          onCardClick={(i) => handleClick(i)}
        />
      )}
    </GameShell>
  );
}
