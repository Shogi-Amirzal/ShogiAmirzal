// Bentuk sirkuit: garis tengah, lebar, jembatan, celah, dan letak benda permainan (tanpa gambar)
import * as THREE from '../vendor/three160/three.module.min.js';
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* semua letak memakai u = 0..1 sepanjang lintasan; d = geser ke kanan (m) */
/* tanjakan lompat: panjang dan tinggi bibirnya */
export const RL=9,RH=2.1;
export const MAPS=[
 {id:'kampung',n:'Kampung Agustusan',sub:'Umbul-umbul, panjat pinang, gang rumah',hard:1,hw:7.2,
  p:[[0,0,0],[0,0,80],[14,0,136],[62,1,158],[104,2,130],[102,3,84],[130,4,48],[176,5,42],[204,5,8],[186,4,-42],[140,3,-54],[114,3,-98],[62,2,-126],[14,1,-110],[0,0,-60]],
  br:[[.462,.525]],gap:null,ramp:[.045,.775,.915],hump:[[.135,2.3,15],[.575,2.8,17],[.695,2.5,15]],pad:[[.64,0],[.885,0]],
  ob:[[.105,-3.4,'kerucut'],[.105,3.4,'kerucut'],[.112,-1.6,'kerucut'],[.112,5.2,'kerucut'],[.18,0,'ayam',0],[.186,0,'ayam',1.4],[.205,2.6,'genangan'],[.255,-4.6,'drum'],[.275,0,'tidur'],[.335,-3.4,'kerucut'],[.335,0,'kerucut'],[.342,-5,'kerucut'],[.342,1.8,'kerucut'],[.375,4.4,'drum'],[.395,0,'bola',1],[.44,-3.2,'genangan'],[.485,3.2,'kerucut'],[.50,-3.2,'kerucut'],[.515,3.2,'kerucut'],[.492,0,'kerucut'],[.508,0,'kerucut'],[.545,0,'ayam',2],[.622,0,'tidur'],[.66,4.6,'drum'],[.675,-2.6,'genangan'],[.735,-1.6,'ayam',1],[.735,1.6,'ayam',1.7],[.845,-3.8,'drum'],[.86,3.4,'genangan'],[.975,0,'bola',3]],box:[.12,.35,.58,.86],gem:[[.03,-3],[.17,3],[.26,-3],[.38,2],[.49,0],[.64,3],[.72,-2],[.90,0]],tun:[[.325,.350]],ice:[]},
 {id:'forest',n:'Mushroom Forest',sub:'Senja, jamur raksasa bercahaya',hard:2,hw:7,
  p:[[0,0,0],[0,0,58],[-22,0,108],[-74,2,126],[-122,6,96],[-116,10,40],[-66,13,2],[0,14,-26],[62,13,-44],[118,10,-34],[150,6,14],[134,3,66],[88,1,62],[66,0,18],[60,0,-44],[54,0,-98],[34,0,-134],[6,0,-134],[-4,0,-98],[0,0,-52]],
  br:[[.33,.57]],gap:null,ramp:[.045,.385,.71,.94],hump:[[.145,2.2,15],[.285,2.8,17],[.825,2.4,15]],pad:[[.36,0],[.915,0]],
  ob:[[.105,-3,'lumpur'],[.115,3.2,'jamur'],[.185,-3.6,'kerucut'],[.185,3.6,'kerucut'],[.195,0,'kerucut'],[.205,-3.6,'kerucut'],[.205,3.6,'kerucut'],[.225,0,'gelondong',0],[.255,-3.4,'jamur'],[.255,1.2,'jamur'],[.315,0,'gelondong',2],[.345,3.4,'jamur'],[.43,-3.2,'jamur'],[.445,3.2,'jamur'],[.46,-3.2,'jamur'],[.475,0,'gelondong',1],[.52,3.6,'kerucut'],[.545,-3.6,'kerucut'],[.60,3,'lumpur'],[.625,-4.2,'jamur'],[.665,0,'gelondong',0],[.755,-3,'lumpur'],[.855,3.8,'jamur'],[.89,-3.4,'jamur'],[.975,0,'gelondong',2]],box:[.11,.335,.50,.78],gem:[[.03,3],[.14,-3],[.28,2],[.37,-2],[.46,0],[.65,-3],[.75,-3],[.93,2]],tun:[[.165,.21],[.765,.81]],ice:[]},
 {id:'snow',n:'Snowy Peak',sub:'Es licin, gua kristal, lompat jurang',hard:3,hw:7,
  p:[[0,0,0],[0,0,85],[26,1,142],[84,5,156],[120,10,108],[86,15,62],[92,20,14],[146,24,6],[192,24,-34],[182,18,-96],[124,12,-100],[92,8,-134],[42,4,-162],[0,1,-132],[0,0,-66]],
  br:[[.555,.635]],gap:[.580,15],ramp:[.05,.735,.90],hump:[[.115,2.3,15],[.495,2.8,17],[.962,2.3,15]],pad:[[.548,0],[.875,0]],
  ob:[[.105,-3.4,'es'],[.15,0,'pinguin',0],[.156,0,'pinguin',1.2],[.162,0,'pinguin',2.4],[.185,3.6,'es'],[.22,-3.6,'kerucut'],[.235,0,'salju',1],[.27,3.8,'es'],[.285,-3.4,'kerucut'],[.34,0,'pinguin',2],[.385,-4,'es'],[.40,0,'salju',0],[.445,3.4,'es'],[.458,-3.4,'es'],[.47,3.4,'es'],[.53,0,'pinguin',1],[.61,3.8,'kerucut'],[.645,0,'salju',2],[.70,-3.8,'es'],[.715,3.6,'kerucut'],[.79,0,'salju',1],[.835,0,'pinguin',0],[.86,3.8,'es']],box:[.12,.35,.49,.79],gem:[[.03,-3],[.16,2],[.26,-3],[.40,3],[.52,0],[.68,3],[.76,-3],[.93,2]],tun:[[.655,.705]],ice:[[.30,.365],[.80,.875]]}];
export class Track{
 constructor(def){this.def=def;const c=new THREE.CatmullRomCurve3(def.p.map(p=>new THREE.Vector3(...p)),true,'centripetal');c.arcLengthDivisions=1200;const L=this.LEN=c.getLength(),N=this.N=Math.round(L/1.2),DS=this.DS=L/N,T=this.T=[];
  for(let i=0;i<N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:t.y,k:0,br:0,ed:0,ln:0,ic:0})}
  // haluskan tinggi
  for(let q=0;q<3;q++){const y=T.map(t=>t.y);for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=y[(i+j+N)%N];T[i].y=s/13}}/* gundukan: bentuk bukit kecil yang membuat mobil melayang kalau kencang */for(const[u,a,w]of def.hump||[])for(let i=0;i<N;i++){let ds=i*DS-u*L;ds-=Math.round(ds/L)*L;if(Math.abs(ds)<w)T[i].y+=a/2*(1+Math.cos(Math.PI*ds/w))}
  for(let i=0;i<N;i++)T[i].sl=(T[(i+1)%N].y-T[(i-1+N)%N].y)/(2*DS);
  const inR=(R,u)=>R.some(r=>u>=r[0]&&u<=r[1]);
  T.forEach((t,i)=>{const u=i/N;t.k=angDiff(T[(i+3)%N].h,T[(i-3+N)%N].h)/(6*DS);t.br=inR(def.br,u)?1:0;t.tn=inR(def.tun,u)?1:0;t.ic=inR(def.ice,u)?1:0});
  const hw=this.HW=def.hw;T.forEach((t,i)=>{let b=0;for(let j=-10;j<=10;j++)b=Math.max(b,(T[(i+j+N)%N].br||T[(i+j+N)%N].tn)?1-Math.abs(j)/11:0);t.ed=lerp(hw+4.2,hw+.9,sst(0,.6,b))});
  // garis balap: ke dalam tikungan, dihaluskan
  const kk=T.map(t=>t.k);T.forEach((t,i)=>{let s=0,w=0;for(let j=-26;j<=26;j++){const g=1-Math.abs(j)/27;s+=kk[(i+j+N)%N]*g;w+=g}t.ln=clamp(-s/w*150,-hw+2.4,hw-2.4)});
  /* lengkung dihaluskan, untuk rem bot */T.forEach((t,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=kk[(i+j+N)%N];t.ks=s/9});this.gap=def.gap?[def.gap[0]*L,def.gap[0]*L+def.gap[1]]:null;this.ramps=def.ramp.map(u=>u*L);this.pads=def.pad.map(a=>({s:a[0]*L,d:a[1]}));
 }
 ix(i){const N=this.N;return((i%N)+N)%N}
 w(s){const L=this.LEN;return((s%L)+L)%L}
 at(s,d,o={}){const f=this.w(s)/this.DS,i=Math.floor(f),t=f-i,a=this.T[this.ix(i)],b=this.T[this.ix(i+1)];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return this.T[this.ix(Math.round(this.w(s)/this.DS))]}
 /* kemiringan halus */sl(s){const f=this.w(s)/this.DS,i=Math.floor(f);return lerp(this.T[this.ix(i)].sl,this.T[this.ix(i+1)].sl,f-i)}
 y(s){const f=this.w(s)/this.DS,i=Math.floor(f);return lerp(this.T[this.ix(i)].y,this.T[this.ix(i+1)].y,f-i)}
 inGap(s){return!!this.gap&&s>this.gap[0]&&s<this.gap[1]}
 /* posisi dunia -> (s,d), dicari di sekitar indeks terakhir supaya jembatan silang tidak tertukar */
 locate(k){const T=this.T,L=this.LEN;let best=k.i,bd=1e12;for(let j=-9;j<=9;j++){const i=this.ix(k.i+j),q=T[i],dx=k.x-q.x,dz=k.z-q.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i}}
  const q=T[best],dx=k.x-q.x,dz=k.z-q.z,al=dx*Math.sin(q.h)+dz*Math.cos(q.h);k.i=best;k.d=dx*q.rx+dz*q.rz;const s=this.w(best*this.DS+al),ds=s-k.s;if(ds>L/2)k.lap--;else if(ds<-L/2)k.lap++;k.s=s;k.prog=k.lap*L+s}
}
