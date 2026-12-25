import {palet,hex,kuas,glsl,MODE} from './warna.js';
// The seaside kampung around the pitch.
import {THREE,Bd,VC,VD,U,KIND,KINDV,patch,box,cyl,sph,tor,lump,tube,sky,sunDir,TAU,rr,clamp,lerp,sst} from './lib.js';
import {HL,GW,GH} from './match.js';
import {bakeFan,shade} from './rig.js';

const FONT='"Titan One",Arial Black,Arial';
const HW=8.5; // this pitch; the alley in gang.js is narrower
const pick=a=>a[Math.floor(rr(0,a.length-.001))];
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(kuas(c.getContext('2d')),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}

// ---------- coastline: signed distance, positive out at sea ----------
const COAST=new THREE.CatmullRomCurve3([[95,30],[60,25],[36,18],[25,11.5],[20.6,4],[19.6,-4],[17.4,-10.5],[11,-14.6],[5.5,-18],[-3,-22.5],[-16,-30],[-40,-40],[-95,-54]].map(p=>new THREE.Vector3(p[0],0,p[1]))).getPoints(110);
export function coast(x,z){let d=1e9,s=1;for(let i=0;i<COAST.length-1;i++){const a=COAST[i],b=COAST[i+1],ex=b.x-a.x,ez=b.z-a.z,t=clamp(((x-a.x)*ex+(z-a.z)*ez)/(ex*ex+ez*ez),0,1),dx=x-a.x-ex*t,dz=z-a.z-ez*t,q=dx*dx+dz*dz;if(q<d){d=q;s=ex*(z-a.z)-ez*(x-a.x)>0?1:-1;}}return Math.sqrt(d)*s;}
const SPAN=128,groundY=d=>d>-1.6?-.17*(d+1.6):0,SEA=-.34;

function maps(){
  const N=256,a=new Float32Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++)a[(j*N+i)*4]=coast((i+.5)/N*SPAN-SPAN/2,(j+.5)/N*SPAN-SPAN/2);
  const t=new THREE.DataTexture(a,N,N,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.uSd.value=t;
  // R grass, G path, B soft shade under things
  const Z=1024,c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d'),k=Z/SPAN;g.fillStyle='#000';g.fillRect(0,0,Z,Z);g.translate(Z/2,Z/2);g.scale(k,k);g.globalCompositeOperation='lighter';
  const soft=(x,z,rx,rz,col,a=1)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(.55,`rgba(${col},${a*.8})`);q.addColorStop(1,`rgba(${col},0)`);g.save();g.translate(x,z);g.scale(rx,rz);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();};
  const grass='255,0,0',path='0,255,0';
  for(let i=0;i<46;i++)soft(-14+rr(-34,18),-20-rr(0,9),rr(4,7),rr(2.5,5),grass,.9);
  for(let i=0;i<60;i++)soft(rr(-46,-21),rr(-20,30),rr(3,7),rr(3,7),grass,.9);
  for(let i=0;i<90;i++)soft(rr(-46,30),rr(15,46),rr(4,8),rr(4,7),grass,.95);
  for(let i=0;i<26;i++)soft(rr(-24,14),rr(11.6,13.5),rr(1,2.6),rr(.6,1.3),grass,.8);
  for(let i=0;i<16;i++)soft(rr(-24,4),rr(-14.5,-13),rr(.8,2),rr(.5,1.2),grass,.7);
  soft(23,17,7,5,grass,.6);
  g.strokeStyle='rgba(0,255,0,.9)';g.lineCap=g.lineJoin='round';g.lineWidth=3.4;g.beginPath();g.moveTo(-17,6.8);g.lineTo(-24,6.8);g.lineTo(-60,8);g.stroke();g.lineWidth=2.4;g.beginPath();g.moveTo(-21,6.5);g.quadraticCurveTo(-20,-12,-15,-12.6);g.lineTo(3,-12.6);g.stroke();
  api_shade=(x,z,rx,rz,a=.5)=>soft(x,z,rx,rz,'0,0,255',a);
  const m=new THREE.CanvasTexture(c);m.anisotropy=4;m.flipY=false;U.uMk.value=m;return m;
}
let api_shade;

// world position -> mask uv
KIND.gt=`vec2 w=vW.xz,q=w/${SPAN}.+.5;vec4 s=texture2D(uMk,q);float sd=texture2D(uSd,q).r;if(max(abs(w.x),abs(w.y))>62.){s=vec4(w.y>0.||w.x<0.?1.:0.,0.,0.,1.);sd=w.x*.6-w.y>30.?20.:-20.;}
 float n=texture2D(uNt,w*.03).r,m=texture2D(uNt,w*.21).b,f=texture2D(uNt,w*.83).b,f2=texture2D(uNt,(w+uLt*.07)*.83).b,h=texture2D(uNt,w*.37).b,h2=texture2D(uNt,(w+uLt*.14)*.37).b;
 float inC=smoothstep(.12,-.05,max(abs(w.x)-${HL}.,abs(w.y)-${HW}));
 vec3 sand=mix(vec3(.97,.80,.50),vec3(.90,.68,.38),smoothstep(.25,.8,n));sand*=.94+.12*m;
 float band=smoothstep(.46,.54,abs(fract(w.x/7.)-.5)*2.);vec3 pit=mix(vec3(.90,.70,.41),vec3(.975,.785,.49),band);pit*=.93+.13*m;
 float worn=exp(-dot(w,w)*.05)+exp(-pow(length(vec2(abs(w.x)-13.,w.y))*.30,2.));pit*=1.-.13*worn*(.5+m);
 sand=mix(sand,pit,inC);sand*=1.+(f-f2)*.42+(h-h2)*.34;
 float pb=smoothstep(.80,.86,texture2D(uNt,w*.47).g)*smoothstep(.55,.7,h);sand=mix(sand,vec3(.98,.93,.84),pb*.35*(1.-inC*.6));
 float wet=smoothstep(-1.3,.5,sd+(m-.5)*1.1+.35*sin(uT*.55));sand=mix(sand,sand*vec3(.66,.60,.56),wet*.9);sand=mix(sand,vec3(.36,.62,.60),smoothstep(1.2,5.,sd)*.85);
 // chalk lines, rubbed out here and there
 vec2 a=abs(w);float e=1e3;e=min(e,abs(max(a.x-${HL}.,a.y-${HW})));if(max(a.x-${HL}.,a.y-${HW})<.1){e=min(e,a.x);e=min(e,abs(length(w)-2.4));e=min(e,abs(length(vec2(a.x-${HL}.,w.y))-4.2));e=min(e,max(0.,length(w)-.13));e=min(e,max(0.,length(vec2(a.x-${HL-3}.6,w.y))-.10));}
 float ln=smoothstep(.10,.055,e+(f-.5)*.05)*smoothstep(.20,.42,m*.6+h*.5+.12);sand=mix(sand,vec3(1.,.98,.93),ln*.92);
 float gm=smoothstep(.36,.56,s.r+(m-.5)*.55+(f-.5)*.16)*(1.-inC)*(1.-wet),pm=smoothstep(.34,.52,s.g+(m-.5)*.40);
 vec3 gs=mix(gA,gB,smoothstep(.25,.75,n))*(.80+.30*m)*(.88+.24*f);float ed=smoothstep(.22,.40,s.r+(m-.5)*.55)*(1.-gm)*(1.-inC);
 vec3 c=mix(sand*(1.-.16*ed),gs,gm);vec2 g=w*vec2(1.3,1.6);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),u=fract(g)-.5;float k=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5),ee=max(abs(u.x),abs(u.y))+(f-.5)*.06;vec3 st=mix(vec3(.66,.53,.42),vec3(.80,.67,.53),k)*(.88+.2*m);st*=1.-.35*smoothstep(.41,.48,ee);
 c=mix(c,st,pm*(1.-inC));c*=1.-.55*s.b;c*=mix(1.,.26+.80*smoothstep(21.,5.,length(w*vec2(.85,1.25))),uN);diffuseColor.rgb=c;`;
KINDV.wt=`{vec2 p=(modelMatrix*vec4(position,1.)).xz;transformed.z+=.07*sin(p.x*.35+uT*1.1)+.06*sin(p.y*.5-uT*.9);}`;
KIND.wt=`vec2 w=vW.xz,q=w/${SPAN}.+.5;float sd=max(abs(w.x),abs(w.y))>62.?24.:texture2D(uSd,q).r;float t=uT,d=sd-.95-.42*sin(t*.55)-.2*sin(w.x*.3+w.y*.4+t*.4);
 float n=texture2D(uNt,w*.035+vec2(t*.006,-t*.004)).r,m=texture2D(uNt,w*.12+vec2(-t*.012,t*.016)).b,k=texture2D(uNt,w*.2+vec2(-t*.01,t*.02)).r;d+=(m-.5)*.9;if(d<-.35)discard;
 float dn=d+(n-.5)*3.;vec3 c=mix(vec3(.50,.93,.84),vec3(.13,.72,.80),smoothstep(0.,5.,dn));c=mix(c,vec3(.05,.42,.70),smoothstep(5.,18.,dn));
 float ca=texture2D(uNt,w*.085+(m-.5)*.10+vec2(t*.010,t*.006)).g*texture2D(uNt,w*.071-(k-.5)*.12+vec2(-t*.008,t*.011)).g;c+=ca*ca*mix(.55,.12,smoothstep(0.,9.,d))*(1.-uN*.75);
 float u=d*.34+t*.13+(n-.5)*1.3,id=floor(u),fr=fract(u),br=texture2D(uNt,vec2((w.x-w.y)*.045+id*.37,id*.21+t*.004)).r,wd=mix(.13,.04,smoothstep(.5,8.,d))*(.6+.8*k);
 float fo=smoothstep(wd,wd*.35,abs(fr-.5))*smoothstep(.42,.56,br+(k-.5)*.7)*smoothstep(11.,2.,d)*.85;fo+=smoothstep(.16,.02,abs(fr-.66))*smoothstep(.55,.66,k)*smoothstep(6.,.6,d)*.4;fo+=smoothstep(.55,.12,d+(k-.5)*.5)*smoothstep(.15,.45,k+.25);
 float gl=texture2D(uNt,w*.33+vec2(t*.03,t*.02)).b*texture2D(uNt,w*.27-vec2(t*.025,-t*.018)).r;gl=smoothstep(.44,.58,gl)*smoothstep(1.,6.,d);
 fo=clamp(fo,0.,1.);c=mix(c,vec3(.97,1.,1.)*mix(1.,.6,uN),fo);c*=mix(1.,.34,uN);diffuseColor=vec4(c,clamp(max(mix(.45,.97,smoothstep(0.,4.,dn)),fo),0.,1.)*smoothstep(-.35,-.1,d));vGl=gl*(1.-fo);normal=normalize(normal+vec3((k-.5)*.35,(m-.5)*.35,0.));`;
for(const k of['gt','wt'])if(KIND[k])KIND[k]=glsl(KIND[k]);
KINDV.fn=`{float up=step(fan.y,uCh);if(abs(fan.z-up)>.5)transformed=vec3(0.,-60.,0.);else{transformed.y+=up*abs(sin(uT*7.+fan.x))*.34;transformed.x+=sin(uT*(1.1+fract(fan.x)*.8)+fan.x)*.03*position.y;}}`;
KIND.fn=`diffuseColor.rgb*=mix(1.,.55,uN);`;

// ---------- building blocks ----------
const DK='#7a4a2c',WD='#b07a48',LT='#d9ab74',CR='#fff2d8',BB='#e3bf6d';
const at=(x,z,ry=0,y=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
const prism=(w,h,d)=>{const s=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,h)]),g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);const q=g.index?g.toNonIndexed():g;q.computeBoundingBox();return q;};
function roof(b,m,w,d,y,rise,col,o={}){const half=d/2,a=Math.atan2(rise,half),sl=Math.hypot(half,rise),rows=o.rows||6,n=Math.round(w/(o.tw||.42));
  for(const s of[-1,1])for(let r=0;r<rows;r++){const u=(r+.5)/rows;for(let i=0;i<n;i++)b.add(box(w/n-.015,.11,sl/rows+.09,.045),o.zinc?(i%2?col:shade(col,-.05)):col,-w/2+(i+.5)*w/n,y+rise*(1-u)+.07+.012*(r%2),s*half*u,{m,rx:s*a,j:o.zinc?.05:.24,g:.92});}
  b.add(box(w+.16,.17,.26,.08),shade(col,-.08),0,y+rise+.12,0,{m});for(const s of[-1,1])b.add(box(.1,.12,sl*2*.0+.1,.02),DK,s*w/2,y+rise,0,{m});}
function windowBox(b,m,x,y,z,o){b.add(box(1.14,1.02,.12,.04),CR,x,y,z,{m}).add(box(.92,.80,.14,.03),'#4a9ac0',x,y,z+.01,{m,em:.8}).add(box(.06,.80,.17,.02),CR,x,y,z+.015,{m}).add(box(.92,.06,.17,.02),CR,x,y+.08,z+.015,{m});
  for(const s of[-1,1]){b.add(box(.32,.98,.08,.03),o,x+s*.73,y,z+.05,{m});for(let i=0;i<4;i++)b.add(box(.24,.05,.05,.015),shade(o,.08),x+s*.73,y-.33+i*.22,z+.10,{m});}
  b.add(box(1.1,.2,.28,.06),WD,x,y-.62,z+.14,{m});for(let i=0;i<7;i++)b.add(sph(rr(.08,.12),8),['#ff7f9f','#ffd34f','#ffffff','#ff6b57','#58a94a'][i%5],x-.45+i*.15,y-.46+rr(-.03,.03),z+.16,{m});}
export function house(b,x,z,ry,o){const m=at(x,z,ry),{w=5,h=2.6,d=3.8,wall='#f7d9a0',rf='#c7603f',ac='#2f8f8a'}=o,A=(g,c,X,Y,Z,q={})=>b.add(g,c,X,Y,Z,{m,...q});
  A(box(w+.35,.34,d+.35,.09),'#b7a793',0,.17,0);A(box(w,h,d,.12),wall,0,.3+h/2,0,{g:.80});A(box(w+.04,.5,d+.04,.1),shade(wall,-.13),0,.55,0);
  for(const s of[-1,1])for(const t of[-1,1])A(box(.2,h,.2,.05),CR,s*w/2,.3+h/2,t*d/2);
  const y=.3+h,rise=o.rise||1.35;b.add(prism(w-.1,rise*d/(d+1.1),d-.05),shade(wall,-.03),0,y,0,{m,g:.8});roof(b,m,w+.8,d+1.1,y-.08,rise,rf,o);
  for(const s of[-1,1])A(cyl(.24,.24,.1,14),CR,s*(w/2-.0),y+.42,0,{rz:Math.PI/2}).add(cyl(.16,.16,.13,14),ac,s*w/2,y+.42,0,{m,rz:Math.PI/2});
  const F=d/2;A(box(1.12,1.92,.12,.04),CR,0,1.26,F).add(box(.90,1.76,.14,.04),ac,0,1.2,F+.02,{m});for(const p of[[0,1.62],[0,.85]])A(box(.62,.58,.05,.03),shade(ac,-.06),p[0],p[1],F+.09);A(sph(.05,8),'#f2c14e',.33,1.2,F+.12);
  if(w>4)for(const s of[-1,1])windowBox(b,m,s*w*.315,1.62,F,o.sh||ac);
  // veranda
  const vd=1.35,vw=w*.98;A(box(vw,.16,vd,.05),'#cdbba4',0,.22,F+vd/2);for(let i=0;i<4;i++){const X=-vw/2+.12+i*(vw-.24)/3;A(box(.13,2.05,.13,.035),CR,X,1.32,F+vd-.12);}
  A(box(vw,.12,.12,.03),CR,0,2.34,F+vd-.12);const n=Math.round(vw/.4);for(let r=0;r<3;r++)for(let i=0;i<n;i++)A(box(vw/n+.02,.09,.60,.04),o.awn?(i%2?'#fff6e6':o.awn):rf,-vw/2+(i+.5)*vw/n,2.68-r*.13,F+.12+r*.5,{rx:.26,j:o.awn?0:.2,g:.94});
  api_shade(x,z,w*.62,d*.78,.55);
}
function palm(b,c,x,z,h,lx,lz=0){for(let i=0;i<13;i++){const u=i/13;b.add(cyl(.17-.07*u,.21-.07*u,h/13+.07,9),i%2?'#b08a5c':'#99744a',x+lx*u*u,u*h+h/26+groundY(coast(x,z)),z+lz*u*u,{rz:-Math.atan2(2*lx*u,h),rx:Math.atan2(2*lz*u,h),j:.1});}
  const px=x+lx,pz=z+lz;for(let k=0;k<11;k++){const an=k/11*TAU+rr(-.1,.1),up=k%2,L=up?1.8:2.3;
    for(let i=0;i<9;i++){const u=(i+.5)/9,r=u*L,y=h+.12+(up?.95:.55)*Math.sin(u*2.1)-(up?.9:1.35)*u*u,t=Math.atan(((up?.95:.55)*2.1*Math.cos(u*2.1)-(up?1.8:2.7)*u)/L),wd=.80*Math.sin(Math.PI*clamp(u*.86+.10,0,1))**.75;
      for(const s of[-1,1])c.add(box(L/9+.22*u+.08,.035,wd*.52+.04,.015),(i+k)%2?'#4c9f47':'#62b352',px+Math.cos(an)*r-Math.sin(an)*s*wd*.24,y-.06,pz+Math.sin(an)*r+Math.cos(an)*s*wd*.24,{ry:-an,rz:t,rx:s*.42,g:.86,sw:.03*u});}}
  for(let i=0;i<5;i++)b.add(sph(.17,10),i%2?'#7da83c':'#93b84a',px+Math.cos(i*1.26)*.24,h-.12,pz+Math.sin(i*1.26)*.24);api_shade(x,z,1,1,.5);}
function banana(b,c,x,z,s=1){b.add(cyl(.10*s,.16*s,1.5*s,9),'#93a94c',x,.75*s,z);for(let k=0;k<8;k++){const an=k/8*TAU+rr(-.2,.2),L=1.9*s;for(let i=0;i<6;i++){const u=(i+.5)/6,wd=.62*s*Math.sin(Math.PI*clamp(u*.9+.08,0,1))**.6;c.add(box(L/6+.06,.03,wd,.012),i%2?'#5fae47':'#72bf52',x+Math.cos(an)*L*u*.75,1.4*s+1.0*s*Math.sin(u*2.4)-.35*u*u,z+Math.sin(an)*L*u*.75,{ry:-an,rz:Math.cos(u*2.4)*1.0-.35*u,sw:.05*u,g:.88});}}api_shade(x,z,1.1,1.1,.5);}
function bush(b,x,z,s=1,fl){for(let i=0;i<4;i++)b.add(lump(.42*s,2,.10,i+Math.floor(x*3)%7),['#4e9a45','#65b04f','#7cc05a'][i%3],x+rr(-.4,.4)*s,.22*s+rr(0,.16)*s,z+rr(-.25,.25)*s,{g:.62});if(fl)for(let i=0;i<9;i++)b.add(sph(.06*s,7),pick(fl),x+rr(-.62,.62)*s,rr(.38,.72)*s,z+rr(-.1,.5)*s);api_shade(x,z,1.1*s,.8*s,.5);}
function motor(b,x,z,ry,c){const m=at(x,z,ry),A=(g,k,X,Y,Z,q={})=>b.add(g,k,X,Y,Z,{m,...q});for(const s of[-.62,.62])A(tor(.27,.085,TAU,20),'#2b2b32',s,.35,0).add(cyl(.10,.10,.09,12),'#d5dade',s,.35,0,{m,rx:Math.PI/2}).add(box(.46,.09,.17,.04),c,s,.66,0,{m});
  A(box(.72,.30,.28,.12),c,-.18,.62,0);A(box(.72,.14,.27,.06),'#2b2630',-.26,.85,0,{rz:.05});A(box(.16,.62,.32,.07),c,.42,.80,0,{rz:.30});A(box(.32,.10,.24,.04),'#8a8f98',-.05,.36,0);A(box(.05,.36,.05,.02),'#8a8f98',.40,1.15,0,{rz:.3});A(box(.05,.05,.60,.02),'#33333a',.34,1.28,0);A(sph(.10,12),'#fff3c4',.55,1.13,0,{em:.7});for(const s of[-1,1])A(cyl(.05,.05,.02,10),'#d5dade',.38,1.42,s*.24,{rz:1.2});api_shade(x,z,1.1,.7,.5);}
function sign(tx,m,w,h,bg,fg,t1,t2,scene){const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),patch(new THREE.MeshLambertMaterial({map:canvas(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=7;g.strokeRect(9,9,W-18,H-18);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=H*(t2?.46:.6);do{g.font=`${s}px ${FONT}`;s-=2;}while(g.measureText(t1).width>W-50);g.fillText(t1,W/2,H*(t2?.42:.53));if(t2){g.font=`700 ${H*.17}px "Baloo 2",Arial`;g.fillText(t2,W/2,H*.78,W-50);}})}),'chr'));me.applyMatrix4(m);me.receiveShadow=true;scene.add(me);return me;}

export function goatMesh(){const g=new THREE.Group(),b=new Bd().bare(),W='#fff6e8',T='#c98a55';
  b.add(sph(1,18),W,0,.62,0,{s:[.27,.26,.42]}).add(sph(1,14),T,.06,.68,-.14,{s:[.23,.21,.24]}).add(sph(1,10),W,0,.80,-.42,{s:[.05,.05,.12],rx:.7});for(const x of[-.15,.15])for(const z of[-.24,.26])b.add(cyl(.062,.052,.44,9),W,x,.26,z).add(cyl(.058,.062,.09,9),'#5a4034',x,.05,z);
  b.add(tor(.20,.04,TAU,18),'#e2382f',0,.86,.34,{rx:1.15}).add(sph(.06,10),'#ffc93c',0,.70,.47);g.add(b.mesh(VC));
  const h=new THREE.Group(),q=new Bd().bare();h.position.set(0,.90,.40);q.add(cyl(.12,.16,.30,12),W,0,-.02,-.02,{rx:.45}).add(box(.30,.30,.34,.12),W,0,.20,.10).add(box(.21,.17,.20,.07),'#f6d3b4',0,.12,.30).add(box(.09,.05,.03,.015),'#5a3a30',0,.17,.405);
  for(const s of[-1,1])q.add(box(.05,.09,.03,.014),'#2a1712',s*.10,.25,.275).add(box(.07,.05,.22,.025),T,s*.21,.22,.02,{ry:s*1.0,rz:s*-.35}).add(cyl(.028,.045,.15,9),'#d9c39a',s*.085,.42,.02,{rx:-.35,rz:s*-.12}).add(cyl(.004,.028,.15,9),'#c4a978',s*.10,.53,-.07,{rx:-.95,rz:s*-.12});
  q.add(cyl(.05,.012,.16,8),'#fff',0,-.02,.33);h.add(q.mesh(VC));g.add(h);g.userData.head=h;return g;}
export function trophyMesh(){const b=new Bd().bare(),G='#ffc93c';b.add(box(.34,.12,.34,.03),'#6b3410',0,.06,0).add(box(.27,.08,.27,.03),'#8a4a1c',0,.16,0).add(cyl(.05,.10,.16,14),G,0,.27,0).add(sph(.07,12),G,0,.35,0).add(cyl(.20,.08,.26,20),G,0,.50,0).add(cyl(.225,.21,.05,20),'#ffe08a',0,.64,0).add(sph(.14,16),'#ffffff',0,.70,0);for(const s of[-1,1])b.add(tor(.10,.022,TAU,16),G,s*.21,.52,0);return b.mesh(VC);}
function hen(c){const b=new Bd().bare();b.add(sph(1,14),c,0,.27,0,{s:[.15,.15,.20]}).add(sph(.095,12),c,0,.46,.15).add(box(.03,.09,.10,.015),'#e8473a',0,.57,.14).add(cyl(.0,.032,.09,6),'#f2a53c',0,.45,.27,{rx:Math.PI/2}).add(box(.035,.06,.03,.01),'#e8473a',0,.39,.235).add(box(.05,.22,.13,.02),'#3f4f3a',0,.42,-.20,{rx:-.5});for(const s of[-1,1])b.add(sph(.016,6),'#222',s*.075,.48,.20).add(box(.025,.16,.025,.006),'#e0901c',s*.06,.08,0).add(sph(1,10),shade(c,-.06),s*.14,.28,-.02,{s:[.04,.10,.15]});return b.mesh(VC);}
function jukung(c1,c2){const b=new Bd().bare(),n=11;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,w=.62*Math.sqrt(1-u*u*.92),y=.32*u*u;b.add(box(.50,.42,w*2,.10),c1,u*2.4,.30+y,0,{rz:u*.24}).add(box(.50,.12,w*2+.08,.04),c2,u*2.4,.52+y,0,{rz:u*.24});if(Math.abs(u)<.75)b.add(box(.48,.06,w*2-.18,.02),DK,u*2.4,.57+y,0);}
  for(const u of[-1.1,0,1.0])b.add(box(.20,.07,1.1,.02),LT,u,.66,0);for(const s of[-1,1]){b.add(tube([[-2,.12,s*1.75],[0,.05,s*1.8],[2.1,.22,s*1.75]],.09,12,8),BB,0,0,0);for(const u of[-1.2,1.2])b.add(tube([[u,.66,0],[u,.86,s*1.0],[u,.16,s*1.76]],.045,10,6),WD,0,0,0);}
  b.add(cyl(.05,.06,2.7,9),WD,.35,1.8,0);b.add(sph(.075,10),'#fff',2.42,.72,.2).add(sph(.075,10),'#fff',2.42,.72,-.2).add(sph(.04,8),'#222',2.47,.72,.23).add(sph(.04,8),'#222',2.47,.72,-.23);
  const s=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(0,2.0),new THREE.Vector2(-1.9,.15)]),g=new THREE.ShapeGeometry(s,6);g.computeBoundingBox();const f=g.index?g.toNonIndexed():g;f.computeBoundingBox();b.add(f,'#fff',.32,1.0,0,{cf:p=>new THREE.Color(Math.floor(p.y*2.4)%2?c2:'#fff6e6'),g:1});return b.mesh(VD);}

export function makeSky(scene){
  const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},s:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},n:U.uN,t:U.uT,uNt:U.uNt};
  const dome=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 a,b,c,s,sc;uniform float n,t;uniform sampler2D uNt;void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 k=mix(c,b,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.12,.62,y));float q=max(0.,dot(v,normalize(s)));k+=sc*(pow(q,6.)*.22+pow(q,60.)*.45+smoothstep(.9994,.9997,q)*2.);
    vec2 p=v.xz/(v.y+.22);float f=texture2D(uNt,p*.07+vec2(t*.0012,0.)).r*.6+texture2D(uNt,p*.19+vec2(t*.002,0.)).r*.3+texture2D(uNt,p*.5).b*.14;float cl=smoothstep(.52,.70,f)*smoothstep(.0,.12,v.y);k=mix(k,mix(vec3(1.,.97,.92),sc,.25)*(1.-.78*n),cl*.75);
    if(n>.5&&v.y>.05){vec2 g=floor(p*42.);float h=fract(sin(dot(g,vec2(12.98,78.23)))*4375.5);k+=step(.985,h)*(.5+.5*sin(t*2.+h*900.))*.8*(1.-cl);}gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`}));dome.renderOrder=-1;scene.add(dome);
  return skyU;}
export function crowd(scene,spots,q){
    const SK=['#dba278','#f3c293','#b98058','#ffdab4'],HR=['short','spike','curly','pony','bob','cap','peci','fade','caping','bun','bucket','long'],SH=['#e2483d','#2f8fc4','#ffc23c','#3fa36a','#fff4e0','#f0629a','#7a3f9e','#f08a3c'].map(c=>hex(c,.9));
    const lib=HR.map((h,k)=>{const L={skin:SK[k%4],hair:h,hc:['#2a1a14','#4a2a1c'][k%2],cap:SH[(k+2)%8],fem:['pony','bob','bun'].includes(h),shoe:k%3?0:'#fff',big:k%5===2?1.25:1};const T={shirt:SH[k%8],alt:'#fff4e0',shorts:pick(['#3d4a6e','#7a5230','#4a4458','#fff4e0']),sock:'#fff',kit:''};return[bakeFan(L,T,false,q>1?.36:.28),bakeFan(L,T,true,q>1?.36:.28)];});
    const P=[],N=[],C=[],A=[],I=[];const v=new THREE.Vector3(),M=new THREE.Matrix4(),nm=new THREE.Matrix3();spots.forEach(([x,y,z,ry,s],k)=>{const L=lib[(k*5+((k/12)|0))%12],ph=rr(0,60),th=rr(.12,.95);M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s));nm.getNormalMatrix(M);if(!y)api_shade(x,z,.4,.35,.4);
      for(let up=0;up<2;up++)for(const g of L[up]){const o=P.length/3,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,white=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.getX(i),c.getY(i),c.getZ(i));A.push(ph,th,up);}for(let i=0;i<g.index.count;i++)I.push(o+g.index.getX(i));}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('fan',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);const m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial({vertexColors:true}),'fn'));m.frustumCulled=false;m.receiveShadow=true;scene.add(m);}

export async function buildWorld(scene,q=1){
  const anim=[],rest=()=>new Promise(r=>setTimeout(r,0));
  scene.background=new THREE.Color();const hemi=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight();scene.add(hemi,sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(q>1?2048:1536,q>1?2048:1536);Object.assign(sun.shadow.camera,{left:-23,right:23,top:19,bottom:-17,near:2,far:95});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=2.4;
  const old=U.uMk.value,mask=maps();U.uMk.value=old||mask;U.gA.value.copy(palet('#74b04c'));U.gB.value.copy(palet('#a6cc62'));U.uFr.value.set(70,240);U.uSat.value=1.10;
  const S=new Bd(),K=new Bd(),E=new Bd(),V=new Bd(),shadeAt=api_shade;

  // ---- goals of bamboo ----
  for(const s of[-1,1]){const x=s*HL,D=1.35;const bam=(h,X,Y,Z,o={},r=.085)=>{S.add(cyl(r,r*1.06,h,12),BB,X,Y,Z,{g:.9,...o});};
    for(const z of[-GW,GW]){bam(GH+.1,x,GH/2,z);for(let y=.4;y<GH;y+=.5)S.add(cyl(.105,.105,.055,12),'#b8913f',x,y,z);S.add(lump(.24,2,.1,3),'#b0a89c',x,.02,z,{s:[1,.5,1]});bam(GH*.80,x+s*D,GH*.40,z,{},.06);S.add(tube([[x,GH-.02,z],[x+s*D,GH*.80,z]],.05,4,8),BB,0,0,0);S.add(cyl(.12,.12,.22,12),'#e2382f',x,GH-.04,z).add(cyl(.122,.122,.09,12),'#ffffff',x,GH-.04,z);}
    S.add(cyl(.085,.085,GW*2+.5,12),BB,x,GH,0,{rx:Math.PI/2,g:.9});for(let z=-GW+.4;z<GW;z+=.55)S.add(cyl(.105,.105,.055,12),'#b8913f',x,GH,z,{rx:Math.PI/2});S.add(cyl(.05,.05,GW*2,9),BB,x+s*D,GH*.80,0,{rx:Math.PI/2}).add(cyl(.05,.05,GW*2,9),BB,x+s*D,.05,0,{rx:Math.PI/2});shadeAt(x+s*.5,0,1.4,GW+.4,.22);}
  // ---- half-buried tyres, the classic kampung touchline ----
  const TY=['#e2483d','#fff4e0','#2f8fc4','#fff4e0','#ffc23c','#fff4e0'],tyre=(x,z,ry,i)=>{S.add(tor(.36,.135,Math.PI,12),TY[i%6],x,.10,z,{ry,g:.70}).add(cyl(.14,.17,.12,9),TY[i%6],x+Math.cos(ry)*.36,.05,z-Math.sin(ry)*.36).add(cyl(.14,.17,.12,9),TY[i%6],x-Math.cos(ry)*.36,.05,z+Math.sin(ry)*.36);shadeAt(x,z,.6,.45,.35);};
  let i=0;for(let x=-HL+.1;x<=HL;x+=.94)tyre(x,HW+.42,rr(-.05,.05),i++);for(const s of[-1,1])for(const k of[-1,1]){i=0;for(let z=GW+.75;z<HW+.2;z+=.94)tyre(s*(HL+.42),k*z,Math.PI/2+rr(-.05,.05),i++);}
  // ---- painted boards at the far side ----
  const ADS=[['WARUNG BU TINI','Kopi · Gorengan · Es Teh','#e2483d','#fff4d6'],['BAKSO CAK MAN','Pentolnya sebesar bola!','#ffc23c','#7a2a12'],['TARKAM CUP','Hadiah: 1 ekor kambing','#1f7a4d','#fff4d6'],['BENGKEL BANG JAGO','Tambal ban 24 jam','#2767b0','#ffffff'],['ES KELAPA MUDA','Segar langsung dari pohon','#fff4d6','#1f7a4d'],['PULSA & TOKEN','Bayar besok? Tidak bisa','#7a3f9e','#ffe34d']];
  const bw=HL*2/6,Zb=-HW-.55,at6=canvas(2048,768,(g,W,H)=>{ADS.forEach((a,n)=>{const X=(n%2)*W/2,Y=(n>>1)*H/3,w=W/2,h=H/3;g.fillStyle=a[2];g.fillRect(X,Y,w,h);g.strokeStyle=a[3];g.lineWidth=8;g.strokeRect(X+16,Y+16,w-32,h-32);g.fillStyle=a[3];g.textAlign='center';g.textBaseline='middle';let s=118;do{g.font=`${s}px ${FONT}`;s-=3;}while(g.measureText(a[0]).width>w-110);g.fillText(a[0],X+w/2,Y+h*.43);g.font='700 44px "Baloo 2",Arial';g.fillText(a[1],X+w/2,Y+h*.75);g.globalAlpha=.10;for(let k=0;k<5;k++){g.fillStyle='#000';g.fillRect(X,Y+k*h/5,w,4);}for(let k=0;k<60;k++){g.fillStyle=k%2?'#000':'#fff';g.fillRect(X+rr(0,w),Y+rr(0,h),rr(10,90),2);}g.globalAlpha=1;});});
  const pos=[],uv=[],idx=[];for(let n=0;n<6;n++){const x0=-HL+n*bw+.10,x1=x0+bw-.20,o=n*4,u=(n%2)*.5,v=1-((n>>1)+1)/3;pos.push(x0,.14,0,x1,.14,0,x1,1.04,0,x0,1.04,0);uv.push(u,v,u+.5,v,u+.5,v+1/3,u,v+1/3);idx.push(o,o+1,o+2,o,o+2,o+3);S.add(box(bw-.06,1.06,.09,.03),DK,(x0+x1)/2,.60,Zb-.06).add(box(.13,1.24,.16,.03),WD,x0-.10,.62,Zb-.02);}S.add(box(.13,1.24,.16,.03),WD,HL,.62,Zb-.02);shadeAt(0,Zb,HL+1,.8,.45);
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial({map:at6}),'chr'));m.position.z=Zb+.0;m.receiveShadow=true;scene.add(m);}
  // ---- tall fishing nets behind both ends ----
  const nt=canvas(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=3.2;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();});nt.wrapS=nt.wrapT=THREE.RepeatWrapping;
  for(const s of[-1,1]){const x=s*(HL+1.75);for(const z of[-HW,-HW/2,0,HW/2,HW])S.add(cyl(.07,.09,3.9,10),BB,x,1.95,z).add(sph(.10,10),'#e2483d',x,3.95,z);const m=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,3.4),new THREE.MeshLambertMaterial({map:nt.clone(),transparent:true,opacity:.40,side:THREE.DoubleSide,depthWrite:false,color:'#f4ead2'}));m.material.map.repeat.set(HW*2*2.1,3.4*2.1);m.material.map.needsUpdate=true;m.rotation.y=Math.PI/2;m.position.set(x,2.05,0);m.renderOrder=2;scene.add(m);S.add(tube([[x,3.75,-HW],[x,3.60,-HW/4],[x,3.62,HW/4],[x,3.75,HW]],.028,18,5),'#f4ead2',0,0,0);}
  await rest();

  // ---- kampung ----
  house(S,-14.5,-16.6,.08,{w:5.2,wall:'#f9dc9f',rf:'#c9603c',ac:'#2f8f8a',awn:'#e2483d'});
  house(S,1.9,-15.7,-.10,{w:4.8,wall:'#a9dccd',rf:'#b9523a',ac:'#d9683f',awn:'#2f8fc4'});
  house(E,-9.6,-23,.05,{w:5.6,h:3.0,wall:'#f6b7a0',rf:'#a84a3a',ac:'#5b7fae',rows:5});house(E,-19.5,-22.5,.2,{w:5.2,wall:'#cfe0f3',rf:'#cf7a43',ac:'#a5503a',rows:5});house(E,-2.6,-21.4,-.12,{w:4.6,wall:'#fff0d0',rf:'#4d8f8a',ac:'#c9603c',rows:5});
  house(E,-26.5,-13,.75,{wall:'#f4cf86',rf:'#b9523a',ac:'#2f6f9e',rows:5});house(K,-26.6,-1.2,Math.PI/2,{wall:'#b9dcc0',rf:'#c9603c',ac:'#b5533c',awn:'#ffc23c'});house(E,-29,14.6,Math.PI/2+.1,{wall:'#f6b7a0',rf:'#4d8f8a',ac:'#5b7fae',rows:5});
  for(const[x,z,r,w,f]of[[-18,25,2.9,'#fff0d0','#c9603c'],[-7,27,3.14,'#cfe0f3','#b9523a'],[5,26,3.3,'#f9dc9f','#4d8f8a'],[-36,5,1.6,'#a9dccd','#c9603c'],[-33,-20,.8,'#f6b7a0','#cf7a43']])house(E,x,z,r,{wall:w,rf:f,ac:'#7a5a8a',rows:4,tw:.6});
  // warung
  {const x=-6.3,z=-15.2,m=at(x,z,0),A=(g,c,X,Y,Z,o={})=>S.add(g,c,X,Y,Z,{m,...o});A(box(6.2,.26,3.6,.07),'#b7a793',0,.13,.2);for(let k=0;k<15;k++)A(box(.38,2.5,.10,.03),k%2?'#d9b06c':'#cda05a',-2.7+k*.386,1.5,-1.3,{j:.08});for(const s of[-1,1])for(let k=0;k<6;k++)A(box(.10,2.5,.42,.03),k%2?'#d9b06c':'#cda05a',s*2.85,1.5,-1.1+k*.42);
    A(box(5.8,.95,.55,.06),'#2f8f8a',0,.72,1.2);A(box(6.0,.10,.80,.03),LT,0,1.24,1.22);for(let k=0;k<9;k++)A(box(.50,.70,.05,.02),k%2?'#38a39c':'#fff2d8',-2.4+k*.6,.70,1.49);for(const s of[-1,1])A(box(.14,2.9,.14,.03),DK,s*2.85,1.6,1.55);roof(S,at(x,z+.1,0),6.8,4.6,2.85,1.0,'#a9b4b8',{zinc:1,rows:3,tw:.34});
    const J=['#ff6b57','#ffd04f','#7dc24b','#ff9fb8','#58c7cf','#ffb347'];for(let k=0;k<6;k++)A(cyl(.13,.12,.34,14),J[k],-2.4+k*.36,1.46,1.2).add(cyl(.14,.14,.06,14),'#e2483d',-2.4+k*.36,1.66,1.2,{m});A(box(.9,.34,.5,.05),'#cfe9ee',.6,1.46,1.2);for(let k=0;k<8;k++)A(sph(.085,8),'#d98f3c',.28+(k%4)*.2,1.42+(k>>2)*.12,1.24);A(cyl(.17,.14,.30,14),'#c8ccd0',1.7,1.44,1.2).add(sph(.05,8),'#333',1.7,1.62,1.2,{m});for(let k=0;k<3;k++)A(cyl(.055,.045,.13,10),'#b5653a',2.1+k*.18,1.36,1.3);
    for(let k=0;k<13;k++)for(let r=0;r<4;r++)A(box(.17,.18,.025,.006),['#e2483d','#ffc23c','#2f8fc4','#7dc24b'][(k+r)%4],-2.6+k*.43,2.62-r*.19,1.62,{g:1});for(let r=0;r<3;r++){A(box(5.2,.06,.35,.02),WD,0,1.5+r*.5,-1.05);for(let k=0;k<17;k++)A(r%2?box(.17,.26,.17,.03):cyl(.07,.08,.30,10),pick(['#e2483d','#ffc23c','#fff','#2f8fc4','#7dc24b','#f08a3c']),-2.4+k*.3,1.68+r*.5,-1.05);}
    for(const s of[-1.9,1.9]){A(box(1.7,.08,.42,.03),LT,s,.52,2.5);for(const e of[-.7,.7])A(box(.08,.5,.34,.02),DK,s+e,.27,2.5);}A(cyl(.35,.35,.05,18),'#e2483d',0,.78,2.7).add(cyl(.04,.04,.76,8),'#ccc',0,.4,2.7,{m}).add(cyl(.22,.24,.04,14),'#ccc',0,.03,2.7,{m});shadeAt(x,z,4,2.7,.5);
    sign(0,new THREE.Matrix4().makeRotationX(-.12).setPosition(x,3.35,z+2.55),4.4,.95,'#1f7a4d','#fff4d6','WARUNG BU TINI','Nongkrong dulu, main kemudian',scene);S.add(box(4.6,1.12,.08,.03),DK,x,3.35,z+2.48,{rx:-.12});}
  // gapura (kampung gate) on the left lane
  {const x=-20.5,z=6.8;for(const s of[-1,1]){const Z=z+s*2.3;S.add(box(.9,.7,.9,.08),'#fff4e0',x,.35,Z).add(box(.66,3.0,.66,.06),'#e2382f',x,2.1,Z).add(box(.70,.34,.70,.05),'#ffffff',x,1.5,Z).add(box(.70,.34,.70,.05),'#ffffff',x,2.6,Z).add(box(.95,.22,.95,.07),'#ffc93c',x,3.65,Z).add(box(.72,.3,.72,.08),'#fff4e0',x,3.9,Z).add(sph(.24,14),'#ffc93c',x,4.22,Z);shadeAt(x,Z,.9,.9,.55);}
    S.add(box(.34,.95,4.6,.08),'#fff4e0',x,3.45,z).add(box(.36,.16,4.7,.05),'#e2382f',x,3.98,z);const m=new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x+.19,3.44,z);sign(0,m,4.0,.78,'#e2382f','#ffffff','KAMPUNG TARKAM','Selamat datang, jangan lupa menang',scene);}
  // guard post, stage for the prize, stands
  {const x=-20.4,z=-5.4,m=at(x,z,Math.PI/2),A=(g,c,X,Y,Z,o={})=>S.add(g,c,X,Y,Z,{m,...o});for(const a of[-1,1])for(const b of[-1,1])A(box(.14,2.6,.14,.03),DK,a*1.2,1.3,b*.95);A(box(2.7,.12,2.2,.04),LT,0,.62,0);for(let k=0;k<11;k++){A(box(.2,.62,.05,.02),k%2?'#fff':'#e2382f',-1.15+k*.23,.95,-.95);if(k<9)for(const s of[-1,1])A(box(.05,.62,.2,.02),k%2?'#fff':'#e2382f',s*1.2,.95,-.9+k*.22);}roof(S,m,3.3,2.9,2.55,.85,'#c9603c',{rows:4});A(cyl(.10,.10,.62,10),'#8a4a1c',1.0,1.75,1.0,{rz:.1});shadeAt(x,z,1.6,1.8,.5);}
  for(let r=0;r<3;r++){const x=-17.4-r*.85,y=.42+r*.42;K.add(box(.72,.10,5.4,.03),LT,x,y,.1).add(box(.08,y,5.2,.03),['#e2483d','#fff4e0','#2f8fc4'][r],x+.32,y/2,.1);for(const z of[-2.5,.1,2.7])K.add(box(.6,y,.10,.02),DK,x,y/2,z);}shadeAt(-18.2,.1,1.9,3.2,.5);
  {const x=5.0,z=-11.2;K.add(box(1.5,.5,1.1,.06),'#e2382f',x,.25,z).add(box(1.6,.10,1.2,.03),'#fff4e0',x,.52,z);const t=trophyMesh();t.scale.setScalar(1.35);t.position.set(x,.57,z);scene.add(t);const g=goatMesh();g.position.set(x+1.75,0,z+.35);g.rotation.y=.35;scene.add(g);anim.push(T=>{t.rotation.y=T*.6;g.userData.head.rotation.x=.12+.12*Math.sin(T*1.7)+.25*Math.max(0,Math.sin(T*.6));g.userData.head.rotation.y=.35*Math.sin(T*.5);});K.add(cyl(.05,.06,1.0,8),WD,x+2.6,.5,z+.1).add(tube([[x+2.6,.75,z+.1],[x+2.2,.35,z+.3],[x+1.9,.8,z+.7]],.02,10,5),'#f4ead2',0,0,0);shadeAt(x+1.7,z+.3,.7,.8,.5);}
  // bakso cart
  {const m=at(-11.3,-12.3,.12),A=(g,c,X,Y,Z,o={})=>K.add(g,c,X,Y,Z,{m,...o});A(box(1.7,.75,.85,.07),'#2f8fc4',0,.85,0);A(box(1.8,.09,.95,.03),CR,0,1.27,0);for(let k=0;k<5;k++)A(box(.26,.5,.03,.02),k%2?'#ffc23c':'#fff4e0',-.6+k*.3,.86,.43);A(box(.75,.62,.78,.04),'#bfe6ee',-.40,1.62,0);for(let k=0;k<9;k++)A(sph(.075,8),'#b9805a',-.62+(k%3)*.2,1.40+((k/3)|0)*.14,.2);A(cyl(.25,.25,.34,16),'#d0d4d8',.45,1.48,0).add(cyl(.27,.27,.04,16),'#b8bcc0',.45,1.67,0,{m});for(const s of[-.8,.8])for(const t of[-.4,.4])A(box(.06,1.3,.06,.015),DK,s,1.9,t);for(let k=0;k<9;k++)A(box(.24,.10,1.25,.04),k%2?'#fff4e0':'#e2483d',-.96+k*.24,2.6,0);for(const s of[-.55,.55]){A(tor(.32,.05,TAU,20),'#333',s,.38,.5);for(let k=0;k<4;k++)A(box(.62,.03,.03,.008),'#777',s,.38,.5,{rz:k*Math.PI/4});}A(box(.8,.06,.06,.02),WD,1.15,1.05,.3);shadeAt(-11.3,-12.2,1.4,.9,.5);}
  motor(K,-17.6,-11.5,.5,'#e2483d');motor(K,-16.1,-12.1,.35,'#2f8fc4');motor(K,9.1,-11.1,-.4,'#ffc23c');motor(K,-9,11.9,.15,'#3fa36a');motor(K,-7.2,12.1,-.1,'#e2483d');
  // laundry
  for(const x of[-.7,4.4])K.add(cyl(.05,.06,2.2,8),WD,x,1.1,-12.9);K.add(tube([[-.7,2.1,-12.9],[1.8,1.95,-12.9],[4.4,2.1,-12.9]],.015,10,4),'#fff',0,0,0);['#e2382f','#ffffff','#2f8fc4','#ffc23c','#8fc46a','#f0629a'].forEach((c,k)=>V.add(box(.52,.62+(k%2)*.2,.03,.012),c,-.2+k*.78,1.66-(k%2)*.1,-12.9,{sw:p=>.35*(.4-p.y),g:.9}));
  await rest();

  // ---- beach, boats, pier ----
  const boat=(x,z,ry,c1,c2,fl)=>{const b=jukung(c1,c2);b.position.set(x,fl?SEA-.08:groundY(coast(x,z))-.04,z);b.rotation.y=ry;scene.add(b);if(fl){const p=rr(0,6);anim.push(T=>{b.position.y=SEA-.10+.06*Math.sin(T*1.1+p);b.rotation.z=.035*Math.sin(T*.9+p);b.rotation.x=.045*Math.sin(T*.7+p);});}else shadeAt(x,z,2.4,1.5,.45);return b;};
  boat(12.4,-12.0,.35,'#2f8fc4','#ffc23c');boat(18.0,9.6,1.2,'#e2483d','#fff4e0');boat(22.6,-12.6,-.5,'#e2483d','#ffc23c',1);boat(27,-3.5,.9,'#3fa36a','#fff4e0',1);boat(12.5,-24,.2,'#7a3f9e','#ffe34d',1);const sail=boat(44,-34,.4,'#fff4e0','#2f8fc4',1);sail.scale.setScalar(1.6);anim.push(T=>sail.position.x=30+((T*.35)%50));
  {const a=[8.6,-14.4],b=[16.6,-26.5],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.30);for(let k=0;k<n;k++){const u=k/n;K.add(box(1.7,.09,.27,.025),[WD,'#c08a56','#cf9c68'][k%3],lerp(a[0],b[0],u),.16,lerp(a[1],b[1],u),{ry,j:.12});}for(let k=0;k<=8;k++){const u=k/8;for(const s of[-1,1]){const X=lerp(a[0],b[0],u)+Math.cos(ry)*s*.85,Z=lerp(a[1],b[1],u)-Math.sin(ry)*s*.85;K.add(cyl(.085,.095,2.0,9),WD,X,-.05,Z,{g:.6}).add(cyl(.11,.11,.06,9),CR,X,.97,Z);}}
    const m=at(b[0],b[1],ry);K.add(box(3.6,.12,3.2,.04),'#c08a56',0,.17,0,{m});for(const s of[-1,1])for(const t of[-1,1])K.add(cyl(.09,.10,3.6,9),WD,s*1.55,.9,t*1.35,{m});roof(K,m,3.9,3.6,2.45,1.05,'#d9b265',{rows:5,tw:.3});K.add(box(.34,.44,.34,.06),'#ffd873',0,2.05,0,{m,em:1});}
  for(const[x,z,h,lx,lz]of[[-22.5,-9.2,6.2,1.2,.3],[-18.2,-14,7.2,-.9,.2],[6.6,-13.5,5.6,1.7,.4],[9.7,-10.9,4.6,1.5,.3],[17.8,-8.2,5.4,1.8,-.4],[18.6,6.8,4.8,1.6,.5],[-10.6,-19.5,8.2,.8,0],[-24,10.8,6.4,-1,.4],[-19.6,12.6,5.2,.9,.6],[21,13.5,5.8,-1.2,.8],[-31,-8,7,1,0],[14,21,6.5,1,.5],[-2,-26,7.5,1.4,0]])palm(S,V,x,z,h,lx,lz);
  for(const[x,z,s]of[[-11.2,-18.2,1.1],[-1.6,-17.4,1],[-23.2,-4.2,1.2],[-23,2.6,1],[-17.2,-19.8,1.3],[5.2,-17.0,.9],[-23.5,-17,1.2],[-13,24,1.2]])banana(S,V,x,z,s);
  const FL=['#ff7f9f','#ffd34f','#ffffff','#ff6b57','#b48cf0'];for(const[x,z,s,f]of[[-17.6,-13.4,.9,1],[-10.2,-13.9,.8,1],[-2.6,-13.7,.9,1],[5.4,-13.2,.7,1],[-22.2,3.6,.9,1],[-22.4,10.2,1,1],[-19.4,-8.6,.8,0],[-15.6,12.6,1,1],[-11.4,13,.9,0],[-4.6,12.4,.8,1],[1.4,12.8,1,1],[7.2,12.2,.8,0],[12.4,12.8,1,1],[-23,-20,1.3,0],[-6,-19,1.2,0]])bush(S,x,z,s,f?FL:null);
  // umbrellas and loungers on the sand to the right
  const seg=(()=>{const g=new THREE.ConeGeometry(1.45,.58,4,1,true,0,TAU/10),q=g.toNonIndexed();q.computeVertexNormals();q.computeBoundingBox();return q;})();
  for(const[x,z,a,b]of[[17.3,-1.9,'#e2483d','#fff4e0'],[17.4,3.0,'#ffc23c','#fff4e0'],[14.2,-10.4,'#2f8fc4','#fff4e0']]){K.add(cyl(.045,.05,2.5,9),CR,x,1.2,z,{rz:-.10});for(let k=0;k<10;k++)V.add(seg,k%2?a:b,x+.16,2.42,z,{ry:k*TAU/10,rz:-.10,g:.92});K.add(sph(.08,10),a,x+.2,2.76,z);shadeAt(x,z,.5,.5,.3);const m=at(x+.7,z+.9,-.7);for(let k=0;k<8;k++)K.add(box(.62,.05,.16,.02),k%2?'#fff':a,0,.34,.75-k*.165,{m,g:1});for(let k=0;k<4;k++)K.add(box(.62,.05,.16,.02),k%2?a:'#fff',0,.42+k*.11,-.55-k*.10,{m,rx:.8,g:1});for(const s of[-.3,.3])for(const t of[.65,-.45])K.add(cyl(.03,.03,.32,7),CR,s,.16,t,{m});}
  for(let k=0;k<230;k++){const x=rr(-24,24),z=rr(-13,14),d=coast(x,z);if(Math.abs(x)<HL+.9&&Math.abs(z)<HW+.9||d>-.3)continue;const y=groundY(d);if(k%5===0&&x>8){const an=rr(0,6);for(let j=0;j<5;j++)K.add(box(.17,.05,.07,.02),'#ff8a5d',x+Math.cos(j*TAU/5+an)*.08,y+.03,z+Math.sin(j*TAU/5+an)*.08,{ry:-(j*TAU/5+an),g:1});}else if(k%3)K.add(lump(rr(.05,.13),1,.1,k%7),pick(['#cfc7ba','#b3aca0','#efe8da']),x,y,z,{s:[1.2,.6,1]});else K.add(sph(1,7),pick(['#fff1df','#ffd3c4']),x,y+.02,z,{s:[.08,.04,.065]});}
  // crates, coconuts, balls, drums
  for(const[x,y,z]of[[-1.9,0,-11.8],[-1.2,0,-11.6],[-1.55,.56,-11.7],[10.6,0,-10.6]])K.add(box(.6,.54,.6,.05),LT,x,.27+y,z,{ry:x}).add(box(.64,.08,.64,.02),WD,x,.10+y,z,{ry:x}).add(box(.64,.08,.64,.02),WD,x,.46+y,z,{ry:x});
  for(let k=0;k<11;k++)K.add(sph(.18,10),k%2?'#8fb83a':'#a9c94e',-3.5+(k%4)*.32+((k/4)|0)*.16,.16+((k/4)|0)*.24,-12.0);
  // bunting and lamps
  const poles=[[-15.6,-10],[-8.4,-10.4],[-1.4,-10.5],[6,-10.2]];for(const[x,z]of poles){K.add(cyl(.07,.09,4.6,10),BB,x,2.3,z).add(box(.32,.38,.32,.06),'#ffe08a',x,4.7,z,{em:1}).add(box(.42,.09,.42,.03),DK,x,4.93,z);}
  const FC=['#e2382f','#ffffff'];for(let p=0;p<poles.length-1;p++){const[a,z0]=poles[p],[c,z1]=poles[p+1],yy=u=>4.45-2.6*u*(1-u),n=17;for(let k=0;k<n;k++){const u=(k+.5)/n;V.add(cyl(0,.17,.40,3),FC[k%2],lerp(a,c,u),yy(u)-.22,lerp(z0,z1,u),{rx:Math.PI,s:[1,1,.08],sw:p=>.12*(.2+p.y),g:1});}K.add(tube([[a,4.45,z0],[(a+c)/2,3.80,(z0+z1)/2],[c,4.45,z1]],.014,12,3),'#fff',0,0,0);}
  // floodlights on bamboo at the corners
  for(const s of[-1,1])for(const t of[-1,1]){const x=s*(HL+2.6),z=t*(HW+.9);K.add(cyl(.10,.13,6.6,10),BB,x,3.3,z);for(const k of[-1,0,1])K.add(box(.42,.36,.24,.05),'#4a4f5a',x+k*.46,6.6,z,{rx:t*-.0+.5*-t}).add(box(.34,.28,.05,.02),'#fff3c8',x+k*.46,6.55,z-t*.13,{rx:-t*.5,em:1.4});}
  // big flags
  for(const[x,z,c]of[[-16.6,-9.2,['#e2382f','#ffffff']],[HL+1.7,-9.9,['#ffc93c','#1f7a4d']]]){K.add(cyl(.045,.06,5.2,9),CR,x,2.6,z).add(sph(.09,10),'#ffc93c',x,5.24,z);for(let k=0;k<10;k++)for(let r=0;r<2;r++)V.add(box(.19,.52,.03,.01),c[r],x+.12+k*.18,4.75-r*.51,z,{sw:.05*k,g:1});}
  // distant island and volcano across the bay
  const F=new Bd();for(const[x,z,r,h,c]of[[70,-150,46,34,'#5f93a0'],[118,-120,40,20,'#6fa3a4'],[20,-175,60,22,'#7aa7ae'],[-40,-150,50,26,'#6fa3a4'],[150,-60,40,16,'#7aa7ae']]){F.add(cyl(r*.10,r,h,18),c,x,h/2-2,z,{g:.8});F.add(lump(r*.55,2,.12,x|0),shade(c,-.04),x-r*.55,0,z+6,{s:[1.3,.5,.8]});}
  scene.add(F.mesh(VC,false));
  mask.needsUpdate=true;await rest();
  for(const b of[S,K,E,V]){const m=b.mesh(b===V?VD:VC);m.userData.dk=b===E||q<2?32:22;if(q<2&&(b===E||b===V))m.castShadow=false;scene.add(m);b.a=null;}await rest();
  // grass tufts, only where the mask is green
  {const cv=mask.image.getContext('2d').getImageData(0,0,1024,1024).data,tg=new Bd();for(let k=0;k<5;k++){const a=k*TAU/5;tg.add(cyl(0,.05,rr(.26,.42),3),k%2?'#7db84e':'#6aa845',Math.cos(a)*.09,.15,Math.sin(a)*.09,{rz:-Math.cos(a)*.4,rx:Math.sin(a)*.4,sw:p=>Math.max(0,p.y+.1)*.3});}const n=q>1?1000:420,im=new THREE.InstancedMesh(tg.geo(),VC,n),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler();let c=0;for(let t=0;t<30000&&c<n;t++){const x=rr(-32,24),z=t%3?rr(-27,16):rr(11,24);const px=Math.floor((x/SPAN+.5)*1024),pz=Math.floor((z/SPAN+.5)*1024),o=(pz*1024+px)*4;if(cv[o]<150||cv[o+1]>70||cv[o+2]>90)continue;const s=rr(.6,1.4);im.setMatrixAt(c++,M.compose(new THREE.Vector3(x,0,z),Q.setFromEuler(e.set(0,rr(0,6),0)),new THREE.Vector3(s,s,s)));}im.count=c;im.receiveShadow=true;scene.add(im);}

  // ---- ground, sea, sky ----
  {const g=new THREE.PlaneGeometry(260,260,130,130);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,Math.max(-4,groundY(coast(p.getX(k),p.getZ(k)))));g.computeVertexNormals();const m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial(),'gt'));m.receiveShadow=true;scene.add(m);}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(520,520,60,60),patch(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}),'wt'));m.rotation.x=-Math.PI/2;m.position.set(60,SEA,-60);m.receiveShadow=true;m.renderOrder=1;scene.add(m);}
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(4.0,4.0),patch(new THREE.MeshLambertMaterial({transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,map:canvas(512,512,g=>{g.translate(256,256);g.lineWidth=14;g.strokeStyle='#e2382f';g.beginPath();g.arc(0,0,225,0,TAU);g.stroke();g.fillStyle='#e2382f';g.beginPath();g.arc(0,0,205,Math.PI,TAU);g.fill();g.fillStyle='#fff8ea';g.beginPath();g.arc(0,0,205,0,Math.PI);g.fill();g.textAlign='center';g.textBaseline='middle';g.font=`84px ${FONT}`;g.fillStyle='#fff8ea';g.fillText('TARKAM',0,-62);g.fillStyle='#e2382f';g.fillText('STREET',0,66);g.globalCompositeOperation='destination-out';for(let k=0;k<700;k++){g.globalAlpha=rr(.2,.9);g.beginPath();g.arc(rr(-240,240),rr(-240,240),rr(1,7),0,TAU);g.fill();}})}),'chr'));badge.rotation.x=-Math.PI/2;badge.position.y=.012;badge.receiveShadow=true;scene.add(badge);
  const skyU=makeSky(scene);
  // kites and gulls
  for(const[x,z,h,c,c2]of[[-13,-34,21,'#e2382f','#ffc93c'],[2,-40,25,'#2f8fc4','#fff4e0'],[26,-36,19,'#7a3f9e','#ffe34d']]){const g=new THREE.Group(),b=new Bd();b.add(box(1.5,1.5,.05,.02),c,0,0,0,{rz:Math.PI/4,g:1}).add(box(.72,.72,.07,.02),c2,0,0,0,{rz:Math.PI/4,g:1});for(let k=0;k<7;k++)b.add(box(.34,.16,.04,.02),k%2?c:c2,Math.sin(k*.9)*.22,-1.4-k*.5,0,{rz:.4*(k%2?1:-1),g:1});g.add(b.mesh(VD,false));scene.add(g);const p=rr(0,6);anim.push(T=>{g.position.set(x+Math.sin(T*.35+p)*2.4,h+Math.sin(T*.6+p)*1.1,z);g.rotation.z=Math.sin(T*.7+p)*.35;g.rotation.x=-.35;});}
  {const gl=[];for(let k=0;k<5;k++){const g=new THREE.Group(),b=new Bd();b.add(sph(1,10),'#fff',0,0,0,{s:[.10,.09,.28]});g.add(b.mesh(VC,false));const w=[-1,1].map(s=>{const a=new THREE.Group(),c=new Bd();c.add(box(.62,.03,.17,.012),'#fff',s*.31,0,0,{g:1}).add(box(.20,.032,.13,.012),'#5a6068',s*.68,0,0);a.add(c.mesh(VC,false));g.add(a);return a;});scene.add(g);gl.push([g,w,rr(0,6),rr(7,14)]);}anim.push(T=>gl.forEach(([g,w,p,r],k)=>{const a=T*.22+p;g.position.set(17+Math.cos(a)*r,5.5+k*.7+Math.sin(T*.7+p)*.5,-17+Math.sin(a)*r*.6);g.rotation.y=-a;const f=Math.sin(T*7+p)*.55*(Math.sin(T*.6+p)>-.2?1:.1);w[0].rotation.z=-f;w[1].rotation.z=f;}));}
  // hens scratching about
  {const H=[];for(const[x,z,c]of[[-16.4,-9.9,'#fff6e6'],[-15.3,9.9,'#d9813a'],[11.2,-9.9,'#b5621f'],[-4,10.4,'#fff6e6'],[8.6,10.6,'#d9813a']]){const h=hen(c);h.position.set(x,0,z);scene.add(h);H.push({h,x,z,tx:x,w:rr(0,3)});}anim.push((T,dt)=>{for(const c of H){c.w-=dt;if(c.w<0){c.w=1+Math.random()*3;c.tx=c.x+Math.random()*3-1.5;}const d=c.tx-c.h.position.x,mv=Math.abs(d)>.06;if(mv){c.h.position.x+=Math.sign(d)*dt*1.0;c.h.rotation.y=Math.sign(d)*Math.PI/2;}c.h.position.y=mv?Math.abs(Math.sin(T*14))*.05:0;c.h.rotation.x=!mv&&Math.sin(T*4+c.x)>.4?.5:0;}});}
  await rest();

  // ---- crowd ----
  {const spots=[];const add=(x,z,ry,y=0,s)=>spots.push([x+rr(-.12,.12),y,z+rr(-.1,.1),ry+rr(-.18,.18),s||rr(.72,1.0)]);
    for(let k=0;k<25;k++){const x=-HL+.5+k*.76;if(x>3.8)break;add(x,-10.05,0,0,k%4===0?.62:0);}for(let k=0;k<19;k++){const x=-HL+.9+k*.86;if(Math.abs(x+8.4)<.4||x>3)continue;add(x,-10.85,0);}for(let k=0;k<5;k++)add(8.6+k*.9,-9.95-k*.1,-.1);
    for(let r=0;r<3;r++)for(let k=0;k<6;k++)if((k*7+r*3)%5)add(-17.45-r*.85,-2.1+k*.88,Math.PI/2,.46+r*.42);
    for(const[x,z,r]of[[-7.6,-12.5,.2],[-4.9,-12.4,-.2],[-19.4,8.7,1.8],[-19,5.3,1.4],[17.2,-4.6,-1.4],[17.0,5.2,-1.6],[15.9,-9.6,-.6],[-12.6,-11.6,.6]])add(x,z,r);
    crowd(scene,spots,q);mask.needsUpdate=true;}

  const TIMES={siang:{h:13.4,a:'#3f9be0',b:'#8fd0f2',c:'#d9f1f4',sc:'#fff2cc',sun:[-.5,.75,-.6]},sore:{h:16.35,a:'#4a97e8',b:'#ffb7a2',c:'#ffe6b4',sc:'#ffa94a',sun:[.55,.20,-1]},malam:{h:21,a:'#0f1c48',b:'#2a3f86',c:'#5a5a9a',sc:'#8fa6ff',sun:[.35,.42,-1]}};
  const api={sun,mask,cheer:0,setTime(k){const t=TIMES[k];U.uFr.value.set(70,240);U.uSat.value=1.10;sky(t.h,sun,hemi,scene);skyU.a.value.copy(palet(t.a));skyU.b.value.copy(palet(t.b));skyU.c.value.copy(palet(t.c));skyU.sc.value.set(t.sc);skyU.s.value.set(...t.sun);U.uFg.value.set(t.c).lerp(new THREE.Color(t.b),.35);hemi.intensity*=1.16;
      if(k==='malam'){sunDir.set(-.42,1,.62).normalize();sun.color.set('#ffe9c4');sun.intensity=2.7;hemi.color.set('#7f96ea');hemi.groundColor.set('#5a5590');hemi.intensity=1.15;U.uEx.value=1.0;U.uTi.value.set('#fff8f0');}else if(k==='sore'){U.uN.value=0;U.uTi.value.set('#fffdfa');U.uFg.value.set('#e3b3c4');U.uEx.value=1.13;U.uSat.value=1.16;hemi.color.set('#cfd6f5');hemi.intensity*=1.12;}
      sun.position.copy(sunDir).multiplyScalar(46);U.uLt.value.set(sunDir.x,sunDir.z).normalize().negate();},
    update(T,dt){U.uT.value=T;U.uWd.value=.8+.35*Math.sin(T*.23)+.2*Math.sin(T*.61);for(const f of anim)f(T,dt);api.cheer=Math.max(0,api.cheer-dt*.45);const w=.10*Math.max(0,Math.sin(T*.4));U.uCh.value+=(Math.min(1,Math.max(w,api.cheer))-U.uCh.value)*Math.min(1,dt*6);}};
  return api;
}
export {FONT,maps,api_shade,SPAN,DK,WD,LT,CR,at,prism,roof,motor,sign};
