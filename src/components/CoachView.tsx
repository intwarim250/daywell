import { type FormEvent, useState } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import { computeBmi, getBmiCategory, getRecentDateKeys, getTodayKey } from '@/src/lib/dates';
import {
  type BodyVital,
  type DailyEntry,
  DEFAULT_GOALS,
  type Habit,
  type MealLog,
  type UserProfile,
} from '@/src/types/wellness';

interface CoachViewProps {
  profile: UserProfile;
  entriesByDate: Record<string, DailyEntry>;
  habits: Habit[];
  meals: MealLog[];
  vitals: BodyVital[];
  onOpenPlus: () => void;
}

interface WeeklyBriefResponse {
  headline: string;
  strengths: string[];
  focusAreas: string[];
  tomorrowPlan: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const PROMPT_SUGGESTIONS = [
  'How can I improve my sleep consistency this week?',
  'Suggest a 15-minute low-equipment morning routine.',
  'How do my recent habits connect to my energy levels?',
  'Give me 3 high-protein lunch ideas under 600 kcal.',
];

export function CoachView({
  profile,
  entriesByDate,
  habits,
  meals,
  vitals,
  onOpenPlus,
}: CoachViewProps) {
  const isPlus = profile.planTier === 'plus';

  const [brief, setBrief] = useState<WeeklyBriefResponse | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const buildWellnessSummary = () => {
    const todayKey = getTodayKey();
    const recentKeys = getRecentDateKeys(14, todayKey);
    const recentEntries = recentKeys
      .map((k) => entriesByDate[k])
      .filter((e): e is DailyEntry => Boolean(e));

    const avg = (vals: number[]) =>
      vals.length > 0 ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;

    const latestWeight = vitals.find((v) => v.weightKg > 0);
    const latestHr = vitals.find((v) => v.restingHr > 0);
    const heightCm = profile.heightCm ?? DEFAULT_GOALS.heightCm;
    const bmi = latestWeight ? computeBmi(latestWeight.weightKg, heightCm) : 0;

    const todayMeals = meals.filter((m) => m.dateKey === todayKey);
    const todayCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
    const todayProtein = todayMeals.reduce((sum, m) => sum + m.proteinG, 0);

    return {
      period: 'last 14 days',
      loggedDaysCount: recentEntries.length,
      goals: {
        waterGoalMl: profile.waterGoalMl,
        sleepGoalHours: profile.sleepGoalHours,
        activeMinutesGoal: profile.activeMinutesGoal,
        stepsGoal: profile.stepsGoal,
        calorieGoal: profile.calorieGoal ?? DEFAULT_GOALS.calorieGoal,
        proteinGoalG: profile.proteinGoalG ?? DEFAULT_GOALS.proteinGoalG,
      },
      averages: {
        waterMl: Math.round(avg(recentEntries.filter((e) => e.waterMl > 0).map((e) => e.waterMl))),
        sleepHours: avg(recentEntries.filter((e) => e.sleepHours > 0).map((e) => e.sleepHours)),
        activeMinutes: Math.round(
          avg(recentEntries.filter((e) => e.activeMinutes > 0).map((e) => e.activeMinutes))
        ),
        steps: Math.round(avg(recentEntries.filter((e) => e.steps > 0).map((e) => e.steps))),
        energyLevel: avg(recentEntries.filter((e) => e.energyLevel > 0).map((e) => e.energyLevel)),
      },
      todayNutrition: {
        caloriesLogged: todayCalories,
        proteinGLogged: todayProtein,
        mealsCount: todayMeals.length,
      },
      bodyVitals: {
        latestWeightKg: latestWeight?.weightKg ?? null,
        bmi: bmi > 0 ? { value: bmi, category: getBmiCategory(bmi).label } : null,
        latestRestingHrBpm: latestHr?.restingHr ?? null,
      },
      activeHabits: habits.filter((h) => !h.archived).map((h) => h.title),
      recentMoods: recentEntries.filter((e) => e.mood).map((e) => `${e.dateKey}: ${e.mood}`),
      recentNotes: recentEntries
        .filter((e) => e.notes.trim())
        .slice(0, 5)
        .map((e) => `${e.dateKey}: ${e.notes.slice(0, 140)}`),
    };
  };

  const handleGenerateBrief = async () => {
    setLoadingBrief(true);
    setBriefError(null);
    try {
      const response = await fetch('/api/ai/weekly-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary: buildWellnessSummary() }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate weekly brief.');
      }
      setBrief(data as WeeklyBriefResponse);
    } catch (error) {
      setBriefError(
        error instanceof Error ? error.message : 'Unable to reach AI Coach right now.'
      );
    } finally {
      setLoadingBrief(false);
    }
  };

  const sendQuestion = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setChatError(null);
    setSending(true);

    try {
      const response = await fetch('/api/ai/coach-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          context: buildWellnessSummary(),
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not get a coach response.');
      }

      const replyMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : 'Unable to reach Daywell Coach right now.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(question);
  };

  if (!isPlus) {
    return (
      <div className="space-y-8 max-w-4xl">
        <div>
          <p className="text-xs font-medium text-[#65766F]">Daywell Plus</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            AI Coach
          </h1>
        </div>

        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-8 lg:p-10 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold text-[#14211D]">
              Personal coaching grounded in your own logs
            </h2>
            <p className="mt-2 text-sm text-[#485953] leading-relaxed">
              Upgrade to Daywell Plus to generate personalized weekly wellness briefs, estimate meal calories and macros from plain text, and ask tailored questions about your sleep, hydration, BMI, and daily habits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#DFE6E2]">
            <div>
              <h3 className="text-sm font-semibold text-[#14211D]">01. Weekly AI Brief</h3>
              <p className="mt-1 text-xs text-[#485953] leading-relaxed">
                Structured breakdown of strengths, focus areas, and three practical actions for tomorrow.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#14211D]">02. Meal Estimator</h3>
              <p className="mt-1 text-xs text-[#485953] leading-relaxed">
                Type what you ate in plain language to prefill calories, protein, carbs, and fat in Nutrition.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#14211D]">03. Wellness Q&A</h3>
              <p className="mt-1 text-xs text-[#485953] leading-relaxed">
                Ask questions about routines, energy dips, recovery, or meal planning using your live stats.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPlus}
            className="px-5 py-2.5 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            Enable Daywell Plus preview
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F]">
            Daywell Plus · Grounded in your saved records
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            AI Coach
          </h1>
        </div>
      </div>

      {/* Weekly AI Brief */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#14211D]">Weekly coaching brief</h2>
            <p className="mt-0.5 text-xs text-[#65766F]">
              Reviews your last 14 days of water, sleep, steps, habits, mood, and vitals.
            </p>
          </div>
          <button
            type="button"
            disabled={loadingBrief}
            onClick={handleGenerateBrief}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-55 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingBrief ? 'animate-spin' : ''}`} />
            <span>{loadingBrief ? 'Generating...' : brief ? 'Refresh brief' : 'Generate brief'}</span>
          </button>
        </div>

        {briefError && (
          <div
            role="alert"
            className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs rounded-xl"
          >
            {briefError}
          </div>
        )}

        {brief ? (
          <div className="pt-4 border-t border-[#DFE6E2] space-y-6">
            <p className="text-base font-medium text-[#14211D] leading-relaxed">{brief.headline}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="text-xs font-semibold text-[#15803D] mb-2">What is going well</h3>
                <ul className="space-y-2 text-sm text-[#485953] leading-relaxed">
                  {brief.strengths.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#B45309] mb-2">Focus areas</h3>
                <ul className="space-y-2 text-sm text-[#485953] leading-relaxed">
                  {brief.focusAreas.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#176B5B] mb-2">Plan for tomorrow</h3>
                <ul className="space-y-2 text-sm text-[#14211D] leading-relaxed">
                  {brief.tomorrowPlan.map((item, idx) => (
                    <li key={idx}>
                      {idx + 1}. {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          !loadingBrief && (
            <p className="pt-2 text-sm text-[#65766F]">
              Click &ldquo;Generate brief&rdquo; to receive a concise personalized review based on your Daywell metrics.
            </p>
          )
        )}
      </section>

      {/* Wellness Coach Q&A */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-8 flex flex-col">
        <div className="pb-4 border-b border-[#DFE6E2]">
          <h2 className="text-lg font-semibold text-[#14211D]">Ask Daywell Coach</h2>
          <p className="mt-0.5 text-xs text-[#65766F]">
            General wellness guidance only—not medical advice or diagnosis.
          </p>
        </div>

        {/* Message List */}
        <div className="py-5 space-y-4 min-h-[200px] max-h-[420px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-[#65766F]">Try asking a question:</p>
              <div className="flex flex-wrap gap-2">
                {PROMPT_SUGGESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendQuestion(prompt)}
                    className="px-3.5 py-2 text-xs font-medium text-[#14211D] bg-[#F6F8F7] hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg transition-colors text-left cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#176B5B] text-white'
                      : 'bg-[#F6F8F7] border border-[#DFE6E2] text-[#14211D]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl bg-[#F6F8F7] border border-[#DFE6E2] text-sm text-[#65766F]">
                Thinking...
              </div>
            </div>
          )}
        </div>

        {chatError && (
          <div
            role="alert"
            className="mb-3 p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs rounded-xl"
          >
            {chatError}
          </div>
        )}

        <form onSubmit={handleChatSubmit} className="pt-3 border-t border-[#DFE6E2] flex items-center gap-2.5">
          <input
            type="text"
            maxLength={800}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your sleep, habits, nutrition, or BMI..."
            className="flex-1 min-w-0 px-4 py-2.5 text-sm bg-[#F6F8F7] border border-[#DFE6E2] rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#176B5B]/25"
          />
          <button
            type="submit"
            disabled={sending || !question.trim()}
            className="min-h-[42px] px-4 py-2.5 inline-flex items-center gap-2 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-45 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
