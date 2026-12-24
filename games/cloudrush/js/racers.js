// GASPOL! pembalap manusia dan kendaraan jalanan
import {THREE,TAU,clamp,lerp,LOWQ,KP,SGN,Bd,box,cyl,sph,cap,tor,lathe,tube} from './engine.js';
const PI=Math.PI,cone=(r,h,n=12)=>cyl(0,r,h,n),CR={sw:1,g:1},GD={sw:1,g:1},MT={lf:1,g:.8},SK={lf:.62,g:.93};
/* bola yang dipahat: f(x,y,z) mengembalikan titik baru; sambungan di belakang */
function sculpt(f,a=LOWQ?24:40,b=LOWQ?16:28){const G=new THREE.SphereGeometry(1,a,b).rotateY(-PI/2),p=G.attributes.position;for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0],q[1],q[2])}G.computeVertexNormals();const n=G.attributes.normal;for(let j=0;j<=b;j++){const u=j*(a+1),v=u+a,x=n.getX(u)+n.getX(v),y=n.getY(u)+n.getY(v),z=n.getZ(u)+n.getZ(v),l=Math.hypot(x,y,z)||1;n.setXYZ(u,x/l,y/l,z/l);n.setXYZ(v,x/l,y/l,z/l)}const g=G.toNonIndexed();g.computeBoundingBox();return g}
const lid=(r,t)=>{const g=new THREE.SphereGeometry(r,18,10,0,TAU,0,t).toNonIndexed();g.computeBoundingBox();return g};
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function text(t,w,h,o={}){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.fillStyle=o.bg||'#1d1a24';g.fillRect(0,0,w,h);if(o.b){g.strokeStyle=o.b;g.lineWidth=8;g.strokeRect(6,6,w-12,h-12)}g.textAlign='center';g.textBaseline='middle';const L=t.split('\n');L.forEach((s,i)=>{let z=o.z||60;do{g.font=`${o.i?'italic ':''}800 ${z}px "Baloo 2",system-ui,sans-serif`;z-=2}while(g.measureText(s).width>w-36&&z>10);const y=h*(i+.55)/L.length;if(o.s){g.lineJoin='round';g.lineWidth=10;g.strokeStyle=o.s;g.strokeText(s,w/2,y)}g.fillStyle=o.c||'#fff';g.fillText(s,w/2,y)});const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;return SGN({map:T,emissive:'#fff',emissiveMap:T,emissiveIntensity:.25})}
/* kepala: tinggi sekitar .9, menghadap +z */
function headG(o){const b=new Bd(),s=o.skin,sd=new THREE.Color(s).multiplyScalar(.80),R=.42,ch=new THREE.Color(o.blush||'#e0604a'),base=new THREE.Color(s);
 const F=(x,y,z)=>{const low=ss(.05,-.9,y),jaw=1-(o.jaw??.20)*low,ck=Math.exp(-((Math.abs(x)-.56)**2+(y+.28)**2)*9)*Math.max(0,z)*(o.cheek??.10);return[x*R*(.96+ck)*jaw,y*R*(1.06+(o.long||0)),z*R*(.97+ck*.9)*(1-.05*low)+low*low*.045*Math.max(0,z)]};
 b.add(sculpt(F),s,0,0,0,{...SK,cf:v=>{const x=Math.abs(v.x)/R,y=v.y/R,k=Math.exp(-((x-.60)**2+(y+.26)**2)*16)*(v.z>0?1:0)*.42;return base.clone().lerp(ch,k)}});
 b.add(sculpt((x,y,z)=>[x*.13,y*.16-.40,z*.13]),sd,0,0,0,SK);
 for(const q of[-1,1]){b.add(sph(.105,14),s,q*.405,-.02,-.01,{...SK,s:[.5,1.1,.85]});b.add(sph(.06,10),sd,q*.435,-.02,.02,{...SK,s:[.4,1,.8]});
  const ex=q*.158,ey=.055;b.add(sph(.112,20),'#ffffff',ex,ey,.318,{g:1,lf:.2,s:[.95,1.14,.72]});b.add(sph(.068,16),o.iris||'#5a3216',ex-q*.012+(o.look||0),ey-.004,.372,{g:1,lf:.1,s:[1,1.06,.52]});b.add(sph(.042,14),'#120b0c',ex-q*.012+(o.look||0),ey-.004,.396,{g:1,lf:.1,s:[1,1.05,.45]});b.add(sph(.016,8),'#ffffff',ex-q*.012+.022,ey+.030,.412,{g:1,em:.5});
  b.add(lid(.121,PI*(o.lid||.33)),o.shade||sd,ex,ey,.316,{lf:.6,g:1,s:[.98,1.12,.76],rx:.62,rz:q*(o.tilt||0)});if(o.lash)for(let i=0;i<4;i++)b.add(cone(.012,.075,5),'#1a1016',ex+q*(.03+i*.026),ey+.093-i*.017,.385-i*.018,{rz:-q*(.25+i*.28),rx:.7,lf:1});
  b.add(cap(o.bw||.027,.13,8),o.hair,q*.162,ey+.182+(o.brow||0),.352,{rz:PI/2+q*(o.ang||.22),rx:.1,lf:1,s:[1,1,.7]})}
 b.add(sculpt((x,y,z)=>[x*.072*(1+.35*ss(.2,-.7,y)),y*.082,z*.085*(1+.25*ss(.3,-.6,y))]),sd.clone().lerp(base,.55),0,-.062,.408,SK);for(const q of[-1,1])b.add(sph(.036,10),sd.clone().lerp(base,.4),q*.055,-.098,.405,{...SK,s:[1,.85,1]});
 // mulut
 if(o.mouth==='shout'){b.add(sph(.13,20),o.lip||'#d32a45',0,-.225,.335,{g:1,lf:.25,s:[1.0,.86,.55]});b.add(sph(.105,18),'#4a0f18',0,-.225,.362,{g:1,lf:.8,s:[1.0,.84,.50]});b.add(sph(.075,14),'#ff7d8a',0,-.268,.378,{g:1,lf:.4,s:[1,.55,.5]});b.add(sph(.09,18),'#fffdf5',0,-.176,.374,{g:1,lf:.2,s:[.95,.30,.50]})}
 else{b.add(sph(.15,20),'#4a1218',0,-.205,.318,{g:1,lf:.8,s:[1.05,.50,.58]});b.add(sph(.138,20),'#fffdf5',0,-.185,.328,{g:1,lf:.2,s:[1.02,.34,.58]});b.add(sph(.1,14),s,0,-.285,.342,{...SK,s:[1.0,.34,.55]})}
 return b}
function hand(b,s,x,y,z,ry=0,sc=1){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sc,sc,sc));b.add(sph(.092,14),s,0,0,0,{...SK,m,s:[1.05,.9,1]});for(let i=0;i<4;i++)b.add(cap(.030,.055,7),s,-.063+i*.042,.02,.082,{...SK,m,rx:1.35-(i%2)*.06});b.add(cap(.032,.06,7),s,.0,-.055,.045,{...SK,m,rz:1.1})}
const limb=(b,P,r0,r1,c,o)=>{const C=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)));const n=LOWQ?8:14;for(let i=0;i<n;i++){const a=C.getPoint(i/n),e=C.getPoint((i+1)/n),d=e.clone().sub(a),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),u=i/n,u2=(i+1)/n;b.add(cyl(lerp(r0,r1,u2),lerp(r0,r1,u),l*1.06,12),c,0,0,0,{...o,g:1,m:new THREE.Matrix4().compose(a.clone().add(e).multiplyScalar(.5),q,new THREE.Vector3(1,1,1))});b.add(sph(lerp(r0,r1,u2)*.995,12),c,e.x,e.y,e.z,{...o,g:1})}};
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
 // ---- badan abang ----
 const D=new THREE.Group();D.position.set(0,1.92,-.08);const tb=new Bd(),sk='#b9774a',sh='#2f9e6e';
 tb.add(sculpt((x,y,z)=>[x*(.33+.05*ss(-.2,.7,y)),y*.36+.14,z*(.225+.05*ss(.3,-.6,y)*(z>0?1:0))]),sh,0,0,0,{lf:.9,g:.86,cf:v=>{const k=Math.floor((v.y+1)*13);return k%2?'#fff6e4':sh}});
 for(const s of[-1,1]){tb.add(sph(.135,16),sh,s*.315,.34,0,{lf:.9});limb(tb,[[s*.33,.34,.0],[s*.44,.24,.06]],.118,.112,sh,{lf:.9});limb(tb,[[s*.43,.25,.06],[s*.60,.16,.20],[s*.61,.30,.40]],.088,.066,sk,SK);hand(tb,sk,s*.61,.352,.415,0,1.05)}
 // handuk
 tb.add(tor(.185,.066,TAU,26),'#fffaf0',0,.44,.015,{rx:PI/2+.22,lf:1,s:[1.18,1,1.1]});for(const s of[-1,1]){tb.add(box(.125,.36,.045,.018),'#fffaf0',s*.15,.24,.255,{rx:-.10,rz:s*.06,lf:1});for(const q of[0,1])tb.add(box(.128,.022,.05,.006),q?'#2f6fd8':'#e8251c',s*.142,.13+q*.045,.268,{rx:-.10,rz:s*.06,lf:1})}
 D.add(M(tb));
 const H=new THREE.Group();H.position.set(0,.83,.03);const hr='#17110f',hb=headG({skin:'#b9774a',hair:hr,iris:'#3f2413',lid:.30,ang:.26,bw:.036,jaw:.16,cheek:.09,long:.03,brow:.012});
 // kumis tebal melengkung
 for(const s of[-1,1]){hb.add(loft([[0,.015,-.03,.035],[.05,.045,-.05,.04],[.13,.042,-.055,.03],[.20,.026,-.02,.035],[.25,.006,.03,.045]],2.2),hr,s*.005,-.130,.425,{ry:s*(PI/2-.42),lf:1})}hb.add(cap(.026,.05,8),hr,0,-.335,.375,{lf:1});
 // rambut + jambul
 hb.add(sculpt((x,y,z)=>{const f=z>.1?ss(.40,.62,y):ss(-.55,-.2,y);const r=.40+.062*f;return[x*r,y*(r+.035)+.01,z*r-.012]}),hr,0,0,0,{lf:.55,g:.9});
 for(let i=0;i<7;i++){const k=(i-3)/3;hb.add(loft([[-.12,.07,.0,.10],[.06,.085,.06,.19],[.20,.07,.13,.24],[.27,.035,.22,.28],[.24,.006,.29,.31]],2.3),i%2?'#241a16':hr,k*.20,.30-Math.abs(k)*.05,.12-Math.abs(k)*.05,{ry:k*.45,rx:-.12,lf:.45,s:[1,1.12-Math.abs(k)*.25,1]})}
 // kacamata las di dahi
 for(const s of[-1,1]){hb.add(cyl(.098,.108,.07,20),'#8a4f24',s*.115,.262,.345,{rx:PI/2-.55,lf:.6});hb.add(tor(.098,.018,TAU,22),'#ffcf3f',s*.115,.284,.375,{rx:-.55,...GD});hb.add(sph(.088,18),'#39c6ff',s*.115,.280,.370,{rx:-.55,s:[1,1,.35],sw:.7})}hb.add(tor(.425,.028,TAU,34),'#5a3216',0,.235,-.01,{rx:PI/2+.10,lf:1,s:[1,1,1.2]});
 H.add(M(hb));D.add(H);G.add(D);
 return{G,D,H,sc:.90,dy:1.92,wheels:[[0,1.20,.90,.8],[-.93,-.80,1.02,1.05],[.93,-.80,1.02,1.05]],fire:[[0,.80,-1.90,1.7],[-.62,1.38,-1.74,.8],[.62,1.38,-1.74,.8]],lean:.05}}
// =============== BU TEJO... bukan: BU MIMIN, matic dan gas melon ===============
export function matic(loft){const P='#f5247c',W='#fff6ee',K='#241f2e',G=new THREE.Group(),b=new Bd(),sk='#d99a6c';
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
 // ---- badan ibu ----
 const D=new THREE.Group();D.position.set(0,1.08,-.38);const tb=new Bd(),dc='#5b46d8',fl=[['#ffd23f','#ff6a3c'],['#ff8fc0','#fff'],['#7af0d8','#ffd23f']];
 const T=(x,y,z)=>{const hip=ss(.35,-.75,y);return[x*(.315+.11*hip),y*.40+.30,z*(.25+.09*hip)+(z>0?.05*Math.exp(-((y-.25)**2)*9):0)]};tb.add(sculpt(T),dc,0,0,0,{lf:.92,g:.85});
 // rok daster menutup paha
 for(const s of[-1,1]){limb(tb,[[s*.17,.02,.02],[s*.24,.05,.34],[s*.25,-.06,.56]],.205,.165,dc,{lf:.92});limb(tb,[[s*.25,-.08,.56],[s*.24,-.34,.62],[s*.22,-.55,.64]],.098,.072,sk,SK);tb.add(sph(.09,14),sk,s*.22,-.60,.72,{...SK,s:[.85,.55,1.6]});tb.add(box(.17,.045,.34,.02),'#2fa8e8',s*.22,-.645,.73,{lf:.9});tb.add(tor(.055,.014,PI,12),'#ffd23f',s*.22,-.60,.80,{lf:.6})}
 // bunga daster
 {let k=0;for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(y>.86||y<-.8)continue;const p=T(x,y,z),n=new THREE.Vector3(x/.32,y/.40,z/.25).normalize(),m=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n),new THREE.Vector3(1,1,1)),c=fl[k++%3];for(let q=0;q<5;q++){const t=q/5*TAU;tb.add(sph(.032,7),c[0],Math.cos(t)*.036,Math.sin(t)*.036,.004,{m,s:[1,1,.28],lf:.9,g:1})}tb.add(sph(.022,7),c[1],0,0,.010,{m,s:[1,1,.4],lf:.9,g:1})}
  for(const s of[-1,1])for(let i=0;i<5;i++){const m=new THREE.Matrix4().makeTranslation(s*(.24+(i%2?.08:-.05)),.235-i*.004-(i>3?.05:0),.10+i*.10),c=fl[i%3];for(let q=0;q<5;q++){const t=q/5*TAU;tb.add(sph(.03,7),c[0],Math.cos(t)*.034,0,Math.sin(t)*.034,{m,s:[1,.4,1],lf:.9,g:1})}tb.add(sph(.02,7),c[1],0,.006,0,{m,s:[1,.5,1],lf:.9,g:1})}}
 // lengan + gelang
 for(const s of[-1,1]){tb.add(sph(.145,16),dc,s*.30,.55,0,{lf:.92,s:[1.1,1,1]});tb.add(tor(.105,.022,TAU,20),'#ff8fc0',s*.385,.475,.05,{rz:s*.9,ry:.2,lf:.9});limb(tb,[[s*.36,.50,.02],[s*.54,.30,.26],[s*.53,.38,.70]],.100,.066,sk,SK);hand(tb,sk,s*.52,.418,.775,0,1.0);for(const q of[0,1])tb.add(tor(.076,.013,TAU,20),'#ffcf3f',s*.532,.372+q*.004,.62-q*.045,{rx:.15,...GD})}
 tb.add(tor(.14,.012,TAU,26),'#ffcf3f',0,.655,.03,{rx:PI/2+.45,...GD});
 D.add(M(tb));
 const H=new THREE.Group();H.position.set(0,1.06,.05);const hr='#2a1a16',hb=headG({skin:sk,hair:'#2a1712',iris:'#4a2a14',mouth:'shout',lip:'#e0203f',lash:1,shade:'#4fb8c8',lid:.29,tilt:.30,ang:.55,bw:.026,jaw:.06,cheek:.20,brow:-.030,blush:'#ff5f7d'});
 // rambut + rol rambut
 hb.add(sculpt((x,y,z)=>{const f=z>.15?ss(.42,.62,y):ss(-.8,-.5,y);const r=.40+.05*f;return[x*r,y*(r+.03),z*r-.015]}),hr,0,0,0,{lf:.6});for(let i=0;i<3;i++){const x=(i-1)*.19;hb.add(cyl(.062,.062,.165,16),['#ff8fc0','#7af0d8','#ff8fc0'][i],x,.315-Math.abs(i-1)*.02,.375-Math.abs(i-1)*.05,{rz:PI/2,ry:-(i-1)*.45,lf:.7});for(let q=0;q<5;q++)hb.add(tor(.064,.007,TAU,16),'#fff',x+(q-2)*.032*Math.cos((i-1)*.45),.315-Math.abs(i-1)*.02,.375-Math.abs(i-1)*.05+(q-2)*.032*Math.sin((i-1)*.45),{ry:PI/2-(i-1)*.45,lf:.7})}
 // helm bogo
 const hc='#19c2b2';hb.add(sculpt((x,y,z)=>{const e=z>0?.42+.20*z:-.32,yy=Math.max(y,e);return[x*.485,yy*.515+.045,z*.50-.025]}),hc,0,0,0,{lf:.12,g:.9});hb.add(sculpt((x,y,z)=>{const e=z>0?.43+.20*z:-.30,yy=Math.max(y,e);return Math.abs(x)<.17?[x*.488,yy*.519+.045,z*.504-.025]:[x*.2,yy*.4,z*.2]}),W,0,0,0,{lf:.12});
 hb.add(loft([[.36,.34,.20,.25],[.50,.33,.20,.245],[.60,.24,.195,.235],[.655,.06,.195,.22]],2.6),hc,0,.120,-.055,{lf:.1});for(const s of[-1,1]){hb.add(sph(.05,12),'#ffcf3f',s*.475,.09,.04,{...GD,s:[.5,1,1]});hb.add(tube([[s*.44,.0,.05],[s*.36,-.28,.12],[s*.12,-.44,.20],[0,-.455,.21]],.018,16,6),K,0,0,0,{lf:1});hb.add(sph(.038,12),'#ffcf3f',s*.425,-.145,.03,GD)}
 {const st=new Bd();}for(let q=0;q<5;q++){const t=q/5*TAU+PI/2;hb.add(cone(.05,.13,4),'#ffd23f',.30+Math.cos(t)*.05*.6,.36+Math.sin(t)*.05,.26,{rz:t-PI/2,s:[1,1,.3],ry:.85,g:1})}
 H.add(M(hb));D.add(H);G.add(D);
 return{G,D,H,sc:1.06,wheels:[[0,1.06,.90,.62],[0,-.80,.98,.86]],fire:[[-.52,.72,-1.42,1.0],[.52,.72,-1.42,1.0]],lean:.30,tick(T,k){const on=(T*2.6)%1<.55;/* sein selalu kebalikan arah belok */const r=k>.12?1:k<-.12?-1:1;sL.visible=on&&r>0;sR.visible=on&&r<0}}}
