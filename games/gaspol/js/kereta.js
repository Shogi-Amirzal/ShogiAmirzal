// Rel dan kereta yang lewat berkala. Posisinya dihitung dari waktu balapan, jadi sama di semua perangkat.
import {THREE,clamp,lerp,sst,VC,Bd,box,cyl,sph,tor,LOWQ} from './engine.js';
import {R,hit,buzz} from './race.js';import {sfx} from './audio.js';import * as P from './fx.js';
const PI=Math.PI,LG=13.2;
/* persilangan rel dengan jalan: s, z, dan tinggi jalan */
export function rel(tr,d){const T=tr.T,X=[];for(let i=0;i<tr.N;i++){const a=T[i],b=T[tr.ix(i+1)];if((a.x-d.x)*(b.x-d.x)<=0&&a.x!==b.x){const k=(d.x-a.x)/(b.x-a.x);X.push({s:(i+k)*tr.DS,z:lerp(a.z,b.z,k),y:lerp(a.y,b.y,k),h:a.h})}}X.sort((a,b)=>a.z-b.z);
 return{x:d.x,X,y(z){if(z<=X[0].z)return X[0].y;const n=X.length-1;if(z>=X[n].z)return X[n].y;for(let i=0;i<n;i++)if(z<X[i+1].z)return lerp(X[i].y,X[i+1].y,sst(0,1,(z-X[i].z)/(X[i+1].z-X[i].z)));return X[n].y}}}
export class Kereta{
 constructor(W){this.W=W;const d=W.def.rel,Q=this.Q=W.rel,b=W.st;this.v=d.v;this.P=d.P;this.x=d.x;this.a=W.Z0+3;this.b=W.Z0+(W.nz-1)*W.c-3;this.LN=d.n*LG;
  /* bantalan dan rel */for(let z=this.a;z<this.b;z+=LOWQ?1.5:1.0){const y=Q.y(z),sil=Q.X.some(c=>Math.abs(c.z-z)<W.tr.HW+3);if(!sil)b.add(box(2.7,.16,.34,.02),'#7a5a40',d.x,y+.02,z,{j:.2})}
  for(const s of[-1,1])for(let z=this.a;z<this.b;z+=6){const y0=Q.y(z),y1=Q.y(z+6);b.add(box(.13,.16,6.06,.01),'#8a8580',d.x+s*.78,(y0+y1)/2+.15,z+3,{rx:-Math.atan2(y1-y0,6)})}
  this.arm=[];for(const c of Q.X){/* pelat jalan, palang, lampu, papan */const q=W.tr.at(c.s,0),ed=W.tr.q(c.s).ed;b.add(box(3.2,.10,W.tr.HW*2.1,.02),'#6b625c',d.x,c.y+.03,c.z);for(const s of[-1,1])b.add(box(.12,.10,W.tr.HW*2.1,.01),'#b9b2a6',d.x+s*.78,c.y+.08,c.z);
   for(const e of[-1,1]){const p=W.tr.at(c.s-e*5.2,-e*(ed+.7)),h=p.h+(e>0?0:PI);b.add(cyl(.12,.16,4.2,10),'#efe2c6',p.x,p.y+2.0,p.z);for(let i=0;i<3;i++)b.add(cyl(.165,.165,.4,10),'#a8402f',p.x,p.y+.7+i*1.1,p.z);for(const r of[-.72,.72])b.add(box(2.1,.32,.08,.02),r>0?'#efe2c6':'#a8402f',p.x,p.y+3.75,p.z,{ry:h,rz:r});b.add(box(1.3,.42,.22,.04),'#2a2320',p.x,p.y+2.75,p.z,{ry:h});
    const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;const L=[-1,1].map(o=>{const m=new Bd().add(sph(.17,12),'#ff4a2a',Math.cos(0)*o*.36,2.75,-e*.12,{em:3}).mesh(VC,false);g.add(m);return m});
    const ab=new Bd(),dir=e>0?-1:1;/* palang menutup setengah jalan dari tiap sisi */for(let i=0;i<8;i++)ab.add(box(.92,.17,.10,.01),i%2?'#efe2c6':'#b03a2a',dir*(.5+i*.9),0,0);ab.add(box(.5,.5,.3,.05),'#2a2320',-dir*.2,0,0);const am=ab.mesh(VC);am.position.y=1.15;g.add(am);W.g.add(g);this.arm.push({c,g,L,am,dir,u:0})}}
  /* gerbong */this.M=[];for(let i=0;i<d.n;i++){const m=gerbong(i===0,i===d.n-1).mesh(VC);W.g.add(m);this.M.push(m)}this.bl=0}
 /* letak moncong kereta pada waktu t (bergerak ke +z) */
 ujung(t){return this.a+this.v*(((t+4)%this.P+this.P)%this.P)}
 /* berapa detik sampai kereta masuk dan selesai melewati persilangan c, dihitung dari sekarang */
 jadwal(c,t){const z=this.ujung(t);let m=(c.z-5-z)/this.v,k=(c.z+5+this.LN-z)/this.v;if(k<0){m+=this.P;k+=this.P}return[m,k]}
 /* bot: kecepatan aman supaya tidak tertabrak, 0 bila tidak perlu menunggu */
 jaga(k){const tr=this.W.tr;for(const c of this.Q.X){const a=tr.w(c.s-k.s);if(a>75||a<3.6)continue;const[m,q]=this.jadwal(c,R.t),v=Math.max(10,k.v),t0=(a-4)/v-.35,t1=(a+5)/v+.35;if(t1<m||t0>q)continue;return Math.max(3,(a-5.5)/Math.max(.2,q)*.97)}return 0}
 tabrak(k){if(k.B||k.gh>0||k.fly>0||k.fall>0)return;const dx=k.x-this.x,r=1.5+k.V.r*.8;if(Math.abs(dx)>r)return;const z=this.ujung(R.t);if(k.z>z+k.V.r||k.z<z-this.LN-k.V.r||k.y>this.Q.y(k.z)+4)return;const s=Math.sign(dx)||1;k.x+=s*(r-Math.abs(dx)+.2);const T=this.W.tr.T[k.i];k.vh=T.h+(Math.sin(T.h)*s>0?0:PI);k.v=Math.min(k.v,9);if(hit(k,{dur:1.3,slow:.6,up:6}))P.puffs(k.x,k.y+1,k.z,'#e8d3b0',16,2);k.v=Math.abs(k.v);k.vh=T.h;if(Math.sin(T.h)*s<0)k.v=-7;if(k===R.me)buzz([140,40,140])}
 tick(t,dt){const z=this.ujung(t);this.M.forEach((m,i)=>{const c=z-(i+.5)*LG;m.visible=c>this.a+LG*.4&&c<this.b-LG*.4;const y=this.Q.y(c);m.position.set(this.x,y+.22+Math.sin(t*17+i)*.012,c);m.rotation.x=-Math.atan2(this.Q.y(c+5)-this.Q.y(c-5),10)});
  let dekat=0;for(const a of this.arm){const[m,k]=this.jadwal(a.c,t),on=m<3.4;a.u+=((on?1:0)-a.u)*(1-Math.exp(-dt*4));a.am.rotation.z=(1-a.u)*1.35*a.dir;a.L.forEach((l,i)=>l.visible=on&&((t*2.4|0)%2===i));if(on&&R.me&&Math.hypot(a.c.z-R.me.z,this.x-R.me.x)<70)dekat=1}
  if(dekat&&dt>0&&(this.bl-=dt)<=0){this.bl=.42;sfx.lonceng()}}}
function gerbong(dp,bl){const b=new Bd(),A='#efe2c6',M='#8f2a24',K='#2a2320',L=LG-.7;b.add(box(2.5,.5,L,.1),K,0,.55,0);for(const z of[-L*.32,L*.32])for(const x of[-1,1])for(const q of[-.7,.7])b.add(cyl(.42,.42,.16,14),'#4a4440',x*.8,.42,z+q,{rz:PI/2});
 b.add(box(2.75,2.5,L,.28),A,0,2.05,0,{g:.9});b.add(box(2.79,.62,L-.3,.05),M,0,1.25,0);b.add(box(2.80,.07,L-.3,.01),'#c8983e',0,1.62,0);for(const x of[-1,1]){for(let i=0;i<7;i++)if(i%3!==1)b.add(box(.06,.78,1.15,.03),'#33414a',x*1.38,2.35,-L/2+1.35+i*1.63,{em:.12});for(const i of[1,4])b.add(box(.07,1.95,1.05,.03),'#c9bb9d',x*1.375,1.9,-L/2+1.35+i*1.63)}
 b.add(box(2.4,.3,L-.4,.12),'#8a8276',0,3.35,0);for(const z of[-3,0,3])b.add(box(1.3,.26,1.6,.06),'#6e675e',0,3.55,z);
 if(dp){b.add(box(2.5,1.1,.10,.1),'#25323a',0,2.45,L/2+.02);b.add(box(2.77,.7,.14,.05),M,0,1.25,L/2);for(const x of[-1,1])b.add(sph(.2,12),'#ffe6b0',x*.85,1.35,L/2+.06,{em:3,s:[1,1,.5]});b.add(box(1.5,.34,.06,.02),'#e0a94a',0,3.05,L/2+.03,{em:1.2})}
 if(bl)for(const x of[-1,1])b.add(sph(.15,10),'#ff4a2a',x*.95,1.2,-L/2-.02,{em:2.4,s:[1,1,.5]});return b}
