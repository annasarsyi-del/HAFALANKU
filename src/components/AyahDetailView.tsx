import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe,
  HardDrive,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getSurahDisplayName,
  SURAH_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';
import { AyahBadge } from './AyahBadge';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguageCode } from '../i18n/types';
import {
  fetchKitabTafsir,
  getCachedFullAyahArabicText,
  getCachedKitabTafsir,
  getDefaultKitabForLanguage,
  getKitabEditionsForLanguage,
  resolveFullAyahArabicText,
  type MushafKitabKey,
  type MushafKitabTafsirResult,
} from '../lib/ayahTafsir';
import {
  getOfflineTafsirForAyah,
  OFFLINE_TAFSIR_EDITION_MAP,
  OFFLINE_TAFSIR_EDITIONS,
} from '../lib/offlineMediaDb';
import type { AyahOpening } from '../types/quran';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';

const ARABIC_SIZE_STORAGE_KEY = 'hafalanku_ayah_detail_arabic_px_v2';
const TAFSIR_SIZE_STORAGE_KEY = 'hafalanku_ayah_detail_tafsir_px_v2';

const MIN_FONT_PX = 5;
const MAX_FONT_PX = 30;
const DEFAULT_ARABIC_PX = 24;
const DEFAULT_TAFSIR_PX = 16;

const ARABIC_FONT_BY_PX: Record<
  number,
  { className: string; badgeClass: string }
> = {
  5: { className: 'text-[5px] leading-[2.2]', badgeClass: 'text-[6px]' },
  6: { className: 'text-[6px] leading-[2.2]', badgeClass: 'text-[7px]' },
  7: { className: 'text-[7px] leading-[2.2]', badgeClass: 'text-[8px]' },
  8: { className: 'text-[8px] leading-[2.2]', badgeClass: 'text-[9px]' },
  9: { className: 'text-[9px] leading-[2.2]', badgeClass: 'text-[10px]' },
  10: { className: 'text-[10px] leading-[2.25]', badgeClass: 'text-[10px]' },
  11: { className: 'text-[11px] leading-[2.25]', badgeClass: 'text-[11px]' },
  12: { className: 'text-[12px] leading-[2.25]', badgeClass: 'text-xs' },
  13: { className: 'text-[13px] leading-[2.25]', badgeClass: 'text-xs' },
  14: { className: 'text-[14px] leading-[2.3]', badgeClass: 'text-xs' },
  15: { className: 'text-[15px] leading-[2.3]', badgeClass: 'text-xs' },
  16: { className: 'text-[16px] leading-[2.3]', badgeClass: 'text-sm' },
  17: { className: 'text-[17px] leading-[2.3]', badgeClass: 'text-sm' },
  18: { className: 'text-[18px] leading-[2.3]', badgeClass: 'text-sm' },
  19: { className: 'text-[19px] leading-[2.35]', badgeClass: 'text-sm' },
  20: { className: 'text-[20px] leading-[2.35]', badgeClass: 'text-base' },
  21: { className: 'text-[21px] leading-[2.35]', badgeClass: 'text-base' },
  22: { className: 'text-[22px] leading-[2.35]', badgeClass: 'text-base' },
  23: { className: 'text-[23px] leading-[2.35]', badgeClass: 'text-base' },
  24: { className: 'text-[24px] leading-[2.4]', badgeClass: 'text-lg' },
  25: { className: 'text-[25px] leading-[2.4]', badgeClass: 'text-lg' },
  26: { className: 'text-[26px] leading-[2.4]', badgeClass: 'text-lg' },
  27: { className: 'text-[27px] leading-[2.4]', badgeClass: 'text-lg' },
  28: { className: 'text-[28px] leading-[2.4]', badgeClass: 'text-xl' },
  29: { className: 'text-[29px] leading-[2.4]', badgeClass: 'text-xl' },
  30: { className: 'text-[30px] leading-[2.4]', badgeClass: 'text-xl' },
};

const TAFSIR_FONT_BY_PX: Record<
  number,
  { ltrClass: string; rtlClass: string }
> = {
  5: { ltrClass: 'text-[5px] leading-[1.75]', rtlClass: 'text-[5px] leading-[2.0]' },
  6: { ltrClass: 'text-[6px] leading-[1.75]', rtlClass: 'text-[6px] leading-[2.0]' },
  7: { ltrClass: 'text-[7px] leading-[1.75]', rtlClass: 'text-[7px] leading-[2.0]' },
  8: { ltrClass: 'text-[8px] leading-[1.75]', rtlClass: 'text-[8px] leading-[2.0]' },
  9: { ltrClass: 'text-[9px] leading-[1.8]', rtlClass: 'text-[9px] leading-[2.0]' },
  10: { ltrClass: 'text-[10px] leading-[1.8]', rtlClass: 'text-[10px] leading-[2.0]' },
  11: { ltrClass: 'text-[11px] leading-[1.8]', rtlClass: 'text-[11px] leading-[2.05]' },
  12: { ltrClass: 'text-[12px] leading-[1.8]', rtlClass: 'text-[12px] leading-[2.05]' },
  13: { ltrClass: 'text-[13px] leading-[1.8]', rtlClass: 'text-[13px] leading-[2.05]' },
  14: { ltrClass: 'text-[14px] leading-[1.85]', rtlClass: 'text-[14px] leading-[2.05]' },
  15: { ltrClass: 'text-[15px] leading-[1.85]', rtlClass: 'text-[15px] leading-[2.1]' },
  16: { ltrClass: 'text-[16px] leading-[1.85]', rtlClass: 'text-[16px] leading-[2.1]' },
  17: { ltrClass: 'text-[17px] leading-[1.85]', rtlClass: 'text-[17px] leading-[2.1]' },
  18: { ltrClass: 'text-[18px] leading-[1.9]', rtlClass: 'text-[18px] leading-[2.1]' },
  19: { ltrClass: 'text-[19px] leading-[1.9]', rtlClass: 'text-[19px] leading-[2.15]' },
  20: { ltrClass: 'text-[20px] leading-[1.9]', rtlClass: 'text-[20px] leading-[2.15]' },
  21: { ltrClass: 'text-[21px] leading-[1.95]', rtlClass: 'text-[21px] leading-[2.15]' },
  22: { ltrClass: 'text-[22px] leading-[1.95]', rtlClass: 'text-[22px] leading-[2.15]' },
  23: { ltrClass: 'text-[23px] leading-[1.95]', rtlClass: 'text-[23px] leading-[2.2]' },
  24: { ltrClass: 'text-[24px] leading-[2.0]', rtlClass: 'text-[24px] leading-[2.2]' },
  25: { ltrClass: 'text-[25px] leading-[2.0]', rtlClass: 'text-[25px] leading-[2.2]' },
  26: { ltrClass: 'text-[26px] leading-[2.0]', rtlClass: 'text-[26px] leading-[2.2]' },
  27: { ltrClass: 'text-[27px] leading-[2.05]', rtlClass: 'text-[27px] leading-[2.25]' },
  28: { ltrClass: 'text-[28px] leading-[2.05]', rtlClass: 'text-[28px] leading-[2.25]' },
  29: { ltrClass: 'text-[29px] leading-[2.05]', rtlClass: 'text-[29px] leading-[2.25]' },
  30: { ltrClass: 'text-[30px] leading-[2.05]', rtlClass: 'text-[30px] leading-[2.25]' },
};

interface FontControlCopy {
  btnLabel: string;
  panelTitle: string;
  ayahSliderLabel: string;
  tafsirSliderLabel: string;
  resetLabel: string;
  decreaseAria: string;
  increaseAria: string;
}

const FONT_CONTROL_COPY: Record<AppLanguageCode, FontControlCopy> = {
  id: {
    btnLabel: 'Ukuran Teks',
    panelTitle: 'Pengaturan Ukuran Ayat & Tafsir (5px - 30px)',
    ayahSliderLabel: 'Ukuran Ayat (Arab)',
    tafsirSliderLabel: 'Ukuran Teks Tafsir',
    resetLabel: 'Reset Default',
    decreaseAria: 'Perkecil ukuran teks',
    increaseAria: 'Perbesar ukuran teks',
  },
  en: {
    btnLabel: 'Text Size',
    panelTitle: 'Ayah & Tafsir Font Size (5px - 30px)',
    ayahSliderLabel: 'Ayah Size (Arabic)',
    tafsirSliderLabel: 'Tafsir Text Size',
    resetLabel: 'Reset Default',
    decreaseAria: 'Decrease text size',
    increaseAria: 'Increase text size',
  },
  ar: {
    btnLabel: 'حجم الخط',
    panelTitle: 'حجم خط الآية والتفسير (5px - 30px)',
    ayahSliderLabel: 'حجم خط الآية',
    tafsirSliderLabel: 'حجم خط التفسير',
    resetLabel: 'إعادة الضبط',
    decreaseAria: 'تصغير الخط',
    increaseAria: 'تكبير الخط',
  },
  ms: {
    btnLabel: 'Saiz Teks',
    panelTitle: 'Tetapan Saiz Ayat & Tafsir (5px - 30px)',
    ayahSliderLabel: 'Saiz Ayat (Arab)',
    tafsirSliderLabel: 'Saiz Teks Tafsir',
    resetLabel: 'Set Semula',
    decreaseAria: 'Kecilkan saiz teks',
    increaseAria: 'Besarkan saiz teks',
  },
  fr: {
    btnLabel: 'Taille du texte',
    panelTitle: 'Taille du verset et du tafsir (5px - 30px)',
    ayahSliderLabel: 'Taille du verset (Arabe)',
    tafsirSliderLabel: 'Taille du tafsir',
    resetLabel: 'Réinitialiser',
    decreaseAria: 'Réduire la taille',
    increaseAria: 'Agrandir la taille',
  },
  ff: {
    btnLabel: 'Mawnugol Binndi',
    panelTitle: 'Mawnugol Aaya e Tafsiir (5px - 30px)',
    ayahSliderLabel: 'Mawnugol Aaya (Arab)',
    tafsirSliderLabel: 'Mawnugol Tafsiir',
    resetLabel: 'Artir',
    decreaseAria: 'Famɗin binndi',
    increaseAria: 'Mawnin binndi',
  },
  th: {
    btnLabel: 'ขนาดตัวอักษร',
    panelTitle: 'ปรับขนาดอายะห์และตัฟซีร (5px - 30px)',
    ayahSliderLabel: 'ขนาดอายะห์ (อาหรับ)',
    tafsirSliderLabel: 'ขนาดคำอธิบายตัฟซีร',
    resetLabel: 'รีเซ็ตค่าเริ่มต้น',
    decreaseAria: 'ลดขนาดตัวอักษร',
    increaseAria: 'เพิ่มขนาดตัวอักษร',
  },
  tl: {
    btnLabel: 'Laki ng Teksto',
    panelTitle: 'Laki ng Ayah at Tafsir (5px - 30px)',
    ayahSliderLabel: 'Laki ng Ayah (Arabic)',
    tafsirSliderLabel: 'Laki ng Teksto ng Tafsir',
    resetLabel: 'I-reset',
    decreaseAria: 'Liitan ang teksto',
    increaseAria: 'Lakihan ang teksto',
  },
  ja: {
    btnLabel: '文字サイズ',
    panelTitle: 'アーヤとタフスィールの文字サイズ (5px - 30px)',
    ayahSliderLabel: 'アーヤのサイズ (アラビア語)',
    tafsirSliderLabel: 'タフスィールの文字サイズ',
    resetLabel: 'リセット',
    decreaseAria: '文字を小さくする',
    increaseAria: '文字を大きくする',
  },
  zh: {
    btnLabel: '字体大小',
    panelTitle: '经文与注释字体大小设置 (5px - 30px)',
    ayahSliderLabel: '经文字体大小 (阿拉伯文)',
    tafsirSliderLabel: '注释文本大小',
    resetLabel: '恢复默认',
    decreaseAria: '减小字体',
    increaseAria: '增大字体',
  },
};

function readStoredPx(key: string, defaultPx: number): number {
  if (typeof window === 'undefined') return defaultPx;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return defaultPx;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return defaultPx;
    return Math.min(MAX_FONT_PX, Math.max(MIN_FONT_PX, parsed));
  } catch {
    return defaultPx;
  }
}

interface AyahDetailViewProps {
  pageNumber: number;
  juzNumber: number;
  ayahsOnPage: AyahOpening[];
  selectedIndex: number | null;
  memorizedAyahSet?: Set<string>;
  fluentAyahSet?: Set<string>;
  onToggleAyahMemorized?: (surahId: number, ayahNumber: number) => void;
  onToggleAyahFluent?: (surahId: number, ayahNumber: number) => void;
  onSelectIndex: (nextIndex: number) => void;
  onBack: () => void;
}

export const AyahDetailView: React.FC<AyahDetailViewProps> = ({
  pageNumber,
  juzNumber,
  ayahsOnPage,
  selectedIndex,
  memorizedAyahSet,
  fluentAyahSet,
  onToggleAyahMemorized,
  onToggleAyahFluent,
  onSelectIndex,
  onBack,
}) => {
  const { language, t } = useLanguage();
  const fontCopy = FONT_CONTROL_COPY[language] ?? FONT_CONTROL_COPY.id;

  const currentAyah =
    selectedIndex !== null ? (ayahsOnPage[selectedIndex] ?? null) : null;

  // Font size slider state (5px - 30px) for Arabic Ayah and Tafsir text
  const [showFontSliders, setShowFontSliders] = useState<boolean>(false);
  const [arabicPx, setArabicPx] = useState<number>(() =>
    readStoredPx(ARABIC_SIZE_STORAGE_KEY, DEFAULT_ARABIC_PX)
  );
  const [tafsirPx, setTafsirPx] = useState<number>(() =>
    readStoredPx(TAFSIR_SIZE_STORAGE_KEY, DEFAULT_TAFSIR_PX)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(ARABIC_SIZE_STORAGE_KEY, String(arabicPx));
    } catch {
      // Ignore storage quota errors
    }
  }, [arabicPx]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TAFSIR_SIZE_STORAGE_KEY, String(tafsirPx));
    } catch {
      // Ignore storage quota errors
    }
  }, [tafsirPx]);

  const activeArabicFont =
    ARABIC_FONT_BY_PX[arabicPx] ?? ARABIC_FONT_BY_PX[DEFAULT_ARABIC_PX];
  const activeTafsirFont =
    TAFSIR_FONT_BY_PX[tafsirPx] ?? TAFSIR_FONT_BY_PX[DEFAULT_TAFSIR_PX];
  const isCustomFontSize =
    arabicPx !== DEFAULT_ARABIC_PX || tafsirPx !== DEFAULT_TAFSIR_PX;

  const handleResetFontSizes = () => {
    setArabicPx(DEFAULT_ARABIC_PX);
    setTafsirPx(DEFAULT_TAFSIR_PX);
  };

  // Automatically default to the primary tafsir edition for the active app language
  const [selectedKitab, setSelectedKitab] = useState<MushafKitabKey>(() =>
    getDefaultKitabForLanguage(language)
  );

  // Sync default kitab whenever the user switches the app language in the Edge Menu
  useEffect(() => {
    setSelectedKitab(getDefaultKitabForLanguage(language));
  }, [language]);

  const languageEditions = useMemo(
    () => getKitabEditionsForLanguage(language),
    [language]
  );

  const activeKitabMeta =
    OFFLINE_TAFSIR_EDITION_MAP[selectedKitab] ??
    OFFLINE_TAFSIR_EDITION_MAP[getDefaultKitabForLanguage(language)];

  const [fullArabicText, setFullArabicText] = useState<string>(() =>
    currentAyah
      ? (getCachedFullAyahArabicText(currentAyah.s, currentAyah.n) ?? '')
      : ''
  );
  const [arabicLoading, setArabicLoading] = useState<boolean>(false);

  const [tafsirResult, setTafsirResult] =
    useState<MushafKitabTafsirResult | null>(() =>
      currentAyah
        ? getCachedKitabTafsir(selectedKitab, currentAyah.s, currentAyah.n)
        : null
    );
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [copied, setCopied] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack, selectedIndex]);

  // Reset scroll & copy state when navigating between ayahs
  useEffect(() => {
    if (!currentAyah) return;
    scrollContainerRef.current?.scrollTo({ top: 0 });
    setCopied(false);
  }, [currentAyah]);

  // 1. Resolve complete untruncated Uthmani Arabic text for currentAyah (offline-first from Mushaf DB)
  useEffect(() => {
    if (!currentAyah) return;
    const cachedArabic = getCachedFullAyahArabicText(
      currentAyah.s,
      currentAyah.n
    );
    if (cachedArabic) {
      setFullArabicText(cachedArabic);
      setArabicLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setFullArabicText('');
    setArabicLoading(true);

    resolveFullAyahArabicText(
      currentAyah.s,
      currentAyah.n,
      pageNumber,
      controller.signal
    )
      .then((resolved) => {
        if (cancelled) return;
        setFullArabicText(resolved);
        setArabicLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setArabicLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [currentAyah, pageNumber, retryToken]);

  // 2. Load selected Kitab Tafsir (offline IndexedDB first, with smart offline fallback to downloaded edition)
  useEffect(() => {
    if (!currentAyah) return;
    let cancelled = false;
    const controller = new AbortController();

    const cached = getCachedKitabTafsir(
      selectedKitab,
      currentAyah.s,
      currentAyah.n
    );
    if (cached && cached.isOffline) {
      setTafsirResult(cached);
      setTafsirLoading(false);
      setErrorMessage(null);
      return;
    }

    setTafsirResult(cached ?? null);
    setTafsirLoading(true);
    setErrorMessage(null);

    (async () => {
      try {
        const res = await fetchKitabTafsir(
          selectedKitab,
          currentAyah.s,
          currentAyah.n,
          controller.signal
        );
        if (cancelled) return;
        setTafsirResult(res);
        setTafsirLoading(false);
      } catch (err) {
        if (cancelled || (err as { name?: string })?.name === 'AbortError') {
          return;
        }

        // If offline and the default kitab wasn't downloaded, check if another kitab in the same language (or any offline kitab) IS downloaded
        const candidateAlternates = [
          ...languageEditions.map((e) => e.key),
          ...OFFLINE_TAFSIR_EDITIONS.map((e) => e.key),
        ].filter((k, idx, arr) => k !== selectedKitab && arr.indexOf(k) === idx);

        for (const altKey of candidateAlternates) {
          try {
            const offlineHit = await getOfflineTafsirForAyah(
              altKey,
              currentAyah.s,
              currentAyah.n
            );
            if (offlineHit && offlineHit.paragraphs.length > 0) {
              if (cancelled) return;
              setSelectedKitab(altKey);
              return;
            }
          } catch {
            // Continue checking alternates
          }
        }

        const msg =
          err instanceof Error && err.message
            ? err.message
            : t.ayahDetail.errorText;
        setErrorMessage(msg);
        setTafsirLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    currentAyah,
    languageEditions,
    retryToken,
    selectedKitab,
    t.ayahDetail.errorText,
  ]);

  if (!currentAyah || selectedIndex === null || typeof document === 'undefined') {
    return null;
  }

  const surah = SURAH_BY_NUM[currentAyah.s];
  const surahName = getSurahDisplayName(currentAyah.s);
  const hasPrev = selectedIndex > 0;
  const hasNext = selectedIndex < ayahsOnPage.length - 1;
  const ayahKey = `${currentAyah.s}:${currentAyah.n}`;
  const isAyahMemorized = memorizedAyahSet?.has(ayahKey) ?? false;
  const isAyahFluent = fluentAyahSet?.has(ayahKey) ?? false;

  const cleanedSnippetFallback = cleanUthmanicText(
    (currentAyah.t || '').replace(/\s*\.\.\.\s*$/, '').trim()
  );
  const displayArabicText = (fullArabicText || cleanedSnippetFallback).trim();
  const tafsirParagraphs = tafsirResult?.paragraphs ?? [];
  const tafsirJoinedText = tafsirParagraphs.join('\n\n');
  const isRtlTafsir = tafsirResult?.dir === 'rtl';

  const getEmptyMessage = (): string => {
    if (selectedKitab === 'mukhtasar') return t.tafsirDrawer.customEmptyMukhtasar;
    if (selectedKitab === 'tabari') return t.tafsirDrawer.customEmptyTabari;
    if (selectedKitab === 'wahidi') return t.tafsirDrawer.customEmptyWahidi;
    if (selectedKitab === 'ibn_ashur') return t.tafsirDrawer.customEmptyIbnAshur;
    if (selectedKitab === 'ar_mukhtasar') {
      return 'التفسير المختصر لهذه الآية غير متوفر حالياً.';
    }
    return t.tafsirDrawer.customEmptyGeneric(activeKitabMeta.shortTitle);
  };

  const handleCopy = async () => {
    if (!displayArabicText) return;
    const tafsirSection = tafsirJoinedText
      ? `\n\n${activeKitabMeta.title}:\n${tafsirJoinedText}`
      : '';
    const text = `${surah?.n}. ${surahName} (${t.detail.ayahLabel(currentAyah.n)})\n\n${displayArabicText} ﴿${toArabicIndicDigits(currentAyah.n)}﴾${tafsirSection}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  const renderDualFontSliderPanel = (idPrefix: string) => (
    <div className="rounded-2xl border border-[#D8C7AE] bg-[#F5EDE0]/95 p-3.5 sm:p-4 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A0E17]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#8C6D33]" />
          <span>{fontCopy.panelTitle}</span>
        </div>

        {isCustomFontSize && (
          <button
            type="button"
            onClick={handleResetFontSizes}
            className="inline-flex items-center gap-1 rounded-full border border-[#D8CBB8] bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[#4A0E17] hover:bg-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 text-[#8C6D33]" />
            <span>{fontCopy.resetLabel}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Slider 1: Ukuran Ayat Arab (5px - 30px) */}
        <div className="rounded-xl border border-[#E2D5C1] bg-white/80 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-arabic-size-slider`}
              className="text-xs font-bold text-[#4A0E17]"
            >
              {fontCopy.ayahSliderLabel}
            </label>
            <span className="rounded-md bg-[#4A0E17]/10 px-2 py-0.5 text-[11px] font-bold text-[#4A0E17] tabular-nums">
              {arabicPx}px
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={arabicPx <= MIN_FONT_PX}
              onClick={() =>
                setArabicPx((px) => Math.max(MIN_FONT_PX, px - 1))
              }
              aria-label={fontCopy.decreaseAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8CBB8] bg-[#FAF6EE] text-[#4A0E17] hover:bg-[#EFE6D5] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <div className="flex-1 space-y-1">
              <input
                id={`${idPrefix}-arabic-size-slider`}
                type="range"
                min={MIN_FONT_PX}
                max={MAX_FONT_PX}
                step={1}
                value={arabicPx}
                onChange={(e) => setArabicPx(Number(e.target.value))}
                aria-label={fontCopy.ayahSliderLabel}
                className="h-2 w-full cursor-pointer accent-[#4A0E17]"
              />
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#8C6D33] tabular-nums">
                <span>{MIN_FONT_PX}px</span>
                <span>{MAX_FONT_PX}px</span>
              </div>
            </div>

            <button
              type="button"
              disabled={arabicPx >= MAX_FONT_PX}
              onClick={() =>
                setArabicPx((px) => Math.min(MAX_FONT_PX, px + 1))
              }
              aria-label={fontCopy.increaseAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8CBB8] bg-[#FAF6EE] text-[#4A0E17] hover:bg-[#EFE6D5] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Slider 2: Ukuran Teks Tafsir (5px - 30px) */}
        <div className="rounded-xl border border-[#E2D5C1] bg-white/80 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-tafsir-size-slider`}
              className="text-xs font-bold text-[#4A0E17]"
            >
              {fontCopy.tafsirSliderLabel}
            </label>
            <span className="rounded-md bg-[#8C6D33]/15 px-2 py-0.5 text-[11px] font-bold text-[#6E5322] tabular-nums">
              {tafsirPx}px
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={tafsirPx <= MIN_FONT_PX}
              onClick={() =>
                setTafsirPx((px) => Math.max(MIN_FONT_PX, px - 1))
              }
              aria-label={fontCopy.decreaseAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8CBB8] bg-[#FAF6EE] text-[#4A0E17] hover:bg-[#EFE6D5] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <div className="flex-1 space-y-1">
              <input
                id={`${idPrefix}-tafsir-size-slider`}
                type="range"
                min={MIN_FONT_PX}
                max={MAX_FONT_PX}
                step={1}
                value={tafsirPx}
                onChange={(e) => setTafsirPx(Number(e.target.value))}
                aria-label={fontCopy.tafsirSliderLabel}
                className="h-2 w-full cursor-pointer accent-[#8C6D33]"
              />
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#8C6D33] tabular-nums">
                <span>{MIN_FONT_PX}px</span>
                <span>{MAX_FONT_PX}px</span>
              </div>
            </div>

            <button
              type="button"
              disabled={tafsirPx >= MAX_FONT_PX}
              onClick={() =>
                setTafsirPx((px) => Math.min(MAX_FONT_PX, px + 1))
              }
              aria-label={fontCopy.increaseAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8CBB8] bg-[#FAF6EE] text-[#4A0E17] hover:bg-[#EFE6D5] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${surahName} - ${t.detail.ayahLabel(currentAyah.n)}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[#F7F2EC] text-[#2D1A1F]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Sticky Top Bar with Font Size Button & Back Button in Top-Right Corner */}
      <header className="sticky top-0 z-10 ios-glass-sand border-b border-[#CDB89E]/50 pt-safe shadow-xs">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C6D33] tabular-nums">
              <span>{t.overview.pageShort(pageNumber)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.detail.juzLabel(juzNumber)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.detail.ayahLabel(currentAyah.n)}</span>
            </div>
            <h1 className="truncate text-sm sm:text-base font-bold text-[#4A0E17]">
              {surah?.n}. {surahName}{' '}
              {surah?.ar && (
                <span className="font-arabic font-normal text-base text-[#4A0E17]/90">
                  ﴿{surah.ar}﴾
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Satu-satunya Tombol Pengatur Ukuran Teks di Top Bar */}
            <button
              type="button"
              onClick={() => setShowFontSliders((prev) => !prev)}
              aria-expanded={showFontSliders}
              aria-label={fontCopy.btnLabel}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                showFontSliders
                  ? 'btn-liquid-maroon text-[#FDFBF7]'
                  : 'btn-liquid-glass text-[#4A0E17]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Aa</span>
            </button>

            {/* Tombol Kembali di pojok kanan atas */}
            <button
              type="button"
              onClick={onBack}
              aria-label={t.ayahDetail.backAria}
              className="btn-liquid-glass inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold text-[#4A0E17] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{t.ayahDetail.backBtn}</span>
            </button>
          </div>
        </div>

        {showFontSliders && (
          <div className="mx-auto max-w-3xl px-4 sm:px-6 pb-3.5">
            {renderDualFontSliderPanel('top-bar')}
          </div>
        )}
      </header>

      {/* Main Content */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-[calc(6rem+env(safe-area-inset-bottom,0px))]"
      >
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Complete Arabic Ayah Card */}
          <section
            aria-label={t.detail.ayahLabel(currentAyah.n)}
            className="rounded-2xl border border-[#CDB89E]/60 ios-glass-sand p-5 sm:p-7 shadow-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-[#CDB89E]/40">
              <div className="inline-flex items-center gap-2">
                <span className="rounded-lg bg-[#4A0E17] px-2.5 py-1 text-xs font-bold text-[#FDFBF7] tabular-nums">
                  {t.detail.ayahLabel(currentAyah.n)}
                </span>
                <AyahBadge number={currentAyah.n} className="text-xl" />
              </div>

              {displayArabicText && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-liquid-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#4A0E17] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{t.ayahDetail.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#8C6D33]" />
                      <span>{t.ayahDetail.copyBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {arabicLoading && !fullArabicText ? (
              <div className="pt-5 space-y-4">
                <p
                  dir="rtl"
                  className={`font-arabic text-right ${activeArabicFont.className} text-[#2D1A1F]/60`}
                >
                  {cleanedSnippetFallback}
                </p>
                <div className="space-y-2 animate-pulse" dir="rtl">
                  <div className="h-5 w-full rounded-lg bg-[#D8C4A9]/40" />
                  <div className="h-5 w-4/5 rounded-lg bg-[#D8C4A9]/40" />
                </div>
              </div>
            ) : (
              <p
                dir="rtl"
                lang="ar"
                className={`pt-5 font-arabic text-right ${activeArabicFont.className} text-[#2D1A1F]`}
              >
                {(() => {
                  const words = displayArabicText.split(/\s+/).filter(Boolean);
                  const lastWord = words.pop() || '';
                  const leadingText = words.join(' ');
                  return (
                    <span>
                      {leadingText}
                      {leadingText ? ' ' : ''}
                      <span className="whitespace-nowrap">
                        {lastWord}
                        <AyahBadge
                          number={currentAyah.n}
                          className={`mx-1.5 ${activeArabicFont.badgeClass}`}
                        />
                      </span>
                    </span>
                  );
                })()}
              </p>
            )}

            {(onToggleAyahMemorized || onToggleAyahFluent) && (
              <div className="mt-5 pt-4 border-t border-[#CDB89E]/40 grid grid-cols-2 gap-2.5">
                {onToggleAyahMemorized && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleAyahMemorized(currentAyah.s, currentAyah.n)
                    }
                    aria-pressed={isAyahMemorized}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 text-xs sm:text-sm font-semibold cursor-pointer ${
                      isAyahMemorized
                        ? 'btn-liquid-maroon text-[#FDFBF7]'
                        : 'btn-liquid-glass text-[#2D1A1F]'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                        isAyahMemorized
                          ? 'border-[#D8C4A9] bg-[#D8C4A9] text-[#4A0E17]'
                          : 'border-[#A7A08B] bg-white/90'
                      }`}
                    >
                      {isAyahMemorized && (
                        <Check className="h-3 w-3 stroke-[3]" />
                      )}
                    </span>
                    <span>{t.card.memorizedBtn}</span>
                  </button>
                )}

                {onToggleAyahFluent && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleAyahFluent(currentAyah.s, currentAyah.n)
                    }
                    aria-pressed={isAyahFluent}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 text-xs sm:text-sm font-semibold cursor-pointer ${
                      isAyahFluent
                        ? 'btn-liquid-gold text-white'
                        : 'btn-liquid-glass text-[#2D1A1F]'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                        isAyahFluent
                          ? 'border-white bg-white text-[#8C6D33]'
                          : 'border-[#A7A08B] bg-white/90'
                      }`}
                    >
                      {isAyahFluent && (
                        <Check className="h-3 w-3 stroke-[3]" />
                      )}
                    </span>
                    <span>{t.card.fluentBtn}</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Dynamic Multi-Language Tafsir Card (Synced with App Language + Kitab Switcher) */}
          <section
            aria-label={activeKitabMeta.title}
            className="rounded-2xl border border-[#CDB89E]/60 bg-[#FAF6EE] p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2.5 text-[#4A0E17]">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A0E17]/10 text-[#4A0E17]">
                  <BookOpen className="h-4.5 w-4.5 text-[#8C6D33]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-[#4A0E17] leading-snug">
                    {activeKitabMeta.title}
                  </h2>
                  <p className="text-xs font-medium text-[#8C6D33] truncate">
                    {activeKitabMeta.subtitle}
                  </p>
                </div>
              </div>

              {tafsirResult?.isOffline && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800 shrink-0">
                  <HardDrive className="h-3 w-3 shrink-0" />
                  <span>{t.ayahDetail.savedOfflineBadge}</span>
                </span>
              )}
            </div>

            {/* Interactive Kitab Tafsir Switcher (Current Language Quick Pills + All 14 Kitab Select) */}
            <div className="space-y-2.5 rounded-2xl border border-[#DFD3BD] bg-[#F3ECE0]/75 p-3">
              {languageEditions.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {languageEditions.map((edition) => {
                    const isActive = selectedKitab === edition.key;
                    return (
                      <button
                        key={edition.key}
                        type="button"
                        onClick={() => setSelectedKitab(edition.key)}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#4A0E17] text-[#FAF6EB] shadow-2xs'
                            : 'bg-white/85 text-[#4A0E17] border border-[#D8CBB8] hover:bg-[#FAF6EB]'
                        }`}
                      >
                        <span>{edition.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#8C6D33] shrink-0" />
                <label
                  htmlFor="ayah-detail-kitab-select"
                  className="text-[11px] font-bold text-[#5A4A4F] whitespace-nowrap shrink-0"
                >
                  {t.tafsirDrawer.editionSelectAria}:
                </label>
                <select
                  id="ayah-detail-kitab-select"
                  value={selectedKitab}
                  onChange={(e) =>
                    setSelectedKitab(e.target.value as MushafKitabKey)
                  }
                  className="min-h-[36px] flex-1 min-w-0 rounded-xl border border-[#D8CBB8] bg-white px-2.5 py-1 text-xs font-semibold text-[#2D1A1F] focus:border-[#4A0E17] focus:outline-none cursor-pointer"
                >
                  {OFFLINE_TAFSIR_EDITIONS.map((edition) => (
                    <option key={edition.key} value={edition.key}>
                      {edition.shortTitle} — {edition.title} ({edition.langLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {tafsirLoading && !tafsirResult ? (
              <div className="space-y-2.5 pt-1 animate-pulse">
                <p className="text-xs font-medium text-[#6A5A5F]">
                  {t.ayahDetail.loadingText}
                </p>
                <div className="h-4 w-full rounded bg-[#EAE0D0]" />
                <div className="h-4 w-11/12 rounded bg-[#EAE0D0]" />
                <div className="h-4 w-4/5 rounded bg-[#EAE0D0]" />
              </div>
            ) : errorMessage ? (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50 p-4 space-y-3">
                <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setRetryToken((n) => n + 1)}
                  className="btn-liquid-maroon inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#FDFBF7] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.ayahDetail.retryBtn}</span>
                </button>
              </div>
            ) : tafsirResult ? (
              tafsirResult.status === 'empty' ||
              tafsirParagraphs.length === 0 ? (
                <p className="rounded-xl border border-[#E8DCCB] bg-white/75 p-4 text-xs sm:text-sm italic text-[#6A5A5F]">
                  {getEmptyMessage()}
                </p>
              ) : (
                <>
                  <div
                    dir={tafsirResult.dir}
                    lang={activeKitabMeta.langCode}
                    className={`space-y-3 text-[#2D1A1F] ${
                      isRtlTafsir
                        ? `font-arabic text-right ${activeTafsirFont.rtlClass}`
                        : `text-left ${activeTafsirFont.ltrClass}`
                    }`}
                  >
                    {tafsirParagraphs.map((paragraph, pIdx) => (
                      <p key={pIdx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <p className="pt-2.5 border-t border-[#E8DCCB] text-[11px] font-medium text-[#6A5A5F]">
                    {tafsirResult.sourceLabel}
                  </p>
                </>
              )
            ) : null}
          </section>

          {/* Sequential Prev / Next Ayah Controls on This Page */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelectIndex(selectedIndex - 1)}
              className="btn-liquid-glass flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0E17] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180 shrink-0" />
              <span className="truncate">{t.ayahDetail.prevAyahBtn}</span>
            </button>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onSelectIndex(selectedIndex + 1)}
              className="btn-liquid-glass flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0E17] cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="truncate">{t.ayahDetail.nextAyahBtn}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
