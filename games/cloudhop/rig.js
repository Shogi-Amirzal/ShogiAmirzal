/* Mesin gerak hero Cloud Hop. Dipakai game utama (three r128) dan halaman contoh (r160).
   Tiap kanal pose memakai pegas, jadi ada ancang-ancang, lewat sedikit, lalu mengendap.
   Telapak kaki dikunci ke tanah; badan boleh menekuk dan bergoyang di atasnya. */
(function(G){'use strict';
var s=Math.sin,PI=Math.PI;function sst(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}function lerp(a,b,t){return a+(b-a)*t}function rf(a,b){return a+Math.random()*(b-a)}
function bump(a,b,c,d,x){return sst(a,b,x)*(1-sst(c,d,x))}
var LEG=['FL','FR','BL','BR'];
/* watak: f kecepatan napas dan ayunan, a besar gerak, tw kibasan ekor */
var ME={lion:{f:.9,a:1,tw:.9},wolf:{f:1.25,a:1,tw:1.3},bear:{f:.75,a:1.25,tw:.5},elephant:{f:.7,a:1.1,tw:1},turtle:{f:.85,a:.9,tw:.8},dragon:{f:1,a:1,tw:1},owl:{f:.9,a:1,tw:.6},whale:{f:.9,a:1,tw:1}};
var FW=[-.30,.72]; /* sayap naga saat berdiri: turun dan terlipat */
var JAW={lion:.50,wolf:.44,bear:.46,dragon:.46}; /* bukaan rahang paling lebar */
var DUR={lion:2.2,wolf:2.4,bear:2.5,elephant:2.2,turtle:2.3,owl:2.4,dragon:2.0,whale:1.9};
function make(TH,k,b){var R={TH:TH,k:k,b:b,S:{},rw:{},rl:{},t:0,c:0,pose:'',blT:rf(1,4),bl:9,look:[0,0,0],lk:[0,0,0],lkT:rf(.5,2),act:-1,actT:rf(2.5,6),seed:Math.random()*30};
 Object.keys(b).forEach(function(n){var o=b[n];if(!o)return;R.rl[n]=o.position.clone();var v=o.position.clone(),p=o.parent;while(p&&p.isBone){v.add(p.position);p=p.parent}R.rw[n]=v});
 R.q=[0,1,2,3,4,5,6].map(function(){return new TH.Quaternion()});R.v=[0,1,2,3,4,5].map(function(){return new TH.Vector3()});R.e=new TH.Euler();return R}
function pose(R,ps,u,fl,T,dt){var b=R.b,K=R.k,me=ME[K]||ME.lion,S=R.S,P={},i;dt=Math.min(dt,.05);R.t+=dt;if(ps!==R.pose){R.c=0;R.prev=R.pose;R.pose=ps;if(ps==='land')R.hit=1}R.c+=dt;var c=R.c,t=(T+R.seed)*me.f,A=me.a,quad=K==='lion'||K==='wolf'||K==='bear'||K==='elephant',fly=K==='dragon'||K==='owl',air=ps==='air',idle=ps==='idle',win=ps==='win',sad=ps==='sad',hov=fly&&R.fly&&!air&&ps!=='crouch'&&ps!=='land'&&ps!=='ride',first=fl&1,last=fl&2;
 var bx=0,by=0,bz=0,bp=0,bw=0,br=0,cp=0,cy=0,cr=0,hp=0,hy=0,hr=0,tl=0,ty=0,t2p=0,t2y=0,off=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],fp=[0,0,0,0],awF=0,awB=0,x=0,y=0,z=0,jw=0,lid=0,winkR=0,piv=0,spin=0,ret=0,arm=0,armZ=0,W=7,Z=.62;
 // ---- dasar: napas, geser berat badan, lirikan ----
 var br1=s(t*2.1),sw=s(t*.62);
 if(idle||ps==='ride'){W=6.5;by+=.007*br1*A;cp+=-.018*br1;bx+=.014*sw*A;br+=-.028*sw*A;cr+=.022*sw;cy+=.05*s(t*.62-.7);
  R.lkT-=dt;if(R.lkT<0){R.lkT=rf(1.1,3.4);R.lk=Math.random()<.35?[0,0,0]:[rf(-.55,.55),rf(-.12,.16),rf(-.13,.13)]}hy+=R.lk[0];hp+=R.lk[1]+.03*br1;hr+=R.lk[2]+.02*sw;cy+=R.lk[0]*.16;
  tl+=.10*s(t*1.3);ty+=.42*me.tw*s(t*1.9);t2y+=.55*me.tw*s(t*1.9-1.1);t2p+=.14*s(t*1.3-.9)}
 if(quad){tl=air?tl:tl+.04}
 // ---- selingan sewaktu diam ----
 if(idle){R.actT-=dt;if(R.actT<0){R.act=0;R.actT=rf(5,10)}if(R.act>=0){R.act+=dt/1.5;var a=R.act,e=bump(0,.18,.75,1,a);if(a>=1)R.act=-1;
   if(K==='lion'){hr+=.26*s(a*34)*bump(.15,.3,.6,.85,a);hy*=1-e;cr+=.05*s(a*34-1)*e;by-=.012*e}
   else if(K==='wolf'){hp+=.42*e;hy=hy*(1-e)+.28*s(a*13)*e;cp+=.10*e;by-=.02*e;ty+=.5*s(t*9)*e}
   else if(K==='bear'){br+=.09*s(a*9)*e;bx+=.03*s(a*9)*e;hr-=.12*s(a*9)*e;off[0][1]+=.05*Math.max(0,s(a*9))*e;off[1][1]+=.05*Math.max(0,-s(a*9))*e}
   else if(K==='elephant'){R.tq=-.75*e;hp-=.10*e}
   else if(K==='turtle'){hp-=.20*e;hr+=.20*s(a*7)*e;by+=.012*e}
   else if(K==='owl'){hy=hy*(1-e)+1.55*e*(R.sd||1);hr+=.12*e;if(a>.97)R.sd=-(R.sd||1)}
   else if(K==='dragon'){cp-=.12*e;hp-=.12*e;R.ws=.85*e}
   else if(K==='whale'){br+=.45*s(a*2*PI)*e}}}else R.act=-1;
 // ---- ancang-ancang, melayang, mendarat ----
 if(ps==='crouch'){var q0=s(u*PI/2);W=16;by-=.085*q0;bp+=.05*q0;cp+=.10*q0;hp-=.18*q0;tl+=.35*q0;t2p+=.3*q0;arm=.6*q0;lid=.25*q0}
 else if(ps==='land'){W=17;Z=.42;var q1=1-sst(0,1,u);by-=.075*q1;cp+=.16*q1;hp+=.10*q1;tl-=.35*q1;t2p-=.5*q1;arm=.5*q1;br+=.02}
 else if(air){W=22;Z=.75;var up=Math.cos(u*PI),arc=s(u*PI);
  if(quad||K==='turtle'){awF=awB=1;var g={wolf:1.15,lion:1,bear:.75,elephant:.55}[K]||.6;bp=-.36*up*g;cp=(-.20*up+.10*arc)*g;hp=.24*up*g-.08;by=.02*arc;var e1=bump(0,.16,.60,.92,u),e2=sst(.62,.95,u);
   off[0]=[.0,.13*e1,.17*e1+.07*e2];off[1]=[0,.10*e1,.12*e1+.10*e2];var k1=bump(-.05,.15,.45,.80,u),k2=sst(.5,.95,u);off[2]=[0,.05*k1+.05*k2,-.19*k1+.13*k2];off[3]=[0,.03*k1+.06*k2,-.16*k1+.16*k2];for(i=0;i<4;i++){off[i][1]*=g;off[i][2]*=g}fp=[.7*e1,.6*e1,.9*k1-.3*k2,.8*k1-.3*k2];tl=.55*up+.1;t2p=.5*up;ty=.2*s(T*9)}
  else if(fly){awB=1;bp=lerp(.50,.02,last?sst(.55,1,u):0)*(first?sst(0,.4,u):1);cp=.08;hp=-.8*bp;arm=-.35;var tr=(first?sst(.1,.4,u):1)*(last?1-sst(.62,1,u):1);off[2]=[0,.06*tr,-.13*tr];off[3]=[0,.05*tr,-.11*tr];fp[2]=fp[3]=.9*tr-.35*(last?sst(.7,1,u):0);tl=.12*s(T*8);t2p=.2*s(T*8-1)}}
 else if(ps==='ride'){hp-=.10;ty+=.3*s(T*3)}
 // ---- pose siap khas tiap hero ----
 else if(ps==='cheer'){W=15;Z=.55;c=c%(DUR[K]||2.2);by+=.006*br1;
  if(K==='lion'){x=bump(0,.28,.34,.52,c);y=bump(.36,.58,1.45,1.9,c);z=s(c*31)*y;by-=.065*x-.012*y;bz-=.04*x-.035*y;cp+=.20*x-.26*y;hp+=.36*x-.34*y;hr+=.085*z;hy+=.05*s(c*23)*y;cr+=.02*z;tl+=.35*x+.45*y;t2p+=.4*y;ty+=.5*s(c*8)*y;t2y+=.6*s(c*8-1)*y;off[0][2]+=.085*y;off[0][1]+=.09*bump(.34,.44,.46,.56,c);lid=.9*x}
  else if(K==='wolf'){x=bump(.05,.42,1.65,2.05,c);y=bump(.45,.75,1.55,1.85,c);by-=.050*x;bz-=.055*x;bp-=.36*x;cp-=.05*y;hp+=.30*x-.78*y+.025*s(c*26)*y;hr+=.05*s(c*3)*y;tl-=.25*x;ty+=.55*s(c*10)*x;t2y+=.6*s(c*10-1)*x;lid=y}
  else if(K==='bear'){x=bump(0,.18,.2,.36,c);y=bump(.22,.68,1.75,2.2,c);piv=1;by-=.06*x;cp+=.12*x;bp-=1.02*y;cp-=.06*y;hp+=.80*y;hr+=.16*s(c*5.5)*y;br+=.07*s(c*5.5)*y;awF=y;off[0]=[.09*y,(.06+.05*s(c*11))*y,(.13+.07*s(c*11))*y];off[1]=[-.05*y,.02*y,(.05+.03*s(c*11+2))*y];fp[0]=-.5*y;lid=bump(.6,.75,1.5,1.7,c)}
  else if(K==='elephant'){y=bump(.12,.42,1.5,1.9,c);z=s(c*8.5);by+=.004*y;cp-=.13*y;hp-=.20*y;br+=.055*z*y;bx+=.02*z*y;hr-=.06*z*y;off[0][1]+=.085*Math.max(0,z)*y;off[1][1]+=.085*Math.max(0,-z)*y;off[3][1]+=.05*Math.max(0,z)*y;off[2][1]+=.05*Math.max(0,-z)*y;ty+=.6*s(c*9)*y;lid=bump(.5,.62,1.3,1.5,c)}
  else if(K==='turtle'){ret=bump(.04,.20,.72,.92,c);spin=2*PI*sst(.10,.88,c);y=bump(1.0,1.22,1.8,2.15,c);by+=.03*bump(.1,.3,.6,.85,c);hr+=.22*y;hy+=.22*y;hp-=.12*y;off[0][1]+=.10*y;off[0][2]+=.06*y;fp[0]=-.5*y;winkR=bump(1.2,1.28,1.62,1.72,c)}
  else if(K==='owl'){x=bump(0,.32,.50,.78,c);y=bump(.55,.85,1.55,2.0,c);bp+=.30*x-.10*y;cp+=.18*x-.10*y;hp+=.22*x;hr+=.46*bump(1.0,1.18,1.7,1.95,c);hy+=.15*y;R.ws=y;R.wf=.16*s(c*13)*y;tl+=.2*x;lid=Math.max(x*.9,bump(1.15,1.25,1.4,1.5,c))}
  else if(K==='dragon'){x=bump(0,.42,.52,.68,c);y=bump(.55,.70,1.25,1.65,c);cp+=-.24*x+.26*y;bp+=-.08*x+.10*y;hp+=-.26*x-.04*y;hr+=.03*s(c*40)*y;by+=.015*x-.02*y;bz+=.03*y;R.ws=1.0*x+.45*y;arm=-.6*x+.5*y;armZ=.5*x;tl+=.25*x-.2*y;lid=.0}
  else if(K==='whale'){y=bump(0,.3,1.2,1.7,c);spin=0;br+=2*PI*sst(.22,1.15,c);by+=.13*y;bp-=.25*bump(.05,.25,.5,.9,c)-.15*bump(.8,1.0,1.3,1.6,c);lid=bump(1.1,1.2,1.5,1.62,c)}}
 // ---- menang: lompat girang berulang, tiap hero beda berat ----
 else if(win){W=18;Z=.6;var wc=c%2.4,hz=K==='elephant'?.09:K==='bear'?.12:K==='turtle'?.16:.26,n2=wc%.6/.6,jp=wc<1.8?Math.max(0,s(Math.min(1,n2/.72)*PI)):0,sd=(wc/.6|0)%2?1:-1;
  if(K==='bear'){piv=1;y=bump(0,.5,99,100,c);bp-=.98*y;cp-=.06*y;hp+=.74*y;awF=y;z=s(c*9);off[0]=[.10*y,(.10+.07*z)*y,.10*y];off[1]=[-.10*y,(.10-.07*z)*y,.10*y];br+=.10*s(c*4.5)*y;hr+=.14*s(c*4.5+.5)*y;by+=.02*Math.abs(z)*y}
  else if(K==='whale'){by+=.16+.08*s(c*3);bp-=.18*s(c*3+.8)}
  else if(fly){R.ws=.9;R.wf=.32*s(c*15);by+=hz*1.5*jp;hr+=.16*sd;awB=jp>.02?1:0;spin=2*PI*sst(1.2,1.72,wc);arm=-.9;armZ=.6;tl+=.3*jp;ty+=.5*s(c*9)}
  else{by+=hz*jp;awF=awB=jp>.02?1:0;bp-=.16*jp;br+=.09*sd*jp;hr+=.14*sd;hp-=.16;spin=K==='elephant'?0:2*PI*sst(1.2,1.63,wc);off[0]=[.02*jp,.05*jp,.05*jp];off[1]=[-.02*jp,.05*jp,.05*jp];off[2]=[0,0,-.06*jp];off[3]=[0,0,-.06*jp];tl+=.35;ty+=.7*s(c*11);t2y+=.7*s(c*11-1);if(K==='elephant'){z=s(c*10);br+=.05*z;off[0][1]+=.07*Math.max(0,z);off[1][1]+=.07*Math.max(0,-z)}}
  lid=wc>1.86&&wc<2.3?1:0}
 // ---- kena mundur: kaget, lalu lesu dan geleng ----
 else if(sad){W=11;Z=.6;x=bump(0,.07,.16,.34,c);y=sst(.28,.7,c);by+=.05*x-.035*y;bz-=.07*x+.02*y;cp+=-.20*x+.13*y;hp+=-.30*x+.40*y;hy+=.26*s(c*5.2)*y*(1-sst(1.5,2.1,c)*.8);hr+=.06*s(c*2.1)*y;tl-=.45*y;t2p-=.3*y;ty+=.08*s(c*3)*y;arm=.35*y;lid=y>.6&&(c%2.6)>1.0&&(c%2.6)<1.9?1:0;
  if(K==='turtle'){ret=.92*bump(.02,.16,1.0,1.5,c);hp-=.15*y}
  else if(K==='elephant'){R.tq=.35*y}
  else if(K==='wolf'){by-=.03*y;hy*=.5}
  else if(K==='bear'){bp-=.14*y;hp+=.1*y;by-=.02*y}
  else if(fly){R.ws=.8*x;arm=.5*y;cp+=.06*y}}
 if(ps==='cheer'){if(K==='lion')jw=y*(.85+.15*s(c*31));else if(K==='wolf')jw=y*.62;else if(K==='bear')jw=y*(.62+.38*s(c*5.5));else if(K==='dragon')jw=.18*x+y*(.9+.1*s(c*40))}else if(win)jw=.30+.30*Math.max(0,s(c*10));else if(ps==='sad')jw=.5*bump(0,.07,.22,.45,c);else if(air&&K==='dragon')jw=.25;
 // ---- naga dan burung hantu siaga di udara ----
 if(hov){awB=1;by+=(K==='owl'?.30:.26)+.045*s(t*2.3)-(sad?.10:0);bp+=.16+.03*s(t*1.1);hp-=.14;var dg=.5+.5*s(t*2.3-.8);off[2]=[0,.03+.02*dg,-.07];off[3]=[0,.02+.02*(1-dg),-.05];fp[2]=.75;fp[3]=.65;tl-=.15;ty+=.15*s(t*1.4);arm-=.15}
 // ---- paus berenang di udara ----
 if(K==='whale'){by+=.10+(idle?.028*s(t*1.7):0);if(air){W=20;bp=-Math.cos(u*PI)*.75;tl=.5*s(T*14);t2p=.45*s(T*14-.9)}else{if(sad){by-=.10*y;bp+=.26*y-.2*x;bw+=.22*s(c*4.5)*y*(1-sst(1.5,2.1,c));}tl=ps==='cheer'||win?.4*s(c*12):sad?-.22*y:.17*s(t*2.4);t2p=ps==='cheer'||win?.4*s(c*12-.9):.18*s(t*2.4-.9)}ty*=.3;t2y=0;hy=hp=hr=0;bw+=idle?.10*s(t*.5):0}
 if(K==='turtle'&&air){ret=(first?sst(0,.26,u):1)*(last?1-sst(.80,1,u):1);spin=PI*2*(first&&last?2:1)*(last?1-(1-u)*(1-u):u);bp*=1-ret;hp=0}
 // kedip
 R.blT-=dt;if(R.blT<0){R.bl=0;R.blT=Math.random()<.2?.28:rf(1.8,5)}if(R.bl<1){R.bl+=dt/.17;lid=Math.max(lid,s(Math.min(1,R.bl)*PI)>.35?1:0)}
 // ---- pegas ----
 function sp(n,v,w,z){var o=S[n];if(!o)return(S[n]=[v,0])[0];w=w||W;z=z||Z;var N=Math.max(1,Math.ceil(dt*w/.45)),h=dt/N;for(var j=0;j<N;j++){o[1]+=((v-o[0])*w*w-2*z*w*o[1])*h;o[0]+=o[1]*h}return o[0]}
 if(R.hit){R.hit=0;if(S.by)S.by[1]-=.55;if(S.hp)S.hp[1]+=1.6}
 // gulungan penuh paus tidak lewat pegas supaya tidak berputar balik
 var roll=0;if(K==='whale'&&ps==='cheer'){roll=2*PI*sst(.22,1.15,c);br-=roll}else if(K==='whale'&&win)roll=2*PI*sst(.2,1.2,c%2.4);
 by=sp('by',by);bx=sp('bx',bx);bz=sp('bz',bz);bp=sp('bp',bp);bw=sp('bw',bw);br=sp('br',br)+roll;cp=sp('cp',cp);cy=sp('cy',cy);cr=sp('cr',cr);var hw=ps==='idle'?5.5:W*.92;hp=sp('hp',hp,hw);hy=sp('hy',hy,hw);hr=sp('hr',hr,hw);var tw=Math.min(W,13);tl=sp('tl',tl,tw,.45);ty=sp('ty',ty,tw,.45);t2p=sp('t2p',t2p,tw*.8,.38);t2y=sp('t2y',t2y,tw*.8,.38);awF=sp('awF',awF,W,.95);awB=sp('awB',awB,W,.95);ret=sp('ret',ret,24,.8);ret=Math.max(0,Math.min(1,ret));
 // ---- tulis ke tulang ----
 var E=R.e,q=R.q,v=R.v,rw=R.rw,rl=R.rl;E.set(bp,bw+spin,br,'YXZ');q[0].setFromEuler(E);v[0].copy(rl.body);
 if(K==='bear'){v[1].copy(rw.hipBL);v[1].x=0;var pk=Math.min(1,Math.abs(bp)*3);v[2].copy(rl.body).sub(v[1]).applyQuaternion(q[0]).add(v[1]);v[0].lerp(v[2],pk)}
 v[0].x+=bx;v[0].y+=by;v[0].z+=bz;b.body.position.copy(v[0]);b.body.quaternion.copy(q[0]);
 q[1].copy(q[0]);v[3].copy(v[0]);if(b.chest){E.set(cp,cy,cr,'YXZ');b.chest.quaternion.setFromEuler(E);v[3].copy(rl.chest).applyQuaternion(q[0]).add(v[0]);q[1].multiply(b.chest.quaternion)}
 // kepala menahan arah pandang walau badan menunduk
 E.set(hp-(b.chest?cp*.7:0),hy,hr,'YXZ');if(b.head){b.head.quaternion.setFromEuler(E);b.head.scale.setScalar(1)}
 if(b.jaw)b.jaw.rotation.x=Math.max(0,sp('jw',jw*(JAW[K]||.4),ps==='idle'?9:18,.8));
 if(b.tail){E.set(tl,ty,0,'YXZ');b.tail.quaternion.setFromEuler(E)}if(b.tail2){E.set(t2p,t2y,0,'YXZ');b.tail2.quaternion.setFromEuler(E)}
 for(i=0;i<4;i++){var h=b['hip'+LEG[i]],f=b['foot'+LEG[i]];if(!h)continue;var fr=i<2,ox=sp('ox'+i,off[i][0]*(i===1||i===3?1:1)),oy=sp('oy'+i,off[i][1]),oz=sp('oz'+i,off[i][2]),ft=sp('ft'+i,fp[i]);
  if(K==='whale'){continue}
  if(fly&&fr){E.set(sp('ar',arm)+.07*s(t*1.6),0,(i?-1:1)*sp('az',armZ),'YXZ');h.quaternion.setFromEuler(E);continue}
  if(!f)continue;var useC=fr&&b.chest,pq=useC?q[1]:q[0],pp=useC?v[3]:v[0],aw=fr?awF:awB;
  v[1].copy(rl['hip'+LEG[i]]).applyQuaternion(pq).add(pp);               // pangkal kaki sekarang
  v[2].copy(rw['foot'+LEG[i]]);v[2].x+=ox;v[2].y+=oy;v[2].z+=oz;            // telapak di tanah
  v[4].copy(rw['foot'+LEG[i]]);v[4].x+=ox;v[4].y+=oy;v[4].z+=oz;v[4].sub(useC?rw.chest:rw.body).applyQuaternion(pq).add(pp);v[2].lerp(v[4],Math.max(0,Math.min(1,aw)));
  v[5].copy(rw['foot'+LEG[i]]).sub(rw['hip'+LEG[i]]);var L0=v[5].length();v[5].normalize();v[4].copy(v[2]).sub(v[1]);var L1=v[4].length(),k0=Math.max(.5,Math.min(1.45,L1/L0));v[4].normalize();
  q[2].copy(pq).invert?q[2].copy(pq).invert():q[2].inverse();v[4].applyQuaternion(q[2]);q[3].setFromUnitVectors(v[5],v[4]);h.quaternion.copy(q[3]);var w1=1/Math.sqrt(k0);h.scale.set(w1,k0,w1);
  E.set(ft,0,0,'YXZ');q[4].copy(q[3]).invert();q[5].copy(q[2]).slerp(q[6].identity(),Math.max(0,Math.min(1,aw)));f.quaternion.copy(q[4]).multiply(q[5]);q[5].setFromEuler(E);f.quaternion.multiply(q[5]);f.scale.set(1/w1,1/k0,1/w1)}
 if(K==='turtle'){var zz=1-.86*ret;['head','tail','hipFL','hipFR','hipBL','hipBR'].forEach(function(n){var o=b[n];o.scale.multiplyScalar?0:0;if(n==='head'||n==='tail')o.scale.setScalar(zz);else o.scale.multiplyScalar(zz);o.position.copy(rl[n]).multiplyScalar(1-.42*ret);o.position.y=rl[n].y*(1-.2*ret)+.03*ret;if(n==='head'){o.scale.setScalar(1-.95*ret);o.position.z-=.20*ret}})}
 if(K==='whale'){var fn=sp('fn',air?.75*s(T*11):ps==='cheer'||win?.65*s(c*9):sad?-.35*y:.20*s(t*1.9),14);b.hipFL.rotation.set(0,0,fn);b.hipFR.rotation.set(0,0,-fn)}
 if(fly&&b.wingL){var ow=K==='owl',ws=sp('ws',R.ws||0,11,.6),flap=air?.12+.72*Math.cos(T*17):ps==='ride'?.5*s(T*9):hov?.10+(ow?.62:.55)*Math.cos(T*(ow?10.5:7.6)):(ow?-.70:FW[0])+.05*s(t*1.9)+(R.wf||0)-(sad?.16*y:0),fold=air||ps==='ride'||hov?0:ow?.92:FW[1];if(hov){R.ws*=.25;R.wf=0}R.ws=0;R.wf=0;fold*=1-Math.min(1,Math.max(0,ws));flap+=ws*(ow?.75:.62);var w=sp('wg',flap,air?30:hov?26:12,.6),y1=sp('wy',fold,12,.7),t1=sp('wt',air?.24*s(T*17-.6):hov?.2*s(T*(ow?10.5:7.6)-.6):.05*s(t*1.9),24,.7);b.wingL.rotation.set(t1,y1,w);b.wingR.rotation.set(t1,-y1,-w)}
 if(K==='elephant'&&b.trunk){var on=ps==='cheer'?bump(.12,.42,1.5,1.9,c):win?sst(0,.4,c)*(.85+.15*s(c*10)):0,ea=sp('er',air?.75*s(T*11)-.1:on?.62*s(c*12)*on+.12:.12*s(t*1.8)+.10*Math.max(0,s(t*.8))*s(t*8),16,.6),a1=sp('tk',-1.0*on+(air?-.55:ps==='ride'?-.35:.08*s(t*1.5)),9,.5),a2=sp('tq',-.8*on+(air?-.4:.15*s(t*1.5-.9))+(R.tq||0),8,.42);R.tq=0;b.earL.rotation.y=-ea;b.earR.rotation.y=ea;b.trunk.rotation.set(a1,0,.09*s(t*1.05));b.trunk2.rotation.set(a2,0,.12*s(t*1.05-.8))}
 if(b.lidL){var l=lid>.55?1:.001;b.lidL.scale.setScalar(l);b.lidR.scale.setScalar(Math.max(l,winkR>.5?1:.001))}}
/* topi Santa: x,y,z di ruang model, ukuran, miring */
var HAT={lion:[0,1.07,.27,1.35],dragon:[0,1.0,.10,1.05],whale:[0,.66,.20,1.3],wolf:[0,.93,.20,1.0],bear:[0,.93,.28,1.25],elephant:[0,1.06,.22,1.3],turtle:[0,.86,.33,1.15],owl:[0,.88,.03,1.15]};
G.HeroRig={make:make,pose:pose,DUR:DUR,HAT:HAT}})(typeof window!=='undefined'?window:globalThis);
