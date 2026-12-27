import type { Timestamp } from 'firebase/firestore';

export type WaterUnit = 'ml' | 'oz';
export type WeightUnit = 'kg' | 'lb';
export type PlanTier = 'free' | 'plus';
export type BillingCycle = 'monthly' | 'annual';

export type HabitCategory =
  | 'hydration'
  | 'movement'
  | 'nutrition'
  | 'sleep'
  | 'mindfulness';

export type MoodValue = '' | 'low' | 'tired' | 'steady' | 'good' | 'energized';

export type ActivityType =
  | 'workout'
  | 'meal'
  | 'walk'
  | 'mindfulness'
  | 'other';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type WorkoutFocus = 'strength' | 'cardio' | 'mobility' | 'posture' | 'mixed';

export type AppView =
  | 'today'
  | 'habits'
  | 'workouts'
  | 'nutrition'
  | 'vitals'
  | 'timers'
  | 'trends'
  | 'coach'
  | 'goals'
  | 'plus';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  photoURL?: string;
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
  planTier?: PlanTier;
  billingCycle?: BillingCycle;
  seededSample: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface Habit {
  id: string;
  ownerId: string;
  title: string;
  category: HabitCategory;
  targetNote: string;
  archived: boolean;
  sortOrder: number;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface DailyEntry {
  ownerId: string;
  dateKey: string;
  waterMl: number;
  sleepHours: number;
  sleepQuality: number;
  activeMinutes: number;
  steps: number;
  mood: MoodValue;
  energyLevel: number;
  notes: string;
  completedHabitIds: string[];
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ActivityLog {
  id: string;
  ownerId: string;
  dateKey: string;
  type: ActivityType;
  title: string;
  durationMinutes: number;
  calories: number;
  notes: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface MealLog {
  id: string;
  ownerId: string;
  dateKey: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface BodyVital {
  id: string;
  ownerId: string;
  dateKey: string;
  weightKg: number;
  restingHr: number;
  systolic: number;
  diastolic: number;
  notes: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface WorkoutLog {
  id: string;
  ownerId: string;
  dateKey: string;
  title: string;
  focus: WorkoutFocus;
  durationMinutes: number;
  exercises: string[];
  notes: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export const DEFAULT_GOALS = {
  waterGoalMl: 2500,
  sleepGoalHours: 8,
  activeMinutesGoal: 45,
  stepsGoal: 8000,
  calorieGoal: 2000,
  proteinGoalG: 110,
  weightGoalKg: 70,
  heightCm: 170,
  waterUnit: 'ml' as WaterUnit,
  weightUnit: 'kg' as WeightUnit,
  planTier: 'free' as PlanTier,
  billingCycle: 'annual' as BillingCycle,
};

export const HABIT_CATEGORIES: { value: HabitCategory; label: string }[] = [
  { value: 'hydration', label: 'Hydration' },
  { value: 'movement', label: 'Movement' },
  { value: 'nutrition', label: 'Nutrition' },
  { value: 'sleep', label: 'Sleep' },
  { value: 'mindfulness', label: 'Mindfulness' },
];

export const MOOD_OPTIONS: { value: Exclude<MoodValue, ''>; label: string; score: number }[] = [
  { value: 'low', label: 'Low', score: 1 },
  { value: 'tired', label: 'Tired', score: 2 },
  { value: 'steady', label: 'Steady', score: 3 },
  { value: 'good', label: 'Good', score: 4 },
  { value: 'energized', label: 'Energized', score: 5 },
];

export const ACTIVITY_TYPES: { value: ActivityType; label: string }[] = [
  { value: 'workout', label: 'Workout' },
  { value: 'walk', label: 'Walk' },
  { value: 'meal', label: 'Meal' },
  { value: 'mindfulness', label: 'Mindfulness' },
  { value: 'other', label: 'Other' },
];

export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

export const WORKOUT_FOCUS_OPTIONS: { value: WorkoutFocus; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'posture', label: 'Posture' },
  { value: 'mixed', label: 'Mixed' },
];

export interface WorkoutTemplate {
  title: string;
  focus: WorkoutFocus;
  durationMinutes: number;
  exercises: Array<{ name: string; sets: string; reps: string; weight: string }>;
  notes: string;
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    title: 'Full-Body Strength',
    focus: 'strength',
    durationMinutes: 45,
    exercises: [
      { name: 'Goblet squat', sets: '3', reps: '10', weight: '20 kg' },
      { name: 'Dumbbell bench press', sets: '3', reps: '10', weight: '16 kg' },
      { name: 'Single-arm row', sets: '3', reps: '12', weight: '14 kg' },
      { name: 'Plank hold', sets: '3', reps: '45s', weight: 'BW' },
    ],
    notes: 'Controlled tempo with 60–90s rest.',
  },
  {
    title: 'Upper Body',
    focus: 'strength',
    durationMinutes: 40,
    exercises: [
      { name: 'Push-ups', sets: '3', reps: '12', weight: 'BW' },
      { name: 'Overhead shoulder press', sets: '3', reps: '10', weight: '12 kg' },
      { name: 'Lat pulldown', sets: '3', reps: '10', weight: '40 kg' },
      { name: 'Bicep curls', sets: '2', reps: '12', weight: '10 kg' },
    ],
    notes: 'Focus on full range of motion.',
  },
  {
    title: 'Core & Posture',
    focus: 'posture',
    durationMinutes: 20,
    exercises: [
      { name: 'Wall angels', sets: '3', reps: '10', weight: 'BW' },
      { name: 'Dead bugs', sets: '3', reps: '10', weight: 'BW' },
      { name: 'Glute bridges', sets: '3', reps: '12', weight: 'BW' },
      { name: 'Thoracic extension', sets: '2', reps: '60s', weight: 'BW' },
    ],
    notes: 'Gentle decompression and spinal alignment.',
  },
  {
    title: 'Outdoor Run',
    focus: 'cardio',
    durationMinutes: 30,
    exercises: [
      { name: 'Easy warm-up walk', sets: '1', reps: '5m', weight: 'BW' },
      { name: 'Steady zone-2 jog', sets: '1', reps: '20m', weight: 'BW' },
      { name: 'Cool-down walk & stretch', sets: '1', reps: '5m', weight: 'BW' },
    ],
    notes: 'Conversational breathing pace.',
  },
];

export const STARTER_HABITS: { title: string; category: HabitCategory; targetNote: string }[] = [
  { title: 'Drink water after waking', category: 'hydration', targetNote: '500 ml before coffee' },
  { title: 'Walk outdoors', category: 'movement', targetNote: '20 minutes in daylight' },
  { title: 'Eat a whole-food lunch', category: 'nutrition', targetNote: 'Vegetables and protein' },
  { title: 'Screens off before bed', category: 'sleep', targetNote: '45 minutes prior' },
  { title: 'Slow breathing pause', category: 'mindfulness', targetNote: '5 minutes quiet' },
];

export function createEmptyDailyEntry(ownerId: string, dateKey: string): DailyEntry {
  return {
    ownerId,
    dateKey,
    waterMl: 0,
    sleepHours: 0,
    sleepQuality: 0,
    activeMinutes: 0,
    steps: 0,
    mood: '',
    energyLevel: 0,
    notes: '',
    completedHabitIds: [],
  };
}
