const OR=await import('/games/farm-hd/orang.js'),HW=await import('/games/farm-hd/hewan.js'),KB=await import('/games/farm-hd/kebun.js'),GY=await import('/games/farm-hd/gaya.js'),LB=await import('/games/farm-hd/lib.js');
const{THREE,U,Bd,box,VC,cyl,sph,sky,rnd}=LB;const S=new THREE.Scene(),sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),s0=new THREE.Scene();s0.background=new THREE.Color();sky(9.5,sun,hemi,s0);hemi.intensity*=1.2;U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;sun.position.set(-11,17,12);sun.shadow.mapSize.set(4096,4096);const sc=sun.shadow.camera;sc.left=-20;sc.right=20;sc.top=18;sc.bottom=-14;sc.near=1;sc.far=60;sc.updateProjectionMatrix();sun.shadow.normalBias=.03;sun.shadow.bias=-.0006;S.add(sun,sun.target,hemi);
const g=new THREE.Group(),b=new Bd();S.add(g);const rata=(c,w,d,x,y,z)=>b.add(box(w,.4,d,.01),c,x,y-.2,z,{g:1});
/* bukit, ladang, jalan setapak */
rata('#7fc653',90,60,0,0,-14);for(const[x,z,r,h,c]of[[-17,-34,15,7,'#8fce62'],[2,-40,20,8.4,'#a3d873'],[21,-35,16,6.6,'#86c95a']])b.add(sph(1,22),c,x,-1,z,{s:[r,h,r*.7],g:1});
rata('#94623d',30,13.6,0,.03,4.6);const Zr=[-1.6,-.4,3.1,4.3,5.5,6.7,7.9];for(const z of Zr)b.add(box(30,.3,.86,.12),'#ab744b',0,.06,z,{g:.95});
rata('#b98455',30,2.2,0,.06,1.35);
const H0=()=>0;const bl=(key,x,z,w,h,s,ry)=>{const q=new THREE.Group();KB.bangun(q,{x:-w/2,y:-h/2,w,h,dx:Math.floor(w/2)},key,0);q.position.set(x,0,z);q.scale.setScalar(s);q.rotation.y=ry;g.add(q)};bl('Kandang',8.2,-12.5,8,5,.92,-.16);bl('Rumah Kakek',-9.2,-12.2,6,4,1,.18);
{const L=[[-14.5,-10.5,.2],[-3.6,-15,.5],[1.4,-15.6,.3],[14.6,-10,.7],[-5,-11.2,.1],[3.4,-11.6,.6],[-18,-13,.4],[18.5,-12.6,.2]].map(([x,z,v])=>({x:x-.5,y:z-.5+100,v}));const q=new THREE.Group();GY.trees(q,L,H0);q.position.z=-100;q.traverse(m=>{m.frustumCulled=false});g.add(q)}
for(let i=0;i<20;i++){const x=-19+i*2;b.add(box(.2,1,.2,.04),'#fffaf0',x,.45,-3.4).add(box(.27,.1,.27,.03),'#ffffff',x,.98,-3.4);for(const y of[.36,.72])b.add(box(2,.13,.08,.02),'#fdf6ea',x+1,y,-3.4)}
for(let i=0;i<70;i++){const x=(rnd()-.5)*34,z=-3-rnd()*6;b.add(cyl(.02,.02,.22,5),'#4f9f43',x,.1,z).add(sph(.09,7),['#ff7f9f','#ffd34f','#ffffff','#b48cf0'][i%4],x,.24,z)}
const bal=__E['kebun.js']('bal');bal(b,5.6,0,-4.6,1,.2);bal(b,6.9,0,-4.5,1,-.1);bal(b,6.25,.75,-4.6,1,.1);
g.add(b.mesh(VC));
{const FL=[],pl=new Map();Zr.forEach((z,r)=>{for(let i=0;i<30;i++){const x=i;if(r<2&&(i>=12&&i<=13)&&r===1)continue;const k=r+'_'+i;FL.push({k,x,y:z-.5});pl.set(k,{st:4,ty:[1,3,0,2,3,0,2][r],g:2})}});const q=new THREE.Group();KB.tanaman(q,FL)(pl,H0);q.position.set(-15,.13,0);q.traverse(m=>{m.frustumCulled=false});g.add(q)}
g.traverse(m=>{if(m.isMesh){const J=m.geometry.userData.J;if(J){m.onBeforeRender=m.onAfterRender=m.onBeforeShadow=m.onAfterShadow=()=>{};m.geometry.setDrawRange(0,J.n)}m.castShadow=m.receiveShadow=true}});
const cam=new THREE.PerspectiveCamera(36,1000/600,.1,300);cam.position.set(-.4,3.7,9.4);cam.lookAt(.1,.85,-.6);cam.updateProjectionMatrix();cam.updateMatrixWorld();
const Q=P9(THREE,R,S,cam),INFO={};Q.bg('lad',-650,-360,2300,1320,.8);Q.only(true);
const N=16,sat=(n,q,x,z,W,y,st,px=1)=>{const G=q;G.position.set(x,.08,z);S.add(G);G.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});for(let k=0;k<3;k++)for(let i=0;i<N;i++)st(i);const c=Q.px(new THREE.Vector3(x,y,z)),d=Q.px(new THREE.Vector3(x,0,z)),Rk=[Math.round(c[0]-W[0]/2),Math.round(c[1]-W[1]/2),...W];Q.grid(n,Rk,px,N,4,st);INFO[n]=[...Rk,Math.round(d[1])];S.remove(G)};
const TAU=Math.PI*2,alat=(q,k)=>{const T=OR.toolsOf(q);for(const a in T)T[a].g.visible=a===k;return T};
/* menyiram: tetes air jatuh berulang */
const tetes=new Bd().bare();tetes.add(sph(.045,8),'#6fd0ff',0,0,0,{g:1});const tm=()=>new THREE.Mesh(tetes.geo(),new THREE.MeshBasicMaterial({color:'#7fd6ff'}));
for(const o of[0,1,2]){const q=OR.make({h:'p',o}),T=alat(q,'can'),D=Array.from({length:14},tm);D.forEach(d=>S.add(d));const v=new THREE.Vector3(),f=new THREE.Vector3();
 sat('sir'+o,q.g,1.75,1.25,[330,290],.85,i=>{for(let j=0;j<5;j++)OR.step(q,'pour',.02,.55,{});q.g.updateMatrixWorld(true);T.can.sp.getWorldPosition(v);f.set(Math.sin(.55),0,Math.cos(.55));D.forEach((d,k)=>{const u=((i/N*2+k/14)%1)*.62;d.position.copy(v).addScaledVector(f,.55*u+.05*Math.sin(k*2.4)*u*3);d.position.x+=Math.cos(k*2.4)*.12*u*2;d.position.y+=.5*u-4.4*u*u;d.visible=d.position.y>.1})});D.forEach(d=>S.remove(d))}
/* mencangkul */
for(const o of[0,1,2]){const q=OR.make({h:'l',o});alat(q,'hoe');sat('cang'+o,q.g,-1.9,1.2,[340,360],1.05,i=>{const p=i<8?'hoeA':i<13?'hoeB':'hoeA';for(let j=0;j<5;j++)OR.step(q,p,.02,1.0,{})})}
const legs=(u,a,A)=>u.legs.forEach((l,i)=>{l.rotation.z=Math.sin(a+((i===0||i===3)?0:Math.PI))*A});
for(const[n,mk,x,z,ry,W]of[['sapi',()=>HW.mkCow(0),-5.3,-5.0,-.5,[320,240]],['domba',()=>HW.mkSheep(0),-.2,-5.2,-.45,[240,200]],['ayam',()=>HW.mkChicken(),.0,1.6,-.7,[190,150]],['anjing',()=>HW.mkDog(),3.9,1.5,-2.5,[210,180]]]){const q=mk(),r=new THREE.Group();r.add(q);r.rotation.y=ry;if(n==='ayam')r.scale.setScalar(.6);sat(n,r,x,z,W,.55,i=>{const a=i/N*TAU,u=q.userData;if(n==='ayam'){if(u.h)u.h.rotation.z=-.75*Math.max(0,Math.sin(a*3))}else{if(u.h)u.h.rotation.z=(n==='anjing'?.08:-.22)*Math.sin(a)-(n==='anjing'?0:.12);if(u.t)u.t.rotation.x=Math.sin(a*(n==='anjing'?4:1))*.6}if(n==='anjing')q.position.y=Math.max(0,Math.sin(a*2))*.13})}
Q.O.info=[JSON.stringify(INFO),0];return JSON.stringify(Q.O)
