import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  HardDrive,
  Loader2,
  Pause,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ALL_SURAHS,
  getSurahDisplayName,
  normalizeSearchText,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CONTEMPORARY_QARIS,
  DEFAULT_QARI_ID,
  getAvailableSurahsForQari,
  getQariById,
  isSurahAvailableForQari,
  LEGENDARY_QARIS,
} from '../data/qaris';
import { formatStorageSize } from '../lib/mushafOfflineDb';
import {
  JUZ_SURAH_MAP,
  murottalOfflineManager,
  OFFLINE_TAFSIR_EDITION_MAP,
  OFFLINE_TAFSIR_EDITIONS,
  tafsirOfflineManager,
  type MurottalOfflineSnapshot,
  type OfflineTafsirEditionKey,
  type TafsirOfflineSnapshot,
} from '../lib/offlineMediaDb';
import { useProAccess } from '../lib/proAccess';

interface OfflineMediaDownloadsSectionProps {
  isOnline: boolean;
  isDrawerOpen: boolean;
  forcedTab?: 'murottal' | 'tafsir' | null;
  singleMode?: 'murottal' | 'tafsir';
  userEmail?: string | null;
  onRequirePro?: (contextMessage?: string) => void;
}

const JUZ_30_SURAHS = Array.from({ length: 37 }, (_, i) => 78 + i);
const POPULAR_SURAHS = [1, 18, 36, 55, 56, 67];

export const OfflineMediaDownloadsSection: React.FC<
  OfflineMediaDownloadsSectionProps
> = ({
  isOnline,
  isDrawerOpen,
  forcedTab = null,
  singleMode,
  userEmail,
  onRequirePro,
}) => {
  const { t } = useLanguage();
  const { canAccessFeature } = useProAccess(userEmail);
  const [activeTab, setActiveTab] = useState<'murottal' | 'tafsir'>(
    singleMode ?? forcedTab ?? 'murottal'
  );

  useEffect(() => {
    if (singleMode) {
      setActiveTab(singleMode);
    } else if (forcedTab) {
      setActiveTab(forcedTab);
    }
  }, [forcedTab, singleMode]);

  const effectiveTab = singleMode ?? activeTab;

  // Murottal offline state
  const [murottalState, setMurottalState] = useState<MurottalOfflineSnapshot>(
    () => murottalOfflineManager.getSnapshot()
  );
  const [selectedQariId, setSelectedQariId] = useState<string>(DEFAULT_QARI_ID);

  useEffect(() => {
    if (!canAccessFeature('qari', { qariId: selectedQariId })) {
      setSelectedQariId(DEFAULT_QARI_ID);
    }
  }, [canAccessFeature, selectedQariId]);
  const [murottalSearch, setMurottalSearch] = useState('');
  const [selectedMurottalSurahs, setSelectedMurottalSurahs] = useState<
    Set<number>
  >(new Set());
  const [isMurottalListExpanded, setIsMurottalListExpanded] = useState(false);

  // Tafsir offline state
  const [tafsirState, setTafsirState] = useState<TafsirOfflineSnapshot>(() =>
    tafsirOfflineManager.getSnapshot()
  );
  const [selectedKitabs, setSelectedKitabs] = useState<
    OfflineTafsirEditionKey[]
  >(['mukhtasar']);
  const [tafsirScope, setTafsirScope] = useState<'surah' | 'juz' | 'full'>(
    'juz'
  );
  const [tafsirSearch, setTafsirSearch] = useState('');
  const [selectedTafsirSurahs, setSelectedTafsirSurahs] = useState<Set<number>>(
    new Set()
  );

  useEffect(() => {
    const unsubMurottal = murottalOfflineManager.subscribe(setMurottalState);
    const unsubTafsir = tafsirOfflineManager.subscribe(setTafsirState);
    return () => {
      unsubMurottal();
      unsubTafsir();
    };
  }, []);

  useEffect(() => {
    if (isDrawerOpen) {
      void murottalOfflineManager.refreshStats();
      void tafsirOfflineManager.refreshStats();
    }
  }, [isDrawerOpen]);

  const activeQari = getQariById(selectedQariId);
  const availableQariSurahs = useMemo(
    () => getAvailableSurahsForQari(activeQari),
    [activeQari]
  );
  const downloadedQariSurahs = useMemo(
    () => new Set(murottalState.downloadedByQari[activeQari.id] ?? []),
    [murottalState.downloadedByQari, activeQari.id]
  );

  const filteredMurottalSurahs = useMemo(() => {
    const q = normalizeSearchText(murottalSearch);
    return ALL_SURAHS.filter((s) => {
      if (!isSurahAvailableForQari(activeQari, s.n)) return false;
      if (!q) return true;
      return (
        String(s.n) === q ||
        normalizeSearchText(s.id).includes(q) ||
        normalizeSearchText(s.en).includes(q)
      );
    });
  }, [activeQari, murottalSearch]);

  const filteredTafsirSurahs = useMemo(() => {
    const q = normalizeSearchText(tafsirSearch);
    if (!q) return ALL_SURAHS;
    return ALL_SURAHS.filter(
      (s) =>
        String(s.n) === q ||
        normalizeSearchText(s.id).includes(q) ||
        normalizeSearchText(s.en).includes(q)
    );
  }, [tafsirSearch]);

  const isMurottalDownloading = murottalState.status === 'downloading';
  const isTafsirDownloading = tafsirState.status === 'downloading';

  const murottalProgressPct =
    murottalState.totalFiles > 0
      ? Math.min(
          100,
          Math.round(
            (murottalState.completedFiles / murottalState.totalFiles) * 100
          )
        )
      : 0;

  const tafsirProgressPct =
    tafsirState.totalTasks > 0
      ? Math.min(
          100,
          Math.round(
            (tafsirState.completedTasks / tafsirState.totalTasks) * 100
          )
        )
      : 0;

  const toggleMurottalSurahSelect = (surahId: number) => {
    setSelectedMurottalSurahs((prev) => {
      const next = new Set(prev);
      if (next.has(surahId)) next.delete(surahId);
      else next.add(surahId);
      return next;
    });
  };

  const toggleTafsirSurahSelect = (surahId: number) => {
    setSelectedTafsirSurahs((prev) => {
      const next = new Set(prev);
      if (next.has(surahId)) next.delete(surahId);
      else next.add(surahId);
      return next;
    });
  };

  const toggleKitabSelection = (kitab: OfflineTafsirEditionKey) => {
    setSelectedKitabs((prev) => {
      if (prev.includes(kitab)) {
        if (prev.length === 1) return prev; // Keep at least 1 selected
        return prev.filter((k) => k !== kitab);
      }
      return [...prev, kitab];
    });
  };

  const totalOfflineMediaBytes =
    murottalState.totalBytes + tafsirState.totalBytes;

  return (
    <section
      aria-label={
        singleMode === 'murottal'
          ? t.offlineMedia.tabMurottal
          : singleMode === 'tafsir'
          ? t.offlineMedia.tabTafsir
          : t.offlineMedia.sectionTitle
      }
      className={singleMode ? '' : 'space-y-2.5'}
    >
      {!singleMode && (
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[#8C6D33]">
            {t.offlineMedia.sectionTitle}
          </h3>
          <span className="text-[11px] font-semibold text-[#6A5A5F] tabular-nums">
            {t.offlineMedia.totalStorage(
              formatStorageSize(totalOfflineMediaBytes)
            )}
          </span>
        </div>
      )}

      <div
        className={
          singleMode
            ? 'rounded-2xl border border-[#CDB89E]/70 bg-[#FAF6EE]/85 backdrop-blur-xl p-3.5 shadow-xs space-y-3'
            : 'rounded-2xl border border-[#CDB89E]/70 bg-white/85 p-3.5 shadow-xs space-y-3'
        }
      >
        {/* Segmented Switch: Murottal | Tafsir (hidden when singleMode is set) */}
        {!singleMode && (
          <div
            role="tablist"
            aria-label={t.offlineMedia.sectionTitle}
            className="grid grid-cols-2 gap-1 rounded-xl bg-[#EAE0D0] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'murottal'}
              onClick={() => setActiveTab('murottal')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                effectiveTab === 'murottal'
                  ? 'bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                  : 'text-[#4A0E17]/80 hover:bg-white/60'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              <span>{t.offlineMedia.tabMurottal}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'tafsir'}
              onClick={() => setActiveTab('tafsir')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                effectiveTab === 'tafsir'
                  ? 'bg-[#4A0E17] text-[#FAF6EE] shadow-xs'
                  : 'text-[#4A0E17]/80 hover:bg-white/60'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{t.offlineMedia.tabTafsir}</span>
            </button>
          </div>
        )}

        {/* =================================================================
         * TAB 1: MUROTTAL AUDIO OFFLINE
         * ================================================================= */}
        {effectiveTab === 'murottal' ? (
          <div className="space-y-3">
            {/* Summary Row */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAE0D0] text-[#4A0E17]">
                  <HardDrive className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#2D1A1F] tabular-nums">
                    {murottalState.totalSurahPackages}{' '}
                    {t.offlineMedia.murottalSavedPackages}
                  </p>
                  <p className="text-[11px] text-[#6A5A5F] tabular-nums">
                    {t.offlineMedia.audioSizeLabel(
                      formatStorageSize(murottalState.totalBytes)
                    )}
                  </p>
                </div>
              </div>
              {murottalState.totalSurahPackages > 0 && !isMurottalDownloading && (
                <button
                  type="button"
                  onClick={() => void murottalOfflineManager.clearAll()}
                  title={t.edgeMenu.clearOfflineTitle}
                  aria-label={t.edgeMenu.clearOfflineAria}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/8 text-[#8B1E24] hover:bg-[#8B1E24]/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Grouped Reciter Select */}
            <div className="space-y-1">
              <select
                id="offline-murottal-qari-select"
                value={selectedQariId}
                aria-label={t.offlineMedia.qariSelectAria}
                onChange={(e) => {
                  const nextId = e.target.value;
                  if (!canAccessFeature('qari', { qariId: nextId })) {
                    onRequirePro?.(t.proModal.benefit5Title);
                    return;
                  }
                  setSelectedQariId(nextId);
                  setSelectedMurottalSurahs(new Set());
                }}
                className="w-full min-h-[38px] rounded-xl border border-[#CDB89E] bg-[#FAF6EE] px-2.5 py-1.5 text-xs font-semibold text-[#2D1A1F] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
              >
                <optgroup label={t.audioPlayer.legendaryGroup}>
                  {LEGENDARY_QARIS.map((q) => {
                    const savedCount =
                      murottalState.downloadedByQari[q.id]?.length ?? 0;
                    const maxCount = getAvailableSurahsForQari(q).length;
                    const isLocked = !canAccessFeature('qari', { qariId: q.id });
                    return (
                      <option key={q.id} value={q.id}>
                        {q.name} ({savedCount}/{maxCount})
                        {isLocked ? ` · ${t.checklist.proBadge}` : ''}
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label={t.audioPlayer.contemporaryGroup}>
                  {CONTEMPORARY_QARIS.map((q) => {
                    const savedCount =
                      murottalState.downloadedByQari[q.id]?.length ?? 0;
                    const maxCount = getAvailableSurahsForQari(q).length;
                    const isLocked = !canAccessFeature('qari', { qariId: q.id });
                    return (
                      <option key={q.id} value={q.id}>
                        {q.name} ({savedCount}/{maxCount})
                        {isLocked ? ` · ${t.checklist.proBadge}` : ''}
                      </option>
                    );
                  })}
                </optgroup>
              </select>
              {downloadedQariSurahs.size > 0 && !isMurottalDownloading && (
                <div className="flex justify-end text-[11px] pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      void murottalOfflineManager.deleteQariAll(activeQari.id)
                    }
                    className="font-semibold text-[#8B1E24] hover:underline cursor-pointer"
                  >
                    {t.offlineMedia.clearQariBtn}
                  </button>
                </div>
              )}
            </div>

            {/* Active Murottal Download Progress */}
            {isMurottalDownloading && (
              <div className="rounded-xl border border-[#4A0E17]/20 bg-[#FAF6EE] p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4A0E17]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                    <span className="truncate">
                      {t.offlineMedia.downloadingTitle(
                        murottalState.activeSurahId
                          ? getSurahDisplayName(murottalState.activeSurahId) ||
                              `${t.card.surahPrefix} ${murottalState.activeSurahId}`
                          : '...'
                      )}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    {murottalProgressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3D8C5]">
                  <div
                    className="h-full rounded-full bg-[#4A0E17] transition-all duration-300"
                    style={{ width: `${murottalProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-[#6A5A5F] tabular-nums">
                  <span>
                    {t.offlineMedia.surahProgressCount(
                      murottalState.completedSurahs,
                      murottalState.totalSurahs
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => murottalOfflineManager.pauseDownload()}
                    className="inline-flex items-center gap-1 font-bold text-[#4A0E17] hover:underline cursor-pointer"
                  >
                    <Pause className="h-3 w-3" />
                    <span>{t.offlineMedia.pauseBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {murottalState.errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/8 px-2.5 py-2 text-[11px] font-medium text-[#8B1E24]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{murottalState.errorMessage}</span>
              </div>
            )}

            {/* Compact Uniform Download Actions */}
            <div className="space-y-1.5">
              {/* Row 1: 2-Column Grid for Juz 30 & Surat Pilihan */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!isOnline || isMurottalDownloading}
                  onClick={() =>
                    void murottalOfflineManager.downloadSurahs(
                      activeQari.id,
                      JUZ_30_SURAHS
                    )
                  }
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-[#CDB89E] bg-[#FAF6EE] px-2.5 py-1.5 text-[11px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.offlineMedia.juz30Tag}</span>
                </button>

                <button
                  type="button"
                  disabled={!isOnline || isMurottalDownloading}
                  onClick={() =>
                    void murottalOfflineManager.downloadSurahs(
                      activeQari.id,
                      POPULAR_SURAHS
                    )
                  }
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-[#CDB89E] bg-[#FAF6EE] px-2.5 py-1.5 text-[11px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.offlineMedia.selectedSurahsTag}</span>
                </button>
              </div>

              {/* Row 2: Pilih & Kelola Per Surat */}
              <button
                type="button"
                onClick={() => setIsMurottalListExpanded((prev) => !prev)}
                className="flex w-full min-h-[36px] items-center justify-between gap-2 rounded-xl border border-[#CDB89E] bg-[#FAF6EE] px-3 py-1.5 text-[11px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {t.offlineMedia.managePerSurahBtn} ({availableQariSurahs.length})
                </span>
                <span className="shrink-0 text-[#8C6D33]">
                  {isMurottalListExpanded
                    ? t.offlineMedia.closeListLabel
                    : t.offlineMedia.openListLabel}
                </span>
              </button>

              {isMurottalListExpanded && (
                <div className="space-y-2 pt-0.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C6D33]" />
                    <input
                      type="search"
                      value={murottalSearch}
                      onChange={(e) => setMurottalSearch(e.target.value)}
                      placeholder={t.offlineMedia.searchSurahPlaceholder}
                      className="w-full rounded-xl border border-[#CDB89E] bg-[#FAF6EE] py-1.5 ps-8 pe-3 text-xs text-[#2D1A1F] placeholder:text-[#8E7B68] focus:border-[#4A0E17] focus:outline-none"
                    />
                  </div>

                  {selectedMurottalSurahs.size > 0 && (
                    <button
                      type="button"
                      disabled={!isOnline || isMurottalDownloading}
                      onClick={() => {
                        const targets = Array.from(selectedMurottalSurahs);
                        setSelectedMurottalSurahs(new Set());
                        void murottalOfflineManager.downloadSurahs(
                          activeQari.id,
                          targets
                        );
                      }}
                      className="flex w-full min-h-[34px] items-center justify-center gap-1.5 rounded-xl bg-[#2D6A4F] px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        {t.offlineMedia.downloadSelectedSurahs(
                          selectedMurottalSurahs.size
                        )}
                      </span>
                    </button>
                  )}

                  <div className="max-h-52 overflow-y-auto divide-y divide-[#EFE7D6] rounded-xl border border-[#E3D8C5] bg-[#FFFDFA]">
                    {filteredMurottalSurahs.map((surah) => {
                      const isSaved = downloadedQariSurahs.has(surah.n);
                      const bytes =
                        murottalState.bytesBySurahKey[
                          `${activeQari.id}:${surah.n}`
                        ] ?? 0;
                      const isChecked = selectedMurottalSurahs.has(surah.n);

                      return (
                        <div
                          key={surah.n}
                          className="flex items-center justify-between gap-2 px-2.5 py-2"
                        >
                          <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                            {!isSaved ? (
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  toggleMurottalSurahSelect(surah.n)
                                }
                                className="h-3.5 w-3.5 rounded accent-[#4A0E17]"
                              />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E5E33]" />
                            )}
                            <span className="truncate text-xs font-semibold text-[#2D1A1F]">
                              {surah.n}. {getSurahDisplayName(surah.n) || surah.id}
                            </span>
                          </label>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSaved ? (
                              <>
                                <span className="text-[10px] font-semibold text-[#1E5E33] tabular-nums">
                                  {formatStorageSize(bytes)}
                                </span>
                                <button
                                  type="button"
                                  disabled={isMurottalDownloading}
                                  onClick={() =>
                                    void murottalOfflineManager.deleteSurah(
                                      activeQari.id,
                                      surah.n
                                    )
                                  }
                                  aria-label={`${t.offlineMedia.deleteItemAria} ${getSurahDisplayName(surah.n) || surah.id}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8B1E24] hover:bg-[#8B1E24]/10 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={!isOnline || isMurottalDownloading}
                                onClick={() =>
                                  void murottalOfflineManager.downloadSurahs(
                                    activeQari.id,
                                    [surah.n]
                                  )
                                }
                                aria-label={`${t.offlineMedia.downloadBtn} ${getSurahDisplayName(surah.n) || surah.id}`}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#CDB89E] bg-[#FAF6EE] px-2 text-[10px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-45 cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                <span>{t.offlineMedia.downloadBtn}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Row 3: Primary Unduh Semua Button */}
              <button
                type="button"
                disabled={
                  !isOnline ||
                  isMurottalDownloading ||
                  downloadedQariSurahs.size >= availableQariSurahs.length
                }
                onClick={() =>
                  void murottalOfflineManager.downloadAllForQari(activeQari.id)
                }
                className="btn-liquid-maroon flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#FDFBF7] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {downloadedQariSurahs.size >= availableQariSurahs.length
                    ? t.offlineMedia.allQariSurahsSaved(availableQariSurahs.length)
                    : t.offlineMedia.downloadAllRemaining(
                        availableQariSurahs.length - downloadedQariSurahs.size
                      )}
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* =================================================================
           * TAB 2: TAFSIR OFFLINE (14 EDITIONS · PER SURAH / JUZ / FULL)
           * ================================================================= */
          <div className="space-y-3">
            {/* Summary Row */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAE0D0] text-[#4A0E17]">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#2D1A1F] tabular-nums">
                    {tafsirState.totalPackages} {t.offlineMedia.tafsirSavedPackages}
                  </p>
                  <p className="text-[11px] text-[#6A5A5F] tabular-nums">
                    {t.offlineMedia.tafsirSizeLabel(
                      formatStorageSize(tafsirState.totalBytes)
                    )}
                  </p>
                </div>
              </div>
              {tafsirState.totalPackages > 0 && !isTafsirDownloading && (
                <button
                  type="button"
                  onClick={() => void tafsirOfflineManager.clearAll()}
                  title={t.offlineMedia.clearAllTafsirBtn}
                  aria-label={t.offlineMedia.clearAllTafsirBtn}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/8 text-[#8B1E24] hover:bg-[#8B1E24]/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Edition Multi-Selector (4 Primary + 10 Core Languages) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[#4A0E17]">
                  {t.offlineMedia.selectEditionLabel} ({selectedKitabs.length}/
                  {OFFLINE_TAFSIR_EDITIONS.length})
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedKitabs(
                        OFFLINE_TAFSIR_EDITIONS.filter(
                          (e) => e.group === 'core10'
                        ).map((e) => e.key)
                      )
                    }
                    className="rounded-lg border border-[#CDB89E] bg-[#FAF6EE] px-2 py-0.5 text-[10px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] cursor-pointer"
                  >
                    {t.offlineMedia.selectAll10Btn}
                  </button>
                  {selectedKitabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSelectedKitabs(['mukhtasar'])}
                      className="rounded-lg border border-[#E3D8C5] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#6A5A5F] hover:text-[#4A0E17] cursor-pointer"
                    >
                      {t.offlineMedia.resetBtn}
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto pe-0.5 space-y-2.5">
                {(
                  [
                    {
                      group: 'primary' as const,
                      heading: t.offlineMedia.primaryGroupLabel,
                    },
                    {
                      group: 'core10' as const,
                      heading: t.offlineMedia.core10GroupLabel,
                    },
                  ] as const
                ).map((section) => {
                  const items = OFFLINE_TAFSIR_EDITIONS.filter(
                    (e) => e.group === section.group
                  );
                  return (
                    <div key={section.group} className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8C6D33] px-0.5">
                        {section.heading} ({items.length})
                      </p>
                      <div className="space-y-1">
                        {items.map((edition) => {
                          const checked = selectedKitabs.includes(edition.key);
                          const savedCount =
                            tafsirState.downloadedByKitab[edition.key]
                              ?.length ?? 0;
                          const savedBytes =
                            tafsirState.bytesByKitab[edition.key] ?? 0;

                          return (
                            <div
                              key={edition.key}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                                checked
                                  ? 'border-[#4A0E17]/40 bg-[#FAF6EE]'
                                  : 'border-[#E3D8C5] bg-[#FFFDFA]'
                              }`}
                            >
                              <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    toggleKitabSelection(edition.key)
                                  }
                                  className="h-3.5 w-3.5 shrink-0 rounded accent-[#4A0E17]"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#2D1A1F]">
                                    {edition.shortTitle}{' '}
                                    <span className="text-[10px] font-semibold text-[#8C6D33]">
                                      · {edition.langLabel}
                                    </span>
                                  </p>
                                  <p className="truncate text-[10px] text-[#6A5A5F] tabular-nums">
                                    {savedCount}/114 ·{' '}
                                    {formatStorageSize(savedBytes)}
                                  </p>
                                </div>
                              </label>

                              {savedCount > 0 && !isTafsirDownloading && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void tafsirOfflineManager.deleteEdition(
                                      edition.key
                                    )
                                  }
                                  aria-label={`${t.offlineMedia.deleteItemAria} ${edition.shortTitle}`}
                                  title={`${t.offlineMedia.deleteItemAria} ${edition.shortTitle}`}
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#8B1E24] hover:bg-[#8B1E24]/10 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Tafsir Download Progress */}
            {isTafsirDownloading && (
              <div className="rounded-xl border border-[#4A0E17]/20 bg-[#FAF6EE] p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4A0E17]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                    <span className="truncate">
                      {tafsirState.activeKitab
                        ? OFFLINE_TAFSIR_EDITION_MAP[tafsirState.activeKitab]
                            .shortTitle
                        : t.offlineMedia.tabTafsir}{' '}
                      ·{' '}
                      {tafsirState.activeSurahId
                        ? getSurahDisplayName(tafsirState.activeSurahId) ||
                          `${t.card.surahPrefix} ${tafsirState.activeSurahId}`
                        : ''}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    {tafsirProgressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3D8C5]">
                  <div
                    className="h-full rounded-full bg-[#2D6A4F] transition-all duration-300"
                    style={{ width: `${tafsirProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-[#6A5A5F] tabular-nums">
                  <span>
                    {t.offlineMedia.itemProgressCount(
                      tafsirState.completedTasks,
                      tafsirState.totalTasks
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => tafsirOfflineManager.pauseDownload()}
                    className="inline-flex items-center gap-1 font-bold text-[#4A0E17] hover:underline cursor-pointer"
                  >
                    <Pause className="h-3 w-3" />
                    <span>{t.offlineMedia.pauseBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {tafsirState.errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#8B1E24]/25 bg-[#8B1E24]/8 px-2.5 py-2 text-[11px] font-medium text-[#8B1E24]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{tafsirState.errorMessage}</span>
              </div>
            )}

            {/* Scope Switch: Per Juz | Per Surat | Penuh */}
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFE7D6] p-1">
              {(
                [
                  { id: 'juz', label: t.offlineMedia.scopeJuz },
                  { id: 'surah', label: t.offlineMedia.scopeSurah },
                  { id: 'full', label: t.offlineMedia.scopeFull },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTafsirScope(tab.id)}
                  className={`min-h-[30px] rounded-lg px-2 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    tafsirScope === tab.id
                      ? 'bg-white text-[#4A0E17] shadow-2xs'
                      : 'text-[#5B4C3E] hover:text-[#4A0E17]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {tafsirScope === 'juz' && (
              <div className="space-y-1.5">
                <p className="text-[11px] text-[#6A5A5F]">
                  {t.offlineMedia.scopeJuzHint}
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 30 }, (_, idx) => {
                    const juzNum = idx + 1;
                    const allSelectedKitabsSaved = selectedKitabs.every((k) =>
                      tafsirOfflineManager.isJuzDownloaded(k, juzNum)
                    );
                    const surahCount = JUZ_SURAH_MAP[juzNum]?.length ?? 0;

                    return (
                      <button
                        key={juzNum}
                        type="button"
                        disabled={
                          (!isOnline && !allSelectedKitabsSaved) ||
                          isTafsirDownloading
                        }
                        onClick={() => {
                          if (!allSelectedKitabsSaved) {
                            void tafsirOfflineManager.downloadJuz(
                              selectedKitabs,
                              juzNum
                            );
                          }
                        }}
                        title={`${t.offlineMedia.juzScopeLabel(juzNum)} (${surahCount})`}
                        className={`inline-flex min-h-[34px] items-center justify-center gap-0.5 rounded-xl border text-[11px] font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-45 ${
                          allSelectedKitabsSaved
                            ? 'border-[#2D6A4F]/40 bg-[#2D6A4F]/12 text-[#1E5E33]'
                            : 'border-[#CDB89E] bg-[#FAF6EE] text-[#4A0E17] hover:bg-[#EFE7D6]'
                        }`}
                      >
                        {allSelectedKitabsSaved && (
                          <Check className="h-3 w-3 shrink-0" />
                        )}
                        <span>{juzNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {tafsirScope === 'surah' && (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C6D33]" />
                  <input
                    type="search"
                    value={tafsirSearch}
                    onChange={(e) => setTafsirSearch(e.target.value)}
                    placeholder={t.offlineMedia.searchSurahPlaceholder}
                    className="w-full rounded-xl border border-[#CDB89E] bg-[#FAF6EE] py-1.5 ps-8 pe-3 text-xs text-[#2D1A1F] placeholder:text-[#8E7B68] focus:border-[#4A0E17] focus:outline-none"
                  />
                </div>

                {selectedTafsirSurahs.size > 0 && (
                  <button
                    type="button"
                    disabled={!isOnline || isTafsirDownloading}
                    onClick={() => {
                      const targets = Array.from(selectedTafsirSurahs);
                      setSelectedTafsirSurahs(new Set());
                      void tafsirOfflineManager.downloadTafsir(
                        selectedKitabs,
                        targets
                      );
                    }}
                    className="flex w-full min-h-[34px] items-center justify-center gap-1.5 rounded-xl bg-[#2D6A4F] px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {t.offlineMedia.downloadSelectedSurahs(
                        selectedTafsirSurahs.size
                      )}{' '}
                      ({selectedKitabs.length})
                    </span>
                  </button>
                )}

                <div className="max-h-52 overflow-y-auto divide-y divide-[#EFE7D6] rounded-xl border border-[#E3D8C5] bg-[#FFFDFA]">
                  {filteredTafsirSurahs.map((surah) => {
                    const isAllSaved = selectedKitabs.every((k) =>
                      tafsirOfflineManager.isSurahDownloaded(k, surah.n)
                    );
                    const isChecked = selectedTafsirSurahs.has(surah.n);
                    const displaySurahName =
                      getSurahDisplayName(surah.n) || surah.id;

                    return (
                      <div
                        key={surah.n}
                        className="flex items-center justify-between gap-2 px-2.5 py-2"
                      >
                        <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                          {!isAllSaved ? (
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleTafsirSurahSelect(surah.n)}
                              className="h-3.5 w-3.5 rounded accent-[#4A0E17]"
                            />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E5E33]" />
                          )}
                          <span className="truncate text-xs font-semibold text-[#2D1A1F]">
                            {surah.n}. {displaySurahName}
                          </span>
                        </label>

                        <div className="flex items-center gap-1 shrink-0">
                          {isAllSaved ? (
                            <button
                              type="button"
                              disabled={isTafsirDownloading}
                              onClick={async () => {
                                for (const k of selectedKitabs) {
                                  await tafsirOfflineManager.deleteSurah(
                                    k,
                                    surah.n
                                  );
                                }
                              }}
                              aria-label={`${t.offlineMedia.deleteItemAria} ${displaySurahName}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8B1E24] hover:bg-[#8B1E24]/10 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!isOnline || isTafsirDownloading}
                              onClick={() =>
                                void tafsirOfflineManager.downloadTafsir(
                                  selectedKitabs,
                                  [surah.n]
                                )
                              }
                              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#CDB89E] bg-[#FAF6EE] px-2 text-[10px] font-bold text-[#4A0E17] hover:bg-[#EFE7D6] disabled:opacity-45 cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>{t.offlineMedia.downloadBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tafsirScope === 'full' && (
              <div className="space-y-2">
                <p className="text-[11px] leading-relaxed text-[#6A5A5F]">
                  {t.offlineMedia.scopeFullHint}
                </p>
                <button
                  type="button"
                  disabled={!isOnline || isTafsirDownloading}
                  onClick={() =>
                    void tafsirOfflineManager.downloadFullEditions(
                      selectedKitabs
                    )
                  }
                  className="btn-liquid-maroon flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#FDFBF7] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {t.offlineMedia.downloadFull114Btn(selectedKitabs.length)}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
