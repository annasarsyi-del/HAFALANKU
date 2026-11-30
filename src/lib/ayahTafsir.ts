import {
  getOfflineTafsirForAyah,
  OFFLINE_TAFSIR_EDITION_MAP,
  type OfflineTafsirEditionKey,
  sanitizeRawTafsirToParagraphs,
} from './offlineMediaDb';

export interface AyahTafsirData {
  surah: number;
  ayah: number;
  arabicText: string;
  tafsirText: string;
  editionKey: string;
  isOffline?: boolean;
}

export type MushafKitabKey = OfflineTafsirEditionKey;

export interface MushafKitabTafsirResult {
  kitab: MushafKitabKey;
  surah: number;
  ayah: number;
  status: 'available' | 'empty';
  paragraphs: string[];
  dir: 'ltr' | 'rtl';
  sourceLabel: string;
  isOffline?: boolean;
}

const INDONESIAN_TAFSIR_EDITION = 'indonesian_mokhtasar';

const CACHE_STORAGE_KEY = 'hafalanku_tafsir_cache_v1';
const MULTI_TAFSIR_CACHE_KEY = 'hafalanku_multi_tafsir_v1';
const MAX_CACHE_ITEMS = 120;
const MAX_MULTI_CACHE_ITEMS = 180;

const memoryCache = new Map<string, AyahTafsirData>();
const multiMemoryCache = new Map<string, MushafKitabTafsirResult>();

function makeCacheKey(surah: number, ayah: number): string {
  return `id:${surah}:${ayah}`;
}

function makeMultiCacheKey(
  kitab: MushafKitabKey,
  surah: number,
  ayah: number
): string {
  return `${kitab}:${surah}:${ayah}`;
}

function readLocalCache(): Record<string, AyahTafsirData> {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AyahTafsirData>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCacheEntry(key: string, entry: AyahTafsirData) {
  try {
    const current = readLocalCache();
    delete current[key];
    current[key] = entry;

    const keys = Object.keys(current);
    if (keys.length > MAX_CACHE_ITEMS) {
      const toRemove = keys.length - MAX_CACHE_ITEMS;
      for (let i = 0; i < toRemove; i++) {
        delete current[keys[i]];
      }
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

function readMultiLocalCache(): Record<string, MushafKitabTafsirResult> {
  try {
    const raw = localStorage.getItem(MULTI_TAFSIR_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MushafKitabTafsirResult>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMultiLocalCacheEntry(
  key: string,
  entry: MushafKitabTafsirResult
) {
  try {
    const current = readMultiLocalCache();
    delete current[key];
    current[key] = entry;

    const keys = Object.keys(current);
    if (keys.length > MAX_MULTI_CACHE_ITEMS) {
      const toRemove = keys.length - MAX_MULTI_CACHE_ITEMS;
      for (let i = 0; i < toRemove; i++) {
        delete current[keys[i]];
      }
    }
    localStorage.setItem(MULTI_TAFSIR_CACHE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedAyahTafsir(
  surah: number,
  ayah: number
): AyahTafsirData | null {
  const key = makeCacheKey(surah, ayah);
  const inMem = memoryCache.get(key);
  if (inMem) return inMem;

  const stored = readLocalCache()[key];
  if (stored && stored.arabicText && stored.tafsirText) {
    memoryCache.set(key, stored);
    return stored;
  }
  return null;
}

export async function fetchAyahWithTafsir(
  surah: number,
  ayah: number,
  signal?: AbortSignal
): Promise<AyahTafsirData> {
  const cached = getCachedAyahTafsir(surah, ayah);
  if (cached) {
    return cached;
  }

  // Check IndexedDB offline tafsir store first for Mukhtasar
  const offlineMukhtasar = await getOfflineTafsirForAyah(
    'mukhtasar',
    surah,
    ayah
  );
  if (offlineMukhtasar && offlineMukhtasar.paragraphs.length > 0) {
    const offlineData: AyahTafsirData = {
      surah,
      ayah,
      arabicText: '',
      tafsirText: offlineMukhtasar.paragraphs.join('\n\n'),
      editionKey: INDONESIAN_TAFSIR_EDITION,
      isOffline: true,
    };
    return offlineData;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error(
      'Tafsir ayat ini belum diunduh. Unduh melalui Menu Tepi → Tafsir Offline agar dapat dibaca tanpa internet.'
    );
  }

  const editionKey = INDONESIAN_TAFSIR_EDITION;
  const url = `https://quranenc.com/api/v1/translation/aya/${editionKey}/${surah}/${ayah}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    result?: {
      arabic_text?: string;
      translation?: string;
    };
  };

  const arabicText = json?.result?.arabic_text?.trim();
  const tafsirText = json?.result?.translation?.trim();

  if (!arabicText || !tafsirText) {
    throw new Error('Incomplete ayah or tafsir payload');
  }

  const data: AyahTafsirData = {
    surah,
    ayah,
    arabicText,
    tafsirText,
    editionKey,
    isOffline: false,
  };

  const key = makeCacheKey(surah, ayah);
  memoryCache.set(key, data);
  writeLocalCacheEntry(key, data);

  return data;
}

export function getCachedKitabTafsir(
  kitab: MushafKitabKey,
  surah: number,
  ayah: number
): MushafKitabTafsirResult | null {
  const key = makeMultiCacheKey(kitab, surah, ayah);
  const inMem = multiMemoryCache.get(key);
  if (inMem) return inMem;

  const stored = readMultiLocalCache()[key];
  if (stored && Array.isArray(stored.paragraphs)) {
    multiMemoryCache.set(key, stored);
    return stored;
  }
  return null;
}

async function fetchSpa5kTafsir(
  slug: string,
  surah: number,
  ayah: number,
  signal?: AbortSignal
): Promise<{ status: number; text: string }> {
  const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surah}/${ayah}.json`;
  const res = await fetch(url, { signal });
  if (res.status === 404) {
    return { status: 404, text: '' };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = (await res.json()) as { text?: string };
  return { status: 200, text: json?.text ?? '' };
}

export async function fetchKitabTafsir(
  kitab: MushafKitabKey,
  surah: number,
  ayah: number,
  signal?: AbortSignal
): Promise<MushafKitabTafsirResult> {
  // 1. Offline IndexedDB storage check FIRST (instant & works 100% offline!)
  const offlineHit = await getOfflineTafsirForAyah(kitab, surah, ayah);
  if (offlineHit) {
    const meta = OFFLINE_TAFSIR_EDITION_MAP[kitab];
    const offlineResult: MushafKitabTafsirResult = {
      kitab,
      surah,
      ayah,
      status: offlineHit.status,
      paragraphs: offlineHit.paragraphs,
      dir: meta.dir,
      sourceLabel: meta.sourceLabel,
      isOffline: true,
    };
    const key = makeMultiCacheKey(kitab, surah, ayah);
    multiMemoryCache.set(key, offlineResult);
    return offlineResult;
  }

  // 2. Local quick cache check
  const cached = getCachedKitabTafsir(kitab, surah, ayah);
  if (cached) return cached;

  // 3. Clear offline guidance if un-downloaded while offline
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const meta = OFFLINE_TAFSIR_EDITION_MAP[kitab];
    throw new Error(
      `${meta.shortTitle} untuk surat ini belum diunduh. Unduh melalui Menu Tepi → Tafsir Offline agar dapat dibaca tanpa koneksi internet.`
    );
  }

  let result: MushafKitabTafsirResult;

  if (kitab === 'mukhtasar') {
    let rawText = '';
    try {
      const url = `https://quranenc.com/api/v1/translation/aya/indonesian_mokhtasar/${surah}/${ayah}`;
      const res = await fetch(url, { signal });
      if (res.ok) {
        const json = (await res.json()) as {
          result?: { translation?: string };
        };
        rawText = json?.result?.translation ?? '';
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') throw err;
    }

    if (!rawText.trim()) {
      const spa = await fetchSpa5kTafsir(
        'indonesian-mokhtasar',
        surah,
        ayah,
        signal
      );
      rawText = spa.text;
    }

    const paragraphs = sanitizeRawTafsirToParagraphs(rawText);
    if (paragraphs.length === 0) {
      throw new Error('Tafsir Al-Mukhtashar tidak tersedia');
    }

    result = {
      kitab,
      surah,
      ayah,
      status: 'available',
      paragraphs,
      dir: 'ltr',
      sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (Bahasa Indonesia)',
      isOffline: false,
    };
  } else if (kitab === 'tabari') {
    let rawText = '';
    try {
      const url = `https://api.quran.com/api/v4/tafsirs/ar-tafsir-al-tabari/by_ayah/${surah}:${ayah}`;
      const res = await fetch(url, { signal });
      if (res.ok) {
        const json = (await res.json()) as {
          tafsir?: { text?: string };
        };
        rawText = json?.tafsir?.text ?? '';
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') throw err;
    }

    if (!rawText.trim()) {
      const spa = await fetchSpa5kTafsir(
        'ar-tafsir-al-tabari',
        surah,
        ayah,
        signal
      );
      rawText = spa.text;
    }

    const paragraphs = sanitizeRawTafsirToParagraphs(rawText);
    result = {
      kitab,
      surah,
      ayah,
      status: paragraphs.length > 0 ? 'available' : 'empty',
      paragraphs,
      dir: 'rtl',
      sourceLabel: 'جامع البيان في تأويل القرآن — الإمام الطبري',
      isOffline: false,
    };
  } else if (kitab === 'wahidi') {
    const spa = await fetchSpa5kTafsir('al-wajiz-wahidi', surah, ayah, signal);
    const paragraphs =
      spa.status === 404 ? [] : sanitizeRawTafsirToParagraphs(spa.text);
    result = {
      kitab,
      surah,
      ayah,
      status: paragraphs.length > 0 ? 'available' : 'empty',
      paragraphs,
      dir: 'rtl',
      sourceLabel: 'الوجيز وأسباب النزول — الإمام الواحدي',
      isOffline: false,
    };
  } else if (kitab === 'ibn_ashur') {
    const spa = await fetchSpa5kTafsir(
      'ar-tafseer-tahrir-al-tanwir',
      surah,
      ayah,
      signal
    );
    const paragraphs =
      spa.status === 404 ? [] : sanitizeRawTafsirToParagraphs(spa.text);
    result = {
      kitab,
      surah,
      ayah,
      status: paragraphs.length > 0 ? 'available' : 'empty',
      paragraphs,
      dir: 'rtl',
      sourceLabel: 'التحرير والتنوير — الإمام محمد الطاهر بن عاشور',
      isOffline: false,
    };
  } else {
    const meta = OFFLINE_TAFSIR_EDITION_MAP[kitab];
    let rawText = '';

    if (meta.provider === 'quranenc' && meta.quranencKey) {
      const url = `https://quranenc.com/api/v1/translation/aya/${meta.quranencKey}/${surah}/${ayah}`;
      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        result?: { translation?: string };
      };
      rawText = json?.result?.translation ?? '';
    } else if (
      meta.provider === 'alquran_cloud' ||
      meta.provider === 'quran_com'
    ) {
      if (meta.alquranEdition) {
        try {
          const url = `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/${meta.alquranEdition}`;
          const res = await fetch(url, { signal });
          if (res.ok) {
            const json = (await res.json()) as {
              data?: { text?: string };
            };
            rawText = json?.data?.text ?? '';
          }
        } catch (err) {
          if ((err as { name?: string })?.name === 'AbortError') throw err;
        }
      }

      if (!rawText.trim() && meta.quranComTranslationId) {
        const url = `https://api.quran.com/api/v4/quran/translations/${meta.quranComTranslationId}?chapter_number=${surah}`;
        const res = await fetch(url, { signal });
        if (res.ok) {
          const json = (await res.json()) as {
            translations?: Array<{ text?: string }>;
          };
          rawText = json?.translations?.[ayah - 1]?.text ?? '';
        }
      }
    } else {
      try {
        const spa = await fetchSpa5kTafsir(meta.spa5kSlug, surah, ayah, signal);
        rawText = spa.status === 404 ? '' : spa.text;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') throw err;
      }

      if (!rawText.trim() && meta.quranencKey) {
        const url = `https://quranenc.com/api/v1/translation/aya/${meta.quranencKey}/${surah}/${ayah}`;
        const res = await fetch(url, { signal });
        if (res.ok) {
          const json = (await res.json()) as {
            result?: { translation?: string };
          };
          rawText = json?.result?.translation ?? '';
        }
      }
    }

    const paragraphs = sanitizeRawTafsirToParagraphs(rawText);
    result = {
      kitab,
      surah,
      ayah,
      status: paragraphs.length > 0 ? 'available' : 'empty',
      paragraphs,
      dir: meta.dir,
      sourceLabel: meta.sourceLabel,
      isOffline: false,
    };
  }

  const key = makeMultiCacheKey(kitab, surah, ayah);
  multiMemoryCache.set(key, result);
  writeMultiLocalCacheEntry(key, result);

  return result;
}
