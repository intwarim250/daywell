import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { ProgressRing } from '@/src/components/ProgressRing';
import { addDays, formatLongDate, getTodayKey } from '@/src/lib/dates';
import { LIMITS } from '@/src/lib/validation';
import {
  DEFAULT_GOALS,
  MEAL_TYPES,
  type MealLog,
  type MealType,
  type UserProfile,
} from '@/src/types/wellness';

interface NutritionViewProps {
  profile: UserProfile;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  meals: MealLog[];
  onAddMeal: (input: {
    dateKey: string;
    mealType: MealType;
    name: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }) => Promise<void>;
  onDeleteMeal: (mealId: string) => Promise<void>;
  onOpenPlus: () => void;
}

const QUICK_TEMPLATES: Array<{
  name: string;
  mealType: MealType;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}> = [
  { name: 'Oats with berries & yogurt', mealType: 'breakfast', calories: 380, proteinG: 20, carbsG: 52, fatG: 10 },
  { name: 'Grilled chicken & quinoa bowl', mealType: 'lunch', calories: 560, proteinG: 42, carbsG: 48, fatG: 18 },
  { name: 'Salmon, greens & sweet potato', mealType: 'dinner', calories: 610, proteinG: 38, carbsG: 44, fatG: 28 },
  { name: 'Apple & handful of almonds', mealType: 'snack', calories: 220, proteinG: 6, carbsG: 22, fatG: 14 },
];

async function resizeImageToJpegBase64(file: File): Promise<{ base64: string; mimeType: 'image/jpeg' }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is not supported in this browser.');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const base64 = dataUrl.split(',')[1] || '';
    if (!base64) throw new Error('Could not encode meal photo.');
    return { base64, mimeType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function NutritionView({
  profile,
  selectedDate,
  onSelectDate,
  meals,
  onAddMeal,
  onDeleteMeal,
  onOpenPlus,
}: NutritionViewProps) {
  const isPlus = profile.planTier === 'plus';
  const todayKey = getTodayKey();
  const calorieGoal = profile.calorieGoal ?? DEFAULT_GOALS.calorieGoal;
  const proteinGoal = profile.proteinGoalG ?? DEFAULT_GOALS.proteinGoalG;

  const [aiDescription, setAiDescription] = useState('');
  const [estimating, setEstimating] = useState(false);
  const [scanningPhoto, setScanningPhoto] = useState(false);
  const [estimateNote, setEstimateNote] = useState<string | null>(null);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mealType, setMealType] = useState<MealType>('breakfast');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [saving, setSaving] = useState(false);

  const handleEstimateMeal = async () => {
    if (!aiDescription.trim() || estimating) return;
    setEstimating(true);
    setEstimateError(null);
    setEstimateNote(null);
    try {
      const response = await fetch('/api/ai/estimate-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: aiDescription.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not estimate meal nutrition.');
      }
      setName(String(data.name || aiDescription.trim()));
      if (['breakfast', 'lunch', 'dinner', 'snack'].includes(data.mealType)) {
        setMealType(data.mealType as MealType);
      }
      setCalories(String(Math.max(0, Math.round(Number(data.calories) || 0))));
      setProteinG(String(Math.max(0, Math.round(Number(data.proteinG) || 0))));
      setCarbsG(String(Math.max(0, Math.round(Number(data.carbsG) || 0))));
      setFatG(String(Math.max(0, Math.round(Number(data.fatG) || 0))));
      if (data.note) setEstimateNote(String(data.note));
    } catch (error) {
      setEstimateError(
        error instanceof Error ? error.message : 'Unable to estimate macros right now.'
      );
    } finally {
      setEstimating(false);
    }
  };

  const handleScanPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || scanningPhoto) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setEstimateError('Please choose a JPEG, PNG, or WebP photo.');
      return;
    }

    setScanningPhoto(true);
    setEstimateError(null);
    setEstimateNote(null);
    try {
      const { base64, mimeType } = await resizeImageToJpegBase64(file);
      const response = await fetch('/api/ai/scan-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not analyze this meal photo.');
      }
      if (data.name) setName(String(data.name));
      if (['breakfast', 'lunch', 'dinner', 'snack'].includes(data.mealType)) {
        setMealType(data.mealType as MealType);
      }
      setCalories(String(Math.max(0, Math.round(Number(data.calories) || 0))));
      setProteinG(String(Math.max(0, Math.round(Number(data.proteinG) || 0))));
      setCarbsG(String(Math.max(0, Math.round(Number(data.carbsG) || 0))));
      setFatG(String(Math.max(0, Math.round(Number(data.fatG) || 0))));
      if (data.note) setEstimateNote(String(data.note));
    } catch (error) {
      setEstimateError(
        error instanceof Error ? error.message : 'Unable to scan meal photo right now.'
      );
    } finally {
      setScanningPhoto(false);
    }
  };

  const dayMeals = meals.filter((m) => m.dateKey === selectedDate);
  const totals = dayMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const remainingCalories = calorieGoal - totals.calories;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onAddMeal({
        dateKey: selectedDate,
        mealType,
        name: name.trim(),
        calories: parseInt(calories, 10) || 0,
        proteinG: parseInt(proteinG, 10) || 0,
        carbsG: parseInt(carbsG, 10) || 0,
        fatG: parseInt(fatG, 10) || 0,
      });
      setName('');
      setCalories('');
      setProteinG('');
      setCarbsG('');
      setFatG('');
    } finally {
      setSaving(false);
    }
  };

  const applyTemplate = async (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setSaving(true);
    try {
      await onAddMeal({ dateKey: selectedDate, ...tpl });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F] tabular-nums">
            {formatLongDate(selectedDate)}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            Nutrition
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#485953] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(todayKey)}
            className="px-3.5 min-h-[40px] text-xs font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            disabled={selectedDate >= todayKey}
            aria-label="Next day"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#485953] disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Macro Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#65766F]">Calories</p>
            <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
              {totals.calories.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
              {remainingCalories >= 0
                ? `${remainingCalories.toLocaleString()} remaining`
                : `${Math.abs(remainingCalories).toLocaleString()} over goal`}
            </p>
          </div>
          <ProgressRing value={totals.calories} max={calorieGoal} color="#176B5B" />
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#65766F]">Protein</p>
            <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
              {totals.proteinG} g
            </p>
            <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
              Goal {proteinGoal} g
            </p>
          </div>
          <ProgressRing value={totals.proteinG} max={proteinGoal} color="#15803D" />
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Carbohydrates</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {totals.carbsG} g
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            {(totals.carbsG * 4).toLocaleString()} kcal
          </p>
        </div>

        <div className="bg-white border border-[#DFE6E2] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#65766F]">Healthy fats</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold text-[#14211D] tabular-nums">
            {totals.fatG} g
          </p>
          <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
            {(totals.fatG * 9).toLocaleString()} kcal
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Log Meal Form + Quick Templates */}
        <section className="lg:col-span-5 bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#14211D]">Log a meal</h2>
            <p className="mt-0.5 text-xs text-[#65766F]">Track calories and macros quickly</p>
          </div>

          {/* AI Macro Estimator (Daywell Plus) */}
          <div className="p-3.5 bg-[#F6F8F7] border border-[#DFE6E2] rounded-xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#14211D]">Estimate from description</p>
              {!isPlus && (
                <button
                  type="button"
                  onClick={onOpenPlus}
                  className="text-[11px] font-medium text-[#176B5B] hover:underline cursor-pointer"
                >
                  Daywell Plus
                </button>
              )}
            </div>
            {isPlus ? (
              <>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={300}
                    value={aiDescription}
                    onChange={(e) => setAiDescription(e.target.value)}
                    placeholder="e.g., 2 eggs, avocado toast, latte"
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-white border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                  />
                  <button
                    type="button"
                    disabled={estimating || scanningPhoto || !aiDescription.trim()}
                    onClick={handleEstimateMeal}
                    className="px-3 py-1.5 text-xs font-medium bg-[#176B5B] hover:bg-[#115246] disabled:opacity-45 text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {estimating ? 'Estimating...' : 'Estimate'}
                  </button>
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    onChange={handleScanPhoto}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={scanningPhoto || estimating}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-[#EFF3F1] disabled:opacity-45 text-[#14211D] border border-[#DFE6E2] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#176B5B]" />
                    <span>{scanningPhoto ? 'Scanning photo...' : 'Scan meal photo'}</span>
                  </button>
                  <span className="text-[11px] text-[#65766F]">
                    JPEG, PNG or WebP
                  </span>
                </div>
                {estimateNote && (
                  <p className="text-[11px] text-[#485953]">{estimateNote}</p>
                )}
                {estimateError && (
                  <p className="text-[11px] text-[#991B1B]">{estimateError}</p>
                )}
              </>
            ) : (
              <p className="text-[11px] text-[#65766F]">
                Describe a meal or scan a meal photo to automatically fill calories and macros with Daywell Plus.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="meal-type" className="block text-xs font-medium text-[#485953] mb-1">
                  Meal
                </label>
                <select
                  id="meal-type"
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                  className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                >
                  {MEAL_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="meal-cal" className="block text-xs font-medium text-[#485953] mb-1">
                  Calories (kcal)
                </label>
                <input
                  id="meal-cal"
                  type="number"
                  min="0"
                  max={LIMITS.caloriesMax}
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  placeholder="450"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <div>
              <label htmlFor="meal-name" className="block text-xs font-medium text-[#485953] mb-1">
                Food or meal name
              </label>
              <input
                id="meal-name"
                type="text"
                required
                maxLength={LIMITS.mealNameMaxLength}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Eggs & sourdough toast"
                className="w-full px-3 py-2 text-sm border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="meal-protein" className="block text-xs font-medium text-[#485953] mb-1">
                  Protein (g)
                </label>
                <input
                  id="meal-protein"
                  type="number"
                  min="0"
                  max={LIMITS.proteinMax}
                  value={proteinG}
                  onChange={(e) => setProteinG(e.target.value)}
                  placeholder="24"
                  className="w-full px-2.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
              <div>
                <label htmlFor="meal-carbs" className="block text-xs font-medium text-[#485953] mb-1">
                  Carbs (g)
                </label>
                <input
                  id="meal-carbs"
                  type="number"
                  min="0"
                  max={LIMITS.carbsMax}
                  value={carbsG}
                  onChange={(e) => setCarbsG(e.target.value)}
                  placeholder="40"
                  className="w-full px-2.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
              <div>
                <label htmlFor="meal-fat" className="block text-xs font-medium text-[#485953] mb-1">
                  Fat (g)
                </label>
                <input
                  id="meal-fat"
                  type="number"
                  min="0"
                  max={LIMITS.fatMax}
                  value={fatG}
                  onChange={(e) => setFatG(e.target.value)}
                  placeholder="14"
                  className="w-full px-2.5 py-2 text-sm font-mono tabular-nums border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="w-full py-2.5 px-4 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Add meal'}
            </button>
          </form>

          <div className="pt-5 border-t border-[#DFE6E2]">
            <p className="text-xs font-medium text-[#65766F] mb-3">Quick-add templates</p>
            <div className="space-y-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  disabled={saving}
                  onClick={() => applyTemplate(tpl)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F6F8F7] hover:bg-[#EFF3F1] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#14211D] truncate">{tpl.name}</p>
                    <p className="text-[11px] text-[#65766F] capitalize tabular-nums">
                      {tpl.mealType} · {tpl.calories} kcal · {tpl.proteinG}g P
                    </p>
                  </div>
                  <Plus className="w-4 h-4 text-[#176B5B] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Meals by Section */}
        <section className="lg:col-span-7 bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-6">
          <div className="pb-4 border-b border-[#DFE6E2]">
            <h2 className="text-base font-semibold text-[#14211D]">Meals logged</h2>
            <p className="mt-0.5 text-xs text-[#65766F] tabular-nums">
              {dayMeals.length} {dayMeals.length === 1 ? 'item' : 'items'} on {selectedDate}
            </p>
          </div>

          {dayMeals.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#65766F]">
              No meals logged for this day yet. Use the form or quick-add templates to get started.
            </p>
          ) : (
            <div className="space-y-6">
              {MEAL_TYPES.map((group) => {
                const items = dayMeals.filter((m) => m.mealType === group.value);
                if (items.length === 0) return null;
                const groupCalories = items.reduce((s, m) => s + m.calories, 0);
                return (
                  <div key={group.value}>
                    <div className="flex items-center justify-between pb-2 border-b border-[#EFF3F1]">
                      <h3 className="text-xs font-semibold text-[#485953]">{group.label}</h3>
                      <span className="text-xs font-mono text-[#65766F] tabular-nums">
                        {groupCalories} kcal
                      </span>
                    </div>
                    <ul className="divide-y divide-[#EFF3F1]">
                      {items.map((meal) => (
                        <li
                          key={meal.id}
                          className="py-3 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#14211D] truncate">
                              {meal.name}
                            </p>
                            <p className="text-xs font-mono text-[#65766F] tabular-nums mt-0.5">
                              {meal.calories} kcal · {meal.proteinG}g P · {meal.carbsG}g C · {meal.fatG}g F
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteMeal(meal.id)}
                            aria-label={`Delete ${meal.name}`}
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#65766F] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
