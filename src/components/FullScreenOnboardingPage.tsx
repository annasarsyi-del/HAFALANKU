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
  Crown,
  Download,
  ExternalLink,
  EyeOff,
  Film,
  Globe,
  HardDrive,
  Headphones,
  KeyRound,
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
  User as UserIcon,
  Volume2,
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
import { getProPaymentUrl, useProAccess } from '../lib/proAccess';
import { LanguageSelector } from './LanguageSelector';
import { PromoVideoPlayer } from './PromoVideoPlayer';
import { ProUpgradeModal } from './ProUpgradeModal';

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

const MUTASYABIHAT_ARABIC_SOURCE =
  'الجدول الذهبي - مركز تفسير للدراسات القرآنية';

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
  const { t, language } = useLanguage();
  const isOnline = useOnlineStatus();
  const tutorialContent = useMemo(
    () => getHomeScreenTutorialContent(language),
    [language]
  );
  const promoContent = useMemo(
    () => getPromoVideoContent(language),
    [language]
  );
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const {
    isPro,
    isException,
    hasActivatedCode,
    isTrialActive,
    daysRemaining,
    countdown,
    isActivating,
    activateWithCode,
    canAccessFeature,
  } = useProAccess(user?.email);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const [activeBrowser, setActiveBrowser] = useState<TutorialBrowserTab>(
    detectInitialBrowserTab
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [step3Skipped, setStep3Skipped] = useState(false);
  const [step6Skipped, setStep6Skipped] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);

  const [selectedTafsirEdition, setSelectedTafsirEdition] =
    useState<OfflineTafsirEditionKey>(
      () => DEFAULT_EDITION_BY_LANG[language] ?? 'mukhtasar'
    );
  const [selectedQariId, setSelectedQariId] = useState<string>(DEFAULT_QARI_ID);

  const [showProModal, setShowProModal] = useState(false);
  const [proModalContext, setProModalContext] = useState<string | undefined>(
    undefined
  );
  const [proCodeInput, setProCodeInput] = useState('');
  const [proCodeFeedback, setProCodeFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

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
  const step3Ready = isException || hasActivatedCode || step3Skipped;
  const step4Ready = status.mushafComplete;
  const step5Ready = status.fullTafsirComplete;
  const step6Ready = murottalSnapshot.totalSurahPackages > 0 || step6Skipped;
  const step7Ready = hasScrolledToBottom;

  const mandatoryCompletedCount = [
    step1Ready,
    step2Ready,
    step4Ready,
    step5Ready,
  ].filter(Boolean).length;

  const allMandatoryStepsReady =
    step1Ready && step2Ready && step4Ready && step5Ready;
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

  const handleActivateProCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proCodeInput.trim() || isActivating) return;
    setProCodeFeedback(null);
    const result = await activateWithCode(proCodeInput);
    if (result.ok) {
      setProCodeFeedback({ type: 'success', text: t.proModal.successMsg });
      setProCodeInput('');
    } else if (result.reason === 'already_used') {
      setProCodeFeedback({ type: 'error', text: t.proModal.alreadyUsedMsg });
    } else if (result.reason === 'network_error') {
      setProCodeFeedback({ type: 'error', text: t.proModal.networkErrorMsg });
    } else {
      setProCodeFeedback({ type: 'error', text: t.proModal.errorMsg });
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
      label: tutorialContent.browsers.safari.tabLabel,
      Icon: Compass,
    },
    {
      id: 'chrome',
      label: tutorialContent.browsers.chrome.tabLabel,
      Icon: Globe,
    },
    {
      id: 'firefox',
      label: tutorialContent.browsers.firefox.tabLabel,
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

  // 10 Features list for Step 7
  const showcaseFeatures = [
    {
      id: 'mushaf-flip',
      num: '01',
      title: t.showcase.card1Title,
      desc: t.showcase.card1Desc,
      gifSrc: '/assets/showcase/mushaf-flip.gif',
      icon: BookOpen,
    },
    {
      id: 'uji-hafalan',
      num: '02',
      title: t.showcase.card2Title,
      desc: t.showcase.card2Desc,
      gifSrc: '/assets/showcase/uji-hafalan.gif',
      icon: EyeOff,
    },
    {
      id: 'mutasyabihat',
      num: '03',
      title: t.showcase.card9Title,
      desc: t.showcase.card9Desc,
      gifSrc: '/assets/showcase/mutasyabihat.gif',
      icon: Sparkles,
      arabicCitation: MUTASYABIHAT_ARABIC_SOURCE,
    },
    {
      id: 'tafsir-kitab',
      num: '04',
      title: t.showcase.card4Title,
      desc: t.showcase.card4Desc,
      gifSrc: '/assets/showcase/tafsir-kitab.gif',
      icon: BookMarked,
    },
    {
      id: 'cari-ayat',
      num: '05',
      title: t.showcase.card10Title,
      desc: t.showcase.card10Desc,
      gifSrc: '/assets/showcase/cari-ayat.gif',
      icon: Search,
    },
    {
      id: 'audio-tilawah',
      num: '06',
      title: t.showcase.card3Title,
      desc: t.showcase.card3Desc,
      gifSrc: '/assets/showcase/audio-tilawah.gif',
      icon: Headphones,
    },
    {
      id: 'tikrar-mandiri',
      num: '07',
      title: t.showcase.card5Title,
      desc: t.showcase.card5Desc,
      gifSrc: '/assets/showcase/tikrar-mandiri.gif',
      icon: Repeat,
    },
    {
      id: 'ceklist-status',
      num: '08',
      title: t.showcase.card6Title,
      desc: t.showcase.card6Desc,
      gifSrc: '/assets/showcase/ceklist-status.gif',
      icon: ListChecks,
    },
    {
      id: 'progress-dashboard',
      num: '09',
      title: t.showcase.card7Title,
      desc: t.showcase.card7Desc,
      gifSrc: '/assets/showcase/progress-dashboard.gif',
      icon: BarChart3,
    },
    {
      id: 'offline-doa-bahasa',
      num: '10',
      title: t.showcase.card8Title,
      desc: t.showcase.card8Desc,
      gifSrc: '/assets/showcase/offline-doa-bahasa.gif',
      icon: Globe,
    },
  ];

  const stepSummaryChips = [
    {
      num: 1,
      shortTitle: '1. Layar Utama',
      mandatory: true,
      ready: step1Ready,
    },
    {
      num: 2,
      shortTitle: '2. Akun Gmail',
      mandatory: true,
      ready: step2Ready,
    },
    {
      num: 3,
      shortTitle: '3. Paket Pro',
      mandatory: false,
      ready: step3Ready,
    },
    {
      num: 4,
      shortTitle: '4. Mushaf Offline',
      mandatory: true,
      ready: step4Ready,
    },
    {
      num: 5,
      shortTitle: '5. 1 Tafsir Lengkap',
      mandatory: true,
      ready: step5Ready,
    },
    {
      num: 6,
      shortTitle: '6. Audio Murottal',
      mandatory: false,
      ready: step6Ready,
    },
    {
      num: 7,
      shortTitle: '7. Panduan & Mulai',
      mandatory: true,
      ready: step7Ready && allMandatoryStepsReady,
    },
  ];

  return createPortal(
    <div
      ref={scrollContainerRef}
      onScroll={checkScrollBottom}
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Persiapan Awal Aplikasi Hafalanku (7 Langkah)"
      data-no-splash-dismiss="true"
      className="fixed inset-0 z-[85] h-dvh w-screen overflow-y-auto overflow-x-hidden bg-[#F4EDE1] text-[#241C15] selection:bg-[#4A0E17] selection:text-[#FAF6EB]"
    >
      {/* Opaque Sticky Top Bar with 7-Step Quick Navigation & Readiness Counter */}
      <header className="sticky top-0 z-30 border-b border-[#C8B79E] bg-[#FAF6EB] pt-safe shadow-sm">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="aspect-square h-9 w-9 shrink-0 rounded-full overflow-hidden border border-[#C8B79E] shadow-2xs">
                <img
                  src="/assets/aistudio/logo-hafalanku-centered.png"
                  alt={t.brandName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm sm:text-base font-bold text-[#4A0E17]">
                  Panduan Persiapan Aplikasi · 7 Langkah
                </h1>
                <p className="text-[11px] font-semibold text-[#6A5A5F] tabular-nums">
                  Syarat Wajib Terpenuhi: {mandatoryCompletedCount} / 4 Langkah
                  {' · '}
                  {hasScrolledToBottom
                    ? 'Sudah Scroll Sampai Bawah'
                    : 'Wajib Scroll Sampai Bawah'}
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
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C8B79E] bg-[#F3ECE0] px-3 py-1.5 text-xs font-bold text-[#4A0E17] hover:bg-[#EAE0D0] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">
                    {t.onboarding.exitReplayBtn}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 7-Step Quick Jump Bar */}
          <nav
            aria-label="Daftar 7 Langkah Onboarding"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {stepSummaryChips.map((chip) => (
              <button
                key={chip.num}
                type="button"
                onClick={() => scrollToStep(chip.num)}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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

      {/* Main Single-Page 7-Step Content */}
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-20">
        {/* ===================================================================
         * LANGKAH 1 — TAMBAHKAN APLIKASI KE LAYAR UTAMA (WAJIB)
         * =================================================================== */}
        <section
          id="onboarding-step-1"
          aria-labelledby="step-1-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step1Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] shadow-2xs tabular-nums">
                1
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                    Langkah 1 · Wajib
                  </span>
                </div>
                <h2
                  id="step-1-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Tambahkan Aplikasi ke Layar Utama (Home Screen)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Pilih browser perangkat Anda (Safari, Google Chrome, atau
                  Mozilla Firefox) dan pasang aplikasi ke layar utama agar
                  tampil penuh layar seperti aplikasi native.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                step1Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step1Ready ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Selesai / Siap</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Belum Memenuhi Syarat</span>
                </>
              )}
            </span>
          </div>

          {/* Auto-Install Button if supported by browser */}
          {isInstalled ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#1E5E33]">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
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
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#1E5E33] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#174927] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{tutorialContent.autoInstallBtn}</span>
              </button>
            )
          )}

          {/* Browser Selector Tabs: Safari | Google Chrome | Mozilla Firefox */}
          <div
            role="tablist"
            aria-label="Pilih Browser Perangkat"
            className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D8CBB8] bg-[#EDE3D2] p-1.5"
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
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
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
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Browser Step-by-Step Instructions */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E5E33]">
                {browserGuide.platformBadge}
              </span>
              <span className="text-xs font-semibold text-[#4A0E17]">
                {browserGuide.subtitle}
              </span>
            </div>

            <ol className="space-y-2.5 text-xs sm:text-sm text-[#241C15]">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                  1
                </span>
                <div className="leading-relaxed flex-1">
                  {activeBrowser === 'safari' ? (
                    <Share className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                  ) : (
                    <MoreVertical className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                  )}
                  <span>{browserGuide.step1}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                  2
                </span>
                <div className="leading-relaxed flex-1">
                  <PlusSquare className="inline h-4 w-4 text-[#8C6D33] me-1.5 -mt-0.5" />
                  <span>{browserGuide.step2}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                  3
                </span>
                <div className="leading-relaxed flex-1">
                  <CheckCircle2 className="inline h-4 w-4 text-[#1E5E33] me-1.5 -mt-0.5" />
                  <span>{browserGuide.step3}</span>
                </div>
              </li>
            </ol>

            <p className="border-t border-[#E3D8C5] pt-2 text-[11px] font-medium text-[#5A4A4F]">
              {browserGuide.tip}
            </p>
          </div>

          {/* Action Row: Copy Link + Confirm Step 1 */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#C8B79E] bg-white px-4 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D8] transition-colors cursor-pointer"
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
              className={`flex-1 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                step1Ready
                  ? 'bg-[#1E5E33] text-white hover:bg-[#174927]'
                  : 'bg-[#4A0E17] text-[#FAF6EB] hover:bg-[#3A0B12]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {step1Ready
                  ? 'Terkonfirmasi: Sudah Ditambahkan ke Layar Utama (Lanjut Langkah 2)'
                  : 'Konfirmasi: Saya Sudah Menambahkan ke Layar Utama'}
              </span>
            </button>
          </div>
        </section>

        {/* ===================================================================
         * LANGKAH 2 — MASUK AKUN GMAIL TERLEBIH DAHULU (WAJIB)
         * =================================================================== */}
        <section
          id="onboarding-step-2"
          aria-labelledby="step-2-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step2Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] shadow-2xs tabular-nums">
                2
              </div>
              <div className="min-w-0">
                <span className="rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  Langkah 2 · Wajib
                </span>
                <h2
                  id="step-2-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Masuk Akun Gmail Terlebih Dahulu
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Hubungkan akun Google/Gmail Anda agar seluruh progres hafalan
                  30 Juz, catatan mutasyabihat, dan markah halaman tersimpan
                  aman di Cloud serta tersinkronisasi otomatis.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                step2Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step2Ready ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Selesai / Siap</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Belum Memenuhi Syarat</span>
                </>
              )}
            </span>
          </div>

          {authReady && user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#1E5E33]/35 bg-white p-4">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? user.email ?? t.auth.profileAlt}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#1E5E33]/40"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1E5E33] text-sm font-bold text-white">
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
                  {user.email && (
                    <p className="truncate text-xs text-[#6A5A5F]">
                      {user.email}
                    </p>
                  )}
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#1E5E33]">
                    <Cloud className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.edgeMenu.cloudSynced}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToStep(3)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1E5E33] px-4 py-2 text-xs font-bold text-white hover:bg-[#174927] transition-colors cursor-pointer shrink-0"
              >
                <span>Lanjut ke Langkah 3</span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAE0D0] text-[#4A0E17]">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#241C15]">
                    {t.edgeMenu.guestTitle}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4A3B40]">
                    {t.edgeMenu.guestDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={authLoading || !isOnline}
                onClick={async () => {
                  await onSignIn();
                }}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>
                  {authLoading ? t.auth.loading : t.auth.signInGoogle}
                </span>
              </button>
            </div>
          )}
        </section>

        {/* ===================================================================
         * LANGKAH 3 — PILIHAN MEMBELI PAKET PRO (TIDAK WAJIB / BISA DILEWATI)
         * =================================================================== */}
        <section
          id="onboarding-step-3"
          aria-labelledby="step-3-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step3Ready ? 'border-[#1E5E33]/45' : 'border-[#C8B79E]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#8C6D33] text-sm font-bold text-white shadow-2xs tabular-nums">
                3
              </div>
              <div className="min-w-0">
                <span className="rounded-md border border-[#C8B79E] bg-[#EDE3D2] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B4628]">
                  Langkah 3 · Tidak Wajib / Bisa Dilewati
                </span>
                <h2
                  id="step-3-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Pilihan Membeli Paket Hafalanku Pro (Opsional)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Juz 30 tetap gratis selamanya dan seluruh akun baru menikmati
                  masa uji coba Pro gratis selama 30 hari. Anda dapat membeli
                  atau memasukkan kode aktivasi Pro sekarang, atau langsung
                  melewatinya.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                isException || hasActivatedCode
                  ? 'bg-[#1E5E33] text-white'
                  : step3Skipped
                    ? 'bg-[#1E5E33]/15 text-[#1E5E33] border border-[#1E5E33]/30'
                    : 'border border-[#C8B79E] bg-[#EDE3D2] text-[#5B4628]'
              }`}
            >
              {isException || hasActivatedCode ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Selesai / Pro Aktif</span>
                </>
              ) : step3Skipped ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Dilewati (Siap Lanjut)</span>
                </>
              ) : (
                <span>Opsional / Bisa Dilewati</span>
              )}
            </span>
          </div>

          {/* Pro Benefits & Trial Summary Card */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4.5 w-4.5 text-[#D4A843] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-[#4A0E17]">
                  {isException
                    ? t.proModal.proStatusPermanent
                    : hasActivatedCode
                      ? t.proModal.proStatusActiveCode
                      : isTrialActive
                        ? t.proModal.trialFreeMonthBanner
                        : t.proModal.proStatusExpired}
                </span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  isPro
                    ? 'bg-[#1E5E33] text-white'
                    : 'bg-[#4A0E17] text-[#FAF6EB]'
                }`}
              >
                {isException || hasActivatedCode
                  ? 'PRO AKTIF'
                  : isTrialActive
                    ? `Trial Gratis (${daysRemaining} Hari)`
                    : 'Trial Berakhir'}
              </span>
            </div>

            {!isException && !hasActivatedCode && (
              <div className="grid grid-cols-4 gap-2" dir="ltr">
                {[
                  { value: countdown.days, label: t.proModal.countdownDays },
                  { value: countdown.hours, label: t.proModal.countdownHours },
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
                    className="flex flex-col items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FAF6EB] py-2 px-1.5"
                  >
                    <span className="font-mono text-sm sm:text-base font-bold text-[#4A0E17] tabular-nums leading-none">
                      {String(unit.value).padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold text-[#6B5A4D]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#3D2E32]">
              <div className="rounded-xl bg-[#FAF6EB] px-3 py-2 border border-[#EAE0D0]">
                <strong>1. Sembunyikan Ayat</strong> · Uji hafalan interaktif
              </div>
              <div className="rounded-xl bg-[#FAF6EB] px-3 py-2 border border-[#EAE0D0]">
                <strong>2. Ayat Mutasyabihat</strong> · Kemiripan ayat
                Al-Jadwal Adz-Dzahabi
              </div>
              <div className="rounded-xl bg-[#FAF6EB] px-3 py-2 border border-[#EAE0D0]">
                <strong>3. Checklist Juz 2–29</strong> · Juz 30 tetap gratis
              </div>
              <div className="rounded-xl bg-[#FAF6EB] px-3 py-2 border border-[#EAE0D0]">
                <strong>4. Pengingat & Qari Dunia</strong> · Notifikasi & Qari
                internasional
              </div>
            </div>

            {!isException && !hasActivatedCode && (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={getProPaymentUrl(language)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#4A0E17] px-4 py-2 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A0B12] transition-colors cursor-pointer"
                  >
                    <span>{t.proModal.buyProBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#E5C158]" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setProModalContext(undefined);
                      setShowProModal(true);
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#4A0E17]/30 bg-[#FAF6EB] px-4 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] transition-colors cursor-pointer"
                  >
                    <span>{t.proModal.infoProShortBtn}</span>
                  </button>
                </div>

                {/* Inline Activation Code Input */}
                <form
                  onSubmit={handleActivateProCode}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <div className="relative flex-1">
                    <KeyRound className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E6F2C]" />
                    <input
                      type="text"
                      value={proCodeInput}
                      disabled={isActivating}
                      onChange={(e) => {
                        setProCodeInput(e.target.value);
                        if (proCodeFeedback) setProCodeFeedback(null);
                      }}
                      placeholder={t.proModal.codePlaceholder}
                      className="w-full min-h-[40px] rounded-xl border border-[#C8B79E] bg-[#FAF6EB] ps-9 pe-3 text-xs font-semibold text-[#241C15] placeholder:text-[#8C7B6E] focus:border-[#4A0E17] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isActivating || !proCodeInput.trim()}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#4A0E17] px-4 py-2 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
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
                </form>

                {proCodeFeedback && (
                  <p
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      proCodeFeedback.type === 'success'
                        ? 'text-[#1E5E33]'
                        : 'text-[#8B1E24]'
                    }`}
                  >
                    {proCodeFeedback.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{proCodeFeedback.text}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Explicit Skip Button for Step 3 */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStep3Skipped(true);
                scrollToStep(4);
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-[#4A0E17]/25 bg-white px-5 py-2 text-xs sm:text-sm font-bold text-[#4A0E17] hover:bg-[#EFE7D8] transition-colors cursor-pointer"
            >
              <SkipForward className="h-4 w-4 shrink-0" />
              <span>
                Lewati Langkah Paket Pro · Lanjut ke Langkah 4 (Unduh Mushaf)
              </span>
            </button>
          </div>
        </section>

        {/* ===================================================================
         * LANGKAH 4 — UNDUH TAMPILAN MUSHAF OFFLINE 604 HALAMAN (WAJIB)
         * =================================================================== */}
        <section
          id="onboarding-step-4"
          aria-labelledby="step-4-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step4Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] shadow-2xs tabular-nums">
                4
              </div>
              <div className="min-w-0">
                <span className="rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  Langkah 4 · Wajib
                </span>
                <h2
                  id="step-4-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Unduh Tampilan Mushaf Madinah Offline (604 Halaman)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Simpan seluruh 604 halaman font & tata letak Mushaf Madinah
                  QCF V2 ke penyimpanan perangkat agar mushaf terbuka instan
                  tanpa koneksi internet.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                step4Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step4Ready ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Selesai / Siap (604/604)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Belum Memenuhi Syarat ({mushafSnapshot.downloadedPages}/
                    {mushafSnapshot.totalPages})
                  </span>
                </>
              )}
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    step4Ready
                      ? 'bg-[#1E5E33] text-white'
                      : isMushafDownloading
                        ? 'bg-[#4A0E17] text-[#FAF6EB]'
                        : 'bg-[#EAE0D0] text-[#4A0E17]'
                  }`}
                >
                  {step4Ready ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : isMushafDownloading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <HardDrive className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#241C15] tabular-nums">
                    {t.edgeMenu.mushafOfflineCount(
                      mushafSnapshot.downloadedPages,
                      mushafSnapshot.totalPages
                    )}
                  </p>
                  <p className="text-xs text-[#6A5A5F] tabular-nums">
                    {t.edgeMenu.storageSizeLabel}{' '}
                    <strong className="text-[#4A0E17]">
                      {formatStorageSize(mushafSnapshot.totalBytes)}
                    </strong>{' '}
                    ({mushafProgressPct}%)
                  </p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  step4Ready ? 'bg-[#1E5E33]' : 'bg-[#4A0E17]'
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

            <div className="flex flex-wrap items-center gap-2.5">
              {isMushafDownloading ? (
                <button
                  type="button"
                  onClick={() => mushafOfflineManager.pauseDownload()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#4A0E17] bg-[#FAF6EB] px-4 py-2 text-xs sm:text-sm font-bold text-[#4A0E17] hover:bg-[#EFE7D6] cursor-pointer"
                >
                  <Pause className="h-4 w-4 shrink-0" />
                  <span>{t.edgeMenu.pauseDownloadBtn}</span>
                </button>
              ) : step4Ready ? (
                <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1E5E33]">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                    <span>
                      Seluruh 604 Halaman Mushaf Madinah Siap Offline
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToStep(5)}
                    className="underline hover:no-underline cursor-pointer shrink-0"
                  >
                    Lanjut Langkah 5 →
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!isOnline}
                  onClick={() => void mushafOfflineManager.startDownloadAll()}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 transition-colors cursor-pointer"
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
         * LANGKAH 5 — UNDUH MINIMAL 1 TAFSIR LENGKAP 114 SURAT (WAJIB)
         * =================================================================== */}
        <section
          id="onboarding-step-5"
          aria-labelledby="step-5-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step5Ready ? 'border-[#1E5E33]/50' : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] shadow-2xs tabular-nums">
                5
              </div>
              <div className="min-w-0">
                <span className="rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  Langkah 5 · Wajib (Minimal 1 Kitab Lengkap 114 Surat)
                </span>
                <h2
                  id="step-5-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat Penuh)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Pilih salah satu kitab tafsir/terjemahan di bawah ini dan
                  unduh lengkap seluruh <strong>114 surat</strong> (tidak cukup
                  hanya mengunduh 1 surat atau 1 juz).
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                step5Ready
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {step5Ready ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Sudah Selesai / Siap ({status.completeTafsirEditions.length}{' '}
                    Kitab Lengkap)
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Belum Memenuhi Syarat ({status.maxTafsirSurahCount}/114
                    Surat)
                  </span>
                </>
              )}
            </span>
          </div>

          {/* Explicit Requirement Indicator Banner */}
          {step5Ready ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1E5E33]/35 bg-[#1E5E33]/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#1E5E33]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                <span>
                  Syarat Terpenuhi: {status.completeTafsirEditions.length} Kitab
                  Tafsir Lengkap (114/114 Surat) Sudah Tersimpan Offline.
                </span>
              </span>
              <button
                type="button"
                onClick={() => scrollToStep(6)}
                className="underline hover:no-underline cursor-pointer shrink-0"
              >
                Lanjut Langkah 6 →
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#8B1E24]/30 bg-[#8B1E24]/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[#8B1E24]">
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <div>
                {status.maxTafsirSurahCount > 0 ? (
                  <p>
                    <strong>Belum Memenuhi Syarat:</strong> Anda baru mengunduh
                    maksimal <strong>{status.maxTafsirSurahCount} / 114</strong>{' '}
                    surat pada satu kitab. Syarat Langkah 5 mewajibkan minimal{' '}
                    <strong>1 kitab tafsir lengkap 114 surat</strong> (tidak
                    cukup hanya 1 surat atau 1 juz).
                  </p>
                ) : (
                  <p>
                    <strong>Belum Memenuhi Syarat:</strong> Belum ada kitab
                    tafsir lengkap yang diunduh. Pilih kitab tafsir di bawah
                    lalu tekan tombol{' '}
                    <strong>Unduh 1 Kitab Lengkap (114 Surat)</strong>.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Kitab Selector + One-Click Full 114 Surahs Download */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="onboarding-tafsir-edition-select"
                className="block text-xs font-bold text-[#4A0E17]"
              >
                Pilih Kitab Tafsir untuk Diunduh Lengkap (114 Surat):
              </label>
              <select
                id="onboarding-tafsir-edition-select"
                value={selectedTafsirEdition}
                onChange={(e) =>
                  setSelectedTafsirEdition(
                    e.target.value as OfflineTafsirEditionKey
                  )
                }
                className="w-full min-h-[42px] rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs sm:text-sm font-bold text-[#241C15] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
              >
                {OFFLINE_TAFSIR_EDITIONS.map((edition) => {
                  const savedCount =
                    tafsirSnapshot.downloadedByKitab[edition.key]?.length ?? 0;
                  const isComplete = savedCount >= 114;
                  return (
                    <option key={edition.key} value={edition.key}>
                      {edition.shortTitle} · {edition.langLabel} ({savedCount}
                      /114 Surat){isComplete ? ' ✓ LENGKAP' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Active Tafsir Download Progress */}
            {isTafsirDownloading && (
              <div className="rounded-xl border border-[#4A0E17]/25 bg-[#FAF6EB] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4A0E17]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span className="truncate">
                      Mengunduh {selectedEditionMeta.shortTitle} ·{' '}
                      {tafsirSnapshot.activeSurahId
                        ? resolveSurahName(tafsirSnapshot.activeSurahId)
                        : '...'}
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
              className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4A0E17] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {selectedEditionSavedCount >= 114 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86EFAC]" />
                  <span>
                    Kitab {selectedEditionMeta.shortTitle} Sudah Lengkap
                    (114/114 Surat)
                  </span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {selectedEditionSavedCount > 0
                      ? `Lanjutkan Unduh Lengkap ${selectedEditionMeta.shortTitle} (${selectedEditionSavedCount}/114 Surat)`
                      : `Unduh 1 Kitab Lengkap: ${selectedEditionMeta.shortTitle} (114 Surat)`}
                  </span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* ===================================================================
         * LANGKAH 6 — UNDUH AUDIO MUROTTAL (TIDAK WAJIB / BISA DILEWATI)
         * =================================================================== */}
        <section
          id="onboarding-step-6"
          aria-labelledby="step-6-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-4 transition-colors ${
            step6Ready ? 'border-[#1E5E33]/45' : 'border-[#C8B79E]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#8C6D33] text-sm font-bold text-white shadow-2xs tabular-nums">
                6
              </div>
              <div className="min-w-0">
                <span className="rounded-md border border-[#C8B79E] bg-[#EDE3D2] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B4628]">
                  Langkah 6 · Tidak Wajib / Bisa Dilewati
                </span>
                <h2
                  id="step-6-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Unduh Audio Murottal Offline (Opsional)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Unduh audio tilawah Qari pilihan untuk pemutaran murottal
                  offline tanpa kuota internet, atau lewati langkah ini jika
                  ingin mengunduhnya nanti.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                murottalSnapshot.totalSurahPackages > 0
                  ? 'bg-[#1E5E33] text-white'
                  : step6Skipped
                    ? 'bg-[#1E5E33]/15 text-[#1E5E33] border border-[#1E5E33]/30'
                    : 'border border-[#C8B79E] bg-[#EDE3D2] text-[#5B4628]'
              }`}
            >
              {murottalSnapshot.totalSurahPackages > 0 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Sudah Selesai ({murottalSnapshot.totalSurahPackages} Surat)
                  </span>
                </>
              ) : step6Skipped ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Dilewati (Siap Lanjut)</span>
                </>
              ) : (
                <span>Opsional / Bisa Dilewati</span>
              )}
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 space-y-3">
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
              onChange={(e) => {
                const nextId = e.target.value;
                if (!canAccessFeature('qari', { qariId: nextId })) {
                  setProModalContext(t.proModal.benefit5Title);
                  setShowProModal(true);
                  return;
                }
                setSelectedQariId(nextId);
              }}
              className="w-full min-h-[40px] rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs sm:text-sm font-bold text-[#241C15] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
            >
              <optgroup label={t.audioPlayer.legendaryGroup}>
                {LEGENDARY_QARIS.map((q) => {
                  const savedCount =
                    murottalSnapshot.downloadedByQari[q.id]?.length ?? 0;
                  const maxCount = getAvailableSurahsForQari(q).length;
                  const isLocked = !canAccessFeature('qari', { qariId: q.id });
                  return (
                    <option key={q.id} value={q.id}>
                      {q.name} ({savedCount}/{maxCount})
                      {isLocked ? ` · ${t.checklist.proBadge}` : ''}
                    </option>
                  );
                })}
              </optgroup>
              <optgroup label={t.audioPlayer.contemporaryGroup}>
                {CONTEMPORARY_QARIS.map((q) => {
                  const savedCount =
                    murottalSnapshot.downloadedByQari[q.id]?.length ?? 0;
                  const maxCount = getAvailableSurahsForQari(q).length;
                  const isLocked = !canAccessFeature('qari', { qariId: q.id });
                  return (
                    <option key={q.id} value={q.id}>
                      {q.name} ({savedCount}/{maxCount})
                      {isLocked ? ` · ${t.checklist.proBadge}` : ''}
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer"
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#C8B79E] bg-[#FAF6EB] px-3 py-2 text-xs font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer"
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#4A0E17] px-3 py-2 text-xs font-bold text-[#FAF6EB] hover:bg-[#3A0B12] disabled:opacity-50 cursor-pointer"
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

          {/* Explicit Skip Button for Step 6 */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStep6Skipped(true);
                scrollToStep(7);
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-[#4A0E17]/25 bg-white px-5 py-2 text-xs sm:text-sm font-bold text-[#4A0E17] hover:bg-[#EFE7D8] transition-colors cursor-pointer"
            >
              <SkipForward className="h-4 w-4 shrink-0" />
              <span>
                Lewati Unduh Audio · Lanjut ke Langkah 7 (Panduan Lengkap)
              </span>
            </button>
          </div>
        </section>

        {/* ===================================================================
         * LANGKAH 7 — PANDUAN LENGKAP & TOMBOL MULAI APLIKASI (WAJIB SCROLL SAMPAI BAWAH)
         * =================================================================== */}
        <section
          id="onboarding-step-7"
          aria-labelledby="step-7-heading"
          className={`scroll-mt-32 rounded-3xl border-2 bg-[#FAF6EB] p-5 sm:p-6 shadow-sm space-y-6 transition-colors ${
            canStartApplication
              ? 'border-[#1E5E33]/50'
              : 'border-[#4A0E17]/35'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD3C0] pb-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A0E17] text-sm font-bold text-[#FAF6EB] shadow-2xs tabular-nums">
                7
              </div>
              <div className="min-w-0">
                <span className="rounded-md bg-[#4A0E17] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF6EB]">
                  Langkah 7 · Wajib Scroll Sampai Bawah
                </span>
                <h2
                  id="step-7-heading"
                  className="mt-1 text-base sm:text-lg font-bold text-[#241C15]"
                >
                  Panduan Lengkap 10 Fitur & Tombol Mulai Aplikasi
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4A3B40]">
                  Pelajari ringkasan 10 fitur utama dan video panduan di bawah
                  ini. Gulir (scroll) terus hingga bagian paling bawah halaman
                  untuk mengaktifkan tombol <strong>Mulai Aplikasi</strong>.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                hasScrolledToBottom
                  ? 'bg-[#1E5E33] text-white'
                  : 'border border-[#8B1E24]/35 bg-[#8B1E24]/12 text-[#8B1E24]'
              }`}
            >
              {hasScrolledToBottom ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Scroll Sampai Bawah</span>
                </>
              ) : (
                <>
                  <ArrowDown className="h-4 w-4 shrink-0 animate-bounce" />
                  <span>Wajib Scroll Sampai Bawah</span>
                </>
              )}
            </span>
          </div>

          {/* 10 Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {showcaseFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D8CBB8] bg-white p-4 shadow-2xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#4A0E17] text-xs font-bold text-[#E3C992] tabular-nums">
                        {feature.num}
                      </span>
                      <Icon className="h-4 w-4 text-[#8C6D33] shrink-0" />
                      <h3 className="text-sm font-bold text-[#241C15]">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[#4A3B40]">
                      {feature.desc}
                    </p>
                    {feature.arabicCitation && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic-quran text-sm text-[#5C2B6E]"
                      >
                        {feature.arabicCitation}
                      </p>
                    )}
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

          {/* Official Promo & Tutorial Video Section */}
          <div className="rounded-2xl border border-[#D8CBB8] bg-white p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5">
              <div className="md:col-span-7 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C6D33]">
                  <Film className="h-4 w-4 text-[#4A0E17]" />
                  <span>{promoContent.ui.sectionKicker}</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#241C15]">
                  {promoContent.ui.sectionTitle}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#4A3B40]">
                  {promoContent.ui.sectionDesc}
                </p>
              </div>
              <div className="md:col-span-5 flex justify-center">
                <PromoVideoPlayer
                  onWillPlay={() => {
                    if (isTilawahPlaying) {
                      onToggleTilawah();
                    }
                  }}
                  className="w-[210px] sm:w-[230px]"
                />
              </div>
            </div>
          </div>

          {/* =================================================================
           * FINAL READINESS CHECKLIST & TOMBOL "MULAI APLIKASI" (PALING BAWAH)
           * ================================================================= */}
          <div
            ref={bottomSentinelRef}
            className="rounded-3xl border-2 border-[#4A0E17] bg-[#FFFDF9] p-5 sm:p-6 shadow-md space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-[#4A0E17]">
                Status Syarat Wajib Sebelum Mulai Aplikasi
              </h3>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  canStartApplication
                    ? 'bg-[#1E5E33] text-white'
                    : 'bg-[#8B1E24]/12 text-[#8B1E24] border border-[#8B1E24]/30'
                }`}
              >
                {canStartApplication
                  ? 'Semua Syarat Terpenuhi · Siap Mulai'
                  : 'Masih Ada Syarat Wajib Belum Terpenuhi'}
              </span>
            </div>

            {/* Detailed Checklist of 5 Mandatory Conditions */}
            <ul className="divide-y divide-[#EAE0D0] rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB] overflow-hidden text-xs sm:text-sm">
              {[
                {
                  stepNum: 1,
                  label:
                    'Langkah 1 (Wajib): Tambahkan Aplikasi ke Layar Utama',
                  ready: step1Ready,
                  detail: step1Ready
                    ? 'Sudah Selesai / Siap'
                    : 'Belum Dikonfirmasi',
                },
                {
                  stepNum: 2,
                  label: 'Langkah 2 (Wajib): Masuk Akun Gmail Terlebih Dahulu',
                  ready: step2Ready,
                  detail: step2Ready
                    ? `Masuk sebagai ${user?.email ?? user?.displayName ?? 'Akun Google'}`
                    : 'Belum Masuk Akun Gmail',
                },
                {
                  stepNum: 4,
                  label:
                    'Langkah 4 (Wajib): Unduh Tampilan Mushaf Offline (604 Halaman)',
                  ready: step4Ready,
                  detail: step4Ready
                    ? 'Sudah Selesai (604/604 Halaman)'
                    : `Baru ${mushafSnapshot.downloadedPages}/${mushafSnapshot.totalPages} Halaman`,
                },
                {
                  stepNum: 5,
                  label:
                    'Langkah 5 (Wajib): Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat)',
                  ready: step5Ready,
                  detail: step5Ready
                    ? `Sudah Selesai (${status.completeTafsirEditions.length} Kitab Lengkap 114 Surat)`
                    : `Belum Ada Kitab 114 Surat (${status.maxTafsirSurahCount}/114 Surat)`,
                },
                {
                  stepNum: 7,
                  label:
                    'Langkah 7 (Wajib): Scroll Panduan Lengkap Sampai Paling Bawah',
                  ready: hasScrolledToBottom,
                  detail: hasScrolledToBottom
                    ? 'Sudah Scroll Sampai Bawah'
                    : 'Belum Scroll Sampai Paling Bawah',
                },
              ].map((req) => (
                <li
                  key={req.stepNum}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {req.ready ? (
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#1E5E33]" />
                    ) : (
                      <AlertCircle className="h-4.5 w-4.5 shrink-0 text-[#8B1E24]" />
                    )}
                    <span
                      className={`font-bold ${
                        req.ready ? 'text-[#241C15]' : 'text-[#8B1E24]'
                      }`}
                    >
                      {req.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        req.ready
                          ? 'bg-[#1E5E33]/12 text-[#1E5E33]'
                          : 'bg-[#8B1E24]/12 text-[#8B1E24]'
                      }`}
                    >
                      {req.detail}
                    </span>
                    {!req.ready && req.stepNum !== 7 && (
                      <button
                        type="button"
                        onClick={() => scrollToStep(req.stepNum)}
                        className="rounded-lg bg-[#4A0E17] px-2.5 py-1 text-[11px] font-bold text-[#FAF6EB] hover:bg-[#3A0B12] cursor-pointer"
                      >
                        Ke Langkah {req.stepNum}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {!canStartApplication && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-[#8B1E24]/30 bg-[#8B1E24]/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[#8B1E24]"
              >
                <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                <span>
                  Tombol <strong>Mulai Aplikasi</strong> akan aktif secara
                  otomatis setelah seluruh langkah <strong>WAJIB</strong>{' '}
                  (Langkah 1, Langkah 2, Langkah 4, dan Langkah 5 minimal 1
                  tafsir lengkap 114 surat) terpenuhi dan Anda telah menggulir
                  hingga bagian paling bawah halaman ini.
                </span>
              </div>
            )}

            {/* Primary "Mulai Aplikasi" Button at the Very Bottom */}
            <button
              type="button"
              disabled={!canStartApplication}
              onClick={onCompleteOnboarding}
              className={`flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm sm:text-base font-bold shadow-md transition-all ${
                canStartApplication
                  ? 'bg-[#1E5E33] text-white hover:bg-[#174927] active:scale-[0.99] cursor-pointer'
                  : 'bg-[#C8B79E] text-[#5A4A4F] opacity-75 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>
                {canStartApplication
                  ? 'Mulai Aplikasi Hafalanku Sekarang'
                  : 'Mulai Aplikasi (Lengkapi Syarat Wajib Terlebih Dahulu)'}
              </span>
            </button>
          </div>
        </section>
      </main>

      <ProUpgradeModal
        isOpen={showProModal}
        contextMessage={proModalContext}
        onClose={() => {
          setShowProModal(false);
          setProModalContext(undefined);
        }}
        userEmail={user?.email}
      />
    </div>,
    document.body
  );
};
