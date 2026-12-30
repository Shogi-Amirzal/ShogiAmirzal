// Pekerjaan warga: pose kerja, alat di tangan, benda di tempat kerja, dan percikan. Dipasang ke orang.js lewat KRJA.
import {THREE,TAU,Bd,VC,box,cyl,sph,tor,lump} from './lib.js';
import {POSE,KRJA,puff,rf,mkHoe,mkKapak,mkCan} from './orang.js';
import * as ALT from './alat.js';
import {BENDA} from './gerak.js';
const PI=Math.PI,GR=()=>new THREE.Group(),jadi=f=>{const g=GR(),b=new Bd(.5).bare();f(b);g.add(b.mesh());return g},L=(p,o)=>{for(const k in o)p[k]=o[k]};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// ---- pose ----
Object.assign(POSE,{
 // menempa: capit di tangan kiri, palu naik lalu jatuh, sesekali berhenti melihat hasilnya
 tempa(p,k){const c=k.t%4.2,lihat=c>3.3,u=(c%.82)/.82,s=lihat?.1:u<.55?sm(0,.55,u):1-sm(.55,.72,u);L(p,{0:-.06,1:.24-s*.10,3:.06,4:-s*.20,15:-.45,17:.10,16:.5,18:.25,12:-1.0-s*1.35,13:-.05,14:-.30-s*.75,9:lihat?-1.55:-1.05,10:.10,11:lihat?-.75:-.25,6:lihat?-.02:.20})},
 tukang(p,k){POSE.tempa(p,k);p[9]=-1.15;p[10]=.22},
 belah(p,k){const u=(k.t%2.1)/2.1;if(u<.36)POSE.hoeA(p,k);else if(u<.72)POSE.hoeB(p,k);else{POSE.idle(p,k);L(p,{1:.10,9:-.55,12:-.55,11:-.85,14:-.55,6:.12,7:0})}},
 cangkul(p,k){const u=(k.t%1.7)/1.7;(u<.40?POSE.hoeA:POSE.hoeB)(p,k)},
 siram(p,k){POSE.pour(p,k)},
 tabur(p,k){const u=(k.t%1.7)/1.7,s=u<.4?-sm(0,.35,u):sm(.4,.58,u)*(1-sm(.75,1,u));L(p,{0:-.04,1:.10+.12*Math.max(0,s),4:s<0?-s*.35:-.30*s,15:-.25,17:.12,16:.25,18:.12,9:-.80,10:.30,11:-1.25,12:s<0?-.75+s*.15:-.75-s*.75,13:s<0?.10:.25*s,14:s<0?-1.0:-.95+s*.8,6:.16})},
 lap(p,k){const t=k.t,b=Math.sin(t*.45+k.ph0)>.55;POSE.idle(p,k);L(p,{1:.26,3:.06,4:Math.sin(t*3.6)*.10,12:-1.12+Math.cos(t*3.6)*.16,13:.05+Math.sin(t*3.6)*.34,14:-.22,9:-.62,10:-.12,11:-.35,6:b?-.10:.16,7:b?Math.sin(t*.9)*.3:0,15:-.22,17:.10,16:.22,18:.1})},
 // menata barang: ambil dari bawah, taruh ke atas di sebelah
 tata(p,k){const u=(k.t%3.2)/3.2,h=sm(.18,.42,u)*(1-sm(.80,1,u)),w=((k.t/3.2)|0)%2?1:-1;L(p,{0:-.12*(1-h),1:.42*(1-h)+.02,3:.08*(1-h),4:w*(h*.42-.18),15:-.5*(1-h),17:-.2*(1-h),16:.65*(1-h),18:.4*(1-h),9:-.95-h*.85,12:-.95-h*.85,10:.22,13:-.22,11:-.35-h*.1,14:-.35-h*.1,6:.10-h*.22})},
 // menjahit: tangan kiri memegang kain, tangan kanan menarik benang
 jahit(p,k){const u=(k.t%1.9)/1.9,s=u<.35?0:sm(.35,.75,u)*(1-sm(.85,1,u));POSE.idle(p,k);L(p,{1:.05,9:-.88,10:.34,11:-1.05,12:-.85-s*.75,13:-.28+s*.55,14:-1.15+s*.25,6:.34-s*.12,7:s*.12})},
 // mencatat: papan jepit di kiri, tangan kanan menulis; sesekali mendongak
 catat(p,k){const t=k.t,b=Math.sin(t*.55+k.ph0)>.45;POSE.idle(p,k);L(p,{9:-.85,10:.30,11:-1.12,12:b?-.70:-.92+Math.sin(t*11)*.025,13:-.30+(b?.12:Math.sin(t*4)*.05),14:-1.10,6:b?-.10:.36,7:b?Math.sin(t*1.3)*.45:.04})},
 simpul(p,k){const s=Math.sin(k.t*3.4),c=Math.cos(k.t*3.4);POSE.idle(p,k);L(p,{1:.06,9:-.95+s*.14,12:-.95-s*.14,10:.26+c*.08,13:-.26-c*.08,11:-.95-c*.16,14:-.95+c*.16,6:.32,7:s*.05})},
 garpu(p,k){const u=(k.t%2.3)/2.3,h=sm(.30,.50,u)*(1-sm(.78,1,u));L(p,{0:-.16*(1-h),1:.46*(1-h)-.02,3:.14*(1-h),4:-.35+h*.95,15:-.7*(1-h)-.1,17:.12,16:.8*(1-h)+.1,18:.3,12:-.95-h*.65,13:-.14,14:-.18-h*.35,9:-.90-h*.60,10:.40,11:-.35-h*.35,6:.05})},
 lukis(p,k){const t=k.t,b=Math.sin(t*.5+k.ph0)>.6;POSE.idle(p,k);L(p,{1:b?-.06:.05,2:0,12:b?-.95:-1.35+Math.sin(t*2.7)*.16,13:.02+Math.sin(t*1.9)*.20,14:b?-.95:-.30,9:-.72,10:.05,11:-1.30,6:b?-.02:.02,7:b?.18:-.05,5:b?.08:0})},
 pantau(p,k){const t=k.t;POSE.idle(p,k);L(p,{12:-2.05,13:-.52,14:-1.95,7:Math.sin(t*.8)*.55,4:Math.sin(t*.8)*.12,6:-.06,9:.10,10:-.55,11:-1.35})},
 pungut(p,k){const u=(k.t%2.6)/2.6;if(u<.45)POSE.pick(p,k);else{POSE.idle(p,k);L(p,{9:-.80,10:.30,11:-1.15,12:-1.0,13:-.30,14:-1.05,6:.28,7:0})}},
 // mengangkut peti: dipeluk di depan perut, badan condong ke belakang
 pikul(p,k){if(k.mvv)POSE.walk(p,k);else POSE.idle(p,k);L(p,{1:-.09,4:0,9:-1.02,12:-1.02,10:.10,13:-.10,11:-.52,14:-.52,6:.02,7:0})},
 angkatP(p,k){POSE.taruh(p,k)}
});
KRJA.cepat={tempa:480,tukang:480,belah:560,cangkul:560,tabur:330,garpu:260};
const alias=(n,...a)=>a.forEach(k=>{POSE[k]=POSE[n]});alias('tata','tataR','tataT','tataB','tataP');alias('simpul','rajutJ');alias('catat','bacaB');
// ---- alat: [tempat pasang, pembuat] · T = badan depan ----
const kain=c=>jadi(b=>{b.add(box(.42,.03,.30,.012),c,0,0,0,{g:1}).add(box(.13,.24,.025,.01),c,-.13,-.12,.14).add(box(.12,.18,.025,.01),c,.09,-.09,.14);for(let i=0;i<4;i++)b.add(box(.05,.034,.015,.004),'#fffaf0',-.12+i*.08,.002,.06)}),
 papan=(c,k)=>jadi(b=>{b.add(box(.30,.40,.03,.012),c,0,0,0).add(box(.25,.33,.034,.006),k,0,-.015,.003).add(box(.12,.05,.05,.01),'#aeb6c0',0,.19,.01);for(let i=0;i<5;i++)b.add(box(.18-(i%2)*.05,.014,.036,.003),'#8a94a0',-.01-(i%2)*.02,.10-i*.055,.004)});
const peti=()=>jadi(b=>{b.add(box(.52,.38,.42,.02),'#c9965a',0,0,0);for(const y of[-.12,.12])b.add(box(.55,.08,.45,.012),'#a8743f',0,y,0);for(const x of[-.22,.22])b.add(box(.06,.40,.46,.012),'#8a5a34',x,0,0);for(const[x,z,c]of[[-.12,.05,'#f0862a'],[.05,-.08,'#7cb845'],[.13,.08,'#e8463a']])b.add(sph(.10,10),c,x,.20,z)}),
 garpu=()=>{const g=jadi(b=>{b.add(cyl(.024,.028,1.35,8),'#b57d45',0,.36,0).add(box(.30,.04,.04,.01),'#7d838c',0,1.04,0);for(let i=0;i<4;i++)b.add(cyl(.008,.014,.34,6),'#aeb6c0',-.13+i*.087,1.22,.03,{rx:.2});b.add(lump(1,1,.3,3),'#dcba58',0,1.22,.05,{s:[.22,.13,.14]})});g.rotation.x=2.3;return g},
 kuas=()=>{const g=jadi(b=>{b.add(cyl(.012,.016,.36,8),'#b57d45',0,.12,0).add(cyl(.02,.018,.05,8),'#c3cad2',0,.31,0).add(sph(1,8),'#e8576a',0,.37,0,{s:[.022,.05,.022]})});g.rotation.x=1.9;return g},
 paletC=()=>{const g=jadi(b=>{b.add(sph(1,18),'#d9a86a',0,0,0,{s:[.22,.018,.17]});['#e8463a','#ffd34f','#4a9ad8','#7cb845','#fffaf0'].forEach((c,i)=>b.add(sph(1,8),c,Math.cos(i*1.1)*.13,.022,Math.sin(i*1.1)*.10,{s:[.035,.016,.035]}))});g.position.set(0,-.02,.10);g.rotation.x=1.7;return g},
 capit=()=>{const g=jadi(b=>{for(const s of[-1,1])b.add(cyl(.013,.016,.52,7),'#5c6066',s*.022,.18,0,{rz:s*.05});b.add(box(.07,.30,.07,.012),'#ff8a2a',0,.52,0,{em:.9}).add(box(.05,.12,.075,.01),'#ffe08a',0,.60,0,{em:1})});g.rotation.x=2.0;return g},
 lapK=()=>jadi(b=>{b.add(box(.20,.035,.16,.015),'#fff6e6',0,-.05,.03).add(box(.21,.02,.03,.006),'#6fa3c8',0,-.045,.07).add(box(.09,.08,.03,.01),'#fff6e6',.05,-.09,.10)}),
 jaringK=()=>jadi(b=>{for(let i=0;i<6;i++)for(let j=0;j<5;j++){b.add(cyl(.006,.006,.13,4),'#e9dcc0',-.24+i*.095,-.05-j*.10,.0+(i%2)*.02,{rz:.75}).add(cyl(.006,.006,.13,4),'#e9dcc0',-.24+i*.095,-.05-j*.10,.0+(i%2)*.02,{rz:-.75})}for(let i=0;i<4;i++)b.add(sph(.035,8),'#e0603f',-.22+i*.15,.01,.01)}),
 sendok=()=>{const g=jadi(b=>{b.add(cyl(.014,.014,.42,7),'#b57d45',0,.14,0).add(sph(1,10),'#c98d4e',0,.36,.01,{s:[.055,.07,.03]})});g.rotation.x=2.5;return g};
const di=(f,y,z,rx=0)=>()=>{const g=f();g.position.set(0,y,z);g.rotation.x=rx;return g},T_=(f,y,z,rx)=>['R',di(f,y,z,rx)],buah=n=>()=>{const g=BENDA[n]();g.scale.setScalar(1.05);g.position.set(0,1.30,.46);return g};
const tl=f=>()=>f().g;
export const ALAT={
 tempa:[['hand',tl(ALT.mkPalu)],['handL',capit]],tukang:[['hand',tl(ALT.mkPalu)]],belah:[['hand',tl(mkKapak)]],cangkul:[['hand',tl(mkHoe)]],siram:[['hand',mkCan]],tabur:[['handL',()=>{const g=ALT.ember?jadi(b=>{b.add(cyl(.17,.12,.20,14),'#b57d45',0,-.10,.10).add(tor(.17,.02,TAU,16),'#8a5a34',0,0,.10,{rx:PI/2}).add(cyl(.15,.15,.03,14),'#ecd27a',0,-.02,.10)}):GR();g.rotation.x=1.95;return g}]],
 lap:[['hand',lapK]],tataR:[['H',buah('roti')]],tataT:[['H',buah('telur')]],tataB:[['H',buah('bunga')]],tataP:[['H',buah('keranjang')]],jahit:[T_(()=>kain('#e58fb0'),1.12,.44,.25)],catat:[T_(()=>papan('#8a5a34','#fffaf0'),1.18,.42,-.75)],bacaB:[T_(()=>papan('#4f7fae','#fff3d8'),1.18,.42,-.75)],
 simpul:[T_(jaringK,1.16,.46,0)],garpu:[['hand',garpu]],lukis:[['hand',kuas],['handL',paletC]],pungut:[],pikul:[T_(peti,1.06,.50,0)],masak:[['hand',sendok]]};
const keep=g=>{g.traverse(m=>{if(m.isMesh)m.userData.keep=1});return g};
KRJA.pasang=(K,pose)=>{if(K.kj===pose)return;for(const q of K.kq||[])q.visible=false;K.kj=pose;const A=ALAT[pose];if(!A){K.kq=null;return}const S=K.ks||(K.ks={});if(!S[pose])S[pose]=A.map(([h,f])=>{const r=f(),g=keep(r.g||r);if(r.sp)g.userData.sp=r.sp;(h==='hand'?K.hand:h==='handL'?K.handL:K.R).add(g);g.userData.H=h;return g});K.kq=S[pose];for(const q of K.kq)q.visible=true;K.kd=null};
// ---- kejadian: percik, serpih, tanah, air, bunyi ----
const P3=new THREE.Vector3(),SAAT={tempa:[.82,.60],tukang:[.82,.60],belah:[2.1,.42],cangkul:[1.7,.47],tabur:[1.7,.55],garpu:[2.3,.55],tataR:[3.2,.55],tataT:[3.2,.55],tataB:[3.2,.55],tataP:[3.2,.55],pungut:[2.6,.3]};
const bunyi=(g,n,v,r=10)=>{const p=KRJA.p,d=p?Math.hypot(p.x-g.position.x,p.z-g.position.z):99;if(d<r&&KRJA.snd)KRJA.snd(n,v*Math.max(.12,1-d/r))};
KRJA.efek=(K,pose,g,dt)=>{if(K.kj!==pose&&!(pose in SAAT)&&pose!=='siram')return;const x=g.position.x,y=g.position.y,z=g.position.z,s=g.scale.x,fx=Math.sin(K.ry),fz=Math.cos(K.ry);
 // barang yang ditata mengikuti kedua tangan
 if(K.kq)for(const q of K.kq)if(q.userData.H==='H'){const u=(K.t%3.2)/3.2,h=sm(.18,.42,u)*(1-sm(.80,1,u)),w=((K.t/3.2)|0)%2?1:-1,a=w*(h*.42-.18);q.visible=u>.06&&u<.74;q.position.set(Math.sin(a)*.62,.92+h*.62,Math.cos(a)*.62)}
 if(pose==='siram'){const q=K.kq&&K.kq[0];if(q&&q.userData.sp&&Math.random()<dt*34){q.userData.sp.getWorldPosition(P3);puff(P3.x,P3.y,P3.z,'#a8ecff',{vx:fx*rf(.3,1)+rf(-.3,.3),vy:rf(-.1,.5),vz:fz*rf(.3,1)+rf(-.3,.3),g:-7,l:.5,s:rf(.05,.08),a:.95})}return}
 const Q=SAAT[pose];if(!Q)return;const n=Math.floor(K.t/Q[0]+1-Q[1]);if(K.kd==null){K.kd=n;return}if(n===K.kd)return;K.kd=n;const X=x+fx*.92*s,Z=z+fz*.92*s;
 if(pose==='tempa'){if(K.t%4.2>3.3)return;bunyi(g,'tempa',.5);for(let i=0;i<9;i++)puff(X+rf(-.05,.05),y+.86,Z+rf(-.05,.05),['#ffd34f','#ff8a2a','#fff1a8'][i%3],{vx:rf(-1.6,1.6),vy:rf(.8,2.4),vz:rf(-1.1,1.1),g:-7,l:rf(.25,.5),s:rf(.03,.06),hot:1.8,a:1})}
 else if(pose==='tukang'){if(K.t%4.2>3.3)return;bunyi(g,'wood',.4);for(let i=0;i<4;i++)puff(X,y+.88,Z,'#e0bd88',{vx:rf(-.8,.8),vy:rf(.5,1.3),vz:rf(-.5,.5),g:-7,l:.35,s:.05,a:1})}
 else if(pose==='belah'){bunyi(g,'wood',.8,14);for(let i=0;i<9;i++)puff(X+rf(-.12,.12),y+.55,Z+rf(-.1,.1),['#e0bd88','#c4955f','#fff1c8'][i%3],{vx:rf(-1.2,1.2),vy:rf(1,2.4),vz:rf(-.8,.8),g:-8,l:rf(.35,.6),s:rf(.06,.12),a:1})}
 else if(pose==='cangkul'){bunyi(g,'dig',.45);for(let i=0;i<7;i++)puff(X+rf(-.15,.15),y+.1,Z+rf(-.12,.12),['#6d4526','#855631','#5b3a20'][i%3],{vx:rf(-.8,.8),vy:rf(1.1,2.4),vz:rf(-.6,.6),g:-9,l:rf(.35,.6),s:rf(.06,.12),a:1})}
 else if(pose==='tabur'){bunyi(g,'sand',.3);for(let i=0;i<9;i++)puff(x+fx*.55+rf(-.1,.1),y+.95*s,z+fz*.55+rf(-.1,.1),i%2?'#e8cf8a':'#d9b45a',{vx:fx*rf(1,2.2)+rf(-.5,.5),vy:rf(.3,1.1),vz:fz*rf(1,2.2)+rf(-.5,.5),g:-6,l:.6,s:.045,a:1})}
 else if(pose==='garpu'){bunyi(g,'sw',.25);for(let i=0;i<6;i++)puff(X+rf(-.2,.2),y+1.0,Z+rf(-.2,.2),'#ecd27a',{vx:rf(-.6,.6),vy:rf(.2,.9),vz:rf(-.5,.5),g:-4,l:.7,s:rf(.04,.08),a:1})}
 else if(pose==='pungut')for(let i=0;i<3;i++)puff(X+rf(-.15,.15),y+.15,Z,'#8fcf6a',{vy:rf(.4,.9),g:-3,l:.5,s:.05,a:.9})};
// ---- tempat kerja di luar: [x, z, hadap, pose, lama] · bw 1 = mulai membawa peti, 0 = menaruhnya ----
const D=PI/2;
export const TITIK={
 'Woodcutter Wade':[[39.45,11.45,D,'belah',16],[42.35,10.75,0,'angkatP',2.6],[36.5,10.5,0,'pantau',4]],
 'Farmer Carl':[[61.5,47.5,D,'cangkul',12],[63.5,49.5,-D,'siram',9],[61.5,50.5,-D,'siram',8],[63.5,46.7,D,'cangkul',11],[65.5,48.5,-D,'siram',9]],
 'Rancher Elias':[[106.5,14.5,PI,'garpu',13],[112.4,16.35,PI,'tabur',9],[104.6,17.4,0,'pantau',5]],
 'Rancher Cathy':[[165.5,29.5,PI,'garpu',12],[165.35,42.4,D,'tabur',10],[165.35,45.4,D,'tabur',9],[158.6,35.6,0,'pungut',6]],
 'Rancher Jack':[[171.5,42.4,.6,'tabur',10],[174.5,44.4,-1,'tabur',9],[169.4,45.4,1.4,'garpu',9]],
 'Chicken Farmer Chuck':[[137.5,31.5,.4,'tabur',10],[141,33,2.8,'tabur',9],[142.4,31.6,D,'pungut',9]],
 'Harbor Master Dan':[[57.5,72.35,0,'angkatP',1.5,1],[57.5,66.6,PI,'angkatP',1.5,0],[62.4,65.6,.3,'catat',9]],
 'Dock Worker Walt':[[56.5,72.35,0,'angkatP',1.5,1],[58.5,66.6,PI,'angkatP',1.5,0]],
 'Artist Remi':[[116.4,70.55,2.05,'lukis',20],[114.5,71.4,.4,'pantau',5]],
 'Grandma Lily':[[111.4,24.5,D,'siram',9],[111.4,26.4,D,'siram',8],[110.5,30.5,PI,'pungut',7]],
 'Fisher Finn':[[27.5,60.35,PI,'simpul',14],[19.6,60.45,PI,'tabur',9]],
 'Pastor Joseph':[[83.4,65.5,.5,'sapu',10],[87.4,64.5,-.6,'sapu',9],[80.6,65.6,.8,'sapu',8]],
 'Mayor Doug':[[88.5,18.5,0,'catat',9],[100.5,18.5,.4,'pantau',5],[80.6,18.5,-.3,'catat',8]],
 'Teacher Mary':[[85.5,18.6,.2,'bacaB',11]],
 'Grandma Ivy':[[90.6,33.4,.6,'tabur',9],[100.4,33.2,-.8,'tabur',8]],
 'Innkeeper Harry':[[104.5,49.7,.4,'sapu',11],[102.3,50.4,-.5,'sapu',9]],
 'Waitress Tina':[[102.4,42.6,.3,'sapu',9],[106.4,42.6,0,'pungut',7]],
 'Doctor Amy':[[113.5,38.4,0,'pungut',9],[110.4,38.3,.5,'catat',7]],
 'Baker Rose':[[95.6,25.4,.3,'sapu',10],[91.6,25.4,-.3,'sapu',9]],
 'Shopkeeper Sarah':[[122.6,36.4,.2,'sapu',10],[118.4,36.5,0,'catat',8]],
 'Tailor Daisy':[[94.5,48.7,0,'jahit',14]],
 'Police John':[['*','pantau',5]],
 'Porter Bud':[[46.5,94.5,0,'angkatP',1.5,1],[60.5,94.5,0,'angkatP',1.5,0]],
 'Sailor Sam':[['*','simpul',9]],'Merchant Lena':[['*','catat',7]],'Merchant Max':[['*','catat',7]],'Agent Ned':[['*','catat',7]],'Gardener Gita':[['*','pungut',7]],'Florist Flora':[['*','pungut',7]],'Zookeeper Zed':[['*','tabur',7]]};
const URUT=new Set(['Harbor Master Dan','Dock Worker Walt','Porter Bud']);
// wilayah kegiatan (al) yang tetap dihitung bekerja, selain wilayah pokok
const SEKALIAN={'Farmer Carl':480};
export const titik=(o,al)=>{const T=TITIK[o.d.n];if(!T||al&&SEKALIAN[o.d.n]!==al[0])return null;if(T[0][0]==='*')return Math.random()<.65?T[0]:null;const u=URUT.has(o.d.n);if(!u&&Math.random()<.12)return null;o.ki=u?((o.ki??-1)+1)%T.length:((o.ki??Math.random()*T.length|0)+1+(T.length>2?Math.random()*(T.length-1)|0:0))%T.length;return T[o.ki]};
// ---- benda di tempat kerja ----
export const PADAT=[[40,11],[42,12],[43,12],[106,13],[56,73],[57,73],[57,65],[58,65],[117,69]];
export function pasang(g,hAt){const b=new Bd(),at=(x,z)=>hAt(x,z);
 {const x=40.42,z=11.5,y=at(x,z);b.add(cyl(.34,.40,.46,16),'#8a5a34',x,y+.23,z).add(cyl(.32,.32,.03,16),'#e6c08a',x,y+.47,z).add(tor(.18,.012,TAU,16),'#b98a55',x,y+.485,z,{rx:PI/2}).add(cyl(.10,.11,.36,10),'#a87648',x,y+.65,z).add(cyl(.09,.09,.02,10),'#e6c08a',x,y+.835,z);for(let i=0;i<6;i++)b.add(box(.13,.05,.05,.01),'#e0bd88',x+Math.cos(i*1.9)*.62,at(x,z)+.03,z+Math.sin(i*1.9)*.42,{ry:i})}
 {const x=43,z=12.45,y=at(x,z);for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const X=x+(i-(4-r)/2)*.36;b.add(cyl(.17,.17,.92,10),['#8a5a34','#9a6a3e','#7a4d2a'][(i+r)%3],X,y+.17+r*.30,z,{rx:PI/2}).add(cyl(.145,.145,.93,10),'#e6c08a',X,y+.17+r*.30,z,{rx:PI/2})}for(const s of[-1,1])b.add(cyl(.05,.06,1.1,7),'#6b472c',x+s*1.0,y+.5,z)}
 {const x=106.5,z=13.4,y=at(x,z);b.add(lump(1,1,.18,2),'#dcba58',x,y+.32,z,{s:[.72,.52,.50]}).add(lump(1,1,.2,4),'#ecd27a',x+.18,y+.62,z-.05,{s:[.42,.30,.34]});for(let i=0;i<8;i++)b.add(box(.3,.02,.03,.004),'#ecd27a',x+Math.cos(i*2.1)*.8,y+.03,z+Math.sin(i*2.1)*.5,{ry:i})}
 const pt=(x,z,s,r)=>{const y=at(x,z);return[x,y,z,s,r]},kr=(x,y,z,s,r)=>{b.add(box(s,s*.78,s*.86,.025),'#c9965a',x,y+s*.39,z,{ry:r});for(const k of[.16,.62])b.add(box(s*1.05,s*.15,s*.91,.012),'#a8743f',x,y+s*k,z,{ry:r})};
 for(const[x,z]of[[56.5,73.35],[57.5,73.35],[57.5,65.5],[58.5,65.5]]){const y=at(x,z);kr(x,y,z,.66,(x*7%3-1)*.08);if((x|0)%2)kr(x-.42,y+.52,z,.54,.12)}
 // kuda-kuda lukis menghadap pelukisnya
 {const x=117.28,z=69.95,y=at(x,z),r=2.05+PI,c=Math.cos(r),s=Math.sin(r),q=(a,h,d)=>[x+a*c+d*s,y+h,z-a*s+d*c];for(const a of[-.26,.26]){const p=q(a,.68,0);b.add(cyl(.022,.028,1.4,7),'#8a5a34',...p,{rz:a>0?.10:-.10,ry:r})}{const p=q(0,.62,-.24);b.add(cyl(.022,.028,1.3,7),'#8a5a34',...p,{rx:-.3,ry:r})}b.add(box(.66,.05,.12,.012),'#a8743f',...q(0,.66,.05),{ry:r}).add(box(.78,.58,.04,.01),'#fffaf0',...q(0,.99,.05),{ry:r,g:1}).add(box(.70,.22,.045,.006),'#8fd0ee',...q(0,1.13,.052),{ry:r,g:1}).add(box(.70,.12,.045,.006),'#3f9fc8',...q(0,.97,.053),{ry:r,g:1}).add(box(.70,.14,.045,.006),'#f2dca0',...q(0,.84,.053),{ry:r,g:1}).add(sph(1,12),'#ffb347',...q(.18,1.14,.075),{s:[.06,.06,.012]})}
 // jaring dijemur di dekat kolam nelayan
 {const x=27.5,z=59.2,y=at(x,z);for(const s of[-1,1])b.add(cyl(.045,.055,1.35,8),'#8a5a34',x+s*1.0,y+.67,z);b.add(cyl(.03,.03,2.15,8),'#a8743f',x,y+1.30,z,{rz:PI/2});for(let i=0;i<13;i++)for(let j=0;j<5;j++)for(const s of[-1,1])b.add(cyl(.007,.007,.19,4),'#efe3c8',x-.84+i*.14,y+1.20-j*.15,z+Math.sin(i*.8)*.03,{rz:s*.75});for(let i=0;i<5;i++)b.add(sph(.05,8),'#e0603f',x-.8+i*.4,y+1.31,z)}
 g.add(b.mesh(VC))}
