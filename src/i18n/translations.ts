import { arLocale } from './locales/ar';
import { enLocale } from './locales/en';
import { ffLocale } from './locales/ff';
import { frLocale } from './locales/fr';
import { idLocale } from './locales/id';
import { jaLocale } from './locales/ja';
import { msLocale } from './locales/ms';
import { thLocale } from './locales/th';
import { tlLocale } from './locales/tl';
import { zhLocale } from './locales/zh';
import type { AppLanguageCode, Translations } from './types';

export { APP_LANGUAGES, type AppLanguageCode, type AppLanguageMeta, type Translations } from './types';

export const LOCALES: Record<AppLanguageCode, Translations> = {
  id: idLocale,
  en: enLocale,
  ar: arLocale,
  ff: ffLocale,
  fr: frLocale,
  th: thLocale,
  ms: msLocale,
  tl: tlLocale,
  ja: jaLocale,
  zh: zhLocale,
};

export function getTranslations(lang: AppLanguageCode): Translations {
  return LOCALES[lang] ?? LOCALES.id;
}

export const TEXT: Translations = LOCALES.id;
