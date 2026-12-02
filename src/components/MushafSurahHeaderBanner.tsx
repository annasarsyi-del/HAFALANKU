import React, { useEffect, useRef, useState } from 'react';

interface MushafSurahHeaderBannerProps {
  surahId: number;
  arabicTitle: string;
  isNightMode?: boolean;
  compactLandscape?: boolean;
  landscapeSingleMode?: boolean;
  onLongPressSurah?: (surahId: number) => void;
  onLongPressFired?: () => void;
}

export function getSurahCalligraphyGlyph(surahId: number): string | null {
  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
    return null;
  }
  // In SurahNames V4 (LTR PUA): [Surah Name glyph on left] + [سُورَةُ icon U+E000 on right]
  return `${String.fromCodePoint(0xe000 + surahId)}\ue000`;
}

interface ArabesqueWingProps {
  mirrored?: boolean;
  isNightMode: boolean;
}

const ArabesqueWingSVG: React.FC<ArabesqueWingProps> = ({
  mirrored = false,
  isNightMode,
}) => {
  const vineStroke = isNightMode ? '#B79654' : '#A98847';
  const bronzeStroke = isNightMode ? '#8C6E3B' : '#8F6A32';
  const goldFill = isNightMode ? '#C8A866' : '#C8A55C';
  const oliveFill = isNightMode ? '#6B744C' : '#7D8256';
  const leafHighlight = isNightMode ? '#2A2E37' : '#F4ECDA';
  const innerAccent = isNightMode ? '#9C7B42' : '#9B7538';

  return (
    <svg
      viewBox="0 0 180 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`h-full w-full select-none pointer-events-none ${
        mirrored ? '-scale-x-100' : ''
      }`}
    >
      {/* Delicate outer edge vertical filigree border & corner medallions */}
      <path
        d="M179 2 C164 8, 152 17, 144 32 C152 47, 164 56, 179 62"
        fill="none"
        stroke={vineStroke}
        strokeWidth="1.25"
      />
      <path
        d="M179 7 C167 13, 158 21, 152 32 C158 43, 167 51, 179 57"
        fill="none"
        stroke={bronzeStroke}
        strokeWidth="0.95"
      />

      {/* Outer edge semi-rosette / lotus crown */}
      <path
        d="M180 18 C170 21, 164 26, 162 32 C164 38, 170 43, 180 46 Z"
        fill={goldFill}
        fillOpacity={isNightMode ? 0.28 : 0.34}
        stroke={vineStroke}
        strokeWidth="1"
      />
      <path
        d="M180 24 C174 26, 170 29, 169 32 C170 35, 174 38, 180 40 Z"
        fill={oliveFill}
        fillOpacity={isNightMode ? 0.45 : 0.52}
      />

      {/* Primary sweeping upper & lower arabesque vines extending from inner edge (x=0) to outer corner */}
      <path
        d="M0 32 C16 32, 22 14, 38 14 C52 14, 56 26, 70 26 C84 26, 90 10, 110 10 C128 10, 136 22, 150 20 C162 18, 168 9, 178 4"
        fill="none"
        stroke={vineStroke}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M0 32 C16 32, 22 50, 38 50 C52 50, 56 38, 70 38 C84 38, 90 54, 110 54 C128 54, 136 42, 150 44 C162 46, 168 55, 178 60"
        fill="none"
        stroke={vineStroke}
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Interlacing secondary counter-scrolls */}
      <path
        d="M8 24 C20 12, 34 6, 50 11 C64 15, 70 32, 86 32 C102 32, 108 16, 126 16 C140 16, 150 26, 162 24"
        fill="none"
        stroke={bronzeStroke}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M8 40 C20 52, 34 58, 50 53 C64 49, 70 32, 86 32 C102 32, 108 48, 126 48 C140 48, 150 38, 162 40"
        fill="none"
        stroke={bronzeStroke}
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Inner bracket finial attached right against the center rectangular frame (x=0) */}
      <path
        d="M0 13 C7 15, 13 21, 16 28 L24 32 L16 36 C13 43, 7 49, 0 51 Z"
        fill={leafHighlight}
        stroke={vineStroke}
        strokeWidth="1.15"
      />
      <path
        d="M0 21 C6 23, 10 27, 13 32 C10 37, 6 41, 0 43 Z"
        fill={goldFill}
        fillOpacity={isNightMode ? 0.35 : 0.4}
        stroke={bronzeStroke}
        strokeWidth="0.9"
      />
      <circle cx="6" cy="32" r="2.2" fill={oliveFill} />

      {/* Central ornamental trefoil rosette cluster (around x=48..84) */}
      <path
        d="M34 32 C40 24, 48 21, 56 26 C62 30, 62 34, 56 38 C48 43, 40 40, 34 32 Z"
        fill={leafHighlight}
        stroke={vineStroke}
        strokeWidth="1"
      />
      <path
        d="M42 32 C46 27, 51 27, 55 32 C51 37, 46 37, 42 32 Z"
        fill={oliveFill}
        fillOpacity={0.78}
      />
      <path
        d="M66 32 C72 24, 82 22, 90 27 C96 31, 96 33, 90 37 C82 42, 72 40, 66 32 Z"
        fill={goldFill}
        fillOpacity={isNightMode ? 0.25 : 0.3}
        stroke={bronzeStroke}
        strokeWidth="0.95"
      />

      {/* Symmetrical olive leaves & bronze floral buds along upper/lower curves */}
      <path
        d="M27 17 C31 11, 38 11, 41 16 C37 20, 31 20, 27 17 Z"
        fill={oliveFill}
        fillOpacity={0.78}
        stroke={vineStroke}
        strokeWidth="0.7"
      />
      <path
        d="M27 47 C31 53, 38 53, 41 48 C37 44, 31 44, 27 47 Z"
        fill={oliveFill}
        fillOpacity={0.78}
        stroke={vineStroke}
        strokeWidth="0.7"
      />
      <path
        d="M54 14 C59 8, 67 9, 70 15 C65 18, 58 18, 54 14 Z"
        fill={goldFill}
        fillOpacity={0.55}
        stroke={bronzeStroke}
        strokeWidth="0.75"
      />
      <path
        d="M54 50 C59 56, 67 55, 70 49 C65 46, 58 46, 54 50 Z"
        fill={goldFill}
        fillOpacity={0.55}
        stroke={bronzeStroke}
        strokeWidth="0.75"
      />
      <path
        d="M84 18 C89 11, 98 11, 102 18 C96 22, 89 22, 84 18 Z"
        fill={oliveFill}
        fillOpacity={0.82}
        stroke={vineStroke}
        strokeWidth="0.7"
      />
      <path
        d="M84 46 C89 53, 98 53, 102 46 C96 42, 89 42, 84 46 Z"
        fill={oliveFill}
        fillOpacity={0.82}
        stroke={vineStroke}
        strokeWidth="0.7"
      />

      {/* Secondary outer arabesque medallion (x=108..146) */}
      <path
        d="M106 32 C114 21, 128 19, 138 26 C143 30, 143 34, 138 38 C128 45, 114 43, 106 32 Z"
        fill={leafHighlight}
        stroke={vineStroke}
        strokeWidth="1.05"
      />
      <path
        d="M115 32 C121 25, 129 25, 134 32 C129 39, 121 39, 115 32 Z"
        fill={goldFill}
        fillOpacity={isNightMode ? 0.35 : 0.42}
        stroke={innerAccent}
        strokeWidth="0.85"
      />
      <circle cx="124" cy="32" r="2.6" fill={oliveFill} />

      {/* Outer floral leaf sprays */}
      <path
        d="M126 11 C132 5, 141 6, 144 13 C138 16, 131 16, 126 11 Z"
        fill={goldFill}
        fillOpacity={0.62}
        stroke={bronzeStroke}
        strokeWidth="0.75"
      />
      <path
        d="M126 53 C132 59, 141 58, 144 51 C138 48, 131 48, 126 53 Z"
        fill={goldFill}
        fillOpacity={0.62}
        stroke={bronzeStroke}
        strokeWidth="0.75"
      />
      <path
        d="M148 16 C153 10, 161 11, 163 18 C158 21, 152 21, 148 16 Z"
        fill={oliveFill}
        fillOpacity={0.82}
        stroke={vineStroke}
        strokeWidth="0.7"
      />
      <path
        d="M148 48 C153 54, 161 53, 163 46 C158 43, 152 43, 148 48 Z"
        fill={oliveFill}
        fillOpacity={0.82}
        stroke={vineStroke}
        strokeWidth="0.7"
      />

      {/* Fine curl tendrils & floral dots */}
      <circle cx="21" cy="24" r="1.4" fill={innerAccent} />
      <circle cx="21" cy="40" r="1.4" fill={innerAccent} />
      <circle cx="77" cy="32" r="1.8" fill={innerAccent} />
      <circle cx="100" cy="32" r="1.5" fill={goldFill} />
      <circle cx="147" cy="32" r="1.8" fill={oliveFill} />
      <circle cx="159" cy="32" r="1.6" fill={goldFill} />
    </svg>
  );
};

const LONG_PRESS_MS = 480;
const MOVE_CANCEL_PX = 10;

export const MushafSurahHeaderBanner: React.FC<MushafSurahHeaderBannerProps> =
  React.memo(
    ({
      surahId,
      arabicTitle,
      isNightMode = false,
      compactLandscape = false,
      landscapeSingleMode = false,
      onLongPressSurah,
      onLongPressFired,
    }) => {
      const [isPressing, setIsPressing] = useState(false);
      const timerRef = useRef<number | null>(null);
      const startPosRef = useRef<{ x: number; y: number } | null>(null);
      const firedRef = useRef(false);

      const clearPress = () => {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        startPosRef.current = null;
        setIsPressing(false);
      };

      useEffect(() => {
        return () => {
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
          }
        };
      }, []);

      const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!onLongPressSurah) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        clearPress();
        firedRef.current = false;
        startPosRef.current = { x: e.clientX, y: e.clientY };
        setIsPressing(true);

        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          firedRef.current = true;
          setIsPressing(false);
          try {
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate(12);
            }
          } catch {
            // Ignore vibration permission errors
          }
          onLongPressFired?.();
          onLongPressSurah(surahId);
        }, LONG_PRESS_MS);
      };

      const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!startPosRef.current) return;
        const dx = Math.abs(e.clientX - startPosRef.current.x);
        const dy = Math.abs(e.clientY - startPosRef.current.y);
        if (dx > MOVE_CANCEL_PX || dy > MOVE_CANCEL_PX) {
          clearPress();
        }
      };

      const handlePointerUpOrCancel = () => {
        clearPress();
      };

      const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (firedRef.current) {
          e.stopPropagation();
          e.preventDefault();
          firedRef.current = false;
        }
      };

      const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
        if (onLongPressSurah) {
          e.preventDefault();
        }
      };

      const calligraphyGlyph = getSurahCalligraphyGlyph(surahId);

      const titleSizeClass = landscapeSingleMode
        ? 'text-[1.34em]'
        : compactLandscape
          ? 'text-[1.06em]'
          : 'text-[1.18em]';

      const outerBorderColor = isNightMode
        ? 'border-[#B79654]/65'
        : 'border-[#B59452]/85';
      const innerBorderColor = isNightMode
        ? 'border-[#8C6E3B]/75'
        : 'border-[#9D7A38]/80';
      const centerBoxBg = isNightMode
        ? isPressing
          ? 'bg-[#252933]'
          : 'bg-[#191C23]'
        : isPressing
          ? 'bg-[#F0E6CE]'
          : landscapeSingleMode
            ? 'bg-[#FAF6EB]'
            : 'bg-[#F8F3E8]';
      const titleColor = isNightMode ? 'text-[#F3EFE6]' : 'text-[#3A262B]';

      return (
        <div
          dir="ltr"
          data-surah-banner={surahId}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onPointerLeave={handlePointerUpOrCancel}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          className={`relative flex w-full items-center justify-center overflow-visible select-none [-webkit-touch-callout:none] transition-transform duration-150 ${
            onLongPressSurah ? 'cursor-pointer' : ''
          } ${isPressing ? 'scale-[0.985]' : ''} ${
            landscapeSingleMode
              ? 'min-h-[2.2em] py-0.5'
              : compactLandscape
                ? 'h-[95%]'
                : 'h-[94%]'
          }`}
        >
          {/* Left Arabesque Wing attached directly to left edge of central frame */}
          <div className="relative h-full flex-1 min-w-0 overflow-hidden">
            <ArabesqueWingSVG isNightMode={isNightMode} />
          </div>

          {/* Centered Thin Double-Line Rectangular Surah Frame */}
          <div
            className={`relative z-[1] flex h-[88%] shrink-0 items-center justify-center border transition-colors duration-150 ${outerBorderColor} ${centerBoxBg} ${
              landscapeSingleMode
                ? 'min-w-[46%] max-w-[68%] p-[3px]'
                : compactLandscape
                  ? 'min-w-[54%] max-w-[76%] p-[1.5px]'
                  : 'min-w-[50%] max-w-[72%] p-[2px]'
            } shadow-[0_1px_2px_rgba(62,42,20,0.06)]`}
          >
            <div
              className={`flex h-full w-full items-center justify-center border overflow-visible ${innerBorderColor} ${
                landscapeSingleMode
                  ? 'px-5 py-0.5'
                  : compactLandscape
                    ? 'px-2.5 py-0'
                    : 'px-3.5 sm:px-5 py-0'
              }`}
            >
              {calligraphyGlyph ? (
                <>
                  <span
                    dir="ltr"
                    aria-hidden="true"
                    className={`font-surah-name inline-flex items-center justify-center text-center whitespace-nowrap overflow-visible leading-none tracking-normal ${titleColor} ${titleSizeClass}`}
                  >
                    {calligraphyGlyph}
                  </span>
                  <span className="sr-only" lang="ar" dir="rtl">
                    {arabicTitle}
                  </span>
                </>
              ) : (
                <span
                  dir="rtl"
                  lang="ar"
                  className={`font-arabic font-normal inline-flex items-center justify-center text-center whitespace-nowrap overflow-visible leading-none tracking-normal ${titleColor} ${titleSizeClass}`}
                >
                  {arabicTitle}
                </span>
              )}
            </div>
          </div>

          {/* Right Symmetrical Mirrored Arabesque Wing attached directly to right edge of central frame */}
          <div className="relative h-full flex-1 min-w-0 overflow-hidden">
            <ArabesqueWingSVG mirrored isNightMode={isNightMode} />
          </div>
        </div>
      );
    }
  );

MushafSurahHeaderBanner.displayName = 'MushafSurahHeaderBanner';
