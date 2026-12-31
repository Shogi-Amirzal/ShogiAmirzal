// Terowongan batu di jalur utama: tabung lava yang sudah dingin (Volcano) dan gua kelelawar (Jungle)
import {THREE,TAU,lerp,rnd,rr,LOWQ,Bd,box,cyl,sph,cap,tube,lump} from './engine.js';
const PI=Math.PI,cone=(r,h,n=8)=>cyl(0,r,h,n);
/* W: dunia, a..e: rentang meter, b: perakit benda diam */
export function lorong(W,a,e,b,jenis){const tr=W.tr,hw=tr.HW,lava=jenis==='lava',R=hw+3.2,nn=LOWQ?14:20,TI=lava?.84:.92,
 dl=lava?['#4a3a35','#3b2e2a','#574540','#332724']:['#7a7058','#6a6149','#8a8066','#5c5540'],lr=lava?['#5a4a43','#6b584c','#4b3e39']:['#6d6a52','#7f7a5e','#5a6a38'];
 W.sweep((i,s,u)=>{const o=[],lip=Math.max(0,1-Math.min(u,1-u)*(e-a)/9);for(let q=0;q<=nn;q++){const t=lerp(-.17,1.17,q/nn)*PI,k=1+.055*Math.sin(q*1.9+i*.8)+.04*Math.sin(q*3.3-i*1.5)+(lava?.02*Math.sin(i*2.6):0),r=R*k,g=lava&&(q*7+i*5)%23===0;/* lava dingin: retakan yang masih menyala */o.push([Math.cos(t)*r,Math.sin(t)*r*TI,g?'#ff4c12':dl[(i*3+q*5)%4],g?2.35:0])}
  for(let q=nn;q>=0;q--){const t=lerp(-.17,1.17,q/nn)*PI,r=(R+2+lip*1.6)*(1+.10*Math.sin(q*2.3+i*.7)+.06*Math.sin(q*1.1-i*1.2));o.push([Math.cos(t)*r,Math.sin(t)*r*TI+.2,lr[(q*2+i)%3],0])}o.push(o[0]);return o},a,e,{flat:1,st:LOWQ?3.6:2.6});
 const P=(s,d)=>tr.at(s,d);
 /* bongkahan di luar supaya menyatu dengan bukit */for(let s=a+2;s<e;s+=LOWQ?7:4.6)for(const sd of[-1,1]){const p=P(s,sd*(hw+7+rnd()*3));W.put('bongkah'+(rnd()*3|0),p.x,W.H(p.x,p.z)-.4,p.z,rnd()*6,rr(1.8,3.4));W.spots.push([p.x,p.z,2.5])}
 for(const s of[a,e])for(let i=0;i<9;i++){const t=lerp(.06,.94,i/8)*PI,p=P(s+(s===a?-1:1)*rr(-.5,.9),Math.cos(t)*(R+1.6));W.put('bongkah'+(i%3),p.x,p.y+Math.sin(t)*(R+1.6)*TI-.6,p.z,rnd()*6,rr(1.5,2.6))}
 for(let s=a+5,i=0;s<e-4;s+=LOWQ?6:4,i++){const sd=i%2?1:-1,p=P(s,sd*(hw+1.6));
  if(lava){b.add(cone(rr(.5,.9),rr(1.2,2.6),6),dl[i%4],p.x,p.y+.7,p.z,{g:.7});if(i%3===0){const q=P(s,-sd*(hw+1.5));b.add(sph(.55,8),'#ff8a3a',q.x,q.y+.05,q.z,{s:[2.1,.18,1.2],em:2.6})}}
  else{b.add(cone(rr(.4,.8),rr(1.4,3.2),6),dl[(i+1)%4],p.x,p.y+.9,p.z,{g:.72});if(i%2){/* jamur bercahaya */const q=P(s,-sd*(hw+1.7)),c=['#7fe0c0','#a6e07a','#e0b45a'][i%3];for(let j=0;j<3;j++){const h=.5+j*.28;b.add(cyl(.06,.09,h,6),'#e6dcc0',q.x+(j-1)*.42,q.y+h/2,q.z+(j%2)*.4);b.add(sph(.28+j*.05,10),c,q.x+(j-1)*.42,q.y+h,q.z+(j%2)*.4,{s:[1,.55,1],em:2.35})}}}
  /* gantungan di langit-langit */const v=P(s+1.7,rr(-hw*.7,hw*.7)),y=R*TI-.4,l=rr(1.1,2.8);b.add(cone(rr(.28,.6),l,6),dl[(i+2)%4],v.x,v.y+y-l/2,v.z,{rx:PI,g:.8});
  if(!lava&&i%2===0){/* kelelawar tidur bergantung */const w=P(s+.6,rr(-hw*.6,hw*.6));for(let j=0;j<3;j++){const x=w.x+(j-1)*.6,z=w.z+(j%2)*.5,h=y-.9-(j%2)*.3;b.add(cap(.15,.32,8),'#4a3a3a',x,w.y+h,z);b.add(sph(.15,8),'#5a4646',x,w.y+h-.36,z);for(const q of[-1,1])b.add(sph(.035,6),'#ffd24a',x+q*.06,w.y+h-.38,z-.13,{em:2.5})}}}}
/* kelelawar terbang: sayapnya mengepak lewat shader (fx.x negatif) */
export function kelelawar(){const b=new Bd(),C='#4e3d44',S='#6a4c58';b.add(sph(.26,12),C,0,1.35,0,{s:[.9,.95,1.25]});b.add(sph(.20,12),C,0,1.52,.30);for(const s of[-1,1]){b.add(cone(.08,.26,5),S,s*.12,1.76,.28);b.add(sph(.05,8),'#ffd24a',s*.08,1.56,.47,{em:2.4});b.add(cone(.022,.09,4),'#fff6e6',s*.05,1.41,.46,{rx:PI});
  b.add(box(.55,.05,.52,.02),S,s*.42,1.42,0,{sw:-5});b.add(box(.52,.04,.36,.02),S,s*.90,1.46,-.06,{sw:-9,rz:s*.12})}return b.geo()}
/* gerbang slalom: dua tiang, bendera, dan garis di salju */
export const gerbangS=v=>()=>{const b=new Bd(),c=v?'#2f6f9a':'#c13a2a';for(const s of[-1,1]){b.add(cyl(.07,.07,2.9,8),c,s*2.5,1.45,0);b.add(cyl(.09,.09,.5,8),'#fff6e6',s*2.5,.5,0);b.add(box(1.25,.95,.05,.01),c,s*3.16,2.38,0,{sw:.10,g:1});b.add(box(1.25,.2,.055,.01),'#fff6e6',s*3.16,2.38,0,{sw:.10,g:1});b.add(sph(.12,8),'#ffe08a',s*2.5,2.98,0,{em:2.2})}b.add(box(4.9,.03,.42,.005),c,0,.10,0,{g:1});return b.geo()};
