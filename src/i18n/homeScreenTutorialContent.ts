import type { AppLanguageCode } from './types';

export type TutorialBrowserTab = 'safari' | 'chrome' | 'firefox';

export interface BrowserTutorialSteps {
  tabLabel: string;
  platformBadge: string;
  subtitle: string;
  step1: string;
  step2: string;
  step3: string;
  tip: string;
}

export interface HomeScreenTutorialLocaleContent {
  dir: 'ltr' | 'rtl';
  edgeMenuBtn: string;
  step6NextToStep7Btn: string;
  step7Title: string;
  step7Desc: string;
  step7FinishBtn: string;
  modalTitle: string;
  modalSubtitle: string;
  closeAria: string;
  autoInstallBtn: string;
  alreadyInstalledTag: string;
  copyLinkBtn: string;
  linkCopiedBtn: string;
  understoodBtn: string;
  browsers: Record<TutorialBrowserTab, BrowserTutorialSteps>;
}

export const HOME_SCREEN_TUTORIAL_CONTENT: Record<
  AppLanguageCode,
  HomeScreenTutorialLocaleContent
> = {
  id: {
    dir: 'ltr',
    edgeMenuBtn: 'Cara Pasang ke Layar Utama',
    step6NextToStep7Btn: 'Lanjut: Pasang ke Layar Utama',
    step7Title: 'Langkah 1: Tambahkan Aplikasi ke Layar Utama',
    step7Desc:
      'Pasang HAFALANKU ke layar utama perangkat Anda lewat Safari, Google Chrome, atau Mozilla Firefox agar bisa dibuka cepat seperti aplikasi penuh dan siap digunakan offline.',
    step7FinishBtn: 'Selesai & Mulai Gunakan Aplikasi',
    modalTitle: 'Cara Pasang ke Layar Utama',
    modalSubtitle: 'Pilih browser yang Anda gunakan: Safari · Chrome · Mozilla Firefox',
    closeAria: 'Tutup panduan pasang ke layar utama',
    autoInstallBtn: 'Pasang Otomatis ke Layar Utama',
    alreadyInstalledTag: 'Aplikasi sudah terpasang di layar utama perangkat Anda',
    copyLinkBtn: 'Salin Tautan Aplikasi',
    linkCopiedBtn: 'Tautan Tersalin!',
    understoodBtn: 'Mengerti & Tutup',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Gunakan browser Safari untuk menambahkan ikon HAFALANKU ke layar utama iPhone atau iPad:',
        step1:
          'Buka halaman ini di Safari, lalu ketuk ikon Bagikan (Share — kotak dengan panah ke atas) di bilah bawah atau atas layar.',
        step2:
          'Gulir daftar menu ke bawah, lalu pilih "Tambah ke Layar Utama" (Add to Home Screen).',
        step3:
          'Ketuk "Tambah" (Add) di pojok kanan atas. Ikon HAFALANKU kini siap dibuka dari layar utama Anda.',
        tip: 'Tips: Membuka HAFALANKU dari layar utama di iPhone/iPad juga mengaktifkan pengingat murajaah harian dan tampilan layar penuh.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Desktop (Chrome)',
        subtitle:
          'Gunakan Google Chrome untuk menginstal atau menambahkan HAFALANKU ke layar utama:',
        step1:
          'Buka HAFALANKU di Google Chrome, lalu ketuk ikon menu titik tiga (⋮) di pojok kanan atas layar.',
        step2:
          'Pilih menu "Tambahkan ke layar utama" (Add to Home screen) atau "Instal aplikasi" (Install app).',
        step3:
          'Ketuk "Instal" atau "Tambah" pada kotak konfirmasi, maka aplikasi akan muncul di layar utama Anda.',
        tip: 'Tips: Jika tombol "Pasang Otomatis ke Layar Utama" di atas muncul, Anda cukup mengetuknya sekali untuk memasang langsung.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Desktop (Mozilla)',
        subtitle:
          'Gunakan Mozilla Firefox untuk menyimpan pintasan aplikasi HAFALANKU ke layar beranda:',
        step1:
          'Buka HAFALANKU di Mozilla Firefox, lalu ketuk ikon menu titik tiga (⋮) di samping bilah alamat.',
        step2:
          'Pilih "Instal" (Install) atau "Tambahkan ke layar beranda" (Add to Home screen).',
        step3:
          'Ketuk "Tambah" pada jendela konfirmasi untuk menempatkan ikon HAFALANKU di layar utama perangkat Anda.',
        tip: 'Tips: Di Firefox komputer/laptop, Anda juga dapat menyematkan tab atau memasang situs sebagai aplikasi web dari bilah alamat.',
      },
    },
  },

  en: {
    dir: 'ltr',
    edgeMenuBtn: 'How to Add to Home Screen',
    step6NextToStep7Btn: 'Next: Add to Home Screen Guide',
    step7Title: 'Step 1: Add the App to Your Home Screen',
    step7Desc:
      'Add HAFALANKU to your device Home Screen via Safari, Google Chrome, or Mozilla Firefox for instant full-screen access and reliable offline use.',
    step7FinishBtn: 'Finish & Start Using the App',
    modalTitle: 'Add to Home Screen Tutorial',
    modalSubtitle: 'Choose your browser: Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'Close Home Screen installation guide',
    autoInstallBtn: 'Install App Automatically Now',
    alreadyInstalledTag: 'HAFALANKU is already installed on your Home Screen',
    copyLinkBtn: 'Copy App Link',
    linkCopiedBtn: 'Link Copied!',
    understoodBtn: 'Got It & Close',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Follow these steps in Safari to add HAFALANKU to your iPhone or iPad Home Screen:',
        step1:
          'Open this page in Safari and tap the Share icon (square with an upward arrow) in the bottom or top toolbar.',
        step2:
          'Scroll down the Share menu and tap "Add to Home Screen".',
        step3:
          'Tap "Add" in the top-right corner. HAFALANKU will now appear on your Home Screen like a native app.',
        tip: 'Tip: Launching from the Home Screen on iOS/iPadOS enables full-screen mode and daily murajaah notifications.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Desktop (Chrome)',
        subtitle:
          'Follow these steps in Google Chrome to install HAFALANKU to your Home Screen:',
        step1:
          'Open HAFALANKU in Google Chrome and tap the three-dot menu icon (⋮) in the top-right corner.',
        step2:
          'Tap "Add to Home screen" or "Install app" from the menu.',
        step3:
          'Tap "Install" or "Add" on the confirmation prompt to place the HAFALANKU icon on your Home Screen.',
        tip: 'Tip: If the "Install App Automatically Now" button appears above, tap it for one-click installation.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Desktop (Mozilla)',
        subtitle:
          'Follow these steps in Mozilla Firefox to add HAFALANKU to your Home Screen:',
        step1:
          'Open HAFALANKU in Mozilla Firefox and tap the three-dot menu icon (⋮) next to the address bar.',
        step2:
          'Select "Install" or "Add to Home screen" from the browser menu.',
        step3:
          'Tap "Add" to confirm and place the HAFALANKU shortcut directly on your Home Screen.',
        tip: 'Tip: You can copy the app link below if you want to paste and open it in another browser.',
      },
    },
  },

  ar: {
    dir: 'rtl',
    edgeMenuBtn: 'طريقة الإضافة إلى الشاشة الرئيسية',
    step6NextToStep7Btn: 'التالي: الإضافة إلى الشاشة الرئيسية',
    step7Title: 'الخطوة ١: إضافة التطبيق إلى الشاشة الرئيسية',
    step7Desc:
      'أضف تطبيق HAFALANKU إلى الشاشة الرئيسية لجهازك عبر Safari أو Google Chrome أو Mozilla Firefox للوصول السريع بملء الشاشة والعمل دون إنترنت.',
    step7FinishBtn: 'إنهاء والبدء باستخدام التطبيق',
    modalTitle: 'طريقة الإضافة إلى الشاشة الرئيسية',
    modalSubtitle: 'اختر المتصفح الذي تستخدمه: Safari · Chrome · Mozilla Firefox',
    closeAria: 'إغلاق شرح الإضافة إلى الشاشة الرئيسية',
    autoInstallBtn: 'تثبيت التطبيق تلقائيًا الآن',
    alreadyInstalledTag: 'التطبيق مثبّت بالفعل على الشاشة الرئيسية لجهازك',
    copyLinkBtn: 'نسخ رابط التطبيق',
    linkCopiedBtn: 'تم نسخ الرابط!',
    understoodBtn: 'فهمت وإغلاق',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'آيفون · آيباد · ماك (Safari)',
        subtitle:
          'استخدم متصفح Safari لإضافة أيقونة تطبيق HAFALANKU إلى الشاشة الرئيسية في آيفون أو آيباد:',
        step1:
          'افتح هذه الصفحة في متصفح Safari، ثم اضغط على أيقونة المشاركة (Share — المربع الذي يخرج منه سهم للأعلى).',
        step2:
          'مرّر القائمة للأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).',
        step3:
          'اضغط على «إضافة» (Add) في الزاوية العلوية ليظهر التطبيق مباشرة على شاشتك الرئيسية.',
        tip: 'نصيحة: فتح التطبيق من الشاشة الرئيسية في آيفون وآيباد يتيح وضع ملء الشاشة والتذكير اليومي للمراجعة.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'أندرويد · الكمبيوتر (Chrome)',
        subtitle:
          'استخدم متصفح Google Chrome لتثبيت تطبيق HAFALANKU على الشاشة الرئيسية:',
        step1:
          'افتح التطبيق في Google Chrome، ثم اضغط على قائمة النقاط الثلاث (⋮) في أعلى الزاوية.',
        step2:
          'اختر «الإضافة إلى الشاشة الرئيسية» (Add to Home screen) أو «تثبيت التطبيق» (Install app).',
        step3:
          'اضغط على «تثبيت» أو «إضافة» في نافذة التأكيد ليتم إنشاء أيقونة التطبيق فورًا.',
        tip: 'نصيحة: إذا ظهر زر «تثبيت التطبيق تلقائيًا الآن» أعلاه، يمكنك الضغط عليه للتثبيت بضغطة واحدة.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'أندرويد · الكمبيوتر (Mozilla)',
        subtitle:
          'استخدم متصفح Mozilla Firefox لإضافة تطبيق HAFALANKU إلى الشاشة الرئيسية:',
        step1:
          'افتح التطبيق في Mozilla Firefox، ثم اضغط على قائمة النقاط الثلاث (⋮) بجانب شريط العنوان.',
        step2:
          'اختر «تثبيت» (Install) أو «إضافة إلى الشاشة الرئيسية» (Add to Home screen).',
        step3:
          'اضغط على «إضافة» لتأكيد وضع أيقونة HAFALANKU على الشاشة الرئيسية لجهازك.',
        tip: 'نصيحة: يمكنك نسخ رابط التطبيق أدناه للصقه وفتحه في المتصفح المفضل لديك.',
      },
    },
  },

  ms: {
    dir: 'ltr',
    edgeMenuBtn: 'Cara Pasang ke Skrin Utama',
    step6NextToStep7Btn: 'Seterusnya: Pasang ke Skrin Utama',
    step7Title: 'Langkah 1: Tambah Aplikasi ke Skrin Utama',
    step7Desc:
      'Pasang HAFALANKU ke skrin utama peranti anda melalui Safari, Google Chrome atau Mozilla Firefox untuk akses pantas skrin penuh dan kegunaan luar talian.',
    step7FinishBtn: 'Selesai & Mula Gunakan Aplikasi',
    modalTitle: 'Tutorial Pasang ke Skrin Utama',
    modalSubtitle: 'Pilih pelayar anda: Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'Tutup panduan pasang ke skrin utama',
    autoInstallBtn: 'Pasang Automatik ke Skrin Utama',
    alreadyInstalledTag: 'Aplikasi sudah dipasang pada skrin utama peranti anda',
    copyLinkBtn: 'Salin Pautan Aplikasi',
    linkCopiedBtn: 'Pautan Disalin!',
    understoodBtn: 'Faham & Tutup',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Ikuti langkah ini di Safari untuk menambah HAFALANKU ke Skrin Utama iPhone atau iPad:',
        step1:
          'Buka halaman ini di Safari dan ketik ikon Kongsi (Share — kotak dengan anak panah ke atas) pada bar alat.',
        step2:
          'Tatal ke bawah dan pilih "Tambah ke Skrin Utama" (Add to Home Screen).',
        step3:
          'Ketik "Tambah" (Add) di penjuru kanan atas. Ikon HAFALANKU kini tersedia di Skrin Utama anda.',
        tip: 'Tip: Membuka aplikasi dari Skrin Utama di iOS/iPadOS turut mengaktifkan peringatan murajaah harian.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Desktop (Chrome)',
        subtitle:
          'Ikuti langkah ini di Google Chrome untuk memasang HAFALANKU ke Skrin Utama:',
        step1:
          'Buka HAFALANKU di Google Chrome dan ketik ikon menu tiga titik (⋮) di penjuru kanan atas.',
        step2:
          'Pilih "Tambah ke skrin utama" (Add to Home screen) atau "Pasang aplikasi" (Install app).',
        step3:
          'Ketik "Pasang" atau "Tambah" pada tetingkap pengesahan untuk meletakkan ikon di Skrin Utama.',
        tip: 'Tip: Jika butang "Pasang Automatik ke Skrin Utama" muncul di atas, ketik untuk pemasangan satu klik.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Desktop (Mozilla)',
        subtitle:
          'Ikuti langkah ini di Mozilla Firefox untuk menambah HAFALANKU ke Skrin Utama:',
        step1:
          'Buka HAFALANKU di Mozilla Firefox dan ketik ikon menu tiga titik (⋮) di sebelah bar alamat.',
        step2:
          'Pilih "Pasang" (Install) atau "Tambah ke skrin utama" (Add to Home screen).',
        step3:
          'Ketik "Tambah" untuk mengesahkan dan menyimpan pintasan HAFALANKU pada Skrin Utama anda.',
        tip: 'Tip: Anda boleh menyalin pautan aplikasi di bawah untuk dibuka dalam pelayar pilihan anda.',
      },
    },
  },

  fr: {
    dir: 'ltr',
    edgeMenuBtn: 'Ajouter à l’écran d’accueil',
    step6NextToStep7Btn: 'Suivant : Ajouter à l’écran d’accueil',
    step7Title: 'Étape 1 : Ajouter l’application à l’écran d’accueil',
    step7Desc:
      'Installez HAFALANKU sur votre écran d’accueil via Safari, Google Chrome ou Mozilla Firefox pour un accès rapide en plein écran et hors ligne.',
    step7FinishBtn: 'Terminer et utiliser l’application',
    modalTitle: 'Tutoriel : Ajouter à l’écran d’accueil',
    modalSubtitle: 'Choisissez votre navigateur : Safari · Chrome · Mozilla Firefox',
    closeAria: 'Fermer le tutoriel d’installation',
    autoInstallBtn: 'Installer automatiquement maintenant',
    alreadyInstalledTag: 'L’application est déjà installée sur votre écran d’accueil',
    copyLinkBtn: 'Copier le lien de l’application',
    linkCopiedBtn: 'Lien copié !',
    understoodBtn: 'Compris et fermer',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Dans Safari, suivez ces étapes pour ajouter HAFALANKU à l’écran d’accueil de votre iPhone ou iPad :',
        step1:
          'Ouvrez cette page dans Safari et appuyez sur l’icône Partager (carré avec une flèche vers le haut).',
        step2:
          'Faites défiler le menu et sélectionnez « Sur l’écran d’accueil » (Add to Home Screen).',
        step3:
          'Appuyez sur « Ajouter » en haut à droite. L’icône HAFALANKU apparaîtra sur votre écran d’accueil.',
        tip: 'Astuce : L’ouverture depuis l’écran d’accueil sur iOS/iPadOS active le plein écran et les rappels quotidiens.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Ordinateur (Chrome)',
        subtitle:
          'Dans Google Chrome, suivez ces étapes pour installer HAFALANKU sur votre écran d’accueil :',
        step1:
          'Ouvrez HAFALANKU dans Google Chrome et appuyez sur le menu à trois points (⋮) en haut à droite.',
        step2:
          'Sélectionnez « Ajouter à l’écran d’accueil » ou « Installer l’application ».',
        step3:
          'Confirmez en appuyant sur « Installer » ou « Ajouter » pour placer l’application sur votre écran.',
        tip: 'Astuce : Si le bouton « Installer automatiquement maintenant » apparaît ci-dessus, cliquez dessus directement.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Ordinateur (Mozilla)',
        subtitle:
          'Dans Mozilla Firefox, suivez ces étapes pour ajouter HAFALANKU à votre écran d’accueil :',
        step1:
          'Ouvrez HAFALANKU dans Mozilla Firefox et appuyez sur le menu à trois points (⋮) près de la barre d’adresse.',
        step2:
          'Choisissez « Installer » ou « Ajouter à l’écran d’accueil ».',
        step3:
          'Appuyez sur « Ajouter » pour placer le raccourci HAFALANKU sur votre écran d’accueil.',
        tip: 'Astuce : Vous pouvez copier le lien ci-dessous pour l’ouvrir dans le navigateur de votre choix.',
      },
    },
  },

  ff: {
    dir: 'ltr',
    edgeMenuBtn: 'No Ɓeydirtee e Yaynirde Mawnde',
    step6NextToStep7Btn: 'Yeeso: Ɓeydu e Yaynirde Mawnde',
    step7Title: 'Daawal 1: Ɓeydu App oo e Yaynirde Mawnde',
    step7Desc:
      'Ɓeydu HAFALANKU e yaynirde mawnde kaɓirgal maa rewrude e Safari, Google Chrome walla Mozilla Firefox ngam udditde ɗum e jaawgol tawa alaa enternet.',
    step7FinishBtn: 'Timmin & Fuɗɗo Huutoraade App',
    modalTitle: 'No App Ɓeydirtee e Yaynirde Mawnde',
    modalSubtitle: 'Suɓo wanngorde maa: Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'Uddu tinndinoore aawtugol',
    autoInstallBtn: 'Aawto e Yaynirde Mawnde Jooni',
    alreadyInstalledTag: 'App oo aawtaama kisa e yaynirde mawnde maa',
    copyLinkBtn: 'Natto Jokkol App',
    linkCopiedBtn: 'Jokkol Nattitaama!',
    understoodBtn: 'Faamii & Uddu',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Rew ɗee laabi e Safari ngam ɓeydude HAFALANKU e yaynirde iPhone walla iPad maa:',
        step1:
          'Uddit ndee hello e Safari, meeɗ maande Lollir (Share —ها kaaƴel ngel kurol fayi dow).',
        step2:
          'Tar les e doggol ngol, suɓo "Add to Home Screen" (Ɓeydu e Yaynirde Mawnde).',
        step3:
          'Meeɗ "Add" (Ɓeydu) e ŋorol ñaamol dow ngam joɗɗinde HAFALANKU e yaynirde maa.',
        tip: 'Tinndinoore: Udditde app oo e yaynirde mawnde iPhone/iPad ina gollina ciftinooje ñalawma kala.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Ordinateer (Chrome)',
        subtitle:
          'Rew ɗee laabi e Google Chrome ngam aawtaade HAFALANKU e yaynirde mawnde:',
        step1:
          'Uddit HAFALANKU e Google Chrome, meeɗ maande toɓɓe tati (⋮) e ŋorol ñaamol dow.',
        step2:
          'Suɓo "Add to Home screen" walla "Install app" (Aawto app).',
        step3:
          'Meeɗ "Install" walla "Add" ngam tabitinde aawtugol ngol e yaynirde maa.',
        tip: 'Tinndinoore: So butoŋ "Aawto e Yaynirde Mawnde Jooni" feeñii dow ɗoo, meeɗ ɗum laawol gootol.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Ordinateer (Mozilla)',
        subtitle:
          'Rew ɗee laabi e Mozilla Firefox ngam ɓeydude HAFALANKU e yaynirde mawnde:',
        step1:
          'Uddit HAFALANKU e Mozilla Firefox, meeɗ maande toɓɓe tati (⋮) sara ñiiƴirde adres.',
        step2:
          'Suɓo "Install" walla "Add to Home screen" e doggol wanngorde ndee.',
        step3:
          'Meeɗ "Add" ngam mooftude maande HAFALANKU e yaynirde mawnde kaɓirgal maa.',
        tip: 'Tinndinoore: Aɗa waawi nattude jokkol app ngol les ɗoo ngam udditde ɗum e wanngorde woɗnde.',
      },
    },
  },

  th: {
    dir: 'ltr',
    edgeMenuBtn: 'วิธีเพิ่มแอปลงในหน้าจอโฮม',
    step6NextToStep7Btn: 'ถัดไป: วิธีเพิ่มลงหน้าจอโฮม',
    step7Title: 'ขั้นตอนที่ 1: เพิ่มแอปลงในหน้าจอโฮม',
    step7Desc:
      'ติดตั้ง HAFALANKU ลงบนหน้าจอโฮมผ่าน Safari, Google Chrome หรือ Mozilla Firefox เพื่อเปิดใช้งานเต็มหน้าจอได้ทันทีและใช้งานออฟไลน์ได้อย่างสมบูรณ์',
    step7FinishBtn: 'เสร็จสิ้นและเริ่มใช้งานแอป',
    modalTitle: 'วิธีเพิ่มแอปลงในหน้าจอโฮม',
    modalSubtitle: 'เลือกเบราว์เซอร์ที่คุณใช้: Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'ปิดคู่มือการเพิ่มลงหน้าจอโฮม',
    autoInstallBtn: 'ติดตั้งลงหน้าจอโฮมอัตโนมัติ',
    alreadyInstalledTag: 'ติดตั้งแอปลงบนหน้าจอโฮมของอุปกรณ์นี้เรียบร้อยแล้ว',
    copyLinkBtn: 'คัดลอกลิงก์แอป',
    linkCopiedBtn: 'คัดลอกลิงก์แล้ว!',
    understoodBtn: 'เข้าใจแล้วและปิด',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'ขั้นตอนสำหรับเบราว์เซอร์ Safari เพื่อเพิ่ม HAFALANKU ลงบนหน้าจอโฮมของ iPhone หรือ iPad:',
        step1:
          'เปิดหน้านี้ใน Safari แล้วแตะไอคอน แชร์ (Share — รูปสี่เหลี่ยมที่มีลูกศรชี้ขึ้น) บนแถบเมนู',
        step2:
          'เลื่อนเมนูลงมาแล้วเลือก "เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)',
        step3:
          'แตะ "เพิ่ม" (Add) ที่มุมขวาบน ไอคอน HAFALANKU จะแสดงบนหน้าจอโฮมของคุณทันที',
        tip: 'เคล็ดลับ: การเปิดจากหน้าจอโฮมบน iPhone/iPad จะช่วยเปิดใช้งานโหมดเต็มจอและการแจ้งเตือนทบทวนรายวัน',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · คอมพิวเตอร์ (Chrome)',
        subtitle:
          'ขั้นตอนสำหรับ Google Chrome เพื่อติดตั้ง HAFALANKU ลงบนหน้าจอโฮม:',
        step1:
          'เปิด HAFALANKU ใน Google Chrome แล้วแตะไอคอนเมนูจุดสามจุด (⋮) ที่มุมขวาบน',
        step2:
          'เลือก "เพิ่มลงในหน้าจอหลัก" (Add to Home screen) หรือ "ติดตั้งแอป" (Install app)',
        step3:
          'แตะ "ติดตั้ง" หรือ "เพิ่ม" ในหน้าต่างยืนยันเพื่อวางไอคอนแอปบนหน้าจอโฮม',
        tip: 'เคล็ดลับ: หากมีปุ่ม "ติดตั้งลงหน้าจอโฮมอัตโนมัติ" ปรากฏด้านบน คุณสามารถแตะเพื่อติดตั้งได้ในคลิกเดียว',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · คอมพิวเตอร์ (Mozilla)',
        subtitle:
          'ขั้นตอนสำหรับ Mozilla Firefox เพื่อเพิ่ม HAFALANKU ลงบนหน้าจอโฮม:',
        step1:
          'เปิด HAFALANKU ใน Mozilla Firefox แล้วแตะไอคอนเมนูจุดสามจุด (⋮) ข้างแถบที่อยู่เว็บ',
        step2:
          'เลือก "ติดตั้ง" (Install) หรือ "เพิ่มลงในหน้าจอหลัก" (Add to Home screen)',
        step3:
          'แตะ "เพิ่ม" เพื่อยืนยันและสร้างทางลัด HAFALANKU บนหน้าจอโฮมของคุณ',
        tip: 'เคล็ดลับ: คุณสามารถคัดลอกลิงก์แอปด้านล่างเพื่อนำไปเปิดในเบราว์เซอร์ที่ต้องการได้',
      },
    },
  },

  tl: {
    dir: 'ltr',
    edgeMenuBtn: 'Paano Idagdag sa Home Screen',
    step6NextToStep7Btn: 'Susunod: Idagdag sa Home Screen',
    step7Title: 'Hakbang 1: Idagdag ang App sa Home Screen',
    step7Desc:
      'Ilagay ang HAFALANKU sa iyong Home Screen gamit ang Safari, Google Chrome, o Mozilla Firefox para sa mabilis na full-screen access at paggamit kahit offline.',
    step7FinishBtn: 'Tapusin at Simulang Gamitin ang App',
    modalTitle: 'Paano Idagdag sa Home Screen',
    modalSubtitle: 'Piliin ang iyong browser: Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'Isara ang gabay sa pag-install sa Home Screen',
    autoInstallBtn: 'I-install nang Awtomatiko Ngayon',
    alreadyInstalledTag: 'Naka-install na ang app sa iyong Home Screen',
    copyLinkBtn: 'Kopyahin ang Link ng App',
    linkCopiedBtn: 'Nakopya na ang Link!',
    understoodBtn: 'Naintindihan at Isara',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Sundin ang mga hakbang sa Safari upang maidagdag ang HAFALANKU sa Home Screen ng iPhone o iPad:',
        step1:
          'Buksan ang pahinang ito sa Safari at pindutin ang Share icon (parisukat na may palaso pataas) sa toolbar.',
        step2:
          'Mag-scroll pababa sa menu at piliin ang "Add to Home Screen" (Idagdag sa Home Screen).',
        step3:
          'Pindutin ang "Add" sa kanang itaas. Lalabas na ang icon ng HAFALANKU sa iyong Home Screen.',
        tip: 'Tip: Ang pagbubukas mula sa Home Screen sa iOS/iPadOS ay nagbibigay-daan sa full-screen mode at araw-araw na paalala.',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · Desktop (Chrome)',
        subtitle:
          'Sundin ang mga hakbang sa Google Chrome upang mai-install ang HAFALANKU sa Home Screen:',
        step1:
          'Buksan ang HAFALANKU sa Google Chrome at pindutin ang three-dot menu icon (⋮) sa kanang itaas.',
        step2:
          'Piliin ang "Add to Home screen" o "Install app" mula sa menu.',
        step3:
          'Pindutin ang "Install" o "Add" sa lalabas na kumpirmasyon upang mailagay sa Home Screen.',
        tip: 'Tip: Kung lumabas ang button na "I-install nang Awtomatiko Ngayon" sa itaas, pindutin ito para sa isang-click na pag-install.',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · Desktop (Mozilla)',
        subtitle:
          'Sundin ang mga hakbang sa Mozilla Firefox upang maidagdag ang HAFALANKU sa Home Screen:',
        step1:
          'Buksan ang HAFALANKU sa Mozilla Firefox at pindutin ang three-dot menu icon (⋮) sa tabi ng address bar.',
        step2:
          'Piliin ang "Install" o "Add to Home screen" mula sa menu.',
        step3:
          'Pindutin ang "Add" upang makumpirma at mailagay ang HAFALANKU sa iyong Home Screen.',
        tip: 'Tip: Maaari mong kopyahin ang link ng app sa ibaba upang buksan sa ibang browser.',
      },
    },
  },

  ja: {
    dir: 'ltr',
    edgeMenuBtn: 'ホーム画面への追加方法',
    step6NextToStep7Btn: '次へ：ホーム画面への追加方法',
    step7Title: 'ステップ 1：アプリをホーム画面に追加',
    step7Desc:
      'Safari、Google Chrome、または Mozilla Firefox から HAFALANKU をホーム画面に追加すると、ネイティブアプリのように全画面で素早く起動しオフラインでも快適に使えます。',
    step7FinishBtn: '完了してアプリを使い始める',
    modalTitle: 'ホーム画面への追加チュートリアル',
    modalSubtitle: 'ご利用のブラウザを選択：Safari · Google Chrome · Mozilla Firefox',
    closeAria: 'ホーム画面追加ガイドを閉じる',
    autoInstallBtn: 'ワンタップでホーム画面にインストール',
    alreadyInstalledTag: 'この端末のホーム画面にすでに追加されています',
    copyLinkBtn: 'アプリのリンクをコピー',
    linkCopiedBtn: 'リンクをコピーしました！',
    understoodBtn: '確認して閉じる',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          'Safari で HAFALANKU を iPhone / iPad のホーム画面に追加する手順：',
        step1:
          'Safari でこのページを開き、画面下部（または上部）の「共有」アイコン（上向き矢印の四角）をタップします。',
        step2:
          'メニューを下にスクロールし、「ホーム画面に追加」を選択します。',
        step3:
          '右上の「追加」をタップすると、ホーム画面に HAFALANKU のアイコンが作成されます。',
        tip: 'ヒント：iPhone/iPad でホーム画面から起動すると、全画面表示と毎日の復習通知が有効になります。',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · PC (Chrome)',
        subtitle:
          'Google Chrome で HAFALANKU をホーム画面にインストールする手順：',
        step1:
          'Google Chrome で HAFALANKU を開き、右上のメニューアイコン（⋮）をタップします。',
        step2:
          'メニューから「ホーム画面に追加」または「アプリをインストール」を選択します。',
        step3:
          '確認画面で「インストール」または「追加」をタップするとホーム画面に追加されます。',
        tip: 'ヒント：上の「ワンタップでホーム画面にインストール」ボタンが表示されている場合は、そのままタップして追加できます。',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · PC (Mozilla)',
        subtitle:
          'Mozilla Firefox で HAFALANKU をホーム画面に追加する手順：',
        step1:
          'Mozilla Firefox で HAFALANKU を開き、アドレスバー横のメニューアイコン（⋮）をタップします。',
        step2:
          'メニューから「インストール」または「ホーム画面に追加」を選択します。',
        step3:
          '「追加」をタップして確定すると、ホーム画面に HAFALANKU ショートカットが配置されます。',
        tip: 'ヒント：下のボタンからリンクをコピーして、お好みのブラウザに貼り付けて開くこともできます。',
      },
    },
  },

  zh: {
    dir: 'ltr',
    edgeMenuBtn: '如何添加到主屏幕',
    step6NextToStep7Btn: '下一步：添加到主屏幕教程',
    step7Title: '第 1 步：将应用添加到主屏幕',
    step7Desc:
      '通过 Safari、Google Chrome 或 Mozilla Firefox 将 HAFALANKU 添加到设备主屏幕，即可像原生应用一样全屏秒开并支持随时离线使用。',
    step7FinishBtn: '完成并开始使用应用',
    modalTitle: '添加到主屏幕教程',
    modalSubtitle: '请选择您使用的浏览器：Safari · Google Chrome · Mozilla Firefox',
    closeAria: '关闭添加到主屏幕教程',
    autoInstallBtn: '一键自动安装到主屏幕',
    alreadyInstalledTag: '应用已安装在您的主屏幕上',
    copyLinkBtn: '复制应用链接',
    linkCopiedBtn: '链接已复制！',
    understoodBtn: '明白了，关闭',
    browsers: {
      safari: {
        tabLabel: 'Safari',
        platformBadge: 'iPhone · iPad · Mac (Safari)',
        subtitle:
          '在 Safari 浏览器中将 HAFALANKU 添加到 iPhone 或 iPad 主屏幕的步骤：',
        step1:
          '在 Safari 中打开本页面，点击底部或顶部工具栏中的“分享”图标（带向上箭头的方框）。',
        step2:
          '向下滑动菜单列表，找到并点击“添加到主屏幕”（Add to Home Screen）。',
        step3:
          '点击右上角的“添加”（Add），HAFALANKU 图标即可出现在您的主屏幕上。',
        tip: '提示：在 iPhone/iPad 上从主屏幕启动应用可开启全屏阅读模式并支持每日温习提醒。',
      },
      chrome: {
        tabLabel: 'Google Chrome',
        platformBadge: 'Android · 电脑端 (Chrome)',
        subtitle:
          '在 Google Chrome 浏览器中将 HAFALANKU 安装到主屏幕的步骤：',
        step1:
          '在 Google Chrome 中打开 HAFALANKU，点击右上角的三点菜单图标（⋮）。',
        step2:
          '在菜单中选择“添加到主屏幕”或“安装应用”（Install app）。',
        step3:
          '在弹出的确认框中点击“安装”或“添加”，应用即会添加到主屏幕。',
        tip: '提示：如果上方显示“一键自动安装到主屏幕”按钮，直接点击即可一步完成安装。',
      },
      firefox: {
        tabLabel: 'Mozilla Firefox',
        platformBadge: 'Android · 电脑端 (Mozilla)',
        subtitle:
          '在 Mozilla Firefox 浏览器中将 HAFALANKU 添加到主屏幕的步骤：',
        step1:
          '在 Mozilla Firefox 中打开 HAFALANKU，点击地址栏旁的三点菜单图标（⋮）。',
        step2:
          '选择菜单中的“安装”（Install）或“添加到主屏幕”（Add to Home screen）。',
        step3:
          '点击“添加”确认，即可在设备主屏幕上创建 HAFALANKU 快捷图标。',
        tip: '提示：您也可以点击下方按钮复制应用链接，粘贴到常用浏览器中打开。',
      },
    },
  },
};

export function getHomeScreenTutorialContent(
  lang: AppLanguageCode
): HomeScreenTutorialLocaleContent {
  return HOME_SCREEN_TUTORIAL_CONTENT[lang] ?? HOME_SCREEN_TUTORIAL_CONTENT.id;
}
