// Hari pertama: rumput liar di halaman, sapi tua Mochi, dan kenangan ranch zaman Kakek
import {THREE,Bd,VC,box,sph,TAU,LOWQ} from './lib.js';
import {mkCow,mkSheep,mkChicken,mkHorse,mkCat,mkDog} from './hewan.js';
export const GERBANG=[34,36.9],MOCHI=[22.4,38.1],
 RUMPUT=[[31.2,36.2],[29.6,38.3],[28.2,36.4],[26.6,38.4],[25.2,35.6],[24.4,38.5],[20.6,38.3],[19.4,35.4],[18.2,38.4],[17.2,36.2],[15.2,38.4],[14.4,35.7],[12.8,38.2],[9.4,38.3],[8.2,36.4],[24.2,33.4],[20.2,33.8],[14.6,32.8],[32.4,34.6],[32.2,38.5]];
export function rumput(){const b=new Bd(.35);for(let i=0;i<20;i++){const a=i*2.4,r=.04+.015*i,h=.30+.34*Math.abs(Math.sin(i*5.1));b.add(box(.045,h,.022,.007),['#7f9a3f','#98a84a','#6c8a3a','#b3b05a'][i&3],Math.cos(a)*r,h*.46,Math.sin(a)*r,{rz:-Math.cos(a)*.42,rx:Math.sin(a)*.42,ry:a,g:.8,sw:(p,u)=>.09*u})}
 for(const[x,z]of[[.16,.1],[-.14,.12],[.02,-.18]])b.add(box(.09,.07,.09,.02),'#f3e6a0',x,.62,z,{g:1});
 const m=new THREE.InstancedMesh(b.geo(),VC,RUMPUT.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
// kotoran dan luka kecil di badan Mochi, hilang setelah disikat
export function kotor(){const g=new THREE.Group(),b=new Bd(.4);for(const[x,y,z,w,h]of[[.1,1.05,.545,.42,.26],[-.62,1.3,.545,.26,.2],[.5,.82,.545,.3,.18],[-.1,1.35,-.545,.4,.22],[.5,1.1,-.545,.3,.24],[-.5,.85,-.545,.34,.2]])b.add(box(w,h,.03,.012),'#7a5a3a',x,y,z,{g:.6});
 b.add(box(.5,.05,.4,.02),'#8a6a44',-.2,1.665,0).add(box(.05,.26,.05,.01),'#8f9c48',.1,1.76,.1,{rz:.5}).add(box(.05,.22,.05,.01),'#a3a654',-.05,1.75,-.12,{rz:-.6});g.add(b.mesh(VC));return g}
export function mochi(){const g=mkCow(0),k=kotor();g.userData.kotor=k;g.add(k);return g}
// semua hewan ranch dulu: k jenis, x z letak, r radius mondar-mandir
export function kenangan(){const G=new THREE.Group(),L=[],add=(k,m,x,z,ry,sc,r=0)=>{m.scale.setScalar(sc);G.add(m);L.push({k,m,x,z,ry,sc,r,f:L.length*1.7})};
 [[27.6,42,2.4,0],[30.4,43.2,.6,1],[28.6,44.8,3.6,5],[30.8,41,2,4]].forEach(([x,z,r,c])=>add('sapi',mkCow(c),x,z,r,.62));
 [[23.9,33.6,.4,0],[25,34.9,2.2,2],[22.9,35.2,5,0]].forEach(([x,z,r,c])=>add('domba',mkSheep(c),x,z,r,.6));
 [[17,38],[17.9,37.2],[13.6,38.4],[14.6,37.4],[21.2,36.3],[23.4,37.6],[16,36.2],[12.4,37.6],[20.4,38.3]].slice(0,LOWQ?6:9).forEach(([x,z],i)=>add('ayam',mkChicken(),x,z,i,.4,.7));
 add('kuda',mkHorse(0),23.9,41.4,3.6,.7);add('kuda',mkHorse(1),23.7,45,2.7,.7);add('anjing',mkDog(),19.4,36.6,0,.6,2.6);add('kucing',mkCat(),12.2,36.1,0,.7);
 const pedet=mkCow(0);add('pedet',pedet,21.4,38.2,2.7,.34);return{G,L}}
// foto kenangan di rumah: bagian yang sudah kamu punya kembali berwarna (persen dari lebar dan tinggi gambar)
export const FOTO=[['kebun','🎃','Kebun penuh',[[0,63],[62,60],[62,100],[0,100]]],['pohon','🌳','Tiga pohon buah',[[29,2],[58,0],[58,14],[38,19],[29,19]]],['kuda','🐴','Kuda',[[63.5,56],[76,56],[86,100],[66,100]]],['sapi','🐄','Tiga sapi',[[83,60],[100,54],[100,84],[86,84]]],['domba','🐑','Domba',[[59,31],[71,31],[71,47],[59,47]]],['ayam','🐔','Lima ayam',[[20,45],[42,45],[42,58],[20,58]]],['anjing','🐕','Anjing',[[56.3,42.5],[60,42.5],[60,50],[56.3,50]]],['kucing','🐈','Kucing',[[19.5,41.5],[24.5,41.5],[24.5,48.5],[19.5,48.5]]]];
