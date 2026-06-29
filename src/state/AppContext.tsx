import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  loadData,
  saveData,
  type AppData,
  type Settings,
} from './storage';

interface AppContextValue {
  data: AppData;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  /** Apply a functional update to the whole data blob and persist. */
  update: (fn: (prev: AppData) => AppData) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());
  const saveTimer = useRef<number | null>(null);

  // Debounced persistence.
  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveData(data), 120);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [data]);

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => fn(prev));
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  // Apply theme + colorblind attributes to <html>.
  useEffect(() => {
    const root = document.documentElement;
    const { theme, colorblind } = data.settings;
    const resolved =
      theme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme;
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-colorblind', String(colorblind));
  }, [data.settings]);

  // React to OS theme changes while on "system".
  useEffect(() => {
    if (data.settings.theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () =>
      document.documentElement.setAttribute(
        'data-theme',
        mq.matches ? 'dark' : 'light',
      );
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [data.settings.theme]);

  const value = useMemo<AppContextValue>(
    () => ({ data, settings: data.settings, setSettings, update }),
    [data, setSettings, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
