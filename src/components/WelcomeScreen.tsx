import { useState } from 'react';
import { ArrowRight, CheckSquare, Droplets, Footprints, Moon, Sun } from 'lucide-react';
import { LanguageSelect } from '@/src/components/LanguageSelect';
import { PrivacyModal } from '@/src/components/PrivacyModal';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { useI18n } from '@/src/hooks/useI18n';
import { useTheme } from '@/src/hooks/useTheme';

interface WelcomeScreenProps {
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

const FEATURES = [
  {
    icon: Droplets,
    title: 'Hydration',
    description: 'Tap to log water in milliliters or ounces against your daily target.',
  },
  {
    icon: Moon,
    title: 'Sleep & recovery',
    description: 'Track nightly hours and rest quality to spot energy patterns early.',
  },
  {
    icon: Footprints,
    title: 'Movement',
    description: 'Record daily active minutes, steps, walks, workouts, and meals.',
  },
  {
    icon: CheckSquare,
    title: 'Daily habits',
    description: 'Build repeatable routines with quiet streak counts and reflections.',
  },
];

export function WelcomeScreen({ onSignIn, signingIn, authError }: WelcomeScreenProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const { isDark, toggleDark } = useTheme();
  const { t } = useI18n();

  const featureItems = [
    {
      icon: Droplets,
      title: t.welcome.features.hydrationTitle,
      description: t.welcome.features.hydrationDesc,
    },
    {
      icon: Moon,
      title: t.welcome.features.sleepTitle,
      description: t.welcome.features.sleepDesc,
    },
    {
      icon: Footprints,
      title: t.welcome.features.movementTitle,
      description: t.welcome.features.movementDesc,
    },
    {
      icon: CheckSquare,
      title: t.welcome.features.habitsTitle,
      description: t.welcome.features.habitsDesc,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#14211D] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="w-full border-b border-[#DFE6E2] bg-[#F6F8F7]/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-semibold tracking-tight text-[#14211D] font-display whitespace-nowrap shrink-0"
          >
            Daywell
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#485953]">
            <a
              href="#pillars"
              className="hover:text-[#14211D] transition-colors whitespace-nowrap shrink-0"
            >
              {t.welcome.navTrack}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#14211D] transition-colors whitespace-nowrap shrink-0"
            >
              {t.welcome.navHow}
            </a>
            <a
              href="#privacy"
              className="hover:text-[#14211D] transition-colors whitespace-nowrap shrink-0"
            >
              {t.welcome.navPrivacy}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelect variant="header" />
            <button
              type="button"
              onClick={toggleDark}
              aria-label={isDark ? t.common.switchToLight : t.common.switchToDark}
              title={isDark ? t.common.switchToLight : t.common.switchToDark}
              className="inline-flex items-center justify-center w-9 h-9 text-[#485953] hover:text-[#14211D] hover:bg-[#EFF3F1] border border-[#DFE6E2] bg-white rounded-lg transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-medium text-white bg-[#176B5B] hover:bg-[#115246] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? t.common.signingIn : t.common.signIn}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Asymmetric 2-column Hero Split (items-stretch) */}
        <section className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-10">
              <p className="text-xs font-medium text-[#485953] tracking-wide mb-5">
                {t.welcome.eyebrow}
              </p>

              <h1
                className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14211D] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                {t.welcome.headline}
              </h1>

              <p className="mt-6 text-base lg:text-lg text-[#485953] leading-relaxed max-w-lg">
                {t.welcome.subheadline}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#176B5B] hover:bg-[#115246] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{signingIn ? t.common.openingGoogle : t.common.continueWithGoogle}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <PWAInstallButton />
                <span className="text-xs text-[#65766F]">
                  {t.welcome.storageNote}
                </span>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="mt-4 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-2.5 max-w-lg"
                >
                  {authError}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] lg:min-h-[520px] rounded-2xl overflow-hidden border border-[#DFE6E2] bg-gradient-to-br from-[#E8F2EF] via-[#EFF3F1] to-[#DCE7E3]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/wellness_hero_morning_1798046240830.jpg"
                    alt="Sunlit morning wellness ritual with a glass carafe of cucumber water, open journal, and herbal tea"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
                    <Droplets className="w-10 h-10 text-[#176B5B] mb-3" />
                    <p className="text-base font-medium text-[#14211D]">Morning routine</p>
                    <p className="text-sm text-[#485953] mt-1">
                      Hydration, rest, movement, and quiet focus.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column feature strip below the hero split */}
          <div
            id="pillars"
            className="mt-14 pt-10 border-t border-[#DFE6E2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {featureItems.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex flex-col">
                  <Icon className="w-5 h-5 text-[#176B5B] mb-3" strokeWidth={1.75} />
                  <h2 className="text-base font-semibold text-[#14211D]">{feature.title}</h2>
                  <p className="mt-1.5 text-sm text-[#485953] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works — clean editorial rhythm */}
        <section id="how-it-works" className="border-t border-[#DFE6E2] bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="text-2xl lg:text-3xl font-semibold tracking-[-0.02em] text-[#14211D]">
                {t.welcome.howTitle}
              </h2>
              <p className="mt-3 text-base text-[#485953] leading-relaxed">
                {t.welcome.howSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="pt-6 border-t border-[#DFE6E2]">
                <h3 className="text-base font-semibold text-[#14211D]">{t.welcome.step1Title}</h3>
                <p className="mt-2 text-sm text-[#485953] leading-relaxed">
                  {t.welcome.step1Desc}
                </p>
              </div>
              <div className="pt-6 border-t border-[#DFE6E2]">
                <h3 className="text-base font-semibold text-[#14211D]">{t.welcome.step2Title}</h3>
                <p className="mt-2 text-sm text-[#485953] leading-relaxed">
                  {t.welcome.step2Desc}
                </p>
              </div>
              <div className="pt-6 border-t border-[#DFE6E2]">
                <h3 className="text-base font-semibold text-[#14211D]">{t.welcome.step3Title}</h3>
                <p className="mt-2 text-sm text-[#485953] leading-relaxed">
                  {t.welcome.step3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy note */}
        <section id="privacy" className="border-t border-[#DFE6E2] bg-[#F6F8F7]">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-lg font-semibold text-[#14211D]">
                {t.welcome.privacyTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[#485953] leading-relaxed">
                {t.welcome.privacyDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="self-start md:self-auto px-5 py-2.5 text-sm font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.getStarted}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DFE6E2] bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#65766F]">
          <span>{t.welcome.footerBrand}</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="hover:text-[#14211D] underline underline-offset-2 cursor-pointer"
            >
              {t.common.privacyTerms}
            </button>
            <span>{t.welcome.footerSync}</span>
          </div>
        </div>
      </footer>

      <PrivacyModal open={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
}
