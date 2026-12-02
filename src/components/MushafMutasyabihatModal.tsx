import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  BookOpen,
  GitCompareArrows,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AL_JADWAL_ADZ_DZAHABI_SOURCE,
  getMutasyabihatEntry,
} from '../data/mutasyabihat';
import {
  getPageForSurahAyah,
  getSurahDisplayName,
  SURAH_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getCachedFullAyahArabicText,
  resolveFullAyahArabicText,
} from '../lib/ayahTafsir';
import { formatArabicSurahTitle } from '../lib/mushafOfflineDb';
import { QcfAyahText } from './QcfAyahText';

export interface MushafMutasyabihatTarget {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
}

export interface MushafMutasyabihatModalProps {
  target: MushafMutasyabihatTarget | null;
  isNightMode: boolean;
  onClose: () => void;
  onJumpToPage?: (pageNumber: number) => void;
}

export const MushafMutasyabihatModal: React.FC<
  MushafMutasyabihatModalProps
> = ({ target, isNightMode, onClose, onJumpToPage }) => {
  const { language, t } = useLanguage();
  const openedAtRef = useRef(0);
  const [liveArabicVerse, setLiveArabicVerse] = useState('');

  const entry = target
    ? getMutasyabihatEntry(target.surahId, target.ayahNumber)
    : null;

  useEffect(() => {
    if (!target) {
      setLiveArabicVerse('');
      return;
    }
    openedAtRef.current = Date.now();
    const cached = getCachedFullAyahArabicText(
      target.surahId,
      target.ayahNumber
    );
    if (cached) {
      setLiveArabicVerse(cached);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setLiveArabicVerse('');
    void resolveFullAyahArabicText(
      target.surahId,
      target.ayahNumber,
      target.pageNumber,
      controller.signal
    )
      .then((text) => {
        if (!cancelled && text) {
          setLiveArabicVerse(text);
        }
      })
      .catch(() => {
        // Fallback to curated entry verseText cleanly
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, target]);

  if (!target || !entry || typeof document === 'undefined') {
    return null;
  }

  const surahMeta = SURAH_BY_NUM[target.surahId];
  const surahName =
    getSurahDisplayName(target.surahId) ||
    surahMeta?.en ||
    `${t.card.surahPrefix} ${target.surahId}`;
  const arabicSurahTitle = formatArabicSurahTitle(
    surahMeta?.ar,
    target.surahId
  );
  const displayVerseText = liveArabicVerse || entry.verseText;
  const noteText =
    entry.notes[language] || entry.notes.id || entry.notes.en;

  const modalUi = t.mutasyabihatModal;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${modalUi.title} — ${surahName} ${t.detail.ayahLabel(target.ayahNumber)}`}
      onClick={(e) => {
        e.stopPropagation();
        if (Date.now() - openedAtRef.current < 320) return;
        onClose();
      }}
      className={`fixed inset-0 z-[82] flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px] transition-opacity ${
        isNightMode ? 'bg-black/68' : 'bg-[#2D1418]/45'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex w-full max-w-xl max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border shadow-[0_24px_60px_rgba(0,0,0,0.34)] ${
          isNightMode
            ? 'border-[#343944] bg-[#16181D] text-[#F0ECE1]'
            : 'border-[#D8CBB8] bg-[#FAF6EB] text-[#241C15]'
        }`}
      >
        {/* Drag handle on narrow mobile bottom-sheet */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div
            className={`h-1 w-10 rounded-full ${
              isNightMode ? 'bg-[#3A404D]' : 'bg-[#D2C4AD]'
            }`}
          />
        </div>

        {/* Modal Header */}
        <div
          className={`flex items-start justify-between gap-3 border-b px-4 sm:px-5 py-3.5 shrink-0 ${
            isNightMode
              ? 'border-[#2D323D] bg-[#1B1E25]'
              : 'border-[#E2D6C1] bg-[#F3ECE0]'
          }`}
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                  isNightMode
                    ? 'bg-[#2D7A62]/30 text-[#7AD3B4] border border-[#7AD3B4]/30'
                    : 'bg-[#145A4A]/12 text-[#145A4A] border border-[#145A4A]/25'
                }`}
              >
                <GitCompareArrows className="h-3 w-3 shrink-0" />
                <span>{modalUi.title}</span>
              </span>
              <span
                className={`text-xs font-bold tabular-nums ${
                  isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                }`}
              >
                {surahName} · {t.detail.ayahLabel(target.ayahNumber)}
              </span>
            </div>

            <p
              dir="rtl"
              lang="ar"
              className={`font-arabic text-xs sm:text-[13px] font-semibold ${
                isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
              }`}
            >
              {AL_JADWAL_ADZ_DZAHABI_SOURCE}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={modalUi.closeAria}
            className={`flex min-h-[44px] min-w-[44px] -m-1.5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer active:scale-95 ${
              isNightMode
                ? 'border-[#3C414E] bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-[#EFE7D6]'
            }`}
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
          {/* 1. Selected Verse Card */}
          <section
            aria-label={modalUi.selectedVerseLabel}
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 ${
              isNightMode
                ? 'border-[#2D323D] bg-[#1C1F26]'
                : 'border-[#D8CBB8] bg-white/85 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10.5px] font-bold uppercase tracking-wider ${
                  isNightMode ? 'text-[#7AD3B4]' : 'text-[#145A4A]'
                }`}
              >
                {modalUi.selectedVerseLabel}
              </span>
              <span
                dir="rtl"
                lang="ar"
                className={`font-arabic-quran text-sm font-normal ${
                  isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                }`}
              >
                {arabicSurahTitle} ﴿{toArabicIndicDigits(target.ayahNumber)}﴾
              </span>
            </div>

            <QcfAyahText
              as="p"
              surahId={target.surahId}
              ayahNumber={target.ayahNumber}
              pageNumber={target.pageNumber}
              fallbackText={displayVerseText}
              showEndMarker
              endMarkerClassName={
                isNightMode ? 'text-[#C084FC]' : 'text-[#6B21A8]'
              }
              className={`text-right text-[23px] sm:text-[26px] leading-[2.1] ${
                isNightMode ? 'text-[#F5F2EA]' : 'text-[#241C15]'
              }`}
            />
          </section>

          {/* 2. Pembeda & Note Section */}
          <section
            aria-label={modalUi.differenceLabel}
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 ${
              isNightMode
                ? 'border-[#2D7A62]/40 bg-[#182421]'
                : 'border-[#145A4A]/22 bg-[#EEF5F2]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Sparkles
                className={`h-3.5 w-3.5 shrink-0 ${
                  isNightMode ? 'text-[#7AD3B4]' : 'text-[#145A4A]'
                }`}
              />
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  isNightMode ? 'text-[#7AD3B4]' : 'text-[#145A4A]'
                }`}
              >
                {modalUi.differenceLabel}
              </span>
            </div>

            <p
              dir="rtl"
              lang="ar"
              className={`font-arabic-quran text-right rounded-xl border px-3 py-2 text-base sm:text-lg leading-relaxed ${
                isNightMode
                  ? 'border-[#2D7A62]/45 bg-[#121A18] text-[#D7EFE6]'
                  : 'border-[#145A4A]/18 bg-white/80 text-[#0F473A]'
              }`}
            >
              {entry.arabicCue}
            </p>

            <p
              className={`text-xs sm:text-[13px] leading-relaxed font-medium ${
                isNightMode ? 'text-[#DFDBD0]' : 'text-[#241C15]'
              }`}
            >
              {noteText}
            </p>
          </section>

          {/* 3. Parallel / Similar Verses List */}
          <section
            aria-label={modalUi.parallelsHeading}
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <BookOpen
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                  }`}
                />
                <h3
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                  }`}
                >
                  {modalUi.parallelsHeading} ({entry.parallels.length})
                </h3>
              </div>
            </div>

            <div className="space-y-2.5">
              {entry.parallels.map((parallel) => {
                const pSurah = SURAH_BY_NUM[parallel.surahId];
                const pSurahName =
                  getSurahDisplayName(parallel.surahId) ||
                  pSurah?.en ||
                  `${t.card.surahPrefix} ${parallel.surahId}`;
                const pPage = getPageForSurahAyah(
                  parallel.surahId,
                  parallel.ayahNumber
                );

                return (
                  <div
                    key={`${parallel.surahId}:${parallel.ayahNumber}`}
                    className={`rounded-2xl border p-3.5 space-y-2 ${
                      isNightMode
                        ? 'border-[#2D323D] bg-[#1C1F26]'
                        : 'border-[#DFD3BD] bg-[#F7F2E7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                            isNightMode
                              ? 'bg-[#2C313D] text-[#E5C67A]'
                              : 'bg-[#4A1D24] text-[#FAF6EB]'
                          }`}
                        >
                          {pSurahName} · {t.detail.ayahLabel(parallel.ayahNumber)}
                        </span>
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isNightMode ? 'text-[#C8C0B0]' : 'text-[#8E6F2C]'
                          }`}
                        >
                          {t.mushafReader.pageShort(pPage)}
                        </span>
                      </div>

                      {onJumpToPage && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToPage(pPage);
                          }}
                          className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                            isNightMode
                              ? 'border-[#3C414E] bg-[#252932] text-[#7AD3B4] hover:bg-[#313643]'
                              : 'border-[#CDB89E] bg-white text-[#145A4A] hover:bg-[#EEF5F2]'
                          }`}
                        >
                          <span>{modalUi.openPageBtn}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0" />
                        </button>
                      )}
                    </div>

                    <QcfAyahText
                      as="p"
                      surahId={parallel.surahId}
                      ayahNumber={parallel.ayahNumber}
                      pageNumber={pPage}
                      fallbackText={parallel.verseText}
                      showEndMarker
                      lazy
                      endMarkerClassName={
                        isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                      }
                      className={`text-right text-[21px] sm:text-[23px] leading-[2.05] ${
                        isNightMode ? 'text-[#F0ECE1]' : 'text-[#241C15]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Attribution Footer */}
          <div
            className={`rounded-xl border px-3 py-2 text-center ${
              isNightMode
                ? 'border-[#2D323D] bg-[#1B1E25]'
                : 'border-[#E5DCC8] bg-[#F3ECE0]/70'
            }`}
          >
            <p
              className={`text-[10.5px] font-semibold ${
                isNightMode ? 'text-[#A8A090]' : 'text-[#6B5A4D]'
              }`}
            >
              {modalUi.sourceCaption}
            </p>
            <p
              dir="rtl"
              lang="ar"
              className={`font-arabic text-xs sm:text-sm font-bold mt-0.5 ${
                isNightMode ? 'text-[#D4B475]' : 'text-[#4A1D24]'
              }`}
            >
              {AL_JADWAL_ADZ_DZAHABI_SOURCE}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
