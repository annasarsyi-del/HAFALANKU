import rawMushaf from './mushafData.json';
import type { MushafDataset, MushafPage, SurahInfo } from '../types/quran';

const dataset = rawMushaf as MushafDataset;

export const ALL_SURAHS: SurahInfo[] = dataset.surahs;
export const ALL_PAGES: MushafPage[] = dataset.pages;

export const SURAH_BY_NUM: Record<number, SurahInfo> = Object.fromEntries(
  ALL_SURAHS.map((s) => [s.n, s])
);

export const PAGE_BY_NUM: Record<number, MushafPage> = Object.fromEntries(
  ALL_PAGES.map((p) => [p.p, p])
);

/**
 * First page of each Juz (1..30) in the standard 604-page Madinah Mushaf
 */
export const JUZ_START_PAGE: Record<number, number> = (() => {
  const map: Record<number, number> = {};
  for (const page of ALL_PAGES) {
    if (!map[page.j]) {
      map[page.j] = page.p;
    }
  }
  return map;
})();

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['`’\-_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeArabicSearch(value: string): string {
  return value
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getSurahDisplayName(surahNumber: number): string {
  const s = SURAH_BY_NUM[surahNumber];
  return s ? s.id : '';
}

const SURAH_AYAH_PAGE_MAP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  for (const page of ALL_PAGES) {
    for (const ay of page.a) {
      const key = `${ay.s}:${ay.n}`;
      if (!map[key]) {
        map[key] = page.p;
      }
    }
  }
  return map;
})();

export function getPageForSurahAyah(
  surahNumber: number,
  ayahNumber: number
): number {
  return (
    SURAH_AYAH_PAGE_MAP[`${surahNumber}:${ayahNumber}`] ??
    SURAH_BY_NUM[surahNumber]?.startPage ??
    1
  );
}

export function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

const JUZ_ARABIC_NAMES: Record<number, string> = {
  1: 'الْجُزْءُ الْأَوَّلُ',
  2: 'الْجُزْءُ الثَّانِي',
  3: 'الْجُزْءُ الثَّالِثُ',
  4: 'الْجُزْءُ الرَّابِعُ',
  5: 'الْجُزْءُ الْخَامِسُ',
  6: 'الْجُزْءُ السَّادِسُ',
  7: 'الْجُزْءُ السَّابِعُ',
  8: 'الْجُزْءُ الثَّامِنُ',
  9: 'الْجُزْءُ التَّاسِعُ',
  10: 'الْجُزْءُ الْعَاشِرُ',
  11: 'الْجُزْءُ الْحَادِيَ عَشَرَ',
  12: 'الْجُزْءُ الثَّانِيَ عَشَرَ',
  13: 'الْجُزْءُ الثَّالِثَ عَشَرَ',
  14: 'الْجُزْءُ الرَّابِعَ عَشَرَ',
  15: 'الْجُزْءُ الْخَامِسَ عَشَرَ',
  16: 'الْجُزْءُ السَّادِسَ عَشَرَ',
  17: 'الْجُزْءُ السَّابِعَ عَشَرَ',
  18: 'الْجُزْءُ الثَّامِنَ عَشَرَ',
  19: 'الْجُزْءُ التَّاسِعَ عَشَرَ',
  20: 'الْجُزْءُ الْعِشْرُونَ',
  21: 'الْجُزْءُ الْحَادِي وَالْعِشْرُونَ',
  22: 'الْجُزْءُ الثَّانِي وَالْعِشْرُونَ',
  23: 'الْجُزْءُ الثَّالِثُ وَالْعِشْرُونَ',
  24: 'الْجُزْءُ الرَّابِعُ وَالْعِشْرُونَ',
  25: 'الْجُزْءُ الْخَامِسُ وَالْعِشْرُونَ',
  26: 'الْجُزْءُ السَّادِسُ وَالْعِشْرُونَ',
  27: 'الْجُزْءُ السَّابِعُ وَالْعِشْرُونَ',
  28: 'الْجُزْءُ الثَّامِنُ وَالْعِشْرُونَ',
  29: 'الْجُزْءُ التَّاسِعُ وَالْعِشْرُونَ',
  30: 'الْجُزْءُ الثَّلَاثُونَ',
};

export function getArabicJuzName(juzNumber: number): string {
  return JUZ_ARABIC_NAMES[juzNumber] ?? `الْجُزْءُ ${juzNumber}`;
}
