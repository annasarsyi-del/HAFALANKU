import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toArabicIndicDigits } from '../data/mushaf';
import { getQcfFontFamily } from '../lib/mushafOfflineDb';
import {
  getCachedQcfAyah,
  isQcfPageFontLoaded,
  resolveQcfAyahWithFonts,
  type QcfResolvedAyah,
} from '../lib/qcfAyahLoader';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';

export interface QcfAyahTextProps {
  surahId: number;
  ayahNumber: number;
  pageNumber?: number;
  fallbackText?: string;
  /** Optional word limit (e.g., 3 for concise Checklist single-line preview). */
  maxWords?: number;
  /** Append ellipsis when truncated via maxWords. Defaults to true. */
  showEllipsisWhenTruncated?: boolean;
  /** Render the ornate Madinah Mushaf end-of-ayah rosette after the verse. */
  showEndMarker?: boolean;
  /** Optional custom class applied to the end-of-ayah marker. */
  endMarkerClassName?: string;
  /** Render as inline span (default) or block element. */
  as?: 'span' | 'p' | 'h1' | 'h2' | 'div';
  /** Delay loading until the element approaches the viewport (recommended for long lists). */
  lazy?: boolean;
  /** Override className on the rendered element. */
  className?: string;
  /** Optional inline styles merged safely with QCF typography rules. */
  style?: React.CSSProperties;
}

const QCF_STYLE_BASE: React.CSSProperties = {
  fontWeight: 400,
  fontStyle: 'normal',
  fontSynthesis: 'none',
  letterSpacing: 0,
};

/**
 * Renders any Qur'an ayah using the EXACT same King Fahd Complex QCF V2 per-page
 * Madinah Mushaf font (`QCF_Pxxx`) and glyphs as the main Mushaf reader.
 *
 * - For pre-seeded & bundled ayahs (such as QS. Al-Hijr 15:9 on Splash / Progress / Promo),
 *   renders authentic QCF_P262 calligraphy immediately without network latency.
 * - While loading or if offline without that page cached, seamlessly displays clean
 *   Uthmanic Arabic in `Amiri Quran` so text is always readable with zero layout breakage.
 */
export const QcfAyahText: React.FC<QcfAyahTextProps> = ({
  surahId,
  ayahNumber,
  pageNumber,
  fallbackText = '',
  maxWords,
  showEllipsisWhenTruncated = true,
  showEndMarker = false,
  endMarkerClassName = '',
  as = 'span',
  lazy = false,
  className = '',
  style,
}) => {
  const hostRef = useRef<HTMLElement | null>(null);

  const initialResolved = useMemo<QcfResolvedAyah | null>(() => {
    const cached = getCachedQcfAyah(surahId, ayahNumber);
    if (!cached) return null;
    // Page 262 is locally bundled via @font-face 'QCF_P262' in index.css, so it is ready immediately
    const allReady = cached.pages.every(
      (p) => p === 262 || isQcfPageFontLoaded(p)
    );
    return allReady ? cached : null;
  }, [surahId, ayahNumber]);

  const [resolved, setResolved] = useState<QcfResolvedAyah | null>(
    initialResolved
  );
  const [shouldLoad, setShouldLoad] = useState<boolean>(
    !lazy || Boolean(initialResolved)
  );

  // Sync when surahId / ayahNumber changes
  useEffect(() => {
    const cached = getCachedQcfAyah(surahId, ayahNumber);
    if (
      cached &&
      cached.pages.every((p) => p === 262 || isQcfPageFontLoaded(p))
    ) {
      setResolved(cached);
      return;
    }
    setResolved(null);
  }, [surahId, ayahNumber]);

  // Lazy viewport trigger for long lists (Duas, Search, Checklist)
  useEffect(() => {
    if (!lazy || shouldLoad) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, shouldLoad]);

  // Resolve QCF V2 glyphs + load per-page font
  useEffect(() => {
    if (!shouldLoad) return;
    let cancelled = false;

    void resolveQcfAyahWithFonts(surahId, ayahNumber, pageNumber).then(
      (result) => {
        if (!cancelled && result) {
          setResolved(result);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [surahId, ayahNumber, pageNumber, shouldLoad]);

  const cleanedFallback = useMemo(
    () => cleanUthmanicText(fallbackText),
    [fallbackText]
  );

  const fallbackDisplay = useMemo(() => {
    if (!cleanedFallback) return '';
    if (typeof maxWords === 'number' && maxWords > 0) {
      const words = cleanedFallback.split(/\s+/).filter(Boolean);
      if (words.length > maxWords) {
        return `${words.slice(0, maxWords).join(' ')}${showEllipsisWhenTruncated ? ' ...' : ''}`;
      }
    }
    return cleanedFallback;
  }, [cleanedFallback, maxWords, showEllipsisWhenTruncated]);

  const Tag = as as React.ElementType;

  if (resolved && resolved.words.length > 0) {
    const isTruncated =
      typeof maxWords === 'number' &&
      maxWords > 0 &&
      resolved.words.length > maxWords;
    const visibleWords = isTruncated
      ? resolved.words.slice(0, maxWords)
      : resolved.words;

    const singlePage =
      resolved.pages.length === 1 ? resolved.pages[0] : null;
    const singlePageFont = singlePage
      ? `'${getQcfFontFamily(singlePage)}', 'Amiri Quran', 'Amiri', serif`
      : undefined;

    return (
      <Tag
        ref={hostRef}
        dir="rtl"
        lang="ar"
        aria-label={cleanedFallback || undefined}
        className={`${className} font-normal`}
        style={{
          ...QCF_STYLE_BASE,
          ...(singlePageFont ? { fontFamily: singlePageFont } : {}),
          ...style,
        }}
      >
        {visibleWords.map((w, idx) => (
          <React.Fragment key={`${w.pageNumber}-${w.wordPosition}`}>
            <span
              style={
                singlePage
                  ? undefined
                  : {
                      fontFamily: `'${getQcfFontFamily(w.pageNumber)}', 'Amiri Quran', 'Amiri', serif`,
                    }
              }
            >
              {w.codeV2}
            </span>
            {idx < visibleWords.length - 1 ? ' ' : ''}
          </React.Fragment>
        ))}
        {isTruncated && showEllipsisWhenTruncated && (
          <span
            aria-hidden="true"
            className="font-arabic-quran opacity-70 ms-1"
          >
            ...
          </span>
        )}
        {!isTruncated && showEndMarker && resolved.endMarker && (
          <>
            {' '}
            <span
              aria-hidden="true"
              className={endMarkerClassName}
              style={{
                fontFamily: `'${getQcfFontFamily(resolved.endMarker.pageNumber)}', 'Amiri Quran', 'Amiri', serif`,
              }}
            >
              {resolved.endMarker.codeV2}
            </span>
          </>
        )}
      </Tag>
    );
  }

  // Fallback while QCF V2 font loads or when offline without cached page:
  // Clean Uthmanic Arabic in Amiri Quran (never system fallback)
  return (
    <Tag
      ref={hostRef}
      dir="rtl"
      lang="ar"
      className={`font-arabic-quran ${className}`}
      style={style}
    >
      {fallbackDisplay}
      {!maxWords && showEndMarker && (
        <>
          {' '}
          <span
            aria-hidden="true"
            className={`font-arabic-quran text-[0.88em] ${endMarkerClassName}`}
          >
            ﴿{toArabicIndicDigits(ayahNumber)}﴾
          </span>
        </>
      )}
    </Tag>
  );
};
