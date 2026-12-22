// Singa Tripo diberi tulang lewat kode: kepala, ekor, 4 kaki (paha + telapak)
import {THREE,sst,patch} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const FT=[[-.14,.13],[.20,.15],[-.20,-.22],[.12,-.27]];// kiri-depan, kanan-depan, kiri-belakang, kanan-belakang
export async function loadLion(url){const gl=await new GLTFLoader().loadAsync(url);let src;gl.scene.traverse(o=>{if(o.isMesh)src=o});const g=src.geometry.clone(),p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 // tulang: 0 badan, 1 kepala, 2 ekor, 3-6 paha, 7-10 telapak
 for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let L=0,bd=9;FT.forEach((f,k)=>{const d=Math.hypot(x-f[0],z-f[1]);if(d<bd){bd=d;L=k}});
  const leg=1-sst(.13,.33,y),foot=1-sst(.05,.14,y),head=sst(.38,.56,y)*sst(-.16,.04,z),tail=sst(-.30,-.40,z)*sst(.26,.32,y)*(x<.02?1:0);
  const w=[[0,Math.max(0,1-leg-head-tail)],[1,head],[2,tail],[3+L,leg*(1-foot)],[7+L,leg*foot]].filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),s=w.reduce((a,b)=>a+b[1],0);w.forEach((a,k)=>{si[i*4+k]=a[0];sw[i*4+k]=a[1]/s})}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 const B=[],mk=(x,y,z,par)=>{const b=new THREE.Bone();b.position.set(x,y,z);if(par)par.add(b);B.push(b);return b},root=mk(0,.33,0),head=mk(0,.13,.10,root),tail=mk(-.10,-.03,-.30,root),hip=FT.map(f=>mk(f[0],-.05,f[1],root)),foot=FT.map((f,k)=>mk(0,-.17,0,hip[k]));
 const map=src.material.map;map.anisotropy=8;const m=new THREE.SkinnedMesh(g,patch(new THREE.MeshLambertMaterial({map}),'pl'));m.add(root);root.updateMatrixWorld(true);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
 const G=new THREE.Group();G.add(m);return{k:'lion',g:G,m,root,head,tail,hip,foot,st:{}}}
