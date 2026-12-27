import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getLocaleForLanguage,
  LANGUAGE_OPTIONS,
  type LanguageCode,
  TRANSLATIONS,
  type Translations,
} from '@/src/lib/i18n';

const STORAGE_KEY = 'daywell_lang_v1';

function isValidLang(value: string | null): value is LanguageCode {
  return LANGUAGE_OPTIONS.some((opt) => opt.code === value);
}

function readInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLang(stored)) return stored;
  } catch {
    // Ignore storage errors
  }
  const browserLang = (navigator.language || '').slice(0, 2).toLowerCase();
  if (isValidLang(browserLang)) return browserLang;
  return 'en';
}

interface I18nContextValue {
  lang: LanguageCode;
  locale: string;
  setLang: (next: LanguageCode) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => readInitialLanguage());

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      locale: getLocaleForLanguage(lang),
      setLang,
      t: TRANSLATIONS[lang],
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: 'en',
      locale: 'en-US',
      setLang: () => undefined,
      t: TRANSLATIONS.en,
    };
  }
  return ctx;
}
