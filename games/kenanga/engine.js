// Wisma Kenanga — mesin aturan (murni, tanpa DOM). Dipakai di browser dan di Node (tes).
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KEN = factory(); })(this, function () {
'use strict';

const ROOMS = [
  { id: 0, key: 'aula', name: 'Aula Utama', desc: 'Ruang besar tempat wasiat dibacakan. Kursi Eyang masih hangat.', items: ['kursi wasiat', 'karpet beludru', 'gagang pintu'] },
  { id: 1, key: 'perpus', name: 'Perpustakaan', desc: 'Rak-rak tinggi penuh buku tua dan berkas keluarga.', items: ['rak buku', 'meja baca', 'tangga buku'] },
  { id: 2, key: 'dapur', name: 'Dapur', desc: 'Panci bergelantungan, aroma teh masih menggantung.', items: ['gelas teh', 'meja dapur', 'pintu belakang'] },
  { id: 3, key: 'kamar', name: 'Kamar Eyang', desc: 'Kamar pribadi Eyang. Tempat jasad dibaringkan.', items: ['bantal', 'cangkir di meja samping', 'laci lemari'] },
  { id: 4, key: 'kebun', name: 'Kebun Belakang', desc: 'Taman basah oleh hujan, becek dan gelap.', items: ['jalan setapak', 'pagar besi', 'bangku taman'] },
  { id: 5, key: 'loteng', name: 'Loteng', desc: 'Debu, peti tua, dan jendela bulat menghadap badai.', items: ['peti tua', 'anak tangga', 'bingkai jendela'] }
];

const AROMA = ['melati', 'cengkeh', 'kopi', 'kayu putih', 'mawar', 'tembakau'];
const ALAS = ['sepatu kulit', 'sandal jepit', 'sepatu hak tinggi', 'sepatu bot', 'sepatu olahraga', 'selop beludru'];
const KAIN = ['biru tua', 'merah marun', 'hijau lumut', 'hitam', 'krem', 'ungu'];
const ATTRS = { aroma: AROMA, alas: ALAS, kain: KAIN };
const ATTR_LABEL = { aroma: 'Aroma', alas: 'Alas kaki', kain: 'Pakaian' };
function attrPhrase(a, v) { return a === 'aroma' ? 'beraroma ' + v : a === 'alas' ? 'beralas ' + v : 'berpakaian ' + v; }
function clueText(a, v, item) {
  if (a === 'aroma') return 'Aroma ' + v + ' masih tercium di ' + item + '.';
  if (a === 'alas') return 'Jejak ' + v + ' tertinggal di ' + item + '.';
  return 'Serat kain ' + v + ' tersangkut di ' + item + '.';
}

const ABILITIES = {
  lorong: { name: 'Lorong Rahasia', cd: 2, target: null, desc: 'Ronde ini tak seorang pun melihat kedatanganmu, dan pencarianmu lebih teliti.' },
  jasad: { name: 'Periksa Jasad', cd: 1, target: null, desc: 'Di Kamar Eyang: ungkap waktu kematian, cara kematian, lalu satu jejak pelaku.' },
  arsip: { name: 'Buka Arsip', cd: 2, target: 'person', desc: 'Ungkap rahasia pribadi satu orang.' },
  tekan: { name: 'Desak Saksi', cd: 1, target: 'person', desc: 'Desak satu tokoh (bukan pemain) di ruanganmu: tahu pasti apakah pengakuannya bohong.' },
  baca: { name: 'Baca Gerak-gerik', cd: 1, target: 'person', desc: 'Lihat apakah seseorang di ruanganmu tampak gugup (tepat sekitar 70%).' },
  amankan: { name: 'Amankan Bukti', cd: 2, target: null, desc: 'Semua jejak di ruanganmu tak bisa dirusak lagi, dan kamu tahu siapa saja yang ke sini ronde lalu.' },
  teori: { name: 'Susun Teori', cd: 2, target: null, desc: 'Tiga nama yang paling cocok dengan semua petunjuk yang kamu pegang.' },
  kabar: { name: 'Kabar dari Luar', cd: 2, target: null, desc: 'Dapatkan satu fakta pasti: seseorang BUKAN pelaku.' },
  cek: { name: 'Cek Alibi', cd: 1, target: 'person', desc: 'Ketahui di mana seseorang sebenarnya berada ronde lalu.' },
  lirik: { name: 'Pengamat Jeli', cd: 1, target: null, desc: 'Ronde ini kamu mempelajari dua ciri, bukan satu, dari tiap orang di ruanganmu.' },
  sembunyi: { name: 'Menyelinap', cd: 2, target: null, desc: 'Ronde ini tak seorang pun melihat kedatanganmu.' }
};

// 0-7 tamu yang bisa dipilih pemain, 8-11 tokoh pendukung, 12-15 pendatang di tengah permainan
const PERSONS = [
  { id: 0, name: 'Raka Suryo', title: 'Cucu tertua, pewaris utama', color: '#c0392b', ab: 'lorong', playable: true, secret: 'Diam-diam menjual perabot pusaka untuk menutup utang judi.', motive: 'Ia tahu Eyang akan mencoretnya dari wasiat setelah utangnya terbongkar.' },
  { id: 1, name: 'Laras Wening', title: 'Dokter muda, kerabat jauh', color: '#16a085', ab: 'jasad', playable: true, secret: 'Izin praktiknya dicabut setahun lalu dan Eyang mengetahuinya.', motive: 'Eyang mengancam membongkar izin praktiknya yang dipalsukan.' },
  { id: 2, name: 'Bu Mirah', title: 'Sekretaris pribadi Eyang', color: '#8e44ad', ab: 'arsip', playable: true, secret: 'Pernah menggelapkan dana kecil dari kas keluarga.', motive: 'Eyang baru menemukan selisih di buku kas yang dipegangnya.' },
  { id: 3, name: 'Dimas Prakoso', title: 'Pengacara keluarga', color: '#2c3e50', ab: 'tekan', playable: true, secret: 'Mengubah satu pasal wasiat atas permintaan seseorang.', motive: 'Pemalsuan pasal wasiat akan terbongkar saat wasiat dibacakan.' },
  { id: 4, name: 'Nyonya Sekar', title: 'Menantu Eyang, sosialita', color: '#d35400', ab: 'baca', playable: true, secret: 'Punya hubungan rahasia dengan rekan bisnis Eyang.', motive: 'Eyang hendak mencoret namanya dari wasiat dan mengusirnya dari rumah.' },
  { id: 5, name: 'Bang Jaka', title: 'Mantan polisi, sopir keluarga', color: '#27ae60', ab: 'amankan', playable: true, secret: 'Dipecat dari kepolisian karena menerima suap.', motive: 'Eyang memegang bukti suap lamanya dan memerasnya bertahun-tahun.' },
  { id: 6, name: 'Mbak Ayu', title: 'Penulis misteri yang menumpang', color: '#e84393', ab: 'teori', playable: true, secret: 'Sedang menulis buku tentang keluarga Suryo tanpa izin.', motive: 'Eyang hendak menuntutnya dan menghentikan bukunya, padahal ia sudah terlalu dalam mengejar kisah ini.' },
  { id: 7, name: 'Pak Wiryo', title: 'Rekan bisnis lama Eyang', color: '#7f8c8d', ab: 'kabar', playable: true, secret: 'Perusahaannya hampir bangkrut dan berutang besar pada Eyang.', motive: 'Utangnya jatuh tempo malam itu dan Eyang menolak menundanya.' },
  { id: 8, name: 'Mbok Darmi', title: 'Pembantu puluhan tahun', color: '#a0522d', npc: true, secret: 'Menyimpan surat wasiat lama di laci dapur.', motive: 'Rumah kecil tempat anak-anaknya tinggal akan diambil kembali Eyang.' },
  { id: 9, name: 'Pak Karto', title: 'Tukang kebun', color: '#556b2f', npc: true, secret: 'Setiap malam menggali sesuatu di kebun.', motive: 'Eyang menemukan barang-barang curiannya di gudang.' },
  { id: 10, name: 'Anjani', title: 'Keponakan kecil, 10 tahun', color: '#ff7eb6', npc: true, noCulprit: true, secret: 'Menyimpan kunci cadangan kamar Eyang.', motive: '' },
  { id: 11, name: 'Pak Bram', title: 'Tamu tak dikenal berjas hujan', color: '#34495e', npc: true, secret: 'Sebenarnya wartawan yang menyamar.', motive: 'Eyang pernah menghancurkan usahanya puluhan tahun lalu.' },
  { id: 12, name: 'Inspektur Wira', title: 'Polisi yang menerobos badai', color: '#2980b9', ab: 'cek', late: 'wira', secret: 'Hampir pensiun dan ingin kasus ini jadi yang terakhir.', motive: '' },
  { id: 13, name: 'Pak Hendra', title: 'Kerabat jauh yang terlambat', color: '#b7950b', ab: 'lirik', late: 'tamu', secret: 'Datang karena berharap kecipratan warisan.', motive: '' },
  { id: 14, name: 'Bu Sinta', title: 'Kawan lama Eyang yang terlambat', color: '#af7ac5', ab: 'lirik', late: 'tamu', secret: 'Menyimpan surat lama dari Eyang yang tak pernah dibalas.', motive: '' },
  { id: 15, name: 'Si Penyelundup', title: 'Tamu tak diundang dari loteng', color: '#5d6d7e', ab: 'sembunyi', late: 'selundup', secret: 'Menyelinap masuk untuk mencuri berkas keluarga.', motive: '' }
];

const WEAPONS = ['racun dalam teh hangat', 'dipukul dengan tongkat kayu jati', 'dicekik dengan tali tirai beludru', 'ditikam dengan pembuka surat perak'];
const ROUNDS = 6;
const CLOCK = ['20.15', '21.00', '22.00', '23.00', '00.00', '01.00', '02.00', '04.30'];
const clockOf = (r) => CLOCK[Math.min(r, 6)];

function mkR(rng) {
  const R = {
    rng: rng,
    int: (n) => Math.floor(rng() * n),
    chance: (p) => rng() < p,
    pick: (a) => a[Math.floor(rng() * a.length)],
    shuffle: (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  };
  return R;
}
const personById = (g, id) => g.persons.filter((p) => p.id === id)[0];
const pn = (g, id) => personById(g, id).name;
const roomName = (i) => ROOMS[i].name;
const humans = (g) => g.persons.filter((p) => p.pid);
const personOfPid = (g, pid) => g.persons.filter((p) => p.pid === pid)[0];
const sideOf = (p) => p.side === 'pelaku';
const culpritIds = (g) => g.persons.filter((p) => p.side === 'pelaku').map((p) => p.id);
const mainId = (g) => g.persons.filter((p) => p.role === 'pelaku')[0].id;

function makePerson(base, rng, R) {
  return { id: base.id, name: base.name, title: base.title, color: base.color, ab: base.ab || null, playable: !!base.playable, npc: !!base.npc, late: base.late || null, secretText: base.secret, motiveText: base.motive, noCulprit: !!base.noCulprit,
    pid: null, bot: false, attrs: { aroma: R.pick(AROMA), alas: R.pick(ALAS), kain: R.pick(KAIN) }, role: 'tamu', side: 'tamu', room: 0, hidden: false, joinedRound: 0 };
}

function newGame(opts) {
  const R = mkR(opts.rng || Math.random);
  const g = { R: R, stage: 'play', round: 0, rounds: opts.rounds || ROUNDS, persons: [], clues: [], clueSeq: 1, scene: null, usedScenes: {}, rf: {}, pos: {}, actions: {}, submitted: {}, found: {}, known: {}, sights: {}, claims: {}, reports: {}, pub: [], facts: [], cd: {}, offers: {}, votes: {}, statements: [], plants: 0, recruit: false, over: null, lateCount: 0, haveWira: false, secured: {} };
  // atribut: tiap nilai dipegang tepat dua dari 12 tokoh dasar
  const base = PERSONS.slice(0, 12).map((b) => makePerson(b, R.rng, R));
  Object.keys(ATTRS).forEach((a) => { const vals = R.shuffle(ATTRS[a].concat(ATTRS[a])); base.forEach((p, i) => { p.attrs[a] = vals[i]; }); });
  g.persons = base;
  // pemain
  opts.humans.forEach((h) => { const p = personById(g, h.charId); p.pid = h.pid; p.humanName = h.name; p.bot = !!h.bot; });
  const n = opts.humans.length;
  const playerIds = g.persons.filter((p) => p.pid).map((p) => p.id);
  const npcIds = g.persons.filter((p) => !p.pid && !p.noCulprit).map((p) => p.id);
  // pelaku
  let mainP;
  if (n >= 4 && R.chance(0.7) || !npcIds.length) mainP = R.pick(playerIds); else mainP = R.pick(npcIds);
  personById(g, mainP).role = 'pelaku'; personById(g, mainP).side = 'pelaku';
  let nAcc = n >= 6 ? (R.chance(0.35) ? 2 : 1) : n >= 4 ? (R.chance(0.5) ? 1 : 0) : 0;
  const humanCulprit = () => g.persons.some((p) => p.pid && p.side === 'pelaku');
  if (n >= 5 && !humanCulprit() && nAcc === 0) nAcc = 1;
  for (let k = 0; k < nAcc; k++) {
    const left = g.persons.filter((p) => p.side === 'tamu' && !p.noCulprit);
    const pl = left.filter((p) => p.pid), np = left.filter((p) => !p.pid);
    const pool = (pl.length && (!humanCulprit() || R.chance(0.6))) ? pl : (np.length ? np : pl);
    if (!pool.length) break; const a = R.pick(pool); a.role = 'kaki'; a.side = 'pelaku';
  }
  g.recruit = n >= 5 && !g.persons.some((p) => p.role === 'kaki' && p.pid);
  g.case = { weapon: R.pick(WEAPONS), time: '20.15' };
  // jejak asli milik pelaku
  const main = personById(g, mainP);
  spawnClue(g, { room: 3, attr: 'aroma', owner: main.id, kind: 'asli' });
  spawnClue(g, { room: R.pick([4, 0, 3]), attr: 'alas', owner: main.id, kind: 'asli' });
  spawnClue(g, { room: R.pick([3, 5, 1]), attr: 'kain', owner: main.id, kind: 'asli' });
  spawnClue(g, { room: R.pick([2, 3, 0, 1]), attr: R.pick(['aroma', 'alas', 'kain']), owner: main.id, kind: 'asli' });
  g.persons.filter((p) => p.role === 'kaki').forEach((a) => { R.shuffle(['aroma', 'alas', 'kain']).slice(0, 2).forEach((at) => spawnClue(g, { room: R.int(6), attr: at, owner: a.id, kind: 'asli' })); });
  // umpan: jejak tokoh tak bersalah
  const inn = g.persons.filter((p) => p.side === 'tamu');
  for (let i = 0; i < 4; i++) { const o = R.pick(inn); spawnClue(g, { room: R.int(6), attr: R.pick(['aroma', 'alas', 'kain']), owner: o.id, kind: 'umpan' }); }
  g.persons.forEach((p) => { p.room = 0; });
  g.pos[0] = {}; g.persons.forEach((p) => { g.pos[0][p.id] = 0; });
  humans(g).forEach((p) => initPlayerState(g, p));
  return g;
}

function initPlayerState(g, p) {
  const pid = p.pid;
  g.found[pid] = g.found[pid] || {}; g.known[pid] = g.known[pid] || {}; g.sights[pid] = g.sights[pid] || []; g.claims[pid] = g.claims[pid] || []; g.reports[pid] = g.reports[pid] || []; g.cd[pid] = g.cd[pid] || 0;
  // pengamatan awal: tahu satu ciri tiap tokoh dasar, dan ciri dirinya sendiri
  g.persons.forEach((q) => { if (q.id === p.id) { g.known[pid][q.id] = { aroma: 1, alas: 1, kain: 1 }; } else { const a = g.R.pick(['aroma', 'alas', 'kain']); (g.known[pid][q.id] = g.known[pid][q.id] || {})[a] = 1; } });
  if (p.side === 'pelaku') g.persons.filter((q) => q.side === 'pelaku').forEach((q) => { g.known[pid][q.id] = { aroma: 1, alas: 1, kain: 1 }; });
}

function spawnClue(g, o) {
  const R = g.R; const owner = personById(g, o.owner); const attr = o.attr || R.pick(['aroma', 'alas', 'kain']);
  const val = owner.attrs[attr]; const item = R.pick(ROOMS[o.room].items);
  const c = { id: g.clueSeq++, room: o.room, attr: attr, val: val, owner: owner.id, kind: o.kind || 'asli', text: clueText(attr, val, item), removed: false, secured: false, round: g.round };
  g.clues.push(c); return c;
}

// ---------- adegan ----------
function sceneText(g, id, text) { return { id: id, text: text }; }
function culpritPick(g) { const m = personById(g, mainId(g)); const all = g.persons.filter((p) => p.side === 'pelaku'); return g.R.chance(0.65) ? m : g.R.pick(all); }
function genuineAvailable(g, room) { return g.clues.filter((c) => !c.removed && c.kind === 'asli' && (room == null || c.room === room)); }
function innocentIds(g) { return g.persons.filter((p) => p.side === 'tamu' && !p.noCulprit).map((p) => p.id); }
function addPub(g, text) { g.pub.push({ round: g.round, text: text }); }
function addFact(g, text) { g.facts.push({ round: g.round, text: text }); }
function nearIds(g) { return g.persons.map((p) => p.id); }

const SCENES = [
  { id: 'buka', fixed: 1, run: (g) => ({ title: 'Lampu Padam', text: 'Tepat sebelum wasiat dibacakan, lampu padam. Ketika menyala lagi, Eyang Hartono tergeletak tak bernyawa di kursinya. Jembatan putus, sinyal hilang, dan polisi baru bisa datang saat subuh. Pelakunya masih berada di rumah ini.' }) },
  { id: 'subuh', fixed: 6, run: (g) => ({ title: 'Subuh Mendekat', text: 'Langit mulai pucat. Sebentar lagi polisi tiba. Ini kesempatan terakhir mencari petunjuk sebelum kalian harus menunjuk pelakunya.' }) },
  { id: 'pecah', min: 2, w: 2, run: (g) => { const o = culpritPick(g); spawnClue(g, { room: 2, owner: o.id, kind: 'asli' }); return { title: 'Kaca Pecah', text: 'Suara kaca pecah dari dapur. Seseorang bergegas pergi sebelum ada yang sempat melihat.' }; } },
  { id: 'padam', min: 2, max: 5, once: 1, w: 1.5, run: (g) => { g.rf.dark = true; return { title: 'Listrik Padam', text: 'Listrik padam lagi. Malam ini gelap gulita, tak seorang pun bisa melihat wajah orang lain, dan pencarian jadi sulit.' }; } },
  { id: 'loteng', min: 2, once: 1, w: 1, run: (g) => { g.rf.locked = (g.rf.locked || []).concat([5]); return { title: 'Loteng Terkunci', text: 'Pintu loteng macet dan terkunci dari dalam. Tak ada yang bisa naik ke sana ronde ini.' }; } },
  { id: 'petir', min: 2, w: 1.5, run: (g) => { const c = genuineAvailable(g, 4).filter((x) => !x.secured)[0]; let t = 'Petir menyambar pohon di kebun. Hujan deras menghapus jejak di tanah.'; if (c) { c.removed = true; t += ' Satu jejak lenyap tersapu air.'; } else t += ' Untung tak ada lagi jejak yang tersisa di sana.'; return { title: 'Petir di Kebun', text: t }; } },
  { id: 'rahasia', min: 2, once: 1, w: 1.5, run: (g) => { const x = personById(g, g.R.pick(innocentIds(g))); addPub(g, 'Rahasia ' + x.name + ' terbongkar: ' + x.secretText); return { title: 'Rahasia Terbongkar', text: 'Selembar surat tua terjatuh dari laci. Isinya membuka rahasia ' + x.name + ': ' + x.secretText + ' Belum tentu ada hubungannya dengan pembunuhan, tapi orang mulai saling curiga.' }; } },
  { id: 'radio', min: 2, max: 4, once: 1, w: 1, run: (g) => { addFact(g, 'Eyang tewas ' + g.case.weapon + '.'); return { title: 'Radio Berderak', text: 'Radio tua di aula berderak dan menangkap potongan siaran polisi. Dugaan sementara: Eyang tewas ' + g.case.weapon + '.' }; } },
  { id: 'mbok', min: 2, once: 1, w: 1, run: (g) => { const o = g.R.pick(innocentIds(g)); spawnClue(g, { room: 2, owner: o, kind: 'umpan' }); return { title: 'Temuan Mbok Darmi', text: 'Mbok Darmi menemukan sesuatu yang aneh di sudut dapur, tapi ia tidak yakin itu penting.' }; } },
  { id: 'anjani', min: 4, once: 1, w: 1.5, run: (g) => { const m = personById(g, mainId(g)); const true_ = g.R.chance(0.75); const o = true_ ? m : personById(g, g.R.pick(innocentIds(g))); const t = 'Anjani bersikeras melihat sosok ' + attrPhrase('kain', o.attrs.kain) + ' berkelebat di lorong' + (true_ ? '.' : ', tapi ia mengantuk, jadi tidak bisa dipastikan.'); addFact(g, 'Kata Anjani: ada sosok berpakaian ' + o.attrs.kain + ' di lorong.'); return { title: 'Saksi Kecil', text: t }; } },
  { id: 'wasiat', min: 2, once: 1, w: 1.5, run: (g) => { const m = mainId(g); const others = g.R.shuffle(g.persons.filter((p) => p.id !== m && !p.noCulprit && p.side === 'tamu')).slice(0, 2).map((p) => p.id); const ids = g.R.shuffle([m].concat(others)); addFact(g, 'Wasiat tambahan menyebut tiga nama dalam pusaran: ' + ids.map((i) => pn(g, i)).join(', ') + '. Salah satunya punya alasan kuat untuk membunuh.'); return { title: 'Wasiat Tambahan', text: 'Wasiat tambahan ditemukan terselip di buku. Tiga nama punya kepentingan besar di dalamnya: ' + ids.map((i) => pn(g, i)).join(', ') + '. Salah satunya punya alasan sangat kuat untuk menghabisi Eyang malam ini.' }; } },
  { id: 'tawaran', min: 3, max: 4, once: 1, w: 0, cond: (g) => g.recruit, run: (g) => { const el = g.persons.filter((p) => p.pid && p.side === 'tamu' && !p.late && !g.offers[p.pid]); if (!el.length) return { title: 'Malam Sunyi', text: 'Malam berjalan tanpa kejadian khusus. Hanya suara hujan dan langkah-langkah tertahan.' }; const t = g.R.pick(el); g.offers[t.pid] = { from: mainId(g), round: g.round }; g.recruit = false; return { title: 'Desas-desus', text: 'Seseorang berbisik di lorong, menawarkan sesuatu kepada orang yang salah. Siapa yang berani menerima tawaran itu?' }; } },
  { id: 'wira', min: 5, once: 1, w: 1.5, cond: (g) => !g.haveWira, run: (g) => { const x = g.R.pick(g.persons.filter((p) => p.side === 'tamu' && !p.noCulprit && p.id !== 10)); addFact(g, 'Inspektur Wira menelepon lewat radio polisi: ' + x.name + ' bukan pelakunya.'); return { title: 'Radio Polisi', text: 'Radio polisi menyala sesaat. Inspektur Wira berhasil menyampaikan satu kabar: ' + x.name + ' sudah dipastikan bukan pelaku.' }; } },
  { id: 'kabut', min: 2, once: 1, w: 1, run: (g) => { g.rf.fog = (g.rf.fog || []).concat([4]); return { title: 'Kabut Tebal', text: 'Kabut tebal turun di kebun. Siapa pun yang ke sana tak bisa melihat siapa yang ada di dekatnya.' }; } },
  { id: 'hangus', min: 2, once: 1, w: 1, run: (g) => { const o = culpritPick(g); spawnClue(g, { room: 1, owner: o.id, kind: 'asli' }); return { title: 'Bau Kertas Terbakar', text: 'Bau kertas terbakar dari perpustakaan. Seseorang membakar sesuatu, tapi tergesa-gesa.' }; } },
  { id: 'karto', min: 2, once: 1, w: 1, run: (g) => { spawnClue(g, { room: 4, owner: 9, kind: 'umpan' }); g.rf.kartoAway = true; return { title: 'Pak Karto Hilang', text: 'Pak Karto tiba-tiba tak terlihat di kebun. Hanya ada bekas langkahnya yang tergesa.' }; } },
  { id: 'jam', min: 2, once: 1, w: 1, run: (g) => { addFact(g, 'Jam kakek berhenti pukul ' + g.case.time + ', kemungkinan saat Eyang menghembuskan napas terakhir.'); return { title: 'Jam Berhenti', text: 'Jam kakek di aula berdentang tiga belas kali lalu berhenti di pukul ' + g.case.time + '.' }; } },
  { id: 'banjir', min: 3, once: 1, w: 1, run: (g) => { g.rf.locked = (g.rf.locked || []).concat([4]); return { title: 'Kebun Kebanjiran', text: 'Hujan deras membuat kebun kebanjiran. Tak ada yang bisa melewatinya ronde ini.' }; } },
  { id: 'jatuh', min: 2, w: 1.5, run: (g) => { const o = culpritPick(g); spawnClue(g, { room: 5, owner: o.id, kind: 'asli' }); return { title: 'Benda Jatuh', text: 'Terdengar benda berat jatuh di loteng. Seseorang buru-buru menjauh dari sana.' }; } },
  { id: 'lilin', min: 2, once: 1, w: 1, run: (g) => { g.rf.extraObs = 0; return { title: 'Lilin di Aula', text: 'Lilin-lilin dinyalakan di aula. Siapa pun yang berada di sana ronde ini bisa mengamati lebih jelas.' }; } },
  { id: 'debat', min: 2, w: 1, run: (g) => { const a = personById(g, g.R.pick(innocentIds(g))); let b = personById(g, g.R.pick(innocentIds(g))); if (b.id === a.id) b = personById(g, (a.id + 1) % 8); addPub(g, a.name + ' dan ' + b.name + ' terdengar bertengkar di tangga.'); return { title: 'Pertengkaran', text: a.name + ' dan ' + b.name + ' bertengkar hebat di tangga. Entah soal apa, tapi nadanya penuh kecurigaan.' }; } },
  { id: 'pesan', min: 2, once: 1, w: 1.2, run: (g) => { humans(g).forEach((p) => { const m = mainId(g); const t = g.R.chance(0.5) ? m : g.R.pick(innocentIds(g)); if (t === p.id) return; (g.reports[p.pid] = g.reports[p.pid] || []).push({ round: g.round, kind: 'info', text: 'Selembar pesan terselip di bawah pintumu: "Hati-hati dengan ' + pn(g, t) + '." Tak ada nama pengirim.' }); }); return { title: 'Pesan di Bawah Pintu', text: 'Selembar pesan tanpa nama terselip di bawah pintu masing-masing tamu. Isinya berbeda-beda dan bisa jadi hanya untuk mengadu domba.' }; } },
  { id: 'sinyal', min: 3, once: 1, w: 1, run: (g) => { const x = g.R.pick(g.persons.filter((p) => p.id !== 10)); const room = g.pos[g.round - 1] ? g.pos[g.round - 1][x.id] : 0; addFact(g, 'Ronde lalu, sinyal ponsel mendeteksi ' + x.name + ' berada di ' + roomName(room) + '.'); return { title: 'Sinyal Sesaat', text: 'Sinyal muncul sebentar. Satu pesan lama masuk dan menunjukkan bahwa ' + x.name + ' ronde lalu berada di ' + roomName(room) + '.' }; } },
  { id: 'hening', min: 2, w: 1, run: (g) => ({ title: 'Malam Sunyi', text: 'Malam berjalan tanpa kejadian khusus. Hanya suara hujan dan langkah-langkah tertahan.' }) }
];

function pickScene(g) {
  const R = g.R, r = g.round;
  let s = SCENES.filter((x) => x.fixed === r)[0];
  if (!s && r === 3 && g.recruit) s = SCENES.filter((x) => x.id === 'tawaran')[0];
  if (!s) {
    const el = SCENES.filter((x) => !x.fixed && x.w > 0 && r >= (x.min || 1) && r <= (x.max || 6) && !(x.once && g.usedScenes[x.id]) && (!x.cond || x.cond(g)));
    let tot = 0; el.forEach((x) => { tot += x.w; }); let k = R.rng() * tot; s = el[0]; for (let i = 0; i < el.length; i++) { k -= el[i].w; if (k <= 0) { s = el[i]; break; } }
  }
  g.usedScenes[s.id] = 1; const out = s.run(g); out.id = s.id; return out;
}

// ---------- alur ronde ----------
function startRound(g) {
  g.round++; g.rf = { locked: [], fog: [], dark: false }; g.actions = {}; g.submitted = {};
  g.scene = pickScene(g);
  g.persons.forEach((p) => { p.hidden = false; });
  return g;
}

function abilityOf(p) { return p.ab ? Object.assign({ key: p.ab }, ABILITIES[p.ab]) : null; }

function validateAction(g, pid, a) {
  const p = personOfPid(g, pid); if (!p || !a) return 'invalid';
  const room = a.room | 0; if (room < 0 || room > 5) return 'Ruangan tidak valid.';
  if (a.do === 'khas') { const ab = abilityOf(p); if (!ab) return 'Kamu tidak punya kemampuan khas.'; if (g.cd[pid] > 0) return 'Kemampuan khas masih pulih (' + g.cd[pid] + ' ronde).'; if (ab.target === 'person' && (a.target == null || !personById(g, a.target | 0))) return 'Pilih satu tokoh sebagai sasaran.'; }
  if (a.do === 'tanya' && (a.target == null || !personById(g, a.target | 0))) return 'Pilih siapa yang ditanya.';
  if (a.do === 'sabotase') { if (p.side !== 'pelaku') return 'Aksi itu bukan untukmu.'; if (a.sub === 'tanam' && (a.target == null || !personById(g, a.target | 0))) return 'Pilih siapa yang dijebak.'; }
  return null;
}
function submit(g, pid, a) {
  if (g.stage !== 'play') return 'Bukan waktu memilih aksi.';
  const e = validateAction(g, pid, a); if (e) return e;
  g.actions[pid] = { room: a.room | 0, do: a.do || 'diam', target: a.target == null ? null : a.target | 0, sub: a.sub || null }; g.submitted[pid] = true; return null;
}
function allSubmitted(g) { return humans(g).filter((p) => !p.gone).every((p) => g.submitted[p.pid]); }

function learnAttr(g, pid, target, n) {
  const k = (g.known[pid][target.id] = g.known[pid][target.id] || {}); const out = [];
  const un = ['aroma', 'alas', 'kain'].filter((a) => !k[a]); const sel = g.R.shuffle(un).slice(0, n || 1);
  sel.forEach((a) => { k[a] = 1; out.push(a); }); return out;
}
function rep(g, pid, kind, text) { if (!g.reports[pid]) g.reports[pid] = []; g.reports[pid].push({ round: g.round, kind: kind, text: text }); }

function npcMove(g, npc) {
  const R = g.R; let room;
  if (npc.id === 8 && R.chance(0.5)) room = 2; else if (npc.id === 9 && R.chance(0.5)) room = 4; else room = R.int(6);
  if (npc.id === 9 && g.rf.kartoAway) room = R.pick([0, 1, 2, 3, 5]);
  if (npc.side === 'pelaku' && R.chance(0.55)) { const c = genuineAvailable(g).filter((x) => !x.secured); if (c.length) room = R.pick(c).room; }
  if (g.rf.locked.indexOf(room) >= 0) room = npc.room;
  return room;
}

function makeStatement(g, npc) {
  const R = g.R; const prev = g.pos[g.round - 1] || {}; const truth = prev[npc.id];
  let claim, sighting = null, lie = false;
  if (npc.side === 'pelaku') {
    lie = true; claim = R.pick([0, 1, 2, 3, 4, 5].filter((x) => x !== truth));
    const x = personById(g, R.pick(g.persons.filter((p) => p.id !== npc.id && p.id !== 10).map((p) => p.id))); const rr = R.pick([0, 1, 2, 3, 4, 5].filter((q) => q !== prev[x.id]));
    sighting = { who: x.id, room: rr, true: false };
  } else {
    claim = truth;
    const together = g.persons.filter((p) => p.id !== npc.id && prev[p.id] === truth);
    if (together.length) { const x = R.pick(together); sighting = { who: x.id, room: truth, true: true }; }
  }
  return { by: npc.id, round: g.round - 1, claim: claim, lie: lie, sighting: sighting };
}
function stmtText(g, s) {
  let t = '"Ronde lalu saya ada di ' + roomName(s.claim) + '.';
  if (s.sighting) t += ' Saya melihat ' + pn(g, s.sighting.who) + ' di ' + roomName(s.sighting.room) + '.'; else t += ' Saya tidak melihat siapa pun yang menonjol.';
  return t + '"';
}

function resolveRound(g) {
  const R = g.R, r = g.round, rf = g.rf;
  const hs = humans(g).filter((p) => !p.gone);
  const prev = g.pos[r - 1] || {};
  g.pos[r] = {};
  // 1. posisi
  g.persons.forEach((p) => {
    if (p.pid) {
      const a = g.actions[p.pid] || { room: prev[p.id], do: 'diam' }; let room = a.room;
      if (rf.locked.indexOf(room) >= 0) { rep(g, p.pid, 'info', roomName(room) + ' tidak bisa dimasuki ronde ini, kamu tetap di ' + roomName(prev[p.id]) + '.'); room = prev[p.id]; }
      p.room = room;
    } else p.room = npcMove(g, p);
    g.pos[r][p.id] = p.room;
  });
  // kemampuan penyamaran
  hs.forEach((p) => { const a = g.actions[p.pid]; if (a && a.do === 'khas' && (p.ab === 'lorong' || p.ab === 'sembunyi') && g.cd[p.pid] <= 0) p.hidden = true; });
  // 2. sabotase
  const secure = {};
  hs.forEach((p) => { const a = g.actions[p.pid]; if (a && a.do === 'khas' && p.ab === 'amankan' && g.cd[p.pid] <= 0) secure[p.room] = p.pid; });
  Object.keys(secure).forEach((rm) => { g.clues.forEach((c) => { if (c.room === +rm) c.secured = true; }); });
  const doSabotage = (p, sub, target) => {
    if (sub === 'tanam') {
      if (g.plants >= 3) return 'Jejak palsu sudah terlalu banyak, ada yang bisa curiga.';
      const t = personById(g, target); spawnClue(g, { room: p.room, owner: t.id, kind: 'palsu', attr: R.pick(['aroma', 'alas', 'kain']) }); g.plants++; return 'Kamu menanam jejak palsu di ' + roomName(p.room) + ' yang mengarah ke ' + t.name + '.';
    }
    const c = g.clues.filter((x) => x.room === p.room && !x.removed && x.kind === 'asli' && !x.secured)[0];
    if (!c) return 'Tak ada jejak pihakmu yang bisa dihapus di ' + roomName(p.room) + '.';
    c.removed = true; return 'Kamu menghapus satu jejak di ' + roomName(p.room) + '.';
  };
  hs.forEach((p) => { const a = g.actions[p.pid]; if (a && a.do === 'sabotase' && p.side === 'pelaku') { rep(g, p.pid, 'rahasia', doSabotage(p, a.sub, a.target)); } });
  g.persons.filter((p) => !p.pid && p.side === 'pelaku').forEach((p) => { if (R.chance(0.45)) doSabotage(p, 'hapus'); else if (R.chance(0.2) && g.plants < 3) doSabotage(p, 'tanam', R.pick(innocentIds(g))); });
  // jaga: yang diamankan Jaka melihat peringatan
  Object.keys(secure).forEach((rm) => { const pid = secure[rm]; const rmI = +rm; const visitors = g.persons.filter((q) => prev[q.id] === rmI && q.id !== personOfPid(g, pid).id && !q.hidden).map((q) => q.name); rep(g, pid, 'khas', 'Bukti di ' + roomName(rmI) + ' kini diamankan dan tak bisa dirusak. Ronde lalu ruangan ini dikunjungi: ' + (visitors.length ? visitors.join(', ') : 'tak ada siapa-siapa') + '.'); });
  // 3. pengamatan
  hs.forEach((p) => {
    const room = p.room; const dark = rf.dark; const fog = rf.fog.indexOf(room) >= 0;
    const others = g.persons.filter((q) => q.id !== p.id && q.room === room && !q.hidden);
    if (dark || fog) { rep(g, p.pid, 'lihat', (dark ? 'Gelap gulita' : 'Kabut tebal') + ' di ' + roomName(room) + '. Kamu merasakan ' + others.length + ' orang di dekatmu tapi tak bisa mengenali siapa pun.'); return; }
    const a = g.actions[p.pid]; const n = (a && a.do === 'khas' && p.ab === 'lirik' && g.cd[p.pid] <= 0) ? 2 : (rf.extraObs === 0 && room === 0 ? 2 : 1);
    others.forEach((q) => { g.sights[p.pid].push({ round: r, room: room, who: q.id }); });
    if (!others.length) rep(g, p.pid, 'lihat', 'Di ' + roomName(room) + ' kamu sendirian.');
    else others.forEach((q) => { const ls = learnAttr(g, p.pid, q, n); rep(g, p.pid, 'lihat', 'Di ' + roomName(room) + ' ada ' + q.name + (ls.length ? ': ' + ls.map((aa) => ATTR_LABEL[aa].toLowerCase() + ' ' + q.attrs[aa]).join(', ') + '.' : '.')); });
    g.sights[p.pid].push({ round: r, room: room, who: p.id });
  });
  // 4. pencarian
  hs.forEach((p) => {
    const a = g.actions[p.pid]; if (!a || a.do !== 'cari') return;
    let ch = 0.7; if (g.actions[p.pid] && p.ab === 'lorong' && p.hidden) ch += 0.15; if (rf.dark) ch -= 0.2; if (p.hidden && p.ab === 'sembunyi') ch += 0.1;
    const cand = g.clues.filter((c) => c.room === p.room && !c.removed && !g.found[p.pid][c.id]);
    let nf = 0;
    R.shuffle(cand).forEach((c) => { if (nf < 2 && R.chance(ch)) { g.found[p.pid][c.id] = 1; nf++; rep(g, p.pid, 'cari', 'Petunjuk di ' + roomName(c.room) + ': ' + c.text); } });
    if (!nf) rep(g, p.pid, 'cari', 'Kamu menggeledah ' + roomName(p.room) + ' tapi tidak menemukan apa pun kali ini.');
  });
  // 5. tanya NPC
  hs.forEach((p) => {
    const a = g.actions[p.pid]; if (!a || a.do !== 'tanya') return; const t = personById(g, a.target);
    if (t.pid) { rep(g, p.pid, 'info', 'Kamu tak bisa menginterogasi pemain lewat tombol ini; pakai obrolan.'); return; }
    if (t.room !== p.room || t.hidden) { rep(g, p.pid, 'tanya', t.name + ' tidak ada di ruanganmu.'); return; }
    if (r < 2) { rep(g, p.pid, 'tanya', t.name + ' gemetar dan tidak mau bicara banyak malam ini.'); return; }
    const s = makeStatement(g, t); g.statements.push(s); const txt = stmtText(g, s);
    g.claims[p.pid].push({ round: s.round, by: t.id, claim: s.claim, sighting: s.sighting });
    rep(g, p.pid, 'tanya', t.name + ' berkata: ' + txt);
  });
  // 6. kemampuan khas
  hs.forEach((p) => {
    const a = g.actions[p.pid]; if (!a || a.do !== 'khas' || g.cd[p.pid] > 0) return; const ab = abilityOf(p); if (!ab) return;
    const t = a.target != null ? personById(g, a.target) : null; let used = true;
    const R_ = (txt) => rep(g, p.pid, 'khas', ab.name + ': ' + txt);
    if (p.ab === 'lorong' || p.ab === 'sembunyi') R_('Tak seorang pun melihat kedatanganmu di ' + roomName(p.room) + '.');
    else if (p.ab === 'lirik') R_('Pengamatanmu ronde ini lebih tajam.');
    else if (p.ab === 'amankan') { /* sudah ditangani */ }
    else if (p.ab === 'jasad') {
      if (p.room !== 3) { R_('Jasad Eyang berada di Kamar Eyang, kamu tidak berada di sana.'); used = false; }
      else {
        const step = (p.jasadStep || 0); p.jasadStep = step + 1;
        if (step === 0) R_('Eyang tewas sekitar pukul ' + g.case.time + '. Kekakuan tubuhnya cocok dengan waktu itu.');
        else if (step === 1) R_('Eyang tewas ' + g.case.weapon + '.');
        else { const c = g.clues.filter((x) => x.kind === 'asli' && !x.removed && !g.found[p.pid][x.id])[0]; if (c) { g.found[p.pid][c.id] = 1; R_('Di balik pakaian korban ada sesuatu: ' + c.text); } else R_('Tak ada lagi yang bisa kamu temukan dari jasad.'); }
      }
    } else if (p.ab === 'arsip') R_(t.name + ' — ' + t.secretText);
    else if (p.ab === 'tekan') {
      if (t.pid) { R_('Desak pemain lewat obrolan, bukan dengan kemampuan ini.'); used = false; }
      else if (t.room !== p.room || t.hidden) { R_(t.name + ' tidak ada di ruanganmu.'); used = false; }
      else if (r < 2) { R_(t.name + ' belum cukup bicara malam ini.'); used = false; }
      else { const s = makeStatement(g, t); g.statements.push(s); g.claims[p.pid].push({ round: s.round, by: t.id, claim: s.claim, sighting: s.sighting }); R_(t.name + ' berkata: ' + stmtText(g, s) + ' Kamu yakin pengakuan itu ' + (s.lie ? 'BOHONG.' : 'JUJUR.')); }
    } else if (p.ab === 'baca') {
      if (t.room !== p.room || t.hidden) { R_(t.name + ' tidak ada di ruanganmu.'); used = false; }
      else { const culprit = t.side === 'pelaku'; const gugup = culprit ? R.chance(0.7) : R.chance(0.25); R_(t.name + ' tampak ' + (gugup ? 'GUGUP, menghindari tatapan.' : 'tenang dan wajar.')); }
    } else if (p.ab === 'teori') {
      const mine = g.clues.filter((c) => g.found[p.pid][c.id]);
      if (!mine.length) { R_('Kamu belum punya petunjuk untuk disusun menjadi teori.'); used = false; }
      else {
        const sc = g.persons.filter((q) => q.id !== p.id && q.id !== 10).map((q) => ({ q: q, s: mine.filter((c) => q.attrs[c.attr] === c.val).length + R.rng() * 0.1 })).sort((x, y) => y.s - x.s).slice(0, 3);
        R_('Dari ' + mine.length + ' petunjukmu, tiga nama paling cocok: ' + sc.map((x) => x.q.name + ' (' + Math.floor(x.s) + ' cocok)').join(', ') + '.');
      }
    } else if (p.ab === 'kabar') {
      const known = g.facts.map((f) => f.text).join('|');
      const cand = g.persons.filter((q) => q.side === 'tamu' && q.id !== p.id && q.id !== 10 && known.indexOf(q.name + ' bukan') < 0);
      if (!cand.length) { R_('Tak ada kabar baru yang bisa kamu dapat.'); used = false; } else { const x = R.pick(cand); R_('Kabar dari luar memastikan: ' + x.name + ' BUKAN pelaku.'); }
    } else if (p.ab === 'cek') {
      const pr = g.pos[r - 1] ? g.pos[r - 1][t.id] : 0; R_(t.name + ' ronde lalu berada di ' + roomName(pr) + '.'); g.sights[p.pid].push({ round: r - 1, room: pr, who: t.id });
    }
    if (used) g.cd[p.pid] = ab.cd + 1; // dikurangi sekali di akhir ronde ini
  });
  // 7. tawaran direkrut dicatat jika belum dijawab
  // 8. pemulihan kemampuan
  Object.keys(g.cd).forEach((k) => { if (g.cd[k] > 0) g.cd[k]--; });
  if (g.round >= g.rounds) { g.stage = 'vote'; g.votes = {}; }
  return g;
}

function answerOffer(g, pid, accept) {
  const o = g.offers[pid]; if (!o) return 'Tidak ada tawaran untukmu.'; const p = personOfPid(g, pid); delete g.offers[pid];
  if (accept) { p.role = 'kaki'; p.side = 'pelaku'; g.persons.filter((q) => q.side === 'pelaku').forEach((q) => { g.known[pid][q.id] = { aroma: 1, alas: 1, kain: 1 }; }); const m = personById(g, o.from); if (m.pid) rep(g, m.pid, 'rahasia', p.humanName + ' menerima tawaranmu dan kini berada di pihakmu sebagai kaki tangan.'); rep(g, pid, 'rahasia', 'Kamu menerima tawaran gelap. Kini kamu kaki tangan ' + m.name + '. Kamu menang jika dia lolos.'); }
  else { const m = personById(g, o.from); if (m.pid) rep(g, m.pid, 'rahasia', 'Ada yang menolak tawaranmu, dan kini ia tahu ada yang mencurigakan.'); rep(g, pid, 'info', 'Kamu menolak tawaran gelap itu.'); }
  return null;
}

// ---------- pemain di tengah permainan ----------
function addLatePlayer(g, pid, name) {
  if (g.stage !== 'play' || g.round >= g.rounds) return { ok: false, msg: 'Permainan sudah memasuki penutup.' };
  const wantWira = !g.haveWira; const pick = wantWira ? 12 : (g.lateCount === 1 ? 13 : g.lateCount === 2 ? 14 : g.lateCount === 3 ? 15 : null);
  if (pick == null) return { ok: false, msg: 'Tidak ada lagi tempat untuk pendatang baru.' };
  const base = PERSONS.filter((b) => b.id === pick)[0]; const p = makePerson(base, g.R.rng, g.R); p.pid = pid; p.humanName = name; p.joinedRound = g.round; p.room = 0;
  g.persons.push(p); g.lateCount++; if (wantWira) g.haveWira = true;
  g.pos[g.round - 1] = g.pos[g.round - 1] || {}; g.pos[g.round - 1][p.id] = 0; g.pos[g.round] = g.pos[g.round] || {}; g.pos[g.round][p.id] = 0;
  initPlayerState(g, p);
  if (pick === 15) { g.clues.filter((c) => c.kind === 'asli' && !c.removed).slice(0, 2).forEach((c) => { g.found[pid][c.id] = 1; }); rep(g, pid, 'info', 'Dari persembunyianmu di loteng kamu sempat melihat dua jejak penting. Kamu menang jika tidak dituduh siapa pun.'); }
  addPub(g, p.name + ' (' + p.title + ') tiba di Kenanga Manor di tengah badai.');
  rep(g, pid, 'info', 'Kamu tiba di Kenanga Manor pada ronde ' + g.round + '. ' + (pick === 12 ? 'Sebagai polisi kamu pasti tidak bersalah.' : pick === 15 ? '' : 'Kamu tidak punya sangkut paut dengan pembunuhan.'));
  return { ok: true, personId: p.id };
}

// ---------- tuduhan ----------
function vote(g, pid, list) { if (g.stage !== 'vote') return 'Belum waktunya menuduh.'; const ids = (list || []).map((x) => x | 0).filter((x, i, a) => a.indexOf(x) === i && personById(g, x) && x !== 10).slice(0, 4); g.votes[pid] = ids; return null; }
function allVoted(g) { return humans(g).filter((p) => !p.gone).every((p) => g.votes[p.pid]); }
function finish(g) {
  const hs = humans(g).filter((p) => !p.gone); const tally = {}; hs.forEach((p) => { (g.votes[p.pid] || []).forEach((i) => { tally[i] = (tally[i] || 0) + 1; }); });
  const accused = Object.keys(tally).map(Number).filter((i) => tally[i] * 2 > hs.length);
  const culp = culpritIds(g); const caught = culp.filter((i) => accused.indexOf(i) >= 0); const wrong = accused.filter((i) => culp.indexOf(i) < 0);
  const m = mainId(g); const mainCaught = accused.indexOf(m) >= 0;
  let outcome;
  if (caught.length === culp.length && !wrong.length) outcome = 'sempurna'; else if (caught.length === culp.length) outcome = 'pahit'; else if (mainCaught) outcome = 'sebagian'; else if (caught.length) outcome = 'dalang_lolos'; else outcome = 'gagal';
  const mp = personById(g, m);
  let ep = 'Pelakunya adalah ' + mp.name + '. ' + (mp.motiveText || 'Ia punya alasan yang disembunyikan.') + ' Eyang tewas ' + g.case.weapon + ' sekitar pukul ' + g.case.time + '.';
  const acc = g.persons.filter((p) => p.role === 'kaki'); if (acc.length) ep += ' Ia dibantu oleh ' + acc.map((p) => p.name).join(' dan ') + '.';
  const results = hs.map((p) => { const tamuSide = p.side === 'tamu'; let win;
    if (p.late === 'selundup') win = accused.indexOf(p.id) < 0; else if (tamuSide) win = mainCaught; else win = !mainCaught;
    return { pid: p.pid, personId: p.id, name: p.name, human: p.humanName, role: p.role, win: win }; });
  g.over = { outcome: outcome, accused: accused, tally: tally, culprits: culp, main: m, caught: caught, wrong: wrong, epilogue: ep, results: results };
  g.stage = 'over'; return g.over;
}

// ---------- tampilan per pemain ----------
function viewFor(g, pid) {
  const me = personOfPid(g, pid); if (!me) return null;
  const known = g.known[pid] || {}; const found = g.found[pid] || {};
  const clues = g.clues.filter((c) => found[c.id]).map((c) => ({ id: c.id, room: c.room, attr: c.attr, val: c.val, text: c.text, round: c.round }));
  const persons = g.persons.map((q) => {
    const k = known[q.id] || {}; const match = {}; clues.forEach((c) => { match[c.id] = k[c.attr] ? (q.attrs[c.attr] === c.val ? 'cocok' : 'beda') : '?'; });
    const out = { id: q.id, name: q.name, title: q.title, color: q.color, human: !!q.pid, humanName: q.humanName || null, pid: q.pid || null, bot: !!q.bot, known: {}, match: match, late: q.late, alive: true };
    Object.keys(k).forEach((a) => { out.known[a] = q.attrs[a]; });
    if (me.side === 'pelaku' && q.side === 'pelaku') out.ally = true;
    return out;
  });
  const ab = abilityOf(me);
  const v = { stage: g.stage, round: g.round, rounds: g.rounds, clock: clockOf(g.round), scene: g.scene, rf: g.rf, me: { pid: pid, personId: me.id, name: me.name, title: me.title, role: me.role, side: me.side, late: me.late, attrs: me.attrs, secret: me.secretText, ab: ab ? { key: ab.key, name: ab.name, desc: ab.desc, target: ab.target, cd: Math.max(0, g.cd[pid] || 0) } : null, offer: g.offers[pid] ? { from: g.offers[pid].from } : null, room: me.room },
    persons: persons, clues: clues, sights: g.sights[pid] || [], claims: g.claims[pid] || [], reports: (g.reports[pid] || []).slice(-80), pub: g.pub.slice(-30), facts: g.facts.slice(), submitted: {}, myAction: g.actions[pid] || null, votes: g.votes[pid] || null, plants: g.plants, rooms: ROOMS.map((r) => ({ id: r.id, name: r.name })) };
  humans(g).forEach((p) => { v.submitted[p.pid] = g.stage === 'vote' ? !!g.votes[p.pid] : !!g.submitted[p.pid]; });
  if (g.stage === 'over') v.over = g.over; if (g.stage === 'over' || g.stage === 'vote') { v.voted = Object.keys(g.votes).length; }
  return v;
}

// ---------- bot latihan ----------
function botAct(g, pid) {
  const R = g.R, p = personOfPid(g, pid); const room = R.int(6);
  if (p.side === 'pelaku' && R.chance(0.3)) { return { room: R.int(6), do: 'sabotase', sub: R.chance(0.7) ? 'hapus' : 'tanam', target: R.pick(innocentIds(g)) }; }
  if (R.chance(0.15)) return { room: room, do: 'diam' };
  return { room: room, do: 'cari' };
}
function botVote(g, pid) {
  const R = g.R, found = g.found[pid] || {}; const sc = g.persons.filter((q) => q.id !== 10 && q.pid !== pid).map((q) => ({ id: q.id, s: g.clues.filter((c) => found[c.id] && q.attrs[c.attr] === c.val).length + R.rng() * 1.2 })).sort((a, b) => b.s - a.s);
  const p = personOfPid(g, pid); if (p.side === 'pelaku') return [R.pick(innocentIds(g).filter((i) => i !== p.id))];
  return [sc[0].id];
}

return { ROOMS, PERSONS, ABILITIES, ATTRS, ATTR_LABEL, ROUNDS, clockOf, newGame, startRound, submit, allSubmitted, resolveRound, answerOffer, addLatePlayer, vote, allVoted, finish, viewFor, botAct, botVote, personById, personOfPid, humans, abilityOf, culpritIds, mainId };
});
