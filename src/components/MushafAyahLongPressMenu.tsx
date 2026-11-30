import React from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Check, Pause, Play, Volume2, X } from 'lucide-react';
import { getSurahDisplayName, PAGE_BY_NUM, SURAH_BY_NUM } from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';

export interface AyahLongPressTarget {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  anchorX: number;
  anchorY: number;
}

export interface MushafAyahLongPressMenuProps {
  target: AyahLongPressTarget | null;
  isMemorized: boolean;
  isFluent: boolean;
  isPlayingThisAyah: boolean;
  onToggleMemorized?: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onToggleFluent?: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onPlayAyahTilawah: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onOpenTafsir: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onClose: () => void;
}

const MENU_WIDTH = 252;
const MENU_ESTIMATED_HEIGHT = 246;
const EDGE_MARGIN = 12;

export const MushafAyahLongPressMenu: React.FC<MushafAyahLongPressMenuProps> = ({
  target,
  isMemorized,
  isFluent,
  isPlayingThisAyah,
  onToggleMemorized,
  onToggleFluent,
  onPlayAyahTilawah,
  onOpenTafsir,
  onClose,
}) => {
  const { t } = useLanguage();
  if (!target || typeof document === 'undefined') return null;

  const viewportW =
    typeof window !== 'undefined' ? window.innerWidth : 390;
  const viewportH =
    typeof window !== 'undefined' ? window.innerHeight : 844;

  const left = Math.max(
    EDGE_MARGIN,
    Math.min(
      viewportW - MENU_WIDTH - EDGE_MARGIN,
      Math.round(target.anchorX - MENU_WIDTH / 2)
    )
  );

  // Prefer placing slightly above the pressed ayah number; fall back below if near top edge
  const preferAboveTop = target.anchorY - MENU_ESTIMATED_HEIGHT - 16;
  const preferBelowTop = target.anchorY + 18;
  const top =
    preferAboveTop >= EDGE_MARGIN
      ? preferAboveTop
      : Math.max(
          EDGE_MARGIN,
          Math.min(viewportH - MENU_ESTIMATED_HEIGHT - EDGE_MARGIN, preferBelowTop)
        );

  const surahDisplay =
    getSurahDisplayName(target.surahId) ||
    SURAH_BY_NUM[target.surahId]?.id ||
    `${t.card.surahPrefix} ${target.surahId}`;
  const targetJuz = PAGE_BY_NUM[target.pageNumber]?.j ?? 1;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.longPressMenu.dialogAria}: ${surahDisplay} ${t.detail.ayahLabel(target.ayahNumber)}`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[72] bg-[#241C15]/18 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          left: `${left}px`,
          top: `${top}px`,
          width: `${MENU_WIDTH}px`,
        }}
        className="fixed rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/97 backdrop-blur-xl p-2.5 shadow-[0_18px_44px_rgba(45,20,24,0.24),inset_0_1px_1.5px_rgba(255,255,255,0.92)] space-y-1.5"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#D8CBB8]/75 px-1.5 pb-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#4A1D24]">
              {surahDisplay}
            </p>
            <p className="text-[11px] font-semibold text-[#9C7A3C] tabular-nums">
              {t.longPressMenu.ayahPageMeta(
                target.ayahNumber,
                target.pageNumber,
                targetJuz
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={t.longPressMenu.closeAria}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Action 1: Tandai Sudah Hafal (Maroon accent) */}
        {onToggleMemorized && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMemorized(
                target.pageNumber,
                target.surahId,
                target.ayahNumber
              );
              onClose();
            }}
            aria-pressed={isMemorized}
            className={`flex w-full min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs font-bold transition-all active:scale-[0.98] cursor-pointer ${
              isMemorized
                ? 'bg-[#4A1D24] border-[#4A1D24] text-[#FAF6EB] shadow-xs'
                : 'bg-white/80 border-[#D8CBB8] text-[#4A1D24] hover:bg-[#F3ECE0]'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Check
                className={`h-4 w-4 shrink-0 stroke-[2.6] ${
                  isMemorized ? 'text-[#FAF6EB]' : 'text-[#4A1D24]/70'
                }`}
              />
              <span className="truncate">
                {isMemorized
                  ? t.longPressMenu.memorizedActive
                  : t.longPressMenu.markMemorized}
              </span>
            </span>
            {isMemorized && (
              <span className="text-[10px] font-semibold text-[#E7DEC8] shrink-0">
                {t.longPressMenu.removeTag}
              </span>
            )}
          </button>
        )}

        {/* Action 2: Tandai Sudah Lancar (Gold accent) */}
        {onToggleFluent && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFluent(
                target.pageNumber,
                target.surahId,
                target.ayahNumber
              );
              onClose();
            }}
            aria-pressed={isFluent}
            className={`flex w-full min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs font-bold transition-all active:scale-[0.98] cursor-pointer ${
              isFluent
                ? 'bg-[#9C7A3C] border-[#9C7A3C] text-[#FAF6EB] shadow-xs'
                : 'bg-white/80 border-[#D8CBB8] text-[#6E5423] hover:bg-[#F3ECE0]'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Check
                className={`h-4 w-4 shrink-0 stroke-[2.6] ${
                  isFluent ? 'text-[#FAF6EB]' : 'text-[#9C7A3C]'
                }`}
              />
              <span className="truncate">
                {isFluent
                  ? t.longPressMenu.fluentActive
                  : t.longPressMenu.markFluent}
              </span>
            </span>
            {isFluent && (
              <span className="text-[10px] font-semibold text-[#FAF6EB]/85 shrink-0">
                {t.longPressMenu.removeTag}
              </span>
            )}
          </button>
        )}

        {/* Action 3: Putar Tilawah Ayat Ini */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlayAyahTilawah(
              target.pageNumber,
              target.surahId,
              target.ayahNumber
            );
            onClose();
          }}
          className="flex w-full min-h-[40px] items-center justify-between gap-2 rounded-xl border border-[#D8CBB8] bg-white/85 px-3 py-2 text-start text-xs font-bold text-[#4A1D24] hover:bg-[#F3ECE0] active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            {isPlayingThisAyah ? (
              <Pause className="h-3.5 w-3.5 shrink-0 fill-current text-[#9C7A3C]" />
            ) : (
              <Play className="h-3.5 w-3.5 shrink-0 fill-current text-[#9C7A3C]" />
            )}
            <span className="truncate">
              {isPlayingThisAyah
                ? t.longPressMenu.pauseAyah
                : t.longPressMenu.playAyah}
            </span>
          </span>
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#9C7A3C]" />
        </button>

        {/* Action 4: Compact Tafsir (preserves existing multi-kitab Tafsir drawer) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenTafsir(target.pageNumber, target.surahId, target.ayahNumber);
            onClose();
          }}
          className="flex w-full min-h-[36px] items-center gap-2 rounded-xl px-3 py-1.5 text-start text-[11.5px] font-semibold text-[#4A1D24]/85 hover:bg-[#EFE7D6]/85 active:scale-[0.98] transition-all cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#9C7A3C]" />
          <span>{t.longPressMenu.viewTafsir}</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
