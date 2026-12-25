// Karakter bergaya balok halus: kepala & badan kotak bersudut lembut, wajah dilukis
import {THREE,TAU,LOWQ,Bd,VC,box,cyl,patch} from './lib.js';
const G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const sm=(b,p,sh=true)=>{const m=b.mesh(VC,sh);p.add(m);return m};
// kotak yang melebar/menyempit dari bawah ke atas
const TC=new Map(),tap=(wb,db,wt,dt,h,r)=>{const k=[wb,db,wt,dt,h,r].join();let g=TC.get(k);if(!g){const W=Math.max(wb,wt),D=Math.max(db,dt);g=box(W,h,D,r).clone();const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)/h+.5;p.setX(i,p.getX(i)*(wb+(wt-wb)*u)/W);p.setZ(i,p.getZ(i)*(db+(dt-db)*u)/D)}const n=g.attributes.normal,sx=(wb-wt)/2/h,sz=(db-dt)/2/h,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(n,i);v.y+=Math.abs(v.x)*sx+Math.abs(v.z)*sz;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}g.computeBoundingBox();TC.set(k,g)}return g};
// ---- wajah ----
const S=1100,TW=1024,TH=820,Q=LOWQ?.25:.45,FM=new Map(),FG=new THREE.PlaneGeometry(TW/S,TH/S);FG.translate(0,.30,.2635);
const hex=(c,h,s,l)=>'#'+new THREE.Color(c).offsetHSL(h,s,l).getHexString();
export function face(c,shut,riang){const V=c.v||0,key=[riang|0,c.bl?c.eye:'',c.hair,c.bl||0,c.fem||0,V,shut|0].join('|');let m=FM.get(key);if(m)return m;
 const cv=document.createElement('canvas');cv.width=Math.round(TW*Q);cv.height=Math.round(TH*Q);const g=cv.getContext('2d');g.scale(Q,Q);g.translate(TW/2,TH/2);g.scale(S,-S);g.lineCap='round';g.lineJoin='round';
 const ink='#2a1a1a',rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()},ell=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()},ln=(p,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);p.length===4?g.lineTo(p[2],p[3]):g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
 const gr=c.hair&&new THREE.Color(c.hair).getHSL({}).l>.62?hex(c.hair,0,0,-.22):hex(c.hair,0,0,-.04);
 const tawa=()=>{g.fillStyle='#8f3034';g.beginPath();g.moveTo(-.062,-.124);g.lineTo(.062,-.124);g.quadraticCurveTo(.054,-.204,0,-.204);g.quadraticCurveTo(-.054,-.204,-.062,-.124);g.fill();g.save();g.clip();rr(0,-.200,.07,.044,.02,'#f4808a');rr(0,-.124,.112,.030,.006,'#fff');g.restore()};
 if(c.bl){for(const s of[-1,1]){const x=s*.128,y=-.035;rr(s*.212,-.135,.085,.045,.02,'rgba(245,110,120,.42)');
   if(shut){ln([x-.04,y-.01,x,y-.05,x+.04,y-.01],.013,ink);ln([x+s*.04,y-.01,x+s*.06,y+.004],.010,ink)}
   else{rr(x,y,.088,.128,.034,ink);g.save();g.beginPath();g.roundRect(x-.038,y-.059,.076,.112,.028);g.clip();rr(x,y,.09,.13,0,'#ffffff');const q=g.createLinearGradient(0,y+.055,0,y-.06);q.addColorStop(0,hex(c.eye,0,.02,-.2));q.addColorStop(.5,c.eye);q.addColorStop(1,hex(c.eye,0,.12,.2));rr(x-s*.004,y-.004,.062,.118,.024,q);rr(x-s*.004,y+.004,.028,.052,.012,'#1c1014');g.restore();
    rr(x+.015,y+.030,.024,.030,.009,'#fff');rr(x-.017,y-.036,.012,.015,.005,'rgba(255,255,255,.9)');
    ln([x-s*.044,y+.040,x-s*.01,y+.070,x+s*.046,y+.052],.017,ink);ln([x+s*.044,y+.052,x+s*.072,y+.070],.011,ink);ln([x+s*.046,y+.030,x+s*.072,y+.040],.009,ink)}
   ln([x-s*.042,.092,x+s*.008,.112,x+s*.05,.094],.011,gr)}
  if(riang)tawa();else{ln([-.034,-.150,0,-.182,.034,-.150],.012,'#b03a50');rr(0,-.176,.026,.012,.006,'#ee7f8e')}}
 else{const w=[.058,.052,.062,.054][V%4],h=[.105,.092,.088,.112][V%4],dx=[.125,.13,.122,.128][V%4];for(const s of[-1,1]){const x=s*dx,y=-.022;rr(s*.212,-.130,.082,.044,.018,'rgba(240,110,100,.40)');
   if(shut)ln([x-.032,y-.004,x,y-.026,x+.032,y-.004],.013,ink);else{rr(x,y,w,h,w*.44,ink);rr(x+.009,y+h*.22,.021,.026,.008,'#fff');rr(x-.010,y-h*.26,.010,.012,.004,'rgba(255,255,255,.75)');if(c.fem){ln([x+s*w*.42,y+h*.36,x+s*(w*.5+.026),y+h*.5],.011,ink);ln([x+s*w*.5,y+h*.16,x+s*(w*.5+.024),y+h*.24],.009,ink)}}
   const b=[.004,.012,-.002,.007][V%4];ln([x-s*.036,c.fem?.080:.074-b,x+s*.004,c.fem?.098:.092,x+s*.042,.076+b*.6],c.fem?.011:[.020,.024,.017,.021][V%4],gr)}
  const mc=c.fem?'#b8465a':'#8a3a34';if(riang)tawa();else if(V%4===1){g.fillStyle='#8f3034';g.beginPath();g.moveTo(-.042,-.134);g.lineTo(.042,-.134);g.quadraticCurveTo(.034,-.184,0,-.184);g.quadraticCurveTo(-.034,-.184,-.042,-.134);g.fill();rr(0,-.140,.058,.012,.004,'#fff')}else ln(V%4===2?[-.026,-.144,.008,-.160,.040,-.136]:[-.038,-.138,0,-.172,.038,-.138],.012,mc);
  if(V===5||V===7||c.bintik)for(const s of[-1,1])for(const[a,d]of[[.17,-.085],[.20,-.095],[.185,-.108]])ell(s*a,d,.005,.005,'rgba(150,80,50,.55)')}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 m=patch(new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'chr');FM.set(key,m);return m}
export const blink=(K,cl)=>{if(K.shut!==cl){K.shut=cl;K.eye.material=face(K.c,cl,K.riang)}};
export const riang=(K,v)=>{if((K.riang|0)!==(v|0)){K.riang=v|0;K.eye.material=face(K.c,K.shut|0,v)}};
// ---- rambut ----
function ikal(b,c){const h=c.hair,h2=hex(h,.01,.02,.055),big=c.hat&&c.hat!=='band',B=(w,hh,d,x,y,z,o={},r=.05,k=h)=>b.add(box(w,hh,d,r),k,x,y,z,{g:.84,...o});
 B(.68,.42,.24,0,.36,-.20,{},.09);for(const s of[-1,1]){B(.09,.24,.30,s*.325,.40,-.02,{rz:s*.10},.04);B(.10,.12,.14,s*.345,.27,-.10,{rz:s*.35},.045,h2)}for(const[x,y,z,r]of[[-.24,.14,-.29,.3],[-.08,.12,-.31,-.2],[.09,.13,-.31,.25],[.24,.15,-.29,-.3]])B(.17,.15,.13,x,y,z,{rz:r},.05,h2);
 if(big){for(const[x,w,r]of[[-.21,.17,.35],[-.05,.19,.1],[.12,.18,-.15],[.25,.12,-.45]])B(w,.11,.09,x,.425,.265,{rz:r},.04,x<0?h2:h);return}B(.67,.22,.58,0,.54,-.03,{},.10);let i=0;for(const[x,y,z,w,r]of[[-.24,.63,.10,.22,.45],[-.07,.67,.14,.24,.18],[.11,.68,.10,.24,-.22],[.26,.62,.06,.20,-.5],[-.20,.66,-.12,.24,.3],[.02,.70,-.10,.26,-.1],[.21,.66,-.14,.22,-.35],[-.10,.63,-.30,.24,.15],[.12,.62,-.30,.22,-.2],[.30,.52,-.16,.16,-.7],[-.31,.52,-.14,.16,.7]])B(w,.14,.22,x,y,z,{rz:r,rx:-.12},.055,i++%3?h:h2);
 for(const[x,y,w,r]of[[-.26,.47,.18,.55],[-.11,.485,.21,.30],[.06,.50,.20,-.18],[.19,.48,.18,-.45],[.30,.455,.13,-.8]])B(w,.15,.10,x,y,.268,{rz:r},.045,x<-.2||x>.25?h2:h)}
function hair(b,c){if(c.sty==='ikal')return ikal(b,c);const hr=c.hair,rb=c.rib||'#d86a8a',big=c.hat&&c.hat!=='band'&&c.hat!=='beret',V=c.v||0,st=c.sty,B=(w,h,d,x,y,z,o={},r=.04,k=hr)=>b.add(box(w,h,d,r),k,x,y,z,{g:.86,...o});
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
 else if(st==='bun'){B(.34,.1,.32,0,big?.2:.645,big?-.32:-.12,{},.04,rb);B(.28,.22,.27,0,big?.2:.74,big?-.38:-.12,{},.08)}
 else if(st==='pig')for(const s of[-1,1]){B(.09,.1,.1,s*.375,.38,-.05,{},.03,'#ffd34f');B(.17,.2,.18,s*.43,.27,-.05,{rz:s*.12},.055);B(.13,.17,.14,s*.46,.1,-.05,{rz:s*.12},.045)}
 else if(st==='hime'){B(.66,.94,.18,0,-.08,-.21,{g:.8},.06);for(const s of[-1,1]){B(.115,.56,.17,s*.312,.13,.10,{},.03);B(.10,.80,.16,s*.30,-.04,-.10,{g:.8},.04)}}
 else if(st==='wavy'){const L=[[.62,.2,0],[.68,.18,.02],[.62,.17,-.02],[.52,.15,.02]];let y=.18;for(const[w,h,x]of L){B(w,h,.2,x,y,-.21,{g:.84},.07);y-=h*.86}for(const s of[-1,1]){let y=.24;for(const[w,h,x]of[[.13,.17,.325],[.15,.16,.345],[.13,.15,.325],[.14,.14,.34],[.09,.10,.33]]){B(w,h,w+.05,s*x,y,.07,{},.045);y-=h*.86}}}
 else if(st==='half'){B(.62,.62,.19,0,.08,-.21,{g:.8},.08);B(.46,.13,.16,0,-.26,-.2,{g:.8},.05);for(const s of[-1,1]){B(.11,.40,.18,s*.32,.22,.05,{},.045);B(.09,.16,.14,s*.325,-.03,.07,{rz:-s*.18},.04)}for(const s of[-1,1])B(.17,.13,.07,s*.10,.50,-.345,{rz:s*.35},.03,rb);B(.07,.08,.09,0,.50,-.35,{},.02,rb)}
 else if(st==='braid'){B(.64,.42,.19,0,.22,-.21,{},.08);for(let i=0;i<6;i++)B(.165-i*.010,.115,.155-i*.008,.30-i*.012,.17-i*.098,.10+Math.min(i,2)*.045,{rz:i%2?.28:-.28},.04);B(.12,.06,.12,.235,-.40,.19,{},.02,rb);B(.10,.12,.09,.235,-.48,.19,{},.035);B(.09,.34,.2,-.32,.26,.02,{},.04)}
 else if(st==='pony'){B(.62,.30,.18,0,.26,-.21,{},.07);B(.2,.10,.2,0,.66,-.24,{rx:-.5},.03,rb);for(const s of[-1,1]){B(.18,.14,.08,s*.13,.72,-.25,{rz:s*.4},.03,rb);B(.07,.30,.10,s*.318,.24,.16,{},.025)}for(const[y,z,w,h]of[[.72,-.38,.26,.22],[.56,-.50,.27,.24],[.36,-.54,.25,.24],[.16,-.53,.21,.22],[-.01,-.50,.14,.16]])B(w,h,.2,0,y,z,{rx:.12},.06)}
 if(c.beard){B(.54,.15,.12,0,.055,.235,{},.045);for(const s of[-1,1]){B(.09,.24,.14,s*.27,.14,.215,{},.035);B(.13,.05,.05,s*.066,.205,.272,{rz:-s*.16},.018)}}}
// ---- topi & hiasan ----
const oct=(r,h)=>cyl(r,r,h,8);
function hat(b,c){const H=c.hat,h=c.hc||'#f0cc6a',A=(g,k,x,y,z,o={})=>b.add(g,k,x,y,z,{g:.88,...o}),t={rx:-.10},dk=q=>hex(h,0,0,q);
 if(H==='straw'){A(oct(.53,.045),h,0,.505,-.03,{...t,ry:Math.PI/8,s:[1,1,.95]});A(oct(.545,.022),dk(-.12),0,.498,-.03,{...t,ry:Math.PI/8,s:[1,1,.95]});A(box(.655,.25,.60,.10),h,0,.615,-.045,t);A(box(.672,.075,.617,.03),c.rib||'#d9493c',0,.548,-.038,{...t,g:1})}
 else if(H==='cap'){A(box(.665,.24,.61,.10),h,0,.575,-.025);A(box(.52,.045,.27,.02),dk(-.08),0,.485,.375,{rx:.08});A(box(.08,.04,.08,.015),'#fff',0,.70,-.03);if(c.logo)A(box(.15,.12,.03,.012),c.logo,0,.575,.285,{g:1})}
 else if(H==='fedora'){A(oct(.45,.045),h,0,.505,-.03,{...t,ry:Math.PI/8});A(tap(.655,.60,.54,.48,.27,.07),h,0,.62,-.045,t);A(box(.668,.075,.613,.03),c.hb||'#1c1c22',0,.545,-.038,{...t,g:1})}
 else if(H==='koboi'){A(oct(.50,.045),h,0,.505,-.02,{ry:Math.PI/8,s:[1.12,1,1]});for(const s of[-1,1])A(box(.17,.05,.74,.022),dk(.02),s*.525,.545,-.02,{rz:s*.5});A(tap(.66,.60,.52,.48,.28,.07),h,0,.64,-.04);for(const s of[-1,1])A(box(.20,.09,.42,.04),h,s*.13,.79,-.04,{rz:-s*.28});A(box(.675,.07,.615,.025),c.hb||'#a5522a',0,.555,-.04,{g:1})}
 else if(H==='sailor'){A(box(.66,.10,.605,.03),'#2c5f8e',0,.515,-.03);A(box(.68,.06,.625,.025),'#ffffff',0,.565,-.03);A(box(.76,.12,.70,.05),h,0,.63,-.03)}
 else if(H==='chef'){A(box(.66,.17,.605,.05),'#ffffff',0,.555,-.03);A(tap(.62,.58,.76,.70,.26,.09),'#ffffff',0,.75,-.03);A(box(.30,.08,.28,.035),'#ffffff',.05,.885,-.02,{rz:-.1})}
 else if(H==='beret'){A(box(.74,.14,.68,.065),h,.05,.645,-.04,{rz:-.16});A(box(.055,.07,.055,.02),dk(-.08),.08,.735,-.04,{rz:-.16})}
 else if(H==='bucket'){A(tap(.88,.82,.67,.62,.13,.025),h,0,.50,-.025,t);A(tap(.665,.61,.57,.52,.2,.07),h,0,.635,-.04,t);A(box(.672,.06,.617,.025),c.hb||'#fff',0,.575,-.035,{...t,g:1})}
 else if(H==='kerucut'){A(tap(.70,.64,.52,.48,.26,.06),h,0,.60,-.03,t);A(tap(.50,.46,.30,.28,.26,.05),h,0,.83,-.07,{rx:-.22});A(tap(.28,.26,.12,.12,.26,.03),h,0,1.05,-.15,{rx:-.5});A(box(.16,.16,.16,.07),'#fff4d8',0,1.18,-.25);A(box(.74,.11,.68,.05),'#fff4d8',0,.50,-.03,t)}
 else if(H==='selam'){A(box(.74,.14,.70,.05),h,0,.60,-.03);A(box(.60,.12,.56,.05),dk(-.04),0,.72,-.03);A(box(.80,.62,.12,.05),h,0,.30,-.33);for(const s of[-1,1])A(box(.10,.60,.62,.04),h,s*.38,.30,-.03);A(box(.76,.10,.10,.03),h,0,.52,.30);A(box(.16,.12,.16,.04),dk(-.08),0,.83,-.03);for(const s of[-1,1])A(oct(.12,.05),dk(-.08),s*.44,.34,-.02,{rz:Math.PI/2})}
 else if(H==='daun'){A(box(.86,.07,.92,.03),h,0,.565,-.02,{rx:-.06});A(box(.62,.07,.34,.03),h,0,.555,.52,{rx:.16});A(box(.32,.06,.24,.03),dk(.04),0,.50,.74,{rx:.3});A(box(.6,.1,.6,.05),dk(-.03),0,.62,-.05);A(box(.05,.03,1.25,.01),'#c4ea98',0,.68,.0,{rx:-.02});for(const s of[-1,1])for(const z of[-.25,.02,.28])A(box(.34,.02,.035,.008),'#c4ea98',s*.2,.665,z,{ry:s*.5});A(tap(.08,.08,.05,.05,.3,.02),'#7fae4a',0,.80,-.18,{rx:-.4});A(box(.13,.12,.13,.05),'#e8382f',.22,.72,.12);A(box(.05,.06,.05,.02),'#2a2024',.22,.72,.2)}
 else if(H==='band'){A(box(.695,.075,.655,.025),h,0,.455,-.005,{g:1});A(box(.1,.16,.05,.02),h,.12,.36,-.335,{rz:.3})}
 const fl=(x,y,z,co,k=1)=>{b.add(box(.10*k,.035*k,.035,.01),co,x,y,z,{g:1}).add(box(.035*k,.10*k,.035,.01),co,x,y,z,{g:1}).add(box(.036*k,.036*k,.05,.008),'#f2a53c',x,y,z+Math.sign(z+.1)*.006,{g:1})};
 if(c.crown){const co=['#ff7fa6','#ffffff','#ffd34f'];b.add(box(.69,.035,.63,.012),'#5d9a3e',0,.555,-.012);for(let i=0;i<5;i++)fl(-.28+i*.14,.562,.315,co[i%3],1.15);for(const s of[-1,1])for(let i=0;i<3;i++){b.add(box(.035,.11,.11,.012),co[(i+1)%3],s*.352,.562,.18-i*.2,{g:1}).add(box(.05,.038,.038,.008),'#f2a53c',s*.356,.562,.18-i*.2)}}
 if(c.topibunga)for(const[x,y,q,k]of[[.25,.56,'#ff9fb8',1.5],[.13,.545,'#ffffff',1.1]])fl(x,y,.30,q,k);
 if(c.pin)b.add(box(.13,.045,.03,.012),'#f2c14e',.235,.50,.318,{rz:-.2,g:1}).add(box(.055,.055,.045,.014),c.pin,.29,.488,.322,{rz:.78,g:1});
 if(c.bl)for(const s of[-1,1])b.add(box(.035,.04,.035,.01),c.ear||'#f2c14e',s*.335,.185,.03,{g:1})}
export function mkChar(c){const FT=c.fat||1,bl=c.bl,sk=c.skin,g=new THREE.Group(),R=G(g,0,0,0),B=G(R,0,.6,0),T=G(B,0,.02,0),H=G(T,0,.60,0),K={g,R,B,T,H,c,ry:0,p:new Float32Array(20),v:new Float32Array(20),t:Math.random()*9,bl:2+Math.random()*3,ph:0};
 const w=bl?.37:.44,d=bl?.27:.30,z=d/2;
 {const b=new Bd(.5).bare(),A=(q,k,x,y,zz,o={})=>b.add(q,k,x,y,zz,{g:.88,...o});
  if(bl){A(tap(.30,.235,w,d,.44,.06),c.shirt,0,.35,0);A(box(.31,.055,.245,.02),c.trim||'#ffffff',0,.125,0,{g:1})}else A(box(w,.60,d,.08),c.shirt,0,.27,0,{g:.84});
  if(c.skirt){const h=c.long?.50:.36,q=c.long?.60:.54;A(tap(q,q*.80,bl?.31:.44,bl?.245:.31,h,.045),c.skirt,0,.12-h/2,0,{g:.86});if(c.long)A(tap(q-.012,q*.8-.012,q-.03,q*.8-.026,.05,.022),c.trim||'#ffffff',0,.12-h+.035,0,{g:1});else if(!bl)A(box(.452,.055,.322,.02),hex(c.skirt,0,0,-.12),0,.115,0)}
  if(c.bib){A(box(.455,.33,.315,.07),c.bib,0,.095,0);A(box(.28,.21,.04,.018),c.bib,0,.345,.148);A(box(.15,.10,.03,.012),hex(c.bib,0,0,.05),0,.33,.166);for(const s of[-1,1])A(box(.065,.24,.03,.012),c.bib,s*.11,.49,.148).add(box(.05,.05,.03,.012),'#f2c14e',s*.11,.425,.168,{g:1}).add(box(.065,.34,.03,.012),c.bib,s*.11,.42,-.148).add(box(.065,.03,.31,.012),c.bib,s*.11,.572,0)}
  if(c.vest){A(box(.462,.46,.322,.06),c.vest,0,.33,0);A(box(.13,.47,.03,.01),c.shirt,0,.335,.152,{g:1});for(let i=0;i<3;i++)A(box(.03,.03,.02,.008),'#f2c14e',.09,.22+i*.1,.164,{g:1})}
  if(c.belt){A(box(.458,.07,.318,.02),'#4a3322',0,.04,0);A(box(.09,.08,.03,.012),'#f2c14e',0,.04,.158,{g:1})}
  if(c.coat){A(tap(bl?.42:.52,bl?.32:.37,bl?.40:.47,bl?.30:.33,.66,.05),'#f7fafb',0,.25,0,{g:.9});const f=bl?.158:.178;A(box(.018,.60,.02,.006),'#c3d0d6',0,.23,f+.002);for(const s of[-1,1])A(box(.075,.20,.02,.008),'#e6eef1',s*.05,.47,f-.004,{rz:s*.3});A(box(.105,.036,.02,.006),'#d9433a',bl?.10:.12,.33,f,{g:1});A(box(.036,.105,.02,.006),'#d9433a',bl?.10:.12,.33,f,{g:1})}
  if(c.apron){const a=c.apron;if(c.long)A(tap(.40,.022,.24,.022,.43,.01),a,0,-.10,.182,{rx:-.21,g:.94});else A(tap(.40,.03,.36,.03,.34,.012),a,0,-.045,c.skirt?.196:.166,{rx:c.skirt?-.14:-.05,g:.94});A(box(bl?.22:.27,.30,.022,.01),a,0,.28,bl?.128:.160,{rx:bl?.04:0,g:.94});A(box(bl?.325:.455,.05,bl?.255:.318,.018),a,0,.12,0);for(const s of[-1,1])A(box(.04,.18,.02,.008),a,s*(bl?.09:.115),.49,z+.002);if(!bl)A(box(.15,.09,.02,.01),hex(a,0,0,-.06),0,-.03,c.skirt?.214:.184)}
  if(c.robe){A(tap(.58,.44,.47,.33,1.02,.06),c.robe,0,.07,0,{g:.75});A(box(.14,.06,.04,.015),'#ffffff',0,.555,.155,{g:1});A(box(.04,.20,.02,.008),'#f2c14e',0,.33,.19,{g:1});A(box(.12,.04,.02,.008),'#f2c14e',0,.37,.189,{g:1})}
  if(c.jaket){const f=bl?.142:.162;A(box(.02,.5,.02,.006),hex(c.shirt,0,0,-.16),0,.30,f);for(let i=0;i<3;i++)for(const s of[-1,1])A(box(.05,.05,.03,.012),c.jaket,s*.065,.18+i*.13,f+.004,{g:1});for(const s of[-1,1])A(box(.12,.09,.03,.012),hex(c.shirt,0,0,-.07),s*(bl?.09:.13),.12,f+.002,{g:1})}
  if(c.kotak)for(const y of[.14,.30,.46])A(box(w+.006,.03,d+.006,.01),c.kotak,0,y,0,{g:1});
  if(c.badge)A(box(.08,.08,.025,.012),'#f2c14e',.12,.42,.155,{rz:.78,g:1});if(c.tie)A(box(.07,.05,.04,.012),c.tie,0,.53,.155,{g:1}).add(tap(.09,.025,.05,.025,.24,.01),c.tie,0,.385,.156,{g:1});if(c.num)A(box(.22,.07,.02,.01),'#fff',0,.36,.152,{g:1});
  if(c.scarf)A(box(.38,.12,.34,.045),c.scarf,0,.575,0).add(box(.11,.22,.05,.02),c.scarf,.1,.46,.17,{rz:.15});
  if(c.neck)A(box(.21,.022,.02,.006),'#f2c14e',0,.525,z+.002,{g:1}).add(box(.045,.045,.025,.01),c.neck,0,.495,z+.006,{rz:.78,g:1});if(c.collar)for(const s of[-1,1])A(box(.13,.06,.03,.012),c.collar,s*.066,.545,z-.004,{rz:s*.35,g:1});
  const m=sm(b,T);m.scale.set(FT,1,FT*1.04);if(FT>1.12){const e=new Bd(.5).bare();e.add(box(.44*FT,.34,.24*FT,.10),c.bib||c.shirt,0,.13,.07*FT,{g:.88});if(c.apron)e.add(box(.36*FT,.36,.05,.02),c.apron,0,.11,.185*FT,{g:.95});if(c.vest)for(const s of[-1,1])e.add(box(.15*FT,.35,.24*FT,.07),c.vest,s*.155*FT,.135,.072*FT);if(!c.bib&&!c.apron)for(const y of[.06,.18])e.add(box(.032,.032,.02,.008),'#f2c14e',0,y,.192*FT);sm(e,T)}}
 {const b=new Bd(.5).bare();b.add(box(bl?.16:.19,.12,bl?.15:.18,.04),sk,0,-.01,0,{g:.8}).add(box(.6,.56,.52,.13),sk,0,.30,0,{g:.95});for(const s of[-1,1])b.add(box(.06,.12,.12,.03),sk,s*.31,.26,-.01);hair(b,c);hat(b,c);sm(b,H);const f=new THREE.Mesh(FG,face(c,0));f.userData.keep=1;f.renderOrder=3;K.eye=f;K.shut=0;H.add(f)}
 K.a=[];K.f=[];K.l=[];K.k=[];const ax=w/2*FT+(bl?.055:.07),aw=bl?.115:.15;
 for(const s of[-1,1]){const a=G(T,s*ax,.46,0),b=new Bd(.5).bare();if(bl)b.add(box(.165,.19,.185,.055),c.coat?'#f7fafb':c.shirt,0,-.045,0,{g:.9}).add(box(.17,.03,.19,.012),c.coat?'#d5e0e4':c.trim||'#ffffff',0,-.135,0,{g:1}).add(box(aw,.14,aw,.03),sk,0,-.18,0);else b.add(box(aw,.30,aw+.01,.045),c.robe||(c.coat?'#f7fafb':c.shirt),0,-.09,0,{g:.9});sm(b,a);
  const f=G(a,0,-.22,0),e=new Bd(.5).bare();e.add(box(aw-.018,.21,aw-.012,.035),bl||!c.slv?sk:c.robe||(c.coat?'#f7fafb':c.shirt),0,-.075,0);if(c.slv&&!bl)e.add(box(aw+.006,.05,aw+.012,.018),c.slv,0,-.16,0,{g:1});e.add(box(aw-.012,.11,aw+.004,.04),sk,0,-.215,.004);sm(e,f);K.a.push(a);K.f.push(f)}
 const lx=(bl?.09:.112)*(1+(FT-1)*.6),lw=bl?.145:.195;for(const s of[-1,1]){const a=G(B,s*lx,.02,0),b=new Bd(.5).bare();b.add(box(lw,.33,lw+.01,.05),c.bare&&bl?sk:c.pants,0,-.115,0,{g:.9});sm(b,a);const k=G(a,0,-.26,0),e=new Bd(.5).bare(),q=lw-.02;e.add(box(q,.22,q+.01,.04),c.bare?sk:c.pants,0,-.07,0);if(c.boot)e.add(box(q+.025,bl?.12:.16,q+.035,.035),c.boot,0,-.21,0).add(box(q+.03,.105,.29,.04),c.boot,0,-.275,.045).add(box(q+.045,.035,.31,.012),'#3a2a20',0,-.328,.045);else e.add(box(q,.12,q,.03),sk,0,-.2,0).add(box(q+.01,.09,.27,.035),sk,0,-.295,.045);sm(e,k);K.l.push(a);K.k.push(k)}
 K.hand=G(K.f[1],0,-.22,.02);const ht=c.ht||1,sx=ht>1?1+(ht-1)*.35:ht**.5;g.scale.set(sx,ht,sx);const hh=ht**.7*(bl?1.05:1),k=bl?.90:.95;H.scale.set(k/sx,k/hh,k/sx);return K}
