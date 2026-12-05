import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { AppLanguageCode } from '../i18n/types';
import {
  OFFLINE_TAFSIR_EDITIONS,
  tafsirOfflineManager,
  type OfflineTafsirEditionKey,
  type OfflineTafsirEditionMeta,
  type TafsirOfflineSnapshot,
} from '../lib/offlineMediaDb';

export type OnboardingStep = 1 | 2;

const SETUP_COMPLETED_KEY = 'hafalanku_google_setup_v2';

/**
 * Standard Tafsir Al-Mukhtashar edition resolved from the user's chosen app language.
 * Languages without a dedicated Mukhtashar edition (Malay, Fulfulde) fall back to Arabic Al-Mukhtashar.
 */
export const MUKHTASHAR_EDITION_BY_LANG: Record<
  AppLanguageCode,
  OfflineTafsirEditionKey
> = {
  id: 'mukhtasar',
  en: 'en_mukhtasar',
  ar: 'ar_mukhtasar',
  fr: 'fr_mukhtasar',
  th: 'th_mukhtasar',
  tl: 'tl_mukhtasar',
  ja: 'ja_mukhtasar',
  zh: 'zh_mukhtasar',
  ms: 'ar_mukhtasar',
  ff: 'ar_mukhtasar',
};

export function resolveMukhtasharEditionForLanguage(
  language: AppLanguageCode
): OfflineTafsirEditionKey {
  return MUKHTASHAR_EDITION_BY_LANG[language] ?? 'ar_mukhtasar';
}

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
  gmailSignedIn: boolean;
  mukhtasharEditionKey: OfflineTafsirEditionKey;
  mukhtasharEditionMeta: OfflineTafsirEditionMeta;
  mukhtasharDownloadedSurahs: number;
  mukhtasharComplete: boolean;
}

export function useOnboardingTour(
  user: User | null,
  authReady: boolean,
  language: AppLanguageCode
) {
  const [hasCompleted, setHasCompleted] = useState<boolean>(() =>
    readBooleanStorage(SETUP_COMPLETED_KEY, false)
  );
  const [tafsirSnapshot, setTafsirSnapshot] = useState<TafsirOfflineSnapshot>(
    () => tafsirOfflineManager.getSnapshot()
  );

  // Guard so automatic 30-Juz Mukhtashar download triggers cleanly once per signed-in user + edition
  const autoDownloadTriggeredKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubTafsir = tafsirOfflineManager.subscribe(setTafsirSnapshot);
    void tafsirOfflineManager.refreshStats();
    return () => {
      unsubTafsir();
    };
  }, []);

  const mukhtasharEditionKey = useMemo(
    () => resolveMukhtasharEditionForLanguage(language),
    [language]
  );

  const mukhtasharEditionMeta = useMemo(
    () =>
      OFFLINE_TAFSIR_EDITIONS.find((e) => e.key === mukhtasharEditionKey) ??
      OFFLINE_TAFSIR_EDITIONS[0],
    [mukhtasharEditionKey]
  );

  const mukhtasharDownloadedSurahs =
    tafsirSnapshot.downloadedByKitab[mukhtasharEditionKey]?.length ?? 0;
  const mukhtasharComplete = mukhtasharDownloadedSurahs >= 114;

  // Automatically start downloading complete 30-Juz (114 surahs) Tafsir Al-Mukhtashar
  // immediately after Google sign-in succeeds. Audio (murottal) is NEVER downloaded here.
  useEffect(() => {
    if (!authReady || !user) return;
    if (mukhtasharComplete) return;

    const triggerKey = `${user.uid}:${mukhtasharEditionKey}`;
    if (autoDownloadTriggeredKeyRef.current === triggerKey) return;
    autoDownloadTriggeredKeyRef.current = triggerKey;

    void (async () => {
      await tafsirOfflineManager.refreshStats();
      const latest = tafsirOfflineManager.getSnapshot();
      const alreadyCount =
        latest.downloadedByKitab[mukhtasharEditionKey]?.length ?? 0;
      if (alreadyCount >= 114) return;
      if (latest.status === 'downloading') return;
      await tafsirOfflineManager.downloadFullEditions([mukhtasharEditionKey]);
    })();
  }, [authReady, user, mukhtasharEditionKey, mukhtasharComplete]);

  // Reset trigger key when user signs out so a fresh sign-in re-checks Mukhtashar readiness
  useEffect(() => {
    if (authReady && !user) {
      autoDownloadTriggeredKeyRef.current = null;
    }
  }, [authReady, user]);

  const retryMukhtasharDownload = useCallback(() => {
    void tafsirOfflineManager.downloadFullEditions([mukhtasharEditionKey]);
  }, [mukhtasharEditionKey]);

  const completeOnboarding = useCallback(() => {
    writeBooleanStorage(SETUP_COMPLETED_KEY, true);
    setHasCompleted(true);
  }, []);

  // Gate is strictly active whenever:
  // 1) Auth session is still resolving (prevents flash of unlocked app before authReady)
  // 2) User is NOT signed in with Google (mandatory Google login)
  // 3) User signed in for the first time and has not dismissed the Chrome/Safari Home Screen guide yet
  const isActive = !authReady || !user || !hasCompleted;
  const isLocked = isActive;
  const step: OnboardingStep = user ? 2 : 1;

  const status: OnboardingStepStatus = {
    gmailSignedIn: Boolean(user),
    mukhtasharEditionKey,
    mukhtasharEditionMeta,
    mukhtasharDownloadedSurahs,
    mukhtasharComplete,
  };

  return {
    hasCompleted,
    isActive,
    isLocked,
    step,
    status,
    tafsirSnapshot,
    retryMukhtasharDownload,
    completeOnboarding,
  };
}
