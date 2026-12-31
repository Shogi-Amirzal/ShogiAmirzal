// Tempur: pukulan jarak dekat untuk semua, dan satu senjata bawaan per kendaraan (cooldown murni)
import {THREE,TAU,U,KP,clamp,Bd,box,sph,cyl,tor,tube,VC,denganNada} from './engine.js';import {dunia} from './palet.js';
import {scene,FX} from './gfx.js';
import * as P from './fx.js';import {sfx} from './audio.js';import {NET} from './net.js';
import {R,mine,hit,boost,buzz} from './race.js';
const PI=Math.PI,rf=(a,b)=>a+(b-a)*Math.random();
/* urutan sama dengan CH di kart.js. p: pukulan, n: skill, k: kategori, d: keterangan, cd: cooldown (detik), ps: letak alat di kendaraan [dari, x, z atau y, skala]. Nomor 10: Shield, pengganti saat memimpin */
export const SJ=[
 {p:'Club',k:'boost',n:'Nitro',d:'Turbo burst. The flames hit anyone right behind you',cd:12,ps:['belakang',0,.95,.9]},
 {p:'Chain',k:'boost',n:'Jet Dash',d:'Twin jets pop out of the sides and blast you straight past rivals and obstacles',cd:17,ps:['atas',0,-1.0,.001]},
 {p:'Route Sign',k:'utility',n:'Copycat',d:'Use the skill of the vehicle ahead of you',cd:12,ps:['atas',0,.1,.95]},
 {p:'Timber',k:'attack',n:'Air Strike',d:'Drops cargo on whoever is in 1st place',cd:14,ps:['atas',0,-1.5,.8]},
 {p:'Wheel Wrench',k:'attack',n:'Mega Wrecker',d:'Grow huge and swing a wrecking ball. Flatten everyone you touch',cd:14,ps:['atas',0,1.0,.8]},
 {p:'Golf Club',k:'utility',n:'Grapple',d:'Hook the vehicle ahead: it slows down, you fly forward',cd:12,ps:['atas',0,.2,.85]},
 {p:'Umbrella',k:'attack',n:'Coconut Cannon',d:'One coconut each for the 3 nearest rivals ahead',cd:10,ps:['atas',0,.5,.75]},
 {p:'Racket',k:'boost',n:'Glider',d:'Take off and fly over rivals, obstacles and rough ground',cd:17,ps:['atas',0,-1.0,.001]},
 {p:'Shovel',k:'attack',n:'Homing Rocket',d:'Chases the rival right in front of you. Hits hard',cd:12,ps:['atas',.5,-.9,.6]},
 {p:'Squeaky Hammer',k:'utility',n:'Swap',d:'Trade places with the vehicle ahead',cd:16,ps:['atas',0,-.1,.9]},
 {k:'utility',n:'Shield',d:'Blocks every hit. Attack and utility skills turn into this while you lead',cd:10}];
/* jeda pukulan (detik): kena sasaran, atau meleset */export const CDP=4,CDM=2;const PD=.60,PI_K=.47;/* lama ayunan dan titik kenanya */
// ---- bentuk ----
const W='#8a5a34',B='#2b2838',S='#cfd6e2',M='#e0242c',Y='#ffc42e';
const gagang=(b,h=1,c=W)=>b.add(cyl(.055,.06,h,10),c,0,h/2,0);
const PK=[
 b=>{b.add(cyl(.13,.07,1.35,14),W,0,.68,0);b.add(sph(.13,12),W,0,1.35,0);for(const y of[.12,.2,.28])b.add(tor(.075,.02,TAU,12),Y,0,y,0,{rx:PI/2})},
 b=>{for(let i=0;i<9;i++)b.add(tor(.085,.03,TAU,12),i%2?'#aab3c4':S,0,.12+i*.14,0,{ry:i%2*PI/2,sw:1});b.add(sph(.19,14),'#8d97ab',0,1.45,0,{sw:1})},
 b=>{gagang(b,.7);b.add(box(1.0,.5,.08,.04),'#13a7d8',0,.95,0);b.add(box(.8,.12,.10,.02),'#ffffff',0,1.03,0);b.add(box(.6,.09,.10,.02),Y,0,.85,0)},
 b=>{b.add(box(.2,1.55,.14,.03),'#b27a45',0,.78,0);for(const y of[.35,.8,1.2])b.add(box(.205,.02,.145,.005),'#8a5a34',0,y,0);b.add(cyl(.025,.025,.2,8),S,0,1.4,.06,{rx:PI/2})},
 b=>{b.add(cyl(.06,.06,1.3,12),S,0,.7,0);b.add(cyl(.06,.06,.8,12),S,0,1.3,0,{rz:PI/2});for(const s of[-1,1])b.add(cyl(.10,.10,.16,6),'#8d97ab',s*.4,1.3,0,{rz:PI/2});b.add(cyl(.08,.08,.35,12),M,0,.2,0)},
 b=>{b.add(cyl(.035,.045,1.35,10),S,0,.7,0);b.add(cyl(.06,.06,.4,10),B,0,.2,0);b.add(box(.42,.2,.14,.06),'#8d97ab',.14,1.4,0,{rz:-.2})},
 b=>{b.add(cyl(.03,.03,.5,8),W,0,.25,0);b.add(tor(.09,.03,PI,10),W,.09,0,0,{rx:PI});b.add(cyl(.02,.17,1.1,8),'#2a6fdb',0,.95,0);b.add(cyl(.10,.175,.16,8),Y,0,.55,0);b.add(cyl(.015,.02,.2,6),S,0,1.55,0)},
 b=>{b.add(cyl(.05,.05,.6,10),B,0,.3,0);b.add(tor(.34,.045,TAU,22),M,0,1.0,0);for(let i=-2;i<=2;i++){const h=Math.sqrt(.1156-(i*.11)**2)*2;b.add(cyl(.012,.012,h,5),'#ffffff',i*.11,1,0);b.add(cyl(.012,.012,h,5),'#ffffff',0,1+i*.11,0,{rz:PI/2})}},
 b=>{b.add(cyl(.045,.05,1.05,10),W,0,.55,0);b.add(cyl(.035,.035,.30,10),B,0,.05,0,{rz:PI/2});b.add(cyl(.06,.06,.16,10),S,0,1.05,0);b.add(box(.46,.52,.06,.03),S,0,1.36,0,{sw:1});b.add(cyl(.23,.02,.20,4),S,0,1.70,0,{ry:PI/4,s:[1,1,.2],sw:1});b.add(box(.34,.03,.07,.01),'#8d97ab',0,1.28,.02)},
 b=>{gagang(b,.95,Y);b.add(cyl(.32,.32,.8,20),'#ff5fa2',0,1.15,0,{rz:PI/2});for(const s of[-1,1])b.add(sph(.32,16),'#ffd0e4',s*.4,1.15,0,{s:[.3,1,1]});b.add(tor(.325,.03,TAU,20),'#ffffff',0,1.15,0,{ry:PI/2})}];
/* satu jet, menghadap +z */
const jetB=(b,x,y,z,k,s,mt=0)=>{/* mt: logam, hanya untuk bahan KP (di bahan VC nilai ini berarti goyangan angin) */const o=(X,Y_,Z)=>[x+X*k,y+Y_*k,z+Z*k];b.add(cyl(.105*k,.120*k,.40*k,20),S,...o(0,0,.02),{rx:PI/2,sw:mt});b.add(cyl(.120*k,.105*k,.10*k,20),M,...o(0,0,.25),{rx:PI/2});b.add(tor(.105*k,.022*k,TAU,20),Y,...o(0,0,.30));b.add(cyl(.088*k,.088*k,.03*k,18),B,...o(0,0,.295),{rx:PI/2});for(let i=0;i<3;i++)b.add(box(.165*k,.022*k,.012*k,.003),S,...o(0,0,.312),{rz:i*PI/3});b.add(sph(.030*k,10),Y,...o(0,0,.315));b.add(cyl(.082*k,.118*k,.16*k,18),B,...o(0,0,-.24),{rx:-PI/2+PI});b.add(cyl(.074*k,.074*k,.02*k,16),'#7fe9ff',...o(0,0,-.325),{rx:PI/2,em:1.6});b.add(box(.026*k,.13*k,.24*k,.008),M,...o(0,.155,-.08),{rx:-.18});b.add(box(.12*k,.024*k,.22*k,.008),M,...o(s*.155,0,-.08),{ry:s*.18})};
const SK=[
 b=>{for(const s of[-1,1]){b.add(cyl(.22,.15,.75,18),S,s*.3,0,0,{rx:-PI/2});b.add(cyl(.17,.12,.1,18),'#ff7a1c',s*.3,0,-.36,{rx:-PI/2,em:1.6});b.add(tor(.22,.035,TAU,18),B,s*.3,0,-.36)}b.add(box(.75,.12,.25,.04),B,0,0,.2)},
 b=>{/* gambar tombol: sepasang jet dengan api biru */b.add(box(.30,.34,.62,.06),'#efe6d2',0,.5,0);b.add(box(.06,.36,.64,.02),M,0,.5,0);for(const s of[-1,1]){b.add(box(.34,.09,.16,.03),B,s*.28,.5,0);jetB(b,s*.56,.5,0,1.9,s);b.add(cyl(0,.17,.66,16),'#7fe9ff',s*.56,.5,-.92,{rx:PI/2+PI,em:1.5});b.add(cyl(0,.09,.40,12),'#ffffff',s*.56,.5,-.80,{rx:PI/2+PI,em:2})}},
 b=>{b.add(box(1.0,.16,.7,.06),B,0,.08,0);b.add(cyl(.07,.10,.5,12),S,0,.36,-.05);b.add(sph(.55,24),'#f3efff',0,.86,.0,{s:[1,1,.34],rx:-.35});b.add(tor(.55,.05,TAU,26),'#9b5cff',0,.86,.0,{rx:-.35});b.add(cyl(.02,.02,.42,8),S,0,.98,.26,{rx:PI/2-.35});b.add(sph(.11,14),'#c79bff',0,1.05,.48,{em:1.8});for(const x of[-1,1])b.add(cyl(0,.17,.30,4),'#9b5cff',x*.36,1.36,-.16,{rz:-x*.35})},
 b=>{b.add(box(.95,.8,.95,.03),'#c98f52',0,.4,0);for(const y of[.06,.74])for(const z of[-1,1]){b.add(box(1.0,.12,.05,.01),'#8a5a34',0,y,z*.48);b.add(box(.05,.12,1.0,.01),'#8a5a34',z*.48,y,0)}for(const z of[-1,1])b.add(box(1.1,.1,.05,.01),'#8a5a34',0,.4,z*.485,{rz:.68})},
 b=>{b.add(cyl(.36,.42,.14,20),B,0,.07,0);b.add(cyl(.07,.07,.22,10),S,0,.22,0);b.add(sph(.44,22),'#4a4f63',0,.66,0,{g:1});for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,q=Math.sqrt(1-y*y),a=i*2.4,d=[Math.cos(a)*q,y,Math.sin(a)*q];b.add(cyl(0,.09,.22,8),i%2?Y:M,d[0]*.50,.66+d[1]*.50,d[2]*.50,{rx:Math.atan2(d[2],d[1]),rz:-Math.asin(Math.max(-1,Math.min(1,d[0])))})}},
 b=>{b.add(box(.7,.18,.6,.04),B,0,.09,0);b.add(cyl(.22,.22,.55,18),Y,0,.35,-.1,{rz:PI/2});b.add(tube([[0,.4,0],[0,.62,.3],[0,.62,.7]],.06,8,10),S);b.add(tor(.2,.055,PI*1.35,16),S,0,.44,.72,{ry:PI/2,rx:-.4})},
 b=>{b.add(cyl(.34,.42,.3,18),'#1fa36b',0,.15,0);b.add(cyl(.24,.30,1.05,20),'#8d97ab',0,.52,.25,{rx:PI/2-.12});b.add(tor(.26,.06,TAU,20),Y,0,.58,.77,{rx:-.12});b.add(sph(.2,14),'#7a5232',0,.58,.74)},
 b=>{for(const x of[-1,1]){for(let i=0;i<4;i++)b.add(box(.46,.05,.95-i*.13,.02),i%2?'#ffffff':M,x*(.24+i*.44),.62+i*.07,-.08-i*.10,{rz:x*.16,ry:x*.22});b.add(cyl(.03,.03,.7,8),S,x*.30,.30,.05,{rz:x*.45})}b.add(cyl(.045,.045,1.2,10),B,0,.60,0,{rx:PI/2});b.add(sph(.09,12),Y,0,.60,.62)},
 b=>{b.add(cyl(.2,.2,1.1,18),'#ffffff',0,.25,0,{rx:PI/2});b.add(cyl(0,.2,.42,18),M,0,.25,.76,{rx:PI/2});b.add(tor(.2,.03,TAU,18),'#2a6fdb',0,.25,.3);for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;b.add(box(.05,.34,.34,.02),M,Math.cos(a)*.26,.25+Math.sin(a)*.26,-.42,{rz:a-PI/2})}b.add(cyl(.13,.17,.12,14),B,0,.25,-.6,{rx:PI/2})},
 b=>{b.add(box(.5,.18,.34,.05),B,0,.09,0);b.add(tor(.46,.09,TAU,30),'#9b5cff',0,.70,0);b.add(cyl(.38,.38,.04,28),'#ff8fd0',0,.70,0,{rx:PI/2,em:1.2});for(const x of[-1,1]){b.add(box(.36,.09,.08,.02),'#ffffff',0,.70+x*.13,.05);b.add(cyl(0,.13,.20,10),'#ffffff',x*.24,.70+x*.13,.05,{rz:-x*PI/2,s:[1,1,.4]})}},
 b=>{b.add(cyl(.72,.72,.10,6),'#2f9bf0',0,.8,0,{rx:PI/2});b.add(cyl(.58,.58,.14,6),'#7fd4ff',0,.8,0,{rx:PI/2,g:1});b.add(tor(.70,.07,TAU,6),'#ffffff',0,.8,0,{rz:PI/6});for(let i=0;i<5;i++){const a=i/5*TAU+PI/2;b.add(cyl(0,.12,.34,4),Y,Math.cos(a)*.17,.8+Math.sin(a)*.17,.10,{rz:a-PI/2,s:[1,1,.5]})}b.add(cyl(.17,.17,.08,5),Y,0,.8,.10,{rx:PI/2})}];
const ND={f:dunia},gc={},buat=(L,i,t)=>gc[t+i]??=denganNada(ND,()=>{const b=new Bd();L[i](b);return b.geo()});
export const geoP=i=>buat(PK,i,'p'),geoS=i=>buat(SK,i,'s');
const baksoG=()=>gc.bk??=(()=>{const b=new Bd();/* kelapa tua */b.add(sph(.42,16),'#7a5232',0,0,0);for(let i=0;i<9;i++){const a=i/9*TAU;b.add(tor(.415,.018,TAU,16),'#5f3d24',0,0,0,{ry:a})}for(const[x,y]of[[-.10,.10],[.10,.10],[0,-.08]])b.add(sph(.06,8),'#2c1a10',x,y,.40);return b.geo()})();
const ringG=new THREE.TorusGeometry(1,.05,8,48).rotateX(PI/2),glow=(r,g,b,o)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}),ringM=glow(.4,2.2,3.2,.8),ringM2=glow(2.0,.8,3.2,.8);
/* tanda bidik Air Strike di jalan */const bidG=new THREE.RingGeometry(.80,1,40).rotateX(-PI/2),bidI=new THREE.CircleGeometry(.80,32).rotateX(-PI/2),bidM=new THREE.MeshBasicMaterial({color:'#ff2a3c',transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),bidN=bidM.clone();bidN.opacity=.45;
const bolaG=()=>gc.bola??=(()=>{const b=new Bd();b.add(sph(1,22),'#4a4f63',0,0,0,{g:1});for(let i=0;i<16;i++){const y=1-2*(i+.5)/16,q=Math.sqrt(1-y*y),a=i*2.4,d=[Math.cos(a)*q,y,Math.sin(a)*q];b.add(cyl(0,.20,.46,8),i%2?Y:M,d[0]*1.1,d[1]*1.1,d[2]*1.1,{rx:Math.atan2(d[2],d[1]),rz:-Math.asin(clamp(d[0],-1,1))})}return b.geo()})();
const taliG=new THREE.CylinderGeometry(.07,.07,1,8).rotateX(PI/2).translate(0,0,.5),taliM=new THREE.MeshBasicMaterial({color:'#d8dde8'});
/* ---- Jet Dash: jet tersimpan di housing kiri kanan; saat dipencet tutup membuka, jet keluar, menyala, lalu gas ---- */
export const JT=.36;/* detik dari pencet sampai menyala */
const jG=(n,f)=>gc[n]??=denganNada(ND,()=>{const b=new Bd();f(b);return b.geo()});
const rumahG=()=>jG('jr',b=>{b.add(box(.15,.30,.74,.05),'#efe6d2',0,0,0,{g:.95});b.add(box(.03,.235,.63,.01),'#1d1a24',.066,0,0);b.add(box(.156,.05,.745,.02),M,0,-.125,0);for(const z of[-.34,.34])b.add(sph(.016,8),S,.075,.10,z)});
const pintuG=()=>jG('jp',b=>{b.add(box(.026,.235,.62,.012),M,.0,-.1175,0,{g:.95});b.add(box(.030,.05,.625,.008),'#efe6d2',0,-.1175,0);b.add(box(.034,.03,.10,.008),B,0,-.205,0)});
const jetG=()=>jG('jj',b=>jetB(b,0,0,0,1,1,.9)),lenganG=()=>jG('jl',b=>{b.add(box(1,.05,.10,.01),B,.5,0,0);b.add(box(1,.02,.12,.006),S,.5,.03,0)});
const NV='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const apiJ=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNt},vertexShader:NV,fragmentShader:'varying vec2 v;uniform float t;uniform sampler2D n;void main(){float k=texture2D(n,vec2(v.x*.5,v.y*.30+t*2.2)).b;float a=smoothstep(0.,.35,1.-v.y-k*.45);vec3 c=mix(vec3(.08,.42,1.),vec3(.85,1.,1.),smoothstep(.35,.95,1.-v.y-k*.3))*2.4;gl_FragColor=vec4(c*a,a);}'}),apiJG=new THREE.ConeGeometry(.092,1.25,14,6,true).rotateX(-PI/2).translate(0,0,-.625);
/* selubung angin: tanda bahwa sedang kebal dan bisa menembus */
const selG=new THREE.SphereGeometry(1,26,18),selM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNt},vertexShader:'varying vec3 N,V,p;void main(){p=position;N=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 N,V,p;uniform float t;uniform sampler2D n;void main(){float f=1.-abs(dot(normalize(N),normalize(V)));float k=texture2D(n,vec2(atan(p.y,p.x)*.5,p.z*.35+t*1.5)).g;float d=smoothstep(-.9,.7,p.z);gl_FragColor=vec4(vec3(.35,.85,1.2)*(pow(f,2.4)*.42+k*k*f*.22)*d,1.);}'});
/* rakit di badan yang ikut miring. Motor punya housing tetap; peniru (Copycat) baru muncul saat dipakai */
export function jetRakit(V,tetap){if(V.jr)return V.jr;const q=V.pu,sk=tetap?1:1.55,L=[],g=new THREE.Group(),X=tetap?.345:q.x/.80-.04,Y0=tetap?.55:clamp(q.y*.80,.6,1.5),Z=tetap?-.36:-.15;
 for(const s of[-1,1]){const a=new THREE.Group(),r=new THREE.Mesh(rumahG(),KP),p=new THREE.Mesh(pintuG(),KP),j=new THREE.Group(),m=new THREE.Mesh(jetG(),KP),l=new THREE.Mesh(lenganG(),KP),f=new THREE.Mesh(apiJG,apiJ);a.position.set(s*X,Y0,Z);a.scale.set(s*sk,sk,sk);p.position.set(.088,.1175,0);f.position.z=-.31;f.visible=j.visible=l.visible=false;f.renderOrder=5;f.userData.samar=1;for(const o of[r,p,m])o.castShadow=true;j.add(m,f);a.add(r,p,l,j);g.add(a);L.push({a,p,j,l,f})}
 const c=new THREE.Mesh(selG,selM);c.position.set(0,.55+q.y*.55,.1);c.visible=false;c.renderOrder=6;c.userData.samar=1;g.add(c);g.visible=tetap;V.inn.add(g);return V.jr={g,L,c,e:0,f:0,tetap,sk,R:[q.x*1.25+.45,q.y*1.15+.45,1.9+q.x*.6]}}
const lb=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},vJ=new THREE.Vector3();
function jetGerak(k,dt){const J=k.V.jr;if(!J)return;const on=k.gh>0;J.e=clamp(J.e+(on?dt/(JT*.88):-dt/.42),0,1);J.f+=((k.jg?1:0)-J.f)*Math.min(1,dt*(k.jg?16:12));const e=J.e,pt=lb(e,0,.34),u=clamp((e-.24)/.76,0,1),/* keluar dengan sedikit lewat lalu balik */x=on?1+2.2*(u-1)**3+1.2*(u-1)**2:lb(u,0,1);J.g.visible=J.tetap||e>.001;const gt=k.jg?Math.sin(R.t*71+k.slot)*.006:0;
 for(const q of J.L){q.a.scale.setScalar(J.sk*(J.tetap?1:lb(e,0,.22)+.001));q.a.scale.x*=Math.sign(q.a.position.x);q.p.rotation.z=pt*2.0;q.j.visible=q.l.visible=e>.12;q.j.position.set(.0+.36*x,gt-.01*x,gt);q.j.scale.setScalar(.80+.50*lb(u,.35,1));q.j.rotation.z=(1-x)*-.5;q.l.scale.x=Math.max(.01,.36*x);q.f.visible=J.f>.03;if(q.f.visible){const w=J.f*(1+.16*Math.sin(R.t*53+q.a.position.x*9));q.f.scale.set(.6+.5*J.f,.6+.5*J.f,w*1.15);if(Math.random()<.75){q.f.getWorldPosition(vJ);const fx=Math.sin(k.ang),fz=Math.cos(k.ang);P.glow(vJ.x-fx*.9,vJ.y,vJ.z-fz*.9,Math.random()<.4?'#ffffff':'#5fd0ff',{vx:fx*k.v*.55+rf(-.6,.6),vy:rf(-.2,.8),vz:fz*k.v*.55+rf(-.6,.6),l:rf(.16,.34),s:rf(.30,.55),gr:.6,hot:1.4})}}}
 J.c.visible=J.f>.03;if(J.c.visible){J.c.scale.set(J.R[0],J.R[1],J.R[2]).multiplyScalar(.75+.25*J.f)}}
export const contoh=()=>[...SJ.flatMap((q,i)=>[new THREE.Mesh(geoS(i),VC),...(q.p?[new THREE.Mesh(geoP(i),VC)]:[])]),new THREE.Mesh(baksoG(),VC),new THREE.Mesh(bolaG(),VC),new THREE.Mesh(ringG,ringM),new THREE.Mesh(taliG,taliM),new THREE.Mesh(bidG,bidM),new THREE.Mesh(bidI,bidN),new THREE.Mesh(apiJG,apiJ),new THREE.Mesh(selG,selM),...[rumahG,pintuG,jetG,lenganG].map(f=>new THREE.Mesh(f(),KP))];
/* pasang senjata di badan kendaraan: letaknya dicari dengan sinar supaya pas di 30 bentuk */
/* jejak ayunan: juring yang memudar ke belakang */const jejakG=(()=>{const n=18,P_=[],C=[],I=[];for(let i=0;i<=n;i++){const u=i/n,a=PI/2-u*1.25;for(const r of[.50,1]){P_.push(Math.cos(a)*r,Math.sin(a)*r,0);const f=(1-u)**1.6*(r===1?1:.15);C.push(1.1*f,.95*f,.62*f)}if(i){const e=i*2;I.push(e-2,e-1,e,e-1,e+1,e)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g})(),jejakM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const pc={},ray=new THREE.Raycaster();
export function pasang(V,i,g,tpl){const s=SJ[i].ps,key=i+'_'+g;if(!pc[key]){tpl.updateMatrixWorld(true);const o=new THREE.Vector3(),d=new THREE.Vector3();s[0]==='atas'?(o.set(s[1],9,s[2]),d.set(0,-1,0)):(o.set(s[1],s[2],s[0]==='depan'?9:-9),d.set(0,0,s[0]==='depan'?-1:1));ray.set(o,d);const h=ray.intersectObject(tpl,true)[0];pc[key]=h?[h.point.x,h.point.y,h.point.z]:s[0]==='atas'?[0,1.5,s[2]]:[0,s[2],s[0]==='depan'?2:-2]}
 const m=new THREE.Mesh(geoS(i),VC),p=pc[key];m.position.set(p[0],p[1]-(s[0]==='atas'?.03:0),p[2]);m.scale.setScalar(s[3]);m.castShadow=true;/* ikut miring bersama badan */V.inn.add(m);V.sj=m;
 /* pentungan mengikuti ukuran kendaraan: sepanjang kira-kira tinggi badannya */const kb=key+'b';if(!pc[kb]){tpl.updateMatrixWorld(true);const q=new THREE.Box3().setFromObject(tpl);pc[kb]=[clamp(q.max.y,1.3,3.6),clamp((q.max.x-q.min.x)/2,.55,1.6)]}const[H,B_]=pc[kb],a=new THREE.Group(),w=new THREE.Mesh(geoP(i),VC);w.castShadow=true;V.pu={sc:clamp(.62+H*.52,1.35,2.35),y:H*.50,x:B_*.80};const j=new THREE.Mesh(jejakG,jejakM);j.renderOrder=3;j.visible=false;V.hull.add(j);V.pj=j;a.add(w);a.visible=false;V.hull.add(a);V.pk=a;if(i===1)jetRakit(V,true)}
// ---- sasaran ----
const L2=()=>R.W.tr.LEN/2,ds=(o,k)=>{const a=R.W.tr.w(o.s-k.s);return a>L2()?a-2*L2():a};
const bisa=o=>!o.fin&&!(o.fall>0)&&!(o.inv>0)&&!(o.gh>0)&&!(o.mega>0);
export function sasaranP(k){if(k.fly>0)return null;let b=null,m=1e9;for(const o of R.K){if(o===k||o.fin||o.fall>0||o.gh>0||Math.abs(o.y-k.y)>2.2)continue;const a=Math.abs(ds(o,k)),d=Math.abs(o.d-k.d);if(a<2.6+(k.V.r+o.V.r)*.6&&d<2.5+k.V.r+o.V.r&&d>.35){const q=a+d+(o.inv>0?6:0);if(q<m){m=q;b=o}}}return b}
/* semua yang masih balapan di depan k, terdekat dulu; jarak menurut posisi balapan */
const depan=k=>R.K.filter(o=>o!==k&&!o.fin&&o.prog>k.prog).sort((a,b)=>a.prog-b.prog),jr=(o,k)=>o.prog-k.prog;
/* skill yang berlaku sekarang: Attack dan Utility menjadi Shield saat memimpin, Copycat meniru yang di depan */
export function skillK(k){if(SJ[k.c].k==='boost')return k.c;const f=depan(k);if(!f.length)return 10;if(k.c!==2)return k.c;const o=f.find(o=>o.c!==2);return o?o.c:0}
const lurus=k=>{const tr=k.B||R.W.tr;for(let j=4;j<46;j+=6)if(Math.abs(tr.q(tr.maju(k.s,j)).ks)>.021)return false;return true};
/* apakah memakainya sekarang ada gunanya: dipakai bot dan nyala tombol */
export function layak(k){const w=skillK(k),f=depan(k),o=f.find(bisa),a=o?jr(o,k):1e9;
 return w===0||w===1?lurus(k):w===7?!k.air:w===3?bisa(f[f.length-1]):w===4?R.K.some(z=>z!==k&&bisa(z)&&ds(z,k)>-5&&ds(z,k)<13):w===5?a>7&&a<52&&lurus(k):w===6?a<60:w===8?a<105:w===9?a>9&&a<60:R.shots.some(t=>t.to===k.slot)||R.K.some(z=>z!==k&&!z.fin&&ds(z,k)<-3&&ds(z,k)>-16)}
// ---- aksi ----
const siap=k=>R.st==='race'&&!k.fin&&!(k.fall>0)&&!(k.spin>.35);
const kirim=e=>{kejadian(e);NET.send('ev',e)};
export function pukul(k){if(!siap(k)||k.cp>0||k.fly>0)return false;const o=sasaranP(k),e={k:'pukul',f:k.slot,to:o?o.slot:-1,sd:o?Math.sign(o.d-k.d)||1:(k.slot%2?1:-1)};k.cp=k.cq=o?CDP:CDM;kirim(e);return true}
const foto=k=>[k.x,k.y,k.z,k.ang,k.vh,k.v,k.s,k.d,k.lap,k.B?1:0].map(v=>Math.round(v*1000)/1000);
/* jangkauan pemain sendiri sedikit lebih jauh dari batas bot. Lawan yang sedang kebal tetap bisa ditukar atau dikait (kaitnya hanya menarik kita maju) */const JK={5:72,8:135,9:80};
/* ada yang bisa dituju sekarang? Kalau tidak, tombolnya redup */export function adaS(k){const w=skillK(k),f=depan(k);if(JK[w]){const l=f.filter(bisa);return!!(l[0]&&jr(l[0],k)<JK[w]||w!==8&&f.some(o=>cadang(o)&&jr(o,k)<JK[w]))}return w===6?f.some(o=>bisa(o)&&jr(o,k)<80):true}
const cadang=o=>!o.fin&&!(o.fall>0)&&!(o.gh>0)&&!(o.mega>0);
export function tembak(k,diam){const me=k===R.me;if(!siap(k)||k.cw>0||k.air&&skillK(k)===7&&!k.bp)return false;const w=skillK(k),f=depan(k),g=f.filter(bisa),e={k:'sj',w,f:k.slot,id:k.slot+'-'+(R.nid++),s:k.s,d:k.d,v:k.v,to:-1};
 const dekat=m=>g[0]&&jr(g[0],k)<m?g[0]:null;let gagal=false;
 if(w===3){const o=f[f.length-1];/* seperlima jatuh meleset ke samping, supaya peluang kena 60 sampai 80% */if(o){e.to=o.slot;e.ms=Math.random()<.2?(o.d>0?-1:1):0}else gagal=true}
 else if(w===5||w===8||w===9){const o=dekat(k.bot?(w===5?60:w===8?135:62):JK[w])||(!k.bot&&w!==8?f.find(o=>cadang(o)&&jr(o,k)<JK[w]):null);if(o){e.to=o.slot;if(w===9){e.A=foto(k);e.B=foto(o)}}else gagal=true}
 else if(w===6){e.ts=g.filter(o=>jr(o,k)<80).slice(0,3).map(o=>o.slot);gagal=!e.ts.length}
 if(gagal){if(me&&!diam){R.ui.feed('No rival in range');sfx.kosong()}return false}
 k.cw=k.cm=w===10?SJ[10].cd:SJ[k.c].cd;kirim(e);if(me)buzz(25);return true}
const kart=i=>R.K[i],suara=(k,f)=>{const m=R.me;if(m&&(k===m||Math.abs(ds(k,m))<45))f()};
/* lama kait melayang */const KT=.9,KC=16;/* jarak roket dan bakso berhenti membelok, meter */const SR=1.3;/* laju tanda Air Strike ke samping, m per detik */
const peluru=o=>{o.m.castShadow=true;scene.add(o.m);R.shots.push(o)};
const taruh=(k,a)=>{const M=R.W.tr,tr=a[9]&&M.B?M.B:M;k.B=tr===M?null:tr;Object.assign(k,{x:a[0],y:a[1],z:a[2],ang:a[3],vh:a[4],v:a[5],s:a[6],d:a[7],lap:a[8],i:tr.ix(Math.round(k.B?tr.f(a[6]):a[6]/tr.DS)),air:a[1]>tr.y(a[6])+.6,vy:0,pv:0,psh:0,fall:0,net:null});k.prog=k.lap*tr.LEN+k.s};
/* satu pintu untuk semua kejadian, dijalankan sama di tiap perangkat */
export function kejadian(e){const k=kart(e.f),me=R.me;
 if(e.k==='gone'){const i=R.shots.findIndex(t=>t.id===e.id);if(i>=0){const q=R.shots[i].m.position;R.shots[i].w===6?P.puffs(q.x,q.y,q.z,'#d8b48c',9,1):(P.burst(q.x,q.y+.5,q.z,['#ff7a1c','#ffd23f','#ffffff'],30,1.3),P.puffs(q.x,q.y,q.z,'#ffb27a',12,1.8));scene.remove(R.shots[i].m);R.shots.splice(i,1)}return}
 if(e.k==='kena'){const v=kart(e.to);if(!v||!k)return;/* serangan yang kena memberi dorongan ke depan */if(BL.h[e.w]&&mine(k)&&!k.fin)boost(k,Math.min(2.4,Math.max(0,k.bo)+BL.h[e.w]),1);const nm=e.w<0?SJ[k.c].p:SJ[e.w].n;if(k===me){me.kena=(me.kena||0)+1;R.ui.feed(`${nm} hit ${R.ui.nama(v)}!`,1);sfx.kena()}else if(v===me)R.ui.feed(`${nm} by ${R.ui.nama(k)}`,-1);return}
 if(!k)return;
 if(e.k==='pukul'){k.pn=PD;k.ps=e.sd;suara(k,()=>sfx.ayun());/* pukulan mengagetkan rombongan hewan di depan */if(!k.B){const h=R.W.ob.kaget(k.s,22);if(h&&k===me)setTimeout(()=>sfx.bunyi(h.J.bn,.7),120)}const o=kart(e.to);if(o)k.po=o;return}
 if(e.k!=='sj')return;const tr=R.W.tr,w=e.w,o=kart(e.to);k.sb=.4;if(k===me&&k.c===2&&w!==10)R.ui.feed(`Copied ${SJ[w].n}!`,1);
 if(w===0){k.wa={w,t:BL.nitro,m:BL.nitro,id:e.id};if(mine(k))boost(k,BL.nitro,1);suara(k,()=>sfx.api())}
 else if(w===1){k.gh=BL.ghost+JT;jetRakit(k.V,false);cincin(k,ringM,JT);suara(k,()=>sfx.jet())}
 else if(w===3){const m=new THREE.Group(),q=new THREE.Mesh(geoS(3),VC),a=new THREE.Mesh(bidG,bidM),b=new THREE.Mesh(bidI,bidN);q.scale.setScalar(2.6);q.castShadow=true;q.visible=false;m.add(q,a,b);R.shots.push({w,id:e.id,f:e.f,to:e.to,m,q,a,b,t:0,ms:(e.ms||0)*6.2,s:o.s+o.v*.5,d:o.d});scene.add(m);suara(k,()=>sfx.lempar());if(o===me){R.ui.warn('INCOMING!');sfx.awas()}}
 else if(w===4){k.mega=BL.mega;k.mb=0;k.inv=Math.max(k.inv,.01);suara(k,()=>sfx.seruduk())}
 else if(w===5){if(o){/* kait melayang 0,9 detik ke jalur sasaran saat ini; pindah jalur berarti luput */k.wa={w,t:1.8,m:1.8,id:e.id,to:e.to,d0:o.d};if(o===me&&!o.fin){R.ui.warn('HOOK! DODGE!');sfx.awas()}}suara(k,()=>sfx.kait())}
 else if(w===6){(e.ts||[]).slice(0,3).forEach((t,i)=>{const g=kart(t);if(g)peluru({w,id:e.id+i,f:e.f,m:new THREE.Mesh(baksoG(),VC),s:e.s+2.6,d:e.d,to:t,dl:i*.14,k,sp:62,h:5,l:2.6})});suara(k,()=>sfx.meriam())}
 else if(w===7){k.fly=BL.glide;k.air=false;k.vy=0;k.V.sayap(geoS(7));suara(k,()=>sfx.terbang())}
 else if(w===8){peluru({w,id:e.id,f:e.f,m:new THREE.Mesh(geoS(8),VC),s:e.s+3,d:e.d,to:e.to,dl:0,k,sp:66,h:4,l:5});suara(k,()=>sfx.fire());if(o===me){R.ui.warn();sfx.awas()}}
 else if(w===9){if(!o||!e.A||!e.B)return;for(const z of[k,o]){P.burst(z.x,z.y+1,z.z,['#c79bff','#ff8fd0','#ffffff'],24,1.2);cincin(z,ringM2)}taruh(k,e.B);taruh(o,e.A);o.inv=Math.max(o.inv,1.5);for(const z of[k,o])P.puffs(z.x,z.y+.5,z.z,'#d9b8ff',12,1.6);suara(k,()=>sfx.tukar());if(k===me||o===me){R.ui.lompat();R.ui.msg('SWAPPED!',1.2,'#d9b8ff');FX.flash=Math.max(FX.flash,.25);if(o===me)R.ui.feed(`Swap by ${R.ui.nama(k)}`,-1)}}
 else if(w===10){k.inv=Math.max(k.inv,BL.shield);k.shd=BL.shield;cincin(k,ringM);suara(k,()=>sfx.perisai())}}
/* lama skill (detik) dan kekuatannya: hasil penyetelan lewat simulasi */
export const BL={nitro:1.45,ghost:2.1,glide:2.12,mega:3.4,shield:2.6,grap:2.15,h:{3:2.3,4:.6,6:.75,8:1.25}};
const cinc=[];function cincin(k,mt,dl=0){const m=new THREE.Mesh(ringG,mt.clone());m.visible=false;m.renderOrder=6;scene.add(m);cinc.push({m,k,t:-dl})}
export function bersihS(){for(const c of cinc)scene.remove(c.m);cinc.length=0;for(const k of R.K)for(const n of['tl','bl'])if(k[n]){scene.remove(k[n]);k[n]=null}}
const hilang=id=>kirim({k:'gone',id});
/* kena(): dipanggil di perangkat pemilik korban saja */
const kena=(v,k,w,o)=>{if(v.gh>0||v.fly>0&&w!==8||!hit(v,o))return false;kirim({k:'kena',f:k.slot,to:v.slot,w});return true};
const V3=new THREE.Vector3();
export function tickS(dt){const tr=R.W.tr;
 for(const k of R.K){if(k.cp>0)k.cp-=dt;if(k.shd>0)k.shd-=dt;if(k.cw>0&&R.st==='race'){k.cw-=dt;if(k.cw<=0&&k===R.me&&!k.fin)sfx.siap()}
  if(k.gh>0)k.gh-=dt;/* gas baru masuk sesudah jet keluar */k.jg=k.gh>0&&k.gh<=BL.ghost;
  if(k.fly>0){k.fly-=dt;if(k.fly<=0){k.V.sayap(null);if(mine(k)){k.air=true;k.vy=0}}}
  /* pukulan mengenai lawan di tengah ayunan */
  if(k.pn>0){const a=k.pn;k.pn-=dt;const tk=PD*(1-PI_K);if(a>tk&&k.pn<=tk&&k.po){const o=k.po;k.po=null;P.burst((k.x+o.x)/2,k.y+1.1,(k.z+o.z)/2,['#fff2b0','#ffffff','#ffc42e'],12,.7);suara(k,()=>sfx.pukul());if(mine(o))kena(o,k,-1,{dur:.8,slow:.64,push:k.ps*9.5})}}
  /* Mega Wrecker: badan besar membuat gepeng, bola berputar mementalkan */
  if(k.mega>0){k.mega-=dt;k.mb+=dt*7.5;const b=k.bl??=(()=>{const g=new THREE.Group(),m=new THREE.Mesh(bolaG(),VC),t=new THREE.Mesh(taliG,taliM);m.castShadow=true;g.add(m,t);scene.add(g);g.bola=m;g.tali=t;return g})(),q=Math.min(1,k.mega*4,(BL.mega-k.mega)*3),rd=6.2*q,/* sisi belakang dipendekkan supaya bola tidak menabrak kamera */fw=Math.cos(k.mb)*rd*(Math.cos(k.mb)<0?.42:1.1),sm=Math.sin(k.mb)*rd,bx=k.x+Math.sin(k.ang)*fw+Math.cos(k.ang)*sm,bz=k.z+Math.cos(k.ang)*fw-Math.sin(k.ang)*sm,by=k.y+1.1;b.visible=q>.05;b.bola.position.set(bx,by,bz);b.bola.scale.setScalar(1.15*q+.01);b.bola.rotation.y=k.mb;b.tali.position.set(k.x,k.y+3.2*q,k.z);b.tali.lookAt(bx,by,bz);b.tali.scale.set(1.6,1.6,Math.hypot(bx-k.x,bz-k.z,3.2*q-1.1));
   for(const v of R.K){if(v===k||!mine(v)||!bisa(v)||Math.abs(v.y-k.y)>4)continue;const dx=v.x-k.x,dz=v.z-k.z,h=Math.hypot(dx,dz),sd=Math.sign(v.d-k.d)||1;if(h<k.V.r*1.75+v.V.r*.8){if(kena(v,k,4,{dur:1.0,slow:.55,push:sd*6}))v.gep=1.7}else if((v.x-bx)**2+(v.z-bz)**2<(1.3+v.V.r)**2)kena(v,k,4,{dur:1.0,slow:.62,push:sd*13,up:4})}
   if(k.mega<=0){scene.remove(b);k.bl=null}}
  if(k.gep>0)k.gep-=dt;
  const w=k.wa;if(w){w.t-=dt;const el=w.m-w.t,fx=Math.sin(k.ang),fz=Math.cos(k.ang);
   if(w.w===0){for(let i=0;i<3;i++){const u=Math.random();P.glow(k.x-fx*(2+u*1.5),k.y+.7,k.z-fz*(2+u*1.5),['#ffd23f','#ff7a1c','#ff3c1c'][i],{vx:-fx*rf(4,12)+fx*k.v*.8+rf(-2,2),vy:rf(.2,2.2),vz:-fz*rf(4,12)+fz*k.v*.8+rf(-2,2),l:rf(.25,.5),s:rf(.7,1.3),gr:1.2,hot:1.5})}
    for(const v of R.K){if(v===k||!mine(v)||!bisa(v)||Math.abs(v.y-k.y)>3)continue;const a=ds(v,k);if(a<-1.5&&a>-8&&Math.abs(v.d-k.d)<1.8+v.V.r*.5)kena(v,k,0,{dur:.8,slow:.68})}}
   if(w.w===5){const o=kart(w.to);if(!w.ok&&el>KT){w.ok=1;w.lp=Math.abs(o.d-w.d0)>2.3&&!!o.B===!!k.B;if(!w.lp&&mine(o)&&bisa(o))kena(o,k,5,{dur:.7,slow:.66});if(mine(k))boost(k,BL.grap*(w.lp?.6:1),1);if(w.lp&&o===R.me){R.ui.feed('Dodged the hook!',1)}}
    k.tl??=(()=>{const m=new THREE.Mesh(taliG,taliM);scene.add(m);return m})();const h=k.y+1.6;V3.set(o.x-k.x,o.y+.9-h,o.z-k.z);const L=V3.length()*Math.min(1,el/KT);if(w.lp){w.t=Math.min(w.t,.12)}k.tl.position.set(k.x,h,k.z);k.tl.lookAt(o.x,o.y+.9,o.z);k.tl.scale.set(1,1,Math.max(.01,L));if(ds(o,k)<1)w.t=0}
   if(w.t<=0){k.wa=null;if(k.tl){scene.remove(k.tl);k.tl=null}}}}
 for(let i=cinc.length-1;i>=0;i--){const c=cinc[i];c.t+=dt;if(c.t<0)continue;const u=c.t/.6;c.m.visible=u<1;c.m.position.set(c.k.x,c.k.y+.7,c.k.z);c.m.scale.set(1+u*7,1,1+u*7);c.m.material.opacity=.9*(1-u);if(u>=1){scene.remove(c.m);c.m.material.dispose();cinc.splice(i,1)}}
 for(const t of R.shots.slice()){const buang=()=>{scene.remove(t.m);R.shots.splice(R.shots.indexOf(t),1)},k=kart(t.f),g=kart(t.to);
  /* Air Strike: tanda mengikuti sasaran 1,3 detik, lalu mengikuti lajunya sampai hampir mendarat */
  if(t.w===3){t.t+=dt;const LK=1.3,JT=2.6,jt=g.B||R.W.tr;if(t.t<LK){t.s=jt.maju(g.s,g.v*.95);t.B=g.B;t.d+=(clamp(g.d,-5.5,5.5)-t.d)*Math.min(1,dt*5)}else if(!t.kn){t.kn=1;t.s=jt.maju(g.s,g.v*(JT-t.t));t.B=g.B;if(g===R.me){R.ui.warn('MOVE!');sfx.awas()}}
   /* sesudah terkunci tetap mengikuti laju sasaran; ke samping hanya merayap, jadi banting setir di saat akhir masih bisa lolos */else if(t.t<JT-.22&&g){const q=jt.maju(g.s,g.v*(JT-t.t)),L=tr.LEN,a=((q-t.s)%L+L*1.5)%L-L/2;t.s=jt.maju(t.s,clamp(a,-60*dt,60*dt));t.B=g.B;t.d+=clamp(g.d+t.ms-t.d,-(t.ms?9:SR)*dt,(t.ms?9:SR)*dt)}
   const p=(t.B||tr).at(t.s,t.d),u=clamp((t.t-LK)/(JT-LK),0,1),z=3.9*(t.kn?1:1.25+.15*Math.sin(t.t*18));t.m.position.set(p.x,p.y+.12,p.z);t.m.rotation.set(-Math.atan(tr.sl(t.s)),p.h,0,'YXZ');t.a.scale.setScalar(z);t.b.scale.setScalar(z*(t.kn?u:1));t.q.visible=!!t.kn;t.q.position.y=34*(1-u*u)+.2;t.q.rotation.set(t.t*3,t.t*2,0);
   if(t.t>=JT){P.burst(p.x,p.y+.8,p.z,['#c98f52','#e8c290','#ff7a1c','#ffffff'],44,1.7);P.puffs(p.x,p.y,p.z,'#e2c7a2',18,2.6);suara(g,()=>sfx.ledak());for(const v of R.K)if(v!==k&&mine(v)&&bisa(v)&&Math.abs(v.y-p.y)<8&&(v.x-p.x)**2+(v.z-p.z)**2<(3.4+v.V.r*.6)**2)kena(v,k,3,{dur:1.2,slow:.42,up:4});buang()}continue}
  if(t.dl>0){t.dl-=dt;t.s=k.s+2.6;t.d=k.d;t.m.visible=t.dl<=0;continue}
  t.l-=dt;t.s=t.B?t.B.maju(t.s,t.sp*dt):t.s+t.sp*dt;if(g){const a=ds(g,{s:t.s});/* sedetik sebelum kena ada aba-aba; di jarak dekat arahnya terkunci, jadi banting setir saat itu lolos */if(g===R.me&&a>0&&a<34&&!t.aw&&!g.fin){t.aw=1;R.ui.warn('DODGE!');sfx.awas()}if(a>0&&a<KC&&Math.abs(g.d-t.d)<1.1)t.kc=1;const lj=t.kc?.8:t.h*1.6;if(Math.abs(a)<30)t.d+=clamp(g.d-t.d,-lj*dt,lj*dt);t.B=g.B&&t.s>g.B.s0?g.B:null}const p=(t.B||tr).at(t.s,t.d),up=g&&g.fly>0?2.6:0;t.m.position.set(p.x,p.y+(t.w===8?.75:1)+up,p.z);
  if(t.w===8){t.m.rotation.set(0,p.h,0);for(let i=0;i<2;i++)P.glow(p.x-Math.sin(p.h)*.9+rf(-.2,.2),p.y+1+up,p.z-Math.cos(p.h)*.9+rf(-.2,.2),i?'#ffd23f':'#ff6a1c',{l:rf(.25,.45),s:rf(.6,1),gr:-1,hot:1.4})}else t.m.rotation.x+=dt*8;
  let h=false;for(const v of R.K)if(v!==k&&(t.w===8||v===g)&&mine(v)&&!(v.fall>0)&&!(v.gh>0)&&!v.fin&&(v.x-p.x)**2+(v.z-p.z)**2<((t.w===8?1.75:1.15)+v.V.r)**2&&Math.abs(v.y-p.y-up)<2.8){kena(v,k,t.w,t.w===8?{dur:1.2,slow:.42,up:3}:{dur:.6,slow:.76});h=true;break}
  if(h)hilang(t.id);else if(t.l<=0){P.puffs(p.x,p.y+.5,p.z,'#e8d8c8',5);buang()}}}
/* ayunan senjata pukul dan hentakan alat skill */
export function tampilS(k,dt){jetGerak(k,dt);const a=k.V.pk;if(!a)return;const j=k.V.pj,q=k.V.pu;a.visible=k.pn>0;j.visible=false;if(a.visible){/* ancang-ancang ke atas kepala, sabetan cepat ke samping, ikut terbawa, lalu ditarik kembali */const u=1-k.pn/PD,s=-k.ps,h=(x,a_,b_)=>{x=clamp((x-a_)/(b_-a_),0,1);return x*x*(3-2*x)};let r=-.15-.75*h(u,0,.30)+2.75*h(u,.27,.50)+.22*h(u,.50,.64)-1.75*h(u,.66,1);const z=h(u,0,.14)*(1+.10*Math.sin(clamp(u/.3,0,1)*PI))*(1-h(u,.84,1));a.position.set(s*q.x,q.y+.18*h(u,0,.3)-.18*h(u,.3,.5),.15);a.rotation.set(.10-.38*h(u,.05,.30)+.62*h(u,.28,.50)-.3*h(u,.7,1),0,-s*r);a.scale.setScalar(Math.max(.001,q.sc*z));if(u>.33&&u<.62){j.visible=true;const e=h(u,.33,.44)*(1-h(u,.50,.62));j.position.copy(a.position);j.rotation.set(a.rotation.x,0,-s*r);const l=q.sc*1.52;j.scale.set(-s*l*(.35+.65*e),l*(.55+.45*e),1)}/* badan ikut terdorong ayunan */k.rollA+=s*(u<.3?-.9:u<.55?1.6:0)*dt}
 if(k.sb>0)k.sb-=dt;const m=k.V.sj;if(m)m.scale.setScalar(SJ[k.c].ps[3]*(1+(k.sb>0?Math.sin(k.sb*8)*.5:0)))}
