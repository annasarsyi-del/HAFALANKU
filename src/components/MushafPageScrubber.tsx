import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getSurahDisplayName,
  JUZ_START_PAGE,
  PAGE_BY_NUM,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguageCode } from '../i18n/types';

interface MushafPageScrubberProps {
  pageNumber: number;
  currentJuzNumber: number;
  onCommitPage: (targetPage: number) => void;
  embedded?: boolean;
  variant?: 'default' | 'embedded' | 'dock';
  isNightMode?: boolean;
  tabIndex?: number;
}

const MIN_PAGE = 1;
const MAX_PAGE = 604;
const PAGE_SPAN = MAX_PAGE - MIN_PAGE; // 603
const FINE_VERTICAL_THRESHOLD_PX = 24;
const FINE_SENSITIVITY = 0.2; // 1/5 normal speed for exact 1-by-1 page selection
const HOLD_FINE_DELAY_MS = 380;

// Precompute RTL right-% positions for Juz 2..30 boundary tick marks
const JUZ_TICK_POSITIONS: number[] = Array.from({ length: 29 }, (_, idx) => {
  const juzNum = idx + 2;
  const startPage = JUZ_START_PAGE[juzNum] ?? 1;
  return ((startPage - MIN_PAGE) / PAGE_SPAN) * 100;
});

function clampPage(value: number): number {
  return Math.max(MIN_PAGE, Math.min(MAX_PAGE, value));
}

function getLocalizedSurahName(
  surahId: number,
  language: AppLanguageCode
): string {
  const surah = SURAH_BY_NUM[surahId];
  if (!surah) return '';
  if (language === 'ar') {
    return surah.ar || surah.id || surah.en;
  }
  return getSurahDisplayName(surahId) || surah.id || surah.en;
}

/**
 * Resolves the cleanest, most informative Surah label for a Mushaf page (1..604).
 * - Single-surah page -> that Surah's localized name.
 * - Multi-surah page -> shows a compact range when short (e.g. "Al-Ikhlas – An-Nas"),
 *   or the dominant Surah on that page (by ayah count / surah start) so the pill stays crisp.
 */
function resolvePageSurahLabel(
  pageNumber: number,
  language: AppLanguageCode
): string {
  const pageMeta = PAGE_BY_NUM[pageNumber];
  const surahIds = pageMeta?.s ?? [];
  if (surahIds.length === 0) return '';

  if (surahIds.length === 1) {
    return getLocalizedSurahName(surahIds[0], language);
  }

  // Count ayah occurrences on this page to determine the dominant Surah
  const counts = new Map<number, number>();
  for (const ayah of pageMeta?.a ?? []) {
    counts.set(ayah.s, (counts.get(ayah.s) ?? 0) + 1);
  }

  let dominantId = surahIds[0];
  let bestScore = -1;
  for (const id of surahIds) {
    const ayahCount = counts.get(id) ?? 0;
    // Slight preference to a surah starting on this page when counts tie
    const startsHereBonus = SURAH_BY_NUM[id]?.startPage === pageNumber ? 0.25 : 0;
    const score = ayahCount + startsHereBonus;
    if (score > bestScore) {
      bestScore = score;
      dominantId = id;
    }
  }

  if (language !== 'ar') {
    const firstName = getLocalizedSurahName(surahIds[0], language);
    const lastName = getLocalizedSurahName(
      surahIds[surahIds.length - 1],
      language
    );
    const rangeSeparator = surahIds.length === 2 ? ' · ' : ' – ';
    const combined = `${firstName}${rangeSeparator}${lastName}`;
    if (combined.length <= 24) {
      return combined;
    }
  }

  return getLocalizedSurahName(dominantId, language);
}

/**
 * Isolated, memoized RTL Mushaf Page Scrubber (Right = Hal. 1 -> Left = Hal. 604).
 *
 * - Dragging updates ONLY local preview state (`Hal. X / 604 · Juz Y · Surah`)
 *   without re-rendering the 15-line Mushaf page behind it.
 * - Commits page navigation strictly on pointer/touch/mouse release.
 * - Supports iOS-style Fine-Tuning precision scrubbing (1/5x horizontal speed)
 *   when the user slides vertically (>= 24px up/down) or holds on the thumb.
 * - Includes authentic 30-Juz boundary micro-ticks, ±1 precision step buttons,
 *   and an edge-clamped Liquid Glass floating preview pill with real-time Surah name.
 */
export const MushafPageScrubber: React.FC<MushafPageScrubberProps> = React.memo(
  ({
    pageNumber,
    currentJuzNumber,
    onCommitPage,
    embedded = false,
    variant,
    isNightMode = false,
    tabIndex = 0,
  }) => {
    const { language, t } = useLanguage();
    const resolvedVariant = variant ?? (embedded ? 'embedded' : 'default');
    const isDock = resolvedVariant === 'dock';

    const [previewPage, setPreviewPage] = useState<number>(pageNumber);
    const [isDragging, setIsDragging] = useState(false);
    const [isFineTuning, setIsFineTuning] = useState(false);
    const [isTrackFocused, setIsTrackFocused] = useState(false);
    const [bubbleLeftPx, setBubbleLeftPx] = useState<number | null>(null);

    const dockContainerRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const bubbleRef = useRef<HTMLDivElement | null>(null);
    const previewPageRef = useRef<number>(pageNumber);
    const isFineTuningRef = useRef(false);
    const holdTimerRef = useRef<number | null>(null);

    const dragRef = useRef<{
      active: boolean;
      pointerId: number | null;
      trackWidth: number;
      startX: number;
      originY: number;
      lastClientX: number;
      floatPage: number;
      holdLockedFine: boolean;
      movedHorizontally: boolean;
    }>({
      active: false,
      pointerId: null,
      trackWidth: 1,
      startX: 0,
      originY: 0,
      lastClientX: 0,
      floatPage: pageNumber,
      holdLockedFine: false,
      movedHorizontally: false,
    });

    const clearHoldTimer = useCallback(() => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    }, []);

    // Sync local preview whenever external pageNumber changes (when not actively dragging)
    useEffect(() => {
      if (!dragRef.current.active) {
        setPreviewPage(pageNumber);
        previewPageRef.current = pageNumber;
        dragRef.current.floatPage = pageNumber;
      }
    }, [pageNumber]);

    useEffect(() => clearHoldTimer, [clearHoldTimer]);

    const finalizeDrag = useCallback(
      (shouldCommit: boolean) => {
        if (!dragRef.current.active) return;

        const activePointerId = dragRef.current.pointerId;
        dragRef.current.active = false;
        dragRef.current.pointerId = null;
        clearHoldTimer();

        if (
          activePointerId !== null &&
          trackRef.current?.hasPointerCapture(activePointerId)
        ) {
          try {
            trackRef.current.releasePointerCapture(activePointerId);
          } catch {
            // Ignore if already released
          }
        }

        setIsDragging(false);
        isFineTuningRef.current = false;
        setIsFineTuning(false);

        const finalPage = clampPage(Math.round(dragRef.current.floatPage));
        previewPageRef.current = finalPage;
        setPreviewPage(finalPage);

        if (shouldCommit && finalPage !== pageNumber) {
          onCommitPage(finalPage);
        }
      },
      [clearHoldTimer, onCommitPage, pageNumber]
    );

    const stepByDelta = useCallback(
      (delta: number) => {
        const nextPage = clampPage(previewPageRef.current + delta);
        previewPageRef.current = nextPage;
        dragRef.current.floatPage = nextPage;
        setPreviewPage(nextPage);
        if (nextPage !== pageNumber) {
          onCommitPage(nextPage);
        }
      },
      [onCommitPage, pageNumber]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      e.stopPropagation();
      e.preventDefault();

      const trackEl = trackRef.current;
      if (!trackEl) return;

      const rect = trackEl.getBoundingClientRect();
      const trackWidth = Math.max(1, rect.width);

      // RTL coordinate math: Right edge = Page 1, Left edge = Page 604
      const currentThumbX =
        rect.right -
        ((previewPageRef.current - MIN_PAGE) / PAGE_SPAN) * trackWidth;
      const tappedNearThumb = Math.abs(e.clientX - currentThumbX) <= 24;

      let startFloatPage = previewPageRef.current;
      if (!tappedNearThumb) {
        const rtlRatio = Math.max(
          0,
          Math.min(1, (rect.right - e.clientX) / trackWidth)
        );
        startFloatPage = clampPage(MIN_PAGE + rtlRatio * PAGE_SPAN);
        const startRounded = Math.round(startFloatPage);
        previewPageRef.current = startRounded;
        setPreviewPage(startRounded);
      }

      try {
        trackEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore on browsers without capture support
      }

      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        trackWidth,
        startX: e.clientX,
        originY: e.clientY,
        lastClientX: e.clientX,
        floatPage: startFloatPage,
        holdLockedFine: false,
        movedHorizontally: false,
      };

      setIsDragging(true);
      isFineTuningRef.current = false;
      setIsFineTuning(false);

      // Hold-to-Fine-Tune: holding steady for 380ms activates 1/5x single-page precision
      clearHoldTimer();
      holdTimerRef.current = window.setTimeout(() => {
        if (dragRef.current.active && !dragRef.current.movedHorizontally) {
          dragRef.current.holdLockedFine = true;
          isFineTuningRef.current = true;
          setIsFineTuning(true);
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(10);
            } catch {
              // Ignore unsupported vibration
            }
          }
        }
      }, HOLD_FINE_DELAY_MS);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) {
        return;
      }

      e.stopPropagation();

      const dx = e.clientX - dragRef.current.lastClientX;
      dragRef.current.lastClientX = e.clientX;

      if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
        dragRef.current.movedHorizontally = true;
        clearHoldTimer();
      }

      // Vertical offset while holding activates 1/5x precision scrubbing
      const absDy = Math.abs(e.clientY - dragRef.current.originY);
      const nextFine =
        dragRef.current.holdLockedFine || absDy >= FINE_VERTICAL_THRESHOLD_PX;

      if (nextFine !== isFineTuningRef.current) {
        isFineTuningRef.current = nextFine;
        setIsFineTuning(nextFine);
        if (
          nextFine &&
          typeof navigator !== 'undefined' &&
          'vibrate' in navigator
        ) {
          try {
            navigator.vibrate(8);
          } catch {
            // Ignore unsupported vibration
          }
        }
      }

      const sensitivity = nextFine ? FINE_SENSITIVITY : 1;
      // RTL: moving left (dx < 0) advances page number (+), moving right (dx > 0) decreases (-)
      const deltaPages =
        (-dx / dragRef.current.trackWidth) * PAGE_SPAN * sensitivity;

      dragRef.current.floatPage = clampPage(
        dragRef.current.floatPage + deltaPages
      );

      const nextRounded = clampPage(Math.round(dragRef.current.floatPage));
      if (nextRounded !== previewPageRef.current) {
        previewPageRef.current = nextRounded;
        setPreviewPage(nextRounded);
      }
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) {
        return;
      }
      e.stopPropagation();
      finalizeDrag(true);
    };

    const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) {
        return;
      }
      e.stopPropagation();
      finalizeDrag(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 10 : 1;
      let nextPage: number | null = null;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextPage = clampPage(previewPageRef.current + step);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextPage = clampPage(previewPageRef.current - step);
      } else if (e.key === 'Home') {
        nextPage = MIN_PAGE;
      } else if (e.key === 'End') {
        nextPage = MAX_PAGE;
      }

      if (nextPage !== null) {
        e.preventDefault();
        e.stopPropagation();
        previewPageRef.current = nextPage;
        dragRef.current.floatPage = nextPage;
        setPreviewPage(nextPage);
        if (nextPage !== pageNumber) {
          onCommitPage(nextPage);
        }
      }
    };

    const previewPageMeta = PAGE_BY_NUM[previewPage];
    const previewJuz =
      previewPage === pageNumber
        ? currentJuzNumber
        : previewPageMeta?.j ?? 1;
    const previewSurahName = useMemo(
      () => resolvePageSurahLabel(previewPage, language),
      [previewPage, language]
    );

    const progressPct = ((previewPage - MIN_PAGE) / PAGE_SPAN) * 100;
    const startLabel = language === 'ar' ? '١' : '1';
    const endLabel = language === 'ar' ? '٦٠٤' : '604';
    const showDockBubble = isDock && (isDragging || isTrackFocused);

    // Mathematically clamp floating pill left offset within dock container bounds
    // so it tracks the thumb cleanly yet NEVER clips at the left (604) or right (1) edges.
    useLayoutEffect(() => {
      if (!showDockBubble) return;
      const containerEl = dockContainerRef.current;
      const trackEl = trackRef.current;
      const bubbleEl = bubbleRef.current;
      if (!containerEl || !trackEl || !bubbleEl) return;

      const containerRect = containerEl.getBoundingClientRect();
      const trackRect = trackEl.getBoundingClientRect();
      const bubbleWidth = bubbleEl.offsetWidth;
      const containerWidth = containerRect.width;

      if (containerWidth <= 0 || bubbleWidth <= 0) return;

      const thumbViewportX =
        trackRect.right - (progressPct / 100) * trackRect.width;
      const thumbInContainerX = thumbViewportX - containerRect.left;

      const edgePadding = 2;
      if (bubbleWidth + edgePadding * 2 >= containerWidth) {
        setBubbleLeftPx((containerWidth - bubbleWidth) / 2);
        return;
      }

      const desiredLeft = thumbInContainerX - bubbleWidth / 2;
      const clampedLeft = Math.max(
        edgePadding,
        Math.min(containerWidth - bubbleWidth - edgePadding, desiredLeft)
      );
      setBubbleLeftPx(clampedLeft);
    }, [showDockBubble, progressPct, previewSurahName, isFineTuning, language]);

    const renderTrack = () => (
      <div
        ref={trackRef}
        role="slider"
        tabIndex={tabIndex}
        aria-label={t.mushafReader.scrubberAria}
        aria-valuemin={MIN_PAGE}
        aria-valuemax={MAX_PAGE}
        aria-valuenow={previewPage}
        aria-valuetext={`${t.mushafReader.scrubberValueText(
          previewPage,
          previewJuz
        )}${previewSurahName ? ` · ${previewSurahName}` : ''}`}
        onFocus={() => setIsTrackFocused(true)}
        onBlur={() => setIsTrackFocused(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={() => finalizeDrag(true)}
        onMouseUp={(e) => {
          e.stopPropagation();
          finalizeDrag(true);
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          finalizeDrag(true);
        }}
        onKeyDown={handleKeyDown}
        className={`relative flex w-full items-center touch-none cursor-ew-resize focus-visible:outline-none group ${
          isDock ? 'h-7' : 'h-8'
        }`}
      >
        {/* Base Track with 30-Juz Precision Boundary Ticks */}
        <div
          className={`relative w-full rounded-full overflow-hidden ${
            isDock ? 'h-[5px]' : 'h-[6px]'
          } ${isNightMode ? 'bg-[#343944]' : 'bg-[#CDB89E]/55'}`}
        >
          {/* Subtle 29 Juz Boundary Ticks */}
          {JUZ_TICK_POSITIONS.map((rightPct, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 bottom-0 w-px ${
                isNightMode ? 'bg-white/15' : 'bg-[#4A1D24]/15'
              }`}
              style={{ right: `${rightPct}%` }}
            />
          ))}

          {/* Gold RTL Progress Fill anchored to the right edge (Page 1 -> Page 604) */}
          <div
            className={`absolute inset-y-0 right-0 rounded-full ${
              isNightMode ? 'bg-[#D4B475]' : 'bg-[#8E6F2C]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Precision Thumb */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 translate-x-1/2 rounded-full border-[2.5px] transition-transform duration-100 ${
            isDock ? 'h-[18px] w-[18px]' : 'h-5 w-5'
          } ${
            isNightMode
              ? 'bg-[#E5C67A] border-[#1B1E25]'
              : 'bg-[#4A1D24] border-[#F7F2E7]'
          } ${
            isFineTuning
              ? 'scale-125 shadow-[0_0_0_5px_rgba(212,175,55,0.30),0_3px_12px_rgba(0,0,0,0.35)]'
              : isDragging
                ? 'scale-115 shadow-[0_0_0_3px_rgba(212,175,55,0.24),0_3px_10px_rgba(0,0,0,0.30)]'
                : 'shadow-[0_2px_7px_rgba(74,29,36,0.30),0_0_0_1px_rgba(142,111,44,0.38)] group-hover:scale-110 group-focus-visible:shadow-[0_0_0_4px_rgba(142,111,44,0.32)]'
          }`}
          style={{ right: `${progressPct}%` }}
        />
      </div>
    );

    if (isDock) {
      return (
        <div
          ref={dockContainerRef}
          dir="ltr"
          data-no-edge-back="true"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          className="relative flex w-full items-center gap-1.5 px-1 py-0.5 select-none"
        >
          {/* Floating iOS Liquid Glass Live Preview Pill (Page · Juz · Real-Time Surah Name) */}
          {showDockBubble && (
            <div
              ref={bubbleRef}
              aria-live="polite"
              className="pointer-events-none absolute -top-11 z-30 max-w-full whitespace-nowrap transition-[left] duration-75 ease-out"
              style={
                bubbleLeftPx !== null
                  ? { left: `${bubbleLeftPx}px` }
                  : { left: '50%', transform: 'translateX(-50%)' }
              }
            >
              <div
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tabular-nums ${
                  isNightMode
                    ? 'border-[#D4B475]/42 bg-[#161920]/82 text-[#F5EFE2] shadow-[0_10px_26px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.18)]'
                    : 'border-[#E5C67A]/42 bg-[#4A1D24]/82 text-[#FAF6EB] shadow-[0_10px_26px_rgba(74,29,36,0.30),inset_0_1px_0_rgba(255,255,255,0.28)]'
                }`}
                style={{
                  backdropFilter: 'blur(16px) saturate(165%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(165%)',
                }}
              >
                <span className="shrink-0">
                  {t.mushafReader.pageShort(previewPage)} / {endLabel}
                </span>
                <span aria-hidden="true" className="shrink-0 opacity-45">
                  ·
                </span>
                <span className="shrink-0 text-[#E5C67A]">
                  {t.mushafReader.juzPrefix(previewJuz)}
                </span>
                {previewSurahName && (
                  <>
                    <span aria-hidden="true" className="shrink-0 opacity-45">
                      ·
                    </span>
                    <span
                      className={`truncate font-semibold ${
                        language === 'ar'
                          ? 'font-arabic-quran text-[13px] leading-none max-w-[130px] sm:max-w-[170px] text-[#FFF8E8]'
                          : 'max-w-[135px] sm:max-w-[180px] text-[#FFF8E8]/95'
                      }`}
                    >
                      {previewSurahName}
                    </span>
                  </>
                )}
                {isFineTuning && (
                  <span className="shrink-0 rounded-full bg-[#D4AF37]/25 px-1.5 py-0.5 text-[9.5px] font-bold text-[#F5D782]">
                    {t.mushafReader.scrubberPrecision}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Left Precision Step (+1 Page in RTL Mushaf) */}
          <button
            type="button"
            tabIndex={tabIndex}
            disabled={previewPage >= MAX_PAGE}
            onClick={(e) => {
              e.stopPropagation();
              stepByDelta(1);
            }}
            aria-label={t.mushafReader.nextPageAria}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed ${
              isNightMode
                ? 'text-[#D4B475] hover:bg-white/10'
                : 'text-[#8E6F2C] hover:bg-[#4A1D24]/8'
            }`}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span
            className={`shrink-0 text-[10px] font-bold tabular-nums select-none ${
              isNightMode ? 'text-[#A89E8E]' : 'text-[#8E6F2C]/85'
            }`}
          >
            {endLabel}
          </span>

          <div className="flex-1 min-w-0 px-1">{renderTrack()}</div>

          <span
            className={`shrink-0 text-[10px] font-bold tabular-nums select-none ${
              isNightMode ? 'text-[#A89E8E]' : 'text-[#8E6F2C]/85'
            }`}
          >
            {startLabel}
          </span>

          {/* Right Precision Step (-1 Page in RTL Mushaf) */}
          <button
            type="button"
            tabIndex={tabIndex}
            disabled={previewPage <= MIN_PAGE}
            onClick={(e) => {
              e.stopPropagation();
              stepByDelta(-1);
            }}
            aria-label={t.mushafReader.prevPageAria}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed ${
              isNightMode
                ? 'text-[#D4B475] hover:bg-white/10'
                : 'text-[#8E6F2C] hover:bg-[#4A1D24]/8'
            }`}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );
    }

    return (
      <div
        dir="ltr"
        data-no-edge-back="true"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className={
          resolvedVariant === 'embedded'
            ? 'w-full space-y-1.5 select-none'
            : `mt-3 w-full backdrop-blur-md border rounded-2xl px-4 py-2.5 space-y-1.5 select-none ${
                isNightMode
                  ? 'bg-[#1B1E25]/90 border-[#343944] shadow-[0_6px_20px_rgba(0,0,0,0.4)]'
                  : 'bg-[#F5EFE2]/85 border-white/70 shadow-[0_6px_20px_rgba(74,29,36,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.85)]'
              }`
        }
      >
        {/* Live Page, Juz, Real-Time Surah Name & Fine-Tuning Indicator */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tabular-nums">
          <span
            className={`select-none ${
              isNightMode ? 'text-[#D4B475]/80' : 'text-[#8E6F2C]/80'
            }`}
          >
            {endLabel}
          </span>

          <div className="flex items-center justify-center gap-1.5 min-w-0 flex-wrap">
            <span
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                isDragging
                  ? isNightMode
                    ? 'border-[#D4B475]/45 bg-[#181B22]/85 text-[#F5EFE2] shadow-xs backdrop-blur-md'
                    : 'border-[#E5C67A]/40 bg-[#4A1D24]/85 text-[#FAF6EB] shadow-xs backdrop-blur-md'
                  : isNightMode
                    ? 'bg-[#252932]/85 text-[#F0ECE1] border-[#343944]'
                    : 'bg-white/65 text-[#4A1D24] border-white/80'
              }`}
            >
              <span className="shrink-0">
                {t.mushafReader.pageShort(previewPage)} / {endLabel}
              </span>
              <span aria-hidden="true" className="opacity-55 shrink-0">
                ·
              </span>
              <span
                className={`shrink-0 ${
                  isDragging
                    ? 'text-[#E5C67A]'
                    : isNightMode
                      ? 'text-[#E5C67A]'
                      : 'text-[#8E6F2C]'
                }`}
              >
                {t.mushafReader.juzPrefix(previewJuz)}
              </span>
              {previewSurahName && (
                <>
                  <span aria-hidden="true" className="opacity-55 shrink-0">
                    ·
                  </span>
                  <span
                    className={`truncate font-semibold ${
                      language === 'ar'
                        ? 'font-arabic-quran text-[12.5px] leading-none max-w-[120px]'
                        : 'max-w-[125px]'
                    }`}
                  >
                    {previewSurahName}
                  </span>
                </>
              )}
            </span>

            {isFineTuning && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                  isNightMode
                    ? 'bg-[#D4B475]/18 border-[#D4B475]/45 text-[#F5D782]'
                    : 'bg-[#8E6F2C]/15 border-[#8E6F2C]/40 text-[#8E6F2C]'
                }`}
              >
                {t.mushafReader.scrubberPrecision}
              </span>
            )}
          </div>

          <span
            className={`select-none ${
              isNightMode ? 'text-[#D4B475]/80' : 'text-[#8E6F2C]/80'
            }`}
          >
            {startLabel}
          </span>
        </div>

        {/* Interactive RTL Precision Scrubber Track */}
        {renderTrack()}
      </div>
    );
  }
);

MushafPageScrubber.displayName = 'MushafPageScrubber';
