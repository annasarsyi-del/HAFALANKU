import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  HardDrive,
  Infinity as InfinityIcon,
  Loader2,
  Lock,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import {
  ALL_SURAHS,
  getSurahDisplayName,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CONTEMPORARY_QARIS,
  getQariById,
  isSurahAvailableForQari,
  LEGENDARY_QARIS,
  QARI_OPTIONS,
  type QariOption,
} from '../data/qaris';
import type {
  MurottalPlaybackStatus,
  MurottalTrack,
  TilawahAyahRepeatTarget,
  TilawahCrossSurahMode,
  TilawahRangeRepeatTarget,
  TilawahRepeatMode,
  TilawahSurahRange,
} from '../lib/murottalAudioEngine';
import {
  murottalOfflineManager,
  type MurottalOfflineSnapshot,
} from '../lib/offlineMediaDb';

export { QARI_OPTIONS };
export type {
  QariOption,
  TilawahAyahRepeatTarget,
  TilawahCrossSurahMode,
  TilawahRangeRepeatTarget,
  TilawahRepeatMode,
  TilawahSurahRange,
};

const REPEAT_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface MushafAudioPlayerBarProps {
  isOpen: boolean;
  isChromeVisible: boolean;
  currentTrack: MurottalTrack | null;
  fallbackSurahId?: number;
  fallbackAyahNumber?: number;
  audioStatus: MurottalPlaybackStatus;
  selectedQariId: string;
  ayahRepeatTarget: TilawahAyahRepeatTarget;
  ayahIteration: number;
  rangeIteration: number;
  surahRange: TilawahSurahRange;
  currentTime: number;
  duration: number;
  isOfflineSource: boolean;
  errorMessage: string | null;
  canPrev: boolean;
  canNext: boolean;
  onSelectQari: (qariId: string) => void;
  onUpdateSurahRange: (
    patch: Partial<TilawahSurahRange>,
    autoStart?: boolean
  ) => void;
  onTogglePlayPause: () => void;
  onSeek: (timeSeconds: number) => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectRangeRepeat: (target: TilawahRangeRepeatTarget) => void;
  onSelectAyahRepeat: (target: TilawahAyahRepeatTarget) => void;
  onClose: () => void;
  canAccessQari?: (qariId: string) => boolean;
  onRequirePro?: (contextMessage?: string) => void;
}

export const MushafAudioPlayerBar: React.FC<MushafAudioPlayerBarProps> = ({
  isOpen,
  isChromeVisible,
  currentTrack,
  fallbackSurahId = 1,
  fallbackAyahNumber = 1,
  audioStatus,
  selectedQariId,
  ayahRepeatTarget,
  ayahIteration,
  rangeIteration,
  surahRange,
  currentTime,
  duration,
  isOfflineSource,
  errorMessage,
  canPrev,
  canNext,
  onSelectQari,
  onUpdateSurahRange,
  onTogglePlayPause,
  onSeek,
  onPrevTrack,
  onNextTrack,
  onSelectRangeRepeat,
  onSelectAyahRepeat,
  onClose,
  canAccessQari,
  onRequirePro,
}) => {
  const { t } = useLanguage();
  const [isQariOpen, setIsQariOpen] = useState(false);
  const [activeRepeatPicker, setActiveRepeatPicker] = useState<
    'range' | 'ayah' | null
  >(null);
  const [offlineSnap, setOfflineSnap] = useState<MurottalOfflineSnapshot>(() =>
    murottalOfflineManager.getSnapshot()
  );

  useEffect(() => {
    return murottalOfflineManager.subscribe(setOfflineSnap);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsQariOpen(false);
      setActiveRepeatPicker(null);
    }
  }, [isOpen]);

  const activeQari = getQariById(selectedQariId);
  const activeSurahId =
    currentTrack?.surahId ?? surahRange.startSurahId ?? fallbackSurahId;
  const activeSurahMeta = SURAH_BY_NUM[activeSurahId] ?? SURAH_BY_NUM[1];
  const maxAyah = activeSurahMeta?.ayahCount ?? 7;
  const activeAyahNumber =
    activeQari.mode === 'surah'
      ? 1
      : Math.max(
          1,
          Math.min(
            maxAyah,
            currentTrack?.ayahNumber ??
              surahRange.startAyahNumber ??
              fallbackAyahNumber
          )
        );

  const downloadedSetForQari = useMemo(
    () => new Set(offlineSnap.downloadedByQari[activeQari.id] ?? []),
    [offlineSnap.downloadedByQari, activeQari.id]
  );

  if (!isOpen) return null;

  const surahLabel =
    getSurahDisplayName(activeSurahId) ||
    activeSurahMeta?.id ||
    `${t.card.surahPrefix} ${activeSurahId}`;

  const isSurahDownloaded = downloadedSetForQari.has(activeSurahId);
  const showOfflineBadge =
    isOfflineSource || (currentTrack === null && isSurahDownloaded);

  const trackSubLabel =
    activeQari.mode === 'surah'
      ? currentTrack
        ? t.audioPlayer.fullSurahLabel
        : t.audioPlayer.readyToPlay(maxAyah)
      : t.audioPlayer.ayahOf(activeAyahNumber, maxAyah);

  const rangeRepeat = surahRange.rangeRepeat;
  const isRangeRepeatActive = rangeRepeat !== 'off';
  const isAyahRepeatActive = ayahRepeatTarget !== 'off';

  const rangeBadgeText =
    rangeRepeat === 'infinite'
      ? '∞'
      : typeof rangeRepeat === 'number'
        ? `×${rangeRepeat}`
        : null;
  const ayahBadgeText =
    typeof ayahRepeatTarget === 'number' ? `×${ayahRepeatTarget}` : null;

  const startSurahMeta = SURAH_BY_NUM[surahRange.startSurahId];
  const endSurahMeta = SURAH_BY_NUM[surahRange.endSurahId];
  const startSurahMaxAyah = startSurahMeta?.ayahCount ?? 1;
  const endSurahMaxAyah = endSurahMeta?.ayahCount ?? 1;

  const isPlaying = audioStatus === 'playing';
  const isLoading = audioStatus === 'loading';
  const isActiveTrackSession =
    currentTrack !== null || isPlaying || isLoading;
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const safeCurrent = Math.min(
    safeDuration || currentTime,
    Math.max(0, currentTime)
  );
  const progressPct =
    safeDuration > 0 ? Math.min(100, (safeCurrent / safeDuration) * 100) : 0;

  const renderQariGroup = (
    heading: string,
    list: readonly QariOption[]
  ) => (
    <div className="space-y-0.5">
      <p className="px-2.5 pt-2 pb-1 text-[10px] font-bold tracking-wide text-[#9C7A3C]">
        {heading}
      </p>
      {list.map((qari) => {
        const active = qari.id === activeQari.id;
        const isCurrentSurahOffline = Boolean(
          offlineSnap.bytesBySurahKey[`${qari.id}:${activeSurahId}`]
        );
        const isSurahSupported = isSurahAvailableForQari(qari, activeSurahId);
        const isLocked = canAccessQari ? !canAccessQari(qari.id) : false;

        return (
          <button
            key={qari.id}
            type="button"
            role="option"
            aria-selected={active}
            onClick={(e) => {
              e.stopPropagation();
              if (isLocked) {
                setIsQariOpen(false);
                onRequirePro?.(t.proModal.benefit5Title);
                return;
              }
              onSelectQari(qari.id);
              setIsQariOpen(false);
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer ${
              active
                ? 'bg-[#4A1D24] text-[#FAF6EB]'
                : isLocked
                  ? 'text-[#4A1D24]/70 hover:bg-[#EFE7D6]'
                  : 'text-[#4A1D24] hover:bg-[#EFE7D6]'
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold leading-snug">
                {qari.name}
              </p>
              <p
                className={`truncate text-[10px] ${
                  active ? 'text-[#E7DEC8]/85' : 'text-[#6B5A4D]'
                }`}
              >
                {qari.styleLabel}
                {!isSurahSupported ? ` · ${t.audioPlayer.surahUnavailable}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isLocked && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8E6F2C]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#8E6F2C]">
                  <Lock className="h-2.5 w-2.5" />
                  <span>{t.checklist.proBadge}</span>
                </span>
              )}
              {isCurrentSurahOffline && !isLocked && (
                <span
                  title={t.audioPlayer.offlineSavedTitle}
                  className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                    active ? 'text-[#A7F3D0]' : 'text-[#1E5E33]'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{t.audioPlayer.offlineBadge}</span>
                </span>
              )}
              {active && (
                <span className="text-[10px] font-bold text-[#E7DEC8]">
                  {t.audioPlayer.activeBadge}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={t.audioPlayer.regionAria}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className={`fixed inset-x-2.5 sm:inset-x-4 z-[52] mx-auto max-w-[520px] transition-all duration-200 ease-out ${
        isChromeVisible
          ? 'bottom-[calc(9.85rem+env(safe-area-inset-bottom,0px))]'
          : 'bottom-[calc(0.9rem+env(safe-area-inset-bottom,0px))]'
      }`}
    >
      {/* Grouped Qari Picker Popover */}
      {isQariOpen && (
        <div
          role="listbox"
          aria-label={t.audioPlayer.qariListboxAria}
          onClick={(e) => e.stopPropagation()}
          className="mb-2 max-h-[38dvh] overflow-y-auto rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/98 backdrop-blur-xl px-1.5 pb-2 pt-1 shadow-[0_16px_40px_rgba(45,20,24,0.22)] divide-y divide-[#D8CBB8]/60"
        >
          <div className="pb-1.5">
            {renderQariGroup(t.audioPlayer.legendaryGroup, LEGENDARY_QARIS)}
          </div>
          <div className="pt-0.5">
            {renderQariGroup(
              t.audioPlayer.contemporaryGroup,
              CONTEMPORARY_QARIS
            )}
          </div>
        </div>
      )}

      {/* Tilawah Floating Card (Warm Cream/Ivory & Deep Maroon/Burgundy) */}
      <div className="rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/95 backdrop-blur-xl backdrop-saturate-150 px-3.5 py-3 shadow-[0_14px_36px_rgba(74,29,36,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9)] space-y-2.5">
        {/* Top Row: Active Status (Left) + Top-Right Reciter Selector & Close */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 pt-0.5">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                isPlaying
                  ? 'bg-[#4A1D24] text-[#FAF6EB]'
                  : 'bg-[#4A1D24]/10 text-[#4A1D24]'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="truncate text-xs font-bold text-[#4A1D24]">
                  {surahLabel}
                </p>
                <span className="text-[11px] font-semibold text-[#9C7A3C] shrink-0 tabular-nums">
                  · {trackSubLabel}
                </span>
                {showOfflineBadge && (
                  <span
                    title={
                      isOfflineSource
                        ? t.audioPlayer.playingOfflineTitle
                        : t.audioPlayer.availableOfflineTitle
                    }
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1E5E33] shrink-0"
                  >
                    <HardDrive className="h-3 w-3" />
                    <span className="hidden sm:inline">
                      {t.audioPlayer.offlineBadge}
                    </span>
                  </span>
                )}
              </div>

              {(isRangeRepeatActive || isAyahRepeatActive) && (
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#6B5A4D] tabular-nums">
                  {isRangeRepeatActive && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-[#D8CBB8] bg-[#F6F2E9] px-1.5 py-[1px] text-[#4A1D24]">
                      <span>{t.audioPlayer.rangeTag}</span>
                      <span className="font-bold">
                        {isActiveTrackSession
                          ? rangeRepeat === 'infinite'
                            ? `${rangeIteration}/∞`
                            : `${rangeIteration}/${rangeRepeat}`
                          : rangeRepeat === 'infinite'
                            ? '∞'
                            : `×${rangeRepeat}`}
                      </span>
                    </span>
                  )}
                  {isAyahRepeatActive && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-[#D8CBB8] bg-[#F6F2E9] px-1.5 py-[1px] text-[#4A1D24]">
                      <span>{t.audioPlayer.ayahTag}</span>
                      <span className="font-bold">
                        {isActiveTrackSession
                          ? `${ayahIteration}/${ayahRepeatTarget}`
                          : `×${ayahRepeatTarget}`}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {errorMessage && (
                <p className="mt-0.5 text-[10.5px] leading-snug font-medium text-[#8B2635]">
                  {errorMessage}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveRepeatPicker(null);
                setIsQariOpen((prev) => !prev);
              }}
              aria-expanded={isQariOpen}
              aria-haspopup="listbox"
              aria-label={`${t.audioPlayer.qariSelectAria}: ${activeQari.name}`}
              className={`inline-flex min-h-[30px] items-center gap-1 rounded-xl border px-2.5 py-0.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isQariOpen
                  ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB]'
                  : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-white'
              }`}
            >
              <span className="max-w-[104px] truncate">{activeQari.shortName}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  isQariOpen
                    ? 'rotate-180 text-[#FAF6EB]'
                    : 'text-[#9C7A3C]'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsQariOpen(false);
                setActiveRepeatPicker(null);
                onClose();
              }}
              aria-label={t.audioPlayer.closeAria}
              className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#EFE7D6]/90 text-[#4A1D24] hover:bg-[#E5D9C2] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Two-Column Range Selectors: Left ("Dari") & Right ("Sampai") */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Left Column: Dari (Start Surah + Start Ayah) */}
          <div className="space-y-1.5 rounded-xl border border-[#D8CBB8]/80 bg-[#F6F2E9]/85 p-2">
            <span className="block text-[11px] font-bold text-[#6B5A4D]">
              {t.audioPlayer.fromLabel}
            </span>
            <select
              value={surahRange.startSurahId}
              onChange={(e) =>
                onUpdateSurahRange({
                  startSurahId: Number(e.target.value),
                })
              }
              aria-label={t.audioPlayer.fromSurahAria}
              className="w-full min-h-[34px] rounded-lg border border-[#D8CBB8] bg-white px-2 text-[11.5px] font-semibold text-[#4A1D24] focus:border-[#4A1D24] focus:outline-none cursor-pointer"
            >
              {ALL_SURAHS.map((s) => (
                <option key={s.n} value={s.n}>
                  {s.n}. {s.id}
                </option>
              ))}
            </select>

            {activeQari.mode === 'everyayah' ? (
              <select
                value={surahRange.startAyahNumber}
                onChange={(e) =>
                  onUpdateSurahRange({
                    startAyahNumber: Number(e.target.value),
                  })
                }
                aria-label={t.audioPlayer.fromAyahAria}
                className="w-full min-h-[34px] rounded-lg border border-[#D8CBB8] bg-white px-2 text-[11.5px] font-semibold text-[#4A1D24] tabular-nums focus:border-[#4A1D24] focus:outline-none cursor-pointer"
              >
                {Array.from(
                  { length: startSurahMaxAyah },
                  (_, idx) => idx + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {t.detail.ayahLabel(n)}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex min-h-[34px] items-center rounded-lg border border-[#D8CBB8]/70 bg-[#FAF6EB]/80 px-2 text-[11px] font-medium text-[#6B5A4D]">
                {t.audioPlayer.oneFullSurahBtn}
              </div>
            )}
          </div>

          {/* Right Column: Sampai (End Surah + End Ayah) */}
          <div className="space-y-1.5 rounded-xl border border-[#D8CBB8]/80 bg-[#F6F2E9]/85 p-2">
            <span className="block text-[11px] font-bold text-[#6B5A4D]">
              {t.audioPlayer.toLabel}
            </span>
            <select
              value={surahRange.endSurahId}
              onChange={(e) =>
                onUpdateSurahRange({
                  endSurahId: Number(e.target.value),
                })
              }
              aria-label={t.audioPlayer.toSurahAria}
              className="w-full min-h-[34px] rounded-lg border border-[#D8CBB8] bg-white px-2 text-[11.5px] font-semibold text-[#4A1D24] focus:border-[#4A1D24] focus:outline-none cursor-pointer"
            >
              {ALL_SURAHS.map((s) => (
                <option key={s.n} value={s.n}>
                  {s.n}. {s.id}
                </option>
              ))}
            </select>

            {activeQari.mode === 'everyayah' ? (
              <select
                value={surahRange.endAyahNumber}
                onChange={(e) =>
                  onUpdateSurahRange({
                    endAyahNumber: Number(e.target.value),
                  })
                }
                aria-label={t.audioPlayer.toAyahAria}
                className="w-full min-h-[34px] rounded-lg border border-[#D8CBB8] bg-white px-2 text-[11.5px] font-semibold text-[#4A1D24] tabular-nums focus:border-[#4A1D24] focus:outline-none cursor-pointer"
              >
                {Array.from(
                  { length: endSurahMaxAyah },
                  (_, idx) => idx + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {t.detail.ayahLabel(n)}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex min-h-[34px] items-center rounded-lg border border-[#D8CBB8]/70 bg-[#FAF6EB]/80 px-2 text-[11px] font-medium text-[#6B5A4D]">
                {t.audioPlayer.oneFullSurahBtn}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Seek / Progress Scrubber */}
        <div dir="ltr" className="flex items-center gap-2">
          <span className="w-8 text-left text-[10px] font-semibold text-[#6B5A4D] tabular-nums shrink-0">
            {formatAudioTime(safeCurrent)}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min={0}
              max={safeDuration > 0 ? safeDuration : 1}
              step={0.1}
              value={safeDuration > 0 ? safeCurrent : 0}
              disabled={safeDuration <= 0}
              onChange={(e) => {
                e.stopPropagation();
                onSeek(Number(e.target.value));
              }}
              aria-label={t.audioPlayer.seekAria}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E3D8C5] accent-[#4A1D24] disabled:cursor-default disabled:opacity-60"
              style={{
                background:
                  safeDuration > 0
                    ? `linear-gradient(to right, #4A1D24 0%, #4A1D24 ${progressPct}%, #E3D8C5 ${progressPct}%, #E3D8C5 100%)`
                    : '#E3D8C5',
              }}
            />
          </div>
          <span className="w-8 text-right text-[10px] font-semibold text-[#6B5A4D] tabular-nums shrink-0">
            {formatAudioTime(safeDuration)}
          </span>
        </div>

        {/* Repeat Count Picker Sub-Panel ("Ulangi Pilihan" 1-10 + Unlimited + Off, OR "Ulangi Ayat" 1-10 + Off) */}
        {activeRepeatPicker === 'range' && (
          <div
            role="dialog"
            aria-label={t.audioPlayer.rangeRepeatTitle}
            className="rounded-xl border border-[#D8CBB8] bg-[#F6F2E9] p-2.5 space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11.5px] font-bold text-[#4A1D24]">
                  {t.audioPlayer.rangeRepeatTitle}
                </p>
                <p className="text-[10px] text-[#6B5A4D]">
                  {t.audioPlayer.rangeRepeatDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRepeatPicker(null)}
                aria-label={t.audioPlayer.closeRangeRepeatAria}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {REPEAT_COUNTS.map((count) => {
                const selected = rangeRepeat === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRangeRepeat(count);
                      setActiveRepeatPicker(null);
                    }}
                    className={`min-h-[32px] rounded-lg border text-[11.5px] font-bold tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB] shadow-2xs'
                        : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#EFE7D6]'
                    }`}
                  >
                    ×{count}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRangeRepeat('infinite');
                  setActiveRepeatPicker(null);
                }}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-bold transition-colors cursor-pointer ${
                  rangeRepeat === 'infinite'
                    ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB] shadow-2xs'
                    : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#EFE7D6]'
                }`}
              >
                <InfinityIcon className="h-3.5 w-3.5" />
                <span>{t.audioPlayer.unlimitedLabel}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRangeRepeat('off');
                  setActiveRepeatPicker(null);
                }}
                className={`min-h-[34px] rounded-lg border px-3.5 text-[11.5px] font-bold transition-colors cursor-pointer ${
                  rangeRepeat === 'off'
                    ? 'border-[#9C7A3C] bg-[#EFE7D6] text-[#4A1D24]'
                    : 'border-[#D8CBB8] bg-white text-[#6B5A4D] hover:bg-[#EFE7D6] hover:text-[#4A1D24]'
                }`}
              >
                {t.audioPlayer.offLabel}
              </button>
            </div>
          </div>
        )}

        {activeRepeatPicker === 'ayah' && (
          <div
            role="dialog"
            aria-label={t.audioPlayer.ayahRepeatTitle}
            className="rounded-xl border border-[#D8CBB8] bg-[#F6F2E9] p-2.5 space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11.5px] font-bold text-[#4A1D24]">
                  {t.audioPlayer.ayahRepeatTitle}
                </p>
                <p className="text-[10px] text-[#6B5A4D]">
                  {activeQari.mode === 'surah'
                    ? t.audioPlayer.ayahRepeatSurahDesc
                    : t.audioPlayer.ayahRepeatAyahDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRepeatPicker(null)}
                aria-label={t.audioPlayer.closeAyahRepeatAria}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {REPEAT_COUNTS.map((count) => {
                const selected = ayahRepeatTarget === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAyahRepeat(count);
                      setActiveRepeatPicker(null);
                    }}
                    className={`min-h-[32px] rounded-lg border text-[11.5px] font-bold tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB] shadow-2xs'
                        : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#EFE7D6]'
                    }`}
                  >
                    ×{count}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAyahRepeat('off');
                  setActiveRepeatPicker(null);
                }}
                className={`w-full min-h-[32px] rounded-lg border px-3 text-[11.5px] font-bold transition-colors cursor-pointer ${
                  ayahRepeatTarget === 'off'
                    ? 'border-[#9C7A3C] bg-[#EFE7D6] text-[#4A1D24]'
                    : 'border-[#D8CBB8] bg-white text-[#6B5A4D] hover:bg-[#EFE7D6] hover:text-[#4A1D24]'
                }`}
              >
                {t.audioPlayer.offNormalLabel}
              </button>
            </div>
          </div>
        )}

        {/* Center Playback Controls & Repeat Icons Below */}
        <div className="flex flex-col items-center gap-2.5 pt-0.5">
          {/* Primary Centered Transport: Prev / Putar / Next */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrevTrack();
              }}
              disabled={!canPrev}
              aria-label={
                activeQari.mode === 'surah'
                  ? t.audioPlayer.prevSurahAria
                  : t.audioPlayer.prevAyahAria
              }
              title={
                activeQari.mode === 'surah'
                  ? t.audioPlayer.prevSurahAria
                  : t.audioPlayer.prevAyahAria
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-white active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <SkipBack className="h-4 w-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveRepeatPicker(null);
                setIsQariOpen(false);
                onTogglePlayPause();
              }}
              aria-label={
                isPlaying ? t.audioPlayer.pauseAria : t.audioPlayer.playAria
              }
              className="inline-flex h-9 min-w-[118px] items-center justify-center gap-1.5 rounded-xl bg-[#4A1D24] px-5 text-xs font-bold text-[#FAF6EB] shadow-[0_4px_14px_rgba(74,29,36,0.28)] hover:bg-[#3A161C] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.audioPlayer.loadingBtn}</span>
                </>
              ) : isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>{t.audioPlayer.pauseBtn}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.audioPlayer.playBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNextTrack();
              }}
              disabled={!canNext}
              aria-label={
                activeQari.mode === 'surah'
                  ? t.audioPlayer.nextSurahAria
                  : t.audioPlayer.nextAyahAria
              }
              title={
                activeQari.mode === 'surah'
                  ? t.audioPlayer.nextSurahAria
                  : t.audioPlayer.nextAyahAria
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-white active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <SkipForward className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>

          {/* Two Distinct Repeat Icon Buttons with Labels & Active Badges Below */}
          <div className="flex items-start justify-center gap-9">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsQariOpen(false);
                setActiveRepeatPicker((prev) =>
                  prev === 'range' ? null : 'range'
                );
              }}
              aria-expanded={activeRepeatPicker === 'range'}
              aria-pressed={isRangeRepeatActive}
              aria-label={
                rangeBadgeText
                  ? `${t.audioPlayer.rangeRepeatBtn} (${t.audioPlayer.activePrefix}: ${rangeBadgeText})`
                  : t.audioPlayer.rangeRepeatBtn
              }
              title={t.audioPlayer.rangeRepeatDesc}
              className="group flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                  isRangeRepeatActive
                    ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB] shadow-[0_3px_10px_rgba(74,29,36,0.24)]'
                    : activeRepeatPicker === 'range'
                      ? 'border-[#4A1D24] bg-[#EFE7D6] text-[#4A1D24]'
                      : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] group-hover:bg-white'
                }`}
              >
                <Repeat className="h-4 w-4" />
                {rangeBadgeText && (
                  <span className="absolute -top-1.5 -end-2 rounded-full border border-[#FAF6EB] bg-[#9C7A3C] px-1.5 py-[1px] text-[9.5px] font-extrabold leading-none text-[#FAF6EB] shadow-xs tabular-nums">
                    {rangeBadgeText}
                  </span>
                )}
              </span>
              <span
                className={`text-[10.5px] leading-tight transition-colors ${
                  isRangeRepeatActive || activeRepeatPicker === 'range'
                    ? 'font-bold text-[#4A1D24]'
                    : 'font-semibold text-[#6B5A4D] group-hover:text-[#4A1D24]'
                }`}
              >
                {t.audioPlayer.rangeRepeatBtn}
                {rangeBadgeText ? ` (${rangeBadgeText})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsQariOpen(false);
                setActiveRepeatPicker((prev) =>
                  prev === 'ayah' ? null : 'ayah'
                );
              }}
              aria-expanded={activeRepeatPicker === 'ayah'}
              aria-pressed={isAyahRepeatActive}
              aria-label={
                ayahBadgeText
                  ? `${t.audioPlayer.ayahRepeatBtn} (${t.audioPlayer.activePrefix}: ${ayahBadgeText})`
                  : t.audioPlayer.ayahRepeatBtn
              }
              title={t.audioPlayer.ayahRepeatAyahDesc}
              className="group flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                  isAyahRepeatActive
                    ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB] shadow-[0_3px_10px_rgba(74,29,36,0.24)]'
                    : activeRepeatPicker === 'ayah'
                      ? 'border-[#4A1D24] bg-[#EFE7D6] text-[#4A1D24]'
                      : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] group-hover:bg-white'
                }`}
              >
                <Repeat1 className="h-4 w-4" />
                {ayahBadgeText && (
                  <span className="absolute -top-1.5 -end-2 rounded-full border border-[#FAF6EB] bg-[#9C7A3C] px-1.5 py-[1px] text-[9.5px] font-extrabold leading-none text-[#FAF6EB] shadow-xs tabular-nums">
                    {ayahBadgeText}
                  </span>
                )}
              </span>
              <span
                className={`text-[10.5px] leading-tight transition-colors ${
                  isAyahRepeatActive || activeRepeatPicker === 'ayah'
                    ? 'font-bold text-[#4A1D24]'
                    : 'font-semibold text-[#6B5A4D] group-hover:text-[#4A1D24]'
                }`}
              >
                {t.audioPlayer.ayahRepeatBtn}
                {ayahBadgeText ? ` (${ayahBadgeText})` : ''}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
