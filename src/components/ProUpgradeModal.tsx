import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Crown,
  ExternalLink,
  Eye,
  Globe2,
  KeyRound,
  ListChecks,
  Loader2,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getProPaymentUrl, useProAccess } from '../lib/proAccess';

export interface ProUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextMessage?: string;
  userEmail?: string | null;
}

export const ProUpgradeModal: React.FC<ProUpgradeModalProps> = ({
  isOpen,
  onClose,
  contextMessage,
  userEmail,
}) => {
  const { t, language } = useLanguage();
  const {
    isPro,
    isException,
    hasActivatedCode,
    isActivating,
    daysRemaining,
    countdown,
    isTrialActive,
    activateWithCode,
  } = useProAccess(userEmail);
  const paymentUrl = getProPaymentUrl(language);
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isActivating) return;
    setFeedback(null);
    const result = await activateWithCode(codeInput);
    if (result.ok) {
      setFeedback({
        type: 'success',
        text: t.proModal.successMsg,
      });
      setCodeInput('');
      window.setTimeout(() => {
        onClose();
      }, 950);
    } else {
      const errorText =
        result.reason === 'already_used'
          ? t.proModal.alreadyUsedMsg
          : result.reason === 'network_error'
          ? t.proModal.networkErrorMsg
          : t.proModal.errorMsg;
      setFeedback({
        type: 'error',
        text: errorText,
      });
    }
  };

  const countdownUnits = [
    { value: countdown.days, label: t.proModal.countdownDays },
    { value: countdown.hours, label: t.proModal.countdownHours },
    { value: countdown.minutes, label: t.proModal.countdownMinutes },
    { value: countdown.seconds, label: t.proModal.countdownSeconds },
  ];

  const renderCountdownWidget = () => (
    <div className="space-y-2 pt-0.5">
      <div className="grid grid-cols-4 gap-1.5" dir="ltr">
        {countdownUnits.map((unit, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center rounded-xl border border-[#D8CBB8]/85 bg-[#FAF6EB] px-1.5 py-2 shadow-2xs"
          >
            <span className="font-mono text-sm font-bold text-[#4A1D24] tabular-nums leading-none">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[9px] font-semibold text-[#6B5A4D] truncate max-w-full">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3D8C6]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isTrialActive ? 'bg-[#1E5E33]' : 'bg-[#8B2635]'
          }`}
          style={{ width: `${countdown.progressPercent}%` }}
        />
      </div>
    </div>
  );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.proModal.dialogAria}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg my-auto rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-6 shadow-[0_24px_60px_rgba(36,28,21,0.28)] space-y-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#4A1D24] text-[#FAF6EB] shadow-sm">
              <Crown className="h-6 w-6 text-[#E5C158]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#4A1D24]">
                {t.proModal.title}
              </h2>
              <p className="text-xs text-[#6B5A4D]">
                {t.proModal.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.proModal.closeAria}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E4D8C1] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Badge & Live 30-Day Countdown */}
        <div className="rounded-2xl border border-[#D8CBB8] bg-[#F3ECE0] px-4 py-3 space-y-2.5 text-xs font-semibold text-[#4A1D24]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8E6F2C] shrink-0" />
              <span>
                {isException
                  ? t.proModal.exceptionActive
                  : hasActivatedCode
                  ? t.proModal.alreadyActiveMsg
                  : isTrialActive
                  ? t.proModal.trialStatusActive(daysRemaining)
                  : t.proModal.trialStatusExpired}
              </span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 tabular-nums ${
                isPro ? 'bg-[#1E5E33] text-white' : 'bg-[#4A1D24] text-[#FAF6EB]'
              }`}
            >
              {isException || hasActivatedCode
                ? 'PRO'
                : isTrialActive
                  ? `Trial (${daysRemaining}d)`
                  : 'PRO'}
            </span>
          </div>
          {isTrialActive && !isException && !hasActivatedCode && (
            <p className="text-[11px] font-bold text-[#1E5E33] ps-6">
              {t.proModal.trialFreeMonthBanner}
            </p>
          )}
          {!isException && !hasActivatedCode && renderCountdownWidget()}
        </div>

        {/* Locked Feature Dialog / Notification Banner (shown when a locked Pro feature is clicked after trial expires) */}
        {contextMessage && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50/95 p-3.5 space-y-2.5 text-xs text-amber-950 shadow-2xs">
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#4A1D24] text-[#E5C158] mt-0.5">
                <Lock className="h-3.5 w-3.5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold text-[#4A1D24]">
                  {t.proModal.featureLockedTitle}
                </p>
                <p className="font-semibold text-amber-950">
                  {contextMessage}
                </p>
                <p className="text-[11px] text-[#6B5A4D] leading-relaxed">
                  {t.proModal.featureLockedDesc}
                </p>
              </div>
            </div>
            <a
              href={paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#4A1D24] px-3.5 py-2 text-xs font-bold text-[#FAF6EB] shadow-2xs hover:bg-[#3A161C] transition-colors cursor-pointer"
            >
              <span>{t.proModal.buyProBtn}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
            </a>
          </div>
        )}

        {/* Free Notice */}
        <div className="rounded-2xl border border-[#1E5E33]/30 bg-[#1E5E33]/10 px-3.5 py-2 text-xs font-bold text-[#1E5E33] flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>{t.proModal.freeJuz30Notice}</span>
        </div>

        {/* 5 Pro Benefits List */}
        <div className="space-y-2.5 rounded-2xl border border-[#D8CBB8]/80 bg-[#F6F1E7] p-3.5 max-h-52 overflow-y-auto">
          <div className="flex items-start gap-2.5">
            <Eye className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                {t.proModal.benefit1Title}
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                {t.proModal.benefit1Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                {t.proModal.benefit2Title}
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                {t.proModal.benefit2Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ListChecks className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                {t.proModal.benefit3Title}
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                {t.proModal.benefit3Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Bell className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                {t.proModal.benefit4Title}
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                {t.proModal.benefit4Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Globe2 className="h-4 w-4 text-[#4A1D24] shrink-0 mt-0.5" />
            <div className="text-xs text-[#241C15]">
              <p className="font-bold text-[#4A1D24]">
                {t.proModal.benefit5Title}
              </p>
              <p className="text-[#6B5A4D] mt-0.5">
                {t.proModal.benefit5Desc}
              </p>
            </div>
          </div>
        </div>

        {/* Language-Based Pro Payment Link & Activation Code Input Form (shown only when not yet Pro) */}
        {!isException && !hasActivatedCode && (
          <>
            <div className="space-y-2.5 rounded-2xl border border-[#D8CBB8]/85 bg-[#F3ECE0]/85 p-3.5">
              <div className="space-y-1.5 pb-2 border-b border-[#D8CBB8]/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#4A1D24]">
                    {isTrialActive
                      ? t.proModal.proStatusTrial(daysRemaining)
                      : t.proModal.proStatusExpired}
                  </span>
                  {isTrialActive && (
                    <span className="text-[10px] font-bold text-[#1E5E33]">
                      {t.proModal.trialFreeMonthBanner}
                    </span>
                  )}
                </div>
                {renderCountdownWidget()}
              </div>

              <p className="text-xs font-bold text-[#4A1D24]">
                {t.proModal.supportTitle}
              </p>
              <a
                href={paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4A1D24] px-4 py-2.5 text-xs font-bold text-[#FAF6EB] shadow-xs hover:bg-[#3A161C] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.proModal.buyProBtn}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#E5C158]" />
              </a>
              <p className="text-[11px] leading-relaxed text-[#6B5A4D]">
                {t.proModal.paymentCodeGuide}
              </p>
            </div>

            <form onSubmit={handleActivate} className="space-y-2 pt-1">
              <label className="block text-xs font-bold text-[#4A1D24]">
                {t.proModal.codeLabel}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E6F2C]" />
                  <input
                    type="text"
                    value={codeInput}
                    disabled={isActivating}
                    onChange={(e) => {
                      setCodeInput(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                    placeholder={t.proModal.codePlaceholder}
                    className="w-full min-h-[40px] rounded-xl border border-[#D8CBB8] bg-white ps-8 pe-3 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A1D24] focus:outline-none disabled:opacity-60"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isActivating || !codeInput.trim()}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#4A1D24] px-4 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A161C] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isActivating && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-[#E5C158]" />
                  )}
                  <span>
                    {isActivating
                      ? t.proModal.activatingBtn
                      : t.proModal.activateBtn}
                  </span>
                </button>
              </div>

              {feedback && (
                <p
                  className={`text-xs font-semibold flex items-center gap-1.5 pt-0.5 ${
                    feedback.type === 'success'
                      ? 'text-[#1E5E33]'
                      : 'text-[#8B2635]'
                  }`}
                >
                  {feedback.type === 'success' && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </p>
              )}
            </form>
          </>
        )}

        {feedback && (isException || hasActivatedCode) && (
          <p className="text-xs font-semibold flex items-center gap-1.5 pt-0.5 text-[#1E5E33]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{feedback.text}</span>
          </p>
        )}
      </div>
    </div>,
    document.body
  );
};
