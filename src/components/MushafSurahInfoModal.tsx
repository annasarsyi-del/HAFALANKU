import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Compass, Hash, MapPin, Quote, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getCachedSurahCardData,
  loadSurahCardData,
  type SurahCardEntry,
} from '../data/surahCards';

import { getSurahCalligraphyGlyph } from './MushafSurahHeaderBanner';

interface MushafSurahInfoModalProps {
  surahId: number | null;
  isNightMode: boolean;
  onClose: () => void;
}

export const MushafSurahInfoModal: React.FC<MushafSurahInfoModalProps> = ({
  surahId,
  isNightMode,
  onClose,
}) => {
  const { language: lang, languageMeta, t } = useLanguage();
  const dir = languageMeta.dir;
  const openedAtRef = useRef<number>(0);

  const [entry, setEntry] = useState<SurahCardEntry | null>(() =>
    surahId ? getCachedSurahCardData(surahId, lang) : null
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!surahId) {
      setEntry(null);
      setIsLoading(false);
      return;
    }

    openedAtRef.current = Date.now();
    const cached = getCachedSurahCardData(surahId, lang);
    if (cached) {
      setEntry(cached);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    loadSurahCardData(surahId, lang)
      .then((data) => {
        if (!cancelled) {
          setEntry(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [surahId, lang]);

  useEffect(() => {
    if (!surahId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [surahId, onClose]);

  if (!surahId) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (Date.now() - openedAtRef.current < 320) return;
    onClose();
  };

  const stopPropagation = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const labels = t.surahInfoModal;
  const isMakkiyah = entry?.revelationType === 'makkiyah';
  const revelationLabel = isMakkiyah
    ? labels.makkiyahLabel
    : labels.madaniyahLabel;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.dialogAria}
      dir={dir}
      onClick={handleBackdropClick}
      onPointerDown={stopPropagation}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={stopPropagation}
        className={`relative flex max-h-[88dvh] w-full sm:max-w-[540px] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border shadow-2xl ${
          isNightMode
            ? 'border-[#B79654]/30 bg-[#16181D] text-[#F3EFE6]'
            : 'border-[#B59452]/40 bg-[#FAF6EB] text-[#2A1F18]'
        }`}
      >
        {/* Top Ornamental Header */}
        <div
          className={`relative shrink-0 border-b px-5 pt-4 pb-4 ${
            isNightMode
              ? 'border-[#B79654]/20 bg-gradient-to-b from-[#1E222B] to-[#16181D]'
              : 'border-[#B59452]/25 bg-gradient-to-b from-[#F3ECDA] to-[#FAF6EB]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span
              className={`text-xs font-semibold tracking-wide uppercase ${
                isNightMode ? 'text-[#C8A866]' : 'text-[#8C6A2E]'
              }`}
            >
              {labels.surahOrderLabel(surahId)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.closeAria}
              className={`btn-liquid-motion flex h-10 w-10 items-center justify-center rounded-full cursor-pointer ${
                isNightMode
                  ? 'text-[#D6CFC2] hover:bg-white/10'
                  : 'text-[#5C4938] hover:bg-black/5'
              }`}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {entry && (
            <div className="mt-1 flex flex-col items-center text-center">
              {/* Thin double-bordered calligraphic Surah cartouche */}
              <div
                className={`inline-flex items-center justify-center border p-[2px] ${
                  isNightMode
                    ? 'border-[#B79654]/55 bg-[#191C23]'
                    : 'border-[#B59452]/75 bg-[#FAF6EB]'
                }`}
              >
                <div
                  className={`flex items-center justify-center border px-6 py-2 ${
                    isNightMode
                      ? 'border-[#8C6E3B]/65'
                      : 'border-[#9D7A38]/70'
                  }`}
                >
                  {(() => {
                    const glyph = getSurahCalligraphyGlyph(surahId);
                    if (glyph) {
                      return (
                        <>
                          <span
                            dir="ltr"
                            aria-hidden="true"
                            className={`font-surah-name text-[30px] sm:text-[36px] leading-none ${
                              isNightMode ? 'text-[#F3EFE6]' : 'text-[#3A262B]'
                            }`}
                          >
                            {glyph}
                          </span>
                          <span className="sr-only" lang="ar" dir="rtl">
                            {entry.arabicTitle}
                          </span>
                        </>
                      );
                    }
                    return (
                      <span
                        dir="rtl"
                        lang="ar"
                        className={`font-arabic font-normal text-2xl sm:text-[28px] leading-[1.15] ${
                          isNightMode ? 'text-[#F3EFE6]' : 'text-[#3A262B]'
                        }`}
                      >
                        {entry.arabicTitle}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {lang !== 'ar' && (
                <p
                  className={`mt-2 text-sm font-semibold ${
                    isNightMode ? 'text-[#E5DEC9]' : 'text-[#4C3828]'
                  }`}
                >
                  {entry.surahNameLatin}
                </p>
              )}

              {/* Compact Metadata Row: Makkiyah/Madaniyah & Ayah Count */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                    isMakkiyah
                      ? isNightMode
                        ? 'border-amber-500/35 bg-amber-500/12 text-amber-200'
                        : 'border-amber-700/25 bg-amber-100/75 text-amber-900'
                      : isNightMode
                        ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-200'
                        : 'border-emerald-700/25 bg-emerald-100/70 text-emerald-900'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {revelationLabel}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                    isNightMode
                      ? 'border-[#B79654]/30 bg-[#232732] text-[#E6DCC8]'
                      : 'border-[#B59452]/35 bg-[#EFE6D2] text-[#4C3828]'
                  }`}
                >
                  <Hash className="h-3.5 w-3.5 shrink-0" />
                  {labels.ayahCountLabel(entry.ayahCount)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Scholarly Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {isLoading || !entry ? (
            <div className="py-10 text-center text-sm opacity-70">
              {labels.loadingText}
            </div>
          ) : (
            <>
              {/* Section 1: Surah Names & Reason for Naming */}
              <section
                className={`rounded-xl border p-4 ${
                  isNightMode
                    ? 'border-white/10 bg-[#1C2029]'
                    : 'border-[#B59452]/25 bg-[#F5EFE0]/85'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BookOpen
                    className={`h-4 w-4 shrink-0 ${
                      isNightMode ? 'text-[#C8A866]' : 'text-[#8C6A2E]'
                    }`}
                  />
                  <h3
                    className={`text-xs font-bold tracking-wide uppercase ${
                      isNightMode ? 'text-[#D6B877]' : 'text-[#7C5A21]'
                    }`}
                  >
                    {labels.namesSectionTitle}
                  </h3>
                </div>

                {/* Classical Arabic names */}
                <p
                  dir="rtl"
                  lang="ar"
                  className={`mt-2.5 font-arabic-quran text-lg leading-relaxed font-normal ${
                    isNightMode ? 'text-[#F3EFE6]' : 'text-[#3A262B]'
                  }`}
                >
                  {entry.arabicNames.join('  •  ')}
                </p>

                {lang !== 'ar' && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      isNightMode ? 'text-[#C8BEAB]' : 'text-[#6A5643]'
                    }`}
                  >
                    {entry.namesDisplay}
                  </p>
                )}

                <div
                  className={`mt-3 border-t pt-2.5 ${
                    isNightMode ? 'border-white/10' : 'border-[#B59452]/20'
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-wide ${
                      isNightMode ? 'text-[#A99D89]' : 'text-[#876D52]'
                    }`}
                  >
                    {labels.namingReasonLabel}
                  </p>
                  <p
                    className={`mt-1 text-sm leading-relaxed ${
                      isNightMode ? 'text-[#E5DFD3]' : 'text-[#34271E]'
                    }`}
                  >
                    {entry.namingReason}
                  </p>
                </div>
              </section>

              {/* Section 2: Grand Objective (Maqsid) & Scholar Attribution */}
              <section
                className={`rounded-xl border p-4 ${
                  isNightMode
                    ? 'border-white/10 bg-[#1C2029]'
                    : 'border-[#B59452]/25 bg-[#F5EFE0]/85'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Compass
                    className={`h-4 w-4 shrink-0 ${
                      isNightMode ? 'text-[#C8A866]' : 'text-[#8C6A2E]'
                    }`}
                  />
                  <h3
                    className={`text-xs font-bold tracking-wide uppercase ${
                      isNightMode ? 'text-[#D6B877]' : 'text-[#7C5A21]'
                    }`}
                  >
                    {labels.objectiveSectionTitle}
                  </h3>
                </div>

                <p
                  className={`mt-2.5 text-sm leading-relaxed ${
                    isNightMode ? 'text-[#E5DFD3]' : 'text-[#34271E]'
                  }`}
                >
                  {entry.mainObjective}
                </p>

                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 ${
                    isNightMode
                      ? 'border-[#B79654]/25 bg-[#151820]'
                      : 'border-[#B59452]/30 bg-[#FAF6EB]'
                  }`}
                >
                  <Quote
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isNightMode ? 'text-[#C8A866]' : 'text-[#8C6A2E]'
                    }`}
                  />
                  <div className="min-w-0">
                    <span
                      className={`block text-[11px] font-semibold ${
                        isNightMode ? 'text-[#A99D89]' : 'text-[#876D52]'
                      }`}
                    >
                      {labels.attributedToLabel}
                    </span>
                    <span
                      className={`block text-xs font-semibold leading-snug ${
                        isNightMode ? 'text-[#E7D3A3]' : 'text-[#5C4118]'
                      }`}
                    >
                      {entry.scholarAttribution}
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
