// Konten contoh (orisinal) untuk latihan SKD CPNS/Kedinasan.

export type SeedOption = { text: string; weight: number };
export type SeedQuestion = {
  subtest: "TWK" | "TIU" | "TKP";
  topic: string;
  stem: string;
  options: SeedOption[];
  explanation: string;
};
export type SeedLesson = { topic: string; title: string; body: string };

function mc(
  subtest: "TWK" | "TIU",
  topic: string,
  stem: string,
  options: string[],
  answer: number,
  explanation: string,
): SeedQuestion {
  return {
    subtest,
    topic,
    stem,
    options: options.map((text, i) => ({ text, weight: i === answer ? 5 : 0 })),
    explanation,
  };
}

const twk = (topic: string, stem: string, options: string[], answer: number, explanation: string) =>
  mc("TWK", topic, stem, options, answer, explanation);
const tiu = (topic: string, stem: string, options: string[], answer: number, explanation: string) =>
  mc("TIU", topic, stem, options, answer, explanation);

function tkp(topic: string, stem: string, options: [string, number][], explanation: string): SeedQuestion {
  return {
    subtest: "TKP",
    topic,
    stem,
    options: options.map(([text, weight]) => ({ text, weight })),
    explanation,
  };
}

// ---------------------------------------------------------------------------
// TWK (36)
// ---------------------------------------------------------------------------
export const TWK: SeedQuestion[] = [
  twk(
    "Pancasila",
    "Pada perisai Garuda Pancasila, sila ketiga 'Persatuan Indonesia' dilambangkan dengan ...",
    ["Bintang", "Rantai", "Pohon beringin", "Kepala banteng", "Padi dan kapas"],
    2,
    "Sila ketiga dilambangkan pohon beringin, simbol tempat berteduh bagi seluruh rakyat. Bintang untuk sila ke-1, rantai sila ke-2, kepala banteng sila ke-4, padi dan kapas sila ke-5.",
  ),
  twk(
    "Pancasila",
    "Rumusan Pancasila sebagai dasar negara yang sah secara konstitusional tercantum dalam ...",
    [
      "Pidato Ir. Soekarno pada 1 Juni 1945",
      "Piagam Jakarta 22 Juni 1945",
      "Teks Proklamasi Kemerdekaan",
      "Pembukaan UUD 1945 alinea keempat",
      "Pasal 1 UUD 1945",
    ],
    3,
    "Rumusan Pancasila yang sah adalah yang tercantum dalam alinea keempat Pembukaan UUD 1945 yang disahkan PPKI pada 18 Agustus 1945.",
  ),
  twk(
    "Pancasila",
    "Menurut Pasal 2 Undang-Undang Nomor 12 Tahun 2011 tentang Pembentukan Peraturan Perundang-undangan, Pancasila merupakan ...",
    [
      "sumber dari segala sumber hukum negara",
      "hukum dasar tertulis tertinggi",
      "peraturan pelaksana UUD 1945",
      "konvensi ketatanegaraan",
      "pedoman teknis penyusunan undang-undang",
    ],
    0,
    "Pasal 2 UU No. 12 Tahun 2011 menyatakan Pancasila merupakan sumber segala sumber hukum negara. Hukum dasar tertulis tertinggi adalah UUD NRI 1945.",
  ),
  twk(
    "Pancasila",
    "Tujuh kata dalam sila pertama rumusan Piagam Jakarta dihapus sehingga menjadi 'Ketuhanan Yang Maha Esa' pada ...",
    [
      "sidang pertama BPUPKI, 1 Juni 1945",
      "rapat Panitia Sembilan, 22 Juni 1945",
      "sidang kedua BPUPKI, 10 Juli 1945",
      "sidang KNIP, 16 Oktober 1945",
      "sidang PPKI, 18 Agustus 1945",
    ],
    4,
    "Perubahan tersebut disepakati dan disahkan dalam sidang PPKI tanggal 18 Agustus 1945 demi menjaga persatuan bangsa.",
  ),
  twk(
    "Pancasila",
    "Sikap menerima dan melaksanakan hasil musyawarah meskipun berbeda dengan pendapat pribadi merupakan pengamalan sila ...",
    ["pertama", "kedua", "ketiga", "keempat", "kelima"],
    3,
    "Musyawarah untuk mufakat dan menghormati keputusan bersama adalah nilai sila keempat, Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan.",
  ),
  twk(
    "Pancasila",
    "Pemerintah menyediakan layanan kesehatan dengan mutu yang sama bagi warga di kota besar maupun di daerah terpencil. Kebijakan ini paling mencerminkan sila ...",
    [
      "Persatuan Indonesia",
      "Keadilan sosial bagi seluruh rakyat Indonesia",
      "Ketuhanan Yang Maha Esa",
      "Kemanusiaan yang adil dan beradab",
      "Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan",
    ],
    1,
    "Pemerataan layanan bagi seluruh warga tanpa membedakan wilayah adalah wujud sila kelima, Keadilan sosial bagi seluruh rakyat Indonesia.",
  ),
  twk(
    "UUD 1945",
    "Pasal 1 ayat (3) UUD NRI 1945 menegaskan bahwa Negara Indonesia adalah ...",
    [
      "negara kesatuan yang berbentuk republik",
      "negara hukum",
      "negara kekuasaan",
      "negara serikat",
      "negara yang berkedaulatan penuh atas laut",
    ],
    1,
    "Pasal 1 ayat (3) berbunyi 'Negara Indonesia adalah negara hukum.' Adapun bentuk negara kesatuan yang berbentuk republik diatur dalam Pasal 1 ayat (1).",
  ),
  twk(
    "UUD 1945",
    "Menurut Pasal 1 ayat (2) UUD NRI 1945 setelah perubahan, kedaulatan berada di tangan rakyat dan dilaksanakan ...",
    [
      "sepenuhnya oleh Majelis Permusyawaratan Rakyat",
      "oleh Presiden sebagai kepala negara",
      "oleh DPR dan DPD secara bersama-sama",
      "menurut Undang-Undang Dasar",
      "melalui pemilihan umum semata",
    ],
    3,
    "Setelah amandemen, Pasal 1 ayat (2) berbunyi 'Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar.' Rumusan 'sepenuhnya oleh MPR' adalah rumusan sebelum perubahan.",
  ),
  twk(
    "UUD 1945",
    "Berdasarkan Pasal 7 UUD NRI 1945, Presiden dan Wakil Presiden memegang jabatan selama lima tahun dan sesudahnya dapat dipilih kembali dalam jabatan yang sama ...",
    [
      "tanpa batasan periode",
      "paling banyak tiga kali masa jabatan",
      "setelah jeda satu periode",
      "atas persetujuan MPR",
      "hanya untuk satu kali masa jabatan",
    ],
    4,
    "Pasal 7 UUD NRI 1945 membatasi Presiden dan Wakil Presiden dapat dipilih kembali dalam jabatan yang sama hanya untuk satu kali masa jabatan.",
  ),
  twk(
    "UUD 1945",
    "Pasal 6A ayat (1) UUD NRI 1945 mengatur bahwa Presiden dan Wakil Presiden dipilih ...",
    [
      "oleh MPR dengan suara terbanyak",
      "oleh DPR melalui pemungutan suara",
      "dalam satu pasangan secara langsung oleh rakyat",
      "oleh DPR dan DPD dalam sidang gabungan",
      "secara terpisah melalui dua pemilihan langsung",
    ],
    2,
    "Pasal 6A ayat (1): Presiden dan Wakil Presiden dipilih dalam satu pasangan secara langsung oleh rakyat.",
  ),
  twk(
    "UUD 1945",
    "Menurut Pasal 20 ayat (1) UUD NRI 1945, lembaga yang memegang kekuasaan membentuk undang-undang adalah ...",
    ["Presiden", "Dewan Perwakilan Daerah", "Majelis Permusyawaratan Rakyat", "Mahkamah Konstitusi", "Dewan Perwakilan Rakyat"],
    4,
    "Pasal 20 ayat (1) menyatakan Dewan Perwakilan Rakyat memegang kekuasaan membentuk undang-undang; setiap RUU dibahas bersama Presiden untuk persetujuan bersama.",
  ),
  twk(
    "UUD 1945",
    "Lembaga yang berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap UUD adalah ...",
    ["Mahkamah Agung", "Mahkamah Konstitusi", "Komisi Yudisial", "Dewan Perwakilan Rakyat", "Badan Pemeriksa Keuangan"],
    1,
    "Pasal 24C ayat (1) UUD NRI 1945 memberikan kewenangan menguji undang-undang terhadap UUD kepada Mahkamah Konstitusi.",
  ),
  twk(
    "UUD 1945",
    "Menurut Pasal 3 ayat (1) UUD NRI 1945, lembaga yang berwenang mengubah dan menetapkan Undang-Undang Dasar adalah ...",
    ["Majelis Permusyawaratan Rakyat", "Dewan Perwakilan Rakyat", "Presiden", "Mahkamah Konstitusi", "Dewan Perwakilan Daerah"],
    0,
    "Pasal 3 ayat (1): Majelis Permusyawaratan Rakyat berwenang mengubah dan menetapkan Undang-Undang Dasar.",
  ),
  twk(
    "UUD 1945",
    "Lembaga yang menurut Pasal 23E ayat (1) UUD NRI 1945 bertugas memeriksa pengelolaan dan tanggung jawab tentang keuangan negara adalah ...",
    [
      "Badan Pengawasan Keuangan dan Pembangunan",
      "Komisi Pemberantasan Korupsi",
      "Bank Indonesia",
      "Badan Pemeriksa Keuangan",
      "Otoritas Jasa Keuangan",
    ],
    3,
    "Pasal 23E ayat (1) menyebutkan bahwa untuk memeriksa pengelolaan dan tanggung jawab keuangan negara diadakan satu Badan Pemeriksa Keuangan yang bebas dan mandiri.",
  ),
  twk(
    "Bela Negara",
    "Ketentuan bahwa setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara terdapat dalam ...",
    ["Pasal 26 ayat (1)", "Pasal 29 ayat (2)", "Pasal 27 ayat (3)", "Pasal 31 ayat (1)", "Pasal 34 ayat (1)"],
    2,
    "Pasal 27 ayat (3) UUD NRI 1945: Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara.",
  ),
  twk(
    "UUD 1945",
    "Pasal 31 ayat (4) UUD NRI 1945 mewajibkan negara memprioritaskan anggaran pendidikan sekurang-kurangnya ... dari APBN dan APBD.",
    ["10 persen", "15 persen", "25 persen", "30 persen", "20 persen"],
    4,
    "Pasal 31 ayat (4) menetapkan anggaran pendidikan sekurang-kurangnya dua puluh persen dari APBN dan APBD.",
  ),
  twk(
    "UUD 1945",
    "Menurut Pasal 33 ayat (3) UUD NRI 1945, bumi dan air dan kekayaan alam yang terkandung di dalamnya ...",
    [
      "dimiliki sepenuhnya oleh daerah penghasil",
      "dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat",
      "dikelola oleh badan usaha swasta di bawah pengawasan DPR",
      "dibagikan secara merata kepada setiap warga negara",
      "menjadi hak milik perseorangan yang menguasainya",
    ],
    1,
    "Pasal 33 ayat (3) menegaskan bahwa kekayaan alam dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat.",
  ),
  twk(
    "UUD 1945",
    "Asas pemilihan umum yang ditetapkan dalam Pasal 22E ayat (1) UUD NRI 1945 adalah ...",
    [
      "langsung, umum, bebas, terbuka, jujur, dan adil",
      "langsung, umum, bebas, rahasia, jujur, dan adil",
      "langsung, umum, rahasia, terbuka, dan bertanggung jawab",
      "umum, bebas, jujur, adil, dan transparan",
      "langsung, terbuka, bebas, jujur, dan merata",
    ],
    1,
    "Pasal 22E ayat (1): Pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil setiap lima tahun sekali.",
  ),
  twk(
    "NKRI",
    "Menurut Pasal 37 ayat (5) UUD NRI 1945, hal yang tidak dapat dilakukan perubahan adalah ...",
    [
      "sistem pemerintahan presidensial",
      "jumlah provinsi di Indonesia",
      "ketentuan tentang Majelis Permusyawaratan Rakyat",
      "bentuk Negara Kesatuan Republik Indonesia",
      "masa jabatan anggota DPR",
    ],
    3,
    "Pasal 37 ayat (5) berbunyi: Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan.",
  ),
  twk(
    "UUD 1945",
    "Jaminan negara atas kemerdekaan tiap-tiap penduduk untuk memeluk agamanya masing-masing dan beribadat menurut agama dan kepercayaannya diatur dalam ...",
    ["Pasal 27 ayat (1)", "Pasal 30 ayat (2)", "Pasal 32 ayat (1)", "Pasal 36", "Pasal 29 ayat (2)"],
    4,
    "Pasal 29 ayat (2) UUD NRI 1945 menjamin kemerdekaan tiap-tiap penduduk untuk memeluk agama dan beribadat menurut agama dan kepercayaannya.",
  ),
  twk(
    "UUD 1945",
    "Pasal 34 ayat (1) UUD NRI 1945 menyatakan bahwa fakir miskin dan anak-anak terlantar ...",
    [
      "menjadi tanggung jawab keluarga sepenuhnya",
      "dibina oleh organisasi kemasyarakatan",
      "dipelihara oleh negara",
      "diserahkan kepada pemerintah desa",
      "dilindungi oleh lembaga keagamaan",
    ],
    2,
    "Pasal 34 ayat (1) berbunyi: Fakir miskin dan anak-anak yang terlantar dipelihara oleh negara.",
  ),
  twk(
    "UUD 1945",
    "Perubahan (amandemen) UUD 1945 yang dilakukan MPR pada kurun waktu 1999–2002 berlangsung sebanyak ...",
    ["dua kali", "tiga kali", "lima kali", "empat kali", "enam kali"],
    3,
    "UUD 1945 diamandemen empat kali, yaitu pada Sidang MPR tahun 1999, 2000, 2001, dan 2002.",
  ),
  twk(
    "Sejarah",
    "Ketua Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan Indonesia (BPUPKI) adalah ...",
    [
      "Ir. Soekarno",
      "dr. K.R.T. Radjiman Wedyodiningrat",
      "Drs. Mohammad Hatta",
      "Mr. Soepomo",
      "Ki Hajar Dewantara",
    ],
    1,
    "BPUPKI yang dibentuk pada 29 April 1945 diketuai oleh dr. K.R.T. Radjiman Wedyodiningrat.",
  ),
  twk(
    "Sejarah",
    "Tokoh yang pada sidang pertama BPUPKI tanggal 1 Juni 1945 menyampaikan pidato yang memperkenalkan istilah 'Pancasila' adalah ...",
    ["Mr. Muhammad Yamin", "Mr. Soepomo", "Drs. Mohammad Hatta", "Ir. Soekarno", "Mr. Achmad Soebardjo"],
    3,
    "Ir. Soekarno menyampaikan pidato tentang dasar negara pada 1 Juni 1945 dan memperkenalkan nama Pancasila; tanggal ini diperingati sebagai Hari Lahir Pancasila.",
  ),
  twk(
    "Sejarah",
    "Piagam Jakarta yang memuat rancangan Pembukaan UUD dirumuskan oleh Panitia Sembilan dan ditandatangani pada tanggal ...",
    ["1 Juni 1945", "22 Juni 1945", "10 Juli 1945", "7 Agustus 1945", "18 Agustus 1945"],
    1,
    "Panitia Sembilan yang diketuai Ir. Soekarno menandatangani Piagam Jakarta pada 22 Juni 1945.",
  ),
  twk(
    "Sejarah",
    "Panitia Persiapan Kemerdekaan Indonesia (PPKI) yang diketuai Ir. Soekarno dibentuk pada tanggal ...",
    ["29 April 1945", "15 Agustus 1945", "7 Agustus 1945", "17 Agustus 1945", "18 Agustus 1945"],
    2,
    "PPKI dibentuk pada 7 Agustus 1945 dengan Ir. Soekarno sebagai ketua dan Drs. Mohammad Hatta sebagai wakil ketua.",
  ),
  twk(
    "Sejarah",
    "Salah satu hasil sidang PPKI tanggal 18 Agustus 1945 adalah ...",
    [
      "membacakan teks Proklamasi Kemerdekaan",
      "membentuk Panitia Sembilan",
      "menetapkan Piagam Jakarta sebagai pembukaan tanpa perubahan",
      "mengeluarkan maklumat pemerintah tentang pembentukan partai politik",
      "mengesahkan UUD 1945 serta memilih Soekarno dan Hatta sebagai Presiden dan Wakil Presiden",
    ],
    4,
    "Sidang PPKI 18 Agustus 1945 mengesahkan UUD 1945 serta memilih Ir. Soekarno dan Drs. Mohammad Hatta sebagai Presiden dan Wakil Presiden.",
  ),
  twk(
    "Sejarah",
    "Peristiwa Rengasdengklok, ketika golongan muda membawa Soekarno dan Hatta ke luar Jakarta agar segera memproklamasikan kemerdekaan, terjadi pada ...",
    ["14 Agustus 1945", "15 Agustus 1945", "17 Agustus 1945", "16 Agustus 1945", "18 Agustus 1945"],
    3,
    "Peristiwa Rengasdengklok terjadi pada 16 Agustus 1945, sehari sebelum proklamasi kemerdekaan dibacakan.",
  ),
  twk(
    "Sejarah",
    "Tokoh yang mengetik naskah Proklamasi Kemerdekaan Indonesia adalah ...",
    ["Sayuti Melik", "Sukarni", "Achmad Soebardjo", "B.M. Diah", "Wikana"],
    0,
    "Naskah proklamasi tulisan tangan Soekarno diketik oleh Sayuti Melik dengan beberapa perubahan ejaan dan kata.",
  ),
  twk(
    "Sejarah",
    "Proklamasi Kemerdekaan Indonesia dibacakan pada 17 Agustus 1945 di ...",
    [
      "rumah Laksamana Maeda, Jalan Imam Bonjol 1",
      "Lapangan Ikada",
      "Rengasdengklok, Karawang",
      "Gedung Pancasila, Pejambon",
      "kediaman Soekarno, Jalan Pegangsaan Timur 56",
    ],
    4,
    "Proklamasi dibacakan di kediaman Soekarno di Jalan Pegangsaan Timur 56, Jakarta. Rumah Laksamana Maeda adalah tempat perumusan naskahnya.",
  ),
  twk(
    "Sejarah",
    "Ikrar Sumpah Pemuda dicetuskan pada 28 Oktober 1928 dalam peristiwa ...",
    ["Kongres Pemuda I", "Kongres Pemuda II", "Kongres Budi Utomo", "Kongres Jong Java", "Kongres Sarekat Islam"],
    1,
    "Sumpah Pemuda merupakan hasil putusan Kongres Pemuda II yang ditutup pada 28 Oktober 1928 di Batavia.",
  ),
  twk(
    "Bhinneka Tunggal Ika",
    "Semboyan Bhinneka Tunggal Ika berasal dari kitab ...",
    [
      "Negarakertagama karya Mpu Prapanca",
      "Arjunawiwaha karya Mpu Kanwa",
      "Sutasoma karya Mpu Tantular",
      "Pararaton",
      "Bharatayudha karya Mpu Sedah dan Mpu Panuluh",
    ],
    2,
    "Frasa Bhinneka Tunggal Ika berasal dari Kakawin Sutasoma karya Mpu Tantular pada masa Majapahit.",
  ),
  twk(
    "Bhinneka Tunggal Ika",
    "Ketentuan bahwa lambang negara ialah Garuda Pancasila dengan semboyan Bhinneka Tunggal Ika terdapat dalam UUD NRI 1945 ...",
    ["Pasal 35", "Pasal 36", "Pasal 36B", "Pasal 36A", "Pasal 36C"],
    3,
    "Pasal 36A UUD NRI 1945 menetapkan lambang negara ialah Garuda Pancasila dengan semboyan Bhinneka Tunggal Ika. Pasal 35 mengatur bendera, Pasal 36 bahasa, dan Pasal 36B lagu kebangsaan.",
  ),
  twk(
    "Bahasa Negara",
    "Undang-undang yang mengatur Bendera, Bahasa, dan Lambang Negara, serta Lagu Kebangsaan adalah ...",
    [
      "UU Nomor 12 Tahun 2011",
      "UU Nomor 5 Tahun 2014",
      "UU Nomor 3 Tahun 2002",
      "UU Nomor 23 Tahun 2014",
      "UU Nomor 24 Tahun 2009",
    ],
    4,
    "UU Nomor 24 Tahun 2009 mengatur bendera, bahasa, dan lambang negara, serta lagu kebangsaan sebagai pelaksanaan Pasal 35 sampai 36C UUD NRI 1945.",
  ),
  twk(
    "NKRI",
    "Deklarasi yang menyatakan bahwa laut di antara dan di sekitar pulau-pulau Indonesia merupakan satu kesatuan wilayah negara adalah ...",
    [
      "Deklarasi Djuanda 1957",
      "Dekrit Presiden 5 Juli 1959",
      "Perjanjian Linggarjati 1946",
      "Konferensi Meja Bundar 1949",
      "Maklumat Wakil Presiden Nomor X 1945",
    ],
    0,
    "Deklarasi Djuanda tanggal 13 Desember 1957 menegaskan laut di sekitar dan di antara pulau-pulau Indonesia sebagai satu kesatuan wilayah NKRI, cikal bakal konsep negara kepulauan.",
  ),
  twk(
    "Integritas",
    "Menurut Pasal 12C UU Nomor 20 Tahun 2001, pegawai negeri yang menerima gratifikasi wajib melaporkannya kepada KPK paling lambat ... sejak gratifikasi diterima.",
    ["7 hari kerja", "14 hari kerja", "60 hari kerja", "30 hari kerja", "90 hari kalender"],
    3,
    "Pasal 12C ayat (2) UU No. 20 Tahun 2001 mewajibkan laporan gratifikasi kepada KPK paling lambat 30 hari kerja sejak diterima agar tidak dianggap suap.",
  ),
];

// ---------------------------------------------------------------------------
// TIU (42)
// ---------------------------------------------------------------------------
export const TIU: SeedQuestion[] = [
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 7, 11, 15, 19, 23, ... adalah ...",
    ["25", "26", "27", "28", "29"],
    2,
    "Deret aritmetika dengan beda +4: 23 + 4 = 27.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 98, 91, 84, 77, ... adalah ...",
    ["72", "70", "69", "71", "63"],
    1,
    "Setiap suku berkurang 7: 77 − 7 = 70.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 3, 6, 12, 24, 48, ... adalah ...",
    ["72", "84", "92", "108", "96"],
    4,
    "Deret geometri dengan rasio 2: 48 × 2 = 96.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 1024, 256, 64, 16, ... adalah ...",
    ["8", "6", "2", "4", "1"],
    3,
    "Setiap suku dibagi 4: 16 ÷ 4 = 4.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 2, 6, 18, 54, ... adalah ...",
    ["162", "108", "148", "216", "156"],
    0,
    "Deret geometri dengan rasio 3: 54 × 3 = 162.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 2, 3, 5, 8, 12, 17, ... adalah ...",
    ["21", "22", "25", "24", "23"],
    4,
    "Selisih antarsuku bertambah 1 (1, 2, 3, 4, 5), sehingga selisih berikutnya 6: 17 + 6 = 23.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 4, 6, 10, 16, 24, ... adalah ...",
    ["32", "33", "34", "36", "30"],
    2,
    "Selisihnya 2, 4, 6, 8, sehingga selisih berikutnya 10: 24 + 10 = 34.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 1, 2, 6, 15, 31, ... adalah ...",
    ["47", "56", "52", "60", "63"],
    1,
    "Selisihnya bilangan kuadrat 1, 4, 9, 16, sehingga selisih berikutnya 25: 31 + 25 = 56.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 3, 20, 6, 18, 9, 16, 12, ... adalah ...",
    ["15", "10", "13", "14", "18"],
    3,
    "Deret selang-seling: suku ganjil 3, 6, 9, 12 (+3) dan suku genap 20, 18, 16 (−2). Suku ke-8 adalah suku genap: 16 − 2 = 14.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 5, 2, 10, 4, 20, 8, ... adalah ...",
    ["16", "32", "24", "30", "40"],
    4,
    "Deret selang-seling: suku ganjil 5, 10, 20 (×2) dan suku genap 2, 4, 8 (×2). Suku ke-7 adalah suku ganjil: 20 × 2 = 40.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 1, 1, 2, 3, 5, 8, 13, ... adalah ...",
    ["18", "20", "21", "26", "19"],
    2,
    "Setiap suku merupakan jumlah dua suku sebelumnya: 8 + 13 = 21.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 100, 95, 85, 70, 50, ... adalah ...",
    ["30", "25", "20", "35", "15"],
    1,
    "Pengurangnya bertambah 5 (5, 10, 15, 20), sehingga berikutnya dikurangi 25: 50 − 25 = 25.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 2, 5, 11, 23, 47, ... adalah ...",
    ["95", "94", "96", "97", "93"],
    0,
    "Pola: suku sebelumnya × 2 + 1. Maka 47 × 2 + 1 = 95.",
  ),
  tiu(
    "Deret Angka",
    "Bilangan berikutnya dari deret 81, 27, 9, 3, 1, ... adalah ...",
    ["0", "1/9", "3", "1/3", "−1"],
    3,
    "Deret geometri dengan rasio 1/3: 1 × 1/3 = 1/3.",
  ),
  tiu(
    "Aritmetika",
    "Sebuah tas seharga Rp250.000 mendapat diskon 20%, kemudian diskon tambahan 10% dari harga setelah diskon pertama. Harga akhir tas adalah ...",
    ["Rp175.000", "Rp185.000", "Rp190.000", "Rp180.000", "Rp200.000"],
    3,
    "Setelah diskon 20%: 250.000 × 0,8 = 200.000. Setelah diskon 10%: 200.000 × 0,9 = Rp180.000 (bukan diskon 30% sekaligus).",
  ),
  tiu(
    "Aritmetika",
    "Gaji seorang pegawai naik dari Rp4.000.000 menjadi Rp4.600.000. Persentase kenaikan gajinya adalah ...",
    ["12%", "13%", "15%", "16%", "18%"],
    2,
    "Kenaikan = 600.000. Persentase = 600.000 ÷ 4.000.000 × 100% = 15%.",
  ),
  tiu(
    "Aritmetika",
    "Uang Rp720.000 dibagikan kepada A, B, dan C dengan perbandingan 2 : 3 : 4. Bagian B adalah ...",
    ["Rp160.000", "Rp200.000", "Rp280.000", "Rp320.000", "Rp240.000"],
    4,
    "Jumlah bagian = 2 + 3 + 4 = 9. Bagian B = 3/9 × 720.000 = Rp240.000.",
  ),
  tiu(
    "Aritmetika",
    "Perbandingan umur Ani dan Budi adalah 3 : 5. Jika selisih umur mereka 8 tahun, jumlah umur keduanya adalah ...",
    ["24 tahun", "32 tahun", "28 tahun", "36 tahun", "40 tahun"],
    1,
    "Selisih 2 bagian = 8 tahun, jadi 1 bagian = 4 tahun. Ani = 12, Budi = 20, jumlahnya 32 tahun.",
  ),
  tiu(
    "Aritmetika",
    "Sebuah bus menempuh jarak 180 km dengan kecepatan rata-rata 60 km/jam. Jika berangkat pukul 07.15, bus tiba pukul ...",
    ["09.45", "10.00", "10.30", "10.15", "10.45"],
    3,
    "Waktu tempuh = 180 ÷ 60 = 3 jam. Pukul 07.15 + 3 jam = 10.15.",
  ),
  tiu(
    "Aritmetika",
    "Seseorang pergi ke kantor dengan kecepatan 60 km/jam dan pulang melalui jalan yang sama dengan kecepatan 40 km/jam. Kecepatan rata-rata perjalanan pulang-pergi adalah ...",
    ["48 km/jam", "45 km/jam", "50 km/jam", "52 km/jam", "55 km/jam"],
    0,
    "Untuk jarak sama, rata-rata = 2 × 60 × 40 ÷ (60 + 40) = 4.800 ÷ 100 = 48 km/jam. Contoh: jarak 120 km ditempuh 2 jam + 3 jam, total 240 km ÷ 5 jam = 48.",
  ),
  tiu(
    "Aritmetika",
    "Jarak kota A dan B 210 km. Mobil dari A berkecepatan 40 km/jam dan mobil dari B berkecepatan 30 km/jam, berangkat bersamaan pukul 08.00 saling menuju. Keduanya berpapasan pukul ...",
    ["10.00", "10.30", "11.30", "12.00", "11.00"],
    4,
    "Kecepatan gabungan = 40 + 30 = 70 km/jam. Waktu = 210 ÷ 70 = 3 jam, sehingga berpapasan pukul 11.00.",
  ),
  tiu(
    "Aritmetika",
    "Nilai dari 3/4 dari 2/5 dari 600 adalah ...",
    ["160", "180", "200", "240", "150"],
    1,
    "2/5 × 600 = 240, lalu 3/4 × 240 = 180.",
  ),
  tiu(
    "Aritmetika",
    "Seorang pegawai menggunakan 1/3 gajinya untuk sewa rumah dan 1/4 untuk makan. Sisanya sebesar Rp2.500.000 ditabung. Besar gaji pegawai tersebut adalah ...",
    ["Rp5.000.000", "Rp5.500.000", "Rp6.000.000", "Rp6.500.000", "Rp7.200.000"],
    2,
    "Bagian terpakai = 1/3 + 1/4 = 7/12, sisa = 5/12. Gaji = 2.500.000 × 12/5 = Rp6.000.000.",
  ),
  tiu(
    "Aritmetika",
    "Andi dapat menyelesaikan suatu pekerjaan dalam 6 hari, sedangkan Beni dalam 12 hari. Jika bekerja bersama, pekerjaan itu selesai dalam ...",
    ["3 hari", "5 hari", "6 hari", "4 hari", "9 hari"],
    3,
    "Laju gabungan = 1/6 + 1/12 = 3/12 = 1/4 pekerjaan per hari, sehingga selesai dalam 4 hari.",
  ),
  tiu(
    "Aritmetika",
    "Rata-rata nilai 5 peserta adalah 78. Setelah satu peserta baru bergabung, rata-ratanya menjadi 80. Nilai peserta baru tersebut adalah ...",
    ["85", "88", "92", "95", "90"],
    4,
    "Jumlah awal = 5 × 78 = 390. Jumlah baru = 6 × 80 = 480. Nilai peserta baru = 480 − 390 = 90.",
  ),
  tiu(
    "Aritmetika",
    "Nilai 35% dari 240 adalah ...",
    ["84", "72", "76", "86", "96"],
    0,
    "35% × 240 = 0,35 × 240 = 84.",
  ),
  tiu(
    "Aritmetika",
    "Sebuah pekerjaan dapat diselesaikan 12 pekerja dalam 15 hari. Jika dikerjakan 20 pekerja dengan kemampuan sama, pekerjaan selesai dalam ...",
    ["8 hari", "10 hari", "9 hari", "12 hari", "25 hari"],
    2,
    "Perbandingan berbalik nilai: 12 × 15 = 180 hari-orang. 180 ÷ 20 = 9 hari.",
  ),
  tiu(
    "Aritmetika",
    "Sebuah barang dibeli seharga Rp120.000 dan dijual Rp150.000. Persentase keuntungannya adalah ...",
    ["20%", "22%", "30%", "25%", "15%"],
    3,
    "Untung = 30.000. Persentase untung = 30.000 ÷ 120.000 × 100% = 25% (dihitung dari harga beli).",
  ),
  tiu(
    "Verbal",
    "DOKTER : RUMAH SAKIT = GURU : ...",
    ["Murid", "Sekolah", "Buku", "Kapur", "Pelajaran"],
    1,
    "Dokter bekerja di rumah sakit; guru bekerja di sekolah (hubungan profesi dan tempat kerja).",
  ),
  tiu(
    "Verbal",
    "PENA : MENULIS = GUNTING : ...",
    ["Menjahit", "Melipat", "Menempel", "Mengukur", "Memotong"],
    4,
    "Pena adalah alat untuk menulis; gunting adalah alat untuk memotong (hubungan alat dan fungsi).",
  ),
  tiu(
    "Verbal",
    "AIR : HAUS = MAKANAN : ...",
    ["Kenyang", "Nasi", "Lapar", "Minum", "Piring"],
    2,
    "Air menghilangkan rasa haus; makanan menghilangkan rasa lapar.",
  ),
  tiu(
    "Verbal",
    "PADI : PETANI = IKAN : ...",
    ["Laut", "Jala", "Kolam", "Nelayan", "Perahu"],
    3,
    "Padi adalah hasil kerja petani; ikan adalah hasil kerja nelayan.",
  ),
  tiu(
    "Verbal",
    "Sinonim kata SANGKIL adalah ...",
    ["Efektif", "Efisien", "Cekatan", "Rumit", "Mahal"],
    1,
    "Sangkil berarti efisien (tepat guna dengan sumber daya hemat), sedangkan mangkus berarti efektif.",
  ),
  tiu(
    "Verbal",
    "Sinonim kata KONKRET adalah ...",
    ["Nyata", "Abstrak", "Semu", "Khayal", "Umum"],
    0,
    "Konkret berarti nyata atau benar-benar ada; abstrak, semu, dan khayal justru berlawanan maknanya.",
  ),
  tiu(
    "Verbal",
    "Sinonim kata ABSAH adalah ...",
    ["Batal", "Palsu", "Ragu", "Kuno", "Sah"],
    4,
    "Absah berarti sah atau sesuai aturan yang berlaku.",
  ),
  tiu(
    "Verbal",
    "Antonim kata SKEPTIS adalah ...",
    ["Ragu", "Curiga", "Yakin", "Kritis", "Sinis"],
    2,
    "Skeptis berarti kurang percaya atau ragu-ragu, sehingga lawan katanya adalah yakin.",
  ),
  tiu(
    "Verbal",
    "Antonim kata STATIS adalah ...",
    ["Tetap", "Diam", "Stabil", "Dinamis", "Kaku"],
    3,
    "Statis berarti dalam keadaan diam atau tidak berubah; lawan katanya dinamis (terus bergerak dan berubah).",
  ),
  tiu(
    "Verbal",
    "Antonim kata MAYORITAS adalah ...",
    ["Minoritas", "Mayoritas mutlak", "Pluralitas", "Kuantitas", "Totalitas"],
    0,
    "Mayoritas berarti bagian terbesar; lawan katanya minoritas, yaitu bagian terkecil.",
  ),
  tiu(
    "Silogisme",
    "Semua pegawai yang disiplin menerima tunjangan kinerja penuh. Rina adalah pegawai yang disiplin. Kesimpulan yang tepat adalah ...",
    [
      "Rina mungkin menerima tunjangan kinerja penuh",
      "Rina tidak menerima tunjangan kinerja penuh",
      "Semua penerima tunjangan kinerja penuh adalah Rina",
      "Rina menerima tunjangan kinerja penuh",
      "Tidak dapat ditarik kesimpulan",
    ],
    3,
    "Pola modus ponens kategoris: semua A adalah B, Rina adalah A, maka Rina adalah B.",
  ),
  tiu(
    "Silogisme",
    "Jika hujan turun, jalan menjadi licin. Jalan tidak licin. Kesimpulan yang tepat adalah ...",
    [
      "Hujan turun",
      "Hujan tidak turun",
      "Jalan licin karena hal lain",
      "Hujan turun tetapi jalan kering",
      "Tidak dapat ditarik kesimpulan",
    ],
    1,
    "Modus tollens: jika p maka q; bukan q; maka bukan p. Jadi hujan tidak turun.",
  ),
  tiu(
    "Silogisme",
    "Semua peserta yang lulus SKD mengikuti SKB. Sebagian peserta dari Kota A lulus SKD. Kesimpulan yang tepat adalah ...",
    [
      "Semua peserta dari Kota A mengikuti SKB",
      "Semua peserta SKB berasal dari Kota A",
      "Tidak ada peserta dari Kota A yang mengikuti SKB",
      "Sebagian peserta yang mengikuti SKB tidak lulus SKD",
      "Sebagian peserta dari Kota A mengikuti SKB",
    ],
    4,
    "Sebagian peserta Kota A lulus SKD, dan semua yang lulus SKD mengikuti SKB, sehingga sebagian peserta Kota A mengikuti SKB.",
  ),
  tiu(
    "Silogisme",
    "Jika rapat dimulai tepat waktu, laporan selesai hari ini. Jika laporan selesai hari ini, pimpinan menandatanganinya besok. Kesimpulan yang tepat adalah ...",
    [
      "Jika pimpinan menandatangani besok, rapat dimulai tepat waktu",
      "Jika rapat tidak dimulai tepat waktu, pimpinan tidak menandatangani besok",
      "Jika rapat dimulai tepat waktu, pimpinan menandatangani laporan besok",
      "Laporan selesai hari ini dan rapat terlambat",
      "Pimpinan pasti menandatangani laporan besok",
    ],
    2,
    "Silogisme hipotetis: jika p maka q, jika q maka r, sehingga jika p maka r. Opsi lain merupakan pembalikan atau penyangkalan yang tidak sah.",
  ),
];

// ---------------------------------------------------------------------------
// TKP (54)
// ---------------------------------------------------------------------------
export const TKP: SeedQuestion[] = [
  // Pelayanan Publik
  tkp(
    "Pelayanan Publik",
    "Sepuluh menit sebelum jam layanan berakhir, seorang warga datang dengan berkas lengkap, sementara antrean masih ada. Sikap Anda ...",
    [
      ["Menyampaikan bahwa layanan hampir tutup dan memintanya kembali besok", 1],
      ["Melayaninya hanya jika atasan mengizinkan", 3],
      ["Tetap melayaninya hingga selesai sesuai prosedur karena ia datang dalam jam layanan", 5],
      ["Memberinya nomor antrean untuk keesokan pagi", 2],
      ["Menerima berkasnya, memprosesnya esok hari, lalu mengabarinya", 4],
    ],
    "Warga yang datang dalam jam layanan berhak dilayani hingga tuntas; menunda tanpa alasan menurunkan kualitas pelayanan.",
  ),
  tkp(
    "Pelayanan Publik",
    "Seorang warga marah-marah di loket karena dokumennya belum selesai melewati waktu yang dijanjikan. Sikap Anda ...",
    [
      ["Mengecek status dokumen lalu menyampaikan hasilnya", 4],
      ["Menjelaskan bahwa keterlambatan bukan kesalahan Anda", 2],
      ["Mengarahkan warga ke bagian pengaduan", 3],
      ["Mendengarkan dengan tenang, meminta maaf, mengecek status, dan memberi kepastian waktu penyelesaian", 5],
      ["Meminta warga menunggu tanpa memberi penjelasan", 1],
    ],
    "Respons ideal meredakan emosi warga, bertanggung jawab atas layanan, dan memberi kepastian.",
  ),
  tkp(
    "Pelayanan Publik",
    "Seorang warga lanjut usia kesulitan mengisi formulir layanan daring di kantor Anda. Sikap Anda ...",
    [
      ["Memintanya mencoba sendiri terlebih dahulu", 1],
      ["Mendampinginya mengisi formulir sambil menjelaskan setiap langkah", 5],
      ["Menyarankannya datang bersama anggota keluarga lain kali", 2],
      ["Memberikan formulir kertas cadangan bila tersedia", 4],
      ["Meminta rekan yang sedang senggang untuk membantunya", 3],
    ],
    "Pelayanan publik harus ramah bagi kelompok rentan; pendampingan langsung paling memastikan kebutuhan warga terpenuhi.",
  ),
  tkp(
    "Pelayanan Publik",
    "Seorang warga menyelipkan amplop berisi uang agar berkasnya didahulukan. Sikap Anda ...",
    [
      ["Menolak uangnya tetapi tetap mendahulukan berkasnya karena kasihan", 2],
      ["Diam saja dan melanjutkan pekerjaan", 3],
      ["Menerima karena warga memberikannya dengan ikhlas", 1],
      ["Menolak dan memintanya kembali ke antrean", 4],
      ["Menolak dengan sopan dan menjelaskan bahwa layanan diberikan sesuai antrean tanpa biaya tambahan", 5],
    ],
    "ASN wajib menolak suap dan memberi layanan yang adil sesuai prosedur, disertai penjelasan agar warga memahami aturan.",
  ),
  tkp(
    "Pelayanan Publik",
    "Mesin antrean elektronik mendadak rusak saat kantor sedang ramai. Sikap Anda ...",
    [
      ["Menerapkan antrean manual yang tertib, mengumumkannya kepada warga, dan melaporkan kerusakan ke bagian TI", 5],
      ["Melaporkan kerusakan ke bagian TI lalu menunggu perbaikan", 3],
      ["Melayani warga yang paling dekat dengan loket", 2],
      ["Menutup layanan sementara sampai mesin pulih", 1],
      ["Membuat antrean manual dengan nomor tulisan tangan", 4],
    ],
    "Layanan harus tetap berjalan tertib saat ada gangguan, sambil memastikan masalah teknis ditangani.",
  ),
  tkp(
    "Pelayanan Publik",
    "Seorang warga menanyakan layanan yang ternyata bukan kewenangan unit Anda. Sikap Anda ...",
    [
      ["Menyarankannya bertanya ke meja informasi", 3],
      ["Menyampaikan bahwa itu bukan urusan unit Anda", 1],
      ["Memberi tahu nama unit yang berwenang", 4],
      ["Menyarankannya mencari informasi di internet", 2],
      ["Menjelaskan unit yang berwenang beserta persyaratannya dan membantu menghubungkan bila memungkinkan", 5],
    ],
    "Meski bukan kewenangannya, ASN tetap memberi informasi yang jelas dan memudahkan warga mendapatkan layanan.",
  ),
  tkp(
    "Pelayanan Publik",
    "Hasil survei kepuasan masyarakat menunjukkan nilai rendah pada aspek kecepatan layanan unit Anda. Sikap Anda ...",
    [
      ["Menunggu arahan atasan", 2],
      ["Menganalisis penyebabnya bersama tim, mengusulkan perbaikan alur, dan memantau hasilnya", 5],
      ["Berusaha bekerja lebih cepat secara pribadi", 3],
      ["Menganggap survei tidak mewakili kondisi sebenarnya", 1],
      ["Mendiskusikan hasil survei dengan rekan untuk mencari penyebabnya", 4],
    ],
    "Umpan balik masyarakat ditindaklanjuti secara sistematis: analisis penyebab, perbaikan, dan evaluasi.",
  ),
  tkp(
    "Pelayanan Publik",
    "Seorang pengguna kursi roda datang, sedangkan loket layanan berada di lantai dua tanpa lift. Sikap Anda ...",
    [
      ["Memintanya datang lain waktu bersama keluarga", 1],
      ["Meminta satpam membantunya menaiki tangga", 2],
      ["Turun menemui dan melayaninya di lantai satu, lalu mengusulkan layanan yang aksesibel secara permanen", 5],
      ["Meminta pendampingnya mengurus berkas ke lantai dua", 3],
      ["Turun dan melayaninya di lantai satu", 4],
    ],
    "Pelayanan harus inklusif; selain menolong saat itu, ASN mendorong perbaikan agar layanan aksesibel bagi semua.",
  ),
  tkp(
    "Pelayanan Publik",
    "Persyaratan layanan yang tercantum di situs web instansi ternyata berbeda dengan yang diberlakukan di loket, sehingga warga kebingungan. Sikap Anda ...",
    [
      ["Menyuruh warga kembali dengan berkas lengkap tanpa penjelasan", 1],
      ["Menganggap kesalahan situs web adalah tanggung jawab unit lain", 2],
      ["Menjelaskan kepada warga ketentuan yang berlaku", 3],
      ["Melaporkan ketidaksesuaian itu kepada pengelola situs web", 4],
      ["Melayani sesuai ketentuan yang berlaku, meminta maaf atas ketidaksesuaian, dan melaporkannya agar situs segera diperbarui", 5],
    ],
    "Sikap ideal menjelaskan kepada warga sekaligus memperbaiki sumber masalah informasi publik.",
  ),

  // Jejaring Kerja
  tkp(
    "Jejaring Kerja",
    "Dalam proyek lintas unit, unit lain terlambat mengirimkan data yang Anda butuhkan. Sikap Anda ...",
    [
      ["Mengirim surat pengingat resmi", 4],
      ["Membiarkannya karena itu tanggung jawab unit tersebut", 1],
      ["Menghubungi penanggung jawab unit tersebut, menanyakan kendalanya, dan menyepakati jadwal pengiriman bersama", 5],
      ["Mengerjakan bagian lain sambil menunggu", 3],
      ["Melaporkan kepada atasan bahwa unit lain menghambat", 2],
    ],
    "Koordinasi langsung dan solutif menjaga hubungan kerja sekaligus kelancaran proyek.",
  ),
  tkp(
    "Jejaring Kerja",
    "Anda baru dimutasi ke unit kerja baru dan belum mengenal sebagian besar rekan. Sikap Anda ...",
    [
      ["Menunggu rekan menyapa lebih dulu", 2],
      ["Berkenalan dengan rekan satu ruangan saja", 3],
      ["Fokus bekerja tanpa perlu berkenalan", 1],
      ["Aktif memperkenalkan diri, mempelajari peran setiap rekan, dan terlibat dalam kegiatan tim", 5],
      ["Berkenalan ketika ada keperluan pekerjaan", 4],
    ],
    "Membangun relasi secara proaktif mempercepat adaptasi dan kerja sama tim.",
  ),
  tkp(
    "Jejaring Kerja",
    "Usulan Anda dalam rapat koordinasi ditolak oleh mayoritas peserta. Sikap Anda ...",
    [
      ["Menerima keputusan, mempelajari alasan penolakan, dan mendukung pelaksanaan keputusan rapat", 5],
      ["Mengajukan ulang usulan yang sama pada rapat berikutnya", 2],
      ["Meminta penjelasan alasan penolakan", 3],
      ["Diam dan tidak lagi memberi usulan", 1],
      ["Menerima keputusan bersama", 4],
    ],
    "Menghormati keputusan bersama sambil belajar dari masukan menunjukkan kematangan dalam bekerja sama.",
  ),
  tkp(
    "Jejaring Kerja",
    "Pegawai dari instansi mitra meminta data yang Anda kelola untuk program bersama. Sikap Anda ...",
    [
      ["Memberikan seluruh data lewat aplikasi pesan pribadi agar cepat", 2],
      ["Memintanya menghubungi atasan Anda", 3],
      ["Memberikan data sesuai prosedur berbagi data dan ketentuan kerahasiaan yang berlaku", 5],
      ["Menolak karena data adalah milik unit Anda", 1],
      ["Memberikan setelah ada surat permintaan resmi yang disetujui atasan", 4],
    ],
    "Kolaborasi antarinstansi didukung, dengan tetap menjaga prosedur dan keamanan data.",
  ),
  tkp(
    "Jejaring Kerja",
    "Anda ditunjuk menjadi koordinator tim yang sebagian anggotanya lebih senior. Sikap Anda ...",
    [
      ["Menjalankan tugas sambil banyak bertanya kepada senior", 3],
      ["Menolak penunjukan karena merasa sungkan", 1],
      ["Membagi pekerjaan sesuai arahan atasan", 4],
      ["Meminta salah satu senior menggantikan peran Anda", 2],
      ["Mengajak anggota menyusun rencana kerja bersama, menghargai pengalaman mereka, dan tetap menjalankan peran koordinasi", 5],
    ],
    "Koordinator yang baik melibatkan anggota dan menghargai pengalaman tanpa melepaskan tanggung jawabnya.",
  ),
  tkp(
    "Jejaring Kerja",
    "Dua rekan dalam tim Anda berkonflik sehingga target tim terganggu. Sikap Anda ...",
    [
      ["Membicarakan masalah dengan masing-masing secara terpisah", 4],
      ["Memihak rekan yang lebih dekat dengan Anda", 1],
      ["Melaporkan kepada atasan agar ditangani", 3],
      ["Menghindari keduanya agar tidak ikut terlibat", 2],
      ["Mempertemukan keduanya untuk berdiskusi terbuka dan mencari solusi demi tujuan tim", 5],
    ],
    "Mediasi yang netral dan berorientasi pada tujuan bersama paling efektif memulihkan kerja tim.",
  ),
  tkp(
    "Jejaring Kerja",
    "Sebuah komunitas masyarakat menawarkan diri membantu sosialisasi program instansi Anda. Sikap Anda ...",
    [
      ["Menerima kerja sama tanpa kajian", 2],
      ["Menyambut baik, mengkaji kesesuaiannya dengan program, dan menyusun kesepakatan kerja sama sesuai aturan", 5],
      ["Memintanya mengajukan permohonan tertulis lalu menunggu", 3],
      ["Menolak karena program cukup dijalankan instansi sendiri", 1],
      ["Menyampaikan tawaran tersebut kepada atasan", 4],
    ],
    "Kemitraan dengan masyarakat memperluas jangkauan program bila dikelola sesuai ketentuan.",
  ),
  tkp(
    "Jejaring Kerja",
    "Unit lain membutuhkan keahlian Anda, sementara pekerjaan Anda sendiri cukup banyak. Sikap Anda ...",
    [
      ["Menolak karena bukan tugas pokok Anda", 1],
      ["Menunda bantuan sampai seluruh pekerjaan Anda selesai", 2],
      ["Membantu di luar jam kerja", 3],
      ["Membantu dengan mengatur jadwal agar pekerjaan sendiri tetap selesai, setelah berkoordinasi dengan atasan", 5],
      ["Membagikan panduan tertulis agar mereka dapat mengerjakannya sendiri", 4],
    ],
    "Berbagi keahlian memperkuat jejaring kerja, dengan pengaturan prioritas yang dikomunikasikan kepada atasan.",
  ),
  tkp(
    "Jejaring Kerja",
    "Pimpinan memuji hasil kerja tim Anda, tetapi hanya menyebut nama Anda. Sikap Anda ...",
    [
      ["Diam saja", 2],
      ["Menegaskan bahwa Anda yang paling berperan", 1],
      ["Berterima kasih lalu menyampaikan pujian tersebut kepada tim", 4],
      ["Menyampaikan bahwa hasil itu merupakan kerja seluruh tim dan menyebut kontribusi rekan-rekan", 5],
      ["Berterima kasih kepada pimpinan", 3],
    ],
    "Mengakui kontribusi tim secara terbuka menjaga kepercayaan dan semangat kerja sama.",
  ),

  // Sosial Budaya
  tkp(
    "Sosial Budaya",
    "Anda ditempatkan di daerah yang adat dan bahasanya berbeda dari daerah asal Anda. Sikap Anda ...",
    [
      ["Bergaul terutama dengan sesama pendatang", 2],
      ["Mengajukan pindah tugas", 1],
      ["Mempelajari adat dan bahasa setempat serta menghormatinya dalam bekerja dan bergaul", 5],
      ["Menyesuaikan diri secara bertahap", 4],
      ["Bertanya kepada rekan bila ada hal yang tidak dipahami", 3],
    ],
    "ASN harus mampu beradaptasi dan menghormati keragaman budaya di tempat tugas.",
  ),
  tkp(
    "Sosial Budaya",
    "Kantor mengadakan acara perayaan hari besar keagamaan yang berbeda dengan agama Anda. Sikap Anda ...",
    [
      ["Hadir sebentar lalu kembali bekerja", 2],
      ["Turut hadir dan membantu persiapan acara dengan tetap menjaga keyakinan masing-masing", 5],
      ["Tidak hadir tanpa alasan", 1],
      ["Mengucapkan selamat melalui pesan", 3],
      ["Hadir dalam acara kantor tersebut", 4],
    ],
    "Toleransi aktif mempererat kebersamaan tanpa mengorbankan keyakinan pribadi.",
  ),
  tkp(
    "Sosial Budaya",
    "Seorang rekan sering dijadikan bahan candaan karena logat daerahnya. Sikap Anda ...",
    [
      ["Tidak ikut tertawa", 3],
      ["Ikut tertawa agar suasana tetap cair", 1],
      ["Mengingatkan rekan-rekan bahwa candaan itu tidak pantas dan mengajak saling menghargai", 5],
      ["Membiarkannya karena hanya bercanda", 2],
      ["Menghibur rekan yang menjadi sasaran candaan", 4],
    ],
    "Menghentikan perundungan berbasis identitas daerah menjaga lingkungan kerja yang saling menghormati.",
  ),
  tkp(
    "Sosial Budaya",
    "Masyarakat adat di wilayah kerja Anda kesulitan memahami penjelasan program karena perbedaan bahasa. Sikap Anda ...",
    [
      ["Memberikan brosur tertulis saja", 2],
      ["Meminta warga belajar bahasa Indonesia terlebih dahulu", 1],
      ["Menjelaskan dalam bahasa Indonesia dengan lebih pelan", 3],
      ["Meminta rekan yang menguasai bahasa daerah membantu menjelaskan", 4],
      ["Menggunakan bahasa sederhana dan menggandeng tokoh adat atau penerjemah setempat agar pesan tersampaikan", 5],
    ],
    "Komunikasi yang peka budaya dan melibatkan tokoh lokal membuat program diterima dengan baik.",
  ),
  tkp(
    "Sosial Budaya",
    "Kantor dan warga sekitar mengadakan kerja bakti lingkungan pada hari Sabtu. Sikap Anda ...",
    [
      ["Ikut berpartisipasi dan mengajak rekan-rekan lain", 5],
      ["Ikut bila tidak ada acara pribadi", 3],
      ["Tidak ikut karena hari libur", 1],
      ["Ikut berpartisipasi", 4],
      ["Menyumbang konsumsi tanpa hadir", 2],
    ],
    "Gotong royong mempererat hubungan instansi dengan masyarakat sekitar.",
  ),
  tkp(
    "Sosial Budaya",
    "Dalam diskusi, pendapat Anda dibantah dengan nada lugas oleh rekan yang budayanya terbiasa berbicara terus terang. Sikap Anda ...",
    [
      ["Menyampaikan secara pribadi bahwa Anda kurang nyaman", 3],
      ["Memahami perbedaan gaya bicara, fokus pada substansi, dan menanggapi argumennya dengan tenang", 5],
      ["Menceritakan ketersinggungan Anda kepada rekan lain", 1],
      ["Menanggapi dengan tenang", 4],
      ["Menahan diri dan tidak lagi berpendapat", 2],
    ],
    "Memahami perbedaan gaya komunikasi antarbudaya membantu diskusi tetap produktif.",
  ),
  tkp(
    "Sosial Budaya",
    "Atasan meminta pendapat Anda tentang calon anggota tim; salah satu kandidat berasal dari suku yang sama dengan Anda. Sikap Anda ...",
    [
      ["Merekomendasikan kandidat dari suku yang sama", 1],
      ["Memberikan penilaian yang sama untuk semua kandidat", 2],
      ["Menyampaikan potensi konflik kepentingan dan menilai semua kandidat secara objektif berdasarkan kompetensi", 5],
      ["Meminta atasan menilai sendiri", 3],
      ["Menilai secara objektif berdasarkan kompetensi", 4],
    ],
    "Penilaian harus bebas dari primordialisme dan transparan terhadap potensi konflik kepentingan.",
  ),
  tkp(
    "Sosial Budaya",
    "Warga mengundang instansi Anda menghadiri upacara adat, dan Anda diminta mewakili. Sikap Anda ...",
    [
      ["Mengirim ucapan tertulis saja", 2],
      ["Hadir dengan menghormati tata cara adat setelah berkoordinasi dengan atasan", 5],
      ["Meminta rekan lain yang hadir", 3],
      ["Menolak karena bukan kegiatan kedinasan", 1],
      ["Hadir sebagai bentuk penghormatan", 4],
    ],
    "Kehadiran yang menghormati adat setempat membangun kepercayaan masyarakat kepada instansi.",
  ),
  tkp(
    "Sosial Budaya",
    "Di grup percakapan kantor beredar meme yang merendahkan kelompok etnis tertentu. Sikap Anda ...",
    [
      ["Memberi reaksi tertawa", 1],
      ["Melaporkan kepada admin grup agar dihapus", 3],
      ["Tidak menanggapi", 2],
      ["Menegur pengirim secara pribadi", 4],
      ["Mengingatkan pengirim dan anggota grup bahwa konten itu tidak pantas dan dapat memecah persatuan", 5],
    ],
    "Konten yang merendahkan etnis perlu dihentikan secara tegas dan santun demi menjaga persatuan.",
  ),

  // Teknologi Informasi
  tkp(
    "Teknologi Informasi",
    "Kantor menerapkan aplikasi persuratan elektronik baru dan Anda belum terbiasa menggunakannya. Sikap Anda ...",
    [
      ["Tetap menggunakan surat manual", 1],
      ["Menunggu pelatihan resmi", 3],
      ["Mempelajari panduan, mengikuti pelatihan, lalu menggunakannya dalam pekerjaan sehari-hari", 5],
      ["Menggunakan aplikasi hanya bila diwajibkan", 2],
      ["Belajar dari rekan yang sudah mahir", 4],
    ],
    "ASN perlu proaktif menguasai teknologi baru untuk mendukung birokrasi digital.",
  ),
  tkp(
    "Teknologi Informasi",
    "Anda menerima surel yang mengatasnamakan bagian TI dan meminta kata sandi akun dinas Anda. Sikap Anda ...",
    [
      ["Memverifikasi ke bagian TI sebelum menanggapi", 4],
      ["Memberikan kata sandi karena pengirim mengaku dari bagian TI", 1],
      ["Menanyakan kepada rekan apakah mereka menerima surel serupa", 2],
      ["Tidak memberikan kata sandi, memverifikasi ke bagian TI, dan melaporkan surel itu sebagai dugaan phishing", 5],
      ["Mengabaikan dan menghapus surel tersebut", 3],
    ],
    "Kata sandi tidak boleh dibagikan; melaporkan phishing melindungi seluruh organisasi.",
  ),
  tkp(
    "Teknologi Informasi",
    "Seorang rekan ingin meminjam akun sistem Anda karena hak aksesnya belum aktif. Sikap Anda ...",
    [
      ["Meminjamkan akun dengan syarat hanya untuk hari itu", 2],
      ["Menolak dengan sopan dan membantunya mengajukan aktivasi akses kepada admin sistem", 5],
      ["Memberikan kata sandi akun Anda", 1],
      ["Menolak dan menyarankannya menghubungi admin sistem", 4],
      ["Mengoperasikan sistem untuknya dengan akun Anda sambil menunggu aksesnya aktif", 3],
    ],
    "Akun bersifat pribadi demi akuntabilitas; solusi terbaik adalah membantu rekan memperoleh akses resmi.",
  ),
  tkp(
    "Teknologi Informasi",
    "Pimpinan meminta rekap data bulanan yang biasanya dikerjakan manual selama dua hari. Sikap Anda ...",
    [
      ["Mengerjakan secara manual seperti biasa", 2],
      ["Menggunakan rumus lembar kerja agar lebih cepat", 4],
      ["Meminta bantuan rekan agar cepat selesai", 3],
      ["Memanfaatkan aplikasi pengolah data untuk mengotomatisasi rekap dan membagikan templatnya kepada tim", 5],
      ["Meminta tambahan waktu kepada pimpinan", 1],
    ],
    "Pemanfaatan teknologi untuk efisiensi yang dapat dipakai bersama memberi nilai tambah terbesar.",
  ),
  tkp(
    "Teknologi Informasi",
    "Anda menemukan celah keamanan pada aplikasi layanan publik milik instansi. Sikap Anda ...",
    [
      ["Mengunggah temuan ke media sosial agar segera diperbaiki", 1],
      ["Mencatat temuan untuk disampaikan pada rapat bulanan", 3],
      ["Melaporkan kepada atasan", 4],
      ["Memberi tahu rekan agar berhati-hati", 2],
      ["Segera melaporkannya kepada pengelola sistem sesuai prosedur dan tidak menyebarluaskannya", 5],
    ],
    "Celah keamanan harus dilaporkan cepat melalui jalur resmi tanpa membuka informasi yang dapat disalahgunakan.",
  ),
  tkp(
    "Teknologi Informasi",
    "Instansi menawarkan pelatihan daring analisis data yang bersifat sukarela. Sikap Anda ...",
    [
      ["Mengikuti pelatihan dan menerapkan hasilnya untuk meningkatkan kualitas pekerjaan", 5],
      ["Mengikuti jika memperoleh sertifikat", 3],
      ["Meminta materi dari rekan yang mengikuti", 2],
      ["Tidak mengikuti karena tidak wajib", 1],
      ["Mengikuti pelatihan tersebut", 4],
    ],
    "Pengembangan kompetensi digital secara mandiri dan penerapannya dalam pekerjaan adalah sikap ideal.",
  ),
  tkp(
    "Teknologi Informasi",
    "Seorang warga mengeluh aplikasi layanan daring instansi sulit digunakan. Sikap Anda ...",
    [
      ["Memberikan nomor pusat bantuan", 3],
      ["Mengatakan bahwa aplikasi itu sebenarnya mudah", 1],
      ["Membantu warga menyelesaikan layanannya dan mencatat masukannya untuk disampaikan kepada pengembang aplikasi", 5],
      ["Menyarankan warga datang langsung ke kantor", 2],
      ["Membantu warga menggunakan aplikasi", 4],
    ],
    "Selain membantu warga, masukan pengguna perlu diteruskan agar aplikasi terus diperbaiki.",
  ),
  tkp(
    "Teknologi Informasi",
    "Anda harus menyelesaikan pekerjaan berisi data pribadi warga menggunakan laptop dinas di tempat umum. Sikap Anda ...",
    [
      ["Menyalin data ke diska lepas pribadi agar praktis", 1],
      ["Menggunakan Wi-Fi publik dengan hati-hati", 2],
      ["Menunda pekerjaan sampai kembali ke kantor", 3],
      ["Menggunakan jaringan aman seperti VPN atau hotspot pribadi, mengunci layar saat ditinggal, dan menjaga kerahasiaan data", 5],
      ["Hanya mengerjakan dokumen yang tidak berisi data pribadi", 4],
    ],
    "Data pribadi warga wajib dilindungi dengan praktik keamanan informasi yang baik di mana pun bekerja.",
  ),
  tkp(
    "Teknologi Informasi",
    "Di grup percakapan beredar informasi kebijakan instansi yang sumbernya tidak jelas. Sikap Anda ...",
    [
      ["Bertanya di grup apakah informasi itu benar", 2],
      ["Meneruskannya ke grup lain agar banyak yang tahu", 1],
      ["Memeriksa kebenarannya melalui kanal resmi instansi dan mengingatkan grup agar tidak menyebarkan sebelum terverifikasi", 5],
      ["Tidak ikut menyebarkannya", 3],
      ["Memeriksa kebenarannya melalui kanal resmi", 4],
    ],
    "Verifikasi melalui sumber resmi dan mencegah penyebaran hoaks adalah literasi digital yang diharapkan dari ASN.",
  ),

  // Profesionalisme
  tkp(
    "Profesionalisme",
    "Dua atasan memberi Anda tugas dengan tenggat yang sama. Sikap Anda ...",
    [
      ["Mengerjakan tugas dari atasan yang jabatannya lebih tinggi", 3],
      ["Meminta salah satu tugas dialihkan ke rekan tanpa koordinasi", 1],
      ["Lembur untuk menyelesaikan keduanya", 4],
      ["Menyusun prioritas, mengomunikasikannya kepada kedua atasan, dan menyelesaikan sesuai kesepakatan", 5],
      ["Mengerjakan yang paling mudah terlebih dahulu", 2],
    ],
    "Komunikasi prioritas yang terbuka menjamin kedua tugas tertangani tanpa mengorbankan kualitas.",
  ),
  tkp(
    "Profesionalisme",
    "Anda menemukan kesalahan pada laporan yang sudah dikirim ke atasan. Sikap Anda ...",
    [
      ["Menunggu atasan menyadarinya", 1],
      ["Memperbaikinya pada laporan berikutnya", 3],
      ["Segera memberi tahu atasan, mengirim perbaikan, dan memeriksa ulang laporan lainnya", 5],
      ["Memperbaiki diam-diam di arsip sendiri", 2],
      ["Mengirim perbaikan disertai penjelasan singkat", 4],
    ],
    "Bertanggung jawab atas kesalahan dan mencegah terulangnya adalah ciri profesionalisme.",
  ),
  tkp(
    "Profesionalisme",
    "Seorang rekan sering terlambat dan meminta Anda mengisikan presensinya. Sikap Anda ...",
    [
      ["Mengisikan karena kasihan", 1],
      ["Menolak dengan sopan", 4],
      ["Mengisikan sekali ini saja", 2],
      ["Melaporkan langsung kepada atasan tanpa menegurnya", 3],
      ["Menolak, mengingatkan pentingnya disiplin, dan menyarankannya mengatasi penyebab keterlambatan", 5],
    ],
    "Memanipulasi presensi melanggar integritas; sikap ideal menolak sekaligus membantu rekan memperbaiki diri.",
  ),
  tkp(
    "Profesionalisme",
    "Atasan memberi Anda tugas di luar bidang keahlian Anda. Sikap Anda ...",
    [
      ["Menerima dan mengerjakan semampunya", 3],
      ["Menolak tugas tersebut", 1],
      ["Meminta tugas diberikan kepada orang lain", 2],
      ["Menerima, mempelajari hal yang dibutuhkan, dan berkonsultasi bila menemui kendala", 5],
      ["Menerima sambil meminta bimbingan rekan yang ahli", 4],
    ],
    "Kesediaan belajar dan bertanggung jawab atas tugas baru menunjukkan profesionalisme.",
  ),
  tkp(
    "Profesionalisme",
    "Keluarga mendesak Anda memakai kendaraan dinas untuk acara keluarga di akhir pekan. Sikap Anda ...",
    [
      ["Menggunakannya karena tidak ada yang mengetahui", 1],
      ["Menjelaskan kepada keluarga bahwa kendaraan dinas hanya untuk kepentingan dinas dan menggunakan kendaraan lain", 5],
      ["Menanyakan kepada atasan apakah boleh", 3],
      ["Menolak permintaan keluarga", 4],
      ["Menggunakannya sebentar lalu mengembalikannya dalam keadaan bersih", 2],
    ],
    "Fasilitas negara tidak boleh digunakan untuk kepentingan pribadi; menjelaskan alasannya membangun pemahaman keluarga.",
  ),
  tkp(
    "Profesionalisme",
    "Pekerjaan Anda selesai lebih cepat dari jadwal. Sikap Anda ...",
    [
      ["Memeriksa ulang hasil pekerjaan", 3],
      ["Menyimpan hasil hingga tenggat tiba", 2],
      ["Memeriksa ulang kualitas hasil, melaporkannya, dan menawarkan diri membantu pekerjaan lain", 5],
      ["Menggunakan waktu luang untuk urusan pribadi", 1],
      ["Melaporkan hasil kepada atasan", 4],
    ],
    "Menjaga mutu dan memanfaatkan waktu kerja untuk kontribusi lebih menunjukkan etos kerja tinggi.",
  ),
  tkp(
    "Profesionalisme",
    "Atasan mengkritik kinerja Anda di hadapan rekan-rekan. Sikap Anda ...",
    [
      ["Diam saja", 3],
      ["Membela diri di depan rekan-rekan", 2],
      ["Merasa tersinggung dan bekerja seadanya", 1],
      ["Menerima kritik dengan lapang dada", 4],
      ["Menerima kritik sebagai masukan, menanyakan hal yang perlu diperbaiki, lalu memperbaikinya", 5],
    ],
    "Kritik diterima sebagai bahan perbaikan dan ditindaklanjuti dengan tindakan nyata.",
  ),
  tkp(
    "Profesionalisme",
    "Atasan meminta Anda mengubah angka realisasi agar target unit terlihat tercapai. Sikap Anda ...",
    [
      ["Menolak dengan sopan, menjelaskan pentingnya data yang jujur, dan menawarkan penjelasan atas capaian sebenarnya", 5],
      ["Mengubah data jika ada perintah tertulis", 2],
      ["Menolak mengubah data", 4],
      ["Langsung mengubah data sesuai permintaan", 1],
      ["Menunda dan berharap atasan berubah pikiran", 3],
    ],
    "Integritas data tidak boleh dikorbankan; penolakan disertai solusi menjaga akuntabilitas.",
  ),
  tkp(
    "Profesionalisme",
    "Menurut Anda, salah satu SOP di unit kerja tidak efisien. Sikap Anda ...",
    [
      ["Mengabaikan SOP dan memakai cara sendiri", 1],
      ["Mengusulkan perbaikan kepada atasan", 4],
      ["Menjalankan SOP apa adanya", 3],
      ["Mengeluhkan SOP kepada rekan", 2],
      ["Menjalankan SOP yang berlaku sambil menyusun usulan perbaikan berbasis data kepada atasan", 5],
    ],
    "Taat aturan sambil berinovasi melalui jalur resmi adalah sikap profesional.",
  ),

  // Anti-Radikalisme
  tkp(
    "Anti-Radikalisme",
    "Seorang rekan membagikan ajakan di grup kantor untuk menolak Pancasila sebagai dasar negara. Sikap Anda ...",
    [
      ["Mengabaikan pesan tersebut", 2],
      ["Menegur rekan tersebut", 4],
      ["Menolak ajakan itu, mengingatkan bahwa ASN wajib setia pada Pancasila, dan melaporkannya kepada atasan", 5],
      ["Melaporkan kepada admin grup", 3],
      ["Ikut berdiskusi mendukung ajakan itu", 1],
    ],
    "ASN wajib setia pada Pancasila dan NKRI; ajakan yang bertentangan harus ditolak dan dilaporkan.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Tetangga mengajak Anda ke sebuah kajian yang ternyata mengajarkan bahwa kelompok berbeda keyakinan boleh dimusuhi. Sikap Anda ...",
    [
      ["Tetap mengikuti karena menghormati tetangga", 1],
      ["Berhenti mengikuti kajian tersebut", 3],
      ["Tidak lagi mengikuti, menjelaskan bahaya ajaran itu kepada tetangga, dan melapor kepada tokoh masyarakat atau aparat bila mengarah pada kekerasan", 5],
      ["Tetap ikut tetapi tidak mempercayainya", 2],
      ["Berhenti mengikuti dan mengingatkan tetangga", 4],
    ],
    "Ajaran yang menebar permusuhan harus dijauhi dan dicegah penyebarannya dengan melibatkan pihak berwenang.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Anda menemukan akun media sosial yang menyebarkan konten provokatif mengadu domba antarsuku. Sikap Anda ...",
    [
      ["Membalas dengan komentar keras", 2],
      ["Membagikannya agar orang lain tahu", 1],
      ["Melaporkan akun tersebut ke platform", 4],
      ["Tidak membagikannya", 3],
      ["Tidak membagikan, melaporkan akun ke platform atau kanal aduan resmi, dan menyebarkan informasi penyeimbang", 5],
    ],
    "Melawan provokasi dilakukan dengan memutus penyebaran, melapor, dan menghadirkan narasi yang menyejukkan.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Dalam obrolan kantor, seseorang berpendapat bahwa kekerasan sah digunakan untuk memperjuangkan keyakinan. Sikap Anda ...",
    [
      ["Mengalihkan topik pembicaraan", 3],
      ["Menyampaikan dengan santun bahwa kekerasan bertentangan dengan Pancasila dan hukum, serta mengajak menyelesaikan perbedaan secara damai", 5],
      ["Mengiyakan agar tidak terjadi perdebatan", 1],
      ["Menyatakan tidak setuju", 4],
      ["Diam saja", 2],
    ],
    "Pandangan yang membenarkan kekerasan perlu diluruskan dengan argumen berbasis nilai Pancasila dan hukum.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Suatu pihak menawarkan dana bagi komunitas Anda dengan syarat ikut menyebarkan paham anti-NKRI. Sikap Anda ...",
    [
      ["Menerima karena komunitas membutuhkan dana", 1],
      ["Meminta pendapat anggota komunitas", 3],
      ["Menolak bantuan, menjelaskan alasannya kepada komunitas, dan melaporkannya kepada pihak berwenang", 5],
      ["Menerima dana tanpa menjalankan syaratnya", 2],
      ["Menolak bantuan tersebut", 4],
    ],
    "Bantuan bersyarat paham anti-NKRI harus ditolak dan dilaporkan karena mengancam keutuhan bangsa.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Seorang remaja di lingkungan Anda mulai bersikap intoleran setelah aktif di grup daring tertutup. Sikap Anda ...",
    [
      ["Menjauhinya", 2],
      ["Memberi tahu orang tuanya", 4],
      ["Membiarkannya karena itu urusan pribadi", 1],
      ["Mengajaknya berdialog secara hangat, melibatkan keluarga atau tokoh masyarakat, dan mengenalkan nilai toleransi", 5],
      ["Menasihatinya sekali", 3],
    ],
    "Pencegahan radikalisasi efektif melalui dialog yang hangat dan dukungan lingkungan terdekat.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Anda diundang menjadi pembicara di acara yang ternyata mengusung penggantian ideologi negara. Sikap Anda ...",
    [
      ["Hadir sebagai pembicara karena honornya menarik", 1],
      ["Hadir sebagai peserta saja", 2],
      ["Menolak undangan tersebut", 4],
      ["Hadir tetapi menyampaikan materi tentang Pancasila", 3],
      ["Menolak undangan, menegaskan kesetiaan pada Pancasila, dan melaporkannya kepada atasan", 5],
    ],
    "ASN tidak boleh terlibat dalam kegiatan yang bertentangan dengan Pancasila dan perlu melaporkannya.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Instansi Anda mengadakan program penguatan wawasan kebangsaan bagi pegawai. Sikap Anda ...",
    [
      ["Hadir hanya untuk mengisi presensi", 2],
      ["Mengikuti secara aktif dan menyebarkan nilai yang diperoleh kepada lingkungan sekitar", 5],
      ["Tidak mengikuti", 1],
      ["Mengikuti secara aktif", 4],
      ["Mengikuti karena merupakan kewajiban", 3],
    ],
    "Wawasan kebangsaan yang dihayati dan ditularkan memperkuat ketahanan terhadap paham radikal.",
  ),
  tkp(
    "Anti-Radikalisme",
    "Rekan kerja menyatakan enggan melayani warga yang berbeda agama dengannya. Sikap Anda ...",
    [
      ["Menyetujui sikap rekan tersebut", 1],
      ["Mengambil alih pelayanan warga tersebut", 3],
      ["Mengingatkan bahwa ASN wajib melayani tanpa diskriminasi, mengajaknya berdiskusi, dan melapor kepada atasan bila sikap itu berlanjut", 5],
      ["Membiarkannya", 2],
      ["Menegur rekan tersebut", 4],
    ],
    "Pelayanan tanpa diskriminasi adalah kewajiban ASN; sikap eksklusif perlu diluruskan sejak dini.",
  ),
];

// ---------------------------------------------------------------------------
// LESSONS (6)
// ---------------------------------------------------------------------------
export const LESSONS: SeedLesson[] = [
  {
    topic: "TWK",
    title: "Pancasila sebagai dasar negara",
    body: `Pancasila adalah dasar negara Republik Indonesia sekaligus pandangan hidup bangsa. Dalam soal TWK, materi Pancasila hampir selalu muncul, baik berupa fakta sejarah perumusannya maupun penerapan nilai setiap sila dalam kehidupan sehari-hari.

Perumusan Pancasila berawal dari sidang pertama BPUPKI pada 29 Mei sampai 1 Juni 1945. BPUPKI dibentuk pada 29 April 1945 dan diketuai dr. K.R.T. Radjiman Wedyodiningrat. Pada 1 Juni 1945 Ir. Soekarno menyampaikan pidato yang memperkenalkan nama Pancasila, sehingga tanggal itu diperingati sebagai Hari Lahir Pancasila. Panitia Sembilan kemudian merumuskan Piagam Jakarta yang ditandatangani pada 22 Juni 1945.

Rumusan yang sah adalah yang tercantum dalam alinea keempat Pembukaan UUD 1945, disahkan oleh PPKI pada 18 Agustus 1945. Pada sidang itu tujuh kata dalam sila pertama Piagam Jakarta dihapus sehingga menjadi Ketuhanan Yang Maha Esa. Keputusan ini diambil demi menjaga persatuan seluruh rakyat Indonesia.

Kedudukan Pancasila juga ditegaskan dalam peraturan perundang-undangan. Pasal 2 UU Nomor 12 Tahun 2011 menyatakan Pancasila merupakan sumber segala sumber hukum negara. Artinya, setiap peraturan tidak boleh bertentangan dengan nilai-nilai Pancasila.

Hafalkan lambang setiap sila pada perisai Garuda Pancasila:
- Sila pertama: bintang
- Sila kedua: rantai
- Sila ketiga: pohon beringin
- Sila keempat: kepala banteng
- Sila kelima: padi dan kapas

Soal penerapan nilai biasanya berupa contoh perilaku. Kuncinya adalah mengenali kata kunci. Toleransi beragama dan kebebasan beribadah mengarah ke sila pertama. Menghormati martabat manusia dan membela kebenaran mengarah ke sila kedua. Mengutamakan kepentingan bangsa, cinta tanah air, dan bangga berbangsa Indonesia mengarah ke sila ketiga. Musyawarah, menghormati hasil keputusan bersama, dan tidak memaksakan kehendak mengarah ke sila keempat. Pemerataan, gotong royong untuk kesejahteraan bersama, serta tidak bersikap boros mengarah ke sila kelima.

Strategi mengerjakan soal Pancasila:
- Baca seluruh pilihan sebelum menjawab, karena distraktor sering memakai sila yang berdekatan maknanya.
- Bedakan peristiwa dan tanggal: 1 Juni (pidato Soekarno), 22 Juni (Piagam Jakarta), 18 Agustus (pengesahan oleh PPKI).
- Untuk soal perilaku, cari nilai yang paling dominan, bukan sekadar nilai yang ikut tersentuh.

Dengan memahami sejarah dan makna setiap sila, Anda tidak hanya siap menjawab soal, tetapi juga siap menjalankan peran sebagai aparatur yang setia pada dasar negara.`,
  },
  {
    topic: "TWK",
    title: "Pokok-pokok UUD NRI 1945",
    body: `UUD NRI 1945 adalah hukum dasar tertulis tertinggi di Indonesia. Antara tahun 1999 dan 2002, MPR melakukan empat kali perubahan, sehingga banyak pasal yang perlu dipahami dalam bentuk setelah amandemen. Soal TWK sering menanyakan bunyi pasal, lembaga yang berwenang, atau nomor pasal dari suatu ketentuan.

Mulailah dari Pasal 1. Ayat (1) menyatakan Negara Indonesia ialah negara kesatuan yang berbentuk republik. Ayat (2) menyatakan kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar. Ayat (3) menegaskan Indonesia adalah negara hukum. Ingat bahwa rumusan lama ayat (2), yaitu dilakukan sepenuhnya oleh MPR, sudah tidak berlaku.

Kenali pembagian kewenangan lembaga negara:
- MPR berwenang mengubah dan menetapkan UUD (Pasal 3 ayat 1).
- Presiden memegang kekuasaan pemerintahan (Pasal 4 ayat 1), dipilih berpasangan secara langsung oleh rakyat (Pasal 6A ayat 1), dan dapat dipilih kembali hanya untuk satu kali masa jabatan (Pasal 7).
- DPR memegang kekuasaan membentuk undang-undang (Pasal 20 ayat 1).
- BPK memeriksa pengelolaan dan tanggung jawab keuangan negara (Pasal 23E).
- Mahkamah Konstitusi antara lain menguji undang-undang terhadap UUD (Pasal 24C).

Hak dan kewajiban warga negara juga sering diujikan. Pasal 27 ayat (3) mengatur hak dan kewajiban ikut serta dalam upaya pembelaan negara. Pasal 29 ayat (2) menjamin kemerdekaan memeluk agama dan beribadat. Pasal 31 ayat (4) mewajibkan anggaran pendidikan sekurang-kurangnya dua puluh persen dari APBN dan APBD. Pasal 33 ayat (3) menyatakan kekayaan alam dikuasai negara untuk sebesar-besar kemakmuran rakyat, dan Pasal 34 ayat (1) menyatakan fakir miskin dan anak terlantar dipelihara oleh negara.

Atribut negara diatur dalam Pasal 35 sampai 36C: bendera Sang Merah Putih, bahasa negara Bahasa Indonesia, lambang Garuda Pancasila dengan semboyan Bhinneka Tunggal Ika, dan lagu kebangsaan Indonesia Raya. Pelaksanaannya diatur dalam UU Nomor 24 Tahun 2009.

Satu ketentuan penting lainnya adalah Pasal 37 ayat (5): khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan.

Tips belajar:
- Buat kartu hafalan berisi nomor pasal di satu sisi dan isinya di sisi lain.
- Kelompokkan pasal berdasarkan tema: lembaga negara, hak warga, ekonomi, dan atribut negara.
- Waspadai distraktor yang memakai rumusan sebelum amandemen.`,
  },
  {
    topic: "TIU",
    title: "Strategi deret angka",
    body: `Soal deret angka menguji kemampuan Anda menemukan pola dengan cepat. Kebanyakan soal dapat diselesaikan dalam kurang dari satu menit jika Anda memeriksa pola secara berurutan, dari yang paling sederhana hingga yang paling rumit.

Langkah pertama adalah menghitung selisih antarsuku. Jika selisihnya tetap, deret tersebut adalah deret aritmetika. Contoh: 7, 11, 15, 19 memiliki selisih 4, sehingga suku berikutnya 23.

Jika selisihnya tidak tetap, periksa perbandingan antarsuku. Deret seperti 3, 6, 12, 24 dikalikan 2 setiap langkah, sehingga termasuk deret geometri. Perhatikan juga deret yang dibagi, misalnya 1024, 256, 64, yang dibagi 4.

Langkah ketiga adalah deret bertingkat. Tuliskan selisih pertama, lalu cari pola pada selisih tersebut. Contoh: 1, 2, 6, 15, 31 memiliki selisih 1, 4, 9, 16 yang merupakan bilangan kuadrat. Selisih berikutnya 25, sehingga jawabannya 56. Pola selisih bisa berupa aritmetika, geometri, bilangan kuadrat, atau bilangan prima.

Langkah keempat adalah deret selang-seling. Jika deret terlihat naik turun tidak beraturan, pisahkan suku ganjil dan suku genap. Contoh: 3, 20, 6, 18, 9, 16 terdiri atas dua deret, yaitu 3, 6, 9 dan 20, 18, 16. Tentukan apakah suku yang ditanyakan termasuk kelompok ganjil atau genap sebelum menghitung.

Pola lain yang perlu dikenali:
- Fibonacci: setiap suku adalah jumlah dua suku sebelumnya (1, 1, 2, 3, 5, 8).
- Operasi campuran: dikali lalu ditambah, misalnya 2, 5, 11, 23, 47 dengan pola ×2 + 1.
- Pangkat: 1, 4, 9, 16 (kuadrat) atau 1, 8, 27, 64 (kubik).

Tips menghemat waktu:
- Tulis selisih di atas deret secara langsung agar pola cepat terlihat.
- Jika deret membesar sangat cepat, curigai perkalian atau pangkat, bukan penjumlahan.
- Gunakan pilihan jawaban untuk mengecek: masukkan jawaban ke dalam pola dan pastikan konsisten.
- Jika dalam 60 detik pola belum ditemukan, tandai soal dan lanjutkan; kembali setelah soal lain selesai.

Latihan rutin adalah kunci. Semakin banyak pola yang Anda kenali, semakin cepat Anda menebak jenis deret hanya dengan melihat beberapa suku pertamanya.`,
  },
  {
    topic: "TIU",
    title: "Aritmetika cepat: persentase & perbandingan",
    body: `Soal cerita aritmetika di TIU umumnya memakai angka yang ramah hitungan. Tantangannya bukan pada kerumitan angka, tetapi pada ketelitian menerjemahkan cerita menjadi operasi matematika.

Persentase adalah bagian per seratus. Untuk menghitung 35 persen dari 240, ubah menjadi 0,35 × 240 = 84. Trik cepat: hitung 10 persen terlebih dahulu (24), lalu kalikan atau gabungkan sesuai kebutuhan. Tiga puluh lima persen sama dengan tiga kali 10 persen ditambah 5 persen, yaitu 72 + 12 = 84.

Persentase perubahan selalu dihitung dari nilai awal. Jika gaji naik dari 4.000.000 menjadi 4.600.000, kenaikannya 600.000 dibagi 4.000.000, yaitu 15 persen. Untung dan rugi dihitung dari harga beli.

Hati-hati dengan diskon bertingkat. Diskon 20 persen lalu 10 persen tidak sama dengan diskon 30 persen. Kalikan faktor sisanya: 0,8 × 0,9 = 0,72, sehingga harga akhir adalah 72 persen dari harga awal.

Perbandingan senilai digunakan ketika dua besaran naik bersama. Jika uang dibagi dengan perbandingan 2 : 3 : 4, jumlahkan bagiannya menjadi 9, lalu setiap bagian bernilai total dibagi 9. Untuk soal selisih, gunakan selisih bagian. Jika umur dua orang berbanding 3 : 5 dan selisihnya 8 tahun, maka 2 bagian sama dengan 8 tahun, sehingga 1 bagian sama dengan 4 tahun.

Perbandingan berbalik nilai digunakan ketika satu besaran naik dan yang lain turun, misalnya jumlah pekerja dan lama pekerjaan. Kalikan keduanya untuk mendapatkan total beban kerja. Dua belas pekerja selama 15 hari setara dengan 180 hari-orang, sehingga 20 pekerja membutuhkan 9 hari.

Ringkasan rumus penting:
- Persentase perubahan = selisih ÷ nilai awal × 100%.
- Diskon bertingkat: kalikan faktor sisa setiap diskon.
- Bagian dalam perbandingan = nilai bagian ÷ jumlah bagian × total.
- Kerja bersama: jumlahkan laju kerja (1/a + 1/b), lalu balik hasilnya.
- Kecepatan rata-rata pulang pergi dengan jarak sama = 2 × v1 × v2 ÷ (v1 + v2).

Sebelum memilih jawaban, lakukan perkiraan kasar. Jika hasil hitungan jauh dari perkiraan, kemungkinan ada langkah yang terlewat. Kebiasaan ini membantu Anda menghindari distraktor yang sengaja dibuat dari kesalahan umum.`,
  },
  {
    topic: "TKP",
    title: "Prinsip pelayanan publik",
    body: `Tes Karakteristik Pribadi (TKP) mengukur sikap Anda sebagai calon aparatur sipil negara. Berbeda dengan TWK dan TIU, setiap pilihan jawaban TKP memiliki nilai 1 sampai 5. Tidak ada jawaban yang bernilai nol, sehingga tujuan Anda adalah memilih sikap yang paling ideal.

Aspek pelayanan publik menilai bagaimana Anda memperlakukan masyarakat sebagai pengguna layanan. Pegawai pemerintah pada dasarnya adalah pelayan masyarakat, sehingga sikap yang diharapkan adalah ramah, cepat, tepat, adil, dan bertanggung jawab.

Beberapa prinsip yang perlu dipegang:
- Kepentingan masyarakat diutamakan di atas kenyamanan pribadi.
- Pelayanan diberikan tanpa diskriminasi, termasuk kepada lansia, penyandang disabilitas, dan kelompok rentan.
- Prosedur ditaati, tetapi dijelaskan dengan bahasa yang mudah dipahami.
- Tidak menerima imbalan apa pun di luar ketentuan.
- Keluhan ditanggapi dengan tenang, meminta maaf bila perlu, dan memberi kepastian penyelesaian.
- Masalah dicari akar penyebabnya agar tidak terulang.

Cara mengenali jawaban bernilai 5: pilihan tersebut biasanya menyelesaikan masalah warga saat itu sekaligus memperbaiki sistem. Contohnya, ketika mesin antrean rusak, jawaban terbaik bukan sekadar melapor ke bagian TI, tetapi menerapkan antrean manual, mengumumkannya kepada warga, dan melaporkan kerusakan. Ketika informasi di situs web berbeda dengan ketentuan di loket, jawaban terbaik melayani warga sesuai aturan, meminta maaf, dan meminta agar informasi segera diperbaiki.

Cara mengenali jawaban bernilai rendah: pilihan yang menolak tanggung jawab, melempar masalah ke unit lain tanpa membantu, menunda tanpa alasan, atau menguntungkan diri sendiri. Pilihan yang pasif seperti diam saja atau menunggu arahan biasanya berada di tengah.

Strategi mengerjakan soal:
- Bayangkan diri Anda sebagai warga yang dilayani. Respons mana yang paling membuat Anda puas dan percaya?
- Pilih tindakan yang proaktif, bukan reaktif.
- Waspadai pilihan yang terdengar baik tetapi melanggar aturan, misalnya mendahulukan warga karena kasihan.
- Jangan terpaku pada pilihan terpanjang; nilai isi tindakannya.

Ingat bahwa kejujuran dalam menjawab juga penting. Jadikan prinsip-prinsip di atas sebagai nilai pribadi, sehingga pilihan Anda konsisten di seluruh soal.`,
  },
  {
    topic: "TKP",
    title: "Profesionalisme & jejaring kerja",
    body: `Dua aspek TKP yang sering muncul bersamaan adalah profesionalisme dan jejaring kerja. Profesionalisme menyangkut cara Anda menjalankan tugas, sedangkan jejaring kerja menyangkut cara Anda membangun dan menjaga hubungan kerja dengan orang lain.

Profesionalisme tercermin dari tanggung jawab, disiplin, integritas, dan kemauan untuk terus belajar. Pegawai profesional menyelesaikan tugas tepat waktu dengan mutu yang baik, berani mengakui kesalahan, dan tidak menyalahgunakan fasilitas negara.

Ciri jawaban profesional bernilai tinggi:
- Mengakui dan segera memperbaiki kesalahan, lalu mencegahnya terulang.
- Menolak permintaan yang melanggar aturan, seperti memanipulasi data atau presensi, sambil memberikan penjelasan.
- Menerima tugas baru di luar keahlian dengan semangat belajar.
- Mengomunikasikan prioritas ketika tugas bertabrakan.
- Taat pada SOP sambil mengusulkan perbaikan melalui jalur resmi.
- Menerima kritik sebagai bahan perbaikan.

Jejaring kerja menilai kemampuan Anda berkolaborasi, baik dengan rekan satu unit, unit lain, instansi mitra, maupun masyarakat. Pemerintahan modern menuntut kerja lintas sektor, sehingga pegawai yang mampu membangun relasi akan lebih efektif.

Ciri jawaban jejaring kerja bernilai tinggi:
- Proaktif membangun hubungan, misalnya memperkenalkan diri di lingkungan kerja baru.
- Menyelesaikan hambatan koordinasi dengan komunikasi langsung dan solusi bersama, bukan saling menyalahkan.
- Menghormati keputusan bersama meskipun berbeda pendapat.
- Berbagi pengetahuan dan keahlian dengan unit lain tanpa mengabaikan tugas sendiri.
- Mengakui kontribusi tim dan tidak mengklaim keberhasilan sendiri.
- Menjadi penengah yang netral saat terjadi konflik.

Perhatikan bahwa jawaban terbaik biasanya menggabungkan beberapa unsur: menyelesaikan masalah saat ini, menjaga hubungan baik, dan mengikuti prosedur. Sebaliknya, jawaban yang menghindar, memihak, atau melapor tanpa mencoba menyelesaikan sendiri cenderung bernilai lebih rendah.

Latihan yang baik adalah membaca setiap pilihan lalu mengurutkannya dari nilai tertinggi hingga terendah. Cara ini melatih kepekaan Anda membedakan sikap yang sangat ideal dari sikap yang hanya cukup baik. Dengan latihan rutin, Anda akan lebih cepat dan konsisten dalam memilih jawaban bernilai 5.`,
  },
];
