// Dataran gunung dan tangganya, bengkel kayu Wade, karang Mercusuar Laut, pelampung batas renang
import {THREE,Bd,VC,box,cyl,sph,tor,lump,tube,cap,TAU} from './lib.js';
import {ROOF,pelana,alas} from './kebun.js';
const PI=Math.PI,W1='#8a5a34',W2='#b57d45',W3='#d9a868',CR='#f6ead0',ac=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v)};
// x, z, tinggi pelana
export const KUDA=[48.7,9.5,.80];let KDM=null;export const kudaM=()=>KDM;
export const DT={c:[48,-4.5],r:[12,6.5],h:4.5,tg:[52,55]},BENGKEL=[46.3,6.4],BANGKU=[[41.2,-2.1,-.78],[56.7,-2.2,.80]],PINUS=[[38,-6],[39.6,-7.6],[41.8,-9],[37.6,-3.6],[57,-9.4],[46,-10]],KARANG=[86.5,73.6];
export const jarak=(x,y)=>Math.hypot((x+.5-DT.c[0])/DT.r[0],(y+.5-DT.c[1])/DT.r[1]);
// tinggi petak: null = bukan dataran; [tinggi, kode petak]
export function petak(x,y){if(x>=DT.tg[0]&&x<=DT.tg[1]&&y>=0&&y<=6){const q=jarak(x,y);if(q>=.94)return[Math.min(DT.h,DT.h-(y-.0)*.5),x===DT.tg[0]||x===DT.tg[1]?10:1]}const d=jarak(x,y);return d<1?[DT.h,0]:d<1.2?[3,10]:null}
export const MAYOR=[84.5,16.6];
export const SOLID=[[45,9],[48,9],[81,16],[88,16],...[43,44,45,46,47,48].flatMap(x=>[5,6,7].map(y=>[x,y])),...BANGKU.map(q=>[q[0]|0,Math.floor(q[1])]),...PINUS.map(q=>[Math.floor(q[0]),Math.floor(q[1])])];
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
 for(const[x,z,r]of BANGKU){const p=new Bd();p.add(box(1.5,.09,.46,.03),W2,0,.42,0).add(box(1.5,.09,.09,.03),W2,0,.78,-.24).add(box(1.5,.09,.09,.03),W2,0,.62,-.24);for(const s of[-1,1])p.add(box(.1,.84,.1,.03),W1,s*.62,.4,-.24).add(box(.1,.42,.1,.03),W1,s*.62,.2,.16);add(p,x,hAt(x,z),z).rotation.y=r}
 {const p=new Bd();
  for(let i=0;i<70;i++){const a=i*2.4,r=.25+.68*ac(i),x=DT.c[0]+Math.cos(a)*r*DT.r[0],z=DT.c[1]+Math.sin(a)*r*DT.r[1];if(Math.abs(x-53.5)<2&&z>-6)continue;const y=hAt(x,z);p.add(cyl(.015,.02,.26,5),'#6fa045',x,y+.12,z).add(sph(.085,7),['#f6b8cf','#ffd34f','#ffffff','#b9a0e8'][i%4],x,y+.27,z,{s:[1,.6,1]})}add(p,0,0,0)}
 // ---- bengkel kayu Wade ----
 {const[x,z]=BENGKEL,p=new Bd(),w=5.2,d=3.3;alas(p,w,d);for(let i=0;i<10;i++)p.add(box(w/10*.97,.06,d-.08,.015),[W2,'#b57d45',W3][i%3],-w/2+(i+.5)*w/10,.3,0,{j:.05});
  // dinding belakang rendah, atap miring pendek di atasnya; bagian depan terbuka ke langit
  p.add(box(w-.1,1.75,.12,.03),'#d2a066',0,1.18,-d/2+.1);for(let i=0;i<5;i++)p.add(box(w-.08,.045,.14,.01),'#b98650',0,.52+i*.36,-d/2+.11);for(const s of[-1,0,1])p.add(box(.18,2.6,.18,.03),W1,s*(w/2-.1),1.55,-d/2+.14);
  for(let r=0;r<3;r++)for(let i=0;i<10;i++)p.add(box(w/9.6,.08,.42,.03),ROOF.hijau[(i+r)%4],-w/2-.02+(i+.5)*(w+.04)/10,2.92-r*.13,-d/2+.62-r*.33,{rx:-.36,j:.07});p.add(box(w+.24,.14,.1,.02),CR,0,2.88,-d/2+.86);
  for(const s of[-1,1])p.add(box(.17,2.2,.17,.03),W1,s*(w/2-.12),1.35,d/2-.2).add(box(.3,.1,.3,.03),W2,s*(w/2-.12),2.48,d/2-.2).add(sph(.13,10),'#ffe2a0',s*(w/2-.12),2.62,d/2-.2,{em:1});
  // perkakas besar di dinding
  p.add(box(.09,.86,.09,.02),W1,-2.0,1.38,-1.42,{rz:.12}).add(box(.46,.2,.14,.03),'#8b919a',-2.05,1.8,-1.4,{rz:.12});
  p.add(box(1.05,.32,.05,.02),'#dfe5ea',-1.02,1.52,-1.41,{rz:.1}).add(box(.34,.42,.11,.05),'#c8503e',-.4,1.56,-1.4,{rz:.1});for(let i=0;i<8;i++)p.add(box(.08,.08,.05,.01),'#aeb7bf',-1.5+i*.125,1.31+i*.0125,-1.41,{rz:.78});
  p.add(box(.09,.98,.09,.02),W1,.42,1.36,-1.42,{rz:.25}).add(box(.34,.3,.09,.03),'#c3cad2',.42,1.8,-1.4,{rz:.25});
  p.add(box(.95,.07,.28,.02),W2,1.62,1.5,-1.32);for(const[a,c,h]of[[1.3,'#c8503e',.26],[1.58,'#f2c14e',.32],[1.9,'#4f8f9a',.24]])p.add(cyl(.1,.1,h,10),c,a,1.54+h/2,-1.32).add(cyl(.105,.105,.05,10),'#f6ead0',a,1.55+h,-1.32);
  // meja gergaji besar dengan papan setengah terpotong
  p.add(box(2.15,.15,1.0,.04),W3,-1.25,1.02,-.25);for(const s of[-1,1])for(const t of[-1,1])p.add(box(.15,.7,.15,.03),W1,-1.25+s*.9,.65,-.25+t*.36);p.add(box(2.35,.11,.42,.03),'#f4d9a4',-1.15,1.15,-.12,{ry:.06}).add(cyl(.4,.4,.045,22),'#dde3e8',-.85,1.2,-.12,{rx:PI/2}).add(cyl(.09,.09,.09,12),'#c8503e',-.85,1.2,-.1,{rx:PI/2});for(let i=0;i<14;i++)p.add(box(.07,.07,.05,.01),'#aeb7bf',-.85+Math.cos(i*.45)*.4,1.2+Math.sin(i*.45)*.4,-.12,{rz:i*.45+.78});for(let i=0;i<12;i++)p.add(lump(1,1,.1,i%7),'#f0d8a8',-2.0+(i%6)*.26,.36,.45+ac(i)*.4,{s:[.17,.06,.13]});
  // kursi setengah jadi
  p.add(box(.7,.1,.66,.03),'#e2b777',.72,.86,-.55).add(box(.7,.14,.09,.03),'#e2b777',.72,1.55,-.84).add(box(.7,.14,.09,.03),'#e2b777',.72,1.25,-.84);for(const s of[-1,1])p.add(box(.09,1.36,.09,.02),W3,.72+s*.29,1.0,-.84).add(box(.09,.56,.09,.02),W3,.72+s*.29,.58,-.28);
  add(p,x,hAt(x,z)-.03,z);
  // kuda goyang, karya andalan Wade: bisa dinaiki. Di sampingnya kuda-kuda kayu tempat Wade bekerja pagi hari
  {const a=0,b=0,p=new Bd();for(const t of[-1,1]){p.add(tube([[a-.78,.62,b+t*.27],[a-.42,.4,b+t*.27],[a+.38,.4,b+t*.27],[a+.76,.64,b+t*.27]],.06,12,7),'#c8503e');for(const s of[-1,1])p.add(box(.12,.62,.12,.04),W2,a+s*.32,.72,b+t*.23)}p.add(box(1.0,.42,.38,.14),'#d9954f',a-.02,1.14,b).add(box(.3,.68,.3,.1),'#d9954f',a+.42,1.5,b,{rz:-.35}).add(box(.54,.32,.3,.1),'#d9954f',a+.64,1.84,b).add(box(.15,.6,.18,.06),'#f6ead0',a+.27,1.68,b,{rz:-.35}).add(box(.4,.12,.44,.05),'#c8503e',a-.08,1.38,b).add(box(.14,.5,.14,.05),'#f6ead0',a-.56,1.06,b,{rz:-.5});for(const t of[-1,1])p.add(sph(.045,8),'#2a1d14',a+.72,1.9,b+t*.15);const m=add(p,KUDA[0],hAt(KUDA[0],KUDA[1])-.32,KUDA[1]);KDM=m;
  const u=new Bd();for(const s of[-1,1])for(const t of[-1,1])u.add(box(.07,.86,.07,.02),W1,s*.34,.40,t*.16,{rx:t*.22});u.add(box(.86,.09,.16,.02),W2,0,.80,0).add(box(1.15,.06,.26,.015),'#f4d9a4',.02,.875,0,{ry:.05}).add(lump(.1,1,.2,2),'#efd3a0',.35,.04,.32).add(lump(.08,1,.2,5),'#e7c48c',-.2,.03,.38);add(u,45.5,hAt(45.5,9.4),9.4)}
  // tumpukan papan dan gelondongan di depan samping
  const q=new Bd();for(let r=0;r<4;r++)for(let k=0;k<3;k++)q.add(box(1.5,.09,.27,.02),['#e7c48c','#d9ae70','#efd3a0'][(r+k)%3],-3.4,.08+r*.11,-.5+k*.3,{j:.05,ry:(r%2-.5)*.04});for(let r=0;r<2;r++)for(let k=0;k<3-r;k++)q.add(cyl(.17,.17,1.3,10),'#8f6238',-3.4,.17+r*.3,.72+k*.34+r*.17,{rz:PI/2,j:.08}).add(cyl(.14,.14,1.32,10),'#e8c792',-3.4,.17+r*.3,.72+k*.34+r*.17,{rz:PI/2});
  q.add(cyl(.42,.5,.5,12),'#7d5a3c',3.25,.22,.9).add(cyl(.38,.38,.03,12),'#e8c792',3.25,.48,.9).add(box(.07,.86,.07,.02),W1,3.42,.92,.9,{rz:-.5}).add(box(.3,.22,.08,.03),'#c3cad2',3.18,.6,.9,{rz:-.5});add(q,x,hAt(x,z+.6),z)}
 // ---- halaman depan wali kota: jalan batu, lampu, bendera, pagar tanaman ----
 {const q=new Bd(),[mx,mz]=MAYOR,cx=px;for(let r=0;r<4;r++)for(let k=0;k<4;k++)q.add(box(.52,.07,.44,.04),['#d8d0c0','#c9bfad','#e2dacb'][(r+k)%3],cx-.84+k*.56,hAt(cx,mz)+.02,mz-.35+r*.48,{j:.06});
  for(const s of[-1,1]){const x=cx+s*1.5;q.add(cyl(.05,.07,1.5,8),'#3f4a52',x,hAt(x,mz)+.75,mz-.2).add(sph(.17,12),'#ffe9b0',x,hAt(x,mz)+1.6,mz-.2,{em:1}).add(cyl(.02,.13,.12,8),'#3f4a52',x,hAt(x,mz)+1.8,mz-.2)}
  for(const[x,c,d]of[[81.5,'#c8483a','#f6ead0'],[88.5,'#3f8a6a','#f2c14e']]){const y=hAt(x,mz);q.add(cyl(.18,.24,.22,10),'#a39b8f',x,y+.1,mz).add(cyl(.04,.055,3.4,8),'#f6f1e4',x,y+1.8,mz).add(sph(.08,10),'#f2c14e',x,y+3.54,mz);for(let i=0;i<5;i++)q.add(box(.2,.62,.03,.01),i===2?d:c,x+.13+i*.19,y+3.05,mz,{sw:(p,u)=>.05+.03*i,g:1})}add(q,0,0,0)}
 // ---- karang di bawah Mercusuar Laut ----
 {const q=new Bd(),[x,z]=KARANG;for(let i=0;i<34;i++){const a=i*2.4,r=1.9+1.7*ac(i),X=x+Math.cos(a)*r*1.15,Z=z+Math.sin(a)*r;if(Z>z+1.1&&Math.abs(X-x)<1.5||Z<z-1.4&&Math.abs(X-x)<1.3)continue;const s=.24+.34*ac(i,2);q.add(lump(1,1,.22,i%7),['#8d867c','#a29a8e','#767068','#b6aea0'][i%4],X,hAt(X,Z)+s*.15,Z,{s:[s,s*.62,s*.85],ry:i})}add(q,0,0,0)}}
// batas renang: tali melengkung, pelampung kecil berselang warna, dan pelampung penanda berbendera
export function pelampung(LL,air){const g=new THREE.Group(),K=[],B=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),E=new THREE.Euler(),tali=new Bd(.5);
 for(const L of LL){const c=new THREE.CatmullRomCurve3(L.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),n=Math.round(c.getLength()/.62),P=c.getSpacedPoints(n);let R=[];const tutup=()=>{if(R.length>2)tali.add(tube(R.filter((_,i)=>i%2===0||i===R.length-1).map(p=>[p.x,.03,p.z]),.028,Math.max(6,R.length),4),'#efe4cc');R=[]};P.forEach((p,i)=>{if(!air(p.x,p.z)){tutup();return}R.push(p);const a=P[Math.min(n,i+1)],b=P[Math.max(0,i-1)],ry=-Math.atan2(a.z-b.z,a.x-b.x);if(i%13===6)B.push([p.x,p.z,ry]);else K.push([p.x,p.z,ry,i])});tutup()}
 const inst=(b,N,f)=>{const m=new THREE.InstancedMesh(b.geo(),VC,N.length);N.forEach((q,i)=>f(m,q,i));m.frustumCulled=false;m.receiveShadow=true;g.add(m);return m};
 // pelampung kecil: tiga warna berurutan per kelompok
 const W=['#ee6a4a','#fff6e6','#4fb0b8'];for(let w=0;w<3;w++){const b=new Bd(.5);b.add(cap(.105,.13,7),W[w],0,.05,0,{rz:PI/2});inst(b,K.filter(q=>((q[3]/3|0)%3)===w),(m,q,i)=>m.setMatrixAt(i,M.compose(V.set(q[0],0,q[1]),Q.setFromEuler(E.set(0,q[2],0)),S1)))}
 // penanda besar: badan bulat bergaris, tiang, bendera
 {const b=new Bd(.5);b.add(sph(.34,14),'#fff6e6',0,.12,0,{s:[1,.82,1]}).add(cyl(.352,.352,.13,16),'#ee6a4a',0,.14,0).add(tor(.3,.07,TAU,16),'#4fb0b8',0,-.02,0,{rx:PI/2}).add(cyl(.028,.036,.95,7),'#fff6e6',0,.8,0).add(sph(.055,8),'#f2c14e',0,1.3,0);for(let i=0;i<4;i++)b.add(box(.13,.3-i*.055,.025,.008),i&1?'#fff6e6':'#ee6a4a',.09+i*.125,1.08,0,{sw:(p,u)=>.04+.03*i});inst(b,B,(m,q,i)=>m.setMatrixAt(i,M.compose(V.set(q[0],0,q[1]),Q.setFromEuler(E.set(0,i*1.1,0)),S1)))}
 const t=tali.mesh(VC);t.frustumCulled=false;g.add(t);return g}
