import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Globe,
  Loader2,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import type { OnboardingStepStatus } from '../hooks/useOnboardingTour';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getAuthSetupGateContent } from '../i18n/authSetupGateContent';
import { getHomeScreenTutorialContent } from '../i18n/homeScreenTutorialContent';
import { useLanguage } from '../i18n/LanguageContext';
import type { TafsirOfflineSnapshot } from '../lib/offlineMediaDb';
import { LanguageSelector } from './LanguageSelector';

type SetupBrowserTab = 'chrome' | 'safari';

interface FullScreenOnboardingPageProps {
  isOpen: boolean;
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  status: OnboardingStepStatus;
  tafsirSnapshot: TafsirOfflineSnapshot;
  onSignIn: () => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
  onClearAuthError: () => void;
  onRetryMukhtashar: () => void;
  onCompleteOnboarding: () => void;
}

function detectInitialBrowserTab(): SetupBrowserTab {
  if (typeof navigator === 'undefined') return 'chrome';
  const ua = navigator.userAgent || '';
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

const GoogleMark: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={className}
    fill="none"
  >
    <path
      d="M21.805 12.23c0-.72-.065-1.41-.185-2.075H12v3.93h5.495a4.7 4.7 0 0 1-2.038 3.084v2.562h3.297c1.93-1.777 3.051-4.395 3.051-7.501Z"
      fill="#4285F4"
    />
    <path
      d="M12 22.2c2.76 0 5.075-.915 6.766-2.47l-3.297-2.562c-.915.614-2.085.977-3.469.977-2.668 0-4.928-1.802-5.736-4.224H2.856v2.64A10.197 10.197 0 0 0 12 22.2Z"
      fill="#34A853"
    />
    <path
      d="M6.264 13.921A6.135 6.135 0 0 1 5.94 12c0-.668.116-1.317.324-1.921V7.44H2.856A10.2 10.2 0 0 0 1.8 12c0 1.647.394 3.206 1.056 4.56l3.408-2.639Z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.855c1.501 0 2.849.516 3.91 1.53l2.933-2.933C17.07 2.801 14.756 1.8 12 1.8A10.197 10.197 0 0 0 2.856 7.44l3.408 2.639C7.072 7.657 9.332 5.855 12 5.855Z"
      fill="#EA4335"
    />
  </svg>
);

export const FullScreenOnboardingPage: React.FC<
  FullScreenOnboardingPageProps
> = ({
  isOpen,
  user,
  authReady,
  authLoading,
  authError,
  status,
  tafsirSnapshot,
  onSignIn,
  onSignOut,
  onClearAuthError,
  onRetryMukhtashar,
  onCompleteOnboarding,
}) => {
  const { t, language } = useLanguage();
  const copy = useMemo(() => getAuthSetupGateContent(language), [language]);
  const tutorial = useMemo(
    () => getHomeScreenTutorialContent(language),
    [language]
  );
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const [activeBrowser, setActiveBrowser] = useState<SetupBrowserTab>(
    detectInitialBrowserTab
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveBrowser(detectInitialBrowserTab());
      setCopiedLink(false);
    }
  }, [isOpen]);

  // Prevent background body scroll while the full-screen setup gate is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const totalSurahs = 114;
  const downloadedSurahs = Math.min(
    totalSurahs,
    status.mukhtasharDownloadedSurahs
  );
  const progressPct = Math.round((downloadedSurahs / totalSurahs) * 100);
  const isDownloadingActiveEdition =
    tafsirSnapshot.status === 'downloading' &&
    tafsirSnapshot.activeKitab === status.mukhtasharEditionKey;
  const hasDownloadError =
    tafsirSnapshot.status === 'error' && !status.mukhtasharComplete;

  const browserGuide = tutorial.browsers[activeBrowser];
  const userInitial = (
    user?.displayName?.[0] ??
    user?.email?.[0] ??
    'H'
  ).toUpperCase();

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  return createPortal(
    <div
      dir={copy.dir}
      role="dialog"
      aria-modal="true"
      aria-label={user ? copy.stage2Heading : copy.stage1Heading}
      data-no-splash-dismiss="true"
      className="fixed inset-0 z-[58] flex flex-col bg-[#F7F2EC] text-[#2D1A1F]"
    >
      {/* Compact Top Bar: Brand + Language Selector */}
      <header className="shrink-0 border-b border-[#CDB89E]/55 bg-[#FAF6EE]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="aspect-square h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#CDB89E]/60 shadow-2xs">
              <img
                src="/assets/aistudio/logo-hafalanku-centered.png"
                alt={t.brandName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center scale-[1.03]"
              />
            </div>
            <span className="truncate text-base font-bold tracking-tight text-[#4A0E17] whitespace-nowrap">
              {t.brandName}
            </span>
          </div>

          <div className="shrink-0">
            <LanguageSelector variant="compact" className="[&>div]:h-[40px]" />
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-10">
        {!authReady ? (
          /* Session Check State */
          <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#CDB89E]/60 bg-[#FAF6EE] text-[#4A0E17] shadow-xs">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#4A0E17]">
              {copy.checkingSessionLabel}
            </p>
          </div>
        ) : !user ? (
          /* STAGE 1: Mandatory Google Account Sign-In */
          <div className="mx-auto flex min-h-[68dvh] max-w-lg flex-col items-center justify-center">
            <section className="w-full rounded-3xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div className="aspect-square h-20 w-20 overflow-hidden rounded-full border border-[#CDB89E]/70 shadow-sm">
                  <img
                    src="/assets/aistudio/logo-hafalanku-centered.png"
                    alt={t.brandName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center scale-[1.03]"
                  />
                </div>

                <h1
                  style={{ textWrap: 'balance' }}
                  className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-[#4A0E17]"
                >
                  {copy.stage1Heading}
                </h1>

                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#4E3B40]">
                  {copy.stage1Subtitle}
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-5 flex w-full items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-start text-sm text-amber-950"
                  >
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700" />
                    <p className="flex-1 leading-snug">{authError}</p>
                    <button
                      type="button"
                      onClick={onClearAuthError}
                      aria-label={t.misc.closeAlertAria}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-amber-900 hover:bg-amber-200/60 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    onClearAuthError();
                    void onSignIn();
                  }}
                  className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-3 rounded-2xl bg-[#4A0E17] px-5 py-3 text-sm sm:text-[15px] font-bold text-[#FAF6EE] shadow-sm transition-transform duration-150 hover:bg-[#3A0A12] active:scale-[0.99] disabled:opacity-65 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0E17]"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin shrink-0" />
                      <span>{copy.signingInLabel}</span>
                    </>
                  ) : (
                    <>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
                        <GoogleMark className="h-4.5 w-4.5" />
                      </span>
                      <span>{copy.googleSignInBtn}</span>
                    </>
                  )}
                </button>

                <div className="mt-6 w-full border-t border-[#CDB89E]/45 pt-4 text-xs leading-relaxed text-[#6A5A5F]">
                  <p>{copy.stage1RequirementNote}</p>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* STAGE 2: Automatic Mukhtashar 30 Juz Download + Chrome / Safari Home Screen Guide */
          <div className="mx-auto w-full max-w-5xl pb-24 sm:pb-28">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Connected Google Account & Automatic Tafsir Mukhtashar 30 Juz Status */}
              <section className="rounded-3xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-5 sm:p-6 shadow-sm lg:col-span-5">
                {/* Connected Account Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName ?? t.auth.profileAlt}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-full border border-[#CDB89E]/80 object-cover"
                      />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4A0E17] text-sm font-bold text-[#FAF6EE]">
                        {userInitial}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1E5E33]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {copy.accountConnectedLabel}
                        </span>
                      </p>
                      <p className="truncate text-sm font-bold text-[#2D1A1F]">
                        {user.displayName || user.email}
                      </p>
                      {user.displayName && user.email && (
                        <p className="truncate text-xs text-[#6A5A5F]">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#6A5A5F] transition-colors hover:bg-[#EFE7D6] hover:text-[#4A0E17] cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.switchAccountBtn}</span>
                  </button>
                </div>

                {/* Hairline Divider */}
                <div className="my-5 border-t border-[#CDB89E]/45" />

                {/* Automatic Tafsir Al-Mukhtashar 30 Juz Progress */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D6] text-[#4A0E17]">
                        <BookOpen className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#4A0E17]">
                          {copy.tafsirSectionTitle}
                        </h2>
                        <p className="truncate text-xs text-[#6A5A5F]">
                          {status.mukhtasharEditionMeta.title}
                          <span aria-hidden="true"> · </span>
                          {status.mukhtasharEditionMeta.langLabel}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-bold tabular-nums text-[#4A0E17]">
                      {progressPct}%
                    </span>
                  </div>

                  {/* Progress Track */}
                  <div
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={copy.tafsirSectionTitle}
                    className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E6DAC7]"
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        status.mukhtasharComplete
                          ? 'bg-[#1E5E33]'
                          : 'bg-[#4A0E17]'
                      }`}
                      style={{
                        width: `${Math.max(
                          status.mukhtasharComplete ? 100 : 3,
                          progressPct
                        )}%`,
                      }}
                    />
                  </div>

                  {/* Live Status Line */}
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 text-xs leading-relaxed">
                      {status.mukhtasharComplete ? (
                        <>
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5E33]" />
                          <span className="font-semibold text-[#1E5E33]">
                            {copy.tafsirCompletedStatus}
                          </span>
                        </>
                      ) : hasDownloadError ? (
                        <>
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                          <span className="font-medium text-amber-900">
                            {copy.tafsirErrorStatus}
                          </span>
                        </>
                      ) : (
                        <>
                          <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#4A0E17]" />
                          <span className="font-medium text-[#4A0E17] tabular-nums">
                            {isDownloadingActiveEdition || downloadedSurahs > 0
                              ? copy.tafsirDownloadingStatus(
                                  downloadedSurahs,
                                  totalSurahs
                                )
                              : copy.tafsirStartingStatus}
                          </span>
                        </>
                      )}
                    </div>

                    {hasDownloadError && (
                      <button
                        type="button"
                        onClick={onRetryMukhtashar}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-[#4A0E17] px-3 py-1.5 text-xs font-bold text-[#FAF6EE] hover:bg-[#3A0A12] cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.retryDownloadBtn}</span>
                      </button>
                    )}
                  </div>

                  <p className="mt-4 border-t border-[#CDB89E]/40 pt-3.5 text-xs leading-relaxed text-[#6A5A5F]">
                    {copy.tafsirOfflineZeroAudioNote}
                  </p>
                </div>
              </section>

              {/* Right Column: Chrome & Safari Home Screen Installation Guide */}
              <section className="rounded-3xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-5 sm:p-7 shadow-sm lg:col-span-7">
                <h1
                  style={{ textWrap: 'balance' }}
                  className="text-xl sm:text-2xl font-bold tracking-tight text-[#4A0E17]"
                >
                  {copy.stage2Heading}
                </h1>
                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#4E3B40]">
                  {copy.stage2Subtitle}
                </p>

                {/* Native One-Tap PWA Install or Already Installed Notice */}
                {isInstalled ? (
                  <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#1E5E33]/25 bg-[#1E5E33]/10 px-4 py-3 text-sm font-semibold text-[#1E5E33]">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                    <span>{tutorial.alreadyInstalledTag}</span>
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={() => void install()}
                    className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1E5E33] px-5 py-3 text-sm font-bold text-[#FAF6EE] shadow-xs transition-colors hover:bg-[#174A28] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-4.5 w-4.5 shrink-0" />
                    <span>{tutorial.autoInstallBtn}</span>
                  </button>
                ) : null}

                {/* Chrome / Safari Segmented Browser Selector */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-[#6A5A5F]">
                    {copy.browserSelectPrompt}
                  </p>
                  <div
                    role="tablist"
                    aria-label={copy.browserSelectPrompt}
                    className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EFE7D6] p-1.5"
                  >
                    {(
                      [
                        {
                          id: 'chrome' as const,
                          label: tutorial.browsers.chrome.tabLabel,
                          Icon: Globe,
                        },
                        {
                          id: 'safari' as const,
                          label: tutorial.browsers.safari.tabLabel,
                          Icon: Compass,
                        },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const isActive = activeBrowser === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveBrowser(id)}
                          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                              : 'text-[#4A0E17]/80 hover:bg-[#FAF6EE]/70 hover:text-[#4A0E17]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Browser Steps Walkthrough */}
                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#6A5A5F]">
                    {browserGuide.platformBadge}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#2D1A1F]">
                    {browserGuide.subtitle}
                  </p>

                  <ol className="mt-4 space-y-3.5">
                    {[
                      browserGuide.step1,
                      browserGuide.step2,
                      browserGuide.step3,
                    ].map((stepText, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4A0E17] text-xs font-bold tabular-nums text-[#FAF6EE]">
                          {idx + 1}
                        </span>
                        <p className="pt-0.5 text-sm sm:text-[15px] leading-relaxed text-[#2D1A1F]">
                          {stepText}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <p className="mt-4 border-t border-[#CDB89E]/40 pt-3.5 text-xs leading-relaxed text-[#6A5A5F]">
                    {browserGuide.tip}
                  </p>

                  {/* Copy App Link Utility */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => void handleCopyLink()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CDB89E]/75 bg-[#F7F2EC] px-4 py-2 text-xs font-bold text-[#4A0E17] transition-colors hover:bg-[#EFE7D6] cursor-pointer whitespace-nowrap"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-4 w-4 shrink-0 text-[#1E5E33]" />
                          <span className="text-[#1E5E33]">
                            {tutorial.linkCopiedBtn}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 shrink-0" />
                          <span>{tutorial.copyLinkBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Compact Sticky Bottom CTA Bar (Stage 2 Only — <= 15% mobile height cap) */}
      {authReady && user && (
        <footer className="shrink-0 border-t border-[#CDB89E]/60 bg-[#FAF6EE]/95 backdrop-blur-md px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
            <p className="hidden sm:block text-xs font-medium text-[#6A5A5F]">
              {copy.enterAppNote}
            </p>
            <button
              type="button"
              onClick={onCompleteOnboarding}
              className="flex min-h-[48px] w-full sm:w-auto sm:min-w-[260px] items-center justify-center gap-2 rounded-2xl bg-[#4A0E17] px-6 py-3 text-sm sm:text-[15px] font-bold text-[#FAF6EE] shadow-sm transition-transform duration-150 hover:bg-[#3A0A12] active:scale-[0.99] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0E17]"
            >
              <span>{copy.enterAppBtn}</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0 rtl:rotate-180" />
            </button>
          </div>
        </footer>
      )}
    </div>,
    document.body
  );
};
