// Tahap 7: bagian dalam rumah, toko, kandang, dan tambang
import {THREE,TAU,LOWQ,Bd,VC,box,cyl,sph,tor,lathe,lump,rnd,rr} from './lib.js';
import {barrel,crate,rope,W1,W2,W3,DK,CR,YL} from './pantai.js';
import {turn,shade,pot,sak} from './kebun.js';
import * as DN from './denah.js';export {denah,kotak,kena,batasPetak,layar,saat,UCAP} from './denah.js';
const PI=Math.PI,FC=['#ff7fa0','#ffd34f','#ffffff'],P=(a,k=.08)=>[a,shade(a,-k),shade(a,k),shade(a,-k/2)],pick=a=>a[(rnd()*a.length)|0];
const geser=(b,i,x,y,z)=>{const m=new THREE.Matrix4().makeTranslation(x,y,z);for(;i<b.a.length;i++)b.a[i].m.premultiply(m)};
// tema: fl lantai [jenis,warna], wl dinding, wn panel bawah, ac aksen, rak isi rak
const T={
 'Rumah Kakek':{fl:['kayu','#b98350'],wl:'#f0e0bc',wn:'#a87444',ac:'#c8503e',rak:'buku'},
 Toko:{fl:['kayu','#c79a62'],wl:'#f7ebcd',wn:'#4f8f5c',ac:'#d6483c',rak:'toko'},
 Klinik:{fl:['ubin','#eef4f1','#cfe3dd'],wl:'#f6faf8',wn:'#6fb8ac',ac:'#3f9c92',rak:'obat'},
 Penginapan:{fl:['kayu','#a8713f'],wl:'#f0dcb4',wn:'#7a5230',ac:'#7a5aa0',rak:'botol'},
 'Toko Roti':{fl:['ubin','#f3dfb8','#e2b981'],wl:'#fbeccb',wn:'#d98a45',ac:'#e08a34',rak:'roti'},
 'Pandai Besi':{fl:['batu','#8f8a82'],wl:'#a8a198',wn:'#6e675f',ac:'#c8603a',rak:'alat'},
 Butik:{fl:['kayu','#d9b494'],wl:'#fdeef0',wn:'#e8a0b8',ac:'#d2558a',rak:'kain'},
 Gereja:{fl:['batu','#cfc4ae'],wl:'#f8f3e6',wn:'#b9a582',ac:'#4a6aa8',rak:'buku'},
 Kandang:{fl:['jerami','#a8834f'],wl:'#b85a44',wn:'#8a4030',ac:'#fbf6ea',rak:'alat'},
 Gudang:{fl:['kayu','#94703f'],wl:'#b8935c',wn:'#8a6438',ac:'#5f8a4a',rak:'alat'},
 'Rumah Ranch':{fl:['kayu','#b8814a'],wl:'#efd9ac',wn:'#8f5f34',ac:'#3d7d4f',rak:'buku'},
 Lumbung:{fl:['jerami','#a8834f'],wl:'#b85a44',wn:'#8a4030',ac:'#fbf6ea',rak:'alat'},
 'Penginapan Kota':{fl:['kayu','#9c6a44'],wl:'#f3e2c4',wn:'#6b4f96',ac:'#6b4f96',rak:'botol'},
 'Pasar Kota':{fl:['ubin','#e8d6b0','#d2b588'],wl:'#f7e8c6',wn:'#c2643f',ac:'#c8473a',rak:'toko'},
 'Toko Perhiasan':{fl:['ubin','#f1e8f6','#cdb8dc'],wl:'#efe3f6',wn:'#7a4fa8',ac:'#7a4fa8',rak:'permata'},
 'Toko Hadiah':{fl:['ubin','#fdeef2','#f6c3d2'],wl:'#fff1f4',wn:'#ef8fae',ac:'#e0709a',rak:'kado'},
 'Butik Kota':{fl:['kayu','#8f5f4c'],wl:'#f6e6dc',wn:'#8f3f58',ac:'#8f3f58',rak:'kain'},
 'Toko Bibit':{fl:['ubin','#e6e0c0','#c6cf9c'],wl:'#f0f5dc',wn:'#5f9a4a',ac:'#5f9a4a',rak:'bibit'},
 'Toko Hewan':{fl:['kayu','#b99860'],wl:'#f3ebcb',wn:'#7a8f4a',ac:'#5f8a3f',rak:'pakan'},
 'Agen Kapal':{fl:['kayu','#a08a6a'],wl:'#eaf1f4',wn:'#2f5f8f',ac:'#2f5f8f',rak:'buku'},
 'Stasiun Pelabuhan':{fl:['kayu','#a08a6a'],wl:'#eaf1f4',wn:'#3a6f98',ac:'#d6483c',rak:'buku'},
 'Gubuk Pantai':{fl:['kayu','#cdb488'],wl:'#e9dcb8',wn:'#5aa0b8',ac:'#e8875a',rak:'toko'},
 w44:{fl:['kayu','#b0814f'],wl:'#e6edf4',wn:'#4a6a94',ac:'#3f5f8c'},w45:{fl:['kayu','#c39a70'],wl:'#f6ecf6',wn:'#b98ac0',ac:'#b070c0'},
 w70:{fl:['kayu','#a87040'],wl:'#f0dcb0',wn:'#7a4a2c',ac:'#345588'},w64:{fl:['kayu','#d0b088'],wl:'#fdf8ee',wn:'#5aa0a8',ac:'#f0a030'},
 w63:{fl:['kayu','#b88850'],wl:'#eef2d6',wn:'#7a9a5a',ac:'#a8583a'},w35:{fl:['kayu','#94603c'],wl:'#f8ead0',wn:'#8d3c31',ac:'#8d3c31'},
 w28:{fl:['kayu','#a06c3c'],wl:'#c08a50',wn:'#8a5c32',ac:'#6f8f4a'},w91:{fl:['kayu','#c0a27a'],wl:'#dceef0',wn:'#4f8fa8',ac:'#e8875a'},
 w97:{fl:['kayu','#bd8c54'],wl:'#fff0c0',wn:'#d9983a',ac:'#c8503e'}};
const temaBiasa={fl:['kayu','#b98350'],wl:'#f0e0bc',wn:'#a87444',ac:'#4f8f5c',rak:'buku'};
const tema=(b,D)=>D.cave?{gua:1,fl:['gua',['#a3958a','#8f8c9c','#828aa6'][D.f-1]],wl:['#9a8d84','#8a889a','#7a82a0'][D.f-1],ac:'#8ad0f0'}:{...temaBiasa,...(b.name==='Rumah Warga'?T['w'+(b.ox??b.x)]:T[b.name])};
// ---- kulit ruangan ----
const TINGGI=new Set(['shelf','wardrobe','cal','photo','board','sign','stove','perapian','oven','orgel','altar','kaca','tungku','peta','alatdinding','rakbaju','cermin','jam','sekat','lukisan','tangga','tv','kulkas']);
const HARI=new THREE.MeshBasicMaterial({vertexColors:true}),SINAR=new THREE.MeshBasicMaterial({color:'#ffe2a0',transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending});
export function mulai(g,b,D){const q=new Bd().bare(),tm=tema(b,D),w=D.w,L2=D.lt===2,h=L2?D.h-.8:D.h,hs=L2?D.h-D.bal-1:h,dx=w>>1;q.kc=new Bd();q.sn=[];q.lp=[];q.tm=tm;q.D=D;const[jn,c1,c2]=tm.fl;
 q.add(box(w+.6,.12,h+.6,.02),shade(c1,-.25),w/2,-.075,h/2,{g:1});
 if(jn==='kayu'){const C=P(c1,.05);for(let z=0,r=0;z<h-.01;z+=.25,r++){let x=r%2?-1.1:0;while(x<w){const l=1.6+((r*7)%5)*.25,a=Math.max(0,x),e=Math.min(w,x+l);if(e-a>.08)q.add(box(e-a-.018,.05,.232,.012),pick(C),(a+e)/2,-.02,z+.125,{j:.07,g:1});x+=l}}}
 else if(jn==='ubin'){for(let z=0;z<h*2;z++)for(let x=0;x<w*2;x++)q.add(box(.485,.05,.485,.012),(x+z)&1?c1:c2,x/2+.25,-.02,z/2+.25,{j:.03,g:1})}
 else if(jn==='batu'){const C=P(c1,.06);for(let z=0,r=0;z<h-.01;z+=.5,r++)for(let x=r%2?-.4:0;x<w;x+=.8){const a=Math.max(0,x),e=Math.min(w,x+.8);if(e-a>.1)q.add(box(e-a-.025,.05,.475,.02),pick(C),(a+e)/2,-.02,z+.25,{j:.07,g:1})}}
 else if(jn==='jerami'){const C=P(c1,.05);for(let z=0;z<h-.01;z+=.5)q.add(box(w,.05,.485,.015),pick(C),w/2,-.02,z+.25,{j:.06,g:1});for(let i=0;i<w*h*3;i++)q.add(box(.26+rnd()*.2,.015,.03,.004),pick(['#e2c468','#d2b050','#f0d888']),rr(.1,w-.1),.012,rr(.1,h-.6),{ry:rr(0,PI),g:1})}
 else gua(q,w,h,c1,tm,D);
 if(jn!=='gua'){const wl=tm.wl,wn=tm.wn,rel='#'+new THREE.Color(wn).lerp(new THREE.Color('#a87a4e'),.38).getHexString(),pap=b.name==='Kandang'||b.name==='Lumbung'||b.name==='Gudang'||(b.ox??b.x)===28;
  // dinding belakang: plester + panel kayu + lis
  q.add(box(w+.6,2.75,.26,.03),wl,w/2,1.37,-.17,{g:.93});if(pap)for(let i=0;i<w*2.5;i++)q.add(box(.385,2.6,.05,.015),pick(P(wl,.05)),(i+.5)*.4,1.35,-.035,{j:.05,g:.95});
  if(!pap){const n=Math.round(w/.5);for(let i=0;i<n;i++)q.add(box(w/n-.03,.82,.05,.02),wn,w/n*(i+.5),.47,-.03,{j:.05,g:.9})}q.add(box(w+.06,.1,.1,.025),rel,w/2,pap?1.3:.92,-.0).add(box(w+.06,.14,.09,.025),rel,w/2,.07,-.005).add(box(w+.7,.16,.4,.04),rel,w/2,2.78,-.13);
  for(const s of[0,1]){const x=s?w+.15:-.15;q.add(box(.26,1.28,hs+.3,.03),wl,x,.64,hs/2-.0,{g:.93}).add(box(.36,.1,hs+.42,.03),rel,x,1.3,hs/2).add(box(.05,.46,hs,.015),wn,x+(s?-.14:.14),.25,hs/2,{g:.92}).add(box(.07,.07,hs,.02),rel,x+(s?-.14:.14),.5,hs/2)}
  if(!L2){
  for(const[a,e]of[[-.3,dx],[dx+1,w+.3]])q.add(box(e-a,.42,.2,.03),wl,(a+e)/2,.2,h-.02).add(box(e-a+.04,.08,.28,.025),rel,(a+e)/2,.43,h-.02);
  q.add(box(.94,.03,.62,.01),tm.ac,dx+.5,.022,h-.62).add(box(.78,.035,.46,.01),shade(tm.ac,.14),dx+.5,.023,h-.62);
  }
  // jendela di celah kosong
  const isi=new Array(w).fill(0);for(const it of D.it)if((TINGGI.has(it.k)&&it.y===0))for(let i=0;i<(it.w||1);i++)isi[it.x+i]=1;const ada=[];for(let x=0;x+1<w;x++)if(!isi[x]&&!isi[x+1]&&!(ada.length&&x-ada[ada.length-1]<3)){ada.push(x)}
  for(const x0 of ada){const x=x0+1;if(b.name==='Gereja')continue;jendela(q,x,1.72,b.name==='Kandang'||b.name==='Lumbung'||b.name==='Gudang'?0:tm.ac)}
  // lampu dinding & gantung
  for(const x of[.28,w-.28]){q.add(box(.1,.3,.06,.02),DK,x,1.95,.0).add(box(.06,.06,.22,.015),DK,x,1.98,.1).add(cyl(.10,.07,.2,8),'#ffe3a0',x,2.06,.2,{em:1}).add(cyl(.03,.12,.08,8),DK,x,2.2,.2);q.lp.push({x,y:1.95,z:.45})}}
 if(D.dn)DN.gambar(q,D,tm);return q}
function jendela(q,x,y,k,W=1.15,H=1.0){q.add(box(W+.2,H+.2,.08,.03),CR,x,y,-.01).add(box(W+.32,.09,.24,.03),CR,x,y-H/2-.1,.06);q.kc.add(box(W,H,.05,.004),'#bfe8ff',x,y,.03,{g:1.0}).add(lump(1,1,.1,x*3|0),'#7fbf66',x-.2,y-H/2+.02,.05,{s:[.3,.2,.012]}).add(lump(1,1,.1,x*5|0),'#69ad58',x+.25,y-H/2,.055,{s:[.28,.26,.012]});for(const e of[-1,1])q.add(box(.05,.34,.06,.01),CR,x+e*(W/2),y-.3,.05);q.add(box(.05,H,.05,.01),CR,x,y,.075).add(box(W,.05,.05,.01),CR,x,y+.08,.075);
 if(k){q.add(cyl(.025,.025,W+.7,6),W1,x,y+H/2+.18,.13,{rz:PI/2});for(const e of[-1,1]){q.add(sph(.05,8),YL,x+e*(W/2+.36),y+H/2+.18,.13);for(let i=0;i<4;i++)q.add(box(.13,H+.12,.07,.03),i&1?k:shade(k,.1),x+e*(W/2+.27-i*.105),y+.05,.12+(i&1)*.025,{g:.86});q.add(box(.42,.07,.09,.02),YL,x+e*(W/2+.12),y-.12,.14)}for(let i=0;i<8;i++)q.add(box((W+.6)/8,.2+(i&1)*.05,.05,.02),i&1?k:shade(k,.1),x-(W+.6)/2+(W+.6)/8*(i+.5),y+H/2+.07,.17)}
 q.sn.push(x)}
function gua(q,w,h,c,tm,D){const C=P(c,.018),W=P(tm.wl,.06);for(let z=0,r=0;z<h;z++,r++)for(let x=0;x<w;x++)q.add(box(1.02,.1,1.02,.03),pick(C),x+.5,-.05+rnd()*.012,z+.5,{j:.05,g:1});for(let i=0;i<w*3;i++)q.add(lump(1,0,.2,i%5),pick(W),rr(.2,w-.2),.01,rr(.2,h-1.3),{s:[rr(.05,.13),.04,rr(.05,.11)]});
 const bt=(x,y,z,s,k)=>q.add(lump(1,LOWQ?0:1,.18,k%7),pick(W),x,y,z,{s:[s*1.05,s,s*.8],ry:k,j:.1,g:.75});let k=0;q.add(box(w+2,2.6,.5,.05),W[1],w/2,1.2,-.75,{g:.7});for(let x=-.2;x<w+.4;x+=.8){bt(x,.45,-.35,.68,k++);bt(x+.35,1.35,-.45,.7,k++);bt(x,2.2,-.55,.62,k++)}for(let z=.3;z<h;z+=.75)for(const s of[-1,1]){const X=s<0?-.45:w+.45;bt(X,.3,z,.62,k++);bt(X+s*.12,.95,z+.3,.55,k++)}const dx=w>>1;for(let x=.2;x<w;x+=.7)if(Math.abs(x-dx-.5)>.95)bt(x,.02,h+.02,.34,k++);
 for(const s of[-1,1])q.add(box(.22,1.0,.22,.04),W1,dx+.5+s*.72,.5,h-.1);q.add(box(.96,.03,.7,.01),W2,dx+.5,.02,h-.6);
 // penyangga kayu, obor, kristal
 for(const x of[.55,w-.55,w/2]){q.add(box(.24,2.5,.24,.04),W1,x,1.25,.12);for(const s of[-1,1])if(x+s*.5>0&&x+s*.5<w)q.add(box(.12,.8,.12,.03),W2,x+s*.3,2.14,.14,{rz:-s*.8})}q.add(box(w+.3,.26,.28,.05),W2,w/2,2.5,.14);
 for(const x of[2.2,w-2.2]){q.add(cyl(.05,.035,.5,7),W1,x,1.45,.28,{rx:.35}).add(cyl(.09,.06,.12,8),DK,x,1.68,.37).add(cyl(0,.09,.28,7),'#ff9a3a',x,1.86,.40,{em:1}).add(cyl(0,.05,.18,6),'#ffe08a',x,1.82,.44,{em:1});q.lp.push({x,y:1.85,z:.8})}
 const K=[['#58c0dd','#7a6ae0'],['#c46ae8','#58c0dd'],['#f0c43a','#c46ae8']][D.f-1];for(const[x,z,s]of[[-.05,2.2,1],[w+.05,4.6,1.1],[-.05,6.8,.9],[w+.05,1.6,.8],[4.1,.05,.8]])for(let i=0;i<4;i++)q.add(cyl(0,.1*s,(.42+i*.09)*s,5),K[i&1],x+(i-1.5)*.12,.3*s,z+(i&1)*.12,{rz:(i-1.5)*-.35,rx:.2,g:1.7})}
// ---- isi rak menurut tema ----
const BK=['#c0503e','#3f6fa8','#5a9a5a','#e0b040','#8a5aa0','#e8dcc0'];
function rakIsi(q,k,cx,y,z,w,r){const n=k==='buku'?8:k==='kain'?3:4;for(let i=0;i<n;i++){const x=cx-w/2+w/n*(i+.5),c=BK[(i+r*2)%6];
 if(k==='buku')q.add(box(w/n*.82,.24+((i*7+r)%3)*.035,.2,.012),c,x,y+.13,z,{rz:i===5?.18:0});
 else if(k==='obat')q.add(cyl(.05,.055,.16,8),['#6fc0b0','#e88a7a','#f0d070','#8ab0e0'][(i+r)%4],x,y+.08,z).add(cyl(.03,.03,.06,8),'#ffffff',x,y+.19,z);
 else if(k==='botol')q.add(cyl(.045,.05,.2,8),['#5a8a4a','#8a3f4a','#d0a040','#4a6a9a'][(i+r)%4],x,y+.1,z).add(cyl(.02,.025,.1,8),W3,x,y+.24,z);
 else if(k==='roti')q.add(r&1?box(.16,.12,.2,.05):lathe([[0,0],[.09,.02],[.1,.08],[0,.14]],10),['#d9973f','#e8b060','#c98040'][(i+r)%3],x,y+.06,z,{ry:.3});
 else if(k==='kain')q.add(cyl(.075,.075,.24,10),['#e0588e','#5a8fd0','#f0c050','#7abf8a','#b48cf0','#f08a5a'][(i+r*3)%6],x,y+.085,z,{rx:PI/2});
 else if(k==='permata')q.add(box(.13,.06,.13,.015),'#ffffff',x,y+.03,z).add(cyl(.06,0,.09,6),['#ff6a8a','#6fd8f0','#7be08a','#ffd34f'][(i+r)%4],x,y+.115,z,{em:.4}).add(cyl(.035,.06,.035,6),['#ff6a8a','#6fd8f0','#7be08a','#ffd34f'][(i+r)%4],x,y+.178,z,{em:.4});
 else if(k==='kado'){const c=['#5ab0e0','#ffd34f','#ef6f98','#7ac86a'][(i+r)%4];q.add(box(.17,.16,.17,.02),c,x,y+.08,z).add(box(.175,.165,.04,.005),'#ffffff',x,y+.08,z).add(box(.12,.05,.05,.015),'#ffffff',x,y+.18,z)}
 else if(k==='bibit')q.add(box(.15,.19,.05,.012),['#e88a3a','#5fa53e','#ea3a50','#ffd23f'][(i+r)%4],x,y+.1,z,{rx:-.15}).add(sph(.035,8),'#ffffff',x,y+.12,z+.035);
 else if(k==='pakan')q.add(i&1?box(.17,.2,.14,.04):cyl(.07,.07,.14,10),['#c98f45','#5fa0c0','#8fae5a','#d8584a'][(i+r)%4],x,y+.09,z);
 else if(k==='alat')q.add(i%2?box(.05,.22,.05,.01):box(.17,.1,.12,.02),i%2?W3:'#8f969e',x,y+.1,z).add(box(.12,.05,.06,.01),i%2?'#9aa2aa':'#6d737b',x,y+(i%2?.22:.17),z);
 else q.add(i%2?cyl(.075,.075,.17,10):box(.15,.2,.14,.03),['#d8584a','#e8b040','#5fa05a','#4f88b8'][(i+r)%4],x,y+.095,z).add(i%2?cyl(.078,.078,.05,10):box(.155,.07,.145,.01),'#fff3da',x,y+.09,z)}}
const barang=(q,cx,cz,y,i,k)=>{// benda kecil di meja kasir
 if(k==='roti'){q.add(cyl(.2,.2,.03,16),'#ffffff',cx,y+.02,cz);for(let j=0;j<4;j++)q.add(box(.13,.1,.13,.045),j&1?'#d9973f':'#e8b060',cx+Math.cos(j*1.57)*.09,y+.08,cz+Math.sin(j*1.57)*.09)}
 else if(k==='kado'||k==='bibit')pot(q,cx,y,cz,FC,.6);else if(k==='permata')q.add(box(.6,.24,.4,.03),'#d8eef6',cx,y+.12,cz,{g:1}).add(box(.62,.03,.42,.01),YL,cx,y+.01,cz).add(cyl(.05,0,.08,6),'#6fd8f0',cx-.14,y+.30,cz,{em:.4}).add(cyl(.05,0,.08,6),'#ff6a8a',cx+.12,y+.30,cz,{em:.4});
 else if(k==='kain')q.add(box(.4,.06,.3,.02),'#5a8fd0',cx,y+.03,cz).add(box(.38,.06,.28,.02),'#f0c050',cx,y+.09,cz).add(box(.36,.06,.27,.02),'#e0588e',cx,y+.15,cz);
 else if(k==='alat')q.add(box(.06,.05,.4,.01),W3,cx,y+.04,cz,{ry:.8}).add(box(.2,.1,.1,.02),'#8f969e',cx+.13,y+.06,cz+.12,{ry:.8});
 else if(i&1)q.add(box(.3,.2,.24,.03),'#8a5a34',cx,y+.1,cz).add(box(.26,.1,.05,.01),'#fff3da',cx,y+.2,cz+.09,{rx:-.5}).add(cyl(.03,.03,.05,8),YL,cx+.17,y+.12,cz);
 else q.add(lathe([[0,0],[.13,0],[.15,.16],[.12,.2],[.12,.22],[0,.22]],12),'#cfe6ea',cx,y,cz).add(cyl(.125,.125,.04,12),'#d6483c',cx,y+.23,cz)};
// ---- perabot ----
export function benda(q,it){const x=it.x,y=it.y,w=it.w||1,h=it.h||1,cx=x+w/2,cz=y+h/2,tm=q.tm,ac=tm.ac,rk=tm.rak||'buku';
 switch(it.k){
 case'bed':{q.add(box(w-.16,.26,h-.16,.05),W2,cx,.2,cz).add(box(w-.1,.95,.12,.05),W1,cx,.5,y+.08).add(box(w-.4,.12,.16,.04),W3,cx,.98,y+.08).add(box(w-.1,.42,.12,.05),W1,cx,.28,y+h-.08);q.add(box(w-.24,.2,h-.3,.07),'#fdf8ec',cx,.40,cz);q.add(box(w-.18,.14,h*.6,.05),ac,cx,.49,y+h*.66,{g:.95}).add(box(w-.16,.15,.22,.05),shade(ac,.22),cx,.50,y+h*.36);for(let i=0;i<4;i++)q.add(box(.16,.155,h*.56,.02),shade(ac,i&1?-.1:.12),cx-(w-.5)/2+i*(w-.5)/3,.492,y+h*.68,{g:1});const n=w>1.5?2:1;for(let i=0;i<n;i++)q.add(box(.58,.16,.36,.08),'#ffffff',cx+(n>1?(i-.5)*.76:0),.57,y+.40,{rx:-.2});for(const a of[-1,1])for(const e of[-1,1])q.add(box(.13,.12,.13,.03),W1,cx+a*(w/2-.13),.05,cz+e*(h/2-.12));break}
 case'chest':q.add(box(.84,.42,.6,.04),W2,cx,.23,cz).add(cyl(.3,.3,.84,14),W3,cx,.44,cz,{rz:PI/2,s:[.72,1,1]});for(const a of[-.3,.3])q.add(box(.08,.46,.63,.02),'#5c6068',cx+a,.24,cz).add(cyl(.31,.31,.08,14),'#5c6068',cx+a,.44,cz,{rz:PI/2,s:[.74,1,1]});q.add(box(.16,.18,.06,.02),YL,cx,.42,cz+.31);break;
 case'stove':q.add(box(.94,.82,.8,.05),'#4a4d55',cx,.45,cz).add(box(1.0,.07,.86,.02),'#33353b',cx,.88,cz).add(box(.56,.34,.06,.03),'#26272c',cx,.40,cz+.41).add(box(.46,.22,.07,.02),'#ff8a3a',cx,.39,cz+.415,{em:.9}).add(box(.6,.04,.05,.01),'#c4ccd4',cx,.64,cz+.44).add(cyl(.1,.1,1.75,10),'#3a3c42',cx-.25,1.75,cz-.2).add(cyl(.2,.17,.2,14),'#c8503e',cx+.18,1.01,cz+.05).add(cyl(.205,.205,.03,14),'#e0705c',cx+.18,1.12,cz+.05).add(sph(.035,6),DK,cx+.18,1.15,cz+.05).add(box(.05,.03,.2,.01),W1,cx+.18,1.05,cz+.28);q.lp.push({x:cx,y:.6,z:cz+.7,s:.6});break;
 case'table':{const L=w>1&&h>1;q.add(box(w-.24,.1,h-(h>1?.5:.24),.04),W3,cx,.70,cz).add(box(w-.5,.1,h-(h>1?.8:.4),.02),W1,cx,.62,cz);for(const a of[-1,1])for(const e of[-1,1])q.add(box(.11,.62,.11,.025),W2,cx+a*(w/2-.24),.31,cz+e*(h/2-(h>1?.38:.24)));q.add(box(w>1?.6:.5,.012,h-(h>1?.46:.2),.004),ac,cx,.757,cz,{g:1});for(const e of[-1,1])q.add(box(w>1?.6:.5,.16,.02,.008),ac,cx,.68,cz+e*(h/2-(h>1?.23:.1)));q.add(lathe([[0,0],[.07,0],[.1,.1],[.05,.2],[.07,.24],[0,.24]],12),'#5a90c0',cx,.76,cz);for(let i=0;i<5;i++)q.add(cyl(.01,.01,.2,4),'#5d9a3e',cx+Math.cos(i*1.26)*.05,1.08,cz+Math.sin(i*1.26)*.05,{rz:-Math.cos(i*1.26)*.4,rx:Math.sin(i*1.26)*.4}).add(sph(.055,8),FC[i%3],cx+Math.cos(i*1.26)*.1,1.18,cz+Math.sin(i*1.26)*.1);if(L)for(const s of[-1,1])q.add(cyl(.17,.13,.04,14),'#ffffff',cx+s*.52,.78,cz+.08).add(cyl(.06,.05,.1,10),'#ffffff',cx+s*.5,.81,cz-.24).add(box(.13,.09,.13,.045),'#d9973f',cx+s*.52,.83,cz+.08);if(h>1)for(const a of[-1,1])for(const e of[-1,1]){const X=cx+a*(w>1?.46:0),Z=cz+e*(h/2-.2);if(w<2&&a>0)continue;q.add(cyl(.2,.18,.07,14),W3,X,.42,Z);for(const c of[0,2.1,4.2])q.add(cyl(.025,.03,.4,6),W1,X+Math.cos(c)*.12,.2,Z+Math.sin(c)*.12)}break}
 case'rug':{const R=h>1&&w>1;if(R){q.add(cyl(Math.min(w,h)/2-.06,Math.min(w,h)/2-.06,.03,28),ac,cx,.015,cz,{s:[w/Math.min(w,h),1,h/Math.min(w,h)],g:1});for(const[k,c]of[[.8,'#fff0d2'],[.68,shade(ac,.15)],[.36,'#ffd98a']])q.add(cyl(k*Math.min(w,h)/2,k*Math.min(w,h)/2,.03,28),c,cx,.018+(1-k)*.012,cz,{s:[w/Math.min(w,h),1,h/Math.min(w,h)],g:1})}else{q.add(box(w-.1,.03,h-.14,.01),ac,cx,.015,cz,{g:1}).add(box(w-.34,.034,h-.38,.01),'#fff0d2',cx,.017,cz,{g:1}).add(box(w-.5,.038,h-.52,.01),shade(ac,.15),cx,.018,cz,{g:1});for(let i=0;i<8;i++)for(const s of[-1,1])q.add(box(.1,.015,.03,.004),'#fff0d2',cx+s*(w/2-.02),.012,y+.12+i*(h-.24)/7)}break}
 case'counter':{q.add(box(w-.06,.82,.6,.04),W2,cx,.42,cz).add(box(w+.08,.1,.78,.035),W3,cx,.90,cz+.02).add(box(w,.1,.66,.02),W1,cx,.06,cz);const n=Math.max(2,Math.round(w/.75));for(let i=0;i<n;i++){const X=x+w/n*(i+.5);q.add(box(w/n-.16,.5,.05,.02),i&1?shade(ac,.08):ac,X,.45,cz+.31).add(box(w/n-.3,.36,.05,.02),shade(ac,.2),X,.45,cz+.325)}for(let i=0;i<Math.min(3,w-1);i++){const X=[x+.4,x+w-.45,x+1.35][i];if(Math.abs(X-(q.nx??-9))<.5)continue;barang(q,X,cz-.05,.95,i,rk)}break}
 case'shelf':{q.add(box(.96,2.0,.1,.02),W1,cx,1.02,y+.12).add(box(.98,.08,.48,.02),W2,cx,2.02,y+.28);for(const s of[-1,1])q.add(box(.07,2.0,.46,.02),W2,cx+s*.45,1.0,y+.28);for(let r=0;r<4;r++){const Y=.1+r*.48;q.add(box(.86,.06,.42,.015),W3,cx,Y,y+.29);rakIsi(q,rk,cx,Y+.03,y+.32,.8,r+x)}q.add(box(1.0,.12,.06,.03),ac,cx,2.06,y+.52);break}
 case'pew':q.add(box(w-.1,.1,.46,.03),W3,cx,.44,cz).add(box(w-.1,.62,.09,.03),W2,cx,.68,y+.80,{rx:.08}).add(box(w-.04,.09,.15,.03),W1,cx,1.0,y+.83);for(const s of[-1,1])q.add(box(.1,.9,.62,.04),W1,cx+s*(w/2-.07),.46,cz+.06);q.add(box(w-.4,.05,.36,.02),ac,cx,.51,cz-.02);break;
 case'altar':{q.add(box(w+.5,.12,1.0,.03),'#d8cdb4',cx,.06,cz).add(box(w-.1,.8,.62,.04),'#f3ecda',cx,.52,cz).add(box(w+.06,.1,.76,.03),'#ffffff',cx,.95,cz).add(box(.8,.5,.03,.01),ac,cx,.72,cz+.38).add(box(.06,.26,.04,.01),YL,cx,.72,cz+.40).add(box(.18,.06,.04,.01),YL,cx,.76,cz+.40);for(const s of[-1,1]){for(const k of[.75,1.1])q.add(cyl(.05,.05,.26-.05*(k>1),8),'#fffdf2',cx+s*k,1.13,cz).add(cyl(0,.03,.1,6),'#ffb040',cx+s*k,1.32-.02*(k>1),cz,{em:1});pot(q,cx+s*(w/2+.0),.12,cz+.5,FC,.9)}q.lp.push({x:cx,y:1.5,z:cz+.5});
   // jendela mawar & kaca patri
   const V=(X,W,H,Y)=>{q.add(box(W+.18,H+.18,.08,.04),CR,X,Y,-.01);const C=['#d6574a','#e8b04a','#4a8ac8','#5fae6a','#8a5ac0'];for(let i=0;i<4;i++)for(let j=0;j<2;j++)q.kc.add(box(W/2-.03,H/4-.03,.04,.004),C[(i*2+j*3+(X|0))%5],X+(j-.5)*W/2,Y-H/2+H/4*(i+.5),.04,{g:1});q.sn.push(X)};V(1.4,.7,1.5,1.7);V(q.D.w-.62,.6,1.5,1.7);q.add(box(.13,1.15,.1,.02),YL,cx,2.02,.06).add(box(.62,.13,.1,.02),YL,cx,2.2,.06).add(cyl(.62,.62,.05,28),'#eadfc4',cx,2.1,-.02,{rx:PI/2});break}
 case'hay':for(const[a,Y,c,r]of[[0,0,cz,.08],[.04,.44,cz-.03,-.14]]){if(Y&&(x+y)%2)continue;q.add(box(.88,.44,.66,.09),'#dcba58',cx+a,Y+.23,c,{ry:r,j:.08});for(const s of[-.22,.22])q.add(box(.05,.46,.68,.02),'#b08a34',cx+a+s,Y+.23,c,{ry:r})}for(let i=0;i<7;i++)q.add(box(.26,.015,.03,.004),'#ecd27a',cx+rr(-.5,.5),.02,cz+rr(-.1,.5),{ry:rr(0,3),g:1});break;
 case'cal':q.add(box(.64,.8,.05,.02),'#fffdf5',cx,1.62,.04).add(box(.66,.2,.07,.02),'#d6483c',cx,1.96,.045);for(let r=0;r<4;r++)for(let i=0;i<5;i++)q.add(box(.07,.07,.02,.006),(r*5+i)%7===3?'#e8875a':'#b8c4cc',cx-.22+i*.11,1.78-r*.13,.07);for(const s of[-.16,.16])q.add(cyl(.02,.02,.1,6),DK,cx+s,2.07,.08);break;
 case'photo':q.add(box(.78,.66,.06,.03),YL,cx,1.68,.04).add(box(.64,.52,.07,.01),'#bfe0ee',cx,1.68,.045).add(box(.64,.16,.075,.005),'#7fbf66',cx,1.5,.046);for(const[a,c,s]of[[-.13,'#c8503e',1],[.1,'#4a6fa8',1],[.0,'#ffd34f',.7]])q.add(box(.12*s,.17*s,.03,.02),c,cx+a,1.60-.03*(1-s),.085).add(sph(.055*s,8),'#f1c9a0',cx+a,1.74-.09*(1-s),.09);break;
 case'board':case'sign':{const L=it.k==='board'?.94:.8;q.add(box(L+.06,.86,.06,.03),W1,cx,1.6,.04).add(box(L-.08,.72,.07,.01),it.k==='board'?'#c99a62':'#3f5f4a',cx,1.6,.045);if(it.k==='board')for(const[a,e,c,r]of[[-.24,.16,'#ffffff',.06],[.2,.14,'#ffe9a0',-.08],[-.18,-.18,'#cfe6f8',-.05],[.22,-.18,'#ffd3dc',.07]])q.add(box(.28,.26,.02,.004),c,cx+a,1.6+e,.09,{rz:r,g:1}).add(sph(.022,6),'#d6483c',cx+a,1.70+e,.105).add(box(.18,.02,.02,.002),'#8a96a0',cx+a,1.62+e,.097,{rz:r}).add(box(.18,.02,.02,.002),'#8a96a0',cx+a,1.57+e,.097,{rz:r});else for(let r=0;r<4;r++)q.add(box(.5-(r%2)*.14,.035,.02,.004),'#f4f4ec',cx-.03*(r%2),1.8-r*.13,.085);break}
 case'stairs':q.add(box(1.0,.04,1.0,.01),'#0c0b10',cx,.012,cz,{g:1});for(let i=0;i<4;i++)q.add(box(.86,.05,.2,.015),shade('#8a8078',-i*.13),cx,.05-i*.006,cz+.36-i*.22,{g:1});for(const s of[-1,1])q.add(box(.12,.8,.12,.03),W1,cx+s*.52,.4,cz+.46).add(box(.09,.09,1.0,.02),W2,cx+s*.52,.72,cz);q.add(cyl(.09,.09,.2,8),'#ffe3a0',cx-.52,.92,cz+.46,{em:1});q.lp.push({x:cx-.4,y:1,z:cz+.7,s:.7});break;
 case'wardrobe':q.add(box(.96,1.86,.6,.05),W2,cx,.98,cz).add(box(1.06,.12,.7,.04),W1,cx,1.96,cz).add(box(1.0,.12,.64,.03),W1,cx,.07,cz);for(const s of[-1,1])q.add(box(.4,1.5,.05,.02),W3,cx+s*.22,1.04,cz+.31).add(box(.26,.56,.05,.02),W2,cx+s*.22,1.36,cz+.33).add(box(.26,.5,.05,.02),W2,cx+s*.22,.68,cz+.33).add(sph(.035,8),YL,cx+s*.06,1.02,cz+.36);break;
 // perabot tambahan
 case'plant':pot(q,cx,0,cz,it.c||['#ffffff'],1.45);break;
 case'tong':barrel(q,cx,0,cz,1.25);break;
 case'peti':crate(q,cx,0,cz,.62,.15);if((x+y)&1)crate(q,cx+.03,.63,cz,.44,-.3);break;
 case'karung':sak(q,cx-.2,0,cz);sak(q,cx+.22,0,cz+.1,'#f0e3c8');break;
 case'lampu':q.add(cyl(.2,.24,.07,14),W1,cx,.04,cz).add(cyl(.03,.035,1.4,8),W1,cx,.74,cz).add(cyl(.15,.29,.34,14),'#ffe9b8',cx,1.55,cz,{em:.8}).add(cyl(.295,.295,.03,14),ac,cx,1.39,cz);q.lp.push({x:cx,y:1.4,z:cz+.2});break;
 case'dapur':{q.add(box(w-.04,.82,.62,.04),'#f4ead4',cx,.42,y+.36).add(box(w+.02,.09,.72,.03),'#8f9aa0',cx,.87,y+.38);const n=Math.max(2,w*2);for(let i=0;i<n;i++)q.add(box(w/n-.07,.58,.04,.02),ac,x+w/n*(i+.5),.44,y+.68).add(sph(.028,6),YL,x+w/n*(i+.5)+.12,.6,y+.71);q.add(box(.5,.05,.38,.02),'#5f6a72',x+.45,.90,y+.38).add(cyl(.02,.02,.24,6),'#c4ccd4',x+.45,1.02,y+.14).add(box(.03,.03,.18,.01),'#c4ccd4',x+.45,1.13,y+.21).add(box(w-.15,.07,.24,.02),W3,cx,1.66,.14);for(let i=0;i<w*3;i++)q.add(i%3?cyl(.06,.05,.12,10):cyl(.1,.1,.02,12),['#ffffff','#5a90c0','#d8584a'][i%3],x+.25+i*.3,i%3?1.76:1.80,.15,i%3?{}:{rx:PI/2});if(w>1)q.add(cyl(.16,.14,.03,14),'#ffffff',x+1.35,.93,y+.38).add(sph(.07,8),'#d6483c',x+1.3,1.0,y+.4).add(sph(.07,8),'#8fbf4a',x+1.42,1.0,y+.35);break}
 case'perapian':{const S=['#a89c90','#968b80','#b8aca0'];q.add(box(w-.1,1.2,.5,.04),S[1],cx,.6,y+.2);for(let r=0;r<5;r++)for(let i=0;i<4;i++)if(r===4||i===0||i===3)q.add(box(.24*w,.22,.12,.04),pick(S),cx-(w-.24*w)/2+i*(w-.24*w)/3,.13+r*.24,y+.48,{j:.08});q.add(box(w*.52,.82,.1,.02),'#1f1a1c',cx,.45,y+.45).add(box(w+.08,.12,.74,.03),W2,cx,1.28,y+.32).add(box(w*.6,1.3,.3,.04),S[0],cx,1.98,y+.1);for(const s of[-1,1])q.add(cyl(.05,.05,.4*w,8),W2,cx,.13,y+.5+s*.05,{rz:PI/2,ry:s*.3});for(const[a,s]of[[-.1,.8],[.08,1],[0,1.25]])q.add(cyl(0,.09*s,.34*s,7),a?'#ff8a3a':'#ffd060',cx+a*w,.26+.05*s,y+.5,{em:1});q.add(cyl(.05,.05,.16,8),'#fffdf2',cx-.3*w,1.42,y+.36).add(box(.2,.24,.05,.02),YL,cx+.24*w,1.46,y+.3).add(box(.15,.19,.06,.01),'#bfe0ee',cx+.24*w,1.46,y+.305);q.lp.push({x:cx,y:.6,z:y+1.1,s:1.2});break}
 case'oven':{const S=['#c2643f','#b45a38','#cf7048'];q.add(box(w-.1,1.5,.74,.06),S[1],cx,.75,y+.4);for(let r=0;r<6;r++)for(let i=0;i<4;i++)q.add(box((w-.1)/4-.02,.22,.06,.02),pick(S),cx-(w-.1)/2+(w-.1)/4*(i+.5),.14+r*.245,y+.78,{j:.08});q.add(cyl(.36,.36,.1,18),'#ece4d4',cx,.80,y+.79,{rx:PI/2}).add(box(.72,.42,.1,.02),'#ece4d4',cx,.6,y+.79).add(cyl(.28,.28,.12,16),'#ff8a3a',cx,.80,y+.80,{rx:PI/2,em:1}).add(box(.56,.36,.12,.01),'#ff7a2a',cx,.62,y+.80,{em:.9}).add(box(w-.4,1.1,.4,.04),S[0],cx,2.0,y+.22);q.lp.push({x:cx,y:.8,z:y+1.3,s:1});break}
 case'tungku':{q.add(box(w-.06,.7,.8,.06),'#6f6a66',cx,.35,cz).add(box(w-.3,.1,.56,.02),'#2a2224',cx,.70,cz);for(let i=0;i<10;i++)q.add(box(.15,.1,.15,.03),i%2?'#ff7a2a':'#ffb93a',cx-w/2+.3+(i%5)*(w-.6)/4,.76,cz-.12+(i/5|0)*.24,{em:1});q.add(cyl(.32,.62*w*.72,.62,4),'#5c5a5e',cx,1.72,cz-.05,{ry:PI/4}).add(box(.42,1.0,.42,.03),'#6f6a66',cx,2.4,cz-.1);q.lp.push({x:cx,y:1.0,z:cz+.7,s:1.2});break}
 case'landasan':q.add(cyl(.24,.29,.42,12),W1,cx,.21,cz).add(box(.62,.16,.26,.03),'#5a616b',cx,.56,cz).add(box(.3,.12,.18,.03),'#4c525b',cx,.45,cz).add(cyl(0,.1,.28,8),'#5a616b',cx-.44,.57,cz,{rz:PI/2}).add(box(.05,.05,.42,.01),W3,cx+.1,.67,cz,{ry:.7}).add(box(.17,.11,.11,.02),'#9aa2aa',cx-.05,.69,cz-.12,{ry:.7});break;
 case'alatdinding':q.add(box(w-.1,.08,.06,.02),W1,cx,2.1,.05);for(let i=0;i<w*3;i++){const X=x+.2+i*.33;q.add(box(.04,.62,.04,.01),W3,X,1.74,.09).add([box(.2,.08,.05,.015),box(.13,.2,.04,.02),box(.22,.05,.05,.01)][i%3],'#9aa2aa',X,1.44,.1)}break;
 case'manekin':q.add(cyl(.2,.22,.05,14),W1,cx,.03,cz).add(cyl(.025,.025,.6,6),W1,cx,.33,cz).add(cyl(.13,.36,.62,14),it.c||'#e0588e',cx,.78,cz).add(box(.3,.4,.2,.08),it.c||'#e0588e',cx,1.22,cz).add(box(.34,.07,.22,.02),YL,cx,1.06,cz).add(sph(.1,10),'#f2dcc6',cx,1.55,cz).add(cyl(.045,.045,.1,8),'#f2dcc6',cx,1.45,cz);for(const s of[-1,1])q.add(box(.1,.3,.12,.045),it.c||'#e0588e',cx+s*.2,1.24,cz,{rz:s*.35});break;
 case'rakbaju':q.add(cyl(.025,.025,w-.15,8),DK,cx,1.6,cz,{rz:PI/2});for(const s of[-1,1])q.add(cyl(.03,.03,1.6,8),DK,cx+s*(w/2-.1),.8,cz).add(box(.06,.06,.6,.02),DK,cx+s*(w/2-.1),.04,cz);for(let i=0;i<w*4;i++)q.add(box(.13,.62+(i%3)*.12,.4,.04),['#e0588e','#5a8fd0','#f0c050','#7abf8a','#b48cf0','#f08a5a','#ffffff'][i%7],x+.22+i*(w-.44)/(w*4-1),1.2-(i%3)*.06,cz,{j:.05});break;
 case'cermin':q.add(box(.72,1.7,.08,.04),YL,cx,1.0,y+.12,{rx:-.05}).add(box(.58,1.54,.09,.02),'#cfe8f0',cx,1.0,y+.125,{rx:-.05,g:1.05}).add(box(.08,.9,.02,.005),'#ffffff',cx-.12,1.2,y+.19,{rz:-.3,g:1});break;
 case'etalase':q.add(box(w-.08,.5,h*.72,.04),W2,cx,.27,cz).add(box(w-.04,.06,h*.76,.02),YL,cx,.54,cz).add(box(w-.12,.3,h*.68,.03),'#dcf0f6',cx,.72,cz,{g:1.02});rakIsi(q,rk,cx,.88,cz,w-.3,x);break;
 case'periksa':q.add(box(w-.16,.12,h-.3,.05),'#ffffff',cx,.66,cz).add(box(w-.2,.5,h-.4,.03),'#bcd8d2',cx,.34,cz).add(box(.5,.12,.34,.06),'#cfe8ff',cx,.77,y+.36);break;
 case'mejatulis':q.add(box(w-.1,.08,.62,.03),W3,cx,.76,cz).add(box(.5,.68,.54,.03),W2,x+.34,.37,cz).add(box(.08,.7,.5,.02),W2,x+w-.14,.36,cz).add(box(.36,.02,.26,.004),'#ffffff',cx,.81,cz+.06,{ry:.1}).add(box(.2,.12,.16,.02),ac,x+.3,.86,cz-.1).add(cyl(.05,.05,.1,8),'#4a6a9a',x+w-.3,.85,cz-.12).add(cyl(.01,.01,.24,4),'#ffffff',x+w-.28,.98,cz-.12,{rz:-.3});break;
 case'globe':q.add(cyl(.16,.2,.06,12),W1,cx,.03,cz).add(cyl(.04,.04,.6,8),W1,cx,.33,cz).add(sph(.3,16),'#4f9fd0',cx,.92,cz).add(tor(.34,.02,TAU,20),YL,cx,.92,cz,{rz:.4});for(let i=0;i<5;i++)q.add(lump(1,1,.3,i),'#7fbf66',cx+Math.sin(i*1.4)*.22,.92+Math.cos(i*2.1)*.16,cz+Math.abs(Math.cos(i*1.4))*.22,{s:[.11,.08,.07]});break;
 case'peta':q.add(box(w-.08,.98,.05,.02),W1,cx,1.66,.03).add(box(w-.2,.86,.06,.01),'#7fc4de',cx,1.66,.035,{g:1});for(const[a,e,s]of[[-.3,.12,.3],[.12,-.1,.22],[.36,.2,.15],[-.1,-.28,.13]])q.add(lump(1,1,.3,s*30|0),'#e2d08a',cx+a*w*.8,1.66+e,.07,{s:[s*w*.55,s*.7,.02]});for(let i=0;i<6;i++)q.add(box(.05,.025,.02,.004),'#d6483c',cx-.16*w+i*.07*w,1.72-i*.05,.1,{rz:-.5});break;
 case'jangkar':q.add(box(.1,.95,.1,.03),'#4a5866',cx,.62,cz,{rz:.2}).add(tor(.3,.06,PI,14),'#4a5866',cx+.07,.36,cz,{rz:PI+.2}).add(box(.5,.09,.09,.03),'#4a5866',cx-.06,.95,cz,{rz:.2}).add(tor(.09,.03,TAU,12),'#4a5866',cx-.1,1.18,cz);for(let i=0;i<3;i++)q.add(tor(.2,.045,TAU,14),'#d9bd86',cx+.28,.05+i*.08,cz+.2,{rx:PI/2});break;
 case'orgel':q.add(box(w-.1,1.0,.6,.04),W2,cx,.5,y+.36).add(box(w-.2,.06,.3,.02),'#ffffff',cx,.86,y+.72).add(box(w-.1,.14,.74,.03),W1,cx,1.04,y+.34);for(let i=0;i<w*5;i++){const u=Math.abs(i-(w*5-1)/2)/(w*2.5);q.add(cyl(.065,.065,.7+u*.65,8),YL,x+.16+i*(w-.32)/(w*5-1),1.45+u*.32,y+.2)}break;
 case'mimbar':q.add(box(.6,.95,.5,.04),W2,cx,.5,cz).add(box(.7,.07,.56,.02),W3,cx,1.02,cz+.02,{rx:.25}).add(box(.4,.05,.3,.01),'#ffffff',cx,1.08,cz+.02,{rx:.25});break;
 case'sekat':{// sekat kandang di dinding belakang
   for(let i=0;i<=w;i++)q.add(box(.13,1.25,.13,.03),'#fbf6ea',x+i,.62,y+.95);for(const Y of[.45,.8,1.12])q.add(box(w,.12,.07,.02),'#fbf6ea',cx,Y,y+.95);for(let i=0;i<w*5;i++)q.add(box(.34,.02,.035,.004),'#e8cc72',rr(x+.1,x+w-.1),.02,rr(y+.1,y+.8),{ry:rr(0,3),g:1});break}
 case'bak':q.add(box(w-.1,.34,.56,.05),W2,cx,.2,cz).add(box(w-.26,.08,.4,.02),it.c||'#5fb8dc',cx,.36,cz);for(const s of[-1,1])q.add(box(.1,.42,.62,.03),W1,cx+s*(w/2-.1),.22,cz);break;
 case'kandangk':q.add(box(.86,.1,.7,.03),W1,cx,.45,cz).add(box(.9,.06,.74,.02),W1,cx,1.2,cz).add(box(.7,.4,.5,.03),W2,cx,.2,cz);for(let i=0;i<8;i++)for(const s of[-1,1])q.add(cyl(.015,.015,.72,5),'#d0d6dc',cx-.4+i*.114,.84,cz+s*.33);{const c=it.c||'#ffffff';q.add(box(.24,.2,.3,.08),c,cx,.62,cz).add(box(.18,.18,.17,.06),c,cx,.76,cz+.16);for(const s of[-1,1])q.add(it.c?box(.07,.09,.03,.01):box(.05,.2,.04,.02),it.c?c:'#ffd3dc',cx+s*.05,.9,cz+.14).add(sph(.018,6),DK,cx+s*.05,.78,cz+.25)}break;
 case'akuarium':q.add(box(w-.1,.55,.5,.03),W2,cx,.28,cz).add(box(w-.14,.56,.44,.03),'#7fd0ea',cx,.86,cz,{g:1.0,em:.25}).add(box(w-.1,.06,.5,.02),W1,cx,1.16,cz);for(let i=0;i<w*2+1;i++)q.add(sph(1,8),['#ff8a3a','#ffd34f','#ff6a8a'][i%3],x+.28+i*.3,.78+(i%3)*.12,cz+.235,{s:[.08,.05,.02]}).add(cyl(0,.05,.07,3),['#ff8a3a','#ffd34f','#ff6a8a'][i%3],x+.19+i*.3,.78+(i%3)*.12,cz+.235,{rz:-PI/2,s:[1,1,.3]});break;
 case'kuda2':for(const s of[-1,1])q.add(box(.06,1.5,.06,.015),W2,cx+s*.24,.74,cz+.1,{rz:s*.12});q.add(box(.06,1.45,.06,.015),W2,cx,.7,cz-.2,{rx:.22}).add(box(.86,.7,.05,.015),'#ffffff',cx,1.12,cz+.16,{rx:-.1}).add(box(.76,.3,.03,.004),'#7cc6f2',cx,1.27,cz+.18,{rx:-.1}).add(box(.76,.26,.03,.004),'#7fbf5a',cx,.97,cz+.21,{rx:-.1}).add(sph(.08,8),'#ffb03a',cx+.2,1.3,cz+.2).add(box(.7,.05,.14,.015),W3,cx,.75,cz+.2);break;
 case'lukisan':q.add(box(.8,.66,.06,.03),W1,cx,1.72,.04).add(box(.66,.52,.07,.01),it.c||'#ffd98a',cx,1.72,.045).add(lump(1,1,.3,x),'#e0588e',cx-.1,1.7,.09,{s:[.14,.12,.02]}).add(lump(1,1,.3,x+2),'#4aa6d8',cx+.12,1.78,.09,{s:[.12,.1,.02]});break;
 case'kayubakar':for(let r=0;r<3;r++)for(let k=0;k<4-r;k++)q.add(cyl(.11,.11,.6,8),W2,x+.17+k*.22+r*.11,.12+r*.19,cz,{rx:PI/2,j:.12}).add(cyl(.085,.085,.62,8),'#e8c792',x+.17+k*.22+r*.11,.12+r*.19,cz,{rx:PI/2});break;
 case'rajut':q.add(cyl(.28,.22,.26,14),W3,cx,.14,cz);for(let i=0;i<4;i++)q.add(sph(.11,10),['#f07a9a','#7ab8e0','#ffd34f','#b48cf0'][i],cx+Math.cos(i*1.57)*.12,.3,cz+Math.sin(i*1.57)*.12);q.add(cyl(.012,.012,.5,4),YL,cx+.05,.45,cz,{rz:.5});break;
 case'goyang':q.add(box(.6,.08,.56,.03),W3,cx,.42,cz).add(box(.6,.75,.08,.03),W3,cx,.82,cz-.27,{rx:-.15}).add(box(.5,.09,.46,.04),ac,cx,.48,cz);for(const s of[-1,1])q.add(box(.06,.06,.9,.02),W1,cx+s*.26,.05,cz).add(box(.05,.36,.05,.01),W1,cx+s*.26,.23,cz+.2).add(box(.05,.36,.05,.01),W1,cx+s*.26,.23,cz-.2).add(box(.07,.05,.5,.02),W1,cx+s*.31,.66,cz);break;
 case'jam':q.add(box(.6,1.9,.4,.05),W2,cx,.97,y+.24).add(box(.7,.14,.5,.04),W1,cx,1.98,y+.25).add(cyl(.21,.21,.05,20),'#fff8e6',cx,1.62,y+.45,{rx:PI/2}).add(box(.025,.15,.02,.004),DK,cx,1.67,y+.485).add(box(.11,.025,.02,.004),DK,cx+.05,1.62,y+.485).add(box(.34,.8,.04,.01),'#3a2a22',cx,.86,y+.45).add(cyl(.02,.02,.5,6),YL,cx,.95,y+.48).add(cyl(.09,.09,.03,14),YL,cx,.68,y+.48,{rx:PI/2});break;
 default:DN.perabot(q,it,cx,cz,ac);
 }}
// ---- batu tambang ----
export function batu(g,it){const q=new Bd().bare(),cx=it.x+.5,cz=it.y+.5,k=it.slot||0,C=P('#8b857e',.08);q.add(lump(1,LOWQ?1:2,.2,k),pick(C),0,.26,0,{s:[.42,.34,.36],ry:k,g:.7}).add(lump(1,1,.2,k+2),pick(C),.24,.15,.16,{s:[.2,.18,.18]}).add(lump(1,1,.2,k+4),pick(C),-.26,.12,.14,{s:[.16,.14,.15]});for(let i=0;i<3;i++)q.add(box(.2,.02,.02,.004),'#4a4642',rr(-.15,.15),.34+rnd()*.1,.27,{rz:rr(-1,1)});const m=q.mesh(VC),s=new THREE.Group();s.position.set(cx,0,cz);s.add(m);g.add(s);it.grp=s;it.rock={material:null};it.fl=[]}
// ---- rampungkan ----
export function selesai(g,q){DN.akhiri(g,q);const m=q.mesh(VC);g.add(m);if(q.kc.a.length){const k=new THREE.Mesh(q.kc.geo(),HARI);g.add(k)}
 if(q.sn.length){const V=[];for(const x of q.sn){const a=[x-.5,.03,.55],b=[x+.5,.03,.55],c=[x+1.35,.03,2.6],d=[x+.2,.03,2.6];V.push(...a,...c,...b,...a,...d,...c)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));const s=new THREE.Mesh(G,SINAR);s.renderOrder=3;g.add(s)}g.userData.lp=q.lp}
const cH=new THREE.Color(),K0=[[0,'#1c2a52'],[4.8,'#22305e'],[6.2,'#f0b8a0'],[8,'#ffffff'],[16,'#fff6e0'],[17.6,'#ffc890'],[18.8,'#8a6a9a'],[20,'#26305c'],[24,'#1c2a52']],c1=new THREE.Color();
export function waktu(h,basah){let i=0;while(i<K0.length-2&&h>=K0[i+1][0])i++;const a=K0[i],b=K0[i+1],u=Math.min(1,(h-a[0])/(b[0]-a[0]));HARI.color.copy(cH.set(a[1])).lerp(c1.set(b[1]),u);if(basah)HARI.color.multiplyScalar(.72);const s=Math.max(0,Math.min(1,(h-6.5)/1.5,(18-h)/1.5));SINAR.opacity=basah?.02:.15*s;const mlm=1-Math.max(0,Math.min(1,(h-5.2)/1.6,(19.2-h)/1.6));DN.warnaDesa(HARI.color,mlm);return mlm}
// ---- perabot tambahan per ruangan (petaknya ikut padat) ----
const p=(k,x,y,w=1,h=1,o={})=>({k,x,y,w,h,...o});
const X={
 'Rumah Kakek':[p('dapur',7,0,2),p('plant',9,6,1,1,{c:FC}),p('lampu',0,3),p('tong',9,0),p('jam',0,0)],
 Toko:[p('tong',0,5),p('peti',8,5),p('karung',8,4),p('plant',0,0),p('peti',8,0)],
 Klinik:[p('lampu',0,0),p('mejatulis',5,3,2),p('plant',0,4,1,1,{c:FC}),p('cermin',4,0)],
 Penginapan:[p('perapian',3,0,2),p('plant',8,5,1,1,{c:FC}),p('lampu',0,5),p('tong',8,0),p('jam',0,0)],
 'Toko Roti':[p('oven',2,0,2),p('karung',6,4),p('plant',0,4,1,1,{c:FC})],
 'Pandai Besi':[p('alatdinding',2,0,2),p('landasan',6,4),p('tong',0,4),p('peti',7,0),p('kayubakar',0,0)],
 Butik:[p('rakbaju',2,0,2),p('cermin',5,0),p('manekin',0,4,1,1,{c:'#5a8fd0'}),p('manekin',7,4),p('manekin',7,0,1,1,{c:'#f0c050'})],
 Gereja:[p('orgel',6,0,2),p('mimbar',2,2),p('lampu',0,2),p('lampu',8,2),p('plant',0,0),p('plant',8,0)],
 Kandang:[p('alatdinding',2,0,2),p('bak',6,4,2,1),p('tong',0,0)],
 Gudang:[p('alatdinding',3,0,2),p('peti',0,3),p('tong',5,3),p('karung',5,0)],
 'Rumah Ranch':[p('perapian',3,0,2),p('dapur',7,0,2),p('plant',8,5,1,1,{c:FC}),p('jam',0,0),p('lampu',0,5)],
 Lumbung:[p('sekat',0,0,1),p('alatdinding',5,0,2),p('bak',0,4,2,1,{c:'#e2c468'}),p('tong',8,4),p('peti',8,0)],
 'Penginapan Kota':[p('plant',8,5,1,1,{c:FC}),p('lampu',0,0),p('jam',4,0),p('plant',0,3)],
 'Pasar Kota':[p('peti',7,4),p('tong',7,3),p('karung',2,4),p('peti',7,0),p('karung',0,0)],
 'Toko Perhiasan':[p('etalase',0,4),p('etalase',6,4),p('plant',0,0),p('plant',6,0),p('cermin',2,0)],
 'Toko Hadiah':[p('plant',0,4,1,1,{c:FC}),p('plant',0,0,1,1,{c:['#c070e0','#ffffff']}),p('plant',6,0,1,1,{c:['#ff9a4f','#ffd34f']}),p('etalase',1,4)],
 'Butik Kota':[p('rakbaju',2,0,3),p('cermin',7,0),p('manekin',0,4,1,1,{c:'#8f3f58'}),p('manekin',7,4,1,1,{c:'#5a8fd0'}),p('lampu',0,0)],
 'Toko Bibit':[p('plant',0,4,1,1,{c:FC}),p('plant',7,4,1,1,{c:['#ff9a4f','#ffd34f']}),p('karung',7,0),p('karung',0,0),p('plant',1,4,1,1,{c:['#c070e0','#ffffff']})],
 'Toko Hewan':[p('kandangk',0,4),p('kandangk',1,4,1,1,{c:'#e8a050'}),p('kandangk',7,4,1,1,{c:'#8a8f98'}),p('akuarium',4,0,2),p('karung',7,0)],
 'Agen Kapal':[p('peta',4,0,2),p('globe',0,4),p('jangkar',0,0),p('plant',7,0),p('shelf',7,0)].filter(q=>q.k!=='plant'),
 'Stasiun Pelabuhan':[p('peta',2,0,2),p('jangkar',8,0),p('lampu',0,0),p('globe',3,4)],
 'Gubuk Pantai':[p('tong',5,3),p('jangkar',3,0),p('peti',0,0),p('lampu',5,0)]};
export const tambah=R=>{for(const k in X)if(R[k]){const D=R[k],pakai=new Set();for(const i of D.it)if(i.k!=='rug')for(let b=0;b<(i.h||1);b++)for(let a=0;a<(i.w||1);a++)pakai.add(i.x+a+','+(i.y+b));D.it.push(...X[k].filter(i=>{for(let b=0;b<i.h;b++)for(let a=0;a<i.w;a++)if(pakai.has(i.x+a+','+(i.y+b)))return console.warn('ruang tabrakan',k,i.k,i.x,i.y),0;return 1}))}};
const HX={44:[p('mejatulis',0,0,2),p('peta',2,0,1),p('plant',5,3)],45:[p('perapian',0,0,2),p('rajut',5,3),p('plant',5,0,1,1,{c:FC}),p('goyang',0,3)],64:[p('kuda2',5,3),p('lukisan',0,0),p('lukisan',2,0,1,1,{c:'#bfe0ee'}),p('lukisan',4,0,1,1,{c:'#ffd3dc'})],63:[p('dapur',0,0,2),p('karung',6,3),p('plant',4,0,1,1,{c:FC})],28:[p('perapian',0,0,2),p('kayubakar',5,3),p('tong',5,0)],91:[p('akuarium',0,0,2),p('jangkar',5,3),p('tong',5,0)],97:[p('dapur',0,0,2),p('hay',6,3),p('plant',0,3,1,1,{c:FC})],70:[p('jam',0,0),p('perapian',3,0,1),p('plant',0,5,1,1,{c:FC}),p('hay',8,5),p('lampu',8,3),p('dapur',5,0,1)],35:[p('jam',0,0),p('perapian',3,0,1),p('plant',0,5,1,1,{c:FC}),p('mejatulis',7,5,2),p('lampu',8,3),p('dapur',5,0,1)]};
export function warga(D,b){const pakai=new Set();for(const i of D.it)if(i.k!=='rug')for(let y=0;y<(i.h||1);y++)for(let a=0;a<(i.w||1);a++)pakai.add(i.x+a+','+(i.y+y));for(const i of HX[b.ox??b.x]||[p('perapian',0,0,2),p('plant',D.w-1,D.h-2,1,1,{c:FC})]){let ok=i.x+i.w<=D.w;for(let y=0;y<i.h;y++)for(let a=0;a<i.w;a++)if(pakai.has(i.x+a+','+(i.y+y)))ok=0;if(ok)D.it.push(i);else console.warn('ruang warga tabrakan',b.ox??b.x,i.k,i.x,i.y)}return D}
