# Membuat halaman uji gaya baru dari game asli: python3 games/farm-hd/baru/build.py
import os,re
D=os.path.dirname(os.path.abspath(__file__));s=open(D+'/../index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep("import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';","import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';\nimport * as GY from '/games/farm-hd/baru/gaya.js';import {Snd} from '/games/farm-hd/baru/sound.js';")
rep("<head>","<head><meta name=\"robots\" content=\"noindex\">")
s=s.replace("lfhd-","lfhd2-")
# material & mesh berbayang
rep("MC3[c]=new THREE.MeshLambertMaterial({color:c})","MC3[c]=GY.LM({color:c},'chr')")
rep("VCM=new THREE.MeshLambertMaterial({vertexColors:true})","VCM=GY.LM({vertexColors:true},'chr')")
s=s.replace("new THREE.MeshLambertMaterial(","GY.LM(").replace("new THREE.InstancedMesh(","GY.IMS(").replace("new THREE.Mesh(","GY.MSH(")
# penggambar
rep("R.setPixelRatio(Math.min(devicePixelRatio||1,lowQ?1:1.5));","")
rep("sun.position.set(-8,14,6);scene.add(hemi,sun);","scene.add(hemi,sun);const LOOK=new GY.Look(R,scene,sun,hemi);")
# tanah
a=s.index("const hAt=(x,z)=>{x=Math.max");b=s.index("// terrain (two canvases");s=s[:a]+"const HF=GY.heights(W,H,t,RV,el);const hAt=(x,z)=>{x=Math.max(0,Math.min(W-.001,x));z=Math.max(0,Math.min(H-.001,z));const k=(z|0)*W+(x|0),bk=BRG[k];return bk?bdH(BRS[bk-1],x):DKG[k]?.1:HF.hAt(x,z)};\n"+s[b:]
a=s.index("const tcv=[0,1].map");b=s.index("// instancing\n");s=s[:a]+"const GND=GY.ground(scene,W,H,t,HF,blds,objs,solid);const repaint=()=>GND.field();\n"+s[b:]
rep("phT+=raw;if(phT>.6){phT=0;ph^=1;tmat.map=tex[ph];tmat.needsUpdate=true}","")
a=s.index("clipSet();if(dirty[ph])");b=s.index("}",s.index("dirty[ph]=false",a))+1;s=s[:a]+"clipSet();"+s[b:]
# pohon, rumput, bunga
a=s.index("inst(new THREE.CylinderGeometry(.12,.18,1.1,6)");b=s.index("// rocks / stumps");s=s[:a]+"GY.trees(scene,trees,hAt);const RMP=GY.grass(scene);\n"+s[b:]
rep("const tufts=[];by('tuft').forEach(o=>{for(let i=0;i<3;i++)tufts.push({o,i})});","const tufts=[];")
a=s.index("inst(new THREE.IcosahedronGeometry(.11,0).translate(0,.28,0)");b=s.index("// fences");s=s[:a]+"GY.flowers(scene,by('flower'),hAt);\n"+s[b:]
rep("transparent:true,depthWrite:false});\nconst sgeo","transparent:true,depthWrite:false,visible:false});\nconst sgeo")
# cahaya
a=s.index("function lighting(h){");b=s.index("function indoorLight(){");s=s[:a]+"function lighting(h){LOOK.out(h,cal(G.day).s,wxOf(G.day),TG,.016)}\n"+s[b:]
a=s.index("function indoorLight(){");b=s.index("// ===== input =====");s=s[:a]+"function indoorLight(){LOOK.in(cur&&cur.cave,P)}\n"+s[b:]
rep(" R.render(scene,cam);\n"," LOOK.render(cam,TG,raw,world==='kota');gySound(raw);\n")
rep("R.setSize(w,h,false);cam.aspect","LOOK.size(w,h);cam.aspect")
rep("PV.r.render(PV.sc,PV.cam)","LOOK.portrait(PV.r,PV.sc,PV.cam)",s.count("PV.r.render(PV.sc,PV.cam)"))
rep("if(o===inter||o===far||o.isLight)return;","if(o===inter||o.isLight||o.isSprite||o.userData.noClip)return;")
rep("ms.forEach(m=>{if(m===tmat)return;","ms.forEach(m=>{if(m===GY.VC)return;m.clipShadows=true;");rep("clipP.normal.set(0,0,-1);clipP.constant=78}","clipP.normal.set(0,0,-1);clipP.constant=76.2}")
rep("(h>w?30:22):24","(h>w?30:21):21.5")
rep("#c{position:fixed;inset:0;width:100%;height:100%;display:block}","#c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;-webkit-user-select:none;user-select:none}")
# kamera bebas: geser = putar & naik-turun, cubit/roda = zoom
a=s.index("{const cv=$('c');let rd=false,lx=0;");b=s.index("addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();",a)
s=s[:a]+"""let camPitT=.70,camPit=.70,camZ=1,camLf=0;
/* kalau rumah menutupi pemain, kamera naik sedikit sendiri */
const camLift=(v,yaw,pit,D)=>{const S=Math.sin(yaw),C=Math.cos(yaw),nb=blds.filter(b=>!b.mh&&Math.abs(b.x+b.w/2-v.x)<14&&Math.abs(b.y+b.h/2-v.z)<14);if(!nb.length)return 0;for(let p=pit;p<1.25;p+=.06){const cp=Math.cos(p),sp=Math.sin(p);let hit=0;for(let d=.4;d<D&&!hit;d+=.35){const x=v.x+S*cp*d,y=v.y+sp*d,z=v.z+C*cp*d;if(y>v.y+6.5)break;for(const b of nb){const i=Math.min(x-b.x+.45,b.x+b.w+.45-x),j=Math.min(z-b.y+.45,b.y+b.h+.45-z);if(i>0&&j>0&&y<HF.hAt(b.x+b.w/2,b.y+b.h/2)+(b.hT?Math.min(b.hT,5.4)-1.5:2.7)+Math.min(1.5,Math.min(i,j)*.75)){hit=1;break}}}if(!hit)return p-pit}return Math.max(0,1.25-pit)};
const camClamp=()=>{camPitT=Math.max(.22,Math.min(1.25,camPitT));camZ=Math.max(.34,Math.min(1.4,camZ))};try{const c=JSON.parse(localStorage.getItem('lfhd2-kamera')||'null');if(c){camPitT=camPit=+c[0]||.70;camZ=+c[1]||1;camClamp()}}catch(e){}
const camSave=()=>{try{localStorage.setItem('lfhd2-kamera',JSON.stringify([+camPitT.toFixed(3),+camZ.toFixed(3)]))}catch(e){}};
{const cv=$('c'),pt=new Map();let pd=0,pa=0;const two=()=>{const[a,b]=[...pt.values()];return[Math.hypot(a.x-b.x,a.y-b.y),Math.atan2(b.y-a.y,b.x-a.x)]};
 cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pt.size===2)[pd,pa]=two()});
 cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(pt.size===1){const k=e.pointerType==='touch'?.0062:.0048;camYawT-=dx*k;camPitT+=dy*k*.8}else if(pt.size===2){const[d,a]=two();if(pd>10&&d>10)camZ*=pd/d;let r=a-pa;if(r>Math.PI)r-=2*Math.PI;if(r<-Math.PI)r+=2*Math.PI;camYawT+=r;pd=d;pa=a}camClamp()});
 for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(pt.delete(e.pointerId))camSave()});
 cv.addEventListener('wheel',e=>{e.preventDefault();camZ*=1+Math.sign(e.deltaY)*.08;camClamp();camSave()},{passive:false})}
"""+s[b:]
rep("if(k==='r'&&!paused)camYawT=0;","if(k==='r'&&!paused){camYawT=0;camPitT=.70;camZ=1;camSave()}")
rep("const yt=mode==='out'?camYawT:0;","const yt=mode==='in'?Math.max(-.7,Math.min(.7,camYawT)):camYawT;camPit+=((mode==='in'?Math.max(.55,camPitT):camPitT)-camPit)*Math.min(1,raw*9);")
i=s.index("const hc=camD*Math.cos(PHI)");j=s.index("cam.lookAt(TG)}",i);s=s[:i]+"const zD=camD*(mode==='in'?Math.max(.45,Math.min(1.1,camZ)):camZ),up=(1-Math.min(1,camZ))*.7;v3g.set(TG.x,TG.y+up+.25,TG.z);camLf+=((mode==='out'?camLift(v3g,camYaw,camPit,zD):0)-camLf)*Math.min(1,raw*5);const pt=camPit+camLf,hc=zD*Math.cos(pt);cam.position.set(TG.x+hc*Math.sin(camYaw),Math.max(v3g.y+zD*Math.sin(pt),mode==='out'?HF.hAt(TG.x+hc*Math.sin(camYaw),TG.z+hc*Math.cos(camYaw))+.7:.7,1.1),TG.z+hc*Math.cos(camYaw));cam.lookAt(v3g);GY.U.uPl.value.set(P.x,TG.y+.6,P.z,mode==='out'?1:0)}"+s[j+len("cam.lookAt(TG)}"):]
import re as _r
s,_n=_r.subn("Shift = lari \\(bisa capek\\) · M = peta","Shift = lari · geser layar = kamera · roda = zoom · M = peta",s);assert _n>=1,_n
# suara
rep("requestAnimationFrame(frame);boot();","""LOOK.lamps.push(...PTI.lamps);LOOK.findLamps(outdoor);outdoor.children.filter(o=>o.isSprite&&o.position.z<78).forEach(o=>BEACH.add(o));requestAnimationFrame(frame);boot();
let gyPh=0,gyT=0,gyF=null;
function gySound(raw){if(P.mv&&!paused&&mode!=='race'){gyPh+=raw*(runOn?5.4:3.2);if(gyPh>1){gyPh=0;const k=I(P.x|0,P.z|0),c=mode==='in'?9:t[k];Snd.sfx(c===2?'wade':c===9||DKG[k]?'wood':'step',mode==='in'?.6:1)}}else gyPh=.7;
 const fs=fish?fish.st:null;if(fs!==gyF){if(fs==='wait')Snd.sfx('plop');else if(fs==='bite')Snd.sfx('bite');gyF=fs}
 gyT+=raw;if(gyT>.5){gyT=0;const d=mode==='out'?HF.d(P.x,P.z):30,sea=mode==='out'?HF.sea(P.x,P.z):0;Snd.place(Math.max(0,1-Math.max(0,d)/9)*(sea>.4?1:.45),mode==='in');Snd.night(GY.U.uN.value)}}
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{Snd.unlock();Snd.start()},{passive:true});""")
rep("{t:'🏠 Pulang ke rumah (kalau nyangkut)',f:goHome}","{t:'🎵 Suara: '+(Snd.on?'HIDUP':'MATI')+' (ketuk untuk ganti)',stay:1,f:()=>{Snd.toggle();menuMain()}},{t:'✨ Grafik: '+['','RINGAN','SEDANG','BAGUS'][LOOK.level]+' (ketuk untuk ganti)',stay:1,f:()=>{LOOK.setLevel(LOOK.level%3+1,1);menuMain()}},{t:'🏠 Pulang ke rumah (kalau nyangkut)',f:goHome}")
rep("window.__m={openPanel,","window.__m={refreshPlots,LOOK,HF,GY,Snd,cam,TG,scene,R,openPanel,")
rep("</style>","#vig{display:none}</style>")
# ===== tahap 2: orang =====
rep("import {Snd} from '/games/farm-hd/baru/sound.js';","import {Snd} from '/games/farm-hd/baru/sound.js';import * as ORG from '/games/farm-hd/baru/orang.js';")
a=s.index("function buildChar(pal){const g=");b=s.index("const psh=GY.MSH(sgeo,smat)")
s=s[:a]+"""Object.assign(PF,{remi:{...PF.dewi},lena:{...PF.flora,shirt:'#6fae8a',hat:'#d8b060'},mei:{...PF.joy,shirt:'#ff9a5a',hair:'#4a2a1a'},bud:{...PF.sam,hat:null,hair:'#5a3a22',shirt:'#c9803a'}});ORG.tag(PF);const buildChar=pal=>ORG.make(pal),setOutfit=(ch,pal)=>ORG.outfit(ch,pal),mkNpc=(pal,sc)=>ORG.npc(pal,sc),npcMesh=(pal,sc)=>ORG.npc(pal,sc).g;
const DIRA=[Math.PI,-Math.PI/2,0,Math.PI/2];let gyRaw=.016,gyA=null;
function animChar(ch,dir,mv,an,dt,sit,ang){const tg=ang!=null?ang:DIRA[dir];if(ch===PL)return gyPlayer(mv,an,dt,sit,tg);
 if(ch===PV.ch)return ORG.step(ch,PV.mode==='talk'?'talk':'idle',dt,0);
 dt=gyRaw;let ps=ch.po||(sit?(ch.rider?'ride':'sitg'):mv?'walk':'idle');if(ps==='idle'){if(ch.nr){if(!ch.nt)ch.nt=1.5;if(ch.nt>.02){ch.nt=Math.max(.02,ch.nt-dt);ps='wave'}else if(paused)ps='talk'}else{ch.nt=0;ch.hp=(ch.hp??Math.random()*9)+dt;if(ch.hp%13>8)ps='hips'}}
 ORG.step(ch,ps,dt,tg,{mv,rate:5.6})}
const PL=buildChar(PALS[0]);PL.g.scale.setScalar(1.06);const pl=PL.g;scene.add(pl);ORG.initP(scene);const gyLn=ORG.mkLine(scene);let gyHold=null;
// aksi pemain: hoe, can, sow, harvest, pick, cheer, wave, fish, catch
function gyAct(k,o={}){if(gyA&&gyA.k===k&&k==='hoe'){gyA.t=.12;gyA.hit=0;return}gyStop();gyA=Object.assign({k,t:0,s:0},o)}
function gyStop(){gyA=null;gyLn.visible=false;if(gyHold){scene.remove(gyHold);gyHold=null}}
function gyShow(m,y){if(!gyHold){gyHold=m;scene.add(m)}const K=PL.K;gyHold.position.set(P.x,pl.position.y+(1.98+(K?K.p[0]*.8:0))*1.06+y,P.z+.05);gyHold.rotation.set(0,.12,Math.sin(gyA.t*14)*.12*Math.exp(-gyA.t))}
function gyPlayer(mv,an,dt,sit,tg){let ps='idle',ry=tg,op={mv:!!mv,ph:mv?an:undefined},tool=null;const T=ORG.toolsOf(PL),A=gyA;
 if(soakPose){gyStop();ps='soak';ry=0}else if(rowing){gyStop();ps='row';ry=P.z>41.7?0:Math.PI}else if(sit){gyStop();ps='ride'}
 else if(mv&&!(A&&A.k==='fish')){if(A&&A.t>.12)gyStop();ps=runOn?'run':runTired?'tired':'walk'}
 else if(A){A.t+=dt;op.at=A.t;const fx=Math.sin(tg),fz=Math.cos(tg),x=P.x+fx*.9,z=P.z+fz*.9,y=pl.position.y;
  if(A.k==='hoe'){tool='hoe';ps=A.t<.32?'hoeA':'hoeB';if(A.t>.43&&!A.hit){A.hit=1;Snd.sfx('dig');for(let i=0;i<9;i++)ORG.puff(x+ORG.rf(-.2,.2),y+.1,z+ORG.rf(-.15,.15),A.stone?['#8f8a84','#b3ada3','#6f6a66'][i%3]:['#6d4526','#855631','#5b3a20'][i%3],{vx:ORG.rf(-1,1),vy:ORG.rf(1.4,3),vz:ORG.rf(-.8,.8),g:-9,l:ORG.rf(.4,.7),s:ORG.rf(.07,.15),a:1})}if(A.t>.85)gyStop()}
  else if(A.k==='can'){tool='can';ps='pour';if(A.t>.2&&A.t<.95){T.can.sp.getWorldPosition(v3g);for(let i=0;i<2;i++)ORG.puff(v3g.x,v3g.y,v3g.z,'#a8ecff',{vx:fx*ORG.rf(.3,1)+ORG.rf(-.35,.35),vy:ORG.rf(-.1,.6),vz:fz*ORG.rf(.3,1)+ORG.rf(-.35,.35),g:-7,l:.5,s:ORG.rf(.05,.09),a:.95});if((A.d=(A.d||0)+dt)>.16){A.d=0;Snd.sfx('drip')}}if(A.t>1.1)gyStop()}
  else if(A.k==='sow'){ps='sow';if(A.t<.6&&Math.random()<dt*28)ORG.puff(x+ORG.rf(-.2,.2),y+.7,z+ORG.rf(-.1,.1),'#e8cf8a',{vx:fx*.6,vy:.5,vz:fz*.6,g:-6,l:.45,s:.045,a:1});if(A.t>.75)gyStop()}
  else if(A.k==='pick'){ps='pick';if(A.t>.55)gyStop()}
  else if(A.k==='harvest'){if(A.t<.38)ps='pick';else{ps='show';op.at=A.t-.38;if(!A.w){A.w=1;Snd.sfx('win',.7);ORG.dust(x,y,z,5,'#8a5a34')}ry=0;gyShow(gyHold||ORG.cropMesh(A.ty|0),.2);if(Math.random()<dt*9)ORG.puff(P.x+ORG.rf(-.6,.6),y+ORG.rf(1.6,2.5),P.z+.2,'#fff0a8',{l:.6,s:.04,vy:.4,hot:1.8,a:1})}if(A.t>1.6)gyStop()}
  else if(A.k==='cheer'||A.k==='wave'){ps=A.k;ry=A.k==='cheer'?0:ry;if(A.t>1.7)gyStop()}
  else if(A.k==='fish'){tool='rod';const R=T.rod.tp.rotation;if(!fish){gyStop();tool=null}else{ry=Math.atan2(bob.position.x-P.x,bob.position.z-P.z);
   if(A.t<.5){ps='castA';R.x=-.25;bob.visible=false}else if(A.t<.95){ps='castB';const u=(A.t-.5)/.45;R.x=.35*Math.sin(u*Math.PI);if(!A.w){A.w=1;Snd.sfx('sw')}bob.visible=false;A.ln=[u]}else{if(!A.p){A.p=1;ORG.splash(bob.position.x,bob.position.y,bob.position.z,8,.7);Snd.sfx('plop')}bob.visible=true;ps='hold';R.x=fish.st==='bite'?.42+Math.sin(A.t*40)*.05:.04;if(fish.st==='bite'&&Math.random()<dt*10)ORG.splash(bob.position.x,bob.position.y,bob.position.z,3,.5);A.ln=[1]}}}
  else if(A.k==='catch'){if(A.t<.75){tool='rod';ps='reel';ry=A.ry;T.rod.tp.rotation.x=.65+.2*Math.sin(A.t*9);if((A.d=(A.d||0)+dt)>.12){A.d=0;ORG.splash(A.x,A.y,A.z,3,.55);Snd.sfx('reel')}}else{ps='show';op.at=A.t-.75;ry=0;if(!A.w){A.w=1;ORG.splash(A.x,A.y,A.z,16,1.1);Snd.sfx('win')}gyShow(gyHold||ORG.fishMesh(A.n),.26);if(Math.random()<dt*8)ORG.puff(P.x+ORG.rf(-.7,.7),pl.position.y+ORG.rf(1.6,2.5),P.z+.2,'#fff0a8',{l:.6,s:.04,vy:.4,hot:1.8,a:1})}if(A.t>2.7)gyStop()}}
 for(const k in T)T[k].g.visible=k===tool;const K=ORG.step(PL,ps,dt,ry,op);
 if(gyA&&gyA.k==='fish'&&gyA.ln&&fish){pl.updateMatrixWorld(true);const u=gyA.ln[0],b=bob.position;if(u>=1)ORG.line(gyLn,T.rod.tip,b.x,b.y,b.z,fish.st==='bite'?0:.18);else{T.rod.tip.getWorldPosition(v3g);ORG.line(gyLn,T.rod.tip,v3g.x+(b.x-v3g.x)*u,v3g.y+(b.y-v3g.y)*u+Math.sin(u*Math.PI)*1.1,v3g.z+(b.z-v3g.z)*u,-.1)}}
 else if(gyA&&gyA.k==='catch'&&gyA.t<.75){pl.updateMatrixWorld(true);ORG.line(gyLn,T.rod.tip,gyA.x,gyA.y,gyA.z,0)}else gyLn.visible=false}
const v3g=new THREE.Vector3();
"""+s[b:]
rep("setOutfit(PV.ch,{shirt:p.shirt,pants:p.pants,hat:p.hat,hair:p.hair,skin:p.skin})","setOutfit(PV.ch,p)")
rep("new THREE.HemisphereLight('#ffffff','#a89878',1.1)","new THREE.HemisphereLight('#ffffff','#c9ad8c',2.1)");rep("const dl=new THREE.DirectionalLight('#fff',1.2)","const dl=new THREE.DirectionalLight('#fff4e0',2.3)")
rep("const ch=buildChar(palOf(f));ch.g.scale.setScalar(.9);","const ch=buildChar(palOf(f));ch.g.scale.setScalar(1.06);ch.rider=1;")
rep("q.rotation.x=1.15;return q","q.rotation.x=1.15;q.userData.pose='swim';return q")
# warga
for n,o,k in(('Artist Remi','dewi','remi'),('Merchant Lena','flora','lena'),('Tourist Mei','joy','mei'),('Porter Bud','sam','bud')):rep("{n:'%s',pf:'%s'"%(n,o),"{n:'%s',pf:'%s'"%(n,k))
rep("o.g.rotation.x=lie?-Math.PI/2:0;o.g.rotation.y=lie?.9:0;","")
rep("o.g.position.set(o.x,hAt(o.x,o.z)+(lie","o.g.position.set(o.x+(lie?.3:0),hAt(o.x,o.z)+(lie")
rep("?-.72:-.3):0),o.z);","?-.72:-.3):0),o.z+(lie?.58:0));")
rep("(lie?.22:sit?(o.x>59.8&&o.x<67.2&&o.z>3.8&&o.z<8.2?-.72:-.3):0)","(lie?.27:sit?(o.x>59.8&&o.x<67.2&&o.z>3.8&&o.z<8.2?-.56:0):0)")
rep("animChar(o.ch,0,mv,o.an,dt,!!sit,o.fa);o.lb.visible","o.ch.nr=near&&!fx;o.ch.po=lie?'lie':sit?(o.x>59.8&&o.x<67.2&&o.z<8.2?'soak':fx.rod?'sitfish':DKG[(o.z|0)*W+(o.x|0)]?'sit':'sitg'):null;if(lie)o.fa=-Math.PI/2;animChar(o.ch,0,mv,o.an,dt,!!sit,o.fa);o.lb.visible")
a=s.index("if(fx&&fx.rod){if(!o.rod){");b=s.index("else if(o.rod){o.rod.visible=false;o.bob.visible=false}",a)
s=s[:a]+"if(fx&&fx.rod){const T=ORG.toolsOf(o.ch);if(!o.rod){o.rod=T.rod.g;o.rod.rotation.x=2.25;o.ln=ORG.mkLine(outdoor);o.bob=GY.MSH(new THREE.SphereGeometry(.09,8,6),GY.LM({color:'#e83a3a'}));outdoor.add(o.bob)}T.rod.g.visible=true;o.bob.visible=true;const bx=o.x+Math.sin(o.fa)*3.4-.5,bz=o.z+Math.cos(o.fa)*3.4;o.bob.position.set(bx,HF.lvl(bx,bz)+.05+Math.sin(performance.now()/500)*.03,bz);o.g.updateMatrixWorld(true);ORG.line(o.ln,T.rod.tip,bx,o.bob.position.y,bz,.25)}else if(o.rod){o.rod.visible=false;o.bob.visible=false;o.ln.visible=false}"+s[b+len("else if(o.rod){o.rod.visible=false;o.bob.visible=false}"):]
s=s.replace("if(o.bob)o.bob.visible=false;","if(o.bob){o.bob.visible=false;o.ln.visible=false}")
s=s.replace("[40.2,77.3]","[40.2,77.74]").replace("[43.8,77.3]","[43.8,77.74]")
rep("standY-(soakPose?.8+","standY-(soakPose?.48+")
s=s.replace("lb.position.y=2.15;","lb.position.y=2.6;");rep("lb.position.y=2.3;lb.visible=false;","lb.position.y=2.6*(d.s?.8:1);lb.visible=false;")
# aksi bertani, mancing, tambang
rep("if(kindAt(kk)===kd&&applyKind(kd,kk))c++}refreshPlots()};","if(kd==='harvest'&&!i)hty=(plots.get(kk)||{}).ty|0;if(kindAt(kk)===kd&&applyKind(kd,kk))c++}gyAct(kd==='water'?'can':kd==='plant'?'sow':kd==='harvest'?'harvest':'hoe',{ty:hty,stone:kd==='clear'});setTimeout(refreshPlots,kd==='hoe'?430:kd==='water'?500:kd==='harvest'?330:250)};let hty=0;")
rep("key:FISH[z]?z:'Danau',tx,tz};bob.visible=true;","key:FISH[z]?z:'Danau',tx,tz};{const d=DIRS[P.dir];let q=1.6;while(q>0){const i=I((tx+.5+d[0]*q)|0,(tz+.5+d[1]*q)|0);if(t[i]===2||t[i]===8)break;q-=.8}q=Math.max(0,q);fish.bx=tx+.5+d[0]*q;fish.bz=tz+.5+d[1]*q}bob.visible=false;gyAct('fish');")
a=s.index("function fishStep(dt){");b=s.index("// ",a);f=s[a:b];assert "const bx=fish.tx+.5,bz=fish.tz+.5;" in f
f=f.replace("const bx=fish.tx+.5,bz=fish.tz+.5;","const bx=fish.bx,bz=fish.bz,wy=HF.lvl(bx,bz);").replace("hAt(bx,bz)","wy");s=s[:a]+f+s[b:]
rep("G.col[f[0]]=(G.col[f[0]]||0)+1;","G.col[f[0]]=(G.col[f[0]]||0)+1;gyAct('catch',{n:f[0],x:bob.position.x,y:bob.position.y,z:bob.position.z,ry:Math.atan2(bob.position.x-P.x,bob.position.z-P.z)});")
rep("const doAct=()=>{const a=actionNow();if(a)a.f()};","const doAct=()=>{const a=actionNow();if(a){if(/Pakan|Perah|Sikat|Elus|Cukur|Ambil|pakan|telur|susu/.test(a.l))gyAct('pick');else if(mode==='in'&&/Tambang/.test(a.l))gyAct('hoe',{stone:1});a.f()}};")
rep("pr=prizes[rank-1]||0;G.done[evKey(e)]=1;G.wal+=pr;","pr=prizes[rank-1]||0;G.done[evKey(e)]=1;G.wal+=pr;if(pr)gyAct('cheer');")
rep("Snd.sfx(c===2?'wade':c===9||DKG[k]?'wood':'step',mode==='in'?.6:1)}","Snd.sfx(c===2?'wade':c===9||DKG[k]?'wood':'step',mode==='in'?.6:1);if(mode==='out'&&!mounted){if(c===2)ORG.splash(P.x,HF.lvl(P.x,P.z),P.z,5,.5);else if(runOn)ORG.dust(P.x,pl.position.y,P.z,3,c===3?'#ecd3a2':c===1?'#d9b483':c===7?'#d8d0c4':'#a9c97e')}}")
rep("LOOK.render(cam,TG,raw,world==='kota');gySound(raw);","if(gyW<1e6&&++gyW%8===0&&!ORG.siap(R))gyW=1e6;gyRaw=raw;ORG.liveStep(raw,P.x,P.z,mode==='in');ORG.stepP(raw,cv.height,cam.fov);LOOK.render(cam,TG,raw,world==='kota');gySound(raw);")
rep("if(fs==='wait')Snd.sfx('plop');else if(fs==='bite')","if(fs==='bite')")
rep("window.__m={refreshPlots,","window.__m={get camK(){return[camYawT,camPitT,camZ]},setCam:(y,p,z)=>{camYawT=camYaw=y;camPitT=camPit=p;camZ=z},PF,gyAct,get gyA(){return gyA},PL,ORG,refreshPlots,")
rep("R.localClippingEnabled=true;clipWalk(scene);","R.localClippingEnabled=true;clipWalk(scene);LOOK.siapkan(scene,cam,inter);")
# ===== tahap 3: pantai & pelabuhan =====
rep("import * as ORG from '/games/farm-hd/baru/orang.js';","import * as ORG from '/games/farm-hd/baru/orang.js';import * as PTI from '/games/farm-hd/baru/pantai.js';import * as KB from '/games/farm-hd/baru/kebun.js';import * as HWN from '/games/farm-hd/baru/hewan.js';")
# dermaga kapal: pasir dulu (67-69), dek 12 petak ke laut (70-81)
rep("for(let y=67;y<=73;y++)for(let x=59;x<=60;x++)DKG[I(x,y)]=1;","for(let y=67;y<=69;y++)for(let x=59;x<=60;x++)set(x,y,3);for(let y=70;y<=81;y++)for(let x=59;x<=60;x++){if(y<78)set(x,y,9);DKG[I(x,y)]=1}for(let y=81;y<=86;y++)for(let x=54;x<=55;x++)DKG[I(x,y)]=1;")
rep("for(let y=69;y<=73;y++)for(let x=52;x<=53;x++)t[I(x,y)]=2;","for(let y=71;y<=77;y++)for(let x=56;x<=64;x++)if(x!==59&&x!==60)t[I(x,y)]=y===71?2:8;for(let y=70;y<=81;y++){for(const x of[58,61])solid[I(x,y)]=1;solid[I(59,y)]=solid[I(60,y)]=0}solid[I(59,82)]=solid[I(60,82)]=1;for(let y=81;y<=86;y++)solid[I(53,y)]=solid[I(56,y)]=1;for(const[x,y]of[...PTI.SOLID,...KB.SOLID])solid[I(x,y)]=1;")
rep("?bdH(BRS[bk-1],x):DKG[k]?.1:HF.hAt(x,z)};","?bdH(BRS[bk-1],x):DKG[k]?PTI.deckH(x,z):HF.hAt(x,z)};")
s=s.replace("['Kota Pelabuhan',22,86,125,115]","['Pantai',57,60,62,84],['Kota Pelabuhan',22,80,125,115]")
rep("const inReg=y=>world==='kota'?y>=78:y<78;","const inReg=y=>world==='kota'?y>=84:y<82;")
rep("P.z>=68.6&&P.z<80&&Math.abs(P.x-59.8)<2.2","P.z>=72&&P.z<83&&Math.abs(P.x-60)<1.6")
rep("P.x=59.8;P.z=69.4","P.x=59.9;P.z=77.6");rep("P.z>=84&&P.z<=88.4&&Math.abs(P.x-55)<2.2","P.z>=80&&P.z<=88.4&&Math.abs(P.x-55)<2.2");rep("P.x=55.5;P.z=88.2","P.x=55;P.z=83.4")
# buang aset lama
a=s.index("{const gP=new THREE.Group(),bx=(w,h,d,x,y,z,col)");b=s.index("const obst=new Map();",a);s=s[:a]+"const BEACH=PTI.build(HF,(x,z)=>{const k=I(x|0,z|0);return t[k]===3&&!solid[k]&&!(x>35.5&&x<51.5&&z>62.5&&z<70.5)});scene.add(BEACH,BEACH.userData.kota);const KG=new THREE.Group();BEACH.add(KG);\n"+s[b:]
a=s.index("{const UC=['#e0463a','#3a8fd8','#e8c040'];");b=s.index("const rg=(p,r)=>",a);s=s[:a]+s[b:]
rep("b.dx=b.x+b.di;b.dy=","if(b.name==='Stasiun Pelabuhan')b.di=2.5;else if(b.name==='Gubuk Pantai')b.di=1.5;b.dx=b.x+b.di;b.dy=")
rep(" const wm=hm(b.wall),mats="," if(key==='Stasiun Pelabuhan'||key==='Gubuk Pantai'){const el3=document.createElement('div');el3.className='lb';el3.textContent=b.lab||b.name;lbEl.appendChild(el3);labels.push({el:el3,pos:new THREE.Vector3(cx,key==='Gubuk Pantai'?4.6:5.4,cz)});return}\n const wm=hm(b.wall),mats=")
# kapal layar
a=s.index("const mkBoat=()=>{");b=s.index("const boat=mkBoat()",a);s=s[:a]+"const mkBoat=()=>{const o=PTI.mkBoat();outdoor.add(o);return o};\n"+s[b:]
rep("BPI=[[57.6,77.9],[57.6,72.3]]","BPI=[[30,104],[50,96],[57.1,88],[57.1,77.6]]");rep("[57.6,79.6],[57.6,82.5]","[57.3,79.0],[57.3,83.4]")
rep("bt.visible=!!st&&mode==='out';if(!st)return;","bt.visible=!!st&&mode==='out'&&(world==='kota')===!!o;if(!bt.visible)return;")
rep("bt.position.set(pp.x,.1+Math.sin(tm+o)*.05,pp.z)","bt.userData.to=pp;if(!bt.userData.on||bt.userData.on<performance.now()-3000){bt.position.set(pp.x,0,pp.z);bt.userData.ry=pp.ry}bt.userData.on=performance.now()")
rep("bt.scale.setScalar(1);bt.rotation.y=pp.ry});","});")
# warga: voli, kursi pantai
VT="[%d,%d,rg([43.5,66.5],6),{fix:%s,voli:%d}]"
def vol(i,fx):return ",".join(VT%(q[0],q[1],fx,i) for q in((540,660),(1030,1130)))
rep("w:[[480,1200]],r:[84,27,102,36]}","w:[[480,1200]],r:[84,27,102,36],alt:[%s]}"%vol(0,"[38.6,64.9]"))
rep("{n:'Kid Dylan',pf:'dika',s:.7,h:['Rumah Warga',35],w:[[480,1200]],r:[84,28,104,38],alt:[[840,1020,rg(BS[1],3)]]","{n:'Kid Dylan',pf:'dika',s:.7,h:['Rumah Warga',35],w:[[480,1200]],r:[84,28,104,38],alt:[[840,1020,rg(BS[1],3)],%s]"%vol(2,"[48.4,68.1]"))
rep("alt:[[840,1020,[50,60,58,62]]]","alt:[[840,1020,[50,60,58,62]],%s]"%vol(3,"[48.9,64.9]"))
rep("alt:[[1170,1440,[81,25,105,39]],","alt:[%s,[1170,1440,[81,25,105,39]],"%vol(1,"[39.2,68.1]"))
rep("{fix:[BS[0][0]+.15,BS[0][1]+1.55],pose:'lie'}","{fix:[47.5,74.75],pose:'lie',ry:.25,y:.40}")
rep("{fix:[BS[2][0]+.2,BS[2][1]+1.2],pose:'sit'}","{fix:[52.25,74.75],pose:'sit',fa:-.3,y:.24,dud:1}")
rep("(lie?.3:0),hAt","0,hAt");rep("+(lie?.58:0));",");")
rep("(lie?.27:sit?","(fx&&fx.y!=null?fx.y:fx&&fx.voli!=null?(o.vy||0):sit?")
rep("if(lie)o.fa=-Math.PI/2;","if(lie)o.fa=fx.ry||0;if(fx&&fx.dud)o.ch.po='sit';if(fx&&fx.voli!=null&&o.vp){o.ch.po=o.vp;o.ch.nr=false}")
rep("function npcStep(dt){","let gyW=0;const VOLI=PTI.voli(ORG,HF,Snd);outdoor.add(VOLI.ball);\nfunction npcStep(dt){{const L=[];for(const o of NP)if(o.st==='out'&&o.fixed&&o.fixed.voli!=null)L[o.fixed.voli]=o;const on=mode==='out'&&world==='island'&&L.filter(Boolean).length===4&&Math.hypot(P.x-43.5,P.z-66.5)<34;VOLI.step(dt,on?L:[],Math.hypot(P.x-43.5,P.z-66.5)<11)}")
rep("if(fx&&!lie)o.fa=fx.fa!=null?","if(fx&&!lie&&fx.voli==null)o.fa=fx.fa!=null?")
rep("gyRaw=raw;ORG.liveStep","""GND.farI.visible=BEACH.visible=world==='island';GND.farK.visible=world==='kota';BEACH.userData.kota.visible=world==='kota';if(mode==='out'){const T=performance.now()/1000;[boat,boatK].forEach((b,i)=>{const u=b.userData;if(!b.visible||!u.to)return;const k=1-Math.exp(-raw*1.6),dy=((u.to.ry-u.ry+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;b.position.x+=(u.to.x-b.position.x)*k;b.position.z+=(u.to.z-b.position.z)*k;u.ry+=dy*k;b.position.y=.0+.05*Math.sin(T*1.05+i);b.rotation.set(.018*Math.sin(T*.9+1),u.ry,.035*Math.sin(T*.8))});
  if(world==='island'&&Math.hypot(P.x-PTI.FIRE[0],P.z-PTI.FIRE[1])<16&&Math.random()<raw*26)ORG.puff(PTI.FIRE[0]+ORG.rf(-.16,.16),.35,PTI.FIRE[1]+ORG.rf(-.16,.16),['#ff9a3a','#ffc24a','#ff6a2a'][Math.random()*3|0],{vy:ORG.rf(.7,1.3),vx:ORG.rf(-.1,.1),l:ORG.rf(.4,.8),s:ORG.rf(.1,.2),gr:-.18,hot:1.6,a:.9})}
 gyRaw=raw;ORG.liveStep""")
rep("window.__m={get camK()","window.__m={BEACH,VOLI,get camK()")
# ===== tahap 4: kebun & peternakan =====
rep(" if(key==='Stasiun Pelabuhan'||key==='Gubuk Pantai'){const el3="," {const kk=KB.kunci(b,key);if(kk){const y0=hAt(cx,cz),hh=KB.bangun(KG,b,kk,y0),el3=document.createElement('div');el3.className='lb';el3.textContent=b.lab||b.name;lbEl.appendChild(el3);labels.push({el:el3,pos:new THREE.Vector3(cx,y0+hh,cz)});return}}\n if(key==='Stasiun Pelabuhan'||key==='Gubuk Pantai'){const el3=")
a=s.index("// fences\n");b=s.index("{const fo=new THREE.Group(),M=(g,c,o)=>",a);s=s[:a]+"KB.hias(KG,hAt);\n"+s[b:]
# tanaman
a=s.index("const sprM=GY.IMS(");b=s.index("const TYC=",a);s=s[:a]+"const TNM=KB.tanaman(KG,FL);\n"+s[b:]
a=s.index("const TYC=");b=s.index("function refreshPlots(){",a);s=s[:a]+s[b:]
a=s.index("function refreshPlots(){");b=s.index("const code=p.st===0?6",a);s=s[:a]+"function refreshPlots(){TNM(plots,hAt);FL.forEach(f=>{const p=plots.get(f.k);"+s[b:]
rep("t[f.k]=code;repaint()}});\n sprM.instanceMatrix.needsUpdate=pkM.instanceMatrix.needsUpdate=stM.instanceMatrix.needsUpdate=true;sprM.instanceColor.needsUpdate=pkM.instanceColor.needsUpdate=true}","t[f.k]=code;repaint()}})}")
# hewan
a=s.index("function mkCow(v){");b=s.index("const HCOL=",a);s=s[:a]+"const{mkCow,mkHorse,mkChicken,mkSheep,mkGoat,mkElephant,mkGiraffe,mkCat,mkDog}=HWN;\n"+s[b:]
a=s.index("function mkHorse(ci){");b=s.index("const dogMesh=col=>",a);s=s[:a]+s[b:]
rep("function bake(g){","function bake(g){if(g.userData.jd)return g;");rep("function bakeVC(g,mat){","function bakeVC(g,mat){if(g.userData.jd)return g;")
rep("if(u.h&&c.k!=='kuda')u.h.rotation.z=Math.sin(tm*1.2+c.mv)*.08+(moving?0:-.15*Math.max(0,Math.sin(tm*.5+c.ry)))}}","HWN.kepala(m,c,tm,moving,dt)}}")
rep("if(u.h&&c.k!=='kuda')u.h.rotation.z=Math.sin(tm*1.2+c.mv)*.08}}","HWN.kepala(c.m,c,tm,moving,dt)}}")
# kandang & kuda Rancho Elias
a=s.index("{const g=new THREE.Group(),Mm=(geo,c)=>GY.MSH(geo,GY.LM({color:c}));\n g.add(Mm(new THREE.BoxGeometry(8,1.9,3)");b=s.index("for(let y=8;y<=10;y++)for(let x=78;x<=85;x++)sol(x,y)}",a);s=s[:a]+"{"+s[b:]
a=s.index(" setInterval(()=>{const on=mode==='out'&&world==='island';for(const h of RH)");b=s.index("// halaman rumah warga",a);s=s[:a]+"""}
const rhStep=dt=>{const on=mode==='out'&&world==='island'&&Math.hypot(P.x-83,P.z-15)<34;for(const h of RH){h.m.visible=on;if(!on)continue;const dx=h.tx-h.x,dz=h.tz-h.z,d=Math.hypot(dx,dz),go=d>.12;if(go){const k=Math.min(d,.7*dt);h.x+=dx/d*k;h.z+=dz/d*k;h.ph=(h.ph||0)+dt*4.6;const df=((Math.atan2(-dz,dx)-h.m.rotation.y+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;h.m.rotation.y+=df*Math.min(1,dt*5)}else{h.wt-=dt;if(h.wt<0){h.wt=2+Math.random()*5;h.tx=79.5+Math.random()*6;h.tz=14.6+Math.random()*2}}legsAnim(h.m,h.ph||0,go?.42:0);h.m.userData.t.rotation.x=Math.sin(performance.now()/330+h.x)*.25;h.m.position.set(h.x,hAt(h.x,h.z),h.z)}};
"""+s[b:]
rep("gyRaw=raw;ORG.liveStep","rhStep(raw);gyRaw=raw;ORG.liveStep")
# halaman rumah warga: pagar, bunga, batu, tunggul yang dulu tidak pernah tergambar
rep("{const B=(n,ox)=>blds.find(q=>q.name===n&&(ox===undefined||(q.ox??q.x)===ox));","{const n0=objs.length,B=(n,ox)=>blds.find(q=>q.name===n&&(ox===undefined||(q.ox??q.x)===ox));")
rep("yard(B('Rumah Warga',64),'bunga')}","yard(B('Rumah Warga',64),'bunga');const N=objs.slice(n0);GY.flowers(KG,N.filter(o=>o.k==='flower').map((o,i)=>({...o,v:(i*.27)%1})),hAt);inst(rockGeo,rockMat,N.filter(o=>o.k==='rock'),rockFn);inst(stGeo,stMat,N.filter(o=>o.k==='stump'),stFn);KB.pagar(KG,by,hAt)}")
rep("window.__m={BEACH,","window.__m={KB,HWN,RH,KG,BEACH,")
# ===== tahap 5: alun-alun, rumah warga, jembatan, onsen, tenda =====
rep("import * as HWN from '/games/farm-hd/baru/hewan.js';","import * as HWN from '/games/farm-hd/baru/hewan.js';import * as DS from '/games/farm-hd/baru/desa.js';")
rep("const kk=KB.kunci(b,key);","const kk=KB.kunci(b,key)||DS.kunci(b,key);")
def cut(x,y,new='',after=0):
    global s
    a=s.index(x,after);b=s.index(y,a);s=s[:a]+new+s[b:]
cut("{const gB=new THREE.Group(),bx=(w,h,d,x,y,z,col,rz)=>","const BEACH=PTI.build(")
cut(" // lantai melingkar bermotif"," {const st=(x,z,c1)=>")
cut(" for(const[bx,bz,r]of[[90.5,34.5,0],[96.5,34.5,0]","// race track props","}\n")
cut("{const wood=L('#8d5f30');","// buildings\n","DS.alun(KG,hAt);DS.lomba(KG,hAt);DS.jembatan(KG,BRS,bdH);\n")
# tenda kurcaci
cut(" const stripe=(a,b2)=>{"," for(let y=Math.floor(TZ-3)"," g.scale.setScalar(.7);g.position.set(TX,hAt(TX,TZ),TZ);scene.add(g);DS.tenda(KG,TX,TZ,hAt);\n")
rep(" window.__tent=fl}","}")
cut("const g=new THREE.Group(),Mm=(geo,c)=>GY.MSH(geo,GY.LM({color:c}));g.add(Mm(new THREE.BoxGeometry(1.0,.28,2.3)","g.position.set(x,BY,z)","const g=DS.perahu();")
# onsen
cut(" const rim=(x,z,w,d)=>"," for(let x=56;x<=68;x++){sol(x,1)"," DS.onsen(KG,hAt,hy);\n")
cut(" for(const x of[60.9,63.1]){const p=Mm(","for(let y=1;y<=3;y++)for(let x=56;x<=58;x++)sol(x,y);"," ")
cut(" const bn=new THREE.Group();bn.add(Mm(new THREE.BoxGeometry(1.7","sol(66,2);sol(67,2);"," ")
cut("{const l=new THREE.Group();l.add(Mm(new THREE.CylinderGeometry(.06,.08,1.5","sol(Math.floor(lx),Math.floor(lz))}","{")
# panggung
cut("{const g=new THREE.Group(),Mm=(geo,c)=>GY.MSH(geo,GY.LM({color:c}));\n g.add(Mm(new THREE.BoxGeometry(6,.55,2.2)","for(let y=26;y<=27;y++)for(let x=90;x<=96;x++)sol(x,y)}","{")
rep("rhStep(raw);gyRaw=raw;","rhStep(raw);if(mode==='out'&&world==='island')DS.percik(ORG,raw,P,hAt(93.5,36));DS.hantu(raw,blds,cam,P,hAt(P.x,P.z),mode==='out'&&world==='island');gyRaw=raw;")
rep("kind==='kuda'?bake(mkHorse())","kind==='kuda'?bake(mkHorse(mine?G.horse.c|0:[0,1,2,3,0][i]))")
rep("[...PTI.SOLID,...KB.SOLID]","[...PTI.SOLID,...KB.SOLID,...DS.SOLID]")
rep("window.__m={KB,","window.__m={DS,KB,")
rep("LOOK.siapkan(scene,cam,inter);","{const h=DS.hantuSiap(blds);LOOK.siapkan(scene,cam,inter);h()}")
rep("if(b.name==='Stasiun Pelabuhan')b.di=2.5;","if(PTI.MH[b.name]){b.mh=PTI.MH[b.name];b.hT=b.name==='Gubuk Pantai'?4.1:4.7}if(b.name==='Stasiun Pelabuhan')b.di=2.5;")
rep("for(let y=26;y<=27;y++)for(let x=90;x<=96;x++)sol(x,y)","")
# ===== tahap 6: Kota Pelabuhan =====
rep("import * as DS from '/games/farm-hd/baru/desa.js';","import * as DS from '/games/farm-hd/baru/desa.js';import * as KT from '/games/farm-hd/baru/kota.js';")
rep("const kk=KB.kunci(b,key)||DS.kunci(b,key);","const kk=KB.kunci(b,key)||DS.kunci(b,key)||KT.kunci(b);")
rep("KB.bangun(KG,b,kk,y0)","KB.bangun(b.y>=78?KTG:KG,b,kk,y0)")
rep("const KG=new THREE.Group();BEACH.add(KG);","const KG=new THREE.Group();BEACH.add(KG);const KTG=new THREE.Group();scene.add(KTG);")
rep("BEACH.userData.kota.visible=world==='kota';","BEACH.userData.kota.visible=KTG.visible=world==='kota';")
rep("resv(28,86,102,116);","for(let y=93;y<=105;y++)for(let x=34;x<=81;x++){const k=I(x,y);if(t[k]===0&&(y<=102||y===105&&x<72)&&!(y===93&&x>80))t[k]=7}for(let y=88;y<=92;y++)for(let x=42;x<=74;x++)if(t[I(x,y)]===0)t[I(x,y)]=7;resv(28,86,102,116);")
cut("{const fo=new THREE.Group(),M=(g,c,o)=>GY.MSH(","// race track props","KT.kota(KTG,hAt);\n")
rep("[...PTI.SOLID,...KB.SOLID,...DS.SOLID]","[...PTI.SOLID,...KB.SOLID,...DS.SOLID,...KT.SOLID]")
rep("mode==='out'&&world==='island');gyRaw=raw;","mode==='out');if(mode==='out'&&world==='kota')KT.percik(ORG,raw,P,hAt(55,96));gyRaw=raw;")
rep("window.__m={DS,","window.__m={DS,KTG,")
rep("R.localClippingEnabled=true;","R.localClippingEnabled=true;R.domElement.addEventListener('webglcontextrestored',()=>location.reload());")
# ===== tahap 7: bagian dalam =====
rep("import * as KT from '/games/farm-hd/baru/kota.js';","import * as KT from '/games/farm-hd/baru/kota.js';import * as RU from '/games/farm-hd/baru/ruang.js';")
rep("function floorTex(c,w,h){","RU.tambah(ROOMS);\nfunction floorTex(c,w,h){")
rep("ROOMS[b.name]:houseRoom(b),w=D.w","ROOMS[b.name]:RU.warga(houseRoom(b),b),w=D.w")
cut(" const fl=GY.MSH(new THREE.PlaneGeometry(w,h)"," const dx=w>>1;"," const RQ=RU.mulai(g,b,D);\n")
cut("bx(g,dx,.45,.2,D.wl"," for(let i=0;i<w;i++)sol[(h-1)*w+i]=1;","\n")
rep("it.name=it.npc}else buildItem(g,it);items.push(it)});","it.name=it.npc}else if(it.k==='ore')RU.batu(g,it);else RU.benda(RQ,it);items.push(it)});RU.selesai(g,RQ);")
rep("LOOK.in(cur&&cur.cave,P)","LOOK.in(cur&&cur.cave,P,cur&&cur.group.userData.lp,RU.waktu(G.min/60,wxOf(G.day)>0&&wxOf(G.day)<3))")
# ===== rumah bersekat & bertingkat =====
rep("if(b.name==='Rumah Kakek'){const lv=houseLv(),old=roomCache[key];if(old&&old.lv!==lv){inter.remove(old.group);delete roomCache[key]}const D0=ROOMS[key];D0.it=D0.it.filter(i=>!i.x2);if(lv>=1)D0.it.push({k:'bed',x:4,y:1,w:2,h:2,id:'bed',lab:'Tidur',x2:1});if(lv>=2)D0.it.push({k:'bed',x:1,y:5,w:2,h:2,id:'bed',lab:'Tidur',x2:1})}",
 "if(b.name==='Rumah Kakek'){const lv=houseLv(),old=roomCache[key];if(old&&old.lv!==lv){inter.remove(old.group);old.group.traverse(m=>m.geometry&&m.geometry.dispose());delete roomCache[key]}}")
rep("function buildRoom(b){const key=b.name==='Rumah Warga'?b.name+b.x:b.name;","function buildRoom(b){const key=(b.name==='Rumah Warga'?b.name+b.x:b.name)+(b.lt===2?'#2':'');")
rep("const D=(ROOMS[b.name]&&","const DR=RU.denah(b,houseLv(),VIL,KID),D=DR?DR:(ROOMS[b.name]&&")
rep("if(it.k!=='rug')for(let j=0;j<ih;j++)","if(it.k!=='rug'&&it.k!=='mainan'&&it.k!=='catlukis'&&!it.ns&&!it.tp)for(let j=0;j<ih;j++)")
rep("lv:b.name==='Rumah Kakek'?houseLv():0};","lv:b.name==='Rumah Kakek'?houseLv():0,b,dn:D.dn,tg:D.it.some(i=>i.k==='tangga'||i.k==='turun'),lt:D.dn?D.lt||1:0,dd:D.pt&&RU.kotak(D),eb:D.pt&&RU.batasPetak(D)};")
rep("const itemAt=(r,x,z)=>r.items.find(it=>x>=it.x","const itemAt=(r,x,z)=>(r.dn&&r.items.find(it=>it.m&&it.m.visible&&Math.hypot(it.m.position.x-x,it.m.position.z-z)<.8))||r.items.find(it=>!it.ns&&x>=it.x")
rep("const hit=(x,z)=>blockedAny","const hit=(x,z)=>mode==='in'&&cur.dd&&RU.kena(cur.dd,x,z)||blockedAny")
rep("function exitRoom(){if(","function exitRoom(){if(cur&&cur.lt===2)tangga(1,1);else if(")
rep("else if(mode==='in'&&!busy&&ay>.3&&","else if(mode==='in'&&!busy&&cur.lt!==2&&ay>.3&&")
rep("const oreText=()=>",open(D+'/npc_denah.js').read()+"const oreText=()=>")
rep("Dd=Math.min(36,Math.max((w+1.5)/(2*.3057*a),(h+3)/(2*.3057)*.72))}","Dd=Math.min(36,Math.max((w+1.5)/(2*.3057*a),(h+3)/(2*.3057)*.72));const zk=Math.max(0,Math.min(1,(1-camZ)*1.8));if(cur.dn||zk){const k=Math.max(zk,cur.dn?.22:0);tx2+=(P.x-tx2)*k;tz2+=(P.z-tz2)*k}if(cur.lt===2){const u=Math.max(0,Math.min(1,(P.z-6.2)/1.3));tz2+=u*2.7;Dd+=u*1.5}if(TK){tx2=(P.x+TK.x)/2;tz2=(P.z+TK.z)/2+.75;Dd=Math.min(Dd*.72,10.5)}}")
rep("Dd=cam.userData.D}","Dd=cam.userData.D;if(TK){tx2=(P.x+TK.x)/2;tz2=(P.z+TK.z)/2+.9;Dd=Math.min(Dd*.72,Dd-3)}}")
rep("function closeDlg(){","function closeDlg(){fokusLepas();KBR.i=-1;")
rep("function dlg(title,text,btns){paused=true;","function dlg(title,text,btns){paused=true;clearInterval(ktT);ktT=0;$('dx').onclick=null;")
rep("e.className='btn';e.textContent=o.t;const pm","e.className='btn'+(o.off?' off':'')+(/^(Tutup|Nanti|Kembali|Batal)/.test(o.t)?' tt':'');e.textContent=o.t;const pm")
rep("dlgE._pvf=0},0);PV.first=[em,pm[1]]}}}","dlgE._pvf=0},0);PV.first=[em,pm[1]]}}if(pm&&!o.pv)e.addEventListener('pilih',()=>pvEmoji(pvEm(pm[1])||ICN(pm[1])||'📦',pm[1]));}")
rep("pvEmoji(PV.first[0],PV.first[1])}}PV.first=null}","pvEmoji(PV.first[0],PV.first[1])}}PV.first=null;pilBuka(title)}")
rep("dlgE.classList.add('pvon','talk');","dlgE.classList.add('pvon','talk');pilBuka(name+'#t');")
rep(":camYawT;camPit+=",":camYawT)+(TK?TK.yw:0);camPit+=")
rep("{const yt=mode==='in'?","{const yt=(mode==='in'?")
cut("function talk(it){","const DOGN=",open(D+'/ngobrol.js').read())
cut(" if(k==='escape'||k===' '||k==='enter'){const pn="," if(k==='r'&&!paused)"," if($('pn').style.display==='flex'){if(tombolPanel(e,k))return}else if(dlgE.style.display==='flex'&&tombolDlg(e,k))return;\n")
rep("f:()=>d.act?dlg(d.n,'Ada yang bisa dibantu?',[{t:d.act==='elias'?'🐎 Minta anak kuda':'🛒 Belanja',f:()=>HD[d.act]({})},{t:'💬 Ngobrol / beri hadiah',f:()=>talk({npcName:d.n})},{t:'Tutup'}]):talk({npcName:d.n})","f:()=>talk({npcName:d.n})")
rep("(d.act?'Belanja / ngobrol: ':'Ngobrol: ')","(d.act&&d.act!=='elias'?'🛒💬 ':'💬 ')")
rep("btns.push({t:'Kembali',f:()=>talk({npcName:n})});dlg('Hadiah untuk '+n,","btns.push({t:'Kembali',stay:1,f:()=>talk({npcName:n,lanjut:1})});dlg('Hadiah untuk '+n,")
rep("closeDlg();talk({npcName:n})}}));","closeDlg();ngo.n=n;ngo.i=0;ngo.L=[FAV[n]===g[0]?'Wah, ini kesukaanku! Terima kasih banyak!':'Untukku? Terima kasih, ya!'];talk({npcName:n,lanjut:1})}}));")
rep("DS.hantu(raw,blds,cam,P","fokusLangkah(raw);DS.hantu(raw,blds,cam,P")
rep("mode==='out');if(mode==='out'&&world==='kota')KT.percik","mode==='out');if(KAKB.visible!==(houseLv()>=2))KAKB.visible=!KAKB.visible;if(mode==='out'&&world==='kota')KT.percik")
rep("const KTG=new THREE.Group();scene.add(KTG);","const KTG=new THREE.Group();scene.add(KTG);const KAKB=new THREE.Group();KAKB.visible=false;KG.add(KAKB);{const b=blds.find(q=>q.name==='Rumah Kakek');KB.balkon(KAKB,b,hAt(b.x+b.w/2,b.y+b.h/2),(b.w>>1)+.5-b.w/2)}")
rep("window.__m={DS,","window.__m={hit,talk,KAKB,get TK(){return TK},tangga,DS,")
rep("#pv{display:none;","""#dlg .btn.tt{background:#5d4a38}#dlg .btn.off{background:#40362c;color:#b9a98f}
#dlg .btn{border:2px solid transparent;transition:transform .1s}.kb #dlg .btn.pil{border-color:#ffd98a;box-shadow:0 0 0 3px #ffd98a55;transform:scale(1.015)}
#dlg.talk{background:linear-gradient(transparent 55%,rgba(0,0,0,.28))}#dlg.talk .box b{display:grid;grid-template-columns:auto auto 1fr;align-items:center;column-gap:12px}#dlg.talk .box b small{grid-column:1/-1;font-size:13px;font-weight:600;color:#cdb893}
.hati{font-size:19px;letter-spacing:2px;line-height:1;white-space:nowrap}.hati i{font-style:normal;position:relative;color:rgba(255,255,255,.2);display:inline-block}.hati i i{position:absolute;left:0;top:0;overflow:hidden;color:#ff6f8e;white-space:nowrap}
.kata{min-height:2.7em;cursor:pointer}#dlg.talk #db .btn{flex:1 1 110px}.kb #dlg.talk .box::after{content:'◀ ▶ atau Tab: pilih  ·  Enter: OK  ·  Esc: tutup';font-size:11.5px;color:#a8977c;padding:0 18px 9px;margin-top:-6px}
#dlg:not(.shop):not(.talk) .box{height:auto;max-height:88vh}#dlg:not(.shop):not(.talk) .box #db{flex:0 1 auto}
@media(max-height:480px){#dlg.talk .box{max-height:62vh}#dlg.talk .box b{padding:7px 16px 0;font-size:18px;grid-template-columns:auto auto 1fr}#dlg.talk .box b small{grid-column:auto;font-size:12px}#dlg.talk .box p{font-size:17px;padding:4px 16px 6px;min-height:0}.kata{min-height:2.6em}#dlg.talk #db{padding:2px 14px 10px}#dlg.talk #db .btn{min-height:44px;padding:8px}#dlg.talk.pvon #pv{height:38vh;width:20vw}.kb #dlg.talk .box::after{display:none}}
.ngobrol #labels{opacity:0}#labels{transition:opacity .2s}
#pv{display:none;""")
rep("const z=mode==='in'?cur.name:zoneAt(","const z=mode==='in'?(cur.b&&(cur.b.lab||(cur.b.ox??cur.b.x)===70&&'Rumah Elias')||cur.name)+(cur.lt===2?' · Lantai 2':''):zoneAt(")
rep("LOOK.siapkan(scene,cam,inter);","LOOK.tenang=!!RU.palet;LOOK.siapkan(scene,cam,inter);")
rep(" // clock\n"," naikLangkah(raw);if(mode==='in'&&!busy&&!paused&&cur.tg){if(cur.lt===2?ay<-.3&&P.z<1.35&&P.x>5&&P.x<6.95:ax<-.3&&P.z<1.02&&P.x<3.55)tangga(cur.lt===2?1:2)}\n // clock\n")
rep("hAt(P.x,P.z):0)+standY","hAt(P.x,P.z):RU.tanggaY(cur,P.x,P.z))+standY")
rep("(loc==='out'?hAt(r.x,r.z):0)+(r.mt","(loc==='out'?hAt(r.x,r.z):RU.tanggaY(cur,r.x,r.z))+(r.mt")
rep("function goHome(){closeDlg();","function goHome(){closeDlg();NK=null;")
# waktu berhenti di rumah warga (server menghentikan jam kalau semua pemain online ada di sana)
rep("const presNow=()=>({","const diRumah=()=>mode==='in'&&cur&&/^Rumah (Warga|Ranch)/.test(cur.key)?1:0;let rmhL=0;const presNow=()=>({h:diRumah(),")
rep("const tickClock=()=>{const c=MP.clock;","const tickClock=()=>{const c=MP.clock,h=diRumah();if(h!==rmhL){rmhL=h;MP.want=true}if(c.p){G.min=Math.min(1439.9,c.min);return}")
rep("$('hT').textContent=hhmm(G.min);","$('hT').textContent=(MP.clock.p?'⏸ ':'')+hhmm(G.min);")
# ===== performa: 
rep("inst(rockGeo,rockMat,by('rock'),rockFn);inst(stGeo,stMat,by('stump'),stFn);","for(const m of[inst(rockGeo,rockMat,by('rock'),rockFn),inst(stGeo,stMat,by('stump'),stFn)])if(m)GY.saring(m);")
rep(" inst(sg,sm,SL,o=>"," const mSL=inst(sg,sm,SL,o=>")
rep("ry:o.v*6,c:scl[(o.v*5)|0]}})","ry:o.v*6,c:scl[(o.v*5)|0]}});if(mSL)GY.saring(mSL)")
rep("LOOK.siapkan(scene,cam,inter);h()","LOOK.rumput=RMP;LOOK.siapkan(scene,cam,inter);h()")
# ===== warga jalan lewat pintu =====
rep("const npcOut=n=>NP.some(o=>o.d.n===n&&o.st==='out');",open(D+'/npc_ruang.js').read())
cut("function npcStep(dt){","  o.mv=mv;o.an+=dt*9*mv;",open(D+'/npc_inline.js').read())
rep("if(mode==='in'&&cur)for(const it of cur.items)if(it.m)it.m.visible=!npcOut(it.name);","")
# langkah waktu dihaluskan supaya gerak rata walau fps naik-turun =====
rep("const raw=Math.min(.05,(nw-last)/1000);last=nw;","const rw=Math.min(.05,(nw-last)/1000);last=nw;rwE+=rw;rwS+=(rw-rwS)*(Math.abs(rw-rwS)>.022?.6:.12);const raw=Math.max(.001,Math.min(.055,rwS+(rwE-rwS)*.08));rwE-=raw;if(Math.abs(rwE)>.08)rwE=0;")
rep("function frame(nw){","let rwS=.0167,rwE=0;function frame(nw){")
open(D+'/index.html','w').write(s);print('ok',len(s))
