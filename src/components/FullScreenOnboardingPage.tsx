import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowDown,
  BarChart3,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Compass,
  Copy,
  Download,
  EyeOff,
  Globe,
  HardDrive,
  Headphones,
  ListChecks,
  Loader2,
  LogIn,
  MoreVertical,
  Pause,
  PlusSquare,
  Repeat,
  Search,
  Share,
  SkipForward,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { getSurahDisplayName, SURAH_BY_NUM } from '../data/mushaf';
import {
  CONTEMPORARY_QARIS,
  DEFAULT_QARI_ID,
  getAvailableSurahsForQari,
  getQariById,
  LEGENDARY_QARIS,
} from '../data/qaris';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { OnboardingStepStatus } from '../hooks/useOnboardingTour';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  getHomeScreenTutorialContent,
  type TutorialBrowserTab,
} from '../i18n/homeScreenTutorialContent';
import { useLanguage } from '../i18n/LanguageContext';
import { getOnboardingGuideContent } from '../i18n/onboardingGuideContent';
import { getPromoVideoContent } from '../i18n/promoVideoContent';
import {
  formatStorageSize,
  mushafOfflineManager,
  type OfflineDownloadSnapshot,
} from '../lib/mushafOfflineDb';
import {
  murottalOfflineManager,
  OFFLINE_TAFSIR_EDITIONS,
  tafsirOfflineManager,
  type MurottalOfflineSnapshot,
  type OfflineTafsirEditionKey,
  type TafsirOfflineSnapshot,
} from '../lib/offlineMediaDb';
import { LanguageSelector } from './LanguageSelector';
import { PromoVideoPlayer } from './PromoVideoPlayer';

interface FullScreenOnboardingPageProps {
  isOpen: boolean;
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  isReplayMode: boolean;
  status: OnboardingStepStatus;
  mushafSnapshot: OfflineDownloadSnapshot;
  tafsirSnapshot: TafsirOfflineSnapshot;
  murottalSnapshot: MurottalOfflineSnapshot;
  isTilawahPlaying: boolean;
  onToggleTilawah: () => void;
  onConfirmHomeScreen: (confirmed?: boolean) => void;
  onSignIn: () => Promise<void> | void;
  onCompleteOnboarding: () => void;
  onExitReplay?: () => void;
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

const DEFAULT_EDITION_BY_LANG: Record<string, OfflineTafsirEditionKey> = {
  id: 'mukhtasar',
  en: 'en_mukhtasar',
  ar: 'ar_mukhtasar',
  ff: 'ff_rwwad',
  fr: 'fr_mukhtasar',
  th: 'th_mukhtasar',
  ms: 'ms_basmeih',
  tl: 'tl_mukhtasar',
  ja: 'ja_mukhtasar',
  zh: 'zh_mukhtasar',
};

const JUZ_30_SURAHS = Array.from({ length: 37 }, (_, i) => 78 + i);
const POPULAR_SURAHS = [1, 18, 36, 55, 56, 67];

export const FullScreenOnboardingPage: React.FC<
  FullScreenOnboardingPageProps
> = ({
  isOpen,
  user,
  authReady,
  authLoading,
  isReplayMode,
  status,
  mushafSnapshot,
  tafsirSnapshot,
  murottalSnapshot,
  isTilawahPlaying,
  onToggleTilawah,
  onConfirmHomeScreen,
  onSignIn,
  onCompleteOnboarding,
  onExitReplay,
}) => {
  const { t, language, languageMeta } = useLanguage();
  const isOnline = useOnlineStatus();
  const guide = useMemo(
    () => getOnboardingGuideContent(language),
    [language]
  );
  const tutorialContent = useMemo(
    () => getHomeScreenTutorialContent(language),
    [language]
  );
  const promoContent = useMemo(
    () => getPromoVideoContent(language),
    [language]
  );
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const [activeBrowser, setActiveBrowser] = useState<TutorialBrowserTab>(
    detectInitialBrowserTab
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [step5Skipped, setStep5Skipped] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);

  const [selectedTafsirEdition, setSelectedTafsirEdition] =
    useState<OfflineTafsirEditionKey>(
      () => DEFAULT_EDITION_BY_LANG[language] ?? 'mukhtasar'
    );
  const [selectedQariId, setSelectedQariId] = useState<string>(DEFAULT_QARI_ID);

  // Sync default Tafsir edition when language changes if current one has 0 downloaded surahs
  useEffect(() => {
    const preferred = DEFAULT_EDITION_BY_LANG[language] ?? 'mukhtasar';
    setSelectedTafsirEdition((prev) => {
      const prevCount = tafsirSnapshot.downloadedByKitab[prev]?.length ?? 0;
      if (prevCount > 0) return prev;
      return preferred;
    });
  }, [language, tafsirSnapshot.downloadedByKitab]);

  // Automatically confirm Step 1 if PWA is already installed
  useEffect(() => {
    if (isInstalled && !status.homeScreenConfirmed) {
      onConfirmHomeScreen(true);
    }
  }, [isInstalled, onConfirmHomeScreen, status.homeScreenConfirmed]);

  // Lock background body scroll while full-screen onboarding is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Track bottom scroll using both scroll event and IntersectionObserver
  const checkScrollBottom = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceToBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceToBottom <= 64) {
      setHasScrolledToBottom(true);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const sentinel = bottomSentinelRef.current;
    const container = scrollContainerRef.current;
    if (!sentinel || !container || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasScrolledToBottom(true);
          }
        }
      },
      {
        root: container,
        threshold: 0.15,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const step1Ready = isInstalled || status.homeScreenConfirmed;
  const step2Ready = status.gmailSignedIn;
  const step3Ready = status.mushafComplete;
  const step4Ready = status.fullTafsirComplete;
  const step5Ready = murottalSnapshot.totalSurahPackages > 0 || step5Skipped;
  const step6Ready = hasScrolledToBottom;

  const mandatoryCompletedCount = [
    step1Ready,
    step2Ready,
    step3Ready,
    step4Ready,
  ].filter(Boolean).length;

  const allMandatoryStepsReady =
    step1Ready && step2Ready && step3Ready && step4Ready;
  const canStartApplication = allMandatoryStepsReady && hasScrolledToBottom;

  const scrollToStep = (stepNumber: number) => {
    const el = document.getElementById(`onboarding-step-${stepNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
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
      window.setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const browserGuide = tutorialContent.browsers[activeBrowser];
  const browserTabs: {
    id: TutorialBrowserTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'safari',
      label: 'Safari',
      Icon: Compass,
    },
    {
      id: 'chrome',
      label: 'Chrome',
      Icon: Globe,
    },
    {
      id: 'firefox',
      label: 'Firefox',
      Icon: Smartphone,
    },
  ];

  // Mushaf progress calculation
  const isMushafDownloading = mushafSnapshot.status === 'downloading';
  const mushafProgressPct =
    mushafSnapshot.totalPages > 0
      ? Math.min(
          100,
          Math.round(
            (mushafSnapshot.downloadedPages / mushafSnapshot.totalPages) * 100
          )
        )
      : 0;
  const remainingMushafPages = Math.max(
    0,
    mushafSnapshot.totalPages - mushafSnapshot.downloadedPages
  );

  // Tafsir progress calculation
  const isTafsirDownloading = tafsirSnapshot.status === 'downloading';
  const tafsirProgressPct =
    tafsirSnapshot.totalTasks > 0
      ? Math.min(
          100,
          Math.round(
            (tafsirSnapshot.completedTasks / tafsirSnapshot.totalTasks) * 100
          )
        )
      : 0;
  const selectedEditionSavedCount =
    tafsirSnapshot.downloadedByKitab[selectedTafsirEdition]?.length ?? 0;
  const selectedEditionMeta =
    OFFLINE_TAFSIR_EDITIONS.find((e) => e.key === selectedTafsirEdition) ??
    OFFLINE_TAFSIR_EDITIONS[0];

  // Murottal progress calculation
  const activeQari = getQariById(selectedQariId);
  const availableQariSurahs = getAvailableSurahsForQari(activeQari);
  const downloadedQariSurahs = new Set(
    murottalSnapshot.downloadedByQari[activeQari.id] ?? []
  );
  const isMurottalDownloading = murottalSnapshot.status === 'downloading';
  const murottalProgressPct =
    murottalSnapshot.totalFiles > 0
      ? Math.min(
          100,
          Math.round(
            (murottalSnapshot.completedFiles / murottalSnapshot.totalFiles) *
              100
          )
        )
      : 0;

  const resolveSurahName = (surahId: number): string => {
    const meta = SURAH_BY_NUM[surahId];
    return getSurahDisplayName(surahId) || meta?.id || `${t.card.surahPrefix} ${surahId}`;
  };

  // 10 Features list for Step 6
  const showcaseFeatures = [
    {
      id: 'mushaf-flip',
      num: '01',
      title: t.showcase.card1Title,
      gifSrc: '/assets/showcase/mushaf-flip.gif',
      icon: BookOpen,
    },
    {
      id: 'uji-hafalan',
      num: '02',
      title: t.showcase.card2Title,
      gifSrc: '/assets/showcase/uji-hafalan.gif?v=2',
      icon: EyeOff,
    },
    {
      id: 'mutasyabihat',
      num: '03',
      title: t.showcase.card9Title,
      gifSrc: '/assets/showcase/mutasyabihat.gif',
      icon: Sparkles,
    },
    {
      id: 'tafsir-kitab',
      num: '04',
      title: t.showcase.card4Title,
      gifSrc: '/assets/showcase/tafsir-kitab.gif',
      icon: BookMarked,
    },
    {
      id: 'cari-ayat',
      num: '05',
      title: t.showcase.card10Title,
      gifSrc: '/assets/showcase/cari-ayat.gif',
      icon: Search,
    },
    {
      id: 'audio-tilawah',
      num: '06',
      title: t.showcase.card3Title,
      gifSrc: '/assets/showcase/audio-tilawah.gif?v=2',
      icon: Headphones,
    },
    {
      id: 'tikrar-mandiri',
      num: '07',
      title: t.showcase.card5Title,
      gifSrc: '/assets/showcase/tikrar-mandiri.gif?v=2',
      icon: Repeat,
    },
    {
      id: 'ceklist-status',
      num: '08',
      title: t.showcase.card6Title,
      gifSrc: '/assets/showcase/ceklist-status.gif?v=2',
      icon: ListChecks,
    },
    {
      id: 'progress-dashboard',
      num: '09',
      title: t.showcase.card7Title,
      gifSrc: '/assets/showcase/progress-dashboard.gif?v=2',
      icon: BarChart3,
    },
    {
      id: 'offline-doa-bahasa',
      num: '10',
      title: t.showcase.card8Title,
      gifSrc: '/assets/showcase/offline-doa-bahasa.gif?v=2',
      icon: Globe,
    },
  ];

  const stepSummaryChips = [
    {
      num: 1,
      shortTitle: guide.chips.step1,
      mandatory: true,
      ready: step1Ready,
    },
    {
      num: 2,
      shortTitle: guide.chips.step2,
      mandatory: true,
      ready: step2Ready,
    },
    {
      num: 3,
      shortTitle: guide.chips.step3,
      mandatory: true,
      ready: step3Ready,
    },
    {
      num: 4,
      shortTitle: guide.chips.step4,
      mandatory: true,
      ready: step4Ready,
    },
    {
      num: 5,
      shortTitle: guide.chips.step5,
      mandatory: false,
      ready: step5Ready,
    },
    {
      num: 6,
      shortTitle: guide.chips.step6,
      mandatory: true,
      ready: step6Ready && allMandatoryStepsReady,
    },
  ];

  const directionalArrow = languageMeta.dir === 'rtl' ? '←' : '→';

  return createPortal(
    <div
      ref={scrollContainerRef}
      onScroll={checkScrollBottom}
      role="dialog"
      aria-modal="true"
      aria-label={guide.dialogAria}
      dir={languageMeta.dir}
      lang={language}
      data-no-splash-dismiss="true"
      className="fixed inset-0 z-[85] h-dvh w-screen overflow-y-auto overflow-x-hidden bg-[#F4EDE1] text-[#241C15] selection:bg-[#4A0E17] selection:text-[#FAF6EB]"
    >
      {/* Opaque Sticky Top Bar with 6-Step Quick Navigation & Readiness Counter */}
      <header className="sticky top-0 z-30 border-b border-[#C8B79E] bg-[#FAF6EB] pt-safe shadow-sm">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="aspect-square h-8 w-8 shrink-0 rounded-full overflow-hidden border border-[#C8B79E] shadow-2xs">
                <img
                  src="/assets/aistudio/logo-hafalanku-centered.png"
                  alt={t.brandName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm sm:text-base font-bold text-[#4A0E17]">
                  {guide.headerTitle}
                </h1>
                <p className="text-[11px] font-semibold text-[#6A5A5F] tabular-nums">
                  {guide.mandatoryProgress(mandatoryCompletedCount, 4)}
                  {' · '}
                  {hasScrolledToBottom
                    ? guide.scrolledDoneShort
                    : guide.scrolledRequiredShort}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <LanguageSelector variant="compact" />
              {isReplayMode && onExitReplay && (
                <button
                  type="button"
                  onClick={onExitReplay}
                  title={t.onboarding.exitReplayBtn}
                  aria-label={t.onboarding.exitReplayBtn}
                  className="btn-liquid-motion inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C8B79E] bg-[#F3ECE0] px-3 py-1.5 text-xs font-bold text-[#4A0E17] hover:bg-[#EAE0D0] cursor-pointer"
                >
                  <X className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">
                    {t.onboarding.exitReplayBtn}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 6-Step Quick Jump Bar */}
          <nav
            aria-label={guide.navAria}
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1"
          >
            {stepSummaryChips.map((chip) => (
              <button
                key={chip.num}
                type="button"
                onClick={() => scrollToStep(chip.num)}
                className={`btn-liquid-motion inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  chip.ready
                    ? 'border-[#1E5E33]/40 bg-[#1E5E33]/12 text-[#1E5E33]'
                    : chip.mandatory
                      ? 'border-[#8B1E24]/35 bg-[#8B1E24]/10 text-[#8B1E24]'
                      : 'border-[#C8B79E] bg-[#F3ECE0] text-[#5B4628]'
                }`}
              >
                {chip.ready ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E5E33]" />
                ) : chip.mandatory ? (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#8B1E24]" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-[#8C6D33]" />
                )}
                <span>{chip.shortTitle}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Single-Page 6-Step Content */}
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-5 sm:py-6 space-y-5 pb-20">
        {/* ===================================================================
         * STEP 1 — HOME SCREEN (REQUIRED)
         * =================================================================== */}
        <section
          id="onboarding-step-1"
          aria-labelledby="step-1-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-3.5 transition-colors ${
            step1Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] tabular-nums">
                1
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  {guide.requiredBadge}
                </span>
                <h2
                  id="step-1-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step1.title}
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 ${
                step1Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step1Ready ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{guide.statusReady}</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{guide.statusPending}</span>
                </>
              )}
            </span>
          </div>

          {/* Auto-Install Button if supported by browser */}
          {isInstalled ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-3.5 py-2.5 text-xs font-bold text-[#1E5E33]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{tutorialContent.alreadyInstalledTag}</span>
            </div>
          ) : (
            isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  await install();
                  onConfirmHomeScreen(true);
                }}
                className="btn-liquid-motion flex w-full min-h-[42px] items-center justify-center gap-2 rounded-2xl bg-[#1E5E33] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#174927] cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{tutorialContent.autoInstallBtn}</span>
              </button>
            )
          )}

          {/* Browser Selector Tabs: Safari | Chrome | Firefox */}
          <div
            role="tablist"
            aria-label={guide.step1.browserTabsAria}
            className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D8CBB8] bg-[#EDE3D2] p-1"
          >
            {browserTabs.map(({ id, label, Icon }) => {
              const isActive = activeBrowser === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveBrowser(id)}
                  className={`btn-liquid-motion flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#4A0E17] text-[#FAF6EB] shadow-xs'
                      : 'text-[#4A0E17]/85 hover:bg-[#FAF6EB]/70'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-[#E3C992]' : 'text-[#8C6D33]'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Browser Step-by-Step Instructions (concise) */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-3.5 space-y-2.5">
            <span className="inline-block text-[11px] font-bold text-[#1E5E33]">
              {browserGuide.platformBadge}
            </span>

            <ol className="space-y-2 text-xs text-[#241C15]">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#4A0E17] text-[11px] font-bold text-[#E3C992] tabular-nums">
                  1
                </span>
                <div className="leading-snug flex-1">
                  {activeBrowser === 'safari' ? (
                    <Share className="inline h-3.5 w-3.5 text-[#8C6D33] me-1 -mt-0.5" />
                  ) : (
                    <MoreVertical className="inline h-3.5 w-3.5 text-[#8C6D33] me-1 -mt-0.5" />
                  )}
                  <span>{browserGuide.step1}</span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#4A0E17] text-[11px] font-bold text-[#E3C992] tabular-nums">
                  2
                </span>
                <div className="leading-snug flex-1">
                  <PlusSquare className="inline h-3.5 w-3.5 text-[#8C6D33] me-1 -mt-0.5" />
                  <span>{browserGuide.step2}</span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#4A0E17] text-[11px] font-bold text-[#E3C992] tabular-nums">
                  3
                </span>
                <div className="leading-snug flex-1">
                  <CheckCircle2 className="inline h-3.5 w-3.5 text-[#1E5E33] me-1 -mt-0.5" />
                  <span>{browserGuide.step3}</span>
                </div>
              </li>
            </ol>
          </div>

          {/* Action Row: Copy Link + Confirm Step 1 */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="btn-liquid-motion inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#C8B79E] bg-white px-3.5 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D8] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-[#1E5E33]" />
                  <span className="text-[#1E5E33]">
                    {tutorialContent.linkCopiedBtn}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0 text-[#8C6D33]" />
                  <span>{tutorialContent.copyLinkBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onConfirmHomeScreen(true);
                scrollToStep(2);
              }}
              className={`btn-liquid-motion flex-1 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                step1Ready
                  ? 'bg-[#1E5E33] text-white hover:bg-[#174927]'
                  : 'bg-[#4A0E17] text-[#FAF6EB] hover:bg-[#3A0B12]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {step1Ready ? guide.step1.confirmedBtn : guide.step1.confirmBtn}
              </span>
            </button>
          </div>
        </section>

        {/* ===================================================================
         * STEP 2 — GOOGLE SIGN IN (REQUIRED)
         * =================================================================== */}
        <section
          id="onboarding-step-2"
          aria-labelledby="step-2-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-3.5 transition-colors ${
            step2Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] tabular-nums">
                2
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  {guide.requiredBadge}
                </span>
                <h2
                  id="step-2-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step2.title}
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 ${
                step2Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step2Ready ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{guide.statusReady}</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{guide.statusPending}</span>
                </>
              )}
            </span>
          </div>

          {authReady && user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#1E5E33]/35 bg-white p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? user.email ?? t.auth.profileAlt}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 rounded-full object-cover border border-[#1E5E33]/40"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E5E33] text-sm font-bold text-white">
                    {(
                      user.displayName?.[0] ??
                      user.email?.[0] ??
                      'H'
                    ).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#241C15]">
                    {user.displayName ?? user.email}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[#1E5E33]">
                    <Cloud className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.edgeMenu.cloudSynced}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToStep(3)}
                className="btn-liquid-motion inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#1E5E33] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#174927] cursor-pointer shrink-0"
              >
                <span>{guide.step2.nextBtn}</span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authLoading || !isOnline}
              onClick={async () => {
                await onSignIn();
              }}
              className="btn-liquid-motion flex w-full min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>
                {authLoading ? t.auth.loading : t.auth.signInGoogle}
              </span>
            </button>
          )}
        </section>

        {/* ===================================================================
         * STEP 3 — OFFLINE MUSHAF 604 PAGES (REQUIRED)
         * =================================================================== */}
        <section
          id="onboarding-step-3"
          aria-labelledby="step-3-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-3.5 transition-colors ${
            step3Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] tabular-nums">
                3
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  {guide.requiredBadge}
                </span>
                <h2
                  id="step-3-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step3.title}
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 tabular-nums ${
                step3Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step3Ready ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {mushafSnapshot.downloadedPages}/{mushafSnapshot.totalPages}
              </span>
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    step3Ready
                      ? 'bg-[#1E5E33] text-white'
                      : isMushafDownloading
                        ? 'bg-[#4A0E17] text-[#FAF6EB]'
                        : 'bg-[#EAE0D0] text-[#4A0E17]'
                  }`}
                >
                  {step3Ready ? (
                    <CheckCircle2 className="h-4.5 w-4.5" />
                  ) : isMushafDownloading ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <HardDrive className="h-4.5 w-4.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#241C15] tabular-nums">
                    {t.edgeMenu.mushafOfflineCount(
                      mushafSnapshot.downloadedPages,
                      mushafSnapshot.totalPages
                    )}
                  </p>
                  <p className="text-[11px] text-[#6A5A5F] tabular-nums">
                    {formatStorageSize(mushafSnapshot.totalBytes)} ({mushafProgressPct}%)
                  </p>
                </div>
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  step3Ready ? 'bg-[#1E5E33]' : 'bg-[#4A0E17]'
                }`}
                style={{ width: `${mushafProgressPct}%` }}
              />
            </div>

            {mushafSnapshot.errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/10 px-3 py-2 text-xs font-semibold text-[#8B1E24]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{mushafSnapshot.errorMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {isMushafDownloading ? (
                <button
                  type="button"
                  onClick={() => mushafOfflineManager.pauseDownload()}
                  className="btn-liquid-motion inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#4A0E17] bg-[#FAF6EB] px-4 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] cursor-pointer"
                >
                  <Pause className="h-4 w-4 shrink-0" />
                  <span>{t.edgeMenu.pauseDownloadBtn}</span>
                </button>
              ) : step3Ready ? (
                <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-3.5 py-2 text-xs font-bold text-[#1E5E33]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{guide.step3.completeBanner}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToStep(4)}
                    className="underline hover:no-underline cursor-pointer shrink-0"
                  >
                    {guide.step3.nextBtn} {directionalArrow}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!isOnline}
                  onClick={() => void mushafOfflineManager.startDownloadAll()}
                  className="btn-liquid-motion flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#4A0E17] px-4 py-2 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {mushafSnapshot.downloadedPages > 0
                      ? t.edgeMenu.resumeDownloadBtn(remainingMushafPages)
                      : t.edgeMenu.downloadAllBtn(mushafSnapshot.totalPages)}
                  </span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ===================================================================
         * STEP 4 — 1 COMPLETE TAFSIR 114 SURAHS (REQUIRED)
         * =================================================================== */}
        <section
          id="onboarding-step-4"
          aria-labelledby="step-4-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-3.5 transition-colors ${
            step4Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] tabular-nums">
                4
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  {guide.step4.badge}
                </span>
                <h2
                  id="step-4-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step4.title}
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 tabular-nums ${
                step4Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step4Ready ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {guide.step4.readyBadge(
                      status.completeTafsirEditions.length
                    )}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{status.maxTafsirSurahCount}/114</span>
                </>
              )}
            </span>
          </div>

          {step4Ready ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-3.5 py-2.5 text-xs font-bold text-[#1E5E33]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {guide.step4.completeBanner(
                    status.completeTafsirEditions.length
                  )}
                </span>
              </span>
              <button
                type="button"
                onClick={() => scrollToStep(5)}
                className="underline hover:no-underline cursor-pointer shrink-0"
              >
                {guide.step4.nextBtn} {directionalArrow}
              </button>
            </div>
          ) : (
            status.maxTafsirSurahCount > 0 && (
              <p className="text-xs font-semibold text-[#8B1E24]">
                {guide.step4.partialHint(status.maxTafsirSurahCount)}
              </p>
            )
          )}

          {/* Kitab Selector + One-Click Full 114 Surahs Download */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-3.5 space-y-3">
            <select
              id="onboarding-tafsir-edition-select"
              aria-label={guide.step4.title}
              value={selectedTafsirEdition}
              onChange={(e) =>
                setSelectedTafsirEdition(
                  e.target.value as OfflineTafsirEditionKey
                )
              }
              className="w-full min-h-[40px] rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs sm:text-sm font-bold text-[#241C15] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
            >
              {OFFLINE_TAFSIR_EDITIONS.map((edition) => {
                const savedCount =
                  tafsirSnapshot.downloadedByKitab[edition.key]?.length ?? 0;
                const isComplete = savedCount >= 114;
                return (
                  <option key={edition.key} value={edition.key}>
                    {edition.shortTitle} · {edition.langLabel}
                    {guide.step4.optionSuffix(savedCount, isComplete)}
                  </option>
                );
              })}
            </select>

            {isTafsirDownloading && (
              <div className="rounded-xl border border-[#4A0E17]/25 bg-[#FAF6EB] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4A0E17]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span className="truncate">
                      {guide.step4.downloadingLabel(
                        selectedEditionMeta.shortTitle,
                        tafsirSnapshot.activeSurahId
                          ? resolveSurahName(tafsirSnapshot.activeSurahId)
                          : '...'
                      )}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    {tafsirProgressPct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3D8C5]">
                  <div
                    className="h-full rounded-full bg-[#1E5E33] transition-all duration-300"
                    style={{ width: `${tafsirProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#6A5A5F] tabular-nums">
                  <span>
                    {t.offlineMedia.itemProgressCount(
                      tafsirSnapshot.completedTasks,
                      tafsirSnapshot.totalTasks
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => tafsirOfflineManager.pauseDownload()}
                    className="inline-flex items-center gap-1 font-bold text-[#4A0E17] hover:underline cursor-pointer"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>{t.offlineMedia.pauseBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {tafsirSnapshot.errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/10 px-3 py-2 text-xs font-semibold text-[#8B1E24]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{tafsirSnapshot.errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              disabled={
                !isOnline ||
                isTafsirDownloading ||
                selectedEditionSavedCount >= 114
              }
              onClick={() =>
                void tafsirOfflineManager.downloadFullEditions([
                  selectedTafsirEdition,
                ])
              }
              className="btn-liquid-motion flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#4A0E17] px-4 py-2 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 cursor-pointer"
            >
              {selectedEditionSavedCount >= 114 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86EFAC]" />
                  <span>
                    {guide.step4.kitabCompleteBtn(
                      selectedEditionMeta.shortTitle
                    )}
                  </span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {selectedEditionSavedCount > 0
                      ? guide.step4.resumeBtn(selectedEditionSavedCount)
                      : guide.step4.downloadBtn(selectedEditionMeta.shortTitle)}
                  </span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* ===================================================================
         * STEP 5 — OFFLINE MUROTTAL AUDIO (OPTIONAL)
         * =================================================================== */}
        <section
          id="onboarding-step-5"
          aria-labelledby="step-5-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-3.5 transition-colors ${
            step5Ready ? 'border-[#1E5E33]/45' : 'border-[#C8B79E]'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8C6D33] text-sm font-bold text-white tabular-nums">
                5
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md border border-[#C8B79E] bg-[#EDE3D2] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B4628]">
                  {guide.optionalBadge}
                </span>
                <h2
                  id="step-5-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step5.title}
                </h2>
              </div>
            </div>

            {(murottalSnapshot.totalSurahPackages > 0 || step5Skipped) && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 ${
                  murottalSnapshot.totalSurahPackages > 0
                    ? 'bg-[#1E5E33] text-white'
                    : 'bg-[#1E5E33]/15 text-[#1E5E33] border border-[#1E5E33]/30'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {murottalSnapshot.totalSurahPackages > 0
                    ? guide.step5.doneBadge(murottalSnapshot.totalSurahPackages)
                    : guide.step5.skippedBadge}
                </span>
              </span>
            )}
          </div>

          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#241C15] tabular-nums">
                {murottalSnapshot.totalSurahPackages}{' '}
                {t.offlineMedia.murottalSavedPackages}
              </span>
              <span className="text-[#6A5A5F] tabular-nums">
                {t.offlineMedia.audioSizeLabel(
                  formatStorageSize(murottalSnapshot.totalBytes)
                )}
              </span>
            </div>

            <select
              value={selectedQariId}
              aria-label={t.offlineMedia.qariSelectAria}
              onChange={(e) => setSelectedQariId(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs sm:text-sm font-bold text-[#241C15] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
            >
              <optgroup label={t.audioPlayer.legendaryGroup}>
                {LEGENDARY_QARIS.map((q) => {
                  const savedCount =
                    murottalSnapshot.downloadedByQari[q.id]?.length ?? 0;
                  const maxCount = getAvailableSurahsForQari(q).length;
                  return (
                    <option key={q.id} value={q.id}>
                      {q.name} ({savedCount}/{maxCount})
                    </option>
                  );
                })}
              </optgroup>
              <optgroup label={t.audioPlayer.contemporaryGroup}>
                {CONTEMPORARY_QARIS.map((q) => {
                  const savedCount =
                    murottalSnapshot.downloadedByQari[q.id]?.length ?? 0;
                  const maxCount = getAvailableSurahsForQari(q).length;
                  return (
                    <option key={q.id} value={q.id}>
                      {q.name} ({savedCount}/{maxCount})
                    </option>
                  );
                })}
              </optgroup>
            </select>

            {isMurottalDownloading && (
              <div className="rounded-xl border border-[#4A0E17]/20 bg-[#FAF6EB] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4A0E17]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span className="truncate">
                      {t.offlineMedia.downloadingTitle(
                        murottalSnapshot.activeSurahId
                          ? resolveSurahName(murottalSnapshot.activeSurahId)
                          : '...'
                      )}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    {murottalProgressPct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3D8C5]">
                  <div
                    className="h-full rounded-full bg-[#4A0E17] transition-all duration-300"
                    style={{ width: `${murottalProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#6A5A5F] tabular-nums">
                  <span>
                    {t.offlineMedia.surahProgressCount(
                      murottalSnapshot.completedSurahs,
                      murottalSnapshot.totalSurahs
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => murottalOfflineManager.pauseDownload()}
                    className="inline-flex items-center gap-1 font-bold text-[#4A0E17] hover:underline cursor-pointer"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>{t.offlineMedia.pauseBtn}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={!isOnline || isMurottalDownloading}
                onClick={() =>
                  void murottalOfflineManager.downloadSurahs(
                    activeQari.id,
                    JUZ_30_SURAHS
                  )
                }
                className="btn-liquid-motion inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>{t.offlineMedia.juz30Tag}</span>
              </button>

              <button
                type="button"
                disabled={!isOnline || isMurottalDownloading}
                onClick={() =>
                  void murottalOfflineManager.downloadSurahs(
                    activeQari.id,
                    POPULAR_SURAHS
                  )
                }
                className="btn-liquid-motion inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>{t.offlineMedia.selectedSurahsTag}</span>
              </button>

              <button
                type="button"
                disabled={
                  !isOnline ||
                  isMurottalDownloading ||
                  downloadedQariSurahs.size >= availableQariSurahs.length
                }
                onClick={() =>
                  void murottalOfflineManager.downloadAllForQari(activeQari.id)
                }
                className="btn-liquid-motion inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#4A0E17] px-3 py-2 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {downloadedQariSurahs.size >= availableQariSurahs.length
                    ? t.offlineMedia.allQariSurahsSaved(
                        availableQariSurahs.length
                      )
                    : t.offlineMedia.downloadAllRemaining(
                        availableQariSurahs.length - downloadedQariSurahs.size
                      )}
                </span>
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStep5Skipped(true);
                scrollToStep(6);
              }}
              className="btn-liquid-motion inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#4A0E17]/25 bg-white px-4 py-1.5 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D8] cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5 shrink-0" />
              <span>{guide.step5.skipBtn}</span>
            </button>
          </div>
        </section>

        {/* ===================================================================
         * STEP 6 — FEATURE OVERVIEW & START APP
         * =================================================================== */}
        <section
          id="onboarding-step-6"
          aria-labelledby="step-6-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-4 sm:p-5 shadow-sm space-y-5 transition-colors ${
            canStartApplication
              ? 'border-[#1E5E33]/50'
              : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b border-[#DFD3C0] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] tabular-nums">
                6
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  {guide.step6.badge}
                </span>
                <h2
                  id="step-6-heading"
                  className="mt-0.5 text-sm sm:text-base font-bold text-[#241C15]"
                >
                  {guide.step6.title}
                </h2>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 ${
                hasScrolledToBottom
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {hasScrolledToBottom ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{guide.scrolledDoneShort}</span>
                </>
              ) : (
                <>
                  <ArrowDown className="h-3.5 w-3.5 shrink-0 animate-bounce" />
                  <span>{guide.scrolledRequiredShort}</span>
                </>
              )}
            </span>
          </div>

          {/* 10 Features Grid (Visual-first, concise) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {showcaseFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.id}
                  className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[#D8CBB8] bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#4A0E17] text-[11px] font-bold text-[#E3C992] tabular-nums">
                      {feature.num}
                    </span>
                    <Icon className="h-4 w-4 text-[#8C6D33] shrink-0" />
                    <h3 className="text-xs sm:text-sm font-bold text-[#241C15]">
                      {feature.title}
                    </h3>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-[#E3D8C5] bg-[#F4EDE1] p-2 flex justify-center">
                    <img
                      src={feature.gifSrc}
                      alt={feature.title}
                      loading="lazy"
                      decoding="async"
                      className="max-h-56 w-auto rounded-lg object-contain"
                    />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Official Promo Video (compact) */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 flex flex-col items-center gap-3">
            <h3 className="text-sm sm:text-base font-bold text-[#241C15] text-center">
              {promoContent.ui.sectionTitle}
            </h3>
            <PromoVideoPlayer
              onWillPlay={() => {
                if (isTilawahPlaying) {
                  onToggleTilawah();
                }
              }}
              className="w-[210px] sm:w-[230px]"
            />
          </div>

          {/* Final Readiness Checklist & Start Button */}
          <div
            ref={bottomSentinelRef}
            className="rounded-3xl border-2 border-[#4A0E17] bg-[#FFFDF9] p-4 sm:p-5 shadow-md space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#4A0E17]">
                {guide.checklist.title}
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  canStartApplication
                    ? 'bg-[#1E5E33] text-white'
                    : 'bg-[#8B1E24]/12 text-[#8B1E24] border border-[#8B1E24]/30'
                }`}
              >
                {canStartApplication
                  ? guide.checklist.allReady
                  : guide.checklist.pending}
              </span>
            </div>

            <ul className="divide-y divide-[#EAE0D0] rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB] overflow-hidden text-xs">
              {[
                {
                  stepNum: 1,
                  label: guide.checklist.req1Label,
                  ready: step1Ready,
                  detail: step1Ready ? guide.statusReady : guide.statusPending,
                },
                {
                  stepNum: 2,
                  label: guide.checklist.req2Label,
                  ready: step2Ready,
                  detail: step2Ready
                    ? guide.checklist.req2Done(
                        user?.email ??
                          user?.displayName ??
                          guide.checklist.req2DefaultAccount
                      )
                    : guide.statusPending,
                },
                {
                  stepNum: 3,
                  label: guide.checklist.req3Label,
                  ready: step3Ready,
                  detail: `${mushafSnapshot.downloadedPages}/${mushafSnapshot.totalPages}`,
                },
                {
                  stepNum: 4,
                  label: guide.checklist.req4Label,
                  ready: step4Ready,
                  detail: step4Ready
                    ? guide.checklist.req4Done(
                        status.completeTafsirEditions.length
                      )
                    : `${status.maxTafsirSurahCount}/114`,
                },
                {
                  stepNum: 6,
                  label: guide.checklist.req6Label,
                  ready: hasScrolledToBottom,
                  detail: hasScrolledToBottom
                    ? guide.statusReady
                    : guide.statusPending,
                },
              ].map((req) => (
                <li
                  key={req.stepNum}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {req.ready ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E5E33]" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#8B1E24]" />
                    )}
                    <span
                      className={`truncate font-bold ${
                        req.ready ? 'text-[#241C15]' : 'text-[#8B1E24]'
                      }`}
                    >
                      {req.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`max-w-[130px] truncate rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        req.ready
                          ? 'bg-[#1E5E33]/12 text-[#1E5E33]'
                          : 'bg-[#8B1E24]/12 text-[#8B1E24]'
                      }`}
                    >
                      {req.detail}
                    </span>
                    {!req.ready && req.stepNum !== 6 && (
                      <button
                        type="button"
                        onClick={() => scrollToStep(req.stepNum)}
                        className="btn-liquid-motion rounded-lg bg-[#4A0E17] px-2 py-1 text-[11px] font-bold text-[#FAF6EB] hover:bg-[#3A0B12] cursor-pointer"
                      >
                        {guide.checklist.openStepBtn}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={!canStartApplication}
              onClick={onCompleteOnboarding}
              className={`btn-liquid-motion flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-md ${
                canStartApplication
                  ? 'bg-[#1E5E33] text-white hover:bg-[#174927] cursor-pointer'
                  : 'bg-[#C8B79E] text-[#5A4A4F] opacity-75 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>
                {canStartApplication
                  ? guide.checklist.startReadyBtn
                  : guide.checklist.startDisabledBtn}
              </span>
            </button>
          </div>
        </section>
      </main>

    </div>,
    document.body
  );
};
