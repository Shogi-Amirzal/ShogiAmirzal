// Lantern Vale: konten cerita "Wabah di Desa Lereng" (data murni, tanpa DOM).
// Setiap adegan adalah objek data. Mesin (engine.js) tidak peduli dari mana adegan berasal,
// jadi nanti sebuah penghasil adegan berbasis AI cukup mengembalikan objek berbentuk sama.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.HRS = factory(); })(this, function () {
'use strict';

// ---------- tokoh yang bisa dimainkan ----------
// fig = id model di figs.js, traits memberi bonus pada pilihan yang cocok
const CH = [
  { id: 0, name: 'Petani Karto', title: 'Petani tua', fig: 9, traits: ['k_karto', 'tani'], color: '#8fb85a', blurb: 'Tahu tanah, ternak, dan cuaca desa ini lebih baik dari siapa pun.', items: ['minyak'], secret: 'Sawahnya tumbuh terlalu subur sejak musim lalu. Ia tidak pernah bilang kenapa.' },
  { id: 1, name: 'Dokter Laras', title: 'Dokter puskesmas', fig: 1, traits: ['k_laras', 'medis', 'cendekia'], color: '#5fc9b2', blurb: 'Satu-satunya tenaga medis di lereng, dengan tas obat yang hampir habis.', items: ['obat'], secret: 'Ia pernah melihat gejala yang sama di rumah sakit kota, dan laporannya dibungkam.' },
  { id: 2, name: 'Polisi Wira', title: 'Mantan polisi yang dipecat', fig: 12, traits: ['k_wira', 'tempur'], color: '#6f8fd8', blurb: 'Kembali ke desa setelah dipecat. Masih menyimpan senter dan keberanian.', items: ['senter'], secret: 'Ia dipecat karena menolak menutup sebuah kasus. Kasus itu ada hubungannya dengan hutan bambu.' },
  { id: 3, name: 'Kades Mirah', title: 'Kepala desa', fig: 2, traits: ['k_mirah', 'pemimpin'], color: '#d89ab0', blurb: 'Disegani warga. Keputusannya sering menjadi suara penentu.', items: ['kunci'], secret: 'Ia tahu desa ini menjual hasil panen ke pihak yang tidak pernah ia sebut pada warga.' },
  { id: 4, name: 'Kurir Anjani', title: 'Anak kurir desa, hafal semua jalan', fig: 10, traits: ['k_anjani', 'gesit'], color: '#f0b050', blurb: 'Kecil, cepat, dan hafal setiap lorong di desa serta hutan.', items: [], secret: 'Ia pernah masuk ke gua di balik air terjun dan melihat sesuatu yang bersinar hijau.' },
  { id: 5, name: 'Tukang Jaka', title: 'Tukang kayu', fig: 5, traits: ['k_jaka', 'tukang', 'tempur'], color: '#b0b858', blurb: 'Tangannya bisa memperbaiki apa saja, termasuk pagar yang hampir roboh.', items: ['paku'], secret: 'Ia yang menebang rumpun bambu pertama. Sejak itu kabut mulai muncul.' },
  { id: 6, name: 'Guru Ayu', title: 'Guru dan pencatat', fig: 6, traits: ['k_ayu', 'cendekia'], color: '#e07a9a', blurb: 'Menyimpan catatan sejarah desa dan cerita-cerita tua tentang hutan.', items: ['catatan'], secret: 'Catatan leluhur menyebut ritual untuk menenangkan hutan. Ritual itu berhenti dua generasi lalu.' },
  { id: 7, name: 'Fotografer Bram', title: 'Fotografer pendatang', fig: 11, traits: ['k_bram', 'asing', 'gesit'], color: '#9a8fd8', blurb: 'Tiba tadi sore untuk memotret sawah. Sekarang terjebak badai bersama semua orang.', items: ['kamera'], secret: 'Ia bukan wisatawan. Ia dikirim untuk memotret sesuatu di desa ini.' }
];

// ---------- nilai awal desa ----------
const START = { food: 6, med: 3, def: 2, mor: 6, thr: 1 };
const STAT_NAMES = { food: 'Pangan', med: 'Obat', def: 'Pertahanan', mor: 'Semangat', thr: 'Ancaman' };

// ---------- pembuat opsi ----------
// o(id, label, desc, tags, x)  x: {req, bonus, res, hurt, get, use, flag}
const o = (id, label, desc, tags, x) => Object.assign({ id: id, label: label, desc: desc, tags: tags || {} }, x || {});
const R = (trait) => ({ trait: trait });

// ---------- adegan ----------
// at: lokasi di diorama; mood: dusk | night | storm | dawn
const SCENES = {
  kabut: {
    id: 'kabut', title: 'Kabut di Lereng', at: 'square', mood: 'dusk',
    text: 'Badai memutus satu-satunya jembatan ke kota. Saat senja, kabut kehijauan turun dari rumpun bambu dan merayap ke sawah. Ternak meraung dan lonceng lumbung berdentang tanpa ada yang menarik talinya. Desa Lereng Sunyi harus bersiap untuk malam yang panjang.',
    opts: [
      o('jaga', 'Jaga gerbang desa', 'Berdiri di gerbang dan perhatikan jalan masuk.', { def: 2 }, { bonus: 'tempur', res: 'Kamu berjaga di gerbang sampai senja habis.' }),
      o('warga', 'Kumpulkan warga di balai', 'Tenangkan orang-orang dan bagi tugas.', { mor: 2 }, { bonus: 'pemimpin', res: 'Kamu mengumpulkan warga dan membagi tugas.' }),
      o('sampel', 'Ambil sampel kabut', 'Tampung kabut dalam botol dan amati.', { lore: 2 }, { bonus: 'cendekia', hurt: 0.15, res: 'Kamu menampung kabut hijau itu dalam botol kaca.' }),
      o('ternak', 'Giring ternak ke kandang', 'Selamatkan hewan dan persediaan pangan.', { food: 1, def: 1 }, { bonus: 'tani', res: 'Kamu menggiring ternak masuk kandang.' }),
      o('obor', 'Pasang obor di sepanjang pagar', 'Terang membuat warga merasa lebih aman.', { mor: 1, def: 1 }, { res: 'Obor-obor kecil berjajar di sepanjang pagar.' })
    ],
    outcomes: [
      { if: (t) => t.lore >= 3 && t.def >= 2, text: 'Sampel kabut menunjukkan butiran halus yang bergerak sendiri: spora. Warga paham musuhnya bukan hantu, dan gerbang dijaga rapat.', fx: { mor: 1, def: 1 }, flag: 'tahu_spora' },
      { if: (t) => t.def >= 3, text: 'Gerbang dijaga rapat. Kabut berputar di luar pagar dan tidak masuk, untuk saat ini.', fx: { def: 1 } },
      { if: (t) => t.mor >= 3, text: 'Warga berkumpul dan lilin dinyalakan. Ketakutan masih ada, tapi tidak ada yang sendirian.', fx: { mor: 1 } },
      { if: () => true, text: 'Malam tiba sebelum desa siap. Kabut sudah menyentuh sawah paling depan.', fx: { mor: -1, thr: 1 } }
    ]
  },

  lonceng: {
    id: 'lonceng', title: 'Lonceng Lumbung', at: 'barn', mood: 'night',
    text: 'Lonceng lumbung berdentang lagi, kali ini teratur seperti seseorang sedang menariknya. Pintu lumbung terkunci dari dalam. Di sela papan, ada cahaya hijau samar dan suara napas berat.',
    opts: [
      o('dobrak', 'Dobrak pintu lumbung', 'Cepat, tapi tidak tahu apa yang ada di dalam.', { force: 2 }, { bonus: 'tempur', hurt: 0.4, res: 'Kamu menghantam pintu sampai engselnya lepas.' }),
      o('intip', 'Intip lewat celah atap', 'Naik pelan dan lihat dari atas.', { scout: 2 }, { bonus: 'gesit', hurt: 0.1, res: 'Kamu memanjat ke celah atap dan mengintip ke dalam.' }),
      o('kunci', 'Buka dengan kunci cadangan', 'Kunci kepala desa cocok untuk lumbung.', { scout: 1, calm: 1 }, { req: { item: 'kunci' }, res: 'Kunci berputar pelan dan pintu terbuka tanpa suara.' }),
      o('panggil', 'Panggil dari luar', 'Siapa pun di dalam, minta keluar pelan-pelan.', { calm: 2 }, { bonus: 'pemimpin', res: 'Kamu memanggil dengan suara tenang.' }),
      o('jaga', 'Jaga jarak dan siapkan senjata', 'Kalau yang keluar bukan manusia, kamu siap.', { def: 1, force: 1 }, { bonus: 'tempur', res: 'Kamu berdiri siaga beberapa langkah dari pintu.' })
    ],
    outcomes: [
      { if: (t) => t.scout >= 2 && t.calm >= 1, text: 'Dari dalam muncul Dika, anak peternak, gemetar tapi sehat. Ia bersembunyi sejak kabut turun dan menarik tali lonceng untuk minta tolong.', fx: { mor: 1, food: 1 }, flag: 'dika' },
      { if: (t) => t.force >= 3 && t.scout < 2, text: 'Pintu jebol. Sesuatu yang bukan manusia melompat keluar, dan butuh beberapa orang untuk menahannya. Dika ditemukan di pojok, selamat tapi trauma.', fx: { thr: 1, mor: 0 }, flag: 'dika', hurtAll: 0.2 },
      { if: (t) => t.calm >= 2, text: 'Seorang anak keluar sendiri sambil menangis. Namanya Dika, dan ia sudah dua jam bersembunyi.', fx: { mor: 1 }, flag: 'dika' },
      { if: () => true, text: 'Lonceng berhenti sebelum ada yang berhasil masuk. Lumbung sunyi, dan papan-papan dindingnya bergetar pelan dari dalam.', fx: { mor: -1, thr: 1 } }
    ]
  },

  tamu: {
    id: 'tamu', title: 'Tamu di Gerbang', at: 'gate', mood: 'night',
    text: 'Seorang pria terluka menggedor gerbang. Bajunya sobek, lengannya berdarah, dan matanya terlihat kosong seperti orang yang sudah berhari-hari tidak tidur. Ia mengaku dari desa seberang dan minta masuk sebelum kabut menyusulnya.',
    opts: [
      o('buka', 'Buka gerbang dan bawa ia masuk', 'Kemanusiaan lebih dulu.', { open: 2, mor: 1 }, { bonus: 'pemimpin', res: 'Kamu membuka gerbang dan menuntunnya masuk.' }),
      o('periksa', 'Periksa lukanya dari balik pagar', 'Pastikan itu luka biasa.', { heal: 2, scout: 1 }, { bonus: 'medis', hurt: 0.1, res: 'Kamu memeriksa lukanya lewat celah pagar.' }),
      o('tanya', 'Tanya dari mana ia datang', 'Jawabannya mungkin membuka banyak hal.', { lore: 2 }, { bonus: 'cendekia', res: 'Kamu menanyainya pelan-pelan.' }),
      o('usir', 'Suruh ia pergi', 'Terlalu berisiko.', { def: 2, mor: -1 }, { bonus: 'tempur', res: 'Kamu menahan gerbang tetap tertutup.' }),
      o('foto', 'Foto wajahnya diam-diam', 'Ada sesuatu pada matanya.', { lore: 1, scout: 1 }, { req: { item: 'kamera' }, res: 'Kamera menangkap pantulan hijau di pupilnya.' })
    ],
    outcomes: [
      { if: (t) => t.open >= 1 && t.heal >= 2, text: 'Luka itu hanya robek biasa. Pria itu, Hasan, selamat dan menceritakan bagaimana desa seberangnya jatuh dalam dua hari.', fx: { mor: 1, food: -1 }, flag: 'hasan' },
      { if: (t) => t.open >= 1, text: 'Pria itu masuk, dan malam itu ia mulai batuk. Matanya mulai bersinar samar. Dua warga sudah terpapar sebelum ia dipisahkan.', fx: { thr: 2, mor: -1 }, flag: 'terpapar', hurtAll: 0.25 },
      { if: (t) => t.def >= 2, text: 'Gerbang tidak dibuka. Pria itu berjalan pergi ke arah kabut, dan tidak ada yang berani menatap satu sama lain.', fx: { def: 1, mor: -1 } },
      { if: () => true, text: 'Pria itu pingsan di depan gerbang. Pagi nanti, apa pun yang terjadi padanya, akan menjadi pelajaran buat desa ini.', fx: { mor: -1 } }
    ]
  },

  sumur: {
    id: 'sumur', title: 'Sumur Menghitam', at: 'well', mood: 'night',
    text: 'Air sumur desa berubah gelap dan berbau tanah basah. Tiga warga yang sempat minum mulai pusing. Persediaan air bersih di balai tinggal sedikit.',
    opts: [
      o('rebus', 'Rebus semua air yang ada', 'Lambat, memboroskan kayu bakar.', { clean: 1, food: -1 }, { bonus: 'tani', res: 'Kamu mendidihkan air sampai warga ikut kebagian.' }),
      o('uji', 'Uji airnya dengan perlengkapan medis', 'Cari tahu penyebabnya.', { lore: 2, clean: 1 }, { bonus: 'medis', res: 'Kamu menguji air dengan reagen yang tersisa.' }),
      o('gali', 'Gali sumur baru di tanah yang lebih tinggi', 'Pekerjaan berat, tapi permanen.', { clean: 2 }, { bonus: 'tukang', res: 'Kamu menggali sampai tanganmu lecet.' }),
      o('air', 'Ambil air dari air terjun', 'Jernih, tapi jauh dan dekat dengan hutan.', { clean: 3 }, { bonus: 'gesit', hurt: 0.35, res: 'Kamu berlari ke air terjun dan kembali membawa tempayan.' }),
      o('tenang', 'Tenangkan warga yang mulai panik', 'Ketakutan juga menular.', { mor: 2 }, { bonus: 'pemimpin', res: 'Kamu duduk bersama warga dan menenangkan mereka.' })
    ],
    outcomes: [
      { if: (t) => t.clean >= 3 && t.lore >= 2, text: 'Uji menunjukkan spora kabut ikut terbawa hujan ke sumur. Dengan air bersih dari tempat lain, warga yang pusing pulih, dan kini tahu sumber penyebarannya.', fx: { mor: 1, med: 0 }, flag: 'tahu_spora' },
      { if: (t) => t.clean >= 3, text: 'Air bersih tersedia untuk semua orang. Malam terasa sedikit lebih ringan.', fx: { mor: 1 } },
      { if: (t) => t.clean >= 1 || t.mor >= 2, text: 'Sebagian warga mendapat air bersih, sebagian lain harus bertahan dengan air rebusan seadanya.', fx: { food: -1 } },
      { if: () => true, text: 'Tidak ada yang berhasil membersihkan air tepat waktu. Beberapa warga jatuh sakit.', fx: { med: -1, mor: -1, thr: 1 } }
    ]
  },

  pagar: {
    id: 'pagar', title: 'Pagar Jebol', at: 'gate', mood: 'storm',
    text: 'Di tengah hujan deras, pagar bambu di sisi timur retak. Sesuatu mendorong dari luar, berat dan tidak berhenti. Lampu-lampu obor berkedip.',
    opts: [
      o('tahan', 'Tahan pagar dengan badan dan balok', 'Segera, tapi berbahaya.', { def: 2 }, { bonus: 'tempur', hurt: 0.4, res: 'Kamu menahan pagar dengan seluruh tenagamu.' }),
      o('bangun', 'Perkuat pagar dengan paku dan papan', 'Perlu waktu, tapi bertahan lebih lama.', { def: 3 }, { bonus: 'tukang', req: { stat: ['def', '>=', 0] }, res: 'Kamu memaku papan demi papan sampai pagar kokoh lagi.' }),
      o('api', 'Nyalakan api di sisi luar', 'Hewan dan apa pun yang takut api akan mundur.', { fire: 2, def: 1 }, { use: 'minyak', req: { item: 'minyak' }, res: 'Api berkobar di balik pagar dan tekanan mereda.' }),
      o('alih', 'Pancing mereka menjauh dengan bunyi', 'Berisiko, tapi bisa menyelamatkan pagar.', { def: 2, scout: 1 }, { bonus: 'gesit', hurt: 0.3, res: 'Kamu berlari sambil memukul kentongan ke arah yang berbeda.' }),
      o('evak', 'Pindahkan warga ke balai', 'Kalau pagar jebol, setidaknya mereka aman.', { mor: 1, evac: 2 }, { bonus: 'pemimpin', res: 'Kamu menggiring warga ke balai desa.' })
    ],
    outcomes: [
      { if: (t) => t.def >= 5, text: 'Pagar bertahan dan malah lebih kuat dari sebelumnya. Sesuatu di luar mundur ke dalam kabut.', fx: { def: 1, mor: 1 } },
      { if: (t) => t.def >= 3 && t.fire >= 2, text: 'Api menahan mereka cukup lama untuk menutup retakan.', fx: { def: 1 } },
      { if: (t) => t.def >= 3, text: 'Pagar bocor, tapi tertahan. Pagi nanti ada banyak yang harus diperbaiki.', fx: { def: -1, thr: 1 } },
      { if: (t) => t.evac >= 2, text: 'Pagar jebol sebagian. Warga selamat di balai, tapi sawah sisi timur terinjak habis.', fx: { def: -2, food: -2, thr: 1 } },
      { if: () => true, text: 'Pagar jebol. Sesuatu masuk dan menyebar di antara rumah-rumah sebelum akhirnya dihalau.', fx: { def: -2, mor: -2, thr: 2 }, hurtAll: 0.3 }
    ]
  },

  pengungsi: {
    id: 'pengungsi', title: 'Pengungsi di Jembatan', at: 'bridge', mood: 'night',
    text: 'Enam orang dari desa seberang berdiri di ujung jembatan kayu, basah kuyup dan membawa anak-anak. Dua di antaranya batuk. Mereka memohon dibukakan gerbang.',
    opts: [
      o('buka', 'Terima semuanya', 'Mereka akan memakan persediaan, dan mungkin membawa penyakit.', { open: 2 }, { bonus: 'pemimpin', res: 'Kamu membukakan jalan untuk para pengungsi.' }),
      o('karantina', 'Terima, tapi pisahkan di gubuk karantina', 'Butuh tenaga dan obat, tapi paling aman.', { quar: 2 }, { bonus: 'medis', res: 'Kamu menyiapkan gubuk karantina dan memeriksa mereka.' }),
      o('tolak', 'Tolak, beri mereka bekal saja', 'Menyelamatkan desa, mungkin kehilangan kemanusiaan.', { shut: 2 }, { bonus: 'tempur', res: 'Kamu menahan gerbang tetap tertutup dan menyerahkan bekal.' })
    ],
    outcomes: [
      { if: (t) => t.open > 0 && t.shut > 0, text: 'Warga terpecah di ujung jembatan. Sebagian membukakan jalan, sebagian menahan gerbang. Dalam keributan itu beberapa pengungsi menyelinap masuk tanpa diperiksa.', fx: { mor: -1, thr: 1, food: -1 }, flag: 'pengungsi_masuk' },
      { if: (t, g) => t.quar > 0 && t.open === 0 && g.s.med >= 1, text: 'Pengungsi ditempatkan di gubuk terpisah dan diperiksa satu per satu. Yang sehat dipindahkan ke balai keesokan pagi, yang sakit dirawat.', fx: { med: -1, food: -1, mor: 1 }, flag: 'pengungsi_masuk' },
      { if: (t) => t.quar > 0, text: 'Gubuk karantina dibuat seadanya tanpa obat atau tenaga cukup. Penjagaan longgar, dan beberapa pengungsi menyelinap keluar.', fx: { thr: 1, food: -1 }, flag: 'pengungsi_masuk' },
      { if: (t) => t.open > 0, text: 'Pengungsi masuk dan disambut. Desa lebih ramai, lebih hangat, dan lebih lapar. Dua hari kemudian, yang batuk mulai demam.', fx: { food: -2, mor: 1, thr: 2 }, flag: 'pengungsi_masuk' },
      { if: () => true, text: 'Gerbang tetap tertutup. Pengungsi pergi sambil menoleh ke belakang. Tidak ada yang bicara malam itu.', fx: { mor: -2 }, flag: 'tolak_pengungsi' }
    ]
  },

  jejak: {
    id: 'jejak', title: 'Jejak di Sawah', at: 'paddy', mood: 'dawn',
    text: 'Menjelang fajar, jejak kaki telanjang terlihat di antara padi, mengarah ke rumpun bambu dan kembali lagi, berulang kali. Padi di sepanjang jejak itu layu dan berwarna hijau pucat.',
    opts: [
      o('ikuti', 'Ikuti jejak sampai ke bambu', 'Cari asal-usulnya.', { scout: 2, lore: 1 }, { bonus: 'gesit', hurt: 0.35, res: 'Kamu mengikuti jejak sampai ke tepi rumpun bambu.' }),
      o('bakar', 'Bakar padi yang layu', 'Hilangkan sumber spora, korbankan panen.', { def: 1, fire: 2, food: -1 }, { use: 'minyak', req: { item: 'minyak' }, res: 'Padi layu terbakar dan asap hijau membubung.' }),
      o('jebak', 'Pasang jebakan di jalur jejak', 'Siapa pun yang lewat akan tertahan.', { def: 2, scout: 1 }, { bonus: 'tukang', res: 'Kamu memasang jerat dan lonceng kecil di sepanjang jejak.' }),
      o('catat', 'Catat dan bandingkan dengan arsip tua', 'Mungkin ada yang pernah mengalami ini.', { lore: 3 }, { bonus: 'cendekia', res: 'Kamu mencocokkan jejak dengan catatan lama.' }),
      o('jaga', 'Jaga sawah dengan senter dan siaga', 'Tunggu apa yang datang.', { def: 2 }, { bonus: 'tempur', res: 'Kamu berjaga sampai matahari menyingsing.' })
    ],
    outcomes: [
      { if: (t) => t.lore >= 3 && t.scout >= 2, text: 'Jejak berasal dari sarang di bawah rumpun bambu: akar-akar bambu yang berpendar hijau. Catatan lama menyebutnya "jantung hutan".', fx: { mor: 0 }, flag: 'tahu_sarang' },
      { if: (t) => t.lore >= 3, text: 'Catatan leluhur menyebut penyakit serupa ratusan tahun lalu, dan sebuah ritual penenang di mulut gua air terjun.', flag: 'tahu_ritual' },
      { if: (t) => t.def >= 3, text: 'Jebakan dan penjagaan membuat apa pun yang melewati sawah tertahan. Jejak berhenti di pagar.', fx: { def: 1 } },
      { if: () => true, text: 'Tidak ada yang berhasil menemukan sumber jejak. Pagi datang dan padi semakin layu.', fx: { food: -1, thr: 1 } }
    ]
  },

  anak: {
    id: 'anak', title: 'Anak yang Hilang', at: 'forest', mood: 'night',
    text: 'Seorang ibu berteriak: anaknya tidak ada di kamar. Pintu belakang terbuka, dan ada jejak kecil menuju hutan bambu. Hujan menghapus sebagian jejak dengan cepat.',
    opts: [
      o('cari', 'Cari sendiri ke dalam hutan', 'Cepat, tapi sendirian.', { scout: 3 }, { bonus: 'gesit', hurt: 0.45, res: 'Kamu menembus rumpun bambu dengan senter di tangan.' }),
      o('sisir', 'Atur tim penyisir bersama warga', 'Lebih aman dan lebih luas.', { scout: 2, mor: 1 }, { bonus: 'pemimpin', res: 'Kamu membagi warga ke beberapa jalur pencarian.' }),
      o('tanya', 'Tanya saksi terakhir yang melihatnya', 'Petunjuk kecil bisa menghemat satu jam.', { lore: 2 }, { bonus: 'cendekia', res: 'Kamu menanyai tetangga dan menemukan pola jejaknya.' }),
      o('lacak', 'Lacak dengan senter dan insting', 'Baca tanah, jejak dan cabang patah.', { scout: 2, force: 1 }, { bonus: 'tempur', req: { item: 'senter' }, res: 'Cahaya senter menyorot jejak kecil di lumpur.' }),
      o('tunggu', 'Tunggu di balai dan jaga yang lain', 'Mungkin ia kembali sendiri.', { mor: 1, def: 1 }, { res: 'Kamu tetap di balai menjaga yang lain.' })
    ],
    outcomes: [
      { if: (t) => t.scout >= 3 && t.lore >= 2, text: 'Anak itu ditemukan di mulut gua kecil, memegang batu hijau yang berpendar. Ia selamat dan tidak bisa menjelaskan kenapa ia ke sana.', fx: { mor: 2 }, flag: 'batu_hijau' },
      { if: (t) => t.scout >= 3, text: 'Anak itu ditemukan menangis di antara akar bambu. Selamat, meski ketakutan.', fx: { mor: 1 } },
      { if: (t) => t.scout >= 1 && t.mor >= 1, text: 'Pencarian berlangsung sampai pagi. Anak itu akhirnya pulang sendiri dengan baju robek dan tanpa cerita.', fx: { mor: 0, thr: 1 } },
      { if: () => true, text: 'Anak itu tidak ditemukan. Ibunya duduk di teras sampai pagi, dan tidak ada yang berani mengatakan apa yang mereka pikirkan.', fx: { mor: -2, thr: 1 }, flag: 'anak_hilang' }
    ]
  },

  gudang: {
    id: 'gudang', title: 'Gudang Obat', at: 'house', mood: 'night',
    text: 'Gudang obat puskesmas dibongkar. Rak-rak berantakan, dan tanah di lantai penuh jejak lumpur hijau. Sebagian obat hilang, tapi beberapa botol terlempar ke sudut seperti dibuang.',
    opts: [
      o('periksa', 'Periksa jejak dan pola kerusakan', 'Siapa atau apa yang membongkar?', { lore: 2 }, { bonus: 'cendekia', res: 'Kamu memperhatikan jejak dan pola pecahan botol.' }),
      o('pulih', 'Selamatkan sisa obat dan data', 'Pilah apa yang masih bisa dipakai.', { med: 2 }, { bonus: 'medis', res: 'Kamu memilah botol yang masih utuh.' }),
      o('jaga', 'Jaga gudang sepanjang malam', 'Siapa pun yang kembali akan ketahuan.', { def: 2 }, { bonus: 'tempur', res: 'Kamu duduk berjaga dengan senter menyala.' }),
      o('buat', 'Buat ramuan dari tanaman desa', 'Pengetahuan lama bisa menolong.', { med: 1, lore: 1 }, { bonus: 'tani', res: 'Kamu meracik daun dan akar dari kebun belakang.' }),
      o('cek', 'Telusuri lewat jalur kecil di bawah rumah', 'Jejak lumpur mengarah ke bawah.', { scout: 2 }, { bonus: 'gesit', hurt: 0.3, res: 'Kamu merayap di bawah lantai mengikuti jejak.' })
    ],
    outcomes: [
      { if: (t) => t.med >= 3, text: 'Sisa obat terselamatkan dan beberapa ramuan baru dibuat. Persediaan tidak banyak, tapi cukup untuk beberapa hari.', fx: { med: 2 }, give: { item: 'obat' } },
      { if: (t) => t.lore >= 2 && t.scout >= 2, text: 'Jejak lumpur mengarah ke bawah rumah, ke sebuah lubang kecil di tanah. Apa pun itu, ia keluar-masuk lewat sana.', flag: 'tahu_sarang', fx: { med: 1 } },
      { if: (t) => t.med >= 1, text: 'Sebagian obat selamat. Sisanya sudah rusak atau hilang.', fx: { med: 1 } },
      { if: () => true, text: 'Tidak banyak yang bisa dilakukan. Gudang tidak aman dan sebagian besar obat sudah lenyap.', fx: { med: -1, mor: -1 } }
    ]
  },

  demam: {
    id: 'demam', title: 'Demam Menyebar', at: 'house', mood: 'night',
    text: 'Pagi belum tiba, tapi lebih dari selusin warga sudah demam. Mata mereka berpendar hijau samar, dan beberapa mulai bicara dalam bahasa yang tidak dikenali. Balai desa penuh dengan orang-orang yang menunggu pertolongan.',
    opts: [
      o('rawat', 'Rawat yang sakit dengan obat yang ada', 'Memakai persediaan medis.', { heal: 3 }, { bonus: 'medis', use: 'obat', req: { item: 'obat' }, res: 'Kamu menghabiskan sebagian obat untuk merawat yang paling parah.' }),
      o('pisah', 'Pisahkan yang sakit dari yang sehat', 'Mencegah penularan, tapi menyakiti perasaan.', { quar: 2, def: 1 }, { bonus: 'pemimpin', res: 'Kamu membagi balai menjadi dua sisi.' }),
      o('ramuan', 'Beri ramuan tradisional', 'Tidak pasti, tapi tidak memakai obat.', { heal: 1, mor: 1 }, { bonus: 'tani', res: 'Kamu merebus ramuan akar dan daun untuk yang sakit.' }),
      o('ritual', 'Coba ritual penenang dari catatan lama', 'Bisa menenangkan mereka, atau memperburuk.', { ritual: 3 }, { bonus: 'cendekia', req: { flag: 'tahu_ritual' }, res: 'Kamu membacakan doa-doa lama sambil membakar dupa.' }),
      o('gua', 'Cari sumber penawar di gua air terjun', 'Kamu pernah mendengar tentang tempat itu.', { cure: 3 }, { bonus: 'gesit', hurt: 0.5, res: 'Kamu berlari menembus hujan menuju air terjun.' })
    ],
    outcomes: [
      { if: (t, g) => (t.cure >= 3 || (t.cure >= 1 && g.flags.tahu_gua)) && t.heal >= 1, text: 'Dari balik air terjun, kamu membawa lumut yang berpendar. Dicampur dengan obat, ia meredakan demam hampir seketika. Penawar sebenarnya mungkin ada di sana.', fx: { mor: 2, thr: -2 }, flag: 'penawar_ada' },
      { if: (t) => t.ritual >= 3 && t.heal >= 1, text: 'Ritual lama menenangkan suara-suara di benak mereka. Demam turun perlahan dan banyak yang tertidur.', fx: { mor: 2, thr: -1 } },
      { if: (t) => t.heal >= 3, text: 'Obat dan perawatan menahan demam di kebanyakan orang. Beberapa yang parah masih bisa diselamatkan.', fx: { mor: 1, thr: -1, med: -1 } },
      { if: (t) => t.quar >= 2, text: 'Yang sakit dipisah. Tidak menyembuhkan, tapi penyebaran melambat.', fx: { thr: -1, mor: -1 } },
      { if: () => true, text: 'Demam menyebar lebih cepat dari yang bisa ditangani. Beberapa warga hilang dalam gelap.', fx: { thr: 2, mor: -2 }, hurtAll: 0.3 }
    ]
  },

  curi: {
    id: 'curi', title: 'Persediaan Lenyap', at: 'barn', mood: 'night',
    text: 'Lumbung hampir kosong. Karung-karung beras berserakan dan tidak ada tanda dibobol. Warga mulai curiga satu sama lain, dan beberapa menuduh pengungsi, orang asing, atau tetangga yang paling pendiam.',
    opts: [
      o('selidik', 'Selidiki dengan tenang', 'Cari bukti sebelum menuduh.', { lore: 2, calm: 1 }, { bonus: 'cendekia', res: 'Kamu memeriksa jejak dan catatan penyimpanan.' }),
      o('geledah', 'Geledah rumah-rumah', 'Cepat dan tegas, tapi bikin marah.', { force: 2, mor: -1 }, { bonus: 'tempur', res: 'Kamu memimpin penggeledahan dari rumah ke rumah.' }),
      o('tenang', 'Tenangkan warga dan bagi jatah ulang', 'Atur ulang pangan adil untuk semua orang.', { calm: 2, mor: 1, food: 1 }, { bonus: 'pemimpin', res: 'Kamu membagi ulang jatah makan.' }),
      o('tanam', 'Tanam cepat sisa benih', 'Panen kilat dari benih yang selamat.', { food: 2 }, { bonus: 'tani', res: 'Kamu menanam sisa benih di tanah yang masih sehat.' }),
      o('intai', 'Intai lumbung malam ini', 'Tangkap pelakunya langsung.', { scout: 2 }, { bonus: 'gesit', hurt: 0.2, res: 'Kamu bersembunyi di kegelapan lumbung.' })
    ],
    outcomes: [
      { if: (t) => t.scout >= 2 && t.lore >= 2, text: 'Pelakunya bukan manusia: sekawanan tikus hijau membawa biji-bijian ke lubang di bawah lumbung. Mereka sama sakitnya dengan warga.', fx: { mor: 1 }, flag: 'tahu_sarang' },
      { if: (t) => t.calm >= 2, text: 'Jatah dibagi ulang dengan adil dan kecurigaan mereda. Persediaan memang menipis, tapi semua orang tahu angkanya.', fx: { mor: 1, food: 1 } },
      { if: (t) => t.force >= 2, text: 'Penggeledahan tidak menemukan apa pun, dan hanya meninggalkan marah dan malu.', fx: { mor: -2 } },
      { if: () => true, text: 'Tidak ada jawaban. Kecurigaan merembes dari rumah ke rumah.', fx: { mor: -1, food: -1 } }
    ]
  },

  strategi: {
    id: 'strategi', title: 'Bertahan atau Pergi?', at: 'square', mood: 'dawn',
    text: 'Fajar belum benar-benar terbit. Warga berkumpul di balai. Jalan setapak tua lewat gunung bisa membawa mereka ke kota, tapi sulit dilewati. Bertahan di desa berarti menahan serbuan malam berikutnya. Atau mereka bisa menyerang sumbernya sekarang.',
    opts: [
      o('tahan', 'Bertahan dan perkuat desa', 'Pagar, api, dan jaga bergilir.', { hold: 2, def: 1 }, { bonus: 'tukang', res: 'Kamu memperkuat pagar dan mengatur jaga bergilir.' }),
      o('pergi', 'Siapkan jalur evakuasi lewat gunung', 'Bawa yang bisa dibawa dan tinggalkan sisanya.', { go: 2, evac: 1 }, { bonus: 'gesit', res: 'Kamu menandai jalur gunung dan mengemas bekal.' }),
      o('serang', 'Intai sarang di bawah bambu', 'Siapkan serangan ke sumbernya, kalau tahu di mana letaknya.', { strike: 2, scout: 1 }, { bonus: 'tempur', req: { flag: 'tahu_sarang' }, hurt: 0.25, res: 'Kamu mengendap ke rumpun bambu dan memetakan sarang.' })
    ],
    outcomes: [
      { if: (t) => t.strike >= 2 && t.hold >= 1, text: 'Sebagian warga menjaga pagar sementara yang lain memetakan sarang. Desa siap bertahan sekaligus punya peta jantung hutan.', fx: { def: 1, mor: 1 }, flag: 'rencana_serang' },
      { if: (t) => t.strike >= 2, text: 'Pemetaan sarang selesai, tapi pagar dibiarkan tanpa penjaga. Desa mengambil risiko besar.', fx: { def: -1, mor: 1 }, flag: 'rencana_serang' },
      { if: (t) => t.go >= 2 && t.hold >= 2, text: 'Warga terbelah antara pergi dan bertahan. Jalur gunung ditandai, tapi tenaga terbagi dua.', fx: { def: 0, mor: -1 }, flag: 'rencana_pergi' },
      { if: (t) => t.go >= 2, text: 'Jalur gunung ditandai dan bekal dikemas. Setiap orang tahu ke mana harus lari kalau malam gagal.', fx: { food: -1, mor: 1 }, flag: 'rencana_pergi' },
      { if: () => true, text: 'Desa memilih bertahan. Pagar diperkuat dan jaga bergilir diatur sampai malam.', fx: { def: 1 }, flag: 'rencana_tahan' }
    ]
  },

  serbuan: {
    id: 'serbuan', title: 'Serbuan Malam', at: 'gate', mood: 'storm',
    text: 'Malam terakhir. Kabut tebal menekan pagar dari segala arah, dan dari balik kabut terdengar langkah-langkah yang terlalu banyak untuk dihitung. Semua orang di desa tahu ini akan menentukan segalanya.',
    opts: [
      o('gerbang', 'Pertahankan gerbang utama', 'Barisan terdepan.', { def: 3 }, { bonus: 'tempur', hurt: 0.4, res: 'Kamu berdiri di barisan terdepan gerbang.' }),
      o('api', 'Nyalakan api di sepanjang pagar', 'Terang dan panas menahan mereka.', { fire: 3, def: 1 }, { use: 'minyak', req: { item: 'minyak' }, res: 'Api menyala di sepanjang pagar.' }),
      o('perkuat', 'Perkuat bagian yang retak', 'Kerja cepat di bawah tekanan.', { def: 3 }, { bonus: 'tukang', hurt: 0.2, res: 'Kamu memperbaiki retakan satu per satu.' }),
      o('rawat', 'Rawat yang terluka di belakang barisan', 'Mereka butuh kamu sekarang.', { heal: 3 }, { bonus: 'medis', res: 'Kamu merawat yang terluka di balai.' }),
      o('semangat', 'Pimpin warga, jaga semangat tetap hidup', 'Suara kamu menentukan.', { mor: 3 }, { bonus: 'pemimpin', res: 'Kamu berteriak memberi semangat dari atas pagar.' }),
      o('jalur', 'Buka dan amankan jalur kabur', 'Jaga-jaga kalau semua gagal.', { evac: 3 }, { bonus: 'gesit', hurt: 0.2, res: 'Kamu membuka jalur gunung di belakang desa.' })
    ],
    outcomes: [
      { if: (t, g) => t.def + t.fire >= 6 && t.mor >= 3 && g.s.thr <= 5, text: 'Barisan bertahan sampai matahari menyentuh bukit. Gelombang demi gelombang pecah di pagar, dan saat cahaya datang, kabut mulai terangkat.', fx: { def: 0 }, flag: 'serbuan_menang' },
      { if: (t, g) => t.def + t.fire >= 4, text: 'Pagar nyaris jebol di beberapa titik, tapi bertahan. Banyak yang terluka, dan tidak ada yang yakin bisa melewati malam kedua.', fx: { def: -1, mor: -1 }, hurtAll: 0.3 },
      { if: (t) => t.evac >= 3, text: 'Pagar jebol, tapi jalur gunung sudah terbuka. Warga mundur sambil menggendong yang terluka.', fx: { def: -3, food: -1 }, flag: 'serbuan_mundur', hurtAll: 0.3 },
      { if: () => true, text: 'Pagar tumbang dan malam menelan desa. Yang tersisa hanya sekumpulan orang yang berlari ke arah mana pun yang mereka temukan.', fx: { def: -3, mor: -3, thr: 2 }, flag: 'serbuan_kalah', hurtAll: 0.5 }
    ]
  },

  fajar: {
    id: 'fajar', final: true, title: 'Fajar di Lereng', at: 'square', mood: 'dawn',
    text: 'Cahaya pertama menyentuh sawah. Apa pun yang terjadi semalam sudah terjadi. Sekarang saatnya memutuskan apa arti pagi ini bagi mereka yang tersisa.',
    opts: [
      o('lanjut', 'Tegakkan desa', 'Hitung korban, bangun ulang, dan bertahan.', { stay: 2 }, { res: 'Kamu mulai membangun ulang desa.' }),
      o('pergi', 'Bawa warga keluar dari lereng', 'Jalur gunung, menuju kota.', { go: 2 }, { res: 'Kamu memimpin warga menuju jalur gunung.' }),
      o('akhiri', 'Masuk ke hutan dan akhiri sumbernya', 'Gunakan apa yang kalian tahu tentang sarang.', { end: 2 }, { bonus: 'tempur', req: { flag: 'tahu_sarang' }, res: 'Kamu membawa api dan penawar ke rumpun bambu.' })
    ],
    outcomes: [{ if: () => true, text: 'Matahari terbit di atas lereng, dan setiap orang melangkah ke arahnya masing-masing.', fx: {} }]
  }
};


// ---------- rahasia karakter: pilihan khusus yang hanya muncul untuk pemilik rahasia ----------
const SEC = {
  karto: { scenes: ['jejak', 'curi', 'sumur'], opt: o('rahasia_karto', 'Akui rahasiamu: sawahmu terlalu subur sejak musim lalu', 'Mungkin spora ikut memupuk padimu. Mengaku akan membuat warga cemas, tapi petunjuknya berharga.', { lore: 3, scout: 1 }, { req: { trait: 'k_karto', noflag: 'sec_rahasia_karto' }, flag: 'rahasia_karto', reveal: true, fx: { food: 1, mor: -1 }, res: 'Kamu akhirnya mengaku: padimu tumbuh aneh sejak musim lalu.' }) },
  laras: { scenes: ['demam', 'tamu', 'gudang'], opt: o('rahasia_laras', 'Ungkap laporan penyakit serupa yang dibungkam di kota', 'Kamu tahu gejalanya dan cara menahannya. Membukanya berarti mengakui kamu menyimpannya.', { heal: 3, lore: 2 }, { req: { trait: 'k_laras', noflag: 'sec_rahasia_laras' }, flag: 'rahasia_laras', reveal: true, fx: { med: 1, mor: -1 }, res: 'Kamu membuka catatan rahasia tentang penyakit serupa di kota.' }) },
  wira: { scenes: ['anak', 'jejak', 'lonceng'], opt: o('rahasia_wira', 'Ceritakan kasus lama di hutan bambu yang dulu kamu tutup', 'Kamu tahu di mana sesuatu pernah ditemukan. Mengaku berarti membuka kesalahanmu.', { scout: 3, lore: 1 }, { req: { trait: 'k_wira', noflag: 'sec_rahasia_wira' }, flag: 'tahu_sarang', reveal: true, fx: { mor: -1 }, res: 'Kamu menceritakan kasus lama di rumpun bambu dan titik temunya.' }), flag2: 'rahasia_wira' },
  mirah: { scenes: ['curi', 'pengungsi', 'strategi'], opt: o('rahasia_mirah', 'Akui gudang rahasia untuk pembeli luar desa', 'Ada persediaan yang kamu sembunyikan. Warga akan marah, tapi persediaan itu bisa menolong.', { calm: 2, food: 2 }, { req: { trait: 'k_mirah', noflag: 'sec_rahasia_mirah' }, flag: 'rahasia_mirah', reveal: true, fx: { food: 2, mor: -2 }, res: 'Kamu membuka gudang cadangan yang kamu sembunyikan dari warga.' }) },
  anjani: { scenes: ['anak', 'demam', 'jejak'], opt: o('rahasia_anjani', 'Tunjukkan gua bercahaya hijau yang pernah kamu masuki', 'Hanya kamu yang hafal jalannya. Gua itu mungkin sumber, mungkin juga penawar.', { scout: 3, cure: 1 }, { req: { trait: 'k_anjani', noflag: 'sec_rahasia_anjani' }, flag: 'tahu_gua', reveal: true, fx: { mor: 1 }, hurt: 0.25, res: 'Kamu memimpin ke gua di balik air terjun yang pernah kamu lihat.' }) },
  jaka: { scenes: ['strategi', 'pagar', 'sumur'], opt: o('rahasia_jaka', 'Mengaku: kamu yang menebang rumpun bambu pertama', 'Sejak itu kabut muncul. Pengakuanmu membuka arah ke sarang.', { lore: 2, strike: 1, def: 1 }, { req: { trait: 'k_jaka', noflag: 'sec_rahasia_jaka' }, flag: 'tahu_sarang', reveal: true, fx: { mor: -1 }, res: 'Kamu mengaku menebang bambu pertama dan menunjukkan tempatnya.' }) },
  ayu: { scenes: ['jejak', 'demam', 'strategi'], opt: o('rahasia_ayu', 'Bacakan catatan leluhur tentang ritual penenang hutan', 'Ritual itu berhenti dua generasi lalu. Membacanya bisa menolong atau membuat warga takut.', { lore: 3, calm: 1 }, { req: { trait: 'k_ayu', noflag: 'sec_rahasia_ayu' }, flag: 'tahu_ritual', reveal: true, fx: { mor: 0 }, res: 'Kamu membacakan catatan leluhur tentang ritual yang sudah berhenti.' }) },
  bram: { scenes: ['pengungsi', 'tamu', 'strategi'], opt: o('rahasia_bram', 'Ungkap: kamu dikirim untuk memotret desa ini', 'Fotomu bisa jadi bukti dan membawa bantuan. Warga mungkin merasa dikhianati.', { lore: 2, calm: 1 }, { req: { trait: 'k_bram', noflag: 'sec_rahasia_bram' }, flag: 'bukti_foto', reveal: true, fx: { mor: -1 }, res: 'Kamu menunjukkan foto-foto yang kamu ambil sebelum badai.' }) }
};
Object.keys(SEC).forEach((k) => SEC[k].scenes.forEach((id) => { if (SCENES[id]) SCENES[id].opts.push(Object.assign({}, SEC[k].opt)); }));

// ---------- urutan ronde ----------
// tiap elemen adalah daftar adegan kandidat. Mesin memilih satu yang syaratnya terpenuhi.
const PLAN = [
  ['kabut'],
  ['lonceng', 'tamu'],
  ['sumur', 'pagar'],
  ['pengungsi'],
  ['jejak', 'anak', 'gudang'],
  ['demam', 'curi'],
  ['strategi'],
  ['serbuan'],
  ['fajar']
];

function wabahFinal(t) { const st = t.stay || 0, go = t.go || 0, en = t.end || 0; return (en > st && en >= go) ? 'akhiri' : (go > st ? 'pergi' : 'lanjut'); }
function wabahEnding(g, w) {
  const s = g.s, f = g.flags; const alive = g.players.filter((p) => !p.gone && !p.down).length; let id, title, text, win = true;
  if (w === 'akhiri' && f.tahu_sarang && (f.penawar_ada || f.serbuan_menang) && s.thr <= 7) { id = 'penawar'; title = 'Jantung Hutan Padam'; text = 'Kalian masuk ke bawah rumpun bambu membawa api dan penawar. Akar-akar hijau itu berpendar sekali, lalu padam. Kabut surut dalam beberapa hari, dan desa pelan-pelan hidup kembali.'; }
  else if (w === 'pergi' && (f.serbuan_mundur || s.food >= 3) && alive >= 1) { id = 'evakuasi'; title = 'Jalan Gunung'; text = 'Kalian berjalan sehari semalam melewati jalur gunung dan tiba di kota dengan tubuh kurus dan mata merah. Desa ditinggalkan, tapi sebagian besar warganya selamat dan membawa kisahnya.'; }
  else if (w === 'lanjut' && s.def >= 2 && s.mor >= 4 && s.thr <= 7) { id = 'bertahan'; title = 'Lereng yang Bertahan'; text = 'Pagar diperbaiki dan api tidak pernah dipadamkan. Kabut masih turun saat senja, tapi desa sudah belajar menghadapinya. Lereng Sunyi bertahan, entah sampai kapan.'; }
  else if (f.bukti_foto && (w === 'lanjut' || w === 'pergi') && alive >= 1 && s.def >= 1) { id = 'dijemput'; title = 'Foto yang Sampai'; text = 'Foto-foto yang diambil sebelum badai sampai ke kota lewat sinyal terakhir. Tim penyelamat tiba dengan tabung penawar dan lampu sorot. Desa tidak lagi sendirian.'; }
  else if (w === 'akhiri') { id = 'gugur'; title = 'Terlalu Dalam'; text = 'Kalian masuk ke hutan tanpa persiapan yang cukup. Sebagian besar tidak kembali, dan kabut hanya semakin pekat.'; win = false; }
  else { id = 'jatuh'; title = 'Desa yang Hilang'; text = 'Pagi datang, tapi tidak membawa kemenangan. Lereng Sunyi kosong, dan kabut hijau menutup sawah satu per satu sampai tidak ada yang tersisa selain cerita.'; win = false; }
  const tail = (s.def <= 1 ? ' Pagar nyaris tak tersisa.' : '') + (s.mor <= 1 ? ' Warga kelelahan dan nyaris putus asa.' : '') + (s.thr >= 7 ? ' Bayangan hijau masih mengintai di tepi sawah.' : '') + (alive <= 2 ? ' Hanya segelintir yang selamat.' : '');
  return { id: id, title: title, text: text + tail, win: win };
}
function wabahCollapse(g) { return g.s.mor <= 0 || (g.s.def <= 0 && g.s.thr >= 7); }
const PACKS = { wabah: { id: 'wabah', name: 'Wabah di Desa Lereng', tag: 'Horor dan bertahan hidup', blurb: 'Badai memutus jembatan dan kabut hijau turun dari rumpun bambu. Wabah aneh menyebar di desa lereng.', CH: CH, START: START, SCENES: SCENES, PLAN: PLAN, final: wabahFinal, ending: wabahEnding, collapse: wabahCollapse, lastBattle: 'serbuan', theme: { fig: 15, glow: 0x6dff6a }, thrLabel: ['☣ Ancaman', '#ff6a50'] } };
return { PACKS: PACKS, CH, START, STAT_NAMES, SCENES, PLAN };
});
