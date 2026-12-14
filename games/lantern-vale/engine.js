// Lantern Vale: mesin aturan (murni, tanpa DOM). Dipakai di browser dan di Node (tes).
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(require('./story.js')); else root.HR = factory(root.HRS); })(this, function (S) {
'use strict';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CHAR = (id) => S.CH.filter((c) => c.id === id)[0];

function newGame(opts) {
  const rng = opts.rng || Math.random;
  const g = { rng: rng, round: -1, scene: null, s: Object.assign({}, S.START), flags: {}, players: [], log: [], stage: 'play', last: null, ending: null, picks: {}, sceneId: null, dikaSeen: false, seq: 0 };
  opts.humans.forEach((h) => { addPlayer(g, h.pid, h.name, h.charId, h.bot); });
  return g;
}
function addPlayer(g, pid, name, charId, bot) {
  const c = CHAR(charId); const p = { pid: pid, name: name, charId: charId, bot: !!bot, hp: 3, items: c.items.slice(), down: false, gone: false, late: false };
  g.players.push(p); return p;
}
const personOf = (g, pid) => g.players.filter((p) => p.pid === pid)[0];
const live = (g) => g.players.filter((p) => !p.gone);
function hasTrait(p, trait) { return !!trait && CHAR(p.charId).traits.indexOf(trait) >= 0; }
function reqOk(g, p, req) {
  if (!req) return true;
  if (req.trait && !hasTrait(p, req.trait)) return false;
  if (req.item && p.items.indexOf(req.item) < 0) return false;
  if (req.flag && !g.flags[req.flag]) return false;
  if (req.noflag && g.flags[req.noflag]) return false;
  if (req.stat) { const v = g.s[req.stat[0]]; const op = req.stat[1], n = req.stat[2]; if (op === '>=' && !(v >= n)) return false; if (op === '<=' && !(v <= n)) return false; }
  return true;
}
function optionsFor(g, p) {
  const sc = g.scene; if (!sc) return [];
  let list = sc.def.opts.filter((o) => reqOk(g, p, o.req));
  if (p.down && !sc.def.vote) list = [{ id: '_rest', label: 'Bertahan dan menunggu pertolongan', desc: 'Kamu terlalu lemah untuk berbuat banyak.', tags: {}, res: 'Kamu bertahan dalam kondisi lemah.' }];
  return list;
}
function pickScene(g) {
  const slot = S.PLAN[g.round]; if (!slot) return null;
  const c = slot.filter((id) => !g.flags['done_' + id]);
  const id = (c.length ? c : slot)[Math.floor(g.rng() * (c.length ? c.length : slot.length))];
  return S.SCENES[id];
}
function startRound(g) {
  g.round++; if (g.round >= S.PLAN.length) { finish(g); return; }
  const def = pickScene(g); g.flags['done_' + def.id] = 1; g.picks = {};
  g.scene = { def: def, id: def.id };
  g.log.push({ r: g.round + 1, kind: 'scene', title: def.title });
  live(g).forEach((p) => { g.picks[p.pid] = null; });
}
function submit(g, pid, optId) {
  const p = personOf(g, pid); if (!p || p.gone) return 'Pemain tidak ditemukan.'; if (g.stage !== 'play' || !g.scene) return 'Belum waktunya.';
  if (!optionsFor(g, p).some((o) => o.id === optId)) return 'Pilihan tidak tersedia.';
  g.picks[pid] = optId; return null;
}
function allSubmitted(g) { return live(g).every((p) => g.picks[p.pid]); }
function unsubmitted(g) { return live(g).filter((p) => !g.picks[p.pid]); }
function applyFx(g, fx) { Object.keys(fx || {}).forEach((k) => { g.s[k] = clamp(g.s[k] + fx[k], 0, 10); }); }
function resolveRound(g) {
  const def = g.scene.def; const t = { by: {} }; const lines = []; const reveals = []; const rng = g.rng;
  const tally = {};
  live(g).forEach((p) => {
    const opts = optionsFor(g, p); const oid = g.picks[p.pid] || (opts[0] && opts[0].id); const op = opts.filter((x) => x.id === oid)[0] || opts[0]; if (!op) return;
    g.picks[p.pid] = op.id; (t.by[op.id] = t.by[op.id] || []).push(p.pid); tally[op.id] = (tally[op.id] || 0) + 1;
    const mult = hasTrait(p, op.bonus) ? 2 : 1;
    Object.keys(op.tags || {}).forEach((k) => { t[k] = (t[k] || 0) + op.tags[k] * mult; });
    if (op.use) { const i = p.items.indexOf(op.use); if (i >= 0) p.items.splice(i, 1); }
    if (op.flag) g.flags[op.flag] = 1; if (op.reveal) g.flags['sec_' + op.id] = 1; if (op.fx) applyFx(g, op.fx); if (op.reveal) { const sec = CHAR(p.charId).secret; reveals.push({ name: CHAR(p.charId).name, text: sec }); g.log.push({ r: g.round + 1, kind: 'sys', text: CHAR(p.charId).name + ' membuka rahasianya: ' + sec }); }
    let extra = ''; if (op.hurt && rng() < op.hurt * (hasTrait(p, op.bonus) ? 0.6 : 1)) { p.hp--; extra = ' Kamu terluka.'; if (p.hp <= 0) { p.hp = 0; p.down = true; extra = ' Kamu roboh kehabisan tenaga.'; } }
    let cat = op.reveal ? 'secret' : 'rest'; { let bv = 0; Object.keys(op.tags || {}).forEach((k) => { if (op.tags[k] > bv) { bv = op.tags[k]; cat = k; } }); if (op.reveal) cat = 'secret'; }
    if (op.res) lines.push({ pid: p.pid, name: p.name, text: op.res + extra, bonus: mult > 1, cat: cat });
  });
  if (def.vote) {
    let best = null, bn = -1; Object.keys(tally).forEach((k) => { if (tally[k] > bn) { bn = tally[k]; best = [k]; } else if (tally[k] === bn) best.push(k); });
    let win = best ? best[0] : null;
    if (best && best.length > 1) { const lead = live(g).filter((p) => hasTrait(p, 'pemimpin'))[0]; const lp = lead && g.picks[lead.pid]; win = lp && best.indexOf(lp) >= 0 ? lp : best[Math.floor(rng() * best.length)]; }
    t.win = win; t.tally = tally;
  }
  let out = def.outcomes[def.outcomes.length - 1]; for (let i = 0; i < def.outcomes.length; i++) { if (def.outcomes[i].if(t, g)) { out = def.outcomes[i]; break; } }
  applyFx(g, out.fx); if (out.flag) g.flags[out.flag] = 1;
  if (out.give && out.give.item) { const hs = live(g); const r = hs[Math.floor(rng() * hs.length)]; if (r) r.items.push(out.give.item); }
  if (out.hurtAll) live(g).forEach((p) => { if (!p.down && rng() < out.hurtAll) { p.hp--; if (p.hp <= 0) { p.hp = 0; p.down = true; } } });
  if ((t.heal || 0) >= 2) live(g).forEach((p) => { if (p.down) { p.down = false; p.hp = 1; } else if (p.hp < 3 && (t.heal || 0) >= 3) p.hp++; });
  const winOpt = t.win ? def.opts.filter((x) => x.id === t.win)[0] : null;
  g.last = { round: g.round + 1, title: def.title, text: out.text, fx: out.fx || {}, lines: lines, reveals: reveals, win: winOpt ? winOpt.label : null, tally: t.tally || null };
  g.log.push({ r: g.round + 1, kind: 'result', text: out.text });
  g.s.thr = clamp(g.s.thr + (g.s.mor <= 2 ? 1 : 0), 0, 10);
  // runtuh lebih awal: lompat ke serbuan
  const si = S.PLAN.findIndex((x) => x[0] === 'serbuan');
  if (g.round < si - 1 && (g.s.mor <= 0 || (g.s.def <= 0 && g.s.thr >= 7))) { g.round = si - 1; g.log.push({ r: g.round + 1, kind: 'sys', text: 'Desa runtuh ke dalam kekacauan. Malam terakhir datang lebih cepat.' }); }
  if (def.id === 'fajar') { const st = t.stay || 0, go = t.go || 0, en = t.end || 0; g.finalWin = (en > st && en >= go) ? 'akhiri' : (go > st ? 'pergi' : 'lanjut'); finish(g); return; }
  startRound(g);
}
function finish(g) {
  const s = g.s, f = g.flags, w = g.finalWin || 'lanjut'; const alive = live(g).filter((p) => !p.down).length; let id, title, text;
  if (w === 'akhiri' && f.tahu_sarang && (f.penawar_ada || f.serbuan_menang) && s.thr <= 7) { id = 'penawar'; title = 'Jantung Hutan Padam'; text = 'Kalian masuk ke bawah rumpun bambu membawa api dan penawar. Akar-akar hijau itu berpendar sekali, lalu padam. Kabut surut dalam beberapa hari, dan desa pelan-pelan hidup kembali.'; }
  else if (w === 'pergi' && (f.serbuan_mundur || s.food >= 3) && alive >= 1) { id = 'evakuasi'; title = 'Jalan Gunung'; text = 'Kalian berjalan sehari semalam melewati jalur gunung dan tiba di kota dengan tubuh kurus dan mata merah. Desa ditinggalkan, tapi sebagian besar warganya selamat dan membawa kisahnya.'; }
  else if (w === 'lanjut' && s.def >= 2 && s.mor >= 4 && s.thr <= 7) { id = 'bertahan'; title = 'Lereng yang Bertahan'; text = 'Pagar diperbaiki dan api tidak pernah dipadamkan. Kabut masih turun saat senja, tapi desa sudah belajar menghadapinya. Lereng Sunyi bertahan, entah sampai kapan.'; }
  else if (f.bukti_foto && (w === 'lanjut' || w === 'pergi') && alive >= 1 && s.def >= 1) { id = 'dijemput'; title = 'Foto yang Sampai'; text = 'Foto-foto yang diambil sebelum badai sampai ke kota lewat sinyal terakhir. Tim penyelamat tiba dengan tabung penawar dan lampu sorot. Desa tidak lagi sendirian.'; }
  else if (w === 'akhiri') { id = 'gugur'; title = 'Terlalu Dalam'; text = 'Kalian masuk ke hutan tanpa persiapan yang cukup. Sebagian besar tidak kembali, dan kabut hanya semakin pekat.'; }
  else { id = 'jatuh'; title = 'Desa yang Hilang'; text = 'Pagi datang, tapi tidak membawa kemenangan. Lereng Sunyi kosong, dan kabut hijau menutup sawah satu per satu sampai tidak ada yang tersisa selain cerita.'; }
  const epi = g.players.map((p) => { const c = CHAR(p.charId); const st = p.down ? 'jatuh sakit parah' : (p.hp >= 3 ? 'selamat tanpa luka berarti' : 'selamat dengan luka'); return { pid: p.pid, name: p.name, charId: p.charId, char: c.name, text: c.name + ' ' + st + '.' }; });
  g.ending = { id: id, title: title, text: text, epilogues: epi, stats: Object.assign({}, g.s) }; g.stage = 'over'; g.scene = null;
}
function addLatePlayer(g, pid, name) {
  const used = {}; g.players.forEach((p) => { used[p.charId] = 1; }); const free = S.CH.filter((c) => !used[c.id]);
  if (!free.length) return { ok: false, msg: 'Semua karakter sudah dipakai.' };
  const c = free[Math.floor(g.rng() * free.length)]; const p = addPlayer(g, pid, name, c.id); p.late = true; if (g.scene) g.picks[pid] = null;
  g.log.push({ r: g.round + 1, kind: 'sys', text: c.name + ' tiba di desa dari jalan setapak, basah kuyup dan membawa kabar.' });
  return { ok: true, charId: c.id };
}
function botAct(g, pid) {
  const p = personOf(g, pid); const opts = optionsFor(g, p); if (!opts.length) return null; const rng = g.rng;
  const wts = opts.map((o) => 1 + (hasTrait(p, o.bonus) ? 2.5 : 0) + (o.hurt && p.hp <= 1 ? -0.8 : 0)); const sum = wts.reduce((a, b) => a + Math.max(0.1, b), 0); let r = rng() * sum;
  for (let i = 0; i < opts.length; i++) { r -= Math.max(0.1, wts[i]); if (r <= 0) return opts[i].id; } return opts[opts.length - 1].id;
}
function viewFor(g, pid) {
  const me = personOf(g, pid); const def = g.scene && g.scene.def;
  const players = g.players.map((p) => ({ pid: p.pid, name: p.name, charId: p.charId, hp: p.hp, down: p.down, bot: p.bot, gone: p.gone, done: !!(g.picks[p.pid]), late: p.late }));
  const v = { round: g.round + 1, total: S.PLAN.length, stage: g.stage, s: Object.assign({}, g.s), players: players, last: g.last, log: g.log.slice(-40), flags: Object.keys(g.flags).filter((k) => k.indexOf('done_') !== 0) };
  if (me) { const c = CHAR(me.charId); v.me = { pid: me.pid, name: me.name, charId: me.charId, char: c.name, title: c.title, blurb: c.blurb, secret: c.secret, hp: me.hp, down: me.down, items: me.items.slice(), pick: g.picks[pid] || null, traits: c.traits }; }
  if (def && g.stage === 'play') {
    v.scene = { id: def.id, title: def.title, text: def.text, at: def.at, mood: def.mood, vote: !!def.vote, opts: me ? optionsFor(g, me).map((o) => ({ id: o.id, label: o.label, desc: o.desc, bonus: hasTrait(me, o.bonus), secret: !!o.reveal })) : [] };
    if (def.vote) { const tl = {}; g.players.forEach((p) => { const k = g.picks[p.pid]; if (k) tl[k] = (tl[k] || 0) + 1; }); v.scene.votes = tl; }
  }
  if (g.ending) v.ending = g.ending; return v;
}
return { newGame, startRound, submit, allSubmitted, unsubmitted, resolveRound, finish, addLatePlayer, botAct, viewFor, optionsFor, personOf, live, CH: S.CH, PLAN: S.PLAN, SCENES: S.SCENES, STAT_NAMES: S.STAT_NAMES, CHAR };
});
