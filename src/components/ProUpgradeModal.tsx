import React, { useState } from 'react';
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
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PRO_PAYMENT_LINKS, useProAccess } from '../lib/proAccess';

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
  const { t } = useLanguage();
  const { isPro, isException, hasActivatedCode, daysRemaining, isTrialActive, activateWithCode } =
    useProAccess(userEmail);
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = activateWithCode(codeInput);
    if (ok) {
      setFeedback({
        type: 'success',
        text: t.proModal.successMsg,
      });
      setCodeInput('');
      window.setTimeout(() => {
        onClose();
      }, 950);
    } else {
      setFeedback({
        type: 'error',
        text: t.proModal.errorMsg,
      });
    }
  };

  return (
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

        {/* Status Badge */}
        <div className="rounded-2xl border border-[#D8CBB8] bg-[#F3ECE0] px-4 py-3 flex items-center justify-between gap-3 text-xs font-semibold text-[#4A1D24]">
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
          <span className="rounded-full bg-[#4A1D24] px-2.5 py-0.5 text-[10px] font-bold text-[#FAF6EB]">
            PRO
          </span>
        </div>

        {contextMessage && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950">
            {contextMessage}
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

        {/* External Payment Links: Trakteer & PayPal.Me */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#4A1D24]">
            {t.proModal.supportTitle}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={PRO_PAYMENT_LINKS.trakteerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#BE1E2D] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#A31926] transition-colors whitespace-nowrap"
            >
              <span>Trakteer</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
            <a
              href={PRO_PAYMENT_LINKS.paypalMeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#0070BA] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#005EA6] transition-colors whitespace-nowrap"
            >
              <span>PayPal.Me</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Activation Code Input Form */}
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
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder={t.proModal.codePlaceholder}
                className="w-full min-h-[40px] rounded-xl border border-[#D8CBB8] bg-white ps-8 pe-3 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A1D24] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#4A1D24] px-4 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A161C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.proModal.activateBtn}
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

          {isPro && !feedback && (
            <p className="text-[11px] font-semibold text-[#1E5E33] flex items-center gap-1 pt-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{t.proModal.alreadyActiveMsg}</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
