import { normalizeArabicSearch } from '../data/mushaf';
import type { AppLanguageCode } from '../i18n/types';
import {
  fetchKitabTafsir,
  getDefaultKitabForLanguage,
} from './ayahTafsir';

export interface WordMeaningResult {
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  verseWordCount: number;
  arabicText: string;
  transliteration: string;
  wordMeaning: string;
  ayahContextMeaning?: string;
  languageCode: AppLanguageCode;
  isOfflineFallback?: boolean;
}

interface CachedVerseWordsEntry {
  wordsByPos: Record<
    number,
    {
      arabicText: string;
      transliteration: string;
      translation: string;
    }
  >;
  updatedAt: number;
}

const WBW_STORAGE_PREFIX = 'hafalanku_wbw_v1_';
const verseWbwMemoryCache = new Map<string, CachedVerseWordsEntry>();
const inflightVerseWbw = new Map<string, Promise<CachedVerseWordsEntry | null>>();

/**
 * Maps our 10 AppLanguageCode values to Quran.com API v4 word_translation_language ISO codes.
 * Note: For 'ms' (Malay), 'id' (Indonesian) provides cognate Nusantara word-by-word glosses.
 */
const QURAN_COM_WBW_LANG_MAP: Record<AppLanguageCode, string> = {
  id: 'id',
  en: 'en',
  ar: 'ar',
  ms: 'id',
  fr: 'fr',
  ff: 'fr',
  th: 'en',
  tl: 'en',
  ja: 'ja',
  zh: 'zh',
};

/**
 * Built-in high-frequency Qur'anic word lexicon across all 10 app languages
 * (normalized stripped Arabic -> 10-language glosses).
 * Ensures instant, native-language meanings for frequent Qur'anic words & offline use.
 */
const CORE_QURAN_WORD_LEXICON: Record<
  string,
  Partial<Record<AppLanguageCode, string>> & {
    id: string;
    en: string;
    ar: string;
    tr?: string;
  }
> = {
  بسم: {
    tr: 'bismi',
    id: 'Dengan menyebut nama',
    en: 'In the name (of)',
    ar: 'أبتدئ متبركًا باسم',
    ms: 'Dengan nama',
    fr: 'Au nom de',
    ff: 'E innde',
    th: 'ด้วยพระนามแห่ง',
    tl: 'Sa ngalan ng',
    ja: '御名において',
    zh: '奉…之名',
  },
  الله: {
    tr: 'Allāhi',
    id: 'Allah',
    en: 'Allah (God)',
    ar: 'الله الإله المعبود بحق',
    ms: 'Allah',
    fr: 'Allah',
    ff: 'Alla',
    th: 'อัลลอฮ์',
    tl: 'Allah',
    ja: 'アッラー',
    zh: '真主（安拉）',
  },
  الرحمن: {
    tr: 'ar-Raḥmāni',
    id: 'Yang Maha Pengasih',
    en: 'The Most Gracious',
    ar: 'ذي الرحمة الواسعة لجميع الخلق',
    ms: 'Yang Maha Pemurah',
    fr: 'Le Tout Miséricordieux',
    ff: 'Joom Yurmeende Huuɓtunde',
    th: 'ผู้ทรงกรุณาปรานี',
    tl: 'Ang Pinakamahabagin',
    ja: '最も慈悲あまねく御方',
    zh: '至仁主',
  },
  الرحيم: {
    tr: 'ar-Raḥīmi',
    id: 'Yang Maha Penyayang',
    en: 'The Most Merciful',
    ar: 'الموصل رحمته الخاصة بالمؤمنين',
    ms: 'Yang Maha Mengasihani',
    fr: 'Le Très Miséricordieux',
    ff: 'Joom Hinnde Heeriinde',
    th: 'ผู้ทรงเมตตาเสมอ',
    tl: 'Ang Pinakamaawain',
    ja: '極めて慈愛深い御方',
    zh: '至慈主',
  },
  الحمد: {
    tr: 'al-ḥamdu',
    id: 'Segala puji',
    en: 'All praise and thanks',
    ar: 'الثناء الكامل بالمحبة والتعظيم',
    ms: 'Segala puji-pujian',
    fr: 'Toute la louange',
    ff: 'jettugol timmungol',
    th: 'การสรรเสริญทั้งมวล',
    tl: 'Ang lahat ng papuri',
    ja: 'すべての賛美は',
    zh: '一切赞颂',
  },
  لله: {
    tr: 'lillāhi',
    id: 'bagi Allah',
    en: 'belongs to Allah',
    ar: 'مستحقٌّ لله وحده',
    ms: 'bagi Allah',
    fr: 'appartient à Allah',
    ff: 'woodani Alla',
    th: 'เป็นสิทธิ์ของอัลลอฮ์',
    tl: 'ay para kay Allah',
    ja: 'アッラーにこそ属する',
    zh: '全归真主',
  },
  رب: {
    tr: 'Rabbi',
    id: 'Tuhan Pemelihara',
    en: 'Lord and Sustainer',
    ar: 'الخالق المالك المدبّر المربّي',
    ms: 'Tuhan yang memelihara',
    fr: 'Seigneur et Maître',
    ff: 'Joomiraawo',
    th: 'พระผู้อภิบาล',
    tl: 'Panginoon at Tagapagtaguyod',
    ja: '主・養育者',
    zh: '养育主',
  },
  العلمين: {
    tr: 'al-‘ālamīna',
    id: 'semesta alam',
    en: 'of all the worlds',
    ar: 'جميع المخلوقات من الإنس والجن وغيرهم',
    ms: 'sekalian alam',
    fr: 'de l’univers / des mondes',
    ff: 'tagaaɗe fof (winndere)',
    th: 'แห่งสากลโลก',
    tl: 'ng lahat ng daigdig',
    ja: '万有（全宇宙）の',
    zh: '众世界',
  },
  ملك: {
    tr: 'Māliki',
    id: 'Pemilik / Penguasa',
    en: 'Master / Sovereign',
    ar: 'المتصرف وحده والحاكم المطلق',
    ms: 'Yang Menguasai',
    fr: 'Maître et Souverain',
    ff: 'Laamɗo / Joom',
    th: 'ผู้ทรงสิทธิ์ขาด',
    tl: 'Ang Hari / Nagmamay-ari',
    ja: '主権者・支配者',
    zh: '执掌者/主宰',
  },
  يوم: {
    tr: 'yawmi',
    id: 'hari',
    en: 'of the Day',
    ar: 'وقت وزمان (يوم القيامة)',
    ms: 'hari',
    fr: 'du Jour',
    ff: 'ñalawma',
    th: 'แห่งวัน',
    tl: 'ng Araw',
    ja: 'の日',
    zh: '之日',
  },
  الدين: {
    tr: 'ad-dīni',
    id: 'pembalasan (Kiamat)',
    en: 'of Judgment / Recompense',
    ar: 'الجزاء والحساب يوم القيامة',
    ms: 'Pembalasan (Hari Kiamat)',
    fr: 'de la Rétribution (Jugement)',
    ff: 'Njoɓdi (Ñalawma Darnga)',
    th: 'แห่งการตอบแทน (วันพิพากษา)',
    tl: 'ng Paghuhukom',
    ja: '審判（報い）',
    zh: '报应（审判）',
  },
  اياك: {
    tr: 'iyyāka',
    id: 'Hanya kepada Engkau',
    en: 'You alone',
    ar: 'نخصّك وحدك لا شريك لك',
    ms: 'Hanya kepada-Mu sahaja',
    fr: 'C’est Toi seul que',
    ff: 'Aan tan',
    th: 'เฉพาะพระองค์เท่านั้น',
    tl: 'Sa Iyo lamang',
    ja: 'あなたのみを',
    zh: '唯独你',
  },
  نعبد: {
    tr: 'na‘budu',
    id: 'kami menyembah / beribadah',
    en: 'we worship',
    ar: 'نذلّ ونخضع ونطيع',
    ms: 'kami sembah',
    fr: 'nous adorons',
    ff: 'min ndewata',
    th: 'ที่เราเคารพภักดี',
    tl: 'kami sumasamba',
    ja: '私たちは崇拝し',
    zh: '我们崇拜',
  },
  واياك: {
    tr: 'wa-iyyāka',
    id: 'dan hanya kepada Engkau',
    en: 'and You alone',
    ar: 'ونخصّك وحدك أيضًا',
    ms: 'dan hanya kepada-Mu',
    fr: 'et c’est de Toi seul que',
    ff: 'kadi ko Aan tan',
    th: 'และเฉพาะพระองค์เท่านั้น',
    tl: 'at sa Iyo lamang',
    ja: 'そしてあなたにのみ',
    zh: '并唯独向你',
  },
  نستعين: {
    tr: 'nasta‘īnu',
    id: 'kami memohon pertolongan',
    en: 'we ask for help',
    ar: 'نطلب العون والتوفيق في أمورنا كلها',
    ms: 'kami memohon pertolongan',
    fr: 'nous implorons le secours',
    ff: 'min ñaagotoo ballal',
    th: 'ที่เราขอความช่วยเหลือ',
    tl: 'kami humihingi ng tulong',
    ja: '私たちは助けを求める',
    zh: '我们求助',
  },
  اهدنا: {
    tr: 'ihdinā',
    id: 'Tunjukilah kami',
    en: 'Guide us',
    ar: 'دلّنا وأرشدنا وثبّتنا',
    ms: 'Tunjukilah kami',
    fr: 'Guide-nous',
    ff: 'Feewnu min',
    th: 'ขอพระองค์ทรงชี้แนะพวกเรา',
    tl: 'Patnubayan Mo kami',
    ja: '私たちを導いてください',
    zh: '求你引领我们',
  },
  الصرط: {
    tr: 'aṣ-ṣirāṭa',
    id: 'jalan',
    en: 'to the path',
    ar: 'الطريق الواضح الموصل إلى رضاك',
    ms: 'jalan',
    fr: 'dans le chemin',
    ff: 'laawol',
    th: 'สู่หนทาง',
    tl: 'sa landas',
    ja: '道へ',
    zh: '道路',
  },
  المستقيم: {
    tr: 'al-mustaqīma',
    id: 'yang lurus',
    en: 'the straight',
    ar: 'المعتدل الذي لا اعوجاج فيه (الإسلام)',
    ms: 'yang lurus',
    fr: 'droit',
    ff: 'peewngol',
    th: 'อันเที่ยงตรง',
    tl: 'na matuwid',
    ja: 'まっすぐな（正しい）',
    zh: '正道',
  },
  صرط: {
    tr: 'ṣirāṭa',
    id: '(yaitu) jalan',
    en: 'the path',
    ar: 'طريق',
    ms: 'iaitu jalan',
    fr: 'le chemin',
    ff: 'laawol',
    th: 'คือหนทาง',
    tl: 'ang landas',
    ja: 'の道',
    zh: '之路',
  },
  الذين: {
    tr: 'alladhīna',
    id: 'orang-orang yang',
    en: 'of those whom',
    ar: 'الذين',
    ms: 'orang-orang yang',
    fr: 'de ceux que',
    ff: 'ɓeen ɓe',
    th: 'ของบรรดาผู้ที่',
    tl: 'ng mga yaong',
    ja: '人々の',
    zh: '那些…的人',
  },
  انعمت: {
    tr: 'an‘amta',
    id: 'Engkau beri nikmat',
    en: 'You have bestowed favor',
    ar: 'تفضّلت عليهم بالهداية والإيمان',
    ms: 'Engkau telah kurniakan nikmat',
    fr: 'Tu as comblés de faveurs',
    ff: 'A नेעمnii (A rokki neema)',
    th: 'พระองค์ได้ทรงโปรดปราน',
    tl: 'Iyong biniyayaan',
    ja: 'あなたが恩恵を授けられた',
    zh: '你所施恩的',
  },
  عليهم: {
    tr: '‘alayhim',
    id: 'kepada mereka',
    en: 'upon them',
    ar: 'عليهم من النبيين والصديقين والشهداء والصالحين',
    ms: 'ke atas mereka',
    fr: 'sur eux',
    ff: 'e dow maɓɓe',
    th: 'แก่พวกเขา',
    tl: 'sa kanila',
    ja: '彼らに',
    zh: '他们',
  },
  غير: {
    tr: 'ghayri',
    id: 'bukan (jalan)',
    en: 'not (of)',
    ar: 'سوى طريق',
    ms: 'bukan (jalan)',
    fr: 'non pas',
    ff: 'wonaa',
    th: 'มิใช่',
    tl: 'hindi (ang sa)',
    ja: '〜ではなく',
    zh: '不是',
  },
  المغضوب: {
    tr: 'al-maghḍūbi',
    id: 'orang-orang yang dimurkai',
    en: 'those who earned wrath',
    ar: 'الذين عرفوا الحق وتركوه فغضب الله عليهم',
    ms: 'orang-orang yang dimurkai',
    fr: 'ceux qui ont encouru Ta colère',
    ff: 'tikkanaaɓe',
    th: 'ผู้ที่ถูกกริ้ว',
    tl: 'mga kinapootan',
    ja: '怒りを受けた者',
    zh: '受谴怒者',
  },
  ولا: {
    tr: 'wa-lā',
    id: 'dan bukan (pula)',
    en: 'and not / nor',
    ar: 'ولا طريق',
    ms: 'dan bukan pula',
    fr: 'ni',
    ff: 'wonaa kadi',
    th: 'และมิใช่',
    tl: 'at hindi rin',
    ja: 'また〜でもない',
    zh: '也不是',
  },
  الضالين: {
    tr: 'aḍ-ḍāllīna',
    id: 'orang-orang yang sesat',
    en: 'those who go astray',
    ar: 'التائهين عن الحق بغير علم',
    ms: 'orang-orang yang sesat',
    fr: 'les égarés',
    ff: 'majjuɓe',
    th: 'ผู้ที่หลงผิด',
    tl: 'mga naliligaw',
    ja: '迷える者たち',
    zh: '迷误者',
  },
  الم: {
    tr: 'Alif-Lām-Mīm',
    id: 'Alif Lam Mim (huruf-huruf muqaththa’ah)',
    en: 'Alif, Lam, Meem (disjoined letters)',
    ar: 'حروف مقطعة في أوائل السور للدلالة على إعجاز القرآن',
    ms: 'Alif Lam Mim',
    fr: 'Alif, Lam, Mim',
    ff: 'Alif Laam Miim',
    th: 'อะลิฟ ลาม มีม',
    tl: 'Alif, Lam, Mim',
    ja: 'アリフ・ラーム・ミーム',
    zh: '艾列弗，俩目，米目',
  },
  ذلك: {
    tr: 'dhālika',
    id: 'Itulah / Ini',
    en: 'That / This',
    ar: 'هذا القرآن العظيم الشأن',
    ms: 'Itulah',
    fr: 'C’est (ce)',
    ff: 'Ɗum ɗoo',
    th: 'นั่นคือ',
    tl: 'Iyan / Ito',
    ja: 'それは（この）',
    zh: '这部',
  },
  الكتب: {
    tr: 'al-kitābu',
    id: 'Kitab (Al-Qur’an)',
    en: 'the Book (the Qur’an)',
    ar: 'القرآن الكريم',
    ms: 'Kitab (Al-Qur’an)',
    fr: 'le Livre (le Coran)',
    ff: 'Deftere ndee (Al-Qur’aana)',
    th: 'คัมภีร์ (อัลกุรอาน)',
    tl: 'ang Aklat (ang Qur’an)',
    ja: '啓典（クルアーン）',
    zh: '经典（古兰经）',
  },
  لا: {
    tr: 'lā',
    id: 'tidak ada',
    en: 'there is no',
    ar: 'نفي قاطع لا يعتريه شك',
    ms: 'tiada',
    fr: 'point de / aucun',
    ff: 'alaa',
    th: 'ไม่มี',
    tl: 'walang',
    ja: '何の〜もない',
    zh: '毫无',
  },
  ريب: {
    tr: 'rayba',
    id: 'keraguan',
    en: 'doubt',
    ar: 'شكّ ولا ارتياب',
    ms: 'keraguan',
    fr: 'doute',
    ff: 'sikke',
    th: 'ความสงสัย',
    tl: 'pag-aalinlangan',
    ja: '疑い',
    zh: '怀疑',
  },
  فيه: {
    tr: 'fīhi',
    id: 'di dalamnya',
    en: 'in it',
    ar: 'في أنه منزل من عند الله',
    ms: 'padanya',
    fr: 'en lui',
    ff: 'e mum',
    th: 'ในคัมภีร์นี้',
    tl: 'dito',
    ja: 'その中に',
    zh: '其中',
  },
  هدى: {
    tr: 'hudan',
    id: 'petunjuk',
    en: 'a guidance',
    ar: 'هاديًا ومرشدًا إلى الحق',
    ms: 'petunjuk',
    fr: 'une guidée',
    ff: 'peewnugol',
    th: 'เป็นทางนำ',
    tl: 'isang patnubay',
    ja: '導き',
    zh: '向导/引导',
  },
  للمتقين: {
    tr: 'lil-muttaqīna',
    id: 'bagi orang-orang yang bertakwa',
    en: 'for the God-conscious (righteous)',
    ar: 'للذين يخشون الله فيمتثلون أوامره ويجتنبون نواهيه',
    ms: 'bagi orang-orang yang bertakwa',
    fr: 'pour les pieux (qui craignent Allah)',
    ff: 'ngam hulooɓe Alla',
    th: 'สำหรับบรรดาผู้ยำเกรง',
    tl: 'para sa mga natatakot kay Allah',
    ja: '神を畏れる敬虔な人々のための',
    zh: '对于敬畏者',
  },
  يؤمنون: {
    tr: 'yu’minūna',
    id: 'mereka beriman',
    en: 'believe',
    ar: 'يصدّقون تصديقًا جازمًا',
    ms: 'mereka beriman',
    fr: 'croient',
    ff: 'hoolii / goongɗini',
    th: 'พวกเขาศรัทธา',
    tl: 'sumasampalataya',
    ja: '信仰する',
    zh: '确信',
  },
  بالغيب: {
    tr: 'bil-ghaybi',
    id: 'kepada yang gaib',
    en: 'in the unseen',
    ar: 'بكل ما غاب عن الحواس مما أخبر الله به ورسوله',
    ms: 'kepada perkara yang ghaib',
    fr: 'à l’invisible (l’Inconnaissable)',
    ff: 'e ko suuɗii (gaybu)',
    th: 'ต่อสิ่งเร้นลับ',
    tl: 'sa mga hindi nakikita (Ghayb)',
    ja: '幽玄界（目に見えないもの）を',
    zh: '幽玄（未见之事）',
  },
  ويقيمون: {
    tr: 'wa-yuqīmūna',
    id: 'dan mereka mendirikan',
    en: 'and establish',
    ar: 'ويؤدّونها تامة بأركانها وخشوعها',
    ms: 'dan mereka mendirikan',
    fr: 'et accomplissent',
    ff: 'e ɓe ndarnata',
    th: 'และพวกเขาดำรงไว้',
    tl: 'at nagtataguyod',
    ja: 'そして確立する（欠かさず捧げる）',
    zh: '并谨守',
  },
  الصلوة: {
    tr: 'aṣ-ṣalāta',
    id: 'salat',
    en: 'the prayer (Salah)',
    ar: 'الصلاة المفروضة في أوقاتها',
    ms: 'solat',
    fr: 'la prière (Salât)',
    ff: 'njuulu',
    th: 'การละหมาด',
    tl: 'ang pagdarasal (Salah)',
    ja: '礼拝（サラート）を',
    zh: '拜功',
  },
  ومما: {
    tr: 'wa-mimmā',
    id: 'dan dari sebagian apa yang',
    en: 'and out of what',
    ar: 'ومن بعض ما',
    ms: 'dan daripada apa yang',
    fr: 'et de ce que',
    ff: 'e ko',
    th: 'และจากสิ่งที่',
    tl: 'at mula sa anumang',
    ja: 'そして〜の中から',
    zh: '并从…中',
  },
  رزقنهم: {
    tr: 'razaqnāhum',
    id: 'Kami rezekikan kepada mereka',
    en: 'We have provided them',
    ar: 'أعطيناهم ومنحناهم من الأموال والنعم',
    ms: 'Kami kurniakan kepada mereka',
    fr: 'Nous leur avons attribué',
    ff: 'Min ndokki ɓe',
    th: 'เราได้ประทานปัจจัยยังชีพแก่พวกเขา',
    tl: 'ipinahiram Namin sa kanila na biyaya',
    ja: '私たちが彼らに授けた糧',
    zh: '我们所赐予他们的',
  },
  ينفقون: {
    tr: 'yunfiqūna',
    id: 'mereka menginfakkan',
    en: 'they spend (in charity)',
    ar: 'يبذلون في سبيل الله والواجبات والصدقات',
    ms: 'mereka belanjakan (infakkan)',
    fr: 'ils dépensent (en aumône)',
    ff: 'ɓe ndokkata (sadaqa)',
    th: 'พวกเขาบริจาค',
    tl: 'kanilang ginugugol (sa kawanggawa)',
    ja: '施しに費やす',
    zh: '施舍/花费',
  },
};

function readVerseWbwFromStorage(cacheKey: string): CachedVerseWordsEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${WBW_STORAGE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedVerseWordsEntry;
    if (
      parsed &&
      parsed.wordsByPos !== null &&
      typeof parsed.wordsByPos === 'object' &&
      !Array.isArray(parsed.wordsByPos)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeVerseWbwToStorage(
  cacheKey: string,
  entry: CachedVerseWordsEntry
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${WBW_STORAGE_PREFIX}${cacheKey}`,
      JSON.stringify(entry)
    );
  } catch {
    // Ignore storage quota warnings
  }
}

interface QuranComByKeyWord {
  id: number;
  position: number;
  char_type_name: string;
  text_uthmani?: string;
  translation?: {
    text?: string;
    language_name?: string;
  };
  transliteration?: {
    text?: string;
  };
}

interface QuranComByKeyResponse {
  verse?: {
    id: number;
    verse_number: number;
    verse_key: string;
    words?: QuranComByKeyWord[];
  };
}

async function fetchVerseWbwFromApi(
  surahId: number,
  ayahNumber: number,
  wbwLang: string,
  signal?: AbortSignal
): Promise<CachedVerseWordsEntry | null> {
  const cacheKey = `${wbwLang}:${surahId}:${ayahNumber}`;
  const mem = verseWbwMemoryCache.get(cacheKey);
  if (mem) return mem;

  const stored = readVerseWbwFromStorage(cacheKey);
  if (stored) {
    verseWbwMemoryCache.set(cacheKey, stored);
    return stored;
  }

  const inflight = inflightVerseWbw.get(cacheKey);
  if (inflight) return inflight;

  const promise = (async (): Promise<CachedVerseWordsEntry | null> => {
    try {
      const url = `https://api.quran.com/api/v4/verses/by_key/${surahId}:${ayahNumber}?language=${wbwLang}&words=true&word_translation_language=${wbwLang}&word_fields=text_uthmani`;
      const res = await fetch(url, { signal });
      if (!res.ok) return null;
      const json = (await res.json()) as QuranComByKeyResponse;
      const words = json.verse?.words;
      if (!Array.isArray(words) || words.length === 0) return null;

      const wordsByPos: CachedVerseWordsEntry['wordsByPos'] = {};
      for (const w of words) {
        if (w.char_type_name === 'end') continue;
        wordsByPos[w.position] = {
          arabicText: (w.text_uthmani ?? '').trim(),
          transliteration: (w.transliteration?.text ?? '').trim(),
          translation: (w.translation?.text ?? '').trim(),
        };
      }

      const entry: CachedVerseWordsEntry = {
        wordsByPos,
        updatedAt: Date.now(),
      };
      verseWbwMemoryCache.set(cacheKey, entry);
      writeVerseWbwToStorage(cacheKey, entry);
      return entry;
    } catch {
      return null;
    } finally {
      inflightVerseWbw.delete(cacheKey);
    }
  })();

  inflightVerseWbw.set(cacheKey, promise);
  return promise;
}

function lookupLexiconMeaning(
  arabicText: string,
  language: AppLanguageCode
): { meaning: string | null; transliteration: string | null } {
  if (typeof arabicText !== 'string' || !arabicText) {
    return { meaning: null, transliteration: null };
  }
  const normalized = normalizeArabicSearch(arabicText).replace(/\s+/g, '');
  if (!normalized) return { meaning: null, transliteration: null };

  const entry = CORE_QURAN_WORD_LEXICON[normalized];
  if (!entry) return { meaning: null, transliteration: null };

  const localized =
    entry[language] ??
    (language === 'ms' ? entry.id : undefined) ??
    entry.en ??
    entry.id;

  return {
    meaning: localized ?? null,
    transliteration: entry.tr ?? null,
  };
}

/**
 * Resolves the word-by-word meaning & transliteration for a specific Arabic word
 * in a verse (`surahId`, `ayahNumber`, `wordPosition`) in the active app language.
 */
export async function resolveWordMeaningForLanguage(params: {
  surahId: number;
  ayahNumber: number;
  wordPosition: number;
  verseWordCount: number;
  arabicText: string;
  language: AppLanguageCode;
  signal?: AbortSignal;
}): Promise<WordMeaningResult> {
  const {
    surahId,
    ayahNumber,
    wordPosition,
    verseWordCount,
    arabicText,
    language,
    signal,
  } = params;

  const safeArabicInput = typeof arabicText === 'string' ? arabicText : '';
  const lexiconHit = lookupLexiconMeaning(safeArabicInput, language);
  const wbwLang = QURAN_COM_WBW_LANG_MAP[language] ?? 'en';

  // 1. Fetch word-by-word entry from Quran.com API v4 (or local cache) AND active-language ayah tafsir in parallel
  const defaultKitab = getDefaultKitabForLanguage(language);
  const [wbwEntry, ayahTafsirRes] = await Promise.all([
    fetchVerseWbwFromApi(surahId, ayahNumber, wbwLang, signal),
    fetchKitabTafsir(defaultKitab, surahId, ayahNumber, signal).catch(() => null),
  ]);

  const apiWord = wbwEntry?.wordsByPos?.[wordPosition];
  const resolvedArabic = (safeArabicInput || apiWord?.arabicText || '').trim();
  const resolvedTransliteration =
    (typeof apiWord?.transliteration === 'string' ? apiWord.transliteration : '') ||
    lexiconHit.transliteration ||
    '';

  const ayahContextMeaning =
    ayahTafsirRes &&
    Array.isArray(ayahTafsirRes.paragraphs) &&
    ayahTafsirRes.paragraphs.length > 0 &&
    typeof ayahTafsirRes.paragraphs[0] === 'string'
      ? ayahTafsirRes.paragraphs[0]
      : undefined;

  // Priority for wordMeaning:
  // - If language has a direct lexicon entry for languages without native Quran.com WBW (ar, ff, th, tl, ms), prefer native lexicon entry
  // - Otherwise use Quran.com WBW translation if available
  // - Fall back to lexicon entry or contextual ayah meaning
  const prefersLexiconFirst =
    language === 'ar' ||
    language === 'ff' ||
    language === 'th' ||
    language === 'tl' ||
    language === 'ms';

  let wordMeaning = '';
  let isOfflineFallback = false;

  if (prefersLexiconFirst && lexiconHit.meaning) {
    wordMeaning = lexiconHit.meaning;
  } else if (apiWord?.translation) {
    wordMeaning = apiWord.translation;
  } else if (lexiconHit.meaning) {
    wordMeaning = lexiconHit.meaning;
  } else if (ayahContextMeaning) {
    wordMeaning = ayahContextMeaning;
    isOfflineFallback = true;
  }

  return {
    surahId,
    ayahNumber,
    wordPosition,
    verseWordCount,
    arabicText: resolvedArabic,
    transliteration: resolvedTransliteration,
    wordMeaning,
    ayahContextMeaning,
    languageCode: language,
    isOfflineFallback,
  };
}
