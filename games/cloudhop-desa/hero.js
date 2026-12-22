// Hero: satu cara muat dan satu kumpulan pose; tiap hero punya gaya gerak sendiri (HEROES)
import {THREE,clamp,lerp,sst,patch} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
// sc ukuran, h tinggi lompat, d lama lompat, sh getaran mendarat, sw ayunan kaki, pt condong badan
export const HEROES=[
 {k:'lion',n:'Brave Lion',sc:1.32,h:1,d:1,sh:1,sw:1,pt:1},
 {k:'dragon',n:'Baby Dragon',sc:1.34,h:1.55,d:1.5,sh:.9,sw:.5,pt:-.35},
 {k:'whale',n:'Tiny Whale',sc:1.55,h:1.35,d:1.25,sh:1,sw:0,pt:2.1},
 {k:'wolf',n:'Snow Wolf',sc:1.34,h:.72,d:.80,sh:.6,sw:1.15,pt:.8},
 {k:'bear',n:'Polar Bear',sc:1.42,h:.80,d:1.08,sh:2.3,sw:.75,pt:.8},
 {k:'elephant',n:'Elephant',sc:1.42,h:.72,d:1.12,sh:2.8,sw:.55,pt:.6},
 {k:'turtle',n:'Turbo Turtle',sc:1.55,h:.85,d:1.3,sh:1.5,sw:.6,pt:.5},
 {k:'owl',n:'Night Owl',sc:1.30,h:1.6,d:1.5,sh:.5,sw:.5,pt:-.35}];
const cache={};export const loadHero=k=>cache[k]??=load(k).catch(e=>{delete cache[k];throw e});
async function load(k){const gl=await new GLTFLoader().loadAsync('hero/'+k+'.glb');let m;gl.scene.traverse(o=>{if(o.isSkinnedMesh)m=o});const b=n=>m.skeleton.bones.find(o=>o.name===n)||null,map=m.material.map;map.anisotropy=8;m.material=patch(new THREE.MeshLambertMaterial({map}),'pl');m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
 const G=new THREE.Group();G.add(gl.scene);const S=gl.scene,four=p=>['FL','FR','BL','BR'].map(s=>b(p+s)).filter(Boolean),root=b('body');
 return{k,g:G,m:S,root,by:root.position.y,head:b('head'),tail:b('tail'),hip:four('hip'),foot:four('foot'),x:{tail2:b('tail2'),wL:b('wingL'),wR:b('wingR'),eL:b('earL'),eR:b('earR'),t1:b('trunk'),t2:b('trunk2')},st:{}}}
// pose: idle | crouch | air | land | ride | cheer ; u = 0..1 kemajuan
export function poseHero(L,D,pose,u,T,dt){const air=pose==='air',k=1-Math.exp(-dt*(air?26:pose==='idle'||pose==='ride'?7:20));let fr=0,bk=0,ff=0,bf=0,pit=0,sy=1,hp=0,hy=0,tl=0,ty=0,dy=0,sp=0,rl=0;const s=Math.sin,K=D.k,FLY=K==='dragon'||K==='owl';
 if(pose==='idle'){sy=1+.014*s(T*2.3);hp=.035*s(T*1.15+.5);hy=.24*s(T*.55)*sst(-.2,.5,s(T*.37));tl=.12*s(T*1.7);ty=.4*s(T*2.1)}
 else if(pose==='crouch'){const c=s(u*Math.PI/2);sy=1-.17*c;pit=.10*c;fr=-.18*c;bk=.42*c;bf=-.42*c;ff=.18*c;hp=-.16*c;tl=.35*c;dy=-.025*c}
 else if(air){const a=Math.cos(u*Math.PI);fr=lerp(-1.05,-.45,sst(.35,.95,u))*sst(0,.18,u);bk=lerp(1.05,-.55,sst(.30,.90,u))*sst(-.05,.12,u);ff=lerp(.45,.15,u);bf=lerp(.55,.25,u);sp=.12;pit=-.42*a;sy=1.07-.05*s(u*Math.PI);hp=.26*a-.06;tl=.55*a+.15;ty=.25*s(T*9)}
 else if(pose==='land'){const c=s(Math.min(1,u*1.6)*Math.PI)*(1-u*.35);sy=1-.20*c;fr=-.30*c;ff=.30*c;bk=.35*c;bf=-.35*c;pit=.07*c;hp=.16*c;tl=-.35*c;dy=-.02*c}
 else if(pose==='ride'){sy=1+.02*s(T*2.6);hp=-.14+.07*s(T*1.7);hy=.5*s(T*.9);ty=.5*s(T*3);tl=.2}
 else if(pose==='cheer'){const j=Math.abs(s(T*7));fr=-.75*j;ff=.4*j;pit=-.30*j;hp=-.18-.12*j;sy=1+.05*j;ty=.8*s(T*11);tl=.4;hy=.15*s(T*5);dy=.16*j}
 fr*=D.sw;bk*=D.sw;ff*=D.sw;bf*=D.sw;sp*=D.sw;const cheer=pose==='cheer',S=L.st,mix=(n,v)=>S[n]=lerp(S[n]??v,v,k),x=L.x||{};
 if(K==='whale'){// berenang di udara: badan mengikuti busur, ekor mengayuh
  dy+=.10+(pose==='idle'?.030*s(T*1.8):0);pit*=air?D.pt:.5;tl=air?.5*s(u*11):cheer?.45*s(T*12):.17*s(T*2.4);ty=air?0:ty*.35;hp=0;hy=0;rl=air?0:.035*s(T*1.3)}
 else if(FLY){// lepas landas, mengepak, lalu melayang turun
  pit=air?lerp(.10,.62,sst(0,.3,u))*lerp(1,-.15,sst(.72,1,u)):pit*.3;if(air){hp=-.40*sst(0,.3,u);fr=-.25;ff=-.2;bk=.75*sst(.05,.35,u)*sst(1,.72,u)-.35*sst(.75,1,u);bf=.35;tl=-.05+.12*s(T*8);sy=1.03}else if(pose==='idle'||pose==='ride'){fr=.07*s(T*1.6)}else if(cheer){fr=-1.5;ff=-.3;bk=0}tl*=.5}
 else pit*=D.pt;
 // kura-kura: masuk tempurung lalu berputar seperti gasing
 let spin=0;if(K==='turtle'){const q=mix('in',air?sst(0,.16,u)*sst(1,.88,u):pose==='crouch'?.55*u:0),z=1-.86*q;if(air){spin=Math.PI*4*sst(.04,.94,u);pit*=1-q;hp=0}L.r0??=[L.head,L.tail,...L.hip].map(b=>b.position.clone());[L.head,L.tail,...L.hip].forEach((b,i)=>{b.scale.setScalar(z);b.position.copy(L.r0[i]).multiplyScalar(1-.42*q);b.position.y=L.r0[i].y*(1-.2*q)+.03*q})}
 L.root.rotation.set(mix('p',pit),spin,mix('r',rl));L.root.position.y=(L.by??.33)+mix('dy',dy);const y=mix('sy',sy),w=1/Math.sqrt(y);L.m.scale.set(w,y,w);L.head.rotation.set(mix('hp',hp),mix('hy',hy),0);L.tail.rotation.set(mix('tl',tl),mix('ty',ty),0);
 if(K==='whale'){const f=mix('fn',air?.75*s(u*9):cheer?.7*s(T*12):.16*s(T*2.1)),q=mix('fk',air?.45*s(u*11-.9):cheer?.4*s(T*12-.9):.16*s(T*2.4-.9));L.hip[0].rotation.z=f;L.hip[1].rotation.z=-f;x.tail2.rotation.x=q;L.hip[2].rotation.x=L.hip[3].rotation.x=q*.8;return}
 const f0=mix('fr',fr),b0=mix('bk',bk),f1=mix('ff',ff),b1=mix('bf',bf);L.hip.forEach((h,i)=>{const o=(i&1?1:-1)*sp;h.rotation.x=(i<2?f0:b0)+o;L.foot[i].rotation.x=i<2?f1:b1});
 if(FLY){const f=mix('wg',air?lerp(.75*Math.cos(u*17),.35,sst(.70,.95,u)):cheer?.7*s(T*14):pose==='crouch'?.75*u:pose==='land'?.35*(1-u):.10*s(T*1.9)-.16),t=mix('wt',air?.25*s(u*17):.05*s(T*1.9));x.wL.rotation.set(t,air||cheer?0:.28,f);x.wR.rotation.set(t,air||cheer?0:-.28,-f);x.tail2.rotation.set(.12*s(T*2.2),S.ty*.7,0)}
 if(K==='elephant'){const f=mix('er',air?.75*s(u*10)-.1:cheer?.6*s(T*12):.13*s(T*1.7)+.10*Math.max(0,s(T*.8))*s(T*9)),t=mix('tk',cheer?-1.0:air?-.55:pose==='ride'?-.35:.07*s(T*1.4)),q=mix('tq',cheer?-.75:air?-.4:.13*s(T*1.4-.8));x.eL.rotation.y=-f;x.eR.rotation.y=f;x.t1.rotation.set(t,0,.06*s(T*1.1));x.t2.rotation.set(q,0,0)}}
