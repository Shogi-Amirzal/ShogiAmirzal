// Lantern Vale: storyline "Perampok dari Hutan" (data murni)
(function (root, factory) { if (typeof module === 'object' && module.exports) factory(require('./story.js')); else factory(root.HRS); })(this, function (S) {
'use strict';
const o = (id, label, desc, tags, x) => Object.assign({ id: id, label: label, desc: desc, tags: tags || {} }, x || {});

const CH = [
  { id: 0, name: 'Petani Karto', title: 'Petani tua', fig: 9, traits: ['k_karto', 'tani'], color: '#8fb85a', blurb: 'Tahu setiap jengkal sawah dan jalan setapak di tepi hutan.', items: ['minyak'], secret: 'Saat paceklik dulu ia diam-diam menjual gabah ke Serigala Hitam, dan karena itu tahu rute dan tempat mereka.' },
  { id: 1, name: 'Dokter Laras', title: 'Dokter puskesmas', fig: 1, traits: ['k_laras', 'medis', 'cendekia'], color: '#5fc9b2', blurb: 'Merawat siapa pun yang datang, termasuk orang yang tidak disukai desa.', items: ['obat'], secret: 'Dua tahun lalu ia merawat luka pemimpin Serigala Hitam di tengah hutan, dan orang itu berhutang nyawa padanya.' },
  { id: 2, name: 'Polisi Wira', title: 'Mantan polisi yang dipecat', fig: 12, traits: ['k_wira', 'tempur'], color: '#6f8fd8', blurb: 'Masih menyimpan senter, borgol, dan insting menghadapi kejahatan.', items: ['senter'], secret: 'Kepala gerombolan adalah mantan rekannya yang membelot. Ia tahu di mana mereka biasa bersembunyi.' },
  { id: 3, name: 'Kades Mirah', title: 'Kepala desa', fig: 2, traits: ['k_mirah', 'pemimpin'], color: '#d89ab0', blurb: 'Suaranya didengar warga. Ia memegang kunci balai dan kas desa.', items: ['kunci'], secret: 'Ia menyimpan perhiasan pusaka desa yang bisa dipakai membayar tebusan, dan tidak pernah memberitahu warga.' },
  { id: 4, name: 'Kurir Anjani', title: 'Anak kurir desa, hafal semua jalan', fig: 10, traits: ['k_anjani', 'gesit'], color: '#f0b050', blurb: 'Kecil, cepat, dan hafal lorong-lorong di desa serta hutan.', items: [], secret: 'Ia pernah menemukan jalur tikus di hutan yang tembus ke tebing tempat gerombolan berkemah.' },
  { id: 5, name: 'Tukang Jaka', title: 'Tukang kayu', fig: 5, traits: ['k_jaka', 'tukang', 'tempur'], color: '#b0b858', blurb: 'Bisa membuat pagar, jebakan, dan benteng dari apa saja.', items: ['paku'], secret: 'Pagar timur yang ia bangun punya celah yang ia sendiri tahu, dan ia lupa menutupnya.' },
  { id: 6, name: 'Guru Ayu', title: 'Guru dan pencatat', fig: 6, traits: ['k_ayu', 'cendekia'], color: '#e07a9a', blurb: 'Menyimpan arsip desa, termasuk perjanjian-perjanjian lama dengan hutan.', items: ['catatan'], secret: 'Arsip menyebut perjanjian lama: desa dan penghuni hutan dulu berbagi panen secara adil.' },
  { id: 7, name: 'Fotografer Bram', title: 'Fotografer pendatang', fig: 11, traits: ['k_bram', 'asing', 'gesit'], color: '#9a8fd8', blurb: 'Pendatang yang terjebak di desa dengan kamera dan lensa jarak jauh.', items: ['kamera'], secret: 'Dari bukit di luar desa ia sempat memotret perkemahan gerombolan dan menghitung jumlah mereka.' }
];
const START = { food: 6, med: 3, def: 3, mor: 5, thr: 2 };

const SCENES = {
  asap: {
    id: 'asap', title: 'Asap di Tepi Hutan', at: 'square', mood: 'dusk',
    text: 'Menjelang panen, asap hitam naik dari tepi hutan dan obor-obor menyala di antara pepohonan. Burung-burung terbang menjauh. Seorang anak melihat orang-orang bersenjata mengawasi desa dari balik semak. Gerombolan yang dulu hanya jadi cerita kini nyata.',
    opts: [
      o('intai', 'Intai tepi hutan dari kejauhan', 'Cari tahu berapa orang dan di mana mereka.', { scout: 2 }, { bonus: 'gesit', hurt: 0.2, res: 'Kamu merayap ke tepi sawah dan mengintai hutan.' }),
      o('kumpul', 'Kumpulkan warga di balai', 'Tenangkan dan bagi tugas.', { mor: 2 }, { bonus: 'pemimpin', res: 'Kamu mengumpulkan warga dan membagi tugas.' }),
      o('pagar', 'Perkuat pagar dan palang gerbang', 'Pastikan tidak ada celah.', { def: 2 }, { bonus: 'tukang', res: 'Kamu memperkuat pagar dengan papan dan paku.' }),
      o('simpan', 'Sembunyikan sebagian hasil panen', 'Kalau lumbung dirampas, masih ada sisa.', { food: 2 }, { bonus: 'tani', res: 'Kamu menyembunyikan sebagian karung gabah di tempat rahasia.' }),
      o('siaga', 'Atur jaga bergilir', 'Pastikan selalu ada mata yang berjaga.', { def: 2, mor: 1 }, { bonus: 'tempur', res: 'Kamu menyusun giliran jaga di gerbang dan pagar.' })
    ],
    outcomes: [
      { if: (t) => t.scout >= 2 && t.def >= 2, text: 'Pengintaian dan penjagaan memberi gambaran awal: kelompok itu sekitar dua puluh orang berpakaian hitam, dengan tanda serigala di lengan mereka.', fx: { def: 1 }, flag: 'tahu_jumlah' },
      { if: (t) => t.food >= 2, text: 'Sebagian panen berhasil disembunyikan. Kalau lumbung dirampas, desa tidak benar-benar kosong.', fx: { food: 1 }, flag: 'stok_tersembunyi' },
      { if: (t) => t.mor >= 3, text: 'Warga berkumpul dan obor-obor dinyalakan. Ketakutan masih ada, tapi tidak ada yang sendirian.', fx: { mor: 1 } },
      { if: () => true, text: 'Malam datang sebelum desa siap. Obor-obor di hutan makin banyak.', fx: { mor: -1, thr: 1 } }
    ]
  },
  utusan: {
    id: 'utusan', title: 'Utusan di Gerbang', at: 'gate', mood: 'dusk',
    text: 'Seorang utusan berkuda berhenti di depan gerbang membawa bendera hitam bergambar serigala. Ia minta separuh panen sebelum fajar lusa, atau desa akan "dihapus dari peta".',
    opts: [
      o('tolak', 'Tolak mentah-mentah', 'Desa tidak tunduk pada perampok.', { defy: 2, def: 1 }, { bonus: 'tempur', res: 'Kamu menolak tegas di depan gerbang.' }),
      o('runding', 'Ajak bicara dan cari titik tengah', 'Ulur waktu dengan perundingan.', { parley: 2 }, { bonus: 'pemimpin', res: 'Kamu mengajak utusan itu berunding.' }),
      o('tawan', 'Tahan utusan sebagai sandera', 'Berisiko, tapi punya kartu tawar.', { force: 2, def: 1 }, { bonus: 'tempur', hurt: 0.25, res: 'Kamu dan beberapa warga menyergap utusan itu.' }),
      o('amati', 'Amati kuda, senjata, dan arah datangnya', 'Informasi lebih berharga dari kata-kata.', { scout: 2, lore: 1 }, { bonus: 'gesit', res: 'Kamu memperhatikan setiap detail utusan itu.' }),
      o('upeti', 'Tawarkan sebagian kecil panen', 'Beli waktu dengan harga murah.', { parley: 2, give: 2 }, { res: 'Kamu menawarkan beberapa karung gabah.' })
    ],
    outcomes: [
      { if: (t, g) => g.flags.ada_tebusan && t.give >= 2, text: 'Perhiasan pusaka dipakai sebagai tanda itikad. Utusan pergi puas dan lumbung tetap utuh.', fx: { thr: -1, mor: -1 }, flag: 'waktu_beli' },
      { if: (t) => t.parley >= 2 && t.give >= 2, text: 'Utusan menerima tawaran awal dan pergi. Desa mendapat waktu, tapi lumbung berkurang.', fx: { food: -2, thr: -1 }, flag: 'waktu_beli' },
      { if: (t) => t.defy >= 2 || t.force >= 3, text: 'Utusan pergi dengan ancaman. Desa menunjukkan harga dirinya, tapi perang terasa makin dekat.', fx: { mor: 1, thr: 2 }, flag: 'utusan_tolak' },
      { if: (t) => t.scout >= 2, text: 'Kuda dan pelana utusan itu berlumpur kapur merah. Hanya ada satu tebing berkapur merah di timur hutan: markas mereka ada di sana.', fx: { thr: 1 }, flag: 'tahu_markas' },
      { if: () => true, text: 'Utusan pergi tanpa kejelasan. Desa tidak tahu apa pun, dan tidak tahu harus bersiap untuk apa.', fx: { thr: 1, mor: -1 } }
    ]
  },
  penyusup: {
    id: 'penyusup', title: 'Penyusup di Lumbung', at: 'barn', mood: 'night',
    text: 'Dini hari, seseorang menyelinap ke lumbung dan mengambil sekarung beras, lalu meninggalkan sebilah pisau berukir kepala serigala di atas tumpukan karung. Ini pesan, bukan pencurian.',
    opts: [
      o('kejar', 'Kejar jejaknya ke hutan', 'Cepat, tapi sendirian.', { scout: 3 }, { bonus: 'gesit', hurt: 0.3, res: 'Kamu berlari mengikuti jejak ke tepi hutan.' }),
      o('perangkap', 'Pasang perangkap di lumbung', 'Kalau mereka kembali, mereka tertangkap.', { trap: 2, def: 1 }, { bonus: 'tukang', res: 'Kamu memasang jerat dan lonceng kecil di lumbung.' }),
      o('periksa', 'Periksa pisau dan jejak', 'Siapa yang mengukir ini?', { lore: 2 }, { bonus: 'cendekia', res: 'Kamu memeriksa ukiran pisau dan jejak sepatu.' }),
      o('jaga', 'Bangunkan warga, perketat jaga', 'Tidak ada yang tidur sampai pagi.', { def: 2, mor: -1 }, { bonus: 'tempur', res: 'Kamu membangunkan warga dan memperketat penjagaan.' }),
      o('hitung', 'Hitung stok dan sembunyikan sisa', 'Kalau lumbung diincar, pindahkan isinya.', { food: 2 }, { bonus: 'tani', res: 'Kamu menghitung stok dan memindahkannya ke tempat tersembunyi.' })
    ],
    outcomes: [
      { if: (t) => t.scout >= 3, text: 'Jejak mengarah ke jalur tikus di timur hutan, jalur yang dipakai bolak-balik. Kini desa tahu ke mana harus melihat.', fx: { mor: 1 }, flag: 'tahu_markas' },
      { if: (t) => t.lore >= 2 && t.trap >= 2, text: 'Ukiran pisau itu gaya pengrajin kota. Jerat di lumbung menangkap seorang pemuda yang kembali mencari pisaunya.', fx: { mor: 1, thr: -1 }, flag: 'tahanan' },
      { if: (t) => t.def >= 3, text: 'Penjagaan ketat membuat penyusup tidak kembali. Warga tidur gelisah, tapi lumbung aman.', fx: { def: 1 } },
      { if: (t) => t.food >= 2, text: 'Sisa panen dipindahkan. Kalau lumbung dirampas, desa masih punya cadangan.', fx: { food: 1 }, flag: 'stok_tersembunyi' },
      { if: () => true, text: 'Tidak ada yang berhasil menemukan apa pun. Pagi datang dengan rasa tidak aman.', fx: { food: -1, mor: -1, thr: 1 } }
    ]
  },
  jebakan: {
    id: 'jebakan', title: 'Jebakan di Jalur Hutan', at: 'forest', mood: 'dusk',
    text: 'Tetua desa tahu: hutan yang dikuasai musuh bisa jadi sekutu kalau dipersiapkan. Dengan sisa cahaya sore, jalur masuk ke desa bisa dipenuhi perangkap.',
    opts: [
      o('lubang', 'Gali lubang dan pasang tali jerat', 'Berat, tapi efektif.', { trap: 3 }, { bonus: 'tukang', hurt: 0.2, res: 'Kamu menggali dan memasang jerat sampai larut.' }),
      o('api', 'Siapkan parit api dan minyak', 'Satu percikan menahan siapa pun.', { fire: 2, trap: 1 }, { use: 'minyak', req: { item: 'minyak' }, res: 'Kamu menuangkan minyak di parit sepanjang jalur masuk.' }),
      o('alarm', 'Pasang kentongan dan lonceng peringatan', 'Kita harus tahu begitu mereka bergerak.', { def: 2, scout: 1 }, { bonus: 'gesit', res: 'Kamu menggantung kentongan di pohon-pohon di jalur masuk.' }),
      o('umpan', 'Buat umpan: lumbung palsu', 'Biarkan mereka menyerbu tempat yang salah.', { trap: 2, lore: 1 }, { bonus: 'cendekia', res: 'Kamu menata gubuk kosong seperti lumbung berisi.' }),
      o('pohon', 'Jaga bergilir dari atas pohon', 'Mata di ketinggian.', { scout: 2, def: 1 }, { bonus: 'tempur', res: 'Kamu naik ke pohon tinggi dan berjaga.' })
    ],
    outcomes: [
      { if: (t) => t.trap >= 4, text: 'Jalur masuk dipenuhi perangkap. Siapa pun yang menyerbu lewat sini akan tersandung berkali-kali.', fx: { def: 2 }, flag: 'jebakan' },
      { if: (t) => t.trap >= 2 && t.scout >= 1, text: 'Sebagian jalur dijaga perangkap dan kentongan. Tidak sempurna, tapi desa tidak buta.', fx: { def: 1 }, flag: 'jebakan' },
      { if: (t) => t.def >= 2, text: 'Jaga dan kentongan memberi sedikit rasa aman.', fx: { def: 1 } },
      { if: () => true, text: 'Persiapan setengah-setengah. Hutan terlalu luas untuk dijaga sedikit orang.', fx: { mor: -1 } }
    ]
  },
  sandera: {
    id: 'sandera', title: 'Anak-anak di Seberang', at: 'bridge', mood: 'night',
    text: 'Seorang penggembala pulang pucat: dua anak gembalaan ditahan di seberang jembatan oleh orang-orang berbaju hitam. Pesan mereka singkat: antar tebusan, atau jangan mencari anak-anak itu.',
    opts: [
      o('serbu', 'Menyelinap ke seberang dan ambil anak-anak', 'Cepat dan sunyi, tapi berbahaya.', { sneak: 2, force: 1 }, { bonus: 'gesit', hurt: 0.4, res: 'Kamu menyeberang diam-diam di bawah jembatan.' }),
      o('runding', 'Datangi mereka dan bernegosiasi', 'Bicara langsung dengan penculiknya.', { parley: 3 }, { bonus: 'pemimpin', hurt: 0.15, res: 'Kamu menyeberang jembatan dengan tangan terbuka.' }),
      o('tebus', 'Antar sebagian bekal sebagai tebusan', 'Murah dibanding nyawa.', { give: 2 }, { res: 'Kamu membawa beberapa karung bekal ke jembatan.' }),
      o('susun', 'Susun rencana penyelamatan bersama', 'Lebih lambat, tapi lebih rapi.', { lore: 2, scout: 1 }, { bonus: 'cendekia', res: 'Kamu menggambar peta seberang jembatan bersama warga.' }),
      o('jaga', 'Jaga jembatan, cegah warga panik', 'Jangan sampai ada yang menyerbu sendiri.', { def: 1, mor: 1 }, { res: 'Kamu berdiri di jembatan menenangkan warga.' })
    ],
    outcomes: [
      { if: (t) => t.sneak >= 2 && t.lore >= 2, text: 'Rencana rapi dan penyelinapan senyap: anak-anak diselamatkan tanpa satu pun teriakan.', fx: { mor: 2, thr: 1 } },
      { if: (t) => t.parley >= 3, text: 'Perundingan alot, tapi anak-anak dilepas dengan syarat: desa harus menjawab tawaran pemimpin mereka.', fx: { mor: 1, food: -1 }, flag: 'janji_jawab' },
      { if: (t) => t.give >= 2, text: 'Tebusan diterima, anak-anak dilepas. Lumbung berkurang dan penculik tahu desa mau membayar.', fx: { food: -2, thr: 1 } },
      { if: () => true, text: 'Anak-anak belum kembali. Orang tua mereka duduk di jembatan sampai pagi.', fx: { mor: -2, thr: 1 }, flag: 'anak_ditahan' }
    ]
  },
  tawaran: {
    id: 'tawaran', title: 'Tawaran dari Pemimpin Serigala', at: 'square', mood: 'night',
    text: 'Pemimpin gerombolan datang sendiri ke tepi desa, tenang dan tersenyum. Tawarannya: setengah lumbung dan satu orang dari desa sebagai "jaminan", maka desa dibiarkan. Waktu sampai tengah malam.',
    opts: [
      o('terima', 'Terima dan rundingkan jumlahnya', 'Cari titik tengah yang bisa ditanggung.', { parley: 2, give: 3 }, { bonus: 'pemimpin', res: 'Kamu maju menerima perundingan.' }),
      o('tolak', 'Tolak dan bersiap bertempur', 'Tidak ada jaminan yang diserahkan.', { defy: 3, def: 1 }, { bonus: 'tempur', res: 'Kamu menolak dengan suara lantang.' }),
      o('kenal', 'Bicara dengan memakai apa yang kamu tahu tentang markas mereka', 'Tunjukkan bahwa desa tidak buta.', { parley: 2, scout: 2 }, { req: { flag: 'tahu_markas' }, res: 'Kamu menyebut tebing berkapur merah dan jumlah mereka.' }),
      o('ulur', 'Mengulur waktu sambil menyiapkan sergapan', 'Pura-pura mempertimbangkan.', { trap: 2, scout: 1 }, { bonus: 'tukang', res: 'Kamu mengulur waktu sementara warga menyiapkan jerat.' })
    ],
    outcomes: [
      { if: (t, g) => g.flags.kenal_pemimpin && t.parley >= 3, text: 'Pemimpin itu mengenali wajah dokter. Tuntutannya turun: tanpa orang desa, hanya sepertiga lumbung.', fx: { food: -1, thr: -2 }, flag: 'tawaran_diterima' },
      { if: (t) => t.parley >= 3 && t.give >= 3, text: 'Desa membeli waktu dua malam. Gerombolan menuntut lebih nanti, dan semua orang tahu itu.', fx: { food: -2, thr: -2 }, flag: 'tawaran_diterima' },
      { if: (t) => t.defy >= 3, text: 'Penolakan keras. Pemimpin pergi dengan senyum dingin, dan tidak ada yang berani menatap satu sama lain.', fx: { mor: 1, thr: 2, def: 1 }, flag: 'tawaran_ditolak' },
      { if: (t) => t.trap >= 2, text: 'Pemimpin pergi menunggu tengah malam yang tidak pernah ia dapat. Sergapan desa sudah siap.', fx: { def: 1 }, flag: 'sergap_siap' },
      { if: () => true, text: 'Tidak ada jawaban yang jelas. Pemimpin itu mencatat semua keraguan di wajah warga.', fx: { mor: -1, thr: 1 } }
    ]
  },
  mata: {
    id: 'mata', title: 'Mata-mata di Desa', at: 'house', mood: 'night',
    text: 'Sebuah pesan terselip di pintu balai: "Besok malam, gerbang timur terbuka." Tulisannya rapi, seperti dibuat oleh orang yang terbiasa menulis. Seseorang di desa ini bekerja untuk gerombolan.',
    opts: [
      o('selidik', 'Selidiki tulisan dan siapa yang bisa menulis', 'Bandingkan dengan catatan warga.', { lore: 3 }, { bonus: 'cendekia', res: 'Kamu membandingkan tulisan itu dengan buku catatan desa.' }),
      o('awasi', 'Awasi gerbang timur dari semak', 'Tangkap siapa pun yang mendekat.', { scout: 2, def: 1 }, { bonus: 'gesit', res: 'Kamu bersembunyi di semak dekat gerbang timur.' }),
      o('tanya', 'Tanyai warga satu per satu dengan baik-baik', 'Jangan sampai tuduhan memecah desa.', { calm: 2, lore: 1 }, { bonus: 'pemimpin', res: 'Kamu duduk dan berbincang dengan warga satu per satu.' }),
      o('tutup', 'Tutup dan jaga gerbang timur dengan balok', 'Kalau gerbang tidak bisa dibuka, pengkhianat tak berguna.', { def: 3 }, { bonus: 'tukang', res: 'Kamu memasang balok besar di gerbang timur.' }),
      o('pancing', 'Sebarkan kabar palsu untuk memancing pengkhianat', 'Siapa yang bergerak, dialah pelakunya.', { trap: 2, lore: 1 }, { bonus: 'cendekia', res: 'Kamu menyebar kabar palsu ke beberapa warga berbeda.' })
    ],
    outcomes: [
      { if: (t) => t.lore >= 3 && t.trap >= 2, text: 'Kabar palsu menjebak pelakunya: Sarmin, penjaga ladang. Ia mengaku dipaksa karena utang, dan menyerahkan semua yang ia tahu.', fx: { mor: -1, def: 1 }, flag: 'tahu_pengkhianat' },
      { if: (t) => t.lore >= 3 && t.scout >= 2, text: 'Tulisan cocok dengan Sarmin, dan gerbang timur memang ia dekati tengah malam. Ia ditangkap sebelum sempat membukanya.', fx: { def: 1 }, flag: 'tahu_pengkhianat' },
      { if: (t) => t.def >= 3, text: 'Gerbang timur dikunci rapat. Siapa pun pelakunya, ia kehilangan jalan masuk.', fx: { def: 1 } },
      { if: (t) => t.calm >= 2, text: 'Percakapan baik-baik menenangkan warga, tapi tidak ada pengakuan. Curiga tinggal curiga.', fx: { mor: 0 }, flag: 'curiga' },
      { if: () => true, text: 'Tidak ada hasil. Warga saling melirik dan malam itu tidak ada yang berani menutup pintu rapat-rapat.', fx: { mor: -1, thr: 1 } }
    ]
  },
  senjata: {
    id: 'senjata', title: 'Gudang Peralatan', at: 'barn', mood: 'dusk',
    text: 'Gudang peralatan desa dibongkar: cangkul, parang, tombak bambu, dan beberapa busur tua. Semua bisa jadi senjata, tapi desa tidak punya cukup tenaga untuk memakai semuanya.',
    opts: [
      o('bagi', 'Bagikan senjata dan latih warga', 'Setiap orang tahu apa yang dipegangnya.', { def: 2, force: 1 }, { bonus: 'tempur', res: 'Kamu membagi senjata dan melatih warga memegangnya.' }),
      o('asah', 'Asah dan buat tombak bambu', 'Lebih banyak senjata lebih baik.', { def: 2, trap: 1 }, { bonus: 'tukang', res: 'Kamu membuat belasan tombak bambu sampai larut.' }),
      o('balai', 'Siapkan balai sebagai tempat berlindung', 'Anak-anak dan lansia aman di tengah desa.', { mor: 2, evac: 1 }, { bonus: 'pemimpin', res: 'Kamu menata balai menjadi tempat berlindung.' }),
      o('pos', 'Siapkan pos pertolongan', 'Luka pasti ada.', { heal: 2, med: 1 }, { bonus: 'medis', res: 'Kamu menyiapkan perban dan obat di pos pertolongan.' }),
      o('lari', 'Ajarkan anak-anak lari dan bersembunyi', 'Jalur kabur harus dihafal.', { evac: 2, mor: 1 }, { bonus: 'gesit', res: 'Kamu mengajari anak-anak jalur lari dan tempat bersembunyi.' })
    ],
    outcomes: [
      { if: (t) => t.def >= 4, text: 'Desa tiba-tiba tampak seperti benteng kecil. Warga tidak lagi merasa tak berdaya.', fx: { def: 2, mor: 1 } },
      { if: (t) => t.heal >= 2 && t.mor >= 2, text: 'Pos pertolongan dan balai siap. Kalau pertempuran datang, ada yang bisa menolong.', fx: { med: 1, mor: 1 } },
      { if: (t) => t.evac >= 2, text: 'Anak-anak hafal jalur lari. Itu tidak menghentikan perampok, tapi menyelamatkan nyawa.', fx: { mor: 1 }, flag: 'jalur_hafal' },
      { if: () => true, text: 'Persiapan seadanya. Senjata ada, tapi tidak banyak yang tahu cara memakainya.', fx: { def: 1 } }
    ]
  },
  luka: {
    id: 'luka', title: 'Pemuda yang Terluka', at: 'house', mood: 'night',
    text: 'Seorang pemuda berbaju hitam ditemukan terluka dekat sungai. Di lengannya ada tanda serigala. Ia mengerang minta air dan menatap warga dengan mata ketakutan, bukan marah.',
    opts: [
      o('rawat', 'Rawat lukanya diam-diam', 'Dia manusia, apa pun seragamnya.', { heal: 2, calm: 1 }, { bonus: 'medis', res: 'Kamu membersihkan dan membalut lukanya.' }),
      o('tanya', 'Tanyai soal markas dan rencana', 'Dia punya informasi berharga.', { lore: 2, scout: 1 }, { bonus: 'cendekia', res: 'Kamu menanyainya dengan tenang di gubuk.' }),
      o('ikat', 'Ikat dan kurung di gubuk', 'Jangan ambil risiko.', { def: 1, force: 1 }, { bonus: 'tempur', res: 'Kamu mengikatnya dan mengunci gubuk.' }),
      o('lepas', 'Lepas dengan pesan damai', 'Biarkan dia membawa kabar kebaikan.', { parley: 2, calm: 1 }, { bonus: 'pemimpin', res: 'Kamu melepasnya dengan pesan damai untuk pemimpinnya.' }),
      o('sembunyi', 'Sembunyikan dari warga yang marah', 'Cegah main hakim sendiri.', { calm: 2, mor: -1 }, { res: 'Kamu menyembunyikannya dari warga yang marah.' })
    ],
    outcomes: [
      { if: (t) => t.heal >= 2 && t.lore >= 2, text: 'Setelah dirawat, pemuda itu bercerita: markas di tebing berkapur merah, dan pemimpin mereka sudah ragu karena pasukannya kelaparan juga.', fx: { mor: 1 }, flag: 'tahu_markas' },
      { if: (t) => t.parley >= 2, text: 'Pemuda itu pergi membawa pesan damai. Kabar itu sampai ke gerombolan, dan sebagian dari mereka mulai ragu menyerang.', fx: { thr: -1 }, flag: 'kabar_damai' },
      { if: (t) => t.def >= 1 && t.force >= 1, text: 'Ia ditahan. Tahanan berguna untuk bertukar, tapi warga makin resah.', fx: { mor: -1 }, flag: 'tahanan' },
      { if: () => true, text: 'Pemuda itu meninggal sebelum fajar, dan desa tidak belajar apa pun darinya selain rasa bersalah.', fx: { mor: -1 } }
    ]
  },
  gerbang: {
    id: 'gerbang', title: 'Gerbang Dibuka dari Dalam', at: 'gate', mood: 'night',
    text: 'Tengah malam, palang gerbang timur bergerak sendiri. Seseorang membukanya dari dalam, dan bayang-bayang berbaju hitam mulai masuk satu per satu.',
    opts: [
      o('cegat', 'Cegat siapa pun yang membuka gerbang', 'Hentikan dari dalam.', { force: 2, def: 1 }, { bonus: 'tempur', hurt: 0.35, res: 'Kamu berlari ke gerbang dan menghadang bayang-bayang.' }),
      o('tutup', 'Tutup gerbang dan palang ulang', 'Cegah yang belum masuk.', { def: 3 }, { bonus: 'tukang', hurt: 0.2, res: 'Kamu menghantam palang dan menutup gerbang kembali.' }),
      o('alarm', 'Bunyikan kentongan, bangunkan semua', 'Desa harus tahu sekarang.', { mor: 1, def: 2 }, { bonus: 'gesit', res: 'Kamu berlari memukul kentongan sekeras mungkin.' }),
      o('kejar', 'Kejar sosok yang kabur ke hutan', 'Dialah pembuka gerbang.', { scout: 3 }, { bonus: 'gesit', hurt: 0.3, res: 'Kamu mengejar sosok yang berlari ke dalam hutan.' }),
      o('lindung', 'Lindungi warga di balai', 'Yang tidak bisa bertarung harus aman.', { mor: 2, evac: 2 }, { bonus: 'pemimpin', res: 'Kamu menggiring warga ke balai dan menutup pintunya.' })
    ],
    outcomes: [
      { if: (t, g) => g.flags.tahu_pengkhianat && t.def >= 3, text: 'Karena pengkhianatnya sudah ditangkap, gerbang timur sudah dijaga ganda. Bayang-bayang itu hanya mengintip dari luar dan mundur.', fx: { def: 1, mor: 1 } },
      { if: (t) => t.def >= 5, text: 'Serangan kecil itu dipukul mundur sebelum meluas. Desa kini punya satu bukti: mereka mengincar gerbang.', fx: { def: -1, thr: 1 } },
      { if: (t) => t.force >= 3 && t.def >= 3, text: 'Bentrokan singkat dan keras. Beberapa penyusup lari, dua tertangkap, dan sebagian warga terluka.', fx: { def: -1, mor: 1 }, flag: 'tahanan', hurtAll: 0.2 },
      { if: (t) => t.evac >= 2, text: 'Gerbang bocor dan beberapa rumah dijarah, tapi warga selamat berkumpul di balai.', fx: { def: -1, food: -1, thr: 1 } },
      { if: () => true, text: 'Penyusup menyebar di antara rumah dan hampir tidak ada yang siap. Pagi datang dengan kerusakan di mana-mana.', fx: { def: -2, mor: -2, thr: 2 }, hurtAll: 0.3 }
    ]
  },
  lapar: {
    id: 'lapar', title: 'Jatah Menipis', at: 'square', mood: 'dawn',
    text: 'Jatah mulai menipis. Tiga hari lagi, lumbung hanya cukup untuk setengah warga. Orang mulai berebut dan saling curiga, dan seorang ibu menangis di depan balai.',
    opts: [
      o('ransum', 'Atur ransum adil untuk semua', 'Tegas, tapi semua tahu angkanya.', { calm: 2, food: 1 }, { bonus: 'pemimpin', res: 'Kamu membagi ransum secara adil.' }),
      o('cari', 'Cari makanan di hutan dan sungai', 'Berbahaya dekat gerombolan.', { food: 2, scout: 1 }, { bonus: 'tani', hurt: 0.25, res: 'Kamu masuk ke tepi hutan dan sungai mencari makanan.' }),
      o('umbi', 'Gali umbi dan panen sisa sawah', 'Hasilnya tidak banyak, tapi pasti.', { food: 3 }, { bonus: 'tani', res: 'Kamu menggali umbi dan memungut sisa panen.' }),
      o('stok', 'Keluarkan stok yang disembunyikan', 'Saatnya memakainya.', { food: 3, mor: 1 }, { req: { flag: 'stok_tersembunyi' }, res: 'Kamu membuka karung-karung yang disembunyikan.' }),
      o('makan', 'Adakan makan bersama untuk menjaga semangat', 'Perut kosong tapi hati penuh.', { mor: 2 }, { res: 'Kamu mengajak warga makan bersama.' })
    ],
    outcomes: [
      { if: (t) => t.food >= 4, text: 'Stok baru dan ransum yang adil mengubah suasana. Lumbung masih tipis, tapi harapan kembali.', fx: { food: 2, mor: 1 } },
      { if: (t) => t.calm >= 2 && t.food >= 2, text: 'Ransum adil dan sedikit tambahan makanan membuat keributan reda.', fx: { food: 1 } },
      { if: (t) => t.mor >= 2, text: 'Makan bersama menenangkan warga, meski perut tetap lapar.', fx: { mor: 1, food: -1 } },
      { if: () => true, text: 'Tidak ada yang mengatur dan persediaan menyusut lebih cepat. Warga makin curiga satu sama lain.', fx: { food: -1, mor: -2 } }
    ]
  },
  rencana: {
    id: 'rencana', title: 'Fajar Sebelum Malam Terakhir', at: 'square', mood: 'dawn',
    text: 'Gerombolan akan menyerbu sore nanti. Warga berkumpul. Desa bisa bertahan di balik pagar, mencoba berunding sekali lagi, menyerang markas mereka lebih dulu, atau bersiap lari lewat gunung. Setiap orang boleh memilih peran masing-masing.',
    opts: [
      o('tahan', 'Perkuat desa dan siapkan semua jebakan', 'Bertahan dengan segala yang ada.', { hold: 2, def: 1 }, { bonus: 'tukang', res: 'Kamu memperkuat pagar dan memasang sisa jebakan.' }),
      o('damai', 'Kirim utusan menawarkan perdamaian', 'Satu kesempatan terakhir.', { peace: 3 }, { bonus: 'pemimpin', hurt: 0.2, res: 'Kamu berjalan ke hutan membawa bendera putih.' }),
      o('serang', 'Serang markas lebih dulu lewat jalur tersembunyi', 'Mengejutkan mereka sebelum sore.', { raid: 3, scout: 1 }, { bonus: 'tempur', req: { flag: 'tahu_markas' }, hurt: 0.3, res: 'Kamu menyelinap menuju tebing berkapur merah.' }),
      o('lari', 'Siapkan jalur evakuasi lewat gunung', 'Kalau semuanya gagal.', { go: 2, evac: 1 }, { bonus: 'gesit', res: 'Kamu menandai jalur gunung dan mengemas bekal.' })
    ],
    outcomes: [
      { if: (t) => t.raid >= 3 && t.hold >= 1, text: 'Sebagian warga mengendap ke markas sementara pagar tetap dijaga. Gudang mereka terbakar dan barisan mereka kacau.', fx: { thr: -2, def: 1 }, flag: 'rencana_serang' },
      { if: (t) => t.raid >= 3, text: 'Serangan dadakan menghantam gudang mereka, tapi pagar ditinggalkan nyaris tanpa penjaga.', fx: { thr: -2, def: -1 }, flag: 'rencana_serang' },
      { if: (t) => t.peace >= 3, text: 'Utusan berangkat membawa tawaran. Tidak ada yang tahu apakah mereka akan pulang.', fx: { thr: -1 }, flag: 'rencana_damai' },
      { if: (t) => t.go >= 2 && t.hold >= 2, text: 'Warga terbelah antara pergi dan bertahan. Jalur gunung ditandai, tapi tenaga terbagi dua.', fx: { mor: -1 }, flag: 'rencana_lari' },
      { if: (t) => t.go >= 2, text: 'Jalur gunung ditandai dan bekal dikemas. Semua orang tahu ke mana harus lari kalau malam gagal.', fx: { food: -1, mor: 1 }, flag: 'rencana_lari' },
      { if: () => true, text: 'Desa memilih bertahan. Pagar diperkuat dan jaga bergilir diatur sampai malam.', fx: { def: 1 }, flag: 'rencana_tahan' }
    ]
  },
  pengepungan: {
    id: 'pengepungan', title: 'Malam Pengepungan', at: 'gate', mood: 'storm',
    text: 'Hujan mulai turun saat gerombolan menyerbu dari tiga arah: gerbang depan, pagar timur, dan sungai. Obor mereka seperti sungai api di antara pepohonan. Semua orang di desa tahu malam ini menentukan segalanya.',
    opts: [
      o('gerbang', 'Pertahankan gerbang utama', 'Barisan terdepan.', { def: 3, force: 1 }, { bonus: 'tempur', hurt: 0.4, res: 'Kamu berdiri di barisan terdepan gerbang.' }),
      o('timur', 'Tutup pagar timur', 'Celah yang paling lemah.', { def: 3 }, { bonus: 'tukang', hurt: 0.25, res: 'Kamu menahan pagar timur dengan balok dan tubuhmu.' }),
      o('api', 'Nyalakan parit api dan jebakan', 'Satu percikan menahan mereka.', { trap: 2, fire: 2, def: 1 }, { use: 'minyak', req: { item: 'minyak' }, res: 'Api menyala di sepanjang parit.' }),
      o('medis', 'Rawat yang terluka di belakang barisan', 'Mereka butuh kamu.', { heal: 3 }, { bonus: 'medis', res: 'Kamu merawat yang terluka di balai.' }),
      o('semangat', 'Pimpin warga, jaga semangat tetap hidup', 'Suaramu menentukan.', { mor: 3 }, { bonus: 'pemimpin', res: 'Kamu berteriak memberi semangat dari atas pagar.' }),
      o('jalur', 'Amankan jalur kabur dan anak-anak', 'Jaga-jaga kalau semua gagal.', { evac: 3 }, { bonus: 'gesit', hurt: 0.2, res: 'Kamu membawa anak-anak ke jalur gunung.' }),
      o('runding', 'Maju ke tengah dan berunding di bawah hujan', 'Waktunya menagih janji dan perjanjian.', { peace: 3, parley: 2 }, { req: { flag: 'rencana_damai' }, hurt: 0.3, res: 'Kamu berjalan ke tengah medan dengan tangan terangkat.' })
    ],
    outcomes: [
      { if: (t) => t.peace >= 3 && t.mor >= 2, text: 'Di bawah hujan, perundingan menghentikan serbuan. Pemimpin gerombolan menurunkan senjata dan memandang desa yang tidak lari.', fx: { mor: 1 }, flag: 'serbuan_damai' },
      { if: (t, g) => t.def + t.trap + t.fire >= 7 && t.mor >= 3 && g.s.thr <= 6, text: 'Barisan bertahan sampai matahari menyentuh bukit. Gelombang demi gelombang pecah di pagar dan jebakan, dan fajar menemukan mereka mundur ke hutan.', fx: { def: 0 }, flag: 'serbuan_menang' },
      { if: (t) => t.def + t.trap + t.fire >= 4, text: 'Pagar nyaris jebol di beberapa titik tapi bertahan. Banyak yang terluka dan tidak ada yang yakin bisa melewati malam kedua.', fx: { def: -1, mor: -1 }, hurtAll: 0.3 },
      { if: (t) => t.evac >= 3, text: 'Pagar jebol, tapi jalur gunung sudah terbuka. Warga mundur sambil menggendong yang terluka.', fx: { def: -3, food: -1 }, flag: 'serbuan_mundur', hurtAll: 0.3 },
      { if: () => true, text: 'Pagar tumbang dan malam menelan desa. Yang tersisa hanya orang-orang yang berlari ke arah mana pun yang mereka temukan.', fx: { def: -3, mor: -3, thr: 2 }, flag: 'serbuan_kalah', hurtAll: 0.5 }
    ]
  },
  fajar2: {
    id: 'fajar2', title: 'Pagi Setelah Serbuan', at: 'square', mood: 'dawn',
    text: 'Matahari terbit di atas lereng. Apa pun yang terjadi semalam sudah terjadi. Sekarang saatnya menentukan apa arti pagi ini bagi mereka yang tersisa.',
    opts: [
      o('bangun', 'Bangun ulang desa', 'Hitung korban dan tegakkan lagi pagar.', { stay: 2 }, { res: 'Kamu mulai memperbaiki pagar dan membersihkan desa.' }),
      o('pergi', 'Pimpin warga keluar dari lereng', 'Jalur gunung, menuju kota.', { go: 2 }, { res: 'Kamu memimpin warga menuju jalur gunung.' }),
      o('kejar', 'Kejar sisa gerombolan sampai ke markas', 'Akhiri ancaman ini sekarang.', { end: 2 }, { bonus: 'tempur', req: { flag: 'tahu_markas' }, res: 'Kamu memimpin warga menuju tebing berkapur merah.' }),
      o('janji', 'Tawarkan perjanjian baru dengan penghuni hutan', 'Berbagi panen, bukan berperang.', { peace2: 2 }, { bonus: 'pemimpin', req: { flag: 'perjanjian' }, res: 'Kamu menawarkan perjanjian lama yang dihidupkan kembali.' })
    ],
    outcomes: [{ if: () => true, text: 'Matahari terbit di atas lereng, dan setiap orang melangkah ke arahnya masing-masing.', fx: {} }],
    final: true
  }
};
const PLAN = [['asap'], ['utusan', 'penyusup'], ['jebakan', 'sandera'], ['tawaran'], ['mata', 'senjata', 'luka'], ['gerbang', 'lapar'], ['rencana'], ['pengepungan'], ['fajar2']];

const SEC = {
  karto: { scenes: ['utusan', 'penyusup', 'lapar'], opt: o('rahasia_karto', 'Akui: kamu pernah menjual gabah ke Serigala Hitam, dan tahu rute mereka', 'Warga akan marah, tapi kamu bisa menunjukkan jalan.', { scout: 3, lore: 2 }, { req: { trait: 'k_karto', noflag: 'sec_rahasia_karto' }, flag: 'tahu_markas', reveal: true, fx: { mor: -1 }, res: 'Kamu mengaku pernah berdagang dengan gerombolan itu dan menunjuk rute mereka.' }) },
  laras: { scenes: ['tawaran', 'luka', 'rencana'], opt: o('rahasia_laras', 'Ungkap: kamu pernah merawat pemimpin gerombolan dan ia berhutang nyawa', 'Hubungan itu bisa membuka perundingan.', { parley: 3, calm: 1 }, { req: { trait: 'k_laras', noflag: 'sec_rahasia_laras' }, flag: 'kenal_pemimpin', reveal: true, fx: { mor: -1 }, res: 'Kamu mengaku pernah merawat pemimpin gerombolan itu.' }) },
  wira: { scenes: ['tawaran', 'luka', 'mata'], opt: o('rahasia_wira', 'Akui: kepala gerombolan adalah mantan rekanmu', 'Kamu tahu di mana mereka biasa bersembunyi.', { scout: 2, lore: 2 }, { req: { trait: 'k_wira', noflag: 'sec_rahasia_wira' }, flag: 'tahu_markas', reveal: true, fx: { mor: -1 }, res: 'Kamu mengaku mengenal kepala gerombolan dan menyebut tempat persembunyiannya.' }) },
  mirah: { scenes: ['utusan', 'tawaran', 'lapar'], opt: o('rahasia_mirah', 'Keluarkan perhiasan pusaka desa untuk tebusan', 'Selama ini kamu menyimpannya dari warga. Kini bisa dipakai.', { give: 3, parley: 2 }, { req: { trait: 'k_mirah', noflag: 'sec_rahasia_mirah' }, flag: 'ada_tebusan', reveal: true, fx: { mor: -1 }, res: 'Kamu membuka peti perhiasan pusaka desa yang selama ini disembunyikan.' }) },
  anjani: { scenes: ['penyusup', 'sandera', 'rencana'], opt: o('rahasia_anjani', 'Tunjukkan jalur tikus rahasia ke tebing mereka', 'Hanya kamu yang hafal jalannya.', { sneak: 3, scout: 2 }, { req: { trait: 'k_anjani', noflag: 'sec_rahasia_anjani' }, flag: 'tahu_markas', reveal: true, hurt: 0.2, fx: { mor: 1 }, res: 'Kamu menunjukkan jalur tikus yang kamu temukan di hutan.' }) },
  jaka: { scenes: ['jebakan', 'mata', 'gerbang'], opt: o('rahasia_jaka', 'Akui celah di pagar timur yang kamu lupa tutup', 'Kamu bisa memperbaikinya sekarang.', { def: 3, trap: 1 }, { req: { trait: 'k_jaka', noflag: 'sec_rahasia_jaka' }, flag: 'celah_ditutup', reveal: true, fx: { def: 1, mor: -1 }, res: 'Kamu mengaku soal celah di pagar timur dan menutupnya sampai rapat.' }) },
  ayu: { scenes: ['tawaran', 'luka', 'rencana'], opt: o('rahasia_ayu', 'Bacakan perjanjian lama desa dengan penghuni hutan', 'Perjanjian itu bisa jadi dasar perdamaian.', { parley: 2, lore: 3 }, { req: { trait: 'k_ayu', noflag: 'sec_rahasia_ayu' }, flag: 'perjanjian', reveal: true, fx: { mor: 0 }, res: 'Kamu membacakan perjanjian lama dari arsip desa.' }) },
  bram: { scenes: ['utusan', 'mata', 'rencana'], opt: o('rahasia_bram', 'Tunjukkan foto perkemahan gerombolan dari bukit', 'Foto-foto itu menunjukkan jumlah dan tempat mereka.', { scout: 3, lore: 2 }, { req: { trait: 'k_bram', noflag: 'sec_rahasia_bram' }, flag: 'tahu_markas', reveal: true, fx: { mor: -1 }, res: 'Kamu menunjukkan foto-foto perkemahan gerombolan dari lensa jarak jauh.' }) }
};
Object.keys(SEC).forEach((k) => SEC[k].scenes.forEach((id) => { if (SCENES[id]) SCENES[id].opts.push(Object.assign({}, SEC[k].opt)); }));

function final(t) { const st = t.stay || 0, go = t.go || 0, en = t.end || 0, pe = t.peace2 || 0; if (pe >= 2 && pe >= en && pe >= go && pe >= st) return 'damai'; if (en > st && en >= go) return 'akhiri'; return go > st ? 'pergi' : 'lanjut'; }
function ending(g, w) {
  const s = g.s, f = g.flags; const alive = g.players.filter((p) => !p.gone && !p.down).length; let id, title, text, win = true;
  if (w === 'damai' && (f.serbuan_damai || f.serbuan_menang || f.kenal_pemimpin || f.kabar_damai) && s.thr <= 8) { id = 'perjanjian'; title = 'Perjanjian Baru'; text = 'Desa dan penghuni hutan duduk bersama di bawah pohon besar dan menghidupkan kembali perjanjian lama: panen dibagi, jalan setapak dijaga bersama. Serigala Hitam tidak pernah kembali sebagai musuh.'; }
  else if (f.serbuan_damai) { id = 'damai'; title = 'Panen yang Dibagi'; text = 'Perundingan di bawah hujan menghentikan serbuan. Desa membayar mahal dengan sepertiga panen setiap tahun, tapi tidak ada lagi yang mati karena obor di tepi hutan.'; }
  else if (w === 'akhiri' && f.tahu_markas && (f.serbuan_menang || f.rencana_serang) && alive >= 1) { id = 'bubar'; title = 'Serigala Bubar'; text = 'Warga naik ke tebing berkapur merah ketika gerombolan masih kacau. Gudang mereka terbakar dan pemimpinnya menyerah. Lereng Sunyi aman, setidaknya untuk satu generasi.'; }
  else if (f.serbuan_menang && w === 'lanjut' && s.def >= 2) { id = 'bertahan'; title = 'Desa Tak Tertembus'; text = 'Pagar yang diperbaiki dan jebakan yang tersisa menjadi cerita. Orang-orang di kota menyebut Lereng Sunyi sebagai desa yang tak bisa dirampok.'; }
  else if (w === 'pergi' && (f.serbuan_mundur || s.food >= 3) && alive >= 1) { id = 'evakuasi'; title = 'Jalan Gunung'; text = 'Warga berjalan sehari semalam melewati jalur gunung dan tiba di kota dengan tubuh kurus. Desa ditinggalkan, tapi hampir semua orangnya selamat.'; }
  else if (f.serbuan_kalah || s.def <= 0) { id = 'dikuasai'; title = 'Desa yang Dikuasai'; text = 'Serigala Hitam menguasai lumbung dan balai. Warga yang tersisa bekerja untuk mereka atau lari tanpa membawa apa-apa.'; win = false; }
  else { id = 'jatuh'; title = 'Panen yang Hilang'; text = 'Pagi datang, tapi tidak membawa kemenangan. Sebagian warga pergi, sebagian bertahan, dan hasil panen tahun ini jatuh ke tangan orang lain.'; win = false; }
  return { id: id, title: title, text: text, win: win };
}
function collapse(g) { return g.s.mor <= 0 || (g.s.def <= 0 && g.s.thr >= 7); }

S.PACKS.perampok = { id: 'perampok', name: 'Perampok dari Hutan', tag: 'Aksi dan strategi', blurb: 'Gerombolan Serigala Hitam mengepung desa saat panen. Bertahan, berunding, atau menyerang, dan satu orang di desa mungkin berkhianat.', CH: CH, START: START, SCENES: SCENES, PLAN: PLAN, final: final, ending: ending, collapse: collapse, lastBattle: 'pengepungan', theme: { fig: 15, glow: 0xffa040 }, thrLabel: ['⚔ Ancaman', '#ff8a50'] };
});
