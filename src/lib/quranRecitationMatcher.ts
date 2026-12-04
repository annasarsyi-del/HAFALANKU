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
 * so Uthmani spelling differences (الصلوٰة / الصلاة, مَٰلِكِ / مالك, ٱلْعَٰلَمِينَ / العالمين)
 * and minor phonetic variations match reliably against both online & offline Whisper ASR.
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

  // Consonant skeleton: keep leading alif (for ال prefix), remove internal/trailing alif
  const toSkeleton = (s: string): string => {
    if (s.length <= 2) return s;
    const head = s[0];
    const body = s.slice(1).replace(/ا/g, '');
    return head + body;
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
  الم: ['الف لام ميم', 'الم'],
  المص: ['الف لام ميم صاد', 'المص'],
  الر: ['الف لام را', 'الف لام راء', 'الر'],
  المر: ['الف لام ميم را', 'الف لام ميم راء', 'المر'],
  كهيعص: ['كاف ها يا عين صاد', 'كهيعص'],
  طه: ['طا ها', 'طاها', 'طه'],
  طسم: ['طا سين ميم', 'طسم'],
  طس: ['طا سين', 'طس'],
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
function levenshteinSimilarity(a: string, b: string): number {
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

  // Consonant skeleton match (handles مالك/ملك, العالمين/العلمين, سماوات/سموت, الرحمان/الرحمن)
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
    if (ratio >= 0.65) {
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

/**
 * Advances the recitation cursor forward along `pageTokens` using newly spoken Arabic words.
 * Uses strict sequential alignment + bigram confirmation on skips to maximize accuracy
 * and prevent false jumps from ambient noise or overlapping Whisper chunks.
 */
export function advanceRecitationCursor(
  pageTokens: RecitationWordToken[],
  currentCursor: number,
  spokenWords: string[]
): {
  nextCursor: number;
  matchedAny: boolean;
} {
  if (
    pageTokens.length === 0 ||
    spokenWords.length === 0 ||
    currentCursor >= pageTokens.length
  ) {
    return { nextCursor: currentCursor, matchedAny: false };
  }

  let cursor = Math.max(0, currentCursor);
  let matchedAny = false;
  let i = 0;

  while (i < spokenWords.length && cursor < pageTokens.length) {
    const spoken = spokenWords[i];
    const currentTarget = pageTokens[cursor];

    // 1. Check Muqatta'at (e.g. "الف لام ميم" -> "الم")
    const muqConsumed = matchMuqattaat(spokenWords, i, currentTarget);
    if (muqConsumed > 0) {
      cursor += 1;
      i += muqConsumed;
      matchedAny = true;
      continue;
    }

    // 2. Direct match on immediate next expected word (highest priority)
    const directScore = scoreWordMatch(spoken, currentTarget);
    if (directScore >= 0.62) {
      cursor += 1;
      i += 1;
      matchedAny = true;
      continue;
    }

    // 3. Two spoken words merged into one Uthmani word (e.g., "يا" + "ايها" -> "يايها")
    if (i + 1 < spokenWords.length) {
      const mergedSpoken = spoken + spokenWords[i + 1];
      if (scoreWordMatch(mergedSpoken, currentTarget) >= 0.72) {
        cursor += 1;
        i += 2;
        matchedAny = true;
        continue;
      }
    }

    // 4. One spoken word spanning two short Uthmani words (e.g., "من ما" -> "مما", "أن لا" -> "ألا")
    if (cursor + 1 < pageTokens.length) {
      const mergedTarget =
        currentTarget.expanded + pageTokens[cursor + 1].expanded;
      if (levenshteinSimilarity(spoken, mergedTarget) >= 0.74) {
        cursor += 2;
        i += 1;
        matchedAny = true;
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
      i += 1;
      continue;
    }

    // 6. Lookahead window (1..5 words ahead) in case ASR dropped or misheard a word.
    //    Uses bigram confirmation for larger skips to prevent accidental leaps.
    let jumped = false;
    const maxLookahead = Math.min(5, pageTokens.length - 1 - cursor);

    for (let offset = 1; offset <= maxLookahead; offset++) {
      const candidate = pageTokens[cursor + offset];
      const muqAhead = matchMuqattaat(spokenWords, i, candidate);
      if (muqAhead > 0) {
        cursor = cursor + offset + 1;
        i += muqAhead;
        matchedAny = true;
        jumped = true;
        break;
      }

      const candScore = scoreWordMatch(spoken, candidate);
      const minThreshold =
        offset === 1 ? 0.72 : offset === 2 ? 0.78 : 0.86;

      if (candScore >= minThreshold) {
        const nextMatches =
          i + 1 < spokenWords.length &&
          cursor + offset + 1 < pageTokens.length &&
          scoreWordMatch(spokenWords[i + 1], pageTokens[cursor + offset + 1]) >=
            0.66;

        // Short 1-2 char words at offset >= 2 require next-word bigram confirmation
        const isVeryShort = candidate.normalized.length <= 2;
        if (offset >= 2 && isVeryShort) {
          if (nextMatches) {
            cursor = cursor + offset + 2;
            i += 2;
            matchedAny = true;
            jumped = true;
            break;
          }
          continue;
        }

        // Offset >= 3 requires either bigram confirmation OR a near-exact match on a 4+ char word
        if (offset >= 3 && !nextMatches) {
          if (candidate.normalized.length < 4 || candScore < 0.9) {
            continue;
          }
        }

        if (nextMatches) {
          cursor = cursor + offset + 2;
          i += 2;
        } else {
          cursor = cursor + offset + 1;
          i += 1;
        }
        matchedAny = true;
        jumped = true;
        break;
      }

      // Check merged 2 spoken words at offset 1..2
      if (offset <= 2 && i + 1 < spokenWords.length) {
        const mergedSpoken = spoken + spokenWords[i + 1];
        if (scoreWordMatch(mergedSpoken, candidate) >= 0.8) {
          cursor = cursor + offset + 1;
          i += 2;
          matchedAny = true;
          jumped = true;
          break;
        }
      }
    }

    if (!jumped) {
      i += 1;
    }
  }

  return { nextCursor: cursor, matchedAny };
}
