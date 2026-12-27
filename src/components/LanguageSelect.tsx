import { Globe } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import { LANGUAGE_OPTIONS, type LanguageCode } from '@/src/lib/i18n';

interface LanguageSelectProps {
  variant?: 'header' | 'sidebar' | 'sheet';
}

export function LanguageSelect({ variant = 'header' }: LanguageSelectProps) {
  const { lang, setLang, t } = useI18n();

  if (variant === 'header') {
    return (
      <label className="relative inline-flex items-center shrink-0">
        <span className="sr-only">{t.common.language}</span>
        <Globe className="w-3.5 h-3.5 text-[#485953] absolute left-2.5 pointer-events-none" />
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as LanguageCode)}
          aria-label={t.common.language}
          className="h-9 pl-7 pr-6 text-xs font-medium text-[#14211D] bg-white hover:bg-[#EFF3F1] border border-[#DFE6E2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#176B5B]/25 transition-colors cursor-pointer"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.shortLabel}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (variant === 'sidebar') {
    return (
      <label className="w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#485953] hover:text-[#14211D] hover:bg-[#F6F8F7] transition-colors cursor-pointer">
        <Globe className="w-4 h-4 shrink-0" />
        <span className="sr-only">{t.common.language}</span>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as LanguageCode)}
          aria-label={t.common.language}
          className="flex-1 min-w-0 bg-transparent text-xs font-medium text-inherit focus:outline-none cursor-pointer"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-3 text-sm font-medium text-[#485953] hover:bg-[#EFF3F1] cursor-pointer">
      <span className="inline-flex items-center gap-3">
        <Globe className="w-4 h-4 text-[#176B5B]" />
        <span>{t.common.language}</span>
      </span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as LanguageCode)}
        aria-label={t.common.language}
        className="px-2.5 py-1.5 text-xs font-medium text-[#14211D] bg-white border border-[#DFE6E2] rounded-lg focus:outline-none cursor-pointer"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
