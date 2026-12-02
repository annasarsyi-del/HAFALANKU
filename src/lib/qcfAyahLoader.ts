import { getPageForSurahAyah } from '../data/mushaf';
import {
  getOrFetchOfficialMushafPage,
  getQcfFontFallbackUrl,
  getQcfFontFamily,
  getQcfFontUrl,
  readQcfFontFromIDB,
  type QcfMushafPageData,
} from './mushafOfflineDb';

export interface QcfAyahWordGlyph {
  wordPosition: number;
  codeV2: string;
  textUthmani: string;
  pageNumber: number;
}

export interface QcfAyahEndGlyph {
  codeV2: string;
  pageNumber: number;
}

export interface QcfResolvedAyah {
  surahId: number;
  ayahNumber: number;
  words: QcfAyahWordGlyph[];
  endMarker: QcfAyahEndGlyph | null;
  pages: number[];
}

// Pre-seeded exact Madinah Mushaf QCF V2 glyphs for QS. Al-Hijr 15:9 (Page 262)
// so Splash Screen, Progress Banner, and Promo Video render instantaneously with zero API latency.
const PRESET_AL_HIJR_9: QcfResolvedAyah = {
  surahId: 15,
  ayahNumber: 9,
  pages: [262],
  words: [
    { wordPosition: 1, codeV2: '\uFC87', textUthmani: 'إِنَّا', pageNumber: 262 },
    { wordPosition: 2, codeV2: '\uFC88', textUthmani: 'نَحْنُ', pageNumber: 262 },
    { wordPosition: 3, codeV2: '\uFC89', textUthmani: 'نَزَّلْنَا', pageNumber: 262 },
    { wordPosition: 4, codeV2: '\uFC8A', textUthmani: 'ٱلذِّكْرَ', pageNumber: 262 },
    { wordPosition: 5, codeV2: '\uFC8B', textUthmani: 'وَإِنَّا', pageNumber: 262 },
    { wordPosition: 6, codeV2: '\uFC8C', textUthmani: 'لَهُۥ', pageNumber: 262 },
    { wordPosition: 7, codeV2: '\uFC8D', textUthmani: 'لَحَـٰفِظُونَ', pageNumber: 262 },
  ],
  endMarker: {
    codeV2: '\uFC8E',
    pageNumber: 262,
  },
};

const ayahCache = new Map<string, QcfResolvedAyah>([
  ['15:9', PRESET_AL_HIJR_9],
]);
const ayahInFlight = new Map<string, Promise<QcfResolvedAyah | null>>();
const fontInFlight = new Map<number, Promise<boolean>>();
const loadedFontPages = new Set<number>();

// Local bundled QCF V2 font paths (available immediately offline)
const LOCAL_BUNDLED_QCF_FONTS: Record<number, string> = {
  262: '/fonts/qcf-p262.woff2',
};

function makeAyahKey(surahId: number, ayahNumber: number): string {
  return `${surahId}:${ayahNumber}`;
}

export function isQcfPageFontLoaded(pageNumber: number): boolean {
  if (loadedFontPages.has(pageNumber)) return true;
  if (typeof document === 'undefined' || !document.fonts) return false;
  const family = getQcfFontFamily(pageNumber);
  for (const face of document.fonts) {
    if (
      face.family.replace(/^['"]|['"]$/g, '') === family &&
      face.status === 'loaded'
    ) {
      loadedFontPages.add(pageNumber);
      return true;
    }
  }
  return false;
}

export function getCachedQcfAyah(
  surahId: number,
  ayahNumber: number
): QcfResolvedAyah | null {
  return ayahCache.get(makeAyahKey(surahId, ayahNumber)) ?? null;
}

export async function ensureQcfPageFontLoaded(
  pageNumber: number
): Promise<boolean> {
  if (isQcfPageFontLoaded(pageNumber)) return true;
  if (typeof window === 'undefined' || typeof FontFace === 'undefined') {
    return false;
  }

  const existing = fontInFlight.get(pageNumber);
  if (existing) return existing;

  const family = getQcfFontFamily(pageNumber);

  const promise = (async () => {
    // 1. Check local bundled font first (instant & offline-ready, e.g. page 262)
    const localUrl = LOCAL_BUNDLED_QCF_FONTS[pageNumber];
    if (localUrl) {
      try {
        const face = new FontFace(family, `url('${localUrl}') format('woff2')`, {
          weight: '400',
          style: 'normal',
          display: 'block',
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
        loadedFontPages.add(pageNumber);
        return true;
      } catch {
        // Continue to IndexedDB / CDN mirrors
      }
    }

    // 2. Check IndexedDB offline Mushaf font store
    try {
      const cachedBuffer = await readQcfFontFromIDB(pageNumber);
      if (cachedBuffer) {
        const face = new FontFace(family, cachedBuffer.slice(0), {
          weight: '400',
          style: 'normal',
          display: 'block',
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
        loadedFontPages.add(pageNumber);
        return true;
      }
    } catch {
      // Continue to network mirrors
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }

    // 3. Load from official Quran Foundation / QuranCDN QCF V2 mirrors
    for (const url of [
      getQcfFontUrl(pageNumber),
      getQcfFontFallbackUrl(pageNumber),
    ]) {
      try {
        const face = new FontFace(family, `url('${url}') format('woff2')`, {
          weight: '400',
          style: 'normal',
          display: 'block',
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
        loadedFontPages.add(pageNumber);
        return true;
      } catch {
        // Try next mirror
      }
    }

    return false;
  })().finally(() => {
    fontInFlight.delete(pageNumber);
  });

  fontInFlight.set(pageNumber, promise);
  return promise;
}

function collectAyahTokensFromPage(
  page: QcfMushafPageData,
  surahId: number,
  ayahNumber: number,
  wordMap: Map<number, QcfAyahWordGlyph>,
  endRef: { current: QcfAyahEndGlyph | null }
): boolean {
  let found = false;
  for (const line of page.lines) {
    if (line.kind !== 'text') continue;
    for (const w of line.words) {
      if (w.surahId !== surahId || w.ayahNumber !== ayahNumber) continue;
      found = true;
      if (w.charType === 'end') {
        if (w.codeV2) {
          endRef.current = {
            codeV2: w.codeV2,
            pageNumber: page.pageNumber,
          };
        }
      } else if (w.codeV2 && !wordMap.has(w.wordPosition)) {
        wordMap.set(w.wordPosition, {
          wordPosition: w.wordPosition,
          codeV2: w.codeV2,
          textUthmani: w.textUthmani,
          pageNumber: page.pageNumber,
        });
      }
    }
  }
  return found;
}

/**
 * Resolves the exact QCF V2 Madinah Mushaf glyph tokens and ensures the matching
 * per-page QCF_Pxxx woff2 font(s) are loaded into document.fonts.
 * Returns null if offline/unavailable so callers can smoothly keep Amiri Quran fallback.
 */
export async function resolveQcfAyahWithFonts(
  surahId: number,
  ayahNumber: number,
  knownPageNumber?: number
): Promise<QcfResolvedAyah | null> {
  const key = makeAyahKey(surahId, ayahNumber);
  const cached = ayahCache.get(key);
  if (cached) {
    const results = await Promise.all(
      cached.pages.map((p) => ensureQcfPageFontLoaded(p))
    );
    return results.every(Boolean) ? cached : null;
  }

  const existing = ayahInFlight.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<QcfResolvedAyah | null> => {
    const startPage = knownPageNumber ?? getPageForSurahAyah(surahId, ayahNumber);
    const wordMap = new Map<number, QcfAyahWordGlyph>();
    const endRef: { current: QcfAyahEndGlyph | null } = { current: null };
    const touchedPages = new Set<number>();

    try {
      const firstPage = await getOrFetchOfficialMushafPage(startPage);
      if (
        collectAyahTokensFromPage(firstPage, surahId, ayahNumber, wordMap, endRef)
      ) {
        touchedPages.add(firstPage.pageNumber);
      }

      // If the ayah starts near the bottom of a page and wraps onto the next page
      if (wordMap.size > 0 && !endRef.current && startPage < 604) {
        try {
          const nextPage = await getOrFetchOfficialMushafPage(startPage + 1);
          if (
            collectAyahTokensFromPage(
              nextPage,
              surahId,
              ayahNumber,
              wordMap,
              endRef
            )
          ) {
            touchedPages.add(nextPage.pageNumber);
          }
        } catch {
          // Ignore next-page lookup failure
        }
      }

      // Edge case: ayah starts on previous page
      if (wordMap.size === 0 && startPage > 1) {
        try {
          const prevPage = await getOrFetchOfficialMushafPage(startPage - 1);
          if (
            collectAyahTokensFromPage(
              prevPage,
              surahId,
              ayahNumber,
              wordMap,
              endRef
            )
          ) {
            touchedPages.add(prevPage.pageNumber);
          }
        } catch {
          // Ignore prev-page lookup failure
        }
      }
    } catch {
      return null;
    }

    if (wordMap.size === 0) return null;

    const words = Array.from(wordMap.values()).sort(
      (a, b) => a.wordPosition - b.wordPosition
    );
    const pages = Array.from(touchedPages).sort((a, b) => a - b);

    const resolved: QcfResolvedAyah = {
      surahId,
      ayahNumber,
      words,
      endMarker: endRef.current,
      pages,
    };

    const fontResults = await Promise.all(
      pages.map((p) => ensureQcfPageFontLoaded(p))
    );
    if (!fontResults.every(Boolean)) {
      return null;
    }

    ayahCache.set(key, resolved);
    return resolved;
  })().finally(() => {
    ayahInFlight.delete(key);
  });

  ayahInFlight.set(key, promise);
  return promise;
}
