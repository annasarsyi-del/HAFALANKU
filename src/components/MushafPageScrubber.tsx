import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  getSurahDisplayName,
  PAGE_BY_NUM,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';

interface MushafPageScrubberProps {
  pageNumber: number;
  currentJuzNumber: number;
  onCommitPage: (targetPage: number) => void;
  embedded?: boolean;
}

const MIN_PAGE = 1;
const MAX_PAGE = 604;
const PAGE_SPAN = MAX_PAGE - MIN_PAGE; // 603
const FINE_VERTICAL_THRESHOLD_PX = 28;
const FINE_SENSITIVITY = 0.2; // 1/5 normal speed for exact 1-by-1 page selection
const HOLD_FINE_DELAY_MS = 450;

function clampPage(value: number): number {
  return Math.max(MIN_PAGE, Math.min(MAX_PAGE, value));
}

/**
 * Isolated, memoized RTL Mushaf Page Scrubber (Right = Hal. 1 -> Left = Hal. 604).
 *
 * - Dragging updates ONLY local preview state (`Hal. X / 604 · Juz Y`) without
 *   re-rendering the 15-line Mushaf page behind it.
 * - Commits page navigation strictly on pointer/touch/mouse release.
 * - Supports iOS-style Fine-Tuning precision scrubbing (1/5x horizontal speed)
 *   when the user slides vertically (>= 28px up/down) or holds on the thumb.
 */
export const MushafPageScrubber: React.FC<MushafPageScrubberProps> = React.memo(
  ({ pageNumber, currentJuzNumber, onCommitPage, embedded = false }) => {
    const { t } = useLanguage();
    const [previewPage, setPreviewPage] = useState<number>(pageNumber);
    const [isDragging, setIsDragging] = useState(false);
    const [isFineTuning, setIsFineTuning] = useState(false);

    const trackRef = useRef<HTMLDivElement | null>(null);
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

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      // Only handle primary button for mouse; always handle touch/pen
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      e.stopPropagation();
      e.preventDefault();

      const trackEl = trackRef.current;
      if (!trackEl) return;

      const rect = trackEl.getBoundingClientRect();
      const trackWidth = Math.max(1, rect.width);

      // RTL coordinate math: Right edge = Page 1, Left edge = Page 604
      const currentThumbX =
        rect.right - ((previewPageRef.current - MIN_PAGE) / PAGE_SPAN) * trackWidth;
      const tappedNearThumb = Math.abs(e.clientX - currentThumbX) <= 26;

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

      // Hold-to-Fine-Tune: holding steady on the scrubber for 450ms activates 1/5x precision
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
        if (nextFine && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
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
    const previewSurahId = previewPageMeta?.s[0];
    const previewSurahName = previewSurahId
      ? getSurahDisplayName(previewSurahId) ||
        SURAH_BY_NUM[previewSurahId]?.id ||
        ''
      : '';
    const progressPct = ((previewPage - MIN_PAGE) / PAGE_SPAN) * 100;

    return (
      <div
        dir="ltr"
        data-no-edge-back="true"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className={
          embedded
            ? 'w-full space-y-1.5 select-none'
            : 'mt-3 w-full bg-[#F5EFE2]/85 backdrop-blur-md border border-white/70 rounded-2xl px-4 py-2.5 shadow-[0_6px_20px_rgba(74,29,36,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.85)] space-y-1.5 select-none'
        }
      >
        {/* Live Page, Juz & Fine-Tuning Indicator */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tabular-nums">
          <span className="text-[#8E6F2C]/80 select-none">٦٠٤</span>

          <div className="flex items-center justify-center gap-1.5 min-w-0 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                isDragging
                  ? 'bg-[#4A1D24] text-[#F7F2E7] shadow-xs'
                  : 'bg-white/60 text-[#4A1D24] border border-white/80'
              }`}
            >
              <span>{t.mushafReader.pageShort(previewPage)} / 604</span>
              <span aria-hidden="true" className="opacity-60">
                ·
              </span>
              <span
                className={isDragging ? 'text-[#E7DEC8]' : 'text-[#8E6F2C]'}
              >
                {t.mushafReader.juzPrefix(previewJuz)}
              </span>
            </span>

            {isFineTuning && (
              <span className="inline-flex items-center rounded-full bg-[#8E6F2C]/15 border border-[#8E6F2C]/40 px-2 py-0.5 text-[10px] font-bold text-[#8E6F2C] whitespace-nowrap">
                {t.mushafReader.scrubberPrecision}
              </span>
            )}

            {isDragging && !isFineTuning && previewSurahName && (
              <span className="hidden sm:inline truncate max-w-[140px] text-[11px] font-medium text-[#5C4938]">
                {previewSurahName}
              </span>
            )}
          </div>

          <span className="text-[#8E6F2C]/80 select-none">١</span>
        </div>

        {/* Interactive RTL Precision Scrubber Track (Right = Page 1 -> Left = Page 604) */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={t.mushafReader.scrubberAria}
          aria-valuemin={MIN_PAGE}
          aria-valuemax={MAX_PAGE}
          aria-valuenow={previewPage}
          aria-valuetext={t.mushafReader.scrubberValueText(previewPage, previewJuz)}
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
          className="relative flex h-8 w-full items-center touch-none cursor-ew-resize focus-visible:outline-none group"
        >
          {/* Base Track */}
          <div className="relative h-[6px] w-full rounded-full bg-[#CDB89E]/55 overflow-hidden">
            {/* Gold RTL Progress Fill anchored to the right edge */}
            <div
              className="absolute inset-y-0 right-0 rounded-full bg-[#8E6F2C]"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Maroon Thumb */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 translate-x-1/2 h-5 w-5 rounded-full bg-[#4A1D24] border-[2.5px] border-[#F7F2E7] transition-transform duration-100 ${
              isFineTuning
                ? 'scale-125 shadow-[0_0_0_5px_rgba(142,111,44,0.28),0_3px_12px_rgba(74,29,36,0.42)]'
                : isDragging
                  ? 'scale-115 shadow-[0_0_0_3px_rgba(142,111,44,0.22),0_3px_12px_rgba(74,29,36,0.42)]'
                  : 'shadow-[0_2px_8px_rgba(74,29,36,0.32),0_0_0_1px_rgba(142,111,44,0.35)] group-hover:scale-110 group-focus-visible:shadow-[0_0_0_4px_rgba(74,29,36,0.25)]'
            }`}
            style={{ right: `${progressPct}%` }}
          />
        </div>
      </div>
    );
  }
);

MushafPageScrubber.displayName = 'MushafPageScrubber';
