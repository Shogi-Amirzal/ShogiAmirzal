// Perang Bola Salju di Alun-Alun (5 Dingin): 3 lawan 3, 40 detik, benteng salju kiri dan kanan
import {THREE,Bd,VC,box,sph,cyl} from './lib.js';
const PI=Math.PI,rf=(a,b)=>a+Math.random()*(b-a),jep=(v,a,b)=>Math.max(a,Math.min(b,v)),nrm=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
export const LAPANG={x0:85.4,x1:102.6,z0:32.5,z1:40.3,cx:94,cz:36.4,lama:40};
// benteng: petak x, z awal, panjang (searah z)
export const BENTENG=[[89,35,3],[91,33,1],[91,39,1],[98,35,3],[96,33,1],[96,39,1]];
const TB=1.2,WRN=['#3f8fe0','#e2503f'];
export function buat(X){const{P,ORG,Snd,hAt,scene,solid,I}=X,g=new THREE.Group();g.visible=false;g.userData.noClip=1;scene.add(g);let ada=0,S=null;
 // ---- benteng dan lapangan ----
 {const b=new Bd(.5);BENTENG.forEach(([x,z,n],q)=>{const w=x<94?0:1,y=hAt(x+.5,z+.5);for(let r=0;r<3;r++){const m=n*1.5|0||1,L=n/m;for(let i=0;i<m;i++){const gs=r%2?.12:0;b.add(box(.78-r*.05,.39,L-.05,.1),r===2?'#c3d6ea':(i+r)%2?'#8fb0d2':'#a5c1de',x+.5,y+.2+r*.385,z+L*(i+.5)+(n>1?(gs-.06):0))}}
   for(let i=0;i<n;i++)b.add(box(.5,.2,.42,.08),'#d3e1ef',x+.5,y+1.24,z+i+.5);
   if(n>1){b.add(cyl(.035,.04,2.1,7),'#8a5f3a',x+.5,y+1.75,z+n-.2);b.add(box(.05,.5,.8,.02),WRN[w],x+.5,y+2.5,z+n-.62)}
   const sx=x+.5+(w?1.05:-1.05);for(const[dx,dz,dy]of[[0,0,.13],[.26,.04,.13],[.12,.24,.13],[.13,.1,.34]])b.add(sph(.14,9),'#c9d9ea',sx+dx,y+dy,z+n+.05+dz)});const m=b.mesh(VC);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
  const s=new THREE.Shape();for(let i=0;i<=60;i++){const a=i/60*PI*2,r=1+.05*Math.sin(a*7+1)+.035*Math.sin(a*13),c=Math.cos(a),d=Math.sin(a),k=1/Math.pow(Math.pow(Math.abs(c),4)+Math.pow(Math.abs(d),4),.25),x=c*k*r*9,y=d*k*r*4.3;i?s.lineTo(x,y):s.moveTo(x,y)}const t=new THREE.Mesh(new THREE.ShapeGeometry(s,1).rotateX(-PI/2),new THREE.MeshLambertMaterial({color:'#cbd9e6',transparent:true,opacity:.9,depthWrite:false}));t.position.set(LAPANG.cx,hAt(94,36)+.018,LAPANG.cz);t.receiveShadow=true;t.renderOrder=2;g.add(t)}
 function pasang(v){if(v===ada)return;if(v&&BENTENG.some(([x,z,n])=>P.x>x-.6&&P.x<x+1.6&&P.z>z-.6&&P.z<z+n+.6)&&X.luar())return;ada=v;g.visible=!!v;for(const[x,z,n]of BENTENG)for(let i=0;i<n;i++)solid[I(x,z+i)]=v?1:0}
 const nabrak=(x,z,r)=>BENTENG.some(([a,b,n])=>x>a-r&&x<a+1+r&&z>b-r&&z<b+n+r);
 // ---- pemain ----
 const rg=new THREE.RingGeometry(.36,.5,26).rotateX(-PI/2),bg=new THREE.SphereGeometry(.15,10,8),bm=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa6bd'});
 const cincin=w=>{const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:WRN[w],transparent:true,opacity:.85,depthWrite:false}));m.renderOrder=4;m.userData.noClip=1;scene.add(m);return m};
 const TIM=[['Kid Lucy','lucy',0],['Kid Penny','penny',0],['Kid Tommy','tommy',1],['Kid Dylan','dika',1],['Kid Noah','noah',1]],TNT=[['Mayor Doug','dedi'],['Teacher Mary','mary'],['Innkeeper Harry','harry'],['Doctor Amy','amy'],['Farmer Carl','carl']];
 function orang(n,pf,x,z,fa){const d=X.vil(n),q=X.mkNpc(X.PF[d?d.pf:pf]||X.PF.mary,d&&d.s||X.kid(n)||1);q.ch.man=2;q.g.position.set(x,hAt(x,z),z);scene.add(q.g);return{n,g:q.g,ch:q.ch,x,z,fa,s:d&&d.s||1}}
 function mulai(latihan){buang();const A=TIM.map(([n,pf,w],i)=>{const z=[34,38.4,33.8,36.4,39][i],o=orang(n,pf,w?100.6:87.2,z,w?-PI/2:PI/2);const lb=X.label(n.replace('Kid ',''));lb.position.y=2.75;o.g.add(lb);return Object.assign(o,{w,hp:3,dj:0,kb:0,gt:rf(0,.6),lt:rf(.6,1.8),pt:0,mv:0,ph:0,tx:o.x,tz:o.z,cc:cincin(w)})}),N=X.low?3:5,T=TNT.slice(0,N).map(([n,pf],i)=>orang(n,pf,92.4+i*1.7,31.4,0));
  P.x=87;P.z=36.4;P.dir=3;P.fa=PI/2;P.mv=0;S={latihan,A,T,B:[],aku:{w:0,hp:3,dj:0,kb:0,x:P.x,z:P.z,aku:1,cc:cincin(0)},sk:[0,0],cd:3.4,t:LAPANG.lama,ls:0,lt:0,sel:0,sr:0,sembunyi:new Set([...TIM,...TNT].map(q=>q[0])),kn:0};papan();return S}
 function buang(){if(!S)return;for(const o of[...S.A,...S.T])o.g.removeFromParent();for(const o of[...S.A,S.aku]){o.cc.removeFromParent();o.cc.material.dispose()}for(const b of S.B)b.m.removeFromParent();S=null;const e=X.$('skv');e.style.display='none';e._t='';besar('')}
 // ---- papan nilai ----
 let el=null;function besar(t){if(!el){el=document.createElement('div');el.style.cssText="position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);z-index:12;pointer-events:none;font:900 74px HTk,system-ui,sans-serif;color:#fff;-webkit-text-stroke:7px #2b5f96;paint-order:stroke fill;text-align:center;white-space:nowrap";document.body.appendChild(el)}if(el.textContent!==t)el.textContent=t;el.style.display=t?'block':'none'}
 function papan(){const e=X.$('skv');e.replaceChildren();e._t='';const E=(t,s)=>{const q=document.createElement(t);if(s)q.style.cssText=s;e.appendChild(q);return q};S.ui=[E('b','color:#8fc7ff;white-space:nowrap'),E('i','font-style:normal;white-space:nowrap'),E('b','color:#ff9d8f;white-space:nowrap'),E('span','letter-spacing:1px;white-space:nowrap')];const x=E('button');x.textContent='✕';x.onclick=()=>selesai(1);e.style.display='flex';isi()}
 function isi(){const d=Math.max(0,Math.ceil(S.t)),v=['Timmu '+S.sk[0],(d/60|0)+':'+String(d%60).padStart(2,'0'),S.sk[1]+' Lawan',S.aku.dj>0?'💫':'💙'.repeat(S.aku.hp)+'🤍'.repeat(3-S.aku.hp)];v.forEach((t,i)=>{if(S.ui[i].textContent!==t)S.ui[i].textContent=t})}
 // ---- bola ----
 function lontar(o,tx,tz,jr){const m=new THREE.Mesh(bg,bm);m.castShadow=true;m.userData.noClip=1;scene.add(m);const T=.24+jr*.062,a=Math.atan2(tx-o.x,tz-o.z),x=o.x+Math.sin(a)*.35,z=o.z+Math.cos(a)*.35,y=1.5;S.B.push({m,w:o.w,dr:o,x,y,z,vx:(tx-x)/T,vz:(tz-z)/T,vy:(.75-y)/T+4.5*T,t:0,tx,tz,T});Snd.sfx('sw',.5)}
 function pecah(b){const y=hAt(b.x,b.z)+b.y;for(let i=0;i<9;i++)ORG.puff(b.x,y,b.z,i%3?'#ffffff':'#d5e4f2',{vx:rf(-1.4,1.4),vy:rf(.3,1.8),vz:rf(-1.2,1.2),g:-5,l:rf(.35,.7),s:rf(.07,.14),a:1})}
 function kena(o,b){S.sk[b.w]++;S.sr=1.1;S.srw=b.w;o.hp--;o.kj=.35;Snd.sfx('salju',o.aku||b.dr.aku?1:.45);if(b.dr.aku){S.kn++;Snd.sfx('coin',.5)}if(o.hp<=0){o.dj=2.5;o.hp=0;if(o.aku){besar('💫');X.say('Kena 3 kali! Istirahat sebentar.',1800)}for(let i=0;i<8;i++)ORG.puff(o.x+rf(-.4,.4),hAt(o.x,o.z)+rf(.6,1.7),o.z+rf(-.3,.3),'#ffffff',{vy:rf(.2,.9),g:-1.5,l:.8,s:.13,a:1})}}
 function bola(dt){const all=[...S.A,S.aku];for(let i=S.B.length-1;i>=0;i--){const b=S.B[i];b.t+=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=9*dt;let h=b.y<.06||b.t>2.5;if(!h&&b.t>.1&&b.y<TB+.12&&nabrak(b.x,b.z,.02))h=1;if(!h&&!S.sel)for(const o of all)if(o.w!==b.w&&o.dj<=0&&o.kb<=0&&Math.hypot(o.x-b.x,o.z-b.z)<(o.aku?.36:.42)&&b.y<(o.aku?2:1.75)){h=1;kena(o,b);break}
   if(h){pecah(b);b.m.removeFromParent();S.B.splice(i,1)}else{b.m.position.set(b.x,hAt(b.x,b.z)+b.y,b.z);b.m.rotation.x+=dt*9}}}
 // ---- akal anak-anak ----
 function pilih(o){const L=o.w?-1:1,W=BENTENG.filter(q=>(q[0]<94)===!o.w);if(Math.random()<.42){const[x,z,n]=W[Math.random()*W.length|0];o.tx=x+.5-L*1.05;o.tz=z+rf(.25,n-.25);o.gt=rf(1.3,2.6)}else{for(let i=0;i<8;i++){o.tx=o.w?rf(95,101.8):rf(86.2,93);o.tz=rf(33,39.8);if(!nabrak(o.tx,o.tz,.45))break}o.gt=rf(.9,2)}}
 function anak(o,dt){if(o.kb>0)o.kb-=dt;if(o.kj>0)o.kj-=dt;if(o.pt>0)o.pt-=dt;o.mv=0;if(o.dj>0){o.dj-=dt;if(o.dj<=0){o.hp=3;o.kb=1.3;o.gt=0}return}
  if((o.gt-=dt)<=0)pilih(o);let sp=2.7;if(o.hd>0){o.hd-=dt;sp=4.3}else for(const b of S.B)if(b.w!==o.w&&b.t>.12&&!(b.lh||(b.lh=new Set())).has(o)&&Math.hypot(b.tx-o.x,b.tz-o.z)<.9){b.lh.add(o);if(Math.random()<.3){const a=Math.atan2(b.vx,b.vz)+(Math.random()<.5?1:-1)*PI/2;o.tx=o.x+Math.sin(a)*1.3;o.tz=o.z+Math.cos(a)*1.3;o.hd=.4;o.gt=.7}}
  o.tx=jep(o.tx,LAPANG.x0+.4,LAPANG.x1-.4);o.tz=jep(o.tz,LAPANG.z0+.3,LAPANG.z1-.3);const dx=o.tx-o.x,dz=o.tz-o.z,d=Math.hypot(dx,dz);if(d>.12&&o.pt<=.12){const s=Math.min(d,sp*dt),nx=o.x+dx/d*s,nz=o.z+dz/d*s;let g=0;if(!nabrak(nx,o.z,.32)){o.x=nx;g=Math.abs(dx/d)>.12}if(!nabrak(o.x,nz,.32)){o.z=nz;g=g||Math.abs(dz/d)>.12}if(!g)o.gt=Math.min(o.gt,.15);o.mv=1;o.ph+=s*3.1;o.fa=Math.atan2(dx,dz)}
  for(const q of S.A)if(q!==o&&q.dj<=0){const ax=o.x-q.x,az=o.z-q.z,e=Math.hypot(ax,az);if(e<.7&&e>.01){const nx=o.x+ax/e*dt*1.2,nz=o.z+az/e*dt*1.2;if(!nabrak(nx,nz,.32)){o.x=nx;o.z=nz}}}
  if((o.lt-=dt)<=0){const M=[...S.A,S.aku].filter(q=>q.w!==o.w&&q.dj<=0&&q.kb<=0).map(q=>({q,d:Math.hypot(q.x-o.x,q.z-o.z)*(q.aku?1.12:1)*rf(.75,1.3)})).sort((a,b)=>a.d-b.d);o.lt=rf(1.3,2.7);if(!M.length)return;const q=M[0].q,j=Math.hypot(q.x-o.x,q.z-o.z);if(j>13)return;const er=.3+j*.05;o.fa=Math.atan2(q.x-o.x,q.z-o.z);o.pt=.42;lontar(o,q.x+nrm()*er,q.z+nrm()*er,j)}}
 function lempar(){const o=S.aku;if(S.lt>0||o.dj>0||S.cd>0||S.sel)return;S.lt=.5;let b=null;for(const q of S.A){if(q.w===0||q.dj>0)continue;const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz)-P.fa,e=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(d<12.5&&e<1.05&&(!b||d+e*3<b.v))b={q,d,v:d+e*3}}let tx,tz,j;if(b){const T=.24+b.d*.062,q=b.q,D=Math.hypot(q.tx-q.x,q.tz-q.z),v=q.mv&&D>.2?2.7:0;tx=q.x+(D?(q.tx-q.x)/D:0)*v*T*.7+nrm()*.16;tz=q.z+(D?(q.tz-q.z)/D:0)*v*T*.7+nrm()*.16;j=b.d;P.fa=Math.atan2(tx-P.x,tz-P.z)}else{j=7;tx=P.x+Math.sin(P.fa)*7;tz=P.z+Math.cos(P.fa)*7}X.pose('sow');lontar(o,tx,tz,j)}
 function selesai(stop){if(!S)return;const s=S.sk.slice(),l=S.latihan,k=S.kn;buang();X.usai(stop,s,l,k)}
 function langkah(raw){if(!S)return;const dt=Math.min(raw,.05),o=S.aku;
  P.x=jep(P.x,LAPANG.x0,LAPANG.x1);P.z=jep(P.z,LAPANG.z0,LAPANG.z1);o.x=P.x;o.z=P.z;
  if(S.cd>0){const a=Math.ceil(S.cd-.4);S.cd-=dt;const b=Math.ceil(S.cd-.4);if(a!==b&&b>=0)Snd.sfx(b?'step':'win',b?1:.5);besar(b>0?String(b):'Mulai!');if(S.cd<=0)besar('')}
  else if(!S.sel){S.t-=dt;S.lt-=dt;if(o.kb>0)o.kb-=dt;if(o.dj>0){o.dj-=dt;if(o.dj<=0){o.hp=3;o.kb=1.5;besar('')}else besar('💫 '+Math.ceil(o.dj))}for(const q of S.A)anak(q,dt);if(S.t<=0){S.sel=2.4;S.t=0;for(const q of S.A)q.dj=0;o.dj=0;besar(S.sk[0]>S.sk[1]?'🏆 Menang!':S.sk[0]<S.sk[1]?'Seru sekali!':'Seri!');Snd.sfx('win');if(S.sk[0]>=S.sk[1])X.pose('cheer')}}
  else if((S.sel-=dt)<=0)return selesai(0);
  bola(dt);if(S.sr>0)S.sr-=dt;const mn=S.sk[0]===S.sk[1]?2:S.sk[0]>S.sk[1]?0:1;
  for(const q of S.A){q.g.position.set(q.x,hAt(q.x,q.z),q.z);const p=S.sel?(mn===2||mn===q.w?'cheer':'idle'):q.dj>0?'sitg':q.pt>0?X.gaya:q.mv?'walk':S.cd>0?'hips':'idle';if(S.sel)q.fa=0;ORG.step(q.ch,p,dt,q.fa,p==='walk'?{mv:1,ph:q.ph}:{});q.g.visible=!(q.kb>0&&(q.kb*9|0)%2)}
  for(const q of S.T)ORG.step(q.ch,S.sel||S.sr>0?'cheer':'idle',dt,0,{});
  for(const q of[...S.A,o]){q.cc.position.set(q.x,hAt(q.x,q.z)+.045,q.z);q.cc.material.opacity=q.dj>0?.3:.85}isi()}
 return{mulai,langkah,selesai,pasang,lempar,get S(){return S},get ada(){return ada},duduk:()=>!!S&&S.aku.dj>0,diam:()=>!!S&&(S.cd>.4||S.aku.dj>0||S.sel>0),sembunyi:o=>!!S&&(S.sembunyi.has(o.d.n)||o.x>LAPANG.x0-1&&o.x<LAPANG.x1+1&&o.z>30.6&&o.z<LAPANG.z1+1),
  aksi(){return S.aku.dj>0?{l:'💫',f:()=>{}}:{l:'❄️ Lempar!',f:lempar}}}}
