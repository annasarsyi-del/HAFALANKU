import type { AppLanguageCode } from './types';

export interface AuthSetupGateLocaleContent {
  dir: 'ltr' | 'rtl';
  stage1Heading: string;
  stage1Subtitle: string;
  stage1RequirementNote: string;
  googleSignInBtn: string;
  signingInLabel: string;
  checkingSessionLabel: string;
  stage1SummaryLine: string;
  stage2Heading: string;
  stage2Subtitle: string;
  accountConnectedLabel: string;
  switchAccountBtn: string;
  tafsirSectionTitle: string;
  tafsirStartingStatus: string;
  tafsirDownloadingStatus: (done: number, total: number) => string;
  tafsirCompletedStatus: string;
  tafsirErrorStatus: string;
  tafsirOfflineZeroAudioNote: string;
  retryDownloadBtn: string;
  browserSelectPrompt: string;
  enterAppBtn: string;
  enterAppNote: string;
}

export const AUTH_SETUP_GATE_CONTENT: Record<
  AppLanguageCode,
  AuthSetupGateLocaleContent
> = {
  id: {
    dir: 'ltr',
    stage1Heading: 'Masuk dengan Akun Google',
    stage1Subtitle:
      'Gunakan akun Google Anda sebagai syarat untuk mulai memakai HAFALANKU dan menyinkronkan hafalan Anda.',
    stage1RequirementNote:
      'Setelah masuk, Tafsir Al-Mukhtashar lengkap 30 Juz akan otomatis diunduh · Audio tidak diunduh sama sekali',
    googleSignInBtn: 'Masuk dengan Google',
    signingInLabel: 'Menghubungkan akun Google...',
    checkingSessionLabel: 'Memeriksa sesi akun Google...',
    stage1SummaryLine: 'Wajib masuk akun Google · Sinkronisasi aman',
    stage2Heading: 'Tambahkan ke Layar Utama',
    stage2Subtitle:
      'Ikuti langkah singkat di Google Chrome atau Safari agar HAFALANKU bisa dibuka langsung dari layar utama perangkat Anda.',
    accountConnectedLabel: 'Akun Google terhubung',
    switchAccountBtn: 'Ganti akun',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Memulai unduhan otomatis 114 surat...',
    tafsirDownloadingStatus: (done, total) =>
      `Mengunduh otomatis ${done} / ${total} surat di latar belakang`,
    tafsirCompletedStatus:
      'Tafsir Al-Mukhtashar 30 Juz (114 surat) lengkap dan siap offline',
    tafsirErrorStatus:
      'Sebagian surat tertunda karena koneksi. Ketuk Coba Lagi atau langsung masuk ke aplikasi.',
    tafsirOfflineZeroAudioNote:
      'Audio tidak diunduh sama sekali · Unduhan tafsir tetap berjalan di latar belakang saat Anda masuk',
    retryDownloadBtn: 'Coba Lagi',
    browserSelectPrompt: 'Pilih browser Anda',
    enterAppBtn: 'Mulai Gunakan Aplikasi',
    enterAppNote: 'Langsung masuk ke aplikasi secara normal',
  },
  en: {
    dir: 'ltr',
    stage1Heading: 'Sign in with Google',
    stage1Subtitle:
      'Sign in with your Google account to unlock HAFALANKU and keep your Qur’an memorization synced.',
    stage1RequirementNote:
      'After signing in, full 30-Juz Tafsir Al-Mukhtashar downloads automatically · Zero audio downloaded',
    googleSignInBtn: 'Continue with Google',
    signingInLabel: 'Connecting Google account...',
    checkingSessionLabel: 'Checking Google session...',
    stage1SummaryLine: 'Google account required · Secure sync',
    stage2Heading: 'Add to Home Screen',
    stage2Subtitle:
      'Follow these quick steps in Google Chrome or Safari to open HAFALANKU directly from your Home Screen.',
    accountConnectedLabel: 'Google account connected',
    switchAccountBtn: 'Switch account',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Starting automatic download of 114 surahs...',
    tafsirDownloadingStatus: (done, total) =>
      `Downloading ${done} / ${total} surahs in the background`,
    tafsirCompletedStatus:
      'Complete 30-Juz Tafsir Al-Mukhtashar (114 surahs) ready offline',
    tafsirErrorStatus:
      'Some surahs paused due to connection. Tap Retry or enter the app now.',
    tafsirOfflineZeroAudioNote:
      'No audio is downloaded · Tafsir continues downloading in the background once you enter',
    retryDownloadBtn: 'Retry',
    browserSelectPrompt: 'Choose your browser',
    enterAppBtn: 'Start Using the App',
    enterAppNote: 'Enter the full app immediately',
  },
  ar: {
    dir: 'rtl',
    stage1Heading: 'تسجيل الدخول بحساب Google',
    stage1Subtitle:
      'يرجى تسجيل الدخول بحساب Google كشرط لبدء استخدام تطبيق HAFALANKU ومزامنة حفظك بأمان.',
    stage1RequirementNote:
      'بعد الدخول يتم تنزيل التفسير المختصر كاملاً ٣٠ جزءاً تلقائياً · لا يتم تنزيل أي ملفات صوتية',
    googleSignInBtn: 'الدخول عبر Google',
    signingInLabel: 'جاري الاتصال بحساب Google...',
    checkingSessionLabel: 'جاري التحقق من جلسة Google...',
    stage1SummaryLine: 'الدخول بحساب Google مطلوب · مزامنة آمنة',
    stage2Heading: 'إضافة التطبيق إلى الشاشة الرئيسية',
    stage2Subtitle:
      'اتبع الخطوات السريعة عبر Google Chrome أو Safari لإضافة أيقونة HAFALANKU إلى شاشتك الرئيسية.',
    accountConnectedLabel: 'تم ربط حساب Google',
    switchAccountBtn: 'تغيير الحساب',
    tafsirSectionTitle: 'المختصر في التفسير · ٣٠ جزءاً',
    tafsirStartingStatus: 'جاري بدء التنزيل التلقائي لـ ١١٤ سورة...',
    tafsirDownloadingStatus: (done, total) =>
      `جاري التنزيل التلقائي في الخلفية: ${done} / ${total} سورة`,
    tafsirCompletedStatus:
      'اكتمل تنزيل التفسير المختصر ٣٠ جزءاً (١١٤ سورة) للعمل دون إنترنت',
    tafsirErrorStatus:
      'تأخر تنزيل بعض السور بسبب الاتصال. اضغط إعادة المحاولة أو ادخل للتطبيق الآن.',
    tafsirOfflineZeroAudioNote:
      'لا يتم تنزيل أي صوتيات · يستمر تنزيل التفسير في الخلفية أثناء استخدامك للتطبيق',
    retryDownloadBtn: 'إعادة المحاولة',
    browserSelectPrompt: 'اختر المتصفح المستخدم',
    enterAppBtn: 'ابدأ استخدام التطبيق',
    enterAppNote: 'الدخول المباشر لاستخدام التطبيق بشكل طبيعي',
  },
  ms: {
    dir: 'ltr',
    stage1Heading: 'Log Masuk dengan Akaun Google',
    stage1Subtitle:
      'Log masuk menggunakan akaun Google anda sebagai syarat untuk menggunakan HAFALANKU dan menyegerakkan hafalan.',
    stage1RequirementNote:
      'Selepas log masuk, Tafsir Al-Mukhtashar 30 Juz lengkap dimuat turun automatik · Audio tidak dimuat turun',
    googleSignInBtn: 'Log Masuk dengan Google',
    signingInLabel: 'Menyambungkan akaun Google...',
    checkingSessionLabel: 'Menyemak sesi akaun Google...',
    stage1SummaryLine: 'Akaun Google diperlukan · Segerak selamat',
    stage2Heading: 'Tambah ke Skrin Utama',
    stage2Subtitle:
      'Ikuti langkah ringkas di Google Chrome atau Safari untuk meletakkan HAFALANKU di skrin utama peranti anda.',
    accountConnectedLabel: 'Akaun Google disambungkan',
    switchAccountBtn: 'Tukar akaun',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Memulakan muat turun automatik 114 surah...',
    tafsirDownloadingStatus: (done, total) =>
      `Memuat turun automatik ${done} / ${total} surah di latar belakang`,
    tafsirCompletedStatus:
      'Tafsir Al-Mukhtashar 30 Juz (114 surah) lengkap dan sedia luar talian',
    tafsirErrorStatus:
      'Sebahagian surah tertangguh kerana sambungan. Ketik Cuba Lagi atau terus masuk aplikasi.',
    tafsirOfflineZeroAudioNote:
      'Audio tidak dimuat turun sama sekali · Muat turun tafsir bersambung di latar belakang',
    retryDownloadBtn: 'Cuba Lagi',
    browserSelectPrompt: 'Pilih pelayar anda',
    enterAppBtn: 'Mula Gunakan Aplikasi',
    enterAppNote: 'Terus gunakan aplikasi seperti biasa',
  },
  fr: {
    dir: 'ltr',
    stage1Heading: 'Connexion avec Google',
    stage1Subtitle:
      'Connectez-vous avec votre compte Google pour utiliser HAFALANKU et synchroniser votre mémorisation.',
    stage1RequirementNote:
      'Après connexion, le Tafsir Al-Mukhtashar complet (30 Juz) se télécharge automatiquement · Aucun audio téléchargé',
    googleSignInBtn: 'Continuer avec Google',
    signingInLabel: 'Connexion au compte Google...',
    checkingSessionLabel: 'Vérification de la session Google...',
    stage1SummaryLine: 'Compte Google requis · Synchronisation sécurisée',
    stage2Heading: 'Ajouter à l’écran d’accueil',
    stage2Subtitle:
      'Suivez ces étapes rapides dans Google Chrome ou Safari pour lancer HAFALANKU depuis votre écran d’accueil.',
    accountConnectedLabel: 'Compte Google connecté',
    switchAccountBtn: 'Changer de compte',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Lancement du téléchargement automatique (114 sourates)...',
    tafsirDownloadingStatus: (done, total) =>
      `Téléchargement en arrière-plan : ${done} / ${total} sourates`,
    tafsirCompletedStatus:
      'Tafsir Al-Mukhtashar complet 30 Juz (114 sourates) prêt hors ligne',
    tafsirErrorStatus:
      'Certaines sourates sont en attente. Appuyez sur Réessayer ou entrez dans l’application.',
    tafsirOfflineZeroAudioNote:
      'Aucun audio téléchargé · Le téléchargement continue en arrière-plan après ouverture',
    retryDownloadBtn: 'Réessayer',
    browserSelectPrompt: 'Choisissez votre navigateur',
    enterAppBtn: 'Commencer à utiliser l’app',
    enterAppNote: 'Accès immédiat à toutes les fonctionnalités',
  },
  ff: {
    dir: 'ltr',
    stage1Heading: 'Naatir konte Google',
    stage1Subtitle:
      'Naatir konte maa Google ngam huutoraade HAFALANKU e hisnude ɗoftaare maa Quraana.',
    stage1RequirementNote:
      'Caggal naatgol, Tafsir Al-Mukhtashar 30 Juz fof maa aawte e hoore mum · Alaa hito aawtetee',
    googleSignInBtn: 'Naatir Google',
    signingInLabel: 'Ina jokkondira e Google...',
    checkingSessionLabel: 'Ina ƴeewtoo konte Google...',
    stage1SummaryLine: 'Konte Google ina foti · Jokkondiral hisngal',
    stage2Heading: 'Ɓeydu e Yaynirde Adannde',
    stage2Subtitle:
      'Rew ɗee daawe e Google Chrome walla Safari ngam udditde HAFALANKU e yaynirde maa adannde.',
    accountConnectedLabel: 'Konte Google jokkondirii',
    switchAccountBtn: 'Waylu konte',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Ina fuɗɗoo aawtude suuraaji 114...',
    tafsirDownloadingStatus: (done, total) =>
      `Ina aawtoo e caggal: ${done} / ${total} suuraaji`,
    tafsirCompletedStatus:
      'Tafsir Al-Mukhtashar 30 Juz (suuraaji 114) timmii ngam huutoraade tawa alaa enternet',
    tafsirErrorStatus:
      'Suuraaji goɗɗi leelii sabu enternet. Ɓoɗɗu Eto kadi walla naat e jaaɓnirgal.',
    tafsirOfflineZeroAudioNote:
      'Alaa hito aawtetee · Aawtugol tafsir ina jokki e caggal so a naatii',
    retryDownloadBtn: 'Eto kadi',
    browserSelectPrompt: 'Suɓo web-ƴeewtorde maa',
    enterAppBtn: 'Fuɗɗo Huutoraade App',
    enterAppNote: 'Naat e jaaɓnirgal jooni',
  },
  th: {
    dir: 'ltr',
    stage1Heading: 'เข้าสู่ระบบด้วยบัญชี Google',
    stage1Subtitle:
      'กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อเริ่มใช้งาน HAFALANKU และซิงก์ความก้าวหน้าการท่องจำของคุณ',
    stage1RequirementNote:
      'เมื่อเข้าสู่ระบบแล้ว ตัฟซีร อัล-มุคตะศ็อร ครบ 30 ญุซ จะดาวน์โหลดอัตโนมัติ · ไม่มีการดาวน์โหลดไฟล์เสียง',
    googleSignInBtn: 'เข้าสู่ระบบด้วย Google',
    signingInLabel: 'กำลังเชื่อมต่อบัญชี Google...',
    checkingSessionLabel: 'กำลังตรวจสอบสถานะบัญชี Google...',
    stage1SummaryLine: 'จำเป็นต้องเข้าสู่ระบบด้วย Google · ซิงก์ปลอดภัย',
    stage2Heading: 'เพิ่มแอปไปยังหน้าจอหลัก',
    stage2Subtitle:
      'ทำตามขั้นตอนสั้น ๆ บน Google Chrome หรือ Safari เพื่อเปิดใช้งาน HAFALANKU จากหน้าจอหลักได้ทันที',
    accountConnectedLabel: 'เชื่อมต่อบัญชี Google แล้ว',
    switchAccountBtn: 'เปลี่ยนบัญชี',
    tafsirSectionTitle: 'ตัฟซีร อัล-มุคตะศ็อร · 30 ญุซ',
    tafsirStartingStatus: 'กำลังเริ่มดาวน์โหลดอัตโนมัติครบ 114 ซูเราะฮ์...',
    tafsirDownloadingStatus: (done, total) =>
      `กำลังดาวน์โหลดอัตโนมัติในพื้นหลัง ${done} / ${total} ซูเราะฮ์`,
    tafsirCompletedStatus:
      'ดาวน์โหลดตัฟซีร อัล-มุคตะศ็อร ครบ 30 ญุซ (114 ซูเราะฮ์) พร้อมใช้ออฟไลน์แล้ว',
    tafsirErrorStatus:
      'บางซูเราะฮ์ล่าช้าเนื่องจากอินเทอร์เน็ต แตะลองใหม่หรือเข้าสู่แอปได้ทันที',
    tafsirOfflineZeroAudioNote:
      'ไม่มีการดาวน์โหลดเสียง · ตัฟซีรจะดาวน์โหลดต่อในพื้นหลังเมื่อคุณเข้าสู่แอป',
    retryDownloadBtn: 'ลองใหม่',
    browserSelectPrompt: 'เลือกเบราว์เซอร์ของคุณ',
    enterAppBtn: 'เริ่มใช้งานแอป',
    enterAppNote: 'เข้าใช้งานแอปได้ตามปกติทันที',
  },
  tl: {
    dir: 'ltr',
    stage1Heading: 'Mag-sign in gamit ang Google',
    stage1Subtitle:
      'Kinakailangang mag-sign in gamit ang iyong Google account upang magamit ang HAFALANKU at ma-sync ang iyong pagsasaulo.',
    stage1RequirementNote:
      'Pagkatapos mag-sign in, awtomatikong ida-download ang kumpletong 30-Juz Tafsir Al-Mukhtashar · Walang audio na ida-download',
    googleSignInBtn: 'Magpatuloy gamit ang Google',
    signingInLabel: 'Kumokonekta sa Google account...',
    checkingSessionLabel: 'Sinusuri ang Google session...',
    stage1SummaryLine: 'Kinakailangan ang Google account · Ligtas na sync',
    stage2Heading: 'Idagdag sa Home Screen',
    stage2Subtitle:
      'Sundin ang mabilis na gabay sa Google Chrome o Safari upang mabuksan ang HAFALANKU mula sa iyong Home Screen.',
    accountConnectedLabel: 'Nakakonekta ang Google account',
    switchAccountBtn: 'Palitan ang account',
    tafsirSectionTitle: 'Tafsir Al-Mukhtashar · 30 Juz',
    tafsirStartingStatus: 'Sinisimulan ang awtomatikong pag-download ng 114 surah...',
    tafsirDownloadingStatus: (done, total) =>
      `Awtomatikong dina-download sa background: ${done} / ${total} surah`,
    tafsirCompletedStatus:
      'Kumpleto na ang 30-Juz Tafsir Al-Mukhtashar (114 surah) para sa offline',
    tafsirErrorStatus:
      'Naantala ang ilang surah dahil sa koneksyon. Pindutin ang Subukan Muli o pumasok na sa app.',
    tafsirOfflineZeroAudioNote:
      'Walang audio na dina-download · Magpapatuloy ang pag-download sa background pagpasok mo',
    retryDownloadBtn: 'Subukan Muli',
    browserSelectPrompt: 'Piliin ang iyong browser',
    enterAppBtn: 'Simulang Gamitin ang App',
    enterAppNote: 'Diretsong pumasok at gamitin ang app',
  },
  ja: {
    dir: 'ltr',
    stage1Heading: 'Googleアカウントでログイン',
    stage1Subtitle:
      'HAFALANKUを利用し暗記記録を同期するため、Googleアカウントでのログインが必要です。',
    stage1RequirementNote:
      'ログイン後、タフシール・アル＝ムフタサル全30ジュズが自動でダウンロードされます · 音声はダウンロードされません',
    googleSignInBtn: 'Googleでログイン',
    signingInLabel: 'Googleアカウントに接続中...',
    checkingSessionLabel: 'Googleセッションを確認中...',
    stage1SummaryLine: 'Googleログイン必須 · 安全な同期',
    stage2Heading: 'ホーム画面に追加',
    stage2Subtitle:
      'Google ChromeまたはSafariの簡単な手順で、HAFALANKUをホーム画面からすぐ開けるようにします。',
    accountConnectedLabel: 'Googleアカウント接続済み',
    switchAccountBtn: 'アカウント切替',
    tafsirSectionTitle: 'アル＝ムフタサル注釈 · 全30ジュズ',
    tafsirStartingStatus: '全114章の自動ダウンロードを開始しています...',
    tafsirDownloadingStatus: (done, total) =>
      `バックグラウンドで自動ダウンロード中：${done} / ${total} 章`,
    tafsirCompletedStatus:
      '全30ジュズ（114章）のアル＝ムフタサル注釈がオフライン対応完了',
    tafsirErrorStatus:
      '通信状況により一部の章が保留中です。再試行するか、そのままアプリへ進めます。',
    tafsirOfflineZeroAudioNote:
      '音声は一切ダウンロードされません · アプリ開始後もバックグラウンドで続行します',
    retryDownloadBtn: '再試行',
    browserSelectPrompt: 'ご利用のブラウザを選択',
    enterAppBtn: 'アプリを使い始める',
    enterAppNote: '今すぐ通常どおり利用開始',
  },
  zh: {
    dir: 'ltr',
    stage1Heading: '使用 Google 账号登录',
    stage1Subtitle:
      '请先登录您的 Google 账号以开启 HAFALANKU 并同步您的背诵进度。',
    stage1RequirementNote:
      '登录后将自动下载完整 30 卷《古兰经简明注释》(Al-Mukhtashar) · 不会下载任何音频',
    googleSignInBtn: '使用 Google 继续',
    signingInLabel: '正在连接 Google 账号...',
    checkingSessionLabel: '正在检查 Google 登录状态...',
    stage1SummaryLine: '需登录 Google 账号 · 安全同步',
    stage2Heading: '添加到主屏幕',
    stage2Subtitle:
      '按照 Google Chrome 或 Safari 的简短步骤，即可直接从设备主屏幕启动 HAFALANKU。',
    accountConnectedLabel: '已连接 Google 账号',
    switchAccountBtn: '切换账号',
    tafsirSectionTitle: 'Al-Mukhtashar 简明经注 · 30 卷',
    tafsirStartingStatus: '正在自动开始下载全部 114 章...',
    tafsirDownloadingStatus: (done, total) =>
      `正在后台自动下载：${done} / ${total} 章`,
    tafsirCompletedStatus:
      '完整 30 卷 Al-Mukhtashar 简明经注（114 章）已就绪，支持离线阅读',
    tafsirErrorStatus:
      '部分章节因网络暂缓，请点击重试或直接进入应用。',
    tafsirOfflineZeroAudioNote:
      '不下载任何音频 · 进入应用后经注仍会在后台继续完成下载',
    retryDownloadBtn: '重试',
    browserSelectPrompt: '选择您使用的浏览器',
    enterAppBtn: '开始使用应用',
    enterAppNote: '立即正常进入应用',
  },
};

export function getAuthSetupGateContent(
  lang: AppLanguageCode
): AuthSetupGateLocaleContent {
  return AUTH_SETUP_GATE_CONTENT[lang] ?? AUTH_SETUP_GATE_CONTENT.id;
}
