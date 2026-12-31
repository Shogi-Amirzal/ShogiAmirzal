// Gerakan khusus per aksi: mengelus, makan, minum, menaruh, memberi, menjaring, memalu, menyulut, melempar, membunyikan lonceng, naik kuda.
// Tiap aksi: T lama (detik), pose, alat (opsional), dan kejadian pada waktu tertentu. Dipanggil dari gyPlayer di index.html.
import {THREE,Bd,VC,box,cyl,sph,tor,lump,TAU} from './lib.js';
import {POSE,OVR,puff,rf} from './orang.js';
const B=()=>new Bd(.5).bare(),GR=()=>new THREE.Group(),jadi=f=>{const g=GR(),b=B();f(b,g);g.add(b.mesh());return g};
const DKK='#4a2f1e';
const S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},campur=(p,a,b,u)=>{for(const k in a)p[k]=a[k]+(b[k]-a[k])*u};
// ---- benda di tangan ----
export const BENDA={
 ketupat:()=>jadi(b=>{b.add(box(.30,.30,.17,.04),'#c9d86a',0,0,0,{rz:.785});for(const s of[-1,1])for(let i=-1;i<2;i++)b.add(box(.31,.03,.18,.008),i?'#9fb84a':'#e2eb95',i*.055*s,i*.055,0,{rz:s*.785});b.add(cyl(.012,.012,.18,6),'#9fb84a',0,.27,0)}),
 cangkir:()=>jadi(b=>{b.add(cyl(.105,.09,.19,16),'#d9493c',0,0,0).add(cyl(.09,.09,.02,16),'#5a3220',0,.09,0).add(tor(.055,.018,TAU,12),'#d9493c',.12,0,0).add(sph(.032,8),'#fff6ea',.03,.105,.02).add(sph(.028,8),'#fff6ea',-.03,.105,-.02)}),
 gelas:()=>jadi(b=>{b.add(cyl(.095,.075,.24,16),'#ff9a5a',0,0,0,{g:1}).add(tor(.095,.012,TAU,16),'#fff2dc',0,.12,0,{rx:Math.PI/2}).add(cyl(.012,.012,.26,6),'#e0503f',.03,.18,0,{rz:-.25}).add(cyl(.06,.06,.018,12),'#ffd34f',-.085,.13,0,{rx:Math.PI/2})}),
 kelapa:()=>jadi(b=>{b.add(sph(.17,14),'#7cb845',0,0,0).add(cyl(.10,.13,.06,14),'#fff8e8',0,.14,0).add(cyl(.013,.013,.28,6),'#e0503f',.04,.24,0,{rz:-.3})}),
 embun:()=>jadi(b=>{b.add(sph(.13,14),'#bfeaff',0,0,0,{g:1}).add(sph(.04,8),'#ffffff',-.04,.05,.09,{g:1})}),
 madu:()=>jadi(b=>{b.add(cyl(.11,.12,.18,14),'#f2a92c',0,0,0,{g:1}).add(cyl(.12,.12,.04,14),'#fff2c8',0,.11,0).add(cyl(.016,.016,.26,6),'#b57d45',.03,.20,0,{rz:-.3}).add(sph(.045,8),'#b57d45',.07,.32,0)}),
 roti:()=>jadi(b=>{b.add(box(.36,.17,.18,.07),'#d9914a',0,0,0);for(let i=-1;i<2;i++)b.add(box(.03,.03,.15,.01),'#f6d59a',i*.09,.085,0,{ry:.4})}),
 ikanbakar:()=>jadi(b=>{b.add(sph(1,14),'#b5703a',0,.10,0,{s:[.20,.09,.05]}).add(box(.10,.13,.03,.01),'#8a4f28',-.22,.10,0,{rz:.785}).add(cyl(.013,.013,.60,6),'#e9c48a',0,-.02,0,{rz:0});for(let i=-1;i<2;i++)b.add(box(.02,.12,.105,.005),'#6b3a1e',i*.08,.10,0,{rz:.3})}),
 semangka:()=>jadi(b=>{b.add(cyl(.2,.2,.07,20),'#4f9a46',0,0,0,{rx:Math.PI/2}).add(cyl(.17,.17,.08,20),'#ef5a5a',0,0,0,{rx:Math.PI/2});for(let i=0;i<6;i++)b.add(sph(.016,6),'#3a2018',Math.cos(i)*.09,Math.sin(i)*.09,.045)}),
 dango:()=>jadi(b=>{b.add(cyl(.012,.012,.46,6),'#e9c48a',0,0,0);['#ffb3c4','#fffaf0','#a8cf7a'].forEach((c,i)=>b.add(sph(.075,10),c,0,.20-i*.13,0))}),
 jagung:()=>jadi(b=>{b.add(cyl(.05,.07,.32,12),'#ffd34f',0,.02,0);for(let i=0;i<5;i++)b.add(tor(.062,.012,TAU,12),'#e8a92c',0,-.10+i*.06,0,{rx:Math.PI/2});b.add(cyl(.016,.016,.2,6),'#e9c48a',0,-.22,0)}),
 kayu:()=>jadi(b=>{for(const[x,y]of[[-.1,0],[.1,0],[0,.15]])b.add(cyl(.09,.09,.62,10),'#8a5a34',x,y,0,{rz:Math.PI/2,ry:Math.PI/2}).add(cyl(.075,.075,.63,10),'#e0bd88',x,y,0,{rz:Math.PI/2,ry:Math.PI/2})}),
 batu:()=>jadi(b=>{b.add(lump(1,1,.2,2),'#9a938a',0,0,0,{s:[.24,.19,.20]}).add(lump(1,1,.2,4),'#b5aea3',.12,.08,.06,{s:[.13,.11,.12]})}),
 bijih:()=>jadi(b=>{b.add(lump(1,1,.2,3),'#7f7a74',0,0,0,{s:[.23,.18,.19]});for(const[x,y,z,c]of[[.1,.1,.1,'#ffd34f'],[-.1,.08,.12,'#e8894a'],[.02,.15,-.02,'#c9a8ff']])b.add(box(.09,.09,.09,.02),c,x,y,z,{rz:.7,rx:.5,g:1})}),
 gold:()=>jadi(b=>{b.add(sph(.17,12),'#a8703f',0,0,0).add(cyl(.07,.10,.09,10),'#c98d4e',0,.17,0).add(tor(.075,.016,TAU,12),'#ffd34f',0,.14,0,{rx:Math.PI/2}).add(cyl(.06,.06,.02,14),'#ffd34f',0,0,.165,{rx:Math.PI/2,g:1})}),
 amplop:()=>jadi(b=>{for(let i=0;i<3;i++)b.add(box(.17,.25,.02,.008),['#3f9a6a','#e0503f','#2f7fbf'][i],(i-1)*.09,0,i*.025,{rz:(1-i)*.22}).add(cyl(.03,.03,.012,10),'#ffd34f',(i-1)*.09,.02,.018+i*.025,{rx:Math.PI/2,g:1})}),
 telur:()=>jadi(b=>{b.add(sph(1,14),'#fdf3e0',0,0,0,{s:[.11,.15,.11],g:1})}),
 keranjang:()=>jadi(b=>{b.add(cyl(.23,.16,.19,14),'#b57d45',0,0,0).add(tor(.23,.025,TAU,18),'#8a5a34',0,.09,0,{rx:Math.PI/2});for(let i=0;i<5;i++)b.add(sph(.085,10),['#f0862a','#e8324c','#ffd34f','#7cb845','#f0862a'][i],Math.cos(i*1.26)*.10,.12,Math.sin(i*1.26)*.10)}),
 kado:()=>jadi(b=>{b.add(box(.28,.22,.28,.02),'#ff8fb0',0,0,0).add(box(.06,.225,.285,.01),'#fff6ea',0,0,0).add(box(.285,.225,.06,.01),'#fff6ea',0,0,0);for(const s of[-1,1])b.add(tor(.055,.018,TAU,10),'#fff6ea',s*.05,.15,0,{rz:s*.5})}),
 bunga:()=>jadi(b=>{b.add(cyl(.05,.11,.22,10),'#fff2dc',0,-.05,0,{rx:Math.PI});for(let i=0;i<6;i++){const a=i*TAU/6,r=i?.085:0;b.add(sph(.06,8),['#ff5f7f','#ffb3c4','#ffd34f'][i%3],Math.cos(a)*r,.12+(i%2)*.04,Math.sin(a)*r)}b.add(tor(.06,.015,TAU,10),'#e0503f',0,-.03,0,{rx:Math.PI/2})}),
 tangkai:()=>jadi(b=>{for(const[x,h,c,r]of[[-.07,.20,'#ff8fb0',-.22],[.07,.24,'#ffd34f',.2],[0,.32,'#ff5f7f',0]]){b.add(cyl(.012,.014,.34+h*.3,6),'#5a9a3e',x*.6,-.02,0,{rz:-r});for(let i=0;i<6;i++){const a=i*TAU/6;b.add(sph(1,8),c,x*1.7+Math.cos(a)*.065,h+Math.sin(a)*.065,0,{s:[.045,.045,.025]})}b.add(sph(.038,8),'#fff2a0',x*1.7,h,.02)}b.add(box(.13,.05,.02,.02),'#6fb04a',.08,-.06,0,{rz:.6}).add(box(.13,.05,.02,.02),'#6fb04a',-.08,-.10,0,{rz:-.6})}),
 jamur:()=>jadi(b=>{for(const[x,z,s]of[[-.06,0,1],[.10,.03,.7]]){b.add(cyl(.045*s,.06*s,.18*s,10),'#fff4e0',x,-.02,z).add(sph(1,14),'#e8463a',x,.09*s,z,{s:[.14*s,.10*s,.14*s]});for(const[a,e]of[[0,.5],[2,.4],[4,.6]])b.add(sph(.025*s,6),'#ffffff',x+Math.cos(a)*.09*s,.15*s,z+Math.sin(a)*.09*s)}}),
 papan:()=>jadi(b=>{b.add(box(.62,.05,.17,.015),'#c98f58',0,.03,0,{rz:.12}).add(box(.58,.05,.17,.015),'#b57c46',0,-.04,.02,{rz:-.06});for(const s of[-1,1])b.add(cyl(.014,.014,.02,8),DKK,s*.22,.065+s*.026,.03)}),
 sampah:()=>jadi(b=>{b.add(cyl(.065,.07,.26,12),'#8fd0e8',-.05,0,0,{rz:.25,g:1}).add(cyl(.03,.03,.06,10),'#e0503f',-.09,.16,0,{rz:.25}).add(cyl(.065,.065,.17,12),'#d6483c',.12,-.03,.02,{rz:-.2}).add(cyl(.06,.06,.012,12),'#c3cad2',.137,.055,.02,{rz:-.2})}),
 bintang:()=>jadi(b=>{for(let i=0;i<5;i++){const a=i*TAU/5;b.add(cyl(0,.075,.2,4),'#ffe27a',Math.sin(a)*.11,Math.cos(a)*.11,0,{rz:-a,em:.8})}b.add(sph(1,10),'#fff1a8',0,0,0,{s:[.11,.11,.06],em:.8})}),
 buahan:()=>jadi(b=>{for(const[x,y,c]of[[-.09,0,'#b06ad8'],[.09,0,'#b06ad8'],[0,.13,'#ffb43a'],[0,-.10,'#8fd86a']])b.add(sph(.10,12),c,x,y,0,{g:1})}),
 remah:()=>jadi(b=>{b.add(lump(1,1,.2,2),'#e8b86a',0,0,0,{s:[.20,.15,.16]}).add(lump(1,1,.2,4),'#d79a4a',.09,.08,.05,{s:[.10,.08,.09]})}),
 lumut:()=>jadi(b=>{for(let i=0;i<5;i++)b.add(lump(1,1,.25,i%6),['#5f7a34','#7f8a45','#4f6a2c'][i%3],Math.cos(i*1.3)*.13,(i%2)*.06,Math.sin(i*1.3)*.13,{s:[.17,.10,.15]})})
};
export const kaca=c=>jadi(b=>{b.add(box(.30,.38,.035,.01),c,0,0,0,{em:.35}).add(box(.34,.03,.05,.008),'#fff6e0',0,.19,0).add(box(.34,.03,.05,.008),'#fff6e0',0,-.19,0)});
// ---- tangan saja, menumpang di atas pose apa pun (berdiri, duduk, rebahan) ----
const gigit=t=>Math.max(0,Math.sin((t-.22)*Math.PI*2/.52))*S(.15,.35,t);
OVR.makan=(p,k,t)=>{const s=gigit(t);p[9]=-.92-s*.42;p[12]=-.92-s*.42;p[10]=.42;p[13]=-.42;p[11]=-1.05-s*.62;p[14]=-1.05-s*.62;p[7]=0;p[6]=.10-s*.12;p[19]+=s*.01};
OVR.minum=(p,k,t)=>{const s=S(.2,.5,t)*(1-S(1.35,1.6,t));p[12]=-.75-s*.72;p[13]=-.22-s*.52;p[14]=-1.05-s*.86;p[9]=-.25-s*.1;p[10]=-.12;p[11]=-.55;p[7]=0;p[6]=.06-s*.46+Math.sin(t*14)*.02*s};
// ---- pose ----
const L=(p,o)=>{for(const k in o)p[k]=o[k]};
Object.assign(POSE,{
 // mengelus: a hewan kecil (jongkok), b sedang (membungkuk), c besar (berdiri di sisinya)
 elusA(p,k){const s=Math.sin(k.at*6);L(p,{0:-.29,1:.30,15:-1.75,17:-1.75,16:2.1,18:2.1,12:-1.12+Math.cos(k.at*6)*.10,13:s*.28-.05,14:-.22,9:-.75,10:.20,11:-.95,6:.20,5:.08+s*.03,7:0})},
 elusB(p,k){const s=Math.sin(k.at*5.6);L(p,{0:-.10,1:.42,3:.08,15:-.55,17:-.25,16:.55,18:.4,12:-1.22+Math.cos(k.at*5.6)*.08,13:s*.38,14:-.14,9:-.55,10:.30,11:-1.1,6:.02,5:.08})},
 elusC(p,k){const s=Math.sin(k.at*4.6);L(p,{1:.10,3:.05,15:-.22,17:.10,16:.2,18:.1,12:-1.62+Math.cos(k.at*4.6)*.20,13:s*.30,14:-.16,9:-1.15,10:.10,11:-.30,6:-.08,5:.10+s*.03,4:s*.06})},
 // barang yang baru diambil diangkat di depan dada dan dilihat
 pamer(p,k){POSE.idle(p,k);L(p,{1:-.05,9:-1.30,12:-1.30,10:.26,13:-.26,11:-.95,14:-.95,6:.06,7:0,5:.09})},
 // membawa di depan dada, lalu menaruh ke bawah atau memasukkan setinggi pinggang
 bawa(p,k){POSE.idle(p,k);L(p,{1:-.04,9:-.95,12:-.95,10:.24,13:-.24,11:-.78,14:-.78,6:.14,7:0})},
 taruh(p,k){L(p,{0:-.24,1:.58,3:.16,15:-1.05,17:-.75,16:1.35,18:1.15,9:-1.0,12:-1.0,10:.16,13:-.16,11:-.12,14:-.12,6:-.08})},
 masuk(p,k){L(p,{0:-.05,1:.26,3:.08,15:-.45,17:.05,16:.45,18:.2,9:-1.28,12:-1.28,10:.16,13:-.16,11:-.14,14:-.14,6:.02})},
 beri(p,k){L(p,{1:.12,3:.05,15:-.30,17:.10,16:.25,18:.1,9:-1.32,12:-1.32,10:.20,13:-.20,11:-.20,14:-.20,6:.02,5:.07})},
 // jaring bergagang panjang: angkat, celup jauh ke depan, tarik ke badan, lalu tiriskan ke samping
 jaring(p,k){const t=k.at,a={1:-.06,4:-.12,9:-1.35,12:-1.05,11:-.35,14:-.75,15:-.25,17:.22},b={1:.40,4:.12,9:-1.45,12:-1.20,11:-.05,14:-.10,15:-.85,17:.18},c={1:-.16,4:-.05,9:-1.10,12:-.55,11:-.75,14:-1.15,15:-.55,17:.05},d={1:-.04,4:-.85,9:-1.45,12:-1.15,11:-.40,14:-.70,15:-.25,17:.15};
  if(t<.45)campur(p,a,b,S(.12,.42,t));else if(t<1.15)campur(p,b,c,S(.5,1.1,t));else campur(p,c,d,S(1.15,1.4,t));L(p,{10:.34,13:-.10,16:.55,18:.3,6:.12,0:-.08+(t>.5&&t<1.1?Math.sin(t*26)*.01:0)})},
 palu(p,k){const u=(k.at%.34)/.34,s=u<.55?S(0,.55,u):1-S(.55,.78,u);L(p,{0:-.08,1:.24-s*.10,3:.06,4:-s*.22,15:-.5,17:.05,16:.55,18:.3,12:-1.12-s*1.35,13:-.05,14:-.22-s*.75,9:-1.18,10:.22,11:-.22,6:.06})},
 obor(p,k){const s=S(.05,.35,k.at);L(p,{1:.05*s,3:-.02,15:-.22,17:.12,16:.2,18:.1,12:-.6-s*1.42,13:.02,14:-.75+s*.58,9:.12,10:-.32,11:-.35,6:-.05-s*.28,0:.012*s})},
 lempar(p,k){const t=k.at,u=t<.3?-S(0,.26,t):S(.3,.48,t);L(p,{1:u<0?.10:.12,4:u<0?u*-.35:-.2*u,15:-.35,17:.22,16:.35,18:.25,12:u<0?-u*.75:-1.95*u,13:.04,14:u<0?-.25:-.25,9:u<0?-.5:.25,10:-.2,11:-.5,6:-.12*Math.max(0,u)})},
 // menggantung hiasan: berjinjit, satu tangan menahan, satu mengaitkan
 gantung(p,k){const s=S(.1,.45,k.at)*(1-S(1.0,1.3,k.at)),w=Math.sin(k.at*11)*.05*s;POSE.idle(p,k);L(p,{0:.05*s,1:.08*s,12:-.9-s*1.65+w,13:-.05,14:-.7+s*.5,9:-.9-s*1.35,10:.14,11:-.7+s*.35,6:-.34*s,7:0,15:-.12*s,17:.10*s})},
 // menggoyang batang pohon dengan dua tangan
 goyang(p,k){const s=Math.sin(k.at*17)*(k.at<1.1?1:0);L(p,{0:-.08,1:.16+s*.10,3:.06+s*.04,15:-.55,17:.20,16:.60,18:.25,9:-1.45-s*.10,12:-1.45-s*.10,10:.16,13:-.16,11:-.30+s*.28,14:-.30+s*.28,6:-.12})},
 // memotong di talenan: tangan kiri menahan bahan, tangan kanan naik turun cepat
 potong(p,k){const s=Math.max(0,Math.sin(k.at*24.2-1.4));L(p,{0:-.03,1:.16,3:.06,15:-.18,17:.10,16:.18,18:.1,12:-1.02-s*.26,13:-.06,14:-.42-s*.28,9:-.98,10:.24,11:-.46,6:.34})},
 // memutar keran: dua tangan berlawanan mengikuti roda
 putar(p,k){const a=k.at*5.2,s=Math.sin(a),c=Math.cos(a);L(p,{0:-.12,1:.30,3:.08,4:s*.12,15:-.55,17:-.10,16:.65,18:.4,9:-1.10-c*.28,12:-1.10+c*.28,10:.05-s*.30,13:-.05-s*.30,11:-.35,14:-.35,6:.12})},
 tarik(p,k){const s=.5+.5*Math.cos(k.at*Math.PI*2/.62);L(p,{0:-.05-(1-s)*.12,1:.10+(1-s)*.12,15:-.3-(1-s)*.35,17:-.12-(1-s)*.35,16:.35+(1-s)*.6,18:.3+(1-s)*.6,9:-2.75+(1-s)*1.25,12:-2.75+(1-s)*1.25,10:.22,13:-.22,11:-.35-(1-s)*.95,14:-.35-(1-s)*.95,6:-.34+(1-s)*.3})},
 // naik kuda: tangan di pelana dan satu kaki di sanggurdi, tolak ke atas, ayun kaki, duduk
 naik(p,k){const u=k.at,a={0:0,1:.10,9:-2.05,12:-1.85,11:-.30,14:-.40,15:-1.55,16:1.55,17:.05,18:.05,6:-.18},b={0:.02,1:.42,9:-1.25,12:-1.20,11:-.25,14:-.25,15:-.10,16:.12,17:.55,18:.65,6:-.05},c={0:.04,1:.12,9:-1.0,12:-1.0,11:-.62,14:-.62,15:-.42,16:.55,17:-.42,18:.55,6:0};if(u<.62)campur(p,a,b,S(.34,.62,u));else campur(p,b,c,S(.64,.95,u));L(p,{10:.18,13:-.18})},
 // menahan ikan yang melawan: badan condong ke belakang, kaki menancap
 lawan(p,k){const s=Math.sin(k.t*15);L(p,{0:-.12,1:-.22+s*.02,3:-.06,2:s*.02,15:-.70,16:.85,17:.02,18:.40,12:-1.25+s*.03,13:-.10,14:-.45,9:-1.25+s*.03,10:.40,11:-.60,6:.12})},
 // ayunan: ay sudut, av kecepatan
 kepik(p,k){const s=Math.sin(k.t*3);L(p,{0:-.02+Math.abs(s)*.02,1:.42,3:.06,15:-.75,17:-.75,16:1.05,18:1.05,9:-1.55+s*.05,12:-1.55-s*.05,10:.12,13:-.12,11:-.25,14:-.25,6:-.42})}
});
// ---- alat ----
export const PANJANG=2.05;
// ---- jalannya tiap aksi: mengembalikan [pose, alat, arah] ----
const T_={ambil:1.55,elus:1.55,makan:1.85,minum:1.75,taruh:1.0,beri:1.25,jaring:1.6,palu:1.08,obor:1.25,lempar:.85,tarik:1.9,gantung:1.35,goyang:1.3,putar:1.4,masak:2.5};
export const ada=k=>k in T_,tumpang=k=>k==='makan'||k==='minum';
// A aksi, c konteks {x,y,z,ry,fx,fz,snd,scene,tangan(ka,ki)}
export function jalan(A,dt,c){const t=A.t,T=T_[A.k],kali=(s,f)=>{const n='w'+s;if(t>s&&!A[n]){A[n]=1;f()}},depan=(d,y)=>[c.x+c.fx*d,c.y+y,c.z+c.fz*d];let r=['idle',null];
 if(A.k==='elus')r=['elus'+(A.b||'B'),null];
 else if(A.k==='makan'){r=['idle',null];[.36,.88,1.40].forEach((s,i)=>kali(s,()=>{c.snd('sand',.35);const[x,y,z]=depan(.34,1.32);for(let j=0;j<5;j++)puff(x+rf(-.08,.08),y,z+rf(-.05,.05),A.c||'#f0d59a',{vx:rf(-.5,.5),vy:rf(.2,.8),vz:rf(-.3,.3),g:-5,l:.45,s:rf(.04,.07),a:1});A.sk=1-(i+1)*.24}))}
 else if(A.k==='minum'){for(const s of[.62,.90,1.18])kali(s,()=>c.snd('drip',.6))}
 else if(A.k==='taruh'){const m=(A.h||0)>.45;r=[t<.34?'bawa':t<.78?m?'masuk':'taruh':'idle',null];kali(.58,()=>{c.snd(A.s||'wood',.6);A.lp=1})}
 else if(A.k==='beri'){r=[t<.26?'bawa':t<1.02?'beri':'idle',null];kali(.70,()=>{A.lp=1})}
 else if(A.k==='ambil'){r=[t<.38?'pick':t<1.32?'pamer':'idle',null];kali(.62,()=>{const[x,y,z]=depan(.42,1.25);for(let j=0;j<6;j++)puff(x+rf(-.25,.25),y+rf(-.1,.25),z,'#fff3b0',{vy:.35,l:.6,s:.045,hot:1.7,a:1})})}
 else if(A.k==='jaring'){r=['jaring','jrg'];kali(.36,()=>c.snd('cipak',.6));kali(1.30,()=>c.snd('plop',.6))}
 else if(A.k==='palu'){r=['palu','pal'];for(const s of[.24,.58,.92])kali(s,()=>{c.snd(A.s||'wood',.8);const[x,y,z]=depan(.95,.72);for(let j=0;j<6;j++)puff(x+rf(-.12,.12),y,z+rf(-.1,.1),(A.c||['#e0bd88','#c4955f','#fff1c8'])[j%3],{vx:rf(-1,1),vy:rf(.8,2),vz:rf(-.7,.7),g:-7,l:.45,s:rf(.05,.10),a:1})})}
 else if(A.k==='obor'){r=['obor','obr'];kali(.62,()=>{c.snd('sw',.5);if(A.f)A.f()})}
 else if(A.k==='lempar'){r=['lempar',null];kali(.36,()=>{c.snd('sw',.4);if(A.f)A.f()})}
 else if(A.k==='tarik')r=['tarik',null];
 else if(A.k==='gantung')r=['gantung',null];
 else if(A.k==='masak'){const pt=t<1.0;r=[pt?'potong':'masak',pt?'psu':'sdk'];for(const s of[.22,.48,.74])kali(s,()=>{c.snd('wood',.5);const[x,y,z]=depan(.55,1.02);for(let j=0;j<3;j++)puff(x+rf(-.1,.1),y,z,A.w||'#f0a04a',{vx:rf(-.6,.6),vy:rf(.5,1.1),vz:rf(-.3,.3),g:-6,l:.4,s:.05,a:1})});for(const s of[1.15,1.6,2.05])kali(s,()=>c.snd('drip',.5));if(!pt&&Math.random()<dt*16){const[x,y,z]=depan(.62,1.25);puff(x+rf(-.15,.15),y,z,'#ffffff',{vy:rf(.5,1.0),vx:rf(-.12,.12),g:.1,l:1.1,s:rf(.09,.17),gr:.16,a:.5})}}
 else if(A.k==='goyang'){r=['goyang',null];kali(.5,()=>c.snd('sw',.4))}
 else if(A.k==='putar'){r=['putar',null];kali(.7,()=>c.snd('reel',.5))}
 return{r,habis:t>T}}
// benda di tangan mengikuti kedua tangan; saat lepas ia berpindah ke tujuan lalu hilang
const va=new THREE.Vector3(),vb=new THREE.Vector3();
export function pegang(A,K,c,dt){const m=A.m;if(!m)return;K.hand.getWorldPosition(va);K.handL.getWorldPosition(vb);
 if(A.k==='minum'){m.position.copy(va);m.position.x+=c.fx*.05;m.position.z+=c.fz*.05;m.position.y+=.05;const s=S(.25,.55,A.t)*(1-S(1.35,1.6,A.t));m.rotation.set(0,0,0);m.rotateY(c.ry);m.rotateX(-s*1.0);m.visible=A.t>.06&&A.t<1.68;return}
 if(A.k==='ambil'){m.position.addVectors(va,vb).multiplyScalar(.5);m.position.x+=c.fx*.10;m.position.z+=c.fz*.10;m.position.y+=.12;const q=S(1.22,1.45,A.t);m.position.y-=q*.35;m.position.x-=c.fx*q*.25;m.position.z-=c.fz*q*.25;m.rotation.set(0,c.ry+Math.sin(A.t*3)*.25,0);m.visible=A.t>.26&&A.t<1.44;m.scale.setScalar(Math.max(.01,(A.z||1)*S(.26,.44,A.t)*(1-q*.8)*(1+.12*Math.sin(Math.max(0,A.t-.5)*9)*Math.exp(-Math.max(0,A.t-.5)*4))));return}
 if(!A.lp){m.position.addVectors(va,vb).multiplyScalar(.5);m.position.x+=c.fx*(A.k==='makan'?.03:.12);m.position.z+=c.fz*(A.k==='makan'?.03:.12);m.position.y+=A.k==='makan'?.08:.10;m.rotation.set(0,c.ry,0);if(A.k==='makan'){A.sc=(A.sc??1)+((A.sk??1)-(A.sc??1))*Math.min(1,dt*14);m.scale.setScalar(A.t>1.5?Math.max(.01,A.sc*(1-S(1.5,1.7,A.t))):A.sc)}else m.scale.setScalar(S(0,.12,A.t)||.01);A.p0=m.position.clone();return}
 const g=A.tg||[c.x+c.fx*.95,c.y+(A.k==='beri'?.95:A.h||.08),c.z+c.fz*.95],u=Math.min(1,(A.lt=(A.lt||0)+dt)/(A.k==='beri'?.26:.16));m.position.lerpVectors(A.p0,va.set(...g),u);m.position.y+=Math.sin(u*Math.PI)*(A.k==='beri'?.10:.03);const e=A.lt-.24;m.scale.setScalar(A.k==='beri'?1-.35*u:e>0?Math.max(.01,1-e/.18):1);if(A.k==='beri'&&A.lt>.3)m.visible=false}
