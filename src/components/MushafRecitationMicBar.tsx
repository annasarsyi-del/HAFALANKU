import React, { useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  StepForward,
  Wifi,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getRecitationMicContent } from '../i18n/recitationMicContent';
import type {
  RecitationEngineKind,
  RecitationMicErrorCode,
  RecitationMicStatus,
} from '../hooks/useQuranRecitationMic';
import type { OfflineAsrSnapshot } from '../lib/offlineQuranAsrManager';

export interface MushafRecitationMicBarProps {
  isOpen: boolean;
  isChromeVisible: boolean;
  isNightMode: boolean;
  isOnline: boolean;
  status: RecitationMicStatus;
  errorCode: RecitationMicErrorCode;
  isListening: boolean;
  isPreparingOffline: boolean;
  isSpeechActive: boolean;
  activeEngine: RecitationEngineKind;
  offlineAsr: OfflineAsrSnapshot;
  matchedCount: number;
  totalWords: number;
  lastTranscript: string;
  isHideRecitationMode: boolean;
  onToggleListening: () => void;
  onDownloadOfflineModel: () => void;
  onSwitchEngine: (engine: RecitationEngineKind) => void;
  onToggleHideRecitationMode: () => void;
  onPeekNextWord: () => void;
  onResetPageProgress: () => void;
  onMinimize: () => void;
}

export const MushafRecitationMicBar: React.FC<MushafRecitationMicBarProps> = ({
  isOpen,
  isChromeVisible,
  isNightMode,
  isOnline,
  status,
  errorCode,
  isListening,
  isPreparingOffline,
  isSpeechActive,
  activeEngine,
  offlineAsr,
  matchedCount,
  totalWords,
  lastTranscript,
  isHideRecitationMode,
  onToggleListening,
  onDownloadOfflineModel,
  onSwitchEngine,
  onToggleHideRecitationMode,
  onPeekNextWord,
  onResetPageProgress,
  onMinimize,
}) => {
  const { language, languageMeta } = useLanguage();
  const strings = useMemo(() => getRecitationMicContent(language), [language]);

  if (!isOpen) return null;

  const isCompleted = totalWords > 0 && matchedCount >= totalWords;
  const isDownloadingModel = offlineAsr.status === 'downloading';
  const progressPct =
    totalWords > 0
      ? Math.min(100, Math.round((matchedCount / totalWords) * 100))
      : 0;

  const errorMessage = (() => {
    switch (errorCode) {
      case 'unsupported':
        return strings.errorUnsupported;
      case 'permission_denied':
        return strings.errorPermissionDenied;
      case 'no_mic':
        return strings.errorNoMic;
      case 'network':
        return strings.errorNetwork;
      case 'offline_model_required':
        return strings.errorOfflineModelRequired;
      case 'model_load_failed':
        return strings.errorModelLoadFailed;
      case 'generic':
        return strings.errorGeneric;
      default:
        return null;
    }
  })();

  return (
    <div
      role="region"
      aria-label={strings.panelTitle}
      dir={languageMeta.dir}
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
      <div
        className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors ${
          isNightMode
            ? 'border-[#343944] bg-[#1B1E25]/96 text-[#F0ECE1] shadow-[0_14px_38px_rgba(0,0,0,0.52)]'
            : 'border-[#CDB89E] bg-[#FAF6EB]/96 text-[#241C15] shadow-[0_14px_38px_rgba(45,20,24,0.18),inset_0_1px_0_rgba(255,255,255,0.95)]'
        }`}
      >
        <div className="px-3 py-2.5 space-y-2">
          {/* Top Row: Start/Stop Mic + Status/Transcript + Progress + Minimize (X keeps mic alive!) */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleListening}
              disabled={status === 'unsupported'}
              aria-pressed={isListening}
              aria-label={
                isListening || isPreparingOffline
                  ? strings.stopBtn
                  : strings.startBtn
              }
              title={
                isListening || isPreparingOffline
                  ? strings.stopBtn
                  : strings.startBtn
              }
              className={`btn-liquid-motion relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isListening
                  ? 'bg-[#10B981] text-white shadow-[0_0_18px_rgba(16,185,129,0.55)] hover:bg-[#059669]'
                  : isPreparingOffline
                    ? 'bg-[#1E5E33] text-white'
                    : isNightMode
                      ? 'bg-[#8B2635] text-[#FAF6EB] hover:bg-[#9E2D3E]'
                      : 'bg-[#4A0E17] text-[#FAF6EB] hover:bg-[#3A0B12]'
              }`}
            >
              {isListening && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full bg-[#34D399] ${
                    isSpeechActive
                      ? 'animate-ping opacity-50'
                      : 'animate-pulse opacity-25'
                  }`}
                />
              )}
              {isPreparingOffline ? (
                <Loader2 className="relative h-5 w-5 animate-spin" />
              ) : isListening ? (
                <Mic className="relative h-5 w-5" />
              ) : (
                <MicOff className="relative h-5 w-5" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate text-xs font-bold">
                    {strings.panelTitle}
                  </span>

                  {/* Active Engine Indicator / Quick Toggle when Offline Model Ready */}
                  {offlineAsr.isCachedOnDevice ? (
                    <button
                      type="button"
                      onClick={() =>
                        onSwitchEngine(
                          activeEngine === 'offline_quran' && isOnline
                            ? 'online_browser'
                            : 'offline_quran'
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold shrink-0 cursor-pointer transition-colors ${
                        activeEngine === 'offline_quran'
                          ? isNightMode
                            ? 'bg-[#10B981]/25 text-[#6EE7B7] border border-[#34D399]/40'
                            : 'bg-[#1E5E33]/12 text-[#14532D] border border-[#1E5E33]/30'
                          : isNightMode
                            ? 'bg-white/10 text-[#CBD5E1] border border-white/15'
                            : 'bg-[#EDE3D2] text-[#4A0E17] border border-[#CDB89E]'
                      }`}
                    >
                      {activeEngine === 'offline_quran' ? (
                        <HardDrive className="h-2.5 w-2.5 shrink-0" />
                      ) : (
                        <Wifi className="h-2.5 w-2.5 shrink-0" />
                      )}
                      <span>
                        {activeEngine === 'offline_quran'
                          ? strings.engineOfflineLabel
                          : strings.engineOnlineLabel}
                      </span>
                    </button>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                        isNightMode
                          ? 'bg-white/10 text-[#CBD5E1]'
                          : 'bg-[#EDE3D2] text-[#5B4628]'
                      }`}
                    >
                      <Wifi className="h-2.5 w-2.5 shrink-0" />
                      <span>{strings.engineOnlineLabel}</span>
                    </span>
                  )}

                  {isListening && (
                    <span
                      aria-hidden="true"
                      className="inline-flex items-end gap-[2px] h-3 shrink-0"
                    >
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#6EE7B7]' : 'bg-[#10B981]'
                        } ${isSpeechActive ? 'h-3 animate-pulse' : 'h-1.5 opacity-60'}`}
                      />
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#6EE7B7]' : 'bg-[#10B981]'
                        } ${isSpeechActive ? 'h-2 animate-bounce' : 'h-2.5 opacity-75'}`}
                      />
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#6EE7B7]' : 'bg-[#10B981]'
                        } ${isSpeechActive ? 'h-3 animate-pulse' : 'h-1 opacity-55'}`}
                      />
                    </span>
                  )}
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    isCompleted
                      ? 'bg-[#10B981] text-white'
                      : isNightMode
                        ? 'bg-white/10 text-[#86EFAC]'
                        : 'bg-[#EDE3D2] text-[#0F6B3A]'
                  }`}
                >
                  {matchedCount}/{totalWords}
                </span>
              </div>

              {errorMessage ? (
                <p
                  role="alert"
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold leading-snug ${
                    isNightMode ? 'text-[#FCA5A5]' : 'text-[#8B1E24]'
                  }`}
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-2">{errorMessage}</span>
                </p>
              ) : isDownloadingModel ? (
                <div className="mt-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#10B981]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                      <span className="truncate">
                        {strings.downloadingOfflineLabel(offlineAsr.progress)}
                      </span>
                    </span>
                  </div>
                  <div
                    className={`h-1.5 w-full overflow-hidden rounded-full ${
                      isNightMode ? 'bg-white/10' : 'bg-[#E3D8C5]'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-200"
                      style={{
                        width: `${Math.max(4, offlineAsr.progress)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : isPreparingOffline ? (
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold ${
                    isNightMode ? 'text-[#6EE7B7]' : 'text-[#0F6B3A]'
                  }`}
                >
                  <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                  <span className="truncate">{strings.preparingOffline}</span>
                </p>
              ) : isCompleted ? (
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-bold ${
                    isNightMode ? 'text-[#6EE7B7]' : 'text-[#0F6B3A]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{strings.completedPage}</span>
                </p>
              ) : lastTranscript && isListening ? (
                <p
                  dir="rtl"
                  lang="ar"
                  className={`mt-0.5 truncate text-xs font-semibold ${
                    isNightMode ? 'text-[#86EFAC]' : 'text-[#0F6B3A]'
                  }`}
                >
                  «{lastTranscript}»
                </p>
              ) : (
                <p
                  className={`mt-0.5 truncate text-[11px] ${
                    isNightMode ? 'text-[#A8B0BC]' : 'text-[#6A5A5F]'
                  }`}
                >
                  {isListening ? strings.listening : strings.ready}
                </p>
              )}
            </div>

            {/* X button strictly minimizes panel — Mic keeps running in background */}
            <button
              type="button"
              onClick={onMinimize}
              aria-label={strings.minimizeAria}
              title={strings.minimizeAria}
              className={`btn-liquid-motion flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer ${
                isNightMode
                  ? 'bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                  : 'bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2]'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom Controls Row: Hide-to-Reveal | Peek | Reset | Download Offline AI */}
          <div className="flex items-center justify-between gap-1.5 pt-0.5 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={onToggleHideRecitationMode}
                aria-pressed={isHideRecitationMode}
                className={`btn-liquid-motion inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer transition-colors ${
                  isHideRecitationMode
                    ? isNightMode
                      ? 'border-[#34D399]/50 bg-[#1E5E33]/40 text-[#A7F3D0]'
                      : 'border-[#0F6B3A] bg-[#0F6B3A] text-white'
                    : isNightMode
                      ? 'border-white/10 bg-[#252932] text-[#D8DEE9] hover:bg-[#313643]'
                      : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#F3ECE0]'
                }`}
              >
                {isHideRecitationMode ? (
                  <EyeOff className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Eye className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{strings.hideWordsToggle}</span>
              </button>

              <button
                type="button"
                onClick={onPeekNextWord}
                disabled={totalWords === 0 || isCompleted}
                className={`btn-liquid-motion inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isNightMode
                    ? 'border-white/10 bg-[#252932] text-[#D8DEE9] hover:bg-[#313643]'
                    : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#F3ECE0]'
                }`}
              >
                <StepForward className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
                <span>{strings.peekWordBtn}</span>
              </button>

              <button
                type="button"
                onClick={onResetPageProgress}
                disabled={matchedCount === 0}
                className={`btn-liquid-motion inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isNightMode
                    ? 'border-white/10 bg-[#252932] text-[#D8DEE9] hover:bg-[#313643]'
                    : 'border-[#D8CBB8] bg-white text-[#4A1D24] hover:bg-[#F3ECE0]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>{strings.resetBtn}</span>
              </button>
            </div>

            {/* Right Action: One-Tap Download Offline Quran AI Model OR Offline Ready Badge */}
            {offlineAsr.isCachedOnDevice ? (
              <span
                className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold shrink-0 ${
                  isNightMode
                    ? 'border-[#34D399]/35 bg-[#10B981]/15 text-[#6EE7B7]'
                    : 'border-[#10B981]/35 bg-[#10B981]/12 text-[#0F6B3A]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{strings.offlineReadyBadge}</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={!isOnline || isDownloadingModel}
                onClick={onDownloadOfflineModel}
                className={`btn-liquid-motion inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                  isNightMode
                    ? 'border-[#34D399]/40 bg-[#10B981]/20 text-[#A7F3D0] hover:bg-[#10B981]/30'
                    : 'border-[#0F6B3A]/35 bg-[#10B981]/12 text-[#0F6B3A] hover:bg-[#10B981]/20'
                }`}
              >
                {isDownloadingModel ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                ) : (
                  <Download className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {isDownloadingModel
                    ? `${offlineAsr.progress}%`
                    : strings.downloadOfflineBtn}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Slim Bottom Luminous Green Progress Indicator */}
        <div
          className={`h-1 w-full ${
            isNightMode ? 'bg-white/10' : 'bg-[#E3D8C5]'
          }`}
        >
          <div
            className="h-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.75)] transition-all duration-200 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
