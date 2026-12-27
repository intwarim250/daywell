/**
 * Validation & sanitization constants synced verbatim with firebase-blueprint.json
 * and firestore.rules.
 */

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const VALID_DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const LIMITS = {
  idMaxLength: 128,
  displayNameMaxLength: 100,
  emailMaxLength: 254,
  photoURLMaxLength: 500,
  habitTitleMaxLength: 80,
  habitTargetNoteMaxLength: 120,
  habitSortOrderMax: 10000,
  dailyNotesMaxLength: 1000,
  completedHabitsMaxCount: 50,
  activityTitleMaxLength: 120,
  activityNotesMaxLength: 300,
  waterGoalMin: 500,
  waterGoalMax: 8000,
  waterMlMin: 0,
  waterMlMax: 15000,
  sleepGoalMin: 3,
  sleepGoalMax: 14,
  sleepHoursMin: 0,
  sleepHoursMax: 24,
  activeGoalMin: 5,
  activeGoalMax: 360,
  activeMinutesMin: 0,
  activeMinutesMax: 1440,
  stepsGoalMin: 1000,
  stepsGoalMax: 50000,
  stepsMin: 0,
  stepsMax: 200000,
  caloriesMin: 0,
  caloriesMax: 10000,
  calorieGoalMin: 800,
  calorieGoalMax: 8000,
  proteinGoalMin: 20,
  proteinGoalMax: 400,
  weightGoalMin: 20,
  weightGoalMax: 300,
  heightCmMin: 80,
  heightCmMax: 250,
  mealNameMaxLength: 120,
  proteinMax: 500,
  carbsMax: 1000,
  fatMax: 500,
  weightKgMax: 400,
  restingHrMax: 240,
  systolicMax: 300,
  diastolicMax: 200,
  vitalNotesMaxLength: 240,
  workoutTitleMaxLength: 100,
  workoutDurationMax: 600,
  workoutExercisesMaxCount: 25,
  workoutExerciseMaxLength: 160,
  workoutNotesMaxLength: 300,
} as const;

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function clampNumber(value: number, min: number, max: number, decimals = 1): number {
  if (!Number.isFinite(value)) return min;
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Math.min(max, Math.max(min, rounded));
}

export function truncateString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= LIMITS.idMaxLength && VALID_ID_REGEX.test(id);
}

export function isValidDateKey(dateKey: string): boolean {
  return dateKey.length === 10 && VALID_DATE_KEY_REGEX.test(dateKey);
}

export function sanitizeHabitIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids.filter((id) => isValidId(id))));
  return unique.slice(0, LIMITS.completedHabitsMaxCount);
}

export function sanitizeExercises(items: string[]): string[] {
  return items
    .map((item) => item.trim().slice(0, LIMITS.workoutExerciseMaxLength))
    .filter((item) => item.length >= 1)
    .slice(0, LIMITS.workoutExercisesMaxCount);
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'item';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${cleanPrefix}_${rand}`.slice(0, LIMITS.idMaxLength);
}
