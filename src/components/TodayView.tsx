import { type FormEvent, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { ProgressRing } from '@/src/components/ProgressRing';
import { useI18n } from '@/src/hooks/useI18n';
import {
  addDays,
  computeHabitStreak,
  formatLongDate,
  formatWater,
  formatWeekdayDay,
  getRecentDateKeys,
  getTodayKey,
} from '@/src/lib/dates';
import { formatTemplate } from '@/src/lib/i18n';
import { LIMITS } from '@/src/lib/validation';
import {
  ACTIVITY_TYPES,
  type ActivityLog,
  type ActivityType,
  createEmptyDailyEntry,
  type DailyEntry,
  type Habit,
  type MoodValue,
  MOOD_OPTIONS,
  type UserProfile,
} from '@/src/types/wellness';

interface TodayViewProps {
  uid: string;
  profile: UserProfile;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  entriesByDate: Record<string, DailyEntry>;
  habits: Habit[];
  activityLogs: ActivityLog[];
  loadingLogs: boolean;
  onSaveEntry: (entry: DailyEntry, feedback?: string) => Promise<void>;
  onAddActivityLog: (input: {
    dateKey: string;
    type: ActivityType;
    title: string;
    durationMinutes: number;
    calories: number;
    notes: string;
  }) => Promise<void>;
  onDeleteActivityLog: (logId: string) => Promise<void>;
  onGoToHabits: () => void;
  onSeedStarterHabits: () => Promise<void>;
}

export function TodayView({
  uid,
  profile,
  selectedDate,
  onSelectDate,
  entriesByDate,
  habits,
  activityLogs,
  loadingLogs,
  onSaveEntry,
  onAddActivityLog,
  onDeleteActivityLog,
  onGoToHabits,
  onSeedStarterHabits,
}: TodayViewProps) {
  const { t, locale } = useI18n();
  const todayKey = getTodayKey();
  const baseEntry = entriesByDate[selectedDate] || createEmptyDailyEntry(uid, selectedDate);
  const [savingMetric, setSavingMetric] = useState<string | null>(null);

  // Local draft for reflection note, mood, energy (explicit save, never keystroke writes)
  const [draftMood, setDraftMood] = useState<MoodValue>(baseEntry.mood);
  const [draftEnergy, setDraftEnergy] = useState<number>(baseEntry.energyLevel);
  const [draftNotes, setDraftNotes] = useState<string>(baseEntry.notes);
  const [notesDirty, setNotesDirty] = useState(false);

  // Inline metric edit dialogs
  const [editingSleep, setEditingSleep] = useState(false);
  const [sleepInput, setSleepInput] = useState(String(baseEntry.sleepHours));
  const [sleepQualityInput, setSleepQualityInput] = useState(baseEntry.sleepQuality);

  const [editingSteps, setEditingSteps] = useState(false);
  const [stepsInput, setStepsInput] = useState(String(baseEntry.steps));

  // Activity Log quick-add form
  const [showLogForm, setShowLogForm] = useState(false);
  const [logType, setLogType] = useState<ActivityType>('walk');
  const [logTitle, setLogTitle] = useState('');
  const [logDuration, setLogDuration] = useState('25');
  const [logCalories, setLogCalories] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [addingLog, setAddingLog] = useState(false);

  // Sync local drafts when selected date or server entry changes
  useEffect(() => {
    const current = entriesByDate[selectedDate] || createEmptyDailyEntry(uid, selectedDate);
    setDraftMood(current.mood);
    setDraftEnergy(current.energyLevel);
    setDraftNotes(current.notes);
    setNotesDirty(false);
    setSleepInput(String(current.sleepHours || ''));
    setSleepQualityInput(current.sleepQuality || 0);
    setStepsInput(String(current.steps || ''));
    setEditingSleep(false);
    setEditingSteps(false);
  }, [selectedDate, uid, entriesByDate[selectedDate]?.updatedAt, entriesByDate[selectedDate]?.dateKey]);

  const activeHabits = habits.filter((h) => !h.archived);
  const weekDays = getRecentDateKeys(7, todayKey);
  const isToday = selectedDate === todayKey;

  const waterStepMl = profile.waterUnit === 'oz' ? 237 : 250; // ~8 oz or 250 ml
  const firstName = (profile.displayName || '').trim().split(' ')[0] || 'there';

  const commitPatch = async (
    patch: Partial<DailyEntry>,
    key: string,
    feedback?: string
  ) => {
    setSavingMetric(key);
    try {
      await onSaveEntry({ ...baseEntry, ...patch }, feedback);
    } finally {
      setSavingMetric(null);
    }
  };

  const handleToggleHabit = async (habitId: string) => {
    const exists = baseEntry.completedHabitIds.includes(habitId);
    const nextIds = exists
      ? baseEntry.completedHabitIds.filter((id) => id !== habitId)
      : [...baseEntry.completedHabitIds, habitId];
    await commitPatch({ completedHabitIds: nextIds }, `habit-${habitId}`);
  };

  const handleSaveReflection = async () => {
    await commitPatch(
      { mood: draftMood, energyLevel: draftEnergy, notes: draftNotes },
      'reflection',
      t.toasts.checkInSaved
    );
    setNotesDirty(false);
  };

  const handleMoodClick = async (mood: MoodValue) => {
    const nextMood = draftMood === mood ? '' : mood;
    setDraftMood(nextMood);
    await commitPatch(
      { mood: nextMood, energyLevel: draftEnergy, notes: draftNotes },
      'mood'
    );
  };

  const handleSaveSleep = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(sleepInput);
    const validHours = Number.isFinite(parsed) ? parsed : 0;
    await commitPatch(
      { sleepHours: validHours, sleepQuality: sleepQualityInput },
      'sleep',
      t.toasts.sleepUpdated
    );
    setEditingSleep(false);
  };

  const handleSaveSteps = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(stepsInput, 10);
    const validSteps = Number.isFinite(parsed) ? parsed : 0;
    await commitPatch({ steps: validSteps }, 'steps', t.toasts.stepsUpdated);
    setEditingSteps(false);
  };

  const handleAddLogSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!logTitle.trim()) return;
    setAddingLog(true);
    try {
      const duration = Math.max(0, parseInt(logDuration, 10) || 0);
      const calories = Math.max(0, parseInt(logCalories, 10) || 0);
      await onAddActivityLog({
        dateKey: selectedDate,
        type: logType,
        title: logTitle.trim(),
        durationMinutes: duration,
        calories,
        notes: logNotes.trim(),
      });
      setLogTitle('');
      setLogDuration('25');
      setLogCalories('');
      setLogNotes('');
      setShowLogForm(false);
    } finally {
      setAddingLog(false);
    }
  };

  const completedCount = activeHabits.filter((h) =>
    baseEntry.completedHabitIds.includes(h.id)
  ).length;

  const hour = new Date().getHours();
  const localizedGreeting =
    hour < 12 ? t.common.goodMorning : hour < 18 ? t.common.goodAfternoon : t.common.goodEvening;

  return (
    <div className="space-y-8">
      {/* Editorial Greeting + Horizontal 7-Day Date Scroller */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#65766F] tabular-nums">
            {formatLongDate(selectedDate, locale)}
            {isToday ? ` · ${t.common.todayTag}` : ''}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            {isToday ? `${localizedGreeting}, ${firstName}` : t.common.dailyLog}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            aria-label={t.today.prevDay}
            className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
            {weekDays.map((key) => {
              const { weekday, dayNum } = formatWeekdayDay(key, locale);
              const active = key === selectedDate;
              const entry = entriesByDate[key];
              const hasActivity =
                entry &&
                (entry.waterMl > 0 ||
                  entry.sleepHours > 0 ||
                  entry.activeMinutes > 0 ||
                  entry.completedHabitIds.length > 0);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectDate(key)}
                  className={`min-w-[46px] min-h-[44px] px-2.5 py-1.5 rounded-lg flex flex-col items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#176B5B] text-white'
                      : 'text-[#485953] hover:bg-white hover:text-[#14211D]'
                  }`}
                >
                  <span className="text-[11px] font-medium leading-none">{weekday}</span>
                  <span className="mt-1 text-sm font-mono font-semibold tabular-nums leading-none">
                    {dayNum}
                  </span>
                  {hasActivity && !active && (
                    <span className="mt-1 w-1 h-1 rounded-full bg-[#176B5B]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            disabled={selectedDate >= todayKey}
            aria-label={t.today.nextDay}
            className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip (single elevation, tabular numerals, quick actions) */}
      <section aria-label={t.goals.dailyTargetsTitle} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Water Card */}
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#65766F]">{t.today.hydration}</p>
              <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums tracking-tight">
                {formatWater(baseEntry.waterMl, profile.waterUnit)}
              </p>
              <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
                {t.common.goal} {formatWater(profile.waterGoalMl, profile.waterUnit)}
              </p>
            </div>
            <ProgressRing
              value={baseEntry.waterMl}
              max={profile.waterGoalMl}
              color="#0E7490"
              label={`Hydration progress: ${formatWater(baseEntry.waterMl, profile.waterUnit)}`}
            />
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              disabled={savingMetric === 'water' || baseEntry.waterMl <= 0}
              onClick={() =>
                commitPatch({ waterMl: Math.max(0, baseEntry.waterMl - waterStepMl) }, 'water')
              }
              aria-label="Decrease water"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] text-[#485953] hover:bg-[#EFF3F1] hover:text-[#14211D] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={savingMetric === 'water'}
              onClick={() => commitPatch({ waterMl: baseEntry.waterMl + waterStepMl }, 'water')}
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#EFF3F1] hover:bg-[#E2EBE7] text-[#14211D] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{profile.waterUnit === 'oz' ? '8 oz' : '250 ml'}</span>
            </button>
            <button
              type="button"
              disabled={savingMetric === 'water'}
              onClick={() =>
                commitPatch({ waterMl: baseEntry.waterMl + waterStepMl * 2 }, 'water')
              }
              className="min-h-[40px] px-3 rounded-lg border border-[#DFE6E2] hover:bg-[#EFF3F1] text-[#485953] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              +{profile.waterUnit === 'oz' ? '16' : '500'}
            </button>
          </div>
        </div>

        {/* Sleep Card */}
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#65766F]">{t.today.sleep}</p>
              <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums tracking-tight">
                {baseEntry.sleepHours > 0 ? `${baseEntry.sleepHours.toFixed(1)} ${t.today.hrs}` : '—'}
              </p>
              <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
                {t.common.goal} {profile.sleepGoalHours.toFixed(1)} {t.today.hrs}
                {baseEntry.sleepQuality > 0 ? ` · ${t.today.quality} ${baseEntry.sleepQuality}/5` : ''}
              </p>
            </div>
            <ProgressRing
              value={baseEntry.sleepHours}
              max={profile.sleepGoalHours}
              color="#4338CA"
              label={`Sleep progress: ${baseEntry.sleepHours} hours`}
            />
          </div>

          {!editingSleep ? (
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSleepInput(String(baseEntry.sleepHours || profile.sleepGoalHours));
                  setSleepQualityInput(baseEntry.sleepQuality || 4);
                  setEditingSleep(true);
                }}
                className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#EFF3F1] hover:bg-[#E2EBE7] text-[#14211D] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {baseEntry.sleepHours > 0 ? t.today.editSleep : t.today.logSleep}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveSleep} className="mt-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="24"
                  value={sleepInput}
                  onChange={(e) => setSleepInput(e.target.value)}
                  placeholder={t.today.hrs}
                  aria-label="Sleep hours"
                  className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                />
                <select
                  value={sleepQualityInput}
                  onChange={(e) => setSleepQualityInput(Number(e.target.value))}
                  aria-label="Sleep quality"
                  className="flex-1 px-2 py-1.5 text-xs border border-[#DFE6E2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                >
                  <option value={0}>{t.today.sleepQualityPlaceholder}</option>
                  <option value={1}>{t.today.sleepQ1}</option>
                  <option value={2}>{t.today.sleepQ2}</option>
                  <option value={3}>{t.today.sleepQ3}</option>
                  <option value={4}>{t.today.sleepQ4}</option>
                  <option value={5}>{t.today.sleepQ5}</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-1.5 text-xs font-medium bg-[#176B5B] text-white rounded-lg hover:bg-[#115246] cursor-pointer"
                >
                  {t.common.save}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSleep(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#485953] hover:bg-[#EFF3F1] rounded-lg cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Active Minutes Card */}
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#65766F]">{t.today.activeMinutes}</p>
              <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums tracking-tight">
                {baseEntry.activeMinutes} {t.today.min}
              </p>
              <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
                {t.common.goal} {profile.activeMinutesGoal} {t.today.min}
              </p>
            </div>
            <ProgressRing
              value={baseEntry.activeMinutes}
              max={profile.activeMinutesGoal}
              color="#15803D"
              label={`Active minutes progress: ${baseEntry.activeMinutes} minutes`}
            />
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              disabled={savingMetric === 'active' || baseEntry.activeMinutes <= 0}
              onClick={() =>
                commitPatch(
                  { activeMinutes: Math.max(0, baseEntry.activeMinutes - 10) },
                  'active'
                )
              }
              aria-label="Decrease active minutes"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] text-[#485953] hover:bg-[#EFF3F1] hover:text-[#14211D] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={savingMetric === 'active'}
              onClick={() =>
                commitPatch({ activeMinutes: baseEntry.activeMinutes + 15 }, 'active')
              }
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1 px-3 rounded-lg bg-[#EFF3F1] hover:bg-[#E2EBE7] text-[#14211D] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>15 min</span>
            </button>
            <button
              type="button"
              disabled={savingMetric === 'active'}
              onClick={() =>
                commitPatch({ activeMinutes: baseEntry.activeMinutes + 30 }, 'active')
              }
              className="min-h-[40px] px-3 rounded-lg border border-[#DFE6E2] hover:bg-[#EFF3F1] text-[#485953] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              +30
            </button>
          </div>
        </div>

        {/* Steps Card */}
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#65766F]">{t.today.steps}</p>
              <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums tracking-tight">
                {baseEntry.steps.toLocaleString()}
              </p>
              <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
                {t.common.goal} {profile.stepsGoal.toLocaleString()}
              </p>
            </div>
            <ProgressRing
              value={baseEntry.steps}
              max={profile.stepsGoal}
              color="#176B5B"
              label={`Steps progress: ${baseEntry.steps}`}
            />
          </div>

          {!editingSteps ? (
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                disabled={savingMetric === 'steps'}
                onClick={() => commitPatch({ steps: baseEntry.steps + 1000 }, 'steps')}
                className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1 px-3 rounded-lg bg-[#EFF3F1] hover:bg-[#E2EBE7] text-[#14211D] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>1,000</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepsInput(String(baseEntry.steps || ''));
                  setEditingSteps(true);
                }}
                className="min-h-[40px] px-3 rounded-lg border border-[#DFE6E2] hover:bg-[#EFF3F1] text-[#485953] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.today.setTotal}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveSteps} className="mt-4 space-y-2.5">
              <input
                type="number"
                min="0"
                max="200000"
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                placeholder={t.today.totalStepsPlaceholder}
                aria-label="Total steps"
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-1.5 text-xs font-medium bg-[#176B5B] text-white rounded-lg hover:bg-[#115246] cursor-pointer"
                >
                  {t.common.save}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSteps(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#485953] hover:bg-[#EFF3F1] rounded-lg cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Today's Habits Checklist */}
        <section className="lg:col-span-7 bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#DFE6E2]">
            <div>
              <h2 className="text-lg font-semibold text-[#14211D]">{t.today.dailyHabits}</h2>
              <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
                {activeHabits.length > 0
                  ? formatTemplate(t.today.completedOf, { done: completedCount, total: activeHabits.length })
                  : t.today.noActiveHabits}
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToHabits}
              className="px-3 py-1.5 text-xs font-medium text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.today.manageHabits}
            </button>
          </div>

          {activeHabits.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#14211D]">{t.today.startRoutinesTitle}</p>
              <p className="mt-1 text-xs text-[#65766F] max-w-sm mx-auto">
                {t.today.startRoutinesDesc}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onSeedStarterHabits}
                  className="px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  {t.today.addStarterHabits}
                </button>
                <button
                  type="button"
                  onClick={onGoToHabits}
                  className="px-4 py-2 bg-white hover:bg-[#EFF3F1] text-[#14211D] border border-[#DFE6E2] text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  {t.today.createCustomHabit}
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFF3F1]">
              {activeHabits.map((habit) => {
                const checked = baseEntry.completedHabitIds.includes(habit.id);
                const streak = computeHabitStreak(habit.id, entriesByDate, todayKey);
                return (
                  <li key={habit.id}>
                    <button
                      type="button"
                      onClick={() => handleToggleHabit(habit.id)}
                      disabled={savingMetric === `habit-${habit.id}`}
                      className="w-full min-h-[58px] py-3 flex items-center justify-between gap-4 text-left hover:bg-[#F6F8F7] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#176B5B] border-[#176B5B] text-white'
                              : 'border-[#C8D3CD] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              checked ? 'text-[#65766F] line-through' : 'text-[#14211D]'
                            }`}
                          >
                            {habit.title}
                          </p>
                          <p className="text-xs text-[#65766F] truncate capitalize">
                            {t.today.habitCategories[habit.category] || habit.category}
                            {habit.targetNote ? ` · ${habit.targetNote}` : ''}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-mono text-[#65766F] tabular-nums whitespace-nowrap shrink-0">
                        {streak > 0 ? formatTemplate(t.today.streakSuffix, { count: streak }) : '—'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Activity Log Section inside Left Column bottom separated by hairline divider */}
          <div className="mt-8 pt-6 border-t border-[#DFE6E2]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#14211D]">{t.today.activityLog}</h2>
                <p className="mt-0.5 text-xs text-[#65766F]">
                  {t.today.activityLogDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14211D] bg-[#EFF3F1] hover:bg-[#E2EBE7] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showLogForm ? t.today.closeForm : t.today.addEntry}</span>
              </button>
            </div>

            {showLogForm && (
              <form
                onSubmit={handleAddLogSubmit}
                className="mt-4 pt-4 border-t border-[#EFF3F1] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={logType}
                    onChange={(e) => setLogType(e.target.value as ActivityType)}
                    aria-label="Activity type"
                    className="px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                  >
                    {ACTIVITY_TYPES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {t.today.activityTypes[item.value] || item.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.activityTitleMaxLength}
                    value={logTitle}
                    onChange={(e) => setLogTitle(e.target.value)}
                    placeholder={t.today.activityPlaceholder}
                    className="sm:col-span-2 px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <input
                    type="number"
                    min="0"
                    max="1440"
                    value={logDuration}
                    onChange={(e) => setLogDuration(e.target.value)}
                    placeholder={t.today.minutesPlaceholder}
                    aria-label="Duration in minutes"
                    className="px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                  />
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={logCalories}
                    onChange={(e) => setLogCalories(e.target.value)}
                    placeholder={t.today.caloriesPlaceholder}
                    aria-label="Calories optional"
                    className="px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                  />
                  <button
                    type="submit"
                    disabled={addingLog || !logTitle.trim()}
                    className="col-span-2 sm:col-span-1 py-2 px-4 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    {addingLog ? t.common.saving : t.today.saveEntry}
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={LIMITS.activityNotesMaxLength}
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder={t.today.optionalNote}
                  className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/30"
                />
              </form>
            )}

            <div className="mt-4">
              {loadingLogs ? (
                <div className="space-y-2">
                  <div className="h-11 bg-[#EFF3F1] rounded-lg animate-pulse" />
                  <div className="h-11 bg-[#EFF3F1] rounded-lg animate-pulse" />
                </div>
              ) : activityLogs.length === 0 ? (
                <p className="py-4 text-sm text-[#65766F]">
                  {t.today.noActivities}
                </p>
              ) : (
                <ul className="divide-y divide-[#EFF3F1]">
                  {activityLogs.map((log) => (
                    <li
                      key={log.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#14211D] truncate">
                          {log.title}
                        </p>
                        <p className="text-xs text-[#65766F] capitalize tabular-nums">
                          {t.today.activityTypes[log.type] || log.type}
                          {log.durationMinutes > 0 ? ` · ${log.durationMinutes} ${t.today.min}` : ''}
                          {log.calories > 0 ? ` · ${log.calories} kcal` : ''}
                          {log.notes ? ` · ${log.notes}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteActivityLog(log.id)}
                        aria-label={`${t.common.delete} ${log.title}`}
                        className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Right: Mood, Energy & Daily Reflection */}
        <section className="lg:col-span-5 bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-6">
          <div className="pb-4 border-b border-[#DFE6E2]">
            <h2 className="text-lg font-semibold text-[#14211D]">{t.today.moodReflection}</h2>
            <p className="mt-0.5 text-xs text-[#65766F]">
              {t.today.moodReflectionDesc}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#485953] mb-2.5">{t.today.mood}</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((option) => {
                const active = draftMood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleMoodClick(option.value)}
                    className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#176B5B] border-[#176B5B] text-white'
                        : 'bg-white border-[#DFE6E2] text-[#485953] hover:bg-[#EFF3F1] hover:text-[#14211D]'
                    }`}
                  >
                    {t.today.moods[option.value] || option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-medium text-[#485953]">{t.today.energyLevel}</p>
              <span className="text-xs font-mono text-[#65766F] tabular-nums">
                {draftEnergy > 0 ? `${draftEnergy} / 5` : t.today.notSet}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((level) => {
                const active = draftEnergy === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      const next = active ? 0 : level;
                      setDraftEnergy(next);
                      setNotesDirty(true);
                    }}
                    className={`min-h-[40px] rounded-lg border text-sm font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14211D] border-[#14211D] text-white'
                        : 'bg-white border-[#DFE6E2] text-[#485953] hover:bg-[#EFF3F1]'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="daily-notes" className="text-xs font-medium text-[#485953]">
                {t.today.dailyNote}
              </label>
              <span className="text-xs font-mono text-[#65766F] tabular-nums">
                {draftNotes.length}/{LIMITS.dailyNotesMaxLength}
              </span>
            </div>
            <textarea
              id="daily-notes"
              rows={5}
              maxLength={LIMITS.dailyNotesMaxLength}
              value={draftNotes}
              onChange={(e) => {
                setDraftNotes(e.target.value);
                setNotesDirty(true);
              }}
              placeholder={t.today.dailyNotePlaceholder}
              className="w-full px-3.5 py-2.5 text-sm text-[#14211D] placeholder:text-[#8A9A93] bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#176B5B]/25 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#65766F]">
              {notesDirty ? t.common.unsavedChanges : t.common.synced}
            </span>
            <button
              type="button"
              disabled={savingMetric === 'reflection' || !notesDirty}
              onClick={handleSaveReflection}
              className="px-4 py-2 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-45 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {savingMetric === 'reflection' ? t.common.saving : t.today.saveCheckIn}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
