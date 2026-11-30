import type {
  MushafPage,
  PageProgress,
  PageProgressUpdate,
} from '../types/quran';

export function getPageAyahKeys(page: MushafPage): string[] {
  return page.a.map((ayah) => `${ayah.s}:${ayah.n}`);
}

export function resolveMemorizedAyahSet(
  page: MushafPage | null | undefined,
  progress: PageProgress | undefined
): Set<string> {
  if (!page) return new Set<string>();
  if (progress?.memorizedAyahs !== undefined) {
    return new Set(progress.memorizedAyahs);
  }
  if (progress?.isMemorized) {
    return new Set(getPageAyahKeys(page));
  }
  return new Set<string>();
}

export function resolveFluentAyahSet(
  page: MushafPage | null | undefined,
  progress: PageProgress | undefined
): Set<string> {
  if (!page) return new Set<string>();
  if (progress?.fluentAyahs !== undefined) {
    return new Set(progress.fluentAyahs);
  }
  if (progress?.isFluent) {
    return new Set(getPageAyahKeys(page));
  }
  return new Set<string>();
}

/**
 * Coupled page-level "Sudah Hafal" toggle:
 * - ON: marks all ayahs on the page as memorized.
 * - OFF: clears memorized and fluent state for the entire page.
 */
export function buildTogglePageMemorizedUpdate(
  page: MushafPage,
  isCurrentlyMemorized: boolean
): PageProgressUpdate {
  if (!isCurrentlyMemorized) {
    return {
      isMemorized: true,
      memorizedAyahs: getPageAyahKeys(page),
    };
  }
  return {
    isMemorized: false,
    memorizedAyahs: [],
    isFluent: false,
    fluentAyahs: [],
  };
}

/**
 * Coupled page-level "Sudah Lancar" toggle:
 * - ON: marks all ayahs on the page as both fluent and memorized.
 * - OFF: clears fluent state while keeping memorized state intact.
 */
export function buildTogglePageFluentUpdate(
  page: MushafPage,
  isCurrentlyFluent: boolean
): PageProgressUpdate {
  if (!isCurrentlyFluent) {
    const allKeys = getPageAyahKeys(page);
    return {
      isFluent: true,
      fluentAyahs: allKeys,
      isMemorized: true,
      memorizedAyahs: allKeys,
    };
  }
  return {
    isFluent: false,
    fluentAyahs: [],
  };
}

/**
 * Coupled ayah-level "Sudah Hafal" toggle:
 * - ON: checks the ayah as memorized; updates page-level `isMemorized` if all ayahs are checked.
 * - OFF: unchecks the ayah from both memorized and fluent sets.
 */
export function buildToggleAyahMemorizedUpdate(
  page: MushafPage,
  surahId: number,
  ayahNumber: number,
  currentMemorizedSet: Set<string>,
  currentFluentSet: Set<string>
): PageProgressUpdate {
  const key = `${surahId}:${ayahNumber}`;
  const allKeys = getPageAyahKeys(page);
  const nextMemorized = new Set(currentMemorizedSet);
  const willCheck = !nextMemorized.has(key);

  if (willCheck) {
    nextMemorized.add(key);
    const orderedMemorized = allKeys.filter((k) => nextMemorized.has(k));
    return {
      memorizedAyahs: orderedMemorized,
      isMemorized:
        allKeys.length > 0 && orderedMemorized.length === allKeys.length,
    };
  }

  nextMemorized.delete(key);
  const nextFluent = new Set(currentFluentSet);
  nextFluent.delete(key);
  const orderedMemorized = allKeys.filter((k) => nextMemorized.has(k));
  const orderedFluent = allKeys.filter((k) => nextFluent.has(k));

  return {
    memorizedAyahs: orderedMemorized,
    isMemorized:
      allKeys.length > 0 && orderedMemorized.length === allKeys.length,
    fluentAyahs: orderedFluent,
    isFluent: allKeys.length > 0 && orderedFluent.length === allKeys.length,
  };
}

/**
 * Coupled ayah-level "Sudah Lancar" toggle:
 * - ON: checks the ayah as both fluent and memorized.
 * - OFF: unchecks the ayah from fluent only (memorized stays intact).
 */
export function buildToggleAyahFluentUpdate(
  page: MushafPage,
  surahId: number,
  ayahNumber: number,
  currentMemorizedSet: Set<string>,
  currentFluentSet: Set<string>
): PageProgressUpdate {
  const key = `${surahId}:${ayahNumber}`;
  const allKeys = getPageAyahKeys(page);
  const nextFluent = new Set(currentFluentSet);
  const willCheck = !nextFluent.has(key);

  if (willCheck) {
    nextFluent.add(key);
    const nextMemorized = new Set(currentMemorizedSet);
    nextMemorized.add(key);
    const orderedFluent = allKeys.filter((k) => nextFluent.has(k));
    const orderedMemorized = allKeys.filter((k) => nextMemorized.has(k));
    return {
      fluentAyahs: orderedFluent,
      isFluent: allKeys.length > 0 && orderedFluent.length === allKeys.length,
      memorizedAyahs: orderedMemorized,
      isMemorized:
        allKeys.length > 0 && orderedMemorized.length === allKeys.length,
    };
  }

  nextFluent.delete(key);
  const orderedFluent = allKeys.filter((k) => nextFluent.has(k));
  return {
    fluentAyahs: orderedFluent,
    isFluent: allKeys.length > 0 && orderedFluent.length === allKeys.length,
  };
}
