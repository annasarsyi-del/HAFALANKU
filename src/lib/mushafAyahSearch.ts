import {
  ALL_PAGES,
  ALL_SURAHS,
  normalizeArabicSearch,
  normalizeSearchText,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';

export interface AyahSearchMatch {
  key: string; // "${surahId}:${ayahNumber}"
  surahId: number;
  ayahNumber: number;
  pageNumber: number;
  juzNumber: number;
  arabicText: string;
  score: number;
  matchKind: 'reference' | 'arabic_exact' | 'arabic_similar';
  searchQuery?: string;
}

export interface AyahWordCandidate {
  wordPosition: number;
  textUthmani: string;
}

/**
 * Resolves the exact wordPosition(s) within an ayah that match the user's search query,
 * so ONLY the searched word(s) receive a background glow on the Mushaf page (not the whole ayah).
 */
export function resolveSearchedWordPositionsInAyah(
  ayahWords: AyahWordCandidate[],
  rawQuery: string
): Set<number> {
  const result = new Set<number>();
  if (ayahWords.length === 0) return result;

  const cleanedQuery = cleanUthmanicText(
    normalizeDigitsToAscii(rawQuery || '').replace(/[﴿﴾()[\]{}]/g, ' ')
  );
  const normQuery = normalizeArabicSearch(cleanedQuery);
  const hasArabicLetters = /[\u0621-\u064A\u0671-\u06D3]/.test(normQuery);

  // If the user searched by Surah:Ayah reference (no Arabic words typed), highlight only the first word of the ayah
  if (!hasArabicLetters) {
    result.add(ayahWords[0].wordPosition);
    return result;
  }

  const queryNormTokens = normQuery.split(/\s+/).filter(Boolean);
  const querySkelTokens = queryNormTokens.map((t) => toArabicSkeleton(t));
  if (queryNormTokens.length === 0) {
    result.add(ayahWords[0].wordPosition);
    return result;
  }

  const normalizedWords = ayahWords.map((w) => {
    const clean = cleanUthmanicText(w.textUthmani || '');
    const norm = normalizeArabicSearch(clean);
    const skel = toArabicSkeleton(norm);
    return {
      wordPosition: w.wordPosition,
      norm,
      skel,
    };
  });

  const scoreWordAgainstQueryToken = (
    wNorm: string,
    wSkel: string,
    qNorm: string,
    qSkel: string
  ): number => {
    if (!wNorm || !qNorm) return 0;
    if (wNorm === qNorm || (qSkel.length >= 2 && wSkel === qSkel)) {
      return 3;
    }
    if (
      (wSkel === 'يايها' && (qNorm === 'يا' || qSkel === 'ايها')) ||
      (wNorm.length >= 3 && qNorm.length >= 2 && wNorm.startsWith(qNorm)) ||
      (wSkel.length >= 3 && qSkel.length >= 2 && wSkel.startsWith(qSkel))
    ) {
      return 2;
    }
    if (
      (qNorm.length >= 3 && wNorm.includes(qNorm)) ||
      (qSkel.length >= 3 && wSkel.includes(qSkel))
    ) {
      return 1;
    }
    return 0;
  };

  // 1. Find the best contiguous window of words in the ayah matching the sequence of query tokens
  let bestWindowPositions: number[] = [];
  let bestWindowScore = 0;
  let bestWindowMatchedTokens = 0;

  for (let startIdx = 0; startIdx < normalizedWords.length; startIdx++) {
    let wIdx = startIdx;
    let qIdx = 0;
    let windowScore = 0;
    let matchedTokens = 0;
    const positions: number[] = [];

    while (wIdx < normalizedWords.length && qIdx < queryNormTokens.length) {
      const w = normalizedWords[wIdx];
      const qNorm = queryNormTokens[qIdx];
      const qSkel = querySkelTokens[qIdx] || qNorm;

      if (qIdx + 1 < queryNormTokens.length) {
        const combinedQNorm = `${qNorm}${queryNormTokens[qIdx + 1]}`;
        const combinedQSkel = toArabicSkeleton(combinedQNorm);
        if (w.norm === combinedQNorm || w.skel === combinedQSkel) {
          positions.push(w.wordPosition);
          windowScore += 6;
          matchedTokens += 2;
          wIdx++;
          qIdx += 2;
          continue;
        }
      }

      const tokenScore = scoreWordAgainstQueryToken(w.norm, w.skel, qNorm, qSkel);
      if (tokenScore > 0) {
        positions.push(w.wordPosition);
        windowScore += tokenScore;
        matchedTokens++;
        wIdx++;
        qIdx++;
      } else {
        break;
      }
    }

    if (
      matchedTokens > bestWindowMatchedTokens ||
      (matchedTokens === bestWindowMatchedTokens && windowScore > bestWindowScore)
    ) {
      bestWindowMatchedTokens = matchedTokens;
      bestWindowScore = windowScore;
      bestWindowPositions = positions;
    }
  }

  if (
    bestWindowPositions.length > 0 &&
    bestWindowMatchedTokens >= queryNormTokens.length
  ) {
    for (const pos of bestWindowPositions) {
      result.add(pos);
    }
    return result;
  }

  // 2. Otherwise (non-contiguous query words), pick the single best matching word in the ayah for each query token
  let searchStartIdx = 0;
  for (let qIdx = 0; qIdx < queryNormTokens.length; qIdx++) {
    const qNorm = queryNormTokens[qIdx];
    const qSkel = querySkelTokens[qIdx] || qNorm;

    let bestIdx = -1;
    let bestScore = 0;

    for (let i = 0; i < normalizedWords.length; i++) {
      const w = normalizedWords[i];
      const s = scoreWordAgainstQueryToken(w.norm, w.skel, qNorm, qSkel);
      if (s === 0) continue;
      const orderBonus = i >= searchStartIdx ? 0.5 : 0;
      const total = s + orderBonus;
      if (total > bestScore) {
        bestScore = total;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0) {
      result.add(normalizedWords[bestIdx].wordPosition);
      searchStartIdx = bestIdx + 1;
    }
  }

  if (result.size === 0 && bestWindowPositions.length > 0) {
    for (const pos of bestWindowPositions) {
      result.add(pos);
    }
  }

  return result;
}

interface IndexedAyahEntry {
  key: string;
  surahId: number;
  ayahNumber: number;
  pageNumber: number;
  juzNumber: number;
  arabicText: string;
  fullPlainArabic: string;
  normArabic: string;
  skeletonArabic: string;
  normTokens: string[];
  skeletonTokens: string[];
}

/**
 * Converts Arabic-Indic digits (٠-٩) and Eastern Arabic-Indic digits (۰-۹) to ASCII (0-9).
 */
export function normalizeDigitsToAscii(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Produces an Uthmani-tolerant consonant/letter skeleton so standard Arabic keyboard
 * words (e.g. الرحمن, العالمين, الصلاة, الزكاة, الحياة, يا أيها, ذلك, السماوات)
 * match Uthmani orthography (الرحمن, العلمين, الصلوة, الزكوة, الحيوة, يأيها, ذلك, السموت)
 * where medial alifs or waw/alif substitutions occur.
 */
export function toArabicSkeleton(normalizedArabic: string): string {
  return normalizedArabic
    .replace(/الصلوه/g, 'الصلاه')
    .replace(/الزكوه/g, 'الزكاه')
    .replace(/الحيوه/g, 'الحياه')
    .replace(/الربوا/g, 'الربا')
    .replace(/النجوه/g, 'النجاه')
    .replace(/مشكوه/g, 'مشكاه')
    .replace(/غدوه/g, 'غداه')
    .replace(/منوه/g, 'مناه')
    .replace(/يا\s+ايها/g, 'يايها')
    .replace(/هاؤلاء/g, 'هؤلاء')
    // Remove medial/dagger alifs inside words while preserving leading Alif (e.g. العالمين -> العلمين, السماوات -> السموت)
    .replace(/(\S)ا+(\S)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Combines the vocalized Uthmani opening (`ay.t`) with the remaining words from
 * the full verse text (`ay.q`) when `ay.t` was truncated with `...`.
 */
function buildDisplayArabicText(rawOpening: string, rawFullPlain?: string): string {
  const isTruncated = /\.\.\.\s*$/.test(rawOpening);
  const cleanedOpening = cleanUthmanicText(
    rawOpening.replace(/\s*\.\.\.\s*$/, '').trim()
  );
  if (!isTruncated || !rawFullPlain) {
    return cleanedOpening || rawFullPlain || rawOpening;
  }

  const fullPlain = rawFullPlain.trim();
  if (!fullPlain) return cleanedOpening;

  const openingNorm = normalizeArabicSearch(cleanedOpening);
  const fullNorm = normalizeArabicSearch(fullPlain);

  if (openingNorm && fullNorm.startsWith(openingNorm)) {
    const remainder = fullNorm.slice(openingNorm.length).trim();
    return remainder ? `${cleanedOpening} ${remainder}` : cleanedOpening;
  }

  const openingTokens = cleanedOpening.split(/\s+/).filter(Boolean);
  const fullTokens = fullPlain.split(/\s+/).filter(Boolean);
  if (fullTokens.length > openingTokens.length) {
    const remainder = fullTokens.slice(openingTokens.length).join(' ');
    return `${cleanedOpening} ${remainder}`;
  }

  return cleanedOpening || fullPlain;
}

const AYAH_INDEX: IndexedAyahEntry[] = [];
const AYAH_BY_KEY = new Map<string, IndexedAyahEntry>();

// Build the 6,236-ayah index once from ALL_PAGES using BOTH `ay.t` (Uthmani opening) and `ay.q` (full verse text)
(() => {
  const seen = new Set<string>();
  for (const page of ALL_PAGES) {
    for (const ay of page.a) {
      const key = `${ay.s}:${ay.n}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const cleanedOpening = cleanUthmanicText(
        ay.t.replace(/\s*\.\.\.\s*$/, '').trim()
      );
      const fullPlainArabic = (ay.q ?? '').trim() || cleanedOpening;
      const displayArabic = buildDisplayArabicText(ay.t, ay.q);

      // Index the FULL verse text (`ay.q`) so words anywhere in the ayah (start, middle, end) match immediately offline
      const primaryNorm = normalizeArabicSearch(fullPlainArabic);
      const openingNorm = normalizeArabicSearch(cleanedOpening);
      const normArabic = primaryNorm || openingNorm;
      const skeletonArabic = toArabicSkeleton(normArabic);
      const normTokens = normArabic.split(/\s+/).filter(Boolean);
      const skeletonTokens = skeletonArabic.split(/\s+/).filter(Boolean);

      const entry: IndexedAyahEntry = {
        key,
        surahId: ay.s,
        ayahNumber: ay.n,
        pageNumber: page.p,
        juzNumber: page.j,
        arabicText: displayArabic,
        fullPlainArabic,
        normArabic,
        skeletonArabic,
        normTokens,
        skeletonTokens,
      };
      AYAH_INDEX.push(entry);
      AYAH_BY_KEY.set(key, entry);
    }
  }
})();

/**
 * Allows runtime enrichment of an ayah's full vocalized Uthmani text when a Mushaf page or API response loads.
 */
export function enrichAyahSearchIndexText(
  surahId: number,
  ayahNumber: number,
  fullArabicText: string
): void {
  const key = `${surahId}:${ayahNumber}`;
  const existing = AYAH_BY_KEY.get(key);
  if (!existing) return;
  const cleaned = cleanUthmanicText(fullArabicText.trim());
  if (!cleaned) return;

  const incomingNorm = normalizeArabicSearch(cleaned);
  if (incomingNorm.length >= existing.normArabic.length * 0.85) {
    existing.arabicText = cleaned;
  }
  if (incomingNorm.length > existing.normArabic.length) {
    existing.normArabic = incomingNorm;
    existing.skeletonArabic = toArabicSkeleton(incomingNorm);
    existing.normTokens = incomingNorm.split(/\s+/).filter(Boolean);
    existing.skeletonTokens = existing.skeletonArabic.split(/\s+/).filter(Boolean);
  }
}

/**
 * Attempts to parse a Surah:Ayah or Surah + Ayah query:
 * Examples:
 * - "2:255", "2 : 255", "2/255", "2-255", "٢:٢٥٥"
 * - "البقرة 255", "البقرة: ٢٥٥", "Al-Baqarah 255", "Baqarah:255", "Yasin 12"
 * - "2:25" (returns 2:25 first, plus 2:250..2:259 as similar possibilities)
 */
function matchSurahAyahReference(rawQuery: string, limit: number): AyahSearchMatch[] {
  const asciiQuery = normalizeDigitsToAscii(rawQuery).trim();
  if (!asciiQuery) return [];

  const matches: AyahSearchMatch[] = [];
  const addedKeys = new Set<string>();

  const pushEntry = (
    entry: IndexedAyahEntry,
    score: number,
    matchKind: AyahSearchMatch['matchKind'] = 'reference'
  ) => {
    if (addedKeys.has(entry.key)) return;
    addedKeys.add(entry.key);
    matches.push({
      key: entry.key,
      surahId: entry.surahId,
      ayahNumber: entry.ayahNumber,
      pageNumber: entry.pageNumber,
      juzNumber: entry.juzNumber,
      arabicText: entry.arabicText,
      score,
      matchKind,
    });
  };

  // Pattern 1: Numeric Surah:Ayah (e.g. "2:255", "2 255", "18:10", "2:25")
  const numericRefMatch = asciiQuery.match(
    /^(\d{1,3})\s*[:/\-.,\s]\s*(\d{1,3})$/
  );
  if (numericRefMatch) {
    const surahId = Number(numericRefMatch[1]);
    const ayahPrefixStr = numericRefMatch[2];
    const exactAyahNum = Number(ayahPrefixStr);

    if (surahId >= 1 && surahId <= 114) {
      const exactEntry = AYAH_BY_KEY.get(`${surahId}:${exactAyahNum}`);
      if (exactEntry) {
        pushEntry(exactEntry, 1000);
      }
      // Also include prefix-matching ayah numbers in the same surah (e.g. "2:25" -> 2:250..2:259)
      for (const entry of AYAH_INDEX) {
        if (
          entry.surahId === surahId &&
          String(entry.ayahNumber).startsWith(ayahPrefixStr)
        ) {
          pushEntry(entry, 950 - entry.ayahNumber * 0.01);
          if (matches.length >= limit) break;
        }
      }
    }
    return matches;
  }

  // Pattern 2: Numeric Surah with trailing colon (e.g. "18:", "36:")
  const surahColonOnly = asciiQuery.match(/^(\d{1,3})\s*[:/\-]$/);
  if (surahColonOnly) {
    const surahId = Number(surahColonOnly[1]);
    if (surahId >= 1 && surahId <= 114) {
      for (const entry of AYAH_INDEX) {
        if (entry.surahId === surahId) {
          pushEntry(entry, 900 - entry.ayahNumber * 0.01);
          if (matches.length >= limit) break;
        }
      }
    }
    return matches;
  }

  // Pattern 3: Surah Name (Arabic or Latin) + optional Ayah Number (e.g. "البقرة 255", "Al-Kahfi 10", "يس ١٢")
  const nameAndAyahMatch = asciiQuery.match(
    /^([^\d:]+?)\s*[:/\-\s]?\s*(\d{1,3})$/
  );
  if (nameAndAyahMatch) {
    const rawName = nameAndAyahMatch[1].trim();
    const ayahPrefixStr = nameAndAyahMatch[2];
    const exactAyahNum = Number(ayahPrefixStr);

    const normLatin = normalizeSearchText(
      rawName.replace(/^(qs\.?|surah|surat|sura)\s+/i, '')
    );
    const normAr = normalizeArabicSearch(
      rawName.replace(/^(سورة|سوره)\s+/, '')
    );

    const candidateSurahs = ALL_SURAHS.filter((s) => {
      if (normAr && normalizeArabicSearch(s.ar).includes(normAr)) return true;
      if (normLatin && normalizeSearchText(s.id).includes(normLatin)) return true;
      if (normLatin && normalizeSearchText(s.en).includes(normLatin)) return true;
      return false;
    });

    for (const s of candidateSurahs) {
      const exactEntry = AYAH_BY_KEY.get(`${s.n}:${exactAyahNum}`);
      if (exactEntry) {
        pushEntry(exactEntry, 990);
      }
      for (const entry of AYAH_INDEX) {
        if (
          entry.surahId === s.n &&
          String(entry.ayahNumber).startsWith(ayahPrefixStr)
        ) {
          pushEntry(entry, 920 - entry.ayahNumber * 0.01);
          if (matches.length >= limit) break;
        }
      }
    }
  }

  return matches;
}

/**
 * Instant local search across all 6,236 ayahs by Surah:Ayah reference or full Arabic text similarity.
 */
export function searchLocalMushafAyahs(
  rawQuery: string,
  limit = 24
): AyahSearchMatch[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  // 1. Check for Surah:Ayah reference matches first
  const refMatches = matchSurahAyahReference(trimmed, limit);

  // 2. Check for Arabic verse text matches across full 6,236-ayah index
  const cleanedQuery = cleanUthmanicText(
    normalizeDigitsToAscii(trimmed).replace(/[﴿﴾()[\]{}]/g, ' ')
  );
  const normQuery = normalizeArabicSearch(cleanedQuery);
  const hasArabicLetters = /[\u0621-\u064A\u0671-\u06D3]/.test(normQuery);

  if (!hasArabicLetters) {
    return refMatches.slice(0, limit);
  }

  const skeletonQuery = toArabicSkeleton(normQuery);
  const queryNormTokens = normQuery.split(/\s+/).filter(Boolean);
  const querySkeletonTokens = skeletonQuery.split(/\s+/).filter(Boolean);

  const scored: AyahSearchMatch[] = [...refMatches];
  const seenKeys = new Set<string>(refMatches.map((m) => m.key));

  for (const entry of AYAH_INDEX) {
    if (seenKeys.has(entry.key)) continue;

    let score = 0;
    let matchKind: AyahSearchMatch['matchKind'] = 'arabic_similar';

    // Direct phrase check on normalized Arabic
    if (entry.normArabic === normQuery || entry.skeletonArabic === skeletonQuery) {
      score = 960;
      matchKind = 'arabic_exact';
    } else if (
      entry.normArabic.startsWith(normQuery) ||
      entry.skeletonArabic.startsWith(skeletonQuery)
    ) {
      score = 910;
      matchKind = 'arabic_exact';
    } else if (
      entry.normArabic.includes(normQuery) ||
      (skeletonQuery.length >= 2 && entry.skeletonArabic.includes(skeletonQuery))
    ) {
      const idx = entry.normArabic.indexOf(normQuery);
      const posBonus = idx >= 0 ? Math.max(0, 40 - idx * 0.25) : 15;
      score = 840 + posBonus;
      matchKind = 'arabic_exact';
    } else if (queryNormTokens.length > 0) {
      // Token-level similarity for similar verses (mutasyabihat) & partial typing
      let exactTokenHits = 0;
      let prefixTokenHits = 0;
      let orderedCursor = 0;
      let inOrderHits = 0;

      for (let qi = 0; qi < queryNormTokens.length; qi++) {
        const qNorm = queryNormTokens[qi];
        const qSkel = querySkeletonTokens[qi] || qNorm;
        let matchedExact = false;
        let matchedPrefix = false;

        for (let ti = 0; ti < entry.normTokens.length; ti++) {
          const eNorm = entry.normTokens[ti];
          const eSkel = entry.skeletonTokens[ti] || eNorm;

          if (eNorm === qNorm || (qSkel.length >= 2 && eSkel === qSkel)) {
            matchedExact = true;
            if (ti >= orderedCursor) {
              inOrderHits++;
              orderedCursor = ti + 1;
            }
            break;
          }
          if (
            eNorm.startsWith(qNorm) ||
            (qSkel.length >= 2 && eSkel.startsWith(qSkel)) ||
            (qNorm.length >= 3 && eNorm.includes(qNorm))
          ) {
            matchedPrefix = true;
          }
        }

        if (matchedExact) {
          exactTokenHits++;
        } else if (matchedPrefix) {
          prefixTokenHits++;
        }
      }

      const totalHits = exactTokenHits + prefixTokenHits * 0.65;
      const coverage = totalHits / queryNormTokens.length;

      // Require strong coverage so unrelated verses aren't shown, while showing all similar possibilities
      if (
        (queryNormTokens.length === 1 && totalHits >= 0.65) ||
        (queryNormTokens.length >= 2 && coverage >= 0.5 && totalHits >= 1.3)
      ) {
        score =
          500 +
          coverage * 220 +
          exactTokenHits * 35 +
          inOrderHits * 25 +
          prefixTokenHits * 15;
      }
    }

    if (score > 0) {
      scored.push({
        key: entry.key,
        surahId: entry.surahId,
        ayahNumber: entry.ayahNumber,
        pageNumber: entry.pageNumber,
        juzNumber: entry.juzNumber,
        arabicText: entry.arabicText,
        score,
        matchKind,
      });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.surahId !== b.surahId) return a.surahId - b.surahId;
    return a.ayahNumber - b.ayahNumber;
  });

  return scored.slice(0, limit);
}

interface QuranComSearchResultItem {
  verse_key?: string;
  text?: string;
}

interface QuranComSearchResponse {
  search?: {
    results?: QuranComSearchResultItem[];
  };
}

const remoteSearchCache = new Map<string, AyahSearchMatch[]>();

/**
 * Optionally enriches vocalized verse previews via Quran.com API v4 and merges
 * with the instant local full-Quran search results.
 */
export async function searchMushafAyahsWithRemoteFallback(
  rawQuery: string,
  localResults: AyahSearchMatch[],
  signal?: AbortSignal,
  limit = 24
): Promise<AyahSearchMatch[]> {
  const trimmed = rawQuery.trim();
  const normQuery = normalizeArabicSearch(cleanUthmanicText(trimmed));
  const hasArabicLetters = /[\u0621-\u064A\u0671-\u06D3]/.test(normQuery);

  if (!hasArabicLetters || normQuery.length < 2) {
    return localResults;
  }

  const cachedRemote = remoteSearchCache.get(normQuery);
  if (cachedRemote) {
    return mergeLocalAndRemoteResults(localResults, cachedRemote, limit);
  }

  try {
    const url = `https://api.quran.com/api/v4/search?q=${encodeURIComponent(
      trimmed
    )}&size=25&language=ar`;
    const res = await fetch(url, { signal });
    if (!res.ok) return localResults;

    const json = (await res.json()) as QuranComSearchResponse;
    const apiResults = json?.search?.results;
    if (!Array.isArray(apiResults) || apiResults.length === 0) {
      return localResults;
    }

    const remoteMatches: AyahSearchMatch[] = [];
    for (let i = 0; i < apiResults.length; i++) {
      const item = apiResults[i];
      const verseKey = item.verse_key;
      if (!verseKey) continue;
      const indexed = AYAH_BY_KEY.get(verseKey);
      if (!indexed) continue;

      const cleanApiText = item.text
        ? cleanUthmanicText(item.text.replace(/<[^>]+>/g, '').trim())
        : '';

      if (cleanApiText) {
        enrichAyahSearchIndexText(
          indexed.surahId,
          indexed.ayahNumber,
          cleanApiText
        );
      }

      remoteMatches.push({
        key: indexed.key,
        surahId: indexed.surahId,
        ayahNumber: indexed.ayahNumber,
        pageNumber: indexed.pageNumber,
        juzNumber: indexed.juzNumber,
        arabicText: cleanApiText || indexed.arabicText,
        score: 790 - i * 4,
        matchKind: 'arabic_similar',
      });
    }

    remoteSearchCache.set(normQuery, remoteMatches);
    return mergeLocalAndRemoteResults(localResults, remoteMatches, limit);
  } catch {
    return localResults;
  }
}

function mergeLocalAndRemoteResults(
  localResults: AyahSearchMatch[],
  remoteResults: AyahSearchMatch[],
  limit: number
): AyahSearchMatch[] {
  const byKey = new Map<string, AyahSearchMatch>();

  for (const item of localResults) {
    byKey.set(item.key, item);
  }

  for (const rItem of remoteResults) {
    const existing = byKey.get(rItem.key);
    if (existing) {
      if (rItem.arabicText.length >= existing.arabicText.length) {
        byKey.set(rItem.key, {
          ...existing,
          arabicText: rItem.arabicText,
        });
      }
    } else {
      byKey.set(rItem.key, rItem);
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.surahId !== b.surahId) return a.surahId - b.surahId;
      return a.ayahNumber - b.ayahNumber;
    })
    .slice(0, limit);
}

export function getSurahArabicTitle(surahId: number): string {
  return SURAH_BY_NUM[surahId]?.ar ?? '';
}
