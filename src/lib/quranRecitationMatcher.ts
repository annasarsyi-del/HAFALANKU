import type { QcfMushafPageData } from './mushafOfflineDb';

export interface RecitationWordToken {
  index: number;
  key: string; // `${surahId}:${ayahNumber}:${wordPosition}`
  ayahKey: string; // `${surahId}:${ayahNumber}`
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  textUthmani: string;
  normalized: string;
  expanded: string;
  skeleton: string;
  phonetic: string;
}

const QURANIC_COMBINING_MARKS_RE =
  /[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640\u200C-\u200F\uFEFF]/g;
const NON_ARABIC_LETTERS_RE = /[^\u0621-\u064A\u0670\u0671\s]/g;

/**
 * Collapses acoustically adjacent Arabic consonants so slight ASR phonetic
 * confusions (ت/ط, س/ص/ث, ذ/ز/ظ, د/ض, ق/ك, ح/ه) still score accurately
 * when aligned sequentially along the Mushaf page.
 */
function toPhoneticKey(cleaned: string): string {
  if (!cleaned) return '';
  return cleaned
    .replace(/[طت]/g, 'ت')
    .replace(/[صثس]/g, 'س')
    .replace(/[ظزذ]/g, 'ذ')
    .replace(/[ضد]/g, 'د')
    .replace(/[قك]/g, 'ك')
    .replace(/[حه]/g, 'ه')
    .replace(/[عغ]/g, 'ع')
    .replace(/(.)\1+/g, '$1');
}

/**
 * Normalizes Arabic text (Uthmani Mushaf or ASR Imla'i) into four complementary forms
 * so Uthmani spelling differences (الصلوٰة / الصلاة, مَٰلِكِ / مالك, ٱلْعَٰلَمِينَ / العالمين,
 * ٱلَّيْلِ / الليل) and minor phonetic variations match reliably across online & offline ASR.
 */
export function normalizeArabicVariants(raw: string): {
  normalized: string;
  expanded: string;
  skeleton: string;
  phonetic: string;
} {
  if (!raw) {
    return { normalized: '', expanded: '', skeleton: '', phonetic: '' };
  }

  // Handle Uthmani waw/ya with dagger alif BEFORE stripping diacritics:
  // e.g. الصَّلَوٰة -> الصلاة, الزَّكَوٰة -> الزكاة, الحَيَوٰة -> الحياة, مُوسَىٰ -> موسى
  const uthmaniExpanded = raw
    .replace(/و[\u064B-\u065F]*\u0670/g, 'ا')
    .replace(/ى[\u064B-\u065F]*\u0670/g, 'ي')
    .replace(/\u0670/g, 'ا');

  const cleanLetters = (input: string): string =>
    input
      .replace(QURANIC_COMBINING_MARKS_RE, '')
      .replace(/\u0670/g, '')
      .replace(NON_ARABIC_LETTERS_RE, '')
      .replace(/[ٱأإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ء/g, '')
      .replace(/ا{2,}/g, 'ا')
      .trim();

  const normalized = cleanLetters(raw);
  const expanded = cleanLetters(uthmaniExpanded);

  // Consonant skeleton: keep leading alif (for ال prefix), strip internal/trailing alif
  // and collapse consecutive duplicate letters (e.g. Uthmani اليل vs Imla'i الليل).
  const toSkeleton = (s: string): string => {
    if (s.length <= 2) return s;
    const head = s[0];
    const body = s.slice(1).replace(/ا/g, '');
    return (head + body).replace(/(.)\1+/g, '$1');
  };

  const skeleton = toSkeleton(normalized);
  const phonetic = toPhoneticKey(skeleton);

  return {
    normalized,
    expanded,
    skeleton,
    phonetic,
  };
}

/**
 * Common spoken letter-name forms for Al-Muqatta'at (الم، يس، طه، حم، ق، ن، ص، الر...)
 */
const MUQATTAAT_ALIASES: Record<string, string[]> = {
  الم: [
    'الف لام ميم',
    'الف لاميم',
    'الفلاميم',
    'الاميم',
    'الف لا ميم',
    'ا ل م',
    'الم',
    'اليم',
  ],
  المص: ['الف لام ميم صاد', 'الف لاميم صاد', 'الف لام ميم ص', 'المص'],
  الر: ['الف لام را', 'الف لام راء', 'الف لام ر', 'الر'],
  المر: ['الف لام ميم را', 'الف لام ميم راء', 'المر'],
  كهيعص: ['كاف ها يا عين صاد', 'كاف هاء ياء عين صاد', 'كهيعص'],
  طه: ['طا ها', 'طاها', 'طا هاء', 'طه'],
  طسم: ['طا سين ميم', 'طاسين ميم', 'طسم'],
  طس: ['طا سين', 'طاسين', 'طس'],
  يس: ['يا سين', 'ياسين', 'يس'],
  ص: ['صاد', 'ص'],
  حم: ['حا ميم', 'حاميم', 'حم'],
  عسق: ['عين سين قاف', 'عسق'],
  ق: ['قاف', 'ق'],
  ن: ['نون', 'ن'],
};

/**
 * Flattens one or two visible Mushaf pages into an ordered array of recitable words.
 */
export function buildPageRecitationTokens(
  pages: (QcfMushafPageData | null | undefined)[]
): RecitationWordToken[] {
  const tokens: RecitationWordToken[] = [];
  let idx = 0;

  for (const page of pages) {
    if (!page) continue;
    for (const slot of page.lines) {
      if (slot.kind !== 'text') continue;
      for (const word of slot.words) {
        if (word.charType !== 'word') continue;
        const text = (word.textUthmani || '').trim();
        if (!text) continue;
        const variants = normalizeArabicVariants(text);
        if (!variants.normalized && !variants.expanded) continue;
        tokens.push({
          index: idx++,
          key: `${word.surahId}:${word.ayahNumber}:${word.wordPosition}`,
          ayahKey: `${word.surahId}:${word.ayahNumber}`,
          pageNumber: page.pageNumber,
          surahId: word.surahId,
          ayahNumber: word.ayahNumber,
          wordPosition: word.wordPosition,
          textUthmani: text,
          normalized: variants.normalized,
          expanded: variants.expanded,
          skeleton: variants.skeleton,
          phonetic: variants.phonetic,
        });
      }
    }
  }

  return tokens;
}

/**
 * Tokenizes a raw Arabic transcript string from SpeechRecognition or Offline Whisper
 * into clean normalized words.
 */
export function tokenizeSpokenArabic(transcript: string): string[] {
  if (!transcript) return [];
  return transcript
    .split(/\s+/)
    .map((w) => normalizeArabicVariants(w).expanded)
    .filter((w) => w.length > 0);
}

/**
 * Computes normalized Levenshtein similarity in [0, 1].
 */
export function levenshteinSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  const maxLen = Math.max(m, n);
  if (Math.abs(m - n) > Math.ceil(maxLen * 0.55)) {
    return 0;
  }

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return 1 - prev[n] / maxLen;
}

/**
 * Strips overlapping suffix/prefix words between a previous rolling ASR window
 * and a newly arrived window so already-processed words are never re-fed into
 * the sequential matcher.
 */
export function extractUnseenRollingWords(
  previousWindowWords: string[],
  currentWindowWords: string[]
): string[] {
  if (currentWindowWords.length === 0) return [];
  if (previousWindowWords.length === 0) return currentWindowWords;

  const maxOverlap = Math.min(
    previousWindowWords.length,
    currentWindowWords.length
  );

  for (let overlap = maxOverlap; overlap >= 1; overlap--) {
    let allMatch = true;
    for (let k = 0; k < overlap; k++) {
      const prevW = previousWindowWords[previousWindowWords.length - overlap + k];
      const currW = currentWindowWords[k];
      if (prevW !== currW && levenshteinSimilarity(prevW, currW) < 0.78) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return currentWindowWords.slice(overlap);
    }
  }

  return currentWindowWords;
}

/**
 * Computes similarity [0, 1] between a normalized spoken Arabic word (or merged pair)
 * and a Mushaf page token using exact, skeleton, phonetic, and prefix signals.
 */
function scoreWordMatch(
  spokenNormalized: string,
  target: RecitationWordToken
): number {
  if (!spokenNormalized) return 0;

  // Fast exact matches
  if (
    spokenNormalized === target.normalized ||
    spokenNormalized === target.expanded
  ) {
    return 1.0;
  }

  const spokenVariants = normalizeArabicVariants(spokenNormalized);

  // Consonant skeleton match (handles مالك/ملك, العالمين/العلمين, سماوات/سموت, الليل/اليل, الرحمان/الرحمن)
  if (
    spokenVariants.skeleton.length >= 2 &&
    target.skeleton.length >= 2 &&
    spokenVariants.skeleton === target.skeleton
  ) {
    return 0.96;
  }

  // Exact phonetic equivalence (handles minor ت/ط, س/ص, ذ/ز, د/ض ASR slips)
  if (
    spokenVariants.phonetic.length >= 3 &&
    target.phonetic.length >= 3 &&
    spokenVariants.phonetic === target.phonetic
  ) {
    return 0.91;
  }

  // Strip optional leading conjunction 'و' or 'ف' if ASR attached/detached it slightly
  let conjunctionScore = 0;
  if (
    spokenNormalized.length >= 3 &&
    (spokenNormalized[0] === 'و' || spokenNormalized[0] === 'ف') &&
    target.expanded[0] !== spokenNormalized[0]
  ) {
    conjunctionScore =
      levenshteinSimilarity(spokenNormalized.slice(1), target.expanded) * 0.92;
  } else if (
    target.expanded.length >= 3 &&
    (target.expanded[0] === 'و' || target.expanded[0] === 'ف') &&
    spokenNormalized[0] !== target.expanded[0]
  ) {
    conjunctionScore =
      levenshteinSimilarity(spokenNormalized, target.expanded.slice(1)) * 0.92;
  }

  const bestDirect = Math.max(
    levenshteinSimilarity(spokenNormalized, target.normalized),
    levenshteinSimilarity(spokenNormalized, target.expanded),
    spokenVariants.skeleton.length >= 3 && target.skeleton.length >= 3
      ? levenshteinSimilarity(spokenVariants.skeleton, target.skeleton) * 0.95
      : 0,
    spokenVariants.phonetic.length >= 3 && target.phonetic.length >= 3
      ? levenshteinSimilarity(spokenVariants.phonetic, target.phonetic) * 0.88
      : 0,
    conjunctionScore
  );

  // Prefix match bonus for long words still being articulated in interim results
  if (
    spokenNormalized.length >= 3 &&
    (target.expanded.startsWith(spokenNormalized) ||
      target.normalized.startsWith(spokenNormalized))
  ) {
    const ratio = spokenNormalized.length / Math.max(target.expanded.length, 1);
    if (ratio >= 0.7) {
      return Math.max(bestDirect, 0.8);
    }
  }

  return bestDirect;
}

/**
 * Checks if a spoken phrase starting at `spokenIdx` matches a Muqatta'at token.
 * Returns number of spoken words consumed (0 if no match).
 */
function matchMuqattaat(
  spokenWords: string[],
  spokenIdx: number,
  target: RecitationWordToken
): number {
  const aliases = MUQATTAAT_ALIASES[target.normalized];
  if (!aliases) return 0;

  for (const alias of aliases) {
    const parts = alias.split(' ');
    if (spokenIdx + parts.length > spokenWords.length) continue;
    let ok = true;
    for (let k = 0; k < parts.length; k++) {
      if (levenshteinSimilarity(spokenWords[spokenIdx + k], parts[k]) < 0.75) {
        ok = false;
        break;
      }
    }
    if (ok) return parts.length;
  }
  return 0;
}

const BASMALAH_TOKENS = ['بسم', 'الله', 'الرحمن', 'الرحيم'];
const TAAWUDZ_TOKENS = ['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم'];

function isTaawudzPrefix(spokenWords: string[], startIdx: number): number {
  if (startIdx >= spokenWords.length) return 0;
  // Detect "اعوذ بالله ..." sequence
  if (levenshteinSimilarity(spokenWords[startIdx], 'اعوذ') < 0.75) return 0;
  let consumed = 1;
  let tIdx = 1;
  while (
    startIdx + consumed < spokenWords.length &&
    tIdx < TAAWUDZ_TOKENS.length
  ) {
    if (
      levenshteinSimilarity(
        spokenWords[startIdx + consumed],
        TAAWUDZ_TOKENS[tIdx]
      ) >= 0.72
    ) {
      consumed += 1;
      tIdx += 1;
    } else {
      break;
    }
  }
  return consumed >= 2 ? consumed : 0;
}

/**
 * Scans the entire visible page when recitation has NOT locked onto a starting word yet,
 * allowing users to begin reciting from ANY verse on the page (e.g. the 2nd or 3rd Surah
 * on a multi-Surah page) with high-confidence 2-word consecutive anchoring.
 */
function findInitialPageAnchor(
  pageTokens: RecitationWordToken[],
  spokenWords: string[],
  searchFromIndex: number
): { anchorIndex: number; spokenOffset: number } | null {
  if (spokenWords.length < 2 || pageTokens.length < 2) return null;

  const startSearch = Math.max(0, searchFromIndex);
  let best: { anchorIndex: number; spokenOffset: number; score: number } | null =
    null;

  for (let sIdx = 0; sIdx + 1 < spokenWords.length; sIdx++) {
    const w0 = spokenWords[sIdx];
    const w1 = spokenWords[sIdx + 1];

    // Skip Ta'awudz words when searching for a mid-page anchor
    const taawudzLen = isTaawudzPrefix(spokenWords, sIdx);
    if (taawudzLen > 0) {
      sIdx += taawudzLen - 1;
      continue;
    }

    for (let pIdx = startSearch; pIdx + 1 < pageTokens.length; pIdx++) {
      const score0 = scoreWordMatch(w0, pageTokens[pIdx]);
      if (score0 < 0.78) continue;
      const score1 = scoreWordMatch(w1, pageTokens[pIdx + 1]);
      if (score1 < 0.78) continue;

      // Require combined character substance so two tiny particles don't falsely anchor
      const combinedLen =
        pageTokens[pIdx].normalized.length +
        pageTokens[pIdx + 1].normalized.length;
      if (combinedLen < 5 && (score0 < 0.92 || score1 < 0.92)) continue;

      // Bonus if 3rd word also matches
      let bonus = 0;
      if (
        sIdx + 2 < spokenWords.length &&
        pIdx + 2 < pageTokens.length &&
        scoreWordMatch(spokenWords[sIdx + 2], pageTokens[pIdx + 2]) >= 0.72
      ) {
        bonus = 0.25;
      }

      const totalScore = score0 + score1 + bonus;
      if (!best || totalScore > best.score) {
        best = { anchorIndex: pIdx, spokenOffset: sIdx, score: totalScore };
      }
    }
  }

  return best
    ? { anchorIndex: best.anchorIndex, spokenOffset: best.spokenOffset }
    : null;
}

export interface AdvanceRecitationOptions {
  /**
   * True when the user has not yet matched any word in the current recitation run
   * (enables smart mid-page 2-word anchoring if they begin from a verse further down).
   */
  allowPageAnchor?: boolean;
}

export interface AdvanceRecitationResult {
  nextCursor: number;
  matchedAny: boolean;
  /** Non-null if a mid-page anchor was discovered on the first match. */
  anchoredStartIndex: number | null;
  /** Number of input spoken words consumed up to the last matched token. */
  consumedSpokenCount: number;
}

/**
 * Advances the recitation cursor forward along `pageTokens` using newly spoken Arabic words.
 * Uses strict sequential alignment + bigram confirmation on skips to prevent phantom jumps
 * on repeated Qur'an words (e.g. الله، الرحمن، الرحيم، في، من).
 */
export function advanceRecitationCursor(
  pageTokens: RecitationWordToken[],
  currentCursor: number,
  spokenWords: string[],
  options: AdvanceRecitationOptions = {}
): AdvanceRecitationResult {
  if (
    pageTokens.length === 0 ||
    spokenWords.length === 0 ||
    currentCursor >= pageTokens.length
  ) {
    return {
      nextCursor: currentCursor,
      matchedAny: false,
      anchoredStartIndex: null,
      consumedSpokenCount: 0,
    };
  }

  let cursor = Math.max(0, currentCursor);
  let matchedAny = false;
  let anchoredStartIndex: number | null = null;
  let lastMatchedSpokenEnd = 0;
  let i = 0;

  const advanceLocal = (startCursor: number, startSpokenIdx: number) => {
    let cur = startCursor;
    let idx = startSpokenIdx;
    let didMatch = false;
    let lastEnd = startSpokenIdx;

    while (idx < spokenWords.length && cur < pageTokens.length) {
      const spoken = spokenWords[idx];
      const currentTarget = pageTokens[cur];

      // 0. Skip Ta'awudz before recitation locks in (unless target itself starts with أعوذ)
      if (
        !didMatch &&
        options.allowPageAnchor &&
        scoreWordMatch(spoken, currentTarget) < 0.75
      ) {
        const taawudzConsumed = isTaawudzPrefix(spokenWords, idx);
        if (taawudzConsumed > 0) {
          idx += taawudzConsumed;
          continue;
        }
      }

      // 1. Check Muqatta'at (e.g. "الف لام ميم" -> "الم")
      const muqConsumed = matchMuqattaat(spokenWords, idx, currentTarget);
      if (muqConsumed > 0) {
        cur += 1;
        idx += muqConsumed;
        didMatch = true;
        lastEnd = idx;
        continue;
      }

      // 2. Direct match on immediate next expected word (highest priority)
      const directScore = scoreWordMatch(spoken, currentTarget);
      if (directScore >= 0.64) {
        cur += 1;
        idx += 1;
        didMatch = true;
        lastEnd = idx;
        continue;
      }

      // 3. Two spoken words merged into one Uthmani word (e.g., "يا" + "ايها" -> "يايها")
      if (idx + 1 < spokenWords.length) {
        const mergedSpoken = spoken + spokenWords[idx + 1];
        if (scoreWordMatch(mergedSpoken, currentTarget) >= 0.74) {
          cur += 1;
          idx += 2;
          didMatch = true;
          lastEnd = idx;
          continue;
        }
      }

      // 4. One spoken word spanning two short Uthmani words (e.g., "من ما" -> "مما", "أن لا" -> "ألا")
      if (cur + 1 < pageTokens.length) {
        const mergedTarget =
          currentTarget.expanded + pageTokens[cur + 1].expanded;
        if (levenshteinSimilarity(spoken, mergedTarget) >= 0.76) {
          cur += 2;
          idx += 1;
          didMatch = true;
          lastEnd = idx;
          continue;
        }
      }

      // 5. Ignore Basmalah if user recites it right at the start of a Surah (other than Al-Fatihah 1:1)
      if (
        currentTarget.ayahNumber === 1 &&
        currentTarget.wordPosition === 1 &&
        currentTarget.surahId !== 1 &&
        BASMALAH_TOKENS.some((b) => levenshteinSimilarity(spoken, b) >= 0.8)
      ) {
        idx += 1;
        continue;
      }

      // 6. Strict lookahead window (1..4 words ahead) in case ASR dropped or misheard a word.
      //    Requires bigram confirmation for skips >= 2 and for short words at offset 1
      //    so repeated words like الله / لله / الرحمن never trigger phantom leaps.
      let jumped = false;
      const maxLookahead = Math.min(4, pageTokens.length - 1 - cur);

      for (let offset = 1; offset <= maxLookahead; offset++) {
        const candidate = pageTokens[cur + offset];

        const muqAhead = matchMuqattaat(spokenWords, idx, candidate);
        if (muqAhead > 0) {
          cur = cur + offset + 1;
          idx += muqAhead;
          didMatch = true;
          lastEnd = idx;
          jumped = true;
          break;
        }

        const candScore = scoreWordMatch(spoken, candidate);
        const minThreshold = offset === 1 ? 0.78 : 0.82;

        if (candScore >= minThreshold) {
          const nextMatches =
            idx + 1 < spokenWords.length &&
            cur + offset + 1 < pageTokens.length &&
            scoreWordMatch(spokenWords[idx + 1], pageTokens[cur + offset + 1]) >=
              0.68;

          const isShortWord = candidate.normalized.length <= 3;

          if (offset === 1) {
            // Short word at offset 1 needs either bigram confirmation or near-exact match (avoid الله -> لله false skip)
            if (isShortWord && !nextMatches && candScore < 0.94) {
              continue;
            }
          } else if (offset === 2) {
            // Offset 2 needs bigram confirmation OR a distinctive long word (>= 5 chars, >= 0.90)
            if (
              !nextMatches &&
              (candidate.normalized.length < 5 || candScore < 0.9)
            ) {
              continue;
            }
          } else {
            // Offset 3..4 strictly requires 2-word bigram confirmation
            if (!nextMatches) {
              continue;
            }
          }

          if (nextMatches) {
            cur = cur + offset + 2;
            idx += 2;
          } else {
            cur = cur + offset + 1;
            idx += 1;
          }
          didMatch = true;
          lastEnd = idx;
          jumped = true;
          break;
        }

        // Check merged 2 spoken words at offset 1
        if (offset === 1 && idx + 1 < spokenWords.length) {
          const mergedSpoken = spoken + spokenWords[idx + 1];
          if (scoreWordMatch(mergedSpoken, candidate) >= 0.82) {
            cur = cur + offset + 1;
            idx += 2;
            didMatch = true;
            lastEnd = idx;
            jumped = true;
            break;
          }
        }
      }

      if (!jumped) {
        idx += 1;
      }
    }

    return { cur, didMatch, lastEnd };
  };

  // First try normal local alignment from currentCursor
  const local = advanceLocal(cursor, i);
  if (local.didMatch) {
    cursor = local.cur;
    matchedAny = true;
    lastMatchedSpokenEnd = local.lastEnd;
  } else if (options.allowPageAnchor) {
    // User may have started reciting from a verse further down the visible page
    const anchor = findInitialPageAnchor(pageTokens, spokenWords, cursor);
    if (anchor) {
      const anchored = advanceLocal(anchor.anchorIndex, anchor.spokenOffset);
      if (anchored.didMatch) {
        anchoredStartIndex = anchor.anchorIndex;
        cursor = anchored.cur;
        matchedAny = true;
        lastMatchedSpokenEnd = anchored.lastEnd;
      }
    }
  }

  return {
    nextCursor: cursor,
    matchedAny,
    anchoredStartIndex,
    consumedSpokenCount: lastMatchedSpokenEnd,
  };
}
