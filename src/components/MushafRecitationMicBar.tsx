import React, { useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  StepForward,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getRecitationMicContent } from '../i18n/recitationMicContent';
import type {
  RecitationMicErrorCode,
  RecitationMicStatus,
} from '../hooks/useQuranRecitationMic';

export interface MushafRecitationMicBarProps {
  isOpen: boolean;
  isChromeVisible: boolean;
  isNightMode: boolean;
  status: RecitationMicStatus;
  errorCode: RecitationMicErrorCode;
  isListening: boolean;
  isPreparing: boolean;
  isSpeechActive: boolean;
  matchedCount: number;
  totalWords: number;
  lastTranscript: string;
  isHideRecitationMode: boolean;
  onToggleListening: () => void;
  onToggleHideRecitationMode: () => void;
  onPeekNextWord: () => void;
  onResetPageProgress: () => void;
  onMinimize: () => void;
}

export const MushafRecitationMicBar: React.FC<MushafRecitationMicBarProps> = ({
  isOpen,
  isChromeVisible,
  isNightMode,
  status,
  errorCode,
  isListening,
  isPreparing,
  isSpeechActive,
  matchedCount,
  totalWords,
  lastTranscript,
  isHideRecitationMode,
  onToggleListening,
  onToggleHideRecitationMode,
  onPeekNextWord,
  onResetPageProgress,
  onMinimize,
}) => {
  const { language, languageMeta } = useLanguage();
  const strings = useMemo(() => getRecitationMicContent(language), [language]);

  if (!isOpen) return null;

  const isCompleted = totalWords > 0 && matchedCount >= totalWords;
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
          {/* Top Row: Start/Stop Mic + Status/Transcript + Progress + Minimize */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleListening}
              disabled={status === 'unsupported'}
              aria-pressed={isListening}
              aria-label={
                isListening || isPreparing ? strings.stopBtn : strings.startBtn
              }
              title={
                isListening || isPreparing ? strings.stopBtn : strings.startBtn
              }
              className={`btn-liquid-motion relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isListening
                  ? isNightMode
                    ? 'bg-[#9E2D3E] text-[#FAF6EB] shadow-[0_0_16px_rgba(212,180,117,0.34)] hover:bg-[#B23548]'
                    : 'bg-[#6B1826] text-[#FAF6EB] shadow-[0_0_16px_rgba(74,14,23,0.35)] hover:bg-[#56111D]'
                  : isPreparing
                    ? isNightMode
                      ? 'bg-[#7A2331] text-[#FAF6EB]'
                      : 'bg-[#4A0E17] text-[#FAF6EB]'
                    : isNightMode
                      ? 'bg-[#2C313C] text-[#F0ECE1] hover:bg-[#383E4C]'
                      : 'bg-[#4A0E17] text-[#FAF6EB] hover:bg-[#3A0B12]'
              }`}
            >
              {isListening && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full ${
                    isNightMode ? 'bg-[#D4B475]' : 'bg-[#8B2635]'
                  } ${
                    isSpeechActive
                      ? 'animate-ping opacity-45'
                      : 'animate-pulse opacity-25'
                  }`}
                />
              )}
              {isPreparing ? (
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

                  {isListening && (
                    <span
                      aria-hidden="true"
                      className="inline-flex items-end gap-[2px] h-3 shrink-0"
                    >
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#D4B475]' : 'bg-[#6B1826]'
                        } ${isSpeechActive ? 'h-3 animate-pulse' : 'h-1.5 opacity-60'}`}
                      />
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#D4B475]' : 'bg-[#6B1826]'
                        } ${isSpeechActive ? 'h-2 animate-bounce' : 'h-2.5 opacity-75'}`}
                      />
                      <span
                        className={`w-[2.5px] rounded-full transition-all duration-150 ${
                          isNightMode ? 'bg-[#D4B475]' : 'bg-[#6B1826]'
                        } ${isSpeechActive ? 'h-3 animate-pulse' : 'h-1 opacity-55'}`}
                      />
                    </span>
                  )}
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    isCompleted
                      ? isNightMode
                        ? 'bg-[#D4B475] text-[#1B1E25]'
                        : 'bg-[#4A0E17] text-[#FAF6EB]'
                      : isNightMode
                        ? 'bg-white/10 text-[#E5C158]'
                        : 'bg-[#EDE3D2] text-[#4A0E17]'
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
              ) : isPreparing ? (
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold ${
                    isNightMode ? 'text-[#E5C158]' : 'text-[#6B1826]'
                  }`}
                >
                  <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                  <span className="truncate">{strings.preparing}</span>
                </p>
              ) : isCompleted ? (
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-bold ${
                    isNightMode ? 'text-[#E5C158]' : 'text-[#4A0E17]'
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
                    isNightMode ? 'text-[#E5C158]' : 'text-[#4A0E17]'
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

            {/* X button minimizes panel while Mic continues running */}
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

          {/* Bottom Controls Row: Hide-to-Reveal | Peek | Reset */}
          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            <button
              type="button"
              onClick={onToggleHideRecitationMode}
              aria-pressed={isHideRecitationMode}
              className={`btn-liquid-motion inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold cursor-pointer transition-colors ${
                isHideRecitationMode
                  ? isNightMode
                    ? 'border-[#D4B475]/55 bg-[#6B1826] text-[#FAF6EB]'
                    : 'border-[#4A0E17] bg-[#4A0E17] text-[#FAF6EB]'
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
              disabled={totalWords === 0 || isCompleted || !isListening}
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
        </div>

        {/* Slim Bottom Progress Indicator */}
        <div
          className={`h-1 w-full ${
            isNightMode ? 'bg-white/10' : 'bg-[#E3D8C5]'
          }`}
        >
          <div
            className={`h-full transition-all duration-200 ease-out ${
              isNightMode
                ? 'bg-[#D4B475] shadow-[0_0_8px_rgba(212,180,117,0.55)]'
                : 'bg-[#4A0E17] shadow-[0_0_6px_rgba(74,14,23,0.4)]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
