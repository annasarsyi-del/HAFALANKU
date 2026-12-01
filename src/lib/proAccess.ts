import { useCallback, useEffect, useState } from 'react';

/**
 * Konfigurasi Akses Pro & Pembayaran Eksternal (Mudah diatur URL & Kode Aktivasinya)
 *
 * Catatan: Sesuai pengaturan saat ini ("jadikan fitur ini gratis terlebih dahulu"),
 * `FREE_ACCESS_FOR_ALL_DEFAULT` disetel ke `true` sehingga seluruh pengguna dapat
 * mengakses Checklist 30 Juz dan Mode Uji Hafalan secara gratis.
 * Ubah `FREE_ACCESS_FOR_ALL_DEFAULT` menjadi `false` kapan saja untuk mengaktifkan
 * pembatasan Freemium (Checklist Ayat gratis khusus Juz 30, Juz 1–29 & Mode Fokus khusus Pro).
 */
export const FREE_ACCESS_FOR_ALL_DEFAULT = true;

export const PRO_PAYMENT_LINKS = {
  trakteerUrl: 'https://trakteer.id/hafalanku/tip',
  paypalMeUrl: 'https://paypal.me/hafalanku',
} as const;

export const VALID_PRO_ACTIVATION_CODES = new Set([
  'HAFALANKU-PRO',
  'PRO2026',
  'MUSHAF-PRO',
  'BERKAH-PRO',
]);

const PRO_STORAGE_KEY = 'hafalanku_is_pro_v1';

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

/**
 * Hook status akses Pro.
 * - `isPro`: `true` jika fitur dibuka gratis (`FREE_ACCESS_FOR_ALL_DEFAULT`) atau kode Pro telah diaktifkan.
 * - `hasActivatedCode`: `true` jika pengguna sudah memasukkan kode aktivasi Pro di perangkat ini.
 */
export function useProAccess() {
  const [hasActivatedCode, setHasActivatedCode] = useState<boolean>(() =>
    readStoredProStatus()
  );

  useEffect(() => {
    const sync = () => setHasActivatedCode(readStoredProStatus());
    window.addEventListener('hafalanku-pro-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('hafalanku-pro-changed', sync);
      window.removeEventListener('storage', sync);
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

  const isPro = FREE_ACCESS_FOR_ALL_DEFAULT || hasActivatedCode;

  return {
    isPro,
    hasActivatedCode,
    isFreeForAllMode: FREE_ACCESS_FOR_ALL_DEFAULT,
    activateWithCode,
    setProStatusForTesting,
  };
}
