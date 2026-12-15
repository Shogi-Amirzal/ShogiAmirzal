// Lantern Farm: simulasi bersama dan host (otoritas permainan)
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.FARM = factory(); })(this, function () {
'use strict';
const PAD = { cx: 0.8, cz: 1.4, rot: -0.22 };
const PLOTS = []; { const c = Math.cos(PAD.rot), s = Math.sin(PAD.rot); [-1.6, 0, 1.6].forEach((lz) => [-2.9, -1.0, 0.9, 2.8].forEach((lx) => PLOTS.push([+(PAD.cx + lx * c - lz * s).toFixed(2), +(PAD.cz + lx * s + lz * c).toFixed(2)]))); }
const PEN = { x: 13.2, z: 4.4, hx: 2.1, hz: 1.6 };
const SHOP = [-2.6, 6.6];
const RANCH = [13.4, 7.9];
const ANIMAL_COST = { ayam: 25, sapi: 90 }, ANIMAL_MAX = { ayam: 3, sapi: 2 };
const PLACES = [{ n: 'Kebun Kakek', x: 0.8, z: 1.4, i: '🌾' }, { n: 'Rumah Kakek', x: -7.3, z: 0.4, i: '🏠' }, { n: 'Pasar Desa', x: -2.6, z: 6.6, i: '🪙' }, { n: 'Peternakan', x: 13.4, z: 7.9, i: '🐄' }, { n: 'Kandang', x: 13.2, z: 4.4, i: '🐔' }, { n: 'Sungai Pancing', x: 3.2, z: -0.5, i: '🎣' }, { n: 'Air Terjun', x: -3.0, z: -7.0, i: '💧' }, { n: 'Balai Desa', x: -9.6, z: 6.2, i: '🏛️' }, { n: 'Gerbang Desa', x: 4.8, z: 9.2, i: '⛩️' }];
const FISH = [[0.6, -3.3], [5.7, 2.2], [-2.0, -5.2]];
const OBST = [[-7.3, 0.4, 3.3], [-8.8, -5.6, 1.9], [9.2, 2.6, 1.9], [-9.6, 6.2, 2.2], [-4.4, -3.2, 0.8], [-2.6, 6.6, 1.0], [5.5, -2.6, 1.0], [3.6, 7.0, 0.5], [6.0, 7.0, 0.5], [13.4, 7.9, 0.9]];
const BOUNDS = { x0: -13.5, x1: 15.5, z0: -8, z1: 11.5 };
const CHARS = [
  { id: 0, name: 'Petani', fig: 9, color: '#8fb85a' }, { id: 1, name: 'Dokter', fig: 1, color: '#5fc9b2' },
  { id: 2, name: 'Polisi', fig: 12, color: '#6f8fd8' }, { id: 3, name: 'Kepala Desa', fig: 2, color: '#d89ab0' },
  { id: 4, name: 'Kurir', fig: 10, color: '#f0b050' }, { id: 5, name: 'Tukang', fig: 5, color: '#b0b858' },
  { id: 6, name: 'Guru', fig: 6, color: '#e07a9a' }, { id: 7, name: 'Fotografer', fig: 11, color: '#9a8fd8' }
];
const PRICE = { veg: 12, egg: 6, milk: 14, fish: 8, gold: 30 }, COST = { seed: 3, feed: 2 };
const SPEED = 4.4, DAYLEN = 140, GROW = 22, FEEDT = 18, BITE_WIN = 1.4;
const fs = (p) => (!p.fish ? null : (typeof p.fish === 'string' ? p.fish : p.fish.st));
const d2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

const WD = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], SEASONS = ['Semi', 'Panas', 'Gugur', 'Dingin'];
function cal(day) { const i = Math.max(0, day - 1); const date = i % 30 + 1, si = Math.floor(i / 30) % 4, year = Math.floor(i / 120) + 1, wd = i % 7; return { date: date, season: si, seasonName: 'Musim ' + SEASONS[si], year: year, wd: wd, wdName: WD[wd], str: WD[wd] + ', ' + date + ' Musim ' + SEASONS[si] + ', Tahun ' + year }; }
function blank() {
  return { tod: 0.08, day: 1, coins: 60, seeds: 4, feed: 3, stock: { veg: 0, egg: 0, milk: 0, fish: 0, gold: 0 }, earned: 0, goal: 150, lv: 1,
    plots: PLOTS.map((p, i) => ({ s: i >= 8 ? 0 : -1, g: 0 })), animals: [], players: {} };
}
function blocked(x, z) { for (const o of OBST) if (d2(x, z, o[0], o[1]) < o[2]) return true; return false; }
function move(p, dx, dz, dt) {
  const l = Math.hypot(dx, dz); p.mv = l > 0.08; if (!p.mv) return;
  dx /= Math.max(1, l); dz /= Math.max(1, l); p.face = Math.atan2(dx, dz);
  const nx = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.x + dx * SPEED * dt)); if (!blocked(nx, p.z)) p.x = nx;
  const nz = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, p.z + dz * SPEED * dt)); if (!blocked(p.x, nz)) p.z = nz;
}
// aksi terdekat yang bisa dilakukan pemain (dipakai host dan tampilan tombol)
function hint(S, p) {
  const c = [];
  let best = -1, bd = 1.7;
  S.plots.forEach((pl, i) => { if (pl.s === 2) return; const d = d2(p.x, p.z, PLOTS[i][0], PLOTS[i][1]); if (d < bd) { bd = d; best = i; } });
  if (best >= 0) { const s = S.plots[best].s; c.push({ d: bd, kind: 'plot', i: best, icon: s === -1 ? '🌿' : s === 0 ? '🌱' : s === 1 ? '💧' : '🎃', verb: s === -1 ? 'Bersihkan rumput' : s === 0 ? 'Tanam' : s === 1 ? 'Siram' : 'Panen', need: s === 0 && S.seeds < 1 ? 'Bibit habis, beli di pasar' : '' }); }
  let anyGrow = null; S.plots.forEach((pl, i) => { if (pl.s === 2 && d2(p.x, p.z, PLOTS[i][0], PLOTS[i][1]) < 1.4 && !c.length) anyGrow = i; });
  if (anyGrow !== null) c.push({ d: 1.4, kind: 'wait', icon: '⏳', verb: 'Sedang tumbuh', idle: true });
  const dp = d2(p.x, p.z, PEN.x, PEN.z);
  if (dp < 3.6 && !S.animals.length) c.push({ d: dp, kind: 'pen', icon: '🐔', verb: 'Kandang kosong. Beli ternak di Peternakan', idle: true });
  else if (dp < 3.6) { const hungry = S.animals.some((a) => a.h), ready = S.animals.some((a) => a.r); c.push({ d: dp, kind: 'pen', icon: hungry ? '🌾' : ready ? '🥚' : '🐔', verb: hungry ? 'Beri pakan' : ready ? 'Ambil hasil' : 'Ternak kenyang', idle: !hungry && !ready, need: hungry && S.feed < 1 ? 'Pakan habis, beli di pasar' : '' }); }
  FISH.forEach((f, i) => { const d = d2(p.x, p.z, f[0], f[1]); if (d < 2.0) { const st = fs(p); c.push({ d: d, kind: 'fish', i: i, icon: st === 'bite' ? '❗' : '🎣', verb: st === 'bite' ? 'Tarik!' : st === 'wait' ? 'Tunggu… (tekan = batal)' : 'Pancing' }); } });
  const ds = d2(p.x, p.z, SHOP[0], SHOP[1]); if (ds < 2.8) c.push({ d: ds, kind: 'shop', icon: '🪙', verb: 'Pasar' });
  const dr = d2(p.x, p.z, RANCH[0], RANCH[1]); if (dr < 2.8) c.push({ d: dr, kind: 'ranch', icon: '🐄', verb: 'Peternakan' });
  c.sort((a, b) => a.d - b.d); return c[0] || null;
}

class Game {
  constructor() { Object.assign(this, blank()); this.ev = []; this.t = 0; this.rng = Math.random; }
  addPlayer(pid, charId) { const a = Math.random() * 6.283; this.players[pid] = { x: -3.4 + Math.cos(a) * 1.2, z: 4.2 + Math.sin(a) * 0.8, face: 0, mv: false, fish: null, in: [0, 0], cool: 0, charId: charId }; }
  rm(pid) { delete this.players[pid]; }
  say(p, pid, txt, icon, sfx) { this.ev.push({ pid: pid, txt: txt, icon: icon || '', sfx: sfx || '', x: p ? p.x : 0, z: p ? p.z : 0 }); }
  gain(n, p, pid) { this.coins += n; this.earned += n; this.say(p, pid, '+' + n, '🪙', 'coin'); }
  act(pid, k, a) {
    const p = this.players[pid]; if (!p || p.cool > 0) return;
    if (k === 'shop') { if (d2(p.x, p.z, SHOP[0], SHOP[1]) > 3.2) return; p.cool = 0.25; this.shop(p, pid, a); return; }
    if (k === 'ranch') { if (d2(p.x, p.z, RANCH[0], RANCH[1]) > 3.2) return; p.cool = 0.25; this.ranch(p, pid, a); return; }
    const h = hint(this, p); if (!h || h.idle) { return; } p.cool = 0.4;
    if (h.kind === 'plot') {
      const pl = this.plots[h.i];
      if (pl.s === -1) { pl.s = 0; this.say(p, pid, 'Bersih', '🌿', 'pop'); }
      else if (pl.s === 0) { if (this.seeds < 1) { this.say(p, pid, 'Bibit habis', '🌱', 'no'); return; } this.seeds--; pl.s = 1; pl.g = 0; this.say(p, pid, 'Ditanam', '🌱', 'plant'); }
      else if (pl.s === 1) { pl.s = 2; pl.g = 0; this.say(p, pid, 'Disiram', '💧', 'water'); }
      else if (pl.s === 3) { pl.s = 0; pl.g = 0; this.stock.veg++; this.say(p, pid, '+1 Labu', '🎃', 'pop'); }
    } else if (h.kind === 'pen') {
      const hungry = this.animals.filter((x) => x.h);
      if (hungry.length) { if (this.feed < 1) { this.say(p, pid, 'Pakan habis', '🌾', 'no'); return; } const t = hungry[0]; this.feed--; t.h = 0; t.t = 0; this.say(p, pid, 'Diberi makan', '🌾', 'pop'); }
      else { let e = 0, m = 0; this.animals.forEach((x) => { if (x.r) { x.r = 0; if (x.k === 'ayam') e++; else m++; } }); this.stock.egg += e; this.stock.milk += m; this.say(p, pid, (e ? '+' + e + ' 🥚 ' : '') + (m ? '+' + m + ' 🥛' : ''), '', 'pop'); }
    } else if (h.kind === 'fish') {
      const st = fs(p);
      if (!st) { p.fish = { st: 'wait', t: 0, bite: 2 + Math.random() * 5, at: h.i }; this.say(p, pid, 'Melempar kail', '🎣', 'cast'); }
      else if (st === 'wait') { p.fish = null; this.say(p, pid, 'Terlalu cepat!', '💦', 'no'); }
      else if (st === 'bite') { p.fish = null; if (Math.random() < 0.12) { this.stock.gold++; this.say(p, pid, 'Ikan emas!', '🐠', 'gold'); } else { this.stock.fish++; this.say(p, pid, '+1 Ikan', '🐟', 'pop'); } }
    }
  }
  ranch(p, pid, what) {
    if (what !== 'ayam' && what !== 'sapi') return; const have = this.animals.filter((a) => a.k === what).length;
    if (have >= ANIMAL_MAX[what]) { this.say(p, pid, 'Kandang penuh untuk ' + what, '🐾', 'no'); return; }
    if (this.coins < ANIMAL_COST[what]) { this.say(p, pid, 'Koin kurang', '🪙', 'no'); return; }
    this.coins -= ANIMAL_COST[what]; this.animals.push({ k: what, h: 1, r: 0, t: 0 }); this.say(p, pid, 'Membeli ' + what, what === 'ayam' ? '🐔' : '🐄', 'gold');
  }
  shop(p, pid, what) {
    if (what === 'sell') { let n = 0; Object.keys(PRICE).forEach((k) => { n += this.stock[k] * PRICE[k]; this.stock[k] = 0; }); if (n > 0) this.gain(n, p, pid); else this.say(p, pid, 'Belum ada yang dijual', '🪙', 'no'); }
    else if (what === 'seed' || what === 'feed') { const c = COST[what] * 3; if (this.coins < c) { this.say(p, pid, 'Koin kurang', '🪙', 'no'); return; } this.coins -= c; this[what === 'seed' ? 'seeds' : 'feed'] += 3; this.say(p, pid, '+3 ' + (what === 'seed' ? 'bibit' : 'pakan'), what === 'seed' ? '🌱' : '🌾', 'pop'); }
  }
  step(dt) {
    this.t += dt;
    Object.keys(this.players).forEach((pid) => {
      const p = this.players[pid]; p.cool = Math.max(0, p.cool - dt); move(p, p.in[0], p.in[1], dt);
      if (p.fish) { const f = FISH[p.fish.at]; if (d2(p.x, p.z, f[0], f[1]) > 2.6) { p.fish = null; return; } p.fish.t += dt;
        if (p.fish.st === 'wait' && p.fish.t >= p.fish.bite) { p.fish.st = 'bite'; p.fish.t = 0; this.say(p, pid, 'Ikan menggigit!', '❗', 'bite'); }
        else if (p.fish.st === 'bite' && p.fish.t > BITE_WIN) { p.fish = null; this.say(p, pid, 'Ikan lolos', '💦', 'no'); } }
    });
    this.plots.forEach((pl) => { if (pl.s === 2) { pl.g += dt / GROW; if (pl.g >= 1) { pl.s = 3; pl.g = 1; } } });
    this.animals.forEach((a) => { if (!a.h && !a.r) { a.t += dt; if (a.t >= FEEDT) { a.r = 1; } } });
    this.tod += dt / DAYLEN; if (this.tod >= 1) { this.tod = 0; this.day++; this.animals.forEach((a) => { a.h = 1; a.t = 0; }); this.ev.push({ pid: '', txt: cal(this.day).str, icon: '🌅', sfx: 'bell', x: 0, z: 0, big: 1 }); }
    if (this.earned >= this.goal) { this.ev.push({ pid: '', txt: 'Target tercapai! Pesta panen!', icon: '🎉', sfx: 'fest', x: 0, z: 0, big: 1 }); this.lv++; this.goal = Math.round(this.goal * 1.7 + 50); }
  }
  exportState() { return { v: 1, day: this.day, tod: this.tod, coins: this.coins, seeds: this.seeds, feed: this.feed, stock: this.stock, earned: this.earned, goal: this.goal, lv: this.lv, plots: this.plots, animals: this.animals }; }
  importState(o) { ['day', 'tod', 'coins', 'seeds', 'feed', 'earned', 'goal', 'lv'].forEach((k) => { if (typeof o[k] === 'number') this[k] = o[k]; }); if (o.stock) this.stock = Object.assign(this.stock, o.stock); if (Array.isArray(o.plots) && o.plots.length === this.plots.length) this.plots = o.plots.map((p) => ({ s: p.s, g: p.g })); if (Array.isArray(o.animals)) this.animals = o.animals.map((a) => ({ k: a.k, h: a.h, r: a.r, t: a.t || 0 })); }
  snap() {
    const pl = {}; Object.keys(this.players).forEach((id) => { const p = this.players[id]; pl[id] = [+p.x.toFixed(2), +p.z.toFixed(2), +p.face.toFixed(2), p.mv ? 1 : 0, fs(p) || '']; });
    const ev = this.ev; this.ev = [];
    return { t: 's', tod: +this.tod.toFixed(4), day: this.day, coins: this.coins, seeds: this.seeds, feed: this.feed, stock: this.stock, earned: this.earned, goal: this.goal, lv: this.lv, plots: this.plots.map((p) => [p.s, Math.round(p.g * 100)]), animals: this.animals.map((a) => [a.h, a.r, a.k === 'sapi' ? 1 : 0]), players: pl, ev: ev };
  }
}
// terapkan snapshot ke salinan di klien
function apply(M, s) {
  ['tod', 'day', 'coins', 'seeds', 'feed', 'earned', 'goal', 'lv'].forEach((k) => { M[k] = s[k]; }); M.stock = s.stock;
  M.plots = s.plots.map((p) => ({ s: p[0], g: p[1] / 100 })); M.animals = s.animals.map((a) => ({ k: a[2] ? 'sapi' : 'ayam', h: a[0], r: a[1] }));
  const seen = {}; Object.keys(s.players).forEach((id) => { const q = s.players[id]; seen[id] = 1; const o = M.players[id] || (M.players[id] = { x: q[0], z: q[1], face: q[2], mv: 0, fish: null }); o.sx = q[0]; o.sz = q[1]; o.sface = q[2]; o.mv = q[3]; o.fish = q[4] || null; });
  Object.keys(M.players).forEach((id) => { if (!seen[id]) delete M.players[id]; });
}

// ---------------- host ----------------
const MAX = 8;
class Host {
  constructor() { this.members = []; this.stage = 'lobby'; this.code = ''; this.seq = 0; this.g = null; this.timer = null; this.paused = false; this.bcastFn = null; this.tick = 0; this.saved = null; this.onSave = null; }
  uid() { return 'p' + (++this.seq) + Math.floor(Math.random() * 1e4).toString(36); }
  token() { return Math.floor(Math.random() * 1e9).toString(36) + Math.floor(Math.random() * 1e9).toString(36); }
  find(pid) { return this.members.filter((m) => m.pid === pid)[0]; }
  findByToken(t) { return this.members.filter((m) => m.token === t)[0]; }
  freeChars() { const u = {}; this.members.forEach((m) => { u[m.charId] = 1; }); return CHARS.filter((c) => !u[c.id]); }
  addMember(name, send) { const f = this.freeChars(); if (!f.length) return null; const m = { pid: this.uid(), token: this.token(), name: String(name || 'Pemain').slice(0, 14), send: send, charId: f[0].id, host: this.members.length === 0, on: true }; this.members.push(m); if (this.g) { this.g.addPlayer(m.pid, m.charId); this.sendRoster(); } return m; }
  reconnect(m, send) { m.send = send; m.on = true; }
  disconnect(pid) { const m = this.find(pid); if (!m) return; m.on = false; if (this.stage === 'lobby' && !m.host) { this.members = this.members.filter((x) => x.pid !== pid); this.sendLobby(); } else if (this.g) { this.g.players[pid] && (this.g.players[pid].in = [0, 0]); } }
  out(m, msg) { if (m.send) { try { m.send(msg); } catch (e) { } } }
  bcast(msg) { if (this.bcastFn) { try { this.bcastFn(msg); } catch (e) { } } this.members.forEach((m) => { if (m.local) this.out(m, msg); }); }
  rosterMsg() { return { t: 'roster', members: this.members.map((m) => ({ pid: m.pid, name: m.name, charId: m.charId, on: m.on, host: m.host })) }; }
  lobbyMsg(m) { return Object.assign({ t: 'lobby', code: this.code, you: m.pid }, this.rosterMsg()); }
  sendLobby() { this.members.forEach((m) => this.out(m, this.lobbyMsg(m))); }
  sendRoster() { this.bcast(this.rosterMsg()); }
  sendFull(m) { if (this.stage === 'lobby') this.out(m, this.lobbyMsg(m)); else { this.out(m, this.rosterMsg()); this.out(m, Object.assign(this.g.snap(), { t: 'start', you: m.pid, paused: this.paused })); } }
  handle(pid, msg) {
    const m = this.find(pid); if (!m || !msg) return;
    if (msg.t === 'pickChar' && this.stage === 'lobby') { if (this.freeChars().some((c) => c.id === msg.charId)) { m.charId = msg.charId; this.sendLobby(); } }
    else if (msg.t === 'name' && this.stage === 'lobby') { m.name = String(msg.name || m.name).slice(0, 14); this.sendLobby(); }
    else if (msg.t === 'start' && this.stage === 'lobby' && m.host) { if (!msg.save) this.saved = null; this.start(); }
    else if (msg.t === 'in' && this.g) { const p = this.g.players[pid]; if (p) p.in = [Math.max(-1, Math.min(1, +msg.x || 0)), Math.max(-1, Math.min(1, +msg.z || 0))]; }
    else if (msg.t === 'act' && this.g && !this.paused) this.g.act(pid, msg.k, msg.a);
    else if (msg.t === 'pause' && this.g && m.host) { this.paused = !this.paused; this.bcast({ t: 'pause', on: this.paused }); }
    else if (msg.t === 'name2' && this.g) { m.name = String(msg.name || m.name).slice(0, 14); this.sendRoster(); }
  }
  start() { this.stage = 'play'; this.g = new Game(); if (this.saved) { try { this.g.importState(this.saved); } catch (e) { } } this.members.forEach((m) => this.g.addPlayer(m.pid, m.charId)); this.members.forEach((m) => this.sendFull(m)); let last = Date.now(); this.timer = setInterval(() => { const n = Date.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; if (this.paused) return; this.g.step(dt); if ((this.tick++ % 2) === 0) this.bcast(this.g.snap()); if (this.onSave && (this.tick % 200) === 0) this.onSave(this.g.exportState()); }, 50); }
  stop() { clearInterval(this.timer); }
}
return { cal, PLACES, RANCH, ANIMAL_COST, ANIMAL_MAX, PLOTS, PEN, SHOP, FISH, OBST, BOUNDS, CHARS, PRICE, COST, SPEED, DAYLEN, Game, Host, blank, apply, move, hint, fs, blocked };
});
