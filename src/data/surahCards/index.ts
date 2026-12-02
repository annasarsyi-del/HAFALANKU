import type { AppLanguageCode } from '../../i18n/types';
import { SURAH_BY_NUM } from '../mushaf';
import { SURAH_CARD_BASE, type RevelationType } from './base';
import { SCHOLAR_ATTRIBUTIONS } from './scholars';
import type { SurahCardLocaleTuple } from './id';

export interface SurahCardEntry {
  surahId: number;
  arabicTitle: string;
  surahNameLatin: string;
  ayahCount: number;
  revelationType: RevelationType;
  arabicNames: readonly string[];
  namesDisplay: string;
  namingReason: string;
  mainObjective: string;
  scholarAttribution: string;
}

type LocaleCardMap = Record<number, SurahCardLocaleTuple>;

const LOCALE_CACHE = new Map<AppLanguageCode, LocaleCardMap>();

async function loadLocaleMap(lang: AppLanguageCode): Promise<LocaleCardMap> {
  const cached = LOCALE_CACHE.get(lang);
  if (cached) return cached;

  let loaded: LocaleCardMap;
  switch (lang) {
    case 'id': {
      const m = await import('./id');
      loaded = m.SURAH_CARDS_ID;
      break;
    }
    case 'en': {
      const m = await import('./en');
      loaded = m.SURAH_CARDS_EN;
      break;
    }
    case 'ar': {
      const m = await import('./ar');
      loaded = m.SURAH_CARDS_AR;
      break;
    }
    case 'ms': {
      const m = await import('./ms');
      loaded = m.SURAH_CARDS_MS;
      break;
    }
    case 'fr': {
      const m = await import('./fr');
      loaded = m.SURAH_CARDS_FR;
      break;
    }
    case 'tl': {
      const m = await import('./tl');
      loaded = m.SURAH_CARDS_TL;
      break;
    }
    case 'th': {
      const m = await import('./th');
      loaded = m.SURAH_CARDS_TH;
      break;
    }
    case 'ja': {
      const m = await import('./ja');
      loaded = m.SURAH_CARDS_JA;
      break;
    }
    case 'zh': {
      const m = await import('./zh');
      loaded = m.SURAH_CARDS_ZH;
      break;
    }
    case 'ff': {
      const m = await import('./ff');
      loaded = m.SURAH_CARDS_FF;
      break;
    }
  }

  LOCALE_CACHE.set(lang, loaded);
  return loaded;
}

function buildEntry(
  surahId: number,
  lang: AppLanguageCode,
  map: LocaleCardMap
): SurahCardEntry | null {
  const base = SURAH_CARD_BASE[surahId];
  const surah = SURAH_BY_NUM[surahId];
  const tuple = map[surahId];
  if (!base || !surah || !tuple) return null;

  const [namesDisplay, namingReason, mainObjective] = tuple;
  const scholarAttribution =
    SCHOLAR_ATTRIBUTIONS[lang]?.[base.scholarId] ??
    SCHOLAR_ATTRIBUTIONS.en[base.scholarId];

  return {
    surahId,
    arabicTitle: surah.ar,
    surahNameLatin: surah.id,
    ayahCount: surah.ayahCount,
    revelationType: base.revelationType,
    arabicNames: base.arabicNames,
    namesDisplay,
    namingReason,
    mainObjective,
    scholarAttribution,
  };
}

export function getCachedSurahCardData(
  surahId: number,
  lang: AppLanguageCode
): SurahCardEntry | null {
  const cached = LOCALE_CACHE.get(lang);
  if (!cached) return null;
  return buildEntry(surahId, lang, cached);
}

export async function loadSurahCardData(
  surahId: number,
  lang: AppLanguageCode
): Promise<SurahCardEntry | null> {
  const map = await loadLocaleMap(lang);
  return buildEntry(surahId, lang, map);
}
