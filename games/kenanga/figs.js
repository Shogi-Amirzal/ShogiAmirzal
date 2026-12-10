// Tokoh Wisma Kenanga: tiap orang punya siluet, wajah, rambut, pakaian, dan benda khas sendiri.
import * as THREE from 'three';
import { T, rep } from './tex.js';

const mc = {};
const mat = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.72, metalness: 0.02 }, o || {}))); };
const OUTL = new THREE.MeshBasicMaterial({ color: 0x0b0705, side: THREE.BackSide });
const G = {
  sph: new THREE.SphereGeometry(1, 22, 16),
  box: new THREE.BoxGeometry(1, 1, 1),
  dome: new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.53),
  bowl: new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.69)
};
// bola/elipsoid
function S(p, c, r, x, y, z, sx, sy, sz, o) {
  o = o || {}; const m = new THREE.Mesh(o.geo || G.sph, o.mat || mat(c, o.m)); m.scale.set(r * (sx || 1), r * (sy || 1), r * (sz || 1)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true;
  if (o.ol) { const l = new THREE.Mesh(o.geo || G.sph, OUTL); l.scale.setScalar(o.ol); m.add(l); }
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; p.add(m); return m;
}
function B(p, c, w, h, d, x, y, z, o) { o = o || {}; const m = new THREE.Mesh(G.box, o.mat || mat(c, o.m)); m.scale.set(w, h, d); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; p.add(m); return m; }
function C(p, c, rt, rb, h, x, y, z, o) { o = o || {}; const g = new THREE.CylinderGeometry(rt, rb, h, o.seg || 18); const m = new THREE.Mesh(g, o.mat || mat(c, o.m)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (o.ol) { const l = new THREE.Mesh(g, OUTL); l.scale.set(o.ol, 1.02, o.ol); m.add(l); } p.add(m); return m; }
function CAP(p, c, r, len, x, y, z, o) { o = o || {}; const g = new THREE.CapsuleGeometry(r, len, 6, 14); const m = new THREE.Mesh(g, o.mat || mat(c, o.m)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; if (o.sx) m.scale.x = o.sx; if (o.sz) m.scale.z = o.sz; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (o.ol) { const l = new THREE.Mesh(g, OUTL); l.scale.setScalar(o.ol); m.add(l); } p.add(m); return m; }
function TOR(p, c, R, r, x, y, z, o) { o = o || {}; const g = new THREE.TorusGeometry(R, r, 8, o.seg || 20, o.arc || Math.PI * 2); const m = new THREE.Mesh(g, o.mat || mat(c, o.m)); m.position.set(x || 0, y || 0, z || 0); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; m.castShadow = true; p.add(m); return m; }
function LATHE(p, c, pts, x, y, z, o) { o = o || {}; const g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), 28); const m = new THREE.Mesh(g, o.mat || mat(c, Object.assign({ side: THREE.DoubleSide }, o.m || {}))); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; if (o.sz) m.scale.z = o.sz; p.add(m); return m; }

const SK = { fair: 0xf2d0ae, pale: 0xf6dec6, tan: 0xd9a679, brown: 0xb07c52, dark: 0x8d5b38 };
const HAIR = { blk: 0x16110e, brn: 0x3a2515, red: 0x6a2e18, gray: 0x9b9ba2, white: 0xeeeeef };
// h: tinggi, w: lebar badan
const LOOK = {
  0: { skin: SK.tan, h: 1.08, w: 1.0, hair: ['swept', HAIR.blk], brow: 0.18, mouth: 'smirk', outfit: { t: 'suit', j: 0x8b2b2b, pants: 0x25212a, shirt: 0xf2eee6, tie: 0xd9ab5b }, acc: ['watch'] },
  1: { skin: SK.fair, h: 1.0, w: 0.92, hair: ['ponytail', HAIR.brn], brow: -0.12, mouth: 'smile', blush: 1, lash: 1, outfit: { t: 'coat', c: 0xe9efec, under: 0x1b8f7a, pants: 0x2c3e50 }, acc: ['steth', 'bag'] },
  2: { skin: SK.tan, h: 0.97, w: 0.95, hair: ['sanggul', HAIR.blk], brow: 0.0, mouth: 'flat', lash: 1, outfit: { t: 'kebaya', top: 0x7d3c98, kain: 0x5b3a29, ink: 0xd4af37, sel: 0xd4af37 }, acc: ['glasses', 'ledger'] },
  3: { skin: SK.fair, h: 1.06, w: 0.95, hair: ['slick', HAIR.blk], brow: 0.22, mouth: 'flat', outfit: { t: 'suit', j: 0x1f2c45, pants: 0x1f2c45, shirt: 0xffffff, tie: 0x7b1e1e }, acc: ['glasses2', 'briefcase'] },
  4: { skin: SK.fair, h: 1.02, w: 0.9, hair: ['updo', 0x5a2a14], brow: 0.08, mouth: 'smile', blush: 1, lash: 1, lips: 0xb01e2e, outfit: { t: 'dress', c: 0xe07a1f, c2: 0xf3a64b }, acc: ['pearls', 'fan'] },
  5: { skin: SK.brown, h: 1.08, w: 1.2, hair: ['short', HAIR.blk], hat: ['flatcap', 0x3a4a2c], brow: 0.25, mouth: 'frown', stache: HAIR.blk, outfit: { t: 'jacket', j: 0x3f7a4c, pants: 0x2b2b2e }, acc: ['keys'] },
  6: { skin: SK.pale, h: 0.99, w: 0.9, hair: ['bob', HAIR.blk], hat: ['beret', 0xc2336f], brow: -0.08, mouth: 'smile', blush: 1, lash: 1, outfit: { t: 'cardigan', c: 0xe84393, under: 0xf3e9ff, pants: 0x30263a }, acc: ['glasses', 'notebook', 'scarf'] },
  7: { skin: SK.tan, h: 0.99, w: 1.28, hair: ['bald', HAIR.gray], hat: ['bowler', 0x4a4d52], brow: 0.15, mouth: 'frown', stache: HAIR.white, outfit: { t: 'suit', j: 0x7f8c8d, pants: 0x626c6d, shirt: 0xf4f0e6, tie: 0x384250, vest: 0x59636a }, acc: ['cane', 'watch'] },
  8: { skin: SK.brown, h: 0.88, w: 1.05, hair: ['sanggul', HAIR.gray], brow: -0.14, mouth: 'smile', wrinkle: 1, outfit: { t: 'kebaya', top: 0xa0522d, kain: 0x4a3426, ink: 0xc9b48a, sel: 0xd9c8a0 }, acc: ['lantern'] },
  9: { skin: SK.dark, h: 1.0, w: 1.05, hair: ['short', HAIR.blk], hat: ['caping', 0xc9a85c], brow: 0.1, mouth: 'flat', stache: HAIR.blk, outfit: { t: 'jacket', j: 0x59682f, pants: 0x4a4332, boots: 1 }, acc: ['shovel'] },
  10: { skin: SK.fair, h: 0.74, w: 0.82, hair: ['pigtails', HAIR.blk], brow: -0.2, mouth: 'o', blush: 1, lash: 1, big: 1, outfit: { t: 'girl', c: 0xff7eb6, c2: 0xffffff }, acc: ['teddy'] },
  11: { skin: SK.tan, h: 1.05, w: 1.02, hair: ['short', HAIR.brn], hat: ['fedora', 0x2b333d], brow: 0.2, mouth: 'frown', stubble: 1, outfit: { t: 'coat', c: 0x3a4b5c, under: 0x20262e, pants: 0x20262e, collar: 1 }, acc: ['camera'] },
  12: { skin: SK.tan, h: 1.06, w: 1.08, hair: ['short', HAIR.gray], hat: ['peaked', 0x1f4f86], brow: 0.14, mouth: 'flat', stache: HAIR.gray, outfit: { t: 'uniform', j: 0x2c6aa8, pants: 0x1f3552 }, acc: ['flashlight', 'badge'] },
  13: { skin: SK.fair, h: 0.98, w: 1.18, hair: ['comb', HAIR.brn], hat: ['boater', 0xe3cf91], brow: -0.05, mouth: 'smile', stache: HAIR.brn, outfit: { t: 'suit', j: 0xb7950b, pants: 0x4a3f20, shirt: 0xf6f0de, tie: 0x2f4b30 }, acc: ['umbrella'] },
  14: { skin: SK.pale, h: 0.96, w: 0.95, hair: ['updo', HAIR.white], brow: -0.1, mouth: 'smile', blush: 1, lash: 1, outfit: { t: 'dress', c: 0xaf7ac5, c2: 0xc9a2db }, acc: ['pearls', 'shawl', 'glasses'] },
  15: { skin: SK.tan, h: 0.97, w: 0.9, hair: ['short', HAIR.blk], hat: ['hood', 0x4a5663], brow: 0.3, mouth: 'mask', outfit: { t: 'hoodie', c: 0x5d6d7e, pants: 0x2a2f36 }, acc: ['sack'] },
  // jasad Eyang (adegan Aula)
  100: { skin: SK.pale, h: 0.98, w: 1.05, hair: ['bald', HAIR.white], brow: 0.0, mouth: 'flat', dead: 1, beard: HAIR.white, outfit: { t: 'suit', j: 0x15130f, pants: 0x15130f, shirt: 0xf4f0e6, tie: 0xd9ab5b }, acc: [] }
};

export function buildFigure(id) {
  const L = LOOK[id] || LOOK[0]; const O = L.outfit; const w = L.w;
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const skin = mat(L.skin, { roughness: 0.6 }); const refs = { body: body }; root.userData.refs = refs; root.userData.ph = Math.random() * 6.28; root.userData.look = 0;
  // ---- kaki dan sepatu
  const legs = []; const showLegs = !(O.t === 'dress' || O.t === 'kebaya' || O.t === 'girl');
  [-1, 1].forEach((s) => {
    const lg = new THREE.Group(); lg.position.set(s * 0.1 * w, 0.52, 0); body.add(lg); legs.push(lg);
    if (showLegs) CAP(lg, O.pants || 0x333333, 0.085, O.t === 'girl' ? 0.1 : 0.28, 0, -0.22, 0, { ol: 1.07 });
    if (O.t === 'girl') { CAP(lg, L.skin, 0.06, 0.1, 0, -0.14, 0); CAP(lg, 0xffffff, 0.068, 0.1, 0, -0.34, 0); }
    if (O.t === 'dress' || O.t === 'kebaya') CAP(lg, L.skin, 0.06, 0.18, 0, -0.3, 0);
    S(lg, O.boots ? 0x2a1d12 : (O.t === 'girl' ? 0x3a2418 : 0x1d1613), 0.1, 0, -0.46, 0.05, 1, O.boots ? 1.1 : 0.7, 1.55, { ol: 1.1 });
  });
  refs.legL = legs[0]; refs.legR = legs[1];
  // ---- badan sesuai pakaian
  const T0 = 0.82;
  const torso = (c, sw, len, o) => CAP(body, c, 0.2 * w * (sw || 1), len || 0.3, 0, T0, 0, Object.assign({ sz: 0.82, ol: 1.06 }, o || {}));
  let sleeve = O.j || O.c || O.top || 0x444444;
  switch (O.t) {
    case 'suit': case 'jacket': case 'uniform': {
      torso(O.j); C(body, O.j, 0.235 * w, 0.275 * w, 0.24, 0, 0.55, 0, { ol: 1.05 });
      if (O.t === 'suit') {
        B(body, O.shirt, 0.15 * w, 0.32, 0.03, 0, 0.9, 0.172); B(body, O.tie, 0.05, 0.28, 0.03, 0, 0.87, 0.19);
        if (O.vest) B(body, O.vest, 0.2 * w, 0.26, 0.03, 0, 0.74, 0.185);
        B(body, shadeHex(O.j, 0.8), 0.045, 0.34, 0.03, -0.085 * w, 0.88, 0.19, { rz: 0.18 }); B(body, shadeHex(O.j, 0.8), 0.045, 0.34, 0.03, 0.085 * w, 0.88, 0.19, { rz: -0.18 });
      } else if (O.t === 'jacket') {
        B(body, 0x2a1d12, 0.34 * w, 0.05, 0.3, 0, 0.5, 0.02); B(body, 0xd9ab5b, 0.05, 0.05, 0.03, 0, 0.5, 0.2);
        C(body, shadeHex(O.j, 0.7), 0.15, 0.18, 0.08, 0, 1.07, 0);
      } else {
        B(body, 0x15202e, 0.36 * w, 0.06, 0.34, 0, 0.52, 0.01); B(body, 0xe0b84a, 0.07, 0.06, 0.04, 0, 0.52, 0.2);
        [-1, 1].forEach((s) => { S(body, 0xd9ab5b, 0.04, s * 0.14 * w, 1.0, 0.1, 1.4, 0.7, 1); B(body, 0xe0b84a, 0.025, 0.025, 0.02, 0, 0.9 - 0.06 * (s + 1) * 0.5, 0.19); });
        B(body, 0xf4f0e6, 0.1, 0.2, 0.03, 0, 0.93, 0.172); B(body, 0x1a1a22, 0.04, 0.2, 0.03, 0, 0.9, 0.19);
      }
      break;
    }
    case 'cardigan': {
      torso(O.under); CAP(body, O.c, 0.215 * w, 0.28, 0, 0.8, 0, { sz: 0.86, ol: 1.05 }); B(body, O.under, 0.14, 0.34, 0.04, 0, 0.84, 0.19); C(body, O.c, 0.235 * w, 0.27 * w, 0.2, 0, 0.56, 0, { ol: 1.05 });
      break;
    }
    case 'coat': {
      torso(O.under, 1, 0.3);
      LATHE(body, O.c, [[0.35 * w, 0.26], [0.32 * w, 0.52], [0.27 * w, 0.85], [0.22 * w, 1.1], [0.0, 1.1]], 0, 0, 0, { sz: 0.85 });
      B(body, O.under, 0.1, 0.4, 0.03, 0, 0.85, 0.215 * 0.82 * w + 0.02);
      TOR(body, shadeHex(O.c, 0.6), 0.265 * w, 0.025, 0, 0.62, 0, { rx: Math.PI / 2 });
      if (O.collar) { B(body, shadeHex(O.c, 0.8), 0.15, 0.16, 0.06, -0.15, 1.08, 0.1, { rz: 0.4 }); B(body, shadeHex(O.c, 0.8), 0.15, 0.16, 0.06, 0.15, 1.08, 0.1, { rz: -0.4 }); }
      sleeve = O.c; break;
    }
    case 'kebaya': {
      torso(O.top, 0.95, 0.26);
      LATHE(body, O.top, [[0.27, 0.08], [0.26, 0.3], [0.2, 0.6], [0.16, 0.93], [0.0, 0.93]], 0, 0, 0, { mat: new THREE.MeshStandardMaterial({ map: rep(T.batik(shadeCss(O.kain, 1), '#' + (O.ink).toString(16).padStart(6, '0')), 3, 1.4), roughness: 0.85, side: THREE.DoubleSide }), sz: 0.95 });
      CAP(body, O.top, 0.2 * w, 0.2, 0, 0.9, 0, { sz: 0.86, ol: 1.05 });
      TOR(body, 0xf0e8d8, 0.185 * w, 0.02, 0, 0.67, 0, { rx: Math.PI / 2 });
      // selendang
      B(body, O.sel, 0.07, 0.62, 0.03, 0.06, 0.92, 0.2, { rz: -0.55 }); S(body, O.sel, 0.07, -0.16 * w, 1.05, 0.0, 1, 1, 1.1);
      sleeve = O.top; break;
    }
    case 'dress': {
      torso(O.c, 0.92, 0.22);
      LATHE(body, O.c, [[0.4, 0.12], [0.34, 0.34], [0.24, 0.62], [0.17, 0.94], [0.0, 0.94]], 0, 0, 0, { sz: 0.95 });
      TOR(body, O.c2, 0.395, 0.025, 0, 0.14, 0, { rx: Math.PI / 2 });
      TOR(body, O.c2, 0.165, 0.025, 0, 0.94, 0, { rx: Math.PI / 2 });
      sleeve = O.c; break;
    }
    case 'girl': {
      torso(O.c2, 0.9, 0.18); LATHE(body, O.c, [[0.3, 0.34], [0.25, 0.5], [0.18, 0.8], [0.0, 0.8]], 0, 0, 0, {});
      TOR(body, 0xffffff, 0.3, 0.025, 0, 0.35, 0, { rx: Math.PI / 2 }); B(body, 0xffd0e4, 0.2, 0.06, 0.02, 0, 0.8, 0.185);
      sleeve = O.c2; break;
    }
    case 'cardigan2': break;
    case 'hoodie': {
      torso(O.c, 1.02, 0.32); C(body, O.c, 0.235 * w, 0.27 * w, 0.2, 0, 0.55, 0, { ol: 1.05 }); B(body, shadeHex(O.c, 0.7), 0.22, 0.12, 0.05, 0, 0.7, 0.19);
      TOR(body, shadeHex(O.c, 0.75), 0.17, 0.06, 0, 1.08, -0.04, { rx: Math.PI / 2.4 });
      break;
    }
  }
  // ---- lengan
  const arms = [];
  [-1, 1].forEach((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.27 * w, 1.02, 0); a.userData.rz = s * 0.14; a.userData.rx = 0; a.rotation.z = a.userData.rz; body.add(a); arms.push(a);
    CAP(a, sleeve, 0.068, 0.3, 0, -0.2, 0, { ol: 1.08 }); S(a, 0, 0.07, 0, -0.43, 0, 1, 1, 1, { mat: skin }); S(a, 0, 0.07, 0, 0, 0, 1, 1, 1, { mat: mat(sleeve) });
  });
  refs.armL = arms[0]; refs.armR = arms[1];
  // ---- leher dan kepala
  C(body, 0, 0.07, 0.08, 0.1, 0, 1.13, 0, { mat: skin });
  const head = new THREE.Group(); head.position.set(0, 1.37, 0); body.add(head); refs.head = head;
  const hs = L.big ? 1.12 : 1;
  S(head, 0, 0.29 * hs, 0, 0, 0, 1, 1.04, 0.98, { mat: skin, ol: 1.06 });
  [-1, 1].forEach((s) => S(head, 0, 0.05 * hs, s * 0.285 * hs, -0.01, 0, 0.7, 1, 0.9, { mat: skin }));
  // wajah
  const ez = 0.262 * hs;
  [-1, 1].forEach((s) => {
    if (L.dead) { B(head, 0x2a1a10, 0.09, 0.014, 0.012, s * 0.105 * hs, 0.025, ez, { rz: 0.7 }); B(head, 0x2a1a10, 0.09, 0.014, 0.012, s * 0.105 * hs, 0.025, ez, { rz: -0.7 }); }
    else { S(head, 0x1a110c, 0.036 * hs, s * 0.105 * hs, 0.025, ez, 1, 1.35, 0.6, { m: { roughness: 0.2 } }); S(head, 0xffffff, 0.012 * hs, s * 0.105 * hs + 0.01, 0.045, ez + 0.02, 1, 1, 0.6, { mat: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); }
    B(head, L.hair[1], 0.088 * hs, 0.018, 0.02, s * 0.105 * hs, 0.1 * hs, 0.262 * hs, { rz: s * (L.brow || 0), m: { roughness: 0.9 } });
    if (L.lash) B(head, 0x120a06, 0.045, 0.012, 0.012, s * 0.14 * hs, 0.045, ez, { rz: s * -0.5 });
    if (L.blush) S(head, 0xff8a8a, 0.055 * hs, s * 0.17 * hs, -0.05, 0.215 * hs, 1.1, 0.8, 0.25, { m: { transparent: true, opacity: 0.45, roughness: 1 } });
  });
  S(head, 0, 0.03 * hs, 0, -0.035, 0.278 * hs, 1, 1, 1, { mat: mat(shadeHex(L.skin, 0.93)) });
  const my = -0.125 * hs, mz = 0.262 * hs, mcol = L.lips || 0x7a3a2e; const mm = mat(mcol);
  if (L.mouth === 'smile') TOR(head, 0, 0.05, 0.009, 0, my + 0.04, mz, { arc: Math.PI, rz: Math.PI, mat: mm });
  else if (L.mouth === 'smirk') TOR(head, 0, 0.045, 0.009, 0.02, my + 0.04, mz, { arc: Math.PI, rz: Math.PI + 0.25, mat: mm });
  else if (L.mouth === 'frown') TOR(head, 0, 0.045, 0.009, 0, my - 0.01, mz, { arc: Math.PI, mat: mm });
  else if (L.mouth === 'o') S(head, 0x5a2a24, 0.022, 0, my, mz + 0.005, 1, 1.2, 0.5);
  else if (L.mouth === 'mask') { S(head, 0x232830, 0.27, 0, -0.1, 0.06, 1.02, 0.5, 1.0, { ol: 1.04 }); S(head, 0x232830, 0.04, 0, -0.04, 0.3, 1, 0.8, 0.6); }
  else if (L.mouth === 'flat') B(head, mcol, 0.08, 0.013, 0.012, 0, my, mz, { m: { roughness: 0.6 } });
  if (L.lips) B(head, L.lips, 0.075, 0.016, 0.014, 0, my, mz + 0.002);
  if (L.stache !== undefined) [-1, 1].forEach((s) => S(head, L.stache, 0.05, s * 0.045, -0.07 * hs, 0.272 * hs, 1.7, 0.55, 0.8, { rz: s * -0.22 }));
  if (L.beard !== undefined) S(head, L.beard, 0.2, 0, -0.17, 0.1, 1, 1, 0.8);
  if (L.stubble) S(head, 0x3a2c22, 0.2, 0, -0.13, 0.06, 1.35, 1, 1.05, { m: { transparent: true, opacity: 0.4 } });
  if (L.wrinkle) [-1, 1].forEach((s) => { B(head, 0x6a4a34, 0.05, 0.008, 0.01, s * 0.15, -0.015, 0.23, { rz: 0.3 * s, m: { roughness: 1 } }); });
  // rambut
  hair(head, L.hair[0], L.hair[1], hs, L);
  // topi
  if (L.hat) hat(head, L.hat[0], L.hat[1], hs);
  // aksesori
  (L.acc || []).forEach((a) => accessory(a, { body: body, head: head, arms: arms, L: L, O: O, w: w, root: root, refs: refs }));
  // bayangan alas
  const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshBasicMaterial({ map: T.soft(), transparent: true, depthWrite: false })); sd.rotation.x = -Math.PI / 2; sd.position.y = 0.012; root.add(sd);
  root.scale.setScalar(L.h); root.userData.h = L.h;
  if (L.dead) { refs.legL.rotation.x = -1.45; refs.legR.rotation.x = -1.45; head.rotation.z = 0.16; head.rotation.x = 0.28; arms[0].rotation.x = 0.5; arms[1].rotation.x = 0.5; root.userData.still = true; }
  return root;
}

function hair(head, style, col, hs, L) {
  const hm = mat(col, { roughness: 0.55 }); const cap = (r, sy, rx, o) => S(head, 0, r * hs, 0, 0.012, -0.005, 1, sy || 1.04, 0.98, Object.assign({ geo: G.dome, mat: hm, rx: rx === undefined ? -0.55 : rx, ol: 1.05 }, o || {}));
  switch (style) {
    case 'short': cap(0.305); break;
    case 'swept': cap(0.305); S(head, 0, 0.13, 0, 0.29, 0.1, 1.5, 0.75, 1.15, { mat: hm, rx: 0.3 }); break;
    case 'slick': cap(0.302); S(head, 0, 0.1, 0.1, 0.285, 0.12, 1.2, 0.5, 1.1, { mat: mat(col, { roughness: 0.2 }), rz: -0.3 }); break;
    case 'comb': cap(0.303); B(head, col, 0.38, 0.03, 0.3, 0, 0.3, 0.02, { m: { roughness: 0.6 } }); break;
    case 'bob': S(head, 0, 0.318 * hs, 0, -0.03, -0.01, 1, 1, 0.98, { geo: G.bowl, mat: hm, rx: -1.0, ol: 1.04 }); S(head, 0, 0.2, 0, 0.2, 0.2, 1.3, 0.4, 0.7, { mat: hm }); break;
    case 'ponytail': cap(0.305); CAP(head, col, 0.065, 0.3, 0, -0.05, -0.34, { rx: 0.5, m: { roughness: 0.55 } }); S(head, 0xe84393, 0.055, 0, 0.15, -0.3); break;
    case 'updo': cap(0.305); S(head, 0, 0.14, 0, 0.3, -0.1, 1.1, 1, 1, { mat: hm, ol: 1.05 }); S(head, 0, 0.19, 0, 0.1, 0.13, 1.4, 0.3, 0.6, { mat: hm }); break;
    case 'sanggul': cap(0.306); S(head, 0, 0.175, 0, 0.03, -0.3, 1.2, 1, 0.9, { mat: hm, ol: 1.05 }); C(head, 0xd9ab5b, 0.012, 0.012, 0.2, 0.0, 0.03, -0.45, { rz: Math.PI / 2 }); S(head, 0xe8e0c8, 0.04, 0.12, 0.05, -0.42, 1, 1, 0.5); break;
    case 'bald': [-1, 1].forEach((s) => S(head, 0, 0.08, s * 0.25, 0.0, -0.04, 1, 1.2, 1, { mat: hm })); S(head, 0, 0.12, 0, -0.1, -0.24, 2.0, 0.8, 0.5, { mat: hm }); break;
    case 'pigtails': cap(0.305); [-1, 1].forEach((s) => { S(head, 0, 0.1, s * 0.31, 0.0, -0.05, 1, 1, 1, { mat: hm }); CAP(head, col, 0.06, 0.2, s * 0.34, -0.16, -0.05, { rz: s * -0.1, m: { roughness: 0.55 } }); S(head, 0xff4f9a, 0.055, s * 0.3, 0.1, -0.02, 1.3, 1, 0.7); }); S(head, 0, 0.2, 0, 0.2, 0.2, 1.3, 0.4, 0.7, { mat: hm }); break;
    default: cap(0.305);
  }
}
function hat(head, kind, col, hs) {
  const m = mat(col, { roughness: 0.8 });
  switch (kind) {
    case 'fedora': C(head, 0, 0.44, 0.44, 0.035, 0, 0.23, 0, { mat: m }); C(head, 0, 0.2, 0.25, 0.22, 0, 0.35, 0, { mat: m, ol: 1.04 }); C(head, 0x111111, 0.255, 0.255, 0.05, 0, 0.27, 0); break;
    case 'bowler': C(head, 0, 0.37, 0.37, 0.03, 0, 0.23, 0, { mat: m }); S(head, 0, 0.26, 0, 0.26, 0, 1, 0.78, 1, { geo: G.dome, mat: m, rx: 0, ol: 1.04 }); break;
    case 'peaked': C(head, 0, 0.3, 0.32, 0.14, 0, 0.26, 0, { mat: m, ol: 1.04 }); C(head, 0, 0.35, 0.3, 0.06, 0, 0.34, 0.01, { mat: m }); B(head, 0x111419, 0.32, 0.02, 0.2, 0, 0.2, 0.3); S(head, 0xe0b84a, 0.04, 0, 0.27, 0.31, 1, 1, 0.4); break;
    case 'caping': S(head, 0, 0.58, 0, 0.3, 0, 1, 0.5, 1, { geo: new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.3), mat: new THREE.MeshStandardMaterial({ color: col, roughness: 0.95, side: THREE.DoubleSide }), rx: 0 }); break;
    case 'flatcap': S(head, 0, 0.3, 0, 0.17, 0, 1, 0.55, 1.05, { mat: m, ol: 1.04 }); B(head, col, 0.3, 0.025, 0.2, 0, 0.18, 0.3, { rx: 0.2 }); break;
    case 'beret': S(head, 0, 0.3, 0.03, 0.2, 0, 1.1, 0.42, 1.0, { mat: m, rz: 0.2, ol: 1.04 }); S(head, 0, 0.03, 0.05, 0.36, 0, 1, 1, 1, { mat: m }); break;
    case 'boater': C(head, 0, 0.33, 0.33, 0.03, 0, 0.22, 0, { mat: m }); C(head, 0, 0.22, 0.23, 0.17, 0, 0.31, 0, { mat: m, ol: 1.04 }); C(head, 0x6a1f1f, 0.232, 0.232, 0.04, 0, 0.26, 0); break;
    case 'hood': S(head, 0, 0.35, 0, 0.0, -0.04, 1, 1.05, 1.02, { geo: G.bowl, mat: m, rx: -0.95, ol: 1.04 }); break;
  }
}
function accessory(a, c) {
  const { body, head, arms, L, O, w } = c; const dark = mat(0x222428, { metalness: 0.5, roughness: 0.4 }); const gold = mat(0xd9ab5b, { metalness: 0.7, roughness: 0.3 });
  switch (a) {
    case 'glasses': case 'glasses2': [-1, 1].forEach((s) => TOR(head, 0, 0.07, 0.009, s * 0.105, 0.03, 0.275, { mat: a === 'glasses' ? gold : dark })); B(head, 0, 0.05, 0.01, 0.01, 0, 0.04, 0.28, { mat: gold }); [-1, 1].forEach((s) => B(head, 0, 0.012, 0.01, 0.2, s * 0.18, 0.04, 0.18, { mat: gold })); break;
    case 'watch': TOR(arms[0], 0, 0.06, 0.012, 0, -0.38, 0, { rx: Math.PI / 2, mat: gold }); break;
    case 'steth': TOR(body, 0x333333, 0.1, 0.012, 0, 1.0, 0.1, { rx: Math.PI / 2.2 }); TOR(body, 0x333333, 0.1, 0.012, 0, 0.85, 0.2, { rx: 0 }); S(body, 0x888888, 0.035, 0, 0.75, 0.22, 1, 1, 0.5, { m: { metalness: 0.8 } }); break;
    case 'bag': { const g = new THREE.Group(); g.position.set(0, -0.5, 0.0); arms[1].add(g); B(g, 0x6b3a22, 0.22, 0.17, 0.1, 0, -0.03, 0); B(g, 0xd9ab5b, 0.05, 0.03, 0.02, 0, 0.02, 0.06); B(g, 0x6b3a22, 0.12, 0.02, 0.02, 0, 0.1, 0); break; }
    case 'ledger': { const g = new THREE.Group(); g.position.set(0, -0.42, 0.1); arms[1].add(g); B(g, 0x5a2a1e, 0.2, 0.26, 0.05, 0, 0, 0); B(g, 0xf0e6c8, 0.17, 0.23, 0.045, 0.01, 0, 0.005); arms[1].userData.rx = -0.9; arms[1].rotation.z = -0.05; break; }
    case 'notebook': { const g = new THREE.Group(); g.position.set(0, -0.42, 0.1); arms[1].add(g); B(g, 0xf4f0e6, 0.18, 0.24, 0.03, 0, 0, 0); B(g, 0x2a2a44, 0.02, 0.24, 0.035, -0.09, 0, 0); C(g, 0xd9ab5b, 0.01, 0.01, 0.22, 0.12, 0, 0.0); arms[1].userData.rx = -0.9; arms[1].rotation.z = -0.05; break; }
    case 'briefcase': { const g = new THREE.Group(); g.position.set(0.02, -0.52, 0.02); arms[1].add(g); B(g, 0x3a2412, 0.34, 0.24, 0.1, 0, 0, 0); B(g, 0xd9ab5b, 0.06, 0.04, 0.02, 0, 0.03, 0.06); TOR(g, 0x2a1a0e, 0.07, 0.012, 0, 0.14, 0, { seg: 12, arc: Math.PI }); break; }
    case 'pearls': for (let i = 0; i < 12; i++) { const th = (i / 11) * Math.PI - Math.PI; S(body, 0xf6f0e6, 0.02, Math.cos(th) * 0.12, 1.02 + Math.sin(th) * 0.05 - 0.02, 0.15 + Math.abs(Math.sin(th)) * 0.06, 1, 1, 1, { m: { roughness: 0.2, metalness: 0.3 } }); } break;
    case 'fan': { const g = new THREE.Group(); g.position.set(0, -0.44, 0.06); arms[1].add(g); arms[1].userData.rx = -0.8; for (let i = 0; i < 5; i++) B(g, 0xf5d9a1, 0.04, 0.24, 0.01, (i - 2) * 0.05, 0.1, 0, { rz: (i - 2) * -0.25, m: { roughness: 0.6 } }); break; }
    case 'keys': { const g = new THREE.Group(); g.position.set(0.0, -0.5, 0.05); arms[0].add(g); TOR(g, 0xcdd0d4, 0.035, 0.008, 0, 0, 0, { rx: 0 }); [0, 1, 2].forEach((i) => B(g, 0xd9ab5b, 0.012, 0.07, 0.01, (i - 1) * 0.02, -0.06, 0)); break; }
    case 'scarf': TOR(body, 0xf06ca8, 0.14, 0.05, 0, 1.08, 0.02, { rx: Math.PI / 2 }); B(body, 0xf06ca8, 0.08, 0.3, 0.03, 0.1, 0.92, 0.18, { rz: -0.1 }); break;
    case 'cane': { const g = new THREE.Group(); g.position.set(0.02, -0.46, 0.0); arms[1].add(g); C(g, 0x3a2412, 0.016, 0.016, 0.95, 0, -0.38, 0); TOR(g, 0x3a2412, 0.05, 0.016, 0.04, 0.12, 0, { arc: Math.PI, rz: 0 }); S(g, 0xd9ab5b, 0.03, 0, 0.1, 0); break; }
    case 'lantern': { const g = new THREE.Group(); g.position.set(0.0, -0.5, 0.0); arms[1].add(g); arms[1].userData.rx = -0.5; C(g, 0x2a2a2a, 0.07, 0.08, 0.02, 0, -0.1, 0); C(g, 0xffd890, 0.06, 0.06, 0.14, 0, -0.02, 0, { m: { emissive: 0xffa040, emissiveIntensity: 1.6, transparent: true, opacity: 0.9 } }); C(g, 0x2a2a2a, 0.02, 0.07, 0.03, 0, 0.07, 0); TOR(g, 0x2a2a2a, 0.04, 0.007, 0, 0.1, 0, { arc: Math.PI }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(0.6, 0.6, 1); sp.position.y = -0.02; g.add(sp); break; }
    case 'shovel': { const g = new THREE.Group(); g.position.set(0.0, -0.44, 0.04); arms[1].add(g); C(g, 0x6a4a2a, 0.018, 0.018, 1.3, 0, 0.1, 0); B(g, 0x8a8f94, 0.14, 0.2, 0.015, 0, -0.62, 0, { m: { metalness: 0.7, roughness: 0.4 } }); B(g, 0x6a4a2a, 0.1, 0.03, 0.03, 0, 0.78, 0); break; }
    case 'teddy': { const g = new THREE.Group(); g.position.set(0, -0.48, 0.07); arms[1].add(g); arms[1].userData.rx = -0.7; S(g, 0xb4783c, 0.09, 0, 0, 0); S(g, 0xb4783c, 0.07, 0, 0.1, 0.01); [-1, 1].forEach((s) => S(g, 0xb4783c, 0.03, s * 0.055, 0.16, 0.01)); S(g, 0x1a110c, 0.012, -0.025, 0.11, 0.07); S(g, 0x1a110c, 0.012, 0.025, 0.11, 0.07); break; }
    case 'camera': { const g = new THREE.Group(); g.position.set(0, 0.78, 0.24); body.add(g); B(g, 0x1a1a1a, 0.17, 0.11, 0.09, 0, 0, 0, { m: { metalness: 0.5 } }); C(g, 0x555a60, 0.04, 0.04, 0.06, 0, 0, 0.07, { rx: Math.PI / 2 }); TOR(body, 0x2a2a2a, 0.14, 0.01, 0, 1.02, 0.02, { rx: Math.PI / 2 }); break; }
    case 'flashlight': { const g = new THREE.Group(); g.position.set(0, -0.46, 0.04); arms[1].add(g); arms[1].userData.rx = -0.4; C(g, 0x222428, 0.025, 0.035, 0.18, 0, 0, 0.0, { rx: Math.PI / 2.3 }); C(g, 0xffe9a0, 0.04, 0.04, 0.02, 0, 0.0, 0.08, { rx: Math.PI / 2.3, m: { emissive: 0xffe9a0, emissiveIntensity: 1.5 } }); break; }
    case 'badge': S(body, 0xe0b84a, 0.045, 0.12 * w, 0.95, 0.17, 1, 1.2, 0.4, { m: { metalness: 0.8, roughness: 0.3 } }); break;
    case 'umbrella': { const g = new THREE.Group(); g.position.set(0.0, -0.46, 0); arms[1].add(g); C(g, 0x1a1a1a, 0.012, 0.012, 0.9, 0, -0.2, 0); C(g, 0x2a2a36, 0.016, 0.1, 0.5, 0, 0.45, 0); TOR(g, 0x5a3a1e, 0.04, 0.012, 0.04, -0.66, 0, { arc: Math.PI }); break; }
    case 'shawl': TOR(body, 0xd8c5e8, 0.17, 0.05, 0, 1.05, 0, { rx: Math.PI / 2 }); B(body, 0xd8c5e8, 0.2, 0.26, 0.03, 0, 0.92, 0.17); break;
    case 'sack': { const g = new THREE.Group(); g.position.set(0, 0.85, -0.26); body.add(g); S(g, 0x6a5a44, 0.2, 0, 0, 0, 1, 1.1, 0.8, { ol: 1.05 }); C(g, 0x4a3a28, 0.05, 0.1, 0.06, 0, 0.2, 0); break; }
  }
}
// penutup wajah penyelundup

function shadeHex(h, k) { const f = (v) => Math.max(0, Math.min(255, (v * k) | 0)); return (f(h >> 16 & 255) << 16) | (f(h >> 8 & 255) << 8) | f(h & 255); }
function shadeCss(h) { return '#' + h.toString(16).padStart(6, '0'); }

export function animFigure(f, t) {
  const u = f.userData; const r = u.refs; if (!r || u.still) return; const p = u.ph;
  const br = Math.sin(t * 1.6 + p);
  r.body.position.y = br * 0.01; r.body.scale.y = 1 + br * 0.01;
  r.head.rotation.y = Math.sin(t * 0.45 + p) * 0.28 + u.look; r.head.rotation.x = Math.sin(t * 0.7 + p * 1.3) * 0.04; r.head.rotation.z = Math.sin(t * 0.33 + p) * 0.03;
  [r.armL, r.armR].forEach((a, i) => { a.rotation.x = a.userData.rx + Math.sin(t * 1.1 + p + i) * 0.04; a.rotation.z = a.userData.rz + Math.sin(t * 0.9 + p * 2 + i) * 0.02; });
  r.legL.rotation.x = Math.sin(t * 0.6 + p) * 0.02; r.legR.rotation.x = -Math.sin(t * 0.6 + p) * 0.02;
}

// potret kecil tiap tokoh untuk antarmuka
let PORT = null;
export function portraits(ids) {
  if (PORT) return PORT; PORT = {};
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return PORT; }
  r.setSize(160, 200, false); r.setPixelRatio(1); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const sc = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(24, 0.8, 0.1, 20);
  sc.add(new THREE.HemisphereLight(0xdfe8ff, 0x6a4a30, 1.5)); const key = new THREE.DirectionalLight(0xffe2b8, 2.6); key.position.set(2.5, 3, 4); sc.add(key); const rim = new THREE.DirectionalLight(0x8fb0ff, 1.6); rim.position.set(-3, 2, -2); sc.add(rim);
  ids.forEach((id) => {
    try {
      const f = buildFigure(id); f.rotation.y = 0.28; sc.add(f); f.updateMatrixWorld(true); const hp = new THREE.Vector3(); f.userData.refs.head.getWorldPosition(hp);
      f.userData.refs.head.rotation.y = -0.1; cam.position.set(hp.x + 0.15, hp.y + 0.0, 2.85); cam.lookAt(hp.x, hp.y - 0.17, 0); r.render(sc, cam); PORT[id] = r.domElement.toDataURL('image/png'); sc.remove(f);
    } catch (e) { }
  });
  r.dispose(); try { r.forceContextLoss(); } catch (e) { }
  return PORT;
}
export const LOOKS = LOOK;
