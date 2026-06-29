import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A simple elapsed-time stopwatch (counts up) or countdown timer.
 * `running` drives a 100ms tick; elapsed is measured from real timestamps so
 * it stays accurate across tab throttling.
 */
export function useStopwatch() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef<number>(0);
  const baseRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now();
    const id = window.setInterval(() => {
      setElapsedMs(baseRef.current + (performance.now() - startRef.current));
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    baseRef.current = 0;
    setElapsedMs(0);
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    setRunning((r) => {
      if (r) baseRef.current += performance.now() - startRef.current;
      return false;
    });
    setElapsedMs(baseRef.current);
  }, []);

  const reset = useCallback(() => {
    baseRef.current = 0;
    setElapsedMs(0);
    setRunning(false);
  }, []);

  return { elapsedMs, running, start, stop, reset };
}

/** Format ms as M:SS (or H:MM:SS for long runs). */
export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600);
  const ss = String(s).padStart(2, '0');
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${ss}`;
  return `${m}:${ss}`;
}
