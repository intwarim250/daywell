import type { DailyEntry, WaterUnit } from '@/src/types/wellness';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

export function formatLongDate(dateKey: string, locale?: string): string {
  const dt = parseDateKey(dateKey);
  if (locale && locale !== 'en-US') {
    try {
      return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
      }).format(dt);
    } catch {
      // Fallback below
    }
  }
  return `${WEEKDAY_SHORT[dt.getDay()]}, ${MONTH_LONG[dt.getMonth()]} ${dt.getDate()}`;
}

export function formatShortDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return `${MONTH_SHORT[dt.getMonth()]} ${dt.getDate()}`;
}

export function formatWeekdayDay(dateKey: string, locale?: string): { weekday: string; dayNum: number } {
  const dt = parseDateKey(dateKey);
  if (locale && locale !== 'en-US') {
    try {
      const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })
        .format(dt)
        .replace(/\.$/, '');
      return { weekday, dayNum: dt.getDate() };
    } catch {
      // Fallback below
    }
  }
  return { weekday: WEEKDAY_SHORT[dt.getDay()], dayNum: dt.getDate() };
}

export function getRecentDateKeys(count: number, endDateKey: string = getTodayKey()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    keys.push(addDays(endDateKey, -i));
  }
  return keys;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function mlToOz(ml: number): number {
  return Math.round((ml / 29.5735) * 10) / 10;
}

export function ozToMl(oz: number): number {
  return Math.round(oz * 29.5735);
}

export function formatWater(ml: number, unit: WaterUnit): string {
  if (unit === 'oz') {
    return `${mlToOz(ml).toFixed(0)} oz`;
  }
  return `${Math.round(ml).toLocaleString()} ml`;
}

export function computeHabitStreak(
  habitId: string,
  entriesByDate: Record<string, DailyEntry>,
  referenceDateKey: string = getTodayKey()
): number {
  let streak = 0;
  let cursor = referenceDateKey;
  // If today isn't checked off yet, allow streak counting to start from yesterday.
  if (!entriesByDate[cursor]?.completedHabitIds?.includes(habitId)) {
    cursor = addDays(cursor, -1);
  }
  for (let i = 0; i < 60; i++) {
    const entry = entriesByDate[cursor];
    if (entry && entry.completedHabitIds.includes(habitId)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 10) / 10;
}

export function formatWeight(kg: number, unit: 'kg' | 'lb' = 'kg'): string {
  if (unit === 'lb') {
    return `${kgToLb(kg).toFixed(1)} lb`;
  }
  return `${kg.toFixed(1)} kg`;
}

export function formatElapsedClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function computeBmi(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export interface BmiCategoryInfo {
  label: string;
  range: string;
  color: string;
  softBg: string;
  textColor: string;
}

export function getBmiCategory(bmi: number): BmiCategoryInfo {
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      range: 'Below 18.5',
      color: '#0E7490',
      softBg: '#ECFEFF',
      textColor: '#155E75',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Healthy weight',
      range: '18.5 – 24.9',
      color: '#15803D',
      softBg: '#F0FDF4',
      textColor: '#166534',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      range: '25.0 – 29.9',
      color: '#B45309',
      softBg: '#FFFBEB',
      textColor: '#92400E',
    };
  }
  return {
    label: 'Obesity range',
    range: '30.0 and above',
    color: '#B91C1C',
    softBg: '#FEF2F2',
    textColor: '#991B1B',
  };
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / 2.54);
  return {
    feet: Math.floor(totalInches / 12),
    inches: totalInches % 12,
  };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54 * 10) / 10;
}


