// ---- warga berjalan sungguhan: keluar-masuk lewat pintu, tidak muncul/hilang di depan mata ----
const jauhN=(x,z)=>mode!=='out'||!inReg(z)||Math.hypot(P.x-x,P.z-z)>28;
const bebasN=(x,z)=>{x=Math.floor(x);z=Math.floor(z);if(walkT(x,z))return[x,z];let b=null,bd=1e9;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){if(!walkT(x+i,z+j))continue;const d=i*i+j*j;if(d<bd){bd=d;b=[x+i,z+j]}}return b};
// jalan ke (x,z) lalu jalankan akhir(); hanya boleh pindah langsung kalau awal & tujuan sama-sama tidak terlihat pemain
function tujuN(o,x,z,akhir){o.tg={x,z,akhir};o.path=[];o.tr=2.5;if(jauhN(o.x,o.z)&&jauhN(x,z)){o.x=x;o.z=z;o.tg=null;akhir&&akhir();return}
 if((o.z<78)!==(z<78))return;const a=bebasN(o.x,o.z),b=bebasN(x,z),pa=a&&b&&findPath(a[0],a[1],b[0],b[1]);if(!pa)return;if(!walkT(Math.floor(o.x),Math.floor(o.z)))pa.unshift([a[0]+.5,a[1]+.5]);pa.push([x,z]);
 while(pa.length>1&&jauhN(o.x,o.z)){const q=pa[0],L=Math.hypot(q[0]-o.x,q[1]-o.z),n=Math.ceil(L/2);let ok=1;for(let i=1;i<=n;i++){const u=i/n,X=o.x+(q[0]-o.x)*u,Z=o.z+(q[1]-o.z)*u;if(!jauhN(X,Z)){ok=0;break}o.x=X;o.z=Z}if(!ok)break;pa.shift()}
 o.path=pa}
const masukN=o=>{o.st='masuk';o.path=[o.sq.slice()];o.tg=null};
let nMul=0;function npcStep(dt){{const L=[];for(const o of NP)if(o.st==='out'&&o.fixed&&o.fixed.voli!=null)L[o.fixed.voli]=o;const on=mode==='out'&&world==='island'&&L.filter(Boolean).length===4&&Math.hypot(P.x-43.5,P.z-66.5)<34;VOLI.step(dt,on?L:[],Math.hypot(P.x-43.5,P.z-66.5)<11)}
 const mn=G.min,LIM=lowQ?18:27;ruangN(dt);const awal=!nMul;nMul=1;for(const o of NP){const d=o.d,al=d.alt&&d.alt.find(a=>mn>=a[0]&&mn<a[1]),rr=al?al[2]:d.r,want=al||d.w.some(w=>mn>=w[0]&&mn<w[1]),key=al?al[0]:-1;o.sq??=[o.sp[0],o.sp[1]-1.35];
  if(want&&o.st==='gone'){o.st='out';o.tg=null;o.fixed=null;o.path=[];o.wait=.6;if(awal){const p=al&&al[3]&&al[3].fix||pickSpot(rr)||o.sp;o.x=p[0];o.z=p[1];o.reg=al&&al[3]&&al[3].fix?undefined:key}else{o.x=o.sq[0];o.z=o.sq[1];o.path=[o.sp.slice()];o.reg=undefined;o.kl=1}}
  else if(want&&(o.st==='leave'||o.st==='masuk')){o.kl=o.st==='masuk';o.st='out';o.tg=null;o.path=o.kl?[o.sp.slice()]:[];o.reg=undefined}
  else if(!want&&o.st==='out'){o.fixed=null;o.st='leave';tujuN(o,o.sp[0],o.sp[1],()=>masukN(o))}
  if(o.st==='out'&&o.reg!==key&&!(o.kl&&o.path.length)){o.kl=0;o.reg=key;o.fixed=null;if(al&&al[3]&&al[3].fix){const f=al[3];tujuN(o,f.fix[0],f.fix[1],()=>{o.fixed=f;o.x=f.fix[0];o.z=f.fix[1]})}else{const p=pickSpot(rr);if(p)tujuN(o,p[0],p[1]);o.wait=1+Math.random()*3}}
  if(o.st==='gone'){if(o.bob){o.bob.visible=false;o.ln.visible=false}continue}
  const dxp=P.x-o.x,dzp=P.z-o.z,near=mode==='out'&&Math.hypot(dxp,dzp)<1.7&&o.st==='out'&&!o.kl;let mv=0;
  if(o.fixed)o.path=[];
  else if(near&&!(o.tg&&al&&al[3]))o.fa=Math.atan2(dxp,dzp);
  else if(o.path.length){const tg=o.path[0],dx=tg[0]-o.x,dz=tg[1]-o.z,dl=Math.hypot(dx,dz),stp=(o.tg?1.75:1.25)*dt;if(dl<=stp){o.x=tg[0];o.z=tg[1];o.path.shift()}else{o.x+=dx/dl*stp;o.z+=dz/dl*stp}if(dl>.01)o.fa=Math.atan2(dx,dz);mv=1;
   if(o.tg&&(o.tr-=dt)<=0){o.tr=2.5;if(jauhN(o.x,o.z)&&jauhN(o.tg.x,o.tg.z)){o.x=o.tg.x;o.z=o.tg.z;o.path=[]}}}
  else if(o.st==='masuk'){o.st='gone';o.g.visible=false;continue}
  if(o.tg&&!o.path.length&&!o.fixed){const T=o.tg;if(Math.hypot(T.x-o.x,T.z-o.z)<.12){o.tg=null;T.akhir&&T.akhir()}else if((o.tr-=dt)<=0)tujuN(o,T.x,T.z,T.akhir)}
  else if(!o.tg&&!o.path.length&&!o.fixed&&o.st==='out'&&!near){o.wait-=dt;if(o.wait<=0){const p=pickSpot(rr);o.wait=2+Math.random()*5;if(p){const a=bebasN(o.x,o.z),pa=a&&findPath(a[0],a[1],Math.floor(p[0]),Math.floor(p[1]));if(pa)o.path=pa}}}
  const dist=Math.hypot(dxp,dzp),vis=mode==='out'&&inReg(o.z)&&dist<LIM;o.g.visible=vis;if(!vis){if(o.bob){o.bob.visible=false;o.ln.visible=false}continue}
  o.s0??=o.g.scale.x;{const dq=Math.hypot(o.x-o.sq[0],o.z-o.sq[1]),pt=(o.kl||o.st==='masuk')?Math.min(1,.15+dq/.45):1;o.g.scale.setScalar(o.s0*Math.min(1,(LIM-dist)/1.5+.02)*pt)}
