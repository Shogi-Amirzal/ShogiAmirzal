// Hari raya: Lebaran (13 Semi, malam takbiran 12 Semi) dan Natal (12 Dingin, malam Natal 11 Dingin)
import {THREE,TAU,Bd,VC,box,cyl,sph,tor,lump,rr} from './lib.js';import {rope} from './pantai.js';
const PI=Math.PI;
export const RAYA={lebaran:{s:0,dom:13},natal:{s:3,dom:12}};
// c = cal(hari): {id, o} dengan o = selisih hari (0 = hari-H, -1 = malam sebelumnya)
export const raya=c=>{for(const id in RAYA)if(RAYA[id].s===c.s)return{id,o:c.dom-RAYA[id].dom};return null};
export const libur=c=>{const r=raya(c);return !!r&&r.o===0};
export const cuaca=c=>{const r=raya(c);return r&&(r.o===0||r.o===-1)?(r.id==='natal'?3:0):null};
export const POHON=[84.5,30],TMN=[63.5,30.5],OBOR=['Farmer Carl','Baker Rose','Courier Leo','Kid Noah','Kid Tommy','Kid Dylan','Kid Lucy','Kid Penny'];
export const EVR=[
 {id:'obor',ic:'🔥',name:'Pawai Obor',s:0,dom:12,from:1140,to:1285,place:[63.5,27.4],r:6,pn:'Halaman Masjid',how:'Malam takbiran. Ambil obor di halaman masjid, lalu keliling desa bersama anak-anak: Alun-Alun, depan toko, dan kembali ke masjid. Bedug berbunyi sepanjang pawai.'},
 {id:'lebaran',ic:'🌙',name:'Lebaran',s:0,dom:13,from:465,to:720,place:[63.5,32.6],r:9,pn:'Taman Bersama',how:'Salat Idulfitri jam 07:00 di masjid, lalu seluruh warga berkumpul di Taman Bersama. Bersalaman, makan ketupat, dan bagi THR ke anak-anak.'},
 {id:'malamnatal',ic:'🎄',name:'Malam Natal',s:3,dom:11,from:1205,to:1325,place:[84.5,33.4],r:7,pn:'Alun-Alun',how:'Ibadah malam jam 19:15 di gereja, lalu seluruh warga menyalakan pohon Natal di Alun-Alun jam 20:05. Sebelumnya kamu bisa ikut memasang hiasannya.'},
 {id:'natal',ic:'🎁',name:'Natal',s:3,dom:12,from:600,to:840,place:[84.5,33.4],r:7,pn:'Alun-Alun',how:'Seluruh warga berkumpul di sekitar pohon Natal. Ucapkan selamat, minum cokelat panas, dan tukar kado.'}];
// ---- tempat berdiri ----
const fx=(x,z,fa,po)=>({fix:[x,z],fa,po}),sl=(a,b,f)=>[a,b,[f.fix[0]-1,f.fix[1]-1,f.fix[0]+1,f.fix[1]+1],f];
export const TIKAR=[[61.3,33.9],[67.6,33.5],[55.2,33.5]];
const DT=[[-1.7,-.5],[1.7,-.5],[0,-1.45],[-1.75,.75],[1.75,.75]],LB={};
[['Grandma Lily','Innkeeper Harry','Grandma Ivy','Pastor Joseph','Harbor Master Dan'],['Chicken Farmer Chuck','Rancher Jack','Rancher Cathy','Rancher Elias'],['Baker Rose','Blacksmith Ben','Tailor Daisy','Fisher Finn','Courier Leo']].forEach((L,i)=>L.forEach((n,k)=>{const[x,z]=DT[k];LB[n]=[sl(454,722,fx(TIKAR[i][0]+x,TIKAR[i][1]+z,Math.atan2(-x,-z),'makan'))]}));
[['Farmer Carl','Police John',62.9,28.3],['Shopkeeper Sarah','Doctor Amy',66.7,28.5],['Mayor Doug','Artist Remi',68.1,31],['Teacher Mary','Waitress Tina',59.6,28.9],['Woodcutter Wade','Dock Worker Walt',55.1,30.2]].forEach(([a,b,x,z])=>{LB[a]=[sl(454,722,fx(x,z,PI/2,'salamS'))];LB[b]=[sl(454,722,fx(x+.95,z,-PI/2,'salamS'))]});
for(const n of['Kid Tommy','Kid Dylan','Kid Lucy','Kid Penny','Kid Noah'])LB[n]=[[454,722,[59,26,68,28]]];
const OB={'Woodcutter Wade':[[1138,1288,[60,25,61,26],{fix:[60.72,25.25],fa:-PI/2,po:'bedug'}]]};
OBOR.forEach((n,i)=>{const dx=(i%4-1.5)*.85,dz=(i>>2)*.9;OB[n]=[[1140,1160,61.9,26.8],[1160,1205,93.5,36.6],[1205,1230,114.5,36.7],[1230,1288,61.9,26.8]].map(([a,b,x,z])=>sl(a,b,fx(x+dx,z+dz,0,'idle')))});
const SM=['Pastor Joseph','Innkeeper Harry','Waitress Tina','Kid Noah','Kid Lucy','Kid Dylan','Kid Tommy','Kid Penny','Grandma Lily','Grandma Ivy','Doctor Amy','Police John','Rancher Jack','Rancher Cathy','Rancher Elias','Artist Remi','Mayor Doug','Teacher Mary','Farmer Carl','Shopkeeper Sarah','Baker Rose','Tailor Daisy','Harbor Master Dan','Courier Leo','Woodcutter Wade','Blacksmith Ben','Chicken Farmer Chuck','Fisher Finn','Dock Worker Walt'],MN={},NT={};
// 16 orang mengelilingi pohon dalam dua baris longgar, sisanya mengobrol berdua di sekitar Alun-Alun
{const R=[[3.5,7,1.15],[5.0,9,1.12]],PS=[[89.6,37.4],[94.0,38.7],[98.3,37.2],[102.0,34.4],[99.2,31.0],[84.6,38.6],[88.4,26.4]];let r=0,k=0;SM.forEach((n,i)=>{let f,g;if(r<2){const[q,m,A]=R[r],a=-A+2*A*(k+.5)/m,x=POHON[0]+Math.sin(a)*q,z=POHON[1]+.3+Math.cos(a)*q,fa=Math.atan2(POHON[0]-x,POHON[1]-z);f=fx(x,z,fa,i%4===1?'cheer':'kidung');g=fx(x,z,fa,['idle','cheer','idle','wave'][i%4]);if(++k>=m){k=0;r++}}else{const j=i-16,p=PS[(j>>1)%PS.length],s=j&1;f=g=fx(p[0]+s*1.15,p[1],s?-PI/2:PI/2,s?'talk':'idle')}f.dkt=g.dkt=1;MN[n]=[sl(1202,1325,f)];NT[n]=[sl(600,840,g)]})}
for(const T of[LB,OB])for(const n in T)for(const s of T[n])if(s[3])s[3].dkt=1;
// jadwal warga saat hari raya; ringan = perangkat pelan, warganya dikurangi supaya tidak patah-patah
export function slot(r,n,m,ringan){if(!r)return null;const T=r.id==='lebaran'?(r.o===-1?OB:r.o===0?LB:null):r.o===-1?MN:r.o===0?NT:null,L=T&&T[n];if(!L||ringan&&r.id==='natal'&&SM.indexOf(n)>19)return null;for(const s of L)if(m>=s[0]&&m<s[1])return s;return null}
// ---- baju: satu keluarga satu warna ----
const KW={'Farmer Carl':'#8fb89a','Shopkeeper Sarah':'#8fb89a','Kid Tommy':'#8fb89a','Mayor Doug':'#8aaedb','Teacher Mary':'#8aaedb','Grandma Ivy':'#8aaedb','Kid Dylan':'#8aaedb','Kid Lucy':'#8aaedb','Grandma Lily':'#eeb0c3','Baker Rose':'#eeb0c3','Tailor Daisy':'#eeb0c3','Harbor Master Dan':'#79c0b8','Courier Leo':'#79c0b8','Fisher Finn':'#e3cb95','Dock Worker Walt':'#e3cb95','Chicken Farmer Chuck':'#f0c866','Kid Penny':'#f0c866','Woodcutter Wade':'#c8937e','Blacksmith Ben':'#c8937e'},PR=new Set(['Shopkeeper Sarah','Teacher Mary','Grandma Ivy','Grandma Lily','Baker Rose','Tailor Daisy']),AK=new Set(['Kid Lucy','Kid Penny']),ST=new Set(['Innkeeper Harry','Waitress Tina','Kid Noah','Kid Lucy','Kid Dylan','Kid Tommy','Kid Penny','Artist Remi']);
export function baju(r,n){if(!r||r.o!==0&&!(r.id==='natal'&&r.o===-1))return null;if(r.id==='natal')return ST.has(n)?'sinter':null;const c=KW[n];return c?(PR.has(n)?'krd':AK.has(n)?'gaun':'koko')+c:null}
// ---- hiasan ----
const K1='#7fae4a',K2='#c9d873';
const ketupat=(b,x,y,z,s=1,ry=0)=>{const q={rz:PI/4,ry,g:1};b.add(box(.26*s,.26*s,.13*s,.03),K1,x,y,z,q);for(const k of[-1,1])for(const e of[-1,1])b.add(box(.075*s,.075*s,.15*s,.01),K2,x+k*.09*s*(e>0?1:0),y+(e>0?0:k*.09*s),z,q);b.add(box(.075*s,.075*s,.15*s,.01),K2,x,y,z,q)};
const gantungK=(b,x,y,z)=>{b.add(cyl(.008,.008,.22,4),'#8a7a4a',x,y+.29,z);ketupat(b,x,y,z);for(const s of[-1,0,1])b.add(box(.025,.26,.015,.004),K1,x+s*.05,y-.28,z,{rz:s*.22,sw:.05})};
const papanT=(t,w,h,c1,c2,c3)=>{const k=document.createElement('canvas');k.width=1024;k.height=Math.round(1024*h/w);const g=k.getContext('2d'),H=k.height;g.fillStyle=c1;g.fillRect(0,0,1024,H);g.strokeStyle=c3;g.lineWidth=10;g.strokeRect(16,16,992,H-32);g.fillStyle=c2;g.textAlign='center';g.textBaseline='middle';let f=H*.5;do{f-=2;g.font='800 '+f+'px HTk,Nunito,system-ui'}while(g.measureText(t).width>900);g.fillText(t,512,H*.54);const x=new THREE.CanvasTexture(k);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:x,side:THREE.DoubleSide}))};
const tiang=(b,x,y,z,h=2.7,c='#b98a55')=>b.add(cyl(.05,.065,h,8),c,x,y+h/2,z).add(sph(.09,10),'#f2c14e',x,y+h,z);
function tikar(b,X,Y,Z,s){const W='#f6ecd2',M=['#6fa06a','#c9825a','#6f95b8'][s];for(let i=0;i<6;i++)for(let j=0;j<5;j++)b.add(box(.50,.03,.44,.005),(i+j)%2?W:M,X+(i-2.5)*.50,Y+.03,Z+(j-2)*.44);
 b.add(cyl(.34,.30,.06,20),'#f3e6c8',X,Y+.08,Z);for(let i=0;i<5;i++){const a=i*TAU/5;ketupat(b,X+Math.cos(a)*.17,Y+.2,Z+Math.sin(a)*.17,.72,a)}ketupat(b,X,Y+.33,Z,.72);
 b.add(cyl(.19,.15,.16,16),'#c65a3c',X-.62,Y+.12,Z+.12).add(cyl(.17,.17,.02,16),'#e8a43c',X-.62,Y+.20,Z+.12);for(let i=0;i<3;i++)b.add(lump(.05,1,.2,i),'#b5672f',X-.66+i*.05,Y+.22,Z+.10+(i&1)*.05);
 for(const[x,z,c]of[[.6,-.12,'#e8b84a'],[.62,.24,'#c98a4b']])b.add(cyl(.10,.10,.2,14),'#eaf4f4',X+x,Y+.14,Z+z,{g:1}).add(cyl(.085,.085,.13,12),c,X+x,Y+.13,Z+z).add(cyl(.11,.11,.04,14),'#d9493c',X+x,Y+.26,Z+z);
 for(const[x,z]of[[-.35,.62],[.35,.62],[-.95,-.55],[.95,-.55],[0,-.68]])b.add(cyl(.14,.11,.03,16),'#ffffff',X+x,Y+.065,Z+z).add(box(.10,.07,.08,.02),K2,X+x,Y+.11,Z+z)}
export function hiasLebaran(hAt){const g=new THREE.Group(),b=new Bd(),y=(x,z)=>hAt(x,z);const T=[[59.7,28.05],[67.6,27.9]];for(const[x,z]of T)tiang(b,x,y(x,z),z,3.0);
 {const[a,c]=T,Y=y(63.5,28)+2.85;for(const[x0,x1]of[[a[0],61.7],[65.6,c[0]]]){rope(b,[x0,Y,28],[x1,Y-.08,28],.18,'#8a7a4a',.014);const n=3;for(let k=1;k<=n;k++){const u=k/(n+1);gantungK(b,x0+(x1-x0)*u,Y-.5-.18*4*u*(1-u)+.12,28)}}}
 TIKAR.forEach(([x,z],i)=>tikar(b,x,y(x,z)+.02,z,i));
 // di Alun-Alun: dua tiang dengan ketupat
 for(const x of[82.2,104.6]){const z=36.4;tiang(b,x,y(x,z),z,2.6);for(const s of[-1,1]){b.add(box(.62,.05,.05,.015),'#b98a55',x+s*.3,y(x,z)+2.35,z);gantungK(b,x+s*.52,y(x,z)+1.86,z)}}
 g.add(b.mesh(VC));const p=papanT('Selamat Idulfitri',3.9,.86,'#2f7a5c','#fff4d0','#f2c14e');p.position.set(63.65,y(63.5,28)+2.42,28.02);g.add(p);return g}
export function obor(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.028,.034,.95,8),'#c9a45c',0,.10,0);for(const y of[-.2,.12,.42])b.add(cyl(.036,.036,.03,8),'#a07c3c',0,y,0);b.add(cyl(.055,.04,.12,10),'#6b4a2a',0,.60,0);g.add(b.mesh());const f=new THREE.Mesh(new THREE.ConeGeometry(.085,.30,8).translate(0,.13,0),new THREE.MeshBasicMaterial({color:'#ffae3a'})),i=new THREE.Mesh(new THREE.ConeGeometry(.045,.18,8).translate(0,.08,0),new THREE.MeshBasicMaterial({color:'#fff0a8'}));f.position.y=i.position.y=.64;g.add(f,i);i.position.z=.03;g.userData.f=f;return g}
export function lilin(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.025,.025,.2,10),'#fff8e8',0,.1,0).add(cyl(.075,.05,.03,12),'#e8c27a',0,.01,0);g.add(b.mesh());const f=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8).scale(1,1.9,1),new THREE.MeshBasicMaterial({color:'#ffd87a'}));f.position.y=.25;g.add(f);return g}
// posisi hiasan di pohon: 8 yang pertama dipasang pemain
const LAP=[[1.75,.75],[1.42,1.75],[1.08,2.65],[.72,3.45]],HP=[];[[0,-.5],[0,.35],[1,-.15],[0,1.1],[1,.75],[2,-.55],[2,.3],[3,0]].forEach(([l,a])=>HP.push([l,a]));
export const NHIAS=HP.length;
const bola=(b,l,a,c,s=.13)=>{const[r,y]=LAP[l],x=Math.sin(a)*(r-.16),z=Math.cos(a)*(r-.16);b.add(sph(s,14),c,x,y+.12,z,{g:.95}).add(cyl(s*.3,s*.3,s*.35,8),'#f2c14e',x,y+.12+s,z)};
export function hiasNatal(hAt){const g=new THREE.Group(),[X,Z]=POHON,Y=hAt(X,Z),b=new Bd();
 b.add(cyl(.2,.26,.6,10),'#7a5230',0,.3,0).add(cyl(.62,.5,.36,8),'#b5533c',0,.18,0).add(cyl(.66,.66,.08,8),'#f2c14e',0,.36,0);
 LAP.forEach(([r,y],l)=>{const n=11-l*2;b.add(cyl(r*.40,r*.92,.95,12),'#3f7f4f',0,y+.33,0,{g:.72});for(let i=0;i<n;i++){const a=i*TAU/n+l*.4;b.add(lump(.34-l*.03,1,.2,i%5),i%2?'#4a8f58':'#3f7f4f',Math.sin(a)*r*.80,y+.02,Math.cos(a)*r*.80,{g:.78});b.add(lump(.20-l*.02,1,.15,(i+2)%5),'#f6fbff',Math.sin(a+.2)*r*.76,y+.24,Math.cos(a+.2)*r*.76,{g:.95})}});b.add(cyl(.0,.34,.7,10),'#4a8f58',0,4.05,0,{g:.8});
 const C=['#d9493c','#f2c14e','#5f9fd0','#ffffff','#e08ab0'];for(let l=0;l<4;l++)for(let i=0;i<6-l;i++)bola(b,l,1.55+i*(3.2/(6-l)),C[(i+l)%5]);
 for(let i=0;i<7;i++){const a=-1.15+i*.38,q=1.72+(i&1)*.38,c=C[i%5],s=.30+(i%3)*.06;b.add(box(s,s*.8,s,.03),c,Math.sin(a)*q,s*.4,Math.cos(a)*q,{ry:a+i}).add(box(s*1.03,s*.82,s*.2,.01),C[(i+1)%5],Math.sin(a)*q,s*.4,Math.cos(a)*q,{ry:a+i,g:1}).add(box(s*.4,s*.16,s*.16,.03),C[(i+1)%5],Math.sin(a)*q,s*.86,Math.cos(a)*q,{ry:a+i+.7})}
 // meja cokelat panas di sebelah kiri
 {const x=-3.9,z=-1.6;b.add(box(1.7,.09,.8,.03),'#c98f58',x,.78,z).add(box(1.74,.3,.84,.03),'#b5423c',x,.66,z);for(const s of[-1,1])for(const q of[-1,1])b.add(box(.09,.76,.09,.02),'#7a5230',x+s*.72,.38,z+q*.3);b.add(cyl(.2,.17,.36,16),'#5c6068',x-.5,1.0,z).add(cyl(.17,.17,.02,16),'#6b3f26',x-.5,1.18,z);for(let i=0;i<5;i++)b.add(cyl(.07,.06,.13,10),['#d9493c','#f6ecd2'][i%2],x-.1+i*.19,.89,z+(i%2)*.18-.05).add(cyl(.055,.055,.01,10),'#6b3f26',x-.1+i*.19,.956,z+(i%2)*.18-.05)}
 // boneka salju
 {const x=4.3,z=-1.5;b.add(sph(.46,18),'#fbfdff',x,.42,z).add(sph(.33,16),'#fbfdff',x,1.05,z).add(sph(.24,16),'#fbfdff',x,1.52,z).add(cyl(.0,.05,.24,8),'#f08a3c',x,1.5,z+.32,{rx:PI/2}).add(tor(.24,.055,TAU,16),'#d9493c',x,1.31,z,{rx:PI/2}).add(cyl(.17,.17,.24,14),'#3a3f4c',x,1.82,z).add(cyl(.28,.28,.03,16),'#3a3f4c',x,1.70,z);for(const s of[-1,1])b.add(sph(.03,8),'#2a2a30',x+s*.09,1.57,z+.22).add(cyl(.018,.024,.6,6),'#7a5230',x+s*.52,1.12,z,{rz:-s*.95});for(const k of[0,1])b.add(sph(.03,8),'#2a2a30',x,1.0+k*.16,z+.32)}
 const m=b.mesh(VC);m.position.set(X,Y,Z);g.add(m);
 g.userData.h=HP.map(([l,a],i)=>{const q=new Bd();bola(q,l,a,['#e8493c','#ffd34f','#5fb0e8','#ffffff','#ff8fb8','#8fd07a','#ffb04a','#b48ae0'][i],.17);const k=q.mesh(VC);k.position.set(X,Y,Z);k.visible=false;g.add(k);return k});
 const L=new Bd(),kl=['#ffe08a','#ff9a8a','#9fe0ff','#b8f09a'];LAP.forEach(([r,y],l)=>{const n=15-l*3;for(let i=0;i<n;i++){const a=i*TAU/n+l;L.add(sph(.052,8),kl[(i+l)%4],Math.sin(a)*r*.95,y-.06+Math.sin(a*2+l)*.12,Math.cos(a)*r*.95,{em:1,g:1})}});for(let i=0;i<5;i++){const a=i*TAU/5+PI/2;L.add(box(.40,.13,.09,.03),'#ffe27a',Math.cos(a)*.17,4.52+Math.sin(a)*.17,.02,{rz:a,em:1,g:1})}L.add(sph(.14,12),'#fff3b8',0,4.52,.03,{em:1,g:1});
 const lm=L.mesh(VC,false);lm.position.set(X,Y,Z);g.add(lm);g.userData.l=lm;
 {const s=new Bd();for(let i=0;i<5;i++){const a=i*TAU/5+PI/2;s.add(box(.40,.13,.08,.03),'#d9b45a',Math.cos(a)*.17,4.52+Math.sin(a)*.17,0,{rz:a})}s.add(sph(.13,12),'#e6c870',0,4.52,0);const k=s.mesh(VC);k.position.set(X,Y,Z);g.add(k);g.userData.b=k}
 return g}
