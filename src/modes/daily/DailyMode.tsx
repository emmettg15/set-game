import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardGrid } from '../../components/CardGrid';
import { GameShell } from '../../components/GameShell';
import type { CardState } from '../../components/Card';
import { useStopwatch, formatTime } from '../../hooks/useTimer';
import {
  generateDailyBoard,
  dailyNumber,
  localDateStr,
  isSet,
  DAILY_TARGET_FOUND,
} from '../../lib/set';
import { useApp } from '../../state/AppContext';
import type { ModeProps } from '../registry';
import {
  recordDailyResult,
  averageTimeMs,
  HISTOGRAM_LABELS,
  histogramBucket,
} from './dailyStats';
import '../classic/classic.css';
import './daily.css';

const canonicalKey = (ids: number[]) => [...ids].sort((a, b) => a - b).join('-');

export function DailyMode({ onExit }: ModeProps) {
  const today = useMemo(() => localDateStr(), []);
  const [selectedDate, setSelectedDate] = useState(today);

  return (
    <DailyRound
      key={selectedDate}
      dateStr={selectedDate}
      today={today}
      onExit={onExit}
      onPickDate={setSelectedDate}
    />
  );
}

interface RoundProps {
  dateStr: string;
  today: string;
  onExit: () => void;
  onPickDate: (d: string) => void;
}

function DailyRound({ dateStr, today, onExit, onPickDate }: RoundProps) {
  const { settings, data, update } = useApp();
  const isPractice = dateStr !== today;
  const daily = useMemo(() => generateDailyBoard(dateStr), [dateStr]);
  const board = daily.board;
  const puzzleNo = dailyNumber(dateStr);

  const priorResult = data.daily.byDate[dateStr];
  const lockedDone = !isPractice && !!priorResult?.completed;

  const timer = useStopwatch();
  const [found, setFound] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ kind: CardState; indices: number[] } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState<string>('');
  const [phase, setPhase] = useState<'play' | 'result'>(lockedDone ? 'result' : 'play');
  const [copied, setCopied] = useState(false);
  const busyRef = useRef(false);
  const savedRef = useRef(false);

  const finish = useCallback(
    (finalMistakes: number) => {
      timer.stop();
      const timeMs = timer.elapsedMs;
      setPhase('result');
      if (!isPractice && !savedRef.current) {
        savedRef.current = true;
        update((d) =>
          recordDailyResult(d, {
            dateStr,
            timeMs,
            mistakes: finalMistakes,
            completed: true,
            foundCount: DAILY_TARGET_FOUND,
          }),
        );
      }
    },
    [dateStr, isPractice, timer, update],
  );

  // Start the clock the moment the puzzle opens (not on first tap). Locked /
  // result views start in the 'result' phase, so they never start the timer.
  useEffect(() => {
    if (phase === 'play') timer.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClick = useCallback(
    (index: number) => {
      if (busyRef.current || phase === 'result') return;
      setSelected((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
      );
    },
    [phase],
  );

  // Evaluate as a commit effect (not inside a state updater) so StrictMode's
  // double-invocation of updaters can't double-count.
  useEffect(() => {
    if (selected.length !== 3 || busyRef.current || phase === 'result') return;
    busyRef.current = true;
    const idxs = selected;
    const cards = idxs.map((i) => board[i]);
    const valid = isSet(cards[0], cards[1], cards[2]);
    const key = canonicalKey(cards.map((c) => c.id));
    const dup = valid && found.includes(key);

    if (valid && !dup) {
      setFeedback({ kind: 'correct', indices: idxs });
      setMessage('Nice — set found!');
    } else if (dup) {
      setFeedback({ kind: 'hint', indices: idxs });
      setMessage('Already found that one');
    } else {
      setFeedback({ kind: 'wrong', indices: idxs });
      setMessage('Not a set');
    }

    window.setTimeout(() => {
      if (valid && !dup) {
        const nextFound = [...found, key];
        setFound(nextFound);
        if (nextFound.length >= DAILY_TARGET_FOUND) finish(mistakes);
      } else if (!valid) {
        setMistakes((m) => m + 1);
      }
      setSelected([]);
      setFeedback(null);
      busyRef.current = false;
    }, valid && !dup ? 460 : 500);
  }, [selected, board, found, mistakes, phase, finish]);

  const states: Record<number, CardState> = {};
  if (feedback) for (const i of feedback.indices) states[i] = feedback.kind;

  // ---- Result data ----
  const resultTimeMs = lockedDone && phase === 'result' ? priorResult!.timeMs : timer.elapsedMs;
  const resultMistakes = lockedDone && phase === 'result' ? priorResult!.mistakes : mistakes;
  const avg = averageTimeMs(data);
  const streak = data.daily.currentStreak;

  const shareText = useMemo(() => {
    const t = formatTime(resultTimeMs);
    const miss = `${resultMistakes} ${resultMistakes === 1 ? 'miss' : 'misses'}`;
    const streakLine = !isPractice && streak > 0 ? `  🔥 streak ${streak}` : '';
    const bar = '🟪'.repeat(DAILY_TARGET_FOUND);
    return `SET Daily #${puzzleNo} — ${t} ⏱  (${miss})${streakLine}\n${bar}`;
  }, [resultTimeMs, resultMistakes, streak, isPractice, puzzleNo]);

  const share = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setMessage('Copy failed — select and copy manually');
    }
  }, [shareText]);

  return (
    <GameShell
      title="Daily Challenge"
      onExit={onExit}
      status={
        <>
          <span className="pill">#{puzzleNo}{isPractice ? ' · practice' : ''}</span>
          <span className="pill clock">{formatTime(phase === 'result' ? resultTimeMs : timer.elapsedMs)}</span>
        </>
      }
      hud={
        phase === 'play' && (
          <>
            <div className="daily-slots" aria-label={`${found.length} of 6 sets found`}>
              {Array.from({ length: DAILY_TARGET_FOUND }, (_, i) => (
                <span key={i} className={`slot ${i < found.length ? 'filled' : ''}`}>
                  {i < found.length ? '✓' : i + 1}
                </span>
              ))}
            </div>
            <div className="daily-substatus">
              <span className="pill">Misses {mistakes}</span>
              <span className="daily-msg" role="status">{message}</span>
            </div>
          </>
        )
      }
    >
      {phase === 'result' ? (
        <div className="summary card-surface daily-result">
          <h2>{lockedDone && !savedRef.current ? "Today's result" : isPractice ? 'Practice complete' : 'Solved! 🎉'}</h2>
          <div className="summary-grid">
            <div><span>{formatTime(resultTimeMs)}</span>your time</div>
            <div><span>{resultMistakes}</span>misses</div>
            <div><span>{data.daily.bestTimeMs ? formatTime(data.daily.bestTimeMs) : '—'}</span>best time</div>
            <div><span>{!isPractice ? streak : '—'}</span>streak 🔥</div>
          </div>

          <div className="daily-histogram">
            <div className="hist-title">Your times {avg ? `· avg ${formatTime(avg)}` : ''}</div>
            {data.daily.histogram.map((count, i) => {
              const max = Math.max(1, ...data.daily.histogram);
              const isHere = !isPractice && histogramBucket(resultTimeMs) === i;
              return (
                <div className="hist-row" key={i}>
                  <span className="hist-label">{HISTOGRAM_LABELS[i]}</span>
                  <span className="hist-bar-wrap">
                    {count > 0 && (
                      <span
                        className={`hist-bar ${isHere ? 'is-here' : ''}`}
                        style={{ width: `${(count / max) * 100}%` }}
                      >
                        {count}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {!isPractice && (
            <button className="btn btn-primary share-btn" onClick={share}>
              {copied ? 'Copied!' : 'Share result'}
            </button>
          )}

          <div className="daily-practice">
            <label htmlFor="practice-date">Practice a past puzzle:</label>
            <input
              id="practice-date"
              type="date"
              max={today}
              value={dateStr}
              onChange={(e) => e.target.value && onPickDate(e.target.value)}
            />
          </div>
          <button className="btn" onClick={onExit}>Back to menu</button>
        </div>
      ) : (
        <CardGrid
          cards={board}
          selected={selected}
          states={states}
          colorblind={settings.colorblind}
          onCardClick={(i) => handleClick(i)}
        />
      )}
    </GameShell>
  );
}
