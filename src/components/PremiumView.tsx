import { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import type { BillingCycle, PlanTier, UserProfile } from '@/src/types/wellness';

interface PremiumViewProps {
  profile: UserProfile;
  onSelectPlan: (tier: PlanTier, cycle: BillingCycle) => Promise<void>;
}

const COMPARISON_ROWS = [
  {
    feature: 'Daily water, sleep, steps & active minutes',
    free: 'Included',
    plus: 'Included',
  },
  {
    feature: 'Active daily habits',
    free: 'Up to 10 habits',
    plus: 'Unlimited (up to 50)',
  },
  {
    feature: 'Meal & macro nutrition tracker',
    free: 'Daily log',
    plus: 'Daily log & targets',
  },
  {
    feature: 'Workouts & exercise logger (sets, reps & weight)',
    free: 'Included',
    plus: 'Included',
  },
  {
    feature: 'Breathing & intermittent fasting timers',
    free: 'Included',
    plus: 'Included',
  },
  {
    feature: 'Hydration & bedtime reminders',
    free: 'Included',
    plus: 'Included',
  },
  {
    feature: 'Trends window',
    free: '7 days',
    plus: '7, 14 & 30 days',
  },
  {
    feature: 'Weekly Insights report',
    free: false,
    plus: true,
  },
  {
    feature: 'AI Coach Q&A & Weekly AI Brief',
    free: false,
    plus: true,
  },
  {
    feature: 'AI meal text estimator & food photo scanning',
    free: false,
    plus: true,
  },
  {
    feature: 'Body vitals trend charts (Weight & RHR)',
    free: 'Latest reading',
    plus: 'Full history charts',
  },
  {
    feature: 'Data export',
    free: 'CSV history',
    plus: 'CSV, JSON backup & print report',
  },
];

export function PremiumView({ profile, onSelectPlan }: PremiumViewProps) {
  const { t } = useI18n();
  const currentTier: PlanTier = profile.planTier || 'free';
  const [billing, setBilling] = useState<BillingCycle>(profile.billingCycle || 'annual');
  const [updating, setUpdating] = useState<PlanTier | null>(null);

  const handlePlanChange = async (tier: PlanTier) => {
    setUpdating(tier);
    try {
      await onSelectPlan(tier, billing);
    } finally {
      setUpdating(null);
    }
  };

  const monthlyPrice = billing === 'annual' ? '$5' : '$7';
  const billingNote = billing === 'annual' ? 'Billed $60 annually · Save 28%' : 'Billed monthly · Cancel anytime';

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#65766F]">
            Current plan · {currentTier === 'plus' ? 'Daywell Plus (preview)' : 'Free'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
            {t.views.premiumTitle}
          </h1>
        </div>

        {/* Billing cadence segmented toggle inside page (never in top header) */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#EFF3F1] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              billing === 'monthly'
                ? 'bg-white text-[#14211D]'
                : 'text-[#485953] hover:text-[#14211D]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              billing === 'annual'
                ? 'bg-white text-[#14211D]'
                : 'text-[#485953] hover:text-[#14211D]'
            }`}
          >
            Annual
          </button>
        </div>
      </div>

      {/* Preview Mode Notice */}
      <div className="bg-[#E8F2EF] border border-[#CFE0DA] rounded-xl px-5 py-3.5 text-sm text-[#14211D] leading-relaxed">
        Preview mode: No payment card is charged. Switching to Daywell Plus saves your preview tier directly to your account so you can try Weekly Insights, 30-day trends, full vitals charts, and JSON backups right now.
      </div>

      {/* Two Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Free Tier */}
        <section className="bg-white border border-[#DFE6E2] rounded-2xl p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#65766F]">For everyday tracking</p>
            <h2 className="mt-1.5 text-xl font-semibold text-[#14211D]">Free</h2>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-mono font-semibold text-[#14211D] tabular-nums">$0</span>
              <span className="text-sm text-[#65766F]">forever</span>
            </p>
            <p className="mt-1 text-xs text-[#65766F]">
              Essential daily logging with synced Google cloud storage.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#485953]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#176B5B] shrink-0 mt-0.5" />
                <span>Water, sleep, steps, active minutes & daily reflections</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#176B5B] shrink-0 mt-0.5" />
                <span>Workouts, daily nutrition, reminders & fasting timers</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#176B5B] shrink-0 mt-0.5" />
                <span>7-day trends view and CSV export</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={currentTier === 'free' || updating !== null}
            onClick={() => handlePlanChange('free')}
            className="mt-8 w-full py-2.5 px-4 text-sm font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] disabled:opacity-50 disabled:cursor-default transition-colors cursor-pointer"
          >
            {updating === 'free'
              ? 'Switching...'
              : currentTier === 'free'
                ? 'Current plan'
                : 'Switch to Free'}
          </button>
        </section>

        {/* Plus Tier */}
        <section className="bg-[#14211D] text-white border border-[#14211D] rounded-2xl p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#B8CEC6]">For deeper weekly insight</p>
            <h2 className="mt-1.5 text-xl font-semibold text-white">Daywell Plus</h2>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-mono font-semibold text-white tabular-nums">
                {monthlyPrice}
              </span>
              <span className="text-sm text-[#B8CEC6]">/ month</span>
            </p>
            <p className="mt-1 text-xs text-[#B8CEC6]">{billingNote}</p>

            <ul className="mt-6 space-y-3 text-sm text-[#E8F2EF]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>AI Coach Q&A, Weekly Brief & meal photo scanner</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>Weekly Insights, 14/30-day trends & full vitals charts</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>Up to 50 habits, JSON backup & printable wellness report</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={currentTier === 'plus' || updating !== null}
            onClick={() => handlePlanChange('plus')}
            className="mt-8 w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-[#176B5B] hover:bg-[#1E826F] text-white disabled:opacity-65 disabled:cursor-default transition-colors cursor-pointer"
          >
            {updating === 'plus'
              ? 'Activating...'
              : currentTier === 'plus'
                ? 'Active preview plan'
                : 'Enable Plus preview'}
          </button>
        </section>
      </div>

      {/* Concrete Comparison Table */}
      <section className="bg-white border border-[#DFE6E2] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DFE6E2]">
          <h2 className="text-base font-semibold text-[#14211D]">Compare features</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DFE6E2] text-xs font-medium text-[#65766F]">
                <th className="py-3 px-6">Capability</th>
                <th className="py-3 px-4">Free</th>
                <th className="py-3 px-6">Daywell Plus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F1] text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3.5 px-6 text-[#14211D] font-medium">{row.feature}</td>
                  <td className="py-3.5 px-4 text-[#485953]">
                    {row.free === false ? (
                      <Minus className="w-4 h-4 text-[#A4B2AC]" aria-label="Not included" />
                    ) : row.free === true ? (
                      <Check className="w-4 h-4 text-[#176B5B]" aria-label="Included" />
                    ) : (
                      row.free
                    )}
                  </td>
                  <td className="py-3.5 px-6 text-[#14211D] font-medium">
                    {row.plus === true ? (
                      <Check className="w-4 h-4 text-[#176B5B]" aria-label="Included" />
                    ) : (
                      row.plus
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
