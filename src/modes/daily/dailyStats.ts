import type { AppData, DailyResult } from '../../state/storage';

/** Previous calendar day for a YYYY-MM-DD string. */
export function prevDateStr(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/** 6 time buckets (seconds): [<30, <60, <90, <120, <180, 180+]. */
export const HISTOGRAM_LABELS = ['<30s', '30–60', '1–1½m', '1½–2m', '2–3m', '3m+'];

export function histogramBucket(timeMs: number): number {
  const s = timeMs / 1000;
  if (s < 30) return 0;
  if (s < 60) return 1;
  if (s < 90) return 2;
  if (s < 120) return 3;
  if (s < 180) return 4;
  return 5;
}

/**
 * Record a *completed* daily result for today's real puzzle and recompute
 * streaks / best / histogram. Practice (past-date) plays do NOT call this.
 */
export function recordDailyResult(data: AppData, result: DailyResult): AppData {
  const daily = { ...data.daily };
  const already = daily.byDate[result.dateStr];

  daily.byDate = { ...daily.byDate, [result.dateStr]: result };

  // Streak: only advance once per date.
  if (!already?.completed) {
    if (daily.lastCompletedDate === result.dateStr) {
      // no-op
    } else if (daily.lastCompletedDate === prevDateStr(result.dateStr)) {
      daily.currentStreak += 1;
    } else {
      daily.currentStreak = 1;
    }
    daily.lastCompletedDate = result.dateStr;
    daily.maxStreak = Math.max(daily.maxStreak, daily.currentStreak);

    daily.bestTimeMs =
      daily.bestTimeMs === null ? result.timeMs : Math.min(daily.bestTimeMs, result.timeMs);

    const histogram = daily.histogram.slice();
    histogram[histogramBucket(result.timeMs)] += 1;
    daily.histogram = histogram;
  }

  return { ...data, daily };
}

/** Average completion time across all recorded completed days, in ms. */
export function averageTimeMs(data: AppData): number | null {
  const times = Object.values(data.daily.byDate)
    .filter((r) => r.completed)
    .map((r) => r.timeMs);
  if (times.length === 0) return null;
  return times.reduce((a, b) => a + b, 0) / times.length;
}
