// Bentuk sirkuit: garis tengah, lebar, jembatan, celah, dan letak benda permainan (tanpa gambar)
import * as THREE from '../vendor/three160/three.module.min.js';
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* semua letak memakai u = 0..1 sepanjang lintasan; d = geser ke kanan (m) */
export const MAPS=[
 {id:'village',n:'Windmill Village',sub:'Desa kincir di atas awan',hard:1,hw:7.2,
  p:[[0,0,0],[0,0,75],[12,0,135],[58,2,168],[112,5,150],[128,8,104],[104,9,68],[108,9,30],[146,9,8],[192,10,8],[222,11,-34],[204,12,-88],[150,10,-112],[98,6,-92],[56,3,-122],[14,1,-112],[0,0,-58]],
  br:[[.565,.665]],gap:null,ramp:[.215,.80],pad:[[.05,0],[.30,3],[.455,0],[.545,0],[.745,-3],[.93,2]],box:[.12,.375,.60,.86],gem:[[.03,-3],[.17,3],[.26,-3],[.42,2],[.505,-3],[.70,3],[.78,-2],[.90,0]],tun:[[.60,.635]],ice:[]},
 {id:'forest',n:'Mushroom Forest',sub:'Senja, jamur raksasa bercahaya',hard:2,hw:7,
  p:[[0,0,0],[0,0,58],[-22,0,108],[-74,2,126],[-122,6,96],[-116,10,40],[-66,13,2],[0,14,-26],[62,13,-44],[118,10,-34],[150,6,14],[134,3,66],[88,1,62],[66,0,18],[60,0,-44],[54,0,-98],[34,0,-134],[6,0,-134],[-4,0,-98],[0,0,-52]],
  br:[[.33,.57]],gap:null,ramp:[.125,.695],pad:[[.045,0],[.23,-3],[.40,0],[.54,0],[.71,3],[.93,0]],box:[.11,.335,.50,.78],gem:[[.03,3],[.14,-3],[.28,2],[.37,-2],[.46,0],[.65,-3],[.75,-3],[.93,2]],tun:[[.165,.21],[.765,.81]],ice:[]},
 {id:'snow',n:'Snowy Peak',sub:'Es licin, gua kristal, lompat jurang',hard:3,hw:7,
  p:[[0,0,0],[0,0,85],[26,1,142],[84,5,156],[120,10,108],[86,15,62],[92,20,14],[146,24,6],[192,24,-34],[182,18,-96],[124,12,-100],[92,8,-134],[42,4,-162],[0,1,-132],[0,0,-66]],
  br:[[.555,.635]],gap:[.580,15],ramp:[.20,.90],pad:[[.05,0],[.29,3],[.44,0],[.558,0],[.72,-3],[.84,2]],box:[.12,.35,.49,.79],gem:[[.03,-3],[.16,2],[.26,-3],[.40,3],[.52,0],[.68,3],[.76,-3],[.93,2]],tun:[[.655,.705]],ice:[[.30,.365],[.80,.875]]}];
export class Track{
 constructor(def){this.def=def;const c=new THREE.CatmullRomCurve3(def.p.map(p=>new THREE.Vector3(...p)),true,'centripetal');c.arcLengthDivisions=1200;const L=this.LEN=c.getLength(),N=this.N=Math.round(L/1.2),DS=this.DS=L/N,T=this.T=[];
  for(let i=0;i<N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:t.y,k:0,br:0,ed:0,ln:0,ic:0})}
  // haluskan tinggi
  for(let q=0;q<3;q++){const y=T.map(t=>t.y);for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=y[(i+j+N)%N];T[i].y=s/13}}for(let i=0;i<N;i++)T[i].sl=(T[(i+1)%N].y-T[(i-1+N)%N].y)/(2*DS);
  const inR=(R,u)=>R.some(r=>u>=r[0]&&u<=r[1]);
  T.forEach((t,i)=>{const u=i/N;t.k=angDiff(T[(i+3)%N].h,T[(i-3+N)%N].h)/(6*DS);t.br=inR(def.br,u)?1:0;t.tn=inR(def.tun,u)?1:0;t.ic=inR(def.ice,u)?1:0});
  const hw=this.HW=def.hw;T.forEach((t,i)=>{let b=0;for(let j=-10;j<=10;j++)b=Math.max(b,(T[(i+j+N)%N].br||T[(i+j+N)%N].tn)?1-Math.abs(j)/11:0);t.ed=lerp(hw+4.2,hw+.9,sst(0,.6,b))});
  // garis balap: ke dalam tikungan, dihaluskan
  const kk=T.map(t=>t.k);T.forEach((t,i)=>{let s=0,w=0;for(let j=-26;j<=26;j++){const g=1-Math.abs(j)/27;s+=kk[(i+j+N)%N]*g;w+=g}t.ln=clamp(-s/w*150,-hw+2.4,hw-2.4)});
  this.gap=def.gap?[def.gap[0]*L,def.gap[0]*L+def.gap[1]]:null;this.ramps=def.ramp.map(u=>u*L);this.pads=def.pad.map(a=>({s:a[0]*L,d:a[1]}));
 }
 ix(i){const N=this.N;return((i%N)+N)%N}
 w(s){const L=this.LEN;return((s%L)+L)%L}
 at(s,d,o={}){const f=this.w(s)/this.DS,i=Math.floor(f),t=f-i,a=this.T[this.ix(i)],b=this.T[this.ix(i+1)];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return this.T[this.ix(Math.round(this.w(s)/this.DS))]}
 y(s){const f=this.w(s)/this.DS,i=Math.floor(f);return lerp(this.T[this.ix(i)].y,this.T[this.ix(i+1)].y,f-i)}
 inGap(s){return!!this.gap&&s>this.gap[0]&&s<this.gap[1]}
 /* posisi dunia -> (s,d), dicari di sekitar indeks terakhir supaya jembatan silang tidak tertukar */
 locate(k){const T=this.T,L=this.LEN;let best=k.i,bd=1e12;for(let j=-9;j<=9;j++){const i=this.ix(k.i+j),q=T[i],dx=k.x-q.x,dz=k.z-q.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i}}
  const q=T[best],dx=k.x-q.x,dz=k.z-q.z,al=dx*Math.sin(q.h)+dz*Math.cos(q.h);k.i=best;k.d=dx*q.rx+dz*q.rz;const s=this.w(best*this.DS+al),ds=s-k.s;if(ds>L/2)k.lap--;else if(ds<-L/2)k.lap++;k.s=s;k.prog=k.lap*L+s}
}
