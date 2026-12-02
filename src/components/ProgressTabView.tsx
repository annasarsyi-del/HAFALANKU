import React, { useMemo } from 'react';
import { BookOpen, FileText, Pause, Play, Volume2 } from 'lucide-react';
import { ALL_PAGES } from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import type { MushafPage, PageProgress } from '../types/quran';
import { QcfAyahText } from './QcfAyahText';

interface JuzProgressSummary {
  juzNumber: number;
  startPage: number;
  endPage: number;
  totalPages: number;
  memorizedCount: number;
  fluentCount: number;
  notedCount: number;
  memorizedPct: number;
  fluentPct: number;
}

const PAGES_BY_JUZ: {
  juzNumber: number;
  startPage: number;
  endPage: number;
  pages: MushafPage[];
}[] = (() => {
  const map = new Map<number, MushafPage[]>();
  for (const page of ALL_PAGES) {
    const existing = map.get(page.j);
    if (existing) {
      existing.push(page);
    } else {
      map.set(page.j, [page]);
    }
  }
  const list: {
    juzNumber: number;
    startPage: number;
    endPage: number;
    pages: MushafPage[];
  }[] = [];
  for (let j = 1; j <= 30; j++) {
    const pages = map.get(j) ?? [];
    list.push({
      juzNumber: j,
      startPage: pages[0]?.p ?? 1,
      endPage: pages[pages.length - 1]?.p ?? 1,
      pages,
    });
  }
  return list;
})();

interface ProgressTabViewProps {
  stats: {
    memorized: number;
    memorizedPct: string;
    fluent: number;
    fluentPct: string;
    noted: number;
  };
  bookmarkCount: number;
  progressMap: Record<number, PageProgress>;
  isTilawahPlaying: boolean;
  onToggleTilawah: () => void;
  onOpenJuzInChecklist: (juzNumber: number, startPage: number) => void;
  onOpenMushafPage: (pageNumber: number) => void;
}

export const ProgressTabView: React.FC<ProgressTabViewProps> = ({
  stats,
  bookmarkCount,
  progressMap,
  isTilawahPlaying,
  onToggleTilawah,
  onOpenJuzInChecklist,
  onOpenMushafPage,
}) => {
  const { t } = useLanguage();
  const juzSummaries = useMemo<JuzProgressSummary[]>(() => {
    return PAGES_BY_JUZ.map(({ juzNumber, startPage, endPage, pages }) => {
      let memorizedCount = 0;
      let fluentCount = 0;
      let notedCount = 0;
      for (const page of pages) {
        const entry = progressMap[page.p];
        if (!entry) continue;
        if (entry.isMemorized) memorizedCount++;
        if (entry.isFluent) fluentCount++;
        if (entry.notes && entry.notes.trim().length > 0) notedCount++;
      }
      const totalPages = pages.length || 1;
      return {
        juzNumber,
        startPage,
        endPage,
        totalPages,
        memorizedCount,
        fluentCount,
        notedCount,
        memorizedPct: Math.round((memorizedCount / totalPages) * 100),
        fluentPct: Math.round((fluentCount / totalPages) * 100),
      };
    });
  }, [progressMap]);

  const completedJuzCount = useMemo(
    () =>
      juzSummaries.filter((j) => j.memorizedCount >= j.totalPages).length,
    [juzSummaries]
  );

  const remainingPages = Math.max(0, 604 - stats.memorized);
  const memorizedNumPct = Math.min(100, Number(stats.memorizedPct) || 0);
  const fluentNumPct = Math.min(100, Number(stats.fluentPct) || 0);

  return (
    <div className="space-y-5 pb-24">
      {/* 1. Motivational Verse Banner (QS. Al-Hijr: 9) + Audio Tilawah Player */}
      <section
        aria-label={t.splash.surahRef}
        className="rounded-3xl border border-[#CDB89E]/60 bg-[#F5EFE2] p-5 sm:p-6 shadow-[0_6px_24px_rgba(74,29,36,0.06)] space-y-4"
      >
        <div className="mx-auto max-w-2xl text-center space-y-1.5">
          <QcfAyahText
            as="h1"
            surahId={15}
            ayahNumber={9}
            pageNumber={262}
            fallbackText="إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ"
            className="text-[24px] sm:text-[29px] leading-[1.85] text-[#4A1D24]"
          />
          <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#4A3B40]">
            {t.splash.ayahTranslation}{' '}
            <span className="font-semibold text-[#8E6F2C]">
              {t.splash.surahRef}
            </span>
          </p>
        </div>

        {/* Tilawah Audio Player Bar (Syekh Al-Husari) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full overflow-hidden rounded-2xl border border-[#CDB89E]/55 bg-[#FAF6EE] p-4">
          <div className="flex items-center gap-3 w-full min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                isTilawahPlaying
                  ? 'bg-[#2D6A4F] text-[#FAF6EB]'
                  : 'bg-[#4A1D24] text-[#FAF6EB]'
              }`}
            >
              <Volume2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1 text-start space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-[#2D1A1F] whitespace-normal break-words leading-snug">
                {t.progressTab.tilawahTitle}
              </p>
              <p className="text-[11px] sm:text-xs text-[#6A5A5F] whitespace-normal break-words leading-snug">
                {t.progressTab.tilawahSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTilawah}
            className={`inline-flex min-h-[42px] w-full sm:w-auto max-w-full shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-center whitespace-normal leading-snug transition-all active:scale-95 cursor-pointer ${
              isTilawahPlaying
                ? 'bg-[#2D6A4F] text-[#FAF6EB] shadow-sm'
                : 'bg-[#4A1D24] text-[#FDFBF7] shadow-sm hover:bg-[#3A161C]'
            }`}
          >
            {isTilawahPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>{t.overview.tilawahButtonPause}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>{t.overview.tilawahButtonPlay}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 2. Static 3-Column Summary Statistics Grid (Non-floating) */}
      <section aria-label={t.progressTab.chartTitle} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Sudah Hafal */}
          <div className="rounded-2xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5A4A4F]">
                {t.overview.memorizedLabel}
              </span>
              <span className="text-xs font-bold text-[#4A1D24] tabular-nums">
                {stats.memorizedPct}%
              </span>
            </div>
            <p
              dir="ltr"
              className="text-2xl font-bold text-[#4A1D24] tabular-nums leading-none"
            >
              {stats.memorized}
              <span className="text-sm font-medium text-[#6A5A5F]">/604</span>
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className="h-full rounded-full bg-[#4A1D24] transition-all duration-300"
                style={{ width: `${memorizedNumPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#6A5A5F] tabular-nums">
              {t.overview.remainingUnmemorized(remainingPages)}
            </p>
          </div>

          {/* Sudah Lancar */}
          <div className="rounded-2xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5A4A4F]">
                {t.overview.fluentLabel}
              </span>
              <span className="text-xs font-bold text-[#9A7B2C] tabular-nums">
                {stats.fluentPct}%
              </span>
            </div>
            <p
              dir="ltr"
              className="text-2xl font-bold text-[#9A7B2C] tabular-nums leading-none"
            >
              {stats.fluent}
              <span className="text-sm font-medium text-[#6A5A5F]">/604</span>
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className="h-full rounded-full bg-[#9A7B2C] transition-all duration-300"
                style={{ width: `${fluentNumPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#6A5A5F] tabular-nums">
              {t.progressTab.completedJuzDesc(completedJuzCount)}
            </p>
          </div>

          {/* Catatan Halaman */}
          <div className="rounded-2xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5A4A4F]">
                {t.progressTab.notedPagesTitle}
              </span>
              <FileText className="h-4 w-4 text-[#8E6F2C]" />
            </div>
            <p className="text-2xl font-bold text-[#4A1D24] tabular-nums leading-none">
              {stats.noted}
              <span className="ms-1.5 text-sm font-medium text-[#6A5A5F]">
                {t.overview.pagesUnit}
              </span>
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
              <div
                className="h-full rounded-full bg-[#2D6A4F] transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((stats.noted / 604) * 100))}%`,
                }}
              />
            </div>
            <p className="text-[11px] text-[#6A5A5F] tabular-nums">
              {t.progressTab.bookmarkedPagesDesc(bookmarkCount)}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Visualisasi Grafik & Rincian Progres per Juz (Juz 1–30) */}
      <section
        aria-label={t.progressTab.chartTitle}
        className="rounded-3xl border border-[#CDB89E]/65 bg-[#FAF6EE] p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#4A1D24]">
              {t.progressTab.chartTitle}
            </h2>
            <p className="text-xs text-[#6A5A5F]">
              {t.progressTab.chartSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold text-[#5A4A4F] shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#4A1D24]" />
              <span>{t.overview.legendMemorized}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#9A7B2C]" />
              <span>{t.overview.legendFluent}</span>
            </span>
          </div>
        </div>

        {/* Compact 30-Juz Vertical Bar Chart */}
        <div
          aria-label={t.progressTab.chartAria}
          className="rounded-2xl border border-[#D8CBB8]/70 bg-[#F5EFE2]/70 px-3 pt-4 pb-2.5"
        >
          <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] grid-rows-2 sm:grid-cols-[repeat(30,minmax(0,1fr))] sm:grid-rows-1 gap-x-1 gap-y-2.5 sm:gap-1.5 items-end h-36 sm:h-24">
            {juzSummaries.map((juz) => {
              const memH = Math.max(juz.memorizedPct > 0 ? 8 : 3, juz.memorizedPct);
              const fluentH = juz.fluentPct;
              return (
                <button
                  key={juz.juzNumber}
                  type="button"
                  onClick={() =>
                    onOpenJuzInChecklist(juz.juzNumber, juz.startPage)
                  }
                  title={t.progressTab.barTitle(
                    juz.juzNumber,
                    juz.memorizedCount,
                    juz.totalPages,
                    juz.memorizedPct
                  )}
                  aria-label={t.progressTab.barAria(juz.juzNumber, juz.memorizedPct)}
                  className="group relative flex h-full flex-col justify-end items-center cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A1D24] rounded"
                >
                  <div className="relative w-full flex-1 flex items-end overflow-hidden rounded-t bg-[#E7DEC8]/80">
                    {/* Memorized height */}
                    <div
                      className={`w-full rounded-t transition-all duration-300 ${
                        juz.memorizedCount > 0
                          ? 'bg-[#4A1D24] group-hover:bg-[#6A2832]'
                          : 'bg-[#D8CBB8]/55'
                      }`}
                      style={{ height: `${memH}%` }}
                    />
                    {/* Fluent overlay bar */}
                    {fluentH > 0 && (
                      <div
                        className="absolute inset-x-0 bottom-0 rounded-t bg-[#9A7B2C]/85 transition-all duration-300"
                        style={{ height: `${fluentH}%` }}
                      />
                    )}
                  </div>
                  <span className="mt-1 text-[9px] font-semibold text-[#6A5A5F] tabular-nums leading-none">
                    {juz.juzNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 30-Juz Detailed Progress Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {juzSummaries.map((juz) => {
            const isComplete = juz.memorizedCount >= juz.totalPages;
            return (
              <div
                key={juz.juzNumber}
                className={`rounded-2xl border p-3 transition-colors space-y-2 ${
                  isComplete
                    ? 'border-[#2D6A4F]/35 bg-[#2D6A4F]/5'
                    : 'border-[#D8CBB8]/80 bg-white/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenJuzInChecklist(juz.juzNumber, juz.startPage)
                    }
                    className="flex items-baseline gap-2 text-start min-w-0 cursor-pointer hover:opacity-80"
                  >
                    <span className="text-sm font-bold text-[#4A1D24] tabular-nums">
                      {t.juzGroup.juzTitle(juz.juzNumber)}
                    </span>
                    <span className="text-[11px] text-[#6A5A5F] tabular-nums">
                      {t.juzGroup.pageRange(juz.startPage, juz.endPage)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenMushafPage(juz.startPage)}
                    aria-label={t.progressTab.openMushafAria(juz.juzNumber)}
                    title={t.progressTab.openMushafTitle(juz.juzNumber)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#D8CBB8] bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A1D24] hover:bg-[#EFE7D6] active:scale-95 cursor-pointer shrink-0"
                  >
                    <BookOpen className="h-3 w-3 text-[#8E6F2C]" />
                    <span>{t.progressTab.mushafBtn}</span>
                  </button>
                </div>

                {/* Dual progress bar (Memorized base + Fluent overlay) */}
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#EAE0D0]">
                  <div
                    className="h-full rounded-full bg-[#4A1D24] transition-all duration-300"
                    style={{ width: `${juz.memorizedPct}%` }}
                  />
                  {juz.fluentPct > 0 && (
                    <div
                      className="absolute inset-y-0 start-0 rounded-full bg-[#9A7B2C] transition-all duration-300"
                      style={{ width: `${juz.fluentPct}%` }}
                    />
                  )}
                </div>

                {/* Unboxed clean metadata */}
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A4A4F] tabular-nums">
                  <span>
                    {t.progressTab.memorizedFraction(
                      juz.memorizedCount,
                      juz.totalPages
                    )}{' '}
                    ·{' '}
                    {t.progressTab.fluentFraction(
                      juz.fluentCount,
                      juz.totalPages
                    )}
                  </span>
                  <span className="font-semibold text-[#4A1D24]">
                    {juz.memorizedPct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
