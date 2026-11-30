import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  APP_LANGUAGES,
  getTranslations,
  type AppLanguageCode,
  type AppLanguageMeta,
  type Translations,
} from './translations';

export type { AppLanguageCode, AppLanguageMeta, Translations };

export const LANGUAGE_STORAGE_KEY = 'hafalanku_lang_v1';
export const DEFAULT_LANGUAGE: AppLanguageCode = 'id';

export function isAppLanguageCode(value: unknown): value is AppLanguageCode {
  return (
    typeof value === 'string' &&
    APP_LANGUAGES.some((item) => item.code === value)
  );
}

export function getLanguageMeta(code: AppLanguageCode): AppLanguageMeta {
  return (
    APP_LANGUAGES.find((item) => item.code === code) ?? APP_LANGUAGES[0]
  );
}

export function getStoredLanguage(): AppLanguageCode {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (isAppLanguageCode(urlLang)) {
      return urlLang;
    }
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isAppLanguageCode(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_LANGUAGE;
}

export function applyDocumentLanguage(code: AppLanguageCode): void {
  const meta = getLanguageMeta(code);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, meta.code);
    } catch {
      // Ignore storage write errors
    }
  }
}

interface LanguageContextValue {
  language: AppLanguageCode;
  setLanguage: (next: AppLanguageCode) => void;
  languageMeta: AppLanguageMeta;
  languages: readonly AppLanguageMeta[];
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  languageMeta: APP_LANGUAGES[0],
  languages: APP_LANGUAGES,
  t: getTranslations(DEFAULT_LANGUAGE),
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<AppLanguageCode>(
    getStoredLanguage
  );

  useEffect(() => {
    applyDocumentLanguage(language);
  }, [language]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY && isAppLanguageCode(e.newValue)) {
        setLanguageState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setLanguage = useCallback((next: AppLanguageCode) => {
    if (!isAppLanguageCode(next)) return;
    applyDocumentLanguage(next);
    setLanguageState(next);
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      languageMeta: getLanguageMeta(language),
      languages: APP_LANGUAGES,
      t: getTranslations(language),
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
