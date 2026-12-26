// Dataran gunung dan tangganya, bengkel kayu Wade, karang Mercusuar Laut, pelampung batas renang
import {THREE,Bd,VC,box,cyl,sph,tor,lump,tube,TAU} from './lib.js';
import {ROOF,pelana,alas} from './kebun.js';
const PI=Math.PI,W1='#8a5a34',W2='#b57d45',W3='#d9a868',ac=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v)};
export const DT={c:[48,-4.5],r:[12,6.5],h:4.5,tg:[52,55]},BENGKEL=[45.5,6.3],BANGKU=[[45.5,-1.6],[50.4,-.2]],PINUS=[[38,-6],[39.6,-7.6],[41.8,-9],[37.6,-3.6],[58.2,-4],[46,-10]],KARANG=[86.5,73.6];
export const jarak=(x,y)=>Math.hypot((x+.5-DT.c[0])/DT.r[0],(y+.5-DT.c[1])/DT.r[1]);
// tinggi petak: null = bukan dataran; [tinggi, kode petak]
export function petak(x,y){if(x>=DT.tg[0]&&x<=DT.tg[1]&&y>=0&&y<=6){const q=jarak(x,y);if(q>=.94)return[Math.min(DT.h,DT.h-(y-.0)*.5),x===DT.tg[0]||x===DT.tg[1]?10:1]}const d=jarak(x,y);return d<1?[DT.h,0]:d<1.2?[3,10]:null}
export const MAYOR=[84.5,16.6];
export const SOLID=[[81,16],[88,16],...[43,44,45,46,47].flatMap(x=>[5,6].map(y=>[x,y])),...BANGKU.map(q=>[q[0]|0,Math.floor(q[1])]),...PINUS.map(q=>[Math.floor(q[0]),Math.floor(q[1])])];
export function bangun(g,hAt,px=84.5){const add=(b,x,y,z)=>{const m=b.mesh(VC);m.position.set(x,y,z);g.add(m);return m};
 // ---- tangga batu: undakan dari gereja, lalu tangga besar ke dataran ----
 const b=new Bd();for(const[z0,z1,n]of[[.3,6.9,17],[10.9,13.9,7]])for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n,y=hAt(54,z);b.add(box(2.1,.2,(z1-z0)/n*1.06,.04),['#d8d0c0','#cbc2b0','#e2dacb'][i%3],54,y+.02,z,{j:.06});if(i%2===0)for(const s of[-1,1])b.add(box(.36,.42,(z1-z0)/n*2.05,.09),['#a39b8f','#b2aa9d'][(i>>1)%2],54+s*1.24,y+.14,z,{j:.08})}
 for(const[z,h]of[[.1,1.3],[7.2,1.2],[14.1,1.1]])for(const s of[-1,1]){const y=hAt(54+s*1.24,z);b.add(box(.46,h,.46,.07),'#a39b8f',54+s*1.28,y+h/2-.1,z).add(box(.58,.13,.58,.05),'#cfc6b4',54+s*1.28,y+h-.06,z).add(box(.24,.28,.24,.05),'#ffe2a0',54+s*1.28,y+h+.14,z,{em:1}).add(box(.34,.08,.34,.03),W1,54+s*1.28,y+h+.31,z)}
 // batu tebing keliling dataran
 for(let i=0;i<64;i++){const a=i/64*TAU,x=DT.c[0]+Math.cos(a)*DT.r[0]*(1.07+.05*ac(i)),z=DT.c[1]+Math.sin(a)*DT.r[1]*(1.08+.05*ac(i,1));if(x>51.4&&x<56.6&&z>-1)continue;const y=hAt(x,z),s=.62+.5*ac(i,2);b.add(lump(1,1,.22,i%7),['#8f877b','#a29a8d','#7f776c','#b3ab9d'][i%4],x,y-.12,z,{s:[s,s*(.75+.4*ac(i,3)),s*.8],ry:i*1.3});if(i%5===0)b.add(lump(1,1,.15,i%5),'#6fa045',x,y+s*.55,z,{s:[s*.7,.14,s*.6],lf:.6})}
 add(b,0,0,0);
 // pinus
 {const p=new Bd();PINUS.forEach(([x,z],i)=>{const y=hAt(x,z),s=.9+.35*ac(i);p.add(cyl(.13,.19,.8,8),'#7a5436',x,y+.35,z);for(let k=0;k<4;k++)p.add(cyl(.05,(1.02-k*.2)*s,.95*s,9),['#3f7d4c','#4a8c55'][k&1],x,y+(.95+k*.56)*s,z,{lf:.5})});add(p,0,0,0)}
 // bangku menghadap desa
 {const p=new Bd();for(const[x,z]of BANGKU){const y=hAt(x,z);p.add(box(1.5,.09,.46,.03),W2,x,y+.42,z).add(box(1.5,.09,.09,.03),W2,x,y+.78,z-.24).add(box(1.5,.09,.09,.03),W2,x,y+.62,z-.24);for(const s of[-1,1])p.add(box(.1,.84,.1,.03),W1,x+s*.62,y+.4,z-.24).add(box(.1,.42,.1,.03),W1,x+s*.62,y+.2,z+.16)}
  for(let i=0;i<70;i++){const a=i*2.4,r=.25+.68*ac(i),x=DT.c[0]+Math.cos(a)*r*DT.r[0],z=DT.c[1]+Math.sin(a)*r*DT.r[1];if(Math.abs(x-53.5)<2&&z>-6)continue;const y=hAt(x,z);p.add(cyl(.015,.02,.26,5),'#6fa045',x,y+.12,z).add(sph(.085,7),['#f6b8cf','#ffd34f','#ffffff','#b9a0e8'][i%4],x,y+.27,z,{s:[1,.6,1]})}add(p,0,0,0)}
 // ---- bengkel kayu Wade ----
 {const[x,z]=BENGKEL,p=new Bd();alas(p,4.6,2.6);for(let i=0;i<9;i++)p.add(box(.5,.06,2.5,.015),[W2,'#a87340',W3][i%3],-2.06+i*.515,.3,0,{j:.05});for(const s of[-1,1])for(const t of[-1,1])p.add(box(.17,t<0?2.3:2.05,.17,.03),W1,s*2.15,t<0?1.4:1.28,t*1.1);p.add(box(4.5,.16,.16,.03),W1,0,2.32,1.1).add(box(4.5,1.5,.1,.03),'#c08a54',0,1.05,-1.12);for(let i=0;i<4;i++)p.add(box(4.52,.04,.12,.01),W1,0,.5+i*.36,-1.1);
  pelana(p,4.5,2.4,2.36,.95,.34,ROOF.hijau);
  // meja gergaji, papan setengah terpotong, serbuk
  p.add(box(1.7,.12,.8,.03),W3,-.95,.98,.15);for(const s of[-1,1])for(const t of[-1,1])p.add(box(.11,.68,.11,.02),W1,-.95+s*.72,.64,.15+t*.3);p.add(box(1.9,.08,.26,.02),'#efcf98',-.85,1.08,.2,{ry:.08}).add(cyl(.27,.27,.03,18),'#cfd6dc',-.6,1.12,.2,{rx:PI/2}).add(cyl(.06,.06,.06,10),'#7d838c',-.6,1.12,.22,{rx:PI/2});for(let i=0;i<8;i++)p.add(lump(1,1,.1,i),'#ecd2a0',-1.6+i*.2,.34,.75+ac(i)*.2,{s:[.13,.05,.1]});
  // perkakas di dinding
  p.add(box(.05,.5,.05,.01),W1,-1.6,1.45,-1.03).add(box(.26,.12,.09,.02),'#8b919a',-1.6,1.7,-1.02).add(box(.62,.2,.03,.01),'#d3dade',-.8,1.6,-1.03,{rz:.1}).add(box(.2,.24,.07,.03),W1,-.42,1.6,-1.02).add(box(.05,.6,.05,.01),W1,.05,1.5,-1.03,{rz:.25}).add(box(.2,.16,.05,.02),'#c3cad2',-.02,1.78,-1.02,{rz:.25});
  // kursi jadi dan kuda goyang
  p.add(box(.46,.07,.44,.02),W3,.75,.72,-.35).add(box(.46,.6,.07,.02),W3,.75,1.02,-.55);for(const s of[-1,1])for(const t of[-1,1])p.add(box(.06,.42,.06,.015),W1,.75+s*.18,.5,-.35+t*.17);
  p.add(box(.62,.26,.24,.08),'#d08a4a',1.55,.86,.35).add(box(.18,.42,.2,.06),'#d08a4a',1.82,1.1,.35,{rz:-.35}).add(box(.34,.2,.19,.06),'#d08a4a',1.95,1.3,.35).add(box(.1,.34,.12,.04),'#f6ead0',1.72,1.24,.35,{rz:-.35}).add(box(.24,.07,.28,.03),'#d6433a',1.52,1.01,.35);for(const t of[-1,1]){p.add(tube([[1.1,.46,.35+t*.17],[1.35,.36,.35+t*.17],[1.75,.36,.35+t*.17],[2.02,.48,.35+t*.17]],.035,10,6),W1);for(const s of[-1,1])p.add(box(.07,.4,.07,.02),W2,1.55+s*.2,.6,.35+t*.14)}
  add(p,x,hAt(x,z)-.03,z);
  // tumpukan papan dan gelondongan di depan samping
  const q=new Bd();for(let r=0;r<4;r++)for(let k=0;k<3;k++)q.add(box(1.5,.09,.27,.02),['#e7c48c','#d9ae70','#efd3a0'][(r+k)%3],-2.9,.08+r*.11,-.5+k*.3,{j:.05,ry:(r%2-.5)*.04});for(let r=0;r<2;r++)for(let k=0;k<3-r;k++)q.add(cyl(.17,.17,1.3,10),'#8f6238',-2.9,.17+r*.3,.72+k*.34+r*.17,{rz:PI/2,j:.08}).add(cyl(.14,.14,1.32,10),'#e8c792',-2.9,.17+r*.3,.72+k*.34+r*.17,{rz:PI/2});
  q.add(cyl(.3,.38,.42,10),'#7d5a3c',2.75,.2,.9).add(cyl(.27,.27,.03,10),'#e0bd88',2.75,.42,.9).add(box(.05,.62,.05,.01),W1,2.86,.72,.9,{rz:-.5}).add(box(.2,.15,.05,.02),'#c3cad2',2.7,.5,.9,{rz:-.5});add(q,x,hAt(x,z+.6),z)}
 // ---- halaman depan wali kota: jalan batu, lampu, bendera, pagar tanaman ----
 {const q=new Bd(),[mx,mz]=MAYOR,cx=px;for(let r=0;r<4;r++)for(let k=0;k<4;k++)q.add(box(.52,.07,.44,.04),['#d8d0c0','#c9bfad','#e2dacb'][(r+k)%3],cx-.84+k*.56,hAt(cx,mz)+.02,mz-.35+r*.48,{j:.06});
  for(const s of[-1,1]){const x=cx+s*1.5;q.add(cyl(.05,.07,1.5,8),'#3f4a52',x,hAt(x,mz)+.75,mz-.2).add(sph(.17,12),'#ffe9b0',x,hAt(x,mz)+1.6,mz-.2,{em:1}).add(cyl(.02,.13,.12,8),'#3f4a52',x,hAt(x,mz)+1.8,mz-.2)}
  for(const[x,c,d]of[[81.5,'#c8483a','#f6ead0'],[88.5,'#3f8a6a','#f2c14e']]){const y=hAt(x,mz);q.add(cyl(.18,.24,.22,10),'#a39b8f',x,y+.1,mz).add(cyl(.04,.055,3.4,8),'#f6f1e4',x,y+1.8,mz).add(sph(.08,10),'#f2c14e',x,y+3.54,mz);for(let i=0;i<5;i++)q.add(box(.2,.62,.03,.01),i===2?d:c,x+.13+i*.19,y+3.05,mz,{sw:(p,u)=>.05+.03*i,g:1})}add(q,0,0,0)}
 // ---- karang di bawah Mercusuar Laut ----
 {const q=new Bd(),[x,z]=KARANG;for(let i=0;i<34;i++){const a=i*2.4,r=1.9+1.7*ac(i),X=x+Math.cos(a)*r*1.15,Z=z+Math.sin(a)*r;if(Z>z+1.1&&Math.abs(X-x)<1.5||Z<z-1.4&&Math.abs(X-x)<1.3)continue;const s=.24+.34*ac(i,2);q.add(lump(1,1,.22,i%7),['#8d867c','#a29a8e','#767068','#b6aea0'][i%4],X,hAt(X,Z)+s*.15,Z,{s:[s,s*.62,s*.85],ry:i})}add(q,0,0,0)}}
// pelampung: titik [x,z] di batas renang
export function pelampung(P){const q=new Bd(.5);P.forEach(([x,z],i)=>{q.add(sph(.2,12),i%2?'#ffffff':'#f0603a',x,.02,z).add(tor(.17,.04,TAU,14),i%2?'#f0603a':'#ffffff',x,.03,z,{rx:PI/2});const n=P[i+1];if(n&&Math.hypot(n[0]-x,n[1]-z)<4)q.add(tube([[x,.03,z],[(x+n[0])/2,-.03,(z+n[1])/2],[n[0],.03,n[1]]],.025,6,5),'#f3ead8')});return q.mesh(VC)}
