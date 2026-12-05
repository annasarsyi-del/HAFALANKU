import type { AppLanguageCode } from './types';

export interface RecitationMicStrings {
  toolbarOpenAria: string;
  toolbarStopAria: string;
  toolbarTitle: string;
  panelTitle: string;
  listening: string;
  preparing: string;
  ready: string;
  completedPage: string;
  startBtn: string;
  stopBtn: string;
  hideWordsToggle: string;
  peekWordBtn: string;
  resetBtn: string;
  minimizeAria: string;
  errorUnsupported: string;
  errorPermissionDenied: string;
  errorNoMic: string;
  errorNetwork: string;
  errorGeneric: string;
}

const CONTENT: Record<AppLanguageCode, RecitationMicStrings> = {
  id: {
    toolbarOpenAria: 'Aktifkan Ikuti Bacaan (Mikrofon)',
    toolbarStopAria: 'Matikan Ikuti Bacaan (Mikrofon)',
    toolbarTitle: 'Ikuti Bacaan (Mic)',
    panelTitle: 'Ikuti Bacaan',
    listening: 'Mendengarkan bacaan...',
    preparing: 'Menyiapkan mikrofon...',
    ready: 'Tekan Mic lalu mulai membaca',
    completedPage: 'Halaman selesai dibaca',
    startBtn: 'Mulai',
    stopBtn: 'Berhenti',
    hideWordsToggle: 'Sembunyikan',
    peekWordBtn: 'Intip',
    resetBtn: 'Ulang',
    minimizeAria: 'Sembunyikan panel (Mic tetap aktif)',
    errorUnsupported:
      'Browser ini belum mendukung mikrofon bacaan. Gunakan Chrome, Edge, atau Safari.',
    errorPermissionDenied:
      'Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser.',
    errorNoMic: 'Mikrofon tidak terdeteksi di perangkat ini.',
    errorNetwork: 'Mikrofon sedang mengalami gangguan sementara. Tekan Mulai untuk mencoba lagi.',
    errorGeneric: 'Gagal memulai mikrofon. Coba tekan Mulai lagi.',
  },
  en: {
    toolbarOpenAria: 'Start Follow Recitation (Microphone)',
    toolbarStopAria: 'Stop Follow Recitation (Microphone)',
    toolbarTitle: 'Follow Recitation (Mic)',
    panelTitle: 'Follow Recitation',
    listening: 'Listening to recitation...',
    preparing: 'Preparing microphone...',
    ready: 'Tap Mic and start reciting',
    completedPage: 'Page completed',
    startBtn: 'Start',
    stopBtn: 'Stop',
    hideWordsToggle: 'Hide words',
    peekWordBtn: 'Hint',
    resetBtn: 'Reset',
    minimizeAria: 'Hide panel (Mic keeps running)',
    errorUnsupported:
      'Speech tracking is not supported in this browser. Try Chrome, Edge, or Safari.',
    errorPermissionDenied:
      'Microphone permission denied. Enable microphone access in browser settings.',
    errorNoMic: 'No microphone detected on this device.',
    errorNetwork: 'Microphone encountered a temporary interruption. Tap Start to try again.',
    errorGeneric: 'Could not start microphone. Please try again.',
  },
  ar: {
    toolbarOpenAria: 'تشغيل متابعة التلاوة بالميكروفون',
    toolbarStopAria: 'إيقاف متابعة التلاوة بالميكروفون',
    toolbarTitle: 'متابعة التلاوة (ميكروفون)',
    panelTitle: 'متابعة التلاوة',
    listening: 'جارٍ الاستماع لتلاوتك...',
    preparing: 'جارٍ تجهيز الميكروفون...',
    ready: 'اضغط الميكروفون وابدأ التلاوة',
    completedPage: 'اكتملت قراءة الصفحة',
    startBtn: 'ابدأ',
    stopBtn: 'إيقاف',
    hideWordsToggle: 'إخفاء الآيات',
    peekWordBtn: 'تلميح',
    resetBtn: 'إعادة',
    minimizeAria: 'إخفاء الشريط (يبقى الميكروفون يعمل)',
    errorUnsupported:
      'هذا المتصفح لا يدعم التعرّف على الصوت. استخدم Chrome أو Edge أو Safari.',
    errorPermissionDenied:
      'تم رفض إذن الميكروفون. فعّل الميكروفون من إعدادات المتصفح.',
    errorNoMic: 'لم يتم العثور على ميكروفون في هذا الجهاز.',
    errorNetwork: 'حدث انقطاع مؤقت في الميكروفون. اضغط ابدأ للمحاولة مجدداً.',
    errorGeneric: 'تعذر تشغيل الميكروفون. حاول مرة أخرى.',
  },
  ms: {
    toolbarOpenAria: 'Aktifkan Ikuti Bacaan (Mikrofon)',
    toolbarStopAria: 'Matikan Ikuti Bacaan (Mikrofon)',
    toolbarTitle: 'Ikuti Bacaan (Mic)',
    panelTitle: 'Ikuti Bacaan',
    listening: 'Mendengar bacaan...',
    preparing: 'Menyediakan mikrofon...',
    ready: 'Tekan Mic dan mula membaca',
    completedPage: 'Halaman selesai dibaca',
    startBtn: 'Mula',
    stopBtn: 'Henti',
    hideWordsToggle: 'Sembunyi',
    peekWordBtn: 'Intai',
    resetBtn: 'Ulang',
    minimizeAria: 'Sembunyikan panel (Mic kekal aktif)',
    errorUnsupported:
      'Pelayar ini belum menyokong pengecaman suara. Gunakan Chrome, Edge atau Safari.',
    errorPermissionDenied:
      'Kebenaran mikrofon ditolak. Aktifkan mikrofon dalam tetapan pelayar.',
    errorNoMic: 'Tiada mikrofon dikesan pada peranti ini.',
    errorNetwork: 'Mikrofon mengalami gangguan sementara. Tekan Mula untuk cuba lagi.',
    errorGeneric: 'Gagal memulakan mikrofon. Sila cuba lagi.',
  },
  fr: {
    toolbarOpenAria: 'Activer le suivi vocal (Micro)',
    toolbarStopAria: 'Arrêter le suivi vocal (Micro)',
    toolbarTitle: 'Suivi vocal (Micro)',
    panelTitle: 'Suivi vocal',
    listening: 'Écoute de la récitation...',
    preparing: 'Préparation du microphone...',
    ready: 'Appuyez sur Micro et récitez',
    completedPage: 'Page terminée',
    startBtn: 'Démarrer',
    stopBtn: 'Arrêter',
    hideWordsToggle: 'Masquer',
    peekWordBtn: 'Indice',
    resetBtn: 'Réinit.',
    minimizeAria: 'Masquer le panneau (Micro reste actif)',
    errorUnsupported:
      'Reconnaissance vocale non prise en charge. Utilisez Chrome, Edge ou Safari.',
    errorPermissionDenied:
      'Accès au micro refusé. Autorisez le micro dans le navigateur.',
    errorNoMic: 'Aucun microphone détecté sur cet appareil.',
    errorNetwork: 'Interruption temporaire du micro. Appuyez sur Démarrer pour réessayer.',
    errorGeneric: 'Impossible de démarrer le micro. Réessayez.',
  },
  ff: {
    toolbarOpenAria: 'Huɓɓu Rewde Janngugol (Mikro)',
    toolbarStopAria: 'Ñif Rewde Janngugol (Mikro)',
    toolbarTitle: 'Rewde Janngugol (Mikro)',
    panelTitle: 'Rewde Janngugol',
    listening: 'Ina heɗoo janngugol...',
    preparing: 'Ina hebla mikro...',
    ready: 'Meeɗ Mikro fuɗɗo janngude',
    completedPage: 'Hello ngo timmii',
    startBtn: 'Fuɗɗo',
    stopBtn: 'Dartin',
    hideWordsToggle: 'Suuɗ',
    peekWordBtn: 'Hollit 1',
    resetBtn: 'Fuɗɗito',
    minimizeAria: 'Suuɗ alluwal (Mikro ina jokki)',
    errorUnsupported:
      'Ngol peerirgal alaa heɓtingol daande. Huutoro Chrome, Edge walla Safari.',
    errorPermissionDenied:
      'Yamiroore mikro jaɓaaka. Yamir mikro e teelte peerirgal.',
    errorNoMic: 'Alaa mikro yiytaa e ngal kaɓirgal.',
    errorNetwork: 'Mikro dartii seeɗa. Meeɗ Fuɗɗo ngam etaade kadi.',
    errorGeneric: 'Horiima fuɗɗaade mikro. Eto kadi.',
  },
  th: {
    toolbarOpenAria: 'เริ่มติดตามการอ่านด้วยไมค์',
    toolbarStopAria: 'หยุดติดตามการอ่านด้วยไมค์',
    toolbarTitle: 'ติดตามการอ่าน (ไมค์)',
    panelTitle: 'ติดตามการอ่าน',
    listening: 'กำลังฟังการอ่าน...',
    preparing: 'กำลังเตรียมไมโครโฟน...',
    ready: 'กดไมค์แล้วเริ่มอ่าน',
    completedPage: 'อ่านครบหน้าแล้ว',
    startBtn: 'เริ่ม',
    stopBtn: 'หยุด',
    hideWordsToggle: 'ซ่อนคำ',
    peekWordBtn: 'ใบ้คำ',
    resetBtn: 'เริ่มใหม่',
    minimizeAria: 'ซ่อนแถบ (ไมค์ยังทำงานต่อ)',
    errorUnsupported:
      'เบราว์เซอร์นี้ไม่รองรับการรู้จำเสียง ลองใช้ Chrome, Edge หรือ Safari',
    errorPermissionDenied:
      'ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาเปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์',
    errorNoMic: 'ไม่พบไมโครโฟนบนอุปกรณ์นี้',
    errorNetwork: 'ไมโครโฟนขัดข้องชั่วคราว กรุณากดเริ่มอีกครั้ง',
    errorGeneric: 'ไม่สามารถเปิดไมโครโฟนได้ ลองอีกครั้ง',
  },
  tl: {
    toolbarOpenAria: 'Simulan ang Subaybay sa Pagbasa (Mic)',
    toolbarStopAria: 'Ihinto ang Subaybay sa Pagbasa (Mic)',
    toolbarTitle: 'Subaybay sa Pagbasa (Mic)',
    panelTitle: 'Subaybay sa Pagbasa',
    listening: 'Nakikinig sa pagbasa...',
    preparing: 'Inihahanda ang mikropono...',
    ready: 'Pindutin ang Mic at magbasa',
    completedPage: 'Tapos na ang pahina',
    startBtn: 'Simulan',
    stopBtn: 'Ihinto',
    hideWordsToggle: 'Itago',
    peekWordBtn: 'Pahiwatig',
    resetBtn: 'Ulitin',
    minimizeAria: 'Itago ang panel (tuloy ang mic)',
    errorUnsupported:
      'Hindi sinusuportahan ng browser ang voice recognition. Gumamit ng Chrome, Edge, o Safari.',
    errorPermissionDenied:
      'Tinanggihan ang pahintulot sa mikropono. I-enable ito sa settings ng browser.',
    errorNoMic: 'Walang nakitang mikropono sa device na ito.',
    errorNetwork: 'Nagkaroon ng pansamantalang aberya sa mikropono. Subukan muli.',
    errorGeneric: 'Hindi masimulan ang mikropono. Subukan muli.',
  },
  ja: {
    toolbarOpenAria: 'マイク暗唱フォローを開始',
    toolbarStopAria: 'マイク暗唱フォローを停止',
    toolbarTitle: '暗唱フォロー (マイク)',
    panelTitle: '暗唱フォロー',
    listening: '朗読を聴き取り中...',
    preparing: 'マイクを準備中...',
    ready: 'マイクを押して朗読を開始',
    completedPage: 'ページ完了',
    startBtn: '開始',
    stopBtn: '停止',
    hideWordsToggle: '隠す',
    peekWordBtn: 'ヒント',
    resetBtn: 'リセット',
    minimizeAria: 'パネルを隠す（マイク継続）',
    errorUnsupported:
      'このブラウザは音声認識に対応していません。Chrome、Edge、またはSafariをお使いください。',
    errorPermissionDenied:
      'マイクの許可が拒否されました。ブラウザ設定から許可してください。',
    errorNoMic: 'マイクが検出されませんでした。',
    errorNetwork: 'マイクが一時的に中断されました。もう一度開始を押してください。',
    errorGeneric: 'マイクを開始できませんでした。もう一度お試しください。',
  },
  zh: {
    toolbarOpenAria: '开启麦克风跟读',
    toolbarStopAria: '停止麦克风跟读',
    toolbarTitle: '麦克风跟读',
    panelTitle: '麦克风跟读',
    listening: '正在聆听诵读...',
    preparing: '正在准备麦克风...',
    ready: '点击麦克风开始诵读',
    completedPage: '本页已完成',
    startBtn: '开始',
    stopBtn: '停止',
    hideWordsToggle: '隐藏经文',
    peekWordBtn: '提示',
    resetBtn: '重置',
    minimizeAria: '隐藏面板（麦克风保持运行）',
    errorUnsupported:
      '当前浏览器不支持语音识别，请使用 Chrome、Edge 或 Safari。',
    errorPermissionDenied: '麦克风权限被拒绝，请在浏览器设置中开启。',
    errorNoMic: '未检测到麦克风设备。',
    errorNetwork: '麦克风暂时中断，请点击开始重试。',
    errorGeneric: '无法启动麦克风，请重试。',
  },
};

export function getRecitationMicContent(
  lang: AppLanguageCode
): RecitationMicStrings {
  return CONTENT[lang] ?? CONTENT.id;
}
