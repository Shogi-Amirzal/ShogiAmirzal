// GASPOL! mesin gambar: material, langit, pasca-proses, perakit bentuk (turunan mesin Cloud Hop!)
import * as THREE from '../vendor/three160/three.module.min.js';
import {mergeVertices} from '../vendor/three160/jsm/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../vendor/three160/jsm/RoundedBoxGeometry.js';
/* penyelaras warna yang sedang aktif (lihat palet.js) */let TN=null;export const tn=c=>TN&&typeof c==='string'?TN.f(c):c;export function denganNada(t,f){const o=TN;TN=t;try{return f()}finally{TN=o}}export const pasangNada=t=>{TN=t};
export const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let _q0=new URLSearchParams(location.search).get('q');try{const s=localStorage.getItem('gp_q');if(!_q0&&s&&s!=='auto')_q0=s}catch(e){}/* kartu grafis bawaan yang lemah di laptop: pakai isi peta ringan. Dibaca sekali per perangkat */
const lemah=()=>{let g=null;try{g=localStorage.getItem('gp_gpu')}catch(e){}if(g===null){g='?';try{const c=document.createElement('canvas').getContext('webgl');const x=c.getExtension('WEBGL_debug_renderer_info');g=String(c.getParameter(x?x.UNMASKED_RENDERER_WEBGL:c.RENDERER));c.getExtension('WEBGL_lose_context')?.loseContext();localStorage.setItem('gp_gpu',g)}catch(e){}}return/Intel.*(HD|UHD)|SwiftShader|llvmpipe|Basic Render|Mali-G5|Mali-T|Adreno.*[3-5]\d\d\b/i.test(g)};
/* gambar pernah terputus dua kali hari ini: isi peta dibuat lebih ringan selama sehari */let aman=false;try{aman=Date.now()-(+localStorage.getItem('gp_aman')||0)<864e5}catch(e){}export const LOWQ=_q0==='low'||(_q0!=='high'&&(aman||matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4||lemah()));const dt_=n=>LOWQ&&n>9?Math.max(8,Math.round(n*.6)):n;
let sd=11;export const seed=v=>{sd=v};export const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
export const rr=(a,b)=>a+(b-a)*rnd();
function noiseTex(){const N=256,a=new Uint8Array(N*N*4),g=(s,p)=>{const v=new Float32Array(p*p);for(let i=0;i<p*p;i++)v[i]=rnd();return(x,y)=>{x*=p/N;y*=p/N;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy),q=(i,j)=>v[(j%p)*p+(i%p)];return lerp(lerp(q(xi,yi),q(xi+1,yi),u),lerp(q(xi,yi+1),q(xi+1,yi+1),u),w)}};
 const f=[4,8,16,32].map(p=>g(0,p)),k=[16,32,64,128].map(p=>g(0,p)),C=9,pt=[];for(let i=0;i<C*C;i++)pt.push([rnd(),rnd()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;a[o]=255*clamp((f[0](x,y)*.5+f[1](x,y)*.27+f[2](x,y)*.15+f[3](x,y)*.08-.5)*1.7+.5,0,1);a[o+2]=255*clamp((k[0](x,y)*.4+k[1](x,y)*.3+k[2](x,y)*.2+k[3](x,y)*.1-.5)*1.7+.5,0,1);
  const X=x/N*C,Y=y/N*C,cx=X|0,cy=Y|0;let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pt[((cy+j+C)%C)*C+(cx+i+C)%C],dx=cx+i+p[0]-X,dy=cy+j+p[1]-Y,d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}a[o+1]=255*clamp(1-(d2-d1)*3.2,0,1);a[o+3]=255}
 const t=new THREE.DataTexture(a,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const C=c=>new THREE.Color(c);
export const U={/* gempa: tinggi, fase, pusat x, pusat z */uGp:{value:new THREE.Vector4(0,0,0,0)},uT:{value:0},uN:{value:0},uWd:{value:1},uDir:{value:0},uEx:{value:1},uSat:{value:1.12},uTi:{value:C('#fff')},uRim:{value:C('#fff')},uFg:{value:C('#bfe6f5')},uFr:{value:new THREE.Vector2(120,520)},uSk:{value:C('#6fb4ee')},uSd:{value:new THREE.Vector3(0,1,0)},uSc:{value:C('#fff')},uPl:{value:new THREE.Vector3()},
 gA:{value:C('#5fae45')},gB:{value:C('#a5d45c')},wS:{value:C('#8fe6da')},wD:{value:C('#2f9fc6')},uNt:{value:noiseTex()},uSp:{value:null},uBx:{value:new THREE.Vector4(0,0,1,1)},dA:{value:C('#a8703f')},dB:{value:C('#d39e61')},rA:{value:C('#735c54')},rB:{value:C('#a88a73')},uSn:{value:0},uKw:{value:0}};
export const PARS=`
uniform float uT,uN,uDir,uEx,uSat;uniform vec3 dA,dB,rA,rB;uniform vec4 uBx;uniform float uSn,uKw;uniform vec3 uTi,gA,gB,uRim,uFg,uSk,wS,wD,uSd,uSc;uniform vec2 uFr;uniform sampler2D uNt,uSp;varying vec3 vW;varying vec3 vFx;varying float vRn;
vec3 neu(vec3 c){float s=.76,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s,np=1.-q*q/(p+q-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
vec3 grade(vec3 c){c*=uEx*uTi;float l=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(l),c,uSat));return neu(c);}
vec3 spl(vec2 p){return texture2D(uSp,(p-uBx.xy)/uBx.zw).rgb;}
vec3 lawn(vec2 p){float n=texture2D(uNt,p*.035).r,m=texture2D(uNt,p*.21).b;return mix(gA,gB,smoothstep(.22,.78,n*.75+m*.25))*(.86+.24*m);}
float cloudSh(vec2 p){return 1.-.30*(1.-uN)*smoothstep(.56,.74,texture2D(uNt,p*.016+vec2(uT*.0045,uT*.002)).r);}
`;
const KIND={
 vc:`vec3 c=diffuseColor.rgb;float n0=texture2D(uNt,vec2(wN.x+wN.y*.7,wN.z+wN.y*.5)*.13).r,n1=texture2D(uNt,vec2(wN.x+wN.z*.6,wN.y+wN.z*.3)*.55).b;c*=.86+.16*n0+.12*n1;c=mix(c,vec3(1.,.70,.32),vFx.y*uN*step(vFx.y,1.9));diffuseColor.rgb=c*mix(1.,cloudSh(wN.xz),vFx.z);`,
 gr:`vec3 s=spl(vW.xz);float m=texture2D(uNt,wN.xz*.23).b,f=texture2D(uNt,wN.xz*.9).b,k=texture2D(uNt,wN.xz*.42).g;vec3 g=lawn(wN.xz)*(.90+.16*f);
  vec3 d=mix(dA,dB,smoothstep(.25,.75,m));d*=.84+.30*smoothstep(.3,.7,f);d=mix(d,mix(vec3(.80,.72,.60),vec3(.10,.065,.05),min(uKw,1.))*(.9+.2*f),smoothstep(.42,.22,k)*.55*step(uKw,1.5));
  float pm=smoothstep(.40,.56,s.r+(m-.5)*.45+(f-.5)*.12);float ed=smoothstep(.22,.42,s.r+(m-.5)*.45)*(1.-pm);
  vec3 c=mix(g,d,pm);c*=1.-.22*ed;float w=1.-s.b*4.;float bk=1.-smoothstep(.10,.42,w+(m-.5)*.3);c=mix(c,mix(vec3(.62,.50,.34),vec3(.78,.67,.46),f),bk);c*=1.-.35*smoothstep(.05,-.35,w);
  float up=inverseTransformDirection(normal,viewMatrix).y;vec3 rk=mix(rA,rB,smoothstep(.3,.7,texture2D(uNt,vec2((wN.x+wN.z)*.09,wN.y*.35)).r));rk*=.80+.3*f;c=mix(rk,c,smoothstep(.42,.66,up+(m-.5)*.25));
  c*=1.-.62*s.g;diffuseColor.rgb=c*cloudSh(wN.xz);`,
 gs:`float t=vFx.x;vec3 c=lawn(wN.xz);c=mix(c*.80,c*1.22+vec3(.05,.05,0.),t)*(.88+.24*vRn);diffuseColor.rgb=c*cloudSh(wN.xz)*(1.-.4*spl(vW.xz).g);`,
 lf:`vec3 c=diffuseColor.rgb;c*=.70+.45*vFx.x+.18*(vFx.y-.5);diffuseColor.rgb=c*cloudSh(wN.xz);`,
 tl:`float f=texture2D(uNt,wN.xz*.5).b;diffuseColor.rgb*=(.90+.18*f)*cloudSh(wN.xz);`,
 cl:``,
 wt:`vec3 s=spl(vW.xz);float d=s.b*1.6-.1;float t=uT;vec2 w=wN.xz;float n=texture2D(uNt,w*.05+vec2(0.,-t*.02)).r,m=texture2D(uNt,w*.16+vec2(t*.01,-t*.05)).b,k=texture2D(uNt,w*.24+vec2(-t*.012,-t*.06)).r;
  vec3 c=mix(wS,wD,smoothstep(-.05,.75,d+(n-.5)*.5));float ca=texture2D(uNt,w*.10+(m-.5)*.10+vec2(t*.008,-t*.02)).g*texture2D(uNt,w*.083-(k-.5)*.1+vec2(-t*.008,-t*.015)).g;c+=ca*ca*.55*(1.-uN*.7);
  float fo=smoothstep(.17+.07*k,.05,d+.02)*smoothstep(.2,.5,k+.25);fo+=smoothstep(.60,.68,k)*smoothstep(.0,.3,d)*.35*step(w.y,.4);fo=clamp(fo,0.,1.);c=mix(c,vec3(1.)*mix(1.,.5,uN),fo*.9);
  float gl=smoothstep(.50,.62,texture2D(uNt,w*.36+vec2(t*.03,t*.02)).b*texture2D(uNt,w*.29-vec2(t*.025,-t*.018)).r*1.05);vGl=gl*(1.-fo);
  diffuseColor=vec4(c,max(mix(.62,.95,smoothstep(0.,.8,d)),fo));`};
KIND.pl='';
KIND.gr=KIND.gr.replace('c*=1.-.62*s.g;','if(uSn>.5)c+=vec3(.9,.95,1.)*smoothstep(.80,.84,texture2D(uNt,wN.xz*1.7).b)*.35*step(.6,up);c*=1.-.62*s.g;');
KIND.rd=`float au=abs(vFx.x),n=texture2D(uNt,wN.xz*.33).b,f=texture2D(uNt,wN.xz*1.1).b,r0=texture2D(uNt,wN.xz*.06).r;vec3 c=diffuseColor.rgb*(.84+.30*r0);
 c*=1.-.13*smoothstep(.16,.0,abs(au-.33))*(.5+n);if(vFx.y<.5){float q=au+(n-.5)*.22+(f-.5)*.08;vec3 d=mix(dA,dB,n)*(.8+.35*f);c=mix(c,d,smoothstep(.86,.95,q));c=mix(c,lawn(wN.xz)*(.90+.16*f),smoothstep(1.0,1.10,q));}
 c*=1.-.62*spl(vW.xz).g;diffuseColor.rgb=c*cloudSh(wN.xz);`;
KIND.kp='';KIND.sg='';
export function patch(m,kind){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);const fx=kind==='vc'||kind==='lf'||kind==='gs'||kind==='rd'||kind==='kp';
 s.vertexShader='uniform vec4 uGp;uniform float uT,uWd;uniform vec3 uPl;varying vec3 vW;varying vec3 vFx;varying float vRn;\n'+(fx?'attribute vec3 fx;\n':'')+s.vertexShader
 .replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 ob=vec3(modelMatrix[3]);vRn=.5;\n#ifdef USE_INSTANCING\nob=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vRn=fract(sin(dot(ob.xz,vec2(12.98,78.23)))*4375.5);\n#endif\n`+(fx?`vFx=fx;`:'vFx=vec3(0.);')
  +(kind==='vc'?`if(fx.x>0.){vec3 pp=ob+position;float a=uT*1.7+pp.x*.45+pp.z*.3,g=sin(a)*.6+sin(a*2.3+1.)*.25+.25;transformed.x+=g*fx.x*uWd;transformed.z+=cos(a*.8)*fx.x*.45*uWd;}else if(fx.x<-.5){transformed.y+=max(0.,sin(uT*(5.5-fx.x)+ob.x*3.1+ob.z*5.3))*.28;}`:'')
  +(kind==='lf'?`{float a=uT*1.5+ob.x*.5+ob.z*.4,g=sin(a)*.6+sin(a*2.1+1.)*.3;float hh=position.y*position.y*.018;transformed.x+=(g*hh+sin(uT*3.1+position.y*7.+position.x*9.)*.018)*uWd;transformed.z+=(cos(a*.8)*hh*.6+cos(uT*2.7+position.x*8.)*.015)*uWd;}`:'')
  +(kind==='gs'?`{float a=uT*1.9+ob.x*.7+ob.z*.45,g=sin(a)*.55+sin(a*2.4+ob.x)*.3+.25;float q=fx.x*fx.x;transformed.x+=g*q*.13*uWd;transformed.z+=cos(a*.7)*q*.06*uWd;vec2 dv=ob.xz-uPl.xz;float r=length(dv);float ps=smoothstep(.85,.2,r)*step(abs(uPl.y-ob.y),.7);transformed.xz+=normalize(dv+1e-4)*ps*q*.22;transformed.y*=1.-.5*ps;}`:''))
 .replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;if(uGp.x>0.){float gw=uGp.x*sin(distance(vW.xz,uGp.zw)*.26-uGp.y);mvPosition+=viewMatrix*vec4(0.,gw,0.,0.);gl_Position=projectionMatrix*mvPosition;vW.y+=gw;}`);
 s.fragmentShader=PARS+(kind==='wt'?'float vGl=0.;\n':'')+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(kind==='gs'?'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);\n':'')+(kind==='lf'?'normal=normalize(vNormal);\n':'')+'{vec3 wN=vW*.42;'+KIND[kind]+'}')
 .replace('#include <opaque_fragment>',`{float r=1.-max(0.,dot(normal,normalize(vViewPosition)));`+(kind==='vc'||kind==='tl'||kind==='pl'||kind==='kp'?`outgoingLight+=uRim*pow(r,3.2)*.38*(.35+diffuseColor.rgb);`:'')+(kind==='vc'?`outgoingLight+=vFx.y<1.99?vec3(1.,.60,.24)*uN*vFx.y*2.2:diffuseColor.rgb*(vFx.y-2.)*4.2;`:'')+(kind==='kp'?`outgoingLight+=diffuseColor.rgb*vFx.y*2.4;`:'')
  +(kind==='lf'?`{vec3 V=normalize(cameraPosition-vW);float b=pow(max(0.,dot(-V,uSd)),2.);outgoingLight+=uSc*diffuseColor.rgb*(.10+.45*b)*vFx.x;}`:'')+(kind==='gs'?`outgoingLight+=uSc*diffuseColor.rgb*.10*vFx.x;`:'')
  +(kind==='wt'?`outgoingLight+=uRim*vGl*1.4;`:'')+(kind==='cl'?`{vec3 q=inverseTransformDirection(normal,viewMatrix);float k=smoothstep(-.55,.85,dot(q,uSd)*.75+q.y*.45);vec3 lo=mix(uFg,uSk,.30)*.97,hi=mix(mix(vec3(1.),uSc,.30)*1.12,vec3(.20,.27,.52),uN);outgoingLight=mix(lo,hi,k);}`:'')+`float fg=smoothstep(uFr.x,uFr.y,length(vViewPosition));outgoingLight=mix(outgoingLight,uFg,fg);}
 #include <opaque_fragment>\nif(uDir>.5)gl_FragColor.rgb=grade(gl_FragColor.rgb);`);if(kind==='kp')s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(metalness,.95,vFx.x);roughnessFactor=mix(mix(roughnessFactor,.17,vFx.x),.9,vFx.z);')};m.customProgramCacheKey=()=>'ch'+kind;return m}
const L=o=>new THREE.MeshLambertMaterial(o);
export const VC=patch(L({vertexColors:true}),'vc'),VD=patch(L({vertexColors:true,side:THREE.DoubleSide}),'vc'),GM=patch(L({}),'gr'),WM=patch(L({transparent:true,depthWrite:false}),'wt'),GS=patch(L({side:THREE.DoubleSide}),'gs'),RD=patch(L({vertexColors:true}),'rd'),SGN=o=>patch(L(o),'sg'),KP=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.12,envMapIntensity:.75}),'kp'),CLM=patch(L({}),'cl');
// ---- perakit bentuk: semua bagian digabung jadi satu mesh berwarna ----
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_n=new THREE.Matrix3(),_v=new THREE.Vector3(),_c=new THREE.Color(),_c2=new THREE.Color();
const cache=new Map(),memo=(k,f)=>{let g=cache.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();g.computeBoundingBox();cache.set(k,g)}return g};
function chamfer(w,h,d,r){const H=[w/2,h/2,d/2],P=[],N=[],v=(s,a)=>s.map((q,i)=>q*(i===a?H[i]:H[i]-r)),tri=(q)=>{const[a,b,c]=q.map(e=>v(e[0],e[1])),u=b.map((x,i)=>x-a[i]),t=c.map((x,i)=>x-a[i]),n=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],m=a.map((x,i)=>x+b[i]+c[i]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)q=[q[0],q[2],q[1]];for(const e of q){P.push(...v(e[0],e[1]));N.push(...[0,1,2].map(i=>i===e[1]?e[0][i]:0))}},quad=(a,b,c,e)=>{tri([a,b,c]);tri([a,c,e])};
 const S=[-1,1];for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,m=(x,y,z)=>{const o=[0,0,0];o[a]=x;o[b]=y;o[c]=z;return o};for(const x of S)quad([m(x,-1,-1),a],[m(x,1,-1),a],[m(x,1,1),a],[m(x,-1,1),a]);for(const y of S)for(const z of S)quad([m(-1,y,z),b],[m(1,y,z),b],[m(1,y,z),c],[m(-1,y,z),c])}
 for(const x of S)for(const y of S)for(const z of S)tri([[[x,y,z],0],[[x,y,z],1],[[x,y,z],2]]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
export const box=(w,h,d,r=.04)=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);return memo('b'+[w,h,d,r].map(v=>v.toFixed(3)),()=>r>.1&&!LOWQ?new RoundedBoxGeometry(w,h,d,3,r):r<.006||LOWQ&&r<=.05?new THREE.BoxGeometry(w,h,d):chamfer(w,h,d,r))},
 cyl=(a,b,h,n=12)=>memo('c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),sph=(r=1,n=16)=>(n=dt_(n),memo('s'+[r,n],()=>new THREE.SphereGeometry(r,n,Math.max(n<7?4:6,n*.7|0)))),cap=(r,l,n=12)=>(n=dt_(n),memo('p'+[r,l,n],()=>new THREE.CapsuleGeometry(r,l,LOWQ?3:5,n))),
 tor=(r,t,a=TAU,n=20)=>memo('t'+[r,t,a,n],()=>new THREE.TorusGeometry(r,t,7,n,a)),lathe=(pts,n=20)=>(n=dt_(n),memo('l'+n+pts.join(),()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n))),
 tube=(pts,r,n=16,m=6)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,m).toNonIndexed();g.computeBoundingBox();return g},
 lump=(r,det,amp,seed)=>memo('u'+[r,det,amp,seed],()=>{let g=new THREE.IcosahedronGeometry(r,det);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amp*(Math.sin(x*4.1/r+seed)*Math.sin(y*3.7/r+seed*2)+.6*Math.sin(z*5.3/r+seed*3)*Math.sin(x*3.1/r));p.setXYZ(i,x*k,y*k*(y<0?.82:1),z*k)}g.computeVertexNormals();return g});
export class Bd{constructor(){this.a=[];this.n=0}
 add(g,col,x=0,y=0,z=0,o={}){const s=o.s||1,sx=s.length?s[0]:s,sy=s.length?s[1]:s,sz=s.length?s[2]:s;_e.set(o.rx||0,o.ry||0,o.rz||0);_m.compose(_p.set(x,y,z),_q.setFromEuler(_e),_s.set(sx,sy,sz));if(o.m)_m.premultiply(o.m);this.a.push({g,m:_m.clone(),c:col,o});this.n+=g.attributes.position.count;return this}
 geo(){const P=new Float32Array(this.n*3),N=new Float32Array(this.n*3),K=new Float32Array(this.n*3),F=new Float32Array(this.n*3);let k=0;TN&&TN.pre&&TN.pre(this.a);for(const{g,m,c,o}of this.a){const p=g.attributes.position,nn=g.attributes.normal,bb=g.boundingBox,hy=Math.max(1e-4,bb.max.y-bb.min.y),lo=o.g??.84;_n.getNormalMatrix(m);if(!o.cf)_c.set(tn(c));const jt=o.j?1+(rnd()-.5)*o.j:1;
  for(let i=0;i<p.count;i++,k+=3){_v.fromBufferAttribute(p,i);const u=(_v.y-bb.min.y)/hy;if(o.cf)_c.set(tn(o.cf(_v,u)));const b=(lo+(1-lo)*u)*jt;K[k]=_c.r*b;K[k+1]=_c.g*b;K[k+2]=_c.b*b;F[k]=o.sw?(typeof o.sw==='function'?o.sw(_v,u):o.sw):this.nb?-1:0;F[k+1]=o.em||0;F[k+2]=o.lf||0;_v.applyMatrix4(m);P[k]=_v.x;P[k+1]=_v.y;P[k+2]=_v.z;_v.fromBufferAttribute(nn,i).applyMatrix3(_n).normalize();N[k]=_v.x;N[k+1]=_v.y;N[k+2]=_v.z}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(K,3));G.setAttribute('fx',new THREE.BufferAttribute(F,3));return G}
 bare(){this.nb=1;return this}
 mesh(mat=VC,sh=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=sh;m.receiveShadow=true;return m}}
export {THREE};
