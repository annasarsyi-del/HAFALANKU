import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  DUA_CATEGORIES,
  QURAN_DUAS,
  type DuaCategoryId,
  type QuranDuaItem,
} from '../data/quranDuas';
import {
  getLocalizedDuaReference,
  getLocalizedDuaTitle,
  getLocalizedDuaTranslation,
} from '../data/quranDuasI18n';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';
import { useLanguage } from '../i18n/LanguageContext';
import { QcfAyahText } from './QcfAyahText';

const LEGACY_CACHE_STORAGE_KEY = 'hafalanku_uthmani_dua_ayahs_v1';
const CACHE_STORAGE_KEY = 'hafalanku_uthmani_dua_ayahs_v2';

// Module-level memory cache & in-flight request deduplication
const memoryAyahCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string>>();
let storageHydrated = false;

function hydrateFromStorage(): void {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    window.localStorage.removeItem(LEGACY_CACHE_STORAGE_KEY);
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === 'object') {
      for (const [key, val] of Object.entries(parsed)) {
        if (typeof val === 'string' && val.trim().length > 0) {
          memoryAyahCache.set(key, cleanUthmanicText(val));
        }
      }
    }
  } catch {
    // Ignore corrupt or unavailable localStorage
  }
}

let persistTimer: number | null = null;
function schedulePersistCache(): void {
  if (typeof window === 'undefined') return;
  if (persistTimer !== null) return;
  persistTimer = window.setTimeout(() => {
    persistTimer = null;
    try {
      const obj: Record<string, string> = {};
      memoryAyahCache.forEach((v, k) => {
        obj[k] = v;
      });
      window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore quota errors
    }
  }, 400);
}

function getAyahKeysForDua(dua: QuranDuaItem): string[] {
  const keys: string[] = [];
  for (let a = dua.ayahStart; a <= dua.ayahEnd; a++) {
    keys.push(`${dua.surahNumber}:${a}`);
  }
  return keys;
}

async function fetchSingleUthmaniAyah(key: string): Promise<string> {
  hydrateFromStorage();
  const cached = memoryAyahCache.get(key);
  if (cached) return cached;

  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const promise = fetch(
    `https://api.alquran.cloud/v1/ayah/${key}/quran-uthmani`
  )
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        code?: number;
        data?: { text?: string };
      };
      const rawText = json?.data?.text?.trim();
      if (!rawText) {
        throw new Error('Empty ayah text');
      }
      const text = cleanUthmanicText(rawText);
      memoryAyahCache.set(key, text);
      schedulePersistCache();
      return text;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

export const QuranDuasSection: React.FC = () => {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] =
    useState<DuaCategoryId>('all');
  const [ayahTexts, setAyahTexts] = useState<Record<string, string>>(() => {
    hydrateFromStorage();
    const initial: Record<string, string> = {};
    memoryAyahCache.forEach((v, k) => {
      initial[k] = v;
    });
    return initial;
  });
  const [failedKeys, setFailedKeys] = useState<Set<string>>(() => new Set());
  const [retryCounter, setRetryCounter] = useState(0);
  const scrollListRef = useRef<HTMLDivElement | null>(null);

  // Filter duas by selected category (deduplicate overlapping Surah:Ayah in 'all')
  const visibleDuas = useMemo(() => {
    if (selectedCategory !== 'all') {
      return QURAN_DUAS.filter((d) => d.category === selectedCategory);
    }
    const seen = new Set<string>();
    return QURAN_DUAS.filter((d) => {
      const refKey = `${d.surahNumber}:${d.ayahStart}-${d.ayahEnd}`;
      if (seen.has(refKey)) return false;
      seen.add(refKey);
      return true;
    });
  }, [selectedCategory]);

  // Reset scroll to top when changing theme category
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedCategory]);

  // Fetch missing Uthmanic Arabic ayahs for the visible category with bounded concurrency
  useEffect(() => {
    hydrateFromStorage();
    let cancelled = false;

    const neededKeys: string[] = [];
    const seen = new Set<string>();
    for (const dua of visibleDuas) {
      for (const key of getAyahKeysForDua(dua)) {
        if (!seen.has(key) && !memoryAyahCache.has(key)) {
          seen.add(key);
          neededKeys.push(key);
        }
      }
    }

    if (neededKeys.length === 0) return;

    let cursor = 0;
    const CONCURRENCY = 6;

    const runWorker = async () => {
      while (!cancelled && cursor < neededKeys.length) {
        const key = neededKeys[cursor++];
        try {
          const text = await fetchSingleUthmaniAyah(key);
          if (!cancelled) {
            setAyahTexts((prev) =>
              prev[key] === text ? prev : { ...prev, [key]: text }
            );
            setFailedKeys((prev) => {
              if (!prev.has(key)) return prev;
              const next = new Set(prev);
              next.delete(key);
              return next;
            });
          }
        } catch {
          if (!cancelled) {
            setFailedKeys((prev) => {
              const next = new Set(prev);
              next.add(key);
              return next;
            });
          }
        }
      }
    };

    const workerCount = Math.min(CONCURRENCY, neededKeys.length);
    const workers = Array.from({ length: workerCount }, () => runWorker());
    void Promise.all(workers);

    return () => {
      cancelled = true;
    };
  }, [visibleDuas, retryCounter]);

  const handleRetryAyahs = useCallback((keys: string[]) => {
    setFailedKeys((prev) => {
      const next = new Set(prev);
      keys.forEach((k) => next.delete(k));
      return next;
    });
    setRetryCounter((c) => c + 1);
  }, []);

  return (
    <div className="w-full space-y-4 pb-24">
      {/* Clean Dedicated Section Header */}
      <div className="space-y-1">
        <h1 className="text-lg sm:text-xl font-bold text-[#4A1D24]">
          {t.duas.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A4A4F]">
          {t.duas.subtitle}
        </p>
      </div>

      {/* Horizontally Scrollable Thematic Sub-Menu Buttons */}
      <nav
        aria-label={t.duas.categoriesAria}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
      >
        {DUA_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              aria-pressed={isActive}
              className={`btn-liquid-motion inline-flex min-h-[38px] shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#4A1D24] border-[#4A1D24] text-white shadow-[0_4px_12px_rgba(74,29,36,0.22)]'
                  : 'bg-[#F5EFE2] border-[#D8C4A9]/70 text-[#4A1D24] hover:bg-white/90'
              }`}
            >
              {t.duas.categories[cat.id] ?? cat.label}
            </button>
          );
        })}
      </nav>

      {/* Quranic Duas Feed */}
      <div
        ref={scrollListRef}
        className="grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        {visibleDuas.map((dua) => {
          const keys = getAyahKeysForDua(dua);
          const allLoaded = keys.every((k) => Boolean(ayahTexts[k]));
          const hasFailed = keys.some((k) => failedKeys.has(k));
          const localizedTitle = getLocalizedDuaTitle(dua, language);
          const localizedRef = getLocalizedDuaReference(dua, language);
          const localizedTranslation = getLocalizedDuaTranslation(dua, language);

          return (
            <article
              key={dua.id}
              className="rounded-2xl border border-[#CDB89E]/60 bg-[#FAF6EE] p-4 shadow-xs space-y-2.5"
            >
              {/* Title + Clean Unboxed Reference Metadata */}
              <div className="flex items-start justify-between gap-2.5">
                <h2 className="text-sm font-bold leading-snug text-[#4A1D24]">
                  {localizedTitle}
                </h2>
                <span className="shrink-0 text-[11px] font-semibold text-[#8E6F2C] whitespace-nowrap">
                  {localizedRef}
                </span>
              </div>

              {/* Exact Uthmanic Arabic Text */}
              {allLoaded ? (
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-right text-[21px] sm:text-[23px] leading-[2.1] text-[#2D1418] pt-0.5"
                >
                  {keys.map((key, idx) => {
                    const ayahNum = dua.ayahStart + idx;
                    return (
                      <React.Fragment key={key}>
                        <QcfAyahText
                          as="span"
                          surahId={dua.surahNumber}
                          ayahNumber={ayahNum}
                          fallbackText={ayahTexts[key] ?? ''}
                          showEndMarker
                          lazy
                          endMarkerClassName="text-[#8E6F2C]"
                        />
                        {idx < keys.length - 1 && ' '}
                      </React.Fragment>
                    );
                  })}
                </p>
              ) : hasFailed ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D8C4A9]/60 bg-[#FAF6EE]/80 px-3 py-2">
                  <span className="text-xs text-[#6A5A5F]">
                    {t.duas.loadError}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRetryAyahs(keys)}
                    className="btn-liquid-motion inline-flex items-center gap-1 rounded-full bg-[#4A1D24] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{t.duas.retryBtn}</span>
                  </button>
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="space-y-2 py-1.5"
                  dir="rtl"
                >
                  <div className="h-4 w-full rounded-full bg-[#DFD5BE]/80 animate-pulse" />
                  <div className="h-4 w-4/5 rounded-full bg-[#DFD5BE]/65 animate-pulse" />
                </div>
              )}

              {/* Localized Meaning / Translation */}
              <p
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="text-xs leading-relaxed text-[#5C4938]"
              >
                {language === 'ar' ? (
                  <>«{localizedTranslation}»</>
                ) : (
                  <>&ldquo;{localizedTranslation}&rdquo;</>
                )}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
