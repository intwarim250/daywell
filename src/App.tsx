import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarCheck,
  CheckSquare,
  Crown,
  Droplets,
  Dumbbell,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Timer,
  Utensils,
  X,
} from 'lucide-react';
import { CoachView } from '@/src/components/CoachView';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { FirebaseProvider, useFirebase } from '@/src/components/FirebaseProvider';
import { GoalsView } from '@/src/components/GoalsView';
import { HabitsView } from '@/src/components/HabitsView';
import { LanguageSelect } from '@/src/components/LanguageSelect';
import { NutritionView } from '@/src/components/NutritionView';
import { PremiumView } from '@/src/components/PremiumView';
import { PrivacyModal } from '@/src/components/PrivacyModal';
import { OfflineIndicator, PWAInstallButton } from '@/src/components/PWAInstallButton';
import { TimersView } from '@/src/components/TimersView';
import { TodayView } from '@/src/components/TodayView';
import { TrendsView } from '@/src/components/TrendsView';
import { VitalsView } from '@/src/components/VitalsView';
import { WelcomeScreen } from '@/src/components/WelcomeScreen';
import { WorkoutsView } from '@/src/components/WorkoutsView';
import { LanguageProvider, useI18n } from '@/src/hooks/useI18n';
import { useTheme } from '@/src/hooks/useTheme';
import { getTodayKey } from '@/src/lib/dates';
import { formatTemplate } from '@/src/lib/i18n';
import {
  isBedtimeReminderDue,
  isHydrationReminderDue,
  loadReminderSettings,
  type ReminderSettings,
  saveReminderSettings,
  triggerBrowserNotification,
} from '@/src/lib/reminders';
import {
  clearAllWellnessData,
  createActivityLog,
  createBodyVital,
  createHabit,
  createMealLog,
  createWorkoutLog,
  deleteActivityLog,
  deleteBodyVital,
  deleteHabit,
  deleteMealLog,
  deleteWorkoutLog,
  exportEntriesToCsv,
  exportFullBackupJson,
  fetchActivityLogsForDate,
  fetchBodyVitals,
  fetchDailyEntries,
  fetchHabits,
  fetchMeals,
  fetchWorkouts,
  seedSampleWeek,
  seedStarterHabits,
  setHabitArchived,
  updateHabitDetails,
  updateUserGoals,
  updateUserHeight,
  updateUserPlanTier,
  upsertDailyEntry,
} from '@/src/services/wellnessService';
import type {
  ActivityLog,
  ActivityType,
  AppView,
  BillingCycle,
  BodyVital,
  DailyEntry,
  Habit,
  HabitCategory,
  MealLog,
  MealType,
  PlanTier,
  WaterUnit,
  WeightUnit,
  WorkoutFocus,
  WorkoutLog,
} from '@/src/types/wellness';

const PRIMARY_NAV: { id: AppView; label: string; icon: typeof CalendarCheck }[] = [
  { id: 'today', label: 'Today', icon: CalendarCheck },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', icon: Utensils },
  { id: 'vitals', label: 'Vitals', icon: Activity },
  { id: 'timers', label: 'Timers', icon: Timer },
  { id: 'trends', label: 'Trends', icon: BarChart3 },
  { id: 'coach', label: 'AI Coach', icon: MessageSquareText },
];

const MOBILE_TABS: { id: AppView; label: string; icon: typeof CalendarCheck }[] = [
  { id: 'today', label: 'Today', icon: CalendarCheck },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'nutrition', label: 'Nutrition', icon: Utensils },
  { id: 'trends', label: 'Trends', icon: BarChart3 },
];

function DaywellWorkspace() {
  const {
    user,
    profile,
    authReady,
    authError,
    signingIn,
    signInWithGoogle,
    signOut,
    deleteAccount,
    setProfile,
  } = useFirebase();

  const [view, setView] = useState<AppView>('today');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const { theme, isDark, setTheme, toggleDark } = useTheme();
  const { t } = useI18n();

  const primaryNavLabels: Record<AppView, string> = {
    today: t.nav.today,
    habits: t.nav.habits,
    workouts: t.nav.workouts,
    nutrition: t.nav.nutrition,
    vitals: t.nav.vitals,
    timers: t.nav.timers,
    trends: t.nav.trends,
    coach: t.nav.coach,
    goals: t.nav.goals,
    plus: t.nav.daywellPlus,
  };

  const [habits, setHabits] = useState<Habit[]>([]);
  const [entriesByDate, setEntriesByDate] = useState<Record<string, DailyEntry>>({});
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [vitals, setVitals] = useState<BodyVital[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([]);

  const [reminders, setReminders] = useState<ReminderSettings>(() =>
    typeof window !== 'undefined' ? loadReminderSettings() : {
      hydrationEnabled: false,
      hydrationIntervalHours: 2,
      bedtimeEnabled: false,
      bedtimeTime: '22:30',
      browserNotifications: false,
      lastHydrationDismissMs: 0,
      lastBedtimeDismissDate: '',
    }
  );
  const [activeReminder, setActiveReminder] = useState<'hydration' | 'bedtime' | null>(null);
  const lastNotifiedRef = useRef<string>('');

  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const handleUpdateReminders = useCallback((next: ReminderSettings) => {
    setReminders(next);
    saveReminderSettings(next);
  }, []);

  useEffect(() => {
    const checkReminders = () => {
      const todayKey = getTodayKey();
      const bedtimeDue = isBedtimeReminderDue(reminders, todayKey);
      const hydrationDue = isHydrationReminderDue(reminders);
      const nextDue: 'hydration' | 'bedtime' | null = bedtimeDue
        ? 'bedtime'
        : hydrationDue
          ? 'hydration'
          : null;
      setActiveReminder(nextDue);

      if (nextDue && reminders.browserNotifications) {
        const notifyKey =
          nextDue === 'bedtime'
            ? `bedtime_${todayKey}`
            : `hydration_${Math.floor(Date.now() / (reminders.hydrationIntervalHours * 3600000))}`;
        if (lastNotifiedRef.current !== notifyKey) {
          lastNotifiedRef.current = notifyKey;
          triggerBrowserNotification(
            nextDue === 'bedtime' ? 'Daywell · Bedtime wind-down' : 'Daywell · Hydration check',
            nextDue === 'bedtime'
              ? `Your ${reminders.bedtimeTime} bedtime target is coming up. Dim screens and unwind.`
              : 'Time for a glass of water to stay on pace for your daily goal.'
          );
        }
      }
    };

    checkReminders();
    const id = window.setInterval(checkReminders, 60_000);
    return () => window.clearInterval(id);
  }, [reminders]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadWorkspaceData = useCallback(async (uid: string) => {
    setLoadingWorkspace(true);
    setWorkspaceError(null);
    try {
      const [loadedHabits, loadedEntries, loadedMeals, loadedVitals, loadedWorkouts] =
        await Promise.all([
          fetchHabits(uid),
          fetchDailyEntries(uid, 90),
          fetchMeals(uid),
          fetchBodyVitals(uid),
          fetchWorkouts(uid),
        ]);
      setHabits(loadedHabits);
      const map: Record<string, DailyEntry> = {};
      for (const entry of loadedEntries) {
        map[entry.dateKey] = entry;
      }
      setEntriesByDate(map);
      setMeals(loadedMeals);
      setVitals(loadedVitals);
      setWorkouts(loadedWorkouts);
    } catch (error) {
      console.error('Failed to load workspace data:', error);
      setWorkspaceError(t.common.loadError);
    } finally {
      setLoadingWorkspace(false);
    }
  }, [t.common.loadError]);

  useEffect(() => {
    if (!authReady || !user) {
      setHabits([]);
      setEntriesByDate({});
      setActivityLogs([]);
      setMeals([]);
      setVitals([]);
      setWorkouts([]);
      return;
    }
    void loadWorkspaceData(user.uid);
  }, [authReady, user?.uid, loadWorkspaceData]);

  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    setLoadingLogs(true);
    fetchActivityLogsForDate(user.uid, selectedDate)
      .then((logs) => {
        if (!cancelled) setActivityLogs(logs);
      })
      .catch((error) => {
        console.error('Failed to load activity logs:', error);
      })
      .finally(() => {
        if (!cancelled) setLoadingLogs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user?.uid, selectedDate]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center">
        <p className="text-sm font-medium text-[#65766F]">{t.common.loadingApp}</p>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <WelcomeScreen
        onSignIn={signInWithGoogle}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  const isPlus = profile.planTier === 'plus';

  const navigate = (next: AppView) => {
    setView(next);
    setMobileMenuOpen(false);
  };

  const handleSaveEntry = async (entry: DailyEntry, feedback?: string) => {
    const existsInDb = Boolean(entriesByDate[entry.dateKey]);
    setEntriesByDate((prev) => ({ ...prev, [entry.dateKey]: entry }));
    try {
      await upsertDailyEntry(user.uid, entry, existsInDb);
      if (feedback) showToast(feedback);
    } catch (error) {
      await loadWorkspaceData(user.uid);
      throw error;
    }
  };

  const handleAddActivityLog = async (input: {
    dateKey: string;
    type: ActivityType;
    title: string;
    durationMinutes: number;
    calories: number;
    notes: string;
  }) => {
    const created = await createActivityLog(user.uid, input);
    if (input.dateKey === selectedDate) {
      setActivityLogs((prev) => [created, ...prev]);
    }
    showToast(t.toasts.activityAdded);
  };

  const handleDeleteActivityLog = async (logId: string) => {
    await deleteActivityLog(user.uid, logId);
    setActivityLogs((prev) => prev.filter((l) => l.id !== logId));
    showToast(t.toasts.activityRemoved);
  };

  const handleAddMeal = async (input: {
    dateKey: string;
    mealType: MealType;
    name: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }) => {
    const created = await createMealLog(user.uid, input);
    setMeals((prev) => [created, ...prev]);
    showToast(t.toasts.mealLogged);
  };

  const handleDeleteMeal = async (mealId: string) => {
    await deleteMealLog(user.uid, mealId);
    setMeals((prev) => prev.filter((m) => m.id !== mealId));
    showToast(t.toasts.mealRemoved);
  };

  const handleAddVital = async (input: {
    dateKey: string;
    weightKg: number;
    restingHr: number;
    systolic: number;
    diastolic: number;
    notes: string;
  }) => {
    const created = await createBodyVital(user.uid, input);
    setVitals((prev) => [created, ...prev].sort((a, b) => b.dateKey.localeCompare(a.dateKey)));
    showToast(t.toasts.measurementSaved);
  };

  const handleDeleteVital = async (vitalId: string) => {
    await deleteBodyVital(user.uid, vitalId);
    setVitals((prev) => prev.filter((v) => v.id !== vitalId));
    showToast(t.toasts.measurementDeleted);
  };

  const handleAddWorkout = async (input: {
    dateKey: string;
    title: string;
    focus: WorkoutFocus;
    durationMinutes: number;
    exercises: string[];
    notes: string;
  }) => {
    const created = await createWorkoutLog(user.uid, input);
    setWorkouts((prev) => [created, ...prev].sort((a, b) => b.dateKey.localeCompare(a.dateKey)));
    showToast(t.toasts.workoutSaved);
  };

  const handleDeleteWorkout = async (workoutId: string) => {
    await deleteWorkoutLog(user.uid, workoutId);
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
    showToast(t.toasts.workoutDeleted);
  };

  const handleDismissReminder = () => {
    if (activeReminder === 'bedtime') {
      handleUpdateReminders({
        ...reminders,
        lastBedtimeDismissDate: getTodayKey(),
      });
    } else if (activeReminder === 'hydration') {
      handleUpdateReminders({
        ...reminders,
        lastHydrationDismissMs: Date.now(),
      });
    }
    setActiveReminder(null);
  };

  const handleCreateHabit = async (input: {
    title: string;
    category: HabitCategory;
    targetNote: string;
    sortOrder: number;
  }) => {
    const activeCount = habits.filter((h) => !h.archived).length;
    if (!isPlus && activeCount >= 10) {
      showToast(t.toasts.freeHabitLimit);
      setView('plus');
      return;
    }
    const created = await createHabit(user.uid, input);
    setHabits((prev) => [...prev, created]);
    showToast(t.toasts.habitAdded);
  };

  const handleUpdateHabit = async (
    habitId: string,
    input: {
      title: string;
      category: HabitCategory;
      targetNote: string;
      sortOrder: number;
    }
  ) => {
    await updateHabitDetails(user.uid, habitId, input);
    setHabits((prev) => prev.map((h) => (h.id === habitId ? { ...h, ...input } : h)));
    showToast(t.toasts.habitUpdated);
  };

  const handleArchiveHabit = async (habitId: string, archived: boolean) => {
    await setHabitArchived(user.uid, habitId, archived);
    setHabits((prev) => prev.map((h) => (h.id === habitId ? { ...h, archived } : h)));
    showToast(archived ? t.toasts.habitArchived : t.toasts.habitRestored);
  };

  const handleDeleteHabit = async (habitId: string) => {
    await deleteHabit(user.uid, habitId);
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    showToast(t.toasts.habitDeleted);
  };

  const handleSeedStarterHabits = async () => {
    const created = await seedStarterHabits(user.uid);
    setHabits((prev) => [...prev, ...created]);
    showToast(t.toasts.starterHabitsAdded);
  };

  const handleSeedSampleWeek = async () => {
    await seedSampleWeek(
      user.uid,
      habits,
      new Set(Object.keys(entriesByDate)),
      profile.seededSample
    );
    setProfile({ ...profile, seededSample: true });
    await loadWorkspaceData(user.uid);
    showToast(t.toasts.sampleWeekLoaded);
  };

  const handleSaveGoals = async (goals: {
    waterGoalMl: number;
    sleepGoalHours: number;
    activeMinutesGoal: number;
    stepsGoal: number;
    calorieGoal: number;
    proteinGoalG: number;
    weightGoalKg: number;
    heightCm: number;
    waterUnit: WaterUnit;
    weightUnit: WeightUnit;
  }) => {
    await updateUserGoals(user.uid, goals);
    setProfile({ ...profile, ...goals });
    showToast(t.toasts.goalsSaved);
  };

  const handleSaveHeight = async (heightCm: number) => {
    await updateUserHeight(user.uid, heightCm);
    setProfile({ ...profile, heightCm });
    showToast(t.toasts.heightSaved);
  };

  const handleApplyNutritionGoals = async (calorieGoal: number, proteinGoalG: number) => {
    await updateUserGoals(user.uid, {
      waterGoalMl: profile.waterGoalMl,
      sleepGoalHours: profile.sleepGoalHours,
      activeMinutesGoal: profile.activeMinutesGoal,
      stepsGoal: profile.stepsGoal,
      calorieGoal,
      proteinGoalG,
      weightGoalKg: profile.weightGoalKg,
      heightCm: profile.heightCm,
      waterUnit: profile.waterUnit,
      weightUnit: profile.weightUnit,
    });
    setProfile({ ...profile, calorieGoal, proteinGoalG });
    showToast(t.toasts.nutritionGoalsUpdated);
  };

  const handleAddPostureHabit = async () => {
    const exists = habits.some(
      (h) => !h.archived && h.title.toLowerCase().includes('posture')
    );
    if (exists) {
      showToast(t.toasts.postureExists);
      return;
    }
    const created = await createHabit(user.uid, {
      title: 'Posture & mobility stretch',
      category: 'movement',
      targetNote: '10 min wall angels & thoracic stretch',
      sortOrder: habits.length,
    });
    setHabits((prev) => [...prev, created]);
    showToast(t.toasts.postureAdded);
  };

  const handleSelectPlan = async (tier: PlanTier, cycle: BillingCycle) => {
    await updateUserPlanTier(user.uid, tier, cycle);
    setProfile({ ...profile, planTier: tier, billingCycle: cycle });
    showToast(tier === 'plus' ? t.toasts.plusEnabled : t.toasts.switchedFree);
  };

  const handleClearAllData = async () => {
    await clearAllWellnessData(user.uid);
    setHabits([]);
    setEntriesByDate({});
    setActivityLogs([]);
    setMeals([]);
    setVitals([]);
    setWorkouts([]);
    showToast(t.toasts.recordsCleared);
  };

  const handleOpenDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setView('today');
  };

  const entriesList = Object.values(entriesByDate);

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#14211D] flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="print:hidden hidden md:flex md:flex-col md:w-60 md:shrink-0 md:sticky md:top-0 md:h-screen bg-white border-r border-[#DFE6E2] px-5 py-6 justify-between overflow-y-auto">
        <div>
          <button
            type="button"
            onClick={() => navigate('today')}
            className="text-xl font-semibold tracking-tight text-[#14211D] font-display px-2 cursor-pointer"
          >
            Daywell
          </button>

          <nav aria-label={t.nav.primaryNav} className="mt-8 space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#E8F2EF] text-[#176B5B]'
                      : 'text-[#485953] hover:bg-[#F6F8F7] hover:text-[#14211D]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={active ? 2 : 1.75} />
                  <span>{primaryNavLabels[item.id]}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-[#EFF3F1] space-y-1">
            <button
              type="button"
              onClick={() => navigate('goals')}
              className={`w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                view === 'goals'
                  ? 'bg-[#E8F2EF] text-[#176B5B]'
                  : 'text-[#485953] hover:bg-[#F6F8F7] hover:text-[#14211D]'
              }`}
            >
              <SlidersHorizontal className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.goals}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('plus')}
              className={`w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                view === 'plus'
                  ? 'bg-[#14211D] text-white'
                  : isPlus
                    ? 'bg-[#E8F2EF] text-[#176B5B]'
                    : 'text-[#176B5B] hover:bg-[#E8F2EF]'
              }`}
            >
              <Crown className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
              <span>{isPlus ? t.nav.daywellPlus : t.nav.upgradePlus}</span>
            </button>
          </div>
        </div>

        <div className="pt-5 mt-6 border-t border-[#DFE6E2] space-y-3">
          <div className="flex items-center gap-3 px-2 min-w-0">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#DFE6E2] shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#E8F2EF] text-[#176B5B] text-xs font-semibold flex items-center justify-center shrink-0">
                {(profile.displayName || 'D')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#14211D] truncate">{profile.displayName}</p>
              <p className="text-[11px] text-[#65766F] truncate">
                {isPlus ? t.common.plusPreview : t.common.freePlan}
              </p>
            </div>
          </div>

          <PWAInstallButton compact />

          <LanguageSelect variant="sidebar" />

          <button
            type="button"
            onClick={toggleDark}
            className="w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#485953] hover:text-[#14211D] hover:bg-[#F6F8F7] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
            <span>{isDark ? t.common.lightMode : t.common.darkMode}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#485953] hover:text-[#14211D] hover:bg-[#F6F8F7] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.common.privacyTerms}</span>
          </button>

          <button
            type="button"
            onClick={signOut}
            className="w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#485953] hover:text-[#14211D] hover:bg-[#F6F8F7] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.common.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar */}
      <header className="print:hidden md:hidden sticky top-0 z-30 h-12 bg-white/95 backdrop-blur-md border-b border-[#DFE6E2] px-4 flex items-center justify-between">
        <span className="text-base font-semibold tracking-tight font-display text-[#14211D]">
          Daywell
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDark}
            aria-label={isDark ? t.common.switchToLight : t.common.switchToDark}
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#485953] hover:bg-[#EFF3F1]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => navigate('plus')}
            className="text-xs font-medium text-[#176B5B] px-2.5 py-1.5 rounded-lg bg-[#E8F2EF] whitespace-nowrap"
          >
            {isPlus ? t.common.plusActive : t.common.plusShort}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-10 pb-24 md:pb-12">
        <div className="max-w-6xl mx-auto">
          {activeReminder && (
            <div className="print:hidden mb-6 px-4 py-3 bg-[#E8F2EF] border border-[#CFE0DA] rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {activeReminder === 'bedtime' ? (
                  <Moon className="w-4 h-4 text-[#176B5B] shrink-0" />
                ) : (
                  <Droplets className="w-4 h-4 text-[#176B5B] shrink-0" />
                )}
                <p className="text-xs sm:text-sm text-[#14211D]">
                  {activeReminder === 'bedtime'
                    ? formatTemplate(t.reminders.bedtimeBanner, { time: reminders.bedtimeTime })
                    : t.reminders.hydrationBanner}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismissReminder}
                className="px-3 py-1 text-xs font-medium text-[#176B5B] hover:bg-white/70 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.common.dismiss}
              </button>
            </div>
          )}

          {workspaceError && (
            <div
              role="alert"
              className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm rounded-xl"
            >
              {workspaceError}
            </div>
          )}

          {loadingWorkspace ? (
            <div className="space-y-6">
              <div className="h-12 w-64 bg-[#E7ECE9] rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="h-36 bg-white border border-[#DFE6E2] rounded-2xl animate-pulse" />
                <div className="h-36 bg-white border border-[#DFE6E2] rounded-2xl animate-pulse" />
                <div className="h-36 bg-white border border-[#DFE6E2] rounded-2xl animate-pulse" />
                <div className="h-36 bg-white border border-[#DFE6E2] rounded-2xl animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {view === 'today' && (
                <TodayView
                  uid={user.uid}
                  profile={profile}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  entriesByDate={entriesByDate}
                  habits={habits}
                  activityLogs={activityLogs}
                  loadingLogs={loadingLogs}
                  onSaveEntry={handleSaveEntry}
                  onAddActivityLog={handleAddActivityLog}
                  onDeleteActivityLog={handleDeleteActivityLog}
                  onGoToHabits={() => navigate('habits')}
                  onSeedStarterHabits={handleSeedStarterHabits}
                />
              )}

              {view === 'habits' && (
                <HabitsView
                  habits={habits}
                  entriesByDate={entriesByDate}
                  onCreateHabit={handleCreateHabit}
                  onUpdateHabit={handleUpdateHabit}
                  onArchiveHabit={handleArchiveHabit}
                  onDeleteHabit={handleDeleteHabit}
                  onSeedStarterHabits={handleSeedStarterHabits}
                />
              )}

              {view === 'workouts' && (
                <WorkoutsView
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  workouts={workouts}
                  onAddWorkout={handleAddWorkout}
                  onDeleteWorkout={handleDeleteWorkout}
                />
              )}

              {view === 'nutrition' && (
                <NutritionView
                  profile={profile}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  meals={meals}
                  onAddMeal={handleAddMeal}
                  onDeleteMeal={handleDeleteMeal}
                  onOpenPlus={() => navigate('plus')}
                />
              )}

              {view === 'vitals' && (
                <VitalsView
                  profile={profile}
                  vitals={vitals}
                  onAddVital={handleAddVital}
                  onDeleteVital={handleDeleteVital}
                  onSaveHeight={handleSaveHeight}
                  onApplyNutritionGoals={handleApplyNutritionGoals}
                  onAddPostureHabit={handleAddPostureHabit}
                  onOpenPlus={() => navigate('plus')}
                />
              )}

              {view === 'timers' && (
                <TimersView
                  onLogMindfulnessSession={async (title, durationMinutes) => {
                    await handleAddActivityLog({
                      dateKey: getTodayKey(),
                      type: 'mindfulness',
                      title,
                      durationMinutes,
                      calories: 0,
                      notes: 'Logged from Breathing pacer',
                    });
                  }}
                />
              )}

              {view === 'trends' && (
                <TrendsView
                  profile={profile}
                  entriesByDate={entriesByDate}
                  habits={habits}
                  workouts={workouts}
                  onOpenDate={handleOpenDate}
                  onSeedSampleWeek={handleSeedSampleWeek}
                  onOpenPlus={() => navigate('plus')}
                />
              )}

              {view === 'coach' && (
                <CoachView
                  profile={profile}
                  entriesByDate={entriesByDate}
                  habits={habits}
                  meals={meals}
                  vitals={vitals}
                  onOpenPlus={() => navigate('plus')}
                />
              )}

              {view === 'goals' && (
                <GoalsView
                  profile={profile}
                  entries={entriesList}
                  onSaveGoals={handleSaveGoals}
                  onExportCsv={() => {
                    exportEntriesToCsv(entriesList);
                    showToast(t.toasts.csvExported);
                  }}
                  onExportJson={() => {
                    exportFullBackupJson({
                      profile,
                      habits,
                      entries: entriesList,
                      meals,
                      vitals,
                      workouts,
                    });
                    showToast(t.toasts.jsonDownloaded);
                  }}
                  onOpenPlus={() => navigate('plus')}
                  onClearAllData={handleClearAllData}
                  onDeleteAccount={deleteAccount}
                  onOpenPrivacy={() => setShowPrivacy(true)}
                  reminders={reminders}
                  onUpdateReminders={handleUpdateReminders}
                  theme={theme}
                  onChangeTheme={setTheme}
                />
              )}

              {view === 'plus' && (
                <PremiumView profile={profile} onSelectPlan={handleSelectPlan} />
              )}
            </>
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (5 tabs, compact height) */}
      <nav
        aria-label={t.nav.mobileNav}
        className="print:hidden md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-[#DFE6E2] grid grid-cols-5 items-center"
      >
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#176B5B]' : 'text-[#65766F]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.75} />
              <span>{primaryNavLabels[item.id]}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
            mobileMenuOpen || view === 'workouts' || view === 'vitals' || view === 'timers' || view === 'coach' || view === 'goals' || view === 'plus'
              ? 'text-[#176B5B]'
              : 'text-[#65766F]'
          }`}
        >
          {mobileMenuOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
          <span>{t.nav.more}</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px] flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 space-y-1.5 border-t border-[#DFE6E2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D2DBD6] rounded-full mx-auto mb-3" />
            {[
              { id: 'workouts' as AppView, label: t.nav.moreWorkouts, icon: Dumbbell },
              { id: 'coach' as AppView, label: t.nav.moreCoach, icon: MessageSquareText },
              { id: 'vitals' as AppView, label: t.nav.moreVitals, icon: Activity },
              { id: 'timers' as AppView, label: t.nav.moreTimers, icon: Timer },
              { id: 'goals' as AppView, label: t.nav.moreGoals, icon: SlidersHorizontal },
              { id: 'plus' as AppView, label: isPlus ? t.nav.morePlusActive : t.nav.morePlusUpgrade, icon: Crown },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#14211D] hover:bg-[#EFF3F1]"
                >
                  <Icon className="w-4 h-4 text-[#176B5B]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-1 border-t border-[#EFF3F1]">
              <PWAInstallButton compact />
              <LanguageSelect variant="sheet" />
              <button
                type="button"
                onClick={() => {
                  toggleDark();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1]"
              >
                {isDark ? <Sun className="w-4 h-4 text-[#176B5B]" /> : <Moon className="w-4 h-4 text-[#176B5B]" />}
                <span>{isDark ? t.common.lightMode : t.common.darkMode}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowPrivacy(true);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1]"
              >
                <ShieldCheck className="w-4 h-4 text-[#176B5B]" />
                <span>{t.common.privacyTerms}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      )}

      <PrivacyModal open={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <OfflineIndicator />

      {/* Transient Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="print:hidden fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-2.5 bg-[#14211D] text-white text-xs font-medium rounded-lg shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <FirebaseProvider>
          <DaywellWorkspace />
        </FirebaseProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
