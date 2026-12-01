import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Menu,
  Mic,
  RefreshCw,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ALL_PAGES,
  ALL_SURAHS,
  getArabicJuzName,
  getSurahDisplayName,
  JUZ_START_PAGE,
  normalizeArabicSearch,
  normalizeSearchText,
  PAGE_BY_NUM,
  SURAH_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  murottalAudioEngine,
  type MurottalEngineSnapshot,
  type TilawahAyahRepeatTarget,
  type TilawahRangeRepeatTarget,
  type TilawahSurahRange,
} from '../lib/murottalAudioEngine';
import {
  cacheQcfV2Font,
  formatArabicSurahTitle,
  getOrFetchOfficialMushafPage,
  getQcfFontFamily,
  getQcfFontUrl,
  mushafOfflineManager,
  purgeCorruptLegacyMushafCaches,
  QCF_FONT_CACHE_NAME,
  readQcfFontFromIDB,
  type QcfLineWord,
  type QcfMushafPageData,
} from '../lib/mushafOfflineDb';
import {
  murottalOfflineManager,
  tafsirOfflineManager,
} from '../lib/offlineMediaDb';
import type { PageProgress } from '../types/quran';
import {
  resolveFluentAyahSet,
  resolveMemorizedAyahSet,
} from '../utils/hafalanProgress';
import { MushafAudioPlayerBar } from './MushafAudioPlayerBar';
import {
  MushafAyahLongPressMenu,
  type AyahLongPressTarget,
} from './MushafAyahLongPressMenu';
import {
  MushafBookFlipStage,
  type BookFlipState,
} from './MushafBookFlipStage';
import { MushafPageScrubber } from './MushafPageScrubber';
import { MushafTafsirDrawer } from './MushafTafsirDrawer';
import {
  MushafWordMeaningPopover,
  type MushafWordLongPressTarget,
} from './MushafWordMeaningPopover';
import { MushafAyahSearchSection } from './MushafAyahSearchSection';
import {
  enrichAyahSearchIndexText,
  resolveSearchedWordPositionsInAyah,
  toArabicSkeleton,
  type AyahSearchMatch,
} from '../lib/mushafAyahSearch';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';
import {
  advanceRecitationAlignment,
  buildPageVerseSpans,
  createEmptyRecitationAlignmentState,
  findCrossPageRecitationMatch,
  getWebSpeechRecognitionConstructor,
  toArabicRecitationPhonetic,
  type CrossPageRecitationMatch,
  type MushafPageWordItem,
  type RecitationAlignmentState,
  type WebSpeechRecognitionErrorEvent,
  type WebSpeechRecognitionEvent,
  type WebSpeechRecognitionInstance,
} from '../lib/mushafRecitationTracker';

/* ============================================================================
 * Constants & Helpers
 * ============================================================================ */

type MemorizationTestMode = 'normal' | 'first_words' | 'hide_all';

const pageCache = new Map<number, QcfMushafPageData>();
const inflightPageRequests = new Map<number, Promise<QcfMushafPageData>>();
const loadedQcfFonts = new Set<string>();
const inflightQcfFonts = new Map<string, Promise<boolean>>();

const BASMALAH_TEXT = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
// Exact QCF V2 (QCF_P001) code_v2 glyphs of Al-Fatihah 1:1 excluding the end medallion (\uFC45)
const AL_FATIHAH_BASMALAH_FALLBACK_CODE_V2: readonly string[] = [
  '\uFC41',
  '\uFC42',
  '\uFC43',
  '\uFC44',
];

function getAlFatihahBasmalahWords(): string[] {
  const page1 = pageCache.get(1);
  if (page1) {
    const words: string[] = [];
    for (const slot of page1.lines) {
      if (slot.kind !== 'text') continue;
      for (const word of slot.words) {
        if (
          word.surahId === 1 &&
          word.ayahNumber === 1 &&
          word.charType !== 'end' &&
          word.codeV2
        ) {
          words.push(word.codeV2);
        }
      }
    }
    if (words.length > 0) return words;
  }
  return [...AL_FATIHAH_BASMALAH_FALLBACK_CODE_V2];
}

const LONG_PRESS_MOVE_TOLERANCE_PX = 10;

function isAppleMobileOrTablet(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function estimateArabicWordRecitationMs(textUthmani: string): number {
  const cleaned = cleanUthmanicText(textUthmani).replace(
    /[\u064B-\u065F\u0670]/g,
    ''
  );
  const baseChars = Math.max(1, cleaned.replace(/\s+/g, '').length);
  return Math.min(1150, Math.max(400, 320 + baseChars * 85));
}

type MushafViewportMode =
  | 'phone-portrait'
  | 'phone-landscape'
  | 'tablet-portrait'
  | 'tablet-landscape';

/**
 * Responsive viewport layout hook:
 * - Portrait / Vertical (w <= h): ALWAYS 1 page!
 *   - >= 600px wide (tablet/iPad portrait & narrow vertical desktop windows): centered proportional single-page book frame ('tablet-portrait')
 *   - < 600px wide (phone portrait): full-screen single page ('phone-portrait')
 * - Landscape / Horizontal (w > h): 2-page RTL open-book spread
 *   - Tablet / Desktop Landscape: centered 2-page RTL book spread ('tablet-landscape')
 *   - Phone Landscape (w >= 560): compact 2-page RTL book spread ('phone-landscape')
 */
function useMushafViewportMode(): MushafViewportMode {
  const computeMode = (): MushafViewportMode => {
    if (typeof window === 'undefined') return 'phone-portrait';
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w <= h) {
      return w >= 600 ? 'tablet-portrait' : 'phone-portrait';
    }
    const minDim = Math.min(w, h);
    if ((minDim >= 600 && w >= 768) || (w >= 900 && h >= 520)) {
      return 'tablet-landscape';
    }
    if (w >= 560) return 'phone-landscape';
    return 'phone-portrait';
  };

  const [mode, setMode] = useState<MushafViewportMode>(computeMode);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setMode(computeMode());
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  return mode;
}

/**
 * Dynamically loads the page-specific QCF V2 WOFF2 font offline-first via IDB / Cache Storage.
 */
function ensureQcfV2Font(pageNumber: number): Promise<boolean> {
  const clamped = Math.max(1, Math.min(604, pageNumber));
  const family = getQcfFontFamily(clamped);

  if (loadedQcfFonts.has(family) || typeof document === 'undefined') {
    return Promise.resolve(true);
  }

  const existing = inflightQcfFonts.get(family);
  if (existing) return existing;

  const url = getQcfFontUrl(clamped);

  const promise = (async (): Promise<boolean> => {
    try {
      if (typeof FontFace !== 'undefined') {
        let fontBuffer: ArrayBuffer | undefined;

        const idbBuffer = await readQcfFontFromIDB(clamped);
        if (idbBuffer) {
          fontBuffer = idbBuffer;
        }

        if (!fontBuffer && typeof caches !== 'undefined') {
          try {
            const cache = await caches.open(QCF_FONT_CACHE_NAME);
            const cachedRes = await cache.match(url);
            if (cachedRes && cachedRes.ok && cachedRes.type !== 'opaque') {
              const arr = await cachedRes.arrayBuffer();
              if (arr.byteLength >= 1024) {
                fontBuffer = arr;
              }
            }
          } catch {
            // Fall through to network check
          }
        }

        if (!fontBuffer) {
          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            return false;
          }
          const cachedResult = await cacheQcfV2Font(clamped);
          fontBuffer = cachedResult.buffer;
        }

        if (fontBuffer) {
          const face = new FontFace(family, fontBuffer, {
            weight: '400',
            style: 'normal',
            display: 'block',
          });
          const loadedFace = await face.load();
          document.fonts.add(loadedFace);
          loadedQcfFonts.add(family);
          return true;
        }

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return false;
        }

        const face = new FontFace(family, `url('${url}') format('woff2')`, {
          weight: '400',
          style: 'normal',
          display: 'block',
        });
        const loadedFace = await face.load();
        document.fonts.add(loadedFace);
      } else {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return false;
        }
        const styleId = `qcf-v2-font-${family}`;
        if (!document.getElementById(styleId)) {
          const styleEl = document.createElement('style');
          styleEl.id = styleId;
          styleEl.textContent = `@font-face { font-family: '${family}'; src: url('${url}') format('woff2'); font-weight: 400; font-style: normal; font-display: block; }`;
          document.head.appendChild(styleEl);
        }
        if (document.fonts?.load) {
          await document.fonts.load(`20px "${family}"`);
        }
      }

      loadedQcfFonts.add(family);
      return true;
    } catch {
      return false;
    } finally {
      inflightQcfFonts.delete(family);
    }
  })();

  inflightQcfFonts.set(family, promise);
  return promise;
}

const SURAH_START_PAGE: Record<number, number> = (() => {
  const map: Record<number, number> = {};
  for (const pg of ALL_PAGES) {
    for (const ay of pg.a) {
      if (ay.n === 1 && map[ay.s] === undefined) {
        map[ay.s] = pg.p;
      }
    }
  }
  return map;
})();

async function fetchMushafPage(pageNumber: number): Promise<QcfMushafPageData> {
  const clamped = Math.max(1, Math.min(604, pageNumber));

  const memCached = pageCache.get(clamped);
  if (memCached) return memCached;

  const existing = inflightPageRequests.get(clamped);
  if (existing) return existing;

  const promise = (async (): Promise<QcfMushafPageData> => {
    const pageData = await getOrFetchOfficialMushafPage(clamped);
    pageCache.set(clamped, pageData);
    void mushafOfflineManager.refreshStats();
    return pageData;
  })();

  inflightPageRequests.set(clamped, promise);
  try {
    return await promise;
  } finally {
    inflightPageRequests.delete(clamped);
  }
}

interface LoadedPageState {
  data: QcfMushafPageData | null;
  isLoading: boolean;
  isQcfFontLoaded: boolean;
  isUsingFallbackFont: boolean;
  isBasmalahFontLoaded: boolean;
  fontReadyVersion: number;
  errorMessage: string | null;
}

function useMushafPageLoader(
  targetPageNumber: number | null,
  reloadNonce: number,
  isOnline: boolean
): LoadedPageState {
  const { t } = useLanguage();
  const [data, setData] = useState<QcfMushafPageData | null>(() =>
    targetPageNumber ? (pageCache.get(targetPageNumber) ?? null) : null
  );
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    targetPageNumber ? !pageCache.has(targetPageNumber) : false
  );
  const [isQcfFontLoaded, setIsQcfFontLoaded] = useState<boolean>(() =>
    targetPageNumber
      ? loadedQcfFonts.has(getQcfFontFamily(targetPageNumber))
      : false
  );
  const [isUsingFallbackFont, setIsUsingFallbackFont] =
    useState<boolean>(false);
  const [isBasmalahFontLoaded, setIsBasmalahFontLoaded] = useState<boolean>(() =>
    loadedQcfFonts.has(getQcfFontFamily(1))
  );
  const [fontReadyVersion, setFontReadyVersion] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    if (!targetPageNumber) {
      setData(null);
      setIsLoading(false);
      setHasError(false);
      return;
    }

    let cancelled = false;
    const family = getQcfFontFamily(targetPageNumber);
    const basmalahFamily = getQcfFontFamily(1);
    const cachedPage = pageCache.get(targetPageNumber);
    const fontAlreadyReady = loadedQcfFonts.has(family);
    const basmalahFontAlreadyReady = loadedQcfFonts.has(basmalahFamily);

    setIsBasmalahFontLoaded(basmalahFontAlreadyReady);

    if (cachedPage && fontAlreadyReady) {
      setData(cachedPage);
      setIsQcfFontLoaded(true);
      setIsUsingFallbackFont(false);
      setIsLoading(false);
      setHasError(false);
    } else {
      // Wait for both page data AND QCF V2 font decision together so the page never
      // renders in fallback font first and shifts ayah positions when QCF V2 loads
      setData(cachedPage ?? null);
      setIsQcfFontLoaded(fontAlreadyReady);
      setIsLoading(true);
      setHasError(false);
    }

    if (!basmalahFontAlreadyReady) {
      void ensureQcfV2Font(1).then((ready) => {
        if (cancelled || !ready) return;
        setIsBasmalahFontLoaded(true);
        setFontReadyVersion((v) => v + 1);
      });
    }

    if (targetPageNumber !== 1 && !pageCache.has(1)) {
      void fetchMushafPage(1)
        .then(() => {
          if (cancelled) return;
          setFontReadyVersion((v) => v + 1);
        })
        .catch(() => {});
    }

    Promise.all([
      fetchMushafPage(targetPageNumber),
      ensureQcfV2Font(targetPageNumber),
    ])
      .then(([loadedData, qcfReady]) => {
        if (cancelled) return;
        setData(loadedData);
        setIsQcfFontLoaded(qcfReady);
        setIsUsingFallbackFont(!qcfReady);
        if (targetPageNumber === 1 && qcfReady) {
          setIsBasmalahFontLoaded(true);
        }
        setFontReadyVersion((v) => v + 1);
        setIsLoading(false);
        setHasError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setIsLoading(false);
        setHasError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [targetPageNumber, reloadNonce, isOnline]);

  return {
    data,
    isLoading,
    isQcfFontLoaded,
    isUsingFallbackFont,
    isBasmalahFontLoaded,
    fontReadyVersion,
    errorMessage: hasError ? t.mushafReader.pageLoadError : null,
  };
}

/* ============================================================================
 * Ayah Marker Button:
 * - Short Click / Tap -> Opens Mushaf Tafsir Drawer directly
 * - Long-Press (~500ms) -> Opens Hafal / Lancar / Tilawah quick menu
 * ============================================================================ */

interface AyahEndMarkerProps {
  pageNumber: number;
  endMarker: QcfLineWord;
  useFallbackFont: boolean;
  isActive: boolean;
  isFluent: boolean;
  isMemorized: boolean;
  onTap: (pageNumber: number, surahId: number, ayahNumber: number) => void;
  onLongPress: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number,
    anchorX: number,
    anchorY: number
  ) => void;
}

const AyahEndMarker: React.FC<AyahEndMarkerProps> = React.memo(
  ({
    endMarker,
    useFallbackFont,
    isActive,
    isFluent,
    isMemorized,
  }) => {
    // Pure crisp ink color on the native QCF V2 ayah medallion — non-interactive per specification
    const endColorClass = isActive
      ? 'text-[#4A1D24] bg-[#EADDC0]/75 rounded-sm'
      : isFluent
        ? 'text-[#9C7A3C]'
        : isMemorized
          ? 'text-[#4A1D24]'
          : 'text-[#7C6335]';

    return (
      <span
        data-no-flip-drag="true"
        className={`mushaf-qcf-end shrink-0 select-none ${endColorClass} ${
          useFallbackFont ? 'text-[0.82em]' : ''
        }`}
      >
        {useFallbackFont
          ? `﴿${toArabicIndicDigits(endMarker.ayahNumber)}﴾`
          : endMarker.codeV2}
      </span>
    );
  }
);

AyahEndMarker.displayName = 'AyahEndMarker';

/* ============================================================================
 * Mushaf Word Span with Long-Press Word Meaning (~450ms)
 * ============================================================================ */

interface MushafWordTokenProps {
  pageNumber: number;
  word: QcfLineWord;
  renderedGlyph: string;
  useFallbackFont: boolean;
  isCurrentRecitedWord?: boolean;
  className: string;
  onShortClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
}

const MushafWordToken: React.FC<MushafWordTokenProps> = React.memo(
  ({
    pageNumber,
    word,
    renderedGlyph,
    useFallbackFont,
    isCurrentRecitedWord = false,
    className,
    onShortClick,
    onLongPressWord,
  }) => {
    const timerRef = useRef<number | null>(null);
    const startPosRef = useRef<{ x: number; y: number } | null>(null);
    const triggeredRef = useRef(false);

    const clearTimer = useCallback(() => {
      if (timerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => clearTimer();
    }, [clearTimer]);

    const handlePointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      clearTimer();
      triggeredRef.current = false;
      const clientX = e.clientX;
      const clientY = e.clientY;
      startPosRef.current = { x: clientX, y: clientY };

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        triggeredRef.current = true;
        if (
          typeof navigator !== 'undefined' &&
          typeof navigator.vibrate === 'function'
        ) {
          try {
            navigator.vibrate(16);
          } catch {
            // Ignore vibration restrictions
          }
        }
        onLongPressWord({
          pageNumber,
          surahId: word.surahId,
          ayahNumber: word.ayahNumber,
          wordPosition: word.wordPosition,
          verseWordCount: word.verseWordCount,
          textUthmani: word.textUthmani,
          codeV2: word.codeV2,
          useFallbackFont,
          anchorX: clientX,
          anchorY: clientY,
        });
      }, 450);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
      if (!startPosRef.current || timerRef.current === null) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;
      if (Math.hypot(dx, dy) > LONG_PRESS_MOVE_TOLERANCE_PX) {
        clearTimer();
      }
    };

    const handlePointerEnd = () => {
      clearTimer();
      startPosRef.current = null;
    };

    const handleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
      if (triggeredRef.current) {
        e.stopPropagation();
        e.preventDefault();
        triggeredRef.current = false;
        return;
      }
      if (onShortClick) {
        onShortClick(e);
      }
    };

    const wordTokenKey = `${word.surahId}:${word.ayahNumber}:${word.wordPosition}`;

    return (
      <span
        data-word-token-key={wordTokenKey}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        className={`${
          isCurrentRecitedWord ? 'relative z-20 ' : 'relative z-10 '
        }${className}`}
      >
        {renderedGlyph}
      </span>
    );
  }
);

MushafWordToken.displayName = 'MushafWordToken';

/* ============================================================================
 * Smooth Gliding "Liquid Glass" Active Word Capsule Overlay
 * - Ultra-transparent background with 10px backdrop-filter blur behind z-10/z-20 text
 *   so harakat, waqaf marks, and Arabic letters stay 100% sharp and legible
 * - 1px specular white rim + soft ambient shadow
 * - Smoothly glides from word to word (including across line breaks) via transform/size transition
 * ============================================================================ */

interface MushafGlidingLiquidGlassPillProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  activeWordKey: string | null;
  fontVersion: number;
}

const MushafGlidingLiquidGlassPill: React.FC<MushafGlidingLiquidGlassPillProps> =
  React.memo(({ stageRef, activeWordKey, fontVersion }) => {
    const [rect, setRect] = useState<{
      x: number;
      y: number;
      width: number;
      height: number;
    } | null>(null);

    useLayoutEffect(() => {
      if (!activeWordKey || !stageRef.current) {
        setRect(null);
        return;
      }

      const stageEl = stageRef.current;
      let observedWordEl: HTMLElement | null = null;

      const measure = () => {
        const currentStage = stageRef.current;
        if (!currentStage) return;
        const wordEl = currentStage.querySelector<HTMLElement>(
          `[data-word-token-key="${activeWordKey}"]`
        );
        if (!wordEl) {
          setRect(null);
          return;
        }
        observedWordEl = wordEl;

        const stageBox = currentStage.getBoundingClientRect();
        const wordBox = wordEl.getBoundingClientRect();
        if (stageBox.width <= 0 || wordBox.width <= 0) return;

        const scaleX =
          currentStage.offsetWidth > 0
            ? stageBox.width / currentStage.offsetWidth
            : 1;
        const scaleY =
          currentStage.offsetHeight > 0
            ? stageBox.height / currentStage.offsetHeight
            : 1;

        const padX = 10;
        const padY = 4;

        const rawX = (wordBox.left - stageBox.left) / (scaleX || 1) - padX;
        const rawY = (wordBox.top - stageBox.top) / (scaleY || 1) - padY;
        const rawW = wordBox.width / (scaleX || 1) + padX * 2;
        const rawH = wordBox.height / (scaleY || 1) + padY * 2;

        setRect((prev) => {
          if (
            prev &&
            Math.abs(prev.x - rawX) < 0.5 &&
            Math.abs(prev.y - rawY) < 0.5 &&
            Math.abs(prev.width - rawW) < 0.5 &&
            Math.abs(prev.height - rawH) < 0.5
          ) {
            return prev;
          }
          return {
            x: rawX,
            y: rawY,
            width: rawW,
            height: rawH,
          };
        });
      };

      measure();
      const rafId = window.requestAnimationFrame(measure);
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => measure())
          : null;
      if (ro) {
        ro.observe(stageEl);
        if (observedWordEl) {
          ro.observe(observedWordEl);
        }
      }
      window.addEventListener('resize', measure);

      return () => {
        window.cancelAnimationFrame(rafId);
        ro?.disconnect();
        window.removeEventListener('resize', measure);
      };
    }, [activeWordKey, fontVersion, stageRef]);

    if (!rect || !activeWordKey) return null;

    return (
      <div
        aria-hidden="true"
        data-liquid-glass-word-pill="true"
        data-active-word-key={activeWordKey}
        className="pointer-events-none select-none absolute top-0 left-0 z-[5] rounded-full overflow-hidden"
        style={{
          transform: `translate3d(${rect.x.toFixed(1)}px, ${rect.y.toFixed(1)}px, 0)`,
          width: `${rect.width.toFixed(1)}px`,
          height: `${rect.height.toFixed(1)}px`,
          background:
            'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.24) 54%, rgba(237, 226, 255, 0.36) 100%)',
          backdropFilter: 'blur(12px) saturate(165%) brightness(1.04)',
          WebkitBackdropFilter: 'blur(12px) saturate(165%) brightness(1.04)',
          border: '1px solid rgba(255, 255, 255, 0.94)',
          boxShadow:
            '0 8px 22px -4px rgba(36, 28, 21, 0.15), 0 2px 8px rgba(109, 40, 217, 0.11), 0 0 0 0.5px rgba(255, 255, 255, 0.82), inset 0 1.5px 2px rgba(255, 255, 255, 0.98), inset 0 -1px 2px rgba(139, 92, 246, 0.18)',
          willChange: 'transform, width, height',
          transition:
            'transform 185ms cubic-bezier(0.22, 1, 0.36, 1), width 185ms cubic-bezier(0.22, 1, 0.36, 1), height 185ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease-out',
        }}
      >
        {/* Specular top rim light reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-[1px] h-[44%] rounded-full"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0) 100%)',
          }}
        />
      </div>
    );
  });

MushafGlidingLiquidGlassPill.displayName = 'MushafGlidingLiquidGlassPill';

/* ============================================================================
 * Single Exact Madinah Mushaf Line Row (QCF V2 Native Glyphs, Justified RTL)
 * ============================================================================ */

interface MushafTextLineProps {
  pageNumber: number;
  words: QcfLineWord[];
  centered: boolean;
  pageFontFamily: string;
  useFallbackFont: boolean;
  fontVersion: number | null;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  searchMatchedWordKeys?: Set<string>;
  recitedWordKeys?: Set<string>;
  currentRecitedWordKey?: string | null;
  onTapWordDuringRecitation?: (wordTokenKey: string) => void;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  onToggleRevealAyah?: (ayahKey: string) => void;
  memorizedAyahSet?: Set<string>;
  fluentAyahSet?: Set<string>;
  onTapAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onLongPressAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number,
    anchorX: number,
    anchorY: number
  ) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
}

interface LineTokenGroup {
  key: string;
  word?: QcfLineWord;
  endMarker?: QcfLineWord;
}

const MushafTextLine: React.FC<MushafTextLineProps> = ({
  pageNumber,
  words,
  centered,
  pageFontFamily,
  useFallbackFont,
  fontVersion,
  activeAyahKey,
  activeWordKey,
  searchMatchedWordKeys,
  recitedWordKeys,
  currentRecitedWordKey,
  onTapWordDuringRecitation,
  testMode,
  revealedAyahs,
  onToggleRevealAyah,
  memorizedAyahSet,
  fluentAyahSet,
  onTapAyahMarker,
  onLongPressAyahMarker,
  onLongPressWord,
}) => {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [fontScale, setFontScale] = useState(1);
  const [isSparseLine, setIsSparseLine] = useState(false);

  const groups = useMemo<LineTokenGroup[]>(() => {
    const result: LineTokenGroup[] = [];
    for (let i = 0; i < words.length; i++) {
      const current = words[i];
      if (current.charType === 'end') {
        const prev = result[result.length - 1];
        if (prev && !prev.endMarker) {
          prev.endMarker = current;
        } else {
          result.push({
            key: `end-${current.dedupeKey}`,
            endMarker: current,
          });
        }
      } else {
        result.push({
          key: `w-${current.dedupeKey}`,
          word: current,
        });
      }
    }
    return result;
  }, [words]);

  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!el) return;

    const measure = () => {
      const prevFontSize = el.style.fontSize;
      el.style.fontSize = '1em';

      const available = el.clientWidth;
      const elRectWidth = el.getBoundingClientRect().width;
      if (available > 0 && elRectWidth <= 4) {
        el.style.fontSize = prevFontSize;
        return;
      }
      const transformScaleX =
        elRectWidth > 4 && Math.abs(elRectWidth - available) > 1
          ? available / elRectWidth
          : 1;
      const computedPx = parseFloat(window.getComputedStyle(el).fontSize) || 18;
      const children = Array.from(el.children) as HTMLElement[];

      let totalContentWidth = 0;
      for (const child of children) {
        totalContentWidth +=
          child.getBoundingClientRect().width * transformScaleX;
      }

      const minGapPx =
        computedPx * (centered ? 0.14 : useFallbackFont ? 0.14 : 0.045);
      const needed = Math.max(
        totalContentWidth + Math.max(0, children.length - 1) * minGapPx,
        el.scrollWidth
      );

      el.style.fontSize = prevFontSize;

      if (available > 0 && needed > available) {
        const nextScale = Math.max(0.45, (available - 1.5) / needed);
        setFontScale((prev) =>
          Math.abs(prev - nextScale) > 0.006 ? nextScale : prev
        );
        setIsSparseLine(false);
      } else {
        setFontScale((prev) => (prev !== 1 ? 1 : prev));
        // Avoid wide hollow gaps when a non-centered partial line has very few words
        const sparse =
          !centered &&
          available > 0 &&
          children.length > 1 &&
          totalContentWidth < available * 0.62;
        setIsSparseLine((prev) => (prev !== sparse ? sparse : prev));
      }
    };

    measure();
    const rafId = window.requestAnimationFrame(() => measure());
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measure())
        : null;
    if (ro) ro.observe(el);

    if (typeof document !== 'undefined' && document.fonts) {
      void document.fonts.ready.then(() => measure());
      const handleFontsLoaded = () => measure();
      document.fonts.addEventListener?.('loadingdone', handleFontsLoaded);
      return () => {
        window.cancelAnimationFrame(rafId);
        ro?.disconnect();
        document.fonts.removeEventListener?.('loadingdone', handleFontsLoaded);
      };
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [groups, centered, pageFontFamily, fontVersion, useFallbackFont]);

  const useJustify = !centered && groups.length > 1 && !isSparseLine;
  const qcfFontStyle = useMemo<React.CSSProperties>(
    () => ({
      fontFamily: useFallbackFont
        ? "'Amiri Quran', 'Amiri', 'Traditional Arabic', serif"
        : `'${pageFontFamily}', 'Amiri Quran', 'Amiri', serif`,
      fontSize: fontScale < 0.995 ? `${fontScale.toFixed(3)}em` : undefined,
    }),
    [pageFontFamily, fontScale, useFallbackFont]
  );

  return (
    <div className="mushaf-line-row">
      <div
        ref={rowRef}
        dir="rtl"
        lang="ar"
        className={`mushaf-line-text text-[#241C15] ${
          centered
            ? 'mushaf-line-text--centered'
            : useJustify
              ? 'mushaf-line-text--justified'
              : 'mushaf-line-text--natural-rtl'
        } ${useFallbackFont ? 'mushaf-line-text--fallback' : ''}`}
        style={qcfFontStyle}
      >
        {groups.map((group) => {
          const endKey = group.endMarker
            ? `${group.endMarker.surahId}:${group.endMarker.ayahNumber}`
            : null;
          const wordKey = group.word
            ? `${group.word.surahId}:${group.word.ayahNumber}`
            : null;
          const wordTokenKey = group.word
            ? `${group.word.surahId}:${group.word.ayahNumber}:${group.word.wordPosition}`
            : null;
          const isExactWordSelected =
            activeWordKey !== null && wordTokenKey === activeWordKey;
          const isSearchMatchedWord =
            wordTokenKey !== null &&
            (searchMatchedWordKeys?.has(wordTokenKey) ?? false);
          const isRecitedWord =
            wordTokenKey !== null &&
            (recitedWordKeys?.has(wordTokenKey) ?? false);
          const isCurrentRecitedWord =
            wordTokenKey !== null &&
            currentRecitedWordKey !== null &&
            wordTokenKey === currentRecitedWordKey;
          const isWordHighlighted =
            isExactWordSelected ||
            (activeAyahKey !== null && wordKey === activeAyahKey);
          const isEndActive =
            activeAyahKey !== null && endKey === activeAyahKey;
          const isEndFluent = endKey
            ? (fluentAyahSet?.has(endKey) ?? false)
            : false;
          const isEndMemorized = endKey
            ? (memorizedAyahSet?.has(endKey) ?? false)
            : false;

          const isAyahRevealed = wordKey ? revealedAyahs.has(wordKey) : false;
          const isWordHiddenByTest = (() => {
            if (
              !group.word ||
              testMode === 'normal' ||
              isAyahRevealed ||
              isRecitedWord ||
              isCurrentRecitedWord
            ) {
              return false;
            }
            if (testMode === 'hide_all') {
              return true;
            }
            const visibleHeadWords = group.word.verseWordCount >= 4 ? 2 : 1;
            return group.word.wordPosition > visibleHeadWords;
          })();
          const isPeekRevealed =
            testMode !== 'normal' && isAyahRevealed && group.word !== undefined;

          const markerEl = group.endMarker ? (
            <AyahEndMarker
              pageNumber={pageNumber}
              endMarker={group.endMarker}
              useFallbackFont={useFallbackFont}
              isActive={isEndActive}
              isFluent={isEndFluent}
              isMemorized={isEndMemorized}
              onTap={onTapAyahMarker}
              onLongPress={onLongPressAyahMarker}
            />
          ) : null;

          // Intercept click on words when Uji Hafalan (hide mode) is active OR when Voice Recitation Mic is active (to jump starting word)
          const handleWordClick =
            onTapWordDuringRecitation && wordTokenKey
              ? (e: React.MouseEvent<HTMLSpanElement>) => {
                  e.stopPropagation();
                  onTapWordDuringRecitation(wordTokenKey);
                }
              : testMode !== 'normal' &&
                  (isWordHiddenByTest || isPeekRevealed) &&
                  wordKey &&
                  onToggleRevealAyah
                ? (e: React.MouseEvent<HTMLSpanElement>) => {
                    e.stopPropagation();
                    onToggleRevealAyah(wordKey);
                  }
                : undefined;

          // Zero horizontal padding (no px-0.5) so highlighting, purple recited ink, or Liquid Glass capsule never shifts line width or ayah position
          const wordVisualClass = isWordHiddenByTest
            ? 'blur-[5.5px] opacity-35 hover:opacity-55 cursor-pointer select-none'
            : isExactWordSelected
              ? 'rounded bg-[#4A1D24]/15 ring-1 ring-[#4A1D24]/40 text-[#4A1D24]'
              : isCurrentRecitedWord
                ? 'text-[#1A140F] cursor-pointer'
                : isRecitedWord
                  ? 'text-[#5B21B6] cursor-pointer'
                  : isSearchMatchedWord
                    ? 'rounded-full bg-[radial-gradient(ellipse_at_center,rgba(246,196,69,0.68)_0%,rgba(246,196,69,0.28)_62%,transparent_100%)] shadow-[0_0_16px_5px_rgba(246,196,69,0.42)] text-[#4A1D24]'
                    : isWordHighlighted
                      ? 'rounded bg-[#EADDC0]/90 text-[#4A1D24]'
                      : isPeekRevealed
                        ? 'rounded bg-[#E6EFE9]/85 text-[#1F4E3A] cursor-pointer'
                        : onTapWordDuringRecitation
                          ? 'cursor-pointer'
                          : '';

          const renderedWordGlyph = group.word
            ? useFallbackFont
              ? group.word.textUthmani || group.word.codeV2
              : group.word.codeV2
            : '';

          if (group.word && markerEl) {
            return (
              <span
                key={group.key}
                className="inline-flex shrink-0 items-center gap-[0.02em] whitespace-nowrap overflow-visible"
              >
                <MushafWordToken
                  pageNumber={pageNumber}
                  word={group.word}
                  renderedGlyph={renderedWordGlyph}
                  useFallbackFont={useFallbackFont}
                  isCurrentRecitedWord={isCurrentRecitedWord}
                  onShortClick={handleWordClick}
                  onLongPressWord={onLongPressWord}
                  className={`mushaf-qcf-word transition-colors duration-150 ${wordVisualClass}`}
                />
                {markerEl}
              </span>
            );
          }

          if (group.word) {
            return (
              <MushafWordToken
                key={group.key}
                pageNumber={pageNumber}
                word={group.word}
                renderedGlyph={renderedWordGlyph}
                useFallbackFont={useFallbackFont}
                isCurrentRecitedWord={isCurrentRecitedWord}
                onShortClick={handleWordClick}
                onLongPressWord={onLongPressWord}
                className={`mushaf-qcf-word inline-block shrink-0 transition-colors duration-150 ${wordVisualClass}`}
              />
            );
          }

          return (
            <span
              key={group.key}
              className="inline-flex shrink-0 items-center whitespace-nowrap overflow-visible"
            >
              {markerEl}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * Surah Opening Basmalah Line (Exact QCF_P001 Al-Fatihah 1:1 Calligraphy, No Ayah #)
 * ============================================================================ */

interface MushafBasmalahLineProps {
  useBasmalahFallback: boolean;
  fontVersion: number;
}

const MushafBasmalahLine: React.FC<MushafBasmalahLineProps> = React.memo(
  ({ useBasmalahFallback, fontVersion }) => {
    const rowRef = useRef<HTMLDivElement | null>(null);
    const [fontScale, setFontScale] = useState(1);
    const basmalahFontFamily = getQcfFontFamily(1);

    const basmalahWords = getAlFatihahBasmalahWords();
    const basmalahWordsKey = basmalahWords.join('');

    useLayoutEffect(() => {
      const el = rowRef.current;
      if (!el) return;

      const measure = () => {
        const prevFontSize = el.style.fontSize;
        el.style.fontSize = '1em';

        const available = el.clientWidth;
        const elRectWidth = el.getBoundingClientRect().width;
        if (available > 0 && elRectWidth <= 4) {
          el.style.fontSize = prevFontSize;
          return;
        }
        const transformScaleX =
          elRectWidth > 4 && Math.abs(elRectWidth - available) > 1
            ? available / elRectWidth
            : 1;
        const computedPx = parseFloat(window.getComputedStyle(el).fontSize) || 18;
        const children = Array.from(el.children) as HTMLElement[];

        let totalContentWidth = 0;
        for (const child of children) {
          totalContentWidth +=
            child.getBoundingClientRect().width * transformScaleX;
        }

        const minGapPx = computedPx * 0.14;
        const needed = Math.max(
          totalContentWidth + Math.max(0, children.length - 1) * minGapPx,
          el.scrollWidth
        );

        el.style.fontSize = prevFontSize;

        if (available > 0 && needed > available) {
          const nextScale = Math.max(0.45, (available - 1.5) / needed);
          setFontScale((prev) =>
            Math.abs(prev - nextScale) > 0.006 ? nextScale : prev
          );
        } else {
          setFontScale((prev) => (prev !== 1 ? 1 : prev));
        }
      };

      measure();
      const rafId = window.requestAnimationFrame(() => measure());
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => measure())
          : null;
      if (ro) ro.observe(el);

      if (typeof document !== 'undefined' && document.fonts) {
        void document.fonts.ready.then(() => measure());
        const handleFontsLoaded = () => measure();
        document.fonts.addEventListener?.('loadingdone', handleFontsLoaded);
        return () => {
          window.cancelAnimationFrame(rafId);
          ro?.disconnect();
          document.fonts.removeEventListener?.(
            'loadingdone',
            handleFontsLoaded
          );
        };
      }

      return () => {
        window.cancelAnimationFrame(rafId);
        ro?.disconnect();
      };
    }, [basmalahWordsKey, fontVersion, useBasmalahFallback]);

    const basmalahStyle = useMemo<React.CSSProperties>(
      () => ({
        fontFamily: useBasmalahFallback
          ? "'Amiri Quran', 'Amiri', 'Traditional Arabic', serif"
          : `'${basmalahFontFamily}', 'Amiri Quran', 'Amiri', serif`,
        fontSize: fontScale < 0.995 ? `${fontScale.toFixed(3)}em` : undefined,
      }),
      [basmalahFontFamily, fontScale, useBasmalahFallback]
    );

    return (
      <div className="mushaf-line-row">
        <div
          ref={rowRef}
          dir="rtl"
          lang="ar"
          className={`mushaf-line-text text-[#241C15] mushaf-line-text--centered ${
            useBasmalahFallback ? 'mushaf-line-text--fallback' : ''
          }`}
          style={basmalahStyle}
        >
          {useBasmalahFallback ? (
            <span className="mushaf-qcf-word inline-block shrink-0">
              {BASMALAH_TEXT}
            </span>
          ) : (
            basmalahWords.map((glyph, idx) => (
              <span
                key={`basmalah-w-${idx}`}
                className="mushaf-qcf-word inline-block shrink-0"
              >
                {glyph}
              </span>
            ))
          )}
        </div>
      </div>
    );
  }
);

MushafBasmalahLine.displayName = 'MushafBasmalahLine';

/* ============================================================================
 * Book Flip Easing Helpers & Dynamic Incoming Page Loader Wrapper
 * ============================================================================ */

const easeBookTurnFull = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeBookSettle = (t: number): number => 1 - Math.pow(1 - t, 3);

/* ============================================================================
 * Single Ornate Page Column (Used in both 1-Page Mobile and 2-Page Spread)
 * ============================================================================ */

interface MushafPageColumnProps {
  pageNum: number;
  position: 'single' | 'right' | 'left';
  compactLandscape?: boolean;
  bookSpread?: boolean;
  loaded: LoadedPageState;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  searchMatchedWordKeys?: Set<string>;
  recitedWordKeys?: Set<string>;
  currentRecitedWordKey?: string | null;
  onTapWordDuringRecitation?: (wordTokenKey: string) => void;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  memorizedAyahSet: Set<string>;
  fluentAyahSet: Set<string>;
  isDraggingPage: boolean;
  dragOffsetX: number;
  onRetry: () => void;
  onToggleRevealAyah: (ayahKey: string) => void;
  onTapAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onLongPressAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number,
    anchorX: number,
    anchorY: number
  ) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
  isRecitationListening?: boolean;
  onToggleVoiceRecitation?: () => void;
}

const MushafPageColumn: React.FC<MushafPageColumnProps> = React.memo(
  ({
    pageNum,
    position,
    compactLandscape = false,
    bookSpread = false,
    loaded,
    activeAyahKey,
    activeWordKey,
    searchMatchedWordKeys,
    recitedWordKeys,
    currentRecitedWordKey,
    onTapWordDuringRecitation,
    testMode,
    revealedAyahs,
    memorizedAyahSet,
    fluentAyahSet,
    isDraggingPage,
    dragOffsetX,
    onRetry,
    onToggleRevealAyah,
    onTapAyahMarker,
    onLongPressAyahMarker,
    onLongPressWord,
    isRecitationListening,
    onToggleVoiceRecitation,
  }) => {
    const { t } = useLanguage();
    const sheetFontFamily = getQcfFontFamily(pageNum);
    const fallbackPage = PAGE_BY_NUM[pageNum];
    const resolvedData =
      (loaded.data?.pageNumber === pageNum ? loaded.data : null) ??
      pageCache.get(pageNum) ??
      null;

    const primarySurahId =
      resolvedData?.primarySurahId ?? fallbackPage?.s?.[0] ?? 1;
    const juzNum = resolvedData?.juz ?? fallbackPage?.j ?? 1;
    const frameArabicSurah = formatArabicSurahTitle(
      SURAH_BY_NUM[primarySurahId]?.ar,
      primarySurahId
    );
    const frameArabicJuz = getArabicJuzName(juzNum);

    const isFontSettled =
      loadedQcfFonts.has(sheetFontFamily) ||
      (loaded.data?.pageNumber === pageNum &&
        !loaded.isLoading &&
        (loaded.isQcfFontLoaded || loaded.isUsingFallbackFont));

    const showLoading =
      (!resolvedData || !isFontSettled) &&
      (loaded.isLoading || !loaded.errorMessage);
    const showError = Boolean(loaded.errorMessage) && !resolvedData;
    const useFallback =
      !loadedQcfFonts.has(sheetFontFamily) && loaded.isUsingFallbackFont;
    const useBasmalahFallback =
      !loadedQcfFonts.has(getQcfFontFamily(1)) && !loaded.isBasmalahFontLoaded;

    // Authentic Madinah spread corner placement:
    // - Spread Right Page (odd): Juz on OUTER right, Surah on INNER left
    // - Spread Left Page (even): Juz on OUTER left, Surah on INNER right
    // - Single Page: Surah on right, Juz on left (matches existing layout)
    const leftCornerText =
      position === 'right' ? frameArabicSurah : frameArabicJuz;
    const rightCornerText =
      position === 'right' ? frameArabicJuz : frameArabicSurah;

    const outerPaddingClass = compactLandscape
      ? position === 'right'
        ? 'py-1.5 pr-2 pl-2.5'
        : 'py-1.5 pl-2 pr-2.5'
      : bookSpread
        ? position === 'right'
          ? 'py-2.5 pr-3 pl-3.5'
          : 'py-2.5 pl-3 pr-3.5'
        : position === 'single'
          ? 'p-1.5 sm:p-2'
          : position === 'right'
            ? 'py-1.5 pr-1.5 pl-0.5 sm:py-2 sm:pr-2 sm:pl-1'
            : 'py-1.5 pl-1.5 pr-0.5 sm:py-2 sm:pl-2 sm:pr-1';

    const linesStageRef = useRef<HTMLDivElement | null>(null);

    return (
      <div
        className={`relative flex flex-1 min-w-0 h-full flex-col bg-[#F6F1E7] ${outerPaddingClass} box-border overflow-hidden`}
      >
        {/* Thin Double Ornamental Border (#D8CBB8) */}
        <div
          className={`flex flex-1 min-h-0 flex-col border-[#D8CBB8] box-border overflow-hidden ${
            compactLandscape
              ? 'rounded-[8px] border p-[2px]'
              : 'rounded-[12px] border-[1.5px] p-[3px]'
          }`}
        >
          <div
            className={`relative flex flex-1 min-h-0 flex-col border border-[#D8CBB8] box-border overflow-hidden ${
              compactLandscape ? 'rounded-[6px]' : 'rounded-[9px]'
            }`}
          >
            {/* Corner Ornaments */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 right-1 leading-none text-[#B8A282] select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-1 leading-none text-[#B8A282] select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-1 leading-none text-[#B8A282] select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 left-1 leading-none text-[#B8A282] select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>

            {/* Top Running Header */}
            <div
              dir="ltr"
              className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#D8CBB8] overflow-visible ${
                compactLandscape
                  ? 'h-[22px] px-3.5'
                  : 'px-3.5 py-0.5 sm:py-1 gap-3'
              }`}
            >
              <span
                dir="rtl"
                lang="ar"
                className={`font-arabic text-[#241C15]/90 whitespace-nowrap overflow-visible ${
                  compactLandscape
                    ? 'text-[10.5px] leading-[1.35]'
                    : 'text-xs sm:text-sm leading-[1.7]'
                }`}
              >
                {leftCornerText}
              </span>

              {/* Active Mic Indicator Capsule (Positioned on Right Page / Single Page in the Center between Surah name and Juz name) */}
              {isRecitationListening &&
                (position === 'right' || position === 'single') && (
                  <div className="flex min-w-0 items-center gap-1 sm:gap-2 rounded-full bg-[#1E1B4B]/92 backdrop-blur-xl border border-purple-500/40 px-2 sm:px-3 py-0.5 shadow-[0_4px_16px_rgba(109,40,217,0.35)] text-purple-100 text-[10px] sm:text-xs font-medium z-10">
                    <span className="flex h-2 w-2 relative shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
                    </span>
                    <span className="truncate max-w-[125px] sm:max-w-[205px]">
                      {t.mushafReader.recitationListening ??
                        'Mendengarkan bacaan (Ikuti ayat per kata)...'}
                    </span>
                    <div className="flex items-center gap-0.5 ml-0.5 h-3 shrink-0">
                      <span className="w-0.5 h-full bg-amber-300 animate-pulse rounded-full" />
                      <span className="w-0.5 h-2/3 bg-purple-300 animate-bounce rounded-full" />
                      <span className="w-0.5 h-full bg-amber-300 animate-pulse rounded-full" />
                    </div>
                    {onToggleVoiceRecitation && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleVoiceRecitation();
                        }}
                        className="ml-0.5 sm:ml-1 text-[9px] sm:text-[10px] font-bold bg-white/20 hover:bg-white/30 px-1.5 py-0.2 rounded-full text-white cursor-pointer shrink-0"
                      >
                        {t.mushafReader.recitationStop ?? 'Berhenti'}
                      </button>
                    )}
                  </div>
                )}

              <span
                dir="rtl"
                lang="ar"
                className={`font-arabic text-[#241C15] whitespace-nowrap shrink-0 overflow-visible ${
                  compactLandscape
                    ? 'text-[10.5px] leading-[1.35]'
                    : 'text-xs sm:text-sm leading-[1.7]'
                }`}
              >
                {rightCornerText}
              </span>
            </div>

            {/* 15-Line QCF V2 Mushaf Stage */}
            <div className="mushaf-lines-container">
              {showLoading ? (
                <div
                  aria-busy="true"
                  aria-label={t.mushafReader.loadingPageAria(pageNum)}
                  className="mushaf-lines-stage"
                >
                  {Array.from({ length: 15 }, (_, idx) => (
                    <div key={idx} className="mushaf-line-row">
                      <div
                        className={`h-3 rounded bg-[#DFD5BE] animate-pulse ${
                          idx === 0 || idx === 14
                            ? 'w-4/5 mx-auto opacity-80'
                            : idx % 2 === 1
                              ? 'w-[96%] mx-auto opacity-90'
                              : 'w-full'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              ) : showError ? (
                <div className="flex h-full w-full flex-col items-center justify-center text-center py-6 px-4 space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4A1D24]/10 text-[#4A1D24]">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <p className="max-w-sm text-sm font-medium text-[#4A1D24]/85 leading-relaxed">
                    {loaded.errorMessage}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRetry();
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#4A1D24] px-5 py-2 text-xs font-semibold text-[#F7F2E7] shadow-sm transition-transform active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{t.mushafReader.reloadPageBtn}</span>
                  </button>
                </div>
              ) : (
                <div
                  ref={linesStageRef}
                  dir="rtl"
                  lang="ar"
                  className={`mushaf-lines-stage relative ${
                    position === 'single'
                      ? 'mushaf-lines-stage--portrait-dense'
                      : ''
                  } ${
                    resolvedData?.isOpeningFrame
                      ? 'mushaf-lines-stage--opening'
                      : ''
                  } ${isDraggingPage ? 'select-none transition-none!' : ''}`}
                  style={{
                    transform:
                      dragOffsetX !== 0
                        ? `translate3d(${dragOffsetX.toFixed(1)}px, 0, 0)`
                        : undefined,
                  }}
                >
                  <MushafGlidingLiquidGlassPill
                    stageRef={linesStageRef}
                    activeWordKey={currentRecitedWordKey ?? null}
                    fontVersion={loaded.fontReadyVersion}
                  />
                  {(resolvedData?.lines ?? []).map((slot) => {
                    if (slot.kind === 'surah_header') {
                      const surahInfo = SURAH_BY_NUM[slot.surahId];
                      const arabicTitle = formatArabicSurahTitle(
                        surahInfo?.ar,
                        slot.surahId
                      );
                      return (
                        <div
                          key={`line-${pageNum}-${slot.lineNumber}-hdr-${slot.surahId}`}
                          className="mushaf-line-row justify-center"
                        >
                          <div
                            className={`flex h-[88%] w-full items-center justify-between gap-2 border border-[#D8CBB8] bg-gradient-to-r from-[#EFE6D2] via-[#FAF6EB] to-[#EFE6D2] shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] overflow-visible ${
                              compactLandscape
                                ? 'rounded-md px-2'
                                : 'rounded-lg px-3'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`text-[#9E824B] select-none shrink-0 ${
                                compactLandscape ? 'text-[8px]' : 'text-[10px]'
                              }`}
                            >
                              ❁
                            </span>
                            <span
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-[0.86em] font-bold leading-[1.4] text-[#241C15] text-center whitespace-nowrap overflow-visible"
                            >
                              {arabicTitle}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`text-[#9E824B] select-none shrink-0 ${
                                compactLandscape ? 'text-[8px]' : 'text-[10px]'
                              }`}
                            >
                              ❁
                            </span>
                          </div>
                        </div>
                      );
                    }

                    if (slot.kind === 'basmalah') {
                      return (
                        <MushafBasmalahLine
                          key={`line-${pageNum}-${slot.lineNumber}-basmalah-${slot.surahId}`}
                          useBasmalahFallback={useBasmalahFallback}
                          fontVersion={loaded.fontReadyVersion}
                        />
                      );
                    }

                    if (slot.kind === 'empty') {
                      return (
                        <div
                          key={`line-${pageNum}-${slot.lineNumber}-empty`}
                          aria-hidden="true"
                          className="mushaf-line-row mushaf-line-row--empty select-none"
                        >
                          &nbsp;
                        </div>
                      );
                    }

                    return (
                      <MushafTextLine
                        key={`line-${pageNum}-${slot.lineNumber}`}
                        pageNumber={pageNum}
                        words={slot.words}
                        centered={slot.centered}
                        pageFontFamily={sheetFontFamily}
                        useFallbackFont={useFallback}
                        fontVersion={loaded.fontReadyVersion}
                        activeAyahKey={activeAyahKey}
                        activeWordKey={activeWordKey}
                        searchMatchedWordKeys={searchMatchedWordKeys}
                        recitedWordKeys={recitedWordKeys}
                        currentRecitedWordKey={currentRecitedWordKey}
                        onTapWordDuringRecitation={onTapWordDuringRecitation}
                        testMode={testMode}
                        revealedAyahs={revealedAyahs}
                        onToggleRevealAyah={onToggleRevealAyah}
                        memorizedAyahSet={memorizedAyahSet}
                        fluentAyahSet={fluentAyahSet}
                        onTapAyahMarker={onTapAyahMarker}
                        onLongPressAyahMarker={onLongPressAyahMarker}
                        onLongPressWord={onLongPressWord}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Centered Arabic Page Number */}
            <div
              className={`border-t border-[#D8CBB8] flex shrink-0 items-center justify-center ${
                compactLandscape ? 'h-[20px] px-2' : 'px-3 py-0.5'
              }`}
            >
              <div
                className={`inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#FAF6EB] shadow-2xs ${
                  compactLandscape ? 'gap-1 px-2 py-[1px]' : 'gap-1.5 px-3 py-0.5'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`text-[#9E824B] ${
                    compactLandscape ? 'text-[7px]' : 'text-[9px]'
                  }`}
                >
                  ❖
                </span>
                <span
                  className={`font-arabic font-bold text-[#241C15] leading-none pt-0.5 ${
                    compactLandscape ? 'text-[11px]' : 'text-sm sm:text-base'
                  }`}
                >
                  {toArabicIndicDigits(pageNum)}
                </span>
                <span
                  aria-hidden="true"
                  className={`text-[#9E824B] ${
                    compactLandscape ? 'text-[7px]' : 'text-[9px]'
                  }`}
                >
                  ❖
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

MushafPageColumn.displayName = 'MushafPageColumn';

interface DynamicFlipPageColumnProps {
  pageNum: number;
  position: 'single' | 'right' | 'left';
  compactLandscape?: boolean;
  bookSpread?: boolean;
  reloadNonce: number;
  isOnline: boolean;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  searchMatchedWordKeys?: Set<string>;
  recitedWordKeys?: Set<string>;
  currentRecitedWordKey?: string | null;
  onTapWordDuringRecitation?: (wordTokenKey: string) => void;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  getMemorizedSetForPage: (pageNum: number) => Set<string>;
  getFluentSetForPage: (pageNum: number) => Set<string>;
  onRetry: () => void;
  onToggleRevealAyah: (ayahKey: string) => void;
  onTapAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onLongPressAyahMarker: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number,
    anchorX: number,
    anchorY: number
  ) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
  isRecitationListening?: boolean;
  onToggleVoiceRecitation?: () => void;
}

const DynamicFlipPageColumn: React.FC<DynamicFlipPageColumnProps> = React.memo(
  ({
    pageNum,
    position,
    compactLandscape,
    bookSpread,
    reloadNonce,
    isOnline,
    activeAyahKey,
    activeWordKey,
    searchMatchedWordKeys,
    recitedWordKeys,
    currentRecitedWordKey,
    onTapWordDuringRecitation,
    testMode,
    revealedAyahs,
    getMemorizedSetForPage,
    getFluentSetForPage,
    onRetry,
    onToggleRevealAyah,
    onTapAyahMarker,
    onLongPressAyahMarker,
    onLongPressWord,
    isRecitationListening,
    onToggleVoiceRecitation,
  }) => {
    const loaded = useMushafPageLoader(pageNum, reloadNonce, isOnline);
    const memorizedAyahSet = useMemo(
      () => getMemorizedSetForPage(pageNum),
      [getMemorizedSetForPage, pageNum]
    );
    const fluentAyahSet = useMemo(
      () => getFluentSetForPage(pageNum),
      [getFluentSetForPage, pageNum]
    );

    return (
      <MushafPageColumn
        pageNum={pageNum}
        position={position}
        compactLandscape={compactLandscape}
        bookSpread={bookSpread}
        loaded={loaded}
        activeAyahKey={activeAyahKey}
        activeWordKey={activeWordKey}
        searchMatchedWordKeys={searchMatchedWordKeys}
        recitedWordKeys={recitedWordKeys}
        currentRecitedWordKey={currentRecitedWordKey}
        onTapWordDuringRecitation={onTapWordDuringRecitation}
        testMode={testMode}
        revealedAyahs={revealedAyahs}
        memorizedAyahSet={memorizedAyahSet}
        fluentAyahSet={fluentAyahSet}
        isDraggingPage={false}
        dragOffsetX={0}
        onRetry={onRetry}
        onToggleRevealAyah={onToggleRevealAyah}
        onTapAyahMarker={onTapAyahMarker}
        onLongPressAyahMarker={onLongPressAyahMarker}
        onLongPressWord={onLongPressWord}
        isRecitationListening={isRecitationListening}
        onToggleVoiceRecitation={onToggleVoiceRecitation}
      />
    );
  }
);

DynamicFlipPageColumn.displayName = 'DynamicFlipPageColumn';

/* ============================================================================
 * Main Component: Full-Viewport Responsive Madinah Mushaf Reader (QCF V2)
 * ============================================================================ */

interface LiquidGlassMushafReaderProps {
  pageNumber: number;
  isBookmarked?: boolean;
  bookmarkedPages?: Set<number>;
  progressMap?: Record<number, PageProgress>;
  isPageMemorized?: boolean;
  isPageFluent?: boolean;
  memorizedAyahSet?: Set<string>;
  fluentAyahSet?: Set<string>;
  isChromeVisible?: boolean;
  onChromeVisibleChange?: (visible: boolean) => void;
  stats?: {
    memorized: number;
    fluent: number;
  };
  isQuickJumpOpen?: boolean;
  onQuickJumpOpenChange?: (open: boolean) => void;
  onQuickJumpSelectPage?: (pageNumber: number) => void;
  onToggleBookmark?: (pageNumber: number) => void;
  onToggleAyahMemorized?: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onToggleAyahFluent?: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onTogglePageMemorized?: (pageNumber: number) => void;
  onTogglePageFluent?: (pageNumber: number) => void;
  onOpenEdgeMenu?: () => void;
  onSelectPage: (pageNumber: number) => void;
  onSelectAyah?: (surahNumber: number, ayahNumber: number) => void;
}

export const LiquidGlassMushafReader: React.FC<
  LiquidGlassMushafReaderProps
> = ({
  pageNumber,
  isBookmarked = false,
  bookmarkedPages,
  progressMap,
  isPageMemorized = false,
  isPageFluent = false,
  memorizedAyahSet,
  fluentAyahSet,
  isChromeVisible: controlledChromeVisible,
  onChromeVisibleChange,
  isQuickJumpOpen: controlledQuickJumpOpen,
  onQuickJumpOpenChange,
  onQuickJumpSelectPage,
  onToggleBookmark,
  onToggleAyahMemorized,
  onToggleAyahFluent,
  onTogglePageMemorized,
  onTogglePageFluent,
  onOpenEdgeMenu,
  onSelectPage,
}) => {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();
  const prefersReducedMotion = useReducedMotion();
  const viewportMode = useMushafViewportMode();
  const isPhoneLandscape = viewportMode === 'phone-landscape';
  const isTabletLandscape = viewportMode === 'tablet-landscape';
  const isTabletPortrait = viewportMode === 'tablet-portrait';
  const isSpreadMode = isTabletLandscape || isPhoneLandscape;

  // Compute displayed pages:
  // - Two-page spread (RTL): Right = odd page (e.g. Hal. 1), Left = even page (e.g. Hal. 2)
  // - Single page: Right = pageNumber, Left = null
  const rightPageNum = isSpreadMode
    ? pageNumber % 2 === 1
      ? pageNumber
      : Math.max(1, pageNumber - 1)
    : pageNumber;
  const leftPageNum =
    isSpreadMode && rightPageNum + 1 <= 604 ? rightPageNum + 1 : null;

  // In 2-page spread mode, track which page of the spread the bottom page-status buttons target
  const [spreadActionPage, setSpreadActionPage] = useState<number>(pageNumber);
  useEffect(() => {
    setSpreadActionPage(
      isSpreadMode
        ? pageNumber === leftPageNum
          ? leftPageNum
          : rightPageNum
        : pageNumber
    );
  }, [isSpreadMode, leftPageNum, pageNumber, rightPageNum]);

  // Controlled / uncontrolled chrome visibility (defaults false = clean full-screen Mushaf)
  const [uncontrolledChromeVisible, setUncontrolledChromeVisible] =
    useState(false);
  const isChromeVisible =
    controlledChromeVisible ?? uncontrolledChromeVisible;
  const setIsChromeVisible = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved =
        typeof next === 'function' ? next(isChromeVisible) : next;
      if (onChromeVisibleChange) {
        onChromeVisibleChange(resolved);
      } else {
        setUncontrolledChromeVisible(resolved);
      }
    },
    [isChromeVisible, onChromeVisibleChange]
  );

  const displayAnchor = isSpreadMode ? rightPageNum : pageNumber;

  const [reloadNonce, setReloadNonce] = useState(0);

  // Load right (primary) and left (secondary in spread) pages in parallel
  const rightLoaded = useMushafPageLoader(rightPageNum, reloadNonce, isOnline);
  const leftLoaded = useMushafPageLoader(leftPageNum, reloadNonce, isOnline);

  const isAnyUsingFallbackFont =
    rightLoaded.isUsingFallbackFont ||
    !rightLoaded.isBasmalahFontLoaded ||
    (leftPageNum !== null &&
      (leftLoaded.isUsingFallbackFont || !leftLoaded.isBasmalahFontLoaded));

  // Auto-upgrade from Uthmani offline fallback to QCF V2 when back online
  useEffect(() => {
    if (isOnline && isAnyUsingFallbackFont) {
      setReloadNonce((n) => n + 1);
    }
  }, [isOnline, isAnyUsingFallbackFont]);

  // Purge legacy/corrupted caches once on mount
  useEffect(() => {
    void purgeCorruptLegacyMushafCaches();
  }, []);

  // Preload neighbor pages + QCF V2 fonts for instant zero-FOUT page turns
  useEffect(() => {
    const neighbors = new Set<number>();
    if (isSpreadMode) {
      if (rightPageNum + 2 <= 604) neighbors.add(rightPageNum + 2);
      if (rightPageNum + 3 <= 604) neighbors.add(rightPageNum + 3);
      if (rightPageNum - 2 >= 1) neighbors.add(rightPageNum - 2);
      if (rightPageNum - 1 >= 1) neighbors.add(rightPageNum - 1);
    } else {
      if (pageNumber < 604) neighbors.add(pageNumber + 1);
      if (pageNumber > 1) neighbors.add(pageNumber - 1);
      if (pageNumber + 2 <= 604 && isOnline) neighbors.add(pageNumber + 2);
    }

    for (const neighbor of neighbors) {
      void fetchMushafPage(neighbor).catch(() => {});
      void ensureQcfV2Font(neighbor).catch(() => {});
    }
  }, [isSpreadMode, rightPageNum, pageNumber, isOnline]);

  // Resolve memorized / fluent ayah sets for BOTH pages in spread mode
  const getMemorizedSetForPage = useCallback(
    (pNum: number): Set<string> => {
      if (progressMap) {
        const pg = PAGE_BY_NUM[pNum];
        if (pg) return resolveMemorizedAyahSet(pg, progressMap[pNum]);
      }
      return pNum === pageNumber ? (memorizedAyahSet ?? new Set()) : new Set();
    },
    [memorizedAyahSet, pageNumber, progressMap]
  );

  const getFluentSetForPage = useCallback(
    (pNum: number): Set<string> => {
      if (progressMap) {
        const pg = PAGE_BY_NUM[pNum];
        if (pg) return resolveFluentAyahSet(pg, progressMap[pNum]);
      }
      return pNum === pageNumber ? (fluentAyahSet ?? new Set()) : new Set();
    },
    [fluentAyahSet, pageNumber, progressMap]
  );

  const rightMemorizedSet = useMemo(
    () => getMemorizedSetForPage(rightPageNum),
    [getMemorizedSetForPage, rightPageNum]
  );
  const rightFluentSet = useMemo(
    () => getFluentSetForPage(rightPageNum),
    [getFluentSetForPage, rightPageNum]
  );
  const leftMemorizedSet = useMemo(
    () => (leftPageNum ? getMemorizedSetForPage(leftPageNum) : new Set<string>()),
    [getMemorizedSetForPage, leftPageNum]
  );
  const leftFluentSet = useMemo(
    () => (leftPageNum ? getFluentSetForPage(leftPageNum) : new Set<string>()),
    [getFluentSetForPage, leftPageNum]
  );

  // Quick Jump modal & top popovers state
  const [uncontrolledQuickJumpOpen, setUncontrolledQuickJumpOpen] =
    useState(false);
  const isQuickJumpOpen =
    controlledQuickJumpOpen ?? uncontrolledQuickJumpOpen;
  const setIsQuickJumpOpen = useCallback(
    (open: boolean) => {
      if (onQuickJumpOpenChange) {
        onQuickJumpOpenChange(open);
      } else {
        setUncontrolledQuickJumpOpen(open);
      }
    },
    [onQuickJumpOpenChange]
  );
  const [quickJumpTab, setQuickJumpTab] = useState<'surah' | 'juz' | 'page'>(
    'surah'
  );
  const [quickSurahFilter, setQuickSurahFilter] = useState('');
  const [quickPageInput, setQuickPageInput] = useState('');
  const [isPageJumpPopoverOpen, setIsPageJumpPopoverOpen] = useState(false);

  // Mode Uji Hafalan (Blur Ayat & Tap blurred words to peek)
  const [testMode, setTestMode] = useState<MemorizationTestMode>('normal');
  const [revealedAyahs, setRevealedAyahs] = useState<Set<string>>(
    () => new Set()
  );
  const [isTestModePopoverOpen, setIsTestModePopoverOpen] = useState(false);

  // Close top popovers automatically when chrome hides
  useEffect(() => {
    if (!isChromeVisible) {
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);
    }
  }, [isChromeVisible]);

  // Long-press ayah menu, word meaning popover, search-highlighted ayah, & In-page Tafsir drawer state
  const [longPressTarget, setLongPressTarget] =
    useState<AyahLongPressTarget | null>(null);
  const [wordMeaningTarget, setWordMeaningTarget] =
    useState<MushafWordLongPressTarget | null>(null);
  const [searchHighlightedAyah, setSearchHighlightedAyah] = useState<{
    pageNumber: number;
    surahId: number;
    ayahNumber: number;
    query: string;
  } | null>(null);
  const lastLongPressTsRef = useRef(0);
  const [tafsirTargetAyah, setTafsirTargetAyah] = useState<{
    pageNumber: number;
    surahId: number;
    ayahNumber: number;
  } | null>(null);

  // Voice Recitation Word-by-Word Tracker State (Web Speech API `ar-SA` + tablet fallback)
  const [isRecitationListening, setIsRecitationListening] = useState(false);
  const [recitedWordKeys, setRecitedWordKeys] = useState<Set<string>>(
    () => new Set()
  );
  const [currentRecitedWordKey, setCurrentRecitedWordKey] = useState<
    string | null
  >(null);
  const [recitationError, setRecitationError] = useState<string | null>(null);
  const speechRecognitionRef = useRef<WebSpeechRecognitionInstance | null>(
    null
  );
  const tabletAudioStreamRef = useRef<MediaStream | null>(null);
  const tabletAudioContextRef = useRef<AudioContext | null>(null);
  const tabletAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const tabletSilentGainRef = useRef<GainNode | null>(null);
  const tabletAnalyserRef = useRef<AnalyserNode | null>(null);
  const tabletAnimationFrameRef = useRef<number | null>(null);
  const speechRestartTimerRef = useRef<number | null>(null);
  const speechSessionIdRef = useRef<number>(0);
  const shouldKeepListeningRef = useRef(false);
  const committedAlignmentRef = useRef<RecitationAlignmentState>(
    createEmptyRecitationAlignmentState()
  );
  const segmentBaseAlignmentRef = useRef<
    Map<number, RecitationAlignmentState>
  >(new Map());
  const segmentTokenOffsetRef = useRef<Map<number, number>>(new Map());
  const cumulativeRecitedKeysRef = useRef<Set<string>>(new Set());
  const displayedRecitedKeysRef = useRef<Set<string>>(new Set());
  const displayedCurrentWordKeyRef = useRef<string | null>(null);
  const wordStepQueueRef = useRef<string[]>([]);
  const recitationDebounceTimerRef = useRef<number | null>(null);
  const pageTurnTimerRef = useRef<number | null>(null);
  const lastWordCommitTsRef = useRef<number>(0);
  const pendingCrossPageJumpRef = useRef<CrossPageRecitationMatch | null>(null);
  const pendingPageContinuationRef = useRef<{
    targetPage: number;
    continuingAyahKey: string | null;
    carryOverTokens: string[];
    segmentIndex: number;
    consumedTokenCount: number;
    isContinuingVerse: boolean;
  } | null>(null);
  const pendingPageTurnAfterQueueRef = useRef<{
    targetPage: number;
    continuingAyahKey: string | null;
    carryOverTokens: string[];
    segmentIndex: number;
    consumedTokenCount: number;
    isContinuingVerse: boolean;
  } | null>(null);
  const lastCrossPageJumpTsRef = useRef<number>(0);
  const onSelectPageRef = useRef(onSelectPage);
  useEffect(() => {
    onSelectPageRef.current = onSelectPage;
  }, [onSelectPage]);

  // Interactive physical book page-flip state & animation controller
  const [isDraggingPage, setIsDraggingPage] = useState(false);
  const [flipState, setFlipState] = useState<BookFlipState | null>(null);
  const flipStateRef = useRef<BookFlipState | null>(null);
  const flipAnimRafRef = useRef<number | null>(null);
  const pendingCommitAnchorRef = useRef<number | null>(null);
  const bookContainerRef = useRef<HTMLDivElement | null>(null);

  const updateFlipState = useCallback((next: BookFlipState | null) => {
    flipStateRef.current = next;
    setFlipState(next);
  }, []);

  const cancelFlipAnimation = useCallback(() => {
    if (flipAnimRafRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(flipAnimRafRef.current);
      flipAnimRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelFlipAnimation();
  }, [cancelFlipAnimation]);

  // Cancel any stale flip animation if orientation / spread mode changes mid-turn
  useEffect(() => {
    cancelFlipAnimation();
    updateFlipState(null);
  }, [isSpreadMode, cancelFlipAnimation, updateFlipState]);

  // Cancel active flip if page jumps externally (Quick Jump, Scrubber, Audio Auto-Advance)
  useEffect(() => {
    if (pendingCommitAnchorRef.current === displayAnchor) {
      pendingCommitAnchorRef.current = null;
      return;
    }
    if (flipStateRef.current) {
      cancelFlipAnimation();
      updateFlipState(null);
    }
  }, [displayAnchor, cancelFlipAnimation, updateFlipState]);

  const preloadSpreadAnchor = useCallback(
    (anchor: number) => {
      void fetchMushafPage(anchor).catch(() => {});
      void ensureQcfV2Font(anchor).catch(() => {});
      if (isSpreadMode && anchor + 1 <= 604) {
        void fetchMushafPage(anchor + 1).catch(() => {});
        void ensureQcfV2Font(anchor + 1).catch(() => {});
      }
    },
    [isSpreadMode]
  );

  const animateBookFlip = useCallback(
    (
      initialState: BookFlipState,
      targetProgress: 0 | 1,
      durationMs: number
    ) => {
      cancelFlipAnimation();
      const startProgress = initialState.progress;
      const useFullEase = startProgress <= 0.005 && targetProgress === 1;
      const startTime =
        typeof performance !== 'undefined' ? performance.now() : Date.now();

      const tick = (now: number) => {
        const elapsed = Math.max(0, now - startTime);
        const rawT = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = useFullEase
          ? easeBookTurnFull(rawT)
          : easeBookSettle(rawT);
        const nextProgress =
          startProgress + (targetProgress - startProgress) * eased;

        if (rawT >= 1) {
          flipAnimRafRef.current = null;
          if (targetProgress === 1) {
            pendingCommitAnchorRef.current = initialState.toAnchor;
            onSelectPage(initialState.toAnchor);
          }
          updateFlipState(null);
          return;
        }

        updateFlipState({ ...initialState, progress: nextProgress });
        flipAnimRafRef.current = window.requestAnimationFrame(tick);
      };

      updateFlipState(initialState);
      flipAnimRafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelFlipAnimation, onSelectPage, updateFlipState]
  );

  // Navigation helpers (RTL-aware, 2-page step in spread mode, 1-page step in single mode)
  const goToPage = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(604, target));
      if (clamped === pageNumber) return;
      cancelFlipAnimation();
      updateFlipState(null);
      onSelectPage(clamped);
    },
    [pageNumber, onSelectPage, cancelFlipAnimation, updateFlipState]
  );

  const selectPageFromQuickJump = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(604, target));
      if (onQuickJumpSelectPage) {
        cancelFlipAnimation();
        updateFlipState(null);
        onQuickJumpSelectPage(clamped);
      } else {
        goToPage(clamped);
        setIsQuickJumpOpen(false);
      }
    },
    [
      goToPage,
      onQuickJumpSelectPage,
      setIsQuickJumpOpen,
      cancelFlipAnimation,
      updateFlipState,
    ]
  );

  const canGoNext = isSpreadMode ? rightPageNum + 2 <= 604 : pageNumber < 604;
  const canGoPrev = isSpreadMode ? rightPageNum > 1 : pageNumber > 1;

  const triggerStepFlip = useCallback(
    (direction: 1 | -1) => {
      const currentFlip = flipStateRef.current;

      if (prefersReducedMotion) {
        if (direction === 1 && canGoNext) {
          goToPage(isSpreadMode ? rightPageNum + 2 : pageNumber + 1);
        } else if (direction === -1 && canGoPrev) {
          goToPage(isSpreadMode ? Math.max(1, rightPageNum - 2) : pageNumber - 1);
        }
        return;
      }

      if (currentFlip) {
        cancelFlipAnimation();
        if (currentFlip.direction === direction) {
          // Commit the in-flight turn immediately and launch the next spread flip cleanly
          const nextBase = currentFlip.toAnchor;
          pendingCommitAnchorRef.current = nextBase;
          onSelectPage(nextBase);

          const nextTarget =
            direction === 1
              ? isSpreadMode
                ? nextBase + 2 <= 604
                  ? nextBase + 2
                  : null
                : nextBase < 604
                  ? nextBase + 1
                  : null
              : isSpreadMode
                ? nextBase > 1
                  ? Math.max(1, nextBase - 2)
                  : null
                : nextBase > 1
                  ? nextBase - 1
                  : null;

          if (nextTarget === null) {
            updateFlipState(null);
            return;
          }

          preloadSpreadAnchor(nextTarget);
          const nextFlip: BookFlipState = {
            direction,
            fromAnchor: nextBase,
            toAnchor: nextTarget,
            progress: 0,
            isSpread: isSpreadMode,
          };
          animateBookFlip(nextFlip, 1, 440);
          return;
        }

        // Reversing direction mid-flip smoothly returns to the prior spread
        const settleBackDur = Math.max(
          180,
          Math.round(currentFlip.progress * 360)
        );
        animateBookFlip(currentFlip, 0, settleBackDur);
        return;
      }

      const fromAnchor = isSpreadMode ? rightPageNum : pageNumber;
      const toAnchor =
        direction === 1
          ? isSpreadMode
            ? fromAnchor + 2 <= 604
              ? fromAnchor + 2
              : null
            : fromAnchor < 604
              ? fromAnchor + 1
              : null
          : isSpreadMode
            ? fromAnchor > 1
              ? Math.max(1, fromAnchor - 2)
              : null
            : fromAnchor > 1
              ? fromAnchor - 1
              : null;

      if (toAnchor === null) return;

      preloadSpreadAnchor(toAnchor);
      const nextFlip: BookFlipState = {
        direction,
        fromAnchor,
        toAnchor,
        progress: 0,
        isSpread: isSpreadMode,
      };
      animateBookFlip(nextFlip, 1, isSpreadMode ? 480 : 400);
    },
    [
      animateBookFlip,
      canGoNext,
      canGoPrev,
      cancelFlipAnimation,
      goToPage,
      isSpreadMode,
      onSelectPage,
      pageNumber,
      prefersReducedMotion,
      preloadSpreadAnchor,
      rightPageNum,
      updateFlipState,
    ]
  );

  const goNextPage = useCallback(() => {
    triggerStepFlip(1);
  }, [triggerStepFlip]);

  const goPrevPage = useCallback(() => {
    triggerStepFlip(-1);
  }, [triggerStepFlip]);

  /* ==========================================================================
   * Persistent Tilawah Audio Murottal Engine Subscription
   * Stays alive across page turns, screen rotations, edge menu opens, & tabs
   * ========================================================================== */

  const visibleAyahPlaylist = useMemo<
    { pageNumber: number; surahId: number; ayahNumber: number; key: string }[]
  >(() => {
    const pagesToRead = leftPageNum ? [rightPageNum, leftPageNum] : [rightPageNum];
    const seen = new Set<string>();
    const list: {
      pageNumber: number;
      surahId: number;
      ayahNumber: number;
      key: string;
    }[] = [];

    for (const pNum of pagesToRead) {
      const pg = PAGE_BY_NUM[pNum];
      if (!pg) continue;
      for (const ay of pg.a) {
        const key = `${ay.s}:${ay.n}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            pageNumber: pNum,
            surahId: ay.s,
            ayahNumber: ay.n,
            key,
          });
        }
      }
    }
    return list;
  }, [leftPageNum, rightPageNum]);

  const [audioSnap, setAudioSnap] = useState<MurottalEngineSnapshot>(() =>
    murottalAudioEngine.getSnapshot()
  );

  useEffect(() => {
    const unsub = murottalAudioEngine.subscribe(setAudioSnap);
    void murottalOfflineManager.refreshStats();
    void tafsirOfflineManager.refreshStats();
    return () => unsub();
  }, []);

  // Keep engine synced with current page context without interrupting playback
  useEffect(() => {
    murottalAudioEngine.setVisiblePageContext(visibleAyahPlaylist, (nextPage) => {
      goToPage(nextPage);
    });
  }, [visibleAyahPlaylist, goToPage]);

  const isAudioPlayerOpen = audioSnap.isPlayerOpen;
  const selectedQariId = audioSnap.qariId;
  const playingAyah = audioSnap.currentTrack;
  const audioStatus = audioSnap.status;

  const extractPageWordsFromQcfData = useCallback(
    (
      pagesData: (QcfMushafPageData | null | undefined)[]
    ): MushafPageWordItem[] => {
      const items: MushafPageWordItem[] = [];
      for (const pData of pagesData) {
        if (!pData) continue;
        for (const slot of pData.lines) {
          if (slot.kind !== 'text') continue;
          for (const w of slot.words) {
            if (w.charType === 'end') continue;
            const clean = cleanUthmanicText(w.textUthmani || '');
            const norm = normalizeArabicSearch(clean);
            if (!norm) continue;
            items.push({
              pageNumber: pData.pageNumber,
              surahId: w.surahId,
              ayahNumber: w.ayahNumber,
              wordPosition: w.wordPosition,
              tokenKey: `${w.surahId}:${w.ayahNumber}:${w.wordPosition}`,
              ayahKey: `${w.surahId}:${w.ayahNumber}`,
              textUthmani: w.textUthmani,
              norm,
              skeleton: toArabicSkeleton(norm),
              phonetic: toArabicRecitationPhonetic(w.textUthmani || ''),
            });
          }
        }
      }
      return items;
    },
    []
  );

  // Ordered list of all Arabic words on the currently displayed Mushaf page(s) for real-time voice tracking
  const visiblePageWords = useMemo<MushafPageWordItem[]>(() => {
    const pagesData =
      isSpreadMode && leftLoaded.data
        ? [rightLoaded.data, leftLoaded.data]
        : [rightLoaded.data];
    return extractPageWordsFromQcfData(pagesData);
  }, [extractPageWordsFromQcfData, isSpreadMode, leftLoaded.data, rightLoaded.data]);

  const visiblePageWordsRef = useRef<MushafPageWordItem[]>(visiblePageWords);
  useEffect(() => {
    visiblePageWordsRef.current = visiblePageWords;
  }, [visiblePageWords]);

  // Keep the words of the immediate next page ready in memory so split verses across page breaks are detected instantaneously
  const nextSequentialPageNum = useMemo<number | null>(() => {
    const lastVisible = isSpreadMode && leftPageNum ? leftPageNum : rightPageNum;
    return lastVisible < 604 ? lastVisible + 1 : null;
  }, [isSpreadMode, leftPageNum, rightPageNum]);

  const nextPageWordsRef = useRef<MushafPageWordItem[]>([]);
  const lastVerseContinuesOnNextPageRef = useRef<boolean>(false);

  useEffect(() => {
    const lastVisibleData =
      isSpreadMode && leftLoaded.data ? leftLoaded.data : rightLoaded.data;

    const checkDoesLastVerseContinue = (
      currentData: QcfMushafPageData | null,
      nextWords: MushafPageWordItem[]
    ): boolean => {
      if (!currentData) return false;
      const currentWords = visiblePageWordsRef.current;
      const lastWord = currentWords[currentWords.length - 1];
      if (!lastWord) return false;

      if (nextWords.length > 0) {
        return nextWords[0].ayahKey === lastWord.ayahKey;
      }

      // Fallback check on current page QCF lines: if the last verse on the page has no `end` medallion, it continues on the next page
      let hasEndMedallionForLastAyah = false;
      for (const slot of currentData.lines) {
        if (slot.kind !== 'text') continue;
        for (const w of slot.words) {
          if (
            w.charType === 'end' &&
            `${w.surahId}:${w.ayahNumber}` === lastWord.ayahKey
          ) {
            hasEndMedallionForLastAyah = true;
          }
        }
      }
      return !hasEndMedallionForLastAyah;
    };

    if (!nextSequentialPageNum) {
      nextPageWordsRef.current = [];
      lastVerseContinuesOnNextPageRef.current = false;
      return;
    }

    const cachedNext = pageCache.get(nextSequentialPageNum);
    if (cachedNext) {
      const extracted = extractPageWordsFromQcfData([cachedNext]);
      nextPageWordsRef.current = extracted;
      lastVerseContinuesOnNextPageRef.current = checkDoesLastVerseContinue(
        lastVisibleData,
        extracted
      );
      return;
    }

    lastVerseContinuesOnNextPageRef.current = checkDoesLastVerseContinue(
      lastVisibleData,
      []
    );

    let cancelled = false;
    void fetchMushafPage(nextSequentialPageNum)
      .then((nextData) => {
        if (cancelled) return;
        const extracted = extractPageWordsFromQcfData([nextData]);
        nextPageWordsRef.current = extracted;
        lastVerseContinuesOnNextPageRef.current = checkDoesLastVerseContinue(
          lastVisibleData,
          extracted
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [
    extractPageWordsFromQcfData,
    isSpreadMode,
    leftLoaded.data,
    nextSequentialPageNum,
    rightLoaded.data,
    visiblePageWords,
  ]);

  const flushWordStepQueue = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (wordStepQueueRef.current.length === 0) {
      const pendingTurn = pendingPageTurnAfterQueueRef.current;
      if (pendingTurn) {
        pendingPageTurnAfterQueueRef.current = null;
        if (Date.now() - lastCrossPageJumpTsRef.current > 650) {
          lastCrossPageJumpTsRef.current = Date.now();
          pendingPageContinuationRef.current = pendingTurn;
          const turnDelayMs =
            pendingTurn.carryOverTokens.length > 0
              ? 85
              : pendingTurn.isContinuingVerse
                ? 210
                : 340;
          if (pageTurnTimerRef.current !== null) {
            window.clearTimeout(pageTurnTimerRef.current);
          }
          pageTurnTimerRef.current = window.setTimeout(() => {
            pageTurnTimerRef.current = null;
            setQuickPageInput(String(pendingTurn.targetPage));
            onSelectPageRef.current(pendingTurn.targetPage);
          }, turnDelayMs);
        }
      }
      return;
    }

    if (recitationDebounceTimerRef.current !== null) {
      return;
    }

    const queueLen = wordStepQueueRef.current.length;
    const stepIntervalMs = queueLen >= 3 ? 65 : 95;
    const elapsed = Date.now() - lastWordCommitTsRef.current;

    const stepOneWord = () => {
      recitationDebounceTimerRef.current = null;
      const nextWordKey = wordStepQueueRef.current.shift();
      if (!nextWordKey) {
        flushWordStepQueue();
        return;
      }

      lastWordCommitTsRef.current = Date.now();
      displayedRecitedKeysRef.current.add(nextWordKey);
      cumulativeRecitedKeysRef.current.add(nextWordKey);
      displayedCurrentWordKeyRef.current = nextWordKey;

      setRecitedWordKeys(new Set(displayedRecitedKeysRef.current));
      setCurrentRecitedWordKey(nextWordKey);

      if (
        wordStepQueueRef.current.length > 0 ||
        pendingPageTurnAfterQueueRef.current !== null
      ) {
        const nextInterval =
          wordStepQueueRef.current.length >= 3 ? 65 : 95;
        recitationDebounceTimerRef.current = window.setTimeout(
          stepOneWord,
          nextInterval
        );
      }
    };

    if (elapsed >= stepIntervalMs) {
      stepOneWord();
    } else {
      recitationDebounceTimerRef.current = window.setTimeout(
        stepOneWord,
        Math.max(24, stepIntervalMs - elapsed)
      );
    }
  }, []);

  const resetRecitationPageProgress = useCallback(() => {
    if (
      recitationDebounceTimerRef.current !== null &&
      typeof window !== 'undefined'
    ) {
      window.clearTimeout(recitationDebounceTimerRef.current);
      recitationDebounceTimerRef.current = null;
    }
    if (
      pageTurnTimerRef.current !== null &&
      typeof window !== 'undefined'
    ) {
      window.clearTimeout(pageTurnTimerRef.current);
      pageTurnTimerRef.current = null;
    }
    lastWordCommitTsRef.current = 0;
    const emptyState = createEmptyRecitationAlignmentState();
    committedAlignmentRef.current = emptyState;
    segmentBaseAlignmentRef.current.clear();
    cumulativeRecitedKeysRef.current = new Set();
    displayedRecitedKeysRef.current = new Set();
    displayedCurrentWordKeyRef.current = null;
    wordStepQueueRef.current = [];
    pendingPageTurnAfterQueueRef.current = null;
    setRecitedWordKeys(new Set());
    setCurrentRecitedWordKey(null);
  }, []);

  // Reset only page-local transient overlays on page turn — NEVER stop audio or active mic!
  useEffect(() => {
    setLongPressTarget(null);
    setWordMeaningTarget(null);
    setTafsirTargetAyah(null);
    setRevealedAyahs(new Set());
    resetRecitationPageProgress();
    setSearchHighlightedAyah((prev) => {
      if (!prev) return null;
      if (
        prev.pageNumber === pageNumber ||
        prev.pageNumber === rightPageNum ||
        prev.pageNumber === leftPageNum
      ) {
        return prev;
      }
      return null;
    });
  }, [
    displayAnchor,
    leftPageNum,
    pageNumber,
    resetRecitationPageProgress,
    rightPageNum,
  ]);

  // Apply pending sequential page continuation when a verse continues onto the next page
  useEffect(() => {
    const pendingCont = pendingPageContinuationRef.current;
    if (!pendingCont || visiblePageWords.length === 0) return;

    const hasTargetPage = visiblePageWords.some(
      (w) => w.pageNumber === pendingCont.targetPage
    );
    if (!hasTargetPage) return;

    pendingPageContinuationRef.current = null;

    const verseSpans = buildPageVerseSpans(visiblePageWords);
    let initialVerseIdx = 0;
    if (pendingCont.continuingAyahKey) {
      const foundIdx = verseSpans.findIndex(
        (v) => v.ayahKey === pendingCont.continuingAyahKey
      );
      if (foundIdx >= 0) {
        initialVerseIdx = foundIdx;
      }
    }

    const initialContinuationState: RecitationAlignmentState = {
      ...createEmptyRecitationAlignmentState(),
      activeVerseIndex: verseSpans.length > 0 ? initialVerseIdx : -1,
      activeAyahKey:
        verseSpans[initialVerseIdx]?.ayahKey ??
        visiblePageWords[0]?.ayahKey ??
        null,
    };

    committedAlignmentRef.current = initialContinuationState;
    segmentBaseAlignmentRef.current.clear();

    if (pendingCont.segmentIndex >= 0) {
      segmentTokenOffsetRef.current.set(
        pendingCont.segmentIndex,
        pendingCont.consumedTokenCount
      );
      segmentBaseAlignmentRef.current.set(
        pendingCont.segmentIndex,
        initialContinuationState
      );
    }

    if (pendingCont.carryOverTokens.length > 0) {
      const aligned = advanceRecitationAlignment(
        visiblePageWords,
        initialContinuationState,
        pendingCont.carryOverTokens,
        pendingCont.continuingAyahKey ?? undefined,
        nextPageWordsRef.current
      );
      if (aligned.cursorIndex >= 0 && aligned.currentWordKey) {
        committedAlignmentRef.current = aligned;
        for (const k of aligned.newlyMatchedWordKeys) {
          if (
            !displayedRecitedKeysRef.current.has(k) &&
            !wordStepQueueRef.current.includes(k)
          ) {
            wordStepQueueRef.current.push(k);
          }
        }
        flushWordStepQueue();
      }
    }
  }, [
    displayAnchor,
    flushWordStepQueue,
    leftPageNum,
    pageNumber,
    rightPageNum,
    visiblePageWords,
  ]);

  // Apply pending cross-page recitation match as soon as the target Mushaf page words finish loading
  useEffect(() => {
    const pending = pendingCrossPageJumpRef.current;
    if (!pending || visiblePageWords.length === 0) return;

    const hasTargetPage = visiblePageWords.some(
      (w) => w.pageNumber === pending.pageNumber
    );
    if (!hasTargetPage) return;

    const hasTargetAyahOnPage = visiblePageWords.some(
      (w) => w.ayahKey === pending.ayahKey
    );

    if (!hasTargetAyahOnPage) {
      // Check adjacent page (+1 / -1) in case a boundary ayah sits on a neighbor page
      let cancelled = false;
      const candidates = [pending.pageNumber + 1, pending.pageNumber - 1].filter(
        (p) => p >= 1 && p <= 604
      );
      void (async () => {
        for (const candidatePage of candidates) {
          try {
            const adjData = await fetchMushafPage(candidatePage);
            if (cancelled) return;
            const found = adjData.lines.some(
              (slot) =>
                slot.kind === 'text' &&
                slot.words.some(
                  (w) =>
                    w.surahId === pending.surahId &&
                    w.ayahNumber === pending.ayahNumber
                )
            );
            if (found && pendingCrossPageJumpRef.current) {
              pendingCrossPageJumpRef.current = {
                ...pendingCrossPageJumpRef.current,
                pageNumber: candidatePage,
              };
              setQuickPageInput(String(candidatePage));
              onSelectPageRef.current(candidatePage);
              return;
            }
          } catch {
            // Ignore adjacent fetch errors
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    pendingCrossPageJumpRef.current = null;
    const emptyState = createEmptyRecitationAlignmentState();

    const aligned = advanceRecitationAlignment(
      visiblePageWords,
      emptyState,
      pending.matchedSpokenTokens,
      pending.ayahKey,
      nextPageWordsRef.current
    );

    if (aligned.cursorIndex >= 0 && aligned.currentWordKey) {
      committedAlignmentRef.current = aligned;
      segmentBaseAlignmentRef.current.clear();
      cumulativeRecitedKeysRef.current = new Set(aligned.recitedWordKeys);
      displayedRecitedKeysRef.current = new Set(aligned.recitedWordKeys);
      displayedCurrentWordKeyRef.current = aligned.currentWordKey;
      setRecitedWordKeys(new Set(aligned.recitedWordKeys));
      setCurrentRecitedWordKey(aligned.currentWordKey);
    }
  }, [visiblePageWords]);

  // Verify searched ayah exists on the loaded Mushaf page (or auto-adjust if a boundary verse sits on an adjacent page)
  useEffect(() => {
    if (!searchHighlightedAyah) return;
    const { pageNumber: targetP, surahId, ayahNumber } = searchHighlightedAyah;

    const loadedTarget =
      rightLoaded.data?.pageNumber === targetP
        ? rightLoaded.data
        : leftLoaded.data?.pageNumber === targetP
          ? leftLoaded.data
          : null;

    if (!loadedTarget) return;

    const pageHasAyah = (pData: QcfMushafPageData): boolean => {
      for (const slot of pData.lines) {
        if (slot.kind !== 'text') continue;
        for (const w of slot.words) {
          if (w.surahId === surahId && w.ayahNumber === ayahNumber) {
            return true;
          }
        }
      }
      return false;
    };

    if (pageHasAyah(loadedTarget)) return;

    let cancelled = false;
    const candidates = [targetP + 1, targetP - 1].filter(
      (p) => p >= 1 && p <= 604
    );

    void (async () => {
      for (const candidatePage of candidates) {
        try {
          const adjData = await fetchMushafPage(candidatePage);
          if (cancelled) return;
          if (pageHasAyah(adjData)) {
            setSearchHighlightedAyah((prev) =>
              prev
                ? {
                    ...prev,
                    pageNumber: candidatePage,
                  }
                : null
            );
            setQuickPageInput(String(candidatePage));
            onSelectPage(candidatePage);
            return;
          }
        } catch {
          // Ignore network errors on neighbor check
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    searchHighlightedAyah,
    rightLoaded.data,
    leftLoaded.data,
    onSelectPage,
  ]);

  // Enrich local ayah search index with full verse texts whenever a Mushaf page loads
  useEffect(() => {
    const pagesData = [rightLoaded.data, leftLoaded.data];
    for (const pData of pagesData) {
      if (!pData) continue;
      const byVerse = new Map<string, { s: number; a: number; words: string[] }>();
      for (const slot of pData.lines) {
        if (slot.kind !== 'text') continue;
        for (const w of slot.words) {
          if (w.charType === 'end' || !w.textUthmani) continue;
          const k = `${w.surahId}:${w.ayahNumber}`;
          const existing = byVerse.get(k);
          if (existing) {
            existing.words.push(w.textUthmani);
          } else {
            byVerse.set(k, {
              s: w.surahId,
              a: w.ayahNumber,
              words: [w.textUthmani],
            });
          }
        }
      }
      for (const item of byVerse.values()) {
        enrichAyahSearchIndexText(item.s, item.a, item.words.join(' '));
      }
    }
  }, [rightLoaded.data, leftLoaded.data]);

  const handleTogglePlayPauseAudio = useCallback(() => {
    murottalAudioEngine.togglePlayPause(visibleAyahPlaylist[0]);
  }, [visibleAyahPlaylist]);

  const handlePrevTrackAudio = useCallback(() => {
    murottalAudioEngine.prevTrack();
  }, []);

  const handleNextTrackAudio = useCallback(() => {
    murottalAudioEngine.nextTrack();
  }, []);

  const handleSeekAudio = useCallback((timeSeconds: number) => {
    murottalAudioEngine.seekTo(timeSeconds);
  }, []);

  const handleSelectQari = useCallback((qariId: string) => {
    murottalAudioEngine.selectQari(qariId);
  }, []);

  const handleSelectRangeRepeat = useCallback(
    (target: TilawahRangeRepeatTarget) => {
      murottalAudioEngine.setRangeRepeat(target);
    },
    []
  );

  const handleSelectAyahRepeat = useCallback(
    (target: TilawahAyahRepeatTarget) => {
      murottalAudioEngine.setAyahRepeat(target);
    },
    []
  );

  const handleUpdateSurahRange = useCallback(
    (patch: Partial<TilawahSurahRange>, autoStart = false) => {
      void murottalAudioEngine.setSurahRange(patch, autoStart);
    },
    []
  );

  const stopVoiceRecitation = useCallback(() => {
    speechSessionIdRef.current += 1;
    shouldKeepListeningRef.current = false;
    setIsRecitationListening(false);
    if (
      speechRestartTimerRef.current !== null &&
      typeof window !== 'undefined'
    ) {
      window.clearTimeout(speechRestartTimerRef.current);
      speechRestartTimerRef.current = null;
    }
    const rec = speechRecognitionRef.current;
    speechRecognitionRef.current = null;
    if (rec) {
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    }
    if (tabletAnimationFrameRef.current !== null) {
      cancelAnimationFrame(tabletAnimationFrameRef.current);
      tabletAnimationFrameRef.current = null;
    }
    if (tabletAudioSourceRef.current) {
      try {
        tabletAudioSourceRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      tabletAudioSourceRef.current = null;
    }
    if (tabletAnalyserRef.current) {
      try {
        tabletAnalyserRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      tabletAnalyserRef.current = null;
    }
    if (tabletSilentGainRef.current) {
      try {
        tabletSilentGainRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      tabletSilentGainRef.current = null;
    }
    if (tabletAudioStreamRef.current) {
      tabletAudioStreamRef.current.getTracks().forEach((t) => t.stop());
      tabletAudioStreamRef.current = null;
    }
    if (tabletAudioContextRef.current) {
      try {
        tabletAudioContextRef.current.onstatechange = null;
        void tabletAudioContextRef.current.close();
      } catch {
        // Ignore close errors
      }
      tabletAudioContextRef.current = null;
    }
    pendingPageContinuationRef.current = null;
    pendingCrossPageJumpRef.current = null;
    segmentTokenOffsetRef.current.clear();
    // Reset all temporary purple recited words back to normal black Mushaf ink (#241C15) and hide the Liquid Glass capsule
    resetRecitationPageProgress();
  }, [resetRecitationPageProgress]);

  useEffect(() => {
    return () => {
      stopVoiceRecitation();
    };
  }, [stopVoiceRecitation]);

  const startTabletFallbackRecitation = useCallback(
    async (sessionId: number, precreatedCtx?: AudioContext | null) => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        if (precreatedCtx) {
          try {
            void precreatedCtx.close();
          } catch {
            // Ignore
          }
        }
        setIsRecitationListening(false);
        setRecitationError(
          t.mushafReader.recitationUnsupportedBrowser ??
            'Browser ini belum mendukung akses mikrofon untuk ikuti bacaan.'
        );
        return;
      }

      let audioCtx = precreatedCtx ?? null;
      try {
        // Reuse precreated AudioContext (unlocked synchronously on tap) so iPadOS WebKit does not stay suspended
        if (!audioCtx) {
          const AudioCtx =
            window.AudioContext ||
            (
              window as unknown as {
                webkitAudioContext?: typeof AudioContext;
              }
            ).webkitAudioContext;
          if (AudioCtx) {
            audioCtx = new AudioCtx();
            if (audioCtx.state !== 'running') {
              void audioCtx.resume().catch(() => {});
            }
          }
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        // Abort cleanly if user stopped or started a newer session while waiting for getUserMedia
        if (
          speechSessionIdRef.current !== sessionId ||
          !shouldKeepListeningRef.current
        ) {
          stream.getTracks().forEach((track) => track.stop());
          if (audioCtx) {
            try {
              void audioCtx.close();
            } catch {
              // Ignore
            }
          }
          return;
        }

        try {
          localStorage.setItem('hafalanku_mic_granted', 'true');
        } catch {
          // Ignore storage restrictions
        }

        tabletAudioStreamRef.current = stream;

        if (audioCtx) {
          if (audioCtx.state !== 'running') {
            await audioCtx.resume().catch(() => {});
          }
          const activeCtx = audioCtx;
          activeCtx.onstatechange = () => {
            if (
              speechSessionIdRef.current === sessionId &&
              shouldKeepListeningRef.current &&
              activeCtx.state !== 'running'
            ) {
              void activeCtx.resume().catch(() => {});
            }
          };

          tabletAudioContextRef.current = activeCtx;
          const source = activeCtx.createMediaStreamSource(stream);
          const analyser = activeCtx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.45;

          // Connect through a zero-gain sink into destination so iPadOS WebKit always pulls PCM frames into AnalyserNode
          const silentGain = activeCtx.createGain();
          silentGain.gain.value = 0;

          source.connect(analyser);
          analyser.connect(silentGain);
          silentGain.connect(activeCtx.destination);

          tabletAudioSourceRef.current = source;
          tabletAnalyserRef.current = analyser;
          tabletSilentGainRef.current = silentGain;

          setIsRecitationListening(true);
          setRecitationError(null);
          setIsChromeVisible(false);

          const freqData = new Uint8Array(analyser.frequencyBinCount);
          const timeData = new Uint8Array(analyser.fftSize);
          const sampleRate = activeCtx.sampleRate || 48000;
          const binHz = sampleRate / analyser.fftSize;
          const minSpeechBin = Math.max(1, Math.floor(100 / binHz));
          const maxSpeechBin = Math.min(
            freqData.length - 1,
            Math.ceil(3600 / binHz)
          );

          let noiseRmsFloor = 0.9;
          let noiseBandFloor = 5;
          let calibrationFrames = 0;
          let lastFrameTs = performance.now();
          let activeSpeechMs = 0;
          let voiceOnsetMs = 0;
          let lastVoiceTs = 0;

          const monitorSpeech = (nowTs: number) => {
            if (
              speechSessionIdRef.current !== sessionId ||
              !shouldKeepListeningRef.current ||
              !tabletAnalyserRef.current
            ) {
              return;
            }

            if (activeCtx.state !== 'running') {
              void activeCtx.resume().catch(() => {});
            }

            const dt = Math.min(100, Math.max(0, nowTs - lastFrameTs));
            lastFrameTs = nowTs;

            tabletAnalyserRef.current.getByteTimeDomainData(timeData);
            let sqSum = 0;
            for (let i = 0; i < timeData.length; i++) {
              const centered = timeData[i] - 128;
              sqSum += centered * centered;
            }
            const rms = Math.sqrt(sqSum / timeData.length);

            tabletAnalyserRef.current.getByteFrequencyData(freqData);
            let bandSum = 0;
            let bandCount = 0;
            for (let i = minSpeechBin; i <= maxSpeechBin; i++) {
              bandSum += freqData[i];
              bandCount++;
            }
            const speechBandAvg = bandCount > 0 ? bandSum / bandCount : 0;

            if (calibrationFrames < 10 && rms < 3.5) {
              calibrationFrames++;
              noiseRmsFloor = Math.min(3.5, noiseRmsFloor * 0.72 + rms * 0.28);
              noiseBandFloor = Math.min(
                18,
                noiseBandFloor * 0.72 + speechBandAvg * 0.28
              );
            }

            const rmsThreshold = Math.max(1.4, noiseRmsFloor * 1.6);
            const bandThreshold = Math.max(7.5, noiseBandFloor * 1.5);
            const isSpeakingNow =
              rms > rmsThreshold || speechBandAvg > bandThreshold;

            if (!isSpeakingNow) {
              noiseRmsFloor = Math.min(
                3.5,
                Math.max(0.6, noiseRmsFloor * 0.96 + rms * 0.04)
              );
              noiseBandFloor = Math.min(
                18,
                Math.max(3.5, noiseBandFloor * 0.96 + speechBandAvg * 0.04)
              );
              if (nowTs - lastVoiceTs > 320) {
                voiceOnsetMs = 0;
              }
            } else {
              lastVoiceTs = nowTs;
              voiceOnsetMs += dt;
              const pageWords = visiblePageWordsRef.current;

              if (pageWords.length > 0 && voiceOnsetMs >= 45) {
                let cur = committedAlignmentRef.current;

                if (cur.cursorIndex < 0) {
                  const verseSpans = buildPageVerseSpans(pageWords);
                  if (verseSpans.length > 0) {
                    const startVerseIdx =
                      cur.activeVerseIndex >= 0 &&
                      cur.activeVerseIndex < verseSpans.length
                        ? cur.activeVerseIndex
                        : 0;
                    const firstSpan = verseSpans[startVerseIdx];
                    const firstWord = pageWords[firstSpan.startWordIdx];
                    cur = {
                      ...cur,
                      cursorIndex: firstSpan.startWordIdx,
                      activeVerseIndex: startVerseIdx,
                      activeAyahKey: firstSpan.ayahKey,
                      currentWordKey: firstWord.tokenKey,
                      newlyMatchedWordKeys: [firstWord.tokenKey],
                    };
                    cur.recitedWordKeys.add(firstWord.tokenKey);
                    committedAlignmentRef.current = cur;
                    activeSpeechMs = 0;

                    displayedRecitedKeysRef.current.add(firstWord.tokenKey);
                    wordStepQueueRef.current.push(firstWord.tokenKey);
                    flushWordStepQueue();
                  }
                } else {
                  const currentWord = pageWords[cur.cursorIndex];
                  const targetWordMs = currentWord
                    ? estimateArabicWordRecitationMs(currentWord.textUthmani)
                    : 580;

                  activeSpeechMs += dt;

                  if (activeSpeechMs >= targetWordMs) {
                    activeSpeechMs = Math.min(120, activeSpeechMs - targetWordMs);

                    if (cur.cursorIndex + 1 < pageWords.length) {
                      const nextIdx = cur.cursorIndex + 1;
                      const nextWord = pageWords[nextIdx];
                      const verseSpans = buildPageVerseSpans(pageWords);
                      const vIdx = verseSpans.findIndex(
                        (v) =>
                          nextIdx >= v.startWordIdx && nextIdx <= v.endWordIdx
                      );
                      const nextState: RecitationAlignmentState = {
                        ...cur,
                        cursorIndex: nextIdx,
                        activeVerseIndex:
                          vIdx >= 0 ? vIdx : cur.activeVerseIndex,
                        activeAyahKey: nextWord
                          ? nextWord.ayahKey
                          : cur.activeAyahKey,
                        recitedWordKeys: new Set(cur.recitedWordKeys),
                        currentWordKey: nextWord.tokenKey,
                        newlyMatchedWordKeys: [nextWord.tokenKey],
                      };
                      nextState.recitedWordKeys.add(nextWord.tokenKey);
                      committedAlignmentRef.current = nextState;

                      displayedRecitedKeysRef.current.add(nextWord.tokenKey);
                      wordStepQueueRef.current.push(nextWord.tokenKey);

                      if (
                        nextIdx === pageWords.length - 1 &&
                        nextWord.pageNumber < 604 &&
                        !pendingPageTurnAfterQueueRef.current
                      ) {
                        const isContinuingVerse =
                          lastVerseContinuesOnNextPageRef.current ||
                          (nextPageWordsRef.current.length > 0 &&
                            nextPageWordsRef.current[0].ayahKey ===
                              nextWord.ayahKey);
                        pendingPageTurnAfterQueueRef.current = {
                          targetPage: nextWord.pageNumber + 1,
                          continuingAyahKey: isContinuingVerse
                            ? nextWord.ayahKey
                            : null,
                          carryOverTokens: [],
                          segmentIndex: 0,
                          consumedTokenCount: 0,
                          isContinuingVerse,
                        };
                      }

                      flushWordStepQueue();
                    } else if (
                      currentWord &&
                      currentWord.pageNumber < 604 &&
                      !pendingPageTurnAfterQueueRef.current
                    ) {
                      const isContinuingVerse =
                        lastVerseContinuesOnNextPageRef.current ||
                        (nextPageWordsRef.current.length > 0 &&
                          nextPageWordsRef.current[0].ayahKey ===
                            currentWord.ayahKey);
                      pendingPageTurnAfterQueueRef.current = {
                        targetPage: currentWord.pageNumber + 1,
                        continuingAyahKey: isContinuingVerse
                          ? currentWord.ayahKey
                          : null,
                        carryOverTokens: [],
                        segmentIndex: 0,
                        consumedTokenCount: 0,
                        isContinuingVerse,
                      };
                      flushWordStepQueue();
                    }
                  }
                }
              }
            }

            tabletAnimationFrameRef.current =
              requestAnimationFrame(monitorSpeech);
          };

          tabletAnimationFrameRef.current =
            requestAnimationFrame(monitorSpeech);
        } else {
          setIsRecitationListening(true);
          setIsChromeVisible(false);
        }
      } catch (err) {
        console.warn('Tablet fallback recitation audio error:', err);
        if (audioCtx && tabletAudioContextRef.current !== audioCtx) {
          try {
            void audioCtx.close();
          } catch {
            // Ignore close errors
          }
        }
        if (speechSessionIdRef.current === sessionId) {
          shouldKeepListeningRef.current = false;
          setIsRecitationListening(false);
          setRecitationError(
            t.mushafReader.recitationMicDenied ??
              'Izin mikrofon diperlukan. Izinkan akses mikrofon di browser untuk menggunakan fitur bacaan.'
          );
        }
      }
    },
    [
      flushWordStepQueue,
      setIsChromeVisible,
      t.mushafReader.recitationMicDenied,
      t.mushafReader.recitationUnsupportedBrowser,
    ]
  );

  const startVoiceRecitation = useCallback(() => {
    setRecitationError(null);

    // Pause murottal audio if playing so microphone only listens to the user's voice
    if (murottalAudioEngine.getSnapshot().status === 'playing') {
      murottalAudioEngine.togglePlayPause();
    }

    stopVoiceRecitation();
    segmentBaseAlignmentRef.current.clear();
    segmentTokenOffsetRef.current.clear();

    const sessionId = speechSessionIdRef.current + 1;
    speechSessionIdRef.current = sessionId;
    shouldKeepListeningRef.current = true;

    const SpeechRecognitionCtor = getWebSpeechRecognitionConstructor();

    // If native Web Speech API is unavailable (e.g. Chrome/Edge on iPadOS WKWebView, Firefox, or tablets without speech services),
    // unlock AudioContext synchronously inside this tap event BEFORE awaiting getUserMedia!
    if (!SpeechRecognitionCtor) {
      let precreatedCtx: AudioContext | null = null;
      const AudioCtx =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (
              window as unknown as {
                webkitAudioContext?: typeof AudioContext;
              }
            ).webkitAudioContext
          : undefined;
      if (AudioCtx) {
        try {
          precreatedCtx = new AudioCtx();
          if (precreatedCtx.state === 'suspended') {
            void precreatedCtx.resume().catch(() => {});
          }
        } catch {
          precreatedCtx = null;
        }
      }
      setIsRecitationListening(true);
      setIsChromeVisible(false);
      void startTabletFallbackRecitation(sessionId, precreatedCtx);
      return;
    }

    const isAppleTouch = isAppleMobileOrTablet();
    let quickEmptyEnds = 0;
    let consecutiveEmptyEnds = 0;

    const launchRecognitionInstance = () => {
      if (
        speechSessionIdRef.current !== sessionId ||
        !shouldKeepListeningRef.current
      ) {
        return;
      }

      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = 'ar-SA';
        recognition.continuous = !isAppleTouch;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;

        const instanceStartTs = Date.now();
        let receivedResultInInstance = false;

        recognition.onstart = () => {
          if (speechSessionIdRef.current !== sessionId) return;
          setIsRecitationListening(true);
          setRecitationError(null);
          setIsChromeVisible(false);
          try {
            localStorage.setItem('hafalanku_mic_granted', 'true');
          } catch {
            // Ignore storage restrictions
          }
        };

        recognition.onresult = (event: WebSpeechRecognitionEvent) => {
          if (speechSessionIdRef.current !== sessionId) return;
          receivedResultInInstance = true;
          quickEmptyEnds = 0;
          consecutiveEmptyEnds = 0;

          const pageWords = visiblePageWordsRef.current;
          if (pageWords.length === 0) return;

          let workingState = committedAlignmentRef.current;
          let latestRawTokens: string[] = [];
          let latestSegmentIndex = event.resultIndex;
          let latestWinningTokenCount = 0;
          let totalNewWordsMatchedOnCurrentPage = 0;
          let sawEarlyVerseRefinement = false;
          const newlyMatchedStepsInEvent: string[] = [];

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (!result || result.length === 0) continue;

            latestSegmentIndex = i;
            const tokenOffset = segmentTokenOffsetRef.current.get(i) ?? 0;

            const primaryTranscript = result[0]?.transcript ?? '';
            const fullPrimaryTokens = primaryTranscript
              .trim()
              .split(/\s+/)
              .filter(Boolean);
            const primaryTokens =
              tokenOffset > 0
                ? fullPrimaryTokens.slice(tokenOffset)
                : fullPrimaryTokens;
            if (primaryTokens.length > 0) {
              latestRawTokens = primaryTokens;
            }

            // Retrieve or snapshot the alignment state at the start of segment `i`
            let baseForSegment = segmentBaseAlignmentRef.current.get(i);
            if (!baseForSegment) {
              baseForSegment = {
                cursorIndex: workingState.cursorIndex,
                activeVerseIndex: workingState.activeVerseIndex,
                activeAyahKey: workingState.activeAyahKey,
                recitedWordKeys: new Set(workingState.recitedWordKeys),
                currentWordKey: workingState.currentWordKey,
                newlyMatchedWordKeys: [],
                lastRevealedAyahKeys: new Set(
                  workingState.lastRevealedAyahKeys
                ),
                completedPageNumber: null,
                lastMatchConfidence: workingState.lastMatchConfidence,
                unconsumedTokens: [],
                wasRefined: false,
              };
              segmentBaseAlignmentRef.current.set(i, baseForSegment);
            }

            // Pick the best alternative transcript that advances the alignment within the active verse
            let bestNextState: RecitationAlignmentState | null = null;
            let bestFullTokenCount = fullPrimaryTokens.length;
            const altCount = Math.min(result.length, 3);
            for (let a = 0; a < altCount; a++) {
              const transcript = result[a]?.transcript ?? '';
              const fullTokens = transcript.trim().split(/\s+/).filter(Boolean);
              const tokens =
                tokenOffset > 0 ? fullTokens.slice(tokenOffset) : fullTokens;
              if (tokens.length === 0) continue;

              const candidate = advanceRecitationAlignment(
                pageWords,
                baseForSegment,
                tokens,
                undefined,
                nextPageWordsRef.current
              );
              if (
                !bestNextState ||
                candidate.wasRefined ||
                (candidate.completedPageNumber !== null &&
                  bestNextState.completedPageNumber === null) ||
                candidate.recitedWordKeys.size >
                  bestNextState.recitedWordKeys.size ||
                candidate.cursorIndex > bestNextState.cursorIndex
              ) {
                bestNextState = candidate;
                bestFullTokenCount = fullTokens.length;
              }
            }

            if (!bestNextState) continue;
            latestWinningTokenCount = bestFullTokenCount;

            if (bestNextState.wasRefined) {
              sawEarlyVerseRefinement = true;
              cumulativeRecitedKeysRef.current = new Set(
                bestNextState.recitedWordKeys
              );
              displayedRecitedKeysRef.current = new Set(
                bestNextState.recitedWordKeys
              );
              newlyMatchedStepsInEvent.length = 0;
            }

            const deltaMatched =
              bestNextState.recitedWordKeys.size -
              baseForSegment.recitedWordKeys.size;
            if (deltaMatched > 0 || bestNextState.wasRefined) {
              totalNewWordsMatchedOnCurrentPage += Math.max(1, deltaMatched);
            }

            for (const stepKey of bestNextState.newlyMatchedWordKeys) {
              if (!newlyMatchedStepsInEvent.includes(stepKey)) {
                newlyMatchedStepsInEvent.push(stepKey);
              }
            }

            workingState = {
              cursorIndex: bestNextState.wasRefined
                ? bestNextState.cursorIndex
                : Math.max(
                    baseForSegment.cursorIndex,
                    bestNextState.cursorIndex
                  ),
              activeVerseIndex:
                bestNextState.activeVerseIndex >= 0
                  ? bestNextState.activeVerseIndex
                  : workingState.activeVerseIndex,
              activeAyahKey:
                bestNextState.activeAyahKey ?? workingState.activeAyahKey,
              recitedWordKeys: new Set(bestNextState.recitedWordKeys),
              currentWordKey:
                bestNextState.currentWordKey ?? workingState.currentWordKey,
              newlyMatchedWordKeys: bestNextState.newlyMatchedWordKeys,
              lastRevealedAyahKeys: bestNextState.lastRevealedAyahKeys,
              completedPageNumber: bestNextState.completedPageNumber,
              lastMatchConfidence: bestNextState.lastMatchConfidence,
              unconsumedTokens: bestNextState.unconsumedTokens,
              wasRefined: bestNextState.wasRefined,
            };

            if (result.isFinal) {
              committedAlignmentRef.current = workingState;
              segmentBaseAlignmentRef.current.set(i + 1, workingState);
            }
          }

          // Cross-page detection: if the user starts reciting an ayah from a different page before locking onto the current page, jump automatically
          if (
            latestRawTokens.length >= 2 &&
            workingState.activeVerseIndex < 0 &&
            workingState.completedPageNumber === null &&
            (workingState.cursorIndex < 0 ||
              totalNewWordsMatchedOnCurrentPage === 0) &&
            Date.now() - lastCrossPageJumpTsRef.current > 1100
          ) {
            const currentVisiblePages = Array.from(
              new Set(pageWords.map((w) => w.pageNumber))
            );
            const crossMatch = findCrossPageRecitationMatch(
              latestRawTokens,
              currentVisiblePages
            );
            if (crossMatch) {
              lastCrossPageJumpTsRef.current = Date.now();
              pendingCrossPageJumpRef.current = crossMatch;
              setQuickPageInput(String(crossMatch.pageNumber));
              onSelectPageRef.current(crossMatch.pageNumber);
              return;
            }
          }

          // Keep committedAlignmentRef synced on forward movement or early verse refinement
          if (
            sawEarlyVerseRefinement ||
            workingState.cursorIndex > committedAlignmentRef.current.cursorIndex
          ) {
            committedAlignmentRef.current = workingState;
          }

          if (sawEarlyVerseRefinement) {
            wordStepQueueRef.current = [];
            displayedCurrentWordKeyRef.current = workingState.currentWordKey;
            setRecitedWordKeys(new Set(displayedRecitedKeysRef.current));
            setCurrentRecitedWordKey(workingState.currentWordKey);
          } else {
            // Enqueue any newly matched words in exact reading order so the Liquid Glass highlight glides smoothly word-by-word
            for (const key of newlyMatchedStepsInEvent) {
              if (
                !displayedRecitedKeysRef.current.has(key) &&
                !wordStepQueueRef.current.includes(key)
              ) {
                wordStepQueueRef.current.push(key);
              }
            }
          }

          // If the active verse reaches the end of the page (or continues onto the next page), schedule automatic page switch
          if (
            workingState.completedPageNumber !== null &&
            workingState.completedPageNumber < 604
          ) {
            const nextSequentialPage = workingState.completedPageNumber + 1;
            const lastWord = pageWords[pageWords.length - 1];
            const isContinuingVerse =
              lastVerseContinuesOnNextPageRef.current ||
              (nextPageWordsRef.current.length > 0 &&
                Boolean(lastWord) &&
                nextPageWordsRef.current[0].ayahKey === lastWord.ayahKey);

            const consumedOnCurrentPage = Math.max(
              0,
              latestWinningTokenCount - workingState.unconsumedTokens.length
            );

            if (pendingPageTurnAfterQueueRef.current) {
              pendingPageTurnAfterQueueRef.current = {
                ...pendingPageTurnAfterQueueRef.current,
                carryOverTokens: workingState.unconsumedTokens,
              };
            } else {
              pendingPageTurnAfterQueueRef.current = {
                targetPage: nextSequentialPage,
                continuingAyahKey:
                  isContinuingVerse && lastWord ? lastWord.ayahKey : null,
                carryOverTokens: workingState.unconsumedTokens,
                segmentIndex: latestSegmentIndex,
                consumedTokenCount: consumedOnCurrentPage,
                isContinuingVerse,
              };
            }
          }

          flushWordStepQueue();
        };

        recognition.onerror = (event: WebSpeechRecognitionErrorEvent) => {
          if (speechSessionIdRef.current !== sessionId) return;

          if (event.error === 'no-speech' || event.error === 'aborted') {
            return;
          }

          // On iPadOS Safari/WKWebView or tablets where SpeechRecognition service is blocked/unavailable,
          // seamlessly transition to the calibrated Web Audio tracker instead of failing!
          if (
            event.error === 'service-not-allowed' ||
            event.error === 'language-not-supported' ||
            event.error === 'audio-capture' ||
            event.error === 'network' ||
            (event.error === 'not-allowed' && isAppleTouch)
          ) {
            speechRecognitionRef.current = null;
            recognition.onresult = null;
            recognition.onerror = null;
            recognition.onend = null;
            try {
              recognition.stop();
            } catch {
              // Ignore
            }
            void startTabletFallbackRecitation(sessionId, null);
            return;
          }

          if (event.error === 'not-allowed') {
            shouldKeepListeningRef.current = false;
            setIsRecitationListening(false);
            setRecitationError(
              t.mushafReader.recitationMicDenied ??
                'Izin mikrofon ditolak. Izinkan akses mikrofon di browser untuk menggunakan fitur bacaan.'
            );
          }
        };

        recognition.onend = () => {
          if (
            speechSessionIdRef.current !== sessionId ||
            !shouldKeepListeningRef.current
          ) {
            return;
          }

          if (!receivedResultInInstance) {
            consecutiveEmptyEnds += 1;
            if (Date.now() - instanceStartTs < 1500) {
              quickEmptyEnds += 1;
            }
            if (
              quickEmptyEnds >= 2 ||
              (isAppleTouch && consecutiveEmptyEnds >= 2)
            ) {
              // Native SpeechRecognition ended repeatedly without output -> fall back to calibrated audio tracker
              speechRecognitionRef.current = null;
              void startTabletFallbackRecitation(sessionId, null);
              return;
            }
          } else {
            quickEmptyEnds = 0;
            consecutiveEmptyEnds = 0;
          }

          segmentBaseAlignmentRef.current.clear();
          segmentTokenOffsetRef.current.clear();

          // Always spawn a fresh SpeechRecognition instance after a short tick (avoids iOS WebKit InvalidStateError)
          if (speechRestartTimerRef.current !== null) {
            window.clearTimeout(speechRestartTimerRef.current);
          }
          speechRestartTimerRef.current = window.setTimeout(() => {
            speechRestartTimerRef.current = null;
            launchRecognitionInstance();
          }, 60);
        };

        speechRecognitionRef.current = recognition;
        setIsRecitationListening(true);
        setIsChromeVisible(false);
        recognition.start();
      } catch {
        void startTabletFallbackRecitation(sessionId, null);
      }
    };

    launchRecognitionInstance();
  }, [
    flushWordStepQueue,
    setIsChromeVisible,
    startTabletFallbackRecitation,
    stopVoiceRecitation,
    t.mushafReader.recitationMicDenied,
  ]);

  const handleToggleVoiceRecitation = useCallback(() => {
    setIsPageJumpPopoverOpen(false);
    setIsTestModePopoverOpen(false);
    if (isRecitationListening) {
      stopVoiceRecitation();
    } else {
      startVoiceRecitation();
    }
  }, [isRecitationListening, startVoiceRecitation, stopVoiceRecitation]);

  // Allow user to tap any word on the Mushaf while Mic is active to set the active word and activeVerseIndex
  const handleTapWordDuringRecitation = useCallback(
    (wordTokenKey: string) => {
      if (!isRecitationListening) return;
      const pageWords = visiblePageWordsRef.current;
      const idx = pageWords.findIndex((w) => w.tokenKey === wordTokenKey);
      if (idx < 0) return;

      const verseSpans = buildPageVerseSpans(pageWords);
      let tappedVerseIdx = verseSpans.findIndex(
        (v) => idx >= v.startWordIdx && idx <= v.endWordIdx
      );
      if (tappedVerseIdx < 0) tappedVerseIdx = 0;

      // If user tapped the very last word of a verse, advance activeVerseIndex to the next verse if available
      const tappedSpan = verseSpans[tappedVerseIdx];
      let nextVerseIdx = tappedVerseIdx;
      if (
        tappedSpan &&
        idx >= tappedSpan.endWordIdx &&
        tappedVerseIdx + 1 < verseSpans.length
      ) {
        nextVerseIdx = tappedVerseIdx + 1;
      }

      wordStepQueueRef.current = [];
      cumulativeRecitedKeysRef.current.add(wordTokenKey);
      displayedRecitedKeysRef.current.add(wordTokenKey);
      displayedCurrentWordKeyRef.current = wordTokenKey;
      const nextState: RecitationAlignmentState = {
        cursorIndex: idx,
        activeVerseIndex: nextVerseIdx,
        activeAyahKey:
          verseSpans[nextVerseIdx]?.ayahKey ?? pageWords[idx].ayahKey,
        recitedWordKeys: new Set(cumulativeRecitedKeysRef.current),
        currentWordKey: wordTokenKey,
        newlyMatchedWordKeys: [wordTokenKey],
        lastRevealedAyahKeys: new Set([pageWords[idx].ayahKey]),
        completedPageNumber: null,
        lastMatchConfidence: 1,
        unconsumedTokens: [],
        wasRefined: false,
      };
      committedAlignmentRef.current = nextState;
      segmentBaseAlignmentRef.current.clear();
      setRecitedWordKeys(new Set(displayedRecitedKeysRef.current));
      setCurrentRecitedWordKey(wordTokenKey);
    },
    [isRecitationListening]
  );

  const handleOpenOrToggleTilawahBar = useCallback(() => {
    setIsPageJumpPopoverOpen(false);
    setIsTestModePopoverOpen(false);
    if (murottalAudioEngine.getSnapshot().isPlayerOpen) {
      murottalAudioEngine.closePlayer();
    } else {
      const defaultPos = visibleAyahPlaylist[0] ?? {
        surahId: PAGE_BY_NUM[rightPageNum]?.s?.[0] ?? 1,
        ayahNumber: 1,
      };
      murottalAudioEngine.openPlayer(defaultPos);
    }
  }, [visibleAyahPlaylist, rightPageNum]);

  // Disable all click & long-press actions on ayah number medallions per specification
  const handleTapAyahMarker = useCallback(
    (_targetPageNum: number, _surahId: number, _ayahNumber: number) => {
      // Intentionally no-op: clicking an ayah number must not open tafsir or audio player
    },
    []
  );

  const handleLongPressAyahMarker = useCallback(
    (
      _targetPageNum: number,
      _surahId: number,
      _ayahNumber: number,
      _anchorX: number,
      _anchorY: number
    ) => {
      // Intentionally no-op: long-pressing an ayah number is disabled
    },
    []
  );

  const handleLongPressWord = useCallback(
    (target: MushafWordLongPressTarget) => {
      lastLongPressTsRef.current = Date.now();
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);
      setLongPressTarget(null);
      setWordMeaningTarget(target);
    },
    []
  );

  const handlePlayFromLongPress = useCallback(
    (targetPageNum: number, surahId: number, ayahNumber: number) => {
      const snap = murottalAudioEngine.getSnapshot();
      const current = snap.currentTrack;
      if (
        current &&
        current.surahId === surahId &&
        current.ayahNumber === ayahNumber &&
        snap.status === 'playing'
      ) {
        murottalAudioEngine.togglePlayPause();
        return;
      }
      void murottalAudioEngine.playTrack({
        pageNumber: targetPageNum,
        surahId,
        ayahNumber,
      });
    },
    []
  );

  const handleSelectTestMode = useCallback(
    (nextMode: MemorizationTestMode) => {
      setTestMode(nextMode);
      setRevealedAyahs(new Set());
    },
    []
  );

  const lastSwipeTsRef = useRef(0);
  const handleToggleRevealAyah = useCallback((ayahKey: string) => {
    if (Date.now() - lastSwipeTsRef.current < 350) return;
    setRevealedAyahs((prev) => {
      const next = new Set(prev);
      if (next.has(ayahKey)) {
        next.delete(ayahKey);
      } else {
        next.add(ayahKey);
      }
      return next;
    });
  }, []);

  /* ==========================================================================
   * Keyboard & Horizontal RTL Swipe Gestures
   * ========================================================================== */

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (
        targetTag === 'INPUT' ||
        targetTag === 'TEXTAREA' ||
        targetTag === 'SELECT'
      ) {
        if (e.key === 'Escape') {
          if (isQuickJumpOpen) setIsQuickJumpOpen(false);
          if (isPageJumpPopoverOpen) setIsPageJumpPopoverOpen(false);
          if (isTestModePopoverOpen) setIsTestModePopoverOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (wordMeaningTarget) {
          setWordMeaningTarget(null);
          return;
        }
        if (longPressTarget) {
          setLongPressTarget(null);
          return;
        }
        if (isQuickJumpOpen) {
          setIsQuickJumpOpen(false);
          return;
        }
        if (isPageJumpPopoverOpen) {
          setIsPageJumpPopoverOpen(false);
          return;
        }
        if (isTestModePopoverOpen) {
          setIsTestModePopoverOpen(false);
          return;
        }
        if (isChromeVisible) {
          setIsChromeVisible(false);
          return;
        }
      }
      if (
        isQuickJumpOpen ||
        isPageJumpPopoverOpen ||
        isTestModePopoverOpen ||
        longPressTarget ||
        wordMeaningTarget
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goNextPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goPrevPage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isQuickJumpOpen,
    isPageJumpPopoverOpen,
    isTestModePopoverOpen,
    isChromeVisible,
    longPressTarget,
    wordMeaningTarget,
    goNextPage,
    goPrevPage,
    setIsQuickJumpOpen,
    setIsChromeVisible,
  ]);

  const swipeRef = useRef<{
    active: boolean;
    pointerId: number | null;
    pointerType: string | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTs: number;
    velocityX: number;
    horizontalLocked: boolean;
    preloadedTargetAnchor: number | null;
    stageEl: HTMLElement | null;
  }>({
    active: false,
    pointerId: null,
    pointerType: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    velocityX: 0,
    horizontalLocked: false,
    preloadedTargetAnchor: null,
    stageEl: null,
  });

  const updateDragBookFlip = useCallback(
    (deltaX: number) => {
      if (prefersReducedMotion) return;
      const DRAG_LOCK_PX = 4;
      const effectiveDelta =
        deltaX > 0
          ? Math.max(0, deltaX - DRAG_LOCK_PX)
          : Math.min(0, deltaX + DRAG_LOCK_PX);

      if (Math.abs(effectiveDelta) < 0.5) {
        updateFlipState(null);
        return;
      }

      const containerWidth =
        bookContainerRef.current?.clientWidth ||
        (typeof window !== 'undefined' ? window.innerWidth : 768);
      const flipSpanPx = isSpreadMode
        ? Math.max(185, Math.min(360, containerWidth * 0.44))
        : Math.max(160, Math.min(310, containerWidth * 0.62));

      const fromAnchor = isSpreadMode ? rightPageNum : pageNumber;

      // Authentic Physical RTL Mushaf Swipe-to-Flip:
      // - Dragging LEFT -> RIGHT (effectiveDelta > 0) turns the left leaf L->R to the NEXT spread/page (direction = 1)
      // - Dragging RIGHT -> LEFT (effectiveDelta < 0) turns the right leaf R->L to the PREVIOUS spread/page (direction = -1)
      if (effectiveDelta > 0 && canGoNext) {
        const toAnchor = isSpreadMode
          ? Math.min(604, fromAnchor + 2)
          : Math.min(604, fromAnchor + 1);
        const progress = Math.min(0.985, effectiveDelta / flipSpanPx);
        if (swipeRef.current.preloadedTargetAnchor !== toAnchor) {
          swipeRef.current.preloadedTargetAnchor = toAnchor;
          preloadSpreadAnchor(toAnchor);
        }
        updateFlipState({
          direction: 1,
          fromAnchor,
          toAnchor,
          progress,
          isSpread: isSpreadMode,
        });
      } else if (effectiveDelta < 0 && canGoPrev) {
        const toAnchor = isSpreadMode
          ? Math.max(1, fromAnchor - 2)
          : Math.max(1, fromAnchor - 1);
        const progress = Math.min(0.985, -effectiveDelta / flipSpanPx);
        if (swipeRef.current.preloadedTargetAnchor !== toAnchor) {
          swipeRef.current.preloadedTargetAnchor = toAnchor;
          preloadSpreadAnchor(toAnchor);
        }
        updateFlipState({
          direction: -1,
          fromAnchor,
          toAnchor,
          progress,
          isSpread: isSpreadMode,
        });
      } else {
        updateFlipState(null);
      }
    },
    [
      canGoNext,
      canGoPrev,
      isSpreadMode,
      pageNumber,
      prefersReducedMotion,
      preloadSpreadAnchor,
      rightPageNum,
      updateFlipState,
    ]
  );

  const finishHorizontalGesture = useCallback(
    (endX: number, endY: number) => {
      const state = swipeRef.current;
      if (!state.active) return;

      const startX = state.startX;
      const startY = state.startY;
      const velocityX = state.velocityX;
      const wasLockedHorizontal = state.horizontalLocked;
      const capturedPointerId = state.pointerId;
      const stageEl = state.stageEl;

      if (stageEl && capturedPointerId !== null) {
        try {
          if (stageEl.hasPointerCapture?.(capturedPointerId)) {
            stageEl.releasePointerCapture(capturedPointerId);
          }
        } catch {
          // Ignore pointer capture release errors
        }
      }

      state.active = false;
      state.pointerId = null;
      state.pointerType = null;
      state.horizontalLocked = false;
      state.preloadedTargetAnchor = null;
      state.stageEl = null;
      setIsDraggingPage(false);

      const deltaX = endX - startX;
      const deltaY = endY - startY;
      const activeFlip = flipStateRef.current;

      if (prefersReducedMotion) {
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
          lastSwipeTsRef.current = Date.now();
          if (deltaX > 40) goNextPage();
          else if (deltaX < -40) goPrevPage();
        } else if (wasLockedHorizontal) {
          lastSwipeTsRef.current = Date.now();
        }
        return;
      }

      if (activeFlip && wasLockedHorizontal) {
        lastSwipeTsRef.current = Date.now();
        // direction = 1 (Next) corresponds to rightward velocity (velocityX > 0)
        // direction = -1 (Prev) corresponds to leftward velocity (velocityX < 0)
        const directionalVelocity =
          activeFlip.direction === 1 ? velocityX : -velocityX;
        const shouldCommit =
          activeFlip.progress >= 0.25 ||
          (directionalVelocity > 0.24 && activeFlip.progress >= 0.04);

        if (shouldCommit) {
          const remaining = 1 - activeFlip.progress;
          const speedBoost = directionalVelocity > 0.55 ? 0.72 : 1;
          const duration = Math.max(
            180,
            Math.min(430, Math.round(remaining * 460 * speedBoost))
          );
          animateBookFlip(activeFlip, 1, duration);
        } else {
          const duration = Math.max(
            150,
            Math.min(280, Math.round(activeFlip.progress * 320))
          );
          animateBookFlip(activeFlip, 0, duration);
        }
        return;
      }

      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 44) {
        lastSwipeTsRef.current = Date.now();
        if (deltaX > 44) {
          goNextPage();
        } else if (deltaX < -44) {
          goPrevPage();
        }
      } else if (wasLockedHorizontal) {
        lastSwipeTsRef.current = Date.now();
      }
    },
    [animateBookFlip, goNextPage, goPrevPage, prefersReducedMotion]
  );

  const cancelHorizontalGesture = useCallback(() => {
    const state = swipeRef.current;
    if (state.stageEl && state.pointerId !== null) {
      try {
        if (state.stageEl.hasPointerCapture?.(state.pointerId)) {
          state.stageEl.releasePointerCapture(state.pointerId);
        }
      } catch {
        // Ignore pointer capture release errors
      }
    }
    state.active = false;
    state.pointerId = null;
    state.pointerType = null;
    state.horizontalLocked = false;
    state.preloadedTargetAnchor = null;
    state.stageEl = null;
    setIsDraggingPage(false);

    const activeFlip = flipStateRef.current;
    if (activeFlip && flipAnimRafRef.current === null) {
      animateBookFlip(activeFlip, 0, 220);
    }
  }, [animateBookFlip]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // Multi-touch (e.g. second finger) cleanly aborts any active single-finger page pull
    if (!e.isPrimary) {
      cancelHorizontalGesture();
      return;
    }

    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl?.closest(
        'button, a, input, textarea, select, [data-no-flip-drag="true"]'
      )
    ) {
      return;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    swipeRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: now,
      velocityX: 0,
      horizontalLocked: false,
      preloadedTargetAnchor: null,
      stageEl: e.currentTarget,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const state = swipeRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = Math.max(1, now - state.lastTs);
    const instantVx = (e.clientX - state.lastX) / dt;
    state.velocityX = state.velocityX * 0.45 + instantVx * 0.55;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.lastTs = now;

    const deltaX = e.clientX - state.startX;
    const deltaY = e.clientY - state.startY;

    if (!state.horizontalLocked) {
      if (Math.abs(deltaX) >= 4 && Math.abs(deltaX) >= Math.abs(deltaY) * 1.1) {
        state.horizontalLocked = true;
        cancelFlipAnimation();
        setIsDraggingPage(true);
        if (typeof window !== 'undefined') {
          window.getSelection()?.removeAllRanges();
        }
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore if element is unmounted or pointer cannot be captured
        }
      } else if (
        Math.abs(deltaY) > 16 &&
        Math.abs(deltaY) > Math.abs(deltaX) * 1.35
      ) {
        state.active = false;
        state.pointerId = null;
        state.pointerType = null;
        state.stageEl = null;
        setIsDraggingPage(false);
        return;
      }
    }

    if (state.horizontalLocked) {
      updateDragBookFlip(deltaX);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const state = swipeRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;
    finishHorizontalGesture(e.clientX, e.clientY);
  };

  const handleStagePointerCancel = (e: React.PointerEvent<HTMLElement>) => {
    const state = swipeRef.current;
    if (!state.active) return;
    if (state.pointerId !== null && state.pointerId !== e.pointerId) return;
    cancelHorizontalGesture();
  };

  useEffect(() => {
    const handleWindowPointerUp = (e: PointerEvent) => {
      const state = swipeRef.current;
      if (state.active && state.pointerId === e.pointerId) {
        finishHorizontalGesture(e.clientX, e.clientY);
      }
    };
    const handleWindowPointerCancel = (e: PointerEvent) => {
      const state = swipeRef.current;
      if (state.active && state.pointerId === e.pointerId) {
        cancelHorizontalGesture();
      }
    };
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerCancel);
    return () => {
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerCancel);
    };
  }, [cancelHorizontalGesture, finishHorizontalGesture]);

  // Single tap/click on non-interactive Mushaf surface toggles ALL chrome
  const handleMushafSurfaceClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (Date.now() - lastSwipeTsRef.current < 320) return;
      if (Date.now() - lastLongPressTsRef.current < 450) return;
      if (longPressTarget || wordMeaningTarget) return;

      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, [role="button"]')) return;

      if (searchHighlightedAyah) {
        setSearchHighlightedAyah(null);
      }
      setIsChromeVisible((prev) => !prev);
    },
    [
      longPressTarget,
      wordMeaningTarget,
      searchHighlightedAyah,
      setIsChromeVisible,
    ]
  );

  const commitSliderPage = useCallback(
    (targetPage: number) => {
      const clamped = Math.max(1, Math.min(604, targetPage));
      setQuickPageInput(String(clamped));
      if (clamped !== pageNumber) {
        goToPage(clamped);
      }
    },
    [goToPage, pageNumber]
  );

  const handlePreloadSearchPages = useCallback(
    (pageNumbers: number[]) => {
      for (const p of pageNumbers) {
        const clamped = Math.max(1, Math.min(604, p));
        preloadSpreadAnchor(clamped);
      }
    },
    [preloadSpreadAnchor]
  );

  const handleSelectAyahSearchMatch = useCallback(
    (match: AyahSearchMatch) => {
      const targetPage = Math.max(1, Math.min(604, match.pageNumber));
      preloadSpreadAnchor(targetPage);
      setSearchHighlightedAyah({
        pageNumber: targetPage,
        surahId: match.surahId,
        ayahNumber: match.ayahNumber,
        query: match.searchQuery ?? '',
      });
      setQuickPageInput(String(targetPage));
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);
      setIsChromeVisible(false);

      if (isQuickJumpOpen) {
        selectPageFromQuickJump(targetPage);
      } else {
        cancelFlipAnimation();
        updateFlipState(null);
        onSelectPage(targetPage);
      }
    },
    [
      cancelFlipAnimation,
      isQuickJumpOpen,
      onSelectPage,
      preloadSpreadAnchor,
      selectPageFromQuickJump,
      setIsChromeVisible,
      updateFlipState,
    ]
  );

  /* ==========================================================================
   * Header Metadata & Page Status Resolution
   * ========================================================================== */

  const rightFallback = PAGE_BY_NUM[rightPageNum];
  const leftFallback = leftPageNum ? PAGE_BY_NUM[leftPageNum] : null;

  const combinedSurahIds = useMemo(() => {
    const ids = new Set<number>();
    const rIds =
      rightLoaded.data?.surahIds && rightLoaded.data.surahIds.length > 0
        ? rightLoaded.data.surahIds
        : (rightFallback?.s ?? [1]);
    rIds.forEach((id) => ids.add(id));
    if (leftPageNum) {
      const lIds =
        leftLoaded.data?.surahIds && leftLoaded.data.surahIds.length > 0
          ? leftLoaded.data.surahIds
          : (leftFallback?.s ?? []);
      lIds.forEach((id) => ids.add(id));
    }
    return Array.from(ids);
  }, [
    leftFallback?.s,
    leftLoaded.data?.surahIds,
    leftPageNum,
    rightFallback?.s,
    rightLoaded.data?.surahIds,
  ]);

  const primarySurahId =
    rightLoaded.data?.primarySurahId ?? combinedSurahIds[0] ?? 1;

  const topSurahLabel =
    combinedSurahIds
      .slice(0, 2)
      .map((id) => getSurahDisplayName(id) || SURAH_BY_NUM[id]?.id || '')
      .filter(Boolean)
      .join(' · ') ||
    getSurahDisplayName(1) ||
    'Al-Fatihah';

  const topJuzNumber = rightLoaded.data?.juz ?? rightFallback?.j ?? 1;

  const pageLabelCompact =
    isSpreadMode && leftPageNum
      ? `${t.mushafReader.pageShort(rightPageNum)}–${leftPageNum}`
      : t.mushafReader.pageShort(pageNumber);

  // Bottom bar page status (supports selecting right or left page when in 2-page spread)
  const actionTargetPage =
    isSpreadMode && leftPageNum ? spreadActionPage : pageNumber;
  const actionPageMemorized = progressMap
    ? Boolean(progressMap[actionTargetPage]?.isMemorized)
    : isPageMemorized;
  const actionPageFluent = progressMap
    ? Boolean(progressMap[actionTargetPage]?.isFluent)
    : isPageFluent;
  const activeBookmarkState = bookmarkedPages
    ? bookmarkedPages.has(actionTargetPage)
    : isBookmarked;

  const activeAyahKey =
    playingAyah && playingAyah.mode === 'everyayah'
      ? `${playingAyah.surahId}:${playingAyah.ayahNumber}`
      : longPressTarget
        ? `${longPressTarget.surahId}:${longPressTarget.ayahNumber}`
        : tafsirTargetAyah
          ? `${tafsirTargetAyah.surahId}:${tafsirTargetAyah.ayahNumber}`
          : null;

  const activeWordKey = wordMeaningTarget
    ? `${wordMeaningTarget.surahId}:${wordMeaningTarget.ayahNumber}:${wordMeaningTarget.wordPosition}`
    : null;

  // Compute ONLY the searched word(s) within the selected ayah to receive the background glow
  const searchMatchedWordKeys = useMemo<Set<string>>(() => {
    const keys = new Set<string>();
    if (!searchHighlightedAyah) return keys;
    const {
      pageNumber: targetP,
      surahId,
      ayahNumber,
      query,
    } = searchHighlightedAyah;

    const pageData =
      (rightLoaded.data?.pageNumber === targetP ? rightLoaded.data : null) ??
      (leftLoaded.data?.pageNumber === targetP ? leftLoaded.data : null) ??
      pageCache.get(targetP) ??
      null;

    if (!pageData) return keys;

    const ayahWords: { wordPosition: number; textUthmani: string }[] = [];
    for (const slot of pageData.lines) {
      if (slot.kind !== 'text') continue;
      for (const w of slot.words) {
        if (
          w.charType !== 'end' &&
          w.surahId === surahId &&
          w.ayahNumber === ayahNumber
        ) {
          ayahWords.push({
            wordPosition: w.wordPosition,
            textUthmani: w.textUthmani,
          });
        }
      }
    }

    if (ayahWords.length === 0) return keys;
    ayahWords.sort((a, b) => a.wordPosition - b.wordPosition);

    const matchedPositions = resolveSearchedWordPositionsInAyah(
      ayahWords,
      query
    );
    for (const pos of matchedPositions) {
      keys.add(`${surahId}:${ayahNumber}:${pos}`);
    }
    return keys;
  }, [searchHighlightedAyah, rightLoaded.data, leftLoaded.data]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeSearchText(quickSurahFilter);
    if (!q) return ALL_SURAHS;
    const arQ = normalizeArabicSearch(quickSurahFilter);
    return ALL_SURAHS.filter((s) => {
      if (String(s.n) === q) return true;
      if (normalizeSearchText(s.id).includes(q)) return true;
      if (normalizeSearchText(s.en).includes(q)) return true;
      if (arQ && normalizeArabicSearch(s.ar).includes(arQ)) return true;
      return false;
    });
  }, [quickSurahFilter]);

  const tafsirArabicText = useMemo(() => {
    if (!tafsirTargetAyah) return undefined;
    const sourceData =
      tafsirTargetAyah.pageNumber === leftPageNum
        ? leftLoaded.data
        : rightLoaded.data;
    if (!sourceData) return undefined;
    return sourceData.lines
      .flatMap((slot) => (slot.kind === 'text' ? slot.words : []))
      .filter(
        (w) =>
          w.charType !== 'end' &&
          w.surahId === tafsirTargetAyah.surahId &&
          w.ayahNumber === tafsirTargetAyah.ayahNumber &&
          w.textUthmani
      )
      .map((w) => w.textUthmani)
      .join(' ');
  }, [leftLoaded.data, leftPageNum, rightLoaded.data, tafsirTargetAyah]);

  const handleRetryPageLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const renderBookHalfPage = useCallback(
    (targetPageNum: number, position: 'single' | 'right' | 'left') => {
      if (targetPageNum === rightPageNum) {
        return (
          <MushafPageColumn
            pageNum={targetPageNum}
            position={position}
            compactLandscape={isPhoneLandscape}
            bookSpread={isTabletLandscape}
            loaded={rightLoaded}
            activeAyahKey={activeAyahKey}
            activeWordKey={activeWordKey}
            searchMatchedWordKeys={searchMatchedWordKeys}
            recitedWordKeys={isRecitationListening ? recitedWordKeys : undefined}
            currentRecitedWordKey={
              isRecitationListening ? currentRecitedWordKey : null
            }
            onTapWordDuringRecitation={
              isRecitationListening ? handleTapWordDuringRecitation : undefined
            }
            testMode={testMode}
            revealedAyahs={revealedAyahs}
            memorizedAyahSet={rightMemorizedSet}
            fluentAyahSet={rightFluentSet}
            isDraggingPage={false}
            dragOffsetX={0}
            onRetry={handleRetryPageLoad}
            onToggleRevealAyah={handleToggleRevealAyah}
            onTapAyahMarker={handleTapAyahMarker}
            onLongPressAyahMarker={handleLongPressAyahMarker}
            onLongPressWord={handleLongPressWord}
            isRecitationListening={isRecitationListening}
            onToggleVoiceRecitation={handleToggleVoiceRecitation}
          />
        );
      }

      if (leftPageNum && targetPageNum === leftPageNum) {
        return (
          <MushafPageColumn
            pageNum={targetPageNum}
            position={position}
            compactLandscape={isPhoneLandscape}
            bookSpread={isTabletLandscape}
            loaded={leftLoaded}
            activeAyahKey={activeAyahKey}
            activeWordKey={activeWordKey}
            searchMatchedWordKeys={searchMatchedWordKeys}
            recitedWordKeys={isRecitationListening ? recitedWordKeys : undefined}
            currentRecitedWordKey={
              isRecitationListening ? currentRecitedWordKey : null
            }
            onTapWordDuringRecitation={
              isRecitationListening ? handleTapWordDuringRecitation : undefined
            }
            testMode={testMode}
            revealedAyahs={revealedAyahs}
            memorizedAyahSet={leftMemorizedSet}
            fluentAyahSet={leftFluentSet}
            isDraggingPage={false}
            dragOffsetX={0}
            onRetry={handleRetryPageLoad}
            onToggleRevealAyah={handleToggleRevealAyah}
            onTapAyahMarker={handleTapAyahMarker}
            onLongPressAyahMarker={handleLongPressAyahMarker}
            onLongPressWord={handleLongPressWord}
            isRecitationListening={isRecitationListening}
            onToggleVoiceRecitation={handleToggleVoiceRecitation}
          />
        );
      }

      return (
        <DynamicFlipPageColumn
          pageNum={targetPageNum}
          position={position}
          compactLandscape={isPhoneLandscape}
          bookSpread={isTabletLandscape}
          reloadNonce={reloadNonce}
          isOnline={isOnline}
          activeAyahKey={activeAyahKey}
          activeWordKey={activeWordKey}
          searchMatchedWordKeys={searchMatchedWordKeys}
          recitedWordKeys={isRecitationListening ? recitedWordKeys : undefined}
          currentRecitedWordKey={
            isRecitationListening ? currentRecitedWordKey : null
          }
          onTapWordDuringRecitation={
            isRecitationListening ? handleTapWordDuringRecitation : undefined
          }
          testMode={testMode}
          revealedAyahs={revealedAyahs}
          getMemorizedSetForPage={getMemorizedSetForPage}
          getFluentSetForPage={getFluentSetForPage}
          onRetry={handleRetryPageLoad}
          onToggleRevealAyah={handleToggleRevealAyah}
          onTapAyahMarker={handleTapAyahMarker}
          onLongPressAyahMarker={handleLongPressAyahMarker}
          onLongPressWord={handleLongPressWord}
          isRecitationListening={isRecitationListening}
          onToggleVoiceRecitation={handleToggleVoiceRecitation}
        />
      );
    },
    [
      activeAyahKey,
      activeWordKey,
      currentRecitedWordKey,
      getFluentSetForPage,
      getMemorizedSetForPage,
      handleLongPressAyahMarker,
      handleLongPressWord,
      handleRetryPageLoad,
      handleTapAyahMarker,
      handleTapWordDuringRecitation,
      handleToggleRevealAyah,
      isOnline,
      isPhoneLandscape,
      isRecitationListening,
      isTabletLandscape,
      leftFluentSet,
      leftLoaded,
      leftMemorizedSet,
      leftPageNum,
      recitedWordKeys,
      reloadNonce,
      revealedAyahs,
      rightFluentSet,
      rightLoaded,
      rightMemorizedSet,
      rightPageNum,
      searchMatchedWordKeys,
      testMode,
    ]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.mushafReader.dialogAria} · ${pageLabelCompact}`}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 w-screen h-dvh z-[45] bg-[#F6F2E9] text-[#4A1D24] overflow-hidden select-none"
    >
      {/* ====================================================================
       * 1. FULL-VIEWPORT EDGE-TO-EDGE MUSHAF CANVAS (100vw x 100dvh, ZERO SHIFT)
       *    Single tap anywhere toggles ALL overlay menus cleanly
       * ==================================================================== */}
      <article
        onClick={handleMushafSurfaceClick}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerCancel}
        onDragStart={(e) => e.preventDefault()}
        className={`mushaf-page-frame relative w-full h-full select-none bg-[#F6F1E7] pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] ${
          isDraggingPage ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
      >
        <div
          className={
            isPhoneLandscape
              ? 'mushaf-phone-landscape-viewport'
              : isTabletLandscape
                ? 'mushaf-tablet-landscape-viewport'
                : isTabletPortrait
                  ? 'mushaf-tablet-portrait-viewport'
                  : 'relative w-full h-full overflow-hidden'
          }
        >
          <div
            ref={bookContainerRef}
            className={
              isPhoneLandscape
                ? 'mushaf-phone-landscape-book'
                : isTabletLandscape
                  ? 'mushaf-tablet-landscape-book'
                  : isTabletPortrait
                    ? 'mushaf-tablet-portrait-book'
                    : 'relative w-full h-full overflow-hidden'
            }
          >
            <div className="mushaf-page-sheet">
              <MushafBookFlipStage
                isSpreadMode={isSpreadMode}
                rightPageNum={rightPageNum}
                leftPageNum={leftPageNum}
                flipState={flipState}
                renderHalfPage={renderBookHalfPage}
              />
            </div>
          </div>
        </div>
      </article>

      {/* ====================================================================
       * 2. OVERLAY TOP BAR (Fixed above Mushaf — ZERO layout shift)
       *    Surah • Juz | Tilawah Audio | Uji Hafalan Eye | Hal. X/604 | Bookmark
       * ==================================================================== */}
      <header
        aria-hidden={!isChromeVisible}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`fixed top-0 inset-x-0 z-[50] px-2.5 sm:px-4 pt-[calc(0.5rem+env(safe-area-inset-top,0px))] transition-all duration-200 ease-out ${
          isChromeVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="relative mx-auto max-w-[560px]">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 bg-[#F7F2E7]/88 backdrop-blur-xl backdrop-saturate-150 border border-white/85 rounded-2xl px-2.5 sm:px-3 py-1 shadow-[0_8px_24px_rgba(74,29,36,0.12),inset_0_1.5px_2px_rgba(255,255,255,0.88)]">
            {/* Left: Clickable Surah Name • Juz */}
            <button
              type="button"
              tabIndex={isChromeVisible ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation();
                setIsPageJumpPopoverOpen(false);
                setIsTestModePopoverOpen(false);
                setQuickJumpTab('surah');
                setQuickPageInput(String(pageNumber));
                setIsQuickJumpOpen(true);
              }}
              className="flex min-h-[34px] min-w-0 items-center gap-1.5 rounded-xl px-1.5 py-0.5 text-start transition-colors hover:bg-white/50 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24]"
              aria-label={t.mushafReader.chooseSurahJuzAria}
            >
              <span className="truncate text-xs sm:text-sm font-bold text-[#4A1D24] tracking-tight">
                {topSurahLabel}
              </span>
              <span
                aria-hidden="true"
                className="text-[#8E6F2C]/80 font-bold shrink-0"
              >
                •
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-semibold text-[#4A1D24]/85 tabular-nums">
                {t.mushafReader.juzPrefix(topJuzNumber)}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8E6F2C]" />
            </button>

            {/* Right: Offline Badge + Tilawah Audio + Eye (Uji Hafalan) + Page Jump + Bookmark */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {(!isOnline || isAnyUsingFallbackFont) && (
                <span
                  role="status"
                  title={
                    isAnyUsingFallbackFont
                      ? t.mushafReader.offlineUthmaniTooltip
                      : t.mushafReader.offlineTooltip
                  }
                  className="inline-flex h-7 items-center gap-1 rounded-xl border border-[#8E6F2C]/35 bg-[#4A1D24] px-2 text-[10px] font-bold text-[#FAF6EB] whitespace-nowrap"
                >
                  <WifiOff className="h-3 w-3 text-[#D8C4A9] shrink-0" />
                  <span className="hidden sm:inline">
                    {isAnyUsingFallbackFont
                      ? t.mushafReader.offlineUthmaniBadge
                      : t.mushafReader.offlineBadge}
                  </span>
                </span>
              )}

              {/* Tilawah Audio Toggle Button */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenOrToggleTilawahBar();
                }}
                aria-pressed={isAudioPlayerOpen}
                aria-label={
                  isAudioPlayerOpen
                    ? t.mushafReader.closeTilawahAria
                    : t.mushafReader.openTilawahAria
                }
                title={t.mushafReader.tilawahTooltip}
                className={`relative flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                  isAudioPlayerOpen ||
                  audioStatus === 'playing' ||
                  audioStatus === 'loading'
                    ? 'bg-[#4A1D24] border-[#4A1D24] text-[#FAF6EB] shadow-xs'
                    : 'bg-white/60 border-white/85 text-[#4A1D24] hover:bg-white/85'
                }`}
              >
                <Volume2
                  className={`h-4 w-4 ${
                    !isAudioPlayerOpen && audioStatus === 'playing'
                      ? 'animate-pulse'
                      : ''
                  }`}
                />
                {!isAudioPlayerOpen &&
                  (audioStatus === 'playing' || audioStatus === 'loading') && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D4AF37] border border-[#4A1D24]" />
                    </span>
                  )}
              </button>

              {/* Voice Recitation Word-by-Word Mic Trigger (Next to Eye Icon) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleVoiceRecitation();
                }}
                aria-pressed={isRecitationListening}
                aria-label={
                  isRecitationListening
                    ? (t.mushafReader.recitationMicStopAria ??
                      'Hentikan ikuti bacaan suara')
                    : (t.mushafReader.recitationMicStartAria ??
                      'Mulai ikuti bacaan suara per kata')
                }
                title={
                  isRecitationListening
                    ? (t.mushafReader.recitationMicActiveTitle ??
                      'Mikrofon aktif mengikuti bacaan (klik untuk berhenti)')
                    : (t.mushafReader.recitationMicIdleTitle ??
                      'Ikuti bacaan ayat per kata dengan suara')
                }
                className={`relative flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                  isRecitationListening
                    ? 'bg-[#6D28D9] border-[#A78BFA] text-[#FAF6EB] shadow-[0_0_12px_rgba(139,92,246,0.55)]'
                    : 'bg-white/60 border-white/85 text-[#4A1D24] hover:bg-white/85'
                }`}
              >
                {isRecitationListening ? (
                  <>
                    <Mic className="h-4 w-4 animate-pulse" />
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-300 border border-[#4A1D24]" />
                    </span>
                  </>
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              {/* Mode Uji Hafalan Eye Trigger */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPageJumpPopoverOpen(false);
                  setIsTestModePopoverOpen((prev) => !prev);
                }}
                aria-expanded={isTestModePopoverOpen}
                aria-haspopup="dialog"
                aria-pressed={testMode !== 'normal'}
                aria-label={
                  testMode === 'normal'
                    ? t.mushafReader.testModeOpenAria
                    : t.mushafReader.testModeActiveAria
                }
                title={t.mushafReader.testModeTitle}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] ${
                  testMode !== 'normal' || isTestModePopoverOpen
                    ? 'bg-[#2D6A4F] border-[#2D6A4F] text-[#FAF6EB] shadow-xs'
                    : 'bg-white/60 border-white/85 text-[#4A1D24] hover:bg-white/85'
                }`}
              >
                {testMode === 'normal' ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>

              {/* Interactive Page Jump Trigger */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTestModePopoverOpen(false);
                  setQuickPageInput(String(pageNumber));
                  setIsPageJumpPopoverOpen((prev) => !prev);
                }}
                aria-expanded={isPageJumpPopoverOpen}
                aria-haspopup="dialog"
                className={`inline-flex min-h-[32px] items-center gap-1 rounded-xl border px-2 sm:px-2.5 py-1 text-xs font-bold tabular-nums whitespace-nowrap transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                  isPageJumpPopoverOpen
                    ? 'bg-[#4A1D24] border-[#4A1D24] text-[#FAF6EB] shadow-xs'
                    : 'bg-white/60 border-white/85 text-[#8E6F2C] hover:bg-white/85'
                }`}
                aria-label={`${pageLabelCompact} / 604 · ${t.mushafReader.pageJumpAria}`}
              >
                <span>{pageLabelCompact}</span>
                <span
                  className={`text-[10px] font-medium ${
                    isPageJumpPopoverOpen
                      ? 'text-[#E7DEC8]/85'
                      : 'text-[#4A1D24]/55'
                  }`}
                >
                  / 604
                </span>
              </button>

              {/* Bookmark Toggle */}
              {onToggleBookmark && (
                <button
                  type="button"
                  tabIndex={isChromeVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(actionTargetPage);
                  }}
                  aria-pressed={activeBookmarkState}
                  aria-label={
                    activeBookmarkState
                      ? `${t.mushafReader.bookmarkRemoveAria} (${actionTargetPage})`
                      : `${t.mushafReader.bookmarkAddAria} (${actionTargetPage})`
                  }
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                    activeBookmarkState
                      ? 'bg-[#8E6F2C] border-[#8E6F2C] text-[#F7F2E7] shadow-sm'
                      : 'bg-white/60 border-white/85 text-[#4A1D24] hover:bg-white/85'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${activeBookmarkState ? 'fill-current' : ''}`}
                  />
                </button>
              )}

              {/* Edge Menu Trigger (Account & Offline Downloads) */}
              {onOpenEdgeMenu && (
                <button
                  type="button"
                  tabIndex={isChromeVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenEdgeMenu();
                  }}
                  aria-label={t.mushafReader.edgeMenuAria}
                  title={t.mushafReader.edgeMenuTitle}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/85 bg-white/60 text-[#4A1D24] hover:bg-white/85 transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24]"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Mode Uji Hafalan Popover */}
          {isChromeVisible && isTestModePopoverOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTestModePopoverOpen(false);
                }}
                className="fixed inset-0 z-30 bg-[#2D1418]/20 backdrop-blur-[1px]"
              />
              <div
                role="dialog"
                aria-label={t.mushafReader.testModeTitle}
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 left-0 top-[calc(100%+0.45rem)] z-40 rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/96 backdrop-blur-xl p-3.5 shadow-[0_16px_40px_rgba(45,20,24,0.20),inset_0_1px_1.5px_rgba(255,255,255,0.9)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#2D6A4F]">
                    <EyeOff className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.mushafReader.testModeTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsTestModePopoverOpen(false);
                    }}
                    aria-label={t.mushafReader.testModeCloseAria}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div
                  role="group"
                  aria-label={t.mushafReader.testModeGroupAria}
                  className="grid grid-cols-3 gap-1 rounded-xl bg-[#EAE0D0] p-1"
                >
                  {(
                    [
                      { id: 'normal', label: t.mushafReader.testModeNormal },
                      {
                        id: 'first_words',
                        label: t.mushafReader.testModeFirstWords,
                      },
                      { id: 'hide_all', label: t.mushafReader.testModeHideAll },
                    ] as const
                  ).map((opt) => {
                    const active = testMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTestMode(opt.id);
                        }}
                        aria-pressed={active}
                        className={`min-h-[34px] rounded-lg px-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? opt.id === 'normal'
                              ? 'bg-[#4A1D24] text-[#FAF6EB] shadow-xs'
                              : 'bg-[#2D6A4F] text-[#FAF6EB] shadow-xs'
                            : 'text-[#4A1D24]/80 hover:bg-white/60'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] leading-relaxed text-[#5B4C3E]">
                  {testMode === 'normal'
                    ? t.mushafReader.testModeDescNormal
                    : testMode === 'first_words'
                      ? t.mushafReader.testModeDescFirstWords
                      : t.mushafReader.testModeDescHideAll}
                </p>

                {testMode !== 'normal' && revealedAyahs.size > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRevealedAyahs(new Set());
                    }}
                    className="w-full min-h-[34px] rounded-xl border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-3 text-xs font-bold text-[#2D6A4F] transition-colors hover:bg-[#2D6A4F]/18 active:scale-[0.98] cursor-pointer"
                  >
                    {t.mushafReader.testModeRehideAll} ({revealedAyahs.size})
                  </button>
                )}
              </div>
            </>
          )}

          {/* Compact Page-Jump Slider Popover (1–604) */}
          {isChromeVisible && isPageJumpPopoverOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPageJumpPopoverOpen(false);
                }}
                className="fixed inset-0 z-30 bg-[#2D1418]/20 backdrop-blur-[1px]"
              />
              <div
                role="dialog"
                aria-label={t.mushafReader.pageJumpRegionAria}
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 left-0 top-[calc(100%+0.45rem)] z-40 rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/96 backdrop-blur-xl p-3.5 shadow-[0_16px_40px_rgba(45,20,24,0.20),inset_0_1px_1.5px_rgba(255,255,255,0.9)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#4A1D24]">
                    {t.mushafReader.pageJumpTitle}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPageJumpPopoverOpen(false);
                    }}
                    aria-label={t.mushafReader.pageJumpCloseAria}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <MushafPageScrubber
                  embedded
                  pageNumber={pageNumber}
                  currentJuzNumber={topJuzNumber}
                  onCommitPage={commitSliderPage}
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const parsed = Number(quickPageInput.trim());
                    if (
                      Number.isInteger(parsed) &&
                      parsed >= 1 &&
                      parsed <= 604
                    ) {
                      commitSliderPage(parsed);
                      setIsPageJumpPopoverOpen(false);
                    }
                  }}
                  className="flex items-center gap-2 pt-0.5"
                >
                  <input
                    type="number"
                    min={1}
                    max={604}
                    inputMode="numeric"
                    value={quickPageInput}
                    onChange={(e) => setQuickPageInput(e.target.value)}
                    placeholder={t.mushafReader.pageJumpPlaceholder}
                    aria-label={t.mushafReader.pageJumpInputAria}
                    className="flex-1 min-h-[36px] rounded-xl border border-[#D8CBB8] bg-white/85 px-3 text-xs font-bold text-[#2D1418] tabular-nums placeholder:text-[#4A1D24]/45 focus:border-[#4A1D24] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] rounded-xl bg-[#4A1D24] px-3.5 text-xs font-bold text-[#FAF6EB] shadow-2xs transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    {t.mushafReader.pageJumpSubmit}
                  </button>
                </form>

                {/* Cari Ayat (Teks Arab / Surat:Ayat) dengan Daftar Kemungkinan Ayat yang Mirip */}
                <MushafAyahSearchSection
                  onSelectMatch={handleSelectAyahSearchMatch}
                  onPreloadPages={handlePreloadSearchPages}
                />
              </div>
            </>
          )}
        </div>
      </header>

      {recitationError && (
        <div
          role="alert"
          className="fixed top-[calc(3.5rem+env(safe-area-inset-top,0px))] inset-x-0 z-[52] flex justify-center px-4 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#4A1D24]/95 border border-[#D4AF37]/40 px-3.5 py-1.5 text-xs font-medium text-[#FAF6EB] shadow-lg backdrop-blur-md">
            <span>{recitationError}</span>
            <button
              type="button"
              onClick={() => setRecitationError(null)}
              aria-label={
                t.mushafReader.recitationCloseAlertAria ??
                'Tutup pesan mikrofon'
              }
              className="rounded-full p-0.5 text-[#FAF6EB]/80 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
       * 3. OVERLAY SIDE NAVIGATION ARROWS (< Next RTL | Prev RTL >)
       * ==================================================================== */}
      <button
        type="button"
        disabled={!canGoNext}
        tabIndex={isChromeVisible ? 0 : -1}
        aria-hidden={!isChromeVisible}
        onClick={(e) => {
          e.stopPropagation();
          goNextPage();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        aria-label={t.mushafReader.nextPageAria}
        title={`${t.mushafReader.nextPageAria} (←)`}
        className={`fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-[49] flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#FAF6EB]/88 backdrop-blur-xl border border-[#D8CBB8] text-[#4A1D24] shadow-[0_6px_20px_rgba(36,28,21,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.88)] transition-all duration-200 ease-out hover:bg-[#FAF6EB] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
          isChromeVisible
            ? 'opacity-100 translate-x-0 pointer-events-auto'
            : 'opacity-0 -translate-x-3 pointer-events-none'
        }`}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        disabled={!canGoPrev}
        tabIndex={isChromeVisible ? 0 : -1}
        aria-hidden={!isChromeVisible}
        onClick={(e) => {
          e.stopPropagation();
          goPrevPage();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        aria-label={t.mushafReader.prevPageAria}
        title={`${t.mushafReader.prevPageAria} (→)`}
        className={`fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-[49] flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#FAF6EB]/88 backdrop-blur-xl border border-[#D8CBB8] text-[#4A1D24] shadow-[0_6px_20px_rgba(36,28,21,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.88)] transition-all duration-200 ease-out hover:bg-[#FAF6EB] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
          isChromeVisible
            ? 'opacity-100 translate-x-0 pointer-events-auto'
            : 'opacity-0 translate-x-3 pointer-events-none'
        }`}
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* ====================================================================
       * 4. FLOATING TILAWAH AUDIO PLAYER BAR (Pure Overlay)
       * ==================================================================== */}
      <MushafAudioPlayerBar
        isOpen={isAudioPlayerOpen}
        isChromeVisible={isChromeVisible}
        currentTrack={playingAyah}
        fallbackSurahId={visibleAyahPlaylist[0]?.surahId ?? primarySurahId}
        fallbackAyahNumber={visibleAyahPlaylist[0]?.ayahNumber ?? 1}
        audioStatus={audioStatus}
        selectedQariId={selectedQariId}
        ayahRepeatTarget={audioSnap.ayahRepeatTarget}
        ayahIteration={audioSnap.ayahIteration}
        rangeIteration={audioSnap.rangeIteration}
        surahRange={audioSnap.surahRange}
        currentTime={audioSnap.currentTime}
        duration={audioSnap.duration}
        isOfflineSource={audioSnap.isOfflineSource}
        errorMessage={audioSnap.errorMessage}
        canPrev={murottalAudioEngine.canGoPrev()}
        canNext={murottalAudioEngine.canGoNext()}
        onSelectQari={handleSelectQari}
        onUpdateSurahRange={handleUpdateSurahRange}
        onTogglePlayPause={handleTogglePlayPauseAudio}
        onSeek={handleSeekAudio}
        onPrevTrack={handlePrevTrackAudio}
        onNextTrack={handleNextTrackAudio}
        onSelectRangeRepeat={handleSelectRangeRepeat}
        onSelectAyahRepeat={handleSelectAyahRepeat}
        onClose={() => murottalAudioEngine.closePlayer()}
      />

      {/* ====================================================================
       * 5. OVERLAY BOTTOM ACTION BAR (Sudah Hafal | Sudah Lancar | Tilawah)
       *    Positioned above FloatingBottomNav with ZERO layout shift
       * ==================================================================== */}
      <div
        aria-hidden={!isChromeVisible}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`fixed inset-x-3 bottom-[calc(4.15rem+env(safe-area-inset-bottom,0px))] z-[50] mx-auto max-w-[520px] transition-all duration-200 ease-out ${
          isChromeVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="space-y-1.5">
          {/* In 2-page spread mode, compact page selector pill (Hal. Kanan / Hal. Kiri) */}
          {isSpreadMode && leftPageNum && (
            <div dir="ltr" className="flex items-center justify-center">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#D8CBB8] bg-[#FAF6EB]/92 backdrop-blur-md p-0.5 shadow-xs">
                <button
                  type="button"
                  tabIndex={isChromeVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSpreadActionPage(leftPageNum);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                    actionTargetPage === leftPageNum
                      ? 'bg-[#4A1D24] text-[#FAF6EB]'
                      : 'text-[#4A1D24]/75 hover:text-[#4A1D24]'
                  }`}
                >
                  {t.mushafReader.leftPageLabel(leftPageNum)}
                </button>
                <button
                  type="button"
                  tabIndex={isChromeVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSpreadActionPage(rightPageNum);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                    actionTargetPage === rightPageNum
                      ? 'bg-[#4A1D24] text-[#FAF6EB]'
                      : 'text-[#4A1D24]/75 hover:text-[#4A1D24]'
                  }`}
                >
                  {t.mushafReader.rightPageLabel(rightPageNum)}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {onTogglePageMemorized && (
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePageMemorized(actionTargetPage);
                }}
                aria-pressed={actionPageMemorized}
                className={`flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                  actionPageMemorized
                    ? 'bg-[#4A1D24] border-[#4A1D24] text-[#FAF6EB] shadow-[0_4px_14px_rgba(74,29,36,0.28)]'
                    : 'bg-[#FAF6EB]/92 backdrop-blur-md border-[#D8CBB8] text-[#4A1D24] hover:bg-[#FAF6EB] shadow-[0_2px_8px_rgba(36,28,21,0.08)]'
                }`}
              >
                <Check
                  className={`h-3.5 w-3.5 shrink-0 stroke-[2.75] transition-opacity ${
                    actionPageMemorized ? 'opacity-100' : 'opacity-40'
                  }`}
                />
                <span>
                  {actionPageMemorized
                    ? t.mushafReader.memorizedOn
                    : t.mushafReader.memorizedOff}
                </span>
              </button>
            )}

            {onTogglePageFluent && (
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePageFluent(actionTargetPage);
                }}
                aria-pressed={actionPageFluent}
                className={`flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7A3C] ${
                  actionPageFluent
                    ? 'bg-[#9C7A3C] border-[#9C7A3C] text-[#FAF6EB] shadow-[0_4px_14px_rgba(156,122,60,0.30)]'
                    : 'bg-[#FAF6EB]/92 backdrop-blur-md border-[#D8CBB8] text-[#6E5423] hover:bg-[#FAF6EB] shadow-[0_2px_8px_rgba(36,28,21,0.08)]'
                }`}
              >
                <Check
                  className={`h-3.5 w-3.5 shrink-0 stroke-[2.75] transition-opacity ${
                    actionPageFluent ? 'opacity-100' : 'opacity-40'
                  }`}
                />
                <span>
                  {actionPageFluent
                    ? t.mushafReader.fluentOn
                    : t.mushafReader.fluentOff}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 6. LONG-PRESS AYAH POP-UP MENU (Anchored near pressed ayah marker)
       * ==================================================================== */}
      <MushafAyahLongPressMenu
        target={longPressTarget}
        isMemorized={
          longPressTarget
            ? getMemorizedSetForPage(longPressTarget.pageNumber).has(
                `${longPressTarget.surahId}:${longPressTarget.ayahNumber}`
              )
            : false
        }
        isFluent={
          longPressTarget
            ? getFluentSetForPage(longPressTarget.pageNumber).has(
                `${longPressTarget.surahId}:${longPressTarget.ayahNumber}`
              )
            : false
        }
        isPlayingThisAyah={
          longPressTarget !== null &&
          playingAyah !== null &&
          playingAyah.surahId === longPressTarget.surahId &&
          playingAyah.ayahNumber === longPressTarget.ayahNumber &&
          audioStatus === 'playing'
        }
        onToggleMemorized={onToggleAyahMemorized}
        onToggleFluent={onToggleAyahFluent}
        onPlayAyahTilawah={handlePlayFromLongPress}
        onOpenTafsir={(pNum, sId, aNum) =>
          setTafsirTargetAyah({
            pageNumber: pNum,
            surahId: sId,
            ayahNumber: aNum,
          })
        }
        onClose={() => setLongPressTarget(null)}
      />

      {/* ====================================================================
       * 6B. LONG-PRESS WORD MEANING POPOVER (Anchored near pressed word)
       * ==================================================================== */}
      <MushafWordMeaningPopover
        target={wordMeaningTarget}
        onOpenTafsir={(pNum, sId, aNum) =>
          setTafsirTargetAyah({
            pageNumber: pNum,
            surahId: sId,
            ayahNumber: aNum,
          })
        }
        onClose={() => setWordMeaningTarget(null)}
      />

      {/* ====================================================================
       * 7. QUICK JUMP MODAL (Surat / Juz 1–30 / Halaman 1–604)
       * ==================================================================== */}
      {isQuickJumpOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.mushafReader.quickJumpTitle}
            onClick={(e) => {
              e.stopPropagation();
              setIsQuickJumpOpen(false);
            }}
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#2D1418]/45 backdrop-blur-xs p-3 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-[#F7F2E7]/95 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(45,20,24,0.26)]"
            >
              <div className="flex items-center justify-between border-b border-[#8E6F2C]/20 px-4 py-3.5">
                <h3 className="text-sm font-bold text-[#4A1D24]">
                  {t.mushafReader.quickJumpTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsQuickJumpOpen(false)}
                  aria-label={t.mushafReader.quickJumpCloseAria}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-[#4A1D24] hover:bg-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-4 pt-3 pb-2">
                <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#E7DEC8]/80 p-1">
                  {(
                    [
                      { id: 'surah', label: t.mushafReader.quickJumpTabSurah },
                      { id: 'juz', label: t.mushafReader.quickJumpTabJuz },
                      { id: 'page', label: t.mushafReader.quickJumpTabPage },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setQuickJumpTab(tab.id)}
                      className={`min-h-[36px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        quickJumpTab === tab.id
                          ? 'bg-[#4A1D24] text-[#F7F2E7] shadow-sm'
                          : 'text-[#4A1D24]/75 hover:bg-white/50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 pb-5 pt-1">
                {quickJumpTab === 'surah' && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={quickSurahFilter}
                      onChange={(e) => setQuickSurahFilter(e.target.value)}
                      placeholder={t.mushafReader.quickJumpSearchPlaceholder}
                      className="w-full min-h-[42px] rounded-2xl border border-[#8E6F2C]/30 bg-white/80 px-3.5 text-sm text-[#2D1418] placeholder:text-[#4A1D24]/45 focus:border-[#4A1D24] focus:outline-none"
                    />
                    <div className="divide-y divide-[#8E6F2C]/15 rounded-2xl border border-white/70 bg-[#F5EFE2]/80 overflow-hidden">
                      {filteredSurahs.map((s) => {
                        const startPage = SURAH_START_PAGE[s.n] ?? 1;
                        const isCurrent = primarySurahId === s.n;
                        return (
                          <button
                            key={s.n}
                            type="button"
                            onClick={() => {
                              selectPageFromQuickJump(startPage);
                              setQuickSurahFilter('');
                            }}
                            className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-[#4A1D24]/10'
                                : 'hover:bg-white/60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4A1D24] text-[11px] font-bold text-[#F7F2E7] tabular-nums">
                                {s.n}
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-[#4A1D24] truncate">
                                  {getSurahDisplayName(s.n) || s.en}
                                </p>
                                <p className="text-[11px] text-[#8E6F2C] tabular-nums">
                                  {t.mushafReader.pageShort(startPage)}
                                </p>
                              </div>
                            </div>
                            <span className="font-arabic text-lg text-[#4A1D24] shrink-0">
                              {s.ar}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {quickJumpTab === 'juz' && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {Array.from({ length: 30 }, (_, idx) => {
                      const juz = idx + 1;
                      const startPage = JUZ_START_PAGE[juz] ?? 1;
                      const isCurrentJuz = topJuzNumber === juz;
                      return (
                        <button
                          key={juz}
                          type="button"
                          onClick={() => {
                            selectPageFromQuickJump(startPage);
                          }}
                          className={`flex flex-col items-center justify-center rounded-2xl border p-3 transition-all cursor-pointer active:scale-95 ${
                            isCurrentJuz
                              ? 'bg-[#4A1D24] border-[#4A1D24] text-[#F7F2E7] shadow-sm'
                              : 'bg-[#F5EFE2]/90 border-white/75 text-[#4A1D24] hover:bg-white'
                          }`}
                        >
                          <span className="text-xs font-bold tabular-nums">
                            {t.mushafReader.juzPrefix(juz)}
                          </span>
                          <span
                            className={`mt-0.5 text-[10px] tabular-nums ${
                              isCurrentJuz
                                ? 'text-[#E7DEC8]'
                                : 'text-[#8E6F2C]'
                            }`}
                          >
                            {t.mushafReader.pageShort(startPage)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {quickJumpTab === 'page' && (
                  <div className="space-y-4 pt-2">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const parsed = Number(quickPageInput.trim());
                        if (
                          Number.isInteger(parsed) &&
                          parsed >= 1 &&
                          parsed <= 604
                        ) {
                          selectPageFromQuickJump(parsed);
                        }
                      }}
                      className="space-y-3"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="quick-page-number"
                          className="block text-xs font-bold text-[#4A1D24]"
                        >
                          {t.mushafReader.quickJumpEnterPage}
                        </label>
                        <input
                          id="quick-page-number"
                          type="number"
                          min={1}
                          max={604}
                          inputMode="numeric"
                          value={quickPageInput}
                          onChange={(e) => setQuickPageInput(e.target.value)}
                          placeholder={t.mushafReader.quickJumpExamplePlaceholder}
                          className="w-full min-h-[46px] rounded-2xl border border-[#8E6F2C]/35 bg-white/85 px-4 text-base font-bold text-[#2D1418] tabular-nums focus:border-[#4A1D24] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full min-h-[46px] rounded-2xl bg-[#4A1D24] text-sm font-bold text-[#F7F2E7] shadow-sm transition-transform active:scale-[0.98] cursor-pointer"
                      >
                        {t.mushafReader.quickJumpOpenPage}
                      </button>
                    </form>

                    <MushafAyahSearchSection
                      onSelectMatch={handleSelectAyahSearchMatch}
                      onPreloadPages={handlePreloadSearchPages}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ====================================================================
       * 8. IN-PAGE 4-KITAB COLLAPSIBLE TAFSIR DRAWER (Stays inside Mushaf)
       * ==================================================================== */}
      <MushafTafsirDrawer
        isOpen={tafsirTargetAyah !== null}
        surahId={tafsirTargetAyah?.surahId ?? 1}
        ayahNumber={tafsirTargetAyah?.ayahNumber ?? 1}
        pageNumber={tafsirTargetAyah?.pageNumber ?? pageNumber}
        juzNumber={
          PAGE_BY_NUM[tafsirTargetAyah?.pageNumber ?? pageNumber]?.j ??
          topJuzNumber
        }
        ayahArabicText={tafsirArabicText}
        onClose={() => setTafsirTargetAyah(null)}
      />
    </div>
  );
};
