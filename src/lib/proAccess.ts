import { useCallback, useEffect, useState } from 'react';

export const EXCEPTION_EMAILS = [
  'annas.arsyi@gmail.com',
  'ilmaanas1234@gmail.com',
];

export const TRIAL_DURATION_DAYS = 30;
const INSTALL_TIME_KEY = 'hafalanku_install_time_v1';
const PRO_STORAGE_KEY = 'hafalanku_is_pro_v1';

export const PRO_PAYMENT_LINKS = {
  trakteerUrl: 'https://trakteer.id/hafalanku/tip',
  paypalMeUrl: 'https://paypal.me/hafalanku',
} as const;

export const VALID_PRO_ACTIVATION_CODES = new Set([
  'HAFALANKU-PRO',
  'PRO2026',
  'MUSHAF-PRO',
  'BERKAH-PRO',
  'HAFALANKU2026',
]);

export function getInstallTime(): number {
  if (typeof window === 'undefined') return Date.now();
  try {
    let t = window.localStorage.getItem(INSTALL_TIME_KEY);
    if (!t) {
      t = String(Date.now());
      window.localStorage.setItem(INSTALL_TIME_KEY, t);
    }
    return Number(t);
  } catch {
    return Date.now();
  }
}

export function getTrialDaysRemaining(): number {
  const install = getInstallTime();
  const elapsedDays = Math.floor((Date.now() - install) / (1000 * 60 * 60 * 24));
  return Math.max(0, TRIAL_DURATION_DAYS - elapsedDays);
}

export function isExceptionEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return EXCEPTION_EMAILS.includes(normalized);
}

function readStoredProStatus(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PRO_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeStoredProStatus(next: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (next) {
      window.localStorage.setItem(PRO_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(PRO_STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent('hafalanku-pro-changed'));
  } catch {
    // Ignore storage errors
  }
}

export function verifyAndActivateProCode(rawCode: string): boolean {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return false;
  if (VALID_PRO_ACTIVATION_CODES.has(normalized)) {
    writeStoredProStatus(true);
    return true;
  }
  return false;
}

export function useProAccess(userEmail?: string | null) {
  const [hasActivatedCode, setHasActivatedCode] = useState<boolean>(() =>
    readStoredProStatus()
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setHasActivatedCode(readStoredProStatus());
    window.addEventListener('hafalanku-pro-changed', sync);
    window.addEventListener('storage', sync);
    const interval = window.setInterval(() => setTick((n) => n + 1), 60 * 1000); // Check trial daily/hourly
    return () => {
      window.removeEventListener('hafalanku-pro-changed', sync);
      window.removeEventListener('storage', sync);
      window.clearInterval(interval);
    };
  }, []);

  const activateWithCode = useCallback((code: string): boolean => {
    const ok = verifyAndActivateProCode(code);
    if (ok) {
      setHasActivatedCode(true);
    }
    return ok;
  }, []);

  const setProStatusForTesting = useCallback((next: boolean) => {
    writeStoredProStatus(next);
    setHasActivatedCode(next);
  }, []);

  const isException = isExceptionEmail(userEmail);
  const daysRemaining = getTrialDaysRemaining();
  const isTrialActive = daysRemaining > 0;

  const isPro = isException || hasActivatedCode || isTrialActive;

  const canAccessFeature = useCallback(
    (feature: 'hide_verses' | 'mutasyabihat' | 'checklist' | 'reminders' | 'qari', context?: { juz?: number; qariId?: string }): boolean => {
      if (isPro) return true;

      // Juz 30 is always free for reading and checklist
      if (feature === 'checklist' && context?.juz === 30) return true;

      // Mishary Alafasy is always free
      if (
        feature === 'qari' &&
        (!context?.qariId || context.qariId === 'mishary' || context.qariId === 'ar.alafasy')
      ) {
        return true;
      }

      return false;
    },
    [isPro]
  );

  return {
    isPro,
    isException,
    hasActivatedCode,
    daysRemaining,
    isTrialActive,
    activateWithCode,
    setProStatusForTesting,
    canAccessFeature,
  };
}
