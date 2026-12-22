// Contoh gaya baru LIFE! Simulation: kota diorama mainan, mobil & karakter 3D, roda putar sungguhan
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Q=new URLSearchParams(location.search).get('q');
const LOWQ=Q==='low'||(Q!=='high'&&matchMedia('(pointer:coarse)').matches&&(navigator.hardwareConcurrency||4)<=6);
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},rr=(a,b)=>a+(b-a)*rnd();
const $=s=>document.querySelector(s);

// ---------- renderer, scene, camera ----------
const cv=$('#c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!LOWQ,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,LOWQ?1.25:2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.5,600);
camera.position.set(52,58,74);
const controls=new OrbitControls(camera,cv);controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;
controls.minDistance=14;controls.maxDistance=120;controls.maxPolarAngle=1.08;controls.minPolarAngle=.35;controls.target.set(0,0,0);
const pm=new THREE.PMREMGenerator(renderer);const ENV=pm.fromScene(new RoomEnvironment(),.04).texture;

// sky dome with gradient + sun glow
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},glow:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 top,hor,glow,sunDir;varying vec3 vD;void main(){float h=clamp(vD.y,-.2,1.);vec3 c=mix(hor,top,pow(clamp(h,0.,1.),.55));float s=max(dot(normalize(vD),normalize(sunDir)),0.);c+=glow*(pow(s,8.)*.55+pow(s,90.)*.9);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}));
scene.add(sky);
scene.fog=new THREE.Fog(0xcfe9f7,120,330);

// lights
const hemi=new THREE.HemisphereLight(0xdff2ff,0x6b8a4a,1.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2b8,3.0);sun.castShadow=true;
sun.shadow.mapSize.set(LOWQ?1024:2048,LOWQ?1024:2048);const sc=sun.shadow.camera;sc.left=-48;sc.right=48;sc.top=40;sc.bottom=-40;sc.near=10;sc.far=220;sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=4;
scene.add(sun);scene.add(sun.target);
const nightL=new THREE.PointLight(0xffb560,0,60,1.6);nightL.position.set(0,9,3);scene.add(nightL);

// post: soft bloom for lamps, windows, headlights
let composer=null,bloom=null;
if(!LOWQ){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.35,.6,.86);composer.addPass(bloom);composer.addPass(new OutputPass())}

// ---------- materials & helpers ----------
const MC={};
const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(MC[k])return MC[k];const m=o.phys?new THREE.MeshPhysicalMaterial({color:c,roughness:o.r??.35,metalness:o.m??0,clearcoat:o.cc??1,clearcoatRoughness:.18,envMap:ENV,envMapIntensity:.6}):(o.m||0)>.3?new THREE.MeshStandardMaterial({color:c,roughness:o.r??.3,metalness:o.m,envMap:ENV,envMapIntensity:.8}):new THREE.MeshStandardMaterial({color:c,roughness:o.r??.78,metalness:o.m??0,emissive:o.e||0x000000,emissiveIntensity:o.ei??1,transparent:!!o.t,opacity:o.op??1,flatShading:!!o.flat});return MC[k]=m};
const NIGHT=[];// materials that glow at night: {m, base}
const glowMat=(c,base=0)=>{const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:base,roughness:.4});NIGHT.push({m,base});return m};
const GC={};const rbox=(w,h,d,r)=>{const k=[w,h,d,r].join();return GC[k]||(GC[k]=new RoundedBoxGeometry(w,h,d,3,r))};
const FLAGS=[],TREES=[],DUCKS=[];
function mesh(geo,m,x=0,y=0,z=0,p,o={}){const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);if(o.rx)me.rotation.x=o.rx;if(o.ry)me.rotation.y=o.ry;if(o.rz)me.rotation.z=o.rz;if(o.s)Array.isArray(o.s)?me.scale.set(...o.s):me.scale.setScalar(o.s);me.castShadow=o.cs!==false;me.receiveShadow=true;(p||scene).add(me);return me}
const box=(w,h,d,c,x,y,z,p,r=.12,o)=>mesh(rbox(w,h,d,Math.min(r,w/2-.01,h/2-.01,d/2-.01)),typeof c==='string'?mat(c,o&&o.m):c,x,y,z,p,o||{});
const SG={};const sphG=(r,w=18,h=14)=>SG[r+'_'+w]||(SG[r+'_'+w]=new THREE.SphereGeometry(r,w,h));
const sph=(r,c,x,y,z,p,o)=>mesh(sphG(r,o&&o.lo?10:20,o&&o.lo?8:14),typeof c==='string'?mat(c,o&&o.m):c,x,y,z,p,o||{});
const cyl=(rt,rb,h,c,x,y,z,p,o)=>mesh(new THREE.CylinderGeometry(rt,rb,h,o&&o.seg||20),typeof c==='string'?mat(c,o&&o.m):c,x,y,z,p,o||{});
const grp=(x=0,y=0,z=0,p)=>{const g=new THREE.Group();g.position.set(x,y,z);(p||scene).add(g);return g};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function gable(w,h,d,c,x,y,z,p,ry=0){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2});g.translate(0,0,-d/2);return mesh(g,mat(c,{r:.6}),x,y,z,p,{ry})}

// ---------- the diorama island ----------
const TOP=.6;
{const gt=canvasTex(1024,768,(x,w,h)=>{x.fillStyle='#78bf55';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,40,0,.03)';x.fillRect(0,i*h/14,w,h/14)}
    for(let i=0;i<5200;i++){const a=rnd();x.fillStyle=a<.5?'rgba(40,110,30,.18)':a<.8?'rgba(170,220,110,.22)':'rgba(255,240,150,.18)';const r=rr(1,3.5);x.beginPath();x.ellipse(rnd()*w,rnd()*h,r,r*.7,rnd()*3,0,TAU);x.fill()}
    for(let i=0;i<60;i++){const g=x.createRadialGradient(0,0,0,0,0,rr(30,90));g.addColorStop(0,rnd()<.5?'rgba(40,100,30,.12)':'rgba(200,240,140,.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(rnd()*w,rnd()*h);x.fillStyle=g;x.fillRect(-90,-90,180,180);x.restore()}});
  const gm=new THREE.MeshStandardMaterial({color:'#ffffff',map:gt,roughness:.95});const top=new THREE.Mesh(new RoundedBoxGeometry(78,1.2,58,3,1.4),[gm,gm,gm,gm,gm,gm]);top.receiveShadow=true;scene.add(top);
  const tm=new THREE.Mesh(new THREE.PlaneGeometry(76.6,56.6),gm);tm.rotation.x=-Math.PI/2;tm.position.y=TOP+.003;tm.receiveShadow=true;scene.add(tm)}
box(76,4,56,'#a8754a',0,-2.4,0,null,1.2,{m:{r:.95}});
box(73,2.4,53,'#8c5e3a',0,-5.3,0,null,1.6,{m:{r:.95}});
for(let i=0;i<46;i++){const a=rnd()*TAU,side=rnd();const x=side<.5?(rnd()-.5)*74:(rnd()<.5?-38.4:38.4),z=side<.5?(rnd()<.5?-28.4:28.4):(rnd()-.5)*54;sph(rr(.5,1.3),rnd()<.5?'#9a8a7a':'#b3a291',x,rr(-5,-1.5),z,null,{s:[1,.7,1],lo:1})}

// ---------- road ----------
const PTS=[[-28,14],[-15,18.5],[0,15.5],[14,18.5],[26.5,14],[30.5,2],[25,-8.5],[13,-6],[2,-12],[-10,-8],[-22,-12.5],[-31,-2]];
const curve=new THREE.CatmullRomCurve3(PTS.map(([x,z])=>new THREE.Vector3(x,TOP,z)),true,'centripetal');
const LEN=curve.getLength();
function ribbon(w,y,c,seg=420){const pos=[],idx=[];for(let i=0;i<=seg;i++){const u=i/seg,p=curve.getPointAt(u%1),t=curve.getTangentAt(u%1);const nx=-t.z,nz=t.x;pos.push(p.x+nx*w/2,y,p.z+nz*w/2,p.x-nx*w/2,y,p.z-nz*w/2);if(i<seg)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.receiveShadow=true;scene.add(m);return m}
ribbon(6.4,TOP+.02,'#e7cfa0');ribbon(5.4,TOP+.05,'#c9773a');ribbon(4.8,TOP+.08,'#f2a24b');
// tiles
const TT={
  start:{c:'#ffffff',e:'🏁'},pay:{c:'#3fbf5f',e:'💰'},good:{c:'#ffc23d',e:'🎁'},bad:{c:'#f05d5d',e:'🔧'},
  evt:{c:'#4aa8ff',e:'🎲'},home:{c:'#a77bff',e:'🏠'},study:{c:'#ff8fb6',e:'🎓'},love:{c:'#ff6f91',e:'💞'}};
const SEQ=['start','pay','evt','good','bad','study','evt','home','pay','love','bad','evt','good','study','pay','evt','bad','home','good','evt','pay','love','bad','study','evt','good','pay','home','evt','bad','good','evt'];
const N=SEQ.length,TILES=[];
const iconTex={};const iTex=e=>iconTex[e]||(iconTex[e]=canvasTex(128,128,(x,w,h)=>{x.font='92px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,w/2,h/2+6)}));
const tileG=new RoundedBoxGeometry(3.3,.5,2.5,3,.2),iconG=new THREE.PlaneGeometry(2.05,2.05);
for(let i=0;i<N;i++){const u=i/N,p=curve.getPointAt(u),t=curve.getTangentAt(u);const g=grp(p.x,TOP+.25,p.z);g.rotation.y=Math.atan2(-t.z,t.x)+Math.PI/2;const ty=TT[SEQ[i]];
  const m=new THREE.Mesh(tileG,mat(ty.c,{r:.45}));m.castShadow=true;m.receiveShadow=true;g.add(m);
  const ic=new THREE.Mesh(iconG,new THREE.MeshStandardMaterial({map:iTex(ty.e),transparent:true,roughness:.6}));ic.rotation.x=-Math.PI/2;ic.rotation.z=Math.PI/2;ic.position.y=.26;g.add(ic);
  TILES.push({u,type:SEQ[i],g,top:m})}
// start arch
{const p=curve.getPointAt(0),t=curve.getTangentAt(0),g=grp(p.x,TOP,p.z);g.rotation.y=Math.atan2(-t.z,t.x);for(const s of[-1,1])box(.6,5,.6,'#ffffff',0,2.5,s*3.4,g,.2);const ban=box(.5,1.3,7.4,'#e8402f',0,5.2,0,g,.25);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(6.6,1.1),new THREE.MeshStandardMaterial({transparent:true,map:canvasTex(512,84,(x,w,h)=>{x.fillStyle='#fff';x.font='700 58px Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MULAI HIDUP',w/2,h/2+4)})}));lab.position.set(.27,5.2,0);lab.rotation.y=Math.PI/2;g.add(lab);const l2=lab.clone();l2.position.x=-.27;l2.rotation.y=-Math.PI/2;g.add(l2)}

// ---------- buildings ----------
const WIN=glowMat('#ffd27a',0.0);
function windowRow(g,w,y,z,n,ry){for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w/n);const f=box(1,1.1,.18,'#ffffff',x,y,z,g,.08);const pane=mesh(rbox(.78,.88,.1,.04),WIN,x,y,z+.07,g,{cs:false})}}
function house(x,z,ry,wall,roof,s=1){const g=grp(x,TOP,z);g.rotation.y=ry;g.scale.setScalar(s);box(4.6,3.2,4,wall,0,1.6,0,g,.25);gable(5.4,2,4.6,roof,0,3.2,0,g);
  box(1.1,1.9,.2,'#8a5634',0,.95,2.02,g,.08);sph(.08,'#ffd34f',.35,1,2.15,g);windowRow(g,3.4,1.9,2.02,2);box(.7,1.6,.7,'#b85a3c',1.3,4.3,-.6,g,.1);
  box(5,.3,4.4,'#d8c3a0',0,.1,0,g,.1);
  // mailbox + bush
  cyl(.07,.07,1,'#7a4a2c',2.7,.5,2.6,g);box(.5,.4,.7,'#e8402f',2.7,1.1,2.6,g,.12);sph(.7,'#4f9e3a',-2.7,.5,2.4,g,{s:[1,.8,1]});
  return g}
function school(x,z,ry=0){const g=grp(x,TOP,z);g.rotation.y=ry;box(14,4.2,5.6,'#fff1d6',0,2.1,0,g,.3);gable(15,2.4,6.4,'#d94a3a',0,4.2,0,g);box(4,5.6,5.8,'#fff1d6',0,2.8,.2,g,.3);gable(4.8,2,6.2,'#d94a3a',0,5.6,.2,g);
  for(const s of[-4.6,4.6]){const r=grp(s,0,0,g);windowRow(r,4.4,2.4,2.82,3)}
  box(1.6,2.4,.25,'#7a4a2c',0,1.2,3.1,g,.1);cyl(.85,.85,.2,'#ffffff',0,4.9,3.12,g,{rx:Math.PI/2,seg:24});box(.08,.55,.06,'#3d2614',0,5.05,3.24,g,.02);box(.42,.08,.06,'#3d2614',.15,4.9,3.24,g,.02);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(5,1),new THREE.MeshStandardMaterial({transparent:true,map:canvasTex(512,100,(x2,w,h)=>{x2.fillStyle='#2f6f3a';x2.beginPath();x2.roundRect(4,4,w-8,h-8,22);x2.fill();x2.fillStyle='#fff';x2.font='700 64px Fredoka,sans-serif';x2.textAlign='center';x2.textBaseline='middle';x2.fillText('SD HARAPAN',w/2,h/2+4)})}));sign.position.set(0,3.7,3.14);g.add(sign);
  // flag
  cyl(.1,.12,8,'#e9e9e9',8.6,4,3.4,g);sph(.18,'#ffd34f',8.6,8.1,3.4,g);
  const fg=new THREE.PlaneGeometry(2.6,1.7,14,6);fg.translate(1.3,0,0);const flag=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,map:canvasTex(64,64,(c,w,h)=>{c.fillStyle='#e8312f';c.fillRect(0,0,w,h/2);c.fillStyle='#fff';c.fillRect(0,h/2,w,h/2)}),roughness:.8}));flag.position.set(8.7,7.1,3.4);flag.castShadow=true;g.add(flag);FLAGS.push(flag);
  // playground: slide & swing
  const pg=grp(-9.6,0,3.6,g);box(.3,2.6,.3,'#ffcf3d',-.8,1.3,-.6,pg,.1);box(.3,2.6,.3,'#ffcf3d',.8,1.3,-.6,pg,.1);box(2,.25,1.6,'#ffcf3d',0,2.6,-.6,pg,.1);box(1.4,.2,4,'#4aa8ff',0,1.4,1.4,pg,.1,{rx:.62});
  return g}
function tower(x,z,h,c){const g=grp(x,TOP,z);const tex=canvasTex(128,256,(c2,w,hh)=>{c2.fillStyle='#000';c2.fillRect(0,0,w,hh);for(let j=0;j<10;j++)for(let i=0;i<4;i++){c2.fillStyle=rnd()<.6?'#ffd98a':'#382a10';c2.fillRect(8+i*30,10+j*24,22,14)}});
  const em=new THREE.MeshStandardMaterial({color:c,roughness:.25,metalness:.2,emissive:'#ffd98a',emissiveMap:tex,emissiveIntensity:0});NIGHT.push({m:em,base:0});
  const b=mesh(rbox(6,h,6,.4),em,0,h/2,0,g);const lines=mat('#ffffff',{r:.4});for(let j=1;j<h/2;j++)box(6.15,.18,6.15,lines,0,j*2,0,g,.06);
  box(3,1.2,3,'#d0d6de',0,h+.6,0,g,.2);cyl(.08,.08,3,'#d0d6de',1,h+2.4,1,g);sph(.22,glowMat('#ff4d4d',.6),1,h+3.9,1,g,{cs:false});return g}
function bank(x,z,ry=0){const g=grp(x,TOP,z);g.rotation.y=ry;box(11,.8,6.4,'#e9dfcf',0,.4,0,g,.15);box(10,4.4,5,'#fff6e6',0,3,-.2,g,.25);for(let i=0;i<5;i++)cyl(.32,.36,4.2,'#ffffff',-4+i*2,3,2.6,g);
  gable(11.2,1.8,6.2,'#5a83c9',0,5.2,0,g);const d=sph(1.6,'#ffd15a',0,6.2,-1.4,g,{m:{r:.25,m:.5}});d.scale.y=.8;const lab=new THREE.Mesh(new THREE.PlaneGeometry(4.4,.9),new THREE.MeshStandardMaterial({transparent:true,map:canvasTex(400,80,(c,w,h)=>{c.fillStyle='#3d2614';c.font='700 56px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BANK 🏦',w/2,h/2+4)})}));lab.position.set(0,5.75,3.15);g.add(lab);return g}
function market(x,z){const g=grp(x,TOP,z);const cols=[['#e8402f','#fff'],['#2f9e44','#fff'],['#4aa8ff','#fff']];cols.forEach((cc,i)=>{const s=grp((i-1)*5,0,0,g);box(4,1.1,2.2,'#c48a52',0,.55,0,s,.12);for(const a of[-1.8,1.8])for(const b of[-1,1])cyl(.09,.09,3,'#8a5634',a,1.5,b,s);
  const aw=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,4.4,16,1,false,-Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8,map:canvasTex(256,32,(c,w,h)=>{for(let k=0;k<8;k++){c.fillStyle=k%2?cc[1]:cc[0];c.fillRect(k*w/8,0,w/8,h)}})}));aw.rotation.z=Math.PI/2;aw.position.y=3;aw.scale.set(1,1,.6);aw.castShadow=true;s.add(aw);
  const fr=['#ff6b3d','#ffd34f','#7cc35a','#c13a6b'];for(let k=0;k<9;k++)sph(.28,fr[(k+i)%4],-1.4+(k%5)*.7,1.3,-.5+((k/5)|0)*.8,s,{lo:1})});return g}
function tree(x,z,s=1,kind){const g=grp(x,TOP,z);g.scale.setScalar(s);g.userData.ph=rnd()*TAU;cyl(.22,.32,1.6,'#8a5634',0,.8,0,g,{seg:8});
  if(kind==='pine'){for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry(1.5-i*.35,1.6,9),mat(['#3e8f47','#4ea455','#5fb562'][i],{r:.85}),0,1.8+i*.9,0,g)}
  else{const c=['#5cb34a','#6cc457','#4ea13f'];sph(1.35,c[(x*7|0)&1?0:1],0,2.6,0,g,{s:[1,.92,1]});sph(.95,c[2],.75,2.2,.3,g);sph(.9,c[0],-.6,3.2,-.2,g)}TREES.push(g);return g}
function lamp(x,z){const g=grp(x,TOP,z);cyl(.1,.14,3.2,'#4a4f5a',0,1.6,0,g,{seg:8});box(.5,.2,.5,'#4a4f5a',0,3.25,0,g,.06);sph(.26,glowMat('#ffd27a',.05),0,3,0,g,{cs:false});return g}

school(-14,23.3,Math.PI);bank(14,23.6,Math.PI);
tower(-22,-21,13,'#7fb6d9');tower(-13.5,-22,9,'#9fc9b6');tower(-29.5,-20.5,7,'#d9a77f');
market(6,-20.5);
house(-34.6,9,Math.PI/2,'#ffe3ea','#d9534f');house(-34.6,-9,Math.PI/2,'#e3f2ff','#3f7fbf',.95);house(34.6,9,-Math.PI/2,'#fff3c4','#2f9e7a');house(34.6,-6,-Math.PI/2,'#e8ffe0','#a0522d',.9);house(26,-22,0,'#f3e6ff','#7a5ac9',.9);house(33.5,-21,0,'#ffe6cc','#c0392b',.85);
// trees & lamps
[[-26,24,1.1],[-33,24,1],[-4,25,.9],[4,25,1],[26,24,1.1],[33,24.5,.9],[-35,-1,1],[35,1.5,1],[-3,-22,1.1],[17,-24,1],[-35,-24,1],[36,-14,.9],[-20,3,1,'pine'],[-6,7,.9],[18,7,1,'pine'],[22,-1,.8],[-27,-6,.85,'pine'],[8,-1,.7],[-17,-17.5,.8,'pine'],[30,20,.8,'pine']].forEach(a=>tree(a[0],a[1],a[2],a[3]));
for(let i=0;i<N;i+=4){const u=(i+.5)/N,p=curve.getPointAt(u),t=curve.getTangentAt(u);lamp(p.x+t.z*3.8,p.z-t.x*3.8)}
// pond with ducks
{const g=grp(-12,TOP,3.5);cyl(4.2,4.2,.25,'#cbb89a',0,.05,0,g,{seg:40});const w=cyl(3.8,3.8,.3,mat('#3fa9d6',{r:.08,m:.1}),0,.12,0,g,{seg:40,cs:false});w.material=new THREE.MeshPhysicalMaterial({color:'#47b3e0',roughness:.06,metalness:0,clearcoat:1,transmission:0,transparent:true,opacity:.92});
  for(let i=0;i<12;i++){const a=i/12*TAU;sph(.5,'#a99a88',Math.cos(a)*4.1,.25,Math.sin(a)*4.1,g,{s:[1,.6,1],lo:1})}
  for(let i=0;i<2;i++){const d=grp(Math.cos(i*3)*2,.35,Math.sin(i*3)*1.6,g);sph(.42,'#ffffff',0,0,0,d,{s:[1.2,.8,.9]});sph(.28,'#ffffff',.42,.38,0,d);box(.3,.1,.18,'#ffb12b',.72,.36,0,d,.04);DUCKS.push({g:d,a:i*3,r:i?1.6:2.3})}
  for(let i=0;i<7;i++)cyl(.04,.04,1.3,'#5e8f3a',-3.3+i*.12,.6,2.2-i*.1,g,{seg:5})}
// flower patches
const FL=['#ff6b8a','#ffd34f','#ffffff','#c77dff'],RS=curve.getSpacedPoints(160);const nearRoad=(x,z,d)=>RS.some(p=>(p.x-x)**2+(p.z-z)**2<d*d);for(let i=0;i<(LOWQ?50:110);i++){let x=rr(-37,37),z=rr(-27,27),tries=0;while((nearRoad(x,z,4.2)||Math.hypot(x-1,z-3.5)<6.5||Math.hypot(x+12,z-3.5)<5)&&tries++<20){x=rr(-37,37);z=rr(-27,27)}sph(.17,FL[i%4],x,TOP+.15,z,null,{lo:1,cs:false})}
// clouds & birds
const CLOUDS=[];for(let i=0;i<7;i++){const g=grp(rr(-70,70),rr(26,36),rr(-50,40));for(let k=0;k<5;k++)sph(rr(2,3.6),mat('#ffffff',{r:1}),k*2.6-5,rr(-.6,.6),rr(-1,1),g,{s:[1,.75,1],cs:k%2===0});g.userData.v=rr(.6,1.3);CLOUDS.push(g)}
const BIRDS=[];for(let i=0;i<5;i++){const g=grp(0,rr(16,22),0);const w1=box(.9,.08,.35,'#3d3a40',-.45,0,0,g,.03),w2=box(.9,.08,.35,'#3d3a40',.45,0,0,g,.03);BIRDS.push({g,w1,w2,a:i*.6,r:rr(18,26),s:rr(.18,.26),h:g.position.y})}

// ---------- spinner on the board ----------
const SP={g:grp(1,TOP,3.5),ang:0,vel:0,flap:0,fv:0,lastPeg:0,spinning:false};
{const g=SP.g;cyl(4.6,4.9,.8,'#7a4a2c',0,.4,0,g,{seg:40});cyl(4.3,4.3,.3,'#f6e3c2',0,.9,0,g,{seg:40});
  const disc=grp(0,1.1,0,g);SP.disc=disc;
  const face=canvasTex(1024,1024,(x,w,h)=>{const c=w/2,r=w/2-8,cols=['#e8402f','#ffffff','#ffb938','#ffffff','#3fbf5f','#ffffff','#4aa8ff','#ffffff','#a77bff','#ffffff'];
    for(let k=0;k<10;k++){const a0=k*TAU/10,a1=(k+1)*TAU/10;x.beginPath();x.moveTo(c,c);x.arc(c,c,r,a0,a1);x.closePath();x.fillStyle=cols[k];x.fill();x.strokeStyle='#7a4a2c';x.lineWidth=8;x.stroke();
      const m=(a0+a1)/2;x.save();x.translate(c+Math.cos(m)*r*.72,c+Math.sin(m)*r*.72);x.rotate(m+Math.PI/2);x.fillStyle=k%2?'#e8402f':'#ffffff';x.font='700 120px Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(k+1,0,6);x.restore()}});
  const top=new THREE.Mesh(new THREE.CircleGeometry(4,64),new THREE.MeshPhysicalMaterial({map:face,roughness:.3,clearcoat:1,clearcoatRoughness:.1}));top.rotation.x=-Math.PI/2;top.position.y=.26;top.receiveShadow=true;disc.add(top);
  cyl(4.05,4.05,.5,'#d63a2a',0,0,0,disc,{seg:64,m:{phys:1}});
  mesh(new THREE.TorusGeometry(4.05,.18,10,80),mat('#ffcf3d',{r:.2,m:.6}),0,.26,0,disc,{rx:Math.PI/2});
  for(let k=0;k<10;k++){const a=k*TAU/10;cyl(.12,.14,.6,mat('#f2f2f2',{r:.2,m:.7}),Math.cos(a)*3.7,.5,Math.sin(a)*3.7,disc,{seg:10})}
  const hub=sph(.75,mat('#ffcf3d',{r:.2,m:.6}),0,.3,0,disc);hub.scale.y=.6;
  // pointer post (at -z side, toward the north)
  const post=grp(0,0,-5.1,g);cyl(.3,.38,2.8,'#4a4f5a',0,1.4,0,post);const fl=grp(0,2.2,0,post);SP.fl=fl;
  const ptr=new THREE.Shape();ptr.moveTo(-.45,0);ptr.lineTo(.45,0);ptr.lineTo(0,2.1);ptr.lineTo(-.45,0);const pg=new THREE.ExtrudeGeometry(ptr,{depth:.25,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2});pg.translate(0,0,-.12);
  mesh(pg,mat('#3d2614',{r:.4}),0,0,0,fl,{rx:Math.PI/2});sph(.25,mat('#ffcf3d',{r:.2,m:.6}),0,0,0,fl)}
const POINTER_ANG=Math.atan2(-1,0); // world direction of the pointer from the disc centre (toward -z)
function spinResult(){let a=(POINTER_ANG-SP.ang)%TAU;if(a<0)a+=TAU;return Math.floor(a/(TAU/10))+1}

// ---------- characters (soft chibi with spring joints) ----------
function chibi(o){const g=new THREE.Group(),skin=mat(o.skin,{r:.6}),shirt=mat(o.shirt,{r:.7}),hair=mat(o.hairC||'#2b1a12',{r:.45});
  const body=new THREE.Group();g.add(body);
  mesh(new THREE.CapsuleGeometry(.5,.45,6,16),shirt,0,.62,0,body,{s:[1,1,.85]});
  const head=new THREE.Group();head.position.y=1.62;body.add(head);
  mesh(sphG(.66,28,20),skin,0,0,0,head,{s:[1,.95,.95]});
  for(const s of[-1,1])sph(.12,o.skin,s*.64,-.03,0,head,{s:[.6,1,.8]});
  // hair styles
  if(o.hijab){const hj=mat(o.hijab,{r:.75});mesh(new THREE.SphereGeometry(.74,28,20,0,TAU,0,1.25),hj,0,.02,-.04,head,{rx:-.25});mesh(new THREE.SphereGeometry(.74,28,16,Math.PI/2+1,TAU-2,1,1.3),hj,0,0,-.02,head);mesh(new THREE.CylinderGeometry(.5,.86,.6,24,1,true),hj,0,-.62,0,head);
    sph(.08,'#ffd34f',.45,-.42,.45,head)}
  else{mesh(new THREE.SphereGeometry(.7,28,18,0,TAU,0,o.kid?1.35:1.2),hair,0,.04,-.03,head,{rx:-.32});
    if(o.style==='curly')for(let i=0;i<9;i++){const a=i/9*TAU;sph(.2,o.hairC,Math.cos(a)*.48,.48+Math.sin(i*2)*.06,Math.sin(a)*.42-.08,head,{lo:1})}
    if(o.style==='quiff')sph(.3,o.hairC,.05,.62,.32,head,{s:[1.3,.8,1.2]});
    if(o.glasses){for(const s of[-1,1])mesh(new THREE.TorusGeometry(.15,.03,8,20),mat('#3d2614'),s*.23,.0,.64,head);box(.16,.03,.03,'#3d2614',0,.03,.66,head,.01)}}
  // face: eyes, highlights, blush, mouth set
  const eyes=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.23,0,.6);head.add(e);sph(.1,'#2a1a14',0,0,0,e,{s:[.75,1.1,.45],cs:false});sph(.035,'#ffffff',.03,.05,.05,e,{cs:false});eyes.push(e);
    sph(.1,'#ff9aa8',s*.4,-.2,.52,head,{s:[1.1,.6,.3],cs:false})}
  const mouth={smile:mesh(new THREE.TorusGeometry(.12,.03,8,16,Math.PI),mat('#8a2a2a'),0,-.24,.61,head,{rz:Math.PI,cs:false}),
    open:mesh(new THREE.SphereGeometry(.15,16,10,0,TAU,Math.PI/2,Math.PI/2),mat('#9c2f3a'),0,-.2,.6,head,{rx:-Math.PI/2+.2,s:[1,.9,.6],cs:false}),
    sad:mesh(new THREE.TorusGeometry(.11,.03,8,16,Math.PI),mat('#8a2a2a'),0,-.33,.6,head,{cs:false})};
  mouth.open.visible=mouth.sad.visible=false;
  const arms=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.5,1.02,0);body.add(a);mesh(new THREE.CapsuleGeometry(.13,.32,4,10),shirt,0,-.26,0,a);sph(.14,o.skin,0,-.5,0,a);a.rotation.z=s*.2;arms.push(a)}
  g.scale.setScalar(o.kid?.82:1);
  const J={x:new Float32Array(6),v:new Float32Array(6),t:new Float32Array(6)}; // 0 armL,1 armR,2 squash,3 headTilt,4 jump,5 nod
  return {g,body,head,eyes,mouth,arms,J,blink:2+rnd()*3,mood:'smile',pose:'drive'}}
function setMood(c,m){c.mood=m;c.mouth.smile.visible=m==='smile';c.mouth.open.visible=m==='happy';c.mouth.sad.visible=m==='sad'}
const POSES={drive:[-1.1,-1.1,0,0,0,0],wave:[.25,2.6,0,.12,0,0],cheer:[2.5,2.5,0,0,1,0],sad:[.15,.15,-.08,-.35,0,.3],idle:[.2,.2,0,0,0,0]};
function animChar(c,dt,t){const P=POSES[c.pose]||POSES.idle;const J=c.J;for(let i=0;i<6;i++){J.t[i]=P[i];const k=i===4?0:90,d=i===4?0:11;J.v[i]+=((J.t[i]-J.x[i])*k-J.v[i]*d)*dt;J.x[i]+=J.v[i]*dt}
  let wav=c.pose==='wave'?Math.sin(t*9)*.35:0,ch=c.pose==='cheer'?Math.sin(t*12)*.2:0;
  c.arms[0].rotation.z=-(.2+J.x[0]+ch);c.arms[1].rotation.z=.2+J.x[1]+wav+ch;
  if(c.pose==='drive'){c.arms[0].rotation.x=c.arms[1].rotation.x=-1.0;c.arms[0].rotation.z=-.25;c.arms[1].rotation.z=.25}else{c.arms[0].rotation.x=c.arms[1].rotation.x=0}
  const jump=c.pose==='cheer'?Math.abs(Math.sin(t*7))*.55:0;c.body.position.y=jump;c.body.scale.y=1+J.x[2]+(c.pose==='cheer'?Math.sin(t*14)*.04:0);c.head.rotation.z=J.x[3]*.5+Math.sin(t*1.3)*.04;c.head.rotation.x=J.x[5];
  c.blink-=dt;const bl=c.blink<0&&c.blink>-.13;if(c.blink<-.13)c.blink=2+Math.random()*3.5;const sy=bl||c.mood==='happy'?.15:1;c.eyes.forEach(e=>e.scale.y=lerp(e.scale.y,sy,.5))}

// ---------- cars ----------
function car(color){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const paint=mat(color,{phys:1,r:.32});
  mesh(rbox(4.2,1.2,2.4,.45),paint,0,.95,0,b);mesh(rbox(1.5,.5,2.2,.22),paint,1.25,1.6,0,b);mesh(rbox(1.1,.5,2.2,.22),paint,-1.5,1.6,0,b);
  box(1.4,.3,2.0,'#f3ead8',-.2,1.6,0,b,.12);box(.35,1.1,1.9,'#3a2e2a',-.7,2,0,b,.15);
  const ws=mesh(rbox(.12,.9,2.0,.05),new THREE.MeshPhysicalMaterial({color:'#cfefff',roughness:.05,transmission:.0,transparent:true,opacity:.35,clearcoat:1}),.55,2.2,0,b,{rz:.35,cs:false});
  for(const s of[-1,1]){sph(.22,glowMat('#fff3c4',.25),2.08,1.05,s*.72,b,{cs:false,s:[.6,1,1]});box(.12,.3,.5,glowMat('#ff4d4d',.4),-2.1,1.1,s*.75,b,.05)}
  box(.25,.35,2.5,mat('#e6e9ee',{r:.2,m:.8}),2.15,.6,0,b,.12);box(.25,.35,2.5,mat('#e6e9ee',{r:.2,m:.8}),-2.15,.6,0,b,.12);
  const wheels=[];for(const x of[-1.35,1.35])for(const z of[-1.2,1.2]){const w=new THREE.Group();w.position.set(x,.55,z);g.add(w);const s=new THREE.Group();s.rotation.x=Math.PI/2;w.add(s);
    mesh(new THREE.TorusGeometry(.36,.2,10,22),mat('#26282e',{r:.9}),0,0,0,s,{rx:Math.PI/2});mesh(new THREE.CylinderGeometry(.26,.26,.3,14),mat('#e6e9ee',{r:.2,m:.8}),0,0,0,s);wheels.push(s)}
  const steer=mesh(new THREE.TorusGeometry(.3,.06,8,20),mat('#26282e'),.55,1.78,0,b);steer.rotation.set(0,Math.PI/2,0);steer.rotation.order='YXZ';steer.rotation.x=-.6;
  return {g,b,wheels}}

// ---------- players ----------
const PLAYERS=[
  {name:'Ayah',color:'#2f7de1',money:20,look:{skin:'#f1c9a5',shirt:'#2f7de1',hairC:'#2b1a12',style:'quiff'}},
  {name:'Bunda',color:'#e8456b',money:20,look:{skin:'#eebf98',shirt:'#e8456b',hijab:'#7a5ac9'}},
  {name:'Benzi',color:'#2f9e44',money:20,look:{skin:'#f3d0b1',shirt:'#2f9e44',hairC:'#3a2418',style:'curly',kid:1}}];
PLAYERS.forEach((p,i)=>{const c=car(p.color);scene.add(c.g);const ch=chibi(p.look);ch.g.position.set(-.45,1.15,0);ch.g.rotation.y=Math.PI/2;ch.g.scale.multiplyScalar(1.15);c.b.add(ch.g);p.car=c;p.ch=ch;p.tile=0;p.u=0;p.lane=(i-1)*.8;p.du=-i*.013;placeCar(p,0,true)});
function carPose(p,u){u+=p.du||0;const uu=((u%1)+1)%1,pt=curve.getPointAt(uu),t=curve.getTangentAt(uu);const nx=-t.z,nz=t.x;return {x:pt.x+nx*p.lane,z:pt.z+nz*p.lane,yaw:Math.atan2(-t.z,t.x)}}
function placeCar(p,u,snap){const q=carPose(p,u);p.car.g.position.set(q.x,TOP+.5,q.z);if(snap)p.car.g.rotation.y=q.yaw;else{let d=q.yaw-p.car.g.rotation.y;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;p.car.g.rotation.y+=d*.25;return d}return 0}

// avatars for the HUD (render each head once)
function portraits(){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(128,128);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.2;const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x8a7a6a,2.2));const k=new THREE.DirectionalLight(0xffffff,2.2);k.position.set(-2,3,5);s.add(k);
  const cam=new THREE.PerspectiveCamera(24,1,.1,50);cam.position.set(0,1.75,5.2);cam.lookAt(0,1.45,0);const out=PLAYERS.map(p=>{const c=chibi(p.look);c.g.scale.setScalar(1);s.add(c.g);c.arms.forEach(a=>a.visible=false);r.render(s,cam);const u=r.domElement.toDataURL();s.remove(c.g);return u});r.dispose();return out}

// ---------- audio (tiny synth) ----------
let AC=null,sound=true;const ac=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
function tone(f,d,type='sine',v=.12,when=0,slide){if(!sound)return;const a=ac(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={tick:()=>tone(1800,.04,'square',.035),hop:()=>tone(520,.08,'triangle',.07,0,760),coin:()=>{tone(988,.1,'square',.06);tone(1319,.22,'square',.06,.08)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.09,i*.09)),lose:()=>[392,330,262].forEach((f,i)=>tone(f,.28,'sawtooth',.05,i*.14)),honk:()=>{tone(392,.16,'square',.05);tone(494,.16,'square',.04)}};

// ---------- events ----------
const EV={
  pay:[['💰','Gajian!','Saldo bertambah, langsung kepikiran checkout keranjang.',10]],
  good:[['🎁','Menang arisan RT','Akhirnya giliranmu narik arisan.',8],['🧧','Dapat THR','Bonus akhir tahun cair lebih awal.',12],['🏆','Juara lomba 17-an','Lomba balap karung, hadiahnya lumayan.',6]],
  bad:[['🔧','Mobil mogok','Ban bocor di tengah jalan, panggil tukang tambal.',-6],['📱','HP jatuh','Layar retak, harus ganti LCD.',-5],['🌧️','Banjir kiriman','Karpet basah, motor masuk bengkel.',-8]],
  evt:[['🎲','Diskon tanggal kembar','Belanja hemat, uang sisa sedikit.',3],['🍜','Traktir teman','Kalah taruhan, traktir bakso satu meja.',-3],['🎤','Viral di medsos','Video joget kucingmu ditonton sejuta kali!',5]],
  home:[['🏠','Renovasi dapur','Kompor baru, cicilan baru.',-7],['🪴','Tanaman hias laku','Monstera kesayangan dibeli tetangga.',9]],
  study:[['🎓','Ikut kursus','Belajar skill baru, investasi masa depan.',-4],['📚','Dapat beasiswa','Biaya sekolah anak ditanggung!',7]],
  love:[['💞','Kondangan','Amplop untuk sahabat yang menikah.',-3],['👶','Ada anggota baru','Keluarga makin ramai, makin bahagia.',4]],
  start:[['🏁','Kembali ke awal','Hidup terus berputar. Bonus putaran!',5]]};

// ---------- HUD ----------
let cur=0,busy=false,timeH=16.2,targetH=16.2,focus=new THREE.Vector3(),wantDist=36;
const pl=$('#pl');
function hud(av){pl.innerHTML=PLAYERS.map((p,i)=>`<div class="pnl pc${i===cur?' now':''}" id="pc${i}"><div class="av" style="background:${p.color}"><img src="${av[i]}" alt=""></div><div><b>${p.name}</b><span class="mo" id="mo${i}">Rp ${p.money} jt</span></div></div>`).join('')}
function refresh(){PLAYERS.forEach((p,i)=>{$('#pc'+i).classList.toggle('now',i===cur);$('#mo'+i).textContent=`Rp ${p.money} jt`});$('#turn').textContent=`Giliran ${PLAYERS[cur].name}`}
function bump(i,up){const e=$('#mo'+i);e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(up?'up':'dn')}

// coin burst (3D)
const COINS=[];const coinG=new THREE.CylinderGeometry(.32,.32,.1,16);
function burst(pos,good){for(let i=0;i<(good?12:6);i++){const m=new THREE.Mesh(coinG,good?mat('#ffcf3d',{r:.25,m:.7}):mat('#8a8f99',{r:.5,m:.4}));m.position.copy(pos);m.position.y+=2.2;m.castShadow=true;scene.add(m);
  COINS.push({m,v:new THREE.Vector3(rr(-2.5,2.5),rr(6,10),rr(-2.5,2.5)),w:new THREE.Vector3(rr(-8,8),rr(-8,8),0),t:0})}}

// ---------- turn flow ----------
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function doTurn(){if(busy)return;busy=true;$('#spin').disabled=true;$('#spin').classList.remove('hot');ac();
  const p=PLAYERS[cur];p.ch.pose='wave';
  focus.set(SP.g.position.x,0,SP.g.position.z);wantDist=22;await sleep(650);
  SP.vel=rr(13,19);SP.spinning=true;
  while(SP.spinning)await sleep(60);
  const n=spinResult();floatText(`${n}`,SP.g.position,'#ffffff');tone(880,.15,'triangle',.08);await sleep(700);
  wantDist=32;p.ch.pose='drive';SFX.honk();
  for(let s=0;s<n;s++){const u0=p.tile/N,u1=(p.tile+1)/N;const d=(LEN/N),dur=Math.max(.42,d/9);const t0=performance.now();
    await new Promise(res=>{const step=()=>{const k=clamp((performance.now()-t0)/(dur*1000),0,1);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;p.u=lerp(u0,u1,e);p.hop=Math.sin(k*Math.PI)*.35;k<1?requestAnimationFrame(step):res()};step()});
    p.tile=(p.tile+1)%N;p.u=p.tile/N;p.hop=0;p.squash=.18;SFX.hop();const tl=TILES[p.tile];tl.pulse=1}
  p.tile%=N;const tile=TILES[p.tile];
  const list=EV[tile.type]||EV.evt;const e=list[(Math.random()*list.length)|0];const amt=e[3];
  p.money=Math.max(0,p.money+amt);
  p.ch.pose=amt>=0?'cheer':'sad';setMood(p.ch,amt>=0?'happy':'sad');(amt>=0?SFX.win:SFX.lose)();burst(p.car.g.position,amt>=0);if(amt>=0)SFX.coin();
  refresh();bump(cur,amt>=0);wantDist=22;
  await sleep(500);showCard(e,amt);}
function showCard(e,amt){$('#cE').textContent=e[0];$('#cT').textContent=e[1];$('#cD').textContent=e[2];const a=$('#cA');a.textContent=(amt>=0?'+':'−')+'Rp '+Math.abs(amt)+' jt';a.className='amt '+(amt>=0?'up':'dn');$('#card').classList.add('on')}
$('#cB').onclick=()=>{$('#card').classList.remove('on');const p=PLAYERS[cur];p.ch.pose='drive';setMood(p.ch,'smile');cur=(cur+1)%PLAYERS.length;refresh();wantDist=36;busy=false;$('#spin').disabled=false;$('#spin').classList.add('hot');PLAYERS[cur].ch.pose='wave';setTimeout(()=>{if(!busy)PLAYERS[cur].ch.pose='drive'},1800)};
$('#spin').onclick=doTurn;
// floating number label
const LBL=[];function floatText(txt,pos,col){const t=canvasTex(256,256,(x,w,h)=>{x.font='700 200px Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.strokeStyle='#7a4a2c';x.strokeText(txt,w/2,h/2+10);x.fillStyle=col;x.fillText(txt,w/2,h/2+10)});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.position.set(pos.x,TOP+3,pos.z);s.scale.setScalar(.1);s.renderOrder=9;scene.add(s);LBL.push({s,t:0})}

// time of day
const KEYS=[[0,'#0b1640','#24346a','#2a3a7a',.35,.5],[5.2,'#1d2a5c','#e98a6a','#ff9a5a',.15,.4],[7,'#6fb6ee','#ffd8b0','#ffcf8a',1.6,.9],[10,'#3f93e4','#a9d8f3','#ffffff',3,1.1],[15,'#3f93e4','#b5dcf2','#fff4d8',3,1.1],[17.4,'#5b8fd6','#ffc890','#ff9a3d',2.2,.9],[18.8,'#2c3f7a','#f08a5a','#ff7a3a',.6,.55],[20,'#0f1c48','#2b3a70','#3a4a8a',.35,.5],[24,'#0b1640','#24346a','#2a3a7a',.35,.5]];
const _c1=new THREE.Color(),_c2=new THREE.Color();
function applyTime(h){let i=0;while(i<KEYS.length-2&&h>KEYS[i+1][0])i++;const A=KEYS[i],B=KEYS[i+1],k=sst(A[0],B[0],h);
  skyU.top.value.copy(_c1.set(A[1])).lerp(_c2.set(B[1]),k);skyU.hor.value.copy(_c1.set(A[2])).lerp(_c2.set(B[2]),k);skyU.glow.value.copy(_c1.set(A[3])).lerp(_c2.set(B[3]),k);
  scene.fog.color.copy(skyU.hor.value);sun.intensity=lerp(A[4],B[4],k)*.85;hemi.intensity=lerp(A[5],B[5],k)*.68;
  const el=Math.sin(clamp((h-6)/13,0,1)*Math.PI),az=lerp(-1.2,1.2,clamp((h-6)/13,0,1));const night=1-sst(.05,.35,el)*(h>5&&h<20?1:0);
  sun.position.set(Math.sin(az)*90,Math.max(8,el*95),Math.cos(az)*60+30);sun.color.copy(_c1.set('#ffe2b8')).lerp(_c2.set('#ff9a5a'),1-sst(.25,.7,el));if(night>.5){sun.color.set('#9fb4ff');sun.position.set(-40,70,40)}skyU.sunDir.value.copy(sun.position).normalize();
  hemi.color.copy(_c1.set('#dff2ff')).lerp(_c2.set('#6a7ac0'),night);NIGHT.forEach(n=>n.m.emissiveIntensity=n.base+night*1.6);nightL.intensity=night*14;
  if(bloom){bloom.strength=.18+night*.55;bloom.threshold=.92-night*.07;bloom.radius=.5}renderer.toneMappingExposure=1.0+night*.25}
document.querySelectorAll('#tr [data-h]').forEach(b=>b.onclick=()=>{targetH=+b.dataset.h;document.querySelectorAll('#tr [data-h]').forEach(x=>x.classList.toggle('on',x===b))});
$('#bS').onclick=e=>{sound=!sound;e.currentTarget.textContent=sound?'🔊':'🔇'};

// ---------- main loop ----------
let last=performance.now(),T=0,started=false,introA=0;
const _v=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  // time of day easing
  if(Math.abs(targetH-timeH)>.01){let d=targetH-timeH;timeH+=d*Math.min(1,dt*1.6)}applyTime(timeH);
  // spinner physics
  if(SP.spinning){SP.ang+=SP.vel*dt;SP.vel*=Math.pow(.38,dt);if(SP.vel<.35){SP.vel=Math.max(0,SP.vel-dt*.8);if(SP.vel<=0.02){SP.vel=0;SP.spinning=false}}}
  SP.disc.rotation.y=-SP.ang;const peg=Math.floor((SP.ang+TAU/20)/(TAU/10));if(peg!==SP.lastPeg){SP.fv-=Math.sign(SP.vel||1)*10;SP.lastPeg=peg;if(SP.spinning)SFX.tick()}
  SP.fv+=(-SP.flap*160-SP.fv*10)*dt;SP.flap=clamp(SP.flap+SP.fv*dt,-.8,.8);SP.fl.rotation.y=SP.flap;
  // players
  PLAYERS.forEach((p,i)=>{const q=carPose(p,p.u);const c=p.car;const prev=c.g.position.clone();c.g.position.set(q.x,TOP+.5+(p.hop||0),q.z);let d=q.yaw-c.g.rotation.y;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;c.g.rotation.y+=d*Math.min(1,dt*10);
    const sp=prev.distanceTo(c.g.position)/Math.max(dt,1e-4);c.wheels.forEach(w=>w.rotation.y-=sp*dt/.45);c.b.rotation.x=lerp(c.b.rotation.x,clamp(-d*2,-.12,.12),.15);
    p.squash=(p.squash||0)*Math.pow(.02,dt);c.b.scale.set(1+p.squash*.5,1-p.squash,1+p.squash*.5);c.b.position.y=Math.sin(T*9+i)*.03*(sp>.5?1:0);
    animChar(p.ch,dt,T+i);
    // head looks toward camera a little
    _v.copy(camera.position);p.ch.g.worldToLocal(_v);const yaw=clamp(Math.atan2(_v.x,_v.z),-1.3,1.3);p.ch.head.rotation.y=lerp(p.ch.head.rotation.y,yaw*.8,.1)});
  // tiles pulse
  TILES.forEach(t=>{if(t.pulse){t.pulse=Math.max(0,t.pulse-dt*2.2);t.g.position.y=TOP+.25+Math.sin(t.pulse*Math.PI)*.35}});
  // ambient
  TREES.forEach(g=>{g.rotation.z=Math.sin(T*1.4+g.userData.ph)*.025;g.rotation.x=Math.cos(T*1.1+g.userData.ph)*.02});
  FLAGS.forEach(f=>{const a=f.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,Math.sin(x*2.2-T*6)*x*.12)}a.needsUpdate=true;f.geometry.computeVertexNormals()});
  CLOUDS.forEach(c=>{c.position.x+=c.userData.v*dt;if(c.position.x>90)c.position.x=-90});
  BIRDS.forEach(b=>{b.a+=b.s*dt;b.g.position.set(Math.cos(b.a)*b.r,b.h+Math.sin(T+b.r)*.8,Math.sin(b.a)*b.r*.7);b.g.rotation.y=-b.a-Math.PI/2;const f=Math.sin(T*12+b.r)*.6;b.w1.rotation.z=f;b.w2.rotation.z=-f});
  DUCKS.forEach(d=>{d.a+=dt*.35;d.g.position.set(Math.cos(d.a)*d.r,.35+Math.sin(T*3+d.r)*.04,Math.sin(d.a)*d.r*.8);d.g.rotation.y=-d.a-Math.PI/2});
  for(let i=COINS.length-1;i>=0;i--){const c=COINS[i];c.t+=dt;c.v.y-=22*dt;c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=c.w.x*dt;c.m.rotation.z+=c.w.y*dt;if(c.m.position.y<TOP+.3){c.m.position.y=TOP+.3;c.v.y*=-.35;c.v.x*=.6;c.v.z*=.6}if(c.t>2.4){scene.remove(c.m);COINS.splice(i,1)}}
  for(let i=LBL.length-1;i>=0;i--){const l=LBL[i];l.t+=dt;const k=Math.min(1,l.t*3);l.s.scale.setScalar(lerp(.1,5,1-Math.pow(1-k,3)));l.s.position.y+=dt*1.2;l.s.material.opacity=1-sst(1,1.5,l.t);if(l.t>1.5){scene.remove(l.s);LBL.splice(i,1)}}
  // camera
  if(!started){introA+=dt*.06;controls.target.lerp(_v.set(0,0,0),.05);camera.position.set(Math.sin(introA)*72,52,Math.cos(introA)*72);camera.lookAt(0,0,0)}
  else{if(!busy||!SP.spinning){const p=PLAYERS[cur];if(!(busy&&wantDist===22))focus.copy(p.car.g.position)}const dx=focus.x-controls.target.x,dz=focus.z-controls.target.z,dy=(focus.y+1.5)-controls.target.y,k=Math.min(1,dt*3);
    controls.target.x+=dx*k;controls.target.y+=dy*k;controls.target.z+=dz*k;camera.position.x+=dx*k;camera.position.y+=dy*k;camera.position.z+=dz*k;
    const off=_v.copy(camera.position).sub(controls.target);const L=off.length();if(!dragging&&Math.abs(L-wantDist)>.1){off.setLength(lerp(L,wantDist,Math.min(1,dt*1.8)));camera.position.copy(controls.target).add(off)}
    controls.update()}
  composer?composer.render():renderer.render(scene,camera)}
let dragging=false;controls.addEventListener('start',()=>dragging=true);controls.addEventListener('end',()=>{dragging=false;const L=camera.position.distanceTo(controls.target);wantDist=L});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer&&composer.setSize(innerWidth,innerHeight)});

// ---------- start ----------
document.fonts&&document.fonts.load('700 40px Fredoka').catch(()=>{});
applyTime(timeH);
const AV=portraits();hud(AV);refresh();

requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
setTimeout(()=>{$('#load').classList.add('off');$('#go').disabled=false},300);
$('#go').onclick=()=>{ac();$('#intro').classList.add('off');document.body.classList.add('play');started=true;const p=PLAYERS[0];focus.copy(p.car.g.position);wantDist=36;
  camera.position.set(p.car.g.position.x+14,28,p.car.g.position.z+20);$('#spin').classList.add('hot');p.ch.pose='wave';setTimeout(()=>{if(!busy)p.ch.pose='drive'},2000)};
window.__life={PLAYERS,SP,TILES,doTurn,setH:h=>{targetH=timeH=h}};
