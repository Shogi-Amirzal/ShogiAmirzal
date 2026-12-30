import{palet as warnaP,WK}from'./warna.js';
// Pustaka gaya Harvest Town: cahaya, material, bentuk, pasca-proses
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const _q0=new URLSearchParams(location.search).get('q');export const LOWQ=_q0==='low'||(_q0!=='high'&&matchMedia('(pointer:coarse)').matches&&(navigator.hardwareConcurrency||4)<=6);const dt_=n=>LOWQ&&n>9?Math.max(8,Math.round(n*.6)):n;
let sd=7;export const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
export const rr=(a,b)=>a+(b-a)*rnd();
// ---- tekstur derau (R kabut, G jaring kaustik, B derau halus) ----
function noiseTex(){const N=256,a=new Uint8Array(N*N*4),g=(s,p)=>{const v=new Float32Array(p*p);for(let i=0;i<p*p;i++)v[i]=rnd();return(x,y)=>{x*=p/N;y*=p/N;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy),q=(i,j)=>v[(j%p)*p+(i%p)];return lerp(lerp(q(xi,yi),q(xi+1,yi),u),lerp(q(xi,yi+1),q(xi+1,yi+1),u),w)}};
 const f=[4,8,16,32].map(p=>g(0,p)),k=[16,32,64,128].map(p=>g(0,p)),C=9,pt=[];for(let i=0;i<C*C;i++)pt.push([rnd(),rnd()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;a[o]=255*clamp((f[0](x,y)*.5+f[1](x,y)*.27+f[2](x,y)*.15+f[3](x,y)*.08-.5)*1.7+.5,0,1);a[o+2]=255*clamp((k[0](x,y)*.4+k[1](x,y)*.3+k[2](x,y)*.2+k[3](x,y)*.1-.5)*1.7+.5,0,1);
  const X=x/N*C,Y=y/N*C,cx=X|0,cy=Y|0;let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pt[((cy+j+C)%C)*C+(cx+i+C)%C],dx=cx+i+p[0]-X,dy=cy+j+p[1]-Y,d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}a[o+1]=255*clamp(1-(d2-d1)*3.2,0,1);a[o+3]=255}
 const t=new THREE.DataTexture(a,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
// ---- uniform bersama ----
const C=c=>new THREE.Color(c);
// ukuran peta: x 0..W, y Y0..Y0+H (koordinat lama tidak bergeser, tanah baru di utara bernilai negatif)
export const PETA={W:224,H:192,Y0:-28};const fl=v=>v.toFixed(1),WX=fl(PETA.W),Y0=fl(PETA.Y0),ZX=fl(PETA.Y0+PETA.H),WH=WX+','+fl(PETA.H);
export const U={uKr:{value:new THREE.Vector4(-9,-99,-9,-99)},uKb:{value:new THREE.Vector4(-9,-99,-9,-99)},uPl:{value:new THREE.Vector4(0,0,0,0)},uT:{value:0},uN:{value:0},uLv:{value:0},uWd:{value:1},uSn:{value:0},uDir:{value:0},uEx:{value:1},uSat:{value:1.1},uTi:{value:C('#fff')},
 gA:{value:C('#6fbf4a')},gB:{value:C('#94d65c')},lA:{value:C('#4fa544')},lB:{value:C('#7cc653')},uRim:{value:C('#fff')},uFg:{value:C('#bfe6f5')},uFr:{value:new THREE.Vector2(38,95)},
 wS:{value:C('#7fe8d8')},wM:{value:C('#2fb7cf')},wD:{value:C('#1b78b4')},wG:{value:C('#fff')},uNt:{value:noiseTex()},uHt:{value:null},uSp:{value:null},uS2:{value:null},uFt:{value:null},uKo:{value:0},uKl:{value:WK?.75:1},uRg:{value:new THREE.Vector2(-999,77)},uSp1:{value:0},uTg:{value:new THREE.Vector3()},uRn:{value:0}};
const PARS=`
uniform float uT,uN,uLv,uSn,uDir,uEx,uSat;uniform vec3 uTi,gA,gB,lA,lB,uRim,uFg,wS,wM,wD,wG;uniform vec2 uFr;uniform sampler2D uNt,uHt,uSp,uS2,uFt;uniform float uKl,uKo,uRn,uSp1;uniform vec2 uRg;varying vec3 vW;varying vec3 vFx;varying float vRn;
vec3 neu(vec3 c){float s=.76,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s,np=1.-q*q/(p+q-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
vec3 grade(vec3 c){c*=uEx*uTi;float l=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(l),c,uSat));return neu(c);}
vec4 htx(vec2 p){vec4 h=texture2D(uHt,(p-vec2(0.,${Y0}))/vec2(${WH}));float q=min(p.y-uRg.x,uRg.y-p.y);if(q<0.){h.b=min(h.b,q*1.5);h.r=min(h.r,-.2+q*.4);}return h;}
`;
const KIND={
 vc:`if(vFx.z>1.5)normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 c=diffuseColor.rgb;float n0=texture2D(uNt,vec2(vW.x+vW.y*.7,vW.z+vW.y*.5)*.11).r;
  if(vFx.z>1.5){float n=texture2D(uNt,vW.xz*.03).r;c*=mix(gA,gB,smoothstep(.25,.75,n))*1.3;c=mix(c,vec3(.72,.80,.88)*diffuseColor.r,uSn*.7);}
  else if(vFx.z>.5){c*=mix(lA,lB,mix(vRn,smoothstep(.60,.66,vRn)*(.75+.25*n0),uSp1))*(.8+.42*n0);}
  else if(vFx.z>.1)c*=mix(vec3(.16,.42,.12),vec3(.34,.60,.17),vRn)*(.85+.3*n0);
  else c*=.95+.1*n0;
  c=mix(c,vec3(1.,.66,.28),vFx.y*uN);float up=inverseTransformDirection(normal,viewMatrix).y;c=mix(c,vec3(.80,.86,.95),uSn*smoothstep(.45,.85,up+(n0-.5)*.7)*(vFx.z>1.5?0.:vFx.x>-.5?.82:0.));
  diffuseColor.rgb=c;`,
 gen:`vec3 c=diffuseColor.rgb;float n0=texture2D(uNt,vec2(vW.x+vW.y*.7,vW.z+vW.y*.5)*.11).r;c*=.95+.1*n0;
  float wb=smoothstep(.16,.03,distance(diffuseColor.rgb,vec3(.194,.468,.791)));vEm=wb*uN;c=mix(c,vec3(1.,.66,.28),vEm);
  float up=inverseTransformDirection(normal,viewMatrix).y;c=mix(c,vec3(.80,.86,.95),uSn*smoothstep(.45,.85,up+(n0-.5)*.7)*.82);diffuseColor.rgb=c;`,
 chr:`diffuseColor.rgb*=1.;`,
 gr:`if(vW.z<uRg.x-1.||vW.z>uRg.y+.7)discard;vec2 w=vW.xz,q=(w-vec2(0.,${Y0}))/vec2(${WH});vec4 s=texture2D(uSp,q),r=texture2D(uS2,q);float n=texture2D(uNt,w*.03).r,m=texture2D(uNt,w*.23).b,f=texture2D(uNt,w*.9).b;vec4 ht=htx(w);float d=ht.b,rv=r.b;
  vec3 sand=mix(vec3(.93,.74,.44),vec3(.84,.60,.31),smoothstep(.3,.8,n));sand*=.93+.14*m;sand*=mix(.93,1.05,smoothstep(.25,.6,f));sand*=1.+.03*sin(d*7.+n*16.+m*3.)*smoothstep(5.,1.,abs(d));
  vec3 mud=mix(vec3(.46,.33,.19),vec3(.62,.50,.33),smoothstep(.3,.7,f));sand=mix(sand,mud,rv);
  float ct=step(36.,w.x)*step(w.x,51.)*step(63.,w.y)*step(w.y,70.);
  float wet=1.-smoothstep(.02,.12,vW.y-ht.g-uLv*.3*ht.a+(m-.5)*.05);sand=mix(sand,sand*vec3(.66,.62,.60),wet*.85);
  float uw=smoothstep(0.,-.55,vW.y-ht.g);sand=mix(sand,mix(vec3(.50,.70,.58),vec3(.30,.44,.36),rv),uw*.7);
  if(ct>.5){sand*=1.05+.025*sin(w.y*16.+m*1.5);vec2 e=min(w-vec2(36.,63.),vec2(51.,70.)-w);sand=mix(sand,vec3(.97),smoothstep(.075,.05,min(e.x,e.y)));}
  vec3 dirt=mix(vec3(.60,.38,.20),vec3(.72,.49,.28),smoothstep(.3,.7,m));dirt*=.86+.26*smoothstep(.35,.65,f);
  if(w.y>78.){float jo=smoothstep(.72,.9,texture2D(uNt,w*.16).g);dirt=mix(vec3(.40,.39,.42),vec3(.50,.48,.50),m)*(1.-.25*jo);}
  float gm=smoothstep(.40,.54,s.r+(m-.5)*.46+(f-.5)*.12),pm=smoothstep(.34,.50,s.g+(m-.5)*.36);
  vec3 gs=mix(gA,gB,smoothstep(.25,.75,n))*(.80+.30*m)*(.93+.12*f);gs=mix(gs,vec3(.72,.80,.92),uSn*smoothstep(.15,.5,n+m*.4));
  float ed=smoothstep(.27,.42,s.r+(m-.5)*.46)*(1.-gm);sand*=1.-.24*ed*(1.-uw);vec3 c=mix(sand,vec3(.80,.86,.94),uSn*.35*(1.-wet)*(1.-rv));c=mix(c,gs,gm*(1.-wet*.6*rv));
  c=mix(c,mix(dirt,vec3(.74,.80,.88),uSn*.5),pm);
  // plaza batu
  float pz=smoothstep(.45,.53,s.a+(f-.5)*.08);if(pz>.0){vec2 g=w*vec2(1.0,1.25);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),u=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5);float e=max(abs(u.x),abs(u.y))+(f-.5)*.03;vec3 st=mix(vec3(.58,.51,.43),vec3(.72,.64,.54),h)*(.90+.18*m);st=mix(st,vec3(.66,.64,.66),step(.88,h)*.5);st*=1.-.42*smoothstep(.425,.475,e);st*=1.+.07*smoothstep(.36,.42,e)*(1.-smoothstep(.42,.45,e));c=mix(c,mix(st,vec3(.80,.86,.94),uSn*.45*smoothstep(.3,.6,n)),pz);}
  // lintasan balap
  float tk=smoothstep(.45,.53,r.r+(m-.5)*.06);if(tk>0.){vec3 k=mix(vec3(.72,.40,.24),vec3(.80,.49,.30),m)*(.93+.12*f);float ln=smoothstep(.055,.035,abs(fract(w.y+.5)-.5))*step(43.6,w.y)*step(w.y,49.4)*step(38.6,w.x)*step(w.x,52.4);ln=max(ln,smoothstep(.10,.08,abs(w.x-39.5))+smoothstep(.10,.08,abs(w.x-51.5)));k=mix(k,vec3(.95,.93,.88),clamp(ln,0.,1.)*.85);c=mix(c,k,tk);}
  // ladang
  if(w.x>9.&&w.x<23.&&w.y>39.&&w.y<49.){vec4 fd=texture2D(uFt,(w-vec2(9.,39.))/vec2(14.,10.));float so=smoothstep(.40,.56,fd.r+(m-.5)*.30);float fu=.5+.5*sin(w.y*12.566+m*1.2);vec3 e=mix(vec3(.36,.215,.115),vec3(.53,.335,.19),fu)*(.86+.3*f);e=mix(e,e*vec3(.52,.48,.50),smoothstep(.3,.7,fd.g));c=mix(c,mix(e,vec3(.74,.8,.88),uSn*.3),so);}
  // tebing
  float up=inverseTransformDirection(normal,viewMatrix).y;float rk=clamp(max(smoothstep(.45,.6,r.g+(m-.5)*.4),smoothstep(.80,.62,up+(m-.5)*.14)*step(w.y,14.)),0.,1.);if(rk>0.){float la=texture2D(uNt,vec2(vW.x*.05+vW.z*.03,vW.y*.22)).b;vec3 k=mix(vec3(.44,.39,.36),vec3(.66,.60,.53),smoothstep(.25,.75,la))*(.84+.3*m);c=mix(c,k,rk);}
  float sw=smoothstep(4.9,5.9,vW.y+(m-.5)*1.4);c=mix(c,vec3(.86,.91,.97),sw);
  c*=1.-.62*s.b;c*=1.-uRn*.18;diffuseColor.rgb=c;`,
 wt:`vec2 w=vW.xz;vec4 D=(w.x<0.||w.y<${Y0}||w.x>${WX}||w.y>${ZX})?vec4(-1.9,-.16,-20.,1.):htx(w);float d=-D.b,rv=texture2D(uS2,(w-vec2(0.,${Y0}))/vec2(${WH})).b;rv*=uKo>.5?0.:1.-smoothstep(71.,77.,w.y);if(w.x<0.||w.y<${Y0}||w.x>${WX}||w.y>${ZX})rv=0.;float t=uT,sea=D.a,dp=vW.y-D.r;
  vec2 fl=vec2(0.,-rv*t*.22);float n=texture2D(uNt,w*.035+vec2(t*.006,-t*.004)+fl*.2).r,m=texture2D(uNt,w*vec2(.12,mix(.12,.05,rv))+vec2(-t*.012,t*.016)*(1.-rv)+fl*.4).b,k=texture2D(uNt,w*vec2(.20,mix(.2,.07,rv))+vec2(-t*.01,t*.02)*(1.-rv)+fl*.55).r;
  float dn=d+(n-.5)*2.6*(1.-rv*.6),sc=mix(.62,1.,sea);vec3 c=mix(wS,wM,smoothstep(.0,4.*sc,dn));c=mix(c,wD,smoothstep(3.6*sc,12.*sc,dn));c=mix(c,mix(wS,wM,smoothstep(.2,2.,dn))*vec3(.80,.93,.96),rv);
  float ca=texture2D(uNt,w*.085+(m-.5)*.10+vec2(t*.010,t*.006)+fl*.3).g*texture2D(uNt,w*.071-(k-.5)*.12+vec2(-t*.008,t*.011)+fl*.3).g;c+=wG*ca*ca*mix(.55,.10,smoothstep(0.,7.,d))*(1.-uN*.75);
  float fo=0.;if(sea>.3){float u=d*.40+t*.13+(n-.5)*1.5;float id=floor(u),fr=fract(u);float br=texture2D(uNt,vec2((w.x+w.y*.4)*.06+id*.37,id*.21+t*.004)).r;float wd=mix(.10,.035,smoothstep(.5,6.,d))*(.6+.8*k);fo+=smoothstep(wd,wd*.35,abs(fr-.5))*smoothstep(.44,.56,br+(k-.5)*.7)*smoothstep(8.5,2.,d)*.8;fo+=smoothstep(.13,.02,abs(fr-.62))*smoothstep(.56,.66,k)*smoothstep(4.5,.6,d)*.45;fo*=sea;}
  float e=(.052+.045*k)*mix(.55,1.,sea);fo+=smoothstep(e,e*.55,dp)*smoothstep(.2,.5,k+.25);
  fo+=rv*smoothstep(.66,.74,texture2D(uNt,vec2(w.x*.30,w.y*.05-t*.09)).b+(n-.5)*.2)*.42;
  float rp=0.;if(uRn>.01){vec2 g=w*1.6,id=floor(g);float h=fract(sin(dot(id,vec2(41.3,289.1)))*4581.3),a=fract(t*1.3+h);vec2 o=fract(g)-.5-(vec2(h,fract(h*7.3))-.5)*.5;rp=smoothstep(.06,.0,abs(length(o)-a*.38))*(1.-a)*uRn;fo+=rp*.7;}
  float gl=texture2D(uNt,w*.33+vec2(t*.03,t*.02)+fl).b*texture2D(uNt,w*.27-vec2(t*.025,-t*.018)+fl*.7).r;gl=mix(smoothstep(.47,.60,gl),smoothstep(.52,.68,gl),step(uKl,.9))*smoothstep(.5,4.*sc,d)*(1.-uRn)*uKl;
  fo=clamp(fo,0.,1.);c=mix(c,vec3(.97,1.,1.)*mix(1.,.55,uN),fo);
  diffuseColor=vec4(c,clamp(max(mix(.58,.97,smoothstep(0.,3.4*sc,dn)),fo),0.,1.)*smoothstep(-.012,.012,dp)*smoothstep(-1.2,-.6,d));diffuseColor.a=max(diffuseColor.a,uKo>.5?1.-smoothstep(78.2,82.,w.y):smoothstep(73.5,77.6,w.y)*smoothstep(-.012,.012,dp));{float ed=min(w.x,${WX}-w.x);diffuseColor.a=max(diffuseColor.a,(1.-smoothstep(1.,4.,ed))*smoothstep(-.012,.012,dp));}vGl=gl*(1.-fo);normal=normalize(normal+vec3((k-.5)*.35,(m-.5)*.35,0.));`};
export function patch(m,kind){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='uniform vec4 uKr,uKb;uniform float uT,uWd,uLv;uniform sampler2D uHt,uSp,uS2;uniform vec3 uTg;uniform vec2 uRg;varying vec3 vW;varying vec3 vFx;varying float vRn;\n'+(kind==='vc'?'attribute vec3 fx;\n':'')+s.vertexShader
 .replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 gOff=vec3(0.);vec3 ob=vec3(modelMatrix[3]);vRn=.5;\n#ifdef USE_INSTANCING\nob=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vRn=fract(sin(dot(ob.xz,vec2(12.98,78.23)))*4375.5);\n#endif\n`+(kind==='vc'?`vFx=fx;vec3 pp=ob+position;
#ifdef GRASSF\n{vec2 sz=vec2(50.,40.),b=ob.xz+floor((uTg.xz-ob.xz)/sz+.5)*sz;vec4 sp=texture2D(uSp,(b-vec2(0.,${Y0}))/vec2(${WH})),s2=texture2D(uS2,(b-vec2(0.,${Y0}))/vec2(${WH})),hh=texture2D(uHt,(b-vec2(0.,${Y0}))/vec2(${WH}));float ok=step(.62,sp.r)*step(sp.g,.22)*step(sp.b,.30)*step(s2.a,.4)*step(s2.g,.35)*step(.35,hh.b)*step(hh.r,4.6)*step(0.,b.x)*step(b.x,${WX})*step(max(${Y0}+1.,uRg.x),b.y)*step(b.y,min(${ZX}-1.,uRg.y))*(1.-step(uKr.x,b.x)*step(b.x,uKr.z)*step(uKr.y,b.y)*step(b.y,uKr.w))*(1.-step(uKb.x,b.x)*step(b.x,uKb.z)*step(uKb.y,b.y)*step(b.y,uKb.w));transformed*=ok;transformed.x*=1.;gOff=vec3(b.x-ob.x,hh.r,b.y-ob.z);pp=vec3(b.x,0.,b.y)+position;}\n#endif\nif(fx.x>0.){float a=uT*1.7+pp.x*.45+pp.z*.3,g=sin(a)*.6+sin(a*2.3+1.)*.25+.25;transformed.x+=g*fx.x*uWd;transformed.z+=cos(a*.8)*fx.x*.45*uWd;transformed.y-=abs(g)*fx.x*.18*uWd;}`:'vFx=vec3(0.);')+(kind==='wt'?`vec2 hu=(position.xz-vec2(0.,${Y0}))/vec2(${WH});vec4 hw=(hu.x<.0001||hu.y<.0001||hu.x>.9999||hu.y>.9999)?vec4(0.,-.16,-9.,1.):texture2D(uHt,hu);transformed.y+=hw.g+hw.a*(uLv+.035*sin(position.x*.6+uT*1.1)+.03*sin(position.z*.8-uT*.9));`:''))
 .replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;wq.xyz+=gOff;vW=wq.xyz;vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>','#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)||defined(DISTANCE)||NUM_SPOT_LIGHT_COORDS>0\nvec4 worldPosition=wq;\n#endif');
 s.fragmentShader=PARS+'uniform vec4 uPl;float vGl=0.,vEm=0.;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(kind==='vc'&&!m.userData.utuh?'if(uPl.w>.5&&vFx.z>.1&&vFx.z<1.5){vec3 e=uPl.xyz-cameraPosition,f=vW-cameraPosition;float L=length(e),t=dot(f,e)/L,k=length(f-e*(t/L));k=max(smoothstep(2.6,1.3,k)*step(t,L-.35),smoothstep(3.6,1.8,length(f)));if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k*1.02)discard;}':'')+'{'+KIND[kind]+'}')
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.12+uN*1.9;').replace('#include <opaque_fragment>',`{float r=1.-max(0.,dot(normal,normalize(vViewPosition)));`+(kind==='vc'?`outgoingLight+=uRim*pow(r,3.2)*.42*(vFx.z>1.5?0.:1.)*(.35+diffuseColor.rgb);outgoingLight+=vec3(1.,.58,.22)*vFx.y*uN*1.5;`:'')+(kind==='gen'||kind==='chr'?`outgoingLight+=uRim*pow(r,3.2)*.36*(.35+diffuseColor.rgb);outgoingLight+=vec3(1.,.58,.22)*vEm*1.1;`:'')+(kind==='wt'?`outgoingLight+=uRim*vGl*1.5;`:'')+`float fg=smoothstep(uFr.x,uFr.y,length(vViewPosition));outgoingLight=mix(outgoingLight,uFg,fg);}
 #include <opaque_fragment>\nif(uDir>.5)gl_FragColor.rgb=grade(gl_FragColor.rgb);`)};m.customProgramCacheKey=()=>'k'+kind+(m.userData.utuh?'u':'')+(m.defines&&m.defines.GRASSF?'g':'');return m}
export const VC=patch(Object.assign(new THREE.MeshLambertMaterial({vertexColors:true}),{userData:{utuh:1}}),'vc'),VD=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'vc');
const gfm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});gfm.defines={GRASSF:1};
export const GF=patch(gfm,'vc'),GM=patch(new THREE.MeshLambertMaterial({}),'gr'),WM=patch(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}),'wt');
// ---- perakit bentuk: semua bagian digabung jadi satu mesh berwarna ----
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_n=new THREE.Matrix3(),_v=new THREE.Vector3(),_c=new THREE.Color(),_c2=new THREE.Color();
const cache=new Map(),memo=(k,f)=>{let g=cache.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();g.computeBoundingBox();cache.set(k,g)}return g};
function chamfer(w,h,d,r){const H=[w/2,h/2,d/2],P=[],N=[],v=(s,a)=>s.map((q,i)=>q*(i===a?H[i]:H[i]-r)),tri=(q)=>{const[a,b,c]=q.map(e=>v(e[0],e[1])),u=b.map((x,i)=>x-a[i]),t=c.map((x,i)=>x-a[i]),n=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],m=a.map((x,i)=>x+b[i]+c[i]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)q=[q[0],q[2],q[1]];for(const e of q){P.push(...v(e[0],e[1]));N.push(...[0,1,2].map(i=>i===e[1]?e[0][i]:0))}},quad=(a,b,c,e)=>{tri([a,b,c]);tri([a,c,e])};
 const S=[-1,1];for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,m=(x,y,z)=>{const o=[0,0,0];o[a]=x;o[b]=y;o[c]=z;return o};for(const x of S)quad([m(x,-1,-1),a],[m(x,1,-1),a],[m(x,1,1),a],[m(x,-1,1),a]);for(const y of S)for(const z of S)quad([m(-1,y,z),b],[m(1,y,z),b],[m(1,y,z),c],[m(-1,y,z),c])}
 for(const x of S)for(const y of S)for(const z of S)tri([[[x,y,z],0],[[x,y,z],1],[[x,y,z],2]]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
// bayangan halus 9 cuplikan (bawaan three memakai sekitar 25)
{const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',a=C[k].indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=C[k].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a);if(a>0&&b>a)C[k]=C[k].slice(0,a)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
vec2 tx=vec2(1.)/shadowMapSize,q=shadowCoord.xy*shadowMapSize,c0=floor(q)+.5,f=q-c0;c0*=tx;vec2 w0=.5*(.5-f)*(.5-f),w2=.5*(.5+f)*(.5+f),w1=1.-w0-w2;float z=shadowCoord.z;
#define TC(i,j) texture2DCompare(shadowMap,c0+vec2(i,j)*tx,z)
shadow=w0.y*(w0.x*TC(-1.,-1.)+w1.x*TC(0.,-1.)+w2.x*TC(1.,-1.))+w1.y*(w0.x*TC(-1.,0.)+w1.x*TC(0.,0.)+w2.x*TC(1.,0.))+w2.y*(w0.x*TC(-1.,1.)+w1.x*TC(0.,1.)+w2.x*TC(1.,1.));
`+C[k].slice(b)}
const lo=(g,f)=>{g.lo??=f;return g};
export const box=(w,h,d,r=.04)=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);return lo(memo('b'+[w,h,d,r].map(v=>v.toFixed(3)),()=>r>.1?new RoundedBoxGeometry(w,h,d,3,r):chamfer(w,h,d,r)),()=>r>.1?memo('bl'+[w,h,d,r],()=>chamfer(w,h,d,r*.8)):memo('bx'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)))},
 cyl=(a,b,h,n=12)=>lo(memo('c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),n>8&&Math.max(a,b)<.7?()=>cyl(a,b,h,7):0),sph=(r=1,n=16)=>(n=dt_(n),lo(memo('s'+[r,n],()=>new THREE.SphereGeometry(r,n,Math.max(n<7?4:6,n*.7|0))),n>8?()=>sph(r,8):0)),cap=(r,l,n=12)=>(n=dt_(n),memo('p'+[r,l,n],()=>new THREE.CapsuleGeometry(r,l,LOWQ?3:5,n))),
 tor=(r,t,a=TAU,n=20)=>memo('t'+[r,t,a,n],()=>new THREE.TorusGeometry(r,t,7,n,a)),lathe=(pts,n=20)=>(n=dt_(n),memo('l'+n+pts.join(),()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n))),
 tube=(pts,r,n=16,m=6)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,m).toNonIndexed();g.computeBoundingBox();return g},
 lump=(r,det,amp,seed)=>lo(memo('u'+[r,det,amp,seed],()=>{let g=new THREE.IcosahedronGeometry(r,det);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amp*(Math.sin(x*4.1/r+seed)*Math.sin(y*3.7/r+seed*2)+.6*Math.sin(z*5.3/r+seed*3)*Math.sin(x*3.1/r));p.setXYZ(i,x*k,y*k*(y<0?.82:1),z*k)}g.computeVertexNormals();return g}),det>1?()=>lump(r,1,amp,seed):0);
export class Bd{constructor(wk=1){this.wk=wk;this.a=[];this.n=0}
 add(g,col,x=0,y=0,z=0,o={}){const s=o.s||1,sx=s.length?s[0]:s,sy=s.length?s[1]:s,sz=s.length?s[2]:s;_e.set(o.rx||0,o.ry||0,o.rz||0);_m.compose(_p.set(x,y,z),_q.setFromEuler(_e),_s.set(sx,sy,sz));if(o.m)_m.premultiply(o.m);this.a.push({g,m:_m.clone(),c:col,o});this.n+=g.attributes.position.count;return this}
 geo(){const L=this.a.map(q=>({...q,jt:q.o.j?1+(rnd()-.5)*q.o.j:1}));return this.rakit(L)}
 rakit(L){let n=0;for(const q of L)n+=q.g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),F=new Float32Array(n*3);let k=0;for(const{g,m,c,o,jt}of L){const p=g.attributes.position,nn=g.attributes.normal,bb=g.boundingBox,hy=Math.max(1e-4,bb.max.y-bb.min.y),lo=o.g??.84;_n.getNormalMatrix(m);if(!o.cf)_c.copy(warnaP(c,this.wk));
  for(let i=0;i<p.count;i++,k+=3){_v.fromBufferAttribute(p,i);const u=(_v.y-bb.min.y)/hy;if(o.cf)_c.copy(warnaP(o.cf(_v,u),this.wk));const b=(lo+(1-lo)*u)*jt;K[k]=_c.r*b;K[k+1]=_c.g*b;K[k+2]=_c.b*b;F[k]=o.sw?(typeof o.sw==='function'?o.sw(_v,u):o.sw):this.nb?-1:0;F[k+1]=o.em||0;F[k+2]=o.lf||0;_v.applyMatrix4(m);P[k]=_v.x;P[k+1]=_v.y;P[k+2]=_v.z;_v.fromBufferAttribute(nn,i).applyMatrix3(_n).normalize();N[k]=_v.x;N[k+1]=_v.y;N[k+2]=_v.z}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(K,3));G.setAttribute('fx',new THREE.BufferAttribute(F,3));return G}
 // geometri berjenjang: [rinci, urut besar->kecil][ringkas, urut besar->kecil]
 jenjang(){const v=new THREE.Vector3(),L=this.a.map(q=>{const b=q.g.boundingBox,e=q.m.elements,d=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map((w,i)=>w*Math.hypot(e[i*4],e[i*4+1],e[i*4+2])).sort((a,b)=>b-a);return{...q,jt:q.o.j?1+(rnd()-.5)*q.o.j:1,z:Math.sqrt(d[0]*Math.max(d[1],.01))}});L.sort((a,b)=>b.z-a.z);
  const M=L.map(q=>q.g.lo?{...q,g:q.g.lo()}:q),Z=L.map(q=>q.z),E=A=>{let n=0;return A.map(q=>n+=q.g.attributes.position.count)},A=E(L),B=E(M),G=this.rakit([...L,...M]),n=A[A.length-1]||0;G.setDrawRange(0,n);G.userData.J={Z,A,B,n};G.computeBoundingBox();G.computeBoundingSphere();for(const k in G.attributes)G.attributes[k].onUpload(function(){this.array=null});return G}
 bare(){this.nb=1;return this}
 mesh(mat=VC,sh=true){const m=new THREE.Mesh(this.jenjang(),mat);m.castShadow=sh;m.receiveShadow=true;return pasangJ(m)}}
// ---- detail menurut jarak: potongan yang lebih kecil dari beberapa piksel dilewati ----
export const LD={px:.0016,jauh:30,by:.17};
const ambil=(J,A,z)=>{let a=0,b=J.Z.length;while(a<b){const m=a+b>>1;if(J.Z[m]>=z)a=m+1;else b=m}return a?A[a-1]:0},_w=new THREE.Vector3();
export function pasangJ(m){const g0=m.geometry;if(!g0.userData.J)return m;
 m.onBeforeShadow=(r,o,c,sc,g)=>{const J=g.userData.J;if(J)g.setDrawRange(J.n,ambil(J,J.B,Math.min(LD.by,J.Z[0]*.6)))};m.onAfterShadow=(r,o,c,sc,g)=>{const J=g.userData.J;if(J)g.setDrawRange(0,J.n)};
 m.onBeforeRender=(r,s,cam,g)=>{const J=g.userData.J;if(!J)return;const dk=m.userData.dk;if(dk!==undefined){const z=dk*LD.px;if(m.userData.fr||dk>LD.jauh)g.setDrawRange(J.n,ambil(J,J.B,z));else g.setDrawRange(0,ambil(J,J.A,z));return}const bs=m.isInstancedMesh?m.boundingSphere:g.boundingSphere;if(!bs)return;_w.copy(bs.center).applyMatrix4(m.matrixWorld);const d=Math.max(1,_w.distanceTo(cam.position)-bs.radius),z=d*LD.px;if(d>LD.jauh)g.setDrawRange(J.n,ambil(J,J.B,z));else g.setDrawRange(0,ambil(J,J.A,z))};
 m.onAfterRender=(r,s,cam,g)=>{const J=g.userData.J;if(J)g.setDrawRange(0,J.n)};return m}
// ---- saringan instans: hanya yang masuk pandangan yang digambar; yang jauh memakai bentuk ringkas ----
const SR=[],_f=new THREE.Frustum(),_fm=new THREE.Matrix4(),_sp=new THREE.Sphere();let srN=0,srK=null;
export function saring(m){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const n=m.count,A=m.instanceMatrix.array.slice(0,n*16),S=new Float32Array(n*4),M=new THREE.Matrix4();for(let i=0;i<n;i++){_sp.copy(g.boundingSphere).applyMatrix4(M.fromArray(A,i*16));S.set([_sp.center.x,_sp.center.y,_sp.center.z,_sp.radius],i*4)}m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const J=g.userData.J;let f=null;if(J&&J.n>900&&!m.instanceColor){f=new THREE.InstancedMesh(g,m.material,n);f.castShadow=m.castShadow;f.receiveShadow=true;f.frustumCulled=false;f.count=0;f.instanceMatrix.setUsage(THREE.DynamicDrawUsage);pasangJ(f);f.userData.fr=1;f.userData.dk=30;(m.parent).add(f)}SR.push({m,f,n,A,S,C:m.instanceColor?m.instanceColor.array.slice():null,h:-1});return SR[SR.length-1]}
export function saringLangkah(cam,rg,lebar){const z0=rg[0]-1,z1=rg[1]+1.5;if(srK===z0&&srN++%3&&!lebar)return;if(lebar)srN=0;srK=z0;cam.updateMatrixWorld();_f.setFromProjectionMatrix(_fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const c=cam.position;for(const q of SR){let a=0,b=0,h=7,dm=1e9;const{m,f,S,A}=q,mg=m.castShadow?(lebar?11:3.2):.6,X=m.instanceMatrix.array,Y=f&&f.instanceMatrix.array;
  for(let i=0;i<q.n;i++){const o=i*4,z=S[o+2];if(z<z0||z>z1)continue;const dx=S[o]-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>8100)continue;_sp.center.set(S[o],S[o+1],z);_sp.radius=S[o+3]+mg;if(!_f.intersectsSphere(_sp))continue;const d=Math.sqrt(d2+(S[o+1]-c.y)**2)-S[o+3],far=f&&d>LD.jauh*.85;h=(h*31+i*2+(far?1:0))|0;const T=far?Y:X,k=(far?b++:a++)*16;for(let j=0;j<16;j++)T[k+j]=A[i*16+j];if(q.C){const e=m.instanceColor.array,v=k/16*3;for(let j=0;j<3;j++)e[v+j]=q.C[i*3+j]}if(d<dm)dm=d}
  m.userData.dk=Math.max(1,dm);if(h===q.h)continue;q.h=h;for(const[w,n]of[[m,a],[f,b]])if(w){w.count=n;w.visible=n>0;const I=w.instanceMatrix;I.clearUpdateRanges();I.addUpdateRange(0,n*16);I.needsUpdate=true}if(q.C)m.instanceColor.needsUpdate=true}}
// ---- pasca-proses: bloom, blur miniatur, vinyet ----
export class Post{constructor(R){this.R=R;const o={type:THREE.HalfFloatType,depthBuffer:true};this.a=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.b=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.c=this.b.clone();
 this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
 this.mb=mk('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float br;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);vec3 c=texture2D(t,v+d*float(i)).rgb;if(br>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,1.7,l);c=min(c,vec3(3.));}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},br:{value:1}});
 this.mc=mk(PARS.replace(/varying[^;]*;/g,'')+`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float ts,vg;void main(){float y=v.y-.47,r=ts*smoothstep(.20,.56,abs(y))*3.6;vec3 c=texture2D(t,v).rgb;if(r>.25){for(int i=0;i<14;i++){float f=float(i),a=f*2.399,q=sqrt((f+.6)/14.);c+=min(texture2D(t,v+vec2(cos(a),sin(a))*q*r*px).rgb,vec3(2.5));}c/=15.;}c+=texture2D(b,v).rgb*.55;c=grade(c);vec2 e=(v-.5)*vec2(1.05,1.15);c*=1.-vg*smoothstep(.22,.95,dot(e,e)*2.2);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,{...U,t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},ts:{value:1},vg:{value:.42}});
 this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.mb);this.q.frustumCulled=false}
 size(w,h,sm){if(sm&&this.a.samples!==sm){this.a.samples=sm;this.a.dispose()}this.a.setSize(w,h);this.b.setSize(w>>2,h>>2);this.c.setSize(w>>2,h>>2);this.mc.uniforms.px.value.set(h/900/w,1/900);this.w=w;this.h=h}
 render(sc,cam){const R=this.R,u=this.mb.uniforms;R.setRenderTarget(this.a);R.render(sc,cam);this.q.material=this.mb;u.t.value=this.a.texture;u.d.value.set(5.2/this.w,0);u.br.value=1;R.setRenderTarget(this.b);R.render(this.q,this.cam);u.t.value=this.b.texture;u.d.value.set(0,5.2/this.h);u.br.value=0;R.setRenderTarget(this.c);R.render(this.q,this.cam);this.q.material=this.mc;this.mc.uniforms.t.value=this.a.texture;this.mc.uniforms.b.value=this.c.texture;R.setRenderTarget(null);R.render(this.q,this.cam)}}
// ---- siang-malam & musim ----
const K=[// jam, matahari, kuat, arah[x,y,z], langit, tanah, kuat, kabut, tint, pajanan, rim, malam
 [0,'#b0c4ff',1.75,[-7,12,5],'#7c94d4','#56629a',2.1,'#22396e','#eef2ff',1.05,'#6f94e8',1],
 [4.8,'#b0c4ff',1.6,[-7,12,5],'#8098d4','#5a6698',2.05,'#1c3260','#dce6ff',1.0,'#6f94e8',1],
 [6.2,'#ffb27a',1.9,[13,5,5],'#b9b6e6','#8a6a5c',1.15,'#f2c5b0','#fff0ea',1.0,'#ffc9a0',.35],
 [8,'#ffe0b0',2.9,[11,9,6],'#cfe6ff','#a88a62',1.35,'#c6e8f2','#fffaf2',1.0,'#fff0d0',0],
 [12,'#fff3dc',3.2,[-4,13,7],'#d8ecff','#b0956a',1.45,'#bfe6f5','#ffffff',1.0,'#ffffff',0],
 [15.5,'#ffe6b4',3.1,[-10,9.5,6.5],'#d2e2fa','#b08c60',1.35,'#cfe6ea','#fffaf0',1.0,'#fff0cc',0],
 [17.6,'#ffb46c',3.1,[-12,6.6,5],'#d6c4e6','#b07a56',1.65,'#f8cda4','#fff6ea',1.16,'#ffc083',.18],
 [18.7,'#ff9a72',2.0,[-12,5.4,4.5],'#a79ada','#7a5866',1.6,'#d0949c','#ffeef0',1.12,'#ff9d84',.7],
 [19.8,'#acc0fa',1.6,[-7,12,5],'#8296d4','#5c6698',2.1,'#22386c','#dfe8ff',1.05,'#7898ea',1],
 [24,'#b0c4ff',1.75,[-7,12,5],'#7c94d4','#56629a',2.1,'#22396e','#eef2ff',1.05,'#6f94e8',1]];
export const SEA=[{n:'Semi',i:'🌸',gA:'#70ab4c',gB:'#a0c866',lA:'#78b452',lB:'#f7a9c4',s:0},{n:'Panas',i:'🌻',gA:'#5f9e45',gB:'#8dbb55',lA:'#4d9445',lB:'#85b850',s:0},{n:'Gugur',i:'🍁',gA:'#a3a044',gB:'#cdb452',lA:'#d9622b',lB:'#f2b13a',s:0},{n:'Dingin',i:'❄️',gA:'#7fa07c',gB:'#a9c2a4',lA:'#7f9c86',lB:'#a5b8a6',s:1}];
for(const S of SEA)for(const n of['gA','gB','lA','lB'])S[n]=warnaP(S[n],n==='lB'?.8:n[0]==='g'&&S!==SEA[0]?1.45:1);for(const n of['gA','gB','lA','lB','wS','wM','wD'])U[n].value.copy(warnaP(U[n].value,n[0]==='w'?.55:1));
export const sunDir=new THREE.Vector3();
export function sky(h,sun,hemi,scene){let i=0;while(h>K[i+1][0])i++;const a=K[i],b=K[i+1],k=sst(0,1,(h-a[0])/(b[0]-a[0])),cc=(o,j)=>o.set(a[j]).lerp(_c2.set(b[j]),k);cc(sun.color,1);sun.intensity=lerp(a[2],b[2],k);sunDir.set(...a[3]).lerp(_v.set(...b[3]),k).normalize();if(a[3]!==b[3]&&Math.sign(a[3][0])!==Math.sign(b[3][0])&&(h<7||h>19))sun.intensity*=1-.7*Math.sin(Math.PI*k);cc(hemi.color,4);cc(hemi.groundColor,5);hemi.intensity=lerp(a[6],b[6],k);cc(U.uFg.value,7);scene.background.copy(U.uFg.value);cc(U.uTi.value,8);U.uEx.value=lerp(a[9],b[9],k);cc(U.uRim.value,10);U.uN.value=lerp(a[11],b[11],k);const n=U.uN.value;
 U.wS.value.copy(warnaP('#86ecd9',.8)).lerp(_c2.set('#4f8fb8'),n);U.wM.value.copy(warnaP('#30b9d0',.8)).lerp(_c2.set('#2a62a4'),n);U.wD.value.copy(warnaP('#1a78b8',.8)).lerp(_c2.set('#1d3f80'),n)}
export {THREE,_c};
