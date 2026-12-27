import { type FormEvent, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Trophy } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useI18n } from '@/src/hooks/useI18n';
import { addDays, formatLongDate, formatShortDate, getTodayKey } from '@/src/lib/dates';
import { LIMITS } from '@/src/lib/validation';
import {
  WORKOUT_FOCUS_OPTIONS,
  WORKOUT_TEMPLATES,
  type WorkoutFocus,
  type WorkoutLog,
  type WorkoutTemplate,
} from '@/src/types/wellness';

interface ExerciseDraft {
  id: string;
  name: string;
  sets: string;
  reps: string;
  weight: string;
}

interface WorkoutsViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  workouts: WorkoutLog[];
  onAddWorkout: (input: {
    dateKey: string;
    title: string;
    focus: WorkoutFocus;
    durationMinutes: number;
    exercises: string[];
    notes: string;
  }) => Promise<void>;
  onDeleteWorkout: (workoutId: string) => Promise<void>;
}

function makeDraftRow(partial?: Partial<Omit<ExerciseDraft, 'id'>>): ExerciseDraft {
  const rand = Math.random().toString(36).slice(2, 8);
  return {
    id: `ex_${Date.now().toString(36)}_${rand}`,
    name: partial?.name ?? '',
    sets: partial?.sets ?? '3',
    reps: partial?.reps ?? '10',
    weight: partial?.weight ?? '',
  };
}

function serializeExercise(row: ExerciseDraft): string {
  const name = row.name.trim();
  if (!name) return '';
  const parts: string[] = [];
  if (row.sets.trim() && row.reps.trim()) {
    parts.push(`${row.sets.trim()}×${row.reps.trim()}`);
  } else if (row.sets.trim()) {
    parts.push(`${row.sets.trim()} sets`);
  } else if (row.reps.trim()) {
    parts.push(`${row.reps.trim()} reps`);
  }
  if (row.weight.trim()) {
    parts.push(`@ ${row.weight.trim()}`);
  }
  const summary = parts.length > 0 ? `${name} — ${parts.join(' ')}` : name;
  return summary.slice(0, LIMITS.workoutExerciseMaxLength);
}

export function WorkoutsView({
  selectedDate,
  onSelectDate,
  workouts,
  onAddWorkout,
  onDeleteWorkout,
}: WorkoutsViewProps) {
  const { t, locale } = useI18n();
  const todayKey = getTodayKey();

  const [title, setTitle] = useState('');
  const [focus, setFocus] = useState<WorkoutFocus>('strength');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<ExerciseDraft[]>([
    makeDraftRow({ name: '', sets: '3', reps: '10', weight: '' }),
  ]);
  const [saving, setSaving] = useState(false);

  const weeklyStats = useMemo(() => {
    const cutoff = addDays(todayKey, -6);
    const recent = workouts.filter((w) => w.dateKey >= cutoff && w.dateKey <= todayKey);
    const totalMinutes = recent.reduce((sum, w) => sum + w.durationMinutes, 0);
    const counts = new Map<WorkoutFocus, number>();
    for (const w of recent) {
      counts.set(w.focus, (counts.get(w.focus) ?? 0) + 1);
    }
    let favorite: WorkoutFocus | null = null;
    let maxCount = 0;
    counts.forEach((count, key) => {
      if (count > maxCount) {
        maxCount = count;
        favorite = key;
      }
    });
    return {
      count: recent.length,
      totalMinutes,
      favoriteLabel: favorite
        ? WORKOUT_FOCUS_OPTIONS.find((o) => o.value === favorite)?.label ?? favorite
        : '—',
    };
  }, [workouts, todayKey]);

  const sessionChartData = useMemo(() => {
    return [...workouts]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-10)
      .map((w) => ({
        label: formatShortDate(w.dateKey),
        title: w.title,
        minutes: w.durationMinutes,
      }));
  }, [workouts]);

  const personalRecords = useMemo(() => {
    const bestByExercise = new Map<
      string,
      { name: string; weight: number; unit: string; dateKey: string; summary: string }
    >();
    const weightRegex = /@\s*(\d+(?:\.\d+)?)\s*(kg|lb|lbs)\b/i;

    for (const workout of workouts) {
      for (const raw of workout.exercises) {
        const match = raw.match(weightRegex);
        if (!match) continue;
        const numeric = parseFloat(match[1]);
        if (!Number.isFinite(numeric) || numeric <= 0) continue;
        const rawUnit = match[2].toLowerCase() === 'lbs' ? 'lb' : match[2].toLowerCase();
        const namePart = raw.split('—')[0].trim();
        if (!namePart) continue;
        const key = namePart.toLowerCase();
        const comparableKg = rawUnit === 'lb' ? numeric * 0.453592 : numeric;
        const prev = bestByExercise.get(key);
        const prevKg = prev
          ? prev.unit === 'lb'
            ? prev.weight * 0.453592
            : prev.weight
          : 0;
        if (!prev || comparableKg > prevKg) {
          bestByExercise.set(key, {
            name: namePart,
            weight: numeric,
            unit: rawUnit,
            dateKey: workout.dateKey,
            summary: `${numeric} ${rawUnit}`,
          });
        }
      }
    }

    return Array.from(bestByExercise.values())
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
      .slice(0, 6);
  }, [workouts]);

  const applyTemplate = (tpl: WorkoutTemplate) => {
    setTitle(tpl.title);
    setFocus(tpl.focus);
    setDurationMinutes(String(tpl.durationMinutes));
    setNotes(tpl.notes);
    setExercises(tpl.exercises.map((ex) => makeDraftRow(ex)));
  };

  const updateRow = (id: string, field: keyof Omit<ExerciseDraft, 'id'>, value: string) => {
    setExercises((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const addRow = () => {
    if (exercises.length >= LIMITS.workoutExercisesMaxCount) return;
    setExercises((prev) => [...prev, makeDraftRow()]);
  };

  const removeRow = (id: string) => {
    setExercises((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : [makeDraftRow()]));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const serialized = exercises
      .map(serializeExercise)
      .filter((s) => s.length > 0)
      .slice(0, LIMITS.workoutExercisesMaxCount);

    setSaving(true);
    try {
      await onAddWorkout({
        dateKey: selectedDate,
        title: cleanTitle,
        focus,
        durationMinutes: Math.max(0, Math.min(LIMITS.workoutDurationMax, parseInt(durationMinutes, 10) || 0)),
        exercises: serialized,
        notes: notes.trim(),
      });
      setTitle('');
      setNotes('');
      setDurationMinutes('45');
      setExercises([makeDraftRow()]);
    } finally {
      setSaving(false);
    }
  };

  const focusLabel = (value: WorkoutFocus) =>
    WORKOUT_FOCUS_OPTIONS.find((o) => o.value === value)?.label ?? value;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F] tabular-nums">
            {formatLongDate(selectedDate, locale)}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            {t.views.workoutsTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#485953] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(todayKey)}
            className="px-3.5 min-h-[40px] text-xs font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            disabled={selectedDate >= todayKey}
            aria-label="Next day"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#485953] disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Sessions (7 days)</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {weeklyStats.count}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F]">
            {workouts.length} total logged
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Training time (7 days)</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {weeklyStats.totalMinutes} min
          </p>
          <p className="mt-0.5 text-xs text-[#65766F]">
            Consistent movement builds strength
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Primary focus</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#14211D]">
            {weeklyStats.favoriteLabel}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F]">
            Past 7 days
          </p>
        </div>
      </section>

      {workouts.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#DFE6E2] rounded-2xl p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-[#14211D]">Session duration trend</h2>
              <p className="text-xs text-[#65766F] mt-0.5">
                Minutes trained across your last {sessionChartData.length} sessions
              </p>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#65766F', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#65766F', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F6F8F7' }}
                    contentStyle={{
                      borderRadius: 10,
                      border: '1px solid #DFE6E2',
                      fontSize: 12,
                      color: '#14211D',
                    }}
                  />
                  <Bar dataKey="minutes" name="Minutes" fill="#176B5B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DFE6E2] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-[#176B5B]" />
              <h2 className="text-base font-semibold text-[#14211D]">Personal records</h2>
            </div>
            {personalRecords.length === 0 ? (
              <p className="text-xs text-[#65766F] leading-relaxed">
                Add weights like <span className="font-mono">20 kg</span> or <span className="font-mono">45 lb</span> to your exercises to automatically track your personal bests here.
              </p>
            ) : (
              <ul className="divide-y divide-[#EFF3F1]">
                {personalRecords.map((pr) => (
                  <li key={pr.name} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#14211D] truncate">{pr.name}</p>
                      <p className="text-[11px] text-[#65766F] tabular-nums">{pr.dateKey}</p>
                    </div>
                    <span className="text-sm font-mono font-semibold text-[#176B5B] tabular-nums shrink-0">
                      {pr.summary}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Log Workout Form + Starter Templates */}
        <section className="lg:col-span-6 bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">Log a workout</h2>
            <p className="mt-0.5 text-xs text-[#65766F]">
              Record sets, reps, and weights — or start from a template below.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.title}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="px-3 py-2 rounded-lg bg-[#F6F8F7] hover:bg-[#EFF3F1] text-left transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-[#14211D] truncate">{tpl.title}</p>
                <p className="text-[11px] text-[#65766F] tabular-nums">
                  {focusLabel(tpl.focus)} · {tpl.durationMinutes}m
                </p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="workout-title" className="block text-xs font-medium text-[#485953] mb-1">
                Session title
              </label>
              <input
                id="workout-title"
                type="text"
                required
                maxLength={LIMITS.workoutTitleMaxLength}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Full-Body Strength"
                className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="workout-focus" className="block text-xs font-medium text-[#485953] mb-1">
                  Focus
                </label>
                <select
                  id="workout-focus"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value as WorkoutFocus)}
                  className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                >
                  {WORKOUT_FOCUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="workout-duration" className="block text-xs font-medium text-[#485953] mb-1">
                  Duration (min)
                </label>
                <input
                  id="workout-duration"
                  type="number"
                  min="0"
                  max={LIMITS.workoutDurationMax}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  placeholder="45"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#485953]">Exercises</p>
                <button
                  type="button"
                  onClick={addRow}
                  disabled={exercises.length >= LIMITS.workoutExercisesMaxCount}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#176B5B] hover:underline disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add exercise</span>
                </button>
              </div>

              <div className="space-y-2">
                {exercises.map((row, idx) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      aria-label={`Exercise ${idx + 1} name`}
                      maxLength={80}
                      value={row.name}
                      onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                      placeholder="Exercise"
                      className="col-span-5 px-2.5 py-1.5 text-xs border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                    <input
                      type="text"
                      aria-label={`Exercise ${idx + 1} sets`}
                      maxLength={8}
                      value={row.sets}
                      onChange={(e) => updateRow(row.id, 'sets', e.target.value)}
                      placeholder="Sets"
                      className="col-span-2 px-2 py-1.5 text-xs font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                    <input
                      type="text"
                      aria-label={`Exercise ${idx + 1} reps`}
                      maxLength={12}
                      value={row.reps}
                      onChange={(e) => updateRow(row.id, 'reps', e.target.value)}
                      placeholder="Reps"
                      className="col-span-2 px-2 py-1.5 text-xs font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                    <input
                      type="text"
                      aria-label={`Exercise ${idx + 1} weight`}
                      maxLength={16}
                      value={row.weight}
                      onChange={(e) => updateRow(row.id, 'weight', e.target.value)}
                      placeholder="kg / BW"
                      className="col-span-2 px-2 py-1.5 text-xs font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label={`Remove exercise ${idx + 1}`}
                      className="col-span-1 min-h-[30px] inline-flex items-center justify-center rounded-lg text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#65766F]">
                Columns: Exercise · Sets · Reps · Weight (optional)
              </p>
            </div>

            <div>
              <label htmlFor="workout-notes" className="block text-xs font-medium text-[#485953] mb-1">
                Notes (optional)
              </label>
              <textarea
                id="workout-notes"
                rows={2}
                maxLength={LIMITS.workoutNotesMaxLength}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did the session feel?"
                className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="w-full py-2.5 px-4 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {saving ? 'Saving workout...' : 'Save workout'}
            </button>
          </form>
        </section>

        {/* Workout History */}
        <section className="lg:col-span-6 bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-5">
          <div className="pb-4 border-b border-[#DFE6E2]">
            <h2 className="text-base font-semibold text-[#14211D]">Workout history</h2>
            <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
              {workouts.length} {workouts.length === 1 ? 'session' : 'sessions'} saved
            </p>
          </div>

          {workouts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#65766F]">
              No workouts logged yet. Pick a template or enter your own session to track sets and reps.
            </p>
          ) : (
            <ul className="divide-y divide-[#EFF3F1]">
              {workouts.map((workout) => (
                <li key={workout.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14211D] truncate">
                        {workout.title}
                      </p>
                      <p className="text-xs text-[#65766F] tabular-nums mt-0.5">
                        {workout.dateKey} · {focusLabel(workout.focus)} · {workout.durationMinutes} min
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteWorkout(workout.id)}
                      aria-label={`Delete ${workout.title}`}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {workout.exercises.length > 0 && (
                    <ul className="space-y-1 pl-3 border-l-2 border-[#DFE6E2]">
                      {workout.exercises.map((item, idx) => (
                        <li
                          key={`${workout.id}_ex_${idx}`}
                          className="text-xs font-mono text-[#485953] tabular-nums"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {workout.notes && (
                    <p className="text-xs text-[#65766F]">{workout.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
