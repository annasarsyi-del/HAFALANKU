import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  Compass,
  Crown,
  Download,
  ExternalLink,
  Film,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Pause,
  PlusSquare,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { DailyReminderConfig } from '../hooks/useDailyReminder';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type {
  OnboardingStep,
  OnboardingStepStatus,
} from '../hooks/useOnboardingTour';
import { useLanguage } from '../i18n/LanguageContext';
import { getHomeScreenTutorialContent } from '../i18n/homeScreenTutorialContent';
import {
  formatStorageSize,
  mushafOfflineManager,
  type OfflineDownloadSnapshot,
} from '../lib/mushafOfflineDb';
import { LanguageSelector } from './LanguageSelector';
import { OfflineMediaDownloadsSection } from './OfflineMediaDownloadsSection';
import { getProPaymentUrl, useProAccess } from '../lib/proAccess';
import { ProUpgradeModal } from './ProUpgradeModal';

interface EdgeMenuDrawerProps {
  isOpen: boolean;
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  reminderConfig: DailyReminderConfig;
  nextScheduleLabel: string;
  onClose: () => void;
  onSignIn: () => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
  onOpenReminder: () => void;
  onOpenShowcase: () => void;
  onOpenInstallTutorial?: () => void;
  onboardingActive?: boolean;
  onboardingStep?: OnboardingStep;
  onboardingLocked?: boolean;
  onboardingReplayMode?: boolean;
  onboardingStatus?: OnboardingStepStatus;
  onboardingCanAdvance?: boolean;
  onOnboardingNext?: () => void;
  onOnboardingPrev?: () => void;
  onOnboardingExitReplay?: () => void;
  onStartOnboardingReplay?: () => void;
}

export const EdgeMenuDrawer: React.FC<EdgeMenuDrawerProps> = ({
  isOpen,
  user,
  authReady,
  authLoading,
  reminderConfig,
  nextScheduleLabel,
  onClose,
  onSignIn,
  onSignOut,
  onOpenReminder,
  onOpenShowcase,
  onOpenInstallTutorial,
  onboardingActive = false,
  onboardingStep = 1,
  onboardingLocked = false,
  onboardingReplayMode = false,
  onboardingStatus,
  onboardingCanAdvance = false,
  onOnboardingNext,
  onOnboardingPrev,
  onOnboardingExitReplay,
  onStartOnboardingReplay,
}) => {
  const { t, language } = useLanguage();
  const tutorialContent = getHomeScreenTutorialContent(language);
  const isOnline = useOnlineStatus();
  const [offlineState, setOfflineState] = useState<OfflineDownloadSnapshot>(
    () => mushafOfflineManager.getSnapshot()
  );
  const [isClearingOffline, setIsClearingOffline] = useState(false);
  const [showFailureDetails, setShowFailureDetails] = useState(false);
  const [lockedNoticeVisible, setLockedNoticeVisible] = useState(false);

  const {
    isPro,
    isException,
    hasActivatedCode,
    isActivating,
    daysRemaining,
    countdown,
    isTrialActive,
    activateWithCode,
    canAccessFeature,
  } = useProAccess(user?.email);
  const [showProModal, setShowProModal] = useState(false);
  const [proModalContextMessage, setProModalContextMessage] = useState<
    string | undefined
  >(undefined);
  const [drawerCodeInput, setDrawerCodeInput] = useState('');
  const [drawerCodeFeedback, setDrawerCodeFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const openProModal = (contextMessage?: string) => {
    setProModalContextMessage(contextMessage);
    setShowProModal(true);
  };

  const handleDrawerActivateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isActivating) return;
    setDrawerCodeFeedback(null);
    const result = await activateWithCode(drawerCodeInput);
    if (result.ok) {
      setDrawerCodeFeedback({
        type: 'success',
        text: t.proModal.successMsg,
      });
      setDrawerCodeInput('');
    } else {
      const errorText =
        result.reason === 'already_used'
          ? t.proModal.alreadyUsedMsg
          : result.reason === 'network_error'
          ? t.proModal.networkErrorMsg
          : t.proModal.errorMsg;
      setDrawerCodeFeedback({
        type: 'error',
        text: errorText,
      });
    }
  };

  const accountSectionRef = useRef<HTMLElement | null>(null);
  const mushafSectionRef = useRef<HTMLDivElement | null>(null);
  const mediaSectionRef = useRef<HTMLDivElement | null>(null);
  const supportSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const unsubscribe = mushafOfflineManager.subscribe(setOfflineState);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOpen) {
      void mushafOfflineManager.refreshStats();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!onboardingLocked) {
      setLockedNoticeVisible(false);
    }
  }, [onboardingLocked, onboardingStep]);

  const handleRequestClose = () => {
    if (onboardingLocked) {
      setLockedNoticeVisible(true);
      return;
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onboardingLocked) {
          setLockedNoticeVisible(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onboardingLocked]);

  // Smoothly scroll the spotlighted Edge Menu section into view on each step
  useEffect(() => {
    if (!isOpen || !onboardingActive) return;
    const targetRef =
      onboardingStep === 2
        ? accountSectionRef.current
        : onboardingStep === 3
          ? mushafSectionRef.current
          : onboardingStep === 4 || onboardingStep === 5
            ? mediaSectionRef.current
            : null;

    if (!targetRef) return;
    const timer = window.setTimeout(() => {
      targetRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isOpen, onboardingActive, onboardingStep]);

  if (!isOpen || typeof document === 'undefined') return null;

  const userInitial = (
    user?.displayName?.[0] ??
    user?.email?.[0] ??
    'H'
  ).toUpperCase();

  const offlineProgressPercent = Math.min(
    100,
    Math.round((offlineState.downloadedPages / offlineState.totalPages) * 100)
  );
  const isDownloading = offlineState.status === 'downloading';
  const remainingPages = Math.max(
    0,
    offlineState.totalPages - offlineState.downloadedPages
  );
  const isOfflineComplete =
    offlineState.status === 'completed' ||
    offlineState.downloadedPages >= offlineState.totalPages;
  const shouldShowOfflineCard =
    isDownloading || !isOfflineComplete || (onboardingActive && onboardingStep === 3);

  const showOnboardingCard =
    onboardingActive && onboardingStep >= 2 && onboardingStep <= 5;
  const isStepHighlighted = (targetStep: OnboardingStep | OnboardingStep[]) => {
    if (!showOnboardingCard) return false;
    return Array.isArray(targetStep)
      ? targetStep.includes(onboardingStep)
      : onboardingStep === targetStep;
  };
  const spotlightClass = (active: boolean) => {
    if (!showOnboardingCard) return '';
    return active
      ? 'relative rounded-2xl bg-[#FAF6EE] p-2.5 -mx-2.5 ring-2 ring-[#4A0E17] shadow-[0_10px_28px_rgba(74,14,23,0.14)] transition-all duration-200'
      : 'opacity-45 transition-opacity duration-200';
  };

  const step1Done = onboardingStatus?.step1Done ?? Boolean(user);
  const step2Done = onboardingStatus?.step2Done ?? isOfflineComplete;
  const step3Done = onboardingStatus?.step3Done ?? false;
  const tafsirSavedPackages = onboardingStatus?.tafsirSavedPackages ?? 0;
  const murottalSavedPackages = onboardingStatus?.murottalSavedPackages ?? 0;

  const isMandatoryDrawerStep = onboardingStep >= 2 && onboardingStep <= 4;

  const isCurrentStepSatisfied =
    onboardingStep === 2
      ? step1Done
      : onboardingStep === 3
        ? step2Done
        : onboardingStep === 4
          ? step3Done
          : true;

  const currentStepTitle =
    onboardingStep === 2
      ? t.onboarding.step1Title
      : onboardingStep === 3
        ? t.onboarding.step2Title
        : onboardingStep === 4
          ? t.onboarding.step3Title
          : t.onboarding.step4Title;

  const currentStepDesc =
    onboardingStep === 2
      ? t.onboarding.step1Desc
      : onboardingStep === 3
        ? t.onboarding.step2Desc
        : onboardingStep === 4
          ? t.onboarding.step3Desc
          : t.onboarding.step4Desc;

  const currentStepStatusText =
    onboardingStep === 2
      ? step1Done
        ? t.onboarding.completedTag
        : t.onboarding.step1Waiting
      : onboardingStep === 3
        ? step2Done
          ? t.onboarding.step2Ready
          : t.onboarding.step2Waiting(
              offlineState.downloadedPages,
              offlineState.totalPages
            )
        : onboardingStep === 4
          ? step3Done
            ? t.onboarding.step3Ready(tafsirSavedPackages)
            : t.onboarding.step3Waiting
          : onboardingStep === 5
            ? t.onboarding.step4Ready(murottalSavedPackages)
            : '';

  const currentStepPct = Math.round((onboardingStep / 6) * 100);
  const forcedMediaTab: 'murottal' | 'tafsir' | null =
    showOnboardingCard && onboardingStep === 4
      ? 'tafsir'
      : showOnboardingCard && onboardingStep === 5
        ? 'murottal'
        : null;

  const formatStageLabel = (stage: string) => {
    switch (stage) {
      case 'api_fetch':
        return t.edgeMenu.stageApiFetch;
      case 'api_parse':
        return t.edgeMenu.stageApiParse;
      case 'font_fetch':
        return t.edgeMenu.stageFontFetch;
      case 'storage_write':
        return t.edgeMenu.stageStorageWrite;
      default:
        return stage;
    }
  };

  const handleStartOfflineDownload = () => {
    if (isDownloading || isClearingOffline) return;
    setShowFailureDetails(false);
    void mushafOfflineManager.startDownloadAll();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.edgeMenu.title}
      className="fixed inset-0 z-[70] flex justify-end bg-black/45 backdrop-blur-sm"
      onClick={handleRequestClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-dvh w-full max-w-[360px] flex-col border-s border-[#CDB89E]/70 bg-[#FAF6EE]/95 backdrop-blur-2xl text-[#2D1A1F] shadow-2xl pt-safe pb-safe"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#CDB89E]/50 bg-[#EAE0D0]/70 px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="aspect-square h-9 w-9 shrink-0 rounded-full overflow-hidden flex items-center justify-center shadow-xs">
              <img
                src="/assets/aistudio/logo-hafalanku-centered.png"
                alt={t.brandName}
                className="w-full h-full object-cover object-center scale-[1.03]"
              />
            </div>
            <h2 className="truncate text-base font-bold text-[#4A0E17]">
              {t.edgeMenu.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRequestClose}
            aria-label={t.edgeMenu.closeAria}
            className={`btn-liquid-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4A0E17] cursor-pointer ${
              onboardingLocked ? 'opacity-45' : ''
            }`}
          >
            {onboardingLocked ? (
              <Lock className="h-4.5 w-4.5" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Sticky Guided Onboarding Card (Steps 2–5 inside Edge Menu) */}
        {showOnboardingCard && (
          <div className="shrink-0 border-b border-[#CDB89E]/75 bg-[#F4ECDC] px-4 py-3.5 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
              <span className="text-[#8C6D33] tabular-nums">
                {t.onboarding.stepCounter(onboardingStep, 6)}
              </span>
              <span
                className={`inline-flex items-center gap-1 ${
                  isCurrentStepSatisfied && isMandatoryDrawerStep
                    ? 'text-[#2D6A4F]'
                    : isMandatoryDrawerStep
                      ? 'text-[#4A0E17]'
                      : 'text-[#6A5A5F]'
                }`}
              >
                {isCurrentStepSatisfied && isMandatoryDrawerStep ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.onboarding.completedTag}</span>
                  </>
                ) : isMandatoryDrawerStep ? (
                  <span>{t.onboarding.requiredTag}</span>
                ) : (
                  <span>{t.onboarding.optionalTag}</span>
                )}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DFD3BD]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCurrentStepSatisfied && isMandatoryDrawerStep
                    ? 'bg-[#2D6A4F]'
                    : 'bg-[#4A0E17]'
                }`}
                style={{ width: `${currentStepPct}%` }}
              />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-bold text-[#4A0E17] leading-snug">
                {currentStepTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#4A3B40]">
                {currentStepDesc}
              </p>
              {currentStepStatusText && (
                <p
                  className={`text-[11px] font-semibold ${
                    isCurrentStepSatisfied && isMandatoryDrawerStep
                      ? 'text-[#2D6A4F]'
                      : 'text-[#8C6D33]'
                  }`}
                >
                  {currentStepStatusText}
                </p>
              )}
              {lockedNoticeVisible && onboardingLocked && (
                <p
                  role="alert"
                  className="text-[11px] font-semibold text-[#8B1E24]"
                >
                  {t.onboarding.lockedHint}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              {onboardingStep > 1 && onOnboardingPrev && (
                <button
                  type="button"
                  onClick={onOnboardingPrev}
                  className="btn-liquid-glass inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-[#4A0E17] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                  <span>{t.onboarding.backBtn}</span>
                </button>
              )}

              {onOnboardingNext && (
                <button
                  type="button"
                  disabled={!onboardingCanAdvance}
                  onClick={onOnboardingNext}
                  className="btn-liquid-maroon flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#FDFBF7] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  <span className="truncate">
                    {onboardingStep === 5
                      ? murottalSavedPackages > 0
                        ? t.onboarding.nextBtn
                        : t.onboarding.skipOptionalBtn
                      : t.onboarding.nextBtn}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
                </button>
              )}

              {onboardingReplayMode && onOnboardingExitReplay && (
                <button
                  type="button"
                  onClick={onOnboardingExitReplay}
                  className="btn-liquid-ghost inline-flex min-h-[42px] items-center justify-center rounded-full px-2.5 py-2 text-[11px] font-semibold text-[#5A4A4F] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.onboarding.exitReplayBtn}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* 0. Synchronized App Language Selector (10 Languages) */}
          <div className={showOnboardingCard ? 'opacity-75 transition-opacity' : ''}>
            <LanguageSelector variant="panel" />
          </div>

          {/* Pro Status & Upgrade Card */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-[#F3ECE0] p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-[#E5C158] shrink-0" />
                <span className="text-xs font-bold text-[#4A1D24]">
                  {t.proModal.title}
                </span>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                isPro ? 'bg-[#1E5E33] text-white' : 'bg-[#4A1D24] text-[#FAF6EB]'
              }`}>
                {isException ? 'PRO' : hasActivatedCode ? 'PRO' : isTrialActive ? `Trial (${daysRemaining}d)` : 'Expired'}
              </span>
            </div>

            <div>
              {isException ? (
                <p className="text-[11px] font-semibold text-[#4A1D24]">
                  {t.proModal.proStatusPermanent}
                </p>
              ) : hasActivatedCode ? (
                <p className="text-[11px] font-semibold text-[#4A1D24]">
                  {t.proModal.proStatusActiveCode}
                </p>
              ) : isTrialActive ? (
                <p className="text-[11px] font-bold text-[#1E5E33]">
                  {t.proModal.trialFreeMonthBanner}
                </p>
              ) : (
                <p className="text-[11px] font-semibold text-[#4A1D24]">
                  {t.proModal.proStatusExpired}
                </p>
              )}
            </div>

            {!isException && !hasActivatedCode && (
              <div className="space-y-1.5">
                {/* 4-Box Live 30-Day Countdown (Days, Hours, Minutes, Seconds) */}
                <div className="grid grid-cols-4 gap-1.5" dir="ltr">
                  {[
                    { value: countdown.days, label: t.proModal.countdownDays },
                    { value: countdown.hours, label: t.proModal.countdownHours },
                    { value: countdown.minutes, label: t.proModal.countdownMinutes },
                    { value: countdown.seconds, label: t.proModal.countdownSeconds },
                  ].map((unit, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center justify-center rounded-xl border border-[#D8CBB8]/85 bg-[#FAF6EB] px-1.5 py-1.5 shadow-2xs"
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

                {/* 30-Day Trial Progress Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3D8C6]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isTrialActive ? 'bg-[#1E5E33]' : 'bg-[#8B2635]'
                    }`}
                    style={{ width: `${countdown.progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {!isException && !hasActivatedCode && (
              <div className="space-y-2 pt-0.5">
                {/* 1-Row 2-Column Proportional Action Buttons: Beli Kode Pro & Info Pro */}
                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href={getProPaymentUrl(language)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full min-h-[36px] items-center justify-center gap-1 rounded-xl bg-[#4A1D24] px-2.5 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A161C] transition-colors cursor-pointer"
                  >
                    <span className="truncate">{t.proModal.buyProShortBtn}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#E5C158]" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openProModal(undefined)}
                    className="inline-flex w-full min-h-[36px] items-center justify-center rounded-xl border border-[#4A1D24]/30 bg-[#FAF6EB] px-2.5 text-xs font-bold text-[#4A1D24] hover:bg-[#EFE7D6] transition-colors cursor-pointer"
                  >
                    <span className="truncate">{t.proModal.infoProShortBtn}</span>
                  </button>
                </div>

                {/* Compact Inline Activation Code Input + Aktifkan Button */}
                <form
                  onSubmit={handleDrawerActivateCode}
                  className="space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1 min-w-0">
                      <KeyRound className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E6F2C]" />
                      <input
                        type="text"
                        value={drawerCodeInput}
                        disabled={isActivating}
                        onChange={(e) => {
                          setDrawerCodeInput(e.target.value);
                          if (drawerCodeFeedback) setDrawerCodeFeedback(null);
                        }}
                        placeholder={t.proModal.codePlaceholder}
                        className="w-full min-h-[36px] rounded-xl border border-[#D8CBB8] bg-white ps-8 pe-2.5 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A1D24] focus:outline-none disabled:opacity-60"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isActivating || !drawerCodeInput.trim()}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#4A1D24] px-3 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A161C] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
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
                  {drawerCodeFeedback && (
                    <p
                      className={`text-[11px] font-semibold flex items-center gap-1 pt-0.5 ${
                        drawerCodeFeedback.type === 'success'
                          ? 'text-[#1E5E33]'
                          : 'text-[#8B2635]'
                      }`}
                    >
                      {drawerCodeFeedback.type === 'success' && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{drawerCodeFeedback.text}</span>
                    </p>
                  )}
                </form>
              </div>
            )}

            {drawerCodeFeedback && (isException || hasActivatedCode) && (
              <p className="text-[11px] font-semibold text-[#1E5E33] flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{drawerCodeFeedback.text}</span>
              </p>
            )}
          </div>

          <ProUpgradeModal
            isOpen={showProModal}
            contextMessage={proModalContextMessage}
            onClose={() => {
              setShowProModal(false);
              setProModalContextMessage(undefined);
            }}
            userEmail={user?.email}
          />

          {/* 1. Account Data & Sign In / Log Out */}
          <section
            ref={accountSectionRef}
            aria-label={t.edgeMenu.accountSection}
            className={`space-y-2.5 ${spotlightClass(isStepHighlighted(2))}`}
          >
            <h3 className="text-xs font-bold text-[#8C6D33]">
              {t.edgeMenu.accountSection}
            </h3>

            {authReady && user ? (
              <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-4 shadow-xs space-y-3.5">
                <div className="flex items-center gap-3 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName ?? user.email ?? t.auth.profileAlt}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#4A0E17]/30"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4A0E17] text-sm font-bold text-[#FDFBF7]">
                        {userInitial}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#2D1A1F]">
                        {user.displayName ?? user.email ?? t.brandName}
                      </p>
                      {user.email && (
                        <p className="truncate text-xs text-[#6A5A5F]">
                          {user.email}
                        </p>
                      )}
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E5E33]">
                        <Cloud className="h-3 w-3 shrink-0" />
                        <span>
                          {isOnline
                            ? t.edgeMenu.cloudSynced
                            : t.offline.localAutoSync}
                        </span>
                      </p>
                    </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await onSignOut();
                  }}
                  className="btn-liquid-glass flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#8B1E24] cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>{t.auth.signOutTitle}</span>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-4 shadow-xs space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAE0D0] text-[#4A0E17]">
                    <UserIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#2D1A1F]">
                      {t.edgeMenu.guestTitle}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5A4A4F]">
                      {t.edgeMenu.guestDesc}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E5E33]">
                      <Cloud className="h-3 w-3 shrink-0" />
                      <span>
                        {isOnline
                          ? t.edgeMenu.cloudSynced
                          : t.offline.localAutoSync}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={authLoading || !isOnline}
                  onClick={async () => {
                    await onSignIn();
                  }}
                  className="btn-liquid-maroon flex w-full min-h-[40px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#FDFBF7] disabled:opacity-50 cursor-pointer"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>
                    {authLoading ? t.auth.loading : t.auth.signInGoogle}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* 2. Offline Mushaf Storage & Batch Downloader (auto-hides smoothly once 604/604 complete, stays visible during onboarding Step 3) */}
          <div
            ref={mushafSectionRef}
            className={shouldShowOfflineCard ? spotlightClass(isStepHighlighted(3)) : ''}
          >
            <AnimatePresence initial={false}>
              {shouldShowOfflineCard && (
                <motion.section
                  key="mushaf-offline-card"
                  aria-label={t.edgeMenu.mushafOfflineTitle}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-[#8C6D33]">
                      {t.edgeMenu.mushafOfflineTitle}
                    </h3>

                  <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-4 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isOfflineComplete
                              ? 'bg-[#2D6A4F] text-white'
                              : isDownloading
                                ? 'bg-[#4A0E17] text-[#FAF6EE]'
                                : 'bg-[#EAE0D0] text-[#4A0E17]'
                          }`}
                        >
                          {isOfflineComplete ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : isDownloading ? (
                            <Loader2 className="h-4.5 w-4.5 animate-spin" />
                          ) : (
                            <HardDrive className="h-4.5 w-4.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#2D1A1F] tabular-nums">
                            {t.edgeMenu.mushafOfflineCount(
                              offlineState.downloadedPages,
                              offlineState.totalPages
                            )}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6A5A5F] tabular-nums">
                            {t.edgeMenu.storageSizeLabel}{' '}
                            <span className="font-semibold text-[#4A0E17]">
                              {formatStorageSize(offlineState.totalBytes)}
                            </span>{' '}
                            ({offlineProgressPercent}%)
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div
                      role="progressbar"
                      aria-valuenow={offlineState.downloadedPages}
                      aria-valuemin={0}
                      aria-valuemax={offlineState.totalPages}
                      className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOfflineComplete ? 'bg-[#2D6A4F]' : 'bg-[#4A0E17]'
                        }`}
                        style={{ width: `${offlineProgressPercent}%` }}
                      />
                    </div>

                    {isDownloading && (
                      <p
                        role="status"
                        className="text-[11px] font-medium text-[#2D6A4F] tabular-nums"
                      >
                        {t.edgeMenu.downloadingStatus(offlineProgressPercent)}
                        {offlineState.currentPage
                          ? ` (${t.card.pageLabel(offlineState.currentPage)} / ${offlineState.totalPages})`
                          : ''}
                        {offlineState.failedPages > 0
                          ? ` · ${t.edgeMenu.pagesWithErrors(offlineState.failedPages)}`
                          : ''}
                      </p>
                    )}

                    {offlineState.errorMessage && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/8 px-3 py-2 text-[11px] font-medium text-[#8B1E24] leading-relaxed space-y-2"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{offlineState.errorMessage}</span>
                        </div>

                        {offlineState.failures.length > 0 && (
                          <div className="border-t border-[#8B1E24]/15 pt-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setShowFailureDetails((prev) => !prev)
                              }
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#8B1E24] hover:underline cursor-pointer"
                            >
                              <span>
                                {showFailureDetails
                                  ? t.edgeMenu.hideErrorDetails
                                  : t.edgeMenu.showErrorDetails(
                                      offlineState.failures.length
                                    )}
                              </span>
                              <ChevronDown
                                className={`h-3 w-3 transition-transform ${
                                  showFailureDetails ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {showFailureDetails && (
                              <ul className="mt-1.5 max-h-36 overflow-y-auto space-y-1.5 pr-1 font-normal text-[10px]">
                                {offlineState.failures.slice(0, 20).map((item) => (
                                  <li
                                    key={`${item.pageNumber}-${item.stage}`}
                                    className="rounded-lg bg-white/75 px-2 py-1.5 text-[#5A1820] border border-[#8B1E24]/15"
                                  >
                                    <div className="flex items-center justify-between gap-2 font-bold">
                                      <span>
                                        {t.card.pageLabel(item.pageNumber)} ·{' '}
                                        {formatStageLabel(item.stage)}
                                      </span>
                                      <span className="tabular-nums opacity-85">
                                        {item.httpStatus
                                          ? `HTTP ${item.httpStatus}`
                                          : 'Non-HTTP'}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 break-words">
                                      {item.message}
                                    </p>
                                    <p className="mt-0.5 truncate opacity-75 select-all">
                                      {item.url}
                                    </p>
                                  </li>
                                ))}
                                {offlineState.failures.length > 20 && (
                                  <li className="text-[10px] opacity-80">
                                    +{offlineState.failures.length - 20}
                                  </li>
                                )}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {isDownloading ? (
                        <button
                          type="button"
                          onClick={() => mushafOfflineManager.pauseDownload()}
                          className="btn-liquid-glass flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#4A0E17] cursor-pointer"
                        >
                          <Pause className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.edgeMenu.pauseDownloadBtn}</span>
                        </button>
                      ) : isOfflineComplete ? (
                        <div className="flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-3.5 py-2 text-xs font-bold text-[#2D6A4F]">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>{t.onboarding.completedTag}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!isOnline || isClearingOffline}
                          onClick={handleStartOfflineDownload}
                          className="btn-liquid-maroon flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#FDFBF7] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {offlineState.downloadedPages > 0
                              ? t.edgeMenu.resumeDownloadBtn(remainingPages)
                              : t.edgeMenu.downloadAllBtn(offlineState.totalPages)}
                          </span>
                        </button>
                      )}

                      {!isDownloading && offlineState.downloadedPages > 0 && (
                        <button
                          type="button"
                          disabled={isClearingOffline}
                          onClick={async () => {
                            setIsClearingOffline(true);
                            try {
                              await mushafOfflineManager.clearOfflineData();
                            } finally {
                              setIsClearingOffline(false);
                            }
                          }}
                          aria-label={t.edgeMenu.clearOfflineAria}
                          title={t.edgeMenu.clearOfflineTitle}
                          className="btn-liquid-glass inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#8B1E24] disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.section>
            )}
            </AnimatePresence>
          </div>

          {/* 2b. Offline Murottal Audio & Tafsir Kitab Downloads */}
          <div
            ref={mediaSectionRef}
            className={spotlightClass(isStepHighlighted([4, 5]))}
          >
            <OfflineMediaDownloadsSection
              isOnline={isOnline}
              isDrawerOpen={isOpen}
              forcedTab={forcedMediaTab}
              userEmail={user?.email}
              onRequirePro={(msg) => openProModal(msg)}
            />
          </div>

          {/* 3. Daily Reminder */}
          <section
            aria-label={t.edgeMenu.reminderSection}
            className={`space-y-2.5 ${spotlightClass(false)}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#8C6D33]">
                {t.edgeMenu.reminderSection}
              </h3>
              {!canAccessFeature('reminders') && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8E6F2C]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#8E6F2C]">
                  <Lock className="h-2.5 w-2.5" />
                  {t.checklist.proBadge}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={onboardingLocked}
              onClick={() => {
                if (!canAccessFeature('reminders')) {
                  openProModal(t.proModal.benefit4Title);
                  return;
                }
                onOpenReminder();
              }}
              className="flex w-full min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-[#CDB89E]/70 bg-white/85 px-4 py-3 text-start shadow-xs transition-colors hover:bg-[#FAF6EE] disabled:pointer-events-none cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    reminderConfig.enabled
                      ? 'bg-[#4A0E17] text-[#D8C4A9]'
                      : 'bg-[#EAE0D0] text-[#4A0E17]'
                  }`}
                >
                  <Bell className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#2D1A1F]">
                    {reminderConfig.enabled
                      ? t.edgeMenu.reminderActive(reminderConfig.time)
                      : t.edgeMenu.reminderOff}
                  </p>
                  {reminderConfig.enabled && (
                    <p className="truncate text-xs text-[#6A5A5F]">
                      {nextScheduleLabel}
                    </p>
                  )}
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A0E17] shrink-0">
                <span>
                  {!canAccessFeature('reminders')
                    ? t.proModal.unlockBtn
                    : t.edgeMenu.reminderConfigure}
                </span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </span>
            </button>
          </section>

          {/* 4. Quick Info & Support (Compact Grouped Menu Card) */}
          <section
            ref={supportSectionRef}
            aria-label={t.edgeMenu.otherSection}
            className={`space-y-2 ${spotlightClass(false)}`}
          >
            <h3 className="text-xs font-bold text-[#8C6D33]">
              {t.edgeMenu.otherSection}
            </h3>

            <div className="rounded-2xl border border-[#CDB89E]/70 bg-white/85 divide-y divide-[#EAE0D0] shadow-xs overflow-hidden">
              <button
                type="button"
                disabled={onboardingLocked && onboardingStep !== 6}
                onClick={onOpenShowcase}
                className="flex w-full min-h-[42px] items-center justify-between gap-2.5 px-3.5 py-2.5 text-start text-xs font-semibold text-[#4A0E17] hover:bg-[#FAF6EE] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Film className="h-4 w-4 shrink-0 text-[#8C6D33]" />
                  <span className="truncate">{t.misc.aboutAppBtn}</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8C6D33] rtl:rotate-180" />
              </button>

              {onOpenInstallTutorial && (
                <button
                  type="button"
                  disabled={onboardingLocked && onboardingStep !== 1}
                  onClick={onOpenInstallTutorial}
                  className="flex w-full min-h-[42px] items-center justify-between gap-2.5 px-3.5 py-2.5 text-start text-xs font-semibold text-[#4A0E17] hover:bg-[#FAF6EE] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <PlusSquare className="h-4 w-4 shrink-0 text-[#8C6D33]" />
                    <span className="truncate">{tutorialContent.edgeMenuBtn}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8C6D33] rtl:rotate-180" />
                </button>
              )}

              {!onboardingActive && onStartOnboardingReplay && (
                <button
                  type="button"
                  onClick={onStartOnboardingReplay}
                  className="flex w-full min-h-[42px] items-center justify-between gap-2.5 px-3.5 py-2.5 text-start text-xs font-semibold text-[#4A0E17] hover:bg-[#FAF6EE] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Compass className="h-4 w-4 shrink-0 text-[#8C6D33]" />
                    <span className="truncate">{t.onboarding.replayBtn}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8C6D33] rtl:rotate-180" />
                </button>
              )}
            </div>
          </section>
        </div>
      </aside>
    </div>,
    document.body
  );
};
