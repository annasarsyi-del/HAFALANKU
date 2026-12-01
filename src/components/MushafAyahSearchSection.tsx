import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Loader2, Search, Sparkles, X } from 'lucide-react';
import { getSurahDisplayName, SURAH_BY_NUM } from '../data/mushaf';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguageCode } from '../i18n/types';
import {
  searchLocalMushafAyahs,
  searchMushafAyahsWithRemoteFallback,
  type AyahSearchMatch,
} from '../lib/mushafAyahSearch';

export interface MushafAyahSearchSectionProps {
  onSelectMatch: (match: AyahSearchMatch) => void;
  onPreloadPages?: (pageNumbers: number[]) => void;
}

interface AyahSearchCopy {
  heading: string;
  placeholder: string;
  clearAria: string;
  matchesCount: (count: number) => string;
  searchingMore: string;
  noResults: string;
  hint: string;
}

const AYAH_SEARCH_COPY: Record<AppLanguageCode, AyahSearchCopy> = {
  id: {
    heading: 'Cari Ayat (Teks Arab / Surat:Ayat)',
    placeholder: 'Ketik lafaz Arab atau Surat:Ayat (mis. الحمد لله / 2:255)...',
    clearAria: 'Hapus teks pencarian ayat',
    matchesCount: (count) =>
      count === 1
        ? '1 ayat cocok ditemukan'
        : `${count} kemungkinan ayat mirip ditemukan`,
    searchingMore: 'Mencari kemiripan ayat lainnya...',
    noResults:
      'Tidak ditemukan ayat yang cocok. Ketik potongan teks Arab ayat atau nomor Surat:Ayat (contoh: 2:255).',
    hint: 'Ketik potongan ayat Arab (tanpa harakat) untuk menampilkan semua ayat yang mirip.',
  },
  en: {
    heading: 'Search Ayah (Arabic Text / Surah:Ayah)',
    placeholder: 'Type Arabic verse text or Surah:Ayah (e.g. الحمد لله / 2:255)...',
    clearAria: 'Clear ayah search query',
    matchesCount: (count) =>
      count === 1
        ? '1 matching ayah found'
        : `${count} similar ayah possibilities found`,
    searchingMore: 'Searching for more similar verses...',
    noResults:
      'No matching ayah found. Type Arabic verse words or Surah:Ayah number (e.g. 2:255).',
    hint: 'Type Arabic words (with or without diacritics) to see all similar verses.',
  },
  ar: {
    heading: 'بحث عن آية (بنص الآية أو السورة:الآية)',
    placeholder: 'اكتب كلمات من الآية أو رقم السورة:الآية (مثل: الحمد لله أو 2:255)...',
    clearAria: 'مسح نص البحث',
    matchesCount: (count) =>
      count === 1
        ? 'تم العثور على آية واحدة مطابقة'
        : `تم العثور على ${count} آيات متشابهة أو مطابقة`,
    searchingMore: 'جارٍ البحث عن آيات متشابهة أخرى...',
    noResults:
      'لم يتم العثور على آية مطابقة. اكتب كلمات بالعربية أو رقم السورة:الآية (مثل 2:255).',
    hint: 'اكتب جزءاً من الآية (بدون تشكيل) لعرض جميع الآيات المتشابهة.',
  },
  ff: {
    heading: 'Yiylo Aaya (Binndol Arab / Suura:Aaya)',
    placeholder: 'Winndu konngol Arab walla Suura:Aaya (yeru: الحمد لله / 2:255)...',
    clearAria: 'Momtu njiylawu aaya',
    matchesCount: (count) => `${count} aayaaji nannduɗiojiama`,
    searchingMore: 'Ina yiyloo aayaaji nannduɗi goɗɗi...',
    noResults: 'Alaa aaya yiytaa. Winndu binndol Arab walla Suura:Aaya (2:255).',
    hint: 'Winndu konngol aaya Arab ngam yiyde aayaaji nannduɗi fof.',
  },
  fr: {
    heading: 'Rechercher un Verset (Texte Arabe / Sourate:Verset)',
    placeholder: 'Tapez le texte arabe ou Sourate:Verset (ex. الحمد لله / 2:255)...',
    clearAria: 'Effacer la recherche de verset',
    matchesCount: (count) =>
      count === 1
        ? '1 verset correspondant trouvé'
        : `${count} versets similaires trouvés`,
    searchingMore: 'Recherche d’autres versets similaires...',
    noResults:
      'Aucun verset trouvé. Tapez des mots arabes ou Sourate:Verset (ex. 2:255).',
    hint: 'Tapez quelques mots en arabe (sans voyelles) pour voir les versets similaires.',
  },
  th: {
    heading: 'ค้นหาอายะฮ์ (ข้อความภาษาอาหรับ / ซูเราะฮ์:อายะฮ์)',
    placeholder: 'พิมพ์ข้อความอาหรับหรือ ซูเราะฮ์:อายะฮ์ (เช่น الحمد لله / 2:255)...',
    clearAria: 'ล้างคำค้นหาอายะฮ์',
    matchesCount: (count) => `พบอายะฮ์ที่คล้ายกัน ${count} รายการ`,
    searchingMore: 'กำลังค้นหาอายะฮ์ที่คล้ายกันเพิ่มเติม...',
    noResults:
      'ไม่พบอายะฮ์ที่ตรงกัน ลองพิมพ์คำภาษาอาหรับหรือรูปแบบ ซูเราะฮ์:อายะฮ์ (เช่น 2:255)',
    hint: 'พิมพ์คำภาษาอาหรับ (ไม่ต้องมีสระ) เพื่อแสดงอายะฮ์ที่คล้ายกันทั้งหมด',
  },
  ms: {
    heading: 'Cari Ayat (Teks Arab / Surah:Ayat)',
    placeholder: 'Taip lafaz Arab atau Surah:Ayat (cth. الحمد لله / 2:255)...',
    clearAria: 'Padam carian ayat',
    matchesCount: (count) =>
      count === 1
        ? '1 ayat sepadan ditemui'
        : `${count} kemungkinan ayat serupa ditemui`,
    searchingMore: 'Mencari persamaan ayat lain...',
    noResults:
      'Tiada ayat sepadan ditemui. Taip potongan teks Arab atau Surah:Ayat (cth. 2:255).',
    hint: 'Taip potongan ayat Arab (tanpa baris) untuk melihat semua ayat yang serupa.',
  },
  tl: {
    heading: 'Maghanap ng Ayah (Tekstong Arabe / Surah:Ayah)',
    placeholder: 'Mag-type ng tekstong Arabe o Surah:Ayah (hal. الحمد لله / 2:255)...',
    clearAria: 'Burahin ang hinahanap na ayah',
    matchesCount: (count) => `${count} magkakahawig na ayah ang nahanap`,
    searchingMore: 'Naghahanap pa ng magkakahawig na talata...',
    noResults:
      'Walang nahanap na ayah. Mag-type ng salitang Arabe o Surah:Ayah (hal. 2:255).',
    hint: 'Mag-type ng mga salitang Arabe upang makita ang lahat ng magkakahawig na ayah.',
  },
  ja: {
    heading: 'アーヤ検索（アラビア語テキスト / スーラ:アーヤ）',
    placeholder: 'アラビア語または スーラ:アーヤ を入力 (例: الحمد لله / 2:255)...',
    clearAria: '検索テキストをクリア',
    matchesCount: (count) => `類似・一致するアーヤが ${count} 件見つかりました`,
    searchingMore: 'さらに類似するアーヤを検索中...',
    noResults:
      '一致するアーヤが見つかりません。アラビア語の語句または スーラ:アーヤ (例: 2:255) を入力してください。',
    hint: 'アラビア語の単語（母音記号なし可）を入力すると、類似する候補を一覧表示します。',
  },
  zh: {
    heading: '搜索经文（阿拉伯语经文 / 章节:节号）',
    placeholder: '输入阿拉伯语经文或 章节:节号（如 الحمد لله 或 2:255）...',
    clearAria: '清除搜索内容',
    matchesCount: (count) => `找到 ${count} 条相似或匹配的经文`,
    searchingMore: '正在搜索更多相似经文...',
    noResults: '未找到匹配的经文。请输入阿拉伯语词句或 章节:节号（如 2:255）。',
    hint: '输入阿拉伯语片段（无需音符）即可列出所有相似的经文。',
  },
};

export const MushafAyahSearchSection: React.FC<
  MushafAyahSearchSectionProps
> = ({ onSelectMatch, onPreloadPages }) => {
  const { language, t } = useLanguage();
  const copy = AYAH_SEARCH_COPY[language] ?? AYAH_SEARCH_COPY.id;

  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<AyahSearchMatch[] | null>(
    null
  );
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);

  const localResults = useMemo(
    () => searchLocalMushafAyahs(query, 24),
    [query]
  );

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setRemoteResults(null);
      setIsSearchingRemote(false);
      return;
    }

    const hasArabic = /[\u0621-\u064A\u0671-\u06D3]/.test(trimmed);
    if (!hasArabic || trimmed.length < 2) {
      setRemoteResults(null);
      setIsSearchingRemote(false);
      return;
    }

    const controller = new AbortController();
    setIsSearchingRemote(true);

    const timerId = window.setTimeout(() => {
      searchMushafAyahsWithRemoteFallback(
        trimmed,
        localResults,
        controller.signal,
        24
      )
        .then((merged) => {
          if (controller.signal.aborted) return;
          setRemoteResults(merged);
          setIsSearchingRemote(false);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setIsSearchingRemote(false);
        });
    }, 220);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [query, localResults]);

  const displayedResults = remoteResults ?? localResults;
  const hasQuery = query.trim().length > 0;

  // Eagerly preload the top matching Mushaf pages & QCF V2 fonts while user views results
  useEffect(() => {
    if (!onPreloadPages || displayedResults.length === 0) return;
    const uniqueTopPages = Array.from(
      new Set(displayedResults.slice(0, 5).map((m) => m.pageNumber))
    );
    onPreloadPages(uniqueTopPages);
  }, [displayedResults, onPreloadPages]);

  return (
    <div className="pt-2 border-t border-[#D8CBB8]/70 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="mushaf-ayah-search-input"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A1D24]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#8E6F2C] shrink-0" />
          <span>{copy.heading}</span>
        </label>
        {isSearchingRemote && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8E6F2C]">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span className="hidden sm:inline">{copy.searchingMore}</span>
          </span>
        )}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E6F2C]" />
        <input
          id="mushaf-ayah-search-input"
          type="text"
          dir="auto"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.placeholder}
          aria-label={copy.heading}
          className="w-full min-h-[38px] rounded-xl border border-[#D8CBB8] bg-white/90 ps-8 pe-8 py-1.5 text-xs sm:text-sm font-medium text-[#2D1418] placeholder:text-[#4A1D24]/45 focus:border-[#4A1D24] focus:outline-none"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
              setRemoteResults(null);
            }}
            aria-label={copy.clearAria}
            className="absolute end-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-[#EFE7D6] text-[#4A1D24] hover:bg-[#E5D9C2] cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Matching / Similar Ayahs List */}
      {hasQuery ? (
        displayedResults.length > 0 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-bold text-[#75581C]">
                {copy.matchesCount(displayedResults.length)}
              </span>
            </div>

            <div className="max-h-[230px] overflow-y-auto divide-y divide-[#D8CBB8]/60 rounded-xl border border-[#D8CBB8] bg-white/92 shadow-2xs">
              {displayedResults.map((match) => {
                const surahMeta = SURAH_BY_NUM[match.surahId];
                const surahDisplay =
                  getSurahDisplayName(match.surahId) ||
                  surahMeta?.id ||
                  `${t.card.surahPrefix} ${match.surahId}`;

                return (
                  <button
                    key={match.key}
                    type="button"
                    onMouseEnter={() => {
                      onPreloadPages?.([match.pageNumber]);
                    }}
                    onPointerDown={() => {
                      onPreloadPages?.([match.pageNumber]);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectMatch({
                        ...match,
                        searchQuery: query,
                      });
                    }}
                    className="flex w-full flex-col gap-1.5 px-3 py-2.5 text-start transition-colors hover:bg-[#FAF6EB] active:bg-[#EFE6D5] cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 w-full">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="inline-flex items-center rounded-md bg-[#4A1D24] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF6EB] tabular-nums">
                          {match.surahId}:{match.ayahNumber}
                        </span>
                        <span className="truncate text-xs font-bold text-[#4A1D24]">
                          {surahDisplay} · {t.detail.ayahLabel(match.ayahNumber)}
                        </span>
                        {surahMeta?.ar && (
                          <span className="font-arabic text-xs text-[#75581C] shrink-0">
                            ﴿{surahMeta.ar}﴾
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#D8CBB8] bg-[#F3ECE0] px-2 py-0.5 text-[10px] font-bold text-[#4A1D24] tabular-nums shrink-0">
                        <BookOpen className="h-2.5 w-2.5 text-[#8E6F2C]" />
                        <span>
                          {t.mushafReader.pageShort(match.pageNumber)} ·{' '}
                          {t.mushafReader.juzPrefix(match.juzNumber)}
                        </span>
                      </span>
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="w-full font-arabic text-base sm:text-[17px] leading-[1.85] text-right text-[#241C15] line-clamp-2"
                    >
                      {match.arabicText}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#D8CBB8]/80 bg-white/75 px-3 py-2.5 text-center">
            <p className="text-[11px] font-medium text-[#6B5A4D] leading-relaxed">
              {isSearchingRemote ? copy.searchingMore : copy.noResults}
            </p>
          </div>
        )
      ) : (
        <p className="text-[10.5px] text-[#6B5A4D] px-0.5 leading-snug">
          {copy.hint}
        </p>
      )}
    </div>
  );
};
