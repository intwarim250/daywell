import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Flame } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import {
  addDays,
  formatShortDate,
  formatWater,
  getRecentDateKeys,
  getTodayKey,
  mlToOz,
} from '@/src/lib/dates';
import {
  type DailyEntry,
  type Habit,
  MOOD_OPTIONS,
  type UserProfile,
  type WorkoutLog,
} from '@/src/types/wellness';

interface TrendsViewProps {
  profile: UserProfile;
  entriesByDate: Record<string, DailyEntry>;
  habits: Habit[];
  workouts?: WorkoutLog[];
  onOpenDate: (dateKey: string) => void;
  onSeedSampleWeek: () => Promise<void>;
  onOpenPlus: () => void;
}

const RANGE_OPTIONS = [7, 14, 30] as const;

export function TrendsView({
  profile,
  entriesByDate,
  habits,
  workouts = [],
  onOpenDate,
  onSeedSampleWeek,
  onOpenPlus,
}: TrendsViewProps) {
  const { t } = useI18n();
  const isPlus = profile.planTier === 'plus';
  const [range, setRange] = useState<(typeof RANGE_OPTIONS)[number]>(7);
  const [seeding, setSeeding] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);

  const todayKey = getTodayKey();
  const effectiveRange = isPlus ? range : 7;
  const dateKeys = getRecentDateKeys(effectiveRange, todayKey);
  const activeHabitIds = new Set(habits.filter((h) => !h.archived).map((h) => h.id));

  const chartData = dateKeys.map((key) => {
    const entry = entriesByDate[key];
    const completed = entry
      ? entry.completedHabitIds.filter((id) => activeHabitIds.has(id)).length
      : 0;
    return {
      dateKey: key,
      label: formatShortDate(key),
      waterDisplay: entry
        ? profile.waterUnit === 'oz'
          ? mlToOz(entry.waterMl)
          : entry.waterMl
        : 0,
      sleepHours: entry?.sleepHours || 0,
      activeMinutes: entry?.activeMinutes || 0,
      steps: entry?.steps || 0,
      completedHabits: completed,
    };
  });

  const loggedEntries = dateKeys
    .map((key) => entriesByDate[key])
    .filter((e): e is DailyEntry => Boolean(e));

  const totalLoggedDays = Object.keys(entriesByDate).length;

  const avg = (nums: number[]) =>
    nums.length > 0 ? nums.reduce((acc, n) => acc + n, 0) / nums.length : 0;

  const waterValues = loggedEntries.filter((e) => e.waterMl > 0).map((e) => e.waterMl);
  const sleepValues = loggedEntries.filter((e) => e.sleepHours > 0).map((e) => e.sleepHours);
  const activeValues = loggedEntries.filter((e) => e.activeMinutes > 0).map((e) => e.activeMinutes);
  const stepValues = loggedEntries.filter((e) => e.steps > 0).map((e) => e.steps);

  const moodCounts = MOOD_OPTIONS.map((opt) => ({
    label: opt.label,
    count: loggedEntries.filter((e) => e.mood === opt.value).length,
  }));

  const historyRows = [...loggedEntries].sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  const waterGoalDisplay =
    profile.waterUnit === 'oz' ? mlToOz(profile.waterGoalMl) : profile.waterGoalMl;

  const handleLoadSample = async () => {
    setSeeding(true);
    try {
      await onSeedSampleWeek();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F] tabular-nums">
            {loggedEntries.length} logged {loggedEntries.length === 1 ? 'day' : 'days'} in last {effectiveRange} days
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            {t.views.trendsTitle}
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
          {isPlus && (
            <button
              type="button"
              onClick={() => window.print()}
              className="print:hidden px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] whitespace-nowrap cursor-pointer"
            >
              Print report
            </button>
          )}
          <div className="print:hidden inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
            {RANGE_OPTIONS.map((days) => {
              const active = effectiveRange === days;
              const locked = !isPlus && days > 7;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => (locked ? onOpenPlus() : setRange(days))}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#14211D]'
                      : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  {days} days{locked ? ' · Plus' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State Banner when user has <= 1 entry */}
      {totalLoggedDays < 2 && (
        <section className="bg-white border border-[#DFE6E2] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 h-44 md:h-auto bg-gradient-to-br from-[#E8F2EF] to-[#DCE7E3]">
            {!bannerImgError && (
              <img
                src="/src/assets/images/wellness_banner_calm_1798046242733.jpg"
                alt="Calm sunlit wellness studio with rolled sage yoga mat and insulated bottle"
                referrerPolicy="no-referrer"
                onError={() => setBannerImgError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="md:col-span-7 p-6 lg:p-8 flex flex-col justify-center">
            <h2 className="text-lg font-semibold text-[#14211D]">
              Trends grow clearer after a few days
            </h2>
            <p className="mt-2 text-sm text-[#485953] leading-relaxed">
              Keep logging daily water, sleep, and activity—or load a one-time sample week of six past days to preview how your charts and history table look.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!profile.seededSample && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleLoadSample}
                  className="px-4 py-2 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {seeding ? 'Loading sample...' : 'Load sample week'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenDate(todayKey)}
                className="px-4 py-2 bg-white hover:bg-[#EFF3F1] text-[#14211D] border border-[#DFE6E2] text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Log today
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Averages Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Avg hydration</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {waterValues.length > 0 ? formatWater(avg(waterValues), profile.waterUnit) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            Target {formatWater(profile.waterGoalMl, profile.waterUnit)}
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Avg sleep</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {sleepValues.length > 0 ? `${avg(sleepValues).toFixed(1)} hrs` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            Target {profile.sleepGoalHours.toFixed(1)} hrs
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Avg active minutes</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {activeValues.length > 0 ? `${Math.round(avg(activeValues))} min` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            Target {profile.activeMinutesGoal} min
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Avg steps</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {stepValues.length > 0 ? Math.round(avg(stepValues)).toLocaleString() : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            Target {profile.stepsGoal.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Streaks & Milestones */}
      {(() => {
        const countStreak = (predicate: (dateKey: string) => boolean): number => {
          let streak = 0;
          const startOffset = predicate(todayKey) ? 0 : -1;
          for (let i = startOffset; i >= -90; i--) {
            if (predicate(addDays(todayKey, i))) streak++;
            else break;
          }
          return streak;
        };

        const workoutDates = new Set(workouts.map((w) => w.dateKey));
        const loggingStreak = countStreak((k) => Boolean(entriesByDate[k]));
        const hydrationStreak = countStreak(
          (k) => (entriesByDate[k]?.waterMl || 0) >= profile.waterGoalMl
        );
        const sleepStreak = countStreak(
          (k) => (entriesByDate[k]?.sleepHours || 0) >= profile.sleepGoalHours
        );
        const moveStreak = countStreak(
          (k) => (entriesByDate[k]?.activeMinutes || 0) >= profile.activeMinutesGoal
        );

        const milestones = [
          { label: 'First check-in', achieved: totalLoggedDays >= 1, detail: `${totalLoggedDays}/1 days` },
          { label: '7-day log rhythm', achieved: loggingStreak >= 7, detail: `${Math.min(loggingStreak, 7)}/7 streak` },
          { label: 'Hydration week', achieved: hydrationStreak >= 5, detail: `${Math.min(hydrationStreak, 5)}/5 streak` },
          { label: 'Workout starter', achieved: workoutDates.size >= 3, detail: `${Math.min(workoutDates.size, 3)}/3 workouts` },
        ];

        return (
          <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#176B5B]" />
                <h2 className="text-base font-semibold text-[#14211D]">Streaks & milestones</h2>
              </div>
              <span className="text-xs text-[#65766F] tabular-nums">
                {milestones.filter((m) => m.achieved).length} of {milestones.length} unlocked
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3.5 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl">
                <p className="text-xs text-[#65766F]">Check-in streak</p>
                <p className="mt-1 text-xl font-mono font-semibold text-[#14211D] tabular-nums">
                  {loggingStreak} {loggingStreak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl">
                <p className="text-xs text-[#65766F]">Hydration goal</p>
                <p className="mt-1 text-xl font-mono font-semibold text-[#0E7490] tabular-nums">
                  {hydrationStreak} {hydrationStreak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl">
                <p className="text-xs text-[#65766F]">Sleep goal</p>
                <p className="mt-1 text-xl font-mono font-semibold text-[#4338CA] tabular-nums">
                  {sleepStreak} {sleepStreak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl">
                <p className="text-xs text-[#65766F]">Movement goal</p>
                <p className="mt-1 text-xl font-mono font-semibold text-[#15803D] tabular-nums">
                  {moveStreak} {moveStreak === 1 ? 'day' : 'days'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {milestones.map((m) => (
                <div
                  key={m.label}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border ${
                    m.achieved
                      ? 'bg-[#E8F2EF] border-[#CFE0DA] text-[#14211D]'
                      : 'bg-white border-[#DFE6E2] text-[#65766F]'
                  }`}
                >
                  <Award
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      m.achieved ? 'text-[#176B5B]' : 'text-[#A4B2AC]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{m.label}</p>
                    <p className="text-[11px] font-mono tabular-nums mt-0.5">
                      {m.achieved ? 'Unlocked' : m.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Weekly Insights (Daywell Plus) */}
      {(() => {
        const hydrationGoalDays = loggedEntries.filter((e) => e.waterMl >= profile.waterGoalMl).length;
        const sleepGoalDays = loggedEntries.filter((e) => e.sleepHours >= profile.sleepGoalHours).length;
        const bestHabitDay = [...loggedEntries].sort(
          (a, b) => b.completedHabitIds.length - a.completedHabitIds.length
        )[0];
        const goodMoodSleep = loggedEntries
          .filter((e) => (e.mood === 'good' || e.mood === 'energized') && e.sleepHours > 0)
          .map((e) => e.sleepHours);
        const lowMoodSleep = loggedEntries
          .filter((e) => (e.mood === 'low' || e.mood === 'tired') && e.sleepHours > 0)
          .map((e) => e.sleepHours);

        if (!isPlus) {
          return (
            <section className="print:hidden bg-white border border-[#DFE6E2] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#65766F]">Daywell Plus</p>
                <h2 className="mt-0.5 text-base font-semibold text-[#14211D]">
                  Unlock Weekly Insights, 30-day trends & printable reports
                </h2>
                <p className="mt-1 text-sm text-[#485953]">
                  See hydration hit rates, sleep consistency, best habit days, and how rest connects to mood.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenPlus}
                className="self-start sm:self-auto px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Daywell Plus
              </button>
            </section>
          );
        }

        return (
          <section className="bg-[#E8F2EF] border border-[#CFE0DA] rounded-2xl p-6">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-[#14211D]">Weekly insights</h2>
              <span className="text-xs text-[#485953] tabular-nums">Last {effectiveRange} days</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs font-medium text-[#485953]">Goal consistency</p>
                <p className="mt-1 text-sm text-[#14211D] leading-relaxed tabular-nums">
                  Hydration target met on <strong className="font-semibold">{hydrationGoalDays}</strong> of {loggedEntries.length} logged days. Sleep target met on <strong className="font-semibold">{sleepGoalDays}</strong> days.
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#485953]">Strongest habit day</p>
                <p className="mt-1 text-sm text-[#14211D] leading-relaxed tabular-nums">
                  {bestHabitDay && bestHabitDay.completedHabitIds.length > 0
                    ? `${bestHabitDay.dateKey} with ${bestHabitDay.completedHabitIds.length} habits checked off.`
                    : 'Check off habits on Today to highlight your best day.'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#485953]">Sleep & mood pattern</p>
                <p className="mt-1 text-sm text-[#14211D] leading-relaxed tabular-nums">
                  {goodMoodSleep.length > 0 && lowMoodSleep.length > 0
                    ? `On good/energized days you averaged ${avg(goodMoodSleep).toFixed(1)} hrs vs ${avg(lowMoodSleep).toFixed(1)} hrs on low/tired days.`
                    : goodMoodSleep.length > 0
                      ? `Good/energized days averaged ${avg(goodMoodSleep).toFixed(1)} hrs of sleep.`
                      : 'Log both sleep and mood across a few days to surface patterns.'}
                </p>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hydration Chart */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#14211D]">Hydration</h2>
            <p className="text-xs text-[#65766F] mt-0.5">
              Daily intake ({profile.waterUnit}) vs target line
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#65766F', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={range === 30 ? 4 : range === 14 ? 1 : 0}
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
                <ReferenceLine y={waterGoalDisplay} stroke="#0E7490" strokeDasharray="4 4" />
                <Bar dataKey="waterDisplay" name={`Water (${profile.waterUnit})`} fill="#0E7490" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Sleep Duration Chart */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#14211D]">Sleep duration</h2>
            <p className="text-xs text-[#65766F] mt-0.5">
              Hours slept nightly vs target line
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="sleepFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4338CA" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#4338CA" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#65766F', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={range === 30 ? 4 : range === 14 ? 1 : 0}
                />
                <YAxis
                  domain={[0, 12]}
                  tick={{ fill: '#65766F', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #DFE6E2',
                    fontSize: 12,
                    color: '#14211D',
                  }}
                />
                <ReferenceLine y={profile.sleepGoalHours} stroke="#4338CA" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="sleepHours"
                  name="Sleep (hrs)"
                  stroke="#4338CA"
                  strokeWidth={2}
                  fill="url(#sleepFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Active Minutes Chart */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[#14211D]">Active minutes</h2>
            <p className="text-xs text-[#65766F] mt-0.5">
              Daily movement minutes vs target line
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#65766F', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={range === 30 ? 4 : range === 14 ? 1 : 0}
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
                <ReferenceLine y={profile.activeMinutesGoal} stroke="#15803D" strokeDasharray="4 4" />
                <Bar dataKey="activeMinutes" name="Minutes" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Mood Summary */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">Mood check-ins</h2>
            <p className="text-xs text-[#65766F] mt-0.5">
              Distribution across the selected {range}-day window
            </p>
          </div>

          <div className="mt-6 space-y-3.5">
            {moodCounts.map((item) => {
              const totalMoods = moodCounts.reduce((acc, m) => acc + m.count, 0);
              const pct = totalMoods > 0 ? Math.round((item.count / totalMoods) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#14211D]">{item.label}</span>
                    <span className="font-mono text-[#65766F] tabular-nums">
                      {item.count} {item.count === 1 ? 'day' : 'days'} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EFF3F1] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#176B5B] rounded-full transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* History Log Table */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DFE6E2] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">Daily history</h2>
            <p className="text-xs text-[#65766F] mt-0.5">Select any row to open and edit that day</p>
          </div>
        </div>

        {historyRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#65766F]">
            No days logged in this date range yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DFE6E2] text-xs font-medium text-[#65766F]">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-4 text-right">Water</th>
                  <th className="py-3 px-4 text-right">Sleep</th>
                  <th className="py-3 px-4 text-right">Active</th>
                  <th className="py-3 px-4 text-right">Steps</th>
                  <th className="py-3 px-4">Mood</th>
                  <th className="py-3 px-6 text-right">Habits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1]">
                {historyRows.map((entry) => (
                  <tr
                    key={entry.dateKey}
                    onClick={() => onOpenDate(entry.dateKey)}
                    className="hover:bg-[#F6F8F7] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-6 text-sm font-mono text-[#14211D] tabular-nums whitespace-nowrap">
                      {entry.dateKey}
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-mono text-[#485953] tabular-nums whitespace-nowrap">
                      {formatWater(entry.waterMl, profile.waterUnit)}
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-mono text-[#485953] tabular-nums whitespace-nowrap">
                      {entry.sleepHours > 0 ? `${entry.sleepHours.toFixed(1)} hrs` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-mono text-[#485953] tabular-nums whitespace-nowrap">
                      {entry.activeMinutes} min
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-mono text-[#485953] tabular-nums whitespace-nowrap">
                      {entry.steps.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#485953] capitalize whitespace-nowrap">
                      {entry.mood || '—'}
                    </td>
                    <td className="py-3 px-6 text-right text-sm font-mono text-[#14211D] tabular-nums whitespace-nowrap">
                      {entry.completedHabitIds.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
