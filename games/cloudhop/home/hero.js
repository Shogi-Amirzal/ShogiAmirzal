// Hero: satu cara muat dan satu kumpulan pose; tiap hero punya gaya gerak sendiri (HEROES)
import {THREE,clamp,lerp,sst,patch} from './core.js';
import {GLTFLoader} from '../vendor/three160/jsm/GLTFLoader.js';
// sc ukuran, h tinggi lompat, d lama lompat, sh getaran mendarat, sw ayunan kaki, pt condong badan
export const HEROES=[
 {k:'lion',f:'lion',n:'King Lion',sc:1.44,h:1,d:1,sh:1,sw:1,pt:1},
 {k:'dragon',f:'dragon',n:'Dragon King',sc:1.74,h:1.55,d:1.5,sh:.9,sw:.5,pt:-.35},
 {k:'whale',f:'whale',n:'Captain Whale',sc:1.84,h:1.35,d:1.25,sh:1,sw:0,pt:2.1},
 {k:'wolf',f:'wolf',n:'Snow Wolf',sc:1.27,h:.72,d:.80,sh:.6,sw:1.15,pt:.8},
 {k:'bear',f:'bear',n:'Warlord Bear',sc:1.66,h:.80,d:1.08,sh:2.3,sw:.75,pt:.8},
 {k:'elephant',f:'mammoth',n:'Mammoth',sc:1.76,h:.72,d:1.12,sh:2.8,sw:.55,pt:.6},
 {k:'turtle',f:'turtle',n:'Turbo Turtle',sc:1.30,h:.85,d:1.3,sh:1.5,sw:.6,pt:.5},
 {k:'owl',f:'owl',n:'Night Owl',sc:1.10,h:1.6,d:1.5,sh:.5,sw:.5,pt:-.35}];
const cache={};export const loadHero=k=>cache[k]??=load(k).catch(e=>{delete cache[k];throw e});
async function load(k){const gl=await new GLTFLoader().loadAsync('../models/h3-'+k+'.glb');let m;gl.scene.traverse(o=>{if(o.isSkinnedMesh)m=o});const b=n=>m.skeleton.bones.find(o=>o.name===n)||null,map=m.material.map;map.anisotropy=8;m.material=patch(new THREE.MeshLambertMaterial({map}),'pl');m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
 const G=new THREE.Group();G.add(gl.scene);const bn={};m.skeleton.bones.forEach(o=>bn[o.name]=o);return{k,g:G,m:gl.scene,rig:HeroRig.make(THREE,HEROES.find(h=>h.f===k).k,bn),st:{}}}
// pose: idle | crouch | air | land | ride | cheer ; mesin geraknya di ../cloudhop/rig.js (dipakai bersama game utama)
export const poseHero=(L,D,pose,u,T,dt)=>HeroRig.pose(L.rig,pose,u,3,T,dt);
