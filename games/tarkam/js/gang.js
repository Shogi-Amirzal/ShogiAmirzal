import {palet,glsl,MODE} from './warna.js';
// Gang Bohlam: a paved alley at night between tightly packed houses. The walls are part of the game.
import {THREE,Bd,VC,VD,U,KIND,patch,box,cyl,sph,lump,tube,sky,sunDir,TAU,rr,lerp} from './lib.js';
import {HL,GW,GH} from './match.js';
import {shade} from './rig.js';
import {FONT,canvas,maps,api_shade,SPAN,DK,LT,CR,at,prism,roof,motor,sign,makeSky,crowd} from './world.js';
export const HW=7;
const NEON=()=>new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
const Q0={wall:['#f2d7a0','#a9d3c4','#f0b79a','#f4e6c8','#b9cfe6','#e9c77c'],rf:['#b9523a','#c9603c','#a84a3a'],ac:['#2f8f8a','#b5533c','#2f6f9e','#8a5a2f'],pt:'#ffca8e',pi:40,sky:['#0f1a44','#28386f','#6a5478'],hemi:['#93a4f0','#75608c',1.75],sun:['#ffe9cc',1.9],tint:'#fff8f0',fog:'#3a3560',goal:'#e3bf6d'};
const GTL=`vec2 a=abs(w);float e=1e3;e=min(e,abs(max(a.x-${HL}.,a.y-${HW.toFixed(2)})));if(max(a.x-${HL}.,a.y-${HW.toFixed(2)})<.1){e=min(e,a.x);e=min(e,abs(length(w)-2.4));e=min(e,abs(length(vec2(a.x-${HL}.,w.y))-4.2));e=min(e,max(0.,length(w)-.13));e=min(e,max(0.,length(vec2(a.x-${HL-3}.6,w.y))-.10));}
 float ln=smoothstep(.085,.06,e)*smoothstep(.12,.34,m*.6+h*.5+.12);`;
const GTH=`vec2 w=vW.xz,q=w/${SPAN}.+.5;vec4 s=texture2D(uMk,q);if(max(abs(w.x),abs(w.y))>62.)s=vec4(0.);float n=texture2D(uNt,w*.03).r,m=texture2D(uNt,w*.21).b,f=texture2D(uNt,w*.83).b,h=texture2D(uNt,w*.37).b;`;
KIND.gg=GTH+GTL+`vec2 g=w*vec2(2.3,4.6);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),u=fract(g)-.5;float k=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5);vec2 ed=smoothstep(vec2(.5),vec2(.40,.36),abs(u));float jt=ed.x*ed.y;
 float rd=step(.5,abs(fract(w.x/7.+.25)-.5)*2.);vec3 c=mix(vec3(.60,.61,.66),vec3(.74,.36,.27),rd*.8);c*=.80+.30*k+.12*m;c*=mix(.58,1.,jt);c=mix(c,vec3(.30,.36,.22),smoothstep(.62,.82,n)*(1.-jt)*.8);c=mix(c,vec3(1.,.96,.88),ln*.92);`+`c*=1.-.62*s.b;c*=mix(1.,.30+.75*smoothstep(23.,6.,length(w*vec2(.85,1.3))),uN);diffuseColor.rgb=c;`;
if(MODE)KIND.gg=KIND.gg.replace('vec3(.60,.61,.66),vec3(.74,.36,.27),rd*.8','vec3(.62,.56,.50),vec3(.66,.42,.33),.22+rd*.42');KIND.gg=glsl(KIND.gg);
export async function buildGang(scene,q=1){
  const anim=[],rest=()=>new Promise(r=>setTimeout(r,0));let ci=0;const cy=a=>a[ci++%a.length];
  scene.background=new THREE.Color();const hemi=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight();scene.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(q>1?2048:1536,q>1?2048:1536);Object.assign(sun.shadow.camera,{left:-23,right:23,top:19,bottom:-17,near:2,far:95});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=2.4;
  const old=U.uMk.value,mask=maps();U.uMk.value=old||mask;{const g=mask.image.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.restore();}
  const S=new Bd(),V=new Bd(),L=new Bd(),shadeAt=api_shade; // L = things that glow in their own colour
  // ---- goals ----
  for(const s of[-1,1]){const x=s*HL,D=1.35,c=Q0.goal,r=.085;for(const z of[-GW,GW]){S.add(cyl(r,r,GH+.1,12),c,x,GH/2,z,{g:.95}).add(cyl(.05,.05,GH*.8,10),c,x+s*D,GH*.4,z);S.add(tube([[x,GH-.02,z],[x+s*D,GH*.80,z]],.05,4,8),c,0,0,0);for(let y=.35;y<GH;y+=.55)S.add(cyl(r+.012,r+.012,.055,12),'#b8913f',x,y,z);}
    S.add(cyl(r,r,GW*2+.2,12),c,x,GH,0,{rx:Math.PI/2}).add(cyl(.05,.05,GW*2,9),c,x+s*D,GH*.80,0,{rx:Math.PI/2}).add(cyl(.05,.05,GW*2,9),c,x+s*D,.05,0,{rx:Math.PI/2});shadeAt(x+s*.5,0,1.4,GW+.4,.3);}
  // ---- rebound walls, painted on the pitch side ----
  const Zb=-HW-.06,Xe=HL+1.95,WH=1.15;
  const mural=(W,H,g)=>{const T=(t,x,y,s,c,o,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.font=`${s}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(o){g.strokeStyle=o;g.lineWidth=s*.22;g.strokeText(t,0,0);}g.fillStyle=c;g.fillText(t,0,0);g.restore();};
    const B=['#f2e3c2','#9fc9b8','#e9b48e','#f2e3c2','#a8c2dc'];for(let k=0;k<5;k++){g.fillStyle=B[k];g.fillRect(k*W/5,0,W/5+1,H);g.fillStyle='rgba(120,60,40,.75)';g.fillRect(k*W/5,H*.80,W/5+1,H*.2);}for(let k=0;k<60;k++){g.fillStyle=`rgba(90,60,40,${rr(.04,.12)})`;g.beginPath();g.ellipse(rr(0,W),rr(0,H),rr(20,120),rr(8,40),0,0,TAU);g.fill();}
      
      T('GANG KENANGA RT 05',W*.10,H*.40,64,'#b5382c');T('DILARANG',W*.27,H*.26,52,'#2f5f8a');T('PARKIR DEPAN GAWANG',W*.27,H*.58,40,'#2f5f8a');T('TARKAM STREET',W*.5,H*.42,96,'#fff6df','#b5382c');T('KEBERSIHAN PANGKAL MENANG',W*.72,H*.42,44,'#7a2a12');T('SEDOT WC · TANYA PAK RT',W*.90,H*.42,42,'#1f5a4a');};
  const cap='#8f5a42';
  {const g=new THREE.PlaneGeometry(Xe*2,WH),m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial({map:canvas(4096,160,(g,W,H)=>{g.scale(1,H/200*1);mural(W,200,g);})}),'chr'));m.position.set(0,WH/2,Zb+.01);m.receiveShadow=true;scene.add(m);S.add(box(Xe*2+.3,WH,.24,.02),'#8a7a78',0,WH/2-.01,Zb-.13);S.add(box(Xe*2+.5,.13,.40,.04),cap,0,WH+.05,Zb-.13);shadeAt(0,Zb+.3,Xe,.9,.6);}
  const EC=['#9fc9b8','#f2e3c2','#e9b48e'];
  for(const s of[-1,1]){for(let k=0;k<7;k++){const l=(HW*2+.7)/7;S.add(box(.24,1.7,l,.02),EC[k%3],s*(Xe+.12),.85,-HW-.35+(k+.5)*l,{g:.7});}S.add(box(.42,.13,HW*2+1.1,.04),cap,s*(Xe+.12),1.76,0);shadeAt(s*Xe,0,1.0,HW,.55);}
  // near side: low kerb so the camera sees over it
  for(let k=0;k<16;k++){const l=Xe*2/16;S.add(box(l-.03,.42,.34,.06),k%2?'#fff4e0':'#e2382f',-Xe+(k+.5)*l,.21,HW+.20);}shadeAt(0,HW+.3,Xe,.7,.45);
  for(const s of[-1,1])for(const t of[-1,1]){const a=GW+.34,l=HW-a;for(let k=0;k<3;k++)S.add(box(.22,.86,l/3-.02,.03),EC[(k+(t>0?1:0))%3],s*(HL+.13),.43,t*(a+(k+.5)*l/3),{g:.75});S.add(box(.32,.10,l+.05,.03),cap,s*(HL+.13),.90,t*(a+l/2));shadeAt(s*HL,t*(a+l/2),.6,l/2,.4);}
  // tall nets behind the goals
  const nt=canvas(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=3.2;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();});nt.wrapS=nt.wrapT=THREE.RepeatWrapping;
  for(const s of[-1,1]){const x=s*(Xe+.12);for(const z of[-HW,0,HW])S.add(cyl(.05,.06,2.6,9),'#9aa0ac',x,3.0,z);const m=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,2.4),new THREE.MeshLambertMaterial({map:nt.clone(),transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}));m.material.map.repeat.set(HW*4,5);m.material.map.needsUpdate=true;m.rotation.y=Math.PI/2;m.position.set(x,3.0,0);scene.add(m);}
  await rest();
  // ---- houses packed along the alley ----
  const lit=(m,x,y,z,w,h,on)=>{S.add(box(w+.2,h+.2,.12,.03),CR,x,y,z,{m}).add(box(w,h,.14,.02),on?'#ffd68a':'#33415e',x,y,z+.01,{m,em:on?1.0:0,g:1}).add(box(.05,h,.17,.01),CR,x,y,z+.015,{m}).add(box(w,.05,.17,.01),CR,x,y+h*.15,z+.015,{m});};
  const rumah=(x,z,ry,w,n,o={})=>{const m=at(x,z,ry),d=o.d||4,H=2.75*n,wl=o.wall||cy(Q0.wall),ac=cy(Q0.ac),F=d/2,A=(g,c,X,Y,Z,p={})=>S.add(g,c,X,Y,Z,{m,...p});
    A(box(w-.06,H,d,.05),wl,0,H/2+.1,0,{g:.72});A(box(w,.5,d+.06,.03),shade(wl,-.18),0,.35,0);
    for(let f=0;f<n;f++){const y=2.75*f;if(f){A(box(w+.05,.14,d+.12,.03),shade(wl,-.12),0,y+.08,0);
        // balcony
        A(box(w-.5,.12,.95,.03),'#b9aca2',0,y+.12,F+.45);const bc=ac;for(let k=0;k<=Math.round((w-.6)/.26);k++)A(box(.05,.72,.05,.01),bc,-w/2+.32+k*.26,y+.55,F+.88);A(box(w-.5,.07,.09,.02),bc,0,y+.93,F+.88);
        if(o.ruko){}else if(ci%2){for(let k=0;k<5;k++)V.add(box(.36,.5+(k%2)*.14,.03,.01),['#e2382f','#ffffff','#2f8fc4','#ffc23c','#f0629a','#8fc46a'][(k+ci)%6],-w/2+.7+k*.5,y+.62,F+.95,{m,sw:p=>.25*(.3-p.y),g:.95});}else for(let k=0;k<3;k++){A(cyl(.13,.10,.2,9),'#b5633c',-w/2+.6+k*.55,y+1.06,F+.88);A(lump(.2,1,.15,k),['#4e9a45','#7cc05a','#65b04f'][k],-w/2+.6+k*.55,y+1.28,F+.88);}}
      if(!f&&o.ruko){A(box(w-.7,2.15,.1,.02),o.open?'#ffdf9e':'#8d95a8',0,1.25,F+.02,{em:o.open?.75:0,g:.9});for(let k=0;k<9;k++)A(box(w-.7,.03,.13,.01),o.open?'#d9a860':'#6d7488',0,.35+k*.22,F+.03);}
      else{const dx=f?0:-w*.22;A(box(1.05,1.95,.12,.03),CR,dx,y+1.2,F).add(box(.86,1.8,.14,.03),f?'#ffd68a':ac,dx,y+1.15,F+.02,{m,em:f&&ci%3?.8:0});lit(m,f?-w*.31:w*.22,y+1.55,F,w>4?1.15:.8,.95,(ci+f)%4!==1);if(f)lit(m,w*.31,y+1.55,F,.8,.95,(ci+f)%3!==1);}
    }
    if(!o.ruko)for(let r=0;r<3;r++){const c=Math.round(w/.4);for(let i=0;i<c;i++)A(box(w/c+.02,.08,.5,.03),o.rf||(i%2?ac:'#fff4e0'),-w/2+(i+.5)*w/c,2.58-r*.13,F+.2+r*.42,{rx:.3,g:.95});}
    const t=H+.1;if(o.flat){A(box(w+.1,.45,d+.1,.03),shade(wl,-.1),0,t+.2,0);const tc=['#f08a1e','#2f6fc4','#f0c030'][ci%3];A(cyl(.62,.66,1.25,16),tc,w*.22,t+1.35,-.4).add(cyl(.2,.62,.28,16),shade(tc,-.05),w*.22,t+2.1,-.4,{m});for(const a of[-1,1])for(const b of[-1,1])A(box(.09,.75,.09,.01),'#6a6f7c',w*.22+a*.45,t+.4,-.4+b*.45);
      A(cyl(.03,.03,2.4,6),'#c0c4cc',-w*.28,t+1.4,-.5);for(let k=0;k<5;k++)A(box(1.0-k*.13,.03,.03,.005),'#c0c4cc',-w*.28,t+2.5-k*.16,-.5,{ry:.4});}
    else{const rs=1.25;S.add(prism(w-.1,rs*d/(d+.7),d-.05),shade(wl,-.04),0,t,0,{m,g:.85});roof(S,m,w+.25,d+.8,t-.05,rs,o.roof||cy(Q0.rf),{rows:4,tw:.5});}
    if(ci%2)A(box(.85,.6,.36,.04),'#e6e8ec',w*.36,2.75*(n-1)+.55,F+.2).add(cyl(.22,.22,.02,14),'#6a7080',w*.33,2.75*(n-1)+.55,F+.39,{m,rx:Math.PI/2});ci++;};
  const ZH=Zb-4.6;
  {let x=-20.5,k=0;for(const[w,n,f]of[[4.4,2,1],[4.8,1,0],[4.2,3,1],[5.2,2,0],[4.0,2,1],[5.0,1,0],[4.4,3,1],[4.8,2,0],[4.4,2,1]]){rumah(x+w/2,ZH-(k%3)*.25,0,w,n,{flat:f});x+=w+.12;k++;}
    for(let j=0;j<8;j++)rumah(-24+j*7,ZH-7.5-(j%3),rr(-.1,.1),6,2+(j%3),{flat:j%2,d:5});}
  // both ends: the alley closes with houses turned towards the pitch
  for(const s of[-1,1])for(const[z,n,f]of[[-6.4,2,1],[-1.2,3,0],[4,2,1],[9.4,1,0]])rumah(s*(Xe+4.2),z,-s*Math.PI/2,5,n,{flat:f});
  await rest();
  const bulb=(x,y,z,c='#ffc873',r=.12)=>L.add(sph(r,9),c,x,y,z,{g:1});
  const garland=(a,b,sag,n,cols,r)=>{const p=u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sag*4*u*(1-u),lerp(a[2],b[2],u)];S.add(tube([0,.25,.5,.75,1].map(p),.018,14,4),'#2a2430',0,0,0);for(let k=0;k<n;k++){const[X,Y,Z]=p((k+.5)/n);S.add(cyl(.045,.05,.10,6),'#2a2430',X,Y-.05,Z);bulb(X,Y-.18,Z,cols[k%cols.length],r);}};
  const pole=(x,z,h=7)=>{S.add(cyl(.10,.14,h,10),'#8a8590',x,h/2,z).add(box(1.7,.11,.12,.02),'#5a4a3c',x,h-.5,z).add(box(1.2,.10,.12,.02),'#5a4a3c',x,h-1.0,z);for(const k of[-.7,-.3,.3,.7])S.add(cyl(.05,.06,.14,8),'#e8e8ee',x+k,h-.38,z);shadeAt(x,z,.4,.4,.5);};
  // cables of the neighbourhood
  const cable=(a,b,sag)=>S.add(tube([0,.2,.4,.6,.8,1].map(u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sag*4*u*(1-u),lerp(a[2],b[2],u)]),.022,16,4),'#1c1a26',0,0,0);

  const spots=[];const add=(x,z,ry,y=0,s)=>spots.push([x+rr(-.12,.12),y,z+rr(-.08,.08),ry+rr(-.18,.18),s||rr(.74,1)]);
  for(let k=0;k<30;k++){const x=-14.6+k*1.0;add(x,Zb-.75,0,.12,k%5===0?.72:0);if(k%3!==1&&Math.abs(x+9.1)>2.1)add(x+.5,Zb-1.5,0,.18);}
  for(const s of[-1,1])for(let k=0;k<5;k++)add(s*(Xe+.95),-5.6+k*2.6,-s*Math.PI/2,.55);
  {
    for(const x of[-14.2,-4.8,4.8,14.2])pole(x,Zb-.55,6.6);const T=[[-14.2,6.1,Zb-.55],[-4.8,6.1,Zb-.55],[4.8,6.1,Zb-.55],[14.2,6.1,Zb-.55]];for(let k=0;k<3;k++){garland(T[k],T[k+1],.34,15,['#ffc873','#ffd999']);cable([T[k][0],6.4,T[k][2]],[T[k+1][0],6.4,T[k+1][2]],.2);}
    garland([-14.2,6.0,Zb-.5],[-9,6.6,-1.5],.3,9,['#ffc873']);garland([-9,6.6,-1.5],[-4.8,6.0,Zb-.5],.3,9,['#ffc873']);garland([4.8,6.0,Zb-.5],[9,6.6,-1.5],.3,9,['#ffc873']);garland([9,6.6,-1.5],[14.2,6.0,Zb-.5],.3,9,['#ffc873']);garland([-4.8,6.0,Zb-.5],[0,6.7,-1.2],.3,9,['#ffc873']);garland([0,6.7,-1.2],[4.8,6.0,Zb-.5],.3,9,['#ffc873']);
    // warung on the wall, gerobak, gate
    {const x=-9.6,z=Zb-1.7,m=at(x,z),A=(g,c,X,Y,Z,o={})=>S.add(g,c,X,Y,Z,{m,...o});for(const s of[-1,1])A(box(.12,2.7,.12,.02),DK,s*1.7,1.35,.9);A(box(3.5,.9,.5,.04),'#2f8f8a',0,.6,.8).add(box(3.6,.08,.7,.02),LT,0,1.1,.8,{m});for(let k=0;k<9;k++)A(cyl(.09,.09,.3,9),['#e2483d','#ffc23c','#7dc24b','#2f8fc4'][k%4],-1.4+k*.35,1.3,.8);for(let k=0;k<9;k++)A(box(.42,.06,1.7,.02),k%2?'#fff4e0':'#e2483d',-1.68+k*.42,2.6,.7,{rx:.22,g:1});sign(0,new THREE.Matrix4().makeTranslation(x,3.05,z+1.5),3.3,.62,'#1f7a4d','#fff4d6','WARUNG BU TINI','',scene);L.add(box(2.6,.07,.07,.02),'#ffe9b0',x,2.35,z+.9,{g:1});}
    for(let k=0;k<4;k++)motor(S,-13.6+k*1.1,HW+1.5,.25,['#e2483d','#2f8fc4','#ffc23c','#3fa36a'][k]);
  }
  // plants and clutter along the wall
  for(let k=0;k<13;k++){const x=-15+k*2.45+rr(-.3,.3);S.add(cyl(.2,.15,.3,10),k%3?'#b5633c':'#e8e2d6',x,WH+.27,Zb-.13);S.add(lump(.26,1,.16,k),['#4e9a45','#65b04f','#7cc05a'][k%3],x,WH+.56,Zb-.13);if(k%2)for(let j=0;j<4;j++)S.add(sph(.05,6),['#ff7f9f','#ffd34f','#fff'][j%3],x+rr(-.2,.2),WH+.65+rr(-.1,.1),Zb+.02);}
  const F=new Bd();for(const[x,z,w,h]of[[-38,-60,14,16],[-18,-66,10,22],[6,-64,12,14],[24,-62,9,24],[42,-58,16,15]]){F.add(box(w,h,8,.1),'#3f406e',x,h/2,z,{g:.9});for(let i=0;i<w-2;i+=1.6)for(let j=2;j<h-1;j+=2)if(rr(0,1)>.45)F.add(box(.7,.9,.1,.02),'#ffd68a',x-w/2+1.3+i,j,z+4.02,{em:.8});}scene.add(F.mesh(VC,false));
  mask.needsUpdate=true;await rest();
  for(const b of[S,V]){const m=b.mesh(b===V?VD:VC);m.userData.dk=22;scene.add(m);b.a=null;}{const lm=NEON();lm.color.setScalar(1.9);const m=L.mesh(lm,false);m.userData.dk=22;m.receiveShadow=false;scene.add(m);}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),patch(new THREE.MeshLambertMaterial(),'gg'));m.receiveShadow=true;scene.add(m);}
  // warm pools of light over the pitch
  for(const x of q>1?[-10.5,-3.5,3.5,10.5]:[-8,0,8]){const p=new THREE.PointLight(Q0.pt,q>1?Q0.pi:Q0.pi*1.25,17,1.7);p.position.set(x,5.2,-HW+2.2);scene.add(p);}
  const skyU=makeSky(scene);
  crowd(scene,spots,q);mask.needsUpdate=true;
  const api={sun,mask,cheer:0,setTime(){U.uFr.value.set(60,170);U.uSat.value=1.12;sky(21,sun,hemi,scene);skyU.a.value.copy(palet(Q0.sky[0],.7));skyU.b.value.copy(palet(Q0.sky[1],.7));skyU.c.value.copy(palet(Q0.sky[2],.7));skyU.sc.value.set('#fff0c8');skyU.s.value.set(-.32,.30,-1);U.uFg.value.set(Q0.fog);sunDir.set(-.42,1,.62).normalize();sun.color.set(Q0.sun[0]);sun.intensity=Q0.sun[1];hemi.color.set(Q0.hemi[0]);hemi.groundColor.set(Q0.hemi[1]);hemi.intensity=Q0.hemi[2];U.uEx.value=1.05;U.uTi.value.set(Q0.tint);sun.position.copy(sunDir).multiplyScalar(46);U.uLt.value.set(sunDir.x,sunDir.z).normalize().negate();},
    update(T,dt){U.uT.value=T;U.uWd.value=.6;for(const f of anim)f(T,dt);api.cheer=Math.max(0,api.cheer-dt*.45);const w=.10*Math.max(0,Math.sin(T*.4));U.uCh.value+=(Math.min(1,Math.max(w,api.cheer))-U.uCh.value)*Math.min(1,dt*6);}};
  return api;
}
