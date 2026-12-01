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

export interface MushafPageVerseSpan {
  verseIndex: number;
  ayahKey: string;
  surahId: number;
  ayahNumber: number;
  startWordIdx: number;
  endWordIdx: number;
}

/**
 * Groups ordered page words into contiguous verse spans so voice tracking
 * can lock strictly onto the active verse (`activeVerseIndex`) and advance
 * sequentially to the next verse only when the current verse finishes.
 */
export function buildPageVerseSpans(
  pageWords: MushafPageWordItem[]
): MushafPageVerseSpan[] {
  const spans: MushafPageVerseSpan[] = [];
  for (let i = 0; i < pageWords.length; i++) {
    const w = pageWords[i];
    const last = spans[spans.length - 1];
    if (!last || last.ayahKey !== w.ayahKey) {
      spans.push({
        verseIndex: spans.length,
        ayahKey: w.ayahKey,
        surahId: w.surahId,
        ayahNumber: w.ayahNumber,
        startWordIdx: i,
        endWordIdx: i,
      });
    } else {
      last.endWordIdx = i;
    }
  }
  return spans;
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
  cursorIndex: number; // Current word index in pageWords (-1 if not locked yet)
  activeVerseIndex: number; // Index into buildPageVerseSpans(pageWords) (-1 if not locked yet)
  activeAyahKey: string | null; // "${surahId}:${ayahNumber}" of currently tracked verse
  recitedWordKeys: Set<string>;
  currentWordKey: string | null;
  newlyMatchedWordKeys: string[]; // Ordered word token keys newly matched in this step for smooth word-by-word Liquid Glass gliding
  lastRevealedAyahKeys: Set<string>;
  completedPageNumber: number | null;
  lastMatchConfidence: number; // Confidence of the latest word advancement (0..4)
  unconsumedTokens: string[]; // Trailing spoken tokens left over after finishing the last word on the page
  wasRefined?: boolean; // True when early verse disambiguation switched away from a mis-locked initial verse
}

export function createEmptyRecitationAlignmentState(): RecitationAlignmentState {
  return {
    cursorIndex: -1,
    activeVerseIndex: -1,
    activeAyahKey: null,
    recitedWordKeys: new Set(),
    currentWordKey: null,
    newlyMatchedWordKeys: [],
    lastRevealedAyahKeys: new Set(),
    completedPageNumber: null,
    lastMatchConfidence: 0,
    unconsumedTokens: [],
    wasRefined: false,
  };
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
 * Advances the recitation alignment state given a sequence of spoken Arabic tokens.
 *
 * Behavior:
 * 1. Starts from the very first word spoken (`cursorIndex < 0`). As the phrase becomes clear,
 *    locks onto that active verse (`activeVerseIndex` / `activeAyahKey`).
 * 2. Once locked onto an active verse, strictly restricts word matching and lookahead
 *    to the words inside `activeVerseIndex` (preventing erratic jumps to other verses).
 * 3. When the last word of `activeVerseIndex` is recited, automatically advances
 *    `activeVerseIndex` to the next sequential verse (`activeVerseIndex + 1`) and continues
 *    word-by-word until the end of the page or until the microphone is turned off.
 * 4. If the active verse continues onto `nextPageWords`, detects boundary completion or
 *    cross-page continuation and preserves trailing spoken tokens in `unconsumedTokens`.
 */
export function advanceRecitationAlignment(
  pageWords: MushafPageWordItem[],
  prevState: RecitationAlignmentState,
  rawSpokenTokens: string[],
  preferredAyahKey?: string,
  nextPageWords?: MushafPageWordItem[]
): RecitationAlignmentState {
  const newSpokenTokens = stripLeadingOpeningFormulas(
    rawSpokenTokens,
    pageWords,
    prevState.cursorIndex
  );
  if (pageWords.length === 0 || newSpokenTokens.length === 0) {
    return prevState;
  }

  const verseSpans = buildPageVerseSpans(pageWords);
  if (verseSpans.length === 0) {
    return prevState;
  }

  const findVerseIndexForWordIndex = (wordIdx: number): number => {
    for (let v = 0; v < verseSpans.length; v++) {
      if (
        wordIdx >= verseSpans[v].startWordIdx &&
        wordIdx <= verseSpans[v].endWordIdx
      ) {
        return v;
      }
    }
    return -1;
  };

  let cursor = prevState.cursorIndex;
  let activeVerseIdx =
    prevState.activeVerseIndex >= 0
      ? prevState.activeVerseIndex
      : cursor >= 0
        ? findVerseIndexForWordIndex(cursor)
        : -1;
  const recited = new Set(prevState.recitedWordKeys);
  const revealedAyahs = new Set(prevState.lastRevealedAyahKeys);
  const newlyMatchedWordKeys: string[] = [];
  let currentKey = prevState.currentWordKey;
  let completedPage: number | null = null;
  let latestConfidence = prevState.lastMatchConfidence;
  let wasRefined = false;

  const pushNewlyMatchedKey = (tokenKey: string) => {
    if (!newlyMatchedWordKeys.includes(tokenKey)) {
      newlyMatchedWordKeys.push(tokenKey);
    }
  };

  const markWordIndexRecited = (idx: number, confidence = 3.2) => {
    if (idx < 0 || idx >= pageWords.length) return;
    const w = pageWords[idx];
    const vIdx = findVerseIndexForWordIndex(idx);

    // Fill earlier words of the same active verse so the recited trail and word-by-word glide are continuous
    if (vIdx >= 0) {
      const span = verseSpans[vIdx];
      for (let k = span.startWordIdx; k < idx; k++) {
        const earlierKey = pageWords[k].tokenKey;
        if (!recited.has(earlierKey)) {
          recited.add(earlierKey);
          pushNewlyMatchedKey(earlierKey);
        }
      }
      activeVerseIdx = vIdx;
    }

    if (!recited.has(w.tokenKey) || currentKey !== w.tokenKey) {
      pushNewlyMatchedKey(w.tokenKey);
    }
    recited.add(w.tokenKey);
    revealedAyahs.add(w.ayahKey);
    currentKey = w.tokenKey;
    latestConfidence = confidence;

    if (idx > cursor) {
      cursor = idx;
    }

    // If we just reached the final word of the active verse, unlock the immediate next verse for sequential continuation
    if (vIdx >= 0 && idx === verseSpans[vIdx].endWordIdx) {
      if (vIdx + 1 < verseSpans.length) {
        activeVerseIdx = vIdx + 1;
      }
    }

    if (idx === pageWords.length - 1) {
      completedPage = w.pageNumber;
    }
  };

  // Helper: find best contiguous phrase match within allowed verse spans
  const findPhraseInVerses = (
    tokens: string[],
    allowedVerseIndices?: number[]
  ): {
    verseIndex: number;
    startIdx: number;
    endIdx: number;
    avgScore: number;
    consumedTokens: number;
  } | null => {
    if (tokens.length === 0) return null;
    let best: {
      verseIndex: number;
      startIdx: number;
      endIdx: number;
      avgScore: number;
      totalScore: number;
      consumedTokens: number;
    } | null = null;

    const candidateVerses = allowedVerseIndices
      ? allowedVerseIndices
          .map((idx) => verseSpans[idx])
          .filter((s): s is MushafPageVerseSpan => Boolean(s))
      : verseSpans;

    for (const span of candidateVerses) {
      for (let i = span.startWordIdx; i <= span.endWordIdx; i++) {
        let wIdx = i;
        let tIdx = 0;
        let totalScore = 0;
        let matchedCount = 0;

        // Allow phrase to continue into the immediate next verse if it finishes the current verse
        const maxWordBound =
          span.verseIndex + 1 < verseSpans.length
            ? verseSpans[span.verseIndex + 1].endWordIdx
            : span.endWordIdx;

        while (wIdx <= maxWordBound && tIdx < tokens.length) {
          const s1 = scoreSpokenTokenAgainstMushafWord(
            tokens[tIdx],
            pageWords[wIdx]
          );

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
          } else if (s1 >= 1.95) {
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
          const isVerseStart = i === span.startWordIdx;
          const isPageStart = i === 0;
          const bonus = (isVerseStart ? 0.55 : 0) + (isPageStart ? 0.35 : 0);
          const adjScore = totalScore + bonus;
          if (!best || adjScore > best.totalScore) {
            best = {
              verseIndex: findVerseIndexForWordIndex(wIdx - 1),
              startIdx: i,
              endIdx: wIdx - 1,
              avgScore: totalScore / matchedCount,
              totalScore: adjScore,
              consumedTokens: tIdx,
            };
          }
        }
      }
    }

    return best;
  };

  let tIdx = 0;

  // STEP 1: Initial verse detection from the first word(s) spoken (`cursor < 0`)
  if (cursor < 0) {
    if (preferredAyahKey) {
      const targetVIdx = verseSpans.findIndex(
        (v) => v.ayahKey === preferredAyahKey
      );
      const allowed = targetVIdx >= 0 ? [targetVIdx] : undefined;
      const phrase = findPhraseInVerses(newSpokenTokens, allowed);
      if (phrase && phrase.avgScore >= 1.95) {
        for (let idx = phrase.startIdx; idx <= phrase.endIdx; idx++) {
          markWordIndexRecited(idx, phrase.avgScore);
        }
        tIdx = phrase.consumedTokens;
      } else if (targetVIdx >= 0) {
        // Scan tokens against the opening words of the preferred continuing verse
        const span = verseSpans[targetVIdx];
        const maxTry = Math.min(span.endWordIdx, span.startWordIdx + 2);
        let matched = false;
        for (
          let tokIdx = 0;
          tokIdx < newSpokenTokens.length && !matched;
          tokIdx++
        ) {
          for (let k = span.startWordIdx; k <= maxTry; k++) {
            const s = scoreSpokenTokenAgainstMushafWord(
              newSpokenTokens[tokIdx],
              pageWords[k]
            );
            if (s >= 1.95) {
              for (let idx = span.startWordIdx; idx <= k; idx++) {
                markWordIndexRecited(idx, s);
              }
              tIdx = tokIdx + 1;
              matched = true;
              break;
            }
          }
        }
      }
    } else if (activeVerseIdx >= 0 && activeVerseIdx < verseSpans.length) {
      // Pre-locked verse continuation from previous page (e.g., verse split across page boundary)
      const allowed =
        activeVerseIdx + 1 < verseSpans.length
          ? [activeVerseIdx, activeVerseIdx + 1]
          : [activeVerseIdx];
      let matchedPhrase = false;
      const maxOffset = Math.min(newSpokenTokens.length - 1, 2);
      for (let offset = 0; offset <= maxOffset; offset++) {
        const slice = newSpokenTokens.slice(offset, offset + 5);
        const phrase = findPhraseInVerses(slice, allowed);
        if (phrase && phrase.avgScore >= 1.95) {
          for (let idx = phrase.startIdx; idx <= phrase.endIdx; idx++) {
            markWordIndexRecited(idx, phrase.avgScore);
          }
          tIdx = offset + phrase.consumedTokens;
          matchedPhrase = true;
          break;
        }
      }
      if (!matchedPhrase) {
        const span = verseSpans[activeVerseIdx];
        const maxTry = Math.min(span.endWordIdx, span.startWordIdx + 2);
        let matchedSingle = false;
        for (
          let tokIdx = 0;
          tokIdx < newSpokenTokens.length && !matchedSingle;
          tokIdx++
        ) {
          for (let k = span.startWordIdx; k <= maxTry; k++) {
            const s = scoreSpokenTokenAgainstMushafWord(
              newSpokenTokens[tokIdx],
              pageWords[k]
            );
            if (s >= 1.95) {
              for (let idx = span.startWordIdx; idx <= k; idx++) {
                markWordIndexRecited(idx, s);
              }
              tIdx = tokIdx + 1;
              matchedSingle = true;
              break;
            }
          }
        }
      }
    } else if (newSpokenTokens.length >= 2) {
      // As 2+ words are spoken in the opening segment, identify the exact verse with high precision
      const phrase = findPhraseInVerses(newSpokenTokens.slice(0, 5));
      if (phrase && phrase.avgScore >= 2.25) {
        for (let idx = phrase.startIdx; idx <= phrase.endIdx; idx++) {
          markWordIndexRecited(idx, phrase.avgScore);
        }
        tIdx = phrase.consumedTokens;
      }
    }

    // If still unlocked (e.g., user just uttered the very first word), match against verse openings or first words
    if (cursor < 0 && newSpokenTokens.length >= 1) {
      const maxTokTry = Math.min(newSpokenTokens.length - 1, 1);
      for (let tokIdx = 0; tokIdx <= maxTokTry; tokIdx++) {
        let bestInitialWordIdx = -1;
        let bestInitialScore = 0;

        for (let i = 0; i < pageWords.length; i++) {
          const s = scoreSpokenTokenAgainstMushafWord(
            newSpokenTokens[tokIdx],
            pageWords[i]
          );
          if (s < 2.3) continue;
          const isVerseStart = pageWords[i].wordPosition === 1;
          const weighted = s + (i === 0 ? 0.65 : isVerseStart ? 0.45 : 0);
          if (weighted > bestInitialScore) {
            bestInitialScore = weighted;
            bestInitialWordIdx = i;
          }
        }

        if (bestInitialWordIdx >= 0 && bestInitialScore >= 2.75) {
          markWordIndexRecited(bestInitialWordIdx, bestInitialScore);
          tIdx = tokIdx + 1;
          break;
        }
      }
    }

    // If still unlocked on the current page and the final verse of this page continues onto nextPageWords,
    // check if the user started reciting directly from the continuing portion on the next page
    if (
      cursor < 0 &&
      nextPageWords &&
      nextPageWords.length > 0 &&
      newSpokenTokens.length >= 2
    ) {
      const lastPageWord = pageWords[pageWords.length - 1];
      if (nextPageWords[0].ayahKey === lastPageWord.ayahKey) {
        const nextCont = matchNextPageContinuation(
          nextPageWords,
          newSpokenTokens,
          lastPageWord.ayahKey
        );
        if (nextCont && nextCont.isSameContinuingVerse) {
          return {
            ...prevState,
            activeVerseIndex: verseSpans.length - 1,
            activeAyahKey: lastPageWord.ayahKey,
            completedPageNumber: lastPageWord.pageNumber,
            unconsumedTokens: nextCont.matchedTokens,
          };
        }
      }
    }
  } else if (recited.size <= 2 && newSpokenTokens.length >= 2) {
    // Early verse refinement: if the 1st word locked onto a verse that started identically (mutasyabihat),
    // and the 2nd/3rd words clarify it's actually another verse on the page, refine seamlessly
    const currentSpan =
      activeVerseIdx >= 0 ? verseSpans[activeVerseIdx] : undefined;
    const currentNextScore =
      cursor + 1 < pageWords.length
        ? scoreSpokenTokenAgainstMushafWord(
            newSpokenTokens[newSpokenTokens.length - 1],
            pageWords[cursor + 1]
          )
        : 0;
    if (currentNextScore < 1.8) {
      const refinedPhrase = findPhraseInVerses(newSpokenTokens.slice(0, 4));
      if (
        refinedPhrase &&
        refinedPhrase.avgScore >= 3.0 &&
        (!currentSpan || refinedPhrase.verseIndex !== currentSpan.verseIndex)
      ) {
        recited.clear();
        revealedAyahs.clear();
        newlyMatchedWordKeys.length = 0;
        cursor = -1;
        wasRefined = true;
        for (
          let idx = refinedPhrase.startIdx;
          idx <= refinedPhrase.endIdx;
          idx++
        ) {
          markWordIndexRecited(idx, refinedPhrase.avgScore);
        }
        tIdx = refinedPhrase.consumedTokens;
      }
    }
  }

  // STEP 2: Strict Active-Verse-Scoped Word-by-Word Tracking
  while (tIdx < newSpokenTokens.length) {
    // If we just completed the final word of the page, stop consuming here so trailing tokens carry over cleanly to the next page!
    if (completedPage !== null || cursor >= pageWords.length - 1) {
      break;
    }

    const token = newSpokenTokens[tIdx];
    const nextToken =
      tIdx + 1 < newSpokenTokens.length ? newSpokenTokens[tIdx + 1] : null;

    if (cursor < 0 || activeVerseIdx < 0 || activeVerseIdx >= verseSpans.length) {
      tIdx++;
      continue;
    }

    // Determine the upper word boundary of the currently active verse
    // (if `cursor` already finished the previous verse, `activeVerseIdx` already points to the next verse!)
    const activeSpan = verseSpans[activeVerseIdx];
    const verseMaxWordIdx = activeSpan.endWordIdx;

    // 0. Check if `token` is a repetition of the word at `cursor`
    const repeatScore = scoreSpokenTokenAgainstMushafWord(
      token,
      pageWords[cursor]
    );
    const nextWordScore =
      cursor + 1 <= verseMaxWordIdx
        ? scoreSpokenTokenAgainstMushafWord(token, pageWords[cursor + 1])
        : 0;

    // 1. Check if 2 consecutive spoken tokens merge into `cursor + 1` within the active verse
    if (nextToken && cursor + 1 <= verseMaxWordIdx) {
      const mergedScore = scoreSpokenTokenAgainstMushafWord(
        `${token}${nextToken}`,
        pageWords[cursor + 1]
      );
      if (mergedScore >= 2.8 && mergedScore >= nextWordScore) {
        markWordIndexRecited(cursor + 1, mergedScore);
        tIdx += 2;
        continue;
      }
    }

    // 2. Direct match on immediate next word (`cursor + 1`) inside the active verse
    if (nextWordScore >= 1.9) {
      markWordIndexRecited(cursor + 1, nextWordScore);
      tIdx++;
      continue;
    }

    // 3. Check if 1 spoken token spans two short Mushaf words (`cursor + 1` and `cursor + 2`) inside the active verse
    if (cursor + 2 <= verseMaxWordIdx) {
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
      if (spanTwoScore >= 2.85) {
        markWordIndexRecited(cursor + 1, spanTwoScore);
        markWordIndexRecited(cursor + 2, spanTwoScore);
        tIdx++;
        continue;
      }
    }

    // 4. Local lookahead window strictly bounded within the active verse (up to +3 words, never jumping out of the active verse)
    let matchedLookahead = false;
    const maxLookahead = Math.min(verseMaxWordIdx, cursor + 3);
    for (let lookIdx = cursor + 2; lookIdx <= maxLookahead; lookIdx++) {
      const lookScore = scoreSpokenTokenAgainstMushafWord(
        token,
        pageWords[lookIdx]
      );
      const confirmNext =
        nextToken && lookIdx + 1 <= verseMaxWordIdx
          ? scoreSpokenTokenAgainstMushafWord(nextToken, pageWords[lookIdx + 1])
          : 0;

      if (lookScore >= 3.1 || (lookScore >= 2.2 && confirmNext >= 2.2)) {
        for (let fillIdx = cursor + 1; fillIdx <= lookIdx; fillIdx++) {
          markWordIndexRecited(fillIdx, lookScore);
        }
        matchedLookahead = true;
        tIdx++;
        break;
      }
    }
    if (matchedLookahead) continue;

    // 5. If user is near the very end of the active verse (only 1 short word left in the verse) and spoke the first word of the NEXT verse on this page
    if (
      cursor === activeSpan.endWordIdx - 1 &&
      activeVerseIdx + 1 < verseSpans.length
    ) {
      const nextVerseFirstIdx = verseSpans[activeVerseIdx + 1].startWordIdx;
      const nextVerseFirstScore = scoreSpokenTokenAgainstMushafWord(
        token,
        pageWords[nextVerseFirstIdx]
      );
      const confirmSecond =
        nextToken &&
        nextVerseFirstIdx + 1 <= verseSpans[activeVerseIdx + 1].endWordIdx
          ? scoreSpokenTokenAgainstMushafWord(
              nextToken,
              pageWords[nextVerseFirstIdx + 1]
            )
          : 0;
      if (
        nextVerseFirstScore >= 3.4 ||
        (nextVerseFirstScore >= 2.4 && confirmSecond >= 2.4)
      ) {
        // Complete the final word of the current verse and advance into the first word of the next verse
        markWordIndexRecited(activeSpan.endWordIdx, 2.8);
        markWordIndexRecited(nextVerseFirstIdx, nextVerseFirstScore);
        tIdx++;
        continue;
      }
    }

    // 6. Cross-page verse continuation lookahead:
    // If the user is reciting the final verse on the current page and is near the page bottom (or the verse continues on the next page),
    // check if the remaining spoken tokens already match the continuing verse at the top of `nextPageWords`.
    if (
      nextPageWords &&
      nextPageWords.length > 0 &&
      activeVerseIdx === verseSpans.length - 1 &&
      cursor >= Math.max(activeSpan.startWordIdx, pageWords.length - 4)
    ) {
      const lastPageWord = pageWords[pageWords.length - 1];
      const nextCont = matchNextPageContinuation(
        nextPageWords,
        newSpokenTokens.slice(tIdx),
        lastPageWord.ayahKey
      );
      if (nextCont) {
        for (let fillIdx = cursor + 1; fillIdx < pageWords.length; fillIdx++) {
          markWordIndexRecited(fillIdx, 2.8);
        }
        completedPage = lastPageWord.pageNumber;
        break;
      }
    }

    // 7. Ignore repeated emission of the current word
    if (repeatScore >= 2.1) {
      tIdx++;
      continue;
    }

    tIdx++;
  }

  const unconsumedTokens =
    completedPage !== null && tIdx < newSpokenTokens.length
      ? newSpokenTokens.slice(tIdx)
      : [];

  const finalActiveAyahKey =
    activeVerseIdx >= 0 && activeVerseIdx < verseSpans.length
      ? verseSpans[activeVerseIdx].ayahKey
      : currentKey
        ? currentKey.split(':').slice(0, 2).join(':')
        : null;

  return {
    cursorIndex: cursor,
    activeVerseIndex: activeVerseIdx,
    activeAyahKey: finalActiveAyahKey,
    recitedWordKeys: recited,
    currentWordKey: currentKey,
    newlyMatchedWordKeys,
    lastRevealedAyahKeys: revealedAyahs,
    completedPageNumber: completedPage,
    lastMatchConfidence: latestConfidence,
    unconsumedTokens,
    wasRefined,
  };
}

/**
 * Checks whether trailing spoken tokens already continue onto the first words of the
 * immediately following Mushaf page (crucial when a verse splits across a page break
 * or when ASR elides the very last word at the bottom of the current page).
 */
export function matchNextPageContinuation(
  nextPageWords: MushafPageWordItem[],
  spokenTokens: string[],
  currentPageLastAyahKey: string | null
): { matchedTokens: string[]; isSameContinuingVerse: boolean } | null {
  if (nextPageWords.length === 0 || spokenTokens.length === 0) return null;

  const isSameContinuingVerse =
    currentPageLastAyahKey !== null &&
    nextPageWords[0].ayahKey === currentPageLastAyahKey;

  // Determine how far the first verse on the next page extends (for continuing verse lookahead)
  let firstVerseEndIdx = 0;
  while (
    firstVerseEndIdx + 1 < nextPageWords.length &&
    nextPageWords[firstVerseEndIdx + 1].ayahKey === nextPageWords[0].ayahKey
  ) {
    firstVerseEndIdx++;
  }

  const maxWordStart = isSameContinuingVerse
    ? Math.min(3, firstVerseEndIdx)
    : Math.min(1, nextPageWords.length - 1);

  // Inspect the last 1..5 spoken tokens for a match starting near the top of the next page
  const tail = spokenTokens.slice(-5);

  for (let tStart = 0; tStart < tail.length; tStart++) {
    for (let wStart = 0; wStart <= maxWordStart; wStart++) {
      let wIdx = wStart;
      let tIdx = tStart;
      let matchedCount = 0;
      let totalScore = 0;

      while (
        wIdx < Math.min(nextPageWords.length, wStart + 4) &&
        tIdx < tail.length
      ) {
        const s1 = scoreSpokenTokenAgainstMushafWord(
          tail[tIdx],
          nextPageWords[wIdx]
        );
        let sMerged = 0;
        if (tIdx + 1 < tail.length) {
          sMerged = scoreSpokenTokenAgainstMushafWord(
            `${tail[tIdx]}${tail[tIdx + 1]}`,
            nextPageWords[wIdx]
          );
        }

        if (sMerged >= 2.8 && sMerged > s1) {
          matchedCount += 2;
          totalScore += sMerged * 2;
          wIdx++;
          tIdx += 2;
        } else if (s1 >= 2.0) {
          matchedCount++;
          totalScore += s1;
          wIdx++;
          tIdx++;
        } else {
          break;
        }
      }

      if (matchedCount === 0) continue;
      const avgScore = totalScore / matchedCount;

      // If the EXACT same verse continues across the page break, 1 strong word at the start or 2 moderate words confirms the page turn.
      // If it's a new verse on the next page, require 2 words matching from the opening of the next page.
      if (
        (isSameContinuingVerse &&
          ((matchedCount >= 2 && avgScore >= 2.05) ||
            (wStart === 0 && matchedCount === 1 && avgScore >= 2.95) ||
            (wStart <= 1 && matchedCount === 1 && avgScore >= 3.3))) ||
        (!isSameContinuingVerse &&
          wStart === 0 &&
          matchedCount >= 2 &&
          avgScore >= 2.45)
      ) {
        return {
          matchedTokens: tail.slice(tStart),
          isSameContinuingVerse,
        };
      }
    }
  }

  return null;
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

      const rawFull =
        (ay.q ?? '').trim() ||
        cleanUthmanicText(ay.t.replace(/\s*\.\.\.\s*$/, '').trim());
      const norm = normalizeArabicSearch(cleanUthmanicText(rawFull));
      if (!norm) continue;

      const normTokens = norm.split(/\s+/).filter(Boolean);
      if (normTokens.length === 0) continue;

      const skeletonTokens = normTokens.map((t) => toArabicSkeleton(t));
      const phoneticTokens = normTokens.map((t) =>
        toArabicRecitationPhonetic(t)
      );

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

    const tokenStartOffsets =
      preparedSpoken.length > 3 ? [0, preparedSpoken.length - 3] : [0];

    for (const tStart of tokenStartOffsets) {
      const activeSpoken = preparedSpoken.slice(tStart);
      if (activeSpoken.length < 2) continue;

      for (let wStart = 0; wStart < wordCount; wStart++) {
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
