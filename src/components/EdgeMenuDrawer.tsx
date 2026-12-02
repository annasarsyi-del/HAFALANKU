import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  Crown,
  ExternalLink,
  Film,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  PlusSquare,
  User as UserIcon,
  Volume2,
  X,
} from 'lucide-react';
import type { DailyReminderConfig } from '../hooks/useDailyReminder';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type {
  OnboardingStep,
  OnboardingStepStatus,
} from '../hooks/useOnboardingTour';
import { useLanguage, type AppLanguageCode } from '../i18n/LanguageContext';
import { getHomeScreenTutorialContent } from '../i18n/homeScreenTutorialContent';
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

type DrawerSectionId =
  | 'language'
  | 'pro'
  | 'account'
  | 'murottal'
  | 'tafsir'
  | 'reminder';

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
  onboardingLocked = false,
}) => {
  const { t, language, setLanguage, languages, languageMeta } = useLanguage();
  const tutorialContent = getHomeScreenTutorialContent(language);
  const isOnline = useOnlineStatus();

  // All 8 rows start collapsed by default; content only appears when clicked
  const [openSection, setOpenSection] = useState<DrawerSectionId | null>(null);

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

  const toggleSection = (sectionId: DrawerSectionId) => {
    setOpenSection((prev) => (prev === sectionId ? null : sectionId));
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

  useEffect(() => {
    if (!isOpen) {
      setOpenSection(null);
    }
  }, [isOpen]);

  const handleRequestClose = () => {
    if (onboardingLocked) return;
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !onboardingLocked) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onboardingLocked]);

  if (!isOpen || typeof document === 'undefined') return null;

  const userInitial = (
    user?.displayName?.[0] ??
    user?.email?.[0] ??
    'H'
  ).toUpperCase();

  // Shared iOS Liquid Glass uniform row button classes
  const rowButtonBaseClass =
    'btn-liquid-glass group relative flex h-[56px] w-full items-center justify-between gap-3 rounded-2xl px-3.5 text-start transition-all duration-200 cursor-pointer select-none';

  const iconBadgeBaseClass =
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[#FAF6EE]/90 text-[#4A0E17] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_6px_rgba(74,14,23,0.08)] transition-colors duration-200';

  const expandedPanelBaseClass =
    'mt-2 overflow-hidden rounded-2xl border border-[#CDB89E]/75 bg-[#FFFDF9]/82 backdrop-blur-xl p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_24px_rgba(74,14,23,0.08)]';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.edgeMenu.title}
      className="fixed inset-0 z-[70] flex justify-end bg-[#2D1A1F]/35 backdrop-blur-xs"
      onClick={handleRequestClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-dvh w-full max-w-[368px] flex-col border-s border-white/75 bg-gradient-to-b from-[#FAF6EE]/90 via-[#F5EFE3]/88 to-[#EFE6D5]/90 backdrop-blur-2xl text-[#2D1A1F] shadow-[-16px_0_48px_rgba(74,14,23,0.18)] pt-safe pb-safe"
      >
        {/* Top Liquid Glass Specular Edge Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-0 w-[1px] bg-gradient-to-b from-white/95 via-white/60 to-white/30"
        />

        {/* Drawer Header */}
        <div className="relative flex items-center justify-between gap-3 border-b border-[#CDB89E]/55 bg-[#FAF6EE]/65 backdrop-blur-xl px-5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="aspect-square h-9 w-9 shrink-0 rounded-full overflow-hidden flex items-center justify-center border border-[#CDB89E]/70 shadow-xs">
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
            className="btn-liquid-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#4A0E17] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* 8 Uniform iOS Liquid Glass Rows */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
          {/* 1. Bahasa Aplikasi */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'language'}
              onClick={() => toggleSection('language')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    openSection === 'language'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                      : iconBadgeBaseClass
                  }
                >
                  <Globe className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {t.language.sectionTitle}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-lg border border-[#CDB89E]/70 bg-[#FAF6EE]/85 px-2 py-0.5 text-[11px] font-bold text-[#4A0E17]">
                  {languageMeta.shortLabel}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#4A0E17]/75 transition-transform duration-200 ${
                    openSection === 'language' ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'language' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={expandedPanelBaseClass}>
                    <div className="grid grid-cols-2 gap-1.5">
                      {languages.map((lang) => {
                        const isSelected = lang.code === language;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() =>
                              setLanguage(lang.code as AppLanguageCode)
                            }
                            className={`flex min-h-[38px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#4A0E17] bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                                : 'border-[#CDB89E]/75 bg-[#FAF6EE]/90 text-[#4A0E17] hover:bg-[#EFE7D6]'
                            }`}
                          >
                            <span className="truncate">{lang.nativeName}</span>
                            {isSelected ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
                            ) : (
                              <span className="text-[10px] font-semibold opacity-70 shrink-0">
                                {lang.shortLabel}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2. HAFALANKU PRO */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'pro'}
              onClick={() => toggleSection('pro')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    openSection === 'pro'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#E5C158] shadow-xs'
                      : iconBadgeBaseClass
                  }
                >
                  <Crown className="h-4.5 w-4.5 text-[#8C6D33] group-hover:text-[#4A0E17]" />
                </span>
                <span className="truncate text-sm font-bold uppercase tracking-wide text-[#4A0E17]">
                  {t.proModal.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    isPro
                      ? 'bg-[#1E5E33]/15 text-[#1E5E33] border border-[#1E5E33]/30'
                      : 'bg-[#4A0E17]/10 text-[#4A0E17] border border-[#4A0E17]/20'
                  }`}
                >
                  {isException || hasActivatedCode
                    ? 'PRO'
                    : isTrialActive
                    ? `${daysRemaining}d`
                    : 'PRO'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#4A0E17]/75 transition-transform duration-200 ${
                    openSection === 'pro' ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'pro' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={`${expandedPanelBaseClass} space-y-2.5`}>
                    <div>
                      {isException ? (
                        <p className="text-xs font-semibold text-[#1E5E33]">
                          {t.proModal.proStatusPermanent}
                        </p>
                      ) : hasActivatedCode ? (
                        <p className="text-xs font-semibold text-[#1E5E33]">
                          {t.proModal.proStatusActiveCode}
                        </p>
                      ) : isTrialActive ? (
                        <p className="text-xs font-bold text-[#1E5E33]">
                          {t.proModal.trialFreeMonthBanner}
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-[#4A1D24]">
                          {t.proModal.proStatusExpired}
                        </p>
                      )}
                    </div>

                    {!isException && !hasActivatedCode && (
                      <div className="space-y-2">
                        {/* 4-Box Live 30-Day Countdown */}
                        <div className="grid grid-cols-4 gap-1.5" dir="ltr">
                          {[
                            {
                              value: countdown.days,
                              label: t.proModal.countdownDays,
                            },
                            {
                              value: countdown.hours,
                              label: t.proModal.countdownHours,
                            },
                            {
                              value: countdown.minutes,
                              label: t.proModal.countdownMinutes,
                            },
                            {
                              value: countdown.seconds,
                              label: t.proModal.countdownSeconds,
                            },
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

                        {/* 2-Column Proportional Action Buttons: Beli Kode Pro & Info Pro */}
                        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                          <a
                            href={getProPaymentUrl(language)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-liquid-maroon inline-flex w-full min-h-[38px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#FAF6EB] cursor-pointer"
                          >
                            <span className="truncate">
                              {t.proModal.buyProShortBtn}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0 text-[#E5C158]" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openProModal(undefined)}
                            className="btn-liquid-glass inline-flex w-full min-h-[38px] items-center justify-center rounded-xl px-2.5 text-xs font-bold text-[#4A1D24] cursor-pointer"
                          >
                            <span className="truncate">
                              {t.proModal.infoProShortBtn}
                            </span>
                          </button>
                        </div>

                        {/* Inline Activation Code Input + Aktifkan Button */}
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
                                  if (drawerCodeFeedback)
                                    setDrawerCodeFeedback(null);
                                }}
                                placeholder={t.proModal.codePlaceholder}
                                className="w-full min-h-[38px] rounded-xl border border-[#D8CBB8] bg-white/95 ps-8 pe-2.5 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A1D24] focus:outline-none disabled:opacity-60"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={
                                isActivating || !drawerCodeInput.trim()
                              }
                              className="btn-liquid-maroon inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#FAF6EB] whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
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

                    {drawerCodeFeedback &&
                      (isException || hasActivatedCode) && (
                        <p className="text-[11px] font-semibold text-[#1E5E33] flex items-center gap-1 pt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{drawerCodeFeedback.text}</span>
                        </p>
                      )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. AKUN — masuk google */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'account'}
              onClick={() => toggleSection('account')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                {authReady && user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? user.email ?? t.auth.profileAlt}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 shrink-0 rounded-xl object-cover border border-[#4A0E17]/30"
                  />
                ) : (
                  <span
                    className={
                      openSection === 'account'
                        ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                        : iconBadgeBaseClass
                    }
                  >
                    <UserIcon className="h-4.5 w-4.5" />
                  </span>
                )}
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {authReady && user
                    ? `${t.edgeMenu.accountSection} — ${
                        user.displayName ?? user.email ?? t.brandName
                      }`
                    : `${t.edgeMenu.accountSection} — ${t.auth.signInGoogle}`}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {authReady && user && (
                  <span
                    title={t.edgeMenu.cloudSynced}
                    className="h-2.5 w-2.5 rounded-full bg-[#1E5E33] ring-2 ring-[#1E5E33]/20"
                  />
                )}
                <ChevronDown
                  className={`h-4 w-4 text-[#4A0E17]/75 transition-transform duration-200 ${
                    openSection === 'account' ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'account' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={`${expandedPanelBaseClass} space-y-3`}>
                    {authReady && user ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          {user.photoURL ? (
                            <img
                              src={user.photoURL}
                              alt={
                                user.displayName ??
                                user.email ??
                                t.auth.profileAlt
                              }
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
                          className="btn-liquid-glass flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-[#8B1E24] cursor-pointer"
                        >
                          <LogOut className="h-4 w-4 shrink-0" />
                          <span>{t.auth.signOutTitle}</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#2D1A1F]">
                            {t.edgeMenu.guestTitle}
                          </p>
                          <p className="text-xs leading-relaxed text-[#5A4A4F]">
                            {t.edgeMenu.guestDesc}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E5E33]">
                            <Cloud className="h-3 w-3 shrink-0" />
                            <span>
                              {isOnline
                                ? t.edgeMenu.cloudSynced
                                : t.offline.localAutoSync}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={authLoading || !isOnline}
                          onClick={async () => {
                            await onSignIn();
                          }}
                          className="btn-liquid-maroon flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-[#FDFBF7] disabled:opacity-50 cursor-pointer"
                        >
                          <LogIn className="h-4 w-4 shrink-0" />
                          <span>
                            {authLoading ? t.auth.loading : t.auth.signInGoogle}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. murottal */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'murottal'}
              onClick={() => toggleSection('murottal')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    openSection === 'murottal'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                      : iconBadgeBaseClass
                  }
                >
                  <Volume2 className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {t.offlineMedia.tabMurottal}
                </span>
              </div>

              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#4A0E17]/75 transition-transform duration-200 ${
                  openSection === 'murottal' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'murottal' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden pt-2"
                >
                  <OfflineMediaDownloadsSection
                    isOnline={isOnline}
                    isDrawerOpen={isOpen}
                    singleMode="murottal"
                    userEmail={user?.email}
                    onRequirePro={(msg) => openProModal(msg)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 5. tafsir */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'tafsir'}
              onClick={() => toggleSection('tafsir')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    openSection === 'tafsir'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                      : iconBadgeBaseClass
                  }
                >
                  <BookOpen className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {t.offlineMedia.tabTafsir}
                </span>
              </div>

              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#4A0E17]/75 transition-transform duration-200 ${
                  openSection === 'tafsir' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'tafsir' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden pt-2"
                >
                  <OfflineMediaDownloadsSection
                    isOnline={isOnline}
                    isDrawerOpen={isOpen}
                    singleMode="tafsir"
                    userEmail={user?.email}
                    onRequirePro={(msg) => openProModal(msg)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 6. Pengingat */}
          <div>
            <button
              type="button"
              aria-expanded={openSection === 'reminder'}
              onClick={() => toggleSection('reminder')}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={
                    openSection === 'reminder'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                      : iconBadgeBaseClass
                  }
                >
                  <Bell className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {t.edgeMenu.reminderSection}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {reminderConfig.enabled && (
                  <span className="rounded-lg border border-[#1E5E33]/30 bg-[#1E5E33]/12 px-2 py-0.5 text-[10px] font-bold text-[#1E5E33] tabular-nums">
                    {reminderConfig.time}
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 text-[#4A0E17]/75 transition-transform duration-200 ${
                    openSection === 'reminder' ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {openSection === 'reminder' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={`${expandedPanelBaseClass} space-y-2.5`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#2D1A1F]">
                          {reminderConfig.enabled
                            ? t.edgeMenu.reminderActive(reminderConfig.time)
                            : t.edgeMenu.reminderOff}
                        </p>
                        {reminderConfig.enabled && (
                          <p className="truncate text-[11px] text-[#6A5A5F]">
                            {nextScheduleLabel}
                          </p>
                        )}
                      </div>

                      {!canAccessFeature('reminders') && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8E6F2C]/15 px-2 py-0.5 text-[10px] font-bold text-[#8E6F2C]">
                          <Lock className="h-2.5 w-2.5" />
                          {t.checklist.proBadge}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!canAccessFeature('reminders')) {
                          openProModal(t.proModal.benefit4Title);
                          return;
                        }
                        onOpenReminder();
                      }}
                      className="btn-liquid-maroon flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#FAF6EE] cursor-pointer"
                    >
                      <Bell className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {!canAccessFeature('reminders')
                          ? t.proModal.unlockBtn
                          : t.edgeMenu.reminderConfigure}
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 7. Cara pasang ke layar utama */}
          <div>
            <button
              type="button"
              onClick={() => onOpenInstallTutorial?.()}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={iconBadgeBaseClass}>
                  <PlusSquare className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {tutorialContent.edgeMenuBtn}
                </span>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-[#4A0E17]/75 rtl:rotate-180" />
            </button>
          </div>

          {/* 8. tentang & fitur aplikasi */}
          <div>
            <button
              type="button"
              onClick={onOpenShowcase}
              className={rowButtonBaseClass}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={iconBadgeBaseClass}>
                  <Film className="h-4.5 w-4.5" />
                </span>
                <span className="truncate text-sm font-bold text-[#4A0E17]">
                  {t.misc.aboutAppBtn}
                </span>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-[#4A0E17]/75 rtl:rotate-180" />
            </button>
          </div>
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
      </aside>
    </div>,
    document.body
  );
};
