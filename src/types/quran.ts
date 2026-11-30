export interface SurahInfo {
  n: number;
  ar: string;
  en: string;
  id: string;
  ayahCount: number;
  startPage: number;
  endPage: number;
}

export interface AyahOpening {
  /** Surah number (1-114) */
  s: number;
  /** Ayah number within surah */
  n: number;
  /** Opening Arabic Uthmani words */
  t: string;
  /** Normalized Arabic verse text for full-text search */
  q?: string;
}

export interface MushafPage {
  /** Page number (1-604) */
  p: number;
  /** Juz number (1-30) */
  j: number;
  /** Surah numbers present on this page */
  s: number[];
  /** Ayahs present on this page */
  a: AyahOpening[];
}

export interface MushafDataset {
  surahs: SurahInfo[];
  pages: MushafPage[];
}

export interface PageProgress {
  pageNumber: number;
  isMemorized: boolean;
  isFluent: boolean;
  notes: string;
  memorizedAyahs?: string[];
  fluentAyahs?: string[];
  updatedAt?: unknown;
  rawKeys?: string[];
}

export type PageProgressUpdate = Partial<
  Pick<
    PageProgress,
    'isMemorized' | 'isFluent' | 'notes' | 'memorizedAyahs' | 'fluentAyahs'
  >
>;

export type StatusFilter =
  | 'all'
  | 'unmemorized'
  | 'memorized'
  | 'fluent'
  | 'noted'
  | 'bookmarked';
