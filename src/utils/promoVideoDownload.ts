import { getPromoVideoContent } from '../i18n/promoVideoContent';
import type { AppLanguageCode } from '../i18n/types';

export const PROMO_AUDIO_PATH = '/audio/al-hijr-9-husary.mp3';

export function getPromoVideoPath(lang: AppLanguageCode): string {
  return `/assets/promo/hafalanku-promo-${lang}.mp4`;
}

export function getPromoPosterPath(lang: AppLanguageCode): string {
  return `/assets/promo/hafalanku-promo-${lang}-poster.jpg`;
}

export function getPromoFilename(lang: AppLanguageCode): string {
  return `HAFALANKU-Promo-${lang.toUpperCase()}.mp4`;
}

const blobPromiseCache = new Map<AppLanguageCode, Promise<Blob | null>>();
const objectUrlCache = new Map<AppLanguageCode, string>();

function isValidMp4Bytes(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 100_000) return false;
  const view = new Uint8Array(buffer, 4, 4);
  // ISO BMFF MP4 signature: 'ftyp' at bytes 4..7
  return (
    view[0] === 0x66 &&
    view[1] === 0x74 &&
    view[2] === 0x79 &&
    view[3] === 0x70
  );
}

async function fetchVerifiedMp4Buffer(
  videoPath: string,
  cacheMode: RequestCache
): Promise<ArrayBuffer | null> {
  const response = await fetch(videoPath, {
    credentials: 'same-origin',
    cache: cacheMode,
    headers: {
      Accept: 'video/mp4,application/octet-stream',
    },
  });
  if (!response.ok) return null;
  const buffer = await response.arrayBuffer();
  return isValidMp4Bytes(buffer) ? buffer : null;
}

/**
 * Fetches the localized promo MP4 with same-origin credentials and verifies it is a real MP4 binary
 * (not an auth or SPA HTML redirect). Cached per language code in memory.
 */
export async function fetchPromoVideoBlob(
  lang: AppLanguageCode
): Promise<Blob | null> {
  const existing = blobPromiseCache.get(lang);
  if (existing) return existing;

  const videoPath = getPromoVideoPath(lang);
  const promise = (async () => {
    try {
      let buffer = await fetchVerifiedMp4Buffer(videoPath, 'no-cache');
      if (!buffer) {
        buffer = await fetchVerifiedMp4Buffer(videoPath, 'reload');
      }
      if (!buffer) return null;
      return new Blob([buffer], { type: 'video/mp4' });
    } catch {
      return null;
    }
  })();

  blobPromiseCache.set(lang, promise);
  const result = await promise;
  if (!result) {
    blobPromiseCache.delete(lang);
  }
  return result;
}

export async function getPromoVideoObjectUrl(
  lang: AppLanguageCode
): Promise<string | null> {
  const existing = objectUrlCache.get(lang);
  if (existing) return existing;
  const blob = await fetchPromoVideoBlob(lang);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(lang, url);
  return url;
}

export function detectDeviceBrowser() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isStandalonePWA: false,
      isChrome: false,
      needsChromeRedirect: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalonePWA =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  const isChromeIOS = /CriOS/i.test(ua);
  const isChromeStandard =
    /Chrome\//i.test(ua) && !/Edg\/|OPR\/|SamsungBrowser|DuckDuckGo/i.test(ua);
  const isChrome = (isChromeIOS || isChromeStandard) && !isStandalonePWA;

  const needsChromeRedirect = (isIOS || isAndroid) && !isChrome;

  return {
    isIOS,
    isAndroid,
    isStandalonePWA,
    isChrome,
    needsChromeRedirect,
  };
}

export function getChromeDownloadRedirectUrl(lang: AppLanguageCode): string {
  if (typeof window === 'undefined') return getPromoVideoPath(lang);
  const { isIOS, isAndroid } = detectDeviceBrowser();
  const origin = window.location.origin;
  const isHttps = window.location.protocol === 'https:';
  const query = `downloadPromo=1&lang=${encodeURIComponent(lang)}`;
  const hostAndPath = `${window.location.host}/?${query}`;

  if (isIOS) {
    return `${isHttps ? 'googlechromes' : 'googlechrome'}://${hostAndPath}`;
  }
  if (isAndroid) {
    const scheme = isHttps ? 'https' : 'http';
    return `intent://${hostAndPath}#Intent;scheme=${scheme};package=com.android.chrome;end`;
  }
  return `${origin}/?${query}`;
}

export async function triggerDirectPromoDownload(
  lang: AppLanguageCode
): Promise<boolean> {
  const filename = getPromoFilename(lang);
  const blob = await fetchPromoVideoBlob(lang);
  if (!blob) {
    return false;
  }

  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  return true;
}

/**
 * Primary download action:
 * - On iPadOS/iOS PWA/Safari or Android PWA/WebView: launches Google Chrome directly
 *   at /?downloadPromo=1&lang=<lang> where Chrome auto-downloads HAFALANKU-Promo-<LANG>.mp4.
 * - When already inside Google Chrome or Desktop browser: triggers immediate MP4 download.
 */
export async function downloadPromoViaChrome(
  lang: AppLanguageCode
): Promise<'redirected' | 'downloaded' | 'failed'> {
  const { needsChromeRedirect } = detectDeviceBrowser();
  if (needsChromeRedirect) {
    const chromeUrl = getChromeDownloadRedirectUrl(lang);
    window.location.href = chromeUrl;
    return 'redirected';
  }

  const ok = await triggerDirectPromoDownload(lang);
  return ok ? 'downloaded' : 'failed';
}

/**
 * Native Share Sheet (Save Video to Photos/Files on iPadOS/iOS) with direct download fallback.
 */
export async function shareOrSavePromoVideo(
  lang: AppLanguageCode
): Promise<'shared' | 'downloaded' | 'cancelled' | 'failed'> {
  const content = getPromoVideoContent(lang);
  const filename = getPromoFilename(lang);
  const blob = await fetchPromoVideoBlob(lang);
  if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: 'video/mp4' });
      const canShareFiles =
        typeof navigator.canShare === 'function'
          ? navigator.canShare({ files: [file] })
          : false;
      if (canShareFiles) {
        await navigator.share({
          files: [file],
          title: content.ui.shareTitle,
          text: content.ui.shareText,
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const ok = await triggerDirectPromoDownload(lang);
  return ok ? 'downloaded' : 'failed';
}

export async function copyPromoCaption(lang: AppLanguageCode): Promise<void> {
  const content = getPromoVideoContent(lang);
  const appUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const caption = [
    content.caption.intro,
    '',
    ...content.caption.bullets,
    '',
    appUrl ? content.caption.ctaWithUrl(appUrl) : content.caption.ctaNoUrl,
    content.caption.hashtags,
  ].join('\n');

  try {
    await navigator.clipboard.writeText(caption);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = caption;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}
