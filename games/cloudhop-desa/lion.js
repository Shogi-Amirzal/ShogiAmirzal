// Singa Tripo diberi tulang lewat kode: kepala, ekor, 4 kaki (paha + telapak)
import {THREE,clamp,lerp,sst,patch} from './core.js';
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
 const G=new THREE.Group();G.add(m);return{g:G,m,root,head,tail,hip,foot,st:{p:0,q:0,sy:1,r:0}}}
// pose: idle | crouch | air | land | ride | cheer ; u = 0..1 kemajuan
export function poseLion(L,pose,u,T,dt){const k=1-Math.exp(-dt*(pose==='air'?26:pose==='idle'||pose==='ride'?7:20));let fr=0,bk=0,ff=0,bf=0,pit=0,sy=1,hp=0,hy=0,tl=0,ty=0,rl=0,dy=0,sp=0;const s=Math.sin;
 if(pose==='idle'){sy=1+.014*s(T*2.3);hp=.035*s(T*1.15+.5);hy=.24*s(T*.55)*sst(-.2,.5,s(T*.37));tl=.12*s(T*1.7);ty=.4*s(T*2.1)}
 else if(pose==='crouch'){const c=s(u*Math.PI/2);sy=1-.17*c;pit=.10*c;fr=-.18*c;bk=.42*c;bf=-.42*c;ff=.18*c;hp=-.16*c;tl=.35*c;dy=-.025*c}
 else if(pose==='air'){const a=Math.cos(u*Math.PI);// lompat menerkam: depan meraih, belakang menendang, lalu ditarik masuk
  fr=lerp(-1.05,-.45,sst(.35,.95,u))*sst(0,.18,u);bk=lerp(1.05,-.55,sst(.30,.90,u))*sst(-.05,.12,u);ff=lerp(.45,.15,u);bf=lerp(.55,.25,u);sp=.12;pit=-.42*a;sy=1.07-.05*s(u*Math.PI);hp=.26*a-.06;tl=.55*a+.15;ty=.25*s(T*9)}
 else if(pose==='land'){const c=s(Math.min(1,u*1.6)*Math.PI)*(1-u*.35);sy=1-.20*c;fr=-.30*c;ff=.30*c;bk=.35*c;bf=-.35*c;pit=.07*c;hp=.16*c;tl=-.35*c;dy=-.02*c}
 else if(pose==='ride'){sy=1+.02*s(T*2.6);hp=-.14+.07*s(T*1.7);hy=.5*s(T*.9);ty=.5*s(T*3);tl=.2}
 else if(pose==='cheer'){const j=Math.abs(s(T*7));fr=-.75*j;ff=.4*j;pit=-.30*j;hp=-.18-.12*j;sy=1+.05*j;ty=.8*s(T*11);tl=.4;hy=.15*s(T*5);dy=.16*j}
 const S=L.st,mix=(n,v)=>S[n]=lerp(S[n]??v,v,k);L.root.rotation.x=mix('p',pit);L.root.position.y=.33+mix('dy',dy);L.root.rotation.z=mix('r',rl);const y=mix('sy',sy),w=1/Math.sqrt(y);L.m.scale.set(w,y,w);L.head.rotation.set(mix('hp',hp),mix('hy',hy),0);L.tail.rotation.set(mix('tl',tl),mix('ty',ty),0);
 const f0=mix('fr',fr),b0=mix('bk',bk),f1=mix('ff',ff),b1=mix('bf',bf);L.hip.forEach((h,i)=>{const o=(i&1?1:-1)*sp;h.rotation.x=(i<2?f0:b0)+o;L.foot[i].rotation.x=i<2?f1:b1})}
