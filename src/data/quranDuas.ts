export type DuaCategoryId =
  | 'all'
  | 'hafalan-ilmu'
  | 'ampunan-taubat'
  | 'dunia-akhirat'
  | 'keteguhan-iman'
  | 'keluarga-keturunan'
  | 'kesabaran-pertolongan'
  | 'syukur-rezeki';

export interface DuaCategory {
  id: DuaCategoryId;
  label: string;
}

export interface QuranDuaItem {
  id: string;
  category: Exclude<DuaCategoryId, 'all'>;
  title: string;
  surahNumber: number;
  ayahStart: number;
  ayahEnd: number;
  referenceLabel: string;
  translation: string;
}

export const DUA_CATEGORIES: DuaCategory[] = [
  { id: 'all', label: 'Semua' },
  { id: 'hafalan-ilmu', label: 'Hafalan & Ilmu' },
  { id: 'ampunan-taubat', label: 'Ampunan & Taubat' },
  { id: 'dunia-akhirat', label: 'Kebaikan Dunia & Akhirat' },
  { id: 'keteguhan-iman', label: 'Keteguhan Iman & Hati' },
  { id: 'keluarga-keturunan', label: 'Keluarga & Keturunan' },
  { id: 'kesabaran-pertolongan', label: 'Kesabaran & Pertolongan' },
  { id: 'syukur-rezeki', label: 'Syukur & Rezeki' },
];

export const QURAN_DUAS: QuranDuaItem[] = [
  // 1. Hafalan & Ilmu
  {
    id: 'taha-25-28',
    category: 'hafalan-ilmu',
    title: 'Doa Kelapangan Dada & Kelancaran Lisan',
    surahNumber: 20,
    ayahStart: 25,
    ayahEnd: 28,
    referenceLabel: 'QS. Taha: 25–28',
    translation:
      'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku, agar mereka mengerti perkataanku.',
  },
  {
    id: 'taha-114',
    category: 'hafalan-ilmu',
    title: 'Doa Tambahan Ilmu yang Bermanfaat',
    surahNumber: 20,
    ayahStart: 114,
    ayahEnd: 114,
    referenceLabel: 'QS. Taha: 114',
    translation:
      'Ya Tuhanku, tambahkanlah ilmu kepadaku.',
  },
  {
    id: 'al-baqarah-32',
    category: 'hafalan-ilmu',
    title: 'Doa Kerendahan Hati di Hadapan Ilmu Allah',
    surahNumber: 2,
    ayahStart: 32,
    ayahEnd: 32,
    referenceLabel: 'QS. Al-Baqarah: 32',
    translation:
      'Mahasuci Engkau, tidak ada yang kami ketahui selain apa yang telah Engkau ajarkan kepada kami. Sungguh, Engkaulah Yang Maha Mengetahui, Mahabijaksana.',
  },
  {
    id: 'asy-syuara-83',
    category: 'hafalan-ilmu',
    title: 'Doa Memohon Hikmah & Bersama Orang Saleh',
    surahNumber: 26,
    ayahStart: 83,
    ayahEnd: 83,
    referenceLabel: "QS. Asy-Syu'ara: 83",
    translation:
      'Ya Tuhanku, berikanlah kepadaku ilmu dan masukkanlah aku ke dalam golongan orang-orang yang saleh.',
  },

  // 2. Ampunan & Taubat
  {
    id: 'al-araf-23',
    category: 'ampunan-taubat',
    title: 'Doa Taubat & Memohon Rahmat Allah',
    surahNumber: 7,
    ayahStart: 23,
    ayahEnd: 23,
    referenceLabel: "QS. Al-A'raf: 23",
    translation:
      'Ya Tuhan kami, kami telah menzalimi diri kami sendiri. Jika Engkau tidak mengampuni kami dan memberi rahmat kepada kami, niscaya kami termasuk orang-orang yang rugi.',
  },
  {
    id: 'al-baqarah-286',
    category: 'ampunan-taubat',
    title: 'Doa Keringanan Beban & Ampunan Dosa',
    surahNumber: 2,
    ayahStart: 286,
    ayahEnd: 286,
    referenceLabel: 'QS. Al-Baqarah: 286',
    translation:
      'Ya Tuhan kami, janganlah Engkau hukum kami jika kami lupa atau bersalah. Janganlah Engkau pikulkan beban berat kepada kami, maafkanlah kami, ampunilah kami, dan rahmatilah kami.',
  },
  {
    id: 'ali-imran-16',
    category: 'ampunan-taubat',
    title: 'Doa Ampunan & Perlindungan dari Api Neraka',
    surahNumber: 3,
    ayahStart: 16,
    ayahEnd: 16,
    referenceLabel: "QS. Ali 'Imran: 16",
    translation:
      'Ya Tuhan kami, kami benar-benar beriman, maka ampunilah dosa-dosa kami dan lindungilah kami dari azab neraka.',
  },
  {
    id: 'ali-imran-147',
    category: 'ampunan-taubat',
    title: 'Doa Ampunan, Keteguhan Langkah & Pertolongan',
    surahNumber: 3,
    ayahStart: 147,
    ayahEnd: 147,
    referenceLabel: "QS. Ali 'Imran: 147",
    translation:
      'Ya Tuhan kami, ampunilah dosa-dosa kami dan tindakan-tindakan kami yang berlebihan dalam urusan kami, tetapkanlah pendirian kami, dan tolonglah kami terhadap orang-orang kafir.',
  },
  {
    id: 'ali-imran-193',
    category: 'ampunan-taubat',
    title: 'Doa Penghapus Kesalahan & Wafat Bersama Orang Baik',
    surahNumber: 3,
    ayahStart: 193,
    ayahEnd: 193,
    referenceLabel: "QS. Ali 'Imran: 193",
    translation:
      'Ya Tuhan kami, ampunilah dosa-dosa kami, hapuskanlah kesalahan-kesalahan kami, dan wafatkanlah kami beserta orang-orang yang berbakti.',
  },
  {
    id: 'al-muminun-109',
    category: 'ampunan-taubat',
    title: 'Doa Iman, Ampunan & Kasih Sayang Allah',
    surahNumber: 23,
    ayahStart: 109,
    ayahEnd: 109,
    referenceLabel: "QS. Al-Mu'minun: 109",
    translation:
      'Ya Tuhan kami, kami telah beriman, maka ampunilah kami dan berilah kami rahmat; Engkau adalah pemberi rahmat yang terbaik.',
  },
  {
    id: 'al-muminun-118',
    category: 'ampunan-taubat',
    title: 'Doa Memohon Ampunan & Rahmat Terbaik',
    surahNumber: 23,
    ayahStart: 118,
    ayahEnd: 118,
    referenceLabel: "QS. Al-Mu'minun: 118",
    translation:
      'Ya Tuhanku, berilah ampunan dan berilah rahmat; Engkaulah pemberi rahmat yang terbaik.',
  },
  {
    id: 'hud-47',
    category: 'ampunan-taubat',
    title: 'Doa Berlindung dari Permintaan Tanpa Ilmu',
    surahNumber: 11,
    ayahStart: 47,
    ayahEnd: 47,
    referenceLabel: 'QS. Hud: 47',
    translation:
      'Ya Tuhanku, sungguh aku berlindung kepada-Mu untuk memohon sesuatu yang aku tidak mengetahui hakikatnya. Jika Engkau tidak mengampuniku dan menaruh belas kasihan kepadaku, niscaya aku termasuk orang yang rugi.',
  },
  {
    id: 'nuh-28',
    category: 'ampunan-taubat',
    title: 'Doa Ampunan bagi Diri, Orang Tua & Mukminin',
    surahNumber: 71,
    ayahStart: 28,
    ayahEnd: 28,
    referenceLabel: 'QS. Nuh: 28',
    translation:
      'Ya Tuhanku, ampunilah aku, ibu bapakku, dan siapa pun yang memasuki rumahku dengan beriman, serta semua orang yang beriman laki-laki dan perempuan.',
  },
  {
    id: 'al-qasas-16',
    category: 'ampunan-taubat',
    title: 'Doa Pengakuan Dosa & Memohon Ampunan',
    surahNumber: 28,
    ayahStart: 16,
    ayahEnd: 16,
    referenceLabel: 'QS. Al-Qasas: 16',
    translation:
      'Ya Tuhanku, sesungguhnya aku telah menzalimi diriku sendiri, maka ampunilah aku.',
  },

  // 3. Kebaikan Dunia & Akhirat
  {
    id: 'al-baqarah-201',
    category: 'dunia-akhirat',
    title: 'Doa Kebaikan Dunia & Akhirat (Sapu Jagat)',
    surahNumber: 2,
    ayahStart: 201,
    ayahEnd: 201,
    referenceLabel: 'QS. Al-Baqarah: 201',
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.',
  },
  {
    id: 'ali-imran-191',
    category: 'dunia-akhirat',
    title: 'Doa Ulul Albab & Perlindungan dari Azab Neraka',
    surahNumber: 3,
    ayahStart: 191,
    ayahEnd: 191,
    referenceLabel: "QS. Ali 'Imran: 191",
    translation:
      'Ya Tuhan kami, tidaklah Engkau menciptakan semua ini sia-sia; Mahasuci Engkau, lindungilah kami dari azab neraka.',
  },
  {
    id: 'ali-imran-194',
    category: 'dunia-akhirat',
    title: 'Doa Memohon Janji Allah & Kemuliaan di Hari Kiamat',
    surahNumber: 3,
    ayahStart: 194,
    ayahEnd: 194,
    referenceLabel: "QS. Ali 'Imran: 194",
    translation:
      'Ya Tuhan kami, berilah kami apa yang telah Engkau janjikan kepada kami melalui rasul-rasul-Mu, dan janganlah Engkau hinakan kami pada hari Kiamat. Sungguh, Engkau tidak pernah mengingkari janji.',
  },
  {
    id: 'al-araf-156',
    category: 'dunia-akhirat',
    title: 'Doa Ditetapkan Kebaikan Dunia & Akhirat',
    surahNumber: 7,
    ayahStart: 156,
    ayahEnd: 156,
    referenceLabel: "QS. Al-A'raf: 156",
    translation:
      'Dan tetapkanlah untuk kami kebaikan di dunia ini dan di akhirat; sungguh kami kembali (bertobat) kepada Engkau.',
  },
  {
    id: 'al-furqan-65',
    category: 'dunia-akhirat',
    title: 'Doa Dijauhkan dari Azab Jahannam',
    surahNumber: 25,
    ayahStart: 65,
    ayahEnd: 65,
    referenceLabel: 'QS. Al-Furqan: 65',
    translation:
      'Ya Tuhan kami, jauhkanlah azab Jahannam dari kami, karena sesungguhnya azabnya itu membuat kebinasaan yang kekal.',
  },

  // 4. Keteguhan Iman & Hati
  {
    id: 'ali-imran-8',
    category: 'keteguhan-iman',
    title: 'Doa Keteguhan Hati di Atas Hidayah',
    surahNumber: 3,
    ayahStart: 8,
    ayahEnd: 8,
    referenceLabel: "QS. Ali 'Imran: 8",
    translation:
      'Ya Tuhan kami, janganlah Engkau condongkan hati kami kepada kesesatan setelah Engkau berikan petunjuk kepada kami, dan karuniakanlah rahmat dari sisi-Mu. Sungguh, Engkau Maha Pemberi.',
  },
  {
    id: 'keteguhan-al-baqarah-250',
    category: 'keteguhan-iman',
    title: 'Doa Kekokohan Hati & Keteguhan Pendirian',
    surahNumber: 2,
    ayahStart: 250,
    ayahEnd: 250,
    referenceLabel: 'QS. Al-Baqarah: 250',
    translation:
      'Ya Tuhan kami, limpahkanlah kesabaran kepada kami, kokohkanlah langkah kami, dan tolonglah kami menghadapi orang-orang kafir.',
  },
  {
    id: 'ibrahim-38',
    category: 'keteguhan-iman',
    title: 'Doa Penyerahan Isi Hati kepada Allah',
    surahNumber: 14,
    ayahStart: 38,
    ayahEnd: 38,
    referenceLabel: 'QS. Ibrahim: 38',
    translation:
      'Ya Tuhan kami, sesungguhnya Engkau mengetahui apa yang kami sembunyikan dan apa yang kami tampakkan; dan tidak ada sesuatu pun yang tersembunyi bagi Allah di bumi maupun di langit.',
  },
  {
    id: 'al-kahf-10',
    category: 'keteguhan-iman',
    title: 'Doa Pemuda Kahfi Memohon Rahmat & Petunjuk',
    surahNumber: 18,
    ayahStart: 10,
    ayahEnd: 10,
    referenceLabel: 'QS. Al-Kahf: 10',
    translation:
      'Ya Tuhan kami, berikanlah rahmat kepada kami dari sisi-Mu dan sempurnakanlah petunjuk yang lurus bagi kami dalam urusan kami.',
  },
  {
    id: 'al-hasyr-10',
    category: 'keteguhan-iman',
    title: 'Doa Kebersihan Hati dari Rasa Dengki',
    surahNumber: 59,
    ayahStart: 10,
    ayahEnd: 10,
    referenceLabel: 'QS. Al-Hasyr: 10',
    translation:
      'Ya Tuhan kami, ampunilah kami dan saudara-saudara kami yang telah beriman lebih dahulu dari kami, dan janganlah Engkau tanamkan kedengkian dalam hati kami terhadap orang-orang yang beriman.',
  },

  // 5. Keluarga & Keturunan
  {
    id: 'al-furqan-74',
    category: 'keluarga-keturunan',
    title: 'Doa Pasangan & Keturunan Penyejuk Hati',
    surahNumber: 25,
    ayahStart: 74,
    ayahEnd: 74,
    referenceLabel: 'QS. Al-Furqan: 74',
    translation:
      'Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
  },
  {
    id: 'ibrahim-40-41',
    category: 'keluarga-keturunan',
    title: 'Doa Istiqamah Shalat & Ampunan Orang Tua',
    surahNumber: 14,
    ayahStart: 40,
    ayahEnd: 41,
    referenceLabel: 'QS. Ibrahim: 40–41',
    translation:
      'Ya Tuhanku, jadikanlah aku dan anak cucuku orang yang tetap melaksanakan shalat, perkenankanlah doaku. Ya Tuhan kami, ampunilah aku, kedua ibu bapakku, dan semua orang beriman pada hari perhitungan.',
  },
  {
    id: 'ali-imran-38',
    category: 'keluarga-keturunan',
    title: 'Doa Memohon Keturunan yang Baik',
    surahNumber: 3,
    ayahStart: 38,
    ayahEnd: 38,
    referenceLabel: "QS. Ali 'Imran: 38",
    translation:
      'Ya Tuhanku, berilah aku keturunan yang baik dari sisi-Mu. Sungguh, Engkau Maha Mendengar doa.',
  },
  {
    id: 'al-ahqaf-15',
    category: 'keluarga-keturunan',
    title: 'Doa Syukur, Berbakti pada Orang Tua & Kebaikan Keturunan',
    surahNumber: 46,
    ayahStart: 15,
    ayahEnd: 15,
    referenceLabel: 'QS. Al-Ahqaf: 15',
    translation:
      'Ya Tuhanku, berilah aku petunjuk agar dapat mensyukuri nikmat-Mu kepadaku dan kedua orang tuaku, beramal saleh yang Engkau ridai, dan berilah kebaikan kepada anak cucuku.',
  },
  {
    id: 'as-saffat-100',
    category: 'keluarga-keturunan',
    title: 'Doa Memohon Anak yang Saleh',
    surahNumber: 37,
    ayahStart: 100,
    ayahEnd: 100,
    referenceLabel: 'QS. As-Saffat: 100',
    translation:
      'Ya Tuhanku, anugerahkanlah kepadaku seorang anak yang termasuk orang yang saleh.',
  },
  {
    id: 'al-baqarah-128',
    category: 'keluarga-keturunan',
    title: 'Doa Keluarga yang Tunduk & Patuh kepada Allah',
    surahNumber: 2,
    ayahStart: 128,
    ayahEnd: 128,
    referenceLabel: 'QS. Al-Baqarah: 128',
    translation:
      'Ya Tuhan kami, jadikanlah kami berdua orang yang berserah diri kepada-Mu, dan jadikanlah di antara anak cucu kami umat yang berserah diri kepada-Mu, tunjukkanlah tata cara ibadah kami, dan terimalah taubat kami.',
  },

  // 6. Kesabaran & Pertolongan
  {
    id: 'kesabaran-al-baqarah-250',
    category: 'kesabaran-pertolongan',
    title: 'Doa Limpahan Kesabaran & Pertolongan',
    surahNumber: 2,
    ayahStart: 250,
    ayahEnd: 250,
    referenceLabel: 'QS. Al-Baqarah: 250',
    translation:
      'Ya Tuhan kami, limpahkanlah kesabaran kepada kami, kokohkanlah langkah kami, dan tolonglah kami menghadapi orang-orang kafir.',
  },
  {
    id: 'al-araf-126',
    category: 'kesabaran-pertolongan',
    title: 'Doa Kesabaran & Wafat dalam Keadaan Muslim',
    surahNumber: 7,
    ayahStart: 126,
    ayahEnd: 126,
    referenceLabel: "QS. Al-A'raf: 126",
    translation:
      'Ya Tuhan kami, limpahkanlah kesabaran kepada kami dan wafatkanlah kami dalam keadaan berserah diri kepada-Mu.',
  },
  {
    id: 'yunus-85-86',
    category: 'kesabaran-pertolongan',
    title: 'Doa Tawakal & Diselamatkan dari Kaum Zalim',
    surahNumber: 10,
    ayahStart: 85,
    ayahEnd: 86,
    referenceLabel: 'QS. Yunus: 85–86',
    translation:
      'Kepada Allah-lah kami bertawakal. Ya Tuhan kami, janganlah Engkau jadikan kami sasaran fitnah bagi kaum yang zalim, dan selamatkanlah kami dengan rahmat-Mu dari orang-orang kafir.',
  },
  {
    id: 'al-muminun-26',
    category: 'kesabaran-pertolongan',
    title: 'Doa Memohon Pertolongan saat Didustakan',
    surahNumber: 23,
    ayahStart: 26,
    ayahEnd: 26,
    referenceLabel: "QS. Al-Mu'minun: 26",
    translation:
      'Ya Tuhanku, tolonglah aku karena mereka mendustakanku.',
  },
  {
    id: 'al-muminun-97-98',
    category: 'kesabaran-pertolongan',
    title: 'Doa Perlindungan dari Bisikan & Kehadiran Setan',
    surahNumber: 23,
    ayahStart: 97,
    ayahEnd: 98,
    referenceLabel: "QS. Al-Mu'minun: 97–98",
    translation:
      'Ya Tuhanku, aku berlindung kepada-Mu dari bisikan-bisikan setan, dan aku berlindung pula kepada-Mu ya Tuhanku agar mereka tidak mendekati aku.',
  },
  {
    id: 'al-anbiya-83',
    category: 'kesabaran-pertolongan',
    title: 'Doa Nabi Ayyub Memohon Kesembuhan & Rahmat',
    surahNumber: 21,
    ayahStart: 83,
    ayahEnd: 83,
    referenceLabel: 'QS. Al-Anbiya: 83',
    translation:
      'Ya Tuhanku, sungguh aku telah ditimpa penyakit, padahal Engkau Tuhan Yang Maha Penyayang dari semua yang penyayang.',
  },
  {
    id: 'al-anbiya-87',
    category: 'kesabaran-pertolongan',
    title: 'Doa Nabi Yunus di Saat Kesempitan & Kesulitan',
    surahNumber: 21,
    ayahStart: 87,
    ayahEnd: 87,
    referenceLabel: 'QS. Al-Anbiya: 87',
    translation:
      'Tidak ada tuhan selain Engkau, Mahasuci Engkau. Sungguh, aku termasuk orang-orang yang zalim.',
  },
  {
    id: 'al-qamar-10',
    category: 'kesabaran-pertolongan',
    title: 'Doa Memohon Pertolongan Ketika Terdesak',
    surahNumber: 54,
    ayahStart: 10,
    ayahEnd: 10,
    referenceLabel: 'QS. Al-Qamar: 10',
    translation:
      'Sesungguhnya aku telah dikalahkan, maka tolonglah aku.',
  },

  // 7. Syukur & Rezeki
  {
    id: 'an-naml-19',
    category: 'syukur-rezeki',
    title: 'Doa Nabi Sulaiman Memohon Hati yang Bersyukur',
    surahNumber: 27,
    ayahStart: 19,
    ayahEnd: 19,
    referenceLabel: 'QS. An-Naml: 19',
    translation:
      'Ya Tuhanku, anugerahkanlah aku ilham untuk tetap mensyukuri nikmat-Mu kepadaku dan kedua orang tuaku, beramal saleh yang Engkau ridai, dan masukkanlah aku dengan rahmat-Mu ke dalam golongan hamba-hamba-Mu yang saleh.',
  },
  {
    id: 'al-maidah-114',
    category: 'syukur-rezeki',
    title: 'Doa Limpahan Rezeki yang Berkah',
    surahNumber: 5,
    ayahStart: 114,
    ayahEnd: 114,
    referenceLabel: "QS. Al-Ma'idah: 114",
    translation:
      'Ya Tuhan kami, turunkanlah kepada kami hidangan dari langit yang menjadi hari raya bagi kami dan tanda kekuasaan-Mu. Berilah kami rezeki, dan Engkaulah sebaik-baik pemberi rezeki.',
  },
  {
    id: 'al-muminun-29',
    category: 'syukur-rezeki',
    title: 'Doa Ditempatkan di Tempat yang Penuh Berkah',
    surahNumber: 23,
    ayahStart: 29,
    ayahEnd: 29,
    referenceLabel: "QS. Al-Mu'minun: 29",
    translation:
      'Ya Tuhanku, tempatkanlah aku pada tempat yang diberkahi, dan Engkau adalah sebaik-baik pemberi tempat.',
  },
  {
    id: 'al-isra-80',
    category: 'syukur-rezeki',
    title: 'Doa Masuk & Keluar dengan Benar serta Pertolongan',
    surahNumber: 17,
    ayahStart: 80,
    ayahEnd: 80,
    referenceLabel: 'QS. Al-Isra: 80',
    translation:
      'Ya Tuhanku, masukkanlah aku dengan cara masuk yang benar dan keluarkanlah pula aku dengan cara keluar yang benar, serta berikanlah kepadaku dari sisi-Mu kekuasaan yang menolong.',
  },
];
