// Panggung 3D Wisma Kenanga: rumah boneka malam badai, kamera, cahaya, hujan, tokoh
import * as THREE from 'three';
import { T, rep, rnd, reseed } from './tex.js';
import { buildFigure, animFigure } from './figs.js';
import { REG, M, MT, box, cyl, sph, pln, tor, glowSp, wall, W, D, WH, WT, mkAula, mkPerpus, mkDapur, mkKamar, mkKebun, mkLoteng } from './rooms.js';

const PX = 7.6, PZ = 6.6;
export const RP = { 1: [-PX, -PZ / 2], 0: [0, -PZ / 2], 3: [PX, -PZ / 2], 2: [-PX, PZ / 2], 4: [0, PZ / 2], 5: [PX, PZ / 2] };
const ROW1 = [2, 4, 5];

export class Stage {
  constructor(el, opt) {
    opt = opt || {}; this.el = el; this.onThunder = opt.onThunder || function () { }; this.names = opt.names || {};
    this.rooms = {}; this.figs = {}; this.t = 0; this.flash = 0; this.nextFlash = 5 + Math.random() * 7; this.inset = { r: 0, b: 0 }; this.focusId = null;
    this.cam = { az: 0, pol: 0.62, dist: 11, tx: 0, ty: 0.8, tz: 0, ttx: 0, tty: 0.8, ttz: 0, tdist: 14, over: false };
    this.mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
    this.quality = (function () { try { return localStorage.getItem('wk-gfx') || (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'sedang' : 'tinggi'); } catch (e) { return 'sedang'; } })();
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality === 'rendah' ? 1 : this.mobile ? 1.6 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    el.appendChild(r.domElement);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x070a16); this.scene.fog = new THREE.FogExp2(0x0a0e1e, 0.018);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);
    this.ambient = new THREE.AmbientLight(0x6a7ab0, 0.9); this.scene.add(this.ambient);
    this.hemi = new THREE.HemisphereLight(0x8fa8e8, 0x3a2a1c, 0.7); this.scene.add(this.hemi);
    const moon = this.moon = new THREE.DirectionalLight(0xaec4ff, 1.6); moon.position.set(-10, 22, 12); moon.castShadow = true; moon.shadow.mapSize.set(this.quality === 'tinggi' ? 2048 : 1024, this.quality === 'tinggi' ? 2048 : 1024);
    const sc = moon.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 12; sc.bottom = -12; sc.near = 4; sc.far = 60; moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; this.scene.add(moon);
    reseed(777); this.build(); this.buildEnv(); this.buildRain(); this.bind(); this.resize(); window.addEventListener('resize', () => this.resize());
    this.initBloom(); this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  async initBloom() {
    if (this.quality !== 'tinggi' || this.composer) return;
    try {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
      const c = new EffectComposer(this.renderer); c.addPass(new RenderPass(this.scene, this.camera)); this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.7, 0.9); c.addPass(this.bloom); c.addPass(new OutputPass()); this.composer = c; this.resize();
    } catch (e) { this.composer = null; }
  }
  setQuality(q) { try { localStorage.setItem('wk-gfx', q); } catch (e) { } location.reload(); }
  // ---------- rumah ----------
  build() {
    const S = {
      aula: { tex: T.damask('#5a2228', '#b98a4a'), wain: '#3a2414', curt: '#7a1f2a' },
      perp: { tex: T.damask('#1f3a2e', '#c9a04a', true), wain: '#3a2a1a', curt: '#244a38' },
      dap: { tex: T.tiles('#bfb9a8', '#a8a392', 16), tile: 2.4, base: '#4a5a5a', trim: 0x4a5a5a, leafc: '#5a4a3a' },
      kam: { tex: T.damask('#26385a', '#aab4cf', true), wain: '#2a1a10', curt: '#8f2f3a' },
      keb: { tex: T.brick('#7a4a3a'), tile: 2.0, base: '#3a2a22', leaf: false },
      lot: { tex: T.wood('#4a3826', 10), tile: 2.6, base: '#2a1c12', trim: 0x2a1a10, leafc: '#4a3a28' }
    };
    const core = T.plaster('#6e6252');
    // alas batu dan tanah
    const plinth = box(this.scene, 24.2, 1.0, 14.1, 0x2a2622, 0, -0.51, 0.1, { mat: MT(rep(T.cobble('#6a665e'), 8, 4), { roughness: 1 }), ns: true }); plinth.castShadow = false;
    box(this.scene, 24.3, 0.1, 0.3, 0xb8964a, 0, -0.05, 7.18, { m: { metalness: 0.7, roughness: 0.35 }, ns: true });
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), MT(rep(T.grass(), 60, 60), { roughness: 1, color: 0x6a7a6a })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -1.0; gnd.receiveShadow = true; this.scene.add(gnd);
    const defs = { 0: mkAula, 1: mkPerpus, 2: mkDapur, 3: mkKamar, 4: mkKebun, 5: mkLoteng };
    const spec = { 0: S.aula, 1: S.perp, 2: S.dap, 3: S.kam, 4: S.keb, 5: S.lot };
    const dz = 1.8; // pintu pada dz di depan pusat ruangan
    this.sink = []; this.tallGroup = null;
    Object.keys(RP).forEach((k) => {
      const id = +k; const g = new THREE.Group(); g.position.set(RP[id][0], 0, RP[id][1]); this.scene.add(g); const col = id === 1 || id === 2 ? 0 : (id === 3 || id === 5 ? 2 : 1); const row1 = ROW1.indexOf(id) >= 0;
      const bk = row1 ? new THREE.Group() : g; if (row1) g.add(bk);
      // dinding belakang (kecuali kebun: pagar balustrade)
      const bh = [];
      if (id === 0) { bh.push({ x: -2.45, y: 1.05, w: 0.95, h: 1.7 }, { x: 2.45, y: 1.05, w: 0.95, h: 1.7 }); } else if (id === 3) bh.push({ x: 0.45, y: 1.1, w: 0.9, h: 1.6 }); else if (id === 2) bh.push({ x: -2.0, y: 1.3, w: 1.2, h: 1.0 }); else if (id === 5) bh.push({ x: 0.5, y: 1.15, w: 1.5, h: 1.5 });
      if (id !== 4) wall(bk, { L: PX, x: 0, z: -D / 2, ry: 0, holes: bh, core: core, a: spec[id] });
      // dinding kiri: eksterior (kolom 0) atau batas dengan tetangga kiri
      let lh = [], b = null;
      if (id === 1) lh = [{ x: 0, y: 1.0, w: 1.4, h: 1.9 }]; if (id === 2) lh = [{ x: 0.5, y: 1.2, w: 1.1, h: 1.2 }];
      if (id === 0) { lh = [{ x: -dz, k: 'door', w: 1.2, open: 1.5 }]; b = S.perp; } if (id === 3) { lh = [{ x: -dz, k: 'door', w: 1.2, open: 1.5 }]; b = S.aula; }
      if (id === 4) { lh = [{ x: -dz + 0.4, k: 'door', w: 1.2, open: 1.5 }]; b = S.dap; } if (id === 5) b = S.keb;
      const lw = wall(g, { L: D + 0.3, x: -W / 2, z: 0, ry: Math.PI / 2, holes: lh, core: core, a: spec[id], b: b });
      if (id === 4) { /* sisi A kebun adalah bata; pintu belakang dapur terlihat dari dapur */ }
      if (id === 3) wall(g, { L: D + 0.3, x: W / 2 + 0.3, z: 0, ry: -Math.PI / 2, holes: [{ x: 0.4, y: 0.9, w: 1.0, h: 2.0 }], core: core, a: spec[id] });
      if (id === 5) wall(g, { L: D + 0.3, x: W / 2 + 0.3, z: 0, ry: -Math.PI / 2, holes: [{ x: 0.0, y: 1.3, w: 0.9, h: 1.0 }], core: core, a: spec[id] });
      if (id === 2 || id === 1) { /* ujung kiri sudah dibangun di atas */ }
      // pilaster sudut depan
      const info = { g: g, bk: bk, row1: row1 };
      if (id === 4) { const tall = new THREE.Group(); g.add(tall); this.tallGroup = tall; defs[id].call(this, g, bk, this, tall); }
      else defs[id].call(this, g, bk, this);
      if (row1 && id !== 4) this.sink.push(bk);
      const hl = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.3), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); hl.rotation.x = -Math.PI / 2; hl.position.y = 0.035; g.add(hl);
      const warm = id === 4 ? 0x7f9fe8 : id === 2 ? 0xffc890 : id === 1 ? 0xffd9a0 : 0xffbe78;
      const pl = new THREE.PointLight(warm, id === 4 ? 26 : id === 0 ? 46 : id === 2 ? 30 : 46, 15, 1.5); pl.position.set(0, 2.6, 0.2); g.add(pl);
      const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.nameTag(this.names[id] || ('Ruang ' + id), 'rgba(217,171,91,.9)'), transparent: true, depthWrite: false, depthTest: false })); lb.scale.set(3.4, 0.76, 1); lb.position.set(0, WH + 0.7, ROW1.indexOf(id) >= 0 ? D / 2 - 0.1 : -D / 2 + 0.2); lb.renderOrder = 10; g.add(lb);
      this.rooms[id] = { g: g, bk: bk, hl: hl, pl: pl, base: pl.intensity, lb: lb, ph: rnd() * 9, mul: 1 };
    });
    // pagar dan taman depan
    this.buildFront();
  }
  buildFront() {
    const s = this.scene;
    for (let i = 0; i < 34; i++) { const x = -11.8 + i * 0.7; if (Math.abs(x) < 1.6) continue; cyl(s, 0.025, 0.025, 1.0, 0x23262b, x, -0.5 + 0.5, 12.5, { m: { metalness: 0.7 } }); }
    // tangga ke halaman dan jalan
    [0, 1, 2].forEach((i) => box(s, 2.6 - i * 0.0, 0.18, 0.55, 0x8a8a86, 0, -0.1 - i * 0.18, 7.35 + i * 0.5, { m: { roughness: 0.95 } }));
    const road = pln(s, 2.2, 16, MT(rep(T.cobble('#8a8a86'), 1, 8), { roughness: 0.95 }), 0, -0.96, 14.5, { rx: -Math.PI / 2 }); road.castShadow = false;
    [-1.5, 1.5].forEach((x) => { box(s, 0.6, 2.2, 0.6, 0x8a8680, x, 0.1, 12.5, { m: { roughness: 0.9 } }); box(s, 0.75, 0.12, 0.75, 0x6a665e, x, 1.25, 12.5); box(s, 0.28, 0.32, 0.28, 0xd8ecff, x, 1.5, 12.5, { m: { emissive: 0x8fc0ff, emissiveIntensity: 1.8 }, ns: true }); glowSp(s, x, 1.5, 12.5, 2.2, 0x9fc4ff); });
  }
  buildEnv() {
    const s = this.scene;
    // langit
    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.MeshBasicMaterial({ map: (function () { return T.sky ? T.sky() : null; })() || null, color: 0x0a1226, side: THREE.BackSide, fog: false })); s.add(sky); this.sky = sky;
    const st = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) { const a = rnd() * 6.283, b = 0.15 + rnd() * 1.2; st[i * 3] = Math.cos(a) * Math.cos(b) * 140; st[i * 3 + 1] = Math.sin(b) * 140; st[i * 3 + 2] = Math.sin(a) * Math.cos(b) * 140; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(st, 3)); s.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 0.9, sizeAttenuation: false, transparent: true, opacity: 0.6, fog: false })));
    const mn = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color: 0xcfe0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); mn.scale.set(26, 26, 1); mn.position.set(-60, 60, -80); s.add(mn);
    // awan gelap
    for (let i = 0; i < 12; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.soft(), color: 0x10162a, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); c.scale.set(60 + rnd() * 40, 20 + rnd() * 10, 1); c.position.set((rnd() - 0.5) * 220, 50 + rnd() * 25, -70 - rnd() * 50); s.add(c); }
    // pepohonan keliling
    const lm = MT(rep(T.leaf(), 2, 2), { roughness: 0.9, color: 0x9fb09f });
    const tree = (x, z, sc) => { const t = new THREE.Group(); t.position.set(x, -1.0, z); s.add(t); cyl(t, 0.3 * sc, 0.5 * sc, 4 * sc, 0x3a2a1c, 0, 2 * sc, 0, { m: { roughness: 1 } }); [[0, 5.4, 0, 2.4], [1.2, 4.4, 0.4, 1.8], [-1.2, 4.6, -0.2, 1.9], [0.2, 6.6, 0.1, 1.7]].forEach((c) => sph(t, c[3] * sc, 0, c[0] * sc, c[1] * sc, c[2] * sc, { mat: lm, seg: 12 })); t.userData.sway = rnd() * 6; REG.sway.push(t); };
    for (let i = 0; i < 12; i++) tree(-24 + i * 4.4 + rnd() * 2, -12 - rnd() * 5, 1 + rnd() * 0.5);
    for (let i = 0; i < 6; i++) { tree(-17 - rnd() * 6, -6 + i * 4.5, 1 + rnd() * 0.4); tree(17 + rnd() * 6, -6 + i * 4.5, 1 + rnd() * 0.4); }
    for (let i = 0; i < 7; i++) { tree(-20 + i * 6.5 + rnd() * 2, 16 + rnd() * 5, 0.9 + rnd() * 0.5); }
    // semak depan
    for (let i = 0; i < 14; i++) { const x = -11 + i * 1.7; if (Math.abs(x) < 3) continue; sph(s, 0.7, 0x143018, x, -0.55, 10.2 + rnd() * 0.6, { s: [1.3, 0.85, 1], seg: 10 }); }
  }
  buildRain() {
    const N = this.mobile ? 700 : 1300; const pos = new Float32Array(N * 6); this.rain = { N: N, pos: pos, sp: new Float32Array(N) };
    const inHouse = (x, z) => x > -11.6 && x < 11.6 && z > -6.8 && z < 6.8 && !(Math.abs(x) < 3.65 && z > 0.1);
    for (let i = 0; i < N; i++) { let x, z; do { x = (Math.random() - 0.5) * 44; z = (Math.random() - 0.5) * 34 + 2; } while (inHouse(x, z)); const y = Math.random() * 16; const k = i * 6; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; pos[k + 3] = x - 0.06; pos[k + 4] = y + 0.7; pos[k + 5] = z; this.rain.sp[i] = 12 + Math.random() * 7; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.rainMesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xa8c0f0, transparent: true, opacity: 0.38 })); this.rainMesh.frustumCulled = false; this.scene.add(this.rainMesh);
  }
  // ---------- tokoh ----------
  makeFigure(p, me) {
    const f = buildFigure(p.id); const h = f.userData.h || 1; f.userData.pid = p.id;
    const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.nameTag(p.name, me ? 'rgba(255,210,122,1)' : 'rgba(217,171,91,.55)'), transparent: true, depthWrite: false, depthTest: false })); lb.scale.set(1.12, 0.25, 1); lb.position.y = (1.95 * h + 0.12) / h; lb.renderOrder = 11; f.add(lb); f.userData.lb = lb;
    if (me) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.58, 28), new THREE.MeshBasicMaterial({ color: 0xffd27a, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; f.add(ring); f.userData.ring = ring; }
    return f;
  }
  slot(i, n) { const cols = 6, sp = 1.06; const row = Math.floor(i / cols); const inRow = row === 0 ? Math.min(n, cols) : Math.min(n - cols, cols); const c = i % cols; const x = (c - (inRow - 1) / 2) * sp + (row % 2 ? 0.3 : -0.3); return [Math.max(-2.55, Math.min(2.55, x)), 0.9 + row * 1.25]; } // jaga jarak dari pintu di dinding kiri
  setFigures(roomId, list) {
    Object.keys(this.figs).forEach((k) => { const f = this.figs[k]; f.parent && f.parent.remove(f); }); this.figs = {};
    if (roomId == null) return; const rm = this.rooms[roomId]; if (!rm) return;
    list.forEach((p, i) => { const f = this.makeFigure(p, p.me); const s = this.slot(i, list.length); f.position.set(s[0], 0, s[1]); const sc = f.userData.h; f.scale.setScalar(0.01); f.userData.t0 = performance.now() + i * 90; f.userData.sc = sc; f.userData.lb.position.y = (1.95 * sc + 0.12 + (i % 2) * 0.22) / sc; rm.g.add(f); this.figs[p.id] = f; });
  }
  highlight(id) { Object.keys(this.rooms).forEach((k) => { this.rooms[k].hl.material.opacity = (+k === id) ? 0.1 : 0; }); }
  focus(id) { const p = RP[id]; this.focusId = id; const asp = this.camera.aspect || 1; this.cam.ttx = p[0]; this.cam.ttz = p[1] + 0.6; this.cam.tty = 0.7; this.cam.tdist = asp < 1 ? 12.5 + (1 - asp) * 20 : 12.5; this.cam.pol = 0.92; this.cam.over = false; this.highlight(id); }
  overview() { const asp = this.camera.aspect || 1; this.cam.ttx = 0; this.cam.ttz = 0.4; this.cam.tty = 0.6; this.cam.pol = 0.8; this.cam.tdist = asp < 1 ? 27 + (1 - asp) * 26 : 27; this.cam.over = true; }
  setDark(on) { this.dark = on; }
  setInset(r, b) { this.inset = { r: r, b: b }; this.resize(); }
  resize() {
    const w = this.el.clientWidth || window.innerWidth, h = this.el.clientHeight || window.innerHeight; this.renderer.setSize(w, h, false); if (this.composer) this.composer.setSize(w, h); this.camera.aspect = w / h;
    const dx = this.inset.r, dy = this.inset.b; if (dx || dy) this.camera.setViewOffset(w, h, dx / 2, dy / 2, w, h); else this.camera.clearViewOffset(); this.camera.updateProjectionMatrix();
    if (this.focusId != null && !this.cam.over) this.focus(this.focusId);
  }
  bind() {
    const el = this.renderer.domElement; const pts = {};
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointermove', (e) => {
      const p = pts[e.pointerId]; if (!p) return; const ks = Object.keys(pts);
      if (ks.length === 2) { const o = pts[ks.filter((k) => +k !== e.pointerId)[0]]; const d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y); this.cam.tdist = Math.max(6, Math.min(34, this.cam.tdist * (d0 / Math.max(1, d1)))); }
      else { this.cam.az = Math.max(-1.0, Math.min(1.0, this.cam.az - (e.clientX - p.x) * 0.006)); this.cam.pol = Math.max(0.4, Math.min(1.25, this.cam.pol - (e.clientY - p.y) * 0.005)); }
      p.x = e.clientX; p.y = e.clientY;
    });
    const up = (e) => { delete pts[e.pointerId]; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.cam.tdist = Math.max(6, Math.min(34, this.cam.tdist * (1 + e.deltaY * 0.001))); }, { passive: false });
  }
  loop(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.t += dt; const t = this.t; const c = this.cam; const k = 1 - Math.pow(0.001, dt);
    c.tx += (c.ttx - c.tx) * k; c.ty += (c.tty - c.ty) * k; c.tz += (c.ttz - c.tz) * k; c.dist += (c.tdist - c.dist) * k;
    const sp = Math.sin(c.pol), cp = Math.cos(c.pol); this.camera.position.set(c.tx + c.dist * sp * Math.sin(c.az), c.ty + c.dist * cp, c.tz + c.dist * sp * Math.cos(c.az)); this.camera.lookAt(c.tx, c.ty, c.tz);
    // cahaya ruangan: ruangan terfokus paling terang, lampu berkedip
    const darkMul = this.dark ? 0.1 : 1; const fk = 1 - Math.pow(0.02, dt);
    Object.keys(this.rooms).forEach((id) => {
      const r = this.rooms[id]; const tgt = (c.over || this.focusId === +id) ? 1 : 0.5; r.mul += (tgt - r.mul) * fk;
      let fl = 0.92 + 0.08 * Math.sin(t * 7 + r.ph) + 0.04 * Math.sin(t * 17 + r.ph * 2); if (+id === 0) fl = 0.88 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23);
      r.pl.intensity = r.base * darkMul * fl * r.mul; r.lb.visible = c.over;
    });
    // dinding depan baris 1 dan pohon kebun turun supaya ruangan di belakangnya terlihat
    const rowUp = c.over || (this.focusId != null && ROW1.indexOf(this.focusId) >= 0); const tallUp = c.over || this.focusId === 4;
    this.sink.forEach((g) => { const tgt = rowUp ? 0 : -(WH - 0.25); g.position.y += (tgt - g.position.y) * fk; });
    if (this.tallGroup) { const tgt = tallUp ? 0 : -3.4; this.tallGroup.position.y += (tgt - this.tallGroup.position.y) * fk; }
    // petir
    this.nextFlash -= dt; if (this.nextFlash <= 0) { this.flash = 1; this.nextFlash = 8 + Math.random() * 13; this.onThunder(); }
    this.flash = Math.max(0, this.flash - dt * 2.8); const fl2 = this.flash > 0.65 ? 1 : this.flash > 0.4 ? 0.15 : this.flash > 0.15 ? 0.75 : 0; const F = fl2 * this.flash;
    this.ambient.intensity = 0.9 + F * 3.2; this.moon.intensity = 1.6 + F * 2.4; this.scene.background.setRGB(0.027 + F * 0.22, 0.04 + F * 0.26, 0.09 + F * 0.4);
    REG.glass.forEach((m) => { const v = 1 + F * 3.4; m.color.setRGB(v, v, v * 1.05); });
    // api dan lilin berkedip
    REG.flames.forEach((f) => { const s = f.s * (0.9 + 0.12 * Math.sin(t * 11 + f.ph) + 0.06 * Math.sin(t * 27 + f.ph * 3)); f.sp.scale.set(s, s, 1); f.sp.material.opacity = 0.82 + 0.15 * Math.sin(t * 13 + f.ph * 2); });
    REG.sway.forEach((o) => { o.rotation.z = Math.sin(t * 0.9 + o.userData.sway) * 0.012; o.rotation.x = Math.sin(t * 0.7 + o.userData.sway * 2) * 0.01; });
    REG.steam.forEach((s) => { s.t += dt * 0.5; const u = s.t % 1; s.sp.position.set(s.x + Math.sin(s.t * 6 + s.x) * 0.06, s.y0 + u * 0.9, s.z); s.sp.scale.setScalar(0.18 + u * 0.45); s.sp.material.opacity = 0.34 * (1 - u); });
    REG.motes.forEach((m) => { if (m.kind === 'fly') { m.sp.position.set(m.cx + Math.sin(t * 0.5 + m.ph) * 0.9, m.cy + Math.sin(t * 0.8 + m.ph * 2) * 0.3, m.cz + Math.cos(t * 0.4 + m.ph) * 0.8); m.sp.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.5 + m.ph * 3)); } else { m.sp.position.set(m.cx + Math.sin(t * 0.2 + m.ph) * 0.4, m.cy + Math.sin(t * 0.3 + m.ph) * 0.3, m.cz + Math.cos(t * 0.25 + m.ph) * 0.4); } });
    if (this.pond) this.pond.material.emissiveIntensity = 0.5 + 0.2 * Math.sin(t * 1.2);
    // hujan
    const R = this.rain, P = R.pos; for (let i = 0; i < R.N; i++) { const kk = i * 6; let y = P[kk + 1] - R.sp[i] * dt; if (y < -1) y += 17; P[kk + 1] = y; P[kk + 4] = y + 0.7; }
    this.rainMesh.geometry.attributes.position.needsUpdate = true;
    // tokoh
    const tn = performance.now(); Object.keys(this.figs).forEach((id) => { const f = this.figs[id]; const a = Math.max(0, Math.min(1, (tn - f.userData.t0) / 420)); const s = a < 1 ? (1 - Math.pow(1 - a, 3)) * 1.1 : 1; f.scale.setScalar(Math.max(0.01, s * f.userData.sc)); animFigure(f, t); if (f.userData.ring) f.userData.ring.rotation.z = t * 1.5; });
    if (this.eyang) animFigure(this.eyang, t);
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }
}
