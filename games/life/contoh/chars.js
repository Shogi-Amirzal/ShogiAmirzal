// Karakter gaya balok halus (sama dengan Harvest Town), ditambah ekspresi, hijab, rambut ikal, dan pose bersepeda/bermotor
import {THREE,TAU,LOWQ,tor,Bd,VC,box as kotak,cyl,patch,clamp,lerp,sst} from './core.js';
// sudut lebih membulat daripada balok biasa
const box=(w,h,d,r=.04)=>kotak(w,h,d,Math.min(r*(r>.12?1.12:1.5),Math.max(Math.min(w,h,d)*.36,Math.min(r,Math.min(w,h,d)*.45))));
const G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const sm=(b,p,sh=true)=>{const m=b.mesh(VC,sh);p.add(m);return m};
// kotak yang melebar/menyempit dari bawah ke atas
const TC=new Map(),tap=(wb,db,wt,dt,h,r)=>{const k=[wb,db,wt,dt,h,r].join();let g=TC.get(k);if(!g){const W=Math.max(wb,wt),D=Math.max(db,dt);g=box(W,h,D,r).clone();const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)/h+.5;p.setX(i,p.getX(i)*(wb+(wt-wb)*u)/W);p.setZ(i,p.getZ(i)*(db+(dt-db)*u)/D)}const n=g.attributes.normal,sx=(wb-wt)/2/h,sz=(db-dt)/2/h,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(n,i);v.y+=Math.abs(v.x)*sx+Math.abs(v.z)*sz;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}g.computeBoundingBox();TC.set(k,g)}return g};
// ---- wajah ----
const S=1100,TW=1024,TH=820,Q=LOWQ?.3:.5,FM=new Map(),FG=new THREE.PlaneGeometry(TW/S,TH/S);FG.translate(0,.30,.2635);
const hex=(c,h,s,l)=>'#'+new THREE.Color(c).offsetHSL(h,s,l).getHexString();
function face(c,shut,mood='ok'){const V=c.v||0,key=[c.hair,c.brow||0,c.fem||0,V,shut|0,mood,c.tua||0].join('|');let m=FM.get(key);if(m)return m;
 const cv=document.createElement('canvas');cv.width=Math.round(TW*Q);cv.height=Math.round(TH*Q);const g=cv.getContext('2d');g.scale(Q,Q);g.translate(TW/2,TH/2);g.scale(S,-S);g.lineCap='round';g.lineJoin='round';
 const ink='#2a1a1a',rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()},ln=(p,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);p.length===4?g.lineTo(p[2],p[3]):g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
 const base=c.brow||c.hair,gr=new THREE.Color(base).getHSL({}).l>.62?hex(base,0,0,-.22):hex(base,0,0,-.04),W=mood==='wow',Sd=mood==='sad',Hp=mood==='happy';
 const w=[.060,.056,.064,.058][V%4]*(W?1.12:1),h=[.108,.098,.094,.112][V%4]*(W?1.2:Sd?.9:1),dx=[.125,.13,.122,.128][V%4];
 for(const s of[-1,1]){const x=s*dx,y=-.022;rr(s*.212,-.130,.086,Hp?.056:.046,.02,`rgba(240,110,100,${Hp?.55:.40})`);
  if(Hp)ln([x-.042,y-.018,x,y+.052,x+.042,y-.018],.020,ink);else if(shut)ln([x-.034,y-.004,x,y-.028,x+.034,y-.004],.014,ink);
  else{if(W)rr(x,y,w+.022,h+.022,w*.5,'#ffffff');rr(x,y,w,h,w*.44,ink);rr(x+.010,y+h*.22,.023,.029,.009,'#fff');rr(x-.011,y-h*.26,.011,.014,.004,'rgba(255,255,255,.75)');if(c.fem){ln([x+s*w*.42,y+h*.36,x+s*(w*.5+.026),y+h*.5],.011,ink);ln([x+s*w*.5,y+h*.16,x+s*(w*.5+.024),y+h*.24],.009,ink)}}
  const up=W?.034:Hp?.018:0,bw=c.fem?.013:.021;if(Sd)ln([x-s*.040,.098,x+s*.004,.090,x+s*.044,.056],bw,gr);else ln([x-s*.038,.076+up,x+s*.004,.096+up,x+s*.044,.076+up],bw,gr)}
 const mc=c.fem?'#b8465a':'#8a3a34';
 if(Hp){g.fillStyle='#8f3034';g.beginPath();g.moveTo(-.066,-.122);g.lineTo(.066,-.122);g.quadraticCurveTo(.056,-.206,0,-.206);g.quadraticCurveTo(-.056,-.206,-.066,-.122);g.fill();g.save();g.clip();rr(0,-.200,.07,.044,.02,'#f4808a');rr(0,-.124,.104,.024,.006,'#fff');g.restore()}
 else if(W)rr(0,-.165,.050,.068,.025,'#8f3034');else if(Sd)ln([-.040,-.176,0,-.140,.040,-.176],.013,mc);else ln([-.040,-.136,0,-.172,.040,-.136],.013,mc);
 if(c.tua)for(const s of[-1,1])ln([s*.075,-.10,s*.088,-.125,s*.080,-.150],.006,'rgba(140,80,60,.5)');
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;m=patch(new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'pl');FM.set(key,m);return m}
const blink=(K,cl)=>{if(K.shut!==cl){K.shut=cl;K.eye.material=face(K.c,cl,K.mood)}};
export function setMood(K,m){if(K.mood===m)return;K.mood=m;K.eye.material=face(K.c,K.shut,m)}
// ---- rambut ----
const KECIL={band:1,beret:1,tiara:1};// hiasan kecil: rambut atas tetap kelihatan
function hijab(b,c){const h=c.hair,B=(w,hh,d,x,y,z,o={},r=.05)=>b.add(box(w,hh,d,r),h,x,y,z,{g:.88,...o});B(.70,.24,.62,0,.53,-.025,{g:.95},.10);B(.70,.66,.30,0,.30,-.19,{},.10);for(const s of[-1,1]){B(.09,.50,.46,s*.325,.30,.055,{},.04);B(.10,.12,.09,s*.265,.075,.255,{rz:s*.7},.035)}B(.50,.10,.42,0,-.005,.085,{},.045);b.add(tap(.62,.50,.46,.42,.24,.06),h,0,-.13,0,{g:.86});b.add(box(.46,.045,.05,.02),hex(h,0,0,.05),0,.455,.272,{g:1});b.add(box(.045,.045,.03,.012),'#ffd34f',.10,-.06,.225,{rz:.78,g:1})}
function ikal(b,c){const h=c.hair,h2=hex(h,.01,.02,.055),big=c.hat&&!KECIL[c.hat],B=(w,hh,d,x,y,z,o={},r=.05,k=h)=>b.add(box(w,hh,d,r),k,x,y,z,{g:.84,...o});
 B(.68,.42,.24,0,.36,-.20,{},.09);for(const s of[-1,1]){B(.09,.24,.30,s*.325,.40,-.02,{rz:s*.10},.04);B(.10,.12,.14,s*.345,.27,-.10,{rz:s*.35},.045,h2)}for(const[x,y,z,r]of[[-.24,.14,-.29,.3],[-.08,.12,-.31,-.2],[.09,.13,-.31,.25],[.24,.15,-.29,-.3]])B(.17,.15,.13,x,y,z,{rz:r},.05,h2);
 if(big)return;B(.67,.22,.58,0,.54,-.03,{},.10);let i=0;for(const[x,y,z,w,r]of[[-.24,.63,.10,.22,.45],[-.07,.67,.14,.24,.18],[.11,.68,.10,.24,-.22],[.26,.62,.06,.20,-.5],[-.20,.66,-.12,.24,.3],[.02,.70,-.10,.26,-.1],[.21,.66,-.14,.22,-.35],[-.10,.63,-.30,.24,.15],[.12,.62,-.30,.22,-.2],[.30,.52,-.16,.16,-.7],[-.31,.52,-.14,.16,.7]])B(w,.14,.22,x,y,z,{rz:r,rx:-.12},.055,i++%3?h:h2);
 for(const[x,y,w,r]of[[-.26,.47,.18,.55],[-.11,.485,.21,.30],[.06,.50,.20,-.18],[.19,.48,.18,-.45],[.30,.455,.13,-.8]])B(w,.15,.10,x,y,.268,{rz:r},.045,x<-.2||x>.25?h2:h)}
function hair(b,c){if(c.sty==='hijab')return hijab(b,c);if(c.sty==='ikal')return ikal(b,c);const hr=c.hair,rb=c.rib||'#d86a8a',big=c.hat&&!KECIL[c.hat],V=c.v||0,st=c.sty,B=(w,h,d,x,y,z,o={},r=.04,k=hr)=>b.add(box(w,h,d,r),k,x,y,z,{g:.86,...o});
 if(!big)B(.67,.24,.60,0,.52,-.02,{g:.92},.10);B(.67,big?.40:.50,.2,0,big?.30:.36,-.21,{},.08);
 if(!big||st)for(const s of[-1,1])B(.07,st?.26:.2,.24,s*.315,.38,.03,{},.03);
 const fy=big?.425:.465,fz=big?.262:.262,fr=(L)=>{for(const[x,w,y,r,h=.15]of L)B(w,big?.09:h,.09,x,fy+(big?0:y),fz,{rz:big?0:r,g:.9})};
 if(st==='hime')fr([[-.225,.2,-.005,0,.17],[0,.24,-.005,0,.17],[.225,.2,-.005,0,.17]]);
 else if(st==='half')fr([[-.24,.17,-.03,.35],[-.09,.18,.01,.22],[.09,.18,.01,-.22],[.24,.17,-.03,-.35]]);
 else if(st==='wavy')fr([[-.25,.16,-.05,.25,.18],[-.10,.2,.0,.12],[.09,.2,.015,-.1],[.24,.17,-.03,-.28,.17]]);
 else if(st==='pony')fr([[-.23,.19,-.015,.12],[-.02,.23,.0,0],[.2,.22,-.01,-.12]]);
 else if(st==='braid')fr([[-.24,.18,-.02,.3],[-.03,.28,.02,.14],[.21,.22,-.0,-.2]]);
 else if(st)fr([[[-.22,.2,-.02,0],[-.05,.16,.005,0],[.14,.25,-.01,0]],[[-.2,.24,.01,.18],[.06,.28,.01,-.06],[.26,.13,-.03,-.2]],[[0,.6,.005,0]]][V%3]);
 else fr([[[-.21,.22,-.01,.10],[0,.22,.01,-.05],[.21,.2,-.02,-.14]],[[-.12,.4,.02,.10],[.2,.22,.0,-.16]],[[0,.62,.04,0,.1]],[[-.22,.18,.02,.22],[-.03,.2,.0,.1],[.18,.26,.02,.2]]][V%4]);
 if(!big&&!st){if(V%4===0)B(.2,.1,.2,.06,.665,0,{rz:-.25});if(V%4===1){B(.34,.12,.3,-.08,.655,.06,{rz:.1},.045)}if(V%4===3){B(.16,.13,.16,-.1,.665,.04,{rz:.35});B(.16,.13,.16,.09,.67,-.06,{rz:-.3})}}
 if(st==='bob'){for(const s of[-1,1])B(.10,.44,.30,s*.315,.22,-.03,{},.045);B(.66,.5,.2,0,.24,-.21,{},.08)}
 else if(st==='long'){for(const s of[-1,1])B(.10,.6,.18,s*.318,.14,.06,{},.045);B(.63,.78,.19,0,.0,-.2,{g:.78},.08)}
 else if(st==='tail'){B(.17,.13,.15,0,.40,-.36,{},.04,rb);B(.24,.24,.2,0,.36,-.48,{},.07);B(.2,.3,.17,0,.14,-.50,{rx:-.12},.06);B(.13,.14,.12,0,-.05,-.47,{},.04)}
 else if(st==='low'){for(const s of[-1,1])B(.09,.24,.16,s*.325,.24,.10,{rz:s*.10},.035);B(.13,.10,.12,-.14,.13,-.33,{},.03,rb);B(.22,.20,.19,-.17,.05,-.41,{rz:.2},.06);B(.17,.17,.15,-.21,-.10,-.42,{rz:.3},.05)}
 else if(st==='puf'){const h2=hex(hr,.01,.02,.05);for(const s of[-1,1]){B(.09,.1,.12,s*.335,.55,-.07,{},.03,'#ffd34f');B(.34,.34,.32,s*.47,.62,-.09,{},.12);for(const[x,y,z,w]of[[.62,.70,-.02,.16],[.60,.50,.0,.15],[.45,.80,-.06,.18],[.38,.70,.08,.15],[.52,.60,.09,.17],[.50,.62,-.26,.18],[.64,.58,-.14,.15]])B(w,w,w,s*x,y,z,{rz:s*x*2,rx:z*3},.055,h2);B(.06,.16,.08,s*.33,.17,.14,{rz:s*.2},.025)}}
 else if(st==='bun'){B(.34,.1,.32,0,big?.2:.645,big?-.32:-.12,{},.04,rb);B(.28,.22,.27,0,big?.2:.74,big?-.38:-.12,{},.08)}
 else if(st==='pig')for(const s of[-1,1]){B(.09,.1,.1,s*.375,.38,-.05,{},.03,'#ffd34f');B(.17,.2,.18,s*.43,.27,-.05,{rz:s*.12},.055);B(.13,.17,.14,s*.46,.1,-.05,{rz:s*.12},.045)}
 else if(st==='hime'){B(.66,.94,.18,0,-.08,-.21,{g:.8},.06);for(const s of[-1,1]){B(.115,.56,.17,s*.312,.13,.10,{},.03);B(.10,.80,.16,s*.30,-.04,-.10,{g:.8},.04)}}
 else if(st==='wavy'){const L=[[.62,.2,0],[.68,.18,.02],[.62,.17,-.02],[.52,.15,.02]];let y=.18;for(const[w,h,x]of L){B(w,h,.2,x,y,-.21,{g:.84},.07);y-=h*.86}for(const s of[-1,1]){let y=.24;for(const[w,h,x]of[[.13,.17,.325],[.15,.16,.345],[.13,.15,.325],[.14,.14,.34],[.09,.10,.33]]){B(w,h,w+.05,s*x,y,.07,{},.045);y-=h*.86}}}
 else if(st==='half'){B(.62,.62,.19,0,.08,-.21,{g:.8},.08);B(.46,.13,.16,0,-.26,-.2,{g:.8},.05);for(const s of[-1,1]){B(.11,.40,.18,s*.32,.22,.05,{},.045);B(.09,.16,.14,s*.325,-.03,.07,{rz:-s*.18},.04)}for(const s of[-1,1])B(.17,.13,.07,s*.10,.50,-.345,{rz:s*.35},.03,rb);B(.07,.08,.09,0,.50,-.35,{},.02,rb)}
 else if(st==='braid'){B(.64,.42,.19,0,.22,-.21,{},.08);for(let i=0;i<6;i++)B(.165-i*.010,.115,.155-i*.008,.30-i*.012,.17-i*.098,.10+Math.min(i,2)*.045,{rz:i%2?.28:-.28},.04);B(.12,.06,.12,.235,-.40,.19,{},.02,rb);B(.10,.12,.09,.235,-.48,.19,{},.035);B(.09,.34,.2,-.32,.26,.02,{},.04)}
 else if(st==='pony'){B(.62,.30,.18,0,.26,-.21,{},.07);B(.2,.10,.2,0,.66,-.24,{rx:-.5},.03,rb);for(const s of[-1,1]){B(.18,.14,.08,s*.13,.72,-.25,{rz:s*.4},.03,rb);B(.07,.30,.10,s*.318,.24,.16,{},.025)}for(const[y,z,w,h]of[[.72,-.38,.26,.22],[.56,-.50,.27,.24],[.36,-.54,.25,.24],[.16,-.53,.21,.22],[-.01,-.50,.14,.16]])B(w,h,.2,0,y,z,{rx:.12},.06)}
 if(c.streak){B(.055,.17,.03,-.255,fy-.03,fz+.045,{rz:.12},.015,c.streak);B(.05,.46,.05,-.352,.20,.10,{},.018,c.streak)}
 if(c.beard){B(.54,.15,.12,0,.055,.235,{},.045);for(const s of[-1,1]){B(.09,.24,.14,s*.27,.14,.215,{},.035);B(.13,.05,.05,s*.066,.205,.272,{rz:-s*.16},.018)}}}
// ---- topi & hiasan ----
const oct=(r,h)=>cyl(r,r,h,8);
function hat(b,c){const H=c.hat,h=c.hc||'#f0cc6a',A=(g,k,x,y,z,o={})=>b.add(g,k,x,y,z,{g:.88,...o}),t={rx:-.10},dk=q=>hex(h,0,0,q);
 if(H==='straw'){A(oct(.53,.045),h,0,.505,-.03,{...t,ry:Math.PI/8,s:[1,1,.95]});A(oct(.545,.022),dk(-.12),0,.498,-.03,{...t,ry:Math.PI/8,s:[1,1,.95]});A(box(.655,.25,.60,.10),h,0,.615,-.045,t);A(box(.672,.075,.617,.03),c.rib||'#d9493c',0,.548,-.038,{...t,g:1})}
 else if(H==='cap'){A(box(.665,.24,.61,.10),h,0,.575,-.025);A(box(.52,.045,.27,.02),dk(-.08),0,.485,.375,{rx:.08});A(box(.08,.04,.08,.015),'#fff',0,.70,-.03);if(c.logo)A(box(.15,.12,.03,.012),c.logo,0,.575,.285,{g:1})}
 else if(H==='fedora'){A(oct(.45,.045),h,0,.505,-.03,{...t,ry:Math.PI/8});A(tap(.655,.60,.54,.48,.27,.07),h,0,.62,-.045,t);A(box(.668,.075,.613,.03),c.hb||'#1c1c22',0,.545,-.038,{...t,g:1})}
 else if(H==='sailor'){A(box(.66,.10,.605,.03),'#2c5f8e',0,.515,-.03);A(box(.68,.06,.625,.025),'#ffffff',0,.565,-.03);A(box(.76,.12,.70,.05),h,0,.63,-.03)}
 else if(H==='chef'){A(box(.66,.17,.605,.05),'#ffffff',0,.555,-.03);A(tap(.62,.58,.76,.70,.26,.09),'#ffffff',0,.75,-.03);A(box(.30,.08,.28,.035),'#ffffff',.05,.885,-.02,{rz:-.1})}
 else if(H==='beret'){A(box(.74,.14,.68,.065),h,.05,.645,-.04,{rz:-.16});A(box(.055,.07,.055,.02),dk(-.08),.08,.735,-.04,{rz:-.16})}
 else if(H==='bucket'){A(tap(.88,.82,.67,.62,.13,.025),h,0,.50,-.025,t);A(tap(.665,.61,.57,.52,.2,.07),h,0,.635,-.04,t);A(box(.672,.06,.617,.025),c.hb||'#fff',0,.575,-.035,{...t,g:1})}
 else if(H==='koboi'){A(oct(.50,.045),h,0,.505,-.02,{ry:Math.PI/8,s:[1.12,1,1]});for(const s of[-1,1])A(box(.17,.05,.74,.022),dk(.02),s*.525,.545,-.02,{rz:s*.5});A(tap(.66,.60,.52,.48,.28,.07),h,0,.64,-.04);for(const s of[-1,1])A(box(.20,.09,.42,.04),h,s*.13,.79,-.04,{rz:-s*.28});A(box(.675,.07,.615,.025),c.hb||'#a5522a',0,.555,-.04,{g:1})}
 else if(H==='helm'){A(box(.72,.30,.68,.13),h,0,.60,-.03);A(box(.74,.07,.70,.03),dk(-.06),0,.475,-.03);for(const x of[-.16,0,.16])A(box(.055,.03,.30,.012),dk(-.14),x,.752,-.03,{g:1});for(const s of[-1,1])A(box(.02,.34,.05,.008),'#2b2b33',s*.322,.28,.06,{g:1})}
 else if(H==='tiara'){A(box(.60,.05,.07,.018),h,0,.615,.20,{g:1});for(const s of[-1,1])A(box(.05,.05,.30,.016),h,s*.325,.585,.07,{rx:.2,g:1});for(const[x,k]of[[0,.19],[-.13,.13],[.13,.13],[-.25,.08],[.25,.08]]){A(box(.055,k,.045,.014),h,x,.61+k/2,.20,{g:1});A(box(.06,.06,.05,.016),x?'#fff':'#f7c6e6',x,.62+k,.205,{rz:.78,g:1.1})}}
 else if(H==='band'){A(box(.695,.075,.655,.025),h,0,.455,-.005,{g:1});A(box(.1,.16,.05,.02),h,.12,.36,-.335,{rz:.3})}
 if(c.kaca){for(const s of[-1,1])b.add(tor(.088,.013,TAU,20),c.kaca,s*.128,.278,.288,{g:1}).add(box(.012,.018,.30,.004),c.kaca,s*.312,.30,.14,{g:1}).add(box(.10,.016,.014,.004),c.kaca,s*.262,.30,.285,{g:1});b.add(box(.05,.016,.014,.004),c.kaca,0,.288,.290,{g:1})}
 if(c.plester)b.add(box(.105,.042,.012,.005),'#f7dcb8',.205,.150,.268,{rz:.35,g:1.05});
 const fl=(x,y,z,co,k=1)=>{b.add(box(.10*k,.035*k,.035,.01),co,x,y,z,{g:1}).add(box(.035*k,.10*k,.035,.01),co,x,y,z,{g:1}).add(box(.036*k,.036*k,.05,.008),'#f2a53c',x,y,z+Math.sign(z+.1)*.006,{g:1})};
 if(c.crown){const co=['#ff7fa6','#ffffff','#ffd34f'];b.add(box(.69,.035,.63,.012),'#5d9a3e',0,.555,-.012);for(let i=0;i<5;i++)fl(-.28+i*.14,.562,.315,co[i%3],1.15);for(const s of[-1,1])for(let i=0;i<3;i++){b.add(box(.035,.11,.11,.012),co[(i+1)%3],s*.352,.562,.18-i*.2,{g:1}).add(box(.05,.038,.038,.008),'#f2a53c',s*.356,.562,.18-i*.2)}}
 if(c.pin)b.add(box(.13,.045,.03,.012),'#f2c14e',.235,.50,.318,{rz:-.2,g:1}).add(box(.055,.055,.045,.014),c.pin,.29,.488,.322,{rz:.78,g:1});
 if(c.bl)for(const s of[-1,1])b.add(box(.035,.04,.035,.01),c.ear||'#f2c14e',s*.335,.185,.03,{g:1})}
const FEM={hijab:1,bob:1,tail:1,pig:1,long:1,bun:1,low:1,puf:1,wavy:1};let CN=0;
export function mkChar(c0){const c={...c0,ht:c0.ht||c0.sc||1,fem:c0.fem??FEM[c0.sty]??0,v:c0.v??CN++%4};if(c.sty==='curl')c.sty='ikal';if(c.sty==='spike')c.sty=undefined;const FT=c.fat||1,bl=c.bl,sk=c.skin,g=new THREE.Group(),R=G(g,0,0,0),B=G(R,0,.6,0),T=G(B,0,.02,0),H=G(T,0,.60,0),K={g,R,B,T,H,c,ry:0,p:new Float32Array(20),v:new Float32Array(20),t:Math.random()*9,bl:2+Math.random()*3,ph:0};
 const w=bl?.37:.44,d=bl?.27:.30,z=d/2;
 {const b=new Bd().bare(),A=(q,k,x,y,zz,o={})=>b.add(q,k,x,y,zz,{g:.88,...o});
  if(bl){A(tap(.30,.235,w,d,.44,.06),c.shirt,0,.35,0);A(box(.31,.055,.245,.02),c.trim||'#ffffff',0,.125,0,{g:1})}else A(box(w,.60,d,.08),c.shirt,0,.27,0,{g:.84});
  if(c.skirt){const h=c.long?.50:.36,q=c.long?.60:.54;A(tap(q,q*.80,bl?.31:.44,bl?.245:.31,h,.045),c.skirt,0,.12-h/2,0,{g:.86});if(c.long)A(tap(q-.012,q*.8-.012,q-.03,q*.8-.026,.05,.022),c.trim||'#ffffff',0,.12-h+.035,0,{g:1});else if(!bl)A(box(.452,.055,.322,.02),hex(c.skirt,0,0,-.12),0,.115,0)}
  if(c.hood){A(box(.40,.13,.36,.05),c.hood,0,.555,-.01);A(box(.34,.22,.12,.05),c.hood,0,.46,-.19);A(box(.13,.46,.02,.008),'#f3e8d4',0,.28,z+.004,{g:1});for(const s of[-1,1])A(box(.022,.20,.02,.008),'#ffffff',s*.055,.42,z+.016,{g:1}).add(box(.03,.50,.02,.008),hex(c.shirt,0,0,-.05),s*.085,.27,z+.005,{g:1});A(box(w+.012,.055,d+.012,.018),'#f3e8d4',0,.02,0,{g:1})}if(c.bib){A(box(.455,.33,.315,.07),c.bib,0,.095,0);A(box(.28,.21,.04,.018),c.bib,0,.345,.148);A(box(.15,.10,.03,.012),hex(c.bib,0,0,.05),0,.33,.166);for(const s of[-1,1])A(box(.065,.24,.03,.012),c.bib,s*.11,.49,.148).add(box(.05,.05,.03,.012),'#f2c14e',s*.11,.425,.168,{g:1}).add(box(.065,.34,.03,.012),c.bib,s*.11,.42,-.148).add(box(.065,.03,.31,.012),c.bib,s*.11,.572,0)}
  if(c.vest){A(box(.462,.46,.322,.06),c.vest,0,.33,0);A(box(.13,.47,.03,.01),c.shirt,0,.335,.152,{g:1});for(let i=0;i<3;i++)A(box(.03,.03,.02,.008),'#f2c14e',.09,.22+i*.1,.164,{g:1})}
  if(c.belt){A(box(.458,.07,.318,.02),'#4a3322',0,.04,0);A(box(.09,.08,.03,.012),'#f2c14e',0,.04,.158,{g:1})}
  if(c.coat){A(tap(bl?.42:.52,bl?.32:.37,bl?.40:.47,bl?.30:.33,.66,.05),'#f7fafb',0,.25,0,{g:.9});const f=bl?.158:.178;A(box(.018,.60,.02,.006),'#c3d0d6',0,.23,f+.002);for(const s of[-1,1])A(box(.075,.20,.02,.008),'#e6eef1',s*.05,.47,f-.004,{rz:s*.3});A(box(.105,.036,.02,.006),'#d9433a',bl?.10:.12,.33,f,{g:1});A(box(.036,.105,.02,.006),'#d9433a',bl?.10:.12,.33,f,{g:1})}
  if(c.apron){const a=c.apron;if(c.long)A(tap(.40,.022,.24,.022,.43,.01),a,0,-.10,.182,{rx:-.21,g:.94});else A(tap(.40,.03,.36,.03,.34,.012),a,0,-.045,c.skirt?.196:.166,{rx:c.skirt?-.14:-.05,g:.94});A(box(bl?.22:.27,.30,.022,.01),a,0,.28,bl?.128:.160,{rx:bl?.04:0,g:.94});A(box(bl?.325:.455,.05,bl?.255:.318,.018),a,0,.12,0);for(const s of[-1,1])A(box(.04,.18,.02,.008),a,s*(bl?.09:.115),.49,z+.002);if(!bl)A(box(.15,.09,.02,.01),hex(a,0,0,-.06),0,-.03,c.skirt?.214:.184)}
  if(c.robe){A(tap(.58,.44,.47,.33,1.02,.06),c.robe,0,.07,0,{g:.75});A(box(.14,.06,.04,.015),'#ffffff',0,.555,.155,{g:1});A(box(.04,.20,.02,.008),'#f2c14e',0,.33,.19,{g:1});A(box(.12,.04,.02,.008),'#f2c14e',0,.37,.189,{g:1})}
  if(c.badge)A(box(.08,.08,.025,.012),'#f2c14e',.12,.42,.155,{rz:.78,g:1});if(c.tie)A(box(.07,.05,.04,.012),c.tie,0,.53,.155,{g:1}).add(tap(.09,.025,.05,.025,.24,.01),c.tie,0,.385,.156,{g:1});if(c.num)A(box(.22,.07,.02,.01),'#fff',0,.36,.152,{g:1});
  if(c.fleece){A(box(.42,.13,.38,.055),c.fleece,0,.555,-.01);for(const s of[-1,1])A(box(.15,.21,.07,.03),c.fleece,s*.115,.47,z-.002,{rz:s*.35});A(box(.12,.46,.02,.008),'#f3e8d4',0,.27,z+.004,{g:1})}
  if(c.buka){A(box(.17,.50,.02,.008),c.buka,0,.27,z+.004,{g:1});for(const s of[-1,1])A(box(.12,.20,.05,.02),hex(c.shirt,0,0,.05),s*.125,.47,z+.004,{rz:s*.42}).add(box(.016,.42,.02,.005),'#c9ced6',s*.092,.22,z+.008,{g:1});A(box(.36,.09,.34,.03),hex(c.shirt,0,0,.03),0,.565,-.02)}
  if(c.stripe)for(let i=0;i<4;i++)A(box(w+.006,.035,d+.006,.012),c.stripe,0,.12+i*.13,0,{g:1});
  if(c.phone){A(box(.40,.075,.36,.03),c.phone,0,.565,-.02,{g:1});for(const s of[-1,1])A(box(.13,.17,.10,.04),c.phone,s*.15,.50,z+.03,{rz:-s*.2,g:1}).add(box(.08,.11,.02,.02),'#3a3a44',s*.15,.50,z+.085,{rz:-s*.2,g:1})}
  if(c.scarf)A(box(.38,.12,.34,.045),c.scarf,0,.575,0).add(box(.11,.22,.05,.02),c.scarf,.1,.46,.17,{rz:.15});
  if(c.neck)A(box(.21,.022,.02,.006),'#f2c14e',0,.525,z+.002,{g:1}).add(box(.045,.045,.025,.01),c.neck,0,.495,z+.006,{rz:.78,g:1});if(c.collar)for(const s of[-1,1])A(box(.13,.06,.03,.012),c.collar,s*.066,.545,z-.004,{rz:s*.35,g:1});
  const m=sm(b,T);m.scale.set(FT,1,FT*1.04);if(FT>1.12){const e=new Bd().bare();e.add(box(.44*FT,.34,.24*FT,.10),c.bib||c.shirt,0,.13,.07*FT,{g:.88});if(c.apron)e.add(box(.36*FT,.36,.05,.02),c.apron,0,.11,.185*FT,{g:.95});if(c.vest)for(const s of[-1,1])e.add(box(.15*FT,.35,.24*FT,.07),c.vest,s*.155*FT,.135,.072*FT);if(!c.bib&&!c.apron)for(const y of[.06,.18])e.add(box(.032,.032,.02,.008),'#f2c14e',0,y,.192*FT);sm(e,T)}}
 {const b=new Bd().bare();b.add(box(bl?.16:.19,.12,bl?.15:.18,.04),sk,0,-.01,0,{g:.8}).add(box(.6,.56,.52,.13),sk,0,.30,0,{g:.95});for(const s of[-1,1])b.add(box(.06,.12,.12,.03),sk,s*.31,.26,-.01);hair(b,c);hat(b,c);sm(b,H);const f=new THREE.Mesh(FG,face(c,0));K.mood='ok';f.renderOrder=3;K.eye=f;K.shut=0;f.receiveShadow=false;H.add(f)}
 K.a=[];K.f=[];K.l=[];K.k=[];const ax=w/2*FT+(bl?.055:.07),aw=bl?.115:.15;
 for(const s of[-1,1]){const a=G(T,s*ax,.46,0),b=new Bd().bare();if(bl)b.add(box(.165,.19,.185,.055),c.coat?'#f7fafb':c.shirt,0,-.045,0,{g:.9}).add(box(.17,.03,.19,.012),c.coat?'#d5e0e4':c.trim||'#ffffff',0,-.135,0,{g:1}).add(box(aw,.14,aw,.03),sk,0,-.18,0);else b.add(box(aw,.30,aw+.01,.045),c.robe||(c.coat?'#f7fafb':c.arm||c.shirt),0,-.09,0,{g:.9});sm(b,a);
  const f=G(a,0,-.22,0),e=new Bd().bare(),b2=new Bd().bare();e.add(box(aw-.018,.21,aw-.012,.035),bl||!(c.slv||c.arm)?sk:c.robe||(c.coat?'#f7fafb':c.arm||c.shirt),0,-.075,0);if(c.puf&&!bl&&!c.coat)b2.add(box(.235,.23,.245,.09),c.puf,0,-.02,0,{g:.95});sm(b2,a);if(c.slv&&!bl)e.add(box(aw+.006,.05,aw+.012,.018),c.slv,0,-.16,0,{g:1});e.add(box(aw-.012,.11,aw+.004,.04),sk,0,-.215,.004);sm(e,f);K.a.push(a);K.f.push(f)}
 const lx=(bl?.09:.112)*(1+(FT-1)*.6),lw=bl?.145:.195;for(const s of[-1,1]){const a=G(B,s*lx,.02,0),b=new Bd().bare();b.add(box(lw,.33,lw+.01,.05),c.bare&&bl?sk:c.pants,0,-.115,0,{g:.9});sm(b,a);const k=G(a,0,-.26,0),e=new Bd().bare(),q=lw-.02;e.add(box(q,.22,q+.01,.04),c.bare?sk:c.pants,0,-.07,0);if(c.boot)e.add(box(q+.025,bl?.12:.16,q+.035,.035),c.boot,0,-.21,0).add(box(q+.03,.105,.29,.04),c.boot,0,-.275,.045).add(box(q+.045,.035,.31,.012),'#3a2a20',0,-.328,.045);else e.add(box(q,.12,q,.03),sk,0,-.2,0).add(box(q+.01,.09,.27,.035),sk,0,-.295,.045);sm(e,k);K.l.push(a);K.k.push(k)}
 K.hand=G(K.f[1],0,-.22,.02);const ht=c.ht||1,sx=ht>1?1+(ht-1)*.35:ht**.5;g.scale.set(sx,ht,sx);const hh=ht**.7*(bl?1.05:1),k=bl?.90:.95;H.scale.set(k/sx,k/hh,k/sx);return K}
// saluran: 0 pinggulY 1 condongX 2 miringZ 3-5 badan xyz 6-8 kepala xyz 9 kiriX 10 kiriZ 11 sikuK 12 kananX 13 kananZ 14 sikuN 15 pahaK 16 lututK 17 pahaN 18 lututN 19 kembang
const Z=()=>new Float32Array(20);
export const POSE={
 sitg(p,k){const t=k.t;p[0]=-.47;p[1]=-.06;p[3]=.02+Math.sin(t*1.9)*.02;p[15]=-1.52;p[17]=-1.46;p[16]=.12;p[18]=.3;p[9]=.45;p[12]=.45;p[10]=-.35;p[13]=.35;p[11]=-.12;p[14]=-.12;p[7]=Math.sin(t*.4+k.ph0)*.4;p[6]=-.05},
 duduk(p,k){p[1]=-.04;p[3]=.02+Math.sin(k.t*2.1)*.015;p[15]=p[17]=-1.5;p[16]=p[18]=.7;p[9]=p[12]=-.55;p[11]=p[14]=-.6;p[7]=Math.sin(k.t*.45+k.ph0)*.55;p[6]=-.05;p[5]=Math.sin(k.t*1.1+k.ph0)*.04},
 bike(p,k){if(k.mt===2){p[1]=-.02;p[3]=.03+Math.sin(k.t*2)*.01;p[15]=p[17]=-1.5;p[16]=p[18]=.6;p[9]=p[12]=-1.25;p[10]=.05;p[13]=-.05;p[11]=p[14]=-.25;p[6]=-.06;p[7]=(k.sp||0)>.2?0:Math.sin(k.t*.5+k.ph0)*.35;return}if(k.mt){p[1]=.08;p[3]=.04+Math.sin(k.t*2)*.01;p[15]=p[17]=-1.18;p[16]=p[18]=1.05;p[9]=p[12]=-1.12;p[10]=-.12;p[13]=.12;p[11]=p[14]=-.30;p[6]=-.10;p[7]=(k.sp||0)>.2?0:Math.sin(k.t*.5+k.ph0)*.35;return}const a=k.ph,s=Math.sin(a),c=Math.cos(a),v=k.sp||0;p[0]=.0;p[1]=.2;p[3]=.05;p[4]=s*.05*v;p[15]=-1.12-s*.42;p[17]=-1.12+s*.42;p[16]=1.12-c*.42;p[18]=1.12+c*.42;p[9]=-1.12;p[12]=-1.12;p[10]=-.2;p[13]=.2;p[11]=-.35;p[14]=-.35;p[6]=-.2;p[7]=v>.2?0:Math.sin(k.t*.5+k.ph0)*.35},
 bwave(p,k){POSE.bike(p,k);p[12]=-2.8;p[13]=.3+Math.sin(k.t*11)*.35;p[14]=-.3;p[6]=-.25;p[7]=0},
 bcheer(p,k){POSE.bike(p,k);const j=Math.abs(Math.sin(k.t*8));p[9]=p[12]=-2.85;p[10]=-.35+Math.sin(k.t*15)*.15;p[13]=.35-Math.sin(k.t*15)*.15;p[11]=p[14]=-.3;p[3]=-.08;p[6]=-.25;p[0]=j*.1},
 bsad(p,k){POSE.bike(p,k);p[3]=.34;p[6]=.35+Math.sin(k.t*1.6)*.03;p[7]=Math.sin(k.t*3)*.22;p[9]=p[12]=-.9},
 idle(p,k){const t=k.t;p[0]=Math.sin(t*2.1)*.008;p[3]=.02+Math.sin(t*2.1)*.018;p[2]=Math.sin(t*.55)*.02;p[5]=-p[2];const l=Math.sin(t*.37+k.ph0)*Math.sin(t*.83);p[7]=Math.abs(l)>.35?l*.85:0;p[6]=Math.sin(t*.61)*.06;p[9]=.06+Math.sin(t*2.1)*.03;p[12]=.06+Math.sin(t*2.1+.4)*.03;p[10]=-.14;p[13]=.14;p[11]=-.22;p[14]=-.22;p[19]=Math.sin(t*2.1)*.008},
 walk(p,k){const a=k.ph,s=Math.sin(a),c=Math.cos(a);p[15]=-s*.62;p[17]=s*.62;p[16]=.12+.95*Math.max(0,c);p[18]=.12+.95*Math.max(0,-c);p[0]=Math.abs(c)*.045-.025;p[1]=.07;p[2]=s*.04;p[4]=s*.16;p[7]=-s*.12;p[5]=-s*.03;p[9]=s*.62;p[12]=-s*.62;p[10]=-.12;p[13]=.12;p[11]=-.45-.2*s;p[14]=-.45+.2*s;p[6]=-.05},
 run(p,k){const a=k.ph,s=Math.sin(a),c=Math.cos(a);p[15]=-s*1.0-.15;p[17]=s*1.0-.15;p[16]=.25+1.35*Math.max(0,c);p[18]=.25+1.35*Math.max(0,-c);p[0]=Math.abs(c)*.14-.05;p[1]=.27;p[4]=s*.28;p[7]=-s*.22;p[6]=-.2;p[2]=s*.05;p[9]=s*1.05;p[12]=-s*1.05;p[10]=-.18;p[13]=.18;p[11]=-1.35;p[14]=-1.35;p[19]=(Math.abs(c)-.5)*.07},
 sit(p,k){const t=k.t;p[0]=-.42;p[3]=.1+Math.sin(t*1.9)*.02;p[15]=-1.45;p[17]=-1.45;p[16]=1.15+Math.sin(t*1.3)*.22;p[18]=1.15+Math.sin(t*1.3+2)*.22;p[9]=-.5;p[12]=-.5;p[11]=-.5;p[14]=-.5;p[10]=-.1;p[13]=.1;p[7]=Math.sin(t*.4+k.ph0)*.45;p[6]=.06},
 sitfish(p,k){POSE.sit(p,k);p[12]=-1.0+Math.sin(k.t*.9)*.05;p[14]=-.45;p[13]=-.1;p[9]=-.85;p[11]=-.95;p[10]=.3;p[6]=.2},
 lie(p,k){p[1]=-1.02;p[0]=-.16;p[15]=-.42;p[17]=-.52;p[16]=.1;p[18]=.35;p[9]=-2.9;p[12]=-2.9;p[11]=-1.7;p[14]=-1.7;p[10]=.55;p[13]=-.55;p[6]=.3+Math.sin(k.t*1.6)*.02;p[3]=-.0+Math.sin(k.t*1.6)*.02},
 squat(p,k){const t=k.t;p[0]=-.3;p[1]=.3;p[15]=-1.75;p[17]=-1.75;p[16]=2.1;p[18]=2.1;p[9]=-1.1+Math.sin(t*4)*.18;p[12]=-1.1-Math.sin(t*4)*.18;p[11]=-.5;p[14]=-.5;p[10]=.1;p[13]=-.1;p[6]=.15;p[7]=Math.sin(t*.7)*.3},
 wave(p,k){POSE.idle(p,k);p[12]=-2.75;p[13]=.35+Math.sin(k.t*11)*.3;p[14]=-.35;p[7]=0;p[5]=.06},
 cheer(p,k){const j=Math.max(0,Math.sin(k.t*7));p[0]=j*.3-.05;p[9]=-2.8;p[12]=-2.8;p[10]=-.4+Math.sin(k.t*14)*.14;p[13]=.4-Math.sin(k.t*14)*.14;p[11]=-.3;p[14]=-.3;p[15]=-.3*j;p[17]=-.3*j;p[16]=.7*j;p[18]=.7*j;p[6]=-.2;p[19]=j*.05-.02},
 ready(p,k){p[0]=-.14+Math.sin(k.t*3)*.015;p[1]=.24;p[15]=-.75;p[17]=-.75;p[16]=.95;p[18]=.95;p[9]=-.75;p[12]=-.75;p[11]=-.7;p[14]=-.7;p[10]=-.25;p[13]=.25;p[6]=-.28},
 bump(p,k){p[0]=-.05;p[1]=.1;p[15]=-.4;p[17]=-.4;p[16]=.5;p[18]=.5;p[9]=-1.65;p[12]=-1.65;p[10]=.42;p[13]=-.42;p[11]=-.05;p[14]=-.05;p[6]=-.35},
 set(p,k){p[0]=.05;p[9]=-2.85;p[12]=-2.85;p[10]=.1;p[13]=-.1;p[11]=-.5;p[14]=-.5;p[6]=-.5;p[1]=-.04},
 spike(p,k){p[1]=.28;p[4]=.4;p[12]=-1.1;p[14]=-.1;p[9]=.3;p[10]=-.4;p[11]=-.7;p[15]=.35;p[17]=.15;p[16]=.9;p[18]=.7;p[6]=-.1},
 wind(p,k){p[1]=-.16;p[4]=-.5;p[12]=-2.9;p[13]=.35;p[14]=-1.25;p[9]=-2.2;p[10]=-.25;p[11]=-.25;p[15]=.3;p[17]=.3;p[16]=1;p[18]=1;p[6]=-.4},
 castA(p,k){p[1]=-.1;p[3]=-.12;p[4]=-.55;p[12]=-2.55;p[13]=.35;p[14]=-1.3;p[9]=-1.9;p[11]=-1.4;p[10]=.35;p[15]=-.35;p[16]=.3;p[17]=.25;p[18]=.3;p[7]=.45;p[0]=-.05},
 castB(p,k){p[1]=.22;p[3]=.1;p[4]=.3;p[12]=-1.05;p[14]=-.08;p[13]=0;p[9]=-.9;p[11]=-.7;p[10]=.3;p[15]=-.55;p[16]=.45;p[17]=.35;p[18]=.15;p[0]=-.06},
 hold(p,k){const t=k.t;p[3]=.03+Math.sin(t*2)*.015;p[12]=-.95+Math.sin(t*1.3)*.04;p[14]=-.55;p[13]=-.12;p[9]=-.95;p[11]=-.95;p[10]=.4;p[15]=-.18;p[17]=.12;p[16]=.12;p[18]=.08;p[6]=.12;p[7]=Math.sin(t*.5)*.1},
 reel(p,k){const t=k.t,s=Math.sin(t*17),b=Math.sin(t*3.2);p[1]=-.26+b*.1;p[3]=-.12;p[12]=-1.45+b*.18+s*.03;p[14]=-.75;p[13]=-.1;p[9]=-1.0+Math.cos(t*17)*.2;p[11]=-1.25+s*.25;p[10]=.45;p[15]=-.6;p[16]=.75;p[17]=.12;p[18]=.35;p[0]=-.1;p[6]=.1;p[2]=s*.02},
 show(p,k){const j=Math.exp(-(k.at||0)*3)*Math.abs(Math.sin((k.at||0)*9))*.35;p[0]=j;p[9]=-2.75;p[12]=-2.75;p[10]=.12;p[13]=-.12;p[11]=-.45;p[14]=-.45;p[6]=-.25;p[2]=Math.sin(k.t*5)*.04;p[15]=-.05;p[17]=.05},
 hoeA(p,k){p[1]=-.14;p[3]=-.1;p[12]=-2.75;p[14]=-.9;p[13]=-.2;p[9]=-2.6;p[11]=-1.0;p[10]=.45;p[15]=-.35;p[17]=.3;p[16]=.25;p[18]=.2;p[6]=-.15;p[0]=.02},
 hoeB(p,k){p[1]=.5;p[3]=.28;p[12]=-1.0;p[14]=-.12;p[13]=-.18;p[9]=-1.05;p[11]=-.3;p[10]=.42;p[15]=-.85;p[17]=.1;p[16]=.75;p[18]=.45;p[0]=-.13;p[6]=.0},
 pour(p,k){p[1]=.12;p[12]=-1.25+Math.sin(k.t*5)*.05;p[14]=-.35;p[13]=-.1;p[9]=-.9;p[11]=-1.0;p[10]=.4;p[15]=-.3;p[17]=.15;p[16]=.25;p[18]=.15;p[6]=.22;p[4]=Math.sin(k.t*2.5)*.18}};
const tg=Z();
export function anim(K,pose,dt,ry,o={}){K.ph0??=Math.random()*9;K.t+=dt;if(ry!=null){let d=((ry-K.ry+Math.PI)%TAU+TAU)%TAU-Math.PI;K.ry+=d*Math.min(1,dt*(o.turn||11))}tg.fill(0);POSE[pose](tg,K);const st=o.k||(pose==='castB'||pose==='hoeB'||pose==='spike'||pose==='bump'?620:pose==='walk'||pose==='run'?900:230),dm=2*Math.sqrt(st)*(pose==='walk'||pose==='run'?.95:.62),n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;const p=K.p,v=K.v;if(o.snap){p.set(tg);v.fill(0)}else for(let i=0;i<n;i++)for(let j=0;j<20;j++){v[j]+=((tg[j]-p[j])*st-v[j]*dm)*h;p[j]+=v[j]*h}
 K.R.rotation.y=K.ry;K.B.position.y=.6+p[0];K.B.rotation.set(p[1],0,p[2]);K.T.rotation.set(p[3],p[4],p[5]);K.H.rotation.set(p[6],p[7],p[8]);const e=1+p[19]-p[0]*.12;K.T.scale.set(2-e>0?1+(1-e)*.6:1,e,1+(1-e)*.6);
 K.a[0].rotation.set(p[9],0,p[10]);K.f[0].rotation.x=p[11];K.a[1].rotation.set(p[12],0,p[13]);K.f[1].rotation.x=p[14];
 // paha ikut dilawan condong pinggul supaya kaki tetap menapak
 const c=pose==='lie'?0:p[1];K.l[0].rotation.set(p[15]-c,0,-.03);K.k[0].rotation.x=Math.max(0,p[16]);K.l[1].rotation.set(p[17]-c,0,.03);K.k[1].rotation.x=Math.max(0,p[18]);
 K.bl-=dt;const cl=o.eyes==='shut'?1:K.bl<.13?1:0;if(K.bl<0)K.bl=Math.random()<.2?.3:2+Math.random()*3.5;blink(K,cl)}
