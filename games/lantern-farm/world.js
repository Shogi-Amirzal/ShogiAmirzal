import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildFigure, animFigure } from './figs.js';


export function createWorld(canvas, opts) {
opts = opts || {};
const LOW = !!opts.low;
const mist = []; const windU = []; // untuk screenshot: render satu frame pada waktu tertentu
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const R = (a, b) => a + (rnd() * (b - a));
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; };
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.1, y * 2.1) * 0.28 + vnoise(x * 4.3, y * 4.3) * 0.17;

// ---------- tekstur kanvas ----------
const ct = (w, h, fn, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const speckle = (g, w, h, n, cols, rmin, rmax, a) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * (0.4 + rnd() * 0.6); g.fillStyle = cols[(rnd() * cols.length) | 0]; const r = rmin + rnd() * (rmax - rmin); g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 6.283); g.fill(); } g.globalAlpha = 1; };
const TX = {
  thatch: ct(512, 512, (g, w, h) => { g.fillStyle = '#8c6f3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = rnd() * w, y = rnd() * h, l = 40 + rnd() * 90; g.strokeStyle = ['#b8975a', '#6e5428', '#a58446', '#d1b378', '#5a431f'][(rnd() * 5) | 0]; g.globalAlpha = 0.35 + rnd() * 0.5; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y + l); g.stroke(); } g.globalAlpha = 1; for (let y = 0; y < h; y += 64) { const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, 'rgba(30,18,6,.0)'); gr.addColorStop(0.85, 'rgba(30,18,6,.0)'); gr.addColorStop(1, 'rgba(30,18,6,.55)'); g.fillStyle = gr; g.fillRect(0, y, w, 64); } }, 3, 3),
  wood: ct(512, 512, (g, w, h) => { const n = 8; for (let i = 0; i < n; i++) { const x = i * w / n; g.fillStyle = ['#6b4a2c', '#5e4026', '#74512f', '#68472a'][i % 4]; g.fillRect(x, 0, w / n, h); for (let k = 0; k < 90; k++) { g.strokeStyle = 'rgba(30,16,6,' + (0.1 + rnd() * 0.2) + ')'; g.lineWidth = 1; const gx = x + rnd() * w / n; g.beginPath(); g.moveTo(gx, 0); g.bezierCurveTo(gx + 3, h / 3, gx - 3, 2 * h / 3, gx + 1, h); g.stroke(); } g.fillStyle = 'rgba(10,6,2,.7)'; g.fillRect(x, 0, 2, h); } speckle(g, w, h, 300, ['#3a2814', '#8a6a44'], 1, 3, 0.2); }, 2, 1),
  rock: ct(512, 512, (g, w, h) => { g.fillStyle = '#7d7568'; g.fillRect(0, 0, w, h); speckle(g, w, h, 700, ['#5a5348', '#968c7c', '#6c6558', '#a89e8c'], 4, 26, 0.35); speckle(g, w, h, 160, ['#5f7a3a', '#4c6a2c', '#74893f'], 6, 22, 0.4); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(30,26,20,.5)'; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }, 2, 2),
  ground: ct(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1600, ['#cfcfcf', '#ececec', '#b8b8b8', '#f6f6f6'], 1, 5, 0.5); for (let i = 0; i < 2600; i++) { g.strokeStyle = ['#d0d0d0', '#f4f4f4', '#bdbdbd'][(rnd() * 3) | 0]; g.globalAlpha = 0.5; g.lineWidth = 1; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 8); g.stroke(); } g.globalAlpha = 1; }, 26, 26),
  tile: ct(256, 256, (g, w, h) => { g.fillStyle = '#4a4e57'; g.fillRect(0, 0, w, h); const rows = 8, cols = 8; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c + (r % 2) * 0.5) * w / cols, y = r * h / rows; const gr = g.createLinearGradient(0, y, 0, y + h / rows); gr.addColorStop(0, '#6a707c'); gr.addColorStop(1, '#2c2f36'); g.fillStyle = gr; g.fillRect(x + 1, y + 1, w / cols - 2, h / rows - 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + h / rows - 3, w / cols, 3); } speckle(g, w, h, 80, ['#6f8a4a'], 2, 6, 0.3); }, 3, 3),
  bamboo: ct(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#4f7a2a'); gr.addColorStop(0.5, '#9bc255'); gr.addColorStop(1, '#3f6a22'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(30,50,10,.8)'; g.fillRect(0, y, w, 4); g.fillStyle = 'rgba(210,230,140,.5)'; g.fillRect(0, y + 4, w, 2); } }, 1, 1),
  leaf: ct(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22 + (rnd() - 0.5) * 0.1; g.save(); g.translate(w * 0.5, h * 0.95); g.rotate(a); g.fillStyle = ['#7aa73a', '#93bf4a', '#5f8c2c'][i % 3]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -50, 0, -h * 0.9); g.quadraticCurveTo(-10, -50, 0, 0); g.fill(); g.restore(); } }, 1, 1),
  maple: ct(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 38; i++) { g.fillStyle = ['#d8532a', '#e8802f', '#c23a22', '#f0a43a', '#b8402a'][(rnd() * 5) | 0]; g.beginPath(); g.arc(rnd() * w, rnd() * h, 8 + rnd() * 14, 0, 6.283); g.fill(); } }, 1, 1),
  water: ct(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f8f9a'); gr.addColorStop(1, '#2f7686'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.1 + rnd() * 0.45) + ')'; g.lineWidth = 1 + rnd() * 2; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 + rnd() * 20, y + 6, x + 30 + rnd() * 40, y); g.stroke(); } }, 1, 1),
  fall: ct(128, 256, (g, w, h) => { g.fillStyle = '#cfe9ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(' + (255 - (rnd() * 90 | 0)) + ',255,255,' + (0.25 + rnd() * 0.6) + ')'; g.lineWidth = 2 + rnd() * 5; const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 6, h); g.stroke(); } }, 1, 1),
  shaft: ct(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,230,170,0)'); gr.addColorStop(0.5, 'rgba(255,230,170,1)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); }, 1, 1),
  glow: ct(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 1, 1)
};
TX.water.wrapS = TX.water.wrapT = THREE.RepeatWrapping; TX.fall.wrapS = TX.fall.wrapT = THREE.RepeatWrapping;

// ---------- renderer, scene ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOW ? 1 : 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
let skyMat = null; const scene = new THREE.Scene(); const FOG = 0xefd9a8; scene.fog = new THREE.FogExp2(FOG, 0.0042);
const camera = new THREE.PerspectiveCamera(27, 1, 1, 400);
const SUN = new THREE.Vector3(-30, 34, -6).normalize();
const sun = new THREE.DirectionalLight(0xffd9a0, 3.3); sun.position.copy(SUN).multiplyScalar(60); sun.castShadow = true; sun.shadow.mapSize.set(LOW ? 1024 : 4096, LOW ? 1024 : 4096); { const c = sun.shadow.camera; c.left = -24; c.right = 24; c.top = 22; c.bottom = -22; c.near = 10; c.far = 130; } sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; scene.add(sun);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x7a6a3a, 0.85); scene.add(hemi);
const fill = new THREE.DirectionalLight(0xffb878, 0.5); fill.position.set(30, 8, 30); scene.add(fill);

// langit
{ const m = skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, top: { value: new THREE.Color(.36,.52,.78) }, mid: { value: new THREE.Color(.93,.80,.58) }, low: { value: new THREE.Color(.98,.88,.66) } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 sun,top,mid,low;void main(){float h=clamp(d.y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.2,h));c=mix(c,top,smoothstep(.15,.75,h));float s=max(dot(d,normalize(sun)),0.);c+=vec3(1.,.8,.45)*pow(s,10.)*.7+vec3(1.,.9,.6)*pow(s,120.);gl_FragColor=vec4(c,1.);}' }); const sk = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), m); scene.add(sk); }
// awan lembut
for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xfff1d8, transparent: true, opacity: 0.35, depthWrite: false, fog: false })); s.scale.set(R(40, 90), R(10, 22), 1); s.position.set(R(-160, 160), R(45, 90), R(-190, -120)); scene.add(s); }

// ---------- medan ----------
const SC = new THREE.CatmullRomCurve3([[-3, 0, -9.2], [-2.6, 0, -6.4], [0.8, 0, -4.8], [4.8, 0, -3.4], [7.2, 0, 0.2], [6.6, 0, 4.2], [8.8, 0, 8.4], [12.5, 0, 13]].map(p => new THREE.Vector3(...p)));
const SP = SC.getSpacedPoints(240);
const distStream = (x, z) => { let d = 1e9; for (let i = 0; i < SP.length; i += 2) { const dx = x - SP[i].x, dz = z - SP[i].z; const q = dx * dx + dz * dz; if (q < d) d = q; } return Math.sqrt(d); };
const PADDY = { cx: 0.8, cz: 1.4, w: 8.2, d: 5.6, rot: -0.22 };
const inPaddy = (x, z, m = 0) => { const c = Math.cos(-PADDY.rot), s = Math.sin(-PADDY.rot); const dx = x - PADDY.cx, dz = z - PADDY.cz; const lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < PADDY.w / 2 + m && Math.abs(lz) < PADDY.d / 2 + m; };
const hAt = (x, z) => {
  let h = (fbm(x * 0.12, z * 0.12) - 0.45) * 0.9;
  h += sstep(-8.6, -17, z) * (7 + fbm(x * 0.09 + 3, z * 0.09) * 9);
  h += sstep(10, 24, Math.abs(x)) * 4.5 * fbm(x * 0.1, z * 0.1 + 9);
  const ds = distStream(x, z); h -= (1 - sstep(0.7, 2.4, ds)) * 0.5;
  if (inPaddy(x, z, 0.5)) { h = h * 0.1 - 0.15; }
  return h;
};
{ const N = LOW ? 110 : 190; const S = 90; const g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const col = new Float32Array(p.count * 3); const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const h = hAt(x, z); p.setY(i, h); const n = fbm(x * 0.35, z * 0.35); const dirt = sstep(0.62, 0.85, fbm(x * 0.2 + 7, z * 0.2)) * 0.8; c.setRGB(0.36 + n * 0.12, 0.52 + n * 0.1, 0.2 + n * 0.05); const d = new THREE.Color(0.55, 0.42, 0.26); c.lerp(d, dirt); if (inPaddy(x, z, 0.5)) c.setRGB(0.3, 0.28, 0.14); const ds = distStream(x, z); c.lerp(new THREE.Color(0.5, 0.45, 0.35), 1 - sstep(0.8, 1.9, ds)); c.lerp(new THREE.Color(0.52, 0.5, 0.44), sstep(4, 11, h)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TX.ground, vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; scene.add(m); }

// aliran air
{ const pts = SC.getSpacedPoints(160); const pos = [], uv = [], idx = []; for (let i = 0; i < pts.length; i++) { const t = SC.getTangentAt(i / (pts.length - 1)); const nx = -t.z, nz = t.x; const w = 0.85 + Math.sin(i * 0.3) * 0.15; const y = -0.2; pos.push(pts[i].x + nx * w, y, pts[i].z + nz * w, pts[i].x - nx * w, y, pts[i].z - nz * w); uv.push(0, i * 0.12, 1, i * 0.12); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TX.water, roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.92, emissive: 0x1a4a58, emissiveIntensity: 0.35, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); }

// ---------- batu ----------
const rockGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 0.78 + hash(Math.round(x * 4), Math.round(z * 4) + Math.round(y * 5)) * 0.5; p.setXYZ(i, x * n, y * n * 0.8, z * n); } g.computeVertexNormals(); return g; })();
const rockMat = new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 0.95 });
const rocks = []; const addRock = (x, y, z, s, sy = 0.8) => rocks.push([x, y, z, s, sy, rnd() * 6]);
// tebing air terjun
for (let i = 0; i < 30; i++) addRock(R(-9.5, 3.5), R(0, 7.5), R(-14, -11.6), R(2, 4.2), R(0.8, 1.4));
for (let i = 0; i < 14; i++) { const x = R(-8, 1.5); if (Math.abs(x + 3.4) < 1.8) continue; addRock(x, R(0, 3.5), R(-10.9, -10.3), R(0.7, 1.4)); }
for (let i = 0; i < 14; i++) addRock(R(-6.5, -1), R(0.1, 0.6), R(-9.7, -8.2), R(0.3, 0.7));
// batu di tepi sungai dan petak
for (let i = 0; i < 60; i++) { const t = rnd(); const p = SC.getPointAt(t); const o = (rnd() > 0.5 ? 1 : -1) * R(0.9, 1.4); addRock(p.x + o * 0.6 + R(-0.3, 0.3), -0.2, p.z + R(-0.4, 0.4), R(0.16, 0.38), 0.7); }
// tembok bendungan padi
const bundStones = []; { const c = Math.cos(PADDY.rot), s = Math.sin(PADDY.rot); const edges = [[-PADDY.w / 2, -PADDY.d / 2, PADDY.w / 2, -PADDY.d / 2], [PADDY.w / 2, -PADDY.d / 2, PADDY.w / 2, PADDY.d / 2], [PADDY.w / 2, PADDY.d / 2, -PADDY.w / 2, PADDY.d / 2], [-PADDY.w / 2, PADDY.d / 2, -PADDY.w / 2, -PADDY.d / 2]]; edges.forEach(e => { const L = Math.hypot(e[2] - e[0], e[3] - e[1]); const n = Math.round(L / 0.42); for (let i = 0; i < n; i++) { const t = i / n; const lx = e[0] + (e[2] - e[0]) * t, lz = e[1] + (e[3] - e[1]) * t; const x = PADDY.cx + lx * c - lz * s, z = PADDY.cz + lx * s + lz * c; addRock(x, -0.02, z, R(0.22, 0.34), 0.75); if (rnd() > 0.45) addRock(x + R(-0.1, 0.1), 0.2, z + R(-0.1, 0.1), R(0.16, 0.26), 0.7); } }); }
{ const m = new THREE.InstancedMesh(rockGeo, rockMat, rocks.length); const d = new THREE.Object3D(); const cc = new THREE.Color(); rocks.forEach((r, i) => { d.position.set(r[0], r[1], r[2]); d.rotation.set(0, r[5], 0); d.scale.set(r[3], r[3] * r[4], r[3] * R(0.8, 1.15)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); cc.setRGB(1.1 + rnd() * 0.25, 1.1 + rnd() * 0.25, 1.05 + rnd() * 0.25); m.setColorAt(i, cc); }); m.castShadow = true; m.receiveShadow = true; scene.add(m); }

// air terjun
const fallMat = new THREE.MeshBasicMaterial({ map: TX.fall, transparent: true, opacity: 0.88, fog: true });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 7.4), fallMat); m.position.set(-3, 3.9, -9.9); m.rotation.x = -0.12; scene.add(m); const m2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 5.6), fallMat); m2.position.set(-4.5, 2.9, -10.0); m2.rotation.x = -0.1; scene.add(m2);
  for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false })); s.scale.set(R(2, 3.6), R(1.4, 2.4), 1); s.position.set(-3 + R(-1.6, 1.6), R(0.3, 1.2), -8.9 + R(-0.4, 0.6)); s.userData = { ph: rnd() * 6, y0: s.position.y }; mist.push(s); scene.add(s); } }

// ---------- utilitas bangunan ----------
const stdBox = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const woodMat = new THREE.MeshStandardMaterial({ map: TX.wood, roughness: 0.85 }); const darkWood = new THREE.MeshStandardMaterial({ color: 0x3e2a18, roughness: 0.9 });
const thatchMat = new THREE.MeshStandardMaterial({ map: TX.thatch, roughness: 1 }); const tileMat = new THREE.MeshStandardMaterial({ map: TX.tile, roughness: 0.7 });
const winMat = new THREE.MeshStandardMaterial({ color: 0xffd890, emissive: 0xffa748, emissiveIntensity: 1.5, roughness: 0.6 });
function gableRoof(w, d, h, over, mat) { const g = new THREE.Group(); const half = w / 2 + over; const slope = Math.hypot(half, h); const ang = Math.atan2(h, half); [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.34, d + over * 2), mat); m.position.set(s * half / 2, h / 2, 0); m.rotation.z = -s * ang; m.castShadow = true; m.receiveShadow = true; g.add(m); });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, d + over * 2 + 0.4, 10), new THREE.MeshStandardMaterial({ map: TX.thatch, roughness: 1, color: 0xcfa86a })); ridge.rotation.x = Math.PI / 2; ridge.position.y = h + 0.12; ridge.castShadow = true; g.add(ridge);
  [-1, 1].forEach(s => { const gab = new THREE.Mesh(new THREE.BufferGeometry(), woodMat); const v = new Float32Array([-half, 0, 0, half, 0, 0, 0, h, 0]); gab.geometry.setAttribute('position', new THREE.BufferAttribute(v, 3)); gab.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1]), 2)); gab.geometry.computeVertexNormals(); gab.position.z = s * (d / 2 + over - 0.02); gab.rotation.y = s > 0 ? 0 : Math.PI; gab.castShadow = true; g.add(gab); });
  return g; }
function house(x, z, ry, w, d, wallH) {
  const g = new THREE.Group(); g.position.set(x, hAt(x, z) + 0.02, z); g.rotation.y = ry;
  const base = stdBox(w + 0.5, 0.5, d + 0.5, new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1 })); base.position.y = 0.2; g.add(base);
  const walls = stdBox(w, wallH, d, woodMat); walls.position.y = 0.45 + wallH / 2; g.add(walls);
  // rangka kayu
  for (let i = 0; i <= 4; i++) { const p = stdBox(0.16, wallH + 0.1, 0.16, darkWood); p.position.set(-w / 2 + i * w / 4, 0.45 + wallH / 2, d / 2 + 0.02); g.add(p); const p2 = p.clone(); p2.position.z = -d / 2 - 0.02; g.add(p2); }
  const beam = stdBox(w + 0.3, 0.16, 0.2, darkWood); beam.position.set(0, 0.45 + wallH, d / 2 + 0.02); g.add(beam); const b2 = beam.clone(); b2.position.z = -d / 2 - 0.02; g.add(b2);
  // jendela kertas bercahaya
  for (let i = 0; i < 3; i++) { const win = stdBox(0.95, 0.95, 0.08, winMat); win.position.set(-w / 2 + (i + 0.5) * w / 3, 0.45 + wallH * 0.58, d / 2 + 0.03); g.add(win); for (let k = 0; k < 2; k++) { const bar = stdBox(0.05, 1.0, 0.1, darkWood); bar.position.set(win.position.x + (k - 0.5) * 0.48 * 0.0 + (k ? 0.22 : -0.22), win.position.y, d / 2 + 0.06); g.add(bar); } const hb = stdBox(1.0, 0.05, 0.1, darkWood); hb.position.set(win.position.x, win.position.y, d / 2 + 0.06); g.add(hb); }
  const door = stdBox(1.0, 1.7, 0.1, darkWood); door.position.set(w / 2 - 0.9, 0.45 + 0.85, d / 2 + 0.04); g.add(door); const door2 = stdBox(0.8, 1.5, 0.08, winMat); door2.position.set(w / 2 - 0.9, 0.45 + 0.85, d / 2 + 0.09); g.add(door2);
  // beranda dan tangga
  const porch = stdBox(w * 0.6, 0.12, 1.1, woodMat); porch.position.set(-w * 0.1, 0.55, d / 2 + 0.6); g.add(porch); [-1, 1].forEach(s => { const pst = stdBox(0.12, 1.0, 0.12, darkWood); pst.position.set(-w * 0.1 + s * w * 0.28, 0.95, d / 2 + 1.1); g.add(pst); });
  const roof = gableRoof(w, d, wallH * 0.95, 0.75, thatchMat); roof.position.y = 0.45 + wallH + 0.05; g.add(roof);
  // jerami menjuntai di tepi atap
  const fr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 5), new THREE.MeshStandardMaterial({ color: 0xb08a4c, roughness: 1 }), 130); const dd = new THREE.Object3D(); let k = 0; for (let i = 0; i < 65; i++) { const t = (i / 64 - 0.5) * (d + 1.4); [-1, 1].forEach(s => { dd.position.set(s * (w / 2 + 0.62 + R(-0.05, 0.05)), 0.45 + wallH + 0.04 + R(-0.05, 0.02), t); dd.rotation.set(R(-0.2, 0.2), 0, s * R(0.1, 0.35)); dd.scale.set(1, R(0.8, 1.5), 1); dd.updateMatrix(); fr.setMatrixAt(k++, dd.matrix); }); } g.add(fr);
  // tong, keranjang, kayu bakar
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.38, 14), woodMat); b.position.set(w / 2 + 0.5, 0.2 + hAt(x, z) * 0 + 0.0, R(-0.4, 0.4) + (i - 1) * 0.5); b.castShadow = true; g.add(b); }
  scene.add(g); return g; }
const H1 = house(-7.3, 0.4, 0.25, 6.2, 3.9, 2.35);
house(-8.8, -5.6, -0.3, 3.4, 2.6, 1.9);
// lumbung ubin di dekat sungai (seperti referensi)
{ const g = new THREE.Group(); const x = 9.2, z = 2.6; g.position.set(x, hAt(x, z), z); g.rotation.y = -0.5; const base = stdBox(3.3, 0.45, 2.6, new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1 })); base.position.y = 0.15; g.add(base); const w = stdBox(2.8, 1.5, 2.1, woodMat); w.position.y = 1.1; g.add(w); const r = gableRoof(2.8, 2.1, 1.0, 0.6, tileMat); r.position.y = 1.85; g.add(r); const wn = stdBox(0.7, 0.7, 0.08, winMat); wn.position.set(0.5, 1.2, 1.08); g.add(wn); scene.add(g); }
// kincir air
const wheel = new THREE.Group(); { const x = 5.5, z = -2.6; wheel.position.set(x, 1.9, z); wheel.rotation.y = 0.4; const rim = new THREE.TorusGeometry(1.5, 0.09, 8, 36); [-0.35, 0.35].forEach(zz => { const t = new THREE.Mesh(rim, woodMat); t.position.z = zz; t.castShadow = true; wheel.add(t); }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const sp = stdBox(3.0, 0.1, 0.1, woodMat); sp.rotation.z = a; wheel.add(sp); const bk = stdBox(0.1, 0.5, 0.8, woodMat); bk.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); bk.rotation.z = a; wheel.add(bk); } const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 10), darkWood); axle.rotation.x = Math.PI / 2; wheel.add(axle); scene.add(wheel); [-0.95, 0.95].forEach(s => { const p = stdBox(0.22, 2.2, 0.22, darkWood); p.position.set(x + Math.sin(0.4) * s * 0 + s * Math.cos(0.4) * 0.0, 1.0, z + s * 0.9 * Math.cos(0.4)); p.position.x = x - s * 0.9 * Math.sin(0.4); scene.add(p); }); }
// saluran bambu dari air terjun ke kincir
{ const pts = [new THREE.Vector3(-1.8, 3.0, -9.2), new THREE.Vector3(-0.4, 2.7, -8.2), new THREE.Vector3(1.8, 2.5, -6.6), new THREE.Vector3(4.2, 2.45, -4.2), new THREE.Vector3(5.5, 3.5, -2.8)]; const cu = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cu, 40, 0.16, 8, false); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TX.bamboo, roughness: 0.6, color: 0xc7d68a })); m.castShadow = true; scene.add(m); for (let i = 1; i < 4; i++) { const p = cu.getPointAt(i / 4); const leg = stdBox(0.14, p.y - hAt(p.x, p.z), 0.14, darkWood); leg.position.set(p.x, (p.y + hAt(p.x, p.z)) / 2, p.z); scene.add(leg); } }
// jembatan kayu
{ const g = new THREE.Group(); const x = 7.0, z = 3.9; g.position.set(x, 0.18, z); g.rotation.y = 0.9; for (let i = 0; i < 12; i++) { const pl = stdBox(0.34, 0.08, 1.5, woodMat); pl.position.set(-2.1 + i * 0.38, 0.12 + Math.sin(i / 11 * Math.PI) * 0.22, 0); g.add(pl); } [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) { const p = stdBox(0.1, 0.7, 0.1, darkWood); p.position.set(-2 + i * 1.0, 0.55 + Math.sin(i / 4 * Math.PI) * 0.22, s * 0.76); g.add(p); } const rl = stdBox(4.6, 0.08, 0.08, darkWood); rl.position.set(0, 0.9, s * 0.76); g.add(rl); }); scene.add(g); }
// lentera batu
function lantern(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.scale.setScalar(s); const m = new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 0.9, color: 0xcfc8b8 }); const add = (geo, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; }; add(new THREE.CylinderGeometry(0.28, 0.34, 0.2, 8), 0.1); add(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 8), 0.55); add(new THREE.CylinderGeometry(0.34, 0.2, 0.14, 8), 0.97); const lit = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), new THREE.MeshStandardMaterial({ color: 0xffd890, emissive: 0xff9a40, emissiveIntensity: 1.6 })); lit.position.y = 1.18; g.add(lit); add(new THREE.ConeGeometry(0.5, 0.34, 8), 1.46); add(new THREE.SphereGeometry(0.09, 8, 6), 1.68); scene.add(g); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); gl.scale.set(1.8, 1.8, 1); gl.position.set(x, hAt(x, z) + 1.2 * s, z); scene.add(gl); }
lantern(-1.6, -2.6, 1.3); lantern(9.5, 6.2, 1.1);

// ---------- tumbuhan ----------
// padi
{ const bg = new THREE.BufferGeometry(); const verts = [], norms = [], uvs = []; const seg = 4; for (let i = 0; i < seg; i++) { const t0 = i / seg, t1 = (i + 1) / seg; const bend = t => t * t * 0.45; const w0 = 0.05 * (1 - t0), w1 = 0.05 * (1 - t1); const y0 = t0 * 1.0, y1 = t1 * 1.0, z0 = bend(t0), z1 = bend(t1); verts.push(-w0, y0, z0, w0, y0, z0, -w1, y1, z1, w0, y0, z0, w1, y1, z1, -w1, y1, z1); for (let k = 0; k < 6; k++) { norms.push(0, 0.3, 1); uvs.push(0, 0); } } bg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
  const N = 0; const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide }); const uT = { value: 0 }; mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = uT; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float wv = sin(uTime*1.6 + instanceMatrix[3].x*0.8 + instanceMatrix[3].z*0.6)*0.5+sin(uTime*2.7 + instanceMatrix[3].z*1.3)*0.25; transformed.x += wv*0.16*position.y*position.y; transformed.z += wv*0.07*position.y;'); }; windU.push(uT);
  const m = new THREE.InstancedMesh(bg, mat, N); const d = new THREE.Object3D(); const c = new THREE.Color(); const cs = Math.cos(PADDY.rot), sn = Math.sin(PADDY.rot);
  for (let i = 0; i < N; i++) { const lx = (rnd() - 0.5) * (PADDY.w - 0.5), lz = (rnd() - 0.5) * (PADDY.d - 0.5); d.position.set(PADDY.cx + lx * cs - lz * sn, -0.13, PADDY.cz + lx * sn + lz * cs); d.rotation.set(0, rnd() * 6.283, 0); const s = R(0.9, 1.6); d.scale.set(1, s, 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); const f = rnd(); c.setRGB(0.38 + f * 0.25, 0.62 + f * 0.22, 0.16 + f * 0.08); m.setColorAt(i, c); }
  m.receiveShadow = true; scene.add(m); }
// rumput liar
{ const bg = new THREE.PlaneGeometry(0.08, 0.42, 1, 2); bg.translate(0, 0.21, 0); const N = LOW ? 6000 : 16000; const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }); const m = new THREE.InstancedMesh(bg, mat, N); const d = new THREE.Object3D(); const c = new THREE.Color(); let n = 0; for (let tries = 0; tries < N * 3 && n < N; tries++) { const x = R(-24, 24), z = R(-10, 24); if (inPaddy(x, z, 0.8) || distStream(x, z) < 1.3 || (x > -11 && x < -3.5 && z > -2 && z < 3)) continue; const y = hAt(x, z); if (y > 3) continue; d.position.set(x, y, z); d.rotation.set(R(-0.2, 0.2), rnd() * 6.283, R(-0.2, 0.2)); d.scale.set(R(0.7, 1.2), R(0.4, 1.1), 1); d.updateMatrix(); m.setMatrixAt(n, d.matrix); c.setRGB(R(0.3, 0.5), R(0.55, 0.78), R(0.15, 0.25)); m.setColorAt(n, c); n++; } m.count = n; m.receiveShadow = true; scene.add(m); }
// bambu
{ const grove = []; for (let i = 0; i < 90; i++) { const x = R(8.5, 17), z = R(-9, 0.5); if (distStream(x, z) < 1.8) continue; grove.push([x, z, R(5.5, 9), R(0.1, 0.17)]); }
  const lm = new THREE.MeshStandardMaterial({ map: TX.leaf, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }); const stalks = new THREE.Group(); const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5), lm, grove.length * 6); const d = new THREE.Object3D(); let k = 0;
  grove.forEach(b => { const geo = new THREE.CylinderGeometry(b[3] * 0.75, b[3], b[2], 8, 1); const uvs = geo.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setY(i, uvs.getY(i) * b[2] / 4); const s = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TX.bamboo, roughness: 0.5 })); const y = hAt(b[0], b[1]); s.position.set(b[0], y + b[2] / 2 - 0.1, b[1]); s.rotation.set(R(-0.05, 0.05), 0, R(-0.06, 0.06)); s.castShadow = true; stalks.add(s); for (let j = 0; j < 6; j++) { d.position.set(b[0] + R(-0.5, 0.5), y + b[2] * (0.5 + j * 0.09) + R(-0.3, 0.3), b[1] + R(-0.5, 0.5)); d.rotation.set(R(-0.4, 0.4), rnd() * 6.283, R(-0.5, 0.5)); const sc = R(0.9, 1.6); d.scale.set(sc, sc, sc); d.updateMatrix(); leaves.setMatrixAt(k++, d.matrix); } }); scene.add(stalks); leaves.castShadow = true; scene.add(leaves); }
// pohon pinus
function pine(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.scale.setScalar(s); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x4c3a26, roughness: 1 })); trunk.position.y = 1.6; trunk.castShadow = true; g.add(trunk); for (let i = 0; i < 7; i++) { const r = 1.5 - i * 0.17; const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.27 + R(-0.02, 0.02), 0.45, 0.2 + i * 0.012), roughness: 0.95 }); const cl = new THREE.Mesh(new THREE.ConeGeometry(r, 0.95, 9, 1), lm); cl.position.set(R(-0.12, 0.12), 1.8 + i * 0.5, R(-0.12, 0.12)); cl.rotation.y = rnd() * 6; cl.castShadow = true; g.add(cl); } scene.add(g); }
[[-14.5, -3, 1.1], [-13.5, 5, 0.9], [-17, 9, 1.2], [-11.5, -9, 1.2], [21, 12, 1.1], [-8, 15, 1.0], [17.5, 1.5, 1.1], [-19, -1, 1.3], [-15.5, 1.5, 1.0], [6, -11.5, 1.2]].forEach(p => pine2(...p));
// pohon maple oranye
function maple(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.scale.setScalar(s); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 3.0, 8), new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 1 })); trunk.position.y = 1.5; trunk.castShadow = true; g.add(trunk); const lm = new THREE.MeshStandardMaterial({ map: TX.maple, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }); const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5), lm, 140); const d = new THREE.Object3D(); for (let i = 0; i < 140; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 2.3; d.position.set(Math.cos(a) * r, 3.2 + R(0, 2.2) * (1 - r / 3), Math.sin(a) * r); d.rotation.set(R(-1, 1), rnd() * 6.283, R(-1, 1)); const sc = R(0.7, 1.4); d.scale.set(sc, sc, sc); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.castShadow = true; g.add(im); scene.add(g); }
maple(17.5, 11.5, 0.8); maple(-11.8, 9.5, 0.7); maple(15.5, -3.6, 0.7);
// kebun dan semak kecil dekat rumah
for (let i = 0; i < 26; i++) { const x = R(-11.5, -3.2), z = R(-2.5, 3.6); const y = hAt(x, z); if (x > -10.8 && x < -3.6 && z > -2 && z < 3) continue; const b = new THREE.Mesh(new THREE.SphereGeometry(R(0.25, 0.5), 8, 6), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(R(0.22, 0.3), 0.55, R(0.25, 0.4)), roughness: 0.9 })); b.position.set(x, y + 0.2, z); b.scale.y = 0.7; b.castShadow = true; scene.add(b); }
// bunga
{ const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 120); const d = new THREE.Object3D(); const c = new THREE.Color(); for (let i = 0; i < 120; i++) { const x = R(-12, 12), z = R(2, 14); if (inPaddy(x, z, 0.8) || distStream(x, z) < 1.2) { d.scale.set(0, 0, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); continue; } d.position.set(x, hAt(x, z) + 0.25, z); d.scale.set(1, 1, 1); d.rotation.set(0, 0, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); c.set(['#f4e7a6', '#e89ab0', '#ffffff', '#f0b050'][(rnd() * 4) | 0]); im.setColorAt(i, c); } scene.add(im); }

// ---------- penduduk ----------
const folks = []; [].forEach(([id, x, z, ry], i) => { const f = buildFigure(id); f.scale.multiplyScalar(1.25); f.position.set(x, inPaddy(x, z, 0) ? -0.1 : hAt(x, z), z); f.rotation.y = ry; scene.add(f); folks.push(f); });

// cahaya matahari: sinar dan debu
const shafts = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(R(2.5, 5), 34), new THREE.MeshBasicMaterial({ map: TX.shaft, transparent: true, opacity: R(0.1, 0.2), depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.set(R(-14, 6), 10, R(-14, -6)); m.lookAt(m.position.clone().add(SUN)); m.rotateX(Math.PI / 2); m.position.add(SUN.clone().multiplyScalar(-6)); shafts.push(m); scene.add(m); }
const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xfff0c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sunSpr.scale.set(90, 90, 1); sunSpr.position.copy(SUN).multiplyScalar(210); scene.add(sunSpr);
// serbuk dan kupu-kupu
const motes = []; for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xfff0b0, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(R(0.08, 0.18)); s.userData = { x: R(-14, 12), y: R(0.6, 5), z: R(-8, 10), ph: rnd() * 9, sp: R(0.2, 0.6) }; motes.push(s); scene.add(s); }

// ---------- pasca-proses: bloom, tilt-shift, grading ----------
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.85, 0.82); composer.addPass(bloom);
const tilt = new ShaderPass({ uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, focus: { value: 0.52 }, amt: { value: 1.0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform vec2 res;uniform float focus,amt;varying vec2 vUv;void main(){float d=abs(vUv.y-focus);float b=smoothstep(.16,.6,d)*amt*2.4;vec2 px=b/res;vec4 c=texture2D(tDiffuse,vUv)*.2;for(int i=1;i<=6;i++){float f=float(i);float w=.1-f*.01;c+=texture2D(tDiffuse,vUv+vec2(0.,f)*px)*w+texture2D(tDiffuse,vUv-vec2(0.,f)*px)*w;c+=texture2D(tDiffuse,vUv+vec2(f,0.)*px*.7)*w*.5+texture2D(tDiffuse,vUv-vec2(f,0.)*px*.7)*w*.5;}gl_FragColor=vec4(c.rgb/1.37,1.);}' }); composer.addPass(tilt);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=t.rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.22);c=mix(c,c*vec3(1.06,1.0,.9),.7);c=(c-.5)*1.08+.5;vec2 q=vUv-.5;float v=1.-dot(q,q)*1.15;c*=clamp(v,0.,1.);gl_FragColor=vec4(c,1.);}' }); composer.addPass(grade);


// ======================= tambahan wilayah dan detail =======================
const SPOTS = { square: [-3.4, 3.6], gate: [3.6, 9.2], barn: [8.0, 5.2], house: [-6.2, 3.4], well: [-4.4, -3.2], bridge: [6.6, 6.0], paddy: [0.8, 3.8], forest: [11.5, -2.0], falls: [-3.0, -7.0], wheel: [4.6, -0.6] };
var pineMats = null;
function pine2(x, z, s) { s = s || 1; if (!pineMats) pineMats = [0x2f5a2a, 0x3b6b30, 0x4a7a38, 0x27502c].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.scale.setScalar(s * R(0.9, 1.25)); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 2.6, 7), new THREE.MeshStandardMaterial({ color: 0x4c3a26, roughness: 1 })); tr.position.y = 1.3; tr.castShadow = true; g.add(tr); const m = pineMats[(rnd() * 4) | 0]; for (let i = 0; i < 6; i++) { const r = 1.75 - i * 0.26; const c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.5, 9), m); c.position.set(R(-0.05, 0.05), 1.7 + i * 0.85, R(-0.05, 0.05)); c.rotation.y = rnd() * 6; c.castShadow = true; c.receiveShadow = true; g.add(c); } scene.add(g); return g; }
[[-15.5, 5.5], [21, 9.5], [-16, -6.5], [17, -5.5]].forEach((p, i) => house(p[0], p[1], [0.5, -0.7, 0.3, -0.4][i], [4.4, 3.6, 4.0, 3.8][i], [3.2, 2.8, 3.0, 2.8][i], [2.1, 1.9, 2.0, 1.9][i]));
// hutan latar yang lebih luas
for (let i = 0; i < 46; i++) { const a = rnd() * 6.283; const r = R(22, 36); const x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r * 0.9 + 2; if (z < -13 && Math.abs(x) < 14) continue; pine2(x, z, R(1.1, 1.6)); }
// gerbang desa
{ const gx = SPOTS.gate[0], gz = SPOTS.gate[1] - 2.2; const red = new THREE.MeshStandardMaterial({ color: 0x9a3b2a, roughness: 0.8 }); const g = new THREE.Group(); g.position.set(gx, hAt(gx, gz), gz); [-1.9, 1.9].forEach((x) => { const p = stdBox(0.34, 3.8, 0.34, red); p.position.set(x, 1.9, 0); g.add(p); const ls = stdBox(0.5, 0.2, 0.5, darkWood); ls.position.set(x, 0.1, 0); g.add(ls); }); const b1 = stdBox(5.6, 0.32, 0.4, red); b1.position.y = 3.7; g.add(b1); const b2 = stdBox(4.4, 0.2, 0.3, darkWood); b2.position.y = 3.2; g.add(b2); const roof = stdBox(6.2, 0.16, 0.8, darkWood); roof.position.y = 3.98; g.add(roof); [-1.4, 1.4].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), winMat); l.position.set(x, 2.7, 0.1); g.add(l); }); scene.add(g); }
// balai desa terbuka
{ const bx = -9.6, bz = 6.2; const g = new THREE.Group(); g.position.set(bx, hAt(bx, bz) + 0.02, bz); g.rotation.y = 0.1; const fl = stdBox(5.2, 0.35, 3.6, woodMat); fl.position.y = 0.25; g.add(fl); [[-2.3, -1.5], [2.3, -1.5], [-2.3, 1.5], [2.3, 1.5]].forEach((p) => { const c = stdBox(0.22, 2.6, 0.22, darkWood); c.position.set(p[0], 1.6, p[1]); g.add(c); }); const roof = gableRoof(5.0, 3.4, 1.4, 0.7, thatchMat); roof.position.y = 2.9; g.add(roof); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), winMat); lamp.position.set(0, 2.6, 0); g.add(lamp); scene.add(g); }
// sumur
{ const wx = SPOTS.well[0] - 0.2, wz = SPOTS.well[1] - 1.2; const g = new THREE.Group(); g.position.set(wx, hAt(wx, wz), wz); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.8, 14, 1, true), new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1, side: THREE.DoubleSide })); ring.position.y = 0.4; ring.castShadow = true; g.add(ring); const wt = new THREE.Mesh(new THREE.CircleGeometry(0.82, 14), new THREE.MeshStandardMaterial({ color: 0x1a2a22, roughness: 0.2 })); wt.rotation.x = -Math.PI / 2; wt.position.y = 0.55; g.add(wt); [-0.95, 0.95].forEach((x) => { const p = stdBox(0.14, 1.9, 0.14, darkWood); p.position.set(x, 1.2, 0); g.add(p); }); const bm = stdBox(2.2, 0.12, 0.14, darkWood); bm.position.y = 2.1; g.add(bm); const rf = gableRoof(1.8, 1.3, 0.55, 0.3, thatchMat); rf.position.y = 2.15; g.add(rf); const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.3, 10), woodMat); bk.position.set(0, 1.45, 0); g.add(bk); scene.add(g); }
// papan puskesmas di depan rumah dokter
{ const sx = -4.6, sz = 3.9; const g = new THREE.Group(); g.position.set(sx, hAt(sx, sz), sz); g.rotation.y = 0.35; const p = stdBox(0.14, 2.0, 0.14, darkWood); p.position.y = 1.0; g.add(p); const bd = stdBox(1.3, 0.9, 0.08, new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.7 })); bd.position.y = 2.0; g.add(bd); const rm = new THREE.MeshStandardMaterial({ color: 0xd8382e, roughness: 0.6 }); const c1 = stdBox(0.7, 0.2, 0.1, rm); c1.position.set(0, 2.0, 0.02); g.add(c1); const c2 = stdBox(0.2, 0.7, 0.1, rm); c2.position.set(0, 2.0, 0.02); g.add(c2); scene.add(g); }
// gua di balik air terjun dan kolam
{ const cave = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06100a })); cave.scale.set(1, 1.2, 0.5); cave.position.set(-6.2, 0.9, -9.4); scene.add(cave); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0x6dff7a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.set(2.6, 2.2, 1); gl.position.set(-6.2, 1.2, -9.2); scene.add(gl); const wf = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 8.6), fallMat); wf.position.set(-1.4, 4.3, -10.35); wf.rotation.x = -0.1; scene.add(wf); }
// obor di sepanjang jalan desa
[[-1.0, 9.2], [8.2, 9.0], [-7.4, 5.5], [10.8, 5.0]].forEach((p) => lantern(p[0], p[1], 1.2));


// ---- aksi pemain terlihat di diorama ----
const CAT_SPOT = { def: 'gate', force: 'gate', fire: 'gate', hold: 'gate', open: 'gate', shut: 'gate', scout: 'forest', strike: 'forest', end: 'forest', heal: 'house', med: 'house', quar: 'bridge', go: 'bridge', evac: 'bridge', lore: 'falls', cure: 'falls', food: 'paddy', mor: 'square', calm: 'square', stay: 'square', clean: 'well', secret: 'square', rest: 'square' };
const CAT_ICON = { def: '🛡️', force: '⚔️', fire: '🔥', hold: '🛡️', open: '🚪', shut: '🔒', scout: '🔍', strike: '🗡️', end: '🔥', heal: '💊', med: '💊', quar: '🚧', go: '🏃', evac: '🏃', lore: '📜', cure: '🌿', food: '🌾', mor: '🕯️', calm: '🤝', stay: '🏠', clean: '💧', secret: '🗝️', rest: '💤' };
const iconTex = {}; function emojiTex(e) { if (iconTex[e]) return iconTex[e]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = 'rgba(20,16,10,.72)'; g.beginPath(); g.arc(48, 48, 44, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(255,220,150,.8)'; g.lineWidth = 3; g.stroke(); g.font = '52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 52); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (iconTex[e] = t); }
function setIcon(A, e) { if (!A.icon) { A.icon = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); A.icon.scale.set(1.15, 1.15, 1); A.icon.position.y = 2.9; A.icon.renderOrder = 10; A.f.add(A.icon); } A.icon.material.map = emojiTex(e); A.icon.material.needsUpdate = true; A.icon.visible = true; }

// ======================= API dunia cerita =======================

const MOODS = {
  day:   { sun: 0xfff0cc, si: 3.3, hs: 0xcfe4ff, hg: 0x8a8a50, hi: 0.95, fog: 0xe6ecd8, fd: 0.0034, ex: 1.05, top: [.30,.52,.86], mid: [.74,.86,.95], low: [.96,.94,.82], win: 0.3, rain: 0 },
  dusk:  { sun: 0xffc27a, si: 2.6, hs: 0xb8c8ee, hg: 0x7a5a3a, hi: 0.75, fog: 0xe8c898, fd: 0.0050, ex: 1.0, top: [.30,.42,.66], mid: [.92,.66,.46], low: [.98,.76,.52], win: 2.2, rain: 0 },
  night: { sun: 0x8aa2e8, si: 1.5, hs: 0x5a70a8, hg: 0x2a3450, hi: 1.0, fog: 0x2a3c5c, fd: 0.0070, ex: 1.2, top: [.03,.06,.15], mid: [.08,.13,.27], low: [.12,.17,.30], win: 3.6, rain: 0 },
  storm: { sun: 0xaab8c8, si: 1.4, hs: 0x8a9ab0, hg: 0x3c443a, hi: 0.95, fog: 0x68727e, fd: 0.0100, ex: 1.05, top: [.16,.20,.26], mid: [.30,.35,.40], low: [.40,.44,.46], win: 3.0, rain: 1 },
  dawn:  { sun: 0xffb98a, si: 2.8, hs: 0xd8c8f0, hg: 0x8a6a56, hi: 0.85, fog: 0xf0c8b0, fd: 0.0055, ex: 1.05, top: [.40,.48,.76], mid: [.98,.70,.62], low: [1,.82,.64], win: 1.0, rain: 0 }
};
const cur = JSON.parse(JSON.stringify({ si: 2.6, hi: .75, fd: .005, ex: 1, win: 2.2, rain: 0 }));
const tgt = { mood: 'dusk' };
const cc = { sun: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), fog: new THREE.Color(), top: new THREE.Color(), mid: new THREE.Color(), low: new THREE.Color() };
const lp = (a, b, k) => a + (b - a) * k;
function applyMood(dt, snap) {
  const m = MOODS[tgt.mood]; const k = snap ? 1 : Math.min(1, dt * 1.6); const c = new THREE.Color();
  cc.sun.lerp(c.set(m.sun), k); cc.hs.lerp(c.set(m.hs), k); cc.hg.lerp(c.set(m.hg), k); cc.fog.lerp(c.set(m.fog), k);
  cc.top.lerp(c.setRGB(...m.top), k); cc.mid.lerp(c.setRGB(...m.mid), k); cc.low.lerp(c.setRGB(...m.low), k);
  ['si', 'hi', 'fd', 'ex', 'win', 'rain'].forEach((n) => { cur[n] = lp(cur[n], m[n], k); });
  sun.color.copy(cc.sun); sun.intensity = cur.si; hemi.color.copy(cc.hs); hemi.groundColor.copy(cc.hg); hemi.intensity = cur.hi;
  scene.fog.color.copy(cc.fog); scene.fog.density = cur.fd; renderer.toneMappingExposure = cur.ex; winMat.emissiveIntensity = cur.win;
  skyMat.uniforms.top.value.copy(cc.top); skyMat.uniforms.mid.value.copy(cc.mid); skyMat.uniforms.low.value.copy(cc.low);
  shafts.forEach((s) => { s.visible = tgt.mood === 'dusk' || tgt.mood === 'dawn'; }); sunSpr.visible = tgt.mood === 'dusk' || tgt.mood === 'dawn';
}
// hujan
const RN = LOW ? 700 : 1800; const rainG = new THREE.BufferGeometry(); const rp = new Float32Array(RN * 3); for (let i = 0; i < RN; i++) { rp[i * 3] = R(-22, 22); rp[i * 3 + 1] = R(0, 22); rp[i * 3 + 2] = R(-22, 22); } rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rain = new THREE.Points(rainG, new THREE.PointsMaterial({ color: 0xcfe0ee, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);

// warga terinfeksi
const SPAWN = [12.5, -4.5]; const infected = [];
function buildInfected(figId, glow) { infected.forEach((n) => scene.remove(n.f)); infected.length = 0; for (let i = 0; i < 12; i++) { const f = buildFigure(figId); f.scale.multiplyScalar(1.25); f.visible = false; const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: glow, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.set(0.9, 0.9, 1); gl.position.y = 1.7; f.add(gl); scene.add(f); infected.push({ f: f, a: rnd() * 6.28, o: R(-2.2, 2.2), p: rnd(), cur: 0 }); } }
buildInfected(15, 0x6dff6a);
// palang pertahanan
const stakes = []; { const mat = new THREE.MeshStandardMaterial({ map: TX.wood, roughness: 0.9 }); for (let i = 0; i < 24; i++) { const a = -1.15 + (i / 23) * 2.3; const g = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.5, 6), mat); g.castShadow = true; const gx = SPOTS.gate[0] + Math.sin(a) * 4.8, gz = SPOTS.gate[1] - 1.2 + Math.cos(a) * 3.4; g.position.set(gx, hAt(gx, gz) + 0.7, gz); g.rotation.z = (i % 2 ? 1 : -1) * 0.25; g.rotation.x = 0.22; g.visible = false; scene.add(g); stakes.push(g); } }
// pemain
const actors = {}; const ringGeo = new THREE.RingGeometry(0.62, 0.8, 24); ringGeo.rotateX(-Math.PI / 2);
let CHARS = opts.chars || [];
let curSpot = 'square', slotOf = {};
function placeActors() { const ids = Object.keys(actors); const c = SPOTS[curSpot]; ids.forEach((pid, i) => { const n = ids.length; const a = (i / n) * 6.283 + 0.4; const r = 0.9 + n * 0.22; const x = c[0] + Math.cos(a) * r * 1.15, z = c[1] + Math.sin(a) * r; actors[pid].tx = x; actors[pid].tz = z; actors[pid].face = Math.atan2(c[0] - x, c[1] - z); }); }
const cam = { az: 0.3, pol: 0.74, dist: 46, tx: 0.5, ty: 2.2, tz: -4.2 }; const goal = { dist: 30, tx: SPOTS.square[0], tz: SPOTS.square[1], ty: 1.2 }; let user = { az: 0, pol: 0, dist: 0 };
const ptrs = new Map(); let pinch = 0, followCam = true; user.px = 0; user.pz = 0;
const panBy = (dx, dy) => { const a = cam.az + user.az, k = Math.max(12, cam.dist + user.dist) * 0.0017; user.px = Math.max(-32, Math.min(32, user.px - Math.cos(a) * dx * k - Math.sin(a) * dy * k)); user.pz = Math.max(-32, Math.min(32, user.pz + Math.sin(a) * dx * k - Math.cos(a) * dy * k)); };
canvas.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); canvas.setPointerCapture(e.pointerId); if (ptrs.size === 2) { const v = [...ptrs.values()]; pinch = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); } });
canvas.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; const old = [...ptrs.values()].map((q) => ({ x: q.x, y: q.y })); p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size >= 2) { const v = [...ptrs.values()]; const d = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); if (pinch > 0) { user.dist = Math.max(-26, Math.min(40, user.dist - (d - pinch) * 0.09)); } pinch = d; panBy(dx / 2, dy / 2); if (followCam && (Math.abs(user.px) + Math.abs(user.pz) > 0.5)) { } }
  else if (p.b === 2 || e.shiftKey) panBy(dx, dy);
  else { user.az -= dx * 0.005; user.pol = Math.max(-0.6, Math.min(0.35, user.pol - dy * 0.004)); } });
const endP = (e) => { ptrs.delete(e.pointerId); pinch = 0; };
canvas.addEventListener('pointerup', endP); canvas.addEventListener('pointercancel', endP); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => { e.preventDefault(); user.dist = Math.max(-26, Math.min(40, user.dist + e.deltaY * 0.03)); }, { passive: false });
canvas.addEventListener('dblclick', () => { user.az = user.pol = user.dist = user.px = user.pz = 0; });
let inset = 0;
function baseDist() { return (camera.aspect < 1 ? 44 + (1 - camera.aspect) * 26 : 38); }
function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); tilt.uniforms.res.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()); goal.dist = baseDist(); }
let last = 0, tcur = 0;
function frame(t) {
  const dt = Math.min(0.1, Math.max(0.001, t - last)); last = t; tcur = t;
  const kk = Math.min(1, dt * 2.2); cam.tx = lp(cam.tx, goal.tx, kk); cam.tz = lp(cam.tz, goal.tz, kk); cam.ty = lp(cam.ty, goal.ty, kk); cam.dist = lp(cam.dist, goal.dist, kk);
  const a = cam.az + user.az + Math.sin(t * 0.1) * 0.07; const pol = cam.pol + user.pol; const sp = Math.sin(pol), cp = Math.cos(pol); const D = Math.max(7, cam.dist + user.dist);
  camera.position.set(cam.tx + D * sp * Math.sin(a), cam.ty + D * cp, cam.tz + D * sp * Math.cos(a)); camera.position.x += user.px; camera.position.z += user.pz; camera.lookAt(cam.tx + user.px, cam.ty + (inset ? -inset * 0.012 * D : 0), cam.tz + user.pz);
  applyMood(dt, false);
  windU.forEach((u) => { u.value = t; }); wheel.rotation.z = -t * 0.5;
  TX.water.offset.y = -t * 0.12; TX.fall.offset.y = -t * 0.9; mist.forEach((s) => { s.position.y = s.userData.y0 + Math.sin(t * 0.8 + s.userData.ph) * 0.2; s.material.opacity = 0.3 + 0.12 * Math.sin(t * 0.6 + s.userData.ph); });
  shafts.forEach((s, i) => { s.material.opacity = 0.11 + 0.06 * Math.sin(t * 0.4 + i * 1.7); });
  motes.forEach((s) => { const u = s.userData; s.position.set(u.x + Math.sin(t * u.sp + u.ph) * 0.8, u.y + Math.sin(t * u.sp * 1.3 + u.ph) * 0.4, u.z + Math.cos(t * u.sp + u.ph) * 0.8); s.material.opacity = 0.25 + 0.4 * Math.max(0, Math.sin(t * 0.9 + u.ph * 2)); });
  folks.forEach((f) => animFigure(f, t)); farmTick(dt, t);
  // pemain berjalan ke posisinya
  Object.keys(actors).forEach((pid) => { const A = actors[pid]; const f = A.f; if (A.direct) { f.position.x = A.tx; f.position.z = A.tz; f.rotation.y = A.face; const gy = inPaddy(A.tx, A.tz, 0) ? -0.05 : hAt(A.tx, A.tz); f.position.y = gy; animFigure(f, A.mv ? t * 2.8 : t * 0.6); A.ring.position.set(A.tx, gy + 0.05, A.tz); A.ring.material.opacity = A.local ? 0.9 : 0.55; if (A.nm) A.nm.position.y = 2.9; return; } const dx = A.tx - f.position.x, dz = A.tz - f.position.z; const d = Math.hypot(dx, dz); const mv = d > 0.05; if (mv) { const s = Math.min(d, dt * 5.5); f.position.x += dx / d * s; f.position.z += dz / d * s; f.rotation.y = Math.atan2(dx, dz); } else { f.rotation.y = lp(f.rotation.y, A.face, 0.1); }
    const gy = inPaddy(f.position.x, f.position.z, 0) ? -0.1 : hAt(f.position.x, f.position.z); f.position.y = gy + (A.down ? 0.25 : 0); f.rotation.z = lp(f.rotation.z, A.down ? 1.35 : 0, 0.15); animFigure(f, A.down ? 0 : (mv ? t * 2.4 : t * 0.6)); A.ring.position.set(f.position.x, gy + 0.05, f.position.z); A.ring.material.opacity = A.down ? 0.25 : (0.65 + 0.25 * Math.sin(t * 3)); });
  // infeksi mendekat sesuai ancaman
  const nInf = 0; const frac = Math.min(0.92, 0.45 + thr * 0.05);
  infected.forEach((n, i) => { const on = i < nInf; n.f.visible = on; if (!on) return; const k = frac - (i % 4) * 0.06; n.cur = lp(n.cur, k, Math.min(1, dt * 0.35)); const gx = SPOTS.gate[0] - 2, gz = SPOTS.gate[1] - 2; const sx = SPAWN[0] + Math.cos(n.a) * 1.8, sz = SPAWN[1] + Math.sin(n.a) * 1.8; const x = lp(sx, gx + n.o, n.cur) + Math.sin(t * 0.7 + i) * 0.25, z = lp(sz, gz + n.o * 0.6, n.cur) + Math.cos(t * 0.6 + i) * 0.25; n.f.position.set(x, hAt(x, z), z); n.f.rotation.y = Math.atan2(gx - x, gz - z); animFigure(n.f, t * 0.5 + i); });
  stakes.forEach((s, i) => { s.visible = i < def * 2.4; });
  // hujan
  rain.visible = cur.rain > 0.05; if (rain.visible) { const p = rainG.attributes.position; for (let i = 0; i < RN; i++) { let y = p.getY(i) - dt * 22; if (y < 0) y += 22; p.setY(i, y); } p.needsUpdate = true; rain.position.set(cam.tx, 0, cam.tz); rain.material.opacity = 0.55 * cur.rain; }
  composer.render();
}
let thr = 1, def = 2;

// ======================= lahan, ternak, pasar =======================
const FARMO = opts.farm || { plots: [], pen: { x: 13.2, z: 4.4, hx: 2.1, hz: 1.6 }, shop: [-2.6, 6.6], ranch: [13.4, 7.9], fish: [] };
const mk = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.9 : r });
const M_SOIL = mk(0x6a4a2a, 1), M_WET = mk(0x3a2410, 1), M_GREEN = mk(0x5fae3a), M_DGREEN = mk(0x3f8a2a), M_ORANGE = mk(0xf08a24, 0.6), M_ROCK = mk(0x8a8a82), M_WOOD = mk(0x8a5a30), M_WHITE = mk(0xf4f0e6), M_RED = mk(0xc8392a), M_BLUE = mk(0x3a6ab8), M_HAY = mk(0xe3c35a);
const plotM = FARMO.plots.map((p) => { const g = new THREE.Group(); g.position.set(p[0], -0.1, p[1]);
  const mound = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.2, 1.35), M_SOIL); mound.position.y = 0.04; mound.receiveShadow = true; mound.castShadow = true; g.add(mound);
  const weed = new THREE.Group(); for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55 + rnd() * 0.3, 5), M_DGREEN); t.position.set(R(-0.5, 0.5), 0.35, R(-0.5, 0.5)); t.rotation.z = R(-0.4, 0.4); t.castShadow = true; weed.add(t); } const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M_ROCK); rk.position.set(0.3, 0.2, -0.3); rk.castShadow = true; weed.add(rk); g.add(weed);
  const seed = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mk(0xc8b070)); seed.position.y = 0.18; g.add(seed);
  const sprout = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 5), M_GREEN); st.position.y = 0.3; sprout.add(st); [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), M_GREEN); l.scale.set(1, 0.3, 0.6); l.position.set(s * 0.2, 0.5, 0); l.rotation.z = s * 0.4; sprout.add(l); }); sprout.castShadow = true; g.add(sprout);
  const pump = new THREE.Group(); const pb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 9), M_ORANGE); pb.scale.set(1, 0.78, 1); pb.position.y = 0.42; pb.castShadow = true; pump.add(pb); const ps = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 5), M_DGREEN); ps.position.y = 0.82; pump.add(ps); g.add(pump);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: 0xfff0a0, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(1.8, 1.8, 1); glow.position.y = 0.6; g.add(glow);
  scene.add(g); return { g, mound, weed, seed, sprout, pump, glow }; });
// pagar kandang, palung, jerami
{ const P = FARMO.pen; const post = new THREE.BoxGeometry(0.14, 0.9, 0.14); const rail = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), M_WOOD); m.position.set(x, hAt(x, z) + 0.6, z); m.castShadow = true; scene.add(m); const m2 = m.clone(); m2.position.y -= 0.28; scene.add(m2); };
  const xs = [], zs = []; for (let x = -P.hx; x <= P.hx + 0.01; x += 0.7) xs.push(P.x + x); for (let z = -P.hz; z <= P.hz + 0.01; z += 0.8) zs.push(P.z + z);
  const put = (x, z) => { const m = new THREE.Mesh(post, M_WOOD); m.position.set(x, hAt(x, z) + 0.45, z); m.castShadow = true; scene.add(m); };
  xs.forEach((x) => { put(x, P.z - P.hz); put(x, P.z + P.hz); }); zs.forEach((z) => { put(P.x - P.hx, z); put(P.x + P.hx, z); });
  rail(P.x, P.z - P.hz, P.hx * 2, 0.08); rail(P.x, P.z + P.hz, P.hx * 2, 0.08); rail(P.x - P.hx, P.z, 0.08, P.hz * 2); rail(P.x + P.hx, P.z, 0.08, P.hz * 2);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.4), M_WOOD); tr.position.set(P.x - 0.4, hAt(P.x, P.z - 1.1) + 0.2, P.z - 1.1); tr.castShadow = true; scene.add(tr);
  for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.5, 8), M_HAY); h.position.set(P.x + P.hx - 0.5, hAt(P.x + 1.4, P.z + 0.6) + 0.25 + (i ? 0.5 : 0), P.z + 0.6 + (i === 2 ? 0.2 : 0)); if (i < 2) scene.add(h); } }
function stall(x, z, ry, c1, c2, icon) { const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.rotation.y = ry;
  const ctr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.9), M_WOOD); ctr.position.y = 0.45; ctr.castShadow = true; g.add(ctr);
  [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]].forEach((p) => { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), M_WOOD); po.position.set(p[0], 1.1, p[1]); g.add(po); });
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.3), i % 2 ? c1 : c2); s.position.set(-1.05 + i * 0.42, 2.3, 0); s.rotation.x = 0.18; s.castShadow = true; g.add(s); }
  const crate = (cx, col) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.5), col); c.position.set(cx, 1.02, 0); g.add(c); }; crate(-0.7, mk(0xd0452f)); crate(0, mk(0xf0b030)); crate(0.7, mk(0x6ab04a));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(icon), transparent: true, depthTest: false })); sp.scale.set(1.3, 1.3, 1); sp.position.y = 3.3; sp.renderOrder = 9; g.add(sp); scene.add(g); return g; }
stall(FARMO.shop[0], FARMO.shop[1], 0.15, M_RED, M_WHITE, '🪙'); stall(FARMO.ranch[0], FARMO.ranch[1], -0.2, M_BLUE, M_WHITE, '🐄');
const fishM = FARMO.fish.map((f, i) => { const g = new THREE.Group(); g.position.set(f[0], hAt(f[0], f[1]) + 0.05, f[1]); const pl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.0), M_WOOD); pl.receiveShadow = true; g.add(pl); const po = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), M_WOOD); po.position.set(0.6, 0.6, -0.4); g.add(po); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex('🎣'), transparent: true, depthTest: false })); sp.scale.set(0.8, 0.8, 1); sp.position.set(0.6, 1.5, -0.4); sp.renderOrder = 9; g.add(sp); scene.add(g); return g; });
// ternak
const crit = []; let critT = 0;
function makeAnimal(k) { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  if (k === 'ayam') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), M_WHITE); b.scale.set(1, 0.9, 1.25); b.position.y = 0.4; b.castShadow = true; body.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), M_WHITE); h.position.set(0, 0.7, 0.28); body.add(h); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 5), mk(0xf0a020)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.68, 0.43); body.add(bk); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.12), M_RED); cb.position.set(0, 0.86, 0.28); body.add(cb); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 5), M_WHITE); tl.rotation.x = -1.2; tl.position.set(0, 0.55, -0.35); body.add(tl); [-0.1, 0.1].forEach((x) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 4), mk(0xf0a020)); l.position.set(x, 0.1, 0); body.add(l); }); g.scale.setScalar(1.1); }
  else { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 1.5), M_WHITE); b.position.y = 0.95; b.castShadow = true; body.add(b); [[0.41, 0.3], [-0.2, -0.3]].forEach((p) => { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.5, 0.5), mk(0x2a2420)); sp.position.set(0, 1.0 + p[1] * 0.3, p[0] - 0.3); body.add(sp); }); const h = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), M_WHITE); h.position.set(0, 1.15, 0.95); h.castShadow = true; body.add(h); const sn = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.2), mk(0xf0b0a0)); sn.position.set(0, 1.02, 1.25); body.add(sn); [-0.3, 0.3].forEach((x) => { const hn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 5), mk(0xe8dcb0)); hn.position.set(x, 1.5, 0.92); body.add(hn); const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), M_WHITE); l1.position.set(x, 0.28, 0.5); body.add(l1); const l2 = l1.clone(); l2.position.z = -0.5; body.add(l2); }); g.scale.setScalar(0.85); }
  const ic = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); ic.scale.set(0.9, 0.9, 1); ic.position.y = k === 'ayam' ? 1.5 : 2.5; ic.renderOrder = 10; ic.visible = false; g.add(ic); scene.add(g);
  const P = FARMO.pen; const x = P.x + R(-1.4, 1.4), z = P.z + R(-0.8, 0.8); g.position.set(x, hAt(x, z), z); return { g, body, ic, k, tx: x, tz: z, wait: R(0, 3), h: 0, r: 0 }; }
function farmTick(dt, t) {
  const P = FARMO.pen; crit.forEach((a) => { a.wait -= dt; if (a.wait <= 0) { a.tx = P.x + R(-P.hx + 0.5, P.hx - 0.5); a.tz = P.z + R(-P.hz + 0.5, P.hz - 0.5); a.wait = R(2, 6); }
    const dx = a.tx - a.g.position.x, dz = a.tz - a.g.position.z, d = Math.hypot(dx, dz); const mv = d > 0.08; if (mv) { const s = Math.min(d, dt * (a.k === 'ayam' ? 0.9 : 0.5)); a.g.position.x += dx / d * s; a.g.position.z += dz / d * s; a.g.rotation.y = Math.atan2(dx, dz); } a.g.position.y = hAt(a.g.position.x, a.g.position.z); a.body.position.y = mv ? Math.abs(Math.sin(t * (a.k === 'ayam' ? 9 : 4))) * 0.06 : (a.k === 'ayam' && Math.sin(t * 2 + a.wait) > 0.97 ? -0.05 : 0); a.ic.position.y = (a.k === 'ayam' ? 1.5 : 2.5) + Math.sin(t * 3) * 0.08; });
  plotM.forEach((p) => { if (p.glow.material.opacity > 0.02 || p.pump.visible) p.glow.material.opacity = p.pump.visible ? 0.22 + 0.12 * Math.sin(t * 3) : 0; });
  if (mark.visible) mark.position.y = mark.userData.y + Math.sin(t * 5) * 0.15;
  Object.values(bobbers).forEach((b) => { if (b.m.visible) { b.m.position.y = -0.1 + Math.sin(t * 3 + b.ph) * (b.bite ? 0.12 : 0.03) - (b.bite ? 0.1 : 0); b.ring.scale.setScalar(1 + ((t * (b.bite ? 2.2 : 0.6)) % 1) * 0.9); b.ring.material.opacity = 0.6 * (1 - ((t * (b.bite ? 2.2 : 0.6)) % 1)); } });
}
const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex('👇'), transparent: true, depthTest: false })); mark.scale.set(0.9, 0.9, 1); mark.renderOrder = 11; mark.visible = false; mark.userData.y = 2; scene.add(mark);
const bobbers = {}; 
function nearStream(x, z) { let bi = 0, bd = 1e9; for (let i = 0; i < SP.length; i++) { const d = (SP[i].x - x) ** 2 + (SP[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } return SP[bi]; }
const nameTex = (nm, col) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(nm, 128, 34); g.fillStyle = col || '#fff'; g.fillText(nm, 128, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

const api = {
  frame: frame, resize: resize, canvas: canvas,

  setPeople(list) { const seen = {}; list.forEach((p) => { seen[p.pid] = 1; let A = actors[p.pid]; if (!A) { const ch = CHARS[p.charId] || { fig: 9, color: '#ffd890' }; const f = buildFigure(ch.fig); f.scale.multiplyScalar(1.3); scene.add(f); const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(ch.color), transparent: true, opacity: 0.7, depthWrite: false })); scene.add(ring); const nm = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex(p.name || '', ch.color), transparent: true, depthTest: false })); nm.scale.set(2.2, 0.55, 1); nm.position.y = 2.9; nm.renderOrder = 10; f.add(nm); A = actors[p.pid] = { f, ring, nm, direct: true, tx: p.x, tz: p.z, face: p.face || 0, mv: 0, nmText: p.name }; f.position.set(p.x, 0, p.z); }
      if (A.nmText !== p.name) { A.nmText = p.name; A.nm.material.map = nameTex(p.name || '', (CHARS[p.charId] || {}).color); A.nm.material.needsUpdate = true; }
      A.tx = p.x; A.tz = p.z; A.face = p.face; A.mv = p.mv; A.local = !!p.local; });
    Object.keys(actors).forEach((pid) => { if (!seen[pid]) { scene.remove(actors[pid].f); scene.remove(actors[pid].ring); delete actors[pid]; } }); },
  clearPeople() { Object.keys(actors).forEach((pid) => { scene.remove(actors[pid].f); scene.remove(actors[pid].ring); delete actors[pid]; }); },
  camAz() { return cam.az + user.az; },
  camTo(x, z) { goal.tx = x; goal.tz = z; goal.ty = 1.0; goal.dist = camera.aspect < 1 ? 36 + (1 - camera.aspect) * 20 : 30; },
  setFarm(M) { M.plots.forEach((p, i) => { const o = plotM[i]; if (!o) return; o.weed.visible = p.s === -1; o.seed.visible = p.s === 1; o.sprout.visible = p.s === 2; o.pump.visible = p.s === 3; o.mound.material = p.s >= 2 ? M_WET : M_SOIL; if (p.s === 2) o.sprout.scale.setScalar(0.35 + 0.8 * p.g); });
    while (crit.length < M.animals.length) { const a = M.animals[crit.length]; crit.push(makeAnimal(a.k)); }
    while (crit.length > M.animals.length) { const a = crit.pop(); scene.remove(a.g); }
    M.animals.forEach((a, i) => { const c = crit[i]; const key = a.r ? (a.k === 'ayam' ? '🥚' : '🥛') : (a.h ? '🌾' : ''); if (c.key !== key) { c.key = key; if (key) { c.ic.material.map = emojiTex(key); c.ic.material.needsUpdate = true; c.ic.visible = true; } else c.ic.visible = false; } }); },
  marker(x, z, on, y) { mark.visible = !!on; if (on) { mark.userData.y = (y || 2.2) + hAt(x, z); mark.position.set(x, mark.userData.y, z); } },
  fishFx(pid, st, x, z) { let b = bobbers[pid]; if (!b) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), M_RED); m.castShadow = true; scene.add(m); const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; scene.add(ring); b = bobbers[pid] = { m, ring, ph: rnd() * 6, bite: false, key: '' }; m.visible = false; ring.visible = false; }
    if (!st) { b.m.visible = false; b.ring.visible = false; b.key = ''; return; } const s = nearStream(x, z); if (b.key !== st) { b.key = st; b.bite = st === 'bite'; } b.m.visible = true; b.ring.visible = true; b.m.position.x = s.x; b.m.position.z = s.z; b.ring.position.set(s.x, -0.08, s.z); },
  toScreen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); const w = canvas.clientWidth, h = canvas.clientHeight; return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, vis: v.z < 1 }; },
  setScene(spot, mood) { curSpot = SPOTS[spot] ? spot : 'square'; const c = SPOTS[curSpot]; goal.tx = c[0]; goal.tz = c[1]; goal.ty = 1.3; goal.dist = baseDist(); tgt.mood = MOODS[mood] ? mood : 'dusk'; Object.keys(actors).forEach((p) => { if (actors[p].icon) actors[p].icon.visible = false; }); if (followCam) { user.az = 0; user.pol = 0; user.px = 0; user.pz = 0; } placeActors(); },
  showActions(lines) { const cnt = {}; let sx = 0, sz = 0, n = 0; (lines || []).forEach((l) => { const A = actors[l.pid]; if (!A) return; const sp = CAT_SPOT[l.cat] || 'square'; const c = SPOTS[sp]; const k = (cnt[sp] = (cnt[sp] || 0) + 1) - 1; const a = k * 2.0 + 0.5; A.tx = c[0] + Math.cos(a) * (1.2 + k * 0.25); A.tz = c[1] + Math.sin(a) * (1.0 + k * 0.2); A.face = Math.atan2(c[0] - A.tx, c[1] - A.tz); setIcon(A, CAT_ICON[l.cat] || '❔'); sx += A.tx; sz += A.tz; n++; }); if (n && followCam) { goal.tx = sx / n; goal.tz = sz / n; goal.ty = 1.4; goal.dist = baseDist() * 1.5; } },
  setChars(c) { CHARS = c; Object.keys(actors).forEach((p) => { scene.remove(actors[p].f); scene.remove(actors[p].ring); delete actors[p]; }); },
  setTheme(t) { if (t && t.fig !== undefined) buildInfected(t.fig, t.glow); },
  follow(v) { followCam = !!v; if (v) { user.az = user.pol = user.dist = user.px = user.pz = 0; } return followCam; },
  snap() { cam.tx = goal.tx; cam.tz = goal.tz; cam.ty = goal.ty; cam.dist = goal.dist; applyMood(1, true); Object.keys(actors).forEach((p) => { const A = actors[p]; A.f.position.x = A.tx; A.f.position.z = A.tz; }); },
  setPlayers(list) { const seen = {}; list.forEach((p) => { if (p.gone) return; seen[p.pid] = 1; let A = actors[p.pid]; if (!A) { const ch = CHARS[p.charId] || { fig: 9, color: '#ffd890' }; const f = buildFigure(ch.fig); f.scale.multiplyScalar(1.3); const x0 = SPOTS.gate[0] + R(-1, 1), z0 = SPOTS.gate[1] + 2 + R(0, 1); f.position.set(x0, 0, z0); scene.add(f); const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(ch.color), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(ring); A = actors[p.pid] = { f: f, ring: ring, tx: x0, tz: z0, face: 0, down: false }; placeActors(); } A.down = !!p.down; });
    Object.keys(actors).forEach((pid) => { if (!seen[pid]) { scene.remove(actors[pid].f); scene.remove(actors[pid].ring); delete actors[pid]; placeActors(); } }); },
  setState(s) { thr = s.thr; def = s.def; },
  setInset(px) { inset = px; },
  hq(v) { bloom.enabled = v; tilt.enabled = v; },
  mood(m) { tgt.mood = m; }, spots: SPOTS
};
resize();
applyMood(1, true);
return api;
}
