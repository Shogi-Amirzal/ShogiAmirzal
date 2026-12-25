// Characters: one skinned mesh per player (soft bending limbs) plus a face with expressions.
// Everything is generated here: shapes, jersey print, hair, face, and the animation.
import {THREE,patch,clamp,lerp,sst,TAU} from './lib.js';

const C=c=>new THREE.Color(c), sgn=Math.sign;
export const shade=(c,l,s=0)=>'#'+C(c).offsetHSL(0,s,l).getHexString();
// bones: name, parent, joint position in the bind pose (arms and legs hang straight down)
const BONES=[['hips',-1,0,.72,0],['chest',0,0,.88,0],['head',1,0,1.27,0],
 ['armL',1,.262,1.17,0],['foreL',3,.262,.945,0],['armR',1,-.262,1.17,0],['foreR',5,-.262,.945,0],
 ['thighL',0,.112,.72,0],['shinL',7,.112,.405,0],['footL',8,.112,.09,0],['thighR',0,-.112,.72,0],['shinR',10,-.112,.405,0],['footR',11,-.112,.09,0]];
const HC=[0,1.545,.005], HR=[.275,.268,.25], HN=3.1; // head centre, radii, squareness

// ---------- mesh builder ----------
class Shape{
  constructor(q=1){this.q=q;this.P=[];this.U=[];this.K=[];this.I=[];this.W=[];this.T=[];this.part=0;this.g=[];}
  v(x,y,z,c,w,u=-1,t=-1){this.P.push(x,y,z);this.K.push(c.r,c.g,c.b);this.U.push(u<0?.002:u,u<0?.002:t);this.I.push(w[0],w[2]??0,0,0);const b=w[3]??0;this.W.push(1-b,b,0,0);this.g.push(this.part);return this.P.length/3-1;}
  tri(a,b,c,o){ // wind outwards from o
    const P=this.P,p=i=>[P[i*3],P[i*3+1],P[i*3+2]],[A,B,D]=[p(a),p(b),p(c)],e=B.map((v,i)=>v-A[i]),f=D.map((v,i)=>v-A[i]);
    const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=A.map((v,i)=>(v+B[i]+D[i])/3-o[i]);
    if(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]<1e-14)return;
    n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0?this.T.push(a,c,b):this.T.push(a,b,c);}
  // vertical tube of rounded-rectangle rings: {y,rx,rz,x,z,n,c}. w(y) gives bone weights
  tube(R,w,o={}){this.part++;const S=Math.max(6,Math.round((o.seg||16)*this.q)),L=[];
    const y0=R[0].y,y1=R[R.length-1].y;
    for(const r of R){const row=[],e=2/(r.n||2.6),col=C(r.c);for(let i=0;i<=S;i++){const a=-Math.PI/2+i/S*TAU,c=Math.cos(a),s=Math.sin(a);
      row.push(this.v((r.x||0)+r.rx*sgn(c)*Math.abs(c)**e,r.y,(r.z||0)+(r.rz||r.rx)*sgn(s)*Math.abs(s)**e,col,w(r.y),o.uv?1-i/S:-1,o.uv?(r.y-Math.min(y0,y1))/Math.abs(y1-y0):-1));}L.push(row);}
    for(let j=0;j<L.length-1;j++){const o1=[((R[j].x||0)+(R[j+1].x||0))/2,(R[j].y+R[j+1].y)/2,((R[j].z||0)+(R[j+1].z||0))/2];
      if(Math.abs(R[j].y-R[j+1].y)<1e-5)o1[1]+=R[j].rx>R[j+1].rx?-.1*sgn(y0-y1):.1*sgn(y0-y1);
      for(let i=0;i<S;i++){this.tri(L[j][i],L[j][i+1],L[j+1][i],o1);this.tri(L[j][i+1],L[j+1][i+1],L[j+1][i],o1);}}
    for(const[k,on]of[[0,o.top!==false],[L.length-1,o.bot!==false]])if(on){const r=R[k],m=this.v(r.x||0,r.y+(k?-1:1)*sgn(y0-y1)*(o.dome||0),r.z||0,C(r.c),w(r.y),o.uv?.002:-1,.002),q=R[k?k-1:1],oo=[r.x||0,q.y,r.z||0];for(let i=0;i<S;i++)this.tri(m,L[k][i],L[k][i+1],oo);}
    return this;}
  // soft-cornered blob; f(d) returns extra radius scale, p(point) may bend it
  blob(x,y,z,rx,ry,rz,c,b,o={}){this.part++;const n=o.n||2.6,U=Math.max(6,Math.round((o.u||14)*this.q)),V=Math.max(4,Math.round((o.v||9)*this.q)),G=[],col=C(c),t1=o.t1||(()=>Math.PI),bone=Array.isArray(b)?b:[b];
    for(let j=0;j<=V;j++){const row=[];for(let i=0;i<=U;i++){const a=i/U*TAU,t=j/V*t1(Math.atan2(Math.sin(a),Math.cos(a))),d=[Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)];
      let r=(Math.abs(d[0])**n+Math.abs(d[1])**n+Math.abs(d[2])**n)**(-1/n);if(o.f)r*=o.f(d,a,t,j/V);let p=[d[0]*r*rx,d[1]*r*ry,d[2]*r*rz];if(o.p)p=o.p(p);
      if(o.r){const cz=Math.cos(o.r[2]||0),sz=Math.sin(o.r[2]||0),cx=Math.cos(o.r[0]||0),sx=Math.sin(o.r[0]||0);p=[p[0]*cz-p[1]*sz,p[0]*sz+p[1]*cz,p[2]];p=[p[0],p[1]*cx-p[2]*sx,p[1]*sx+p[2]*cx];}
      row.push(this.v(x+p[0],y+p[1],z+p[2],o.cf?C(o.cf(d,p)):col,bone));}G.push(row);}
    const O=[x,y,z];for(let j=0;j<V;j++)for(let i=0;i<U;i++){this.tri(G[j][i],G[j][i+1],G[j+1][i],O);this.tri(G[j][i+1],G[j+1][i+1],G[j+1][i],O);}return this;}
  geo(skin=true){const P=this.P,n=P.length/3,N=new Float32Array(n*3),T=this.T;
    for(let i=0;i<T.length;i+=3){const[a,b,c]=[T[i]*3,T[i+1]*3,T[i+2]*3],e=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],f=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)N[q+k]+=m[k];}
    const H=new Map();for(let i=0;i<n;i++){const k=this.g[i]+'|'+[0,1,2].map(j=>Math.round(P[i*3+j]*4000)).join();let h=H.get(k);if(!h)H.set(k,h=[0,0,0,[]]);for(let j=0;j<3;j++)h[j]+=N[i*3+j];h[3].push(i);}
    for(const h of H.values()){const l=Math.hypot(h[0],h[1],h[2])||1;for(const i of h[3])for(let j=0;j<3;j++)N[i*3+j]=h[j]/l;}
    const g=new THREE.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));
    A('position',new Float32Array(P),3);A('normal',N,3);A('color',new Float32Array(this.K),3);
    if(skin){A('uv',new Float32Array(this.U),2);A('skinIndex',new Uint16Array(this.I),4);A('skinWeight',new Float32Array(this.W),4);}
    g.setIndex(T);return g;}
}

// ---------- jersey print: u .5 is the chest, u 0/1 the back ----------
function jersey(team,num,keeper,nick){
  const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const a=keeper?'#3b3f55':team.shirt,b=keeper?'#ffd23f':team.alt,k=keeper?'chest':team.kit;
  g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;
  const both=f=>{g.save();f(W/2);g.restore();g.save();f(0);g.restore();g.save();f(W);g.restore();};
  if(k==='stripes')for(let i=0;i<16;i+=2)g.fillRect(i*W/16+W/64,0,W/32,H);
  if(k==='hoops')for(let i=0;i<3;i++)g.fillRect(0,130+i*130,W,56);
  if(k==='halves'){g.fillRect(W/2,0,W/2,H);}
  if(k==='chest'){g.fillRect(0,215,W,96);g.fillStyle=shade(b,-.12);g.fillRect(0,311,W,14);}
  if(k==='sash')both(x=>{g.beginPath();g.moveTo(x-190,40);g.lineTo(x-100,40);g.lineTo(x+190,H-40);g.lineTo(x+100,H-40);g.fill();});
  if(k==='checks'){g.globalAlpha=.55;for(let y=0;y<8;y++)for(let x=0;x<16;x++)if((x+y)%2)g.fillRect(x*64,y*64,64,64);g.globalAlpha=1;}
  if(k==='waves'){g.lineWidth=20;g.strokeStyle=b;for(let j=0;j<4;j++){g.globalAlpha=1-j*.2;g.beginPath();for(let x=0;x<=W;x+=8)g.lineTo(x,470-j*52+Math.sin(x/W*TAU*8+j)*15);g.stroke();}g.globalAlpha=1;}
  if(k==='dragon'){g.strokeStyle=b;g.lineWidth=7;for(let y=0;y<9;y++)for(let x=0;x<17;x++){g.globalAlpha=.14+.5*Math.max(0,(y-3)/6);g.beginPath();g.arc(x*64+(y%2)*32,y*62,34,0,Math.PI);g.stroke();}g.globalAlpha=1;}
  // ---- finer kits: deep base, quiet woven pattern, slim accents (c3 = accent, c2 = tone on tone) ----
  const c2=team.c2||b,c3=team.c3||b;
  if(k==='centre')both(x=>{g.fillStyle=c2;g.fillRect(x-66,0,132,H);g.fillStyle=c3;g.fillRect(x-86,0,9,H);g.fillRect(x+77,0,9,H);});
  if(k==='senja'){const q=g.createLinearGradient(0,60,0,H);q.addColorStop(0,a);q.addColorStop(.45,a);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=.55;for(let i=0;i<32;i++){g.fillStyle=c3;g.fillRect(i*32+14,0,3,H);}g.globalAlpha=1;}
  if(k==='pin'){for(let i=0;i<32;i++){g.fillStyle=c2;g.fillRect(i*32+13,0,5,H);}both(x=>{g.fillStyle=c3;g.fillRect(x-300,330,600,10);g.fillRect(x-300,350,600,4);});}
  // cloth folds, side panels, hem, number and nickname
  for(const x of[256,768]){g.fillStyle=shade(a,-.1);g.fillRect(x-16,0,32,H);}
  g.globalAlpha=.10;for(let i=0;i<26;i++){const x=(i*397)%W,y=250+(i*83)%240;g.fillStyle=i%2?'#000':'#fff';g.beginPath();g.ellipse(x,y,46,7,(i%5-2)*.25,0,TAU);g.fill();}g.globalAlpha=1;
  g.fillStyle=k==='hoops'||k==='halves'?shade(a,-.12):b;g.fillRect(0,H-20,W,20);
  const dark=C(a).getHSL({}).l<.62;let fg=!keeper&&team.num?team.num[0]:k==='checks'?team.shirt:dark?'#ffffff':'#3a1c10',ol=!keeper&&team.num?team.num[1]:k==='checks'?'#ffffff':dark?'#2a1218':'#ffffff';
  const T=(s,x,y,px,w)=>{g.font=`900 ${px}px "Titan One",Arial Black,Arial`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=ol;g.strokeText(s,x,y);g.fillStyle=fg;g.fillText(s,x,y);};
  for(const x of[0,W]){g.save();g.translate(x,0);g.scale(.62,1);T(num,0,275,250,26);T(nick,0,105,54,9);g.restore();}
  g.save();g.translate(W/2-(k==='centre'?118:62),170);g.scale(.62,1);if(!keeper&&team.numF)[fg,ol]=team.numF;T(num,0,0,92,14);g.restore();
  // little club badge
  g.save();g.translate(W/2+(k==='centre'?118:66),165);g.scale(.66,1);g.fillStyle='#fff8ea';g.beginPath();g.moveTo(-38,-38);g.lineTo(38,-38);g.lineTo(38,8);g.quadraticCurveTo(30,42,0,52);g.quadraticCurveTo(-30,42,-38,8);g.fill();g.fillStyle=team.ui||team.shirt;g.beginPath();g.arc(0,2,24,0,TAU);g.fill();g.fillStyle='#fff8ea';g.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,r=i%2?8:19;g.lineTo(Math.cos(q)*r,2+Math.sin(q)*r);}g.fill();g.restore();
  g.fillStyle='#fff';g.fillRect(0,H-6,8,6); // white texel for parts coloured per vertex
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

// ---------- face: 4 x 2 expressions ----------
export const FACE={calm:0,blink:1,happy:2,shout:3,fierce:4,hurt:5,sad:6,smug:7};
function faceTex(L,seed){
  const Z=256,cv=document.createElement('canvas');cv.width=Z*4;cv.height=Z*2;const g=cv.getContext('2d');
  const ink='#2a1712',brow=shade(L.hair==='cap'?'#2a1a14':L.hc,-.03);g.lineCap=g.lineJoin='round';
  const line=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);p.length>4?g.quadraticCurveTo(p[2],p[3],p[4],p[5]):g.lineTo(p[2],p[3]);g.stroke();};
  for(let e=0;e<8;e++){g.save();g.beginPath();g.rect(e%4*Z,(e>>2)*Z,Z,Z);g.clip();g.translate(e%4*Z+Z/2,(e>>2)*Z+Z/2);
    const ex=57,ey=2,ew=L.fem?18:14,eh=L.fem?27:[21,19,22][seed%3];
    for(const s of[-1,1]){const x=s*ex;
      g.fillStyle=L.fem?'rgba(255,92,120,.46)':'rgba(235,80,70,.30)';g.beginPath();g.ellipse(s*88,42,L.fem?22:20,L.fem?14:12,0,0,TAU);g.fill();
      if(e===1)line([x-17,ey+4,x,ey+13,x+17,ey+4],6,ink);
      else if(e===2)line([x-18,ey+8,x,ey-16,x+18,ey+8],7,ink);
      else if(e===5){line([x-s*15,ey-13,x+s*13,ey],7,ink);line([x+s*13,ey,x-s*15,ey+13],7,ink);}
      else{const h=e===4||e===7?eh*.78:e===3?eh*1.08:eh;g.fillStyle=ink;g.beginPath();g.roundRect(x-ew,ey-h,ew*2,h*2,ew*.95);g.fill();
        g.fillStyle='#5a3220';g.beginPath();g.ellipse(x,ey+h*.38,ew*.62,h*.42,0,0,TAU);g.fill();
        g.fillStyle='#fff';g.beginPath();g.ellipse(x+5,ey-h*.42,5.5,6.5,0,0,TAU);g.fill();g.beginPath();g.arc(x-5,ey+h*.4,2.6,0,TAU);g.fill();
        if(L.fem){line([x-s*ew*.9,ey-h*.62,x-s*2,ey-h*1.28,x+s*(ew+3),ey-h*.62],7,ink);line([x+s*ew*.45,ey-h*.95,x+s*(ew+4),ey-h-10],5,ink);line([x+s*ew*.85,ey-h*.7,x+s*(ew+13),ey-h*.98],5.5,ink);line([x+s*ew,ey-h*.35,x+s*(ew+13),ey-h*.45],4.5,ink);}}
      if(L.fem&&(e===1||e===2)){const Y=e===1?ey+5:ey+8;line([x+s*15,Y,x+s*27,Y-(e===1?-4:9)],5,ink);line([x+s*9,Y+(e===1?4:-7),x+s*19,Y+(e===1?14:-17)],4.5,ink);}
      const bw=L.fem?5.5:11,by=-42+(L.fem?-5:3),t=[0,0,-6,-12,10,8,-3,s*-7][e],inn=e===4?11:e===6||e===5?-11:0;
      line([x-s*20,by+t+inn,x+s*2,by+t-7,x+s*21,by+t+3-(e===4?4:0)],bw,brow);}
    const m=L.fem?'#b83a52':'#8c2f2c',open=(w,h,y)=>{g.fillStyle='#7a2222';g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y-5,w,y);g.quadraticCurveTo(w*.9,y+h,0,y+h);g.quadraticCurveTo(-w*.9,y+h,-w,y);g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(-w,y-6,w*2,h*.32+4);g.fillStyle='#ef7d78';g.beginPath();g.ellipse(0,y+h,w*.6,h*.4,0,0,TAU);g.fill();g.restore();};
    if(e<2&&L.fem){line([-17,52,0,68,17,52],6,m);}else if(e<2)seed%2?line([-20,54,2,66,22,50],6,m):open(22,19,49);
    if(e===2)open(28,28,46);if(e===3)open(30,42,42);
    if(e===4){g.fillStyle='#fff';g.strokeStyle=m;g.lineWidth=5;g.beginPath();g.roundRect(-23,48,46,17,7);g.fill();g.stroke();line([-8,49,-8,64],3,m);line([8,49,8,64],3,m);}
    if(e===5){g.fillStyle='#7a2222';g.beginPath();g.ellipse(0,60,14,12,0,0,TAU);g.fill();}
    if(e===6)line([-18,64,0,50,18,64],6,m);if(e===7)line([-14,58,8,64,27,46],7,m);
    if(L.mus){g.fillStyle=brow;g.beginPath();g.moveTo(-36,44);g.quadraticCurveTo(-18,28,0,36);g.quadraticCurveTo(18,28,36,44);g.quadraticCurveTo(16,46,0,43);g.quadraticCurveTo(-16,46,-36,44);g.fill();}
    g.restore();}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.repeat.set(.25,.5);t.offset.set(0,.5);return t;
}
let FG;
function faceGeo(){if(FG)return FG;const X=12,Y=12,p=[],u=[],t=[];
  for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const x=(i/X-.5)*.47,y=(j/Y-.5)*.44-.02,q=1-Math.abs(x/HR[0])**HN-Math.abs(y/HR[1])**HN;p.push(x*jaw(y),y,HR[2]*Math.max(0,q)**(1/HN)+.004);u.push(i/X,j/Y);}
  for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const a=j*(X+1)+i;t.push(a,a+1,a+X+1,a+1,a+X+2,a+X+1);}
  FG=new THREE.BufferGeometry();FG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));FG.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));FG.setIndex(t);FG.computeVertexNormals();return FG;}
const jaw=y=>1-.09*sst(.02,-.26,y);

// ---------- body ----------
function build(team,L,num,keeper,q=1,plain){
  const s=new Shape(q),big=L.big||1,sk=L.skin,skD=shade(sk,-.07),sh=keeper?'#3b3f55':team.sleeve||team.shirt,al=keeper?'#ffd23f':team.alt,st=keeper?'#262a3c':team.shorts,H=(x)=>[0,0,1,x],jc=plain||'#fff';
  const tor=y=>H(sst(.8,1.0,y)),w=L.fem?.90:big,wa=L.fem?.95:1;
  s.tube([{y:.735,rx:.226*w,rz:.166*w,n:3.1,c:jc},{y:.80,rx:.222*w,rz:.166*w,n:3.1,c:jc},{y:.92,rx:.222*w*wa,rz:.163*w,n:3,c:jc},{y:1.05,rx:.240*w,rz:.168*w,n:3,c:jc},{y:1.14,rx:.246*w,rz:.166*w,n:2.9,c:jc},{y:1.20,rx:.225*w,rz:.150*w,n:2.7,c:jc},{y:1.245,rx:.150*w,rz:.118,n:2.4,c:jc},{y:1.262,rx:.105,rz:.10,n:2.2,c:jc}],tor,{seg:26,uv:true,bot:false});
  s.tube([{y:1.232,rx:.112,rz:.107,c:al},{y:1.275,rx:.104,rz:.098,c:al},{y:1.279,rx:.088,rz:.083,c:al}],()=>[1],{seg:16});
  s.tube([{y:1.22,rx:.078,c:skD},{y:1.36,rx:.082,c:skD}],()=>[1,0,2,.5],{seg:12});
  // shorts
  s.tube([{y:.80,rx:.214*w,rz:.156*w,n:3,c:st},{y:.70,rx:.224*w,rz:.166*w,n:3,c:st},{y:.63,rx:.205*w,rz:.155*w,n:3,c:st}],()=>[0],{seg:22,dome:.03});
  for(const d of[1,-1]){const T=d>0?7:10,x=d*.112*(1+(w-1)*.8),lw=1+(w-1)*.7;
    const leg=y=>y>.6?[T,0,0,sst(.62,.76,y)*.6]:y>.47?[T]:[T,0,T+1,sst(.47,.34,y)];
    s.tube([{y:.75,rx:.098*lw,rz:.13*w,x,n:2.8,c:st},{y:.62,rx:.118*lw,rz:.142*w,x,n:2.9,c:st},{y:.475,rx:.124*lw,rz:.140*w,x,n:2.9,c:st},{y:.475,rx:.124*lw,rz:.140*w,x,n:2.9,c:al},{y:.452,rx:.125*lw,rz:.141*w,x,n:2.9,c:al},{y:.452,rx:.104*lw,rz:.118*w,x,n:2.9,c:shade(st,-.18)}],leg,{seg:18,dome:-.02});
    const boot=L.shoe,so=boot?(keeper?'#ffd23f':team.sock):null,c2=so||sk;
    s.tube([{y:.58,rx:.088*lw,x,c:skD},{y:.46,rx:.082*lw,x,c:sk},{y:.405,rx:.078*lw,rz:.083*lw,x,z:.004,c:sk},{y:.34,rx:.074*lw,x,c:sk},{y:.30,rx:.079*lw,x,z:-.006,c:sk},{y:.30,rx:(so?.086:.079)*lw,x,z:-.006,c:so?shade(so,-.12):sk},{y:.272,rx:(so?.087:.079)*lw,x,z:-.008,c:so?shade(so,-.12):sk},{y:.272,rx:(so?.084:.079)*lw,x,z:-.008,c:c2},{y:.20,rx:(so?.080:.074)*lw,x,z:-.006,c:c2},{y:.11,rx:.062*lw,x,c:c2},{y:.05,rx:.060*lw,x,c:c2}],y=>y>.2?leg(y):[T+1,0,T+2,sst(.16,.07,y)],{seg:14,bot:false});
    const ft=[T+2],flat=p=>[p[0],Math.max(p[1],-.052),p[2]];
    if(boot){s.blob(x,.066,.052,.078,.064,.158,boot,ft,{n:2.7,u:16,v:10,p:p=>[p[0]*(1+.12*sst(-.1,.1,p[2])),Math.max(p[1],-.05)*(p[2]>.03?1-1.6*(p[2]-.03):1),p[2]]});
      s.blob(x,.022,.054,.086,.022,.166,C(boot).getHSL({}).l>.8?'#ff7a4d':'#ffffff',ft,{n:3.4,u:16,v:5});s.blob(x,.112,.075,.040,.014,.055,C(boot).getHSL({}).l>.6?'#3a3240':'#ffffff',ft,{n:2.6,u:8,v:5});}
    else{s.blob(x,.054,.045,.066,.05,.128,sk,ft,{n:2.5,u:14,v:8,p:flat});for(let i=0;i<4;i++)s.blob(x-d*.042+d*i*.028,.028,.168-i*.008,.018,.02,.026,sk,ft,{n:2.2,u:7,v:5});}
  }
  // arms
  for(const d of[1,-1]){const A=d>0?3:5,x=d*(.262+(w-1)*.2),aw=1+(w-1)*.9,arm=y=>y>1.1?[A,0,1,sst(1.1,1.24,y)*.55]:y>1.0?[A]:[A,0,A+1,sst(1.0,.89,y)];
    s.tube([{y:1.232,rx:.050*aw,x:x-d*.022,c:sh},{y:1.215,rx:.078*aw,x:x-d*.012,c:sh},{y:1.16,rx:.092*aw,x,c:sh},{y:1.045,rx:.093*aw,x:x+d*.004,c:sh},{y:1.045,rx:.093*aw,x:x+d*.004,c:al},{y:1.02,rx:.095*aw,x:x+d*.004,c:al},{y:1.02,rx:.076*aw,x:x+d*.004,c:shade(sh,-.18)}],arm,{seg:14,dome:.006});
    const fc=keeper?'#50566f':sk;
    s.tube([{y:1.09,rx:.064*aw,x,c:skD},{y:1.0,rx:.061*aw,x,c:fc},{y:.945,rx:.058*aw,x,c:fc},{y:.87,rx:.060*aw,x,c:fc},{y:.79,rx:.050*aw,x,c:fc},{y:.74,rx:.048*aw,x,c:fc}],arm,{seg:12});
    const h=keeper?1.45:1,hc=keeper?'#ffd23f':sk;
    if(keeper)s.tube([{y:.795,rx:.066,x,c:'#ffffff'},{y:.76,rx:.070,x,c:'#ffffff'}],()=>[A+1],{seg:12});
    s.blob(x,.715-(h-1)*.05,.004,.050*h,.062*h,.058*h,hc,A+1,{n:2.6,u:12,v:8});s.blob(x-d*.012,.725-(h-1)*.04,.056*h,.022*h,.036*h,.022*h,hc,A+1,{n:2.4,u:8,v:6,r:[-.5,0,0]});
    if(!keeper&&num===10)s.tube([{y:1.012,rx:.068*aw,x,c:'#fff'},{y:.985,rx:.067*aw,x,c:'#fff'}],arm,{seg:12});}
  // head
  const hp=p=>[p[0]*jaw(p[1]),p[1],p[2]];
  s.blob(...HC,...HR,sk,2,{n:HN,u:26,v:18,p:hp,cf:d=>shade(sk,d[1]<-.55?-.06:0)});
  for(const d of[1,-1])s.blob(d*.277,HC[1]-.02,-.01,.030,.058,.044,sk,2,{n:2.4,u:10,v:7});
  s.blob(0,HC[1]-.052,.252,.026,.020,.022,shade(sk,-.035,.05),2,{n:2.3,u:10,v:7});
  if(L.beard)s.blob(HC[0],HC[1],HC[2],HR[0]*1.035,HR[1]*1.04,HR[2]*1.03,shade(L.hc,.04),2,{n:HN,u:24,v:8,f:(d,a,t)=>1,p:p=>{const f=p[1]>-.115?(.115+p[1])*-0+1:1;return[p[0]*jaw(p[1]),Math.min(p[1],p[2]>.18&&Math.abs(p[0])<.075?-.20:-.135),p[2]*(f)].map((v,i)=>p[2]<.03?v*(i===1?.96:.94):v);}});
  hair(s,L,team,hp);
  return s;
}
function hair(s,L,team,hp){
  const c=L.hc,[x,y,z]=HC,cap=(col,k,line,o={})=>s.blob(x,y,z,HR[0]*k,HR[1]*k,HR[2]*k,col,2,{n:o.n||HN,u:o.u||28,v:o.v||12,p:hp,t1:a=>Math.PI/2-line(Math.abs(a),a)+.05,f:(d,a,t,v)=>(v>.96?.93:1)*(o.f?o.f(d,a,t,v):1),cf:o.cf});
  // hairline: elevation of the edge at each angle from the front (0) to the back (pi)
  const std=(f,sd,b)=>a=>a<.95?lerp(f,f-.06,sst(0,.95,a)):a<1.25?lerp(f-.06,sd,sst(.95,1.25,a)):a<1.75?sd:lerp(sd,b,sst(1.75,2.2,a));
  const tuft=(px,py,pz,r,l,rx,rz,col=c)=>s.blob(x+px,y+py,z+pz,r,l,r*.85,col,2,{n:2.2,u:9,v:7,r:[rx,0,rz],p:p=>{const k=1-.72*sst(-.2*l,l,p[1]);return[p[0]*k,p[1],p[2]*k];}});
  const h=L.hair,top=.27;
  if(h==='short'){cap(c,1.075,std(.52,.02,-.62));for(let i=0;i<5;i++)tuft(-.17+i*.085,.215-Math.abs(i-2)*.012,.205,.062,.095,2.25,(i-2)*-.18+.3);}
  if(h==='spike'){cap(c,1.06,std(.56,.05,-.6));for(let r=0;r<3;r++)for(let i=0;i<4+r%2;i++){const n=4+r%2,px=(i-(n-1)/2)*.115;tuft(px,top-.02-Math.abs(px)*.25,.15-r*.13,.075,.15-.02*r,.55-r*.42,-px*2.6);}}
  if(h==='fade'){cap(shade(L.skin,-.17),1.018,std(.5,-.1,-.6));cap(c,1.085,a=>a<.8?.6:.62,{v:8});}
  if(h==='mohawk'){cap(shade(L.skin,-.14),1.016,std(.5,-.05,-.6));for(let i=0;i<8;i++){const a=-.72+i*.36;s.blob(x,y+Math.cos(a)*.285,z-Math.sin(a)*.27,.062,.125-.006*i,.085,i%2?c:shade(c,-.03),2,{n:2.4,u:9,v:7,r:[-a*.95-.1,0,0]});}}
  if(h==='curly'){cap(c,1.10,std(.55,.02,-.62),{u:36,v:16,f:(d,a,t)=>1+.045*Math.sin(d[0]*15)*Math.sin(d[1]*14+1)*Math.sin(d[2]*15+2)});for(let i=0;i<20;i++){const a=i*2.4,r=.24*Math.sqrt((i+.5)/20),px=Math.sin(a)*r,pz=Math.cos(a)*r*.9;s.blob(x+px,y+top+.01-r*r*1.0,z+pz,.072,.062,.072,i%3?c:shade(c,.03),2,{n:2.1,u:8,v:6});}}
  if(h==='bald')cap(shade(L.skin,.02),1.004,()=>.6);
  if(h==='long'||h==='pony'||h==='bun'){cap(c,1.075,std(.50,-.12,h==='long'?-.9:-.5));
    for(const d of[-1,1]){tuft(d*.10,.20,.20,.075,.12,2.3,d*.75);tuft(d*.262,.02,.10,.045,h==='long'?.16:.11,3.0,0);}
    if(h==='long')s.blob(x,y-.15,z-.16,.235,.235,.115,c,2,{n:2.8,u:16,v:9});
    if(h==='pony'){const b=L.bow||L.band||'#ff5c9a';s.blob(x,y+.255,z-.215,.072,.05,.066,b,2,{n:2.4,u:10,v:7,r:[-.6,0,0]});
      for(const[py,pz,rx,ry]of[[.30,-.325,.118,.095],[.19,-.415,.128,.115],[.04,-.455,.122,.125],[-.11,-.450,.100,.115],[-.235,-.425,.066,.085]])s.blob(x,y+py,z+pz,rx,ry,rx*.82,py===.04||py<-.2?shade(c,.03):c,2,{n:2.3,u:13,v:9,r:[py>.1?.5:0,0,0]});
      for(const d of[-1,1]){s.blob(x+d*.115,y+.335,z-.215,.098,.062,.040,b,2,{n:2.3,u:11,v:8,r:[0,0,d*.45]});s.blob(x+d*.268,y-.04,z+.085,.030,.125,.042,c,2,{n:2.3,u:8,v:7,r:[0,0,d*.12]});}}
    if(h==='bun'){s.blob(x,y+.30,z-.08,.115,.095,.112,c,2,{n:2.2,u:14,v:9});s.blob(x,y+.25,z-.07,.095,.03,.092,team.shirt==='#f0629a'?'#fff':'#ff6bb0',2,{n:2.3,u:14,v:5});s.blob(x+.17,y+.20,z+.15,.042,.042,.02,'#fff',2,{n:2,u:8,v:5});s.blob(x+.17,y+.20,z+.165,.017,.017,.017,'#ffc93c',2,{n:2,u:6,v:4});}}
  // the girls wear the hairstyles of LIFE!: bob with a coloured streak, long waves, two curly puffs, short with a low tail
  if(h==='bob'||h==='wavy'||h==='puf'||h==='braid'){const k=shade(c,.03),k2=shade(c,-.03);cap(c,1.08,std(.50,h==='puf'?.05:-.10,h==='puf'?-.55:-.62));
    for(const[px,w,r]of h==='wavy'?[[-.17,.10,-.75],[-.07,.075,-.45],[.09,.08,.5],[.18,.10,.8]]:[[-.18,.085,-.35],[-.07,.09,-.15],[.05,.09,.2],[.16,.09,.45]])tuft(px,.205-Math.abs(px)*.12,.215,w,.105,2.35,r);
    if(h==='bob'){s.blob(x,y-.045,z-.13,.292,.235,.165,c,2,{n:3.0,u:20,v:10});for(const d of[-1,1])s.blob(x+d*.272,y-.05,z+.035,.056,.215,.125,d>0?c:k,2,{n:2.8,u:12,v:10,r:[0,0,d*.06]});
      if(L.streak)s.blob(x-.252,y+.045,z+.150,.030,.205,.034,L.streak,2,{n:2.4,u:9,v:9,r:[.06,0,-.10]});}
    if(h==='wavy'){for(const[py,w,q]of[[.0,.285,.15],[-.13,.30,.14],[-.26,.275,.125],[-.37,.21,.10]])s.blob(x,y+py,z-.165,w,.115,q,py%.26?c:k2,2,{n:2.6,u:18,v:8});
      for(const d of[-1,1])for(const[py,px,r]of[[.02,.285,.068],[-.10,.305,.072],[-.22,.285,.066],[-.32,.30,.052]])s.blob(x+d*px,y+py,z+.015,r,.085,r*1.25,py<-.15?k:c,2,{n:2.2,u:10,v:8,r:[0,0,d*.2]});}
    if(h==='puf')for(const d of[-1,1]){s.blob(x+d*.27,y+.215,z-.06,.05,.05,.05,L.band||'#ffd34f',2,{n:2.4,u:9,v:7});s.blob(x+d*.40,y+.30,z-.07,.150,.150,.140,c,2,{n:2.1,u:16,v:12});for(let i=0;i<11;i++){const a=i*2.4,e=1-2*(i+.5)/11,r=Math.sqrt(1-e*e);s.blob(x+d*.40+Math.cos(a)*r*.12,y+.30+e*.12,z-.07+Math.sin(a)*r*.11,.062,.062,.060,i%2?c:k,2,{n:2.1,u:8,v:6});}s.blob(x+d*.27,y-.05,z+.10,.024,.085,.030,c,2,{n:2.2,u:7,v:6,r:[0,0,d*.2]});}
    if(h==='braid'){s.blob(x,y-.02,z-.15,.285,.20,.13,c,2,{n:2.9,u:18,v:9});s.blob(x-.268,y-.04,z+.05,.045,.16,.09,c,2,{n:2.5,u:10,v:8});
      for(let i=0;i<6;i++){const r=.092-i*.006;s.blob(x+.262+Math.min(i,2)*.012,y-.07-i*.082,z+.055+Math.min(i,3)*.042,r,.062,r*.95,i%2?k:c,2,{n:2.2,u:11,v:8,r:[0,0,i%2?.35:-.35]});}
      const b=L.band||'#ff5c9a';s.blob(x+.286,y-.555,z+.182,.056,.030,.056,b,2,{n:2.4,u:10,v:6});s.blob(x+.286,y-.625,z+.182,.050,.062,.048,c,2,{n:2.1,u:9,v:7});}
  }
  if(h==='cap'||h==='bucket'){cap(L.hc,1.045,std(.2,-.05,-.55));const k=L.cap;
    if(h==='cap'){cap(k,1.12,()=>.33,{n:2.8});s.blob(x,y+.115,z+.325,.185,.020,.16,shade(k,-.06),2,{n:2.7,u:18,v:6,r:[.12,0,0]});s.blob(x,y+.305,z,.026,.016,.026,'#fff',2,{n:2,u:8,v:5});s.blob(x,y+.185,z+.285,.055,.045,.016,'#fff',2,{n:2.6,u:10,v:6,r:[-.18,0,0]});}
    else{cap(k,1.13,()=>.42,{n:3});s.tube([{y:y+.15,rx:.305,rz:.285,c:k},{y:y+.075,rx:.39,rz:.37,c:shade(k,-.05)},{y:y+.06,rx:.385,rz:.365,c:shade(k,-.12)},{y:y+.13,rx:.29,rz:.27,c:shade(k,-.15)}],()=>[2],{seg:22,top:false,bot:false});s.tube([{y:y+.19,rx:.312,rz:.288,c:team.shirt},{y:y+.15,rx:.316,rz:.292,c:team.shirt}],()=>[2],{seg:22,top:false,bot:false});}}
  if(h==='peci'){cap(L.hc,1.045,std(.3,-.02,-.55));s.tube([{y:y+.335,rx:.232,rz:.215,n:2.5,c},{y:y+.325,rx:.25,rz:.232,n:2.5,c},{y:y+.13,rx:.292,rz:.268,n:2.6,c},{y:y+.125,rx:.27,rz:.25,n:2.6,c}],()=>[2],{seg:22,bot:false});s.tube([{y:y+.165,rx:.2885,rz:.2655,n:2.6,c:'#c9973f'},{y:y+.145,rx:.292,rz:.269,n:2.6,c:'#c9973f'}],()=>[2],{seg:22,top:false,bot:false});}
  if(h==='caping'){cap(c,1.045,std(.35,.0,-.55));const k='#e6bf6c';s.tube([{y:y+.44,rx:.02,c:k},{y:y+.40,rx:.07,c:k},{y:y+.13,rx:.46,c:shade(k,-.04)},{y:y+.115,rx:.462,c:shade(k,-.16)},{y:y+.15,rx:.40,c:shade(k,-.2)}],()=>[2],{seg:24,bot:false});for(const r of[[.34,.17],[.245,.29]])s.tube([{y:y+r[0],rx:r[1]*.98,c:team.shirt},{y:y+r[0]-.018,rx:r[1]+.025,c:team.shirt}],()=>[2],{seg:24,top:false,bot:false});}
  // a bow or a frangipani above the ear
  if(L.bow&&h!=='pony'){const X=x+.170,Y=y+.300,Z=z+.085;for(const d of[-1,1])s.blob(X+d*.072,Y+d*-.028,Z+.02,.078,.056,.036,L.bow,2,{n:2.3,u:11,v:8,r:[0,.5,-.4+d*.35]});s.blob(X,Y,Z+.045,.030,.032,.028,shade(L.bow,-.10),2,{n:2.4,u:8,v:6});}
  if(L.flower){const X=x+.225,Y=y+.165,Z=z+.165;for(let i=0;i<5;i++){const a=i*TAU/5+.3;s.blob(X+Math.cos(a)*.046,Y+Math.sin(a)*.046,Z+.01-Math.cos(a)*.02,.036,.036,.018,'#ffffff',2,{n:2,u:9,v:6,r:[0,.7,0]});}s.blob(X+.012,Y,Z+.024,.021,.021,.016,'#ffc93c',2,{n:2,u:8,v:5});}
  if(L.band&&h!=='puf'&&h!=='braid')s.tube([{y:y+.155,rx:HR[0]*1.115,rz:HR[2]*1.13,n:HN,c:L.band},{y:y+.10,rx:HR[0]*1.125,rz:HR[2]*1.14,n:HN,c:L.band}],()=>[2],{seg:26,top:false,bot:false});
}

export const DETAIL={q:1};
export function makePlayer(team,p,num,keeper){
  const L=p.look,root=new THREE.Group(),geo=build(team,L,num,keeper,DETAIL.q).geo();
  const bones=BONES.map(([n,pr,x,y,z])=>{const b=new THREE.Bone();b.name=n;const q=pr<0?[0,0,0]:BONES[pr].slice(2);b.position.set(x-q[0],y-q[1],z-q[2]);return b;});
  BONES.forEach(([,pr],i)=>pr>=0&&bones[pr].add(bones[i]));
  const map=jersey(team,num,keeper,p.name.toUpperCase());
  const m=patch(new THREE.MeshLambertMaterial({vertexColors:true,map}),'chr'),mesh=new THREE.SkinnedMesh(geo,m);
  mesh.add(bones[0]);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
  const ft=faceTex(L,num+p.name.length),fm=patch(new THREE.MeshLambertMaterial({map:ft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'chr'),f=new THREE.Mesh(faceGeo(),fm);
  f.position.set(HC[0],HC[1]-1.27,HC[2]);f.renderOrder=3;f.receiveShadow=true;bones[2].add(f);
  const k=1.06*(L.fem?.965:1);mesh.scale.setScalar(k);root.add(mesh);
  return{root,mesh,bones,ft,k,P:new Float32Array(NC),G:new Float32Array(NC),R:new Float32Array(6),face:-1,ph:Math.random()*TAU,t:Math.random()*9,bl:2,dispose(){geo.dispose();m.dispose();fm.dispose();map.dispose();ft.dispose();}};
}
// spectators: baked once in two poses, drawn with two calls in total
export function bakeFan(look,team,up,q=.5){
  const s=build(team,look,3,false,q,team.shirt);const G=s.geo(true),rig=BONES.map(b=>b.slice(2));
  // bend arms by hand: shoulder pivot
  const P=G.attributes.position,N=G.attributes.normal,I=G.attributes.skinIndex,W=G.attributes.skinWeight,v=new THREE.Vector3(),mt=new THREE.Matrix4();
  for(let i=0;i<P.count;i++){let b=I.getX(i);if(W.getY(i)>.5)b=I.getY(i);if(b<3||b>6)continue;const d=b<5?1:-1,sh=rig[b<5?3:5],ang=d*(up?2.55:.24);v.fromBufferAttribute(P,i).sub(new THREE.Vector3(...sh));mt.makeRotationZ(ang);v.applyMatrix4(mt).add(new THREE.Vector3(...sh));P.setXYZ(i,v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix4(mt);N.setXYZ(i,v.x,v.y,v.z);}
  const f=new Shape(q);for(const d of[-1,1])f.blob(d*.105,HC[1]-.02,.252,.030,.046,.012,'#2a1712',2,{u:12,v:8,n:2.6});f.blob(0,HC[1]-.13,.25,up?.065:.05,up?.05:.014,.010,'#7a2222',2,{u:12,v:8,n:2.4});
  return[G,f.geo(true)];
}

// ---------- animation ----------
// channels: 0 hipY 1 hipPitch 2 hipRoll 3 hipYaw | 4 chestPitch 5 yaw 6 roll | 7 headPitch 8 yaw 9 roll
// 10-12 left arm x z y, 13 elbow | 14-17 right arm | 18 thighL x 19 z 20 knee 21 foot | 22-25 right | 26 hipX 27 hipZ
const NC=28,TH=.315,SH=.315;
const AL=10,AR=14,LL=18,LR=22;
// put an ankle at (x sideways, y above ground, z ahead) relative to under the hip
function leg(g,o,dx,fy,dz,toe=0){
  const h=.72+g[0]-.09-fy,a=TH,b=SH;let L=Math.hypot(h,dz);const mx=a+b-.004;if(L>mx)L=mx;if(L<.12)L=.12;
  const th=-Math.atan2(dz,Math.max(.05,h)),A=Math.acos(clamp((a*a+L*L-b*b)/(2*a*L),-1,1)),K=Math.PI-Math.acos(clamp((a*a+b*b-L*L)/(2*a*b),-1,1));
  g[o]=th-A-g[1];g[o+1]=Math.atan2(dx,Math.max(.2,h));g[o+2]=K;g[o+3]=-(th-A+K)+toe;}
const ease=(k,a,b)=>sst(a,b,k),bell=(k,a,b,c)=>sst(a,b,k)*(1-sst(b,c,k));
const arms=(g,lx,lz,le,rx,rz,re)=>{g[AL]=lx;g[AL+1]=lz;g[AL+3]=le;g[AR]=rx;g[AR+1]=rz;g[AR+3]=re;};

function loco(c,o,g){
  const sp=o.speed||0,run=sst(2.2,5.6,sp),mv=sst(.15,1.1,sp),lx=o.lx||0,lz=o.lz??1,t=c.t;
  const S=lerp(1.05,2.75,sst(.6,7.5,sp)),st=lerp(.60,.36,run),A=S*st/2,lift=lerp(.09,.30,run);
  g[0]=lerp(o.ready?-.085+Math.sin(t*5)*.008:-.012+Math.sin(t*2.2)*.006,lerp(-.035,-.075,run)+Math.cos(c.ph*2+.6)*lerp(.012,.045,run),mv);
  g[1]=lerp(o.ready?.10:0,(.05+.20*run)*(lz<-.2?-.4:1),mv);g[2]=Math.sin(c.ph)*.05*mv;g[3]=Math.sin(c.ph)*.13*mv*lz;
  g[4]=lerp(o.ready?.16:.02+Math.sin(t*2.2)*.02,.05+.07*run,mv);g[5]=-Math.sin(c.ph)*(.16+.2*run)*mv;g[6]=-(o.bank||0)*.30;g[2]-=(o.bank||0)*.12;
  g[7]=-g[1]-g[4]*.75;g[8]=clamp(o.look||0,-1.1,1.1)*.75;g[9]=Math.sin(t*.9)*.025*(1-mv);
  for(const[q,off]of[[LL,0],[LR,Math.PI]]){let f=((c.ph+off)/TAU)%1;if(f<0)f+=1;let z,y,toe=0;
    if(f<st){z=lerp(A,-A,f/st);y=.05*sst(.7,1,f/st);toe=.55*sst(.72,1,f/st);}
    else{const u=(f-st)/(1-st);z=lerp(-A,A,u*u*(3-2*u))+.10*run*Math.sin(u*Math.PI);y=lift*Math.sin(Math.PI*Math.pow(u,.72))+.05*(1-u);toe=.6*(1-u)-.22*u;}
    const w=o.ready?.075:.012;leg(g,q,(q===LL?1:-1)*w*(1-mv)+lx*z*mv,y*mv,(lz*z)*mv+(1-mv)*(q===LL?.03:-.03),toe*mv);}
  const s=Math.sin(c.ph),a=lerp(.35,1.05,run)*mv,e=lerp(-.55,-1.65,run);
  const id=o.ready?[-.42,.42,-.95]:[.04+Math.sin(t*2.2)*.03,.16,-.24];
  arms(g,lerp(id[0],s*a*lz-.12,mv),lerp(id[1],.17+.10*run,mv),lerp(id[2],e+.35*s,mv),lerp(id[0],-s*a*lz-.12,mv),-lerp(id[1],.17+.10*run,mv),lerp(id[2],e-.35*s,mv));
  g[26]=g[27]=0;
}
// act poses get k in 0..1 and write over the running pose; R = lift, pitch, roll, yaw of the whole body
const ACT={
  pass(g,k,R){const w=bell(k,0,.18,.34),h=ease(k,.18,.36),r=ease(k,.55,1);g[LR]=lerp(.55*w-.75*h,0,r);g[LR+1]=-.18-.25*w;g[LR+2]=lerp(.9*w+.15*h,.2,r);g[LR+3]=.2;leg(g,LL,.02,0,.02);g[5]=.28*w-.3*h*(1-r);g[4]=.12;arms(g,-.5*h,.65,-.5,.4*h,-.55,-.5);},
  shoot(g,k,R){const w=1-ease(k,.14,.26),h=ease(k,.12,.30),r=ease(k,.58,1);g[0]=-.05+.05*h;leg(g,LL,.05,.02*h,-.05+.03*h);
    g[LR]=lerp(lerp(1.05,-1.62,h),-.1,r);g[LR+1]=-.16;g[LR+2]=lerp(lerp(1.75,.06,ease(k,.17,.32)),.3,r);g[LR+3]=.5*h*(1-r);
    g[1]=lerp(.16*w-.26*h,0,r);g[3]=lerp(-.35*w+.32*h,0,r);g[4]=lerp(.05*w+.30*h,.05,r);g[5]=lerp(-.35*w+.40*h,0,r);arms(g,lerp(lerp(.5,-1.1,h),0,r),lerp(1.05,.25,r),-.45,lerp(lerp(-.8,.95,h),0,r),lerp(-.95,-.25,r),-.5);g[7]=.2*h;R[0]=.10*bell(k,.18,.38,.62);},
  volley(g,k,R){const h=ease(k,.12,.32),r=ease(k,.55,1),j=bell(k,0,.3,.72);R[0]=.38*j;R[2]=.72*j;R[3]=lerp(-.9*(1-h)+.6*h,0,r);g[LR]=lerp(-.7*h,-.05,r);g[LR+1]=lerp(-1.45*h-.3,-.08,r);g[LR+2]=lerp(1.6*(1-h)+.05,.2,r);g[LL]=-.15;g[LL+2]=.45;arms(g,-.4,1.7*(1-r)+.2,-.3,.5,-1.2*(1-r)-.2,-.4);g[7]=.2;},
  salto(g,k,R){const u=ease(k,0,.20),h=ease(k,.18,.33),d=ease(k,.42,.62),r=ease(k,.74,1);
    R[0]=lerp(1.02*u*(1-d)-.56*d,0,r);R[1]=lerp(-1.75*u,-1.5,d)*(1-r);
    g[LR]=lerp(lerp(.5,-1.9,h),-.35,d)*(1-r);g[LR+2]=lerp(lerp(1.5,.04,h),.55,d)*(1-r)+.05;g[LL]=lerp(lerp(-1.5,.15,h),-.7,d)*(1-r);g[LL+2]=lerp(lerp(1.4,1.2,h),1.0,d)*(1-r)+.05;g[LL+1]=.1;g[LR+1]=-.1;
    arms(g,lerp(-.5,.7,d)*(1-r),1.35*(1-r)+.2,-.35,lerp(-.5,.7,d)*(1-r),-1.35*(1-r)-.2,-.35);g[4]=.35*h*(1-r);g[7]=.35*(1-r);g[0]=0;},
  header(g,k,R){const j=bell(k,0,.34,.8);R[0]=.62*j;g[4]=lerp(-.35,.42,ease(k,.22,.38))*(1-ease(k,.6,1));g[7]=lerp(-.35,.45,ease(k,.24,.38))*(1-ease(k,.6,1));g[LL]=.35*j;g[LL+2]=1.0*j;g[LR]=.1*j;g[LR+2]=.7*j;arms(g,-.5,.9*j+.2,-1,-.5,-.9*j-.2,-1);},
  slide(g,k,R){const a=ease(k,0,.14),r=ease(k,.74,1),q=a*(1-r);R[0]=-.50*q;R[1]=-1.12*q;R[2]=-.22*q;g[1]=0;g[LR]=-.52*q;g[LR+2]=.10;g[LR+3]=-.35;g[LL]=-.62*q;g[LL+2]=1.75*q;g[LL+1]=.35*q;g[4]=.62*q;g[7]=.25*q;arms(g,.75*q,.75*q+.2,-.35,-.6*q,-1.35*q-.2,-.3);},
  steal(g,k,R){const h=bell(k,0,.34,.95);g[0]=-.12*h;g[1]=.10;leg(g,LL,.03,0,-.30*h);leg(g,LR,-.03,.05*h,.52*h,-.2*h);g[4]=.22*h;g[3]=.3*h;arms(g,-.55*h,.75,-.7,.75*h,-.8,-.5);},
  stumble(g,k,R,c){const q=1-ease(k,.7,1),s=Math.sin(k*15);g[0]=-.10*q;g[1]=-.22*q;g[2]=.24*s*q;R[3]=.9*Math.sin(k*5)*q;leg(g,LL,.14*q,.05*Math.max(0,s)*q,-.1+.18*s*q);leg(g,LR,-.14*q,.05*Math.max(0,-s)*q,.1-.18*s*q);arms(g,-1.1*q+.7*s*q,1.35*q+.15,-.4,-1.1*q-.7*s*q,-1.35*q-.15,-.4);g[7]=.3*q;g[9]=.3*s*q;},
  fall(g,k,R){const a=ease(k,0,.20),b=bell(k,.18,.28,.40),r=ease(k,.72,1),q=a*(1-r);R[0]=(.30*bell(k,0,.10,.2)+.08*b-.56)*q;R[1]=-1.50*q;g[LL]=-.55*q;g[LL+2]=.95*q;g[LR]=-.18*q;g[LR+2]=.35*q;g[LL+1]=.25*q;g[LR+1]=-.25*q;arms(g,-.5*q,1.45*q+.15,-.25,-.5*q,-1.45*q-.15,-.25);g[7]=.35*q;g[4]=.12*q;},
  dive(g,k,R,c,d){const a=ease(k,0,.16),r=ease(k,.76,1),q=a*(1-r),f=Math.sin(Math.min(1,k/.52)*Math.PI);R[0]=(.62*f*(d.h??.6)-.54*Math.max(ease(k,.34,.5),1-ease(k,0,.12)*1.0-.6*0)*ease(k,.1,.5))*q;R[2]=-(d.dir||1)*1.36*q;arms(g,-.35*q,2.85*q+.15*(1-q),-.1,-.35*q,-2.85*q-.15*(1-q),-.1);const L=d.dir>0?LR:LL,M=d.dir>0?LL:LR;g[L]=.1*q;g[L+2]=.25*q;g[M]=-.75*q;g[M+2]=1.25*q;g[L+1]=(d.dir>0?-1:1)*.15;g[6]=(d.dir||1)*-.12*q;g[8]=0;},
  jumpsave(g,k,R){const j=bell(k,0,.34,.8);R[0]=.62*j;arms(g,-2.9*j,.18,-.15,-2.9*j,-.18,-.15);g[LL+2]=.7*j;g[LL]=-.2*j;g[LR+2]=.4*j;g[7]=-.4*j;},
  hold(g,k,R){arms(g,-1.02,.02,-1.12,-1.02,-.02,-1.12);g[AL+2]=-.35;g[AR+2]=.35;g[4]=.12;},
  throw(g,k,R){const h=ease(k,.25,.5),r=ease(k,.65,1);g[5]=lerp(lerp(-.6,.6,h),0,r);g[AR]=lerp(lerp(.9,-2.2,ease(k,.2,.42)),-.4,ease(k,.42,.8));g[AR+1]=-.9*(1-r)-.2;g[AR+3]=-.5;g[AL]=lerp(-1.2,.4,h)*(1-r);leg(g,LL,.03,0,.25*(1-r));leg(g,LR,-.03,0,-.2*(1-r));},
  spin(g,k,R){const u=k*k*(3-2*k);R[3]=TAU*u;R[0]=.05*Math.sin(k*Math.PI);g[0]=-.10;g[2]=.14*Math.sin(k*Math.PI);leg(g,LR,-.05,.10*Math.abs(Math.sin(k*TAU)),.26*Math.cos(k*TAU));leg(g,LL,.05,.10*Math.abs(Math.cos(k*TAU)),-.20*Math.cos(k*TAU));arms(g,-.3,1.05,-.6,-.3,-1.05,-.6);g[7]=.3;},
  elastico(g,k,R,c,d){const q=Math.sin(k*Math.PI),s=d.dir||1;g[0]=-.12*q;g[2]=-s*.34*q*(k<.45?-1:1);g[6]=s*.25*q;leg(g,LR,k<.4?-.28*q:.26*q*s,.06,.24);leg(g,LL,.06,0,-.08);arms(g,-.4,.95,-.8,-.4,-.95,-.8);g[7]=.3;},
  nutmeg(g,k,R){const h=bell(k,0,.2,.5);g[0]=-.06*h;leg(g,LR,.0,.04,.45*h);leg(g,LL,.03,0,-.18*h);g[4]=.2*h;arms(g,.4*h,.6,-.8,-.7*h,-.6,-.8);},
  sombrero(g,k,R){const h=ease(k,.08,.26)*(1-ease(k,.4,.7)),l=ease(k,.3,.8);g[LR]=-1.15*h;g[LR+2]=.95*h;g[LR+3]=-.5*h;leg(g,LL,.03,0,-.03);g[1]=-.12*h;g[7]=-.55*l*(1-ease(k,.85,1));arms(g,-.2,.85*h+.2,-.4,-.2,-.85*h-.2,-.4);},
  drag(g,k,R){const q=Math.sin(k*Math.PI);g[0]=-.09*q;g[1]=-.10*q;leg(g,LR,-.02,.12*q,lerp(.38,-.32,k));leg(g,LL,.05,0,-.02);arms(g,-.3,.8,-.5,-.3,-.8,-.5);g[7]=.35;},
  juggle(g,k,R,c){const s=Math.sin(c.t*6.2);leg(g,LR,-.02,.26*Math.max(0,s),.24*Math.max(0,s)+.02);leg(g,LL,.02,.26*Math.max(0,-s),.24*Math.max(0,-s)+.02);arms(g,-.15,.55,-.6,-.15,-.55,-.6);g[7]=.25;g[0]=-.03;},
  // celebrations and idle personality
  plane(g,k,R,c){arms(g,0,1.5,-.05,0,-1.5,-.05);g[2]=Math.sin(c.t*4)*.28;g[7]=-.25;},
  jump(g,k,R,c){const j=Math.abs(Math.sin(c.t*6.5));R[0]=.42*j;arms(g,-2.75,.35,-.3-.4*j,-2.75,-.35,-.3-.4*j);g[LL]=-.3*j;g[LL+2]=1.1*j;g[LR]=.1*j;g[LR+2]=.9*j;g[7]=-.2;},
  joget(g,k,R,c){const s=Math.sin(c.t*7.4),b=Math.abs(Math.cos(c.t*7.4));g[0]=-.10-.05*b;g[26]=.07*s;g[2]=.15*s;g[3]=.25*s;g[5]=-.35*s;g[6]=-.18*s;leg(g,LL,.10-.07*s,.04*Math.max(0,s),.04);leg(g,LR,-.10-.07*s,.04*Math.max(0,-s),-.04);arms(g,-1.35+.35*s,.45,-1.5+.3*s,-1.35-.35*s,-.45,-1.5-.3*s);g[AL+2]=.5*s;g[AR+2]=.5*s;g[9]=.14*s;},
  flip(g,k,R){const u=ease(k,.12,.62);R[1]=-TAU*u*(k<.9?1:0);R[0]=1.15*Math.sin(clamp((k-.1)/.55,0,1)*Math.PI);const q=bell(k,.1,.36,.66);g[LL]=g[LR]=-1.5*q;g[LL+2]=g[LR+2]=1.8*q;g[0]=-.14*bell(k,0,.08,.16)-.14*bell(k,.6,.68,.8);arms(g,-2.4*(1-q)*(1-ease(k,.8,1)),.3,-.4,-2.4*(1-q)*(1-ease(k,.8,1)),-.3,-.4);},
  kneel(g,k,R,c){g[0]=-.40;g[1]=-.18;g[LL]=-.25;g[LL+2]=1.95;g[LL+3]=.6;g[LR]=-.25;g[LR+2]=1.95;g[LR+3]=.6;arms(g,-.3,2.2+Math.sin(c.t*9)*.12,-.2,-.3,-2.2-Math.sin(c.t*9)*.12,-.2);g[7]=-.35;g[4]=-.12;},
  sad(g,k,R,c){g[4]=.34;g[7]=.5;g[1]=.08;arms(g,-.15,.08,-.12,-.15,-.08,-.12);g[8]=Math.sin(c.t*1.2)*.25;},
  headhands(g,k,R,c){g[4]=.12;g[7]=.25;arms(g,-2.2,.55,-2.0,-2.2,-.55,-2.0);g[AL+2]=.4;g[AR+2]=-.4;},
  crossed(g,k,R,c){arms(g,-.62,-.10,-1.62,-.74,.10,-1.62);g[AL+2]=-1.05;g[AR+2]=1.05;g[4]=-.05;leg(g,LL,.05,0,.02);leg(g,LR,-.05,0,-.02);g[8]=Math.sin(c.t*.6)*.25;},
  hips(g,k,R,c){arms(g,.18,.78,-1.55,.18,-.78,-1.55);leg(g,LL,.07,0,.05);leg(g,LR,-.03,0,-.03);g[2]=.06;g[26]=.02;g[8]=Math.sin(c.t*.5+2)*.3;},
  wave(g,k,R,c){g[AR]=-2.6;g[AR+1]=-.35-.28*Math.sin(c.t*9);g[AR+3]=-.35;g[9]=.12;g[6]=-.08;},
  foot(g,k,R,c){leg(g,LR,-.02,.30,.20,-.1);leg(g,LL,.03,0,-.02);arms(g,.16,.72,-1.5,-.1,-.2,-.35);g[8]=Math.sin(c.t*.7)*.2;},
};
const WHOLE=new Set(['shoot','volley','salto','slide','fall','dive','spin','flip','kneel','jump','joget','stumble']);
// o: speed, lx, lz (travel direction relative to facing), look, bank, ready, act, k, d, over (blend a second act on the upper body)
export function animate(c,o,dt){
  c.t+=dt;const sp=o.speed||0,S=lerp(1.05,2.75,sst(.6,7.5,sp));c.ph=(c.ph+sp/S*TAU*dt)%TAU;
  const g=c.G,R=c.r2||(c.r2=new Float32Array(4));g.fill(0);R.fill(0);loco(c,o,g);
  if(o.act&&ACT[o.act])ACT[o.act](g,clamp(o.k??0,0,1),R,c,o.d||{});
  if(o.over&&ACT[o.over])ACT[o.over](g,0,R,c,{});
  const key=o.act||'';if(key!==c.key){c.key=key;c.mix=0;}c.mix=Math.min(1,(c.mix||0)+dt*(WHOLE.has(key)?16:9));
  const fast=o.act?lerp(18,70,c.mix):lerp(14,46,c.mix),r=1-Math.exp(-fast*dt);for(let i=0;i<NC;i++)c.P[i]+=(g[i]-c.P[i])*r;
  const rr=1-Math.exp(-(o.act?60:22)*dt);
  if((c.key==='spin'||c.key==='flip')&&o.k<.97){c.R[0]=R[0];c.R[1]=R[1];c.R[2]=R[2];c.R[3]=R[3];}
  else{if(Math.abs(c.R[3])>4)c.R[3]=0;if(Math.abs(c.R[1])>4)c.R[1]=0;for(let i=0;i<4;i++)c.R[i]+=(R[i]-c.R[i])*rr;}
  c.bl-=dt;if(c.bl<-.11)c.bl=1.6+Math.random()*3;let f=o.face??0;if(f===0&&c.bl<0)f=1;setFace(c,f);apply(c);
}
export function setFace(c,f){if(f===c.face)return;c.face=f;c.ft.offset.set((f%4)*.25,f>3?0:.5);}
export function apply(c){const P=c.P,b=c.bones,R=c.R,m=c.mesh;
  b[0].position.set(P[26],.72+P[0],P[27]);b[0].rotation.set(P[1],P[3],P[2]);b[1].rotation.set(P[4],P[5],P[6]);b[2].rotation.set(P[7],P[8],P[9]);
  b[3].rotation.set(P[10],P[12],P[11]);b[4].rotation.x=P[13];b[5].rotation.set(P[14],P[16],P[15]);b[6].rotation.x=P[17];
  b[7].rotation.set(P[18],0,P[19]);b[8].rotation.x=P[20];b[9].rotation.x=P[21];b[10].rotation.set(P[22],0,P[23]);b[11].rotation.x=P[24];b[12].rotation.x=P[25];
  // whole-body turn happens around the hips
  const k=c.k,h=.72*k;m.rotation.order='YXZ';m.rotation.set(R[1],R[3],R[2]);const q=m.quaternion;V.set(0,h,0).applyQuaternion(q);m.position.set(-V.x,h-V.y+R[0]+(Math.abs(R[1])>.9||Math.abs(R[2])>.9?0:0),-V.z);}
const V=new THREE.Vector3();
export {NC,ACT,HC};
