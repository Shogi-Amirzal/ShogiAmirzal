// Snowy Peak: gunung bersalju, longsoran berkala, gua es, kereta gantung, dan perlengkapannya.
// Longsoran dihitung dari waktu balapan, jadi sama di semua perangkat.
import {THREE,TAU,clamp,lerp,sst,rnd,rr,LOWQ,U,VC,Bd,box,cyl,sph,cap,tor,tube,lump} from './engine.js';
import {R,LAPS,hit,buzz} from './race.js';import * as P from './fx.js';import {sfx} from './audio.js';import {papan} from './kampung.js';
const PI=Math.PI,cone=(r,h,n=12)=>cyl(0,r,h,n),rf=(a,b)=>a+(b-a)*Math.random();
/* tiap LP detik: LW detik tanda bahaya, lalu LS detik menyapu jalan dari lereng ke lembah */
const LP=11,LW=2.6,LS=2.7,DA=30,DZ=-17;
const fase=(t,ph)=>{const p=((t+ph)%LP+LP)%LP,a=p-(LP-LW-LS);return a<0?null:a<LW?a/LW-1:(a-LW)/LS};/* null diam, -1..0 tanda, 0..1 menyapu */
const PF=[[-3.2,0],[-3.0,.42],[-2.2,.86],[-.8,1.08],[1.4,1.0],[4.4,.66],[8,.34],[13,0]],NC=LOWQ?60:130;
export class Longsor{
 constructor(W){this.W=W;const tr=W.tr,L=tr.LEN;
  this.Z=W.def.lsr.map(([a,b,ph,akhir])=>{const s0=a*L,s1=b*L,m=tr.at((s0+s1)/2,0),q=tr.q((s0+s1)/2);/* sisi lereng terdekat */let e=1,bd=1e9;for(const[px,pz,r]of W.def.pk){const d=Math.hypot(px-m.x,pz-m.z)-r;if(d<bd){bd=d;e=(px-m.x)*q.rx+(pz-m.z)*q.rz>0?1:-1}}
   const z={s0,s1,ph,akhir,e,u:null,C:Array.from({length:NC},(_,i)=>({v:rnd(),l:rnd()*9-3.6,r:.4+Math.pow(rnd(),2)*1.15,a:rnd()*9}))};
   /* gulungan salju */const n=z.n=LOWQ?22:36,k=PF.length,G=new THREE.BufferGeometry(),I=[],K=[],F=[];for(let i=0;i<=n;i++)for(let j=0;j<k;j++){const w=.86+.14*((i*7+j*3)%5)/4;K.push(w*.70*(j<3?.84:1),w*.78*(j<3?.9:1),w*.93);F.push(0,0,0)}for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const p=i*k+j,o=p+k;if(e>0)I.push(p,p+1,o,p+1,o+1,o);else I.push(p,o,p+1,p+1,o,o+1)}G.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*k*3),3));G.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((n+1)*k*3).fill(0),3));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G.setAttribute('fx',new THREE.Float32BufferAttribute(F,3));G.setIndex(I);z.M=new THREE.Mesh(G,VC);z.M.frustumCulled=false;z.M.castShadow=true;W.g.add(z.M);
   const g=new Bd();g.add(lump(1,LOWQ?1:2,.20,4),'#ffffff',0,0,0,{g:.8});z.B=new THREE.InstancedMesh(g.geo(),VC,NC);z.B.frustumCulled=false;z.B.castShadow=!LOWQ;W.g.add(z.B);
   z.w=W.quad((s0+s1)/2,0,tr.HW*2,s1-s0,.13,.13,new THREE.MeshBasicMaterial({color:'#d8442a',transparent:true,opacity:0,depthWrite:false}));return z});
  this.O=new THREE.Object3D();
  /* kereta gantung */this.G=[];if(W.lift){const g=gondola();for(let i=0;i<5;i++){const m=new THREE.Mesh(g,VC);m.castShadow=true;W.g.add(m);this.G.push(m)}}this.tick(0,0)}
 get lap3(){let m=-1;for(const k of R.K)if(k.lap>m)m=k.lap;return R.on&&R.t>1&&m>=LAPS-1}
 jaga(){return 0}
 /* tepi depan longsoran, dalam satuan d */muka(z){return z.e*lerp(DA,DZ,z.u)}
 tabrak(k){if(k.B||k.fly>0||k.gh>0||k.fall>0||k.spin>0)return;const lp=this.lap3;for(const z of this.Z){const u=z.akhir&&!lp?null:fase(R.t,z.ph);if(u===null||u<0||u>.93||k.s<z.s0+3||k.s>z.s1-3)continue;const a=k.d*z.e-lerp(DA,DZ,u);if(a<-2.8-k.V.r*.3||a>5.5||k.y-this.W.tr.y(k.s)>4.5)continue;if(k.mega>0){k.v*=.985;continue}
   if(hit(k,{dur:1.1,slow:.5,push:-z.e*15})){P.puffs(k.x,k.y+.5,k.z,'#ffffff',16,2.2);if(k===R.me){sfx.ombak(1.1);R.ui.msg&&R.ui.msg('BURIED!',1,'#eaf3fb')}}}}
 tick(t,dt){const tr=this.W.tr,W=this.W,me=R.me,O=this.O,q={};const lp=this.lap3;if(lp&&!this.lap&&dt>0&&R.st==='race'&&R.ui.msg)R.ui.msg('DOUBLE AVALANCHE!',2,'#d9ecfa');this.lap=lp;
  for(const z of this.Z){const u=z.u=z.akhir&&!lp?null:fase(t,z.ph),nyapu=u!==null&&u>=0,k=PF.length;z.M.visible=z.B.visible=nyapu;z.w.visible=u!==null&&u<.55;if(u===null){z.su=0;continue}
   z.w.material.opacity=u<0?.10+.26*Math.pow(.5+.5*Math.sin(t*9),2):.2*(1-u/.55);
   const dekat=me&&!me.B&&(tr.w(z.s0-me.s)<95||me.s>z.s0&&me.s<z.s1);
   if(u<0){if(dekat&&!z.su&&dt>0){z.su=1;sfx.ledak();if(R.st==='race'){R.ui.warn&&R.ui.warn('AVALANCHE!');buzz([30,40,30,40,60])}}
    if(dt>0&&Math.random()<.7){const s=rf(z.s0,z.s1),d=z.e*rf(26,40);tr.at(s,d,q);P.smoke(q.x,W.H(q.x,q.z)+rf(0,2),q.z,'#ffffff',{vx:rf(-1,1),vy:rf(.5,2.5),vz:rf(-1,1),l:rf(.8,1.5),s:rf(.8,1.7),gr:2,a:.6})}continue}
   const d0=this.muka(z),h=5.4*sst(0,.12,u)*sst(1,.78,u),A=z.M.geometry.attributes.position,B=z.M.geometry.attributes.normal,n=z.n,tn=(s,d)=>{tr.at(s,d,q);return Math.abs(d)<tr.HW+4?tr.y(s):W.H(q.x,q.z)};
   for(let i=0;i<=n;i++){const v=i/n,s=lerp(z.s0,z.s1,v),d=d0+z.e*(Math.sin(v*17+z.ph)*.9+Math.sin(v*41+t*2)*.35+Math.pow(Math.abs(v*2-1),2)*4),e=h*(.72+.28*Math.sin(v*29+t*1.5))*sst(0,.1,v)*sst(1,.9,v);for(let j=0;j<k;j++){const dd=d+z.e*PF[j][0],y=tn(s,dd);A.setXYZ(i*k+j,q.x,y+PF[j][1]*e-(PF[j][1]?0:.3),q.z);const c=PF[j][0]<0?-z.e*.8:z.e*.25,T=tr.q(s);B.setXYZ(i*k+j,T.rx*c,.75,T.rz*c)}}A.needsUpdate=B.needsUpdate=true;
   z.C.forEach((c,i)=>{const s=lerp(z.s0+1,z.s1-1,c.v),d=d0+z.e*(c.l+Math.pow(Math.abs(c.v*2-1),2)*4),y=tn(s,d),f=Math.abs(Math.sin(t*5+c.a))*1.1;O.position.set(q.x,y+c.r*.6+(c.l<-1.5?f:h*.72),q.z);O.rotation.set(t*4+c.a,c.a,t*3*z.e);O.scale.setScalar(Math.max(.001,c.r*Math.min(1,h/2)));O.updateMatrix();z.B.setMatrixAt(i,O.matrix)});z.B.instanceMatrix.needsUpdate=true;
   if(dt>0&&dekat&&u<.95)for(let i=0;i<(LOWQ?3:7);i++){const s=rf(z.s0+3,z.s1-3),d=d0-z.e*rf(-1,1.6);const y=tn(s,d);P.smoke(q.x,y+rf(.4,h+.6),q.z,Math.random()<.6?'#ffffff':'#dbe6f2',{vx:rf(-2,2),vy:rf(1,4),vz:rf(-2,2),g:-4,l:rf(.6,1.2),s:rf(.9,1.9),gr:2.2,a:.7,dr:1})}}
  if(W.lift){const[a,b]=W.lift,T=U.uT.value,n=this.G.length;this.G.forEach((m,i)=>{const p=(T*.018+i/n)%1,bk=p>.5,v=bk?2-p*2:p*2,s=bk?1:-1,l=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=-(b[2]-a[2])/l*1.5*s,nz=(b[0]-a[0])/l*1.5*s;m.position.set(lerp(a[0],b[0],v)+nx,lerp(a[1],b[1],v)-Math.sin(v*PI*4)**2*.6,lerp(a[2],b[2],v)+nz);m.rotation.set(0,Math.atan2(b[0]-a[0],b[2]-a[2]),Math.sin(T*1.3+i)*.05)})}}}
/* ---- benda ---- */
function gondola(){const b=new Bd();b.add(box(1.7,1.5,2.2,.2),'#a8402f',0,-2.6,0);b.add(box(1.74,.62,1.7,.05),'#2f3d4a',0,-2.4,0);b.add(box(1.4,.62,2.24,.05),'#2f3d4a',0,-2.4,0);b.add(box(1.8,.16,2.3,.06),'#efe2c6',0,-1.82,0);b.add(cyl(.06,.06,1.8,6),'#4a4a52',0,-.9,0);b.add(box(.3,.2,.8,.05),'#4a4a52',0,0,0);b.add(sph(.8,10),'#ffffff',0,-1.78,0,{s:[1.05,.22,1.35]});return b.geo()}
const gund=v=>()=>{const b=new Bd();b.add(lump(1,LOWQ?1:2,.16,v*4+1),'#f4f7fb',0,.2,0,{s:[1.4,.72,1.15]});b.add(lump(.6,1,.18,v+7),'#e6edf6',1.0,.08,.35,{s:[1.2,.7,1]});if(v===2)b.add(lump(.5,1,.3,5),'#6a7590',-.7,.35,.5);return b.geo()};
const batuS=()=>{const b=new Bd();b.add(lump(1,1,.28,3),'#6a7590',0,.4,0,{s:[1.2,1,1]});b.add(lump(.92,1,.16,8),'#f7f9fc',0,.86,0,{s:[1.15,.55,.95]});return b.geo()};
const tiang=()=>{const b=new Bd();for(let i=0;i<5;i++)b.add(cyl(.075,.075,.56,8),i%2?'#f6ecd8':'#b8321f',0,.28+i*.56,0);b.add(sph(.13,8),'#e0a03a',0,2.86,0,{em:2.2});return b.geo()};
const menaraL=()=>{const b=new Bd();b.add(cyl(.22,.42,1,10),'#7d5434',0,.5,0);b.add(box(4.2,.32,.4,.06),'#7d5434',0,1.0,0);for(const s of[-1,1])b.add(cyl(.3,.3,.3,12),'#4a4a52',s*1.5,1.0,0,{rx:PI/2});return b.geo()};
const ski=()=>{const b=new Bd();b.add(cyl(.06,.06,3,6),'#7d5434',0,1.1,0,{rz:PI/2});for(const s of[-1,1])b.add(cyl(.07,.07,1.4,6),'#7d5434',s*1.3,.6,0);['#a8402f','#d9962f','#2f5560','#efe2c6','#a8402f','#2f5560'].forEach((c,i)=>{b.add(box(.17,2.3,.05,.02),c,-1.1+i*.42,1.2,.12,{rx:-.12});b.add(box(.17,.3,.05,.02),c,-1.1+i*.42,2.4,.06,{rx:.5})});return b.geo()};
const stalag=()=>{const b=new Bd();for(let i=0;i<4;i++){const a=i*2.1;b.add(cone(.24-.03*i,1.7-.35*i,6),i%2?'#bfe3f5':'#93cbe8',Math.cos(a)*.3*(i?1:0),.8-.17*i,Math.sin(a)*.3*(i?1:0),{g:1})}return b.geo()};
export const BENDA_S={gund0:[gund(0)],gund1:[gund(1)],gund2:[gund(2)],batuS:[batuS],tiang:[tiang],menaraL:[menaraL],ski:[ski],stalag:[stalag]};
export function tataS(W){const tr=W.tr,L=tr.LEN,hw=tr.HW,b=W.st,B=tr.B;
 for(const[x,z,r]of W.def.pk)W.spots.push([x,z,r*.55]);
 const ppn=(t,u,sd,o,w=5.2,h=1.05)=>{const s=u*L,T=tr.q(s);if(T.eo&&T.es===sd)return;const p=tr.at(s,sd*(T.ed+1.4)),m=papan(t,w,h,o),y0=Math.max(p.y,W.H(p.x,p.z));m.position.set(p.x,y0+2.4,p.z);m.rotation.y=p.h+PI+(sd>0?-.45:.45);W.g.add(m);const y=m.rotation.y;b.add(box(w+.1,h+.1,.06),'#8a5f3c',p.x-Math.sin(y)*.06,y0+2.4,p.z-Math.cos(y)*.06,{ry:y});b.add(box(w+.3,.2,.34,.08),'#f7f9fc',p.x,y0+2.4+h/2+.1,p.z,{ry:y});for(const e of[-1,1])b.add(cyl(.07,.08,3.2,7),'#6b4326',p.x+Math.cos(y)*e*w*.42,y0+1.3,p.z-Math.sin(y)*e*w*.42);W.spots.push([p.x,p.z,1.6])};
 const A={bg:'#f4ecd8',c:'#a8322a',b:'#a8322a'},C={bg:'#a8322a',c:'#fff6e6'},Y={bg:'#e0a83a',c:'#2a1b14',b:'#2a1b14'};ppn('DINGIN, BANG!',.085,1,C);ppn('AWAS LICIN',.165,-1,Y);ppn('GUA ES  »',.352,-1,Y,4.4,1.1);ppn('PUNCAK',.47,1,A,3.6);ppn('AWAS JURANG',.548,1,Y);ppn('AWAS LONGSOR',.70,1,Y);ppn('REM? BEKU.',.835,1,C);
 // kereta gantung dari desa ke dekat puncak
 {const[px,pz,pr]=W.def.pk[0],a=[22,W.H(22,30)+8,30],q=.10,b1=[lerp(px,22,q),0,lerp(pz,30,q)];b1[1]=W.H(b1[0],b1[2])+7;W.lift=[a,b1];const l=Math.hypot(b1[0]-a[0],b1[2]-a[2]),ry=Math.atan2(b1[0]-a[0],b1[2]-a[2]),nx=-(b1[2]-a[2])/l*1.5,nz=(b1[0]-a[0])/l*1.5;for(const s of[-1,1])b.add(tube([[a[0]+nx*s,a[1],a[2]+nz*s],[lerp(a[0],b1[0],.5)+nx*s,lerp(a[1],b1[1],.5)-.5,lerp(a[2],b1[2],.5)+nz*s],[b1[0]+nx*s,b1[1],b1[2]+nz*s]],.05,24,5),'#3a3a42');for(let i=0;i<=4;i++){const u=i/4,x=lerp(a[0],b1[0],u),z=lerp(a[2],b1[2],u),y=lerp(a[1],b1[1],u)-(i===2?.5:0),g=W.H(x,z);if(y-g>1)W.put('menaraL',x,g-.4,z,ry,[1,y-g+.4,1]);W.spots.push([x,z,3])}}
 // desa ski di kaki gunung
 W.stands('stand2',[[16,1],[L-22,-1]]);W.crowd([[42,1,14],[60,-1,12],[L*.955,1,12],[L*.985,1,10]]);
 for(let i=0;i<18;i++){const u=(.87+i*.0155)%1;W.beside('lodge'+(i%4),u*L,i%2?1:-1,hw+10+rr(0,4),rr(2.2,2.6),5)}
 W.set('xtree',-24,34,0,1.5,7);W.try('castle',52,92,-PI/2-.1,1.6,17);
 for(const[u,sd]of[[.03,-1],[.10,1],[.93,-1],[.96,1]])W.beside('ski',u*L,sd,hw+6.6,1.2,1.6);
 for(const[u,sd,k]of[[.07,-1,0],[.115,-1,2],[.44,1,1],[.46,1,0],[.91,-1,2]])W.beside('lapak'+k,u*L,sd,hw+8,1.15,2.8);
 for(let i=0;i<34;i++){const u=rnd(),p=tr.at(L*u,(rnd()<.5?-1:1)*rr(hw+7,hw+17));if(u>.25&&u<.8)continue;W.try(rnd()<.25?'igloo':'snowman',p.x,p.z,rnd()*6,rr(1.3,1.7),2.4)}
 for(let i=0;i<(LOWQ?70:130);i++){const p=tr.at(L*rr(.22,.86),(rnd()<.5?-1:1)*rr(hw+6.2,hw+24));W.try(rnd()<.55?'batuS':rnd()<.5?'cry0':'stalag',p.x,p.z,rnd()*6,rr(1,2.6),1.6)}
 // gua es: dinding, kristal, dan mulut gua
 if(B&&B.gua){const h=B.HW,i0=Math.round(B.gua[0]*B.N),i1=Math.round(B.gua[1]*B.N),s0=B.T[i0].s,s1=B.T[i1].s,Rr=h+1.75,nn=16,TI=1.28;
  W.sweep((i,s,u)=>{const o=[],lip=Math.max(0,1-Math.min(u,1-u)*22);for(let q=0;q<=nn;q++){const t=lerp(-.16,1.16,q/nn)*PI,r=Rr*(1+.05*Math.sin(q*1.7+i*.9)+.03*Math.sin(q*3.1-i*1.7)),k=(i*3+q)%4;o.push([Math.cos(t)*r,Math.sin(t)*r*TI,k===0?'#b4ecff':k===1?'#3fa9e6':k===2?'#7accf5':'#2f8ed2',0])}for(let q=nn;q>=0;q--){const t=lerp(-.16,1.16,q/nn)*PI,r=(Rr+1.7+lip*1.0)*(1+.09*Math.sin(q*2.7+i*.8)+.06*Math.sin(q*1.3-i*1.3));o.push([Math.cos(t)*r,Math.sin(t)*r*TI+.1,Math.sin(t)>.42?'#f7f9fc':q%2?'#5f7296':'#8399bd'])}o.push(o[0]);return o},s0,s1,{flat:1,st:LOWQ?4.2:3.0,tr:B});
  for(let i=i0+2;i<i1-1;i+=3){const t=B.T[i],sd=i%2?1:-1,e=(d)=>[t.x+t.rx*d,t.y,t.z+t.rz*d],p=e(sd*(h+1.0)),q=e(-sd*(h+1.1));W.put(['cry0','cry2'][i%4>1?1:0],p[0],p[1]-.1,p[2],rnd()*6,rr(.6,1.1));W.put('stalag',q[0],q[1]-.1,q[2],rnd()*6,rr(.7,1.3));if(i%2){const v=e(rr(-1.8,1.8));b.add(cone(.26,rr(1.0,1.9),6),'#cdeaf7',v[0],v[1]+Rr*TI-.7,v[2],{rx:PI,g:1,em:.6})}if(i%9===0){const v=e(sd*(h+.9));b.add(sph(.22,10),'#ffd28a',v[0],v[1]+2.6,v[2],{em:2.5})}}}
 /* dasar jurang es */if(W.jr){const q=W.jr,m=new THREE.Mesh(new THREE.PlaneGeometry(112,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#6fb2d6'}));m.position.set(q.x,q.y-13,q.z);m.rotation.y=q.h;W.g.add(m)}
 W.trees([['pineS','ptrunk']],[1],LOWQ?170:280)}
