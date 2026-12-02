export type RevelationType = 'makkiyah' | 'madaniyah';

export type ScholarId =
  | 'ibnAshur'
  | 'alBiqai'
  | 'asSuyuthi'
  | 'alFairuzabadi'
  | 'ibnKatsir'
  | 'asSadi'
  | 'darraz'
  | 'alMukhtashar';

export interface SurahCardBaseMeta {
  revelationType: RevelationType;
  scholarId: ScholarId;
  arabicNames: readonly string[];
}

/**
 * Authoritative Mushaf Al-Madinah classification (86 Makkiyah, 28 Madaniyah),
 * classical Arabic names (from Al-Itqan & Basha'ir Dzawi at-Tamyiz), and
 * primary scholar attribution for each Surah's grand objective (Maqsid).
 */
export const SURAH_CARD_BASE: Record<number, SurahCardBaseMeta> = {
  1: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الفاتحة', 'أمّ الكتاب', 'السبع المثاني', 'الشافية', 'الوافية'],
  },
  2: {
    revelationType: 'madaniyah',
    scholarId: 'darraz',
    arabicNames: ['البقرة', 'فسطاط القرآن', 'سنام القرآن', 'الزهراء'],
  },
  3: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['آل عمران', 'الزهراء', 'الأمان', 'الكنز', 'المجادلة'],
  },
  4: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['النساء', 'النساء الكبرى'],
  },
  5: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['المائدة', 'العقود', 'المنقذة', 'الأخيار'],
  },
  6: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الأنعام', 'سورة الحجة'],
  },
  7: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الأعراف', 'المص', 'الميقات', 'الميثاق'],
  },
  8: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الأنفال', 'سورة بدر', 'سورة الجهاد'],
  },
  9: {
    revelationType: 'madaniyah',
    scholarId: 'asSuyuthi',
    arabicNames: ['التوبة', 'براءة', 'الفاضحة', 'المقشقشة', 'البحوث'],
  },
  10: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['يونس'],
  },
  11: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['هود'],
  },
  12: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['يوسف', 'أحسن القصص'],
  },
  13: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الرعد'],
  },
  14: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['إبراهيم'],
  },
  15: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الحجر'],
  },
  16: {
    revelationType: 'makkiyah',
    scholarId: 'alFairuzabadi',
    arabicNames: ['النحل', 'سورة النعم'],
  },
  17: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الإسراء', 'بني إسرائيل', 'سورة سبحان'],
  },
  18: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الكهف', 'الحائلة'],
  },
  19: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['مريم', 'كهيعص'],
  },
  20: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['طه', 'الكليم'],
  },
  21: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الأنبياء'],
  },
  22: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الحج'],
  },
  23: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['المؤمنون', 'قد أفلح'],
  },
  24: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['النور'],
  },
  25: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الفرقان', 'تبارك الذي نزل الفرقان'],
  },
  26: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الشعراء', 'الجامعة', 'الظلة'],
  },
  27: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['النمل', 'سورة سليمان'],
  },
  28: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['القصص', 'موسى وفرعون'],
  },
  29: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['العنكبوت'],
  },
  30: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الروم'],
  },
  31: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['لقمان'],
  },
  32: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['السجدة', 'الم تنزيل', 'المضاجع'],
  },
  33: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الأحزاب'],
  },
  34: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['سبأ'],
  },
  35: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['فاطر', 'الملائكة'],
  },
  36: {
    revelationType: 'makkiyah',
    scholarId: 'alFairuzabadi',
    arabicNames: ['يس', 'قلب القرآن', 'المعمة', 'الدافعة القاضية'],
  },
  37: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الصافات', 'الذبيح'],
  },
  38: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['ص', 'داود'],
  },
  39: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الزمر', 'الغرف'],
  },
  40: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['غافر', 'المؤمن', 'الطول'],
  },
  41: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['فصلت', 'حم السجدة', 'المصابيح'],
  },
  42: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الشورى', 'حم عسق'],
  },
  43: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الزخرف'],
  },
  44: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الدخان'],
  },
  45: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الجاثية', 'الشريعة', 'الدهر'],
  },
  46: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الأحقاف'],
  },
  47: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['محمد', 'القتال', 'الذين كفروا'],
  },
  48: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الفتح'],
  },
  49: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الحجرات', 'سورة الآداب والأخلاق'],
  },
  50: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['ق', 'الباسقات'],
  },
  51: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الذاريات'],
  },
  52: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الطور'],
  },
  53: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['النجم'],
  },
  54: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['القمر', 'اقتربت الساعة'],
  },
  55: {
    revelationType: 'madaniyah',
    scholarId: 'alFairuzabadi',
    arabicNames: ['الرحمن', 'عروس القرآن', 'الآلاء'],
  },
  56: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الواقعة', 'سورة الغنى'],
  },
  57: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الحديد'],
  },
  58: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['المجادلة', 'قد سمع', 'الظهار'],
  },
  59: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الحشر', 'بني النضير'],
  },
  60: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الممتحنة', 'الامتحان', 'المودة'],
  },
  61: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الصف', 'الحواريين', 'عيسى'],
  },
  62: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الجمعة'],
  },
  63: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['المنافقون'],
  },
  64: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['التغابن'],
  },
  65: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الطلاق', 'النساء القصرى'],
  },
  66: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['التحريم', 'المتحرم', 'النبي'],
  },
  67: {
    revelationType: 'makkiyah',
    scholarId: 'asSuyuthi',
    arabicNames: ['الملك', 'تبارك', 'الواقية', 'المنجية', 'المانعة'],
  },
  68: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['القلم', 'ن والقلم'],
  },
  69: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الحاقة', 'السلسلة'],
  },
  70: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['المعارج', 'سأل سائل', 'الواقع'],
  },
  71: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['نوح'],
  },
  72: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الجن', 'قل أوحي'],
  },
  73: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['المزمل'],
  },
  74: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['المدثر'],
  },
  75: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['القيامة', 'لا أقسم'],
  },
  76: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الإنسان', 'الدهر', 'هل أتى', 'الأمشاج'],
  },
  77: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['المرسلات', 'والمرسلات عرفا'],
  },
  78: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['النبأ', 'عم يتساءلون', 'التساؤل', 'المعصرات'],
  },
  79: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['النازعات', 'الساهرة', 'الطامة'],
  },
  80: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['عبس', 'الصاخة', 'السفرة'],
  },
  81: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['التكوير', 'إذا الشمس كورت'],
  },
  82: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الانفطار', 'إذا السماء انفطرت'],
  },
  83: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['المطففين', 'التطفيف'],
  },
  84: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الانشقاق', 'إذا السماء انشقت'],
  },
  85: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['البروج'],
  },
  86: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الطارق', 'والسماء والطارق'],
  },
  87: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الأعلى', 'سبح اسم ربك الأعلى'],
  },
  88: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الغاشية', 'هل أتاك'],
  },
  89: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الفجر'],
  },
  90: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['البلد', 'العقبة'],
  },
  91: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الشمس', 'الناقة'],
  },
  92: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الليل'],
  },
  93: {
    revelationType: 'makkiyah',
    scholarId: 'asSadi',
    arabicNames: ['الضحى'],
  },
  94: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الشرح', 'الانشراح', 'ألم نشرح'],
  },
  95: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['التين', 'التين والزيتون'],
  },
  96: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['العلق', 'اقرأ', 'القلم'],
  },
  97: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['القدر', 'إنا أنزلناه'],
  },
  98: {
    revelationType: 'madaniyah',
    scholarId: 'ibnAshur',
    arabicNames: ['البينة', 'لم يكن', 'القيمة', 'البرية'],
  },
  99: {
    revelationType: 'madaniyah',
    scholarId: 'alBiqai',
    arabicNames: ['الزلزلة', 'الزلزال'],
  },
  100: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['العاديات'],
  },
  101: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['القارعة'],
  },
  102: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['التكاثر', 'ألهاكم'],
  },
  103: {
    revelationType: 'makkiyah',
    scholarId: 'ibnKatsir',
    arabicNames: ['العصر'],
  },
  104: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الهمزة', 'الحطمة'],
  },
  105: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الفيل', 'ألم تر'],
  },
  106: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['قريش', 'لإيلاف'],
  },
  107: {
    revelationType: 'makkiyah',
    scholarId: 'ibnAshur',
    arabicNames: ['الماعون', 'الدين', 'اليتيم', 'أرأيت'],
  },
  108: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['الكوثر', 'النحر'],
  },
  109: {
    revelationType: 'makkiyah',
    scholarId: 'asSuyuthi',
    arabicNames: ['الكافرون', 'المقشقشة', 'العبادة', 'البراءة'],
  },
  110: {
    revelationType: 'madaniyah',
    scholarId: 'ibnKatsir',
    arabicNames: ['النصر', 'التوديع', 'إذا جاء'],
  },
  111: {
    revelationType: 'makkiyah',
    scholarId: 'alBiqai',
    arabicNames: ['المسد', 'تبت', 'أبي لهب'],
  },
  112: {
    revelationType: 'makkiyah',
    scholarId: 'asSuyuthi',
    arabicNames: ['الإخلاص', 'التوحيد', 'الصمد', 'الأساس', 'المانعة'],
  },
  113: {
    revelationType: 'makkiyah',
    scholarId: 'asSadi',
    arabicNames: ['الفلق', 'المعوذة الأولى'],
  },
  114: {
    revelationType: 'makkiyah',
    scholarId: 'asSadi',
    arabicNames: ['الناس', 'المعوذة الثانية'],
  },
};
