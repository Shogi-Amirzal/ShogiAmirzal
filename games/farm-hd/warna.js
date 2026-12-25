// Palet Harvest Town: semua warna dunia disaring lewat sini supaya jadi satu keluarga yang hangat.
// Tokoh, hewan, dan hasil panen disaring lebih sedikit supaya tetap paling menonjol.
// ?warna=0 warna lama · 1 hangat ringan · 2 mendekati GASPOL!
import*as THREE from'three';
const q=typeof location==='undefined'?null:new URLSearchParams(location.search).get('warna');export const WK=q==='0'?0:q==='2'?1:.62;
// rona asal, rona baru, kali jenuh, kali terang
const P=[[0,9,.70,.85],[25,23,.78,.92],[45,40,.80,.95],[70,58,.66,.92],[110,86,.56,.88],[150,126,.46,.90],[180,178,.50,.88],[210,200,.50,.88],[250,222,.44,.88],[275,300,.40,.90],[320,350,.38,.92],[345,2,.48,.90],[360,9,.70,.85]];
const _a=new THREE.Color(),_b=new THREE.Color(),h={},M=new Map(),lr=(a,b,k)=>a+(b-a)*k;
export function palet(c,k=1){k=Math.min(1,k*WK);if(!k)return new THREE.Color(c);const id=(c.isColor?c.getHexString():c)+'|'+k;let o=M.get(id);if(o)return o;_a.set(c);_a.getHSL(h,'srgb');const H=h.h*360,s=h.s,l=h.l,cr=s*(1-Math.abs(2*l-1));
 if(cr<.09)_b.setHSL(36/360,l>.5?lr(.10,.36,l):.10,Math.min(.965,l*.975+.005),'srgb');
 else{let i=0;while(i<P.length-2&&P[i+1][0]<=H)i++;const a=P[i],b=P[i+1],u=(H-a[0])/(b[0]-a[0]);let d=b[1]-a[1];if(d>180)d-=360;if(d<-180)d+=360;_b.setHSL((((a[1]+d*u)%360)+360)%360/360,s*lr(a[2],b[2],u),Math.min(.97,l*lr(a[3],b[3],u)+(l>.8?.03:0)),'srgb')}
 o=_a.clone().lerp(_b,k);M.set(id,o);return o}
