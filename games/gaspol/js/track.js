// Bentuk sirkuit: garis tengah, lebar, jembatan, celah, dan letak benda permainan (tanpa gambar)
import * as THREE from '../vendor/three160/three.module.min.js';
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* semua letak memakai u = 0..1 sepanjang lintasan; d = geser ke kanan (m) */
/* tanjakan lompat: panjang dan tinggi bibirnya */
export const RL=9,RH=2.1;
export const MAPS=[
 {id:'kampung',n:'Kampung Festival',sub:'Football pitch, train crossing, secret alley',hard:1,wl:2.7,hw:7.2,lv:[.84,.90,1],
  p:[[0,0,0],[0,0,78],[8,0,122],[36,.6,150],[68,1,155],[98,1.4,149],[121,2,128],[122,3,96],[124,4,64],[148,4.6,46],[184,5,40],[206,5,6],[190,4.4,-42],[152,4,-56],[128,3.4,-74],[122,3,-112],[100,2.6,-146],[64,2,-160],[28,1.4,-150],[6,1,-122],[0,.4,-84],[0,0,-44]],
  /* lapangan: jalan tanah tanpa pagar */lp:[[.178,.262]],rel:{x:150,z0:-300,z1:300,v:27,P:23,n:4},
  cb:{a:.614,b:.948,sd:-1,hw:3.3,p:[[100,2.9,-91],[80,2.6,-95],[59,2.2,-104],[40,1.7,-98],[23,1.2,-85],[12.5,.8,-71]]},
  br:[[.442,.512]],gap:null,ramp:[.052,.71,.868],hump:[[.145,2.2,15],[.315,2.4,14],[.785,2.6,16]],pad:[[.285,0],[.835,0]],
  ob:[[.118,-3.2,'kerucut'],[.126,3.2,'kerucut'],[.186,-3,'pemain',0],[.198,3.5,'pemain',1.6],[.212,0,'bola',.6],[.226,-2.5,'pemain',3.2],[.240,3,'pemain',4.4],[.252,-2,'pemain',5.5],[.345,0,'tidur'],[.372,0,'ayam',1],[.462,-3.2,'genangan'],[.545,3.4,'genangan'],[.745,-4,'gerobak'],[.768,4,'gerobak'],[.81,0,'ayam',2],[.25,-1.5,'drum',0,1],[.42,1.6,'kerucut',0,1],[.545,0,'ayam',1,1],[.70,-1.6,'kerucut',0,1]],tun:[[.955,.982]],ice:[]},
 {id:'forest',n:'Mushroom Forest',sub:'Dusk among giant glowing caps',hard:2,hw:7,
  p:[[0,0,0],[0,0,58],[-22,0,108],[-74,2,126],[-122,6,96],[-116,10,40],[-66,13,2],[0,14,-26],[62,13,-44],[118,10,-34],[150,6,14],[134,3,66],[88,1,62],[66,0,18],[60,0,-44],[54,0,-98],[34,0,-134],[6,0,-134],[-4,0,-98],[0,0,-52]],
  br:[[.33,.57]],gap:null,ramp:[.045,.385,.71,.94],hump:[[.145,2.2,15],[.285,2.8,17],[.825,2.4,15]],pad:[[.36,0],[.915,0]],
  ob:[[.105,-3,'lumpur'],[.115,3.2,'jamur'],[.185,-3.6,'kerucut'],[.185,3.6,'kerucut'],[.195,0,'kerucut'],[.225,0,'gelondong',0],[.255,-3.4,'jamur'],[.315,0,'gelondong',2],[.345,3.4,'jamur'],[.43,-3.2,'jamur'],[.445,3.2,'jamur'],[.46,-3.2,'jamur'],[.475,0,'gelondong',1],[.52,3.6,'kerucut'],[.60,3,'lumpur'],[.625,-4.2,'jamur'],[.665,0,'gelondong',0],[.755,-3,'lumpur'],[.855,3.8,'jamur'],[.89,-3.4,'jamur']],tun:[[.165,.21],[.765,.81]],ice:[]},
 {id:'snow',n:'Snowy Peak',sub:'Slick ice, crystal cave, canyon jump',hard:3,hw:7,
  p:[[0,0,0],[0,0,85],[26,1,142],[84,5,156],[120,10,108],[86,15,62],[92,20,14],[146,24,6],[192,24,-34],[182,18,-96],[124,12,-100],[92,8,-134],[42,4,-162],[0,1,-132],[0,0,-66]],
  br:[[.555,.635]],gap:[.580,15],ramp:[.05,.735,.90],hump:[[.115,2.3,15],[.495,2.8,17],[.962,2.3,15]],pad:[[.548,0],[.875,0]],
  ob:[[.105,-3.4,'es'],[.15,0,'pinguin',0],[.162,0,'pinguin',2.4],[.185,3.6,'es'],[.22,-3.6,'kerucut'],[.235,0,'salju',1],[.285,-3.4,'kerucut'],[.34,0,'pinguin',2],[.40,0,'salju',0],[.445,3.4,'es'],[.47,3.4,'es'],[.53,0,'pinguin',1],[.645,0,'salju',2],[.70,-3.8,'es'],[.715,3.6,'kerucut'],[.79,0,'salju',1],[.835,0,'pinguin',0]],tun:[[.655,.705]],ice:[[.30,.365],[.80,.875]]},
 {id:'volcano',n:'Volcano Pass',sub:'Off-road: mud, river, canyon jump, eruption',hard:3,hw:10,off:1,lv:[.88,.94,.98],
  p:[[0,0,0],[0,0,80],[-16,1.5,130],[-60,4,154],[-110,7.5,146],[-138,10.5,112],[-126,13,76],[-100,15,50],[-99,17,18],[-124,19,-6],[-158,20,-28],[-175,20,-66],[-160,18.5,-106],[-124,16.5,-124],[-90,14,-118],[-64,11.5,-131],[-49,7.6,-160],[-36,4.6,-184],[-16,2.7,-200],[7,1.7,-194],[18,1.3,-172],[14,1,-140],[5,.4,-104],[0,0,-44]],
  /* jembatan gantung di atas kawah */cb:{a:.385,b:.695,sd:1,hw:3.2,tipe:'gantung',br:[.27,.73],lj:.64,p:[[-92,17.2,-10],[-96,16.7,-30],[-100,16.1,-52],[-98,15.4,-74],[-90,14.7,-96]]},
  /* danau lava: x, z, jari-jari, tinggi */lava:[[-126,-54,25,7.5]],gn:[-50,-36,30,54],
  /* permukaan: u awal, u akhir, d kiri, d kanan, jenis */zn:[[.092,.128,-10.5,-1.5,'lumpur'],[.150,.182,1.5,10.5,'batu'],[.262,.292,-10.5,0,'lumpur'],[.340,.366,2,10.5,'lumpur'],[.345,.385,-10.5,-4.5,'batu'],[.455,.495,-10.5,10.5,'abu'],[.52,.552,-1,10.5,'batu'],[.60,.645,-10.5,10.5,'abu'],[.800,.828,-10.5,-2,'batu'],[.845,.880,0,10.5,'lumpur'],[.925,.950,-10.5,-2.5,'lumpur']],
  /* sungai yang diseberangi: u, setengah panjang (m) */kali:[.322,8],
  br:[[.751,.769]],gap:[.753,13],ramp:[.05],hump:[[.205,1.3,8],[.223,1.3,8],[.241,1.3,8],[.322,-1.5,13],[.565,2.0,15],[.905,1.5,9],[.92,1.5,9]],pad:[[.41,0],[.84,-3]],
  ob:[[.138,0,'gelondong',1],[.172,-3.5,'ayam',1],[.305,3.5,'drum'],[.335,0,'batu',1],[.468,-4,'sembur',0],[.507,3.5,'sembur',1.5],[.547,-4.5,'sembur',3.0],[.585,0,'batu',0],[.655,0,'batu',2.2],[.700,4,'sembur',2],[.86,-4,'drum'],[.89,0,'gelondong',2],[.36,.9,'sembur',.8,1],[.50,-.9,'sembur',2.2,1],[.63,.9,'sembur',3.6,1]],tun:[],ice:[]},
 {id:'beach',n:'Sunset Beach',sub:'Wooden pier, big waves, low-tide sandbar',hard:2,hw:7.2,lv:[.84,.92,1],
  p:[[0,2,0],[0,2,80],[12,2.2,126],[48,2.4,158],[96,3.1,170],[138,3.4,152],[158,3.0,112],[152,1.7,72],[116,1.6,50],[78,2.1,32],[74,2.0,-4],[106,1.0,-28],[136,.1,-58],[138,.1,-102],[112,.5,-138],[70,2.0,-152],[30,2.6,-140],[6,2.3,-106],[0,2,-56]],
  /* gundukan pasir, hanya kering saat surut */cb:{a:.385,b:.685,sd:1,hw:3.3,tipe:'pasir',p:[[164,.55,42],[172,.15,10],[166,.1,-22],[154,.12,-44]]},
  /* ombak besar: rentang u */omb:[.625,.735],
  br:[[.20,.345]],gap:null,ramp:[.055,.775,.90],hump:[[.13,2.0,14],[.47,2.2,14],[.84,2.4,15]],pad:[[.27,0],[.93,0]],
  ob:[[.105,-3.2,'istana'],[.112,3,'istana'],[.165,0,'kelapa',0],[.235,-3.2,'kerucut'],[.30,3.2,'kerucut'],[.43,0,'kepiting',1],[.50,3.2,'payung'],[.555,0,'kelapa',2],[.755,-3.4,'istana'],[.81,0,'kepiting',2],[.885,3.4,'payung'],[.40,1.4,'istana',0,1],[.62,-1.4,'istana',0,1]],tun:[],ice:[]}];
export class Track{
 constructor(def){this.def=def;const c=new THREE.CatmullRomCurve3(def.p.map(p=>new THREE.Vector3(...p)),true,'centripetal');c.arcLengthDivisions=1200;const L=this.LEN=c.getLength(),N=this.N=Math.round(L/1.2),DS=this.DS=L/N,T=this.T=[];
  for(let i=0;i<N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:t.y,k:0,br:0,ed:0,ln:0,ic:0})}
  // haluskan tinggi
  for(let q=0;q<3;q++){const y=T.map(t=>t.y);for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=y[(i+j+N)%N];T[i].y=s/13}}/* gundukan: bentuk bukit kecil yang membuat mobil melayang kalau kencang */for(const[u,a,w]of def.hump||[])for(let i=0;i<N;i++){let ds=i*DS-u*L;ds-=Math.round(ds/L)*L;if(Math.abs(ds)<w)T[i].y+=a/2*(1+Math.cos(Math.PI*ds/w))}
  for(let i=0;i<N;i++)T[i].sl=(T[(i+1)%N].y-T[(i-1+N)%N].y)/(2*DS);
  const inR=(R,u)=>R.some(r=>u>=r[0]&&u<=r[1]);
  T.forEach((t,i)=>{const u=i/N;t.k=angDiff(T[(i+3)%N].h,T[(i-3+N)%N].h)/(6*DS);t.br=inR(def.br,u)?1:0;t.tn=inR(def.tun,u)?1:0;t.ic=inR(def.ice,u)?1:0;t.lp=def.lp&&inR(def.lp,u)?1:0});
  const hw=this.HW=def.hw;T.forEach((t,i)=>{let b=0;for(let j=-10;j<=10;j++)b=Math.max(b,(T[(i+j+N)%N].br||T[(i+j+N)%N].tn)?1-Math.abs(j)/11:0);t.ed=lerp(hw+4.2,hw+.9,sst(0,.6,b));let l=0;for(let j=-8;j<=8;j++)l+=T[(i+j+N)%N].lp;t.ed+=l/17*7.5});
  // garis balap: ke dalam tikungan, dihaluskan
  const kk=T.map(t=>t.k);T.forEach((t,i)=>{let s=0,w=0;for(let j=-26;j<=26;j++){const g=1-Math.abs(j)/27;s+=kk[(i+j+N)%N]*g;w+=g}t.ln=clamp(-s/w*150,-hw+2.4,hw-2.4)});
  /* lengkung dihaluskan, untuk rem bot */T.forEach((t,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=kk[(i+j+N)%N];t.ks=s/9});this.gap=def.gap?[def.gap[0]*L,def.gap[0]*L+def.gap[1]]:null;this.ramps=def.ramp.map(u=>u*L);this.pads=def.pad.map(a=>({s:a[0]*L,d:a[1]}));this.B=def.cb?new Cabang(this,def.cb):null;this.TS=this.B?[...T,...this.B.T]:T;
 }
 maju(s,m){return this.w(s+m)}
 ix(i){const N=this.N;return((i%N)+N)%N}
 w(s){const L=this.LEN;return((s%L)+L)%L}
 at(s,d,o={}){const f=this.w(s)/this.DS,i=Math.floor(f),t=f-i,a=this.T[this.ix(i)],b=this.T[this.ix(i+1)];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return this.T[this.ix(Math.round(this.w(s)/this.DS))]}
 /* kemiringan halus */sl(s){const f=this.w(s)/this.DS,i=Math.floor(f);return lerp(this.T[this.ix(i)].sl,this.T[this.ix(i+1)].sl,f-i)}
 y(s){const f=this.w(s)/this.DS,i=Math.floor(f);return lerp(this.T[this.ix(i)].y,this.T[this.ix(i+1)].y,f-i)}
 /* titik terdekat di jalan utama (seluruh lintasan, atau di sekitar s) */dekat(x,z,s){const T=this.T;let b=0,bd=1e12;const n=s===undefined?this.N:24,c=s===undefined?0:this.ix(Math.round(this.w(s)/this.DS))-12;for(let j=0;j<n;j++){const i=this.ix(c+j),q=T[i],d=(x-q.x)**2+(z-q.z)**2;if(d<bd){bd=d;b=i}}const q=T[b];return{i:b,s:b*this.DS,d:(x-q.x)*q.rx+(z-q.z)*q.rz,al:(x-q.x)*Math.sin(q.h)+(z-q.z)*Math.cos(q.h)}}
 /* permukaan khusus di titik (s,d): lumpur, batu, abu */zona(s,d){const Z=this.def.zn;if(!Z)return null;const kl=this.def.kali;if(kl&&Math.abs(this.w(s)-kl[0]*this.LEN)<kl[1])return'air';const u=this.w(s)/this.LEN;for(const z of Z)if(u>z[0]&&u<z[1]&&d>z[2]&&d<z[3])return z[4];return null}
 inGap(s){return!!this.gap&&s>this.gap[0]&&s<this.gap[1]}
 /* posisi dunia -> (s,d), dicari di sekitar indeks terakhir supaya jembatan silang tidak tertukar */
 locate(k){const T=this.T,L=this.LEN;let best=k.i,bd=1e12;for(let j=-9;j<=9;j++){const i=this.ix(k.i+j),q=T[i],dx=k.x-q.x,dz=k.z-q.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i}}
  const q=T[best],dx=k.x-q.x,dz=k.z-q.z,al=dx*Math.sin(q.h)+dz*Math.cos(q.h);k.i=best;k.d=dx*q.rx+dz*q.rz;const s=this.w(best*this.DS+al),ds=s-k.s;if(ds>L/2)k.lap--;else if(ds<-L/2)k.lap++;k.s=s;k.prog=k.lap*L+s}
}
/* jalan pintas: garis tengah sendiri, tetapi s-nya memakai ukuran jalan utama supaya posisi balapan tetap sebanding */
class Cabang{
 constructor(M,def){this.M=M;const L=M.LEN,sd=this.sd=def.sd,a=this.s0=def.a*L,b=this.s1=def.b*L,V=(s,d)=>{const p=M.at(s,d);return new THREE.Vector3(p.x,p.y,p.z)};this.HW=def.hw;this.lj=def.lj||.76;this.LEN=L;
  const c=new THREE.CatmullRomCurve3([V(a,sd*3.2),V(a+9,sd*4.6),V(a+17,sd*8.4),...def.p.map(p=>new THREE.Vector3(...p)),V(b-17,sd*8.4),V(b-9,sd*4.6),V(b,sd*3.2)],false,'centripetal');c.arcLengthDivisions=800;const l=this.LB=c.getLength(),N=this.N=Math.round(l/1.2),T=this.T=[];this.DS=l/N;this.S=b-a;
  for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:0,k:0,ks:0,tn:0,ic:0,lp:0,ln:0,ed:def.hw+.75,cb:1,br:def.br&&u>=def.br[0]&&u<=def.br[1]?1:0})}
  for(let q=0;q<2;q++){const y=T.map(t=>t.y);for(let i=1;i<N;i++){let s=0,n=0;for(let j=-5;j<=5;j++)if(y[i+j]!==undefined){s+=y[i+j];n++}T[i].y=s/n}}
  for(let i=0;i<=N;i++){const p=T[Math.max(0,i-2)],n=T[Math.min(N,i+2)],w=Math.min(N,i+2)-Math.max(0,i-2);T[i].sl=(n.y-p.y)/(w*this.DS);T[i].k=angDiff(n.h,p.h)/(w*this.DS)}
  T.forEach((t,i)=>{let s=0,n=0;for(let j=-3;j<=3;j++)if(T[i+j]){s+=T[i+j].k;n++}t.ks=s/n;t.ln=clamp(-t.ks*30,-def.hw+1.6,def.hw-1.6)});
  /* bagian yang masih menempel ke jalan utama: d terhadap jalan utama */T.forEach(t=>{const q=M.dekat(t.x,t.z);t.md=q.d;t.ms=q.s+q.al});
  this.i0=T.findIndex(t=>Math.abs(t.md)>M.HW+4.4+def.hw);let e=N;while(e>0&&Math.abs(T[e].md)<=M.HW+4.4+def.hw)e--;this.i1=e;
  this.m0=T[this.i0].ms;this.m1=T[this.i1].ms;
  /* s tiap titik: di mulut gang sama dengan jalan utama, di tengah dibagi rata, jadi peringkat tidak melompat saat pindah jalur */
  T.forEach((t,i)=>t.s=i<=this.i0?t.ms:i>=this.i1?t.ms:lerp(this.m0,this.m1,(i-this.i0)/(this.i1-this.i0)));T[0].s=a;T[N].s=b;for(let i=1;i<=N;i++)T[i].s=Math.max(T[i].s,T[i-1].s+.01);this.s1=T[N].s;
  /* pagar jalan utama terbuka di mulut gang: eo = batas baru di sisi itu */for(let i=0;i<=N;i++)if(i<this.i0+1||i>this.i1-1){const m=M.T[M.ix(Math.round(T[i].ms/M.DS))];for(const o of[-1,0,1]){const q=M.T[M.ix(M.ix(Math.round(T[i].ms/M.DS))+o)];q.eo=Math.max(q.eo||0,q.ed,Math.abs(T[i].md)+def.hw+.75)}m.es=sd}for(const t of M.T)if(t.eo)t.es=sd}
 ix(i){return clamp(i,0,this.N)}w(s){return this.M.w(s)}ada(s){return s>=this.s0&&s<=this.s1}
 f(s){const T=this.T;let a=0,b=this.N;while(b-a>1){const m=a+b>>1;T[m].s<=s?a=m:b=m}return a+clamp((s-T[a].s)/(T[b].s-T[a].s),0,1)}
 /* s setelah maju m meter di jalur ini */maju(s,m){if(s>=this.s1||s<this.s0)return s+m;const f=this.f(s)+m/this.DS;if(f>=this.N)return this.s1+(f-this.N)*this.DS;const i=Math.max(0,Math.floor(f));return lerp(this.T[i].s,this.T[Math.min(this.N,i+1)].s,clamp(f-i,0,1))}
 at(s,d,o={}){if(s>this.s1||s<this.s0)return this.M.at(s,d,o);const f=this.f(s),i=Math.min(this.N-1,Math.floor(f)),t=f-i,a=this.T[i],b=this.T[i+1];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return s>this.s1||s<this.s0?this.M.q(s):this.T[Math.round(this.f(s))]}
 y(s){const f=this.f(s),i=Math.min(this.N-1,Math.floor(f));return lerp(this.T[i].y,this.T[i+1].y,f-i)}
 sl(s){return this.q(s).sl}inGap(){return false}zona(){return null}get pads(){return[]}get ramps(){return[]}
 cari(k,i,n){const T=this.T;let b=i,bd=1e12;for(let j=Math.max(0,i-n);j<=Math.min(this.N,i+n);j++){const q=T[j],d=(k.x-q.x)**2+(k.z-q.z)**2;if(d<bd){bd=d;b=j}}const q=T[b];return{i:b,d:(k.x-q.x)*q.rx+(k.z-q.z)*q.rz,al:(k.x-q.x)*Math.sin(q.h)+(k.z-q.z)*Math.cos(q.h)}}
 locate(k){const c=this.cari(k,k.i,9),L=this.LEN;k.i=c.i;k.d=c.d;k.s=this.maju(this.T[c.i].s,c.al);k.prog=k.lap*L+k.s}
 /* pindah jalur di mulut gang: dari utama ke gang, atau sebaliknya */
 pindah(k){const M=this.M;if(!k.B){const awal=k.s>this.s0+3&&k.s<this.m0+4,akhir=k.s>this.m1-4&&k.s<this.s1-3;if(!awal&&!akhir||k.d*this.sd<M.HW*.55)return;const c=this.cari(k,awal?0:this.N,this.N>>1);if(Math.abs(c.d)<this.HW+.4&&k.d*this.sd>M.HW-.4){k.B=this;k.i=c.i;this.locate(k)}return}
  const buka=k.i<this.i0+2||k.i>this.i1-2;if(!buka)return;const q=M.dekat(k.x,k.z,this.T[k.i].ms);if(q.d*this.sd<M.HW-1.2||k.i>=this.N-1&&k.s>=this.s1-.5){k.B=null;k.i=q.i;M.locate(k)}}}
