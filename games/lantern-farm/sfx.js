// Lantern Vale: efek suara dan suasana (dibuat dengan WebAudio, tanpa berkas audio)
(function (root) {
'use strict';
const S = { on: true, ctx: null, master: null, amb: null, cur: null, nodes: {}, timers: [], duckV: 1 };
try { S.on = localStorage.getItem('lv-sfx') !== '0'; } catch (e) { }
const rnd = (a, b) => a + Math.random() * (b - a);
function init() {
  if (S.ctx) return true; const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false;
  const c = S.ctx = new AC(); S.master = c.createGain(); S.master.gain.value = S.on ? 0.55 : 0; S.master.connect(c.destination);
  S.amb = c.createGain(); S.amb.gain.value = 1; S.amb.connect(S.master);
  const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; S.noise = buf;
  const mk = (type, freq, q) => { const src = c.createBufferSource(); src.buffer = buf; src.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; const g = c.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(S.amb); src.start(); return { g: g, f: f }; };
  S.nodes.wind = mk('bandpass', 420, 0.6); S.nodes.rain = mk('highpass', 2600, 0.5);
  const pad = c.createGain(); pad.gain.value = 0; pad.connect(S.amb); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(pad); const oscs = [0, 1, 2].map((i) => { const o = c.createOscillator(); o.type = i === 2 ? 'sine' : 'triangle'; o.frequency.value = 110; o.detune.value = (i - 1) * 7; const og = c.createGain(); og.gain.value = i === 2 ? 0.5 : 0.3; o.connect(og); og.connect(lp); o.start(); return o; });
  S.nodes.pad = { g: pad, o: oscs, f: lp };
  // LFO angin
  const lfo = c.createOscillator(); lfo.frequency.value = 0.12; const lg = c.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(S.nodes.wind.f.frequency); lfo.start();
  return true;
}
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const MOOD = {
  dusk:  { wind: 0.05, rain: 0, pad: 0.07, chord: [57, 60, 64], lp: 800, life: 'birds' },
  night: { wind: 0.04, rain: 0, pad: 0.06, chord: [45, 52, 57], lp: 500, life: 'crickets' },
  storm: { wind: 0.16, rain: 0.09, pad: 0.07, chord: [43, 50, 55], lp: 420, life: 'thunder' },
  dawn:  { wind: 0.03, rain: 0, pad: 0.08, chord: [60, 64, 67], lp: 1100, life: 'birds' }
};
function ramp(p, v, t) { const c = S.ctx; p.cancelScheduledValues(c.currentTime); p.setValueAtTime(p.value, c.currentTime); p.linearRampToValueAtTime(v, c.currentTime + (t || 2.5)); }
function tone(f, t0, dur, type, vol, dest) { const c = S.ctx; const o = c.createOscillator(); o.type = type || 'triangle'; o.frequency.value = f; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest || S.master); o.start(t0); o.stop(t0 + dur + 0.05); }
function burst(t0, dur, type, f0, f1, vol) { const c = S.ctx; const s = c.createBufferSource(); s.buffer = S.noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur); const g = c.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(S.master); s.start(t0); s.stop(t0 + dur + 0.1); }
function clearLife() { S.timers.forEach(clearTimeout); S.timers = []; }
function life(kind) {
  clearLife(); if (!S.ctx) return; const loop = (fn, a, b) => { const go = () => { if (S.cur !== kind && kind !== S.curLife) return; try { fn(); } catch (e) { } S.timers.push(setTimeout(go, rnd(a, b))); }; S.timers.push(setTimeout(go, rnd(a, b))); };
  S.curLife = kind;
  if (kind === 'crickets') loop(() => { const t = S.ctx.currentTime; const f = rnd(4000, 4600); for (let i = 0; i < 4; i++) tone(f, t + i * 0.07, 0.05, 'sine', 0.012, S.amb); }, 600, 1800);
  else if (kind === 'birds') loop(() => { const t = S.ctx.currentTime; const f = rnd(1800, 3200); const o = S.ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rnd(1.2, 1.6), t + 0.12); const g = S.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.02, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(S.amb); o.start(t); o.stop(t + 0.2); }, 1500, 5000);
  else if (kind === 'thunder') loop(() => S.thunder(), 6000, 15000);
}
S.unlock = function () { if (!init()) return; if (S.ctx.state === 'suspended') S.ctx.resume(); if (!S.cur) S.mood('dusk'); };
S.mood = function (m) {
  if (!S.ctx || !MOOD[m]) return; if (S.cur === m) return; S.cur = m; const k = MOOD[m];
  ramp(S.nodes.wind.g.gain, k.wind, 3); ramp(S.nodes.rain.g.gain, k.rain, 3); ramp(S.nodes.pad.g.gain, k.pad, 3); ramp(S.nodes.pad.f.frequency, k.lp, 3);
  S.nodes.pad.o.forEach((o, i) => { const f = NOTE(k.chord[i]); o.frequency.cancelScheduledValues(S.ctx.currentTime); o.frequency.setValueAtTime(o.frequency.value, S.ctx.currentTime); o.frequency.linearRampToValueAtTime(f, S.ctx.currentTime + 3); });
  life(k.life);
};
S.thunder = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; burst(t, 2.6, 'lowpass', 900, 70, 0.7); burst(t + 0.2, 1.6, 'lowpass', 400, 60, 0.5); };
S.pick = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; tone(NOTE(76), t, 0.08, 'triangle', 0.14); tone(NOTE(83), t + 0.05, 0.12, 'triangle', 0.1); };
S.tap = function () { if (!S.ctx || !S.on) return; tone(NOTE(70), S.ctx.currentTime, 0.05, 'sine', 0.08); };
S.scene = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; burst(t, 0.6, 'bandpass', 300, 1800, 0.12); tone(NOTE(57), t, 1.2, 'sine', 0.12); };
S.good = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; [72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), t + i * 0.1, 0.5, 'triangle', 0.13)); };
S.bad = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; [67, 63, 58, 53].forEach((n, i) => tone(NOTE(n), t + i * 0.16, 0.6, 'sawtooth', 0.07)); burst(t, 0.8, 'lowpass', 500, 80, 0.2); };
S.secret = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; tone(NOTE(45), t, 2, 'sine', 0.2); tone(NOTE(81), t + 0.1, 1.6, 'sine', 0.08); tone(NOTE(84.2), t + 0.15, 1.6, 'sine', 0.06); };
S.win = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), t + i * 0.18, 1.4, 'triangle', 0.12)); };
S.lose = function () { if (!S.ctx || !S.on) return; const t = S.ctx.currentTime; [57, 56, 53, 50, 45].forEach((n, i) => tone(NOTE(n), t + i * 0.3, 1.6, 'sawtooth', 0.06)); S.thunder(); };
S.duck = function (on) { if (!S.ctx) return; ramp(S.amb.gain, on ? 0.35 : 1, 0.4); };
S.set = function (v) { S.on = !!v; try { localStorage.setItem('lv-sfx', v ? '1' : '0'); } catch (e) { } if (S.master) ramp(S.master.gain, v ? 0.55 : 0, 0.3); };
S.blip = function (k) { if (!S.ctx || !S.on) return; const c = S.ctx, t = c.currentTime, d = S.master;
  if (k === 'pop') { tone(520, t, 0.09, 'triangle', 0.18, d); tone(780, t + 0.06, 0.1, 'triangle', 0.14, d); }
  else if (k === 'coin') { tone(988, t, 0.08, 'square', 0.1, d); tone(1319, t + 0.07, 0.18, 'square', 0.1, d); }
  else if (k === 'plant') { burst(t, 0.12, 'lowpass', 600, 200, 0.2); tone(300, t, 0.08, 'sine', 0.12, d); }
  else if (k === 'water') { burst(t, 0.35, 'bandpass', 2500, 900, 0.14); tone(700, t + 0.05, 0.12, 'sine', 0.06, d); }
  else if (k === 'cast') { burst(t, 0.25, 'highpass', 800, 3000, 0.12); }
  else if (k === 'bite') { tone(880, t, 0.1, 'square', 0.12, d); tone(880, t + 0.14, 0.1, 'square', 0.12, d); }
  else if (k === 'gold' || k === 'fest') { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.1, 0.2, 'triangle', 0.16, d)); }
  else if (k === 'bell') { tone(660, t, 0.6, 'sine', 0.14, d); tone(990, t + 0.02, 0.5, 'sine', 0.08, d); }
  else if (k === 'no') { tone(220, t, 0.14, 'sawtooth', 0.08, d); }
  else if (k === 'step') { burst(t, 0.05, 'lowpass', 400, 200, 0.05); } };
S.dayMood = function (tod) { S.mood(tod < 0.1 ? 'dawn' : tod < 0.62 ? 'dawn' : tod < 0.78 ? 'dusk' : 'night'); };
root.SFX = S;
})(window);
