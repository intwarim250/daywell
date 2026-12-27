export interface ReminderSettings {
  hydrationEnabled: boolean;
  hydrationIntervalHours: number;
  bedtimeEnabled: boolean;
  bedtimeTime: string;
  browserNotifications: boolean;
  lastHydrationDismissMs: number;
  lastBedtimeDismissDate: string;
}

const STORAGE_KEY = 'daywell_reminders_v1';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  hydrationEnabled: false,
  hydrationIntervalHours: 2,
  bedtimeEnabled: false,
  bedtimeTime: '22:30',
  browserNotifications: false,
  lastHydrationDismissMs: 0,
  lastBedtimeDismissDate: '',
};

export function loadReminderSettings(): ReminderSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    const interval = Number(parsed.hydrationIntervalHours);
    return {
      hydrationEnabled: Boolean(parsed.hydrationEnabled),
      hydrationIntervalHours:
        Number.isFinite(interval) && interval >= 1 && interval <= 4 ? Math.round(interval) : 2,
      bedtimeEnabled: Boolean(parsed.bedtimeEnabled),
      bedtimeTime:
        typeof parsed.bedtimeTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.bedtimeTime)
          ? parsed.bedtimeTime
          : '22:30',
      browserNotifications: Boolean(parsed.browserNotifications),
      lastHydrationDismissMs:
        typeof parsed.lastHydrationDismissMs === 'number' ? parsed.lastHydrationDismissMs : 0,
      lastBedtimeDismissDate:
        typeof parsed.lastBedtimeDismissDate === 'string' ? parsed.lastBedtimeDismissDate : '',
    };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

export function saveReminderSettings(settings: ReminderSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function isHydrationReminderDue(settings: ReminderSettings, nowMs = Date.now()): boolean {
  if (!settings.hydrationEnabled) return false;
  const hour = new Date(nowMs).getHours();
  if (hour < 7 || hour >= 22) return false;
  const intervalMs = settings.hydrationIntervalHours * 60 * 60 * 1000;
  return nowMs - settings.lastHydrationDismissMs >= intervalMs;
}

export function isBedtimeReminderDue(
  settings: ReminderSettings,
  todayKey: string,
  now = new Date()
): boolean {
  if (!settings.bedtimeEnabled) return false;
  if (settings.lastBedtimeDismissDate === todayKey) return false;
  const [hStr, mStr] = settings.bedtimeTime.split(':');
  const targetMinutes = Number(hStr) * 60 + Number(mStr);
  if (!Number.isFinite(targetMinutes)) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  // Show reminder starting 30 minutes before bedtime through 2 hours after
  const diff = nowMinutes - targetMinutes;
  return diff >= -30 && diff <= 120;
}

export function triggerBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body });
  } catch {
    // Some browsers disallow Notification constructor in certain contexts
  }
}
