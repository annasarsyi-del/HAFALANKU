import { ALL_PAGES, SURAH_BY_NUM } from '../data/mushaf';
import {
  buildQariFallbackTrackUrl,
  getAvailableSurahsForQari,
  getQariById,
  getQariSurahTrackUrls,
  isSurahAvailableForQari,
} from '../data/qaris';

export type OfflineTafsirEditionKey =
  | 'mukhtasar'
  | 'tabari'
  | 'wahidi'
  | 'ibn_ashur'
  | 'id_kemenag'
  | 'en_mukhtasar'
  | 'ar_mukhtasar'
  | 'ff_rwwad'
  | 'fr_mukhtasar'
  | 'th_mukhtasar'
  | 'ms_basmeih'
  | 'tl_mukhtasar'
  | 'ja_mukhtasar'
  | 'zh_mukhtasar';

export type OfflineTafsirLanguageCode =
  | 'id'
  | 'en'
  | 'ar'
  | 'ff'
  | 'fr'
  | 'th'
  | 'ms'
  | 'tl'
  | 'ja'
  | 'zh';

export type OfflineTafsirProvider =
  | 'spa5k'
  | 'quranenc'
  | 'alquran_cloud'
  | 'quran_com';

export interface OfflineTafsirEditionMeta {
  key: OfflineTafsirEditionKey;
  title: string;
  shortTitle: string;
  subtitle: string;
  langCode: OfflineTafsirLanguageCode;
  langLabel: string;
  dir: 'ltr' | 'rtl';
  provider: OfflineTafsirProvider;
  spa5kSlug: string;
  quranencKey?: string;
  alquranEdition?: string;
  quranComTranslationId?: number;
  sourceLabel: string;
  group: 'primary' | 'core10';
}

export const OFFLINE_TAFSIR_EDITIONS: readonly OfflineTafsirEditionMeta[] = [
  {
    key: 'mukhtasar',
    title: 'Al-Mukhtashar fi Tafsir Al-Qur’an',
    shortTitle: 'Al-Mukhtashar (ID)',
    subtitle: 'Ringkasan Makna Ayat · Bahasa Indonesia',
    langCode: 'id',
    langLabel: 'Indonesia',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'indonesian-mokhtasar',
    quranencKey: 'indonesian_mokhtasar',
    sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (Bahasa Indonesia)',
    group: 'primary',
  },
  {
    key: 'tabari',
    title: 'Tafsir Ath-Thabari — Jami’ al-Bayan',
    shortTitle: 'Ath-Thabari (AR)',
    subtitle: 'Imam Ibnu Jarir Ath-Thabari · Bahasa Arab',
    langCode: 'ar',
    langLabel: 'العربية',
    dir: 'rtl',
    provider: 'spa5k',
    spa5kSlug: 'ar-tafsir-al-tabari',
    sourceLabel: 'جامع البيان في تأويل القرآن — الإمام الطبري',
    group: 'primary',
  },
  {
    key: 'wahidi',
    title: 'Asbabun Nuzul Al-Wahidi',
    shortTitle: 'Al-Wahidi (AR)',
    subtitle: 'Imam Abul Hasan Al-Wahidi · Bahasa Arab',
    langCode: 'ar',
    langLabel: 'العربية',
    dir: 'rtl',
    provider: 'spa5k',
    spa5kSlug: 'al-wajiz-wahidi',
    sourceLabel: 'الوجيز وأسباب النزول — الإمام الواحدي',
    group: 'primary',
  },
  {
    key: 'ibn_ashur',
    title: 'At-Tahrir wat Tanwir — Ibnu ‘Asyur',
    shortTitle: 'Ibnu ‘Asyur (AR)',
    subtitle: 'Imam Muhammad Ath-Thahir Ibnu ‘Asyur · Bahasa Arab',
    langCode: 'ar',
    langLabel: 'العربية',
    dir: 'rtl',
    provider: 'spa5k',
    spa5kSlug: 'ar-tafseer-tahrir-al-tanwir',
    sourceLabel: 'التحرير والتنوير — الإمام محمد الطاهر بن عاشور',
    group: 'primary',
  },
  {
    key: 'id_kemenag',
    title: 'Terjemah Al-Qur’an Kemenag RI',
    shortTitle: 'Terjemah Kemenag (ID)',
    subtitle: 'Kementerian Agama RI · Bahasa Indonesia',
    langCode: 'id',
    langLabel: 'Indonesia',
    dir: 'ltr',
    provider: 'quranenc',
    spa5kSlug: '',
    quranencKey: 'indonesian_affairs',
    sourceLabel: 'Al-Qur’an dan Terjemahannya — Kemenag RI (Indonesia)',
    group: 'core10',
  },
  {
    key: 'en_mukhtasar',
    title: 'Al-Mukhtashar in Interpreting the Noble Qur’an',
    shortTitle: 'Al-Mukhtashar (EN)',
    subtitle: 'Abridged Explanation · English',
    langCode: 'en',
    langLabel: 'English',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'en-tafsir-al-mukhtasar',
    quranencKey: 'english_rwwad',
    sourceLabel: 'Al-Mukhtashar in Interpreting the Noble Qur’an (English)',
    group: 'core10',
  },
  {
    key: 'ar_mukhtasar',
    title: 'المختصر في تفسير القرآن الكريم',
    shortTitle: 'Al-Mukhtashar (AR)',
    subtitle: 'مركز تفسير للدراسات القرآنية · العربية',
    langCode: 'ar',
    langLabel: 'العربية',
    dir: 'rtl',
    provider: 'spa5k',
    spa5kSlug: 'ar-tafsir-al-mukhtasar',
    sourceLabel: 'المختصر في تفسير القرآن الكريم — مركز تفسير',
    group: 'core10',
  },
  {
    key: 'ff_rwwad',
    title: 'Fassaru Alqur’aana — Fulfulde (Rowwad)',
    shortTitle: 'Makna Al-Qur’an (FF)',
    subtitle: 'Rowwad Translation Center · Fulfulde / Fulatta',
    langCode: 'ff',
    langLabel: 'Fulfulde',
    dir: 'ltr',
    provider: 'quranenc',
    spa5kSlug: '',
    quranencKey: 'fulani_rwwad',
    sourceLabel: 'Fulfulde Quran Meaning Translation — Rowwad Center',
    group: 'core10',
  },
  {
    key: 'fr_mukhtasar',
    title: 'Al-Mukhtashar — L’Explication Abrégée du Coran',
    shortTitle: 'Al-Mukhtashar (FR)',
    subtitle: 'Tafsir Center · Français',
    langCode: 'fr',
    langLabel: 'Français',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'french-mokhtasar',
    quranencKey: 'french_rashid',
    sourceLabel: 'Al-Mukhtashar — L’Explication Abrégée du Coran (Français)',
    group: 'core10',
  },
  {
    key: 'th_mukhtasar',
    title: 'อัล-มุคตะศ็อร ตัฟซีรอัลกุรอาน (Al-Mukhtashar)',
    shortTitle: 'Al-Mukhtashar (TH)',
    subtitle: 'คำอธิบายอัลกุรอานโดยย่อ · ภาษาไทย',
    langCode: 'th',
    langLabel: 'ภาษาไทย',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'thai-mokhtasar',
    quranencKey: 'thai_rwwad',
    sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (ภาษาไทย)',
    group: 'core10',
  },
  {
    key: 'ms_basmeih',
    title: 'Tafsir Pimpinan Ar-Rahman — Abdullah Basmeih',
    shortTitle: 'Basmeih (MS)',
    subtitle: 'Sheikh Abdullah Muhammad Basmeih · Bahasa Melayu',
    langCode: 'ms',
    langLabel: 'Bahasa Melayu',
    dir: 'ltr',
    provider: 'alquran_cloud',
    spa5kSlug: '',
    alquranEdition: 'ms.basmeih',
    quranComTranslationId: 39,
    sourceLabel: 'Tafsir Pimpinan Ar-Rahman — Abdullah Muhammad Basmeih (Melayu)',
    group: 'core10',
  },
  {
    key: 'tl_mukhtasar',
    title: 'Al-Mukhtashar — Maikling Pagpapaliwanag ng Qur’an',
    shortTitle: 'Al-Mukhtashar (TL)',
    subtitle: 'Tafsir Center · Filipino / Tagalog',
    langCode: 'tl',
    langLabel: 'Tagalog',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'tagalog-mokhtasar',
    quranencKey: 'tagalog_rwwad',
    sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (Filipino / Tagalog)',
    group: 'core10',
  },
  {
    key: 'ja_mukhtasar',
    title: 'アル＝ムフタサル（クルアーン簡潔注解）',
    shortTitle: 'Al-Mukhtashar (JA)',
    subtitle: 'クルアーン注解要約 · 日本語',
    langCode: 'ja',
    langLabel: '日本語',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'japanese-mokhtasar',
    quranencKey: 'japanese_saeedsato',
    sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (日本語)',
    group: 'core10',
  },
  {
    key: 'zh_mukhtasar',
    title: '《古兰经简明注释》(Al-Mukhtashar)',
    shortTitle: 'Al-Mukhtashar (ZH)',
    subtitle: '古兰经简明经注 · 中文',
    langCode: 'zh',
    langLabel: '中文',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'chinese-mokhtasar',
    quranencKey: 'chinese_makin',
    sourceLabel: '《古兰经简明注释》Al-Mukhtashar (中文)',
    group: 'core10',
  },
] as const;

export const OFFLINE_TAFSIR_EDITION_MAP: Record<
  OfflineTafsirEditionKey,
  OfflineTafsirEditionMeta
> = Object.fromEntries(
  OFFLINE_TAFSIR_EDITIONS.map((e) => [e.key, e])
) as Record<OfflineTafsirEditionKey, OfflineTafsirEditionMeta>;

/** Map each Juz (1..30) to its unique sorted surah numbers */
export const JUZ_SURAH_MAP: Record<number, number[]> = (() => {
  const map: Record<number, Set<number>> = {};
  for (let j = 1; j <= 30; j++) map[j] = new Set<number>();
  for (const page of ALL_PAGES) {
    const set = map[page.j];
    if (!set) continue;
    for (const s of page.s) set.add(s);
    for (const ay of page.a) set.add(ay.s);
  }
  const out: Record<number, number[]> = {};
  for (let j = 1; j <= 30; j++) {
    out[j] = Array.from(map[j]).sort((a, b) => a - b);
  }
  return out;
})();

const MEDIA_DB_NAME = 'hafalanku_offline_media_v1';
const MEDIA_DB_VERSION = 1;
const STORE_MUROTTAL_SURAHS = 'murottal_surahs';
const STORE_MUROTTAL_BLOBS = 'murottal_blobs';
const STORE_TAFSIR_SURAHS = 'tafsir_surahs';

export const MUROTTAL_AUDIO_CACHE_NAME = 'hafalanku-murottal-audio-v1';

export interface StoredMurottalSurahRecord {
  key: string; // `${qariId}:${surahId}`
  qariId: string;
  surahId: number;
  trackCount: number;
  totalBytes: number;
  urls: string[];
  updatedAt: number;
}

export interface StoredTafsirSurahRecord {
  key: string; // `${kitab}:${surahId}`
  kitab: OfflineTafsirEditionKey;
  surahId: number;
  ayahCount: number;
  totalBytes: number;
  entries: Record<number, string[]>;
  updatedAt: number;
}

interface StoredBlobRecord {
  url: string;
  blob: Blob;
  size: number;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openOfflineMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB tidak didukung browser ini'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(MEDIA_DB_NAME, MEDIA_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_MUROTTAL_SURAHS)) {
        db.createObjectStore(STORE_MUROTTAL_SURAHS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_MUROTTAL_BLOBS)) {
        db.createObjectStore(STORE_MUROTTAL_BLOBS, { keyPath: 'url' });
      }
      if (!db.objectStoreNames.contains(STORE_TAFSIR_SURAHS)) {
        db.createObjectStore(STORE_TAFSIR_SURAHS, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Gagal membuka IndexedDB offline media'));
    };
  });

  return dbPromise;
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openOfflineMediaDb();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openOfflineMediaDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  const db = await openOfflineMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Transaksi IDB dibatalkan'));
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openOfflineMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClear(storeName: string): Promise<void> {
  const db = await openOfflineMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ============================================================================
 * Audio Blob Storage (Cache Storage Primary + IndexedDB Fallback)
 * ============================================================================ */

async function storeAudioBlob(url: string, blob: Blob): Promise<number> {
  const size = blob.size;
  let storedInCache = false;

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MUROTTAL_AUDIO_CACHE_NAME);
      const response = new Response(blob, {
        status: 200,
        headers: {
          'Content-Type': blob.type || 'audio/mpeg',
          'Content-Length': String(size),
        },
      });
      await cache.put(url, response);
      storedInCache = true;
    } catch {
      // Fall back to IndexedDB blob storage
    }
  }

  if (!storedInCache) {
    const rec: StoredBlobRecord = {
      url,
      blob,
      size,
      updatedAt: Date.now(),
    };
    await idbPut(STORE_MUROTTAL_BLOBS, rec);
  }

  return size;
}

async function readAudioBlob(url: string): Promise<Blob | null> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MUROTTAL_AUDIO_CACHE_NAME);
      const match = await cache.match(url);
      if (match && match.ok && match.type !== 'opaque') {
        const blob = await match.blob();
        if (blob.size > 0) return blob;
      }
    } catch {
      // Fall through to IDB
    }
  }

  const idbRec = await idbGet<StoredBlobRecord>(STORE_MUROTTAL_BLOBS, url);
  if (idbRec?.blob && idbRec.blob.size > 0) {
    return idbRec.blob;
  }

  return null;
}

async function deleteAudioBlob(url: string): Promise<void> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MUROTTAL_AUDIO_CACHE_NAME);
      await cache.delete(url);
    } catch {
      // Ignore cache delete error
    }
  }
  try {
    await idbDelete(STORE_MUROTTAL_BLOBS, url);
  } catch {
    // Ignore IDB delete error
  }
}

/**
 * Resolves a locally cached audio Blob URL if this track is available offline.
 * Caller is responsible for revoking the returned Blob URL when done.
 */
export async function resolveOfflineAudioBlobUrl(
  url: string,
  fallbackUrl?: string | null
): Promise<string | null> {
  const primary = await readAudioBlob(url);
  if (primary) {
    return URL.createObjectURL(primary);
  }
  if (fallbackUrl) {
    const secondary = await readAudioBlob(fallbackUrl);
    if (secondary) {
      return URL.createObjectURL(secondary);
    }
  }
  return null;
}

export async function hasOfflineAudioTrack(
  url: string,
  fallbackUrl?: string | null
): Promise<boolean> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MUROTTAL_AUDIO_CACHE_NAME);
      if (await cache.match(url)) return true;
      if (fallbackUrl && (await cache.match(fallbackUrl))) return true;
    } catch {
      // Check IDB next
    }
  }
  const rec = await idbGet<StoredBlobRecord>(STORE_MUROTTAL_BLOBS, url);
  if (rec) return true;
  if (fallbackUrl) {
    const rec2 = await idbGet<StoredBlobRecord>(
      STORE_MUROTTAL_BLOBS,
      fallbackUrl
    );
    if (rec2) return true;
  }
  return false;
}

/* ============================================================================
 * Tafsir Text Sanitizer & Direct Offline Reader
 * ============================================================================ */

export function sanitizeRawTafsirToParagraphs(rawText: string): string[] {
  if (!rawText || typeof rawText !== 'string') return [];

  let text = rawText
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|li|h[1-6]|blockquote)\s*>/gi, '\n\n')
    .replace(/<\s*li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '');

  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, numStr) => {
      const code = Number(numStr);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hexStr) => {
      const code = parseInt(hexStr, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    });

  text = text.replace(/^\s*صفحة\s+[٠-٩0-9]+\s*\n+/u, '');

  return text
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s{2,}/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

export async function getOfflineTafsirForAyah(
  kitab: OfflineTafsirEditionKey,
  surahId: number,
  ayahNumber: number
): Promise<{
  paragraphs: string[];
  status: 'available' | 'empty';
} | null> {
  const key = `${kitab}:${surahId}`;
  const rec = await idbGet<StoredTafsirSurahRecord>(STORE_TAFSIR_SURAHS, key);
  if (!rec) return null;
  const paragraphs = rec.entries[ayahNumber] ?? [];
  return {
    paragraphs,
    status: paragraphs.length > 0 ? 'available' : 'empty',
  };
}

/* ============================================================================
 * Murottal Offline Download Manager (Per Surah / Selected Surahs / Per Qari)
 * ============================================================================ */

export interface MurottalOfflineSnapshot {
  status: 'idle' | 'downloading' | 'paused' | 'error';
  activeQariId: string | null;
  activeSurahId: number | null;
  completedSurahs: number;
  totalSurahs: number;
  completedFiles: number;
  totalFiles: number;
  /** Map qariId -> sorted downloaded surah numbers */
  downloadedByQari: Record<string, number[]>;
  /** Map `${qariId}:${surahId}` -> bytes */
  bytesBySurahKey: Record<string, number>;
  /** Map qariId -> total bytes */
  bytesByQari: Record<string, number>;
  totalBytes: number;
  totalSurahPackages: number;
  errorMessage: string | null;
}

class MurottalOfflineManager {
  private snapshot: MurottalOfflineSnapshot = {
    status: 'idle',
    activeQariId: null,
    activeSurahId: null,
    completedSurahs: 0,
    totalSurahs: 0,
    completedFiles: 0,
    totalFiles: 0,
    downloadedByQari: {},
    bytesBySurahKey: {},
    bytesByQari: {},
    totalBytes: 0,
    totalSurahPackages: 0,
    errorMessage: null,
  };

  private listeners = new Set<(snap: MurottalOfflineSnapshot) => void>();
  private abortController: AbortController | null = null;
  private isPausedRequested = false;

  getSnapshot(): MurottalOfflineSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (snap: MurottalOfflineSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<MurottalOfflineSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  isSurahDownloaded(qariId: string, surahId: number): boolean {
    return Boolean(this.snapshot.bytesBySurahKey[`${qariId}:${surahId}`]);
  }

  async refreshStats(): Promise<void> {
    const records = await idbGetAll<StoredMurottalSurahRecord>(
      STORE_MUROTTAL_SURAHS
    );
    const downloadedByQari: Record<string, number[]> = {};
    const bytesBySurahKey: Record<string, number> = {};
    const bytesByQari: Record<string, number> = {};
    let totalBytes = 0;

    for (const rec of records) {
      if (!downloadedByQari[rec.qariId]) downloadedByQari[rec.qariId] = [];
      downloadedByQari[rec.qariId].push(rec.surahId);
      bytesBySurahKey[rec.key] = rec.totalBytes;
      bytesByQari[rec.qariId] =
        (bytesByQari[rec.qariId] ?? 0) + rec.totalBytes;
      totalBytes += rec.totalBytes;
    }

    for (const qId of Object.keys(downloadedByQari)) {
      downloadedByQari[qId].sort((a, b) => a - b);
    }

    this.emit({
      downloadedByQari,
      bytesBySurahKey,
      bytesByQari,
      totalBytes,
      totalSurahPackages: records.length,
    });
  }

  pauseDownload(): void {
    if (this.snapshot.status !== 'downloading') return;
    this.isPausedRequested = true;
    this.abortController?.abort();
  }

  async downloadSurahs(qariId: string, surahIds: number[]): Promise<void> {
    if (this.snapshot.status === 'downloading') return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.emit({
        status: 'error',
        errorMessage:
          'Perangkat sedang offline. Sambungkan internet untuk mengunduh audio murottal.',
      });
      return;
    }

    const qari = getQariById(qariId);
    const uniqueTargets = Array.from(new Set(surahIds))
      .filter((s) => isSurahAvailableForQari(qari, s))
      .sort((a, b) => a - b);

    if (uniqueTargets.length === 0) {
      this.emit({
        status: 'error',
        errorMessage: `Tidak ada surat yang tersedia untuk Qari ${qari.name}.`,
      });
      return;
    }

    await this.refreshStats();
    const pendingSurahs = uniqueTargets.filter(
      (s) => !this.isSurahDownloaded(qari.id, s)
    );

    if (pendingSurahs.length === 0) {
      this.emit({
        status: 'idle',
        errorMessage: null,
      });
      return;
    }

    const totalFiles = pendingSurahs.reduce(
      (sum, s) => sum + getQariSurahTrackUrls(qari.id, s).length,
      0
    );

    this.isPausedRequested = false;
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.emit({
      status: 'downloading',
      activeQariId: qari.id,
      activeSurahId: pendingSurahs[0],
      completedSurahs: 0,
      totalSurahs: pendingSurahs.length,
      completedFiles: 0,
      totalFiles,
      errorMessage: null,
    });

    let completedSurahs = 0;
    let completedFiles = 0;
    let failedSurahs = 0;
    let lastError = '';

    try {
      for (const surahId of pendingSurahs) {
        if (this.isPausedRequested || signal.aborted) break;

        this.emit({ activeSurahId: surahId });
        const urls = getQariSurahTrackUrls(qari.id, surahId);
        const fallbackUrl = buildQariFallbackTrackUrl(qari.id, surahId);
        let surahBytes = 0;
        let surahFailed = false;

        // Fetch tracks with safe concurrency (4 at a time for ayah MP3s, 1 for full surah)
        const concurrency = qari.mode === 'surah' ? 1 : 4;
        for (let i = 0; i < urls.length; i += concurrency) {
          if (this.isPausedRequested || signal.aborted) {
            surahFailed = true;
            break;
          }
          const batch = urls.slice(i, i + concurrency);
          const batchResults = await Promise.all(
            batch.map(async (url) => {
              const existing = await readAudioBlob(url);
              if (existing) {
                return { ok: true as const, size: existing.size };
              }
              try {
                let res = await fetch(url, { signal });
                if (!res.ok && fallbackUrl) {
                  res = await fetch(fallbackUrl, { signal });
                }
                if (!res.ok) {
                  return {
                    ok: false as const,
                    error: `HTTP ${res.status} saat mengunduh surat ${surahId}`,
                  };
                }
                const blob = await res.blob();
                if (blob.size < 512) {
                  return {
                    ok: false as const,
                    error: `File audio tidak valid (surat ${surahId})`,
                  };
                }
                const storedSize = await storeAudioBlob(url, blob);
                return { ok: true as const, size: storedSize };
              } catch (err) {
                if ((err as { name?: string })?.name === 'AbortError') {
                  return { ok: false as const, aborted: true as const };
                }
                return {
                  ok: false as const,
                  error:
                    err instanceof Error
                      ? err.message
                      : 'Koneksi jaringan terputus',
                };
              }
            })
          );

          for (const item of batchResults) {
            if (item.ok) {
              surahBytes += item.size;
              completedFiles += 1;
            } else {
              surahFailed = true;
              if (!('aborted' in item && item.aborted) && item.error) {
                lastError = item.error;
              }
            }
          }

          this.emit({ completedFiles });
        }

        if (this.isPausedRequested || signal.aborted) break;

        if (!surahFailed) {
          const rec: StoredMurottalSurahRecord = {
            key: `${qari.id}:${surahId}`,
            qariId: qari.id,
            surahId,
            trackCount: urls.length,
            totalBytes: surahBytes,
            urls,
            updatedAt: Date.now(),
          };
          await idbPut(STORE_MUROTTAL_SURAHS, rec);
          completedSurahs += 1;
          await this.refreshStats();
          this.emit({ completedSurahs });
        } else {
          failedSurahs += 1;
        }
      }
    } finally {
      this.abortController = null;
      await this.refreshStats();
    }

    if (this.isPausedRequested) {
      this.emit({
        status: 'paused',
        activeSurahId: null,
        errorMessage: null,
      });
    } else if (failedSurahs > 0) {
      this.emit({
        status: 'error',
        activeSurahId: null,
        errorMessage: `${failedSurahs} surat gagal diunduh (${lastError || 'periksa koneksi internet'}). Surat yang berhasil sudah tersimpan aman.`,
      });
    } else {
      this.emit({
        status: 'idle',
        activeQariId: null,
        activeSurahId: null,
        errorMessage: null,
      });
    }
  }

  async downloadAllForQari(qariId: string): Promise<void> {
    const qari = getQariById(qariId);
    await this.downloadSurahs(qari.id, getAvailableSurahsForQari(qari));
  }

  async deleteSurah(qariId: string, surahId: number): Promise<void> {
    const key = `${qariId}:${surahId}`;
    const rec = await idbGet<StoredMurottalSurahRecord>(
      STORE_MUROTTAL_SURAHS,
      key
    );
    const urls = rec?.urls ?? getQariSurahTrackUrls(qariId, surahId);
    await Promise.all(urls.map((u) => deleteAudioBlob(u)));
    await idbDelete(STORE_MUROTTAL_SURAHS, key);
    await this.refreshStats();
  }

  async deleteQariAll(qariId: string): Promise<void> {
    const records = await idbGetAll<StoredMurottalSurahRecord>(
      STORE_MUROTTAL_SURAHS
    );
    const matches = records.filter((r) => r.qariId === qariId);
    for (const rec of matches) {
      await Promise.all(rec.urls.map((u) => deleteAudioBlob(u)));
      await idbDelete(STORE_MUROTTAL_SURAHS, rec.key);
    }
    await this.refreshStats();
  }

  async clearAll(): Promise<void> {
    this.pauseDownload();
    if (typeof caches !== 'undefined') {
      try {
        await caches.delete(MUROTTAL_AUDIO_CACHE_NAME);
      } catch {
        // Ignore
      }
    }
    await idbClear(STORE_MUROTTAL_BLOBS);
    await idbClear(STORE_MUROTTAL_SURAHS);
    await this.refreshStats();
    this.emit({
      status: 'idle',
      activeQariId: null,
      activeSurahId: null,
      completedSurahs: 0,
      totalSurahs: 0,
      completedFiles: 0,
      totalFiles: 0,
      errorMessage: null,
    });
  }
}

/* ============================================================================
 * Tafsir Offline Download Manager (Per Surah / Per Juz / Full Edition)
 * ============================================================================ */

export interface TafsirOfflineSnapshot {
  status: 'idle' | 'downloading' | 'paused' | 'error';
  activeKitab: OfflineTafsirEditionKey | null;
  activeSurahId: number | null;
  completedTasks: number;
  totalTasks: number;
  /** Map kitab -> sorted downloaded surah numbers */
  downloadedByKitab: Record<OfflineTafsirEditionKey, number[]>;
  /** Map `${kitab}:${surahId}` -> bytes */
  bytesByKey: Record<string, number>;
  /** Map kitab -> total bytes */
  bytesByKitab: Record<OfflineTafsirEditionKey, number>;
  totalBytes: number;
  totalPackages: number;
  errorMessage: string | null;
}

function createEmptyKitabMap<T>(factory: () => T): Record<OfflineTafsirEditionKey, T> {
  return {
    mukhtasar: factory(),
    tabari: factory(),
    wahidi: factory(),
    ibn_ashur: factory(),
    id_kemenag: factory(),
    en_mukhtasar: factory(),
    ar_mukhtasar: factory(),
    ff_rwwad: factory(),
    fr_mukhtasar: factory(),
    th_mukhtasar: factory(),
    ms_basmeih: factory(),
    tl_mukhtasar: factory(),
    ja_mukhtasar: factory(),
    zh_mukhtasar: factory(),
  };
}

async function fetchQuranEncSurahEntries(
  quranencKey: string,
  surahId: number,
  signal: AbortSignal
): Promise<{ entries: Record<number, string[]>; byteSize: number }> {
  const url = `https://quranenc.com/api/v1/translation/sura/${quranencKey}/${surahId}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const rawText = await res.text();
  const byteSize = new Blob([rawText]).size;
  const parsed = JSON.parse(rawText) as {
    result?: Array<{
      aya?: string | number;
      translation?: string;
      footnotes?: string;
    }>;
  };
  const items = Array.isArray(parsed?.result) ? parsed.result : [];
  const entries: Record<number, string[]> = {};
  for (const item of items) {
    const ayahNum = Number(item?.aya);
    if (!Number.isFinite(ayahNum) || ayahNum <= 0) continue;
    const paragraphs = sanitizeRawTafsirToParagraphs(item?.translation ?? '');
    if (paragraphs.length > 0) {
      entries[ayahNum] = paragraphs;
    }
  }
  return { entries, byteSize };
}

async function fetchOfflineSurahTafsirEntries(
  meta: OfflineTafsirEditionMeta,
  surahId: number,
  signal: AbortSignal
): Promise<{ entries: Record<number, string[]>; byteSize: number }> {
  if (meta.provider === 'quranenc' && meta.quranencKey) {
    return fetchQuranEncSurahEntries(meta.quranencKey, surahId, signal);
  }

  if (meta.provider === 'alquran_cloud' || meta.provider === 'quran_com') {
    if (meta.alquranEdition) {
      try {
        const url = `https://api.alquran.cloud/v1/surah/${surahId}/${meta.alquranEdition}`;
        const res = await fetch(url, { signal });
        if (res.ok) {
          const rawText = await res.text();
          const byteSize = new Blob([rawText]).size;
          const parsed = JSON.parse(rawText) as {
            data?: {
              ayahs?: Array<{ numberInSurah?: number; text?: string }>;
            };
          };
          const items = Array.isArray(parsed?.data?.ayahs)
            ? parsed.data.ayahs
            : [];
          const entries: Record<number, string[]> = {};
          for (const item of items) {
            const ayahNum = Number(item?.numberInSurah);
            if (!Number.isFinite(ayahNum) || ayahNum <= 0) continue;
            const paragraphs = sanitizeRawTafsirToParagraphs(item?.text ?? '');
            if (paragraphs.length > 0) {
              entries[ayahNum] = paragraphs;
            }
          }
          if (Object.keys(entries).length > 0) {
            return { entries, byteSize };
          }
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') throw err;
      }
    }

    if (meta.quranComTranslationId) {
      const url = `https://api.quran.com/api/v4/quran/translations/${meta.quranComTranslationId}?chapter_number=${surahId}`;
      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const rawText = await res.text();
      const byteSize = new Blob([rawText]).size;
      const parsed = JSON.parse(rawText) as {
        translations?: Array<{ text?: string }>;
      };
      const items = Array.isArray(parsed?.translations)
        ? parsed.translations
        : [];
      const entries: Record<number, string[]> = {};
      items.forEach((item, idx) => {
        const paragraphs = sanitizeRawTafsirToParagraphs(item?.text ?? '');
        if (paragraphs.length > 0) {
          entries[idx + 1] = paragraphs;
        }
      });
      return { entries, byteSize };
    }

    throw new Error(`Sumber tafsir ${meta.shortTitle} tidak tersedia`);
  }

  // Default: spa5k static JSON CDN (preserving exact behavior for mukhtasar, tabari, wahidi, ibn_ashur)
  const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${meta.spa5kSlug}/${surahId}.json`;
  const res = await fetch(url, { signal });
  let rawItems: Array<{ ayah?: number; text?: string }> = [];
  let byteSize = 0;

  if (res.status === 404) {
    if (meta.group === 'core10' && meta.quranencKey) {
      return fetchQuranEncSurahEntries(meta.quranencKey, surahId, signal);
    }
    rawItems = [];
    byteSize = 64;
  } else if (!res.ok) {
    if (meta.group === 'core10' && meta.quranencKey) {
      return fetchQuranEncSurahEntries(meta.quranencKey, surahId, signal);
    }
    throw new Error(`HTTP ${res.status}`);
  } else {
    const rawText = await res.text();
    byteSize = new Blob([rawText]).size;
    const parsed = JSON.parse(rawText) as
      | Array<{ ayah?: number; text?: string }>
      | { ayahs?: Array<{ ayah?: number; text?: string }> };
    rawItems = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.ayahs)
        ? parsed.ayahs
        : [];
  }

  const entries: Record<number, string[]> = {};
  for (const item of rawItems) {
    const ayahNum = Number(item?.ayah);
    if (!Number.isFinite(ayahNum) || ayahNum <= 0) continue;
    const paragraphs = sanitizeRawTafsirToParagraphs(item?.text ?? '');
    if (paragraphs.length > 0) {
      entries[ayahNum] = paragraphs;
    }
  }

  return { entries, byteSize };
}

class TafsirOfflineManager {
  private snapshot: TafsirOfflineSnapshot = {
    status: 'idle',
    activeKitab: null,
    activeSurahId: null,
    completedTasks: 0,
    totalTasks: 0,
    downloadedByKitab: createEmptyKitabMap(() => []),
    bytesByKey: {},
    bytesByKitab: createEmptyKitabMap(() => 0),
    totalBytes: 0,
    totalPackages: 0,
    errorMessage: null,
  };

  private listeners = new Set<(snap: TafsirOfflineSnapshot) => void>();
  private abortController: AbortController | null = null;
  private isPausedRequested = false;

  getSnapshot(): TafsirOfflineSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (snap: TafsirOfflineSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<TafsirOfflineSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  isSurahDownloaded(kitab: OfflineTafsirEditionKey, surahId: number): boolean {
    return this.snapshot.bytesByKey[`${kitab}:${surahId}`] !== undefined;
  }

  isJuzDownloaded(kitab: OfflineTafsirEditionKey, juzNum: number): boolean {
    const surahs = JUZ_SURAH_MAP[juzNum] ?? [];
    if (surahs.length === 0) return false;
    return surahs.every((s) => this.isSurahDownloaded(kitab, s));
  }

  async refreshStats(): Promise<void> {
    const records = await idbGetAll<StoredTafsirSurahRecord>(
      STORE_TAFSIR_SURAHS
    );
    const downloadedByKitab = createEmptyKitabMap<number[]>(() => []);
    const bytesByKey: Record<string, number> = {};
    const bytesByKitab = createEmptyKitabMap<number>(() => 0);
    let totalBytes = 0;

    for (const rec of records) {
      if (!downloadedByKitab[rec.kitab]) continue;
      downloadedByKitab[rec.kitab].push(rec.surahId);
      bytesByKey[rec.key] = rec.totalBytes;
      bytesByKitab[rec.kitab] += rec.totalBytes;
      totalBytes += rec.totalBytes;
    }

    for (const k of Object.keys(downloadedByKitab) as OfflineTafsirEditionKey[]) {
      downloadedByKitab[k].sort((a, b) => a - b);
    }

    this.emit({
      downloadedByKitab,
      bytesByKey,
      bytesByKitab,
      totalBytes,
      totalPackages: records.length,
    });
  }

  pauseDownload(): void {
    if (this.snapshot.status !== 'downloading') return;
    this.isPausedRequested = true;
    this.abortController?.abort();
  }

  async downloadTafsir(
    kitabs: OfflineTafsirEditionKey[],
    surahIds: number[]
  ): Promise<void> {
    if (this.snapshot.status === 'downloading') return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.emit({
        status: 'error',
        errorMessage:
          'Perangkat sedang offline. Sambungkan internet untuk mengunduh kitab tafsir.',
      });
      return;
    }

    const uniqueKitabs = Array.from(new Set(kitabs));
    const uniqueSurahs = Array.from(new Set(surahIds))
      .filter((s) => s >= 1 && s <= 114)
      .sort((a, b) => a - b);

    if (uniqueKitabs.length === 0 || uniqueSurahs.length === 0) return;

    await this.refreshStats();

    const tasks: { kitab: OfflineTafsirEditionKey; surahId: number }[] = [];
    for (const kitab of uniqueKitabs) {
      for (const surahId of uniqueSurahs) {
        if (!this.isSurahDownloaded(kitab, surahId)) {
          tasks.push({ kitab, surahId });
        }
      }
    }

    if (tasks.length === 0) {
      this.emit({ status: 'idle', errorMessage: null });
      return;
    }

    this.isPausedRequested = false;
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    this.emit({
      status: 'downloading',
      activeKitab: tasks[0].kitab,
      activeSurahId: tasks[0].surahId,
      completedTasks: 0,
      totalTasks: tasks.length,
      errorMessage: null,
    });

    let completedTasks = 0;
    let failedTasks = 0;
    let lastError = '';

    try {
      const batchSize = 3;
      for (let i = 0; i < tasks.length; i += batchSize) {
        if (this.isPausedRequested || signal.aborted) break;
        const batch = tasks.slice(i, i + batchSize);
        this.emit({
          activeKitab: batch[0].kitab,
          activeSurahId: batch[0].surahId,
        });

        await Promise.all(
          batch.map(async ({ kitab, surahId }) => {
            const meta = OFFLINE_TAFSIR_EDITION_MAP[kitab];
            try {
              const { entries, byteSize } = await fetchOfflineSurahTafsirEntries(
                meta,
                surahId,
                signal
              );

              const record: StoredTafsirSurahRecord = {
                key: `${kitab}:${surahId}`,
                kitab,
                surahId,
                ayahCount:
                  SURAH_BY_NUM[surahId]?.ayahCount ??
                  Object.keys(entries).length,
                totalBytes: byteSize,
                entries,
                updatedAt: Date.now(),
              };

              await idbPut(STORE_TAFSIR_SURAHS, record);
              completedTasks += 1;
            } catch (err) {
              if ((err as { name?: string })?.name === 'AbortError') return;
              failedTasks += 1;
              lastError =
                err instanceof Error
                  ? err.message
                  : 'Gagal mengunduh data tafsir';
            }
          })
        );

        await this.refreshStats();
        this.emit({ completedTasks });
      }
    } finally {
      this.abortController = null;
      await this.refreshStats();
    }

    if (this.isPausedRequested) {
      this.emit({
        status: 'paused',
        activeKitab: null,
        activeSurahId: null,
        errorMessage: null,
      });
    } else if (failedTasks > 0) {
      this.emit({
        status: 'error',
        activeKitab: null,
        activeSurahId: null,
        errorMessage: `${failedTasks} paket tafsir gagal diunduh (${lastError || 'cek koneksi'}). Paket yang berhasil sudah tersimpan.`,
      });
    } else {
      this.emit({
        status: 'idle',
        activeKitab: null,
        activeSurahId: null,
        errorMessage: null,
      });
    }
  }

  async downloadJuz(
    kitabs: OfflineTafsirEditionKey[],
    juzNum: number
  ): Promise<void> {
    const surahs = JUZ_SURAH_MAP[juzNum] ?? [];
    await this.downloadTafsir(kitabs, surahs);
  }

  async downloadFullEditions(kitabs: OfflineTafsirEditionKey[]): Promise<void> {
    const allSurahs = Array.from({ length: 114 }, (_, idx) => idx + 1);
    await this.downloadTafsir(kitabs, allSurahs);
  }

  async deleteSurah(
    kitab: OfflineTafsirEditionKey,
    surahId: number
  ): Promise<void> {
    await idbDelete(STORE_TAFSIR_SURAHS, `${kitab}:${surahId}`);
    await this.refreshStats();
  }

  async deleteEdition(kitab: OfflineTafsirEditionKey): Promise<void> {
    const records = await idbGetAll<StoredTafsirSurahRecord>(
      STORE_TAFSIR_SURAHS
    );
    for (const rec of records) {
      if (rec.kitab === kitab) {
        await idbDelete(STORE_TAFSIR_SURAHS, rec.key);
      }
    }
    await this.refreshStats();
  }

  async clearAll(): Promise<void> {
    this.pauseDownload();
    await idbClear(STORE_TAFSIR_SURAHS);
    await this.refreshStats();
    this.emit({
      status: 'idle',
      activeKitab: null,
      activeSurahId: null,
      completedTasks: 0,
      totalTasks: 0,
      errorMessage: null,
    });
  }
}

export const murottalOfflineManager = new MurottalOfflineManager();
export const tafsirOfflineManager = new TafsirOfflineManager();
