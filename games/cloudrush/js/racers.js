// GASPOL! pembalap manusia dan kendaraan jalanan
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
  b.add(tube([[s*.63,1.06,.84],[s*.66,1.45,.70],[s*.68,1.80,.52]],.042,10,8),K,0,0,0,{lf:.4});b.add(tube([[s*.76,1.04,-.42],[s*.75,1.8,-.42]],.038,4,8),K,0,0,0,{lf:.4});b.add(tube([[s*.72,1.04,-1.22],[s*.70,1.8,-1.14]],.05,4,8),K,0,0,0,{lf:.4});
  // lampu sein, spion
  b.add(sph(.07,12),'#ffb52e',s*.47,.98,1.20,{em:.5,g:1});b.add(tube([[s*.66,1.38,.72],[s*.90,1.46,.78]],.018,4,6),'#dfe5f2',0,0,0,CR);b.add(sph(.115,14),K,s*.96,1.48,.78,{s:[1,1.2,.5],lf:.4});b.add(sph(.10,14),'#bfe6ff',s*.96,1.48,.755,{s:[1,1.2,.5],sw:1});
  // api tempel di samping: strip berundak
  for(let i=0;i<5;i++)b.add(cone(.085-i*.006,.36-i*.02,4),i%2?'#ffd23f':'#e8251c',s*(.832),.93-(i%2)*.05,.42-i*.21,{rx:-PI/2-.12,s:[.22,1,1],g:1})}
 // lampu depan besar
 b.add(cyl(.215,.18,.14,24),'#e8edf8',0,1.03,1.44,{rx:PI/2,...CR});b.add(sph(.175,20),'#fff6cf',0,1.03,1.49,{s:[1,1,.42],em:.7,g:1});b.add(tor(.205,.022,TAU,24),'#ffcf3f',0,1.03,1.51,GD);b.add(tube([[-.44,.52,1.42],[0,.46,1.66],[.44,.52,1.42]],.045,14,8),'#e8edf8',0,0,0,CR);
 // atap terpal + lubang
 b.add(loft([[-1.34,.60,1.74,1.84],[-1.22,.80,1.72,1.93],[-.4,.86,1.74,1.99],[.4,.84,1.74,1.96],[.70,.74,1.74,1.87],[.80,.55,1.75,1.80]],4.5),K,0,0,0,{lf:.95,g:.8});b.add(loft([[-1.30,.70,1.715,1.765],[-.4,.885,1.715,1.765],[.4,.865,1.715,1.765],[.79,.68,1.715,1.765]],5),O,0,0,0);
 for(const z of[-1.0,-.70])b.add(box(1.58,.02,.05,.008),'#443d55',0,1.965,z,{lf:1});b.add(tor(.40,.06,TAU,30),O,0,1.985,-.08,{rx:PI/2});b.add(cyl(.39,.39,.05,24),'#0e0c12',0,1.965,-.08,MT);
 // rol kabin belakang + jok gelap
 b.add(box(1.36,.74,.08,.04),'#17141d',0,1.42,-1.02,{lf:1,rx:.05});b.add(box(1.30,.50,.16,.06),'#8f1f2c',0,1.22,-.88,{lf:.5});
 // mesin jet
 b.add(lathe([[.30,-.42],[.43,-.36],[.475,-.1],[.46,.22],[.40,.40],[.44,.44],[.44,.50],[.355,.50],[.33,.20],[.30,.1]],LOWQ?20:34),'#dce2ef',0,.80,-1.52,{rx:-PI/2,...CR});b.add(tor(.455,.035,TAU,30),'#ff3b2e',0,.80,-1.42);b.add(cyl(.34,.34,.04,24),'#2a0d06',0,.80,-1.74,{rx:PI/2,...MT});for(let i=0;i<10;i++){const a=i/10*TAU;b.add(box(.07,.27,.02,.006),'#aab2c6',Math.cos(a)*.18,.80+Math.sin(a)*.18,-1.80,{rz:a+PI/2,ry:0,...CR})}b.add(cone(.10,.2,16),'#ffcf3f',0,.80,-1.86,{rx:-PI/2,...GD});b.add(tor(.28,.03,TAU,26),'#ff7a1c',0,.80,-1.79,{em:.8,g:1});
 for(const s of[-1,1]){b.add(tube([[s*.42,.95,-1.12],[s*.60,1.0,-1.38],[s*.62,1.18,-1.60]],.055,10,9),'#e8edf8',0,0,0,CR);b.add(cyl(.10,.065,.2,14),'#eef2fb',s*.62,1.27,-1.66,{rx:-.6,...CR});b.add(sph(.075,12),'#ff2b2b',s*.66,.72,-1.33,{em:.6,g:1,s:[1,1.5,.6]})}
 // ayam di jendela belakang
 {const x=.36,y=1.33,z=-1.18;b.add(sph(.15,16),'#fffaf0',x,y,z,{lf:.7,s:[1,1.15,.95]});b.add(sph(.10,14),'#fffaf0',x,y+.20,z-.04,{lf:.7});b.add(cone(.035,.10,6),'#ffab2e',x,y+.19,z-.16,{rx:-PI/2});for(let i=0;i<3;i++)b.add(sph(.032,8),'#e8251c',x,y+.30-(i===1?0:.012),z-.075+i*.035);b.add(sph(.03,8),'#e8251c',x,y+.12,z-.13);for(const s of[-1,1]){b.add(sph(.03,10),'#fff',x+s*.055,y+.225,z-.105,{g:1});b.add(sph(.015,8),'#111',x+s*.06,y+.225,z-.131,{g:1})}}
 // stang tinggi menembus atap
 for(const s of[-1,1])b.add(tube([[s*.05,1.98,.42],[s*.16,2.12,.50],[s*.40,2.26,.46],[s*.60,2.27,.36]],.032,16,8),'#e8edf8',0,0,0,CR),b.add(cyl(.045,.045,.17,12),K,s*.62,2.27,.345,{rz:PI/2,ry:s*.3,lf:1});b.add(cyl(.06,.09,.2,12),'#e8edf8',0,1.99,.42,CR);
 G.add(M(b));
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.66),new THREE.MeshStandardMaterial({color:'#bfe9ff',transparent:true,opacity:.26,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false,envMap:KP.envMap}));gl.position.set(0,1.43,.70);gl.rotation.x=-.40;gl.renderOrder=4;G.add(gl);
 G.add(plate('AWAS\nREM MENDADAK',.92,.34,-.0,1.86-.31+.02,-1.375,PI,{bg:'#ffd23f',c:'#1d1a24',b:'#1d1a24',z:92}));G.children.at(-1).position.set(-.26,1.44,-1.12);G.children.at(-1).scale.setScalar(.82);
 G.add(plate('B 4 JAJ',.42,.15,0,.44,1.71,0,{bg:'#17141d',c:'#fff',b:'#fff',z:66}));
 for(const s of[-1,1]){const t=plate('GASPOL!',.62,.19,s*.838,.50+.0,-.02,s*PI/2,{bg:O,c:'#fff',s:K,i:1,z:96});t.position.y=.86;t.position.z=-.62+.0;t.visible=false;G.add(t)}
 // ---- pengemudi: mesh pahatan (people.js) ----
 const D=new THREE.Group(),H=new THREE.Group();D.position.set(0,1.92,-.08);H.position.set(0,.83,.03);H.scale.setScalar(.95);D.add(H);G.add(D);
 return{G,D,H,who:'jaja',iris:'#5e3218',sc:.90,dy:1.92,wheels:[[0,1.20,.90,.8],[-.93,-.80,1.02,1.05],[.93,-.80,1.02,1.05]],fire:[[0,.80,-1.90,1.7],[-.62,1.38,-1.74,.8],[.62,1.38,-1.74,.8]],lean:.05}}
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
 return{G,D,H,who:'mimin',iris:'#6a3a1e',sc:1.06,wheels:[[0,1.06,.90,.62],[0,-.80,.98,.86]],fire:[[-.52,.72,-1.42,1.0],[.52,.72,-1.42,1.0]],lean:.30,tick(T,k){const on=(T*2.6)%1<.55;/* sein selalu kebalikan arah belok */const r=k>.12?1:k<-.12?-1:1;sL.visible=on&&r>0;sR.visible=on&&r<0}}}
