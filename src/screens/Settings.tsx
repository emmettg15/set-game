import { useApp } from '../state/AppContext';
import { DEFAULT_DATA, type ThemePref } from '../state/storage';
import './Settings.css';

export function Settings({ onBack }: { onBack: () => void }) {
  const { settings, setSettings, update } = useApp();

  const themes: { value: ThemePref; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <div className="settings">
      <header className="settings-head">
        <button className="btn btn-ghost" onClick={onBack}>‹ Menu</button>
        <h1>Settings</h1>
        <span style={{ width: 64 }} />
      </header>

      <section className="setting-group card-surface">
        <div className="setting-row">
          <div>
            <div className="setting-label">Theme</div>
            <div className="setting-help">Follow your device or pick one.</div>
          </div>
          <div className="seg">
            {themes.map((t) => (
              <button
                key={t.value}
                className={`seg-btn ${settings.theme === t.value ? 'active' : ''}`}
                onClick={() => setSettings({ theme: t.value })}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Colorblind-friendly mode</div>
            <div className="setting-help">High-contrast palette + a letter per color (R / G / P).</div>
          </div>
          <Toggle
            on={settings.colorblind}
            onChange={(v) => setSettings({ colorblind: v })}
            label="Colorblind mode"
          />
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Sound</div>
            <div className="setting-help">Audio cues (coming soon).</div>
          </div>
          <Toggle
            on={settings.sound}
            onChange={(v) => setSettings({ sound: v })}
            label="Sound"
          />
        </div>
      </section>

      <section className="setting-group card-surface">
        <div className="setting-row">
          <div>
            <div className="setting-label">Reset all data</div>
            <div className="setting-help">Clears stats, streaks and best scores on this device.</div>
          </div>
          <button
            className="btn"
            onClick={() => {
              if (confirm('Reset all stats and streaks? This cannot be undone.')) {
                update(() => JSON.parse(JSON.stringify(DEFAULT_DATA)));
              }
            }}
          >
            Reset
          </button>
        </div>
      </section>
    </div>
  );
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`toggle ${on ? 'on' : ''}`}
      onClick={() => onChange(!on)}
    >
      <span className="knob" />
    </button>
  );
}
