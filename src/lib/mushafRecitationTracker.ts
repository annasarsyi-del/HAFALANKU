import { ALL_PAGES, normalizeArabicSearch } from '../data/mushaf';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';
import { toArabicSkeleton } from './mushafAyahSearch';

export interface MushafPageWordItem {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  tokenKey: string; // "${surahId}:${ayahNumber}:${wordPosition}"
  ayahKey: string; // "${surahId}:${ayahNumber}"
  textUthmani: string;
  norm: string;
  skeleton: string;
  phonetic: string;
}

/**
 * Normalizes Arabic text into a recitation-tolerant phonetic skeleton so that
 * standard Web Speech API (`ar-SA`) transcripts accurately match Uthmani Mushaf words.
 */
export function toArabicRecitationPhonetic(input: string): string {
  const norm = normalizeArabicSearch(cleanUthmanicText(input));
  const skel = toArabicSkeleton(norm);
  return (
    skel
      // Unify hamza-on-waw / hamza-on-ya / alif variations
      .replace(/[أإآٱؤئء]/g, 'ا')
      // Unify final ta marbuta / ha / ta in pause (waqf) vs connected speech
      .replace(/[ةه]$/g, 'ه')
      // Unify alif maqsurah / ya
      .replace(/[ىي]/g, 'ي')
      // Collapse repeated consecutive identical letters (shaddah / idgham / madd)
      .replace(/(.)\1+/g, '$1')
      // Strip medial alifs/waws/yas often omitted or added between Uthmani and modern Imla'i ASR
      .replace(/(\S)[اوي](\S)/g, '$1$2')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * Strips common prefixed Arabic conjunctions/prepositions (و, ف, ب, ل, ك, ال)
 * to obtain the core root stem for fuzzy recitation matching.
 */
function toCoreStem(phoneticOrSkel: string): string {
  return phoneticOrSkel
    .replace(/^[وفبلك]+/, '')
    .replace(/^ال/, '')
    .trim();
}

/**
 * Computes edit distance between two short Arabic strings.
 */
function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * Scores how well a spoken ASR Arabic token matches a pre-normalized Mushaf word target (0 = no match, 1..4 = match strength).
 */
function scoreNormalizedTokenAgainstTarget(
  sNorm: string,
  sSkel: string,
  sPhon: string,
  targetNorm: string,
  targetSkel: string,
  targetPhon: string
): number {
  if (!sNorm || !targetNorm) return 0;

  if (sNorm === targetNorm) return 4;
  if (sSkel && sSkel === targetSkel) return 3.8;
  if (sPhon && sPhon === targetPhon) return 3.5;

  // Handle common Uthmani merged tokens (e.g., يأيها vs يا / أيها, هؤلاء, إلّا, إلٰه, الرّحمٰن)
  if (
    (targetSkel === 'يايها' &&
      (sNorm === 'يا' || sSkel === 'ايها' || sSkel === 'يايها')) ||
    (targetSkel === 'هؤلاء' && (sSkel === 'هولاء' || sSkel === 'هاولاء'))
  ) {
    return 3.4;
  }

  // Stem match (e.g. ASR drops or merges leading و / ف / ال in connected recitation)
  const sStem = toCoreStem(sPhon);
  const wStem = toCoreStem(targetPhon);
  if (sStem.length >= 2 && sStem === wStem) {
    return 3.0;
  }

  // Prefix / substring match for longer words
  if (
    sSkel.length >= 3 &&
    targetSkel.length >= 3 &&
    (targetSkel.startsWith(sSkel) || sSkel.startsWith(targetSkel))
  ) {
    return 2.4;
  }

  // Fuzzy Levenshtein tolerance for near-homophone recitation output
  if (sPhon.length >= 3 && targetPhon.length >= 3) {
    const dist = levenshteinDistance(sPhon, targetPhon);
    const maxLen = Math.max(sPhon.length, targetPhon.length);
    if (dist === 1 && maxLen >= 3) return 2.2;
    if (dist === 2 && maxLen >= 5) return 1.6;
  }

  if (sStem.length >= 3 && wStem.length >= 3) {
    const stemDist = levenshteinDistance(sStem, wStem);
    if (stemDist === 1) return 1.8;
  }

  return 0;
}

/**
 * Scores how well a spoken ASR Arabic token matches a Mushaf Uthmani word (0 = no match, 1..4 = match strength).
 */
export function scoreSpokenTokenAgainstMushafWord(
  spokenRaw: string,
  word: MushafPageWordItem
): number {
  const sNorm = normalizeArabicSearch(cleanUthmanicText(spokenRaw));
  if (!sNorm || !word.norm) return 0;
  const sSkel = toArabicSkeleton(sNorm);
  const sPhon = toArabicRecitationPhonetic(sNorm);
  return scoreNormalizedTokenAgainstTarget(
    sNorm,
    sSkel,
    sPhon,
    word.norm,
    word.skeleton,
    word.phonetic
  );
}

export interface RecitationAlignmentState {
  cursorIndex: number; // Current index in pageWords (-1 if not locked yet)
  recitedWordKeys: Set<string>;
  currentWordKey: string | null;
  lastRevealedAyahKeys: Set<string>;
  completedPageNumber: number | null;
}

const TAAWWUDZ_NORMS = new Set([
  'اعوذ',
  'بالله',
  'من',
  'الشيطان',
  'الشيطن',
  'الرجيم',
  'السميع',
  'العليم',
]);

const BASMALAH_SEQUENCE = ['بسم', 'الله', 'الرحمن', 'الرحيم'];

/**
 * Strips leading Ta'awwudz ("أعوذ بالله من الشيطان الرجيم") and unnumbered Basmalah
 * ("بسم الله الرحمن الرحيم" when the page does not begin with "بسم") at the start of recitation.
 */
export function stripLeadingOpeningFormulas(
  tokens: string[],
  pageWords?: MushafPageWordItem[],
  cursorIndex = -1
): string[] {
  if (cursorIndex >= 0 || tokens.length === 0) {
    return tokens;
  }

  const norms = tokens.map((t) =>
    normalizeArabicSearch(cleanUthmanicText(t))
  );
  let idx = 0;

  // 1. Strip leading Ta'awwudz if the first word on the page isn't "أعوذ"
  const pageStartsWithTaawwudz =
    pageWords && pageWords.length > 0 && pageWords[0].norm === 'اعوذ';
  if (!pageStartsWithTaawwudz && norms[0] === 'اعوذ') {
    while (idx < norms.length && TAAWWUDZ_NORMS.has(norms[idx])) {
      idx++;
    }
  }

  // 2. Strip leading Basmalah if none of the first 3 words on the page is "بسم"
  const pageStartsWithBasmalah =
    pageWords &&
    pageWords.length > 0 &&
    pageWords.slice(0, 3).some((w) => w.norm.startsWith('بسم'));
  if (!pageStartsWithBasmalah && idx < norms.length && norms[idx] === 'بسم') {
    let bIdx = 0;
    while (
      idx < norms.length &&
      bIdx < BASMALAH_SEQUENCE.length &&
      (norms[idx] === BASMALAH_SEQUENCE[bIdx] ||
        toArabicSkeleton(norms[idx]) ===
          toArabicSkeleton(BASMALAH_SEQUENCE[bIdx]))
    ) {
      idx++;
      bIdx++;
    }
  }

  return idx > 0 ? tokens.slice(idx) : tokens;
}

/**
 * Advances the recitation alignment state given a sequence of newly spoken Arabic tokens
 * against the ordered words of the currently displayed Mushaf page(s).
 */
export function advanceRecitationAlignment(
  pageWords: MushafPageWordItem[],
  prevState: RecitationAlignmentState,
  rawSpokenTokens: string[],
  preferredAyahKey?: string
): RecitationAlignmentState {
  const newSpokenTokens = stripLeadingOpeningFormulas(
    rawSpokenTokens,
    pageWords,
    prevState.cursorIndex
  );
  if (pageWords.length === 0 || newSpokenTokens.length === 0) {
    return prevState;
  }

  let cursor = prevState.cursorIndex;
  const recited = new Set(prevState.recitedWordKeys);
  const revealedAyahs = new Set(prevState.lastRevealedAyahKeys);
  let currentKey = prevState.currentWordKey;
  let completedPage: number | null = null;

  const markWordIndexRecited = (idx: number) => {
    if (idx < 0 || idx >= pageWords.length) return;
    const w = pageWords[idx];
    // Ensure any earlier words of the same ayah on this page are also marked recited (for a continuous blue ink trail)
    for (let k = idx - 1; k >= 0; k--) {
      if (pageWords[k].ayahKey !== w.ayahKey) break;
      recited.add(pageWords[k].tokenKey);
    }
    recited.add(w.tokenKey);
    revealedAyahs.add(w.ayahKey);
    currentKey = w.tokenKey;
    if (idx > cursor) {
      cursor = idx;
    }
    if (idx === pageWords.length - 1) {
      completedPage = w.pageNumber;
    }
  };

  // Helper: find best contiguous multi-token phrase match anywhere on the page
  const findPhraseOnPage = (
    tokens: string[],
    preferredStartIdx: number,
    targetAyahKey?: string
  ): {
    startIdx: number;
    endIdx: number;
    avgScore: number;
    consumedTokens: number;
  } | null => {
    if (tokens.length === 0) return null;
    let best: {
      startIdx: number;
      endIdx: number;
      avgScore: number;
      totalScore: number;
      consumedTokens: number;
    } | null = null;

    for (let i = 0; i < pageWords.length; i++) {
      if (targetAyahKey && pageWords[i].ayahKey !== targetAyahKey) continue;

      let wIdx = i;
      let tIdx = 0;
      let totalScore = 0;
      let matchedCount = 0;

      while (wIdx < pageWords.length && tIdx < tokens.length) {
        const s1 = scoreSpokenTokenAgainstMushafWord(
          tokens[tIdx],
          pageWords[wIdx]
        );

        // Check if 2 spoken tokens merge into 1 Mushaf word (e.g. "يا" + "ايها" -> "يأيها")
        let sMerged = 0;
        if (tIdx + 1 < tokens.length) {
          sMerged = scoreSpokenTokenAgainstMushafWord(
            `${tokens[tIdx]}${tokens[tIdx + 1]}`,
            pageWords[wIdx]
          );
        }

        if (sMerged >= 2.8 && sMerged > s1) {
          totalScore += sMerged * 1.5;
          matchedCount += 2;
          wIdx++;
          tIdx += 2;
        } else if (s1 >= 1.8) {
          totalScore += s1;
          matchedCount++;
          wIdx++;
          tIdx++;
        } else {
          break;
        }
      }

      if (
        matchedCount >= Math.min(tokens.length, 2) ||
        (tokens.length === 1 && matchedCount === 1)
      ) {
        const isAyahStart = pageWords[i].wordPosition === 1;
        const proximityBonus =
          preferredStartIdx >= 0 &&
          i >= preferredStartIdx &&
          i <= preferredStartIdx + 12
            ? 0.65
            : isAyahStart
              ? 0.45
              : i === 0
                ? 0.35
                : 0;
        const adjScore = totalScore + proximityBonus;
        if (!best || adjScore > best.totalScore) {
          best = {
            startIdx: i,
            endIdx: wIdx - 1,
            avgScore: totalScore / matchedCount,
            totalScore: adjScore,
            consumedTokens: tIdx,
          };
        }
      }
    }

    return best;
  };

  let tIdx = 0;

  // If cursor is not locked yet (-1), try locking onto the page
  if (cursor < 0) {
    if (preferredAyahKey) {
      const phrase = findPhraseOnPage(newSpokenTokens, -1, preferredAyahKey);
      if (phrase && phrase.avgScore >= 1.9) {
        for (let idx = phrase.startIdx; idx <= phrase.endIdx; idx++) {
          markWordIndexRecited(idx);
        }
        tIdx = phrase.consumedTokens;
      } else {
        const firstAyahWordIdx = pageWords.findIndex(
          (w) => w.ayahKey === preferredAyahKey
        );
        if (firstAyahWordIdx >= 0) {
          markWordIndexRecited(firstAyahWordIdx);
          tIdx = 1;
        }
      }
    } else {
      const firstWordScore = scoreSpokenTokenAgainstMushafWord(
        newSpokenTokens[0],
        pageWords[0]
      );
      if (firstWordScore >= 2.2) {
        markWordIndexRecited(0);
        tIdx = 1;
      } else if (newSpokenTokens.length >= 2) {
        const phrase = findPhraseOnPage(newSpokenTokens.slice(0, 4), 0);
        if (phrase && phrase.avgScore >= 2.2) {
          for (let idx = phrase.startIdx; idx <= phrase.endIdx; idx++) {
            markWordIndexRecited(idx);
          }
          tIdx = phrase.consumedTokens;
        }
      } else {
        // Single spoken token when cursor is -1: look for a strong match near the top of the page or start of an ayah
        for (let i = 0; i < pageWords.length; i++) {
          const s = scoreSpokenTokenAgainstMushafWord(
            newSpokenTokens[0],
            pageWords[i]
          );
          const isAyahStart = pageWords[i].wordPosition === 1;
          if (s >= 3.0 && (i <= 10 || isAyahStart)) {
            markWordIndexRecited(i);
            tIdx = 1;
            break;
          }
        }
      }
    }
  }

  // Step through remaining spoken tokens using forward lookahead from `cursor`
  while (tIdx < newSpokenTokens.length) {
    const token = newSpokenTokens[tIdx];
    const nextToken =
      tIdx + 1 < newSpokenTokens.length ? newSpokenTokens[tIdx + 1] : null;

    if (cursor < 0) {
      tIdx++;
      continue;
    }

    // 0. Check if `token` is a repetition of the word at `cursor` (e.g. ASR re-emitted the current word)
    const repeatScore = scoreSpokenTokenAgainstMushafWord(
      token,
      pageWords[cursor]
    );
    const nextWordScore =
      cursor + 1 < pageWords.length
        ? scoreSpokenTokenAgainstMushafWord(token, pageWords[cursor + 1])
        : 0;

    // 1. Check if 2 consecutive spoken tokens merge into `cursor + 1` (e.g. "يا" + "ايها" -> "يأيها")
    if (nextToken && cursor + 1 < pageWords.length) {
      const mergedScore = scoreSpokenTokenAgainstMushafWord(
        `${token}${nextToken}`,
        pageWords[cursor + 1]
      );
      if (mergedScore >= 2.8 && mergedScore >= nextWordScore) {
        markWordIndexRecited(cursor + 1);
        tIdx += 2;
        continue;
      }
    }

    // 2. Direct match on immediate next word (`cursor + 1`)
    if (nextWordScore >= 1.8) {
      markWordIndexRecited(cursor + 1);
      tIdx++;
      continue;
    }

    // 3. Check if 1 spoken token spans two short Mushaf words (`cursor + 1` and `cursor + 2`, e.g. "ماله" -> "ما له")
    if (cursor + 2 < pageWords.length) {
      const combinedMushafWord: MushafPageWordItem = {
        ...pageWords[cursor + 2],
        norm: `${pageWords[cursor + 1].norm}${pageWords[cursor + 2].norm}`,
        skeleton: `${pageWords[cursor + 1].skeleton}${pageWords[cursor + 2].skeleton}`,
        phonetic: `${pageWords[cursor + 1].phonetic}${pageWords[cursor + 2].phonetic}`,
      };
      const spanTwoScore = scoreSpokenTokenAgainstMushafWord(
        token,
        combinedMushafWord
      );
      if (spanTwoScore >= 2.8) {
        markWordIndexRecited(cursor + 1);
        markWordIndexRecited(cursor + 2);
        tIdx++;
        continue;
      }
    }

    // 4. Lookahead up to +4 words in case ASR skipped a short particle/preposition in fast recitation
    let matchedLookahead = false;
    const maxLookahead = Math.min(pageWords.length - 1, cursor + 4);
    for (let lookIdx = cursor + 2; lookIdx <= maxLookahead; lookIdx++) {
      const lookScore = scoreSpokenTokenAgainstMushafWord(
        token,
        pageWords[lookIdx]
      );
      const confirmNext =
        nextToken && lookIdx + 1 < pageWords.length
          ? scoreSpokenTokenAgainstMushafWord(nextToken, pageWords[lookIdx + 1])
          : 0;

      if (lookScore >= 2.8 || (lookScore >= 2.0 && confirmNext >= 2.0)) {
        for (let fillIdx = cursor + 1; fillIdx <= lookIdx; fillIdx++) {
          markWordIndexRecited(fillIdx);
        }
        matchedLookahead = true;
        tIdx++;
        break;
      }
    }
    if (matchedLookahead) continue;

    // 5. If it's just a repeat of the current word at `cursor`, consume and continue
    if (repeatScore >= 2.2) {
      tIdx++;
      continue;
    }

    // 6. If the user jumped to another verse on the page and spoke >= 2 consecutive words there
    if (nextToken) {
      const remainingSlice = newSpokenTokens.slice(tIdx, tIdx + 4);
      const jumpedPhrase = findPhraseOnPage(remainingSlice, cursor);
      if (
        jumpedPhrase &&
        jumpedPhrase.endIdx > jumpedPhrase.startIdx &&
        jumpedPhrase.avgScore >= 2.7
      ) {
        for (
          let idx = jumpedPhrase.startIdx;
          idx <= jumpedPhrase.endIdx;
          idx++
        ) {
          markWordIndexRecited(idx);
        }
        tIdx += jumpedPhrase.consumedTokens;
        continue;
      }
    }

    tIdx++;
  }

  return {
    cursorIndex: cursor,
    recitedWordKeys: recited,
    currentWordKey: currentKey,
    lastRevealedAyahKeys: revealedAyahs,
    completedPageNumber: completedPage,
  };
}

/* ============================================================================
 * 604-Page Cross-Page Recitation Locator
 * Detects when the user recites an ayah on a different Mushaf page and returns
 * the target page, ayah, and matched tokens for instant automatic page jump.
 * ============================================================================ */

interface IndexedRecitationAyah {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  ayahKey: string;
  normTokens: string[];
  skeletonTokens: string[];
  phoneticTokens: string[];
}

export interface CrossPageRecitationMatch {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  ayahKey: string;
  matchedWordCount: number;
  lastMatchedWordPosition: number;
  avgScore: number;
  matchedSpokenTokens: string[];
}

const RECITATION_AYAH_INDEX: IndexedRecitationAyah[] = (() => {
  const list: IndexedRecitationAyah[] = [];
  const seen = new Set<string>();

  for (const page of ALL_PAGES) {
    for (const ay of page.a) {
      const ayahKey = `${ay.s}:${ay.n}`;
      if (seen.has(ayahKey)) continue;
      seen.add(ayahKey);

      const rawFull = (ay.q ?? '').trim() || cleanUthmanicText(ay.t.replace(/\s*\.\.\.\s*$/, '').trim());
      const norm = normalizeArabicSearch(cleanUthmanicText(rawFull));
      if (!norm) continue;

      const normTokens = norm.split(/\s+/).filter(Boolean);
      if (normTokens.length === 0) continue;

      const skeletonTokens = normTokens.map((t) => toArabicSkeleton(t));
      const phoneticTokens = normTokens.map((t) => toArabicRecitationPhonetic(t));

      list.push({
        pageNumber: page.p,
        surahId: ay.s,
        ayahNumber: ay.n,
        ayahKey,
        normTokens,
        skeletonTokens,
        phoneticTokens,
      });
    }
  }
  return list;
})();

/**
 * Searches all 6,236 ayahs across 604 pages for a confident multi-word recitation match
 * when the user speaks an ayah that is on a different page than the currently displayed page(s).
 */
export function findCrossPageRecitationMatch(
  rawSpokenTokens: string[],
  currentVisiblePageNumbers: number[]
): CrossPageRecitationMatch | null {
  const cleanTokens = stripLeadingOpeningFormulas(rawSpokenTokens);
  if (cleanTokens.length < 2) {
    return null;
  }

  // Evaluate using the latest 2 to 6 spoken words so recent speech drives the match
  const windowTokens = cleanTokens.slice(-6);
  const preparedSpoken = windowTokens
    .map((raw) => {
      const norm = normalizeArabicSearch(cleanUthmanicText(raw));
      return {
        raw,
        norm,
        skel: toArabicSkeleton(norm),
        phon: toArabicRecitationPhonetic(norm),
      };
    })
    .filter((item) => item.norm.length > 0);

  if (preparedSpoken.length < 2) {
    return null;
  }

  let bestOtherPage: {
    entry: IndexedRecitationAyah;
    startWordIdx: number;
    endWordIdx: number;
    matchedWords: number;
    avgScore: number;
    rankingScore: number;
    matchedSpokenSlice: string[];
  } | null = null;

  let bestVisiblePageRankingScore = 0;

  for (const entry of RECITATION_AYAH_INDEX) {
    const isVisible = currentVisiblePageNumbers.includes(entry.pageNumber);
    const wordCount = entry.normTokens.length;

    // Try matching starting from the beginning of `preparedSpoken` or from its trailing 3 tokens
    const tokenStartOffsets =
      preparedSpoken.length > 3 ? [0, preparedSpoken.length - 3] : [0];

    for (const tStart of tokenStartOffsets) {
      const activeSpoken = preparedSpoken.slice(tStart);
      if (activeSpoken.length < 2) continue;

      for (let wStart = 0; wStart < wordCount; wStart++) {
        // Quick first-word filter for speed across 6,236 ayahs
        const firstScore = scoreNormalizedTokenAgainstTarget(
          activeSpoken[0].norm,
          activeSpoken[0].skel,
          activeSpoken[0].phon,
          entry.normTokens[wStart],
          entry.skeletonTokens[wStart],
          entry.phoneticTokens[wStart]
        );
        if (firstScore < 2.2) continue;

        let wIdx = wStart + 1;
        let tIdx = 1;
        let totalScore = firstScore;
        let matchedWords = 1;

        while (wIdx < wordCount && tIdx < activeSpoken.length) {
          const sp = activeSpoken[tIdx];
          const s1 = scoreNormalizedTokenAgainstTarget(
            sp.norm,
            sp.skel,
            sp.phon,
            entry.normTokens[wIdx],
            entry.skeletonTokens[wIdx],
            entry.phoneticTokens[wIdx]
          );

          if (s1 >= 2.0) {
            totalScore += s1;
            matchedWords++;
            wIdx++;
            tIdx++;
          } else {
            break;
          }
        }

        if (matchedWords < 2) continue;

        const avgScore = totalScore / matchedWords;
        const coverageRatio = matchedWords / activeSpoken.length;
        const ayahStartBonus = wStart === 0 ? 1.15 : wStart <= 2 ? 0.35 : 0;
        const rankingScore =
          totalScore +
          matchedWords * 1.4 +
          coverageRatio * 1.2 +
          ayahStartBonus;

        if (isVisible) {
          if (rankingScore > bestVisiblePageRankingScore) {
            bestVisiblePageRankingScore = rankingScore;
          }
        } else {
          if (!bestOtherPage || rankingScore > bestOtherPage.rankingScore) {
            bestOtherPage = {
              entry,
              startWordIdx: wStart,
              endWordIdx: wIdx - 1,
              matchedWords,
              avgScore,
              rankingScore,
              matchedSpokenSlice: activeSpoken
                .slice(0, tIdx)
                .map((x) => x.raw),
            };
          }
        }
      }
    }
  }

  if (!bestOtherPage) return null;

  // Require strong confidence and ensure the other-page match clearly beats any accidental match on the current page
  const requiredAvg =
    bestOtherPage.matchedWords >= 3
      ? 2.55
      : bestOtherPage.startWordIdx === 0
        ? 3.1
        : 3.45;

  if (
    bestOtherPage.avgScore < requiredAvg ||
    bestOtherPage.rankingScore <= bestVisiblePageRankingScore + 1.2
  ) {
    return null;
  }

  return {
    pageNumber: bestOtherPage.entry.pageNumber,
    surahId: bestOtherPage.entry.surahId,
    ayahNumber: bestOtherPage.entry.ayahNumber,
    ayahKey: bestOtherPage.entry.ayahKey,
    matchedWordCount: bestOtherPage.matchedWords,
    lastMatchedWordPosition: bestOtherPage.endWordIdx + 1,
    avgScore: bestOtherPage.avgScore,
    matchedSpokenTokens: bestOtherPage.matchedSpokenSlice,
  };
}

/* ============================================================================
 * Browser Web Speech API (`ar-SA`) Type Definitions & Detection
 * ============================================================================ */

interface WebSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface WebSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: WebSpeechRecognitionAlternative;
}

interface WebSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: WebSpeechRecognitionResult;
}

export interface WebSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: WebSpeechRecognitionResultList;
}

export interface WebSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface WebSpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: WebSpeechRecognitionEvent) => void) | null;
  onerror: ((event: WebSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type WebSpeechRecognitionConstructor = new () => WebSpeechRecognitionInstance;

export function getWebSpeechRecognitionConstructor(): WebSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: WebSpeechRecognitionConstructor;
    webkitSpeechRecognition?: WebSpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isWebSpeechRecognitionSupported(): boolean {
  return getWebSpeechRecognitionConstructor() !== null;
}
