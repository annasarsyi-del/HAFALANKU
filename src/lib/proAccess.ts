import { useCallback, useEffect, useState } from 'react';

import type { AppLanguageCode } from '../i18n/types';

export const EXCEPTION_EMAILS = [
  'annas.arsyi@gmail.com',
  'ilmaanas1234@gmail.com',
];

export const TRIAL_DURATION_DAYS = 30;
export const TRIAL_DURATION_MS = TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
const INSTALL_TIME_KEY = 'hafalanku_install_time_v2';
const LEGACY_PRO_STORAGE_KEY = 'hafalanku_is_pro_v1';
const PRO_STORAGE_KEY_PREFIX = 'hafalanku_pro_code_v2:';

export interface TrialCountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  remainingMs: number;
  totalMs: number;
  progressPercent: number;
}

export const PRO_PAYMENT_LINKS = {
  lynkIdUrl: 'https://lynk.id/annasarsyi',
  paypalUrl: 'https://www.paypal.com/invoice/p/#LM7J8KKA3ZLMULCF',
} as const;

export const PRO_ACTIVATE_API_URL =
  'https://hafalanku-pro-api.annas-arsyi-089.workers.dev/api/activate';

export type ProActivationReason =
  | 'valid_api'
  | 'valid_local_fallback'
  | 'empty'
  | 'invalid'
  | 'already_used'
  | 'network_error';

export interface ProCodeVerificationResult {
  ok: boolean;
  reason: ProActivationReason;
  serverMessage?: string;
}

export function getProPaymentUrl(language: AppLanguageCode | string): string {
  return language === 'id'
    ? PRO_PAYMENT_LINKS.lynkIdUrl
    : PRO_PAYMENT_LINKS.paypalUrl;
}

export const VALID_PRO_ACTIVATION_CODES = new Set([
  'HAFALANKU-PRO',
  'PRO2026',
  'MUSHAF-PRO',
  'BERKAH-PRO',
  'HAFALANKU2026',
]);

function getScopedProStorageKey(email?: string | null): string {
  const normalized = email ? email.trim().toLowerCase() : 'guest';
  return `${PRO_STORAGE_KEY_PREFIX}${normalized || 'guest'}`;
}

export function getInstallTime(): number {
  if (typeof window === 'undefined') return Date.now();
  try {
    // Clean up legacy unscoped v1 key so non-Pro accounts are not stuck as Pro
    if (window.localStorage.getItem(LEGACY_PRO_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_PRO_STORAGE_KEY);
    }
    let t = window.localStorage.getItem(INSTALL_TIME_KEY);
    const parsed = t ? Number(t) : NaN;
    if (!t || !Number.isFinite(parsed) || parsed <= 0) {
      t = String(Date.now());
      window.localStorage.setItem(INSTALL_TIME_KEY, t);
      return Number(t);
    }
    return parsed;
  } catch {
    return Date.now();
  }
}

export function getTrialCountdownBreakdown(): TrialCountdownBreakdown {
  const install = getInstallTime();
  const endTime = install + TRIAL_DURATION_MS;
  const remainingMs = Math.max(0, endTime - Date.now());
  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, Number(((remainingMs / TRIAL_DURATION_MS) * 100).toFixed(1)))
  );

  return {
    days,
    hours,
    minutes,
    seconds,
    remainingMs,
    totalMs: TRIAL_DURATION_MS,
    progressPercent,
  };
}

export function getTrialDaysRemaining(): number {
  const { remainingMs } = getTrialCountdownBreakdown();
  if (remainingMs <= 0) return 0;
  return Math.max(1, Math.ceil(remainingMs / (1000 * 60 * 60 * 24)));
}

export function isExceptionEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return EXCEPTION_EMAILS.includes(normalized);
}

function readStoredProStatus(email?: string | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(LEGACY_PRO_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_PRO_STORAGE_KEY);
    }
    return window.localStorage.getItem(getScopedProStorageKey(email)) === 'true';
  } catch {
    return false;
  }
}

export function writeStoredProStatus(next: boolean, email?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getScopedProStorageKey(email);
    if (next) {
      window.localStorage.setItem(key, 'true');
    } else {
      window.localStorage.removeItem(key);
    }
    window.dispatchEvent(new CustomEvent('hafalanku-pro-changed'));
  } catch {
    // Ignore storage errors
  }
}

export function verifyAndActivateProCode(rawCode: string, email?: string | null): boolean {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return false;
  if (VALID_PRO_ACTIVATION_CODES.has(normalized)) {
    writeStoredProStatus(true, email);
    return true;
  }
  return false;
}

export async function verifyAndActivateProCodeAsync(
  rawCode: string,
  email?: string | null
): Promise<ProCodeVerificationResult> {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, reason: 'empty' };
  }

  try {
    const response = await fetch(PRO_ACTIVATE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ code: normalized }),
    });

    const data = await response.json().catch(() => null);

    if (
      data &&
      data.ok === true &&
      (data.valid === true || data.pro === true)
    ) {
      writeStoredProStatus(true, email);
      return { ok: true, reason: 'valid_api' };
    }

    // If server returned 5xx error and no structured validation payload, allow offline/local test fallback
    if (response.status >= 500 && !data) {
      if (VALID_PRO_ACTIVATION_CODES.has(normalized)) {
        writeStoredProStatus(true, email);
        return { ok: true, reason: 'valid_local_fallback' };
      }
      return { ok: false, reason: 'network_error' };
    }

    const rawMsg =
      typeof data?.message === 'string'
        ? data.message
        : typeof data?.error === 'string'
        ? data.error
        : '';
    const lowerMsg = rawMsg.toLowerCase();
    const isAlreadyUsed =
      data?.used === true ||
      data?.status === 'used' ||
      lowerMsg.includes('used') ||
      lowerMsg.includes('dipakai') ||
      lowerMsg.includes('digunakan') ||
      lowerMsg.includes('expired');

    return {
      ok: false,
      reason: isAlreadyUsed ? 'already_used' : 'invalid',
      serverMessage: rawMsg || undefined,
    };
  } catch {
    // Offline or network failure when calling Cloudflare Worker: fallback to local test codes
    if (VALID_PRO_ACTIVATION_CODES.has(normalized)) {
      writeStoredProStatus(true, email);
      return { ok: true, reason: 'valid_local_fallback' };
    }
    return { ok: false, reason: 'network_error' };
  }
}

export function useProAccess(userEmail?: string | null) {
  const [hasActivatedCode, setHasActivatedCode] = useState<boolean>(() =>
    readStoredProStatus(userEmail)
  );
  const [isActivating, setIsActivating] = useState<boolean>(false);
  const [, setTick] = useState(0);

  const isException = isExceptionEmail(userEmail);

  useEffect(() => {
    setHasActivatedCode(readStoredProStatus(userEmail));
    const sync = () => setHasActivatedCode(readStoredProStatus(userEmail));
    window.addEventListener('hafalanku-pro-changed', sync);
    window.addEventListener('storage', sync);
    // Tick every 1 second so the 30-day countdown (Days, Hours, Minutes, Seconds) updates live
    const interval = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => {
      window.removeEventListener('hafalanku-pro-changed', sync);
      window.removeEventListener('storage', sync);
      window.clearInterval(interval);
    };
  }, [userEmail]);

  const activateWithCode = useCallback(
    async (code: string): Promise<ProCodeVerificationResult> => {
      setIsActivating(true);
      try {
        const result = await verifyAndActivateProCodeAsync(code, userEmail);
        if (result.ok) {
          setHasActivatedCode(true);
        }
        return result;
      } finally {
        setIsActivating(false);
      }
    },
    [userEmail]
  );

  const setProStatusForTesting = useCallback(
    (next: boolean) => {
      writeStoredProStatus(next, userEmail);
      setHasActivatedCode(next);
    },
    [userEmail]
  );

  const countdown = getTrialCountdownBreakdown();
  const daysRemaining = getTrialDaysRemaining();
  const isTrialActive = countdown.remainingMs > 0;

  const isPro = isException || hasActivatedCode || isTrialActive;

  const canAccessFeature = useCallback(
    (feature: 'hide_verses' | 'mutasyabihat' | 'checklist' | 'reminders' | 'qari', context?: { juz?: number; qariId?: string }): boolean => {
      if (isPro) return true;

      // Juz 30 (and Juz 1, as Checklist Juz 2-29 is the Pro-gated feature) is free for checklist
      if (feature === 'checklist' && (context?.juz === 30 || context?.juz === 1)) {
        return true;
      }

      // Mishary Alafasy is always free
      if (
        feature === 'qari' &&
        (!context?.qariId ||
          context.qariId === 'alafasy' ||
          context.qariId === 'mishary' ||
          context.qariId === 'ar.alafasy')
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
    isActivating,
    daysRemaining,
    countdown,
    isTrialActive,
    activateWithCode,
    setProStatusForTesting,
    canAccessFeature,
  };
}
