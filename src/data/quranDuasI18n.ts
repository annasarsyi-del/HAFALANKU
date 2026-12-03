import type { AppLanguageCode } from '../i18n/types';
import { SURAH_BY_NUM, toArabicIndicDigits } from './mushaf';
import type { QuranDuaItem } from './quranDuas';

export interface LocalizedDuaText {
  title: string;
  translation: string;
}

type DuaLocalizationMap = Record<
  string,
  Record<Exclude<AppLanguageCode, 'id'>, LocalizedDuaText>
>;

const SURAH_NAMES_BY_LANG: Record<
  number,
  {
    en: string;
    ms: string;
    fr: string;
    ff: string;
    th: string;
    tl: string;
    ja: string;
    zh: string;
  }
> = {
  2: {
    en: 'Al-Baqarah',
    ms: 'Al-Baqarah',
    fr: 'Al-Baqarah',
    ff: 'Al-Baqara',
    th: 'อัล-บะเกาะเราะฮ์',
    tl: 'Al-Baqarah',
    ja: '雌牛(アル・バカラ)',
    zh: '黄牛',
  },
  3: {
    en: "Ali 'Imran",
    ms: "Ali 'Imran",
    fr: 'Âl-Imrân',
    ff: 'Aali Imraan',
    th: 'อาละอิมรอน',
    tl: "Ali 'Imran",
    ja: 'イムラーン家(アーリ・イムラーン)',
    zh: '仪姆兰的家属',
  },
  5: {
    en: "Al-Ma'idah",
    ms: "Al-Ma'idah",
    fr: 'Al-Mâ’idah',
    ff: 'Al-Maa’ida',
    th: 'อัล-มาอิดะฮ์',
    tl: "Al-Ma'idah",
    ja: '食卓(アル・マーイダ)',
    zh: '筵席',
  },
  7: {
    en: "Al-A'raf",
    ms: "Al-A'raf",
    fr: 'Al-A‘râf',
    ff: 'Al-A’raaf',
    th: 'อัล-อะอ์รอฟ',
    tl: "Al-A'raf",
    ja: '高壁(アル・アアラーフ)',
    zh: '高处',
  },
  10: {
    en: 'Yunus',
    ms: 'Yunus',
    fr: 'Yûnus',
    ff: 'Yuunus',
    th: 'ยูนุส',
    tl: 'Yunus',
    ja: 'ユーヌス',
    zh: '优努斯',
  },
  11: {
    en: 'Hud',
    ms: 'Hud',
    fr: 'Hûd',
    ff: 'Huud',
    th: 'ฮูด',
    tl: 'Hud',
    ja: 'フード',
    zh: '呼德',
  },
  14: {
    en: 'Ibrahim',
    ms: 'Ibrahim',
    fr: 'Ibrâhîm',
    ff: 'Ibraahiima',
    th: 'อิบรอฮีม',
    tl: 'Ibrahim',
    ja: 'イブラーヒーム',
    zh: '易卜拉欣',
  },
  17: {
    en: 'Al-Isra',
    ms: 'Al-Isra',
    fr: 'Al-Isrâ’',
    ff: 'Al-Israa',
    th: 'อัล-อิสรออ์',
    tl: 'Al-Isra',
    ja: '夜の旅(アル・イスラー)',
    zh: '夜行',
  },
  18: {
    en: 'Al-Kahf',
    ms: 'Al-Kahf',
    fr: 'Al-Kahf',
    ff: 'Al-Kahfi',
    th: 'อัล-กะฮ์ฟิ',
    tl: 'Al-Kahf',
    ja: '洞窟(アル・カフフ)',
    zh: '山洞',
  },
  20: {
    en: 'Ta-Ha',
    ms: 'Taha',
    fr: 'Tâ-Hâ',
    ff: 'Taahaa',
    th: 'ฏอฮา',
    tl: 'Ta-Ha',
    ja: 'ター・ハー',
    zh: '塔哈',
  },
  21: {
    en: 'Al-Anbiya',
    ms: 'Al-Anbiya',
    fr: 'Al-Anbiyâ’',
    ff: 'Al-Anbiyaa',
    th: 'อัล-อัมบิยาอ์',
    tl: 'Al-Anbiya',
    ja: '預言者たち(アル・アンビヤー)',
    zh: '众先知',
  },
  23: {
    en: "Al-Mu'minun",
    ms: "Al-Mu'minun",
    fr: 'Al-Mu’minûn',
    ff: 'Al-Mu’minuun',
    th: 'อัล-มุอ์มินูน',
    tl: "Al-Mu'minun",
    ja: '信者たち(アル・ムウミヌーン)',
    zh: '信士',
  },
  25: {
    en: 'Al-Furqan',
    ms: 'Al-Furqan',
    fr: 'Al-Furqân',
    ff: 'Al-Furqaan',
    th: 'อัล-ฟุรกอน',
    tl: 'Al-Furqan',
    ja: '識別(アル・フルカーン)',
    zh: '准则',
  },
  26: {
    en: "Ash-Shu'ara",
    ms: "Asy-Syu'ara",
    fr: 'Ash-Shu‘arâ’',
    ff: 'Ash-Shu’araa',
    th: 'อัช-ชุอะรออ์',
    tl: "Ash-Shu'ara",
    ja: '詩人たち(アッ・シュアラー)',
    zh: '众诗人',
  },
  27: {
    en: 'An-Naml',
    ms: 'An-Naml',
    fr: 'An-Naml',
    ff: 'An-Naml',
    th: 'อัน-นัมลิ',
    tl: 'An-Naml',
    ja: '蟻(アン・ナムル)',
    zh: '蚂蚁',
  },
  28: {
    en: 'Al-Qasas',
    ms: 'Al-Qasas',
    fr: 'Al-Qasas',
    ff: 'Al-Qasas',
    th: 'อัล-เกาะศ็อศ',
    tl: 'Al-Qasas',
    ja: '物語(アル・カサス)',
    zh: '故事',
  },
  37: {
    en: 'As-Saffat',
    ms: 'As-Saffat',
    fr: 'As-Sâffât',
    ff: 'As-Saaffaat',
    th: 'อัศ-ศอฟฟาต',
    tl: 'As-Saffat',
    ja: '整列者(アッ・サーッファート)',
    zh: '列班者',
  },
  46: {
    en: 'Al-Ahqaf',
    ms: 'Al-Ahqaf',
    fr: 'Al-Ahqâf',
    ff: 'Al-Ahqaaf',
    th: 'อัล-อะห์กอฟ',
    tl: 'Al-Ahqaf',
    ja: '砂丘(アル・アフカーフ)',
    zh: '沙丘',
  },
  54: {
    en: 'Al-Qamar',
    ms: 'Al-Qamar',
    fr: 'Al-Qamar',
    ff: 'Al-Qamar',
    th: 'อัล-กอมัร',
    tl: 'Al-Qamar',
    ja: '月(アル・カマル)',
    zh: '月亮',
  },
  59: {
    en: 'Al-Hashr',
    ms: 'Al-Hasyr',
    fr: 'Al-Hashr',
    ff: 'Al-Hashr',
    th: 'อัล-ฮัชร์',
    tl: 'Al-Hashr',
    ja: '集合(アル・ハシュル)',
    zh: '放逐',
  },
  71: {
    en: 'Nuh',
    ms: 'Nuh',
    fr: 'Nûh',
    ff: 'Nuuhu',
    th: 'นูห์',
    tl: 'Nuh',
    ja: 'ヌーフ',
    zh: '努哈',
  },
};

const DUA_LOCALIZATIONS: DuaLocalizationMap = {
  'taha-25-28': {
    ar: {
      title: 'دعاء انشراح الصدر وتيسير الأمر وطلاقة اللسان',
      translation:
        'سؤالُ اللهِ انشراحَ الصدرِ بالحقِّ، وتيسيرَ كلِّ أمرٍ عسيرٍ، وحلَّ عُقدةِ اللسانِ ليَفهمَ السامعونَ القولَ بوضوحٍ وبيان.',
    },
    en: {
      title: 'Dua for an Expanded Chest & Eloquent Speech',
      translation:
        'My Lord, expand for me my breast, ease for me my task, and untie the knot from my tongue so that they may understand my speech.',
    },
    ms: {
      title: 'Doa Kelapangan Dada & Kelancaran Lisan',
      translation:
        'Wahai Tuhanku, lapangkanlah dadaku, mudahkanlah tugasku, dan lepaskanlah simpulan dari lidahku supaya mereka faham perkataanku.',
    },
    fr: {
      title: 'Invocation pour l’épanouissement du cœur et l’éloquence',
      translation:
        'Seigneur, ouvre-moi ma poitrine, facilite ma mission, et dénoue un nœud en ma langue afin qu’ils comprennent mes paroles.',
    },
    ff: {
      title: 'Du’aa Yaajngo Ɓernde e Newnugol Ɗemngal',
      translation:
        'Joomi am, yaajtin ɓernde am, newtinanam haaju am, firtonoo في ɗemngal am ngam ɓe paama haala am.',
    },
    th: {
      title: 'ดุอาอ์ขอให้เปิดอกให้กว้างและพูดจาฉะฉาน',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ ขอพระองค์ทรงเปิดอกของข้าพระองค์ให้กว้าง ทรงทำให้ภารกิจของข้าพระองค์ง่ายดาย และทรงคลายปมจากลิ้นของข้าพระองค์ เพื่อพวกเขาจะได้เข้าใจคำพูดของข้าพระองค์',
    },
    tl: {
      title: 'Panalangin para sa Maluwag na Kalooban at Malinaw na Pananalita',
      translation:
        'Panginoon ko, paluwagin Mo ang aking dibdib, padaliin Mo para sa akin ang aking gawain, at alisin Mo ang buhol sa aking dila upang maunawaan nila ang aking sinasabi.',
    },
    ja: {
      title: '胸の広がりと言葉の明瞭さを求めるドゥアー',
      translation:
        '主よ、私の胸を広げ、私の務めを容易にし、私の舌のもつれを解いてください。彼らが私の言葉を理解できるように。',
    },
    zh: {
      title: '祈求心胸开阔与言辞流畅的祈祷',
      translation:
        '我的主啊！求你为我开阔胸怀，求你使我的事务顺利，求你解开我舌头上的结，以便他们能理解我的话。',
    },
  },
  'taha-114': {
    ar: {
      title: 'دعاء الاستزادة من العلم النافع',
      translation:
        'التوجُّهُ إلى اللهِ بطلبِ الزيادةِ في العلمِ النافعِ والفهمِ الصحيحِ لكتابِ اللهِ وشريعته.',
    },
    en: {
      title: 'Dua for Increase in Beneficial Knowledge',
      translation: 'My Lord, increase me in knowledge.',
    },
    ms: {
      title: 'Doa Tambahan Ilmu yang Bermanfaat',
      translation: 'Wahai Tuhanku, tambahkanlah ilmu pengetahuan kepadaku.',
    },
    fr: {
      title: 'Invocation pour l’accroissement de la science bénéfique',
      translation: 'Ô mon Seigneur, accrois mes connaissances !',
    },
    ff: {
      title: 'Du’aa Ɓeydital Ganndal Nafowal',
      translation: 'Joomi am, ɓeydanam ganndal.',
    },
    th: {
      title: 'ดุอาอ์ขอให้เพิ่มพูนความรู้ที่เป็นประโยชน์',
      translation: 'ข้าแต่พระผู้อภิบาลของข้าพระองค์ ขอพระองค์ทรงเพิ่มพูนความรู้แก่ข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Karagdagang Kapaki-pakinabang na Kaalaman',
      translation: 'Panginoon ko, dagdagan Mo ako sa kaalaman.',
    },
    ja: {
      title: '有益な知識の増加を求めるドゥアー',
      translation: '私の主よ、私の知識を増やし給え。',
    },
    zh: {
      title: '祈求增加有益知识的祈祷',
      translation: '我的主啊！求你增加我的知识。',
    },
  },
  'al-baqarah-32': {
    ar: {
      title: 'دعاء التواضع أمام علم الله وحكمته',
      translation:
        'تنزيهُ اللهِ وإقرارُ العبدِ بأنَّ كلَّ ما يَعلمُه إنَّما هو فضلٌ وتعليمٌ من اللهِ العليمِ الحكيم.',
    },
    en: {
      title: 'Dua of Humility Before Allah’s Knowledge',
      translation:
        'Glory be to You! We have no knowledge except what You have taught us. Indeed, it is You who is the All-Knowing, the All-Wise.',
    },
    ms: {
      title: 'Doa Kerendahan Hati di Hadapan Ilmu Allah',
      translation:
        'Mahasuci Engkau, kami tidak mempunyai pengetahuan selain apa yang Engkau ajarkan kepada kami. Sesungguhnya Engkau jualah Yang Maha Mengetahui, lagi Maha Bijaksana.',
    },
    fr: {
      title: 'Invocation d’humilité devant la science d’Allah',
      translation:
        'Gloire à Toi ! Nous n’avons de savoir que ce que Tu nous as appris. Certes c’est Toi l’Omniscient, le Sage.',
    },
    ff: {
      title: 'Du’aa Lesɗingol Hoore Yeeso Ganndal Alla',
      translation:
        'Subhaanaka, min ngalaa ganndal so wonaa ko njannginɗaa min. Pellet ko Aan woni Ganndo, Ñeeñɗuɗo.',
    },
    th: {
      title: 'ดุอาอ์แห่งความถ่อมตนต่อพระปรีชาญาณของอัลลอฮ์',
      translation:
        'มหาบริสุทธิ์แด่พระองค์ พวกข้าพระองค์ไม่มีความรู้ใดๆ นอกจากสิ่งที่พระองค์ทรงสอนแก่พวกข้าพระองค์ แท้จริงพระองค์คือผู้ทรงรอบรู้ ผู้ทรงปรีชาญาณ',
    },
    tl: {
      title: 'Panalangin ng Pagpapakumbaba sa Harap ng Kaalaman ni Allah',
      translation:
        'Luwalhati sa Iyo! Wala kaming kaalaman maliban sa itinuro Mo sa amin. Tunay na Ikaw ang Nakaaalam ng lahat, ang Marunong.',
    },
    ja: {
      title: 'アッラーの御知識に対する謙虚さのドゥアー',
      translation:
        'あなたに栄光あれ。あなたが私たちに教えられた以外に、私たちには何の知識もありません。本当にあなたこそは全知にして英明なお方です。',
    },
    zh: {
      title: '在真主全知面前谦逊的祈祷',
      translation:
        '赞你超绝！除了你所教授我们的知识外，我们毫无知识。你确是全知的，确是至睿的。',
    },
  },
  'asy-syuara-83': {
    ar: {
      title: 'دعاء طلب الحُكم والعلم واللحاق بالصالحين',
      translation:
        'دعاءُ إبراهيمَ عليه السلامُ بطلبِ العلمِ والحكمةِ وأن يَجمعَه اللهُ في زُمرةِ عبادِه الصالحين.',
    },
    en: {
      title: 'Dua for Wisdom & Joining the Righteous',
      translation:
        'My Lord, grant me wisdom and join me with the righteous.',
    },
    ms: {
      title: 'Doa Memohon Hikmah & Bersama Orang Soleh',
      translation:
        'Wahai Tuhanku, berikanlah kepadaku ilmu hikmah dan hubungkanlah aku dengan orang-orang yang soleh.',
    },
    fr: {
      title: 'Invocation pour la sagesse et la compagnie des pieux',
      translation:
        'Seigneur, accorde-moi sagesse et fais-moi rejoindre les gens de bien.',
    },
    ff: {
      title: 'Du’aa Naamnaade Hikma e Wonde e Feewɓe',
      translation:
        'Joomi am, rokkam hikma e ganndal, naatnaa kam e nder yimɓe feewɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอวิทยปัญญาและให้อยู่ร่วมกับคนดี',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ ขอพระองค์ทรงประทานความรู้และวิทยปัญญาแก่ข้าพระองค์ และทรงให้ข้าพระองค์อยู่ในหมู่คนดีด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Karunungan at Mapabilang sa Mabubuti',
      translation:
        'Panginoon ko, pagkalooban Mo ako ng karunungan at isama Mo ako sa mga matutuwid.',
    },
    ja: {
      title: '英知と正しい人々との同行を求めるドゥアー',
      translation:
        '私の主よ、私に英知を授け、正しい人々の仲間にお加えください。',
    },
    zh: {
      title: '祈求智慧与归入善人之列的祈祷',
      translation:
        '我的主啊！求你赐予我智慧，求你使我归入善人之列。',
    },
  },
  'al-araf-23': {
    ar: {
      title: 'دعاء التوبة وطلب المغفرة والرحمة',
      translation:
        'الاعترافُ بالتقصيرِ والافتقارُ التامُّ إلى مغفرةِ اللهِ ورحمتِه للنجاةِ من الخُسران.',
    },
    en: {
      title: 'Dua of Repentance & Seeking Allah’s Mercy',
      translation:
        'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.',
    },
    ms: {
      title: 'Doa Taubat & Memohon Rahmat Allah',
      translation:
        'Wahai Tuhan kami, kami telah menganiaya diri kami sendiri, dan jika Engkau tidak mengampunkan kami serta memberi rahmat kepada kami, nescaya jadilah kami dari orang-orang yang rugi.',
    },
    fr: {
      title: 'Invocation de repentir et de demande de miséricorde',
      translation:
        'Ô notre Seigneur, nous avons fait du tort à nous-mêmes. Et si Tu ne nous pardonnes pas et ne nous fais pas miséricorde, nous serons très certainement du nombre des perdants.',
    },
    ff: {
      title: 'Du’aa Tuubugol e Naamnaade Yurmeende Alla',
      translation:
        'Joomi amen, min toonyii ko’e amen, so A yaafanaaki min A yurmaaki min, min ngontat e nder waasooɓe.',
    },
    th: {
      title: 'ดุอาอ์ขออภัยโทษและความเมตตาจากอัลลอฮ์',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ พวกข้าพระองค์ได้อธรรมต่อตนเองแล้ว และหากพระองค์ไม่ทรงอภัยโทษและทรงเมตตาแก่พวกข้าพระองค์แล้ว แน่นอนพวกข้าพระองค์ย่อมอยู่ในหมู่ผู้ขาดทุน',
    },
    tl: {
      title: 'Panalangin ng Pagsisisi at Paghingi ng Awa ni Allah',
      translation:
        'Panginoon namin, kami ay nagkasala sa aming mga sarili. Kung hindi Mo kami patatawarin at kaaawaan, tiyak na mapapabilang kami sa mga talunan.',
    },
    ja: {
      title: '悔悟とアッラーの御慈悲を求めるドゥアー',
      translation:
        '私たちの主よ、私たちは自らに不正を行いました。もしあなたが私たちを赦し、慈悲を垂れてくださらなければ、私たちは必ず損失者のうちに入るでしょう。',
    },
    zh: {
      title: '悔过并祈求真主慈悯的祈祷',
      translation:
        '我们的主啊！我们已自欺了，如果你不饶恕我们，不慈悯我们，我们必定变成亏折者。',
    },
  },
  'al-baqarah-286': {
    ar: {
      title: 'دعاء رفع الآصار وطلب العفو والمغفرة والرحمة',
      translation:
        'سؤالُ اللهِ ألَّا يؤاخذَنا بالنسيانِ والخطأ، وألَّا يُحمِّلَنا ما لا طاقةَ لنا به، وأن يعفوَ عنَّا ويغفرَ لنا ويرحمَنا.',
    },
    en: {
      title: 'Dua for Ease of Burdens & Forgiveness',
      translation:
        'Our Lord, do not impose blame upon us if we have forgotten or erred. Do not lay upon us a burden too heavy to bear; pardon us, forgive us, and have mercy upon us.',
    },
    ms: {
      title: 'Doa Keringanan Beban & Keampunan Dosa',
      translation:
        'Wahai Tuhan kami, janganlah Engkau mengirakan kami salah jika kami lupa atau tersalah. Janganlah Engkau bebankan kepada kami bebanan yang berat; maafkanlah kami, ampunkanlah kami, dan rahmatilah kami.',
    },
    fr: {
      title: 'Invocation pour l’allègement des fardeaux et le pardon',
      translation:
        'Seigneur, ne nous châtie pas s’il nous arrive d’oublier ou de commettre une erreur. Ne nous charge pas d’un fardeau trop lourd ; efface nos péchés, pardonne-nous et fais-nous miséricorde.',
    },
    ff: {
      title: 'Du’aa Hoytingol Doŋle e Yaafuya',
      translation:
        'Joomi amen, woto faw e amen so min njejjitii walla minmboofii. Woto רוندين min ko ɓuri doole amen; yaafano min, yurmo min.',
    },
    th: {
      title: 'ดุอาอ์ขอให้ผ่อนปรนภาระและขออภัยโทษ',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ ขอพระองค์อย่าทรงเอาโทษพวกข้าพระองค์เลยหากพวกข้าพระองค์ลืมหรือพลั้งเผลอ และอย่าทรงแบกภาระอันหนักอึ้งแก่พวกข้าพระองค์ โปรดอภัยแก่พวกข้าพระองค์ และทรงเมตตาพวกข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Magaan na Pasanin at Kapatawaran',
      translation:
        'Panginoon namin, huwag Mo kaming parusahan kung kami ay makalimot o magkamali. Huwag Mo kaming patawan ng mabigat na pasanin; patawarin Mo kami at kahabagan Mo kami.',
    },
    ja: {
      title: '重荷の軽減と罪の赦しを求めるドゥアー',
      translation:
        '私たちの主よ、私たちが忘れたり過ちを犯したりしても、お咎めにならないでください。私たちが耐えられない重荷を負わせず、私たちを大目に見て赦し、慈悲をおかけください。',
    },
    zh: {
      title: '祈求减轻重负与宽恕罪过的祈祷',
      translation:
        '我们的主啊！求你不要因我们的遗忘或错误而惩罚我们，不要使我们承担力所不及的重担；求你宽恕我们，饶恕我们，怜悯我们。',
    },
  },
  'ali-imran-16': {
    ar: {
      title: 'دعاء المغفرة والوقاية من عذاب النار',
      translation:
        'التوسُّلُ إلى اللهِ بالإيمانِ به ليغفرَ الذنوبَ ويَقيَ عبادَه عذابَ النار.',
    },
    en: {
      title: 'Dua for Forgiveness & Protection from the Fire',
      translation:
        'Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire.',
    },
    ms: {
      title: 'Doa Keampunan & Perlindungan daripada Api Neraka',
      translation:
        'Wahai Tuhan kami, sesungguhnya kami telah beriman, maka ampunkanlah dosa-dosa kami dan peliharalah kami daripada azab neraka.',
    },
    fr: {
      title: 'Invocation de pardon et de protection contre le Feu',
      translation:
        'Ô notre Seigneur, nous avons la foi : pardonne-nous donc nos péchés, et protège-nous du châtiment du Feu.',
    },
    ff: {
      title: 'Du’aa Yaafuya e Reenaade e Lepte Yiite',
      translation:
        'Joomi amen, pellet min ngoongɗinii, yaafo min zunubaaji amen, ndeenanaa min e lepte Yiite.',
    },
    th: {
      title: 'ดุอาอ์ขออภัยโทษและขอความคุ้มครองจากไฟนรก',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ แท้จริงพวกข้าพระองค์ได้ศรัทธาแล้ว ดังนั้นโปรดอภัยโทษให้แก่พวกข้าพระองค์ และโปรดคุ้มครองพวกข้าพระองค์ให้พ้นจากการลงโทษแห่งไฟนรกด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Kapatawaran at Proteksyon mula sa Apoy',
      translation:
        'Panginoon namin, tunay na kami ay sumampalataya, kaya patawarin Mo ang aming mga kasalanan at iligtas Mo kami sa parusa ng Apoy.',
    },
    ja: {
      title: '罪の赦しと業火からの守護を求めるドゥアー',
      translation:
        '私たちの主よ、本当に私たちは信仰しました。ゆえに私たちの罪を赦し、業火の懲罰から私たちをお守りください。',
    },
    zh: {
      title: '祈求饶恕并免遭火狱刑罚的祈祷',
      translation:
        '我们的主啊！我们确已信道了，求你饶恕我们的罪过，求你保护我们免受火狱的刑罚。',
    },
  },
  'ali-imran-147': {
    ar: {
      title: 'دعاء مغفرة الذنوب وتثبيت الأقدام والنصر',
      translation:
        'سؤالُ اللهِ مغفرةَ الذنوبِ والتقصيرِ، وتثبيتَ القلوبِ والأقدامِ عند الشدائدِ، والنصرَ على الأعداء.',
    },
    en: {
      title: 'Dua for Forgiveness, Steadfastness & Victory',
      translation:
        'Our Lord, forgive us our sins and the excess committed in our affairs, plant firmly our feet, and give us victory over the disbelieving people.',
    },
    ms: {
      title: 'Doa Keampunan, Keteguhan Pendirian & Pertolongan',
      translation:
        'Wahai Tuhan kami, ampunkanlah dosa-dosa kami dan keterlanjuran kami dalam urusan kami, tetapkanlah pendirian kami, dan tolonglah kami terhadap kaum yang kafir.',
    },
    fr: {
      title: 'Invocation pour le pardon, la fermeté et le secours',
      translation:
        'Seigneur, pardonne-nous nos péchés ainsi que nos excès dans nos comportements, affermis nos pas et donne-nous la victoire sur les gens mécréants.',
    },
    ff: {
      title: 'Du’aa Yaafuya, Tabitingol Koyɗe e Ballal',
      translation:
        'Joomi amen, yaafo min zunubaaji amen e ɓurtugol amen e geɗe amen, tabitin koyɗe amen, wallu min e dow yimɓe heefereeɓe.',
    },
    th: {
      title: 'ดุอาอ์ขออภัยโทษ ความมั่นคง และชัยชนะ',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดอภัยโทษแก่พวกข้าพระองค์และความเกินเลยในกิจการของพวกข้าพระองค์ โปรดทำให้เท้าของพวกข้าพระองค์มั่นคง และโปรดช่วยเหลือพวกข้าพระองค์เหนือหมู่ชนผู้ปฏิเสธศรัทธา',
    },
    tl: {
      title: 'Panalangin para sa Kapatawaran, Katatagan at Tulong',
      translation:
        'Panginoon namin, patawarin Mo ang aming mga kasalanan at ang aming pagmamalabis sa aming gawain, patatagin Mo ang aming mga hakbang, at tulungan Mo kami laban sa mga hindi sumasampalataya.',
    },
    ja: {
      title: '赦しと確固たる歩み、勝利を求めるドゥアー',
      translation:
        '私たちの主よ、私たちの罪と行いの行き過ぎをお赦しください。私たちの足場を固め、不信仰な人々に対して私たちをお助けください。',
    },
    zh: {
      title: '祈求饶恕、坚定步伐与援助的祈祷',
      translation:
        '我们的主啊！求你饶恕我们的罪恶，以及我们在事务中的过失；求你坚定我们的步伐，求你襄助我们战胜不信道的人们。',
    },
  },
  'ali-imran-193': {
    ar: {
      title: 'دعاء تكفير السيئات وحسن الخاتمة مع الأبرار',
      translation:
        'سؤالُ اللهِ مغفرةَ الذنوبِ ومحوِ السيئاتِ وحُسنَ الختامِ مع عبادِه الأبرار.',
    },
    en: {
      title: 'Dua for Absolution of Sins & Passing Among the Righteous',
      translation:
        'Our Lord, forgive us our sins, remove from us our misdeeds, and cause us to die with the righteous.',
    },
    ms: {
      title: 'Doa Penghapus Kesalahan & Wafat Bersama Orang Baik',
      translation:
        'Wahai Tuhan kami, ampunkanlah dosa-dosa kami, hapuskanlah kesalahan-kesalahan kami, dan matikanlah kami bersama orang-orang yang berbakti.',
    },
    fr: {
      title: 'Invocation pour l’effacement des fautes et une fin parmi les pieux',
      translation:
        'Seigneur ! Pardonne-nous nos péchés, efface de nous nos méfaits, et place-nous, à notre mort, avec les gens de bien.',
    },
    ff: {
      title: 'Du’aa Momtugol Boofi e Maayde e Yimɓe Moƴƴuɓe',
      translation:
        'Joomi amen, yaafo min zunubaaji amen, momtu boofi amen, maaynu min wondude e yimɓe moƴƴuɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอลบล้างความผิดและให้สิ้นใจร่วมกับผู้ทรงคุณธรรม',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดอภัยโทษแก่พวกข้าพระองค์ โปรดลบล้างความผิดของพวกข้าพระองค์ และโปรดให้พวกข้าพระองค์เสียชีวิตร่วมกับบรรดาผู้ทรงคุณธรรมด้วยเถิด',
    },
    tl: {
      title: 'Panalangin sa Pagpawi ng Kasalanan at Pagpanaw Kasama ng Mabubuti',
      translation:
        'Panginoon namin, patawarin Mo ang aming mga kasalanan, pawiin Mo ang aming masasamang gawa, at bawiin Mo ang aming buhay kasama ng mga mabubuti.',
    },
    ja: {
      title: '過ちの消去と善き人々と共なる最期を求めるドゥアー',
      translation:
        '私たちの主よ、私たちの罪を赦し、私たちの過ちを拭い去り、善き人々と共に私たちをお召しください。',
    },
    zh: {
      title: '祈求消除罪恶并与善人同归的祈祷',
      translation:
        '我们的主啊！求你饶恕我们的罪恶，求你消除我们的过失，求你使我们与善人们一起归真。',
    },
  },
  'al-muminun-109': {
    ar: {
      title: 'دعاء المؤمنين بطلب المغفرة والرحمة',
      translation:
        'نداءُ عبادِ اللهِ المؤمنينَ لربِّهم أن يغفرَ لهم ويرحمَهم، فهو سبحانه خيرُ الراحمين.',
    },
    en: {
      title: 'Dua of Faith, Forgiveness & Allah’s Mercy',
      translation:
        'Our Lord, we have believed, so forgive us and have mercy upon us, and You are the best of the merciful.',
    },
    ms: {
      title: 'Doa Iman, Keampunan & Kasih Sayang Allah',
      translation:
        'Wahai Tuhan kami, kami telah beriman; oleh itu ampunkanlah kami dan berilah rahmat kepada kami, kerana Engkaulah sebaik-baik Pemberi rahmat.',
    },
    fr: {
      title: 'Invocation de foi, de pardon et de miséricorde',
      translation:
        'Seigneur, nous croyons ; pardonne-nous donc et fais-nous miséricorde, car Tu es le Meilleur des Miséricordieux.',
    },
    ff: {
      title: 'Du’aa Goongɗinal, Yaafuya e Yurmeende Alla',
      translation:
        'Joomi amen, min ngoongɗinii; yaafo min, yurmo min, ko Aan woni ɓurɗo yurmaade.',
    },
    th: {
      title: 'ดุอาอ์แห่งศรัทธา การอภัยโทษ และความเมตตา',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ พวกข้าพระองค์ได้ศรัทธาแล้ว ดังนั้นโปรดอภัยแก่พวกข้าพระองค์และทรงเมตตาพวกข้าพระองค์เถิด และพระองค์คือผู้ทรงเมตตาที่ดีเลิศ',
    },
    tl: {
      title: 'Panalangin ng Pananampalataya, Kapatawaran at Awa',
      translation:
        'Panginoon namin, kami ay sumampalataya, kaya patawarin Mo kami at kahabagan Mo kami, at Ikaw ang pinakamabuti sa mga maawain.',
    },
    ja: {
      title: '信仰と赦し、アッラーの慈悲を求めるドゥアー',
      translation:
        '私たちの主よ、私たちは信仰しました。ゆえに私たちを赦し、慈悲をおかけください。あなたは慈悲深い者のうちで最良のお方です。',
    },
    zh: {
      title: '本着信仰祈求饶恕与仁慈的祈祷',
      translation:
        '我们的主啊！我们已信道了，求你饶恕我们，求你怜悯我们，你是最仁慈的。',
    },
  },
  'al-muminun-118': {
    ar: {
      title: 'دعاء طلب المغفرة والرحمة من خير الراحمين',
      translation:
        'أمرُ اللهِ لنبيِّه ﷺ والمؤمنينَ بسؤالِه المغفرةَ والرحمةَ؛ فهو سبحانه أرحمُ الراحمين.',
    },
    en: {
      title: 'Dua Seeking Forgiveness & the Best Mercy',
      translation:
        'My Lord, forgive and have mercy, and You are the best of the merciful.',
    },
    ms: {
      title: 'Doa Memohon Keampunan & Rahmat Terbaik',
      translation:
        'Wahai Tuhanku, berikanlah keampunan dan kurniakanlah rahmat, dan Engkaulah sebaik-baik Pemberi rahmat.',
    },
    fr: {
      title: 'Invocation pour implorer le pardon et la meilleure miséricorde',
      translation:
        'Seigneur, pardonne et fais miséricorde. C’est Toi le Meilleur des miséricordieux.',
    },
    ff: {
      title: 'Du’aa Naamnaade Yaafuya e Yurmeende Ɓurnde',
      translation:
        'Joomi am, yaafo, yurmo, ko Aan woni ɓurɗo yurmooɓe.',
    },
    th: {
      title: 'ดุอาอ์ขออภัยโทษและความเมตตาอันประเสริฐสุด',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงอภัยและทรงเมตตาเถิด และพระองค์คือผู้ทรงเมตตาอันประเสริฐสุด',
    },
    tl: {
      title: 'Panalangin sa Paghingi ng Kapatawaran at Pinakamabuting Awa',
      translation:
        'Panginoon ko, magpatawad Ka at mahabag Ka, at Ikaw ang pinakamabuti sa mga maawain.',
    },
    ja: {
      title: '赦しと最良の慈悲を請うドゥアー',
      translation:
        '主よ、お赦しください、慈悲をおかけください。あなたは慈悲深い者のうちで最良のお方です。',
    },
    zh: {
      title: '祈求饶恕与至高慈悯的祈祷',
      translation:
        '我的主啊！求你饶恕，求你怜悯，你是最仁慈的。',
    },
  },
  'hud-47': {
    ar: {
      title: 'دعاء الاستعاذة من سؤال ما لا علم به',
      translation:
        'دعاءُ نوحٍ عليه السلامُ باللجوءِ إلى اللهِ من سؤالِ ما ليس له به علمٌ، وطلبِ مغفرتِه ورحمتِه.',
    },
    en: {
      title: 'Dua Seeking Refuge from Asking Without Knowledge',
      translation:
        'My Lord, I seek refuge in You from asking that of which I have no knowledge. And unless You forgive me and have mercy upon me, I will be among the losers.',
    },
    ms: {
      title: 'Doa Berlindung daripada Permintaan Tanpa Ilmu',
      translation:
        'Wahai Tuhanku, sesungguhnya aku berlindung kepada-Mu daripada memohon sesuatu yang aku tidak mempunyai pengetahuan tentangnya. Jika Engkau tidak mengampunkan aku dan memberi rahmat kepadaku, nescaya aku termasuk orang-orang yang rugi.',
    },
    fr: {
      title: 'Invocation pour chercher refuge contre une demande sans science',
      translation:
        'Seigneur, je cherche Ta protection contre toute demande de ce dont je n’ai aucune connaissance. Et si Tu ne me pardonnes pas et ne me fais pas miséricorde, je serai au nombre des perdants.',
    },
    ff: {
      title: 'Du’aa Mooloraade Alla e Naamnaade Ko Alaa Ganndal',
      translation:
        'Joomi am, miɗo mooloroo Ma naamnaade Ma ko mi alaa heen ganndal. So A yaafanaaki kam A yurmaaki kam, mi wontat e waasooɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอความคุ้มครองจากการวิงวอนในสิ่งที่ไม่มีความรู้',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ แท้จริงข้าพระองค์ขอความคุ้มครองต่อพระองค์ให้พ้นจากการขอต่อพระองค์ในสิ่งที่ข้าพระองค์ไม่มีความรู้ และหากพระองค์ไม่ทรงอภัยและไม่ทรงเมตตาข้าพระองค์แล้ว ข้าพระองค์ก็จะอยู่ในหมู่ผู้ขาดทุน',
    },
    tl: {
      title: 'Panalangin na Magpakupkop Laban sa Paghingi nang Walang Kaalaman',
      translation:
        'Panginoon ko, ako ay nagpapakupkop sa Iyo laban sa paghingi ng bagay na wala akong kaalaman. Kung hindi Mo ako patatawarin at kaaawaan, ako ay mapapabilang sa mga talunan.',
    },
    ja: {
      title: '無知な願いからアッラーの御加護を求めるドゥアー',
      translation:
        '私の主よ、私が知らないことをあなたに求めることから、あなたにおعاذ(庇護)を求めます。もしあなたが私を赦し、慈悲をかけてくださらなければ、私は損失者のうちに入るでしょう。',
    },
    zh: {
      title: '祈求免于妄求未知之事的祈祷',
      translation:
        '我的主啊！我求你保佑我不要向你祈求我所不知道的事情。如果你不饶恕我，不怜悯我，我必定变成亏折者。',
    },
  },
  'nuh-28': {
    ar: {
      title: 'دعاء المغفرة للنفس والوالدين وللمؤمنين والمؤمنات',
      translation:
        'دعاءٌ جامعٌ بالمغفرةِ للنفسِ وللوالدينِ ولأهلِ البيتِ المؤمنينَ ولجميعِ المؤمنينَ والمؤمنات.',
    },
    en: {
      title: 'Dua for Forgiveness of Self, Parents & All Believers',
      translation:
        'My Lord, forgive me and my parents and whoever enters my house as a believer, and the believing men and believing women.',
    },
    ms: {
      title: 'Doa Keampunan bagi Diri, Ibu Bapa & Mukminin',
      translation:
        'Wahai Tuhanku, ampunkanlah aku, ibu bapaku, dan sesiapa yang masuk ke rumahku dengan keadaan beriman, serta sekalian orang-orang mukmin lelaki dan perempuan.',
    },
    fr: {
      title: 'Invocation de pardon pour soi, ses parents et les croyants',
      translation:
        'Seigneur ! Pardonne-moi, et à mes père et mère et à celui qui entre dans ma demeure croyant, ainsi qu’aux croyants et croyantes.',
    },
    ff: {
      title: 'Du’aa Yaafuya Hoore Mum, Jibnaaɓe e Goongɗinɓe',
      translation:
        'Joomi am, yaafo kam, e jibnaaɓe am, e kala naatɗo suudu am tawa ko goongɗinɗo, e goongɗinɓe worɓe e rewɓe.',
    },
    th: {
      title: 'ดุอาอ์ขออภัยโทษแก่ตนเอง บิดามารดา และบรรดาผู้ศรัทธา',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงอภัยแก่ข้าพระองค์ บิดามารดาของข้าพระองค์ และผู้ที่เข้ามาในบ้านของข้าพระองค์ในฐานะผู้ศรัทธา ตลอดจนบรรดาผู้ศรัทธาชายและผู้ศรัทธาหญิง',
    },
    tl: {
      title: 'Panalangin ng Kapatawaran para sa Sarili, Magulang at mga Mananampalataya',
      translation:
        'Panginoon ko, patawarin Mo ako, ang aking mga magulang, at ang sinumang pumasok sa aking tahanan na sumasampalataya, gayundin ang mga mananampalatayang lalaki at babae.',
    },
    ja: {
      title: '自身と両親、そして全信者の赦しを求めるドゥアー',
      translation:
        '私の主よ、私と私の両親、信仰して私の家に入る者、そして信仰する男女すべてをお赦しください。',
    },
    zh: {
      title: '为自己、父母及众信士祈求饶恕的祈祷',
      translation:
        '我的主啊！求你饶恕我和我的父母，以及怀着信仰进入我家的人，还有一切信士和信女。',
    },
  },
  'al-qasas-16': {
    ar: {
      title: 'دعاء الاعتراف بالذنب وطلب المغفرة',
      translation:
        'دعاءُ موسى عليه السلامُ بالإنابةِ إلى اللهِ والاعترافِ بالذنبِ وسؤالِ المغفرةِ العاجلة.',
    },
    en: {
      title: 'Dua of Confessing Fault & Seeking Forgiveness',
      translation:
        'My Lord, indeed I have wronged myself, so forgive me.',
    },
    ms: {
      title: 'Doa Pengakuan Dosa & Memohon Keampunan',
      translation:
        'Wahai Tuhanku, sesungguhnya aku telah menganiaya diriku sendiri, maka ampunkanlah aku.',
    },
    fr: {
      title: 'Invocation d’aveu de faute et de demande de pardon',
      translation:
        'Seigneur, je me suis fait du tort à moi-même ; pardonne-moi donc.',
    },
    ff: {
      title: 'Du’aa Jaɓugol Boofgol e Naamnaade Yaafuya',
      translation:
        'Joomi am, pellet mi toonyii hoore am, yaafo kam.',
    },
    th: {
      title: 'ดุอาอ์ยอมรับความผิดและขออภัยโทษ',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ แท้จริงข้าพระองค์ได้อธรรมต่อตนเองแล้ว ดังนั้นโปรดอภัยแก่ข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin ng Pag-amin sa Pagkakamali at Paghingi ng Tawad',
      translation:
        'Panginoon ko, tunay na nagawan ko ng mali ang aking sarili, kaya patawarin Mo ako.',
    },
    ja: {
      title: '自らの過ちを認め赦しを請うドゥアー',
      translation:
        '私の主よ、本当に私は自分自身に不正を働きました。どうか私をお赦しください。',
    },
    zh: {
      title: '认罪悔过并祈求宽恕的祈祷',
      translation:
        '我的主啊！我确已自欺了，求你饶恕我吧。',
    },
  },
  'al-baqarah-201': {
    ar: {
      title: 'دعاء خيري الدنيا والآخرة والوقاية من النار',
      translation:
        'من أجمعِ أدعيةِ النبيِّ ﷺ، يجمعُ كلَّ خيرٍ في الدنيا والآخرةِ والنجاةَ من عذابِ النار.',
    },
    en: {
      title: 'Dua for Good in This World & the Hereafter',
      translation:
        'Our Lord, give us in this world that which is good and in the Hereafter that which is good, and protect us from the punishment of the Fire.',
    },
    ms: {
      title: 'Doa Kebaikan Dunia & Akhirat',
      translation:
        'Wahai Tuhan kami, كurniakanlah kepada kami kebaikan di dunia dan kebaikan di akhirat, dan peliharalah kami daripada azab neraka.',
    },
    fr: {
      title: 'Invocation pour le bien ici-bas et dans l’au-delà',
      translation:
        'Seigneur ! Accorde-nous belle part ici-bas, et belle part aussi dans l’au-delà ; et protège-nous du châtiment du Feu !',
    },
    ff: {
      title: 'Du’aa Moƴƴere Aduna e Aakira',
      translation:
        'Joomi amen, rokku min e aduna moƴƴere e nder laakara moƴƴere, ndeenanaa min e lepte Yiite.',
    },
    th: {
      title: 'ดุอาอ์ขอความดีงามทั้งในโลกนี้และโลกหน้า',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดประทานความดีงามในโลกนี้และความดีงามในโลกหน้าแก่พวกข้าพระองค์ และโปรดคุ้มครองพวกข้าพระองค์ให้พ้นจากการลงโทษแห่งไฟนรกด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Kabutihan sa Mundo at sa Kabilang-Buhay',
      translation:
        'Panginoon namin, ipagkaloob Mo sa amin ang kabutihan sa mundong ito at ang kabutihan sa Kabilang-Buhay, at iligtas Mo kami sa parusa ng Apoy.',
    },
    ja: {
      title: '現世と来世の善きものを求めるドゥアー',
      translation:
        '私たちの主よ、現世において善きものを、また来世においても善きものを私たちにお授けください。そして業火の懲罰から私たちをお守りください。',
    },
    zh: {
      title: '祈求今世与后世美善的祈祷',
      translation:
        '我们的主啊！求你在今世赏赐我们美好，在后世也赏赐我们美好，求你保护我们免受火狱的刑罚。',
    },
  },
  'ali-imran-191': {
    ar: {
      title: 'دعاء أولي الألباب بالتنزيه والنجاة من النار',
      translation:
        'تفكُّرُ أولي الألبابِ في خلقِ السماواتِ والأرضِ وإقرارُهم بحكمةِ اللهِ وسؤالُهم النجاةَ من النار.',
    },
    en: {
      title: 'Dua of People of Understanding & Protection from the Fire',
      translation:
        'Our Lord, You did not create this aimlessly; exalted are You above such a thing, so protect us from the punishment of the Fire.',
    },
    ms: {
      title: 'Doa Ulul Albab & Perlindungan daripada Azab Neraka',
      translation:
        'Wahai Tuhan kami, tidaklah Engkau menjadikan semuanya ini dengan sia-sia; Mahasuci Engkau, maka peliharalah kami daripada azab neraka.',
    },
    fr: {
      title: 'Invocation des doués d’intelligence contre le Feu',
      translation:
        'Seigneur ! Tu n’as pas créé cela en vain. Gloire à Toi ! Garde-nous donc du châtiment du Feu.',
    },
    ff: {
      title: 'Du’aa Joom-Hakkillaaji e Reenaade Yiite',
      translation:
        'Joomi amen, A tagaani ɗum e meere; Subhaanaka, ndeenanaa min e lepte Yiite.',
    },
    th: {
      title: 'ดุอาอ์ของผู้มีสติปัญญาและขอให้พ้นจากไฟนรก',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ พระองค์มิได้ทรงสร้างสิ่งเหล่านี้มาโดยไร้สาระ มหาบริสุทธิ์แด่พระองค์ ดังนั้นโปรดคุ้มครองพวกข้าพระองค์ให้พ้นจากการลงโทษแห่งไฟนรกด้วยเถิด',
    },
    tl: {
      title: 'Panalangin ng May Pang-unawa at Kaligtasan mula sa Apoy',
      translation:
        'Panginoon namin, hindi Mo nilikha ang lahat ng ito nang walang kabuluhan; Luwalhati sa Iyo, iligtas Mo kami sa parusa ng Apoy.',
    },
    ja: {
      title: '思慮ある人々の讃美と業火からの守護のドゥアー',
      translation:
        '私たちの主よ、あなたはこれを徒らに創造されたのではありません。あなたに栄光あれ。どうか業火の懲罰から私たちをお守りください。',
    },
    zh: {
      title: '有理智者赞主超绝并求免火狱的祈祷',
      translation:
        '我们的主啊！你没有徒然地创造这个世界。赞你超绝！求你保护我们免受火狱的刑罚。',
    },
  },
  'ali-imran-194': {
    ar: {
      title: 'دعاء إنجاز الموعود والنجاة من الخزي يوم القيامة',
      translation:
        'سؤالُ اللهِ نيلَ ما وعدَ به المؤمنينَ على ألسنةِ رسلِه، والنجاةَ من الخزيِ يومَ القيامة.',
    },
    en: {
      title: 'Dua for Allah’s Promise & Honor on the Day of Judgment',
      translation:
        'Our Lord, grant us what You promised us through Your messengers and do not disgrace us on the Day of Resurrection. Indeed, You do not fail in Your promise.',
    },
    ms: {
      title: 'Doa Memohon Janji Allah & Kemuliaan di Hari Kiamat',
      translation:
        'Wahai Tuhan kami, berikanlah kepada kami apa yang telah Engkau janjikan kepada kami melalui rasul-rasul-Mu, dan janganlah Engkau hinakan kami pada hari Kiamat. Sesungguhnya Engkau tidak memungkiri janji.',
    },
    fr: {
      title: 'Invocation pour la promesse d’Allah et l’honneur au Jour Dernier',
      translation:
        'Seigneur ! Donne-nous ce que Tu nous as promis par Tes messagers. Et ne nous couvre pas d’ignominie au Jour de la Résurrection. Car Toi, Tu ne manques pas à Ta promesse.',
    },
    ff: {
      title: 'Du’aa Fodoore Alla e Teddungal Ñalnde Darnga',
      translation:
        'Joomi amen, rokku min ko podondirɗaa min e ɗemɗe Nulal Maa, woto hoynu min ñalnde Darnga. Pellet Aan A luutataa fodoore.',
    },
    th: {
      title: 'ดุอาอ์ขอตามสัญญาของอัลลอฮ์และเกียรติในวันกิยามะฮ์',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดประทานสิ่งที่พระองค์ได้ทรงสัญญาไว้ผ่านบรรดาศาสนทูตของพระองค์ และโปรดอย่าทรงให้พวกข้าพระองค์ต้องอัปยศในวันกิยามะฮ์ แท้จริงพระองค์ไม่ทรงผิดสัญญา',
    },
    tl: {
      title: 'Panalangin para sa Pangako ni Allah at Karangalan sa Araw ng Paghuhukom',
      translation:
        'Panginoon namin, ipagkaloob Mo sa amin ang ipinangako Mo sa pamamagitan ng Iyong mga sugo, at huwag Mo kaming ipahiya sa Araw ng Muling Pagkabuhay. Tunay na hindi Ka sumisira sa pangako.',
    },
    ja: {
      title: 'アッラーの御約束と復活の日の名誉を求めるドゥアー',
      translation:
        '私たちの主よ、使徒たちを通して私たちに約束されたものを授け、復活の日に私たちを辱めないでください。本当にあなたは約束を違えられないお方です。',
    },
    zh: {
      title: '祈求真主恩许并在复活日免受羞辱的祈祷',
      translation:
        '我们的主啊！求你赏赐我们你借众使者而应许我们的恩典，求你在复活日不要凌辱我们。你确是不爽约的。',
    },
  },
  'al-araf-156': {
    ar: {
      title: 'دعاء كتابة الحسنة في الدنيا والآخرة',
      translation:
        'سؤالُ اللهِ أن يكتبَ لعبادِه التائبينَ الحسنةَ والتوفيقَ في الدنيا والجزاءَ الحسنَ في الآخرة.',
    },
    en: {
      title: 'Dua for Ordained Good in This World & the Hereafter',
      translation:
        'And decree for us in this world that which is good and in the Hereafter; indeed, we have turned back to You in repentance.',
    },
    ms: {
      title: 'Doa Ditetapkan Kebaikan Dunia & Akhirat',
      translation:
        'Dan tetapkanlah untuk kami kebaikan dalam dunia ini dan juga di akhirat; sesungguhnya kami telah kembali bertaubat kepada-Mu.',
    },
    fr: {
      title: 'Invocation pour que le bien nous soit inscrit ici-bas et dans l’au-delà',
      translation:
        'Et prescris pour nous le bien ici-bas ainsi que dans l’au-delà. Nous voilà revenus vers Toi, repentants.',
    },
    ff: {
      title: 'Du’aa Winndanaaɗe Moƴƴere Aduna e Aakira',
      translation:
        'Winndanam min e oo aduna moƴƴere e nder laakara; pellet min ngartii e Maa e tuubugol.',
    },
    th: {
      title: 'ดุอาอ์ขอให้บันทึกความดีงามทั้งในดุนยาและอาคิเราะฮ์',
      translation:
        'และโปรดทรงจารึกความดีงามในโลกนี้และในโลกหน้าให้แก่พวกข้าพระองค์ด้วยเถิด แท้จริงพวกข้าพระองค์ได้กลับเนื้อกลับตัวสู่พระองค์แล้ว',
    },
    tl: {
      title: 'Panalangin na Itadhana ang Kabutihan sa Mundo at Kabilang-Buhay',
      translation:
        'At itakda Mo para sa amin ang kabutihan sa mundong ito at sa Kabilang-Buhay; tunay na kami ay nagbalik-loob sa Iyo.',
    },
    ja: {
      title: '現世と来世の善が定められることを求めるドゥアー',
      translation:
        'この世においても来世においても、私たちのために善きことをお定めください。本当に私たちは悔い改めてあなたに立ち返りました。',
    },
    zh: {
      title: '祈求注定今世与后世美善的祈祷',
      translation:
        '求你为我们在今世和后世注定美善，我们确已向你悔罪归信了。',
    },
  },
  'al-furqan-65': {
    ar: {
      title: 'دعاء عباد الرحمن بصرف عذاب جهنم',
      translation:
        'تضرُّعُ عبادِ الرحمنِ إلى ربِّهم أن يَصرفَ عنهم عذابَ جهنَّمَ الملازمَ الهالك.',
    },
    en: {
      title: 'Dua to Avert the Punishment of Hell',
      translation:
        'Our Lord, avert from us the punishment of Hell. Indeed, its punishment is ever adhering.',
    },
    ms: {
      title: 'Doa Dijauhkan daripada Azab Jahannam',
      translation:
        'Wahai Tuhan kami, sisihkanlah azab neraka Jahannam daripada kami, sesungguhnya azab seksanya itu adalah menggerunkan dan kekal.',
    },
    fr: {
      title: 'Invocation pour écarter le châtiment de l’Enfer',
      translation:
        'Seigneur, écarte de nous le châtiment de l’Enfer, car son châtiment est permanent.',
    },
    ff: {
      title: 'Du’aa Woɗɗitinde Lepte Jahannama',
      translation:
        'Joomi amen, woɗɗitin min lepte Jahannama, pellet lepte mum ko duumiiɗe.',
    },
    th: {
      title: 'ดุอาอ์ขอให้พ้นจากการลงโทษแห่งนรกญะฮันนัม',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงปัดป้องการลงโทษแห่งนรกญะฮันนัมให้พ้นจากพวกข้าพระองค์เถิด แท้จริงการลงโทษของมันนั้นเป็นความพินาศที่ติดตรึง',
    },
    tl: {
      title: 'Panalangin upang Ilayo sa Parusa ng Impiyerno',
      translation:
        'Panginoon namin, ilayo Mo sa amin ang parusa ng Impiyerno, sapagkat ang parusa nito ay walang-hanggang kapahamakan.',
    },
    ja: {
      title: '地獄の懲罰を遠ざけるドゥアー',
      translation:
        '私たちの主よ、地獄の懲罰を私たちから遠ざけてください。本当にその懲罰は永続する滅びです。',
    },
    zh: {
      title: '祈求免除火狱刑罚的祈祷',
      translation:
        '我们的主啊！求你为我们避开火狱的刑罚，它的刑罚确是永远不离的。',
    },
  },
  'ali-imran-8': {
    ar: {
      title: 'دعاء الراسخين في العلم بثبات القلوب على الهدى',
      translation:
        'سؤالُ اللهِ ثباتَ القلوبِ على الإيمانِ والهدى بعد إذ هدانا، وطلبُ رحمتِه الواسعةِ من لدُنه.',
    },
    en: {
      title: 'Dua for Steadfastness of the Heart Upon Guidance',
      translation:
        'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.',
    },
    ms: {
      title: 'Doa Keteguhan Hati di Atas Hidayah',
      translation:
        'Wahai Tuhan kami, janganlah Engkau memesongkan hati kami sesudah Engkau beri petunjuk kepada kami, dan kurniakanlah kepada kami limpah rahmat dari sisi-Mu; sesungguhnya Engkau jualah Tuhan Yang Maha Pemberi.',
    },
    fr: {
      title: 'Invocation pour la constance du cœur sur la guidée',
      translation:
        'Seigneur ! Ne laisse pas dévier nos cœurs après que Tu nous aies guidés ; et accorde-nous Ta miséricorde. C’est Toi, certes, le Grand Donateur !',
    },
    ff: {
      title: 'Du’aa Tabitingol Ɓerɗe e Dow Peewal',
      translation:
        'Joomi amen, woto سعندين ɓerɗe amen caggal nde peewnuɗaa min, rokku min yurmeende ummoraade e Maa; pellet ko Aan woni Dokkoowo.',
    },
    th: {
      title: 'ดุอาอ์ขอให้หัวใจมั่นคงอยู่ในทางนำ',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดอย่าทรงให้หัวใจของพวกข้าพระองค์เอนเอียงออกจากความจริงหลังจากที่พระองค์ได้ทรงชี้แนะทางนำแก่พวกข้าพระองค์แล้ว และโปรดประทานความเมตตาจากพระองค์แก่พวกข้าพระองค์ด้วยเถิด แท้จริงพระองค์คือผู้ทรงประทานอย่างมากมาย',
    },
    tl: {
      title: 'Panalangin para sa Katatagan ng Puso sa Patnubay',
      translation:
        'Panginoon namin, huwag Mong ilihis ang aming mga puso matapos Mo kaming patnubayan, at pagkalooban Mo kami ng awa mula sa Iyo. Tunay na Ikaw ang Mapagkaloob.',
    },
    ja: {
      title: '導きの後の心の堅固さを求めるドゥアー',
      translation:
        '私たちの主よ、私たちを導かれた後に、私たちの心を迷わせないでください。そしてあなたの御許から私たちに慈悲をお授けください。本当にあなたこそは惜しみなく与えるお方です。',
    },
    zh: {
      title: '祈求获得正道后内心坚定的祈祷',
      translation:
        '我们的主啊！在你引导我们之后，求你不要使我们的心偏邪，求你从你那里赏赐我们慈恩。你确是大博施的。',
    },
  },
  'keteguhan-al-baqarah-250': {
    ar: {
      title: 'دعاء إفراغ الصبر وتثبيت الأقدام',
      translation:
        'سؤالُ اللهِ أن يَفيضَ على القلوبِ صبرًا راسخًا ويُثبِّتَ الأقدامَ على الحقِّ وينصرَ المؤمنين.',
    },
    en: {
      title: 'Dua for Firmness of Heart & Steadfast Steps',
      translation:
        'Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.',
    },
    ms: {
      title: 'Doa Kekukuhan Hati & Keteguhan Pendirian',
      translation:
        'Wahai Tuhan kami, limpahkanlah kesabaran kepada kami, teguhkanlah tapak pendirian kami, serta tolonglah kami terhadap kaum yang kafir.',
    },
    fr: {
      title: 'Invocation pour la patience, la fermeté et la victoire',
      translation:
        'Seigneur ! Déverse sur nous l’endurance, affermis nos pas et donne-nous la victoire sur ce peuple infidèle.',
    },
    ff: {
      title: 'Du’aa Munyal, Tabitingol Koyɗe e Ballal',
      translation:
        'Joomi amen, ruf e dow amen munyal, tabitin koyɗe amen, wallu min e dow yimɓe heefereeɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอความหนักแน่นแห่งจิตใจและจุดยืนที่มั่นคง',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงหลั่งความอดทนลงบนพวกข้าพระองค์ โปรดตรึงเท้าของพวกข้าพระองค์ให้มั่นคง และโปรดช่วยเหลือพวกข้าพระองค์เหนือหมู่ชนผู้ปฏิเสธศรัทธาด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Matatag na Puso at Paninindigan',
      translation:
        'Panginoon namin, ibuhos Mo sa amin ang pagtitiis, patatagin Mo ang aming mga hakbang, at tulungan Mo kami laban sa mga hindi sumasampalataya.',
    },
    ja: {
      title: '忍耐と確固たる歩みを求めるドゥアー',
      translation:
        '私たちの主よ、私たちの上に忍耐を注ぎ、私たちの足場を固め、不信仰な民に対して私たちをお助けください。',
    },
    zh: {
      title: '祈求坚韧与步伐稳固的祈祷',
      translation:
        '我们的主啊！求你赏赐我们坚忍，求你坚定我们的步伐，求你襄助我们战胜不信道的人们。',
    },
  },
  'ibrahim-38': {
    ar: {
      title: 'دعاء تفويض السرائر والضمائر إلى الله',
      translation:
        'إقرارُ العبدِ بعلمِ اللهِ التامِّ بما تُخفي الصدورُ وما تُعلِنُ، وتفويضُ الأمرِ كلِّه إليه.',
    },
    en: {
      title: 'Dua Entrusting the Secrets of the Heart to Allah',
      translation:
        'Our Lord, indeed You know what we conceal and what we declare, and nothing is hidden from Allah on the earth or in the heaven.',
    },
    ms: {
      title: 'Doa Penyerahan Isi Hati kepada Allah',
      translation:
        'Wahai Tuhan kami, sesungguhnya Engkau mengetahui apa yang kami sembunyikan dan apa yang kami zahirkan; dan tiada sesuatu pun di langit dan di bumi yang tersembunyi kepada Allah.',
    },
    fr: {
      title: 'Invocation confiant les secrets du cœur à Allah',
      translation:
        'Ô notre Seigneur, Tu sais, vraiment, ce que nous cachons et ce que nous divulguons : et rien n’échappe à Allah, ni sur la terre, ni au ciel !',
    },
    ff: {
      title: 'Du’aa Halfinde Sirluuji Ɓernde e Alla',
      translation:
        'Joomi amen, pellet Aɗa anndi ko min cuuɗata e ko min peeñninata; hay huunde suuɗotaako Alla e leydi walla e asamaan.',
    },
    th: {
      title: 'ดุอาอ์มอบความในใจทั้งหมดแด่อัลลอฮ์',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ แท้จริงพระองค์ทรงรอบรู้สิ่งที่พวกข้าพระองค์ปกปิดและสิ่งที่พวกข้าพระองค์เปิดเผย และไม่มีสิ่งใดในแผ่นดินและในฟากฟ้าที่จะซ่อนเร้นไปจากอัลลอฮ์ได้เลย',
    },
    tl: {
      title: 'Panalangin ng Paghahabilin ng Nilalaman ng Puso kay Allah',
      translation:
        'Panginoon namin, tunay na batid Mo ang aming ikinukubli at ang aming inihahayag; at walang anumang naililihim kay Allah sa lupa man o sa langit.',
    },
    ja: {
      title: '心の内をすべてアッラーに委ねるドゥアー',
      translation:
        '私たちの主よ、本当にあなたは私たちが隠すことも公にすることもご存じです。地においても天においても、アッラーに隠れ得るものは何一つありません。',
    },
    zh: {
      title: '将内心隐微托付真主的祈祷',
      translation:
        '我们的主啊！你必定知道我们所隐瞒的和我们所表露的；天地间没有任何事物能瞒过真主。',
    },
  },
  'al-kahf-10': {
    ar: {
      title: 'دعاء الفتية بطلب الرحمة والرشاد في الأمر',
      translation:
        'دعاءُ أصحابِ الكهفِ بسؤالِ اللهِ رحمةً من عنده وتوفيقًا ورَشادًا في أمرِ دينِهم ودنياهم.',
    },
    en: {
      title: 'Dua of the Youths of the Cave for Mercy & Right Guidance',
      translation:
        'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.',
    },
    ms: {
      title: 'Doa Pemuda Kahfi Memohon Rahmat & Petunjuk',
      translation:
        'Wahai Tuhan kami, kurniakanlah rahmat kepada kami dari sisi-Mu, dan berilah kemudahan serta petunjuk yang lurus dalam urusan kami.',
    },
    fr: {
      title: 'Invocation des jeunes de la Caverne pour la miséricorde et la droiture',
      translation:
        'Ô notre Seigneur, donne-nous de Ta part une miséricorde ; et assure-nous la droiture dans tout ce qui nous concerne.',
    },
    ff: {
      title: 'Du’aa Sukaabe Kahfi ngam Yurmeende e Peewal',
      translation:
        'Joomi amen, rokku min yurmeende ummoraade e Maa, feewnanaa min e geɗe amen peewal.',
    },
    th: {
      title: 'ดุอาอ์ของชาวถ้ำอัลกะฮ์ฟิเพื่อขอความเมตตาและทางนำที่เที่ยงตรง',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดประทานความเมตตาจากพระองค์แก่พวกข้าพระองค์ และโปรดจัดเตรียมทางนำที่เที่ยงตรงในกิจการของพวกข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin ng mga Kabataan ng Yungib para sa Awa at Tamang Patnubay',
      translation:
        'Panginoon namin, pagkalooban Mo kami ng awa mula sa Iyo at ihanda Mo para sa amin ang matuwid na patnubay sa aming gawain.',
    },
    ja: {
      title: '洞窟の若者たちが慈悲と正しい導きを求めたドゥアー',
      translation:
        '私たちの主よ、あなたの御許から私たちに慈悲を授け、私たちの事柄において正しい導きをお整えください。',
    },
    zh: {
      title: '山洞青年祈求慈恩与正道的祈祷',
      translation:
        '我们的主啊！求你从你那里赏赐我们慈恩，求你使我们的事业完全走上正道。',
    },
  },
  'al-hasyr-10': {
    ar: {
      title: 'دعاء المغفرة للإخوان وسلامة الصدر من الغل',
      translation:
        'الدعاءُ بالمغفرةِ للمؤمنينَ السابقينَ وسؤالُ اللهِ نقاءَ القلبِ من الحقدِ والغلِّ تجاه أهلِ الإيمان.',
    },
    en: {
      title: 'Dua for a Pure Heart Free of Resentment Toward Believers',
      translation:
        'Our Lord, forgive us and our brothers who preceded us in faith and put not in our hearts any resentment toward those who have believed.',
    },
    ms: {
      title: 'Doa Kebersihan Hati daripada Rasa Dengki',
      translation:
        'Wahai Tuhan kami, ampunkanlah dosa kami dan dosa saudara-saudara kami yang mendahului kami dalam iman, dan janganlah Engkau jadikan dalam hati kami perasaan hasad dengki terhadap orang-orang yang beriman.',
    },
    fr: {
      title: 'Invocation pour la pureté du cœur envers les croyants',
      translation:
        'Seigneur, pardonne-nous ainsi qu’à nos frères qui nous ont précédés dans la foi ; et ne mets dans nos cœurs aucune rancœur pour ceux qui ont cru.',
    },
    ff: {
      title: 'Du’aa Laaɓal Ɓernde e Haaju wonande Goongɗinɓe',
      translation:
        'Joomi amen, yaafo min e banndiraaɓe amen ardiiɓe min e goongɗinal, woto waɗ e ɓerɗe amen haaju wonande goongɗinɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอให้หัวใจบริสุทธิ์ไร้ความอิจฉาริษยาต่อผู้ศรัทธา',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดอภัยแก่พวกข้าพระองค์และพี่น้องของพวกข้าพระองค์ที่ได้ศรัทธาก่อนหน้าพวกข้าพระองค์ และโปรดอย่าทรงให้ในหัวใจของพวกข้าพระองค์มีความเคียดแค้นริษยาต่อบรรดาผู้ศรัทธาเลย',
    },
    tl: {
      title: 'Panalangin para sa Dalisay na Puso na Walang Hinanakit',
      translation:
        'Panginoon namin, patawarin Mo kami at ang aming mga kapatid na nauna sa amin sa pananampalataya, at huwag Mong ilagay sa aming mga puso ang anumang hinanakit laban sa mga sumampalataya.',
    },
    ja: {
      title: '信者への恨みのない清らかな心を求めるドゥアー',
      translation:
        '私たちの主よ、私たちと、信仰において私たちに先立った同胞たちをお赦しください。そして信仰した人々に対する恨みを私たちの心の中に置かないでください。',
    },
    zh: {
      title: '祈求内心纯净无怨恨的祈祷',
      translation:
        '我们的主啊！求你饶恕我们，并饶恕在我们之前信道的教胞们，求你不要让我们心怀对信士们的怨恨。',
    },
  },
  'al-furqan-74': {
    ar: {
      title: 'دعاء قرة العين بالأزواج والذرية والإمامة في التقوى',
      translation:
        'سؤالُ اللهِ صلاحَ الأزواجِ والذريَّةِ ليكونوا قُرَّةَ عينٍ في الطاعةِ، وأن يجعلَنا قُدوةً للمتقين.',
    },
    en: {
      title: 'Dua for Spouses & Offspring Who Are the Comfort of Our Eyes',
      translation:
        'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.',
    },
    ms: {
      title: 'Doa Pasangan & Zuriat Penyejuk Mata',
      translation:
        'Wahai Tuhan kami, كurniakanlah kepada kami daripada isteri-isteri dan zuriat keturunan kami perkara-perkara yang menyukakan hati melihatnya, dan jadikanlah kami imam ikutan bagi orang-orang yang bertakwa.',
    },
    fr: {
      title: 'Invocation pour des époux et une descendance réjouissant les yeux',
      translation:
        'Seigneur, donne-nous, en nos épouses et nos descendants, la joie des yeux, et fais de nous un guide pour les pieux.',
    },
    ff: {
      title: 'Du’aa Jom-Suuduuji e Ɓesngu Weltaare Gite',
      translation:
        'Joomi amen, rokku min e rewɓe amen e ɓesngu amen weltaare gite, waɗaa min ardiiɓe hulooɓe Alla.',
    },
    th: {
      title: 'ดุอาอ์ขอคู่ครองและลูกหลานที่เป็นความรื่นรมย์แห่งสายตา',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดประทานคู่ครองและลูกหลานที่เป็นความรื่นรมย์แห่งสายตาแก่พวกข้าพระองค์ และโปรดทรงให้พวกข้าพระองค์เป็นแบบอย่างแก่บรรดาผู้ยำเกรงด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Asawa at Supling na Kasiyahan ng Puso',
      translation:
        'Panginoon namin, ipagkaloob Mo sa amin mula sa aming mga asawa at mga anak ang kasiyahan ng aming mga mata, at gawin Mo kaming huwaran para sa mga matutuwid.',
    },
    ja: {
      title: '心の慰めとなる配偶者と子孫を求めるドゥアー',
      translation:
        '私たちの主よ、私たちの配偶者と子孫から目の喜びとなる者を授け、私たちを敬虔な人々の模範となさってください。',
    },
    zh: {
      title: '祈求配偶与后代成为眼目安慰的祈祷',
      translation:
        '我们的主啊！求你赏赐我们那使我们眼目欣慰的配偶和后代，求你使我们成为敬畏者的典范。',
    },
  },
  'ibrahim-40-41': {
    ar: {
      title: 'دعاء إقامة الصلاة للنفس والذرية ومغفرة الوالدين',
      translation:
        'دعاءُ إبراهيمَ عليه السلامُ بالثباتِ على إقامةِ الصلاةِ له ولذريَّتِه، وبالمغفرةِ له ولوالديه وللمؤمنين.',
    },
    en: {
      title: 'Dua for Steadfast Prayer & Forgiveness of Parents',
      translation:
        'My Lord, make me an establisher of prayer, and from my descendants. Our Lord, and accept my supplication. Our Lord, forgive me and my parents and the believers the Day the account is established.',
    },
    ms: {
      title: 'Doa Istiqamah Solat & Keampunan Ibu Bapa',
      translation:
        'Wahai Tuhanku, jadikanlah daku orang yang mendirikan solat dan demikianlah juga zuriat keturunanku; perkenankanlah doaku. Wahai Tuhan kami, ampunkanlah daku, kedua ibu bapaku, dan orang-orang yang beriman pada hari perhitungan.',
    },
    fr: {
      title: 'Invocation pour l’accomplissement de la prière et le pardon des parents',
      translation:
        'Ô mon Seigneur ! Fais que j’accomplisse assidûment la prière ainsi qu’une partie de ma descendance ; exauce ma prière. Ô notre Seigneur ! Pardonne-moi, ainsi qu’à mes père et mère et aux croyants, le jour de la reddition des comptes.',
    },
    ff: {
      title: 'Du’aa Darnugol Juulde e Yaafuya Jibnaaɓe',
      translation:
        'Joomi am, waɗam darnoowo juulde e nder ɓesngu am, jaɓ du’aa am. Joomi amen, yaafo kam e jibnaaɓe am e goongɗinɓe ñalnde hiisa.',
    },
    th: {
      title: 'ดุอาอ์ขอให้ดำรงการละหมาดและขออภัยโทษแก่บิดามารดา',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงให้ข้าพระองค์และลูกหลานของข้าพระองค์เป็นผู้ดำรงการละหมาด โปรดทรงตอบรับคำวิงวอนของข้าพระองค์ ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงอภัยแก่ข้าพระองค์ บิดามารดาของข้าพระองค์ และบรรดาผู้ศรัทธาในวันแห่งการชำระบัญชีด้วยเถิด',
    },
    tl: {
      title: 'Panalangin sa Pagpapanatili ng Salah at Kapatawaran sa mga Magulang',
      translation:
        'Panginoon ko, gawin Mo akong tagapagtaguyod ng pagdarasal at gayundin mula sa aking lahi; tanggapin Mo ang aking panalangin. Panginoon namin, patawarin Mo ako, ang aking mga magulang, at ang mga mananampalataya sa Araw ng Paghuhukom.',
    },
    ja: {
      title: '礼拝の確立と両親への赦しを求めるドゥアー',
      translation:
        '私の主よ、私と私の子孫を礼拝を確立する者となさってください。私の祈りをお聞き届けください。私たちの主よ、清算が立つ日に、私と私の両親、そして信者たちをお赦しください。',
    },
    zh: {
      title: '祈求谨守拜功与饶恕双亲的祈祷',
      translation:
        '我的主啊！求你使我和我的后裔谨守拜功；我们的主啊！求你接受我的祈祷。我们的主啊！在清算实现之日，求你饶恕我、我的父母和众信士。',
    },
  },
  'ali-imran-38': {
    ar: {
      title: 'دعاء زكريا عليه السلام بطلب الذرية الطيبة',
      translation:
        'تضرُّعُ زكريَّا عليه السلامُ إلى اللهِ أن يَهبَ له من لدُنه ذريَّةً طيِّبةً مباركةً، فهو سبحانه سميعُ الدعاء.',
    },
    en: {
      title: 'Dua for Good & Righteous Offspring',
      translation:
        'My Lord, grant me from Yourself a good offspring. Indeed, You are the Hearer of supplication.',
    },
    ms: {
      title: 'Doa Memohon Zuriat yang Baik',
      translation:
        'Wahai Tuhanku, kurniakanlah kepadaku dari sisi-Mu zuriat keturunan yang baik; sesungguhnya Engkau sentiasa Mendengar doa.',
    },
    fr: {
      title: 'Invocation pour une descendance pure et vertueuse',
      translation:
        'Ô mon Seigneur, donne-moi, de Ta part, une excellente descendance. Car Tu es Celui qui entend bien la prière.',
    },
    ff: {
      title: 'Du’aa Naamnaade Ɓesngu Moƴƴu',
      translation:
        'Joomi am, rokkam ummoraade e Maa ɓesngu laaɓngu. Pellet ko Aan woni Nanoowo du’aa.',
    },
    th: {
      title: 'ดุอาอ์ขอบุตรหลานที่ดีงาม',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงประทานทายาทที่ดีงามจากพระองค์แก่ข้าพระองค์ด้วยเถิด แท้จริงพระองค์คือผู้ทรงได้ยินคำวิงวอน',
    },
    tl: {
      title: 'Panalangin para sa Mabuting Supling',
      translation:
        'Panginoon ko, pagkalooban Mo ako mula sa Iyo ng mabuting supling. Tunay na Ikaw ang Nakaririnig ng panalangin.',
    },
    ja: {
      title: '善き子孫を授かるためのドゥアー',
      translation:
        '私の主よ、あなたの御許から私に善き子孫をお授けください。本当にあなたは祈りを聞き届けられるお方です。',
    },
    zh: {
      title: '祈求赐予纯洁良善后代的祈祷',
      translation:
        '我的主啊！求你从你那里赏赐我优良的后代，你确是听取祈祷的。',
    },
  },
  'al-ahqaf-15': {
    ar: {
      title: 'دعاء شكر النعمة وبر الوالدين وصلاح الذرية',
      translation:
        'سؤالُ اللهِ التوفيقَ لشكرِ نعمتِه على العبدِ وعلى والديه، والعملَ الصالحَ المرضيَّ، وإصلاحَ الذريَّة.',
    },
    en: {
      title: 'Dua for Gratitude, Honoring Parents & Righteous Offspring',
      translation:
        'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to work righteousness of which You will approve and make righteous for me my offspring.',
    },
    ms: {
      title: 'Doa Syukur, Berbakti kepada Ibu Bapa & Kebaikan Zuriat',
      translation:
        'Wahai Tuhanku, ilhamkanlah daku supaya tetap bersyukur akan nikmat-Mu yang Engkau kurniakan kepadaku dan kepada ibu bapaku, dan supaya aku tetap mengerjakan amal soleh yang Engkau redai; dan jadikanlah kebaikan dalam zuriat keturunanku.',
    },
    fr: {
      title: 'Invocation de gratitude, de piété filiale et de bonté pour la descendance',
      translation:
        'Seigneur, inspire-moi pour que je rende grâce au bienfait dont Tu m’as comblé ainsi que mes père et mère, et pour que je fasse une bonne œuvre que Tu agrées. Et fais que ma postérité soit de moralité saine.',
    },
    ff: {
      title: 'Du’aa Yettoore, Moƴƴude e Jibnaaɓe e Moƴƴere Ɓesngu',
      translation:
        'Joomi am, wallam mi yetta neema Maa mo neeminɗaa kam e jibnaaɓe am, mi huuwa golle moƴƴe ɗe njaɓataa, feewnanaa kam ɓesngu am.',
    },
    th: {
      title: 'ดุอาอ์ขอให้กตัญญูต่อความโปรดปราน บิดามารดา และให้ลูกหลานเป็นคนดี',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดดลใจข้าพระองค์ให้ขอบคุณต่อความโปรดปรานของพระองค์ที่ทรงประทานแก่ข้าพระองค์และบิดามารดาของข้าพระองค์ และให้ข้าพระองค์กระทำความดีที่พระองค์ทรงพอพระทัย และโปรดทรงให้ลูกหลานของข้าพระองค์เป็นคนดีด้วยเถิด',
    },
    tl: {
      title: 'Panalangin ng Pasasalamat, Paggalang sa Magulang at Kabutihan ng Supling',
      translation:
        'Panginoon ko, patnubayan Mo ako upang maipagpasalamat ang Iyong biyaya sa akin at sa aking mga magulang, at makagawa ng kabutihang kalugud-lugod sa Iyo, at пабutihin Mo para sa akin ang aking mga supling.',
    },
    ja: {
      title: '恩恵への感謝と親孝行、子孫の健全さを求めるドゥアー',
      translation:
        '私の主よ、私と両親に授けられたあなたの恩恵に感謝し、あなたが嘉される善行に励むことができるよう私をお導きください。そして私の子孫を善き者となさってください。',
    },
    zh: {
      title: '祈求感恩主恩、孝敬父母与后代贤良的祈祷',
      translation:
        '我的主啊！求你启示我感谢你赐予我和我父母的恩典，并行你所喜悦的善功，求你为我改善我的后代。',
    },
  },
  'as-saffat-100': {
    ar: {
      title: 'دعاء إبراهيم عليه السلام بطلب الولد الصالح',
      translation:
        'دعاءُ الخليلِ إبراهيمَ عليه السلامُ أن يَهبَ اللهُ له ولدًا صالحًا معينًا على طاعةِ الله.',
    },
    en: {
      title: 'Dua for a Righteous Child',
      translation:
        'My Lord, grant me a child from among the righteous.',
    },
    ms: {
      title: 'Doa Memohon Anak yang Soleh',
      translation:
        'Wahai Tuhanku, kurniakanlah kepadaku anak daripada golongan orang-orang yang soleh.',
    },
    fr: {
      title: 'Invocation pour un enfant pieux',
      translation:
        'Seigneur, fais-moi don d’une progéniture d’entre les vertueux.',
    },
    ff: {
      title: 'Du’aa Naamnaade Ɓiɗɗo Moƴƴo',
      translation:
        'Joomi am, rokkam ɓiɗɗo jeyaaɗo e yimɓe feewɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอบุตรที่อยู่ในหมู่คนดี',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงประทานบุตรที่อยู่ในหมู่คนดีแก่ข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Matuwid na Anak',
      translation:
        'Panginoon ko, pagkalooban Mo ako ng isang anak na kabilang sa mga matutuwid.',
    },
    ja: {
      title: '正しい子を授かるためのドゥアー',
      translation:
        '私の主よ、正しい人々のうちに入る子を私にお授けください。',
    },
    zh: {
      title: '祈求赐予贤良子女的祈祷',
      translation:
        '我的主啊！求你赏赐我一个属于善人之列的孩子。',
    },
  },
  'al-baqarah-128': {
    ar: {
      title: 'دعاء التسليم لله والذرية المسلمة وقبول التوبة',
      translation:
        'دعاءُ إبراهيمَ وإسماعيلَ عليهما السلامُ بالثباتِ على الإسلامِ لهما ولذريَّتِهما، وتعليمِ المناسكِ، وقبولِ التوبة.',
    },
    en: {
      title: 'Dua for a Family Submissive to Allah',
      translation:
        'Our Lord, make us Muslims in submission to You and from our descendants a Muslim nation in submission to You. Show us our rites and accept our repentance.',
    },
    ms: {
      title: 'Doa Keluarga yang Tunduk & Patuh kepada Allah',
      translation:
        'Wahai Tuhan kami, jadikanlah kami berdua orang yang berserah diri kepada-Mu, dan jadikanlah daripada keturunan kami umat yang berserah diri kepada-Mu; tunjukkanlah kepada kami syariat ibadah kami dan terimalah taubat kami.',
    },
    fr: {
      title: 'Invocation pour une famille soumise à Allah',
      translation:
        'Notre Seigneur, fais de nous Tes soumis, et de notre descendance une communauté soumise à Toi. Et montre-nous nos rites et accepte de nous le repentir.',
    },
    ff: {
      title: 'Du’aa Ɓesngu Jebbiliiɗo Alla',
      translation:
        'Joomi amen, waɗ min jebbiliiɓe e Maa, e nder ɓesngu amen ummatoore jebbiliinde e Maa, hollu min laabi ibadaaji amen, jaɓ tuubugol amen.',
    },
    th: {
      title: 'ดุอาอ์ขอให้ครอบครัวและลูกหลานนอบน้อมจำนนต่ออัลลอฮ์',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงให้เราทั้งสองเป็นผู้สวามิภักดิ์ต่อพระองค์ และโปรดทรงให้ลูกหลานของพวกข้าพระองค์เป็นประชาชาติที่สวามิภักดิ์ต่อพระองค์ โปรดทรงชี้แนะระเบียบพิธีการเคารพภักดีแก่พวกข้าพระองค์ และโปรดทรงรับการกลับตัวของพวกข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Pamilyang Sumusunod kay Allah',
      translation:
        'Panginoon namin, gawin Mo kaming dalawa na nagpapasakop sa Iyo, at mula sa aming lahi ay isang pamayanang nagpapasakop sa Iyo; ipakita Mo sa amin ang aming mga paraan ng pagsamba at tanggapin Mo ang aming pagsisisi.',
    },
    ja: {
      title: 'アッラーに服従する家族と子孫を求めるドゥアー',
      translation:
        '私たちの主よ、私たち二人をあなたに服従する者とし、私たちの子孫からもあなたに服従する共同体をお作りください。私たちに礼拝の儀礼を示し、私たちの悔悟をお受け入れください。',
    },
    zh: {
      title: '祈求全家及后裔顺从真主的祈祷',
      translation:
        '我们的主啊！求你使我们俩成为顺从你的人，求你使我们的后裔成为顺从你的民族；求你昭示我们朝觐的仪式，求你准许我们的悔罪。',
    },
  },
  'kesabaran-al-baqarah-250': {
    ar: {
      title: 'دعاء إفراغ الصبر والنصر عند الشدائد',
      translation:
        'التضرُّعُ إلى اللهِ عند ملاقاةِ الشدائدِ بأن يُفرِغَ الصبرَ على القلوبِ ويُثبِّتَ الأقدامَ ويَنصرَ عبادَه.',
    },
    en: {
      title: 'Dua for Abundant Patience & Help',
      translation:
        'Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.',
    },
    ms: {
      title: 'Doa Limpahan Kesabaran & Pertolongan',
      translation:
        'Wahai Tuhan kami, limpahkanlah kesabaran kepada kami, teguhkanlah tapak pendirian kami, dan tolonglah kami terhadap kaum yang kafir.',
    },
    fr: {
      title: 'Invocation pour une patience abondante et le secours',
      translation:
        'Seigneur ! Déverse sur nous l’endurance, affermis nos pas et donne-nous la victoire sur ce peuple infidèle.',
    },
    ff: {
      title: 'Du’aa Munyal Keewngal e Ballal',
      translation:
        'Joomi amen, ruf e dow amen munyal, tabitin koyɗe amen, wallu min e dow yimɓe heefereeɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอความอดทนอันเปี่ยมล้นและความช่วยเหลือ',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงหลั่งความอดทนลงบนพวกข้าพระองค์ โปรดตรึงเท้าของพวกข้าพระองค์ให้มั่นคง และโปรดช่วยเหลือพวกข้าพระองค์เหนือหมู่ชนผู้ปฏิเสธศรัทธาด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Masaganang Pagtitiis at Tulong',
      translation:
        'Panginoon namin, ibuhos Mo sa amin ang pagtitiis, patatagin Mo ang aming mga hakbang, at tulungan Mo kami laban sa mga hindi sumasampalataya.',
    },
    ja: {
      title: '豊かな忍耐と助けを求めるドゥアー',
      translation:
        '私たちの主よ、私たちの上に忍耐を注ぎ、私たちの足場を固め、不信仰な民に対して私たちをお助けください。',
    },
    zh: {
      title: '祈求赐予坚忍与援助的祈祷',
      translation:
        '我们的主啊！求你赏赐我们坚忍，求你坚定我们的步伐，求你襄助我们战胜不信道的人们。',
    },
  },
  'al-araf-126': {
    ar: {
      title: 'دعاء الصبر والوفاة على الإسلام',
      translation:
        'سؤالُ اللهِ الصبرَ على البلاءِ والثباتَ على الدينِ حتى نلقاهُ مسلمين.',
    },
    en: {
      title: 'Dua for Patience & Passing Away as Muslims',
      translation:
        'Our Lord, pour upon us patience and let us die as Muslims in submission to You.',
    },
    ms: {
      title: 'Doa Kesabaran & Wafat dalam Keadaan Muslim',
      translation:
        'Wahai Tuhan kami, limpahkanlah kesabaran kepada kami, dan matikanlah kami dalam keadaan Islam (berserah diri kepada-Mu).',
    },
    fr: {
      title: 'Invocation pour la patience et une mort en pleine soumission à Allah',
      translation:
        'Ô notre Seigneur, déverse sur nous l’endurance et fais que nous mourions entièrement soumis.',
    },
    ff: {
      title: 'Du’aa Munyal e Maayde e Lislaamu',
      translation:
        'Joomi amen, ruf e dow amen munyal, maaynu min tawa ko min juulɓe jebbiliiɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอความอดทนและให้สิ้นใจในฐานะมุสลิม',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงหลั่งความอดทนลงบนพวกข้าพระองค์ และโปรดทรงให้พวกข้าพระองค์สิ้นใจในฐานะผู้สวามิภักดิ์ (มุสลิม) ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Pagtitiis at Pagpanaw bilang Muslim',
      translation:
        'Panginoon namin, ibuhos Mo sa amin ang pagtitiis at bawiin Mo ang aming buhay na nagpapasakop sa Iyo bilang Muslim.',
    },
    ja: {
      title: '忍耐とムスリムとしての最期を求めるドゥアー',
      translation:
        '私たちの主よ、私たちの上に忍耐を注ぎ、あなたに服従する者(ムスリム)として私たちをお召しください。',
    },
    zh: {
      title: '祈求坚忍并以穆斯林身份归真的祈祷',
      translation:
        '我们的主啊！求你赏赐我们坚忍，求你使我们作为顺从者（穆斯林）而归真。',
    },
  },
  'yunus-85-86': {
    ar: {
      title: 'دعاء التوكل والنجاة من فتنة القوم الظالمين',
      translation:
        'اعتمادُ المؤمنينَ على اللهِ وحدَه وسؤالُهم النجاةَ برحمتِه من تسلُّطِ الظالمينَ وفتنتِهم.',
    },
    en: {
      title: 'Dua of Reliance on Allah & Deliverance from Oppressors',
      translation:
        'Upon Allah we have relied. Our Lord, make us not objects of trial for the wrongdoing people, and save us by Your mercy from the disbelieving people.',
    },
    ms: {
      title: 'Doa Tawakal & Diselamatkan daripada Kaum Zalim',
      translation:
        'Kepada Allah jualah kami bertawakal. Wahai Tuhan kami, janganlah Engkau jadikan kami sasaran fitnah bagi kaum yang zalim, dan selamatkanlah kami dengan rahmat-Mu daripada kaum yang kafir.',
    },
    fr: {
      title: 'Invocation de confiance en Allah et de délivrance des injustes',
      translation:
        'En Allah nous plaçons notre confiance. Ô notre Seigneur, ne fais pas de nous une cible pour les persécutions des injustes. Et sauve-nous, par Ta miséricorde, des gens mécréants.',
    },
    ff: {
      title: 'Du’aa Wakilaade Alla e Daɗndugol e Toonyooɓe',
      translation:
        'E Alla min mbaɗi wakkilaare amen. Joomi amen, woto waɗ min fitina wonande yimɓe toonyooɓe, daɗndu min e yurmeende Maa e yimɓe heefereeɓe.',
    },
    th: {
      title: 'ดุอาอ์มอบหมายต่ออัลลอฮ์และขอให้พ้นจากการกดขี่ของผู้อธรรม',
      translation:
        'แด่อัลลอฮ์เท่านั้นที่พวกข้าพระองค์มอบหมาย ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดอย่าทรงให้พวกข้าพระองค์ตกเป็นเหยื่อแห่งการข่มเหงของหมู่ชนผู้อธรรม และโปรดทรงช่วยพวกข้าพระองค์ให้รอดพ้นจากหมู่ชนผู้ปฏิเสธศรัทธาด้วยความเมตตาของพระองค์เถิด',
    },
    tl: {
      title: 'Panalangin ng Pagtitiwala kay Allah at Kaligtasan mula sa Mapang-api',
      translation:
        'Kay Allah kami nagtitiwala. Panginoon namin, huwag Mo kaming gawing tudlaan ng pag-uusig para sa mga taong mapang-api, at iligtas Mo kami sa pamamagitan ng Iyong awa mula sa mga hindi sumasampalataya.',
    },
    ja: {
      title: 'アッラーへの信頼と不義な民からの救いを求めるドゥアー',
      translation:
        '私たちはアッラーに信頼を置きます。私たちの主よ、私たちを不義な民の迫害の的としないでください。そしてあなたの御慈悲によって、不信仰な民から私たちをお救いください。',
    },
    zh: {
      title: '托靠真主并祈求脱离不义者迫害的祈祷',
      translation:
        '我们只托靠真主。我们的主啊！求你不要使我们成为不义者的迫害对象，求你借你的慈恩拯救我们脱离不信道的人们。',
    },
  },
  'al-muminun-26': {
    ar: {
      title: 'دعاء طلب النصرة عند التكذيب والأذى',
      translation:
        'استنصارُ العبدِ بربِّه حين يُكذَّبُ في الحقِّ، ثقةً بنصرِ اللهِ وتأييدِه.',
    },
    en: {
      title: 'Dua Seeking Allah’s Help When Denied',
      translation:
        'My Lord, support me because they have denied me.',
    },
    ms: {
      title: 'Doa Memohon Pertolongan ketika Didustakan',
      translation:
        'Wahai Tuhanku, tolonglah daku kerana mereka mendustakan daku.',
    },
    fr: {
      title: 'Invocation demandant le secours face au démenti',
      translation:
        'Seigneur ! Apporte-moi secours parce qu’ils me traitent de menteur.',
    },
    ff: {
      title: 'Du’aa Naamnaade Ballal Nde Fenaa',
      translation:
        'Joomi am, wallam sabu ko ɓe pennooɓe kam.',
    },
    th: {
      title: 'ดุอาอ์ขอความช่วยเหลือเมื่อถูกปฏิเสธ',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงช่วยเหลือข้าพระองค์เนื่องจากพวกเขาได้กล่าวหาว่าข้าพระองค์มุสา',
    },
    tl: {
      title: 'Panalangin ng Paghingi ng Tulong Kapag Pinasinungalingan',
      translation:
        'Panginoon ko, tulungan Mo ako sapagkat ako ay kanilang pinasinungalingan.',
    },
    ja: {
      title: '嘘つき呼ばわりされた時に助けを求めるドゥアー',
      translation:
        '私の主よ、彼らが私を嘘つき呼ばわりしたゆえに、私をお助けください。',
    },
    zh: {
      title: '遭否认时祈求真主援助的祈祷',
      translation:
        '我的主啊！求你援助我，因为他们否认我。',
    },
  },
  'al-muminun-97-98': {
    ar: {
      title: 'دعاء الاستعاذة من همزات الشياطين وحضورهم',
      translation:
        'الاعتصامُ باللهِ من وساوسِ الشياطينِ ونزغاتِهم ومن حضورِهم في شؤونِ العبدِ كلِّها.',
    },
    en: {
      title: 'Dua for Refuge from the Whisperings & Presence of Devils',
      translation:
        'My Lord, I seek refuge in You from the incitements of the devils, and I seek refuge in You, my Lord, lest they be present with me.',
    },
    ms: {
      title: 'Doa Perlindungan daripada Bisikan & Kehadiran Syaitan',
      translation:
        'Wahai Tuhanku, aku berlindung kepada-Mu daripada hasutan-hasutan syaitan, dan aku berlindung kepada-Mu wahai Tuhanku supaya syaitan-syaitan itu tidak menghampiriku.',
    },
    fr: {
      title: 'Invocation de protection contre les suggestions des démons',
      translation:
        'Seigneur, je cherche Ta protection contre les incitations des Diables, et je cherche Ta protection, Seigneur, contre leur présence auprès de moi.',
    },
    ff: {
      title: 'Du’aa Mooloraade e Waswasaaji Seyɗaaneeji',
      translation:
        'Joomi am, miɗo mooloroo Ma e waswasaaji seyɗaaneeji, miɗo mooloroo Ma Joomi am woto ɓe ɓadaade kam.',
    },
    th: {
      title: 'ดุอาอ์ขอความคุ้มครองจากการกระซิบกระซาบและการปรากฏตัวของชัยฏอน',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ ข้าพระองค์ขอความคุ้มครองต่อพระองค์ให้พ้นจากการยุยงของบรรดาชัยฏอน และข้าพระองค์ขอความคุ้มครองต่อพระองค์ให้พ้นจากการที่พวกมันจะมาอยู่ใกล้ข้าพระองค์',
    },
    tl: {
      title: 'Panalangin ng Proteksyon Laban sa Bulong at Paglapit ng Diyablo',
      translation:
        'Panginoon ko, ako ay nagpapakupkop sa Iyo laban sa mga bulong ng mga diyablo, at nagpapakupkop din ako sa Iyo, Panginoon ko, upang hindi sila makalapit sa akin.',
    },
    ja: {
      title: '悪魔の囁きと接近からの庇護を求めるドゥアー',
      translation:
        '私の主よ、悪魔たちの誘惑からあなたに庇護を求めます。そして私の主よ、彼らが私のそばに近づくことからあなたに庇護を求めます。',
    },
    zh: {
      title: '祈求免遭恶魔教唆与接近的祈祷',
      translation:
        '我的主啊！我求你保佑我免受恶魔的蛊惑；我的主啊！我求你保佑我免遭他们亲近我。',
    },
  },
  'al-anbiya-83': {
    ar: {
      title: 'دعاء أيوب عليه السلام لكشف الضر وطلب الرحمة',
      translation:
        'مناجاةُ أيُّوبَ عليه السلامُ لربِّه بأدبٍ وتفويضٍ لكشفِ البلاءِ والمرضِ، فإنَّه أرحمُ الراحمين.',
    },
    en: {
      title: 'Dua of Prophet Ayyub for Healing & Mercy',
      translation:
        'Indeed, adversity has touched me, and You are the Most Merciful of the merciful.',
    },
    ms: {
      title: 'Doa Nabi Ayyub Memohon Kesembuhan & Rahmat',
      translation:
        'Wahai Tuhanku, sesungguhnya aku telah ditimpa penyakit dan kesusahan, sedang Engkaulah Tuhan Yang Maha Mengasihani daripada segala yang mengasihani.',
    },
    fr: {
      title: 'Invocation du Prophète Ayyûb pour la guérison et la miséricorde',
      translation:
        'Le mal m’a touché. Mais Toi, Tu es le plus Miséricordieux des miséricordieux !',
    },
    ff: {
      title: 'Du’aa Annabi Ayyuuba ngam Cellal e Yurmeende',
      translation:
        'Joomi am, pellet musiiba e ñawu memii kam, tawi ko Aan woni ɓurɗo yurmaade e yurmooɓe.',
    },
    th: {
      title: 'ดุอาอ์ของนบีอัยยูบเพื่อขอการเยียวยาและความเมตตา',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ แท้จริงความทุกข์ยากและโรคภัยได้ประสบแก่ข้าพระองค์แล้ว และพระองค์คือผู้ทรงเมตตายิ่งในหมู่ผู้เมตตาทั้งหลาย',
    },
    tl: {
      title: 'Panalangin ni Propeta Ayyub para sa Kagalingan at Awa',
      translation:
        'Panginoon ko, tunay na ako ay dinapuan ng karamdaman, at Ikaw ang Pinakamaawain sa lahat ng maawain.',
    },
    ja: {
      title: '預言者アイユーブの癒しと慈悲を求めるドゥアー',
      translation:
        '本当に災難が私に降りかかりました。そしてあなたは慈悲深い者のうちで最も慈悲深いお方です。',
    },
    zh: {
      title: '先知艾优卜祈求康复与仁慈的祈祷',
      translation:
        '我的主啊！病害确已侵袭了我，而你是最仁慈的主。',
    },
  },
  'al-anbiya-87': {
    ar: {
      title: 'دعاء ذي النون يونس عليه السلام لتفريج الكرب',
      translation:
        'دعوةُ ذي النونِ الجامعةُ للتوحيدِ والتسبيحِ والاعترافِ بالتقصير، ما دعا بها مكروبٌ إلَّا فرَّجَ اللهُ كربَه.',
    },
    en: {
      title: 'Dua of Prophet Yunus in Times of Distress',
      translation:
        'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    },
    ms: {
      title: 'Doa Nabi Yunus ketika Kesempitan & Kesulitan',
      translation:
        'Tiada Tuhan melainkan Engkau, Mahasuci Engkau; sesungguhnya aku adalah daripada golongan orang-orang yang zalim.',
    },
    fr: {
      title: 'Invocation du Prophète Yûnus dans la détresse',
      translation:
        'Pas de divinité à part Toi ! Pureté à Toi ! J’ai été vraiment du nombre des injustes.',
    },
    ff: {
      title: 'Du’aa Annabi Yuunus e Sahaa Ɓillare',
      translation:
        'Alaa laamɗo goonga so wonaa Aan, Subhaanaka; pellet mi jeyaama e toonyooɓe ko’e mum’en.',
    },
    th: {
      title: 'ดุอาอ์ของนบียูนุสในยามคับขันและทุกข์ยาก',
      translation:
        'ไม่มีพระเจ้าอื่นใดนอกจากพระองค์ มหาบริสุทธิ์แด่พระองค์ แท้จริงข้าพระองค์อยู่ในหมู่ผู้อธรรมต่อตนเอง',
    },
    tl: {
      title: 'Panalangin ni Propeta Yunus sa Panahon ng Kagipitan',
      translation:
        'Walang diyos maliban sa Iyo; Luwalhati sa Iyo! Tunay na ako ay napabilang sa mga nagkasala.',
    },
    ja: {
      title: '苦難の時の預言者ユーヌスのドゥアー',
      translation:
        'あなたの他に神はありません。あなたに栄光あれ。本当に私は不義を働く者のうちにありました。',
    },
    zh: {
      title: '先知优努斯在困境中祈求解困的祈祷',
      translation:
        '除你之外绝无应受崇拜的，赞你超绝！我确是属于自欺者的。',
    },
  },
  'al-qamar-10': {
    ar: {
      title: 'دعاء الاستنصار بالله عند اشتداد الكرب',
      translation:
        'دعاءُ نوحٍ عليه السلامُ بكلماتٍ قليلةٍ عظيمةِ الأثرِ حين اشتدَّ الأذى، ففتحَ اللهُ له أبوابَ النصر.',
    },
    en: {
      title: 'Dua Calling for Allah’s Help When Overwhelmed',
      translation:
        'Indeed, I am overpowered, so help me.',
    },
    ms: {
      title: 'Doa Memohon Pertolongan ketika Terdesak',
      translation:
        'Sesungguhnya aku ini dikalahkan, oleh itu berikanlah pertolongan kepadaku.',
    },
    fr: {
      title: 'Invocation demandant le secours dans l’épreuve extrême',
      translation:
        'Moi, je suis vaincu. Fais triompher Ta cause.',
    },
    ff: {
      title: 'Du’aa Naamnaade Ballal Nde Foolaa',
      translation:
        'Pellet mi foolaama, wallu kam.',
    },
    th: {
      title: 'ดุอาอ์ขอความช่วยเหลือเมื่อตกอยู่ในภาวะคับขัน',
      translation:
        'แท้จริงข้าพระองค์เป็นผู้พ่ายแพ้ ดังนั้นโปรดทรงช่วยเหลือข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin ng Paghingi ng Tulong sa Matinding Pagsubok',
      translation:
        'Tunay na ako ay nadaig, kaya tulungan Mo ako.',
    },
    ja: {
      title: '窮地においてアッラーの助けを求めるドゥアー',
      translation:
        '本当に私は打ち負かされています。どうかお助けください。',
    },
    zh: {
      title: '身处绝境时祈求真主救助的祈祷',
      translation:
        '我确是被压制的，故求你援助我。',
    },
  },
  'an-naml-19': {
    ar: {
      title: 'دعاء سليمان عليه السلام لإلهام الشكر والعمل الصالح',
      translation:
        'سؤالُ اللهِ التوفيقَ لشكرِ النعمِ على النفسِ والوالدينِ، والعملَ الصالحَ المرضيَّ، والدخولَ في رحمتِه مع الصالحين.',
    },
    en: {
      title: 'Dua of Prophet Sulaiman for a Grateful Heart',
      translation:
        'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You will approve. And admit me by Your mercy into the ranks of Your righteous servants.',
    },
    ms: {
      title: 'Doa Nabi Sulaiman Memohon Hati yang Bersyukur',
      translation:
        'Wahai Tuhanku, ilhamkanlah daku supaya tetap bersyukur akan nikmat-Mu yang Engkau kurniakan kepadaku dan kepada ibu bapaku, dan supaya aku tetap mengerjakan amal soleh yang Engkau redai, serta masukkanlah daku dengan rahmat-Mu dalam golongan hamba-hamba-Mu yang soleh.',
    },
    fr: {
      title: 'Invocation du Prophète Sulaymân pour un cœur reconnaissant',
      translation:
        'Permets-moi, Seigneur, de rendre grâce pour le bienfait dont Tu m’as comblé ainsi que mes père et mère, et que je fasse une bonne œuvre que Tu agrées, et fais-moi entrer, par Ta miséricorde, parmi Tes serviteurs vertueux.',
    },
    ff: {
      title: 'Du’aa Annabi Suleymaana ngam Ɓernde Yettoore',
      translation:
        'Joomi am, wallam mi yetta neema Maa mo neeminɗaa kam e jibnaaɓe am, mi huuwa golle moƴƴe ɗe njaɓataa, naatnaa kam e yurmeende Maa e nder maccuɓe Maa feewɓe.',
    },
    th: {
      title: 'ดุอาอ์ของนบีสุลัยมานเพื่อขอหัวใจที่กตัญญูรู้คุณ',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงดลใจข้าพระองค์ให้ขอบคุณต่อความโปรดปรานของพระองค์ที่ทรงประทานแก่ข้าพระองค์และบิดามารดาของข้าพระองค์ และให้ข้าพระองค์กระทำความดีที่พระองค์ทรงพอพระทัย และโปรดทรงให้ข้าพระองค์เข้าไปอยู่ในหมู่ปวงบ่าวผู้ทรงธรรมของพระองค์ด้วยความเมตตาของพระองค์เถิด',
    },
    tl: {
      title: 'Panalangin ni Propeta Sulaiman para sa Pusong Mapagpasalamat',
      translation:
        'Panginoon ko, patnubayan Mo ako na magpasalamat sa Iyong biyaya sa akin at sa aking mga magulang, at gumawa ng kabutihang kalugud-lugod sa Iyo, at papasukin Mo ako sa pamamagitan ng Iyong awa sa hanay ng Iyong mabubuting lingkod.',
    },
    ja: {
      title: '感謝する心を求めた預言者スライマーンのドゥアー',
      translation:
        '私の主よ、私と両親に授けられた恩恵に感謝し、あなたが嘉される善行をなすよう私をお導きください。そしてあなたの御慈悲によって、あなたの正しいしもべたちの仲間にお入れください。',
    },
    zh: {
      title: '先知苏莱曼祈求感恩之心的祈祷',
      translation:
        '我的主啊！求你启示我感谢你赐予我和我父母的恩典，并行你所喜悦的善事；求你借你的慈恩使我归入你的善良仆人之列。',
    },
  },
  'al-maidah-114': {
    ar: {
      title: 'دعاء طلب الرزق المبارك من خير الرازقين',
      translation:
        'التوجُّهُ إلى اللهِ بطلبِ الرزقِ الطيِّبِ المباركِ المعينِ على الطاعةِ، فهو سبحانه خيرُ الرازقين.',
    },
    en: {
      title: 'Dua for Abundant & Blessed Provision',
      translation:
        'Our Lord, send down to us a table spread from heaven to be for us a festival for the first of us and the last of us and a sign from You. And provide for us, and You are the best of providers.',
    },
    ms: {
      title: 'Doa Limpahan Rezeki yang Berkat',
      translation:
        'Wahai Tuhan kami, turunkanlah kepada kami satu hidangan dari langit yang menjadi hari raya bagi kami dan tanda kekuasaan-Mu. Kurniakanlah rezeki kepada kami, kerana Engkau jualah sebaik-baik Pemberi rezeki.',
    },
    fr: {
      title: 'Invocation pour une subsistance abondante et bénie',
      translation:
        'Ô Allah, notre Seigneur, fais descendre du ciel sur nous une table servie qui soit une fête pour nous, pour le premier d’entre nous, comme pour le dernier, ainsi qu’un signe de Ta part. Nourris-nous : Tu es le meilleur des nourrisseurs.',
    },
    ff: {
      title: 'Du’aa Arsuka Barkiniika',
      translation:
        'Joomi amen, jippinanam min nyaamdu ummoraade e asamaan wonandu min juulde e maande ummoraade e Maa. Arsuku min, ko Aan woni ɓurɗo arsukooɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอปัจจัยยังชีพที่จำเริญและอุดมสมบูรณ์',
      translation:
        'ข้าแต่พระผู้อภิบาลของพวกข้าพระองค์ โปรดทรงประทานสำรับอาหารจากฟากฟ้าลงมาแก่พวกข้าพระองค์ เพื่อเป็นวันรื่นเริงและเป็นสัญญาณจากพระองค์ และโปรดประทานปัจจัยยังชีพแก่พวกข้าพระองค์เถิด และพระองค์คือผู้ประทานปัจจัยยังชีพที่ดีเลิศ',
    },
    tl: {
      title: 'Panalangin para sa Masagana at Mapagpalang Biyaya',
      translation:
        'Panginoon namin, magbaba Ka sa amin ng hapag mula sa langit na magiging kapistahan para sa amin at tanda mula sa Iyo. Pagkalooban Mo kami ng panustos, at Ikaw ang pinakamabuti sa mga nagkakaloob ng biyaya.',
    },
    ja: {
      title: '祝福された豊かな糧を求めるドゥアー',
      translation:
        '私たちの主よ、天から私たちに食卓をお下しください。それが私たちにとって祝祭となり、あなたからの印となりますように。私たちに糧をお授けください。あなたは糧を授ける者のうちで最良のお方です。',
    },
    zh: {
      title: '祈求丰盛吉庆给养的祈祷',
      translation:
        '我们的主啊！求你从天上降赐我们一桌饮食，作为我们的节日和从你降下的迹象。求你赐予我们给养，你是最善于供给的。',
    },
  },
  'al-muminun-29': {
    ar: {
      title: 'دعاء المنزل المبارك من خير المنزلين',
      translation:
        'سؤالُ اللهِ البركةَ في المنزلِ والمقامِ والحلولِ والترحالِ، فهو سبحانه خيرُ المنزلين.',
    },
    en: {
      title: 'Dua for a Blessed Place & Abode',
      translation:
        'My Lord, let me land at a blessed landing place, and You are the best to accommodate.',
    },
    ms: {
      title: 'Doa Ditempatkan di Tempat yang Penuh Berkat',
      translation:
        'Wahai Tuhanku, tempatkanlah daku pada tempat persinggahan yang berkat, dan Engkau adalah sebaik-baik Pemberi tempat.',
    },
    fr: {
      title: 'Invocation pour une demeure bénie',
      translation:
        'Seigneur, fais-moi débarquer d’un débarquement béni. Tu es Celui qui procure le meilleur débarquement.',
    },
    ff: {
      title: 'Du’aa Hoɗorde Barkiniinde',
      translation:
        'Joomi am, jippinam e jippunde barkiniinde, ko Aan woni ɓurɗo jippinooɓe.',
    },
    th: {
      title: 'ดุอาอ์ขอให้ได้พำนักในสถานที่อันจำเริญ',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงให้ข้าพระองค์ลงพำนักในสถานที่อันจำเริญ และพระองค์คือผู้ทรงจัดเตรียมที่พำนักอันประเสริฐสุด',
    },
    tl: {
      title: 'Panalangin upang Mailagay sa Mapagpalang Tahanan',
      translation:
        'Panginoon ko, ilagay Mo ako sa isang pinagpalang tahanan, at Ikaw ang pinakamabuti sa mga nagbibigay ng tahanan.',
    },
    ja: {
      title: '祝福された住まいを求めるドゥアー',
      translation:
        '私の主よ、私を祝福された落ち着き先にお導きください。あなたは宿りを与える者のうちで最良のお方です。',
    },
    zh: {
      title: '祈求安置于吉庆之地的祈祷',
      translation:
        '我的主啊！求你使我在一个吉庆的住所降落，你是最善于安置的。',
    },
  },
  'al-isra-80': {
    ar: {
      title: 'دعاء مدخل الصدق ومخرج الصدق والسلطان النصير',
      translation:
        'سؤالُ اللهِ الصدقَ والإخلاصَ في كلِّ مدخلٍ ومخرجٍ وأمرٍ، والتأييدَ بقوَّةٍ ونصرةٍ من عنده.',
    },
    en: {
      title: 'Dua for aSound Entry, Sound Exit & Supporting Authority',
      translation:
        'My Lord, cause me to enter a sound entrance and to exit a sound exit and grant me from Yourself a supporting authority.',
    },
    ms: {
      title: 'Doa Masuk & Keluar dengan Benar serta Pertolongan',
      translation:
        'Wahai Tuhanku, masukkanlah daku dengan cara masuk yang benar dan keluarkanlah daku dengan cara keluar yang benar, serta berikanlah kepadaku dari sisi-Mu kekuatan yang menolong.',
    },
    fr: {
      title: 'Invocation pour une entrée et une sortie sincères ainsi qu’un soutien',
      translation:
        'Ô mon Seigneur, fais que j’entre par une entrée de vérité et que je sorte par une sortie de vérité ; et accorde-moi de Ta part un pouvoir bénéficiant de Ton secours.',
    },
    ff: {
      title: 'Du’aa Naatirde Goonga, Yaltirde Goonga e Ballal',
      translation:
        'Joomi am, naatnam naatirde goonga, yaltinam yaltirde goonga, rokkam ummoraade e Maa doole balloowo.',
    },
    th: {
      title: 'ดุอาอ์ขอให้เข้าและออกด้วยความสัจจริงและได้รับพลังช่วยเหลือ',
      translation:
        'ข้าแต่พระผู้อภิบาลของข้าพระองค์ โปรดทรงให้ข้าพระองค์เข้าด้วยทางเข้าที่เที่ยงแท้ และออกด้วยทางออกที่เที่ยงแท้ และโปรดประทานพลังอำนาจที่ช่วยเหลือจากพระองค์แก่ข้าพระองค์ด้วยเถิด',
    },
    tl: {
      title: 'Panalangin para sa Matapat na Pagpasok, Paglabas at Tulong',
      translation:
        'Panginoon ko, papasukin Mo ako sa matapat na pagpasok at palabasin Mo ako sa matapat na paglabas, at pagkalooban Mo ako mula sa Iyo ng kapangyarihang tumutulong.',
    },
    ja: {
      title: '誠実な出入りと支援の力を求めるドゥアー',
      translation:
        '私の主よ、私を真実の入り口から入らせ、真実の出口から出させ、あなたの御許から私を支える力をお授けください。',
    },
    zh: {
      title: '祈求进退皆以真诚并获真主襄助的祈祷',
      translation:
        '我的主啊！求你使我以真诚而进入，使我以真诚而走出，求你从你那里赐予我一种援助的力量。',
    },
  },
};

export function getLocalizedDuaTitle(
  dua: QuranDuaItem,
  language: AppLanguageCode
): string {
  if (language === 'id') return dua.title;
  return DUA_LOCALIZATIONS[dua.id]?.[language]?.title ?? dua.title;
}

export function getLocalizedDuaTranslation(
  dua: QuranDuaItem,
  language: AppLanguageCode
): string {
  if (language === 'id') return dua.translation;
  return DUA_LOCALIZATIONS[dua.id]?.[language]?.translation ?? dua.translation;
}

export function getLocalizedDuaReference(
  dua: QuranDuaItem,
  language: AppLanguageCode
): string {
  if (language === 'id') return dua.referenceLabel;

  const isRange = dua.ayahStart !== dua.ayahEnd;
  const ayahRange = isRange
    ? `${dua.ayahStart}–${dua.ayahEnd}`
    : `${dua.ayahStart}`;

  if (language === 'ar') {
    const surahAr = SURAH_BY_NUM[dua.surahNumber]?.ar ?? `سورة ${toArabicIndicDigits(dua.surahNumber)}`;
    const arRange = isRange
      ? `${toArabicIndicDigits(dua.ayahStart)}–${toArabicIndicDigits(dua.ayahEnd)}`
      : toArabicIndicDigits(dua.ayahStart);
    return `${surahAr}: ${arRange}`;
  }

  const names = SURAH_NAMES_BY_LANG[dua.surahNumber];
  const fallbackEn = SURAH_BY_NUM[dua.surahNumber]?.en ?? `Surah ${dua.surahNumber}`;

  switch (language) {
    case 'ms':
      return `Surah ${names?.ms ?? fallbackEn}: ${ayahRange}`;
    case 'en':
      return `Surah ${names?.en ?? fallbackEn}: ${ayahRange}`;
    case 'fr':
      return `Sourate ${names?.fr ?? fallbackEn} : ${ayahRange}`;
    case 'ff':
      return `Suura ${names?.ff ?? fallbackEn}: ${ayahRange}`;
    case 'th':
      return `ซูเราะฮ์ ${names?.th ?? fallbackEn}: ${ayahRange}`;
    case 'tl':
      return `Surah ${names?.tl ?? fallbackEn}: ${ayahRange}`;
    case 'ja':
      return `${names?.ja ?? fallbackEn}章 ${ayahRange}節`;
    case 'zh':
      return `${names?.zh ?? fallbackEn}章 (${dua.surahNumber}:${ayahRange})`;
    default:
      return dua.referenceLabel;
  }
}
