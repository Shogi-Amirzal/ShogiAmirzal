// Ball, goal nets, dust, confetti, ball trail, markers.
import {THREE,VC,patch,clamp,lump,TAU} from './lib.js';
import {HL,GW,GH,BR} from './match.js';
import {canvas} from './world.js';

function ballTexture(){ // classic black and white panels, drawn on the sphere pixel by pixel
  const W=512,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),p=(1+Math.sqrt(5))/2,V=[];
  for(const a of[-1,1])for(const b of[-p,p])V.push([0,a,b],[a,b,0],[b,0,a]);const l=Math.hypot(1,p);V.forEach(v=>{for(let i=0;i<3;i++)v[i]/=l;});
  const F=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(d(V[i],V[j])>.4&&d(V[j],V[k])>.4&&d(V[i],V[k])>.4){const n=[0,1,2].map(q=>V[i][q]+V[j][q]+V[k][q]),m=Math.hypot(...n);F.push(n.map(q=>q/m));}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=(y+.5)/H*Math.PI,a=(x+.5)/W*TAU,d=[-Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)];let P1=-1,H1=-1,H2=-1;for(const v of V)P1=Math.max(P1,d[0]*v[0]+d[1]*v[1]+d[2]*v[2]);for(const f of F){const q=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];if(q>H1){H2=H1;H1=q;}else if(q>H2)H2=q;}
    const pen=P1-H1*1.0+.0,k=clamp((P1*1.0-H1*.985-.012)*90+.5,0,1),seam=clamp(1-(H1-H2)*75,0,1)*(1-k);const w=250-70*seam,o=(y*W+x)*4;im.data[o]=w*(1-k)+34*k;im.data[o+1]=w*(1-k)+30*k;im.data[o+2]=(w-6)*(1-k)+40*k;im.data[o+3]=255;}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}

export function createFX(scene,low){
  const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,28,20),patch(new THREE.MeshLambertMaterial({map:ballTexture()}),'chr'));ball.castShadow=true;scene.add(ball);
  // soft contact shadows
  const bt=canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(60,25,20,.75)');q.addColorStop(.5,'rgba(60,25,20,.38)');q.addColorStop(1,'rgba(60,25,20,0)');g.fillStyle=q;g.fillRect(0,0,64,64);});
  const blob=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),9);blob.frustumCulled=false;blob.renderOrder=1;scene.add(blob);
  // nets
  const nt=canvas(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();});nt.wrapS=nt.wrapT=THREE.RepeatWrapping;
  const nets=[-1,1].map(s=>{const p=[],u=[],t=[],D=1.35,hb=GH*.80,grid=(nx,ny,f,su,sv)=>{const o=p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...f(i/nx,j/ny));u.push(i/nx*su,j/ny*sv);}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i;t.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}};
    grid(18,8,(a,b)=>[s*(HL+D),b*hb,(a*2-1)*GW],GW*2*3.6,hb*3.6);grid(18,4,(a,b)=>[s*(HL+D*(1-b)),hb+(GH-hb)*b,(a*2-1)*GW],GW*2*3.6,D*3.6);for(const k of[-1,1])grid(5,8,(a,b)=>[s*(HL+D*a),b*(GH+(hb-GH)*a),k*GW],D*3.6,GH*3.6);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(t);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:nt,transparent:true,opacity:.85,color:'#fff6e4',side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=2;m.frustumCulled=false;scene.add(m);return{m,base:new Float32Array(p),s,t:9,amp:0,y:0,z:0};});
  const netStep=(n,dt)=>{if(n.t>1.6)return;n.t+=dt;const a=n.amp*Math.exp(-n.t*3.2)*Math.cos(n.t*15)*(n.t<.05?n.t/.05:1),P=n.m.geometry.attributes.position,B=n.base;for(let i=0;i<P.count;i++){const x=B[i*3],y=B[i*3+1],z=B[i*3+2],d2=(y-n.y)**2+(z-n.z)**2+(Math.abs(x)-HL-1.35)**2*.8;P.setXYZ(i,x+n.s*a*Math.exp(-d2*1.1)+(n.t<1.6?0:0),y+a*.18*Math.exp(-d2*.7),z);}P.needsUpdate=true;};
  // toy-like puffs and confetti
  const NP=low?90:170,NC=low?110:240,puff=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({emissive:'#ffffff',emissiveIntensity:.12}),NP),conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.17,.11),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),NC);
  const mk=(m,n)=>{m.frustumCulled=false;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);scene.add(m);const a=Array.from({length:n},()=>({l:0,L:1,p:[0,0,0],v:[0,0,0],s:1,r:0,g:0}));for(let i=0;i<n;i++)m.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));return a;};
  const A=mk(puff,NP),C=mk(conf,NC),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),col=new THREE.Color();let ia=0,ic=0;const R=(a,b)=>a+Math.random()*(b-a);
  const api={ball,
    puff(x,y,z,o={}){const n=o.n||1;for(let k=0;k<n;k++){const i=ia++%NP,q=A[i];q.L=q.l=R(.7,1.2)*(o.life||.5);q.p=[x+R(-.12,.12),y,z+R(-.12,.12)];const sp=o.sp??1;q.v=[(o.vx||0)+R(-sp,sp),R(.3,1)*(o.up??1),(o.vz||0)+R(-sp,sp)];q.s=R(.7,1.25)*(o.s||.14);q.g=o.g??-.4;q.grow=o.grow??1;puff.setColorAt(i,col.set(o.c||'#f3d9a8'));}puff.instanceColor.needsUpdate=true;},
    confetti(x,y,z,n,cs,o={}){for(let k=0;k<n;k++){const i=ic++%NC,q=C[i];q.L=q.l=R(2.2,4);q.p=[x+R(-1,1)*(o.w||.6),y+R(0,.5),z+R(-1,1)*(o.d||1.5)];q.v=[R(-1,1)*(o.sp||3)+(o.vx||0),R(2.5,1)*(o.up||2.4),R(-1,1)*(o.sp||3)];q.r=R(0,6);q.w=R(-9,9);conf.setColorAt(i,col.set(cs[k%cs.length]));}conf.instanceColor.needsUpdate=true;},
    net(s,z,y,v){const n=nets[s>0?1:0];n.t=0;n.amp=clamp(v*.045,.15,1.05);n.z=z;n.y=y;},
    blobs(list){list.forEach(([x,z,s,h],i)=>{const k=s*(1-clamp(h*.35,0,.7));blob.setMatrixAt(i,M.makeScale(k,1,k).setPosition(x,.022,z));});blob.instanceMatrix.needsUpdate=true;},
    trail:null,step(dt,cam){for(const n of nets)netStep(n,dt);
      A.forEach((q,i)=>{if(q.l<=0)return;q.l-=dt;const f=Math.pow(.08,dt);q.v[0]*=f;q.v[2]*=f;q.v[1]-=q.g*0+(q.g>0?q.g*dt:q.v[1]*dt*2.2);for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;const u=1-Math.max(0,q.l)/q.L,s=q.l<=0?0:q.s*(.5+q.grow*u*1.2)*Math.sqrt(1-u*u);puff.setMatrixAt(i,M.makeScale(s,s*.86,s).setPosition(q.p[0],Math.max(s*.5,q.p[1]),q.p[2]));});puff.instanceMatrix.needsUpdate=true;
      C.forEach((q,i)=>{if(q.l<=0)return;q.l-=dt;const f=Math.pow(.25,dt);q.v[0]*=f;q.v[2]*=f;q.v[1]=Math.max(-1.7,q.v[1]-7*dt);q.r+=q.w*dt;if(q.p[1]>.03)for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;const s=Math.min(1,q.l*2);conf.setMatrixAt(i,M.compose(V.set(q.p[0]+Math.sin(q.r*.5)*.1,Math.max(.03,q.p[1]),q.p[2]),q.p[1]>.03?Q.setFromEuler(E.set(q.r,q.r*.7,0)):Q.setFromEuler(E.set(-Math.PI/2,0,q.r)),S.set(s,s,s)));});conf.instanceMatrix.needsUpdate=true;
      trailStep(cam);}};
  // ribbon behind a hard shot
  const T=18,tp=new Float32Array(T*6),tc=new Float32Array(T*8),ti=[];for(let i=0;i<T-1;i++){const a=i*2;ti.push(a,a+1,a+2,a+1,a+3,a+2);}const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('color',new THREE.BufferAttribute(tc,4));tg.setIndex(ti);
  const tm=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));tm.frustumCulled=false;tm.renderOrder=4;scene.add(tm);const H=[],c1=new THREE.Color(),c2=new THREE.Color(),d=new THREE.Vector3(),e=new THREE.Vector3();
  let pw=0,wide=1;api.power=(k,a='#fff6d8',b='#ffcf6b',w=1)=>{pw=k;c1.set(a);c2.set(b);wide=w;};api.clearTrail=()=>{H.length=0;};
  function trailStep(cam){H.unshift(ball.position.clone());if(H.length>T)H.pop();tm.visible=pw>.02&&H.length>2;if(!tm.visible)return;for(let i=0;i<T;i++){const p=H[Math.min(i,H.length-1)],n=H[Math.min(i+1,H.length-1)];d.subVectors(p,n);if(d.lengthSq()<1e-8)d.set(1,0,0);e.subVectors(cam.position,p).cross(d).normalize().multiplyScalar(BR*wide*(1-i/T)*.95);tp.set([p.x+e.x,p.y+e.y,p.z+e.z,p.x-e.x,p.y-e.y,p.z-e.z],i*6);const u=i/T,a=pw*(1-u)**1.6*.8,c=c1.clone().lerp(c2,Math.min(1,u*1.6));tc.set([c.r,c.g,c.b,a,c.r,c.g,c.b,a],i*8);}tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true;}
  // ring under the controlled player: colour plus stamina
  api.ring=(color)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{c:{value:new THREE.Color(color)},s:{value:1},a:{value:1},dash:{value:0},t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform vec3 c;uniform float s,a,dash,t;void main(){float r=length(v),w=.055,k=smoothstep(w,w*.5,abs(r-.70)),g=atan(v.x,-v.y)/6.2832+.5;float on=step(g,s);vec3 q=mix(vec3(.15,.08,.05),c,on);float al=k*mix(.45,1.,on);if(dash>.5)al=k*step(.5,fract(g*8.+t*.6))*.85;al+=smoothstep(.72,.2,r)*.16*(1.-dash);float tip=smoothstep(.035,.0,abs(v.x)*.6+(v.y*-1.-.80)*.55)*step(.78,-v.y)*step(-v.y,.98)*0.;gl_FragColor=vec4(q,(al+tip)*a);\n#include <colorspace_fragment>\n}`}));m.position.y=.03;m.renderOrder=2;m.visible=false;scene.add(m);return m;};
  api.aim=(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.20,.29,28),new THREE.MeshBasicMaterial({color:'#ffe14a',transparent:true,depthTest:false,side:THREE.DoubleSide}));m.renderOrder=6;m.visible=false;scene.add(m);return m;})();
  return api;
}
