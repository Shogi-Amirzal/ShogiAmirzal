// GASPOL! kendaraan jalanan. Ukuran memakai satu skala manusia (HS), jadi truk > angkot > odong-odong > bajaj > gerobak > becak > motor > gokart
import {THREE,TAU,clamp,lerp,LOWQ,KP,SGN,Bd,box,cyl,sph,cap,tor,lathe,tube} from './engine.js';
const PI=Math.PI,cone=(r,h,n=12)=>cyl(0,r,h,n),CR={sw:1,g:1},GD={sw:1,g:1},MT={lf:1,g:.8};
function text(t,w,h,o={}){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.fillStyle=o.bg||'#1d1a24';g.fillRect(0,0,w,h);if(o.b){g.strokeStyle=o.b;g.lineWidth=8;g.strokeRect(6,6,w-12,h-12)}g.textAlign='center';g.textBaseline='middle';const L=t.split('\n');L.forEach((s,i)=>{let z=o.z||60;do{g.font=`${o.i?'italic ':''}800 ${z}px "Baloo 2",system-ui,sans-serif`;z-=2}while(g.measureText(s).width>w-36&&z>10);const y=h*(i+.55)/L.length;if(o.s){g.lineJoin='round';g.lineWidth=10;g.strokeStyle=o.s;g.strokeText(s,w/2,y)}g.fillStyle=o.c||'#fff';g.fillText(s,w/2,y)});const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;return SGN({map:T,emissive:'#fff',emissiveMap:T,emissiveIntensity:.25})}
const M=(b,mat=KP)=>{const m=new THREE.Mesh(b.geo(),mat);m.castShadow=m.receiveShadow=true;return m};
const plate=(t,w,h,x,y,z,ry,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),text(t,Math.round(w*560),Math.round(h*560),o));m.position.set(x,y,z);m.rotation.y=ry;return m};
// =============== BANG JAJA: bajaj jet ===============
export function bajaj(loft){const O='#f04e00',K='#211d2b',W='#fff3dc',G=new THREE.Group(),b=new Bd(),hw=.80;
 // bak bawah, moncong, spatbor
 b.add(loft([[-1.32,.70,.40,1.02],[-1.15,.80,.32,1.10],[-.3,.82,.30,1.08],[.45,.80,.30,1.06],[.85,.66,.34,1.10],[1.08,.52,.42,1.12]],4.2),O,0,0,0,{g:.62});
 b.add(loft([[.72,.60,.50,1.14],[1.05,.50,.58,1.20],[1.32,.36,.68,1.16],[1.46,.20,.78,1.04],[1.50,.04,.88,.94]],2.7),O,0,0,0,{g:.75});
 b.add(loft([[-1.30,.72,.62,.74],[-.3,.845,.60,.75],[.45,.825,.60,.75],[.86,.69,.62,.77]],5),W,0,0,0);
 b.add(loft([[-1.36,.62,.26,.42],[0,.74,.24,.38],[.85,.50,.28,.42]],4),K,0,0,0,MT);
 // spatbor roda depan + garpu
 b.add(tor(.47,.07,PI*.86,LOWQ?12:22),O,0,.43,1.20,{ry:PI/2,s:[1,1,2.2],rx:0});for(const s of[-1,1]){b.add(tube([[s*.19,.42,1.20],[s*.20,.72,1.14],[s*.16,.98,1.05]],.035,10,8),'#dfe5f2',0,0,0,CR);
  // spatbor belakang
  b.add(tor(.55,.09,PI*.9,LOWQ?12:22),O,s*.93,.48,-.80,{ry:PI/2,s:[1,1,2.1]});b.add(tor(.61,.032,PI*.9,LOWQ?12:22),W,s*.93,.48,-.80,{ry:PI/2,s:[1,1,2.5]});
  // tiang kaca & tiang atap
  b.add(tube([[s*.63,1.06,.86],[s*.67,1.55,.74],[s*.70,2.02,.58]],.042,10,8),K,0,0,0,{lf:.4});b.add(tube([[s*.76,1.04,-.42],[s*.75,2.02,-.42]],.038,4,8),K,0,0,0,{lf:.4});b.add(tube([[s*.72,1.04,-1.22],[s*.70,2.02,-1.14]],.05,4,8),K,0,0,0,{lf:.4});
  // lampu sein, spion
  b.add(sph(.07,12),'#ffb52e',s*.47,.98,1.20,{em:.5,g:1});b.add(tube([[s*.66,1.38,.72],[s*.90,1.46,.78]],.018,4,6),'#dfe5f2',0,0,0,CR);b.add(sph(.115,14),K,s*.96,1.48,.78,{s:[1,1.2,.5],lf:.4});b.add(sph(.10,14),'#bfe6ff',s*.96,1.48,.755,{s:[1,1.2,.5],sw:1});
  // api tempel di samping: strip berundak
  for(let i=0;i<5;i++)b.add(cone(.085-i*.006,.36-i*.02,4),i%2?'#ffd23f':'#e8251c',s*(.832),.93-(i%2)*.05,.42-i*.21,{rx:-PI/2-.12,s:[.22,1,1],g:1})}
 // lampu depan besar
 b.add(cyl(.215,.18,.14,24),'#e8edf8',0,1.03,1.44,{rx:PI/2,...CR});b.add(sph(.175,20),'#fff6cf',0,1.03,1.49,{s:[1,1,.42],em:.7,g:1});b.add(tor(.205,.022,TAU,24),'#ffcf3f',0,1.03,1.51,GD);b.add(tube([[-.44,.52,1.42],[0,.46,1.66],[.44,.52,1.42]],.045,14,8),'#e8edf8',0,0,0,CR);
 // atap terpal + rangka jendela belakang
 b.add(loft([[-1.36,.62,2.00,2.10],[-1.22,.82,1.98,2.20],[-.4,.89,2.00,2.27],[.4,.87,2.00,2.24],[.76,.76,2.00,2.14],[.88,.56,2.01,2.07]],4.5),K,0,0,0,{lf:.95,g:.8});b.add(loft([[-1.33,.72,1.965,2.02],[-.4,.915,1.965,2.02],[.4,.895,1.965,2.02],[.86,.70,1.965,2.02]],5),O,0,0,0);
 for(const z of[-1.0,-.55,-.1,.35])b.add(box(1.62,.02,.05,.008),'#443d55',0,2.235-Math.abs(z+.35)*.05,z,{lf:1});
 b.add(box(1.38,.34,.08,.04),'#17141d',0,1.18,-1.08,{lf:1});b.add(box(1.34,.16,.62,.05),'#8f1f2c',0,.78,-.12,{lf:.5});b.add(box(1.34,.62,.14,.06),'#8f1f2c',0,.92,-.46,{lf:.5,rx:-.08});b.add(box(1.30,.10,.10,.03),K,0,1.06,.72,{lf:.6});
 // mesin jet
 b.add(lathe([[.30,-.42],[.43,-.36],[.475,-.1],[.46,.22],[.40,.40],[.44,.44],[.44,.50],[.355,.50],[.33,.20],[.30,.1]],LOWQ?20:34),'#dce2ef',0,.80,-1.52,{rx:-PI/2,...CR});b.add(tor(.455,.035,TAU,30),'#ff3b2e',0,.80,-1.42);b.add(cyl(.34,.34,.04,24),'#2a0d06',0,.80,-1.74,{rx:PI/2,...MT});for(let i=0;i<10;i++){const a=i/10*TAU;b.add(box(.07,.27,.02,.006),'#aab2c6',Math.cos(a)*.18,.80+Math.sin(a)*.18,-1.80,{rz:a+PI/2,ry:0,...CR})}b.add(cone(.10,.2,16),'#ffcf3f',0,.80,-1.86,{rx:-PI/2,...GD});b.add(tor(.28,.03,TAU,26),'#ff7a1c',0,.80,-1.79,{em:.8,g:1});
 for(const s of[-1,1]){b.add(tube([[s*.42,.95,-1.12],[s*.60,1.0,-1.38],[s*.62,1.18,-1.60]],.055,10,9),'#e8edf8',0,0,0,CR);b.add(cyl(.10,.065,.2,14),'#eef2fb',s*.62,1.27,-1.66,{rx:-.6,...CR});b.add(sph(.075,12),'#ff2b2b',s*.66,.72,-1.33,{em:.6,g:1,s:[1,1.5,.6]})}
 // ayam di jendela belakang
 {const x=.44,y=1.50,z=-1.10;b.add(sph(.15,16),'#fffaf0',x,y,z,{lf:.7,s:[1,1.15,.95]});b.add(sph(.10,14),'#fffaf0',x,y+.20,z-.04,{lf:.7});b.add(cone(.035,.10,6),'#ffab2e',x,y+.19,z-.16,{rx:-PI/2});for(let i=0;i<3;i++)b.add(sph(.032,8),'#e8251c',x,y+.30-(i===1?0:.012),z-.075+i*.035);b.add(sph(.03,8),'#e8251c',x,y+.12,z-.13);for(const s of[-1,1]){b.add(sph(.03,10),'#fff',x+s*.055,y+.225,z-.105,{g:1});b.add(sph(.015,8),'#111',x+s*.06,y+.225,z-.131,{g:1})}}
 // stang di dalam kabin, setinggi tangan sopir
 b.add(cyl(.045,.06,.5,12),'#e8edf8',0,.72,.62,{rx:-.25,...CR});for(const s of[-1,1]){b.add(tube([[0,.95,.56],[s*.16,.96,.54],[s*.30,.93,.48],[s*.42,.92,.43]],.028,12,8),'#e8edf8',0,0,0,CR);b.add(cyl(.038,.038,.14,12),K,s*.40,.925,.44,{rz:PI/2,ry:s*.3,lf:1})}
 G.add(M(b));
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.26,.92),new THREE.MeshStandardMaterial({color:'#bfe9ff',transparent:true,opacity:.05,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false,envMap:KP.envMap}));gl.position.set(0,1.52,.73);gl.rotation.x=-.30;gl.renderOrder=4;G.add(gl);
 G.add(plate('AWAS\nREM MENDADAK',.92,.34,-.0,1.86-.31+.02,-1.375,PI,{bg:'#ffd23f',c:'#1d1a24',b:'#1d1a24',z:92}));G.children.at(-1).position.set(0,2.12,-1.385);G.children.at(-1).scale.set(1.05,.52,1);
 G.add(plate('B 4 JAJ',.42,.15,0,.44,1.71,0,{bg:'#17141d',c:'#fff',b:'#fff',z:66}));
 for(const s of[-1,1]){const t=plate('GASPOL!',.62,.19,s*.838,.50+.0,-.02,s*PI/2,{bg:O,c:'#fff',s:K,i:1,z:96});t.position.y=.86;t.position.z=-.62+.0;t.visible=false;G.add(t)}
 // ---- pengemudi: mesh pahatan (people.js) ----
 const D=new THREE.Group(),H=new THREE.Group();D.position.set(0,.84,.0);D.scale.setScalar(.735);H.position.set(0,.83,.03);H.scale.setScalar(.95);D.add(H);G.add(D);
 return{G,D,H,who:'jaja',iris:'#5e3218',sc:1.10,r:1.30,cam:1.10,ty:.18,wheels:[[0,1.20,.90,.8],[-.93,-.80,1.02,1.05],[.93,-.80,1.02,1.05]],fire:[[0,.80,-1.90,1.7],[-.62,1.38,-1.74,.8],[.62,1.38,-1.74,.8]],lean:.05}}
// =============== BU MIMIN, matic dan gas melon ===============
export function matic(loft){const P='#f5247c',W='#fff6ee',K='#241f2e',G=new THREE.Group(),b=new Bd();
 // bodi belakang, dek, tameng
 b.add(loft([[-1.22,.05,.90,1.02],[-1.0,.17,.76,1.06],[-.6,.27,.58,1.02],[-.15,.27,.46,.94],[.12,.19,.40,.72],[.2,.08,.40,.55]],2.7),P,0,0,0,{g:.68});b.add(loft([[-1.1,.10,.88,.96],[-.6,.285,.74,.86],[-.12,.28,.66,.78],[.10,.18,.56,.66]],3),W,0,0,0);
 b.add(loft([[-.12,.25,.34,.46],[.35,.29,.33,.44],[.62,.25,.34,.47]],4),K,0,0,0,MT);
 b.add(loft([[-.02,.30,-.42,.40],[.05,.36,-.46,.46],[.11,.30,-.44,.48],[.17,.14,-.36,.42]],3),P,0,.90,.66,{rx:-.26,g:.78});b.add(loft([[.09,.10,-.36,.46],[.16,.12,-.34,.46],[.20,.05,-.28,.40]],2.6),W,0,.90,.67,{rx:-.26});
 b.add(tor(.46,.075,PI*.72,LOWQ?12:20),P,0,.42,1.06,{ry:PI/2,s:[1,1,1.9]});for(const s of[-1,1])b.add(tube([[s*.13,.42,1.06],[s*.14,.75,.92],[s*.08,1.05,.80]],.034,8,8),'#dfe5f2',0,0,0,CR);
 // jok
 b.add(loft([[-1.02,.12,1.02,1.10],[-.85,.24,.98,1.15],[-.4,.27,.92,1.09],[.0,.20,.88,1.01],[.10,.06,.88,.96]],2.6),K,0,0,0,{lf:.6});
 // setang + lampu
 b.add(loft([[-.16,.13,1.30,1.46],[0,.20,1.27,1.53],[.15,.17,1.27,1.50],[.24,.06,1.32,1.44]],2.5),P,0,0,.62,{g:.85});b.add(sph(.135,18),'#fff6cf',0,1.40,.825,{s:[1.15,.8,.5],em:.65,g:1});b.add(cyl(.085,.115,.36,14),W,0,1.20,.62,{rx:-.2});
 for(const s of[-1,1]){b.add(tube([[s*.12,1.44,.60],[s*.35,1.50,.52],[s*.50,1.49,.42]],.028,10,8),'#e8edf8',0,0,0,CR);b.add(cyl(.040,.040,.18,12),K,s*.52,1.49,.405,{rz:PI/2,ry:s*.45,lf:1});b.add(tube([[s*.34,1.50,.54],[s*.42,1.72,.60]],.014,4,6),'#e8edf8',0,0,0,CR);b.add(sph(.10,14),P,s*.45,1.78,.61,{s:[1.15,.9,.45]});b.add(sph(.085,14),'#bfe6ff',s*.45,1.78,.585,{s:[1.15,.9,.45],sw:1})}
 // keranjang sayur
 {const y0=1.02,z0=1.20;for(let r=0;r<4;r++)b.add(tor(.255+r*.018,.014,TAU,22),'#e8edf8',0,y0+r*.095,z0,{rx:PI/2,s:[1.15,1,1],...CR});for(let i=0;i<18;i++){const a=i/18*TAU;b.add(cyl(.010,.010,.30,5),'#e8edf8',Math.cos(a)*.31,y0+.145,Math.sin(a)*.27+z0,{rz:-Math.cos(a)*.18,rx:Math.sin(a)*.18,...CR})}b.add(cyl(.27,.25,.05,18),'#8b90a5',0,y0-.01,z0);
  for(let i=0;i<5;i++){const x=-.17+i*.035;b.add(cyl(.024,.030,.50,8),'#fbfff0',x,y0+.36,z0-.06+i%2*.05,{rz:.30-i*.05,rx:.1,lf:.6});b.add(cone(.05,.40,6),i%2?'#3f9e3a':'#57b84a',x-.13+i*.022,y0+.72,z0-.09+i%2*.05,{rz:.32-i*.05,rx:.1,lf:.7,s:[1,1,.5]})}
  for(const[x,z]of[[.10,.10],[.20,-.02],[.03,.15]])b.add(sph(.082,14),'#e8301f',x,y0+.30,z0+z,{lf:.15});for(let i=0;i<3;i++)b.add(cone(.05,.36,10),'#ff8a1f',.17+i*.045,y0+.36,z0-.13+i*.03,{rx:PI-.2,rz:-.35-i*.1,lf:.5});b.add(sph(.15,12),'#5fc046',-.05,y0+.31,z0+.12,{lf:.8,s:[1,.8,1]})}
 // tabung melon kiri kanan
 for(const s of[-1,1]){const x=s*.52,y=.72,z=-.88;b.add(lathe([[.001,-.30],[.16,-.29],[.245,-.20],[.265,-.04],[.262,.10],[.21,.22],[.10,.27],[.001,.28]],LOWQ?18:28),'#7ddc3c',x,y,z,{rx:PI/2,g:.9});b.add(tor(.262,.014,TAU,26),'#5fb82c',x,y,z+.02);b.add(tor(.17,.022,PI*1.5,20),'#69c730',x,y,z+.33,{rz:.8});b.add(cyl(.045,.045,.12,10),'#ffcf3f',x,y,z+.33,{rx:PI/2,...GD});b.add(cyl(.115,.07,.26,18),'#eef2fb',x,y,z-.41,{rx:-PI/2,...CR});b.add(cyl(.098,.098,.02,18),'#1c1420',x,y,z-.536,{rx:PI/2,...MT});b.add(tor(.075,.014,TAU,18),'#ff7a1c',x,y,z-.548,{em:.9,g:1});for(const q of[-.12,.12])b.add(tor(.272,.024,TAU,26),K,x,y,z+q,{lf:.8});b.add(tube([[s*.20,.78,z],[x-s*.24,y+.02,z]],.03,3,7),'#8b90a5',0,0,0,CR);b.add(tube([[x,y+.02,z+.38],[s*.40,.92,z+.50],[s*.22,.84,z+.42]],.02,10,6),'#ff9a1c',0,0,0,{lf:.7})}
 b.add(sph(.10,14),'#ff2b2b',0,.96,-1.22,{em:.6,g:1,s:[1.6,.7,.6]});b.add(tube([[-.16,1.0,-.95],[-.20,1.14,-1.22],[0,1.16,-1.30],[.20,1.14,-1.22],[.16,1.0,-.95]],.026,16,7),'#e8edf8',0,0,0,CR);
 G.add(M(b));
 // sein kiri dan kanan (kedip terpisah)
 const sein=s=>{const q=new Bd();q.add(sph(.075,12),'#ff9a0f',s*.27,1.33,.80,{em:1.1,g:1,s:[1.3,.8,.7]});q.add(sph(.07,12),'#ff9a0f',s*.24,.96,-1.17,{em:1.1,g:1,s:[1.4,.8,.8]});const m=new THREE.Mesh(q.geo(),KP);G.add(m);return m};const sL=sein(1),sR=sein(-1);
 G.add(plate('RAJA JALAN',.40,.13,0,.76,-1.245,PI,{bg:'#17141d',c:'#fff',b:'#fff',z:60}));
 // ---- pengemudi: mesh pahatan (people.js) ----
 const D=new THREE.Group(),H=new THREE.Group();D.position.set(0,1.08,-.38);H.position.set(0,1.06,.05);H.scale.setScalar(.95);D.add(H);G.add(D);
 return{G,D,H,who:'mimin',iris:'#6a3a1e',sc:.88,r:1.0,cam:.96,wheels:[[0,1.06,.90,.62],[0,-.80,.98,.86]],fire:[[-.52,.72,-1.42,1.0],[.52,.72,-1.42,1.0]],lean:.30,tick(T,k){const on=(T*2.6)%1<.55;/* sein selalu kebalikan arah belok */const r=k>.12?1:k<-.12?-1:1;sL.visible=on&&r>0;sR.visible=on&&r<0}}}
// =============== bagian bersama kendaraan lain (satuan dunia) ===============
const HS=.82,XR='#e8edf8',KR='#211d2b';
function duduk(G,x,y,z,who,iris,sc=HS){const D=new THREE.Group(),H=new THREE.Group();D.position.set(x,y,z);D.scale.setScalar(sc);H.position.set(0,.83,.03);H.scale.setScalar(.95);D.add(H);G.add(D);return{G,D,H,who,iris,sc:1}}
const setir=(b,x,y,z)=>{b.add(tor(.225,.030,TAU,24),KR,x,y+.30,z+.50,{rx:-.55,lf:.7});b.add(box(.42,.05,.03,.012),XR,x,y+.30,z+.50,{rx:-.55,...CR});b.add(cyl(.035,.05,.55,10),KR,x,y+.12,z+.62,{rx:-.95,lf:.6})};
const lampu=(b,x,y,z,r=.14)=>{b.add(cyl(r*1.18,r,.10,20),XR,x,y,z,{rx:PI/2,...CR});b.add(sph(r,18),'#fff6cf',x,y,z+.05,{s:[1,1,.4],em:.7,g:1})};
const knalpot=(b,x,y,z,r=.13,l=.5)=>{b.add(cyl(r,r*.8,l,18),XR,x,y,z,{rx:-PI/2,...CR});b.add(cyl(r*.82,r*.82,.03,16),'#1c1420',x,y,z-l/2-.006,{rx:PI/2,...MT});b.add(tor(r*.6,.016,TAU,16),'#ff7a1c',x,y,z-l/2-.02,{em:.9,g:1})};
const palem=(b,x0,x1,y,z,n,c)=>{for(let i=0;i<n;i++)b.add(sph(.045,8),c[i%c.length],lerp(x0,x1,n>1?i/(n-1):.5),y,z,{em:.9,g:1})};
/* lukisan bak truk: gunung, sawah, matahari */
function lukis(w,h,t){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d'),W=c.width,H=c.height;let q=g.createLinearGradient(0,0,0,H*.62);q.addColorStop(0,'#2b3fae');q.addColorStop(.5,'#ff7a4d');q.addColorStop(1,'#ffd76a');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='#fff3b8';g.beginPath();g.arc(W*.5,H*.50,H*.15,0,7);g.fill();for(const[x,s,cl]of[[.24,.34,'#4b3a8e'],[.76,.38,'#573f97']]){g.fillStyle=cl;g.beginPath();g.moveTo(W*(x-.30),H*.66);g.quadraticCurveTo(W*(x-.08),H*.5,W*x-14,H*(.62-s));g.lineTo(W*x+14,H*(.62-s));g.quadraticCurveTo(W*(x+.08),H*.5,W*(x+.30),H*.66);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(W*x-14,H*(.62-s));g.lineTo(W*x+14,H*(.62-s));g.lineTo(W*x+44,H*(.71-s));g.lineTo(W*x+10,H*(.68-s));g.lineTo(W*x-14,H*(.72-s));g.lineTo(W*x-42,H*(.70-s));g.fill()}
 for(let i=0;i<5;i++){g.fillStyle=['#2f9e54','#4fbf5a','#2f9e54','#6fd065','#3aa856'][i];g.beginPath();const y=H*(.62+i*.08);g.moveTo(0,H);g.lineTo(0,y);g.quadraticCurveTo(W*.5,y-H*.07*(i%2?1:-1),W,y);g.lineTo(W,H);g.fill()}g.font=`800 ${H*.26|0}px "Baloo 2",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';t.split('\n').forEach((s,i,L)=>{const y=H*(L.length>1?.30+i*.46:.55);g.lineWidth=H*.075;g.strokeStyle='#5a1020';g.strokeText(s,W/2,y);g.fillStyle=i?'#fff':'#ffe14d';g.fillText(s,W/2,y)});g.strokeStyle='#ffcf3f';g.lineWidth=H*.05;g.strokeRect(H*.025,H*.025,W-H*.05,H-H*.05);
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),SGN({map:T,emissive:'#fff',emissiveMap:T,emissiveIntensity:.2}));return m}
const di=(m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;return m};
const kaca=(G,w,h,x,y,z,rx=0,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:'#bfe9ff',transparent:true,opacity:.05,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false,envMap:KP.envMap}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.renderOrder=4;G.add(m)};
// =============== ANGKOT ===============
export function angkot(loft){const A='#13a7d8',W='#fff6e4',G=new THREE.Group(),b=new Bd(),X=-.40,Y=.97,Z=.74;
 b.add(loft([[-1.98,.88,.44,1.10],[-1.86,1.02,.36,1.20],[-.2,1.06,.32,1.20],[1.2,1.04,.34,1.18],[1.66,.98,.38,1.10],[1.92,.84,.44,1.00],[2.02,.60,.52,.86]],6),A,0,0,0,{g:.68});b.add(loft([[-1.99,.86,.72,.88],[-1.86,1.035,.70,.88],[-.2,1.075,.70,.88],[1.2,1.055,.70,.87],[1.66,.99,.70,.86]],7),W,0,0,0);b.add(loft([[-1.9,.92,.26,.40],[1.8,.90,.26,.40]],5),KR,0,0,0,MT);
 b.add(loft([[-1.96,.80,2.18,2.30],[-1.80,.98,2.16,2.42],[0,1.02,2.18,2.48],[1.0,.98,2.17,2.42],[1.26,.80,2.17,2.28]],5),A,0,0,0,{g:.9});b.add(loft([[-1.95,.90,2.12,2.19],[0,1.035,2.12,2.19],[1.22,.92,2.12,2.19]],6),W,0,0,0);
 for(const s of[-1,1]){b.add(tube([[s*.93,1.08,1.64],[s*.92,1.65,1.42],[s*.88,2.16,1.14]],.055,10,8),A,0,0,0);for(const z of[.42,-.70])b.add(box(.07,1.0,.12,.03),A,s*1.0,1.66,z);b.add(box(.10,1.0,.16,.04),A,s*.92,1.66,-1.84);
  lampu(b,s*.66,.76,1.94,.145);b.add(box(.20,.11,.06,.03),'#ffb52e',s*.90,.76,1.80,{em:.5,g:1,ry:s*.6});b.add(box(.12,.34,.06,.03),'#ff2b2b',s*.86,.86,-1.97,{em:.55,g:1});b.add(tube([[s*.98,1.25,1.46],[s*1.20,1.36,1.52]],.022,4,6),KR,0,0,0,{lf:.5});b.add(box(.18,.27,.07,.04),KR,s*1.27,1.42,1.52,{lf:.4});
  b.add(tor(.52,.06,PI*.96,LOWQ?12:20),KR,s*1.03,.44,1.22,{ry:PI/2,s:[1,1,1.6],lf:1});b.add(tor(.52,.06,PI*.96,LOWQ?12:20),KR,s*1.04,.44,-1.20,{ry:PI/2,s:[1,1,1.6],lf:1})}
 b.add(box(1.52,.16,.12,.05),XR,0,.44,2.02,CR);b.add(box(.86,.20,.05,.02),KR,0,.72,2.00,{lf:.6});for(let i=0;i<4;i++)b.add(box(.80,.018,.03,.006),XR,0,.65+i*.045,2.025,CR);b.add(box(1.84,.16,.12,.05),XR,0,.42,-2.0,CR);b.add(box(1.86,.10,.34,.04),'#2b2735',0,1.14,1.34,{lf:.8});
 // jok, speaker raksasa, galon, ayam jago
 for(const q of[X,.40]){b.add(box(.62,.18,.56,.06),'#b3202f',q,.88,.66,{lf:.5});b.add(box(.62,.62,.14,.06),'#b3202f',q,1.18,.36,{lf:.5})}for(const s of[-1,1]){b.add(box(.70,.72,.42,.05),'#17141d',s*.52,1.46,-1.56,{lf:.8});for(const[y,r]of[[1.36,.22],[1.66,.10]]){b.add(tor(r,.026,TAU,22),XR,s*.52,y,-1.785,CR);b.add(sph(r*.92,16),'#38323f',s*.52,y,-1.77,{s:[1,1,.3],lf:.7});b.add(sph(r*.36,12),'#ffcf3f',s*.52,y,-1.82,{s:[1,1,.5],...GD})}}
 // papan trayek + rak atap berisi karung dan sepeda kecil
 for(const z of[-1.5,-.2]){b.add(box(1.7,.05,.05,.02),XR,0,2.60,z,CR);for(const s of[-1,1])b.add(cyl(.025,.025,.2,6),XR,s*.8,2.5,z,CR)}for(const s of[-1,1])b.add(cyl(.025,.025,1.5,6),XR,s*.82,2.62,-.85,{rx:PI/2,...CR});b.add(sph(.36,14),'#d9b37a',-.38,2.74,-1.1,{lf:1,s:[1.1,.62,.9]});b.add(sph(.32,14),'#c99f66',.34,2.72,-1.2,{lf:1,s:[1,.62,1]});b.add(box(.62,.34,.5,.04),'#c98a4a',.25,2.78,-.52,{lf:.9});b.add(sph(.05,8),'#7a5226',-.38,2.97,-1.1,{lf:1});
 for(const s of[-1,1])knalpot(b,s*.62,.36,-2.0,.13,.36);setir(b,X,Y,Z);G.add(M(b));
 kaca(G,1.72,1.05,0,1.62,1.42,-.43);const T='TRAYEK 99  GASPOL';G.add(di(plate(T,1.20,.24,0,0,0,0,{bg:'#ffd23f',c:'#1d1a24',b:'#1d1a24',z:80}),0,2.60,1.02));G.children.at(-1).rotation.x=-.1;G.add(di(plate('JANGAN LUPA BAYAR',1.40,.22,0,0,0,0,{bg:'#e8251c',c:'#fff',z:80}),0,2.03,-2.0,PI));G.add(di(plate('B 99 POL',.46,.15,0,0,0,0,{bg:'#17141d',c:'#fff',b:'#fff',z:66}),0,.62,-2.05,PI),di(plate('B 99 POL',.46,.15,0,0,0,0,{bg:'#17141d',c:'#fff',b:'#fff',z:66}),0,.44,2.09));
 return{...duduk(G,X,Y,Z,'roni','#5e3218'),r:1.62,cam:1.24,ty:.32,wheels:[[-.94,1.22,.90,.9],[.94,1.22,.90,.9],[-.95,-1.20,.92,1],[.95,-1.20,.92,1]],fire:[[-.62,.36,-2.2,1],[.62,.36,-2.2,1]],lean:.05}}
// =============== TRUK BAK LUKIS ===============
export function truk(loft){const A='#f2b71c',B='#1f5fc4',G=new THREE.Group(),b=new Bd(),X=-.42,Y=1.29,Z=1.20;
 b.add(box(1.3,.22,4.5,.05),KR,0,.60,-.05,MT);
 // kabin
 b.add(loft([[.52,1.10,.66,1.52],[1.5,1.12,.64,1.52],[1.98,1.08,.66,1.46],[2.20,1.00,.70,1.36],[2.26,.84,.78,1.24]],7),A,0,0,0,{g:.7});b.add(loft([[.50,1.02,2.52,2.66],[.7,1.08,2.50,2.76],[1.5,1.06,2.50,2.76],[1.92,.92,2.50,2.62]],6),A,0,0,0,{g:.9});b.add(box(2.16,1.10,.10,.05),A,0,2.0,.52);
 for(const s of[-1,1]){b.add(tube([[s*1.02,1.46,2.06],[s*1.0,2.0,1.94],[s*.96,2.52,1.74]],.065,10,8),A,0,0,0);b.add(box(.09,1.06,.16,.03),A,s*1.05,2.0,.62);lampu(b,s*.76,.98,2.22,.17);b.add(box(.22,.13,.06,.03),'#ffb52e',s*.80,1.25,2.20,{em:.5,g:1});b.add(tube([[s*1.05,1.66,1.98],[s*1.34,1.74,2.04]],.026,4,6),KR,0,0,0,{lf:.5});b.add(box(.22,.42,.08,.04),KR,s*1.40,1.82,2.04,{lf:.4});
  b.add(tor(.60,.07,PI*.96,LOWQ?12:20),B,s*1.08,.52,1.42,{ry:PI/2,s:[1,1,1.9]});b.add(box(.36,.60,.03,.012),'#1a1722',s*.86,.46,-2.30,{lf:1})}
 b.add(box(2.10,.24,.16,.06),XR,0,.58,2.28,CR);b.add(box(1.06,.36,.05,.02),KR,0,1.02,2.26,{lf:.6});for(let i=0;i<5;i++)b.add(box(1.0,.026,.04,.01),XR,0,.89+i*.065,2.285,CR);b.add(box(2.0,.12,.36,.04),'#2b2735',0,1.50,1.76,{lf:.8});palem(b,-.7,.7,2.80,1.66,5,['#ff9a1c']);
 for(const s of[-1,1]){b.add(cone(.10,.42,14),XR,s*.42,2.86,1.30,{rx:-PI/2,...CR});b.add(cyl(.05,.05,.1,8),XR,s*.42,2.78,1.10,CR)}
 for(const q of[X,.42]){b.add(box(.66,.20,.60,.06),'#8f1f2c',q,1.20,1.06,{lf:.5});b.add(box(.66,.66,.14,.06),'#8f1f2c',q,1.58,.74,{lf:.5})}
 // bak kayu
 b.add(box(2.36,.14,2.86,.03),'#7a4a24',0,.86,-1.02,{lf:.9});for(const s of[-1,1]){for(let i=0;i<5;i++)b.add(box(.07,.21,2.86,.02),['#e2452e','#ffcf3f','#1f8f5a','#ffcf3f','#1f5fc4'][i],s*1.17,1.06+i*.235,-1.02,{lf:.6});for(let i=0;i<5;i++)b.add(box(.10,1.24,.11,.02),'#5a3216',s*1.22,1.50,.34-i*.68,{lf:.8})}for(let i=0;i<5;i++)b.add(box(2.30,.21,.07,.02),'#7a4a24',0,1.06+i*.235,.38,{lf:.9});b.add(box(2.40,1.22,.08,.02),'#5a3216',0,1.52,-2.45,{lf:.8});b.add(box(2.50,.10,.14,.03),'#ffcf3f',0,2.16,-2.45,{lf:.4});b.add(box(2.5,.08,.10,.02),'#ffcf3f',0,2.18,.38,{lf:.4});
 // muatan: semangka, karung, terpal
 for(let i=0;i<16;i++){const x=-.84+(i%4)*.56,z=-2.0+(i>>2)*.60;b.add(sph(.30,12),['#2f8f3e','#3fa84a'][i%2],x+(i>>2&1)*.05,2.08+((i*7)%3)*.05,z,{lf:.35,s:[1,.92,1]})}for(const[x,z]of[[-.5,-1.5],[.3,-1.1],[-.1,-.7],[.5,-1.7]])b.add(sph(.30,12),'#37993f',x,2.42,z,{lf:.35});
 for(const s of[-1,1]){b.add(box(.14,.22,.05,.02),'#ff2b2b',s*.98,.72,-2.44,{em:.6,g:1});knalpot(b,s*.55,.56,-2.42,.17,.4)}b.add(box(2.2,.12,.10,.03),KR,0,.58,-2.36,MT);
 setir(b,X,Y,Z);G.add(M(b));kaca(G,1.86,1.06,0,1.99,1.92,-.24);G.add(di(lukis(2.26,1.08,'PELAN ASAL\nJUARA'),0,1.52,-2.50,PI));for(const s of[-1,1])G.add(di(plate('GASPOL!',1.5,.42,0,0,0,0,{bg:'#e2452e',c:'#fff',s:'#5a1020',b:'#ffcf3f',z:150}),s*1.285,1.52,-1.02,s*PI/2));G.add(di(plate('DOA IBU',1.30,.26,0,0,0,0,{bg:'#1f5fc4',c:'#ffe14d',s:'#0d2a60',z:90}),0,2.62,1.99),di(plate('AD 1 GAS',.50,.16,0,0,0,0,{bg:'#17141d',c:'#fff',b:'#fff',z:66}),0,.60,2.38));G.children.at(-2).rotation.x=-.32;
 return{...duduk(G,X,Y,Z,'jon','#4e2a14'),r:1.82,cam:1.42,ty:.50,wheels:[[-.98,1.42,1.12,.85],[.98,1.42,1.12,.85],[-.98,-1.30,1.12,1.25],[.98,-1.30,1.12,1.25]],fire:[[-.55,.56,-2.64,1.3],[.55,.56,-2.64,1.3]],lean:.03}}
// =============== GEROBAK BAKSO ===============
export function bakso(loft){const A='#1fa36b',W='#fff3dc',R_='#e2372f',G=new THREE.Group(),b=new Bd(),Y=.98,Z=-.52;
 // gerobak depan
 b.add(box(1.26,.50,1.16,.05),A,0,.78,.82,{g:.8});b.add(box(1.34,.07,1.24,.03),W,0,1.05,.82);b.add(box(1.32,.06,1.22,.03),R_,0,.54,.82);for(const s of[-1,1])for(const z of[.30,1.34])b.add(box(.05,.36,.05,.012),XR,s*.60,1.26,z,CR);b.add(box(1.32,.05,1.18,.02),W,0,1.45,.82);b.add(box(1.36,.10,1.22,.04),R_,0,1.50,.82,{g:.9});
 // bakso, mi, sawi di etalase
 for(let i=0;i<14;i++)b.add(sph(.082,12),['#b98660','#a87552'][i%2],-.42+(i%5)*.13,1.14+(i>9?.13:0),1.02+((i/5|0)%2)*.15,{lf:.4});for(let i=0;i<5;i++)b.add(tor(.10,.03,TAU,14),'#ffd76a',.38,1.12+i*.035,1.12,{rx:PI/2,lf:.6});for(let i=0;i<5;i++)b.add(cone(.05,.26,6),'#4fb84a',.16+i*.09,1.20,.62,{rz:-.4+i*.2,lf:.7});b.add(sph(.10,10),W,-.35,1.13,.6,{s:[1.3,.6,1.3]});
 // dandang di atas
 b.add(lathe([[.001,0],[.23,0],[.25,.05],[.25,.26],[.27,.28],[.27,.31],[.001,.31]],LOWQ?16:26),XR,-.36,1.55,1.02,CR);b.add(lathe([[.26,0],[.20,.07],[.05,.11],[.001,.11]],LOWQ?16:26),XR,-.36,1.86,1.02,CR);b.add(sph(.045,10),R_,-.36,1.99,1.02);b.add(cyl(.08,.09,.20,14),W,.52,1.64,1.20);b.add(cyl(.10,.07,.14,14),R_,.52,1.61,.98);
 // payung
 // rangka, sadel, stang
 for(const s of[-1,1]){b.add(tube([[s*.42,.52,.30],[s*.24,.55,-.2],[s*.12,.50,-.9]],.045,10,8),KR,0,0,0,{lf:.5});b.add(tube([[s*.44,1.10,.24],[s*.48,1.20,.10],[s*.42,Y+.28,Z+.49]],.030,10,8),XR,0,0,0,CR);b.add(cyl(.04,.04,.16,12),KR,s*.41,Y+.28,Z+.49,{rz:PI/2,lf:1});b.add(box(.20,.05,.34,.02),KR,s*.17,.21,Z+.42,{lf:.9})}
 b.add(box(.42,.05,.7,.02),KR,0,.23,Z+.34,{lf:.9});b.add(cyl(.05,.05,.34,10),XR,0,.70,Z,CR);b.add(loft([[-.92,.10,.84,.94],[-.70,.21,.82,.96],[-.45,.18,.82,.93],[-.24,.07,.84,.91]],2.6),KR,0,0,0,{lf:.5});b.add(tor(.44,.06,PI*.8,LOWQ?12:20),A,0,.42,-1.12,{ry:PI/2,s:[1,1,1.8]});
 // botol saus sebagai roket
 for(const[s,c,k]of[[-1,'#e8251c','#fff'],[1,'#3a1a10','#ffcf3f']]){b.add(lathe([[.001,-.36],[.15,-.36],[.17,-.30],[.17,.10],[.08,.26],[.06,.40],[.001,.40]],LOWQ?16:24),c,s*.40,.62,-1.10,{rx:PI/2,lf:.05,g:1});b.add(cyl(.172,.172,.20,22),k,s*.40,.62,-1.14,{rx:PI/2});b.add(cyl(.065,.065,.09,12),k,s*.40,.62,-.66,{rx:PI/2});b.add(tor(.10,.018,TAU,18),'#ff7a1c',s*.40,.62,-1.47,{em:.9,g:1});b.add(tube([[s*.40,.62,-1.0],[s*.2,.56,-1.0],[0,.5,-1.0]],.03,6,6),XR,0,0,0,CR)}
 lampu(b,0,.84,1.42,.12);b.add(tube([[-.60,.42,1.36],[0,.38,1.54],[.60,.42,1.36]],.04,12,8),XR,0,0,0,CR);
 G.add(M(b));kaca(G,1.16,.36,0,1.26,1.40);for(const s of[-1,1]){kaca(G,1.02,.36,s*.62,1.26,.82,0,PI/2);G.add(di(plate('BAKSO MAS TEJO',1.06,.34,0,0,0,0,{bg:'#fff3dc',c:'#e2372f',b:'#e2372f',z:100}),s*.64,.80,.82,s*PI/2))}G.add(di(plate('BAKSO URAT',.94,.19,0,0,0,0,{bg:'#fff3dc',c:'#e2372f',z:90}),0,1.505,1.445),di(plate('TERSEDIA KUAH NITRO',.72,.17,0,0,0,0,{bg:'#ffd23f',c:'#1d1a24',b:'#1d1a24',z:60}),0,.80,-1.60,PI));
 return{...duduk(G,0,Y,Z,'tejo','#5e3218'),r:1.12,cam:1.02,wheels:[[-.76,.86,.98,.42],[.76,.86,.98,.42],[0,-1.12,.86,.62]],fire:[[-.40,.62,-1.50,.9],[.40,.62,-1.50,.9]],lean:.16}}
// =============== GOKART PAPAN ===============
export function gokart(loft){const K_='#c98a4a',K2='#a86a32',R_='#e8352e',G=new THREE.Group(),b=new Bd(),Y=.44,Z=-.30;
 b.add(box(.72,.08,1.9,.02),K_,0,.27,.02,{lf:.8});for(let i=0;i<6;i++)b.add(box(.74,.012,.03,.004),K2,0,.315,-.8+i*.32,{lf:1});b.add(box(1.24,.09,.14,.02),K2,0,.23,.74,{lf:.9});b.add(box(1.30,.09,.14,.02),K2,0,.23,-.66,{lf:.9});
 // hidung dari peti jeruk + mata lampu
 b.add(loft([[.42,.34,.30,.62],[.80,.33,.30,.60],[1.08,.24,.30,.50],[1.20,.12,.32,.44]],4),R_,0,0,0,{g:.8});for(const s of[-1,1]){lampu(b,s*.19,.58,1.02,.085);b.add(box(.05,.30,.95,.015),K_,s*.36,.44,-.30,{lf:.8});b.add(box(.055,.05,.97,.015),R_,s*.36,.60,-.30,{lf:.5})}
 b.add(box(.70,.62,.07,.02),K_,0,.64,-.66,{lf:.8,rx:-.16});for(let i=0;i<3;i++)b.add(box(.71,.02,.075,.004),K2,0,.50+i*.18,-.64-i*.03,{lf:1,rx:-.16});b.add(box(.54,.10,.44,.05),'#2f6fd8',0,.36,-.36,{lf:.9});
 b.add(tor(.16,.026,TAU,20),KR,0,Y+.30*.72,Z+.44,{rx:-.55,lf:.7});b.add(cyl(.022,.03,.44,8),XR,0,Y+.08,Z+.56,{rx:-.95,...CR});
 // mesin pompa air + kipas
 b.add(box(.46,.32,.34,.05),'#ffcf3f',0,.52,-.92,{g:.9});b.add(cyl(.13,.13,.30,16),R_,0,.76,-.92,{rz:PI/2});for(let i=0;i<4;i++)b.add(box(.36,.018,.30,.006),XR,0,.64+i*.035,-.92,CR);b.add(cyl(.04,.04,.12,8),XR,.12,.93,-.92,CR);for(const s of[-1,1])knalpot(b,s*.17,.50,-1.18,.07,.30);
 b.add(cyl(.012,.012,1.15,6),XR,-.33,1.05,-.86,CR);b.add(box(.02,.30,.44,.006),'#ffffff',-.33,1.40,-1.09,{lf:.8});for(let i=0;i<8;i++)if(i%2)b.add(box(.024,.148,.108,.002),'#211d2b',-.33,1.325+(i>3?.15:0),-.92-((i%4)+(i>3?-1:0))*.11,{lf:.8});
 G.add(M(b));G.add(di(plate('07',.26,.22,0,0,0,0,{bg:'#ffffff',c:'#e8352e',z:140}),0,.79,-.735,PI));for(const s of[-1,1])G.add(di(plate('DODO RACING',.80,.17,0,0,0,0,{bg:'#ffd23f',c:'#1d1a24',z:80}),s*.392,.45,-.30,s*PI/2));
 return{...duduk(G,0,Y,Z,'dodo','#6a3a1e',.72),r:.92,cam:.86,ty:-.12,wheels:[[-.66,.74,.56,.62],[.66,.74,.56,.62],[-.70,-.66,.66,.8],[.70,-.66,.66,.8]],fire:[[-.17,.50,-1.34,.7],[.17,.50,-1.34,.7]],lean:.08}}
// =============== BECAK ROKET ===============
export function becak(loft){const A='#2a6fdb',W='#fff3dc',R_='#e2372f',G=new THREE.Group(),b=new Bd(),Y=1.02,Z=-.66;
 // bak penumpang
 b.add(loft([[.18,.60,.52,1.12],[.34,.68,.46,1.08],[.75,.70,.42,.92],[1.15,.64,.42,.78],[1.40,.50,.46,.70]],4.5),A,0,0,0,{g:.75});b.add(loft([[.17,.605,.74,.84],[.34,.69,.72,.82],[.75,.71,.66,.76],[1.15,.65,.58,.68],[1.41,.48,.54,.62]],5),'#ffcf3f',0,0,0);b.add(box(1.06,.16,.62,.06),R_,0,.98,.68,{lf:.5});b.add(box(1.06,.36,.14,.06),R_,0,1.14,.32,{lf:.5,rx:-.12});
 // kap terlipat di belakang jok
 for(let i=0;i<4;i++)b.add(tor(.60+i*.018,.042,PI,LOWQ?12:20),i%2?W:R_,0,1.04,.24-i*.07,{lf:.9,s:[1.05,.52,1]});
 // karung penumpang: kambing kecil berkalung
 b.add(sph(.22,16),'#fffaf0',0,1.20,.74,{lf:1,s:[1,.9,1.15]});b.add(sph(.15,14),'#fffaf0',0,1.46,.86,{lf:1,s:[.9,1,1]});b.add(sph(.10,12),'#e8c9a6',0,1.41,.98,{lf:.9,s:[.85,.75,.9]});for(const s of[-1,1]){b.add(sph(.028,10),'#141018',s*.07,1.50,.985,{g:1});b.add(sph(.07,10),'#e8c9a6',s*.17,1.46,.82,{lf:.9,s:[1.2,.4,.6],rz:-s*.5});b.add(tube([[s*.05,1.58,.82],[s*.09,1.70,.76],[s*.13,1.72,.66]],.024,8,7),'#8a6a4a',0,0,0,{lf:.6})}b.add(tor(.13,.022,TAU,18),R_,0,1.34,.82,{rx:PI/2+.3});b.add(sph(.04,10),'#ffcf3f',0,1.29,.95,GD);
 // rangka
 for(const s of[-1,1]){b.add(tube([[s*.55,.62,.24],[s*.30,.58,-.2],[s*.10,.48,-1.05]],.038,10,8),R_,0,0,0);b.add(tube([[s*.58,1.12,.20],[s*.56,1.28,.02],[s*.42,Y+.28,Z+.49]],.030,10,8),XR,0,0,0,CR);b.add(cyl(.04,.04,.16,12),KR,s*.41,Y+.28,Z+.49,{rz:PI/2,lf:1});b.add(box(.18,.045,.30,.02),KR,s*.17,.37,Z+.40,{lf:.9});b.add(tor(.52,.045,PI*.8,LOWQ?12:20),W,s*.90,.50,.62,{ry:PI/2,s:[1,1,2.2]});
  // roket petasan
  b.add(cyl(.17,.17,.86,20),R_,s*.46,.70,-1.02,{rx:PI/2});for(const q of[-.24,.16])b.add(cyl(.176,.176,.08,20),'#ffcf3f',s*.46,.70,-1.02+q,{rx:PI/2,...GD});b.add(cone(.19,.34,20),'#ffcf3f',s*.46,.70,-.43,{rx:PI/2,...GD});for(let i=0;i<3;i++){const a=i/3*TAU+PI/6*s;b.add(box(.03,.20,.26,.01),A,s*.46+Math.cos(a)*.22,.70+Math.sin(a)*.22,-1.36,{rz:a+PI/2})}b.add(cyl(.13,.17,.10,18),XR,s*.46,.70,-1.49,{rx:PI/2,...CR});b.add(tor(.10,.018,TAU,16),'#ff7a1c',s*.46,.70,-1.55,{em:.9,g:1});b.add(tube([[s*.46,.70,-.9],[s*.2,.60,-.9],[0,.55,-.9]],.03,6,6),XR,0,0,0,CR)}
 b.add(cyl(.045,.045,.46,10),XR,0,.74,Z,CR);b.add(loft([[-1.04,.09,.88,.97],[-.82,.20,.86,.99],[-.58,.17,.86,.96],[-.38,.06,.88,.94]],2.6),KR,0,0,0,{lf:.5});b.add(tor(.50,.045,PI*.7,LOWQ?12:20),W,0,.46,-1.12,{ry:PI/2,s:[1,1,2]});lampu(b,0,.60,1.46,.10);b.add(cone(.09,.22,12),'#ffcf3f',.34,Y+.40,Z+.62,{rx:-PI/2,...GD});b.add(sph(.06,10),KR,.34,Y+.40,Z+.48,{lf:.9});
 G.add(M(b));for(const s of[-1,1])G.add(di(plate('NGEBUT TIPIS',.72,.17,0,0,0,0,{bg:'#2a6fdb',c:'#fff',s:'#12306a',z:86}),s*.722,.56,.72,s*PI/2));G.add(di(plate('MBAH KARYO',.60,.15,0,0,0,0,{bg:'#ffd23f',c:'#1d1a24',b:'#1d1a24',z:62}),0,1.02,-1.20,PI));
 return{...duduk(G,0,Y,Z,'karyo','#4a2a16'),r:1.12,cam:1.04,ty:.05,wheels:[[-.90,.62,1.06,.34],[.90,.62,1.06,.34],[0,-1.12,1.0,.4]],fire:[[-.46,.70,-1.58,1],[.46,.70,-1.58,1]],lean:.10}}
// =============== ODONG-ODONG ===============
export function odong(loft){const P='#ff5fa2',V_='#7a5ce0',Yl='#ffd23f',T_='#27c3b0',G=new THREE.Group(),b=new Bd(),Y=.90,Z=-.20;
 b.add(loft([[-1.74,.80,.36,.80],[-1.6,.92,.32,.86],[.3,.92,.32,.86],[.7,.80,.34,.80],[1.5,.62,.36,.62]],6),V_,0,0,0,{g:.75});b.add(loft([[-1.75,.78,.52,.64],[-1.6,.935,.50,.64],[.3,.935,.50,.64],[.68,.82,.50,.62]],7),Yl,0,0,0);
 // ketel lokomotif
 b.add(cyl(.45,.45,1.10,LOWQ?20:32),P,0,0.90,.98,{rx:PI/2,g:.85});for(const z of[.56,0.90,1.46])b.add(tor(.455,.035,TAU,LOWQ?20:30),Yl,0,0.90,z,GD);b.add(sph(.44,22),T_,0,0.90,1.50,{s:[1,1,.34]});b.add(tor(.30,.03,TAU,24),Yl,0,0.90,1.64,GD);lampu(b,0,0.90,1.64,.17);b.add(lathe([[.10,0],[.12,.05],[.11,.30],[.20,.46],[.21,.52],[.14,.52],[.12,.40]],LOWQ?14:22),T_,0,1.30,1.22);b.add(tor(.205,.025,TAU,20),Yl,0,1.82,1.22,{rx:PI/2,...GD});b.add(sph(.13,14),Yl,0,1.34,.82,GD);for(const s of[-1,1]){b.add(loft([[1.42,.10,.30,.44],[1.72,.06,.24,.36],[1.92,.02,.24,.28]],3),Yl,s*.22,0,0,{ry:s*.12});b.add(box(.10,.10,.56,.03),R1,s*.62,.62,1.32,{lf:.4})}
 // kanopi
 b.add(loft([[-1.70,.70,2.10,2.20],[-1.55,.98,2.08,2.34],[-.5,1.02,2.08,2.44],[.45,.98,2.08,2.34],[.62,.70,2.10,2.20]],3.6),P,0,0,0,{g:.9});for(let i=0;i<5;i++)b.add(loft([[-.10,.60,2.10,2.16],[0,1.0,2.10,2.452-Math.abs(i-2)*.03],[.10,.60,2.10,2.16]],3.6),i%2?T_:Yl,0,.004,-1.36+i*.42);
 for(const s of[-1,1]){for(const z of[-1.52,.42]){b.add(cyl(.045,.045,1.30,12),XR,s*.84,1.46,z,CR);for(let i=0;i<6;i++)b.add(tor(.047,.014,TAU,10),[P,Yl][i%2],s*.84,.95+i*.2,z,{rx:PI/2})}for(let i=0;i<10;i++)b.add(sph(.045,8),['#ffe14d','#ff5f7d','#5fe8ff','#7dff6a'][i%4],s*1.0,2.10,-1.52+i*.215,{em:.9,g:1});b.add(tor(.46,.05,PI*.9,LOWQ?12:20),Yl,s*.90,.38,-1.10,{ry:PI/2,s:[1,1,2]})}palem(b,-.84,.84,2.10,.60,8,['#ffe14d','#ff5f7d','#5fe8ff','#7dff6a']);palem(b,-.84,.84,2.10,-1.70,8,['#5fe8ff','#7dff6a','#ffe14d','#ff5f7d']);
 // jok sopir, kuda goyang di belakang
 b.add(box(.86,.18,.52,.06),T_,0,.84,-.24,{lf:.5});b.add(box(.86,.30,.12,.05),T_,0,1.06,-.50,{lf:.5});
 for(const s of[-1,1]){const x=s*.46,c=s>0?'#fffaf0':'#8a5a3a',m=s>0?P:Yl;b.add(sph(.22,14),c,x,1.10,-1.10,{s:[.8,.85,1.35],lf:.4});b.add(sph(.13,12),c,x,1.34,-.90,{s:[.75,1.5,.8],rx:.5,lf:.4});b.add(sph(.12,12),c,x,1.50,-.76,{s:[.75,.8,1.35],rx:.35,lf:.4});for(let i=0;i<4;i++)b.add(sph(.05,8),m,x,1.56-i*.09,-.92-i*.035,{lf:.8});b.add(tube([[x,1.18,-1.36],[x,1.14,-1.50],[x,.96,-1.54]],.045,8,7),m,0,0,0,{lf:.8});for(const q of[-1,1]){b.add(cone(.03,.09,6),c,x+q*.05,1.62,-.84);b.add(sph(.018,8),'#141018',x+q*.085,1.53,-.72,{g:1});for(const z of[-1.26,-.94])b.add(cyl(.04,.035,.24,8),c,x+q*.10,.92,z,{lf:.4})}b.add(box(.24,.05,.24,.02),R1,x,1.30,-1.12,{lf:.5});b.add(cyl(.025,.025,1.1,10),Yl,x,1.55,-1.10,GD)}
 b.add(box(1.5,.12,.10,.04),XR,0,.42,-1.80,CR);for(const s of[-1,1]){b.add(cone(.15,.44,18),Yl,s*.46,.62,-1.94,{rx:PI/2,...GD});b.add(cyl(.12,.12,.02,16),'#1c1420',s*.46,.62,-2.15,{rx:PI/2,...MT});b.add(tor(.09,.016,TAU,16),'#ff7a1c',s*.46,.62,-2.16,{em:.9,g:1});b.add(sph(.06,10),'#ff2b2b',s*.78,.66,-1.78,{em:.6,g:1})}
 setir(b,0,Y,Z);G.add(M(b));G.add(di(plate('ODONG-ODONG TEH INA',1.46,.22,0,0,0,0,{bg:'#ffd23f',c:'#d92f7a',b:'#d92f7a',z:80}),0,.96,-1.735,PI));for(const s of[-1,1])G.add(di(plate('NAIK 5 RIBU',.98,.24,0,0,0,0,{bg:'#ff5fa2',c:'#fff',s:'#8a1f5a',z:100}),s*.945,.72,-.30,s*PI/2));
 return{...duduk(G,0,Y,Z,'ina','#5e3218'),r:1.40,cam:1.16,ty:.24,wheels:[[-.72,1.12,.72,.7],[.72,1.12,.72,.7],[-.86,-1.10,.80,.8],[.86,-1.10,.80,.8]],fire:[[-.46,.62,-2.18,1],[.46,.62,-2.18,1]],lean:.04}}
const R1='#e2372f';
export{duduk,setir,palem,lukis,di,kaca,plate};
