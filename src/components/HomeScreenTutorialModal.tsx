import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Globe,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getHomeScreenTutorialContent,
  type TutorialBrowserTab,
} from '../i18n/homeScreenTutorialContent';

interface HomeScreenTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onboardingStepMode?: boolean;
  onboardingLocked?: boolean;
  onboardingReplayMode?: boolean;
  onOnboardingNext?: () => void;
  onOnboardingFinish?: () => void;
  onOnboardingBack?: () => void;
  onOnboardingExitReplay?: () => void;
}

function detectInitialBrowserTab(): TutorialBrowserTab {
  if (typeof navigator === 'undefined') return 'chrome';
  const ua = navigator.userAgent || '';
  if (/Firefox|FxiOS/i.test(ua)) {
    return 'firefox';
  }
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafariDesktop =
    /Safari/i.test(ua) && !/Chrome|CriOS|Edg|OPR|Firefox|FxiOS/i.test(ua);
  if (isIOS || isSafariDesktop) {
    return 'safari';
  }
  return 'chrome';
}

export const HomeScreenTutorialModal: React.FC<HomeScreenTutorialModalProps> = ({
  isOpen,
  onClose,
  onboardingStepMode = false,
  onboardingLocked = false,
  onboardingReplayMode = false,
  onOnboardingNext,
  onOnboardingFinish,
  onOnboardingBack,
  onOnboardingExitReplay,
}) => {
  const { language, t } = useLanguage();
  const content = useMemo(
    () => getHomeScreenTutorialContent(language),
    [language]
  );
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const [activeBrowser, setActiveBrowser] = useState<TutorialBrowserTab>(
    detectInitialBrowserTab
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveBrowser(detectInitialBrowserTab());
      setCopied(false);
    }
  }, [isOpen]);

  const handleDismiss = () => {
    if (onboardingStepMode) {
      if (onboardingReplayMode && onOnboardingExitReplay) {
        onOnboardingExitReplay();
        onClose();
        return;
      }
      if (onOnboardingNext) {
        onOnboardingNext();
        return;
      }
      if (onOnboardingFinish) {
        onOnboardingFinish();
        return;
      }
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onboardingStepMode && onboardingLocked) {
          return;
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onboardingLocked, onboardingStepMode]);

  if (!isOpen || typeof document === 'undefined') return null;

  const browserGuide = content.browsers[activeBrowser];

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const tabs: {
    id: TutorialBrowserTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'chrome', label: content.browsers.chrome.tabLabel, Icon: Globe },
    { id: 'safari', label: content.browsers.safari.tabLabel, Icon: Compass },
    { id: 'firefox', label: content.browsers.firefox.tabLabel, Icon: Smartphone },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        onboardingStepMode ? content.step7Title : content.modalTitle
      }
      data-no-splash-dismiss="true"
      onClick={(e) => {
        e.stopPropagation();
        if (onboardingStepMode && onboardingLocked) return;
        onClose();
      }}
      className="fixed inset-0 z-[78] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
    >
      <div
        dir={content.dir}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 text-[#241C15] shadow-2xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D8C4A9] sm:hidden" />

        {/* Step 1 of 6 Onboarding Header */}
        {onboardingStepMode && (
          <div className="mb-4 space-y-2 border-b border-[#D8CBB8]/80 pb-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="text-[#8C6D33] tabular-nums">
                {t.onboarding.stepCounter(1, 6)}
              </span>
              <span className="inline-flex items-center gap-1 text-[#2D6A4F]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{t.onboarding.completedTag}</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className={`h-full w-[16.7%] rounded-full transition-all duration-300 ${
                  isInstalled ? 'bg-[#2D6A4F]' : 'bg-[#4A0E17]'
                }`}
              />
            </div>
          </div>
        )}

        {/* Modal Title & Close Button */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 text-start">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-[#FAF6EB] shadow-xs">
              <PlusSquare className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#4A0E17] leading-snug">
                {onboardingStepMode ? content.step7Title : content.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-[#8C6D33]">
                {content.modalSubtitle}
              </p>
            </div>
          </div>

          {(!onboardingStepMode || !onboardingLocked) && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={content.closeAria}
              className="flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#D8CBB8] bg-[#F3ECE0] text-[#4A0E17] transition-colors hover:bg-[#EAE0D0] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#4A3B40] text-start">
          {content.step7Desc}
        </p>

        {/* One-Click Auto Install Banner (when supported by browser) or Already Installed Status */}
        {isInstalled ? (
          <div className="mt-3.5 flex items-center gap-2 rounded-2xl border border-[#2D6A4F]/35 bg-[#2D6A4F]/10 px-3.5 py-2.5 text-xs font-bold text-[#2D6A4F]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{content.alreadyInstalledTag}</span>
          </div>
        ) : (
          isInstallable && (
            <div className="mt-3.5">
              <button
                type="button"
                onClick={() => void install()}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#2D6A4F] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] shadow-sm transition-all hover:bg-[#235740] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{content.autoInstallBtn}</span>
              </button>
            </div>
          )
        )}

        {/* Interactive Browser Tabs: Safari | Google Chrome | Mozilla Firefox */}
        <div
          role="tablist"
          aria-label={content.modalSubtitle}
          className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D8CBB8] bg-[#EDE3D2] p-1.5"
        >
          {tabs.map(({ id, label, Icon }) => {
            const isActive = activeBrowser === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveBrowser(id)}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4A0E17] text-[#FAF6EB] shadow-sm'
                    : 'text-[#4A0E17]/80 hover:bg-[#FAF6EB]/60 hover:text-[#4A0E17]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-[#E3C992]' : 'text-[#8C6D33]'
                  }`}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Browser Step-by-Step Card */}
        <div className="mt-3.5 rounded-2xl border border-[#D8CBB8] bg-white/85 p-4 space-y-3.5 text-start">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#2D6A4F]">
              {browserGuide.platformBadge}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#4A0E17] leading-snug">
              {browserGuide.subtitle}
            </p>
          </div>

          <ol className="space-y-3 text-xs sm:text-sm text-[#2D1A1F]">
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                1
              </span>
              <div className="pt-0.5 leading-relaxed flex-1">
                {activeBrowser === 'safari' ? (
                  <Share className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                ) : (
                  <MoreVertical className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                )}
                <span>{browserGuide.step1}</span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                2
              </span>
              <div className="pt-0.5 leading-relaxed flex-1">
                <PlusSquare className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                <span>{browserGuide.step2}</span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                3
              </span>
              <div className="pt-0.5 leading-relaxed flex-1">
                <CheckCircle2 className="inline h-4 w-4 text-[#2D6A4F] me-1.5 -mt-0.5" />
                <span>{browserGuide.step3}</span>
              </div>
            </li>
          </ol>

          <p className="border-t border-[#D8CBB8]/70 pt-2.5 text-[11px] leading-relaxed font-medium text-[#6A5A5F]">
            {browserGuide.tip}
          </p>
        </div>

        {/* Copy App Link Utility */}
        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#D8CBB8] bg-white/80 px-4 py-2 text-xs font-semibold text-[#4A0E17] transition-colors hover:bg-[#EFE7D8] active:scale-[0.99] cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                <span className="text-[#2D6A4F]">{content.linkCopiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0 text-[#8C6D33]" />
                <span>{content.copyLinkBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Footer Actions: Onboarding Step 1 Next vs Standalone Modal Close */}
        {onboardingStepMode ? (
          <div className="mt-4 flex items-center gap-2.5 border-t border-[#D8CBB8]/80 pt-4">
            {onOnboardingBack && (
              <button
                type="button"
                onClick={onOnboardingBack}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#D8CBB8] bg-[#F3ECE0] px-4 py-2.5 text-xs font-semibold text-[#4A0E17] transition-colors hover:bg-[#EAE0D0] cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{t.onboarding.backBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (onOnboardingNext) {
                  onOnboardingNext();
                } else if (onOnboardingFinish) {
                  onOnboardingFinish();
                } else {
                  onClose();
                }
              }}
              className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] shadow-sm transition-all hover:bg-[#3A161C] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>{t.onboarding.nextBtn}</span>
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </button>

            {onboardingReplayMode && onOnboardingExitReplay && (
              <button
                type="button"
                onClick={() => {
                  onOnboardingExitReplay();
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#D8CBB8] bg-[#F3ECE0] px-3.5 py-2.5 text-xs font-semibold text-[#5A4A4F] transition-colors hover:bg-[#EAE0D0] cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.onboarding.exitReplayBtn}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex w-full min-h-[44px] items-center justify-center rounded-full bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] shadow-sm transition-all hover:bg-[#3A161C] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              {content.understoodBtn}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
