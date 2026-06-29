/**
 * Versioned, namespaced localStorage wrapper. All user data lives under a
 * single key so migrations are clean: bump SCHEMA_VERSION and add a migration
 * branch in `migrate`.
 */

export const STORAGE_KEY = 'set-app';
export const SCHEMA_VERSION = 1;

export type ThemePref = 'light' | 'dark' | 'system';

export interface Settings {
  theme: ThemePref;
  colorblind: boolean;
  sound: boolean; // UI toggle only for v1
}

export interface DailyResult {
  dateStr: string;
  /** Elapsed time in milliseconds. */
  timeMs: number;
  mistakes: number;
  completed: boolean;
  /** Set ids found, as sorted card-id triples, for de-dup display. */
  foundCount: number;
}

export interface DailyStats {
  byDate: Record<string, DailyResult>;
  currentStreak: number;
  maxStreak: number;
  /** Best (lowest) completion time in ms. */
  bestTimeMs: number | null;
  lastCompletedDate: string | null;
  /** Histogram of completion times bucketed (see daily logic). */
  histogram: number[];
}

export interface ModeBest {
  best: number; // best score (Blitz: sets in 60s; Survival: sets survived)
}

export interface AppData {
  schemaVersion: number;
  settings: Settings;
  daily: DailyStats;
  blitz: ModeBest;
  survival: ModeBest;
  classic: { gamesPlayed: number; totalSets: number };
}

export const DEFAULT_DATA: AppData = {
  schemaVersion: SCHEMA_VERSION,
  settings: { theme: 'system', colorblind: false, sound: true },
  daily: {
    byDate: {},
    currentStreak: 0,
    maxStreak: 0,
    bestTimeMs: null,
    lastCompletedDate: null,
    histogram: [0, 0, 0, 0, 0, 0],
  },
  blitz: { best: 0 },
  survival: { best: 0 },
  classic: { gamesPlayed: 0, totalSets: 0 },
};

function migrate(raw: unknown): AppData {
  if (!raw || typeof raw !== 'object') return structuredCloneSafe(DEFAULT_DATA);
  const data = raw as Partial<AppData>;
  // Future migrations switch on data.schemaVersion here.
  return {
    ...structuredCloneSafe(DEFAULT_DATA),
    ...data,
    schemaVersion: SCHEMA_VERSION,
    settings: { ...DEFAULT_DATA.settings, ...(data.settings ?? {}) },
    daily: { ...DEFAULT_DATA.daily, ...(data.daily ?? {}) },
    blitz: { ...DEFAULT_DATA.blitz, ...(data.blitz ?? {}) },
    survival: { ...DEFAULT_DATA.survival, ...(data.survival ?? {}) },
    classic: { ...DEFAULT_DATA.classic, ...(data.classic ?? {}) },
  };
}

function structuredCloneSafe<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneSafe(DEFAULT_DATA);
    return migrate(JSON.parse(raw));
  } catch {
    return structuredCloneSafe(DEFAULT_DATA);
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota / privacy-mode errors
  }
}
