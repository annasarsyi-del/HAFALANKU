import type { AppLanguageCode } from './types';

export interface RecitationMicStrings {
  toolbarOpenAria: string;
  toolbarStopAria: string;
  toolbarTitle: string;
  panelTitle: string;
  listening: string;
  preparingOffline: string;
  ready: string;
  completedPage: string;
  startBtn: string;
  stopBtn: string;
  hideWordsToggle: string;
  peekWordBtn: string;
  resetBtn: string;
  minimizeAria: string;
  minimizeHint: string;
  downloadOfflineBtn: string;
  downloadingOfflineLabel: (pct: number) => string;
  offlineReadyBadge: string;
  engineOfflineLabel: string;
  engineOnlineLabel: string;
  errorUnsupported: string;
  errorPermissionDenied: string;
  errorNoMic: string;
  errorNetwork: string;
  errorOfflineModelRequired: string;
  errorModelLoadFailed: string;
  errorGeneric: string;
}

const CONTENT: Record<AppLanguageCode, RecitationMicStrings> = {
  id: {
    toolbarOpenAria: 'Aktifkan Ikuti Bacaan (Mikrofon)',
    toolbarStopAria: 'Matikan Ikuti Bacaan (Mikrofon)',
    toolbarTitle: 'Ikuti Bacaan (Mic)',
    panelTitle: 'Ikuti Bacaan',
    listening: 'Mendengarkan bacaan...',
    preparingOffline: 'Menyiapkan AI Al-Qur’an offline...',
    ready: 'Tekan Mic lalu mulai membaca',
    completedPage: 'Halaman selesai dibaca',
    startBtn: 'Mulai',
    stopBtn: 'Berhenti',
    hideWordsToggle: 'Sembunyikan',
    peekWordBtn: 'Intip',
    resetBtn: 'Ulang',
    minimizeAria: 'Sembunyikan panel (Mic tetap aktif)',
    minimizeHint: 'X sembunyikan · Mic tetap jalan',
    downloadOfflineBtn: 'Unduh Offline',
    downloadingOfflineLabel: (pct) => `Mengunduh AI Offline ${pct}%`,
    offlineReadyBadge: 'Offline Siap',
    engineOfflineLabel: 'AI Offline',
    engineOnlineLabel: 'Online',
    errorUnsupported:
      'Browser ini belum mendukung mikrofon bacaan. Gunakan Chrome, Edge, atau Safari.',
    errorPermissionDenied:
      'Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser.',
    errorNoMic: 'Mikrofon tidak terdeteksi di perangkat ini.',
    errorNetwork: 'Koneksi internet terputus. Unduh AI Offline agar tetap jalan tanpa sinyal.',
    errorOfflineModelRequired:
      'Sedang offline. Hubungkan internet sebentar lalu tekan Unduh Offline sekali saja.',
    errorModelLoadFailed:
      'Gagal memuat model AI offline. Periksa koneksi lalu coba lagi.',
    errorGeneric: 'Gagal memulai mikrofon. Coba tekan Mulai lagi.',
  },
  en: {
    toolbarOpenAria: 'Start Follow Recitation (Microphone)',
    toolbarStopAria: 'Stop Follow Recitation (Microphone)',
    toolbarTitle: 'Follow Recitation (Mic)',
    panelTitle: 'Follow Recitation',
    listening: 'Listening to recitation...',
    preparingOffline: 'Preparing offline Quran AI...',
    ready: 'Tap Mic and start reciting',
    completedPage: 'Page completed',
    startBtn: 'Start',
    stopBtn: 'Stop',
    hideWordsToggle: 'Hide words',
    peekWordBtn: 'Hint',
    resetBtn: 'Reset',
    minimizeAria: 'Hide panel (Mic keeps running)',
    minimizeHint: 'X hides panel · Mic stays on',
    downloadOfflineBtn: 'Download Offline',
    downloadingOfflineLabel: (pct) => `Downloading Offline AI ${pct}%`,
    offlineReadyBadge: 'Offline Ready',
    engineOfflineLabel: 'Offline AI',
    engineOnlineLabel: 'Online',
    errorUnsupported:
      'Speech tracking is not supported in this browser. Try Chrome, Edge, or Safari.',
    errorPermissionDenied:
      'Microphone permission denied. Enable microphone access in browser settings.',
    errorNoMic: 'No microphone detected on this device.',
    errorNetwork: 'Connection lost. Download Offline AI to recite without internet.',
    errorOfflineModelRequired:
      'You are offline. Connect briefly and tap Download Offline once.',
    errorModelLoadFailed:
      'Could not load offline AI model. Check your connection and try again.',
    errorGeneric: 'Could not start microphone. Please try again.',
  },
  ar: {
    toolbarOpenAria: 'تشغيل متابعة التلاوة بالميكروفون',
    toolbarStopAria: 'إيقاف متابعة التلاوة بالميكروفون',
    toolbarTitle: 'متابعة التلاوة (ميكروفون)',
    panelTitle: 'متابعة التلاوة',
    listening: 'جارٍ الاستماع لتلاوتك...',
    preparingOffline: 'جارٍ تجهيز نموذج القرآن دون إنترنت...',
    ready: 'اضغط الميكروفون وابدأ التلاوة',
    completedPage: 'اكتملت قراءة الصفحة',
    startBtn: 'ابدأ',
    stopBtn: 'إيقاف',
    hideWordsToggle: 'إخفاء الآيات',
    peekWordBtn: 'تلميح',
    resetBtn: 'إعادة',
    minimizeAria: 'إخفاء الشريط (يبقى الميكروفون يعمل)',
    minimizeHint: 'X يخفي الشريط · الميكروفون يعمل',
    downloadOfflineBtn: 'تحميل أوفلاين',
    downloadingOfflineLabel: (pct) => `تحميل الذكاء الأوفلاين ${pct}%`,
    offlineReadyBadge: 'جاهز أوفلاين',
    engineOfflineLabel: 'أوفلاين AI',
    engineOnlineLabel: 'أونلاين',
    errorUnsupported:
      'هذا المتصفح لا يدعم التعرّف على الصوت. استخدم Chrome أو Edge أو Safari.',
    errorPermissionDenied:
      'تم رفض إذن الميكروفون. فعّل الميكروفون من إعدادات المتصفح.',
    errorNoMic: 'لم يتم العثور على ميكروفون في هذا الجهاز.',
    errorNetwork: 'انقطع الاتصال. حمّل النموذج الأوفلاين للتلاوة دون إنترنت.',
    errorOfflineModelRequired:
      'أنت غير متصل. اتصل بالإنترنت واضغط «تحميل أوفلاين» مرة واحدة.',
    errorModelLoadFailed:
      'تعذر تحميل نموذج الأوفلاين. تحقق من الاتصال وحاول مجدداً.',
    errorGeneric: 'تعذر تشغيل الميكروفون. حاول مرة أخرى.',
  },
  ms: {
    toolbarOpenAria: 'Aktifkan Ikuti Bacaan (Mikrofon)',
    toolbarStopAria: 'Matikan Ikuti Bacaan (Mikrofon)',
    toolbarTitle: 'Ikuti Bacaan (Mic)',
    panelTitle: 'Ikuti Bacaan',
    listening: 'Mendengar bacaan...',
    preparingOffline: 'Menyediakan AI Al-Quran luar talian...',
    ready: 'Tekan Mic dan mula membaca',
    completedPage: 'Halaman selesai dibaca',
    startBtn: 'Mula',
    stopBtn: 'Henti',
    hideWordsToggle: 'Sembunyi',
    peekWordBtn: 'Intai',
    resetBtn: 'Ulang',
    minimizeAria: 'Sembunyikan panel (Mic kekal aktif)',
    minimizeHint: 'X sembunyi · Mic kekal aktif',
    downloadOfflineBtn: 'Muat Turun Offline',
    downloadingOfflineLabel: (pct) => `Memuat turun AI Offline ${pct}%`,
    offlineReadyBadge: 'Sedia Offline',
    engineOfflineLabel: 'AI Offline',
    engineOnlineLabel: 'Online',
    errorUnsupported:
      'Pelayar ini belum menyokong pengecaman suara. Gunakan Chrome, Edge atau Safari.',
    errorPermissionDenied:
      'Kebenaran mikrofon ditolak. Aktifkan mikrofon dalam tetapan pelayar.',
    errorNoMic: 'Tiada mikrofon dikesan pada peranti ini.',
    errorNetwork: 'Sambungan terputus. Muat turun AI Offline untuk guna tanpa internet.',
    errorOfflineModelRequired:
      'Sedang luar talian. Sambung internet sebentar dan tekan Muat Turun Offline sekali.',
    errorModelLoadFailed:
      'Gagal memuatkan model AI luar talian. Sila cuba lagi.',
    errorGeneric: 'Gagal memulakan mikrofon. Sila cuba lagi.',
  },
  fr: {
    toolbarOpenAria: 'Activer le suivi vocal (Micro)',
    toolbarStopAria: 'Arrêter le suivi vocal (Micro)',
    toolbarTitle: 'Suivi vocal (Micro)',
    panelTitle: 'Suivi vocal',
    listening: 'Écoute de la récitation...',
    preparingOffline: 'Préparation de l’IA hors ligne...',
    ready: 'Appuyez sur Micro et récitez',
    completedPage: 'Page terminée',
    startBtn: 'Démarrer',
    stopBtn: 'Arrêter',
    hideWordsToggle: 'Masquer',
    peekWordBtn: 'Indice',
    resetBtn: 'Réinit.',
    minimizeAria: 'Masquer le panneau (Micro reste actif)',
    minimizeHint: 'X masque · Micro actif',
    downloadOfflineBtn: 'Télécharger Hors ligne',
    downloadingOfflineLabel: (pct) => `Téléchargement IA ${pct}%`,
    offlineReadyBadge: 'Prêt hors ligne',
    engineOfflineLabel: 'IA Hors ligne',
    engineOnlineLabel: 'En ligne',
    errorUnsupported:
      'Reconnaissance vocale non prise en charge. Utilisez Chrome, Edge ou Safari.',
    errorPermissionDenied:
      'Accès au micro refusé. Autorisez le micro dans le navigateur.',
    errorNoMic: 'Aucun microphone détecté sur cet appareil.',
    errorNetwork: 'Connexion perdue. Téléchargez le modèle hors ligne.',
    errorOfflineModelRequired:
      'Hors ligne. Connectez-vous une fois pour télécharger le modèle IA.',
    errorModelLoadFailed:
      'Impossible de charger le modèle hors ligne. Réessayez.',
    errorGeneric: 'Impossible de démarrer le micro. Réessayez.',
  },
  ff: {
    toolbarOpenAria: 'Huɓɓu Rewde Janngugol (Mikro)',
    toolbarStopAria: 'Ñif Rewde Janngugol (Mikro)',
    toolbarTitle: 'Rewde Janngugol (Mikro)',
    panelTitle: 'Rewde Janngugol',
    listening: 'Ina heɗoo janngugol...',
    preparingOffline: 'Ina hebla AI Al-Qur’aana offline...',
    ready: 'Meeɗ Mikro fuɗɗo janngude',
    completedPage: 'Hello ngo timmii',
    startBtn: 'Fuɗɗo',
    stopBtn: 'Dartin',
    hideWordsToggle: 'Suuɗ',
    peekWordBtn: 'Hollit 1',
    resetBtn: 'Fuɗɗito',
    minimizeAria: 'Suuɗ alluwal (Mikro ina jokki)',
    minimizeHint: 'X suuɗ · Mikro ina jokki',
    downloadOfflineBtn: 'Aawto Offline',
    downloadingOfflineLabel: (pct) => `Ina aawtoo AI Offline ${pct}%`,
    offlineReadyBadge: 'Hebii Offline',
    engineOfflineLabel: 'AI Offline',
    engineOnlineLabel: 'Online',
    errorUnsupported:
      'Ngol peerirgal alaa heɓtingol daande. Huutoro Chrome, Edge walla Safari.',
    errorPermissionDenied:
      'Yamiroore mikro jaɓaaka. Yamir mikro e teelte peerirgal.',
    errorNoMic: 'Alaa mikro yiytaa e ngal kaɓirgal.',
    errorNetwork: 'Enternet taƴii. Aawto AI Offline ngam huutoraade tawa alaa enternet.',
    errorOfflineModelRequired:
      'A alaa enternet. Seŋo seeɗa, meeɗ Aawto Offline laawol gootol.',
    errorModelLoadFailed: 'Horiima loowde AI offline. Eto kadi.',
    errorGeneric: 'Horiima fuɗɗaade mikro. Eto kadi.',
  },
  th: {
    toolbarOpenAria: 'เริ่มติดตามการอ่านด้วยไมค์',
    toolbarStopAria: 'หยุดติดตามการอ่านด้วยไมค์',
    toolbarTitle: 'ติดตามการอ่าน (ไมค์)',
    panelTitle: 'ติดตามการอ่าน',
    listening: 'กำลังฟังการอ่าน...',
    preparingOffline: 'กำลังเตรียม AI ออฟไลน์...',
    ready: 'กดไมค์แล้วเริ่มอ่าน',
    completedPage: 'อ่านครบหน้าแล้ว',
    startBtn: 'เริ่ม',
    stopBtn: 'หยุด',
    hideWordsToggle: 'ซ่อนคำ',
    peekWordBtn: 'ใบ้คำ',
    resetBtn: 'เริ่มใหม่',
    minimizeAria: 'ซ่อนแถบ (ไมค์ยังทำงานต่อ)',
    minimizeHint: 'X ซ่อนแถบ · ไมค์ยังทำงาน',
    downloadOfflineBtn: 'ดาวน์โหลดออฟไลน์',
    downloadingOfflineLabel: (pct) => `กำลังโหลด AI ออฟไลน์ ${pct}%`,
    offlineReadyBadge: 'พร้อมใช้ออฟไลน์',
    engineOfflineLabel: 'AI ออฟไลน์',
    engineOnlineLabel: 'ออนไลน์',
    errorUnsupported:
      'เบราว์เซอร์นี้ไม่รองรับการรู้จำเสียง ลองใช้ Chrome, Edge หรือ Safari',
    errorPermissionDenied:
      'ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาเปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์',
    errorNoMic: 'ไม่พบไมโครโฟนบนอุปกรณ์นี้',
    errorNetwork: 'การเชื่อมต่อขาดหาย ดาวน์โหลด AI ออฟไลน์เพื่อใช้โดยไม่ต่อเน็ต',
    errorOfflineModelRequired:
      'กำลังออฟไลน์ กรุณาต่อเน็ตชั่วคราวแล้วกดดาวน์โหลดออฟไลน์ครั้งเดียว',
    errorModelLoadFailed: 'โหลดโมเดลออฟไลน์ไม่สำเร็จ กรุณาลองใหม่',
    errorGeneric: 'ไม่สามารถเปิดไมโครโฟนได้ ลองอีกครั้ง',
  },
  tl: {
    toolbarOpenAria: 'Simulan ang Subaybay sa Pagbasa (Mic)',
    toolbarStopAria: 'Ihinto ang Subaybay sa Pagbasa (Mic)',
    toolbarTitle: 'Subaybay sa Pagbasa (Mic)',
    panelTitle: 'Subaybay sa Pagbasa',
    listening: 'Nakikinig sa pagbasa...',
    preparingOffline: 'Inihahanda ang offline Quran AI...',
    ready: 'Pindutin ang Mic at magbasa',
    completedPage: 'Tapos na ang pahina',
    startBtn: 'Simulan',
    stopBtn: 'Ihinto',
    hideWordsToggle: 'Itago',
    peekWordBtn: 'Pahiwatig',
    resetBtn: 'Ulitin',
    minimizeAria: 'Itago ang panel (tuloy ang mic)',
    minimizeHint: 'X itago · tuloy ang mic',
    downloadOfflineBtn: 'I-download Offline',
    downloadingOfflineLabel: (pct) => `Nagda-download Offline AI ${pct}%`,
    offlineReadyBadge: 'Handa Offline',
    engineOfflineLabel: 'Offline AI',
    engineOnlineLabel: 'Online',
    errorUnsupported:
      'Hindi sinusuportahan ng browser ang voice recognition. Gumamit ng Chrome, Edge, o Safari.',
    errorPermissionDenied:
      'Tinanggihan ang pahintulot sa mikropono. I-enable ito sa settings ng browser.',
    errorNoMic: 'Walang nakitang mikropono sa device na ito.',
    errorNetwork: 'Nawalan ng koneksyon. I-download ang Offline AI.',
    errorOfflineModelRequired:
      'Offline ka ngayon. Kumonekta muna at pindutin ang I-download Offline nang isang beses.',
    errorModelLoadFailed: 'Hindi ma-load ang offline AI model. Subukan muli.',
    errorGeneric: 'Hindi masimulan ang mikropono. Subukan muli.',
  },
  ja: {
    toolbarOpenAria: 'マイク暗唱フォローを開始',
    toolbarStopAria: 'マイク暗唱フォローを停止',
    toolbarTitle: '暗唱フォロー (マイク)',
    panelTitle: '暗唱フォロー',
    listening: '朗読を聴き取り中...',
    preparingOffline: 'オフラインAIを準備中...',
    ready: 'マイクを押して朗読を開始',
    completedPage: 'ページ完了',
    startBtn: '開始',
    stopBtn: '停止',
    hideWordsToggle: '隠す',
    peekWordBtn: 'ヒント',
    resetBtn: 'リセット',
    minimizeAria: 'パネルを隠す（マイク継続）',
    minimizeHint: 'Xで非表示・マイク継続',
    downloadOfflineBtn: 'オフライン保存',
    downloadingOfflineLabel: (pct) => `オフラインAI保存中 ${pct}%`,
    offlineReadyBadge: 'オフライン対応済',
    engineOfflineLabel: 'オフラインAI',
    engineOnlineLabel: 'オンライン',
    errorUnsupported:
      'このブラウザは音声認識に対応していません。Chrome、Edge、またはSafariをお使いください。',
    errorPermissionDenied:
      'マイクの許可が拒否されました。ブラウザ設定から許可してください。',
    errorNoMic: 'マイクが検出されませんでした。',
    errorNetwork: '接続が切れました。オフラインAIを保存してご利用ください。',
    errorOfflineModelRequired:
      'オフラインです。一度ネットに接続して「オフライン保存」を押してください。',
    errorModelLoadFailed: 'オフラインAIの読み込みに失敗しました。再試行してください。',
    errorGeneric: 'マイクを開始できませんでした。もう一度お試しください。',
  },
  zh: {
    toolbarOpenAria: '开启麦克风跟读',
    toolbarStopAria: '停止麦克风跟读',
    toolbarTitle: '麦克风跟读',
    panelTitle: '麦克风跟读',
    listening: '正在聆听诵读...',
    preparingOffline: '正在准备离线古兰经AI...',
    ready: '点击麦克风开始诵读',
    completedPage: '本页已完成',
    startBtn: '开始',
    stopBtn: '停止',
    hideWordsToggle: '隐藏经文',
    peekWordBtn: '提示',
    resetBtn: '重置',
    minimizeAria: '隐藏面板（麦克风保持运行）',
    minimizeHint: '点X隐藏 · 麦克风保持运行',
    downloadOfflineBtn: '下载离线模型',
    downloadingOfflineLabel: (pct) => `下载离线AI ${pct}%`,
    offlineReadyBadge: '离线就绪',
    engineOfflineLabel: '离线AI',
    engineOnlineLabel: '在线',
    errorUnsupported:
      '当前浏览器不支持语音识别，请使用 Chrome、Edge 或 Safari。',
    errorPermissionDenied: '麦克风权限被拒绝，请在浏览器设置中开启。',
    errorNoMic: '未检测到麦克风设备。',
    errorNetwork: '网络断开，请下载离线AI模型以离线使用。',
    errorOfflineModelRequired:
      '当前离线，请短暂联网并点击一次“下载离线模型”。',
    errorModelLoadFailed: '离线AI模型加载失败，请重试。',
    errorGeneric: '无法启动麦克风，请重试。',
  },
};

export function getRecitationMicContent(
  lang: AppLanguageCode
): RecitationMicStrings {
  return CONTENT[lang] ?? CONTENT.id;
}
