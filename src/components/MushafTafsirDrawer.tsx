import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Globe,
  Layers,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import { getSurahDisplayName, SURAH_BY_NUM } from '../data/mushaf';
import {
  fetchKitabTafsir,
  getCachedKitabTafsir,
  getDefaultKitabForLanguage,
  type MushafKitabKey,
  type MushafKitabTafsirResult,
} from '../lib/ayahTafsir';
import {
  OFFLINE_TAFSIR_EDITIONS,
  tafsirOfflineManager,
  type OfflineTafsirEditionMeta,
  type OfflineTafsirLanguageCode,
} from '../lib/offlineMediaDb';
import { useLanguage } from '../i18n/LanguageContext';
import { APP_LANGUAGES, type AppLanguageCode } from '../i18n/types';

interface MushafTafsirDrawerProps {
  isOpen: boolean;
  surahId: number;
  ayahNumber: number;
  pageNumber: number;
  juzNumber: number;
  ayahArabicText?: string;
  onClose: () => void;
}

interface KitabConfig extends OfflineTafsirEditionMeta {
  order: number;
  isAppLangMatch?: boolean;
}

const BASE_KITAB_LIST: readonly OfflineTafsirEditionMeta[] =
  OFFLINE_TAFSIR_EDITIONS;

function buildPrioritizedKitabList(appLanguage: AppLanguageCode): KitabConfig[] {
  const primaryDefaultKey = getDefaultKitabForLanguage(appLanguage);
  const scored = BASE_KITAB_LIST.map((edition, idx) => {
    const isExactDefault = edition.key === primaryDefaultKey;
    const isLangMatch = edition.langCode === appLanguage;
    const priorityRank = isExactDefault ? 0 : isLangMatch ? 1 : 2;
    return {
      edition,
      priorityRank,
      originalIndex: idx,
      isLangMatch,
    };
  });

  scored.sort((a, b) => {
    if (a.priorityRank !== b.priorityRank) {
      return a.priorityRank - b.priorityRank;
    }
    return a.originalIndex - b.originalIndex;
  });

  return scored.map((item, idx) => ({
    ...item.edition,
    order: idx + 1,
    isAppLangMatch: item.isLangMatch,
  }));
}

const LANGUAGE_COUNT_MAP: Record<OfflineTafsirLanguageCode, number> = (() => {
  const counts = {} as Record<OfflineTafsirLanguageCode, number>;
  for (const cfg of BASE_KITAB_LIST) {
    counts[cfg.langCode] = (counts[cfg.langCode] ?? 0) + 1;
  }
  return counts;
})();

const RECOMMENDED_SECTION_LABEL: Record<AppLanguageCode, string> = {
  id: 'Pilihan Utama (Sesuai Bahasa Aplikasi)',
  en: 'Top Choice (Matches App Language)',
  ar: 'الخيار الأول (المطابق للغة التطبيق)',
  ff: 'Suɓngo Arannde (Ɗemngal Jaaɓnirgal)',
  fr: 'Choix Principal (Langue de l’Application)',
  th: 'ตัวเลือกอันดับแรก (ตามภาษาของแอป)',
  ms: 'Pilihan Utama (Mengikut Bahasa Aplikasi)',
  tl: 'Pangunahing Pagpipilian (Wika ng App)',
  ja: '最優先タフスィール（アプリの言語）',
  zh: '首选注释（匹配应用语言）',
};

const OTHER_EDITIONS_SECTION_LABEL: Record<AppLanguageCode, string> = {
  id: 'Pilihan Kitab & Bahasa Lainnya',
  en: 'Other Tafsir Editions & Languages',
  ar: 'تفاسير ولغات أخرى',
  ff: 'Tafsiiruuji e Ɗemɗe Goɗɗe',
  fr: 'Autres Éditions et Langues',
  th: 'ตัฟซีรและภาษาอื่นๆ',
  ms: 'Pilihan Kitab & Bahasa Lain',
  tl: 'Iba Pang Edisyon ng Tafsir at Wika',
  ja: 'その他のタフスィールと言語',
  zh: '其他注释版本与语言',
};

interface KitabFetchState {
  loading: boolean;
  error: string | null;
  data: MushafKitabTafsirResult | null;
}

function createInitialOpenAccordions(
  appLanguage: AppLanguageCode,
  activeLang: 'all' | OfflineTafsirLanguageCode = 'all',
  activeEdition: 'all' | MushafKitabKey = 'all'
): Record<MushafKitabKey, boolean> {
  const defaultKey = getDefaultKitabForLanguage(appLanguage);
  const map = {} as Record<MushafKitabKey, boolean>;
  for (const cfg of BASE_KITAB_LIST) {
    if (activeEdition !== 'all') {
      map[cfg.key] = cfg.key === activeEdition;
    } else if (activeLang !== 'all') {
      map[cfg.key] = cfg.langCode === activeLang;
    } else {
      map[cfg.key] = cfg.key === defaultKey || cfg.langCode === appLanguage;
    }
  }
  return map;
}

function createInitialKitabStates(
  surahId?: number,
  ayahNumber?: number
): Record<MushafKitabKey, KitabFetchState> {
  const map = {} as Record<MushafKitabKey, KitabFetchState>;
  for (const cfg of BASE_KITAB_LIST) {
    map[cfg.key] = {
      loading: false,
      error: null,
      data:
        surahId && ayahNumber
          ? getCachedKitabTafsir(cfg.key, surahId, ayahNumber)
          : null,
    };
  }
  return map;
}

export const MushafTafsirDrawer: React.FC<MushafTafsirDrawerProps> = ({
  isOpen,
  surahId,
  ayahNumber,
  pageNumber,
  juzNumber,
  ayahArabicText,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const kitabList = useMemo(
    () => buildPrioritizedKitabList(language),
    [language]
  );

  const sortedAppLanguages = useMemo(() => {
    return [...APP_LANGUAGES].sort((a, b) => {
      if (a.code === language) return -1;
      if (b.code === language) return 1;
      return 0;
    });
  }, [language]);

  const [selectedLangFilter, setSelectedLangFilter] = useState<
    'all' | OfflineTafsirLanguageCode
  >('all');
  const [selectedEdition, setSelectedEdition] = useState<
    'all' | MushafKitabKey
  >('all');

  // Top kitab matching the active app language is open by default
  const [openAccordions, setOpenAccordions] = useState<
    Record<MushafKitabKey, boolean>
  >(() => createInitialOpenAccordions(language));

  const [kitabStates, setKitabStates] = useState<
    Record<MushafKitabKey, KitabFetchState>
  >(() => createInitialKitabStates());

  const activeTargetRef = useRef(`${surahId}:${ayahNumber}`);

  // Refresh cached states when opening a new ayah or switching app language
  useEffect(() => {
    activeTargetRef.current = `${surahId}:${ayahNumber}`;
    if (!isOpen) return;
    void tafsirOfflineManager.refreshStats();
    setOpenAccordions(
      createInitialOpenAccordions(language, selectedLangFilter, selectedEdition)
    );
    setKitabStates(createInitialKitabStates(surahId, ayahNumber));
  }, [isOpen, surahId, ayahNumber, language]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadKitab = useCallback(
    async (kitab: MushafKitabKey, forceRefresh = false) => {
      const requestTargetKey = `${surahId}:${ayahNumber}`;
      const cached = !forceRefresh
        ? getCachedKitabTafsir(kitab, surahId, ayahNumber)
        : null;
      if (cached && cached.isOffline) {
        setKitabStates((prev) => ({
          ...prev,
          [kitab]: { loading: false, error: null, data: cached },
        }));
        return;
      }

      setKitabStates((prev) => ({
        ...prev,
        [kitab]: { loading: true, error: null, data: cached ?? prev[kitab].data },
      }));

      try {
        const res = await fetchKitabTafsir(kitab, surahId, ayahNumber);
        if (activeTargetRef.current !== requestTargetKey) return;
        setKitabStates((prev) => ({
          ...prev,
          [kitab]: { loading: false, error: null, data: res },
        }));
      } catch (err) {
        if (activeTargetRef.current !== requestTargetKey) return;
        const message =
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : t.tafsirDrawer.loadErrorFallback;
        setKitabStates((prev) => ({
          ...prev,
          [kitab]: {
            loading: false,
            error: message,
            data: prev[kitab].data,
          },
        }));
      }
    },
    [surahId, ayahNumber, t.tafsirDrawer.loadErrorFallback]
  );

  // Auto-load any currently expanded kitab when drawer opens or toggles
  useEffect(() => {
    if (!isOpen) return;
    for (const cfg of kitabList) {
      if (openAccordions[cfg.key]) {
        const state = kitabStates[cfg.key];
        if (!state.data && !state.loading && !state.error) {
          void loadKitab(cfg.key);
        }
      }
    }
  }, [isOpen, openAccordions, kitabStates, loadKitab, kitabList]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const editionsForLanguage = useMemo(() => {
    if (selectedLangFilter === 'all') return kitabList;
    return kitabList.filter((k) => k.langCode === selectedLangFilter);
  }, [kitabList, selectedLangFilter]);

  const visibleKitabs = useMemo(() => {
    if (selectedEdition !== 'all') {
      const exact = editionsForLanguage.find((k) => k.key === selectedEdition);
      if (exact) return [exact];
    }
    return editionsForLanguage;
  }, [editionsForLanguage, selectedEdition]);

  const topAppLangKitabs = useMemo(
    () => visibleKitabs.filter((k) => k.langCode === language),
    [visibleKitabs, language]
  );

  const otherVisibleKitabs = useMemo(
    () => visibleKitabs.filter((k) => k.langCode !== language),
    [visibleKitabs, language]
  );

  if (!isOpen || typeof document === 'undefined') return null;

  const surahName =
    getSurahDisplayName(surahId) ||
    SURAH_BY_NUM[surahId]?.id ||
    `${t.card.surahPrefix} ${surahId}`;

  const getEmptyMessage = (kitab: KitabConfig): string => {
    if (kitab.key === 'mukhtasar') return t.tafsirDrawer.customEmptyMukhtasar;
    if (kitab.key === 'tabari') return t.tafsirDrawer.customEmptyTabari;
    if (kitab.key === 'wahidi') return t.tafsirDrawer.customEmptyWahidi;
    if (kitab.key === 'ibn_ashur') return t.tafsirDrawer.customEmptyIbnAshur;
    if (kitab.key === 'ar_mukhtasar') {
      return 'التفسير المختصر لهذه الآية غير متوفر حالياً.';
    }
    return t.tafsirDrawer.customEmptyGeneric(kitab.shortTitle);
  };

  const handleSelectLanguage = (code: 'all' | OfflineTafsirLanguageCode) => {
    setSelectedLangFilter(code);
    if (code === 'all') {
      setSelectedEdition('all');
      setOpenAccordions(createInitialOpenAccordions(language, 'all', 'all'));
      return;
    }

    const matching = kitabList.filter((k) => k.langCode === code);
    const nextEdition: 'all' | MushafKitabKey =
      matching.length === 1 ? matching[0].key : 'all';
    setSelectedEdition(nextEdition);
    setOpenAccordions((prev) => {
      const next = { ...prev };
      for (const cfg of kitabList) {
        if (cfg.langCode === code) {
          next[cfg.key] = true;
        }
      }
      return next;
    });
  };

  const handleSelectEdition = (value: 'all' | MushafKitabKey) => {
    setSelectedEdition(value);
    if (value === 'all') {
      setOpenAccordions(
        createInitialOpenAccordions(language, selectedLangFilter, 'all')
      );
      return;
    }

    setOpenAccordions((prev) => ({
      ...prev,
      [value]: true,
    }));
  };

  const handleToggleAccordion = (key: MushafKitabKey) => {
    setOpenAccordions((prev) => {
      const nextOpen = !prev[key];
      if (nextOpen) {
        const current = kitabStates[key];
        if (!current.data && !current.loading) {
          void loadKitab(key);
        }
      }
      return {
        ...prev,
        [key]: nextOpen,
      };
    });
  };

  const renderKitabAccordion = (kitab: KitabConfig) => {
    const isExpanded = openAccordions[kitab.key];
    const state = kitabStates[kitab.key];
    const isOfflineSaved =
      Boolean(state.data?.isOffline) ||
      tafsirOfflineManager.isSurahDownloaded(kitab.key, surahId);

    return (
      <section
        key={kitab.key}
        className="rounded-2xl border border-[#D8CBB8] bg-white/85 shadow-2xs overflow-hidden transition-colors"
      >
        <button
          type="button"
          onClick={() => handleToggleAccordion(kitab.key)}
          aria-expanded={isExpanded}
          className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition-colors cursor-pointer ${
            isExpanded
              ? 'bg-[#EFE6D5]/75 border-b border-[#D8CBB8]/70'
              : 'hover:bg-[#FAF6EB]'
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                isExpanded
                  ? 'bg-[#4A1D24] text-[#FAF6EB]'
                  : 'bg-[#E7DEC8] text-[#4A1D24]'
              }`}
            >
              {kitab.order}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs sm:text-sm font-bold text-[#241C15]">
                  {kitab.title}
                </span>
                <span className="text-[10.5px] font-semibold text-[#75581C]">
                  · {kitab.langLabel}
                </span>
                {isOfflineSaved && (
                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#1E5E33]">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>{t.tafsirDrawer.savedOfflineBadge}</span>
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-[#6B5A4D]">
                {kitab.subtitle}
              </p>
            </div>
          </div>

          <ChevronDown
            className={`h-4.5 w-4.5 shrink-0 text-[#4A1D24] transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isExpanded && (
          <div className="px-4 py-3.5 bg-[#FFFDFA]">
            {state.loading ? (
              <div className="space-y-2 py-1" aria-busy="true">
                <div className="h-3 w-full rounded bg-[#EAE0D0] animate-pulse" />
                <div className="h-3 w-11/12 rounded bg-[#EAE0D0] animate-pulse" />
                <div className="h-3 w-4/5 rounded bg-[#EAE0D0] animate-pulse" />
              </div>
            ) : state.error ? (
              <div className="flex flex-col items-start gap-2.5 py-1">
                <div className="flex items-start gap-2 text-xs text-[#8B2635]">
                  <WifiOff className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{state.error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadKitab(kitab.key, true)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#D8CBB8] bg-[#FAF6EB] px-3 text-xs font-semibold text-[#4A1D24] hover:bg-[#EFE7D6] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.tafsirDrawer.retryBtn}</span>
                </button>
              </div>
            ) : state.data?.status === 'empty' ||
              (state.data && state.data.paragraphs.length === 0) ? (
              <p className="text-xs sm:text-sm leading-relaxed text-[#6B5A4D] italic">
                {getEmptyMessage(kitab)}
              </p>
            ) : state.data ? (
              <div
                dir={kitab.dir}
                lang={kitab.langCode}
                className={
                  kitab.dir === 'rtl'
                    ? 'font-arabic text-right text-[17px] sm:text-[18px] leading-[1.95] text-[#241C15] space-y-3'
                    : 'text-left text-xs sm:text-sm leading-relaxed text-[#2F241D] space-y-2.5'
                }
              >
                {state.data.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.tafsirDrawer.titlePrefix} ${surahName} ${t.tafsirDrawer.ayahLabel(ayahNumber)}`}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#1F1215]/55 backdrop-blur-xs sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-xl max-h-[85dvh] flex-col rounded-t-3xl sm:rounded-3xl border border-[#D8CBB8] bg-[#FAF6EB] text-[#241C15] shadow-[0_-12px_40px_rgba(36,28,21,0.28)] overflow-hidden"
      >
        {/* Mobile grabber bar */}
        <div
          aria-hidden="true"
          className="flex justify-center pt-2.5 pb-1 sm:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-[#CDB89E]" />
        </div>

        {/* Drawer Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D8CBB8]/80 bg-[#F3ECE0] px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A1D24] text-[#FAF6EB] shadow-2xs">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm sm:text-base font-bold text-[#4A1D24]">
                {t.tafsirDrawer.titlePrefix} {surahName} ·{' '}
                {t.tafsirDrawer.ayahLabel(ayahNumber)}
              </h2>
              <p className="text-[11px] font-medium text-[#6B5A4D]">
                {t.tafsirDrawer.subtitleMeta(
                  pageNumber,
                  juzNumber,
                  kitabList.length
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.tafsirDrawer.closeAria}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8CBB8] bg-white/80 text-[#4A1D24] transition-colors hover:bg-[#EFE7D6] active:scale-95 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Language & Edition Selector Dropdowns + Top-Prioritized Quick Choice Bar */}
        <div className="shrink-0 border-b border-[#D8CBB8]/60 bg-[#F7F1E4] px-4 sm:px-5 py-2.5 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Language Dropdown (Active app language listed first) */}
            <div className="relative">
              <label
                htmlFor="tafsir-language-select"
                className="sr-only"
              >
                {t.tafsirDrawer.langSelectAria}
              </label>
              <Globe className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#75581C]" />
              <select
                id="tafsir-language-select"
                value={selectedLangFilter}
                onChange={(e) =>
                  handleSelectLanguage(
                    e.target.value as 'all' | OfflineTafsirLanguageCode
                  )
                }
                aria-label={t.tafsirDrawer.langSelectAria}
                className="w-full min-h-[38px] appearance-none rounded-xl border border-[#D8CBB8] bg-white/90 ps-8 pe-8 py-1.5 text-xs font-semibold text-[#4A1D24] shadow-2xs transition-colors hover:bg-[#FFFDFA] focus:border-[#4A1D24] focus:outline-none cursor-pointer"
              >
                <option value="all">
                  {t.tafsirDrawer.allLanguagesOption(kitabList.length)}
                </option>
                {sortedAppLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {t.tafsirDrawer.languageCountOption(
                      lang.nativeName,
                      LANGUAGE_COUNT_MAP[lang.code] ?? 1
                    )}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A1D24]" />
            </div>

            {/* Edition / Translation Dropdown (Active app language's tafsir listed at the very top) */}
            <div className="relative">
              <label
                htmlFor="tafsir-edition-select"
                className="sr-only"
              >
                {t.tafsirDrawer.editionSelectAria}
              </label>
              <Layers className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#75581C]" />
              <select
                id="tafsir-edition-select"
                value={selectedEdition}
                onChange={(e) =>
                  handleSelectEdition(
                    e.target.value as 'all' | MushafKitabKey
                  )
                }
                aria-label={t.tafsirDrawer.editionSelectAria}
                className="w-full min-h-[38px] appearance-none rounded-xl border border-[#D8CBB8] bg-white/90 ps-8 pe-8 py-1.5 text-xs font-semibold text-[#4A1D24] shadow-2xs transition-colors hover:bg-[#FFFDFA] focus:border-[#4A1D24] focus:outline-none cursor-pointer"
              >
                {selectedLangFilter === 'all' ? (
                  <>
                    <option value="all">
                      {t.tafsirDrawer.allEditionsOption}
                    </option>
                    <optgroup
                      label={`${RECOMMENDED_SECTION_LABEL[language]} (${
                        kitabList.filter((k) => k.langCode === language).length
                      })`}
                    >
                      {kitabList
                        .filter((k) => k.langCode === language)
                        .map((k) => (
                          <option key={k.key} value={k.key}>
                            {k.order}. {k.shortTitle} ({k.langLabel})
                          </option>
                        ))}
                    </optgroup>
                    <optgroup
                      label={`${OTHER_EDITIONS_SECTION_LABEL[language]} (${
                        kitabList.filter((k) => k.langCode !== language).length
                      })`}
                    >
                      {kitabList
                        .filter((k) => k.langCode !== language)
                        .map((k) => (
                          <option key={k.key} value={k.key}>
                            {k.order}. {k.shortTitle} ({k.langLabel})
                          </option>
                        ))}
                    </optgroup>
                  </>
                ) : (
                  <>
                    {editionsForLanguage.length > 1 && (
                      <option value="all">
                        {t.tafsirDrawer.allLangEditionsOption} (
                        {editionsForLanguage.length})
                      </option>
                    )}
                    {editionsForLanguage.map((k) => (
                      <option key={k.key} value={k.key}>
                        {k.order}. {k.shortTitle} · {k.langLabel}
                      </option>
                    ))}
                  </>
                )}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A1D24]" />
            </div>
          </div>

          {/* Quick Tafsir Choice Bar (Prioritizes App Language Tafsir at #1) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={() => handleSelectEdition('all')}
              className={`shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                selectedEdition === 'all'
                  ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB]'
                  : 'border-[#D8CBB8] bg-white/80 text-[#4A1D24] hover:bg-[#EFE7D6]'
              }`}
            >
              {t.tafsirDrawer.allEditionsOption}
            </button>
            {editionsForLanguage.map((k) => {
              const isSelected = selectedEdition === k.key;
              return (
                <button
                  key={k.key}
                  type="button"
                  onClick={() => handleSelectEdition(k.key)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB]'
                      : k.isAppLangMatch
                        ? 'border-[#9C7A3C] bg-[#EFE6D5]/90 text-[#4A1D24] hover:bg-[#E7DAC2]'
                        : 'border-[#D8CBB8] bg-white/80 text-[#4A1D24] hover:bg-[#EFE7D6]'
                  }`}
                >
                  <span>
                    {k.order}. {k.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
          {/* Selected Ayah Arabic Preview */}
          {ayahArabicText && ayahArabicText.trim().length > 0 && (
            <div className="rounded-2xl border border-[#D8CBB8] bg-white/80 px-4 py-3 shadow-2xs">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-lg sm:text-xl leading-[2] text-right text-[#241C15]"
              >
                {ayahArabicText}
              </p>
            </div>
          )}

          {/* Kitab Accordions: Active App Language Tafsir ALWAYS at the Very Top */}
          {selectedLangFilter === 'all' && selectedEdition === 'all' ? (
            <div className="space-y-4">
              {topAppLangKitabs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#75581C] px-0.5">
                    {RECOMMENDED_SECTION_LABEL[language]} ({topAppLangKitabs.length})
                  </p>
                  <div className="space-y-2.5">
                    {topAppLangKitabs.map(renderKitabAccordion)}
                  </div>
                </div>
              )}

              {otherVisibleKitabs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#75581C] px-0.5">
                    {OTHER_EDITIONS_SECTION_LABEL[language]} ({otherVisibleKitabs.length})
                  </p>
                  <div className="space-y-2.5">
                    {otherVisibleKitabs.map(renderKitabAccordion)}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleKitabs.map(renderKitabAccordion)}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};


