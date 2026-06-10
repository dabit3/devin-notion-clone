import { useStore } from '../store';
import type { Theme } from '../types';

const THEMES: { key: Theme; label: string; main: string; side: string }[] = [
  { key: 'light', label: 'Light', main: '#ffffff', side: '#f7f7f5' },
  { key: 'dark', label: 'Dark', main: '#191919', side: '#202020' },
  { key: 'system', label: 'Use system setting', main: 'linear-gradient(110deg, #ffffff 50%, #191919 50%)', side: 'linear-gradient(110deg, #f7f7f5 50%, #202020 50%)' },
];

export function SettingsModal() {
  const open = useStore((s) => s.settingsOpen);
  const setOpen = useStore((s) => s.setSettingsOpen);
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const userName = useStore((s) => s.userName);
  const setUserName = useStore((s) => s.setUserName);

  if (!open) return null;

  return (
    <div
      className="overlay"
      onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
    >
      <div className="settings-modal">
        <div className="settings-head">Settings</div>
        <div className="settings-body">
          <div className="settings-section-label">My account</div>
          <div className="settings-row">
            <div>
              <div className="settings-row-title">Preferred name</div>
              <div className="settings-row-desc">Used for your workspace name and greeting</div>
            </div>
            <input
              className="settings-input"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="settings-section-label">Appearance</div>
          <div className="theme-cards">
            {THEMES.map((t) => (
              <div
                key={t.key}
                className={`theme-card ${theme === t.key ? 'selected' : ''}`}
                onClick={() => setTheme(t.key)}
              >
                <div className="theme-card-preview">
                  <div className="tc-side" style={{ background: t.side }} />
                  <div style={{ flex: 1, background: t.main }} />
                </div>
                <div className="theme-card-label">{t.label}</div>
              </div>
            ))}
          </div>
          <div className="settings-row" style={{ marginTop: 14 }}>
            <div>
              <div className="settings-row-title">Toggle theme any time</div>
              <div className="settings-row-desc">Press ⌘ + Shift + L to switch between light and dark</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
