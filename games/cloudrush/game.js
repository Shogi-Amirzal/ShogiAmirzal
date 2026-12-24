/* Cloud Rush! — balapan kart memakai hero Cloud Hop! */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},T3=THREE,V3=T3.Vector3,PI=Math.PI,TAU=PI*2;
function C(h){return new T3.Color(h).convertSRGBToLinear()}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,t){return a+(b-a)*t}
function angDiff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}

/* ---------- hero ---------- */
/* spd, acc, hnd: 1..5 */
var CH=[
 {n:'Brave Lion',f:'king',k:'lion',col:'#f2b544',s:4,a:3,h:3},
 {n:'Baby Dragon',f:'dragon',k:'dragon',col:'#f26a2e',s:4,a:4,h:2},
 {n:'Tiny Whale',f:'whale',k:'whale',col:'#3cc9c0',s:3,a:3,h:4},
 {n:'Snow Wolf',f:'wolf',k:'wolf',col:'#6f97e6',s:3,a:4,h:3},
 {n:'Polar Bear',f:'bear',k:'bear',col:'#cfdcff',s:5,a:2,h:3},
 {n:'Elephant',f:'elephant',k:'elephant',col:'#9198c4',s:5,a:3,h:2},
 {n:'Turbo Turtle',f:'turtle',k:'turtle',col:'#56c24a',s:2,a:5,h:3},
 {n:'Night Owl',f:'owl',k:'owl',col:'#7a63d6',s:3,a:2,h:5}];
var ITEMS={boost:'🚀',triple:'⚡',fire:'🔥',trap:'🍄',shield:'🛡️',storm:'⛈️'};
var LAPS=3,NRACE=6,HALF=7,EDGE=10;

/* ---------- renderer ---------- */
var canvas=$('gl'),renderer=new T3.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
renderer.outputEncoding=T3.sRGBEncoding;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=.93;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFSoftShadowMap;
var scene=new T3.Scene(),cam=new T3.PerspectiveCamera(68,1,.5,1400);
scene.fog=new T3.Fog(C('#a9dbff'),190,760);
scene.add(new T3.HemisphereLight(C('#dcefff'),C('#6f8a4a'),.62));
var sun=new T3.DirectionalLight(C('#fff0c8'),2.3),sunOff=new V3(30,48,-22);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;
(function(){var s=sun.shadow.camera;s.left=-34;s.right=34;s.top=34;s.bottom=-34;s.near=10;s.far=140})();
scene.add(sun,sun.target);
function resize(){var w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();

/* langit gradasi */
(function(){var g=new T3.SphereGeometry(900,32,16),p=g.attributes.position,col=[],a=C('#1560d8'),b=C('#62b8ff'),c=C('#dff4ff'),t=new T3.Color();
 for(var i=0;i<p.count;i++){var y=p.getY(i)/900;if(y>.12)t.copy(b).lerp(a,clamp((y-.12)/.55,0,1));else t.copy(c).lerp(b,clamp((y+.05)/.17,0,1));col.push(t.r,t.g,t.b)}
 g.setAttribute('color',new T3.Float32BufferAttribute(col,3));
 var m=new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true,side:T3.BackSide,fog:false,depthWrite:false}));m.renderOrder=-1;scene.add(m);scene.userData.sky=m})();

/* ---------- sirkuit ---------- */
var CTRL=[[0,0,0],[0,0,60],[25,0,110],[80,2,130],[130,6,105],[135,10,55],[100,12,30],[105,14,-20],[150,14,-60],[135,16,-120],[75,18,-140],[30,14,-110],[20,8,-70],[0,2,-55]];
var curve=new T3.CatmullRomCurve3(CTRL.map(function(p){return new V3(p[0]*1.35,p[1],p[2]*1.35)}),true,'centripetal');
var LEN=curve.getLength(),N=Math.round(LEN/1.25),DS=LEN/N,TR=[];
for(var i=0;i<N;i++){var u=i/N,p=curve.getPointAt(u),tg=curve.getTangentAt(u),h=Math.atan2(tg.x,tg.z);TR.push({x:p.x,y:p.y,z:p.z,h:h,rx:-Math.cos(h),rz:Math.sin(h),slope:tg.y})}
function idx(i){return((i%N)+N)%N}
function at(s,d,out){var f=((s%LEN)+LEN)%LEN/DS,i=Math.floor(f),t=f-i,a=TR[idx(i)],b=TR[idx(i+1)];
 out=out||{};out.x=lerp(a.x,b.x,t)+a.rx*d;out.z=lerp(a.z,b.z,t)+a.rz*d;out.y=lerp(a.y,b.y,t);out.h=a.h+angDiff(b.h,a.h)*t;return out}
/* posisi dunia -> (s, d) dicari di sekitar indeks terakhir */
function locate(k){var best=k.i,bd=1e12;for(var j=-8;j<=8;j++){var i=idx(k.i+j),q=TR[i],dx=k.x-q.x,dz=k.z-q.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i}}
 var q=TR[best],fx=Math.sin(q.h),fz=Math.cos(q.h),dx=k.x-q.x,dz=k.z-q.z,along=dx*fx+dz*fz;
 k.i=best;k.d=dx*q.rx+dz*q.rz;var s=(best*DS+along+LEN)%LEN,ds=s-k.s;if(ds>LEN/2){ds-=LEN;k.lapN--}else if(ds<-LEN/2){ds+=LEN;k.lapN++}k.s=s;k.prog=k.lapN*LEN+s}
var GAP=[.735*LEN,.735*LEN+11],RAMPS=[.21*LEN,.57*LEN];
function inGap(s){return s>GAP[0]&&s<GAP[1]}
function groundY(s){return at(s,0).y}
function zoneOf(s){var u=s/LEN;return u<.3?0:u<.63?1:u<.92?2:0}
var ZC=[{road:'#e2a564',grass:'#48b82c',rock:'#96552f'},{road:'#cf9fb0',grass:'#3fae8a',rock:'#6e4a78'},{road:'#b9c4e6',grass:'#f4f7ff',rock:'#8a86ad'}];

function std(c,o){var m=new T3.MeshStandardMaterial(Object.assign({color:C(c),roughness:.85,metalness:0},o||{}));return m}
function ribbon(off,colorFn,opt){var pos=[],col=[],ind=[],uv=[],n=off.length;
 for(var i=0;i<=N;i++){var q=TR[i%N],s=(i%N)*DS;for(var j=0;j<n;j++){var o=off[j](i%N),c=colorFn(i,j,s);pos.push(q.x+q.rx*o[0],q.y+o[1],q.z+q.rz*o[0]);col.push(c.r,c.g,c.b);uv.push(j/(n-1)*3,i*DS/5)}}
 for(i=0;i<N;i++){if(inGap(i*DS+DS/2)||(opt&&opt.only&&!opt.only(i*DS+DS/2)))continue;for(j=0;j<n-1;j++){var a=i*n+j,b=a+n;ind.push(a,a+1,b,a+1,b+1,b)}}
 var g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(ind);
 var flat=g.toNonIndexed();flat.computeVertexNormals();
 var m=new T3.Mesh(flat,new T3.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T3.DoubleSide,map:(opt&&opt.map)||null,flatShading:!!(opt&&opt.flat)}));m.receiveShadow=true;scene.add(m);return m}
function f(d,y){return function(){return[d,y]}}
var cc={};function cz(h){return cc[h]||(cc[h]=C(h))}
var cobble=(function(){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');x.fillStyle='#7d5a45';x.fillRect(0,0,256,256);
 var tone=['#d9a76c','#cc975f','#e2b478','#c48a58','#d6a066'];for(var r=0;r<6;r++)for(var k=-1;k<5;k++){var w=64,h=256/6,px=k*w+(r%2)*32,py=r*h;x.fillStyle=tone[Math.floor(rnd()*5)];var q=12;x.beginPath();x.moveTo(px+q,py+3);x.arcTo(px+w-3,py+3,px+w-3,py+h-3,q);x.arcTo(px+w-3,py+h-3,px+3,py+h-3,q);x.arcTo(px+3,py+h-3,px+3,py+3,q);x.arcTo(px+3,py+3,px+w-3,py+3,q);x.fill();x.fillStyle='#ffffff38';x.fillRect(px+10,py+6,w-24,4)}
 var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t})();
var white=C('#ffffff'),isV=function(s){return zoneOf(s)===0};
ribbon([f(-HALF,.02),f(HALF,.02)],function(){return white},{map:cobble,only:isV});
ribbon([f(-HALF,.02),f(HALF,.02)],function(i,j,s){var c=cz(ZC[zoneOf(s)].road).clone();if(Math.floor(i/5)%2)c.multiplyScalar(.9);return c},{only:function(s){return!isV(s)}});
[-1,1].forEach(function(sd){
 ribbon([f(sd*HALF,.05),f(sd*(HALF+1),.09)],function(i){return Math.floor(i/3)%2?cz('#e8192c'):cz('#ffffff')});
 ribbon([f(sd*(HALF+1),0),f(sd*(EDGE+.8),0)],function(i,j,s){return cz(ZC[zoneOf(s)].grass)});
 ribbon([f(sd*(EDGE+.8),0),function(i){return[sd*(8+Math.sin(i*.7)*.9),-3.5-Math.abs(Math.sin(i*.31))*2]},function(i){return[0,-7-Math.abs(Math.sin(i*.17))*5]}],function(i,j,s){var z=ZC[zoneOf(s)];return j===0?cz(z.grass):cz(z.rock)},{flat:true});
 ribbon([f(sd*EDGE,1.05),f(sd*EDGE,1.35)],function(i,j,s){return cz(zoneOf(s)===2?'#8ea2ff':'#ffffff')});
});
/* garis tengah & tiang pagar */
var dummy=new T3.Object3D();
function inst(geo,mat,list,shadow){var m=new T3.InstancedMesh(geo,mat,list.length);list.forEach(function(q,i){dummy.position.set(q[0],q[1],q[2]);dummy.rotation.set(0,q[3]||0,0);var s=q[4]||1;dummy.scale.set(s,q[5]||s,s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.castShadow=!!shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m}
var posts=[],dashes=[];for(i=0;i<N;i+=4){if(inGap(i*DS))continue;var q=TR[i];posts.push([q.x+q.rx*EDGE,q.y+.65,q.z+q.rz*EDGE,q.h],[q.x-q.rx*EDGE,q.y+.65,q.z-q.rz*EDGE,q.h])}
for(i=0;i<N;i+=8){if(inGap(i*DS)||zoneOf(i*DS)===0)continue;q=TR[i];dashes.push([q.x,q.y+.05,q.z,q.h])}
inst(new T3.BoxGeometry(.35,1.4,.35),std('#b9815a'),posts,true);
inst(new T3.BoxGeometry(.3,.02,3.2),std('#fff6dc'),dashes);

/* boost pad, ramp */
function arrowTex(bg,fg){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,128,128);x.strokeStyle=fg;x.lineWidth=18;x.lineJoin='round';[30,78].forEach(function(y){x.beginPath();x.moveTo(20,y+34);x.lineTo(64,y);x.lineTo(108,y+34);x.stroke()});var t=new T3.CanvasTexture(c);t.wrapT=t.wrapS=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;return t}
var padT=arrowTex('#ff8a1f','#fff3b0'),PADS=[[.085,0],[.34,-3.5],[.47,3],[.66,0],[.715,0],[.87,-3]].map(function(a){return{s:a[0]*LEN,d:a[1]}});
function flatQuad(s,d,w,l,lift,mat){var a=at(s-l/2,d),b=at(s+l/2,d),r=TR[idx(Math.round(s/DS))],g=new T3.BufferGeometry(),hw=w/2;
 g.setAttribute('position',new T3.Float32BufferAttribute([a.x-r.rx*hw,a.y+.1,a.z-r.rz*hw,a.x+r.rx*hw,a.y+.1,a.z+r.rz*hw,b.x-r.rx*hw,b.y+lift,b.z-r.rz*hw,b.x+r.rx*hw,b.y+lift,b.z+r.rz*hw],3));
 g.setAttribute('uv',new T3.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();var m=new T3.Mesh(g,mat);scene.add(m);return m}
var padM=new T3.MeshBasicMaterial({map:padT,side:T3.DoubleSide,toneMapped:false});
PADS.forEach(function(p){flatQuad(p.s,p.d,4.4,6,.12,padM)});
var rampM=new T3.MeshStandardMaterial({map:arrowTex('#7a54d8','#ffe27a'),side:T3.DoubleSide,roughness:.6});
RAMPS.concat([GAP[0]-2.6]).forEach(function(s){flatQuad(s,0,HALF*2,5,1.5,rampM)});

/* ---------- dekorasi ---------- */
function place(z,n,dmin,dmax,fn){var tries=0,done=0;while(done<n&&tries++<n*30){var s=rnd()*LEN;if(zoneOf(s)!==z||inGap(s))continue;var side=rnd()<.5?-1:1,d=side*lerp(dmin,dmax,rnd()),p=at(s,d),ok=true;
 for(var i=0;i<N;i+=5){var q=TR[i],dx=p.x-q.x,dz=p.z-q.z;if(dx*dx+dz*dz<(dmin-.3)*(dmin-.3)){ok=false;break}}if(ok){fn(p,s);done++}}}
var sph=new T3.IcosahedronGeometry(1,1),cone=new T3.ConeGeometry(1,1,7),cyl=new T3.CylinderGeometry(1,1,1,8),box=new T3.BoxGeometry(1,1,1);
function mesh(g,m,x,y,z,sx,sy,sz,par){var o=new T3.Mesh(g,m);o.position.set(x,y,z);if(sx!==undefined)o.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);o.castShadow=true;o.receiveShadow=true;(par||scene).add(o);return o}
/* pulau kecil tempat dekorasi di luar lintasan */
var islGrass=[[],[],[]],islRock=[[],[],[]];
function islet(p,z,r){if(Math.abs(r)>0){islGrass[z].push([p.x,p.y-.55,p.z,0,r,1]);islRock[z].push([p.x,p.y-1-r*.9,p.z,0,r*.95,r*1.8])}}
var trunks=[],leaves=[],pines=[],snowcaps=[],stems=[],caps=[[],[],[]];
place(0,48,13,30,function(p){var s=.8+rnd()*.7;islet(p,0,2.4*s);trunks.push([p.x,p.y+1*s,p.z,0,.35*s,2*s]);leaves.push([p.x,p.y+3*s,p.z,rnd()*6,1.7*s])});
place(1,46,13,30,function(p){var s=.8+rnd()*1.5;islet(p,1,2*s);stems.push([p.x,p.y+1.3*s,p.z,0,.55*s,2.6*s]);caps[Math.floor(rnd()*3)].push([p.x,p.y+2.7*s,p.z,0,1.9*s,1.2*s])});
place(2,55,13,32,function(p){var s=.8+rnd()*1.1;islet(p,2,2.2*s);pines.push([p.x,p.y+2.2*s,p.z,0,1.7*s,4.4*s]);snowcaps.push([p.x,p.y+3.6*s,p.z,0,.85*s,1.9*s])});
for(var z=0;z<3;z++){inst(new T3.CylinderGeometry(1,.9,1,9),std(ZC[z].grass),islGrass[z]);var rg=new T3.ConeGeometry(1,1,9);rg.rotateX(PI);inst(rg,std(ZC[z].rock,{flatShading:true}),islRock[z])}
inst(cyl,std('#8a5a34'),trunks,true);inst(sph,std('#3fae5a',{flatShading:true}),leaves,true);
inst(cyl,std('#fff1dc'),stems,true);
var capG=new T3.SphereGeometry(1,14,8,0,TAU,0,PI/2);['#ef476f','#ff9f43','#9b5de5'].forEach(function(c,i){inst(capG,std(c,{emissive:C(c).multiplyScalar(.18)}),caps[i],true)});
inst(cone,std('#2f7d74',{flatShading:true}),pines,true);inst(cone,std('#ffffff'),snowcaps);
var spinners=[];
place(0,7,16,28,function(p){islet(p,0,4.5);var g=new T3.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+PI/2;scene.add(g);
 mesh(new T3.CylinderGeometry(1.2,1.9,7,8),std('#f6e2bd'),0,3.5,0,1,1,1,g);mesh(cone,std('#d4543c'),0,8,0,1.7,2.2,1.7,g);
 var bl=new T3.Group();bl.position.set(0,6.4,1.8);g.add(bl);for(var i=0;i<4;i++){var a=new T3.Group();a.rotation.z=i*PI/2;bl.add(a);mesh(box,std('#fff7e6'),0,2.3,0,1,3.8,.15,a)}spinners.push(bl)});
place(0,10,14,26,function(p){islet(p,0,3.2);var g=new T3.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;scene.add(g);mesh(box,std('#ffe8c2'),0,1.3,0,3,2.6,3,g);var r=mesh(cone,std(rnd()<.5?'#e0703c':'#4d7fd1'),0,3.6,0,2.7,2,2.7,g);r.rotation.y=PI/4;mesh(box,std('#8a5a34'),0,.8,1.52,.8,1.6,.1,g)});
place(2,10,13,20,function(p){var g=new T3.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;scene.add(g);islet(p,2,2);[[0,.8,0,1],[0,2.1,0,.72],[0,3.1,0,.5]].forEach(function(a){mesh(sph,std('#ffffff'),a[0],a[1],a[2],a[3],a[3],a[3],g)});mesh(cone,std('#ff8a1f'),0,3.1,.7,.14,.5,.14,g).rotation.x=PI/2});
place(1,14,11.5,15,function(p){var m=mesh(new T3.OctahedronGeometry(1),std('#9ff3ff',{emissive:C('#3bc8ff'),emissiveIntensity:.8,roughness:.3}),p.x,p.y+1.6,p.z,.6,1.5,.6);spinners.push({crystal:m})});
/* balon udara, awan */
var balloons=[];[['#ef476f',.1,48],['#ffd166',.3,-55],['#06d6a0',.52,50],['#118ab2',.7,-46],['#9b5de5',.9,55]].forEach(function(a){var p=at(a[1]*LEN,a[2]),g=new T3.Group();g.position.set(p.x,p.y+14,p.z);scene.add(g);
 mesh(new T3.SphereGeometry(5,20,14),std(a[0]),0,6,0,1,1.18,1,g);mesh(new T3.TorusGeometry(4.9,.35,8,32),std('#fff7e6'),0,6,0,1,1,1,g).rotation.x=PI/2;mesh(box,std('#8a5a34'),0,-1.6,0,2.2,1.8,2.2,g);g.userData.y=g.position.y;balloons.push(g)});
var cl=[];for(i=0;i<170;i++){var cx=rnd()*560-180,cz2=rnd()*560-260;for(var j=0;j<3;j++)cl.push([cx+rnd()*18-9,-34+rnd()*5,cz2+rnd()*18-9,0,7+rnd()*9,4+rnd()*3])}
inst(sph,new T3.MeshStandardMaterial({color:C('#ffffff'),emissive:C('#8fbbe8'),emissiveIntensity:.32,roughness:1,flatShading:true}),cl);
/* gapura start */
(function(){var p=at(0,0),g=new T3.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;scene.add(g);
 [-1,1].forEach(function(s){mesh(cyl,std('#fff7e6'),s*(EDGE-.3),4.5,0,.6,9,.6,g);mesh(sph,std('#ff5d8f'),s*(EDGE-.3),10,0,1.3,1.3,1.3,g)});
 var c=document.createElement('canvas');c.width=1024;c.height=128;var x=c.getContext('2d');x.fillStyle='#3a2a78';x.fillRect(0,0,1024,128);for(var i=0;i<64;i++)for(var j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#222';x.fillRect(i*16,j*16,16,16);x.fillRect(i*16,96+j*16,16,16)}
 x.fillStyle='#ffd166';x.font='italic 800 66px "Baloo 2",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('CLOUD RUSH!',512,66);var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;
 var m=new T3.MeshBasicMaterial({map:t,toneMapped:false});var b=new T3.Mesh(new T3.PlaneGeometry(EDGE*2,2.5),m);b.position.set(0,8,-.05);b.rotation.y=PI;g.add(b);var b2=b.clone();b2.rotation.y=0;b2.position.z=.05;g.add(b2);
 var cv=document.createElement('canvas');cv.width=112;cv.height=16;var y=cv.getContext('2d');for(i=0;i<14;i++)for(j=0;j<2;j++){y.fillStyle=(i+j)%2?'#fff':'#222';y.fillRect(i*8,j*8,8,8)}var t2=new T3.CanvasTexture(cv);t2.magFilter=T3.NearestFilter;t2.encoding=T3.sRGBEncoding;
 var ln=new T3.Mesh(new T3.PlaneGeometry(HALF*2,2),new T3.MeshBasicMaterial({map:t2}));ln.rotation.x=-PI/2;ln.position.y=.08;g.add(ln)})();

/* ===== Windmill Village: landmark dan keramaian ===== */
function groupAt(s,d,y){var p=at(s,d),g=new T3.Group();g.position.set(p.x,p.y+(y||0),p.z);g.rotation.y=p.h;scene.add(g);return g}
function clear(x,z,r){for(var i=0;i<N;i+=4){var q=TR[i],dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz<r*r)return false}return true}
/* kincir raksasa */
[[.155,1],[.975,-1]].forEach(function(a,n){var d=34;var p=at(a[0]*LEN,a[1]*d);while(!clear(p.x,p.z,26)&&d<80){d+=4;p=at(a[0]*LEN,a[1]*d)}
 var g=new T3.Group();g.position.set(p.x,p.y-1,p.z);var q=at(a[0]*LEN-45,0);g.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);var sc=n?.7:1;g.scale.setScalar(sc);scene.add(g);
 mesh(new T3.CylinderGeometry(13,12,2,14),std('#48b82c'),0,0,0,1,1,1,g);var rg=new T3.ConeGeometry(12,22,14);rg.rotateX(PI);mesh(rg,std('#96552f',{flatShading:true}),0,-12,0,1,1,1,g);
 mesh(new T3.CylinderGeometry(3.6,6,22,10),std('#fff0d2',{flatShading:true}),0,12,0,1,1,1,g);mesh(new T3.CylinderGeometry(4.4,4.4,.9,10),std('#a5673a'),0,13,0,1,1,1,g);
 mesh(new T3.ConeGeometry(5,8,10),std('#e23b2e'),0,27,0,1,1,1,g);[4,9,17].forEach(function(y){mesh(box,std('#5b3b8a'),0,y,6-y*.108,1.5,2.2,.6,g)});
 var bl=new T3.Group();bl.position.set(0,21,5.4);g.add(bl);mesh(sph,std('#ffd166'),0,0,0,1.3,1.3,1.3,bl);for(var i=0;i<4;i++){var arm=new T3.Group();arm.rotation.z=i*PI/2;bl.add(arm);mesh(box,std('#8a5a34'),0,7.5,0,.6,15,.4,arm);for(var j=0;j<5;j++)mesh(box,std(j%2?'#ff5d6c':'#ffffff'),2,4+j*2.3,-.1,3.4,2.1,.2,arm)}spinners.push(bl)});
/* terowongan lengkung batu */
[.232,.248,.264].forEach(function(u,n){var g=groupAt(u*LEN,0),R0=EDGE+1.6;for(var i=0;i<=16;i++){var a=i/16*PI,m=mesh(box,std((i+n)%2?'#d9c3a5':'#b9a084',{flatShading:true}),Math.cos(a)*R0,Math.sin(a)*R0*.82,0,2.7,1.9,2.6,g);m.rotation.z=Math.atan2(Math.cos(a)*.82,-Math.sin(a))}
 if(n===1){mesh(box,std('#e23b2e'),0,R0*.82+2,0,6,2,.8,g);mesh(sph,std('#ffd166',{emissive:C('#ffb300'),emissiveIntensity:.8}),0,R0*.82-1.6,0,.7,.7,.7,g)}});
/* umbul-umbul melintang */
var flagG=new T3.BufferGeometry();flagG.setAttribute('position',new T3.Float32BufferAttribute([-.55,0,0,.55,0,0,0,-1.2,0],3));flagG.computeVertexNormals();
var flagM=['#ff4d5e','#ffd166','#33c6ff','#7be04a','#c86bff'].map(function(c){return new T3.MeshBasicMaterial({color:C(c),side:T3.DoubleSide})});
[.035,.06,.11,.19,.945,.985].forEach(function(u){var g=groupAt(u*LEN,0);[-1,1].forEach(function(sd){mesh(cyl,std('#ffffff'),sd*EDGE,4.2,0,.22,8.4,.22,g);mesh(sph,std('#ffd166'),sd*EDGE,8.6,0,.45,.45,.45,g)});
 for(var i=1;i<18;i++){var x=-EDGE+i/18*EDGE*2,m=new T3.Mesh(flagG,flagM[i%5]);m.position.set(x,8.2-Math.sin(i/18*PI)*1.5,0);g.add(m)}});
/* tribun penonton */
var fans=[];[[.012,-1],[.012,1],[.955,1],[.075,-1]].forEach(function(a){var g=groupAt(a[0]*LEN,a[1]*(EDGE+8));g.rotation.y+=a[1]>0?-PI/2:PI/2;
 for(var r=0;r<3;r++){mesh(box,std(r%2?'#c98f5a':'#a9703d'),0,r*.9,-r*1.5,13,1,1.5,g);for(var i=0;i<11;i++){g.updateMatrixWorld();var v=new V3(-5.8+i*1.16+rnd()*.2,r*.9+1.1,-r*1.5).applyMatrix4(g.matrixWorld);fans.push([v.x,v.y,v.z,rnd()*6,Math.floor(rnd()*5)])}}
 mesh(box,std('#ff5a46',{emissive:C('#8a1a10'),emissiveIntensity:.6}),0,5.4,-3.6,14,.35,3.4,g).rotation.x=.18;[-6.7,6.7].forEach(function(x){mesh(cyl,std('#ffffff'),x,2.6,-4.2,.18,5.6,.18,g)});mesh(box,std('#8a5a34'),0,-1.4,-1.5,14,1.8,5.4,g)});
var fanB=inst(new T3.CylinderGeometry(.22,.42,.9,8),std('#ffffff'),fans.map(function(q){return[q[0],q[1],q[2]]})),fanH=inst(sph,std('#ffd9b0',{emissive:C('#ffb98a'),emissiveIntensity:.35}),fans.map(function(q){return[q[0],q[1]+.75,q[2],0,.36]}));
var fanC=['#ff4d5e','#ffd166','#33c6ff','#7be04a','#c86bff'];fans.forEach(function(q,i){fanB.setColorAt(i,C(fanC[q[4]]))});
function cheer(t){for(var i=0;i<fans.length;i++){var q=fans[i],h=Math.max(0,Math.sin(t*6+q[3]))*.35;dummy.rotation.set(0,0,0);dummy.position.set(q[0],q[1]+h,q[2]);dummy.scale.set(1,1,1);dummy.updateMatrix();fanB.setMatrixAt(i,dummy.matrix);dummy.position.y+=.75;dummy.scale.setScalar(.36);dummy.updateMatrix();fanH.setMatrixAt(i,dummy.matrix)}fanB.instanceMatrix.needsUpdate=fanH.instanceMatrix.needsUpdate=true}
/* air terjun di tepi pulau */
var fallT=(function(){var c=document.createElement('canvas');c.width=64;c.height=256;var x=c.getContext('2d');x.fillStyle='#35b5f5';x.fillRect(0,0,64,256);for(var i=0;i<70;i++){x.fillStyle=rnd()<.5?'#ffffffcc':'#a8e6ff';x.fillRect(rnd()*64,rnd()*256,2+rnd()*4,14+rnd()*40)}var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;return t})();
var fallM=new T3.MeshBasicMaterial({map:fallT,transparent:true,opacity:.9,side:T3.DoubleSide});
[[.05,1],[.095,-1],[.135,1],[.2,-1],[.29,1],[.935,-1]].forEach(function(a){var g=groupAt(a[0]*LEN,a[1]*(EDGE+1.2));var w=new T3.Mesh(new T3.PlaneGeometry(5,30),fallM);w.rotation.y=PI/2;w.position.set(0,-15.2,0);g.add(w);
 mesh(box,std('#35b5f5',{roughness:.2}),-a[1]*.5,-.12,0,1.6,.3,5,g);for(var i=0;i<5;i++)mesh(sph,std('#ffffff',{emissive:C('#9fdcff'),emissiveIntensity:.5}),rnd()-.5,-29-rnd()*2,rnd()*5-2.5,1.6,1,1.6,g);[-3,3].forEach(function(z){mesh(sph,std('#9b948a',{flatShading:true}),0,.2,z,1.1,.9,1.1,g)})});
/* bunga, jerami, lampu */
var blooms=[[],[],[],[]],bales=[],lamps=[],bulbs=[];
for(var bi=0;bi<900;bi++){var bs=rnd()*LEN;if(zoneOf(bs)!==0)continue;var bd=(rnd()<.5?-1:1)*(8.5+rnd()*1.1),bp=at(bs,bd);blooms[bi%4].push([bp.x,bp.y+.22,bp.z,0,.14+rnd()*.14])}
['#ff4d8d','#ffe14d','#ffffff','#b56bff'].forEach(function(c,i){inst(sph,std(c,{emissive:C(c).multiplyScalar(.25)}),blooms[i])});
[.08,.1,.17,.215,.285].forEach(function(u,n){for(var i=0;i<3;i++){var sd=n%2?1:-1,p=at(u*LEN+i*2.3,sd*(EDGE-.9));bales.push([p.x,p.y+.65,p.z,p.h])}});
var baleG=new T3.CylinderGeometry(.75,.75,1.5,12);baleG.rotateX(PI/2);inst(baleG,std('#f2c14e',{flatShading:true}),bales,true);
for(var li=0;li<N;li+=18){if(zoneOf(li*DS)!==0)continue;var sd=li%36?1:-1,lp=at(li*DS,sd*(EDGE+.6));lamps.push([lp.x,lp.y+2.2,lp.z]);bulbs.push([lp.x,lp.y+4.6,lp.z,0,.42])}
inst(new T3.CylinderGeometry(.14,.22,4.4,8),std('#3d3470'),lamps,true);inst(sph,std('#fff3b0',{emissive:C('#ffc53d'),emissiveIntensity:1}),bulbs);

/* kotak item & kristal */
var boxes=[],gems=[];
var qtex=(function(){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'#ff7ac6');g.addColorStop(.5,'#ffd166');g.addColorStop(1,'#5ce1e6');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='#fff';x.font='800 92px system-ui';x.textAlign='center';x.textBaseline='middle';x.strokeStyle='#4a2d8a';x.lineWidth=10;x.strokeText('?',64,70);x.fillText('?',64,70);var t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t})();
var boxM=new T3.MeshBasicMaterial({map:qtex,transparent:true,opacity:.92,toneMapped:false});
[.14,.4,.6,.82].forEach(function(u){[-4.6,-1.55,1.55,4.6].forEach(function(d){var p=at(u*LEN,d),m=new T3.Mesh(new T3.BoxGeometry(1.5,1.5,1.5),boxM);m.position.set(p.x,p.y+1.3,p.z);scene.add(m);boxes.push({m:m,t:0})})});
var gemG=new T3.OctahedronGeometry(.55),gemM=std('#8df7ff',{emissive:C('#2ec4ff'),emissiveIntensity:.9,roughness:.25});
[[.05,0],[.18,-3],[.27,3],[.44,0],[.52,-3],[.69,3],[.78,0],[.93,-2]].forEach(function(a){for(var k=0;k<4;k++){var p=at(a[0]*LEN+k*4,a[1]),m=new T3.Mesh(gemG,gemM);m.position.set(p.x,p.y+1,p.z);scene.add(m);gems.push({m:m,t:0})}});

/* ---------- partikel ---------- */
var PN=420,parts=[],pG=new T3.IcosahedronGeometry(1,0),pM=new T3.MeshBasicMaterial({toneMapped:false}),pMesh=new T3.InstancedMesh(pG,pM,PN),pNext=0;
pMesh.frustumCulled=false;for(i=0;i<PN;i++){parts.push({l:0});dummy.scale.set(0,0,0);dummy.updateMatrix();pMesh.setMatrixAt(i,dummy.matrix);pMesh.setColorAt(i,C('#ffffff'))}scene.add(pMesh);
function emit(x,y,z,col,n,spread,size,life,grav){for(var i=0;i<n;i++){var p=parts[pNext];p.x=x;p.y=y;p.z=z;p.vx=(Math.random()-.5)*spread;p.vy=Math.random()*spread*.6;p.vz=(Math.random()-.5)*spread;p.l=p.m=life*(.6+Math.random()*.6);p.s=size;p.g=grav===undefined?14:grav;pMesh.setColorAt(pNext,cz(col));pNext=(pNext+1)%PN}pMesh.instanceColor.needsUpdate=true}
function stepParts(dt){for(var i=0;i<PN;i++){var p=parts[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.l*9,p.l*7,0);var s=p.l>0?p.s*(p.l/p.m):0;dummy.scale.set(s,s,s);dummy.updateMatrix();pMesh.setMatrixAt(i,dummy.matrix)}pMesh.instanceMatrix.needsUpdate=true}

/* ---------- suara (WebAudio, tanpa file) ---------- */
var AU={c:null,mute:false,init:function(){if(this.c){this.c.resume();return}var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var c=this.c=new A();this.out=c.createGain();this.out.gain.value=.5;this.out.connect(c.destination);
  this.eng=c.createOscillator();this.eng.type='sawtooth';var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;this.eg=c.createGain();this.eg.gain.value=0;this.eng.connect(lp);lp.connect(this.eg);this.eg.connect(this.out);this.eng.start()},
 tone:function(f,d,type,v,to,when){var c=this.c;if(!c)return;var t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+d)},
 engine:function(v,on){if(!this.c)return;this.eng.frequency.setTargetAtTime(48+v*3.1,this.c.currentTime,.06);this.eg.gain.setTargetAtTime(on?.07:0,this.c.currentTime,.1)},
 boost:function(){this.tone(220,.5,'sawtooth',.18,900)},item:function(){this.tone(660,.1);this.tone(990,.14,'square',.12,0,.09)},gem:function(){this.tone(1320,.12,'sine',.2,1980)},hit:function(){this.tone(300,.5,'square',.22,60)},beep:function(f){this.tone(f,.28,'square',.2)},
 win:function(){[523,659,784,1047].forEach(function(f,i){AU.tone(f,.3,'triangle',.25,0,i*.14)})},
 /* musik kecil berulang */
 mt:0,step:0,music:function(){var c=this.c;if(!c)return;if(this.mt<c.currentTime)this.mt=c.currentTime+.05;var M=[0,4,7,12,7,4,9,7,5,9,12,9,7,11,14,11],B=[0,0,5,7];while(this.mt<c.currentTime+.25){var i=this.step++,w=this.mt-c.currentTime;this.tone(392*Math.pow(2,M[i%16]/12),.11,'triangle',.07,0,w);if(i%2===0)this.tone(98*Math.pow(2,B[(i>>4)%4]/12),.2,'square',.05,0,w);this.mt+=.16}}};

/* ---------- kart ---------- */
var MODELS={},loader=new T3.GLTFLoader();
function needModel(f){if(!MODELS[f])MODELS[f]=new Promise(function(ok,bad){loader.load('../cloudhop/models/h2-'+f+'.glb',function(g){g.scene.traverse(function(o){if(o.isSkinnedMesh){var m=o.material;m.metalness=0;m.roughness=.85;if(m.map){m.emissiveMap=m.map;m.emissive=new T3.Color(.07,.07,.07)}}});ok(g.scene)},undefined,bad)}).catch(function(e){delete MODELS[f];throw e});return MODELS[f]}
function cloneHero(src){var c=src.clone(true),by={},A=[],B=[];c.traverse(function(o){if(o.isBone)by[o.name]=o;if(o.isSkinnedMesh)B.push(o)});src.traverse(function(o){if(o.isSkinnedMesh)A.push(o)});
 B.forEach(function(m,i){m.bind(new T3.Skeleton(A[i].skeleton.bones.map(function(b){return by[b.name]}),A[i].skeleton.boneInverses),A[i].bindMatrix);m.frustumCulled=false;m.castShadow=true});return{g:c,b:by}}
var tyreG=new T3.TorusGeometry(.34,.23,12,22);tyreG.rotateY(PI/2);var hubG=new T3.CylinderGeometry(.25,.25,.42,14);hubG.rotateZ(PI/2);
var tyreM=std('#1d1a30',{roughness:.7}),hubM=std('#ffd166',{metalness:.55,roughness:.28}),chromeM=std('#e6e9f5',{metalness:.7,roughness:.25}),trimM=std('#fff8ea',{roughness:.4}),darkM=std('#2f2858');
var flameG=new T3.ConeGeometry(.22,1.5,10);flameG.rotateX(-PI/2);flameG.translate(0,0,-.75);
var flameM=new T3.MeshBasicMaterial({color:C('#ff6a1a'),transparent:true,opacity:.92,toneMapped:false}),coreM=new T3.MeshBasicMaterial({color:C('#fff2a8'),toneMapped:false});
var ball=new T3.SphereGeometry(1,22,16);
function pill(r,len,m,x,y,z,par){var g=new T3.Group();g.position.set(x,y,z);par.add(g);mesh(new T3.CylinderGeometry(r,r,len,16),m,0,0,0,1,1,1,g).rotation.x=PI/2;mesh(ball,m,0,0,len/2,r,r,r,g);mesh(ball,m,0,0,-len/2,r,r,r,g);return g}
function makeKart(ci){var ch=CH[ci],root=new T3.Group(),tilt=new T3.Group(),body=new T3.Group();scene.add(root);root.add(tilt);tilt.add(body);
 var pm=std(ch.col,{roughness:.22,metalness:.3});
 pill(.34,1.5,darkM,0,.48,0,body).scale.x=2;
 mesh(ball,pm,0,.6,.82,.66,.36,.86,body);
 mesh(ball,trimM,0,.83,1.12,.16,.14,.5,body);
 pill(.2,2.0,chromeM,0,.42,1.55,body).rotation.y=PI/2;
 [-1,1].forEach(function(s){pill(.27,.95,pm,s*.7,.58,-.02,body);
  mesh(ball,coreM,s*.34,.66,1.55,.11,.11,.08,body);
  var ex=mesh(new T3.CylinderGeometry(.17,.12,.7,14),chromeM,s*.38,.82,-1.34,1,1,1,body);ex.rotation.x=PI/2.25;
  mesh(ball,pm,s*.93,.98,-.86,.34,.2,.5,body)});
 mesh(ball,pm,0,.66,-.82,.62,.34,.55,body);
 var sw=mesh(new T3.TorusGeometry(.25,.055,8,20),darkM,0,1.02,.5,1,1,1,body);sw.rotation.x=-.5;
 var flames=[];[-1,1].forEach(function(s){var fl=new T3.Group();fl.position.set(s*.38,.9,-1.68);fl.add(new T3.Mesh(flameG,flameM));var co=new T3.Mesh(flameG,coreM);co.scale.set(.5,.5,.6);fl.add(co);fl.visible=false;body.add(fl);flames.push(fl)});
 var wheels=[];[[-.98,.9],[.98,.9],[-1.05,-.82],[1.05,-.82]].forEach(function(a,i){var w=new T3.Group(),spin=new T3.Group(),sc=i>1?1.14:.92;w.position.set(a[0],.55*sc,a[1]);w.add(spin);w.scale.setScalar(sc);mesh(tyreG,tyreM,0,0,0,1.15,1,1,spin);mesh(hubG,hubM,0,0,0,1,1,1,spin);mesh(box,chromeM,0,0,0,.45,.09,.44,spin);body.add(w);wheels.push({w:w,spin:spin,front:i<2})});
 var seat=new T3.Group();seat.position.set(0,.74,-.18);body.add(seat);
 var ring=new T3.Mesh(new T3.TorusGeometry(1.7,.05,8,36),new T3.MeshBasicMaterial({color:C('#ffffff'),toneMapped:false,transparent:true,opacity:.7}));ring.rotation.x=PI/2;ring.position.y=.08;ring.visible=false;root.add(ring);
 var bub=new T3.Mesh(new T3.SphereGeometry(2,20,14),new T3.MeshBasicMaterial({color:C('#8fe9ff'),transparent:true,opacity:.28,depthWrite:false}));bub.position.y=1.2;bub.visible=false;root.add(bub);
 var V={root:root,tilt:tilt,body:body,wheels:wheels,bub:bub,ring:ring,rig:null,flames:flames};
 needModel(ch.f).then(function(src){var c=cloneHero(src);c.g.scale.setScalar(1.9);seat.add(c.g);V.rig=window.HeroRig.make(T3,ch.k,c.b)},function(e){console.warn('model',e);mesh(sph,pm,0,.7,0,.6,.7,.6,seat)});
 return V}

/* ---------- balapan ---------- */
var R={on:false,state:'menu',karts:[],me:null,t:0,cd:0,traps:[],shots:[],nid:1,firstFin:0},myHero=+(store('cr_hero')||0)%8;
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function toast(t){var e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},2400)}
var msgT=0;function msg(t,d){$('msg').textContent=t;msgT=d||1.2}
function newKart(slot,ci,bot,owner){var ch=CH[ci],col=slot%2?3.2:-3.2,p=at(LEN-5-Math.floor(slot/2)*5-(slot%2)*2,col);
 return{slot:slot,c:ci,bot:bot,owner:owner,V:makeKart(ci),x:p.x,y:p.y,z:p.z,h:p.h,v:0,vy:0,air:false,i:idx(Math.round((LEN-5-Math.floor(slot/2)*5)/DS)),s:LEN-5-Math.floor(slot/2)*5-(slot%2)*2,d:col,lapN:-1,prog:0,
  top:29+ch.s*.7,acc:13+ch.a*2.2,hnd:1.7+ch.h*.11,boostT:0,drift:0,charge:0,lvl:0,spin:0,shield:0,item:null,uses:0,roll:0,gems:0,fin:0,trick:false,tricked:false,dWas:false,fall:0,slip:0,
  aiD:(rnd()-.5)*8,aiT:0,aiItem:2,skill:.93+rnd()*.07,pose:'ride',poseT:0,steer:0,net:null,lastLap:0}}
function mine(k){return k===R.me||(k.bot&&(!NET.mode||NET.mode==='host'))}
function clearRace(){R.karts.forEach(function(k){scene.remove(k.V.root)});R.karts=[];R.traps.forEach(function(t){scene.remove(t.m)});R.shots.forEach(function(t){scene.remove(t.m)});R.traps=[];R.shots=[];R.me=null}
function startRace(list,mySlot){clearRace();seed=11;R.karts=list.map(function(e,i){return newKart(i,e.c,e.b,e.o)});R.me=R.karts[mySlot];R.me.V.ring.visible=true;
 R.karts.forEach(function(k){k.prog=k.lapN*LEN+k.s});R.on=true;R.state='count';R.cd=4;R.t=0;R.firstFin=0;R.startPress=-1;R.nid=1;boxes.concat(gems).forEach(function(b){b.t=0;b.m.visible=true});
 $('start').classList.remove('on');$('end').classList.remove('on');$('hud').style.display='block';AU.init();camSnap=true;updItem()}
function toMenu(){clearRace();R.on=false;R.state='menu';$('hud').style.display='none';$('end').classList.remove('on');$('start').classList.add('on');AU.engine(0,false);showHero()}
function ranking(){return R.karts.slice().sort(function(a,b){if(a.fin&&b.fin)return a.fin-b.fin;if(a.fin)return-1;if(b.fin)return 1;return b.prog-a.prog})}
function boost(k,t){if(k.boostT<=0&&k===R.me){AU.boost()}k.boostT=Math.max(k.boostT,t)}
function hit(k,dur){if(k.spin>0||k.fin)return;if(k.shield>0){k.shield=0;return}k.spin=dur||1.3;k.v*=.35;k.boostT=0;k.drift=0;k.charge=0;k.gems=Math.max(0,k.gems-3);emit(k.x,k.y+1,k.z,'#ffd166',18,12,.3,.8);if(k===R.me){AU.hit();buzz(200)}}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}
function giveItem(k){var r=ranking().indexOf(k),P=r===0?['trap','trap','shield','boost']:r<3?['fire','boost','shield','trap','fire','triple']:['triple','boost','fire','triple','storm','fire'];k.roll=k===R.me?1.1:.5;k.next=P[Math.floor(Math.random()*P.length)]}
function useItem(k){if(!k.item||k.roll>0||k.spin>0||R.state!=='race')return;var it=k.item;
 if(it==='triple'){boost(k,.9);if(--k.uses<=0)k.item=null}else{k.item=null;
  if(it==='boost')boost(k,1.7);else if(it==='shield')k.shield=8;
  else{var ev={k:it,from:k.slot,id:k.slot+'-'+(R.nid++),s:k.s,d:k.d};
   if(it==='fire'){var rk=ranking(),j=rk.indexOf(k);ev.to=j>0?rk[j-1].slot:-1}
   if(it==='trap'){var p=at(k.s-4,k.d);ev.x=p.x;ev.y=p.y;ev.z=p.z}
   if(it==='storm')ev.p=k.prog;
   event(ev);NET.send('ev',ev)}}
 if(k===R.me){AU.item();updItem()}}
function event(e){if(e.k==='trap'){var g=new T3.Group();g.position.set(e.x,e.y,e.z);mesh(cyl,std('#fff1dc'),0,.5,0,.35,1,.35,g);mesh(capG,std('#ef476f',{emissive:C('#7a1030')}),0,.9,0,1,.85,1,g);[[.4,1.55,.3],[-.5,1.45,-.1],[0,1.75,-.3]].forEach(function(a){mesh(sph,trimM,a[0],a[1],a[2],.16,.1,.16,g)});scene.add(g);R.traps.push({id:e.id,m:g,arm:.6,from:e.from})}
 else if(e.k==='fire'){var m=new T3.Mesh(sph,new T3.MeshBasicMaterial({color:C('#ff8a1f'),toneMapped:false}));m.scale.setScalar(.8);var sp=at(e.s+3,e.d);m.position.set(sp.x,sp.y+1.1,sp.z);scene.add(m);R.shots.push({id:e.id,m:m,s:e.s+3,d:e.d,to:e.to,from:e.from,l:6})}
 else if(e.k==='storm'){flash=1;if(R.me&&e.from!==R.me.slot)msg('⛈️ Storm!',1);R.karts.forEach(function(k){if(k.slot!==e.from&&k.prog>e.p&&mine(k))hit(k,1)})}
 else if(e.k==='gone'){R.traps=R.traps.filter(function(t){if(t.id===e.id){scene.remove(t.m);return false}return true});R.shots=R.shots.filter(function(t){if(t.id===e.id){emit(t.m.position.x,t.m.position.y,t.m.position.z,'#ff8a1f',20,14,.4,.6);scene.remove(t.m);return false}return true})}}
function gone(id){var e={k:'gone',id:id};event(e);NET.send('ev',e)}

/* input */
var IN={l:false,r:false,d:false,b:false};
function press(n,v){IN[n]=v;if(v&&n==='d'&&R.state==='count')R.startPress=R.cd}
[['bl','l'],['br','r'],['bd','d'],['bb','b']].forEach(function(a){var e=$(a[0]);function on(ev){ev.preventDefault();try{e.setPointerCapture(ev.pointerId)}catch(x){}e.classList.add('down');press(a[1],true)}function off(){e.classList.remove('down');press(a[1],false)}e.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(function(n){e.addEventListener(n,off)})});
$('bi').addEventListener('pointerdown',function(e){e.preventDefault();if(R.me)useItem(R.me)});
var KEYS={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ShiftLeft:'d',ShiftRight:'d',Space:'d',ArrowDown:'b',KeyS:'b'};
window.addEventListener('keydown',function(e){if(e.target.tagName==='INPUT'||!R.on)return;document.body.classList.add('kb');var n=KEYS[e.code];if(n){e.preventDefault();if(!e.repeat)press(n,true)}else if(e.code==='KeyX'||e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();if(R.me&&!e.repeat)useItem(R.me)}});
window.addEventListener('keyup',function(e){var n=KEYS[e.code];if(n)press(n,false)});
window.addEventListener('blur',function(){IN.l=IN.r=IN.d=IN.b=false});
document.addEventListener('contextmenu',function(e){e.preventDefault()});

/* bot */
function botInput(k,dt){k.aiT-=dt;if(k.aiT<0){k.aiT=1.5+Math.random()*2;k.aiD=(Math.random()-.5)*9}
 var tgt=at(k.s+9+k.v*.25,k.aiD),a=angDiff(Math.atan2(tgt.x-k.x,tgt.z-k.z),k.h),inp={steer:clamp(-a*2.6,-1,1),drift:false,brake:false};
 /* turbo di tikungan */
 var bend=angDiff(at(k.s+24,0).h,at(k.s,0).h);if(Math.abs(bend)>.55&&k.boostT<=0&&Math.random()<dt*.35*k.skill)k.boostT=.8;
 if(k.item&&k.roll<=0){k.aiItem-=dt;if(k.aiItem<0){useItem(k);k.aiItem=1+Math.random()*3}}
 return inp}

/* fisika satu kart */
function drive(k,dt){var inp;
 if(k.bot||k.fin)inp=botInput(k,dt);else inp={steer:(IN.r?1:0)-(IN.l?1:0),drift:IN.d,brake:IN.b};
 if(R.state==='count'){k.V.root.position.set(k.x,k.y,k.z);return}
 if(k.fall>0){k.fall-=dt;k.y-=18*dt;if(k.fall<=0){var s=k.back,p=at(s,0);k.x=p.x;k.z=p.z;k.y=p.y+4;k.h=p.h;k.i=idx(Math.round(s/DS));k.s=s;k.d=0;k.v=14;k.vy=0;k.air=true;k.spin=0}return}
 var pressed=inp.drift&&!k.dWas;k.dWas=inp.drift;
 if(k.spin>0){k.spin-=dt;inp={steer:0,drift:false,brake:false};pressed=false}
 k.steer+=clamp(inp.steer-k.steer,-dt*7,dt*7);var st=k.steer;
 /* drift */
 if(!k.air&&pressed&&!k.drift&&k.v>14&&Math.abs(inp.steer)>0){k.drift=inp.steer>0?1:-1;k.charge=0;k.lvl=0}
 else if(!k.air&&inp.drift&&!k.drift&&k.v>14&&Math.abs(inp.steer)>0){k.drift=inp.steer>0?1:-1;k.charge=0;k.lvl=0}
 if(k.drift&&(!inp.drift||k.v<10)){if(k.lvl>0&&k.v>=10)boost(k,[0,.7,1.2,1.9][k.lvl]);k.drift=0;k.charge=0;k.lvl=0}
 var turn;
 if(k.drift){turn=k.drift*(1.25+st*k.drift*.85)*(k.hnd/2);k.charge+=dt*(1+.35*Math.max(0,st*k.drift));var l=k.charge>2.6?3:k.charge>1.6?2:k.charge>.7?1:0;if(l>k.lvl){k.lvl=l;if(k===R.me){AU.tone(500+l*220,.12,'square',.15);buzz(25)}}}
 else turn=st*k.hnd*clamp(k.v/9,0,1)*(k.air?.55:1);
 k.h-=turn*dt;
 /* kecepatan */
 var off=!k.air&&Math.abs(k.d)>HALF+1,top=k.top*(1+k.gems*.008);if(k.bot){top*=k.skill;var lead=0;R.karts.forEach(function(o){if(!o.bot)lead=Math.max(lead,o.prog)});top*=clamp(1+(lead-k.prog)/900,.93,1.09)}
 if(off&&k.boostT<=0)top*=.6;
 if(k.boostT>0){k.boostT-=dt;top=Math.max(top,k.top)+11;if(k.v<top)k.v=Math.min(top,k.v+55*dt)}
 if(inp.brake){k.v-=34*dt;if(k.v<-8)k.v=-8}
 else if(k.spin<=0){if(k.v<top)k.v=Math.min(top,k.v+k.acc*dt*(1.3-clamp(k.v/top,0,1)*.6))}
 if(k.v>top)k.v=Math.max(top,k.v-(off?30:13)*dt);
 var mh=k.h+(k.drift?k.drift*.16:0); /* arah gerak sedikit melebar saat drift */
 var ox=k.x,oz=k.z,os=k.s;k.x+=Math.sin(mh)*k.v*dt;k.z+=Math.cos(mh)*k.v*dt;locate(k);
 /* pagar */
 if(Math.abs(k.d)>EDGE-1){var q=TR[k.i],ex=k.d-Math.sign(k.d)*(EDGE-1);k.x-=q.rx*ex;k.z-=q.rz*ex;k.d-=ex;var fa=angDiff(k.h,q.h),dir=Math.abs(fa)>PI/2?q.h+PI:q.h;k.h+=angDiff(dir,k.h)*Math.min(1,dt*5);if(k.v>16){k.v-=26*dt;emit(k.x+q.rx*Math.sign(k.d),k.y+.6,k.z+q.rz*Math.sign(k.d),'#fff1cf',1,6,.18,.4)}}
 /* ramp & celah */
 var gy=groundY(k.s),crossed=function(at_){var a=(os-at_+LEN)%LEN,b=(k.s-at_+LEN)%LEN;return a>LEN-15&&b<15};
 if(!k.air&&k.v>12){if(crossed(GAP[0])){k.vy=11;k.air=true;k.y=gy+1.4;k.trick=false;k.tricked=false;k.drift=0}else RAMPS.forEach(function(r){if(crossed(r+2.5)){k.vy=9;k.air=true;k.y=gy+1.3;k.trick=false;k.tricked=false;k.drift=0}})}
 if(k.air){k.vy-=26*dt;k.y+=k.vy*dt;if(pressed&&!k.tricked&&k.y>gy+.8){k.trick=true;k.tricked=true;k.trickT=.5;if(k===R.me)AU.tone(700,.2,'triangle',.2,1400)}
  if(k.bot&&!k.tricked&&Math.random()<dt*3){k.trick=true;k.tricked=true;k.trickT=.5}
  if(k.y<=gy&&!inGap(k.s)&&k.y>gy-2.5){k.y=gy;k.vy=0;k.air=false;if(k.trick){k.trick=false;boost(k,.9);if(k===R.me)msg('Nice trick!',.8)}}}
 else if(inGap(k.s)){k.air=true;k.vy=0}else k.y=gy;
 if(k.y<gy-9){k.fall=1;k.back=(GAP[0]-32+LEN)%LEN;k.drift=0;k.boostT=0;if(k===R.me){msg('Jatuh!',1);AU.hit()}k.prog-=((k.s-k.back+LEN)%LEN)}
 /* boost pad */
 if(!k.air)PADS.forEach(function(p){var ds=Math.abs(k.s-p.s);if(ds<3.4&&Math.abs(k.d-p.d)<2.8)boost(k,.8)});
 /* slipstream */
 var drafting=false;R.karts.forEach(function(o){if(o===k)return;var dx=o.x-k.x,dz=o.z-k.z,d=Math.hypot(dx,dz);if(d>2.5&&d<11&&(dx*Math.sin(k.h)+dz*Math.cos(k.h))/d>.96)drafting=true;
   if(d<2.1&&d>.01&&Math.abs(o.y-k.y)<1.5){var push=(2.1-d)*.5;k.x-=dx/d*push;k.z-=dz/d*push}});
 k.slip=drafting&&k.v>22?k.slip+dt:0;if(k.slip>1.3){k.slip=0;boost(k,.8);if(k===R.me)msg('Slipstream!',.7)}
 if(k.shield>0)k.shield-=dt;
 if(k.roll>0){k.roll-=dt;if(k.roll<=0){k.item=k.next;k.uses=3;if(k===R.me)AU.item()}if(k===R.me)updItem()}
 /* ambil kotak & kristal */
 boxes.forEach(function(b){if(b.t<=0&&near(k,b.m.position,2)){take(b,3);if(!k.item&&k.roll<=0){giveItem(k)}}});
 gems.forEach(function(g){if(g.t<=0&&near(k,g.m.position,1.8)){take(g,6);if(k.gems<10)k.gems++;if(k===R.me)AU.gem()}});
 R.traps.slice().forEach(function(t){if(t.arm<=0&&near(k,t.m.position,1.7)){hit(k,1.2);gone(t.id)}});
 R.shots.slice().forEach(function(t){if(t.from!==k.slot&&near(k,t.m.position,2.2)){hit(k,1.4);gone(t.id)}});
 /* lap & finish */
 if(k.lapN>k.lastLap&&!k.fin){k.lastLap=k.lapN;if(k.lapN>=LAPS){k.fin=R.t;NET.send('fin',{i:k.slot,t:k.fin});finished(k)}else if(k===R.me){msg(k.lapN===LAPS-1?'Lap terakhir!':'Lap '+(k.lapN+1),1.4);AU.beep(880)}}}
function near(k,p,r){var dx=k.x-p.x,dz=k.z-p.z;return dx*dx+dz*dz<r*r&&Math.abs(k.y+1-p.y)<2.6}
function take(o,t){o.t=t;o.m.visible=false;emit(o.m.position.x,o.m.position.y,o.m.position.z,'#8df7ff',8,9,.25,.5)}
function finished(k){if(!R.firstFin)R.firstFin=R.t;if(k===R.me){var p=ranking().indexOf(k)+1;msg(p===1?'🏆 Juara 1!':'Finish #'+p,3);AU.win()}}

/* tampilan kart */
function draw(k,dt){var V=k.V,spinA=k.spin>0?k.spin*TAU*2.2:0;V.root.position.set(k.x,k.y,k.z);V.root.rotation.y=k.h+spinA;
 var q=TR[k.i];V.tilt.rotation.x+=((k.air?clamp(-k.vy*.03,-.35,.35):-Math.asin(clamp(q.slope,-.5,.5)))-V.tilt.rotation.x)*Math.min(1,dt*8);
 var yaw=k.drift?-k.drift*.38:0;V.body.rotation.y+=(yaw-V.body.rotation.y)*Math.min(1,dt*9);
 V.body.rotation.z+=((k.steer*clamp(k.v/30,0,1)*.09)-V.body.rotation.z)*Math.min(1,dt*8);
 if(k.trickT>0){k.trickT-=dt;V.body.rotation.y=(1-Math.max(0,k.trickT)/.5)*TAU;if(k.trickT<=0)V.body.rotation.y=0}
 V.body.position.y=k.air?0:Math.sin(R.t*31+k.slot)*.012*clamp(k.v/20,0,1);
 V.wheels.forEach(function(w){w.spin.rotation.x+=k.v*dt/.46;if(w.front)w.w.rotation.y=-k.steer*.42+(k.drift?k.drift*.35:0)});
 V.bub.visible=k.shield>0;V.flames.forEach(function(fl){fl.visible=k.boostT>0;if(fl.visible)fl.scale.set(1+Math.random()*.3,1+Math.random()*.3,.8+Math.random()*.8)});
 if(V.rig){var ps=k.fin&&R.t-k.fin<6?'win':k.spin>0?'sad':'ride';window.HeroRig.pose(V.rig,ps,0,0,R.t+k.slot*3,Math.min(dt,.05));
  var b=V.rig.b;if(ps==='ride'&&b.hipBL&&k.c!==2){b.hipBL.rotation.x=b.hipBR.rotation.x=-1.25}}
 var fx=Math.sin(k.h),fz=Math.cos(k.h),rx=-fz,rz=fx;
 if(k.drift&&!k.air){var col=['#fff3c4','#4cc9ff','#ff9f1c','#d56bff'][k.lvl];[-1,1].forEach(function(s){if(Math.random()<(k.lvl?.9:.35))emit(k.x-fx*1.1+rx*s,k.y+.25,k.z-fz*1.1+rz*s,col,k.lvl?2:1,7,k.lvl?.24:.16,.3);if(Math.random()<.35)emit(k.x-fx*1.3+rx*s,k.y+.3,k.z-fz*1.3+rz*s,'#ffffff',1,1.5,.5,.45,-2)})}
 if(k.boostT>0){[-1,1].forEach(function(s){emit(k.x-fx*1.8+rx*s*.45,k.y+.8,k.z-fz*1.8+rz*s*.45,Math.random()<.5?'#ffd166':'#ff5d3c',1,1.6,.11,.18,0)})}
 else if(!k.air&&Math.abs(k.d)>HALF+1&&k.v>8&&Math.random()<.5)emit(k.x-fx,k.y+.2,k.z-fz,zoneOf(k.s)===2?'#ffffff':'#b9e27a',1,5,.3,.4)}

/* kamera & HUD */
var camSnap=true,camH=0,flash=0,camPos=new V3(),camLook=new V3();
function camera(dt){var k=R.me,t=performance.now()/1000;
 if(!k){var a=t*.12,p=at(0,0);cam.fov=55;cam.position.set(showP.x+Math.sin(showP.h+.45+Math.sin(a)*.25)*8,showP.y+3.4,showP.z+Math.cos(showP.h+.45+Math.sin(a)*.25)*8);
  var portrait=cam.aspect<1;cam.lookAt(showP.x,showP.y+(portrait?.2:-.9),showP.z);cam.updateProjectionMatrix();sun.position.copy(showP).add(sunOff);sun.target.position.copy(showP);return}
 var want=k.h-(k.drift?k.drift*.13:0);if(camSnap){camH=want}camH+=angDiff(want,camH)*Math.min(1,dt*5.5);
 var dist=6.6,hgt=2.9;if(R.state==='count'){var e=clamp(R.cd-1,0,3)/3;camH=want+e*PI*.9;dist+=e*3;hgt+=e*1.5}
 var tx=k.x-Math.sin(camH)*dist,tz=k.z-Math.cos(camH)*dist,ty=(k.fall>0?camPos.y:k.y+hgt);
 camPos.set(tx,camSnap?ty:lerp(camPos.y,ty,Math.min(1,dt*7)),tz);camSnap=false;
 cam.position.copy(camPos);camLook.set(k.x+Math.sin(camH)*5,k.y+1.45,k.z+Math.cos(camH)*5);cam.lookAt(camLook);
 var fov=(cam.aspect<1?82:66)+(k.boostT>0?11:0)+clamp(k.v-20,0,20)*.2;cam.fov+=(fov-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix();
 sun.position.set(k.x,k.y,k.z).add(sunOff);sun.target.position.set(k.x,k.y,k.z);
 $('lines').style.opacity=k.boostT>0?.7:0}
var mapC=$('map').getContext('2d'),mm=(function(){var a=1e9,b=-1e9,c=1e9,d=-1e9;TR.forEach(function(q){a=Math.min(a,q.x);b=Math.max(b,q.x);c=Math.min(c,q.z);d=Math.max(d,q.z)});var s=176/Math.max(b-a,d-c);return function(x,z){return[100-(x-(a+b)/2)*s,100-(z-(c+d)/2)*s]}})();
var hudT=0;
function hud(dt){var k=R.me;if(!k)return;msgT-=dt;if(msgT<0&&R.state==='race')$('msg').textContent='';
 var m=$('meter'),b=m.firstElementChild;m.style.display=k.drift?'block':'none';if(k.drift){b.style.width=clamp(k.charge/2.6,0,1)*100+'%';b.style.background=['#fff3c4','#4cc9ff','#ff9f1c','#d56bff'][k.lvl]}
 hudT-=dt;if(hudT>0)return;hudT=.1;
 var p=ranking().indexOf(k)+1;$('pos').innerHTML=p+'<small>/'+R.karts.length+'</small>';
 var t=k.fin||R.t;$('lap').innerHTML='Lap '+clamp(k.lapN+1,1,LAPS)+'/'+LAPS+'<br><span style="font-size:15px">'+fmt(t)+' · 💎'+k.gems+'</span>';
 var c=mapC;c.clearRect(0,0,200,200);c.lineJoin='round';c.strokeStyle='#0007';c.lineWidth=13;c.beginPath();TR.forEach(function(q,i){var a=mm(q.x,q.z);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1])});c.closePath();c.stroke();c.strokeStyle='#fff';c.lineWidth=5;c.stroke();
 R.karts.slice().sort(function(a){return a===k?1:-1}).forEach(function(o){var a=mm(o.x,o.z);c.fillStyle=CH[o.c].col;c.strokeStyle=o===k?'#ffd166':'#222';c.lineWidth=o===k?5:2;c.beginPath();c.arc(a[0],a[1],o===k?9:6.5,0,7);c.fill();c.stroke()})}
function fmt(t){var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)}
function updItem(){var k=R.me,e=$('bi');if(!k)return;e.textContent=k.roll>0?ITEMS[Object.keys(ITEMS)[Math.floor(k.roll*14)%6]]:k.item?ITEMS[k.item]+(k.item==='triple'?k.uses:''):''}
function endRace(){R.state='end';var rk=ranking();$('res').innerHTML=rk.map(function(k,i){return'<tr class="'+(k===R.me?'me':'')+'"><td>'+(['🥇','🥈','🥉'][i]||i+1)+'</td><td><img src="../cloudhop/models/h2-'+CH[k.c].f+'.png" alt=""> '+CH[k.c].n+(k===R.me?' (kamu)':k.bot?' · bot':' · online')+'</td><td>'+(k.fin?fmt(k.fin):'—')+'</td></tr>'}).join('');
 $('again').style.display=NET.mode==='guest'?'none':'';$('end').classList.add('on');$('hud').style.display='none';AU.engine(0,false)}

/* ---------- loop ---------- */
var last=performance.now(),endT=0;
function step(dt){
 if(R.on){
  if(R.state==='count'){var was=Math.ceil(R.cd);R.cd-=dt;var n=Math.ceil(R.cd);if(n!==was&&n>0&&n<4){msg(''+n,1);AU.beep(440)}
   if(R.cd<=0){R.state='race';msg('GO!',1);AU.beep(880);var sp=R.startPress;if(sp>0&&sp<=1.05){boost(R.me,1.3);R.me.v=16}else if(sp>1.05&&sp<2){R.me.spin=.6;msg('Terlalu cepat!',1)}R.karts.forEach(function(k){if(k.bot&&Math.random()<.4)k.boostT=.8})}}
  else R.t+=dt;
  R.karts.forEach(function(k){if(mine(k))drive(k,dt);else remote(k,dt);draw(k,dt)});
  R.traps.forEach(function(t){t.arm-=dt});
  R.shots.slice().forEach(function(t){t.l-=dt;var tg=R.karts[t.to];t.s+=52*dt;var p;if(tg){var ds=((tg.s-t.s)%LEN+LEN)%LEN;if(ds<14||ds>LEN-6){t.d+=(tg.d-t.d)*Math.min(1,dt*8)}}p=at(t.s,t.d);t.m.position.set(p.x,p.y+1.1,p.z);emit(p.x,p.y+1.1,p.z,'#ffd166',2,3,.35,.25,0);if(t.l<=0){scene.remove(t.m);R.shots.splice(R.shots.indexOf(t),1)}});
  if(R.state==='race'){AU.engine(Math.abs(R.me.v),true);AU.music();
   var humans=R.karts.filter(function(k){return!k.bot});if((humans.length&&humans.every(function(k){return k.fin}))||(R.firstFin&&R.t-R.firstFin>30)){endT+=dt;if(endT>2.5){endT=0;endRace()}}}
  NET.tick(dt)}
 else if(showV&&showV.rig){window.HeroRig.pose(showV.rig,'cheer',0,0,performance.now()/1000,Math.min(dt,.05))}
 if(showV)showV.root.visible=!R.on;
 var now=performance.now()/1000;
 boxes.forEach(function(b){if(b.t>0){b.t-=dt;if(b.t<=0)b.m.visible=true}b.m.rotation.y=now*1.6;b.m.rotation.z=Math.sin(now*2)*.12});
 gems.forEach(function(g){if(g.t>0){g.t-=dt;if(g.t<=0)g.m.visible=true}g.m.rotation.y=now*3});
 spinners.forEach(function(s){if(s.crystal)s.crystal.rotation.y=now;else s.rotation.z+=dt*.9});
 balloons.forEach(function(b,i){b.position.y=b.userData.y+Math.sin(now*.5+i)*2});
 padT.offset.y=-(now*1.6)%1;cheer(now);fallT.offset.y=(now*.9)%1;
 stepParts(dt);camera(dt);scene.userData.sky.position.copy(cam.position);
 renderer.toneMappingExposure=.93+flash*.9;if(flash>0)flash-=dt*3;
 hud(dt)}
function loop(){var t=performance.now(),dt=Math.min(.1,(t-last)/1000);last=t;
 /* bagi jadi langkah kecil supaya fisika stabil di HP lambat */
 var n=Math.ceil(dt/.034)||1;for(var i=0;i<n;i++)step(dt/n);renderer.render(scene,cam);if(!R.manual)requestAnimationFrame(loop)}

/* ---------- online: Supabase Realtime (broadcast + presence, tidak menyimpan data) ---------- */
var NET={mode:null,code:'',ch:null,client:null,me:Math.random().toString(36).slice(2,10),peers:{},lobby:[],started:false,sendT:0,
 URL:'https://whxglpmudiknueuzdovi.supabase.co',KEY:'sb_publishable_-CE2t1csb5IsiAxTF8XT-g_BPixEX_s',
 load:function(){var self=this;if(self.client)return Promise.resolve();return new Promise(function(ok,bad){var go=function(){try{self.client=window.supabase.createClient(self.URL,self.KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:30}}});ok()}catch(e){bad(e)}};
  if(window.supabase)return go();var s=document.createElement('script');s.src='../cloudhop/vendor/supabase.js';s.onload=go;s.onerror=function(){bad(new Error('load'))};document.head.appendChild(s)})},
 send:function(t,d){if(this.ch)this.ch.send({type:'broadcast',event:'m',payload:{t:t,f:this.me,d:d}})},
 join:function(code,mode){var self=this;return self.load().then(function(){return new Promise(function(ok,bad){var ch=self.client.channel('cloudrush-'+code,{config:{broadcast:{self:false},presence:{key:self.me}}}),done=false;
  ch.on('broadcast',{event:'m'},function(m){var p=m.payload||{};try{self.recv(p.t,p.d,p.f)}catch(e){console.warn(e)}});ch.on('presence',{event:'sync'},function(){self.sync()});
  var to=setTimeout(function(){if(!done){done=true;self.client.removeChannel(ch);bad(new Error('timeout'))}},12000);
  ch.subscribe(function(st){if(done)return;if(st==='SUBSCRIBED'){done=true;clearTimeout(to);self.ch=ch;self.code=code;self.mode=mode;self.peers={};self.lobby=[];ch.track({role:mode,pick:myHero,t:Date.now()});ok()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){done=true;clearTimeout(to);self.client.removeChannel(ch);bad(new Error(st))}})})})},
 track:function(){if(this.ch)this.ch.track({role:this.mode,pick:myHero,t:this.jt||(this.jt=Date.now())})},
 leave:function(){if(this.ch)this.client.removeChannel(this.ch);this.ch=null;this.mode=null;this.started=false;this.lobby=[];this.jt=0;lobbyUI()},
 sync:function(){if(!this.ch)return;var st=this.ch.presenceState(),all=Object.keys(st).map(function(k){var m=st[k][st[k].length-1];return{id:k,role:m.role,pick:m.pick,t:m.t}});
  var host=all.filter(function(p){return p.role==='host'})[0];
  if(this.mode==='guest'){if(host)this.hadHost=true;else if(this.hadHost){this.hadHost=false;toast('Host keluar dari room');this.leave();toMenu();return}}
  if(!host){this.lobby=[];return lobbyUI()}
  var g=all.filter(function(p){return p.role==='guest'}).sort(function(a,b){return a.t-b.t}).slice(0,3);this.lobby=[host].concat(g);
  if(this.mode==='guest'&&all.length>1&&!this.lobby.some(function(p){return p.id===NET.me})){toast('Room penuh (maks 4)');this.leave();return}
  if(this.mode==='host'&&this.started)R.karts.forEach(function(k){if(k.owner&&k.owner!==NET.me&&!all.some(function(p){return p.id===k.owner})){k.owner=null;k.bot=true;k.net=null;toast(CH[k.c].n+' terputus, dilanjutkan bot')}});
  lobbyUI()},
 startHost:function(){var list=this.lobby.map(function(p){return{c:p.id===NET.me?myHero:p.pick,o:p.id,b:false}});fill(list);this.started=true;this.send('start',{list:list});setTimeout(function(){startRace(list,0)},150)},
 pack:function(k){var r=function(v){return Math.round(v*100)/100};return[k.slot,r(k.x),r(k.y),r(k.z),r(k.h),r(k.v),k.lapN,r(k.s),k.i,r(k.d),k.drift,k.lvl,k.boostT>0?1:0,k.spin>0?1:0,k.air?1:0,k.shield>0?1:0,r(k.steer),k.gems]},
 tick:function(dt){if(!this.ch||!this.started||R.state==='count')return;this.sendT-=dt;if(this.sendT>0)return;var humans=R.karts.filter(function(k){return!k.bot}).length;this.sendT=humans>2?.14:.1;
  this.send('k',R.karts.filter(mine).map(this.pack))},
 recv:function(t,d,from){
  if(t==='start'&&this.mode==='guest'){var i=-1;d.list.forEach(function(e,j){if(e.o===NET.me)i=j});if(i<0){toast('Balapan sudah berjalan, tunggu ronde berikutnya');return}this.started=true;startRace(d.list,i)}
  else if(!this.started||!R.on)return;
  else if(t==='k')d.forEach(function(a){var k=R.karts[a[0]];if(!k||mine(k))return;if(k.owner!==from&&!(k.bot&&NET.lobby[0]&&NET.lobby[0].id===from))return;k.net={a:a,age:0}});
  else if(t==='ev'){if(d.k!=='gone'&&d.k!=='trap'&&d.k!=='fire'&&d.k!=='storm')return;event(d)}
  else if(t==='fin'){var k=R.karts[d.i];if(k&&!k.fin){k.fin=d.t;finished(k)}}}};
/* kart pemain lain: maju dengan kecepatan terakhir, lalu dikoreksi halus */
function remote(k,dt){var n=k.net;if(!n)return;var a=n.a;n.age+=dt;var ag=Math.min(n.age,.4),tx=a[1]+Math.sin(a[4])*a[5]*ag,tz=a[3]+Math.cos(a[4])*a[5]*ag,c=Math.min(1,dt*10);
 if(Math.hypot(tx-k.x,tz-k.z)>20){k.x=tx;k.z=tz;k.y=a[2]}k.x+=(tx-k.x)*c;k.z+=(tz-k.z)*c;k.y+=(a[2]-k.y)*c;k.h+=angDiff(a[4],k.h)*c;k.v=a[5];k.lapN=a[6];k.s=a[7];k.i=a[8];k.d=a[9];k.prog=a[6]*LEN+a[7];k.drift=a[10];k.lvl=a[11];k.boostT=a[12]?.1:0;k.spin=a[13]?Math.max(k.spin-dt,.001)||1:0;if(a[13]&&k.spin<.05)k.spin=1;k.air=!!a[14];k.vy=0;k.shield=a[15]?1:0;k.steer=a[16];k.gems=a[17];
 /* kotak & kristal ikut hilang di layar ini */
 boxes.concat(gems).forEach(function(o){if(o.t<=0&&near(k,o.m.position,2))take(o,3)})}
function fill(list){var used=list.map(function(e){return e.c}),pool=[0,1,2,3,4,5,6,7].filter(function(c){return used.indexOf(c)<0}).sort(function(){return Math.random()-.5});while(list.length<NRACE)list.push({c:pool.pop(),b:true,o:null})}

/* ---------- menu ---------- */
var showP=(function(){var p=at(14,0);return new V3(p.x,p.y,p.z)})(),showV=null,showC=-1;showP.h=at(14,0).h;
function showHero(){if(showC!==myHero){if(showV)scene.remove(showV.root);showV=makeKart(myHero);showC=myHero;showV.root.position.copy(showP);showV.root.rotation.y=showP.h}
 var ch=CH[myHero];$('hname').textContent=ch.n;function d(n){return'<i>'+'●●●●●'.slice(0,n)+'</i><span style="opacity:.3">'+'●●●●●'.slice(n)+'</span>'}
 $('hstat').innerHTML='<span>Speed '+d(ch.s)+'</span><span>Accel '+d(ch.a)+'</span><span>Handling '+d(ch.h)+'</span>';
 Array.prototype.forEach.call($('heroes').children,function(b,i){b.classList.toggle('sel',i===myHero)})}
CH.forEach(function(c,i){var b=document.createElement('button');b.innerHTML='<img src="../cloudhop/models/h2-'+c.f+'.png" alt="'+c.n+'">';b.onclick=function(){myHero=i;store('cr_hero',i);AU.init();AU.gem();showHero();NET.track()};$('heroes').appendChild(b)});
function lobbyUI(){var on=!!NET.mode;$('lobby').style.display=on?'block':'none';if(on){$('menu').style.display='none';$('netMenu').style.display='none'}else if($('netMenu').style.display==='none')$('menu').style.display='flex';
 if(!on)return;$('code').textContent=NET.code;$('plist').innerHTML=NET.lobby.map(function(p){var c=CH[p.id===NET.me?myHero:p.pick]||CH[0];return'<span><img src="../cloudhop/models/h2-'+c.f+'.png" alt="">'+(p.id===NET.me?'Kamu':p.role==='host'?'Host':'Pemain')+'</span>'}).join('')||'<span>Mencari host… cek kodenya</span>';
 $('startNet').style.display=NET.mode==='host'?'':'none';$('wait').style.display=NET.mode==='guest'?'':'none'}
function goLandscape(){try{var e=document.documentElement;if(matchMedia('(pointer:coarse)').matches&&e.requestFullscreen)e.requestFullscreen().then(function(){screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(function(){})}).catch(function(){})}catch(x){}}
$('solo').onclick=function(){AU.init();goLandscape();var list=[{c:myHero,b:false,o:null}];fill(list);
 /* pemain mulai dari baris belakang */
 list.push(list.shift());startRace(list,NRACE-1)};
$('how').onclick=function(){var e=$('howTo');e.style.display=e.style.display==='none'?'block':'none'};
$('onl').onclick=function(){$('menu').style.display='none';$('netMenu').style.display='flex';$('howTo').style.display='none'};
$('netBack').onclick=function(){$('netMenu').style.display='none';$('menu').style.display='flex'};
function connect(code,mode){AU.init();toast('Menghubungkan…');NET.join(code,mode).then(function(){$('netMenu').style.display='none';toast(mode==='host'?'Bagikan kode '+code:'Terhubung!');lobbyUI()},function(){toast('Gagal terhubung, coba lagi')})}
$('host').onclick=function(){var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',c='';for(var i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)];connect(c,'host')};
$('join').onclick=function(){var c=$('codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4)return toast('Masukkan 4 huruf kode room');connect(c,'guest')};
$('startNet').onclick=function(){goLandscape();NET.startHost()};
$('leave').onclick=function(){NET.leave();$('menu').style.display='flex'};
$('again').onclick=function(){if(NET.mode==='host'){NET.startHost()}else $('solo').onclick()};
$('home').onclick=function(){if(NET.mode)NET.leave();$('netMenu').style.display='none';$('menu').style.display='flex';toMenu()};
showHero();CH.forEach(function(c){needModel(c.f).catch(function(){})});
window.__CR={scene:scene,cam:cam,gl:renderer,TR:TR,R:R,NET:NET,IN:IN,step:step,render:function(){renderer.render(scene,cam)},LEN:LEN,info:function(){return renderer.info.render},manual:function(){R.manual=true}};
loop();
})();
