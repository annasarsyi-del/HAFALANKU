import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  mushafOfflineManager,
  type OfflineDownloadSnapshot,
} from '../lib/mushafOfflineDb';
import {
  murottalOfflineManager,
  tafsirOfflineManager,
  type MurottalOfflineSnapshot,
  type OfflineTafsirEditionKey,
  type TafsirOfflineSnapshot,
} from '../lib/offlineMediaDb';

export type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const ONBOARDING_COMPLETED_KEY = 'hafalanku_onboarding_7steps_v1';
const STEP1_CONFIRMED_KEY = 'hafalanku_onboarding_step1_confirmed_v1';

function readBooleanStorage(key: string, fallback = false): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return fallback;
  }
}

function writeBooleanStorage(key: string, value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (value) {
      window.localStorage.setItem(key, 'true');
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface OnboardingStepStatus {
  /** Legacy compatibility fields */
  step1Done: boolean;
  step2Done: boolean;
  step3Done: boolean;
  /** 7-Step explicit readiness fields */
  homeScreenConfirmed: boolean;
  gmailSignedIn: boolean;
  mushafComplete: boolean;
  fullTafsirComplete: boolean;
  completeTafsirEditions: OfflineTafsirEditionKey[];
  maxTafsirSurahCount: number;
  mushafDownloadedPages: number;
  mushafTotalPages: number;
  tafsirSavedPackages: number;
  murottalSavedPackages: number;
}

export function useOnboardingTour(user: User | null) {
  const [hasCompleted, setHasCompleted] = useState<boolean>(() =>
    readBooleanStorage(ONBOARDING_COMPLETED_KEY, false)
  );
  const [step1Confirmed, setStep1Confirmed] = useState<boolean>(() =>
    readBooleanStorage(STEP1_CONFIRMED_KEY, false)
  );
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isReplayMode, setIsReplayMode] = useState<boolean>(false);
  const [step, setStep] = useState<OnboardingStep>(1);

  const [mushafSnapshot, setMushafSnapshot] =
    useState<OfflineDownloadSnapshot>(() => mushafOfflineManager.getSnapshot());
  const [tafsirSnapshot, setTafsirSnapshot] = useState<TafsirOfflineSnapshot>(
    () => tafsirOfflineManager.getSnapshot()
  );
  const [murottalSnapshot, setMurottalSnapshot] =
    useState<MurottalOfflineSnapshot>(() =>
      murottalOfflineManager.getSnapshot()
    );

  useEffect(() => {
    const unsubMushaf = mushafOfflineManager.subscribe(setMushafSnapshot);
    const unsubTafsir = tafsirOfflineManager.subscribe(setTafsirSnapshot);
    const unsubMurottal = murottalOfflineManager.subscribe(setMurottalSnapshot);

    // Refresh offline stats on startup so step readiness is accurate immediately
    void mushafOfflineManager.refreshStats();
    void tafsirOfflineManager.refreshStats();
    void murottalOfflineManager.refreshStats();

    return () => {
      unsubMushaf();
      unsubTafsir();
      unsubMurottal();
    };
  }, []);

  const gmailSignedIn = Boolean(user);
  const mushafComplete =
    mushafSnapshot.status === 'completed' ||
    (mushafSnapshot.totalPages > 0 &&
      mushafSnapshot.downloadedPages >= mushafSnapshot.totalPages);

  const completeTafsirEditions = (
    Object.entries(tafsirSnapshot.downloadedByKitab) as [
      OfflineTafsirEditionKey,
      number[],
    ][]
  )
    .filter(([, surahs]) => surahs.length >= 114)
    .map(([kitab]) => kitab);

  const maxTafsirSurahCount = (
    Object.values(tafsirSnapshot.downloadedByKitab) as number[][]
  ).reduce((max, surahs) => Math.max(max, surahs.length), 0);

  const fullTafsirComplete = completeTafsirEditions.length >= 1;

  const status: OnboardingStepStatus = {
    step1Done: gmailSignedIn,
    step2Done: mushafComplete,
    step3Done: fullTafsirComplete,
    homeScreenConfirmed: step1Confirmed,
    gmailSignedIn,
    mushafComplete,
    fullTafsirComplete,
    completeTafsirEditions,
    maxTafsirSurahCount,
    mushafDownloadedPages: mushafSnapshot.downloadedPages,
    mushafTotalPages: mushafSnapshot.totalPages,
    tafsirSavedPackages: tafsirSnapshot.totalPackages,
    murottalSavedPackages: murottalSnapshot.totalSurahPackages,
  };

  const isLocked = isActive && !isReplayMode;

  const confirmHomeScreenStep = useCallback((confirmed = true) => {
    writeBooleanStorage(STEP1_CONFIRMED_KEY, confirmed);
    setStep1Confirmed(confirmed);
  }, []);

  const canAdvanceFromStep = useCallback(
    (targetStep: OnboardingStep): boolean => {
      if (isReplayMode) return true;
      switch (targetStep) {
        case 1:
          return step1Confirmed;
        case 2:
          return gmailSignedIn;
        case 3:
          return true;
        case 4:
          return mushafComplete;
        case 5:
          return fullTafsirComplete;
        case 6:
        case 7:
          return true;
      }
    },
    [
      isReplayMode,
      step1Confirmed,
      gmailSignedIn,
      mushafComplete,
      fullTafsirComplete,
    ]
  );

  /**
   * Starts first-run onboarding right after the user dismisses the Splash Screen
   * if they have not completed onboarding yet.
   */
  const startFirstRunIfNeeded = useCallback((): boolean => {
    if (hasCompleted) return false;

    setIsReplayMode(false);
    setStep(1);
    setIsActive(true);
    return true;
  }, [hasCompleted]);

  /**
   * Lets returning users replay the full-screen 7-step guide from inside the Edge Menu.
   */
  const startReplay = useCallback(() => {
    setIsReplayMode(true);
    setStep(1);
    setIsActive(true);
  }, []);

  const goToStep = useCallback((nextStep: OnboardingStep) => {
    setStep(nextStep);
  }, []);

  const completeOnboarding = useCallback(() => {
    writeBooleanStorage(ONBOARDING_COMPLETED_KEY, true);
    setHasCompleted(true);
    setIsActive(false);
    setIsReplayMode(false);
  }, []);

  const exitReplay = useCallback(() => {
    if (!isReplayMode) return;
    setIsActive(false);
    setIsReplayMode(false);
  }, [isReplayMode]);

  return {
    hasCompleted,
    isActive,
    isReplayMode,
    isLocked,
    step,
    status,
    mushafSnapshot,
    tafsirSnapshot,
    murottalSnapshot,
    confirmHomeScreenStep,
    canAdvanceFromStep,
    startFirstRunIfNeeded,
    startReplay,
    goToStep,
    completeOnboarding,
    exitReplay,
  };
}
