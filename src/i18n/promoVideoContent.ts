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
        kicker: '01 · Mushaf Madinah (QCF V2) & Slide Bar 1–604',
        title: 'Mushaf 1/2 Halaman, Liquid Glass & Mode Malam',
        subtitle:
          'Kaligrafi kepala surat khas Madinah, geser cepat 1–604 dengan info surat real-time & Mode Malam.',
        footer: '604 Halaman · Standar QCF V2 · Siap Offline',
      },
      {
        kicker: '02 · Mode Uji Hafalan',
        title: 'Uji Ingatan Langsung di Atas Mushaf',
        subtitle:
          'Buramkan penuh atau tampilkan awal ayat saja, lalu ketuk ayat untuk mengintip bacaan.',
        footer: 'Normal · Awal Ayat · Sembunyikan Penuh',
      },
      {
        kicker: '03 · Sorotan Ayat Mutasyabihat',
        title: 'Kenali Ayat Mirip dengan Pendaran Ungu Lembut',
        subtitle:
          'Ketuk ayat bersorotan untuk membandingkan perbedaan lafaz & lompat ke halaman paralel.',
        footer: 'Rujukan Al-Jadwal Adz-Dzahabi · Langsung di Mushaf',
      },
      {
        kicker: '04 · Tekan Lama Kata & Tafsir 4 Kitab',
        title: 'Makna Per Kata, Ayat Utuh & 4 Kitab Tafsir',
        subtitle:
          'Tekan lama kata mana pun untuk lihat Ayat Utuh QCF V2, makna 10 bahasa & 4 Tafsir klasik.',
        footer: 'Al-Mukhtashar · Ath-Thabari · Al-Wahidi · Ibnu ‘Asyur',
      },
      {
        kicker: '05 · Cari Ayat & Info Surat',
        title: 'Cari Potongan Ayat & Lompat Cepat',
        subtitle:
          'Cari kata Arab atau arti dari bar bawah, lompat per Surat/Juz & baca sejarah penamaan surat.',
        footer: 'Pencarian Kilat · Lompat Surat & Juz · Info Surat',
      },
      {
        kicker: '06 · Murottal Rentang & Tikrar',
        title: 'Audio Rentang Ayat & Penghitung Tikrar',
        subtitle:
          'Pilih Qari dunia, atur ulangi rentang 1–10× / ∞ & catat putaran tikrar dari tombol melayang.',
        footer: 'Qari Legendaris & Kontemporer · Bisa Offline',
      },
      {
        kicker: '07 · Progres 30 Juz, Ceklist & 10 Bahasa',
        title: 'Pantau Capaian, Kelancaran & Doa Hafalan',
        subtitle:
          'Ceklist halaman & ayat lengkap 30 Juz, Doa penghafal & pengingat harian — 100% gratis selamanya.',
        footer: '30 Juz Gratis Penuh · 10 Bahasa · Cloud Sync',
      },
    ],
    closingPointsLine1: 'Mushaf QCF V2 · Slide Bar 1–604 · Mutasyabihat · Uji Hafalan',
    closingPointsLine2: 'Makna Per Kata · Tafsir 4 Kitab · Cari Ayat · 10 Bahasa Offline',
    closingCta: 'Mulai Hafalanmu Hari Ini',
    closingBadge: '100% Gratis Selamanya · Pasang sebagai Aplikasi (PWA)',
    ui: {
      splashBtn: 'Video Fitur Aplikasi',
      sectionKicker: 'Video Fitur Aplikasi',
      metaLine: '9:16 Vertikal · 28 Detik · 7 Cuplikan Fitur',
      sectionTitle: 'Tonton & Bagikan Video Fitur HAFALANKU',
      sectionDesc:
        'Cuplikan interaktif terbaru: Mushaf Madinah QCF V2, Slide Bar 1–604 real-time, Mode Malam, Uji Hafalan, Sorotan Mutasyabihat, Tekan Lama Kata & Tafsir 4 Kitab, Cari Ayat, Murottal Rentang, dan Progres 30 Juz—semua gratis penuh, diiringi QS. Al-Hijr: 9 oleh Syekh Al-Husari.',
      socialPlatformsLine:
        'Siap dibagikan ke Instagram Reels · TikTok · YouTube Shorts · Status WhatsApp',
      modalTitle: 'Video Fitur Aplikasi',
      modalSubtitle: '9:16 Vertikal · 28 Detik · Tilawah Syekh Al-Husari',
      modalDesc:
        'Putar langsung di aplikasi atau salin ringkasan teks promosi untuk dibagikan ke sahabat dan halaqah tahfidz Anda.',
      closeAria: 'Tutup Video Fitur',
      playAria: 'Putar Video Fitur HAFALANKU',
      preparingLabel: 'Menyiapkan Video...',
      playDurationLabel: 'Putar Video · 0:28',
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
      shareTitle: 'Video Fitur HAFALANKU',
      shareText: 'HAFALANKU — Sahabat Hafalan Al-Qur’an Anda',
      pauseAria: 'Jeda video',
      resumeAria: 'Putar video',
      muteAria: 'Bisukan suara',
      unmuteAria: 'Aktifkan suara',
    },
    caption: {
      intro:
        'Menghafal Al-Qur’an kini lebih tenang, terukur, dan bisa digunakan 100% gratis serta offline bersama HAFALANKU.',
      bullets: [
        '• Mushaf Madinah 15 Baris (QCF V2, 604 hal.), 1/2 halaman, Slide Bar 1–604 real-time & Mode Malam',
        '• Mode Uji Hafalan (Awal Ayat & Sembunyikan Penuh) + Sorotan Ayat Mutasyabihat (Al-Jadwal Adz-Dzahabi)',
        '• Tekan Lama Kata: Ayat Utuh font Madinah, Makna Per Kata 10 Bahasa & Tafsir 4 Kitab Klasik',
        '• Cari Ayat & Kata Kilat, Lompat Cepat Surat/Juz, Info Surat, Murottal Rentang & Penghitung Tikrar',
        '• Ceklist 30 Juz (Hafal & Lancar), Dashboard Capaian, Doa Penghafal, 10 Bahasa — Semua Gratis & Offline',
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
        kicker: '01 · Madinah Mushaf (QCF V2) & 1–604 Slider',
        title: '1/2-Page Spread, Liquid Glass & Night Mode',
        subtitle:
          'Ornate Surah headers, precision 1–604 page slider with live Surah pill & eye-friendly Night Mode.',
        footer: '604 Pages · Official QCF V2 · Offline Ready',
      },
      {
        kicker: '02 · Memory Test Mode',
        title: 'Test Your Recall Right on the Mushaf',
        subtitle:
          'Hide full verses or reveal opening words only, then tap any blurred ayah to peek.',
        footer: 'Normal · Opening Words · Full Hide Mode',
      },
      {
        kicker: '03 · Mutashabihat Highlights',
        title: 'Spot Similar Verses with a Soft Purple Glow',
        subtitle:
          'Tap any highlighted ayah to compare exact word differences and jump to parallel pages.',
        footer: 'Al-Jadwal Adh-Dhahabi · Directly on the Mushaf',
      },
      {
        kicker: '04 · Long-Press Word & 4 Classical Tafsirs',
        title: 'Word Meaning, Complete Verse & 4 Tafsirs',
        subtitle:
          'Long-press any word for exact QCF V2 Complete Verse, 10-language meanings & 4 classical tafsirs.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Ashur',
      },
      {
        kicker: '05 · Instant Verse Search & Surah Info',
        title: 'Find Any Verse & Jump Instantly',
        subtitle:
          'Search Arabic words or translations, jump by Surah/Juz & tap Surah banners for naming history.',
        footer: 'Fast Search · Quick Jump · Makkiyah/Madaniyah Info',
      },
      {
        kicker: '06 · Range Murottal & Tikrar Counter',
        title: 'Verse-Range Audio & Floating Tikrar',
        subtitle:
          'Pick world Qaris, loop any range 1–10× / ∞ & count daily repetitions from the floating counter.',
        footer: 'Master & Contemporary Qaris · Offline Audio',
      },
      {
        kicker: '07 · 30-Juz Progress, Checklist & 10 Languages',
        title: 'Track Memorization, Fluency & Duas',
        subtitle:
          'Full 30-Juz page & verse checklists, Quranic duas & daily reminders — 100% free forever.',
        footer: 'All 30 Juz Free · 10 Languages · Cloud Sync',
      },
    ],
    closingPointsLine1: 'QCF V2 Mushaf · 1–604 Slider · Mutashabihat · Memory Test',
    closingPointsLine2: 'Word Meaning · 4 Tafsirs · Verse Search · 10 Languages Offline',
    closingCta: 'Start Your Hifz Today',
    closingBadge: '100% Free Forever · Install as an App (PWA)',
    ui: {
      splashBtn: 'App Features Video',
      sectionKicker: 'App Features Video',
      metaLine: '9:16 Vertical · 28 Seconds · 7 Feature Previews',
      sectionTitle: 'Watch & Share the HAFALANKU Features Video',
      sectionDesc:
        'An updated vertical showcase featuring live previews of the Madinah QCF V2 Mushaf, 1–604 slider with live Surah badge, Night Mode, Memory Test, Mutashabihat highlights, Long-Press Word Meaning & 4 Tafsirs, Verse Search, Range Murottal, and 30-Juz tracking—all 100% free, accompanied by Surah Al-Hijr: 9 by Shaykh Al-Husary.',
      socialPlatformsLine:
        'Ready for Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'App Features Video',
      modalSubtitle: '9:16 Vertical · 28s · Recitation by Shaykh Al-Husary',
      modalDesc:
        'Watch directly inside the app or copy the ready-to-share promo summary for your friends and Hifz study circle.',
      closeAria: 'Close Features Video',
      playAria: 'Play HAFALANKU Features Video',
      preparingLabel: 'Preparing Video...',
      playDurationLabel: 'Play Video · 0:28',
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
      shareTitle: 'HAFALANKU Features Video',
      shareText: 'HAFALANKU — Your Daily Quran Memorization Companion',
      pauseAria: 'Pause video',
      resumeAria: 'Play video',
      muteAria: 'Mute audio',
      unmuteAria: 'Unmute audio',
    },
    caption: {
      intro:
        'Memorize the Qur’an calmly, systematically, 100% free, and offline with HAFALANKU.',
      bullets: [
        '• Authentic 15-Line Madinah Mushaf (QCF V2, 604 pages), 1/2-page spread, 1–604 live Surah slider & Night Mode',
        '• Memory Test Mode (Opening Words & Full Hide) + Mutashabihat purple highlights (Al-Jadwal Adh-Dhahabi)',
        '• Long-Press Any Word: Exact Madinah Complete Verse, Word Meaning in 10 Languages & 4 Classical Tafsirs',
        '• Instant Verse & Word Search, Quick Jump, Surah Info, Range Murottal Audio & Floating Tikrar Counter',
        '• 30-Juz Memorized/Fluent Checklist, Progress Dashboard, Quranic Duas, 10 Languages — 100% Free & Offline',
      ],
      ctaWithUrl: (url) => `Start your memorization today: ${url}`,
      ctaNoUrl: 'Start your memorization today with HAFALANKU!',
      hashtags: '#HAFALANKU #QuranMemorization #Hifz #MadinahMushaf #QuranApp',
    },
  },

  ar: {
    dir: 'rtl',
    scriptFamily: 'arabic',
    brandTitle: 'HAFALANKU',
    brandSub: 'رفيقك اليومي لحفظ ومراجعة القرآن الكريم',
    ayahTranslation:
      'القرآن محفوظٌ بحفظِ الله، ورفيقك الموثوق لتثبيت الحفظ وإتقان المراجعة',
    ayahRef: 'سورة الحجر: ٩ · بصوت الشيخ محمود خليل الحصري',
    heroHook: 'احفظ بطمأنينة، وتابع تقدمك بدقة، واستخدمه دون إنترنت.',
    featureScenes: [
      {
        kicker: '٠١ · مصحف المدينة (QCF V2) وشريط ١–٦٠٤',
        title: 'عرض صفحة وصفحتين، زجاج سائل ووضع ليلي',
        subtitle:
          'زخرفة رؤوس السور، وشريط تمرير دقيق ١–٦٠٤ يعرض السورة والجزء لحظيًا مع الوضع الليلي.',
        footer: '٦٠٤ صفحات · معيار QCF V2 · يعمل دون إنترنت',
      },
      {
        kicker: '٠٢ · وضع اختبار الحفظ',
        title: 'اختبر حفظك مباشرة على صفحات المصحف',
        subtitle:
          'أخفِ الآيات أو أظهر بداياتها فقط، وانقر على الآية للتحقق الفوري من قراءتك.',
        footer: 'عادي · بداية الآية · إخفاء كامل للآيات',
      },
      {
        kicker: '٠٣ · إبراز الآيات المتشابهات',
        title: 'تمييز المتشابهات بوهج بنفسجي ناعم',
        subtitle:
          'انقر على الآية لمقارنة الفروق اللفظية والانتقال مباشرة إلى الصفحات النظيرة.',
        footer: 'الجدول الذهبي · مباشرة فوق صفحات المصحف',
      },
      {
        kicker: '٠٤ · الضغط المطوّل على الكلمة و٤ تفاسير',
        title: 'معاني الكلمات والآية الكاملة و٤ تفاسير أصيلة',
        subtitle:
          'اضغط مطولًا على أي كلمة لعرض الآية برسم المدينة ومعاني الكلمات بـ ١٠ لغات و٤ تفاسير.',
        footer: 'المختصر · الطبري · الواحدي · ابن عاشور',
      },
      {
        kicker: '٠٥ · البحث الفوري وبطاقة السورة',
        title: 'ابحث عن أي آية وانتقل بسرعة',
        subtitle:
          'ابحث بكلمة عربية أو معنى من الشريط السفلي، وانتقل بالسورة أو الجزء وتصفح معلومات السورة.',
        footer: 'بحث فوري · انتقال سريع · مكي ومدني وسبب التسمية',
      },
      {
        kicker: '٠٦ · التلاوة الصوتية وعدّاد التكرار',
        title: 'تلاوة نطاق الآيات والتكرار التلقائي',
        subtitle:
          'اختر القارئ وحدد نطاق الآيات مع تكرار ١–١٠× أو ∞ وعدّاد التكرار العائم.',
        footer: 'كبار القراء · تنزيل صوتي للعمل دون إنترنت',
      },
      {
        kicker: '٠٧ · إنجاز ٣٠ جزءًا والأدعية و١٠ لغات',
        title: 'تابع الحفظ والإتقان والأدعية القرآنية',
        subtitle:
          'قائمة متابعة كاملة لـ ٣٠ جزءًا لكل صفحة وآية، مع الأدعية والتذكير اليومي — مجانًا ١٠٠٪.',
        footer: '٣٠ جزءًا مجانًا · ١٠ لغات · مزامنة سحابية',
      },
    ],
    closingPointsLine1: 'مصحف QCF V2 · شريط ١–٦٠٤ · المتشابهات · اختبار الحفظ',
    closingPointsLine2: 'معاني الكلمات · ٤ تفاسير · بحث فوري · ١٠ لغات دون إنترنت',
    closingCta: 'ابدأ رحلة حفظك اليوم',
    closingBadge: 'مجاني ١٠٠٪ للأبد · ثبّته كتطبيق (PWA)',
    ui: {
      splashBtn: 'فيديو ميزات التطبيق',
      sectionKicker: 'فيديو ميزات التطبيق',
      metaLine: '9:16 عمودي · ٢٨ ثانية · ٧ مشاهد حقيقية',
      sectionTitle: 'شاهد وشارك فيديو ميزات تطبيق HAFALANKU',
      sectionDesc:
        'عرض مرئي محدّث لأحدث المزايا مجانًا بالكامل: مصحف المدينة QCF V2، شريط ١–٦٠٤ مع اسم السورة الفوري، الوضع الليلي، اختبار الحفظ، إبراز المتشابهات، الضغط المطول لمعاني الكلمات و٤ تفاسير، البحث السريع، تلاوة المقاطع ومتابعة ٣٠ جزءًا—بتلاوة الشيخ الحصري.',
      socialPlatformsLine:
        'جاهز للنشر على إنستغرام ريلز · تيك توك · يوتيوب شورتس · حالات واتساب',
      modalTitle: 'فيديو ميزات التطبيق — HAFALANKU',
      modalSubtitle: '9:16 عمودي · ٢٨ ثانية · الشيخ الحصري',
      modalDesc:
        'شاهد العرض مباشرة داخل التطبيق أو انسخ النص التعريفي المختصر لمشاركته مع حلقات التحفيظ والأصدقاء.',
      closeAria: 'إغلاق فيديو الميزات',
      playAria: 'تشغيل فيديو ميزات HAFALANKU',
      preparingLabel: 'جارٍ تجهيز الفيديو...',
      playDurationLabel: 'تشغيل الفيديو · 0:28',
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
      shareTitle: 'فيديو ميزات HAFALANKU',
      shareText: 'HAFALANKU — رفيقك اليومي لحفظ القرآن الكريم',
      pauseAria: 'إيقاف الفيديو مؤقتًا',
      resumeAria: 'تشغيل الفيديو',
      muteAria: 'كتم الصوت',
      unmuteAria: 'تشغيل الصوت',
    },
    caption: {
      intro:
        'احفظ القرآن الكريم بطمأنينة وتنظيم ومجانًا ١٠٠٪ ودون اتصال بالإنترنت مع تطبيق HAFALANKU.',
      bullets: [
        '• مصحف المدينة ١٥ سطرًا (QCF V2، ٦٠٤ صفحات) بعرض صفحة/صفحتين، شريط ١–٦٠٤ باسم السورة والوضع الليلي',
        '• وضع اختبار الحفظ (بداية الآية والإخفاء الكامل) + إبراز الآيات المتشابهات (الجدول الذهبي)',
        '• الضغط المطول على أي كلمة: الآية كاملة برسم المدينة، معاني الكلمات بـ ١٠ لغات و٤ كتب تفسير',
        '• بحث فوري في الآيات، انتقال سريع بالسورة والجزء، بطاقة السورة، تلاوة نطاق الآيات وعدّاد التكرار',
        '• قائمة متابعة ٣٠ جزءًا، لوحة الإنجاز، أدعية الحفظ، ١٠ لغات — مجاني ١٠٠٪ ودون إنترنت',
      ],
      ctaWithUrl: (url) => `ابدأ حفظك اليوم عبر الرابط: ${url}`,
      ctaNoUrl: 'ابدأ رحلة حفظك اليوم مع تطبيق HAFALANKU!',
      hashtags: '#HAFALANKU #حفظ_القرآن #القرآن_الكريم #مصحف_المدينة #تطبيق_قرآن',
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
        kicker: '01 · Mushaf Madinah (QCF V2) & Slide Bar 1–604',
        title: 'Mushaf 1/2 Halaman, Liquid Glass & Mod Malam',
        subtitle:
          'Kaligrafi kepala surah Madinah, peluncur 1–604 dengan nama surah masa nyata & Mod Malam.',
        footer: '604 Halaman · Piawaian QCF V2 · Sedia Luar Talian',
      },
      {
        kicker: '02 · Mod Uji Hafazan',
        title: 'Uji Ingatan Terus di Atas Mushaf',
        subtitle:
          'Kaburkan penuh atau papar pangkal ayat sahaja, lalu ketik untuk menyemak bacaan.',
        footer: 'Biasa · Pangkal Ayat · Sembunyi Penuh',
      },
      {
        kicker: '03 · Sorotan Ayat Mutasyabihat',
        title: 'Kenali Ayat Serupa dengan Cahaya Ungu Lembut',
        subtitle:
          'Ketik ayat yang disorot untuk membandingkan perbezaan lafaz & lompat ke halaman sepadan.',
        footer: 'Rujukan Al-Jadwal Adz-Dzahabi · Terus di Mushaf',
      },
      {
        kicker: '04 · Tekan Lama Kata & Tafsir 4 Kitab',
        title: 'Makna Per Kata, Ayat Utuh & 4 Kitab Tafsir',
        subtitle:
          'Tekan lama mana-mana kata untuk Ayat Utuh QCF V2, makna 10 bahasa & 4 Tafsir muktabar.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Asyur',
      },
      {
        kicker: '05 · Cari Ayat & Info Surah',
        title: 'Cari Potongan Ayat & Lompat Pantas',
        subtitle:
          'Cari kata Arab atau terjemahan dari bar bawah, lompat Surah/Juzuk & baca sejarah surah.',
        footer: 'Carian Pantas · Lompat Surah & Juzuk · Info Surah',
      },
      {
        kicker: '06 · Murottal Julat & Tikrar',
        title: 'Audio Julat Ayat & Pembilang Tikrar',
        subtitle:
          'Pilih Qari dunia, ulang julat 1–10× / ∞ & rekod pusingan tikrar dari butang terapung.',
        footer: 'Qari Legenda & Kontemporari · Audio Luar Talian',
      },
      {
        kicker: '07 · Kemajuan 30 Juzuk, Senarai Semak & 10 Bahasa',
        title: 'Pantau Hafazan, Kelancaran & Doa',
        subtitle:
          'Senarai semak lengkap 30 Juzuk per halaman & ayat, Doa & peringatan harian — 100% percuma.',
        footer: '30 Juzuk Percuma Penuh · 10 Bahasa · Segerak Awan',
      },
    ],
    closingPointsLine1: 'Mushaf QCF V2 · Slide Bar 1–604 · Mutasyabihat · Uji Hafazan',
    closingPointsLine2: 'Makna Per Kata · 4 Tafsir · Cari Ayat · 10 Bahasa Luar Talian',
    closingCta: 'Mulakan Hafazan Hari Ini',
    closingBadge: '100% Percuma Selamanya · Pasang sebagai Aplikasi (PWA)',
    ui: {
      splashBtn: 'Video Ciri Aplikasi',
      sectionKicker: 'Video Ciri Aplikasi',
      metaLine: '9:16 Menegak · 28 Saat · 7 Paparan Ciri',
      sectionTitle: 'Tonton & Kongsi Video Ciri HAFALANKU',
      sectionDesc:
        'Paparan interaktif terkini: Mushaf Madinah QCF V2, Slide Bar 1–604 dengan nama surah masa nyata, Mod Malam, Uji Hafazan, Sorotan Mutasyabihat, Tekan Lama Kata & 4 Tafsir, Cari Ayat, Murottal Julat dan Kemajuan 30 Juzuk—semuanya percuma sepenuhnya, diiringi bacaan Syeikh Al-Husari.',
      socialPlatformsLine:
        'Sedia dikongsi ke Instagram Reels · TikTok · YouTube Shorts · Status WhatsApp',
      modalTitle: 'Video Ciri HAFALANKU',
      modalSubtitle: '9:16 Menegak · 28 Saat · Tilawah Syeikh Al-Husari',
      modalDesc:
        'Tonton terus di dalam aplikasi atau salin teks promosi ringkas untuk dikongsi bersama rakan dan halaqah tahfiz.',
      closeAria: 'Tutup Video Ciri',
      playAria: 'Mainkan Video Ciri HAFALANKU',
      preparingLabel: 'Menyediakan Video...',
      playDurationLabel: 'Mainkan Video · 0:28',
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
      shareTitle: 'Video Ciri HAFALANKU',
      shareText: 'HAFALANKU — Sahabat Hafazan Al-Qur’an Harian Anda',
      pauseAria: 'Jeda video',
      resumeAria: 'Mainkan video',
      muteAria: 'Senyapkan audio',
      unmuteAria: 'Aktifkan audio',
    },
    caption: {
      intro:
        'Menghafaz Al-Qur’an kini lebih tenang, teratur, 100% percuma dan sedia luar talian bersama HAFALANKU.',
      bullets: [
        '• Mushaf Madinah 15 Baris (QCF V2, 604 hal.), 1/2 halaman, Slide Bar 1–604 masa nyata & Mod Malam',
        '• Mod Uji Hafazan (Pangkal Ayat & Sembunyi Penuh) + Sorotan Mutasyabihat (Al-Jadwal Adz-Dzahabi)',
        '• Tekan Lama Kata: Ayat Utuh fon Madinah, Makna Per Kata 10 Bahasa & Tafsir 4 Kitab Klasik',
        '• Cari Ayat & Kata Pantas, Lompat Cepat, Info Surah, Murottal Julat & Pembilang Tikrar',
        '• Senarai Semak 30 Juzuk, Papan Kemajuan, Doa Penghafal, 10 Bahasa — Semua Percuma & Luar Talian',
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
        kicker: '01 · Moushaf de Médine (QCF V2) & Curseur 1–604',
        title: '1/2 Pages, Liquid Glass & Mode Nuit',
        subtitle:
          'En-têtes calligraphiés, curseur précis 1–604 avec sourate en direct et Mode Nuit apaisant.',
        footer: '604 Pages · Standard QCF V2 · Mode Hors Ligne',
      },
      {
        kicker: '02 · Mode Test de Mémoire',
        title: 'Testez Votre Récitation sur le Moushaf',
        subtitle:
          'Masquez les versets ou affichez seulement les débuts, puis touchez pour vérifier.',
        footer: 'Normal · Débuts · Masquage Complet',
      },
      {
        kicker: '03 · Versets Similaires (Mutashabihat)',
        title: 'Repérez les Versets Similaires par Halo Violet',
        subtitle:
          'Touchez un verset surligné pour comparer les différences et sauter aux pages parallèles.',
        footer: 'Al-Jadwal Adh-Dhahabi · Directement sur le Moushaf',
      },
      {
        kicker: '04 · Appui Long sur un Mot & 4 Tafsirs',
        title: 'Sens Mot à Mot, Verset Complet & 4 Tafsirs',
        subtitle:
          'Appuyez longuement sur un mot pour le verset QCF V2, le sens en 10 langues et 4 Tafsirs.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Achour',
      },
      {
        kicker: '05 · Recherche Rapide & Infos Sourate',
        title: 'Trouvez un Verset et Sautez Instantanément',
        subtitle:
          'Recherchez en arabe ou en traduction, sautez par Sourate/Juz et lisez l’histoire des sourates.',
        footer: 'Recherche Instantanée · Saut Rapide · Infos Sourate',
      },
      {
        kicker: '06 · Audio par Plage & Compteur Tikrar',
        title: 'Récitation en Boucle & Compteur Flottant',
        subtitle:
          'Choisissez votre récitateur, répétez 1–10× / ∞ et comptez vos répétitions quotidiennes.',
        footer: 'Grands Récitateurs · Téléchargement Hors Ligne',
      },
      {
        kicker: '07 · Suivi 30 Juz, Liste & 10 Langues',
        title: 'Suivez Mémorisation, Fluidité et Douas',
        subtitle:
          'Suivi complet des 30 Juz par page et verset, invocations et rappel quotidien — 100 % gratuit.',
        footer: '30 Juz Gratuits · 10 Langues · Synchro Cloud',
      },
    ],
    closingPointsLine1: 'Moushaf QCF V2 · Curseur 1–604 · Mutashabihat · Test Mémoire',
    closingPointsLine2: 'Sens Mot à Mot · 4 Tafsirs · Recherche · 10 Langues Hors Ligne',
    closingCta: 'Commencez Votre Hifz Aujourd’hui',
    closingBadge: '100 % Gratuit à Vie · Installez l’App (PWA)',
    ui: {
      splashBtn: 'Vidéo des Fonctionnalités',
      sectionKicker: 'Vidéo des Fonctionnalités',
      metaLine: '9:16 Vertical · 28 Secondes · 7 Aperçus Réels',
      sectionTitle: 'Regardez & Partagez la Vidéo HAFALANKU',
      sectionDesc:
        'Découvrez en direct nos dernières nouveautés 100 % gratuites : Moushaf QCF V2, curseur 1–604 avec sourate en direct, Mode Nuit, Test de Mémoire, Mutashabihat, appui long sur un mot & 4 Tafsirs, recherche rapide, audio en boucle et suivi 30 Juz—avec Sourate Al-Hijr : 9 par Cheikh Al-Husary.',
      socialPlatformsLine:
        'Prête pour Instagram Reels · TikTok · YouTube Shorts · Statut WhatsApp',
      modalTitle: 'Vidéo des Fonctionnalités',
      modalSubtitle: '9:16 Vertical · 28s · Récitation Cheikh Al-Husary',
      modalDesc:
        'Regardez directement dans l’application ou copiez le résumé promotionnel pour le partager autour de vous.',
      closeAria: 'Fermer la vidéo',
      playAria: 'Lire la vidéo HAFALANKU',
      preparingLabel: 'Préparation de la vidéo...',
      playDurationLabel: 'Lire la vidéo · 0:28',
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
      shareTitle: 'Vidéo des Fonctionnalités HAFALANKU',
      shareText: 'HAFALANKU — Votre Compagnon de Mémorisation du Coran',
      pauseAria: 'Mettre en pause',
      resumeAria: 'Lire la vidéo',
      muteAria: 'Couper le son',
      unmuteAria: 'Activer le son',
    },
    caption: {
      intro:
        'Mémorisez le Coran sereinement, avec méthode, 100 % gratuitement et hors ligne grâce à HAFALANKU.',
      bullets: [
        '• Moushaf de Médine 15 lignes (QCF V2, 604 pages), 1/2 pages, curseur 1–604 en direct & Mode Nuit',
        '• Mode Test de Mémoire (Débuts & Masquage complet) + Surbrillance Mutashabihat (Al-Jadwal Adh-Dhahabi)',
        '• Appui long sur un mot : Verset complet police Médine, sens mot à mot en 10 langues & 4 Tafsirs classiques',
        '• Recherche rapide de versets, Saut rapide, Infos Sourate, Audio par plage & Compteur Tikrar flottant',
        '• Suivi 30 Juz, Tableau de bord, Invocations coraniques, 10 langues — 100 % Gratuit & Hors Ligne',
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
        kicker: '01 · Mushaf Madiina (QCF V2) & Slide Bar 1–604',
        title: 'Kelle 1/2, Liquid Glass & Mbayka Jamma',
        subtitle:
          'Hoore suura kaligrafi, duddorgol 1–604 kollitoowo innde suura e Mbayka Jamma.',
        footer: 'Kelle 604 · QCF V2 · Offline Ready',
      },
      {
        kicker: '02 · Ƴeewndo Durnagol',
        title: 'Ƴeewto Ciftorgol Maa e Dow Mushaf',
        subtitle:
          'Suuɗ aayaaji walla hollir fuɗɗoode aaya tan, meeɗ ngam ƴeewtaade.',
        footer: 'No Woowi · Fuɗɗoode Aaya · Suuɗde Fof',
      },
      {
        kicker: '03 · Aayaaji Nannduɗi (Mutasyabihat)',
        title: 'Maantinol Aayaaji Nannduɗi e Annoore Puurpur',
        subtitle:
          'Meeɗ aaya maantinaaɗo ngam ƴeewde ceertugol lafaas e diwde e hello nanndungo.',
        footer: 'Al-Jadwal Adz-Dzahabi · E Dow Mushaf',
      },
      {
        kicker: '04 · Ñoƴƴu ko Juuti Helmere & Tafsir 4',
        title: 'Maanaa Helmere, Aaya Timmuɗo & Tafsir 4',
        subtitle:
          'Ñoƴƴu helmere kala ngam Aaya QCF V2, firo helmere e ɗemɗe 10 e Tafsir defte 4.',
        footer: 'Al-Mukhtashar · Ath-Thabari · Al-Wahidi · Ibnu Asyur',
      },
      {
        kicker: '05 · Njiylawu Aaya & Kabaaru Suura',
        title: 'Yiylo Aaya & Diwgol Jaawngol',
        subtitle:
          'Yiylo e Aarabeere walla firo e bar les, diw e Suura/Juz e tar kabaaru suura.',
        footer: 'Njiylawu Jaawɗo · Diwgol Suura & Juz · Info Suura',
      },
      {
        kicker: '06 · Ojoo Tilawa & Limoore Tikrar',
        title: 'Tilawa Aayaaji & Limoore Dow Ekran',
        subtitle:
          'Suɓo Janngoowo, ruttito 1–10× / ∞ e limoore tikrar ñalnde kala.',
        footer: 'Janngooɓe Mawɓe · Ojoo Offline',
      },
      {
        kicker: '07 · Yahrugol Juz 30, Doggol & Ɗemɗe 10',
        title: 'Rew Durnagol, Newaare & Duwaawuuji',
        subtitle:
          'Doggol timmungol Juz 1–30 e kelle e aayaaji, duwaawuuji & ciftinoore — 100% alaa njoɓdi.',
        footer: 'Juz 30 Alaa Njoɓdi · Ɗemɗe 10 · Cloud Sync',
      },
    ],
    closingPointsLine1: 'Mushaf QCF V2 · Slide Bar 1–604 · Mutasyabihat · Ƴeewndo',
    closingPointsLine2: 'Maanaa Helmere · Tafsir 4 · Njiylawu · Ɗemɗe 10 Offline',
    closingCta: 'Fuɗɗo Durnagol Maa Hannde',
    closingBadge: '100% Alaa Njoɓdi · Aawto no App (PWA)',
    ui: {
      splashBtn: 'Wideyoo Gonal Jaaɓnirgal',
      sectionKicker: 'Wideyoo Gonal Jaaɓnirgal',
      metaLine: '9:16 Dariiɗo · Leƴƴanɗe 28 · Natal 7',
      sectionTitle: 'Yiy & Lollir Wideyoo Gonal HAFALANKU',
      sectionDesc:
        'Wideyoo keso kollitoowo gonal fof tawa alaa njoɓdi: Mushaf QCF V2, Slide Bar 1–604 e innde suura, Mbayka Jamma, Ƴeewndo Durnagol, Mutasyabihat, Maanaa Helmere e Tafsir 4, Njiylawu Aaya, Ojoo Ruttitoowo e Yahrugol Juz 30—e tilawa Shaykh Al-Husari.',
      socialPlatformsLine:
        'Ina hebli ngam Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'Wideyoo Gonal HAFALANKU',
      modalSubtitle: '9:16 Dariiɗo · 28s · Tilawa Shaykh Al-Husari',
      modalDesc:
        'Yiy ɗoo e nder app oo walla natto binndol yeeynugol ngam lollirde e sehilaaɓe maa.',
      closeAria: 'Uddu Wideyoo',
      playAria: 'Tar Wideyoo Gonal HAFALANKU',
      preparingLabel: 'Ina hebla wideyoo...',
      playDurationLabel: 'Tar Wideyoo · 0:28',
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
      shareTitle: 'Wideyoo Gonal HAFALANKU',
      shareText: 'HAFALANKU — Gollodiiɗo Maa e Durnagol Al-Qur’aana',
      pauseAria: 'Dartin wideyoo',
      resumeAria: 'Tar wideyoo',
      muteAria: 'Muumɗin hito',
      unmuteAria: 'Uddit hito',
    },
    caption: {
      intro:
        'Durnagol Al-Qur’aana ɓurii newaade, yuɓɓude kadi ina huutoro 100% alaa njoɓdi e offline e HAFALANKU.',
      bullets: [
        '• Mushaf Madiina Diidi 15 (QCF V2, kelle 604), Slide Bar 1–604 e innde suura & Mbayka Jamma',
        '• Ƴeewndo Durnagol (Fuɗɗoode & Suuɗde Fof) + Aayaaji Nannduɗi Mutasyabihat (Al-Jadwal Adz-Dzahabi)',
        '• Ñoƴƴu Helmere: Aaya Timmuɗo Mushaf Madiina, Maanaa Helmere e Ɗemɗe 10 & Tafsir Defte 4',
        '• Njiylawu Aaya, Diwgol Jaawngol, Kabaaru Suura, Ojoo Tilawa Ruttitoowo & Limoore Tikrar',
        '• Doggol Juz 30, Natal Yahrugol, Duwaawuuji, Ɗemɗe 10 — 100% Alaa Njoɓdi & Offline',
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
        kicker: '01 · มุศหัฟมะดีนะฮ์ (QCF V2) & แถบเลื่อน 1–604',
        title: 'มุมมอง 1/2 หน้า, Liquid Glass & โหมดกลางคืน',
        subtitle:
          'หัวซูเราะฮ์ลายศิลป์ แถบเลื่อน 1–604 แสดงชื่อซูเราะฮ์ทันที พร้อมโหมดกลางคืนถนอมสายตา',
        footer: '604 หน้า · มาตรฐาน QCF V2 · ออฟไลน์ได้',
      },
      {
        kicker: '02 · โหมดทดสอบความจำ',
        title: 'ทดสอบการท่องจำบนหน้ามุศหัฟโดยตรง',
        subtitle:
          'ซ่อนอายะฮ์หรือแสดงเฉพาะต้นอายะฮ์ แล้วแตะเพื่อแอบดูคำอ่านได้ทันที',
        footer: 'ปกติ · แสดงต้นอายะฮ์ · ซ่อนทั้งหมด',
      },
      {
        kicker: '03 · ไฮไลต์อายะฮ์คล้าย (มุตะชาบิฮาต)',
        title: 'เห็นอายะฮ์คล้ายชัดเจนด้วยแสงสีม่วงอ่อน',
        subtitle:
          'แตะอายะฮ์ที่ไฮไลต์เพื่อเทียบจุดต่างและกระโดดไปยังหน้าคู่ขนานทันที',
        footer: 'อัลญัดวัล อัซซะฮะบี · บนหน้ามุศหัฟโดยตรง',
      },
      {
        kicker: '04 · กดค้างที่คำ & ตัฟซีร 4 ตำรา',
        title: 'ความหมายรายคำ อายะฮ์เต็ม & 4 ตำราตัฟซีร',
        subtitle:
          'กดค้างคำใดก็ได้เพื่อดูอายะฮ์เต็มฟอนต์มาดีนะฮ์ ความหมาย 10 ภาษา และ 4 ตำราคลาสสิก',
        footer: 'อัลมุคตะศ็อร · อัฏเฏาะบะรี · อัลวาหิดี · อิบนุอาชูร',
      },
      {
        kicker: '05 · ค้นหาอายะฮ์ & ข้อมูลซูเราะฮ์',
        title: 'ค้นหาคำอาหรับ/ความหมาย & ข้ามหน้าไว',
        subtitle:
          'ค้นหาจากแว่นขยายด้านล่าง กระโดดตามซูเราะฮ์/ญุซอ์ และอ่านประวัติชื่อซูเราะฮ์',
        footer: 'ค้นหาไว · ข้ามซูเราะฮ์/ญุซอ์ · ข้อมูลซูเราะฮ์',
      },
      {
        kicker: '06 · เสียงอ่านช่วงอายะฮ์ & ตัวนับ Tikrar',
        title: 'เสียงอ่านวนซ้ำ & ปุ่มนับรอบลอยตัว',
        subtitle:
          'เลือกนักอ่านระดับโลก ตั้งซ้ำ 1–10× / ∞ พร้อมปุ่มนับรอบทบทวนบนหน้าจอ',
        footer: 'นักอ่านชื่อดัง · ดาวน์โหลดฟังออฟไลน์',
      },
      {
        kicker: '07 · ความคืบหน้า 30 ญุซอ์, ดุอาอ์ & 10 ภาษา',
        title: 'ติดตามความคืบหน้า ความคล่อง & ดุอาอ์',
        subtitle:
          'เช็กลิสต์รายหน้าและอายะฮ์ครบทั้ง 30 ญุซอ์ ดุอาอ์ และแจ้งเตือนรายวัน — ฟรี 100% ตลอดไป',
        footer: 'ครบ 30 ญุซอ์ฟรี · 10 ภาษา · ซิงก์คลาวด์',
      },
    ],
    closingPointsLine1: 'มุศหัฟ QCF V2 · แถบเลื่อน 1–604 · มุตะชาบิฮาต · ทดสอบความจำ',
    closingPointsLine2: 'ความหมายรายคำ · 4 ตัฟซีร · ค้นหาอายะฮ์ · 10 ภาษาออฟไลน์',
    closingCta: 'เริ่มท่องจำของคุณวันนี้',
    closingBadge: 'ฟรี 100% ตลอดไป · ติดตั้งเป็นแอป (PWA)',
    ui: {
      splashBtn: 'วิดีโอฟีเจอร์แอป',
      sectionKicker: 'วิดีโอฟีเจอร์แอป',
      metaLine: 'แนวตั้ง 9:16 · 28 วินาที · 7 ฟีเจอร์เด่น',
      sectionTitle: 'รับชมและแชร์วิดีโอฟีเจอร์ HAFALANKU',
      sectionDesc:
        'วิดีโออัปเดตล่าสุดแสดงมุศหัฟ QCF V2 แถบเลื่อน 1–604 แสดงชื่อซูเราะฮ์ โหมดกลางคืน ทดสอบความจำ ไฮไลต์มุตะชาบิฮาต กดค้างดูความหมายคำและ 4 ตัฟซีร ค้นหาอายะฮ์ เสียงอ่านวนซ้ำ และความคืบหน้า 30 ญุซอ์—ใช้งานฟรีทั้งหมด พร้อมเสียงอ่านโดยชัยค์อัลหุศอรี',
      socialPlatformsLine:
        'พร้อมแชร์ลง Instagram Reels · TikTok · YouTube Shorts · สถานะ WhatsApp',
      modalTitle: 'วิดีโอฟีเจอร์ HAFALANKU',
      modalSubtitle: '9:16 แนวตั้ง · 28 วินาที · เสียงอ่านชัยค์อัลหุศอรี',
      modalDesc:
        'รับชมได้ทันทีในแอป หรือคัดลอกข้อความแนะนำสั้นๆ เพื่อแชร์ให้เพื่อนและวงท่องจำอัลกุรอาน',
      closeAria: 'ปิดวิดีโอฟีเจอร์',
      playAria: 'เล่นวิดีโอฟีเจอร์ HAFALANKU',
      preparingLabel: 'กำลังเตรียมวิดีโอ...',
      playDurationLabel: 'เล่นวิดีโอ · 0:28',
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
      shareTitle: 'วิดีโอฟีเจอร์ HAFALANKU',
      shareText: 'HAFALANKU — เพื่อนคู่ใจในการท่องจำอัลกุรอาน',
      pauseAria: 'หยุดวิดีโอชั่วคราว',
      resumeAria: 'เล่นวิดีโอ',
      muteAria: 'ปิดเสียง',
      unmuteAria: 'เปิดเสียง',
    },
    caption: {
      intro:
        'ท่องจำอัลกุรอานได้อย่างสงบ เป็นระบบ ฟรี 100% และใช้งานออฟไลน์ได้ด้วย HAFALANKU',
      bullets: [
        '• มุศหัฟมะดีนะฮ์ 15 บรรทัด (QCF V2, 604 หน้า) 1/2 หน้า แถบเลื่อน 1–604 แสดงชื่อซูเราะฮ์ & โหมดกลางคืน',
        '• โหมดทดสอบความจำ (ต้นอายะฮ์ & ซ่อนทั้งหมด) + ไฮไลต์อายะฮ์คล้ายมุตะชาบิฮาต',
        '• กดค้างคำใดก็ได้: อายะฮ์เต็มฟอนต์มาดีนะฮ์ ความหมายรายคำ 10 ภาษา & ตัฟซีรคลาสสิก 4 ตำรา',
        '• ค้นหาอายะฮ์และคำทันที ข้ามหน้าไว ข้อมูลซูเราะฮ์ เสียงอ่านวนซ้ำ & ตัวนับ Tikrar',
        '• เช็กลิสต์ 30 ญุซอ์ แดชบอร์ดความคืบหน้า ดุอาอ์ 10 ภาษา — ฟรี 100% & ใช้งานออฟไลน์ครบชุด',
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
        kicker: '01 · Madinah Mushaf (QCF V2) & 1–604 Slider',
        title: '1/2-Pahina, Liquid Glass & Night Mode',
        subtitle:
          'Kaligrapiya ng Surah, 1–604 slider na may live na pangalan ng Surah at Night Mode.',
        footer: '604 Pahina · Pamantayang QCF V2 · Pwede Offline',
      },
      {
        kicker: '02 · Mode ng Pagsusulit sa Memorya',
        title: 'Subukan ang Saulo sa Mismong Mushaf',
        subtitle:
          'Itago ang mga talata o ipakita ang simula lamang, at i-tap upang sumilip.',
        footer: 'Normal · Simula ng Talata · Buong Pagtago',
      },
      {
        kicker: '03 · Highlight ng Mutashabihat',
        title: 'Tukuyin ang Magkakatulad na Talata',
        subtitle:
          'Lilang liwanag sa magkakatulad na talata—i-tap upang ikumpara at lumipat ng pahina.',
        footer: 'Al-Jadwal Adh-Dhahabi · Direkta sa Mushaf',
      },
      {
        kicker: '04 · Pindutin nang Matagal ang Salita & 4 Tafsir',
        title: 'Kahulugan Bawat Salita, Buong Talata & 4 Tafsir',
        subtitle:
          'Pindutin nang matagal ang salita para sa eksaktong Madinah verse, 10 wika at 4 klasikong Tafsir.',
        footer: 'Al-Mukhtasar · At-Tabari · Al-Wahidi · Ibn Ashur',
      },
      {
        kicker: '05 · Mabilisang Paghahanap & Info ng Surah',
        title: 'Maghanap ng Talata & Quick Jump',
        subtitle:
          'Maghanap ng Arabo o kahulugan sa ibabang bar, lumipat ayon sa Surah/Juz at basahin ang info ng Surah.',
        footer: 'Mabilisang Hanap · Quick Jump · Info ng Surah',
      },
      {
        kicker: '06 · Murottal Audio & Tikrar Counter',
        title: 'Saklaw ng Talata & Lumulutang na Counter',
        subtitle:
          'Piliin ang Qari, ulitin nang 1–10× / ∞ at itala ang tikrar gamit ang floating counter.',
        footer: 'Mga Kilalang Qari · Maaring I-save Offline',
      },
      {
        kicker: '07 · Progreso sa 30 Juz, Checklist & 10 Wika',
        title: 'Subaybayan ang Saulo, Kahusayan & Dua',
        subtitle:
          'Kumpletong 30-Juz checklist bawat pahina at talata, Dua at paalala — 100% libre magpakailanman.',
        footer: '30 Juz Libre Lahat · 10 Wika · Cloud Sync',
      },
    ],
    closingPointsLine1: 'QCF V2 Mushaf · 1–604 Slider · Mutashabihat · Test Mode',
    closingPointsLine2: 'Kahulugan ng Salita · 4 Tafsir · Paghahanap · 10 Wika Offline',
    closingCta: 'Simulan ang Pagsasaulo Ngayon',
    closingBadge: '100% Libre Magpakailanman · I-install bilang App (PWA)',
    ui: {
      splashBtn: 'Video ng mga Tampok ng App',
      sectionKicker: 'Video ng mga Tampok ng App',
      metaLine: '9:16 Patayo · 28 Segundo · 7 Tampok ng App',
      sectionTitle: 'Panoorin & Ibahagi ang Video ng HAFALANKU',
      sectionDesc:
        'Pinakabagong preview ng Madinah QCF V2 Mushaf, 1–604 slider na may live Surah badge, Night Mode, Memory Test, Mutashabihat, Long-Press Word Meaning at 4 Tafsir, Paghahanap ng Talata, Paulit na Audio, at Progreso sa 30 Juz—lahat 100% libre, kasama si Shaykh Al-Husary.',
      socialPlatformsLine:
        'Handa para sa Instagram Reels · TikTok · YouTube Shorts · WhatsApp Status',
      modalTitle: 'Video ng mga Tampok — HAFALANKU',
      modalSubtitle: '9:16 Patayo · 28s · Pagbasa ni Shaykh Al-Husary',
      modalDesc:
        'Panoorin mismo sa loob ng app o kopyahin ang maikling buod upang maibahagi sa mga kaibigan.',
      closeAria: 'Isara ang Video',
      playAria: 'I-play ang Video ng HAFALANKU',
      preparingLabel: 'Inihahanda ang Video...',
      playDurationLabel: 'I-play ang Video · 0:28',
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
      shareTitle: 'Video ng mga Tampok ng HAFALANKU',
      shareText: 'HAFALANKU — Ang Iyong Kasama sa Pagsasaulo ng Qur’an',
      pauseAria: 'I-pause ang video',
      resumeAria: 'I-play ang video',
      muteAria: 'I-mute ang tunog',
      unmuteAria: 'I-on ang tunog',
    },
    caption: {
      intro:
        'Mas payapa, organisado, 100% libre, at pwedeng gamitin offline ang pagsasaulo ng Qur’an kasama ang HAFALANKU.',
      bullets: [
        '• 15-Linyang Madinah Mushaf (QCF V2, 604 pahina), 1/2-pahina, 1–604 live Surah slider & Night Mode',
        '• Memory Test Mode (Simula & Buong Pagtago) + Mutashabihat highlight (Al-Jadwal Adh-Dhahabi)',
        '• Pindutin nang Matagal ang Salita: Buong Talata sa Madinah font, Kahulugan sa 10 Wika & 4 Klasikong Tafsir',
        '• Mabilisang Paghahanap ng Talata, Quick Jump, Info ng Surah, Murottal Audio & Tikrar Counter',
        '• 30-Juz Checklist, Dashboard, Mga Dua, 10 Wika — 100% Libre & Offline',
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
        kicker: '01 · マディーナ版ムスハフ（QCF V2）＆1–604スライダー',
        title: '1/2頁見開き・Liquid Glass＆ナイトモード',
        subtitle:
          '伝統的な章装飾、章名をリアルタイム表示する1–604スライダーと目に優しいナイトモード。',
        footer: '全604ページ · 公式QCF V2 · オフライン対応',
      },
      {
        kicker: '02 · 暗記テストモード',
        title: 'ムスハフ上でそのまま暗記チェック',
        subtitle:
          '節を完全に隠したり冒頭だけ表示したりでき、タップですぐに確認できます。',
        footer: '通常表示 · 冒頭表示 · 完全非表示モード',
      },
      {
        kicker: '03 · 類似節（ムタシャービハート）表示',
        title: '淡い紫光で類似節をひと目で識別',
        subtitle:
          'ハイライトされた節をタップして細部の違いを比較し、対応ページへ即ジャンプ。',
        footer: 'アル＝ジャドワル・アッザハビー準拠',
      },
      {
        kicker: '04 · 単語長押し＆4大古典タフスィール',
        title: '語別意味・マディーナ書体全文＆4大タフスィール',
        subtitle:
          '任意の単語を長押しすると同一書体の節全文、10言語の語義、4大タフスィールを表示。',
        footer: 'ムフタサル · タバリー · ワーヒディー · イブン・アーシュール',
      },
      {
        kicker: '05 · 高速節検索＆章情報',
        title: '単語・訳文検索＆クイックジャンプ',
        subtitle:
          '下部バーの虫眼鏡から即検索。章・ジュズウ移動や章ヘッダーの由来情報にも対応。',
        footer: '高速検索 · クイックジャンプ · 章情報',
      },
      {
        kicker: '06 · 範囲朗誦＆ティクラール計数',
        title: '範囲リピート再生＆フローティング計数',
        subtitle:
          '名朗誦者の範囲再生（1〜10回／∞）と画面端の反復カウンターで定着をサポート。',
        footer: '名朗誦者収録 · オフライン音声保存対応',
      },
      {
        kicker: '07 · 30ジュズウ進捗・ドゥアー＆10言語',
        title: '暗記・定着度・ドゥアーを一元管理',
        subtitle:
          '全30ジュズウの頁・節別チェック、ドゥアーと毎日通知 — 永久100%無料ですべて開放。',
        footer: '全30ジュズウ無料 · 10言語 · クラウド同期',
      },
    ],
    closingPointsLine1: 'QCF V2ムスハフ · 1–604スライダー · 類似節 · 暗記テスト',
    closingPointsLine2: '語別意味 · 4大タフスィール · 高速検索 · 10言語オフライン',
    closingCta: '今日から暗記を始めよう',
    closingBadge: '永久100%無料 · アプリとして追加（PWA）',
    ui: {
      splashBtn: 'アプリ機能紹介動画',
      sectionKicker: 'アプリ機能紹介動画',
      metaLine: '縦型 9:16 · 28秒 · 7つの機能プレビュー',
      sectionTitle: 'HAFALANKU 最新機能動画を視聴＆シェア',
      sectionDesc:
        'マディーナ版QCF V2ムスハフ、章名リアルタイム表示の1–604スライダー、ナイトモード、暗記テスト、類似節ハイライト、単語長押し意味＆4大タフスィール、高速検索、範囲朗誦、30ジュズウ管理をすべて無料で、アル＝フサリー師の朗誦と共にご紹介します。',
      socialPlatformsLine:
        'Instagram Reels · TikTok · YouTube Shorts · WhatsApp ステータスに最適',
      modalTitle: 'HAFALANKU 機能紹介動画',
      modalSubtitle: '9:16 縦型 · 28秒 · アル＝フサリー師朗誦',
      modalDesc:
        'アプリ内でそのまま再生したり、紹介文をコピーしてご友人や学習会にすぐ共有できます。',
      closeAria: '紹介動画を閉じる',
      playAria: 'HAFALANKU 紹介動画を再生',
      preparingLabel: '動画を準備中...',
      playDurationLabel: '動画を再生 · 0:28',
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
      shareTitle: 'HAFALANKU 機能紹介動画',
      shareText: 'HAFALANKU — 毎日のクルアーン暗記パートナー',
      pauseAria: '一時停止',
      resumeAria: '再生',
      muteAria: 'ミュート',
      unmuteAria: 'ミュート解除',
    },
    caption: {
      intro:
        'HAFALANKUなら、オフライン環境でも完全無料で落ち着いて計画的にクルアーン暗記を続けられます。',
      bullets: [
        '• マディーナ版15行ムスハフ（QCF V2・全604頁）、1/2頁見開き、章名表示1–604スライダー＆ナイトモード',
        '• 暗記テストモード（冒頭表示・完全非表示）＋ 類似節（ムタシャービハート）紫光ハイライト',
        '• 単語長押し：同一マディーナ書体の節全文、10言語の語別意味＆4大古典タフスィール',
        '• 高速節・単語検索、クイックジャンプ、章情報、範囲リピート朗誦＆ティクラール計数',
        '• 30ジュズウ進捗・チェックリスト、ドゥアー集、10言語対応 — 全機能100%無料＆オフライン',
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
        kicker: '01 · 麦地那标准经本（QCF V2）与 1–604 滑块',
        title: '单/双页排版、Liquid Glass 与夜间模式',
        subtitle:
          '传统书法章头、实时显示章名的 1–604 精准滑块以及护眼夜间模式。',
        footer: '共 604 页 · 官方 QCF V2 标准 · 支持离线',
      },
      {
        kicker: '02 · 背诵自测模式',
        title: '直接在经本页面上测试背诵',
        subtitle: '全部隐藏或仅显经文开头，轻点模糊经文即可即时核对。',
        footer: '正常模式 · 仅显开头 · 全部隐藏模式',
      },
      {
        kicker: '03 · 相似经文高亮（穆塔沙比哈特）',
        title: '柔和紫光一眼识别易混经文',
        subtitle: '点击高亮经文即可对比细微字词差异，并一键跳转至对应页面。',
        footer: '参考黄金对照表 · 直接呈现在经本上',
      },
      {
        kicker: '04 · 长按查词与四大经典注释',
        title: '逐词释义、麦地那字体全文与四大经注',
        subtitle: '长按任意单词查看原版字体完整经文、10 国语言词义与四大经典经注。',
        footer: '穆赫塔萨尔 · 泰伯里 · 瓦希迪 · 伊本·阿舒尔',
      },
      {
        kicker: '05 · 经文速查与章节信息',
        title: '快捷搜经、快速跳转与降示背景',
        subtitle: '点击底部放大镜搜索阿语或译文，按章/卷速跳，点击章头查看章节详情。',
        footer: '即时搜索 · 快速跳转 · 麦加/麦地那信息',
      },
      {
        kicker: '06 · 区间诵读与悬浮 Tikrar 计数',
        title: '自选区间循环跟读与悬浮计数器',
        subtitle: '任选名家与经文范围设置 1–10× / ∞ 循环，并随时记录每日温习遍数。',
        footer: '多位世界名家 · 支持离线下载音频',
      },
      {
        kicker: '07 · 30 卷进度、清单与 10 国语言',
        title: '全面记录背诵、熟练度与祈祷词',
        subtitle: '全 30 卷逐页逐节清单、祈祷词与每日提醒——永久 100% 免费使用。',
        footer: '30 卷全免费 · 10 国语言 · 云端同步',
      },
    ],
    closingPointsLine1: 'QCF V2 经本 · 1–604 滑块 · 相似经文 · 背诵自测',
    closingPointsLine2: '长按查词 · 四大经注 · 快捷搜经 · 10 语言全离线',
    closingCta: '今天就开启您的背诵之旅',
    closingBadge: '永久 100% 免费 · 安装为应用（PWA）',
    ui: {
      splashBtn: '应用功能视频',
      sectionKicker: '应用功能视频',
      metaLine: '竖屏 9:16 · 28 秒 · 7 大实景演示',
      sectionTitle: '观看并分享 HAFALANKU 最新功能视频',
      sectionDesc:
        '最新实景演示：麦地那 QCF V2 经本、实时章名 1–604 滑块、夜间模式、背诵自测、相似经文高亮、长按查词与四大经注、快捷搜经、区间诵读与 30 卷进度追踪——全部 100% 免费，配以谢赫·胡萨里诵读《石谷章》第 9 节。',
      socialPlatformsLine:
        '适用于 Instagram Reels · TikTok · YouTube Shorts · WhatsApp 动态',
      modalTitle: 'HAFALANKU 应用功能视频',
      modalSubtitle: '9:16 竖屏 · 28 秒 · 谢赫·胡萨里诵读',
      modalDesc:
        '可在应用内直接播放，或复制精简介绍文案，轻松分享给亲友与背诵学习小组。',
      closeAria: '关闭功能视频',
      playAria: '播放 HAFALANKU 功能视频',
      preparingLabel: '正在准备视频...',
      playDurationLabel: '播放视频 · 0:28',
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
      shareTitle: 'HAFALANKU 应用功能视频',
      shareText: 'HAFALANKU — 您的每日《古兰经》背诵伴侣',
      pauseAria: '暂停视频',
      resumeAria: '播放视频',
      muteAria: '静音',
      unmuteAria: '取消静音',
    },
    caption: {
      intro:
        '使用 HAFALANKU，让您更静心、更有条理、100% 免费并可随时离线背诵《古兰经》。',
      bullets: [
        '• 麦地那 15 行标准经本（QCF V2，604 页）、单/双页排版、实时章名 1–604 滑块与夜间模式',
        '• 背诵自测模式（仅显开头与全部隐藏）+ 相似经文紫光高亮（穆塔沙比哈特）',
        '• 长按任意单词：原版麦地那字体完整经文、10 国语言逐词释义与四大经典注释',
        '• 快捷搜经、按章/卷快速跳转、章节降示信息、区间循环诵读与悬浮 Tikrar 计数器',
        '• 30 卷背诵与熟练清单、进度看板、精选祈祷词、10 国语言 — 永久免费且全离线',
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
