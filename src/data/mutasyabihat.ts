import type { AppLanguageCode } from '../i18n/types';

export const AL_JADWAL_ADZ_DZAHABI_SOURCE =
  'الجدول الذهبي - مركز تفسير للدراسات القرآنية';

export interface MutasyabihatParallel {
  surahId: number;
  ayahNumber: number;
  verseText: string;
}

export interface MutasyabihatEntry {
  id: string;
  surahId: number;
  ayahNumber: number;
  verseText: string;
  arabicCue: string;
  notes: Record<AppLanguageCode, string>;
  parallels: MutasyabihatParallel[];
}

interface MutasyabihatCluster {
  id: string;
  arabicCue: string;
  notes: Record<AppLanguageCode, string>;
  verses: MutasyabihatParallel[];
}

function l10n(
  id: string,
  en: string,
  ar: string,
  ms: string,
  fr: string,
  ff: string,
  th: string,
  tl: string,
  ja: string,
  zh: string
): Record<AppLanguageCode, string> {
  return { id, en, ar, ms, fr, ff, th, tl, ja, zh };
}

/**
 * Curated canonical Quranic Mutasyabihat clusters grounded in
 * "الجدول الذهبي في متشابهات القرآن الكريم - مركز تفسير للدراسات القرآنية".
 */
const MUTASYABIHAT_CLUSTERS: readonly MutasyabihatCluster[] = [
  {
    id: 'al-hamdu-lillahi-rabbil-alamin',
    arabicCue: 'رَبِّ الْعَالَمِينَ · موضع الفاتحة وما شابهه',
    notes: l10n(
      'Di QS. Al-Fatihah: 2 lafaz "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" berdiri sebagai pembuka pujian. Di Yunus: 10 dan As-Saffat: 182 diawali "وَآخِرُ دَعْوَاهُمْ أَنِ..." atau "وَالْحَمْدُ لِلَّهِ...", sedangkan di Al-An‘am: 1 dan Al-Kahf: 1 pujian berangkai dengan penciptaan langit atau penurunan Al-Kitab.',
      'In Al-Fatihah 1:2, "Al-hamdu lillahi Rabbil-‘alamin" stands as the opening praise; in Yunus 10:10 and As-Saffat 182 it closes with "wa akhiru da‘wahum..." / "wal-hamdu lillahi...", whereas Al-An‘am 6:1 and Al-Kahf 18:1 follow praise with creation or revelation.',
      'في الفاتحة (٢) جاءت «الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ» مستقلة في افتتاح السورة، وجاءت في يونس (١٠) والزمر (٧٥) وغافر (٦٥) والصافات (١٨٢) ختاماً للدعاء والتسبيح، وتذكّر: «الحمد» افتُتحت بها خمس سور: الفاتحة والأنعام والكهف وسبأ وفاطر.',
      'Pada Al-Fatihah: 2 lafaz "Al-hamdu lillahi Rabbil-‘alamin" membuka pujian; pada Yunus: 10 dan As-Saffat: 182 ia menjadi penutup doa dan tasbih, manakala Al-An‘am: 1 dan Al-Kahf: 1 merangkainya dengan penciptaan dan penurunan kitab.',
      'Dans Al-Fatiha (1:2), la louange ouvre la sourate de manière autonome ; dans Younous (10:10), Az-Zoumar (39:75) et As-Saffat (37:182), elle clôt la prière et la glorification.',
      'E Al-Faatiha (1:2) «Al-hamdu lillaahi Rabbil-‘aalamiin» ko udditorde yettoore; e Yuunus (10:10), Az-Zumar (39:75) e As-Saaffaat (37:182) nde timmina du‘aawu e tasbiihu.',
      'ในซูเราะฮ์อัลฟาติหะฮ์ อายะฮ์ที่ 2 ถ้อยคำสรรเสริญขึ้นต้นอย่างอิสระ ส่วนในยูนุส 10:10 อัซซุมัร 39:75 และอัศศอฟฟาต 37:182 ใช้ปิดท้ายคำวิงวอนและการสดุดี',
      'Sa Al-Fatihah 1:2, nakatayo ito bilang pambungad na papuri; sa Yunus 10:10, Az-Zumar 39:75, at As-Saffat 37:182 ito ay pangwakas ng panalangin at pagluwalhati.',
      'アル・ファーティハ1:2では独立した冒頭の賛美として置かれ、ユーヌス10:10やアッ・サッファート37:182では祈りや讃美の結びとして現れます。',
      '在《开端章》1:2 中，“一切赞颂全归真主——众世界的主”独立作为开篇赞词；而在《尤努斯》10:10 与《列班者》37:182 中则作为祈祷或赞颂的结语。'
    ),
    verses: [
      {
        surahId: 1,
        ayahNumber: 2,
        verseText: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      },
      {
        surahId: 10,
        ayahNumber: 10,
        verseText:
          'دَعْوَاهُمْ فِيهَا سُبْحَانَكَ اللَّهُمَّ وَتَحِيَّتُهُمْ فِيهَا سَلَامٌ ۚ وَآخِرُ دَعْوَاهُمْ أَنِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      },
      {
        surahId: 37,
        ayahNumber: 182,
        verseText: 'وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      },
      {
        surahId: 39,
        ayahNumber: 75,
        verseText:
          'وَتَرَى الْمَلَائِكَةَ حَافِّينَ مِنْ حَوْلِ الْعَرْشِ يُسَبِّحُونَ بِحَمْدِ رَبِّهِمْ ۖ وَقُضِيَ بَيْنَهُمْ بِالْحَقِّ وَقِيلَ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      },
      {
        surahId: 40,
        ayahNumber: 65,
        verseText:
          'هُوَ الْحَيُّ لَا إِلَٰهَ إِلَّا هُوَ فَادْعُوهُ مُخْلِصِينَ لَهُ الدِّينَ ۗ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      },
    ],
  },
  {
    id: 'ulaika-ala-hudan',
    arabicCue: 'البقرة (٥) بِـ«وَأُولَٰئِكَ هُمُ» · لقمان (٥) بِدُونِ الفَصْلِ القَرِيبِ أَوِ السِّياقِ',
    notes: l10n(
      'QS. Al-Baqarah: 5 identik secara lafaz dengan QS. Luqman: 5 ("أُولَٰئِكَ عَلَىٰ هُدًى مِنْ رَبِّهِمْ ۖ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ"). Perhatikan ayat sebelumnya: di Al-Baqarah diawali sifat orang bertakwa ("الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ..."), sedangkan di Luqman diawali sifat Muhsinin ("الَّذِينَ يُقِيمُونَ الصَّلَاةَ... هُمْ يُوقِنُونَ").',
      'Al-Baqarah 2:5 and Luqman 31:5 share the exact wording. Distinguish via the preceding verses: Al-Baqarah describes the Muttaqin (unseen belief & prior scriptures), while Luqman describes the Muhsinin (establishing prayer, zakah, and certainty in the Hereafter).',
      'تتطابق آية البقرة (٥) ولقمان (٥) في اللفظ: «أُولَٰئِكَ عَلَىٰ هُدًى مِنْ رَبِّهِمْ ۖ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ»، ويُضبطان بالسياق قبلهما: في البقرة وصف المتقين بالإيمان بالغيب وما أُنزل، وفي لقمان وصف المحسنين وإيتاء الزكاة بلفظ «وَهُمْ بِالْآخِرَةِ هُمْ يُوقِنُونَ».',
      'Al-Baqarah: 5 dan Luqman: 5 mempunyai lafaz yang sama. Bezakan dengan ayat sebelumnya: Al-Baqarah menyebut sifat Muttaqin (beriman kepada yang ghaib & kitab terdahulu), manakala Luqman menyebut sifat Muhsinin.',
      'Al-Baqara (2:5) et Louqman (31:5) sont identiques mot pour mot. On les distingue par les versets précédents : les pieux (Muttaqin) dans Al-Baqara face aux bienfaisants (Muhsinin) dans Louqman.',
      'Al-Baqara (2:5) e Luqmaan (31:5) ina nanndi e konngol gootol. Ceertugol mum woni e aayaaji ɗiɗi ɓennuɗi: e Al-Baqara ko sifaaji hulɓe Alla, e Luqmaan ko sifaaji moƴƴuɓe (Muhsiniin).',
      'อัลบะเกาะเราะฮ์ 2:5 และลุกมาน 31:5 มีถ้อยคำเหมือนกันทุกประการ แยกจำจากบริบทก่อนหน้า: อัลบะเกาะเราะฮ์กล่าวถึงผู้ยำเกรง (มุตตะกีน) ส่วนลุกมานกล่าวถึงผู้ทำความดี (มุห์ซินีน)',
      'Magkapareho ang mga salita ng Al-Baqarah 2:5 at Luqman 31:5. Iba-iba ang mga naunang talata: sa Al-Baqarah ay tungkol sa mga Muttaqin, samantalang sa Luqman ay tungkol sa mga Muhsinin.',
      '雌牛章2:5とルクマーン章31:5は同一の文言ですが、直前の文脈（敬虔な者ムッタキーンか善行者ムフシヌーンか）で区別します。',
      '《黄牛章》2:5 与《鲁格曼》31:5 经文字句完全一致，可通过前文语境区分：前者承接“敬畏者”的特征，后者承接“行善者”的特征。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 5,
        verseText:
          'أُولَٰئِكَ عَلَىٰ هُدًى مِنْ رَبِّهِمْ ۖ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ',
      },
      {
        surahId: 31,
        ayahNumber: 5,
        verseText:
          'أُولَٰئِكَ عَلَىٰ هُدًى مِنْ رَبِّهِمْ ۖ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ',
      },
    ],
  },
  {
    id: 'sujud-li-adam',
    arabicCue: 'البقرة: وَإِذْ قُلْنَا لِلْمَلَائِكَةِ ... أَبَىٰ وَاسْتَكْبَرَ',
    notes: l10n(
      'Kisah perintah sujud kepada Adam hadir di beberapa surat: Al-Baqarah: 34 berakhir "أَبَىٰ وَاسْتَكْبَرَ وَكَانَ مِنَ الْكَافِرِينَ"; Al-A‘raf: 11 memakai "فَسَجَدُوا إِلَّا إِبْلِيسَ لَمْ يَكُنْ مِنَ السَّاجِدِينَ"; Al-Isra: 61 memakai "أَأَسْجُدُ لِمَنْ خَلَقْتَ طِينًا"; Al-Kahf: 50 menegaskan "كَانَ مِنَ الْجِنِّ فَفَسَقَ"; dan Ta-Ha: 116 diakhiri singkat "إِلَّا إِبْلِيسَ أَبَىٰ".',
      'Compare the endings of the command to prostrate to Adam: Al-Baqarah 2:34 ("aba wastakbara wa kana minal-kafirin"), Al-A‘raf 7:11 ("lam yakun minas-sajidin"), Al-Isra 17:61 ("a-asjudu liman khalaqta tina"), Al-Kahf 18:50 ("kana minal-jinni fafasaqa"), and Ta-Ha 20:116 ("illa Iblisa aba").',
      'تنوعت ختامات قصة السجود لآدم: في البقرة (٣٤) «أَبَىٰ وَاسْتَكْبَرَ وَكَانَ مِنَ الْكَافِرِينَ»، وفي الأعراف (١١) «لَمْ يَكُنْ مِنَ السَّاجِدِينَ»، وفي الإسراء (٦١) «قَالَ أَأَسْجُدُ لِمَنْ خَلَقْتَ طِينًا»، وفي الكهف (٥٠) «كَانَ مِنَ الْجِنِّ فَفَسَقَ عَنْ أَمْرِ رَبِّهِ»، وفي طه (١١٦) «فَسَجَدُوا إِلَّا إِبْلِيسَ أَبَىٰ».',
      'Bezakan penutup kisah sujud kepada Adam: Al-Baqarah: 34 ("aba wastakbara..."), Al-A‘raf: 11 ("lam yakun minas-sajidin"), Al-Isra: 61 ("a-asjudu liman khalaqta tina"), Al-Kahf: 50 ("kana minal-jinni fafasaqa"), dan Ta-Ha: 116 ("illa Iblisa aba").',
      'Observez les fins distinctes du récit de la prosternation devant Adam : Al-Baqara (2:34), Al-A‘raf (7:11), Al-Isra (17:61), Al-Kahf (18:50) et Ta-Ha (20:116).',
      'Tiindinoo timminirde haala sujjudannde Aadam: e Al-Baqara (2:34) «abaa wastakbara...», Al-A‘raaf (7:11) «lam yakun minas-saajidiin», Al-Israa (17:61), Al-Kahf (18:50) e Taa-Haa (20:116).',
      'ข้อแตกต่างของเรื่องราวการสุญูดต่ออาดัม: อัลบะเกาะเราะฮ์ 2:34 ลงท้าย "อะบา วัสตั๊กบะเราะฯ", อัลอะอ์รอฟ 7:11 "ลัมยะกุน มินัสซาญิดีน", อัลอิสรออ์ 17:61 "อะอัสญุดุฯ", อัลกะฮ์ฟิ 18:50 "กานะ มินัลญินนิฯ", ฏอฮา 20:116 "อิลลา อิบลีสะ อะบา"',
      'Paghambingin ang pagtatapos ng utos na magpatirapa kay Adan sa Al-Baqarah 2:34, Al-A‘raf 7:11, Al-Isra 17:61, Al-Kahf 18:50, at Ta-Ha 20:116.',
      'アーダムへのサジダの命令は、章ごとに結びが異なります：雌牛章2:34、高壁章7:11、夜の旅章17:61、洞窟章18:50、ター・ハー章20:116の末尾を比較してください。',
      '众天使向阿丹叩头的故事在各章结尾不同：《黄牛》2:34 作“他拒绝并自大”；《高处》7:11 作“他未成为叩头者”；《夜行》17:61 作“我岂能向你用泥土创造的叩头”；《山洞》18:50 作“他本是精灵”；《塔哈》20:116 简短作“唯易卜劣厮拒绝了”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 34,
        verseText:
          'وَإِذْ قُلْنَا لِلْمَلَائِكَةِ اسْجُدُوا لِآدَمَ فَسَجَدُوا إِلَّا إِبْلِيسَ أَبَىٰ وَاسْتَكْبَرَ وَكَانَ مِنَ الْكَافِرِينَ',
      },
      {
        surahId: 7,
        ayahNumber: 11,
        verseText:
          'وَلَقَدْ خَلَقْنَاكُمْ ثُمَّ صَوَّرْنَاكُمْ ثُمَّ قُلْنَا لِلْمَلَائِكَةِ اسْجُدُوا لِآدَمَ فَسَجَدُوا إِلَّا إِبْلِيسَ لَمْ يَكُنْ مِنَ السَّاجِدِينَ',
      },
      {
        surahId: 17,
        ayahNumber: 61,
        verseText:
          'وَإِذْ قُلْنَا لِلْمَلَائِكَةِ اسْجُدُوا لِآدَمَ فَسَجَدُوا إِلَّا إِبْلِيسَ قَالَ أَأَسْجُدُ لِمَنْ خَلَقْتَ طِينًا',
      },
      {
        surahId: 18,
        ayahNumber: 50,
        verseText:
          'وَإِذْ قُلْنَا لِلْمَلَائِكَةِ اسْجُدُوا لِآدَمَ فَسَجَدُوا إِلَّا إِبْلِيسَ كَانَ مِنَ الْجِنِّ فَفَسَقَ عَنْ أَمْرِ رَبِّهِ',
      },
      {
        surahId: 20,
        ayahNumber: 116,
        verseText:
          'وَإِذْ قُلْنَا لِلْمَلَائِكَةِ اسْجُدُوا لِآدَمَ فَسَجَدُوا إِلَّا إِبْلِيسَ أَبَىٰ',
      },
    ],
  },
  {
    id: 'ya-bani-israil-nikmati',
    arabicCue: 'يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ (ثلاثة مواضع في البقرة)',
    notes: l10n(
      'Tiga kali seruan "يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ الَّتِي أَنْعَمْتُ عَلَيْكُمْ" di QS. Al-Baqarah: ayat 40 berlanjut "وَأَوْفُوا بِعَهْدِي أُوفِ بِعَهْدِكُمْ", sedangkan ayat 47 dan 122 berlanjut "وَأَنِّي فَضَّلْتُكُمْ عَلَى الْعَالَمِينَ" (lalu disusul ayat "وَاتَّقُوا يَوْمًا..." dengan pembeda redaksi di ayat 48 & 123).',
      'Three occurrences in Al-Baqarah: 2:40 continues with "wa awfu bi-‘ahdi ufi bi-‘ahdikum", whereas 2:47 and 2:122 continue identically with "wa anni faddaltukum ‘alal-‘alamin", each followed by a distinct "Wattaqu yawman..." verse (2:48 vs 2:123).',
      'تكررت «يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ» ثلاث مرات في سورة البقرة: في (٤٠) جاءت «وَأَوْفُوا بِعَهْدِي أُوفِ بِعَهْدِكُمْ»، وفي (٤٧) و(١٢٢) جاءت «وَأَنِّي فَضَّلْتُكُمْ عَلَى الْعَالَمِينَ»، ثم تليهما آيتا «وَاتَّقُوا يَوْمًا» في (٤٨) و(١٢٣).',
      'Tiga tempat dalam Al-Baqarah: ayat 40 disambung "wa awfu bi-‘ahdi...", manakala ayat 47 dan 122 disambung "wa anni faddaltukum ‘alal-‘alamin".',
      'Trois occurrences dans Al-Baqara : le verset 40 poursuit par « remplissez votre engagement », tandis que les versets 47 et 122 poursuivent par « et que Je vous ai favorisés ». ',
      'Noddol ngol ina waɗi laabi tati e Al-Baqara: aaya 40 jokki e «wa awfuu bi-‘ahdii», aaya 47 e 122 njokki e «wa annii faɗɗaltukum ‘alal-‘aalamiin».',
      'ปรากฏ 3 แห่งในอัลบะเกาะเราะฮ์: อายะฮ์ 40 ต่อด้วย "วะเอาฟู บิอะฮ์ดีฯ" ส่วนอายะฮ์ 47 และ 122 ต่อด้วย "วะอันนี ฟัฎฎ็อลตุกุม อะลัลอาละมีน"',
      'Tatlong ulit sa Al-Baqarah: ang 2:40 ay nagpapatuloy sa "wa awfu bi-‘ahdi", samantalang ang 2:47 at 2:122 ay sa "wa anni faddaltukum ‘alal-‘alamin".',
      '雌牛章に3回登場：2:40は「わが契約を果たせ」、2:47と2:122は「諸世界の上に優越させた」へと続きます。',
      '《黄牛章》共出现三次：第40节接“你们应当履行对我的盟约”；第47与122节均接“并且我曾使你们超越世人”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 40,
        verseText:
          'يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ الَّتِي أَنْعَمْتُ عَلَيْكُمْ وَأَوْفُوا بِعَهْدِي أُوفِ بِعَهْدِكُمْ وَإِيَّايَ فَارْهَبُونِ',
      },
      {
        surahId: 2,
        ayahNumber: 47,
        verseText:
          'يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ الَّتِي أَنْعَمْتُ عَلَيْكُمْ وَأَنِّي فَضَّلْتُكُمْ عَلَى الْعَالَمِينَ',
      },
      {
        surahId: 2,
        ayahNumber: 122,
        verseText:
          'يَا بَنِي إِسْرَائِيلَ اذْكُرُوا نِعْمَتِيَ الَّتِي أَنْعَمْتُ عَلَيْكُمْ وَأَنِّي فَضَّلْتُكُمْ عَلَى الْعَالَمِينَ',
      },
    ],
  },
  {
    id: 'wattaqu-yawman-la-tajzi',
    arabicCue: 'البقرة (٤٨) «شَفَاعَةٌ... عَدْلٌ» · (١٢٣) «عَدْلٌ... شَفَاعَةٌ»',
    notes: l10n(
      'Pembeda penting Al-Baqarah 48 & 123: Pada ayat 48 didahulukan Syafaat lalu ‘Adl ("وَلَا يُقْبَلُ مِنْهَا شَفَاعَةٌ وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ"), sedangkan pada ayat 123 didahulukan ‘Adl lalu Syafaat ("وَلَا يُقْبَلُ مِنْهَا عَدْلٌ وَلَا تَنْفَعُهَا شَفَاعَةٌ"). Kaidah ringkas: الشفاعة أولاً في الموضع الأول، والعدل أولاً في الثاني.',
      'Key distinction between Al-Baqarah 2:48 and 2:123: in 2:48 intercession (shafa‘ah) precedes ransom (‘adl), whereas in 2:123 ransom (‘adl) precedes intercession ("wa la tanfa‘uha shafa‘ah").',
      'الفرق الدقيق بين البقرة (٤٨) و(١٢٣): في (٤٨) تقدمت الشفاعة على العدل: «وَلَا يُقْبَلُ مِنْهَا شَفَاعَةٌ وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ»، وفي (١٢٣) تقدم العدل على الشفاعة: «وَلَا يُقْبَلُ مِنْهَا عَدْلٌ وَلَا تَنْفَعُهَا شَفَاعَةٌ».',
      'Perbezaan Al-Baqarah 48 & 123: ayat 48 mendahulukan Syafaat sebelum ‘Adl, manakala ayat 123 mendahulukan ‘Adl sebelum Syafaat.',
      'Différence clé entre 2:48 et 2:123 : au verset 48 l’intercession (shafa‘ah) précède la rançon (‘adl), alors qu’au verset 123 l’ordre est inversé.',
      'Ceertugol teeŋtungol hakkunde 2:48 e 2:123: e 48 shafaa‘a ari ko adii ‘adl, kono e 123 ko ‘adl woni gadano yeeso shafaa‘a.',
      'จุดต่างสำคัญระหว่าง 2:48 และ 2:123: ในอายะฮ์ 48 "ชะฟาอะฮ์" มาก่อน "อัดล์" ส่วนในอายะฮ์ 123 "อัดล์" มาก่อน "ชะฟาอะฮ์"',
      'Mahalagang pagkakaiba ng 2:48 at 2:123: nauuna ang shafa‘ah kaysa ‘adl sa 2:48, samantalang sa 2:123 nauuna ang ‘adl.',
      '2:48では「執り成し（シャファーア）」が「贖い（アドル）」より先、2:123では「贖い」が先に来る点に注意します。',
      '2:48 与 2:123 的核心区别：2:48 先说“说情（Shafa‘ah）”后说“赎金（‘Adl）”；2:123 则先说“赎金”后说“说情”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 48,
        verseText:
          'وَاتَّقُوا يَوْمًا لَا تَجْزِي نَفْسٌ عَنْ نَفْسٍ شَيْئًا وَلَا يُقْبَلُ مِنْهَا شَفَاعَةٌ وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ وَلَا هُمْ يُنْصَرُونَ',
      },
      {
        surahId: 2,
        ayahNumber: 123,
        verseText:
          'وَاتَّقُوا يَوْمًا لَا تَجْزِي نَفْسٌ عَنْ نَفْسٍ شَيْئًا وَلَا يُقْبَلُ مِنْهَا عَدْلٌ وَلَا تَنْفَعُهَا شَفَاعَةٌ وَلَا هُمْ يُنْصَرُونَ',
      },
    ],
  },
  {
    id: 'wa-idh-najjaynakum-firawn',
    arabicCue: 'يَسُومُونَكُمْ (البقرة ٤٩ · إبراهيم ٦) | وَيَذْبَحُونَ — يُذَبِّحُونَ',
    notes: l10n(
      'Perhatikan perbedaan tiga tempat: Al-Baqarah: 49 memakai "يُسَوِّمُونَكُمْ... يُذَبِّحُونَ أَبْنَاءَكُمْ" (tanpa waw), Al-A‘raf: 141 memakai "إِذْ أَنْجَيْنَاكُمْ... يُقَتِّلُونَ أَبْنَاءَكُمْ", sedangkan Ibrahim: 6 memakai "أَنْجَاكُمْ... وَيُذَبِّحُونَ أَبْنَاءَكُمْ" (dengan huruf waw).',
      'Compare the three parallel verses: Al-Baqarah 2:49 ("yudhabbihuna" without waw), Al-A‘raf 7:141 ("yuqattiluna abna’akum"), and Ibrahim 14:6 ("wa yudhabbihuna" with waw).',
      'في البقرة (٤٩): «وَإِذْ نَجَّيْنَاكُمْ... يُذَبِّحُونَ أَبْنَاءَكُمْ» بدون واو، وفي الأعراف (١٤١): «وَإِذْ أَنْجَيْنَاكُمْ... يُقَتِّلُونَ أَبْنَاءَكُمْ»، وفي إبراهيم (٦): «إِذْ أَنْجَاكُمْ... وَيُذَبِّحُونَ أَبْنَاءَكُمْ» بالواو.',
      'Bezakan tiga tempat: Al-Baqarah 2:49 ("yudhabbihuna" tanpa waw), Al-A‘raf 7:141 ("yuqattiluna"), dan Ibrahim 14:6 ("wa yudhabbihuna" dengan waw).',
      'Distinguez Al-Baqara 2:49 (« yudhabbihuna » sans waw), Al-A‘raf 7:141 (« yuqattiluna ») et Ibrahim 14:6 (« wa yudhabbihuna » avec waw).',
      'Seerndu e nokkuuji tati: Al-Baqara 2:49 «yudhabbihuuna» tawa waw alaa, Al-A‘raaf 7:141 «yuqattiluuna», Ibraahiim 14:6 «wa yudhabbihuuna» e waw.',
      'สังเกต 3 แห่ง: อัลบะเกาะเราะฮ์ 2:49 ใช้ "ยุซับบิฮูนะ" (ไม่มีวาว), อัลอะอ์รอฟ 7:141 ใช้ "ยุกัตติลูนะ", อิบรอฮีม 14:6 ใช้ "วะยุซับบิฮูนะ" (มีวาว)',
      'Paghambingin ang Al-Baqarah 2:49 ("yudhabbihuna"), Al-A‘raf 7:141 ("yuqattiluna"), at Ibrahim 14:6 ("wa yudhabbihuna" may waw).',
      '2:49は「ユザッビフーナ（ワーウなし）」、7:141は「ユカッティルーナ」、14:6は「ワ・ユザッビフーナ（ワーウあり）」の違いに注意します。',
      '三处细节对比：《黄牛》2:49 用“yudhabbihuna”（无 waw）；《高处》7:141 用“yuqattiluna”；《易卜拉欣》14:6 用“wa yudhabbihuna”（带 waw）。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 49,
        verseText:
          'وَإِذْ نَجَّيْنَاكُمْ مِنْ آلِ فِرْعَوْنَ يَسُومُونَكُمْ سُوءَ الْعَذَابِ يُذَبِّحُونَ أَبْنَاءَكُمْ وَيَسْتَحْيُونَ نِسَاءَكُمْ',
      },
      {
        surahId: 7,
        ayahNumber: 141,
        verseText:
          'وَإِذْ أَنْجَيْنَاكُمْ مِنْ آلِ فِرْعَوْنَ يَسُومُونَكُمْ سُوءَ الْعَذَابِ يُقَتِّلُونَ أَبْنَاءَكُمْ وَيَسْتَحْيُونَ نِسَاءَكُمْ',
      },
      {
        surahId: 14,
        ayahNumber: 6,
        verseText:
          'إِذْ أَنْجَاكُمْ مِنْ آلِ فِرْعَوْنَ يَسُومُونَكُمْ سُوءَ الْعَذَابِ وَيُذَبِّحُونَ أَبْنَاءَكُمْ وَيَسْتَحْيُونَ نِسَاءَكُمْ',
      },
    ],
  },
  {
    id: 'atayna-musal-kitab',
    arabicCue: 'وَلَقَدْ آتَيْنَا مُوسَى الْكِتَابَ (البقرة ٨٧ · هود ١١٠ · فصلت ٤٥)',
    notes: l10n(
      'Di QS. Al-Baqarah: 87 berlanjut "وَقَفَّيْنَا مِنْ بَعْدِهِ بِالرُّسُلِ", sedangkan di Hud: 110 dan Fussilat: 45 berlanjut "فَاخْتُلِفَ فِيهِ" (keduanya menyinggung ketetapan kalimat Rabb yang telah terdahulu).',
      'In Al-Baqarah 2:87, "And We gave Moses the Scripture" continues with "and followed him up with messengers", while Hud 11:110 and Fussilat 41:45 continue with "but it was disputed over" (fakhtulifa fih).',
      'في البقرة (٨٧) جاءت «وَقَفَّيْنَا مِنْ بَعْدِهِ بِالرُّسُلِ»، أما في هود (١١٠) وفصلت (٤٥) فجاءت «فَاخْتُلِفَ فِيهِ ۚ وَلَوْلَا كَلِمَةٌ سَبَقَتْ مِنْ رَبِّكَ...».',
      'Dalam Al-Baqarah: 87 disambung dengan "wa qaffaina min ba‘dihi bir-rusul", manakala dalam Hud: 110 dan Fussilat: 45 disambung dengan "fakhtulifa fih".',
      'Dans Al-Baqara (2:87), le verset se poursuit par l’envoi successif des messagers ; dans Houd (11:110) et Foussilat (41:45), il est suivi de la divergence à son sujet.',
      'E Al-Baqara (2:87) jokki e «wa qaffaynaa min ba‘dihi bir-rusul»; e Huud (11:110) e Fussilat (41:45) jokki e «fakhtulifa fiih».',
      'ในอัลบะเกาะเราะฮ์ 2:87 ต่อด้วย "วะก็อฟฟัยนาฯ" ส่วนในฮูด 11:110 และฟุศศิลัต 41:45 ต่อด้วย "ฟัคตุลิฟะ ฟีฮิ"',
      'Sa Al-Baqarah 2:87 ay nagpapatuloy sa pagpapadala ng mga sugo; sa Hud 11:110 at Fussilat 41:45 ay sa pagkakaiba-iba tungkol dito.',
      '2:87では「その後に使徒たちを続けた」、11:110と41:45では「それについて意見が分かれた」と続きます。',
      '《黄牛》2:87 接“继而派遣众使者”；而《呼德》11:110 与《奉详细说明》41:45 则接“众人对它产生了分歧”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 87,
        verseText:
          'وَلَقَدْ آتَيْنَا مُوسَى الْكِتَابَ وَقَفَّيْنَا مِنْ بَعْدِهِ بِالرُّسُلِ وَآتَيْنَا عِيسَى ابْنَ مَرْيَمَ الْبَيِّنَاتِ',
      },
      {
        surahId: 11,
        ayahNumber: 110,
        verseText:
          'وَلَقَدْ آتَيْنَا مُوسَى الْكِتَابَ فَاخْتُلِفَ فِيهِ ۚ وَلَوْلَا كَلِمَةٌ سَبَقَتْ مِنْ رَبِّكَ لَقُضِيَ بَيْنَهُمْ',
      },
      {
        surahId: 41,
        ayahNumber: 45,
        verseText:
          'وَلَقَدْ آتَيْنَا مُوسَى الْكِتَابَ فَاخْتُلِفَ فِيهِ ۗ وَلَوْلَا كَلِمَةٌ سَبَقَتْ مِنْ رَبِّكَ لَقُضِيَ بَيْنَهُمْ',
      },
    ],
  },
  {
    id: 'tilka-ummatun-qad-khalat',
    arabicCue: 'تِلْكَ أُمَّةٌ قَدْ خَلَتْ (البقرة ١٣٤ و ١٤١)',
    notes: l10n(
      'Ayat 134 dan 141 di QS. Al-Baqarah berbunyi identik: "تِلْكَ أُمَّةٌ قَدْ خَلَتْ ۖ لَهَا مَا كَسَبَتْ وَلَكُمْ مَا كَسَبْتُمْ ۖ وَلَا تُسْأَلُونَ عَمَّا كَانُوا يَعْمَلُونَ". Ayat 134 menutup kisah wasiat Nabi Ya‘qub, sedangkan ayat 141 menutup sanggahan atas ahli kitab terkait Nabi Ibrahim & anak cucunya.',
      'Al-Baqarah 2:134 and 2:141 are word-for-word identical. 2:134 concludes Jacob’s testament, whereas 2:141 concludes the refutation regarding Abraham and his descendants.',
      'تتطابق الآيتان (١٣٤) و(١٤١) من سورة البقرة حرفياً: الآية (١٣٤) بعد وصية يعقوب لبنيه، والآية (١٤١) بعد مجادلة أهل الكتاب في ملة إبراهيم وإسماعيل وإسحاق ويعقوب.',
      'Ayat 134 dan 141 Al-Baqarah sama secara lafaz: ayat 134 selepas wasiat Nabi Ya‘qub, manakala ayat 141 selepas hujah tentang Nabi Ibrahim dan keturunannya.',
      'Al-Baqara 2:134 et 2:141 sont rigoureusement identiques : 2:134 conclut le testament de Jacob, tandis que 2:141 conclut l’argument sur Abraham et sa descendance.',
      'Aaya 134 e 141 e Al-Baqara ina nanndi fokkit: 134 woni caggal wasiyaaji Ya‘quub, 141 woni caggal haala Ibraahiim e taaniraaɓe mum.',
      '2:134 และ 2:141 เหมือนกันทุกประการ: 2:134 ปิดท้ายคำสั่งเสียของท่านยะอ์กูบ ส่วน 2:141 ปิดท้ายการโต้ตอบเรื่องท่านอิบรอฮีมและลูกหลาน',
      'Magkatulad ang 2:134 at 2:141: ang 2:134 ay pagkatapos ng habilin ni Jacob, at ang 2:141 ay pagkatapos ng paliwanag tungkol kay Abraham.',
      '2:134と2:141は同一文言ですが、2:134はヤコブの遺言の結び、2:141はアブラハム一族に関する議論の結びです。',
      '2:134 与 2:141 字句完全相同：2:134 承接叶尔孤白的遗嘱，2:141 承接关于易卜拉欣及其后裔的辩驳。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 134,
        verseText:
          'تِلْكَ أُمَّةٌ قَدْ خَلَتْ ۖ لَهَا مَا كَسَبَتْ وَلَكُمْ مَا كَسَبْتُمْ ۖ وَلَا تُسْأَلُونَ عَمَّا كَانُوا يَعْمَلُونَ',
      },
      {
        surahId: 2,
        ayahNumber: 141,
        verseText:
          'تِلْكَ أُمَّةٌ قَدْ خَلَتْ ۖ لَهَا مَا كَسَبَتْ وَلَكُمْ مَا كَسَبْتُمْ ۖ وَلَا تُسْأَلُونَ عَمَّا كَانُوا يَعْمَلُونَ',
      },
    ],
  },
  {
    id: 'qulu-amanna-vs-qul-amanna',
    arabicCue: 'البقرة (١٣٦): «قُولُوا آمَنَّا... وَمَا أُوتِيَ... إِلَيْنَا» | آل عمران (٨٤): «قُلْ آمَنَّا... وَمَا أُنْزِلَ... عَلَيْنَا»',
    notes: l10n(
      'Pembeda penting Al-Baqarah: 136 vs Ali ‘Imran: 84: (1) Baqarah jamak "قُولُوا... إِلَيْنَا... وَمَا أُوتِيَ مُوسَىٰ وَعِيسَىٰ وَمَا أُوتِيَ النَّبِيُّونَ", (2) Ali ‘Imran tunggal "قُلْ... عَلَيْنَا... وَمَا أُوتِيَ مُوسَىٰ وَعِيسَىٰ وَالنَّبِيُّونَ" (tanpa pengulangan "وَمَا أُوتِيَ"), lalu ditutup "فَنَحْنُ لَهُ مُسْلِمُونَ" vs "وَنَحْنُ لَهُ مُسْلِمُونَ".',
      'Crucial shifts between Al-Baqarah 2:136 and Ali ‘Imran 3:84: (1) "Qulu... ilayna" (plural) vs "Qul... ‘alayna" (singular); (2) "wa ma utiya an-nabiyyun" (repeated verb) vs "wan-nabiyyun" (concise); (3) ending "wa nahnu lahu muslimun" in both after "Rabbuhum".',
      'أهم الفروق بين البقرة (١٣٦) وآل عمران (٨٤): ١) في البقرة «قُولُوا... وَمَا أُنْزِلَ إِلَيْنَا»، وفي آل عمران «قُلْ... وَمَا أُنْزِلَ عَلَيْنَا». ٢) في البقرة «وَمَا أُوتِيَ مُوسَىٰ وَعِيسَىٰ وَمَا أُوتِيَ النَّبِيُّونَ» بتكرار «وَمَا أُوتِيَ»، وفي آل عمران بدون تكرارها: «وَعِيسَىٰ وَالنَّبِيُّونَ».',
      'Bezakan Al-Baqarah: 136 ("Qulu... ilayna... wa ma utiya an-nabiyyun") dengan Ali ‘Imran: 84 ("Qul... ‘alayna... wan-nabiyyun").',
      'Différences notables entre 2:136 et 3:84 : « Qoulou… ilayna » et la répétition de « wa ma outiya » dans Al-Baqara, contre « Qoul… ‘alayna » et la forme concise dans Al-Imran.',
      'Ceertugol teeŋtungol hakkunde 2:136 e 3:84: e Al-Baqara «Quuluu… ilaynaa» e «wa maa uutiya an-nabiyyuun»; e Aali Imraan «Qul… ‘alaynaa» e «wan-nabiyyuun».',
      'จุดต่างสำคัญระหว่าง 2:136 และ 3:84: 2:136 ใช้ "กูลู... อิลัยนา..." และซ้ำคำว่า "วะมาอูติยะ อันนะบียูน" ส่วน 3:84 ใช้ "กุล... อะลัยนา..." และกระชับเป็น "วันนะบียูน"',
      'Mga pagkakaiba ng 2:136 at 3:84: "Qulu... ilayna" at inulit ang "wa ma utiya" sa 2:136, samantalang "Qul... ‘alayna" at pinaikli sa 3:84.',
      '2:136（複数命令「言え」・ilayna・wa ma utiyaの反復）と3:84（単数命令「言え」・‘alayna・省略形）の対比が要点です。',
      '2:136 与 3:84 的三处细节区别：2:136 为复数“你们说(Qulu)…降示我们(ilayna)”且重复“wa ma utiya”；3:84 为单数“你说(Qul)…降示我们(‘alayna)”且简略为“wan-nabiyyun”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 136,
        verseText:
          'قُولُوا آمَنَّا بِاللَّهِ وَمَا أُنْزِلَ إِلَيْنَا وَمَا أُنْزِلَ إِلَىٰ إِبْرَاهِيمَ... وَمَا أُوتِيَ مُوسَىٰ وَعِيسَىٰ وَمَا أُوتِيَ النَّبِيُّونَ مِنْ رَبِّهِمْ',
      },
      {
        surahId: 3,
        ayahNumber: 84,
        verseText:
          'قُلْ آمَنَّا بِاللَّهِ وَمَا أُنْزِلَ عَلَيْنَا وَمَا أُنْزِلَ عَلَىٰ إِبْرَاهِيمَ... وَمَا أُوتِيَ مُوسَىٰ وَعِيسَىٰ وَالنَّبِيُّونَ مِنْ رَبِّهِمْ',
      },
    ],
  },
  {
    id: 'allahu-la-ilaha-illa-huwal-hayyul-qayyum',
    arabicCue: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ (البقرة ٢٥٥ · آل عمران ٢)',
    notes: l10n(
      'Pembuka Ayat Kursi (Al-Baqarah: 255) dan QS. Ali ‘Imran: 2 sama persis: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ". Di Al-Baqarah disambung "لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ", sedangkan di Ali ‘Imran disambung "نَزَّلَ عَلَيْكَ الْكِتَابَ بِالْحَقِّ". Juga bandingkan Ta-Ha: 111 ("وَعَنَتِ الْوُجُوهُ لِلْحَيِّ الْقَيُّومِ").',
      'Both Al-Baqarah 2:255 (Ayat al-Kursi) and Ali ‘Imran 3:2 open with "Allahu la ilaha illa Huwal-Hayyul-Qayyum". 2:255 continues with "la ta’khudhuhu sinatun wa la nawm", while 3:2 continues with "nazzala ‘alaykal-kitaba bil-haqq".',
      'تشترك آية الكرسي (البقرة ٢٥٥) وأول آل عمران (٢) في المطلع: «اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ»، ثم في البقرة «لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ»، وفي آل عمران «نَزَّلَ عَلَيْكَ الْكِتَابَ بِالْحَقِّ».',
      'Ayat Kursi (Al-Baqarah: 255) dan Ali ‘Imran: 2 berkongsi pembuka yang sama. Al-Baqarah: 255 bersambung "la ta’khudhuhu sinatun...", manakala Ali ‘Imran: 2 bersambung "nazzala ‘alaykal-kitab...".',
      'Le verset du Trône (2:255) et Al-Imran (3:2) commencent à l’identique : 2:255 poursuit sur l’absence de somnolence, 3:2 sur la révélation du Livre.',
      'Aayatu Kursiyyi (2:255) e Aali Imraan (3:2) ina udditira gootum; 2:255 jokki e «laa ta’khudhuhu sinatun...», 3:2 jokki e «nazzala ‘alaykal-kitaab...».',
      'อายะตุลกุรซีย์ (2:255) และอาลิอิมรอน (3:2) ขึ้นต้นเหมือนกัน แต่ 2:255 ต่อด้วย "ลาตะอ์คุซุฮู สินะตุนฯ" ส่วน 3:2 ต่อด้วย "นัซซะละ อะลัยกัลกิตาบฯ"',
      'Pareho ang panimula ng Ayat al-Kursi (2:255) at Ali ‘Imran (3:2), ngunit nag-iiba agad sa kasunod na parirala.',
      'アーヤトゥル・クルスィー（2:255）とアル・イムラーン（3:2）は冒頭が同一で、2:255は「眠気も眠りも…」、3:2は「真理をもって啓典を下された…」に続きます。',
      '《宝座节》(2:255) 与《仪姆兰的家属》(3:2) 开头完全相同，前者接“盹睡和睡眠都不能侵犯他”，后者接“他降示你包含真理的经典”。'
    ),
    verses: [
      {
        surahId: 2,
        ayahNumber: 255,
        verseText:
          'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
      },
      {
        surahId: 3,
        ayahNumber: 2,
        verseText:
          'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۝ نَزَّلَ عَلَيْكَ الْكِتَابَ بِالْحَقِّ',
      },
      {
        surahId: 20,
        ayahNumber: 111,
        verseText:
          'وَعَنَتِ الْوُجُوهُ لِلْحَيِّ الْقَيُّومِ ۖ وَقَدْ خَابَ مَنْ حَمَلَ ظُلْمًا',
      },
    ],
  },
  {
    id: 'idh-qalallahu-ya-isa',
    arabicCue: 'آل عمران (٥٥): «إِذْ قَالَ اللَّهُ يَا عِيسَىٰ إِنِّي مُتَوَفِّيكَ» | المائدة (١١٠): «اذْكُرْ نِعْمَتِي»',
    notes: l10n(
      'Seruan Allah kepada Nabi ‘Isa hadir pada Ali ‘Imran: 55 ("إِذْ قَالَ اللَّهُ يَا عِيسَىٰ إِنِّي مُتَوَفِّيكَ وَرَافِعُكَ إِلَيَّ") dan Al-Ma’idah: 110 & 116 ("إِذْ قَالَ اللَّهُ يَا عِيسَى ابْنَ مَرْيَمَ اذْكُرْ نِعْمَتِي..."). Di Ali ‘Imran tidak menyebut "ابْنَ مَرْيَمَ" karena konteks sebelumnya langsung membicarakan kelahiran & mukjizat ‘Isa.',
      'Compare Ali ‘Imran 3:55 ("Idh qalallahu ya ‘Isa inni mutawaffika...") with Al-Ma’idah 5:110 ("ya ‘Isabna Maryamadhkur ni‘mati..."). Ali ‘Imran omits "ibna Maryam" here.',
      'في آل عمران (٥٥): «إِذْ قَالَ اللَّهُ يَا عِيسَىٰ إِنِّي مُتَوَفِّيكَ» بدون «ابْنَ مَرْيَمَ»، وفي المائدة (١١٠) و(١١٦): «يَا عِيسَى ابْنَ مَرْيَمَ».',
      'Bezakan Ali ‘Imran: 55 ("ya ‘Isa inni mutawaffika" tanpa "ibna Maryam") dengan Al-Ma’idah: 110 & 116 ("ya ‘Isabna Maryam").',
      'Al-Imran 3:55 emploie « ya ‘Isa » sans « ibna Maryam », tandis qu’Al-Ma’idah 5:110 et 5:116 ajoutent « fils de Marie ».',
      'Aali Imraan 3:55 ina wiyee «yaa ‘Iisaa» tawa «ibna Maryam» alaa; Al-Maa’idah 5:110 e 116 ina wiyee «yaa ‘Iisabna Maryam».',
      'อาลิอิมรอน 3:55 เรียก "ยาอีซา" (ไม่มี อิบนัมัรยัม) ส่วนอัลมาอิดะฮ์ 5:110 และ 116 เรียก "ยาอีซับนะ มัรยัม"',
      'Sa Ali ‘Imran 3:55 ay "ya ‘Isa" lamang (walang "ibna Maryam"), samantalang sa Al-Ma’idah 5:110 at 116 ay may "ibna Maryam".',
      '3:55は「ヤー・イーサー（イブン・マルヤムなし）」、5:110と5:116は「ヤー・イーサブナ・マルヤム」と表現されます。',
      '《仪姆兰》3:55 称“尔撒啊”（无“麦尔彦之子”），而《筵席》5:110 与 5:116 则称“麦尔彦之子尔撒啊”。'
    ),
    verses: [
      {
        surahId: 3,
        ayahNumber: 55,
        verseText:
          'إِذْ قَالَ اللَّهُ يَا عِيسَىٰ إِنِّي مُتَوَفِّيكَ وَرَافِعُكَ إِلَيَّ وَمُطَهِّرُكَ مِنَ الَّذِينَ كَفَرُوا',
      },
      {
        surahId: 5,
        ayahNumber: 110,
        verseText:
          'إِذْ قَالَ اللَّهُ يَا عِيسَى ابْنَ مَرْيَمَ اذْكُرْ نِعْمَتِي عَلَيْكَ وَعَلَىٰ وَالِدَتِكَ',
      },
      {
        surahId: 5,
        ayahNumber: 116,
        verseText:
          'وَإِذْ قَالَ اللَّهُ يَا عِيسَى ابْنَ مَرْيَمَ أَأَنْتَ قُلْتَ لِلنَّاسِ اتَّخِذُونِي وَأُمِّيَ إِلَٰهَيْنِ',
      },
    ],
  },
  {
    id: 'sariu-vs-sabiqu',
    arabicCue: 'آل عمران (١٣٣): «وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ...» | الحديد (٢١): «سَابِقُوا إِلَىٰ مَغْفِرَةٍ...»',
    notes: l10n(
      'Pembeda terkenal antara Ali ‘Imran: 133 dan Al-Hadid: 21: Di Ali ‘Imran menggunakan "وَسَارِعُوا" (dengan waw, dan "عَرْضُهَا السَّمَاوَاتُ وَالْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ"), sedangkan di Al-Hadid menggunakan "سَابِقُوا" (tanpa waw, dan "كَـعَرْضِ السَّمَاءِ وَالْأَرْضِ أُعِدَّتْ لِلَّذِينَ آمَنُوا").',
      'Famous pair: Ali ‘Imran 3:133 starts with "Wa sari‘u..." (with waw) and "‘arduha as-samawatu wal-ard u‘iddat lil-muttaqin", while Al-Hadid 57:21 starts with "Sabiqu..." (no waw) and "ka-‘ardi as-sama’i (singular) wal-ard u‘iddat lilladhina amanu".',
      'موضع مشهور في الجدول الذهبي: في آل عمران (١٣٣) «وَسَارِعُوا» بالواو و«السَّمَاوَاتُ» بالجمع و«أُعِدَّتْ لِلْمُتَّقِينَ»، وفي الحديد (٢١) «سَابِقُوا» بدون واو و«كَـعَرْضِ السَّمَاءِ» بالإفراد و«أُعِدَّتْ لِلَّذِينَ آمَنُوا...».',
      'Pasangan masyhur: Ali ‘Imran 3:133 ("Wa sari‘u... as-samawatu... lil-muttaqin") berbeza dengan Al-Hadid 57:21 ("Sabiqu... ka-‘ardi as-sama’i... lilladhina amanu").',
      'Paire célèbre : 3:133 (« Wa sari‘ou… les cieux… pour les pieux ») face à 57:21 (« Sabiqou… comme la largeur du ciel… pour ceux qui croient »).',
      'Caftiɗol lollungol: Aali Imraan 3:133 («Wa saari‘uu… as-samaawaatu… lil-muttaqiin») e Al-Hadiid 57:21 («Saabiquu… ka-‘arɗi as-samaa’i… lilladhiina aamanuu»).',
      'คู่เทียบชื่อดัง: อาลิอิมรอน 3:133 ใช้ "วะสาริอู... อัสสะมาวาตุ (พหูพจน์)... ลิลมุตตะกีน" ส่วนอัลฮะดีด 57:21 ใช้ "สาบิกู... กะอัรฎิสสะมาอิ (เอกพจน์)... ลิลละซีนะอามะนู"',
      'Sikat na pares: Ali ‘Imran 3:133 ("Wa sari‘u... as-samawatu... lil-muttaqin") vs Al-Hadid 57:21 ("Sabiqu... as-sama’i... lilladhina amanu").',
      '有名なたぐい：3:133は「ワ・サーリウー」「複数の天」「敬虔な者のため」、57:21は「サービクー（ワーウなし）」「単数の天」「信仰する者のため」です。',
      '经典对比：《仪姆兰》3:133 作“你们应当争先（Wa sari‘u）…天地（复数）…为敬畏者预备”；《铁》57:21 作“你们应当竞赛（Sabiqu）…天地（单数）…为信道者预备”。'
    ),
    verses: [
      {
        surahId: 3,
        ayahNumber: 133,
        verseText:
          'وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِنْ رَبِّكُمْ وَجَنَّةٍ عَرْضُهَا السَّمَاوَاتُ وَالْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ',
      },
      {
        surahId: 57,
        ayahNumber: 21,
        verseText:
          'سَابِقُوا إِلَىٰ مَغْفِرَةٍ مِنْ رَبِّكُمْ وَجَنَّةٍ عَرْضُهَا كَعَرْضِ السَّمَاءِ وَالْأَرْضِ أُعِدَّتْ لِلَّذِينَ آمَنُوا بِاللَّهِ وَرُسُلِهِ',
      },
    ],
  },
  {
    id: 'kullu-nafsin-dhaiqatul-mawt',
    arabicCue: 'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ (آل عمران ١٨٥ · الأنبياء ٣٥ · العنكبوت ٥٧)',
    notes: l10n(
      'Tiga tempat lafaz "كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ": (1) Ali ‘Imran: 185 bersambung "وَإِنَّمَا تُوَفَّوْنَ أُجُورَكُمْ يَوْمَ الْقِيَامَةِ", (2) Al-Anbiya: 35 bersambung "وَنَبْلُوكُمْ بِالشَّرِّ وَالْخَيْرِ فِتْنَةً", (3) Al-‘Ankabut: 57 langsung ditutup "ثُمَّ إِلَيْنَا تُرْجَعُونَ".',
      'Three occurrences of "Every soul will taste death": Ali ‘Imran 3:185 ("you will only be given your full compensation on the Day of Resurrection"), Al-Anbiya 21:35 ("We test you with evil and with good as trial"), and Al-‘Ankabut 29:57 ("then to Us you will be returned").',
      'وردت «كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ» في ثلاثة مواضع: في آل عمران (١٨٥) «وَإِنَّمَا تُوَفَّوْنَ أُجُورَكُمْ...»، وفي الأنبياء (٣٥) «وَنَبْلُوكُمْ بِالشَّرِّ وَالْخَيْرِ فِتْنَةً»، وفي العنكبوت (٥٧) «ثُمَّ إِلَيْنَا تُرْجَعُونَ».',
      'Tiga tempat "Kullu nafsin dza’iqatul mawt": Ali ‘Imran 3:185 ("wa innama tuwaffawna ujurakum..."), Al-Anbiya 21:35 ("wa nablukum bish-sharri wal-khairi..."), dan Al-‘Ankabut 29:57 ("thumma ilayna turja‘un").',
      'Trois occurrences : 3:185 (pleine rétribution au Jour de la Résurrection), 21:35 (épreuve par le mal et le bien) et 29:57 (puis vers Nous vous serez ramenés).',
      'Nokkuuji tati: 3:185 «wa innamaa tuwaffawna ujuurakum», 21:35 «wa nabluukum bish-sharri wal-khayr», e 29:57 «thumma ilaynaa turja‘uun».',
      'ปรากฏ 3 แห่ง: 3:185 (รางวัลตอบแทนในวันกิยามะฮ์), 21:35 (ทดสอบด้วยความชั่วและความดี), 29:57 (แล้วพวกเจ้าจะถูกนำกลับมายังเรา)',
      'Tatlong ulit: 3:185 (ganap na gantimpala), 21:35 (pagsubok sa masama at mabuti), at 29:57 (sa Amin kayo ibabalik).',
      '3箇所に登場：3:185（復活の日の報奨）、21:35（善悪による試練）、29:57（われのもとへ帰される）。',
      '三处出现“凡有血气者，都要尝死的滋味”：3:185 接“复活日你们才得享受完全的报酬”；21:35 接“我以祸福考验你们”；29:57 直接接“然后你们只被召归我”。'
    ),
    verses: [
      {
        surahId: 3,
        ayahNumber: 185,
        verseText:
          'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ ۗ وَإِنَّمَا تُوَفَّوْنَ أُجُورَكُمْ يَوْمَ الْقِيَامَةِ',
      },
      {
        surahId: 21,
        ayahNumber: 35,
        verseText:
          'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ ۗ وَنَبْلُوكُمْ بِالشَّرِّ وَالْخَيْرِ فِتْنَةً ۖ وَإِلَيْنَا تُرْجَعُونَ',
      },
      {
        surahId: 29,
        ayahNumber: 57,
        verseText: 'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ ۖ ثُمَّ إِلَيْنَا تُرْجَعُونَ',
      },
    ],
  },
  {
    id: 'innallaha-la-yaghfiru-shirk',
    arabicCue: 'النساء (٤٨): «افْتَرَىٰ إِثْمًا عَظِيمًا» · (١١٦): «ضَلَّ ضَلَالًا بَعِيدًا»',
    notes: l10n(
      'Dua ayat An-Nisa ini hanya berbeda penutupnya: An-Nisa: 48 ditutup "فَقَدِ افْتَرَىٰ إِثْمًا عَظِيمًا" (setelah ayat ahli kitab), sedangkan An-Nisa: 116 ditutup "فَقَدْ ضَلَّ ضَلَالًا بَعِيدًا" (setelah menyinggung penyembahan berhala/setan).',
      'An-Nisa 4:48 and 4:116 begin identically ("Innallaha la yaghfiru an yushraka bihi...") and differ only at the end: 4:48 ends with "faqad iftara ithman ‘azima", whereas 4:116 ends with "faqad dalla dalalan ba‘ida".',
      'آيتا النساء (٤٨) و(١١٦) مطلعهما واحد: «إِنَّ اللَّهَ لَا يَغْفِرُ أَنْ يُشْرَكَ بِهِ...»، والفاصلة في (٤٨) «فَقَدِ افْتَرَىٰ إِثْمًا عَظِيمًا»، وفي (١١٦) «فَقَدْ ضَلَّ ضَلَالًا بَعِيدًا».',
      'An-Nisa: 48 berakhir "faqad iftara ithman ‘azima", manakala An-Nisa: 116 berakhir "faqad dalla dalalan ba‘ida".',
      'An-Nisa 4:48 et 4:116 ne diffèrent qu’à la clausule : « un péché énorme » (4:48) contre « un égarement lointain » (4:116).',
      'An-Nisaa 4:48 timmiri «iftaraa ithman ‘aziimaa», 4:116 timmiri «ɗalla ɗalaalan ba‘iidaa».',
      'อันนิสาอ์ 4:48 ลงท้าย "อิฟตะรอ อิษมัน อะซีมา" ส่วน 4:116 ลงท้าย "ฎ็อลละ เฎาะลาลัน บะอีดา"',
      'Nagkaiba lamang ang dulo ng 4:48 ("iftara ithman ‘azima") at 4:116 ("dalla dalalan ba‘ida").',
      '4:48と4:116は末尾のみ異なります：4:48は「大罪を捏造した」、4:116は「遠く迷った」。',
      '4:48 与 4:116 仅结尾不同：4:48 作“他确已捏造大罪”，4:116 作“他确已深深地迷误了”。'
    ),
    verses: [
      {
        surahId: 4,
        ayahNumber: 48,
        verseText:
          'إِنَّ اللَّهَ لَا يَغْفِرُ أَنْ يُشْرَكَ بِهِ وَيَغْفِرُ مَا دُونَ ذَٰلِكَ لِمَنْ يَشَاءُ ۚ وَمَنْ يُشْرِكْ بِاللَّهِ فَقَدِ افْتَرَىٰ إِثْمًا عَظِيمًا',
      },
      {
        surahId: 4,
        ayahNumber: 116,
        verseText:
          'إِنَّ اللَّهَ لَا يَغْفِرُ أَنْ يُشْرَكَ بِهِ وَيَغْفِرُ مَا دُونَ ذَٰلِكَ لِمَنْ يَشَاءُ ۚ وَمَنْ يُشْرِكْ بِاللَّهِ فَقَدْ ضَلَّ ضَلَالًا بَعِيدًا',
      },
    ],
  },
  {
    id: 'wama-al-hayatud-dunya',
    arabicCue: 'الأنعام (٣٢): «إِلَّا لَعِبٌ وَلَهْوٌ» · العنكبوت (٦٤): «إِلَّا لَهْوٌ وَلَعِبٌ»',
    notes: l10n(
      'Urutan "la‘ib" & "lahw": Di Al-An‘am: 32 dan Muhammad: 36 didahulukan "لَعِبٌ وَلَهْوٌ" (dan Al-Hadid: 20 juga "لَعِبٌ وَلَهْوٌ"), sedangkan di Al-‘Ankabut: 64 terbalik menjadi "لَهْوٌ وَلَعِبٌ" (hanya satu tempat ini saja di Al-Qur’an!).',
      'Order of "play and amusement": Al-An‘am 6:32, Muhammad 47:36, and Al-Hadid 57:20 put "la‘ibun wa lahwun" first, whereas Al-‘Ankabut 29:64 is the sole verse reversing it to "lahwun wa la‘ibun".',
      'قاعدة ذهبية: في كل القرآن يتقدم «اللَّعِب» على «اللَّهْو» (الأنعام ٣٢، محمد ٣٦، الحديد ٢٠)، إلا في موضع واحد بالعنكبوت (٦٤) فتقدم «اللَّهْو» على «اللَّعِب»: «لَهْوٌ وَلَعِبٌ».',
      'Kaedah penting: Al-An‘am: 32, Muhammad: 36, dan Al-Hadid: 20 mendahulukan "la‘ibun wa lahwun", hanya Al-‘Ankabut: 64 sahaja mendahulukan "lahwun wa la‘ibun".',
      'Règle d’or : le jeu (la‘ib) précède le divertissement (lahw) partout (6:32, 47:36, 57:20) sauf dans Al-‘Ankabout (29:64) qui inverse en « lahwun wa la‘ibun ».',
      'Kuugal kaŋŋe: e nokkuuji fof «la‘ibun wa lahwun» woni adii (6:32, 47:36, 57:20), so wonaa Al-‘Ankabuut 29:64 tan waylii «lahwun wa la‘ibun».',
      'หลักจำทองคำ: ทุกที่ในอัลกุรอานคำว่า "ละอิบ" มาก่อน "ละฮ์วุน" ยกเว้นที่เดียวในอัลอันกะบูต 29:64 ที่สลับเป็น "ละฮ์วุน วะ ละอิบุน"',
      'Gintong tuntunin: nauuna ang "la‘ib" sa "lahw" sa 6:32, 47:36, at 57:20; tanging sa Al-‘Ankabut 29:64 lang nauuna ang "lahw".',
      '6:32・47:36・57:20ではすべて「遊び(la‘ib)と慰み(lahw)」の順ですが、蜘蛛章29:64のみ「慰みと遊び」の逆順になります。',
      '黄金规律：6:32、47:36、57:20 皆先言“游戏(la‘ib)”后言“娱乐(lahw)”，唯独《蜘蛛》29:64 倒序作“娱乐与游戏”。'
    ),
    verses: [
      {
        surahId: 6,
        ayahNumber: 32,
        verseText:
          'وَمَا الْحَيَاةُ الدُّنْيَا إِلَّا لَعِبٌ وَلَهْوٌ ۖ وَلَلدَّارُ الْآخِرَةُ خَيْرٌ لِلَّذِينَ يَتَّقُونَ',
      },
      {
        surahId: 29,
        ayahNumber: 64,
        verseText:
          'وَمَا هَٰذِهِ الْحَيَاةُ الدُّنْيَا إِلَّا لَهْوٌ وَلَعِبٌ ۚ وَإِنَّ الدَّارَ الْآخِرَةَ لَهِيَ الْحَيَوَانُ',
      },
      {
        surahId: 47,
        ayahNumber: 36,
        verseText: 'إِنَّمَا الْحَيَاةُ الدُّنْيَا لَعِبٌ وَلَهْوٌ',
      },
    ],
  },
  {
    id: 'katalika-ahya-nafsihi-al-mulk',
    arabicCue: 'الملك (١٩) «مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ» · النحل (٧٩) «مَا يُمْسِكُهُنَّ إِلَّا اللَّهُ»',
    notes: l10n(
      'Ayat tentang burung di langit: Di Surat Al-Mulk (yang penuh penyebutan nama Ar-Rahman), ayat 19 ditutup "مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ". Sedangkan di Surat An-Nahl: 79 ditutup "مَا يُمْسِكُهُنَّ إِلَّا اللَّهُ".',
      'Holding the birds in flight: An-Nahl 16:79 uses the name "Allah" ("ma yumsikuhunna illallah"), whereas Al-Mulk 67:19 matches the surah’s frequent "Ar-Rahman" motif ("ma yumsikuhunna illar-Rahman").',
      'في النحل (٧٩): «مَا يُمْسِكُهُنَّ إِلَّا اللَّهُ»، وفي سورة الملك (١٩): «مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ»؛ لمناسبة كثرة ذكر اسم «الرحمن» في سورة الملك (٤ مرات).',
      'Dalam An-Nahl: 79 disebut "illa Allah", manakala dalam Al-Mulk: 19 disebut "illar-Rahman" seiring tema Ar-Rahman dalam surah Al-Mulk.',
      'An-Nahl (16:79) dit « illallah », tandis qu’Al-Mulk (67:19) emploie « illar-Rahman » en harmonie avec le nom Ar-Rahman récurrent dans cette sourate.',
      'E An-Nahl 16:79 ko «illallaah», kono e Al-Mulk 67:19 ko «illar-Rahmaan» sabu innde Ar-Rahmaan heewi e Al-Mulk.',
      'ในอันนะห์ลุ 16:79 ใช้พระนาม "อัลลอฮ์" ส่วนในอัลมุลก์ 67:19 ใช้พระนาม "อัรเราะห์มาน" ให้สอดคล้องกับการเอ่ยนามอัรเราะห์มานตลอดซูเราะฮ์',
      'Sa An-Nahl 16:79 ay "illallah", samantalang sa Al-Mulk 67:19 ay "illar-Rahman" na akma sa tema ng Al-Mulk.',
      '16:79では「アッラー（illallah）」、67:19では同章で繰り返される御名に合わせて「慈悲あまねく御方（illar-Rahman）」となっています。',
      '《蜜蜂》16:79 作“除真主外（illallah）”，而《国权》67:19 与本章四次提到的尊名呼应，作“除至仁主外（illar-Rahman）”。'
    ),
    verses: [
      {
        surahId: 67,
        ayahNumber: 19,
        verseText:
          'أَوَلَمْ يَرَوْا إِلَى الطَّيْرِ فَوْقَهُمْ صَافَّاتٍ وَيَقْبِضْنَ ۚ مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ ۚ إِنَّهُ بِكُلِّ شَيْءٍ بَصِيرٌ',
      },
      {
        surahId: 16,
        ayahNumber: 79,
        verseText:
          'أَلَمْ يَرَوْا إِلَى الطَّيْرِ مُسَخَّرَاتٍ فِي جَوِّ السَّمَاءِ مَا يُمْسِكُهُنَّ إِلَّا اللَّهُ',
      },
    ],
  },
  {
    id: 'kullu-man-alayha-vs-infitar-inshiqaq',
    arabicCue: 'الانفطار (١٣–١٤) «إِنَّ الْأَبْرَارَ... وَإِنَّ الْفُجَّارَ» · المطففين (١٨، ٧) «كَلَّا إِنَّ كِتَابَ...»',
    notes: l10n(
      'Di Juz 30, ayat tentang Abrar & Fujjar hadir berdekatan pada Al-Infitar (13–14) langsung dengan "إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ ۝ وَإِنَّ الْفُجَّارَ لَفِي جَحِيمٍ", sedangkan di Al-Mutaffifin dimulai "كَلَّا إِنَّ كِتَابَ الْفُجَّارِ لَفِي سِجِّينٍ" (7) dan "كَلَّا إِنَّ كِتَابَ الْأَبْرَارِ لَفِي عِلِّيِّينَ" (18), lalu (22) "إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ".',
      'In Juz 30: Al-Infitar 82:13–14 places "Innal-abrara lafi na‘im" directly before "wa innal-fujjara lafi jahim". Al-Mutaffifin adds "kalla inna kitaba..." (v. 7 & v. 18) and repeats "Innal-abrara lafi na‘im" at v. 22 followed by "‘Alal-ara’iki yanzurun".',
      'في الانفطار (١٣–١٤): «إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ ۝ وَإِنَّ الْفُجَّارَ لَفِي جَحِيمٍ»، وفي المطففين (٢٢): «إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ ۝ عَلَى الْأَرَائِكِ يَنْظُرُونَ»؛ فاضبط ما يأتي بعد «لَفِي نَعِيمٍ» في كل سورة.',
      'Dalam Juz 30: Al-Infitar (82:13) selepas "lafi na‘im" diikuti ayat Al-Fujjar, manakala Al-Mutaffifin (83:22) diikuti "‘Alal-ara’iki yanzurun".',
      'Dans le Juz 30 : Al-Infitar (82:13) fait suivre « dans les délices » par le sort des pervers (82:14), tandis qu’Al-Mutaffifin (83:22) poursuit avec « sur des lits d’apparat, ils regardent ».',
      'E Juz 30: caggal «Innal-abraara lafii na‘iim», Al-Infitaar (82:13) jokki e «Wa innal-fujjaar...», kono Al-Mutaffifiin (83:22) jokki e «‘Alal-araa’iki yanzuruun».',
      'ในญุซอ์ 30: อัลอินฟิฏอร 82:13 หลังคำว่า "ละฟีนะอีม" ต่อด้วยเรื่องของคนชั่ว (อัลฟุจญาร) ส่วนอัลมุฏ็อฟฟิฟีน 83:22 ต่อด้วย "อะลัลอะรอิกิ ยันซุรูน"',
      'Sa Juz 30: sa Al-Infitar 82:13 kasunod nito ang tungkol sa mga masasama (82:14), samantalang sa Al-Mutaffifin 83:22 ay "‘Alal-ara’iki yanzurun".',
      '第30ジュズウ：82:13の直後は「不信心者たちの行方（82:14）」ですが、83:22の直後は「寝台の上から眺める（83:23）」に続きます。',
      '第30卷对比：《破裂》82:13“善人必在恩泽中”后接“恶人必在烈火中”，而《称量不公》83:22 后接“他们靠在宝座上观看”。'
    ),
    verses: [
      {
        surahId: 82,
        ayahNumber: 13,
        verseText: 'إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ',
      },
      {
        surahId: 83,
        ayahNumber: 22,
        verseText: 'إِنَّ الْأَبْرَارَ لَفِي نَعِيمٍ',
      },
      {
        surahId: 83,
        ayahNumber: 23,
        verseText: 'عَلَى الْأَرَائِكِ يَنْظُرُونَ',
      },
      {
        surahId: 83,
        ayahNumber: 35,
        verseText: 'عَلَى الْأَرَائِكِ يَنْظُرُونَ',
      },
    ],
  },
  {
    id: 'an-naziat-hal-ataka',
    arabicCue: 'هَلْ أَتَاكَ حَدِيثُ: مُوسَىٰ (النازعات ١٥) · الْغَاشِيَةِ (الغاشية ١) · الْجُنُودِ (البروج ١٧)',
    notes: l10n(
      'Tiga pembuka pertanyaan "هَلْ أَتَاكَ حَدِيثُ..." di Juz 30: An-Nazi‘at: 15 ("حَدِيثُ مُوسَىٰ"), Al-Buruj: 17 ("حَدِيثُ الْجُنُودِ"), dan Al-Ghashiyah: 1 ("حَدِيثُ الْغَاشِيَةِ"). Juga bandingkan Adh-Dhariyat: 24 ("حَدِيثُ ضَيْفِ إِبْرَاهِيمَ").',
      'Four occurrences of "Hal ataka hadithu...": three in Juz 30 — Musa (79:15), Al-Junud (85:17), Al-Ghashiyah (88:1) — plus Ibrahim’s honored guests in Adh-Dhariyat 51:24.',
      'تكررت «هَلْ أَتَاكَ حَدِيثُ...» في جزء عم ثلاث مرات: حديث «مُوسَىٰ» (النازعات ١٥)، وحديث «الْجُنُودِ» (البروج ١٧)، وحديث «الْغَاشِيَةِ» (الغاشية ١)، وفي الذاريات (٢٤): «ضَيْفِ إِبْرَاهِيمَ».',
      'Tiga tempat "Hal ataka hadithu..." dalam Juz 30: Musa (79:15), Al-Junud (85:17), dan Al-Ghashiyah (88:1), serta tetamu Ibrahim dalam Adh-Dhariyat: 24.',
      'Trois occurrences de « Hal ataka hadithou » dans le Juz 30 : Moussa (79:15), Al-Jounoud (85:17) et Al-Ghashiyah (88:1).',
      '«Hal ataaka hadiithu...» e Juz 30 ko laabi tati: Muusaa (79:15), Al-Junuud (85:17), e Al-Ghaashiyah (88:1).',
      'สำนวน "ฮัลอะตากะ ฮะดีษุ..." ในญุซอ์ 30 มี 3 แห่ง: มูซา (79:15), อัลญุนูด (85:17), อัลฆอชิยะฮ์ (88:1)',
      'Tatlong ulit ng "Hal ataka hadithu" sa Juz 30: Musa (79:15), Al-Junud (85:17), at Al-Ghashiyah (88:1).',
      '第30ジュズウの「あなたに…の話は届いたか」の3箇所：モーセ（79:15）、軍勢（85:17）、圧倒する出来事（88:1）。',
      '第30卷三处“难道关于…的消息没有传达到你吗？”：穆萨 (79:15)、大军 (85:17)、大灾 (88:1)。'
    ),
    verses: [
      {
        surahId: 79,
        ayahNumber: 15,
        verseText: 'هَلْ أَتَاكَ حَدِيثُ مُوسَىٰ',
      },
      {
        surahId: 85,
        ayahNumber: 17,
        verseText: 'هَلْ أَتَاكَ حَدِيثُ الْجُنُودِ',
      },
      {
        surahId: 88,
        ayahNumber: 1,
        verseText: 'هَلْ أَتَاكَ حَدِيثُ الْغَاشِيَةِ',
      },
      {
        surahId: 51,
        ayahNumber: 24,
        verseText: 'هَلْ أَتَاكَ حَدِيثُ ضَيْفِ إِبْرَاهِيمَ الْمُكْرَمِينَ',
      },
    ],
  },
  {
    id: 'kalla-law-talamuna-vs-abasa-takathur',
    arabicCue: 'النَّازِعَاتِ (٢٦) «إِنَّ فِي ذَٰلِكَ لَعِبْرَةً» · الغاشية & آل عمران',
    notes: l10n(
      'Seruan penegasan "كَلَّا إِنَّهَا تَذْكِرَةٌ" ada di ‘Abasa: 11 (lalu "فَمَنْ شَاءَ ذَكَرَهُ") dan Al-Muddaththir: 54 ("كَلَّا إِنَّهُ تَذْكِرَةٌ" dengan dhamir mudzakkar "-hu" merujuk Al-Qur’an).',
      'Compare ‘Abasa 80:11 ("Kalla innaha tadhkirah" — feminine pronoun referring to the verses/suhuf) and Al-Muddaththir 74:54 ("Kalla innahu tadhkirah" — masculine pronoun referring to the Qur’an).',
      'الفرق الدقيق: في عبس (١١) «كَلَّا إِنَّهَا تَذْكِرَةٌ» بالتأنيث (عائد على الآيات/السورة)، وفي المدثر (٥٤) «كَلَّا إِنَّهُ تَذْكِرَةٌ» بالتذكير (عائد على القرآن).',
      'Perbezaan halus: ‘Abasa 80:11 memakai "innaha tadhkirah" (mu’annath), sedangkan Al-Muddaththir 74:54 memakai "innahu tadhkirah" (mudhakkar).',
      'Différence subtile : ‘Abasa 80:11 utilise « innaha » (féminin) et Al-Mouddaththir 74:54 utilise « innahou » (masculin).',
      'Ceertugol laaɓtungol: ‘Abasa 80:11 woni «innaha tadhkirah», Al-Muddaththir 74:54 woni «innahu tadhkirah».',
      'จุดต่างละเอียด: อะบะสะ 80:11 ใช้ "อินนะฮา" (เพศหญิง) ส่วนอัลมุดดัษษิร 74:54 ใช้ "อินนะฮู" (เพศชาย)',
      'Pinong pagkakaiba: sa ‘Abasa 80:11 ay "innaha tadhkirah", sa Al-Muddaththir 74:54 ay "innahu tadhkirah".',
      '繊細な違い：80:11は女性形「インナハー」、74:54は男性形「インナフー」を用います。',
      '细微区别：80:11 作阴性代词“innaha tadhkirah”，74:54 作阳性代词“innahu tadhkirah”。'
    ),
    verses: [
      {
        surahId: 80,
        ayahNumber: 11,
        verseText: 'كَلَّا إِنَّهَا تَذْكِرَةٌ',
      },
      {
        surahId: 74,
        ayahNumber: 54,
        verseText: 'كَلَّا إِنَّهُ تَذْكِرَةٌ',
      },
    ],
  },
  {
    id: 'in-huwa-illa-dhikrun-lil-alamin',
    arabicCue: 'إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ (التكوير ٢٧ · ص ٨٧ · يوسف ١٠٤)',
    notes: l10n(
      'Di At-Takwir: 27 ("إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ") diikuti "لِمَنْ شَاءَ مِنْكُمْ أَنْ يَسْتَقِيمَ"; di Al-Qalam: 52 ("وَمَا هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ") menjadi ayat penutup surat; di Sad: 87 dengan "وَلَتَعْلَمُنَّ نَبَأَهُ بَعْدَ حِينٍ".',
      'Compare: At-Takwir 81:27 ("In huwa illa dhikrun lil-‘alamin"), Yusuf 12:104 ("in huwa illa dhikrun lil-‘alamin"), Sad 38:87 ("in huwa illa..."), and Al-Qalam 68:52 ("wa ma huwa illa dhikrun lil-‘alamin").',
      'في يوسف (١٠٤) وص (٨٧) والتكوير (٢٧) جاءت بـ«إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ»، وفي القلم (٥٢) بـ«وَمَا هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ».',
      'Yusuf 12:104, Sad 38:87 dan At-Takwir 81:27 bermula "In huwa illa...", manakala Al-Qalam 68:52 bermula "Wa ma huwa illa...".',
      'Youssouf 12:104, Sad 38:87 et At-Takwir 81:27 commencent par « In houwa illa », alors qu’Al-Qalam 68:52 commence par « Wa ma houwa illa ».',
      'Yuusuf 12:104, Saad 38:87 e At-Takwiir 81:27 udditiri «In huwa illaa», kono Al-Qalam 68:52 udditiri «Wa maa huwa illaa».',
      '12:104, 38:87 และ 81:27 ขึ้นต้นด้วย "อินฮุวะ อิลลา..." ส่วน 68:52 ขึ้นต้นด้วย "วะมาฮุวะ อิลลา..."',
      'Sa 12:104, 38:87 at 81:27 ay "In huwa illa", habang sa 68:52 ay "Wa ma huwa illa".',
      '12:104・38:87・81:27は「イン・フワ・イッラー」、68:52は「ワ・マー・フワ・イッラー」で始まります。',
      '12:104、38:87 与 81:27 作“In huwa illa”，而 68:52 作“Wa ma huwa illa”。'
    ),
    verses: [
      {
        surahId: 81,
        ayahNumber: 27,
        verseText: 'إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ',
      },
      {
        surahId: 68,
        ayahNumber: 52,
        verseText: 'وَمَا هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ',
      },
      {
        surahId: 38,
        ayahNumber: 87,
        verseText: 'إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ',
      },
      {
        surahId: 12,
        ayahNumber: 104,
        verseText: 'وَمَا تَسْأَلُهُمْ عَلَيْهِ مِنْ أَجْرٍ ۚ إِنْ هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ',
      },
    ],
  },
  {
    id: 'ala-israfil-alladhina-amanu-wa-amilu',
    arabicCue: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ (الانشقاق ٢٥ · التين ٦ · العصر ٣)',
    notes: l10n(
      'Pembeda akhir "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ": di Al-Inshiqaq: 25 dan At-Tin: 6 disambung "لَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ" (berakhir dengan -un), sedangkan di Al-‘Asr: 3 disambung "وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ", dan di Fussilat: 8 memakai "لَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ" dengan awal "إِنَّ الَّذِينَ...".',
      'Compare "except those who believe and do righteous deeds": Al-Inshiqaq 84:25 and At-Tin 95:6 both continue identically with "lahum ajrun ghayru mamnun", while Al-‘Asr 103:3 continues with "wa tawasaw bil-haqq...".',
      'تتطابق الفاصلة في الانشقاق (٢٥) والتين (٦): «إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ فَلَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ» (تنبه في التين بزيادة الفاء «فَلَهُمْ» وفي الانشقاق «لَهُمْ» بدون فاء!). وفي العصر (٣) «وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ».',
      'Perhatian halus: Al-Inshiqaq 84:25 memakai "lahum ajrun" (tanpa fa’), manakala At-Tin 95:6 memakai "falahum ajrun" (dengan fa’)! Dan Al-‘Asr 103:3 disambung "wa tawasaw bil-haqq...".',
      'Nuance précise : Al-Inchiqaq 84:25 écrit « lahum ajrun » (sans fa), tandis qu’At-Tin 95:6 écrit « falahum ajrun » (avec fa).',
      'Ceertugol laaɓtungol: Al-Inshiqaaq 84:25 woni «lahum ajrun» (tawa faa alaa), kono At-Tiin 95:6 woni «falahum ajrun» (e faa).',
      'จุดละเอียดอ่อน: อัลอินชิก็อก 84:25 ใช้ "ละฮุม อัจญ์รุน" (ไม่มีฟาอ์) ส่วนอัตตีน 95:6 ใช้ "ฟะละฮุม อัจญ์รุน" (มีฟาอ์)',
      'Pinong detalye: "lahum ajrun" (walang fa) sa Al-Inshiqaq 84:25, samantalang "falahum ajrun" (may fa) sa At-Tin 95:6.',
      '細かい違い：84:25は「ラフム・アジュルン（ファーなし）」、95:6は「ファラフム・アジュルン（ファーあり）」です。',
      '细微区别：84:25 作“lahum ajrun”（无 fa），而 95:6 作“falahum ajrun”（有 fa）。'
    ),
    verses: [
      {
        surahId: 84,
        ayahNumber: 25,
        verseText:
          'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ لَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ',
      },
      {
        surahId: 95,
        ayahNumber: 6,
        verseText:
          'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ فَلَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ',
      },
      {
        surahId: 103,
        ayahNumber: 3,
        verseText:
          'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
      },
    ],
  },
  {
    id: 'innallahu-ala-kulli-shayin-qadir-mulk-baqarah',
    arabicCue: 'الْمَوْتَ وَالْحَيَاةَ · سَنَتَذَكَّرُ خَاتِمَةَ «أَنْتَ» وَ«هُوَ» وَ«لَا تَعْبُدُونَ» في التَّكْرَارِ',
    notes: l10n(
      'Di QS. Al-Kafirun: 3 & 5 keduanya berbunyi persis: "وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ". Ayat 3 berada setelah "لَا أَعْبُدُ مَا تَعْبُدُونَ" (present/future), sedangkan ayat 5 berada setelah "وَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ" (konsisten/masa lalu).',
      'In Al-Kafirun, v. 3 and v. 5 are identical: "Wa la antum ‘abiduna ma a‘bud". v. 3 pairs with v. 2 ("ma ta‘budun"), whereas v. 5 pairs with v. 4 ("ma ‘abadtum").',
      'تكررت في سورة الكافرون (٣) و(٥): «وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ»؛ الأولى (٣) بعد «لَا أَعْبُدُ مَا تَعْبُدُونَ» والثانية (٥) بعد «وَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ».',
      'Dalam Al-Kafirun, ayat 3 dan 5 berbunyi sama; ayat 3 mengiringi "ma ta‘budun", manakala ayat 5 mengiringi "ma ‘abadtum".',
      'Dans Al-Kafiroun, les versets 3 et 5 sont identiques : le 3 suit « ma ta‘boudoun », le 5 suit « ma ‘abadtoum ».',
      'E Al-Kaafiruun, aaya 3 e 5 ina nanndi: 3 woni caggal «maa ta‘buduun», 5 woni caggal «maa ‘abadtum».',
      'ในอัลกาฟิรูน อายะฮ์ที่ 3 และ 5 เหมือนกันทุกประการ: อายะฮ์ที่ 3 ตามหลัง "มาตะอ์บุดูน" ส่วนอายะฮ์ที่ 5 ตามหลัง "มาอะบัดตุม"',
      'Magkapareho ang 109:3 at 109:5; ang talata 3 ay kasunod ng "ma ta‘budun" at ang talata 5 ay kasunod ng "ma ‘abadtum".',
      'カーフィルーン章3節と5節は同文で、3節は「あなた方が崇拝するもの」、5節は「あなた方が崇拝してきたもの」に続きます。',
      '《不信道者》第3与第5节字句相同：第3节承接“你们所崇拜的”，第5节承接“你们向来所崇拜的”。'
    ),
    verses: [
      {
        surahId: 109,
        ayahNumber: 3,
        verseText: 'وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ',
      },
      {
        surahId: 109,
        ayahNumber: 5,
        verseText: 'وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ',
      },
    ],
  },
  {
    id: 'wamaa-adraka-maa-juz30',
    arabicCue: 'وَمَا أَدْرَاكَ مَا... (الطارق ٢ · البلد ١٢ · القدر ٢ · القارعة ٣)',
    notes: l10n(
      'Rangkaian pertanyaan "وَمَا أَدْرَاكَ مَا..." yang khas dalam Juz 30: At-Tariq: 2 ("مَا الطَّارِقُ"), Al-Mutaffifin: 8 & 19 ("مَا سِجِّينٌ" / "مَا عِلِّيُّونَ"), Al-Balad: 12 ("مَا الْعَقَبَةُ"), Al-Qadr: 2 ("مَا لَيْلَةُ الْقَدْرِ"), Al-Qari‘ah: 3 & 10 ("مَا الْقَارِعَةُ" / "مَا هِيَهْ"), dan Al-Humazah: 5 ("مَا الْحُطَمَةُ").',
      'Notice the Juz 30 "Wa ma adraka ma..." questions and their immediate explanations: At-Tariq 86:2, Al-Balad 90:12, Al-Qadr 97:2, Al-Qari‘ah 101:3 & 10, Al-Humazah 104:5.',
      'أسلوب «وَمَا أَدْرَاكَ مَا...» في جزء عم يعقبه مباشرة بيان عظمته: في الطارق (٢)، والمطففين (٨ و١٩)، والبلد (١٢)، والقدر (٢)، والقارعة (٣ و١٠)، والهمزة (٥).',
      'Uslub soalan "Wa ma adraka ma..." dalam Juz 30 terdapat pada At-Tariq: 2, Al-Balad: 12, Al-Qadr: 2, Al-Qari‘ah: 3 & 10, dan Al-Humazah: 5.',
      'Les questions « Wa ma adraka ma… » du Juz 30 annoncent immédiatement la gravité ou la grandeur de l’objet évoqué (86:2, 90:12, 97:2, 101:3, 104:5).',
      'Naamndal «Wa maa adraaka maa...» e Juz 30 ina holla mawnugol ko wiyetee koo (86:2, 90:12, 97:2, 101:3, 104:5).',
      'สำนวนคำถาม "วะมาอัดรอกะ มา..." ในญุซอ์ 30 เช่น อัฏฏอริก 86:2, อัลบะลัด 90:12, อัลก็อดร์ 97:2, อัลกอริอะฮ์ 101:3, อัลฮุมะซะฮ์ 104:5',
      'Mga tanong na "Wa ma adraka ma..." sa Juz 30: At-Tariq 86:2, Al-Balad 90:12, Al-Qadr 97:2, Al-Qari‘ah 101:3, at Al-Humazah 104:5.',
      '第30ジュズウの「何があなたに…を知らせようか」の構文：86:2、90:12、97:2、101:3、104:5。',
      '第30卷“你怎知道…是什么？”修辞句式系列：86:2、90:12、97:2、101:3、104:5。'
    ),
    verses: [
      {
        surahId: 86,
        ayahNumber: 2,
        verseText: 'وَمَا أَدْرَاكَ مَا الطَّارِقُ',
      },
      {
        surahId: 90,
        ayahNumber: 12,
        verseText: 'وَمَا أَدْرَاكَ مَا الْعَقَبَةُ',
      },
      {
        surahId: 97,
        ayahNumber: 2,
        verseText: 'وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ',
      },
      {
        surahId: 101,
        ayahNumber: 3,
        verseText: 'وَمَا أَدْرَاكَ مَا الْقَارِعَةُ',
      },
      {
        surahId: 104,
        ayahNumber: 5,
        verseText: 'وَمَا أَدْرَاكَ مَا الْحُطَمَةُ',
      },
    ],
  },
  {
    id: 'innal-insana-la-fi-khusr-balad-ashr',
    arabicCue: 'فَسَيَرَى اللَّهُ... | «وَعِلْمُ السَّاعَةِ» | نُزُولُ التَّسْبِيحِ: فَسَبِّحْ بِاسْمِ رَبِّكَ',
    notes: l10n(
      'Di Al-Waqi‘ah terdapat "فَسَبِّحْ بِاسْمِ رَبِّكَ الْعَظِيمِ" (74 & 96), di Al-Haqqah: 52 juga sama, sedangkan di Al-A‘la: 1 memakai "سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى" (tanpa huruf ba’ dan dengan sifat "الْأَعْلَى").',
      'Compare "Glorify the name of your Lord": Al-Waqi‘ah 56:74, 56:96 and Al-Haqqah 69:52 read "Fasabbih bismi Rabbikal-‘azim", whereas Al-A‘la 87:1 reads "Sabbihisma Rabbikal-A‘la" (without bi- and ending with al-A‘la).',
      'في الواقعة (٧٤ و٩٦) والحاقة (٥٢): «فَسَبِّحْ بِاسْمِ رَبِّكَ الْعَظِيمِ» بالباء والوصف «الْعَظِيمِ»، أما في الأعلى (١) فـ«سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى» بدون باء وبالوصف «الْأَعْلَى».',
      'Al-Waqi‘ah: 74, 96 dan Al-Haqqah: 52 memakai "Fasabbih bismi Rabbikal-‘azim", sedangkan Al-A‘la: 1 memakai "Sabbihisma Rabbikal-A‘la".',
      'Al-Waqi‘a (56:74, 96) et Al-Haqqah (69:52) disent « Fasabbih bismi Rabbikal-‘azim », tandis qu’Al-A‘la (87:1) dit « Sabbihisma Rabbikal-A‘la ».',
      'Al-Waaqi‘ah (56:74, 96) e Al-Haaqqah (69:52) ina wiyee «Fasabbih bismi Rabbikal-‘aziim», kono Al-A‘laa (87:1) wiyee «Sabbihisma Rabbikal-A‘laa».',
      'อัลวากิอะฮ์ 56:74, 96 และอัลฮากเกาะฮ์ 69:52 ใช้ "ฟะซับบิห์ บิสมิ ร็อบบิกัลอะซีม" ส่วนอัลอะอ์ลา 87:1 ใช้ "ซับบิฮิสมะ ร็อบบิกัลอะอ์ลา"',
      'Sa Al-Waqi‘ah 56:74, 96 at Al-Haqqah 69:52 ay "Fasabbih bismi Rabbikal-‘azim", habang sa Al-A‘la 87:1 ay "Sabbihisma Rabbikal-A‘la".',
      '56:74・96と69:52は「偉大なる主の御名において（bi-）讃えよ」、87:1は「いと高き主の御名を讃えよ」です。',
      '56:74、96 与 69:52 作“你当赞颂你至大的主之名（带 bi-）”，87:1 则作“你当赞颂你至高之主的尊名（不带 bi-）”。'
    ),
    verses: [
      {
        surahId: 87,
        ayahNumber: 1,
        verseText: 'سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى',
      },
      {
        surahId: 56,
        ayahNumber: 74,
        verseText: 'فَسَبِّحْ بِاسْمِ رَبِّكَ الْعَظِيمِ',
      },
      {
        surahId: 56,
        ayahNumber: 96,
        verseText: 'فَسَبِّحْ بِاسْمِ رَبِّكَ الْعَظِيمِ',
      },
      {
        surahId: 69,
        ayahNumber: 52,
        verseText: 'فَسَبِّحْ بِاسْمِ رَبِّكَ الْعَظِيمِ',
      },
    ],
  },
  {
    id: 'innalladzina-amanu-wa-amilus-salihat-buruj',
    arabicCue: 'البروج (١١) «جَنَّاتٌ تَجْرِي... ذَٰلِكَ الْفَوْزُ الْكَبِيرُ» · البينة (٧) «خَيْرُ الْبَرِيَّةِ»',
    notes: l10n(
      'Di Al-Buruj: 11 ditutup "ذَٰلِكَ الْفَوْزُ الْكَبِيرُ" (satu-satunya di Al-Qur’an memakai "الْكَبِيرُ", sedangkan tempat lain seperti At-Taubah/Al-Hadid memakai "الْعَظِيمُ" atau "الْمُبِينُ"), adapun di Al-Bayyinah: 7 berlanjut "أُولَٰئِكَ هُمْ خَيْرُ الْبَرِيَّةِ".',
      'Al-Buruj 85:11 uniquely ends with "Dhalikal-fawzul-kabir" (the ONLY verse using "al-kabir" here, vs "al-‘azim" elsewhere), while Al-Bayyinah 98:7 concludes "Ula’ika hum khayrul-bariyyah".',
      'تنفرد سورة البروج (١١) بختامها «ذَٰلِكَ الْفَوْزُ الْكَبِيرُ» ولم يرد وصف الفوز بـ«الْكَبِيرُ» إلا هنا في القرآن كله (وبقية المواضع «الْعَظِيمُ» أو «الْمُبِينُ»).',
      'Keunikan Al-Buruj 85:11: satu-satunya ayat yang menutup dengan "Dhalikal-fawzul-kabir" (berbanding "al-‘azim" di tempat lain).',
      'Al-Bourouj (85:11) est l’unique verset du Coran à utiliser « al-fawzou al-kabir » ; Al-Bayyina (98:7) poursuit avec « khayrou al-bariyyah ».',
      'Al-Buruuj 85:11 tan ina jogii «Dhaalikal-fawzul-kabiir» e nder Quraana fof; Al-Bayyinah 98:7 jokki e «khayrul-bariyyah».',
      'เอกลักษณ์ของอัลบุรูจญ์ 85:11: เป็นอายะฮ์เดียวในอัลกุรอานที่ลงท้าย "ซาลิกัลเฟาซุลกะบีร" (ที่อื่นใช้ อัลอะซีม)',
      'Natatangi ang Al-Buruj 85:11 na nagtatapos sa "Dhalikal-fawzul-kabir" (tangi sa buong Qur’an), habang sa Al-Bayyinah 98:7 ay "khayrul-bariyyah".',
      '85:11の「これこそ偉大な成功（al-fawzul-kabir）」はクルアーン全体でここだけの表現です（他章は al-‘azim）。',
      '《十二宫》85:11 独作“这确是伟大的成功（al-fawzul-kabir）”，全经仅此一处（其余均作 al-‘azim）；《明证》98:7 则作“这等人是最优秀的民众”。'
    ),
    verses: [
      {
        surahId: 85,
        ayahNumber: 11,
        verseText:
          'إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ لَهُمْ جَنَّاتٌ تَجْرِي مِنْ تَحْتِهَا الْأَنْهَارُ ۚ ذَٰلِكَ الْفَوْزُ الْكَبِيرُ',
      },
      {
        surahId: 98,
        ayahNumber: 7,
        verseText: 'إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ أُولَٰئِكَ هُمْ خَيْرُ الْبَرِيَّةِ',
      },
      {
        surahId: 57,
        ayahNumber: 12,
        verseText:
          'يَوْمَ تَرَى الْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ... لَهُمْ جَنَّاتٌ تَجْرِي مِنْ تَحْتِهَا الْأَنْهَارُ... ذَٰلِكَ هُوَ الْفَوْزُ الْعَظِيمُ',
      },
    ],
  },
  {
    id: 'ash-shuara-fattaqullah-wa-atiun',
    arabicCue: 'الشعراء (١٠٨، ١١٠، ١٢٦، ١٣١، ١٤٤، ١٥٠، ١٦٣، ١٧٩): «فَاتَّقُوا اللَّهَ وَأَطِيعُونِ»',
    notes: l10n(
      'Di QS. Ash-Shu‘ara, kalimat "فَاتَّقُوا اللَّهَ وَأَطِيعُونِ" diulang oleh 5 nabi (Nuh, Hud, Salih, Lut, Syu‘aib) tepat setelah "إِنِّي لَكُمْ رَسُولٌ أَمِينٌ" dan sebelum "وَمَا أَسْأَلُكُمْ عَلَيْهِ مِنْ أَجْرٍ" — lalu diulang lagi sekali di akhir kisah masing-masing.',
      'In Ash-Shu‘ara, five prophets (Nuh, Hud, Salih, Lut, Shu‘ayb) repeat "Fattaqullaha wa ati‘un" both right after declaring themselves trustworthy messengers and at the end of their plea.',
      'في سورة الشعراء تكرر قول الأنبياء: «فَاتَّقُوا اللَّهَ وَأَطِيعُونِ» مرتين لكل من نوح وهود وصالح ولوط وشعيب، ويميزها مجيئها قبل وبعد آية «وَمَا أَسْأَلُكُمْ عَلَيْهِ مِنْ أَجْرٍ».',
      'Dalam Ash-Shu‘ara, ungkapan "Fattaqullaha wa ati‘un" diulang oleh para nabi sebelum dan sesudah ayat "wa ma as’alukum ‘alayhi min ajr".',
      'Dans Ach-Chou‘ara, cinq prophètes répètent « Fattaqoullaha wa ati‘oun » deux fois chacun autour de la déclaration de désintéressement.',
      'E Ash-Shu‘araa, annabaaɓe njoyo ina reftina «Fattaqullaaha wa aṭii‘uun» laabi ɗiɗi-ɗiɗi.',
      'ในอัชชุอะรออ์ บรรดานบี 5 ท่านกล่าวซ้ำคำว่า "ฟัตตะกุลลอฮะ วะอะฏีอูน" ก่อนและหลังอายะฮ์ไม่หวังสิ่งตอบแทน',
      'Sa Ash-Shu‘ara, limang propeta ang umulit ng "Fattaqullaha wa ati‘un" sa simula at dulo ng kanilang paanyaya.',
      '詩人たち章では5人の預言者が「アッラーを畏れ、私に従え」を報酬を求めない宣言の前後に繰り返します。',
      '《诗人》章中，五位先知都在宣告自己是忠实使者与表白不求报酬之间重复“你们当敬畏真主并服从我”。'
    ),
    verses: [
      {
        surahId: 26,
        ayahNumber: 108,
        verseText: 'فَاتَّقُوا اللَّهَ وَأَطِيعُونِ',
      },
      {
        surahId: 26,
        ayahNumber: 126,
        verseText: 'فَاتَّقُوا اللَّهَ وَأَطِيعُونِ',
      },
      {
        surahId: 26,
        ayahNumber: 144,
        verseText: 'فَاتَّقُوا اللَّهَ وَأَطِيعُونِ',
      },
      {
        surahId: 26,
        ayahNumber: 163,
        verseText: 'فَاتَّقُوا اللَّهَ وَأَطِيعُونِ',
      },
      {
        surahId: 26,
        ayahNumber: 179,
        verseText: 'فَاتَّقُوا اللَّهَ وَأَطِيعُونِ',
      },
    ],
  },
  {
    id: 'yasin-inna-ila-rabbina-lamunqalibun',
    arabicCue: 'الفتح (٢٨) «لِيُظْهِرَهُ عَلَى الدِّينِ كُلِّهِ» (التوبة ٣٣ · الفتح ٢٨ · الصف ٩)',
    notes: l10n(
      'Tiga ayat "هُوَ الَّذِي أَرْسَلَ رَسُولَهُ بِالْهُدَىٰ وَدِينِ الْحَقِّ لِيُظْهِرَهُ عَلَى الدِّينِ كُلِّهِ": (1) At-Taubah: 33 dan As-Saff: 9 ditutup "وَلَوْ كَرِهَ الْمُشْرِكُونَ", (2) Al-Fath: 28 ditutup "وَكَفَىٰ بِاللَّهِ شَهِيدًا".',
      'At-Taubah 9:33 and As-Saff 61:9 close with "wa law karihal-mushrikun", whereas Al-Fath 48:28 closes uniquely with "wa kafa billahi shahida".',
      'تطابقت التوبة (٣٣) والصف (٩) بالختام «وَلَوْ كَرِهَ الْمُشْرِكُونَ»، وانفردت الفتح (٢٨) بالختام «وَكَفَىٰ بِاللَّهِ شَهِيدًا».',
      'At-Taubah: 33 dan As-Saff: 9 berakhir "wa law karihal-mushrikun", sedangkan Al-Fath: 28 berakhir "wa kafa billahi shahida".',
      'At-Tawba (9:33) et As-Saff (61:9) concluent par « même si les associateurs en éprouvent de la répulsion », alors qu’Al-Fath (48:28) conclut par « Et Allah suffit comme témoin ».',
      'At-Tawbah 9:33 e As-Saff 61:9 timmiri «wa law karihal-mushrikuun»; Al-Fath 48:28 timmiri «wa kafaa billaahi shahiidaa».',
      'อัตเตาบะฮ์ 9:33 และอัศศ็อฟ 61:9 ลงท้าย "วะเลา กะริฮัลมุชริกูน" ส่วนอัลฟัตห์ 48:28 ลงท้าย "วะกะฟา บิลลาฮิ ชะฮีดา"',
      'Sa At-Taubah 9:33 at As-Saff 61:9 ay nagtatapos sa "wa law karihal-mushrikun", habang sa Al-Fath 48:28 ay "wa kafa billahi shahida".',
      '9:33と61:9は「多神教徒が嫌おうとも」、48:28のみ「証人としてはアッラーで十分である」で結びます。',
      '9:33 与 61:9 结尾均作“即使以物配主者厌恶”；48:28 则独作“真主足为见证”。'
    ),
    verses: [
      {
        surahId: 9,
        ayahNumber: 33,
        verseText:
          'هُوَ الَّذِي أَرْسَلَ رَسُولَهُ بِالْهُدَىٰ وَدِينِ الْحَقِّ لِيُظْهِرَهُ عَلَى الدِّينِ كُلِّهِ وَلَوْ كَرِهَ الْمُشْرِكُونَ',
      },
      {
        surahId: 48,
        ayahNumber: 28,
        verseText:
          'هُوَ الَّذِي أَرْسَلَ رَسُولَهُ بِالْهُدَىٰ وَدِينِ الْحَقِّ لِيُظْهِرَهُ عَلَى الدِّينِ كُلِّهِ ۚ وَكَفَىٰ بِاللَّهِ شَهِيدًا',
      },
      {
        surahId: 61,
        ayahNumber: 9,
        verseText:
          'هُوَ الَّذِي أَرْسَلَ رَسُولَهُ بِالْهُدَىٰ وَدِينِ الْحَقِّ لِيُظْهِرَهُ عَلَى الدِّينِ كُلِّهِ وَلَوْ كَرِهَ الْمُشْرِكُونَ',
      },
    ],
  },
];

const MUTASYABIHAT_BY_KEY = new Map<string, MutasyabihatEntry>();

for (const cluster of MUTASYABIHAT_CLUSTERS) {
  for (const current of cluster.verses) {
    const key = `${current.surahId}:${current.ayahNumber}`;
    const others = cluster.verses.filter(
      (v) =>
        !(v.surahId === current.surahId && v.ayahNumber === current.ayahNumber)
    );
    const existing = MUTASYABIHAT_BY_KEY.get(key);
    if (!existing) {
      MUTASYABIHAT_BY_KEY.set(key, {
        id: `${cluster.id}:${key}`,
        surahId: current.surahId,
        ayahNumber: current.ayahNumber,
        verseText: current.verseText,
        arabicCue: cluster.arabicCue,
        notes: cluster.notes,
        parallels: others,
      });
    } else {
      const mergedMap = new Map<string, MutasyabihatParallel>();
      for (const p of existing.parallels) {
        mergedMap.set(`${p.surahId}:${p.ayahNumber}`, p);
      }
      for (const p of others) {
        mergedMap.set(`${p.surahId}:${p.ayahNumber}`, p);
      }
      MUTASYABIHAT_BY_KEY.set(key, {
        ...existing,
        parallels: Array.from(mergedMap.values()),
      });
    }
  }
}

export const MUTASYABIHAT_VERSE_KEYS: ReadonlySet<string> = new Set(
  MUTASYABIHAT_BY_KEY.keys()
);

export function hasMutasyabihatEntry(
  surahId: number,
  ayahNumber: number
): boolean {
  return MUTASYABIHAT_BY_KEY.has(`${surahId}:${ayahNumber}`);
}

export function getMutasyabihatEntry(
  surahId: number,
  ayahNumber: number
): MutasyabihatEntry | null {
  return MUTASYABIHAT_BY_KEY.get(`${surahId}:${ayahNumber}`) ?? null;
}
