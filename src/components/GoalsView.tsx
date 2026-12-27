import { type FormEvent, useEffect, useState } from 'react';
import { Bell, Download, FileJson, Globe, Monitor, Moon, Printer, ShieldCheck, Sun, Trash2, UserX } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import type { ThemeMode } from '@/src/hooks/useTheme';
import { kgToLb, lbToKg, mlToOz, ozToMl } from '@/src/lib/dates';
import { formatTemplate, LANGUAGE_OPTIONS } from '@/src/lib/i18n';
import type { ReminderSettings } from '@/src/lib/reminders';
import { LIMITS } from '@/src/lib/validation';
import {
  type DailyEntry,
  DEFAULT_GOALS,
  type UserProfile,
  type WaterUnit,
  type WeightUnit,
} from '@/src/types/wellness';

interface GoalsViewProps {
  profile: UserProfile;
  entries: DailyEntry[];
  onSaveGoals: (goals: {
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
  }) => Promise<void>;
  onExportCsv: () => void;
  onExportJson: () => void;
  onOpenPlus: () => void;
  onClearAllData: () => Promise<void>;
  onDeleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  onOpenPrivacy: () => void;
  reminders: ReminderSettings;
  onUpdateReminders: (next: ReminderSettings) => void;
  theme: ThemeMode;
  onChangeTheme: (next: ThemeMode) => void;
}

export function GoalsView({
  profile,
  entries,
  onSaveGoals,
  onExportCsv,
  onExportJson,
  onOpenPlus,
  onClearAllData,
  onDeleteAccount,
  onOpenPrivacy,
  reminders,
  onUpdateReminders,
  theme,
  onChangeTheme,
}: GoalsViewProps) {
  const { lang, setLang, t } = useI18n();
  const isPlus = profile.planTier === 'plus';
  const initialWeightUnit: WeightUnit = profile.weightUnit || DEFAULT_GOALS.weightUnit;
  const initialWeightKg = profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg;

  const [waterUnit, setWaterUnit] = useState<WaterUnit>(profile.waterUnit);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(initialWeightUnit);
  const [waterInput, setWaterInput] = useState(
    profile.waterUnit === 'oz'
      ? String(Math.round(mlToOz(profile.waterGoalMl)))
      : String(profile.waterGoalMl)
  );
  const [sleepInput, setSleepInput] = useState(String(profile.sleepGoalHours));
  const [activeInput, setActiveInput] = useState(String(profile.activeMinutesGoal));
  const [stepsInput, setStepsInput] = useState(String(profile.stepsGoal));
  const [calorieInput, setCalorieInput] = useState(String(profile.calorieGoal ?? DEFAULT_GOALS.calorieGoal));
  const [proteinInput, setProteinInput] = useState(String(profile.proteinGoalG ?? DEFAULT_GOALS.proteinGoalG));
  const [weightInput, setWeightInput] = useState(
    initialWeightUnit === 'lb' ? String(kgToLb(initialWeightKg)) : String(initialWeightKg)
  );
  const [heightInput, setHeightInput] = useState(String(profile.heightCm ?? DEFAULT_GOALS.heightCm));
  const [saving, setSaving] = useState(false);

  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);

  useEffect(() => {
    const wu: WeightUnit = profile.weightUnit || DEFAULT_GOALS.weightUnit;
    const wk = profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg;
    setWaterUnit(profile.waterUnit);
    setWeightUnit(wu);
    setWaterInput(
      profile.waterUnit === 'oz'
        ? String(Math.round(mlToOz(profile.waterGoalMl)))
        : String(profile.waterGoalMl)
    );
    setSleepInput(String(profile.sleepGoalHours));
    setActiveInput(String(profile.activeMinutesGoal));
    setStepsInput(String(profile.stepsGoal));
    setCalorieInput(String(profile.calorieGoal ?? DEFAULT_GOALS.calorieGoal));
    setProteinInput(String(profile.proteinGoalG ?? DEFAULT_GOALS.proteinGoalG));
    setWeightInput(wu === 'lb' ? String(kgToLb(wk)) : String(wk));
    setHeightInput(String(profile.heightCm ?? DEFAULT_GOALS.heightCm));
  }, [profile]);

  const handleWaterUnitChange = (nextUnit: WaterUnit) => {
    if (nextUnit === waterUnit) return;
    const numeric = parseFloat(waterInput) || 0;
    setWaterInput(nextUnit === 'oz' ? String(Math.round(mlToOz(numeric))) : String(Math.round(ozToMl(numeric))));
    setWaterUnit(nextUnit);
  };

  const handleWeightUnitChange = (nextUnit: WeightUnit) => {
    if (nextUnit === weightUnit) return;
    const numeric = parseFloat(weightInput) || 0;
    setWeightInput(nextUnit === 'lb' ? String(kgToLb(numeric)) : String(lbToKg(numeric)));
    setWeightUnit(nextUnit);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedWater = parseFloat(waterInput) || 2500;
      const waterGoalMl = waterUnit === 'oz' ? ozToMl(parsedWater) : parsedWater;
      const parsedWeight = parseFloat(weightInput) || 70;
      const weightGoalKg = weightUnit === 'lb' ? lbToKg(parsedWeight) : parsedWeight;

      await onSaveGoals({
        waterGoalMl,
        sleepGoalHours: parseFloat(sleepInput) || 8,
        activeMinutesGoal: parseInt(activeInput, 10) || 45,
        stepsGoal: parseInt(stepsInput, 10) || 8000,
        calorieGoal: parseInt(calorieInput, 10) || 2000,
        proteinGoalG: parseInt(proteinInput, 10) || 110,
        weightGoalKg,
        heightCm: parseFloat(heightInput) || 170,
        waterUnit,
        weightUnit,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await onClearAllData();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteAccountError(null);
    try {
      const result = await onDeleteAccount();
      if (!result.ok) {
        setDeleteAccountError(result.error || 'Could not delete your account right now.');
      }
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="text-xs font-medium text-[#65766F]">
          {t.goals.eyebrow}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
          {t.goals.title}
        </h1>
      </div>

      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8">
        <h2 className="text-base font-semibold text-[#14211D]">{t.goals.dailyTargetsTitle}</h2>
        <p className="mt-1 text-sm text-[#65766F]">
          {t.goals.dailyTargetsDesc}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs font-medium text-[#485953] mb-2">{t.goals.hydrationUnit}</p>
              <div className="inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
                <button
                  type="button"
                  onClick={() => handleWaterUnitChange('ml')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    waterUnit === 'ml' ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  ml
                </button>
                <button
                  type="button"
                  onClick={() => handleWaterUnitChange('oz')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    waterUnit === 'oz' ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  oz
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#485953] mb-2">{t.goals.weightUnit}</p>
              <div className="inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl">
                <button
                  type="button"
                  onClick={() => handleWeightUnitChange('kg')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    weightUnit === 'kg' ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => handleWeightUnitChange('lb')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    weightUnit === 'lb' ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  lb
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="goal-water" className="block text-xs font-medium text-[#485953] mb-1.5">
                {formatTemplate(t.goals.waterTarget, { unit: waterUnit })}
              </label>
              <input
                id="goal-water"
                type="number"
                required
                min={waterUnit === 'oz' ? 17 : LIMITS.waterGoalMin}
                max={waterUnit === 'oz' ? 270 : LIMITS.waterGoalMax}
                value={waterInput}
                onChange={(e) => setWaterInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-sleep" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.sleepTarget}
              </label>
              <input
                id="goal-sleep"
                type="number"
                step="0.5"
                required
                min={LIMITS.sleepGoalMin}
                max={LIMITS.sleepGoalMax}
                value={sleepInput}
                onChange={(e) => setSleepInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-active" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.activeTarget}
              </label>
              <input
                id="goal-active"
                type="number"
                required
                min={LIMITS.activeGoalMin}
                max={LIMITS.activeGoalMax}
                value={activeInput}
                onChange={(e) => setActiveInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-steps" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.stepsTarget}
              </label>
              <input
                id="goal-steps"
                type="number"
                required
                min={LIMITS.stepsGoalMin}
                max={LIMITS.stepsGoalMax}
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-calories" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.calorieTarget}
              </label>
              <input
                id="goal-calories"
                type="number"
                required
                min={LIMITS.calorieGoalMin}
                max={LIMITS.calorieGoalMax}
                value={calorieInput}
                onChange={(e) => setCalorieInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-protein" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.proteinTarget}
              </label>
              <input
                id="goal-protein"
                type="number"
                required
                min={LIMITS.proteinGoalMin}
                max={LIMITS.proteinGoalMax}
                value={proteinInput}
                onChange={(e) => setProteinInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-weight" className="block text-xs font-medium text-[#485953] mb-1.5">
                {formatTemplate(t.goals.weightTarget, { unit: weightUnit })}
              </label>
              <input
                id="goal-weight"
                type="number"
                step="0.5"
                required
                min={weightUnit === 'lb' ? 44 : LIMITS.weightGoalMin}
                max={weightUnit === 'lb' ? 660 : LIMITS.weightGoalMax}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div>
              <label htmlFor="goal-height" className="block text-xs font-medium text-[#485953] mb-1.5">
                {t.goals.heightTarget}
              </label>
              <input
                id="goal-height"
                type="number"
                step="0.5"
                required
                min={LIMITS.heightCmMin}
                max={LIMITS.heightCmMax}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {saving ? t.goals.savingTargets : t.goals.saveTargets}
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#14211D]">{t.common.appearance}</h2>
          <p className="mt-1 text-sm text-[#65766F]">
            {t.goals.appearanceDesc}
          </p>
        </div>

        <div
          role="group"
          aria-label={t.common.appearance}
          className="inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl self-start sm:self-auto shrink-0"
        >
          {(
            [
              { value: 'light', label: t.common.light, icon: Sun },
              { value: 'dark', label: t.common.dark, icon: Moon },
              { value: 'system', label: t.common.system, icon: Monitor },
            ] as const
          ).map(({ value, label, icon: Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeTheme(value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-[#176B5B] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">{t.common.language}</h2>
            <p className="mt-1 text-sm text-[#65766F]">
              {t.goals.languageDesc}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label={t.common.language}
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFF3F1] rounded-xl w-fit max-w-full"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = lang === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                aria-pressed={active}
                onClick={() => setLang(opt.code)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-white text-[#14211D]' : 'text-[#485953] hover:text-[#14211D]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-[#176B5B] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">{t.goals.remindersTitle}</h2>
            <p className="mt-1 text-sm text-[#65766F]">
              {t.goals.remindersDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="p-4 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-medium text-[#14211D]">{t.goals.hydrationNudge}</span>
              <input
                type="checkbox"
                checked={reminders.hydrationEnabled}
                onChange={(e) =>
                  onUpdateReminders({
                    ...reminders,
                    hydrationEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#176B5B] cursor-pointer"
              />
            </label>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="rem-interval" className="text-xs text-[#485953]">
                {t.goals.interval}
              </label>
              <select
                id="rem-interval"
                value={reminders.hydrationIntervalHours}
                onChange={(e) =>
                  onUpdateReminders({
                    ...reminders,
                    hydrationIntervalHours: Number(e.target.value),
                  })
                }
                className="px-2.5 py-1.5 text-xs bg-white border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              >
                <option value={1}>{formatTemplate(t.goals.everyHours, { n: 1 })}</option>
                <option value={2}>{formatTemplate(t.goals.everyHours, { n: 2 })}</option>
                <option value={3}>{formatTemplate(t.goals.everyHours, { n: 3 })}</option>
                <option value={4}>{formatTemplate(t.goals.everyHours, { n: 4 })}</option>
              </select>
            </div>
            <p className="text-[11px] text-[#65766F]">{t.goals.activeHoursHint}</p>
          </div>

          <div className="p-4 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-medium text-[#14211D]">{t.goals.bedtimeWindDown}</span>
              <input
                type="checkbox"
                checked={reminders.bedtimeEnabled}
                onChange={(e) =>
                  onUpdateReminders({
                    ...reminders,
                    bedtimeEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#176B5B] cursor-pointer"
              />
            </label>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="rem-bedtime" className="text-xs text-[#485953]">
                {t.goals.targetBedtime}
              </label>
              <input
                id="rem-bedtime"
                type="time"
                value={reminders.bedtimeTime}
                onChange={(e) =>
                  onUpdateReminders({
                    ...reminders,
                    bedtimeTime: e.target.value || '22:30',
                  })
                }
                className="px-2.5 py-1.5 text-xs font-mono bg-white border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>
            <p className="text-[11px] text-[#65766F]">{t.goals.bedtimeHint}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#485953]">
            {t.goals.browserAlertsDesc}
          </p>
          <button
            type="button"
            onClick={async () => {
              if (!('Notification' in window)) return;
              if (!reminders.browserNotifications) {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                  onUpdateReminders({ ...reminders, browserNotifications: true });
                }
              } else {
                onUpdateReminders({ ...reminders, browserNotifications: false });
              }
            }}
            className="self-start sm:self-auto px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] whitespace-nowrap cursor-pointer"
          >
            {typeof window !== 'undefined' && !('Notification' in window)
              ? t.goals.notSupported
              : reminders.browserNotifications
                ? t.goals.disableBrowserAlerts
                : t.goals.enableBrowserAlerts}
          </button>
        </div>
      </section>

      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DFE6E2]">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">{t.goals.exportTitle}</h2>
            <p className="mt-1 text-sm text-[#65766F] tabular-nums">
              {formatTemplate(t.goals.exportDesc, { count: entries.length })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] disabled:opacity-45 border border-[#DFE6E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => (isPlus ? onExportJson() : onOpenPlus())}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>{isPlus ? t.goals.jsonBackup : t.goals.jsonPlus}</span>
            </button>

            <button
              type="button"
              onClick={() => (isPlus ? window.print() : onOpenPlus())}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isPlus ? t.goals.print : t.goals.printPlus}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">{t.goals.clearTitle}</h2>
            <p className="mt-1 text-sm text-[#65766F]">
              {t.goals.clearDesc}
            </p>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.goals.clearData}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={clearing}
                onClick={handleClear}
                className="px-4 py-2 text-sm font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {clearing ? t.goals.clearing : t.goals.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1] rounded-lg transition-colors cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>

        <div className="pt-6 border-t border-[#DFE6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#176B5B] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-[#14211D]">{t.goals.privacyTitle}</h2>
              <p className="mt-1 text-sm text-[#65766F]">
                {t.goals.privacyDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="self-start sm:self-auto px-4 py-2 text-xs font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg whitespace-nowrap cursor-pointer"
          >
            {t.goals.viewPrivacy}
          </button>
        </div>

        <div className="pt-6 border-t border-[#DFE6E2] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#14211D]">{t.goals.deleteAccountTitle}</h2>
              <p className="mt-1 text-sm text-[#65766F]">
                {t.goals.deleteAccountDesc}
              </p>
            </div>

            {!confirmDeleteAccount ? (
              <button
                type="button"
                onClick={() => {
                  setDeleteAccountError(null);
                  setConfirmDeleteAccount(true);
                }}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <UserX className="w-4 h-4" />
                <span>{t.goals.deleteAccountBtn}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {deletingAccount ? t.goals.deleting : t.goals.confirmAccountDelete}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteAccount(false);
                    setDeleteAccountError(null);
                  }}
                  className="px-3 py-2 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1] rounded-lg transition-colors cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            )}
          </div>

          {deleteAccountError && (
            <p
              role="alert"
              className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs rounded-xl"
            >
              {deleteAccountError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
