import { MODES } from '../modes/registry';
import { useApp } from '../state/AppContext';
import { formatTime } from '../hooks/useTimer';
import './Home.css';

interface HomeProps {
  onPlay: (modeId: string) => void;
  onOpenSettings: () => void;
  onOpenHowTo: () => void;
}

export function Home({ onPlay, onOpenSettings, onOpenHowTo }: HomeProps) {
  const { data } = useApp();

  const subFor = (id: string): string | null => {
    if (id === 'daily') {
      const s = data.daily;
      if (s.currentStreak > 0) return `🔥 ${s.currentStreak} day streak`;
      if (s.bestTimeMs) return `Best ${formatTime(s.bestTimeMs)}`;
      return null;
    }
    if (id === 'blitz' && data.blitz.best) return `Best ${data.blitz.best} sets`;
    if (id === 'survival' && data.survival.best) return `Best ${data.survival.best} sets`;
    return null;
  };

  return (
    <div className="home">
      <header className="home-head">
        <div className="home-brand">
          <span className="home-logo" aria-hidden="true">◆</span>
          <h1>SET</h1>
        </div>
        <p className="home-sub">A daily card puzzle of pattern &amp; logic.</p>
      </header>

      <div className="home-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-card ${m.featured ? 'featured' : ''}`}
            style={{ ['--mode-accent' as string]: m.accent }}
            onClick={() => onPlay(m.id)}
          >
            <span className="mode-icon" aria-hidden="true">{m.icon}</span>
            <span className="mode-text">
              <span className="mode-title">{m.title}</span>
              <span className="mode-tagline">{m.tagline}</span>
            </span>
            {subFor(m.id) && <span className="mode-sub">{subFor(m.id)}</span>}
          </button>
        ))}
      </div>

      <nav className="home-footer">
        <button className="btn btn-ghost" onClick={onOpenHowTo}>How to play</button>
        <button className="btn btn-ghost" onClick={onOpenSettings}>Settings</button>
      </nav>
    </div>
  );
}
