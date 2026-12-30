const G=await import('/games/gaspol/js/gfx.js'),W=await import('/games/gaspol/js/world.js'),KM=await import('/games/gaspol/js/kampung.js'),KT=await import('/games/gaspol/js/kit.js'),KR=await import('/games/gaspol/js/kart.js'),E=await import('/games/gaspol/js/engine.js');
const{THREE,U,KP,VC,Bd,box,rnd}=E;W.setSky(W.TH.kampung,G.sun,G.hemi);KP.envMap=G.makeEnv();U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
G.scene.remove(G.sun,G.sun.target,G.hemi);const K=K9(THREE,{R:G.R,sun:G.sun,hemi:G.hemi,sunDir:new THREE.Vector3(-7,11,9)});U.uSd.value.set(-7,11,9).normalize();
const v=location.hash||0;for(const i of[1,6]){const sc=new THREE.Group(),V=KR.makeKart(sc,i,true,0);await V.ready;V.sj.visible=false;const q=V.root;q.rotation.y=1.12;V.fl.forEach(f=>f.visible=true);V.bub.visible=false;
 K.frames('v'+i,q,4,k=>{U.uT.value=1+k*.13;V.pose('go',1+k*.3,.03,0);V.wheels.forEach(w=>w.sp.rotation.x=k*.42);V.fl.forEach(f=>f.scale.set(1.2,1.2,1.0+(k%2)*.45))},[5.2,5,5.6,6.4,7.2,5.8,5.2,4.6,5.4,5.6][i],[1.35,1.2,1.4,1.75,1.95,1.6,1.35,1.15,1.45,1.55][i],.36,440,-.42)}


const SJ_=await import('/games/gaspol/js/senjata.js');
for(const[i,g_]of[[1,0],[1,1],[1,2],[6,0]]){const sc=new THREE.Group(),V=KR.makeKart(sc,i,true,g_);await V.ready;const q=V.root;q.rotation.y=-.66;V.sj.visible=false;V.fl.forEach(f=>f.visible=false);V.bub.visible=false;V.pose('go',1,.03,0);K.frames('m'+i+'_'+g_,q,1,null,i===1?3.15:3.9,i===1?1.12:1.22,.30,512,i===1?0:-.05)}
{const q=new THREE.Group(),m=new THREE.Mesh(SJ_.geoS(1),VC);m.rotation.y=-.62;q.add(m);K.frames('k1',q,1,null,3.0,.42,.46,512,-.1)}
return JSON.stringify(K.O)