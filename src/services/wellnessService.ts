import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { addDays, getTodayKey } from '@/src/lib/dates';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import {
  clampInt,
  clampNumber,
  generateSafeId,
  LIMITS,
  sanitizeExercises,
  sanitizeHabitIds,
  truncateString,
} from '@/src/lib/validation';
import {
  type ActivityLog,
  type ActivityType,
  type BillingCycle,
  type BodyVital,
  type DailyEntry,
  DEFAULT_GOALS,
  type Habit,
  type HabitCategory,
  type MealLog,
  type MealType,
  type MoodValue,
  type PlanTier,
  STARTER_HABITS,
  type UserProfile,
  type WaterUnit,
  type WeightUnit,
  type WorkoutFocus,
  type WorkoutLog,
} from '@/src/types/wellness';

// ------------------------------------------------------------------
// User Profile
// ------------------------------------------------------------------
export async function getOrCreateUserProfile(
  uid: string,
  userInfo: { displayName: string | null; email: string | null; photoURL: string | null }
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const profileData: Record<string, unknown> = {
    ownerId: uid,
    displayName: truncateString(userInfo.displayName || 'Daywell Member', LIMITS.displayNameMaxLength),
    email: truncateString(userInfo.email || '', LIMITS.emailMaxLength),
    waterGoalMl: DEFAULT_GOALS.waterGoalMl,
    sleepGoalHours: DEFAULT_GOALS.sleepGoalHours,
    activeMinutesGoal: DEFAULT_GOALS.activeMinutesGoal,
    stepsGoal: DEFAULT_GOALS.stepsGoal,
    waterUnit: DEFAULT_GOALS.waterUnit,
    seededSample: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (userInfo.photoURL) {
    profileData.photoURL = truncateString(userInfo.photoURL, LIMITS.photoURLMaxLength);
  }

  try {
    await setDoc(ref, profileData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ownerId: uid,
    displayName: profileData.displayName as string,
    email: profileData.email as string,
    photoURL: profileData.photoURL as string | undefined,
    waterGoalMl: DEFAULT_GOALS.waterGoalMl,
    sleepGoalHours: DEFAULT_GOALS.sleepGoalHours,
    activeMinutesGoal: DEFAULT_GOALS.activeMinutesGoal,
    stepsGoal: DEFAULT_GOALS.stepsGoal,
    waterUnit: DEFAULT_GOALS.waterUnit,
    seededSample: false,
  };
}

export async function updateUserGoals(
  uid: string,
  goals: {
    waterGoalMl: number;
    sleepGoalHours: number;
    activeMinutesGoal: number;
    stepsGoal: number;
    calorieGoal?: number;
    proteinGoalG?: number;
    weightGoalKg?: number;
    heightCm?: number;
    waterUnit: WaterUnit;
    weightUnit?: WeightUnit;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = {
    waterGoalMl: clampInt(goals.waterGoalMl, LIMITS.waterGoalMin, LIMITS.waterGoalMax),
    sleepGoalHours: clampNumber(goals.sleepGoalHours, LIMITS.sleepGoalMin, LIMITS.sleepGoalMax, 1),
    activeMinutesGoal: clampInt(goals.activeMinutesGoal, LIMITS.activeGoalMin, LIMITS.activeGoalMax),
    stepsGoal: clampInt(goals.stepsGoal, LIMITS.stepsGoalMin, LIMITS.stepsGoalMax),
    waterUnit: goals.waterUnit === 'oz' ? 'oz' : 'ml',
    updatedAt: serverTimestamp(),
  };

  if (goals.calorieGoal !== undefined) {
    payload.calorieGoal = clampInt(goals.calorieGoal, LIMITS.calorieGoalMin, LIMITS.calorieGoalMax);
  }
  if (goals.proteinGoalG !== undefined) {
    payload.proteinGoalG = clampInt(goals.proteinGoalG, LIMITS.proteinGoalMin, LIMITS.proteinGoalMax);
  }
  if (goals.weightGoalKg !== undefined) {
    payload.weightGoalKg = clampNumber(goals.weightGoalKg, LIMITS.weightGoalMin, LIMITS.weightGoalMax, 1);
  }
  if (goals.heightCm !== undefined) {
    payload.heightCm = clampNumber(goals.heightCm, LIMITS.heightCmMin, LIMITS.heightCmMax, 1);
  }
  if (goals.weightUnit !== undefined) {
    payload.weightUnit = goals.weightUnit === 'lb' ? 'lb' : 'kg';
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserHeight(uid: string, heightCm: number): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      heightCm: clampNumber(heightCm, LIMITS.heightCmMin, LIMITS.heightCmMax, 1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPlanTier(
  uid: string,
  planTier: PlanTier,
  billingCycle: BillingCycle
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      planTier: planTier === 'plus' ? 'plus' : 'free',
      billingCycle: billingCycle === 'monthly' ? 'monthly' : 'annual',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ------------------------------------------------------------------
// Habits
// ------------------------------------------------------------------
export async function fetchHabits(uid: string): Promise<Habit[]> {
  const path = `users/${uid}/habits`;
  try {
    const q = query(
      collection(db, 'users', uid, 'habits'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Habit, 'id'>),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createHabit(
  uid: string,
  input: {
    title: string;
    category: HabitCategory;
    targetNote: string;
    sortOrder: number;
  }
): Promise<Habit> {
  const id = generateSafeId('habit');
  const path = `users/${uid}/habits/${id}`;
  const cleanTitle = truncateString(input.title, LIMITS.habitTitleMaxLength);
  const cleanTarget = truncateString(input.targetNote, LIMITS.habitTargetNoteMaxLength);
  const cleanOrder = clampInt(input.sortOrder, 0, LIMITS.habitSortOrderMax);

  const payload = {
    ownerId: uid,
    title: cleanTitle || 'Daily habit',
    category: input.category,
    targetNote: cleanTarget,
    archived: false,
    sortOrder: cleanOrder,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'habits', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: uid,
    title: payload.title,
    category: payload.category,
    targetNote: payload.targetNote,
    archived: false,
    sortOrder: payload.sortOrder,
  };
}

export async function updateHabitDetails(
  uid: string,
  habitId: string,
  input: {
    title: string;
    category: HabitCategory;
    targetNote: string;
    sortOrder: number;
  }
): Promise<void> {
  const path = `users/${uid}/habits/${habitId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'habits', habitId), {
      title: truncateString(input.title, LIMITS.habitTitleMaxLength) || 'Daily habit',
      category: input.category,
      targetNote: truncateString(input.targetNote, LIMITS.habitTargetNoteMaxLength),
      sortOrder: clampInt(input.sortOrder, 0, LIMITS.habitSortOrderMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setHabitArchived(
  uid: string,
  habitId: string,
  archived: boolean
): Promise<void> {
  const path = `users/${uid}/habits/${habitId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'habits', habitId), {
      archived,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHabit(uid: string, habitId: string): Promise<void> {
  const path = `users/${uid}/habits/${habitId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'habits', habitId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterHabits(uid: string): Promise<Habit[]> {
  const path = `users/${uid}/habits`;
  const batch = writeBatch(db);
  const created: Habit[] = [];

  STARTER_HABITS.forEach((item, index) => {
    const id = generateSafeId('habit');
    const ref = doc(db, 'users', uid, 'habits', id);
    batch.set(ref, {
      ownerId: uid,
      title: truncateString(item.title, LIMITS.habitTitleMaxLength),
      category: item.category,
      targetNote: truncateString(item.targetNote, LIMITS.habitTargetNoteMaxLength),
      archived: false,
      sortOrder: index,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created.push({
      id,
      ownerId: uid,
      title: item.title,
      category: item.category,
      targetNote: item.targetNote,
      archived: false,
      sortOrder: index,
    });
  });

  try {
    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ------------------------------------------------------------------
// Daily Entries
// ------------------------------------------------------------------
export async function fetchDailyEntries(uid: string, maxDays = 90): Promise<DailyEntry[]> {
  const path = `users/${uid}/dailyEntries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'dailyEntries'),
      where('ownerId', '==', uid),
      limit(maxDays)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DailyEntry)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertDailyEntry(
  uid: string,
  entry: DailyEntry,
  existsInDb: boolean
): Promise<void> {
  const path = `users/${uid}/dailyEntries/${entry.dateKey}`;
  const ref = doc(db, 'users', uid, 'dailyEntries', entry.dateKey);

  const normalized = {
    waterMl: clampInt(entry.waterMl, LIMITS.waterMlMin, LIMITS.waterMlMax),
    sleepHours: clampNumber(entry.sleepHours, LIMITS.sleepHoursMin, LIMITS.sleepHoursMax, 1),
    sleepQuality: clampInt(entry.sleepQuality, 0, 5),
    activeMinutes: clampInt(entry.activeMinutes, LIMITS.activeMinutesMin, LIMITS.activeMinutesMax),
    steps: clampInt(entry.steps, LIMITS.stepsMin, LIMITS.stepsMax),
    mood: entry.mood as MoodValue,
    energyLevel: clampInt(entry.energyLevel, 0, 5),
    notes: entry.notes.slice(0, LIMITS.dailyNotesMaxLength),
    completedHabitIds: sanitizeHabitIds(entry.completedHabitIds),
  };

  try {
    if (existsInDb) {
      await updateDoc(ref, {
        ...normalized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        dateKey: entry.dateKey,
        ...normalized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsInDb ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

// ------------------------------------------------------------------
// Activity Logs
// ------------------------------------------------------------------
export async function fetchActivityLogsForDate(
  uid: string,
  dateKey: string
): Promise<ActivityLog[]> {
  const path = `users/${uid}/activityLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'activityLogs'),
      where('ownerId', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ActivityLog, 'id'>),
      }))
      .filter((log) => log.dateKey === dateKey);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createActivityLog(
  uid: string,
  input: {
    dateKey: string;
    type: ActivityType;
    title: string;
    durationMinutes: number;
    calories: number;
    notes: string;
  }
): Promise<ActivityLog> {
  const id = generateSafeId('log');
  const path = `users/${uid}/activityLogs/${id}`;

  const payload = {
    ownerId: uid,
    dateKey: input.dateKey,
    type: input.type,
    title: truncateString(input.title, LIMITS.activityTitleMaxLength) || 'Activity',
    durationMinutes: clampInt(input.durationMinutes, 0, 1440),
    calories: clampInt(input.calories, LIMITS.caloriesMin, LIMITS.caloriesMax),
    notes: truncateString(input.notes, LIMITS.activityNotesMaxLength),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'activityLogs', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: uid,
    dateKey: payload.dateKey,
    type: payload.type,
    title: payload.title,
    durationMinutes: payload.durationMinutes,
    calories: payload.calories,
    notes: payload.notes,
  };
}

export async function deleteActivityLog(uid: string, logId: string): Promise<void> {
  const path = `users/${uid}/activityLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'activityLogs', logId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Explicit One-Time Sample Week Seeding (<= 7 entries + habits)
// ------------------------------------------------------------------
export async function seedSampleWeek(
  uid: string,
  existingHabits: Habit[],
  existingEntryKeys: Set<string>,
  alreadySeeded: boolean
): Promise<void> {
  if (alreadySeeded) return;
  const path = `users/${uid}`;
  const batch = writeBatch(db);
  const today = getTodayKey();

  const habitIds = existingHabits.filter((h) => !h.archived).map((h) => h.id);
  if (habitIds.length === 0) {
    STARTER_HABITS.forEach((item, index) => {
      const id = generateSafeId('habit');
      habitIds.push(id);
      batch.set(doc(db, 'users', uid, 'habits', id), {
        ownerId: uid,
        title: item.title,
        category: item.category,
        targetNote: item.targetNote,
        archived: false,
        sortOrder: index,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  }

  const samples: Array<{
    offset: number;
    waterMl: number;
    sleepHours: number;
    sleepQuality: number;
    activeMinutes: number;
    steps: number;
    mood: MoodValue;
    energyLevel: number;
    notes: string;
    ratio: number;
  }> = [
    { offset: -6, waterMl: 2000, sleepHours: 7.2, sleepQuality: 3, activeMinutes: 30, steps: 6420, mood: 'steady', energyLevel: 3, notes: 'Short afternoon walk cleared my head.', ratio: 0.6 },
    { offset: -5, waterMl: 2500, sleepHours: 8.1, sleepQuality: 4, activeMinutes: 50, steps: 9120, mood: 'good', energyLevel: 4, notes: 'Slept deeply and hit water goal early.', ratio: 0.8 },
    { offset: -4, waterMl: 1750, sleepHours: 6.4, sleepQuality: 2, activeMinutes: 20, steps: 4980, mood: 'tired', energyLevel: 2, notes: 'Late evening; keeping tomorrow lighter.', ratio: 0.4 },
    { offset: -3, waterMl: 2750, sleepHours: 7.8, sleepQuality: 4, activeMinutes: 60, steps: 10840, mood: 'energized', energyLevel: 5, notes: 'Strength session and long outdoor loop.', ratio: 1.0 },
    { offset: -2, waterMl: 2250, sleepHours: 7.5, sleepQuality: 4, activeMinutes: 40, steps: 7850, mood: 'good', energyLevel: 4, notes: 'Consistent energy through the afternoon.', ratio: 0.8 },
    { offset: -1, waterMl: 2500, sleepHours: 8.0, sleepQuality: 5, activeMinutes: 45, steps: 8630, mood: 'energized', energyLevel: 4, notes: 'Great rest and calm evening routine.', ratio: 1.0 },
  ];

  for (const s of samples) {
    const key = addDays(today, s.offset);
    if (existingEntryKeys.has(key)) continue;
    const takeCount = Math.max(1, Math.round(habitIds.length * s.ratio));
    const completed = habitIds.slice(0, takeCount);
    batch.set(doc(db, 'users', uid, 'dailyEntries', key), {
      ownerId: uid,
      dateKey: key,
      waterMl: s.waterMl,
      sleepHours: s.sleepHours,
      sleepQuality: s.sleepQuality,
      activeMinutes: s.activeMinutes,
      steps: s.steps,
      mood: s.mood,
      energyLevel: s.energyLevel,
      notes: s.notes,
      completedHabitIds: sanitizeHabitIds(completed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', uid), {
    seededSample: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ------------------------------------------------------------------
// Export CSV (client-side)
// ------------------------------------------------------------------
export function exportEntriesToCsv(entries: DailyEntry[]): void {
  const sorted = [...entries].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const headers = [
    'Date',
    'Water (ml)',
    'Sleep (hours)',
    'Sleep Quality (1-5)',
    'Active Minutes',
    'Steps',
    'Mood',
    'Energy (1-5)',
    'Completed Habits',
    'Notes',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = sorted.map((e) =>
    [
      e.dateKey,
      e.waterMl,
      e.sleepHours,
      e.sleepQuality,
      e.activeMinutes,
      e.steps,
      e.mood,
      e.energyLevel,
      e.completedHabitIds.length,
      e.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `daywell-history-${getTodayKey()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------------
// Meals & Nutrition
// ------------------------------------------------------------------
export async function fetchMeals(uid: string): Promise<MealLog[]> {
  const path = `users/${uid}/meals`;
  try {
    const q = query(
      collection(db, 'users', uid, 'meals'),
      where('ownerId', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MealLog, 'id'>),
      }))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createMealLog(
  uid: string,
  input: {
    dateKey: string;
    mealType: MealType;
    name: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }
): Promise<MealLog> {
  const id = generateSafeId('meal');
  const path = `users/${uid}/meals/${id}`;
  const payload = {
    ownerId: uid,
    dateKey: input.dateKey,
    mealType: input.mealType,
    name: truncateString(input.name, LIMITS.mealNameMaxLength) || 'Meal',
    calories: clampInt(input.calories, 0, LIMITS.caloriesMax),
    proteinG: clampInt(input.proteinG, 0, LIMITS.proteinMax),
    carbsG: clampInt(input.carbsG, 0, LIMITS.carbsMax),
    fatG: clampInt(input.fatG, 0, LIMITS.fatMax),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'meals', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: uid,
    dateKey: payload.dateKey,
    mealType: payload.mealType,
    name: payload.name,
    calories: payload.calories,
    proteinG: payload.proteinG,
    carbsG: payload.carbsG,
    fatG: payload.fatG,
  };
}

export async function deleteMealLog(uid: string, mealId: string): Promise<void> {
  const path = `users/${uid}/meals/${mealId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'meals', mealId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Body Vitals
// ------------------------------------------------------------------
export async function fetchBodyVitals(uid: string): Promise<BodyVital[]> {
  const path = `users/${uid}/bodyVitals`;
  try {
    const q = query(
      collection(db, 'users', uid, 'bodyVitals'),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BodyVital, 'id'>),
      }))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBodyVital(
  uid: string,
  input: {
    dateKey: string;
    weightKg: number;
    restingHr: number;
    systolic: number;
    diastolic: number;
    notes: string;
  }
): Promise<BodyVital> {
  const id = generateSafeId('vital');
  const path = `users/${uid}/bodyVitals/${id}`;
  const payload = {
    ownerId: uid,
    dateKey: input.dateKey,
    weightKg: clampNumber(input.weightKg, 0, LIMITS.weightKgMax, 1),
    restingHr: clampInt(input.restingHr, 0, LIMITS.restingHrMax),
    systolic: clampInt(input.systolic, 0, LIMITS.systolicMax),
    diastolic: clampInt(input.diastolic, 0, LIMITS.diastolicMax),
    notes: truncateString(input.notes, LIMITS.vitalNotesMaxLength),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'bodyVitals', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: uid,
    dateKey: payload.dateKey,
    weightKg: payload.weightKg,
    restingHr: payload.restingHr,
    systolic: payload.systolic,
    diastolic: payload.diastolic,
    notes: payload.notes,
  };
}

export async function deleteBodyVital(uid: string, vitalId: string): Promise<void> {
  const path = `users/${uid}/bodyVitals/${vitalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bodyVitals', vitalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Workouts & Exercise Logger
// ------------------------------------------------------------------
export async function fetchWorkouts(uid: string): Promise<WorkoutLog[]> {
  const path = `users/${uid}/workouts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'workouts'),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<WorkoutLog, 'id'>),
      }))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWorkoutLog(
  uid: string,
  input: {
    dateKey: string;
    title: string;
    focus: WorkoutFocus;
    durationMinutes: number;
    exercises: string[];
    notes: string;
  }
): Promise<WorkoutLog> {
  const id = generateSafeId('workout');
  const path = `users/${uid}/workouts/${id}`;
  const validFocuses: WorkoutFocus[] = ['strength', 'cardio', 'mobility', 'posture', 'mixed'];
  const cleanFocus: WorkoutFocus = validFocuses.includes(input.focus) ? input.focus : 'strength';

  const payload = {
    ownerId: uid,
    dateKey: input.dateKey,
    title: truncateString(input.title, LIMITS.workoutTitleMaxLength) || 'Workout session',
    focus: cleanFocus,
    durationMinutes: clampInt(input.durationMinutes, 0, LIMITS.workoutDurationMax),
    exercises: sanitizeExercises(input.exercises),
    notes: truncateString(input.notes, LIMITS.workoutNotesMaxLength),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'workouts', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: uid,
    dateKey: payload.dateKey,
    title: payload.title,
    focus: payload.focus,
    durationMinutes: payload.durationMinutes,
    exercises: payload.exercises,
    notes: payload.notes,
  };
}

export async function deleteWorkoutLog(uid: string, workoutId: string): Promise<void> {
  const path = `users/${uid}/workouts/${workoutId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workouts', workoutId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Full JSON Backup Export (Daywell Plus)
// ------------------------------------------------------------------
export function exportFullBackupJson(data: {
  profile: UserProfile;
  habits: Habit[];
  entries: DailyEntry[];
  meals: MealLog[];
  vitals: BodyVital[];
  workouts: WorkoutLog[];
}): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Daywell',
    goals: {
      waterGoalMl: data.profile.waterGoalMl,
      sleepGoalHours: data.profile.sleepGoalHours,
      activeMinutesGoal: data.profile.activeMinutesGoal,
      stepsGoal: data.profile.stepsGoal,
      calorieGoal: data.profile.calorieGoal ?? DEFAULT_GOALS.calorieGoal,
      proteinGoalG: data.profile.proteinGoalG ?? DEFAULT_GOALS.proteinGoalG,
      weightGoalKg: data.profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg,
      heightCm: data.profile.heightCm ?? DEFAULT_GOALS.heightCm,
      waterUnit: data.profile.waterUnit,
      weightUnit: data.profile.weightUnit ?? DEFAULT_GOALS.weightUnit,
    },
    habits: data.habits.map(({ createdAt, updatedAt, ...rest }) => rest),
    dailyEntries: data.entries.map(({ createdAt, updatedAt, ...rest }) => rest),
    meals: data.meals.map(({ createdAt, updatedAt, ...rest }) => rest),
    bodyVitals: data.vitals.map(({ createdAt, updatedAt, ...rest }) => rest),
    workouts: data.workouts.map(({ createdAt, updatedAt, ...rest }) => rest),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `daywell-backup-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------------
// Delete all wellness records (keeps user profile)
// ------------------------------------------------------------------
export async function clearAllWellnessData(uid: string): Promise<void> {
  const batch = writeBatch(db);

  const [habitsSnap, entriesSnap, logsSnap, mealsSnap, vitalsSnap, workoutsSnap] =
    await Promise.all([
      getDocs(query(collection(db, 'users', uid, 'habits'), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, 'users', uid, 'dailyEntries'), where('ownerId', '==', uid), limit(150))),
      getDocs(query(collection(db, 'users', uid, 'activityLogs'), where('ownerId', '==', uid), limit(150))),
      getDocs(query(collection(db, 'users', uid, 'meals'), where('ownerId', '==', uid), limit(150))),
      getDocs(query(collection(db, 'users', uid, 'bodyVitals'), where('ownerId', '==', uid), limit(120))),
      getDocs(query(collection(db, 'users', uid, 'workouts'), where('ownerId', '==', uid), limit(120))),
    ]);

  habitsSnap.docs.forEach((d) => batch.delete(d.ref));
  entriesSnap.docs.forEach((d) => batch.delete(d.ref));
  logsSnap.docs.forEach((d) => batch.delete(d.ref));
  mealsSnap.docs.forEach((d) => batch.delete(d.ref));
  vitalsSnap.docs.forEach((d) => batch.delete(d.ref));
  workoutsSnap.docs.forEach((d) => batch.delete(d.ref));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function deleteUserProfileAndData(uid: string): Promise<void> {
  await clearAllWellnessData(uid);
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
