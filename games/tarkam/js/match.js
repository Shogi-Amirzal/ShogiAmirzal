// The football itself: rules, physics and bots. No graphics here, so it also runs in Node for balance tests.
// the pitch: the beach is wide open, the alley is narrower with lively walls
export let HW=8.5,WALL=0;export const setField=(w,wall)=>{HW=w;WALL=wall;};
export const HL=14,GW=2.2,GH=2.15,BR=.21,GRAV=18;
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,len=Math.hypot,sgn=v=>v<0?-1:1;
export const LEVELS=[
  {name:'Santai',spd:.86,react:.55,aim:1.7,def:.55,save:.80,trick:.25,think:.5},
  {name:'Jago',spd:.96,react:.30,aim:1.0,def:.85,save:1,trick:.5,think:.28},
  {name:'Legenda',spd:1.03,react:.17,aim:.62,def:1.15,save:1.12,trick:.8,think:.16}];
const DUR={pass:.36,shoot:.52,volley:.6,salto:1.25,header:.55,slide:.86,steal:.42,stumble:.8,fall:1.35,dive:1.1,jumpsave:.6,throw:.55,spin:.52,elastico:.42,nutmeg:.40,sombrero:.78,drag:.38};
const TRICK=new Set(['spin','elastico','nutmeg','sombrero','drag']);
export const TRICKNAME={spin:'PUTAR GASING',elastico:'GOCEK MAUT',nutmeg:'KOLONG!',sombrero:'TOPI TERBANG',drag:'TARIK MUNDUR'};

export function createMatch(defs,o){
  const R=o.rng||Math.random,rand=(a,b)=>a+R()*(b-a),lv=LEVELS[o.level],humans=o.humans;
  const P=[];defs.forEach((td,t)=>td.players.forEach((d,i)=>P.push({d,team:t,i,keeper:i===3,x:0,z:0,vx:0,vz:0,a:0,act:null,cd:0,stam:1,boost:0,think:0,buf:null,hold:0,tx:0,tz:0,seen:0,run:false,bank:0,cmd:[0,0,false]})));
  const B={x:0,y:BR,z:0,vx:0,vy:0,vz:0,curl:0,owner:null,last:null,target:null,fire:0,age:9,mag:null,kind:'',ph:0,assist:null};
  const M={humans,players:P,ball:B,score:[0,0],meter:[0,0],combo:[0,0],time:o.seconds,golden:false,state:'kickoff',st:1.2,ev:[],sel:humans.map(()=>null),gk:humans.map(()=>null),charge:humans.map(()=>-1),scorer:null,kick:0,T:0,next:humans.map(()=>null),
    stats:[0,1].map(()=>({shots:0,tricks:0,tackles:0,saves:0,own:0,passes:0}))};
  const ev=(t,q={})=>M.ev.push({t,...q}),side=t=>t?-1:1,gx=t=>side(t)*HL,foes=t=>P.filter(p=>p.team!==t),mates=p=>P.filter(q=>q.team===p.team&&q!==p);
  const isH=t=>humans.includes(t),L=t=>isH(t)?LEVELS[1]:lv;
  const act=(p,n,d={})=>{p.act={n,t:0,dur:DUR[n]*(d.k||1),d,hit:false};};
  const down=p=>p.act&&(p.act.n==='fall'||p.act.n==='stumble'),busy=p=>!!p.act&&!['pass','throw'].includes(p.act.n),inTrick=p=>p.act&&TRICK.has(p.act.n)&&p.act.t<p.act.dur*.85;
  const D=(a,b)=>len(a.x-b.x,a.z-b.z);
  const meter=(t,v)=>{const w=M.meter[t];M.meter[t]=clamp(w+v,0,100);if(w<100&&M.meter[t]>=100)ev('ready',{team:t});};

  function kickoff(t){
    const F=[[-1,0],[-4.6,-4.2],[-6.6,3.6],[-HL+.7,0]];
    for(const p of P){const s=side(p.team);let[x,z]=F[p.i];if(p.team!==t&&p.i===0)x=-3.4;Object.assign(p,{x:x*s,z:z*s,vx:0,vz:0,a:s>0?Math.PI/2:-Math.PI/2,act:null,cd:0,buf:null,hold:0,boost:0});}
    const k=P.find(p=>p.team===t&&p.i===0);k.x=-side(t)*.55;Object.assign(B,{x:0,y:BR,z:0,vx:0,vy:0,vz:0,curl:0,owner:k,last:k,target:null,fire:0,mag:null,assist:null,safe:null});
    M.gk=humans.map(()=>null);M.state='kickoff';M.st=1.1;M.kick=t;M.combo=[0,0];M.scorer=null;
    humans.forEach((h,i)=>{M.sel[i]=P.find(p=>p.team===h&&p.i===(h===t?0:1));M.charge[i]=-1;});ev('kickoff',{team:t});
  }
  // how many opponents stand in the way from p to a point
  function lane(p,x,z,w=1){const dx=x-p.x,dz=z-p.z,l=len(dx,dz)||1;let n=0;for(const q of foes(p.team)){if(down(q))continue;const k=((q.x-p.x)*dx+(q.z-p.z)*dz)/(l*l);if(k<.06||k>1.02)continue;const d=len(p.x+dx*k-q.x,p.z+dz*k-q.z);if(d<w)n+=1-d/w*.5;}return n;}
  const press=p=>foes(p.team).reduce((m,q)=>down(q)?m:Math.min(m,D(p,q)),99);
  function receiver(p,ax,az,human){let best=null,bs=-1e9;const s=side(p.team);
    for(const q of mates(p)){const dx=q.x-p.x,dz=q.z-p.z,d=len(dx,dz)||1,al=(dx*ax+dz*az)/d;
      let v=human?al*9-d*.10-lane(p,q.x,q.z)*1.0:(q.x-p.x)*s*.32-lane(p,q.x,q.z)*4-Math.abs(d-7)*.16+Math.min(4,press(q))*.9+al*.6;
      if(q.keeper)v-=human?3:6;if(down(q))v-=9;if(v>bs){bs=v;best=q;}}return[best,bs];}
  function letGo(p,vx,vy,vz){B.owner=null;B.last=p;B.mag=null;B.curl=0;B.vx=vx;B.vy=vy;B.vz=vz;B.age=0;p.cd=.28;for(const q of P)q.seen=0;}
  // in the alley a blocked pass can go round the opponent off a side wall
  function offWall(p,tx,tz){let best=null;for(const s of[-1,1]){const zw=s*(HW-BR),d1=Math.abs(zw-B.z),d2=Math.abs(zw-tz)/.93,dx=tx-B.x,k=d1/(d1+d2||1),hx=B.x+dx*k,d=len(dx,d1+d2);if(d>17||d1<.8||Math.abs(hx)>HL-1)continue;const n=lane(p,hx,zw)+lane({x:hx,z:zw,team:p.team},tx,tz);if(n<.35&&(!best||d<best.d))best={d,dx,dz:s*(d1+d2)};}return best;}
  function doPass(p,q,lob){
    const d0=D(p,q),T=lob?clamp(d0/10.5,.62,1.15):d0/clamp(9+d0*.75,11,19);const tx=clamp(q.x+q.vx*T*.75,-HL+.6,HL-.6),tz=clamp(q.z+q.vz*T*.75,-HW+.5,HW-.5);
    const dx=tx-B.x,dz=tz-B.z,d=len(dx,dz)||1,near=Math.abs(gx(p.team)-tx)<8;const W=WALL&&!lob&&!p.keeper&&!M.train&&lane(p,tx,tz)>.4?offWall(p,tx,tz):null;
    if(W){const sp=clamp(10+W.d*.75,12,20);p.a=Math.atan2(W.dx,W.dz);letGo(p,W.dx/W.d*sp,.4,W.dz/W.d*sp);B.target=q;B.assist=p;B.kind='pass';M.stats[p.team].passes++;ev('kick',{p,kind:'pass',power:.3,via:1});const h=humans.indexOf(p.team);if(h>=0&&!q.keeper){M.sel[h]=q;M.charge[h]=-1;}return;}p.a=Math.atan2(dx,dz);
    const y1=lob?(near?1.35:.5):BR,sp=lob?d/T:clamp(9+d*.75,11,19);
    letGo(p,dx/d*sp,lob?(y1-B.y)/T+GRAV*T/2:.4,dz/d*sp);B.target=q;B.assist=p;B.kind=lob?'lob':'pass';M.stats[p.team].passes++;ev('kick',{p,kind:lob?'lob':'pass',power:.3});
    const h=humans.indexOf(p.team);if(h>=0&&!q.keeper){M.sel[h]=q;M.charge[h]=-1;}
  }
  function doShot(p,pw,az,o2={}){
    const g=gx(p.team),k=P.find(q=>q.team!==p.team&&q.keeper),human=isH(p.team),A=human?.8:L(p.team).aim,jur=o2.jurus;
    let tz;if(az!=null&&Math.abs(az)>.3)tz=sgn(az)*(GW-.42);else tz=(k.z>p.z*.12?-1:1)*(GW-.55);
    const dist=len(g-B.x,tz-B.z),pr=press(p)<1.5?.14:0;let er=(.10+(10-p.d.sht)*.045+dist*.022+pr+(pw>.93?.55:0)+(o2.first?.12:0))*A;if(jur)er=.12;
    tz+=rand(-er,er)*1.25;const ty=jur?rand(.6,1.5):clamp(.32+pw*1.25+rand(-er,er)*.8+(pw>.93?rand(0,1.3):0),BR,3);
    const sp=jur?33:16+pw*9+p.d.sht*.45+(o2.first?2.5:0),dx=g-B.x,dz=tz-B.z,T=len(dx,dz)/sp,c=jur?(defs[p.team].curl||0)*sgn(R()-.5)*3:o2.curl||0;
    letGo(p,dx/T,(ty-B.y)/T+GRAV*T/2,dz/T-.5*c*T);B.curl=c;B.target=null;B.kind=o2.kind||'shoot';B.fire=jur?1.6:0;B.fireTeam=p.team;M.stats[p.team].shots++;meter(p.team,o2.first?12:5);p.a=Math.atan2(dx,dz);
    ev('kick',{p,kind:jur?'jurus':B.kind,power:pw});
  }
  const canShoot=p=>p.act==null||p.act.n==='pass';
  function startShot(p,pw,az,jurus){if(!canShoot(p))return;act(p,'shoot',{pw,az,jurus,k:jurus?1.5:1});if(jurus){M.meter[p.team]=0;ev('jurus',{p});}}
  function trick(p,ix,iz){
    if(p.act||p.cd>0||p.stam<.14)return;const f=[Math.sin(p.a),Math.cos(p.a)],m=len(ix,iz);let ahead=null,ad=3.4;
    for(const q of foes(p.team)){if(q.keeper&&Math.abs(q.x)>HL-2||down(q))continue;const dx=q.x-p.x,dz=q.z-p.z,d=len(dx,dz);if(d<ad&&(dx*f[0]+dz*f[1])/d>.35){ad=d;ahead=q;}}
    let n;const al=m>.25?(ix*f[0]+iz*f[1])/m:1,cr=ix*f[1]-iz*f[0];
    if(m<.25)n=ahead&&ad<1.7?'nutmeg':'spin';else if(al<-.35)n='drag';else if(al<.72)n='elastico';else n=ahead?(ad<1.75?'nutmeg':'sombrero'):R()<.5?'spin':'elastico';
    p.stam-=.13;act(p,n,{dir:cr>0?1:-1,ix:m>.25?ix/m:f[0],iz:m>.25?iz/m:f[1],a0:p.a});
    const reach=n==='sombrero'?3.4:n==='spin'?2.1:2.3,beat=[];
    for(const q of foes(p.team)){if(down(q)||q.keeper&&Math.abs(q.x)>HL-1.4)continue;const dx=q.x-p.x,dz=q.z-p.z,d=len(dx,dz);if(d>reach||n!=='spin'&&n!=='drag'&&(dx*f[0]+dz*f[1])/d<.1)continue;
      const lunge=q.act&&(q.act.n==='slide'||q.act.n==='steal');if(M.train||R()<clamp(.46+(p.d.skl-q.d.def)*.055+(lunge?.45:0),.15,.95)){act(q,lunge&&R()<.6||n==='nutmeg'&&R()<.35?'fall':'stumble',{k:.9});q.vx*=.2;q.vz*=.2;beat.push(q);}}
    if(beat.length){const c=++M.combo[p.team];M.stats[p.team].tricks++;meter(p.team,16+8*Math.min(c,4)*beat.length);p.boost=.7;}else meter(p.team,4);
    ev('trick',{p,kind:n,beat,combo:M.combo[p.team]});
  }
  function slide(p){if(p.act||p.cd>0)return;const c=B.owner&&B.owner.team!==p.team?B.owner:B;const dx=c.x+(c.vx||0)*.16-p.x,dz=c.z+(c.vz||0)*.16-p.z,d=len(dx,dz);if(d<4)p.a=Math.atan2(dx,dz);act(p,'slide');p.vx=Math.sin(p.a)*10.5;p.vz=Math.cos(p.a)*10.5;ev('slide',{p});}
  function steal(p){if(p.act||p.cd>0)return;const c=B.owner||B;if(D(p,c)<3)p.a=Math.atan2(c.x-p.x,c.z-p.z);act(p,'steal');}
  function firstTime(p,type,pw,az){ // hit the ball without controlling it
    const y=B.y+B.vy*.12;let n='shoot';if(type==='shoot')n=y>1.05?(R()<.72?'salto':'header'):y>.55?'volley':'shoot';else n='pass';
    act(p,n,{first:true,pw,az,type});B.mag={p,t:0,dur:n==='salto'?.30:n==='header'?.18:n==='volley'?.17:.12,x:B.x,y:B.y,z:B.z,h:n==='salto'?1.62:n==='header'?1.95:n==='volley'?.85:BR};B.last=p;p.buf=null;ev('first',{p,kind:n});}

  // ---------- one player, one step ----------
  function step(p,dt){
    p.cd=Math.max(0,p.cd-dt);p.boost=Math.max(0,p.boost-dt);p.guard=Math.max(0,(p.guard||0)-dt);if(p.buf&&(p.buf.t-=dt)<0)p.buf=null;
    let[mx,mz,run]=p.cmd;const m=len(mx,mz);if(m>1){mx/=m;mz/=m;}const A=p.act,lvl=isH(p.team)?1:lv.spd;p.run=false;
    if(A){A.t+=dt;const k=A.t/A.dur,F=[Math.sin(p.a),Math.cos(p.a)],d=A.d;let own=true;
      const go=(x,z,r=12)=>{const q=Math.min(1,dt*r);p.vx+=(x-p.vx)*q;p.vz+=(z-p.vz)*q;};
      switch(A.n){
        case'shoot':go(p.vx*.4,p.vz*.4,5);if(!A.hit&&A.t>(d.first?.12:d.jurus?.26:.10)){A.hit=true;if(d.first||B.owner===p)doShot(p,d.pw,d.az,{jurus:d.jurus,first:d.first,curl:d.jurus?0:rand(-6,6)});}break;
        case'volley':case'salto':case'header':go(0,0,6);if(!A.hit&&B.mag&&B.mag.p===p&&B.mag.t>=B.mag.dur){A.hit=true;doShot(p,A.n==='header'?.35:Math.max(.5,d.pw),d.az,{first:true,kind:A.n});}else if(!B.mag&&!A.hit)A.hit=true;break;
        case'pass':case'throw':if(!A.hit&&A.t>(A.n==='throw'?.24:d.first?.12:.07)){A.hit=true;if(d.first||B.owner===p){const q=d.q&&!down(d.q)?d.q:receiver(p,F[0],F[1],true)[0];doPass(p,q,d.lob);if(d.safe)B.safe={team:p.team,t:2.2};}}own=false;mx*=.6;mz*=.6;break;
        case'slide':p.vx*=Math.pow(.10,dt);p.vz*=Math.pow(.10,dt);if(!A.hit&&k<.62){const fx=p.x+F[0]*.75,fz=p.z+F[1]*.75,o=B.owner;
            if(o&&o.team!==p.team&&(len(fx-B.x,fz-B.z)<.85||D(p,o)<.8)&&!inTrick(o)&&!(o.guard>0)&&!(o.keeper)){A.hit=true;if(M.train||R()<clamp(.66+(p.d.def-o.d.skl)*.05,.3,.93)){B.owner=null;B.last=p;B.age=0;B.vx=F[0]*7+rand(-2,2);B.vz=F[1]*7+rand(-2,2);B.vy=2.6;o.cd=.7;act(o,R()<.55?'fall':'stumble');M.combo[o.team]=0;M.stats[p.team].tackles++;meter(p.team,13);ev('tackle',{p,o});}else{act(p,'stumble');ev('miss',{p,o});}}
            else if(!o&&!B.mag&&len(fx-B.x,fz-B.z)<.8&&B.y<.8){A.hit=true;B.last=p;B.vx=F[0]*9;B.vz=F[1]*9;B.vy=2;B.age=0;}}break;
        case'steal':go(F[0]*4.2*(1-k),F[1]*4.2*(1-k));if(!A.hit&&k>.28){A.hit=true;const o=B.owner;if(o&&o.team!==p.team&&!o.keeper&&!(o.guard>0)&&len(p.x+F[0]*.5-B.x,p.z+F[1]*.5-B.z)<1.05){if(inTrick(o)){act(p,'stumble');}
            else if(M.train||R()<clamp(.46+(p.d.def-o.d.skl)*.05,.15,.85)){act(o,'stumble',{k:.6});o.cd=.5;own_(p);M.combo[o.team]=0;M.stats[p.team].tackles++;meter(p.team,9);ev('steal',{p,o});}else p.cd=.45;}}break;
        case'dive':p.vx*=Math.pow(.2,dt);if(k>.42)p.vz*=Math.pow(.004,dt);break;
        case'spin':go(d.ix*5.4,d.iz*5.4);p.a=d.a0+(Math.atan2(d.ix,d.iz)-d.a0)*0;break;
        case'elastico':{const q=k<.4?-.35:1,sx=F[1]*d.dir,sz=-F[0]*d.dir;go(F[0]*4.4+sx*6.4*q,F[1]*4.4+sz*6.4*q,16);break;}
        case'nutmeg':go(F[0]*8.6,F[1]*8.6,10);break;
        case'sombrero':go(F[0]*6.4,F[1]*6.4,8);break;
        case'drag':go(-F[0]*3.4,-F[1]*3.4);break;
        default:go(0,0,6);
      }
      if(A.t>=A.dur){if(A.n==='spin'||A.n==='elastico')p.a=Math.atan2(p.vx,p.vz);if(A.n==='drag'){p.a+=Math.PI;p.boost=.4;}if(A.n==='slide'||A.n==='dive')p.cd=.12;p.act=null;}
      if(own){p.x+=p.vx*dt;p.z+=p.vz*dt;bound(p);p.stam=Math.min(1,p.stam+.08*dt);return;}
    }
    const mv=len(mx,mz)>.08;run=run&&mv&&p.stam>.04;p.run=run;p.stam=clamp(p.stam+(run?-.17/(defs[p.team].sta||1):.17)*dt,0,1);
    let top=(4.1+p.d.spd*.20)*lvl;if(run)top*=1.36;if(B.owner===p)top*=.93;if(p.boost>0)top*=1.18;if(p.keeper)top=4.4+p.d.def*.12;
    const ox=p.vx,oz=p.vz,q=Math.min(1,dt*(B.owner===p?8.5:10.5));p.vx+=(mx*top-p.vx)*q;p.vz+=(mz*top-p.vz)*q;p.x+=p.vx*dt;p.z+=p.vz*dt;bound(p);
    let want=null;const o=B.owner,jock=o!==p&&!run&&(o?o.team!==p.team:true)&&D(p,B)<5.5;
    if(p.keeper||jock||!mv)want=o===p?null:Math.atan2(B.x-p.x,B.z-p.z);if(mv&&!p.keeper&&!jock)want=Math.atan2(mx,mz);
    if(o===p&&p.keeper)want=side(p.team)*Math.PI/2;
    let tb=0;if(want!=null){let e=((want-p.a+Math.PI)%TAU+TAU)%TAU-Math.PI;const w=clamp(e*14,-13,13);p.a+=w*dt;tb=clamp(w*.05*len(p.vx,p.vz)*.18,-1,1);}p.bank+=(tb-p.bank)*Math.min(1,dt*9);
  }
  const bound=p=>{p.x=clamp(p.x,-HL+.35,HL-.35);p.z=clamp(p.z,-HW+.35,HW-.35);};
  function own_(p){p.guard=B.safe&&B.safe.team===p.team&&!p.keeper?1:0;B.safe=null;B.owner=p;B.mag=null;B.target=null;B.fire=0;B.curl=0;if(B.last&&B.last.team!==p.team){M.combo[B.last.team]=0;B.assist=null;}B.last=p;p.hold=0;p.think=Math.max(p.think,.12);p.az=null;}

  // ---------- ball ----------
  function ballStep(dt){
    if(B.safe&&(B.safe.t-=dt)<=0)B.safe=null;
    B.age+=dt;B.fire=Math.max(0,B.fire-dt);
    if(B.mag){const q=B.mag,p=q.p;q.t+=dt;if(!p.act||down(p)){B.mag=null;}else{const k=clamp(q.t/q.dur,0,1),e=k*k*(3-2*k),f=p.act.n==='salto'?-.05:.35,X=p.x+Math.sin(p.a)*f,Z=p.z+Math.cos(p.a)*f;B.x=q.x+(X-q.x)*e;B.y=q.y+(q.h-q.y)*e;B.z=q.z+(Z-q.z)*e;return;}}
    const o=B.owner;
    if(o){const sp=len(o.vx,o.vz),F=[Math.sin(o.a),Math.cos(o.a)];B.ph+=dt*(2+sp*1.15);let fw=.50+(sp>1?.05+.030*sp*(.5+.5*Math.sin(B.ph)):0),sd=-.07,y=BR,r=20;const A=o.act;
      if(o.keeper){fw=.34;y=1.08;sd=0;r=18;}
      if(A){const k=clamp(A.t/A.dur,0,1),s=Math.sin(k*Math.PI);
        if(A.n==='spin'){const w=k*k*(3-2*k)*TAU;fw=.50*Math.cos(w);sd=.50*Math.sin(w);r=40;}
        if(A.n==='elastico'){sd=A.d.dir*(k<.4?.42*k/.4:.42-1.0*(k-.4)/.6)*-1;r=34;}
        if(A.n==='nutmeg'){fw=.5+1.5*s;r=40;}
        if(A.n==='sombrero'){const q=clamp((k-.08)/.84,0,1);fw=.5+1.0*Math.sin(q*Math.PI);y=BR+2.75*Math.sin(q*Math.PI);r=42;}
        if(A.n==='drag'){fw=.5-1.0*k;r=34;}}
      const X=o.x+F[0]*fw+F[1]*sd,Z=o.z+F[1]*fw-F[0]*sd,q=Math.min(1,dt*r),px=B.x,pz=B.z;B.x+=(X-B.x)*q;B.z+=(Z-B.z)*q;B.y+=(y-B.y)*Math.min(1,dt*(A&&A.n==='sombrero'?42:20));
      B.x=clamp(B.x,-HL+.12,HL-.12);B.z=clamp(B.z,-HW+BR,HW-BR);B.vx=(B.x-px)/dt;B.vz=(B.z-pz)/dt;B.vy=0;return;}
    B.vy-=GRAV*dt;if(B.curl&&B.age<.9){B.vz+=B.curl*dt;}const px=B.x;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;
    if(B.y<BR){B.y=BR;if(B.vy<-2.2){ev('bounce',{v:-B.vy});B.vy*=-.56;}else B.vy=0;const f=Math.pow(.50,dt);B.vx*=f;B.vz*=f;}
    if(Math.abs(B.z)>HW-BR){B.z=sgn(B.z)*(HW-BR);B.vz*=WALL?-.93:-.76;B.curl=0;if(Math.abs(B.vz)>1.5)ev('wall',{v:Math.abs(B.vz)});}
    const ax=Math.abs(B.x),az=Math.abs(B.z),s=sgn(B.x);
    if(ax>HL-.05){
      if(Math.abs(px)<=HL-.05){
        if(az<GW-.12&&B.y<GH-.10){if(M.state==='play')goal(s>0?0:1);else if(M.state==='goal')0;}
        else if(az<GW+.24&&B.y<GH+.22){B.x=s*(HL-.1);B.vx*=-.62;B.vz+=rand(-3,3);if(B.y>GH-.2)B.vy=Math.abs(B.vy)*.6+1;B.curl=0;B.fire=0;ev('post',{});}
        else{B.x=s*(HL-.05);B.vx*=WALL?-.82:-.58;B.curl=0;if(Math.abs(B.vx)>1.5)ev('wall',{v:Math.abs(B.vx),end:s});}
      }
      if(Math.abs(B.x)>HL-.05){const dep=HL+1.25-Math.max(0,B.y-.4)*.28;if(Math.abs(B.x)>dep){const v=len(B.vx,B.vz);if(v>1)ev('net',{s,z:B.z,y:B.y,v});B.x=s*dep;B.vx*=-.10;B.vz*=.35;B.vy*=.4;}
        if(Math.abs(B.z)>GW-BR){B.z=sgn(B.z)*(GW-BR);B.vz*=-.2;}if(B.y>GH-BR&&Math.abs(B.x)>HL){B.y=GH-BR;B.vy=Math.min(0,B.vy);}}
    }
    if(M.state==='play')touches();
  }
  function touches(){
    const v=len(B.vx,B.vz);let best=null,bd=9;
    for(const p of P){
      if(down(p)||p===B.last&&p.cd>0||p.act&&['slide','salto','volley','header','shoot'].includes(p.act.n))continue;
      if(B.safe&&p.team!==B.safe.team)continue;const d=D(p,B),shot=v>13.5&&B.last&&B.last.team!==p.team,K=p.keeper&&Math.abs(p.x)>HL-4.5;
      if(K&&B.last!==p){const dv=p.act&&p.act.n==='dive',js=p.act&&p.act.n==='jumpsave',r=dv?1.12:.76,hi=js?2.35:dv?2.0:1.95;
        if(d<r&&B.y<hi&&!p.seen){if(B.fire>0&&R()>.26){p.seen=1;act(p,'fall');p.vx=B.vx*.12;B.vx*=.85;ev('blast',{p});continue;}
          const sv=v>9&&B.last&&B.last.team!==p.team&&B.kind!=='pass';
          if(sv){M.stats[p.team].saves++;meter(p.team,12);const c=R()<clamp(.86-(v-15)*.05+(p.d.def-7)*.04-(dv?.14:0),.08,.95);ev('save',{p,hold:c});if(!c){B.vx=-sgn(p.x)*rand(3,7);B.vz=sgn(B.z-p.z||1)*rand(3,8);B.vy=rand(2,5);B.last=p;B.kind='rebound';B.target=null;B.fire=0;p.cd=.5;for(const q of P)q.seen=0;return;}}
          own_(p);return;}continue;}
      if(p.buf&&d<1.35&&B.y<2.5&&!p.act&&(B.last!==p)){firstTime(p,p.buf.type,p.buf.pw,p.buf.az);return;}
      if(shot&&!p.seen&&d<.62&&B.y<1.7){p.seen=1;if(B.fire>0){act(p,'fall');p.vx=B.vx*.15;p.vz=B.vz*.15;B.vx*=.93;ev('blast',{p});continue;}
        if(R()<.5){B.vx*=-.25;B.vz=B.vz*.3+rand(-5,5);B.vy=rand(1,4);B.last=p;B.kind='rebound';B.curl=0;p.cd=.25;ev('block',{p});return;}continue;}
      if(shot)continue;if(p.act&&!['pass','throw','steal'].includes(p.act.n))continue;
      const r=B.safe&&B.target===p?1.35:B.target===p?.85:.68;if(d<r&&B.y<(B.safe?1.9:1.5)&&d<bd){bd=d;best=p;}
    }
    if(best){const hard=v>12&&B.target!==best&&R()<.35;if(hard&&!best.seen){best.seen=1;B.vx*=.35;B.vz*=.35;B.last=best;return;}ev('control',{p:best});own_(best);}
  }
  function goal(t){
    M.score[t]++;M.state='goal';M.st=2.6;B.owner=null;B.mag=null;const own=B.last&&B.last.team!==t&&B.kind!=='rebound';
    let sc=B.last&&B.last.team===t?B.last:null;if(!sc&&B.shooter&&B.shooter.team===t)sc=B.shooter;M.scorer=sc||P.find(p=>p.team===t&&p.i===0);
    M.conceded=1-t;meter(1-t,22);ev('goal',{team:t,p:M.scorer,own,kind:B.kind,fire:B.fire>0,assist:B.assist&&B.assist!==M.scorer&&B.assist.team===t?B.assist:null});}

  // ---------- bots ----------
  const to=(p,x,z,run)=>{const dx=x-p.x,dz=z-p.z,d=len(dx,dz);if(d<.22)return[0,0,false];const k=Math.min(1,d/.9)/d;return[dx*k,dz*k,run&&d>1.6];};
  const fold=z=>clamp(WALL&&Math.abs(z)>HW?sgn(z)*2*HW-z:z,-HW,HW);
  function meet(p){let T=.05;for(;T<1.6;T+=.08){const f=Math.pow(.6,T),x=clamp(B.x+B.vx*T*f,-HL,HL),z=fold(B.z+B.vz*T*f),y=B.y+B.vy*T-9*T*T;if(len(x-p.x,z-p.z)<(4.1+p.d.spd*.2)*1.25*T+.4&&y<1.9)return[x,z];}return[clamp(B.x+B.vx*.6,-HL,HL),clamp(B.z+B.vz*.6,-HW,HW)];}
  function keeper(p,dt){
    const s=side(p.team),own=-s*HL,o=B.owner,l=L(p.team);
    if(o===p&&isH(p.team)){ // people choose who gets it; see keeperPick
      p.hold+=dt;return to(p,own+s*1.6,p.z*.7);}
    if(o===p){p.hold+=dt;if(p.hold>.65&&!p.act){const[q]=receiver(p,s,0,false);act(p,'throw',{q,lob:D(p,q)>7.5||lane(p,q.x,q.z)>.4});}return to(p,own+s*1.6,p.z*.7);}
    if(!o&&B.vx*-s>8&&B.kind!=='pass'){
      if(p.d.rt==null)0;const re=clamp(.19-p.d.def*.011,.05,.2)/l.save;
      if(B.age>re||B.kind==='rebound'){const t=(p.x-B.x)/B.vx;if(t>-.03&&t<.62&&!p.act&&p.cd<=0){const z=B.z+B.vz*t+.5*B.curl*t*t,y=B.y+B.vy*t-GRAV/2*t*t,off=z-p.z;
        if(Math.abs(z)<GW+.5){if(Math.abs(off)>.55){if(t<.46){const mx=(5.2+p.d.def*.36)*l.save;act(p,'dive',{dir:sgn(off)*s,h:clamp(y/1.7,.1,1)});p.vz=clamp(off/Math.max(.10,t),-mx,mx);p.vx=0;p.a=s*Math.PI/2;ev('dive',{p});return[0,0];}}
          else if(y>1.45&&t<.3){act(p,'jumpsave');return[0,0];}}return[0,clamp(off*3,-1,1),false];}}}
    if(!o&&!B.mag&&Math.abs(B.x-own)<4.2&&len(B.vx,B.vz)<9&&foes(p.team).every(q=>D(q,B)>D(p,B)-.4)){return to(p,B.x,B.z,true);}
    if(o&&o.team!==p.team&&Math.abs(o.x-own)<3.6&&Math.abs(o.z)<3.4&&!inTrick(o)){if(D(p,B)<1.0&&!p.act&&R()<dt*3.2*l.save){own_(p);act(o,'stumble');ev('save',{p,hold:true});}return to(p,B.x,B.z,true);}
    const dx=B.x-own,dz=B.z,d=len(dx,dz)||1,r=clamp(d*.13,.55,1.9);return to(p,own+dx/d*r+s*.1,clamp(dz/d*r*1.25,-GW+.3,GW-.3),true);
  }
  function carrier(p,dt){
    const s=side(p.team),g=gx(p.team),l=L(p.team),d=len(g-p.x,p.z),near=press(p);p.think-=dt;
    if(p.think<=0){p.think=l.think*rand(.7,1.4);
      const ang=Math.abs(p.z)/(Math.abs(g-p.x)+.8),blk=lane(p,g,clamp(p.z*.3,-1.4,1.4),.8);
      if(M.meter[p.team]>=100&&d<12&&!p.act&&R()<.6){startShot(p,.8,rand(-1,1),true);return[0,0];}
      const q=clamp(1.12-d*.092-ang*.30-blk*.36,0,1);if(!p.act&&d<11.5&&R()<q*.85){startShot(p,clamp(rand(.45,.9),0,1),R()<.3?null:rand(-1,1),false);return[0,0];}
      const front=foes(p.team).some(e=>!down(e)&&!e.keeper&&D(e,p)<2.3&&(e.x-p.x)*s>-.4),[r,rs]=receiver(p,Math.sin(p.a),Math.cos(p.a),false);
      if(near<2.6&&!p.act){if(front&&R()<l.trick*(.25+p.d.skl*.07)){const z=R()<.5?0:rand(-1,1);trick(p,s,z);return[s,z];}if(rs>-.4&&R()<.75){act(p,'pass',{q:r,lob:lane(p,r.x,r.z)>.5});return[0,0];}}
      else if(rs>1.6&&R()<.15&&!p.act){act(p,'pass',{q:r,lob:lane(p,r.x,r.z)>.5||D(p,r)>9&&R()<.5});return[0,0];}
      p.tx=g-s*2.6;p.tz=clamp(p.z*.55+rand(-3.2,3.2),-HW+1,HW-1);}
    let[mx,mz]=to(p,p.tx,p.tz);for(const q of foes(p.team)){if(down(q))continue;const dx=p.x-q.x,dz=p.z-q.z,e=len(dx,dz)||1;if(e<3.1){const w=(3.1-e)*.38;mx+=dx/e*w*.5;mz+=dz/e*w+(Math.abs(dz)<.4?w*.5*(p.z>0?-1:1):0);}}
    return[mx,mz,near<3.2||d>9];
  }
  function support(p,dt){ // find open grass
    const s=side(p.team);p.think-=dt;if(p.think<=0||p.tx==null){p.think=rand(.45,.8);let bs=-1e9;const c=B.owner||B,oth=mates(p).filter(q=>!q.keeper);
      for(let i=0;i<9;i++){const x=clamp(c.x+s*rand(-3.5,8),-HL+3,HL-1.8),z=rand(-HW+1,HW-1),q={x,z},pd=foes(p.team).reduce((m,e)=>Math.min(m,D(q,e)),9),md=oth.reduce((m,e)=>Math.min(m,D(q,e)),9),cd=D(q,c);
        const v=Math.min(pd,4)*.9+Math.min(md,5)*.8+(x-c.x)*s*.16-Math.abs(cd-6.5)*.35-(B.owner?lane(B.owner,x,z)*1.8:0)-D(p,q)*.12;if(v>bs){bs=v;p.tx=x;p.tz=z;}}}
    return to(p,p.tx,p.tz,D(p,{x:p.tx,z:p.tz})>3.5);}
  function bot(p,dt){
    if(p.keeper)return keeper(p,dt);if(B.owner&&B.owner.keeper&&isH(B.owner.team)&&B.owner.team===p.team)return lanes(p,B.owner);const o=B.owner,s=side(p.team),l=L(p.team),own=-s*HL,h=humans.indexOf(p.team),sel=h>=0?M.sel[h]:null;
    if(o===p)return carrier(p,dt);
    const team=P.filter(q=>q.team===p.team&&!q.keeper&&!down(q)).sort((a,b)=>D(a,B)-D(b,B)),ai=team.filter(q=>q!==sel),rank=ai.indexOf(p);
    if(!o){
      if(B.target===p||(B.target&&B.target.team===p.team?false:rank===0)){if(B.target===p&&B.kind==='lob'&&Math.abs(gx(p.team)-p.x)<8.5&&!p.buf&&!isH(p.team)&&R()<dt*4)p.buf={type:'shoot',pw:.6,az:rand(-1,1),t:.8};const[x,z]=meet(p);return to(p,x,z,true);}
      return B.last&&B.last.team===p.team?support(p,dt):cover(p,rank,own,s);}
    if(o.team===p.team)return support(p,dt);
    const helpH=h>=0&&sel&&D(sel,o)<3;
    if(rank===0&&!helpH&&!o.keeper){p.think-=dt;const d=D(p,o),gl=len(own-o.x,o.z)||1,q=clamp(d*.35,.3,1.4),x=o.x+(own-o.x)/gl*q+o.vx*.15,z=o.z-o.z/gl*q+o.vz*.15;
      if(p.think<=0&&!p.act&&p.cd<=0&&d<1.9){p.think=l.react+rand(.15,.5);const c=l.def*(h>=0?.55:.8);if(d<1.3&&R()<c*.65)steal(p);else if(R()<c*.28)slide(p);}
      return to(p,x,z,d>2.4);}
    return cover(p,rank,own,s);}
  function cover(p,rank,own,s){const c=B.owner||B,th=foes(p.team).filter(q=>!q.keeper&&q!==B.owner).sort((a,b)=>Math.abs(a.x-own)-Math.abs(b.x-own)),m=th[clamp(rank-(B.owner&&!B.owner.keeper?1:0),0,th.length-1)];
    if(m){const gl=len(own-m.x,m.z)||1,k=(B.owner&&B.owner.keeper&&isH(B.owner.team)||B.safe)?4.4:1.5;return to(p,m.x+(own-m.x)/gl*k+(c.x-m.x)*.08,m.z-m.z/gl*k+(c.z-m.z)*.12,D(p,m)>3.5);}return to(p,(c.x+own)/2,c.z*.5,true);}

  // ---------- people ----------
  // ---------- my keeper has the ball: pick a team-mate by direction, throw, or it goes by itself when time runs out ----------
  const GK=4;
  const openness=(k,q)=>Math.min(press(q),6)-lane(k,q.x,q.z,1.3)*2-Math.abs(D(k,q)-7)*.1;
  function keeperPick(h,k,I){
    const t=humans[h],s=side(t),mine=P.filter(q=>q.team===t&&!q.keeper),g=M.gk[h]||(M.gk[h]={q:null,man:false,lz:9,lx:9});let{x,z}=I;const m=len(x,z);
    if(!k.act){ // up/down walks through the three lanes, one step per push; forward or back picks the most forward or nearest one
      const L=[...mine].sort((a,b)=>a.lane-b.lane);if(!g.q||down(g.q)||!g.man&&k.hold<.5)g.q=[...mine].filter(q=>!down(q)).sort((a,b)=>openness(k,b)-openness(k,a))[0]||mine[0];
      const dz=Math.abs(z)>.45?sgn(z):0,dx=!dz&&Math.abs(x)>.45?sgn(x):0;
      if(dz&&dz!==g.lz){g.man=true;g.q=L[clamp(L.indexOf(g.q)+dz,0,2)];}else if(dx&&dx!==g.lx){g.man=true;g.q=[...mine].sort((a,b)=>(b.x-a.x)*dx)[0];}
      if(m<.3){g.lz=g.lx=9;}else{g.lz=dz;g.lx=dx;}
      const go=I.tap.pass||I.tap.shoot;if(k.hold>.25&&go||k.hold>GK){act(k,'throw',{q:g.q,lob:!!I.tap.shoot||D(k,g.q)>8||lane(k,g.q.x,g.q.z)>.3,safe:true});k.a=Math.atan2(g.q.x-k.x,g.q.z-k.z);}
    }
    M.sel[h]=g.q;M.charge[h]=-1;M.next[h]=null;I.tap={};}
  // while we choose, team-mates open up in three lanes and rivals drop off
  function lanes(p,k){const s=side(p.team),own=-s*HL,mates3=P.filter(q=>q.team===p.team&&!q.keeper);if(k.hold<.1||p.lane==null){[...mates3].sort((a,b)=>a.z-b.z).forEach((q,i)=>q.lane=i);}
    const Z=[-5.4,-.5,4.3][p.lane],X=own+s*[7.2,9.6,7.2][p.lane];let dz=0;for(const q of foes(p.team)){const d=len(q.x-X,q.z-Z);if(!q.keeper&&d<3)dz+=(Z-q.z||.5)*(3-d)*.3;}return to(p,X,clamp(Z+dz,-HW+1,HW-1),D(p,{x:X,z:Z})>1.5);}
  function control(h,I,dt){
    const t=humans[h],o=B.owner;let p=M.sel[h];if(o&&o.keeper&&o.team===t&&!M.train)return keeperPick(h,o,I);M.gk[h]=null;const mine=P.filter(q=>q.team===t&&!q.keeper);
    if(o&&o.team===t&&!o.keeper){if(p!==o){p=M.sel[h]=o;M.charge[h]=-1;}}
    else if(B.mag&&B.mag.p.team===t){p=M.sel[h]=B.mag.p;}
    else if(B.target&&B.target.team===t&&!B.target.keeper){p=M.sel[h]=B.target;}
    else{const by=mine.filter(q=>!down(q)).sort((a,b)=>D(a,B)-D(b,B)),n=by[0]||mine[0];if(I.tap.pass&&o){p=M.sel[h]=by.find(q=>q!==p)||n;I.tap.pass=false;M.lockSel=.8;}
      else if(!(M.lockSel>0)&&(!p||down(p)||D(p,B)>D(n,B)+3.2))p=M.sel[h]=n;}
    M.next[h]=null;let{x,z}=I;const m=len(x,z);if(m>1){x/=m;z/=m;}p.cmd=[x,z,I.run];
    if(o===p){const ax=m>.25?x:Math.sin(p.a),az=m>.25?z:Math.cos(p.a);const q=receiver(p,ax,az,true)[0];M.next[h]=q;
      if(I.tap.jurus&&M.meter[t]>=100&&canShoot(p)){startShot(p,.85,z,true);M.charge[h]=-1;return;}
      if(I.tap.trick)trick(p,x,z);
      if(I.tap.pass)p.ph=0;if(p.ph!=null&&p.ph>=0){p.ph+=dt;if((!I.pass||p.ph>.24)&&(!p.act||inTrick(p)&&p.act.t>p.act.dur*.6)){act(p,'pass',{q,lob:p.ph>.24});p.ph=-1;M.charge[h]=-1;}}
      if(I.tap.shoot)M.charge[h]=0;
      if(M.charge[h]>=0){M.charge[h]=Math.min(1,M.charge[h]+dt*1.45);if(!I.shoot&&canShoot(p)){startShot(p,M.charge[h],Math.abs(z)>.3?z:null,false);M.charge[h]=-1;}}
    }else{p.ph=-1;M.charge[h]=-1;
      if(!o){if(I.tap.shoot&&(D(p,B)<9||B.target===p))p.buf={type:'shoot',pw:.62,az:null,t:.9};if(p.buf&&p.buf.type==='shoot')p.buf.az=Math.abs(z)>.3?z:null;if(I.tap.pass&&B.target===p)p.buf={type:'pass',pw:.3,az:null,t:.6};
        if(m<.15||p.buf||B.target===p&&(m<.9||B.safe)){const[X,Z]=meet(p);const c=to(p,X,Z,true);if(m<.15||p.buf||B.safe)p.cmd=c;else p.cmd=[c[0]*.6+x*.4,c[1]*.6+z*.4,true];}
      }else if(o.team!==t){if(I.tap.shoot)slide(p);if(I.tap.trick)steal(p);if(D(p,B)<.8&&!inTrick(o)&&!(o.guard>0)&&!o.keeper&&!p.act&&R()<dt*1.3){act(o,'stumble',{k:.6});o.cd=.5;own_(p);ev('steal',{p,o});}}
    }}

  M.step=function(dt,inp=[]){
    M.T+=dt;if(M.lockSel>0)M.lockSel-=dt;
    if(M.state==='kickoff'){M.st-=dt;if(M.st<=0){M.state='play';ev('go');}}
    if(M.state==='goal'){M.st-=dt;if(M.st<=0&&!M.wait){if(M.golden||M.time<=0&&M.score[0]!==M.score[1]){end();}else kickoff(M.conceded);}}
    if(M.state==='play'&&!M.golden&&!M.train){const w=M.time;M.time-=dt;if(w>10&&M.time<=10)ev('ten');if(M.time<=0){M.time=0;if(!B.mag&&!(B.kind!=='pass'&&!B.owner&&B.age<.8)){if(M.score[0]===M.score[1]){M.golden=true;ev('golden');}else end();}}}
    if(M.state==='play'){for(const p of P)p.cmd=[0,0,false];humans.forEach((_,h)=>control(h,inp[h],dt));for(const p of P)if(!humans.some((_,h)=>M.sel[h]===p&&!M.gk[h]))p.cmd=M.train?(M.train(p)||[0,0,false]):bot(p,dt)||[0,0,false];}
    else for(const p of P){p.cmd=[0,0,false]; // scorers run to the crowd, team-mates follow
      if(M.state==='goal'&&M.scorer&&p.team===1-M.conceded&&!p.keeper){const c=M.scorer,X=clamp(c.x*.75,-9,9),Z=-HW+1.5;p.cmd=p===c?to(p,X,Z,true):to(p,c.x+(p.i===1?-1.1:1.1)*(p.i===2&&c.i===2?-1:1),c.z+.35,true);}}
    if(M.state==='play'||M.state==='goal'){for(const p of P)step(p,dt);
      for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=P[i],b=P[j],dx=b.x-a.x,dz=b.z-a.z,d=len(dx,dz);const r=down(a)||down(b)?.5:.74;if(d<r&&d>1e-3){const k=(r-d)/2/d;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k;}}
      ballStep(dt);}
    if(M.state==='play'&&B.kind&&B.last&&!B.owner&&['shoot','volley','salto','header','jurus'].includes(B.kind))B.shooter=B.last;
  };
  function end(){M.state='end';B.owner=null;for(const p of P){p.vx=p.vz=0;p.act=null;}ev('end');}
  M.give=p=>{own_(p);B.x=p.x+Math.sin(p.a)*.5;B.z=p.z+Math.cos(p.a)*.5;B.y=BR;};M.GK=GK;M.kickoff=kickoff;kickoff(o.first??(R()<.5?0:1));return M;
}
