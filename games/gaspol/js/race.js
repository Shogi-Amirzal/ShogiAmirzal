// Aturan balap: gerak kendaraan, bot, tabrakan, pemain jarak jauh
import {TAU,clamp,U,LOWQ} from './engine.js';
import {angDiff,RL,RH} from './track.js';
import {CH,makeKart,poseDriver} from './kart.js';
import {scene,FX} from './gfx.js';
import * as P from './fx.js';import {sfx} from './audio.js';import {NET} from './net.js';import {pecah} from './rintang.js';import {fase,awas} from './volkano.js';import {SJ,pukul,tembak,layak,sasaranP,tickS,tampilS,bersihS,kejadian,skillK} from './senjata.js';
export {pukul,tembak,layak,sasaranP,kejadian as event,SJ,skillK};
const PI=Math.PI,rf=(a,b)=>a+(b-a)*Math.random();
/* jumlah putaran menurut peta */export let LAPS=3;export const NR=8;
/* tingkat lawan: kecepatan maksimal selalu sama dengan pemain, bedanya di kepintaran.
   use: berani menikung, jeda: detik antar kelalaian, sl: lama lalai, ln: garis goyang, hin: peluang menghindar, re: jeda menyerang, ag: peluang menyerang, tg: menunggu saat jauh di depan, sb: selisih nyali jagoan dan yang santai, p0/p1: laju dikurangi (jagoan / tambahan untuk yang santai) */
export const LV=[{n:'Normal',ket:'Easygoing rivals, light obstacles.',use:.54,sb:.20,p0:.063,p1:.095,jeda:[2,4.4],sl:1.2,ln:2.6,hin:.45,re:[4,9],ag:.4,pk:.2,tg:1},{n:'Hard',ket:'Sharper rivals, more obstacles, bigger herds.',use:.66,sb:.24,p0:.075,p1:.12,jeda:[2.6,5.2],sl:1.15,ln:2,hin:.62,re:[2,4.6],ag:.7,pk:.25,tg:.8},{n:'Extreme',ket:'Ruthless rivals, obstacles everywhere, all moving faster.',use:.82,sb:.30,p0:.065,p1:.12,jeda:[8,15],sl:.7,ln:1.2,hin:1,re:[.8,2.4],ag:.85,pk:.4,tg:.8}];
/* semua kendaraan setara; pembedanya senjata dan ukuran badan */
const TOP=41.9,ACC=21,HND=1.56,GRIP=46;
export const R={on:false,st:'menu',K:[],me:null,t:0,cd:0,shots:[],nid:1,first:0,diff:0,W:null,ui:{}};
export const IN={l:0,r:0,d:0,b:0,a:0};
/* jalur yang sedang dilewati: jalan utama atau jalan pintas */export const TR=k=>k.B||R.W.tr;
const isMe=k=>k===R.me;export const mine=k=>k===R.me||(k.bot&&NET.mode!=='guest');
const msg=(t,d,c)=>R.ui.msg&&R.ui.msg(t,d,c);export const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
export const hum=[];
export const placeItems=W=>{R.W=W};
// ---- kart ----
export const gridPos=i=>[-6.2-(i>>1)*6.5-(i%2)*3,i%2?3.1:-3.1];
/* bot bertingkat: 0 jagoan, 1 paling santai; diacak tiap balapan */let BQ=0;
function newKart(i,e,hi){const tr=R.W.tr,h=CH[e.c],[s0,d]=gridPos(i),sj=tr.satu,s=sj?tr.S0+s0:tr.LEN+s0,p=tr.at(s,d);return{B:null,jl:0,i,c:e.c,h,bot:!!e.b,own:e.o||null,g:e.g|0,V:makeKart(scene,e.c,hi,e.g|0),x:p.x,y:p.y,z:p.z,ang:p.h,vh:p.h,v:0,vy:0,air:false,i0:i,bq:((i*3+BQ)%8)/7,i:tr.ix(Math.round(s/tr.DS)),slot:i,s,d,lap:sj?0:-1,prog:sj?s:s-tr.LEN,
 top:TOP,acc:ACC,hnd:HND,gr:GRIP,cp:1,cw:5+i*.3,cm:5+i*.3,gh:0,fly:0,mega:0,gep:0,shd:0,pn:0,ps:1,psh:0,wa:null,sb:0,kena:0,xr:0,sl:0,nl:rf(2,7),sat:0,pv:0,lic:0,lf:0,lt_:0,bo:0,spin:0,fin:0,fall:0,slip:0,sq:0,sqv:0,steer:0,off:0,ln:rf(-1.8,1.8),lt:0,ai:rf(1,3),ld:0,last:0,ty:0,net:null,sL:{},sR:{},rollA:0,pit:0,yaw:0}}
export function clearRace(){bersihS();R.K.forEach(k=>k.V.free());for(const t of R.shots)scene.remove(t.m);R.K=[];R.shots=[];R.me=null;P.clearFx();FX.boost=0;FX.flash=0}
export function setup(list,my){LAPS=R.W.def.lap||3;clearRace();BQ=Math.random()*8|0;R.K=list.map((e,i)=>newKart(i,e,i===my));R.me=R.K[my];R.on=true;R.st='wait';R.t=0;R.first=0;R.sp=-1;R.nid=1;R.rank=R.K.slice();return Promise.all(R.K.map(k=>k.V.ready))}
export function ranking(){return R.K.slice().sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog)}
export function boost(k,t,big){if(isMe(k)&&k.bo<=.15){sfx.boost(big?1.1:.8);buzz(20)}k.bo=Math.max(k.bo,t)}
/* kena serangan: oleng dan melambat, lalu kebal sebentar supaya tidak dikeroyok */
export function hit(k,o={}){const dur=o.dur||.9;if(k.spin>0||k.fin||k.fall>0||k.inv>0||k.mega>0)return false;k.spin=k.sp0=dur;k.inv=dur+3.1;k.v*=o.slow||.6;k.bo=0;if(o.push)k.psh=o.push;if(o.up){k.vy=o.up;k.air=true;k.pv=0}P.burst(k.x,k.y+1,k.z,['#ffd23f','#ff7a3c','#ffffff'],18);P.puffs(k.x,k.y,k.z,'#ffffff',8,1.3);if(isMe(k)){sfx.hit();buzz([90,30,90]);FX.hit=1}return true}
// ---- bot: mengikuti garis balap, lalai sesekali sesuai tingkat ----
function bot(k,dt){const M=R.W.tr,B=M.B,L=k.bot?LV[R.diff]:LV[1];k.lt-=dt;if(k.lt<0){k.lt=rf(1.2,3);k.ln=rf(-L.ln,L.ln);k.hd=Math.random()<L.hin}
 k.nl-=dt;if(k.nl<0){k.nl=rf(...L.jeda);k.sl=rf(.6,1.2)*L.sl;if(R.diff<2&&Math.random()<.5){k.ln=rf(3,4.2)*(Math.random()<.5?-1:1);k.lt=k.sl+.4}}if(k.sl>0)k.sl-=dt;
 /* pilih jalan pintas atau tidak, sekali tiap putaran */if(B&&!k.B){if(k.s<B.s0-40||k.s>B.s1)k.jl=0;else if(!k.jl&&k.s>B.s0-40&&k.s<B.s0)k.jl=Math.random()<[.12,.35,.6][k.bot?R.diff:1]&&(!R.W.kereta||!R.W.kereta.pintas||R.W.kereta.pintas(R.t))?1:-1;else if(k.s>B.m0+6)k.jl=-1}
 const la=(8+k.v*.34)*(k.B||k.jl>0&&k.s>B.s0?.72:1),tr=k.B?k.B:k.jl>0&&k.s+la>B.s0?B:M,sq=k.B||tr===M?TR(k).maju(k.s,la):k.s<B.s0?B.maju(B.s0,k.s+la-B.s0):B.maju(k.s,la),q=tr.q(sq),W2=q.cb?B.HW:M.HW;let d=clamp(q.ln+k.ln*(q.cb?.35:1),-W2+1.3,W2-1.3);
 /* bot memilih jalur: menghindari lumpur dan batu */if(M.def.zn&&!q.cb&&k.hd!==false){const u=M.w(k.s+la+6)/M.LEN;for(const z of M.def.zn)if(z[4]!=='abu'&&z[4]!=='es'&&u>z[0]&&u<z[1]&&d>z[2]-1.3&&d<z[3]+1.3){const A=z[2]-1.6,B_=z[3]+1.6,a=A>-W2+1,b=B_<W2-1;d=a&&b?(Math.abs(d-A)<Math.abs(d-B_)?A:B_):a?A:b?B_:d}}
 const elak=(s,x0,r)=>{const a=M.w(s-k.s);if(a<3||a>40)return;const w=r+k.V.r*.8+.5,x=x0-d;if(Math.abs(x)<w){let sd=x>0?-1:1;if(Math.abs(x0+sd*w)>W2-.6)sd=-sd;d=clamp(x0+sd*w,-W2+.9,W2-.9)}};
 if(k.hd!==false){for(const t of R.shots)if(t.w===3&&t.kn&&t.f!==k.slot)elak(t.s,t.d,3.4);for(const o of R.W.ob.L)if(!(o.t>0)&&!o.H&&!(o.J.kel==='seruduk'&&(R.t-o.t0<.2||R.t-o.t0>5.2))&&!o.B===!q.cb&&o.J.kel!=='tidur'&&o.J.kel!=='pental'&&(o.J.kel!=='sembur'||awas(o,R.t+Math.max(0,M.w(o.s-k.s))/Math.max(12,k.v)/(k.B?1.6:1))))elak(o.s,o.J.bola?R.W.ob.nanti(o,R.t+Math.max(0,M.w(o.s0-k.s))/Math.max(12,k.v)):o.d,o.J.bola?2.2:o.J.r);R.W.kereta&&R.W.kereta.hindar&&R.W.kereta.hindar(k,elak);if(!q.cb)d=R.W.ob.celah(k,d,W2);if(R.W.kereta&&R.W.kereta.arah)d=R.W.kereta.arah(k,d)}
 const p=tr.at(sq,d),a=angDiff(Math.atan2(p.x-k.x,p.z-k.z),k.vh);let st=clamp(-a*3,-1,1);
 /* menyerang */if(k.bot&&!k.fin&&R.st==='race'){k.ai-=dt;if(k.ai<=0){/* skill didahulukan; memukul hanya sesekali (pk) */const bs=k.cw<=0&&layak(k),bp=!bs&&k.cp<=0&&sasaranP(k);if(bs){if(Math.random()<L.ag)tembak(k);k.ai=rf(...L.re)}else if(bp){if(Math.random()<L.pk)pukul(k);k.ai=rf(1,2.2)}else k.ai=.12}}
 let kk=0;for(let j=4;j<=6+k.v*.75;j+=4)kk=Math.max(kk,Math.abs(tr.q(k.B||tr===M?TR(k).maju(k.s,j):k.s+j).ks));/* menunggu kereta */const K=R.W.kereta,sp=K&&!k.B&&!(k.gh>0||k.fly>0)&&(L.hin>=.8||(k.slot+k.lap)%3)?K.jaga(k):0;if(sp)return{st,ga:k.v<sp-1?undefined:false,br:k.v>sp+.5};return{st,ga:!(k.sl>0),br:!k.air&&kk>.012&&k.v>Math.sqrt(k.gr*(L.use-(L.sb||0)*k.bq)*(M.def.lv?.[k.bot?R.diff:1]??1)/kk)+1.5}}
const lift=(s,k)=>{if(k&&k.B)return 0;for(const r of R.W.rampS){const a=s-r+RL/2;if(a>0&&a<RL)return a/RL*RH}return 0};
// ---- rintangan ----
const kelT=o=>o.J.kel==='tidur';
/* tabrakan dengan benda atau hewan: badan mobil terangkat dan oleng, serpihan beterbangan. Sedang turbo atau raksasa: terobos tanpa melambat */
const KB={ringan:[.86,.30,0,.5],jalan:[.70,.55,2.6,.9],keras:[.48,.80,3.6,1.25],seruduk:[.55,.95,4.6,1.4],kokoh:[.36,.95,4.4,1.5]};
function tabrakan(k,o,dx,dz){/* satu rombongan cukup sekali: sesudah kena satu, sisanya bubar dan tidak menahan lagi */if(o.H){if(k.hk===o.H&&R.t<k.ht&&R.t>=k.ht-2)return;k.hk=o.H;k.ht=R.t+2}const J=o.J,O=R.W.ob,bal=k.bo>0||k.mega>0,terjang=J.kel==='seruduk'&&R.t-o.t0>.3&&R.t-o.t0<1.2,jn=J.kokoh?'kokoh':terjang?'seruduk':J.kel==='keras'||J.berat?'keras':J.kel==='ringan'?'ringan':'jalan',[lv,sp,vy,gc]=KB[jn];if(k.tb>0&&(J.kokoh||terjang))return;
 const sd=dx*Math.cos(k.vh)-dz*Math.sin(k.vh)>0?-1:1,me=isMe(k);if(J.kokoh&&!(k.mega>0)){/* hewan besar tidak bergeser, mobilnya yang terpental */o.gt=R.t;pecah(o,k,.7)}else O.lempar(o,k,jn==='ringan'?.6:1);
 if(!(bal&&!J.kokoh)&&!(k.mega>0)){if(!(k.tb>0)){k.v*=lv;if(vy&&!k.air){k.air=true;k.vy=vy;k.pv=0}if(!(k.spin>0)&&k.inv<=0){k.spin=k.sp0=sp;k.inv=sp}}
  if(terjang)k.psh=o.dv*17;else if(jn==='kokoh'||jn==='keras'){const s_=Math.sign(k.d-o.d)||1;k.psh=s_*(jn==='kokoh'?13:6)}k.tb=jn==='kokoh'||terjang?.9:.45}
 if(me){sfx.bunyi(J.bn||'kayu',1);sfx.gedebuk(gc);buzz(gc>1?[70,30,110]:gc>.6?55:25);FX.hit=Math.max(FX.hit,bal?gc*.6:gc);FX.henti=!NET.mode&&gc>.6&&!bal?.055+gc*.03:0;if(J.kt&&gc>.4)msg(J.kt,.75,'#fff3d6')}}
function rintang(k){if(k.gh>0||k.fly>0)return;const O=R.W.ob;for(const o of O.L){if(o.t>0||Math.abs(o.s-k.s)>14||kelT(o)&&!o.B!==!k.B)continue;const J=o.J,kel=J.kel;
 if(kel==='tidur'){if(!k.air&&Math.abs(o.s-k.s)<.9&&!(k.bp>0)&&k.v>9){k.bp=.4;k.air=true;k.vy=2.6+k.v*.05;k.v*=.95;if(isMe(k)){sfx.land();buzz(25)}}continue}
 const dx=o.x-k.x,dz=o.z-k.z,rr=(J.bola?o.r:J.r)+k.V.r*.72;if(dx*dx+dz*dz>rr*rr||k.y-o.y>(kel==='licin'?.4:J.bola?o.r*1.7:1.3)||/* batu sedang melambung: lewat di bawahnya */o.mt>2.1)continue;
 if(kel==='sembur'){/* hanya berbahaya saat menyembur */const f=fase(o,R.t);if(f>0&&f<.9&&hit(k,{dur:1.0,slow:.5,up:5})&&isMe(k))FX.hit=1;continue}
 if(kel==='licin'){{k.lic=.45;if(k.v>22)k.v*=.985;if(Math.random()<.5)P.smoke(k.x+rf(-1,1),k.y+.2,k.z+rf(-1,1),R.W.def.id==='forest'?'#7d5a3f':'#bfe4f5',{vx:rf(-3,3),vy:rf(2,5),vz:rf(-3,3),g:-14,l:.5,s:.35,gr:.6,a:.8});if(isMe(k)&&!(k.lw>R.t)){k.lw=R.t+.8;sfx.land()}}continue}
 if(kel==='pental'){if(!k.air||k.vy<0){k.air=true;k.y=Math.max(k.y,gyOf(k)+.1);k.vy=11.5;o.v=1;if(isMe(k)){sfx.hop();buzz(30)}P.puffs(o.x,o.y+1,o.z,'#ffd0e4',8,1.1)}continue}
 tabrakan(k,o,dx,dz)}if(k.tb>0)k.tb-=1/60;if(k.bp>0)k.bp-=1/60}
const gyOf=k=>TR(k).y(k.s)+lift(k.s,k);
// ---- gerak satu kart ----
export function drive(k,dt){let tr=TR(k);const L=tr.LEN;if(R.st!=='race'&&R.st!=='end'){k.v=0;return}
 let I=k.bot||k.fin||k.auto?bot(k,dt):{st:clamp((IN.r?1:0)-(IN.l?1:0)+IN.a,-1,1),br:!!IN.b};
 /* lewat garis finis jalur sekali jalan: mengerem di pelataran */if(R.W.tr.satu&&k.fin){const z=k.s-R.W.tr.SF;if(z>38+k.slot*7){I.ga=false;I.br=k.v>1.6;if(k.v<2.4)k.v=0}}
 tr=TR(k);/* skill Swap bisa memindahkan jalur */if(k.inv>0)k.inv-=dt;
 if(k.fall>0){k.fall-=dt;k.vy-=26*dt;k.y+=k.vy*dt;if(k.fall<=0){k.B=null;tr=R.W.tr;const s=k.back,p=tr.at(s,0);Object.assign(k,{x:p.x,z:p.z,y:p.y+5,ang:p.h,vh:p.h,i:tr.ix(Math.round(tr.w(s)/tr.DS)),s:tr.w(s),d:0,v:16,vy:0,air:true,spin:0,inv:1.6});k.prog=k.lap*L+k.s;k.V.root.visible=true;P.puffs(p.x,p.y+4,p.z,'#ffffff',14,1.4)}return}
 if(k.spin>0){k.spin-=dt;I.st*=.6;I.br=false}/* kena serangan: setir tetap hidup, hanya lebih berat */
 /* setir: masuk cepat, lepas lebih cepat lagi */const back=Math.abs(I.st)<Math.abs(k.steer)||I.st*k.steer<0,sr=dt*(back?11:5.5);k.steer+=clamp(I.st-k.steer,-sr,sr);const st=k.steer,T=tr.q(k.s);if(k.lic>0)k.lic-=dt;const li=(T.ic||k.zo==='es')&&!k.air&&!(k.fly>0),ice=li||(k.lic>0||k.zo==='abu')&&!k.air;/* di es: bantuan setir hampir hilang dan mobil terus meluncur ke arah semula */if(li!==!!k.li){k.li=li;if(li&&isMe(k)&&k.v>8&&!k.fin){sfx.es(1);if(!(k.esT>R.t)){R.ui.warn&&R.ui.warn('ICE!')}k.esT=R.t+9}}if(li&&isMe(k)&&k.v>8&&!(k.esS>R.t)&&!k.fin){k.esS=R.t+.22;sfx.es(.25+.75*clamp(Math.abs(angDiff(k.ang,k.vh))*4,0,1))}
 /* Pro: jalan hanya sedikit membantu, tikungan harus disetir sendiri. Bot selalu memakai bantuan biasa */const pro=R.pro&&k===R.me&&!k.auto&&!k.fin,As=pro?.34:.62,face=angDiff(k.ang,T.h),fol=!k.air&&k.spin<=0&&k.v>4&&Math.abs(face)<1.1;
 /* belok dibatasi daya cengkeram ban: makin kencang makin melebar. Mengerem memindahkan beban ke depan, jadi belok lebih tajam */
 const zo=k.air||k.fly>0?null:tr.zona(k.s,k.d);k.zo=zo;if(zo!=='air')k.cb_=0;
 const G=k.gr*(zo==='lumpur'||zo==='bubuk'?.85:1)*(I.br&&k.v>8?1.5:1)*(li?.95:ice?.84:1)*(k.off?.8:1),lim=G/Math.max(9,Math.abs(k.v)),wy=-st*Math.min(k.hnd,lim*1.12)*clamp(k.v/7,-.7,1)*(k.air?.3:1)+(fol?T.k*k.v*(li?.22:As)*(Math.abs(k.d)<tr.HW+1?1:.5):0),w=k.air?wy:clamp(wy,-lim,lim);k.ang+=w*dt;/* di udara arah ikut lengkung jalan, supaya mendarat di jalan */if(k.air&&k.spin<=0&&Math.abs(face)<1.1){const q=T.k*k.v*.85*dt;k.ang+=q;k.vh+=q}
 k.sat+=((k.air||k.v<12?0:clamp((Math.abs(wy)/lim-.72)/.4,0,1)*Math.abs(st))-k.sat)*(1-Math.exp(-dt*9));
 if(fol&&!li&&Math.abs(I.st)<.08)k.ang-=face*dt*(pro?.5:1.1);/* lepas setir: perlahan sejajar jalan */
 k.vh+=angDiff(k.ang,k.vh)*(1-Math.exp(-(k.air?1.2:li?1.75:ice?3.6:12.5)*dt));
 // kecepatan
 const off=!k.air&&!(k.fly>0)&&Math.abs(k.d)>tr.HW+.9&&!T.br&&!T.lp&&!(T.eo&&k.d*T.es>0);k.off=off;let top=k.top;
 /* bot yang jauh di depan menunggu sedikit; tidak ada bot yang melebihi kecepatan pemain */if(k.bot&&!k.fin){let ld=-1e9;for(const o of R.K)if(!o.bot&&!o.fin)ld=Math.max(ld,o.prog);if(ld>-1e8)top*=1-clamp((k.prog-ld-8)/220,0,.24)*LV[R.diff].tg;/* laju bot menurut tingkat dan peringkat kepiawaiannya; pm: seberapa berlaku di peta ini */top*=1-(LV[R.diff].p0+LV[R.diff].p1*k.bq)*((R.diff&&[0,R.W.def.ph,R.W.def.pe][R.diff])||(R.W.def.pm??1))}
 if(off&&k.bo<=0)top*=tr.def&&tr.def.off?.78:.6;/* lumpur berat, batu bikin terlonjak dan agak lambat */if(zo==='lumpur'||zo==='bubuk')top*=.70;else if(zo==='air'){top*=.84;if(isMe(k)&&!k.cb_){sfx.land()}k.cb_=1}else if(zo==='batu'){top*=.86;if(k.v>12&&Math.random()<dt*9){k.sqv-=1.6;k.psh+=(Math.random()-.5)*5;if(isMe(k)&&Math.random()<.4)buzz(12)}}if(k.B&&(T.br||k.B.gua&&T.ic))top*=k.B.lj;const air=R.W.kereta&&R.W.kereta.laju?R.W.kereta.laju(k):1;top*=air;/* papan jembatan gantung menahan laju */top*=1-.24*k.sat;/* keluar tikungan setelah mengerem: tarikan lebih kuat */k.xr=I.br&&k.v>14&&Math.abs(T.ks||0)>.008?1.1:Math.max(0,k.xr-dt);
 if(k.bo>0){k.bo-=dt;top=Math.max(top,k.top*air)+10.5*air;/* turbo juga tertahan air */if(k.v<top)k.v=Math.min(top,k.v+70*dt)}else if(k.gh>0||k.fly>0){top+=5;if(k.v<top)k.v=Math.min(top,k.v+40*dt)}
 if(I.br)k.v=Math.max(-9,k.v-(k.v>0?(li?13:27):14)*dt);else if(I.ga===false)k.v=Math.max(Math.min(k.v,12),k.v-7*dt);else if(k.spin<=0&&k.v<top)k.v=Math.min(top,k.v+k.acc*(k.xr>0?2.1:1)*dt*(1.45-.75*clamp(k.v/top,0,1)));if(k.v>top)k.v=Math.max(top,k.v-(off?30:k.sat>.2?15:10)*dt);k.v-=T.sl*9*dt;if(k.spin>0)k.v*=1-.8*dt;
 const os=k.s,ol=lift(os,k);k.x+=Math.sin(k.vh)*k.v*dt;k.z+=Math.cos(k.vh)*k.v*dt;if(k.psh){const c=tr.T[k.i];k.x+=c.rx*k.psh*dt;k.z+=c.rz*k.psh*dt;k.psh*=Math.exp(-4.5*dt);if(Math.abs(k.psh)<.3)k.psh=0}tr.locate(k);{const B=R.W.tr.B;if(B){B.pindah(k);tr=TR(k)}}
 // pagar
 const q=tr.T[k.i],ed=(k.B?(k.i<k.B.i0||k.i>k.B.i1)&&k.d*k.B.sd<0?99:q.ed:q.eo&&k.d*q.es>0?q.eo:q.ed)-(k.B?.8:.95)*k.V.r;if(Math.abs(k.d)>ed&&k.y>q.y-2){const sd=Math.sign(k.d),ex=k.d-sd*ed;k.x-=q.rx*ex;k.z-=q.rz*ex;k.d=sd*ed;const f=angDiff(k.vh,q.h),into=-Math.sin(f)*sd;if(into>.02&&k.v>0){const v0=k.v;k.v*=1-Math.min(.45,into*(into>.2?.6:.06));const fw=Math.abs(f)<PI/2;k.vh=fw?q.h+sd*.07:q.h+PI-sd*.07;if(fw&&angDiff(k.ang,q.h)*sd<.05)k.ang+=angDiff(q.h+sd*.12,k.ang)*Math.min(1,dt*3.5+into*.35);const wx=k.x+q.rx*sd*1.1,wz=k.z+q.rz*sd*1.1;for(let i=0;i<(into>.25?9:1);i++)P.glow(wx,k.y+.7,wz,'#ffd98a',{vx:rf(-4,4),vy:rf(1,6),vz:rf(-4,4),g:-16,l:rf(.2,.5),s:.22,hot:1.8});if(isMe(k)&&into>.2&&v0>12&&!(k.wt>0)){sfx.wall();buzz(40);k.wt=.3}}}if(k.wt>0)k.wt-=dt;
 // tinggi, tanjakan, celah
 const nl=lift(k.s,k),gy=tr.y(k.s)+nl,gap=tr.inGap(k.s);
 if(k.fly>0){/* melayang di atas jalan */k.air=false;k.pv=0;k.y+=(tr.y(k.s)+3.5-k.y)*(1-Math.exp(-dt*5))}else if(!k.air){if(ol>.9&&nl<.1&&k.v>0&&!k.B){k.air=true;k.y=tr.y(os)+RH;k.vy=k.v>14?6.2+k.v*.122:1;if(isMe(k))sfx.hop()}else if(gap){k.air=true;k.vy=0}else{/* puncak gundukan: jalan turun lebih cepat daripada jatuhnya mobil */const gv=nl>0?0:tr.sl(k.s)*k.v;if(k.pv>2.2&&k.pv-gv>30*dt&&k.v>20){k.air=true;k.vy=k.pv*1.05;k.y=Math.max(k.y,gy);if(isMe(k))sfx.hop()}else k.y=gy;k.pv=gv}}else k.pv=0
 if(k.air){k.vy-=27*dt;k.y+=k.vy*dt;
  if(k.y<=gy&&!gap&&k.y>gy-2.6){const hard=k.vy<-5;k.y=gy;k.air=false;k.sqv=-clamp(-k.vy*.35,0,4.5);k.vy=0;if(hard){P.puffs(k.x,k.y,k.z,U.uSn.value?'#ffffff':'#e9d3b0',10,1.2);if(isMe(k)){sfx.land();buzz(25)}}}
  if(k.y<tr.y(k.s)-7){k.fall=.9;k.back=tr.gap?tr.gap[1]+5:k.s;k.bo=0;k.air=false;if(isMe(k)){msg('Oops!',1);sfx.hit()}}}
 /* loncatan kecil tidak membuat booster terlewat */if((!k.air||k.y-gy<1.4)&&!(k.fly>0))for(const p of tr.pads)if(Math.abs(k.s-p.s)<3.9&&Math.abs(k.d-p.d)<2.9)boost(k,.8,1);
 rintang(k);R.W.kereta&&R.W.kereta.tabrak(k);R.W.kereta?.getar?.(k,R.t);
 // sesama kart: saling dorong
 for(const o of R.K){if(o===k||o.fall>0||o.gh>0||k.gh>0)continue;const dx=o.x-k.x,dz=o.z-k.z,d=Math.hypot(dx,dz);const rr=(k.V.r+o.V.r)*1.08;if(d<rr&&d>.01&&Math.abs(o.y-k.y)<1.8){/* yang besar lebih sulit terdorong */const m=clamp(.5+(o.V.r-k.V.r)*.42,.14,.86),ps=(rr-d)*m;k.x-=dx/d*ps;k.z-=dz/d*ps;if(!(k.bt>0)){k.bt=.35;P.burst((k.x+o.x)/2,k.y+.8,(k.z+o.z)/2,['#fff2b0'],5,.5);if(isMe(k)||isMe(o))sfx.wall()}}}if(k.bt>0)k.bt-=dt;
 {const M=R.W.tr;if(M.satu){if(!k.fin&&k.s>=M.SF){k.fin=R.t;NET.send('fin',{i:k.slot,t:k.fin});finish(k)}else if(isMe(k)&&!k.fin&&!k.dkt&&k.s>M.SF-520){k.dkt=1;R.ui.lap&&R.ui.lap(-1)}return}}
 if(k.lap>k.last&&!k.fin){k.last=k.lap;if(k.lap>=LAPS){k.fin=R.t;NET.send('fin',{i:k.slot,t:k.fin});finish(k)}else if(isMe(k)&&k.lap>0)R.ui.lap&&R.ui.lap(k.lap)}}
export function finish(k){if(!R.first)R.first=R.t;if(isMe(k)){k.auto=true;R.ui.fin&&R.ui.fin(ranking().indexOf(k)+1)}}
// ---- pemain lain: maju dengan kecepatan terakhir, dikoreksi halus ----
export const pack=k=>{const r=v=>Math.round(v*100)/100;return[k.slot,r(k.x),r(k.y),r(k.z),r(k.ang),r(k.vh),r(k.v),k.lap,r(k.s),r(k.d),k.B?1:0,0,(k.bo>0?1:0)|(k.spin>0?2:0)|(k.air||k.fly>0?4:0)|(k.inv>0&&k.spin<=0?8:0)|(k.fall>0?32:0)|(k.off?64:0),r(k.steer),k.kena]};
export function remote(k,dt){const n=k.net;if(!n)return;const a=n.a,M=R.W.tr,tr=a[10]&&M.B?M.B:M;k.B=tr===M?null:tr;n.age+=dt;const g=Math.min(n.age,.7),x=a[1]+Math.sin(a[5])*a[6]*g,z=a[3]+Math.cos(a[5])*a[6]*g,c=1-Math.exp(-dt*11);if(Math.hypot(x-k.x,z-k.z)>22){k.x=x;k.z=z;k.y=a[2]}k.x+=(x-k.x)*c;k.z+=(z-k.z)*c;k.ang+=angDiff(a[4],k.ang)*c;k.vh=a[5];k.v=a[6];const s=k.B?tr.maju(a[8],a[6]*g*.98):tr.w(a[8]+a[6]*g*.98);k.s=s;k.i=tr.ix(Math.round(k.B?tr.f(s):s/tr.DS));k.d=a[9];k.lap=a[7]+(a[8]+a[6]*g>=tr.LEN?1:0);k.prog=k.lap*tr.LEN+s;const f=a[12];k.air=!!(f&4);k.y+=((k.air||f&32?a[2]:tr.y(s)+lift(s,k))-k.y)*c;k.bo=f&1?.1:0;const sp=f&2;if(sp&&k.spin<=0){k.spin=k.sp0=.8;P.burst(k.x,k.y+1,k.z,['#ffd23f','#ff7a3c','#ffffff'],20)}if(k.spin>0)k.spin-=dt;k.inv=f&8?.3:0;k.off=!!(f&64);k.steer=a[13];k.kena=a[14];k.sat+=((!k.air&&k.v>20?clamp((Math.abs(k.steer)-.6)/.35,0,1):0)-k.sat)*(1-Math.exp(-dt*9))}
export function tickWorld(dt){R.W.ob.tick(R.t,dt);for(const k of R.K)if(!mine(k)&&!k.air)for(const o of R.W.ob.L)if(o.t<=0&&/ringan|keras|jalan|seruduk|lawan/.test(o.J.kel)&&!o.J.kokoh&&(o.x-k.x)**2+(o.z-k.z)**2<(o.J.r+k.V.r*.72)**2)R.W.ob.lempar(o,k);tickS(dt)}
// ---- tampilan kart ----
/* tiap kendaraan miring dengan caranya sendiri. [miring badan: + rebah ke dalam seperti motor, - terlempar ke luar; sudut roda sisi dalam terangkat; setengah lebar roda] */
const MR=[[-.9,.17,.85],[1.5,0,0],[-1.15,.12,.95],[-1,.105,1],[-.95,.085,1.1],[-1.05,.055,1],[-.8,.10,.7],[-.3,0,0],[-.9,.13,.8],[-1,.12,.9]];
/* sisi dalam terangkat hanya di tikungan tajam saat kencang, lalu jatuh berdebum. Murni tampilan: laju dan setir tidak berubah */
function angkat(k,dt){const[,mx,hw]=MR[k.c],t=k.V.tilt;if(!mx||!dt)return;const s=Math.sign(k.steer),kuat=!k.air&&!(k.fly>0)&&!(k.spin>0)&&!(k.mega>0)&&k.v>21&&k.sat>.72&&Math.abs(k.steer)>.75;
 k.lt_=kuat?k.lt_+dt:0;/* harus menikung penuh seperempat detik dulu */const naik=k.lt_>.24&&(!k.ls||k.ls===s||k.lf<.01);if(naik){k.ls=s;k.lfv=0;k.lf+=(mx-k.lf)*(1-Math.exp(-dt*4.2))}
 else if(k.lf>0){k.lfv=(k.lfv||0)+dt*1.9;k.lf-=k.lfv*dt;if(k.lf<=0){k.lf=0;if(k.lfv>.3){k.sqv-=1.5;if(Math.hypot(k.x-(R.me?R.me.x:0),k.z-(R.me?R.me.z:0))<45){const rx=-Math.cos(k.ang)*k.ls,rz=Math.sin(k.ang)*k.ls;P.puffs(k.x+rx*hw,k.y+.1,k.z+rz*hw,U.uSn.value?'#ffffff':'#dcc7a6',5,.7)}if(isMe(k)){sfx.gedebuk(.28);buzz(12)}}k.lfv=0;k.ls=0}}
 /* berputar pada roda sisi luar supaya roda itu tetap menapak */const a=-(k.ls||0)*k.lf,p=(k.ls||0)*hw;t.rotation.z=a;t.position.x=p*(1-Math.cos(a));t.position.y=-p*Math.sin(a)}
export function show(k,dt,near_){const V=k.V,tr=TR(k),q=tr.T[k.i],b=1-Math.exp(-dt*9),fx=Math.sin(k.ang),fz=Math.cos(k.ang),rx=-fz,rz=fx;V.root.position.set(k.x,k.y+.045+(V.ban||0),k.z);const ol=k.spin>0?k.spin/(k.sp0||.8):0;V.root.rotation.y=k.ang+Math.sin((1-ol)*17)*.55*ol;V.root.rotation.z=Math.sin((1-ol)*17+.8)*.20*ol;tampilS(k,dt);/* api dan gelembung ikut naik turun bersama gelombang gempa */{const g=U.uGp.value,w=g.x>0?g.x*Math.sin(Math.hypot(k.x-g.z,k.z-g.w)*.26-g.y):0;if(w||k.gwv){k.gwv=w;for(const z of[V.bub,...V.fl]){z.userData.y0??=z.position.y;z.position.y=z.userData.y0+w/(k.zm||1)}}}
 k.zm=(k.zm??1)+((k.mega>0?2.1:1)-(k.zm??1))*b;k.gp=(k.gp??1)+((k.gep>0?.32:1)-(k.gp??1))*(1-Math.exp(-dt*16));V.root.scale.setScalar(k.zm);angkat(k,dt);const on=lift(k.s,k)>0&&!k.air&&!(k.fly>0),pt=k.air?clamp(-k.vy*.028,-.32,.36):-Math.atan(q.sl)-(on?.25:0)-(k.bo>0?.05:0)+clamp(((k.v0??k.v)-k.v)/Math.max(dt,.008)*.0028,-.05,.10);k.v0=k.v;k.pit+=(pt-k.pit)*b;V.tilt.rotation.x=k.pit;const slide=-k.steer*(.07+.16*(k.sat||0))*clamp(k.v/26,0,1);k.yaw+=(slide-k.yaw)*b;V.body.rotation.y=k.yaw;k.rollA+=(clamp(k.steer*(.07+.10*(k.sat||0)),-.2,.2)*clamp(k.v/26,0,1)-k.rollA)*b;V.hull.rotation.z=k.rollA*MR[k.c][0];
 // pegas badan
 k.sqv+=(-k.sq*190-k.sqv*15)*dt;k.sq+=k.sqv*dt;k.sq=clamp(k.sq,-.3,.25);const lb=1+(1-k.gp)*.35;V.hull.scale.set((1-k.sq*.35)*lb,(1+k.sq)*k.gp,(1-k.sq*.35)*lb);V.hull.position.y=Math.sin(R.t*34+k.slot*2)*.010*clamp(k.v/20,0,1)+(k.off?Math.sin(R.t*47+k.slot)*.045*clamp(k.v/14,0,1):0);

 for(const w of V.wheels){w.sp.rotation.x+=k.v*dt/w.r;if(w.f)w.w.rotation.y+=(-k.steer*.48-w.w.rotation.y)*b}
 V.bub.visible=k.inv>0&&k.spin<=0;for(const f of V.fl){f.visible=k.bo>0;if(f.visible)f.scale.set(.85+Math.random()*.3,.85+Math.random()*.3,.6+Math.random()*.45)}
 poseDriver(V,k.fin&&R.t-k.fin<9?'win':k.spin>0?'sad':'ride',R.t+k.slot*3,dt,k.steer);
 if(!near_)return;const bx=k.x-fx*1.15,bz=k.z-fz*1.15;
 // cipratan ban menurut permukaan: salju mengepul, es berkilau, tanah dan rumput terlempar, aspal berasap waktu ngepot
 /* selesai dihantam bola salju: serpihan salju rontok dari badan mobil */if(k.slj>0){k.slj-=dt;for(let q=0;q<2;q++)if(Math.random()<k.slj)P.smoke(k.x+rf(-1,1),k.y+rf(.8,2.2),k.z+rf(-1,1),'#ffffff',{vx:rf(-2,2),vy:rf(0,2),vz:rf(-2,2),g:-9,l:rf(.4,.8),s:rf(.2,.5),a:.95})}
 const sn=U.uSn.value>0,es=sn&&(!!tr.q(k.s).ic||k.zo==='es'),mal=U.uN.value>.4,tn=clamp(Math.abs(k.steer)*k.v/24,0,1),al=!k.air&&!(k.fly>0)&&k.v>5&&!k.fin,ps=(LOWQ?.5:1)*(isMe(k)?1:.55)*Math.min(2,dt*60),kn=c=>Math.random()<c*ps;let jj=0;
 if(al)for(const s of[-1,1]){const x=bx+rx*s,z=bz+rz*s,lp=clamp(k.v/30,.25,1.1);
  if(es){jj=.6;const gs=clamp(Math.abs(angDiff(k.ang,k.vh))*3,0,1);if(kn(.15+.8*gs))P.smoke(x,k.y+.15,z,'#eaf7ff',{vx:rf(-1,1)+Math.sin(k.vh)*3,vy:rf(1,3),vz:rf(-1,1)+Math.cos(k.vh)*3,g:-7,l:rf(.3,.6),s:rf(.15,.35),gr:1.5,a:.85});if(kn(.12+.5*tn))P.glow(x,k.y+.16,z,Math.random()<.5?'#c9f1ff':'#ffffff',{vx:rf(-1.5,1.5)-fx*2,vy:rf(1,3),vz:rf(-1.5,1.5)-fz*2,g:-9,l:rf(.25,.5),s:rf(.14,.26),hot:1.4})}
  else if(sn){jj=.5;if(k.zo==='bubuk'&&kn(.95))for(let q=0;q<2;q++)P.smoke(x+rx*s*.4,k.y+.4,z+rz*s*.4,'#ffffff',{vx:rx*s*rf(1,5)-fx*3,vy:rf(3,7)*lp,vz:rz*s*rf(1,5)-fz*3,g:-9,l:rf(.5,1),s:rf(.3,.8),gr:1.8,a:.85});if(kn(.55+.4*tn))P.smoke(x,k.y+.42,z,Math.random()<.45?'#c9dcf4':'#ffffff',{vx:rf(-1,1)-fx*3*lp+rx*k.steer*2.5,vy:rf(1.2,2.8)*lp,vz:rf(-1,1)-fz*3*lp+rz*k.steer*2.5,g:-.6,l:rf(.45,.85),s:rf(.32,.56),gr:1.9+tn,a:.6,dr:1});if(kn(.28+.35*tn))P.smoke(x,k.y+.2,z,Math.random()<.5?'#ffffff':'#d5e4f7',{vx:rf(-2,2)-fx*2,vy:rf(3,5.5)*lp,vz:rf(-2,2)-fz*2,g:-15,l:rf(.35,.6),s:rf(.10,.18),a:1})}
  else if(tr.def&&tr.def.off&&!k.off||k.zo){/* offroad: debu tebal, lumpur muncrat, abu mengepul */jj=.4;const lu=k.zo==='lumpur',ai=k.zo==='air',ab=k.zo==='abu'||tr.def&&tr.def.kwh&&k.s/tr.LEN>tr.def.kwh[0]&&k.s/tr.LEN<tr.def.kwh[1];if(ai){for(let q=0;q<2;q++)if(kn(.9))P.smoke(x+rx*s*.4,k.y+.5,z+rz*s*.4,Math.random()<.5?'#f4fbf8':'#cfe6e0',{vx:rx*s*rf(2,6)-fx*2,vy:rf(4,9)*lp,vz:rz*s*rf(2,6)-fz*2,g:-19,l:rf(.4,.8),s:rf(.16,.42),gr:1.4,a:.85})}else if(lu){if(kn(.75))P.smoke(x,k.y+.2,z,Math.random()<.5?'#4a3222':'#6b4a30',{vx:rf(-2.6,2.6)-fx*3,vy:rf(3.5,7.5)*lp,vz:rf(-2.6,2.6)-fz*3,g:-18,l:rf(.4,.75),s:rf(.14,.30),a:1})}else{if(kn(.62+.3*tn))P.smoke(x,k.y+.25,z,ab?(Math.random()<.5?'#8b7a70':'#a3938a'):(Math.random()<.5?'#d2a878':'#e0bd92'),{vx:rf(-1.2,1.2)-fx*3*lp,vy:rf(.8,2.4)*lp,vz:rf(-1.2,1.2)-fz*3*lp,g:-1.2,l:rf(.7,1.25),s:rf(.45,.85),gr:2.8,a:.34,dr:1});if(kn(.2))P.smoke(x,k.y+.2,z,ab?'#4a3f3a':'#8a5f3c',{vx:rf(-2,2)-fx*2,vy:rf(3,6)*lp,vz:rf(-2,2)-fz*2,g:-17,l:rf(.35,.6),s:rf(.09,.17),a:1})}}
  else if(k.off){jj=.55;if(kn(.42+.3*tn))P.smoke(x,k.y+.18,z,mal?'#8a6a58':'#cfa673',{vx:rf(-1,1)-fx*2.5*lp,vy:rf(1,2.6)*lp,vz:rf(-1,1)-fz*2.5*lp,g:-2.5,l:rf(.45,.85),s:rf(.40,.75),gr:2,a:.55,dr:1});if(kn(.34))P.smoke(x,k.y+.2,z,Math.random()<.5?(mal?'#3f8a62':'#6fae38'):(mal?'#4a332c':'#7d4d28'),{vx:rf(-2,2)-fx*2,vy:rf(3.5,6.5)*lp,vz:rf(-2,2)-fz*2,g:-17,l:rf(.4,.7),s:rf(.11,.20),a:1})}
  else if((k.v<17&&R.st==='race'&&kn(.22))||(tn>.8&&kn(.16)))P.smoke(x,k.y+.2,z,'#ffffff',{vy:rf(.4,1.2),l:.6,s:.5,gr:2,a:.32})}
 const sk=!k.air&&(k.spin>0||(k.sat||0)>.72&&k.v>20)&&k.v>6?1:0;const jk=sk||(al&&jj&&isMe(k)?jj:0);k.st=(k.st||0)+dt;if(k.st>(sk?.035:.05)||!jk){k.st=0;for(const s of[-1,1])P.skid(s<0?k.sL:k.sR,bx+rx*s*1.04,k.y+.075,bz+rz*s*1.04,rx,rz,.2,jk)}}
