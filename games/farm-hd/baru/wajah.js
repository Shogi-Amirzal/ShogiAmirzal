// Purwarupa gaya wajah: anime | komik | balok | lipat
import {THREE,TAU,Bd,VC,box,cyl,sph,cap,patch} from './lib.js';
const {sin,cos,abs,PI,max,min,sqrt}=Math,CY=.31,HH=.335;
const itp=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][0]){const a=T[i-1],b=T[i],t=(v-a[0])/(b[0]-a[0]);return a.slice(1).map((q,j)=>q+(b[j+1]-q)*t)}return T[T.length-1].slice(1)};
// v (-1 dagu .. 1 puncak): lebar, depan, belakang
const JF=[[-1,.07,.42,.05],[-.93,.24,.70,.26],[-.8,.45,.86,.48],[-.62,.67,.94,.70],[-.4,.86,.985,.88],[-.15,.965,1,.97],[.05,1,1,1]],
 JM=[[-1,.16,.46,.06],[-.93,.36,.74,.28],[-.8,.57,.89,.5],[-.62,.76,.95,.72],[-.4,.90,.985,.89],[-.15,.975,1,.97],[.05,1,1,1]];
const prof=(m,v)=>v<.05?itp(m?JM:JF,v):(q=>[q,q,q])(sqrt(max(0,1-((v-.05)/.95)**2))**.88);
const W=.318,DF=.305,DB=.33;
const pt=(m,az,v,r=1)=>{const p=prof(m,max(v,-.25)<v?v:max(v,-1)),s=sin(az),c=cos(az);return new THREE.Vector3(s*p[0]*W*r,CY+v*HH*(v>0?r:1),c*(c>0?p[1]*DF:p[2]*DB)*r)};
const hang=(m,az,v,r)=>{const q=pt(m,az,max(v,-.25),r);q.y=CY+v*HH*(v>0?r:1);return q};
function grid(nu,nv,f,flat){const P=[],q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)q.push(f(i/nu,j/nv));const I=[],k=(i,j)=>j*(nu+1)+i;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){I.push(k(i,j),k(i+1,j),k(i+1,j+1),k(i,j),k(i+1,j+1),k(i,j+1))}
 let g=new THREE.BufferGeometry().setFromPoints(q);g.setIndex(I);if(!flat){g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=k(0,j),b=k(nu,j);if(q[a].distanceTo(q[b])<1e-4){const v=new THREE.Vector3().fromBufferAttribute(n,a).add(new THREE.Vector3().fromBufferAttribute(n,b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}g=g.toNonIndexed()}else{g=g.toNonIndexed();g.computeVertexNormals()}g.computeBoundingBox();return g}
const head=(m,flat)=>grid(flat?9:44,flat?7:34,(a,b)=>pt(m,(a-.5)*TAU,-cos(b*PI)),flat);
const soft=(g,k=.75)=>{const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),q=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.y=(v.y-CY)*.35+.12;v.normalize();q.fromBufferAttribute(n,i).lerp(v,k).normalize();n.setXYZ(i,q.x,q.y,q.z)}return g};
const capG=(m,lo,r,flat)=>grid(flat?10:44,flat?5:16,(a,b)=>{const az=(a-.5)*TAU,l=lo(az);return pt(m,az,l+(1-l)*sin(b*PI/2),r)},flat);
// helai rambut: pita tebal yang meruncing
function lock(m,pts,w,th,flat){const cv=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:hang(m,p[0],p[1],p[2]))),n=flat?4:14,k=flat?4:10,up=new THREE.Vector3(0,CY,0);
 return grid(k,n,(a,b)=>{const c=cv.getPoint(b),t=cv.getTangent(b),o=c.clone().sub(up);o.y*=.4;o.normalize();const s=t.clone().cross(o).normalize();o.copy(s).cross(t).normalize();const e=b<.4?.55+.45*sin(b/.4*PI/2):max(.0,1-((b-.4)/.6)**1.7),an=a*TAU,x=cos(an),y=sin(an);return c.addScaledVector(s,-x*w*e).addScaledVector(o,(y>0?y*(1-.35*abs(x)):y*.5)*th*e)},flat)}
// ---- wajah dilukis ----
const S=1100,TW=1024,TH=820;
function faceTex(c,st,m){const cv=document.createElement('canvas');cv.width=TW;cv.height=TH;const g=cv.getContext('2d');g.translate(TW/2,TH/2);g.scale(S,-S);g.lineCap='round';g.lineJoin='round';
 const ink=st==='komik'?'#1b1014':'#33191a',ell=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()},ln=(p,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(p[2],p[3]);else if(p.length===6)g.quadraticCurveTo(p[2],p[3],p[4],p[5]);else g.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);g.stroke()};
 if(st==='balok'){for(const s of[-1,1]){ell(s*.215,-.135,.045,.026,'rgba(240,110,100,.5)');g.fillStyle='#2a1a1a';g.beginPath();g.roundRect(s*.125-.029,-.075,.058,.105,.026);g.fill();ell(s*.125+.009,.003,.011,.014,'#fff');if(!m){ln([s*.15,.02,s*.183,.036],.011,'#2a1a1a')}ln([s*.16,.075,s*.125,.09,s*.085,.08],m?.018:.010,c.hair)}ln([-.035,-.135,0,-.165,.035,-.135],.011,'#8a3a34');return tx(cv)}
 if(st==='lipat'){for(const s of[-1,1]){g.fillStyle='rgba(235,100,90,.28)';g.beginPath();g.moveTo(s*.15,-.09);g.lineTo(s*.235,-.075);g.lineTo(s*.19,-.13);g.fill();g.fillStyle='#231618';g.beginPath();const x=s*.125;g.moveTo(x-s*.034,.025);g.lineTo(x+s*.036,.035);g.lineTo(x+s*.03,-.045);g.lineTo(x-s*.018,-.052);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(x+.002,.022);g.lineTo(x+.02,.022);g.lineTo(x+.012,-.002);g.fill();g.fillStyle=c.hair;g.beginPath();g.moveTo(x-s*.045,.062);g.lineTo(x+s*.02,.09);g.lineTo(x+s*.055,.07);g.lineTo(x+s*.018,m?.067:.077);g.fill()}ln([-.034,-.128,0,-.156,.036,-.126],.010,'#8a3a34');return tx(cv)}
 for(const s of[-1,1]){const x=s*.122,y=-.02,ew=m?.050:.058,eh=m?.042:.062;
  const bl=g.createRadialGradient(s*.18,-.10,0,s*.18,-.10,.06);bl.addColorStop(0,st==='komik'?'rgba(240,100,100,.55)':'rgba(240,110,105,.42)');bl.addColorStop(1,'rgba(240,110,105,0)');ell(s*.18,-.10,.06,.042,bl);if(st==='komik'||!m)for(let i=-1;i<2;i++)ln([s*.18+i*.017-.005,-.108,s*.18+i*.017+.005,-.09],.0035,'rgba(200,60,70,.55)');
  const shape=()=>{g.beginPath();g.moveTo(x-s*ew,y-eh*.10);g.bezierCurveTo(x-s*ew*.75,y+eh*1.0,x+s*ew*.55,y+eh*1.25,x+s*ew,y+eh*.35);g.bezierCurveTo(x+s*ew*.95,y-eh*.55,x+s*ew*.5,y-eh*.98,x,y-eh*.98);g.bezierCurveTo(x-s*ew*.6,y-eh*.98,x-s*ew*.9,y-eh*.6,x-s*ew,y-eh*.10)};
  g.save();shape();g.fillStyle='#fffdfa';g.fill();g.clip();g.fillStyle='rgba(120,90,120,.30)';g.fillRect(x-.1,y+eh*.42,.2,.1);
  const iw=m?.027:.037,ih=m?.040:.056,G=g.createLinearGradient(0,y+ih,0,y-ih),e=new THREE.Color(c.eye||'#7a4a2a'),h=(k,l)=>{const q=e.clone();q.offsetHSL(0,k,l);return'#'+q.getHexString()};G.addColorStop(0,h(0,-.22));G.addColorStop(.45,h(.05,-.02));G.addColorStop(1,h(.15,.24));ell(x,y,iw+.004,ih+.004,h(0,-.28));ell(x,y,iw,ih,G);ell(x,y+.004,iw*.42,ih*.45,'#160c10');ell(x+iw*.38,y+ih*.42,iw*.36,ih*.28,'#fff');ell(x-iw*.40,y-ih*.45,iw*.2,ih*.15,'rgba(255,255,255,.9)');g.restore();
  // bulu mata atas
  g.fillStyle=ink;g.beginPath();g.moveTo(x-s*ew*1.04,y-eh*.12);g.bezierCurveTo(x-s*ew*.8,y+eh*1.08,x+s*ew*.55,y+eh*1.36,x+s*ew*1.05,y+eh*.42);if(m)g.lineTo(x+s*ew*1.14,y+eh*.30);else{g.lineTo(x+s*ew*1.42,y+eh*.62);g.lineTo(x+s*ew*1.13,y+eh*.22);g.lineTo(x+s*ew*1.34,y+eh*.20);g.lineTo(x+s*ew*1.0,y-eh*.08)}g.bezierCurveTo(x+s*ew*.6,y+eh*(m?1.02:.98),x-s*ew*.6,y+eh*.88,x-s*ew*1.04,y-eh*.12);g.fill();
  ln([x+s*ew*.75,y-eh*.72,x+s*ew*.2,y-eh*1.1,x-s*ew*.45,y-eh*.93],m?.004:.005,ink);if(!m)ln([x-s*ew*.5,y+eh*1.32,x+s*ew*.2,y+eh*1.62,x+s*ew*.95,y+eh*1.05],.0035,'rgba(120,60,50,.65)');
  const bc='#'+new THREE.Color(c.hair).offsetHSL(0,0,-.06).getHexString();if(m){g.fillStyle=bc;g.beginPath();g.moveTo(x-s*.052,.052);g.quadraticCurveTo(x+s*.02,.090,x+s*.066,.062);g.quadraticCurveTo(x+s*.015,.070,x-s*.054,.034);g.fill()}else ln([x-s*.045,.082,x+s*.015,.104,x+s*.062,.080],.0085,bc)}
 ln([.004,-.082,.010,-.092],.007,'rgba(170,80,60,.75)');
 if(m)ln([-.032,-.146,.004,-.166,.040,-.140],.0085,'#8a3a34');else{g.fillStyle='#b5394d';g.beginPath();g.moveTo(-.030,-.136);g.quadraticCurveTo(0,-.150,.030,-.136);g.quadraticCurveTo(0,-.186,-.030,-.136);g.fill();g.fillStyle='#f08a90';g.beginPath();g.ellipse(0,-.163,.013,.005,0,0,TAU);g.fill();ln([-.036,-.133,0,-.151,.036,-.133],.006,'#8a2a3c')}
 return tx(cv)}
const tx=cv=>{const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const ramp=new THREE.DataTexture(new Uint8Array([120,120,120,255,120,120,120,255,255,255,255,255,255,255,255,255]),4,1);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const TOON=patch(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),'vc');TOON.customProgramCacheKey=()=>'ktoon';
const OUT=new THREE.MeshBasicMaterial({color:'#2a1618',side:THREE.BackSide});OUT.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.0085;')};
export function restyle(K,c,st,m){const an=st==='anime'||st==='komik',flat=st==='lipat',hr=c.hair,H=K.H;while(H.children.length)H.remove(H.children[0]);
 const hc=new THREE.Color(hr),HL='#'+hc.clone().offsetHSL(0,.02,.13).getHexString(),HD='#'+hc.clone().offsetHSL(0,0,-.05).getHexString();
 const add=(b,p=H,sh=true)=>{const q=b.mesh(VC,sh);p.add(q);return q},b=new Bd().bare(),h=new Bd().bare();
 b.add(flat?cyl(.075,.09,.14,6):cyl(.075,.088,.14,14),c.skin,0,-.02,0,{g:.8});
 if(st==='balok'){b.add(box(.6,.56,.52,.13),c.skin,0,.30,0,{g:.95});for(const s of[-1,1])b.add(box(.06,.12,.12,.03),c.skin,s*.31,.27,0);
  h.add(box(.67,.24,.60,.10),hr,0,.52,-.02,{g:.9}).add(box(.67,.50,.22,.09),hr,0,.36,-.21,{g:.85});
  if(m){for(const[x,w,y,r]of[[-.21,.22,.455,.10],[0,.22,.475,-.05],[.21,.2,.445,-.14]])h.add(box(w,.16,.1,.045),hr,x,y,.255,{rz:r,g:.9});for(const s of[-1,1])h.add(box(.07,.2,.2,.03),hr,s*.315,.40,.05);h.add(box(.2,.1,.2,.04),hr,.06,.66,0,{rz:-.25})}
  else{for(const[x,w,y]of[[-.22,.2,.44],[-.06,.16,.47],[.12,.24,.455]])h.add(box(w,.17,.1,.045),hr,x,y,.255,{g:.9});for(const s of[-1,1])h.add(box(.11,.62,.17,.05),hr,s*.315,.14,.08,{g:.8});h.add(box(.62,.72,.2,.09),hr,0,-.0,-.2,{g:.78})}
 }else{b.add(flat?head(m,1):soft(head(m)),c.skin,0,0,0,{g:.93});for(const s of[-1,1])b.add(flat?new THREE.OctahedronGeometry(.05).toNonIndexed():sph(.05,12),c.skin,s*.312,.275,-.015,{s:[.55,1.15,.8],rz:-s*.15});b.a.forEach(q=>q.g.boundingBox||q.g.computeBoundingBox());
  if(!flat)b.add(sph(1,10),c.skin,0,.225,.306,{s:[.014,.016,.018],g:1});
  const L=(p,w,t,k)=>h.add(lock(m,p,w,t,flat),hr,0,0,0,{g:.8,cf:flat?undefined:(_,u)=>k===0?hr:u>.52&&u<.72?HL:u<.25?HD:hr});
  const lo=m?az=>{const a=abs(az);return a<.9?.42:a<1.5?.42-(a-.9)*.55:max(-.62,.09-(a-1.5)*.85)}:az=>{const a=abs(az);return a<.9?.42:a<1.4?.42-(a-.9)*.9:-.55};
  h.add(capG(m,lo,1.075,flat),hr,0,0,0,{g:.86,cf:flat?undefined:(v,u)=>u>.60&&u<.72?HL:hr});
  if(m){for(const[a,v,w]of[[-.95,.0,.075],[-.62,.12,.085],[-.28,.03,.085],[.08,.16,.085],[.42,.08,.09],[.78,.14,.08],[1.08,.02,.07]])L([[a*.5+.25,.93,1.06],[a*.8+.12,.66,1.17],[a,.36,1.18],[a-.10,v,1.12]],w,.045);
   for(const s of[-1,1]){L([[s*1.2,.7,1.08],[s*1.35,.25,1.14],[s*1.32,-.22,1.08]],.07,.04);L([[s*1.7,.7,1.06],[s*1.85,.15,1.16],[s*1.8,-.36,1.13]],.10,.045);L([[s*2.3,.6,1.06],[s*2.4,0,1.16],[s*2.35,-.58,1.12]],.12,.05)}L([[PI,.6,1.06],[PI,0,1.16],[PI-.1,-.66,1.12]],.13,.05);
   for(const[a,r]of[[1.5,1.1],[-1.6,1.1],[2.4,1.12],[-2.5,1.12],[PI,1.13]])L([[a+.2,.97,1.05],[a+.1,.86,1.17],[a,.66,r+.17]].map((q,i)=>{const z=hang(m,q[0],q[1],q[2]);if(i===2){z.x+=sin(a)*.045;z.z+=cos(a)*.04-.01;z.y+=.025}return z}),.085,.05)}
  else{for(const[a,v,w]of[[-1.0,-.10,.07],[-.72,.10,.08],[-.42,.17,.08],[-.12,.12,.08],[.2,.19,.08],[.52,.13,.085],[.88,.02,.08]])L([[a*.35-.12,.95,1.06],[a*.75-.05,.68,1.17],[a,.38,1.18],[a+.07,v,1.12]],w,.04);
   for(const s of[-1,1]){L([[s*1.05,.7,1.08],[s*1.25,.1,1.17],[s*1.22,-.7,1.13],[s*1.0,-1.35,1.05]],.075,.045);L([[s*1.55,.6,1.08],[s*1.65,-.1,1.18],[s*1.6,-1.1,1.2],[s*1.35,-1.95,1.12]],.10,.055);L([[s*2.1,.5,1.06],[s*2.15,-.3,1.16],[s*2.1,-1.4,1.16],[s*1.95,-2.3,1.12]],.13,.06);L([[s*2.7,.5,1.06],[s*2.7,-.3,1.14],[s*2.75,-1.5,1.14],[s*2.55,-2.5,1.14]],.14,.06)}L([[PI,.5,1.06],[PI,-.4,1.14],[PI,-1.6,1.16],[PI-.12,-2.6,1.18]],.15,.06)}}
 if(!m){const fx=st==='balok'?.27:.235,fy=st==='balok'?.56:.565,fz=st==='balok'?.27:.2;for(let j=0;j<5;j++)h.add(sph(1,8),'#ffffff',fx+cos(j*TAU/5)*.04,fy+sin(j*TAU/5)*.04,fz+.04,{s:[.034,.034,.018]});h.add(sph(.022,8),'#f2a53c',fx,fy,fz+.062)}
 h.a.forEach(q=>q.g.boundingBox||q.g.computeBoundingBox());const hm=add(b);if(!flat)hm.receiveShadow=false;add(h);
 // lapisan wajah
 const mt=patch(new THREE.MeshLambertMaterial({map:faceTex(c,st,m),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'chr');let fg;
 if(st==='balok'){fg=new THREE.PlaneGeometry(TW/S,TH/S);fg.translate(0,.30,.263)}
 else{const aw=TW/S/2/W,nu=flat?9:40,nv=flat?7:30;if(flat){fg=head(m,true)}else{fg=grid(nu,nv,(a,b)=>pt(m,(a-.5)*2*min(1.45,aw),-.98+1.5*b,1.004));soft(fg)};const p=fg.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);uv[i*2]=.5+(flat?x*(z>0?1:9):Math.atan2(x,z)*W)*S/TW;uv[i*2+1]=.5+(p.getY(i)-CY)*S/TH}fg.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
 const fm=new THREE.Mesh(fg,mt);fm.renderOrder=3;H.add(fm);K.eye={scale:{},position:{},visible:true};
 // badan
 if(an){for(const n of[...K.a,...K.f])for(const q of n.children)if(q.isMesh)q.scale.set(.84,1.02,.84);for(const n of[...K.l,...K.k])for(const q of n.children)if(q.isMesh)q.scale.set(.88,1.01,.92);for(const q of K.T.children)if(q.isMesh)q.scale.x*=.93;K.g.scale.y*=1.09;K.g.scale.x*=.96;K.g.scale.z*=.96;const k=.9;H.scale.set(k/.96,k/1.09,k/.96)}
 if(!an){const cl=n=>{while(n.children.some(q=>q.isMesh))n.remove(n.children.find(q=>q.isMesh))},fl=(g)=>{g=g.index?g.toNonIndexed():g.clone();g.computeVertexNormals();g.computeBoundingBox();return g},bx=flat?(w,h,d)=>fl(new THREE.CylinderGeometry(.62*w,.56*w,h,6).scale(1,1,d/w)):(w,h,d)=>box(w,h,d,.045);cl(K.T);let q=new Bd().bare();
  q.add(flat?fl(new THREE.CylinderGeometry(.20,.235,.60,7).scale(1,1,.76)):box(.44,.60,.30,.08),c.shirt,0,.27,0,{g:.85});if(m)q.add(flat?fl(new THREE.CylinderGeometry(.232,.24,.32,7).scale(1,1,.78)):box(.455,.32,.315,.07),c.bib||c.pants,0,.10,0).add(box(.26,.2,.04,.02),c.bib||c.pants,0,.34,flat?.16:.15).add(box(.06,.34,.02,.01),c.bib||c.pants,-.1,.45,flat?.145:.15,{rx:flat?-.12:0}).add(box(.06,.34,.02,.01),c.bib||c.pants,.1,.45,flat?.145:.15,{rx:flat?-.12:0});
  else q.add(flat?fl(new THREE.CylinderGeometry(.22,.38,.5,8).scale(1,1,.85)):box(.58,.36,.46,.08),c.skirt,0,flat?-.14:-.17,0,{g:.85}).add(flat?cyl(.226,.226,.04,7):box(.46,.05,.32,.02),'#fff',0,.11,0,{s:flat?[1,1,.8]:1});if(!m&&!flat)q.add(box(.5,.14,.38,.05),c.skirt,0,.03,0);add(q,K.T);
  K.a.forEach((a,i)=>{cl(a);cl(K.f[i]);q=new Bd().bare();q.add(bx(.15,.28,.15),c.shirt,0,-.09,0);add(q,a);q=new Bd().bare();q.add(bx(.125,.22,.125),m?c.shirt:c.skin,0,-.08,0).add(bx(.13,.1,.13),c.skin,0,-.215,0);add(q,K.f[i])});
  K.l.forEach((a,i)=>{cl(a);cl(K.k[i]);q=new Bd().bare();q.add(bx(.19,.32,.2),m?c.pants:c.skin,0,-.12,0);add(q,a);q=new Bd().bare();q.add(bx(.17,.2,.18),m?c.pants:c.skin,0,-.08,0).add(bx(.19,.16,.2),c.boot||'#6a4326',0,-.22,0).add(flat?fl(new THREE.BoxGeometry(.18,.1,.3)):box(.19,.11,.31,.04),c.boot||'#6a4326',0,-.29,.05);add(q,K.k[i])})}
 if(st==='komik'){const L=[];K.g.traverse(o=>{if(o.isMesh&&o.material===VC)L.push(o)});for(const o of L){o.material=TOON;const e=new THREE.Mesh(o.geometry,OUT);o.parent.add(e);e.position.copy(o.position);e.scale.copy(o.scale)}}
 return K}
