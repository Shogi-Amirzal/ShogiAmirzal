// Palet warna GASPOL!: semua warna dunia dan kendaraan lewat sini, jadi satu game punya satu keluarga warna.
// ?palet=a|b|c untuk membandingkan, ?palet=lama untuk warna sebelum dirapikan.
import {Color} from '../vendor/three160/three.module.min.js';
let q=new URLSearchParams(location.search).get('palet');export const PN=['a','b','c','lama'].includes(q)?q:'a';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,_c=new Color(),_h={},hex=(h,s,l)=>'#'+_c.setHSL(((h%360)+360)%360/360,clamp(s,0,1),clamp(l,0,1),'srgb').getHexString('srgb');
const hsl=c=>{_c.set(c).getHSL(_h,'srgb');return[_h.h*360,_h.s,_h.l]};
/* titik: [rona asal, rona baru, kali jenuh, kali terang]; netral: [rona, jenuh terang, jenuh gelap] */
function nada(P,N,cap=.62){const m=new Map(),F=c=>{if(typeof c!=='string')c='#'+_c.set(c).getHexString();let o=m.get(c);if(o)return o;const[h,s,l]=hsl(c),cr=s*(1-Math.abs(2*l-1));
  if(cr<.10)o=hex(N[0],lerp(N[2],N[1],l),l>.9?lerp(.9,.955,(l-.9)*10):l<.25?l*.92+.015:l*.97);
  else{let i=0;while(i<P.length-2&&P[i+1][0]<=h)i++;const a=P[i],b=P[i+1],k=clamp((h-a[0])/(b[0]-a[0]),0,1);let dh=b[1]-a[1];if(dh>180)dh-=360;if(dh<-180)dh+=360;o=hex(a[1]+dh*k,Math.min(cap,s*lerp(a[2],b[2],k)),l*lerp(a[3],b[3],k)+(l>.8?.02:0))}
  m.set(c,o);return o};F.m=m;return F}
const PTS={
 /* A Golden Heritage: bata, gading, kuningan, zaitun, sedikit biru petrol */
 a:[[[0,11,.74,.86],[25,22,.80,.92],[45,37,.76,.92],[70,56,.62,.90],[110,84,.55,.88],[150,120,.42,.90],[180,176,.42,.80],[210,196,.42,.84],[250,206,.36,.84],[256,350,.34,.82],[275,350,.34,.82],[320,8,.46,.92],[345,8,.62,.88],[360,11,.74,.86]],[36,.42,.20]],
 /* B Batik Sogan: cokelat sogan, gading, emas, nila tua */
 b:[[[0,14,.62,.66],[25,24,.66,.74],[45,40,.80,.86],[70,48,.50,.74],[110,70,.40,.70],[150,150,.26,.66],[180,205,.40,.62],[210,214,.46,.64],[250,220,.44,.66],[256,14,.34,.62],[275,14,.34,.62],[320,16,.42,.76],[345,12,.52,.68],[360,14,.62,.66]],[34,.46,.26]],
 /* C Tropical Linen: terakota muda, sage, pasir, putih linen */
 c:[[[0,14,.52,1.02],[25,24,.56,1.02],[45,40,.56,1.0],[70,64,.42,1.0],[110,96,.36,1.0],[150,140,.30,1.02],[180,178,.30,1.0],[210,200,.32,1.02],[250,212,.28,1.04],[256,345,.24,1.04],[275,345,.24,1.04],[320,12,.38,1.02],[345,12,.46,1.02],[360,14,.52,1.02]],[38,.30,.14]]};
const lama=c=>c;export const dunia=PN==='lama'?lama:nada(...PTS[PN]);
/* ---- kendaraan: satu warna utama, satu pendamping, satu aksen ---- */
const G='#c8983e',KR='#efe2c6',HT='#2a2320';
const KD={a:[ // [utama, pendamping, aksen] tiap gaya
 [['#c4602a',KR,G],['#d9a23a','#6e2f22',KR],['#5a2430',G,KR]],
 [['#eadcbf','#7c2d2c',G],['#8a3a2e',KR,G],['#5d6b4c',KR,G]],
 [['#1f5560',KR,G],['#2b2c33','#b5532d',G],['#dcc9a0','#3f6a5c',G]],
 [['#d29a2f','#4a3226',KR],['#ece1ca','#8c2f27',G],['#b9602d','#33302f',KR]],
 [['#8f2524',KR,G],['#dccfae','#a4552a',HT],['#27455a',KR,G]],
 [['#6a6d45','#d8c598',G],['#b7683c',KR,G],['#c9b283','#4c4a38',G]],
 [['#2f5a48',KR,G],['#a23a2b',KR,G],['#7a5233','#d8c598',G]],
 [['#b8321f',KR,G],['#e6dabf','#2f5a66',G],['#b98a55','#7c2d2c',KR]],
 [['#24405c',KR,G],['#6d2a2c',KR,G],['#3a3431','#c4602a',G]],
 [['#9c4a4c',KR,G],['#3d6656','#c4602a',G],['#d9a94a','#a8512c',KR]]]};
const alih=(f,k)=>k.map(v=>v.map(w=>w.map(f)));
KD.b=alih(nada(...PTS.b),KD.a);KD.c=alih(c=>{const[h,s,l]=hsl(c);return hex(h,s*.62,lerp(l,.62,.38))},KD.a);
/* warna utama asal dicari dari luas bagian, lalu keluarganya diganti; bahan alam (kayu, kulit) hanya dihangatkan */
export function kendaraan(i,g){if(PN==='lama')return{f:lama};const[U,S,A]=KD[PN][i][g].map(hsl),m=new Map();let hU=i===3&&g===0?44:null,hS=i===3&&g===0?4:null,lU=.5,lS=.5;const beda=(a,b)=>Math.abs(((a-b+540)%360)-180),fam=c=>{const[h,s,l]=hsl(c);return[h,s,l,s*(1-Math.abs(2*l-1))]};
 return{pre(L){if(hU!==null)return;const B=[];for(const p of L){if(typeof p.c!=='string'||p.o.em)continue;const[h,s,l,cr]=fam(p.c);if(cr<.26||h>15&&h<42&&l<.5)continue;const b=p.g.boundingBox;if(!b)continue;const e=p.m.elements,x=(b.max.x-b.min.x)*Math.hypot(e[0],e[1],e[2]),y=(b.max.y-b.min.y)*Math.hypot(e[4],e[5],e[6]),z=(b.max.z-b.min.z)*Math.hypot(e[8],e[9],e[10]),w=x*y+y*z+x*z;let q=B.find(q=>beda(q.h,h)<22);if(!q)B.push(q={h,l,w:0});q.w+=w}B.sort((a,b)=>b.w-a.w);if(B[0]){hU=B[0].h;lU=B[0].l}if(B[1]){hS=B[1].h;lS=B[1].l}},
  f(c){let o=m.get(c);if(o)return o;const[h,s,l,cr]=fam(c),pk=(T,l0)=>hex(T[0],T[1],T[2]+(l-l0)*.6);if(cr<.12)o=dunia(c);else if(h>15&&h<42&&l<.5)o=dunia(c);else if(hU!==null&&beda(h,hU)<22)o=pk(U,lU);else if(hS!==null&&beda(h,hS)<22)o=pk(S,lS);else if(h>28&&h<65)o=pk(A,.58);else if(i===3&&g===0&&h>80&&h<160)o=dunia(c);else if(hU===null)o=pk(U[2]>.7?S:U,.5);else o=pk(cr>.3?S:U,.55);if(hU!==null)m.set(c,o);return o}}}
export const wakil=(i,g=0)=>PN==='lama'?null:KD[PN][i][g][0];
/* ---- suasana peta ---- */
const S={a:{beach:{},volcano:{air:['#b5cbb4','#4d8587']},
 kampung:{sky:['#ffdcaa',3.5,[9,7.2,-7],'#dde6e6','#c2a26c',1.55,'#f6e3c2','#86b1bf','#fffaf2',1.12,'#ffe6bf',0],g:['#728338','#bdb35c'],d:['#94603a','#c79a66'],r:['#6e5a4a','#a58c6c'],curb:['#a8452f','#efe2c6'],fol:['#8a9a48','#a3aa5a','#738a45'],sat:1.0,air:['#b5cbb4','#4d8587']},
 forest:{sky:['#ffb877',2.7,[-12,7,5],'#a9aec4','#5d5048',1.75,'#b08a84','#3a4468','#fff6ec',1.22,'#ffd9a8',.55],g:['#3a5a40','#7f8f56'],d:['#5a4236','#97755a'],r:['#4a4148','#7f7070'],curb:['#8a4a34','#f0dfba'],fol:['#4c7560','#5f8262','#7d8c5a'],sat:1.0,air:['#8fc4b0','#2f5a66']},
 snow:{sky:['#ffd2a0',3.0,[-11,6.6,7],'#dfe2ea','#c0bfc8',1.95,'#f1dcc8','#7d9fc0','#fffaf4',1.0,'#ffe2c0',.10],g:['#e8e6e6','#fffaf2'],d:['#c3c4cc','#ece8e6'],r:['#6a6a78','#a3a2ac'],curb:['#8f3a30','#f6ecd8'],fol:['#fffaf4','#ece8e4','#dcdcdc'],sat:.98}},
 b:{kampung:{sky:['#ffc27c',3.4,[10,5,-7],'#b9b6b4','#7a5a3a',1.15,'#e8c594','#5f7486','#fff3e2',1.32,'#ffd9a0',0],g:['#4e5228','#94833f'],d:['#74482a','#a97c4e'],r:['#5a4636','#8f7656'],curb:['#5a2c1c','#ead9b4'],fol:['#4f5a2c','#68693a','#434f2a'],sat:1.0,air:['#8fa58c','#2f5660']}},
 c:{kampung:{sky:['#fff0d6',3.2,[8,9,-5],'#e2ebea','#c2b490',1.45,'#efe9dc','#a6c6cc','#fffdf8',1.03,'#ffffff',0],g:['#8a9a62','#c6c48c'],d:['#b98d68','#dcbf9a'],r:['#8f8274','#bfae98'],curb:['#c98a6a','#f7f0e2'],fol:['#8ea070','#a3ad80','#7f9468'],sat:.96,air:['#cfe0d6','#86b3b3']}}};
/* warna suasana sudah final: jangan disaring lagi */for(const t of Object.values(S[PN]||{}))for(const v of Object.values(t))if(Array.isArray(v))for(const c of v)if(typeof c==='string'&&dunia.m)dunia.m.set(c,c);
export const suasana=(id,th)=>PN==='lama'?th:{...th,...((S[PN]||{})[id]||{})};
