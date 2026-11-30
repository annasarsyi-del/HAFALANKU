import {
  normalizeArabicSearch,
  PAGE_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';

export const QCF_FONT_CACHE_NAME = 'qcf-v2-fonts-cache';
export const MUSHAF_PAGE_CACHE_NAME = 'madinah-mushaf-qcf-v2-pages-cache-v3';

const DB_NAME = 'hafalanku-mushaf-official-v3';
const DB_VERSION = 3;
const STORE_API_PAGES = 'api_pages';
const STORE_QCF_FONTS = 'qcf_fonts';
const STORE_PAGE_META = 'page_meta';

const LEGACY_DB_NAMES = [
  'hafalanku-mushaf-offline-v2',
  'hafalanku-mushaf-offline-v1',
  'hafalanku-mushaf-offline',
];

const LEGACY_CACHE_NAMES = [
  'madinah-mushaf-qcf-v2-pages-cache',
  'hafalanku-local-assets-cache-v1',
];

export interface QuranComWord {
  id: number;
  position: number;
  char_type_name: 'word' | 'end' | string;
  code_v2?: string;
  text_uthmani?: string;
  line_number: number;
  page_number: number;
  verse_key?: string;
}

export interface QuranComVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  juz_number?: number;
  words?: QuranComWord[];
}

export interface QuranComByPageResponse {
  verses: QuranComVerse[];
  pagination?: {
    per_page?: number;
    current_page?: number;
    next_page?: number | null;
    total_pages?: number;
    total_records?: number;
  };
}

export interface QcfLineWord {
  id: number;
  dedupeKey: string;
  surahId: number;
  ayahNumber: number;
  charType: 'word' | 'end';
  wordPosition: number;
  verseWordCount: number;
  codeV2: string;
  textUthmani: string;
}

export type QcfLineSlot =
  | {
      lineNumber: number;
      kind: 'surah_header';
      surahId: number;
    }
  | {
      lineNumber: number;
      kind: 'basmalah';
      surahId: number;
    }
  | {
      lineNumber: number;
      kind: 'text';
      words: QcfLineWord[];
      centered: boolean;
    }
  | {
      lineNumber: number;
      kind: 'empty';
    };

export interface QcfMushafPageData {
  pageNumber: number;
  juz: number;
  isOpeningFrame: boolean;
  primarySurahId: number;
  surahIds: number[];
  lines: QcfLineSlot[];
}

interface StoredRawApiPageRecord {
  pageNumber: number;
  response: QuranComByPageResponse;
  jsonBytes: number;
  fontBytes: number;
  updatedAt: number;
}

export interface OfflineMushafStats {
  downloadedPages: number;
  totalBytes: number;
  cachedPageSet: Set<number>;
}

export type OfflineDownloadStatus =
  | 'idle'
  | 'downloading'
  | 'paused'
  | 'completed'
  | 'error';

export type OfflineFailureStage =
  | 'api_fetch'
  | 'api_parse'
  | 'font_fetch'
  | 'storage_write';

export interface OfflinePageFailure {
  pageNumber: number;
  stage: OfflineFailureStage;
  url: string;
  httpStatus: number | null;
  message: string;
  timestamp: number;
}

export interface OfflineDownloadSnapshot {
  status: OfflineDownloadStatus;
  downloadedPages: number;
  totalPages: number;
  totalBytes: number;
  currentPage: number | null;
  failedPages: number;
  failures: OfflinePageFailure[];
  errorMessage: string | null;
}

export function getQcfFontFamily(pageNumber: number): string {
  return `QCF_P${String(pageNumber).padStart(3, '0')}`;
}

export function getQcfFontUrl(pageNumber: number): string {
  return `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${pageNumber}.woff2`;
}

export function getQcfFontFallbackUrl(pageNumber: number): string {
  return `https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p${pageNumber}.woff2`;
}

export function getOfficialQuranApiPageUrl(
  pageNumber: number,
  paginationPage?: number
): string {
  const clamped = Math.max(1, Math.min(604, pageNumber));
  const base = `https://api.quran.com/api/v4/verses/by_page/${clamped}?words=true&word_fields=code_v2,line_number,page_number,position,text_uthmani&per_page=50`;
  return paginationPage && paginationPage > 1
    ? `${base}&page=${paginationPage}`
    : base;
}

export function formatArabicSurahTitle(
  rawName?: string,
  fallbackNumber?: number
): string {
  const trimmed = (rawName ?? '').trim();
  if (!trimmed) {
    return fallbackNumber
      ? `سُورَةُ ${toArabicIndicDigits(fallbackNumber)}`
      : 'سُورَةُ الْفَاتِحَةِ';
  }
  const normalized = normalizeArabicSearch(trimmed);
  if (normalized.startsWith('سورة') || normalized.startsWith('سوره')) {
    return trimmed;
  }
  return `سُورَةُ ${trimmed}`;
}

let legacyPurgePromise: Promise<void> | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, ms);
    promise
      .then((val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      });
  });
}

/**
 * Permanently wipes legacy IndexedDB databases, stale Cache Storage buckets,
 * and old localStorage Mushaf entries so corrupted static/fallback data can
 * never be served again. Always resolves safely with bounded timeouts so it
 * can never hang offline downloads.
 */
export function purgeCorruptLegacyMushafCaches(): Promise<void> {
  if (legacyPurgePromise) return legacyPurgePromise;

  legacyPurgePromise = (async () => {
    try {
      // 1. Purge stale localStorage Mushaf keys
      if (typeof window !== 'undefined') {
        try {
          const keysToRemove: string[] = [];
          for (let i = 0; i < window.localStorage.length; i++) {
            const key = window.localStorage.key(i);
            if (!key) continue;
            if (
              key.startsWith('quran_page_') ||
              key.startsWith('hafalanku_mushaf_') ||
              key.startsWith('mushaf_page_')
            ) {
              keysToRemove.push(key);
            }
          }
          for (const key of keysToRemove) {
            window.localStorage.removeItem(key);
          }
        } catch {
          // Ignore restricted storage errors
        }
      }

      // 2. Delete legacy IndexedDB databases (with bounded timeout)
      if (typeof indexedDB !== 'undefined') {
        await Promise.all(
          LEGACY_DB_NAMES.map((dbName) =>
            withTimeout(
              new Promise<void>((resolve) => {
                try {
                  const req = indexedDB.deleteDatabase(dbName);
                  req.onsuccess = () => resolve();
                  req.onerror = () => resolve();
                  req.onblocked = () => resolve();
                } catch {
                  resolve();
                }
              }),
              2000,
              undefined
            )
          )
        );
      }

      // 3. Delete legacy Cache Storage buckets (with bounded timeout)
      if (typeof caches !== 'undefined') {
        await Promise.all(
          LEGACY_CACHE_NAMES.map((cacheName) =>
            withTimeout(
              caches.delete(cacheName).catch(() => false),
              2000,
              false
            )
          )
        );
      }
    } catch {
      // Never allow legacy cleanup to block normal Mushaf loading/downloading
    }
  })();

  return legacyPurgePromise;
}

function parseVerseKey(
  verseKey: string | undefined,
  fallbackAyah = 1
): { surahId: number; ayahNumber: number } {
  const parts = (verseKey ?? '').split(':');
  const surahId = Number(parts[0]) || 1;
  const ayahNumber = Number(parts[1]) || fallbackAyah || 1;
  return { surahId, ayahNumber };
}

function getBaseArabicCharCount(words: QcfLineWord[]): number {
  const joined = words
    .filter((w) => w.charType !== 'end')
    .map((w) => w.textUthmani)
    .join(' ');
  return joined.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\s]/g, '')
    .length;
}

/**
 * Strictly maps official Quran.com API v4 verses into the exact 15 lines of
 * `currentPage` (Madinah Mushaf QCF V2):
 *  - Deduplicates verses and sorts strictly by (surahId ASC, verse_number ASC).
 *  - Sorts each verse's words strictly by word.position ASC.
 *  - Keeps ONLY words where Number(word.page_number) === currentPage.
 *  - Deduplicates every word by `${verse.verse_key}:${word.position}`.
 *  - Never slices, mutates, or concatenates Quranic text strings manually.
 */
export function buildQcf15LinePage(
  currentPage: number,
  verses: QuranComVerse[]
): QcfMushafPageData {
  const isOpeningFrame = currentPage === 1 || currentPage === 2;

  // Deduplicate incoming verses by canonical verse_key
  const uniqueVerseMap = new Map<string, QuranComVerse>();
  for (const verse of verses) {
    if (!verse || !verse.verse_key) continue;
    const existing = uniqueVerseMap.get(verse.verse_key);
    if (
      !existing ||
      ((verse.words?.length ?? 0) > (existing.words?.length ?? 0))
    ) {
      uniqueVerseMap.set(verse.verse_key, verse);
    }
  }

  // Sort verses strictly in canonical Quran order: surah ASC, verse_number ASC
  const sortedVerses = Array.from(uniqueVerseMap.values()).sort((a, b) => {
    const ka = parseVerseKey(a.verse_key, a.verse_number);
    const kb = parseVerseKey(b.verse_key, b.verse_number);
    if (ka.surahId !== kb.surahId) return ka.surahId - kb.surahId;
    const numA = Number(a.verse_number) || ka.ayahNumber;
    const numB = Number(b.verse_number) || kb.ayahNumber;
    if (numA !== numB) return numA - numB;
    return (Number(a.id) || 0) - (Number(b.id) || 0);
  });

  const wordLines = new Map<number, QcfLineWord[]>();
  const seenWordKeys = new Set<string>();
  const surahStarts: { surahId: number; startLine: number }[] = [];
  const nextPageSurahStarts: { surahId: number; startLine: number }[] = [];
  const surahIds: number[] = [];
  let resolvedJuz: number | null = null;

  for (const verse of sortedVerses) {
    const { surahId, ayahNumber } = parseVerseKey(
      verse.verse_key,
      verse.verse_number
    );
    const verseKey = verse.verse_key || `${surahId}:${ayahNumber}`;
    const rawWords = Array.isArray(verse.words) ? verse.words : [];
    if (rawWords.length === 0) continue;

    // Sort words strictly by word.position ASC
    const sortedWords = [...rawWords].sort(
      (a, b) => (Number(a.position) || 0) - (Number(b.position) || 0)
    );

    const totalVerseWords =
      sortedWords.filter((item) => item.char_type_name !== 'end').length || 1;

    let verseHasWordOnCurrentPage = false;

    for (const w of sortedWords) {
      const wordPage = Number(w.page_number);
      const lineNum = Number(w.line_number);
      const pos = Number(w.position);

      // Track if a new Surah's ayah 1 begins on the top lines of currentPage + 1
      // (used when Surah header sits on line 15 of currentPage)
      if (
        wordPage === currentPage + 1 &&
        ayahNumber === 1 &&
        pos === 1 &&
        Number.isInteger(lineNum) &&
        lineNum >= 1 &&
        lineNum <= 15
      ) {
        if (!nextPageSurahStarts.some((s) => s.surahId === surahId)) {
          nextPageSurahStarts.push({ surahId, startLine: lineNum });
        }
      }

      // STRICT PAGE FILTER: only include words that belong to currentPage
      if (wordPage !== currentPage) continue;
      if (!Number.isInteger(lineNum) || lineNum < 1 || lineNum > 15) continue;

      const codeV2 = typeof w.code_v2 === 'string' ? w.code_v2 : '';
      const textUthmani =
        typeof w.text_uthmani === 'string' ? w.text_uthmani : '';
      if (!codeV2 && !textUthmani) continue;

      // STRICT DEDUPLICATION: unique key `${verse.verse_key}:${word.position}`
      const dedupeKey = `${verseKey}:${pos}`;
      if (seenWordKeys.has(dedupeKey)) continue;
      seenWordKeys.add(dedupeKey);

      verseHasWordOnCurrentPage = true;

      // A Surah begins on currentPage strictly when ayah 1's first word (position === 1) lands here
      if (ayahNumber === 1 && pos === 1) {
        if (!surahStarts.some((s) => s.surahId === surahId)) {
          surahStarts.push({ surahId, startLine: lineNum });
        }
      }

      const isEnd = w.char_type_name === 'end';
      const token: QcfLineWord = {
        id: Number(w.id) || 0,
        dedupeKey,
        surahId,
        ayahNumber,
        charType: isEnd ? 'end' : 'word',
        wordPosition: isEnd ? 0 : pos,
        verseWordCount: totalVerseWords,
        codeV2,
        textUthmani,
      };

      const existingLine = wordLines.get(lineNum);
      if (existingLine) {
        existingLine.push(token);
      } else {
        wordLines.set(lineNum, [token]);
      }
    }

    if (verseHasWordOnCurrentPage) {
      if (!surahIds.includes(surahId)) {
        surahIds.push(surahId);
      }
      if (resolvedJuz === null && typeof verse.juz_number === 'number') {
        resolvedJuz = verse.juz_number;
      }
    }
  }

  const slotMap = new Map<number, QcfLineSlot>();

  for (const start of surahStarts) {
    if (start.surahId === 1) {
      if (!wordLines.has(1)) {
        slotMap.set(1, {
          lineNumber: 1,
          kind: 'surah_header',
          surahId: 1,
        });
      }
    } else if (start.surahId === 9) {
      // Surah At-Tawbah has no Basmalah
      const headerLine = start.startLine - 1;
      if (headerLine >= 1 && !wordLines.has(headerLine)) {
        slotMap.set(headerLine, {
          lineNumber: headerLine,
          kind: 'surah_header',
          surahId: 9,
        });
      }
    } else {
      const basmalahLine = start.startLine - 1;
      if (basmalahLine >= 1 && !wordLines.has(basmalahLine)) {
        slotMap.set(basmalahLine, {
          lineNumber: basmalahLine,
          kind: 'basmalah',
          surahId: start.surahId,
        });
      }
      const headerLine = start.startLine - 2;
      if (headerLine >= 1 && !wordLines.has(headerLine)) {
        slotMap.set(headerLine, {
          lineNumber: headerLine,
          kind: 'surah_header',
          surahId: start.surahId,
        });
      }
    }
  }

  // Handle Surah header (and rare Basmalah) at bottom of currentPage when the
  // next Surah's ayah 1 starts on line 1 or line 2 of currentPage + 1
  if (!isOpeningFrame && currentPage < 604) {
    const nextStart = nextPageSurahStarts[0];
    if (nextStart && nextStart.surahId !== 1) {
      if (nextStart.surahId === 9) {
        if (nextStart.startLine === 1 && !wordLines.has(15) && !slotMap.has(15)) {
          slotMap.set(15, {
            lineNumber: 15,
            kind: 'surah_header',
            surahId: 9,
          });
        }
      } else if (nextStart.startLine === 2) {
        if (!wordLines.has(15) && !slotMap.has(15)) {
          slotMap.set(15, {
            lineNumber: 15,
            kind: 'surah_header',
            surahId: nextStart.surahId,
          });
        }
      } else if (nextStart.startLine === 1) {
        if (!wordLines.has(14) && !slotMap.has(14)) {
          slotMap.set(14, {
            lineNumber: 14,
            kind: 'surah_header',
            surahId: nextStart.surahId,
          });
        }
        if (!wordLines.has(15) && !slotMap.has(15)) {
          slotMap.set(15, {
            lineNumber: 15,
            kind: 'basmalah',
            surahId: nextStart.surahId,
          });
        }
      }
    } else if (!wordLines.has(15) && !slotMap.has(15)) {
      // Offline fallback when currentPage + 1 was not cached yet
      const nextPage = PAGE_BY_NUM[currentPage + 1];
      const nextFirstAyah = nextPage?.a[0];
      if (nextFirstAyah && nextFirstAyah.n === 1 && nextFirstAyah.s !== 9) {
        slotMap.set(15, {
          lineNumber: 15,
          kind: 'surah_header',
          surahId: nextFirstAyah.s,
        });
      }
    }
  }

  const juz = resolvedJuz ?? PAGE_BY_NUM[currentPage]?.j ?? 1;
  const primarySurahId = surahIds[0] ?? PAGE_BY_NUM[currentPage]?.s[0] ?? 1;

  if (isOpeningFrame) {
    const rawContentLines: QcfLineSlot[] = [];
    for (let lineNum = 1; lineNum <= 15; lineNum++) {
      const headerOrBasmalah = slotMap.get(lineNum);
      if (headerOrBasmalah) {
        rawContentLines.push(headerOrBasmalah);
        continue;
      }
      const words = wordLines.get(lineNum);
      if (words && words.length > 0) {
        rawContentLines.push({
          lineNumber: lineNum,
          kind: 'text',
          words,
          centered: true,
        });
      }
    }

    const padTotal = Math.max(0, 15 - rawContentLines.length);
    const padTop = Math.floor(padTotal / 2);
    const padBottom = padTotal - padTop;
    const centeredGrid: QcfLineSlot[] = [];

    for (let i = 0; i < padTop; i++) {
      centeredGrid.push({ lineNumber: i + 1, kind: 'empty' });
    }
    rawContentLines.forEach((slot, idx) => {
      centeredGrid.push({ ...slot, lineNumber: padTop + idx + 1 });
    });
    for (let i = 0; i < padBottom; i++) {
      centeredGrid.push({
        lineNumber: padTop + rawContentLines.length + i + 1,
        kind: 'empty',
      });
    }

    return {
      pageNumber: currentPage,
      juz,
      isOpeningFrame: true,
      primarySurahId,
      surahIds: surahIds.length > 0 ? surahIds : [primarySurahId],
      lines: centeredGrid.slice(0, 15),
    };
  }

  const lines: QcfLineSlot[] = [];
  for (let lineNum = 1; lineNum <= 15; lineNum++) {
    const headerOrBasmalah = slotMap.get(lineNum);
    if (headerOrBasmalah) {
      lines.push(headerOrBasmalah);
      continue;
    }

    const words = wordLines.get(lineNum);
    if (!words || words.length === 0) {
      lines.push({ lineNumber: lineNum, kind: 'empty' });
      continue;
    }

    const lastWord = words[words.length - 1];
    const nextLineSlot = slotMap.get(lineNum + 1);
    const hasSurahTransitionAfter =
      nextLineSlot?.kind === 'surah_header' || nextLineSlot?.kind === 'basmalah';
    const nextPageFirstAyah =
      currentPage < 604 ? PAGE_BY_NUM[currentPage + 1]?.a[0] : null;
    const isSurahEndAtBottom =
      lineNum === 15 &&
      lastWord.charType === 'end' &&
      (currentPage === 604 ||
        nextPageSurahStarts.length > 0 ||
        (nextPageFirstAyah !== null && nextPageFirstAyah.n === 1));
    const isBottomShortClosing =
      currentPage >= 580 &&
      lastWord.charType === 'end' &&
      !wordLines.has(lineNum + 1) &&
      !slotMap.has(lineNum + 1);

    const baseChars = getBaseArabicCharCount(words);
    const wordTokenCount = words.filter((w) => w.charType !== 'end').length;
    const centered =
      wordTokenCount <= 2 ||
      ((hasSurahTransitionAfter ||
        isSurahEndAtBottom ||
        isBottomShortClosing ||
        (currentPage === 604 && lineNum >= 14)) &&
        baseChars <= 34);

    lines.push({
      lineNumber: lineNum,
      kind: 'text',
      words,
      centered,
    });
  }

  return {
    pageNumber: currentPage,
    juz,
    isOpeningFrame: false,
    primarySurahId,
    surahIds: surahIds.length > 0 ? surahIds : [primarySurahId],
    lines,
  };
}

interface StoredQcfFontRecord {
  pageNumber: number;
  buffer: ArrayBuffer;
  bytes: number;
  updatedAt: number;
}

interface StoredPageMetaRecord {
  pageNumber: number;
  jsonBytes: number;
  fontBytes: number;
  updatedAt: number;
}

class PageDownloadError extends Error {
  readonly pageNumber: number;
  readonly stage: OfflineFailureStage;
  readonly url: string;
  readonly httpStatus: number | null;
  readonly causeError?: unknown;

  constructor(params: {
    pageNumber: number;
    stage: OfflineFailureStage;
    url: string;
    httpStatus?: number | null;
    message: string;
    causeError?: unknown;
  }) {
    super(params.message);
    this.name = 'PageDownloadError';
    this.pageNumber = params.pageNumber;
    this.stage = params.stage;
    this.url = params.url;
    this.httpStatus = params.httpStatus ?? null;
    this.causeError = params.causeError;
  }
}

const MIN_VALID_FONT_BYTES = 1024;
const REQUEST_TIMEOUT_MS = 20000;

let sharedDbPromise: Promise<IDBDatabase> | null = null;

function openMushafOfflineDB(): Promise<IDBDatabase> {
  if (sharedDbPromise) return sharedDbPromise;

  sharedDbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      sharedDbPromise = null;
      reject(new Error('IndexedDB tidak tersedia pada browser ini'));
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        sharedDbPromise = null;
        reject(new Error('Koneksi IndexedDB timeout (mungkin terblokir tab lain)'));
      }
    }, 8000);

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_API_PAGES)) {
          db.createObjectStore(STORE_API_PAGES, { keyPath: 'pageNumber' });
        }
        if (!db.objectStoreNames.contains(STORE_QCF_FONTS)) {
          db.createObjectStore(STORE_QCF_FONTS, { keyPath: 'pageNumber' });
        }
        if (!db.objectStoreNames.contains(STORE_PAGE_META)) {
          db.createObjectStore(STORE_PAGE_META, { keyPath: 'pageNumber' });
        }
      };

      request.onblocked = () => {
        console.warn('[MushafOffline] IndexedDB upgrade sedang diblokir koneksi lain.');
      };

      request.onsuccess = () => {
        if (settled) {
          request.result.close();
          return;
        }
        settled = true;
        clearTimeout(timer);
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          sharedDbPromise = null;
        };
        db.onclose = () => {
          sharedDbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        sharedDbPromise = null;
        reject(
          request.error ?? new Error('Gagal membuka database IndexedDB Mushaf')
        );
      };
    } catch (err) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        sharedDbPromise = null;
        reject(err);
      }
    }
  });

  return sharedDbPromise;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = init.signal;

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      const abortErr = new Error('Unduhan dijeda');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (timedOut) {
      throw new Error(`Permintaan timeout (${Math.round(timeoutMs / 1000)} dtk)`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function isAbortError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name?: string }).name === 'AbortError'
  );
}

function extractErrorName(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'name' in err) {
    return String((err as { name?: string }).name ?? '');
  }
  return '';
}

function isStorageFatalError(err: unknown): boolean {
  const target = err instanceof PageDownloadError ? err.causeError ?? err : err;
  const name = extractErrorName(target);
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    name === 'QuotaExceededError' ||
    name === 'SecurityError' ||
    msg.includes('QuotaExceededError') ||
    msg.includes('IndexedDB tidak tersedia') ||
    msg.includes('Penyimpanan perangkat penuh')
  );
}

/**
 * Strips unused word fields (English translations, transliterations, audio URLs)
 * from raw Quran.com API v4 responses before persisting to IndexedDB.
 * Cuts JSON storage ~80% (~28 MB -> ~5 MB) while preserving 100% of fields
 * required for authentic 15-line QCF V2 Madinah Mushaf rendering.
 */
function compactRawApiResponse(
  response: QuranComByPageResponse
): QuranComByPageResponse {
  const verses: QuranComVerse[] = (response.verses ?? []).map((v) => ({
    id: v.id,
    verse_number: v.verse_number,
    verse_key: v.verse_key,
    juz_number: v.juz_number,
    words: Array.isArray(v.words)
      ? v.words.map((w) => ({
          id: w.id,
          position: w.position,
          char_type_name: w.char_type_name,
          code_v2: w.code_v2,
          text_uthmani: w.text_uthmani,
          line_number: w.line_number,
          page_number: w.page_number,
          verse_key: w.verse_key,
        }))
      : [],
  }));
  return {
    verses,
    pagination: response.pagination,
  };
}

/**
 * Validates that a cached raw Quran.com API v4 record contains valid verses
 * with numeric `page_number` and `position` word fields.
 */
function isValidRawApiResponse(
  response: QuranComByPageResponse | undefined | null
): response is QuranComByPageResponse {
  if (!response || !Array.isArray(response.verses) || response.verses.length === 0) {
    return false;
  }
  const sampleWord = response.verses.find(
    (v) => Array.isArray(v.words) && v.words.length > 0
  )?.words?.[0];
  if (!sampleWord) return false;
  return (
    typeof sampleWord.page_number === 'number' &&
    typeof sampleWord.line_number === 'number' &&
    typeof sampleWord.position === 'number'
  );
}

export async function readRawApiPageFromIDB(
  pageNumber: number
): Promise<StoredRawApiPageRecord | null> {
  try {
    const db = await openMushafOfflineDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_API_PAGES, 'readonly');
      const store = tx.objectStore(STORE_API_PAGES);
      const req = store.get(pageNumber);
      req.onsuccess = () => {
        const rec = req.result as StoredRawApiPageRecord | undefined;
        if (rec && isValidRawApiResponse(rec.response)) {
          resolve(rec);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function writeRawApiPageToIDB(
  pageNumber: number,
  response: QuranComByPageResponse,
  jsonBytes = 0,
  fontBytes = 0,
  options?: { throwOnError?: boolean }
): Promise<void> {
  try {
    const db = await openMushafOfflineDB();
    const compact = compactRawApiResponse(response);
    const resolvedJsonBytes =
      jsonBytes > 0 ? jsonBytes : JSON.stringify(compact).length;
    const now = Date.now();
    const hasMeta = db.objectStoreNames.contains(STORE_PAGE_META);
    const stores = hasMeta ? [STORE_API_PAGES, STORE_PAGE_META] : [STORE_API_PAGES];

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');
      const pageStore = tx.objectStore(STORE_API_PAGES);
      const existingReq = pageStore.get(pageNumber);
      existingReq.onsuccess = () => {
        const prev = existingReq.result as StoredRawApiPageRecord | undefined;
        const finalFontBytes = fontBytes > 0 ? fontBytes : prev?.fontBytes || 0;

        pageStore.put({
          pageNumber,
          response: compact,
          jsonBytes: resolvedJsonBytes,
          fontBytes: finalFontBytes,
          updatedAt: now,
        } satisfies StoredRawApiPageRecord);

        if (hasMeta) {
          tx.objectStore(STORE_PAGE_META).put({
            pageNumber,
            jsonBytes: resolvedJsonBytes,
            fontBytes: finalFontBytes,
            updatedAt: now,
          } satisfies StoredPageMetaRecord);
        }
      };
      existingReq.onerror = () => {
        pageStore.put({
          pageNumber,
          response: compact,
          jsonBytes: resolvedJsonBytes,
          fontBytes,
          updatedAt: now,
        } satisfies StoredRawApiPageRecord);

        if (hasMeta) {
          tx.objectStore(STORE_PAGE_META).put({
            pageNumber,
            jsonBytes: resolvedJsonBytes,
            fontBytes,
            updatedAt: now,
          } satisfies StoredPageMetaRecord);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transaksi IndexedDB gagal'));
      tx.onabort = () => reject(tx.error ?? new Error('Transaksi IndexedDB dibatalkan'));
    });
  } catch (err) {
    if (options?.throwOnError) {
      throw err;
    }
    // Ignore background IDB storage errors in private browsing modes
  }
}

/**
 * Atomically writes BOTH the compacted Quran.com page JSON and the QCF V2 `.woff2`
 * font binary (plus lightweight byte metadata) in ONE IndexedDB transaction.
 * Either the complete page commits to disk or nothing partial is written, making
 * progress counter rollbacks impossible.
 */
async function saveCompleteMushafPageAtomically(
  pageNumber: number,
  response: QuranComByPageResponse,
  jsonBytes: number,
  fontBuffer: ArrayBuffer
): Promise<{ jsonBytes: number; fontBytes: number }> {
  const compact = compactRawApiResponse(response);
  const compactJsonBytes =
    jsonBytes > 0 ? Math.min(jsonBytes, JSON.stringify(compact).length) : JSON.stringify(compact).length;
  const safeFontCopy = fontBuffer.slice(0);
  const fontBytes = safeFontCopy.byteLength;
  const now = Date.now();

  try {
    const db = await openMushafOfflineDB();
    const stores = [STORE_API_PAGES, STORE_QCF_FONTS];
    const hasMeta = db.objectStoreNames.contains(STORE_PAGE_META);
    if (hasMeta) stores.push(STORE_PAGE_META);

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');

      tx.objectStore(STORE_API_PAGES).put({
        pageNumber,
        response: compact,
        jsonBytes: compactJsonBytes,
        fontBytes,
        updatedAt: now,
      } satisfies StoredRawApiPageRecord);

      tx.objectStore(STORE_QCF_FONTS).put({
        pageNumber,
        buffer: safeFontCopy,
        bytes: fontBytes,
        updatedAt: now,
      } satisfies StoredQcfFontRecord);

      if (hasMeta) {
        tx.objectStore(STORE_PAGE_META).put({
          pageNumber,
          jsonBytes: compactJsonBytes,
          fontBytes,
          updatedAt: now,
        } satisfies StoredPageMetaRecord);
      }

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(
          tx.error ??
            new Error(`Transaksi IndexedDB gagal untuk halaman ${pageNumber}`)
        );
      tx.onabort = () =>
        reject(
          tx.error ??
            new Error(`Transaksi IndexedDB dibatalkan untuk halaman ${pageNumber}`)
        );
    });

    rawApiMemoryCache.set(pageNumber, compact);
    return { jsonBytes: compactJsonBytes, fontBytes };
  } catch (err) {
    const errName = extractErrorName(err);
    const baseMsg = err instanceof Error ? err.message : String(err ?? 'Unknown IDB error');
    throw new PageDownloadError({
      pageNumber,
      stage: 'storage_write',
      url: `indexeddb://${DB_NAME}/page/${pageNumber}`,
      httpStatus: null,
      message: errName ? `${errName}: ${baseMsg}` : baseMsg,
      causeError: err,
    });
  }
}

export async function readQcfFontFromIDB(
  pageNumber: number
): Promise<ArrayBuffer | null> {
  try {
    const db = await openMushafOfflineDB();
    if (!db.objectStoreNames.contains(STORE_QCF_FONTS)) return null;
    return await new Promise<ArrayBuffer | null>((resolve) => {
      const tx = db.transaction(STORE_QCF_FONTS, 'readonly');
      const store = tx.objectStore(STORE_QCF_FONTS);
      const req = store.get(pageNumber);
      req.onsuccess = () => {
        const rec = req.result as StoredQcfFontRecord | undefined;
        if (
          rec &&
          rec.buffer instanceof ArrayBuffer &&
          rec.buffer.byteLength >= MIN_VALID_FONT_BYTES
        ) {
          resolve(rec.buffer);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeQcfFontToIDB(
  pageNumber: number,
  buffer: ArrayBuffer
): Promise<void> {
  const db = await openMushafOfflineDB();
  if (!db.objectStoreNames.contains(STORE_QCF_FONTS)) {
    throw new Error('Object store font IndexedDB tidak ditemukan');
  }
  const safeCopy = buffer.slice(0);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_QCF_FONTS, 'readwrite');
    const store = tx.objectStore(STORE_QCF_FONTS);
    const record: StoredQcfFontRecord = {
      pageNumber,
      buffer: safeCopy,
      bytes: safeCopy.byteLength,
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('Gagal menyimpan font ke IndexedDB'));
    tx.onabort = () =>
      reject(tx.error ?? new Error('Penyimpanan font ke IndexedDB dibatalkan'));
  });
}

async function getAllNumericKeysFromStore(storeName: string): Promise<Set<number>> {
  const keySet = new Set<number>();
  try {
    const db = await openMushafOfflineDB();
    if (!db.objectStoreNames.contains(storeName)) return keySet;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = Array.isArray(req.result) ? req.result : [];
        for (const key of keys) {
          const num = Number(key);
          if (num >= 1 && num <= 604) {
            keySet.add(num);
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB inspection error
  }
  return keySet;
}

async function getPageMetaMapFromIDB(): Promise<Map<number, StoredPageMetaRecord>> {
  const metaMap = new Map<number, StoredPageMetaRecord>();
  try {
    const db = await openMushafOfflineDB();
    if (!db.objectStoreNames.contains(STORE_PAGE_META)) return metaMap;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_PAGE_META, 'readonly');
      const store = tx.objectStore(STORE_PAGE_META);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result)
          ? (req.result as StoredPageMetaRecord[])
          : [];
        for (const item of list) {
          if (item && item.pageNumber >= 1 && item.pageNumber <= 604) {
            metaMap.set(item.pageNumber, item);
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
  return metaMap;
}

export async function updateMushafPageFontBytesInIDB(
  pageNumber: number,
  fontBytes: number
): Promise<void> {
  if (fontBytes <= 0) return;
  try {
    const db = await openMushafOfflineDB();
    const hasMeta = db.objectStoreNames.contains(STORE_PAGE_META);
    const stores = hasMeta ? [STORE_API_PAGES, STORE_PAGE_META] : [STORE_API_PAGES];
    await new Promise<void>((resolve) => {
      const tx = db.transaction(stores, 'readwrite');
      const store = tx.objectStore(STORE_API_PAGES);
      const req = store.get(pageNumber);
      req.onsuccess = () => {
        const rec = req.result as StoredRawApiPageRecord | undefined;
        if (rec && rec.fontBytes !== fontBytes) {
          const now = Date.now();
          store.put({
            ...rec,
            fontBytes,
            updatedAt: now,
          });
          if (hasMeta) {
            tx.objectStore(STORE_PAGE_META).put({
              pageNumber,
              jsonBytes: rec.jsonBytes || 8500,
              fontBytes,
              updatedAt: now,
            } satisfies StoredPageMetaRecord);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

const rawApiMemoryCache = new Map<number, QuranComByPageResponse>();
const inflightRawApiRequests = new Map<
  number,
  Promise<{ response: QuranComByPageResponse; jsonBytes: number }>
>();

/**
 * Fetches official Quran.com API v4 JSON for `pageNumber` (throwing typed
 * `PageDownloadError` with URL and HTTP status on failure) and optionally stores
 * the compacted API JSON into IndexedDB.
 */
export async function fetchAndStoreRawApiPage(
  pageNumber: number,
  signal?: AbortSignal,
  options?: { skipIdbWrite?: boolean }
): Promise<{ response: QuranComByPageResponse; jsonBytes: number }> {
  const clamped = Math.max(1, Math.min(604, pageNumber));

  const existingInflight = inflightRawApiRequests.get(clamped);
  if (existingInflight && !signal && !options?.skipIdbWrite) {
    return existingInflight;
  }

  const run = (async (): Promise<{
    response: QuranComByPageResponse;
    jsonBytes: number;
  }> => {
    const firstUrl = getOfficialQuranApiPageUrl(clamped);
    let response: Response;
    try {
      response = await fetchWithTimeout(firstUrl, { mode: 'cors', signal });
    } catch (err) {
      if (isAbortError(err)) throw err;
      throw new PageDownloadError({
        pageNumber: clamped,
        stage: 'api_fetch',
        url: firstUrl,
        httpStatus: null,
        message: err instanceof Error ? err.message : String(err),
        causeError: err,
      });
    }

    if (!response.ok) {
      throw new PageDownloadError({
        pageNumber: clamped,
        stage: 'api_fetch',
        url: firstUrl,
        httpStatus: response.status,
        message: `Quran.com API mengembalikan HTTP ${response.status} (${response.statusText || 'Error'})`,
      });
    }

    let rawText: string;
    let json: QuranComByPageResponse;
    try {
      rawText = await response.text();
      json = JSON.parse(rawText) as QuranComByPageResponse;
    } catch (err) {
      if (isAbortError(err)) throw err;
      throw new PageDownloadError({
        pageNumber: clamped,
        stage: 'api_parse',
        url: firstUrl,
        httpStatus: response.status,
        message: `Gagal mem-parse JSON ayat: ${err instanceof Error ? err.message : String(err)}`,
        causeError: err,
      });
    }

    if (!isValidRawApiResponse(json)) {
      throw new PageDownloadError({
        pageNumber: clamped,
        stage: 'api_parse',
        url: firstUrl,
        httpStatus: response.status,
        message: 'Struktur data Quran.com API v4 tidak lengkap (verses/words kosong)',
      });
    }

    const allVerses: QuranComVerse[] = [...json.verses];
    const totalPages = json.pagination?.total_pages ?? 1;
    for (let p = 2; p <= totalPages; p++) {
      const nextUrl = getOfficialQuranApiPageUrl(clamped, p);
      let nextRes: Response;
      try {
        nextRes = await fetchWithTimeout(nextUrl, { mode: 'cors', signal });
      } catch (err) {
        if (isAbortError(err)) throw err;
        throw new PageDownloadError({
          pageNumber: clamped,
          stage: 'api_fetch',
          url: nextUrl,
          httpStatus: null,
          message: err instanceof Error ? err.message : String(err),
          causeError: err,
        });
      }
      if (!nextRes.ok) {
        throw new PageDownloadError({
          pageNumber: clamped,
          stage: 'api_fetch',
          url: nextUrl,
          httpStatus: nextRes.status,
          message: `Quran.com API pagination #${p} HTTP ${nextRes.status}`,
        });
      }
      const nextText = await nextRes.text();
      const nextJson = JSON.parse(nextText) as QuranComByPageResponse;
      if (Array.isArray(nextJson.verses)) {
        allVerses.push(...nextJson.verses);
      }
    }

    const compactedResponse = compactRawApiResponse({
      verses: allVerses,
      pagination: json.pagination,
    });
    const jsonBytes = JSON.stringify(compactedResponse).length;

    rawApiMemoryCache.set(clamped, compactedResponse);
    if (!options?.skipIdbWrite) {
      await writeRawApiPageToIDB(clamped, compactedResponse, jsonBytes);
    }
    return { response: compactedResponse, jsonBytes };
  })();

  if (!signal && !options?.skipIdbWrite) {
    inflightRawApiRequests.set(clamped, run);
  }

  try {
    return await run;
  } finally {
    if (!signal && !options?.skipIdbWrite) {
      inflightRawApiRequests.delete(clamped);
    }
  }
}

/**
 * Reads a raw official API page from memory -> IndexedDB -> Quran.com API v4.
 */
async function getOrFetchRawApiPage(
  pageNumber: number,
  options?: { allowNetwork?: boolean; signal?: AbortSignal }
): Promise<QuranComByPageResponse | null> {
  const clamped = Math.max(1, Math.min(604, pageNumber));

  const mem = rawApiMemoryCache.get(clamped);
  if (mem) return mem;

  const idbRecord = await readRawApiPageFromIDB(clamped);
  if (idbRecord) {
    rawApiMemoryCache.set(clamped, idbRecord.response);
    return idbRecord.response;
  }

  if (options?.allowNetwork === false) {
    return null;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  const { response } = await fetchAndStoreRawApiPage(clamped, options?.signal);
  return response;
}

/**
 * Loads `pageNumber` strictly from official Quran.com API v4 (cached in IndexedDB).
 */
export async function getOrFetchOfficialMushafPage(
  pageNumber: number,
  signal?: AbortSignal
): Promise<QcfMushafPageData> {
  await purgeCorruptLegacyMushafCaches();
  const clamped = Math.max(1, Math.min(604, pageNumber));

  const [prevRes, currRes, nextRes] = await Promise.all([
    clamped > 1
      ? getOrFetchRawApiPage(clamped - 1, { signal }).catch(() => null)
      : Promise.resolve(null),
    getOrFetchRawApiPage(clamped, { signal }),
    clamped < 604
      ? getOrFetchRawApiPage(clamped + 1, { signal }).catch(() => null)
      : Promise.resolve(null),
  ]);

  if (!currRes) {
    throw new Error(
      `Halaman ${clamped} belum tersimpan di perangkat dan membutuhkan koneksi internet untuk memuat dari Quran.com API v4.`
    );
  }

  const combinedVerses: QuranComVerse[] = [
    ...(prevRes?.verses ?? []),
    ...currRes.verses,
    ...(nextRes?.verses ?? []),
  ];

  return buildQcf15LinePage(clamped, combinedVerses);
}

export async function getCachedQcfFontPageSet(): Promise<Set<number>> {
  const [idbPages, legacyCachePages] = await Promise.all([
    getAllNumericKeysFromStore(STORE_QCF_FONTS),
    (async (): Promise<Set<number>> => {
      const set = new Set<number>();
      if (typeof caches === 'undefined') return set;
      try {
        const cache = await caches.open(QCF_FONT_CACHE_NAME);
        const keys = await cache.keys();
        for (const req of keys) {
          const match = /\/p(\d+)\.woff2(?:$|\?)/i.exec(req.url);
          if (match) {
            const pageNum = Number(match[1]);
            if (pageNum >= 1 && pageNum <= 604) {
              set.add(pageNum);
            }
          }
        }
      } catch {
        // Ignore cache inspection error (e.g. sandboxed iframe)
      }
      return set;
    })(),
  ]);

  const combined = new Set<number>(idbPages);
  for (const p of legacyCachePages) {
    combined.add(p);
  }
  return combined;
}

/**
 * Fast, low-memory inspection of offline Mushaf storage using `getAllKeys()`
 * instead of loading all 604 JSON payloads into RAM.
 */
export async function getOfflineMushafStats(): Promise<OfflineMushafStats> {
  await purgeCorruptLegacyMushafCaches();

  const [apiPageKeys, fontPageSet, metaMap] = await Promise.all([
    getAllNumericKeysFromStore(STORE_API_PAGES),
    getCachedQcfFontPageSet(),
    getPageMetaMapFromIDB(),
  ]);

  const completePageSet = new Set<number>();
  let totalBytes = 0;

  for (const pageNum of apiPageKeys) {
    const meta = metaMap.get(pageNum);
    totalBytes += meta?.jsonBytes ?? 8500;
    if (fontPageSet.has(pageNum)) {
      completePageSet.add(pageNum);
      totalBytes += meta?.fontBytes ?? 125000;
    }
  }

  return {
    downloadedPages: completePageSet.size,
    totalBytes,
    cachedPageSet: completePageSet,
  };
}

export async function clearAllOfflineMushafData(): Promise<void> {
  rawApiMemoryCache.clear();
  try {
    const db = await openMushafOfflineDB();
    const stores = [STORE_API_PAGES];
    if (db.objectStoreNames.contains(STORE_QCF_FONTS)) {
      stores.push(STORE_QCF_FONTS);
    }
    if (db.objectStoreNames.contains(STORE_PAGE_META)) {
      stores.push(STORE_PAGE_META);
    }
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');
      for (const s of stores) {
        tx.objectStore(s).clear();
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }

  if (typeof caches !== 'undefined') {
    try {
      await caches.delete(QCF_FONT_CACHE_NAME);
      await caches.delete(MUSHAF_PAGE_CACHE_NAME);
      for (const legacyName of LEGACY_CACHE_NAMES) {
        await caches.delete(legacyName);
      }
    } catch {
      // Ignore
    }
  }
}

/**
 * Downloads (or loads from IndexedDB / legacy Cache Storage) the QCF V2 `.woff2`
 * font binary for `pageNumber`. Throws `PageDownloadError` with exact URL and
 * HTTP status on failure.
 */
async function fetchQcfV2FontBuffer(
  pageNumber: number,
  signal?: AbortSignal
): Promise<{ bytes: number; buffer: ArrayBuffer; fromLocal: boolean }> {
  const clamped = Math.max(1, Math.min(604, pageNumber));
  const primaryUrl = getQcfFontUrl(clamped);
  const fallbackUrl = getQcfFontFallbackUrl(clamped);

  // 1. Check IndexedDB primary font store first (zero SW/Cache Storage contention)
  const idbBuffer = await readQcfFontFromIDB(clamped);
  if (idbBuffer) {
    return { bytes: idbBuffer.byteLength, buffer: idbBuffer, fromLocal: true };
  }

  // 2. Check legacy Cache Storage (migrating seamlessly if already cached there)
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(QCF_FONT_CACHE_NAME);
      const cachedRes = await cache.match(primaryUrl);
      if (cachedRes && cachedRes.ok && cachedRes.type !== 'opaque') {
        const buffer = await cachedRes.arrayBuffer();
        if (buffer.byteLength >= MIN_VALID_FONT_BYTES) {
          return { bytes: buffer.byteLength, buffer, fromLocal: true };
        }
        await cache.delete(primaryUrl).catch(() => false);
      } else if (cachedRes) {
        await cache.delete(primaryUrl).catch(() => false);
      }
    } catch {
      // Fall through to network
    }
  }

  // 3. Fetch font binary from primary CDN, falling back to mirror CDN on failure
  let lastError: PageDownloadError | null = null;

  for (const candidateUrl of [primaryUrl, fallbackUrl]) {
    try {
      const netRes = await fetchWithTimeout(candidateUrl, {
        mode: 'cors',
        signal,
      });
      if (!netRes.ok) {
        throw new PageDownloadError({
          pageNumber: clamped,
          stage: 'font_fetch',
          url: candidateUrl,
          httpStatus: netRes.status,
          message: `Font QCF V2 HTTP ${netRes.status} (${netRes.statusText || 'Error'})`,
        });
      }
      const arr = await netRes.arrayBuffer();
      if (arr.byteLength < MIN_VALID_FONT_BYTES) {
        throw new PageDownloadError({
          pageNumber: clamped,
          stage: 'font_fetch',
          url: candidateUrl,
          httpStatus: netRes.status,
          message: `File font QCF V2 tidak valid (${arr.byteLength} byte)`,
        });
      }
      return { bytes: arr.byteLength, buffer: arr, fromLocal: false };
    } catch (err) {
      if (isAbortError(err)) throw err;
      if (err instanceof PageDownloadError) {
        lastError = err;
      } else {
        lastError = new PageDownloadError({
          pageNumber: clamped,
          stage: 'font_fetch',
          url: candidateUrl,
          httpStatus: null,
          message: err instanceof Error ? err.message : String(err),
          causeError: err,
        });
      }
    }
  }

  throw (
    lastError ??
    new PageDownloadError({
      pageNumber: clamped,
      stage: 'font_fetch',
      url: primaryUrl,
      httpStatus: null,
      message: `Gagal mengunduh font QCF V2 halaman ${clamped}`,
    })
  );
}

/**
 * Ensures the QCF V2 `.woff2` font for a single page is permanently stored in
 * IndexedDB (`qcf_fonts`) and returns its byte size + `ArrayBuffer`.
 */
export async function cacheQcfV2Font(
  pageNumber: number,
  signal?: AbortSignal,
  options?: { requirePersist?: boolean; skipIdbMetaUpdate?: boolean }
): Promise<{ bytes: number; buffer: ArrayBuffer }> {
  const clamped = Math.max(1, Math.min(604, pageNumber));
  const { bytes, buffer, fromLocal } = await fetchQcfV2FontBuffer(clamped, signal);

  if (!fromLocal) {
    try {
      await writeQcfFontToIDB(clamped, buffer);
    } catch (idbErr) {
      console.error(
        `[MushafOffline] Penyimpanan font p${clamped} ke IndexedDB gagal:`,
        idbErr
      );
      if (options?.requirePersist) {
        const errName = extractErrorName(idbErr);
        const msg = idbErr instanceof Error ? idbErr.message : String(idbErr);
        throw new PageDownloadError({
          pageNumber: clamped,
          stage: 'storage_write',
          url: `indexeddb://${DB_NAME}/${STORE_QCF_FONTS}/${clamped}`,
          httpStatus: null,
          message: errName ? `${errName}: ${msg}` : msg,
          causeError: idbErr,
        });
      }
    }
  }

  if (!options?.skipIdbMetaUpdate) {
    void updateMushafPageFontBytesInIDB(clamped, bytes);
  }

  return { bytes, buffer };
}

export function formatStorageSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ============================================================================
 * Singleton Background Batch Downloader for All 604 Pages (Official API v4 + QCF V2)
 * ============================================================================ */

export const MUSHAF_OFFLINE_COMPLETED_KEY = 'mushaf_offline_completed';

function readOfflineCompletedFlag(): boolean {
  try {
    return (
      typeof localStorage !== 'undefined' &&
      localStorage.getItem(MUSHAF_OFFLINE_COMPLETED_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

function syncOfflineCompletedFlag(isComplete: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (isComplete) {
      localStorage.setItem(MUSHAF_OFFLINE_COMPLETED_KEY, 'true');
    } else {
      localStorage.removeItem(MUSHAF_OFFLINE_COMPLETED_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const err = new Error('Unduhan dijeda');
      err.name = 'AbortError';
      reject(err);
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const err = new Error('Unduhan dijeda');
      err.name = 'AbortError';
      reject(err);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function toOfflinePageFailure(
  pageNumber: number,
  err: unknown
): OfflinePageFailure {
  if (err instanceof PageDownloadError) {
    return {
      pageNumber: err.pageNumber,
      stage: err.stage,
      url: err.url,
      httpStatus: err.httpStatus,
      message: err.message,
      timestamp: Date.now(),
    };
  }
  return {
    pageNumber,
    stage: 'api_fetch',
    url: getOfficialQuranApiPageUrl(pageNumber),
    httpStatus: null,
    message: err instanceof Error ? err.message : String(err ?? 'Kesalahan tidak diketahui'),
    timestamp: Date.now(),
  };
}

type DownloadListener = (snapshot: OfflineDownloadSnapshot) => void;

class MushafOfflineDownloadManager {
  private snapshot: OfflineDownloadSnapshot = (() => {
    const flaggedComplete = readOfflineCompletedFlag();
    return {
      status: flaggedComplete ? 'completed' : 'idle',
      downloadedPages: flaggedComplete ? 604 : 0,
      totalPages: 604,
      totalBytes: 0,
      currentPage: null,
      failedPages: 0,
      failures: [],
      errorMessage: null,
    };
  })();

  private listeners = new Set<DownloadListener>();
  private abortController: AbortController | null = null;
  private isRunning = false;
  private initialized = false;

  subscribe(listener: DownloadListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    if (!this.initialized) {
      this.initialized = true;
      void this.refreshStats();
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): OfflineDownloadSnapshot {
    return this.snapshot;
  }

  private emit(partial: Partial<OfflineDownloadSnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  async refreshStats(): Promise<OfflineMushafStats> {
    const stats = await getOfflineMushafStats();
    const isComplete = stats.downloadedPages >= 604;
    syncOfflineCompletedFlag(isComplete);

    // Never overwrite live in-flight progress while batch download is running
    if (this.isRunning) {
      return stats;
    }

    this.emit({
      downloadedPages: stats.downloadedPages,
      totalBytes: stats.totalBytes,
      status: isComplete
        ? 'completed'
        : this.snapshot.status === 'completed'
          ? 'idle'
          : this.snapshot.status,
      failures: isComplete ? [] : this.snapshot.failures,
      failedPages: isComplete ? 0 : this.snapshot.failedPages,
      errorMessage: isComplete ? null : this.snapshot.errorMessage,
    });
    return stats;
  }

  async startDownloadAll(): Promise<void> {
    // Guard synchronously against double-clicks before any async work
    if (this.isRunning) return;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.emit({
        status: 'error',
        errorMessage:
          'Perangkat sedang offline. Hubungkan ke internet untuk mengunduh Mushaf.',
      });
      return;
    }

    this.isRunning = true;
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    // Request persistent browser storage so mobile browsers won't evict saved pages
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      void navigator.storage.persist().catch(() => false);
    }

    // Immediately reflect active state in UI on button click
    this.emit({
      status: 'downloading',
      currentPage: null,
      failedPages: 0,
      failures: [],
      errorMessage: null,
    });

    let fatalError: string | null = null;
    const failureMap = new Map<number, OfflinePageFailure>();
    let lastFailure: OfflinePageFailure | null = null;

    // Keep track of committed pages in memory — ONLY updated AFTER atomic IDB commit!
    let committedPageSet = new Set<number>();
    let committedBytes = this.snapshot.totalBytes;

    try {
      await purgeCorruptLegacyMushafCaches();

      const initialStats = await getOfflineMushafStats();
      committedPageSet = new Set(initialStats.cachedPageSet);
      committedBytes = initialStats.totalBytes;

      const missingPages: number[] = [];
      for (let p = 1; p <= 604; p++) {
        if (!committedPageSet.has(p)) {
          missingPages.push(p);
        }
      }

      if (missingPages.length === 0) {
        syncOfflineCompletedFlag(true);
        this.emit({
          status: 'completed',
          downloadedPages: 604,
          totalBytes: committedBytes,
          currentPage: null,
          failedPages: 0,
          failures: [],
          errorMessage: null,
        });
        return;
      }

      syncOfflineCompletedFlag(false);
      this.emit({
        status: 'downloading',
        downloadedPages: committedPageSet.size,
        totalBytes: committedBytes,
        currentPage: missingPages[0],
        failedPages: 0,
        failures: [],
        errorMessage: null,
      });

      const CONCURRENCY = 3;
      const MAX_RETRIES = 2;
      const MAX_CONSECUTIVE_FAILURES = 10;
      let cursor = 0;
      let consecutiveFailures = 0;

      const downloadAndCommitSinglePage = async (
        pageNum: number
      ): Promise<number> => {
        const [{ response, jsonBytes }, { buffer: fontBuffer }] =
          await Promise.all([
            fetchAndStoreRawApiPage(pageNum, signal, { skipIdbWrite: true }),
            fetchQcfV2FontBuffer(pageNum, signal),
          ]);

        // Single atomic IndexedDB transaction commits API JSON + QCF V2 font + meta together
        const saved = await saveCompleteMushafPageAtomically(
          pageNum,
          response,
          jsonBytes,
          fontBuffer
        );

        return saved.jsonBytes + saved.fontBytes;
      };

      const worker = async () => {
        while (!signal.aborted && !fatalError) {
          const idx = cursor++;
          if (idx >= missingPages.length) return;
          const pageNum = missingPages[idx];

          let succeeded = false;
          let lastErr: unknown = null;

          for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            if (signal.aborted || fatalError) return;
            try {
              const addedBytes = await downloadAndCommitSinglePage(pageNum);

              // Only update progress AFTER IndexedDB tx.oncomplete succeeded
              committedPageSet.add(pageNum);
              committedBytes += addedBytes;
              failureMap.delete(pageNum);
              consecutiveFailures = 0;
              succeeded = true;

              this.emit({
                status: 'downloading',
                downloadedPages: committedPageSet.size,
                totalBytes: committedBytes,
                currentPage: pageNum,
                failedPages: failureMap.size,
                failures: Array.from(failureMap.values()),
              });
              break;
            } catch (err) {
              if (signal.aborted || isAbortError(err)) {
                return;
              }
              lastErr = err;

              if (typeof navigator !== 'undefined' && !navigator.onLine) {
                const failure = toOfflinePageFailure(pageNum, err);
                failureMap.set(pageNum, failure);
                lastFailure = failure;
                fatalError =
                  'Koneksi internet terputus. Halaman yang sudah tersimpan tetap aman — silakan lanjutkan saat online.';
                console.error(
                  `[MushafOffline][OFFLINE] Hal. ${failure.pageNumber} | stage=${failure.stage} | url=${failure.url} | error=${failure.message}`,
                  err
                );
                return;
              }

              if (isStorageFatalError(err)) {
                const failure = toOfflinePageFailure(pageNum, err);
                failureMap.set(pageNum, failure);
                lastFailure = failure;
                fatalError = `Penyimpanan perangkat bermasalah di Hal. ${pageNum} (${failure.message}). Pastikan ruang penyimpanan cukup dan mode privat tidak memblokir IndexedDB.`;
                console.error(
                  `[MushafOffline][STORAGE_FATAL] Hal. ${failure.pageNumber} | stage=${failure.stage} | url=${failure.url} | error=${failure.message}`,
                  err
                );
                return;
              }

              if (attempt < MAX_RETRIES) {
                const isRateLimited =
                  err instanceof PageDownloadError && err.httpStatus === 429;
                const delayMs = isRateLimited
                  ? 2500 * (attempt + 1)
                  : 600 * (attempt + 1);
                try {
                  await sleepWithAbort(delayMs, signal);
                } catch {
                  return;
                }
              }
            }
          }

          if (!succeeded && !signal.aborted && !fatalError) {
            const failure = toOfflinePageFailure(pageNum, lastErr);
            failureMap.set(pageNum, failure);
            lastFailure = failure;
            consecutiveFailures += 1;

            console.error(
              `[MushafOffline][FAIL] Hal. ${failure.pageNumber} | stage=${failure.stage} | status=${failure.httpStatus ?? 'NETWORK'} | url=${failure.url} | error=${failure.message}`,
              lastErr
            );

            this.emit({
              status: 'downloading',
              downloadedPages: committedPageSet.size,
              totalBytes: committedBytes,
              currentPage: pageNum,
              failedPages: failureMap.size,
              failures: Array.from(failureMap.values()),
            });

            if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
              fatalError = `Unduhan berhenti setelah ${MAX_CONSECUTIVE_FAILURES} kegagalan beruntun (terakhir Hal. ${failure.pageNumber} · ${failure.httpStatus ? `HTTP ${failure.httpStatus}` : failure.stage}: ${failure.message}). Progress tersimpan tetap aman — silakan coba lanjutkan.`;
              return;
            }
          }
        }
      };

      await Promise.all(
        Array.from(
          { length: Math.min(CONCURRENCY, missingPages.length) },
          () => worker()
        )
      );
    } catch (unexpectedErr) {
      if (!signal.aborted && !isAbortError(unexpectedErr)) {
        const detail =
          unexpectedErr instanceof Error
            ? unexpectedErr.message
            : String(unexpectedErr ?? 'Kesalahan tidak diketahui');
        fatalError = `Gagal menjalankan unduhan Mushaf offline: ${detail}`;
        console.error(
          '[MushafOffline][UNEXPECTED] Error di startDownloadAll:',
          unexpectedErr
        );
      }
    } finally {
      this.isRunning = false;
      const wasAborted = signal.aborted;
      this.abortController = null;

      let latestStats: OfflineMushafStats;
      try {
        latestStats = await getOfflineMushafStats();
      } catch (statsErr) {
        console.error('[MushafOffline] Gagal membaca statistik akhir:', statsErr);
        latestStats = {
          downloadedPages: committedPageSet.size,
          totalBytes: committedBytes,
          cachedPageSet: committedPageSet,
        };
      }

      const finalFailures = Array.from(failureMap.values()).sort(
        (a, b) => a.pageNumber - b.pageNumber
      );

      if (finalFailures.length > 0) {
        console.warn(
          `[MushafOffline] Ringkasan ${finalFailures.length} halaman gagal (${latestStats.downloadedPages}/604 tersimpan):`
        );
        console.table(
          finalFailures.map((f) => ({
            halaman: f.pageNumber,
            tahap: f.stage,
            httpStatus: f.httpStatus ?? '-',
            pesan: f.message,
            url: f.url,
          }))
        );
      }

      const isComplete = latestStats.downloadedPages >= 604;
      syncOfflineCompletedFlag(isComplete);

      if (isComplete) {
        this.emit({
          status: 'completed',
          downloadedPages: 604,
          totalBytes: latestStats.totalBytes,
          currentPage: null,
          failedPages: 0,
          failures: [],
          errorMessage: null,
        });
      } else if (wasAborted) {
        this.emit({
          status: 'paused',
          downloadedPages: latestStats.downloadedPages,
          totalBytes: latestStats.totalBytes,
          currentPage: null,
          failedPages: finalFailures.length,
          failures: finalFailures,
        });
      } else if (fatalError) {
        this.emit({
          status: 'error',
          downloadedPages: latestStats.downloadedPages,
          totalBytes: latestStats.totalBytes,
          currentPage: null,
          failedPages: finalFailures.length,
          failures: finalFailures,
          errorMessage: fatalError,
        });
      } else if (finalFailures.length > 0) {
        const sample = lastFailure ?? finalFailures[0];
        const statusLabel = sample.httpStatus
          ? `HTTP ${sample.httpStatus}`
          : sample.stage;
        this.emit({
          status: 'error',
          downloadedPages: latestStats.downloadedPages,
          totalBytes: latestStats.totalBytes,
          currentPage: null,
          failedPages: finalFailures.length,
          failures: finalFailures,
          errorMessage: `${finalFailures.length} halaman gagal diunduh (mis. Hal. ${sample.pageNumber} · ${statusLabel}: ${sample.message}). ${latestStats.downloadedPages} halaman tetap tersimpan — silakan coba lanjutkan.`,
        });
      } else {
        this.emit({
          status: 'paused',
          downloadedPages: latestStats.downloadedPages,
          totalBytes: latestStats.totalBytes,
          currentPage: null,
          failedPages: 0,
          failures: [],
        });
      }
    }
  }

  pauseDownload(): void {
    if (!this.isRunning || !this.abortController) return;
    this.abortController.abort();
  }

  async clearOfflineData(): Promise<void> {
    if (this.isRunning && this.abortController) {
      this.abortController.abort();
    }
    await clearAllOfflineMushafData();
    syncOfflineCompletedFlag(false);
    this.emit({
      status: 'idle',
      downloadedPages: 0,
      totalBytes: 0,
      currentPage: null,
      failedPages: 0,
      failures: [],
      errorMessage: null,
    });
  }
}

export const mushafOfflineManager = new MushafOfflineDownloadManager();

// Expose read-only diagnostic helper in DevTools Console for inspecting missing/failed pages
if (typeof window !== 'undefined') {
  (
    window as unknown as {
      __HAFALANKU_OFFLINE_DEBUG__?: {
        getSnapshot: () => OfflineDownloadSnapshot;
        getFailures: () => OfflinePageFailure[];
        getMissingPages: () => Promise<number[]>;
      };
    }
  ).__HAFALANKU_OFFLINE_DEBUG__ = {
    getSnapshot: () => mushafOfflineManager.getSnapshot(),
    getFailures: () => mushafOfflineManager.getSnapshot().failures,
    getMissingPages: async () => {
      const stats = await getOfflineMushafStats();
      const missing: number[] = [];
      for (let p = 1; p <= 604; p++) {
        if (!stats.cachedPageSet.has(p)) missing.push(p);
      }
      return missing;
    },
  };
}
