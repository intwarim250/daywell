import { type FormEvent, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  cmToFeetInches,
  computeBmi,
  feetInchesToCm,
  formatShortDate,
  formatWeight,
  getBmiCategory,
  getTodayKey,
  kgToLb,
  lbToKg,
} from '@/src/lib/dates';
import { LIMITS } from '@/src/lib/validation';
import { type BodyVital, DEFAULT_GOALS, type UserProfile } from '@/src/types/wellness';

interface VitalsViewProps {
  profile: UserProfile;
  vitals: BodyVital[];
  onAddVital: (input: {
    dateKey: string;
    weightKg: number;
    restingHr: number;
    systolic: number;
    diastolic: number;
    notes: string;
  }) => Promise<void>;
  onDeleteVital: (vitalId: string) => Promise<void>;
  onSaveHeight: (heightCm: number) => Promise<void>;
  onApplyNutritionGoals: (calorieGoal: number, proteinGoalG: number) => Promise<void>;
  onAddPostureHabit: () => Promise<void>;
  onOpenPlus: () => void;
}

export function VitalsView({
  profile,
  vitals,
  onAddVital,
  onDeleteVital,
  onSaveHeight,
  onApplyNutritionGoals,
  onAddPostureHabit,
  onOpenPlus,
}: VitalsViewProps) {
  const { t } = useI18n();
  const unit = profile.weightUnit || DEFAULT_GOALS.weightUnit;
  const isPlus = profile.planTier === 'plus';
  const savedHeightCm = profile.heightCm ?? DEFAULT_GOALS.heightCm;

  const latestWeight = vitals.find((v) => v.weightKg > 0);
  const latestHr = vitals.find((v) => v.restingHr > 0);
  const latestBp = vitals.find((v) => v.systolic > 0 && v.diastolic > 0);

  // Vitals form state
  const [dateKey, setDateKey] = useState(getTodayKey());
  const [weightInput, setWeightInput] = useState('');
  const [restingHrInput, setRestingHrInput] = useState('');
  const [systolicInput, setSystolicInput] = useState('');
  const [diastolicInput, setDiastolicInput] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Interactive BMI Calculator state
  const [bmiHeightCm, setBmiHeightCm] = useState(String(savedHeightCm));
  const [bmiFeet, setBmiFeet] = useState(String(cmToFeetInches(savedHeightCm).feet));
  const [bmiInches, setBmiInches] = useState(String(cmToFeetInches(savedHeightCm).inches));
  const [bmiWeightInput, setBmiWeightInput] = useState(
    latestWeight
      ? String(unit === 'lb' ? kgToLb(latestWeight.weightKg) : latestWeight.weightKg)
      : String(unit === 'lb' ? kgToLb(profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg) : (profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg))
  );
  const [savingHeight, setSavingHeight] = useState(false);

  type GuideMode = 'lose' | 'maintain' | 'gain' | 'height';
  const goalWeightKg = profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg;
  const latestKgForGuide = latestWeight?.weightKg ?? goalWeightKg;
  const initialMode: GuideMode =
    latestKgForGuide > goalWeightKg + 1
      ? 'lose'
      : latestKgForGuide < goalWeightKg - 1
        ? 'gain'
        : 'maintain';
  const [guideMode, setGuideMode] = useState<GuideMode>(initialMode);
  const [applyingPlan, setApplyingPlan] = useState(false);
  const [addingHabit, setAddingHabit] = useState(false);

  // Rough maintenance estimate (~29 kcal/kg/day for lightly active adult)
  const baseCalories = Math.max(1200, Math.round((latestKgForGuide * 29) / 50) * 50);
  const suggestedCalories =
    guideMode === 'lose'
      ? Math.max(1200, baseCalories - 400)
      : guideMode === 'gain'
        ? Math.min(5000, baseCalories + 350)
        : baseCalories;
  const suggestedProteinG = Math.max(
    50,
    Math.min(
      260,
      Math.round(
        latestKgForGuide * (guideMode === 'lose' ? 1.8 : guideMode === 'gain' ? 1.7 : 1.5)
      )
    )
  );
  const weightDiffKg = Math.round((latestKgForGuide - goalWeightKg) * 10) / 10;
  const absDiffKg = Math.abs(weightDiffKg);
  const estWeeks = absDiffKg > 0.2 ? Math.ceil(absDiffKg / 0.4) : 0;

  const handleApplyTargets = async () => {
    setApplyingPlan(true);
    try {
      await onApplyNutritionGoals(suggestedCalories, suggestedProteinG);
    } finally {
      setApplyingPlan(false);
    }
  };

  const handleAddPosture = async () => {
    setAddingHabit(true);
    try {
      await onAddPostureHabit();
    } finally {
      setAddingHabit(false);
    }
  };

  useEffect(() => {
    setBmiHeightCm(String(savedHeightCm));
    const fi = cmToFeetInches(savedHeightCm);
    setBmiFeet(String(fi.feet));
    setBmiInches(String(fi.inches));
  }, [savedHeightCm]);

  useEffect(() => {
    if (latestWeight) {
      setBmiWeightInput(
        String(unit === 'lb' ? kgToLb(latestWeight.weightKg) : latestWeight.weightKg)
      );
    }
  }, [latestWeight?.id, latestWeight?.weightKg, unit]);

  const effectiveHeightCm =
    unit === 'lb'
      ? feetInchesToCm(parseFloat(bmiFeet) || 0, parseFloat(bmiInches) || 0)
      : parseFloat(bmiHeightCm) || 0;

  const effectiveWeightKg =
    unit === 'lb'
      ? lbToKg(parseFloat(bmiWeightInput) || 0)
      : parseFloat(bmiWeightInput) || 0;

  const currentBmi = computeBmi(effectiveWeightKg, effectiveHeightCm);
  const bmiInfo = currentBmi > 0 ? getBmiCategory(currentBmi) : null;
  const savedBmi = latestWeight && savedHeightCm > 0 ? computeBmi(latestWeight.weightKg, savedHeightCm) : 0;

  // Healthy weight range (BMI 18.5 - 24.9) for entered height
  const heightM = effectiveHeightCm / 100;
  const minHealthyKg = heightM > 0 ? Math.round(18.5 * heightM * heightM * 10) / 10 : 0;
  const maxHealthyKg = heightM > 0 ? Math.round(24.9 * heightM * heightM * 10) / 10 : 0;

  // Position marker on 14..38 BMI visual scale
  const markerPct = currentBmi > 0 ? Math.min(98, Math.max(2, ((currentBmi - 14) / (38 - 14)) * 100)) : 50;

  const handleSaveHeightClick = async () => {
    if (effectiveHeightCm < LIMITS.heightCmMin || effectiveHeightCm > LIMITS.heightCmMax) return;
    setSavingHeight(true);
    try {
      await onSaveHeight(effectiveHeightCm);
    } finally {
      setSavingHeight(false);
    }
  };

  const chartData = [...vitals]
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map((v) => ({
      dateKey: v.dateKey,
      label: formatShortDate(v.dateKey),
      weight: v.weightKg > 0 ? (unit === 'lb' ? kgToLb(v.weightKg) : v.weightKg) : null,
      restingHr: v.restingHr > 0 ? v.restingHr : null,
    }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const rawWeight = parseFloat(weightInput) || 0;
    const hr = parseInt(restingHrInput, 10) || 0;
    const sys = parseInt(systolicInput, 10) || 0;
    const dia = parseInt(diastolicInput, 10) || 0;

    if (rawWeight <= 0 && hr <= 0 && sys <= 0) return;

    setSaving(true);
    try {
      const weightKg = rawWeight > 0 ? (unit === 'lb' ? lbToKg(rawWeight) : rawWeight) : 0;
      await onAddVital({
        dateKey,
        weightKg,
        restingHr: hr,
        systolic: sys,
        diastolic: dia,
        notes: notes.trim(),
      });
      setWeightInput('');
      setRestingHrInput('');
      setSystolicInput('');
      setDiastolicInput('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[#65766F] tabular-nums">
          {vitals.length} {vitals.length === 1 ? 'measurement' : 'measurements'} saved
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
          {t.views.vitalsTitle}
        </h1>
      </div>

      {/* Latest Vitals Strip (including automatic BMI) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Latest weight</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {latestWeight ? formatWeight(latestWeight.weightKg, unit) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            Goal {formatWeight(profile.weightGoalKg ?? DEFAULT_GOALS.weightGoalKg, unit)}
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">BMI</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {savedBmi > 0 ? savedBmi.toFixed(1) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            {savedBmi > 0 ? getBmiCategory(savedBmi).label : 'Log weight & height'}
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Resting heart rate</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {latestHr ? `${latestHr.restingHr} bpm` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            {latestHr ? `Logged ${latestHr.dateKey}` : 'No reading yet'}
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Blood pressure</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            {latestBp ? `mmHg · ${latestBp.dateKey}` : 'Optional check-in'}
          </p>
        </div>
      </section>

      {/* Interactive BMI Calculator */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#14211D]">BMI calculator</h2>
              <p className="mt-0.5 text-xs text-[#65766F]">
                Save your height once so BMI updates automatically with every weigh-in.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {unit === 'lb' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="bmi-ft" className="block text-xs font-medium text-[#485953] mb-1">
                      Height (ft)
                    </label>
                    <input
                      id="bmi-ft"
                      type="number"
                      min="2"
                      max="8"
                      value={bmiFeet}
                      onChange={(e) => setBmiFeet(e.target.value)}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                  </div>
                  <div>
                    <label htmlFor="bmi-in" className="block text-xs font-medium text-[#485953] mb-1">
                      (in)
                    </label>
                    <input
                      id="bmi-in"
                      type="number"
                      min="0"
                      max="11"
                      value={bmiInches}
                      onChange={(e) => setBmiInches(e.target.value)}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="bmi-cm" className="block text-xs font-medium text-[#485953] mb-1">
                    Height (cm)
                  </label>
                  <input
                    id="bmi-cm"
                    type="number"
                    min={LIMITS.heightCmMin}
                    max={LIMITS.heightCmMax}
                    value={bmiHeightCm}
                    onChange={(e) => setBmiHeightCm(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                  />
                </div>
              )}

              <div>
                <label htmlFor="bmi-weight" className="block text-xs font-medium text-[#485953] mb-1">
                  Weight ({unit})
                </label>
                <input
                  id="bmi-weight"
                  type="number"
                  step="0.1"
                  min="1"
                  max={unit === 'lb' ? 880 : LIMITS.weightKgMax}
                  value={bmiWeightInput}
                  onChange={(e) => setBmiWeightInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={
                savingHeight ||
                effectiveHeightCm < LIMITS.heightCmMin ||
                effectiveHeightCm > LIMITS.heightCmMax ||
                Math.abs(effectiveHeightCm - savedHeightCm) < 0.2
              }
              onClick={handleSaveHeightClick}
              className="px-4 py-2 text-xs font-medium bg-[#EFF3F1] hover:bg-[#E2EBE7] disabled:opacity-45 text-[#14211D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {savingHeight
                ? 'Saving height...'
                : Math.abs(effectiveHeightCm - savedHeightCm) < 0.2
                  ? 'Height saved to profile'
                  : 'Save height to profile'}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {currentBmi > 0 && bmiInfo ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-mono font-semibold text-[#14211D] tabular-nums">
                      {currentBmi.toFixed(1)}
                    </span>
                    <span
                      className="text-sm font-medium"
                      style={{ color: bmiInfo.textColor }}
                    >
                      {bmiInfo.label} · {bmiInfo.range}
                    </span>
                  </div>
                  <span className="text-xs text-[#65766F] tabular-nums">
                    Healthy range: {formatWeight(minHealthyKg, unit)} – {formatWeight(maxHealthyKg, unit)}
                  </span>
                </div>

                {/* Accessible segmented BMI range bar with explicit labels */}
                <div>
                  <div className="relative h-3 rounded-full overflow-hidden flex">
                    <div className="h-full bg-[#0E7490]/35" style={{ width: '18.75%' }} />
                    <div className="h-full bg-[#15803D]/45" style={{ width: '27.08%' }} />
                    <div className="h-full bg-[#B45309]/40" style={{ width: '20.83%' }} />
                    <div className="h-full bg-[#B91C1C]/40" style={{ width: '33.34%' }} />
                    <div
                      className="absolute top-0 bottom-0 w-1 bg-[#14211D] -translate-x-1/2 rounded-full transition-all duration-200"
                      style={{ left: `${markerPct}%` }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[#65766F] tabular-nums">
                    <span>Underweight (&lt;18.5)</span>
                    <span>Healthy (18.5–24.9)</span>
                    <span>Overweight (25–29.9)</span>
                    <span>30+</span>
                  </div>
                </div>

                <p className="text-xs text-[#65766F] leading-relaxed">
                  BMI is a general screening ratio based on height and weight. It does not distinguish muscle mass from body fat—consult a clinician for personalized guidance.
                </p>
              </>
            ) : (
              <p className="text-sm text-[#65766F]">
                Enter a valid height and weight to calculate your BMI and healthy weight range.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Weight, Posture & Height Improvement Guide */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">
              Height & weight improvement guide
            </h2>
            <p className="mt-0.5 text-xs text-[#65766F]">
              Practical targets based on your saved weight ({formatWeight(latestKgForGuide, unit)}) and goal ({formatWeight(goalWeightKg, unit)}).
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl self-start md:self-auto">
            {(
              [
                { id: 'lose', label: 'Lose weight' },
                { id: 'maintain', label: 'Maintain' },
                { id: 'gain', label: 'Gain weight' },
                { id: 'height', label: 'Posture & height' },
              ] as const
            ).map((tab) => {
              const active = guideMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGuideMode(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#14211D]'
                      : 'text-[#485953] hover:text-[#14211D]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {guideMode === 'height' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[#DFE6E2]">
            <div className="lg:col-span-6 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#14211D]">
                If you are still growing (teens)
              </h3>
              <ul className="space-y-2 text-sm text-[#485953] leading-relaxed">
                <li>Sleep 8–10 hours nightly—growth hormone peaks during deep sleep.</li>
                <li>Include protein, calcium, zinc, and vitamin D in daily meals (eggs, dairy, fish, beans, leafy greens).</li>
                <li>Stay active with jumping, running, swimming, or resistance training most days of the week.</li>
              </ul>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#14211D]">
                If you are an adult (posture &amp; full height)
              </h3>
              <p className="text-xs text-[#65766F] leading-relaxed">
                Bone height stops increasing once growth plates close. Daily mobility and posture work decompress slouching so you stand at your full natural height.
              </p>
              <ul className="space-y-2 text-sm text-[#485953] leading-relaxed">
                <li>10 minutes daily: wall angels, chin tucks, thoracic extensions, and hip flexor stretches.</li>
                <li>Strengthen upper back and core (rows, planks, face pulls) to support neutral spine alignment.</li>
                <li>Keep screens at eye level and take short stand-up breaks every 45–60 minutes.</li>
              </ul>
              <button
                type="button"
                disabled={addingHabit}
                onClick={handleAddPosture}
                className="mt-2 px-4 py-2 text-xs font-medium bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {addingHabit ? 'Adding habit...' : 'Add daily posture habit'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[#DFE6E2] items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#F6F8F7] border border-[#DFE6E2]">
                  <p className="text-xs text-[#65766F]">Suggested calories</p>
                  <p className="mt-1 text-xl font-mono font-semibold text-[#14211D] tabular-nums">
                    {suggestedCalories.toLocaleString()} kcal
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F6F8F7] border border-[#DFE6E2]">
                  <p className="text-xs text-[#65766F]">Suggested protein</p>
                  <p className="mt-1 text-xl font-mono font-semibold text-[#14211D] tabular-nums">
                    {suggestedProteinG} g
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#65766F] leading-relaxed tabular-nums">
                {absDiffKg > 0.2
                  ? `${formatWeight(absDiffKg, unit)} ${weightDiffKg > 0 ? 'above' : 'below'} your goal weight. At a steady ~0.4 kg/week pace, that is roughly ${estWeeks} ${estWeeks === 1 ? 'week' : 'weeks'}.`
                  : 'You are right near your goal weight. Focus on consistent protein, sleep, and strength.'}
                {' '}Estimates use ~29 kcal/kg/day as a starting point—adjust based on your actual trend over 2–3 weeks.
              </p>

              <button
                type="button"
                disabled={applyingPlan}
                onClick={handleApplyTargets}
                className="px-4 py-2 text-xs font-medium bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {applyingPlan ? 'Updating targets...' : 'Apply to Nutrition goals'}
              </button>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#14211D]">
                {guideMode === 'lose'
                  ? 'Sustainable fat-loss habits'
                  : guideMode === 'gain'
                    ? 'Healthy weight-gain habits'
                    : 'Weight-maintenance habits'}
              </h3>
              <ul className="space-y-2 text-sm text-[#485953] leading-relaxed">
                {guideMode === 'lose' && (
                  <>
                    <li>Anchor each meal with lean protein and vegetables to stay satisfied in a gentle deficit.</li>
                    <li>Walk 7,000–10,000 steps daily and include 2–3 strength sessions per week to preserve muscle.</li>
                    <li>Drink a glass of water before meals and protect 7.5–8.5 hours of sleep to manage appetite hormones.</li>
                  </>
                )}
                {guideMode === 'gain' && (
                  <>
                    <li>Add one calorie-dense snack daily (oats, peanut butter, yogurt, nuts, or smoothies).</li>
                    <li>Pair a small calorie surplus with progressive strength training 3–4 days per week.</li>
                    <li>Spread protein evenly across breakfast, lunch, dinner, and a snack rather than skipping meals.</li>
                  </>
                )}
                {guideMode === 'maintain' && (
                  <>
                    <li>Keep meal timing regular and weigh in once or twice a week at the same time of day.</li>
                    <li>Maintain steady active minutes and hit your hydration target to support consistent energy.</li>
                    <li>Re-check your BMI and resting heart rate trends monthly to spot gradual shifts early.</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Measurement Form */}
        <section className="lg:col-span-4 bg-white border border-[#DFE6E2] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#14211D]">Log measurement</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="vital-date" className="block text-xs font-medium text-[#485953] mb-1">
                Date
              </label>
              <input
                id="vital-date"
                type="date"
                max={getTodayKey()}
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vital-weight" className="block text-xs font-medium text-[#485953] mb-1">
                  Weight ({unit})
                </label>
                <input
                  id="vital-weight"
                  type="number"
                  step="0.1"
                  min="0"
                  max={unit === 'lb' ? 880 : LIMITS.weightKgMax}
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder={unit === 'lb' ? '154.0' : '70.0'}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>

              <div>
                <label htmlFor="vital-hr" className="block text-xs font-medium text-[#485953] mb-1">
                  Resting HR (bpm)
                </label>
                <input
                  id="vital-hr"
                  type="number"
                  min="0"
                  max={LIMITS.restingHrMax}
                  value={restingHrInput}
                  onChange={(e) => setRestingHrInput(e.target.value)}
                  placeholder="62"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vital-sys" className="block text-xs font-medium text-[#485953] mb-1">
                  Systolic (mmHg)
                </label>
                <input
                  id="vital-sys"
                  type="number"
                  min="0"
                  max={LIMITS.systolicMax}
                  value={systolicInput}
                  onChange={(e) => setSystolicInput(e.target.value)}
                  placeholder="118"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>

              <div>
                <label htmlFor="vital-dia" className="block text-xs font-medium text-[#485953] mb-1">
                  Diastolic (mmHg)
                </label>
                <input
                  id="vital-dia"
                  type="number"
                  min="0"
                  max={LIMITS.diastolicMax}
                  value={diastolicInput}
                  onChange={(e) => setDiastolicInput(e.target.value)}
                  placeholder="76"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vital-notes" className="block text-xs font-medium text-[#485953] mb-1">
                Note (optional)
              </label>
              <input
                id="vital-notes"
                type="text"
                maxLength={LIMITS.vitalNotesMaxLength}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Morning weigh-in"
                className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save measurement'}
            </button>
          </form>
        </section>

        {/* Trend Charts (Plus feature) */}
        <section className="lg:col-span-8 space-y-6">
          {!isPlus ? (
            <div className="bg-white border border-[#DFE6E2] rounded-2xl p-8">
              <p className="text-xs font-medium text-[#65766F]">Daywell Plus feature</p>
              <h2 className="mt-1 text-lg font-semibold text-[#14211D]">
                Weight & resting heart rate charts
              </h2>
              <p className="mt-2 text-sm text-[#485953] leading-relaxed max-w-xl">
                Track multi-week weight and cardiovascular trends with clean interactive line charts. BMI and measurements stay free anytime.
              </p>
              <button
                type="button"
                onClick={onOpenPlus}
                className="mt-5 px-4 py-2 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Explore Daywell Plus
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
                <h2 className="text-base font-semibold text-[#14211D]">Weight trend ({unit})</h2>
                {chartData.filter((d) => d.weight !== null).length < 2 ? (
                  <p className="py-10 text-sm text-[#65766F]">
                    Log at least two weight entries to display the trend line.
                  </p>
                ) : (
                  <div className="mt-4 h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                        <XAxis dataKey="label" tick={{ fill: '#65766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis domain={['auto', 'auto']} tick={{ fill: '#65766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #DFE6E2', fontSize: 12 }} />
                        <Line type="monotone" dataKey="weight" name={`Weight (${unit})`} stroke="#176B5B" strokeWidth={2} connectNulls />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#DFE6E2] rounded-2xl p-6">
                <h2 className="text-base font-semibold text-[#14211D]">Resting heart rate (bpm)</h2>
                {chartData.filter((d) => d.restingHr !== null).length < 2 ? (
                  <p className="py-10 text-sm text-[#65766F]">
                    Log at least two heart rate readings to display the trend line.
                  </p>
                ) : (
                  <div className="mt-4 h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFF3F1" vertical={false} />
                        <XAxis dataKey="label" tick={{ fill: '#65766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis domain={['auto', 'auto']} tick={{ fill: '#65766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #DFE6E2', fontSize: 12 }} />
                        <Line type="monotone" dataKey="restingHr" name="Resting HR" stroke="#4338CA" strokeWidth={2} connectNulls />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* History Table with automatic BMI column */}
          <div className="bg-white border border-[#DFE6E2] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DFE6E2]">
              <h2 className="text-base font-semibold text-[#14211D]">Measurement history</h2>
            </div>
            {vitals.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#65766F]">
                No measurements logged yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DFE6E2] text-xs font-medium text-[#65766F]">
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-4 text-right">Weight</th>
                      <th className="py-3 px-4 text-right">BMI</th>
                      <th className="py-3 px-4 text-right">Resting HR</th>
                      <th className="py-3 px-4 text-right">BP</th>
                      <th className="py-3 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF3F1] text-sm">
                    {vitals.map((v) => {
                      const rowBmi = v.weightKg > 0 ? computeBmi(v.weightKg, savedHeightCm) : 0;
                      return (
                        <tr key={v.id} className="hover:bg-[#F6F8F7]">
                          <td className="py-3 px-6 font-mono text-[#14211D] tabular-nums whitespace-nowrap">
                            {v.dateKey}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[#485953] tabular-nums whitespace-nowrap">
                            {v.weightKg > 0 ? formatWeight(v.weightKg, unit) : '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[#14211D] tabular-nums whitespace-nowrap">
                            {rowBmi > 0 ? rowBmi.toFixed(1) : '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[#485953] tabular-nums whitespace-nowrap">
                            {v.restingHr > 0 ? `${v.restingHr} bpm` : '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[#485953] tabular-nums whitespace-nowrap">
                            {v.systolic > 0 && v.diastolic > 0 ? `${v.systolic}/${v.diastolic}` : '—'}
                          </td>
                          <td className="py-3 px-6 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteVital(v.id)}
                              aria-label={`Delete measurement from ${v.dateKey}`}
                              className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
