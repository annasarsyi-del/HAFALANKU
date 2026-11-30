import { useCallback, useEffect, useRef, useState } from 'react';
import type { BottomNavTab } from '../components/FloatingBottomNav';

export interface AppNavSnapshot {
  showShowcase: boolean;
  showSplash: boolean;
  activeNavTab: BottomNavTab;
  selectedChecklistJuz: number | null;
  currentActivePage: number;
  mushafAyahIndex: number | null;
  checklistAyahIndex: number | null;
  isChecklistNotesOpen: boolean;
  isMushafQuickJumpOpen: boolean;
  showEdgeMenu: boolean;
  showReminderModal: boolean;
}

interface HafalankuHistoryState {
  __hafalankuNav: true;
  sessionId: string;
  navIndex: number;
  snapshot: AppNavSnapshot;
}

type SnapshotUpdater =
  | Partial<AppNavSnapshot>
  | ((prev: AppNavSnapshot) => AppNavSnapshot);

const SHOWCASE_SECTION_HASHES = new Set([
  '#top',
  '#tampilan',
  '#fitur',
  '#pasang',
]);

function areSnapshotsEqual(a: AppNavSnapshot, b: AppNavSnapshot): boolean {
  return (
    a.showShowcase === b.showShowcase &&
    a.showSplash === b.showSplash &&
    a.activeNavTab === b.activeNavTab &&
    a.selectedChecklistJuz === b.selectedChecklistJuz &&
    a.currentActivePage === b.currentActivePage &&
    a.mushafAyahIndex === b.mushafAyahIndex &&
    a.checklistAyahIndex === b.checklistAyahIndex &&
    a.isChecklistNotesOpen === b.isChecklistNotesOpen &&
    a.isMushafQuickJumpOpen === b.isMushafQuickJumpOpen &&
    a.showEdgeMenu === b.showEdgeMenu &&
    a.showReminderModal === b.showReminderModal
  );
}

function isHafalankuHistoryState(
  state: unknown
): state is HafalankuHistoryState {
  if (!state || typeof state !== 'object') return false;
  const candidate = state as Partial<HafalankuHistoryState>;
  return (
    candidate.__hafalankuNav === true &&
    typeof candidate.navIndex === 'number' &&
    Boolean(candidate.snapshot && typeof candidate.snapshot === 'object')
  );
}

function resolveSnapshot(
  prev: AppNavSnapshot,
  updater: SnapshotUpdater
): AppNavSnapshot {
  if (typeof updater === 'function') {
    return updater(prev);
  }
  return { ...prev, ...updater };
}

function buildUrlForSnapshot(snapshot: AppNavSnapshot): string {
  if (typeof window === 'undefined') return '';
  const base = `${window.location.pathname}${window.location.search}`;
  return snapshot.showShowcase ? `${base}#tentang` : base;
}

function getInitialSnapshot(): AppNavSnapshot {
  const startInShowcase =
    typeof window !== 'undefined' &&
    (window.location.hash === '#tentang' ||
      new URLSearchParams(window.location.search).get('tentang') === '1');

  return {
    showShowcase: startInShowcase,
    showSplash: !startInShowcase,
    activeNavTab: 'progress',
    selectedChecklistJuz: null,
    currentActivePage: 1,
    mushafAyahIndex: null,
    checklistAyahIndex: null,
    isChecklistNotesOpen: false,
    isMushafQuickJumpOpen: false,
    showEdgeMenu: false,
    showReminderModal: false,
  };
}

function buildHomeFallbackSnapshot(current: AppNavSnapshot): AppNavSnapshot {
  return {
    ...current,
    showShowcase: false,
    showSplash: false,
    activeNavTab: 'progress',
    selectedChecklistJuz: null,
    mushafAyahIndex: null,
    checklistAyahIndex: null,
    isChecklistNotesOpen: false,
    isMushafQuickJumpOpen: false,
    showEdgeMenu: false,
    showReminderModal: false,
  };
}

function hasAnyActiveOverlayOrSubView(snapshot: AppNavSnapshot): boolean {
  return (
    snapshot.showShowcase ||
    snapshot.showEdgeMenu ||
    snapshot.showReminderModal ||
    snapshot.isChecklistNotesOpen ||
    snapshot.isMushafQuickJumpOpen ||
    snapshot.mushafAyahIndex !== null ||
    snapshot.checklistAyahIndex !== null ||
    snapshot.selectedChecklistJuz !== null ||
    snapshot.activeNavTab !== 'progress'
  );
}

/**
 * Synchronizes all application navigation states (menus, tabs, Juz, pages,
 * Surah/Quick Jump, Ayah detail, modals, and drawers) with the browser's
 * History API (`pushState` / `replaceState` / `popstate`) so hardware Back,
 * browser Back, system edge-swipe, in-app Back arrows, and custom left-edge
 * swipe gestures all behave identically and smoothly.
 */
export function useAppNavigationHistory() {
  const [navState, setNavState] = useState<AppNavSnapshot>(() => {
    if (typeof window !== 'undefined' && isHafalankuHistoryState(window.history.state)) {
      return {
        ...getInitialSnapshot(),
        ...window.history.state.snapshot,
      };
    }
    return getInitialSnapshot();
  });

  const [navIndex, setNavIndex] = useState<number>(() => {
    if (typeof window !== 'undefined' && isHafalankuHistoryState(window.history.state)) {
      return Math.max(0, window.history.state.navIndex);
    }
    return 0;
  });

  const sessionIdRef = useRef<string>(
    typeof window !== 'undefined' && isHafalankuHistoryState(window.history.state)
      ? window.history.state.sessionId
      : `hk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
  const navStateRef = useRef<AppNavSnapshot>(navState);
  const navIndexRef = useRef<number>(navIndex);
  const stackRef = useRef<AppNavSnapshot[]>([navState]);

  useEffect(() => {
    navStateRef.current = navState;
  }, [navState]);

  // Seed initial history entry once on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initial = navStateRef.current;
    const currentIndex = navIndexRef.current;
    const statePayload: HafalankuHistoryState = {
      __hafalankuNav: true,
      sessionId: sessionIdRef.current,
      navIndex: currentIndex,
      snapshot: initial,
    };
    try {
      window.history.replaceState(
        statePayload,
        '',
        buildUrlForSnapshot(initial)
      );
    } catch {
      // Ignore restricted history API errors
    }
    stackRef.current[currentIndex] = initial;
  }, []);

  // Listen to browser popstate (Android/iOS hardware Back, browser Back, system edge-swipe)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = (event: PopStateEvent) => {
      const prev = navStateRef.current;

      if (isHafalankuHistoryState(event.state)) {
        const nextSnapshot: AppNavSnapshot = {
          ...getInitialSnapshot(),
          ...event.state.snapshot,
        };
        const nextIndex = Math.max(0, event.state.navIndex);

        navStateRef.current = nextSnapshot;
        navIndexRef.current = nextIndex;
        stackRef.current[nextIndex] = nextSnapshot;

        setNavState(nextSnapshot);
        setNavIndex(nextIndex);

        const viewStructureChanged =
          prev.activeNavTab !== nextSnapshot.activeNavTab ||
          prev.selectedChecklistJuz !== nextSnapshot.selectedChecklistJuz ||
          prev.showShowcase !== nextSnapshot.showShowcase ||
          prev.showSplash !== nextSnapshot.showSplash;

        if (viewStructureChanged) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return;
      }

      // Preserve in-page section anchor scrolling on ShowcaseLanding (#tampilan, #fitur, etc.)
      const hash = window.location.hash;
      if (prev.showShowcase && SHOWCASE_SECTION_HASHES.has(hash)) {
        return;
      }

      if (hash === '#tentang') {
        const nextSnapshot: AppNavSnapshot = {
          ...prev,
          showShowcase: true,
          showEdgeMenu: false,
        };
        navStateRef.current = nextSnapshot;
        setNavState(nextSnapshot);
        return;
      }

      if (prev.showShowcase && !hash) {
        const nextSnapshot = buildHomeFallbackSnapshot(prev);
        navStateRef.current = nextSnapshot;
        setNavState(nextSnapshot);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const pushNav = useCallback((updater: SnapshotUpdater) => {
    const prev = navStateRef.current;
    const next = resolveSnapshot(prev, updater);
    if (areSnapshotsEqual(prev, next)) return;

    const nextIndex = navIndexRef.current + 1;
    navStateRef.current = next;
    navIndexRef.current = nextIndex;
    stackRef.current = stackRef.current.slice(0, nextIndex);
    stackRef.current[nextIndex] = next;

    setNavState(next);
    setNavIndex(nextIndex);

    if (typeof window !== 'undefined') {
      const statePayload: HafalankuHistoryState = {
        __hafalankuNav: true,
        sessionId: sessionIdRef.current,
        navIndex: nextIndex,
        snapshot: next,
      };
      try {
        window.history.pushState(statePayload, '', buildUrlForSnapshot(next));
      } catch {
        // Ignore restricted history API errors
      }
    }
  }, []);

  const replaceNav = useCallback((updater: SnapshotUpdater) => {
    const prev = navStateRef.current;
    const next = resolveSnapshot(prev, updater);
    if (areSnapshotsEqual(prev, next)) return;

    const currentIndex = navIndexRef.current;
    navStateRef.current = next;
    stackRef.current[currentIndex] = next;

    setNavState(next);

    if (typeof window !== 'undefined') {
      const statePayload: HafalankuHistoryState = {
        __hafalankuNav: true,
        sessionId: sessionIdRef.current,
        navIndex: currentIndex,
        snapshot: next,
      };
      try {
        window.history.replaceState(
          statePayload,
          '',
          buildUrlForSnapshot(next)
        );
      } catch {
        // Ignore restricted history API errors
      }
    }
  }, []);

  /**
   * Unified backward navigation used by:
   * - Top-left Back arrow (←) buttons across screens
   * - Custom Left-Edge Touch Swipe Back gesture
   *
   * If in-app browser history exists (`navIndex > 0`), calls `window.history.back()`
   * so browser history & UI stay 100% synchronized. Otherwise falls back cleanly
   * to the main home page (`activeNavTab: 'progress'`) without exiting the app.
   */
  const goBack = useCallback(() => {
    if (typeof window !== 'undefined' && navIndexRef.current > 0) {
      window.history.back();
      return;
    }

    const current = navStateRef.current;
    if (hasAnyActiveOverlayOrSubView(current)) {
      replaceNav(buildHomeFallbackSnapshot(current));
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [replaceNav]);

  /**
   * Closes a specific modal, drawer, or detail overlay while keeping browser
   * history clean: if the immediate previous history entry already had that
   * overlay closed, pops via `window.history.back()`; otherwise updates in place.
   */
  const closeOverlay = useCallback(
    (
      isClosedInSnapshot: (snapshot: AppNavSnapshot) => boolean,
      fallbackClose: SnapshotUpdater
    ) => {
      if (typeof window !== 'undefined' && navIndexRef.current > 0) {
        const previousSnapshot = stackRef.current[navIndexRef.current - 1];
        if (previousSnapshot && isClosedInSnapshot(previousSnapshot)) {
          window.history.back();
          return;
        }
      }
      replaceNav(fallbackClose);
    },
    [replaceNav]
  );

  const canGoBack =
    navIndex > 0 || hasAnyActiveOverlayOrSubView(navState);

  return {
    navState,
    navIndex,
    canGoBack,
    pushNav,
    replaceNav,
    goBack,
    closeOverlay,
  };
}
