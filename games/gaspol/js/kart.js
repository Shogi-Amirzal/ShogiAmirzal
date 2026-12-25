// Daftar pembalap, bentuk dasar kendaraan, dan pose mengemudi
import {THREE,TAU,clamp,lerp,LOWQ,KP,U,Bd,box,cyl,sph,cap,tor,lathe,tube} from './engine.js';
import {bajaj,matic,angkot,truk,bakso,gokart,becak,odong} from './racers.js';import {person,preload} from './people.js';
const PI=Math.PI,cone=(r,h,n=12)=>cyl(0,r,h,n);
/* s kecepatan, a tarikan, h kendali (1..5); t: gaya badan 0 ramping, 1 kekar, 2 bulat */
export const CH=[
 {n:'Bang Jaja',v:'Bajaj Jet',mk:bajaj,c:'#ff7a14',k:'jaja',s:4,a:3,h:3},
 {n:'Bu Mimin',v:'Matic Gas Melon',mk:matic,c:'#ff4f93',k:'mimin',s:3,a:5,h:4},
 {n:'Bang Roni',v:'Angkot 99',mk:angkot,c:'#13a7d8',k:'roni',s:4,a:3,h:2},
 {n:'Bang Jon',v:'Truk Bak Lukis',mk:truk,c:'#f2b71c',k:'jon',s:5,a:2,h:2},
 {n:'Mas Tejo',v:'Gerobak Bakso',mk:bakso,c:'#1fa36b',k:'tejo',s:3,a:4,h:3},
 {n:'Dodo',v:'Gokart Papan',mk:gokart,c:'#e8352e',k:'dodo',s:2,a:5,h:5},
 {n:'Mbah Karyo',v:'Becak Roket',mk:becak,c:'#2a6fdb',k:'karyo',s:3,a:3,h:5},
 {n:'Teh Ina',v:'Odong-Odong',mk:odong,c:'#ff5fa2',k:'ina',s:4,a:2,h:4}];
/* badan mulus dari penampang: [z, setengah lebar, y bawah, y atas] */
export function loft(S,p=2.6,n=LOWQ?14:22,sub=LOWQ?3:5){const C=new THREE.CatmullRomCurve3(S.map(s=>new THREE.Vector3(s[1],s[2],s[3])),false,'centripetal'),Z=[],P=[],I=[],m=(S.length-1)*sub;for(let i=0;i<=m;i++){const u=i/m*(S.length-1),a=Math.min(S.length-2,u|0),f=u-a,g=j=>{const p0=S[Math.max(0,a-1)][j],p1=S[a][j],p2=S[a+1][j],p3=S[Math.min(S.length-1,a+2)][j];return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f)};const z=lerp(S[a][0],S[a+1][0],f),w=Math.max(.004,g(1)),y0=g(2),y1=g(3),c=(y0+y1)/2,h=Math.max(.004,(y1-y0)/2);for(let j=0;j<n;j++){const t=j/n*TAU,cs=Math.cos(t),sn=Math.sin(t);P.push(Math.sign(cs)*Math.pow(Math.abs(cs),2/p)*w,c+Math.sign(sn)*Math.pow(Math.abs(sn),2/p)*h,z)}}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n)}for(const[e,f]of[[0,1],[m,0]]){const o=P.length/3,q=e*n;let cy=0;for(let j=0;j<n;j++)cy+=P[(q+j)*3+1]/n;P.push(0,cy,P[q*3+2]);for(let j=0;j<n;j++)f?I.push(o,q+(j+1)%n,q+j):I.push(o,q+j,q+(j+1)%n)}
 let G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();G=G.toNonIndexed();G.computeBoundingBox();return G}
const CR={sw:1,g:1},MT={lf:1,g:.75},GD={sw:1,g:1};// krom, karet/doff, emas
const wC={};
export function wheelG(gold){const k=gold?1:0;if(wC[k])return wC[k];const b=new Bd(),r={rz:PI/2};b.add(lathe([[.24,-.23],[.40,-.235],[.455,-.17],[.47,-.06],[.47,.06],[.455,.17],[.40,.235],[.24,.23]],LOWQ?18:28),'#1c1a26',0,0,0,{...r,...MT,g:1});const n=LOWQ?12:18;for(let i=0;i<n;i++){const a=i/n*TAU;for(const s of[-1,1])b.add(box(.2,.05,.085,.006),'#2b2838',s*.11,Math.cos(a+s*.09)*.468,Math.sin(a+s*.09)*.468,{rx:a+s*.09,...MT,g:1})}
 const c=k?'#ffc93c':'#e4e9f5';for(const s of[-1,1]){b.add(tor(.25,.035,TAU,LOWQ?14:22),c,s*.225,0,0,{ry:PI/2,...CR});b.add(cyl(.24,.24,.03,18),'#3a3648',s*.17,0,0,{...r,lf:.6});for(let i=0;i<5;i++){const a=i/5*TAU;b.add(box(.05,.22,.075,.02),c,s*.20,Math.cos(a)*.13,Math.sin(a)*.13,{rx:a,...CR})}b.add(sph(.075,10),c,s*.225,0,0,CR)}return wC[k]=b.geo()}
const FV='varying vec2 v;varying float z;void main(){v=uv;z=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fireM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNt},vertexShader:FV,fragmentShader:'varying vec2 v;uniform float t;uniform sampler2D n;void main(){float k=texture2D(n,vec2(v.x*.5,v.y*.35+t*1.6)).b;float a=smoothstep(0.,.35,1.-v.y-k*.55);vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.85,.35),smoothstep(.2,.9,1.-v.y-k*.4))*2.6;gl_FragColor=vec4(c*a,a);}'});
const fireG=new THREE.ConeGeometry(.17,1.5,12,6,true).rotateX(-PI/2).translate(0,0,-.75);
const bubM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.uT,n:U.uNt},vertexShader:'varying vec3 N,V,p;void main(){p=position;N=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 N,V,p;uniform float t;uniform sampler2D n;void main(){float f=1.-abs(dot(normalize(N),normalize(V)));float k=texture2D(n,p.xy*.12+t*.05).g;vec3 c=mix(vec3(.25,.75,1.),vec3(.8,1.,1.),f)*1.6;gl_FragColor=vec4(c,pow(f,2.2)*.95+k*k*.35);}'});
const bubG=new THREE.SphereGeometry(2.15,28,20);
/* kendaraan baru: satu grup, pengemudi dengan kepala terpisah */
function makeRide(scene,h,hi){const root=new THREE.Group(),tilt=new THREE.Group(),body=new THREE.Group(),hull=new THREE.Group();scene.add(root);root.add(tilt);tilt.add(body);body.add(hull);const q=h.mk(loft),sc=q.sc;hull.scale.setScalar(1);const inn=new THREE.Group();inn.scale.setScalar(sc);inn.add(q.G);hull.add(inn);
 const wheels=[];for(const[x,z,s,w0]of q.wheels){const w=new THREE.Group(),sp=new THREE.Mesh(wheelG(true),KP),r=.47*s*sc;sp.castShadow=true;w.position.set(x*sc,r,z*sc);w.scale.set(s*sc*w0,s*sc,s*sc);w.add(sp);body.add(w);wheels.push({w,sp,f:z>0,r,y:r})}
 const fl=[];for(const[x,y,z,s]of q.fire){const o=new THREE.Mesh(fireG,fireM);o.visible=false;o.renderOrder=5;const g=new THREE.Group();g.position.set(x*sc,y*sc,z*sc);g.scale.setScalar(s);g.add(o);hull.add(g);fl.push(o)}
 const bub=new THREE.Mesh(bubG,bubM);bub.position.y=.95*(.6+.4*q.r/1.1);bub.scale.setScalar(.35+.65*q.r/1.05);bub.visible=false;bub.renderOrder=5;root.add(bub);
 const V={root,tilt,body,hull,wheels,fl,bub,rig:null,h,hero:q.D,ready:person(q.who,q.H,q.D,q.iris,!hi).catch(e=>console.warn('pembalap',q.who,e)),st:0,by:0,bv:0,r:q.r,cam:q.cam,ty:q.ty||0};
 V.pose=(ps,T,dt,steer)=>{const f=1-Math.exp(-dt*8);V.st+=(steer-V.st)*f;const D=q.D,H=q.H,win=ps==='win'||ps==='cheer',sad=ps==='sad';/* badan condong, kepala menoleh ke arah belok, anggukan mesin */D.rotation.set((sad?-.22:.05)+Math.sin(T*2.1)*.015,-V.st*.10,V.st*(.10+q.lean*.35)+(win?Math.sin(T*7)*.10:0));D.position.y=(V.dy??=D.position.y)+(win?Math.abs(Math.sin(T*7))*.07:Math.sin(T*23)*.004);H.rotation.set((sad?Math.sin(T*22)*.12+.15:-.02)+Math.sin(T*1.7)*.03,-V.st*.42+(sad?Math.sin(T*17)*.4:0),V.st*.12+(win?Math.sin(T*7+.6)*.14:0));if(q.lean>.1)inn.rotation.z=V.st*q.lean;q.tick&&q.tick(T,V.st)};
 V.free=()=>{V.dead=true;scene.remove(root)};return V}
/* hi: mesh halus untuk pemain sendiri dan menu; lawan memakai mesh ringan */
export const loadPeople=()=>{const w=CH.map(c=>c.k);return preload(w,1).then(()=>LOWQ||preload(w,0))};
export const makeKart=(scene,i,hi=true)=>makeRide(scene,CH[i],hi&&!LOWQ);
export const poseDriver=(V,ps,T,dt,steer=0)=>V.pose(ps,T,dt,steer);
