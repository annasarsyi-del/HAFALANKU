import type { AppLanguageCode } from './types';

export type PromoScriptFamily =
  | 'latin'
  | 'arabic'
  | 'thai'
  | 'japanese'
  | 'chinese';

export interface PromoVideoFeatureScene {
  kicker: string;
  title: string;
  subtitle: string;
  footer: string;
}

export interface PromoVideoLocaleContent {
  dir: 'ltr' | 'rtl';
  scriptFamily: PromoScriptFamily;
  brandTitle: string;
  brandSub: string;
  ayahTranslation: string;
  ayahRef: string;
  heroHook: string;
  featureScenes: [
    PromoVideoFeatureScene,
    PromoVideoFeatureScene,
    PromoVideoFeatureScene,
    PromoVideoFeatureScene,
    PromoVideoFeatureScene,
  ];
  closingPointsLine1: string;
  closingPointsLine2: string;
  closingCta: string;
  closingBadge: string;
  ui: {
    splashBtn: string;
    sectionKicker: string;
    metaLine: string;
    sectionTitle: string;
    sectionDesc: string;
    socialPlatformsLine: string;
    modalTitle: string;
    modalSubtitle: string;
    modalDesc: string;
    closeAria: string;
    playAria: string;
    preparingLabel: string;
    playDurationLabel: string;
    downloadChromeBtn: string;
    downloadMp4Btn: string;
    shareSaveBtn: string;
    copyCaptionBtn: string;
    captionCopiedBtn: string;
    statusOpeningChrome: string;
    statusPreparingDownload: string;
    statusDownloadStarted: string;
    statusAutoDownloading: string;
    statusChromeDone: string;
    statusPreparingFile: string;
    statusShareHint: string;
    shareTitle: string;
    shareText: string;
    pauseAria: string;
    resumeAria: string;
    muteAria: string;
    unmuteAria: string;
  };
  caption: {
    intro: string;
    bullets: string[];
    ctaWithUrl: (url: string) => string;
    ctaNoUrl: string;
    hashtags: string;
  };
}

export const PROMO_VIDEO_CONTENT: Record<AppLanguageCode, PromoVideoLocaleContent> = {
  id: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Sahabat Hafalan Al-Qur’an Anda',
    ayahTranslation:
      '“Sesungguhnya Kamilah yang menurunkan Al-Qur’an, dan pasti Kami pula yang memeliharanya.”',
    ayahRef: 'QS. Al-Hijr: 9 · Syekh Mahmoud Khalil Al-Husari',
    heroHook: 'Menghafal lebih tenang, terukur & siap offline.',
    featureScenes: [
      {
        kicker: '01 · Mushaf Madinah 15 Baris',
        title: 'Mushaf Asli & Balik Halaman Realistis',
        subtitle:
          'Tampilan 2 halaman dengan kaligrafi Basmalah seragam dan gestur usap lembut.',
        footer: '604 Halaman · Standar QCF V2 · Siap Offline',
      },
      {
        kicker: '02 · Mode Uji Hafalan',
        title: 'Uji Ingatan Langsung di Atas Mushaf',
        subtitle:
          'Buramkan ayat atau tampilkan awal ayat, lalu ketuk untuk mengintip bacaan.',
        footer: 'Normal · Awal Ayat · Sembunyikan Penuh',
      },
      {
        kicker: '03 · Audio Tilawah & Tikrar',
        title: 'Murottal Rentang Ayat & Ulangi Otomatis',
        subtitle:
          'Pilih Qari favorit, tentukan surat & ayat, lalu atur ulangan 1–10× hingga ∞.',
        footer: 'Qari Legendaris & Kontemporer · Bisa Offline',
      },
      {
        kicker: '04 · Tafsir & 10 Bahasa Dunia',
        title: 'Tafsir 4 Kitab Klasik & Terjemah Inti',
        subtitle:
          'Tekan tahan nomor ayat untuk membaca tafsir & makna dalam 10 bahasa.',
        footer: 'Al-Mukhtashar · Ath-Thabari · Al-Wahidi · Ibnu ‘Asyur',
      },
      {
        kicker: '05 · Progres 30 Juz & Ceklist',
        title: 'Pantau Hafalan, Kelancaran & Doa',
        subtitle:
          'Ceklist per halaman & ayat, catatan mutasyabihat, serta sinkronisasi cloud.',
        footer: '30 Juz Terpantau · Pengingat Murajaah Harian',
      },
    ],
    closingPointsLine1: 'Mushaf 15 Baris · Uji Hafalan · Murottal Rentang',
    closingPointsLine2: 'Tafsir 4 Kitab · 10 Bahasa · Siap Offline & Gratis',
    closingCta: 'Mulai Hafalanmu Hari Ini',
    closingBadge: 'Buka di Browser & Pasang sebagai Aplikasi (PWA)',
    ui: {
      splashBtn: 'Putar Video Promosi',
      sectionKicker: 'Video Promosi Resmi',
      metaLine: '9:16 HD MP4 · 21 Detik',
      sectionTitle: 'Bagikan Video Promosi HAFALANKU',
      sectionDesc:
        'Video vertikal beresolusi tinggi yang menampilkan cuplikan asli Mushaf 15 Baris, Uji Hafalan, Murottal Rentang, Tafsir 4 Kitab, dan Progres 30 Juz—diiringi lantunan tilawah QS. Al-Hijr: 9 oleh Syekh Mahmoud Khalil Al-Husari.',
      socialPlatformsLine:
        'Siap diunggah ke Instagram Reels · TikTok · YouTube Shorts · Status WhatsApp',
      modalTitle: 'Video Promosi HAFALANKU',
      modalSubtitle: '9:16 Vertikal HD · 21 Detik · Tilawah Syekh Al-Husari',
      modalDesc:
        'Putar langsung di dalam aplikasi atau unduh file MP4 via Google Chrome untuk dibagikan ke Instagram Reels, TikTok, YouTube Shorts, dan Status WhatsApp.',
      closeAria: 'Tutup Video Promosi',
      playAria: 'Putar Video Promosi HAFALANKU',
      preparingLabel: 'Menyiapkan Video...',
      playDurationLabel: 'Putar Video · 0:21',
      downloadChromeBtn: 'Unduh di Google Chrome',
      downloadMp4Btn: 'Unduh Video (MP4)',
      shareSaveBtn: 'Simpan / Bagikan',
      copyCaptionBtn: 'Salin Teks Promosi',
      captionCopiedBtn: 'Teks Promosi Tersalin!',
      statusOpeningChrome: 'Membuka Google Chrome untuk mengunduh video...',
      statusPreparingDownload: 'Menyiapkan unduhan video MP4...',
      statusDownloadStarted: 'Unduhan video MP4 berhasil dimulai.',
      statusAutoDownloading: 'Mengunduh video MP4 di Google Chrome Anda...',
      statusChromeDone: 'Unduhan dimulai! Cek folder Download di Google Chrome.',
      statusPreparingFile: 'Menyiapkan file video MP4...',
      statusShareHint: 'Pilih "Simpan Video" untuk menyimpan ke perangkat.',
      shareTitle: 'Video Promosi HAFALANKU',
      shareText: 'HAFALANKU — Sahabat Hafalan Al-Qur’an Anda',
      pauseAria: 'Jeda video',
      resumeAria: 'Putar video',
      muteAria: 'Bisukan suara',
      unmuteAria: 'Aktifkan suara',
    },
    caption: {
      intro:
        'Menghafal Al-Qur’an kini lebih tenang, terukur, dan bisa digunakan offline bersama HAFALANKU.',
      bullets: [
        '• Mushaf Madinah 15 Baris (604 halaman, standar QCF V2)',
        '• Mode Uji Hafalan (Awal Ayat & Sembunyikan Penuh)',
        '• Audio Murottal Rentang Ayat & Ulangi Otomatis (Tikrar)',
        '• Tafsir 4 Kitab Klasik & Terjemah 10 Bahasa Dunia',
        '• Progres 30 Juz, Ceklist Kelancaran & Sinkronisasi Cloud',
      ],
      ctaWithUrl: (url) => `Mulai hafalanmu hari ini: ${url}`,
      ctaNoUrl: 'Mulai hafalanmu hari ini di HAFALANKU!',
      hashtags: '#HAFALANKU #HafalanQuran #Tahfidz #MushafMadinah #AlQuranOffline',
    },
  },

  en: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Your Daily Quran Memorization Companion',
    ayahTranslation:
      '“Indeed, it is We who sent down the Qur’an and indeed, We will be its guardian.”',
    ayahRef: 'Surah Al-Hijr: 9 · Shaykh Mahmoud Khalil Al-Husary',
    heroHook: 'Memorize calmly, track every verse & use offline.',
    featureScenes: [
      {
        kicker: '01 · 15-Line Madinah Mushaf',
        title: 'Authentic Mushaf & Smooth Page Flip',
        subtitle:
          '2-page Madinah layout with crisp calligraphy and natural swipe navigation.',
        footer: '604 Pages · Official QCF V2 · Offline Ready',
      },
      {
        kicker: '02 · Memory Test Mode',
        title: 'Test Your Recall Right on the Mushaf',
        subtitle:
          'Hide full verses or reveal opening words only, then tap any ayah to peek.',
        footer: 'Normal · First Words · Full Hide Mode',
      },
      {
        kicker: '03 · Recitation & Tikrar Loop',
        title: 'Range Audio Recitation & Auto-Repeat',
        subtitle:
          'Pick your favorite Qari, set surah & ayah range, and loop 1–10× or ∞.',
        footer: 'Master & Contemporary Qaris · Offline Audio',
      },
      {
        kicker: '04 · 4 Classical Tafsirs & 10 Languages',
        title: 'Deep Tafsir & Core Meaning in 10 Languages',
        subtitle:
          'Long-press any verse number to read classical tafsir and translations.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Ashur',
      },
      {
        kicker: '05 · 30-Juz Progress & Checklist',
        title: 'Track Memorization, Fluency & Duas',
        subtitle:
          'Per-page and per-verse checklists, mutasyabihat notes & cloud sync.',
        footer: 'All 30 Juz Tracked · Daily Murajaah Reminders',
      },
    ],
    closingPointsLine1: '15-Line Mushaf · Memory Test · Range Audio Loop',
    closingPointsLine2: '4 Tafsirs · 10 Languages · Offline Ready & Free',
    closingCta: 'Start Your Hifz Today',
    closingBadge: 'Open in Browser & Install as an App (PWA)',
    ui: {
      splashBtn: 'Watch Promo Video',
      sectionKicker: 'Official Promo Video',
      metaLine: '9:16 HD MP4 · 21 Seconds',
      sectionTitle: 'Share the HAFALANKU Promo Video',
      sectionDesc:
        'A vertical HD showcase featuring real app previews of the 15-Line Mushaf, Memory Test, Range Recitation, 4 Classical Tafsirs, and 30-Juz Progress—accompanied by Surah Al-Hijr: 9 recited by Shaykh Mahmoud Khalil Al-Husary.',
      socialPlatformsLine:
        'Ready for Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'HAFALANKU Promo Video',
      modalSubtitle: '9:16 Vertical HD · 21s · Recitation by Shaykh Al-Husary',
      modalDesc:
        'Watch right inside the app or download the MP4 via Google Chrome to share on Instagram Reels, TikTok, YouTube Shorts, and WhatsApp Status.',
      closeAria: 'Close Promo Video',
      playAria: 'Play HAFALANKU Promo Video',
      preparingLabel: 'Preparing Video...',
      playDurationLabel: 'Play Video · 0:21',
      downloadChromeBtn: 'Download in Google Chrome',
      downloadMp4Btn: 'Download Video (MP4)',
      shareSaveBtn: 'Save / Share',
      copyCaptionBtn: 'Copy Promo Caption',
      captionCopiedBtn: 'Promo Caption Copied!',
      statusOpeningChrome: 'Opening Google Chrome to download the video...',
      statusPreparingDownload: 'Preparing MP4 video download...',
      statusDownloadStarted: 'MP4 video download started.',
      statusAutoDownloading: 'Downloading MP4 video in Google Chrome...',
      statusChromeDone: 'Download started! Check your Google Chrome Downloads folder.',
      statusPreparingFile: 'Preparing MP4 video file...',
      statusShareHint: 'Choose "Save Video" to save directly to your device.',
      shareTitle: 'HAFALANKU Promo Video',
      shareText: 'HAFALANKU — Your Daily Quran Memorization Companion',
      pauseAria: 'Pause video',
      resumeAria: 'Play video',
      muteAria: 'Mute audio',
      unmuteAria: 'Unmute audio',
    },
    caption: {
      intro:
        'Memorize the Qur’an calmly, systematically, and offline with HAFALANKU.',
      bullets: [
        '• Authentic 15-Line Madinah Mushaf (604 pages, QCF V2)',
        '• Memory Test Mode (First Words & Full Hide)',
        '• Range Murottal Audio & Automatic Repeat (Tikrar)',
        '• 4 Classical Tafsirs & Translations in 10 World Languages',
        '• 30-Juz Progress Tracker, Fluency Checklist & Cloud Sync',
      ],
      ctaWithUrl: (url) => `Start your memorization today: ${url}`,
      ctaNoUrl: 'Start your memorization today with HAFALANKU!',
      hashtags: '#HAFALANKU #QuranMemorization #Hifz #MadinahMushaf #QuranApp',
    },
  },

  ar: {
    dir: 'rtl',
    scriptFamily: 'arabic',
    brandTitle: 'حفظي HAFALANKU',
    brandSub: 'رفيقك اليومي لحفظ ومراجعة القرآن الكريم',
    ayahTranslation:
      'القرآن محفوظٌ بحفظِ الله، ورفيقك الموثوق لتثبيت الحفظ وإتقان المراجعة',
    ayahRef: 'سورة الحجر: ٩ · بصوت الشيخ محمود خليل الحصري',
    heroHook: 'احفظ بطمأنينة، وتابع تقدمك بدقة، واستخدمه دون إنترنت.',
    featureScenes: [
      {
        kicker: '٠١ · مصحف المدينة ١٥ سطرًا',
        title: 'مصحف أصيل وتقليب صفحات سلس',
        subtitle:
          'عرض صفحتين متقابلتين بخط واضح ومتناسق مع تمرير ناعم ومريح للعين.',
        footer: '٦٠٤ صفحات · معيار QCF V2 · يعمل دون إنترنت',
      },
      {
        kicker: '٠٢ · وضع اختبار الحفظ',
        title: 'اختبر حفظك مباشرة على صفحات المصحف',
        subtitle:
          'أخفِ الآيات أو أظهر بداياتها فقط، وانقر على الآية للتحقق السريع.',
        footer: 'عادي · بداية الآية · إخفاء كامل للآيات',
      },
      {
        kicker: '٠٣ · التلاوة الصوتية والتكرار',
        title: 'تحديد نطاق الآيات والتكرار التلقائي',
        subtitle:
          'اختر القارئ المفضل وحدد السورة والآيات وكرّر من ١ إلى ١٠ مرات أو بلا حدود.',
        footer: 'كبار القراء · تحميل صوتي للاستماع دون إنترنت',
      },
      {
        kicker: '٠٤ · ٤ تفاسير معتمدة و١٠ لغات',
        title: 'تفسير ٤ كتب أصيلة وترجمة المعاني',
        subtitle:
          'اضغط مطولًا على رقم الآية لقراءة التفسير والمعاني بـ ١٠ لغات عالمية.',
        footer: 'المختصر · الطبري · الواحدي · ابن عاشور',
      },
      {
        kicker: '٠٥ · متابعة ٣٠ جزءًا وقائمة الحفظ',
        title: 'تابع الحفظ والإتقان والأدعية القرآنية',
        subtitle:
          'قائمة متابعة لكل صفحة وآية مع ملاحظات المتشابهات ومزامنة سحابية.',
        footer: 'متابعة ٣٠ جزءًا · تذكير يومي للمراجعة',
      },
    ],
    closingPointsLine1: 'مصحف ١٥ سطرًا · اختبار الحفظ · تكرار التلاوة',
    closingPointsLine2: '٤ تفاسير · ١٠ لغات · يعمل دون إنترنت ومجاني',
    closingCta: 'ابدأ رحلة حفظك اليوم',
    closingBadge: 'افتحه في المتصفح وثبّته كتطبيق (PWA)',
    ui: {
      splashBtn: 'مشاهدة الفيديو التعريفي',
      sectionKicker: 'الفيديو التعريفي الرسمي',
      metaLine: 'فيديو عمودي 9:16 · ٢١ ثانية',
      sectionTitle: 'شارك الفيديو التعريفي لتطبيق حفظي',
      sectionDesc:
        'فيديو عمودي عالي الدقة يعرض لقطات حقيقية لمصحف المدينة ١٥ سطرًا، ووضع اختبار الحفظ، وتكرار التلاوة، و٤ كتب تفسير، ومتابعة ٣٠ جزءًا، بتلاوة سورة الحجر: ٩ بصوت الشيخ محمود خليل الحصري.',
      socialPlatformsLine:
        'جاهز للنشر على إنستغرام ريلز · تيك توك · يوتيوب شورتس · حالات واتساب',
      modalTitle: 'الفيديو التعريفي — حفظي HAFALANKU',
      modalSubtitle: '9:16 عمودي عالي الدقة · ٢١ ثانية · الشيخ الحصري',
      modalDesc:
        'شاهد الفيديو مباشرة داخل التطبيق أو نزّله بصيغة MP4 عبر Google Chrome لمشاركته على ريلز وتيك توك وواتساب.',
      closeAria: 'إغلاق الفيديو التعريفي',
      playAria: 'تشغيل الفيديو التعريفي لتطبيق حفظي',
      preparingLabel: 'جارٍ تجهيز الفيديو...',
      playDurationLabel: 'تشغيل الفيديو · 0:21',
      downloadChromeBtn: 'التنزيل عبر Google Chrome',
      downloadMp4Btn: 'تنزيل الفيديو (MP4)',
      shareSaveBtn: 'حفظ / مشاركة',
      copyCaptionBtn: 'نسخ نص الترويج',
      captionCopiedBtn: 'تم نسخ النص الترويجي!',
      statusOpeningChrome: 'جارٍ فتح Google Chrome لتنزيل الفيديو...',
      statusPreparingDownload: 'جارٍ تجهيز تنزيل ملف MP4...',
      statusDownloadStarted: 'بدأ تنزيل الفيديو بنجاح.',
      statusAutoDownloading: 'جارٍ تنزيل الفيديو عبر Google Chrome...',
      statusChromeDone: 'بدأ التنزيل! تحقق من مجلد التنزيلات في Google Chrome.',
      statusPreparingFile: 'جارٍ تجهيز ملف الفيديو MP4...',
      statusShareHint: 'اختر «حفظ الفيديو» لحفظه مباشرة على جهازك.',
      shareTitle: 'الفيديو التعريفي — حفظي HAFALANKU',
      shareText: 'حفظي HAFALANKU — رفيقك اليومي لحفظ القرآن الكريم',
      pauseAria: 'إيقاف الفيديو مؤقتًا',
      resumeAria: 'تشغيل الفيديو',
      muteAria: 'كتم الصوت',
      unmuteAria: 'تشغيل الصوت',
    },
    caption: {
      intro:
        'احفظ القرآن الكريم بطمأنينة وتنظيم ودون اتصال بالإنترنت مع تطبيق حفظي HAFALANKU.',
      bullets: [
        '• مصحف المدينة النبوية ١٥ سطرًا (٦٠٤ صفحات بمعيار QCF V2)',
        '• وضع اختبار الحفظ (بداية الآية والإخفاء الكامل)',
        '• تلاوة صوتية لنطاق الآيات مع التكرار التلقائي',
        '• ٤ كتب تفسير أصيلة وترجمة بـ ١٠ لغات عالمية',
        '• متابعة تقدم ٣٠ جزءًا وقائمة الإتقان والمزامنة السحابية',
      ],
      ctaWithUrl: (url) => `ابدأ حفظك اليوم عبر الرابط: ${url}`,
      ctaNoUrl: 'ابدأ رحلة حفظك اليوم مع تطبيق حفظي HAFALANKU!',
      hashtags: '#حفظي #حفظ_القرآن #القرآن_الكريم #مصحف_المدينة #تطبيق_قرآن',
    },
  },

  ms: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Sahabat Hafazan Al-Qur’an Harian Anda',
    ayahTranslation:
      '“Sesungguhnya Kamilah yang menurunkan Al-Qur’an, dan Kamilah yang memelihara dan menjaganya.”',
    ayahRef: 'Surah Al-Hijr: 9 · Syeikh Mahmoud Khalil Al-Husari',
    heroHook: 'Menghafaz lebih tenang, tersusun & sedia luar talian.',
    featureScenes: [
      {
        kicker: '01 · Mushaf Madinah 15 Baris',
        title: 'Mushaf Asli & Selak Halaman Realistik',
        subtitle:
          'Paparan 2 halaman dengan kaligrafi seragam dan gerak sapu yang lembut.',
        footer: '604 Halaman · Piawaian QCF V2 · Sedia Luar Talian',
      },
      {
        kicker: '02 · Mod Uji Hafazan',
        title: 'Uji Ingatan Terus di Atas Mushaf',
        subtitle:
          'Kaburkan ayat atau papar pangkal ayat, kemudian ketik untuk semak bacaan.',
        footer: 'Normal · Pangkal Ayat · Sembunyi Penuh',
      },
      {
        kicker: '03 · Audio Tilawah & Tikrar',
        title: 'Murottal Julat Ayat & Ulang Automatik',
        subtitle:
          'Pilih Qari kegemaran, tetapkan surah & ayat, lalu ulang 1–10× hingga ∞.',
        footer: 'Qari Legenda & Kontemporari · Audio Luar Talian',
      },
      {
        kicker: '04 · Tafsir 4 Kitab & 10 Bahasa',
        title: 'Tafsir 4 Kitab Muktabar & Terjemahan',
        subtitle:
          'Tekan lama nombor ayat untuk membaca tafsir dan makna dalam 10 bahasa.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Asyur',
      },
      {
        kicker: '05 · Kemajuan 30 Juz & Senarai Semak',
        title: 'Pantau Hafazan, Kelancaran & Doa',
        subtitle:
          'Senarai semak halaman & ayat, nota mutasyabihat serta segerak awan.',
        footer: '30 Juz Dipantau · Peringatan Murajaah Harian',
      },
    ],
    closingPointsLine1: 'Mushaf 15 Baris · Uji Hafazan · Murottal Julat',
    closingPointsLine2: '4 Tafsir · 10 Bahasa · Luar Talian & Percuma',
    closingCta: 'Mulakan Hafazan Hari Ini',
    closingBadge: 'Buka di Pelayar & Pasang sebagai Aplikasi (PWA)',
    ui: {
      splashBtn: 'Tonton Video Promosi',
      sectionKicker: 'Video Promosi Rasmi',
      metaLine: '9:16 HD MP4 · 21 Saat',
      sectionTitle: 'Kongsi Video Promosi HAFALANKU',
      sectionDesc:
        'Video menegak HD yang memaparkan rakaman sebenar Mushaf 15 Baris, Uji Hafazan, Murottal Julat Ayat, Tafsir 4 Kitab, dan Kemajuan 30 Juz—diiringi bacaan Surah Al-Hijr: 9 oleh Syeikh Mahmoud Khalil Al-Husari.',
      socialPlatformsLine:
        'Sedia dimuat naik ke Instagram Reels · TikTok · YouTube Shorts · Status WhatsApp',
      modalTitle: 'Video Promosi HAFALANKU',
      modalSubtitle: '9:16 Menegak HD · 21 Saat · Tilawah Syeikh Al-Husari',
      modalDesc:
        'Tonton terus di dalam aplikasi atau muat turun fail MP4 melalui Google Chrome untuk dikongsi ke Reels, TikTok, Shorts dan Status WhatsApp.',
      closeAria: 'Tutup Video Promosi',
      playAria: 'Mainkan Video Promosi HAFALANKU',
      preparingLabel: 'Menyediakan Video...',
      playDurationLabel: 'Mainkan Video · 0:21',
      downloadChromeBtn: 'Muat Turun di Google Chrome',
      downloadMp4Btn: 'Muat Turun Video (MP4)',
      shareSaveBtn: 'Simpan / Kongsi',
      copyCaptionBtn: 'Salin Teks Promosi',
      captionCopiedBtn: 'Teks Promosi Disalin!',
      statusOpeningChrome: 'Membuka Google Chrome untuk memuat turun video...',
      statusPreparingDownload: 'Menyediakan muat turun video MP4...',
      statusDownloadStarted: 'Muat turun video MP4 telah dimulakan.',
      statusAutoDownloading: 'Memuat turun video MP4 di Google Chrome...',
      statusChromeDone: 'Muat turun bermula! Semak folder Muat Turun di Google Chrome.',
      statusPreparingFile: 'Menyediakan fail video MP4...',
      statusShareHint: 'Pilih "Simpan Video" untuk simpan terus ke peranti anda.',
      shareTitle: 'Video Promosi HAFALANKU',
      shareText: 'HAFALANKU — Sahabat Hafazan Al-Qur’an Harian Anda',
      pauseAria: 'Jeda video',
      resumeAria: 'Mainkan video',
      muteAria: 'Senyapkan audio',
      unmuteAria: 'Aktifkan audio',
    },
    caption: {
      intro:
        'Menghafaz Al-Qur’an kini lebih tenang, teratur dan sedia luar talian bersama HAFALANKU.',
      bullets: [
        '• Mushaf Madinah 15 Baris (604 halaman, piawaian QCF V2)',
        '• Mod Uji Hafazan (Pangkal Ayat & Sembunyi Penuh)',
        '• Audio Murottal Julat Ayat & Ulang Automatik (Tikrar)',
        '• Tafsir 4 Kitab Klasik & Terjemahan 10 Bahasa Dunia',
        '• Kemajuan 30 Juz, Senarai Semak Kelancaran & Segerak Awan',
      ],
      ctaWithUrl: (url) => `Mulakan hafazan anda hari ini: ${url}`,
      ctaNoUrl: 'Mulakan hafazan anda hari ini di HAFALANKU!',
      hashtags: '#HAFALANKU #HafazanQuran #Tahfiz #MushafMadinah #AlQuranOffline',
    },
  },

  fr: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Votre Compagnon de Mémorisation du Coran',
    ayahTranslation:
      '« En vérité, c’est Nous qui avons fait descendre le Coran, et c’est Nous qui en sommes gardien. »',
    ayahRef: 'Sourate Al-Hijr : 9 · Cheikh Mahmoud Khalil Al-Husary',
    heroHook: 'Mémorisez sereinement, suivez vos progrès et lisez hors ligne.',
    featureScenes: [
      {
        kicker: '01 · Mushaf de Médine 15 Lignes',
        title: 'Mushaf Authentique & Feuilletage Fluide',
        subtitle:
          'Affichage double page calligraphié avec geste de balayage naturel.',
        footer: '604 Pages · Standard QCF V2 · Mode Hors Ligne',
      },
      {
        kicker: '02 · Mode Test de Mémoire',
        title: 'Testez Votre Récitation sur le Mushaf',
        subtitle:
          'Masquez les versets ou affichez les premiers mots, puis touchez pour vérifier.',
        footer: 'Normal · Début de Verset · Masquage Complet',
      },
      {
        kicker: '03 · Audio & Répétition (Tikrar)',
        title: 'Récitation par Plage & Boucle Automatique',
        subtitle:
          'Choisissez votre récitateur, la plage de versets et répétez de 1 à 10× ou ∞.',
        footer: 'Grands Récitateurs · Téléchargement Hors Ligne',
      },
      {
        kicker: '04 · 4 Tafsirs Classiques & 10 Langues',
        title: 'Tafsir Authentique et Sens en 10 Langues',
        subtitle:
          'Appuyez longuement sur un numéro de verset pour lire le tafsir complet.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Achour',
      },
      {
        kicker: '05 · Suivi 30 Juz & Liste de Contrôle',
        title: 'Suivez Mémorisation, Fluidité et Douas',
        subtitle:
          'Suivi par page et verset, notes de versets similaires et synchro cloud.',
        footer: '30 Juz Suivis · Rappels Quotidiens de Révision',
      },
    ],
    closingPointsLine1: 'Mushaf 15 Lignes · Test Mémoire · Boucle Audio',
    closingPointsLine2: '4 Tafsirs · 10 Langues · Hors Ligne & Gratuit',
    closingCta: 'Commencez Votre Hifz Aujourd’hui',
    closingBadge: 'Ouvrez dans le Navigateur & Installez l’App (PWA)',
    ui: {
      splashBtn: 'Voir la Vidéo Promo',
      sectionKicker: 'Vidéo Promotionnelle Officielle',
      metaLine: '9:16 HD MP4 · 21 Secondes',
      sectionTitle: 'Partagez la Vidéo Promo HAFALANKU',
      sectionDesc:
        'Une vidéo verticale HD présentant des captures réelles du Mushaf 15 Lignes, du Test de Mémoire, de l’Audio en boucle, des 4 Tafsirs et du suivi des 30 Juz, accompagnée de Sourate Al-Hijr : 9 par Cheikh Al-Husary.',
      socialPlatformsLine:
        'Prête pour Instagram Reels · TikTok · YouTube Shorts · Statut WhatsApp',
      modalTitle: 'Vidéo Promo HAFALANKU',
      modalSubtitle: '9:16 Vertical HD · 21s · Récitation Cheikh Al-Husary',
      modalDesc:
        'Regardez directement dans l’application ou téléchargez le fichier MP4 via Google Chrome pour le partager sur Reels, TikTok, Shorts et WhatsApp.',
      closeAria: 'Fermer la vidéo promo',
      playAria: 'Lire la vidéo promo HAFALANKU',
      preparingLabel: 'Préparation de la vidéo...',
      playDurationLabel: 'Lire la vidéo · 0:21',
      downloadChromeBtn: 'Télécharger dans Google Chrome',
      downloadMp4Btn: 'Télécharger la Vidéo (MP4)',
      shareSaveBtn: 'Enregistrer / Partager',
      copyCaptionBtn: 'Copier le Texte Promo',
      captionCopiedBtn: 'Texte Promo Copié !',
      statusOpeningChrome: 'Ouverture de Google Chrome pour le téléchargement...',
      statusPreparingDownload: 'Préparation du téléchargement MP4...',
      statusDownloadStarted: 'Le téléchargement MP4 a démarré.',
      statusAutoDownloading: 'Téléchargement du MP4 dans Google Chrome...',
      statusChromeDone: 'Téléchargement lancé ! Vérifiez vos Téléchargements Chrome.',
      statusPreparingFile: 'Préparation du fichier vidéo MP4...',
      statusShareHint: 'Choisissez « Enregistrer la vidéo » sur votre appareil.',
      shareTitle: 'Vidéo Promo HAFALANKU',
      shareText: 'HAFALANKU — Votre Compagnon de Mémorisation du Coran',
      pauseAria: 'Mettre en pause',
      resumeAria: 'Lire la vidéo',
      muteAria: 'Couper le son',
      unmuteAria: 'Activer le son',
    },
    caption: {
      intro:
        'Mémorisez le Coran sereinement, avec méthode et hors ligne grâce à HAFALANKU.',
      bullets: [
        '• Mushaf de Médine 15 lignes (604 pages, norme QCF V2)',
        '• Mode Test de Mémoire (Début de verset & Masquage complet)',
        '• Récitation audio par plage avec répétition automatique',
        '• 4 Tafsirs classiques & traductions en 10 langues',
        '• Suivi des 30 Juz, liste de fluidité & synchro cloud',
      ],
      ctaWithUrl: (url) => `Commencez aujourd’hui : ${url}`,
      ctaNoUrl: 'Commencez votre mémorisation aujourd’hui avec HAFALANKU !',
      hashtags: '#HAFALANKU #Coran #MemorisationCoran #Mushaf #Hifz',
    },
  },

  ff: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Gollodiiɗo Maa e Durnagol Al-Qur’aana',
    ayahTranslation:
      '« Goonga, ko Min njippini Ciftinol ngol (Al-Qur’aana), kadi ko Min woni deenooɓe ɗum. »',
    ayahRef: 'Sim. Al-Hijr: 9 · Shaykh Mahmoud Khalil Al-Husari',
    heroHook: 'Durno e deeƴre, rew yahrugol maa, kuutoro tawa alaa enternet.',
    featureScenes: [
      {
        kicker: '01 · Mushaf Madiina Diidi 15',
        title: 'Mushaf Goonga & Waylugol Kelle',
        subtitle:
          'Yiyannde kelle 2 laaɓnde e binndol gootol e waylugol newiingol.',
        footer: 'Kelle 604 · QCF V2 · Ina Huutoro Tawa Alaa Enternet',
      },
      {
        kicker: '02 · Ƴeewndo Durnagol',
        title: 'Ƴeewto Ciftorgol Maa e Dow Mushaf',
        subtitle:
          'Suuɗ aayaaji walla hollir fuɗɗoode aaya tan, meeɗ ngam ƴeewtaade.',
        footer: 'No Woowi · Fuɗɗoode Aaya · Suuɗde Fof',
      },
      {
        kicker: '03 · Ojoo Tilawa & Ruttitagol',
        title: 'Suɓo Aayaaji & Ruttito e Jaajol',
        subtitle:
          'Suɓo Janngoowo mo yiɗ-ɗaa, suɓo simoore e aayaaji, ruttito 1–10× haa ∞.',
        footer: 'Janngooɓe Mawɓe · Ojoo Tawa Alaa Enternet',
      },
      {
        kicker: '04 · Tafsir Defte 4 & Ɗemɗe 10',
        title: 'Tafsir Defte 4 & Firo e Ɗemɗe 10',
        subtitle:
          'Ñoƴƴu ko juuti e limoore aaya ngam tarude tafsir e ɗemɗe 10.',
        footer: 'Al-Mukhtashar · Ath-Thabari · Al-Wahidi · Ibnu Asyur',
      },
      {
        kicker: '05 · Yahrugol Juz 30 & Doggol',
        title: 'Rew Durnagol, Newaare & Duwaawuuji',
        subtitle:
          'Doggol kelle e aayaaji, binndi aayaaji nannduɗi e mooftugol cloud.',
        footer: 'Juz 30 Fof · Ciftinoore Ñalawma Kala',
      },
    ],
    closingPointsLine1: 'Mushaf Diidi 15 · Ƴeewndo · Ojoo Ruttitoowo',
    closingPointsLine2: 'Tafsir 4 · Ɗemɗe 10 · Offline & Alaa Njoɓdi',
    closingCta: 'Fuɗɗo Durnagol Maa Hannde',
    closingBadge: 'Uddit e Wanngorde & Aawto no App (PWA)',
    ui: {
      splashBtn: 'Yiy Wideyoo Yeeynugol',
      sectionKicker: 'Wideyoo Yeeynugol Laawɗuɗo',
      metaLine: '9:16 HD MP4 · Leƴƴanɗe 21',
      sectionTitle: 'Lollir Wideyoo Yeeynugol HAFALANKU',
      sectionDesc:
        'Wideyoo dariiɗo HD kollitoowo natal goonga Mushaf Diidi 15, Ƴeewndo Durnagol, Ojoo Ruttitoowo, Tafsir Defte 4 e Yahrugol Juz 30—e tilawa Sim. Al-Hijr: 9 mo Shaykh Mahmoud Khalil Al-Husari.',
      socialPlatformsLine:
        'Ina hebli ngam Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'Wideyoo Yeeynugol HAFALANKU',
      modalSubtitle: '9:16 Dariiɗo HD · 21s · Tilawa Shaykh Al-Husari',
      modalDesc:
        'Yiy ɗoo e nder app oo walla aawto fiilde MP4 e Google Chrome ngam lollirde e Reels, TikTok, Shorts e WhatsApp.',
      closeAria: 'Uddu Wideyoo',
      playAria: 'Tar Wideyoo Yeeynugol HAFALANKU',
      preparingLabel: 'Ina hebla wideyoo...',
      playDurationLabel: 'Tar Wideyoo · 0:21',
      downloadChromeBtn: 'Aawto e Google Chrome',
      downloadMp4Btn: 'Aawto Wideyoo (MP4)',
      shareSaveBtn: 'Mooftu / Lollir',
      copyCaptionBtn: 'Natto Binndol Yeeynugol',
      captionCopiedBtn: 'Binndol Nattitaama!',
      statusOpeningChrome: 'Ina uddita Google Chrome ngam aawtaade...',
      statusPreparingDownload: 'Ina hebla aawtugol MP4...',
      statusDownloadStarted: 'Aawtugol MP4 fuɗɗiima.',
      statusAutoDownloading: 'Ina aawtoo MP4 e Google Chrome...',
      statusChromeDone: 'Aawtugol fuɗɗiima! Ƴeew e Download Google Chrome.',
      statusPreparingFile: 'Ina hebla fiilde MP4...',
      statusShareHint: 'Suɓo "Save Video" ngam mooftude e kaɓirgal maa.',
      shareTitle: 'Wideyoo Yeeynugol HAFALANKU',
      shareText: 'HAFALANKU — Gollodiiɗo Maa e Durnagol Al-Qur’aana',
      pauseAria: 'Dartin wideyoo',
      resumeAria: 'Tar wideyoo',
      muteAria: 'Muumɗin hito',
      unmuteAria: 'Uddit hito',
    },
    caption: {
      intro:
        'Durnagol Al-Qur’aana ɓurii newaade, yuɓɓude kadi ina huutoro offline e HAFALANKU.',
      bullets: [
        '• Mushaf Madiina Diidi 15 (Kelle 604, QCF V2)',
        '• Ƴeewndo Durnagol (Fuɗɗoode Aaya & Suuɗde Fof)',
        '• Ojoo Tilawa e Ruttitagol Jaajol (Tikrar)',
        '• Tafsir Defte 4 & Firo e Ɗemɗe 10',
        '• Yahrugol Juz 30, Doggol Newaare & Cloud Sync',
      ],
      ctaWithUrl: (url) => `Fuɗɗo durnagol maa hannde: ${url}`,
      ctaNoUrl: 'Fuɗɗo durnagol maa hannde e HAFALANKU!',
      hashtags: '#HAFALANKU #AlQuraana #Durnagol #MushafMadiina #Tahfidz',
    },
  },

  th: {
    dir: 'ltr',
    scriptFamily: 'thai',
    brandTitle: 'HAFALANKU',
    brandSub: 'เพื่อนคู่ใจในการท่องจำอัลกุรอานทุกวัน',
    ayahTranslation:
      '“แท้จริงเราเป็นผู้ประทานอัลกุรอานลงมา และแท้จริงเราเป็นผู้พิทักษ์รักษามันอย่างแน่นอน”',
    ayahRef: 'ซูเราะฮ์ อัลหิจร์: 9 · ชัยค์ มะห์มูด คอลีล อัลหุศอรี',
    heroHook: 'ท่องจำอย่างสงบ เป็นระบบ และใช้งานได้แบบออฟไลน์',
    featureScenes: [
      {
        kicker: '01 · มุศหัฟมะดีนะฮ์ 15 บรรทัด',
        title: 'มุศหัฟมาตรฐาน & พลิกหน้าสมจริง',
        subtitle:
          'แสดงผล 2 หน้าคู่ด้วยอักษรอาหรับคมชัด พร้อมการปัดเปลี่ยนหน้าที่ลื่นไหล',
        footer: '604 หน้า · มาตรฐาน QCF V2 · ใช้งานออฟไลน์ได้',
      },
      {
        kicker: '02 · โหมดทดสอบความจำ',
        title: 'ทดสอบการท่องจำบนหน้ามุศหัฟโดยตรง',
        subtitle:
          'ซ่อนอายะฮ์หรือแสดงเฉพาะต้นอายะฮ์ แล้วแตะเพื่อแอบดูคำอ่านได้ทันที',
        footer: 'ปกติ · แสดงต้นอายะฮ์ · ซ่อนทั้งหมด',
      },
      {
        kicker: '03 · เสียงอ่าน & เล่นซ้ำอัตโนมัติ',
        title: 'เลือกช่วงอายะฮ์ & ทวนซ้ำอัตโนมัติ',
        subtitle:
          'เลือกนักอ่านที่ชอบ กำหนดซูเราะฮ์และช่วงอายะฮ์ ตั้งค่าซ้ำ 1–10 รอบ หรือ ∞',
        footer: 'นักอ่านชื่อดังระดับโลก · ดาวน์โหลดฟังออฟไลน์',
      },
      {
        kicker: '04 · ตัฟซีร 4 ตำรา & 10 ภาษา',
        title: 'ตัฟซีรคลาสสิก 4 ตำรา & คำแปล 10 ภาษา',
        subtitle:
          'กดค้างที่หมายเลขอายะฮ์เพื่ออ่านตัฟซีรและความหมายได้ครบ 10 ภาษา',
        footer: 'อัลมุคตะศ็อร · อัฏเฏาะบะรี · อัลวาหิดี · อิบนุอาชูร',
      },
      {
        kicker: '05 · ความคืบหน้า 30 ญุซ & เช็กลิสต์',
        title: 'ติดตามความคืบหน้า ความคล่องแคล่ว & ดุอาอ์',
        subtitle:
          'เช็กลิสต์รายหน้าและรายอายะฮ์ บันทึกอายะฮ์คล้าย พร้อมซิงก์คลาวด์',
        footer: 'ติดตามครบ 30 ญุซ · แจ้งเตือนทบทวนรายวัน',
      },
    ],
    closingPointsLine1: 'มุศหัฟ 15 บรรทัด · ทดสอบความจำ · เสียงอ่านวนซ้ำ',
    closingPointsLine2: 'ตัฟซีร 4 ตำรา · 10 ภาษา · ออฟไลน์และใช้งานฟรี',
    closingCta: 'เริ่มท่องจำของคุณวันนี้',
    closingBadge: 'เปิดในเบราว์เซอร์และติดตั้งเป็นแอป (PWA)',
    ui: {
      splashBtn: 'ดูวิดีโอแนะนำแอป',
      sectionKicker: 'วิดีโอโปรโมตอย่างเป็นทางการ',
      metaLine: 'แนวตั้ง 9:16 HD MP4 · 21 วินาที',
      sectionTitle: 'แชร์วิดีโอแนะนำ HAFALANKU',
      sectionDesc:
        'วิดีโอแนวตั้งความคมชัดสูงแสดงหน้าจอจริงของมุศหัฟ 15 บรรทัด โหมดทดสอบความจำ เสียงอ่านวนซ้ำ ตัฟซีร 4 ตำรา และความคืบหน้า 30 ญุซ พร้อมเสียงอ่านซูเราะฮ์อัลหิจร์: 9 โดย ชัยค์ อัลหุศอรี',
      socialPlatformsLine:
        'พร้อมโพสต์ลง Instagram Reels · TikTok · YouTube Shorts · สถานะ WhatsApp',
      modalTitle: 'วิดีโอแนะนำ HAFALANKU',
      modalSubtitle: '9:16 แนวตั้ง HD · 21 วินาที · เสียงอ่านชัยค์อัลหุศอรี',
      modalDesc:
        'รับชมได้ทันทีในแอป หรือดาวน์โหลดไฟล์ MP4 ผ่าน Google Chrome เพื่อนำไปแชร์บน Reels, TikTok, Shorts และ WhatsApp',
      closeAria: 'ปิดวิดีโอแนะนำ',
      playAria: 'เล่นวิดีโอแนะนำ HAFALANKU',
      preparingLabel: 'กำลังเตรียมวิดีโอ...',
      playDurationLabel: 'เล่นวิดีโอ · 0:21',
      downloadChromeBtn: 'ดาวน์โหลดใน Google Chrome',
      downloadMp4Btn: 'ดาวน์โหลดวิดีโอ (MP4)',
      shareSaveBtn: 'บันทึก / แชร์',
      copyCaptionBtn: 'คัดลอกข้อความโปรโมต',
      captionCopiedBtn: 'คัดลอกข้อความแล้ว!',
      statusOpeningChrome: 'กำลังเปิด Google Chrome เพื่อดาวน์โหลด...',
      statusPreparingDownload: 'กำลังเตรียมดาวน์โหลดไฟล์ MP4...',
      statusDownloadStarted: 'เริ่มดาวน์โหลดไฟล์ MP4 แล้ว',
      statusAutoDownloading: 'กำลังดาวน์โหลดไฟล์ MP4 ใน Google Chrome...',
      statusChromeDone: 'เริ่มดาวน์โหลดแล้ว ตรวจสอบได้ในโฟลเดอร์ดาวน์โหลดของ Chrome',
      statusPreparingFile: 'กำลังเตรียมไฟล์วิดีโอ MP4...',
      statusShareHint: 'เลือก "บันทึกวิดีโอ" เพื่อบันทึกลงอุปกรณ์ของคุณ',
      shareTitle: 'วิดีโอแนะนำ HAFALANKU',
      shareText: 'HAFALANKU — เพื่อนคู่ใจในการท่องจำอัลกุรอาน',
      pauseAria: 'หยุดวิดีโอชั่วคราว',
      resumeAria: 'เล่นวิดีโอ',
      muteAria: 'ปิดเสียง',
      unmuteAria: 'เปิดเสียง',
    },
    caption: {
      intro:
        'ท่องจำอัลกุรอานได้อย่างสงบ เป็นระบบ และใช้งานออฟไลน์ได้ด้วย HAFALANKU',
      bullets: [
        '• มุศหัฟมะดีนะฮ์ 15 บรรทัด (604 หน้า มาตรฐาน QCF V2)',
        '• โหมดทดสอบความจำ (แสดงต้นอายะฮ์ & ซ่อนทั้งหมด)',
        '• เสียงอ่านเลือกช่วงอายะฮ์พร้อมเล่นซ้ำอัตโนมัติ',
        '• ตัฟซีรคลาสสิก 4 ตำรา & คำแปลครบ 10 ภาษา',
        '• ติดตามความคืบหน้า 30 ญุซ เช็กลิสต์ & ซิงก์คลาวด์',
      ],
      ctaWithUrl: (url) => `เริ่มท่องจำของคุณวันนี้: ${url}`,
      ctaNoUrl: 'เริ่มท่องจำของคุณวันนี้กับ HAFALANKU!',
      hashtags: '#HAFALANKU #ท่องจำอัลกุรอาน #อัลกุรอาน #มุศหัฟ #แอปอัลกุรอาน',
    },
  },

  tl: {
    dir: 'ltr',
    scriptFamily: 'latin',
    brandTitle: 'HAFALANKU',
    brandSub: 'Ang Iyong Kasama sa Pagsasaulo ng Qur’an',
    ayahTranslation:
      '“Katotohanan, Kami ang nagpababa ng Qur’an, at katotohanan, Kami ang mangangalaga rito.”',
    ayahRef: 'Surah Al-Hijr: 9 · Shaykh Mahmoud Khalil Al-Husary',
    heroHook: 'Magsaulo nang payapa, organisado at handa kahit offline.',
    featureScenes: [
      {
        kicker: '01 · 15-Linyang Madinah Mushaf',
        title: 'Tunay na Mushaf & Swabeng Paglipat',
        subtitle:
          '2-pahinang ayos ng Mushaf na malinaw ang kaligrapiya at madaling i-swipe.',
        footer: '604 Pahina · Pamantayang QCF V2 · Pwede Offline',
      },
      {
        kicker: '02 · Mode ng Pagsusulit sa Memorya',
        title: 'Subukan ang Saulo sa Mismong Mushaf',
        subtitle:
          'Itago ang mga talata o ipakita ang simula lamang, at pindutin upang sumilip.',
        footer: 'Normal · Simula ng Talata · Buong Pagtago',
      },
      {
        kicker: '03 · Audio Recitation & Tikrar',
        title: 'Saklaw ng Talata & Kusang Pag-uulit',
        subtitle:
          'Piliin ang paboritong Qari, saklaw ng talata, at ulitin nang 1–10× o ∞.',
        footer: 'Mga Kilalang Qari · Maaring I-save Offline',
      },
      {
        kicker: '04 · 4 Klasikong Tafsir & 10 Wika',
        title: 'Malalim na Tafsir & Salin sa 10 Wika',
        subtitle:
          'Pindutin nang matagal ang numero ng talata upang basahin ang tafsir.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Ashur',
      },
      {
        kicker: '05 · Progreso sa 30 Juz & Checklist',
        title: 'Subaybayan ang Saulo, Kahusayan & Dua',
        subtitle:
          'Checklist bawat pahina at talata, mga tala at cloud synchronization.',
        footer: '30 Juz na Nasusubaybayan · Araw-araw na Paalala',
      },
    ],
    closingPointsLine1: '15-Linyang Mushaf · Test Mode · Paulit na Audio',
    closingPointsLine2: '4 Tafsir · 10 Wika · Offline at Libre',
    closingCta: 'Simulan ang Pagsasaulo Ngayon',
    closingBadge: 'Buksan sa Browser at I-install bilang App (PWA)',
    ui: {
      splashBtn: 'Panoorin ang Promo Video',
      sectionKicker: 'Opisyal na Promo Video',
      metaLine: '9:16 HD MP4 · 21 Segundo',
      sectionTitle: 'Ibahagi ang Promo Video ng HAFALANKU',
      sectionDesc:
        'Patayong HD video na nagpapakita ng totoong screen ng 15-Linyang Mushaf, Memory Test, Paulit na Audio, 4 Tafsir, at Progreso sa 30 Juz—may kasamang pagbasa ng Surah Al-Hijr: 9 ni Shaykh Al-Husary.',
      socialPlatformsLine:
        'Handa para sa Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'HAFALANKU Promo Video',
      modalSubtitle: '9:16 Patayo HD · 21s · Pagbasa ni Shaykh Al-Husary',
      modalDesc:
        'Panoorin mismo sa loob ng app o i-download ang MP4 sa Google Chrome upang maibahagi sa Reels, TikTok, Shorts at WhatsApp.',
      closeAria: 'Isara ang Promo Video',
      playAria: 'I-play ang HAFALANKU Promo Video',
      preparingLabel: 'Inihahanda ang Video...',
      playDurationLabel: 'I-play ang Video · 0:21',
      downloadChromeBtn: 'I-download sa Google Chrome',
      downloadMp4Btn: 'I-download ang Video (MP4)',
      shareSaveBtn: 'I-save / Ibahagi',
      copyCaptionBtn: 'Kopyahin ang Promo Text',
      captionCopiedBtn: 'Nakopya ang Promo Text!',
      statusOpeningChrome: 'Binubuksan ang Google Chrome para mag-download...',
      statusPreparingDownload: 'Inihahanda ang pag-download ng MP4...',
      statusDownloadStarted: 'Nagsimula na ang pag-download ng MP4.',
      statusAutoDownloading: 'Dina-download ang MP4 sa Google Chrome...',
      statusChromeDone: 'Nagsimula na! Tingnan ang Downloads folder ng Google Chrome.',
      statusPreparingFile: 'Inihahanda ang file na MP4...',
      statusShareHint: 'Piliin ang "Save Video" upang mai-save sa iyong device.',
      shareTitle: 'HAFALANKU Promo Video',
      shareText: 'HAFALANKU — Ang Iyong Kasama sa Pagsasaulo ng Qur’an',
      pauseAria: 'I-pause ang video',
      resumeAria: 'I-play ang video',
      muteAria: 'I-mute ang tunog',
      unmuteAria: 'I-on ang tunog',
    },
    caption: {
      intro:
        'Mas payapa, organisado, at pwedeng gamitin offline ang pagsasaulo ng Qur’an kasama ang HAFALANKU.',
      bullets: [
        '• 15-Linyang Madinah Mushaf (604 pahina, QCF V2)',
        '• Memory Test Mode (Simula ng Talata & Buong Pagtago)',
        '• Audio Recitation na may Kusang Pag-uulit (Tikrar)',
        '• 4 Klasikong Tafsir & Salin sa 10 Wika',
        '• Progreso sa 30 Juz, Checklist & Cloud Sync',
      ],
      ctaWithUrl: (url) => `Simulan ang iyong pagsasaulo ngayon: ${url}`,
      ctaNoUrl: 'Simulan ang iyong pagsasaulo ngayon sa HAFALANKU!',
      hashtags: '#HAFALANKU #QuranMemorization #Hifz #MadinahMushaf #QuranApp',
    },
  },

  ja: {
    dir: 'ltr',
    scriptFamily: 'japanese',
    brandTitle: 'HAFALANKU',
    brandSub: '毎日のクルアーン暗記パートナー',
    ayahTranslation:
      '「本当にわれこそは、訓戒（クルアーン）を下した者であり、必ずそれを守護する。」',
    ayahRef: 'アル・ヒジュル章 第9節 · シャイフ・マフムード・ハリール・アル＝フサリー',
    heroHook: '穏やかに、着実に。オフライン対応のクルアーン暗記。',
    featureScenes: [
      {
        kicker: '01 · マディーナ版15行ムスハフ',
        title: '本格的なムスハフと滑らかなページ送り',
        subtitle:
          '美しい書体の見開き2ページ表示と、自然なスワイプ操作に対応。',
        footer: '全604ページ · 公式QCF V2 · オフライン対応',
      },
      {
        kicker: '02 · 暗記テストモード',
        title: 'ムスハフ上でそのまま暗記チェック',
        subtitle:
          '節を隠したり冒頭だけ表示したりでき、タップですぐに確認できます。',
        footer: '通常表示 · 冒頭表示 · 完全非表示モード',
      },
      {
        kicker: '03 · 朗誦音声＆自動リピート',
        title: '範囲指定の朗誦と自動反復（ティクラール）',
        subtitle:
          'お気に入りの朗誦者と節の範囲を選び、1〜10回または無限リピート再生。',
        footer: '名朗誦者を収録 · オフライン音声保存対応',
      },
      {
        kicker: '04 · 4大タフスィール＆10言語対応',
        title: '古典タフスィール4書と10言語の翻訳',
        subtitle:
          '節番号を長押しするだけで、本格的な注釈と10言語の意味を閲覧。',
        footer: 'ムフタサル · タバリー · ワーヒディー · イブン・アーシュール',
      },
      {
        kicker: '05 · 30ジュズ進捗＆チェックリスト',
        title: '暗記・定着度・ドゥアーを一元管理',
        subtitle:
          'ページ別・節別のチェック、類似節メモ、クラウド同期で安心管理。',
        footer: '全30ジュズ可視化 · 毎日の復習リマインダー',
      },
    ],
    closingPointsLine1: '15行ムスハフ · 暗記テスト · 範囲リピート朗誦',
    closingPointsLine2: '4大タフスィール · 10言語 · オフライン対応＆無料',
    closingCta: '今日から暗記を始めよう',
    closingBadge: 'ブラウザで開いてアプリとして追加（PWA）',
    ui: {
      splashBtn: '紹介動画を再生',
      sectionKicker: '公式プロモーション動画',
      metaLine: '縦型 9:16 HD MP4 · 21秒',
      sectionTitle: 'HAFALANKU 紹介動画をシェア',
      sectionDesc:
        '15行ムスハフ、暗記テスト、範囲リピート朗誦、4大タフスィール、30ジュズ進捗管理の実際の画面を収録した縦型HD動画です（シャイフ・アル＝フサリーによるアル・ヒジュル章第9節の朗誦付き）。',
      socialPlatformsLine:
        'Instagram Reels · TikTok · YouTube Shorts · WhatsApp ステータスに最適',
      modalTitle: 'HAFALANKU 紹介動画',
      modalSubtitle: '9:16 縦型HD · 21秒 · アル＝フサリー師朗誦',
      modalDesc:
        'アプリ内でそのまま再生したり、Google Chrome経由でMP4を保存してSNSで共有できます。',
      closeAria: '紹介動画を閉じる',
      playAria: 'HAFALANKU 紹介動画を再生',
      preparingLabel: '動画を準備中...',
      playDurationLabel: '動画を再生 · 0:21',
      downloadChromeBtn: 'Google Chromeでダウンロード',
      downloadMp4Btn: '動画をダウンロード (MP4)',
      shareSaveBtn: '保存 / シェア',
      copyCaptionBtn: '紹介文をコピー',
      captionCopiedBtn: '紹介文をコピーしました！',
      statusOpeningChrome: 'ダウンロードのためGoogle Chromeを開いています...',
      statusPreparingDownload: 'MP4ダウンロードを準備しています...',
      statusDownloadStarted: 'MP4動画のダウンロードを開始しました。',
      statusAutoDownloading: 'Google ChromeでMP4動画をダウンロード中...',
      statusChromeDone: 'ダウンロード開始！Chromeのダウンロード一覧をご確認ください。',
      statusPreparingFile: 'MP4動画ファイルを準備しています...',
      statusShareHint: '「ビデオを保存」を選ぶと端末に保存できます。',
      shareTitle: 'HAFALANKU 紹介動画',
      shareText: 'HAFALANKU — 毎日のクルアーン暗記パートナー',
      pauseAria: '一時停止',
      resumeAria: '再生',
      muteAria: 'ミュート',
      unmuteAria: 'ミュート解除',
    },
    caption: {
      intro:
        'HAFALANKUなら、オフライン環境でも落ち着いて計画的にクルアーン暗記を続けられます。',
      bullets: [
        '• マディーナ版15行ムスハフ（全604ページ・QCF V2準拠）',
        '• 暗記テストモード（冒頭表示・完全非表示）',
        '• 範囲指定の朗誦音声＆自動リピート機能',
        '• 古典タフスィール4書＆10言語翻訳',
        '• 30ジュズ進捗管理・チェックリスト・クラウド同期',
      ],
      ctaWithUrl: (url) => `今日から暗記を始めましょう: ${url}`,
      ctaNoUrl: '今日からHAFALANKUでクルアーン暗記を始めましょう！',
      hashtags: '#HAFALANKU #クルアーン #クルアーン暗記 #ムスハフ #イスラム',
    },
  },

  zh: {
    dir: 'ltr',
    scriptFamily: 'chinese',
    brandTitle: 'HAFALANKU',
    brandSub: '您的每日《古兰经》背诵伴侣',
    ayahTranslation:
      '“我确已降示教诲（《古兰经》），我确是教诲的保护者。”',
    ayahRef: '石谷章（Al-Hijr）第9节 · 谢赫·马哈茂德·哈利勒·胡萨里',
    heroHook: '静心背诵，清晰追踪进度，随时离线使用。',
    featureScenes: [
      {
        kicker: '01 · 麦地那15行标准经本',
        title: '原版经本排版与流畅翻页',
        subtitle: '双页标准排版，清晰书法字体与自然柔和的滑动翻页体验。',
        footer: '共604页 · 官方 QCF V2 标准 · 支持离线使用',
      },
      {
        kicker: '02 · 背诵自测模式',
        title: '直接在经本页面上测试背诵',
        subtitle: '隐藏经文或仅显示经文开头，轻点即可查看核对。',
        footer: '正常模式 · 仅显开头 · 全部隐藏模式',
      },
      {
        kicker: '03 · 经文诵读与自动循环',
        title: '自选经文区间与自动循环跟读',
        subtitle: '选择喜爱的诵读名家与经文范围，设置 1–10 次或无限循环。',
        footer: '多位世界知名诵读家 · 支持离线下载音频',
      },
      {
        kicker: '04 · 四部经典注释与10种语言',
        title: '四大权威古兰经注释与10国语言',
        subtitle: '长按经文序号即可查阅经典注释与10种语言的核心译义。',
        footer: '穆赫塔萨尔 · 泰伯里 · 瓦希迪 · 伊本·阿舒尔',
      },
      {
        kicker: '05 · 30卷进度追踪与清单',
        title: '全面记录背诵进度、熟练度与祈祷词',
        subtitle: '按页与按节勾选记录，相似经文笔记，并支持云端同步。',
        footer: '30卷进度一目了然 · 每日温习提醒',
      },
    ],
    closingPointsLine1: '15行经本 · 背诵自测 · 区间循环诵读',
    closingPointsLine2: '四大注释 · 10种语言 · 离线免费使用',
    closingCta: '今天就开启您的背诵之旅',
    closingBadge: '在浏览器打开并安装为桌面应用（PWA）',
    ui: {
      splashBtn: '观看宣传视频',
      sectionKicker: '官方宣传视频',
      metaLine: '竖屏 9:16 高清 MP4 · 21秒',
      sectionTitle: '分享 HAFALANKU 宣传视频',
      sectionDesc:
        '高清竖屏宣传视频，真实展示15行麦地那经本、背诵自测、区间循环诵读、四大经典注释与30卷进度追踪，配以谢赫·胡萨里诵读《石谷章》第9节。',
      socialPlatformsLine:
        '适用于 Instagram Reels · TikTok · YouTube Shorts · WhatsApp 动态',
      modalTitle: 'HAFALANKU 宣传视频',
      modalSubtitle: '9:16 竖屏高清 · 21秒 · 谢赫·胡萨里诵读',
      modalDesc:
        '可在应用内直接播放，或通过 Google Chrome 下载 MP4 文件分享至各大短视频平台。',
      closeAria: '关闭宣传视频',
      playAria: '播放 HAFALANKU 宣传视频',
      preparingLabel: '正在准备视频...',
      playDurationLabel: '播放视频 · 0:21',
      downloadChromeBtn: '在 Google Chrome 中下载',
      downloadMp4Btn: '下载视频 (MP4)',
      shareSaveBtn: '保存 / 分享',
      copyCaptionBtn: '复制推广文案',
      captionCopiedBtn: '推广文案已复制！',
      statusOpeningChrome: '正在打开 Google Chrome 进行下载...',
      statusPreparingDownload: '正在准备 MP4 视频下载...',
      statusDownloadStarted: 'MP4 视频已开始下载。',
      statusAutoDownloading: '正在 Google Chrome 中下载 MP4 视频...',
      statusChromeDone: '下载已开始！请在 Google Chrome 的下载记录中查看。',
      statusPreparingFile: '正在准备 MP4 视频文件...',
      statusShareHint: '请选择“存储视频”将其保存到您的设备。',
      shareTitle: 'HAFALANKU 宣传视频',
      shareText: 'HAFALANKU — 您的每日《古兰经》背诵伴侣',
      pauseAria: '暂停视频',
      resumeAria: '播放视频',
      muteAria: '静音',
      unmuteAria: '取消静音',
    },
    caption: {
      intro:
        '使用 HAFALANKU，让您更静心、更有条理、并可随时离线背诵《古兰经》。',
      bullets: [
        '• 麦地那15行标准经本（604页，QCF V2标准）',
        '• 背诵自测模式（仅显开头与完全隐藏）',
        '• 经文区间诵读与自动循环跟读',
        '• 四大经典注释与10种语言译义',
        '• 30卷进度追踪、熟练度清单与云端同步',
      ],
      ctaWithUrl: (url) => `今天就开始背诵：${url}`,
      ctaNoUrl: '今天就开始使用 HAFALANKU 背诵《古兰经》！',
      hashtags: '#HAFALANKU #古兰经 #古兰经背诵 #麦地那经本 #离线应用',
    },
  },
};

export function getPromoVideoContent(
  lang: AppLanguageCode
): PromoVideoLocaleContent {
  return PROMO_VIDEO_CONTENT[lang] ?? PROMO_VIDEO_CONTENT.id;
}
