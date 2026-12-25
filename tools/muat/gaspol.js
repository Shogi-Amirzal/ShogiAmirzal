const G=await import('/games/gaspol/js/gfx.js'),W=await import('/games/gaspol/js/world.js'),KM=await import('/games/gaspol/js/kampung.js'),KR=await import('/games/gaspol/js/kart.js'),E=await import('/games/gaspol/js/engine.js');
const{THREE,U,KP,VC,Bd,box,rnd}=E;W.setSky(W.TH.kampung,G.sun,G.hemi);KP.envMap=G.makeEnv();U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
G.scene.remove(G.sun,G.sun.target,G.hemi);const K=K9(THREE,{R:G.R,sun:G.sun,hemi:G.hemi,sunDir:new THREE.Vector3(-7,11,9)});U.uSd.value.set(-7,11,9).normalize();
const P=36,g=new THREE.Group(),put=(k,x,z,ry=0,s=1)=>{const[f,m]=KM.BENDA[k];const o=new THREE.Mesh(f(),m||VC);o.position.set(x,0,z);o.rotation.y=ry;o.scale.setScalar(s);g.add(o);return o};
const b=new Bd();const tl=(c,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),c,0,y-h/2,(z0+z1)/2,{g:1});
tl('#7cc24c',-22,-2.2,0);tl('#d8a868',-2.2,-1.5,.03);tl('#6b6e7c',-1.6,7.2,.02);tl('#7cc24c',7.2,24,.0);
for(let i=0;i<P/2;i++){for(const z of[-1.75,7.3])b.add(box(1.96,.34,.5,.08),i%2?'#e0242c':'#ffffff',-P/2+i*2+1,.06,z,{g:1})}
for(let i=0;i<9;i++)b.add(box(2,.04,.22,.02),'#fff6d8',-P/2+i*4+1,.02,2.9,{g:1});
for(let i=0;i<70;i++){const x=(rnd()-.5)*(P-1),z=8.4+rnd()*9;b.add(E.cyl(0,.07,.5,4),i%2?'#5fae3c':'#9ad65c',x,.2,z,{rz:(rnd()-.5)*.8})}
g.add(b.mesh?b.mesh():new THREE.Mesh(b.geo(),VC));
put('rumah0',-13,-7.4);put('warung',-3.6,-6.2);put('rumah1',5.4,-7.6);put('ronda',12.8,-5.4);
for(const[x,z,s]of[[-7.6,-8.6,.95],[1.2,-9.4,1.05],[10.2,-9.6,1],[16.4,-8.4,.9],[-17,-10,1]]){put('kelapaB',x,z,x,s);put('kelapaD',x,z,x,s)}
for(const[x,z]of[[-8.2,-5],[9.4,-5.6],[15.2,-6.4]]){put('pisangB',x,z);put('pisangD',x,z)}
[-16.4,-9.4,-.4,9.9,15.6].forEach((x,i)=>put('umbul'+i%4,x,-2.8));put('sepeda',1.2,-3.2,1.4);
K.strip('bg',g,P,-4.1,11.6,.28,874);
const v=location.hash||0;for(let i=0;i<10;i++){const sc=new THREE.Group(),V=KR.makeKart(sc,i,true,0);await V.ready;const q=V.root;q.rotation.y=1.12;V.fl.forEach(f=>f.visible=true);V.bub.visible=false;
 K.frames('v'+i,q,4,k=>{U.uT.value=1+k*.13;V.pose('go',1+k*.3,.03,0);V.wheels.forEach(w=>w.sp.rotation.x=k*.42);V.fl.forEach(f=>f.scale.set(1.2,1.2,1.0+(k%2)*.45))},[5.2,5,5.6,6.4,7.2,5.8,5.2,4.6,5.4,5.6][i],[1.35,1.2,1.4,1.75,1.95,1.6,1.35,1.15,1.45,1.55][i],.24,440,-.42)}
return JSON.stringify(K.O)
