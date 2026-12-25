const L=await import('/games/tarkam/js/lib.js'),RG=await import('/games/tarkam/js/rig.js'),TM=await import('/games/tarkam/js/teams.js'),W=await import('/games/tarkam/js/world.js'),FX=await import('/games/tarkam/js/fx.js');
const{THREE,U}=L;const S=new THREE.Scene();const w=await W.buildWorld(S,2);w.setTime('siang');for(let i=0;i<30;i++)w.update(4+i*.05,.05);U.uDir.value=1;U.uCh.value=.75;
const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const cam=new THREE.PerspectiveCamera(38,1000/600,.1,600);cam.position.set(6.6,2.35,7.4);cam.lookAt(11.35,1.12,-.6);cam.updateProjectionMatrix();cam.updateMatrixWorld();
const Q=P9(THREE,R,S,cam);Q.bg('lap',-650,-360,2300,1320,.8);
const f=FX.createFX(S,false),ball=f.ball;ball.geometry.computeBoundingSphere();const br=ball.geometry.boundingSphere.radius;Q.only(true);
const N=24,T=2.6,dt=T/N,sub=6,A0=new THREE.Vector3(9.15,0,1.15),K0=new THREE.Vector3(13.35,0,.1);
const foot=new THREE.Vector3(9.62,br,1.02),V=THREE.Vector3;
const keep=RG.makePlayer(TM.TEAMS[1],TM.TEAMS[1].players[3],1,true);keep.root.position.copy(K0);keep.root.rotation.y=-Math.PI/2+.18;
const ko=t=>t>.42&&t<1.05?{act:'jumpsave',k:(t-.42)/.63,face:2}:t>=1.05&&t<1.5?{act:'hold',k:.5}:t>=1.5&&t<2.1?{act:'throw',k:(t-1.5)/.6}:{ready:1,speed:0};
const hand=()=>{keep.root.updateMatrixWorld(true);const a=keep.bones[4].localToWorld(new V(0,-.24,0)),b=keep.bones[6].localToWorld(new V(0,-.24,0));return[a.add(b).multiplyScalar(.5),b]};
const run=(c,o,i,rec)=>{for(let j=1;j<=sub;j++){const t=((i*dt+j*dt/sub)%T);c.bl=9;RG.animate(c,o(t),dt/sub);rec&&rec(t)}};
const H=[];const samp=t=>{const[m,b]=hand();H.push([t,m.clone(),b.clone()])};
S.add(keep.root);for(let q=0;q<2;q++)for(let i=0;i<N;i++)run(keep,ko,i);
const kp=Q.px(new V(K0.x,1.1,K0.z));const KR=[Math.round(kp[0]-125),Math.round(kp[1]-165),250,270];Q.grid('kiper',KR,1.15,N,6,i=>run(keep,ko,i,samp));S.remove(keep.root);
H.sort((a,b)=>a[0]-b[0]);const at=(t,k)=>H.reduce((a,b)=>Math.abs(b[0]-t)<Math.abs(a[0]-t)?b:a)[k];
const tc=.66,tl=1.76,te=2.36,pos=t=>{if(t<.2||t>=te)return foot.clone();if(t<tc){const u=(t-.2)/(tc-.2),p=foot.clone().lerp(at(tc,1),u);p.y+=.35*Math.sin(u*Math.PI);return p}if(t<tl){const p=(t>1.5?at(t,2):at(t,1)).clone();return p}const u=(t-tl)/(te-tl),p=at(tl,2).clone().lerp(foot,u);p.y+=.75*Math.sin(u*Math.PI);p.y=Math.max(br,p.y);return p};
const B=[];for(let i=0;i<=52;i++){const p=pos(i/52*T%T),a=Q.px(p),d=cam.position.distanceTo(p),r=br*300/Math.tan(19*Math.PI/180)/d,g=Q.px(new V(p.x,0,p.z));B.push([a[0],a[1],r*2,g[1]].map(x=>+x.toFixed(1)))}
const so=t=>t<.8?{act:'shoot',k:t/.8,face:3}:t>2.2&&t<2.55?{act:'pass',k:(t-2.2)/.7}:{ready:1,speed:0};
const ap=Q.px(new V(A0.x,.95,A0.z)),AR=[Math.round(ap[0]-165),Math.round(ap[1]-190),330,330];
for(const[t,i,n]of[[0,0,'ucok'],[1,1,'sari'],[2,1,'putri'],[3,0,'jago']]){const c=RG.makePlayer(TM.TEAMS[t],TM.TEAMS[t].players[i],[10,9,7,8][t],false);c.root.position.copy(A0);c.root.rotation.y=Math.PI/2+.12;S.add(c.root);for(let q=0;q<2;q++)for(let k=0;k<N;k++)run(c,so,k);Q.grid('s-'+n,AR,.95,N,6,k=>run(c,so,k));S.remove(c.root)}
Q.O.info=[JSON.stringify({KR,AR,B}),0];return JSON.stringify(Q.O)
