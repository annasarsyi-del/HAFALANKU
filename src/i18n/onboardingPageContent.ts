import type { AppLanguageCode } from './types';

export interface OnboardingPageLocaleContent {
  dir: 'ltr' | 'rtl';
  dialogAria: string;
  headerTitle: string;
  freeForeverBadge: string;
  mandatorySummary: (done: number) => string;
  scrolledToBottom: string;
  mustScrollToBottom: string;
  navAria: string;
  chips: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    step6: string;
  };
  freeBannerTitle: string;
  freeBannerBody: string;
  statusReady: string;
  statusNotReady: string;
  step1: {
    badge: string;
    title: string;
    desc: string;
    browserTablistAria: string;
    confirmedBtn: string;
    confirmBtn: string;
  };
  step2: {
    badge: string;
    title: string;
    desc: string;
    continueStep3Btn: string;
  };
  step3: {
    badge: string;
    title: string;
    desc: string;
    readyBadge: string;
    notReadyBadge: (downloaded: number, total: number) => string;
    allPagesReady: string;
    continueStep4Btn: string;
  };
  step4: {
    badge: string;
    title: string;
    descBefore: string;
    descStrong: string;
    descAfter: string;
    readyBadge: (count: number) => string;
    notReadyBadge: (maxSurahs: number) => string;
    readyBanner: (count: number) => string;
    continueStep5Btn: string;
    notReadyLabel: string;
    partialWarnBefore: string;
    partialWarnMid: string;
    partialWarnStrong: string;
    partialWarnAfter: string;
    emptyWarnBefore: string;
    emptyWarnStrong: string;
    selectKitabLabel: string;
    optionSurahsSuffix: (saved: number) => string;
    optionCompleteTag: string;
    downloadingKitab: (title: string) => string;
    kitabCompleteBtn: (title: string) => string;
    resumeKitabBtn: (title: string, saved: number) => string;
    downloadKitabBtn: (title: string) => string;
  };
  step5: {
    badge: string;
    title: string;
    desc: string;
    readyBadge: (count: number) => string;
    skippedBadge: string;
    optionalBadge: string;
    skipBtn: string;
  };
  step6: {
    badge: string;
    title: string;
    descBefore: string;
    descStrong: string;
    descAfter: string;
    checklistTitle: string;
    allReadyPill: string;
    missingReqPill: string;
    req1Label: string;
    req1Pending: string;
    req2Label: string;
    req2Ready: (account: string) => string;
    req2FallbackAccount: string;
    req2Pending: string;
    req3Label: string;
    req3Ready: string;
    req3Pending: (downloaded: number, total: number) => string;
    req4Label: string;
    req4Ready: (count: number) => string;
    req4Pending: (maxSurahs: number) => string;
    req6Label: string;
    req6Pending: string;
    goToStepBtn: (stepNum: number) => string;
    lockedNoticeBefore: string;
    lockedNoticeStrongBtn: string;
    lockedNoticeMid: string;
    lockedNoticeStrongReq: string;
    lockedNoticeAfter: string;
    startNowBtn: string;
    startLockedBtn: string;
  };
}

export const ONBOARDING_PAGE_CONTENT: Record<
  AppLanguageCode,
  OnboardingPageLocaleContent
> = {
  id: {
    dir: 'ltr',
    dialogAria: 'Panduan Persiapan Awal Aplikasi Hafalanku (6 Langkah)',
    headerTitle: 'Panduan Persiapan Aplikasi · 6 Langkah',
    freeForeverBadge: '100% Gratis Selamanya · Semua Fitur Terbuka',
    mandatorySummary: (done) => `Syarat Wajib Terpenuhi: ${done} / 4 Langkah`,
    scrolledToBottom: 'Sudah Scroll Sampai Bawah',
    mustScrollToBottom: 'Wajib Scroll Sampai Bawah',
    navAria: 'Daftar 6 Langkah Onboarding',
    chips: {
      step1: '1. Layar Utama',
      step2: '2. Akun Gmail',
      step3: '3. Mushaf Offline',
      step4: '4. 1 Tafsir Lengkap',
      step5: '5. Audio Murottal',
      step6: '6. Panduan & Mulai',
    },
    freeBannerTitle: '100% Gratis Sejak Hari Pertama:',
    freeBannerBody:
      'Seluruh fitur Hafalanku (Sembunyikan Ayat, Ayat Mutasyabihat, Ceklist 30 Juz, Pengingat Harian, dan semua Qari Dunia) terbuka penuh secara gratis tanpa biaya, kode aktivasi, atau batas waktu percobaan.',
    statusReady: 'Sudah Selesai / Siap',
    statusNotReady: 'Belum Memenuhi Syarat',
    step1: {
      badge: 'Langkah 1 · Wajib',
      title: 'Tambahkan Aplikasi ke Layar Utama (Home Screen)',
      desc: 'Pilih browser perangkat Anda (Safari, Google Chrome, atau Mozilla Firefox) dan pasang aplikasi ke layar utama agar tampil penuh layar seperti aplikasi native.',
      browserTablistAria: 'Pilih Browser Perangkat',
      confirmedBtn:
        'Terkonfirmasi: Sudah Ditambahkan ke Layar Utama (Lanjut Langkah 2)',
      confirmBtn: 'Konfirmasi: Saya Sudah Menambahkan ke Layar Utama',
    },
    step2: {
      badge: 'Langkah 2 · Wajib',
      title: 'Masuk Akun Gmail Terlebih Dahulu',
      desc: 'Hubungkan akun Google/Gmail Anda agar seluruh progres hafalan 30 Juz, catatan mutasyabihat, dan markah halaman tersimpan aman di Cloud serta tersinkronisasi otomatis.',
      continueStep3Btn: 'Lanjut ke Langkah 3',
    },
    step3: {
      badge: 'Langkah 3 · Wajib',
      title: 'Unduh Tampilan Mushaf Madinah Offline (604 Halaman)',
      desc: 'Simpan seluruh 604 halaman font & tata letak Mushaf Madinah QCF V2 ke penyimpanan perangkat agar mushaf terbuka instan tanpa koneksi internet.',
      readyBadge: 'Sudah Selesai / Siap (604/604)',
      notReadyBadge: (d, t) => `Belum Memenuhi Syarat (${d}/${t})`,
      allPagesReady: 'Seluruh 604 Halaman Mushaf Madinah Siap Offline',
      continueStep4Btn: 'Lanjut Langkah 4 →',
    },
    step4: {
      badge: 'Langkah 4 · Wajib (Minimal 1 Kitab Lengkap 114 Surat)',
      title: 'Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat Penuh)',
      descBefore: 'Pilih salah satu kitab tafsir/terjemahan di bawah ini dan unduh lengkap seluruh ',
      descStrong: '114 surat',
      descAfter: ' (tidak cukup hanya mengunduh 1 surat atau 1 juz).',
      readyBadge: (c) => `Sudah Selesai / Siap (${c} Kitab Lengkap)`,
      notReadyBadge: (m) => `Belum Memenuhi Syarat (${m}/114 Surat)`,
      readyBanner: (c) =>
        `Syarat Terpenuhi: ${c} Kitab Tafsir Lengkap (114/114 Surat) Sudah Tersimpan Offline.`,
      continueStep5Btn: 'Lanjut Langkah 5 →',
      notReadyLabel: 'Belum Memenuhi Syarat:',
      partialWarnBefore: 'Anda baru mengunduh maksimal ',
      partialWarnMid: ' surat pada satu kitab. Syarat Langkah 4 mewajibkan minimal ',
      partialWarnStrong: '1 kitab tafsir lengkap 114 surat',
      partialWarnAfter: ' (tidak cukup hanya 1 surat atau 1 juz).',
      emptyWarnBefore:
        'Belum ada kitab tafsir lengkap yang diunduh. Pilih kitab tafsir di bawah lalu tekan tombol ',
      emptyWarnStrong: 'Unduh 1 Kitab Lengkap (114 Surat)',
      selectKitabLabel: 'Pilih Kitab Tafsir untuk Diunduh Lengkap (114 Surat):',
      optionSurahsSuffix: (s) => `(${s}/114 Surat)`,
      optionCompleteTag: ' ✓ LENGKAP',
      downloadingKitab: (title) => `Mengunduh ${title}`,
      kitabCompleteBtn: (title) =>
        `Kitab ${title} Sudah Lengkap (114/114 Surat)`,
      resumeKitabBtn: (title, saved) =>
        `Lanjutkan Unduh Lengkap ${title} (${saved}/114 Surat)`,
      downloadKitabBtn: (title) => `Unduh 1 Kitab Lengkap: ${title} (114 Surat)`,
    },
    step5: {
      badge: 'Langkah 5 · Tidak Wajib / Bisa Dilewati',
      title: 'Unduh Audio Murottal Offline (Opsional · Semua Qari Gratis)',
      desc: 'Pilih dan unduh audio tilawah dari seluruh Qari pilihan secara gratis untuk pemutaran murottal offline tanpa kuota internet, atau lewati langkah ini jika ingin mengunduhnya nanti.',
      readyBadge: (c) => `Sudah Selesai (${c} Surat)`,
      skippedBadge: 'Dilewati (Siap Lanjut)',
      optionalBadge: 'Opsional / Bisa Dilewati',
      skipBtn: 'Lewati Unduh Audio · Lanjut ke Langkah 6 (Panduan Lengkap)',
    },
    step6: {
      badge: 'Langkah 6 · Wajib Scroll Sampai Bawah',
      title: 'Panduan Lengkap 10 Fitur Gratis & Tombol Mulai Aplikasi',
      descBefore:
        'Pelajari ringkasan 10 fitur utama dan video panduan di bawah ini. Gulir (scroll) terus hingga bagian paling bawah halaman untuk mengaktifkan tombol ',
      descStrong: 'Mulai Aplikasi',
      descAfter: '.',
      checklistTitle: 'Status Syarat Wajib Sebelum Mulai Aplikasi',
      allReadyPill: 'Semua Syarat Terpenuhi · Siap Mulai',
      missingReqPill: 'Masih Ada Syarat Wajib Belum Terpenuhi',
      req1Label: 'Langkah 1 (Wajib): Tambahkan Aplikasi ke Layar Utama',
      req1Pending: 'Belum Dikonfirmasi',
      req2Label: 'Langkah 2 (Wajib): Masuk Akun Gmail Terlebih Dahulu',
      req2Ready: (acc) => `Masuk sebagai ${acc}`,
      req2FallbackAccount: 'Akun Google',
      req2Pending: 'Belum Masuk Akun Gmail',
      req3Label:
        'Langkah 3 (Wajib): Unduh Tampilan Mushaf Offline (604 Halaman)',
      req3Ready: 'Sudah Selesai (604/604 Halaman)',
      req3Pending: (d, t) => `Baru ${d}/${t} Halaman`,
      req4Label:
        'Langkah 4 (Wajib): Unduh Minimal 1 Kitab Tafsir Lengkap (114 Surat)',
      req4Ready: (c) => `Sudah Selesai (${c} Kitab Lengkap 114 Surat)`,
      req4Pending: (m) => `Belum Ada Kitab 114 Surat (${m}/114 Surat)`,
      req6Label: 'Langkah 6 (Wajib): Scroll Panduan Lengkap Sampai Paling Bawah',
      req6Pending: 'Belum Scroll Sampai Paling Bawah',
      goToStepBtn: (n) => `Ke Langkah ${n}`,
      lockedNoticeBefore: 'Tombol ',
      lockedNoticeStrongBtn: 'Mulai Aplikasi',
      lockedNoticeMid: ' akan aktif secara otomatis setelah seluruh langkah ',
      lockedNoticeStrongReq: 'WAJIB',
      lockedNoticeAfter:
        ' (Langkah 1, Langkah 2, Langkah 3, dan Langkah 4 minimal 1 tafsir lengkap 114 surat) terpenuhi dan Anda telah menggulir hingga bagian paling bawah halaman ini.',
      startNowBtn: 'Mulai Aplikasi Hafalanku Sekarang',
      startLockedBtn: 'Mulai Aplikasi (Lengkapi Syarat Wajib Terlebih Dahulu)',
    },
  },

  en: {
    dir: 'ltr',
    dialogAria: 'Hafalanku App Setup Guide (6 Steps)',
    headerTitle: 'App Setup Guide · 6 Steps',
    freeForeverBadge: '100% Free Forever · All Features Unlocked',
    mandatorySummary: (done) => `Required Steps Completed: ${done} / 4 Steps`,
    scrolledToBottom: 'Scrolled to Bottom',
    mustScrollToBottom: 'Scroll to Bottom Required',
    navAria: '6 Onboarding Steps Navigation',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Gmail Account',
      step3: '3. Offline Mushaf',
      step4: '4. 1 Full Tafsir',
      step5: '5. Murottal Audio',
      step6: '6. Guide & Start',
    },
    freeBannerTitle: '100% Free From Day One:',
    freeBannerBody:
      'All Hafalanku features (Hide Verses, Mutasyabihat Verses, 30-Juz Checklist, Daily Reminders, and all World Reciters) are completely free with no fees, activation codes, or trial limits.',
    statusReady: 'Completed / Ready',
    statusNotReady: 'Not Completed Yet',
    step1: {
      badge: 'Step 1 · Required',
      title: 'Add App to Home Screen',
      desc: 'Select your device browser (Safari, Google Chrome, or Mozilla Firefox) and add the app to your home screen for a full-screen native app experience.',
      browserTablistAria: 'Select Device Browser',
      confirmedBtn: 'Confirmed: Added to Home Screen (Continue to Step 2)',
      confirmBtn: 'Confirm: I Have Added It to My Home Screen',
    },
    step2: {
      badge: 'Step 2 · Required',
      title: 'Sign In with Your Gmail Account First',
      desc: 'Connect your Google/Gmail account so all 30-Juz memorization progress, mutasyabihat notes, and page bookmarks are safely backed up and synced in the cloud.',
      continueStep3Btn: 'Continue to Step 3',
    },
    step3: {
      badge: 'Step 3 · Required',
      title: 'Download Offline Madinah Mushaf (604 Pages)',
      desc: 'Save all 604 pages of QCF V2 Madinah Mushaf fonts and layouts to your device so the Mushaf opens instantly without an internet connection.',
      readyBadge: 'Completed / Ready (604/604)',
      notReadyBadge: (d, t) => `Not Completed (${d}/${t})`,
      allPagesReady: 'All 604 Madinah Mushaf Pages Ready Offline',
      continueStep4Btn: 'Continue to Step 4 →',
    },
    step4: {
      badge: 'Step 4 · Required (At Least 1 Complete 114-Surah Book)',
      title: 'Download At Least 1 Complete Tafsir Book (All 114 Surahs)',
      descBefore: 'Choose one tafsir/translation book below and download all ',
      descStrong: '114 surahs',
      descAfter: ' completely (downloading only 1 surah or 1 juz is not enough).',
      readyBadge: (c) => `Completed / Ready (${c} Complete Book${c > 1 ? 's' : ''})`,
      notReadyBadge: (m) => `Not Completed (${m}/114 Surahs)`,
      readyBanner: (c) =>
        `Requirement Met: ${c} Complete Tafsir Book${c > 1 ? 's' : ''} (114/114 Surahs) Saved Offline.`,
      continueStep5Btn: 'Continue to Step 5 →',
      notReadyLabel: 'Requirement Not Met:',
      partialWarnBefore: 'You have downloaded at most ',
      partialWarnMid: ' surahs for a single book. Step 4 requires at least ',
      partialWarnStrong: '1 complete 114-surah tafsir book',
      partialWarnAfter: ' (1 surah or 1 juz alone is not enough).',
      emptyWarnBefore:
        'No complete tafsir book downloaded yet. Choose a tafsir book below and tap ',
      emptyWarnStrong: 'Download 1 Complete Book (114 Surahs)',
      selectKitabLabel: 'Choose a Tafsir Book to Download Completely (114 Surahs):',
      optionSurahsSuffix: (s) => `(${s}/114 Surahs)`,
      optionCompleteTag: ' ✓ COMPLETE',
      downloadingKitab: (title) => `Downloading ${title}`,
      kitabCompleteBtn: (title) => `${title} is Complete (114/114 Surahs)`,
      resumeKitabBtn: (title, saved) =>
        `Resume Full Download: ${title} (${saved}/114 Surahs)`,
      downloadKitabBtn: (title) => `Download 1 Complete Book: ${title} (114 Surahs)`,
    },
    step5: {
      badge: 'Step 5 · Optional / Skippable',
      title: 'Download Offline Murottal Audio (Optional · All Reciters Free)',
      desc: 'Select and download Quran recitation audio from all featured reciters for free offline listening, or skip this step if you prefer to download later.',
      readyBadge: (c) => `Completed (${c} Surahs)`,
      skippedBadge: 'Skipped (Ready)',
      optionalBadge: 'Optional / Skippable',
      skipBtn: 'Skip Audio Download · Continue to Step 6 (Full Guide)',
    },
    step6: {
      badge: 'Step 6 · Scroll to Bottom Required',
      title: 'Complete Guide to 10 Free Features & Start App Button',
      descBefore:
        'Explore the 10 key features and video guide below. Scroll all the way to the very bottom of this page to enable the ',
      descStrong: 'Start App',
      descAfter: ' button.',
      checklistTitle: 'Required Setup Checklist Before Starting',
      allReadyPill: 'All Requirements Met · Ready to Start',
      missingReqPill: 'Some Required Steps Are Incomplete',
      req1Label: 'Step 1 (Required): Add App to Home Screen',
      req1Pending: 'Not Confirmed Yet',
      req2Label: 'Step 2 (Required): Sign In with Gmail Account',
      req2Ready: (acc) => `Signed in as ${acc}`,
      req2FallbackAccount: 'Google Account',
      req2Pending: 'Not Signed In Yet',
      req3Label: 'Step 3 (Required): Download Offline Mushaf (604 Pages)',
      req3Ready: 'Completed (604/604 Pages)',
      req3Pending: (d, t) => `${d}/${t} Pages So Far`,
      req4Label: 'Step 4 (Required): Download At Least 1 Complete Tafsir (114 Surahs)',
      req4Ready: (c) => `Completed (${c} Complete 114-Surah Book${c > 1 ? 's' : ''})`,
      req4Pending: (m) => `No Complete 114-Surah Book (${m}/114 Surahs)`,
      req6Label: 'Step 6 (Required): Scroll Full Guide to the Very Bottom',
      req6Pending: 'Not Scrolled to Bottom Yet',
      goToStepBtn: (n) => `Go to Step ${n}`,
      lockedNoticeBefore: 'The ',
      lockedNoticeStrongBtn: 'Start App',
      lockedNoticeMid: ' button activates automatically once all ',
      lockedNoticeStrongReq: 'REQUIRED',
      lockedNoticeAfter:
        ' steps (Step 1, Step 2, Step 3, and Step 4 with at least 1 complete 114-surah tafsir) are completed and you have scrolled to the bottom of this page.',
      startNowBtn: 'Start Hafalanku App Now',
      startLockedBtn: 'Start App (Complete Required Steps First)',
    },
  },

  ar: {
    dir: 'rtl',
    dialogAria: 'دليل إعداد تطبيق حفظي (٦ خطوات)',
    headerTitle: 'دليل إعداد التطبيق · ٦ خطوات',
    freeForeverBadge: 'مجاني ١٠٠٪ للأبد · جميع الميزات مفتوحة',
    mandatorySummary: (done) => `الخطوات الإلزامية المكتملة: ${done} / ٤ خطوات`,
    scrolledToBottom: 'تم التمرير إلى الأسفل',
    mustScrollToBottom: 'يجب التمرير إلى الأسفل',
    navAria: 'قائمة الخطوات الست للإعداد',
    chips: {
      step1: '١. الشاشة الرئيسية',
      step2: '٢. حساب Gmail',
      step3: '٣. المصحف دون إنترنت',
      step4: '٤. تفسير كامل',
      step5: '٥. التلاوة الصوتية',
      step6: '٦. الدليل والبدء',
    },
    freeBannerTitle: 'مجاني ١٠٠٪ منذ اليوم الأول:',
    freeBannerBody:
      'جميع ميزات التطبيق (إخفاء الآيات، المتشابهات، متابعة ٣٠ جزءاً، التذكير اليومي، وجميع القراء) متاحة مجاناً بالكامل دون رسوم أو رموز تفعيل أو فترة تجريبية.',
    statusReady: 'مكتمل / جاهز',
    statusNotReady: 'غير مكتمل بعد',
    step1: {
      badge: 'الخطوة ١ · إلزامي',
      title: 'إضافة التطبيق إلى الشاشة الرئيسية',
      desc: 'اختر متصفح جهازك (Safari أو Google Chrome أو Mozilla Firefox) وأضف التطبيق إلى الشاشة الرئيسية ليعمل بملء الشاشة كتطبيق أصلي.',
      browserTablistAria: 'اختر متصفح الجهاز',
      confirmedBtn: 'تم التأكيد: أُضيف إلى الشاشة الرئيسية (الانتقال للخطوة ٢)',
      confirmBtn: 'تأكيد: لقد أضفت التطبيق إلى الشاشة الرئيسية',
    },
    step2: {
      badge: 'الخطوة ٢ · إلزامي',
      title: 'تسجيل الدخول بحساب Gmail أولاً',
      desc: 'اربط حساب Google/Gmail لحفظ تقدم حفظك للقرآن الكريم كاملاً وملاحظات المتشابهات والإشارات المرجعية ومزامنتها تلقائياً في السحابة.',
      continueStep3Btn: 'الانتقال إلى الخطوة ٣',
    },
    step3: {
      badge: 'الخطوة ٣ · إلزامي',
      title: 'تنزيل مصحف المدينة دون إنترنت (٦٠٤ صفحات)',
      desc: 'احفظ جميع صفحات مصحف المدينة (٦٠٤ صفحات) بخط QCF V2 على جهازك ليفتح المصحف فوراً دون الحاجة إلى اتصال بالإنترنت.',
      readyBadge: 'مكتمل / جاهز (604/604)',
      notReadyBadge: (d, t) => `غير مكتمل (${d}/${t})`,
      allPagesReady: 'جميع صفحات مصحف المدينة (٦٠٤) جاهزة دون إنترنت',
      continueStep4Btn: 'الانتقال للخطوة ٤ ←',
    },
    step4: {
      badge: 'الخطوة ٤ · إلزامي (كتاب تفسير كامل ١١٤ سورة على الأقل)',
      title: 'تنزيل كتاب تفسير كامل واحد على الأقل (١١٤ سورة)',
      descBefore: 'اختر أحد كتب التفسير أو الترجمة أدناه ونزّل جميع ',
      descStrong: '١١٤ سورة',
      descAfter: ' بالكامل (لا يكفي تنزيل سورة واحدة أو جزء واحد فقط).',
      readyBadge: (c) => `مكتمل / جاهز (${c} كتاب كامل)`,
      notReadyBadge: (m) => `غير مكتمل (${m}/114 سورة)`,
      readyBanner: (c) =>
        `تم استيفاء الشرط: ${c} كتاب تفسير كامل (114/114 سورة) محفوظ دون إنترنت.`,
      continueStep5Btn: 'الانتقال للخطوة ٥ ←',
      notReadyLabel: 'لم يتم استيفاء الشرط:',
      partialWarnBefore: 'لقد نزّلت بحد أقصى ',
      partialWarnMid: ' سورة لكتاب واحد. تشترط الخطوة ٤ على الأقل ',
      partialWarnStrong: 'كتاب تفسير كامل (١١٤ سورة)',
      partialWarnAfter: ' (لا يكفي تنزيل سورة أو جزء واحد فقط).',
      emptyWarnBefore:
        'لم يتم تنزيل أي كتاب تفسير كامل بعد. اختر كتاباً أدناه ثم اضغط ',
      emptyWarnStrong: 'تنزيل كتاب كامل (١١٤ سورة)',
      selectKitabLabel: 'اختر كتاب التفسير لتنزيله بالكامل (١١٤ سورة):',
      optionSurahsSuffix: (s) => `(${s}/114 سورة)`,
      optionCompleteTag: ' ✓ مكتمل',
      downloadingKitab: (title) => `جارٍ تنزيل ${title}`,
      kitabCompleteBtn: (title) => `كتاب ${title} مكتمل (114/114 سورة)`,
      resumeKitabBtn: (title, saved) =>
        `متابعة تنزيل ${title} بالكامل (${saved}/114 سورة)`,
      downloadKitabBtn: (title) => `تنزيل كتاب كامل: ${title} (١١٤ سورة)`,
    },
    step5: {
      badge: 'الخطوة ٥ · اختياري / يمكن التخطي',
      title: 'تنزيل التلاوة الصوتية دون إنترنت (اختياري · جميع القراء مجاناً)',
      desc: 'اختر القارئ ونزّل التلاوة الصوتية مجاناً للاستماع دون إنترنت، أو تخطَّ هذه الخطوة للتنزيل لاحقاً.',
      readyBadge: (c) => `مكتمل (${c} سورة)`,
      skippedBadge: 'تم التخطي (جاهز)',
      optionalBadge: 'اختياري / يمكن التخطي',
      skipBtn: 'تخطي تنزيل الصوت · الانتقال إلى الخطوة ٦ (الدليل الكامل)',
    },
    step6: {
      badge: 'الخطوة ٦ · يجب التمرير إلى الأسفل',
      title: 'الدليل الكامل لـ ١٠ ميزات مجانية وزر بدء التطبيق',
      descBefore:
        'تعرّف على أهم ١٠ ميزات وفيديو الشرح أدناه. مرّر الصفحة حتى النهاية لتفعيل زر ',
      descStrong: 'بدء التطبيق',
      descAfter: '.',
      checklistTitle: 'حالة المتطلبات الإلزامية قبل بدء التطبيق',
      allReadyPill: 'جميع المتطلبات مكتملة · جاهز للبدء',
      missingReqPill: 'لا تزال هناك متطلبات إلزامية غير مكتملة',
      req1Label: 'الخطوة ١ (إلزامي): إضافة التطبيق إلى الشاشة الرئيسية',
      req1Pending: 'لم يتم التأكيد بعد',
      req2Label: 'الخطوة ٢ (إلزامي): تسجيل الدخول بحساب Gmail',
      req2Ready: (acc) => `تم الدخول باسم ${acc}`,
      req2FallbackAccount: 'حساب Google',
      req2Pending: 'لم يتم تسجيل الدخول بعد',
      req3Label: 'الخطوة ٣ (إلزامي): تنزيل المصحف دون إنترنت (٦٠٤ صفحات)',
      req3Ready: 'مكتمل (604/604 صفحة)',
      req3Pending: (d, t) => `تم تنزيل ${d}/${t} صفحة فقط`,
      req4Label: 'الخطوة ٤ (إلزامي): تنزيل كتاب تفسير كامل واحد على الأقل (١١٤ سورة)',
      req4Ready: (c) => `مكتمل (${c} كتاب كامل ١١٤ سورة)`,
      req4Pending: (m) => `لا يوجد كتاب كامل (${m}/114 سورة)`,
      req6Label: 'الخطوة ٦ (إلزامي): التمرير حتى أسفل الدليل الكامل',
      req6Pending: 'لم يتم التمرير إلى الأسفل بعد',
      goToStepBtn: (n) => `إلى الخطوة ${n}`,
      lockedNoticeBefore: 'سيتم تفعيل زر ',
      lockedNoticeStrongBtn: 'بدء التطبيق',
      lockedNoticeMid: ' تلقائياً بعد إكمال جميع الخطوات ',
      lockedNoticeStrongReq: 'الإلزامية',
      lockedNoticeAfter:
        ' (الخطوات ١ و٢ و٣ والخطوة ٤ بكتاب تفسير كامل ١١٤ سورة على الأقل) والتمرير إلى أسفل هذه الصفحة.',
      startNowBtn: 'ابدأ تطبيق Hafalanku الآن',
      startLockedBtn: 'بدء التطبيق (أكمل المتطلبات الإلزامية أولاً)',
    },
  },

  ms: {
    dir: 'ltr',
    dialogAria: 'Panduan Persediaan Awal Aplikasi Hafalanku (6 Langkah)',
    headerTitle: 'Panduan Persediaan Aplikasi · 6 Langkah',
    freeForeverBadge: '100% Percuma Selamanya · Semua Ciri Terbuka',
    mandatorySummary: (done) => `Syarat Wajib Dipenuhi: ${done} / 4 Langkah`,
    scrolledToBottom: 'Sudah Tatal ke Bawah',
    mustScrollToBottom: 'Wajib Tatal ke Bawah',
    navAria: 'Senarai 6 Langkah Persediaan',
    chips: {
      step1: '1. Skrin Utama',
      step2: '2. Akaun Gmail',
      step3: '3. Mushaf Luar Talian',
      step4: '4. 1 Tafsir Lengkap',
      step5: '5. Audio Murottal',
      step6: '6. Panduan & Mula',
    },
    freeBannerTitle: '100% Percuma Dari Hari Pertama:',
    freeBannerBody:
      'Semua ciri Hafalanku (Sembunyikan Ayat, Ayat Mutasyabihat, Senarai Semak 30 Juz, Peringatan Harian, dan semua Qari Dunia) terbuka penuh secara percuma tanpa bayaran atau had percubaan.',
    statusReady: 'Selesai / Sedia',
    statusNotReady: 'Belum Memenuhi Syarat',
    step1: {
      badge: 'Langkah 1 · Wajib',
      title: 'Tambah Aplikasi ke Skrin Utama (Home Screen)',
      desc: 'Pilih pelayar peranti anda (Safari, Google Chrome, atau Mozilla Firefox) dan pasang aplikasi ke skrin utama untuk paparan skrin penuh seperti aplikasi asli.',
      browserTablistAria: 'Pilih Pelayar Peranti',
      confirmedBtn:
        'Disahkan: Sudah Ditambah ke Skrin Utama (Terus ke Langkah 2)',
      confirmBtn: 'Sahkan: Saya Sudah Menambah ke Skrin Utama',
    },
    step2: {
      badge: 'Langkah 2 · Wajib',
      title: 'Log Masuk Akaun Gmail Terlebih Dahulu',
      desc: 'Sambungkan akaun Google/Gmail anda supaya semua kemajuan hafalan 30 Juz, nota mutasyabihat, dan penanda halaman disimpan selamat di awan dan disegerakkan secara automatik.',
      continueStep3Btn: 'Terus ke Langkah 3',
    },
    step3: {
      badge: 'Langkah 3 · Wajib',
      title: 'Muat Turun Mushaf Madinah Luar Talian (604 Halaman)',
      desc: 'Simpan semua 604 halaman fon & susun atur Mushaf Madinah QCF V2 ke peranti anda supaya mushaf dibuka serta-merta tanpa internet.',
      readyBadge: 'Selesai / Sedia (604/604)',
      notReadyBadge: (d, t) => `Belum Memenuhi Syarat (${d}/${t})`,
      allPagesReady: 'Semua 604 Halaman Mushaf Madinah Sedia Luar Talian',
      continueStep4Btn: 'Terus Langkah 4 →',
    },
    step4: {
      badge: 'Langkah 4 · Wajib (Sekurang-kurangnya 1 Kitab Lengkap 114 Surah)',
      title: 'Muat Turun Sekurang-kurangnya 1 Kitab Tafsir Lengkap (114 Surah)',
      descBefore: 'Pilih satu kitab tafsir/terjemahan di bawah dan muat turun kesemua ',
      descStrong: '114 surah',
      descAfter: ' (tidak memadai memuat turun 1 surah atau 1 juz sahaja).',
      readyBadge: (c) => `Selesai / Sedia (${c} Kitab Lengkap)`,
      notReadyBadge: (m) => `Belum Memenuhi Syarat (${m}/114 Surah)`,
      readyBanner: (c) =>
        `Syarat Dipenuhi: ${c} Kitab Tafsir Lengkap (114/114 Surah) Disimpan Luar Talian.`,
      continueStep5Btn: 'Terus Langkah 5 →',
      notReadyLabel: 'Belum Memenuhi Syarat:',
      partialWarnBefore: 'Anda baru memuat turun maksimum ',
      partialWarnMid: ' surah bagi satu kitab. Langkah 4 mewajibkan sekurang-kurangnya ',
      partialWarnStrong: '1 kitab tafsir lengkap 114 surah',
      partialWarnAfter: ' (tidak memadai 1 surah atau 1 juz sahaja).',
      emptyWarnBefore:
        'Belum ada kitab tafsir lengkap dimuat turun. Pilih kitab di bawah lalu tekan ',
      emptyWarnStrong: 'Muat Turun 1 Kitab Lengkap (114 Surah)',
      selectKitabLabel: 'Pilih Kitab Tafsir untuk Dimuat Turun Lengkap (114 Surah):',
      optionSurahsSuffix: (s) => `(${s}/114 Surah)`,
      optionCompleteTag: ' ✓ LENGKAP',
      downloadingKitab: (title) => `Memuat turun ${title}`,
      kitabCompleteBtn: (title) => `Kitab ${title} Sudah Lengkap (114/114 Surah)`,
      resumeKitabBtn: (title, saved) =>
        `Sambung Muat Turun ${title} (${saved}/114 Surah)`,
      downloadKitabBtn: (title) =>
        `Muat Turun 1 Kitab Lengkap: ${title} (114 Surah)`,
    },
    step5: {
      badge: 'Langkah 5 · Pilihan / Boleh Dilangkau',
      title: 'Muat Turun Audio Murottal Luar Talian (Pilihan · Semua Qari Percuma)',
      desc: 'Pilih dan muat turun bacaan audio daripada semua Qari pilihan secara percuma untuk mainan luar talian, atau langkau langkah ini untuk muat turun kemudian.',
      readyBadge: (c) => `Selesai (${c} Surah)`,
      skippedBadge: 'Dilangkau (Sedia)',
      optionalBadge: 'Pilihan / Boleh Dilangkau',
      skipBtn: 'Langkau Audio · Terus ke Langkah 6 (Panduan Lengkap)',
    },
    step6: {
      badge: 'Langkah 6 · Wajib Tatal ke Bawah',
      title: 'Panduan Lengkap 10 Ciri Percuma & Butang Mula Aplikasi',
      descBefore:
        'Pelajari ringkasan 10 ciri utama dan video panduan di bawah. Tatal sehingga bahagian paling bawah halaman untuk mengaktifkan butang ',
      descStrong: 'Mula Aplikasi',
      descAfter: '.',
      checklistTitle: 'Status Syarat Wajib Sebelum Mula Aplikasi',
      allReadyPill: 'Semua Syarat Dipenuhi · Sedia Mula',
      missingReqPill: 'Masih Ada Syarat Wajib Belum Dipenuhi',
      req1Label: 'Langkah 1 (Wajib): Tambah Aplikasi ke Skrin Utama',
      req1Pending: 'Belum Disahkan',
      req2Label: 'Langkah 2 (Wajib): Log Masuk Akaun Gmail',
      req2Ready: (acc) => `Log masuk sebagai ${acc}`,
      req2FallbackAccount: 'Akaun Google',
      req2Pending: 'Belum Log Masuk Gmail',
      req3Label: 'Langkah 3 (Wajib): Muat Turun Mushaf Luar Talian (604 Halaman)',
      req3Ready: 'Selesai (604/604 Halaman)',
      req3Pending: (d, t) => `Baru ${d}/${t} Halaman`,
      req4Label:
        'Langkah 4 (Wajib): Muat Turun Sekurang-kurangnya 1 Tafsir Lengkap (114 Surah)',
      req4Ready: (c) => `Selesai (${c} Kitab Lengkap 114 Surah)`,
      req4Pending: (m) => `Belum Ada Kitab 114 Surah (${m}/114 Surah)`,
      req6Label: 'Langkah 6 (Wajib): Tatal Panduan Lengkap ke Bawah',
      req6Pending: 'Belum Tatal ke Bawah',
      goToStepBtn: (n) => `Ke Langkah ${n}`,
      lockedNoticeBefore: 'Butang ',
      lockedNoticeStrongBtn: 'Mula Aplikasi',
      lockedNoticeMid: ' akan aktif secara automatik selepas semua langkah ',
      lockedNoticeStrongReq: 'WAJIB',
      lockedNoticeAfter:
        ' (Langkah 1, 2, 3, dan Langkah 4 sekurang-kurangnya 1 tafsir lengkap 114 surah) dipenuhi dan anda telah menatal ke bawah halaman ini.',
      startNowBtn: 'Mula Aplikasi Hafalanku Sekarang',
      startLockedBtn: 'Mula Aplikasi (Lengkapkan Syarat Wajib Dahulu)',
    },
  },

  fr: {
    dir: 'ltr',
    dialogAria: "Guide de configuration de l'application Hafalanku (6 étapes)",
    headerTitle: "Guide de configuration · 6 étapes",
    freeForeverBadge: '100% Gratuit pour toujours · Toutes les fonctions débloquées',
    mandatorySummary: (done) => `Étapes obligatoires : ${done} / 4`,
    scrolledToBottom: 'Défilement jusqu’en bas effectué',
    mustScrollToBottom: 'Faites défiler jusqu’en bas',
    navAria: 'Navigation des 6 étapes',
    chips: {
      step1: '1. Écran d’accueil',
      step2: '2. Compte Gmail',
      step3: '3. Mushaf hors ligne',
      step4: '4. 1 Tafsir complet',
      step5: '5. Audio Murottal',
      step6: '6. Guide & Démarrer',
    },
    freeBannerTitle: '100% Gratuit dès le premier jour :',
    freeBannerBody:
      'Toutes les fonctionnalités de Hafalanku (Masquer les versets, Mutasyabihat, Suivi 30 Juz, Rappels quotidiens et tous les récitateurs) sont entièrement gratuites sans abonnement ni limite.',
    statusReady: 'Terminé / Prêt',
    statusNotReady: 'Non terminé',
    step1: {
      badge: 'Étape 1 · Obligatoire',
      title: "Ajouter l'application à l'écran d'accueil",
      desc: "Choisissez votre navigateur (Safari, Google Chrome ou Mozilla Firefox) et ajoutez l'application à votre écran d'accueil pour un affichage plein écran.",
      browserTablistAria: 'Choisir le navigateur',
      confirmedBtn: "Confirmé : Ajouté à l'écran d'accueil (Passer à l'étape 2)",
      confirmBtn: "Confirmer : J'ai ajouté l'application à l'écran d'accueil",
    },
    step2: {
      badge: 'Étape 2 · Obligatoire',
      title: "Connectez-vous d'abord avec votre compte Gmail",
      desc: 'Associez votre compte Google/Gmail pour sauvegarder et synchroniser automatiquement votre progression des 30 Juz, vos notes et vos marque-pages dans le cloud.',
      continueStep3Btn: "Passer à l'étape 3",
    },
    step3: {
      badge: 'Étape 3 · Obligatoire',
      title: 'Télécharger le Mushaf de Médine hors ligne (604 pages)',
      desc: 'Enregistrez les 604 pages QCF V2 du Mushaf de Médine sur votre appareil pour une ouverture instantanée sans connexion Internet.',
      readyBadge: 'Terminé / Prêt (604/604)',
      notReadyBadge: (d, t) => `Non terminé (${d}/${t})`,
      allPagesReady: 'Les 604 pages du Mushaf de Médine sont prêtes hors ligne',
      continueStep4Btn: "Passer à l'étape 4 →",
    },
    step4: {
      badge: 'Étape 4 · Obligatoire (Au moins 1 Tafsir complet de 114 sourates)',
      title: 'Télécharger au moins 1 livre de Tafsir complet (114 sourates)',
      descBefore: 'Choisissez un livre de tafsir/traduction ci-dessous et téléchargez les ',
      descStrong: '114 sourates',
      descAfter: ' complètes (1 sourate ou 1 juz ne suffit pas).',
      readyBadge: (c) => `Terminé / Prêt (${c} livre${c > 1 ? 's' : ''} complet${c > 1 ? 's' : ''})`,
      notReadyBadge: (m) => `Non terminé (${m}/114 sourates)`,
      readyBanner: (c) =>
        `Condition remplie : ${c} livre(s) de Tafsir complet(s) (114/114 sourates) enregistré(s) hors ligne.`,
      continueStep5Btn: "Passer à l'étape 5 →",
      notReadyLabel: 'Condition non remplie :',
      partialWarnBefore: 'Vous avez téléchargé au maximum ',
      partialWarnMid: " sourates pour un livre. L'étape 4 exige au moins ",
      partialWarnStrong: '1 tafsir complet de 114 sourates',
      partialWarnAfter: ' (1 sourate ou 1 juz ne suffit pas).',
      emptyWarnBefore:
        'Aucun tafsir complet téléchargé. Choisissez un livre ci-dessous puis appuyez sur ',
      emptyWarnStrong: 'Télécharger 1 livre complet (114 sourates)',
      selectKitabLabel: 'Choisir un Tafsir à télécharger entièrement (114 sourates) :',
      optionSurahsSuffix: (s) => `(${s}/114 sourates)`,
      optionCompleteTag: ' ✓ COMPLET',
      downloadingKitab: (title) => `Téléchargement de ${title}`,
      kitabCompleteBtn: (title) => `${title} est complet (114/114 sourates)`,
      resumeKitabBtn: (title, saved) =>
        `Reprendre le téléchargement : ${title} (${saved}/114 sourates)`,
      downloadKitabBtn: (title) => `Télécharger le livre complet : ${title} (114 sourates)`,
    },
    step5: {
      badge: 'Étape 5 · Facultatif / Ignorable',
      title: 'Télécharger les récitations audio hors ligne (Facultatif · Gratuit)',
      desc: 'Téléchargez gratuitement les récitations des récitateurs de votre choix pour écouter hors ligne, ou ignorez cette étape pour plus tard.',
      readyBadge: (c) => `Terminé (${c} sourates)`,
      skippedBadge: 'Ignoré (Prêt)',
      optionalBadge: 'Facultatif',
      skipBtn: "Ignorer l'audio · Passer à l'étape 6 (Guide complet)",
    },
    step6: {
      badge: 'Étape 6 · Faire défiler jusqu’en bas',
      title: 'Guide complet des 10 fonctions gratuites & Bouton Démarrer',
      descBefore:
        'Découvrez les 10 fonctionnalités clés et la vidéo ci-dessous. Faites défiler jusqu’au bas de la page pour activer le bouton ',
      descStrong: "Démarrer l'application",
      descAfter: '.',
      checklistTitle: 'Vérification des étapes obligatoires avant de démarrer',
      allReadyPill: 'Tout est prêt · Vous pouvez démarrer',
      missingReqPill: 'Des étapes obligatoires restent incomplètes',
      req1Label: "Étape 1 (Obligatoire) : Ajouter à l'écran d'accueil",
      req1Pending: 'Non confirmé',
      req2Label: 'Étape 2 (Obligatoire) : Connexion au compte Gmail',
      req2Ready: (acc) => `Connecté : ${acc}`,
      req2FallbackAccount: 'Compte Google',
      req2Pending: 'Non connecté',
      req3Label: 'Étape 3 (Obligatoire) : Télécharger le Mushaf hors ligne (604 pages)',
      req3Ready: 'Terminé (604/604 pages)',
      req3Pending: (d, t) => `${d}/${t} pages téléchargées`,
      req4Label: 'Étape 4 (Obligatoire) : Télécharger au moins 1 Tafsir complet (114 sourates)',
      req4Ready: (c) => `Terminé (${c} livre(s) complet(s))`,
      req4Pending: (m) => `Aucun livre complet (${m}/114 sourates)`,
      req6Label: 'Étape 6 (Obligatoire) : Faire défiler le guide jusqu’en bas',
      req6Pending: 'Pas encore en bas de page',
      goToStepBtn: (n) => `Aller à l'étape ${n}`,
      lockedNoticeBefore: 'Le bouton ',
      lockedNoticeStrongBtn: "Démarrer l'application",
      lockedNoticeMid: " s'activera automatiquement une fois toutes les étapes ",
      lockedNoticeStrongReq: 'OBLIGATOIRES',
      lockedNoticeAfter:
        ' (Étapes 1, 2, 3 et Étape 4 avec au moins 1 tafsir complet de 114 sourates) terminées et le défilement effectué jusqu’en bas.',
      startNowBtn: "Démarrer l'application Hafalanku",
      startLockedBtn: "Démarrer (Complétez d'abord les étapes obligatoires)",
    },
  },

  th: {
    dir: 'ltr',
    dialogAria: 'คู่มือการตั้งค่าแอป Hafalanku (6 ขั้นตอน)',
    headerTitle: 'คู่มือเตรียมความพร้อมแอป · 6 ขั้นตอน',
    freeForeverBadge: 'ฟรี 100% ตลอดไป · เปิดครบทุกฟีเจอร์',
    mandatorySummary: (done) => `ขั้นตอนที่จำเป็นเสร็จแล้ว: ${done} / 4 ขั้นตอน`,
    scrolledToBottom: 'เลื่อนลงด้านล่างสุดแล้ว',
    mustScrollToBottom: 'ต้องเลื่อนลงด้านล่างสุด',
    navAria: 'แถบนำทาง 6 ขั้นตอน',
    chips: {
      step1: '1. หน้าจอหลัก',
      step2: '2. บัญชี Gmail',
      step3: '3. มุศฮัฟออฟไลน์',
      step4: '4. ตัฟซีรครบ 1 เล่ม',
      step5: '5. เสียงอ่านอัลกุรอาน',
      step6: '6. คู่มือ & เริ่มใช้งาน',
    },
    freeBannerTitle: 'ฟรี 100% ตั้งแต่วันแรก:',
    freeBannerBody:
      'ฟีเจอร์ทั้งหมดของ Hafalanku (ซ่อนอายะฮ์, อายะฮ์มุตะชาบิฮาต, เช็คลิสต์ 30 ญุซ, เตือนความจำรายวัน และนักอ่านทั่วโลก) ใช้งานได้ฟรีทั้งหมด ไม่มีค่าใช้จ่ายหรือจำกัดเวลา',
    statusReady: 'เสร็จสมบูรณ์ / พร้อมแล้ว',
    statusNotReady: 'ยังไม่ครบเงื่อนไข',
    step1: {
      badge: 'ขั้นตอนที่ 1 · จำเป็น',
      title: 'เพิ่มแอปไปยังหน้าจอหลัก (Home Screen)',
      desc: 'เลือกเบราว์เซอร์ของคุณ (Safari, Google Chrome หรือ Mozilla Firefox) แล้วเพิ่มแอปไว้บนหน้าจอหลักเพื่อใช้งานแบบเต็มหน้าจอ',
      browserTablistAria: 'เลือกเบราว์เซอร์',
      confirmedBtn: 'ยืนยันแล้ว: เพิ่มไปยังหน้าจอหลักแล้ว (ไปขั้นตอนที่ 2)',
      confirmBtn: 'ยืนยัน: ฉันได้เพิ่มแอปไปยังหน้าจอหลักแล้ว',
    },
    step2: {
      badge: 'ขั้นตอนที่ 2 · จำเป็น',
      title: 'เข้าสู่ระบบด้วยบัญชี Gmail ก่อน',
      desc: 'เชื่อมต่อบัญชี Google/Gmail เพื่อให้ความคืบหน้าการท่องจำ 30 ญุซ โน้ต และที่คั่นหน้าทั้งหมดถูกบันทึกและซิงค์บนคลาวด์อัตโนมัติ',
      continueStep3Btn: 'ไปขั้นตอนที่ 3',
    },
    step3: {
      badge: 'ขั้นตอนที่ 3 · จำเป็น',
      title: 'ดาวน์โหลดมุศฮัฟมะดีนะฮ์แบบออฟไลน์ (604 หน้า)',
      desc: 'บันทึกหน้ามุศฮัฟมะดีนะฮ์ QCF V2 ทั้งหมด 604 หน้าลงในเครื่อง เพื่อให้เปิดอ่านได้ทันทีโดยไม่ต้องใช้อินเทอร์เน็ต',
      readyBadge: 'เสร็จสมบูรณ์ / พร้อมแล้ว (604/604)',
      notReadyBadge: (d, t) => `ยังไม่ครบ (${d}/${t})`,
      allPagesReady: 'มุศฮัฟมะดีนะฮ์ครบทั้ง 604 หน้าพร้อมใช้งานออฟไลน์แล้ว',
      continueStep4Btn: 'ไปขั้นตอนที่ 4 →',
    },
    step4: {
      badge: 'ขั้นตอนที่ 4 · จำเป็น (อย่างน้อย 1 เล่มครบ 114 ซูเราะฮ์)',
      title: 'ดาวน์โหลดตัฟซีรครบ 114 ซูเราะฮ์อย่างน้อย 1 เล่ม',
      descBefore: 'เลือกหนังสือตัฟซีร/คำแปลด้านล่างแล้วดาวน์โหลดให้ครบทั้ง ',
      descStrong: '114 ซูเราะฮ์',
      descAfter: ' (ดาวน์โหลดเพียง 1 ซูเราะฮ์หรือ 1 ญุซยังไม่เพียงพอ)',
      readyBadge: (c) => `เสร็จสมบูรณ์ / พร้อมแล้ว (${c} เล่มครบ)`,
      notReadyBadge: (m) => `ยังไม่ครบ (${m}/114 ซูเราะฮ์)`,
      readyBanner: (c) =>
        `ครบเงื่อนไขแล้ว: บันทึกตัฟซีรครบ 114 ซูเราะฮ์แล้ว ${c} เล่มแบบออฟไลน์`,
      continueStep5Btn: 'ไปขั้นตอนที่ 5 →',
      notReadyLabel: 'ยังไม่ครบเงื่อนไข:',
      partialWarnBefore: 'คุณดาวน์โหลดได้สูงสุด ',
      partialWarnMid: ' ซูเราะฮ์ ขั้นตอนที่ 4 จำเป็นต้องมีอย่างน้อย ',
      partialWarnStrong: 'ตัฟซีรครบ 114 ซูเราะฮ์ 1 เล่ม',
      partialWarnAfter: ' (1 ซูเราะฮ์หรือ 1 ญุซยังไม่เพียงพอ)',
      emptyWarnBefore:
        'ยังไม่มีตัฟซีรที่ดาวน์โหลดครบ กรุณาเลือกด้านล่างแล้วกดปุ่ม ',
      emptyWarnStrong: 'ดาวน์โหลดครบ 1 เล่ม (114 ซูเราะฮ์)',
      selectKitabLabel: 'เลือกตัฟซีรสำหรับดาวน์โหลดครบ 114 ซูเราะฮ์:',
      optionSurahsSuffix: (s) => `(${s}/114 ซูเราะฮ์)`,
      optionCompleteTag: ' ✓ ครบแล้ว',
      downloadingKitab: (title) => `กำลังดาวน์โหลด ${title}`,
      kitabCompleteBtn: (title) => `${title} ครบแล้ว (114/114 ซูเราะฮ์)`,
      resumeKitabBtn: (title, saved) =>
        `ดาวน์โหลดต่อให้ครบ ${title} (${saved}/114 ซูเราะฮ์)`,
      downloadKitabBtn: (title) => `ดาวน์โหลดครบ 1 เล่ม: ${title} (114 ซูเราะฮ์)`,
    },
    step5: {
      badge: 'ขั้นตอนที่ 5 · ไม่บังคับ / ข้ามได้',
      title: 'ดาวน์โหลดเสียงอ่านอัลกุรอานออฟไลน์ (ไม่บังคับ · ฟรีทุกนักอ่าน)',
      desc: 'เลือกดาวน์โหลดเสียงอ่านอัลกุรอานเพื่อฟังแบบออฟไลน์ฟรี หรือข้ามขั้นตอนนี้ไปก่อนได้',
      readyBadge: (c) => `เสร็จแล้ว (${c} ซูเราะฮ์)`,
      skippedBadge: 'ข้ามแล้ว (พร้อมไปต่อ)',
      optionalBadge: 'ไม่บังคับ / ข้ามได้',
      skipBtn: 'ข้ามการดาวน์โหลดเสียง · ไปขั้นตอนที่ 6 (คู่มือฉบับเต็ม)',
    },
    step6: {
      badge: 'ขั้นตอนที่ 6 · ต้องเลื่อนลงด้านล่างสุด',
      title: 'คู่มือ 10 ฟีเจอร์ฟรีทั้งหมด & ปุ่มเริ่มใช้งานแอป',
      descBefore:
        'ดูสรุป 10 ฟีเจอร์หลักและวิดีโอแนะนำด้านล่าง เลื่อนหน้าจอลงไปจนสุดเพื่อเปิดใช้งานปุ่ม ',
      descStrong: 'เริ่มใช้งานแอป',
      descAfter: '',
      checklistTitle: 'สถานะขั้นตอนที่จำเป็นก่อนเริ่มใช้งาน',
      allReadyPill: 'ครบทุกเงื่อนไข · พร้อมเริ่มใช้งาน',
      missingReqPill: 'ยังมีขั้นตอนที่จำเป็นยังไม่ครบ',
      req1Label: 'ขั้นตอนที่ 1 (จำเป็น): เพิ่มแอปไปยังหน้าจอหลัก',
      req1Pending: 'ยังไม่ได้ยืนยัน',
      req2Label: 'ขั้นตอนที่ 2 (จำเป็น): เข้าสู่ระบบบัญชี Gmail',
      req2Ready: (acc) => `เข้าสู่ระบบด้วย ${acc}`,
      req2FallbackAccount: 'บัญชี Google',
      req2Pending: 'ยังไม่เข้าสู่ระบบ',
      req3Label: 'ขั้นตอนที่ 3 (จำเป็น): ดาวน์โหลดมุศฮัฟออฟไลน์ (604 หน้า)',
      req3Ready: 'เสร็จสมบูรณ์ (604/604 หน้า)',
      req3Pending: (d, t) => `ดาวน์โหลดแล้ว ${d}/${t} หน้า`,
      req4Label: 'ขั้นตอนที่ 4 (จำเป็น): ดาวน์โหลดตัฟซีรครบ 1 เล่ม (114 ซูเราะฮ์)',
      req4Ready: (c) => `เสร็จสมบูรณ์ (${c} เล่มครบ 114 ซูเราะฮ์)`,
      req4Pending: (m) => `ยังไม่มีเล่มที่ครบ (${m}/114 ซูเราะฮ์)`,
      req6Label: 'ขั้นตอนที่ 6 (จำเป็น): เลื่อนอ่านคู่มือจนสุดด้านล่าง',
      req6Pending: 'ยังไม่ได้เลื่อนลงล่างสุด',
      goToStepBtn: (n) => `ไปขั้นตอนที่ ${n}`,
      lockedNoticeBefore: 'ปุ่ม ',
      lockedNoticeStrongBtn: 'เริ่มใช้งานแอป',
      lockedNoticeMid: ' จะเปิดใช้งานอัตโนมัติเมื่อทำขั้นตอนที่ ',
      lockedNoticeStrongReq: 'จำเป็น',
      lockedNoticeAfter:
        ' ครบทั้งหมด (ขั้นตอน 1, 2, 3 และขั้นตอน 4 ตัฟซีรครบ 114 ซูเราะฮ์อย่างน้อย 1 เล่ม) และเลื่อนลงด้านล่างสุดแล้ว',
      startNowBtn: 'เริ่มใช้งานแอป Hafalanku ตอนนี้',
      startLockedBtn: 'เริ่มใช้งานแอป (ทำขั้นตอนที่จำเป็นให้ครบก่อน)',
    },
  },

  tl: {
    dir: 'ltr',
    dialogAria: 'Gabay sa Paghahanda ng Hafalanku App (6 Hakbang)',
    headerTitle: 'Gabay sa Paghahanda ng App · 6 Hakbang',
    freeForeverBadge: '100% Libre Magpakailanman · Lahat ng Feature Bukas',
    mandatorySummary: (done) => `Kinakailangang Hakbang: ${done} / 4`,
    scrolledToBottom: 'Na-scroll na Hanggang Ibaba',
    mustScrollToBottom: 'Kailangang Mag-scroll Hanggang Ibaba',
    navAria: 'Nabigasyon ng 6 na Hakbang',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Gmail Account',
      step3: '3. Offline Mushaf',
      step4: '4. 1 Kumpletong Tafsir',
      step5: '5. Murottal Audio',
      step6: '6. Gabay at Simulan',
    },
    freeBannerTitle: '100% Libre Mula Unang Araw:',
    freeBannerBody:
      'Lahat ng feature ng Hafalanku (Itago ang Talata, Mutasyabihat, 30-Juz Checklist, Araw-araw na Paalala, at lahat ng Qari) ay ganap na libre nang walang bayad o trial limit.',
    statusReady: 'Tapos na / Handa',
    statusNotReady: 'Hindi pa Kumpleto',
    step1: {
      badge: 'Hakbang 1 · Kinakailangan',
      title: 'Idagdag ang App sa Home Screen',
      desc: 'Piliin ang browser ng iyong device (Safari, Google Chrome, o Mozilla Firefox) at idagdag ang app sa Home Screen para sa full-screen na karanasan.',
      browserTablistAria: 'Piliin ang Browser',
      confirmedBtn: 'Nakumpirma: Naidagdag na sa Home Screen (Pumunta sa Hakbang 2)',
      confirmBtn: 'Kumpirmahin: Naidagdag Ko na sa Home Screen',
    },
    step2: {
      badge: 'Hakbang 2 · Kinakailangan',
      title: 'Mag-sign In Muna Gamit ang Gmail Account',
      desc: 'Ikonekta ang iyong Google/Gmail account upang ligtas na ma-save at ma-sync sa cloud ang lahat ng iyong progreso sa 30 Juz, tala, at bookmark.',
      continueStep3Btn: 'Magpatuloy sa Hakbang 3',
    },
    step3: {
      badge: 'Hakbang 3 · Kinakailangan',
      title: 'I-download ang Offline Madinah Mushaf (604 Pahina)',
      desc: 'I-save ang lahat ng 604 pahina ng QCF V2 Madinah Mushaf sa iyong device upang bumukas agad kahit walang internet.',
      readyBadge: 'Tapos na / Handa (604/604)',
      notReadyBadge: (d, t) => `Hindi pa Kumpleto (${d}/${t})`,
      allPagesReady: 'Handa na Offline ang Lahat ng 604 Pahina ng Mushaf',
      continueStep4Btn: 'Pumunta sa Hakbang 4 →',
    },
    step4: {
      badge: 'Hakbang 4 · Kinakailangan (Kahit 1 Kumpletong 114-Surah na Aklat)',
      title: 'Mag-download ng Kahit 1 Kumpletong Tafsir (114 Surah)',
      descBefore: 'Pumili ng isang aklat ng tafsir/salin sa ibaba at i-download ang lahat ng ',
      descStrong: '114 surah',
      descAfter: ' (hindi sapat ang 1 surah o 1 juz lamang).',
      readyBadge: (c) => `Tapos na / Handa (${c} Kumpletong Aklat)`,
      notReadyBadge: (m) => `Hindi pa Kumpleto (${m}/114 Surah)`,
      readyBanner: (c) =>
        `Natugunan: ${c} Kumpletong Tafsir (114/114 Surah) ang Naka-save Offline.`,
      continueStep5Btn: 'Pumunta sa Hakbang 5 →',
      notReadyLabel: 'Hindi pa Natutugunan:',
      partialWarnBefore: 'Nakapag-download ka pa lamang ng ',
      partialWarnMid: ' surah. Kinakailangan sa Hakbang 4 ang kahit ',
      partialWarnStrong: '1 kumpletong 114-surah na tafsir',
      partialWarnAfter: ' (hindi sapat ang 1 surah o 1 juz lamang).',
      emptyWarnBefore:
        'Wala pang kumpletong tafsir na na-download. Pumili sa ibaba at pindutin ang ',
      emptyWarnStrong: 'I-download ang 1 Kumpletong Aklat (114 Surah)',
      selectKitabLabel: 'Pumili ng Aklat ng Tafsir na Ida-download nang Kumpleto (114 Surah):',
      optionSurahsSuffix: (s) => `(${s}/114 Surah)`,
      optionCompleteTag: ' ✓ KUMPLETO',
      downloadingKitab: (title) => `Nagda-download ng ${title}`,
      kitabCompleteBtn: (title) => `Kumpleto na ang ${title} (114/114 Surah)`,
      resumeKitabBtn: (title, saved) =>
        `Ituloy ang Pag-download: ${title} (${saved}/114 Surah)`,
      downloadKitabBtn: (title) => `I-download ang Kumpletong Aklat: ${title} (114 Surah)`,
    },
    step5: {
      badge: 'Hakbang 5 · Opsyonal / Pwedeng Laktawan',
      title: 'I-download ang Offline Murottal Audio (Opsyonal · Libre Lahat ng Qari)',
      desc: 'Mag-download ng libreng audio ng pagbigkas ng Qur’an para sa offline na pakikinig, o laktawan ito kung gusto mong i-download mamaya.',
      readyBadge: (c) => `Tapos na (${c} Surah)`,
      skippedBadge: 'Nilaktawan (Handa)',
      optionalBadge: 'Opsyonal / Pwedeng Laktawan',
      skipBtn: 'Laktawan ang Audio · Pumunta sa Hakbang 6 (Buong Gabay)',
    },
    step6: {
      badge: 'Hakbang 6 · Mag-scroll Hanggang Ibaba',
      title: 'Buong Gabay sa 10 Libreng Feature at Button na Simulan',
      descBefore:
        'Tingnan ang 10 pangunahing feature at gabay na video sa ibaba. Mag-scroll hanggang pinakaibaba upang ma-activate ang button na ',
      descStrong: 'Simulan ang App',
      descAfter: '.',
      checklistTitle: 'Katayuan ng mga Kinakailangang Hakbang',
      allReadyPill: 'Lahat ng Kinakailangan ay Tapos · Handa nang Simulan',
      missingReqPill: 'May mga Kinakailangang Hakbang pa na Hindi Tapos',
      req1Label: 'Hakbang 1 (Kinakailangan): Idagdag sa Home Screen',
      req1Pending: 'Hindi pa Nakumpirma',
      req2Label: 'Hakbang 2 (Kinakailangan): Mag-sign In sa Gmail',
      req2Ready: (acc) => `Naka-sign in bilang ${acc}`,
      req2FallbackAccount: 'Google Account',
      req2Pending: 'Hindi pa Naka-sign In',
      req3Label: 'Hakbang 3 (Kinakailangan): Offline Mushaf (604 Pahina)',
      req3Ready: 'Tapos na (604/604 Pahina)',
      req3Pending: (d, t) => `${d}/${t} Pahina pa lang`,
      req4Label: 'Hakbang 4 (Kinakailangan): Kahit 1 Kumpletong Tafsir (114 Surah)',
      req4Ready: (c) => `Tapos na (${c} Kumpletong Aklat)`,
      req4Pending: (m) => `Wala pang Kumpletong Aklat (${m}/114 Surah)`,
      req6Label: 'Hakbang 6 (Kinakailangan): Mag-scroll Hanggang Pinakaibaba',
      req6Pending: 'Hindi pa Na-scroll sa Ibaba',
      goToStepBtn: (n) => `Sa Hakbang ${n}`,
      lockedNoticeBefore: 'Awtomatikong gagana ang button na ',
      lockedNoticeStrongBtn: 'Simulan ang App',
      lockedNoticeMid: ' kapag natapos na ang lahat ng ',
      lockedNoticeStrongReq: 'KINAKAILANGANG',
      lockedNoticeAfter:
        ' hakbang (Hakbang 1, 2, 3, at Hakbang 4 na may kahit 1 kumpletong 114-surah tafsir) at na-scroll na hanggang ibaba.',
      startNowBtn: 'Simulan ang Hafalanku App Ngayon',
      startLockedBtn: 'Simulan ang App (Tapusin Muna ang mga Kinakailangan)',
    },
  },

  ja: {
    dir: 'ltr',
    dialogAria: 'Hafalanku アプリ初期設定ガイド（6ステップ）',
    headerTitle: 'アプリ初期設定ガイド · 全6ステップ',
    freeForeverBadge: '永久完全無料 · 全機能開放',
    mandatorySummary: (done) => `必須ステップ完了: ${done} / 4`,
    scrolledToBottom: '最下部までスクロール済み',
    mustScrollToBottom: '最下部までスクロールしてください',
    navAria: '6ステップのナビゲーション',
    chips: {
      step1: '1. ホーム画面追加',
      step2: '2. Gmailログイン',
      step3: '3. オフラインムスハフ',
      step4: '4. タフスィール全章',
      step5: '5. 朗誦音声',
      step6: '6. ガイドと開始',
    },
    freeBannerTitle: '初日から100%無料：',
    freeBannerBody:
      'Hafalankuの全機能（節隠し、ムタシャービハート、30ジュズチェックリスト、毎日リマインダー、全朗誦者）は完全無料でご利用いただけます。',
    statusReady: '完了 / 準備完了',
    statusNotReady: '未完了',
    step1: {
      badge: 'ステップ 1 · 必須',
      title: 'ホーム画面にアプリを追加',
      desc: 'お使いのブラウザ（Safari、Google Chrome、Mozilla Firefox）を選び、アプリをホーム画面に追加して全画面で快適にご利用ください。',
      browserTablistAria: 'ブラウザを選択',
      confirmedBtn: '確認済み：ホーム画面に追加済み（ステップ2へ）',
      confirmBtn: '確認：ホーム画面に追加しました',
    },
    step2: {
      badge: 'ステップ 2 · 必須',
      title: 'まずGmailアカウントでログイン',
      desc: 'Google/Gmailアカウントを連携すると、30ジュズの暗記進捗・メモ・しおりがクラウドに安全に保存・自動同期されます。',
      continueStep3Btn: 'ステップ3へ進む',
    },
    step3: {
      badge: 'ステップ 3 · 必須',
      title: 'マディーナムスハフをオフライン保存（全604ページ）',
      desc: 'QCF V2マディーナムスハフ全604ページを端末に保存し、インターネットなしでも瞬時に開けるようにします。',
      readyBadge: '完了 / 準備完了 (604/604)',
      notReadyBadge: (d, t) => `未完了 (${d}/${t})`,
      allPagesReady: 'マディーナムスハフ全604ページのオフライン準備完了',
      continueStep4Btn: 'ステップ4へ →',
    },
    step4: {
      badge: 'ステップ 4 · 必須（全114章のタフスィール1冊以上）',
      title: '全114章のタフスィールを最低1冊ダウンロード',
      descBefore: '下のタフスィール／翻訳書から1冊を選び、',
      descStrong: '全114章',
      descAfter: 'をダウンロードしてください（1章や1ジュズのみでは完了になりません）。',
      readyBadge: (c) => `完了 / 準備完了 (${c}冊完了)`,
      notReadyBadge: (m) => `未完了 (${m}/114章)`,
      readyBanner: (c) => `条件達成：全114章のタフスィール ${c} 冊をオフライン保存済み。`,
      continueStep5Btn: 'ステップ5へ →',
      notReadyLabel: '条件未達成：',
      partialWarnBefore: '現在の最大ダウンロード数は ',
      partialWarnMid: ' 章です。ステップ4では最低 ',
      partialWarnStrong: '全114章のタフスィール1冊',
      partialWarnAfter: ' が必要です。',
      emptyWarnBefore: '完了したタフスィールがまだありません。下から選んで ',
      emptyWarnStrong: '全114章を1冊ダウンロード',
      selectKitabLabel: '全114章をダウンロードするタフスィールを選択：',
      optionSurahsSuffix: (s) => `(${s}/114章)`,
      optionCompleteTag: ' ✓ 完了',
      downloadingKitab: (title) => `${title} をダウンロード中`,
      kitabCompleteBtn: (title) => `${title} ダウンロード完了 (114/114章)`,
      resumeKitabBtn: (title, saved) => `${title} のダウンロードを再開 (${saved}/114章)`,
      downloadKitabBtn: (title) => `1冊まとめてダウンロード: ${title} (全114章)`,
    },
    step5: {
      badge: 'ステップ 5 · 任意 / スキップ可能',
      title: 'オフライン朗誦音声をダウンロード（任意 · 全朗誦者無料）',
      desc: 'オフライン再生用に好みの朗誦者の音声を無料でダウンロードできます。後で行う場合はスキップ可能です。',
      readyBadge: (c) => `完了 (${c}章)`,
      skippedBadge: 'スキップ済み',
      optionalBadge: '任意 / スキップ可',
      skipBtn: '音声をスキップしてステップ6（総合ガイド）へ',
    },
    step6: {
      badge: 'ステップ 6 · 最下部までスクロール必須',
      title: '10の無料機能ガイド ＆ アプリ開始ボタン',
      descBefore:
        '下の10大機能と案内動画を確認し、ページ最下部までスクロールして ',
      descStrong: 'アプリを開始',
      descAfter: ' ボタンを有効にしてください。',
      checklistTitle: 'アプリ開始前の必須条件チェック',
      allReadyPill: '全条件クリア · 開始できます',
      missingReqPill: '未完了の必須条件があります',
      req1Label: 'ステップ1（必須）：ホーム画面に追加',
      req1Pending: '未確認',
      req2Label: 'ステップ2（必須）：Gmailログイン',
      req2Ready: (acc) => `${acc} でログイン中`,
      req2FallbackAccount: 'Googleアカウント',
      req2Pending: '未ログイン',
      req3Label: 'ステップ3（必須）：オフラインムスハフ（604ページ）',
      req3Ready: '完了 (604/604ページ)',
      req3Pending: (d, t) => `${d}/${t}ページ保存済み`,
      req4Label: 'ステップ4（必須）：全114章のタフスィール1冊以上',
      req4Ready: (c) => `完了 (${c}冊完了)`,
      req4Pending: (m) => `完了した書なし (${m}/114章)`,
      req6Label: 'ステップ6（必須）：ガイドを最下部までスクロール',
      req6Pending: '最下部まで未スクロール',
      goToStepBtn: (n) => `ステップ${n}へ`,
      lockedNoticeBefore: 'すべての',
      lockedNoticeStrongBtn: 'アプリを開始',
      lockedNoticeMid: 'ボタンは、',
      lockedNoticeStrongReq: '必須ステップ',
      lockedNoticeAfter:
        '（ステップ1・2・3、およびステップ4の全114章タフスィール1冊以上）を完了し最下部までスクロールすると自動的に有効になります。',
      startNowBtn: '今すぐ Hafalanku アプリを開始',
      startLockedBtn: 'アプリを開始（先に必須条件を完了してください）',
    },
  },

  zh: {
    dir: 'ltr',
    dialogAria: 'Hafalanku 应用初始化指南（6个步骤）',
    headerTitle: '应用准备指南 · 6个步骤',
    freeForeverBadge: '永久100%免费 · 全部功能开放',
    mandatorySummary: (done) => `已完成必填步骤：${done} / 4`,
    scrolledToBottom: '已滚动到底部',
    mustScrollToBottom: '需滚动到底部',
    navAria: '6个初始化步骤导航',
    chips: {
      step1: '1. 添加到主屏幕',
      step2: '2. Gmail 登录',
      step3: '3. 离线古兰经',
      step4: '4. 1部完整注释',
      step5: '5. 离线诵读音频',
      step6: '6. 指南与开始',
    },
    freeBannerTitle: '从第一天起100%免费：',
    freeBannerBody:
      'Hafalanku 的所有功能（隐藏经文、相似经文、30卷清单、每日提醒及全部诵读名家）完全免费开放，无任何费用或试用限制。',
    statusReady: '已完成 / 就绪',
    statusNotReady: '尚未完成',
    step1: {
      badge: '第 1 步 · 必填',
      title: '将应用添加到主屏幕（Home Screen）',
      desc: '选择您的设备浏览器（Safari、Google Chrome 或 Mozilla Firefox），将应用添加到主屏幕以获得全屏原生应用体验。',
      browserTablistAria: '选择设备浏览器',
      confirmedBtn: '已确认：已添加到主屏幕（继续第2步）',
      confirmBtn: '确认：我已将其添加到主屏幕',
    },
    step2: {
      badge: '第 2 步 · 必填',
      title: '请先登录 Gmail 账号',
      desc: '绑定您的 Google/Gmail 账号，将 30 卷背诵进度、相似经文笔记和书签安全备份并自动同步到云端。',
      continueStep3Btn: '继续第 3 步',
    },
    step3: {
      badge: '第 3 步 · 必填',
      title: '下载离线麦地那版古兰经（604页）',
      desc: '将全部 604 页 QCF V2 麦地那版字体与排版保存到设备本地，无需网络即可秒开阅读。',
      readyBadge: '已完成 / 就绪 (604/604)',
      notReadyBadge: (d, t) => `尚未完成 (${d}/${t})`,
      allPagesReady: '全部 604 页麦地那古兰经已支持离线使用',
      continueStep4Btn: '继续第 4 步 →',
    },
    step4: {
      badge: '第 4 步 · 必填（至少 1 部完整 114 章注释）',
      title: '下载至少 1 部完整古兰经注释/译本（114章）',
      descBefore: '请在下方选择一部注释或译本并完整下载全部 ',
      descStrong: '114 章',
      descAfter: '（仅下载 1 章或 1 卷不足以满足要求）。',
      readyBadge: (c) => `已完成 / 就绪 (${c} 部完整)`,
      notReadyBadge: (m) => `尚未完成 (${m}/114 章)`,
      readyBanner: (c) => `条件已满足：已离线保存 ${c} 部完整注释（114/114 章）。`,
      continueStep5Btn: '继续第 5 步 →',
      notReadyLabel: '尚未满足条件：',
      partialWarnBefore: '您目前单部最多下载了 ',
      partialWarnMid: ' 章。第 4 步要求至少完成 ',
      partialWarnStrong: '1 部完整 114 章注释',
      partialWarnAfter: '（仅 1 章或 1 卷不够）。',
      emptyWarnBefore: '尚未下载任何完整注释。请在下方选择并点击 ',
      emptyWarnStrong: '下载 1 部完整注释（114章）',
      selectKitabLabel: '选择要完整下载的注释/译本（114章）：',
      optionSurahsSuffix: (s) => `(${s}/114 章)`,
      optionCompleteTag: ' ✓ 完整',
      downloadingKitab: (title) => `正在下载 ${title}`,
      kitabCompleteBtn: (title) => `${title} 已完整下载 (114/114 章)`,
      resumeKitabBtn: (title, saved) => `继续完整下载 ${title} (${saved}/114 章)`,
      downloadKitabBtn: (title) => `下载完整 1 部：${title} (114章)`,
    },
    step5: {
      badge: '第 5 步 · 可选 / 可跳过',
      title: '下载离线诵读音频（可选 · 全部诵读名家免费）',
      desc: '免费下载喜爱的诵读名家音频以便离线收听，或跳过此步稍后再下载。',
      readyBadge: (c) => `已完成 (${c} 章)`,
      skippedBadge: '已跳过（可继续）',
      optionalBadge: '可选 / 可跳过',
      skipBtn: '跳过音频下载 · 前往第 6 步（完整指南）',
    },
    step6: {
      badge: '第 6 步 · 需滚动到底部',
      title: '10项免费核心功能指南与开始使用按钮',
      descBefore: '浏览下方 10 项核心功能与引导视频，并滚动至页面最底部以激活 ',
      descStrong: '开始使用应用',
      descAfter: ' 按钮。',
      checklistTitle: '开始使用前的必填条件状态',
      allReadyPill: '所有条件已满足 · 可以开始',
      missingReqPill: '仍有必填条件未完成',
      req1Label: '第 1 步（必填）：添加到主屏幕',
      req1Pending: '尚未确认',
      req2Label: '第 2 步（必填）：登录 Gmail 账号',
      req2Ready: (acc) => `已登录：${acc}`,
      req2FallbackAccount: 'Google 账号',
      req2Pending: '尚未登录',
      req3Label: '第 3 步（必填）：离线古兰经（604页）',
      req3Ready: '已完成 (604/604 页)',
      req3Pending: (d, t) => `已下载 ${d}/${t} 页`,
      req4Label: '第 4 步（必填）：至少 1 部完整注释（114章）',
      req4Ready: (c) => `已完成 (${c} 部完整 114 章)`,
      req4Pending: (m) => `暂无完整 114 章 (${m}/114 章)`,
      req6Label: '第 6 步（必填）：滚动指南至页面底部',
      req6Pending: '尚未滚动到底部',
      goToStepBtn: (n) => `前往第 ${n} 步`,
      lockedNoticeBefore: '完成所有',
      lockedNoticeStrongBtn: '开始使用应用',
      lockedNoticeMid: '按钮将在完成全部',
      lockedNoticeStrongReq: '必填步骤',
      lockedNoticeAfter:
        '（第 1、2、3 步以及第 4 步至少 1 部完整 114 章注释）并滚动至本页最底部后自动启用。',
      startNowBtn: '立即开始使用 Hafalanku',
      startLockedBtn: '开始使用应用（请先完成必填步骤）',
    },
  },

  ff: {
    dir: 'ltr',
    dialogAria: 'Doggol hebilannde jaaɓngal Hafalanku (Daawe 6)',
    headerTitle: 'Doggol Hebilannde Jaaɓngal · Daawe 6',
    freeForeverBadge: '100% Meere Haabadan · Fof Udditaama',
    mandatorySummary: (done) => `Daawe Waɗɗiiɗe Timmuɗe: ${done} / 4`,
    scrolledToBottom: 'Dirtaama Haa Les',
    mustScrollToBottom: 'Dirto Haa Les Ina Waɗɗii',
    navAria: 'Doggol Daawe 6',
    chips: {
      step1: '1. Jaajol Aranol',
      step2: '2. Konte Gmail',
      step3: '3. Mushaf Offline',
      step4: '4. 1 Tafsir Timmuɗo',
      step5: '5. Ojoo Murottal',
      step6: '6. Doggol & Fuɗɗo',
    },
    freeBannerTitle: '100% Meere Gila Ñalawma Arannde:',
    freeBannerBody:
      'Fannuuji Hafalanku fof (Suuɗ Aayeeje, Mutasyabihat, Doggol 30 Juz, Siftinde Ñalawma, e Janngooɓe Aduna fof) ina udditii meere tawa alaa njoɓdi.',
    statusReady: 'Timmii / Heɓiima',
    statusNotReady: 'Timmaani Tawo',
    step1: {
      badge: 'Daawal 1 · Waɗɗii',
      title: 'Ɓeydu Jaaɓngal e Jaajol Aranol (Home Screen)',
      desc: 'Suɓo wanngorde masiŋ maa (Safari, Google Chrome, walla Mozilla Firefox) ɓeydaa jaaɓngal e jaajol aranol ngam huutoraade ɗum no jaaɓngal tigi.',
      browserTablistAria: 'Suɓo Wanngorde',
      confirmedBtn: 'Teeŋtinaama: Ɓeydaama e Jaajol Aranol (Yah Daawal 2)',
      confirmBtn: 'Teeŋtin: Mi Ɓeydii e Jaajol Aranol',
    },
    step2: {
      badge: 'Daawal 2 · Waɗɗii',
      title: 'Naat e Konte Gmail Maa Ko Adii',
      desc: 'Jokku konte Google/Gmail maa ngam mooftude yahrude yeeso 30 Juz, binndanɗe, e maande kelle e Cloud.',
      continueStep3Btn: 'Yah Daawal 3',
    },
    step3: {
      badge: 'Daawal 3 · Waɗɗii',
      title: 'Aawto Mushaf Madiina Offline (Kelle 604)',
      desc: 'Mooftu kelle 604 Mushaf Madiina QCF V2 e masiŋ maa ngam udditde tawa alaa enternet.',
      readyBadge: 'Timmii / Heɓiima (604/604)',
      notReadyBadge: (d, t) => `Timmaani (${d}/${t})`,
      allPagesReady: 'Kelle 604 Mushaf Madiina fof ina kebii offline',
      continueStep4Btn: 'Yah Daawal 4 →',
    },
    step4: {
      badge: 'Daawal 4 · Waɗɗii (Deftere 1 Timmunde 114 Suura)',
      title: 'Aawto Ko Ɓuri Famɗude Deftere Tafsir 1 Timmunde (114 Suura)',
      descBefore: 'Suɓo deftere tafsir/firo les ɗoo aawto fof ',
      descStrong: '114 suura',
      descAfter: ' (suura 1 walla juz 1 tan heƴaani).',
      readyBadge: (c) => `Timmii / Heɓiima (${c} Deftere Timmunde)`,
      notReadyBadge: (m) => `Timmaani (${m}/114 Suura)`,
      readyBanner: (c) =>
        `Sarat Timmii: ${c} Deftere Tafsir Timmunde (114/114 Suura) Mooftaama Offline.`,
      continueStep5Btn: 'Yah Daawal 5 →',
      notReadyLabel: 'Sarat Timmaani:',
      partialWarnBefore: 'A aawtiima ko ɓuri heewde ',
      partialWarnMid: ' suura. Daawal 4 ina ɗaɓɓi ko famɗi fof ',
      partialWarnStrong: 'deftere tafsir 1 timmunde 114 suura',
      partialWarnAfter: ' (suura 1 walla juz 1 heƴaani).',
      emptyWarnBefore: 'Alaa deftere tafsir timmunde aawtaama tawo. Suɓo les ɗoo ñiɓaa ',
      emptyWarnStrong: 'Aawto Deftere 1 Timmunde (114 Suura)',
      selectKitabLabel: 'Suɓo Deftere Tafsir ngam Aawtaade Fof (114 Suura):',
      optionSurahsSuffix: (s) => `(${s}/114 Suura)`,
      optionCompleteTag: ' ✓ TIMMII',
      downloadingKitab: (title) => `Ina aawtoo ${title}`,
      kitabCompleteBtn: (title) => `${title} Timmii (114/114 Suura)`,
      resumeKitabBtn: (title, saved) => `Jokku Aawtaade ${title} (${saved}/114 Suura)`,
      downloadKitabBtn: (title) => `Aawto Deftere 1 Timmunde: ${title} (114 Suura)`,
    },
    step5: {
      badge: 'Daawal 5 · Suɓngo / Ina Waawi Diweede',
      title: 'Aawto Ojoo Murottal Offline (Suɓngo · Janngooɓe Fof Meere)',
      desc: 'Suɓo janngoowo aawto ojoo meere ngam heɗaade tawa alaa enternet, walla diw ngal daawal ngam aawtaade yeeso.',
      readyBadge: (c) => `Timmii (${c} Suura)`,
      skippedBadge: 'Diwaama (Heɓiima)',
      optionalBadge: 'Suɓngo / Ina Waawi Diweede',
      skipBtn: 'Diw Aawtaade Ojoo · Yah Daawal 6 (Doggol Timmungol)',
    },
    step6: {
      badge: 'Daawal 6 · Dirto Haa Les Ina Waɗɗii',
      title: 'Doggol Fannuuji 10 Meere & Butoŋ Fuɗɗo Jaaɓngal',
      descBefore:
        'Yiylo fannuuji 10 e wideyoo les ɗoo. Dirto haa les hello ngoo ngam hurminde butoŋ ',
      descStrong: 'Fuɗɗo Jaaɓngal',
      descAfter: '.',
      checklistTitle: 'Ngonka Sarɗiiji Waɗɗiiɗi Ko Adii Fuɗɗaade',
      allReadyPill: 'Sarɗiiji Fof Timmii · Heɓiima Fuɗɗaade',
      missingReqPill: 'Ina Woodi Sarɗiiji Waɗɗiiɗi Timmaani',
      req1Label: 'Daawal 1 (Waɗɗii): Ɓeydu e Jaajol Aranol',
      req1Pending: 'Teeŋtinaaka Tawo',
      req2Label: 'Daawal 2 (Waɗɗii): Naat e Konte Gmail',
      req2Ready: (acc) => `Naatii e innde ${acc}`,
      req2FallbackAccount: 'Konte Google',
      req2Pending: 'Naataani Tawo',
      req3Label: 'Daawal 3 (Waɗɗii): Aawto Mushaf Offline (Kelle 604)',
      req3Ready: 'Timmii (Kelle 604/604)',
      req3Pending: (d, t) => `Kelle ${d}/${t} tan`,
      req4Label: 'Daawal 4 (Waɗɗii): Deftere Tafsir 1 Timmunde (114 Suura)',
      req4Ready: (c) => `Timmii (${c} Deftere Timmunde)`,
      req4Pending: (m) => `Alaa Deftere Timmunde (${m}/114 Suura)`,
      req6Label: 'Daawal 6 (Waɗɗii): Dirto Doggol Haa Les',
      req6Pending: 'Dirtaaki Haa Les Tawo',
      goToStepBtn: (n) => `Yah Daawal ${n}`,
      lockedNoticeBefore: 'Butoŋ ',
      lockedNoticeStrongBtn: 'Fuɗɗo Jaaɓngal',
      lockedNoticeMid: ' ina hurma so daawe ',
      lockedNoticeStrongReq: 'WAƊƊIIƊE',
      lockedNoticeAfter:
        ' fof timmii (Daawe 1, 2, 3, e Daawal 4 deftere tafsir 1 timmunde 114 suura) kadi a dirtiima haa les.',
      startNowBtn: 'Fuɗɗo Jaaɓngal Hafalanku Jooni',
      startLockedBtn: 'Fuɗɗo Jaaɓngal (Timmin Sarɗiiji Waɗɗiiɗi Ko Adii)',
    },
  },
};

export function getOnboardingPageContent(
  lang: AppLanguageCode
): OnboardingPageLocaleContent {
  return ONBOARDING_PAGE_CONTENT[lang] ?? ONBOARDING_PAGE_CONTENT.id;
}
