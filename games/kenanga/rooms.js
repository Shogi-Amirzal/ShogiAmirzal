// Ruangan Wisma Kenanga: dinding berlubang jendela dan pintu, perabot khas tiap ruangan
import * as THREE from 'three';
import { T, rep, rnd } from './tex.js';
import { buildFigure } from './figs.js';

export const W = 7.3, D = 6.3, WH = 3.4, WT = 0.3;
export const REG = { flames: [], glass: [], steam: [], sway: [], motes: [] };
const mc = {};
export const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.04 }, o || {}))); };
export const MT = (map, o) => new THREE.MeshStandardMaterial(Object.assign({ map: map, roughness: 0.85, metalness: 0.02 }, o || {}));
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function place(m, x, y, z, o) { m.position.set(x || 0, y || 0, z || 0); if (o) { if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.ns) m.castShadow = false; } return m; }
export function box(p, w, h, d, c, x, y, z, o) { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), (o && o.mat) || M(c, o && o.m))); place(m, x, y, z, o); if (o && o.ns) m.castShadow = false; p.add(m); return m; }
export function cyl(p, rt, rb, h, c, x, y, z, o) { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, (o && o.seg) || 16), (o && o.mat) || M(c, o && o.m))); place(m, x, y, z, o); if (o && o.ns) m.castShadow = false; p.add(m); return m; }
export function sph(p, r, c, x, y, z, o) { const m = sh(new THREE.Mesh(new THREE.SphereGeometry(r, (o && o.seg) || 16, 12), (o && o.mat) || M(c, o && o.m))); place(m, x, y, z, o); if (o && o.s) m.scale.set(o.s[0], o.s[1], o.s[2]); if (o && o.ns) m.castShadow = false; p.add(m); return m; }
export function pln(p, w, h, mat, x, y, z, o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); place(m, x, y, z, o); m.receiveShadow = true; p.add(m); return m; }
export function tor(p, R, r, c, x, y, z, o) { const m = sh(new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, (o && o.seg) || 24, (o && o.arc) || Math.PI * 2), (o && o.mat) || M(c, o && o.m))); place(m, x, y, z, o); p.add(m); return m; }
const dirt = (r, g, b) => new THREE.Color(r, g, b);

export function glowSp(g, x, y, z, s, col, flick) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color: col || 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 }));
  sp.position.set(x, y, z); sp.scale.set(s, s, 1); g.add(sp); if (flick !== false) REG.flames.push({ sp: sp, s: s, ph: rnd() * 9 }); return sp;
}
export function candle(g, x, y, z, h) {
  h = h || 0.22; cyl(g, 0.035, 0.04, h, 0xf2ead2, x, y + h / 2, z, { ns: true }); sph(g, 0.03, 0xffd27a, x, y + h + 0.04, z, { s: [0.7, 1.5, 0.7], m: { emissive: 0xffa030, emissiveIntensity: 2.4 }, ns: true });
  glowSp(g, x, y + h + 0.05, z, 0.5);
}
export function lamp(g, x, y, z, col, h) {
  h = h || 0.3; cyl(g, 0.05, 0.1, 0.05, 0xc9a04a, x, y + 0.025, z, { m: { metalness: 0.7, roughness: 0.3 } }); cyl(g, 0.02, 0.02, h * 0.6, 0xc9a04a, x, y + h * 0.35, z, { m: { metalness: 0.7, roughness: 0.3 } });
  cyl(g, 0.1, 0.17, h * 0.55, col || 0xffe0a0, x, y + h * 0.78, z, { m: { emissive: col || 0xffb050, emissiveIntensity: 1.5, transparent: true, opacity: 0.92 }, ns: true }); glowSp(g, x, y + h * 0.8, z, 1.0, col || 0xffc070);
}
export function table(g, x, z, w, d, h, c, o) {
  const top = (o && o.mat) || M(c); box(g, w, 0.1, d, c, x, h, z, { mat: top });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => box(g, 0.1, h, 0.1, 0x2a1a0e, x + s[0] * (w / 2 - 0.12), h / 2, z + s[1] * (d / 2 - 0.12)));
  box(g, w - 0.3, 0.06, d - 0.3, 0x2a1a0e, x, h - 0.14, z);
}
export function chair(g, x, z, ry, c, tall) {
  const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry || 0; g.add(q); c = c || 0x4a2f1b;
  box(q, 0.5, 0.07, 0.5, c, 0, 0.5, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => box(q, 0.06, 0.5, 0.06, 0x2a1a0e, s[0] * 0.21, 0.25, s[1] * 0.21));
  box(q, 0.5, tall ? 0.75 : 0.55, 0.06, c, 0, tall ? 0.95 : 0.82, -0.23); box(q, 0.36, 0.34, 0.03, 0x7a2a30, 0, 0.58 + 0.03, 0.0, { m: { roughness: 0.95 } }); return q;
}
export function armchair(g, x, z, ry, c) {
  const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry || 0; g.add(q); const m = MT(T.velvet(c || '#6a2a2e'), { roughness: 0.9 });
  box(q, 0.8, 0.35, 0.75, 0, 0, 0.3, 0, { mat: m }); box(q, 0.8, 0.8, 0.2, 0, 0, 0.75, -0.3, { mat: m }); box(q, 0.18, 0.28, 0.7, 0, -0.42, 0.62, 0.02, { mat: m }); box(q, 0.18, 0.28, 0.7, 0, 0.42, 0.62, 0.02, { mat: m });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => cyl(q, 0.04, 0.03, 0.14, 0x2a1a0e, s[0] * 0.34, 0.07, s[1] * 0.3)); return q;
}
export function plant(g, x, z, s, pot) {
  s = s || 1; const q = new THREE.Group(); q.position.set(x, 0, z); g.add(q); cyl(q, 0.26 * s, 0.2 * s, 0.4 * s, pot || 0x8a5a2a, 0, 0.2 * s, 0, { m: { metalness: 0.3, roughness: 0.5 } });
  const lm = M(0x2c6a3a, { roughness: 0.7 }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const l = sph(q, 0.32 * s, 0, Math.cos(a) * 0.16 * s, 0.75 * s, Math.sin(a) * 0.16 * s, { mat: i % 2 ? lm : M(0x37803f, { roughness: 0.7 }), s: [0.28, 1.6, 0.12] }); l.rotation.y = -a; l.rotation.z = 0.55; l.rotation.order = 'YXZ'; }
  q.userData.sway = rnd() * 6; REG.sway.push(q); return q;
}
export function frame(g, x, y, z, w, h, tex, ry) {
  const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry || 0; g.add(q); const gold = M(0xb88a3a, { metalness: 0.6, roughness: 0.35 });
  box(q, w + 0.16, 0.08, 0.08, 0, 0, h / 2 + 0.04, 0, { mat: gold }); box(q, w + 0.16, 0.08, 0.08, 0, 0, -h / 2 - 0.04, 0, { mat: gold }); box(q, 0.08, h, 0.08, 0, -w / 2 - 0.04, 0, 0, { mat: gold }); box(q, 0.08, h, 0.08, 0, w / 2 + 0.04, 0, 0, { mat: gold });
  pln(q, w, h, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 0, 0, 0.0); return q;
}
export function books(g, x, y, z, len, h, d) {
  const n = Math.ceil(len / 0.06); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), n); const o = new THREE.Object3D(); const cols = [0x7a2a2a, 0x2a4a6a, 0x3a6a3a, 0xc9a04a, 0x5a3a6a, 0x8a5a2a, 0xd8d0b8, 0x2a2a30, 0x9a4a2a]; let cx = x - len / 2, k = 0;
  for (; k < n; k++) { const w = 0.045 + rnd() * 0.055; if (cx + w > x + len / 2) break; const hh = h * (0.68 + rnd() * 0.32); o.position.set(cx + w / 2, y + hh / 2, z); o.scale.set(w, hh, d * (0.78 + rnd() * 0.22)); o.rotation.z = rnd() < 0.05 ? 0.22 : 0; o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, dirt(0, 0, 0).setHex(cols[(rnd() * cols.length) | 0])); cx += w + 0.004; }
  m.count = k; m.castShadow = true; g.add(m); return m;
}
export function shelf(g, x, z, w, h, ry, rows) {
  const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry || 0; g.add(q); const wd = M(0x4a2f18, { roughness: 0.7 }); const d = 0.5; rows = rows || 5;
  box(q, 0.1, h, d, 0, -w / 2 + 0.05, h / 2, 0, { mat: wd }); box(q, 0.1, h, d, 0, w / 2 - 0.05, h / 2, 0, { mat: wd }); box(q, w, h, 0.05, 0x2a1a0c, 0, h / 2, -d / 2 + 0.03);
  box(q, w + 0.1, 0.14, d + 0.08, 0, 0, h + 0.07, 0, { mat: wd }); const gap = (h - 0.2) / rows;
  for (let r = 0; r < rows; r++) { const y = 0.1 + r * gap; box(q, w, 0.05, d, 0, 0, y, 0, { mat: wd }); books(q, 0, y + 0.025, -0.02, w - 0.2, gap - 0.12, d - 0.14); }
  return q;
}
function cobweb(g, x, y, z, s, ry) { const m = new THREE.MeshBasicMaterial({ map: T.web(), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.7 }); const p = pln(g, s, s, m, x, y, z, { ry: ry || 0 }); p.castShadow = false; return p; }
function floorBox(g, tex, rx, rz, w, d) { const f = new THREE.Mesh(new THREE.BoxGeometry(w || W, 0.3, d || D), MT(rep(tex, rx, rz), { roughness: 0.7 })); f.position.y = -0.15; f.receiveShadow = true; g.add(f); return f; }
function rug(g, tex, w, d, x, z, ry) { const p = pln(g, w, d, MT(tex, { roughness: 1 }), x || 0, 0.015, z || 0, { rx: -Math.PI / 2, ry: ry || 0 }); p.rotation.order = 'YXZ'; p.rotation.y = ry || 0; p.rotation.x = -Math.PI / 2; return p; }
export function contact(g, x, z, w, d) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: T.soft(), transparent: true, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.02, z); g.add(p); return p; }
function moonPatch(g, x, z, w, d, ry) { const p = pln(g, w, d, new THREE.MeshBasicMaterial({ map: T.winLight(), color: 0x7f9cd8, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }), x, 0.025, z, { rx: -Math.PI / 2 }); p.rotation.z = ry || 0; p.castShadow = false; p.receiveShadow = false; return p; }

// ================= dinding =================
// pos/ry: pos adalah titik muka dalam sisi A (menghadap +z lokal). holes: x relatif ke tengah dinding.
export function wall(parent, o) {
  const L = o.L, H = o.H || WH; const grp = new THREE.Group(); grp.position.set(o.x, o.y || 0, o.z); grp.rotation.y = o.ry || 0; parent.add(grp);
  const holes = (o.holes || []).map((h) => Object.assign({ y: 0, k: 'win' }, h)); holes.forEach((h) => { if (h.k !== 'win') { h.y = 0; h.h = h.h || 2.3; } });
  const mk = (dep, mir) => { const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.closePath();
    holes.forEach((h) => { const x = mir ? -h.x : h.x, y0 = Math.max(h.y, 0.01), p = new THREE.Path(); p.moveTo(x - h.w / 2, y0); p.lineTo(x - h.w / 2, y0 + h.h); p.lineTo(x + h.w / 2, y0 + h.h); p.lineTo(x + h.w / 2, y0); p.closePath(); s.holes.push(p); });
    return new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: false }); };
  const core = mk(WT, false); core.translate(0, 0, -WT); const cm = sh(new THREE.Mesh(core, MT(rep(o.core || T.plaster('#6e6252'), 0.4, 0.4), { roughness: 0.95 }))); grp.add(cm);
  const face = (sd, spec) => { if (!spec) return; const g2 = new THREE.Group(); grp.add(g2); if (sd < 0) { g2.position.z = -WT; g2.rotation.y = Math.PI; }
    const dm = sh(new THREE.Mesh(mk(0.03, sd < 0), MT(rep(spec.tex, spec.tile ? 1 / spec.tile : 0.42, spec.tile ? 1 / spec.tile : 0.42), { roughness: 0.9 }))); g2.add(dm); g2.userData.face = true;
    // lantai ke atas: wainscot, plint, mahkota
    const doors = holes.filter((h) => h.k !== 'win').map((h) => [h.x - h.w / 2, h.x + h.w / 2]).sort((a, b) => a[0] - b[0]);
    const segs = []; let cur = -L / 2; doors.forEach((d) => { if (d[0] > cur) segs.push([cur, d[0]]); cur = d[1]; }); if (cur < L / 2) segs.push([cur, L / 2]);
    const mx = (a) => (sd < 0 ? -a : a);
    segs.forEach((s) => { const w = s[1] - s[0], cx = mx((s[0] + s[1]) / 2);
      if (spec.wain) { box(g2, w, spec.wh || 1.05, 0.05, 0, cx, (spec.wh || 1.05) / 2, 0.055, { mat: MT(rep(T.panel(spec.wain), w / 1.2, 1), { roughness: 0.7 }) }); box(g2, w, 0.07, 0.1, 0, cx, (spec.wh || 1.05) + 0.02, 0.06, { mat: M(shd(spec.wain, 1.2)) }); }
      box(g2, w, 0.16, 0.07, 0, cx, 0.08, 0.07, { mat: M(shd(spec.base || spec.wain || '#2a1a0e', 0.8)) }); });
    box(g2, L, 0.12, 0.12, 0, 0, H - 0.06, 0.07, { mat: M(shd(spec.wain || '#3a2414', 1.0)) });
    holes.forEach((h) => { const x = mx(h.x), y0 = Math.max(h.y, 0.01), fm = M(spec.trim || 0x3a2414, { roughness: 0.6 }), bw = 0.1;
      box(g2, h.w + 0.2, bw, 0.08, 0, x, y0 + h.h + bw / 2, 0.07, { mat: fm }); box(g2, bw, h.h, 0.08, 0, x - h.w / 2 - bw / 2, y0 + h.h / 2, 0.07, { mat: fm }); box(g2, bw, h.h, 0.08, 0, x + h.w / 2 + bw / 2, y0 + h.h / 2, 0.07, { mat: fm });
      if (h.k === 'win') {
        box(g2, h.w + 0.3, 0.07, 0.16, 0, x, y0 - 0.035, 0.1, { mat: fm });
        if (spec.curt && h.curt !== false) { const cm2 = MT(T.velvet(spec.curt), { roughness: 0.95 }); [-1, 1].forEach((s2) => box(g2, 0.42, h.h + 0.5, 0.12, 0, x + s2 * (h.w / 2 + 0.22), y0 + h.h / 2 - 0.05, 0.12, { mat: cm2, ry: 0 })); box(g2, h.w + 1.1, 0.26, 0.14, 0, x, y0 + h.h + 0.28, 0.12, { mat: cm2 }); cyl(g2, 0.025, 0.025, h.w + 1.3, 0xb88a3a, x, y0 + h.h + 0.46, 0.14, { rz: Math.PI / 2, m: { metalness: 0.7, roughness: 0.3 } }); }
      } else if (h.k === 'door' && spec.leaf !== false) {
        const pv = new THREE.Group(); pv.position.set(x - (sd < 0 ? -1 : 1) * 0 + (-h.w / 2), 0, 0.06); g2.add(pv); pv.rotation.y = -(h.open === undefined ? 1.45 : h.open);
        box(pv, h.w * 0.94, 2.2, 0.07, 0, h.w * 0.47, 1.1, 0, { mat: MT(rep(T.panel(spec.leafc || '#4a2f1b'), 0.8, 1.2), { roughness: 0.6 }) }); sph(pv, 0.045, 0xd9ab5b, h.w * 0.86, 1.05, 0.07, { m: { metalness: 0.8, roughness: 0.25 } });
      }
    });
  };
  face(1, o.a); face(-1, o.b);
  holes.forEach((h) => { const y0 = Math.max(h.y, 0.01);
    if (h.k === 'win') {
      const gm = new THREE.MeshBasicMaterial({ map: rep(T.glass(), h.w / 1.2, h.h / 1.6), color: 0xffffff }); gm.userData = { base: new THREE.Color(0xffffff) }; const gp = new THREE.Mesh(new THREE.PlaneGeometry(h.w, h.h), gm); gp.position.set(h.x, y0 + h.h / 2, -WT / 2); grp.add(gp); REG.glass.push(gm);
      box(grp, 0.05, h.h, 0.05, 0x20140c, h.x, y0 + h.h / 2, -WT / 2 + 0.02); box(grp, h.w, 0.05, 0.05, 0x20140c, h.x, y0 + h.h / 2, -WT / 2 + 0.02);
    } else box(grp, h.w, 2.3, 0.05, 0x040405, h.x, 1.15, -WT / 2, { ns: true });
  });
  return grp;
}
const shd = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, (v * k) | 0)); return (f(n >> 16 & 255) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255); };

// kolom sudut/pilaster di sisi dalam
function pilaster(g, x, z) { box(g, 0.3, WH, 0.3, 0x3a2a1c, x, WH / 2, z, { m: { roughness: 0.7 } }); box(g, 0.4, 0.16, 0.4, 0x2a1c10, x, 0.08, z); box(g, 0.4, 0.14, 0.4, 0x2a1c10, x, WH - 0.07, z); }

// ================= Aula Utama =================
export function mkAula(g, bk, st) {
  floorBox(g, T.wood('#4a2f1d'), 3.2, 2.8);
  rug(g, T.rug('#5a1822', '#d9ab5b', '#8a2a34'), 4.8, 3.2, 0, 0.9);
  // perapian
  const st0 = M(0x6b645a, { roughness: 0.9 }); box(bk, 2.9, 1.7, 0.6, 0, 0, 0.85, -D / 2 + 0.3, { mat: st0 }); box(bk, 1.5, 1.1, 0.5, 0x0a0706, 0, 0.62, -D / 2 + 0.4, { ns: true }); box(bk, 3.3, 0.14, 0.85, 0x3a2414, 0, 1.78, -D / 2 + 0.42);
  [-0.55, 0.55].forEach((x) => box(bk, 0.14, 0.12, 0.4, 0x15110d, x, 0.07, -D / 2 + 0.45)); [-0.2, 0.15].forEach((x, i) => cyl(bk, 0.09, 0.09, 1.0, 0x3a2414, x, 0.17 + i * 0.12, -D / 2 + 0.48, { rz: Math.PI / 2 + i * 0.4, m: { emissive: 0x802000, emissiveIntensity: 0.8 } }));
  [-0.45, 0, 0.42].forEach((x, i) => { sph(bk, 0.22, 0xff8a2a, x, 0.5 + (i === 1 ? 0.12 : 0), -D / 2 + 0.5, { s: [0.8, 1.7, 0.6], m: { emissive: 0xff6a10, emissiveIntensity: 2.6, transparent: true, opacity: 0.92 }, ns: true }); });
  glowSp(bk, 0, 0.7, -D / 2 + 0.75, 2.6, 0xff8a30); st.fireLight = glowSp(bk, 0, 0.6, -D / 2 + 0.9, 3.6, 0xff6a20);
  frame(bk, 0, 2.55, -D / 2 + 0.04, 1.0, 1.3, T.painting('portrait', 1)); [-1.2, 1.2].forEach((x) => candle(bk, x, 1.85, -D / 2 + 0.4, 0.3)); cyl(bk, 0.16, 0.12, 0.18, 0xc9a04a, 0, 1.94, -D / 2 + 0.42, { m: { metalness: 0.7, roughness: 0.3 } });
  // jam kakek
  const cl = new THREE.Group(); cl.position.set(-3.1, 0, -2.5); bk.add(cl); box(cl, 0.75, 2.3, 0.5, 0x3a2512, 0, 1.15, 0); box(cl, 0.9, 0.2, 0.62, 0x2a190c, 0, 2.4, 0); cyl(cl, 0.24, 0.24, 0.06, 0xf0e6c8, 0, 1.9, 0.27, { rx: Math.PI / 2 }); box(cl, 0.34, 0.8, 0.05, 0x241508, 0, 0.9, 0.27); cyl(cl, 0.1, 0.1, 0.03, 0xd9ab5b, 0, 0.7, 0.3, { rx: Math.PI / 2, m: { metalness: 0.8 } });
  // meja panjang dan kursi Eyang
  const tbl = MT(rep(T.wood('#3a2414'), 1, 1)); table(g, 0, -0.9, 3.4, 1.1, 0.86, 0, { mat: tbl }); box(g, 2.4, 0.01, 0.5, 0x7a1f1f, 0, 0.925, -0.9);
  [-1.1, 0, 1.1].forEach((x) => { chair(g, x, -1.85 + 0.0, 0, 0x4a2f1b); chair(g, x, 0.1, Math.PI, 0x4a2f1b); });
  const th = new THREE.Group(); th.position.set(0, 0, -2.15); g.add(th); const vm = MT(T.velvet('#6a1822'), { roughness: 0.9 });
  box(th, 0.95, 0.4, 0.85, 0, 0, 0.38, 0, { mat: vm }); box(th, 0.95, 1.5, 0.2, 0, 0, 1.0, -0.42, { mat: vm }); box(th, 0.2, 0.34, 0.8, 0, -0.52, 0.7, 0, { mat: vm }); box(th, 0.2, 0.34, 0.8, 0, 0.52, 0.7, 0, { mat: vm }); sph(th, 0.1, 0xd9ab5b, 0, 1.78, -0.42, { m: { metalness: 0.7 } });
  const ey = buildFigure(100); ey.position.set(0, 0.26, -2.08); ey.rotation.y = 0; g.add(ey); st.eyang = ey; box(g, 0.9, 0.07, 0.7, 0xece8dc, 0, 0.62, -1.72, { ns: false });
  // di atas meja
  [-1, 0, 1].forEach((i) => candle(g, i * 0.34, 0.91, -0.9, 0.34)); box(g, 0.5, 0.03, 0.34, 0x4a3a2a, 0, 0.91, -0.9); cyl(g, 0.12, 0.12, 0.05, 0xc9a04a, 0, 0.93, -0.9, { m: { metalness: 0.7 } });
  box(g, 0.5, 0.02, 0.36, 0xede3c6, -1.15, 0.92, -0.75, { ry: 0.3 }); cyl(g, 0.012, 0.012, 0.4, 0x8a1f1f, -1.15, 0.94, -0.75, { rz: Math.PI / 2 });
  cyl(g, 0.07, 0.07, 0.1, 0xf0f0f4, 1.1, 0.96, -0.95, { m: { roughness: 0.2 } }); cyl(g, 0.07, 0.07, 0.1, 0xf0f0f4, 1.4, 0.9, -0.7, { rz: 1.4, m: { roughness: 0.2 } }); cyl(g, 0.22, 0.22, 0.015, 0x5a2a1a, 1.55, 0.93, -0.62, { ns: true });
  // lemari rendah dan tanaman
  box(bk, 2.0, 1.0, 0.6, 0x3a2414, 2.3, 0.5, -D / 2 + 0.34); box(bk, 2.1, 0.06, 0.65, 0x2a1a0e, 2.3, 1.03, -D / 2 + 0.34); cyl(bk, 0.1, 0.12, 0.34, 0x2a6a8a, 1.8, 1.23, -D / 2 + 0.3, { m: { roughness: 0.15, transparent: true, opacity: 0.85 } }); lamp(bk, 2.7, 1.06, -D / 2 + 0.34, 0xffe0a0, 0.45);
  armchair(g, -2.8, 0.1, Math.PI / 2 - 0.15, '#2a3a5a'); armchair(g, 2.8, 0.1, -Math.PI / 2 + 0.15, '#2a3a5a'); box(g, 0.5, 0.5, 0.5, 0x3a2414, -2.9, 0.25, 1.0, { ns: true }); plant(bk, -3.1, -2.1, 1.1, 0x4a5a6a); plant(bk, 3.0, -D / 2 + 1.1, 1.0, 0x4a5a6a);
  // lampu gantung
  const ch = new THREE.Group(); ch.position.set(0, 3.05, 0.4); g.add(ch); cyl(ch, 0.015, 0.015, 0.7, 0x222222, 0, 0.55, 0); tor(ch, 0.62, 0.035, 0xc9a04a, 0, 0, 0, { rx: Math.PI / 2, m: { metalness: 0.8, roughness: 0.3 } }); tor(ch, 0.34, 0.025, 0xc9a04a, 0, -0.1, 0, { rx: Math.PI / 2, m: { metalness: 0.8, roughness: 0.3 } });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; candle(ch, Math.cos(a) * 0.62, 0.0, Math.sin(a) * 0.62, 0.16); }
  // cahaya bulan dan jaring laba-laba
  moonPatch(g, -2.3, 0.1, 1.6, 1.6, 0.4); moonPatch(g, 2.3, -0.4, 1.5, 1.5, -0.3);
  contact(g, 0, -0.9, 4.2, 1.8); contact(g, 0, -2.1, 1.6, 1.2);
}

// ================= Perpustakaan =================
export function mkPerpus(g, bk, st) {
  floorBox(g, T.wood('#5a3a22'), 3.2, 2.8);
  rug(g, T.rug('#16352a', '#c9a04a', '#26523f'), 3.6, 2.6, 0.3, 0.2);
  [-2.2, 0, 2.2].forEach((x) => shelf(bk, x, -D / 2 + 0.28, 2.0, 3.05, 0, 6));
  // tangga pustaka beroda
  const lad = new THREE.Group(); lad.position.set(1.05, 0, -D / 2 + 0.7); lad.rotation.x = 0.2; bk.add(lad); [-0.3, 0.3].forEach((x) => box(lad, 0.06, 2.6, 0.06, 0x6a4a2a, x, 1.3, 0)); for (let i = 0; i < 7; i++) box(lad, 0.6, 0.04, 0.12, 0x6a4a2a, 0, 0.35 + i * 0.36, 0);
  shelf(g, -W / 2 + 0.28, -0.5, 2.6, 2.8, Math.PI / 2, 5);
  // meja baca
  const dsk = new THREE.Group(); g.add(dsk); table(dsk, 0.7, -0.5, 2.2, 1.0, 0.8, 0x4a2f18); box(dsk, 1.9, 0.02, 0.8, 0x1f4a35, 0.7, 0.865, -0.5); lamp(dsk, 0.1, 0.86, -0.7, 0x4fd68a, 0.5); box(dsk, 0.42, 0.04, 0.3, 0xf0e6c8, 0.9, 0.88, -0.4, { ry: 0.2 }); box(dsk, 0.34, 0.05, 0.24, 0x6a2a2a, 1.35, 0.9, -0.6, { ry: -0.3 }); box(dsk, 0.34, 0.05, 0.24, 0x2a4a6a, 1.35, 0.95, -0.6, { ry: 0.1 }); cyl(dsk, 0.05, 0.06, 0.09, 0x1a1a1a, 0.5, 0.92, -0.2); cyl(dsk, 0.008, 0.008, 0.32, 0xece6d6, 0.52, 1.1, -0.2, { rz: 0.3 });
  box(dsk, 0.5, 0.01, 0.35, 0xede3c6, 0.4, 0.875, -0.35, { ry: -0.5 }); box(dsk, 0.5, 0.01, 0.35, 0xe3d9bc, 0.45, 0.885, -0.33, { ry: 0.2 });
  chair(g, 0.7, -1.35, 0, 0x3a2a1a, true); chair(g, 0.1, 0.35, Math.PI + 0.3, 0x3a2a1a);
  armchair(g, 2.8, -1.4, -Math.PI / 2 + 0.2, '#6a3a22'); box(g, 0.5, 0.5, 0.5, 0x3a2a1a, 2.8, 0.25, -0.5, { ns: true }); candle(g, 2.8, 0.5, -0.5, 0.2);
  // bola dunia dan patung dada
  const gl = new THREE.Group(); gl.position.set(-2.55, 0, -2.2); g.add(gl); cyl(gl, 0.05, 0.12, 0.8, 0x2a1a10, 0, 0.4, 0); tor(gl, 0.4, 0.03, 0xc9a04a, 0, 1.0, 0, { ry: Math.PI / 2, m: { metalness: 0.7 } }); sph(gl, 0.34, 0x3a6a8a, 0, 1.0, 0, { m: { metalness: 0.2, roughness: 0.4 } });
  cyl(g, 0.18, 0.22, 0.9, 0x8a8a84, 3.05, 0.45, -2.5, { m: { roughness: 0.9 } }); sph(g, 0.18, 0xb8b4aa, 3.05, 1.1, -2.5, { s: [0.9, 1.15, 0.9] });
  // tumpukan berkas
  [0, 1, 2].forEach((i) => box(g, 0.6, 0.35, 0.45, 0xb89a6a, -2.8 + (i % 2) * 0.1, 0.18 + i * 0.35, 1.9, { ry: i * 0.3 })); box(g, 0.5, 0.012, 0.36, 0xede3c6, -2.2, 0.02, 2.2, { ry: 0.5, ns: true }); box(g, 0.5, 0.012, 0.36, 0xede3c6, -2.0, 0.03, 2.4, { ry: -0.3, ns: true });
  cobweb(g, -W / 2 + 0.4, WH - 0.4, -D / 2 + 0.4, 0.8, Math.PI / 4); moonPatch(g, -1.6, 0.6, 1.4, 1.2, 0.2);
  plant(g, 3.1, 2.8, 0.9, 0x6a4a2a); contact(g, 0.7, -0.5, 2.6, 1.6);
  const pl = new THREE.Group(); pl.position.set(0.7, 2.6, -0.5); g.add(pl); cyl(pl, 0.01, 0.01, 1.4, 0x222222, 0, 0.7, 0); cyl(pl, 0.1, 0.3, 0.28, 0x2f8f5a, 0, 0, 0, { m: { emissive: 0x2f8f5a, emissiveIntensity: 0.9, transparent: true, opacity: 0.9 }, ns: true }); glowSp(pl, 0, -0.1, 0, 1.4, 0xa8ffcf);
}

// ================= Dapur =================
export function mkDapur(g, bk, st) {
  floorBox(g, T.tiles('#e2dccb', '#2c2c2c', 8), 2.4, 2.1);
  const wd = M(0x6a4a2a, { roughness: 0.75 }); const cab = M(0x4a5a5a, { roughness: 0.75 });
  box(bk, 3.1, 0.9, 0.7, 0, -2.0, 0.45, -D / 2 + 0.38, { mat: cab }); box(bk, 3.2, 0.07, 0.78, 0x8a5a30, -2.0, 0.93, -D / 2 + 0.38);
  box(bk, 0.9, 0.18, 0.5, 0x1a1e22, -2.3, 0.93, -D / 2 + 0.4, { m: { metalness: 0.6 } }); cyl(bk, 0.015, 0.015, 0.34, 0xcdd0d4, -2.3, 1.12, -D / 2 + 0.2, { m: { metalness: 0.9, roughness: 0.2 } }); box(bk, 0.14, 0.02, 0.02, 0xcdd0d4, -2.23, 1.29, -D / 2 + 0.2);
  [-2.6, -1.7].forEach((x, i) => { box(bk, 0.7, 0.55, 0.02, 0x3a4a4a, x, 0.45, -D / 2 + 0.74); box(bk, 0.08, 0.02, 0.02, 0xd9ab5b, x + 0.25, 0.5, -D / 2 + 0.76); });
  // kompor tungku dan cerobong
  box(bk, 1.3, 1.0, 0.85, 0x16181c, 0.6, 0.5, -D / 2 + 0.45, { m: { metalness: 0.4, roughness: 0.5 } }); box(bk, 0.8, 0.45, 0.04, 0x2a2e34, 0.6, 0.4, -D / 2 + 0.9); box(bk, 0.5, 0.2, 0.02, 0xff6a20, 0.6, 0.4, -D / 2 + 0.92, { m: { emissive: 0xff5a10, emissiveIntensity: 1.8 }, ns: true });
  [-0.35, 0.35].forEach((x) => { cyl(bk, 0.2, 0.2, 0.03, 0x0a0a0c, 0.6 + x, 1.02, -D / 2 + 0.5); }); glowSp(bk, 0.6, 0.45, -D / 2 + 1.0, 1.6, 0xff7a30);
  cyl(bk, 0.3, 0.2, 0.3, 0x9a9aa2, 0.4, 1.2, -D / 2 + 0.5, { m: { metalness: 0.8, roughness: 0.3 } }); cyl(bk, 0.04, 0.04, 0.12, 0x222428, 0.4, 1.4, -D / 2 + 0.5); const sm = (x, z) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.soft(), color: 0xe8e8f0, transparent: true, opacity: 0.35, depthWrite: false })); sp.scale.set(0.4, 0.4, 1); g.add(sp); REG.steam.push({ sp: sp, x: x, z: z, y0: 1.4, t: rnd() * 3, mx: 1.4 }); }; sm(0.4, -D / 2 + 0.6); sm(0.4, -D / 2 + 0.6);
  box(bk, 1.6, 0.5, 0.45, 0x5a4a3a, 0.6, 2.4, -D / 2 + 0.3, { m: { roughness: 0.8 } }); cyl(bk, 0.25, 0.55, 1.1, 0x7a6a5a, 0.6, 2.95, -D / 2 + 0.28);
  // rak panci
  cyl(bk, 0.02, 0.02, 3.0, 0x222428, 1.9, 2.5, -D / 2 + 0.32, { rz: Math.PI / 2 }); for (let i = 0; i < 6; i++) { const x = 0.7 + i * 0.5; const r = 0.1 + rnd() * 0.08; cyl(bk, r, r * 0.9, r * 1.1, 0xb8733a, x + 0.9, 2.28 - r * 0.5, -D / 2 + 0.32, { m: { metalness: 0.85, roughness: 0.3 } }); cyl(bk, 0.01, 0.01, 0.2, 0x222428, x + 0.9, 2.42, -D / 2 + 0.32); }
  box(bk, 2.6, 0.06, 0.34, 0x5a3b1f, -2.0, 1.9, -D / 2 + 0.2); for (let i = 0; i < 6; i++) cyl(bk, 0.07, 0.07, 0.16, [0xd8d0b8, 0x7a9a6a, 0xb8733a, 0x5a7a9a, 0xd8c8a8, 0x9a5a4a][i], -3.0 + i * 0.35, 2.01, -D / 2 + 0.2, { m: { roughness: 0.4 } });
  box(bk, 1.0, 2.2, 0.55, 0x5a3b1f, 3.0, 1.1, -D / 2 + 0.34); [0, 1, 2].forEach((i) => cyl(bk, 0.2, 0.2, 0.02, 0xe8e4da, 3.0, 0.5 + i * 0.5, -D / 2 + 0.6, { rx: Math.PI / 2 })); box(bk, 0.8, 0.9, 0.02, 0x4a2f1b, 3.0, 0.5, -D / 2 + 0.62);
  // meja pulau
  const tb = new THREE.Group(); g.add(tb); table(tb, -0.4, -0.5, 2.3, 0.95, 0.88, 0, { mat: MT(rep(T.wood('#7a5a38'), 1, 1)) });
  cyl(tb, 0.14, 0.16, 0.2, 0xf0e8d6, -0.7, 1.03, -0.5, { m: { roughness: 0.3 } }); cyl(tb, 0.05, 0.08, 0.1, 0xf0e8d6, -0.5, 0.98, -0.3); cyl(tb, 0.06, 0.06, 0.07, 0xf0e8d6, -0.9, 0.97, -0.3); sm(-0.7, -0.5); sm(-0.7, -0.5);
  box(tb, 0.55, 0.04, 0.35, 0x9a7a4a, 0.3, 0.95, -0.45, { ry: 0.2 }); [0xd24a2a, 0x6aa84a, 0xe8b02a].forEach((c, i) => sph(tb, 0.07, c, 0.15 + i * 0.16, 1.01, -0.45 + (i % 2) * 0.06)); box(tb, 0.2, 0.01, 0.02, 0xcdd0d4, 0.55, 0.975, -0.38, { ry: 0.6 });
  tor(tb, 0.2, 0.03, 0x8a6a3a, 1.0, 0.98, -0.5, { rx: Math.PI / 2 }); [-1.4, 0.7].forEach((x) => { cyl(g, 0.2, 0.18, 0.04, 0x6a4a2a, x, 0.52, 0.45); cyl(g, 0.03, 0.03, 0.5, 0x4a3018, x, 0.25, 0.45); });
  cyl(g, 0.4, 0.4, 0.75, 0x7a5a30, -3.1, 0.38, 0.6, { m: { roughness: 0.9 } }); tor(g, 0.4, 0.02, 0x2a2a2a, -3.1, 0.2, 0.6, { rx: Math.PI / 2 }); tor(g, 0.4, 0.02, 0x2a2a2a, -3.1, 0.6, 0.6, { rx: Math.PI / 2 });
  [[3.1, 0.55], [3.35, 1.1]].forEach((s, i) => sph(g, 0.34, 0xb8a47a, s[0] - 0.2, 0.26, s[1] + 0.6 * i, { s: [1, 0.8, 0.9] })); contact(g, -0.4, -0.5, 2.8, 1.5);
  [-1.3, -0.6, 0.1].forEach((x, i) => { cyl(bk, 0.012, 0.012, 0.3, 0x2a2a2a, x, 2.55, -D / 2 + 0.34); sph(bk, 0.07, 0xe8dcc0, x, 2.35, -D / 2 + 0.34, { s: [1, 1.3, 1] }); });
}

// ================= Kamar Eyang =================
export function mkKamar(g, bk, st) {
  floorBox(g, T.wood('#3a2418'), 3.2, 2.8);
  rug(g, T.rug('#1b2a4a', '#cfd6e6', '#41567e'), 3.4, 2.6, 0.5, 0.2);
  const bed = new THREE.Group(); bed.position.set(-1.7, 0, -1.55); g.add(bed); const wd = M(0x4a2a18, { roughness: 0.6 }); const vel = MT(T.velvet('#8f2f3a'), { roughness: 0.9 });
  box(bed, 2.3, 0.4, 3.1, 0, 0, 0.35, 0, { mat: wd }); box(bed, 2.2, 0.3, 3.0, 0xe9e4d8, 0, 0.65, 0, { m: { roughness: 1 } }); box(bed, 2.25, 0.18, 2.0, 0, 0, 0.82, 0.5, { mat: vel }); box(bed, 2.4, 1.9, 0.18, 0, 0, 1.2, -1.55, { mat: wd }); box(bed, 2.4, 0.9, 0.14, 0, 0, 0.7, 1.55, { mat: wd });
  [-0.6, 0.6].forEach((x) => box(bed, 0.75, 0.2, 0.45, 0xf4f0e6, x, 0.9, -1.05, { m: { roughness: 1 } })); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => cyl(bed, 0.07, 0.07, 2.6, 0x3a2012, s[0] * 1.15, 1.3, s[1] * 1.5)); box(bed, 2.4, 0.08, 3.2, 0x3a2012, 0, 2.62, 0); box(bed, 2.2, 0.03, 3.0, 0x8f2f3a, 0, 2.66, 0, { mat: vel });
  [[-1, -1], [1, -1]].forEach((s) => box(bed, 0.3, 1.8, 0.1, 0, s[0] * 1.2, 1.7, s[1] * 1.5 + 0.1, { mat: vel }));
  const ns = new THREE.Group(); ns.position.set(-0.1, 0, -2.7); g.add(ns); box(ns, 0.7, 0.7, 0.5, 0x4a2a18, 0, 0.35, 0); box(ns, 0.78, 0.05, 0.56, 0x2a1a10, 0, 0.72, 0); lamp(ns, 0.1, 0.74, 0, 0xffe0a0, 0.55); cyl(ns, 0.07, 0.05, 0.07, 0xf0f0f4, -0.22, 0.78, 0.05, { m: { roughness: 0.2 } }); [0, 1].forEach((i) => cyl(ns, 0.03, 0.03, 0.1, [0x8a5a2a, 0x2a6a8a][i], -0.18 + i * 0.07, 0.8, -0.12, { m: { transparent: true, opacity: 0.85 } }));
  // lemari pakaian
  const wr = new THREE.Group(); wr.position.set(2.65, 0, -2.55); g.add(wr); const pm = MT(rep(T.panel('#3a2414'), 1, 1.3), { roughness: 0.65 }); box(wr, 1.8, 2.7, 0.8, 0, 0, 1.35, 0, { mat: pm }); box(wr, 1.95, 0.18, 0.9, 0x2a1a0c, 0, 2.75, 0); box(wr, 0.04, 2.3, 0.04, 0x1a1008, 0, 1.3, 0.42); sph(wr, 0.045, 0xd9ab5b, -0.1, 1.3, 0.45, { m: { metalness: 0.8 } }); sph(wr, 0.045, 0xd9ab5b, 0.1, 1.3, 0.45, { m: { metalness: 0.8 } });
  // meja rias dan cermin
  const vn = new THREE.Group(); vn.position.set(3.15, 0, 0.0); vn.rotation.y = -Math.PI / 2; g.add(vn); table(vn, 0, 0, 1.3, 0.55, 0.75, 0x5a3a22); box(vn, 0.9, 1.25, 0.06, 0x3a2412, 0, 1.7, -0.22); pln(vn, 0.78, 1.12, new THREE.MeshBasicMaterial({ color: 0x7e93b4, transparent: true, opacity: 0.85 }), 0, 1.7, -0.185); cyl(vn, 0.05, 0.05, 0.1, 0xd8b0c0, -0.4, 0.85, -0.05, { m: { metalness: 0.4, roughness: 0.2 } }); box(vn, 0.3, 0.03, 0.2, 0xd9ab5b, 0.2, 0.83, 0, { m: { metalness: 0.7 } }); chair(g, 2.5, 0, Math.PI / 2, 0x6a3a40);
  // brankas besi
  const sf = new THREE.Group(); sf.position.set(-3.2, 0, 0.5); sf.rotation.y = Math.PI / 2; g.add(sf); box(sf, 0.75, 0.75, 0.6, 0x2a2e34, 0, 0.38, 0, { m: { metalness: 0.7, roughness: 0.4 } }); cyl(sf, 0.15, 0.15, 0.04, 0xb8bcc2, 0, 0.42, 0.32, { rx: Math.PI / 2, m: { metalness: 0.9, roughness: 0.2 } }); box(sf, 0.04, 0.2, 0.04, 0xd9ab5b, 0.0, 0.42, 0.35);
  // sandal dan tongkat
  box(g, 0.14, 0.05, 0.3, 0x6a4a3a, -0.3, 0.03, -1.4, { ry: 0.3 }); box(g, 0.14, 0.05, 0.3, 0x6a4a3a, -0.08, 0.03, -1.3, { ry: -0.2 });
  frame(bk, -1.7, 2.4, -D / 2 + 0.04, 0.9, 1.1, T.painting('land', 1)); frame(bk, 0.55, 2.6, -D / 2 + 0.04, 0.6, 0.8, T.painting('abs', 2)); cobweb(g, W / 2 - 0.4, WH - 0.4, -D / 2 + 0.4, 0.8, -Math.PI / 4);
  moonPatch(g, 1.6, 0.0, 1.3, 1.3, -0.2); contact(g, -1.7, -1.55, 2.6, 3.4); plant(g, -3.0, 2.8, 0.9, 0x5a4a7a);
}

// ================= Kebun Belakang =================
export function mkKebun(g, bk, st, tall) {
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.3, D), MT(rep(T.grass(), 4, 4), { roughness: 1 })); fl.position.y = -0.15; fl.receiveShadow = true; g.add(fl);
  // jalan setapak batu
  const pth = pln(g, 1.9, D + 0.1, MT(rep(T.cobble('#8a8a86'), 1, 3), { roughness: 0.95 }), 0, 0.012, 0, { rx: -Math.PI / 2 }); pth.castShadow = false;
  [-0.95, 0.95].forEach((x) => box(g, 0.1, 0.1, D, 0x5a5a56, x, 0.04, 0, { ns: true }));
  // kolam
  const pd = new THREE.Group(); pd.position.set(-2.2, 0, -1.2); g.add(pd); cyl(pd, 1.0, 1.05, 0.28, 0x7c7c78, 0, 0.14, 0, { seg: 28, m: { roughness: 0.9 } }); const wtr = cyl(pd, 0.86, 0.86, 0.03, 0x0f2a44, 0, 0.27, 0, { seg: 28, m: { metalness: 0.5, roughness: 0.12, emissive: 0x08203a, emissiveIntensity: 0.5 }, ns: true }); st.pond = wtr;
  for (let i = 0; i < 5; i++) { const a = rnd() * 6.28, r = rnd() * 0.6; cyl(pd, 0.14, 0.14, 0.012, 0x2f7a3a, Math.cos(a) * r, 0.295, Math.sin(a) * r, { ns: true }); }
  cyl(pd, 0.12, 0.16, 0.9, 0x8a8a86, 0, 0.7, 0, { m: { roughness: 0.9 } }); sph(pd, 0.17, 0x9a9a96, 0, 1.2, 0, { m: { roughness: 0.9 } }); sph(pd, 0.28, 0x8a8a86, 0, 0.35, 0, { s: [1, 0.35, 1] });
  // pergola
  const pg = new THREE.Group(); pg.position.set(0, 0, -2.3); tall.add(pg); [[-1.0, -0.5], [1.0, -0.5], [-1.0, 0.5], [1.0, 0.5]].forEach((s) => box(pg, 0.12, 2.3, 0.12, 0xdcd4c4, s[0], 1.15, s[1])); box(pg, 2.4, 0.1, 0.12, 0xdcd4c4, 0, 2.3, -0.5); box(pg, 2.4, 0.1, 0.12, 0xdcd4c4, 0, 2.3, 0.5); for (let i = 0; i < 6; i++) box(pg, 0.08, 0.06, 1.2, 0xdcd4c4, -1.0 + i * 0.4, 2.38, 0);
  for (let i = 0; i < 14; i++) sph(pg, 0.12, 0x1d4a2a, (rnd() - 0.5) * 2.2, 2.2 + rnd() * 0.2, (rnd() - 0.5) * 1.0, { s: [1, 0.7, 1] }); [0xd04a6a, 0xe8d04a].forEach((c, i) => sph(pg, 0.06, c, -0.8 + i * 1.6, 2.15, 0.5, { m: { emissive: c, emissiveIntensity: 0.3 } }));
  box(g, 1.5, 0.08, 0.5, 0x5a3b1f, 0, 0.5, -2.45); box(g, 1.5, 0.5, 0.06, 0x5a3b1f, 0, 0.85, -2.7); box(g, 0.08, 0.5, 0.45, 0x3a2812, -0.65, 0.25, -2.45); box(g, 0.08, 0.5, 0.45, 0x3a2812, 0.65, 0.25, -2.45);
  // pohon besar di tepi
  const tree = (x, z, s, grp) => { const t = new THREE.Group(); t.position.set(x, 0, z); (grp || g).add(t); cyl(t, 0.2 * s, 0.34 * s, 2.4 * s, 0x4a3220, 0, 1.2 * s, 0, { m: { roughness: 1 } }); const lm = MT(rep(T.leaf(), 2, 2), { roughness: 0.9 }); [[0, 3.1, 0, 1.5], [0.7, 2.6, 0.2, 1.1], [-0.7, 2.7, -0.1, 1.15], [0.1, 3.8, 0.1, 1.0]].forEach((c) => sph(t, c[3] * s, 0, c[0] * s, c[1] * s, c[2] * s, { mat: lm, seg: 14 })); t.userData.sway = rnd() * 6; REG.sway.push(t); return t; };
  tree(-3.1, -1.6, 0.8, tall); tree(3.1, -2.0, 0.85, tall);
  // semak dan bunga
  [[-3.0, 1.2], [2.9, 0.9], [-1.4, -2.8], [2.0, -2.7], [3.2, 2.5], [-3.2, 2.6]].forEach((b) => { sph(g, 0.5, 0x143018, b[0], 0.3, b[1], { s: [1, 0.75, 1], seg: 12 }); for (let i = 0; i < 5; i++) sph(g, 0.05, [0xe0507a, 0xf0c84a, 0xe8e8f0][i % 3], b[0] + (rnd() - 0.5) * 0.7, 0.45 + rnd() * 0.15, b[1] + (rnd() - 0.5) * 0.6, { m: { emissive: 0x222222 }, seg: 8 }); });
  // gundukan tanah baru dan gerobak
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, 6.28, 0, 1.2), MT(rep(T.plaster('#3a2a1e'), 1, 1), { roughness: 1 })); mo.position.set(2.2, 0.02, -0.5); mo.scale.set(1.3, 0.55, 1); mo.castShadow = true; g.add(mo); cyl(g, 0.3, 0.3, 0.01, 0x0a0705, 1.65, 0.025, -0.15, { ns: true });
  const wb = new THREE.Group(); wb.position.set(2.6, 0, 0.5); wb.rotation.y = -0.5; g.add(wb); box(wb, 0.6, 0.25, 0.8, 0x4a5a3a, 0, 0.42, 0); sph(wb, 0.12, 0x3a2a1e, 0, 0.6, 0.05, { s: [1.8, 0.6, 2] }); cyl(wb, 0.14, 0.14, 0.06, 0x222222, 0, 0.14, 0.4, { rz: Math.PI / 2 }); box(wb, 0.05, 0.05, 0.8, 0x6a4a2a, -0.25, 0.4, 0.6); box(wb, 0.05, 0.05, 0.8, 0x6a4a2a, 0.25, 0.4, 0.6); cyl(wb, 0.015, 0.015, 1.1, 0x6a4a2a, 0.5, 0.7, -0.1, { rz: 0.2 }); box(wb, 0.14, 0.2, 0.015, 0x8a8f94, 0.6, 0.15, -0.1);
  // lampu taman, pagar depan
  [-3.2, 3.2].forEach((x) => { cyl(g, 0.04, 0.05, 2.2, 0x23262b, x, 1.1, 2.85, { m: { metalness: 0.7 } }); box(g, 0.22, 0.3, 0.22, 0xd8ecff, x, 2.35, 2.85, { m: { emissive: 0x8fc0ff, emissiveIntensity: 1.8, transparent: true, opacity: 0.92 }, ns: true }); glowSp(g, x, 2.35, 2.85, 1.8, 0x9fc4ff); });
  for (let i = 0; i < 12; i++) { const x = -3.4 + i * 0.62; if (Math.abs(x) < 1.0) continue; cyl(g, 0.02, 0.02, 0.9, 0x23262b, x, 0.45, 3.1, { m: { metalness: 0.7 } }); cyl(g, 0.001, 0.035, 0.12, 0x23262b, x, 0.94, 3.1); } box(g, W, 0.03, 0.03, 0x23262b, 0, 0.75, 3.1, { ns: true }); box(g, W, 0.03, 0.03, 0x23262b, 0, 0.2, 3.1, { ns: true });
  // balustrade ke aula
  for (let i = 0; i < 14; i++) { cyl(bk, 0.05, 0.07, 0.6, 0x8a8a86, -3.2 + i * 0.5, 0.3, -D / 2 + 0.1); } box(bk, W, 0.1, 0.18, 0x7c7c78, 0, 0.64, -D / 2 + 0.1); box(bk, W, 0.1, 0.18, 0x7c7c78, 0, 0.03, -D / 2 + 0.1);
  [0.6, 1.6].forEach((z, i) => { const p = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshStandardMaterial({ color: 0x0b1a2e, roughness: 0.08, metalness: 0.7 })); p.rotation.x = -Math.PI / 2; p.position.set(i ? 1.6 : -1.6, 0.025, z + 0.5); g.add(p); });
  for (let i = 0; i < 16; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color: 0xc8ff90, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(0.2, 0.2, 1); g.add(f); REG.motes.push({ sp: f, cx: (rnd() - 0.5) * 6, cy: 0.5 + rnd() * 1.5, cz: (rnd() - 0.5) * 5, ph: rnd() * 9, kind: 'fly' }); }
  contact(g, 0, 0, 1.4, 1.4);
}

// ================= Loteng =================
export function mkLoteng(g, bk, st) {
  floorBox(g, T.wood('#6a4a30', 6), 3.6, 3.0);
  rug(g, T.rug('#3a2a4a', '#b8a0d0', '#5a4a7a'), 2.6, 1.8, 0.2, 0.9);
  // rangka kuda-kuda di dinding belakang
  const rf = M(0x2a1a10, { roughness: 0.9 }); box(bk, W, 0.2, 0.24, 0, 0, 2.7, -D / 2 + 0.2, { mat: rf }); [-1, 1].forEach((s) => { const b = box(bk, 4.2, 0.22, 0.2, 0, s * 1.8, 2.6, -D / 2 + 0.18, { mat: rf }); b.rotation.z = s * -0.62; box(bk, 0.2, 2.3, 0.2, 0, s * 3.4, 1.4, -D / 2 + 0.2, { mat: rf }); });
  box(bk, 0.2, 2.6, 0.2, 0, 0, 1.4, -D / 2 + 0.2, { mat: rf });
  // jendela bulat: bingkai dan bulan
  tor(bk, 0.82, 0.1, 0x2a1a10, 0.5, 1.9, -D / 2 + 0.1, { seg: 28 }); st.moonDisk = pln(bk, 0.9, 0.9, new THREE.MeshBasicMaterial({ map: T.glow(), color: 0xdbe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0.5, 1.9, -D / 2 + 0.07);
  moonPatch(g, 0.5, 0.0, 2.0, 2.0, 0.0);
  // peti, tumpukan kardus
  [[-2.7, -2.4, 1.0, 0.5, 0.2], [-2.0, -2.4, 0.9, 0.5, -0.1]].forEach((c, i) => { const t = new THREE.Group(); t.position.set(c[0], 0, c[1]); t.rotation.y = c[4]; g.add(t); box(t, c[2], 0.5, 0.6, 0x5a3b1f, 0, 0.25, 0); box(t, c[2] + 0.04, 0.08, 0.64, 0x3a2412, 0, 0.54, 0); box(t, c[2], 0.04, 0.64, 0x8a7a50, 0, 0.3, 0, { m: { metalness: 0.7 } }); box(t, 0.1, 0.14, 0.04, 0xd9ab5b, 0, 0.42, 0.31, { m: { metalness: 0.8 } }); });
  box(g, 0.9, 0.45, 0.6, 0x4a2f1b, -2.4, 0.97, -2.4, { ry: 0.3 }); box(g, 0.8, 0.5, 0.7, 0xb89a6a, 2.9, 0.25, -2.4); box(g, 0.6, 0.4, 0.6, 0xb89a6a, 2.9, 0.7, -2.4, { ry: 0.5 }); box(g, 0.5, 0.012, 0.36, 0xede3c6, 2.3, 0.02, -2.0, { ry: 0.5, ns: true });
  // manekin gaun
  const mq = new THREE.Group(); mq.position.set(-3.0, 0, -0.6); g.add(mq); cyl(mq, 0.02, 0.02, 1.2, 0x2a1a10, 0, 0.6, 0); const dr = new THREE.Mesh(new THREE.LatheGeometry([[0.45, 0.25], [0.38, 0.5], [0.22, 0.9], [0.16, 1.2], [0.12, 1.45], [0.0, 1.45]].map((p) => new THREE.Vector2(p[0], p[1])), 20), new THREE.MeshStandardMaterial({ color: 0xb8a0d0, roughness: 0.8, side: THREE.DoubleSide })); dr.castShadow = true; mq.add(dr); sph(mq, 0.07, 0xd8c8b0, 0, 1.55, 0);
  // kuda goyang
  const hr = new THREE.Group(); hr.position.set(3.0, 0, 0.1); hr.rotation.y = -1.3; g.add(hr); box(hr, 0.9, 0.35, 0.3, 0x8a5a30, 0, 0.6, 0); sph(hr, 0.2, 0x8a5a30, 0.5, 0.9, 0, { s: [1.3, 1.1, 0.9] }); box(hr, 0.1, 0.4, 0.1, 0x5a3a1a, 0.3, 0.3, 0.1); box(hr, 0.1, 0.4, 0.1, 0x5a3a1a, -0.3, 0.3, 0.1); tor(hr, 0.9, 0.03, 0x3a2412, 0, 0.1, 0.12, { arc: 1.4, rz: Math.PI + 0.85, seg: 12 }); tor(hr, 0.9, 0.03, 0x3a2412, 0, 0.1, -0.12, { arc: 1.4, rz: Math.PI + 0.85, seg: 12 });
  // cermin retak dan kanvas
  const mr = new THREE.Group(); mr.position.set(1.9, 0, -2.6); mr.rotation.x = -0.12; g.add(mr); box(mr, 0.9, 1.8, 0.08, 0x4a2f1b, 0, 0.95, 0); pln(mr, 0.74, 1.6, new THREE.MeshBasicMaterial({ color: 0x73859f, transparent: true, opacity: 0.8 }), 0, 0.95, 0.05); box(mr, 0.01, 1.2, 0.01, 0xe8f0ff, 0.1, 1.0, 0.06, { rz: 0.4 });
  [0, 1].forEach((i) => frame(g, -1.0 + i * 0.4, 0.7, -2.7, 0.8, 1.1, T.painting(i ? 'land' : 'portrait', 2 + i)).rotation.x = -0.18);
  // kain penutup
  const sheet = (x, z, s) => { const m = sph(g, 0.6 * s, 0xd8d4c8, x, 0.4 * s, z, { s: [1, 0.8, 1], m: { roughness: 1 } }); const l = cyl(g, 0.2, 0.55 * s, 0.7 * s, 0xd8d4c8, x, 0.35 * s, z, { m: { roughness: 1 } }); return m; }; sheet(-2.0, 1.2, 0.9); sheet(2.3, 2.2, 0.75);
  // lentera dan jaring laba-laba
  const ln = new THREE.Group(); ln.position.set(-0.8, 0.5, -1.0); g.add(ln); box(ln, 0.5, 0.5, 0.5, 0x4a2f1b, 0, -0.25, 0); cyl(ln, 0.07, 0.08, 0.2, 0xffd890, 0, 0.1, 0, { m: { emissive: 0xffa040, emissiveIntensity: 1.6 }, ns: true }); glowSp(ln, 0, 0.12, 0, 1.4, 0xffc070);
  cobweb(g, -W / 2 + 0.45, WH - 0.5, -D / 2 + 0.45, 0.9, Math.PI / 4); cobweb(g, W / 2 - 0.45, WH - 0.5, -D / 2 + 0.45, 0.9, -Math.PI / 4); cobweb(g, 0.5, 2.5, -D / 2 + 0.3, 0.7, 0);
  for (let i = 0; i < 30; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color: 0xe8e0c8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.set(0.05, 0.05, 1); g.add(m); REG.motes.push({ sp: m, cx: (rnd() - 0.5) * 6, cy: 0.5 + rnd() * 2, cz: (rnd() - 0.5) * 5, ph: rnd() * 9, kind: 'dust' }); }
}
