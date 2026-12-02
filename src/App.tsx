import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  Film,
  Menu,
  Pause,
  Volume2,
  X,
} from 'lucide-react';
import { ChecklistTabView } from './components/ChecklistTabView';
import { DailyReminderModal } from './components/DailyReminderModal';
import { DailyReminderToast } from './components/DailyReminderToast';
import { EdgeMenuDrawer } from './components/EdgeMenuDrawer';
import { FloatingBottomNav } from './components/FloatingBottomNav';
import { FullScreenOnboardingPage } from './components/FullScreenOnboardingPage';
import { HomeScreenTutorialModal } from './components/HomeScreenTutorialModal';
import { LanguageSelector } from './components/LanguageSelector';
import { LiquidGlassMushafReader } from './components/LiquidGlassMushafReader';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProgressTabView } from './components/ProgressTabView';
import { PromoVideoModal } from './components/PromoVideoModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QcfAyahText } from './components/QcfAyahText';
import { QuranDuasSection } from './components/QuranDuasSection';
import { ShowcaseLanding } from './components/ShowcaseLanding';
import { TikrarMandiriWidget } from './components/TikrarMandiriWidget';
import { PAGE_BY_NUM } from './data/mushaf';
import { useAppNavigationHistory } from './hooks/useAppNavigationHistory';
import { useBookmarks } from './hooks/useBookmarks';
import { useDailyReminder } from './hooks/useDailyReminder';
import { useEdgeSwipeBack } from './hooks/useEdgeSwipeBack';
import { useHafalanSync } from './hooks/useHafalanSync';
import {
  useOnboardingTour,
  type OnboardingStep,
} from './hooks/useOnboardingTour';
import { isAppLanguageCode, useLanguage } from './i18n/LanguageContext';
import { getPromoVideoContent } from './i18n/promoVideoContent';
import { purgeCorruptLegacyMushafCaches } from './lib/mushafOfflineDb';
import type { StatusFilter } from './types/quran';
import {
  buildTogglePageFluentUpdate,
  buildTogglePageMemorizedUpdate,
  resolveFluentAyahSet,
  resolveMemorizedAyahSet,
} from './utils/hafalanProgress';
import { playMushafPageFlipSound } from './utils/pageFlipSound';

export default function App() {
  const { t, language, setLanguage } = useLanguage();
  const promoSplashLabel = getPromoVideoContent(language).ui.splashBtn;
  const {
    user,
    authReady,
    authLoading,
    errorMessage,
    clearError,
    progressMap,
    signInWithGoogle,
    signOutUser,
    savePageProgress,
  } = useHafalanSync();

  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const { bookmarkedPages, bookmarkCount, toggleBookmark } = useBookmarks(
    user?.uid ?? null,
    authReady,
    { onError: setBookmarkError }
  );

  const activeErrorMessage = errorMessage ?? bookmarkError;
  const handleClearErrors = useCallback(() => {
    clearError();
    setBookmarkError(null);
  }, [clearError]);

  const statusTabs = useMemo<{ id: StatusFilter; label: string }[]>(
    () => [
      { id: 'all', label: t.filters.tabAll },
      { id: 'unmemorized', label: t.filters.tabUnmemorized },
      { id: 'memorized', label: t.filters.tabMemorized },
      { id: 'fluent', label: t.filters.tabFluent },
      { id: 'noted', label: t.filters.tabNoted },
      { id: 'bookmarked', label: t.filters.tabBookmarks },
    ],
    [t.filters]
  );

  const {
    navState,
    canGoBack,
    pushNav,
    replaceNav,
    goBack,
    closeOverlay,
  } = useAppNavigationHistory();

  const {
    showShowcase,
    showSplash,
    activeNavTab,
    selectedChecklistJuz,
    currentActivePage,
    checklistAyahIndex,
    isChecklistNotesOpen,
    isMushafQuickJumpOpen,
    showEdgeMenu,
    showReminderModal,
  } = navState;

  const [splashVisitKey, setSplashVisitKey] = useState(0);
  const [isSplashSlidingUp, setIsSplashSlidingUp] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isTilawahPlaying, setIsTilawahPlaying] = useState(false);
  const [showPromoVideoModal, setShowPromoVideoModal] = useState(false);
  const [promoAutoDownload, setPromoAutoDownload] = useState(false);
  const [showInstallTutorialModal, setShowInstallTutorialModal] = useState(false);

  const onboarding = useOnboardingTour(user);
  const { edgeSwipeHandlers, edgeSwipeVisual } = useEdgeSwipeBack({
    enabled: canGoBack && !onboarding.isLocked,
    onTriggerBack: goBack,
  });

  const tilawahAudioRef = useRef<HTMLAudioElement | null>(null);
  const tilawahButtonRef = useRef<HTMLButtonElement | null>(null);
  const tilawahHandledRef = useRef(false);
  const hasPlayedMushafFlipSoundRef = useRef(false);
  const splashDismissTimerRef = useRef<number | null>(null);
  const wasBackgroundedRef = useRef(false);
  const showShowcaseRef = useRef(showShowcase);
  const authLoadingRef = useRef(authLoading);
  const onboardingActiveRef = useRef(onboarding.isActive);

  useEffect(() => {
    showShowcaseRef.current = showShowcase;
  }, [showShowcase]);

  useEffect(() => {
    authLoadingRef.current = authLoading;
  }, [authLoading]);

  useEffect(() => {
    onboardingActiveRef.current = onboarding.isActive;
  }, [onboarding.isActive]);

  // Purge any legacy/corrupted Mushaf caches on startup so all 604 pages use official Quran.com API v4
  useEffect(() => {
    void purgeCorruptLegacyMushafCaches();
  }, []);

  // Auto-open & download promo video when redirected into Google Chrome via ?downloadPromo=1&lang=xx
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (isAppLanguageCode(langParam)) {
      setLanguage(langParam);
      params.delete('lang');
    }
    if (params.get('downloadPromo') === '1') {
      tilawahHandledRef.current = true;
      setPromoAutoDownload(true);
      setShowPromoVideoModal(true);
      params.delete('downloadPromo');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [setLanguage]);

  const handlePlayTilawahFromReminder = useCallback(() => {
    const audio = tilawahAudioRef.current;
    if (!audio) return;
    tilawahHandledRef.current = true;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // If browser blocks background autoplay, user can tap "Putar Al-Hijr: 9" on the toast
    });
  }, []);

  const handleOpenFromNotification = useCallback(() => {
    pushNav({ showSplash: false });
  }, [pushNav]);

  const {
    config: reminderConfig,
    activeToast: reminderToast,
    permission: reminderPermission,
    needsIOSHomeScreen,
    nextScheduleLabel: reminderScheduleLabel,
    requestDevicePermission,
    saveReminderConfig,
    dismissToast: dismissReminderToast,
    snoozeToast: snoozeReminderToast,
    triggerTestToast: triggerReminderTestToast,
  } = useDailyReminder(user?.uid ?? null, {
    onPlayTilawah: handlePlayTilawahFromReminder,
    onOpenFromNotification: handleOpenFromNotification,
  });

  useEffect(() => {
    const audio = tilawahAudioRef.current;
    if (!audio || tilawahHandledRef.current) return;

    let cleanedUp = false;
    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('touchstart', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
    };

    const handleFirstInteraction = (event: Event) => {
      removeUnlockListeners();
      if (cleanedUp || tilawahHandledRef.current) return;
      tilawahHandledRef.current = true;
      if (
        event.target instanceof Element &&
        (tilawahButtonRef.current?.contains(event.target) ||
          event.target.closest('[data-no-splash-dismiss="true"]'))
      ) {
        return;
      }
      audio.currentTime = 0;
      void audio.play().catch(() => {
        // Ignore if playback is still disallowed
      });
    };

    const tryAutoplay = async () => {
      try {
        await audio.play();
        tilawahHandledRef.current = true;
      } catch {
        if (!cleanedUp && !tilawahHandledRef.current) {
          window.addEventListener('pointerdown', handleFirstInteraction, {
            capture: true,
            passive: true,
          });
          window.addEventListener('touchstart', handleFirstInteraction, {
            capture: true,
            passive: true,
          });
          window.addEventListener('keydown', handleFirstInteraction, {
            capture: true,
          });
        }
      }
    };

    void tryAutoplay();

    return () => {
      cleanedUp = true;
      removeUnlockListeners();
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (!authLoadingRef.current && !onboardingActiveRef.current) {
          wasBackgroundedRef.current = true;
        }
      } else if (document.visibilityState === 'visible') {
        if (wasBackgroundedRef.current) {
          wasBackgroundedRef.current = false;
          if (!showShowcaseRef.current && !onboardingActiveRef.current) {
            replaceNav({ showSplash: true });
            setSplashVisitKey((prev) => prev + 1);
          }
        }
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (
        event.persisted &&
        !showShowcaseRef.current &&
        !authLoadingRef.current &&
        !onboardingActiveRef.current
      ) {
        replaceNav({ showSplash: true });
        setSplashVisitKey((prev) => prev + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [replaceNav]);

  const openShowcaseFromDrawer = useCallback(() => {
    replaceNav({ showEdgeMenu: false, showShowcase: true });
    window.scrollTo({ top: 0 });
  }, [replaceNav]);

  const closeShowcase = useCallback(
    (skipSplash = true) => {
      pushNav({
        showShowcase: false,
        showSplash: !skipSplash,
        showEdgeMenu: false,
      });
      if (!skipSplash) {
        setSplashVisitKey((prev) => prev + 1);
      }
      window.scrollTo({ top: 0 });
    },
    [pushNav]
  );

  const handleToggleTilawah = useCallback(() => {
    const audio = tilawahAudioRef.current;
    if (!audio) return;
    tilawahHandledRef.current = true;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      void audio.play().catch(() => {
        // Ignore playback error
      });
    } else {
      audio.pause();
    }
  }, []);

  const stats = useMemo(() => {
    let memorized = 0;
    let fluent = 0;
    let noted = 0;
    for (let p = 1; p <= 604; p++) {
      const entry = progressMap[p];
      if (!entry) continue;
      if (entry.isMemorized) memorized++;
      if (entry.isFluent) fluent++;
      if (entry.notes && entry.notes.trim().length > 0) noted++;
    }
    return {
      memorized,
      fluent,
      noted,
      memorizedPct: ((memorized / 604) * 100).toFixed(1),
      fluentPct: ((fluent / 604) * 100).toFixed(1),
    };
  }, [progressMap]);

  // Full-screen Mushaf chrome visibility (defaults hidden upon entering Mushaf tab)
  const [isMushafChromeVisible, setIsMushafChromeVisible] = useState(false);

  useEffect(() => {
    if (activeNavTab === 'mushaf') {
      setIsMushafChromeVisible(false);
    }
  }, [activeNavTab]);

  const activeMushafPage = PAGE_BY_NUM[currentActivePage] ?? PAGE_BY_NUM[1];
  const activeMushafProgress = progressMap[activeMushafPage.p];

  const mushafMemorizedAyahSet = useMemo(
    () => resolveMemorizedAyahSet(activeMushafPage, activeMushafProgress),
    [activeMushafPage, activeMushafProgress]
  );

  const mushafFluentAyahSet = useMemo(
    () => resolveFluentAyahSet(activeMushafPage, activeMushafProgress),
    [activeMushafPage, activeMushafProgress]
  );

  const handleToggleMushafPageMemorized = useCallback(
    (pageNum: number) => {
      const targetPage = PAGE_BY_NUM[pageNum];
      if (!targetPage) return;
      const isCurrentlyMemorized = Boolean(progressMap[pageNum]?.isMemorized);
      void savePageProgress(
        pageNum,
        buildTogglePageMemorizedUpdate(targetPage, isCurrentlyMemorized)
      );
    },
    [progressMap, savePageProgress]
  );

  const handleToggleMushafPageFluent = useCallback(
    (pageNum: number) => {
      const targetPage = PAGE_BY_NUM[pageNum];
      if (!targetPage) return;
      const isCurrentlyFluent = Boolean(progressMap[pageNum]?.isFluent);
      void savePageProgress(
        pageNum,
        buildTogglePageFluentUpdate(targetPage, isCurrentlyFluent)
      );
    },
    [progressMap, savePageProgress]
  );

  const handleSelectProgressTab = useCallback(() => {
    pushNav({
      activeNavTab: 'progress',
      checklistAyahIndex: null,
      isChecklistNotesOpen: false,
      isMushafQuickJumpOpen: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushNav]);

  const handleSelectDoaTab = useCallback(() => {
    pushNav({
      activeNavTab: 'doa',
      checklistAyahIndex: null,
      isChecklistNotesOpen: false,
      isMushafQuickJumpOpen: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushNav]);

  const handleSelectChecklistTab = useCallback(() => {
    pushNav({
      activeNavTab: 'checklist',
      selectedChecklistJuz: null,
      checklistAyahIndex: null,
      isChecklistNotesOpen: false,
      isMushafQuickJumpOpen: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushNav]);

  const handleSelectMushafTab = useCallback(() => {
    if (!hasPlayedMushafFlipSoundRef.current) {
      hasPlayedMushafFlipSoundRef.current = true;
      playMushafPageFlipSound();
    }
    pushNav({
      activeNavTab: 'mushaf',
      checklistAyahIndex: null,
      isChecklistNotesOpen: false,
      isMushafQuickJumpOpen: false,
    });
  }, [pushNav]);

  const handleOpenChecklistJuz = useCallback(
    (juzNumber: number, firstPageNumber: number) => {
      pushNav({
        selectedChecklistJuz: juzNumber,
        currentActivePage: firstPageNumber,
        checklistAyahIndex: null,
        isChecklistNotesOpen: false,
      });
    },
    [pushNav]
  );

  const handleCloseChecklistJuz = useCallback(() => {
    pushNav({
      selectedChecklistJuz: null,
      currentActivePage: 1,
      checklistAyahIndex: null,
      isChecklistNotesOpen: false,
    });
  }, [pushNav]);

  const handleSelectChecklistPage = useCallback(
    (pageNumber: number) => {
      pushNav({
        currentActivePage: pageNumber,
        checklistAyahIndex: null,
        isChecklistNotesOpen: false,
      });
    },
    [pushNav]
  );

  const handleSelectChecklistAyah = useCallback(
    (index: number | null, replace = false) => {
      if (replace) {
        replaceNav({ checklistAyahIndex: index });
      } else {
        pushNav({ checklistAyahIndex: index });
      }
    },
    [pushNav, replaceNav]
  );

  const handleCloseChecklistAyah = useCallback(() => {
    closeOverlay(
      (s) => s.checklistAyahIndex === null,
      { checklistAyahIndex: null }
    );
  }, [closeOverlay]);

  const handleOpenChecklistNotes = useCallback(() => {
    pushNav({ isChecklistNotesOpen: true });
  }, [pushNav]);

  const handleCloseChecklistNotes = useCallback(() => {
    closeOverlay(
      (s) => !s.isChecklistNotesOpen,
      { isChecklistNotesOpen: false }
    );
  }, [closeOverlay]);

  const handleMushafQuickJumpOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        if (!isMushafQuickJumpOpen) {
          pushNav({ isMushafQuickJumpOpen: true });
        }
      } else if (isMushafQuickJumpOpen) {
        closeOverlay(
          (s) => !s.isMushafQuickJumpOpen,
          { isMushafQuickJumpOpen: false }
        );
      }
    },
    [closeOverlay, isMushafQuickJumpOpen, pushNav]
  );

  const handleMushafQuickJumpSelectPage = useCallback(
    (pageNumber: number) => {
      replaceNav({
        isMushafQuickJumpOpen: false,
        currentActivePage: pageNumber,
      });
    },
    [replaceNav]
  );

  const handleCloseEdgeMenu = useCallback(() => {
    if (onboarding.isLocked) return;
    if (onboarding.isReplayMode) {
      onboarding.exitReplay();
    }
    closeOverlay((s) => !s.showEdgeMenu, { showEdgeMenu: false });
  }, [closeOverlay, onboarding]);

  const handleCloseReminderModal = useCallback(() => {
    closeOverlay((s) => !s.showReminderModal, { showReminderModal: false });
  }, [closeOverlay]);

  // Reset splash slide-up state whenever splash becomes active again
  useEffect(() => {
    if (showSplash) {
      if (splashDismissTimerRef.current !== null) {
        window.clearTimeout(splashDismissTimerRef.current);
        splashDismissTimerRef.current = null;
      }
      setIsSplashSlidingUp(false);
    }
  }, [showSplash]);

  useEffect(() => {
    return () => {
      if (splashDismissTimerRef.current !== null) {
        window.clearTimeout(splashDismissTimerRef.current);
        splashDismissTimerRef.current = null;
      }
    };
  }, []);

  // Ensure first-run full-screen onboarding opens whenever splash is dismissed and onboarding has not completed yet
  useEffect(() => {
    if (!showSplash && !onboarding.hasCompleted && !onboarding.isActive) {
      onboarding.startFirstRunIfNeeded();
    }
  }, [
    showSplash,
    onboarding.hasCompleted,
    onboarding.isActive,
    onboarding.startFirstRunIfNeeded,
  ]);

  const commitSplashDismiss = useCallback(() => {
    if (splashDismissTimerRef.current !== null) {
      window.clearTimeout(splashDismissTimerRef.current);
      splashDismissTimerRef.current = null;
    }
    onboarding.startFirstRunIfNeeded();
    pushNav({
      showSplash: false,
      showEdgeMenu: false,
    });
    setIsSplashSlidingUp(false);
  }, [onboarding, pushNav]);

  const handleDismissSplash = useCallback(() => {
    if (!showSplash || isSplashSlidingUp) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      commitSplashDismiss();
      return;
    }

    setIsSplashSlidingUp(true);
    if (splashDismissTimerRef.current !== null) {
      window.clearTimeout(splashDismissTimerRef.current);
    }
    splashDismissTimerRef.current = window.setTimeout(() => {
      commitSplashDismiss();
    }, 560);
  }, [commitSplashDismiss, isSplashSlidingUp, showSplash]);

  const handleAdvanceFromStep1ToStep2 = useCallback(() => {
    setShowInstallTutorialModal(false);
    onboarding.goToStep(2);
  }, [onboarding]);

  const handleStartOnboardingReplay = useCallback(() => {
    setShowInstallTutorialModal(false);
    onboarding.startReplay();
    replaceNav({
      showEdgeMenu: false,
      showShowcase: false,
    });
  }, [onboarding, replaceNav]);

  const handleOnboardingNext = useCallback(() => {
    if (!onboarding.canAdvanceFromStep(onboarding.step)) return;
    if (onboarding.step === 1) {
      handleAdvanceFromStep1ToStep2();
      return;
    }
    if (onboarding.step < 5) {
      onboarding.goToStep((onboarding.step + 1) as OnboardingStep);
      return;
    }
    if (onboarding.step === 5) {
      // Transition directly from Audio (Step 5) to Tentang & Fitur (Step 6)
      onboarding.goToStep(6);
      replaceNav({
        showEdgeMenu: false,
        showShowcase: true,
      });
      window.scrollTo({ top: 0 });
    }
  }, [handleAdvanceFromStep1ToStep2, onboarding, replaceNav]);

  const handleOnboardingPrev = useCallback(() => {
    if (onboarding.step === 2) {
      onboarding.goToStep(1);
      replaceNav({
        showEdgeMenu: false,
        showShowcase: false,
      });
      setShowInstallTutorialModal(true);
      return;
    }
    if (onboarding.step > 2) {
      onboarding.goToStep((onboarding.step - 1) as OnboardingStep);
    }
  }, [onboarding, replaceNav]);

  const handleOnboardingBackFromStep6 = useCallback(() => {
    onboarding.goToStep(5);
    replaceNav({
      showShowcase: false,
      showEdgeMenu: true,
    });
    window.scrollTo({ top: 0 });
  }, [onboarding, replaceNav]);

  const handleCompleteOnboarding = useCallback(() => {
    setShowInstallTutorialModal(false);
    onboarding.completeOnboarding();
    replaceNav({
      showShowcase: false,
      showSplash: false,
      showEdgeMenu: false,
    });
    window.scrollTo({ top: 0 });
  }, [onboarding, replaceNav]);

  return (
    <div {...edgeSwipeHandlers} className="min-h-dvh">
      {showShowcase ? (
        <ShowcaseLanding
          onOpenApp={(skipSplash) => closeShowcase(skipSplash ?? true)}
          isTilawahPlaying={isTilawahPlaying}
          onToggleTilawah={handleToggleTilawah}
          onboardingStepMode={onboarding.isActive && onboarding.step === 6}
          onCompleteOnboarding={handleCompleteOnboarding}
          onOnboardingBack={handleOnboardingBackFromStep6}
        />
      ) : (
        <>
          <div
            aria-hidden={showSplash}
            className={`min-h-dvh bg-[#F7F2EC] text-[#2D1A1F] ${
              showSplash && !isSplashSlidingUp ? 'h-dvh overflow-hidden' : ''
            }`}
          >
          {/* Compact Sticky Top Bar with iOS Glassmorphism Warm Sand */}
          <header className="sticky top-0 z-30 ios-glass-sand text-[#2D1A1F] pt-safe border-b border-[#CDB89E]/50 shadow-xs">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-14">
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <div className="aspect-square h-8 w-8 shrink-0 rounded-full overflow-hidden flex items-center justify-center shadow-xs">
                  <img
                    src="/assets/aistudio/logo-hafalanku-centered.png"
                    alt={t.brandName}
                    className="w-full h-full object-cover object-center scale-[1.03]"
                  />
                </div>
                <span className="text-sm sm:text-lg font-bold tracking-tight text-[#4A0E17] whitespace-nowrap shrink-0">
                  {t.brandName}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <PWAInstallButton />

                {/* Edge Button at Top-Right Corner: Account Data, Language, Log Out & Daily Reminder */}
                <button
                  type="button"
                  onClick={() => pushNav({ showEdgeMenu: true })}
                  aria-label={t.edgeMenu.openAria}
                  aria-haspopup="dialog"
                  aria-expanded={showEdgeMenu}
                  className="btn-liquid-glass relative inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-3.5 py-1.5 text-xs font-bold text-[#4A0E17] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {authReady && user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName ?? t.auth.profileAlt}
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 rounded-full object-cover border border-[#4A0E17]/40 shrink-0"
                    />
                  ) : authReady && user ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4A0E17] text-[10px] font-bold text-[#FDFBF7]">
                      {(user.displayName?.[0] ?? user.email?.[0] ?? 'H').toUpperCase()}
                    </span>
                  ) : null}
                  <span>{t.edgeMenu.buttonLabel}</span>
                  <Menu className="h-4 w-4 text-[#4A0E17] shrink-0" />
                  {reminderConfig.enabled && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#1E5E33] ring-2 ring-[#FAF6EE] shrink-0"
                    />
                  )}
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-5 space-y-5 pb-[calc(6rem+env(safe-area-inset-bottom,0px))]">
            {/* Error alert if any */}
            {activeErrorMessage && (
              <div
                role="alert"
                className="flex shrink-0 items-start justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
                  <p>{activeErrorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={handleClearErrors}
                  aria-label={t.misc.closeAlertAria}
                  className="btn-liquid-ghost flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {activeNavTab === 'checklist' ? (
              <ChecklistTabView
                userEmail={user?.email}
                selectedJuz={selectedChecklistJuz}
                activePageNumber={currentActivePage}
                selectedAyahIndex={checklistAyahIndex}
                isNotesOpen={isChecklistNotesOpen}
                statusFilter={statusFilter}
                statusTabs={statusTabs}
                progressMap={progressMap}
                bookmarkedPages={bookmarkedPages}
                bookmarkCount={bookmarkCount}
                onStatusFilterChange={setStatusFilter}
                onOpenJuz={handleOpenChecklistJuz}
                onCloseJuz={handleCloseChecklistJuz}
                onBack={goBack}
                onSelectPage={handleSelectChecklistPage}
                onSelectAyahIndex={handleSelectChecklistAyah}
                onCloseAyahDetail={handleCloseChecklistAyah}
                onOpenNotes={handleOpenChecklistNotes}
                onCloseNotes={handleCloseChecklistNotes}
                onToggleBookmark={(p) => {
                  void toggleBookmark(p);
                }}
                onSaveProgress={savePageProgress}
              />
            ) : activeNavTab === 'doa' ? (
              <QuranDuasSection />
            ) : (
              <ProgressTabView
                stats={stats}
                bookmarkCount={bookmarkCount}
                progressMap={progressMap}
                isTilawahPlaying={isTilawahPlaying}
                onToggleTilawah={handleToggleTilawah}
                onOpenJuzInChecklist={(juzNum, startPage) => {
                  pushNav({
                    activeNavTab: 'checklist',
                    selectedChecklistJuz: juzNum,
                    currentActivePage: startPage,
                    checklistAyahIndex: null,
                    isChecklistNotesOpen: false,
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenMushafPage={(pageNum) => {
                  pushNav({
                    activeNavTab: 'mushaf',
                    currentActivePage: pageNum,
                    isMushafQuickJumpOpen: false,
                  });
                }}
              />
            )}
          </main>

          {/* Compact Back-to-Top Floating Button on scrolling tabs */}
          {(activeNavTab === 'checklist' ||
            activeNavTab === 'doa' ||
            activeNavTab === 'progress') && (
            <div className="fixed right-4 bottom-24 z-40">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label={t.misc.backToTopAria}
                className="btn-liquid-glass flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#4A1D24] opacity-85 hover:opacity-100 active:opacity-100 focus-visible:opacity-100 cursor-pointer"
              >
                <ArrowUp className="h-4.5 w-4.5" />
              </button>
            </div>
          )}

          <OfflineIndicator />

          {/* Interactive Madinah Mushaf Reader (Mushaf Tab) */}
          {activeNavTab === 'mushaf' &&
            typeof document !== 'undefined' &&
            createPortal(
              <LiquidGlassMushafReader
                userEmail={user?.email}
                pageNumber={activeMushafPage.p}
                isBookmarked={bookmarkedPages.has(activeMushafPage.p)}
                bookmarkedPages={bookmarkedPages}
                progressMap={progressMap}
                isPageMemorized={Boolean(activeMushafProgress?.isMemorized)}
                isPageFluent={Boolean(activeMushafProgress?.isFluent)}
                memorizedAyahSet={mushafMemorizedAyahSet}
                fluentAyahSet={mushafFluentAyahSet}
                isChromeVisible={isMushafChromeVisible}
                onChromeVisibleChange={setIsMushafChromeVisible}
                isQuickJumpOpen={isMushafQuickJumpOpen}
                onQuickJumpOpenChange={handleMushafQuickJumpOpenChange}
                onQuickJumpSelectPage={handleMushafQuickJumpSelectPage}
                onToggleBookmark={(p) => {
                  void toggleBookmark(p);
                }}
                onTogglePageMemorized={handleToggleMushafPageMemorized}
                onTogglePageFluent={handleToggleMushafPageFluent}
                onOpenEdgeMenu={() => pushNav({ showEdgeMenu: true })}
                onSelectPage={(p) => {
                  pushNav({
                    currentActivePage: p,
                    isMushafQuickJumpOpen: false,
                  });
                }}
              />,
              document.body
            )}

          {/* Interactive Floating Bottom Navigation Dock (4 Tabs: Progress | Doa | Ceklist Ayat | Mushaf) */}
          <FloatingBottomNav
            activeTab={activeNavTab}
            onSelectProgress={handleSelectProgressTab}
            onSelectDoa={handleSelectDoaTab}
            onSelectChecklist={handleSelectChecklistTab}
            onSelectMushaf={handleSelectMushafTab}
            isOverlayVisible={
              activeNavTab !== 'mushaf' || isMushafChromeVisible
            }
            hidden={
              showEdgeMenu ||
              showReminderModal ||
              showInstallTutorialModal ||
              (onboarding.isActive && onboarding.step === 1) ||
              isMushafQuickJumpOpen ||
              isChecklistNotesOpen ||
              checklistAyahIndex !== null
            }
          />

          {/* Global Floating "Tikrar Mandiri" Counter Widget — always visible across all 4 menus (Capaian, Doa, Daftar Cek, Mushaf) */}
          <TikrarMandiriWidget
            overlayHidden={false}
            hidden={
              showEdgeMenu ||
              showReminderModal ||
              showPromoVideoModal ||
              showInstallTutorialModal ||
              (onboarding.isActive && onboarding.step === 1)
            }
          />

          <DailyReminderModal
            isOpen={showReminderModal}
            userEmail={user?.email}
            config={reminderConfig}
            permission={reminderPermission}
            needsIOSHomeScreen={needsIOSHomeScreen}
            nextScheduleLabel={reminderScheduleLabel}
            onClose={handleCloseReminderModal}
            onRequestPermission={requestDevicePermission}
            onSave={saveReminderConfig}
            onTestToast={triggerReminderTestToast}
          />

          <EdgeMenuDrawer
            isOpen={showEdgeMenu}
            user={user}
            authReady={authReady}
            authLoading={authLoading}
            reminderConfig={reminderConfig}
            nextScheduleLabel={reminderScheduleLabel}
            onClose={handleCloseEdgeMenu}
            onSignIn={signInWithGoogle}
            onSignOut={async () => {
              await signOutUser();
              replaceNav({
                showShowcase: false,
                showSplash: true,
                activeNavTab: 'progress',
                selectedChecklistJuz: null,
                checklistAyahIndex: null,
                isChecklistNotesOpen: false,
                isMushafQuickJumpOpen: false,
                showEdgeMenu: false,
                showReminderModal: false,
              });
              setSplashVisitKey((prev) => prev + 1);
            }}
            onOpenReminder={() =>
              replaceNav({ showEdgeMenu: false, showReminderModal: true })
            }
            onOpenShowcase={openShowcaseFromDrawer}
            onOpenInstallTutorial={() => {
              replaceNav({ showEdgeMenu: false });
              setShowInstallTutorialModal(true);
            }}
            onboardingActive={false}
            onboardingStep={onboarding.step}
            onboardingLocked={false}
            onboardingReplayMode={onboarding.isReplayMode}
            onboardingStatus={onboarding.status}
            onboardingCanAdvance={onboarding.canAdvanceFromStep(onboarding.step)}
            onOnboardingNext={handleOnboardingNext}
            onOnboardingPrev={handleOnboardingPrev}
            onOnboardingExitReplay={onboarding.exitReplay}
            onStartOnboardingReplay={handleStartOnboardingReplay}
          />
          </div>

          {showSplash && (
            <div
              role="button"
              tabIndex={isSplashSlidingUp ? -1 : 0}
              aria-hidden={isSplashSlidingUp}
              onClick={(e) => {
                if (
                  (e.target as HTMLElement).closest(
                    'button, select, label, [data-no-splash-dismiss="true"]'
                  )
                ) {
                  return;
                }
                handleDismissSplash();
              }}
              onKeyDown={(e) => {
                if (
                  (e.target as HTMLElement).closest(
                    'button, select, label, [data-no-splash-dismiss="true"]'
                  )
                ) {
                  return;
                }
                if (e.key === 'Enter' || e.key === ' ') {
                  handleDismissSplash();
                }
              }}
              style={{
                transform: isSplashSlidingUp
                  ? 'translateY(-100%)'
                  : 'translateY(0)',
                transition: 'transform 540ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`fixed inset-0 z-[62] bg-[#EAE0D0] text-[#2D1A1F] overflow-y-auto will-change-transform ${
                isSplashSlidingUp ? 'pointer-events-none' : 'cursor-pointer'
              }`}
            >
              <div className="flex flex-col items-center justify-center min-h-[100dvh] w-full py-6 px-5 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
                {/* Logo lingkaran Hafalanku tepat di atas kartu ayat (jarak 18px) */}
                <div className="flex w-full shrink-0 justify-center mb-4.5">
                  <div className="aspect-square w-36 h-36 rounded-full overflow-hidden flex items-center justify-center shadow-md">
                    <img
                      src="/assets/aistudio/logo-hafalanku-centered.png"
                      alt={t.brandName}
                      className="w-full h-full object-cover object-center scale-[1.03]"
                    />
                  </div>
                </div>

                <div className="w-full max-w-lg text-center">
                  {/* Kartu Ayat QS. Al-Hijr: 9 (jarak 16px ke kartu doa) */}
                  <div
                    key={splashVisitKey}
                    className="mb-4 rounded-2xl border border-[#CDB89E]/60 ios-glass-sand p-6 shadow-xl space-y-4"
                  >
                    <QcfAyahText
                      as="h2"
                      surahId={15}
                      ayahNumber={9}
                      pageNumber={262}
                      fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
                      className="text-[27px] sm:text-[33px] leading-[1.85] text-[#4A0E17] animate-ayah-emerge"
                    />
                    <div className="space-y-2 animate-meaning-emerge">
                      <p className="text-sm sm:text-base text-[#2D1A1F] leading-relaxed font-medium">
                        {t.splash.ayahTranslation}
                      </p>
                      <p className="text-xs font-semibold text-[#4A0E17]">
                        {t.splash.surahRef}
                      </p>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        ref={tilawahButtonRef}
                        type="button"
                        data-no-splash-dismiss="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTilawah();
                        }}
                        className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-[#4A0E17] cursor-pointer"
                      >
                        {isTilawahPlaying ? (
                          <Pause className="h-4 w-4 text-[#4A0E17]" />
                        ) : (
                          <Volume2 className="h-4 w-4 text-[#4A0E17]" />
                        )}
                        <span>
                          {isTilawahPlaying
                            ? t.splash.pauseTilawah
                            : t.splash.playTilawah}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-no-splash-dismiss="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          tilawahHandledRef.current = true;
                          tilawahAudioRef.current?.pause();
                          setPromoAutoDownload(false);
                          setShowPromoVideoModal(true);
                        }}
                        className="btn-liquid-glass inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-[#4A0E17] cursor-pointer"
                      >
                        <Film className="h-4 w-4 text-[#8C6D33] shrink-0" />
                        <span>{promoSplashLabel}</span>
                      </button>
                    </div>
                  </div>

                  {/* Kartu Doa Pembuat Aplikasi */}
                  <div className="mb-5 rounded-xl bg-[#FAF6EE]/80 p-4 border border-[#CDB89E]/50 text-xs sm:text-sm text-[#2D1A1F] leading-relaxed italic font-medium shadow-sm">
                    {t.splash.duaQuote}
                  </div>

                  {/* Pemilih Bahasa terpusat simetris */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <LanguageSelector
                      variant="compact"
                      className="[&>div]:h-[44px]"
                    />
                  </div>
                </div>

                {/* Teks ajakan ketuk */}
                <div className="mt-7 text-center">
                  <p className="text-xs sm:text-sm font-bold text-[#4A0E17] italic animate-fast-blink">
                    {t.splash.tapToEnter}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <DailyReminderToast
        toast={reminderToast}
        isTilawahPlaying={isTilawahPlaying}
        onToggleTilawah={handleToggleTilawah}
        onDismiss={dismissReminderToast}
        onSnooze={() => snoozeReminderToast(15)}
      />

      <PromoVideoModal
        isOpen={showPromoVideoModal}
        onClose={() => {
          setShowPromoVideoModal(false);
          setPromoAutoDownload(false);
        }}
        onWillPlay={() => {
          tilawahHandledRef.current = true;
          tilawahAudioRef.current?.pause();
        }}
        autoPlayOnOpen={!promoAutoDownload}
        autoDownloadOnOpen={promoAutoDownload}
      />

      <HomeScreenTutorialModal
        isOpen={showInstallTutorialModal}
        onClose={() => {
          setShowInstallTutorialModal(false);
        }}
      />

      <FullScreenOnboardingPage
        isOpen={onboarding.isActive && !showSplash}
        user={user}
        authReady={authReady}
        authLoading={authLoading}
        isReplayMode={onboarding.isReplayMode}
        status={onboarding.status}
        mushafSnapshot={onboarding.mushafSnapshot}
        tafsirSnapshot={onboarding.tafsirSnapshot}
        murottalSnapshot={onboarding.murottalSnapshot}
        isTilawahPlaying={isTilawahPlaying}
        onToggleTilawah={handleToggleTilawah}
        onConfirmHomeScreen={onboarding.confirmHomeScreenStep}
        onSignIn={signInWithGoogle}
        onCompleteOnboarding={handleCompleteOnboarding}
        onExitReplay={onboarding.exitReplay}
      />

      {/* Subtle Left-Edge Swipe Back Visual Indicator */}
      {edgeSwipeVisual.active &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-1/2 z-[90]"
            style={{
              transform: `translate3d(${Math.round(edgeSwipeVisual.offsetX * 0.42) - 10}px, -50%, 0)`,
              opacity: Math.min(1, 0.35 + edgeSwipeVisual.progress * 0.65),
            }}
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur-xl transition-colors duration-150 ${
                edgeSwipeVisual.ready
                  ? 'bg-[#4A1D24] border-[#8E6F2C]/70 text-[#FDFBF7] scale-105'
                  : 'bg-[#F5EFE2]/92 border-white/80 text-[#4A1D24]'
              }`}
            >
              <ArrowLeft className="h-5 w-5" />
            </div>
          </div>,
          document.body
        )}

      <audio
        ref={tilawahAudioRef}
        src="/audio/al-hijr-9-husary.mp3"
        preload="auto"
        playsInline
        onPlay={() => setIsTilawahPlaying(true)}
        onPause={() => setIsTilawahPlaying(false)}
        onEnded={() => setIsTilawahPlaying(false)}
      />
    </div>
  );
}
