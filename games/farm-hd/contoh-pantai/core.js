// Contoh gaya baru Harvest Moon Lite (pantai): cahaya, tanah, laut, material, pasca-proses
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const _q0=new URLSearchParams(location.search).get('q');export const LOWQ=_q0==='low'||(_q0!=='high'&&matchMedia('(pointer:coarse)').matches&&(navigator.hardwareConcurrency||4)<=6);const dt_=n=>LOWQ&&n>9?Math.max(8,Math.round(n*.6)):n;
let sd=7;export const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
export const rr=(a,b)=>a+(b-a)*rnd();
// ---- garis pantai (satuan = petak game) ----
const CP=[[-40,50],[14,58],[20,64],[26,69.6],[31,72.2],[36,72.9],[41,73.6],[46,76.2],[51,76.9],[54.6,74.4],[57.5,72.7],[60,72.3],[62.5,72.8],[65.5,74],[69,74],[73,71.4],[79,66],[86,58],[140,48]];
const TG=CP.map((p,i)=>{const a=CP[Math.max(0,i-1)],b=CP[Math.min(CP.length-1,i+1)];return(b[1]-a[1])/(b[0]-a[0])});
export function coast(x){let i=0;while(i<CP.length-2&&x>CP[i+1][0])i++;const[x0,y0]=CP[i],[x1,y1]=CP[i+1],h=x1-x0,u=clamp((x-x0)/h,0,1),u2=u*u,u3=u2*u;return y0*(2*u3-3*u2+1)+TG[i]*h*(u3-2*u2+u)+y1*(-2*u3+3*u2)+TG[i+1]*h*(u3-u2)}
export const dst=(x,z)=>{const c=coast(x),s=(coast(x+.4)-coast(x-.4))/.8;return(c-z)/Math.sqrt(1+s*s)};
const hOf=d=>d>0?.52*(1-Math.exp(-d*.24)):-1.9*(1-Math.exp(d*.13));
export const hgt=(x,z)=>hOf(dst(x,z));
// ---- tekstur derau (R kabut, G jaring kaustik, B derau halus) ----
function noiseTex(){const N=256,a=new Uint8Array(N*N*4),g=(s,p)=>{const v=new Float32Array(p*p);for(let i=0;i<p*p;i++)v[i]=rnd();return(x,y)=>{x*=p/N;y*=p/N;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy),q=(i,j)=>v[(j%p)*p+(i%p)];return lerp(lerp(q(xi,yi),q(xi+1,yi),u),lerp(q(xi,yi+1),q(xi+1,yi+1),u),w)}};
 const f=[4,8,16,32].map(p=>g(0,p)),k=[16,32,64,128].map(p=>g(0,p)),C=9,pt=[];for(let i=0;i<C*C;i++)pt.push([rnd(),rnd()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;a[o]=255*clamp((f[0](x,y)*.5+f[1](x,y)*.27+f[2](x,y)*.15+f[3](x,y)*.08-.5)*1.7+.5,0,1);a[o+2]=255*clamp((k[0](x,y)*.4+k[1](x,y)*.3+k[2](x,y)*.2+k[3](x,y)*.1-.5)*1.7+.5,0,1);
  const X=x/N*C,Y=y/N*C,cx=X|0,cy=Y|0;let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pt[((cy+j+C)%C)*C+(cx+i+C)%C],dx=cx+i+p[0]-X,dy=cy+j+p[1]-Y,d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}a[o+1]=255*clamp(1-(d2-d1)*3.2,0,1);a[o+3]=255}
 const t=new THREE.DataTexture(a,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
// ---- peta jarak pantai + jarak benda di air ----
export const RG={x:10,z:44,w:80,h:60};const DW=400,DH=300;const dmA=new Float32Array(DW*DH*4);
for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const o=(j*DW+i)*4;dmA[o]=dst(RG.x+(i+.5)/DW*RG.w,RG.z+(j+.5)/DH*RG.h);dmA[o+1]=9;dmA[o+3]=1}
const half=new Uint16Array(DW*DH*4);const dm=new THREE.DataTexture(half,DW,DH,THREE.RGBAFormat,THREE.HalfFloatType);dm.magFilter=dm.minFilter=THREE.LinearFilter;
export function ring(x,z,r,rx){const a=((x-RG.x)/RG.w*DW)|0,b=((z-RG.z)/RG.h*DH)|0,R=Math.ceil((r+(rx||0)+2)*5);for(let j=Math.max(0,b-R);j<Math.min(DH,b+R);j++)for(let i=Math.max(0,a-R);i<Math.min(DW,a+R);i++){const px=RG.x+(i+.5)/DW*RG.w,pz=RG.z+(j+.5)/DH*RG.h,d=(rx?Math.hypot(px-x,Math.max(0,Math.abs(pz-z)-rx)):Math.hypot(px-x,pz-z))-r,o=(j*DW+i)*4+1;if(d<dmA[o])dmA[o]=d}}
export const flushRing=()=>{for(let i=0;i<half.length;i++)half[i]=THREE.DataUtils.toHalfFloat(dmA[i]);dm.needsUpdate=true};
// ---- peta tanah: R rumput, G jalan, B bayangan sentuh ----
export const SW=1280,SH=960,PX=16;const sc=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=SW;c.height=SH;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,SW,SH);g.scale(PX,PX);g.translate(-RG.x,-RG.z);return g});
export const paint=(k,f,blur,a)=>{const g=sc[k];g.save();g.fillStyle=g.strokeStyle=`rgba(255,255,255,${a??1})`;g.lineCap=g.lineJoin='round';f(g);g.restore()};
const spA=new Uint8Array(SW*SH*4),spT=new THREE.DataTexture(spA,SW,SH);spT.magFilter=THREE.LinearFilter;spT.minFilter=THREE.LinearMipmapLinearFilter;spT.generateMipmaps=true;
export const flushPaint=()=>{sc.forEach((g,k)=>{const d=g.getImageData(0,0,SW,SH).data,r=[4,2,3][k];let A=new Float32Array(SW*SH),B=new Float32Array(SW*SH);for(let i=0;i<SW*SH;i++)A[i]=d[i*4];
 for(let ps=0;ps<2;ps++){for(const[n,m,st,ln]of[[SH,SW,1,SW],[SW,SH,SW,1]]){for(let j=0;j<n;j++){let s=0;const o=j*ln;for(let i=-r;i<=r;i++)s+=A[o+clamp(i,0,m-1)*st];for(let i=0;i<m;i++){B[o+i*st]=s/(2*r+1);s+=A[o+Math.min(m-1,i+r+1)*st]-A[o+Math.max(0,i-r)*st]}}[A,B]=[B,A]}}
 for(let i=0;i<SW*SH;i++)spA[i*4+k]=A[i]});for(let i=0;i<SW*SH;i++)spA[i*4+3]=255;spT.needsUpdate=true};
export const ao=(x,z,w,h,s=.55,r)=>paint(2,g=>{if(r){g.beginPath();g.arc(x,z,w,0,TAU);g.fill()}else g.fillRect(x-w/2,z-h/2,w,h)},.28,s);
export const isGrass=(x,z)=>{const i=((x-RG.x)*PX|0),j=((z-RG.z)*PX|0);return i<0||j<0||i>=SW||j>=SH?1:spA[(j*SW+i)*4]/255*(1-spA[(j*SW+i)*4+1]/255)};
// ---- uniform bersama ----
const C=c=>new THREE.Color(c);
export const U={uT:{value:0},uN:{value:0},uLv:{value:0},uWd:{value:1},uSn:{value:0},uDir:{value:0},uEx:{value:1},uSat:{value:1.1},uTi:{value:C('#fff')},
 gA:{value:C('#6fbf4a')},gB:{value:C('#94d65c')},lA:{value:C('#4fa544')},lB:{value:C('#7cc653')},uRim:{value:C('#fff')},uFg:{value:C('#bfe6f5')},uFr:{value:new THREE.Vector2(38,95)},
 wS:{value:C('#7fe8d8')},wM:{value:C('#2fb7cf')},wD:{value:C('#1b78b4')},wG:{value:C('#fff')},uNt:{value:noiseTex()},uDm:{value:dm},uSp:{value:spT}};
const PARS=`
uniform float uT,uN,uLv,uSn,uDir,uEx,uSat;uniform vec3 uTi,gA,gB,lA,lB,uRim,uFg,wS,wM,wD,wG;uniform vec2 uFr;uniform sampler2D uNt,uDm,uSp;varying vec3 vW;varying vec3 vFx;varying float vRn;
vec3 neu(vec3 c){float s=.76,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s,np=1.-q*q/(p+q-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
vec3 grade(vec3 c){c*=uEx*uTi;float l=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(l),c,uSat));return neu(c);}
float hOf(float d){return d>0.?.52*(1.-exp(-d*.24)):-1.9*(1.-exp(d*.13));}
vec2 dmp(vec2 p){return texture2D(uDm,(p-vec2(${RG.x}.,${RG.z}.))/vec2(${RG.w}.,${RG.h}.)).rg;}
`;
const KIND={
 vc:`if(vFx.z>1.5)normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 c=diffuseColor.rgb;float n0=texture2D(uNt,vec2(vW.x+vW.y*.7,vW.z+vW.y*.5)*.11).r;
  if(vFx.z>1.5){float n=texture2D(uNt,vW.xz*.03).r;c*=mix(gA,gB,smoothstep(.25,.75,n))*1.3;c=mix(c,vec3(.72,.80,.88)*diffuseColor.r,uSn*.7);}
  else if(vFx.z>.5){c*=mix(lA,lB,vRn)*(.8+.42*n0);}
  else if(vFx.z>.1)c*=mix(vec3(.16,.42,.12),vec3(.34,.60,.17),vRn)*(.85+.3*n0);
  else c*=.95+.1*n0;
  c=mix(c,vec3(1.,.66,.28),vFx.y*uN);float up=inverseTransformDirection(normal,viewMatrix).y;c=mix(c,vec3(.80,.86,.95),uSn*smoothstep(.45,.85,up+(n0-.5)*.7)*(vFx.z>1.5?0.:vFx.x>-.5?.82:0.));
  diffuseColor.rgb=c;`,
 gr:`vec2 q=(vW.xz-vec2(${RG.x}.,${RG.z}.))/vec2(${RG.w}.,${RG.h}.);vec3 s=texture2D(uSp,q).rgb;float n=texture2D(uNt,vW.xz*.03).r,m=texture2D(uNt,vW.xz*.23).b,f=texture2D(uNt,vW.xz*.9).b;float d=dmp(vW.xz).r;
  if(q.x<.003||q.x>.997||q.y<.003)s=vec3(1.,0.,0.);
  vec3 sand=mix(vec3(.93,.74,.44),vec3(.84,.60,.31),smoothstep(.3,.8,n));sand*=.93+.14*m;sand*=mix(.93,1.05,smoothstep(.25,.6,f));
  float rip=sin(d*7.+n*16.+m*3.);sand*=1.+.03*rip*smoothstep(5.,1.,abs(d));
  float ct=step(36.,vW.x)*step(vW.x,51.)*step(63.,vW.z)*step(vW.z,70.);sand*=1.+ct*(.05+.025*sin(vW.z*16.+m*1.5));
  float wet=1.-smoothstep(.02,.11,vW.y-uLv*.35+(m-.5)*.05);sand=mix(sand,sand*vec3(.66,.62,.60),wet*.85);
  float uw=smoothstep(.0,-.55,vW.y);sand=mix(sand,vec3(.50,.70,.58),uw*.7);
  vec3 dirt=mix(vec3(.60,.38,.20),vec3(.72,.49,.28),smoothstep(.3,.7,m));dirt*=.86+.26*smoothstep(.35,.65,f);
  float gm=smoothstep(.43,.55,s.r+(m-.5)*.5+(f-.5)*.12),pm=smoothstep(.40,.56,s.g+(m-.5)*.42);
  vec3 gs=mix(gA,gB,smoothstep(.25,.75,n))*(.80+.30*m)*(.93+.12*f);gs=mix(gs,vec3(.72,.80,.92),uSn*smoothstep(.15,.5,n+m*.4));
  vec3 c=mix(sand,vec3(.88,.9,.94),uSn*.35*(1.-wet));float ed=smoothstep(.30,.45,s.r+(m-.5)*.5)*(1.-gm);c*=1.-.28*ed;c=mix(c,gs,gm);c=mix(c,mix(dirt,vec3(.8,.84,.9),uSn*.5),pm);
  c*=1.-.62*s.b;diffuseColor.rgb=c;`,
 wt:`vec2 D=dmp(vW.xz);float d=-D.r,lv=uLv,dp=lv-hOf(D.r);float t=uT;
  vec2 w=vW.xz;float n=texture2D(uNt,w*.035+vec2(t*.006,-t*.004)).r,m=texture2D(uNt,w*.12+vec2(-t*.012,t*.016)).b,k=texture2D(uNt,w*.20+vec2(-t*.01,t*.02)).r;
  float dn=d+(n-.5)*2.6;vec3 c=mix(wS,wM,smoothstep(.0,4.0,dn));c=mix(c,wD,smoothstep(3.6,12.,dn));
  float ca=texture2D(uNt,w*.085+(m-.5)*.10+vec2(t*.010,t*.006)).g*texture2D(uNt,w*.071-(k-.5)*.12+vec2(-t*.008,t*.011)).g;c+=wG*ca*ca*mix(.55,.10,smoothstep(0.,7.,d))*(1.-uN*.75);
  float fo=0.;float u=d*.40+t*.13+(n-.5)*1.5;float id=floor(u),fr=fract(u);float br=texture2D(uNt,vec2(w.x*.06+id*.37,id*.21+t*.004)).r;float wd=mix(.10,.035,smoothstep(.5,6.,d))*(.6+.8*k);fo+=smoothstep(wd,wd*.35,abs(fr-.5))*smoothstep(.44,.56,br+(k-.5)*.7)*smoothstep(8.5,2.,d)*.8;
  fo+=smoothstep(.13,.02,abs(fr-.62))*smoothstep(.56,.66,k)*smoothstep(4.5,.6,d)*.45;
  float e=.052+.045*k;fo+=smoothstep(e,e*.55,dp)*smoothstep(.2,.5,k+.25);
  float rg=D.g;fo+=smoothstep(.10,.03,abs(rg-.14-.05*sin(t*1.6+w.x*3.)))*smoothstep(.3,.5,k+.2)*.9+smoothstep(.07,.0,abs(rg-.44-.07*sin(t*1.1+w.y*2.)))*smoothstep(.5,.62,k)*.6;
  float gl=texture2D(uNt,w*.33+vec2(t*.03,t*.02)).b*texture2D(uNt,w*.27-vec2(t*.025,-t*.018)).r;gl=smoothstep(.47,.60,gl)*smoothstep(.5,4.,d);
  fo=clamp(fo,0.,1.);c=mix(c,vec3(.97,1.,1.)*mix(1.,.55,uN),fo);
  diffuseColor=vec4(c,clamp(max(mix(.58,.97,smoothstep(0.,3.4,dn)),fo),0.,1.)*smoothstep(-.012,.012,dp));vGl=gl*(1.-fo);
  normal=normalize(normal+vec3((k-.5)*.35,(m-.5)*.35,0.));`};
export function patch(m,kind){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='uniform float uT,uWd,uLv;varying vec3 vW;varying vec3 vFx;varying float vRn;\n'+(kind==='vc'?'attribute vec3 fx;\n':'')+s.vertexShader
 .replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 ob=vec3(modelMatrix[3]);vRn=.5;\n#ifdef USE_INSTANCING\nob=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vRn=fract(sin(dot(ob.xz,vec2(12.98,78.23)))*4375.5);\n#endif\n`+(kind==='vc'?`vFx=fx;vec3 pp=ob+position;if(fx.x>0.){float a=uT*1.7+pp.x*.45+pp.z*.3,g=sin(a)*.6+sin(a*2.3+1.)*.25+.25;transformed.x+=g*fx.x*uWd;transformed.z+=cos(a*.8)*fx.x*.45*uWd;transformed.y-=abs(g)*fx.x*.18*uWd;}`:'vFx=vec3(0.);')+(kind==='wt'?`transformed.y+=uLv+.035*sin(position.x*.6+uT*1.1)+.03*sin(position.z*.8-uT*.9);`:''))
 .replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;`);
 s.fragmentShader=PARS+(kind==='wt'?'float vGl=0.;\n':'')+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{'+KIND[kind]+'}')
 .replace('#include <opaque_fragment>',`{float r=1.-max(0.,dot(normal,normalize(vViewPosition)));`+(kind==='vc'?`outgoingLight+=uRim*pow(r,3.2)*.42*(vFx.z>1.5?0.:1.)*(.35+diffuseColor.rgb);outgoingLight+=vec3(1.,.58,.22)*vFx.y*uN*1.5;`:'')+(kind==='wt'?`outgoingLight+=uRim*vGl*1.5;`:'')+`float fg=smoothstep(uFr.x,uFr.y,length(vViewPosition));outgoingLight=mix(outgoingLight,uFg,fg);}
 #include <opaque_fragment>\nif(uDir>.5)gl_FragColor.rgb=grade(gl_FragColor.rgb);`)};m.customProgramCacheKey=()=>'k'+kind;return m}
export const VC=patch(new THREE.MeshLambertMaterial({vertexColors:true}),'vc'),VD=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'vc');
export const GM=patch(new THREE.MeshLambertMaterial({}),'gr'),WM=patch(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}),'wt');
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
 size(w,h){this.a.setSize(w,h);this.b.setSize(w>>2,h>>2);this.c.setSize(w>>2,h>>2);this.mc.uniforms.px.value.set(h/900/w,1/900);this.w=w;this.h=h}
 render(sc,cam){const R=this.R,u=this.mb.uniforms;R.setRenderTarget(this.a);R.render(sc,cam);this.q.material=this.mb;u.t.value=this.a.texture;u.d.value.set(5.2/this.w,0);u.br.value=1;R.setRenderTarget(this.b);R.render(this.q,this.cam);u.t.value=this.b.texture;u.d.value.set(0,5.2/this.h);u.br.value=0;R.setRenderTarget(this.c);R.render(this.q,this.cam);this.q.material=this.mc;this.mc.uniforms.t.value=this.a.texture;this.mc.uniforms.b.value=this.c.texture;R.setRenderTarget(null);R.render(this.q,this.cam)}}
// ---- siang-malam & musim ----
const K=[// jam, matahari, kuat, arah[x,y,z], langit, tanah, kuat, kabut, tint, pajanan, rim, malam
 [0,'#8fb0ff',.95,[-7,12,5],'#4a6cc0','#2d3d66',1.25,'#1a3266','#dfe8ff',1.0,'#6f94e8',1],
 [4.8,'#8fb0ff',.85,[-7,12,5],'#5272c0','#324066',1.2,'#1c3260','#dce6ff',1.0,'#6f94e8',1],
 [6.2,'#ffb27a',1.9,[13,5,5],'#b9b6e6','#8a6a5c',1.15,'#f2c5b0','#fff0ea',1.0,'#ffc9a0',.35],
 [8,'#ffe0b0',2.9,[11,9,6],'#cfe6ff','#a88a62',1.35,'#c6e8f2','#fffaf2',1.0,'#fff0d0',0],
 [12,'#fff3dc',3.2,[-4,13,7],'#d8ecff','#b0956a',1.45,'#bfe6f5','#ffffff',1.0,'#ffffff',0],
 [15.5,'#ffe6b4',3.1,[-10,9.5,6.5],'#d2e2fa','#b08c60',1.35,'#cfe6ea','#fffaf0',1.0,'#fff0cc',0],
 [17.6,'#ffa75c',3.0,[-13,5.2,4.5],'#c9b6dc','#a5714e',1.15,'#f8cda4','#fff4e6',1.14,'#ffc083',.18],
 [18.7,'#ff8b62',1.7,[-13,4,3.5],'#8f86c8','#6b4a56',1.1,'#c98a94','#ffe9ea',1.0,'#ff9d84',.7],
 [19.8,'#8fa8f5',.85,[-7,12,5],'#5270c4','#324069',1.25,'#22386c','#dce6ff',1.0,'#7898ea',1],
 [24,'#8fb0ff',.95,[-7,12,5],'#4a6cc0','#2d3d66',1.25,'#1a3266','#dfe8ff',1.0,'#6f94e8',1]];
export const SEA=[{n:'Semi',i:'🌸',gA:'#86bd55',gB:'#b9dc74',lA:'#8cc45a',lB:'#f7a9c4',s:0},{n:'Panas',i:'🌻',gA:'#76b04b',gB:'#a8cd5e',lA:'#5fa24b',lB:'#9cc855',s:0},{n:'Gugur',i:'🍁',gA:'#a3a044',gB:'#cdb452',lA:'#d9622b',lB:'#f2b13a',s:0},{n:'Dingin',i:'❄️',gA:'#7fa07c',gB:'#a9c2a4',lA:'#7f9c86',lB:'#a5b8a6',s:1}];
export const sunDir=new THREE.Vector3();
export function sky(h,sun,hemi,scene){let i=0;while(h>K[i+1][0])i++;const a=K[i],b=K[i+1],k=sst(0,1,(h-a[0])/(b[0]-a[0])),cc=(o,j)=>o.set(a[j]).lerp(_c2.set(b[j]),k);cc(sun.color,1);sun.intensity=lerp(a[2],b[2],k);sunDir.set(...a[3]).lerp(_v.set(...b[3]),k).normalize();if(a[3]!==b[3]&&Math.sign(a[3][0])!==Math.sign(b[3][0])&&(h<7||h>19))sun.intensity*=1-.7*Math.sin(Math.PI*k);cc(hemi.color,4);cc(hemi.groundColor,5);hemi.intensity=lerp(a[6],b[6],k);cc(U.uFg.value,7);scene.background.copy(U.uFg.value);cc(U.uTi.value,8);U.uEx.value=lerp(a[9],b[9],k);cc(U.uRim.value,10);U.uN.value=lerp(a[11],b[11],k);const n=U.uN.value;
 U.wS.value.set('#86ecd9').lerp(_c2.set('#4f8fb8'),n);U.wM.value.set('#30b9d0').lerp(_c2.set('#2a62a4'),n);U.wD.value.set('#1a78b8').lerp(_c2.set('#1d3f80'),n)}
export {THREE,_c};
