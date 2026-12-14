// Lantern Vale: host (otoritas permainan). Berjalan di peramban pembuat ruangan.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js')); else root.HRHost = factory(root.HR); })(this, function (K) {
'use strict';
const MAX = 8, PLAY_MS = 80000, VOTE_MS = 60000, RESULT_MS = 16000;
const NAMES = ['Dika', 'Sari', 'Budi', 'Lina', 'Agus', 'Tia', 'Rudi'];
class Host {
  constructor(opts) { opts = opts || {}; this.members = []; this.stage = 'lobby'; this.g = null; this.code = ''; this.seq = 0; this.phase = 'lobby'; this.deadline = 0; this.timer = null; this.rng = opts.rng || Math.random; this.fast = !!opts.fast; this.botAt = {}; this.ack = {}; this.paused = false; this.pauseAt = 0; this.story = 'wabah'; }
  uid() { return 'p' + (++this.seq) + Math.floor(this.rng() * 1e4).toString(36); }
  token() { return Math.floor(this.rng() * 1e9).toString(36) + Math.floor(this.rng() * 1e9).toString(36); }
  find(pid) { return this.members.filter((m) => m.pid === pid)[0]; }
  findByToken(t) { return this.members.filter((m) => m.token === t)[0]; }
  freeChars() { const used = {}; this.members.forEach((m) => { used[m.charId] = 1; }); return K.chars(this.story).filter((c) => !used[c.id]); }
  addMember(name, send, bot) { const free = this.freeChars(); if (!free.length) return null; const m = { pid: this.uid(), token: this.token(), name: String(name || 'Pemain').slice(0, 14), send: send, charId: free[0].id, bot: !!bot, host: this.members.length === 0 && !bot, on: true }; this.members.push(m); return m; }
  reconnect(m, send) { m.send = send; m.on = true; }
  disconnect(pid) { const m = this.find(pid); if (m) m.on = false; if (this.stage === 'lobby' && m && !m.host) { this.members = this.members.filter((x) => x.pid !== pid); this.broadcastLobby(); } }
  joinLate(name, send) {
    if (this.stage !== 'play') return { error: 'Permainan sudah selesai.' };
    const r = K.addLatePlayer(this.g, 'x', name); if (!r.ok) return { error: r.msg }; const p = this.g.players[this.g.players.length - 1]; p.pid = this.uid(); p.name = String(name || 'Pendatang').slice(0, 14); delete this.g.picks.x; this.g.picks[p.pid] = null;
    const m = { pid: p.pid, token: this.token(), name: p.name, send: send, charId: p.charId, bot: false, host: false, on: true, late: true }; this.members.push(m); this.broadcastState(); return m;
  }
  out(m, msg) { if (m.send && !m.bot) { try { m.send(msg); } catch (e) { } } }
  lobbyMsg(m) { return { t: 'lobby', code: this.code, you: m.pid, story: this.story, stories: Object.keys(K.packs).map((k) => ({ id: k, name: K.packs[k].name, tag: K.packs[k].tag, blurb: K.packs[k].blurb })), members: this.members.map((x) => ({ pid: x.pid, name: x.name, charId: x.charId, bot: x.bot, host: x.host, on: x.on })) }; }
  broadcastLobby() { this.members.forEach((m) => this.out(m, this.lobbyMsg(m))); }
  viewMsg(m) { const v = K.viewFor(this.g, m.pid); return { t: 'state', phase: this.phase, paused: this.paused, left: Math.max(0, this.deadline - (this.paused ? this.pauseAt : Date.now())), view: v }; }
  sendFull(m) { if (this.stage === 'lobby') this.out(m, this.lobbyMsg(m)); else this.out(m, this.viewMsg(m)); }
  broadcastState() { this.members.forEach((m) => this.out(m, this.viewMsg(m))); }
  handle(pid, msg) {
    const m = this.find(pid); if (!m || !msg) return;
    if (msg.t === 'pickChar' && this.stage === 'lobby') { const c = K.chars(this.story).filter((x) => x.id === msg.charId)[0]; if (c && this.freeChars().some((f) => f.id === c.id)) { m.charId = c.id; this.broadcastLobby(); } }
    else if (msg.t === 'name' && this.stage === 'lobby') { m.name = String(msg.name || m.name).slice(0, 14); this.broadcastLobby(); }
    else if (msg.t === 'story' && this.stage === 'lobby' && m.host && K.packs[msg.id]) { this.story = msg.id; this.broadcastLobby(); }
    else if (msg.t === 'addBot' && this.stage === 'lobby' && m.host) { if (this.members.length < MAX) { const b = this.addMember(NAMES[this.members.length % NAMES.length] + ' (bot)', null, true); if (b) this.broadcastLobby(); } }
    else if (msg.t === 'rmBot' && this.stage === 'lobby' && m.host) { const b = this.members.filter((x) => x.bot).pop(); if (b) { this.members = this.members.filter((x) => x !== b); this.broadcastLobby(); } }
    else if (msg.t === 'start' && this.stage === 'lobby' && m.host) this.start();
    else if (msg.t === 'pause' && this.stage === 'play' && m.host) this.setPause(!this.paused);
    else if (msg.t === 'pick' && this.stage === 'play' && this.phase === 'play' && !this.paused) { const e = K.submit(this.g, pid, msg.id); if (e) this.out(m, { t: 'error', msg: e }); else { this.broadcastState(); this.checkAll(); } }
    else if (msg.t === 'next' && this.phase === 'result') { this.ack[pid] = 1; if (this.members.filter((x) => !x.bot && x.on).every((x) => this.ack[x.pid])) this.openRound(); }
    else if (msg.t === 'again' && this.stage === 'over' && m.host) this.reset();
  }
  start() {
    const humans = this.members.map((m) => ({ pid: m.pid, name: m.name, charId: m.charId, bot: m.bot }));
    this.g = K.newGame({ humans: humans, rng: this.rng, story: this.story }); this.stage = 'play'; K.startRound(this.g); this.openRound(true); this.timer = setInterval(() => this.tick(), 1000);
  }
  reset() { clearInterval(this.timer); this.g = null; this.stage = 'lobby'; this.phase = 'lobby'; this.members = this.members.filter((m) => m.on || m.bot); this.broadcastLobby(); }
  sceneMs() { const d = this.g.scene && this.g.scene.def; return (this.fast ? 0.1 : 1) * (d && d.vote ? VOTE_MS : PLAY_MS); }
  openRound() { this.phase = 'play'; this.ack = {}; this.deadline = Date.now() + this.sceneMs(); this.botAt = {}; this.g.players.forEach((p) => { if (p.bot) this.botAt[p.pid] = Date.now() + (this.fast ? 50 : 4000 + this.rng() * 30000); }); this.broadcastState(); }
  checkAll() { if (this.phase !== 'play') return; if (K.allSubmitted(this.g)) { const left = this.deadline - Date.now(); const cut = Date.now() + (this.fast ? 20 : 3000); if (left > 3000) this.deadline = cut; } }
  resolve() {
    this.g_before = this.g.round; K.resolveRound(this.g);
    if (this.g.stage === 'over') { this.stage = 'over'; this.phase = 'over'; clearInterval(this.timer); this.broadcastState(); return; }
    this.phase = 'result'; this.ack = {}; this.deadline = Date.now() + (this.fast ? 50 : RESULT_MS); this.broadcastState();
  }
  setPause(p) { if (p === this.paused) return; if (p) { this.paused = true; this.pauseAt = Date.now(); } else { this.deadline += Date.now() - this.pauseAt; for (const k in this.botAt) this.botAt[k] += Date.now() - this.pauseAt; this.paused = false; } this.broadcastState(); }
  tick() {
    if (!this.g || this.stage !== 'play' || this.paused) return; const now = Date.now();
    if (this.phase === 'play') {
      let changed = false; this.g.players.forEach((p) => { if (p.bot && !this.g.picks[p.pid] && this.botAt[p.pid] && now >= this.botAt[p.pid]) { const a = K.botAct(this.g, p.pid); if (a) { K.submit(this.g, p.pid, a); changed = true; } } });
      if (changed) { this.broadcastState(); this.checkAll(); }
      if (now >= this.deadline) this.resolve();
    } else if (this.phase === 'result' && now >= this.deadline) this.openRound();
  }
  stop() { clearInterval(this.timer); }
}
return { Host: Host };
});
