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
  type TafsirOfflineSnapshot,
} from '../lib/offlineMediaDb';

export type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6;

const ONBOARDING_COMPLETED_KEY = 'hafalanku_onboarding_completed_v1';

function readOnboardingCompleted(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(ONBOARDING_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeOnboardingCompleted(completed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (completed) {
      window.localStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    } else {
      window.localStorage.removeItem(ONBOARDING_COMPLETED_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface OnboardingStepStatus {
  step1Done: boolean;
  step2Done: boolean;
  step3Done: boolean;
  mushafDownloadedPages: number;
  mushafTotalPages: number;
  tafsirSavedPackages: number;
  murottalSavedPackages: number;
}

export function useOnboardingTour(user: User | null) {
  const [hasCompleted, setHasCompleted] = useState<boolean>(() =>
    readOnboardingCompleted()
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

  const step1Done = Boolean(user);
  const step2Done =
    mushafSnapshot.status === 'completed' ||
    (mushafSnapshot.totalPages > 0 &&
      mushafSnapshot.downloadedPages >= mushafSnapshot.totalPages);
  const step3Done = tafsirSnapshot.totalPackages >= 1;

  const status: OnboardingStepStatus = {
    step1Done,
    step2Done,
    step3Done,
    mushafDownloadedPages: mushafSnapshot.downloadedPages,
    mushafTotalPages: mushafSnapshot.totalPages,
    tafsirSavedPackages: tafsirSnapshot.totalPackages,
    murottalSavedPackages: murottalSnapshot.totalSurahPackages,
  };

  const isLocked = isActive && !isReplayMode;

  const canAdvanceFromStep = useCallback(
    (targetStep: OnboardingStep): boolean => {
      if (isReplayMode) return true;
      switch (targetStep) {
        case 1:
          return step1Done;
        case 2:
          return step2Done;
        case 3:
          return step3Done;
        case 4:
        case 5:
        case 6:
          return true;
      }
    },
    [isReplayMode, step1Done, step2Done, step3Done]
  );

  /**
   * Starts first-run onboarding right after the user dismisses the Splash Screen
   * if they have not completed onboarding yet. Returns true if started.
   */
  const startFirstRunIfNeeded = useCallback((): boolean => {
    if (hasCompleted) return false;

    // Smart resume: jump straight to the first incomplete mandatory step
    const initialStep: OnboardingStep = !step1Done
      ? 1
      : !step2Done
        ? 2
        : !step3Done
          ? 3
          : 4;

    setIsReplayMode(false);
    setStep(initialStep);
    setIsActive(true);
    return true;
  }, [hasCompleted, step1Done, step2Done, step3Done]);

  /**
   * Lets returning users replay the 6-step guide from inside the Edge Menu.
   * Replay mode is non-locking so users can close or step freely anytime.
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
    writeOnboardingCompleted(true);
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
    canAdvanceFromStep,
    startFirstRunIfNeeded,
    startReplay,
    goToStep,
    completeOnboarding,
    exitReplay,
  };
}
