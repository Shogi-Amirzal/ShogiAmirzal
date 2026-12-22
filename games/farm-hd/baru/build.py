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
a=s.index("inst(new THREE.CylinderGeometry(.12,.18,1.1,6)");b=s.index("// rocks / stumps");s=s[:a]+"GY.trees(scene,trees,hAt);GY.grass(scene);\n"+s[b:]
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
rep("ms.forEach(m=>{if(m===tmat)return;","ms.forEach(m=>{")
rep("PHI=52*Math.PI/180","PHI=49.5*Math.PI/180")
# suara
rep("requestAnimationFrame(frame);boot();","""LOOK.findLamps(outdoor);requestAnimationFrame(frame);boot();
let gyPh=0,gyT=0,gyF=null;
function gySound(raw){if(P.mv&&!paused&&mode!=='race'){gyPh+=raw*(runOn?5.4:3.2);if(gyPh>1){gyPh=0;const k=I(P.x|0,P.z|0),c=mode==='in'?9:t[k];Snd.sfx(c===2?'wade':c===9||DKG[k]?'wood':'step',mode==='in'?.6:1)}}else gyPh=.7;
 const fs=fish?fish.st:null;if(fs!==gyF){if(fs==='wait')Snd.sfx('plop');else if(fs==='bite')Snd.sfx('bite');gyF=fs}
 gyT+=raw;if(gyT>.5){gyT=0;const d=mode==='out'?HF.d(P.x,P.z):30,sea=mode==='out'?HF.sea(P.x,P.z):0;Snd.place(Math.max(0,1-Math.max(0,d)/9)*(sea>.4?1:.45),mode==='in');Snd.night(GY.U.uN.value)}}
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{Snd.unlock();Snd.start()},{passive:true});""")
rep("{t:'🏠 Pulang ke rumah (kalau nyangkut)',f:goHome}","{t:'🎵 Suara: '+(Snd.on?'HIDUP':'MATI')+' (ketuk untuk ganti)',stay:1,f:()=>{Snd.toggle();menuMain()}},{t:'✨ Grafik: '+['','RINGAN','SEDANG','BAGUS'][LOOK.level]+' (ketuk untuk ganti)',stay:1,f:()=>{LOOK.setLevel(LOOK.level%3+1,1);menuMain()}},{t:'🏠 Pulang ke rumah (kalau nyangkut)',f:goHome}")
rep("window.__m={openPanel,","window.__m={refreshPlots,LOOK,HF,GY,Snd,cam,TG,scene,R,openPanel,")
rep("</style>","#vig{display:none}</style>")
open(D+'/index.html','w').write(s);print('ok',len(s))
