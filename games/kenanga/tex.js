// Tekstur prosedural untuk Wisma Kenanga (digambar di canvas, tanpa berkas gambar)
import * as THREE from 'three';

let seed = 20261210;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const reseed = (s) => { seed = s | 0 || 1; };
const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, (v * k) | 0)); return 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };
export const shade = sh;

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (repeat) t.repeat.set(repeat[0], repeat[1]); return t;
}
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
// salinan dengan pengulangan lain (berbagi gambar)
export function rep(t, x, y) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; }

export const T = {
  wood(base, rows) { return memo('wood' + base + rows, () => canvasTex(512, 512, (g, w, h) => {
    rows = rows || 8; const ph = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * 220;
      while (x < w) {
        const len = 170 + rnd() * 230; g.fillStyle = sh(base, 0.8 + rnd() * 0.4); g.fillRect(x, r * ph, len, ph);
        for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(0,0,0,' + (0.05 + rnd() * 0.09) + ')'; g.lineWidth = 1; const yy = r * ph + rnd() * ph; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * 0.3, yy + rnd() * 5 - 2.5, x + len * 0.6, yy + rnd() * 5 - 2.5, x + len, yy + rnd() * 4 - 2); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, r * ph, 2, ph); x += len;
      }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, r * ph, w, 2);
    }
    g.fillStyle = 'rgba(255,230,180,.05)'; g.fillRect(0, 0, w, h);
  })); },
  tiles(c1, c2, n) { return memo('tiles' + c1 + c2 + n, () => canvasTex(512, 512, (g, w, h) => {
    n = n || 8; const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = sh((i + j) % 2 ? c1 : c2, 0.94 + rnd() * 0.12); g.fillRect(i * s, j * s, s, s); }
    for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(0,0,0,' + rnd() * 0.07 + ')'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = 'rgba(30,24,18,.7)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  })); },
  // kertas dinding motif damask
  damask(base, ink, stripe) { return memo('dam' + base + ink + stripe, () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (stripe) { for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, 0, 14, h); } }
    g.fillStyle = ink; g.globalAlpha = 0.55;
    [[64, 64], [192, 192], [64, 192], [192, 64]].forEach((p, i) => { const x = p[0], y = p[1]; g.save(); g.translate(x, y); g.scale(i < 2 ? 1 : 0.7, i < 2 ? 1 : 0.7);
      g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(18, -14, 18, 14, 0, 30); g.bezierCurveTo(-18, 14, -18, -14, 0, -30); g.fill();
      g.beginPath(); g.ellipse(0, 0, 6, 6, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -12, 26, 0); g.quadraticCurveTo(0, 12, -26, 0); g.fill(); g.restore(); });
    g.globalAlpha = 1;
    for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(0,0,0,' + rnd() * 0.05 + ')'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.fillStyle = 'rgba(20,10,0,.12)'; g.fillRect(0, 0, w, h);
  })); },
  panel(base) { return memo('pan' + base, () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = sh(base, 0.95); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(0,0,0,' + (0.04 + rnd() * 0.06) + ')'; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); g.lineTo(x + rnd() * 6 - 3, h); g.stroke(); }
    [[16, 16], [136, 16]].forEach((p) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(p[0] - 2, p[1] - 2, 108, 224); g.fillStyle = sh(base, 1.12); g.fillRect(p[0], p[1], 104, 220); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(p[0] + 12, p[1] + 12, 80, 196); g.strokeStyle = 'rgba(255,220,160,.2)'; g.lineWidth = 2; g.strokeRect(p[0] + 10, p[1] + 10, 80, 196); });
  })); },
  plaster(base) { return memo('pl' + base, () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '0,0,0,' : '255,255,255,') + rnd() * 0.06 + ')'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  })); },
  brick(base) { return memo('br' + base, () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); const bh = 32;
    for (let r = 0; r < 8; r++) { const off = r % 2 ? 32 : 0; for (let x = -64 + off; x < w; x += 64) { g.fillStyle = sh(base, 0.75 + rnd() * 0.5); g.fillRect(x + 2, r * bh + 2, 60, bh - 4); } }
  })); },
  rug(bg, c1, c2) { return memo('rug' + bg + c1 + c2, () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const band = (i, col, wd) => { g.strokeStyle = col; g.lineWidth = wd; g.strokeRect(i, i, w - 2 * i, h - 2 * i); };
    band(10, c2, 14); band(34, c1, 6); band(52, c2, 4);
    g.fillStyle = c1; for (let i = 70; i < w - 70; i += 36) { g.fillRect(i, 20, 18, 10); g.fillRect(i, h - 30, 18, 10); g.fillRect(20, i, 10, 18); g.fillRect(w - 30, i, 10, 18); }
    g.save(); g.translate(w / 2, h / 2);
    for (let k = 3; k >= 0; k--) { g.fillStyle = k % 2 ? c2 : c1; g.beginPath(); const R = 40 + k * 38; g.moveTo(0, -R); g.lineTo(R * 1.35, 0); g.lineTo(0, R); g.lineTo(-R * 1.35, 0); g.closePath(); g.fill(); }
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore();
    for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(0,0,0,' + rnd() * 0.07 + ')'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  })); },
  cobble(base) { return memo('cob' + base, () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#16191c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 22; g.fillStyle = sh(base, 0.6 + rnd() * 0.5); g.beginPath(); g.ellipse(x, y, r, r * (0.7 + rnd() * 0.3), rnd() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.stroke(); }
  })); },
  grass() { return memo('grass', () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#17321d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = 'rgb(' + (20 + rnd() * 30 | 0) + ',' + (60 + rnd() * 60 | 0) + ',' + (28 + rnd() * 24 | 0) + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - 6 - rnd() * 8); g.stroke(); }
  })); },
  marble() { return memo('marble', () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9b5ad'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(70,70,80,' + (0.1 + rnd() * 0.2) + ')'; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * w, y = 0; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd() * 40 - 20; y += 34; g.lineTo(x, y); } g.stroke(); }
  })); },
  velvet(c) { return memo('vel' + c, () => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
  })); },
  batik(base, ink) { return memo('bat' + base + ink, () => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 5; g.globalAlpha = 0.8;
    for (let k = -2; k < 5; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = k * 32 + x * 0.6 + Math.sin(x / 10) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.fillStyle = ink; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 2.4, 0, 7); g.fill(); } g.globalAlpha = 1;
  })); },
  stripes(c1, c2) { return memo('str' + c1 + c2, () => canvasTex(64, 64, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(0, 0, 32, h); })); },
  // sprite api: gradasi radial putih-kuning ke transparan
  glow() { return memo('glow', () => canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,225,150,.75)'); gr.addColorStop(0.6, 'rgba(255,150,50,.22)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })); },
  soft() { return memo('soft', () => canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })); },
  shaft() { return memo('shaft', () => canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.2, 'rgba(0,0,0,0)'); gx.addColorStop(0.8, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); })); },
  winLight() { return memo('winlight', () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; [[6, 6], [68, 6], [6, 68], [68, 68]].forEach((p) => g.fillRect(p[0], p[1], 54, 54)); })); },
  // kaca jendela: langit malam + titik air hujan
  glass() { return memo('glass', () => canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2650'); gr.addColorStop(1, '#2d3d6e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(190,215,255,.4)'; g.lineWidth = 1.5; for (let i = 0; i < 38; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 18 + rnd() * 26); g.stroke(); }
    g.fillStyle = 'rgba(210,225,255,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 0, 7); g.fill(); }
  })); },
  web() { return memo('web', () => canvasTex(128, 128, (g, w, h) => {
    g.strokeStyle = 'rgba(235,235,245,.7)'; g.lineWidth = 1; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a * 0.31) * 190, Math.sin(a * 0.31) * 190); g.stroke(); }
    for (let r = 20; r < 170; r += 22) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI / 2); g.stroke(); }
  })); },
  // lukisan: potret tua, lanskap, abstrak
  painting(kind, s) { return memo('paint' + kind + s, () => canvasTex(128, 160, (g, w, h) => {
    const r = (a, b) => a + rnd() * (b - a);
    if (kind === 'portrait') {
      const gr = g.createRadialGradient(64, 60, 10, 64, 80, 110); gr.addColorStop(0, '#6a5030'); gr.addColorStop(1, '#1c140c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#15110e'; g.beginPath(); g.ellipse(64, 150, 52, 46, 0, 0, 7); g.fill();
      g.fillStyle = '#d6b48e'; g.beginPath(); g.ellipse(64, 62, 21, 27, 0, 0, 7); g.fill();
      g.fillStyle = s === 1 ? '#e8e2d4' : '#2a1d14'; g.beginPath(); g.ellipse(64, 40, 24, 15, 0, Math.PI, 0); g.fill();
      if (s === 1) { g.beginPath(); g.ellipse(64, 84, 18, 16, 0, 0, Math.PI); g.fill(); }
      g.fillStyle = '#2a1d14'; g.fillRect(54, 58, 6, 3); g.fillRect(70, 58, 6, 3); g.fillRect(60, 76, 12, 2.5);
    } else if (kind === 'land') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d7a45a'); gr.addColorStop(0.55, '#7a5a40'); gr.addColorStop(1, '#2a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a2f30'; g.beginPath(); g.moveTo(0, 100); g.lineTo(40, 60); g.lineTo(70, 95); g.lineTo(100, 55); g.lineTo(128, 98); g.lineTo(128, 160); g.lineTo(0, 160); g.fill();
      g.fillStyle = '#f2d89a'; g.beginPath(); g.arc(94, 36, 12, 0, 7); g.fill();
    } else {
      g.fillStyle = '#2a2230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = 'hsl(' + (r(0, 60) | 0) + ',50%,' + (r(30, 60) | 0) + '%)'; g.fillRect(r(0, 90), r(0, 120), r(20, 60), r(16, 50)); }
    }
  })); },
  // dedaunan gelap untuk pohon
  leaf() { return memo('leaf', () => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#14301c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 360; i++) { g.fillStyle = 'hsl(' + (120 + rnd() * 30 | 0) + ',' + (35 + rnd() * 25 | 0) + '%,' + (12 + rnd() * 16 | 0) + '%)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 5, 2.4, rnd() * 3, 0, 7); g.fill(); }
  })); },
  nameTag(text, color) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 72; const g = c.getContext('2d');
    g.font = 'bold 30px Georgia,serif'; const w = Math.min(300, g.measureText(text).width + 34);
    g.fillStyle = 'rgba(10,10,16,.78)'; const x = (320 - w) / 2; g.beginPath(); g.roundRect ? g.roundRect(x, 10, w, 46, 23) : g.rect(x, 10, w, 46); g.fill();
    g.strokeStyle = color || 'rgba(217,171,91,.8)'; g.lineWidth = 3; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f5e6c4'; g.fillText(text, 160, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
};
