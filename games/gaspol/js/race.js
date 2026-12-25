// Aturan balap: gerak kart, drift, item, bot, tabrakan, pemain jarak jauh
import {THREE,TAU,clamp,lerp,sst,Bd,box,sph,cyl,tor,tube,VC,U,KP} from './engine.js';
import {angDiff} from './track.js';
import {CH,makeKart,poseDriver} from './kart.js';
import {scene,FX} from './gfx.js';
import * as P from './fx.js';import {sfx} from './audio.js';import {NET} from './net.js';
const PI=Math.PI,rf=(a,b)=>a+(b-a)*Math.random();
export const LAPS=3,NR=8,ITEMS=['turbo','triple','fire','trap','shield','storm','star'];
export const R={on:false,st:'menu',K:[],me:null,t:0,cd:0,traps:[],shots:[],nid:1,first:0,diff:1,W:null,ui:{},boxes:[],gems:[]};
export const IN={l:0,r:0,d:0,b:0,a:0};
const isMe=k=>k===R.me;export const mine=k=>k===R.me||(k.bot&&NET.mode!=='guest');
const msg=(t,d,c)=>R.ui.msg&&R.ui.msg(t,d,c);export const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
export const hum=[];
// ---- kotak item, kristal ----
const D=new THREE.Object3D();let boxM,gemM,qm;
function qtex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,256,256);[['#ff5fa8',0],['#ffc42e',.35],['#5fe08a',.65],['#4db8ff',1]].forEach(a=>q.addColorStop(a[1],a[0]));g.fillStyle=q;g.fillRect(0,0,256,256);g.lineWidth=22;g.strokeStyle='#fffbe8';g.strokeRect(11,11,234,234);g.font='800 190px "Baloo 2",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=30;g.strokeStyle='#4a1f8a';g.strokeText('?',128,142);g.fillStyle='#fff';g.fillText('?',128,142);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function placeItems(W){R.W=W;const tr=W.tr;if(!qm){const t=qtex();qm=new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.55,roughness:.2,metalness:.1,transparent:true,opacity:.93})}
 qm.envMap=KP.envMap;R.boxes=[];R.gems=[];for(const u of W.def.box)for(const d of[-4.8,-1.6,1.6,4.8]){const p=tr.at(u*tr.LEN,d);R.boxes.push({x:p.x,y:p.y+1.35,z:p.z,t:0,o:d})}for(const[u,d]of W.def.gem)for(let i=0;i<5;i++){const p=tr.at(u*tr.LEN+i*3.6,d);R.gems.push({x:p.x,y:p.y+1.05,z:p.z,t:0,o:i})}
 boxM=new THREE.InstancedMesh(new THREE.BoxGeometry(1.55,1.55,1.55),qm,R.boxes.length);const b=new Bd();b.add(cyl(0,.42,.62,6),'#38d8ff',0,.31,0,{em:.55,g:.8});b.add(cyl(.42,0,.62,6),'#1fa8f0',0,-.31,0,{em:.4,g:.6});gemM=new THREE.InstancedMesh(b.geo(),KP,R.gems.length);for(const m of[boxM,gemM]){m.frustumCulled=false;m.castShadow=true;W.g.add(m)}}
export function tickItems(T,dt){const go=(L,m,f)=>{L.forEach((b,i)=>{let s=1;if(b.t>0){b.t-=dt;s=0}else if(b.p<1)s=b.p=Math.min(1,(b.p||0)+dt*4);f(b,s||.0001);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true};if(!boxM)return;
 go(R.boxes,boxM,(b,s)=>{D.position.set(b.x,b.y+Math.sin(T*2.2+b.o)*.16,b.z);D.rotation.set(Math.sin(T*1.4+b.o)*.22,T*1.5+b.o,.3);D.scale.setScalar(s)});go(R.gems,gemM,(b,s)=>{D.position.set(b.x,b.y+Math.sin(T*3+b.o*.7)*.12,b.z);D.rotation.set(0,T*2.6+b.o*.4,0);D.scale.setScalar(s)})}
// ---- kart ----
export const gridPos=i=>[-6.2-(i>>1)*6.5-(i%2)*3,i%2?3.1:-3.1];
function newKart(i,e,hi){const tr=R.W.tr,h=CH[e.c],[s0,d]=gridPos(i),s=tr.LEN+s0,p=tr.at(s,d);return{i,c:e.c,h,bot:!!e.b,own:e.o||null,V:makeKart(scene,e.c,hi),x:p.x,y:p.y,z:p.z,ang:p.h,vh:p.h,v:0,vy:0,air:false,i0:i,i:tr.ix(Math.round(s/tr.DS)),slot:i,s,d,lap:-1,prog:s-tr.LEN,
 top:31.5+h.s*.75,acc:12+h.a*2.4,hnd:1.62+h.h*.13,bo:0,dr:0,ch:0,lv:0,spin:0,sh:0,star:0,it:null,use:0,roll:0,gem:0,fin:0,tr:0,tk:false,dW:0,fall:0,slip:0,hop:0,sq:0,sqv:0,steer:0,off:0,ln:rf(-1.8,1.8),lt:0,ai:rf(1,3),sk:rf(.965,1.01),ld:0,last:0,ty:0,net:null,sL:{},sR:{},rollA:0,pit:0,yaw:0}}
export function clearRace(){R.K.forEach(k=>k.V.free());for(const t of[...R.traps,...R.shots])scene.remove(t.m);R.K=[];R.traps=[];R.shots=[];R.me=null;P.clearFx();FX.boost=0;FX.flash=0}
export function setup(list,my){clearRace();R.K=list.map((e,i)=>newKart(i,e,i===my));R.me=R.K[my];R.on=true;R.st='wait';R.t=0;R.first=0;R.sp=-1;R.nid=1;R.rank=R.K.slice();for(const b of[...R.boxes,...R.gems]){b.t=0;b.p=1}return Promise.all(R.K.map(k=>k.V.ready))}
export function ranking(){return R.K.slice().sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog)}
export function boost(k,t,big){if(isMe(k)&&k.bo<=.15){sfx.boost(big?1.1:.8);buzz(20)}k.bo=Math.max(k.bo,t)}
function hit(k,dur=1.25){if(k.spin>0||k.fin||k.star>0||k.inv>0)return false;if(k.sh>0){k.sh=0;P.burst(k.x,k.y+1,k.z,['#8fe9ff','#ffffff'],20);if(isMe(k))sfx.shield();return false}k.spin=k.sp0=dur;k.inv=dur+1.2;k.v*=.32;k.bo=0;k.dr=0;k.ch=0;k.lv=0;const g=Math.min(3,k.gem);k.gem-=g;P.burst(k.x,k.y+1,k.z,['#ffd23f','#ff7a3c','#ffffff'],24);P.puffs(k.x,k.y,k.z,'#ffffff',10,1.4);k.vy=6.5;k.air=true;if(isMe(k)){sfx.hit();buzz([120,40,120]);FX.hit=1}return true}
function give(k){const r=R.rank.indexOf(k),n=R.K.length,q=r/(n-1),P_=r===0?['trap','trap','shield','turbo']:q<.4?['fire','turbo','shield','trap','fire','triple']:q<.75?['triple','fire','turbo','shield','fire','star']:['triple','star','storm','triple','fire','star'];k.roll=isMe(k)?1.25:.6;k.nx=P_[Math.random()*P_.length|0]}
export function useItem(k){if(!k.it||k.roll>0||k.spin>0||k.fall>0||R.st!=='race'||k.fin)return;const it=k.it;if(it==='triple'){boost(k,.95);if(--k.use<=0)k.it=null}else{k.it=null;if(it==='turbo')boost(k,1.8,1);else if(it==='shield'){k.sh=9;if(isMe(k))sfx.shield()}else if(it==='star'){k.star=6;k.spin=0;if(isMe(k))sfx.star()}
  else{const e={k:it,f:k.slot,id:k.slot+'-'+(R.nid++),s:k.s,d:k.d};if(it==='fire'){const j=R.rank.indexOf(k);e.to=j>0?R.rank[j-1].slot:-1}if(it==='trap'){const p=R.W.tr.at(k.s-4.2,k.d);e.x=p.x;e.y=p.y;e.z=p.z}if(it==='storm')e.p=k.prog;event(e);NET.send('ev',e)}}R.ui.item&&R.ui.item()}
/* kulit pisang */
function pisang(){const b=new Bd();for(let i=0;i<4;i++){const a=i/4*TAU+.4,c=Math.cos(a),s=Math.sin(a);for(const[y,w,cl]of[[0,.085,'#ffd21f'],[-.025,.07,'#fff3c0']])b.add(tube([[0,.34+y,0],[c*.14,.33+y,s*.14],[c*.28,.16+y,s*.28],[c*.42,.05+y,s*.42]],w,8,7),cl)}b.add(cyl(.035,.055,.16,8),'#8a6a1c',0,.44,0);return b.geo()}
let trapG,fireG;const fireM=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.5,.25)});
export function event(e){const me=R.me;if(e.k==='trap'){trapG??=pisang();const m=new THREE.Mesh(trapG,VC);m.position.set(e.x,e.y,e.z);m.scale.setScalar(.01);m.castShadow=true;scene.add(m);R.traps.push({id:e.id,m,arm:.55,a:0});if(e.f===me?.slot)sfx.trap()}
 else if(e.k==='fire'){fireG??=new THREE.IcosahedronGeometry(.62,2);const m=new THREE.Mesh(fireG,fireM);scene.add(m);const p=R.W.tr.at(e.s+3,e.d);m.position.set(p.x,p.y+1,p.z);R.shots.push({id:e.id,m,s:e.s+3,d:e.d,to:e.to,f:e.f,l:5.5});if(me&&(e.f===me.slot||e.to===me.slot))sfx.fire();if(me&&e.to===me.slot)R.ui.warn&&R.ui.warn()}
 else if(e.k==='storm'){FX.flash=.7;sfx.storm();if(me&&e.f!==me.slot)msg('KESAMBAR PETIR!',1.1,'#8fd8ff');for(const k of R.K)if(k.slot!==e.f&&k.prog>e.p&&!k.fin){P.bolt(k.x,k.y,k.z);if(mine(k))hit(k,1)}}
 else if(e.k==='gone'){for(const L of[R.traps,R.shots]){const i=L.findIndex(t=>t.id===e.id);if(i>=0){const q=L[i].m.position;P.burst(q.x,q.y+.5,q.z,L===R.shots?['#ff7a1c','#ffd23f','#ffffff']:['#ff5d7d','#fff4e0'],22);P.puffs(q.x,q.y,q.z,L===R.shots?'#ffb27a':'#ffe0e8',8,1.2);scene.remove(L[i].m);L.splice(i,1)}}}}
const gone=id=>{const e={k:'gone',id};event(e);NET.send('ev',e)};
const near=(k,p,r)=>{const x=k.x-p.x,z=k.z-p.z;return x*x+z*z<r*r&&Math.abs(k.y+1-p.y)<2.8};
const take=(o,t,c)=>{o.t=t;o.p=0;P.burst(o.x,o.y,o.z,c,12,.75)};
// ---- bot: mengikuti garis balap, benar-benar drift di tikungan ----
function bot(k,dt){const tr=R.W.tr;k.lt-=dt;if(k.lt<0){k.lt=rf(1.2,3);k.ln=rf(-2.2,2.2);/* hindari jebakan, incar kotak */if(!k.it)for(const u of R.W.def.box){const a=tr.w(u*tr.LEN-k.s);if(a>12&&a<70){k.ln=[-4.8,-1.6,1.6,4.8][k.slot%4]-tr.q(k.s+a).ln;k.lt=a/28}}}
 const la=8+k.v*.34,q=tr.q(k.s+la);let d=clamp(q.ln+k.ln,-tr.HW+1.3,tr.HW-1.3);for(const t of R.traps){const a=tr.w(0);const x=t.m.position,dx=x.x-k.x,dz=x.z-k.z;if(dx*dx+dz*dz<500&&dx*Math.sin(k.ang)+dz*Math.cos(k.ang)>0)d+=(k.slot%2?1.6:-1.6)}
 const p=tr.at(k.s+la,d),a=angDiff(Math.atan2(p.x-k.x,p.z-k.z),k.vh),st=clamp(-a*3,-1,1),bend=angDiff(tr.at(k.s+30,0).h,tr.at(k.s+4,0).h);let dr=k.dr!==0;
 if(!k.dr&&Math.abs(bend)>.55&&Math.sign(-bend)===Math.sign(st)&&Math.abs(st)>.15&&k.v>20)dr=true;if(k.dr&&(st*k.dr<-.35||Math.abs(bend)<.12&&k.lv>0||Math.abs(k.d)>tr.HW))dr=false;
 if(k.it&&k.roll<=0){k.ai-=dt;if(k.ai<0){const str=Math.abs(bend)<.3;if(k.it==='trap'||k.it==='shield'||str){useItem(k);k.ai=rf(.8,3.5)}}}
 return{st,dr,br:false}}
const lift=(s)=>{for(const r of R.W.rampS){const a=s-r+3;if(a>0&&a<6)return a/6*1.5}return 0};
// ---- gerak satu kart ----
export function drive(k,dt){const tr=R.W.tr,L=tr.LEN;if(R.st!=='race'&&R.st!=='end'){k.v=0;return}
 let I=k.bot||k.fin||k.auto?bot(k,dt):{st:clamp((IN.r?1:0)-(IN.l?1:0)+IN.a,-1,1),dr:!!IN.d,br:!!IN.b};
 if(k.inv>0)k.inv-=dt;if(k.star>0)k.star-=dt;if(k.sh>0)k.sh-=dt;
 if(k.fall>0){k.fall-=dt;k.vy-=26*dt;k.y+=k.vy*dt;if(k.fall<=0){const s=k.back,p=tr.at(s,0);Object.assign(k,{x:p.x,z:p.z,y:p.y+5,ang:p.h,vh:p.h,i:tr.ix(Math.round(tr.w(s)/tr.DS)),s:tr.w(s),d:0,v:16,vy:0,air:true,spin:0,inv:1.6});k.prog=k.lap*L+k.s;k.V.root.visible=true;P.puffs(p.x,p.y+4,p.z,'#ffffff',14,1.4)}return}
 const pr=I.dr&&!k.dW;k.dW=I.dr;if(k.spin>0){k.spin-=dt;I={st:0,dr:false,br:false}}
 k.steer+=clamp(I.st-k.steer,-dt*8,dt*8);const st=k.steer,T=tr.q(k.s),ice=T.ic&&!k.air;
 if(pr&&!k.air&&k.v>8){k.hop=.24;if(isMe(k))sfx.hop()}if(k.hop>0)k.hop-=dt;
 if(I.dr&&!k.dr&&!k.air&&k.v>13&&Math.abs(I.st)>.25&&k.spin<=0){k.dr=I.st>0?1:-1;k.ch=0;k.lv=0}
 if(k.dr&&(!I.dr||k.v<9)){if(k.lv>0&&k.v>=9){boost(k,[0,.75,1.25,1.95][k.lv],k.lv>2);if(isMe(k)&&k.lv>2)msg('ULTRA TURBO!',.8,'#d98cff')}k.dr=0;k.ch=0;k.lv=0}
 let turn;if(k.dr){turn=k.dr*(1.02+st*k.dr*.80)*k.hnd*.60;if(!k.air)k.ch+=dt*(1+.45*Math.max(0,st*k.dr));const l=k.ch>2.7?3:k.ch>1.65?2:k.ch>.7?1:0;if(l>k.lv){k.lv=l;if(isMe(k)){sfx.tier(l);buzz(18)}}}else turn=st*k.hnd*clamp(k.v/9,-.6,1)*(k.air?.5:1)*(1-.18*sst(26,44,k.v));
 k.ang-=turn*dt;const grip=k.air?1.2:ice?(k.dr?1.5:2.3):k.dr?3.6:11;k.vh+=angDiff(k.ang,k.vh)*(1-Math.exp(-grip*dt));
 // kecepatan
 const off=!k.air&&Math.abs(k.d)>tr.HW+.9&&!T.br;k.off=off;let top=k.top*(1+k.gem*.007);if(k.star>0)top*=1.14;
 if(k.bot||k.auto){let ld=-1e9;for(const o of R.K)if(!o.bot)ld=Math.max(ld,o.prog);top*=k.sk*[.89,.965,1.015][R.diff]*clamp(1+(ld-k.prog)/(R.diff>1?1100:850),.92,1.07)}
 if(off&&k.bo<=0&&k.star<=0)top*=.58;if(k.dr)top*=.985;
 if(k.bo>0){k.bo-=dt;top=Math.max(top,k.top)+11.5;if(k.v<top)k.v=Math.min(top,k.v+62*dt)}
 if(I.br)k.v=Math.max(-9,k.v-(k.v>0?38:14)*dt);else if(k.spin<=0&&k.v<top)k.v=Math.min(top,k.v+k.acc*dt*(1.45-.75*clamp(k.v/top,0,1)));if(k.v>top)k.v=Math.max(top,k.v-(off?30:12)*dt);k.v-=T.sl*7*dt;if(k.spin>0)k.v*=1-1.6*dt;
 const os=k.s,ol=lift(os);k.x+=Math.sin(k.vh)*k.v*dt;k.z+=Math.cos(k.vh)*k.v*dt;tr.locate(k);
 // pagar
 const q=tr.T[k.i],ed=q.ed-.95*k.V.r;if(Math.abs(k.d)>ed&&k.y>q.y-2){const sd=Math.sign(k.d),ex=k.d-sd*ed;k.x-=q.rx*ex;k.z-=q.rz*ex;k.d=sd*ed;const f=angDiff(k.vh,q.h),into=-Math.sin(f)*sd;if(into>.02&&k.v>0){const v0=k.v;k.v*=1-Math.min(.45,into*(into>.2?.6:.06));const fw=Math.abs(f)<PI/2;k.vh=fw?q.h+sd*.07:q.h+PI-sd*.07;if(fw&&angDiff(k.ang,q.h)*sd<.05)k.ang+=angDiff(q.h+sd*.12,k.ang)*Math.min(1,dt*3.5+into*.35);const wx=k.x+q.rx*sd*1.1,wz=k.z+q.rz*sd*1.1;for(let i=0;i<(into>.25?9:1);i++)P.glow(wx,k.y+.7,wz,'#ffd98a',{vx:rf(-4,4),vy:rf(1,6),vz:rf(-4,4),g:-16,l:rf(.2,.5),s:.22,hot:1.8});if(isMe(k)&&into>.2&&v0>12&&!(k.wt>0)){sfx.wall();buzz(40);k.wt=.3}}}if(k.wt>0)k.wt-=dt;
 // tinggi, tanjakan, celah
 const nl=lift(k.s),gy=tr.y(k.s)+nl,gap=tr.inGap(k.s);
 if(!k.air){if(ol>.9&&nl<.1&&k.v>0){k.air=true;k.y=tr.y(os)+1.5;k.vy=k.v>14?6.4+k.v*.10:1;k.tr=0;k.tk=false;if(isMe(k))sfx.hop()}else if(gap){k.air=true;k.vy=0}else k.y=gy}
 if(k.air){k.vy-=27*dt;k.y+=k.vy*dt;if((pr||k.bot&&Math.random()<dt*3)&&!k.tk&&k.y>gy+.5&&k.spin<=0){k.tk=true;k.tr=.52;if(isMe(k))sfx.trick()}
  if(k.y<=gy&&!gap&&k.y>gy-2.6){const hard=k.vy<-5;k.y=gy;k.air=false;k.sqv=-clamp(-k.vy*.35,0,4.5);k.vy=0;if(hard){P.puffs(k.x,k.y,k.z,U.uSn.value?'#ffffff':'#e9d3b0',10,1.2);if(isMe(k)){sfx.land();buzz(25)}}if(k.tk){k.tk=false;boost(k,.95);if(isMe(k))msg('Nice Trick!',.8,'#ffe14d')}}
  if(k.y<tr.y(k.s)-7){k.fall=.9;k.back=tr.gap?tr.gap[1]+5:k.s;k.dr=0;k.bo=0;k.air=false;if(isMe(k)){msg('Jatuh!',1);sfx.hit()}}}
 if(!k.air)for(const p of tr.pads)if(Math.abs(k.s-p.s)<3.9&&Math.abs(k.d-p.d)<2.9)boost(k,.85,1);
 // sesama kart: tabrakan, slipstream, bintang
 let draft=false;for(const o of R.K){if(o===k||o.fall>0)continue;const dx=o.x-k.x,dz=o.z-k.z,d=Math.hypot(dx,dz);if(d>3&&d<14&&(dx*Math.sin(k.vh)+dz*Math.cos(k.vh))/d>.965)draft=true;const rr=(k.V.r+o.V.r)*1.08;if(d<rr&&d>.01&&Math.abs(o.y-k.y)<1.8){/* yang besar lebih sulit terdorong */const m=clamp(.5+(o.V.r-k.V.r)*.42,.14,.86),ps=(rr-d)*m;k.x-=dx/d*ps;k.z-=dz/d*ps;if(o.star>0&&k.star<=0)hit(k,1.2);else if(!(k.bt>0)){k.bt=.35;P.burst((k.x+o.x)/2,k.y+.8,(k.z+o.z)/2,['#fff2b0'],5,.5);if(isMe(k)||isMe(o))sfx.wall()}}}if(k.bt>0)k.bt-=dt;
 k.slip=draft&&k.v>24?k.slip+dt:Math.max(0,k.slip-dt*2);if(k.slip>1.25){k.slip=0;boost(k,.9);if(isMe(k))msg('Slipstream!',.7,'#9fe8ff')}
 if(k.roll>0){const a=k.roll;k.roll-=dt;if(isMe(k)&&(a*11|0)!==(k.roll*11|0)){sfx.roll();R.ui.item&&R.ui.item()}if(k.roll<=0){k.it=k.nx;k.use=3;if(isMe(k)){sfx.item();R.ui.item&&R.ui.item()}}}
 if(!k.fin){for(const b of R.boxes)if(b.t<=0&&near(k,b,1.05+k.V.r)){take(b,3,['#ff5fa8','#ffc42e','#5fe08a','#4db8ff']);if(!k.it&&k.roll<=0){give(k);if(isMe(k))sfx.box()}}for(const g of R.gems)if(g.t<=0&&near(k,g,.85+k.V.r)){take(g,7,['#5fe8ff','#ffffff']);if(k.gem<10)k.gem++;if(isMe(k))sfx.gem()}}
 for(const t of R.traps.slice())if(t.arm<=0&&near(k,t.m.position,.85+k.V.r)){hit(k);gone(t.id)}for(const t of R.shots.slice())if(t.f!==k.slot&&near(k,t.m.position,1.2+k.V.r)){hit(k,1.35);gone(t.id)}
 if(k.lap>k.last&&!k.fin){k.last=k.lap;if(k.lap>=LAPS){k.fin=R.t;NET.send('fin',{i:k.slot,t:k.fin});finish(k)}else if(isMe(k)&&k.lap>0)R.ui.lap&&R.ui.lap(k.lap)}}
export function finish(k){if(!R.first)R.first=R.t;if(isMe(k)){k.auto=true;R.ui.fin&&R.ui.fin(ranking().indexOf(k)+1)}}
// ---- pemain lain: maju dengan kecepatan terakhir, dikoreksi halus ----
export const pack=k=>{const r=v=>Math.round(v*100)/100;return[k.slot,r(k.x),r(k.y),r(k.z),r(k.ang),r(k.vh),r(k.v),k.lap,r(k.s),r(k.d),k.dr,k.lv,(k.bo>0?1:0)|(k.spin>0?2:0)|(k.air?4:0)|(k.sh>0?8:0)|(k.star>0?16:0)|(k.fall>0?32:0)|(k.off?64:0),r(k.steer),k.gem]};
export function remote(k,dt){const n=k.net;if(!n)return;const a=n.a,tr=R.W.tr;n.age+=dt;const g=Math.min(n.age,.45),x=a[1]+Math.sin(a[5])*a[6]*g,z=a[3]+Math.cos(a[5])*a[6]*g,c=1-Math.exp(-dt*11);if(Math.hypot(x-k.x,z-k.z)>22){k.x=x;k.z=z;k.y=a[2]}k.x+=(x-k.x)*c;k.z+=(z-k.z)*c;k.ang+=angDiff(a[4],k.ang)*c;k.vh=a[5];k.v=a[6];const s=tr.w(a[8]+a[6]*g*.98);k.s=s;k.i=tr.ix(Math.round(s/tr.DS));k.d=a[9];k.lap=a[7]+(a[8]+a[6]*g>=tr.LEN?1:0);k.prog=k.lap*tr.LEN+s;const f=a[12];k.air=!!(f&4);k.y+=((k.air||f&32?a[2]:tr.y(s)+lift(s))-k.y)*c;k.dr=a[10];k.lv=a[11];k.bo=f&1?.1:0;const sp=f&2;if(sp&&k.spin<=0){k.spin=k.sp0=1.25;P.burst(k.x,k.y+1,k.z,['#ffd23f','#ff7a3c','#ffffff'],20)}if(k.spin>0)k.spin-=dt;k.sh=f&8?1:0;k.star=f&16?1:0;k.off=!!(f&64);k.steer=a[13];k.gem=a[14];
 for(const b of R.boxes)if(b.t<=0&&near(k,b,2.3))take(b,3,['#ff5fa8','#ffc42e','#5fe08a']);for(const b of R.gems)if(b.t<=0&&near(k,b,1.05+k.V.r))take(b,7,['#5fe8ff','#ffffff'])}
export function tickWorld(dt){for(const t of R.traps){t.arm-=dt;t.a=Math.min(1,t.a+dt*3.5);t.m.scale.setScalar(2.3*t.a*(1+.05*Math.sin(R.t*6)))}
 const tr=R.W.tr;for(const t of R.shots.slice()){t.l-=dt;const g=R.K[t.to];t.s+=56*dt;if(g){const a=tr.w(g.s-t.s);if(a<18||a>tr.LEN-6)t.d+=(g.d-t.d)*Math.min(1,dt*7)}const p=tr.at(t.s,t.d);t.m.position.set(p.x,p.y+1.0,p.z);t.m.rotation.x+=dt*9;t.m.scale.setScalar(1+.12*Math.sin(R.t*40));for(let i=0;i<2;i++)P.glow(p.x+rf(-.3,.3),p.y+1+rf(-.3,.3),p.z+rf(-.3,.3),i?'#ffd23f':'#ff6a1c',{l:rf(.25,.5),s:rf(.7,1.1),gr:-1.2,vy:1,hot:1.4});if(t.l<=0){P.puffs(p.x,p.y+.6,p.z,'#ffcfa0',6);scene.remove(t.m);R.shots.splice(R.shots.indexOf(t),1)}}}
// ---- tampilan kart ----
const SP=['#fff0c0','#3fc4ff','#ff9a1c','#d065ff'];
export function show(k,dt,near_){const V=k.V,tr=R.W.tr,q=tr.T[k.i],b=1-Math.exp(-dt*9),fx=Math.sin(k.ang),fz=Math.cos(k.ang),rx=-fz,rz=fx;const hop=k.hop>0?Math.sin((1-k.hop/.24)*PI)*.42:0;V.root.position.set(k.x,k.y+hop,k.z);const sa=k.spin>0?(1-k.spin/(k.sp0||1.25))*TAU*2*(1):0;V.root.rotation.y=k.ang+sa;
 const on=lift(k.s)>0&&!k.air,pt=k.air?clamp(-k.vy*.028,-.32,.36):-Math.atan(q.sl)-(on?.25:0)-(k.bo>0?.05:0);k.pit+=(pt-k.pit)*b;V.tilt.rotation.x=k.pit;const slide=k.dr?-k.dr*(.36+.12*k.steer*k.dr):-k.steer*.07*clamp(k.v/30,0,1);k.yaw+=(slide-k.yaw)*b;V.body.rotation.y=k.yaw;k.rollA+=(clamp(k.steer*.085+k.dr*.06,-.2,.2)*clamp(k.v/26,0,1)-k.rollA)*b;V.hull.rotation.z=k.rollA;
 // pegas badan
 k.sqv+=(-k.sq*190-k.sqv*15)*dt;k.sq+=k.sqv*dt;k.sq=clamp(k.sq,-.3,.25);V.hull.scale.set(1-k.sq*.35,1+k.sq,1-k.sq*.35);V.hull.position.y=Math.sin(R.t*34+k.slot*2)*.010*clamp(k.v/20,0,1)+(k.off?Math.sin(R.t*47+k.slot)*.045*clamp(k.v/14,0,1):0);
 if(k.tr>0){k.tr-=dt;const u=1-Math.max(0,k.tr)/.52;V.hull.rotation.y=(k.slot%2?1:-1)*TAU*(u*u*(3-2*u))}else V.hull.rotation.y=0;
 for(const w of V.wheels){w.sp.rotation.x+=k.v*dt/w.r;if(w.f)w.w.rotation.y+=(-k.steer*.42+k.dr*.42-w.w.rotation.y)*b}
 V.bub.visible=k.sh>0;for(const f of V.fl){f.visible=k.bo>0;if(f.visible)f.scale.set(.85+Math.random()*.3,.85+Math.random()*.3,.6+Math.random()*.45)}
 poseDriver(V,k.fin&&R.t-k.fin<9?'win':k.spin>0?'sad':'ride',R.t+k.slot*3,dt,k.steer+k.dr*.5);
 if(k.star>0&&V.hero){const h=(R.t*1.6)%1;P.glow(k.x+rf(-1,1),k.y+rf(.3,2),k.z+rf(-1,1),['#ff5f6d','#ffd23f','#5fe08a','#4db8ff','#d065ff'][Math.random()*5|0],{l:.5,s:rf(.4,.8),vy:1.5,hot:1.5})}
 if(!near_)return;const bx=k.x-fx*1.15,bz=k.z-fz*1.15;
 if(k.dr&&!k.air&&k.hop<=0){const n=k.lv?2:1;for(const s of[-1,1])for(let i=0;i<n;i++)if(Math.random()<(k.lv?.95:.4))P.glow(bx+rx*s*1.05,k.y+.18,bz+rz*s*1.05,SP[k.lv],{vx:-fx*rf(1,5)+rx*s*rf(0,3)-rx*k.dr*rf(0,3),vy:rf(1.5,5.5),vz:-fz*rf(1,5)+rz*s*rf(0,3)-rz*k.dr*rf(0,3),g:-17,l:rf(.2,.45),s:rf(.18,.38)*(1+k.lv*.18),hot:1.9});if(k.lv)for(const s of[-1,1])P.glow(bx+rx*s*1.05,k.y+.2,bz+rz*s*1.05,SP[k.lv],{l:.09,s:1.0+k.lv*.2,hot:.8,a:.6});if(Math.random()<.6){const s=Math.random()<.5?-1:1;P.smoke(bx+rx*s,k.y+.25,bz+rz*s,'#ffffff',{vx:-fx*2,vy:rf(.6,1.4),vz:-fz*2,l:rf(.4,.75),s:.55,gr:2.4,a:.38})}}
 else if(k.off&&!k.air&&k.v>8&&Math.random()<.55){const s=Math.random()<.5?-1:1;P.smoke(bx+rx*s,k.y+.2,bz+rz*s,U.uSn.value?'#ffffff':U.uN.value>.4?'#8a6a58':'#c9a06a',{vx:rf(-1,1),vy:rf(1,3),vz:rf(-1,1),g:-4,l:rf(.3,.7),s:rf(.35,.7),gr:1.6,a:.6})}
 else if(!k.air&&k.v>2&&k.v<17&&R.st==='race'&&!k.fin&&Math.random()<.5){const s=Math.random()<.5?-1:1;P.smoke(bx+rx*s,k.y+.2,bz+rz*s,'#ffffff',{vy:rf(.4,1.2),l:.6,s:.5,gr:2,a:.35})}
 if(U.uSn.value&&!k.air&&k.v>16&&Math.random()<.5){const s=Math.random()<.5?-1:1;P.smoke(bx+rx*s,k.y+.12,bz+rz*s,'#ffffff',{vx:rf(-1,1)-fx*3,vy:rf(.8,2.2),vz:rf(-1,1)-fz*3,g:-4,l:.5,s:.32,gr:1.3,a:.6})}
 const sk=!k.air&&k.hop<=0&&(k.dr||k.spin>0)&&k.v>6?1:0;k.st=(k.st||0)+dt;if(k.st>.035||!sk){k.st=0;for(const s of[-1,1])P.skid(s<0?k.sL:k.sR,bx+rx*s*1.04,k.y+.075,bz+rz*s*1.04,rx,rz,.2,sk)}}
