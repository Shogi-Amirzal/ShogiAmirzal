// Daftar pembalap, kendaraan, dan pose mengemudi
import {THREE,LOWQ,U,KP,denganNada} from './engine.js';import {kendaraan,wakil} from './palet.js';
import {rinci,ringan,sedang} from './bodi.js';import {bajaj,motor,angkot,odong,becak} from './kampungan.js';import {pajero,pesawat,tank} from './armada.js';import {orang,siapOrang} from './orang.js';import {KACA} from './racers.js';import {pasang} from './senjata.js';
const PI=Math.PI,dua=(x,y,z,s)=>[[-x,y,z,s],[x,y,z,s]];
/* semua kendaraan setara dalam kecepatan dan kendali; g: nama 3 gaya; r jari-jari tabrak; cam, ty: jarak dan tinggi kamera */
export const CH=[
 {n:'Tuk-Tuk',mk:bajaj,g:['Jet','Gas Power','Sultan'],c:'#ff7a14',k:'jaja',t:'Small cabin, loud exhaust, zero patience',r:1.22,cam:1.06,ty:.15,fire:[[[0,.84,-2.10,1.7]],dua(.34,.62,-1.66,.9),dua(.66,1.0,-1.98,.9)],lean:.05},
 {n:'GASJEK',mk:motor,g:['Food Run','Parcels','Old School'],c:'#3f8f56',k:'mimin',t:'Slips through gaps that are not there',r:1.0,cam:.95,ty:0,fire:[[.27,.46,-1.2,.8]],lean:.28},
 {n:'City Van',mk:angkot,g:['Route 99','Full Bass','Picnic'],c:'#13a7d8',k:'roni',t:'Never the same trick twice',r:1.48,cam:1.16,ty:.25,fire:dua(.6,.42,-2.12,1),lean:.05},
 {n:'FUSO Canter',mk:ringan,g:['Painted Bed','Express','Builder'],c:'#f2b71c',k:'jon',t:'Delivers straight to first place',r:1.66,cam:1.34,ty:.45,fire:dua(.5,.58,-2.42,1.1),lean:.04},
 {n:'FUSO Fighter',mk:sedang,g:['Race','Rally','Tanker'],c:'#d9262e',k:'bram',t:'Everyone else is a speed bump',r:1.85,cam:1.50,ty:.62,fire:dua(.55,.66,-2.86,1.3),lean:.03},
 {n:'Pajero Sport',mk:pajero,g:['Desert Rally','Road Trip','Explorer'],c:'#27b3a4',k:'sari',t:'Reels in anyone who gets ahead',r:1.50,cam:1.18,ty:.32,fire:dua(.6,.52,-2.5,1),lean:.05},
 {n:'Becak',mk:becak,g:['Market Run','City Tour','DJ'],c:'#24405c',k:'tejo',t:'Pedal power, front row seat, no brakes',r:1.12,cam:1.04,ty:.05,fire:[[[0,.5,-1.7,.8]],[[0,.5,-1.7,.8]],dua(.40,.68,-1.46,.8)],lean:.12},
 {n:'Old Plane',mk:pesawat,sp:'p',g:['Ace','Air Mail','Crop Duster'],c:'#a8362a',k:'dodo',t:'Built to fly, too stubborn to land',r:1.18,cam:1.10,ty:.12,fire:dua(.56,.74,.62,.8),lean:.09},
 {n:'Tank',mk:tank,sp:'t',g:['Village Army','Flower Power','Durian'],c:'#5f6b45',k:'karyo',t:'Street legal in exactly zero towns',r:1.55,cam:1.24,ty:.38,fire:dua(.34,1.16,-2.02,.9),lean:.03},
 {n:'Odong-Odong',mk:odong,g:['Bunny','Dragon','Duck'],c:'#ff5fa2',k:'ina',t:'One moment behind you, the next in front',r:1.38,cam:1.16,ty:.28,fire:dua(.6,.44,-1.86,1),lean:.04}];
CH.forEach((h,i)=>{if(![1,5,7,8].includes(i))h.c=wakil(i)||h.c});
const FV='varying vec2 v;varying float z;void main(){v=uv;z=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fireM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNt},vertexShader:FV,fragmentShader:'varying vec2 v;uniform float t;uniform sampler2D n;void main(){float k=texture2D(n,vec2(v.x*.5,v.y*.35+t*1.6)).b;float a=smoothstep(0.,.35,1.-v.y-k*.55);vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.85,.35),smoothstep(.2,.9,1.-v.y-k*.4))*2.6;gl_FragColor=vec4(c*a,a);}'});
const fireG=new THREE.ConeGeometry(.17,1.5,12,6,true).rotateX(-PI/2).translate(0,0,-.75);
const bubM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.uT,n:U.uNt},vertexShader:'varying vec3 N,V,p;void main(){p=position;N=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 N,V,p;uniform float t;uniform sampler2D n;void main(){float f=1.-abs(dot(normalize(N),normalize(V)));float k=texture2D(n,p.xy*.12+t*.05).g;vec3 c=mix(vec3(.25,.75,1.),vec3(.8,1.,1.),f)*1.6;gl_FragColor=vec4(c,pow(f,2.6)*.6+k*k*.10);}'});
const bubG=new THREE.SphereGeometry(2.15,28,20);
/* cetakan tiap kendaraan dan gaya dibuat sekali, lalu disalin (bentuk dan bahan dipakai bersama) */
const cet={};function cetak(i,g,hi){const k=i+'_'+g+(hi?'h':'l');if(!cet[k]){rinci(hi?1:0);/* kendaraan baru sudah memakai warna palet sejak dibuat */cet[k]=denganNada([1,5,7,8].includes(i)||i===6&&!g?null:kendaraan(i,g),()=>CH[i].mk(g))}const t=cet[k];t.pk=++cN;return t}let cN=0;
/* cetakan yang tidak ikut balapan dilepas dari kartu grafis. Tanpa ini tiap kombinasi kendaraan dan gaya menumpuk selamanya */
export function buang(L,sisa=4){const S=new Set(L.map(e=>e.c+'_'+(e.g|0))),X=Object.keys(cet).filter(k=>!S.has(k.slice(0,-1))).sort((a,b)=>cet[b].pk-cet[a].pk).slice(sisa),pakai=new Set();for(const k in cet)if(!X.includes(k))cet[k].G.traverse(o=>{if(o.isMesh){pakai.add(o.geometry);pakai.add(o.material);pakai.add(o.material.map)}});
 for(const k of X){cet[k].G.traverse(o=>{if(!o.isMesh)return;if(!pakai.has(o.geometry))o.geometry.dispose();const m=o.material;if(!m||pakai.has(m)||!m.map||!m.map.isCanvasTexture||pakai.has(m.map))return;for(const q of['map','emissiveMap','alphaMap']){const t=m[q];if(t&&t.isCanvasTexture){t.dispose();if(t.image)t.image.width=t.image.height=0}}m.dispose()});delete cet[k]}}
export const cetakan=()=>Object.values(cet).map(t=>t.G);
export const siapkan=(i,g,hi)=>cetak(i,g,hi&&!LOWQ);
function makeRide(scene,i,g,hi){KACA.envMap=KP.envMap;const h=CH[i],root=new THREE.Group(),tilt=new THREE.Group(),body=new THREE.Group(),hull=new THREE.Group();scene.add(root);root.add(tilt);tilt.add(body);body.add(hull);const t=cetak(i,g,hi),inn=t.G.clone(true),bl=inn.getObjectByName('BL'),q={G:inn,D:inn.getObjectByName('D'),H:inn.getObjectByName('H'),who:t.who,iris:t.iris,lean:h.lean,r:h.r,cam:h.cam,ty:h.ty};hull.add(inn);if(bl)q.tick=()=>{bl.rotation.z=(performance.now()*.021)%6.2832};
 const wheels=[];for(const m of inn.children.filter(o=>o.name==='W')){const w=new THREE.Group();w.position.copy(m.position);m.position.set(0,0,0);w.add(m);body.add(w);wheels.push({w,sp:m,f:m.userData.f,r:m.userData.r,y:m.userData.r})}
 const fl=[],F=Array.isArray(h.fire[0][0])?h.fire[g]:h.fire;for(const[x,y,z,s]of F){const o=new THREE.Mesh(fireG,fireM);o.visible=false;o.renderOrder=5;const p=new THREE.Group();p.position.set(x,y,z);p.scale.setScalar(s);p.add(o);/* ikut miring bersama badan */inn.add(p);fl.push(o)}
 const bub=new THREE.Mesh(bubG,bubM);bub.position.y=.95*(.6+.4*q.r/1.1);bub.scale.setScalar(.35+.65*q.r/1.05);bub.visible=false;bub.renderOrder=5;root.add(bub);
 const V={root,tilt,body,hull,inn,wheels,fl,bub,rig:null,h,ban:i===4&&g===1||i===5&&g!==1?.04:0,hero:q.D,ready:Promise.resolve(),org:orang(q.who,q.H,q.D),eks:0,st:0,by:0,bv:0,r:q.r,cam:q.cam,ty:q.ty};
 V.pose=(ps,T,dt,steer)=>{const f=1-Math.exp(-dt*8);V.st+=(steer-V.st)*f;const D=q.D,H=q.H,win=ps==='win'||ps==='cheer',sad=ps==='sad';/* badan condong, kepala menoleh ke arah belok, anggukan mesin */D.rotation.set((sad?-.22:.05)+Math.sin(T*2.1)*.015,-V.st*.10,V.st*(.10+q.lean*.35)+(win?Math.sin(T*7)*.10:0));D.position.y=(V.dy??=D.position.y)+(win?Math.abs(Math.sin(T*7))*.07:Math.sin(T*23)*.004);H.rotation.set((sad?Math.sin(T*22)*.12+.15:-.02)+Math.sin(T*1.7)*.03,-V.st*.42+(sad?Math.sin(T*17)*.4:0),V.st*.12+(win?Math.sin(T*7+.6)*.14:0));if(q.lean>.1)inn.rotation.z=V.st*q.lean;/* ekspresi: menang tertawa, kena serangan kaget; selebihnya dari keadaan balapan */V.org.wajah(win?1:sad?2:V.eks,dt);q.tick&&q.tick(T,V.st)};
 pasang(V,i,g,t.G);
 /* wujud hantu: semua bahan diganti sementara */V.hantu=m=>{if(V.hm){for(const[o,a]of V.hm)o.material=a;V.hm=null}if(m){V.hm=[];hull.traverse(o=>{if(o.userData.samar)return;if(o.isMesh&&!fl.includes(o)){V.hm.push([o,o.material]);o.material=m}});for(const w of wheels)w.w.traverse(o=>{if(o.isMesh){V.hm.push([o,o.material]);o.material=m}})}};
 V.sayap=g=>{if(i===7)return;/* pesawat sudah bersayap */if(V.sy){hull.remove(V.sy);V.sy=null}if(g){const m=new THREE.Mesh(g,V.sj.material);m.castShadow=true;m.position.set(0,1.25+q.ty*2.2,-.1);m.scale.setScalar(1.5+q.r*.45);hull.add(m);V.sy=m}};
 V.free=()=>{V.dead=true;scene.remove(root)};return V}
/* hi: mesh halus untuk pemain sendiri dan menu; lawan memakai mesh ringan */
export const loadPeople=async()=>siapOrang();
export const makeKart=(scene,i,hi=true,g=0)=>makeRide(scene,i,g,hi&&!LOWQ);
export const poseDriver=(V,ps,T,dt,steer=0)=>V.pose(ps,T,dt,steer);
