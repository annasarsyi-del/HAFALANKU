import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import {
  getSurahDisplayName,
  SURAH_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';
import { AyahBadge } from './AyahBadge';
import { useLanguage } from '../i18n/LanguageContext';
import {
  fetchAyahWithTafsir,
  getCachedAyahTafsir,
  type AyahTafsirData,
} from '../lib/ayahTafsir';
import type { AyahOpening } from '../types/quran';

interface AyahDetailViewProps {
  pageNumber: number;
  juzNumber: number;
  ayahsOnPage: AyahOpening[];
  selectedIndex: number | null;
  memorizedAyahSet?: Set<string>;
  fluentAyahSet?: Set<string>;
  onToggleAyahMemorized?: (surahId: number, ayahNumber: number) => void;
  onToggleAyahFluent?: (surahId: number, ayahNumber: number) => void;
  onSelectIndex: (nextIndex: number) => void;
  onBack: () => void;
}

export const AyahDetailView: React.FC<AyahDetailViewProps> = ({
  pageNumber,
  juzNumber,
  ayahsOnPage,
  selectedIndex,
  memorizedAyahSet,
  fluentAyahSet,
  onToggleAyahMemorized,
  onToggleAyahFluent,
  onSelectIndex,
  onBack,
}) => {
  const { t } = useLanguage();
  const currentAyah =
    selectedIndex !== null ? (ayahsOnPage[selectedIndex] ?? null) : null;

  const [data, setData] = useState<AyahTafsirData | null>(() =>
    currentAyah
      ? getCachedAyahTafsir(currentAyah.s, currentAyah.n)
      : null
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [copied, setCopied] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack, selectedIndex]);

  useEffect(() => {
    if (!currentAyah) return;
    scrollContainerRef.current?.scrollTo({ top: 0 });
    setCopied(false);

    const cached = getCachedAyahTafsir(currentAyah.s, currentAyah.n);
    if (cached) {
      setData(cached);
      setLoading(false);
      setErrorMessage(null);
      return;
    }

    const controller = new AbortController();
    setData(null);
    setLoading(true);
    setErrorMessage(null);

    fetchAyahWithTafsir(currentAyah.s, currentAyah.n, controller.signal)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : t.ayahDetail.errorText;
        setErrorMessage(msg);
        setLoading(false);
      });

    return () => controller.abort();
  }, [currentAyah, retryToken, t.ayahDetail.errorText]);

  if (!currentAyah || selectedIndex === null || typeof document === 'undefined') {
    return null;
  }

  const surah = SURAH_BY_NUM[currentAyah.s];
  const surahName = getSurahDisplayName(currentAyah.s);
  const hasPrev = selectedIndex > 0;
  const hasNext = selectedIndex < ayahsOnPage.length - 1;
  const ayahKey = `${currentAyah.s}:${currentAyah.n}`;
  const isAyahMemorized = memorizedAyahSet?.has(ayahKey) ?? false;
  const isAyahFluent = fluentAyahSet?.has(ayahKey) ?? false;

  const handleCopy = async () => {
    if (!data) return;
    const arabicForCopy = (data.arabicText || currentAyah.t || '').trim();
    const text = `${surah?.n}. ${surahName} (${t.detail.ayahLabel(currentAyah.n)})\n\n${arabicForCopy} ﴿${toArabicIndicDigits(currentAyah.n)}﴾\n\n${t.ayahDetail.tafsirTitle}:\n${data.tafsirText}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${surahName} - ${t.detail.ayahLabel(currentAyah.n)}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[#F7F2EC] text-[#2D1A1F]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Sticky Top Bar with Back Button in Top-Right Corner */}
      <header className="sticky top-0 z-10 ios-glass-sand border-b border-[#CDB89E]/50 pt-safe shadow-xs">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C6D33] tabular-nums">
              <span>{t.overview.pageShort(pageNumber)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.detail.juzLabel(juzNumber)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.detail.ayahLabel(currentAyah.n)}</span>
            </div>
            <h1 className="truncate text-sm sm:text-base font-bold text-[#4A0E17]">
              {surah?.n}. {surahName}{' '}
              {surah?.ar && (
                <span className="font-arabic font-normal text-base text-[#4A0E17]/90">
                  ﴿{surah.ar}﴾
                </span>
              )}
            </h1>
          </div>

          {/* Tombol Kembali di pojok kanan atas */}
          <button
            type="button"
            onClick={onBack}
            aria-label={t.ayahDetail.backAria}
            className="btn-liquid-glass inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold text-[#4A0E17] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.ayahDetail.backBtn}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-[calc(6rem+env(safe-area-inset-bottom,0px))]"
      >
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Complete Arabic Ayah Card */}
          <section
            aria-label={t.detail.ayahLabel(currentAyah.n)}
            className="rounded-2xl border border-[#CDB89E]/60 ios-glass-sand p-5 sm:p-7 shadow-md"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#CDB89E]/40">
              <div className="inline-flex items-center gap-2">
                <span className="rounded-lg bg-[#4A0E17] px-2.5 py-1 text-xs font-bold text-[#FDFBF7] tabular-nums">
                  {t.detail.ayahLabel(currentAyah.n)}
                </span>
                <AyahBadge number={currentAyah.n} className="text-xl" />
              </div>

              {data && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-liquid-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#4A0E17] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{t.ayahDetail.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#8C6D33]" />
                      <span>{t.ayahDetail.copyBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {loading ? (
              <div className="pt-5 space-y-4">
                <p
                  dir="rtl"
                  className="font-arabic text-right text-2xl sm:text-3xl leading-[2.3] text-[#2D1A1F]/45"
                >
                  {currentAyah.t}
                </p>
                <div className="space-y-2 animate-pulse" dir="rtl">
                  <div className="h-5 w-full rounded-lg bg-[#D8C4A9]/40" />
                  <div className="h-5 w-4/5 rounded-lg bg-[#D8C4A9]/40" />
                </div>
              </div>
            ) : data ? (
              <p
                dir="rtl"
                className="pt-5 font-arabic text-right text-2xl sm:text-3xl leading-[2.4] text-[#2D1A1F]"
              >
                {(() => {
                  const rawArabic = (data.arabicText || currentAyah.t || '').trim();
                  const words = rawArabic.split(/\s+/).filter(Boolean);
                  const lastWord = words.pop() || '';
                  const leadingText = words.join(' ');
                  return (
                    <span>
                      {leadingText}
                      {leadingText ? ' ' : ''}
                      <span className="whitespace-nowrap">
                        {lastWord}
                        <AyahBadge number={currentAyah.n} className="mx-1.5" />
                      </span>
                    </span>
                  );
                })()}
              </p>
            ) : (
              <p
                dir="rtl"
                className="pt-5 font-arabic text-right text-2xl sm:text-3xl leading-[2.3] text-[#2D1A1F]"
              >
                {currentAyah.t}
              </p>
            )}

            {(onToggleAyahMemorized || onToggleAyahFluent) && (
              <div className="mt-5 pt-4 border-t border-[#CDB89E]/40 grid grid-cols-2 gap-2.5">
                {onToggleAyahMemorized && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleAyahMemorized(currentAyah.s, currentAyah.n)
                    }
                    aria-pressed={isAyahMemorized}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 text-xs sm:text-sm font-semibold cursor-pointer ${
                      isAyahMemorized
                        ? 'btn-liquid-maroon text-[#FDFBF7]'
                        : 'btn-liquid-glass text-[#2D1A1F]'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                        isAyahMemorized
                          ? 'border-[#D8C4A9] bg-[#D8C4A9] text-[#4A0E17]'
                          : 'border-[#A7A08B] bg-white/90'
                      }`}
                    >
                      {isAyahMemorized && (
                        <Check className="h-3 w-3 stroke-[3]" />
                      )}
                    </span>
                    <span>{t.card.memorizedBtn}</span>
                  </button>
                )}

                {onToggleAyahFluent && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleAyahFluent(currentAyah.s, currentAyah.n)
                    }
                    aria-pressed={isAyahFluent}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 text-xs sm:text-sm font-semibold cursor-pointer ${
                      isAyahFluent
                        ? 'btn-liquid-gold text-white'
                        : 'btn-liquid-glass text-[#2D1A1F]'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                        isAyahFluent
                          ? 'border-white bg-white text-[#8C6D33]'
                          : 'border-[#A7A08B] bg-white/90'
                      }`}
                    >
                      {isAyahFluent && (
                        <Check className="h-3 w-3 stroke-[3]" />
                      )}
                    </span>
                    <span>{t.card.fluentBtn}</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Tafsir Mukhtashor Card */}
          <section
            aria-label={t.ayahDetail.tafsirTitle}
            className="rounded-2xl border border-[#CDB89E]/60 bg-[#FAF6EE] p-5 sm:p-6 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between gap-2 text-[#4A0E17]">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4.5 w-4.5 text-[#8C6D33] shrink-0" />
                <h2 className="text-sm sm:text-base font-bold">
                  {t.ayahDetail.tafsirTitle}
                </h2>
              </div>
              {data?.isOffline && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <HardDrive className="h-3 w-3 shrink-0" />
                  <span>{t.ayahDetail.savedOfflineBadge}</span>
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-2.5 pt-1 animate-pulse">
                <p className="text-xs font-medium text-[#6A5A5F]">
                  {t.ayahDetail.loadingText}
                </p>
                <div className="h-4 w-full rounded bg-[#EAE0D0]" />
                <div className="h-4 w-11/12 rounded bg-[#EAE0D0]" />
                <div className="h-4 w-4/5 rounded bg-[#EAE0D0]" />
              </div>
            ) : errorMessage ? (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50 p-4 space-y-3">
                <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setRetryToken((n) => n + 1)}
                  className="btn-liquid-maroon inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#FDFBF7] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.ayahDetail.retryBtn}</span>
                </button>
              </div>
            ) : data ? (
              <>
                <p className="text-sm sm:text-base leading-[1.85] text-[#2D1A1F] whitespace-pre-line">
                  {data.tafsirText}
                </p>
                <p className="pt-2 border-t border-[#E8DCCB] text-[11px] font-medium text-[#6A5A5F]">
                  {t.ayahDetail.tafsirSource}
                </p>
              </>
            ) : null}
          </section>

          {/* Sequential Prev / Next Ayah Controls on This Page */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelectIndex(selectedIndex - 1)}
              className="btn-liquid-glass flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0E17] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180 shrink-0" />
              <span className="truncate">{t.ayahDetail.prevAyahBtn}</span>
            </button>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onSelectIndex(selectedIndex + 1)}
              className="btn-liquid-glass flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0E17] cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="truncate">{t.ayahDetail.nextAyahBtn}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
