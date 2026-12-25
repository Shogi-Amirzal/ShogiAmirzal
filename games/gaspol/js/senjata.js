// Tempur: pukulan jarak dekat untuk semua, dan satu senjata bawaan per kendaraan (cooldown murni)
import {THREE,TAU,clamp,Bd,box,sph,cyl,tor,tube,VC} from './engine.js';
import {scene,FX} from './gfx.js';
import * as P from './fx.js';import {sfx} from './audio.js';import {NET} from './net.js';
import {R,mine,hit,boost,buzz} from './race.js';
const PI=Math.PI,rf=(a,b)=>a+(b-a)*Math.random();
/* urutan sama dengan CH di kart.js. p: pukulan, n: senjata, d: keterangan, cd: cooldown (detik), ps: pemasangan di kendaraan [dari, x, z atau y, skala] */
export const SJ=[
 {p:'Pentungan',n:'Knalpot Api',d:'Semburan api ke belakang',cd:10,ps:['belakang',0,.95,.9]},
 {p:'Rantai',n:'Bom Melon',d:'Lempar tabung yang meledak',cd:11,ps:['atas',0,-1.0,.62]},
 {p:'Papan Trayek',n:'Gelombang Bass',d:'Dorong semua di sekitarmu',cd:12,ps:['atas',0,.1,1]},
 {p:'Balok Kayu',n:'Muatan Tumpah',d:'Jatuhkan 3 peti di belakang',cd:11,ps:['atas',0,-1.5,.8]},
 {p:'Kunci Roda',n:'Seruduk',d:'Tubruk lawan di depan sampai terpental',cd:12,ps:['depan',0,.75,1.15]},
 {p:'Stik Golf',n:'Kait Derek',d:'Tarik lawan supaya melambat',cd:12,ps:['atas',0,.2,.85]},
 {p:'Centong',n:'Meriam Bakso',d:'Tembak 3 bakso ke lawan',cd:10,ps:['atas',0,.7,.85]},
 {p:'Raket',n:'Ranjau',d:'Simpan sampai 3, jatuhkan ke belakang',cd:6,st:3,ps:['belakang',0,.62,.7]},
 {p:'Payung',n:'Roket Kejar',d:'Mengejar satu lawan',cd:13,ps:['atas',0,.55,.75]},
 {p:'Palu Balon',n:'Musik Hipnotis',d:'Setir lawan di sekitar jadi terbalik',cd:13,ps:['atas',0,-.1,.9]}];
export const CDP=1.5;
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
 b=>{b.add(cyl(.045,.05,1.1,10),S,0,.55,0);b.add(sph(.26,16),'#dfe5ee',0,1.25,0,{s:[1,1,.55]});b.add(sph(.20,14),'#8d97ab',0,1.25,.07,{s:[1,1,.5]});b.add(cyl(.06,.06,.3,10),M,0,.15,0)},
 b=>{b.add(cyl(.05,.05,.6,10),B,0,.3,0);b.add(tor(.34,.045,TAU,22),M,0,1.0,0);for(let i=-2;i<=2;i++){const h=Math.sqrt(.1156-(i*.11)**2)*2;b.add(cyl(.012,.012,h,5),'#ffffff',i*.11,1,0);b.add(cyl(.012,.012,h,5),'#ffffff',0,1+i*.11,0,{rz:PI/2})}},
 b=>{b.add(cyl(.03,.03,.5,8),W,0,.25,0);b.add(tor(.09,.03,PI,10),W,.09,0,0,{rx:PI});b.add(cyl(.02,.17,1.1,8),'#2a6fdb',0,.95,0);b.add(cyl(.10,.175,.16,8),Y,0,.55,0);b.add(cyl(.015,.02,.2,6),S,0,1.55,0)},
 b=>{gagang(b,.95,Y);b.add(cyl(.32,.32,.8,20),'#ff5fa2',0,1.15,0,{rz:PI/2});for(const s of[-1,1])b.add(sph(.32,16),'#ffd0e4',s*.4,1.15,0,{s:[.3,1,1]});b.add(tor(.325,.03,TAU,20),'#ffffff',0,1.15,0,{ry:PI/2})}];
const SK=[
 b=>{for(const s of[-1,1]){b.add(cyl(.22,.15,.75,18),S,s*.3,0,0,{rx:-PI/2});b.add(cyl(.17,.12,.1,18),'#ff7a1c',s*.3,0,-.36,{rx:-PI/2,em:1.6});b.add(tor(.22,.035,TAU,18),B,s*.3,0,-.36)}b.add(box(.75,.12,.25,.04),B,0,0,.2)},
 b=>{b.add(sph(.45,20),'#5fd06a',0,.45,0,{s:[1,.92,1]});b.add(cyl(.45,.45,.18,20),'#4cb857',0,.45,0);b.add(tor(.3,.05,TAU,18),'#3c9a48',0,.03,0,{rx:PI/2});b.add(tor(.22,.045,TAU,16),'#3c9a48',0,.92,0,{rx:PI/2});b.add(cyl(.08,.1,.14,12),Y,0,.92,0)},
 b=>{b.add(box(1.5,.7,.6,.08),B,0,.35,0);for(const s of[-1,1]){b.add(cyl(.27,.27,.06,22),'#13a7d8',s*.38,.35,.31,{rx:PI/2});b.add(cyl(.19,.12,.08,20),'#11101a',s*.38,.35,.34,{rx:PI/2});b.add(sph(.09,12),Y,s*.38,.35,.36)}},
 b=>{b.add(box(.95,.8,.95,.03),'#c98f52',0,.4,0);for(const y of[.06,.74])for(const z of[-1,1]){b.add(box(1.0,.12,.05,.01),'#8a5a34',0,y,z*.48);b.add(box(.05,.12,1.0,.01),'#8a5a34',z*.48,y,0)}for(const z of[-1,1])b.add(box(1.1,.1,.05,.01),'#8a5a34',0,.4,z*.485,{rz:.68})},
 b=>{b.add(cyl(.10,.10,1.9,14),S,0,.18,.18,{rz:PI/2});b.add(cyl(.10,.10,1.9,14),S,0,-.18,.18,{rz:PI/2});for(const s of[-1,1])b.add(cyl(.07,.07,.4,10),B,s*.6,0,0,{rx:PI/2});for(let i=-2;i<=2;i++)b.add(cyl(0,.13,.42,12),i%2?Y:M,i*.4,0,.42,{rx:PI/2})},
 b=>{b.add(box(.7,.18,.6,.04),B,0,.09,0);b.add(cyl(.22,.22,.55,18),Y,0,.35,-.1,{rz:PI/2});b.add(tube([[0,.4,0],[0,.62,.3],[0,.62,.7]],.06,8,10),S);b.add(tor(.2,.055,PI*1.35,16),S,0,.44,.72,{ry:PI/2,rx:-.4})},
 b=>{b.add(cyl(.34,.42,.3,18),'#1fa36b',0,.15,0);b.add(cyl(.24,.30,1.05,20),'#8d97ab',0,.52,.25,{rx:PI/2-.12});b.add(tor(.26,.06,TAU,20),Y,0,.58,.77,{rx:-.12});b.add(sph(.2,14),'#b98a62',0,.58,.74)},
 b=>{b.add(sph(.42,20),B,0,.2,0,{s:[1,.55,1]});b.add(tor(.42,.06,TAU,22),Y,0,.18,0,{rx:PI/2});b.add(sph(.13,14),M,0,.42,0,{em:2});for(let i=0;i<6;i++){const a=i/6*TAU;b.add(cyl(0,.07,.18,8),S,Math.cos(a)*.44,.22,Math.sin(a)*.44,{rz:-Math.cos(a)*1.3,rx:Math.sin(a)*1.3})}},
 b=>{b.add(cyl(.2,.2,1.1,18),'#ffffff',0,.25,0,{rx:PI/2});b.add(cyl(0,.2,.42,18),M,0,.25,.76,{rx:PI/2});b.add(tor(.2,.03,TAU,18),'#2a6fdb',0,.25,.3);for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;b.add(box(.05,.34,.34,.02),M,Math.cos(a)*.26,.25+Math.sin(a)*.26,-.42,{rz:a-PI/2})}b.add(cyl(.13,.17,.12,14),B,0,.25,-.6,{rx:PI/2})},
 b=>{b.add(box(.3,.2,.3,.04),B,0,.1,0);b.add(cyl(.45,.10,.6,24),'#ff5fa2',0,.36,.17,{rx:PI/2});b.add(cyl(.40,.40,.03,24),'#a32a63',0,.36,.47,{rx:PI/2});b.add(cyl(.14,.14,.25,16),'#a32a63',0,.36,-.2,{rx:PI/2});b.add(tor(.45,.05,TAU,22),Y,0,.36,.47);b.add(sph(.14,12),Y,0,.36,.50)}];
const gc={},buat=(L,i,t)=>gc[t+i]??=(()=>{const b=new Bd();L[i](b);return b.geo()})();
export const geoP=i=>buat(PK,i,'p'),geoS=i=>buat(SK,i,'s');
const baksoG=()=>gc.bk??=(()=>{const b=new Bd();b.add(sph(.42,16),'#b98a62',0,0,0);for(let i=0;i<7;i++){const y=1-2*(i+.5)/7,r=Math.sqrt(1-y*y),a=i*2.4;b.add(sph(.08,6),'#a37550',Math.cos(a)*r*.37,y*.37,Math.sin(a)*r*.37)}return b.geo()})();
const ringG=new THREE.TorusGeometry(1,.05,8,48).rotateX(PI/2),ringM=new THREE.MeshBasicMaterial({color:new THREE.Color(.4,2.2,3.2),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}),ringM2=ringM.clone();ringM2.color.set(3,.8,2.2);
const taliG=new THREE.CylinderGeometry(.07,.07,1,8).rotateX(PI/2).translate(0,0,.5),taliM=new THREE.MeshBasicMaterial({color:'#d8dde8'});
export const contoh=()=>{const L=SJ.flatMap((_,i)=>[new THREE.Mesh(geoP(i),VC),new THREE.Mesh(geoS(i),VC)]);return[...L,new THREE.Mesh(baksoG(),VC),new THREE.Mesh(ringG,ringM),new THREE.Mesh(taliG,taliM)]};
/* pasang senjata di badan kendaraan: letaknya dicari dengan sinar supaya pas di 30 bentuk */
const pc={},ray=new THREE.Raycaster();
export function pasang(V,i,g,tpl){const s=SJ[i].ps,key=i+'_'+g;if(!pc[key]){tpl.updateMatrixWorld(true);const o=new THREE.Vector3(),d=new THREE.Vector3();s[0]==='atas'?(o.set(s[1],9,s[2]),d.set(0,-1,0)):(o.set(s[1],s[2],s[0]==='depan'?9:-9),d.set(0,0,s[0]==='depan'?-1:1));ray.set(o,d);const h=ray.intersectObject(tpl,true)[0];pc[key]=h?[h.point.x,h.point.y,h.point.z]:s[0]==='atas'?[0,1.5,s[2]]:[0,s[2],s[0]==='depan'?2:-2]}
 const m=new THREE.Mesh(geoS(i),VC),p=pc[key];m.position.set(p[0],p[1]-(s[0]==='atas'?.03:0),p[2]);m.scale.setScalar(s[3]);m.castShadow=true;V.hull.add(m);V.sj=m;
 const a=new THREE.Group(),w=new THREE.Mesh(geoP(i),VC);w.scale.setScalar(1.25);w.castShadow=true;a.add(w);a.visible=false;V.hull.add(a);V.pk=a}
// ---- sasaran ----
const beda=(o,k)=>R.W.tr.w(o.s-k.s),L2=()=>R.W.tr.LEN/2,ds=(o,k)=>{const a=beda(o,k);return a>L2()?a-2*L2():a};
const bisa=o=>!o.fin&&!(o.fall>0)&&!(o.inv>0);
export function sasaranP(k){let b=null,m=1e9;for(const o of R.K){if(o===k||o.fin||o.fall>0||Math.abs(o.y-k.y)>2.2)continue;const a=Math.abs(ds(o,k)),d=Math.abs(o.d-k.d);if(a<2.6+(k.V.r+o.V.r)*.6&&d<2.5+k.V.r+o.V.r&&d>.35){const q=a+d+(o.inv>0?6:0);if(q<m){m=q;b=o}}}return b}
/* lawan terdekat: depan dulu, lalu belakang */
export function bidik(k,dp,bl){let f=null,fm=dp,b=null,bm=bl;for(const o of R.K){if(o===k||!bisa(o))continue;const a=ds(o,k);if(a>1.5&&a<fm){fm=a;f=o}else if(a<-1.5&&-a<bm){bm=-a;b=o}}return f?{o:f,dir:1,a:fm}:b?{o:b,dir:-1,a:bm}:null}
const JK=[[70,45],[],[],[],[],[38,30],[62,42],[],[130,60],[]];
/* apakah menembak sekarang ada gunanya: dipakai bot dan nyala tombol */
export function layak(k){const c=k.c,ada=f=>R.K.some(o=>o!==k&&bisa(o)&&f(ds(o,k),Math.abs(o.d-k.d)));
 return c===0?ada((a,d)=>a<-2&&a>-10&&d<2.6):c===1?!!bidik(k,58,30):c===2?ada((a,d)=>Math.abs(a)<8.5):c===3?ada((a)=>a<-5&&a>-32):c===4?ada((a,d)=>a>2&&a<15&&d<2.4):c===5?!!bidik(k,38,30):c===6?(b=>b&&Math.abs(b.o.d-k.d)<3.6)(bidik(k,48,30)):c===7?ada((a,d)=>a<-4&&a>-26&&d<3):c===8?!!bidik(k,130,60):ada(a=>Math.abs(a)<14)}
// ---- aksi ----
const siap=k=>R.st==='race'&&!k.fin&&!(k.fall>0)&&!(k.spin>.35);
const kirim=e=>{kejadian(e);NET.send('ev',e)};
export function pukul(k){if(!siap(k)||k.cp>0)return false;const o=sasaranP(k),e={k:'pukul',f:k.slot,to:o?o.slot:-1,sd:o?Math.sign(o.d-k.d)||1:(k.slot%2?1:-1)};k.cp=o?CDP:.55;kirim(e);return true}
export function tembak(k){const me=k===R.me,q=SJ[k.c];if(!siap(k)||(q.st?k.am<=0||k.cw2>0:k.cw>0))return false;const e={k:'sj',w:k.c,f:k.slot,id:k.slot+'-'+(R.nid++),s:k.s,d:k.d,v:k.v,to:-1,dir:1};
 if([1,5,6,8].includes(k.c)){const b=bidik(k,...(k.c===1?[70,40]:JK[k.c]));if(b){e.to=b.o.slot;e.dir=b.dir;e.a=b.a}else if(k.c===5||k.c===8){if(me){R.ui.feed('Belum ada lawan dalam jangkauan');sfx.kosong()}return false}}
 if(q.st){k.am--;k.cw2=.35;if(k.cw<=0)k.cw=q.cd}else k.cw=q.cd;kirim(e);if(me)buzz(25);return true}
const kart=i=>R.K[i],suara=(k,f)=>{const m=R.me;if(m&&(k===m||Math.abs(ds(k,m))<40))f()};
const jebak=(w,s,d,id,f,l)=>{const p=R.W.tr.at(s,d),m=new THREE.Mesh(geoS(w),VC);m.position.set(p.x,p.y,p.z);m.rotation.y=p.h+rf(-.4,.4);m.scale.setScalar(.01);m.castShadow=true;scene.add(m);R.traps.push({w,id,m,s:R.W.tr.w(s),d,f,arm:.5,a:0,l})};
const peluru=(o)=>{o.m.castShadow=true;scene.add(o.m);R.shots.push(o)};
/* satu pintu untuk semua kejadian, dijalankan sama di tiap perangkat */
export function kejadian(e){const k=kart(e.f),me=R.me;
 if(e.k==='gone'){for(const L of[R.traps,R.shots]){const i=L.findIndex(t=>t.id===e.id);if(i>=0){const q=L[i].m.position,c=L[i].w;c===6?P.puffs(q.x,q.y,q.z,'#d8b48c',9,1):(P.burst(q.x,q.y+.5,q.z,c===3?['#c98f52','#e8c290']:['#ff7a1c','#ffd23f','#ffffff'],c===3?14:26,1.1),P.puffs(q.x,q.y,q.z,c===3?'#d8b48c':'#ffb27a',10,1.5));scene.remove(L[i].m);L.splice(i,1)}}return}
 if(e.k==='kena'){const v=kart(e.to);if(!v||!k)return;const nm=e.w<0?SJ[k.c].p:SJ[k.c].n;if(k===me){me.kena=(me.kena||0)+1;R.ui.feed(`Kena! ${R.ui.nama(v)}`,1);sfx.kena()}else if(v===me)R.ui.feed(`${nm} dari ${R.ui.nama(k)}`,-1);return}
 if(!k)return;
 if(e.k==='pukul'){k.pn=.36;k.ps=e.sd;suara(k,()=>sfx.ayun());const o=kart(e.to);if(o)k.po=o;return}
 if(e.k!=='sj')return;const tr=R.W.tr,w=e.w,o=kart(e.to);k.sb=.4;
 if(w===0){k.wa={w,t:1.5,m:1.5,id:e.id};suara(k,()=>sfx.api())}
 else if(w===1){const L=o?e.a*e.dir+o.v*.85:e.v*.85+22;peluru({w,id:e.id,f:e.f,m:new THREE.Mesh(geoS(1),VC),s0:e.s,d0:e.d,L,d1:o?o.d:e.d,t:0,l:9});suara(k,()=>sfx.lempar())}
 else if(w===2){k.wa={w,t:.65,m:.65,id:e.id};cincin(k,ringM);cincin(k,ringM,.14);suara(k,()=>sfx.bass())}
 else if(w===3){[-2.7,0,2.7].forEach((x,i)=>jebak(3,e.s-5-(i%2)*2.4,clamp(e.d+x,-6,6),e.id+i,e.f,13));suara(k,()=>sfx.jatuh())}
 else if(w===4){k.wa={w,t:1.3,m:1.3,id:e.id};if(mine(k))boost(k,1.0);suara(k,()=>sfx.seruduk())}
 else if(w===5){if(o)k.wa={w,t:.8,m:.8,id:e.id,to:e.to};suara(k,()=>sfx.kait());if(o===me)R.ui.warn()}
 else if(w===6){for(let i=0;i<3;i++)peluru({w,id:e.id+i,f:e.f,m:new THREE.Mesh(baksoG(),VC),s:e.s+e.dir*2.6,d:e.d,to:e.to,dl:i*.17,k,sp:e.dir>0?e.v+36:Math.max(-6,e.v-34),h:2.6,l:1.7});suara(k,()=>sfx.meriam())}
 else if(w===7){jebak(7,e.s-3.6,e.d,e.id,e.f,28);suara(k,()=>sfx.trap())}
 else if(w===8){peluru({w,id:e.id,f:e.f,m:new THREE.Mesh(geoS(8),VC),s:e.s+e.dir*3,d:e.d,to:e.to,dl:0,k,sp:e.dir>0?64:-12,dir:e.dir,h:4,l:5});suara(k,()=>sfx.fire());if(o===me){R.ui.warn();sfx.awas()}}
 else if(w===9){k.wa={w,t:1.0,m:1.0,id:e.id};for(const j of[0,.2,.4])cincin(k,ringM2,j);suara(k,()=>sfx.musik())}}
const cinc=[];function cincin(k,mt,dl=0){const m=new THREE.Mesh(ringG,mt.clone());m.visible=false;m.renderOrder=6;scene.add(m);cinc.push({m,k,t:-dl})}
export function bersihS(){for(const c of cinc)scene.remove(c.m);cinc.length=0;for(const k of R.K)if(k.tl){scene.remove(k.tl);k.tl=null}}
const hilang=id=>kirim({k:'gone',id});
/* kena(): dipanggil di perangkat pemilik korban saja */
const kena=(v,k,w,o)=>{if(!hit(v,o))return false;kirim({k:'kena',f:k.slot,to:v.slot,w});return true};
const V3=new THREE.Vector3();
export function tickS(dt){const tr=R.W.tr;
 for(const k of R.K){if(k.cp>0)k.cp-=dt;if(k.cw2>0)k.cw2-=dt;const q=SJ[k.c];if(k.cw>0&&R.st==='race'){k.cw-=dt;if(q.st&&k.cw<=0){k.am=Math.min(q.st,k.am+1);if(k.am<q.st)k.cw=q.cd}if(k.cw<=0&&k===R.me&&!k.fin)sfx.siap()}
  /* pukulan mengenai lawan di tengah ayunan */
  if(k.pn>0){const a=k.pn;k.pn-=dt;if(a>.22&&k.pn<=.22&&k.po){const o=k.po;k.po=null;P.burst((k.x+o.x)/2,k.y+1.1,(k.z+o.z)/2,['#fff2b0','#ffffff','#ffc42e'],12,.7);suara(k,()=>sfx.pukul());if(mine(o))kena(o,k,-1,{dur:.75,slow:.70,push:k.ps*7.5})}}
  const w=k.wa;if(w){w.t-=dt;const el=w.m-w.t,fx=Math.sin(k.ang),fz=Math.cos(k.ang);
   if(w.w===0)for(let i=0;i<3;i++){const u=Math.random();P.glow(k.x-fx*(2+u*1.5),k.y+.7,k.z-fz*(2+u*1.5),['#ffd23f','#ff7a1c','#ff3c1c'][i],{vx:-fx*rf(6,16)+fx*k.v*.75+rf(-2.4,2.4),vy:rf(.2,2.4),vz:-fz*rf(6,16)+fz*k.v*.75+rf(-2.4,2.4),l:rf(.3,.6),s:rf(.8,1.5),gr:1.2,hot:1.5})}
   if(w.w===4)for(let i=0;i<2;i++)P.glow(k.x+fx*2.6+rf(-1.4,1.4),k.y+rf(.3,1.5),k.z+fz*2.6+rf(-1.4,1.4),i?'#ffffff':'#ffb02e',{vx:fx*k.v*.6,vz:fz*k.v*.6,l:.25,s:.6,hot:1.5});
   if(w.w===9&&Math.random()<.6){const a=rf(0,TAU);P.glow(k.x+Math.cos(a)*2,k.y+2,k.z+Math.sin(a)*2,['#ff5fa2','#ffc42e','#5fe08a','#4db8ff'][Math.random()*4|0],{vx:Math.cos(a)*9+fx*k.v,vy:rf(1,4),vz:Math.sin(a)*9+fz*k.v,l:.7,s:.7,hot:1.6})}
   for(const v of R.K){if(v===k||!mine(v)||!bisa(v)||Math.abs(v.y-k.y)>3)continue;const a=ds(v,k),d=v.d-k.d;
    if(w.w===0&&a<-1.5&&a>-10.5&&Math.abs(d)<2.1+v.V.r*.5)kena(v,k,0,{dur:1.1,slow:.55});
    else if(w.w===2&&a*a+d*d<(3+el*14)**2)kena(v,k,2,{dur:1,slow:.62,push:(Math.sign(d)||1)*11});
    else if(w.w===4&&a>0&&a<2.6+k.V.r+v.V.r&&Math.abs(d)<.9+(k.V.r+v.V.r)*.75)kena(v,k,4,{dur:1.2,slow:.55,push:(Math.sign(d)||1)*13,up:5});
    else if(w.w===5&&v.slot===w.to&&el>.32)kena(v,k,5,{dur:1.1,slow:.5});
    else if(w.w===9&&a*a+d*d<(5+el*13)**2&&!(v.hyp>0)){v.hyp=2;if(kena(v,k,9,{dur:.45,slow:.86})&&v===R.me)R.ui.msg('SETIR TERBALIK!',1.5,'#ff8fc4')}}
   if(w.w===5){const o=kart(w.to);k.tl??=(()=>{const m=new THREE.Mesh(taliG,taliM);scene.add(m);return m})();const h=k.y+1.6;V3.set(o.x-k.x,o.y+.9-h,o.z-k.z);const L=V3.length()*Math.min(1,el/.3);k.tl.position.set(k.x,h,k.z);k.tl.lookAt(o.x,o.y+.9,o.z);k.tl.scale.set(1,1,Math.max(.01,L))}
   if(w.t<=0){k.wa=null;if(k.tl){scene.remove(k.tl);k.tl=null}}}}
 for(let i=cinc.length-1;i>=0;i--){const c=cinc[i];c.t+=dt;if(c.t<0)continue;const u=c.t/.6;c.m.visible=u<1;c.m.position.set(c.k.x,c.k.y+.7,c.k.z);c.m.scale.set(1+u*12,1,1+u*12);c.m.material.opacity=.9*(1-u);if(u>=1){scene.remove(c.m);c.m.material.dispose();cinc.splice(i,1)}}
 for(const t of R.traps.slice()){t.arm-=dt;t.l-=dt;t.a=Math.min(1,t.a+dt*4);const e=t.a<1?Math.sin(t.a*PI)*1.6:0;t.m.position.y=R.W.tr.y(t.s)+e;t.m.scale.setScalar((t.w===7?1.25:1.2)*t.a*Math.min(1,Math.max(0,t.l)*2)*(t.w===7?1+.07*Math.sin(R.t*9):1)+.001);
  if(t.l<=0){scene.remove(t.m);R.traps.splice(R.traps.indexOf(t),1);continue}
  if(t.arm<=0)for(const v of R.K)if(v.slot!==t.f&&mine(v)&&!(v.fall>0)&&!v.fin&&(v.x-t.m.position.x)**2+(v.z-t.m.position.z)**2<(.8+v.V.r)**2&&Math.abs(v.y-t.m.position.y)<1.3){kena(v,kart(t.f),t.w,t.w===7?{dur:1.1,slow:.5,up:3.5}:{dur:.9,slow:.6});hilang(t.id);break}}
 for(const t of R.shots.slice()){const buang=()=>{scene.remove(t.m);R.shots.splice(R.shots.indexOf(t),1)},k=kart(t.f);
  if(t.w===1){t.t+=dt;const u=Math.min(1,t.t/.85),p=tr.at(t.s0+t.L*u,t.d0+(t.d1-t.d0)*u);t.m.position.set(p.x,p.y+1.2*(1-u)+Math.sin(u*PI)*6.5,p.z);t.m.rotation.x+=dt*9;if(u>=1){P.burst(p.x,p.y+.8,p.z,['#ff7a1c','#ffd23f','#5fd06a','#ffffff'],LOW(44),1.6);P.puffs(p.x,p.y,p.z,'#ffcf9a',16,2.4);suara(k,()=>sfx.ledak());if(R.me&&(R.me.x-p.x)**2+(R.me.z-p.z)**2<400)FX.flash=Math.max(FX.flash,.18);for(const v of R.K)if(v!==k&&mine(v)&&bisa(v)&&(v.x-p.x)**2+(v.z-p.z)**2<(4.4+v.V.r)**2)kena(v,k,1,{dur:1.1,slow:.52,push:(Math.sign(v.d-t.d1)||1)*8,up:3});buang()}continue}
  if(t.dl>0){t.dl-=dt;t.s=tr.w(k.s+Math.sign(t.sp-k.v||1)*2.6);t.d=k.d;t.m.visible=t.dl<=0;continue}
  t.l-=dt;t.s+=t.sp*dt;const g=kart(t.to);if(g){const a=ds(g,{s:t.s});if(Math.abs(a)<30)t.d+=clamp(g.d-t.d,-t.h*dt*1.6,t.h*dt*1.6)}const p=tr.at(t.s,t.d);t.m.position.set(p.x,p.y+(t.w===8?.75:1),p.z);
  if(t.w===8){t.m.rotation.set(0,p.h+(t.dir<0?PI:0),0);for(let i=0;i<2;i++)P.glow(p.x-Math.sin(p.h)*t.dir*.9+rf(-.2,.2),p.y+1,p.z-Math.cos(p.h)*t.dir*.9+rf(-.2,.2),i?'#ffd23f':'#ff6a1c',{l:rf(.25,.45),s:rf(.6,1),gr:-1,hot:1.4})}else t.m.rotation.x+=dt*8;
  let h=false;for(const v of R.K)if(v!==k&&mine(v)&&!(v.fall>0)&&!v.fin&&(v.x-p.x)**2+(v.z-p.z)**2<((t.w===8?1.2:.8)+v.V.r)**2&&Math.abs(v.y-p.y)<2.6){kena(v,k,t.w,t.w===8?{dur:1.2,slow:.48,up:3}:{dur:.7,slow:.72});h=true;break}
  if(h)hilang(t.id);else if(t.l<=0){P.puffs(p.x,p.y+.5,p.z,'#e8d8c8',5);buang()}}}
const LOW=n=>n;
/* ayunan senjata pukul dan hentakan senjata bawaan */
export function tampilS(k,dt){const a=k.V.pk;if(!a)return;a.visible=k.pn>0;if(a.visible){const u=1-k.pn/.36,s=-k.ps,r=u<.4?u/.4:1-(u-.4)/.6*.75;a.position.set(s*k.V.r*.62,.85,.25);a.rotation.set(.15,0,-s*(-.35+r*r*2.1));a.scale.setScalar(Math.min(1,u*8)*Math.min(1,k.pn*14))}
 if(k.sb>0)k.sb-=dt;const m=k.V.sj;if(m)m.scale.setScalar(SJ[k.c].ps[3]*(1+(k.sb>0?Math.sin(k.sb*8)*.5:0)))}
