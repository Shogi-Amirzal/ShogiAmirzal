// Kart tiap hero + pembalapnya
import {THREE,TAU,clamp,lerp,LOWQ,patch,KP,U,Bd,box,cyl,sph,cap,tor,lathe,tube} from './engine.js';
import {GLTFLoader} from '../vendor/three160/jsm/GLTFLoader.js';
import {bajaj,matic} from './racers.js';import {person,preload} from './people.js';
const PI=Math.PI,cone=(r,h,n=12)=>cyl(0,r,h,n);
/* s kecepatan, a tarikan, h kendali (1..5); t: gaya badan 0 ramping, 1 kekar, 2 bulat */
export const CH=[
 {n:'Bang Jaja',v:'Bajaj Jet',mk:bajaj,c:'#ff7a14',c2:'#fff3dc',k:'jaja',f:'lion',s:4,a:3,h:3},
 {n:'Bu Mimin',v:'Matic Gas Melon',mk:matic,c:'#ff4f93',c2:'#fff6ee',k:'mimin',f:'dragon',s:3,a:5,h:4},
 {n:'King Lion',k:'lion',f:'lion',c:'#f5a51d',c2:'#8f1f2c',s:4,a:3,h:3,t:0,sc:1.62,y:.02},
 {n:'Dragon King',k:'dragon',f:'dragon',c:'#d8261f',c2:'#ffb52e',s:5,a:3,h:2,t:0,sc:1.62,y:.0},
 {n:'Captain Whale',k:'whale',f:'whale',c:'#1fa3d8',c2:'#f4fbff',s:3,a:3,h:4,t:2,sc:1.75,y:.02},
 {n:'Snow Wolf',k:'wolf',f:'wolf',c:'#5d7fe8',c2:'#eaf2ff',s:3,a:5,h:3,t:0,sc:1.62,y:.02},
 {n:'Warlord Bear',k:'bear',f:'bear',c:'#3b3f55',c2:'#ff7a2b',s:5,a:2,h:3,t:1,sc:1.66,y:.02},
 {n:'Mammoth',k:'elephant',f:'mammoth',c:'#a8622c',c2:'#ffe2b0',s:5,a:3,h:2,t:1,sc:1.62,y:.02},
 {n:'Turbo Turtle',k:'turtle',f:'turtle',c:'#4caf3c',c2:'#ffd23f',s:2,a:5,h:4,t:2,sc:1.72,y:.02},
 {n:'Night Owl',k:'owl',f:'owl',c:'#5a3fc0',c2:'#7af0ff',s:3,a:3,h:5,t:2,sc:1.9,y:.02}];
/* badan mulus dari penampang: [z, setengah lebar, y bawah, y atas] */
export function loft(S,p=2.6,n=LOWQ?14:22,sub=LOWQ?3:5){const C=new THREE.CatmullRomCurve3(S.map(s=>new THREE.Vector3(s[1],s[2],s[3])),false,'centripetal'),Z=[],P=[],I=[],m=(S.length-1)*sub;for(let i=0;i<=m;i++){const u=i/m*(S.length-1),a=Math.min(S.length-2,u|0),f=u-a,g=j=>{const p0=S[Math.max(0,a-1)][j],p1=S[a][j],p2=S[a+1][j],p3=S[Math.min(S.length-1,a+2)][j];return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f)};const z=lerp(S[a][0],S[a+1][0],f),w=Math.max(.004,g(1)),y0=g(2),y1=g(3),c=(y0+y1)/2,h=Math.max(.004,(y1-y0)/2);for(let j=0;j<n;j++){const t=j/n*TAU,cs=Math.cos(t),sn=Math.sin(t);P.push(Math.sign(cs)*Math.pow(Math.abs(cs),2/p)*w,c+Math.sign(sn)*Math.pow(Math.abs(sn),2/p)*h,z)}}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n)}for(const[e,f]of[[0,1],[m,0]]){const o=P.length/3,q=e*n;let cy=0;for(let j=0;j<n;j++)cy+=P[(q+j)*3+1]/n;P.push(0,cy,P[q*3+2]);for(let j=0;j<n;j++)f?I.push(o,q+(j+1)%n,q+j):I.push(o,q+j,q+(j+1)%n)}
 let G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();G=G.toNonIndexed();G.computeBoundingBox();return G}
const CR={sw:1,g:1},MT={lf:1,g:.75},GD={sw:1,g:1};// krom, karet/doff, emas
const gC={},wC={};
export function wheelG(gold){const k=gold?1:0;if(wC[k])return wC[k];const b=new Bd(),r={rz:PI/2};b.add(lathe([[.24,-.23],[.40,-.235],[.455,-.17],[.47,-.06],[.47,.06],[.455,.17],[.40,.235],[.24,.23]],LOWQ?18:28),'#1c1a26',0,0,0,{...r,...MT,g:1});const n=LOWQ?12:18;for(let i=0;i<n;i++){const a=i/n*TAU;for(const s of[-1,1])b.add(box(.2,.05,.085,.006),'#2b2838',s*.11,Math.cos(a+s*.09)*.468,Math.sin(a+s*.09)*.468,{rx:a+s*.09,...MT,g:1})}
 const c=k?'#ffc93c':'#e4e9f5';for(const s of[-1,1]){b.add(tor(.25,.035,TAU,LOWQ?14:22),c,s*.225,0,0,{ry:PI/2,...CR});b.add(cyl(.24,.24,.03,18),'#3a3648',s*.17,0,0,{...r,lf:.6});for(let i=0;i<5;i++){const a=i/5*TAU;b.add(box(.05,.22,.075,.02),c,s*.20,Math.cos(a)*.13,Math.sin(a)*.13,{rx:a,...CR})}b.add(sph(.075,10),c,s*.225,0,0,CR)}return wC[k]=b.geo()}
function bodyG(i){if(gC[i])return gC[i];const h=CH[i],b=new Bd(),A=h.c,B=h.c2,t=h.t,D='#2a2636',w=[1,1.16,1.08][t],hi=[0,.07,.05][t];
 b.add(loft([[-1.42,.50,.26,.44],[-1.1,.62*w,.22,.48],[0,.66*w,.20,.46],[1.0,.52*w,.22,.46],[1.5,.34,.26,.42]],4),D,0,0,0,{lf:.7});
 // moncong
 const N=t===0?[[.10,.50,.34,.82],[.45,.52,.32,.86],[.95,.44,.30,.76],[1.45,.30,.30,.60],[1.85,.16,.33,.48],[1.98,.03,.38,.43]]:t===1?[[.10,.60,.34,.90],[.5,.64,.32,.95],[1.05,.60,.30,.90],[1.5,.54,.30,.78],[1.72,.44,.34,.66],[1.78,.1,.46,.54]]:[[.10,.56,.34,.86],[.5,.62,.30,.93],[1.0,.58,.28,.88],[1.45,.44,.30,.74],[1.72,.24,.36,.60],[1.80,.03,.46,.50]];
 b.add(loft(N,2.5),A,0,0,0,{g:.62});const sN=N.map(q=>[q[0],q[1]*.30,(q[2]+q[3])/2,q[3]+.018]);b.add(loft(sN,2.4),B,0,0,0,{g:.95});
 for(const s of[-1,1]){b.add(loft([[-.95,.08,.42,.60],[-.7,.20,.34,.72+hi],[-.1,.23,.32,.74+hi],[.45,.19,.32,.66],[.82,.05,.38,.52]],2.6),A,s*.72*w,0,0,{g:.6});b.add(loft([[-.72,.05,.50,.60],[-.1,.06,.50,.61],[.55,.03,.48,.55]],3),B,s*(.72*w+.19),0,0);
  b.add(cyl(.11,.13,.12,14),D,s*.72*w,.60,.62,{rx:1.2,lf:.5});
  // sayap roda belakang & depan
  b.add(tor(.60,.075,PI*.78,LOWQ?10:18),A,s*1.03,.52,-.95,{ry:PI/2,m:null,s:[1,1,3.0]});b.add(tor(.655,.03,PI*.78,LOWQ?10:18),B,s*1.03,.52,-.95,{ry:PI/2,s:[1,1,3.2]});
  b.add(tor(.52,.05,PI*.6,LOWQ?8:14),A,s*1.0,.44,1.06,{ry:PI/2,s:[1,1,2.9]});
  // lampu
  b.add(sph(.125,14),'#e4e9f5',s*[.27,.40,.34][t],.62+hi,[1.42,1.55,1.40][t],{...CR});b.add(sph(.10,12),'#fff3c8',s*[.27,.40,.34][t],.625+hi,[1.475,1.605,1.455][t],{em:.9,g:1});b.add(sph(.07,10),'#ff2b2b',s*.42,.56,-1.44,{em:.55,g:1,s:[1.5,1,.6]});
  // knalpot krom melengkung
  for(const q of[0,1]){const x=s*(.20+q*.24);b.add(tube([[x*.8,.62,-1.0],[x,.70,-1.22],[x*1.05,.86,-1.44],[x*1.12,1.06,-1.60]],.062,LOWQ?6:10,LOWQ?6:9),'#dfe5f2',0,0,0,CR);b.add(cyl(.095,.07,.17,12),'#eef2fb',x*1.14,1.12,-1.645,{rx:-.62,...CR});b.add(cyl(.066,.066,.18,10),'#1a1822',x*1.14,1.127,-1.65,{rx:-.62,lf:1})}
  b.add(cyl(.05,.05,.7,8),'#8b90a5',s*.72,.45,-.95,{rz:PI/2,...CR});b.add(cyl(.045,.045,.7,8),'#8b90a5',s*.70,.42,1.06,{rz:PI/2,...CR})}
 // mesin
 b.add(box(.86,.30,.46,.08),'#4a4660',0,.58,-1.12,{lf:.4});for(const s of[-1,1])for(let q=0;q<4;q++)b.add(box(.32,.035,.42,.01),'#cfd6e6',s*.22,.62+q*.065,-1.08,{rz:s*-.32,...CR});b.add(cyl(.12,.15,.16,14),B,0,.90,-1.05);b.add(sph(.11,12),'#ffd23f',0,1.0,-1.05,{...GD});
 // kokpit
 b.add(tor(.47,.075,TAU,LOWQ?16:26),D,0,.84+hi,-.18,{rx:PI/2,s:[1.08,1.2,1],lf:.8});b.add(cyl(.46,.4,.1,18),'#14121c',0,.70,-.18,{lf:1,s:[1.08,1,1.2]});b.add(loft([[-.92,.30,.62,.98],[-.80,.40,.60,1.12],[-.68,.36,.60,1.04]],3),D,0,0,0,{lf:.8});b.add(loft([[-.95,.10,.66,.94],[-.80,.13,.62,1.15],[-.67,.10,.64,1.05]],3),B,0,0,0);
 b.add(cyl(.03,.03,.4,8),'#8b90a5',0,.93,.40,{rx:-.95,...CR});b.add(tor(.19,.036,TAU,18),D,0,1.05,.26,{rx:-.95+0,lf:.7});b.add(box(.34,.04,.03,.01),B,0,1.05,.26,{rx:-.95});
 // bemper
 b.add(tube([[-.92,.40,1.42],[-.55,.38,1.84],[0,.37,t===0?2.08:1.98],[.55,.38,1.84],[.92,.40,1.42]],.055,18,8),'#e4e9f5',0,0,0,CR);
 const K=h.k;
 if(K==='lion'){for(let i=0;i<5;i++)b.add(cone(.055,.24,4),'#ffcf3f',-.24+i*.12,1.02+(i%2?0:.05),.44,{rx:-.2,...GD});b.add(box(.62,.07,.10,.03),'#ffcf3f',0,.90,.44,GD);for(const s of[-1,1])b.add(sph(.05,8),'#ff3b4e',s*.18,.91,.50,{em:.4});
  for(const s of[-1,1])b.add(box(.05,.42,.55,.02),A,s*.70,.98,-1.38,{rx:.35}),b.add(box(.06,.08,.6,.02),'#ffcf3f',s*.70,1.19,-1.44,{rx:.35,...GD})}
 if(K==='dragon'){for(const s of[-1,1]){b.add(tube([[s*.18,.80,1.0],[s*.42,.98,.92],[s*.52,1.22,1.06],[s*.44,1.36,1.24]],.05,10,7),'#ffe2ae',0,0,0,{g:.8});for(let q=0;q<4;q++)b.add(box(.035,.62-q*.11,.12,.01),q%2?B:A,s*(.98+q*.10),1.10+q*.02,-1.30-q*.10,{rz:s*-.55,rx:-.5})}for(let i=0;i<4;i++)b.add(cone(.07,.2,4),B,0,.93-i*.06,.62+i*.26,{rx:.25})}
 if(K==='whale'){b.add(loft([[-1.75,.03,1.30,1.36],[-1.6,.10,1.05,1.25],[-1.3,.13,.80,1.02]],2.2),A,0,0,0);for(const s of[-1,1])b.add(sph(.34,16),A,s*.30,1.40,-1.80,{s:[1.15,.22,.62],ry:s*.5,rz:s*.32,rx:-.2});for(const s of[-1,1])b.add(sph(.075,10),'#141220',s*.52,.72,1.12);b.add(loft([[.6,.50,.27,.44],[1.2,.46,.27,.44],[1.7,.2,.36,.47]],2.6),'#ffffff',0,-.02,.05)}
 if(K==='wolf'){for(const s of[-1,1]){b.add(cone(.13,.36,4),A,s*.24,1.0,.72,{rz:-s*.22,rx:-.35});b.add(cone(.07,.22,4),B,s*.245,.97,.755,{rz:-s*.22,rx:-.35});b.add(loft([[-1.95,.02,.92,.98],[-1.5,.05,.72,1.02],[-1.1,.06,.62,.84]],2.4),B,s*.72,0,0,{})}for(const s of[-1,1])for(let q=0;q<2;q++)b.add(cone(.04,.14,5),'#fff',s*(.08+q*.12),.38,1.86-q*.08,{rx:PI-.4})}
 if(K==='bear'){for(let i=0;i<5;i++)b.add(cone(.075,.30,8),'#d8deeb',-.5+i*.25,.46,1.95-Math.abs(i-2)*.05,{rx:PI/2,...CR});b.add(box(1.2,.32,.10,.04),'#8b90a5',0,.44,1.80,CR);for(const s of[-1,1]){b.add(cone(.09,.26,8),'#d8deeb',s*1.03,1.24,-.95,CR);for(let q=0;q<3;q++)b.add(sph(.035,6),'#ffcf3f',s*.5,.84,.35+q*.28,GD)}b.add(box(.10,.5,.03,.01),B,-.12,.985,.75,{rx:PI/2-.08,ry:.0});}
 if(K==='elephant'){for(const s of[-1,1]){b.add(tube([[s*.40,.50,1.55],[s*.56,.40,1.95],[s*.52,.46,2.30],[s*.38,.70,2.50]],.075,12,8),'#fff4dc',0,0,0,{g:.8});b.add(tor(.10,.03,TAU,12),'#ffcf3f',s*.44,.48,1.66,GD)}for(let i=0;i<14;i++)b.add(cone(.09,.26,5),['#7a3f1a','#8f4f24'][i%2],-.42+(i%7)*.14,.56,-1.40-(i>6?.06:0),{rx:PI-.5,lf:1})}
 if(K==='turtle'){b.add(sph(.62,18),'#8a5a2c',0,.72,-1.10,{s:[1.02,.62,.72],g:.6});for(let i=0;i<7;i++){const a=i/6*TAU,r=i===6?0:.34;b.add(cyl(.13,.16,.06,6),'#c98d3c',Math.cos(a)*r,1.02+(i===6?.09:0),-1.10+Math.sin(a)*r*.72,{rz:-Math.cos(a)*.5*(i<6),rx:Math.sin(a)*.5*(i<6)})}}
 if(K==='owl'){for(const s of[-1,1]){for(let q=0;q<4;q++)b.add(sph(.2,12),q%2?B:A,s*(.86+q*.11),.98+q*.10,-1.25-q*.13,{s:[.22,.9-q*.08,2.0-q*.22],rx:-.45,rz:s*-.35});b.add(tor(.14,.045,TAU,18),B,s*.21,.80,1.13,{rx:-.5});b.add(sph(.10,12),'#ffd23f',s*.21,.80,1.13,{em:.5,g:1,s:[1,1,.6]});b.add(sph(.05,8),'#141220',s*.21,.83,1.20)}b.add(cone(.07,.2,6),'#ff9d2e',0,.72,1.28,{rx:2.2})}
 return gC[i]=b.geo()}
const mods={},L=new GLTFLoader();
export function needHero(f){return mods[f]??=L.loadAsync('models/h3-'+f+'.glb').then(g=>{g.scene.traverse(o=>{if(o.isSkinnedMesh){const map=o.material.map;map.anisotropy=8;o.material=patch(new THREE.MeshLambertMaterial({map}),'pl')}});return g.scene}).catch(e=>{delete mods[f];throw e})}
function clone(src){const c=src.clone(true),by={},A=[],B=[];c.traverse(o=>{if(o.isBone)by[o.name]=o;if(o.isSkinnedMesh)B.push(o)});src.traverse(o=>{if(o.isSkinnedMesh)A.push(o)});B.forEach((m,i)=>{m.bind(new THREE.Skeleton(A[i].skeleton.bones.map(b=>by[b.name]),A[i].skeleton.boneInverses),A[i].bindMatrix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true});return{g:c,b:by}}
const FV='varying vec2 v;varying float z;void main(){v=uv;z=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fireM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNt},vertexShader:FV,fragmentShader:'varying vec2 v;uniform float t;uniform sampler2D n;void main(){float k=texture2D(n,vec2(v.x*.5,v.y*.35+t*1.6)).b;float a=smoothstep(0.,.35,1.-v.y-k*.55);vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.85,.35),smoothstep(.2,.9,1.-v.y-k*.4))*2.6;gl_FragColor=vec4(c*a,a);}'});
const fireG=new THREE.ConeGeometry(.17,1.5,12,6,true).rotateX(-PI/2).translate(0,0,-.75);
const bubM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.uT,n:U.uNt},vertexShader:'varying vec3 N,V,p;void main(){p=position;N=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 N,V,p;uniform float t;uniform sampler2D n;void main(){float f=1.-abs(dot(normalize(N),normalize(V)));float k=texture2D(n,p.xy*.12+t*.05).g;vec3 c=mix(vec3(.25,.75,1.),vec3(.8,1.,1.),f)*1.6;gl_FragColor=vec4(c,pow(f,2.2)*.95+k*k*.35);}'});
const bubG=new THREE.SphereGeometry(2.15,28,20);
/* kendaraan baru: satu grup, pengemudi dengan kepala terpisah */
function makeRide(scene,h,hi){const root=new THREE.Group(),tilt=new THREE.Group(),body=new THREE.Group(),hull=new THREE.Group();scene.add(root);root.add(tilt);tilt.add(body);body.add(hull);const q=h.mk(loft),sc=q.sc;hull.scale.setScalar(1);const inn=new THREE.Group();inn.scale.setScalar(sc);inn.add(q.G);hull.add(inn);
 const wheels=[];for(const[x,z,s,w0]of q.wheels){const w=new THREE.Group(),sp=new THREE.Mesh(wheelG(true),KP),r=.47*s*sc;sp.castShadow=true;w.position.set(x*sc,r,z*sc);w.scale.set(s*sc*w0,s*sc,s*sc);w.add(sp);body.add(w);wheels.push({w,sp,f:z>0,r,y:r})}
 const fl=[];for(const[x,y,z,s]of q.fire){const o=new THREE.Mesh(fireG,fireM);o.visible=false;o.renderOrder=5;const g=new THREE.Group();g.position.set(x*sc,y*sc,z*sc);g.scale.setScalar(s);g.add(o);hull.add(g);fl.push(o)}
 const bub=new THREE.Mesh(bubG,bubM);bub.position.y=.95;bub.visible=false;bub.renderOrder=5;root.add(bub);
 const V={root,tilt,body,hull,wheels,fl,bub,rig:null,h,hero:q.D,ready:person(q.who,q.H,q.D,q.iris,!hi).catch(e=>console.warn('pembalap',q.who,e)),st:0,by:0,bv:0};
 V.pose=(ps,T,dt,steer)=>{const f=1-Math.exp(-dt*8);V.st+=(steer-V.st)*f;const D=q.D,H=q.H,win=ps==='win'||ps==='cheer',sad=ps==='sad';/* badan condong, kepala menoleh ke arah belok, anggukan mesin */D.rotation.set((sad?-.22:.05)+Math.sin(T*2.1)*.015,-V.st*.10,V.st*(.10+q.lean*.35)+(win?Math.sin(T*7)*.10:0));D.position.y=(V.dy??=D.position.y)+(win?Math.abs(Math.sin(T*7))*.07:Math.sin(T*23)*.004);H.rotation.set((sad?Math.sin(T*22)*.12+.15:-.02)+Math.sin(T*1.7)*.03,-V.st*.42+(sad?Math.sin(T*17)*.4:0),V.st*.12+(win?Math.sin(T*7+.6)*.14:0));if(q.lean>.1)inn.rotation.z=V.st*q.lean;q.tick&&q.tick(T,V.st)};
 V.free=()=>{V.dead=true;scene.remove(root)};return V}
/* hi: mesh halus untuk pemain sendiri dan menu; lawan memakai mesh ringan */
export const loadPeople=()=>{const w=['jaja','mimin'];return preload(w,1).then(()=>LOWQ||preload(w,0))};
export function makeKart(scene,i,hi=true){const h=CH[i];if(h.mk)return makeRide(scene,h,hi&&!LOWQ);const root=new THREE.Group(),tilt=new THREE.Group(),body=new THREE.Group(),hull=new THREE.Group();scene.add(root);root.add(tilt);tilt.add(body);body.add(hull);
 const m=new THREE.Mesh(bodyG(i),KP);m.castShadow=m.receiveShadow=true;hull.add(m);const gold=h.k==='lion'||h.k==='dragon'||h.k==='turtle',wheels=[];
 for(const[x,z,s]of[[-1.0,1.06,.92],[1.0,1.06,.92],[-1.04,-.95,1.12],[1.04,-.95,1.12]]){const w=new THREE.Group(),sp=new THREE.Mesh(wheelG(gold),KP);sp.castShadow=true;w.position.set(x,.47*s,z);w.scale.set(s*(z<0?1.12:1),s,s);w.add(sp);body.add(w);wheels.push({w,sp,f:z>0,r:.47*s,y:.47*s})}
 const seat=new THREE.Group();seat.position.set(0,.62+h.y,-.22);hull.add(seat);
 const fl=[];for(const s of[-1,1])for(const q of[0,1]){const x=s*(.20+q*.24)*1.14,o=new THREE.Mesh(fireG,fireM);o.position.set(x,1.17,-1.70);o.rotation.x=.30;o.visible=false;o.renderOrder=5;hull.add(o);fl.push(o)}
 const bub=new THREE.Mesh(bubG,bubM);bub.position.y=.95;bub.visible=false;bub.renderOrder=5;root.add(bub);
 const V={root,tilt,body,hull,wheels,seat,fl,bub,rig:null,h,dead:false};
 V.ready=needHero(h.f).then(src=>{if(V.dead)return;const c=clone(src);c.g.scale.setScalar(h.sc);seat.add(c.g);V.hero=c.g;V.rig=HeroRig.make(THREE,h.k,c.b)}).catch(e=>console.warn('hero',h.f,e));
 V.free=()=>{V.dead=true;scene.remove(root)};return V}
/* pose mengemudi: kaki belakang ke depan, tangan ke setir */
export function poseDriver(V,ps,T,dt,steer=0){if(V.pose)return V.pose(ps,T,dt,steer);const R=V.rig;if(!R)return;HeroRig.pose(R,ps,0,3,T,Math.min(dt,.05));const b=R.b;if(ps==='ride'){const lean=steer*.16;if(b.body)b.body.rotation.z+=lean;if(b.head){b.head.rotation.y-=steer*.34;b.head.rotation.z+=steer*.10}}}
