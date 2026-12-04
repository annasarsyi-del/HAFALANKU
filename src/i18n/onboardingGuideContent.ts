import type { AppLanguageCode } from './types';

export interface OnboardingGuideContent {
  dialogAria: string;
  headerTitle: string;
  mandatoryProgress: (completed: number, total: number) => string;
  scrolledDoneShort: string;
  scrolledRequiredShort: string;
  navAria: string;
  requiredBadge: string;
  optionalBadge: string;
  statusReady: string;
  statusPending: string;
  chips: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    step6: string;
  };
  step1: {
    title: string;
    browserTabsAria: string;
    confirmedBtn: string;
    confirmBtn: string;
  };
  step2: {
    title: string;
    nextBtn: string;
  };
  step3: {
    title: string;
    completeBanner: string;
    nextBtn: string;
  };
  step4: {
    badge: string;
    title: string;
    readyBadge: (count: number) => string;
    completeBanner: (count: number) => string;
    partialHint: (maxSurahs: number) => string;
    nextBtn: string;
    optionSuffix: (saved: number, isComplete: boolean) => string;
    downloadingLabel: (kitabTitle: string, surahName: string) => string;
    kitabCompleteBtn: (kitabTitle: string) => string;
    resumeBtn: (saved: number) => string;
    downloadBtn: (kitabTitle: string) => string;
  };
  step5: {
    title: string;
    doneBadge: (surahCount: number) => string;
    skippedBadge: string;
    skipBtn: string;
  };
  step6: {
    badge: string;
    title: string;
  };
  checklist: {
    title: string;
    allReady: string;
    pending: string;
    req1Label: string;
    req2Label: string;
    req3Label: string;
    req4Label: string;
    req6Label: string;
    req2Done: (account: string) => string;
    req2DefaultAccount: string;
    req4Done: (count: number) => string;
    openStepBtn: string;
    startReadyBtn: string;
    startDisabledBtn: string;
  };
}

const CONTENT_BY_LANG: Record<AppLanguageCode, OnboardingGuideContent> = {
  id: {
    dialogAria: 'Persiapan Aplikasi Hafalanku',
    headerTitle: 'Persiapan Aplikasi',
    mandatoryProgress: (c, total) => `${c}/${total} Wajib`,
    scrolledDoneShort: 'Scroll ✓',
    scrolledRequiredShort: 'Scroll ke bawah',
    navAria: 'Navigasi 6 langkah persiapan',
    requiredBadge: 'Wajib',
    optionalBadge: 'Opsional',
    statusReady: 'Siap',
    statusPending: 'Belum',
    chips: {
      step1: '1. Layar Utama',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Audio',
      step6: '6. Mulai',
    },
    step1: {
      title: 'Tambahkan ke Layar Utama',
      browserTabsAria: 'Pilih browser',
      confirmedBtn: 'Sudah Ditambahkan · Langkah 2',
      confirmBtn: 'Konfirmasi Sudah Ditambahkan',
    },
    step2: {
      title: 'Masuk Akun Google',
      nextBtn: 'Langkah 3',
    },
    step3: {
      title: 'Mushaf Offline (604 Hal.)',
      completeBanner: '604 halaman siap offline',
      nextBtn: 'Langkah 4',
    },
    step4: {
      badge: 'Wajib · 114 Surat',
      title: 'Unduh 1 Tafsir Lengkap',
      readyBadge: (count) => `${count} Kitab ✓`,
      completeBanner: (count) => `${count} kitab lengkap (114 surat) siap offline`,
      partialHint: (max) => `Baru ${max}/114 surat · wajib 1 kitab penuh 114 surat`,
      nextBtn: 'Langkah 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Lengkap (114/114)`,
      resumeBtn: (saved) => `Lanjutkan Unduh (${saved}/114 Surat)`,
      downloadBtn: (kitab) => `Unduh ${kitab} (114 Surat)`,
    },
    step5: {
      title: 'Audio Murottal Offline',
      doneBadge: (count) => `${count} Surat`,
      skippedBadge: 'Dilewati',
      skipBtn: 'Lewati · Langkah 6',
    },
    step6: {
      badge: 'Wajib Scroll',
      title: 'Panduan Fitur & Mulai',
    },
    checklist: {
      title: 'Syarat Mulai Aplikasi',
      allReady: 'Siap Mulai',
      pending: 'Belum Lengkap',
      req1Label: '1. Layar Utama',
      req2Label: '2. Akun Google',
      req3Label: '3. Mushaf 604 Hal.',
      req4Label: '4. 1 Tafsir (114 Surat)',
      req6Label: '6. Scroll ke Bawah',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} Kitab ✓`,
      openStepBtn: 'Buka',
      startReadyBtn: 'Mulai Hafalanku',
      startDisabledBtn: 'Lengkapi Syarat Wajib',
    },
  },

  en: {
    dialogAria: 'Hafalanku App Setup',
    headerTitle: 'App Setup',
    mandatoryProgress: (c, total) => `${c}/${total} Required`,
    scrolledDoneShort: 'Scrolled ✓',
    scrolledRequiredShort: 'Scroll to bottom',
    navAria: '6-step setup navigation',
    requiredBadge: 'Required',
    optionalBadge: 'Optional',
    statusReady: 'Ready',
    statusPending: 'Pending',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Audio',
      step6: '6. Start',
    },
    step1: {
      title: 'Add to Home Screen',
      browserTabsAria: 'Select browser',
      confirmedBtn: 'Added · Step 2',
      confirmBtn: 'Confirm Added to Home Screen',
    },
    step2: {
      title: 'Sign In with Google',
      nextBtn: 'Step 3',
    },
    step3: {
      title: 'Offline Mushaf (604 Pages)',
      completeBanner: '604 pages ready offline',
      nextBtn: 'Step 4',
    },
    step4: {
      badge: 'Required · 114 Surahs',
      title: 'Download 1 Complete Tafsir',
      readyBadge: (count) => `${count} Book${count > 1 ? 's' : ''} ✓`,
      completeBanner: (count) => `${count} complete book${count > 1 ? 's' : ''} (114 surahs) saved offline`,
      partialHint: (max) => `${max}/114 surahs only · 1 full 114-surah book required`,
      nextBtn: 'Step 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Complete (114/114)`,
      resumeBtn: (saved) => `Resume Download (${saved}/114 Surahs)`,
      downloadBtn: (kitab) => `Download ${kitab} (114 Surahs)`,
    },
    step5: {
      title: 'Offline Murottal Audio',
      doneBadge: (count) => `${count} Surahs`,
      skippedBadge: 'Skipped',
      skipBtn: 'Skip · Step 6',
    },
    step6: {
      badge: 'Scroll Required',
      title: 'Features & Start App',
    },
    checklist: {
      title: 'Ready to Start Checklist',
      allReady: 'Ready',
      pending: 'Incomplete',
      req1Label: '1. Home Screen',
      req2Label: '2. Google Account',
      req3Label: '3. Mushaf 604 Pages',
      req4Label: '4. 1 Tafsir (114 Surahs)',
      req6Label: '6. Scroll to Bottom',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} Book${count > 1 ? 's' : ''} ✓`,
      openStepBtn: 'Go',
      startReadyBtn: 'Start Hafalanku',
      startDisabledBtn: 'Complete Required Steps',
    },
  },

  ar: {
    dialogAria: 'إعداد تطبيق حافظتي',
    headerTitle: 'إعداد التطبيق',
    mandatoryProgress: (c, total) => `${c}/${total} إلزامي`,
    scrolledDoneShort: 'تم التمرير ✓',
    scrolledRequiredShort: 'مرّر للأسفل',
    navAria: 'خطوات الإعداد الست',
    requiredBadge: 'إلزامي',
    optionalBadge: 'اختياري',
    statusReady: 'جاهز',
    statusPending: 'غير مكتمل',
    chips: {
      step1: '1. الشاشة الرئيسية',
      step2: '2. Google',
      step3: '3. المصحف',
      step4: '4. التفسير',
      step5: '5. الصوت',
      step6: '6. البدء',
    },
    step1: {
      title: 'أضف إلى الشاشة الرئيسية',
      browserTabsAria: 'اختر المتصفح',
      confirmedBtn: 'تمت الإضافة · الخطوة 2',
      confirmBtn: 'تأكيد الإضافة للشاشة الرئيسية',
    },
    step2: {
      title: 'تسجيل الدخول بحساب Google',
      nextBtn: 'الخطوة 3',
    },
    step3: {
      title: 'المصحف دون إنترنت (604 صفحات)',
      completeBanner: '604 صفحات جاهزة دون إنترنت',
      nextBtn: 'الخطوة 4',
    },
    step4: {
      badge: 'إلزامي · 114 سورة',
      title: 'تحميل تفسير كامل واحد',
      readyBadge: (count) => `${count} كتاب ✓`,
      completeBanner: (count) => `${count} كتاب كامل (114 سورة) جاهز دون إنترنت`,
      partialHint: (max) => `تم تحميل ${max}/114 سورة فقط · يلزم كتاب كامل 114 سورة`,
      nextBtn: 'الخطوة 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} مكتمل (114/114)`,
      resumeBtn: (saved) => `استكمال التحميل (${saved}/114 سورة)`,
      downloadBtn: (kitab) => `تحميل ${kitab} (114 سورة)`,
    },
    step5: {
      title: 'صوتيات التلاوة دون إنترنت',
      doneBadge: (count) => `${count} سورة`,
      skippedBadge: 'تم التخطي',
      skipBtn: 'تخطي · الخطوة 6',
    },
    step6: {
      badge: 'مرّر للأسفل',
      title: 'الميزات وبدء التطبيق',
    },
    checklist: {
      title: 'شروط بدء التطبيق',
      allReady: 'جاهز للبدء',
      pending: 'غير مكتمل',
      req1Label: '1. الشاشة الرئيسية',
      req2Label: '2. حساب Google',
      req3Label: '3. المصحف (604 صفحات)',
      req4Label: '4. تفسير واحد (114 سورة)',
      req6Label: '6. التمرير للأسفل',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} كتاب ✓`,
      openStepBtn: 'انتقال',
      startReadyBtn: 'ابدأ حافظتي الآن',
      startDisabledBtn: 'أكمل الخطوات الإلزامية',
    },
  },

  ms: {
    dialogAria: 'Persediaan Aplikasi Hafalanku',
    headerTitle: 'Persediaan Aplikasi',
    mandatoryProgress: (c, total) => `${c}/${total} Wajib`,
    scrolledDoneShort: 'Tatal ✓',
    scrolledRequiredShort: 'Tatal ke bawah',
    navAria: 'Navigasi 6 langkah persediaan',
    requiredBadge: 'Wajib',
    optionalBadge: 'Pilihan',
    statusReady: 'Sedia',
    statusPending: 'Belum',
    chips: {
      step1: '1. Skrin Utama',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Audio',
      step6: '6. Mula',
    },
    step1: {
      title: 'Tambah ke Skrin Utama',
      browserTabsAria: 'Pilih pelayar',
      confirmedBtn: 'Sudah Ditambah · Langkah 2',
      confirmBtn: 'Sahkan Sudah Ditambah',
    },
    step2: {
      title: 'Log Masuk Akaun Google',
      nextBtn: 'Langkah 3',
    },
    step3: {
      title: 'Mushaf Luar Talian (604 Hal.)',
      completeBanner: '604 halaman sedia luar talian',
      nextBtn: 'Langkah 4',
    },
    step4: {
      badge: 'Wajib · 114 Surah',
      title: 'Muat Turun 1 Tafsir Lengkap',
      readyBadge: (count) => `${count} Kitab ✓`,
      completeBanner: (count) => `${count} kitab lengkap (114 surah) sedia luar talian`,
      partialHint: (max) => `Baru ${max}/114 surah · wajib 1 kitab penuh 114 surah`,
      nextBtn: 'Langkah 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Lengkap (114/114)`,
      resumeBtn: (saved) => `Sambung Muat Turun (${saved}/114 Surah)`,
      downloadBtn: (kitab) => `Muat Turun ${kitab} (114 Surah)`,
    },
    step5: {
      title: 'Audio Murottal Luar Talian',
      doneBadge: (count) => `${count} Surah`,
      skippedBadge: 'Dilangkau',
      skipBtn: 'Langkau · Langkah 6',
    },
    step6: {
      badge: 'Wajib Tatal',
      title: 'Panduan Ciri & Mula',
    },
    checklist: {
      title: 'Syarat Mula Aplikasi',
      allReady: 'Sedia Mula',
      pending: 'Belum Lengkap',
      req1Label: '1. Skrin Utama',
      req2Label: '2. Akaun Google',
      req3Label: '3. Mushaf 604 Hal.',
      req4Label: '4. 1 Tafsir (114 Surah)',
      req6Label: '6. Tatal ke Bawah',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} Kitab ✓`,
      openStepBtn: 'Buka',
      startReadyBtn: 'Mula Hafalanku',
      startDisabledBtn: 'Lengkapkan Syarat Wajib',
    },
  },

  fr: {
    dialogAria: 'Préparation de Hafalanku',
    headerTitle: 'Préparation',
    mandatoryProgress: (c, total) => `${c}/${total} Requis`,
    scrolledDoneShort: 'Défilé ✓',
    scrolledRequiredShort: 'Défiler en bas',
    navAria: 'Navigation des 6 étapes',
    requiredBadge: 'Requis',
    optionalBadge: 'Facultatif',
    statusReady: 'Prêt',
    statusPending: 'En attente',
    chips: {
      step1: '1. Accueil',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Audio',
      step6: '6. Démarrer',
    },
    step1: {
      title: 'Ajouter à l’écran d’accueil',
      browserTabsAria: 'Choisir le navigateur',
      confirmedBtn: 'Ajoutée · Étape 2',
      confirmBtn: 'Confirmer l’ajout',
    },
    step2: {
      title: 'Connexion Google',
      nextBtn: 'Étape 3',
    },
    step3: {
      title: 'Mushaf hors ligne (604 pages)',
      completeBanner: '604 pages prêtes hors ligne',
      nextBtn: 'Étape 4',
    },
    step4: {
      badge: 'Requis · 114 sourates',
      title: 'Télécharger 1 Tafsir complet',
      readyBadge: (count) => `${count} livre${count > 1 ? 's' : ''} ✓`,
      completeBanner: (count) => `${count} livre${count > 1 ? 's' : ''} complet (114 sourates) hors ligne`,
      partialHint: (max) => `${max}/114 sourates · 1 livre complet de 114 requis`,
      nextBtn: 'Étape 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} complet (114/114)`,
      resumeBtn: (saved) => `Reprendre (${saved}/114 sourates)`,
      downloadBtn: (kitab) => `Télécharger ${kitab} (114 sourates)`,
    },
    step5: {
      title: 'Audio Murottal hors ligne',
      doneBadge: (count) => `${count} sourates`,
      skippedBadge: 'Ignoré',
      skipBtn: 'Ignorer · Étape 6',
    },
    step6: {
      badge: 'Défiler en bas',
      title: 'Fonctions & Démarrer',
    },
    checklist: {
      title: 'Conditions de démarrage',
      allReady: 'Prêt',
      pending: 'Incomplet',
      req1Label: '1. Écran d’accueil',
      req2Label: '2. Compte Google',
      req3Label: '3. Mushaf 604 pages',
      req4Label: '4. 1 Tafsir (114 sourates)',
      req6Label: '6. Défiler en bas',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} livre${count > 1 ? 's' : ''} ✓`,
      openStepBtn: 'Ouvrir',
      startReadyBtn: 'Démarrer Hafalanku',
      startDisabledBtn: 'Compléter les étapes requises',
    },
  },

  ff: {
    dialogAria: 'Heblo Jaaɓnirgal Hafalanku',
    headerTitle: 'Heblo Jaaɓnirgal',
    mandatoryProgress: (c, total) => `${c}/${total} Waajibi`,
    scrolledDoneShort: 'Yottii ✓',
    scrolledRequiredShort: 'Yotto les',
    navAria: 'Doggol daawal 6 heblo',
    requiredBadge: 'Waajibi',
    optionalBadge: 'Cuɓagol',
    statusReady: 'Hebii',
    statusPending: 'Timmaani',
    chips: {
      step1: '1. Jaajirde',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Daande',
      step6: '6. Fuɗɗo',
    },
    step1: {
      title: 'Ɓeydu e Jaajirde Arannde',
      browserTabsAria: 'Suɓo peerirde',
      confirmedBtn: 'Ɓeydaama · Daawal 2',
      confirmBtn: 'Tabitin Ɓeydugol',
    },
    step2: {
      title: 'Naat e Konte Google',
      nextBtn: 'Daawal 3',
    },
    step3: {
      title: 'Mushaf Offline (Kelle 604)',
      completeBanner: 'Kelle 604 kebii offline',
      nextBtn: 'Daawal 4',
    },
    step4: {
      badge: 'Waajibi · 114 Suura',
      title: 'Aawto Tafsir 1 Timmuɗo',
      readyBadge: (count) => `Deftere ${count} ✓`,
      completeBanner: (count) => `Deftere ${count} timmunde (114 suura) offline`,
      partialHint: (max) => `${max}/114 suura tan · deftere 1 timmunde 114 waajibi`,
      nextBtn: 'Daawal 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Timmii (114/114)`,
      resumeBtn: (saved) => `Jokku Aawtaade (${saved}/114 Suura)`,
      downloadBtn: (kitab) => `Aawto ${kitab} (114 Suura)`,
    },
    step5: {
      title: 'Daande Murottal Offline',
      doneBadge: (count) => `${count} Suura`,
      skippedBadge: 'Diwaama',
      skipBtn: 'Diw · Daawal 6',
    },
    step6: {
      badge: 'Yotto Les',
      title: 'Kuuɗe & Fuɗɗo',
    },
    checklist: {
      title: 'Sarɗiiji Fuɗɗaade',
      allReady: 'Hebii',
      pending: 'Timmaani',
      req1Label: '1. Jaajirde Arannde',
      req2Label: '2. Konte Google',
      req3Label: '3. Mushaf Kelle 604',
      req4Label: '4. Tafsir 1 (114 Suura)',
      req6Label: '6. Yotto Les Kelle',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `Deftere ${count} ✓`,
      openStepBtn: 'Uddit',
      startReadyBtn: 'Fuɗɗo Hafalanku',
      startDisabledBtn: 'Timmin Sarɗiiji Waajibiiji',
    },
  },

  th: {
    dialogAria: 'เตรียมความพร้อมแอป Hafalanku',
    headerTitle: 'เตรียมความพร้อม',
    mandatoryProgress: (c, total) => `จำเป็น ${c}/${total}`,
    scrolledDoneShort: 'เลื่อนสุดแล้ว ✓',
    scrolledRequiredShort: 'เลื่อนลงด้านล่าง',
    navAria: 'แถบนำทาง 6 ขั้นตอน',
    requiredBadge: 'จำเป็น',
    optionalBadge: 'ไม่บังคับ',
    statusReady: 'พร้อม',
    statusPending: 'ยังไม่เสร็จ',
    chips: {
      step1: '1. หน้าจอหลัก',
      step2: '2. Google',
      step3: '3. มุศฮัฟ',
      step4: '4. ตัฟซีร',
      step5: '5. เสียงอ่าน',
      step6: '6. เริ่มใช้งาน',
    },
    step1: {
      title: 'เพิ่มลงหน้าจอหลัก',
      browserTabsAria: 'เลือกเบราว์เซอร์',
      confirmedBtn: 'เพิ่มแล้ว · ขั้นตอน 2',
      confirmBtn: 'ยืนยันการเพิ่มลงหน้าจอหลัก',
    },
    step2: {
      title: 'เข้าสู่ระบบ Google',
      nextBtn: 'ขั้นตอน 3',
    },
    step3: {
      title: 'มุศฮัฟออฟไลน์ (604 หน้า)',
      completeBanner: 'พร้อมใช้งานออฟไลน์ครบ 604 หน้า',
      nextBtn: 'ขั้นตอน 4',
    },
    step4: {
      badge: 'จำเป็น · 114 ซูเราะฮ์',
      title: 'ดาวน์โหลดตัฟซีรครบ 1 เล่ม',
      readyBadge: (count) => `${count} เล่ม ✓`,
      completeBanner: (count) => `บันทึกตัฟซีรครบ 114 ซูเราะฮ์แล้ว ${count} เล่ม`,
      partialHint: (max) => `ดาวน์โหลดแล้ว ${max}/114 · ต้องครบ 114 ซูเราะฮ์อย่างน้อย 1 เล่ม`,
      nextBtn: 'ขั้นตอน 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} ครบแล้ว (114/114)`,
      resumeBtn: (saved) => `ดาวน์โหลดต่อ (${saved}/114 ซูเราะฮ์)`,
      downloadBtn: (kitab) => `ดาวน์โหลด ${kitab} (114 ซูเราะฮ์)`,
    },
    step5: {
      title: 'เสียงอ่านมุร็อตตัลออฟไลน์',
      doneBadge: (count) => `${count} ซูเราะฮ์`,
      skippedBadge: 'ข้ามแล้ว',
      skipBtn: 'ข้าม · ขั้นตอน 6',
    },
    step6: {
      badge: 'เลื่อนลงสุด',
      title: 'ฟีเจอร์ & เริ่มใช้งาน',
    },
    checklist: {
      title: 'ตรวจสอบก่อนเริ่มใช้งาน',
      allReady: 'พร้อมแล้ว',
      pending: 'ยังไม่ครบ',
      req1Label: '1. หน้าจอหลัก',
      req2Label: '2. บัญชี Google',
      req3Label: '3. มุศฮัฟ 604 หน้า',
      req4Label: '4. ตัฟซีร 1 เล่ม (114 ซูเราะฮ์)',
      req6Label: '6. เลื่อนลงด้านล่างสุด',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} เล่ม ✓`,
      openStepBtn: 'ไป',
      startReadyBtn: 'เริ่มใช้งาน Hafalanku',
      startDisabledBtn: 'ทำขั้นตอนจำเป็นให้ครบก่อน',
    },
  },

  tl: {
    dialogAria: 'Paghahanda ng Hafalanku',
    headerTitle: 'Paghahanda ng App',
    mandatoryProgress: (c, total) => `${c}/${total} Kailangan`,
    scrolledDoneShort: 'Nai-scroll ✓',
    scrolledRequiredShort: 'Mag-scroll sa ibaba',
    navAria: 'Nabigasyon ng 6 hakbang',
    requiredBadge: 'Kailangan',
    optionalBadge: 'Opsyonal',
    statusReady: 'Handa',
    statusPending: 'Hindi pa',
    chips: {
      step1: '1. Home Screen',
      step2: '2. Google',
      step3: '3. Mushaf',
      step4: '4. Tafsir',
      step5: '5. Audio',
      step6: '6. Simulan',
    },
    step1: {
      title: 'Idagdag sa Home Screen',
      browserTabsAria: 'Piliin ang browser',
      confirmedBtn: 'Naidagdag na · Hakbang 2',
      confirmBtn: 'Kumpirmahing Naidagdag Na',
    },
    step2: {
      title: 'Mag-sign In sa Google',
      nextBtn: 'Hakbang 3',
    },
    step3: {
      title: 'Offline Mushaf (604 Pahina)',
      completeBanner: '604 pahina handa na offline',
      nextBtn: 'Hakbang 4',
    },
    step4: {
      badge: 'Kailangan · 114 Surah',
      title: 'Mag-download ng 1 Buong Tafsir',
      readyBadge: (count) => `${count} Aklat ✓`,
      completeBanner: (count) => `${count} buong aklat (114 surah) naka-save offline`,
      partialHint: (max) => `${max}/114 surah pa lang · kailangan ng 1 buong 114-surah na aklat`,
      nextBtn: 'Hakbang 5',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} Kumpleto (114/114)`,
      resumeBtn: (saved) => `Ituloy (${saved}/114 Surah)`,
      downloadBtn: (kitab) => `I-download ang ${kitab} (114 Surah)`,
    },
    step5: {
      title: 'Offline Murottal Audio',
      doneBadge: (count) => `${count} Surah`,
      skippedBadge: 'Nilaktawan',
      skipBtn: 'Laktawan · Hakbang 6',
    },
    step6: {
      badge: 'Mag-scroll',
      title: 'Mga Feature & Simulan',
    },
    checklist: {
      title: 'Mga Kailangan Bago Magsimula',
      allReady: 'Handa na',
      pending: 'Hindi pa kumpleto',
      req1Label: '1. Home Screen',
      req2Label: '2. Google Account',
      req3Label: '3. Mushaf 604 Pahina',
      req4Label: '4. 1 Tafsir (114 Surah)',
      req6Label: '6. Mag-scroll sa Ibaba',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} Aklat ✓`,
      openStepBtn: 'Punta',
      startReadyBtn: 'Simulan ang Hafalanku',
      startDisabledBtn: 'Kumpletuhin Muna ang Kailangan',
    },
  },

  ja: {
    dialogAria: 'Hafalanku アプリ準備',
    headerTitle: 'アプリ準備',
    mandatoryProgress: (c, total) => `必須 ${c}/${total}`,
    scrolledDoneShort: '確認済み ✓',
    scrolledRequiredShort: '最下部までスクロール',
    navAria: '6ステップ準備ナビゲーション',
    requiredBadge: '必須',
    optionalBadge: '任意',
    statusReady: '完了',
    statusPending: '未完了',
    chips: {
      step1: '1. ホーム画面',
      step2: '2. Google',
      step3: '3. ムスハフ',
      step4: '4. タフスィール',
      step5: '5. 音声',
      step6: '6. 開始',
    },
    step1: {
      title: 'ホーム画面に追加',
      browserTabsAria: 'ブラウザを選択',
      confirmedBtn: '追加済み · ステップ2へ',
      confirmBtn: 'ホーム画面に追加済みを確認',
    },
    step2: {
      title: 'Googleでログイン',
      nextBtn: 'ステップ3へ',
    },
    step3: {
      title: 'オフラインムスハフ（604頁）',
      completeBanner: '全604ページがオフライン対応済み',
      nextBtn: 'ステップ4へ',
    },
    step4: {
      badge: '必須 · 全114章',
      title: 'タフスィール1冊を完全保存',
      readyBadge: (count) => `${count}冊 ✓`,
      completeBanner: (count) => `全114章タフスィール ${count}冊をオフライン保存済み`,
      partialHint: (max) => `現在 ${max}/114章 · 1冊114章すべて必要です`,
      nextBtn: 'ステップ5へ',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} 完了 (114/114)`,
      resumeBtn: (saved) => `ダウンロード再開 (${saved}/114章)`,
      downloadBtn: (kitab) => `${kitab} を保存（114章）`,
    },
    step5: {
      title: 'オフライン朗誦音声',
      doneBadge: (count) => `${count}章`,
      skippedBadge: 'スキップ済み',
      skipBtn: 'スキップ · ステップ6へ',
    },
    step6: {
      badge: '要スクロール',
      title: '機能紹介＆開始',
    },
    checklist: {
      title: '開始前チェック',
      allReady: '開始可能',
      pending: '未完了あり',
      req1Label: '1. ホーム画面追加',
      req2Label: '2. Googleログイン',
      req3Label: '3. ムスハフ604頁',
      req4Label: '4. タフスィール1冊（114章）',
      req6Label: '6. 最下部までスクロール',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count}冊 ✓`,
      openStepBtn: '移動',
      startReadyBtn: 'Hafalanku を開始',
      startDisabledBtn: '必須ステップを完了してください',
    },
  },

  zh: {
    dialogAria: 'Hafalanku 应用准备',
    headerTitle: '应用准备',
    mandatoryProgress: (c, total) => `必填 ${c}/${total}`,
    scrolledDoneShort: '已到底部 ✓',
    scrolledRequiredShort: '请滑至底部',
    navAria: '6步准备导航',
    requiredBadge: '必填',
    optionalBadge: '可选',
    statusReady: '已就绪',
    statusPending: '未完成',
    chips: {
      step1: '1. 主屏幕',
      step2: '2. Google',
      step3: '3. 古兰经',
      step4: '4. 注释',
      step5: '5. 音频',
      step6: '6. 开始',
    },
    step1: {
      title: '添加到主屏幕',
      browserTabsAria: '选择浏览器',
      confirmedBtn: '已添加 · 第 2 步',
      confirmBtn: '确认已添加到主屏幕',
    },
    step2: {
      title: '登录 Google 账号',
      nextBtn: '第 3 步',
    },
    step3: {
      title: '离线古兰经（604 页）',
      completeBanner: '全部 604 页已离线就绪',
      nextBtn: '第 4 步',
    },
    step4: {
      badge: '必填 · 114 章',
      title: '下载 1 本完整注释',
      readyBadge: (count) => `${count} 本 ✓`,
      completeBanner: (count) => `已离线保存 ${count} 本完整注释（114 章）`,
      partialHint: (max) => `当前 ${max}/114 章 · 至少需完整下载 1 本 114 章`,
      nextBtn: '第 5 步',
      optionSuffix: (saved, isComplete) =>
        ` (${saved}/114)${isComplete ? ' ✓' : ''}`,
      downloadingLabel: (kitab, surah) => `${kitab} · ${surah}`,
      kitabCompleteBtn: (kitab) => `${kitab} 已完成 (114/114)`,
      resumeBtn: (saved) => `继续下载 (${saved}/114 章)`,
      downloadBtn: (kitab) => `下载 ${kitab}（114 章）`,
    },
    step5: {
      title: '离线诵读音频',
      doneBadge: (count) => `${count} 章`,
      skippedBadge: '已跳过',
      skipBtn: '跳过 · 第 6 步',
    },
    step6: {
      badge: '需滑至底部',
      title: '功能概览与开始',
    },
    checklist: {
      title: '开始前检查',
      allReady: '可以开始',
      pending: '未完成',
      req1Label: '1. 添加到主屏幕',
      req2Label: '2. Google 账号',
      req3Label: '3. 离线古兰经 604 页',
      req4Label: '4. 1 本注释（114 章）',
      req6Label: '6. 滚动至页面底部',
      req2Done: (acc) => acc,
      req2DefaultAccount: 'Google',
      req4Done: (count) => `${count} 本 ✓`,
      openStepBtn: '前往',
      startReadyBtn: '立即开始 Hafalanku',
      startDisabledBtn: '请先完成必填步骤',
    },
  },
};

export function getOnboardingGuideContent(
  lang: AppLanguageCode
): OnboardingGuideContent {
  return CONTENT_BY_LANG[lang] ?? CONTENT_BY_LANG.id;
}
