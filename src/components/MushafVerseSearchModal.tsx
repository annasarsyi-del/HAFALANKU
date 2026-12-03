import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Loader2, Search, WifiOff, X } from 'lucide-react';
import {
  ALL_PAGES,
  ALL_SURAHS,
  getPageForSurahAyah,
  getSurahDisplayName,
  normalizeArabicSearch,
  normalizeSearchText,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguageCode } from '../i18n/types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { QcfAyahText } from './QcfAyahText';

export interface MushafVerseSearchModalProps {
  isOpen: boolean;
  isNightMode: boolean;
  onClose: () => void;
  onSelectResult: (pageNumber: number) => void;
}

interface VerseSearchResultItem {
  key: string;
  surahId: number;
  ayahNumber: number;
  pageNumber: number;
  arabicText: string;
  translationSnippet?: string;
}

const QURAN_SEARCH_LANG_MAP: Record<AppLanguageCode, string> = {
  id: 'id',
  en: 'en',
  ar: 'ar',
  ms: 'id',
  fr: 'fr',
  ff: 'fr',
  th: 'en',
  tl: 'en',
  ja: 'ja',
  zh: 'zh',
};

function parseDirectSurahAyahQuery(
  raw: string
): { surahId: number; ayahNumber: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Numeric format: "2:255" or "2 255" or "2-255"
  const numMatch = trimmed.match(/^(\d{1,3})\s*[:.\-\s]\s*(\d{1,3})$/);
  if (numMatch) {
    const surahId = Number(numMatch[1]);
    const ayahNumber = Number(numMatch[2]);
    const surah = SURAH_BY_NUM[surahId];
    if (surah && ayahNumber >= 1 && ayahNumber <= surah.ayahCount) {
      return { surahId, ayahNumber };
    }
  }

  // Surah name + ayah number: "Al-Baqarah 255" or "البقرة 255"
  const nameNumMatch = trimmed.match(/^(.+?)\s+(\d{1,3})$/);
  if (nameNumMatch) {
    const namePart = nameNumMatch[1].trim();
    const ayahNumber = Number(nameNumMatch[2]);
    const normLatin = normalizeSearchText(namePart);
    const normAr = normalizeArabicSearch(namePart);

    const matchedSurah = ALL_SURAHS.find((s) => {
      if (normLatin && normalizeSearchText(s.id).includes(normLatin)) return true;
      if (normLatin && normalizeSearchText(s.en).includes(normLatin)) return true;
      if (normAr && normalizeArabicSearch(s.ar).includes(normAr)) return true;
      return false;
    });

    if (
      matchedSurah &&
      ayahNumber >= 1 &&
      ayahNumber <= matchedSurah.ayahCount
    ) {
      return { surahId: matchedSurah.n, ayahNumber };
    }
  }

  return null;
}

function searchLocalMushafVerses(rawQuery: string): VerseSearchResultItem[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const results: VerseSearchResultItem[] = [];
  const seen = new Set<string>();

  // 1. Exact Surah:Ayah reference
  const direct = parseDirectSurahAyahQuery(trimmed);
  if (direct) {
    const pageNumber = getPageForSurahAyah(direct.surahId, direct.ayahNumber);
    const pageObj = ALL_PAGES[pageNumber - 1];
    const ayahEntry = pageObj?.a.find(
      (a) => a.s === direct.surahId && a.n === direct.ayahNumber
    );
    const key = `${direct.surahId}:${direct.ayahNumber}`;
    seen.add(key);
    results.push({
      key,
      surahId: direct.surahId,
      ayahNumber: direct.ayahNumber,
      pageNumber,
      arabicText: ayahEntry?.t || '',
    });
  }

  // 2. Local Arabic phrase search across all 6,236 ayahs
  const arNorm = normalizeArabicSearch(trimmed);
  const hasArabicChars = /[\u0600-\u06FF]/.test(trimmed);
  if (hasArabicChars && arNorm.length >= 2) {
    for (const page of ALL_PAGES) {
      for (const ay of page.a) {
        const haystack = ay.q || normalizeArabicSearch(ay.t);
        if (!haystack.includes(arNorm)) continue;
        const key = `${ay.s}:${ay.n}`;
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({
          key,
          surahId: ay.s,
          ayahNumber: ay.n,
          pageNumber: page.p,
          arabicText: ay.t,
        });
        if (results.length >= 25) return results;
      }
    }
  }

  // 3. Matching Surah names (jump to ayah 1)
  if (!hasArabicChars && trimmed.length >= 2) {
    const normLatin = normalizeSearchText(trimmed);
    for (const s of ALL_SURAHS) {
      if (
        normalizeSearchText(s.id).includes(normLatin) ||
        normalizeSearchText(s.en).includes(normLatin)
      ) {
        const key = `${s.n}:1`;
        if (seen.has(key)) continue;
        seen.add(key);
        const startPage = getPageForSurahAyah(s.n, 1);
        const ayahEntry = ALL_PAGES[startPage - 1]?.a.find(
          (a) => a.s === s.n && a.n === 1
        );
        results.push({
          key,
          surahId: s.n,
          ayahNumber: 1,
          pageNumber: startPage,
          arabicText: ayahEntry?.t || '',
        });
        if (results.length >= 8) break;
      }
    }
  }

  return results;
}

function renderSafeTranslationSnippet(
  raw: string,
  isNightMode: boolean
): React.ReactNode {
  // Safely strip any unexpected HTML tags except <em>...</em>, rendered via React elements
  const cleaned = raw.replace(/<(?!\/?em\b)[^>]*>/gi, '');
  const parts = cleaned.split(/(<em>.*?<\/em>)/gi);
  return parts.map((part, idx) => {
    const match = part.match(/^<em>(.*?)<\/em>$/i);
    if (match) {
      return (
        <mark
          key={idx}
          className={`rounded px-0.5 font-semibold ${
            isNightMode
              ? 'bg-[#6B21A8]/45 text-[#F3E8FF]'
              : 'bg-[#EADDC0] text-[#4A1D24]'
          }`}
        >
          {match[1]}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MushafVerseSearchModal: React.FC<MushafVerseSearchModalProps> = ({
  isOpen,
  isNightMode,
  onClose,
  onSelectResult,
}) => {
  const { language, languageMeta, t } = useLanguage();
  const isOnline = useOnlineStatus();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<VerseSearchResultItem[]>(
    []
  );
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);

  // Focus input when opened & clear stale remote results
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const localResults = useMemo(() => searchLocalMushafVerses(query), [query]);

  // Debounced live online Quran.com v4 search (supports Arabic phrases + translation keywords)
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 2 || !isOnline) {
      setRemoteResults([]);
      setIsSearchingRemote(false);
      return;
    }

    // If purely a Surah:Ayah coordinate like "2:255", local already resolved it immediately
    if (/^\d{1,3}\s*[:.\-\s]\s*\d{1,3}$/.test(trimmed)) {
      setRemoteResults([]);
      setIsSearchingRemote(false);
      return;
    }

    const controller = new AbortController();
    setIsSearchingRemote(true);

    const timer = window.setTimeout(async () => {
      try {
        const apiLang = QURAN_SEARCH_LANG_MAP[language] ?? 'en';
        const url = `https://api.quran.com/api/v4/search?q=${encodeURIComponent(
          trimmed
        )}&size=20&page=1&language=${encodeURIComponent(apiLang)}`;
        const resp = await fetch(url, { signal: controller.signal });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const json = (await resp.json()) as {
          search?: {
            results?: Array<{
              verse_key?: string;
              text?: string;
              translations?: Array<{ text?: string }>;
            }>;
          };
        };

        if (controller.signal.aborted) return;

        const apiRows = json?.search?.results ?? [];
        const parsed: VerseSearchResultItem[] = [];
        for (const row of apiRows) {
          const parts = (row.verse_key ?? '').split(':');
          const surahId = Number(parts[0]);
          const ayahNumber = Number(parts[1]);
          if (
            !Number.isInteger(surahId) ||
            !Number.isInteger(ayahNumber) ||
            surahId < 1 ||
            surahId > 114
          ) {
            continue;
          }
          parsed.push({
            key: `${surahId}:${ayahNumber}`,
            surahId,
            ayahNumber,
            pageNumber: getPageForSurahAyah(surahId, ayahNumber),
            arabicText: (row.text ?? '').trim(),
            translationSnippet: row.translations?.[0]?.text?.trim(),
          });
        }
        setRemoteResults(parsed);
      } catch {
        if (!controller.signal.aborted) {
          setRemoteResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingRemote(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, isOnline, language, query]);

  // Merge local + remote results without duplicates, preferring richer Arabic text / translation snippet
  const mergedResults = useMemo(() => {
    const byKey = new Map<string, VerseSearchResultItem>();

    // Keep exact Surah:Ayah hit at the very top if present
    const direct = parseDirectSurahAyahQuery(query);
    if (direct) {
      const directItem = localResults.find(
        (r) => r.surahId === direct.surahId && r.ayahNumber === direct.ayahNumber
      );
      if (directItem) {
        byKey.set(directItem.key, directItem);
      }
    }

    // Add remote results (full Arabic verse text + translation matches)
    for (const r of remoteResults) {
      if (!byKey.has(r.key)) {
        byKey.set(r.key, r);
      } else {
        const existing = byKey.get(r.key)!;
        if (!existing.arabicText && r.arabicText) {
          existing.arabicText = r.arabicText;
        }
        if (!existing.translationSnippet && r.translationSnippet) {
          existing.translationSnippet = r.translationSnippet;
        }
      }
    }

    // Append remaining local instant matches
    for (const l of localResults) {
      if (!byKey.has(l.key)) {
        byKey.set(l.key, l);
      }
    }

    return Array.from(byKey.values()).slice(0, 30);
  }, [localResults, query, remoteResults]);

  if (!isOpen || typeof document === 'undefined') return null;

  const ui = t.verseSearchModal;
  const trimmedQuery = query.trim();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.title}
      dir={languageMeta.dir}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[48] flex items-end sm:items-center justify-center bg-transparent px-2.5 sm:px-4 pb-[calc(9.15rem+env(safe-area-inset-bottom,0px))] pt-[calc(3.75rem+env(safe-area-inset-top,0px))]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[68dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border transition-colors ${
          isNightMode
            ? 'border-[#343944] bg-[#16181D] text-[#F0ECE1] shadow-[0_-12px_40px_rgba(0,0,0,0.62)]'
            : 'border-[#CDB89E] bg-[#FAF6EB] text-[#241C15] shadow-[0_-12px_36px_rgba(45,20,24,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]'
        }`}
      >
        {/* Mobile grabber bar */}
        <div
          aria-hidden="true"
          className="flex justify-center pt-2.5 pb-1 sm:hidden"
        >
          <span
            className={`h-1 w-10 rounded-full ${
              isNightMode ? 'bg-[#3C414E]' : 'bg-[#CDB89E]'
            }`}
          />
        </div>

        {/* Header */}
        <div
          className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-5 py-3 ${
            isNightMode
              ? 'border-[#2D323D] bg-[#1D2027]'
              : 'border-[#D8CBB8]/80 bg-[#F3ECE0]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Search
              className={`h-4 w-4 shrink-0 ${
                isNightMode ? 'text-[#E3BE72]' : 'text-[#8E6F2C]'
              }`}
            />
            <h3
              className={`truncate text-sm sm:text-base font-bold ${
                isNightMode ? 'text-[#F5E6C4]' : 'text-[#4A1D24]'
              }`}
            >
              {ui.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className={`btn-liquid-motion flex h-9 w-9 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
              isNightMode
                ? 'border-[#3C414E] bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-[#EFE7D6]'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="shrink-0 px-4 sm:px-5 pt-3.5 pb-2.5">
          <div className="relative">
            <Search
              className={`pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                isNightMode ? 'text-[#D4B475]/80' : 'text-[#8E6F2C]'
              }`}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.placeholder}
              aria-label={ui.inputAria}
              autoComplete="off"
              className={`w-full min-h-[44px] rounded-2xl border ps-10 pe-10 text-sm focus:outline-none transition-colors ${
                isNightMode
                  ? 'border-[#3C414E] bg-[#1F232C] text-[#F3EFE6] placeholder:text-[#A8A090] focus:border-[#D4B475]'
                  : 'border-[#D8CBB8] bg-white/90 text-[#241C15] placeholder:text-[#6B5A4D]/65 focus:border-[#4A1D24]'
              }`}
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={ui.clearAria}
                className={`btn-liquid-motion absolute end-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${
                  isNightMode
                    ? 'text-[#C8C0B0] hover:bg-white/10'
                    : 'text-[#6B5A4D] hover:bg-black/5'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {!isOnline && (
            <div
              className={`mt-2 flex items-center gap-1.5 text-[11px] ${
                isNightMode ? 'text-[#D4B475]' : 'text-[#75581C]'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              <span>{ui.offlineNote}</span>
            </div>
          )}

          {trimmedQuery.length >= 2 && (
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span
                className={`font-semibold tabular-nums ${
                  isNightMode ? 'text-[#C8C0B0]' : 'text-[#6B5A4D]'
                }`}
              >
                {isSearchingRemote && mergedResults.length === 0
                  ? ui.searching
                  : ui.resultsCount(mergedResults.length)}
              </span>
              {isSearchingRemote && (
                <Loader2
                  className={`h-3.5 w-3.5 animate-spin ${
                    isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                  }`}
                />
              )}
            </div>
          )}
        </div>

        {/* Scrollable Results List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          {trimmedQuery.length < 2 ? (
            <p
              className={`py-8 text-center text-xs sm:text-sm leading-relaxed ${
                isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
              }`}
            >
              {ui.hint}
            </p>
          ) : isSearchingRemote && mergedResults.length === 0 ? (
            <div className="space-y-2.5 py-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-20 rounded-2xl animate-pulse ${
                    isNightMode ? 'bg-[#222630]' : 'bg-[#EFE6D5]'
                  }`}
                />
              ))}
            </div>
          ) : mergedResults.length === 0 ? (
            <p
              className={`py-10 text-center text-xs sm:text-sm leading-relaxed ${
                isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
              }`}
            >
              {ui.noResults}
            </p>
          ) : (
            <div
              className={`divide-y rounded-2xl border overflow-hidden ${
                isNightMode
                  ? 'divide-[#2A2F3A] border-[#2D323D] bg-[#1C1F26]'
                  : 'divide-[#D8CBB8]/70 border-[#D8CBB8] bg-white/85'
              }`}
            >
              {mergedResults.map((item) => {
                const surahName =
                  getSurahDisplayName(item.surahId) ||
                  SURAH_BY_NUM[item.surahId]?.id ||
                  `${t.card.surahPrefix} ${item.surahId}`;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onSelectResult(item.pageNumber);
                      onClose();
                    }}
                    className={`w-full px-3.5 py-3 text-start transition-colors cursor-pointer ${
                      isNightMode
                        ? 'hover:bg-[#252A35] active:bg-[#2C313E]'
                        : 'hover:bg-[#F5EFE2] active:bg-[#EDE2CC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <div className="flex items-center gap-1.5 min-w-0 font-semibold">
                        <span
                          className={`truncate ${
                            isNightMode ? 'text-[#F5E6C4]' : 'text-[#4A1D24]'
                          }`}
                        >
                          {surahName}
                        </span>
                        <span aria-hidden="true" className="opacity-45">
                          ·
                        </span>
                        <span
                          className={`shrink-0 tabular-nums ${
                            isNightMode ? 'text-[#E3BE72]' : 'text-[#75581C]'
                          }`}
                        >
                          {t.detail.ayahLabel(item.ayahNumber)}
                        </span>
                        <span aria-hidden="true" className="opacity-45">
                          ·
                        </span>
                        <span
                          className={`shrink-0 tabular-nums ${
                            isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
                          }`}
                        >
                          {t.mushafReader.pageShort(item.pageNumber)}
                        </span>
                      </div>
                      <ArrowUpRight
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                        }`}
                      />
                    </div>

                    {item.arabicText && (
                      <QcfAyahText
                        as="p"
                        surahId={item.surahId}
                        ayahNumber={item.ayahNumber}
                        pageNumber={item.pageNumber}
                        fallbackText={item.arabicText}
                        showEndMarker
                        lazy
                        endMarkerClassName={
                          isNightMode ? 'text-[#D4B475]' : 'text-[#7C6335]'
                        }
                        className={`mt-1.5 text-[21px] sm:text-[23px] leading-[1.95] text-right line-clamp-2 ${
                          isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
                        }`}
                      />
                    )}

                    {item.translationSnippet && (
                      <p
                        className={`mt-1 text-xs leading-relaxed line-clamp-2 ${
                          isNightMode ? 'text-[#C8C0B0]' : 'text-[#5B4C3E]'
                        }`}
                      >
                        {renderSafeTranslationSnippet(
                          item.translationSnippet,
                          isNightMode
                        )}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
