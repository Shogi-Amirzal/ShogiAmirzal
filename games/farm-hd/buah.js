// Kebun buah di belakang rumah Kakek: enam pohon yang tumbuh dari bibit dan berbuah terus
import {THREE,Bd,VC,box,cyl,sph,lump,TAU} from './lib.js';
export const PAGAR=[11,23,21],PINTU=[19,20],SPOT=[[13.3,23.4],[16.8,23.4],[21.9,23.4],[13.3,26.5],[16.8,26.5],[21.9,26.5]],
 JENIS=[['🍎','Apel',500,25],['🍊','Jeruk',600,30],['🥭','Mangga',700,35],['🍒','Ceri',850,40]],BESAR=8,JEDA=3,HASIL=3;
const DW=[['#4f9a3c','#5fae45','#74bd55'],['#3f8f45','#4fa34e','#68b85c'],['#3c8a3a','#4a9c42','#62b04c'],['#e79ab8','#f2b4cb','#d9819f']],BC=['#dc3a34','#f59a24','#f5b32e','#c91f45'];
// gumpal daun tiap jenis: x, y, z, jari-jari
const LOB=[[[0,2.15,0,.98],[.58,1.95,.2,.66],[-.58,2,.12,.68],[.05,1.85,.6,.55],[.1,2.72,-.1,.58]],[[0,2.1,0,1.02],[.5,1.8,.35,.6],[-.5,1.82,.3,.6],[0,1.85,-.55,.6],[.1,2.6,.05,.5]],[[0,2.25,0,.95],[.62,1.85,.15,.62],[-.62,1.9,-.1,.66],[.1,1.75,.62,.58],[-.15,2.75,-.1,.6]],[[0,2.2,0,.84],[.7,2.0,.1,.62],[-.7,2.05,.05,.62],[.25,2.65,-.1,.6],[-.3,1.8,.5,.52]]];
// k: 0 bibit, 1 kecil, 2 remaja, 3 besar
export function pohon(j,k){const b=new Bd(.5),D='#8a5f3c';
 if(k===0){b.add(cyl(.42,.5,.14,14),'#6b4630',0,.07,0).add(cyl(.02,.03,.62,6),'#8fb04a',0,.42,0);for(const[x,y,r]of[[.13,.46,-.5],[-.13,.56,.5],[.1,.68,-.7],[-.08,.76,.8]])b.add(box(.24,.04,.13,.02),DW[j][1],x,y,0,{rz:-r,sw:.04});b.add(box(.05,.95,.05,.015),'#c79a5e',.24,.48,-.06).add(box(.24,.035,.035,.01),'#d8c08a',.12,.62,-.03)}
 else{const s=[0,.52,.78,1.08][k],h=1.35*s;b.add(cyl(.12*s,.21*s,h,9),D,0,h/2,0,{j:.05});for(const a of[.6,2.7,4.7])b.add(cyl(.05*s,.09*s,.62*s,7),D,Math.cos(a)*.2*s,h*.98,Math.sin(a)*.2*s,{rz:-Math.cos(a)*.7,rx:Math.sin(a)*.7});
  const L=LOB[j];
  L.forEach(([x,y,z,r],i)=>b.add(lump(1,2,.09,i+j*3),DW[j][i%3],x*s,y*s,z*s,{s:[r*s,r*s*.86,r*s*.94],g:.72,sw:.03}))}
 return b.mesh(VC)}
// titik buah tepat di permukaan daun bagian depan
// letak buah; n dibatasi supaya yang terlihat = yang jatuh = yang bisa dipungut
export const titik=(j,n=3)=>titikS(j).filter((_,i)=>[0,2,6].slice(0,n).includes(i));
const titikS=j=>{const L=LOB[j],S=1.08,R=[];for(let n=0;n<8;n++){const[x,y,z]=L[n%5],a=[-.5,.35,-.35,.15,-.1,.75,.9,-.95][n],e=[.05,.2,.1,-.05,.15,.35,-.1,.3][n],d=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];let u=.1;for(;u<2.4;u+=.04){const q=[x+d[0]*u,y+d[1]*u,z+d[2]*u];if(!L.some(([X,Y,Z,r])=>Math.hypot((q[0]-X)/r,(q[1]-Y)/(r*.86),(q[2]-Z)/(r*.94))<1))break}R.push([(x+d[0]*u)*S,(y+d[1]*u)*S,(z+d[2]*u)*S])}return R};
export function buah(j){const b=new Bd(.5).bare(),c=BC[j];if(j===3){for(const s of[-1,1])b.add(sph(1,10),c,s*.09,0,0,{s:.085,g:.85}).add(cyl(.01,.01,.18,5),'#5d8a3a',s*.05,.12,0,{rz:s*.4})}else if(j===2)b.add(sph(1,12),c,0,0,0,{s:[.13,.18,.12],rz:.25,g:.8}).add(sph(1,8),'#e8643a',.04,.06,.05,{s:[.08,.1,.08]}).add(cyl(.012,.015,.09,5),'#6b4a2a',0,.2,0);else b.add(sph(1,12),c,0,0,0,{s:.145,g:.82}).add(cyl(.012,.015,.09,5),'#6b4a2a',0,.17,0).add(box(.11,.02,.06,.01),'#6fb04a',.05,.19,0,{rz:.4});return b.mesh(VC,false)}
// lahan yang belum dibersihkan: tunggul tua, semak, dan rumput liar
export function liar(i){const b=new Bd(.5);b.add(cyl(.34,.44,.5,11),'#7d5a3c',0,.25,0,{j:.06}).add(cyl(.29,.29,.04,11),'#d9b987',0,.51,0).add(cyl(.16,.16,.05,9),'#b88f5c',0,.52,0);for(let k=0;k<8;k++){const a=k*TAU/8+i,r=.62+.12*(k&1);b.add(lump(1,1,.2,k),['#5f8a3a','#7f9a45','#4f7a34','#94a552'][k&3],Math.cos(a)*r,.2+.08*(k%3),Math.sin(a)*r*.85,{s:[.34,.3,.32],sw:.03})}for(let k=0;k<9;k++){const a=k*2.4;b.add(box(.05,.62,.025,.008),['#98a84a','#b3b05a'][k&1],Math.cos(a)*.75,.4,Math.sin(a)*.6,{rz:-Math.cos(a)*.35,rx:Math.sin(a)*.3,sw:(p,u)=>.09*u})}return b.mesh(VC)}
export function hiasan(g,hAt){const b=new Bd();for(const[x,z]of SPOT)for(let i=0;i<9;i++){const a=i*TAU/9;b.add(lump(1,0,.12,i%5),['#b9ad9c','#a99d8d','#c8bdac'][i%3],x+Math.cos(a)*.74,hAt(x,z)+.05,z+Math.sin(a)*.66,{s:[.15,.11,.13],ry:a})}
 // papan nama dan keranjang
 const y=hAt(18.1,28.2);b.add(box(.12,1.2,.12,.03),'#9a6a3e',17.7,y+.6,28.6).add(box(.12,1.2,.12,.03),'#9a6a3e',18.6,y+.6,28.6).add(box(1.3,.5,.1,.04),'#d9ab6c',18.15,y+1.05,28.62);[['#dc3a34',-.32],['#f59a24',0],['#c91f45',.32]].forEach(([c,x])=>b.add(sph(1,10),c,18.15+x,y+1.05,28.72,{s:[.13,.13,.07]}));
 b.add(cyl(.34,.27,.34,12),'#c08a4e',21.2,y+.17,28.4);for(let i=0;i<6;i++)b.add(sph(1,9),['#dc3a34','#f59a24','#f5b32e'][i%3],21.2+Math.cos(i*1.1)*.17,y+.37,28.4+Math.sin(i*1.1)*.17,{s:.11});
 g.add(b.mesh(VC))}

// pohon besar keemasan: batang gemuk berakar, tajuk lebar berlapis
export function pohonBesar(i){const b=new Bd(.5),D='#7a5233',G_=['#e0a63a','#efbf4c','#f6d266','#d9923a'];b.add(cyl(.34,.62,2.3,11),D,0,1.1,0,{j:.05});for(let k=0;k<6;k++){const a=k*TAU/6+i;b.add(cyl(.05,.2,1.1,7),D,Math.cos(a)*.62,.2,Math.sin(a)*.58,{rz:Math.cos(a)*1.05,rx:-Math.sin(a)*1.05})}for(const a of[.5,2.6,4.4])b.add(cyl(.1,.2,1.3,8),D,Math.cos(a)*.42,2.35,Math.sin(a)*.4,{rz:-Math.cos(a)*.75,rx:Math.sin(a)*.75});
 [[0,3.5,0,1.25],[1.15,3.05,.2,.95],[-1.15,3.1,.1,.98],[.35,2.9,1.0,.92],[-.5,2.85,.9,.85],[.1,3.0,-1.0,.95],[.45,4.3,.1,.85],[-.45,4.2,-.1,.8]].forEach(([x,y,z,r],k)=>b.add(lump(1,2,.1,k+i*3),G_[(k+i)%4],x,y,z,{s:[r,r*.84,r*.95],g:.7,sw:.035}));return b.mesh(VC)}
