// Screens, cameras, replays, input. The rules live in match.js.
import {THREE,Post,U,clamp,lerp,sst} from './lib.js';
import {TEAMS} from './teams.js';
import {makePlayer,animate,apply,setFace,FACE,NC,DETAIL} from './rig.js';
import {createMatch,HL,HW,GW,LEVELS,TRICKNAME} from './match.js';
import {buildWorld,trophyMesh,goatMesh} from './world.js';
import {createFX} from './fx.js';
import {initAudio,music,crowdHeat,sfx,toggleMute,muted,suspend} from './audio.js';

const $=i=>document.getElementById(i),show=(i,v=true)=>$(i).classList.toggle('hid',!v),pick=a=>a[Math.random()*a.length|0],wait=ms=>new Promise(r=>setTimeout(r,ms));
const coarse=matchMedia('(pointer: coarse)').matches;if(coarse)document.body.classList.add('touch');addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});
const load=(p,t)=>{$('loadB').style.width=p+'%';if(t)$('loadT').textContent=t;return wait(20);};

// ---------- saved choices ----------
const cfg=Object.assign({team:0,mode:0,level:coarse?0:1,secs:1,time:1,gfx:0,cup:null,played:0},(()=>{try{return JSON.parse(localStorage.getItem('tarkam2'))||{};}catch(e){return{};}})());
const persist=()=>{try{localStorage.setItem('tarkam2',JSON.stringify(cfg));}catch(e){}};
const SECS=[90,150,240],SLAB=['90 detik','2,5 menit','4 menit'],TIME=['siang','sore','malam'],TLAB=['☀️ Siang','🌇 Sore','🌙 Malam'],GLAB=['Grafik: Auto','Grafik: Bagus','Grafik: Ringan'];

// ---------- renderer ----------
const R=new THREE.WebGLRenderer({canvas:$('cv'),antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.3,700),post=new Post(R);let gfx=coarse?2:3;
function resize(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,gfx===3?1.75:gfx===2?1.35:1);R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;if(gfx>1)post.size(Math.round(w*pr),Math.round(h*pr),gfx===3?4:2);U.uDir.value=gfx===1?1:0;}
addEventListener('resize',resize);
function draw(){if(gfx===1){R.setRenderTarget(null);R.render(scene,cam);}else{post.mc.uniforms.ts.value=gfx===3?dof:0;post.render(scene,cam);}}
let dof=.5,slowN=0,fpsT=0,fpsN=0;
function watch(dt){if(cfg.gfx||document.hidden||paused)return;fpsT+=dt;fpsN++;if(fpsT>2){const f=fpsN/fpsT;fpsT=fpsN=0;if(f<43&&gfx>1){if(++slowN>1){gfx--;slowN=0;resize();}}else slowN=0;}}
const applyGfx=()=>{gfx=cfg.gfx===1?3:cfg.gfx===2?1:coarse?2:3;resize();};

let world,fx,rings,nextRing,trophy,goat;
let mode='menu',M=null,view=[],defs=null,paused=false,T=0,ts=1,tsT=0,shake=0,line=[],opp=1,inCup=false,phase=0,endInfo=null;

// ---------- replay buffer ----------
const PF=3+NC+4+1,FR=9+8*PF,BUF=[];let rec=0;
function record(t){const f=new Float32Array(FR),q=fx.ball.quaternion;f.set([t,M.ball.x,M.ball.y,M.ball.z,q.x,q.y,q.z,q.w,M.ball.fire>0||hot>0?1:0]);view.forEach((v,i)=>{const o=9+i*PF;f[o]=v.root.position.x;f[o+1]=v.root.position.z;f[o+2]=v.root.rotation.y;f.set(v.P,o+3);f.set(v.R.subarray(0,4),o+3+NC);f[o+PF-1]=v.face;});BUF.push(f);while(BUF.length&&BUF[0][0]<t-5.5)BUF.shift();}
let marks=[];// impacts to repeat during the replay
function playback(t){let i=BUF.findIndex(f=>f[0]>=t);if(i<1)i=i<0?BUF.length-1:1;const a=BUF[i-1],b=BUF[i],k=clamp((t-a[0])/Math.max(1e-4,b[0]-a[0]),0,1),L=j=>a[j]+(b[j]-a[j])*k;fx.ball.position.set(L(1),L(2),L(3));fx.ball.quaternion.set(a[4],a[5],a[6],a[7]);
  view.forEach((v,n)=>{const o=9+n*PF;v.root.position.set(L(o),0,L(o+1));let d=b[o+2]-a[o+2];d=((d+Math.PI)%6.28318+6.28318)%6.28318-Math.PI;v.root.rotation.y=a[o+2]+d*k;for(let j=0;j<NC;j++)v.P[j]=L(o+3+j);for(let j=0;j<4;j++){const x=a[o+3+NC+j],y=b[o+3+NC+j];v.R[j]=Math.abs(x-y)>3?y:x+(y-x)*k;}setFace(v,a[o+PF-1]);apply(v);});return b[8];}

// ---------- text ----------
let sayT=0;function say(t,s=1,sub='',xl=false){const e=$('say');e.firstChild.textContent=t;e.lastChild.textContent=sub;e.classList.toggle('xl',xl);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');sayT=s;}
const flash=(a=.8)=>{const f=$('flash');f.style.transition='none';f.style.opacity=a;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity=0;}));};
const slow=(k,t)=>{ts=k;tsT=t;};

// ---------- menu ----------
function lineup(){line.forEach(c=>{scene.remove(c.root);c.dispose();});const t=TEAMS[cfg.team];line=t.players.map((p,i)=>{const c=makePlayer(t,p,[10,7,4,1][i],i===3);c.pose=['crossed','foot','hips','wave'][i];c.sw=2+i*1.7;scene.add(c.root);return c;});$('tags').innerHTML=t.players.map(p=>`<span>${p.name}<q> “${p.nick}”</q></span>`).join('');}
function drawMenu(){const t=TEAMS[cfg.team],av=k=>t.players.reduce((s,p)=>s+p[k],0)/4;$('tName').textContent=t.name;$('tName').style.color=t.shirt;$('tDesc').textContent=t.desc;
  $('tBars').innerHTML=[['Lari','spd'],['Tembak','sht'],['Trik','skl'],['Bertahan','def']].map(([l,k])=>`<div><u>${l}</u><i><s style="width:${clamp((av(k)-3)*15,8,100)}%"></s></i></div>`).join('');
  $('oMode').textContent=cfg.mode?'👥 Berdua':'👤 Sendiri';$('oLevel').textContent=cfg.mode?'Bot: rekan tim':'Bot: '+LEVELS[cfg.level].name;$('oSecs').textContent=SLAB[cfg.secs];$('oTime').textContent=TLAB[cfg.time];$('oGfx').textContent=GLAB[cfg.gfx];$('cup').textContent=cfg.cup&&!cfg.cup.done?'LANJUT CUP':'TARKAM CUP';}
const cyc=(k,n,d=1)=>()=>{initAudio();music('menu');sfx.ui();cfg[k]=(cfg[k]+d+n)%n;persist();if(k==='team')lineup();if(k==='time')world.setTime(TIME[cfg.time]);if(k==='gfx')applyGfx();drawMenu();};
$('prevT').onclick=cyc('team',8,-1);$('nextT').onclick=cyc('team',8);$('oMode').onclick=cyc('mode',2);$('oLevel').onclick=cyc('level',3);$('oSecs').onclick=cyc('secs',3);$('oTime').onclick=cyc('time',3);$('oGfx').onclick=cyc('gfx',3);
$('oHelp').onclick=$('pHelp').onclick=()=>{initAudio();show('help');};$('closeHelp').onclick=()=>show('help',false);

// ---------- cup ----------
const power=i=>TEAMS[i].players.reduce((s,p)=>s+p.spd+p.sht+p.skl+p.def,0);
function newCup(){const o=TEAMS.map((_,i)=>i).filter(i=>i!==cfg.team&&i!==7).sort(()=>Math.random()-.5);if(cfg.team!==7)o.push(7);cfg.cup={me:cfg.team,r:0,rounds:[[cfg.team,...o].slice(0,8)],scores:[],done:0};persist();}
function drawCup(){const c=cfg.cup,N=['Perempat final','Semifinal','Final'];$('br').innerHTML=[0,1,2].map(r=>{const t=c.rounds[r]||[],s=c.scores[r];return`<div><h3>${N[r]}</h3>${Array.from({length:4>>r},(_,i)=>'<p>'+[0,1].map(k=>{const x=t[i*2+k],sc=s&&s[i];return`<span class="${x===c.me?'me':''} ${sc&&sc[k]<sc[1-k]?'out':''}">${x==null?'—':TEAMS[x].short}<b>${sc?sc[k]:''}</b></span>`;}).join('')+'</p>').join('')}</div>`;}).join('');
  $('brT').textContent=c.done===1?'Juara Tarkam Cup!':c.done===2?'Tersingkir…':'Tarkam Cup';$('brGo').textContent=c.done?'CUP BARU':'MAIN '+N[c.r].toUpperCase();}
$('cup').onclick=()=>{initAudio();sfx.ui();if(!cfg.cup||cfg.cup.done||cfg.cup.me!==cfg.team&&!cfg.cup.scores.length)newCup();drawCup();show('bracket');};
$('brX').onclick=()=>{show('bracket',false);if(mode!=='menu')toMenu();drawMenu();};
$('brGo').onclick=()=>{sfx.ui();if(cfg.cup.done){newCup();drawCup();return;}show('bracket',false);cfg.team=cfg.cup.me;const t=cfg.cup.rounds[cfg.cup.r],i=t.indexOf(cfg.cup.me);begin(t[i^1],true);};
function cupResult(sc){const c=cfg.cup,t=c.rounds[c.r],i=t.indexOf(c.me),S=[],n=[];for(let m=0;m<t.length/2;m++){const a=t[m*2],b=t[m*2+1];let s;if(m===i>>1)s=i%2?[sc[1],sc[0]]:sc.slice();else{const w=Math.random()<clamp(.5+(power(a)-power(b))*.03,.12,.88),h=2+Math.random()*4|0,l=Math.random()*h|0;s=w?[h,l]:[l,h];}S.push(s);n.push(s[0]>s[1]?a:b);}c.scores[c.r]=S;const win=sc[0]>sc[1];if(!win)c.done=2;else if(c.r===2)c.done=1;else{c.rounds[c.r+1]=n;c.r++;}persist();return win;}

// ---------- match flow ----------
function begin(o,cup=false){initAudio();music('match');inCup=cup;clearMatch();line.forEach(c=>c.root.visible=false);show('menu',false);show('end',false);show('hud');$('hud').classList.add('off');
  opp=o??(cfg.team+1+(Math.random()*7|0))%8;defs=[TEAMS[cfg.team],TEAMS[opp]];const two=cfg.mode===1&&!cup,lv=clamp(cfg.level+(cup&&cfg.cup.r===2?1:cup&&cfg.cup.r===0?-1:0),0,2);
  M=createMatch(defs,{level:lv,seconds:SECS[cfg.secs],humans:window.__bots?[]:two?[0,1]:[0]});
  view=M.players.map(p=>{const c=makePlayer(defs[p.team],p.d,[10,7,4,1][p.i],p.keeper);scene.add(c.root);return c;});
  defs.forEach((d,i)=>{$('n'+i).textContent=d.short;$('n'+i).style.background=d.shirt;const e=$('vs').querySelector(i?'.r':'.l');e.style.setProperty('--c',d.shirt);e.querySelector('h2').textContent=d.short;e.querySelector('p').textContent=d.desc;});
  BUF.length=0;marks=[];hot=0;rec=0;fx.clearTrail();$('s0').textContent=$('s1').textContent='0';mode='intro';phase=0;paused=false;show('vs');$('vs').className='';trophy.visible=goat.visible=false;lastHint=0;
  if(coarse)document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock('landscape')).catch(()=>{});}
function clearMatch(){view.forEach(c=>{scene.remove(c.root);c.dispose();});view=[];M=null;for(const r of rings)r.visible=false;nextRing.visible=false;fx.aim.visible=false;fx.power(0);$('ptag0').style.display=$('ptag1').style.display=$('pow').style.display='none';}
function toMenu(){clearMatch();mode='menu';paused=false;suspend(false);music('menu');crowdHeat(0);for(const i of['hud','end','pause','vs','rep','bracket'])show(i,false);show('menu');trophy.visible=goat.visible=false;fx.ball.position.set(3.2,.21,3.4);lineup();drawMenu();}
$('start').onclick=()=>{sfx.ui();begin();};$('toMenu').onclick=$('quit').onclick=toMenu;$('again').onclick=()=>{sfx.ui();if(inCup){toMenu();show('bracket');drawCup();}else begin(opp);};
const setPause=v=>{if(!M||mode==='end'||mode==='menu')return;paused=v;show('pause',v);suspend(v);};$('pauseB').onclick=()=>setPause(true);$('resume').onclick=()=>setPause(false);
const drawMute=()=>$('mute').textContent=muted?'🔇':'🔊';$('mute').onclick=()=>{initAudio();toggleMute();drawMute();};drawMute();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(M&&mode!=='end')setPause(true);else suspend(true);}else if(!paused)suspend(false);});
const skip=()=>{if(mode==='intro'&&phase>.4)phase=99;if(mode==='replay')endReplay();};addEventListener('pointerdown',e=>{if(!e.target.closest('#corner,#pause,#help'))skip();});

// ---------- input ----------
const keys=new Set(),tap=new Set(),stick={x:0,z:0,id:null},td=new Set(),tt=new Set();
addEventListener('keydown',e=>{if(e.code==='Escape'){if(!$('help').classList.contains('hid'))show('help',false);else setPause(!paused);}if(M&&mode!=='end'&&(e.code.startsWith('Arrow')||['Space','Slash','Enter','Tab'].includes(e.code)))e.preventDefault();if(!e.repeat){tap.add(e.code);if(['Space','Enter','KeyK','KeyJ'].includes(e.code))skip();}keys.add(e.code);});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();td.clear();});
{const z=$('zone'),s=$('stick'),n=s.firstElementChild;let ox,oy;z.addEventListener('pointerdown',e=>{e.preventDefault();if(stick.id!==null)return;stick.id=e.pointerId;try{z.setPointerCapture(e.pointerId);}catch(_){}ox=e.clientX;oy=e.clientY;const r=z.getBoundingClientRect();s.style.left=ox-r.left-62+'px';s.style.bottom=r.bottom-oy-62+'px';});
  z.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}if(m>1.9){ox+=(e.clientX-ox)*.12;oy+=(e.clientY-oy)*.12;}stick.x=m<.18?0:x;stick.z=m<.18?0:y;n.style.transform=`translate(${x*40}px,${y*40}px)`;});
  const up=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.z=0;n.style.transform='';};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
  for(const b of document.querySelectorAll('.tb')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}td.add(k);tt.add(k);b.classList.add('dn');});const u=()=>{td.delete(k);b.classList.remove('dn');};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);}}
const MAP=[{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',pass:'KeyJ',shoot:'KeyK',trick:'KeyL',jurus:'KeyI',run:'ShiftLeft'},{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',pass:'Comma',shoot:'Period',trick:'Slash',jurus:'Enter',run:'ShiftRight'}];
const padPrev=[{},{}];
function read(h){const solo=cfg.mode===0||inCup,m=solo?MAP:[MAP[h]],on=(s,k)=>m.some(q=>s.has(q[k])),I={x:on(keys,'r')-on(keys,'l'),z:on(keys,'d')-on(keys,'u'),run:on(keys,'run'),shoot:on(keys,'shoot'),pass:on(keys,'pass'),tap:{}};
  for(const k of['pass','shoot','trick','jurus'])I.tap[k]=on(tap,k);
  if(h===0){if(stick.id!==null){I.x=stick.x;I.z=stick.z;I.run=Math.hypot(stick.x,stick.z)>.93;}for(const k of tt)I.tap[k]=true;I.shoot||=td.has('shoot');I.pass||=td.has('pass');}
  let g=null;try{g=navigator.getGamepads?.()[h];}catch(e){}if(g){const b=i=>g.buttons[i]?.pressed,x=g.axes[0]||0,z=g.axes[1]||0;if(Math.hypot(x,z)>.2){I.x=x;I.z=z;}const P=padPrev[h],c={pass:b(0),shoot:b(1)||b(2),trick:b(3),jurus:b(5)};for(const k in c){if(c[k]&&!P[k])I.tap[k]=true;P[k]=c[k];}I.shoot||=c.shoot;I.pass||=c.pass;I.run||=b(7)||b(4);}
  return I;}

// ---------- events from the match ----------
let hot=0,hotC=['#fff','#fc3'],heat=0,jurusP=null,jurusT=0,goalT=0,goalEv=null;
const CK=['#e2382f','#ffc23c','#2f8fc4','#ffffff','#3fa36a','#f0629a'];
const onEv={
  go(){sfx.whistle(1);$('hud').classList.remove('off');},kickoff(){fx.clearTrail();marks=[];},
  kick(e){const j=e.kind==='jurus';if(j){sfx.blast();sfx.whoosh();shake=Math.max(shake,.7);flash(.75);hot=1.5;hotC=defs[e.p.team].jc;slow(.55,.35);}else sfx.kick(e.kind==='pass'?.15:e.kind==='lob'?.35:.45+e.power*.5);
    if(['shoot','volley','salto','header','jurus'].includes(e.kind)){marks.push([M.T,'kick']);fx.puff(e.p.x,.06,e.p.z,{n:6,sp:1.6,s:.15});if(!j){hot=.55+e.power*.3;hotC=['#fff6d8','#ffd98a'];}if(e.kind==='salto'){say('SALTO!',.9);world.cheer=Math.max(world.cheer,.7);sfx.cheer(.6,1.6);}if(e.kind==='volley')say('VOLI!',.7);}},
  first(e){if(e.kind==='salto'||e.kind==='volley'){slow(.34,.34);sfx.whoosh();}},
  trick(e){sfx.whoosh();fx.puff(e.p.x,.05,e.p.z,{n:4,sp:1.2,s:.12});if(e.beat.length){const t=TRICKNAME[e.kind];say(t,.95,e.combo>1?`COMBO x${e.combo}`:e.beat.length>1?'Dua lawan sekaligus!':'');sfx.combo(e.combo);sfx.cheer(.45+Math.min(.4,e.combo*.1),1.5);world.cheer=Math.max(world.cheer,.45+e.combo*.12);slow(.5,.22);}},
  slide(e){sfx.slide();},tackle(e){sfx.thud();shake=Math.max(shake,.25);slow(.25,.07);say(pick(['SIKAT!','TEKEL BERSIH!','DISAPU!']),.7);fx.puff(e.o.x,.08,e.o.z,{n:9,sp:2.2,s:.18});sfx.ooh();},
  steal(e){sfx.touch();fx.puff(e.o.x,.05,e.o.z,{n:3,sp:1,s:.12});},miss(){sfx.thud();},control(e){sfx.touch();},bounce(e){sfx.bounce(e.v);fx.puff(M.ball.x,.04,M.ball.z,{n:2,sp:.7,s:.09});},
  wall(e){sfx.wall(e.v);if(e.v>6)fx.puff(M.ball.x,M.ball.y,M.ball.z,{n:4,sp:1.4,s:.11});},post(){sfx.post();sfx.ooh();shake=Math.max(shake,.35);say('KENA TIANG!',.9);slow(.35,.2);},block(){sfx.wall(9);},
  net(e){fx.net(e.s,e.z,e.y,e.v);sfx.net();marks.push([M.T,'net',e]);},dive(e){fx.puff(e.p.x,.05,e.p.z,{n:4,sp:1.2,s:.13});},
  save(e){sfx.kick(.35);if(e.p&&M.ball.kind!=='pass'){say(e.hold?pick(['DITANGKAP!','LENGKET!']):pick(['DITEPIS!','NYARIS!']),.8);sfx.ooh();world.cheer=Math.max(world.cheer,.4);}},blast(e){sfx.thud();fx.puff(e.p.x,.5,e.p.z,{n:8,sp:2.4,s:.18,c:hotC[1]});},
  ready(e){if(M.sel.length&&M.sel.some(p=>p&&p.team===e.team)){sfx.ready();say('JURUS SIAP!',.9,document.body.classList.contains('touch')?'Tekan JURUS saat bawa bola':'Tekan I saat bawa bola');}},
  jurus(e){jurusP=e.p;jurusT=1.25;slow(.42,.9);sfx.charge();say(defs[e.p.team].jurus,1.5,e.p.d.name+' “'+e.p.d.nick+'”');$('lines').classList.add('on');world.cheer=1;hotC=defs[e.p.team].jc;},
  goal(e){goalT=0;goalEv=e;mode='goal';M.wait=true;slow(.28,.55);sfx.cheer(1.2,4);sfx.whistle(1);world.cheer=1.6;shake=Math.max(shake,.5);const s=e.team?-1:1;fx.confetti(s*HL,1.6,0,60,CK,{vx:-s*3,up:3.4});fx.confetti(s*HL,2.5,-HW,40,CK,{up:3});
    say(e.own?'GOL?!':'GOOOL!',2.0,e.own?'Bunuh diri, aduh…':e.p.d.name+(e.assist?' · umpan '+e.assist.d.name:''),true);const b=$('s'+e.team);b.textContent=M.score[e.team];b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');marks.push([M.T,'goal']);
    M.cele=e.own?'jump':pick(['joget','flip','kneel','plane','joget']);},
  golden(){say('GOL EMAS',1.8,'Gol berikutnya menang');sfx.whistle(2);},ten(){sfx.ooh();crowdHeat(1);},
  end(){sfx.whistle(3);finish();}
};
function finish(){mode='end';phase=0;$('hud').classList.add('off');$('lines').classList.remove('on');const[a,b]=M.score,w=a>b?0:1,two=cfg.mode===1&&!inCup,mine=w===0;let cupWin=false;if(inCup){cupResult(M.score);cupWin=cfg.cup.done===1;}cfg.played++;persist();
  world.cheer=2.2;sfx.cheer(1.2,4);endInfo={w,cupWin};trophy.visible=inCup?cupWin:true;goat.visible=cupWin;if(cupWin)setTimeout(()=>sfx.goat(),1600);view.forEach(v=>{v.key='';});for(const r of rings)r.visible=false;nextRing.visible=false;fx.aim.visible=false;
  $('eT').textContent=two?defs[w].short+' menang!':cupWin?'JUARA! Kambingnya milikmu!':mine?pick(['Menang!','Kampung bangga!']):pick(['Kalah. Balas!','Belum rezeki']);$('eS').textContent=a+' – '+b;
  $('eX').innerHTML=[['Tembakan','shots'],['Trik berhasil','tricks'],['Rebutan bola','tackles'],['Penyelamatan','saves']].map(([l,k])=>`<div><b>${M.stats[0][k]}</b><span>${l}</span><b>${M.stats[1][k]}</b></div>`).join('');$('again').textContent=inCup?'BAGAN CUP':'MAIN LAGI';setTimeout(()=>{if(mode==='end')show('end');},2300);music('menu');crowdHeat(.4);}

// ---------- players on screen ----------
const F=FACE;
function viewPlayers(dt){const cele=M.state==='goal'?1-M.conceded:M.state==='end'?endInfo?.w:-1,B=M.ball;
  M.players.forEach((p,i)=>{const v=view[i],sp=Math.hypot(p.vx,p.vz),s=Math.sin(p.a),c=Math.cos(p.a),o={speed:sp,lz:sp>.1?(p.vx*s+p.vz*c)/sp:1,lx:sp>.1?(p.vx*c-p.vz*s)/sp:0,bank:p.bank,ready:M.state==='play'&&B.owner!==p};
    v.root.position.set(p.x,0,p.z);v.root.rotation.y=p.a;let e=((Math.atan2(B.x-p.x,B.z-p.z)-p.a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;o.look=clamp(e,-1.2,1.2);o.face=F.calm;
    if(p.act){o.act=p.act.n;o.k=p.act.t/p.act.dur;o.d=p.act.d;o.face=['fall','stumble'].includes(o.act)?F.hurt:['shoot','volley','salto','slide','dive','header'].includes(o.act)?F.fierce:F.smug;}
    else if(p.keeper&&B.owner===p)o.over='hold';else if(p.run)o.face=F.fierce;
    if(p.team===cele){o.face=i%2?F.happy:F.shout;if(p===M.scorer&&!p.act){if(sp<2.4){o.act=M.cele;o.k=((M.T*.75)%1);o.speed=0;}else if(M.cele==='plane')o.over='plane';}else if(!p.act&&sp<2)o.act='jump',o.speed=0;}
    else if(cele>=0&&!p.act){o.act=p.i%2?'headhands':'sad';o.face=F.sad;o.speed=0;}
    animate(v,o,dt);if(p.act&&p.act.n==='slide'&&p.act.t<.5&&Math.random()<dt*46)fx.puff(p.x,.05,p.z,{sp:.8,s:.15});if(p.run&&Math.random()<dt*7)fx.puff(p.x,.03,p.z,{sp:.4,s:.085,life:.38});});}
const qx=new THREE.Quaternion(),ax=new THREE.Vector3(),bp=new THREE.Vector3();
function viewBall(dt){const B=M.ball,b=fx.ball;bp.copy(b.position);b.position.set(B.x,B.y,B.z);const dx=B.x-bp.x,dz=B.z-bp.z,l=Math.hypot(dx,dz);if(l>1e-4&&l<3){ax.set(dz/l,0,-dx/l);b.quaternion.premultiply(qx.setFromAxisAngle(ax,l/.21));}else if(l>=3)fx.clearTrail();
  if(hot>0){hot-=dt;const j=B.fire>0;fx.power(clamp(hot*2,0,1)*(j?1:.6),hotC[0],hotC[1],j?2.6:1.15);if(j)for(let k=0;k<2;k++)fx.puff(B.x,B.y,B.z,{sp:1.2,s:.17,c:hotC[k],life:.55,up:.6});}else fx.power(0);}
const proj=new THREE.Vector3();const toScreen=(x,y,z)=>{proj.set(x,y,z).project(cam);return[(proj.x*.5+.5)*innerWidth,(-proj.y*.5+.5)*innerHeight,proj.z<1];};
const blobs=()=>fx.blobs([...view.map(v=>[v.root.position.x,v.root.position.z,1.15,v.R[0]>0?v.R[0]:0]),[fx.ball.position.x,fx.ball.position.z,.55,fx.ball.position.y-.21]]);
let lastHint=0;const HINTK=['WASD untuk gerak, tahan Shift untuk lari','Tahan K untuk menembak lebih keras, arahkan ke pojok gawang','Tekan L ke arah lawan: kolong!','Tahan J untuk umpan lambung, lalu K: salto!','Lawan pegang bola? K = tekel, L = rebut'],HINT=['Dorong stik penuh untuk lari','Tahan TEMBAK untuk tenaga, arahkan stik ke pojok gawang','Trik ke arah lawan: kolong!','Tahan OPER untuk umpan lambung, lalu TEMBAK: salto!','Lawan pegang bola? TEMBAK = tekel, TRIK = rebut'];
function hud(dt){const s=Math.ceil(M.time),c=$('clock');c.textContent=M.golden?'EMAS':(s/60|0)+':'+String(s%60).padStart(2,'0');c.classList.toggle('hot',M.golden||s<=10);
  for(const i of[0,1]){$('m'+i).style.transform=`scaleX(${M.meter[i]/100})`;$('m'+i).parentNode.classList.toggle('full',M.meter[i]>=100);}
  const play=M.state==='play'||M.state==='kickoff';let pw=-1;rings.forEach((r,h)=>{const p=M.sel[h],on=p&&play&&mode==='play'&&jurusT<=0,t=$('ptag'+h);r.visible=!!on;t.style.display=on?'block':'none';if(!on)return;r.position.set(p.x,.03,p.z);r.uniforms;r.material.uniforms.s.value=p.stam;const[x,y]=toScreen(p.x,2.32+Math.max(0,view[M.players.indexOf(p)].R[0]),p.z);t.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;if(t.textContent!==p.d.name)t.textContent=p.d.name;
    if(M.charge[h]>=0){pw=M.charge[h];const[a,b]=toScreen(p.x,0,p.z);$('pow').style.transform=`translate(${a}px,${b}px)`;$('pow').firstElementChild.style.transform=`scaleX(${pw})`;const I=lastIn[h],g=p.team?-HL:HL,k=M.players.find(q=>q.keeper&&q.team!==p.team),z=Math.abs(I.z)>.3?Math.sign(I.z)*(GW-.42):(k.z>p.z*.12?-1:1)*(GW-.55);fx.aim.position.set(g,.35+pw*1.25,z);fx.aim.rotation.y=Math.PI/2;fx.aim.scale.setScalar(1.25-.35*pw+.08*Math.sin(T*18));}});
  $('pow').style.display=pw>=0?'block':'none';fx.aim.visible=pw>=0;const n=M.next[0]&&M.ball.owner===M.sel[0]&&mode==='play'?M.next[0]:null;nextRing.visible=!!n;if(n){nextRing.position.set(n.x,.03,n.z);nextRing.material.uniforms.t.value=T;}
  if(document.body.classList.contains('touch')){const mine=M.ball.owner&&M.ball.owner.team===0,free=!M.ball.owner,L=mine||free?['TEMBAK','OPER','TRIK']:['TEKEL','GANTI','REBUT'];['tembak','oper','trik'].forEach((k,i)=>{const b=document.querySelector('.'+k);if(b.textContent!==L[i])b.textContent=L[i];});document.querySelector('.jurus').classList.toggle('on',M.meter[0]>=100);}
  if(cfg.played<2&&cfg.mode===0&&M.state==='play'){lastHint+=dt;const i=Math.floor(lastHint/8),h=$('hint');h.classList.toggle('on',i<HINT.length&&lastHint%8<6);if(i<HINT.length)h.textContent=(document.body.classList.contains('touch')?HINT:HINTK)[i];}else $('hint').classList.remove('on');}

// ---------- cameras ----------
const pos=new THREE.Vector3(0,14,24),look=new THREE.Vector3(),wp=new THREE.Vector3(),wl=new THREE.Vector3();let fov=28,cut=false,repCam=0,lead=0;
function camera(dt,rd){let k=4,f=28;dof=.5;
  if(mode==='menu'){f=30;const a=cam.aspect,d=clamp(9.6*1.78/a,8.2,13);wp.set(2.5+Math.sin(T*.22)*.5,1.75+Math.sin(T*.17)*.12,4.6+d);const sm=innerHeight<480;wl.set(2.9,sm?1.02:1.42,0);if(sm)wp.z+=1.3;const side=Math.min(330,innerWidth*.29)/innerWidth*d*Math.tan(f*Math.PI/360)*a;wp.x+=side;wl.x+=side;dof=.35;k=3;}
  else if(mode==='intro'){const t=phase,a=t<1.75;f=30;const u=a?t/1.75:(t-1.75)/1.75;wp.set((a?-4.6:4.6)+lerp(-1.1,1.1,u),1.25,8.6);wl.set((a?-4.6:4.6)+lerp(-.5,.5,u),1.12,2.0);k=a&&t<.1||!a&&t<1.85?60:9;dof=.45;}
  else if(mode==='replay'){const b=fx.ball.position,s=goalEv.team?-1:1;f=33;dof=.8;k=9;if(repCam===0){wp.set(s*(HL+3.1),1.35,b.z*.25+1.1);wl.set(b.x*.8+s*2.2,.95,b.z*.8);}else if(repCam===1){wp.set(b.x-s*4.6,1.55,b.z+4.4);wl.set(b.x+s*1.6,.9+b.y*.35,b.z);f=36;}else{wp.set(s*(HL-6.5),1.3,HW-.4);wl.set(b.x,.9+b.y*.4,b.z);f=30;k=11;}}
  else if(mode==='end'){const a=.35+Math.sin(T*.18)*.28;f=30;wp.set(Math.sin(a)*8.6+2.2,1.9,1.4+Math.cos(a)*8.8);wl.set(3.7,1.25,.6);k=2.2;dof=.4;}
  else if(mode==='goal'&&goalT>.65&&M.scorer){const p=M.scorer;f=30;wp.set(p.x+1.6+Math.sin(T*.5)*.8,2.5,p.z+6.4);wl.set(p.x,1.15,p.z);k=5;}
  else if(jurusT>0&&jurusP){const p=jurusP,s=p.team?-1:1,B=M.ball;f=34;if(jurusP.act){wp.set(p.x-s*3.6,1.15,p.z+2.7);wl.set(p.x+s*1.2,1.05,p.z);k=10;}else{wp.set(B.x-s*5.4,2.6,B.z*.7+4.4);wl.set(B.x+s*2,.9,B.z);k=8;}dof=.8;}
  else{const B=M.ball,asp=cam.aspect,W=clamp(9.9*asp,14,20.5),d=W/(2*Math.tan(f*Math.PI/360)*asp),v=B.owner?B.owner.vx:B.vx*.35;lead+=(clamp(v*.32,-2.2,2.2)-lead)*Math.min(1,dt*2);const lim=Math.max(0,HL+2.0-W/2);const x=clamp(B.x*.88+lead,-lim,lim),z=clamp(B.z*.42,-3.2,3)-1.0,p=.53;wl.set(x,.3,z);wp.set(x*.97,.3+d*Math.sin(p),z+d*Math.cos(p));k=3.6;}
  if(cut){pos.copy(wp);look.copy(wl);fov=f;cut=false;}const a=1-Math.exp(-k*rd);pos.lerp(wp,a);look.lerp(wl,1-Math.exp(-k*1.25*rd));fov+=(f-fov)*a;cam.position.copy(pos);
  if(shake>0){shake=Math.max(0,shake-rd*1.7);const q=shake*shake*.45;cam.position.x+=(Math.random()-.5)*q;cam.position.y+=(Math.random()-.5)*q;}if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;}cam.updateProjectionMatrix();cam.lookAt(look);}

// ---------- replay ----------
let rt=0,r0=0,r1=0,mi=0;
function startReplay(){const g=marks.filter(m=>m[1]==='goal').pop();const kicks=marks.filter(m=>m[1]==='kick'&&m[0]<=g[0]);const ks=kicks.length?kicks[kicks.length-1][0]:g[0]-1;r0=Math.max(BUF[0][0]+.05,Math.min(ks-1.15,g[0]-1.5));r1=g[0]+.42;rt=r0;mode='replay';repCam=pick([0,1,2]);cut=true;mi=0;$('hud').classList.add('off');show('rep');flash(.6);sayT=0;$('say').classList.remove('on');fx.clearTrail();for(const r of rings)r.visible=false;nextRing.visible=false;$('ptag0').style.display=$('ptag1').style.display='none';}
function endReplay(){show('rep',false);mode='play';M.wait=false;M.st=0;cut=true;flash(.6);BUF.length=0;$('hud').classList.remove('off');$('lines').classList.remove('on');}
function stepReplay(dt){const near=marks.some(m=>m[1]==='kick'&&Math.abs(rt-m[0]-.02)<.16)||rt>r1-.55;const p=rt;rt+=dt*(near?.30:.78);const h=playback(rt);fx.power(rt>marks.find(m=>m[1]==='kick')?.[0]?.8:0,hotC[0],hotC[1],h?2.4:1.3);for(const m of marks)if(m[0]>p&&m[0]<=rt){if(m[1]==='net'){const e=m[2];fx.net(e.s,e.z,e.y,e.v);sfx.net();}if(m[1]==='kick')sfx.kick(.8);}if(rt>=r1)endReplay();}

// ---------- one frame ----------
const lastIn=[{x:0,z:0},{x:0,z:0}];
function frame(rd){T+=rd;if(paused)return;let dt=rd;if(tsT>0){tsT-=rd;dt*=ts;if(tsT<=0)ts=1;}
  if(mode==='menu'){const s=clamp(1.35*Math.min(1,cam.aspect/1.78+.12),1.0,1.4);line.forEach((c,i)=>{c.sw-=rd;if(c.sw<0){c.sw=4+Math.random()*4;c.pose=pick(['crossed','foot','hips','wave','joget','hips'].filter(p=>p!==c.pose));if(c.pose==='wave'||c.pose==='joget')c.sw=2.4;}c.root.visible=true;c.root.position.set(2.5+(i-1.5)*s,0,3.0+(i%2)*.55);c.root.rotation.y=(1.5-i)*.10+.08;animate(c,{speed:0,act:c.pose,k:.5,face:c.pose==='wave'||c.pose==='joget'?F.happy:F.calm},rd);});
    fx.blobs([...line.map(c=>[c.root.position.x,c.root.position.z,1.15,0]),[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[fx.ball.position.x,fx.ball.position.z,.5,0]]);}
  else if(mode==='intro'){const was=phase;phase+=rd;const a=phase<1.75;$('vs').className=phase>.15?(phase>1.75?'a b':'a'):'';if(was<1.75&&phase>=1.75){sfx.whoosh();cut=true;}if(was<.15&&phase>=.15)sfx.whoosh();
    view.forEach((v,i)=>{const t=i>>2,j=i%4;v.root.position.set((t?4.6:-4.6)+(j-1.5)*1.15,0,2.0+(j%2)*.35);v.root.rotation.y=(1.5-j)*.10;animate(v,{speed:0,act:['crossed','hips','jump','wave'][(j+t)%4],k:.5,face:[F.fierce,F.smug,F.shout,F.happy][(j+t)%4]},rd);});fx.ball.position.set(0,.21,0);blobs();
    if(phase>3.6){show('vs',false);mode='play';cut=true;flash(.5);$('hud').classList.remove('off');say('SIAP…',.8);view.forEach(v=>v.key='');}}
  else if(mode==='replay'){stepReplay(rd);blobs();}
  else if(mode==='end'){phase+=rd;const w=endInfo.w;M.players.forEach((p,i)=>{const v=view[i],win=p.team===w,j=p.i,L=[[2.3,.7],[.9,.2],[3.8,.2],[5.0,-.4]][j];if(win){v.root.position.set(L[0],0,L[1]);v.root.rotation.y=.12;animate(v,{speed:0,act:['jump','joget','joget','jump'][(j+(phase/3|0))%4],k:.5,face:j%2?F.happy:F.shout},rd);}else{v.root.position.set(-5.5-j*1.1,0,-2.2+j*.4);v.root.rotation.y=.8;animate(v,{speed:0,act:j%2?'headhands':'sad',k:.5,face:F.sad},rd);}});
    fx.ball.position.set(.35,.21,1.5);if(Math.random()<rd*22)fx.confetti(2.3,4.2,.4,3,CK,{w:4,d:2.5,up:.4,sp:1});trophy.position.set(1.62,0,1.15);trophy.rotation.y=T*.8;goat.position.set(3.2,0,1.75);goat.rotation.y=.5;goat.userData.head.rotation.x=.2*Math.sin(T*2.4);world.cheer=Math.max(world.cheer,.8);blobs();}
  else{const I=[0,1].map(h=>read(h));lastIn[0]=I[0];lastIn[1]=I[1];const n=Math.max(1,Math.ceil(dt/.0168));for(let i=0;i<n;i++){M.step(dt/n,I);for(const q of I)q.tap={};}
    const E=M.ev.splice(0);for(const e of E)onEv[e.t]?.(e);if(mode==='end'){cut=true;tap.clear();tt.clear();return;}
    viewPlayers(dt);viewBall(dt);blobs();record(M.T);hud(rd);if(jurusT>0){jurusT-=rd;if(jurusT<=0)$('lines').classList.remove('on');}
    const B=M.ball,near=clamp((Math.abs(B.x)-5)/8,0,1);heat+=((M.state==='play'?near*.7+(M.time<20?.3:0):.2)-heat)*Math.min(1,rd*1.5);if((T*4|0)!==((T-rd)*4|0)){crowdHeat(heat);if(M.state==='play'&&heat>.5)world.cheer=Math.max(world.cheer,heat*.22);}
    if(mode==='goal'){goalT+=rd;if(goalT>2.7)startReplay();}}
  tap.clear();tt.clear();if(sayT>0){sayT-=rd;if(sayT<=0)$('say').classList.remove('on');}
  world.update(T,rd);camera(dt,rd);fx.step(mode==='replay'?rd*.6:dt,cam);
  if(mode==='menu')[...$('tags').children].forEach((e,i)=>{const p=line[i].root.position,[x,y]=toScreen(p.x,2.14+(i%2?.22:0),p.z);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;});}

// ---------- start ----------
if(coarse)DETAIL.q=.74;
await load(12,'Mengecat papan iklan…');try{await Promise.race([Promise.all([document.fonts.load('40px "Titan One"'),document.fonts.load('700 40px "Baloo 2"')]),wait(3500)]);}catch(e){}
await load(30,'Memanggil warga kampung…');world=await buildWorld(scene,coarse?1:2);await load(70,'Memompa bola…');fx=createFX(scene,coarse);rings=[fx.ring('#ffd23f'),fx.ring('#5fd8ff')];nextRing=fx.ring('#ffffff');nextRing.material.uniforms.dash.value=1;nextRing.scale.setScalar(.85);
trophy=trophyMesh();trophy.scale.setScalar(1.05);goat=goatMesh();trophy.visible=goat.visible=false;scene.add(trophy,goat);fx.ball.position.set(3.2,.21,4.4);world.setTime(TIME[cfg.time]);applyGfx();lineup();drawMenu();cut=true;await load(88,'Meniup peluit…');frame(.016);R.compile(scene,cam);draw();await load(100);
show('menu');$('load').classList.add('off');setTimeout(()=>$('load').remove(),600);
let last=performance.now(),manual=false,odd=0;
function loop(n){if(manual)return;requestAnimationFrame(loop);const d=(n-last)/1000;last=n;frame(Math.min(.05,d));odd^=1;R.shadowMap.autoUpdate=(gfx>1&&!coarse)||odd===0;if(!paused)draw();if(d<.25)watch(d);}
requestAnimationFrame(loop);
window.__t={stop(){manual=true;},step(n,dt=1/60){for(let i=0;i<n;i++)frame(dt);},draw,get M(){return M;},get mode(){return mode;},set gfx(v){gfx=v;resize();},keys,tap,cfg,begin,info:R.info};
