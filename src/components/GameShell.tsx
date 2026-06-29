import type { ReactNode } from 'react';
import './GameShell.css';

interface GameShellProps {
  title: string;
  onExit: () => void;
  /** Status pills / controls shown in the header bar. */
  status?: ReactNode;
  /** Optional content above the board (e.g. found-slots, scores). */
  hud?: ReactNode;
  children: ReactNode;
  /** Optional footer (e.g. deal-3-more button, hints). */
  footer?: ReactNode;
}

export function GameShell({ title, onExit, status, hud, children, footer }: GameShellProps) {
  return (
    <div className="game-shell">
      <header className="game-header">
        <button className="btn btn-ghost back-btn" onClick={onExit} aria-label="Back to menu">
          ‹ Menu
        </button>
        <h1 className="game-title">{title}</h1>
        <div className="game-status">{status}</div>
      </header>
      {hud && <div className="game-hud">{hud}</div>}
      <main className="game-board-area">{children}</main>
      {footer && <footer className="game-footer">{footer}</footer>}
    </div>
  );
}
