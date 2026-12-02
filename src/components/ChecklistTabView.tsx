import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  ListChecks,
  Lock,
  NotebookPen,
  Save,
  X,
} from 'lucide-react';
import {
  ALL_PAGES,
  getSurahDisplayName,
  SURAH_BY_NUM,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  AyahOpening,
  MushafPage,
  PageProgress,
  PageProgressUpdate,
  StatusFilter,
} from '../types/quran';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';
import {
  buildToggleAyahFluentUpdate,
  buildToggleAyahMemorizedUpdate,
  buildTogglePageFluentUpdate,
  buildTogglePageMemorizedUpdate,
  resolveFluentAyahSet,
  resolveMemorizedAyahSet,
} from '../utils/hafalanProgress';
import { useProAccess } from '../lib/proAccess';
import { AyahDetailView } from './AyahDetailView';
import { ProUpgradeModal } from './ProUpgradeModal';
import { QcfAyahText } from './QcfAyahText';

const MAX_NOTES_LENGTH = 1000;

interface JuzMeta {
  juzNumber: number;
  startPage: number;
  endPage: number;
  allPages: MushafPage[];
}

const ALL_JUZ_META: JuzMeta[] = (() => {
  const byJuz = new Map<number, MushafPage[]>();
  for (const page of ALL_PAGES) {
    const list = byJuz.get(page.j);
    if (list) {
      list.push(page);
    } else {
      byJuz.set(page.j, [page]);
    }
  }
  const result: JuzMeta[] = [];
  for (let juz = 1; juz <= 30; juz++) {
    const pages = byJuz.get(juz) ?? [];
    result.push({
      juzNumber: juz,
      startPage: pages[0]?.p ?? 1,
      endPage: pages[pages.length - 1]?.p ?? 1,
      allPages: pages,
    });
  }
  return result;
})();

function formatTwoWordAyahPreview(rawText: string): string {
  const hadMoreInSource = /\.\.\.\s*$/.test(rawText);
  const cleaned = cleanUthmanicText(rawText.replace(/\s*\.\.\.\s*$/, '').trim());
  if (!cleaned) return rawText;

  const tokens = cleaned.split(/\s+/);
  const previewTokens: string[] = [];
  let wordCount = 0;
  let consumedCount = 0;

  for (const token of tokens) {
    const isSymbolOnly = /^[\u06D6-\u06ED\u06DE]+$/.test(token);
    if (isSymbolOnly) {
      previewTokens.push(token);
      consumedCount++;
      continue;
    }
    if (wordCount < 2) {
      previewTokens.push(token);
      wordCount++;
      consumedCount++;
    } else {
      break;
    }
  }

  const hasRemainingWords = hadMoreInSource || consumedCount < tokens.length;
  const base = previewTokens.join(' ');
  return hasRemainingWords ? `${base}\u00A0...` : base;
}

interface ChecklistTabViewProps {
  userEmail?: string | null;
  selectedJuz: number | null;
  activePageNumber: number;
  selectedAyahIndex: number | null;
  isNotesOpen: boolean;
  statusFilter: StatusFilter;
  statusTabs: { id: StatusFilter; label: string }[];
  progressMap: Record<number, PageProgress>;
  bookmarkedPages: Set<number>;
  bookmarkCount: number;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onOpenJuz: (juzNumber: number, firstPageNumber: number) => void;
  onCloseJuz: () => void;
  onBack: () => void;
  onSelectPage: (pageNumber: number) => void;
  onSelectAyahIndex: (index: number | null, replace?: boolean) => void;
  onCloseAyahDetail: () => void;
  onOpenNotes: () => void;
  onCloseNotes: () => void;
  onToggleBookmark: (pageNumber: number) => void;
  onSaveProgress: (
    pageNumber: number,
    updates: PageProgressUpdate
  ) => Promise<boolean | void> | void;
}

export const ChecklistTabView: React.FC<ChecklistTabViewProps> = ({
  userEmail,
  selectedJuz,
  activePageNumber,
  selectedAyahIndex,
  isNotesOpen,
  statusFilter,
  statusTabs,
  progressMap,
  bookmarkedPages,
  bookmarkCount,
  onStatusFilterChange,
  onOpenJuz,
  onCloseJuz,
  onBack: _onBack,
  onSelectPage,
  onSelectAyahIndex,
  onCloseAyahDetail,
  onOpenNotes,
  onCloseNotes,
  onToggleBookmark,
  onSaveProgress,
}) => {
  const { t } = useLanguage();
  const { canAccessFeature } = useProAccess(userEmail);
  const [proModalContext, setProModalContext] = useState<{
    isOpen: boolean;
    title?: string;
  }>({ isOpen: false });
  const [juzSubViewMode, setJuzSubViewMode] = useState<'pages' | 'ayahs'>(
    'pages'
  );
  const [draftNotes, setDraftNotes] = useState('');
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle'
  );
  const activePagePillRef = useRef<HTMLButtonElement | null>(null);

  // Filter pages across all 30 Juz according to active statusFilter
  const filteredPages = useMemo(() => {
    if (statusFilter === 'all') return ALL_PAGES;
    return ALL_PAGES.filter((page) => {
      const prog = progressMap[page.p];
      const isMemorized = prog?.isMemorized ?? false;
      const isFluent = prog?.isFluent ?? false;
      const hasNotes = Boolean(prog?.notes && prog.notes.trim().length > 0);
      const isBookmarked = bookmarkedPages.has(page.p);

      if (statusFilter === 'unmemorized' && isMemorized) return false;
      if (statusFilter === 'memorized' && !isMemorized) return false;
      if (statusFilter === 'fluent' && !isFluent) return false;
      if (statusFilter === 'noted' && !hasNotes) return false;
      if (statusFilter === 'bookmarked' && !isBookmarked) return false;

      return true;
    });
  }, [bookmarkedPages, progressMap, statusFilter]);

  const filteredByJuz = useMemo(() => {
    const map = new Map<number, MushafPage[]>();
    for (const p of filteredPages) {
      const list = map.get(p.j);
      if (list) list.push(p);
      else map.set(p.j, [p]);
    }
    return map;
  }, [filteredPages]);

  const juzCards = useMemo(() => {
    return ALL_JUZ_META.filter((meta) => {
      if (statusFilter === 'all') return true;
      return (filteredByJuz.get(meta.juzNumber)?.length ?? 0) > 0;
    }).map((meta) => {
      let memorizedCount = 0;
      let fluentCount = 0;
      for (const p of meta.allPages) {
        const prog = progressMap[p.p];
        if (prog?.isMemorized) memorizedCount++;
        if (prog?.isFluent) fluentCount++;
      }
      const totalInJuz = meta.allPages.length;
      const memorizedPct =
        totalInJuz > 0 ? Math.round((memorizedCount / totalInJuz) * 100) : 0;
      const memorizedWidth =
        totalInJuz > 0 ? (memorizedCount / totalInJuz) * 100 : 0;
      const fluentWidth = totalInJuz > 0 ? (fluentCount / totalInJuz) * 100 : 0;
      const firstPage = meta.allPages[0];
      const primarySurahNum = firstPage?.s[0];
      const surahName = primarySurahNum
        ? getSurahDisplayName(primarySurahNum)
        : t.juzGroup.pageRange(meta.startPage, meta.endPage);

      return {
        ...meta,
        totalInJuz,
        memorizedCount,
        fluentCount,
        memorizedPct,
        memorizedWidth,
        fluentWidth,
        surahName,
      };
    });
  }, [filteredByJuz, progressMap, statusFilter, t.juzGroup]);

  // Pages belonging to the currently drilled-down Juz
  const selectedJuzMeta = selectedJuz ? ALL_JUZ_META[selectedJuz - 1] : null;
  const juzPages = useMemo(() => {
    if (!selectedJuzMeta) return [];
    const matching = filteredByJuz.get(selectedJuzMeta.juzNumber);
    if (statusFilter !== 'all' && matching && matching.length > 0) {
      return matching;
    }
    return selectedJuzMeta.allPages;
  }, [filteredByJuz, selectedJuzMeta, statusFilter]);

  // Resolve the active page inside the selected Juz
  const currentPage = useMemo(() => {
    if (!selectedJuzMeta || juzPages.length === 0) return null;
    const found = juzPages.find((p) => p.p === activePageNumber);
    return found ?? juzPages[0];
  }, [activePageNumber, juzPages, selectedJuzMeta]);

  const currentPageIndexInJuz = useMemo(() => {
    if (!currentPage) return -1;
    return juzPages.findIndex((p) => p.p === currentPage.p);
  }, [currentPage, juzPages]);

  const currentProgress = currentPage ? progressMap[currentPage.p] : undefined;
  const savedNotes = currentProgress?.notes ?? '';
  const isMemorized = currentProgress?.isMemorized ?? false;
  const isFluent = currentProgress?.isFluent ?? false;
  const isBookmarked = currentPage ? bookmarkedPages.has(currentPage.p) : false;

  useEffect(() => {
    setDraftNotes(savedNotes);
    setNoteStatus('idle');
  }, [currentPage?.p, savedNotes]);

  useEffect(() => {
    if (!isNotesOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseNotes();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNotesOpen, onCloseNotes]);

  useEffect(() => {
    if (selectedJuz !== null && activePagePillRef.current) {
      activePagePillRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [currentPage?.p, selectedJuz]);

  const surahGroups = useMemo(() => {
    if (!currentPage) return [];
    const groups: { surahId: number; ayahs: AyahOpening[] }[] = [];
    for (const ay of currentPage.a) {
      const prev = groups[groups.length - 1];
      if (prev && prev.surahId === ay.s) {
        prev.ayahs.push(ay);
      } else {
        groups.push({ surahId: ay.s, ayahs: [ay] });
      }
    }
    return groups;
  }, [currentPage]);

  const memorizedAyahSet = useMemo(
    () => resolveMemorizedAyahSet(currentPage, currentProgress),
    [currentPage, currentProgress]
  );

  const fluentAyahSet = useMemo(
    () => resolveFluentAyahSet(currentPage, currentProgress),
    [currentPage, currentProgress]
  );

  // Coupled page-level & ayah-level toggle handlers (Free for Juz 30, Pro-gated for Juz 1-29 when !isPro)
  const isCurrentJuzLocked =
    currentPage !== null &&
    !canAccessFeature('checklist', { juz: currentPage.j });

  const openProModalForJuz = (juzNum: number) => {
    setProModalContext({
      isOpen: true,
      title: t.checklist.proJuzContext(juzNum),
    });
  };

  const handleTogglePageMemorized = () => {
    if (!currentPage) return;
    if (isCurrentJuzLocked) {
      openProModalForJuz(currentPage.j);
      return;
    }
    void onSaveProgress(
      currentPage.p,
      buildTogglePageMemorizedUpdate(currentPage, isMemorized)
    );
  };

  const handleTogglePageFluent = () => {
    if (!currentPage) return;
    if (isCurrentJuzLocked) {
      openProModalForJuz(currentPage.j);
      return;
    }
    void onSaveProgress(
      currentPage.p,
      buildTogglePageFluentUpdate(currentPage, isFluent)
    );
  };

  const handleToggleAyahMemorized = (surahId: number, ayahNumber: number) => {
    if (!currentPage) return;
    if (isCurrentJuzLocked) {
      openProModalForJuz(currentPage.j);
      return;
    }
    void onSaveProgress(
      currentPage.p,
      buildToggleAyahMemorizedUpdate(
        currentPage,
        surahId,
        ayahNumber,
        memorizedAyahSet,
        fluentAyahSet
      )
    );
  };

  const handleToggleAyahFluent = (surahId: number, ayahNumber: number) => {
    if (!currentPage) return;
    if (isCurrentJuzLocked) {
      openProModalForJuz(currentPage.j);
      return;
    }
    void onSaveProgress(
      currentPage.p,
      buildToggleAyahFluentUpdate(
        currentPage,
        surahId,
        ayahNumber,
        memorizedAyahSet,
        fluentAyahSet
      )
    );
  };

  const handleSaveNotes = async () => {
    if (!currentPage) return;
    const trimmed = draftNotes.slice(0, MAX_NOTES_LENGTH);
    setNoteStatus('saving');
    try {
      const result = await onSaveProgress(currentPage.p, { notes: trimmed });
      if (result === false) {
        setNoteStatus('idle');
        return;
      }
      setNoteStatus('saved');
      window.setTimeout(() => {
        setNoteStatus((curr) => (curr === 'saved' ? 'idle' : curr));
      }, 2200);
    } catch {
      setNoteStatus('idle');
    }
  };

  const isDirty = draftNotes !== savedNotes;

  /* ==========================================================================
   * LEVEL 1: 2-Column 30-Juz Grid (Default View inside Ceklist Ayat Tab)
   * ========================================================================== */
  if (selectedJuz === null || !selectedJuzMeta || !currentPage) {
    return (
      <div className="space-y-4">
        {/* Status Filter Pill Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-full border border-white/65 bg-[#EAE0D0]/70 backdrop-blur-md p-1 max-w-full shadow-inner">
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onStatusFilterChange(tab.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'btn-liquid-maroon text-[#FDFBF7]'
                    : 'btn-liquid-ghost text-[#5A4A4F] hover:text-[#2D1A1F]'
                }`}
              >
                {tab.id === 'bookmarked' && (
                  <Bookmark
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active
                        ? 'fill-current text-[#D8C4A9]'
                        : 'text-[#8E6F2C]'
                    }`}
                  />
                )}
                <span>{tab.label}</span>
                {tab.id === 'bookmarked' && bookmarkCount > 0 && (
                  <span className="tabular-nums opacity-85">
                    ({bookmarkCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 2-Column 30-Juz Grid Cards */}
        {juzCards.length === 0 ? (
          <div className="rounded-2xl border border-[#CDB89E]/60 bg-[#F5EFE2]/90 px-6 py-12 text-center shadow-sm">
            <p className="text-base font-semibold text-[#4A1D24]">
              {t.card.emptyTitle}
            </p>
            <p className="mt-1.5 text-sm text-[#5A4A4F]">
              {t.card.emptySubtitle}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
            {juzCards.map((juz) => (
              <div
                key={juz.juzNumber}
                className="relative overflow-hidden flex flex-col justify-between rounded-2xl border border-[#CDB89E]/60 bg-[#F5EFE2]/95 shadow-xs transition-all hover:border-[#4A1D24]/40 hover:shadow-sm"
              >
                {/* Decorative corner quarter-circle behind percentage */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -end-1 h-14 w-14 sm:h-16 sm:w-16 rounded-bl-full bg-[#E7DEC8]/75"
                />
                <button
                  type="button"
                  onClick={() => {
                    const firstMatching =
                      filteredByJuz.get(juz.juzNumber)?.[0]?.p ?? juz.startPage;
                    setJuzSubViewMode('pages');
                    onOpenJuz(juz.juzNumber, firstMatching);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label={`${t.juzGroup.juzTitle(juz.juzNumber)} · ${juz.surahName}`}
                  className="relative z-10 flex w-full flex-col justify-between h-full p-3 sm:p-3.5 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D24] rounded-2xl"
                >
                  <div className="flex items-start justify-between gap-1.5 w-full">
                    <div className="flex items-center gap-1.5">
                      <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#4A1D24] text-[#FDFBF7] font-bold text-xs shadow-2xs tabular-nums">
                        {juz.juzNumber}
                      </div>
                      {!canAccessFeature('checklist', { juz: juz.juzNumber }) && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8E6F2C]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#8E6F2C]">
                          <Lock className="h-2.5 w-2.5" />
                          {t.checklist.proBadge}
                        </span>
                      )}
                    </div>
                    <span
                      dir="ltr"
                      className="text-xs sm:text-sm font-bold text-[#8E6F2C] tabular-nums pt-0.5"
                    >
                      {juz.memorizedPct}%
                    </span>
                  </div>

                  <div className="my-2.5 min-w-0">
                    <h2 className="text-sm font-bold text-[#4A1D24] tabular-nums">
                      {t.juzGroup.juzTitle(juz.juzNumber)}
                    </h2>
                    <p className="truncate text-[11px] font-medium text-[#6A5A5F]">
                      {juz.surahName}
                    </p>
                  </div>

                  <div className="space-y-1.5 w-full">
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#E6D9C6]">
                      <div
                        className="absolute inset-y-0 start-0 rounded-full bg-[#4A1D24] transition-all duration-300"
                        style={{ width: `${juz.memorizedWidth}%` }}
                      />
                      <div
                        className="absolute inset-y-0 start-0 rounded-full bg-[#8E6F2C] transition-all duration-300"
                        style={{ width: `${juz.fluentWidth}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-[#6A5A5F] tabular-nums">
                      <span>
                        {juz.memorizedCount}/{juz.totalInJuz} {t.overview.pagesUnit}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#4A1D24] rtl:rotate-180" />
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ==========================================================================
   * LEVEL 2 & LEVEL 3: Selected Juz Drill-Down
   * - Level 2 ('pages'): Daftar Halaman di Juz tersebut
   * - Level 3 ('ayahs'): Daftar Ayat & Checklist per Ayat di Halaman terpilih
   * ========================================================================== */
  const prevJuzPage =
    currentPageIndexInJuz > 0 ? juzPages[currentPageIndexInJuz - 1] : null;
  const nextJuzPage =
    currentPageIndexInJuz >= 0 && currentPageIndexInJuz < juzPages.length - 1
      ? juzPages[currentPageIndexInJuz + 1]
      : null;
  const hasSavedNote = savedNotes.trim().length > 0;

  // Compute overall Juz progress for the Level 2/3 header
  let juzMemorizedPagesCount = 0;
  let juzFluentPagesCount = 0;
  for (const pg of selectedJuzMeta.allPages) {
    const pgProg = progressMap[pg.p];
    if (pgProg?.isMemorized) juzMemorizedPagesCount++;
    if (pgProg?.isFluent) juzFluentPagesCount++;
  }

  return (
    <div className="space-y-4">
      {/* Top Row: Back Button + Breadcrumb (Juz -> Halaman -> Ayat) + Sub-View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/75 bg-[#F5EFE2]/92 px-3 py-2.5 shadow-2xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (juzSubViewMode === 'ayahs') {
                setJuzSubViewMode('pages');
              } else {
                onCloseJuz();
              }
            }}
            aria-label={t.ayahDetail.backAria}
            title={t.ayahDetail.backBtn}
            className="btn-liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#4A1D24] rtl:rotate-180" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#4A1D24] truncate">
              <button
                type="button"
                onClick={onCloseJuz}
                className="hover:underline cursor-pointer"
              >
                {t.checklist.allJuzBreadcrumb}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-[#8E6F2C] shrink-0 rtl:rotate-180" />
              <button
                type="button"
                onClick={() => setJuzSubViewMode('pages')}
                className={`cursor-pointer ${
                  juzSubViewMode === 'pages'
                    ? 'text-[#4A1D24]'
                    : 'text-[#6A5A5F] hover:text-[#4A1D24] hover:underline'
                }`}
              >
                {t.juzGroup.juzTitle(selectedJuzMeta.juzNumber)}
              </button>
              {juzSubViewMode === 'ayahs' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#8E6F2C] shrink-0 rtl:rotate-180" />
                  <span className="text-[#8E6F2C] tabular-nums">
                    {t.card.pageLabel(currentPage.p)}
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] font-medium text-[#6A5A5F] tabular-nums">
              {juzMemorizedPagesCount}/{selectedJuzMeta.allPages.length}{' '}
              {t.overview.pagesUnit} {t.overview.memorizedLabel} ·{' '}
              {juzFluentPagesCount}/{selectedJuzMeta.allPages.length}{' '}
              {t.overview.fluentLabel}
            </p>
          </div>
        </div>

        {/* Toggle between Level 2 (Daftar Halaman) and Level 3 (Checklist Ayat) */}
        <div className="inline-flex items-center gap-1 rounded-full bg-[#EAE0D0]/85 p-1">
          <button
            type="button"
            onClick={() => setJuzSubViewMode('pages')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
              juzSubViewMode === 'pages'
                ? 'bg-[#4A1D24] text-[#FDFBF7] shadow-2xs'
                : 'text-[#5A4A4F] hover:text-[#2D1A1F]'
            }`}
          >
            <LayoutGrid className="h-3 w-3" />
            <span>{t.checklist.tabPages}</span>
          </button>
          <button
            type="button"
            onClick={() => setJuzSubViewMode('ayahs')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
              juzSubViewMode === 'ayahs'
                ? 'bg-[#4A1D24] text-[#FDFBF7] shadow-2xs'
                : 'text-[#5A4A4F] hover:text-[#2D1A1F]'
            }`}
          >
            <ListChecks className="h-3 w-3" />
            <span>{t.checklist.tabAyahs}</span>
          </button>
        </div>
      </div>

      {/* LEVEL 2 VIEW: Daftar Halaman di Juz Terpilih */}
      {juzSubViewMode === 'pages' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {juzPages.map((pg) => {
            const pgProg = progressMap[pg.p];
            const pgMemSet = resolveMemorizedAyahSet(pg, pgProg);
            const pgFluSet = resolveFluentAyahSet(pg, pgProg);
            const totalAyahsOnPage = pg.a.length;
            const memCount = pgMemSet.size;
            const fluCount = pgFluSet.size;
            const isFullMem = pgProg?.isMemorized ?? false;
            const isFullFlu = pgProg?.isFluent ?? false;
            const firstAy = pg.a[0];
            const lastAy = pg.a[pg.a.length - 1];
            const surahNames = pg.s
              .map((sId) => getSurahDisplayName(sId))
              .join(' · ');
            const ayahRangeInfo =
              firstAy && lastAy
                ? firstAy.s === lastAy.s
                  ? t.detail.ayahRange(firstAy.n, lastAy.n)
                  : `${getSurahDisplayName(firstAy.s)} ${firstAy.n} – ${getSurahDisplayName(lastAy.s)} ${lastAy.n}`
                : '';

            return (
              <button
                key={pg.p}
                type="button"
                onClick={() => {
                  onSelectPage(pg.p);
                  setJuzSubViewMode('ayahs');
                }}
                className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-start transition-all cursor-pointer ${
                  pg.p === currentPage.p
                    ? 'border-[#4A1D24]/60 bg-[#FAF6EE] shadow-xs'
                    : 'border-[#CDB89E]/65 bg-[#F5EFE2]/95 hover:border-[#4A1D24]/40 hover:bg-[#FAF6EE]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#4A1D24] tabular-nums">
                        {t.detail.pageTitle(pg.p)}
                      </span>
                      {bookmarkedPages.has(pg.p) && (
                        <Bookmark className="h-3.5 w-3.5 fill-[#8E6F2C] text-[#8E6F2C]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#5A4A4F] truncate">
                      {surahNames}
                    </p>
                    <p className="text-[11px] text-[#8E6F2C] tabular-nums">
                      {ayahRangeInfo} ({t.detail.ayahCount(totalAyahsOnPage)})
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isFullMem && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#4A1D24] px-2 py-0.5 text-[10px] font-bold text-[#FDFBF7]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                        {t.checklist.statusMemShort}
                      </span>
                    )}
                    {isFullFlu && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8E6F2C] px-2 py-0.5 text-[10px] font-bold text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                        {t.checklist.statusFluShort}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#E5DCC8] flex items-center justify-between text-[11px] font-semibold text-[#6A5A5F] tabular-nums w-full">
                  <span>
                    {t.checklist.cardStats(memCount, fluCount, totalAyahsOnPage)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#4A1D24] group-hover:translate-x-0.5 transition-transform">
                    {t.checklist.openAyahsBtn}
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {/* Horizontal Page Selector Strip inside Level 3 Ayah View */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {juzPages.map((pg) => {
              const isSelected = pg.p === currentPage.p;
              const pgProg = progressMap[pg.p];
              const pgMem = pgProg?.isMemorized ?? false;
              const pgFlu = pgProg?.isFluent ?? false;
              return (
                <button
                  key={pg.p}
                  ref={isSelected ? activePagePillRef : null}
                  type="button"
                  onClick={() => onSelectPage(pg.p)}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#4A1D24] border-[#4A1D24] text-[#FDFBF7] shadow-sm'
                      : pgFlu
                        ? 'bg-[#8E6F2C]/15 border-[#8E6F2C]/45 text-[#4A1D24] hover:bg-[#8E6F2C]/25'
                        : pgMem
                          ? 'bg-[#4A1D24]/10 border-[#4A1D24]/30 text-[#4A1D24] hover:bg-[#4A1D24]/15'
                          : 'bg-[#F5EFE2]/90 border-[#CDB89E]/60 text-[#5A4A4F] hover:bg-white'
                  }`}
                >
                  <span>{t.card.pageLabel(pg.p)}</span>
                  {(pgMem || pgFlu) && (
                    <Check
                      className={`h-3 w-3 stroke-[3] ${
                        isSelected
                          ? 'text-[#E7DEC8]'
                          : pgFlu
                            ? 'text-[#8E6F2C]'
                            : 'text-[#4A1D24]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Main Page & Verse Checklist Card (LEVEL 3: Daftar Ayat & Checklist per Ayat) */}
          <div className="rounded-3xl border border-white/75 bg-[#F5EFE2]/92 p-3.5 sm:p-5 shadow-sm space-y-3.5">
        {/* Single-Row Inline Page Header: Page Title + Prev/Next + Bookmark | Sudah Hafal & Sudah Lancar */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 pb-2.5 border-b border-[#E5DCC8]">
          <div className="flex items-center gap-1.5 min-w-0">
            <h2 className="text-xs sm:text-sm font-bold tracking-tight text-[#4A1D24] whitespace-nowrap tabular-nums">
              {t.detail.pageTitle(currentPage.p)}
            </h2>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={!prevJuzPage}
                onClick={() => prevJuzPage && onSelectPage(prevJuzPage.p)}
                aria-label={t.detail.prevPageAria}
                className="btn-liquid-glass flex w-7 h-7 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                disabled={!nextJuzPage}
                onClick={() => nextJuzPage && onSelectPage(nextJuzPage.p)}
                aria-label={t.detail.nextPageAria}
                className="btn-liquid-glass flex w-7 h-7 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(currentPage.p)}
                aria-pressed={isBookmarked}
                aria-label={
                  isBookmarked
                    ? t.detail.bookmarkRemoveAria
                    : t.detail.bookmarkAddAria
                }
                className={`flex w-7 h-7 items-center justify-center rounded-full cursor-pointer ${
                  isBookmarked
                    ? 'btn-liquid-gold text-white'
                    : 'btn-liquid-glass text-[#4A1D24]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleTogglePageMemorized}
              aria-pressed={isMemorized}
              className={`flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                isMemorized
                  ? 'btn-liquid-maroon text-[#FDFBF7]'
                  : 'btn-liquid-glass text-[#2D1A1F]'
              }`}
            >
              <span
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                  isMemorized
                    ? 'border-[#D8C4A9] bg-[#D8C4A9] text-[#4A1D24]'
                    : 'border-[#A7A08B] bg-white/90'
                }`}
              >
                {isMemorized && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              </span>
              <span>{t.card.memorizedBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePageFluent}
              aria-pressed={isFluent}
              className={`flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                isFluent
                  ? 'btn-liquid-gold text-white'
                  : 'btn-liquid-glass text-[#2D1A1F]'
              }`}
            >
              <span
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                  isFluent
                    ? 'border-white bg-white text-[#8E6F2C]'
                    : 'border-[#A7A08B] bg-white/90'
                }`}
              >
                {isFluent && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              </span>
              <span>{t.card.fluentBtn}</span>
            </button>
          </div>
        </div>

        {/* Verse Checklist Cards (directly below compact single-row header) */}
        <section aria-label={t.detail.surahAndAyahList}>
          <div className="space-y-4">
            {surahGroups.map((group) => {
              const surah = SURAH_BY_NUM[group.surahId];
              const surahName = getSurahDisplayName(group.surahId);
              const firstAyah = group.ayahs[0].n;
              const lastAyah = group.ayahs[group.ayahs.length - 1].n;
              const rangeLabel =
                firstAyah === lastAyah
                  ? t.detail.ayahSingle(firstAyah)
                  : t.detail.ayahRange(firstAyah, lastAyah);

              let groupMemorized = 0;
              let groupFluent = 0;
              for (const ay of group.ayahs) {
                const key = `${ay.s}:${ay.n}`;
                if (memorizedAyahSet.has(key)) groupMemorized++;
                if (fluentAyahSet.has(key)) groupFluent++;
              }

              return (
                <div
                  key={`${currentPage.p}-${group.surahId}-${firstAyah}`}
                  className="overflow-hidden rounded-2xl border border-[#D8C4A9]/55 bg-white/85"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E8DCCB] bg-[#F5EBE1] px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#4A1D24] truncate">
                        {surah?.n}. {surahName}
                      </p>
                      <p className="text-xs text-[#6A5A5F] tabular-nums">
                        {rangeLabel} · {groupMemorized}/{group.ayahs.length}{' '}
                        {t.overview.memorizedLabel} · {groupFluent}/
                        {group.ayahs.length} {t.overview.fluentLabel}
                      </p>
                    </div>
                    <p className="font-arabic-quran text-xl text-[#4A1D24] shrink-0">
                      {surah?.ar}
                    </p>
                  </div>

                  <ul className="divide-y divide-[#E8DCCB]">
                    {group.ayahs.map((ayah) => {
                      const flatIndex = currentPage.a.indexOf(ayah);
                      const ayahKey = `${ayah.s}:${ayah.n}`;
                      const ayahMemorized = memorizedAyahSet.has(ayahKey);
                      const ayahFluent = fluentAyahSet.has(ayahKey);

                      return (
                        <li
                          key={`${ayah.s}-${ayah.n}`}
                          onClick={() => onSelectAyahIndex(flatIndex, false)}
                          className="flex min-h-[52px] items-center justify-between gap-2.5 py-2 px-3 transition-colors hover:bg-[#FAF6EE] cursor-pointer"
                        >
                          {/* Compact Square Checkboxes: Hafal (Maroon) & Lancar (Gold) */}
                          <div
                            className="flex items-center gap-2 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAyahMemorized(ayah.s, ayah.n);
                              }}
                              aria-pressed={ayahMemorized}
                              aria-label={`${t.detail.ayahLabel(ayah.n)} - ${t.card.memorizedBtn}`}
                              title={t.card.memorizedBtn}
                              className={`flex w-8 h-8 items-center justify-center rounded-lg border transition-all cursor-pointer active:scale-95 ${
                                ayahMemorized
                                  ? 'bg-[#4A1D24] border-[#4A1D24] text-white shadow-xs'
                                  : 'bg-[#F7F2E7] border-[#D5C9B1] text-transparent hover:border-[#4A1D24]/45'
                              }`}
                            >
                              {ayahMemorized && (
                                <Check className="h-4 w-4 stroke-[3] text-white" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAyahFluent(ayah.s, ayah.n);
                              }}
                              aria-pressed={ayahFluent}
                              aria-label={`${t.detail.ayahLabel(ayah.n)} - ${t.card.fluentBtn}`}
                              title={t.card.fluentBtn}
                              className={`flex w-8 h-8 items-center justify-center rounded-lg border transition-all cursor-pointer active:scale-95 ${
                                ayahFluent
                                  ? 'bg-[#8E6F2C] border-[#8E6F2C] text-white shadow-xs'
                                  : 'bg-[#F7F2E7] border-[#D5C9B1] text-transparent hover:border-[#8E6F2C]/55'
                              }`}
                            >
                              {ayahFluent && (
                                <Check className="h-4 w-4 stroke-[3] text-white" />
                              )}
                            </button>
                          </div>

                          {/* Verse Number Badge + Single-Line Right-Aligned Arabic Snippet (opens full Ayah + Tafsir) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectAyahIndex(flatIndex, false);
                            }}
                            aria-label={`${t.detail.ayahLabel(ayah.n)} — ${t.ayahDetail.tafsirTitle}`}
                            className="group flex flex-1 min-w-0 min-h-[44px] items-center justify-between gap-2 rounded-xl px-2 py-1 text-start transition-colors hover:bg-[#F5EBE1]/70 active:scale-[0.99] cursor-pointer"
                          >
                            <span className="shrink-0 rounded-md bg-[#F5EBE1] group-hover:bg-[#EAE0D0] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#8E6F2C] whitespace-nowrap transition-colors">
                              {t.detail.ayahLabel(ayah.n)}
                            </span>

                            <QcfAyahText
                              as="p"
                              surahId={ayah.s}
                              ayahNumber={ayah.n}
                              pageNumber={currentPage.p}
                              maxWords={3}
                              fallbackText={formatTwoWordAyahPreview(ayah.t)}
                              className="flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis text-right text-[clamp(16px,4.1vw,19px)] leading-[2.05] text-[#2D1A1F] group-hover:text-[#4A0E17] transition-colors"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Notes Icon Button (opens dedicated Catatan Pribadi modal) */}
        <div className="flex items-center justify-center pt-1">
          <button
            type="button"
            onClick={onOpenNotes}
            aria-label={t.detail.personalNotes}
            title={t.detail.personalNotes}
            className="btn-liquid-glass relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer transition-transform active:scale-95"
          >
            <NotebookPen className="h-5 w-5 text-[#4A1D24]" />
            {hasSavedNote && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 end-1.5 h-2.5 w-2.5 rounded-full bg-[#8E6F2C] ring-2 ring-[#F5EFE2]"
              />
            )}
          </button>
        </div>
      </div>
        </>
      )}

      {/* Dedicated Catatan Pribadi Modal */}
      {isNotesOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checklist-notes-modal-title"
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#2D1A1F]/45 backdrop-blur-sm p-0 sm:p-4"
            onClick={onCloseNotes}
          >
            <div
              className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/80 bg-[#F5EFE2]/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(74,29,36,0.22),inset_0_1.5px_2px_rgba(255,255,255,0.9)] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[#CDB89E]/50 pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={onCloseNotes}
                    aria-label={t.ayahDetail.backAria}
                    className="btn-liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#4A1D24] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <div className="min-w-0">
                    <h3
                      id="checklist-notes-modal-title"
                      className="text-base font-bold text-[#4A1D24] truncate"
                    >
                      {t.detail.personalNotes}
                    </h3>
                    <p className="text-xs font-medium text-[#8E6F2C] tabular-nums">
                      {t.detail.pageTitle(currentPage.p)} ·{' '}
                      {t.detail.juzLabel(currentPage.j)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCloseNotes}
                  aria-label={t.detail.closeAria}
                  className="btn-liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5A4A4F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Notes Textarea & Character Counter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="checklist-page-notes"
                    className="text-xs font-semibold text-[#5A4A4F]"
                  >
                    {t.detail.notesMaxChars}
                  </label>
                  <span className="text-xs font-medium text-[#6A5A5F] tabular-nums">
                    {draftNotes.length} / {MAX_NOTES_LENGTH}
                  </span>
                </div>

                <textarea
                  id="checklist-page-notes"
                  rows={7}
                  maxLength={MAX_NOTES_LENGTH}
                  value={draftNotes}
                  onChange={(e) => {
                    setDraftNotes(e.target.value.slice(0, MAX_NOTES_LENGTH));
                    if (noteStatus === 'saved') setNoteStatus('idle');
                  }}
                  placeholder={t.detail.notesPlaceholder}
                  autoFocus
                  className="w-full rounded-2xl border border-[#D8C4A9] bg-white/90 px-4 py-3 text-sm leading-relaxed text-[#2D1A1F] placeholder:text-[#8E9690] focus:border-[#4A1D24] focus:outline-none focus:ring-2 focus:ring-[#4A1D24]/15"
                />
              </div>

              {/* Footer Status + Save Button */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-[#6A5A5F]">
                  {noteStatus === 'saved'
                    ? t.detail.notesSaved
                    : isDirty
                      ? t.detail.notesDirty
                      : hasSavedNote
                        ? t.detail.notesSaved
                        : ''}
                </span>
                <button
                  type="button"
                  disabled={!isDirty || noteStatus === 'saving'}
                  onClick={handleSaveNotes}
                  className="btn-liquid-maroon inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-[#FDFBF7] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Save className="h-3.5 w-3.5 text-[#D8C4A9]" />
                  <span>
                    {noteStatus === 'saving'
                      ? t.detail.saving
                      : t.detail.saveNotes}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Full Ayah Detail + Tafsir Modal when tapping an ayah */}
      <AyahDetailView
        pageNumber={currentPage.p}
        juzNumber={currentPage.j}
        ayahsOnPage={currentPage.a}
        selectedIndex={selectedAyahIndex}
        memorizedAyahSet={memorizedAyahSet}
        fluentAyahSet={fluentAyahSet}
        onToggleAyahMemorized={handleToggleAyahMemorized}
        onToggleAyahFluent={handleToggleAyahFluent}
        onSelectIndex={(nextIdx) => onSelectAyahIndex(nextIdx, true)}
        onBack={onCloseAyahDetail}
      />

      {/* Upgrade Pro Modal for Juz 1-29 Checklist when !isPro */}
      <ProUpgradeModal
        isOpen={proModalContext.isOpen}
        contextMessage={proModalContext.title}
        userEmail={userEmail}
        onClose={() => setProModalContext({ isOpen: false })}
      />
    </div>
  );
};
