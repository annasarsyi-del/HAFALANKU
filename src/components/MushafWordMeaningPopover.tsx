import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Globe, Sparkles, X } from 'lucide-react';
import { getSurahDisplayName, SURAH_BY_NUM } from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import { APP_LANGUAGES, type AppLanguageCode } from '../i18n/types';
import {
  resolveWordMeaningForLanguage,
  type WordMeaningResult,
} from '../lib/wordByWordMeaning';
import { getQcfFontFamily } from '../lib/mushafOfflineDb';

export interface MushafWordLongPressTarget {
  pageNumber: number;
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  verseWordCount: number;
  textUthmani: string;
  codeV2: string;
  useFallbackFont: boolean;
  anchorX: number;
  anchorY: number;
}

export interface MushafWordMeaningPopoverProps {
  target: MushafWordLongPressTarget | null;
  onOpenTafsir: (
    pageNumber: number,
    surahId: number,
    ayahNumber: number
  ) => void;
  onClose: () => void;
}

const POPOVER_WIDTH = 284;
const POPOVER_ESTIMATED_HEIGHT = 248;
const EDGE_MARGIN = 12;

interface WordPopoverStrings {
  wordBadge: (pos: number, total: number) => string;
  meaningHeading: string;
  transliterationLabel: string;
  contextHeading: string;
  loadingLabel: string;
  openTafsirBtn: string;
}

const POPOVER_STRINGS: Record<AppLanguageCode, WordPopoverStrings> = {
  id: {
    wordBadge: (pos, total) =>
      total > 0 ? `Kata ke-${pos} dari ${total}` : `Kata ke-${pos}`,
    meaningHeading: 'Makna Kata',
    transliterationLabel: 'Transliterasi',
    contextHeading: 'Konteks Makna Ayat',
    loadingLabel: 'Memuat makna kata...',
    openTafsirBtn: 'Buka Tafsir Ayat Ini',
  },
  en: {
    wordBadge: (pos, total) =>
      total > 0 ? `Word ${pos} of ${total}` : `Word #${pos}`,
    meaningHeading: 'Word Meaning',
    transliterationLabel: 'Transliteration',
    contextHeading: 'Verse Context',
    loadingLabel: 'Loading word meaning...',
    openTafsirBtn: 'Open Verse Tafsir',
  },
  ar: {
    wordBadge: (pos, total) =>
      total > 0 ? `الكلمة ${pos} من ${total}` : `الكلمة ${pos}`,
    meaningHeading: 'معنى الكلمة',
    transliterationLabel: 'النطق',
    contextHeading: 'سياق معنى الآية',
    loadingLabel: 'جارٍ تحميل معنى الكلمة...',
    openTafsirBtn: 'عرض تفسير هذه الآية',
  },
  ff: {
    wordBadge: (pos, total) =>
      total > 0 ? `Konngol ${pos} nder ${total}` : `Konngol #${pos}`,
    meaningHeading: 'Maanaa Konngol',
    transliterationLabel: 'Tarjama Harfeere',
    contextHeading: 'Maanaa Aaya',
    loadingLabel: 'Ina loowa maanaa konngol...',
    openTafsirBtn: 'Uddit Tafsiir Aaya O',
  },
  fr: {
    wordBadge: (pos, total) =>
      total > 0 ? `Mot ${pos} sur ${total}` : `Mot n°${pos}`,
    meaningHeading: 'Sens du Mot',
    transliterationLabel: 'Translittération',
    contextHeading: 'Contexte du Verset',
    loadingLabel: 'Chargement du sens du mot...',
    openTafsirBtn: 'Ouvrir le Tafsir du Verset',
  },
  th: {
    wordBadge: (pos, total) =>
      total > 0 ? `คำที่ ${pos} จาก ${total}` : `คำที่ ${pos}`,
    meaningHeading: 'ความหมายของคำ',
    transliterationLabel: 'คำอ่าน',
    contextHeading: 'บริบทความหมายของอายะฮ์',
    loadingLabel: 'กำลังโหลดความหมายของคำ...',
    openTafsirBtn: 'เปิดตัฟซีรอายะฮ์นี้',
  },
  ms: {
    wordBadge: (pos, total) =>
      total > 0 ? `Perkataan ke-${pos} daripada ${total}` : `Perkataan ke-${pos}`,
    meaningHeading: 'Makna Perkataan',
    transliterationLabel: 'Transliterasi',
    contextHeading: 'Konteks Makna Ayat',
    loadingLabel: 'Memuatkan makna perkataan...',
    openTafsirBtn: 'Buka Tafsir Ayat Ini',
  },
  tl: {
    wordBadge: (pos, total) =>
      total > 0 ? `Salita ${pos} sa ${total}` : `Salita #${pos}`,
    meaningHeading: 'Kahulugan ng Salita',
    transliterationLabel: 'Transliterasyon',
    contextHeading: 'Konteksto ng Talata',
    loadingLabel: 'Niloload ang kahulugan ng salita...',
    openTafsirBtn: 'Buksan ang Tafsir ng Talata',
  },
  ja: {
    wordBadge: (pos, total) =>
      total > 0 ? `${total}語中 ${pos}語目` : `${pos}語目`,
    meaningHeading: '単語の意味',
    transliterationLabel: '発音表記',
    contextHeading: '節の文脈',
    loadingLabel: '単語の意味を読み込み中...',
    openTafsirBtn: 'この節のタフスィールを開く',
  },
  zh: {
    wordBadge: (pos, total) =>
      total > 0 ? `第 ${pos} / ${total} 词` : `第 ${pos} 词`,
    meaningHeading: '词汇含义',
    transliterationLabel: '音译',
    contextHeading: '经文背景释义',
    loadingLabel: '正在加载词义...',
    openTafsirBtn: '打开本节经文注释',
  },
};

export const MushafWordMeaningPopover: React.FC<
  MushafWordMeaningPopoverProps
> = ({ target, onOpenTafsir, onClose }) => {
  const { language, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WordMeaningResult | null>(null);

  useEffect(() => {
    if (!target) {
      setResult(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    resolveWordMeaningForLanguage({
      surahId: target.surahId,
      ayahNumber: target.ayahNumber,
      wordPosition: target.wordPosition,
      verseWordCount: target.verseWordCount,
      arabicText: target.textUthmani,
      language,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setResult(res);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [target, language]);

  if (!target || typeof document === 'undefined') return null;

  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 390;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 844;

  const left = Math.max(
    EDGE_MARGIN,
    Math.min(
      viewportW - POPOVER_WIDTH - EDGE_MARGIN,
      Math.round(target.anchorX - POPOVER_WIDTH / 2)
    )
  );

  const preferAboveTop = target.anchorY - POPOVER_ESTIMATED_HEIGHT - 16;
  const preferBelowTop = target.anchorY + 20;
  const top =
    preferAboveTop >= EDGE_MARGIN
      ? preferAboveTop
      : Math.max(
          EDGE_MARGIN,
          Math.min(
            viewportH - POPOVER_ESTIMATED_HEIGHT - EDGE_MARGIN,
            preferBelowTop
          )
        );

  const surahDisplay =
    getSurahDisplayName(target.surahId) ||
    SURAH_BY_NUM[target.surahId]?.id ||
    `${t.card.surahPrefix} ${target.surahId}`;

  const strings = POPOVER_STRINGS[language] ?? POPOVER_STRINGS.id;
  const langMeta =
    APP_LANGUAGES.find((item) => item.code === language) ?? APP_LANGUAGES[0];

  const displayedArabicWord =
    (result?.arabicText && result.arabicText.trim()) ||
    (target.textUthmani && target.textUthmani.trim()) ||
    target.codeV2;

  const useQcfGlyphForDisplay =
    !result?.arabicText?.trim() &&
    !target.textUthmani?.trim() &&
    !target.useFallbackFont;

  const qcfFontFamily = getQcfFontFamily(target.pageNumber);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${strings.meaningHeading}: ${surahDisplay} ${t.detail.ayahLabel(target.ayahNumber)}`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[73] bg-[#241C15]/18 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          left: `${left}px`,
          top: `${top}px`,
          width: `${POPOVER_WIDTH}px`,
        }}
        className="fixed rounded-2xl border border-[#D8CBB8] bg-[#FAF6EB]/98 backdrop-blur-xl p-3 shadow-[0_18px_44px_rgba(45,20,24,0.26),inset_0_1px_1.5px_rgba(255,255,255,0.92)] space-y-2.5"
      >
        {/* Header: Surah & Ayah + Word Position + Close */}
        <div className="flex items-start justify-between gap-2 border-b border-[#D8CBB8]/75 pb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-xs font-bold text-[#4A1D24]">
                {surahDisplay} · {t.detail.ayahLabel(target.ayahNumber)}
              </p>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-[#EFE6D5] px-1.5 py-0.5 text-[10px] font-bold text-[#75581C] tabular-nums">
                {strings.wordBadge(target.wordPosition, target.verseWordCount)}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6B5A4D]">
                <Globe className="h-2.5 w-2.5 text-[#8E6F2C]" />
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
            aria-label={t.longPressMenu.closeAria}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Arabic Word Showcase */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#D8CBB8]/80 bg-[#FFFDFA] px-3 py-2.5 text-center shadow-2xs">
          <span
            dir="rtl"
            lang="ar"
            style={
              useQcfGlyphForDisplay
                ? {
                    fontFamily: `'${qcfFontFamily}', 'Amiri Quran', 'Amiri', serif`,
                  }
                : undefined
            }
            className="font-arabic text-2xl sm:text-[26px] leading-[1.6] text-[#241C15] select-text"
          >
            {displayedArabicWord}
          </span>
          {result?.transliteration && (
            <span className="mt-0.5 text-[11px] font-medium italic text-[#75581C]">
              {result.transliteration}
            </span>
          )}
        </div>

        {/* Word Meaning in Active App Language */}
        <div className="rounded-xl border border-[#D8CBB8]/70 bg-[#F3ECE0]/70 px-3 py-2 space-y-1">
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#75581C]">
              <Sparkles className="h-2.5 w-2.5 text-[#8E6F2C]" />
              <span>{strings.meaningHeading}</span>
            </span>
          </div>

          {loading ? (
            <div className="space-y-1.5 py-1" aria-busy="true">
              <div className="h-3 w-4/5 rounded bg-[#E5D9C3] animate-pulse" />
              <div className="h-2.5 w-3/5 rounded bg-[#E5D9C3] animate-pulse" />
            </div>
          ) : (
            <p
              dir={langMeta.dir}
              lang={language}
              className={`font-bold text-[#241C15] leading-snug ${
                langMeta.dir === 'rtl'
                  ? 'font-arabic text-right text-base'
                  : 'text-left text-xs sm:text-[13px]'
              }`}
            >
              {result?.wordMeaning || '—'}
            </p>
          )}

          {!loading &&
            result?.ayahContextMeaning &&
            result.isOfflineFallback && (
              <div className="pt-1.5 mt-1 border-t border-[#D8CBB8]/60">
                <p className="text-[10px] font-semibold text-[#75581C] mb-0.5">
                  {strings.contextHeading}:
                </p>
                <p
                  dir={langMeta.dir}
                  lang={language}
                  className="text-[11px] leading-relaxed text-[#5B4C3E] line-clamp-3"
                >
                  {result.ayahContextMeaning}
                </p>
              </div>
            )}
        </div>

        {/* Shortcut to Open Full Mushaf Tafsir for this Ayah */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenTafsir(target.pageNumber, target.surahId, target.ayahNumber);
            onClose();
          }}
          className="flex w-full min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#4A1D24] px-3 py-1.5 text-xs font-bold text-[#FAF6EB] shadow-2xs hover:bg-[#3B161C] active:scale-[0.98] transition-all cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#E7DEC8]" />
          <span>{strings.openTafsirBtn}</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
