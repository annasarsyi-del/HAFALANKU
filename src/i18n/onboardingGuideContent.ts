import type { AppLanguageCode } from './types';

export interface OnboardingGuideContent {
  dialogAria: string;
  headerTitle: string;
  freeForeverBadge: string;
  mandatoryProgress: (completed: number, total: number) => string;
  scrolledDoneShort: string;
  scrolledRequiredShort: string;
  navAria: string;
  chips: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    step6: string;
  };
  freeBannerLead: string;
  freeBannerBody: string;
  statusReady: string;
  statusNotReady: string;
  step1: {
    badge: string;
    title: string;
    desc: string;
    browserTabsAria: string;
    confirmedBtn: string;
    confirmBtn: string;
  };
  step2: {
    badge: string;
    title: string;
    desc: string;
    nextBtn: string;
  };
  step3: {
    badge: string;
    title: string;
    desc: string;
    readyBadge: (downloaded: number, total: number) => string;
    notReadyBadge: (downloaded: number, total: number) => string;
    completeBanner: string;
    nextBtn: string;
  };
  step4: {
    badge: string;
    title: string;
    descPrefix: string;
    descStrong: string;
    descSuffix: string;
    readyBadge: (count: number) => string;
    notReadyBadge: (maxSurahs: number) => string;
    completeBanner: (count: number) => string;
    nextBtn: string;
    partialAlertLead: string;
    partialAlertBody: (maxSurahs: number) => string;
    emptyAlertLead: string;
    emptyAlertBody: string;
    selectLabel: string;
    optionSuffix: (saved: number, isComplete: boolean) => string;
    downloadingLabel: (kitabTitle: string, surahName: string) => string;
    kitabCompleteBtn: (kitabTitle: string) => string;
    resumeBtn: (kitabTitle: string, saved: number) => string;
    downloadBtn: (kitabTitle: string) => string;
  };
  step5: {
    badge: string;
    title: string;
    desc: string;
    doneBadge: (surahCount: number) => string;
    skippedBadge: string;
    optionalBadge: string;
    skipBtn: string;
  };
  step6: {
    badge: string;
    title: string;
    descPrefix: string;
    descStrong: string;
    descSuffix: string;
  };
  checklist: {
    title: string;
    allReady: string;
    pending: string;
    req1Label: string;
    req1Pending: string;
    req2Label: string;
    req2Done: (account: string) => string;
    req2DefaultAccount: string;
    req2Pending: string;
    req3Label: string;
    req3Done: string;
    req3Pending: (downloaded: number, total: number) => string;
    req4Label: string;
    req4Done: (count: number) => string;
    req4Pending: (maxSurahs: number) => string;
    req6Label: string;
    req6Pending: string;
    goToStepBtn: (stepNum: number) => string;
    startLockedHint: string;
    startReadyBtn: string;
    startDisabledBtn: string;
  };
}

const CONTENT_BY_LANG: Record<AppLanguageCode, OnboardingGuideContent> = {
  id: {
    dialogAria: 'Panduan Persiapan Awal Aplikasi Hafalanku (6 Langkah)',
    headerTitle: 'Panduan Persiapan Aplikasi · 6 Langkah',
    freeForeverBadge: '100% Gratis Selamanya · Semua Fitur Terbuka',
    mandatoryProgress: (c, total) => `Syarat Wajib Terpenuhi: ${c} / ${total} Langkah`,
    scrolledDoneShort: 'Sudah Scroll Sampai Bawah',
    scrolledRequiredShort: 'Wajib Scroll Sampai Bawah',
    navAria: 'Daftar 6 Langkah Panduan Persiapan',
    chips: {
      step1: '1. Layar Utama',
      step2: '2. Akun Gmail',
      step3: '3. Mushaf Offline',
      step4: '4. 1 Tafsir Lengkap',
      step5: '5. Audio Murottal',
      step6: '6. Panduan & Mulai',
    },
    freeBannerLead: '100% Gratis Sejak Hari Pertama:',
    freeBannerBody:
      'Seluruh fitur Hafalanku (Sembunyikan Ayat, Ayat Mutasyabihat, Ceklist 30 Juz, Pengingat Harian, dan semua Qari Dunia) terbuka penuh secara gratis tanpa biaya, kode aktivasi, atau batas waktu percobaan.',
    statusReady: 'Sudah Selesai / Siap',
    statusNotReady: 'Belum Memenuhi Syarat',
    step1: {
      badge: 'Langkah 1 · Wajib',
      title: 'Tambahkan Aplikasi ke Layar Utama (Home Screen)',
      desc: 'Pilih browser perangkat Anda (Safari, Google Chrome, atau Mozilla Firefox) dan pasang aplikasi ke layar utama agar tampil penuh layar seperti aplikasi native.',
      browserTabsAria: 'Pilih Browser Perangkat',
      confirmedBtn: 'Terkonfirmasi: Sudah Ditambahkan ke Layar Utama (Lanjut Langkah 2)',
      confirmBtn: 'Konfirmasi: Saya Sudah Menambahkan ke Layar Utama',
    },
    step2: {
      badge: 'Langkah 2 · Wajib',
      title: 'Masuk Akun Gmail Terlebih Dahulu',
      desc: 'Hubungkan akun Google/Gmail Anda agar seluruh progres hafalan 30 Juz, catatan mutasyabihat, dan markah halaman tersimpan aman di Cloud serta tersinkronisasi otomatis.',
      nextBtn: 'Lanjut ke Langkah 3',
    },
    step3: {
      badge: 'Langkah 3 · Wajib',
      title: 'Unduh Tampilan Mushaf Madinah Offline (604 Halaman)',
      desc: 'Simpan seluruh 604 halaman font & tata letak Mushaf Madinah QCF V2 ke penyimpanan perangkat agar mushaf terbuka instan tanpa koneksi internet.',
      readyBadge: (d, total) => `Sudah Selesai / Siap (${d}/${total})`,
      notReadyBadge: (d, total) => `Belum Memenuhi Syarat (${d}/${total})`,
      completeBanner: 'Seluruh 604 Halaman Mushaf Madinah Siap Offline',
      nextBtn: 'Lanjut Langkah 4',
    },
    step4: {
      badge: 'Langkah 4 · Wajib (Minimal 1 Kitab Lengkap 114 Surat)',
      title: 'Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat Penuh)',
      descPrefix: 'Pilih salah satu kitab tafsir/terjemahan di bawah ini dan unduh lengkap seluruh ',
      descStrong: '114 surat',
      descSuffix: ' (tidak cukup hanya mengunduh 1 surat atau 1 juz).',
      readyBadge: (count) => `Sudah Selesai / Siap (${count} Kitab Lengkap)`,
      notReadyBadge: (max) => `Belum Memenuhi Syarat (${max}/114 Surat)`,
      completeBanner: (count) =>
        `Syarat Terpenuhi: ${count} Kitab Tafsir Lengkap (114/114 Surat) Sudah Tersimpan Offline.`,
      nextBtn: 'Lanjut Langkah 5',
      partialAlertLead: 'Belum Memenuhi Syarat:',
      partialAlertBody: (max) =>
        `Anda baru mengunduh maksimal ${max} / 114 surat pada satu kitab. Syarat Langkah 4 mewajibkan minimal 1 kitab tafsir lengkap 114 surat (tidak cukup hanya 1 surat atau 1 juz).`,
      emptyAlertLead: 'Belum Memenuhi Syarat:',
      emptyAlertBody:
        'Belum ada kitab tafsir lengkap yang diunduh. Pilih kitab tafsir di bawah lalu tekan tombol Unduh 1 Kitab Lengkap (114 Surat).',
      selectLabel: 'Pilih Kitab Tafsir untuk Diunduh Lengkap (114 Surat):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 Surat)${isComplete ? ' ✓ LENGKAP' : ''}`,
      downloadingLabel: (kitab, surah) => `Mengunduh ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `Kitab ${kitab} Sudah Lengkap (114/114 Surat)`,
      resumeBtn: (kitab, saved) => `Lanjutkan Unduh Lengkap ${kitab} (${saved}/114 Surat)`,
      downloadBtn: (kitab) => `Unduh 1 Kitab Lengkap: ${kitab} (114 Surat)`,
    },
    step5: {
      badge: 'Langkah 5 · Tidak Wajib / Bisa Dilewati',
      title: 'Unduh Audio Murottal Offline (Opsional · Semua Qari Gratis)',
      desc: 'Pilih dan unduh audio tilawah dari seluruh Qari pilihan secara gratis untuk pemutaran murottal offline tanpa kuota internet, atau lewati langkah ini jika ingin mengunduhnya nanti.',
      doneBadge: (count) => `Sudah Selesai (${count} Surat)`,
      skippedBadge: 'Dilewati (Siap Lanjut)',
      optionalBadge: 'Opsional / Bisa Dilewati',
      skipBtn: 'Lewati Unduh Audio · Lanjut ke Langkah 6 (Panduan Lengkap)',
    },
    step6: {
      badge: 'Langkah 6 · Wajib Scroll Sampai Bawah',
      title: 'Panduan Lengkap 10 Fitur Gratis & Tombol Mulai Aplikasi',
      descPrefix:
        'Pelajari ringkasan 10 fitur utama dan video panduan di bawah ini. Gulir (scroll) terus hingga bagian paling bawah halaman untuk mengaktifkan tombol ',
      descStrong: 'Mulai Aplikasi',
      descSuffix: '.',
    },
    checklist: {
      title: 'Status Syarat Wajib Sebelum Mulai Aplikasi',
      allReady: 'Semua Syarat Terpenuhi · Siap Mulai',
      pending: 'Masih Ada Syarat Wajib Belum Terpenuhi',
      req1Label: 'Langkah 1 (Wajib): Tambahkan Aplikasi ke Layar Utama',
      req1Pending: 'Belum Dikonfirmasi',
      req2Label: 'Langkah 2 (Wajib): Masuk Akun Gmail Terlebih Dahulu',
      req2Done: (acc) => `Masuk sebagai ${acc}`,
      req2DefaultAccount: 'Akun Google',
      req2Pending: 'Belum Masuk Akun Gmail',
      req3Label: 'Langkah 3 (Wajib): Unduh Tampilan Mushaf Offline (604 Halaman)',
      req3Done: 'Sudah Selesai (604/604 Halaman)',
      req3Pending: (d, total) => `Baru ${d}/${total} Halaman`,
      req4Label: 'Langkah 4 (Wajib): Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat)',
      req4Done: (count) => `Sudah Selesai (${count} Kitab Lengkap 114 Surat)`,
      req4Pending: (max) => `Belum Ada Kitab 114 Surat (${max}/114 Surat)`,
      req6Label: 'Langkah 6 (Wajib): Scroll Panduan Lengkap Sampai Paling Bawah',
      req6Pending: 'Belum Scroll Sampai Paling Bawah',
      goToStepBtn: (n) => `Ke Langkah ${n}`,
      startLockedHint:
        'Tombol Mulai Aplikasi akan aktif secara otomatis setelah seluruh langkah WAJIB (Langkah 1, Langkah 2, Langkah 3, dan Langkah 4 minimal 1 tafsir lengkap 114 surat) terpenuhi dan Anda telah menggulir hingga bagian paling bawah halaman ini.',
      startReadyBtn: 'Mulai Aplikasi Hafalanku Sekarang',
      startDisabledBtn: 'Mulai Aplikasi (Lengkapi Syarat Wajib Terlebih Dahulu)',
    },
  },

  en: {
    dialogAria: 'Hafalanku Initial Setup Guide (6 Steps)',
    headerTitle: 'App Setup Guide · 6 Steps',
    freeForeverBadge: '100% Free Forever · All Features Unlocked',
    mandatoryProgress: (c, total) => `Required Steps Completed: ${c} / ${total}`,
    scrolledDoneShort: 'Scrolled to Bottom',
    scrolledRequiredShort: 'Scroll to Bottom Required',
    navAria: '6-Step Setup Guide Navigation',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Gmail Account',
      step3: '3. Offline Mushaf',
      step4: '4. 1 Full Tafsir',
      step5: '5. Murottal Audio',
      step6: '6. Guide & Start',
    },
    freeBannerLead: '100% Free from Day One:',
    freeBannerBody:
      'All Hafalanku features (Memorization Test Hide, Mutasyabihat Verses, 30-Juz Checklist, Daily Reminders, and all World Qaris) are completely unlocked for free with no fees, activation codes, or trial limits.',
    statusReady: 'Completed / Ready',
    statusNotReady: 'Not Completed Yet',
    step1: {
      badge: 'Step 1 · Required',
      title: 'Add App to Your Home Screen',
      desc: 'Select your device browser (Safari, Google Chrome, or Mozilla Firefox) and add the app to your home screen for a full-screen native app experience.',
      browserTabsAria: 'Select Device Browser',
      confirmedBtn: 'Confirmed: Added to Home Screen (Continue to Step 2)',
      confirmBtn: 'Confirm: I Have Added the App to My Home Screen',
    },
    step2: {
      badge: 'Step 2 · Required',
      title: 'Sign In with Your Gmail Account First',
      desc: 'Connect your Google/Gmail account so your 30-Juz memorization progress, mutasyabihat notes, and page bookmarks stay safely backed up and synced in the cloud.',
      nextBtn: 'Continue to Step 3',
    },
    step3: {
      badge: 'Step 3 · Required',
      title: 'Download Offline Madinah Mushaf (604 Pages)',
      desc: 'Save all 604 pages of the authentic QCF V2 Madinah Mushaf fonts and layouts to your device so pages open instantly without internet.',
      readyBadge: (d, total) => `Completed / Ready (${d}/${total})`,
      notReadyBadge: (d, total) => `Not Completed (${d}/${total})`,
      completeBanner: 'All 604 Madinah Mushaf Pages Ready Offline',
      nextBtn: 'Next Step 4',
    },
    step4: {
      badge: 'Step 4 · Required (At Least 1 Full 114-Surah Book)',
      title: 'Download at Least 1 Complete Tafsir Book (All 114 Surahs)',
      descPrefix: 'Choose one tafsir/translation book below and download all ',
      descStrong: '114 surahs',
      descSuffix: ' completely (downloading only 1 surah or 1 juz is not sufficient).',
      readyBadge: (count) => `Completed / Ready (${count} Complete Book${count > 1 ? 's' : ''})`,
      notReadyBadge: (max) => `Not Completed (${max}/114 Surahs)`,
      completeBanner: (count) =>
        `Requirement Met: ${count} Complete Tafsir Book${count > 1 ? 's' : ''} (114/114 Surahs) Saved Offline.`,
      nextBtn: 'Next Step 5',
      partialAlertLead: 'Not Completed Yet:',
      partialAlertBody: (max) =>
        `You have downloaded up to ${max} / 114 surahs in one book. Step 4 requires at least 1 complete 114-surah tafsir book (not just 1 surah or 1 juz).`,
      emptyAlertLead: 'Not Completed Yet:',
      emptyAlertBody:
        'No complete tafsir book has been downloaded yet. Select a tafsir book below and tap Download 1 Complete Book (114 Surahs).',
      selectLabel: 'Choose a Tafsir Book to Download Completely (114 Surahs):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 Surahs)${isComplete ? ' ✓ COMPLETE' : ''}`,
      downloadingLabel: (kitab, surah) => `Downloading ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Is Complete (114/114 Surahs)`,
      resumeBtn: (kitab, saved) => `Resume Full Download: ${kitab} (${saved}/114 Surahs)`,
      downloadBtn: (kitab) => `Download 1 Complete Book: ${kitab} (114 Surahs)`,
    },
    step5: {
      badge: 'Step 5 · Optional / Skippable',
      title: 'Download Offline Murottal Audio (Optional · All Qaris Free)',
      desc: 'Select and download Quran recitation audio from any featured Qari for offline listening without mobile data, or skip this step to download later.',
      doneBadge: (count) => `Completed (${count} Surahs)`,
      skippedBadge: 'Skipped (Ready to Continue)',
      optionalBadge: 'Optional / Skippable',
      skipBtn: 'Skip Audio Download · Continue to Step 6 (Full Guide)',
    },
    step6: {
      badge: 'Step 6 · Scroll to Bottom Required',
      title: 'Complete Guide to 10 Free Features & Start App Button',
      descPrefix:
        'Review the summary of all 10 core features and the guide video below. Scroll all the way to the bottom of the page to unlock the ',
      descStrong: 'Start App',
      descSuffix: ' button.',
    },
    checklist: {
      title: 'Required Checklist Before Starting the App',
      allReady: 'All Requirements Met · Ready to Start',
      pending: 'Some Required Steps Are Still Pending',
      req1Label: 'Step 1 (Required): Add App to Home Screen',
      req1Pending: 'Not Confirmed Yet',
      req2Label: 'Step 2 (Required): Sign In with Gmail Account',
      req2Done: (acc) => `Signed in as ${acc}`,
      req2DefaultAccount: 'Google Account',
      req2Pending: 'Not Signed In Yet',
      req3Label: 'Step 3 (Required): Download Offline Mushaf (604 Pages)',
      req3Done: 'Completed (604/604 Pages)',
      req3Pending: (d, total) => `${d}/${total} Pages Only`,
      req4Label: 'Step 4 (Required): Download at Least 1 Complete Tafsir (114 Surahs)',
      req4Done: (count) => `Completed (${count} Complete 114-Surah Book${count > 1 ? 's' : ''})`,
      req4Pending: (max) => `No 114-Surah Book Yet (${max}/114 Surahs)`,
      req6Label: 'Step 6 (Required): Scroll Full Guide to the Very Bottom',
      req6Pending: 'Not Scrolled to Bottom Yet',
      goToStepBtn: (n) => `Go to Step ${n}`,
      startLockedHint:
        'The Start App button will unlock automatically once all REQUIRED steps (Steps 1, 2, 3, and Step 4 with at least 1 complete 114-surah tafsir) are completed and you have scrolled to the bottom of this page.',
      startReadyBtn: 'Start Hafalanku App Now',
      startDisabledBtn: 'Start App (Complete Required Steps First)',
    },
  },

  ar: {
    dialogAria: 'دليل الإعداد الأولي لتطبيق حافظتي (6 خطوات)',
    headerTitle: 'دليل إعداد التطبيق · 6 خطوات',
    freeForeverBadge: 'مجاني 100% للأبد · جميع الميزات مفتوحة',
    mandatoryProgress: (c, total) => `الشروط الإلزامية المكتملة: ${c} / ${total} خطوات`,
    scrolledDoneShort: 'تم التمرير إلى الأسفل',
    scrolledRequiredShort: 'يجب التمرير إلى الأسفل',
    navAria: 'قائمة خطوات الإعداد الست',
    chips: {
      step1: '1. الشاشة الرئيسية',
      step2: '2. حساب Gmail',
      step3: '3. المصحف دون إنترنت',
      step4: '4. تفسير كامل (114 سورة)',
      step5: '5. صوتيات التلاوة',
      step6: '6. الدليل والبدء',
    },
    freeBannerLead: 'مجاني 100% منذ اليوم الأول:',
    freeBannerBody:
      'جميع ميزات التطبيق (إخفاء الآيات لاختبار الحفظ، المتشابهات، قائمة متابعة 30 جزءاً، التذكير اليومي، وجميع القراء) متاحة مجاناً بالكامل دون رسوم أو رموز تفعيل أو فترة تجريبية.',
    statusReady: 'مكتمل / جاهز',
    statusNotReady: 'غير مكتمل بعد',
    step1: {
      badge: 'الخطوة 1 · إلزامي',
      title: 'أضف التطبيق إلى الشاشة الرئيسية',
      desc: 'اختر متصفح جهازك (Safari أو Google Chrome أو Mozilla Firefox) وثبّت التطبيق على الشاشة الرئيسية لتجربة كاملة الشاشة كتطبيق أصلي.',
      browserTabsAria: 'اختر متصفح الجهاز',
      confirmedBtn: 'تم التأكيد: أُضيف إلى الشاشة الرئيسية (انتقل للخطوة 2)',
      confirmBtn: 'تأكيد: لقد أضفت التطبيق إلى الشاشة الرئيسية',
    },
    step2: {
      badge: 'الخطوة 2 · إلزامي',
      title: 'سجّل الدخول بحساب Gmail أولاً',
      desc: 'اربط حساب Google/Gmail الخاص بك لحفظ تقدم حفظك للـ 30 جزءاً وملاحظات المتشابهات وعلامات الصفحات بأمان ومزامنتها تلقائياً عبر السحابة.',
      nextBtn: 'انتقل إلى الخطوة 3',
    },
    step3: {
      badge: 'الخطوة 3 · إلزامي',
      title: 'تحميل مصحف المدينة للعمل دون إنترنت (604 صفحات)',
      desc: 'احفظ جميع صفحات مصحف المدينة النبوية الـ 604 بخط QCF V2 على جهازك لتفتح الصفحات فوراً دون اتصال بالإنترنت.',
      readyBadge: (d, total) => `مكتمل / جاهز (${d}/${total})`,
      notReadyBadge: (d, total) => `غير مكتمل (${d}/${total})`,
      completeBanner: 'جميع صفحات مصحف المدينة الـ 604 جاهزة دون إنترنت',
      nextBtn: 'انتقل إلى الخطوة 4',
    },
    step4: {
      badge: 'الخطوة 4 · إلزامي (كتاب تفسير كامل 114 سورة على الأقل)',
      title: 'تحميل كتاب تفسير كامل واحد على الأقل (114 سورة)',
      descPrefix: 'اختر أحد كتب التفسير أو الترجمة أدناه وحمّل جميع ',
      descStrong: 'الـ 114 سورة',
      descSuffix: ' بالكامل (لا يكفي تحميل سورة واحدة أو جزء واحد فقط).',
      readyBadge: (count) => `مكتمل / جاهز (${count} كتاب كامل)`,
      notReadyBadge: (max) => `غير مكتمل (${max}/114 سورة)`,
      completeBanner: (count) =>
        `تم استيفاء الشرط: ${count} كتاب تفسير كامل (114/114 سورة) محفوظ دون إنترنت.`,
      nextBtn: 'انتقل إلى الخطوة 5',
      partialAlertLead: 'غير مكتمل بعد:',
      partialAlertBody: (max) =>
        `لقد حمّلت حتى الآن ${max} / 114 سورة فقط في كتاب واحد. تتطلب الخطوة 4 تحميل كتاب تفسير كامل من 114 سورة على الأقل.`,
      emptyAlertLead: 'غير مكتمل بعد:',
      emptyAlertBody:
        'لم يتم تحميل أي كتاب تفسير كامل بعد. اختر كتاباً أدناه ثم اضغط على زر تحميل الكتاب كاملاً (114 سورة).',
      selectLabel: 'اختر كتاب التفسير لتحميله كاملاً (114 سورة):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 سورة)${isComplete ? ' ✓ مكتمل' : ''}`,
      downloadingLabel: (kitab, surah) => `جارٍ تحميل ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `كتاب ${kitab} مكتمل بالكامل (114/114 سورة)`,
      resumeBtn: (kitab, saved) => `استكمال التحميل الكامل: ${kitab} (${saved}/114 سورة)`,
      downloadBtn: (kitab) => `تحميل كتاب كامل واحد: ${kitab} (114 سورة)`,
    },
    step5: {
      badge: 'الخطوة 5 · اختياري / يمكن التخطي',
      title: 'تحميل التلاوة الصوتية دون إنترنت (اختياري · جميع القراء مجاناً)',
      desc: 'اختر وحمّل تلاوات القراء المفضلين مجاناً للاستماع دون إنترنت، أو تخطَّ هذه الخطوة إذا كنت ترغب في التحميل لاحقاً.',
      doneBadge: (count) => `مكتمل (${count} سورة)`,
      skippedBadge: 'تم التخطي (جاهز للمتابعة)',
      optionalBadge: 'اختياري / يمكن التخطي',
      skipBtn: 'تخطي تحميل الصوت · الانتقال إلى الخطوة 6 (الدليل الكامل)',
    },
    step6: {
      badge: 'الخطوة 6 · يجب التمرير حتى النهاية',
      title: 'الدليل الكامل لـ 10 ميزات مجانية وزر بدء التطبيق',
      descPrefix:
        'اطلع على ملخص الميزات العشر الرئيسية وفيديو الشرح أدناه. مرّر الصفحة حتى أسفلها لتفعيل زر ',
      descStrong: 'بدء التطبيق',
      descSuffix: '.',
    },
    checklist: {
      title: 'حالة الشروط الإلزامية قبل بدء التطبيق',
      allReady: 'جميع الشروط مكتملة · جاهز للبدء',
      pending: 'لا تزال هناك شروط إلزامية غير مكتملة',
      req1Label: 'الخطوة 1 (إلزامي): إضافة التطبيق إلى الشاشة الرئيسية',
      req1Pending: 'لم يتم التأكيد بعد',
      req2Label: 'الخطوة 2 (إلزامي): تسجيل الدخول بحساب Gmail أولاً',
      req2Done: (acc) => `مسجّل الدخول باسم ${acc}`,
      req2DefaultAccount: 'حساب Google',
      req2Pending: 'لم يتم تسجيل الدخول بعد',
      req3Label: 'الخطوة 3 (إلزامي): تحميل المصحف دون إنترنت (604 صفحات)',
      req3Done: 'مكتمل (604/604 صفحة)',
      req3Pending: (d, total) => `${d}/${total} صفحة فقط`,
      req4Label: 'الخطوة 4 (إلزامي): تحميل كتاب تفسير كامل واحد على الأقل (114 سورة)',
      req4Done: (count) => `مكتمل (${count} كتاب كامل 114 سورة)`,
      req4Pending: (max) => `لا يوجد كتاب 114 سورة بعد (${max}/114 سورة)`,
      req6Label: 'الخطوة 6 (إلزامي): تمرير الدليل الكامل حتى أسفل الصفحة',
      req6Pending: 'لم يتم التمرير إلى الأسفل بعد',
      goToStepBtn: (n) => `إلى الخطوة ${n}`,
      startLockedHint:
        'سيتفعّل زر بدء التطبيق تلقائياً بعد إتمام جميع الخطوات الإلزامية (الخطوة 1 و2 و3 والخطوة 4 بتحميل تفسير كامل لـ 114 سورة على الأقل) والتمرير حتى أسفل هذه الصفحة.',
      startReadyBtn: 'ابدأ تطبيق حافظتي الآن',
      startDisabledBtn: 'بدء التطبيق (أكمل الشروط الإلزامية أولاً)',
    },
  },

  ms: {
    dialogAria: 'Panduan Persediaan Awal Aplikasi Hafalanku (6 Langkah)',
    headerTitle: 'Panduan Persediaan Aplikasi · 6 Langkah',
    freeForeverBadge: '100% Percuma Selamanya · Semua Ciri Dibuka',
    mandatoryProgress: (c, total) => `Syarat Wajib Dipenuhi: ${c} / ${total} Langkah`,
    scrolledDoneShort: 'Sudah Tatal ke Bawah',
    scrolledRequiredShort: 'Wajib Tatal ke Bawah',
    navAria: 'Senarai 6 Langkah Persediaan',
    chips: {
      step1: '1. Skrin Utama',
      step2: '2. Akaun Gmail',
      step3: '3. Mushaf Luar Talian',
      step4: '4. 1 Tafsir Lengkap',
      step5: '5. Audio Murottal',
      step6: '6. Panduan & Mula',
    },
    freeBannerLead: '100% Percuma Sejak Hari Pertama:',
    freeBannerBody:
      'Semua ciri Hafalanku (Sembunyi Ayat, Ayat Mutasyabihat, Senarai Semak 30 Juzuk, Peringatan Harian, dan semua Qari Dunia) dibuka sepenuhnya secara percuma tanpa bayaran, kod pengaktifan, atau had percubaan.',
    statusReady: 'Sudah Selesai / Sedia',
    statusNotReady: 'Belum Memenuhi Syarat',
    step1: {
      badge: 'Langkah 1 · Wajib',
      title: 'Tambah Aplikasi ke Skrin Utama (Home Screen)',
      desc: 'Pilih pelayar peranti anda (Safari, Google Chrome, atau Mozilla Firefox) dan pasang aplikasi ke skrin utama untuk paparan skrin penuh seperti aplikasi natif.',
      browserTabsAria: 'Pilih Pelayar Peranti',
      confirmedBtn: 'Disahkan: Sudah Ditambah ke Skrin Utama (Terus ke Langkah 2)',
      confirmBtn: 'Sahkan: Saya Sudah Menambah ke Skrin Utama',
    },
    step2: {
      badge: 'Langkah 2 · Wajib',
      title: 'Log Masuk Akaun Gmail Terlebih Dahulu',
      desc: 'Pautkan akaun Google/Gmail anda supaya semua kemajuan hafalan 30 Juzuk, nota mutasyabihat, dan penanda halaman disimpan selamat di awan serta disegerakkan secara automatik.',
      nextBtn: 'Terus ke Langkah 3',
    },
    step3: {
      badge: 'Langkah 3 · Wajib',
      title: 'Muat Turun Mushaf Madinah Luar Talian (604 Halaman)',
      desc: 'Simpan kesemua 604 halaman fon & susun atur Mushaf Madinah QCF V2 ke storan peranti supaya mushaf dibuka serta-merta tanpa internet.',
      readyBadge: (d, total) => `Sudah Selesai / Sedia (${d}/${total})`,
      notReadyBadge: (d, total) => `Belum Memenuhi Syarat (${d}/${total})`,
      completeBanner: 'Kesemua 604 Halaman Mushaf Madinah Sedia Luar Talian',
      nextBtn: 'Langkah 4 Seterusnya',
    },
    step4: {
      badge: 'Langkah 4 · Wajib (Sekurang-kurangnya 1 Kitab Lengkap 114 Surah)',
      title: 'Muat Turun Sekurang-kurangnya 1 Kitab Tafsir Lengkap (114 Surah)',
      descPrefix: 'Pilih salah satu kitab tafsir/terjemahan di bawah dan muat turun lengkap kesemua ',
      descStrong: '114 surah',
      descSuffix: ' (tidak memadai memuat turun 1 surah atau 1 juzuk sahaja).',
      readyBadge: (count) => `Sudah Selesai / Sedia (${count} Kitab Lengkap)`,
      notReadyBadge: (max) => `Belum Memenuhi Syarat (${max}/114 Surah)`,
      completeBanner: (count) =>
        `Syarat Dipenuhi: ${count} Kitab Tafsir Lengkap (114/114 Surah) Sudah Disimpan Luar Talian.`,
      nextBtn: 'Langkah 5 Seterusnya',
      partialAlertLead: 'Belum Memenuhi Syarat:',
      partialAlertBody: (max) =>
        `Anda baru memuat turun maksimum ${max} / 114 surah bagi satu kitab. Langkah 4 mewajibkan sekurang-kurangnya 1 kitab tafsir lengkap 114 surah.`,
      emptyAlertLead: 'Belum Memenuhi Syarat:',
      emptyAlertBody:
        'Belum ada kitab tafsir lengkap yang dimuat turun. Pilih kitab tafsir di bawah kemudian tekan butang Muat Turun 1 Kitab Lengkap (114 Surah).',
      selectLabel: 'Pilih Kitab Tafsir untuk Dimuat Turun Lengkap (114 Surah):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 Surah)${isComplete ? ' ✓ LENGKAP' : ''}`,
      downloadingLabel: (kitab, surah) => `Memuat turun ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `Kitab ${kitab} Sudah Lengkap (114/114 Surah)`,
      resumeBtn: (kitab, saved) => `Sambung Muat Turun Lengkap ${kitab} (${saved}/114 Surah)`,
      downloadBtn: (kitab) => `Muat Turun 1 Kitab Lengkap: ${kitab} (114 Surah)`,
    },
    step5: {
      badge: 'Langkah 5 · Tidak Wajib / Boleh Dilangkau',
      title: 'Muat Turun Audio Murottal Luar Talian (Pilihan · Semua Qari Percuma)',
      desc: 'Pilih dan muat turun audio bacaan daripada semua Qari pilihan secara percuma untuk dimainkan tanpa internet, atau langkau langkah ini untuk muat turun kemudian.',
      doneBadge: (count) => `Sudah Selesai (${count} Surah)`,
      skippedBadge: 'Dilangkau (Sedia Teruskan)',
      optionalBadge: 'Pilihan / Boleh Dilangkau',
      skipBtn: 'Langkau Audio · Terus ke Langkah 6 (Panduan Lengkap)',
    },
    step6: {
      badge: 'Langkah 6 · Wajib Tatal Sampai Bawah',
      title: 'Panduan Lengkap 10 Ciri Percuma & Butang Mula Aplikasi',
      descPrefix:
        'Semak ringkasan 10 ciri utama dan video panduan di bawah. Tatal terus hingga ke bahagian paling bawah halaman untuk mengaktifkan butang ',
      descStrong: 'Mula Aplikasi',
      descSuffix: '.',
    },
    checklist: {
      title: 'Status Syarat Wajib Sebelum Mula Aplikasi',
      allReady: 'Semua Syarat Dipenuhi · Sedia Mula',
      pending: 'Masih Ada Syarat Wajib Belum Dipenuhi',
      req1Label: 'Langkah 1 (Wajib): Tambah Aplikasi ke Skrin Utama',
      req1Pending: 'Belum Disahkan',
      req2Label: 'Langkah 2 (Wajib): Log Masuk Akaun Gmail Terlebih Dahulu',
      req2Done: (acc) => `Log masuk sebagai ${acc}`,
      req2DefaultAccount: 'Akaun Google',
      req2Pending: 'Belum Log Masuk Akaun Gmail',
      req3Label: 'Langkah 3 (Wajib): Muat Turun Mushaf Luar Talian (604 Halaman)',
      req3Done: 'Sudah Selesai (604/604 Halaman)',
      req3Pending: (d, total) => `Baru ${d}/${total} Halaman`,
      req4Label: 'Langkah 4 (Wajib): Muat Turun Sekurang-kurangnya 1 Kitab Tafsir Lengkap (114 Surah)',
      req4Done: (count) => `Sudah Selesai (${count} Kitab Lengkap 114 Surah)`,
      req4Pending: (max) => `Belum Ada Kitab 114 Surah (${max}/114 Surah)`,
      req6Label: 'Langkah 6 (Wajib): Tatal Panduan Lengkap Sampai Bawah',
      req6Pending: 'Belum Tatal Sampai Bawah',
      goToStepBtn: (n) => `Ke Langkah ${n}`,
      startLockedHint:
        'Butang Mula Aplikasi akan aktif secara automatik selepas semua langkah WAJIB (Langkah 1, 2, 3, dan Langkah 4 sekurang-kurangnya 1 tafsir lengkap 114 surah) dipenuhi dan anda menatal ke bahagian paling bawah halaman ini.',
      startReadyBtn: 'Mula Aplikasi Hafalanku Sekarang',
      startDisabledBtn: 'Mula Aplikasi (Lengkapkan Syarat Wajib Dahulu)',
    },
  },

  fr: {
    dialogAria: 'Guide de préparation initial Hafalanku (6 étapes)',
    headerTitle: 'Guide de préparation · 6 étapes',
    freeForeverBadge: '100% Gratuit à vie · Toutes les fonctions incluses',
    mandatoryProgress: (c, total) => `Étapes obligatoires validées : ${c} / ${total}`,
    scrolledDoneShort: 'Défilement terminé',
    scrolledRequiredShort: 'Défilez jusqu’en bas',
    navAria: 'Navigation des 6 étapes de préparation',
    chips: {
      step1: '1. Écran d’accueil',
      step2: '2. Compte Gmail',
      step3: '3. Mushaf hors ligne',
      step4: '4. 1 Tafsir complet',
      step5: '5. Audio Murottal',
      step6: '6. Guide & Démarrer',
    },
    freeBannerLead: '100% Gratuit dès le premier jour :',
    freeBannerBody:
      'Toutes les fonctionnalités de Hafalanku (Masquer les versets, Versets Mutasyabihat, Suivi des 30 Juz, Rappel quotidien et tous les récitateurs) sont entièrement gratuites sans frais ni limite d’essai.',
    statusReady: 'Terminé / Prêt',
    statusNotReady: 'Non complété',
    step1: {
      badge: 'Étape 1 · Obligatoire',
      title: 'Ajouter l’application à l’écran d’accueil',
      desc: 'Choisissez votre navigateur (Safari, Google Chrome ou Mozilla Firefox) et installez l’application sur l’écran d’accueil pour un affichage plein écran fluide.',
      browserTabsAria: 'Choisir le navigateur de l’appareil',
      confirmedBtn: 'Confirmé : Ajoutée à l’écran d’accueil (Aller à l’étape 2)',
      confirmBtn: 'Confirmer : J’ai ajouté l’application à mon écran d’accueil',
    },
    step2: {
      badge: 'Étape 2 · Obligatoire',
      title: 'Se connecter avec un compte Gmail',
      desc: 'Connectez votre compte Google/Gmail afin que votre progression sur les 30 Juz, vos notes et vos marque-pages soient sauvegardés et synchronisés dans le cloud.',
      nextBtn: 'Continuer vers l’étape 3',
    },
    step3: {
      badge: 'Étape 3 · Obligatoire',
      title: 'Télécharger le Mushaf de Médine hors ligne (604 pages)',
      desc: 'Enregistrez les 604 pages du Mushaf de Médine QCF V2 sur votre appareil pour une ouverture instantanée sans connexion Internet.',
      readyBadge: (d, total) => `Terminé / Prêt (${d}/${total})`,
      notReadyBadge: (d, total) => `Non complété (${d}/${total})`,
      completeBanner: 'Les 604 pages du Mushaf de Médine sont prêtes hors ligne',
      nextBtn: 'Étape 4 suivante',
    },
    step4: {
      badge: 'Étape 4 · Obligatoire (Au moins 1 livre complet de 114 sourates)',
      title: 'Télécharger au moins 1 livre de Tafsir complet (114 sourates)',
      descPrefix: 'Choisissez un livre de tafsir/traduction ci-dessous et téléchargez les ',
      descStrong: '114 sourates',
      descSuffix: ' au complet (1 seule sourate ou 1 seul juz ne suffit pas).',
      readyBadge: (count) => `Terminé / Prêt (${count} livre${count > 1 ? 's' : ''} complet${count > 1 ? 's' : ''})`,
      notReadyBadge: (max) => `Non complété (${max}/114 sourates)`,
      completeBanner: (count) =>
        `Condition remplie : ${count} livre${count > 1 ? 's' : ''} de Tafsir complet (114/114 sourates) enregistré${count > 1 ? 's' : ''} hors ligne.`,
      nextBtn: 'Étape 5 suivante',
      partialAlertLead: 'Non complété :',
      partialAlertBody: (max) =>
        `Vous avez téléchargé au maximum ${max} / 114 sourates d’un livre. L’étape 4 exige au moins 1 livre de tafsir complet de 114 sourates.`,
      emptyAlertLead: 'Non complété :',
      emptyAlertBody:
        'Aucun livre de tafsir complet n’a encore été téléchargé. Sélectionnez un livre ci-dessous puis appuyez sur Télécharger 1 livre complet (114 sourates).',
      selectLabel: 'Choisissez un livre de Tafsir à télécharger en entier (114 sourates) :',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 sourates)${isComplete ? ' ✓ COMPLET' : ''}`,
      downloadingLabel: (kitab, surah) => `Téléchargement de ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} est complet (114/114 sourates)`,
      resumeBtn: (kitab, saved) => `Reprendre le téléchargement complet : ${kitab} (${saved}/114)`,
      downloadBtn: (kitab) => `Télécharger 1 livre complet : ${kitab} (114 sourates)`,
    },
    step5: {
      badge: 'Étape 5 · Facultatif / Peut être ignoré',
      title: 'Télécharger l’audio Murottal hors ligne (Facultatif · Tous gratuits)',
      desc: 'Téléchargez gratuitement les récitations des récitateurs de votre choix pour écouter hors ligne, ou ignorez cette étape pour le faire plus tard.',
      doneBadge: (count) => `Terminé (${count} sourates)`,
      skippedBadge: 'Ignoré (Prêt à continuer)',
      optionalBadge: 'Facultatif / Ignorable',
      skipBtn: 'Ignorer l’audio · Continuer vers l’étape 6 (Guide complet)',
    },
    step6: {
      badge: 'Étape 6 · Défilement jusqu’en bas obligatoire',
      title: 'Guide complet des 10 fonctions gratuites et démarrage',
      descPrefix:
        'Découvrez les 10 fonctionnalités clés et la vidéo de présentation ci-dessous. Faites défiler jusqu’au bas de la page pour activer le bouton ',
      descStrong: 'Démarrer l’application',
      descSuffix: '.',
    },
    checklist: {
      title: 'Vérification des étapes obligatoires avant de démarrer',
      allReady: 'Toutes les conditions sont remplies · Prêt',
      pending: 'Certaines étapes obligatoires restent à compléter',
      req1Label: 'Étape 1 (Obligatoire) : Ajouter à l’écran d’accueil',
      req1Pending: 'Non confirmé',
      req2Label: 'Étape 2 (Obligatoire) : Se connecter avec Gmail',
      req2Done: (acc) => `Connecté en tant que ${acc}`,
      req2DefaultAccount: 'Compte Google',
      req2Pending: 'Non connecté',
      req3Label: 'Étape 3 (Obligatoire) : Télécharger le Mushaf hors ligne (604 pages)',
      req3Done: 'Terminé (604/604 pages)',
      req3Pending: (d, total) => `${d}/${total} pages seulement`,
      req4Label: 'Étape 4 (Obligatoire) : Télécharger au moins 1 Tafsir complet (114 sourates)',
      req4Done: (count) => `Terminé (${count} livre${count > 1 ? 's' : ''} complet${count > 1 ? 's' : ''})`,
      req4Pending: (max) => `Aucun livre de 114 sourates (${max}/114)`,
      req6Label: 'Étape 6 (Obligatoire) : Faire défiler le guide jusqu’en bas',
      req6Pending: 'Pas encore défilé jusqu’en bas',
      goToStepBtn: (n) => `Étape ${n}`,
      startLockedHint:
        'Le bouton Démarrer s’activera automatiquement une fois toutes les étapes OBLIGATOIRES (étapes 1, 2, 3 et 4 avec au moins 1 tafsir complet de 114 sourates) terminées et le bas de la page atteint.',
      startReadyBtn: 'Démarrer Hafalanku maintenant',
      startDisabledBtn: 'Démarrer l’application (Complétez d’abord les étapes obligatoires)',
    },
  },

  ff: {
    dialogAria: 'Ɗowirde Heblo Fuɗɗoode Hafalanku (Daawal 6)',
    headerTitle: 'Ɗowirde Heblo Jaaɓnirgal · Daawal 6',
    freeForeverBadge: '100% Mehre Haŋki e Janngo · Kuuɗe Fof Udditii',
    mandatoryProgress: (c, total) => `Sarɗiiji Waajibiiji Timmi: ${c} / ${total} Daawal`,
    scrolledDoneShort: 'Yottii Les Kelle',
    scrolledRequiredShort: 'Waajibi Yottaade Les',
    navAria: 'Doggol Daawal 6 Heblo',
    chips: {
      step1: '1. Jaajirde Arannde',
      step2: '2. Konte Gmail',
      step3: '3. Mushaf Offline',
      step4: '4. Tafsir 1 Timmuɗo',
      step5: '5. Daande Murottal',
      step6: '6. Ɗowirde & Fuɗɗo',
    },
    freeBannerLead: '100% Mehre Gila Ñalawma Arannde:',
    freeBannerBody:
      'Kuuɗe Hafalanku fof (Suuɗde Aayaaji, Aayaaji Mutasyabihat, Doggol 30 Juz, Ciiftinol Ñalawma fof, e Qari en fof) ina udditii e mehre tawa alaa njoɓdi walla keeri wakkati.',
    statusReady: 'Timmii / Hebii',
    statusNotReady: 'Timmaani Tawo',
    step1: {
      badge: 'Daawal 1 · Waajibi',
      title: 'Ɓeydu Jaaɓnirgal e Jaajirde Arannde (Home Screen)',
      desc: 'Suɓo peerirde kaɓirgal maa (Safari, Google Chrome, walla Mozilla Firefox) ngam ɓeydude jaaɓnirgal ngal e jaajirde arannde.',
      browserTabsAria: 'Suɓo Peerirde Kaɓirgal',
      confirmedBtn: 'Tabitinaama: Ɓeydaama e Jaajirde Arannde (Yah Daawal 2)',
      confirmBtn: 'Tabitin: Mi Ɓeydii Jaaɓnirgal e Jaajirde Arannde',
    },
    step2: {
      badge: 'Daawal 2 · Waajibi',
      title: 'Naat e Konte Gmail Maa Tawo',
      desc: 'Seŋ konte Google/Gmail maa ngam yahrude yeeso durngol 30 Juz, binndi mutasyabihat, e maantore kelle maa ndeeniree e Cloud tawa ina keɓtinee e jaajol.',
      nextBtn: 'Yah to Daawal 3',
    },
    step3: {
      badge: 'Daawal 3 · Waajibi',
      title: 'Aawto Mushaf Madiina Offline (Kelle 604)',
      desc: 'Mooftu kelle 604 fof ɗe Mushaf Madiina QCF V2 e kaɓirgal maa ngam udditde mushaf tawa alaa enternet.',
      readyBadge: (d, total) => `Timmii / Hebii (${d}/${total})`,
      notReadyBadge: (d, total) => `Timmaani (${d}/${total})`,
      completeBanner: 'Kelle 604 Fof ɗe Mushaf Madiina ina Kebii Offline',
      nextBtn: 'Yah Daawal 4',
    },
    step4: {
      badge: 'Daawal 4 · Waajibi (Deftere Tafsir 1 Timmunde 114 Suura)',
      title: 'Aawto Ko Ɓuri Famɗude Deftere Tafsir 1 Timmunde (114 Suura)',
      descPrefix: 'Suɓo deftere tafsir walla firo les ɗoo, aawto fof ',
      descStrong: '114 suura',
      descSuffix: ' (suura 1 walla juz 1 tan heƴaani).',
      readyBadge: (count) => `Timmii / Hebii (Defte ${count} Timmuɗe)`,
      notReadyBadge: (max) => `Timmaani (${max}/114 Suura)`,
      completeBanner: (count) =>
        `Sarɗi Timmii: Deftere Tafsir ${count} Timmunde (114/114 Suura) Mooftaama Offline.`,
      nextBtn: 'Yah Daawal 5',
      partialAlertLead: 'Timmaani Tawo:',
      partialAlertBody: (max) =>
        `A aawtike tan ${max} / 114 suura e deftere wootere. Daawal 4 ina ɗaɓɓi deftere tafsir 1 timmunde 114 suura.`,
      emptyAlertLead: 'Timmaani Tawo:',
      emptyAlertBody:
        'Alaa deftere tafsir timmunde aawtaande tawo. Suɓo deftere les ɗoo, ñoƴƴu butoŋ aawto deftere 1 timmunde (114 suura).',
      selectLabel: 'Suɓo Deftere Tafsir Ngam Aawtaade Fof (114 Suura):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 Suura)${isComplete ? ' ✓ TIMMII' : ''}`,
      downloadingLabel: (kitab, surah) => `Nana aawtoo ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Timmii Fof (114/114 Suura)`,
      resumeBtn: (kitab, saved) => `Jokku Aawtaade ${kitab} (${saved}/114 Suura)`,
      downloadBtn: (kitab) => `Aawto Deftere 1 Timmunde: ${kitab} (114 Suura)`,
    },
    step5: {
      badge: 'Daawal 5 · Wonaa Waajibi / Ina Waawi Diweede',
      title: 'Aawto Daande Murottal Offline (Cuɓagol · Qari en Fof Mehre)',
      desc: 'Suɓo, aawto daande janngugol Qari en e mehre ngam heɗaade tawa alaa enternet, walla diw ngal daawal ngam aawtaade yeeso.',
      doneBadge: (count) => `Timmii (${count} Suura)`,
      skippedBadge: 'Diwaama (Hebii Jokkude)',
      optionalBadge: 'Cuɓagol / Ina Waawi Diweede',
      skipBtn: 'Diw Aawto Daande · Yah Daawal 6 (Ɗowirde Timmunde)',
    },
    step6: {
      badge: 'Daawal 6 · Waajibi Yottaade Les Kelle',
      title: 'Ɗowirde Kuuɗe 10 Mehre & Butoŋ Fuɗɗo Jaaɓnirgal',
      descPrefix:
        'Janngu tonngoode kuuɗe 10 mawɗe ɗee e wideyoo les ɗoo. Yotto haa les kelle ɗee ngam udditde butoŋ ',
      descStrong: 'Fuɗɗo Jaaɓnirgal',
      descSuffix: '.',
    },
    checklist: {
      title: 'Ngonka Sarɗiiji Waajibiiji Hade Fuɗɗaade Jaaɓnirgal',
      allReady: 'Sarɗiiji Fof Timmii · Hebii Fuɗɗaade',
      pending: 'Sarɗiiji Waajibiiji Goɗɗi Ina Keddii',
      req1Label: 'Daawal 1 (Waajibi): Ɓeydu Jaaɓnirgal e Jaajirde Arannde',
      req1Pending: 'Tabitinaaka Tawo',
      req2Label: 'Daawal 2 (Waajibi): Naat e Konte Gmail Tawo',
      req2Done: (acc) => `Naatii e ${acc}`,
      req2DefaultAccount: 'Konte Google',
      req2Pending: 'Naataani e Gmail Tawo',
      req3Label: 'Daawal 3 (Waajibi): Aawto Mushaf Offline (Kelle 604)',
      req3Done: 'Timmii (Kelle 604/604)',
      req3Pending: (d, total) => `Kelle ${d}/${total} Tan`,
      req4Label: 'Daawal 4 (Waajibi): Aawto Deftere Tafsir 1 Timmunde (114 Suura)',
      req4Done: (count) => `Timmii (Defte ${count} Timmuɗe 114 Suura)`,
      req4Pending: (max) => `Alaa Deftere 114 Suura Tawo (${max}/114)`,
      req6Label: 'Daawal 6 (Waajibi): Yotto Haa Les Ɗowirde Timmunde',
      req6Pending: 'Yottaaki Les Tawo',
      goToStepBtn: (n) => `Yah Daawal ${n}`,
      startLockedHint:
        'Butoŋ Fuɗɗo Jaaɓnirgal ina udditoo e jaajol caggal nde daawe WAAJIBIIJE fof (Daawal 1, 2, 3, e 4 deftere tafsir 1 timmunde 114 suura) timmi, kadi a yottii les kelle ɗee.',
      startReadyBtn: 'Fuɗɗo Jaaɓnirgal Hafalanku Jooni',
      startDisabledBtn: 'Fuɗɗo Jaaɓnirgal (Timmin Sarɗiiji Waajibiiji Tawo)',
    },
  },

  th: {
    dialogAria: 'คู่มือเตรียมความพร้อมแอป Hafalanku (6 ขั้นตอน)',
    headerTitle: 'คู่มือเตรียมความพร้อมแอป · 6 ขั้นตอน',
    freeForeverBadge: 'ฟรี 100% ตลอดไป · เปิดครบทุกฟีเจอร์',
    mandatoryProgress: (c, total) => `ขั้นตอนบังคับที่เสร็จแล้ว: ${c} / ${total} ขั้นตอน`,
    scrolledDoneShort: 'เลื่อนถึงด้านล่างสุดแล้ว',
    scrolledRequiredShort: 'ต้องเลื่อนถึงด้านล่างสุด',
    navAria: 'แถบนำทางคู่มือเตรียมความพร้อม 6 ขั้นตอน',
    chips: {
      step1: '1. หน้าจอหลัก',
      step2: '2. บัญชี Gmail',
      step3: '3. มุศฮัฟออฟไลน์',
      step4: '4. ตัฟซีรครบ 114 ซูเราะฮ์',
      step5: '5. เสียงอ่านอัลกุรอาน',
      step6: '6. คู่มือ & เริ่มใช้งาน',
    },
    freeBannerLead: 'ฟรี 100% ตั้งแต่วันแรก:',
    freeBannerBody:
      'ทุกฟีเจอร์ของ Hafalanku (ซ่อนอายะฮ์ทดสอบความจำ, อายะฮ์มุตะชาบิฮาต, เช็กลิสต์ 30 ญุซ, แจ้งเตือนรายวัน และนักอ่านทุกท่าน) เปิดให้ใช้งานฟรีครบถ้วน ไม่มีค่าใช้จ่าย รหัสเปิดใช้งาน หรือจำกัดวันทดลอง',
    statusReady: 'เสร็จสิ้น / พร้อมแล้ว',
    statusNotReady: 'ยังไม่ครบเงื่อนไข',
    step1: {
      badge: 'ขั้นตอนที่ 1 · จำเป็น',
      title: 'เพิ่มแอปลงบนหน้าจอหลัก (Home Screen)',
      desc: 'เลือกเบราว์เซอร์ของอุปกรณ์ (Safari, Google Chrome หรือ Mozilla Firefox) แล้วเพิ่มแอปไว้ที่หน้าจอหลักเพื่อใช้งานแบบเต็มจอเหมือนแอปจริง',
      browserTabsAria: 'เลือกเบราว์เซอร์ของอุปกรณ์',
      confirmedBtn: 'ยืนยันแล้ว: เพิ่มลงหน้าจอหลักแล้ว (ไปขั้นตอนที่ 2)',
      confirmBtn: 'ยืนยัน: ฉันเพิ่มแอปลงหน้าจอหลักแล้ว',
    },
    step2: {
      badge: 'ขั้นตอนที่ 2 · จำเป็น',
      title: 'เข้าสู่ระบบด้วยบัญชี Gmail ก่อน',
      desc: 'เชื่อมต่อบัญชี Google/Gmail ของคุณเพื่อสำรองและซิงค์ความคืบหน้าการท่องจำ 30 ญุซ บันทึกมุตะชาบิฮาต และที่คั่นหน้าอย่างปลอดภัยบนคลาวด์',
      nextBtn: 'ไปขั้นตอนที่ 3',
    },
    step3: {
      badge: 'ขั้นตอนที่ 3 · จำเป็น',
      title: 'ดาวน์โหลดมุศฮัฟมะดีนะฮ์ออฟไลน์ (604 หน้า)',
      desc: 'บันทึกฟอนต์และหน้ามุศฮัฟมะดีนะฮ์ QCF V2 ครบทั้ง 604 หน้าไว้ในเครื่อง เพื่อให้เปิดอ่านได้ทันทีโดยไม่ต้องใช้อินเทอร์เน็ต',
      readyBadge: (d, total) => `เสร็จสิ้น / พร้อมแล้ว (${d}/${total})`,
      notReadyBadge: (d, total) => `ยังไม่ครบเงื่อนไข (${d}/${total})`,
      completeBanner: 'มุศฮัฟมะดีนะฮ์ครบทั้ง 604 หน้าพร้อมใช้งานออฟไลน์แล้ว',
      nextBtn: 'ไปขั้นตอนที่ 4',
    },
    step4: {
      badge: 'ขั้นตอนที่ 4 · จำเป็น (อย่างน้อย 1 เล่มครบ 114 ซูเราะฮ์)',
      title: 'ดาวน์โหลดหนังสือตัฟซีรอย่างน้อย 1 เล่มครบ 114 ซูเราะฮ์',
      descPrefix: 'เลือกหนังสือตัฟซีรหรือคำแปลด้านล่างและดาวน์โหลดให้ครบทั้ง ',
      descStrong: '114 ซูเราะฮ์',
      descSuffix: ' (ดาวน์โหลดเพียง 1 ซูเราะฮ์หรือ 1 ญุซยังไม่เพียงพอ)',
      readyBadge: (count) => `เสร็จสิ้น / พร้อมแล้ว (${count} เล่มครบ)`,
      notReadyBadge: (max) => `ยังไม่ครบเงื่อนไข (${max}/114 ซูเราะฮ์)`,
      completeBanner: (count) =>
        `ผ่านเงื่อนไขแล้ว: บันทึกหนังสือตัฟซีรครบ 114 ซูเราะฮ์จำนวน ${count} เล่มแบบออฟไลน์แล้ว`,
      nextBtn: 'ไปขั้นตอนที่ 5',
      partialAlertLead: 'ยังไม่ครบเงื่อนไข:',
      partialAlertBody: (max) =>
        `คุณดาวน์โหลดไปแล้วสูงสุด ${max} / 114 ซูเราะฮ์ในหนึ่งเล่ม ขั้นตอนที่ 4 กำหนดให้มีหนังสือตัฟซีรครบทั้ง 114 ซูเราะฮ์อย่างน้อย 1 เล่ม`,
      emptyAlertLead: 'ยังไม่ครบเงื่อนไข:',
      emptyAlertBody:
        'ยังไม่มีหนังสือตัฟซีรฉบับสมบูรณ์ที่ดาวน์โหลด เลือกหนังสือด้านล่างแล้วกดปุ่มดาวน์โหลดครบ 114 ซูเราะฮ์',
      selectLabel: 'เลือกหนังสือตัฟซีรเพื่อดาวน์โหลดครบทั้ง 114 ซูเราะฮ์:',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 ซูเราะฮ์)${isComplete ? ' ✓ ครบแล้ว' : ''}`,
      downloadingLabel: (kitab, surah) => `กำลังดาวน์โหลด ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} ดาวน์โหลดครบแล้ว (114/114 ซูเราะฮ์)`,
      resumeBtn: (kitab, saved) => `ดาวน์โหลดต่อให้ครบ: ${kitab} (${saved}/114 ซูเราะฮ์)`,
      downloadBtn: (kitab) => `ดาวน์โหลดครบ 1 เล่ม: ${kitab} (114 ซูเราะฮ์)`,
    },
    step5: {
      badge: 'ขั้นตอนที่ 5 · ไม่บังคับ / ข้ามได้',
      title: 'ดาวน์โหลดเสียงอ่านมุร็อตตัลออฟไลน์ (ตัวเลือกเสริม · ฟรีทุกนักอ่าน)',
      desc: 'เลือกดาวน์โหลดเสียงอ่านอัลกุรอานจากนักอ่านทุกท่านฟรีเพื่อฟังแบบออฟไลน์ หรือข้ามขั้นตอนนี้ไปดาวน์โหลดภายหลังได้',
      doneBadge: (count) => `เสร็จสิ้น (${count} ซูเราะฮ์)`,
      skippedBadge: 'ข้ามแล้ว (พร้อมไปต่อ)',
      optionalBadge: 'ไม่บังคับ / ข้ามได้',
      skipBtn: 'ข้ามการดาวน์โหลดเสียง · ไปขั้นตอนที่ 6 (คู่มือฉบับเต็ม)',
    },
    step6: {
      badge: 'ขั้นตอนที่ 6 · ต้องเลื่อนถึงด้านล่างสุด',
      title: 'คู่มือ 10 ฟีเจอร์ฟรีฉบับเต็ม & ปุ่มเริ่มใช้งานแอป',
      descPrefix:
        'ดูสรุป 10 ฟีเจอร์หลักและวิดีโอแนะนำด้านล่าง เลื่อนหน้าจอลงไปจนสุดด้านล่างเพื่อเปิดใช้งานปุ่ม ',
      descStrong: 'เริ่มใช้งานแอป',
      descSuffix: '',
    },
    checklist: {
      title: 'สถานะขั้นตอนบังคับก่อนเริ่มใช้งานแอป',
      allReady: 'ครบทุกเงื่อนไขแล้ว · พร้อมเริ่มใช้งาน',
      pending: 'ยังมีขั้นตอนบังคับที่ยังไม่เสร็จสิ้น',
      req1Label: 'ขั้นตอนที่ 1 (จำเป็น): เพิ่มแอปลงหน้าจอหลัก',
      req1Pending: 'ยังไม่ยืนยัน',
      req2Label: 'ขั้นตอนที่ 2 (จำเป็น): เข้าสู่ระบบบัญชี Gmail',
      req2Done: (acc) => `เข้าสู่ระบบด้วย ${acc}`,
      req2DefaultAccount: 'บัญชี Google',
      req2Pending: 'ยังไม่เข้าสู่ระบบ',
      req3Label: 'ขั้นตอนที่ 3 (จำเป็น): ดาวน์โหลดมุศฮัฟออฟไลน์ (604 หน้า)',
      req3Done: 'เสร็จสิ้น (604/604 หน้า)',
      req3Pending: (d, total) => `เพิ่งดาวน์โหลด ${d}/${total} หน้า`,
      req4Label: 'ขั้นตอนที่ 4 (จำเป็น): ดาวน์โหลดตัฟซีรครบ 114 ซูเราะฮ์อย่างน้อย 1 เล่ม',
      req4Done: (count) => `เสร็จสิ้น (${count} เล่มครบ 114 ซูเราะฮ์)`,
      req4Pending: (max) => `ยังไม่มีเล่มครบ 114 ซูเราะฮ์ (${max}/114)`,
      req6Label: 'ขั้นตอนที่ 6 (จำเป็น): เลื่อนคู่มือฉบับเต็มจนถึงด้านล่างสุด',
      req6Pending: 'ยังไม่ได้เลื่อนถึงด้านล่างสุด',
      goToStepBtn: (n) => `ไปขั้นตอนที่ ${n}`,
      startLockedHint:
        'ปุ่มเริ่มใช้งานแอปจะเปิดใช้งานอัตโนมัติเมื่อทำขั้นตอนบังคับครบทั้งหมด (ขั้นตอนที่ 1, 2, 3 และ 4 ที่มีตัฟซีรครบ 114 ซูเราะฮ์อย่างน้อย 1 เล่ม) และเลื่อนลงมาด้านล่างสุดของหน้านี้แล้ว',
      startReadyBtn: 'เริ่มใช้งานแอป Hafalanku ทันที',
      startDisabledBtn: 'เริ่มใช้งานแอป (กรุณาทำขั้นตอนบังคับให้ครบก่อน)',
    },
  },

  tl: {
    dialogAria: 'Gabay sa Paunang Paghahanda ng Hafalanku (6 Hakbang)',
    headerTitle: 'Gabay sa Paghahanda ng App · 6 Hakbang',
    freeForeverBadge: '100% Libre Habambuhay · Lahat ng Feature Bukas',
    mandatoryProgress: (c, total) => `Mga Kinakailangang Hakbang: ${c} / ${total}`,
    scrolledDoneShort: 'Nai-scroll na sa Pinakababa',
    scrolledRequiredShort: 'Kailangang Mag-scroll sa Ibaba',
    navAria: 'Nabigasyon ng 6 Hakbang sa Paghahanda',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Gmail Account',
      step3: '3. Offline Mushaf',
      step4: '4. 1 Buong Tafsir',
      step5: '5. Murottal Audio',
      step6: '6. Gabay & Simulan',
    },
    freeBannerLead: '100% Libre Mula Unang Araw:',
    freeBannerBody:
      'Lahat ng feature ng Hafalanku (Itago ang Talata, Mutasyabihat, 30-Juz Checklist, Araw-araw na Paalala, at lahat ng Qari) ay ganap na libre nang walang bayad, activation code, o limitasyon sa trial.',
    statusReady: 'Tapos na / Handa na',
    statusNotReady: 'Hindi Pa Kumpleto',
    step1: {
      badge: 'Hakbang 1 · Kinakailangan',
      title: 'Idagdag ang App sa Home Screen',
      desc: 'Piliin ang browser ng iyong device (Safari, Google Chrome, o Mozilla Firefox) at ilagay ang app sa home screen para sa full-screen na karanasan.',
      browserTabsAria: 'Piliin ang Browser ng Device',
      confirmedBtn: 'Nakumpirma: Naidagdag na sa Home Screen (Pumunta sa Hakbang 2)',
      confirmBtn: 'Kumpirmahin: Naidagdag Ko Na sa Aking Home Screen',
    },
    step2: {
      badge: 'Hakbang 2 · Kinakailangan',
      title: 'Mag-sign In Muna Gamit ang Gmail Account',
      desc: 'Ikonekta ang iyong Google/Gmail account upang ligtas na mai-save at awtomatikong ma-sync sa cloud ang iyong 30-Juz progress, mga tala, at bookmark.',
      nextBtn: 'Magpatuloy sa Hakbang 3',
    },
    step3: {
      badge: 'Hakbang 3 · Kinakailangan',
      title: 'I-download ang Offline Madinah Mushaf (604 Pahina)',
      desc: 'I-save ang lahat ng 604 pahina ng opisyal na QCF V2 Madinah Mushaf sa iyong device upang bumukas agad kahit walang internet.',
      readyBadge: (d, total) => `Tapos na / Handa (${d}/${total})`,
      notReadyBadge: (d, total) => `Hindi Pa Kumpleto (${d}/${total})`,
      completeBanner: 'Handa na Offline ang Lahat ng 604 Pahina ng Madinah Mushaf',
      nextBtn: 'Susunod: Hakbang 4',
    },
    step4: {
      badge: 'Hakbang 4 · Kinakailangan (Kahit 1 Kumpletong Aklat ng 114 Surah)',
      title: 'Mag-download ng Kahit 1 Kumpletong Aklat ng Tafsir (114 Surah)',
      descPrefix: 'Pumili ng isang aklat ng tafsir/salin sa ibaba at i-download nang buo ang lahat ng ',
      descStrong: '114 surah',
      descSuffix: ' (hindi sapat ang 1 surah o 1 juz lamang).',
      readyBadge: (count) => `Tapos na / Handa (${count} Kumpletong Aklat)`,
      notReadyBadge: (max) => `Hindi Pa Kumpleto (${max}/114 Surah)`,
      completeBanner: (count) =>
        `Natupad ang Kinakailangan: ${count} Kumpletong Aklat ng Tafsir (114/114 Surah) ang Naka-save Offline.`,
      nextBtn: 'Susunod: Hakbang 5',
      partialAlertLead: 'Hindi Pa Kumpleto:',
      partialAlertBody: (max) =>
        `Naka-download ka pa lamang ng hanggang ${max} / 114 surah sa isang aklat. Kinakailangan sa Hakbang 4 ang kahit 1 kumpletong aklat ng tafsir na may 114 surah.`,
      emptyAlertLead: 'Hindi Pa Kumpleto:',
      emptyAlertBody:
        'Wala pang kumpletong aklat ng tafsir na na-download. Pumili ng aklat sa ibaba at pindutin ang I-download ang 1 Kumpletong Aklat (114 Surah).',
      selectLabel: 'Pumili ng Aklat ng Tafsir na I-da-download nang Buo (114 Surah):',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 Surah)${isComplete ? ' ✓ KUMPLETO' : ''}`,
      downloadingLabel: (kitab, surah) => `Dina-download ang ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `Kumpleto na ang ${kitab} (114/114 Surah)`,
      resumeBtn: (kitab, saved) => `Ituloy ang Buong Download: ${kitab} (${saved}/114 Surah)`,
      downloadBtn: (kitab) => `I-download ang 1 Kumpletong Aklat: ${kitab} (114 Surah)`,
    },
    step5: {
      badge: 'Hakbang 5 · Opsyonal / Pwedeng Laktawan',
      title: 'I-download ang Offline Murottal Audio (Opsyonal · Lahat ng Qari Libre)',
      desc: 'Pumili at mag-download nang libre ng audio mula sa mga Qari para makinig offline, o laktawan muna ito upang i-download sa ibang pagkakataon.',
      doneBadge: (count) => `Tapos na (${count} Surah)`,
      skippedBadge: 'Nilaktawan (Handa nang Magpatuloy)',
      optionalBadge: 'Opsyonal / Pwedeng Laktawan',
      skipBtn: 'Laktawan ang Audio · Pumunta sa Hakbang 6 (Buong Gabay)',
    },
    step6: {
      badge: 'Hakbang 6 · Kailangang Mag-scroll Hanggang Ibaba',
      title: 'Buong Gabay sa 10 Libreng Feature at Button na Simulan ang App',
      descPrefix:
        'Basahin ang buod ng 10 pangunahing feature at panoorin ang gabay na video sa ibaba. Mag-scroll hanggang pinakababa ng pahina upang mabuksan ang button na ',
      descStrong: 'Simulan ang App',
      descSuffix: '.',
    },
    checklist: {
      title: 'Katayuan ng mga Kinakailangang Hakbang Bago Magsimula',
      allReady: 'Kumpleto Lahat · Handa nang Magsimula',
      pending: 'May Mga Kinakailangang Hakbang Pang Hindi Tapos',
      req1Label: 'Hakbang 1 (Kinakailangan): Idagdag ang App sa Home Screen',
      req1Pending: 'Hindi Pa Nakumpirma',
      req2Label: 'Hakbang 2 (Kinakailangan): Mag-sign In Gamit ang Gmail',
      req2Done: (acc) => `Naka-sign in bilang ${acc}`,
      req2DefaultAccount: 'Google Account',
      req2Pending: 'Hindi Pa Naka-sign In',
      req3Label: 'Hakbang 3 (Kinakailangan): I-download ang Offline Mushaf (604 Pahina)',
      req3Done: 'Tapos na (604/604 Pahina)',
      req3Pending: (d, total) => `${d}/${total} Pahina Pa Lamang`,
      req4Label: 'Hakbang 4 (Kinakailangan): Mag-download ng Kahit 1 Buong Tafsir (114 Surah)',
      req4Done: (count) => `Tapos na (${count} Kumpletong Aklat ng 114 Surah)`,
      req4Pending: (max) => `Wala Pang 114-Surah na Aklat (${max}/114)`,
      req6Label: 'Hakbang 6 (Kinakailangan): Mag-scroll Hanggang Pinakababa ng Gabay',
      req6Pending: 'Hindi Pa Nai-scroll sa Pinakababa',
      goToStepBtn: (n) => `Sa Hakbang ${n}`,
      startLockedHint:
        'Awtomatikong bubukas ang button na Simulan ang App kapag natapos na ang lahat ng KINAKAILANGANG hakbang (Hakbang 1, 2, 3, at 4 na may kahit 1 kumpletong 114-surah na tafsir) at nai-scroll mo na hanggang pinakababa ng pahinang ito.',
      startReadyBtn: 'Simulan ang Hafalanku App Ngayon',
      startDisabledBtn: 'Simulan ang App (Kumpletuhin Muna ang mga Kinakailangan)',
    },
  },

  ja: {
    dialogAria: 'Hafalanku 初期セットアップガイド（6ステップ）',
    headerTitle: 'アプリ準備ガイド · 6ステップ',
    freeForeverBadge: '永久100%無料 · 全機能開放',
    mandatoryProgress: (c, total) => `必須ステップ完了: ${c} / ${total}`,
    scrolledDoneShort: '最下部まで確認済み',
    scrolledRequiredShort: '最下部までスクロール必須',
    navAria: '6ステップ準備ガイドナビゲーション',
    chips: {
      step1: '1. ホーム画面追加',
      step2: '2. Gmailログイン',
      step3: '3. オフラインムスハフ',
      step4: '4. タフスィール1冊完了',
      step5: '5. 朗誦音声',
      step6: '6. ガイドと開始',
    },
    freeBannerLead: '初日から100%無料：',
    freeBannerBody:
      'Hafalankuのすべての機能（暗記テスト非表示、類似節ムタシャービハート、30ジュズチェックリスト、毎日のリマインダー、全朗誦者）を料金や試用期限なしで完全無料で利用できます。',
    statusReady: '完了 / 準備OK',
    statusNotReady: '未完了',
    step1: {
      badge: 'ステップ 1 · 必須',
      title: 'アプリをホーム画面に追加',
      desc: 'お使いのブラウザ（Safari、Google Chrome、またはMozilla Firefox）を選び、ネイティブアプリのように全画面で使えるようホーム画面に追加してください。',
      browserTabsAria: '端末のブラウザを選択',
      confirmedBtn: '確認済み：ホーム画面に追加済み（ステップ2へ）',
      confirmBtn: '確認：ホーム画面に追加しました',
    },
    step2: {
      badge: 'ステップ 2 · 必須',
      title: 'まずGmailアカウントでログイン',
      desc: 'Google/Gmailアカウントを連携すると、30ジュズの暗記進捗・メモ・しおりがクラウドに安全に保存され自動同期されます。',
      nextBtn: 'ステップ3へ進む',
    },
    step3: {
      badge: 'ステップ 3 · 必須',
      title: 'マディーナ版ムスハフをオフライン保存（全604ページ）',
      desc: 'QCF V2マディーナ版ムスハフ全604ページのフォントとレイアウトを端末に保存し、オフラインでも瞬時に開けるようにします。',
      readyBadge: (d, total) => `完了 / 準備OK (${d}/${total})`,
      notReadyBadge: (d, total) => `未完了 (${d}/${total})`,
      completeBanner: '全604ページのマディーナ版ムスハフがオフライン対応済み',
      nextBtn: 'ステップ4へ',
    },
    step4: {
      badge: 'ステップ 4 · 必須（全114章の完全版を1冊以上）',
      title: 'タフスィール完全版を最低1冊ダウンロード（全114章）',
      descPrefix: '下のタフスィール／翻訳から1冊選び、全',
      descStrong: '114章',
      descSuffix: 'をすべてダウンロードしてください（1章や1ジュズのみでは完了になりません）。',
      readyBadge: (count) => `完了 / 準備OK（${count}冊完了）`,
      notReadyBadge: (max) => `未完了（${max}/114章）`,
      completeBanner: (count) =>
        `条件達成：全114章のタフスィール完全版 ${count}冊がオフライン保存されました。`,
      nextBtn: 'ステップ5へ',
      partialAlertLead: '未完了：',
      partialAlertBody: (max) =>
        `現在1冊あたり最大 ${max} / 114章のみ保存されています。ステップ4では全114章を含む完全版タフスィールが最低1冊必要です。`,
      emptyAlertLead: '未完了：',
      emptyAlertBody:
        '完全版タフスィールがまだ保存されていません。下から1冊選び、全114章ダウンロードボタンを押してください。',
      selectLabel: '全114章をダウンロードするタフスィールを選択：',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114章)${isComplete ? ' ✓ 完了' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} をダウンロード中 · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} は全114章完了済み`,
      resumeBtn: (kitab, saved) => `${kitab} の全章ダウンロードを再開 (${saved}/114章)`,
      downloadBtn: (kitab) => `完全版1冊をダウンロード：${kitab}（114章）`,
    },
    step5: {
      badge: 'ステップ 5 · 任意 / スキップ可能',
      title: '朗誦音声（ムロッタル）のオフライン保存（任意 · 全朗誦者無料）',
      desc: 'オフライン再生したい朗誦者の音声を無料でダウンロードできます。後で設定する場合はスキップできます。',
      doneBadge: (count) => `保存済み（${count}章）`,
      skippedBadge: 'スキップ済み（次へ進めます）',
      optionalBadge: '任意 / スキップ可能',
      skipBtn: '音声ダウンロードをスキップ · ステップ6（完全ガイド）へ',
    },
    step6: {
      badge: 'ステップ 6 · 最下部までスクロール必須',
      title: '10の無料機能完全ガイド＆アプリ開始ボタン',
      descPrefix:
        '下の10の主要機能と紹介動画をご確認ください。ページ最下部までスクロールすると',
      descStrong: 'アプリを開始',
      descSuffix: 'ボタンが有効になります。',
    },
    checklist: {
      title: 'アプリ開始前の必須チェックリスト',
      allReady: 'すべての条件を達成 · 開始できます',
      pending: '未完了の必須項目があります',
      req1Label: 'ステップ1（必須）：アプリをホーム画面に追加',
      req1Pending: '未確認',
      req2Label: 'ステップ2（必須）：Gmailアカウントでログイン',
      req2Done: (acc) => `${acc} でログイン済み`,
      req2DefaultAccount: 'Googleアカウント',
      req2Pending: '未ログイン',
      req3Label: 'ステップ3（必須）：オフラインムスハフを保存（604ページ）',
      req3Done: '完了（604/604ページ）',
      req3Pending: (d, total) => `現在 ${d}/${total}ページ`,
      req4Label: 'ステップ4（必須）：完全版タフスィールを1冊以上保存（114章）',
      req4Done: (count) => `完了（全114章 ${count}冊）`,
      req4Pending: (max) => `114章完了の本がありません（${max}/114章）`,
      req6Label: 'ステップ6（必須）：完全ガイドを最下部までスクロール',
      req6Pending: '最下部まで未到達',
      goToStepBtn: (n) => `ステップ${n}へ`,
      startLockedHint:
        'すべての必須ステップ（ステップ1・2・3、および全114章タフスィール1冊以上のステップ4）を完了し、このページの最下部までスクロールすると「アプリを開始」ボタンが自動的に有効になります。',
      startReadyBtn: '今すぐ Hafalanku アプリを開始',
      startDisabledBtn: 'アプリを開始（先に必須ステップを完了してください）',
    },
  },

  zh: {
    dialogAria: 'Hafalanku 初始准备指南（6个步骤）',
    headerTitle: '应用准备指南 · 6个步骤',
    freeForeverBadge: '永久100%免费 · 全部功能开放',
    mandatoryProgress: (c, total) => `必填步骤已完成：${c} / ${total} 步`,
    scrolledDoneShort: '已滚动至底部',
    scrolledRequiredShort: '请滚动至页面底部',
    navAria: '6步准备指南导航',
    chips: {
      step1: '1. 添加到主屏幕',
      step2: '2. Gmail 账号',
      step3: '3. 离线古兰经',
      step4: '4. 1本完整注释',
      step5: '5. 诵读音频',
      step6: '6. 指南与开始',
    },
    freeBannerLead: '首日起 100% 免费：',
    freeBannerBody:
      'Hafalanku 的全部功能（背诵隐藏测试、相似经文对照、30卷进度清单、每日提醒与全部国际诵经家）完全免费开放，无任何费用、激活码或试用期限制。',
    statusReady: '已完成 / 就绪',
    statusNotReady: '尚未完成',
    step1: {
      badge: '第 1 步 · 必填',
      title: '将应用添加到主屏幕（Home Screen）',
      desc: '选择您设备的浏览器（Safari、Google Chrome 或 Mozilla Firefox），将应用添加到主屏幕以获得全屏原生应用体验。',
      browserTabsAria: '选择设备浏览器',
      confirmedBtn: '已确认：已添加到主屏幕（前往第 2 步）',
      confirmBtn: '确认：我已将应用添加到主屏幕',
    },
    step2: {
      badge: '第 2 步 · 必填',
      title: '请先登录 Gmail 账号',
      desc: '关联您的 Google/Gmail 账号，将 30 卷背诵进度、相似经文笔记与页面书签安全备份并自动同步至云端。',
      nextBtn: '继续前往第 3 步',
    },
    step3: {
      badge: '第 3 步 · 必填',
      title: '下载离线麦地那版古兰经（共 604 页）',
      desc: '将全部 604 页 QCF V2 麦地那版古兰经字体与排版保存至设备本地，无网络也能瞬间打开。',
      readyBadge: (d, total) => `已完成 / 就绪 (${d}/${total})`,
      notReadyBadge: (d, total) => `尚未完成 (${d}/${total})`,
      completeBanner: '全部 604 页麦地那版古兰经已就绪离线使用',
      nextBtn: '前往第 4 步',
    },
    step4: {
      badge: '第 4 步 · 必填（至少 1 本完整 114 章注释）',
      title: '至少下载 1 本完整古兰经注释/译本（全部 114 章）',
      descPrefix: '在下方任选一本注释或译本，完整下载全部 ',
      descStrong: '114 章',
      descSuffix: '（仅下载单章或单卷不满足要求）。',
      readyBadge: (count) => `已完成 / 就绪（${count} 本完整）`,
      notReadyBadge: (max) => `尚未完成（${max}/114 章）`,
      completeBanner: (count) =>
        `已满足要求：已离线保存 ${count} 本完整注释（114/114 章）。`,
      nextBtn: '前往第 5 步',
      partialAlertLead: '尚未完成：',
      partialAlertBody: (max) =>
        `您目前单本最多仅下载了 ${max} / 114 章。第 4 步要求至少完整下载 1 本包含全部 114 章的注释。`,
      emptyAlertLead: '尚未完成：',
      emptyAlertBody:
        '尚未下载任何完整注释书。请在下方选择一本注释，然后点击下载全部 114 章。',
      selectLabel: '选择要完整下载的注释/译本（114 章）：',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114 章)${isComplete ? ' ✓ 完整' : ''}`,
      downloadingLabel: (kitab, surah) => `正在下载 ${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} 已完整下载（114/114 章）`,
      resumeBtn: (kitab, saved) => `继续完整下载 ${kitab} (${saved}/114 章)`,
      downloadBtn: (kitab) => `下载 1 本完整书：${kitab}（114 章）`,
    },
    step5: {
      badge: '第 5 步 · 可选 / 可跳过',
      title: '下载离线诵读音频（可选 · 全部诵经家免费）',
      desc: '可免费下载喜爱诵经家的音频用于离线收听，或先跳过此步骤以便日后再下载。',
      doneBadge: (count) => `已完成（${count} 章）`,
      skippedBadge: '已跳过（可继续）',
      optionalBadge: '可选 / 可跳过',
      skipBtn: '跳过音频下载 · 前往第 6 步（完整指南）',
    },
    step6: {
      badge: '第 6 步 · 需滚动至页面最底部',
      title: '10 项免费功能完整指南与开始按钮',
      descPrefix:
        '浏览下方 10 项核心功能介绍与演示视频。继续向下滚动至页面最底部即可激活',
      descStrong: '开始使用应用',
      descSuffix: '按钮。',
    },
    checklist: {
      title: '开始使用前的必填条件状态',
      allReady: '所有条件均已满足 · 可以开始',
      pending: '仍有必填步骤尚未完成',
      req1Label: '第 1 步（必填）：将应用添加到主屏幕',
      req1Pending: '尚未确认',
      req2Label: '第 2 步（必填）：登录 Gmail 账号',
      req2Done: (acc) => `已登录：${acc}`,
      req2DefaultAccount: 'Google 账号',
      req2Pending: '尚未登录',
      req3Label: '第 3 步（必填）：下载离线古兰经（604 页）',
      req3Done: '已完成（604/604 页）',
      req3Pending: (d, total) => `当前仅 ${d}/${total} 页`,
      req4Label: '第 4 步（必填）：至少下载 1 本完整注释（114 章）',
      req4Done: (count) => `已完成（${count} 本完整 114 章）`,
      req4Pending: (max) => `尚无完整 114 章注释（${max}/114 章）`,
      req6Label: '第 6 步（必填）：将完整指南滚动至页面最底部',
      req6Pending: '尚未滚动至底部',
      goToStepBtn: (n) => `前往第 ${n} 步`,
      startLockedHint:
        '完成所有必填步骤（第 1、2、3 步以及第 4 步至少 1 本完整 114 章注释）并滚动至本页最底部后，“开始使用应用”按钮将自动启用。',
      startReadyBtn: '立即开始使用 Hafalanku',
      startDisabledBtn: '开始使用应用（请先完成必填步骤）',
    },
  },
};

export function getOnboardingGuideContent(
  lang: AppLanguageCode
): OnboardingGuideContent {
  return CONTENT_BY_LANG[lang] ?? CONTENT_BY_LANG.id;
}
