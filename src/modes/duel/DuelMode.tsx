import { useCallback, useEffect, useRef, useState } from 'react';
import { CardGrid } from '../../components/CardGrid';
import { GameShell } from '../../components/GameShell';
import { useBoard } from '../../hooks/useBoard';
import { useApp } from '../../state/AppContext';
import type { ModeProps } from '../registry';
import '../classic/classic.css';
import './duel.css';

type Player = 1 | 2;
const TARGET = 6;
const LOCKOUT_MS = 2500;
const CLAIM_MS = 6000;

export function DuelMode({ onExit }: ModeProps) {
  const { settings } = useApp();
  const [scores, setScores] = useState<Record<Player, number>>({ 1: 0, 2: 0 });
  const [claimer, setClaimer] = useState<Player | null>(null);
  const [lockUntil, setLockUntil] = useState<Record<Player, number>>({ 1: 0, 2: 0 });
  const [claimDeadline, setClaimDeadline] = useState<number>(0);
  const [now, setNow] = useState<number>(() => Date.now());
  const [winner, setWinner] = useState<Player | null>(null);
  const claimerRef = useRef<Player | null>(null);
  claimerRef.current = claimer;

  const onValidSet = useCallback(() => {
    const p = claimerRef.current;
    if (!p) return;
    setScores((s) => {
      const next = { ...s, [p]: s[p] + 1 };
      if (next[p] >= TARGET) setWinner(p);
      return next;
    });
    setClaimer(null);
  }, []);

  const onInvalidSet = useCallback(() => {
    const p = claimerRef.current;
    if (!p) return;
    setLockUntil((l) => ({ ...l, [p]: Date.now() + LOCKOUT_MS }));
    setClaimer(null);
  }, []);

  const board = useBoard({ autoEnsureSet: true, onValidSet, onInvalidSet });

  // Tick for lockouts + claim countdown.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, []);

  // Claim timeout: buzzed but didn't complete in time -> forfeit turn + lockout.
  useEffect(() => {
    if (claimer && claimDeadline && now >= claimDeadline) {
      setLockUntil((l) => ({ ...l, [claimer]: Date.now() + LOCKOUT_MS }));
      setClaimer(null);
    }
  }, [now, claimer, claimDeadline]);

  const buzz = useCallback(
    (p: Player) => {
      if (winner) return;
      if (claimerRef.current) return; // someone already buzzed
      if (Date.now() < lockUntil[p]) return; // locked out
      setClaimer(p);
      setClaimDeadline(Date.now() + CLAIM_MS);
    },
    [winner, lockUntil],
  );

  // Keyboard: A = player 1, L = player 2.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a') buzz(1);
      else if (k === 'l') buzz(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buzz]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (!claimer || winner) return;
      board.select(index);
    },
    [board, claimer, winner],
  );

  const restart = useCallback(() => {
    setScores({ 1: 0, 2: 0 });
    setClaimer(null);
    setLockUntil({ 1: 0, 2: 0 });
    setWinner(null);
    board.reset();
  }, [board]);

  const claimRemaining = claimer ? Math.max(0, Math.ceil((claimDeadline - now) / 1000)) : 0;

  return (
    <GameShell
      title="2-Player Duel"
      onExit={onExit}
      status={<span className="pill">First to {TARGET}</span>}
      hud={
        !winner && (
          <div className="duel-bar">
            <PlayerPanel
              p={1}
              side="left"
              score={scores[1]}
              active={claimer === 1}
              locked={now < lockUntil[1]}
              claimRemaining={claimRemaining}
              disabled={!!winner || (!!claimer && claimer !== 1)}
              onBuzz={buzz}
            />
            <PlayerPanel
              p={2}
              side="right"
              score={scores[2]}
              active={claimer === 2}
              locked={now < lockUntil[2]}
              claimRemaining={claimRemaining}
              disabled={!!winner || (!!claimer && claimer !== 2)}
              onBuzz={buzz}
            />
          </div>
        )
      }
    >
      {winner ? (
        <div className="summary card-surface">
          <h2>Player {winner} wins! 🏆</h2>
          <div className="summary-grid">
            <div><span>{scores[1]}</span>Player 1</div>
            <div><span>{scores[2]}</span>Player 2</div>
          </div>
          <div className="summary-actions">
            <button className="btn btn-primary" onClick={restart}>Rematch</button>
            <button className="btn" onClick={onExit}>Back to menu</button>
          </div>
        </div>
      ) : (
        <>
          <p className="duel-hint">
            {claimer
              ? `Player ${claimer}: pick 3 cards!`
              : 'Buzz in (tap your panel or press A / L) before selecting a set.'}
          </p>
          <CardGrid
            cards={board.board}
            selected={board.selected}
            states={board.states}
            disabled={!claimer}
            colorblind={settings.colorblind}
            onCardClick={(i) => handleCardClick(i)}
          />
        </>
      )}
    </GameShell>
  );
}

interface PanelProps {
  p: Player;
  side: 'left' | 'right';
  score: number;
  active: boolean;
  locked: boolean;
  claimRemaining: number;
  disabled: boolean;
  onBuzz: (p: Player) => void;
}

function PlayerPanel({ p, side, score, active, locked, claimRemaining, disabled, onBuzz }: PanelProps) {
  const key = p === 1 ? 'A' : 'L';
  return (
    <button
      className={[
        'duel-panel',
        `side-${side}`,
        active ? 'is-active' : '',
        locked ? 'is-locked' : '',
      ].filter(Boolean).join(' ')}
      onClick={() => onBuzz(p)}
      disabled={disabled}
    >
      <span className="duel-score">{score}</span>
      <span className="duel-name">Player {p}</span>
      <span className="duel-key">
        {active ? `Pick! ${claimRemaining}s` : locked ? 'Locked…' : `Buzz · ${key}`}
      </span>
    </button>
  );
}
