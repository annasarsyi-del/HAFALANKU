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
  GitCompareArrows,
  Menu,
  Mic,
  Moon,
  RefreshCw,
  Search,
  Sun,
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
import { getRecitationMicContent } from '../i18n/recitationMicContent';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useQuranRecitationMic } from '../hooks/useQuranRecitationMic';
import { buildPageRecitationTokens } from '../lib/quranRecitationMatcher';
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
  MushafBookFlipStage,
  type BookFlipState,
} from './MushafBookFlipStage';
import { MushafPageScrubber } from './MushafPageScrubber';
import { MushafSurahHeaderBanner } from './MushafSurahHeaderBanner';
import { hasMutasyabihatEntry } from '../data/mutasyabihat';
import {
  MushafMutasyabihatModal,
  type MushafMutasyabihatTarget,
} from './MushafMutasyabihatModal';
import {
  MushafWordMeaningPopover,
  type MushafAyahEndToken,
  type MushafAyahWordToken,
  type MushafWordLongPressTarget,
} from './MushafWordMeaningPopover';
import { MushafSurahInfoModal } from './MushafSurahInfoModal';
import { MushafVerseSearchModal } from './MushafVerseSearchModal';
import { MushafRecitationMicBar } from './MushafRecitationMicBar';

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
 * Ayah Marker Medallion (Purely Non-Interactive Ink Ornament)
 * ============================================================================ */

interface AyahEndMarkerProps {
  endMarker: QcfLineWord;
  useFallbackFont: boolean;
  isNightMode?: boolean;
  isActive: boolean;
  isRecitedByMic?: boolean;
  isFluent: boolean;
  isMemorized: boolean;
  isMutasyabihat?: boolean;
}

const AyahEndMarker: React.FC<AyahEndMarkerProps> = React.memo(
  ({
    endMarker,
    useFallbackFont,
    isNightMode = false,
    isActive,
    isRecitedByMic = false,
    isFluent,
    isMemorized,
    isMutasyabihat = false,
  }) => {
    // Pure crisp ink color on the native QCF V2 ayah medallion — non-interactive per specification
    const endColorClass = isNightMode
      ? isRecitedByMic
        ? 'mushaf-recited-end--night'
        : isActive
          ? 'mushaf-ayah-glow-end--night'
          : isMutasyabihat
            ? 'mushaf-mutasyabihat-end--night'
            : isFluent
              ? 'text-[#E3BE72]'
              : isMemorized
                ? 'text-[#E4A9B2]'
                : 'text-[#D0B47E]'
      : isRecitedByMic
        ? 'mushaf-recited-end--day'
        : isActive
          ? 'mushaf-ayah-glow-end--day'
          : isMutasyabihat
            ? 'mushaf-mutasyabihat-end--day'
            : isFluent
              ? 'text-[#9C7A3C]'
              : isMemorized
                ? 'text-[#4A1D24]'
                : 'text-[#7C6335]';

    return (
      <span
        onContextMenu={(e) => e.preventDefault()}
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
    className,
    onShortClick,
    onLongPressWord,
  }) => {
    const timerRef = useRef<number | null>(null);
    const resetTriggerTimerRef = useRef<number | null>(null);
    const startPosRef = useRef<{ x: number; y: number } | null>(null);
    const triggeredRef = useRef(false);

    const clearTimer = useCallback(() => {
      if (timerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => {
        clearTimer();
        if (
          resetTriggerTimerRef.current !== null &&
          typeof window !== 'undefined'
        ) {
          window.clearTimeout(resetTriggerTimerRef.current);
        }
      };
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
        if (typeof window !== 'undefined') {
          window.getSelection()?.removeAllRanges();
          if (resetTriggerTimerRef.current !== null) {
            window.clearTimeout(resetTriggerTimerRef.current);
          }
          resetTriggerTimerRef.current = window.setTimeout(() => {
            triggeredRef.current = false;
            resetTriggerTimerRef.current = null;
          }, 700);
        }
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
      }, 480);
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

    return (
      <span
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        className={className}
      >
        {renderedGlyph}
      </span>
    );
  }
);

MushafWordToken.displayName = 'MushafWordToken';

/* ============================================================================
 * Single Exact Madinah Mushaf Line Row (QCF V2 Native Glyphs, Justified RTL)
 * ============================================================================ */

interface MushafTextLineProps {
  pageNumber: number;
  words: QcfLineWord[];
  centered: boolean;
  pageFontFamily: string;
  useFallbackFont: boolean;
  isNightMode?: boolean;
  isMutasyabihatMode?: boolean;
  fontVersion: number | null;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  onToggleRevealAyah?: (ayahKey: string) => void;
  onOpenMutasyabihat?: (target: MushafMutasyabihatTarget) => void;
  memorizedAyahSet?: Set<string>;
  fluentAyahSet?: Set<string>;
  isMicFollowActive?: boolean;
  isMicHideWords?: boolean;
  recitedWordKeys?: Set<string>;
  nextExpectedWordKey?: string | null;
  onMicTapWord?: (wordKey: string) => void;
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
  isNightMode = false,
  isMutasyabihatMode = false,
  fontVersion,
  activeAyahKey,
  activeWordKey,
  testMode,
  revealedAyahs,
  onToggleRevealAyah,
  onOpenMutasyabihat,
  memorizedAyahSet,
  fluentAyahSet,
  isMicFollowActive = false,
  isMicHideWords = false,
  recitedWordKeys,
  nextExpectedWordKey = null,
  onMicTapWord,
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
        className={`mushaf-line-text ${
          isNightMode ? 'text-[#F0ECE1]' : 'text-[#241C15]'
        } ${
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
          const isCurrentAyahGlowing =
            activeAyahKey !== null && wordKey === activeAyahKey;
          const isEndActive =
            activeAyahKey !== null && endKey === activeAyahKey;
          const isEndFluent = endKey
            ? (fluentAyahSet?.has(endKey) ?? false)
            : false;
          const isEndMemorized = endKey
            ? (memorizedAyahSet?.has(endKey) ?? false)
            : false;
          const isMutasyabihatWord =
            isMutasyabihatMode &&
            group.word !== undefined &&
            hasMutasyabihatEntry(group.word.surahId, group.word.ayahNumber);
          const isEndMutasyabihat =
            isMutasyabihatMode &&
            group.endMarker !== undefined &&
            hasMutasyabihatEntry(
              group.endMarker.surahId,
              group.endMarker.ayahNumber
            );

          const isRecitedByMic =
            isMicFollowActive &&
            wordTokenKey !== null &&
            (recitedWordKeys?.has(wordTokenKey) ?? false);
          const isNextMicWord =
            isMicFollowActive &&
            wordTokenKey !== null &&
            nextExpectedWordKey === wordTokenKey;

          const isAyahRevealed = wordKey ? revealedAyahs.has(wordKey) : false;
          const isWordHiddenByTest = (() => {
            if (!group.word) return false;
            if (isRecitedByMic) return false;
            if (isMicHideWords) return true;
            if (testMode === 'normal' || isAyahRevealed) {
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

          const isEndRecitedByMic =
            isMicFollowActive &&
            group.endMarker !== undefined &&
            (isRecitedByMic ||
              (recitedWordKeys?.has(
                `${group.endMarker.surahId}:${group.endMarker.ayahNumber}:${group.endMarker.verseWordCount}`
              ) ??
                false));

          const markerEl = group.endMarker ? (
            <AyahEndMarker
              endMarker={group.endMarker}
              useFallbackFont={useFallbackFont}
              isNightMode={isNightMode}
              isActive={isEndActive}
              isRecitedByMic={isEndRecitedByMic}
              isFluent={isEndFluent}
              isMemorized={isEndMemorized}
              isMutasyabihat={isEndMutasyabihat}
            />
          ) : null;

          // Intercept short click on words for Mic cursor jump, Uji Hafalan peek, or Mutasyabihat card
          const handleWordClick =
            isMicFollowActive && wordTokenKey && onMicTapWord
              ? (e: React.MouseEvent<HTMLSpanElement>) => {
                  e.stopPropagation();
                  onMicTapWord(wordTokenKey);
                }
              : testMode !== 'normal' &&
                  (isWordHiddenByTest || isPeekRevealed) &&
                  wordKey &&
                  onToggleRevealAyah
                ? (e: React.MouseEvent<HTMLSpanElement>) => {
                    e.stopPropagation();
                    onToggleRevealAyah(wordKey);
                  }
                : testMode === 'normal' &&
                    isMutasyabihatWord &&
                    group.word &&
                    onOpenMutasyabihat
                  ? (e: React.MouseEvent<HTMLSpanElement>) => {
                      e.stopPropagation();
                      onOpenMutasyabihat({
                        pageNumber,
                        surahId: group.word!.surahId,
                        ayahNumber: group.word!.ayahNumber,
                      });
                    }
                  : undefined;

          // Zero horizontal padding (no px-0.5) so highlighting never shifts line width or ayah position.
          // When Mic is active, unread words stay normal black/ivory ink; only recited words turn persistent orange.
          const wordVisualClass = isWordHiddenByTest
            ? isNextMicWord
              ? 'blur-[5.5px] opacity-50 underline decoration-[#F97316] decoration-2 underline-offset-4 cursor-pointer select-none'
              : 'blur-[5.5px] opacity-35 hover:opacity-55 cursor-pointer select-none'
            : isRecitedByMic
              ? isNightMode
                ? 'mushaf-recited-word--night cursor-pointer'
                : 'mushaf-recited-word--day cursor-pointer'
              : isExactWordSelected
                ? isNightMode
                  ? 'mushaf-next-word--night'
                  : 'mushaf-next-word--day'
                : isCurrentAyahGlowing
                  ? isNightMode
                    ? 'mushaf-ayah-glow-word--night'
                    : 'mushaf-ayah-glow-word--day'
                  : isMutasyabihatWord && testMode === 'normal'
                    ? isNightMode
                      ? 'mushaf-mutasyabihat-word--night cursor-pointer'
                      : 'mushaf-mutasyabihat-word--day cursor-pointer'
                    : isPeekRevealed
                      ? isNightMode
                        ? 'mushaf-ayah-glow-word--night cursor-pointer'
                        : 'mushaf-ayah-glow-word--day cursor-pointer'
                      : isMicFollowActive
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
                  onShortClick={handleWordClick}
                  onLongPressWord={onLongPressWord}
                  className={`mushaf-qcf-word transition-[color,background-color,text-shadow] duration-200 ${wordVisualClass}`}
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
                onShortClick={handleWordClick}
                onLongPressWord={onLongPressWord}
                className={`mushaf-qcf-word inline-block shrink-0 transition-[color,background-color,text-shadow] duration-200 ${wordVisualClass}`}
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
  isNightMode?: boolean;
  isRecitedByMic?: boolean;
}

const MushafBasmalahLine: React.FC<MushafBasmalahLineProps> = React.memo(
  ({
    useBasmalahFallback,
    fontVersion,
    isNightMode = false,
    isRecitedByMic = false,
  }) => {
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
          className={`mushaf-line-text ${
            isNightMode ? 'text-[#F0ECE1]' : 'text-[#241C15]'
          } mushaf-line-text--centered ${
            useBasmalahFallback ? 'mushaf-line-text--fallback' : ''
          }`}
          style={basmalahStyle}
        >
          {useBasmalahFallback ? (
            <span
              className={`mushaf-qcf-word inline-block shrink-0 ${
                isRecitedByMic
                  ? isNightMode
                    ? 'mushaf-recited-word--night'
                    : 'mushaf-recited-word--day'
                  : ''
              }`}
            >
              {BASMALAH_TEXT}
            </span>
          ) : (
            basmalahWords.map((glyph, idx) => (
              <span
                key={`basmalah-w-${idx}`}
                className={`mushaf-qcf-word inline-block shrink-0 ${
                  isRecitedByMic
                    ? isNightMode
                      ? 'mushaf-recited-word--night'
                      : 'mushaf-recited-word--day'
                    : ''
                }`}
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
  landscapeSingleMode?: boolean;
  isNightMode?: boolean;
  isMutasyabihatMode?: boolean;
  loaded: LoadedPageState;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  memorizedAyahSet: Set<string>;
  fluentAyahSet: Set<string>;
  isMicFollowActive?: boolean;
  isMicHideWords?: boolean;
  recitedWordKeys?: Set<string>;
  nextExpectedWordKey?: string | null;
  onMicTapWord?: (wordKey: string) => void;
  isDraggingPage: boolean;
  dragOffsetX: number;
  onRetry: () => void;
  onToggleRevealAyah: (ayahKey: string) => void;
  onOpenMutasyabihat: (target: MushafMutasyabihatTarget) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
  onLongPressSurah: (surahId: number) => void;
  onLongPressFired: () => void;
}

const MushafPageColumn: React.FC<MushafPageColumnProps> = React.memo(
  ({
    pageNum,
    position,
    compactLandscape = false,
    bookSpread = false,
    landscapeSingleMode = false,
    isNightMode = false,
    isMutasyabihatMode = false,
    loaded,
    activeAyahKey,
    activeWordKey,
    testMode,
    revealedAyahs,
    memorizedAyahSet,
    fluentAyahSet,
    isMicFollowActive = false,
    isMicHideWords = false,
    recitedWordKeys,
    nextExpectedWordKey = null,
    onMicTapWord,
    isDraggingPage,
    dragOffsetX,
    onRetry,
    onToggleRevealAyah,
    onOpenMutasyabihat,
    onLongPressWord,
    onLongPressSurah,
    onLongPressFired,
  }) => {
    const { t } = useLanguage();
    const landscapeScrollRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
      if (landscapeSingleMode && landscapeScrollRef.current) {
        landscapeScrollRef.current.scrollTop = 0;
      }
    }, [landscapeSingleMode, pageNum]);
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

    const isSinglePortrait = position === 'single' && !landscapeSingleMode;
    const leftCornerText = landscapeSingleMode
      ? frameArabicSurah
      : isSinglePortrait
        ? frameArabicSurah
        : position === 'right'
          ? frameArabicSurah
          : frameArabicJuz;
    const rightCornerText = landscapeSingleMode
      ? frameArabicJuz
      : isSinglePortrait
        ? frameArabicJuz
        : position === 'right'
          ? frameArabicJuz
          : frameArabicSurah;

    const outerPaddingClass = landscapeSingleMode
      ? 'p-0'
      : compactLandscape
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

    const paperBgClass = isNightMode
      ? 'bg-[#16181D]'
      : landscapeSingleMode
        ? 'bg-[#FAF6EB]'
        : 'bg-[#F6F1E7]';
    const frameBorderClass = isNightMode ? 'border-[#343944]' : 'border-[#D8CBB8]';
    const cornerOrnamentClass = isNightMode ? 'text-[#C6A769]/80' : 'text-[#B8A282]';

    const renderPageStageInner = () => (
      <>
        {/* Top Running Header */}
        <div
          dir="ltr"
          className={`flex shrink-0 items-center justify-between gap-2 border-b ${frameBorderClass} overflow-visible ${
            landscapeSingleMode
              ? 'px-4 sm:px-7 py-1.5 sm:py-2'
              : compactLandscape
                ? 'h-[22px] px-3.5'
                : 'px-3.5 py-0.5 sm:py-1 gap-3'
          }`}
        >
          <span
            dir="rtl"
            lang="ar"
            className={`font-arabic ${
              isNightMode ? 'text-[#EDE7DA]/90' : 'text-[#241C15]/90'
            } whitespace-nowrap overflow-visible ${
              landscapeSingleMode
                ? 'text-sm sm:text-base leading-[1.6]'
                : compactLandscape
                  ? 'text-[10.5px] leading-[1.35]'
                  : 'text-xs sm:text-sm leading-[1.7]'
            }`}
          >
            {leftCornerText}
          </span>

          <span
            dir="rtl"
            lang="ar"
            className={`font-arabic ${
              isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
            } whitespace-nowrap shrink-0 overflow-visible ${
              landscapeSingleMode
                ? 'text-sm sm:text-base leading-[1.6]'
                : compactLandscape
                  ? 'text-[10.5px] leading-[1.35]'
                  : 'text-xs sm:text-sm leading-[1.7]'
            }`}
          >
            {rightCornerText}
          </span>
        </div>

        <div
          ref={landscapeSingleMode ? landscapeScrollRef : undefined}
          className={
            landscapeSingleMode
              ? 'mushaf-landscape-single-scroll flex flex-col'
              : 'flex flex-1 min-h-0 flex-col overflow-hidden'
          }
        >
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
                      className={`h-3 rounded animate-pulse ${
                        isNightMode ? 'bg-[#262A33]' : 'bg-[#DFD5BE]'
                      } ${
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
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    isNightMode
                      ? 'bg-[#D4B475]/15 text-[#D4B475]'
                      : 'bg-[#4A1D24]/10 text-[#4A1D24]'
                  }`}
                >
                  <BookOpen className="h-6 w-6" />
                </div>
                <p
                  className={`max-w-sm text-sm font-medium leading-relaxed ${
                    isNightMode ? 'text-[#F0ECE1]/85' : 'text-[#4A1D24]/85'
                  }`}
                >
                  {loaded.errorMessage}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetry();
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold shadow-sm transition-transform active:scale-95 cursor-pointer ${
                    isNightMode
                      ? 'bg-[#8E6F2C] text-[#FAF6EB]'
                      : 'bg-[#4A1D24] text-[#F7F2E7]'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.mushafReader.reloadPageBtn}</span>
                </button>
              </div>
            ) : (
              <div
                dir="rtl"
                lang="ar"
                className={`mushaf-lines-stage relative ${
                  position === 'single' && !landscapeSingleMode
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
                          <MushafSurahHeaderBanner
                            surahId={slot.surahId}
                            arabicTitle={arabicTitle}
                            isNightMode={isNightMode}
                            compactLandscape={compactLandscape}
                            landscapeSingleMode={landscapeSingleMode}
                            onLongPressSurah={onLongPressSurah}
                            onLongPressFired={onLongPressFired}
                          />
                        </div>
                      );
                    }

                    if (slot.kind === 'basmalah') {
                      return (
                        <MushafBasmalahLine
                          key={`line-${pageNum}-${slot.lineNumber}-basmalah-${slot.surahId}`}
                          useBasmalahFallback={useBasmalahFallback}
                          fontVersion={loaded.fontReadyVersion}
                          isNightMode={isNightMode}
                          isRecitedByMic={
                            isMicFollowActive &&
                            (recitedWordKeys?.has(`${slot.surahId}:1:1`) ?? false)
                          }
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
                        isNightMode={isNightMode}
                        isMutasyabihatMode={isMutasyabihatMode}
                        fontVersion={loaded.fontReadyVersion}
                        activeAyahKey={activeAyahKey}
                        activeWordKey={activeWordKey}
                        testMode={testMode}
                        revealedAyahs={revealedAyahs}
                        onToggleRevealAyah={onToggleRevealAyah}
                        onOpenMutasyabihat={onOpenMutasyabihat}
                        memorizedAyahSet={memorizedAyahSet}
                        fluentAyahSet={fluentAyahSet}
                        isMicFollowActive={isMicFollowActive}
                        isMicHideWords={isMicHideWords}
                        recitedWordKeys={recitedWordKeys}
                        nextExpectedWordKey={nextExpectedWordKey}
                        onMicTapWord={onMicTapWord}
                        onLongPressWord={onLongPressWord}
                      />
                    );
                  })}
                </div>
              )}
          </div>

          {/* Bottom Centered Arabic Page Number */}
          <div
            className={`border-t ${frameBorderClass} flex shrink-0 items-center justify-center ${
              landscapeSingleMode
                ? 'py-3 px-4'
                : compactLandscape
                  ? 'h-[20px] px-2'
                  : 'px-3 py-0.5'
            }`}
          >
            <div
              className={`inline-flex items-center rounded-full border shadow-2xs ${
                isNightMode
                  ? 'border-[#3C414E] bg-[#1D2027]'
                  : 'border-[#D8CBB8] bg-[#FAF6EB]'
              } ${
                compactLandscape && !landscapeSingleMode
                  ? 'gap-1 px-2 py-[1px]'
                  : 'gap-1.5 px-3 py-0.5'
              }`}
            >
              <span
                aria-hidden="true"
                className={`${
                  isNightMode ? 'text-[#D4B475]' : 'text-[#9E824B]'
                } ${
                  compactLandscape && !landscapeSingleMode
                    ? 'text-[7px]'
                    : 'text-[9px]'
                }`}
              >
                ❖
              </span>
              <span
                className={`font-arabic font-bold leading-none pt-0.5 ${
                  isNightMode ? 'text-[#F0ECE1]' : 'text-[#241C15]'
                } ${
                  compactLandscape && !landscapeSingleMode
                    ? 'text-[11px]'
                    : 'text-sm sm:text-base'
                }`}
              >
                {toArabicIndicDigits(pageNum)}
              </span>
              <span
                aria-hidden="true"
                className={`${
                  isNightMode ? 'text-[#D4B475]' : 'text-[#9E824B]'
                } ${
                  compactLandscape && !landscapeSingleMode
                    ? 'text-[7px]'
                    : 'text-[9px]'
                }`}
              >
                ❖
              </span>
            </div>
          </div>
        </div>
      </>
    );

    if (landscapeSingleMode) {
      return (
        <div
          className={`relative flex flex-1 min-w-0 h-full flex-col ${paperBgClass} box-border overflow-hidden`}
        >
          {renderPageStageInner()}
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-1 min-w-0 h-full flex-col ${paperBgClass} ${outerPaddingClass} box-border overflow-hidden`}
      >
        {/* Thin Double Ornamental Border */}
        <div
          className={`flex flex-1 min-h-0 flex-col ${frameBorderClass} box-border overflow-hidden ${
            compactLandscape
              ? 'rounded-[8px] border p-[2px]'
              : 'rounded-[12px] border-[1.5px] p-[3px]'
          }`}
        >
          <div
            className={`relative flex flex-1 min-h-0 flex-col border ${frameBorderClass} box-border overflow-hidden ${
              compactLandscape ? 'rounded-[6px]' : 'rounded-[9px]'
            }`}
          >
            {/* Corner Ornaments */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 right-1 leading-none ${cornerOrnamentClass} select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-1 leading-none ${cornerOrnamentClass} select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-1 leading-none ${cornerOrnamentClass} select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 left-1 leading-none ${cornerOrnamentClass} select-none ${
                compactLandscape ? 'text-[7px]' : 'text-[8px]'
              }`}
            >
              ✦
            </span>

            {renderPageStageInner()}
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
  landscapeSingleMode?: boolean;
  isNightMode?: boolean;
  isMutasyabihatMode?: boolean;
  reloadNonce: number;
  isOnline: boolean;
  activeAyahKey: string | null;
  activeWordKey: string | null;
  testMode: MemorizationTestMode;
  revealedAyahs: Set<string>;
  getMemorizedSetForPage: (pageNum: number) => Set<string>;
  getFluentSetForPage: (pageNum: number) => Set<string>;
  isMicFollowActive?: boolean;
  isMicHideWords?: boolean;
  recitedWordKeys?: Set<string>;
  nextExpectedWordKey?: string | null;
  onMicTapWord?: (wordKey: string) => void;
  onRetry: () => void;
  onToggleRevealAyah: (ayahKey: string) => void;
  onOpenMutasyabihat: (target: MushafMutasyabihatTarget) => void;
  onLongPressWord: (target: MushafWordLongPressTarget) => void;
  onLongPressSurah: (surahId: number) => void;
  onLongPressFired: () => void;
}

const DynamicFlipPageColumn: React.FC<DynamicFlipPageColumnProps> = React.memo(
  ({
    pageNum,
    position,
    compactLandscape,
    bookSpread,
    landscapeSingleMode = false,
    isNightMode = false,
    isMutasyabihatMode = false,
    reloadNonce,
    isOnline,
    activeAyahKey,
    activeWordKey,
    testMode,
    revealedAyahs,
    getMemorizedSetForPage,
    getFluentSetForPage,
    isMicFollowActive = false,
    isMicHideWords = false,
    recitedWordKeys,
    nextExpectedWordKey = null,
    onMicTapWord,
    onRetry,
    onToggleRevealAyah,
    onOpenMutasyabihat,
    onLongPressWord,
    onLongPressSurah,
    onLongPressFired,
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
        landscapeSingleMode={landscapeSingleMode}
        isNightMode={isNightMode}
        isMutasyabihatMode={isMutasyabihatMode}
        loaded={loaded}
        activeAyahKey={activeAyahKey}
        activeWordKey={activeWordKey}
        testMode={testMode}
        revealedAyahs={revealedAyahs}
        memorizedAyahSet={memorizedAyahSet}
        fluentAyahSet={fluentAyahSet}
        isMicFollowActive={isMicFollowActive}
        isMicHideWords={isMicHideWords}
        recitedWordKeys={recitedWordKeys}
        nextExpectedWordKey={nextExpectedWordKey}
        onMicTapWord={onMicTapWord}
        isDraggingPage={false}
        dragOffsetX={0}
        onRetry={onRetry}
        onToggleRevealAyah={onToggleRevealAyah}
        onOpenMutasyabihat={onOpenMutasyabihat}
        onLongPressWord={onLongPressWord}
        onLongPressSurah={onLongPressSurah}
        onLongPressFired={onLongPressFired}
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
  isQuickJumpOpen?: boolean;
  onQuickJumpOpenChange?: (open: boolean) => void;
  onQuickJumpSelectPage?: (pageNumber: number) => void;
  onToggleBookmark?: (pageNumber: number) => void;
  onTogglePageMemorized?: (pageNumber: number) => void;
  onTogglePageFluent?: (pageNumber: number) => void;
  onOpenEdgeMenu?: () => void;
  onSelectPage: (pageNumber: number) => void;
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
  onTogglePageMemorized,
  onTogglePageFluent,
  onOpenEdgeMenu,
  onSelectPage,
}) => {
  const { t, language } = useLanguage();
  const micStrings = useMemo(
    () => getRecitationMicContent(language),
    [language]
  );
  const isOnline = useOnlineStatus();
  const prefersReducedMotion = useReducedMotion();
  const viewportMode = useMushafViewportMode();
  const isPhoneLandscape = viewportMode === 'phone-landscape';
  const isTabletLandscape = viewportMode === 'tablet-landscape';
  const isTabletPortrait = viewportMode === 'tablet-portrait';
  const isLandscapeViewport = isPhoneLandscape || isTabletLandscape;

  // Landscape 1-page / 2-page preference (persisted) & Night Mode preference (persisted)
  const [landscapeSpreadEnabled, setLandscapeSpreadEnabled] = useState<boolean>(
    () => {
      if (typeof window === 'undefined') return true;
      try {
        const saved = window.localStorage.getItem(
          'hafalanku_mushaf_landscape_spread'
        );
        if (saved === 'single') return false;
        if (saved === 'spread') return true;
      } catch {
        // Ignore storage errors
      }
      return true;
    }
  );
  const [isNightMode, setIsNightMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('hafalanku_mushaf_night_mode') === '1';
    } catch {
      return false;
    }
  });

  const isSpreadMode = isLandscapeViewport && landscapeSpreadEnabled;
  const isLandscapeSingleMode = isLandscapeViewport && !landscapeSpreadEnabled;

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
  const [quickJumpTab, setQuickJumpTab] = useState<'surah' | 'juz'>('surah');
  const [quickSurahFilter, setQuickSurahFilter] = useState('');
  const [quickPageInput, setQuickPageInput] = useState('');
  const [isPageJumpPopoverOpen, setIsPageJumpPopoverOpen] = useState(false);

  // Mode Uji Hafalan (Blur Ayat & Tap blurred words to peek) & Mode Mutasyabihat
  const [testMode, setTestMode] = useState<MemorizationTestMode>('normal');
  const [revealedAyahs, setRevealedAyahs] = useState<Set<string>>(
    () => new Set()
  );
  const [isTestModePopoverOpen, setIsTestModePopoverOpen] = useState(false);
  const [isVerseSearchOpen, setIsVerseSearchOpen] = useState(false);
  const [isMutasyabihatMode, setIsMutasyabihatMode] = useState(false);
  const [mutasyabihatTarget, setMutasyabihatTarget] =
    useState<MushafMutasyabihatTarget | null>(null);

  // Close top popovers automatically when chrome hides
  useEffect(() => {
    if (!isChromeVisible) {
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);
    }
  }, [isChromeVisible]);

  // Long-press word detail + tafsir card state & long-press Surah info card state
  const [wordMeaningTarget, setWordMeaningTarget] =
    useState<MushafWordLongPressTarget | null>(null);
  const [surahInfoTarget, setSurahInfoTarget] = useState<number | null>(null);
  const lastLongPressTsRef = useRef(0);
  const lastDragMoveTsRef = useRef(0);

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

  const handleToggleLandscapeSpread = useCallback(() => {
    cancelFlipAnimation();
    updateFlipState(null);
    setLandscapeSpreadEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(
          'hafalanku_mushaf_landscape_spread',
          next ? 'spread' : 'single'
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [cancelFlipAnimation, updateFlipState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'hafalanku_mushaf_night_mode',
        isNightMode ? '1' : '0'
      );
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent<boolean>('hafalanku:mushaf-night-mode', {
        detail: isNightMode,
      })
    );
  }, [isNightMode]);

  const handleToggleNightMode = useCallback(() => {
    setIsNightMode((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!isMutasyabihatMode) {
      setMutasyabihatTarget(null);
    }
  }, [isMutasyabihatMode]);

  const handleToggleMutasyabihatMode = useCallback(() => {
    setIsMutasyabihatMode((prev) => !prev);
  }, []);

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

  // Reset only page-local transient overlays on page turn — NEVER stop audio!
  useEffect(() => {
    setWordMeaningTarget(null);
    setMutasyabihatTarget(null);
    setRevealedAyahs(new Set());
  }, [displayAnchor, leftPageNum, pageNumber, rightPageNum]);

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

  // Mic Follow-Along Recitation (Ikuti Bacaan) state:
  // isRecitationSessionActive stays true even when the user clicks X to hide the panel (isMicPanelOpen = false)
  const [isRecitationSessionActive, setIsRecitationSessionActive] =
    useState(false);
  const [isMicPanelOpen, setIsMicPanelOpen] = useState(false);
  const [isMicHideRecitationMode, setIsMicHideRecitationMode] = useState(false);

  const visibleRecitationTokens = useMemo(
    () =>
      buildPageRecitationTokens(
        isSpreadMode && leftPageNum
          ? [rightLoaded.data, leftLoaded.data]
          : [rightLoaded.data]
      ),
    [isSpreadMode, leftPageNum, rightLoaded.data, leftLoaded.data]
  );

  const micPageSignature = `${rightPageNum}:${leftPageNum ?? 0}:${isSpreadMode ? 1 : 0}`;

  const handleMicPageCompleted = useCallback(() => {
    if (canGoNext) {
      triggerStepFlip(1);
    }
  }, [canGoNext, triggerStepFlip]);

  const handleMicWillStartListening = useCallback(() => {
    murottalAudioEngine.closePlayer();
  }, []);

  const recitationMic = useQuranRecitationMic({
    tokens: visibleRecitationTokens,
    pageSignature: micPageSignature,
    isOnline,
    onPageCompleted: handleMicPageCompleted,
    onWillStartListening: handleMicWillStartListening,
  });

  const isMicActivelyRunning =
    isRecitationSessionActive &&
    (recitationMic.isListening ||
      recitationMic.isPreparing ||
      recitationMic.cursorIndex > recitationMic.recitedStartIndex);

  const recitedWordKeys = useMemo(() => {
    if (
      !isMicActivelyRunning ||
      recitationMic.cursorIndex <= recitationMic.recitedStartIndex
    ) {
      return undefined;
    }
    const set = new Set<string>();
    const start = Math.max(
      0,
      Math.min(recitationMic.recitedStartIndex, visibleRecitationTokens.length)
    );
    const limit = Math.min(
      recitationMic.cursorIndex,
      visibleRecitationTokens.length
    );
    for (let i = start; i < limit; i++) {
      set.add(visibleRecitationTokens[i].key);
    }
    return set;
  }, [
    isMicActivelyRunning,
    recitationMic.recitedStartIndex,
    recitationMic.cursorIndex,
    visibleRecitationTokens,
  ]);

  const nextExpectedWordKey = useMemo(() => {
    if (!isMicActivelyRunning) return null;
    return visibleRecitationTokens[recitationMic.cursorIndex]?.key ?? null;
  }, [
    isMicActivelyRunning,
    recitationMic.cursorIndex,
    visibleRecitationTokens,
  ]);

  // Toolbar Mic icon: starts session + opens panel when off; stops mic + clears all orange words back to black when active
  const handleToggleMicFollowBar = useCallback(() => {
    setIsPageJumpPopoverOpen(false);
    setIsTestModePopoverOpen(false);
    setIsVerseSearchOpen(false);
    if (isRecitationSessionActive) {
      recitationMic.stopListening();
      setIsRecitationSessionActive(false);
      setIsMicPanelOpen(false);
    } else {
      murottalAudioEngine.closePlayer();
      setIsRecitationSessionActive(true);
      setIsMicPanelOpen(true);
      if (recitationMic.isSupported) {
        recitationMic.startListening();
      }
    }
  }, [isRecitationSessionActive, recitationMic]);

  // Floating bar round Mic button: turning OFF stops mic and resets all verses back to normal ink
  const handleToggleMicInBar = useCallback(() => {
    if (recitationMic.isListening || recitationMic.isPreparing) {
      recitationMic.stopListening();
    } else {
      murottalAudioEngine.closePlayer();
      setIsRecitationSessionActive(true);
      recitationMic.startListening();
    }
  }, [recitationMic]);

  // Panel X button hides the floating panel WITHOUT stopping the microphone or clearing orange progress
  const handleMinimizeMicPanel = useCallback(() => {
    setIsMicPanelOpen(false);
  }, []);

  const handleMicTapWord = useCallback(
    (wordKey: string) => {
      if (Date.now() - lastSwipeTsRef.current < 350) return;
      if (Date.now() - lastDragMoveTsRef.current < 320) return;
      if (Date.now() - lastLongPressTsRef.current < 650) return;
      recitationMic.jumpToWordKey(wordKey);
    },
    [recitationMic]
  );

  const handleOpenOrToggleTilawahBar = useCallback(() => {
    setIsPageJumpPopoverOpen(false);
    setIsTestModePopoverOpen(false);
    if (murottalAudioEngine.getSnapshot().isPlayerOpen) {
      murottalAudioEngine.closePlayer();
    } else {
      if (isRecitationSessionActive) {
        recitationMic.stopListening();
        setIsRecitationSessionActive(false);
        setIsMicPanelOpen(false);
      }
      const defaultPos = visibleAyahPlaylist[0] ?? {
        surahId: PAGE_BY_NUM[rightPageNum]?.s?.[0] ?? 1,
        ayahNumber: 1,
      };
      murottalAudioEngine.openPlayer(defaultPos);
    }
  }, [
    visibleAyahPlaylist,
    rightPageNum,
    isRecitationSessionActive,
    recitationMic,
  ]);

  const handleLongPressWord = useCallback(
    (target: MushafWordLongPressTarget) => {
      if (!target || !target.surahId || !target.ayahNumber) return;
      lastLongPressTsRef.current = Date.now();
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);

      // Extract exact QCF V2 word tokens (including fused waqf glyphs) & end-of-ayah marker
      // synchronously from loaded/cached Mushaf pages so AYAT UTUH matches the main Mushaf 1:1
      const tokenMap = new Map<number, MushafAyahWordToken>();
      let ayahEndMarker: MushafAyahEndToken | undefined;
      const safePage = Math.max(1, Math.min(604, Number(target.pageNumber) || 1));
      const candidatePages = [
        safePage,
        ...(safePage < 604 ? [safePage + 1] : []),
        ...(safePage > 1 ? [safePage - 1] : []),
      ];
      for (const pNum of candidatePages) {
        const pData =
          (rightLoaded.data?.pageNumber === pNum ? rightLoaded.data : null) ??
          (leftLoaded.data?.pageNumber === pNum ? leftLoaded.data : null) ??
          pageCache.get(pNum) ??
          null;
        if (!pData || !Array.isArray(pData.lines)) continue;
        const pageQcfLoaded = loadedQcfFonts.has(getQcfFontFamily(pNum));
        for (const slot of pData.lines) {
          if (slot.kind !== 'text' || !Array.isArray(slot.words)) continue;
          for (const w of slot.words) {
            if (
              !w ||
              w.surahId !== target.surahId ||
              w.ayahNumber !== target.ayahNumber
            ) {
              continue;
            }
            const safeCodeV2 = typeof w.codeV2 === 'string' ? w.codeV2 : '';
            const safeUthmani =
              typeof w.textUthmani === 'string' ? w.textUthmani.trim() : '';
            if (w.charType === 'end') {
              if (!ayahEndMarker) {
                ayahEndMarker = {
                  codeV2: safeCodeV2,
                  pageNumber: pNum,
                  useFallbackFont: !pageQcfLoaded || !safeCodeV2,
                };
              }
            } else {
              tokenMap.set(w.wordPosition, {
                wordPosition: w.wordPosition,
                textUthmani: safeUthmani,
                codeV2: safeCodeV2,
                pageNumber: pNum,
                useFallbackFont: !pageQcfLoaded || !safeCodeV2,
              });
            }
          }
        }
      }

      const ayahWords =
        tokenMap.size > 0
          ? Array.from(tokenMap.values()).sort(
              (a, b) => a.wordPosition - b.wordPosition
            )
          : undefined;
      const fullAyahArabic =
        ayahWords && ayahWords.length > 0
          ? ayahWords
              .map((tk) => tk.textUthmani)
              .filter(Boolean)
              .join(' ')
          : undefined;

      setWordMeaningTarget({
        ...target,
        pageNumber: safePage,
        wordPosition: Math.max(1, Number(target.wordPosition) || 1),
        verseWordCount: Math.max(0, Number(target.verseWordCount) || 0),
        textUthmani: typeof target.textUthmani === 'string' ? target.textUthmani : '',
        codeV2: typeof target.codeV2 === 'string' ? target.codeV2 : '',
        fullAyahArabic,
        ayahWords,
        ayahEndMarker,
      });
    },
    [leftLoaded.data, rightLoaded.data]
  );

  const handleSelectTestMode = useCallback((nextMode: MemorizationTestMode) => {
    setTestMode(nextMode);
    setRevealedAyahs(new Set());
  }, []);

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

  const handleOpenMutasyabihat = useCallback(
    (target: MushafMutasyabihatTarget) => {
      if (Date.now() - lastSwipeTsRef.current < 350) return;
      if (Date.now() - lastDragMoveTsRef.current < 320) return;
      if (Date.now() - lastLongPressTsRef.current < 650) return;
      setIsPageJumpPopoverOpen(false);
      setIsTestModePopoverOpen(false);
      setMutasyabihatTarget(target);
    },
    []
  );

  const handleSurahLongPressFired = useCallback(() => {
    lastLongPressTsRef.current = Date.now();
  }, []);

  const handleLongPressSurah = useCallback((surahId: number) => {
    lastLongPressTsRef.current = Date.now();
    setIsPageJumpPopoverOpen(false);
    setIsTestModePopoverOpen(false);
    setWordMeaningTarget(null);
    setMutasyabihatTarget(null);
    setSurahInfoTarget(surahId);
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
          if (isVerseSearchOpen) setIsVerseSearchOpen(false);
          if (isQuickJumpOpen) setIsQuickJumpOpen(false);
          if (isPageJumpPopoverOpen) setIsPageJumpPopoverOpen(false);
          if (isTestModePopoverOpen) setIsTestModePopoverOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (isVerseSearchOpen) {
          setIsVerseSearchOpen(false);
          return;
        }
        if (surahInfoTarget) {
          setSurahInfoTarget(null);
          return;
        }
        if (mutasyabihatTarget) {
          setMutasyabihatTarget(null);
          return;
        }
        if (wordMeaningTarget) {
          setWordMeaningTarget(null);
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
        isVerseSearchOpen ||
        isQuickJumpOpen ||
        isPageJumpPopoverOpen ||
        isTestModePopoverOpen ||
        wordMeaningTarget ||
        mutasyabihatTarget ||
        surahInfoTarget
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
    isVerseSearchOpen,
    isQuickJumpOpen,
    isPageJumpPopoverOpen,
    isTestModePopoverOpen,
    isChromeVisible,
    wordMeaningTarget,
    mutasyabihatTarget,
    surahInfoTarget,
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
    if (wordMeaningTarget || mutasyabihatTarget) return;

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
    if (Math.hypot(deltaX, deltaY) > 12) {
      lastDragMoveTsRef.current = Date.now();
    }

    if (!state.horizontalLocked) {
      const lockDx = isLandscapeSingleMode ? 14 : 4;
      const lockRatio = isLandscapeSingleMode ? 1.45 : 1.1;
      if (
        Math.abs(deltaX) >= lockDx &&
        Math.abs(deltaX) >= Math.abs(deltaY) * lockRatio
      ) {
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
        Math.abs(deltaY) > (isLandscapeSingleMode ? 10 : 16) &&
        Math.abs(deltaY) > Math.abs(deltaX) * (isLandscapeSingleMode ? 1.15 : 1.35)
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

  // Single tap/click anywhere on Mushaf surface toggles ALL control/navigation chrome
  const handleMushafSurfaceClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (Date.now() - lastSwipeTsRef.current < 350) return;
      if (Date.now() - lastDragMoveTsRef.current < 320) return;
      if (Date.now() - lastLongPressTsRef.current < 650) return;
      if (
        wordMeaningTarget ||
        mutasyabihatTarget ||
        surahInfoTarget ||
        isVerseSearchOpen ||
        isQuickJumpOpen ||
        isPageJumpPopoverOpen ||
        isTestModePopoverOpen
      ) {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, select, textarea, [role="button"]')) {
        return;
      }

      setIsChromeVisible((prev) => !prev);
    },
    [
      isPageJumpPopoverOpen,
      isQuickJumpOpen,
      isTestModePopoverOpen,
      isVerseSearchOpen,
      mutasyabihatTarget,
      surahInfoTarget,
      wordMeaningTarget,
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
      : null;

  const activeWordKey = wordMeaningTarget
    ? `${wordMeaningTarget.surahId}:${wordMeaningTarget.ayahNumber}:${wordMeaningTarget.wordPosition}`
    : null;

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
            bookSpread={isTabletLandscape && isSpreadMode}
            landscapeSingleMode={isLandscapeSingleMode}
            isNightMode={isNightMode}
            isMutasyabihatMode={isMutasyabihatMode}
            loaded={rightLoaded}
            activeAyahKey={activeAyahKey}
            activeWordKey={activeWordKey}
            testMode={testMode}
            revealedAyahs={revealedAyahs}
            memorizedAyahSet={rightMemorizedSet}
            fluentAyahSet={rightFluentSet}
            isMicFollowActive={isMicActivelyRunning}
            isMicHideWords={
              isMicActivelyRunning && isMicHideRecitationMode
            }
            recitedWordKeys={recitedWordKeys}
            nextExpectedWordKey={nextExpectedWordKey}
            onMicTapWord={handleMicTapWord}
            isDraggingPage={false}
            dragOffsetX={0}
            onRetry={handleRetryPageLoad}
            onToggleRevealAyah={handleToggleRevealAyah}
            onOpenMutasyabihat={handleOpenMutasyabihat}
            onLongPressWord={handleLongPressWord}
            onLongPressSurah={handleLongPressSurah}
            onLongPressFired={handleSurahLongPressFired}
          />
        );
      }

      if (leftPageNum && targetPageNum === leftPageNum) {
        return (
          <MushafPageColumn
            pageNum={targetPageNum}
            position={position}
            compactLandscape={isPhoneLandscape}
            bookSpread={isTabletLandscape && isSpreadMode}
            landscapeSingleMode={isLandscapeSingleMode}
            isNightMode={isNightMode}
            isMutasyabihatMode={isMutasyabihatMode}
            loaded={leftLoaded}
            activeAyahKey={activeAyahKey}
            activeWordKey={activeWordKey}
            testMode={testMode}
            revealedAyahs={revealedAyahs}
            memorizedAyahSet={leftMemorizedSet}
            fluentAyahSet={leftFluentSet}
            isMicFollowActive={isMicActivelyRunning}
            isMicHideWords={
              isMicActivelyRunning && isMicHideRecitationMode
            }
            recitedWordKeys={recitedWordKeys}
            nextExpectedWordKey={nextExpectedWordKey}
            onMicTapWord={handleMicTapWord}
            isDraggingPage={false}
            dragOffsetX={0}
            onRetry={handleRetryPageLoad}
            onToggleRevealAyah={handleToggleRevealAyah}
            onOpenMutasyabihat={handleOpenMutasyabihat}
            onLongPressWord={handleLongPressWord}
            onLongPressSurah={handleLongPressSurah}
            onLongPressFired={handleSurahLongPressFired}
          />
        );
      }

      return (
        <DynamicFlipPageColumn
          pageNum={targetPageNum}
          position={position}
          compactLandscape={isPhoneLandscape}
          bookSpread={isTabletLandscape && isSpreadMode}
          landscapeSingleMode={isLandscapeSingleMode}
          isNightMode={isNightMode}
          isMutasyabihatMode={isMutasyabihatMode}
          reloadNonce={reloadNonce}
          isOnline={isOnline}
          activeAyahKey={activeAyahKey}
          activeWordKey={activeWordKey}
          testMode={testMode}
          revealedAyahs={revealedAyahs}
          getMemorizedSetForPage={getMemorizedSetForPage}
          getFluentSetForPage={getFluentSetForPage}
          isMicFollowActive={isMicActivelyRunning}
          isMicHideWords={isMicActivelyRunning && isMicHideRecitationMode}
          recitedWordKeys={recitedWordKeys}
          nextExpectedWordKey={nextExpectedWordKey}
          onMicTapWord={handleMicTapWord}
          onRetry={handleRetryPageLoad}
          onToggleRevealAyah={handleToggleRevealAyah}
          onOpenMutasyabihat={handleOpenMutasyabihat}
          onLongPressWord={handleLongPressWord}
          onLongPressSurah={handleLongPressSurah}
          onLongPressFired={handleSurahLongPressFired}
        />
      );
    },
    [
      activeAyahKey,
      activeWordKey,
      getFluentSetForPage,
      getMemorizedSetForPage,
      handleLongPressSurah,
      handleLongPressWord,
      handleMicTapWord,
      handleOpenMutasyabihat,
      handleRetryPageLoad,
      handleSurahLongPressFired,
      handleToggleRevealAyah,
      isLandscapeSingleMode,
      isMicHideRecitationMode,
      isMutasyabihatMode,
      isNightMode,
      isOnline,
      isPhoneLandscape,
      isMicActivelyRunning,
      isSpreadMode,
      isTabletLandscape,
      leftFluentSet,
      leftLoaded,
      leftMemorizedSet,
      leftPageNum,
      nextExpectedWordKey,
      recitedWordKeys,
      reloadNonce,
      revealedAyahs,
      rightFluentSet,
      rightLoaded,
      rightMemorizedSet,
      rightPageNum,
      testMode,
    ]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.mushafReader.dialogAria} · ${pageLabelCompact}`}
      onClick={(e) => e.stopPropagation()}
      className={`fixed inset-0 w-screen h-dvh z-[45] overflow-hidden select-none transition-colors duration-200 ${
        isNightMode
          ? 'bg-[#0D0F12] text-[#F0ECE1]'
          : 'bg-[#F6F2E9] text-[#4A1D24]'
      }`}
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
        className={`mushaf-page-frame relative w-full h-full select-none transition-colors duration-200 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] ${
          isNightMode
            ? `mushaf-night ${isLandscapeSingleMode ? 'bg-[#16181D]' : 'bg-[#0E1014]'}`
            : isLandscapeSingleMode
              ? 'bg-[#FAF6EB]'
              : 'bg-[#EFE7D8]'
        } ${isLandscapeSingleMode ? 'mushaf-landscape-single-mode' : ''} ${
          isDraggingPage ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
      >
        <div
          className={
            isSpreadMode
              ? isPhoneLandscape
                ? 'mushaf-phone-landscape-viewport'
                : 'mushaf-tablet-landscape-viewport'
              : isLandscapeSingleMode
                ? 'mushaf-landscape-single-viewport'
                : isTabletPortrait
                  ? 'mushaf-tablet-portrait-viewport'
                  : 'mushaf-phone-portrait-viewport'
          }
        >
          <div
            ref={bookContainerRef}
            className={
              isSpreadMode
                ? isPhoneLandscape
                  ? 'mushaf-phone-landscape-book'
                  : 'mushaf-tablet-landscape-book'
                : isLandscapeSingleMode
                  ? 'mushaf-landscape-single-book'
                  : isTabletPortrait
                    ? 'mushaf-tablet-portrait-book'
                    : 'mushaf-phone-portrait-book'
            }
          >
            <div className="mushaf-page-sheet">
              <MushafBookFlipStage
                isSpreadMode={isSpreadMode}
                isNightMode={isNightMode}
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
       * 2. MINIMAL INTEGRATED TOP BAR (Thin & Clean above Mushaf Paper)
       *    Left: ONLY Hamburger Menu (≡)
       *    Center: ONLY Position Indicator (Page / 604 & Juz / Surah)
       * ==================================================================== */}
      <header
        aria-hidden={!isChromeVisible}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`fixed top-0 inset-x-0 z-[50] border-b backdrop-blur-xl backdrop-saturate-150 pt-[env(safe-area-inset-top,0px)] transition-all duration-200 ease-out ${
          isNightMode
            ? 'bg-[#16181D]/82 border-[#2D323D]/75 shadow-[0_6px_22px_rgba(0,0,0,0.4),inset_0_-1px_0_rgba(255,248,232,0.06)]'
            : 'bg-[#FAF6EB]/80 border-[#D8CBB8]/70 shadow-[0_6px_22px_rgba(74,29,36,0.08),inset_0_-1px_0_rgba(255,255,255,0.75)]'
        } ${
          isChromeVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="relative mx-auto max-w-[740px]">
          <div
            dir="ltr"
            className="grid grid-cols-[44px_1fr_44px] items-center gap-1 px-2.5 sm:px-4 h-[46px]"
          >
            {/* Left Slot: ONLY Hamburger Menu (≡) */}
            <div className="flex items-center gap-1 shrink-0">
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
                  className={`lg-ctrl flex h-8 w-8 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                    isNightMode ? 'lg-ctrl--idle-night' : 'lg-ctrl--idle-day'
                  }`}
                >
                  <Menu className="h-[18px] w-[18px]" />
                </button>
              )}
            </div>

            {/* Center Slot: Current Position Indicator (Juz / Surah) */}
            <div className="flex flex-col items-center justify-center min-w-0">


              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPageJumpPopoverOpen(false);
                  setIsTestModePopoverOpen(false);
                  setQuickJumpTab('surah');
                  setIsQuickJumpOpen(true);
                }}
                aria-label={t.mushafReader.chooseSurahJuzAria}
                className={`lg-ctrl inline-flex max-w-full items-center justify-center gap-1 rounded-lg px-2 py-0.5 text-[11.5px] sm:text-[12.5px] font-semibold leading-tight cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                  isQuickJumpOpen
                    ? isNightMode
                      ? 'lg-ctrl--soft-active-night'
                      : 'lg-ctrl--soft-active-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                <span className="shrink-0 whitespace-nowrap tabular-nums">
                  {t.mushafReader.juzPrefix(topJuzNumber)}
                </span>
                <span
                  aria-hidden="true"
                  className={isNightMode ? 'text-[#D4B475]/75' : 'text-[#8E6F2C]/75'}
                >
                  /
                </span>
                <span className="truncate">{topSurahLabel}</span>
                <ChevronDown
                  className={`h-3 w-3 shrink-0 opacity-75 ${
                    isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                  }`}
                />
              </button>
            </div>

            {/* Right Slot: Balancing Spacer (shows quiet offline indicator only when offline) */}
            <div className="flex items-center justify-end shrink-0">
              {(!isOnline || isAnyUsingFallbackFont) && (
                <span
                  role="status"
                  title={
                    isAnyUsingFallbackFont
                      ? t.mushafReader.offlineUthmaniTooltip
                      : t.mushafReader.offlineTooltip
                  }
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-xl ${
                    isNightMode
                      ? 'bg-[#2C313D]/80 text-[#E3BE72] border border-white/10'
                      : 'bg-[#4A1D24]/10 text-[#4A1D24] border border-[#D8CBB8]/60'
                  }`}
                >
                  <WifiOff className="h-3.5 w-3.5 shrink-0" />
                </span>
              )}
            </div>
          </div>

          {/* Quick Memorization Status Row (Sudah Hafal / Sudah Lancar + optional 2-page selector) */}
          {(onTogglePageMemorized || onTogglePageFluent) && (
            <div className="mx-auto max-w-[560px] px-2.5 sm:px-4 pb-1.5 pt-0.5 flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5">
              {isSpreadMode && leftPageNum && (
                <div dir="ltr" className="flex items-center justify-center shrink-0">
                  <div
                    className={`relative grid grid-cols-2 items-center rounded-full border p-0.5 overflow-hidden ${
                      isNightMode
                        ? 'border-white/12 bg-[#232732]/72 backdrop-blur-md'
                        : 'border-[#D8CBB8]/80 bg-white/62 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]'
                    }`}
                  >
                    {/* Smoothly gliding Liquid Glass selector pill */}
                    <span
                      aria-hidden="true"
                      className={`lg-sliding-pill top-0.5 bottom-0.5 left-0.5 rounded-full ${
                        isNightMode
                          ? 'lg-sliding-pill--night'
                          : 'lg-sliding-pill--day'
                      }`}
                      style={{
                        width: 'calc(50% - 2px)',
                        transform:
                          actionTargetPage === rightPageNum
                            ? 'translate3d(100%, 0, 0)'
                            : 'translate3d(0%, 0, 0)',
                      }}
                    />
                    <button
                      type="button"
                      tabIndex={isChromeVisible ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSpreadActionPage(leftPageNum);
                      }}
                      className={`btn-liquid-motion relative z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                        actionTargetPage === leftPageNum
                          ? 'text-[#FAF6EB]'
                          : isNightMode
                            ? 'text-[#F0ECE1]/78 hover:text-[#F0ECE1]'
                            : 'text-[#4A1D24]/78 hover:text-[#4A1D24]'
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
                      className={`btn-liquid-motion relative z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                        actionTargetPage === rightPageNum
                          ? 'text-[#FAF6EB]'
                          : isNightMode
                            ? 'text-[#F0ECE1]/78 hover:text-[#F0ECE1]'
                            : 'text-[#4A1D24]/78 hover:text-[#4A1D24]'
                      }`}
                    >
                      {t.mushafReader.rightPageLabel(rightPageNum)}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-1 items-center gap-1.5 min-w-[220px]">
                {onTogglePageMemorized && (
                  <button
                    type="button"
                    tabIndex={isChromeVisible ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePageMemorized(actionTargetPage);
                    }}
                    aria-pressed={actionPageMemorized}
                    className={`lg-ctrl flex-1 inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                      actionPageMemorized
                        ? isNightMode
                          ? 'lg-ctrl--active-maroon-night'
                          : 'lg-ctrl--active-maroon-day'
                        : isNightMode
                          ? 'lg-ctrl--surface-night text-[#F0ECE1]'
                          : 'lg-ctrl--surface-day text-[#4A1D24]'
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
                    className={`lg-ctrl flex-1 inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7A3C] ${
                      actionPageFluent
                        ? isNightMode
                          ? 'lg-ctrl--active-gold-night'
                          : 'lg-ctrl--active-gold-day'
                        : isNightMode
                          ? 'lg-ctrl--surface-night text-[#E3BE72]'
                          : 'lg-ctrl--surface-day text-[#6E5423]'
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
                className={`absolute right-3 left-3 top-[calc(100%+0.45rem)] z-40 mx-auto max-w-[520px] rounded-2xl border backdrop-blur-xl p-3.5 space-y-2.5 ${
                  isNightMode
                    ? 'border-[#343944] bg-[#1B1E25]/96 text-[#F0ECE1] shadow-[0_16px_40px_rgba(0,0,0,0.45)]'
                    : 'border-[#D8CBB8] bg-[#FAF6EB]/96 text-[#241C15] shadow-[0_16px_40px_rgba(45,20,24,0.20),inset_0_1px_1.5px_rgba(255,255,255,0.9)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                    }`}
                  >
                    {t.mushafReader.pageJumpTitle}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPageJumpPopoverOpen(false);
                    }}
                    aria-label={t.mushafReader.pageJumpCloseAria}
                    className={`btn-liquid-motion flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${
                      isNightMode
                        ? 'bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                        : 'bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2]'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <MushafPageScrubber
                  embedded
                  isNightMode={isNightMode}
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
                    className={`flex-1 min-h-[36px] rounded-xl border px-3 text-xs font-bold tabular-nums focus:outline-none ${
                      isNightMode
                        ? 'border-[#3C414E] bg-[#121419] text-[#F0ECE1] placeholder:text-[#A8A090] focus:border-[#D4B475]'
                        : 'border-[#D8CBB8] bg-white/85 text-[#2D1418] placeholder:text-[#4A1D24]/45 focus:border-[#4A1D24]'
                    }`}
                  />
                  <button
                    type="submit"
                    className="btn-liquid-motion min-h-[36px] rounded-xl bg-[#4A1D24] px-3.5 text-xs font-bold text-[#FAF6EB] shadow-2xs cursor-pointer whitespace-nowrap"
                  >
                    {t.mushafReader.pageJumpSubmit}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </header>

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
        className={`btn-liquid-motion fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-[49] flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full backdrop-blur-xl border disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
          isNightMode
            ? 'bg-[#1B1E25]/88 border-[#343944] text-[#F0ECE1] shadow-[0_6px_20px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)] hover:bg-[#232730]'
            : 'bg-[#FAF6EB]/88 border-[#D8CBB8] text-[#4A1D24] shadow-[0_6px_20px_rgba(36,28,21,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.88)] hover:bg-[#FAF6EB]'
        } ${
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
        tabIndex={isChromeVisible && pageNumber > 2 ? 0 : -1}
        aria-hidden={!isChromeVisible || pageNumber <= 2}
        onClick={(e) => {
          e.stopPropagation();
          goPrevPage();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        aria-label={t.mushafReader.prevPageAria}
        title={`${t.mushafReader.prevPageAria} (→)`}
        className={`btn-liquid-motion fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-[49] ${
          pageNumber <= 2 ? 'hidden' : 'flex'
        } h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full backdrop-blur-xl border disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
          isNightMode
            ? 'bg-[#1B1E25]/88 border-[#343944] text-[#F0ECE1] shadow-[0_6px_20px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)] hover:bg-[#232730]'
            : 'bg-[#FAF6EB]/88 border-[#D8CBB8] text-[#4A1D24] shadow-[0_6px_20px_rgba(36,28,21,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.88)] hover:bg-[#FAF6EB]'
        } ${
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
       * 4B. FLOATING MIC FOLLOW-ALONG RECITATION BAR (Ikuti Bacaan)
       * ==================================================================== */}
      <MushafRecitationMicBar
        isOpen={isMicPanelOpen}
        isChromeVisible={isChromeVisible}
        isNightMode={isNightMode}
        status={recitationMic.status}
        errorCode={recitationMic.errorCode}
        isListening={recitationMic.isListening}
        isPreparing={recitationMic.isPreparing}
        isSpeechActive={recitationMic.isSpeechActive}
        matchedCount={recitationMic.matchedCount}
        totalWords={recitationMic.totalWords}
        lastTranscript={recitationMic.lastTranscript}
        isHideRecitationMode={isMicHideRecitationMode}
        onToggleListening={handleToggleMicInBar}
        onToggleHideRecitationMode={() =>
          setIsMicHideRecitationMode((prev) => !prev)
        }
        onPeekNextWord={recitationMic.peekNextWord}
        onResetPageProgress={recitationMic.resetPageProgress}
        onMinimize={handleMinimizeMicPanel}
      />

      {/* ====================================================================
       * 5. MODERN FLOATING BOTTOM CONTROL DOCK (Above FloatingBottomNav)
       *    Includes:
       *    - Upward Uji Hafalan Popover
       *    - Optional 2-page spread selector (Hal. Kiri / Hal. Kanan)
       *    - Memorized / Fluent Quick Status Row
       *    - Thumb-zone Icon Toolbar: Night | Mutasyabihat | Book (Landscape) | Eye | Audio | Search Ayah
       * ==================================================================== */}
      <div
        aria-hidden={!isChromeVisible}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`fixed inset-x-2.5 sm:inset-x-4 bottom-[calc(4.15rem+env(safe-area-inset-bottom,0px))] z-[50] mx-auto max-w-[520px] transition-all duration-200 ease-out ${
          isChromeVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="relative space-y-1.5">
          {/* Upward Mode Uji Hafalan Popover (anchored cleanly above the bottom toolbar) */}
          {isChromeVisible && isTestModePopoverOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTestModePopoverOpen(false);
                }}
                className="fixed inset-0 z-30 bg-transparent"
              />
              <div
                role="dialog"
                aria-label={t.mushafReader.testModeTitle}
                onClick={(e) => e.stopPropagation()}
                className={`absolute inset-x-0 bottom-[calc(100%+0.5rem)] z-40 rounded-2xl border p-3.5 space-y-2.5 ${
                  isNightMode
                    ? 'border-[#343944] bg-[#1B1E25] text-[#F0ECE1] shadow-[0_-12px_36px_rgba(0,0,0,0.48)]'
                    : 'border-[#CDB89E] bg-[#FAF6EB] text-[#241C15] shadow-[0_-12px_36px_rgba(45,20,24,0.18),inset_0_1px_0_rgba(255,255,255,0.95)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      isNightMode ? 'text-[#7AD3B4]' : 'text-[#1E5E33]'
                    }`}
                  >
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
                    className={`btn-liquid-motion flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${
                      isNightMode
                        ? 'bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                        : 'bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2]'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div
                  role="group"
                  aria-label={t.mushafReader.testModeGroupAria}
                  className={`grid grid-cols-3 gap-1 rounded-xl p-1 border ${
                    isNightMode
                      ? 'bg-[#121419] border-white/10'
                      : 'bg-[#EAE0D0] border-[#CDB89E]'
                  }`}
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
                        className={`lg-ctrl min-h-[34px] rounded-lg px-2 text-xs font-bold whitespace-nowrap cursor-pointer ${
                          active
                            ? opt.id === 'normal'
                              ? isNightMode
                                ? 'lg-ctrl--active-maroon-night'
                                : 'lg-ctrl--active-maroon-day'
                              : isNightMode
                                ? 'lg-ctrl--active-olive-night'
                                : 'lg-ctrl--active-olive-day'
                            : isNightMode
                              ? 'lg-ctrl--idle-night'
                              : 'lg-ctrl--idle-day'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <p
                  className={`text-[11px] leading-relaxed ${
                    isNightMode ? 'text-[#C8C0B0]' : 'text-[#5B4C3E]'
                  }`}
                >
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
                    className={`btn-liquid-motion w-full min-h-[34px] rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                      isNightMode
                        ? 'border-[#7AD3B4]/35 bg-[#2D7A62]/25 text-[#7AD3B4] hover:bg-[#2D7A62]/35'
                        : 'border-[#2D6A4F]/30 bg-[#2D6A4F]/10 text-[#2D6A4F] hover:bg-[#2D6A4F]/18'
                    }`}
                  >
                    {t.mushafReader.testModeRehideAll} ({revealedAyahs.size})
                  </button>
                )}
              </div>
            </>
          )}

          {/* Unified Floating Bottom Sheet / Toolbar (Crisp Non-Blurred Surface) */}
          <div
            className={`relative z-40 rounded-2xl border p-1.5 space-y-1 transition-colors duration-200 ${
              isNightMode ? 'lg-bar-night' : 'lg-bar-day'
            }`}
          >
            {/* Row 1: Precision 1–604 Page Slide Bar (RTL: 1 on right -> 604 on left) */}
            <div
              className={`pb-1 border-b ${
                isNightMode ? 'border-white/8' : 'border-[#D8CBB8]/65'
              }`}
            >
              <MushafPageScrubber
                variant="dock"
                isNightMode={isNightMode}
                tabIndex={isChromeVisible ? 0 : -1}
                pageNumber={pageNumber}
                currentJuzNumber={topJuzNumber}
                onCommitPage={commitSliderPage}
              />
            </div>

            {/* Row 2: Comprehensive Thumb-Zone Mushaf Icon Toolbar
                Order: Night Mode -> Mutasyabihat -> Book (Landscape) -> Eye (Hide Ayah) -> Audio -> Search Ayah -> Bookmark */}
            <div
              role="toolbar"
              dir="ltr"
              aria-label={t.mushafReader.bottomToolbarAria}
              className="flex items-center justify-around gap-1"
            >
              {/* 1. Night Mode Toggle (Moon -> Sun) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleNightMode();
                }}
                aria-pressed={isNightMode}
                aria-label={
                  isNightMode
                    ? t.mushafReader.nightModeOffAria
                    : t.mushafReader.nightModeOnAria
                }
                title={
                  isNightMode
                    ? t.mushafReader.nightModeOffAria
                    : t.mushafReader.nightModeOnAria
                }
                className={`lg-ctrl flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                  isNightMode
                    ? 'lg-ctrl--active-gold-night'
                    : 'lg-ctrl--idle-day'
                }`}
              >
                {isNightMode ? (
                  <Sun className="h-[18px] w-[18px]" />
                ) : (
                  <Moon className="h-[18px] w-[18px]" />
                )}
              </button>

              {/* 2. Mutasyabihat Mode Toggle (Cross Arrows — Purple Liquid Glass) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleMutasyabihatMode();
                }}
                aria-pressed={isMutasyabihatMode}
                aria-label={
                  isMutasyabihatMode
                    ? t.mushafReader.mutasyabihatOffAria
                    : t.mushafReader.mutasyabihatOnAria
                }
                title={t.mushafReader.mutasyabihatBtnTitle}
                className={`lg-ctrl relative flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7E22CE] ${
                  isMutasyabihatMode
                    ? isNightMode
                      ? 'lg-ctrl--active-purple-night'
                      : 'lg-ctrl--active-purple-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                <GitCompareArrows className="h-[18px] w-[18px]" />
                {isMutasyabihatMode && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full ${
                      isNightMode ? 'bg-[#D8B4FE]' : 'bg-[#F3E8FF]'
                    }`}
                  />
                )}
              </button>

              {/* 3. Book Mode Toggle (1/2 Page Spread — Landscape Only) */}
              {isLandscapeViewport && (
                <button
                  type="button"
                  tabIndex={isChromeVisible ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleLandscapeSpread();
                  }}
                  aria-pressed={isSpreadMode}
                  aria-label={
                    isSpreadMode
                      ? t.mushafReader.spreadToggleSingleAria
                      : t.mushafReader.spreadToggleSpreadAria
                  }
                  title={
                    isSpreadMode
                      ? t.mushafReader.spreadToggleSingleAria
                      : t.mushafReader.spreadToggleSpreadAria
                  }
                  className={`lg-ctrl flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                    isSpreadMode
                      ? isNightMode
                        ? 'lg-ctrl--active-gold-night'
                        : 'lg-ctrl--active-maroon-day'
                      : isNightMode
                        ? 'lg-ctrl--idle-night'
                        : 'lg-ctrl--idle-day'
                  }`}
                >
                  <BookOpen className="h-[18px] w-[18px]" />
                  {isSpreadMode && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-[#E5C67A]"
                    />
                  )}
                </button>
              )}

              {/* 4. Eye Icon (Sembunyikan Ayat / Uji Hafalan — Crisp Olive Active State) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPageJumpPopoverOpen(false);
                  setIsVerseSearchOpen(false);
                  setIsTestModePopoverOpen((prev) => !prev);
                }}
                aria-expanded={isTestModePopoverOpen}
                aria-haspopup="dialog"
                aria-pressed={testMode !== 'normal' || isTestModePopoverOpen}
                aria-label={
                  testMode === 'normal'
                    ? t.mushafReader.testModeOpenAria
                    : t.mushafReader.testModeActiveAria
                }
                title={t.mushafReader.testModeTitle}
                className={`lg-ctrl relative flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5E33] ${
                  testMode !== 'normal' || isTestModePopoverOpen
                    ? isNightMode
                      ? 'lg-ctrl--active-olive-night'
                      : 'lg-ctrl--active-olive-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                {testMode === 'normal' ? (
                  <Eye
                    className="h-[18px] w-[18px]"
                    strokeWidth={isTestModePopoverOpen ? 2.4 : 2}
                  />
                ) : (
                  <EyeOff className="h-[18px] w-[18px]" strokeWidth={2.4} />
                )}
              </button>

              {/* 4B. Follow Recitation with Microphone (Ikuti Bacaan) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleMicFollowBar();
                }}
                aria-pressed={isRecitationSessionActive}
                aria-label={
                  isRecitationSessionActive
                    ? micStrings.toolbarStopAria
                    : micStrings.toolbarOpenAria
                }
                title={
                  isRecitationSessionActive
                    ? micStrings.toolbarStopAria
                    : micStrings.toolbarTitle
                }
                className={`lg-ctrl relative flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'focus-visible:ring-[#D4B475]'
                    : 'focus-visible:ring-[#4A1D24]'
                } ${
                  isRecitationSessionActive || recitationMic.isListening
                    ? isNightMode
                      ? 'lg-ctrl--active-gold-night'
                      : 'lg-ctrl--active-gold-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                <Mic
                  className={`h-[18px] w-[18px] ${
                    recitationMic.isListening ? 'animate-pulse' : ''
                  }`}
                  strokeWidth={isRecitationSessionActive ? 2.4 : 2}
                />
                {(recitationMic.isListening || recitationMic.isPreparing) && (
                  <span className="absolute top-1.5 right-2 flex h-2 w-2">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isNightMode ? 'bg-[#E5C158]' : 'bg-[#8B2635]'
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${
                        isNightMode ? 'bg-[#D4B475]' : 'bg-[#4A0E17]'
                      }`}
                    />
                  </span>
                )}
              </button>

              {/* 5. Audio Tilawah Toggle (Burgundy Liquid Glass) */}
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
                className={`lg-ctrl flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                  isAudioPlayerOpen ||
                  audioStatus === 'playing' ||
                  audioStatus === 'loading'
                    ? isNightMode
                      ? 'lg-ctrl--active-maroon-night'
                      : 'lg-ctrl--active-maroon-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                <Volume2
                  className={`h-[18px] w-[18px] ${
                    !isAudioPlayerOpen && audioStatus === 'playing'
                      ? 'animate-pulse'
                      : ''
                  }`}
                />
                {!isAudioPlayerOpen &&
                  (audioStatus === 'playing' || audioStatus === 'loading') && (
                    <span className="absolute top-1.5 right-2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]" />
                    </span>
                  )}
              </button>

              {/* 6. Search Ayah (Cari Ayat — Crisp Maroon Active State) */}
              <button
                type="button"
                tabIndex={isChromeVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPageJumpPopoverOpen(false);
                  setIsTestModePopoverOpen(false);
                  setIsVerseSearchOpen((prev) => !prev);
                }}
                aria-haspopup="dialog"
                aria-expanded={isVerseSearchOpen}
                aria-pressed={isVerseSearchOpen}
                aria-label={t.mushafReader.searchAyahAria}
                title={t.mushafReader.searchAyahTitle}
                className={`lg-ctrl flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] ${
                  isVerseSearchOpen
                    ? isNightMode
                      ? 'lg-ctrl--active-maroon-night'
                      : 'lg-ctrl--active-maroon-day'
                    : isNightMode
                      ? 'lg-ctrl--idle-night'
                      : 'lg-ctrl--idle-day'
                }`}
              >
                <Search
                  className="h-[18px] w-[18px]"
                  strokeWidth={isVerseSearchOpen ? 2.4 : 2}
                />
              </button>

              {/* 7. Bookmark Current Page (Tandai Halaman Ini — Warm Gold Liquid Glass) */}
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
                  title={
                    activeBookmarkState
                      ? `${t.mushafReader.bookmarkRemoveAria} (${actionTargetPage})`
                      : `${t.mushafReader.bookmarkAddAria} (${actionTargetPage})`
                  }
                  className={`lg-ctrl flex flex-1 h-10 items-center justify-center rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E6F2C] ${
                    activeBookmarkState
                      ? isNightMode
                        ? 'lg-ctrl--active-gold-night'
                        : 'lg-ctrl--active-gold-day'
                      : isNightMode
                        ? 'lg-ctrl--idle-night'
                        : 'lg-ctrl--idle-day'
                  }`}
                >
                  <Bookmark
                    className={`h-[18px] w-[18px] ${activeBookmarkState ? 'fill-current' : ''}`}
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 6. LONG-PRESS WORD CARD (Full Ayah -> Word Meaning -> Tafsir Options)
       * ==================================================================== */}
      <MushafWordMeaningPopover
        target={wordMeaningTarget}
        isNightMode={isNightMode}
        onClose={() => setWordMeaningTarget(null)}
      />

      {/* ====================================================================
       * 7. MUTASYABIHAT INFO CARD (Al-Jadwal Adz-Dzahabi)
       * ==================================================================== */}
      <MushafMutasyabihatModal
        target={mutasyabihatTarget}
        isNightMode={isNightMode}
        onClose={() => setMutasyabihatTarget(null)}
        onJumpToPage={(p) => goToPage(p)}
      />

      {/* ====================================================================
       * 7B. LONG-PRESS SURAH INFO CARD (Names, Makkiyah/Madaniyah, Ayahs, Maqsid)
       * ==================================================================== */}
      <MushafSurahInfoModal
        surahId={surahInfoTarget}
        isNightMode={isNightMode}
        onClose={() => setSurahInfoTarget(null)}
      />

      {/* ====================================================================
       * 7C. VERSE SEARCH MODAL (Arabic Phrase / Keyword / Surah:Ayah)
       * ==================================================================== */}
      <MushafVerseSearchModal
        isOpen={isVerseSearchOpen}
        isNightMode={isNightMode}
        onClose={() => setIsVerseSearchOpen(false)}
        onSelectResult={(targetPage) => {
          goToPage(targetPage);
          setIsVerseSearchOpen(false);
        }}
      />

      {/* ====================================================================
       * 8. QUICK JUMP MODAL (Surat / Juz 1–30)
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
              className={`flex max-h-[82dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl backdrop-blur-xl border shadow-[0_20px_50px_rgba(45,20,24,0.26)] ${
                isNightMode
                  ? 'bg-[#16181D]/96 border-[#343944] text-[#F0ECE1]'
                  : 'bg-[#F7F2E7]/95 border-white/80 text-[#241C15]'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b px-4 py-3.5 ${
                  isNightMode ? 'border-[#2D323D]' : 'border-[#8E6F2C]/20'
                }`}
              >
                <h3
                  className={`text-sm font-bold ${
                    isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                  }`}
                >
                  {t.mushafReader.quickJumpTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsQuickJumpOpen(false)}
                  aria-label={t.mushafReader.quickJumpCloseAria}
                  className={`btn-liquid-motion flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
                    isNightMode
                      ? 'bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                      : 'bg-white/70 text-[#4A1D24] hover:bg-white'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-4 pt-3 pb-2">
                <div
                  className={`grid grid-cols-2 gap-1 rounded-2xl p-1 ${
                    isNightMode ? 'bg-[#1F232C]' : 'bg-[#E7DEC8]/80'
                  }`}
                >
                  {(
                    [
                      { id: 'surah', label: t.mushafReader.quickJumpTabSurah },
                      { id: 'juz', label: t.mushafReader.quickJumpTabJuz },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setQuickJumpTab(tab.id)}
                      className={`btn-liquid-motion min-h-[36px] rounded-xl text-xs font-bold cursor-pointer ${
                        quickJumpTab === tab.id
                          ? 'bg-[#4A1D24] text-[#F7F2E7] shadow-sm'
                          : isNightMode
                            ? 'text-[#F0ECE1]/75 hover:bg-white/10'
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
                      className={`w-full min-h-[42px] rounded-2xl border px-3.5 text-sm focus:outline-none ${
                        isNightMode
                          ? 'border-[#343944] bg-[#1D2027] text-[#F0ECE1] placeholder:text-[#A8A090] focus:border-[#D4B475]'
                          : 'border-[#8E6F2C]/30 bg-white/80 text-[#2D1418] placeholder:text-[#4A1D24]/45 focus:border-[#4A1D24]'
                      }`}
                    />
                    <div
                      className={`divide-y rounded-2xl border overflow-hidden ${
                        isNightMode
                          ? 'divide-[#2A2F3A] border-[#2D323D] bg-[#1B1E25]'
                          : 'divide-[#8E6F2C]/15 border-white/70 bg-[#F5EFE2]/80'
                      }`}
                    >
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
                                ? isNightMode
                                  ? 'bg-[#4A1D24]/40'
                                  : 'bg-[#4A1D24]/10'
                                : isNightMode
                                  ? 'hover:bg-white/8'
                                  : 'hover:bg-white/60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4A1D24] text-[11px] font-bold text-[#F7F2E7] tabular-nums">
                                {s.n}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-xs sm:text-sm font-bold truncate ${
                                    isNightMode ? 'text-[#F0ECE1]' : 'text-[#4A1D24]'
                                  }`}
                                >
                                  {getSurahDisplayName(s.n) || s.en}
                                </p>
                                <p
                                  className={`text-[11px] tabular-nums ${
                                    isNightMode ? 'text-[#D4B475]' : 'text-[#8E6F2C]'
                                  }`}
                                >
                                  {t.mushafReader.pageShort(startPage)}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`font-arabic-quran text-lg shrink-0 ${
                                isNightMode ? 'text-[#E5C67A]' : 'text-[#4A1D24]'
                              }`}
                            >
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
                          className={`btn-liquid-motion flex flex-col items-center justify-center rounded-2xl border p-3 cursor-pointer ${
                            isCurrentJuz
                              ? 'bg-[#4A1D24] border-[#4A1D24] text-[#F7F2E7] shadow-sm'
                              : isNightMode
                                ? 'bg-[#1D2027] border-[#343944] text-[#F0ECE1] hover:bg-[#252932]'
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
                                : isNightMode
                                  ? 'text-[#D4B475]'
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
              </div>
            </div>
          </div>,
          document.body
        )}

    </div>
  );
};
