// Wisma Kenanga — host otoritatif (jalan di peramban pembuat ruangan). Dipakai di browser dan di Node (tes).
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js')); else root.KenHost = factory(root.KEN); })(this, function (K) {
'use strict';
const ROUND_MS = 120000, VOTE_MS = 120000;
const BOT_NAMES = ['Bot Arga', 'Bot Sari', 'Bot Doni', 'Bot Lina', 'Bot Rudi', 'Bot Maya'];
const uid = () => Math.random().toString(36).slice(2, 10);

class Host {
  constructor(opts) {
    opts = opts || {};
    this.members = []; this.stage = 'lobby'; this.g = null; this.deadline = 0; this.chat = []; this.hostPid = null; this.code = '';
    this.bots = 0; this.botList = []; this.resolveAt = 0; this.rng = opts.rng || Math.random; this.now = opts.now || (() => Date.now()); this.roundMs = opts.roundMs || ROUND_MS; this.voteMs = opts.voteMs || VOTE_MS;
    this.timer = opts.noTimer ? null : setInterval(() => this.tick(), 400);
  }
  destroy() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  humans() { return this.members; }
  addMember(name, send, token) {
    const m = { pid: uid(), name: (name || 'Pemain').slice(0, 14), token: token || uid() + uid(), send: send, connected: true, char: null };
    this.members.push(m); if (!this.hostPid) this.hostPid = m.pid; return m;
  }
  findByToken(token) { return this.members.filter((m) => m.token === token)[0]; }
  memberByPid(pid) { return this.members.filter((m) => m.pid === pid)[0]; }
  joinLate(name, send) {
    // dipanggil jaringan saat ada pemain masuk ketika permainan sudah berjalan
    if (this.stage === 'lobby') return this.addMember(name, send);
    if (this.stage !== 'play') return null;
    const m = this.addMember(name, send); const r = K.addLatePlayer(this.g, m.pid, m.name);
    if (!r.ok) { this.members = this.members.filter((x) => x !== m); return { error: r.msg }; }
    m.char = r.personId; this.sys('Pendatang baru tiba: ' + K.personById(this.g, r.personId).name + '.'); this.broadcastState(); return m;
  }
  disconnect(pid) {
    const m = this.memberByPid(pid); if (!m) return; m.connected = false; m.send = null;
    if (this.stage === 'lobby') { this.members = this.members.filter((x) => x !== m); if (this.hostPid === pid && this.members[0]) this.hostPid = this.members[0].pid; this.broadcastLobby(); return; }
    const p = this.g && K.personOfPid(this.g, pid); if (p) p.gone = true; this.broadcastState(); this.checkReady();
  }
  reconnect(m, send) { m.send = send; m.connected = true; const p = this.g && K.personOfPid(this.g, m.pid); if (p) p.gone = false; }
  lobbyMsg(pid) {
    const taken = {}; this.members.forEach((m) => { if (m.char != null) taken[m.char] = m.name; });
    return { t: 'lobby', code: this.code, hostPid: this.hostPid, you: pid, bots: this.bots, stage: this.stage, taken: taken, members: this.members.map((m) => ({ pid: m.pid, name: m.name, char: m.char, connected: m.connected })) };
  }
  broadcastLobby() { this.members.forEach((m) => m.send && m.send(this.lobbyMsg(m.pid))); }
  sys(text) { this.pushChat({ from: null, name: 'Rumah', to: 'all', text: text, sys: true }); }
  pushChat(c) {
    c.ts = this.now(); this.chat.push(c); if (this.chat.length > 150) this.chat.shift();
    this.members.forEach((m) => { if (m.send && (c.to === 'all' || c.to === m.pid || c.from === m.pid)) m.send({ t: 'chat', m: c }); });
  }
  handle(pid, msg) {
    const m = this.memberByPid(pid); if (!m || !msg) return;
    const isHost = pid === this.hostPid;
    if (msg.t === 'pick' && this.stage === 'lobby') {
      const c = msg.char | 0; const p = K.PERSONS[c]; if (!p || !p.playable) return;
      if (this.members.some((x) => x !== m && x.char === c)) { m.send && m.send({ t: 'error', msg: 'Karakter itu sudah dipilih.' }); return; }
      m.char = (m.char === c ? null : c); this.broadcastLobby();
    } else if (msg.t === 'bots' && isHost && this.stage === 'lobby') { this.bots = Math.max(0, Math.min(6, msg.n | 0)); this.broadcastLobby(); }
    else if (msg.t === 'start' && isHost && this.stage === 'lobby') this.startGame();
    else if (msg.t === 'act' && this.stage === 'play') {
      const err = K.submit(this.g, pid, msg.a); if (err) { m.send && m.send({ t: 'error', msg: err }); return; }
      this.broadcastState(); this.checkReady();
    } else if (msg.t === 'offer' && this.stage === 'play') { const e = K.answerOffer(this.g, pid, !!msg.accept); if (e) m.send && m.send({ t: 'error', msg: e }); this.sendState(m); }
    else if (msg.t === 'vote' && this.stage === 'vote') { const e = K.vote(this.g, pid, msg.list); if (e) { m.send && m.send({ t: 'error', msg: e }); return; } this.broadcastState(); if (K.allVoted(this.g)) this.finishNow(); }
    else if (msg.t === 'chat') {
      const text = String(msg.text || '').slice(0, 220).trim(); if (!text) return;
      let to = msg.to === 'all' || !msg.to ? 'all' : String(msg.to); if (to !== 'all' && !this.memberByPid(to)) to = 'all';
      this.pushChat({ from: pid, name: m.name, to: to, text: text });
    } else if (msg.t === 'share' && this.g) {
      const found = this.g.found[pid]; const cid = msg.id | 0; if (!found || !found[cid]) return; const c = this.g.clues.filter((x) => x.id === cid)[0]; if (!c) return;
      const hs = K.humans(this.g); hs.forEach((p) => { if (p.pid !== pid && !this.g.found[p.pid][cid]) { this.g.found[p.pid][cid] = 1; } });
      this.pushChat({ from: pid, name: m.name, to: 'all', text: 'membagikan petunjuk: ' + c.text, share: true }); this.broadcastState();
    } else if (msg.t === 'again' && isHost && this.stage === 'over') { this.stage = 'lobby'; this.g = null; this.botList = []; this.chat = []; this.members.forEach((x) => { if (!x.connected) x.dead = true; }); this.members = this.members.filter((x) => x.connected); this.broadcastLobby(); }
    else if (msg.t === 'sync') { this.sendFull(m); }
  }
  startGame() {
    if (!this.members.length) return;
    const taken = {}; this.members.forEach((m) => { if (m.char != null) taken[m.char] = 1; });
    let free = K.PERSONS.filter((p) => p.playable && !taken[p.id]).map((p) => p.id); free = shuffle(free, this.rng);
    this.members.forEach((m) => { if (m.char == null) m.char = free.shift(); });
    this.botList = []; for (let i = 0; i < this.bots && free.length; i++) this.botList.push({ pid: 'bot' + (i + 1), name: BOT_NAMES[i % BOT_NAMES.length], char: free.shift() });
    const humans = this.members.map((m) => ({ pid: m.pid, name: m.name, charId: m.char })).concat(this.botList.map((b) => ({ pid: b.pid, name: b.name, charId: b.char, bot: true })));
    this.g = K.newGame({ rng: this.rng, humans: humans }); this.stage = 'play'; this.chat = [];
    this.sys('Badai menutup jalan. Wasiat Eyang hendak dibacakan di Aula Utama...');
    this.beginRound();
  }
  beginRound() {
    const g = this.g; K.startRound(g); this.deadline = this.now() + this.roundMs; this.resolveAt = 0;
    this.botList.forEach((b) => { const p = K.personOfPid(g, b.pid); if (g.offers[b.pid]) K.answerOffer(g, b.pid, this.rng() < 0.4); let a = K.botAct(g, b.pid); if (p.ab && g.cd[b.pid] <= 0 && this.rng() < 0.25) { const ab = K.abilityOf(p); a = { room: a.room, do: 'khas', target: ab.target === 'person' ? K.PERSONS[Math.floor(this.rng() * 12)].id : null }; } if (K.submit(g, b.pid, a)) K.submit(g, b.pid, { room: a.room, do: 'cari' }); });
    this.sys('Ronde ' + g.round + ' (' + K.clockOf(g.round) + '): ' + g.scene.title);
    this.broadcastState(); this.checkReady();
  }
  checkReady() { if (this.stage === 'play' && this.g && K.allSubmitted(this.g) && !this.resolveAt) this.resolveAt = this.now() + 1500; }
  resolveNow() {
    const g = this.g; this.resolveAt = 0;
    K.humans(g).forEach((p) => { if (!g.submitted[p.pid]) { const a = p.gone ? K.botAct(g, p.pid) : { room: p.room, do: 'diam' }; K.submit(g, p.pid, a); } });
    K.resolveRound(g);
    if (g.stage === 'vote') { this.stage = 'vote'; this.deadline = this.now() + this.voteMs; this.botList.forEach((b) => K.vote(g, b.pid, K.botVote(g, b.pid))); this.sys('Subuh tiba. Saatnya menuduh pelakunya.'); this.broadcastState(); if (K.allVoted(g)) this.finishNow(); }
    else this.beginRound();
  }
  finishNow() { K.finish(this.g); this.stage = 'over'; this.deadline = 0; this.broadcastState(); }
  tick() {
    const t = this.now();
    if (this.stage === 'play' && this.g) { if (this.resolveAt && t >= this.resolveAt) this.resolveNow(); else if (this.deadline && t >= this.deadline) this.resolveNow(); }
    else if (this.stage === 'vote' && this.g) { if (this.deadline && t >= this.deadline) this.finishNow(); }
  }
  sendState(m) { if (!m.send || !this.g) return; const v = K.viewFor(this.g, m.pid); if (!v) return; m.send({ t: 'state', v: v, ms: this.deadline ? Math.max(0, this.deadline - this.now()) : 0, stage: this.stage }); }
  broadcastState() { this.members.forEach((m) => this.sendState(m)); }
  sendFull(m) { if (!m.send) return; m.send(this.lobbyMsg(m.pid)); if (this.g) this.sendState(m); this.chat.forEach((c) => { if (c.to === 'all' || c.to === m.pid || c.from === m.pid) m.send({ t: 'chat', m: c, old: true }); }); }
}
function shuffle(a, rng) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }

return { Host, ROUND_MS, VOTE_MS };
});
