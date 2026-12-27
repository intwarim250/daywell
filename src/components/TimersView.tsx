import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ProgressRing } from '@/src/components/ProgressRing';
import { useI18n } from '@/src/hooks/useI18n';
import { formatElapsedClock, getTodayKey } from '@/src/lib/dates';

interface TimersViewProps {
  onLogMindfulnessSession: (title: string, durationMinutes: number) => Promise<void>;
}

const BREATH_PATTERNS = [
  { id: 'box', label: 'Box 4-4-4-4', phases: [{ name: 'Inhale', s: 4 }, { name: 'Hold', s: 4 }, { name: 'Exhale', s: 4 }, { name: 'Hold', s: 4 }] },
  { id: 'calm', label: 'Calm 4-7-8', phases: [{ name: 'Inhale', s: 4 }, { name: 'Hold', s: 7 }, { name: 'Exhale', s: 8 }] },
  { id: 'resonance', label: 'Steady 5-5', phases: [{ name: 'Inhale', s: 5 }, { name: 'Exhale', s: 5 }] },
] as const;

const FASTING_PRESETS = [
  { hours: 14, label: '14:10' },
  { hours: 16, label: '16:8' },
  { hours: 18, label: '18:6' },
  { hours: 20, label: '20:4' },
];

const FAST_STORAGE_KEY = 'daywell_active_fast_v1';

interface StoredFast {
  startMs: number;
  targetHours: number;
}

function readStoredFast(): StoredFast | null {
  try {
    const raw = window.localStorage.getItem(FAST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredFast;
    if (typeof parsed.startMs === 'number' && typeof parsed.targetHours === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function TimersView({ onLogMindfulnessSession }: TimersViewProps) {
  const { t } = useI18n();
  // Breathing Pacer State
  const [patternId, setPatternId] = useState<(typeof BREATH_PATTERNS)[number]['id']>('box');
  const [breathingRunning, setBreathingRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(4);
  const [totalBreathSeconds, setTotalBreathSeconds] = useState(0);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [loggingSession, setLoggingSession] = useState(false);

  const pattern = BREATH_PATTERNS.find((p) => p.id === patternId) || BREATH_PATTERNS[0];
  const currentPhase = pattern.phases[phaseIdx % pattern.phases.length];

  useEffect(() => {
    setBreathingRunning(false);
    setPhaseIdx(0);
    setPhaseSecondsLeft(pattern.phases[0].s);
    setTotalBreathSeconds(0);
    setCompletedCycles(0);
  }, [patternId]);

  useEffect(() => {
    if (!breathingRunning) return;
    const id = window.setInterval(() => {
      setTotalBreathSeconds((t) => t + 1);
      setPhaseSecondsLeft((left) => {
        if (left > 1) return left - 1;
        setPhaseIdx((prev) => {
          const next = (prev + 1) % pattern.phases.length;
          if (next === 0) setCompletedCycles((c) => c + 1);
          return next;
        });
        const nextIdx = (phaseIdx + 1) % pattern.phases.length;
        return pattern.phases[nextIdx].s;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingRunning, pattern, phaseIdx]);

  const handleSaveBreathSession = async () => {
    if (totalBreathSeconds < 30) return;
    setLoggingSession(true);
    try {
      const minutes = Math.max(1, Math.round(totalBreathSeconds / 60));
      await onLogMindfulnessSession(`Breathing (${pattern.label})`, minutes);
      setBreathingRunning(false);
      setPhaseIdx(0);
      setPhaseSecondsLeft(pattern.phases[0].s);
      setTotalBreathSeconds(0);
      setCompletedCycles(0);
    } finally {
      setLoggingSession(false);
    }
  };

  // Fasting Timer State (stored in localStorage to avoid Firestore tick writes)
  const [selectedFastHours, setSelectedFastHours] = useState<number>(16);
  const [activeFast, setActiveFast] = useState<StoredFast | null>(() => readStoredFast());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!activeFast) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeFast]);

  const startFast = () => {
    const fast: StoredFast = { startMs: Date.now(), targetHours: selectedFastHours };
    window.localStorage.setItem(FAST_STORAGE_KEY, JSON.stringify(fast));
    setNowMs(Date.now());
    setActiveFast(fast);
  };

  const endFast = () => {
    window.localStorage.removeItem(FAST_STORAGE_KEY);
    setActiveFast(null);
  };

  const elapsedFastSeconds = activeFast ? Math.max(0, Math.floor((nowMs - activeFast.startMs) / 1000)) : 0;
  const targetFastSeconds = (activeFast?.targetHours ?? selectedFastHours) * 3600;
  const remainingFastSeconds = Math.max(0, targetFastSeconds - elapsedFastSeconds);
  const fastComplete = Boolean(activeFast && elapsedFastSeconds >= targetFastSeconds);

  const circleScale =
    !breathingRunning
      ? 'scale-100'
      : currentPhase.name === 'Inhale'
        ? 'scale-125'
        : currentPhase.name === 'Exhale'
          ? 'scale-90'
          : 'scale-110';

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[#65766F]">
          Guided calm & eating window tracking · {getTodayKey()}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
          {t.views.timersTitle}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Breathing Pacer */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#14211D]">Breathing pacer</h2>
            <p className="mt-1 text-xs text-[#65766F]">
              Slow your breathing for a few quiet cycles, then log the session to Today.
            </p>

            <div className="mt-5 inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
              {BREATH_PATTERNS.map((p) => {
                const active = p.id === patternId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPatternId(p.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="my-10 flex flex-col items-center justify-center">
            <div className="w-44 h-44 flex items-center justify-center">
              <div
                className={`w-32 h-32 rounded-full bg-[#E8F2EF] border-2 border-[#176B5B] flex flex-col items-center justify-center transition-transform duration-1000 ease-in-out ${circleScale}`}
              >
                <span className="text-xs font-medium text-[#176B5B]">
                  {breathingRunning ? currentPhase.name : 'Ready'}
                </span>
                <span className="mt-1 text-3xl font-mono font-semibold text-[#14211D] tabular-nums">
                  {phaseSecondsLeft}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-mono text-[#65766F] tabular-nums">
              {completedCycles} {completedCycles === 1 ? 'cycle' : 'cycles'} · {formatElapsedClock(totalBreathSeconds)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setBreathingRunning((r) => !r)}
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {breathingRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{breathingRunning ? 'Pause' : 'Start'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBreathingRunning(false);
                setPhaseIdx(0);
                setPhaseSecondsLeft(pattern.phases[0].s);
                setTotalBreathSeconds(0);
                setCompletedCycles(0);
              }}
              aria-label="Reset breathing timer"
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] text-[#485953] hover:bg-[#EFF3F1] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={totalBreathSeconds < 30 || loggingSession}
              onClick={handleSaveBreathSession}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] disabled:opacity-40 text-xs font-medium text-[#14211D] transition-colors whitespace-nowrap cursor-pointer"
            >
              {loggingSession ? 'Logging...' : 'Log to Today'}
            </button>
          </div>
        </section>

        {/* Intermittent Fasting Tracker */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#14211D]">Fasting window</h2>
            <p className="mt-1 text-xs text-[#65766F]">
              Stored locally in your browser so elapsed time persists smoothly without extra writes.
            </p>

            {!activeFast && (
              <div className="mt-5 inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
                {FASTING_PRESETS.map((preset) => {
                  const active = selectedFastHours === preset.hours;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setSelectedFastHours(preset.hours)}
                      className={`px-3.5 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="my-10 flex flex-col items-center justify-center">
            <ProgressRing
              value={elapsedFastSeconds}
              max={targetFastSeconds}
              color="#176B5B"
              size={140}
              strokeWidth={8}
            />

            <p className="mt-5 text-3xl font-mono font-semibold text-[#14211D] tabular-nums">
              {formatElapsedClock(elapsedFastSeconds)}
            </p>
            <p className="mt-1 text-xs text-[#65766F] tabular-nums">
              {activeFast
                ? fastComplete
                  ? `${activeFast.targetHours}-hour target reached`
                  : `${formatElapsedClock(remainingFastSeconds)} remaining of ${activeFast.targetHours}h`
                : `Ready to start a ${selectedFastHours}-hour fast`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!activeFast ? (
              <button
                type="button"
                onClick={startFast}
                className="w-full min-h-[42px] px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Start {selectedFastHours}-hour fast
              </button>
            ) : (
              <button
                type="button"
                onClick={endFast}
                className="w-full min-h-[42px] px-4 py-2 bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] text-[#14211D] text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                {fastComplete ? 'Complete & reset fast' : 'End fast'}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
