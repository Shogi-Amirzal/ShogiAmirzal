const OR=await import('/games/farm-hd/orang.js'),HW=await import('/games/farm-hd/hewan.js'),KB=await import('/games/farm-hd/kebun.js'),GY=await import('/games/farm-hd/gaya.js'),LB=await import('/games/farm-hd/lib.js');
const{THREE,U,Bd,box,VC,cyl,sph,sky,rnd}=LB;const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),s0=new THREE.Scene();s0.background=new THREE.Color();sky(9.5,sun,hemi,s0);hemi.intensity*=1.2;U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
const K=K9(THREE,{sun,hemi,sunDir:new THREE.Vector3(-7,11,9)});
const P=28,g=new THREE.Group(),b=new Bd(),tl=(k,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),k,0,y-h/2,(z0+z1)/2,{g:1});
tl('#7fc653',-18,-1.6,0);tl('#dcb27a',-1.6,2.6,.0);tl('#7fc653',2.6,4.0,.04);tl('#8f5f3c',4,20,-.02);
for(let r=0;r<4;r++)b.add(box(P+2,.26,.8,.1),'#a87048',0,.0,4.9+r*1.7,{g:.9});
const H0=()=>0;const bl=(key,x,z,w,h,o={})=>KB.bangun(g,{x:x-w/2,y:z-h/2,w,h,dx:Math.floor(w/2),...o},key,0);
bl('Kandang',-7.6,-6.4,8,5);bl('Rumah Kakek',3.2,-6.2,6,4);
GY.trees(g,[[-13,-6,.2],[-1.6,-8,.5],[8.4,-6.5,.3],[11.6,-7.2,.7],[-2.2,-5.2,.1],[13,-4.6,.6]].map(([x,z,v])=>({x:x-.5,y:z-.5+100,v})).map(o=>({...o})),H0);
g.children.forEach(o=>{if(o.isInstancedMesh){const M=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(M.elements[14]>50){M.elements[14]-=100;o.setMatrixAt(i,M)}}o.instanceMatrix.needsUpdate=true;o.boundingSphere=null}});
/* pagar putih, bunga, jerami */
for(let i=0;i<P/2;i++){const x=-P/2+1+i*2;b.add(box(.2,1,.2,.04),'#fffaf0',x,.45,-2.2).add(box(.27,.1,.27,.03),'#ffffff',x,.98,-2.2);for(const y of[.36,.72])b.add(box(2,.13,.08,.02),'#fdf6ea',x+1,y,-2.2)}
KB.isi;__E['kebun.js']('bal')(b,8.8,0,-3.6,1,.2);__E['kebun.js']('bal')(b,10.1,0,-3.5,1,-.1);__E['kebun.js']('bal')(b,9.4,.75,-3.6,1,.1);
for(let i=0;i<46;i++){const x=(rnd()-.5)*(P-1),z=i%2?-1.95+rnd()*.2:2.8+rnd()*.9;b.add(cyl(.02,.02,.22,5),'#4f9f43',x,.1,z).add(sph(.09,7),['#ff7f9f','#ffd34f','#ffffff','#b48cf0'][i%4],x,.24,z)}
g.add(b.mesh(VC));
{const FL=[],pl=new Map();for(let r=0;r<4;r++)for(let i=0;i<P;i++){const k=r+'_'+i;FL.push({k,x:i,y:4+r*1.7});pl.set(k,{st:4,ty:[3,1,0,2][(r+(i/7|0))%4],g:2})}const q=new THREE.Group();KB.tanaman(q,FL)(pl,H0);q.position.set(-P/2,.1,0);g.add(q)}
K.strip('bg',g,P,-3.1,9.74,.28,874);
const T=Math.PI*2,N=8;for(const[h,o]of[['l',0],['p',0],['l',1],['p',1],['l',2],['p',2]]){const q=OR.make({h,o}),st=(p,n)=>{for(let k=0;k<n;k++)OR.step(q,'run',.016,.9,{ph:p-(n-1-k)*T/N/5})};for(let i=0;i<N*3;i++)st(i*T/N,5);K.frames('o-'+h+o,q.g,N,i=>st(i*T/N,5),2.5,1.0,.22,300)}
const legs=(u,a,A)=>u.legs.forEach((l,i)=>{l.rotation.z=Math.sin(a+((i===0||i===3||u.legs.length===2&&i===0)?0:Math.PI))*A});
for(const[n,mk,v,c]of[['sapi',()=>HW.mkCow(0),3.7,1.1],['domba',()=>HW.mkSheep(0),2.8,.85],['ayam',()=>HW.mkChicken(),1.9,.68],['anjing',()=>HW.mkDog(),2.1,.62]]){const q=mk(),r=new THREE.Group();r.add(q);r.rotation.y=-.45;K.frames(n,r,N,i=>{const a=i*T/N;legs(q.userData,a,.62);q.position.y=Math.abs(Math.sin(a))*.07;if(q.userData.h)q.userData.h.rotation.z=Math.sin(a*2)*.06;if(q.userData.t)q.userData.t.rotation.x=Math.sin(a)*.4},v,c,.22,300)}
return JSON.stringify(K.O)
