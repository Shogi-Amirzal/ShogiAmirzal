// LIFE! contoh gaya baru (Kampung Sekolah): bentuk pulau, laut, material, pasca-proses, siang-malam
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const _q0=new URLSearchParams(location.search).get('q');export const LOWQ=_q0==='low'||(_q0!=='high'&&matchMedia('(pointer:coarse)').matches),SEPI=_q0==='low'||(_q0!=='high'&&matchMedia('(pointer:coarse)').matches&&(navigator.hardwareConcurrency||4)<=4);const dt_=n=>LOWQ&&n>9?Math.max(8,Math.round(n*.6)):n;
let sd=11;export const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
export const rr=(a,b)=>a+(b-a)*rnd();
function noiseTex(){const N=256,a=new Uint8Array(N*N*4),g=(s,p)=>{const v=new Float32Array(p*p);for(let i=0;i<p*p;i++)v[i]=rnd();return(x,y)=>{x*=p/N;y*=p/N;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy),q=(i,j)=>v[(j%p)*p+(i%p)];return lerp(lerp(q(xi,yi),q(xi+1,yi),u),lerp(q(xi,yi+1),q(xi+1,yi+1),u),w)}};
 const f=[4,8,16,32].map(p=>g(0,p)),k=[16,32,64,128].map(p=>g(0,p)),C=9,pt=[];for(let i=0;i<C*C;i++)pt.push([rnd(),rnd()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;a[o]=255*clamp((f[0](x,y)*.5+f[1](x,y)*.27+f[2](x,y)*.15+f[3](x,y)*.08-.5)*1.7+.5,0,1);a[o+2]=255*clamp((k[0](x,y)*.4+k[1](x,y)*.3+k[2](x,y)*.2+k[3](x,y)*.1-.5)*1.7+.5,0,1);
  const X=x/N*C,Y=y/N*C,cx=X|0,cy=Y|0;let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pt[((cy+j+C)%C)*C+(cx+i+C)%C],dx=cx+i+p[0]-X,dy=cy+j+p[1]-Y,d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}a[o+1]=255*clamp(1-(d2-d1)*3.2,0,1);a[o+3]=255}
 const t=new THREE.DataTexture(a,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
// ---- bentuk pulau ----
// tiap pulau = salinan modul ini sendiri (?p=2, ?p=3) dengan peta tanah sendiri; uniform cahaya dipakai bersama
export const ISL=+new URL(import.meta.url).searchParams.get('p')||1;const BSR=ISL>1;
export const EA=19.4,EB=BSR?16:14.6;const wob=t=>1+(BSR?.028:.04)*Math.sin(3*t+(ISL===2?3.4:ISL===3?5.2:ISL===4?1.6:ISL===5?2.6:.9))+.03*Math.sin(5*t+2.4)+.016*Math.sin(8*t+1)+.008*Math.sin(17*t);
export const edgeP=t=>{const w=wob(t);return[Math.cos(t)*EA*w,Math.sin(t)*EB*w]};
export const edge=(x,z)=>{const t=Math.atan2(z/EB,x/EA);return Math.hypot(x/EA,z/EB)/wob(t)};
export const SD=(x,z)=>(1-edge(x,z))*15.5;// jarak ke garis pantai (positif = darat)
const curve=(p,n)=>new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal').getSpacedPoints(n);
const P2=[[13.2,7.6],[9.4,9.2],[4.5,9.3],[-.4,8.8],[-5.4,9.4],[-10,8.8],[-13,6.6],[-12.7,3.8],[-9.6,2.4],[-5,2.2],[-.2,2.7],[4.6,2.3],[9.2,2.2],[12.4,.6],[12.4,-2.4],[9.4,-4.3],[4.8,-4.5],[.2,-4.1],[-4.6,-4.5],[-9.4,-4.9],[-13.8,-6.0]];
export const PATH=curve(BSR?(ISL===5?[[-13.6,7.4],[-9.4,8.7],[-4.5,8.9],[.5,8.3],[5.5,8.8],[10,8],[12.9,5.4],[12.4,2.1],[9,.5],[4.6,.2],[.2,.8],[-4.2,.2],[-8.2,-.6],[-10.7,-3],[-8.9,-5.7],[-5,-6.3],[-1.4,-6.1]]:ISL===4?[...P2].reverse():ISL===3?[...P2.slice(0,-2).map(p=>[-p[0],p[1]]),[9.4,-4.4],[13.9,-3.7]]:P2):[[-13.6,6.0],[-9.6,7.3],[-4.5,7.5],[.5,6.9],[5.5,7.5],[10.2,6.7],[13,4.1],[12.5,.7],[9.2,-1.1],[4.8,-1.1],[.4,-.5],[-4.2,-.9],[-8.8,-1.7],[-13.6,-3.3]],420);
export const PLEN=(()=>{let s=0;for(let i=1;i<PATH.length;i++)s+=PATH[i].distanceTo(PATH[i-1]);return s})();
export function at(s){const u=clamp(s/PLEN,0,1)*(PATH.length-1),i=Math.min(PATH.length-2,u|0),f=u-i,a=PATH[i],b=PATH[i+1],p=PATH[Math.max(0,i-1)],q=PATH[Math.min(PATH.length-1,i+2)];const tx=lerp(b.x-p.x,q.x-a.x,f),tz=lerp(b.z-p.z,q.z-a.z,f),l=Math.hypot(tx,tz);return{x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),tx:tx/l,tz:tz/l}}
const near=(P,x,z)=>{let b=1e9;for(const p of P){const d=(p.x-x)**2+(p.z-z)**2;if(d<b)b=d}return Math.sqrt(b)};
export const GX=-22,GZ=-18,GW=44,GH=36,NX=264,NZ=216;const pd=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)pd[j*NX+i]=near(PATH,GX+(i+.5)/NX*GW,GZ+(j+.5)/NZ*GH);
const smp=(A,x,z)=>{const u=clamp((x-GX)/GW*NX-.5,0,NX-1.01),v=clamp((z-GZ)/GH*NZ-.5,0,NZ-1.01),i=u|0,j=v|0,f=u-i,g=v-j,o=j*NX+i;return lerp(lerp(A[o],A[o+1],f),lerp(A[o+NX],A[o+NX+1],f),g)};
export const pathD=(x,z)=>smp(pd,x,z);
const LV=.46;// tinggi dataran kampung
export function H(x,z){const s=SD(x,z);if(s<0)return -1.9*(1-Math.exp(s*.2));let h=LV*(1-Math.exp(-s*.62));const inn=sst(2.6,5.5,s)*sst(1.8,3.4,pathD(x,z));const flat=sst(6.4,7.6,Math.abs(x-.4))+sst(3.4,4.6,Math.abs(z+(BSR?8.4:6.2)));h+=inn*Math.min(1,flat)*(.10*Math.sin(x*.62+1)*Math.cos(z*.55)+.06*Math.sin(x*1.2+z*.9));h+=1.5*sst(BSR?-11.7:-9.9,BSR?-14:-12.6,z+.6*Math.sin(x*.5))*sst(.6,3,s);return lerp(LV,h,sst(1.7,2.9,pathD(x,z))*1)*1+(s<2.2?(h-LV)*(1-sst(1.7,2.9,pathD(x,z)))*sst(2.2,.4,s):0)}
// ---- peta tanah: R jalan tanah, G bayangan sentuh, B paving ----
export const SW=1232,SH=1008,PX=28;const sc=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=SW;c.height=SH;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,SW,SH);g.scale(PX,PX);g.translate(-GX,-GZ);return g});
export const paint=(k,f,a)=>{const g=sc[k];g.save();g.fillStyle=g.strokeStyle=`rgba(255,255,255,${a??1})`;g.lineCap=g.lineJoin='round';f(g);g.restore()};
export const ao=(x,z,w,h,s=.55,r,ry=0)=>paint(1,g=>{g.translate(x,z);g.rotate(-ry);if(r){g.beginPath();g.arc(0,0,w,0,TAU);g.fill()}else g.fillRect(-w/2,-h/2,w,h)},s);
const spA=new Uint8Array(SW*SH*4),spT=new THREE.DataTexture(spA,SW,SH);spT.magFilter=THREE.LinearFilter;spT.minFilter=THREE.LinearMipmapLinearFilter;spT.generateMipmaps=true;spT.anisotropy=4;
const DW=352,DH=288,hf=new Uint16Array(DW*DH*4),dmT=new THREE.DataTexture(hf,DW,DH,THREE.RGBAFormat,THREE.HalfFloatType);dmT.magFilter=dmT.minFilter=THREE.LinearFilter;
export const flushPaint=()=>{sc.forEach((g,k)=>{const d=g.getImageData(0,0,SW,SH).data,r=[4,6,1][k];let A=new Float32Array(SW*SH),B=new Float32Array(SW*SH);for(let i=0;i<SW*SH;i++)A[i]=d[i*4];
 for(let ps=0;ps<2;ps++)for(const[n,m,st,ln]of[[SH,SW,1,SW],[SW,SH,SW,1]]){for(let j=0;j<n;j++){let s=0;const o=j*ln;for(let i=-r;i<=r;i++)s+=A[o+clamp(i,0,m-1)*st];for(let i=0;i<m;i++){B[o+i*st]=s/(2*r+1);s+=A[o+Math.min(m-1,i+r+1)*st]-A[o+Math.max(0,i-r)*st]}}[A,B]=[B,A]}
 for(let i=0;i<SW*SH;i++)spA[i*4+k]=A[i]});for(let i=0;i<SW*SH;i++)spA[i*4+3]=255;spT.needsUpdate=true;
 const f=THREE.DataUtils.toHalfFloat;for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const x=GX+(i+.5)/DW*GW,z=GZ+(j+.5)/DH*GH,o=(j*DW+i)*4;hf[o]=f(SD(x,z));hf[o+1]=f(H(x,z));hf[o+3]=f(1)}dmT.needsUpdate=true};
const spx=(x,z,k)=>{const i=(x-GX)*PX|0,j=(z-GZ)*PX|0;return i<0||j<0||i>=SW||j>=SH?0:spA[(j*SW+i)*4+k]/255};
export const dirt=(x,z)=>Math.max(spx(x,z,0),spx(x,z,2)),shade=(x,z)=>spx(x,z,1);
// ---- uniform bersama ----
const C=c=>new THREE.Color(c);
const _nt=noiseTex(),UB=globalThis.__LU??={uT:{value:0},uN:{value:0},uWd:{value:1},uDir:{value:0},uEx:{value:1},uSat:{value:1.12},uTi:{value:C('#fff')},uRim:{value:C('#fff')},uFg:{value:C('#bfe6f5')},uFr:{value:new THREE.Vector2(34,120)},uSk:{value:C('#6fb4ee')},uSd:{value:new THREE.Vector3(0,1,0)},uSc:{value:C('#fff')},uPl:{value:new THREE.Vector3()},
 gA:{value:C('#58aa48')},gB:{value:C('#a2d25a')},wS:{value:C('#8fe6da')},wM:{value:C('#35b9cc')},wD:{value:C('#2f9fc6')},uLv:{value:0},uNt:{value:_nt}};
export const U={...UB,uO:{value:new THREE.Vector3()},uSp:{value:spT},uDm:{value:dmT},uDm2:{value:dmT},uO2:{value:new THREE.Vector3(9e3,0,0)}};
const PARS=`
uniform float uT,uN,uDir,uEx,uSat,uLv;uniform vec3 uTi,gA,gB,uRim,uFg,uSk,wS,wM,wD,uSd,uSc;uniform vec2 uFr;uniform vec3 uO,uO2;uniform sampler2D uNt,uSp,uDm,uDm2;varying vec3 vW;varying vec3 vFx;varying float vRn;
vec3 neu(vec3 c){float s=.76,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s,np=1.-q*q/(p+q-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
vec3 grade(vec3 c){c*=uEx*uTi;float l=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(l),c,uSat));return neu(c);}
vec3 spl(vec2 p){return texture2D(uSp,(p-vec2(${GX}.,${GZ}.))/vec2(${GW}.,${GH}.)).rgb;}
vec2 dmp(vec2 p){return texture2D(uDm,(p-vec2(${GX}.,${GZ}.))/vec2(${GW}.,${GH}.)).rg;}
vec2 dmp2(vec2 p){return texture2D(uDm2,(p-vec2(${GX}.,${GZ}.))/vec2(${GW}.,${GH}.)).rg;}
vec3 lawn(vec2 p){float n=texture2D(uNt,p*.035).r,m=texture2D(uNt,p*.21).b;return mix(gA,gB,smoothstep(.22,.78,n*.75+m*.25))*(.86+.24*m);}
float cloudSh(vec2 p){return 1.-.30*(1.-uN)*smoothstep(.56,.74,texture2D(uNt,p*.016+vec2(uT*.0045,uT*.002)).r);}
`;
const KIND={
 vc:`vec3 c=diffuseColor.rgb;float n0=texture2D(uNt,vec2(vW.x+vW.y*.7,vW.z+vW.y*.5)*.13).r,n1=texture2D(uNt,vec2(vW.x+vW.z*.6,vW.y+vW.z*.3)*.55).b;c*=.86+.16*n0+.12*n1;c=mix(c,vec3(1.,.70,.32),vFx.y*uN);diffuseColor.rgb=c*mix(1.,cloudSh(vW.xz),vFx.z);`,
 gr:`vec3 s=spl(vW.xz);float sd=dmp(vW.xz).r;float n=texture2D(uNt,vW.xz*.03).r,m=texture2D(uNt,vW.xz*.23).b,f=texture2D(uNt,vW.xz*.9).b,k=texture2D(uNt,vW.xz*.42).g;vec3 g=lawn(vW.xz)*(.90+.16*f);
  vec3 d=mix(vec3(.62,.38,.22),vec3(.80,.55,.33),smoothstep(.25,.75,m));d*=.84+.30*smoothstep(.3,.7,f);d=mix(d,vec3(.78,.68,.56)*(.9+.2*f),smoothstep(.42,.22,k)*.45);
  float pm=smoothstep(.40,.56,s.r+(m-.5)*.45+(f-.5)*.12);float ed=smoothstep(.22,.42,s.r+(m-.5)*.45)*(1.-pm);
  vec3 c=mix(g,d,pm);c*=1.-.22*ed;
  vec3 sand=mix(vec3(.96,.82,.56),vec3(.88,.69,.42),smoothstep(.3,.8,n));sand*=.93+.14*m;sand*=mix(.93,1.05,smoothstep(.25,.6,f));sand*=1.+.03*sin(sd*7.+n*16.+m*3.);
  float wet=1.-smoothstep(.02,.12,vW.y-uLv*.5+(m-.5)*.05);sand=mix(sand,sand*vec3(.66,.62,.60),wet*.8);sand=mix(sand,vec3(.50,.72,.60),smoothstep(0.,-.55,vW.y)*.7);
  float sm=smoothstep(3.0,2.35,sd+(m-.5)*2.6+(n-.5)*2.2);float se=smoothstep(3.7,2.7,sd+(m-.5)*2.6+(n-.5)*2.2)*(1.-sm);c*=1.-.20*se;c=mix(c,sand,sm);
  vec2 q=vW.xz*vec2(2.6,2.6);float rw=floor(q.y);q.x+=mod(rw,2.)*.5;vec2 fq=abs(fract(q)-.5);float jo=smoothstep(.5,.44,max(fq.x,fq.y));float id=fract(sin(dot(floor(q),vec2(12.98,78.23)))*4375.5);vec3 pv=mix(vec3(.80,.60,.50),vec3(.90,.76,.64),id)*(.92+.14*f)*mix(.72,1.,jo);c=mix(c,pv,smoothstep(.35,.65,s.b));
  float up=inverseTransformDirection(normal,viewMatrix).y;vec3 rk=mix(vec3(.50,.36,.27),vec3(.68,.52,.40),smoothstep(.3,.7,texture2D(uNt,vec2((vW.x+vW.z)*.09,vW.y*.35)).r));c=mix(mix(rk,c,smoothstep(.62,.8,up+(m-.5)*.2)),c,step(vW.y,.3));
  c*=1.-.60*s.g;diffuseColor.rgb=c*cloudSh(vW.xz);`,
 gs:`float t=vFx.x;vec3 c=lawn(vW.xz);c=mix(c*.80,c*1.22+vec3(.05,.05,0.),t)*(.88+.24*vRn);diffuseColor.rgb=c*cloudSh(vW.xz)*(1.-.4*spl(vW.xz).g);`,
 lf:`vec3 c=diffuseColor.rgb;c*=.70+.45*vFx.x+.18*(vFx.y-.5);diffuseColor.rgb=c*cloudSh(vW.xz);`,
 tl:`float f=texture2D(uNt,vW.xz*.5).b;diffuseColor.rgb*=(.90+.18*f)*cloudSh(vW.xz);`,
 cl:``,
 wt:`vec2 D=dmp(vW.xz);float d=-D.r+max(0.,length(vW.xz/vec2(1.32,1.))-17.)*.6,hh=D.g;{vec2 q=vW.xz-uO2.xz,E=dmp2(q);float e=-E.r+max(0.,length(q/vec2(1.32,1.))-17.)*.6;d=min(d,e);if(uO2.x<8e3)hh=max(hh,E.g);}float dp=uLv-hh;float t=uT;
  vec2 w=vW.xz;float n=texture2D(uNt,w*.035+vec2(t*.006,-t*.004)).r,m=texture2D(uNt,w*.12+vec2(-t*.012,t*.016)).b,k=texture2D(uNt,w*.20+vec2(-t*.01,t*.02)).r;
  float dn=d+(n-.5)*2.2;vec3 c=mix(wS,wM,smoothstep(.0,2.6,dn));c=mix(c,wD,smoothstep(2.2,9.,dn));
  float ca=texture2D(uNt,w*.085+(m-.5)*.10+vec2(t*.010,t*.006)).g*texture2D(uNt,w*.071-(k-.5)*.12+vec2(-t*.008,t*.011)).g;c+=ca*ca*mix(.55,.09,smoothstep(0.,5.,d))*(1.-uN*.75);
  float fo=0.;float u=d*.55+t*.13+(n-.5)*1.5;float id=floor(u),fr=fract(u);float br=texture2D(uNt,vec2(w.x*.06+id*.37,id*.21+t*.004)).r;float wd=mix(.11,.035,smoothstep(.5,5.,d))*(.6+.8*k);fo+=smoothstep(wd,wd*.35,abs(fr-.5))*smoothstep(.42,.56,br+(k-.5)*.7)*smoothstep(6.5,1.2,d)*.85;
  float e=.06+.05*k;fo+=smoothstep(e,e*.55,dp)*smoothstep(.2,.5,k+.25);
  float gl=texture2D(uNt,w*.33+vec2(t*.03,t*.02)).b*texture2D(uNt,w*.27-vec2(t*.025,-t*.018)).r;gl=smoothstep(.52,.64,gl)*smoothstep(.5,4.,d)*smoothstep(60.,14.,length(vViewPosition));
  fo=clamp(fo,0.,1.);c=mix(c,vec3(.97,1.,1.)*mix(1.,.55,uN),fo);
  diffuseColor=vec4(c,clamp(max(mix(.50,.97,smoothstep(0.,2.6,dn)),fo),0.,1.)*smoothstep(-.012,.012,dp));vGl=gl*(1.-fo);
  normal=normalize(normal+vec3((k-.5)*.35,(m-.5)*.35,0.));`};
export function patch(m,kind){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);const fx=kind==='vc'||kind==='lf'||kind==='gs';
 s.vertexShader='uniform float uT,uWd;uniform vec3 uPl,uO;varying vec3 vW;varying vec3 vFx;varying float vRn;\n'+(fx?'attribute vec3 fx;\n':'')+s.vertexShader
 .replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 ob=vec3(modelMatrix[3]);vRn=.5;\n#ifdef USE_INSTANCING\nob=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vRn=fract(sin(dot(ob.xz,vec2(12.98,78.23)))*4375.5);\n#endif\n`+(fx?`vFx=fx;`:'vFx=vec3(0.);')
  +(kind==='vc'?`if(fx.x>0.){vec3 pp=ob+position;float a=uT*1.7+pp.x*.45+pp.z*.3,g=sin(a)*.6+sin(a*2.3+1.)*.25+.25;transformed.x+=g*fx.x*uWd;transformed.z+=cos(a*.8)*fx.x*.45*uWd;}`:'')
  +(kind==='lf'?`{float a=uT*1.5+ob.x*.5+ob.z*.4,g=sin(a)*.6+sin(a*2.1+1.)*.3;float hh=position.y*position.y*.018;transformed.x+=(g*hh+sin(uT*3.1+position.y*7.+position.x*9.)*.018)*uWd;transformed.z+=(cos(a*.8)*hh*.6+cos(uT*2.7+position.x*8.)*.015)*uWd;}`:'')
  +(kind==='gs'?`{float a=uT*1.9+ob.x*.7+ob.z*.45,g=sin(a)*.55+sin(a*2.4+ob.x)*.3+.25;float q=fx.x*fx.x;transformed.x+=g*q*.13*uWd;transformed.z+=cos(a*.7)*q*.06*uWd;vec2 dv=ob.xz-uPl.xz;float r=length(dv);float ps=smoothstep(.85,.2,r)*step(abs(uPl.y-ob.y),.7);transformed.xz+=normalize(dv+1e-4)*ps*q*.22;transformed.y*=1.-.5*ps;}`:''))
 .replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz-uO;`);
 s.fragmentShader=PARS+(kind==='wt'?'float vGl=0.;\n':'')+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(kind==='gs'?'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);\n':'')+(kind==='lf'?'normal=normalize(vNormal);\n':'')+'{'+KIND[kind]+'}')
 .replace('#include <opaque_fragment>',`{float r=1.-max(0.,dot(normal,normalize(vViewPosition)));`+(kind==='vc'||kind==='tl'||kind==='pl'?`outgoingLight+=uRim*pow(r,3.2)*.38*(.35+diffuseColor.rgb);`:'')+(kind==='vc'?`outgoingLight+=vec3(1.,.60,.24)*vFx.y*uN*2.2;`:'')
  +(kind==='lf'?`{vec3 V=normalize(cameraPosition-uO-vW);float b=pow(max(0.,dot(-V,uSd)),2.);outgoingLight+=uSc*diffuseColor.rgb*(.10+.45*b)*vFx.x;}`:'')+(kind==='gs'?`outgoingLight+=uSc*diffuseColor.rgb*.10*vFx.x;`:'')
  +(kind==='wt'?`outgoingLight+=uRim*vGl*1.4;`:'')+(kind==='cl'?`{vec3 q=inverseTransformDirection(normal,viewMatrix);float k=smoothstep(-.55,.85,dot(q,uSd)*.75+q.y*.45);vec3 lo=mix(uFg,uSk,.30)*.97,hi=mix(mix(vec3(1.),uSc,.30)*1.12,vec3(.20,.27,.52),uN);outgoingLight=mix(lo,hi,k);}`:'')+`float fg=smoothstep(uFr.x,uFr.y,length(vViewPosition));outgoingLight=mix(outgoingLight,uFg,fg);}
 #include <opaque_fragment>\nif(uDir>.5)gl_FragColor.rgb=grade(gl_FragColor.rgb);`)};m.customProgramCacheKey=()=>'lf'+kind;return m}
KIND.pl='';
const L=o=>new THREE.MeshLambertMaterial(o);
export const VC=patch(L({vertexColors:true}),'vc'),VD=patch(L({vertexColors:true,side:THREE.DoubleSide}),'vc'),GM=patch(L({}),'gr'),WM=patch(L({transparent:true,depthWrite:false}),'wt'),GS=patch(L({side:THREE.DoubleSide}),'gs'),CLM=patch(L({}),'cl');
// ---- perakit bentuk: semua bagian digabung jadi satu mesh berwarna ----
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_n=new THREE.Matrix3(),_v=new THREE.Vector3(),_c=new THREE.Color(),_c2=new THREE.Color();
const cache=new Map(),memo=(k,f)=>{let g=cache.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();g.computeBoundingBox();cache.set(k,g)}return g};
function chamfer(w,h,d,r){const H=[w/2,h/2,d/2],P=[],N=[],v=(s,a)=>s.map((q,i)=>q*(i===a?H[i]:H[i]-r)),tri=(q)=>{const[a,b,c]=q.map(e=>v(e[0],e[1])),u=b.map((x,i)=>x-a[i]),t=c.map((x,i)=>x-a[i]),n=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],m=a.map((x,i)=>x+b[i]+c[i]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)q=[q[0],q[2],q[1]];for(const e of q){P.push(...v(e[0],e[1]));N.push(...[0,1,2].map(i=>i===e[1]?e[0][i]:0))}},quad=(a,b,c,e)=>{tri([a,b,c]);tri([a,c,e])};
 const S=[-1,1];for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,m=(x,y,z)=>{const o=[0,0,0];o[a]=x;o[b]=y;o[c]=z;return o};for(const x of S)quad([m(x,-1,-1),a],[m(x,1,-1),a],[m(x,1,1),a],[m(x,-1,1),a]);for(const y of S)for(const z of S)quad([m(-1,y,z),b],[m(1,y,z),b],[m(1,y,z),c],[m(-1,y,z),c])}
 for(const x of S)for(const y of S)for(const z of S)tri([[[x,y,z],0],[[x,y,z],1],[[x,y,z],2]]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
export const box=(w,h,d,r=.04)=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);return memo('b'+[w,h,d,r].map(v=>v.toFixed(3)),()=>r>.1?new RoundedBoxGeometry(w,h,d,3,r):chamfer(w,h,d,r))},
 cyl=(a,b,h,n=12)=>memo('c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),sph=(r=1,n=16)=>(n=dt_(n),memo('s'+[r,n],()=>new THREE.SphereGeometry(r,n,Math.max(n<7?4:6,n*.7|0)))),cap=(r,l,n=12)=>(n=dt_(n),memo('p'+[r,l,n],()=>new THREE.CapsuleGeometry(r,l,LOWQ?3:5,n))),
 tor=(r,t,a=TAU,n=20)=>memo('t'+[r,t,a,n],()=>new THREE.TorusGeometry(r,t,7,n,a)),lathe=(pts,n=20)=>(n=dt_(n),memo('l'+n+pts.join(),()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n))),
 tube=(pts,r,n=16,m=6)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,m).toNonIndexed();g.computeBoundingBox();return g},
 lump=(r,det,amp,seed)=>memo('u'+[r,det,amp,seed],()=>{let g=new THREE.IcosahedronGeometry(r,det);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amp*(Math.sin(x*4.1/r+seed)*Math.sin(y*3.7/r+seed*2)+.6*Math.sin(z*5.3/r+seed*3)*Math.sin(x*3.1/r));p.setXYZ(i,x*k,y*k*(y<0?.82:1),z*k)}g.computeVertexNormals();return g});
export class Bd{constructor(){this.a=[];this.n=0}
 add(g,col,x=0,y=0,z=0,o={}){const s=o.s||1,sx=s.length?s[0]:s,sy=s.length?s[1]:s,sz=s.length?s[2]:s;_e.set(o.rx||0,o.ry||0,o.rz||0);_m.compose(_p.set(x,y,z),_q.setFromEuler(_e),_s.set(sx,sy,sz));if(o.m)_m.premultiply(o.m);this.a.push({g,m:_m.clone(),c:col,o});this.n+=g.attributes.position.count;return this}
 geo(){const P=new Float32Array(this.n*3),N=new Float32Array(this.n*3),K=new Float32Array(this.n*3),F=new Float32Array(this.n*3);let k=0;for(const{g,m,c,o}of this.a){const p=g.attributes.position,nn=g.attributes.normal,bb=g.boundingBox,hy=Math.max(1e-4,bb.max.y-bb.min.y),lo=o.g??.84;_n.getNormalMatrix(m);if(!o.cf)_c.set(c);const jt=o.j?1+(rnd()-.5)*o.j:1;
  for(let i=0;i<p.count;i++,k+=3){_v.fromBufferAttribute(p,i);const u=(_v.y-bb.min.y)/hy;if(o.cf)_c.set(o.cf(_v,u));const b=(lo+(1-lo)*u)*jt;K[k]=_c.r*b;K[k+1]=_c.g*b;K[k+2]=_c.b*b;F[k]=o.sw?(typeof o.sw==='function'?o.sw(_v,u):o.sw):this.nb?-1:0;F[k+1]=o.em||0;F[k+2]=o.lf||0;_v.applyMatrix4(m);P[k]=_v.x;P[k+1]=_v.y;P[k+2]=_v.z;_v.fromBufferAttribute(nn,i).applyMatrix3(_n).normalize();N[k]=_v.x;N[k+1]=_v.y;N[k+2]=_v.z}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(K,3));G.setAttribute('fx',new THREE.BufferAttribute(F,3));return G}
 bare(){this.nb=1;return this}
 mesh(mat=VC,sh=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=sh;m.receiveShadow=true;return m}}
// ---- pasca-proses: bloom, blur miniatur, vinyet ----
export class Post{constructor(R){this.R=R;const o={type:THREE.HalfFloatType,depthBuffer:true};this.a=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.b=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.c=this.b.clone();
 this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
 this.mb=mk('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float br;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);vec3 c=texture2D(t,v+d*float(i)).rgb;if(br>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,1.7,l);c=min(c,vec3(3.));}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},br:{value:1}});
 this.mc=mk(PARS.replace(/varying[^;]*;/g,'')+`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float ts,vg;void main(){float y=v.y-.47,r=ts*smoothstep(.20,.56,abs(y))*3.6;vec3 c=texture2D(t,v).rgb;if(r>.25){for(int i=0;i<14;i++){float f=float(i),a=f*2.399,q=sqrt((f+.6)/14.);c+=min(texture2D(t,v+vec2(cos(a),sin(a))*q*r*px).rgb,vec3(2.5));}c/=15.;}c+=texture2D(b,v).rgb*.55;c=grade(c);vec2 e=(v-.5)*vec2(1.05,1.15);c*=1.-vg*smoothstep(.22,.95,dot(e,e)*2.2);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,{...U,t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},ts:{value:1},vg:{value:.42}});
 this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.mb);this.q.frustumCulled=false}
 size(w,h,sm=4){if(this.a.samples!==sm){this.a.dispose();this.a.samples=sm}this.a.setSize(w,h);this.b.setSize(w>>2,h>>2);this.c.setSize(w>>2,h>>2);this.mc.uniforms.px.value.set(h/900/w,1/900);this.w=w;this.h=h}
 render(sc,cam){const R=this.R,u=this.mb.uniforms;R.setRenderTarget(this.a);R.render(sc,cam);this.q.material=this.mb;u.t.value=this.a.texture;u.d.value.set(5.2/this.w,0);u.br.value=1;R.setRenderTarget(this.b);R.render(this.q,this.cam);u.t.value=this.b.texture;u.d.value.set(0,5.2/this.h);u.br.value=0;R.setRenderTarget(this.c);R.render(this.q,this.cam);this.q.material=this.mc;this.mc.uniforms.t.value=this.a.texture;this.mc.uniforms.b.value=this.c.texture;R.setRenderTarget(null);R.render(this.q,this.cam)}}
// ---- siang-malam ----
const K=[// jam, matahari, kuat, arah, langit(hemi), tanah(hemi), kuat, kabut/cakrawala, langit atas, tint, pajanan, rim, malam
 [0,'#8fb0ff',1.0,[-7,12,6],'#4a6cc0','#2d3d66',1.3,'#3a4f9a','#0d1440','#dfe8ff',1.0,'#6f94e8',1],
 [4.8,'#8fb0ff',.9,[-7,12,6],'#5272c0','#324066',1.25,'#41539c','#101848','#dce6ff',1.0,'#6f94e8',1],
 [6.2,'#ffb27a',2.0,[13,5.5,6],'#c4b9e6','#8a6a5c',1.2,'#ffc9ae','#8f9fe0','#fff0ea',1.02,'#ffc9a0',.3],
 [8.5,'#ffe3b8',3.15,[10,9.5,7],'#d6e9ff','#a8a070',1.55,'#b4e3fa','#3f9ce8','#fffaf2',1.10,'#fff0d0',0],
 [12,'#fff3dc',3.3,[5,12,7],'#dceeff','#aaa674',1.6,'#a4dcfb','#3692e6','#ffffff',1.08,'#ffffff',0],
 [15.5,'#ffe6b4',3.1,[-9,9.5,7],'#d2e2fa','#a89560',1.35,'#d6e9ee','#5aa8e6','#fffaf0',1.0,'#fff0cc',0],
 [17.6,'#ffb670',2.8,[-12.5,5.4,5.5],'#cdb8e2','#a5714e',1.2,'#ffc79a','#a58ade','#fff4e6',1.12,'#ffc083',.2],
 [18.7,'#ff8b62',1.7,[-13,4.4,4],'#8f86c8','#6b4a56',1.15,'#e08aa0','#5c50a8','#ffe9ea',1.0,'#ff9d84',.7],
 [19.8,'#8fa8f5',.95,[-7,12,6],'#5270c4','#324069',1.3,'#3f529c','#111a4c','#dce6ff',1.0,'#7898ea',1],
 [24,'#8fb0ff',1.0,[-7,12,6],'#4a6cc0','#2d3d66',1.3,'#3a4f9a','#0d1440','#dfe8ff',1.0,'#6f94e8',1]];
export const sunDir=new THREE.Vector3();
export function sky(h,sun,hemi){let i=0;while(h>K[i+1][0])i++;const a=K[i],b=K[i+1],k=sst(0,1,(h-a[0])/(b[0]-a[0])),cc=(o,j)=>o.set(a[j]).lerp(_c2.set(b[j]),k);cc(sun.color,1);sun.intensity=lerp(a[2],b[2],k);sunDir.set(...a[3]).lerp(_v.set(...b[3]),k).normalize();if(Math.sign(a[3][0])!==Math.sign(b[3][0])&&(h<7||h>19))sun.intensity*=1-.7*Math.sin(Math.PI*k);cc(hemi.color,4);cc(hemi.groundColor,5);hemi.intensity=lerp(a[6],b[6],k);cc(U.uFg.value,7);cc(U.uSk.value,8);cc(U.uTi.value,9);U.uEx.value=lerp(a[10],b[10],k);cc(U.uRim.value,11);U.uN.value=lerp(a[12],b[12],k);U.uSd.value.copy(sunDir);U.uSc.value.copy(sun.color).multiplyScalar(sun.intensity/3);const n=U.uN.value;
 U.wS.value.set('#93eadc').lerp(_c2.set('#4f8fb8'),n);U.wM.value.set('#34bfd0').lerp(_c2.set('#2c66a4'),n);U.wD.value.set('#1f8cc4').lerp(_c2.set('#1b3f7c'),n)}
export {THREE};
