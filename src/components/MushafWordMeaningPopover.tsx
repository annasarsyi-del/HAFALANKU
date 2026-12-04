import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Globe,
  Layers,
  RefreshCw,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  getSurahDisplayName,
  SURAH_BY_NUM,
  toArabicIndicDigits,
} from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import { APP_LANGUAGES, type AppLanguageCode } from '../i18n/types';
import {
  fetchKitabTafsir,
  getCachedFullAyahArabicText,
  getCachedKitabTafsir,
  getDefaultKitabForLanguage,
  resolveFullAyahArabicText,
  type MushafKitabKey,
  type MushafKitabTafsirResult,
} from '../lib/ayahTafsir';
import {
  OFFLINE_TAFSIR_EDITIONS,
  tafsirOfflineManager,
  type OfflineTafsirEditionMeta,
  type OfflineTafsirLanguageCode,
} from '../lib/offlineMediaDb';
import {
  getOrFetchOfficialMushafPage,
  getQcfFontFallbackUrl,
  getQcfFontFamily,
  getQcfFontUrl,
  readQcfFontFromIDB,
} from '../lib/mushafOfflineDb';
import {
  resolveWordMeaningForLanguage,
  type WordMeaningResult,
} from '../lib/wordByWordMeaning';
import { cleanUthmanicText } from '../utils/cleanUthmanicText';

export interface MushafAyahWordToken {
  wordPosition: number;
  textUthmani: string;
  codeV2: string;
  pageNumber: number;
  useFallbackFont: boolean;
}

export interface MushafAyahEndToken {
  codeV2: string;
  pageNumber: number;
  useFallbackFont: boolean;
}

export interface MushafWordLongPressTarget {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  verseWordCount: number;
  textUthmani: string;
  codeV2: string;
  useFallbackFont: boolean;
  fullAyahArabic?: string;
  ayahWords?: MushafAyahWordToken[];
  ayahEndMarker?: MushafAyahEndToken;
  anchorX: number;
  anchorY: number;
}

export interface MushafWordMeaningPopoverProps {
  target: MushafWordLongPressTarget | null;
  isNightMode?: boolean;
  onClose: () => void;
}

interface WordCardStrings {
  wordBadge: (pos: number, total: number) => string;
  fullAyahHeading: string;
  meaningHeading: string;
  contextHeading: string;
  tafsirHeading: string;
  allLanguagesOption: string;
}

const CARD_STRINGS: Record<AppLanguageCode, WordCardStrings> = {
  id: {
    wordBadge: (pos, total) =>
      total > 0 ? `Kata ke-${pos} dari ${total}` : `Kata ke-${pos}`,
    fullAyahHeading: 'Ayat Utuh',
    meaningHeading: 'Makna Kata Dipilih',
    contextHeading: 'Konteks Makna Ayat',
    tafsirHeading: 'Pilihan Tafsir Ayat',
    allLanguagesOption: 'Semua Bahasa',
  },
  en: {
    wordBadge: (pos, total) =>
      total > 0 ? `Word ${pos} of ${total}` : `Word #${pos}`,
    fullAyahHeading: 'Complete Verse',
    meaningHeading: 'Selected Word Meaning',
    contextHeading: 'Verse Context',
    tafsirHeading: 'Verse Tafsir Options',
    allLanguagesOption: 'All Languages',
  },
  ar: {
    wordBadge: (pos, total) =>
      total > 0 ? `الكلمة ${pos} من ${total}` : `الكلمة ${pos}`,
    fullAyahHeading: 'نص الآية كاملاً',
    meaningHeading: 'معنى الكلمة المختارة',
    contextHeading: 'سياق معنى الآية',
    tafsirHeading: 'اختيارات تفسير الآية',
    allLanguagesOption: 'كل اللغات',
  },
  ff: {
    wordBadge: (pos, total) =>
      total > 0 ? `Konngol ${pos} nder ${total}` : `Konngol #${pos}`,
    fullAyahHeading: 'Aaya Timmuɗo',
    meaningHeading: 'Maanaa Konngol Suɓaangol',
    contextHeading: 'Maanaa Aaya',
    tafsirHeading: 'Suɓngooji Tafsiir Aaya',
    allLanguagesOption: 'Ɗemɗe Fof',
  },
  fr: {
    wordBadge: (pos, total) =>
      total > 0 ? `Mot ${pos} sur ${total}` : `Mot n°${pos}`,
    fullAyahHeading: 'Verset Complet',
    meaningHeading: 'Sens du Mot Sélectionné',
    contextHeading: 'Contexte du Verset',
    tafsirHeading: 'Choix du Tafsir du Verset',
    allLanguagesOption: 'Toutes les langues',
  },
  th: {
    wordBadge: (pos, total) =>
      total > 0 ? `คำที่ ${pos} จาก ${total}` : `คำที่ ${pos}`,
    fullAyahHeading: 'อายะฮ์ฉบับเต็ม',
    meaningHeading: 'ความหมายของคำที่เลือก',
    contextHeading: 'บริบทความหมายของอายะฮ์',
    tafsirHeading: 'ตัวเลือกตัฟซีรสำหรับอายะฮ์นี้',
    allLanguagesOption: 'ทุกภาษา',
  },
  ms: {
    wordBadge: (pos, total) =>
      total > 0 ? `Perkataan ke-${pos} daripada ${total}` : `Perkataan ke-${pos}`,
    fullAyahHeading: 'Ayat Penuh',
    meaningHeading: 'Makna Perkataan Dipilih',
    contextHeading: 'Konteks Makna Ayat',
    tafsirHeading: 'Pilihan Tafsir Ayat',
    allLanguagesOption: 'Semua Bahasa',
  },
  tl: {
    wordBadge: (pos, total) =>
      total > 0 ? `Salita ${pos} sa ${total}` : `Salita #${pos}`,
    fullAyahHeading: 'Buong Talata',
    meaningHeading: 'Kahulugan ng Napiling Salita',
    contextHeading: 'Konteksto ng Talata',
    tafsirHeading: 'Mga Pagpipilian ng Tafsir',
    allLanguagesOption: 'Lahat ng Wika',
  },
  ja: {
    wordBadge: (pos, total) =>
      total > 0 ? `${total}語中 ${pos}語目` : `${pos}語目`,
    fullAyahHeading: '節の全文',
    meaningHeading: '選択した単語の意味',
    contextHeading: '節の文脈',
    tafsirHeading: 'タフスィールの選択',
    allLanguagesOption: 'すべての言語',
  },
  zh: {
    wordBadge: (pos, total) =>
      total > 0 ? `第 ${pos} / ${total} 词` : `第 ${pos} 词`,
    fullAyahHeading: '完整经文',
    meaningHeading: '所选词义',
    contextHeading: '经文背景释义',
    tafsirHeading: '经文注释选择',
    allLanguagesOption: '所有语言',
  },
};

const FALLBACK_MUSHAF_FONT_STACK =
  "'Amiri Quran', 'Amiri', 'Traditional Arabic', serif";

// Quranic pause/waqf marks (ۖ ۗ ۘ ۙ ۚ ۛ ۜ) and combining annotations that belong to the preceding word
const STANDALONE_WAQF_OR_MARK_REGEX =
  /^[\u06D6-\u06ED\u0610-\u061A\u064B-\u065F\u0670\u06DD\u06DE\u06E9]+$/;

function splitUthmaniWordsPreservingWaqf(rawText: string): string[] {
  if (typeof rawText !== 'string' || !rawText) return [];
  const cleaned = cleanUthmanicText(rawText);
  if (!cleaned) return [];
  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const merged: string[] = [];
  for (const tok of rawTokens) {
    if (STANDALONE_WAQF_OR_MARK_REGEX.test(tok) && merged.length > 0) {
      merged[merged.length - 1] = `${merged[merged.length - 1]}\u00A0${tok}`;
    } else {
      merged.push(tok);
    }
  }
  return merged;
}

function getWordTokenFontFamily(
  pageNumber: number,
  useFallbackFont: boolean
): string {
  if (useFallbackFont || !pageNumber) return FALLBACK_MUSHAF_FONT_STACK;
  return `'${getQcfFontFamily(pageNumber)}', 'Amiri Quran', 'Amiri', serif`;
}

function isQcfFontRegisteredInDocument(pageNumber: number): boolean {
  if (typeof document === 'undefined' || !document.fonts) return false;
  try {
    const family = getQcfFontFamily(pageNumber);
    for (const face of document.fonts) {
      if (
        (face?.family ?? '').replace(/^['"]|['"]$/g, '') === family &&
        face?.status === 'loaded'
      ) {
        return true;
      }
    }
  } catch {
    // Older Safari/iOS WebViews may restrict FontFaceSet iteration
    return false;
  }
  return false;
}

async function ensurePopoverQcfFont(pageNumber: number): Promise<boolean> {
  if (isQcfFontRegisteredInDocument(pageNumber)) return true;
  if (typeof window === 'undefined' || typeof FontFace === 'undefined') {
    return false;
  }

  const family = getQcfFontFamily(pageNumber);

  try {
    const cachedBuffer = await readQcfFontFromIDB(pageNumber);
    if (cachedBuffer) {
      const face = new FontFace(family, cachedBuffer.slice(0), {
        weight: '400',
        style: 'normal',
        display: 'block',
      });
      const loadedFace = await face.load();
      document.fonts.add(loadedFace);
      return true;
    }
  } catch {
    // Fall through to network load if online
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  for (const url of [getQcfFontUrl(pageNumber), getQcfFontFallbackUrl(pageNumber)]) {
    try {
      const face = new FontFace(family, `url('${url}') format('woff2')`, {
        weight: '400',
        style: 'normal',
        display: 'block',
      });
      const loadedFace = await face.load();
      document.fonts.add(loadedFace);
      return true;
    } catch {
      // Try next CDN mirror
    }
  }
  return false;
}

function buildPrioritizedKitabs(
  appLanguage: AppLanguageCode
): OfflineTafsirEditionMeta[] {
  const defaultKey = getDefaultKitabForLanguage(appLanguage);
  return [...OFFLINE_TAFSIR_EDITIONS].sort((a, b) => {
    const rankA = a.key === defaultKey ? 0 : a.langCode === appLanguage ? 1 : 2;
    const rankB = b.key === defaultKey ? 0 : b.langCode === appLanguage ? 1 : 2;
    if (rankA !== rankB) return rankA - rankB;
    return 0;
  });
}

const FALLBACK_KITAB_META: OfflineTafsirEditionMeta =
  OFFLINE_TAFSIR_EDITIONS[0] ?? {
    key: 'mukhtasar',
    title: 'Al-Mukhtashar fi Tafsir Al-Qur’an',
    shortTitle: 'Al-Mukhtashar (ID)',
    subtitle: 'Ringkasan Makna Ayat · Bahasa Indonesia',
    langCode: 'id',
    langLabel: 'Indonesia',
    dir: 'ltr',
    provider: 'spa5k',
    spa5kSlug: 'indonesian-mokhtasar',
    quranencKey: 'indonesian_mokhtasar',
    sourceLabel: 'Al-Mukhtashar fi Tafsir Al-Qur’an (Bahasa Indonesia)',
    group: 'primary',
  };

const ERROR_FALLBACK_COPY: Record<
  AppLanguageCode,
  { title: string; body: string; close: string }
> = {
  id: {
    title: 'Detail kata belum dapat ditampilkan',
    body: 'Terjadi kendala saat memuat data kata atau ayat ini. Silakan tutup lalu coba lagi.',
    close: 'Tutup',
  },
  en: {
    title: 'Unable to display word details',
    body: 'Something went wrong while loading this word or verse. Please close and try again.',
    close: 'Close',
  },
  ar: {
    title: 'تعذّر عرض تفاصيل الكلمة',
    body: 'حدث خطأ أثناء تحميل بيانات هذه الكلمة أو الآية. يُرجى الإغلاق والمحاولة مجددًا.',
    close: 'إغلاق',
  },
  ff: {
    title: 'Horiima hollirde detal konngol',
    body: 'Caɗeele ngarii e loowgol konngol walla aaya oo. Tiiɗno uddu ndeen eto kadi.',
    close: 'Uddu',
  },
  fr: {
    title: 'Impossible d’afficher les détails du mot',
    body: 'Une erreur est survenue lors du chargement de ce mot ou verset. Veuillez fermer et réessayer.',
    close: 'Fermer',
  },
  th: {
    title: 'ไม่สามารถแสดงรายละเอียดคำนี้ได้',
    body: 'เกิดข้อขัดข้องระหว่างโหลดข้อมูลคำหรืออายะฮ์นี้ กรุณาปิดแล้วลองใหม่อีกครั้ง',
    close: 'ปิด',
  },
  ms: {
    title: 'Butiran perkataan tidak dapat dipaparkan',
    body: 'Ralat berlaku semasa memuatkan data perkataan atau ayat ini. Sila tutup dan cuba lagi.',
    close: 'Tutup',
  },
  tl: {
    title: 'Hindi maipakita ang detalye ng salita',
    body: 'Nagkaroon ng problema habang nilo-load ang salitang ito. Mangyaring isara at subukang muli.',
    close: 'Isara',
  },
  ja: {
    title: '単語の詳細を表示できませんでした',
    body: 'この単語または節の読み込み中に問題が発生しました。閉じてからもう一度お試しください。',
    close: '閉じる',
  },
  zh: {
    title: '无法显示词义详情',
    body: '加载该单词或经文数据时出现异常。请关闭后重试。',
    close: '关闭',
  },
};

interface WordPopoverErrorBoundaryProps {
  resetKey: string;
  isNightMode: boolean;
  language: AppLanguageCode;
  onClose: () => void;
  children: React.ReactNode;
}

interface WordPopoverErrorBoundaryState {
  hasError: boolean;
}

class WordPopoverErrorBoundary extends React.Component<
  WordPopoverErrorBoundaryProps,
  WordPopoverErrorBoundaryState
> {
  constructor(props: WordPopoverErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WordPopoverErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: WordPopoverErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (typeof document === 'undefined') return null;

    const { isNightMode, language, onClose } = this.props;
    const copy = ERROR_FALLBACK_COPY[language] ?? ERROR_FALLBACK_COPY.id;

    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed inset-0 z-[73] flex items-center justify-center bg-[#1A1215]/48 p-4 backdrop-blur-xs"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-sm rounded-3xl border p-5 text-center space-y-3 shadow-2xl ${
            isNightMode
              ? 'border-[#343944] bg-[#16181D] text-[#F0ECE1]'
              : 'border-[#D8CBB8] bg-[#FAF6EB] text-[#241C15]'
          }`}
        >
          <p
            className={`text-sm font-bold ${
              isNightMode ? 'text-[#F5E6C4]' : 'text-[#4A1D24]'
            }`}
          >
            {copy.title}
          </p>
          <p
            className={`text-xs leading-relaxed ${
              isNightMode ? 'text-[#C8C0B0]' : 'text-[#5B4C3E]'
            }`}
          >
            {copy.body}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              this.setState({ hasError: false });
              onClose();
            }}
            className={`btn-liquid-motion inline-flex min-h-[38px] items-center justify-center rounded-full px-5 text-xs font-bold cursor-pointer ${
              isNightMode
                ? 'bg-[#8E6F2C] text-[#FAF6EB] hover:bg-[#A68335]'
                : 'bg-[#4A1D24] text-[#FAF6EB] hover:bg-[#3A161C]'
            }`}
          >
            {copy.close}
          </button>
        </div>
      </div>,
      document.body
    );
  }
}

const MushafWordMeaningPopoverContent: React.FC<
  MushafWordMeaningPopoverProps
> = ({ target, isNightMode = false, onClose }) => {
  const { language, t } = useLanguage();
  const openedAtRef = useRef<number>(0);

  // 1. Complete Ayah QCF V2 tokens (exact same font & glyphs as main Mushaf) + fallback text
  const [ayahTokens, setAyahTokens] = useState<MushafAyahWordToken[]>([]);
  const [ayahEndToken, setAyahEndToken] = useState<MushafAyahEndToken | null>(
    null
  );
  const [fullAyahText, setFullAyahText] = useState<string>('');
  const [ayahLoading, setAyahLoading] = useState<boolean>(false);

  // 2. Active selected word inside "AYAT UTUH" & word meaning state
  const [activeWordPos, setActiveWordPos] = useState<number>(1);
  const [activeWordArabic, setActiveWordArabic] = useState<string>('');
  const [wordLoading, setWordLoading] = useState<boolean>(false);
  const [wordResult, setWordResult] = useState<WordMeaningResult | null>(null);

  // 3. Verse Tafsir picker & content state
  const prioritizedKitabs = useMemo(
    () => buildPrioritizedKitabs(language),
    [language]
  );
  const [tafsirLangFilter, setTafsirLangFilter] = useState<
    'all' | OfflineTafsirLanguageCode
  >('all');
  const [selectedKitab, setSelectedKitab] = useState<MushafKitabKey>(() =>
    getDefaultKitabForLanguage(language)
  );
  const [tafsirLoading, setTafsirLoading] = useState<boolean>(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);
  const [tafsirData, setTafsirData] = useState<MushafKitabTafsirResult | null>(
    null
  );
  const [tafsirReloadNonce, setTafsirReloadNonce] = useState<number>(0);

  const sortedAppLanguages = useMemo(
    () =>
      [...APP_LANGUAGES].sort((a, b) => {
        if (a.code === language) return -1;
        if (b.code === language) return 1;
        return 0;
      }),
    [language]
  );

  const filteredKitabs = useMemo(() => {
    if (tafsirLangFilter === 'all') return prioritizedKitabs;
    return prioritizedKitabs.filter((k) => k.langCode === tafsirLangFilter);
  }, [prioritizedKitabs, tafsirLangFilter]);

  const activeKitabMeta = useMemo(
    () =>
      OFFLINE_TAFSIR_EDITIONS.find((k) => k.key === selectedKitab) ??
      prioritizedKitabs[0] ??
      FALLBACK_KITAB_META,
    [prioritizedKitabs, selectedKitab]
  );

  // Initialize active word & defaults whenever a new word is long-pressed
  useEffect(() => {
    if (!target) return;
    openedAtRef.current = Date.now();
    void tafsirOfflineManager.refreshStats();
    setActiveWordPos(Math.max(1, Number(target.wordPosition) || 1));
    setActiveWordArabic(typeof target.textUthmani === 'string' ? target.textUthmani : '');
    setWordResult(null);
    setTafsirLangFilter('all');
    setTafsirError(null);
  }, [target]);

  // Sync default Tafsir edition with app language
  useEffect(() => {
    if (!target) return;
    setSelectedKitab(getDefaultKitabForLanguage(language));
  }, [target, language]);

  // Load 1) Exact QCF V2 word tokens (completing cross-page ayahs if needed) + fallback Unicode text
  useEffect(() => {
    if (!target) {
      setAyahTokens([]);
      setAyahEndToken(null);
      setFullAyahText('');
      setAyahLoading(false);
      return;
    }

    const controller = new AbortController();

    const initialTokens = target.ayahWords ? [...target.ayahWords] : [];
    const initialEnd = target.ayahEndMarker ?? null;
    setAyahTokens(initialTokens);
    setAyahEndToken(initialEnd);

    const syncCachedFull =
      target.fullAyahArabic?.trim() ||
      getCachedFullAyahArabicText(target.surahId, target.ayahNumber) ||
      '';
    setFullAyahText(syncCachedFull);
    setAyahLoading(initialTokens.length === 0 && !syncCachedFull);

    // Check if the ayah starts on the previous page or continues onto the next page
    const minPos =
      initialTokens.length > 0 ? initialTokens[0].wordPosition : 0;
    const needsPrevPage =
      (initialTokens.length === 0 || minPos > 1) && target.pageNumber > 1;
    const needsNextPage = !initialEnd && target.pageNumber < 604;
    const needsCurrentPage = initialTokens.length === 0;

    const pagesToFetch: number[] = [];
    if (needsCurrentPage) pagesToFetch.push(target.pageNumber);
    if (needsPrevPage) pagesToFetch.push(target.pageNumber - 1);
    if (needsNextPage) pagesToFetch.push(target.pageNumber + 1);

    if (pagesToFetch.length > 0) {
      Promise.all(
        pagesToFetch.map(async (pNum) => {
          try {
            const [pData, qcfReady] = await Promise.all([
              getOrFetchOfficialMushafPage(pNum, controller.signal),
              ensurePopoverQcfFont(pNum),
            ]);
            return { pNum, pData, qcfReady };
          } catch {
            return null;
          }
        })
      )
        .then((results) => {
          if (controller.signal.aborted) return;

          const mergedMap = new Map<number, MushafAyahWordToken>();
          for (const tk of initialTokens) {
            mergedMap.set(tk.wordPosition, tk);
          }
          let mergedEnd: MushafAyahEndToken | null = initialEnd;

          for (const res of results) {
            if (!res?.pData || !Array.isArray(res.pData.lines)) continue;
            for (const slot of res.pData.lines) {
              if (slot.kind !== 'text' || !Array.isArray(slot.words)) continue;
              for (const w of slot.words) {
                if (
                  !w ||
                  w.surahId !== target.surahId ||
                  w.ayahNumber !== target.ayahNumber
                ) {
                  continue;
                }
                const safeCodeV2 = typeof w.codeV2 === 'string' ? w.codeV2 : '';
                const safeUthmani =
                  typeof w.textUthmani === 'string' ? w.textUthmani.trim() : '';
                if (w.charType === 'end') {
                  if (!mergedEnd) {
                    mergedEnd = {
                      codeV2: safeCodeV2,
                      pageNumber: res.pNum,
                      useFallbackFont: !res.qcfReady || !safeCodeV2,
                    };
                  }
                } else {
                  mergedMap.set(w.wordPosition, {
                    wordPosition: w.wordPosition,
                    textUthmani: safeUthmani,
                    codeV2: safeCodeV2,
                    pageNumber: res.pNum,
                    useFallbackFont: !res.qcfReady || !safeCodeV2,
                  });
                }
              }
            }
          }

          const sortedTokens = Array.from(mergedMap.values()).sort(
            (a, b) => a.wordPosition - b.wordPosition
          );
          if (sortedTokens.length > 0) {
            setAyahTokens(sortedTokens);
            setAyahEndToken(mergedEnd);
            setAyahLoading(false);
          }
        })
        .catch(() => {
          // Handled by fallback resolver below
        });
    }

    // Also ensure fallback full text is cached/resolved if QCF tokens are unavailable
    if (initialTokens.length === 0) {
      resolveFullAyahArabicText(
        target.surahId,
        target.ayahNumber,
        target.pageNumber,
        controller.signal
      )
        .then((resolvedText) => {
          if (controller.signal.aborted) return;
          const cleaned = resolvedText.trim();
          if (cleaned) {
            setFullAyahText(cleaned);
          }
          setAyahLoading(false);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setAyahLoading(false);
        });
    }

    return () => {
      controller.abort();
    };
  }, [target]);

  // Load 2) Selected Word Meaning (updates smoothly when clicking any word in "AYAT UTUH" or switching language)
  useEffect(() => {
    if (!target) {
      setWordResult(null);
      setWordLoading(false);
      return;
    }

    const controller = new AbortController();
    const fallbackWordList = fullAyahText
      ? splitUthmaniWordsPreservingWaqf(fullAyahText)
      : [];
    const verseWordTotal =
      ayahTokens.length > 0
        ? ayahTokens.length
        : fallbackWordList.length || target.verseWordCount;

    let loadingTimer: number | null = null;
    const isSameAyah =
      wordResult?.surahId === target.surahId &&
      wordResult?.ayahNumber === target.ayahNumber;

    if (!isSameAyah) {
      setWordLoading(true);
    } else {
      loadingTimer = window.setTimeout(() => {
        if (!controller.signal.aborted) {
          setWordLoading(true);
        }
      }, 120);
    }

    resolveWordMeaningForLanguage({
      surahId: target.surahId,
      ayahNumber: target.ayahNumber,
      wordPosition: activeWordPos,
      verseWordCount: verseWordTotal,
      arabicText: activeWordArabic || target.textUthmani,
      language,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        if (loadingTimer !== null) {
          window.clearTimeout(loadingTimer);
          loadingTimer = null;
        }
        setWordResult(res);
        setWordLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        if (loadingTimer !== null) {
          window.clearTimeout(loadingTimer);
          loadingTimer = null;
        }
        setWordLoading(false);
      });

    return () => {
      if (loadingTimer !== null) {
        window.clearTimeout(loadingTimer);
      }
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, activeWordPos, activeWordArabic, language]);

  // Load 3) Selected Tafsir for this Ayah
  useEffect(() => {
    if (!target) {
      setTafsirData(null);
      setTafsirError(null);
      setTafsirLoading(false);
      return;
    }

    let cancelled = false;
    const cached = getCachedKitabTafsir(
      selectedKitab,
      target.surahId,
      target.ayahNumber
    );
    setTafsirError(null);
    if (cached) {
      setTafsirData(cached);
      if (cached.isOffline) {
        setTafsirLoading(false);
        return;
      }
    } else {
      setTafsirData(null);
    }

    setTafsirLoading(!cached);
    fetchKitabTafsir(selectedKitab, target.surahId, target.ayahNumber)
      .then((res) => {
        if (cancelled) return;
        setTafsirData(res);
        setTafsirError(null);
        setTafsirLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : t.tafsirDrawer.loadErrorFallback;
        setTafsirError(message);
        setTafsirLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    target,
    selectedKitab,
    tafsirReloadNonce,
    t.tafsirDrawer.loadErrorFallback,
  ]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (Date.now() - openedAtRef.current < 380) return;
      onClose();
    },
    [onClose]
  );

  const handleSelectLanguageFilter = (
    nextLang: 'all' | OfflineTafsirLanguageCode
  ) => {
    setTafsirLangFilter(nextLang);
    if (nextLang !== 'all') {
      const firstForLang = prioritizedKitabs.find(
        (k) => k.langCode === nextLang
      );
      if (firstForLang) {
        setSelectedKitab(firstForLang.key);
      }
    } else {
      setSelectedKitab(getDefaultKitabForLanguage(language));
    }
  };

  const handleSelectWordByPosition = useCallback(
    (wordPosition: number, wordUthmani: string) => {
      setActiveWordPos(wordPosition);
      setActiveWordArabic(wordUthmani);
    },
    []
  );

  // Fallback Unicode words (preserving attached waqf marks inside the word token)
  const fallbackAyahWords = useMemo(
    () => (fullAyahText ? splitUthmaniWordsPreservingWaqf(fullAyahText) : []),
    [fullAyahText]
  );

  if (!target || typeof document === 'undefined') return null;

  const surahDisplay =
    getSurahDisplayName(target.surahId) ||
    SURAH_BY_NUM[target.surahId]?.id ||
    `${t.card.surahPrefix} ${target.surahId}`;

  const strings = CARD_STRINGS[language] ?? CARD_STRINGS.id;
  const langMeta =
    APP_LANGUAGES.find((item) => item.code === language) ?? APP_LANGUAGES[0];

  const hasStructuredQcfWords = ayahTokens.length > 0;
  const effectiveWordCount = hasStructuredQcfWords
    ? ayahTokens.length
    : fallbackAyahWords.length > 0
      ? fallbackAyahWords.length
      : target.verseWordCount;

  const isInitialTargetWord = activeWordPos === target.wordPosition;
  const activeWordResult =
    wordResult &&
    wordResult.surahId === target.surahId &&
    wordResult.ayahNumber === target.ayahNumber &&
    wordResult.wordPosition === activeWordPos
      ? wordResult
      : null;

  // Match the active word token in QCF V2 so "Makna Kata Dipilih" uses the exact same Mushaf font
  const activeQcfToken =
    ayahTokens.find((tk) => tk.wordPosition === activeWordPos) ?? null;

  const selectedWordDisplay = (() => {
    if (activeQcfToken && !activeQcfToken.useFallbackFont && activeQcfToken.codeV2) {
      return {
        text: activeQcfToken.codeV2,
        fontFamily: getWordTokenFontFamily(activeQcfToken.pageNumber, false),
      };
    }
    if (isInitialTargetWord && !target.useFallbackFont && target.codeV2) {
      return {
        text: target.codeV2,
        fontFamily: getWordTokenFontFamily(target.pageNumber, false),
      };
    }
    const rawFallback =
      (activeQcfToken?.textUthmani && activeQcfToken.textUthmani.trim()) ||
      (activeWordArabic && activeWordArabic.trim()) ||
      (activeWordResult?.arabicText && activeWordResult.arabicText.trim()) ||
      (isInitialTargetWord && target.textUthmani?.trim()) ||
      '';
    return {
      text: cleanUthmanicText(rawFallback),
      fontFamily: FALLBACK_MUSHAF_FONT_STACK,
    };
  })();

  const isOfflineTafsir =
    Boolean(tafsirData?.isOffline) ||
    tafsirOfflineManager.isSurahDownloaded(selectedKitab, target.surahId);

  const getEmptyTafsirMessage = (edition: OfflineTafsirEditionMeta): string => {
    if (edition.key === 'mukhtasar') return t.tafsirDrawer.customEmptyMukhtasar;
    if (edition.key === 'tabari') return t.tafsirDrawer.customEmptyTabari;
    if (edition.key === 'wahidi') return t.tafsirDrawer.customEmptyWahidi;
    if (edition.key === 'ibn_ashur') return t.tafsirDrawer.customEmptyIbnAshur;
    if (edition.key === 'ar_mukhtasar') {
      return 'التفسير المختصر لهذه الآية غير متوفر حالياً.';
    }
    return t.tafsirDrawer.customEmptyGeneric(edition.shortTitle);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${strings.meaningHeading}: ${surahDisplay} ${t.detail.ayahLabel(target.ayahNumber)}`}
      onClick={handleBackdropClick}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[73] flex items-end sm:items-center justify-center bg-[#1A1215]/48 backdrop-blur-xs sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className={`flex w-full max-w-xl max-h-[86dvh] flex-col rounded-t-3xl sm:rounded-3xl border overflow-hidden transition-colors ${
          isNightMode
            ? 'border-[#343944] bg-[#16181D] text-[#F0ECE1] shadow-[0_-12px_40px_rgba(0,0,0,0.6)]'
            : 'border-[#D8CBB8] bg-[#FAF6EB] text-[#241C15] shadow-[0_-12px_40px_rgba(36,28,21,0.3)]'
        }`}
      >
        {/* Mobile grabber bar */}
        <div
          aria-hidden="true"
          className="flex justify-center pt-2.5 pb-1 sm:hidden"
        >
          <span
            className={`h-1 w-10 rounded-full ${
              isNightMode ? 'bg-[#3C414E]' : 'bg-[#CDB89E]'
            }`}
          />
        </div>

        {/* Sticky Header: Surah · Ayah + Word Position + Easy Close */}
        <div
          className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-5 py-3 ${
            isNightMode
              ? 'border-[#2D323D] bg-[#1D2027]'
              : 'border-[#D8CBB8]/80 bg-[#F3ECE0]'
          }`}
        >
          <div className="min-w-0">
            <p
              className={`truncate text-sm sm:text-base font-bold ${
                isNightMode ? 'text-[#F5E6C4]' : 'text-[#4A1D24]'
              }`}
            >
              {surahDisplay} · {t.detail.ayahLabel(target.ayahNumber)}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                  isNightMode
                    ? 'bg-[#2C313D] text-[#E3BE72]'
                    : 'bg-[#E9DFCD] text-[#75581C]'
                }`}
              >
                {strings.wordBadge(activeWordPos, effectiveWordCount)}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10.5px] font-semibold ${
                  isNightMode ? 'text-[#C8C0B0]' : 'text-[#6B5A4D]'
                }`}
              >
                <Globe className="h-3 w-3 text-[#8E6F2C]" />
                <span>{langMeta.nativeName}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={t.mushafReader.quickJumpCloseAria}
            className={`btn-liquid-motion flex h-9 w-9 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
              isNightMode
                ? 'border-[#3C414E] bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-[#EFE7D6]'
            }`}
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Scrollable Content in Strict Top-to-Bottom Order:
            1) Full Ayah Text (Exact Main Mushaf QCF V2 Font) -> 2) Selected Word Meaning -> 3) Tafsir Options */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3.5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
          {/* 1. PALING ATAS: Teks Ayat Secara Utuh (Exact Same Font & Glyphs as Main Mushaf) */}
          <section
            aria-label={strings.fullAyahHeading}
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-2 ${
              isNightMode
                ? 'border-[#2D323D] bg-gradient-to-br from-[#212530] via-[#1C1F26] to-[#191C22]'
                : 'border-[#D8CBB8] bg-gradient-to-br from-[#FFFDF8] via-[#FAF4E8] to-[#F3EAD8] shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10.5px] font-bold uppercase tracking-wider ${
                  isNightMode ? 'text-[#E3BE72]' : 'text-[#75581C]'
                }`}
              >
                {strings.fullAyahHeading}
              </span>
              <span
                className={`text-[10.5px] font-semibold tabular-nums ${
                  isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
                }`}
              >
                {t.mushafReader.pageShort(target.pageNumber)}
              </span>
            </div>

            {ayahLoading && !hasStructuredQcfWords && fallbackAyahWords.length === 0 ? (
              <div className="space-y-2 py-2" aria-busy="true">
                <div
                  className={`h-4 w-full rounded animate-pulse ${
                    isNightMode ? 'bg-[#2C313D]' : 'bg-[#EAE0D0]'
                  }`}
                />
                <div
                  className={`h-4 w-5/6 ms-auto rounded animate-pulse ${
                    isNightMode ? 'bg-[#2C313D]' : 'bg-[#EAE0D0]'
                  }`}
                />
              </div>
            ) : hasStructuredQcfWords ? (
              <p
                dir="rtl"
                lang="ar"
                className={`text-[24px] sm:text-[27px] leading-[2.3] text-right ${
                  isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
                }`}
              >
                {ayahTokens.map((token, idx) => {
                  const isSelected = token.wordPosition === activeWordPos;
                  const useFallback = token.useFallbackFont || !token.codeV2;
                  const glyphText = useFallback
                    ? cleanUthmanicText(token.textUthmani)
                    : token.codeV2;
                  const tokenFont = getWordTokenFontFamily(
                    token.pageNumber,
                    useFallback
                  );

                  return (
                    <React.Fragment key={`qcf-w-${token.wordPosition}`}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectWordByPosition(
                            token.wordPosition,
                            token.textUthmani
                          );
                        }}
                        style={{ fontFamily: tokenFont }}
                        className={`ayah-word-chip ${
                          isNightMode
                            ? 'ayah-word-chip--night'
                            : 'ayah-word-chip--day'
                        } ${
                          isSelected
                            ? isNightMode
                              ? 'ayah-word-liquid-active ayah-word-liquid-active--night'
                              : 'ayah-word-liquid-active ayah-word-liquid-active--day'
                            : ''
                        }`}
                      >
                        <span>{glyphText}</span>
                      </button>
                      {idx < ayahTokens.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  );
                })}{' '}
                {ayahEndToken && !ayahEndToken.useFallbackFont && ayahEndToken.codeV2 ? (
                  <span
                    aria-hidden="true"
                    style={{
                      fontFamily: getWordTokenFontFamily(
                        ayahEndToken.pageNumber,
                        false
                      ),
                    }}
                    className={`mushaf-qcf-end inline-block align-baseline ${
                      isNightMode ? 'text-[#D4B475]' : 'text-[#7C6335]'
                    }`}
                  >
                    {ayahEndToken.codeV2}
                  </span>
                ) : (
                  <span
                    className={`font-arabic-quran text-[0.92em] ${
                      isNightMode ? 'text-[#D4B475]' : 'text-[#7C6335]'
                    }`}
                  >
                    ﴿{toArabicIndicDigits(target.ayahNumber)}﴾
                  </span>
                )}
              </p>
            ) : fallbackAyahWords.length > 0 ? (
              <p
                dir="rtl"
                lang="ar"
                className={`font-arabic-quran text-[23px] sm:text-[26px] leading-[2.3] text-right ${
                  isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
                }`}
              >
                {fallbackAyahWords.map((w, idx) => {
                  const wordPosition = idx + 1;
                  const isSelected = wordPosition === activeWordPos;
                  return (
                    <React.Fragment key={`fallback-w-${idx}`}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectWordByPosition(wordPosition, w);
                        }}
                        className={`ayah-word-chip ${
                          isNightMode
                            ? 'ayah-word-chip--night'
                            : 'ayah-word-chip--day'
                        } ${
                          isSelected
                            ? isNightMode
                              ? 'ayah-word-liquid-active ayah-word-liquid-active--night'
                              : 'ayah-word-liquid-active ayah-word-liquid-active--day'
                            : ''
                        }`}
                      >
                        <span>{w}</span>
                      </button>
                      {idx < fallbackAyahWords.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  );
                })}{' '}
                <span
                  className={`font-arabic-quran text-[0.92em] ${
                    isNightMode ? 'text-[#D4B475]' : 'text-[#7C6335]'
                  }`}
                >
                  ﴿{toArabicIndicDigits(target.ayahNumber)}﴾
                </span>
              </p>
            ) : (
              <p
                dir="rtl"
                lang="ar"
                style={{ fontFamily: selectedWordDisplay.fontFamily }}
                className={`text-[24px] leading-[2.1] text-right ${
                  isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
                }`}
              >
                {selectedWordDisplay.text}{' '}
                <span
                  className={`font-arabic-quran text-[0.92em] ${
                    isNightMode ? 'text-[#D4B475]' : 'text-[#7C6335]'
                  }`}
                >
                  ﴿{toArabicIndicDigits(target.ayahNumber)}﴾
                </span>
              </p>
            )}
          </section>

          {/* 2. DI BAWAH AYAT UTUH: Makna Kata yang Dipilih */}
          <section
            aria-label={strings.meaningHeading}
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 ${
              isNightMode
                ? 'border-[#3C414E] bg-[#20242D]'
                : 'border-[#D8CBB8] bg-[#F4EDE0]/85 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider ${
                  isNightMode ? 'text-[#E3BE72]' : 'text-[#75581C]'
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{strings.meaningHeading}</span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div
                className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-3.5 py-2 text-center ${
                  isNightMode
                    ? 'border-[#3C414E] bg-[#16181D]'
                    : 'border-[#D8CBB8]/85 bg-[#FFFDFA]'
                }`}
              >
                <span
                  dir="rtl"
                  lang="ar"
                  style={{ fontFamily: selectedWordDisplay.fontFamily }}
                  className={`mushaf-qcf-word text-[27px] leading-[1.75] select-text ${
                    isNightMode ? 'text-[#F6ECFF]' : 'text-[#4C1D7A]'
                  }`}
                >
                  {selectedWordDisplay.text}
                </span>
                {activeWordResult?.transliteration && (
                  <span
                    className={`text-[11px] font-medium italic ${
                      isNightMode ? 'text-[#D4B475]' : 'text-[#75581C]'
                    }`}
                  >
                    {activeWordResult.transliteration}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                {wordLoading || !activeWordResult ? (
                  <div className="space-y-1.5 py-1" aria-busy="true">
                    <div
                      className={`h-3.5 w-4/5 rounded animate-pulse ${
                        isNightMode ? 'bg-[#2C313D]' : 'bg-[#E5D9C3]'
                      }`}
                    />
                    <div
                      className={`h-3 w-3/5 rounded animate-pulse ${
                        isNightMode ? 'bg-[#2C313D]' : 'bg-[#E5D9C3]'
                      }`}
                    />
                  </div>
                ) : (
                  <p
                    dir={langMeta.dir}
                    lang={language}
                    className={`font-bold leading-snug transition-opacity duration-200 ${
                      isNightMode ? 'text-[#F3EFE6]' : 'text-[#241C15]'
                    } ${
                      langMeta.dir === 'rtl'
                        ? 'font-arabic text-right text-lg'
                        : 'text-left text-sm sm:text-[15px]'
                    }`}
                  >
                    {activeWordResult.wordMeaning || '—'}
                  </p>
                )}

                {!wordLoading &&
                  activeWordResult?.ayahContextMeaning &&
                  activeWordResult.isOfflineFallback && (
                    <div
                      className={`pt-1.5 mt-1 border-t ${
                        isNightMode ? 'border-[#343944]' : 'border-[#D8CBB8]/65'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-semibold mb-0.5 ${
                          isNightMode ? 'text-[#E3BE72]' : 'text-[#75581C]'
                        }`}
                      >
                        {strings.contextHeading}:
                      </p>
                      <p
                        dir={langMeta.dir}
                        lang={language}
                        className={`text-[11.5px] leading-relaxed line-clamp-3 ${
                          isNightMode ? 'text-[#C8C0B0]' : 'text-[#5B4C3E]'
                        }`}
                      >
                        {activeWordResult.ayahContextMeaning}
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </section>

          {/* 3. DI BAWAH MAKNA KATA: Pilihan Tafsir Ayat */}
          <section
            aria-label={strings.tafsirHeading}
            className={`rounded-2xl border overflow-hidden ${
              isNightMode
                ? 'border-[#2D323D] bg-[#1C1F26]'
                : 'border-[#D8CBB8] bg-white/88 shadow-2xs'
            }`}
          >
            {/* Tafsir Section Header + Language/Edition Selectors */}
            <div
              className={`border-b p-3 sm:p-3.5 space-y-2.5 ${
                isNightMode
                  ? 'border-[#2D323D] bg-[#20242D]'
                  : 'border-[#D8CBB8]/70 bg-[#F7F1E4]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider ${
                    isNightMode ? 'text-[#E3BE72]' : 'text-[#75581C]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span>{strings.tafsirHeading}</span>
                </span>

                {isOfflineTafsir && (
                  <span
                    className={`inline-flex items-center gap-1 text-[10.5px] font-semibold ${
                      isNightMode ? 'text-[#8FD19E]' : 'text-[#1E5E33]'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>{t.tafsirDrawer.savedOfflineBadge}</span>
                  </span>
                )}
              </div>

              {/* Compact Language Filter + Edition Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <Globe className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E6F2C]" />
                  <select
                    value={tafsirLangFilter}
                    onChange={(e) =>
                      handleSelectLanguageFilter(
                        e.target.value as 'all' | OfflineTafsirLanguageCode
                      )
                    }
                    aria-label={t.tafsirDrawer.langSelectAria}
                    className={`w-full min-h-[36px] appearance-none rounded-xl border ps-8 pe-8 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                      isNightMode
                        ? 'border-[#3C414E] bg-[#16181D] text-[#F0ECE1] focus:border-[#D4B475]'
                        : 'border-[#D8CBB8] bg-white/95 text-[#4A1D24] focus:border-[#4A1D24]'
                    }`}
                  >
                    <option value="all">{strings.allLanguagesOption}</option>
                    {sortedAppLanguages.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className={`pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                      isNightMode ? 'text-[#D4B475]' : 'text-[#4A1D24]'
                    }`}
                  />
                </div>

                <div className="relative">
                  <Layers className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E6F2C]" />
                  <select
                    value={selectedKitab}
                    onChange={(e) =>
                      setSelectedKitab(e.target.value as MushafKitabKey)
                    }
                    aria-label={t.tafsirDrawer.editionSelectAria}
                    className={`w-full min-h-[36px] appearance-none rounded-xl border ps-8 pe-8 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                      isNightMode
                        ? 'border-[#3C414E] bg-[#16181D] text-[#F0ECE1] focus:border-[#D4B475]'
                        : 'border-[#D8CBB8] bg-white/95 text-[#4A1D24] focus:border-[#4A1D24]'
                    }`}
                  >
                    {filteredKitabs.map((k) => (
                      <option key={k.key} value={k.key}>
                        {k.shortTitle} ({k.langLabel})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className={`pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                      isNightMode ? 'text-[#D4B475]' : 'text-[#4A1D24]'
                    }`}
                  />
                </div>
              </div>

              {/* Scrollable Quick Choice Pills for Tafsir Editions */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {filteredKitabs.map((k) => {
                  const isActive = selectedKitab === k.key;
                  return (
                    <button
                      key={k.key}
                      type="button"
                      onClick={() => setSelectedKitab(k.key)}
                      className={`btn-liquid-motion shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        isActive
                          ? isNightMode
                            ? 'border-[#D4B475] bg-[#8E6F2C] text-[#FAF6EB]'
                            : 'border-[#4A1D24] bg-[#4A1D24] text-[#FAF6EB]'
                          : k.langCode === language
                            ? isNightMode
                              ? 'border-[#8E6F2C]/60 bg-[#272B36] text-[#F3EFE6] hover:bg-[#313644]'
                              : 'border-[#9C7A3C] bg-[#EFE6D5] text-[#4A1D24] hover:bg-[#E7DAC2]'
                            : isNightMode
                              ? 'border-[#3C414E] bg-[#16181D] text-[#D8D1C2] hover:bg-[#252933]'
                              : 'border-[#D8CBB8] bg-white/85 text-[#4A1D24] hover:bg-[#EFE7D6]'
                      }`}
                    >
                      {k.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tafsir Body */}
            <div className="p-3.5 sm:p-4 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                <p
                  className={`text-xs font-bold ${
                    isNightMode ? 'text-[#F3EFE6]' : 'text-[#4A1D24]'
                  }`}
                >
                  {activeKitabMeta.title}
                </p>
                <span
                  className={`text-[10.5px] font-medium ${
                    isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
                  }`}
                >
                  {activeKitabMeta.langLabel}
                </span>
              </div>

              {tafsirLoading ? (
                <div className="space-y-2 py-1" aria-busy="true">
                  <div
                    className={`h-3 w-full rounded animate-pulse ${
                      isNightMode ? 'bg-[#2C313D]' : 'bg-[#EAE0D0]'
                    }`}
                  />
                  <div
                    className={`h-3 w-11/12 rounded animate-pulse ${
                      isNightMode ? 'bg-[#2C313D]' : 'bg-[#EAE0D0]'
                    }`}
                  />
                  <div
                    className={`h-3 w-4/5 rounded animate-pulse ${
                      isNightMode ? 'bg-[#2C313D]' : 'bg-[#EAE0D0]'
                    }`}
                  />
                </div>
              ) : tafsirError ? (
                <div className="flex flex-col items-start gap-2.5 py-1">
                  <div
                    className={`flex items-start gap-2 text-xs ${
                      isNightMode ? 'text-[#F09A9E]' : 'text-[#8B2635]'
                    }`}
                  >
                    <WifiOff className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{tafsirError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTafsirReloadNonce((n) => n + 1)}
                    className={`btn-liquid-motion inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                      isNightMode
                        ? 'border-[#3C414E] bg-[#252932] text-[#F0ECE1] hover:bg-[#313643]'
                        : 'border-[#D8CBB8] bg-[#FAF6EB] text-[#4A1D24] hover:bg-[#EFE7D6]'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{t.tafsirDrawer.retryBtn}</span>
                  </button>
                </div>
              ) : tafsirData?.status === 'empty' ||
                (tafsirData &&
                  (!Array.isArray(tafsirData.paragraphs) ||
                    tafsirData.paragraphs.length === 0)) ? (
                <p
                  className={`text-xs sm:text-sm leading-relaxed italic ${
                    isNightMode ? 'text-[#B5AEA0]' : 'text-[#6B5A4D]'
                  }`}
                >
                  {getEmptyTafsirMessage(activeKitabMeta)}
                </p>
              ) : tafsirData && Array.isArray(tafsirData.paragraphs) ? (
                <div
                  dir={activeKitabMeta.dir}
                  lang={activeKitabMeta.langCode}
                  className={
                    activeKitabMeta.dir === 'rtl'
                      ? `font-arabic text-right text-[17px] sm:text-[18px] leading-[1.95] space-y-2.5 ${
                          isNightMode ? 'text-[#F0ECE1]' : 'text-[#241C15]'
                        }`
                      : `text-left text-xs sm:text-sm leading-relaxed space-y-2 ${
                          isNightMode ? 'text-[#E3DDD0]' : 'text-[#2F241D]'
                        }`
                  }
                >
                  {tafsirData.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const MushafWordMeaningPopover: React.FC<
  MushafWordMeaningPopoverProps
> = ({ target, isNightMode = false, onClose }) => {
  const { language } = useLanguage();
  if (!target) return null;

  const resetKey = `${target.pageNumber}-${target.surahId}-${target.ayahNumber}-${target.wordPosition}`;

  return (
    <WordPopoverErrorBoundary
      resetKey={resetKey}
      isNightMode={isNightMode}
      language={language}
      onClose={onClose}
    >
      <MushafWordMeaningPopoverContent
        target={target}
        isNightMode={isNightMode}
        onClose={onClose}
      />
    </WordPopoverErrorBoundary>
  );
};
