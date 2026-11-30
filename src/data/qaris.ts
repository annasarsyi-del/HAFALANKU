import { SURAH_BY_NUM } from './mushaf';

export type QariCategory = 'legendary' | 'contemporary';
export type QariPlaybackMode = 'everyayah' | 'surah';

export interface QariOption {
  id: string;
  name: string;
  shortName: string;
  category: QariCategory;
  mode: QariPlaybackMode;
  /** EveryAyah subfolder when mode === 'everyayah' */
  everyAyahFolder?: string;
  /** Base URL (ending with '/') for 3-digit surah MP3s (e.g. 001.mp3) when mode === 'surah' */
  surahBaseUrl?: string;
  /** Optional fallback surah MP3 base URL */
  surahFallbackBaseUrl?: string;
  /** Subset of available surah numbers (1..114) if the reciter's archive is partial; omitted = all 114 surahs */
  availableSurahs?: readonly number[];
  /** Descriptive note for badge/info */
  styleLabel: string;
}

const MUHAMMAD_RIFAT_SURAHS: readonly number[] = [
  1, 10, 11, 12, 17, 18, 19, 20, 48, 54, 55, 56, 69, 72, 73, 75, 76, 77, 78, 79,
  81, 82, 83, 85, 86, 87, 88, 89, 96, 98, 100,
];

export const QARI_OPTIONS: readonly QariOption[] = [
  // =========================================================================
  // Legendary Qaris (5)
  // =========================================================================
  {
    id: 'abdul_basit',
    name: 'Abdul Basith Abdus Shamad',
    shortName: 'Abdul Basith',
    category: 'legendary',
    mode: 'everyayah',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'husary',
    name: 'Mahmud Khalil Al-Husary',
    shortName: 'Al-Husary',
    category: 'legendary',
    mode: 'everyayah',
    everyAyahFolder: 'Husary_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'minshawi',
    name: 'Muhammad Siddiq Al-Minshawi',
    shortName: 'Al-Minshawi',
    category: 'legendary',
    mode: 'everyayah',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'mustafa_ismail',
    name: 'Mustafa Ismail',
    shortName: 'Mustafa Ismail',
    category: 'legendary',
    mode: 'everyayah',
    everyAyahFolder: 'Mustafa_Ismail_48kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'muhammad_rifat',
    name: "Muhammad Rif'at",
    shortName: "M. Rif'at",
    category: 'legendary',
    mode: 'surah',
    surahBaseUrl: 'https://cdn.mp3quran.net/audio/muhammad-refaat/r1/',
    surahFallbackBaseUrl: 'https://server14.mp3quran.net/refat/',
    availableSurahs: MUHAMMAD_RIFAT_SURAHS,
    styleLabel: 'Arsip Klasik · 31 Surat',
  },

  // =========================================================================
  // Contemporary Qaris (9)
  // =========================================================================
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    shortName: 'Alafasy',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Alafasy_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'sudais',
    name: 'Abdul Rahman As-Sudais',
    shortName: 'As-Sudais',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'shuraim',
    name: 'Saud Ash-Shuraim',
    shortName: 'Ash-Shuraim',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'muaiqly',
    name: 'Maher Al-Muaiqly',
    shortName: 'Al-Muaiqly',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'dossary',
    name: 'Yasser Ad-Dossary',
    shortName: 'Ad-Dossary',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'ghamdi',
    name: 'Saad Al-Ghamdi',
    shortName: 'Al-Ghamdi',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Ghamadi_40kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'hudhaify',
    name: 'Ali Al-Hudhaify',
    shortName: 'Al-Hudhaify',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'Hudhaify_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'ajmy',
    name: 'Ahmad Al-Ajmy',
    shortName: 'Al-Ajmy',
    category: 'contemporary',
    mode: 'everyayah',
    everyAyahFolder: 'ahmed_ibn_ali_al_ajamy_128kbps',
    styleLabel: 'Murattal · Per Ayat',
  },
  {
    id: 'idris_abkar',
    name: 'Idris Abkar',
    shortName: 'Idris Abkar',
    category: 'contemporary',
    mode: 'surah',
    surahBaseUrl: 'https://server6.mp3quran.net/abkr/',
    surahFallbackBaseUrl:
      'https://download.quranicaudio.com/quran/idrees_akbar/',
    styleLabel: 'Murattal · Per Surat (114)',
  },
] as const;

export const DEFAULT_QARI_ID = 'alafasy';

export const LEGENDARY_QARIS: readonly QariOption[] = QARI_OPTIONS.filter(
  (q) => q.category === 'legendary'
);

export const CONTEMPORARY_QARIS: readonly QariOption[] = QARI_OPTIONS.filter(
  (q) => q.category === 'contemporary'
);

export function getQariById(qariId: string): QariOption {
  return (
    QARI_OPTIONS.find((q) => q.id === qariId) ??
    QARI_OPTIONS.find((q) => q.id === DEFAULT_QARI_ID) ??
    QARI_OPTIONS[0]
  );
}

export function isSurahAvailableForQari(
  qari: QariOption,
  surahId: number
): boolean {
  if (surahId < 1 || surahId > 114) return false;
  if (!qari.availableSurahs) return true;
  return qari.availableSurahs.includes(surahId);
}

export function getAvailableSurahsForQari(qari: QariOption): number[] {
  if (qari.availableSurahs) {
    return [...qari.availableSurahs];
  }
  return Array.from({ length: 114 }, (_, idx) => idx + 1);
}

export function buildQariTrackUrl(
  qariId: string,
  surahId: number,
  ayahNumber = 1
): string {
  const qari = getQariById(qariId);
  const s = String(surahId).padStart(3, '0');
  if (qari.mode === 'surah' && qari.surahBaseUrl) {
    return `${qari.surahBaseUrl}${s}.mp3`;
  }
  const a = String(Math.max(1, ayahNumber)).padStart(3, '0');
  return `https://everyayah.com/data/${qari.everyAyahFolder}/${s}${a}.mp3`;
}

export function buildQariFallbackTrackUrl(
  qariId: string,
  surahId: number
): string | null {
  const qari = getQariById(qariId);
  if (qari.mode === 'surah' && qari.surahFallbackBaseUrl) {
    const s = String(surahId).padStart(3, '0');
    return `${qari.surahFallbackBaseUrl}${s}.mp3`;
  }
  return null;
}

/**
 * Returns all MP3 URLs required to store a complete surah offline for a given Qari.
 */
export function getQariSurahTrackUrls(
  qariId: string,
  surahId: number
): string[] {
  const qari = getQariById(qariId);
  if (!isSurahAvailableForQari(qari, surahId)) return [];

  if (qari.mode === 'surah') {
    return [buildQariTrackUrl(qari.id, surahId, 1)];
  }

  const ayahCount = SURAH_BY_NUM[surahId]?.ayahCount ?? 1;
  const urls: string[] = [];
  for (let ayah = 1; ayah <= ayahCount; ayah++) {
    urls.push(buildQariTrackUrl(qari.id, surahId, ayah));
  }
  return urls;
}
