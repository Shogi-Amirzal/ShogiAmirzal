// Palet TARKAM!: semua warna dunia, jersey, dan menu lewat sini supaya jadi satu keluarga yang hangat.
// Latar diredam penuh, pemain lebih sedikit, supaya yang bermain paling menonjol. Tambahkan ?warna=0 di alamat untuk membandingkan dengan warna lama.
import*as THREE from'three';
const q=typeof location==='undefined'?null:new URLSearchParams(location.search).get('warna');
export const MODE=q==='0'?0:1;const WK=[0,.68][MODE];
// rona asal, rona baru, kali jenuh, kali terang
const P=[[0,9,.72,.87],[25,24,.78,.93],[45,41,.80,.96],[70,60,.66,.92],[110,88,.56,.88],[150,146,.56,.90],[180,184,.54,.88],[210,205,.56,.90],[250,232,.48,.90],[275,300,.42,.90],[320,344,.52,.93],[345,2,.58,.92],[360,9,.72,.87]];
const NT=.34;
const _a=new THREE.Color(),_b=new THREE.Color(),h={},M=new Map(),lr=(a,b,k)=>a+(b-a)*k;
export function palet(c,k=1){k=Math.min(1,k*WK);if(!k)return new THREE.Color(c);const id=(c.isColor?c.getHexString():c)+'|'+k.toFixed(3);let o=M.get(id);if(o)return o;_a.set(c);_a.getHSL(h,'srgb');const H=h.h*360,s=h.s,l=h.l,cr=s*(1-Math.abs(2*l-1));
  if(cr<.09)_b.setHSL(36/360,l>.5?lr(.10,NT,l):.10,Math.min(.965,l*.975+.005),'srgb');
  else{let i=0;while(i<P.length-2&&P[i+1][0]<=H)i++;const a=P[i],b=P[i+1],u=(H-a[0])/(b[0]-a[0]);let d=b[1]-a[1];if(d>180)d-=360;if(d<-180)d+=360;_b.setHSL((((a[1]+d*u)%360)+360)%360/360,s*lr(a[2],b[2],u),Math.min(.97,l*lr(a[3],b[3],u)+(l>.8?.03:0)),'srgb');}
  o=_a.clone().lerp(_b,k);M.set(id,o);return o;}
export const hex=(c,k)=>MODE?'#'+palet(c,k).getHexString():c;
// kanvas: papan iklan dan mural ikut palet tanpa mengubah kode gambarnya
export function kuas(g,k=1){if(!MODE)return g;for(const n of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,n);Object.defineProperty(g,n,{get(){return d.get.call(this);},set(v){d.set.call(this,typeof v==='string'&&v[0]==='#'?hex(v,k):v);}});}return g;}
// warna di dalam shader ditulis sebagai angka linear: vec3(r,g,b) menjadi warna palet; pengali (*vec3) dan arah dibiarkan
export const glsl=(s,k=1)=>!MODE?s:s.replace(/([*(]?)vec3\((\d?\.\d*),(\d?\.\d*),(\d?\.\d*)\)/g,(m,p,r,g,b)=>{if(p==='*')return m;const c=palet(new THREE.Color().setRGB(+r,+g,+b),k);return p+'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(3))+')';});
// jersey: tiga jersey elegan yang dipilih hanya dihangatkan sedikit
export function timWarna(T){if(!MODE)return;T.forEach((t,i)=>{const k=[1,2,3].includes(i)?.40:.85;for(const n of['shirt','alt','shorts','sock','c2','c3','sleeve','ui'])if(t[n])t[n]=hex(t[n],k);for(const n of['num','numF','jc'])if(t[n])t[n]=t[n].map(c=>hex(c,k));for(const p of t.players)for(const n of['shoe','band','bow','streak','cap'])if(p[n]&&typeof p[n]==='string')p[n]=hex(p[n],.8);else if(p.look?.[n]&&typeof p.look[n]==='string')p.look[n]=hex(p.look[n],.8);});}
export const JENUH=[1,.95][MODE];
