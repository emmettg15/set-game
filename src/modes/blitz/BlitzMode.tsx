import { useCallback, useEffect, useRef, useState } from 'react';
import { CardGrid } from '../../components/CardGrid';
import { GameShell } from '../../components/GameShell';
import { useBoard } from '../../hooks/useBoard';
import { useStopwatch, formatTime } from '../../hooks/useTimer';
import { useApp } from '../../state/AppContext';
import type { ModeProps } from '../registry';
import '../classic/classic.css';

const LIMIT_MS = 60_000;

export function BlitzMode({ onExit }: ModeProps) {
  const { settings, update, data } = useApp();
  const timer = useStopwatch();
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const startedRef = useRef(false);
  const savedRef = useRef(false);

  const onValidSet = useCallback(() => setScore((s) => s + 1), []);
  const onInvalidSet = useCallback(() => setMistakes((m) => m + 1), []);
  const board = useBoard({ autoEnsureSet: true, onValidSet, onInvalidSet });

  const remaining = Math.max(0, LIMIT_MS - timer.elapsedMs);

  // End the game when the clock runs out.
  useEffect(() => {
    if (startedRef.current && !finished && timer.elapsedMs >= LIMIT_MS) {
      timer.stop();
      setFinished(true);
    }
  }, [timer.elapsedMs, finished, timer]);

  useEffect(() => {
    if (finished && !savedRef.current) {
      savedRef.current = true;
      update((d) => ({ ...d, blitz: { best: Math.max(d.blitz.best, score) } }));
    }
  }, [finished, score, update]);

  const handleClick = useCallback(
    (index: number) => {
      if (finished) return;
      if (!startedRef.current) {
        startedRef.current = true;
        timer.start();
      }
      board.select(index);
    },
    [board, timer, finished],
  );

  const restart = useCallback(() => {
    startedRef.current = false;
    savedRef.current = false;
    setScore(0);
    setMistakes(0);
    setFinished(false);
    timer.reset();
    board.reset();
  }, [board, timer]);

  const low = remaining <= 10_000;

  return (
    <GameShell
      title="Blitz"
      onExit={onExit}
      status={
        <>
          <span className="pill">⭐ {score}</span>
          <span className="pill clock" style={low ? { color: 'var(--bad)' } : undefined}>
            {formatTime(remaining)}
          </span>
        </>
      }
      hud={
        !finished && (
          <span className="pill">
            {startedRef.current ? 'Go!' : 'Tap a card to start the 60s clock'}
          </span>
        )
      }
    >
      {finished ? (
        <div className="summary card-surface">
          <h2>Time! ⚡</h2>
          <div className="summary-grid">
            <div><span>{score}</span>sets</div>
            <div><span>{mistakes}</span>misses</div>
            <div><span>{data.blitz.best}</span>personal best</div>
            <div><span>{score >= data.blitz.best && score > 0 ? '🏆' : '—'}</span>{score >= data.blitz.best && score > 0 ? 'new best!' : 'result'}</div>
          </div>
          <div className="summary-actions">
            <button className="btn btn-primary" onClick={restart}>Play again</button>
            <button className="btn" onClick={onExit}>Back to menu</button>
          </div>
        </div>
      ) : (
        <CardGrid
          cards={board.board}
          selected={board.selected}
          states={board.states}
          colorblind={settings.colorblind}
          onCardClick={(i) => handleClick(i)}
        />
      )}
    </GameShell>
  );
}
