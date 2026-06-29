import { useCallback, useEffect, useRef, useState } from 'react';
import { CardGrid } from '../../components/CardGrid';
import { GameShell } from '../../components/GameShell';
import { useBoard } from '../../hooks/useBoard';
import { useStopwatch, formatTime } from '../../hooks/useTimer';
import { useApp } from '../../state/AppContext';
import type { ModeProps } from '../registry';
import '../classic/classic.css';

const START_LIVES = 3;

export function SurvivalMode({ onExit }: ModeProps) {
  const { settings, update, data } = useApp();
  const timer = useStopwatch();
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(START_LIVES);
  const [finished, setFinished] = useState(false);
  const startedRef = useRef(false);
  const savedRef = useRef(false);

  const onValidSet = useCallback(() => setScore((s) => s + 1), []);
  const onInvalidSet = useCallback(() => {
    setLives((l) => {
      const next = l - 1;
      if (next <= 0) setFinished(true);
      return Math.max(0, next);
    });
  }, []);

  const board = useBoard({ autoEnsureSet: true, onValidSet, onInvalidSet });

  useEffect(() => {
    if (finished) {
      timer.stop();
      if (!savedRef.current) {
        savedRef.current = true;
        update((d) => ({ ...d, survival: { best: Math.max(d.survival.best, score) } }));
      }
    }
  }, [finished, score, update, timer]);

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
    setLives(START_LIVES);
    setFinished(false);
    timer.reset();
    board.reset();
  }, [board, timer]);

  const hearts = '❤️'.repeat(lives) + '🖤'.repeat(START_LIVES - lives);

  return (
    <GameShell
      title="Survival"
      onExit={onExit}
      status={
        <>
          <span className="pill">⭐ {score}</span>
          <span className="pill" aria-label={`${lives} lives left`}>{hearts}</span>
        </>
      }
      hud={!finished && <span className="pill clock">{formatTime(timer.elapsedMs)}</span>}
    >
      {finished ? (
        <div className="summary card-surface">
          <h2>Game over 💔</h2>
          <div className="summary-grid">
            <div><span>{score}</span>sets survived</div>
            <div><span>{formatTime(timer.elapsedMs)}</span>time</div>
            <div><span>{data.survival.best}</span>personal best</div>
            <div><span>{score >= data.survival.best && score > 0 ? '🏆' : '—'}</span>{score >= data.survival.best && score > 0 ? 'new best!' : 'result'}</div>
          </div>
          <div className="summary-actions">
            <button className="btn btn-primary" onClick={restart}>Try again</button>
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
