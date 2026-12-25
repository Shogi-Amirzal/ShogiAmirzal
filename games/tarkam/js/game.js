// Screens, cameras, replays, input. The rules live in match.js.
import {timWarna} from './warna.js';
import {THREE,Post,U,clamp,lerp,sst} from './lib.js';
import {TEAMS} from './teams.js';
import {makePlayer,animate,apply,setFace,FACE,NC,DETAIL} from './rig.js';
import {createMatch,setField,HL,HW,GW,LEVELS,TRICKNAME} from './match.js';
import {buildGang,HW as GANGW} from './gang.js';
import {buildWorld,trophyMesh,goatMesh} from './world.js';
import {createFX} from './fx.js';
import {net,list,cleanCode,cleanName} from './net.js';
import {initAudio,music,crowdHeat,sfx,toggleMute,muted,suspend} from './audio.js';
timWarna(TEAMS);

const $=i=>document.getElementById(i),show=(i,v=true)=>$(i).classList.toggle('hid',!v),pick=a=>a[Math.random()*a.length|0],wait=ms=>new Promise(r=>setTimeout(r,ms));
const coarse=matchMedia('(pointer: coarse)').matches;if(coarse)document.body.classList.add('touch');addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});
const load=(p,t)=>{$('loadB').style.width=p+'%';if(t)$('loadT').textContent=t;return wait(20);};

// ---------- saved choices ----------
const cfg=Object.assign({team:0,mode:0,level:coarse?0:1,secs:1,time:1,map:0,open:[0,1,2,3],gfx:0,tips:0,cup:null,played:0},(()=>{try{return JSON.parse(localStorage.getItem('tarkam2'))||{};}catch(e){return{};}})());
if(!Array.isArray(cfg.open))cfg.open=[0,1,2,3];if(cfg.team>3&&!cfg.open.includes(cfg.team))cfg.open.push(cfg.team); // keep the team someone already played with
const persist=()=>{try{localStorage.setItem('tarkam2',JSON.stringify(cfg));}catch(e){}};
const MAPS=['Pantai Kampung','Gang Bohlam'],MLAB=['🏖️ Pantai','🏮 Gang','🎲 Acak'],CUPMAP=[0,1,0];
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
// online: null, or {host}. me = the team this device plays
let online=null,me=0;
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
const slow=(k,t)=>{if(online&&!online.host)return;ts=k;tsT=t;}; // a guest gets the host's slow motion through the snapshots

// ---------- menu ----------
function lineup(){line.forEach(c=>{scene.remove(c.root);c.dispose();});const t=TEAMS[cfg.team];line=t.players.map((p,i)=>{const c=makePlayer(t,p,[10,7,4,1][i],i===3);c.pose=['crossed','foot','hips','wave'][i];c.sw=2+i*1.7;scene.add(c.root);if(i<3){c.pose='jump';c.sw=.55+i*.12;}return c;});$('tags').innerHTML=t.players.map(p=>`<span>${p.name}<q> “${p.nick}”</q></span>`).join('');}
// jersey on the washing line, drawn with the same pattern the team wears
const TEE='M22 9 L36 4 Q50 15 64 4 L78 9 L97 27 L84 43 L77 37 L77 95 Q50 101 23 95 L23 37 L16 43 L3 27 Z';
function tee(t,i){const a=t.shirt,b=t.alt,P={stripes:[24,38,52,66].map(x=>`<rect x="${x+2}" width="8" height="100"/>`).join(''),hoops:[34,56,78].map(y=>`<rect y="${y}" width="100" height="11"/>`).join(''),halves:'<rect x="50" width="50" height="100"/>',chest:'<rect y="44" width="100" height="21"/>',sash:'<path d="M20 20L38 8L84 84L68 98Z"/>',checks:Array.from({length:30},(_,k)=>(k%5+(k/5|0))%2?`<rect x="${k%5*20}" y="${(k/5|0)*17}" width="20" height="17"/>`:'').join(''),waves:[60,74,88].map(y=>`<path d="M0 ${y}q12-9 25 0t25 0t25 0t25 0v7q-12 9-25 0t-25 0t-25 0t-25 0z"/>`).join(''),centre:`<rect width="24" height="100"/><rect x="76" width="24" height="100"/><rect x="39" width="22" height="100"/><path fill="${t.c3}" d="M34 0h3v100h-3zM63 0h3v100h-3z"/>`,senja:`<linearGradient id="sj${i}" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${a}"/><stop offset="1" stop-color="${t.c2}"/></linearGradient><rect width="100" height="104" fill="url(#sj${i})"/>`,pin:[27,36,45,54,63,72].map(x=>`<rect x="${x}" width="2" height="100" fill="${t.c2}"/>`).join('')+'<rect y="58" width="100" height="4"/><rect y="65" width="100" height="2"/>',dragon:[56,70,84].map((y,r)=>Array.from({length:6},(_,k)=>`<circle cx="${k*20+r%2*10}" cy="${y}" r="8.5" fill="none" stroke="${b}" stroke-width="3"/>`).join('')).join('')}[t.kit]||'';
  return`<svg viewBox="-4 -2 108 106" aria-hidden="true"><defs><clipPath id="tee${i}"><path d="${TEE}"/></clipPath></defs><g clip-path="url(#tee${i})"><rect width="100" height="104" fill="${a}"/><g fill="${b}">${P}</g><path d="M36 4Q50 15 64 4L60 0H40Z" fill="${b}"/></g><path d="${TEE}" fill="none" stroke="#4a2114" stroke-width="5" stroke-linejoin="round"/></svg>`;}
const SETS=[['Lama main','secs',['90 detik','2,5 menit','4 menit']],['Waktu di Pantai','time',['☀️ Siang','🌇 Sore','🌙 Malam']],['Petunjuk tombol','tips',['Tampil','Sembunyi']],['Grafik','gfx',['Otomatis','Bagus','Ringan']]];
const seg=(k,L)=>`<div class="seg" role="group">${L.map((l,i)=>`<button data-k="${k}" data-v="${i}"${cfg[k]===i?' class="on" aria-pressed="true"':''}>${l}</button>`).join('')}</div>`;
function drawMenu(){const t=TEAMS[cfg.team],av=k=>t.players.reduce((s,p)=>s+p[k],0)/4;$('tName').textContent=t.name;$('tDesc').textContent=t.desc;$('team').style.setProperty('--c',t.ui||t.shirt);
  $('tBars').innerHTML=[['Lari','spd'],['Tembak','sht'],['Trik','skl'],['Bertahan','def']].map(([l,k])=>`<div><u>${l}</u><i><s style="width:${clamp((av(k)-3)*15,8,100)}%"></s></i></div>`).join('');
  if($('line').dataset.o!==cfg.open.join()){$('line').dataset.o=cfg.open.join();const N=8-cfg.open.length;$('line').innerHTML=cfg.open.map(i=>[TEAMS[i],i]).map(([q,i])=>`<button data-i="${i}" aria-label="${q.name}" style="--d:${i%3*.4}s">${tee(q,i)}</button>`).join('')+(N?`<button class="lock" aria-label="${N} tim terkunci"><b>🔒 ${N}</b><small>buka lewat Cup</small></button>`:'');}for(const b of $('line').querySelectorAll('[data-i]')){const on=+b.dataset.i===cfg.team;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}
  $('startD').textContent='Lawan bot · '+SLAB[cfg.secs];$('lvl').innerHTML=seg('level',LEVELS.map(l=>l.name))+seg('map',MLAB);$('sets').innerHTML=SETS.map(([l,k,L])=>`<div><b>${l}</b>${seg(k,L)}</div>`).join('');
  $('cupT').textContent=cfg.cup&&!cfg.cup.done?'Lanjut Cup':'Tarkam Cup';$('cupD').textContent=cfg.cup&&!cfg.cup.done?'Turnamenmu belum selesai':cfg.open.length<8?'Kalahkan tim baru, lalu pakai timnya':'8 tim, hadiahnya kambing';}
const cyc=(k,n,d=1)=>()=>{initAudio();music('menu');sfx.ui();if(k==='team'&&d){const o=cfg.open;cfg.team=o[(o.indexOf(cfg.team)+d+o.length)%o.length];}else cfg[k]=(cfg[k]+d+n)%n;persist();if(k==='map'&&cfg.map<2)toMap(cfg.map);if(k==='team')lineup();if(k==='time')world.setTime(TIME[cfg.time]);if(k==='gfx')applyGfx();drawMenu();};
const setTo=(k,v)=>{if(cfg[k]===v)return;cfg[k]=v;cyc(k,99,0)();};
$('line').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)setTo('team',+b.dataset.i);else $('cup').click();};$('menu').addEventListener('click',segC);$('setup').addEventListener('click',segC);function segC(e){const b=e.target.closest('.seg button');if(b)setTo(b.dataset.k,+b.dataset.v);}
addEventListener('keydown',e=>{if(mode!=='menu'||document.querySelector('.dim:not(.hid)'))return;const d=(e.code==='ArrowRight'||e.code==='KeyD')-(e.code==='ArrowLeft'||e.code==='KeyA');if(d)cyc('team',8,d)();});
$('oSet').onclick=()=>{initAudio();sfx.ui();show('setup');};$('setX').onclick=()=>show('setup',false);
const isTouch=()=>document.body.classList.contains('touch');
const kb=(...k)=>k.map(x=>`<kbd>${x}</kbd>`).join(''),tbn=(c,t)=>`<i class="mb ${c}">${t}</i>`;
function drawHelp(){const t=isTouch(),K=(a,b,m,l)=>t?tbn(m,l):kb(a);
  const L=[[t?tbn('mstik','STIK'):kb('W','A','S','D'),'Gerak',t?'Dorong penuh untuk lari. Tenaga kuat sekitar 6 detik, lalu pulih':`Tahan <kbd>Shift</kbd> untuk lari. Tenaga kuat sekitar 6 detik, lalu pulih`],
    [K('J',',','oper','OPER'),'Oper','Arahkan ke teman. Tahan untuk umpan lambung'],[K('K','.','tembak','TEMBAK'),'Tembak','Tahan lebih lama supaya keras, lalu lepas'],[K('L','/','trik','TRIK'),'Trik','Lewati lawan di depanmu. Gerakannya ikut arah'],
    [K('I','Enter','jurus','JURUS'),'Jurus','Tembakan maut saat meter JURUS penuh'],[t?tbn('trik','REBUT')+tbn('tembak','TEKEL'):K('L','/')+K('K','.'),'Merebut bola','Dekati lawan, lalu rebut atau tekel'],
    [K('J',',','oper','GANTI'),'Ganti pemain','Saat lawan memegang bola'],[t?tbn('oper','OPER')+tbn('tembak','TEMBAK'):K('J',',')+K('K','.'),'Salto','Umpan lambung, lalu tembak sebelum bola turun'],
    [K('J',',','oper','LEMPAR'),'Kiper pegang bola',`${t?'Geser stik':'<kbd>W</kbd> <kbd>S</kbd>'} memilih teman, lalu lempar. Lewat 4 detik, kiper melempar sendiri`]];
  $('how').innerHTML=L.map(([k,h,d])=>`<div><span>${k}</span><p><b>${h}</b>${d}</p></div>`).join('');$('hTrain').classList.toggle('hid',!!M);}
$('oHelp').onclick=$('pHelp').onclick=()=>{initAudio();drawHelp();show('help');};$('closeHelp').onclick=()=>show('help',false);

// ---------- cup ----------
const power=i=>TEAMS[i].players.reduce((s,p)=>s+p.spd+p.sht+p.skl+p.def,0);
// teams still locked stand in my way, so a good run opens them
function newCup(){const lk=i=>cfg.open.includes(i)?1:0,o=TEAMS.map((_,i)=>i).filter(i=>i!==cfg.team&&i!==7).sort(()=>Math.random()-.5).sort((a,b)=>lk(a)-lk(b));if(cfg.team!==7)o.push(7);cfg.cup={me:cfg.team,r:0,rounds:[[cfg.team,...o].slice(0,8)],scores:[],done:0};persist();}
function drawCup(){const c=cfg.cup,N=['Perempat final','Semifinal','Final'];$('br').innerHTML=[0,1,2].map(r=>{const t=c.rounds[r]||[],s=c.scores[r];return`<div><h3>${N[r]}<small>${MAPS[CUPMAP[r]]}</small></h3>${Array.from({length:4>>r},(_,i)=>'<p>'+[0,1].map(k=>{const x=t[i*2+k],sc=s&&s[i];return`<span class="${x===c.me?'me':''} ${sc&&sc[k]<sc[1-k]?'out':''}">${x==null?'—':TEAMS[x].short}<b>${sc?sc[k]:''}</b></span>`;}).join('')+'</p>').join('')}</div>`;}).join('');
  $('brT').textContent=c.done===1?'Juara Tarkam Cup!':c.done===2?'Tersingkir…':'Tarkam Cup';$('brGo').textContent=c.done?'CUP BARU':'MAIN '+N[c.r].toUpperCase();}
$('cup').onclick=()=>{initAudio();sfx.ui();if(!cfg.cup||cfg.cup.done||cfg.cup.me!==cfg.team&&!cfg.cup.scores.length)newCup();drawCup();show('bracket');};
$('brX').onclick=()=>{show('bracket',false);if(mode!=='menu')toMenu();drawMenu();};
$('brGo').onclick=()=>{sfx.ui();if(cfg.cup.done){newCup();drawCup();return;}show('bracket',false);cfg.team=cfg.cup.me;const t=cfg.cup.rounds[cfg.cup.r],i=t.indexOf(cfg.cup.me);begin(t[i^1],true);};
function cupResult(sc){const c=cfg.cup,t=c.rounds[c.r],i=t.indexOf(c.me),S=[],n=[];for(let m=0;m<t.length/2;m++){const a=t[m*2],b=t[m*2+1];let s;if(m===i>>1)s=i%2?[sc[1],sc[0]]:sc.slice();else{const lk=(cfg.open.includes(b)?1:0)-(cfg.open.includes(a)?1:0),w=Math.random()<clamp(.5+(power(a)-power(b))*.03+lk*.4,.08,.92),h=2+Math.random()*4|0,l=Math.random()*h|0;s=w?[h,l]:[l,h];}S.push(s);n.push(s[0]>s[1]?a:b);}c.scores[c.r]=S;const win=sc[0]>sc[1],foe=t[i^1];c.won=win&&!cfg.open.includes(foe)?foe:-1;if(c.won>=0)cfg.open.push(foe);if(!win)c.done=2;else if(c.r===2)c.done=1;else{c.rounds[c.r+1]=n;c.r++;}persist();return win;}

// ---------- match flow ----------
// ---------- pitches: built once, on first use ----------
const worlds=[],hold=[];let mapNow=0,making=null;
const makeMap=i=>worlds[i]?Promise.resolve():making?making.then(()=>makeMap(i)):making=(async()=>{const g=new THREE.Group();g.visible=false;scene.add(g);try{worlds[i]=await(i?buildGang:buildWorld)(g,coarse?1:2);hold[i]=g;}finally{making=null;}})();
const timeNow=()=>TIME[inCup&&cfg.cup?.r===2?2:cfg.time];
function useMap(i,time){mapNow=i;hold.forEach((g,k)=>g&&(g.visible=k===i));world=worlds[i];scene.background=hold[i].background;U.uMk.value=world.mask;setField(i?GANGW:8.5,i);world.setTime(time??TIME[cfg.time]);cut=true;}
const swap=on=>{$('swap').classList.toggle('hid',!on);};
async function toMap(i,time){if(i===mapNow&&worlds[i]){useMap(i,time);return;}if(!worlds[i]){swap(true);await wait(60);await makeMap(i);}useMap(i,time);if(!manual)R.compile(scene,cam);swap(false);if(mode==='menu'&&cfg.map<2&&cfg.map!==mapNow)toMap(cfg.map);}
let viaT=0,viaTeam=0;
function begin(o,cup=false,on=null,map=null){const m=map??(on?on.map:cup?CUPMAP[cfg.cup.r]:cfg.map<2?cfg.map:Math.random()*2|0);if(m!==mapNow||!worlds[m]){if(worlds[m])useMap(m);else{toMap(m).then(()=>{useMap(m);begin(o,cup,on,m);});return;}}
  initAudio();online=on;me=on&&!on.host?1:0;show('lobby',false);resetNet();music('match');inCup=cup;if(cup)world.setTime(timeNow());clearMatch();line.forEach(c=>c.root.visible=false);show('menu',false);show('end',false);show('hud');$('hud').classList.add('off');
  if(!on)opp=o??(cfg.team+1+(Math.random()*7|0))%8;defs=on?on.teams.map(i=>TEAMS[i]):[TEAMS[cfg.team],TEAMS[opp]];const two=!!on,lv=clamp(cfg.level+(cup&&cfg.cup.r===2?1:cup&&cfg.cup.r===0?-1:0),0,2);
  M=createMatch(defs,{level:lv,seconds:on?SECS[on.secs]:SECS[cfg.secs],humans:window.__bots?[]:two?[0,1]:[0]});
  view=M.players.map(p=>{const c=makePlayer(defs[p.team],p.d,[10,7,4,1][p.i],p.keeper);scene.add(c.root);return c;});
  defs.forEach((d,i)=>{$('n'+i).textContent=d.short;$('n'+i).style.background=(d.ui||d.shirt);const e=$('vs').querySelector(i?'.r':'.l');e.style.setProperty('--c',(d.ui||d.shirt));e.querySelector('h2').textContent=d.short;e.querySelector('p').textContent=d.desc;});
  BUF.length=0;marks=[];hot=0;rec=0;fx.clearTrail();$('s0').textContent=$('s1').textContent='0';mode='intro';phase=0;paused=false;show('vs');$('vs').className='';trophy.visible=goat.visible=false;lastHint=0;
  if(coarse)document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock('landscape')).catch(()=>{});}
function clearMatch(){tr=null;show('coach',false);$('cue').className='';$('ptag0').style.visibility='';cue=sug=padSig='';mark&&(mark.visible=false);$('gtag').style.display='none';view.forEach(c=>{scene.remove(c.root);c.dispose();});view=[];M=null;for(const r of rings)r.visible=false;nextRing.visible=false;fx.aim.visible=false;fx.power(0);$('ptag0').style.display=$('ptag1').style.display=$('pow').style.display='none';}
function toMenu(){if(online||net.code)net.leave();online=null;me=0;show('wait',false);show('lobby',false);inCup=false;if(world){if(cfg.map<2&&cfg.map!==mapNow&&worlds[cfg.map])useMap(cfg.map);else world.setTime(TIME[cfg.time]);}clearMatch();mode='menu';paused=false;suspend(false);music('menu');crowdHeat(0);for(const i of['hud','end','pause','vs','rep','bracket'])show(i,false);show('menu');trophy.visible=goat.visible=false;fx.ball.position.set(3.2,.21,3.4);lineup();drawMenu();}
$('start').onclick=()=>{initAudio();sfx.ui();if(!cfg.trained){show('first');return;}begin();};
$('fSkip').onclick=()=>{cfg.trained=1;persist();show('first',false);begin();};$('fTrain').onclick=$('hTrain').onclick=()=>{show('first',false);show('help',false);training();};$('toMenu').onclick=$('quit').onclick=toMenu;$('again').onclick=()=>{sfx.ui();if(online){backToLobby(true);return;}if(inCup){toMenu();show('bracket');drawCup();}else begin(opp,false,null,mapNow);};
const setPause=v=>{if(!M||mode==='end'||mode==='menu')return;paused=online?false:v;show('pause',v);$('pause').classList.toggle('hid',!v);if(!online)suspend(v);};$('pauseB').onclick=()=>setPause(true);$('resume').onclick=()=>setPause(false);
const drawMute=()=>{$('mute').textContent=$('oMute').textContent=muted?'🔇':'🔊';};$('mute').onclick=$('oMute').onclick=()=>{initAudio();toggleMute();drawMute();};drawMute();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(M&&mode!=='end'&&!online)setPause(true);else suspend(true);}else if(!paused)suspend(false);});
const skip=()=>{if(mode==='intro'&&phase>.4&&!online)phase=99;if(mode==='replay'){if(online&&!online.host)net.send({k:'sk'});else endReplay();}};addEventListener('pointerdown',e=>{if(!e.target.closest('#corner,#pause,#help,#lobby,#coach'))skip();});

// ---------- input ----------
const keys=new Set(),tap=new Set(),stick={x:0,z:0,id:null},td=new Set(),tt=new Set();
addEventListener('keydown',e=>{if(e.code==='Escape'){if(!$('help').classList.contains('hid'))show('help',false);else setPause($('pause').classList.contains('hid'));}if(M&&mode!=='end'&&(e.code.startsWith('Arrow')||['Space','Slash','Enter','Tab'].includes(e.code)))e.preventDefault();if(!e.repeat){tap.add(e.code);if(['Space','Enter','KeyK','KeyJ'].includes(e.code))skip();}keys.add(e.code);});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();td.clear();});
{const z=$('zone'),s=$('stick'),n=s.firstElementChild;let ox,oy;z.addEventListener('pointerdown',e=>{e.preventDefault();if(stick.id!==null)return;stick.id=e.pointerId;try{z.setPointerCapture(e.pointerId);}catch(_){}ox=e.clientX;oy=e.clientY;const r=z.getBoundingClientRect();s.style.left=ox-r.left-62+'px';s.style.bottom=r.bottom-oy-62+'px';});
  z.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}if(m>1.9){ox+=(e.clientX-ox)*.12;oy+=(e.clientY-oy)*.12;}stick.x=m<.18?0:x;stick.z=m<.18?0:y;n.style.transform=`translate(${x*40}px,${y*40}px)`;});
  const up=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.z=0;n.style.transform='';};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
  for(const b of document.querySelectorAll('.tb')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}td.add(k);tt.add(k);b.classList.add('dn');});const u=()=>{td.delete(k);b.classList.remove('dn');};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);}}
const MAP=[{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',pass:'KeyJ',shoot:'KeyK',trick:'KeyL',jurus:'KeyI',run:'ShiftLeft'},{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',pass:'Comma',shoot:'Period',trick:'Slash',jurus:'Enter',run:'ShiftRight'}];
const padPrev=[{},{}];
function read(h){const m=h?[]:MAP,on=(s,k)=>m.some(q=>s.has(q[k])),I={x:on(keys,'r')-on(keys,'l'),z:on(keys,'d')-on(keys,'u'),run:on(keys,'run'),shoot:on(keys,'shoot'),pass:on(keys,'pass'),tap:{}};
  for(const k of['pass','shoot','trick','jurus'])I.tap[k]=on(tap,k);
  if(h===0){if(stick.id!==null){I.x=stick.x;I.z=stick.z;I.run=Math.hypot(stick.x,stick.z)>.93;}for(const k of tt)I.tap[k]=true;I.shoot||=td.has('shoot');I.pass||=td.has('pass');}
  let g=null;try{g=navigator.getGamepads?.()[h];}catch(e){}if(g){const b=i=>g.buttons[i]?.pressed,x=g.axes[0]||0,z=g.axes[1]||0;if(Math.hypot(x,z)>.2){I.x=x;I.z=z;}const P=padPrev[h],c={pass:b(0),shoot:b(1)||b(2),trick:b(3),jurus:b(5)};for(const k in c){if(c[k]&&!P[k])I.tap[k]=true;P[k]=c[k];}I.shoot||=c.shoot;I.pass||=c.pass;I.run||=b(7)||b(4);}
  return I;}

// ---------- events from the match ----------
let hot=0,hotC=['#fff','#f3be39'],heat=0,jurusP=null,jurusT=0,goalT=0,goalEv=null;
const CK=['#cc4533','#f3b640','#3f84a9','#ffffff','#478f63','#db6986'];
const onEv={
  go(){sfx.whistle(1);$('hud').classList.remove('off');},kickoff(){fx.clearTrail();marks=[];},
  kick(e){if(e.via){viaT=T+1.2;viaTeam=e.p.team;}const j=e.kind==='jurus';if(j){sfx.blast();sfx.whoosh();shake=Math.max(shake,.7);flash(.75);hot=1.5;hotC=defs[e.p.team].jc;slow(.55,.35);}else sfx.kick(e.kind==='pass'?.15:e.kind==='lob'?.35:.45+e.power*.5);
    if(['shoot','volley','salto','header','jurus'].includes(e.kind)){marks.push([M.T,'kick']);fx.puff(e.p.x,.06,e.p.z,{n:6,sp:1.6,s:.15});if(!j){hot=.55+e.power*.3;hotC=['#fff6d8','#ffd98a'];}if(e.kind==='salto'){say('SALTO!',.9);world.cheer=Math.max(world.cheer,.7);sfx.cheer(.6,1.6);}if(e.kind==='volley')say('VOLI!',.7);}},
  first(e){if(e.kind==='salto'||e.kind==='volley'){slow(.34,.34);sfx.whoosh();}},
  trick(e){sfx.whoosh();fx.puff(e.p.x,.05,e.p.z,{n:4,sp:1.2,s:.12});if(e.beat.length){const t=TRICKNAME[e.kind];say(t,.95,e.combo>1?`COMBO x${e.combo}`:e.beat.length>1?'Dua lawan sekaligus!':'');sfx.combo(e.combo);sfx.cheer(.45+Math.min(.4,e.combo*.1),1.5);world.cheer=Math.max(world.cheer,.45+e.combo*.12);slow(.5,.22);}},
  slide(e){sfx.slide();},tackle(e){sfx.thud();shake=Math.max(shake,.25);slow(.25,.07);say(pick(['SIKAT!','TEKEL BERSIH!','DISAPU!']),.7);fx.puff(e.o.x,.08,e.o.z,{n:9,sp:2.2,s:.18});sfx.ooh();},
  steal(e){sfx.touch();fx.puff(e.o.x,.05,e.o.z,{n:3,sp:1,s:.12});},miss(){sfx.thud();},control(e){sfx.touch();},bounce(e){sfx.bounce(e.v);fx.puff(M.ball.x,.04,M.ball.z,{n:2,sp:.7,s:.09});},
  wall(e){sfx.wall(e.v);if(T<viaT&&viaTeam===me){viaT=0;say('OPER TEMBOK!',.8);}if(e.v>6)fx.puff(M.ball.x,M.ball.y,M.ball.z,{n:4,sp:1.4,s:.11});},post(){sfx.post();sfx.ooh();shake=Math.max(shake,.35);say('KENA TIANG!',.9);slow(.35,.2);},block(){sfx.wall(9);},
  net(e){fx.net(e.s,e.z,e.y,e.v);sfx.net();marks.push([M.T,'net',e]);},dive(e){fx.puff(e.p.x,.05,e.p.z,{n:4,sp:1.2,s:.13});},
  save(e){sfx.kick(.35);if(e.p&&M.ball.kind!=='pass'){say(e.hold?pick(['DITANGKAP!','LENGKET!']):pick(['DITEPIS!','NYARIS!']),.8);sfx.ooh();world.cheer=Math.max(world.cheer,.4);}},blast(e){sfx.thud();fx.puff(e.p.x,.5,e.p.z,{n:8,sp:2.4,s:.18,c:hotC[1]});},
  ready(e){if(online?e.team===me:M.sel.some(p=>p&&p.team===e.team)){sfx.ready();say('JURUS SIAP!',.9,document.body.classList.contains('touch')?'Tekan JURUS saat bawa bola':'Tekan I saat bawa bola');}},
  jurus(e){jurusP=e.p;jurusT=1.25;slow(.42,.9);sfx.charge();say(defs[e.p.team].jurus,1.5,e.p.d.name+' “'+e.p.d.nick+'”');$('lines').classList.add('on');world.cheer=1;hotC=defs[e.p.team].jc;},
  goal(e){if(tr){M.wait=true;sfx.cheer(1,2);sfx.whistle(1);say('GOOOL!',1.2);world.cheer=1.2;fx.confetti(HL,1.6,0,50,CK,{vx:-3,up:3.4});return;}goalT=0;goalEv=e;mode='goal';M.wait=true;slow(.28,.55);sfx.cheer(1.2,4);sfx.whistle(1);world.cheer=1.6;shake=Math.max(shake,.5);const s=e.team?-1:1;fx.confetti(s*HL,1.6,0,60,CK,{vx:-s*3,up:3.4});fx.confetti(s*HL,2.5,-HW,40,CK,{up:3});
    say(e.own?'GOL?!':'GOOOL!',2.0,e.own?'Bunuh diri, aduh…':e.p.d.name+(e.assist?' · umpan '+e.assist.d.name:''),true);const b=$('s'+e.team);b.textContent=M.score[e.team];b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');marks.push([M.T,'goal']);
    M.cele=e.own?'jump':pick(['joget','flip','kneel','plane','joget']);},
  golden(){say('GOL EMAS',1.8,'Gol berikutnya menang');sfx.whistle(2);},ten(){sfx.ooh();crowdHeat(1);},
  end(){sfx.whistle(3);finish();}
};
function finish(){mode='end';phase=0;$('hud').classList.add('off');show('pause',false);show('wait',false);$('lines').classList.remove('on');const[a,b]=M.score,w=a>b?0:1,mine=w===me;let cupWin=false;if(inCup){cupResult(M.score);cupWin=cfg.cup.done===1;}cfg.played++;cfg.trained=1;persist();
  world.cheer=2.2;sfx.cheer(1.2,4);endInfo={w,cupWin};trophy.visible=inCup?cupWin:true;goat.visible=cupWin;if(cupWin)setTimeout(()=>sfx.goat(),1600);view.forEach(v=>{v.key='';});for(const r of rings)r.visible=false;nextRing.visible=false;fx.aim.visible=false;
  $('eT').textContent=cupWin?'JUARA! Kambingnya milikmu!':mine?pick(['Menang!','Kampung bangga!']):pick(['Kalah. Balas!','Belum rezeki']);$('eS').textContent=a+' – '+b;
  $('eX').innerHTML=[['Tembakan','shots'],['Trik berhasil','tricks'],['Rebutan bola','tackles'],['Penyelamatan','saves']].map(([l,k])=>`<div><b>${M.stats[0][k]}</b><span>${l}</span><b>${M.stats[1][k]}</b></div>`).join('');{const u=inCup?cfg.cup.won??-1:-1;$('eN').classList.toggle('hid',u<0);if(u>=0)$('eN').innerHTML=tee(TEAMS[u],20+u)+`<p><b>Tim baru: ${TEAMS[u].name}!</b>Sekarang bisa kamu pakai.</p>`;}$('again').textContent=online?'KE LOBI':inCup?'BAGAN CUP':'MAIN LAGI';setTimeout(()=>{if(mode==='end')show('end');},2300);music('menu');crowdHeat(.4);}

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
let lastHint=0;
function hud(dt){const s=Math.ceil(M.time),c=$('clock');c.textContent=tr?'LATIHAN':M.golden?'EMAS':(s/60|0)+':'+String(s%60).padStart(2,'0');c.classList.toggle('hot',M.golden||s<=10);
  for(const i of[0,1]){$('m'+i).style.transform=`scaleX(${M.meter[i]/100})`;$('m'+i).parentNode.classList.toggle('full',M.meter[i]>=100);}
  const play=M.state==='play'||M.state==='kickoff';let pw=-1;rings.forEach((r,q)=>{const h=online?q^me:q,p=M.sel[h],on=p&&play&&mode==='play'&&jurusT<=0,t=$('ptag'+q);r.visible=!!on;t.style.display=on?'block':'none';if(!on)return;r.position.set(p.x,.03,p.z);r.uniforms;r.material.uniforms.s.value=p.stam;const[x,y]=toScreen(p.x,2.32+Math.max(0,view[M.players.indexOf(p)].R[0]),p.z);t.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;if(t.textContent!==p.d.name)t.textContent=p.d.name;
    if(M.charge[h]>=0&&(!online||h===me)){pw=M.charge[h];const[a,b]=toScreen(p.x,0,p.z);$('pow').style.transform=`translate(${a}px,${b}px)`;$('pow').firstElementChild.style.transform=`scaleX(${pw})`;const I=lastIn[online?0:h],g=p.team?-HL:HL,k=M.players.find(q=>q.keeper&&q.team!==p.team),z=Math.abs(I.z)>.3?Math.sign(I.z)*(GW-.42):(k.z>p.z*.12?-1:1)*(GW-.55);fx.aim.position.set(g,.35+pw*1.25,z);fx.aim.rotation.y=Math.PI/2;fx.aim.scale.setScalar(1.25-.35*pw+.08*Math.sin(T*18));}});
  $('pow').style.display=pw>=0?'block':'none';fx.aim.visible=pw>=0;const n=M.next[me]&&M.ball.owner===M.sel[me]&&mode==='play'?M.next[me]:null;nextRing.visible=!!n;if(n){nextRing.position.set(n.x,.03,n.z);nextRing.material.uniforms.t.value=T;}
  coachLine(dt);pads();goalTag();}

// ---------- guidance on the pitch ----------
const KN={pass:['J',',','oper'],shoot:['K','.','tembak'],trick:['L','/','trik'],jurus:['I','Enter','jurus']};
const keyOf=(k,l)=>isTouch()?tbn(KN[k][2],l):kb(KN[k][0]);
// The control panel mirrors the keyboard: I sits above J K L, WASD on the left. Same colours as the phone buttons.
// my keeper holds the ball and I choose who gets it
const esc=s=>String(s).replace(/[<&]/g,'');
const myGK=()=>{const o=M.ball.owner;return o&&o.keeper&&o.team===me&&!M.train&&M.state==='play'?o:null;};
const ACT3={gk:{pass:['LEMPAR','ke yang dipilih'],shoot:['LAMBUNG','bola tinggi'],trick:['TRIK','']},atk:{pass:['OPER','tahan = lambung'],shoot:['TEMBAK','tahan = keras'],trick:['TRIK','lewati lawan']},def:{pass:['GANTI','pemain lain'],shoot:['TEKEL','sapu bolanya'],trick:['REBUT','dari dekat']},free:{pass:['OPER','langsung'],shoot:['TEMBAK','langsung'],trick:['TRIK','']}};
let low0=false,padSig='',sug='',padEl=null;
function pads(){const o=M.ball.owner,t=isTouch(),st=myGK()?'gk':!o?'free':o.team===me?'atk':'def',full=M.meter[me]>=100,on=(mode==='play'||mode==='goal')&&!cfg.tips;$('pad').classList.toggle('on',!t&&on);$('wasd').classList.toggle('on',!t&&on);document.body.classList.toggle('tips',on);
  const sig=st+full+sug+t+on;if(sig!==padSig){padSig=sig;for(const b of document.querySelectorAll('[data-act]')){const k=b.dataset.act,a=k==='jurus'?['JURUS',full?'siap!':'isi dulu']:ACT3[st][k];b.querySelector('b').textContent=a[0];b.querySelector('small').textContent=a[1];b.classList.toggle('sug',sug===k);b.classList.toggle('off',st==='gk'&&k==='trick');if(k==='jurus')b.classList.toggle('on',full);}}
  {const p=M.sel[me],s=p?p.stam:1,low=s<.05||low0&&s<.22;low0=low;for(const i of['runK','stick']){$(i).style.setProperty('--s',(s*100).toFixed(0)+'%');$(i).classList.toggle('low',s<.3);}const r=low?'HABIS':'LARI',g=st==='gk'?'PILIH':'GERAK',l=st==='gk'?'geser = pilih teman':low?'tenaga habis, lepas dulu':'GERAK · mentok = lari';if($('runL').textContent!==r)$('runL').textContent=r;if($('movL').textContent!==g)$('movL').textContent=g;if($('stL').textContent!==l)$('stL').textContent=l;}
  for(const b of document.querySelectorAll('.jurus[data-act]'))b.style.setProperty('--m',M.meter[me]+'%');
  if(!t&&on){for(const b of document.querySelectorAll('#pad [data-c],#wasd [data-c]'))b.classList.toggle('dn',b.dataset.c.split(' ').some(c=>keys.has(c)));
    // step aside when the play is underneath
    const p=M.sel[me],hit=(q,el)=>{if(!q)return false;const[x,y]=toScreen(q.x,.6,q.z),r=el.getBoundingClientRect();return x>r.left-40&&x<r.right+40&&y>r.top-50;};for(const i of['pad','wasd'])$(i).classList.toggle('thin',hit(p,$(i))||hit(M.ball,$(i)));}}
// what to press right now, shown at the player's head
const CUE={gk:['pass','',''],jurus:['jurus','Jurus!','tembakan maut'],shoot:['shoot','Tembak!','tahan, lalu lepas'],let:['shoot','Lepas!',''],trick:['trick','Trik!','lewati dia'],pass:['pass','Oper!','kamu dikepung'],lob:['shoot','Tembak!','jadi salto'],steal:['trick','Rebut!',''],slide:['shoot','Tekel!',''],swap:['pass','Ganti pemain','yang lebih dekat'],chase:['','Kejar bolanya!','']};
let gkQ=null,cue='',cueN='',cueT=0,cueTeam=9;
function wantCue(p){if(myGK())return'gk';const o=M.ball.owner,s=me?-1:1,B=M.ball;if(o===p){const dx=s*HL-p.x,d=Math.hypot(dx,p.z*.7),foes=M.players.filter(q=>q.team!==me&&!q.keeper&&!(q.act&&(q.act.n==='fall'||q.act.n==='stumble'))&&Math.hypot(q.x-p.x,q.z-p.z)<2.4);
    if(M.charge[me]>=0)return M.charge[me]>.38?'let':'shoot';if(p.act&&p.act.n!=='pass')return'';if(M.meter[me]>=100&&d<12.5)return'jurus';if(foes.some(q=>(q.x-p.x)*s>.1)&&d>4)return'trick';if(d<8.5)return'shoot';if(foes.length>1)return'pass';return'';}
  if(o&&o.team===me)return'';if(!o)return B.y>1.1&&Math.hypot(B.x-p.x,B.z-p.z)<5&&Math.abs(s*HL-p.x)<9&&B.last&&B.last.team===me?'lob':Math.hypot(B.x-p.x,B.z-p.z)>2?'chase':'';
  if(o.keeper)return'';const n=Math.hypot(o.x-p.x,o.z-p.z);if(p.act)return'';if(n<1.9)return'steal';if(n<3.3)return'slide';return n>7&&M.players.some(q=>q.team===me&&!q.keeper&&q!==p&&Math.hypot(o.x-q.x,o.z-q.z)<n-2.5)?'swap':'chase';}
function coachLine(dt){const h=$('cue'),p=M.sel[me];if(tr||cfg.tips||M.state!=='play'||mode!=='play'||!p||jurusT>0){h.className='';sug=tr?(STEPS[tr.i].a||''):'';cue='';return;}
  const o=M.ball.owner,side=o?o.team:9,w=wantCue(p);if(w!==cueN){cueN=w;cueT=0;}cueT+=dt;if(w!==cue&&(side!==cueTeam||cueT>.14||w==='let'||w==='gk'||cue==='gk')){cue=w;cueTeam=side;gkQ=null;if(cue&&cue!=='gk'){const[k,t,d]=CUE[cue];h.innerHTML=(k?(isTouch()?'':`<kbd>${KN[k][0]}</kbd>`):'')+`<b>${t}</b>`+(d&&cfg.played<6?`<small>${d}</small>`:'');h.className='on c-'+(k||'none');}else if(!cue)h.className='';}
  if(cue==='gk'){const k=myGK();if(k){if(gkQ!==p){gkQ=p;h.innerHTML=(isTouch()?'':`<kbd>${KN.pass[0]}</kbd>`)+`<b>Lempar ke ${esc(p.d.name)}</b><small>${isTouch()?'geser stik':'W S'} = ganti</small><i></i>`;h.className='on c-pass gk';}h.lastElementChild.style.transform=`scaleX(${clamp(1-k.hold/M.GK,0,1)})`;}}
  sug=cue&&CUE[cue][0]||'';$('ptag0').style.visibility=cue?'hidden':'';if(cue){const v=view[M.players.indexOf(p)],[x,y]=toScreen(p.x,2.35+Math.max(0,v.R[0]),p.z);h.style.transform=`translate(${clamp(x,90,innerWidth-90)}px,${Math.max(y,112)}px) translate(-50%,-100%)`;}}
let gT=0;
function goalTag(){const g=$('gtag'),on=(mode==='play')&&(tr?tr.goal:gT>0);if(M.state==='kickoff')gT=6;else gT-=.016;g.style.display=on?'block':'none';if(!on)return;const s=me?-1:1;let[x,y,ok]=toScreen(s*HL,2.7,0);const w=innerWidth,X=clamp(x,92,w-92),off=Math.abs(X-x)>4;g.textContent=off?(s>0?'Gawang lawan ➜':'⬅ Gawang lawan'):'Gawang lawan ⬇';g.style.transform=`translate(${X}px,${clamp(y,96,innerHeight-120)}px) translate(-50%,-100%)`;}

// ---------- training: one skill at a time, on the real pitch ----------
let tr=null,mark=null;
const put=(i,x,z,a)=>Object.assign(M.players[i],{x,z,a,vx:0,vz:0,act:null,cd:0,buf:null,stam:1,boost:0,seen:0,ph:-1}),R90=Math.PI/2;
const park=()=>{put(1,-9,-6,R90);put(2,-9,6,R90);put(3,-HL+.7,0,R90);put(4,-4,-7.6,0);put(5,-6,-7.6,0);put(6,-8,-7.6,0);put(7,HL-.7,0,-R90);};
const STEPS=[
  {t:'Gerak',k:()=>isTouch()?tbn('mstik','STIK'):kb('W','A','S','D'),p:()=>isTouch()?'Geser stik di kiri layar. Jalan ke panah merah.':'Jalan ke panah merah.',set(){put(0,-6,0,R90);M.give(M.players[0]);mark.position.set(-1.5,.04,2);},tick:()=>Math.hypot(M.players[0].x+1.5,M.players[0].z-2)<.95,mark:1},
  {t:'Lari',k:()=>isTouch()?tbn('mstik','STIK'):kb('Shift'),p:()=>isTouch()?'Dorong stik sampai mentok untuk lari ke panah merah.':'Tahan Shift sambil bergerak ke panah merah.',set(){put(0,-5,2,R90);M.give(M.players[0]);mark.position.set(5,.04,-2);tr.ran=0;},tick:()=>{const p=M.players[0];if(p.run)tr.ran++;return Math.hypot(p.x-5,p.z+2)<1&&tr.ran>12;},mark:1},
  {t:'Oper',k:()=>keyOf('pass','OPER'),a:'pass',p:()=>'Hadapkan pemain ke teman bertanda panah, lalu tekan.',set(){put(0,-3,2,R90);put(1,3,-1.5,-R90);M.give(M.players[0]);mark.position.set(3,.04,-1.5);},ev:e=>e.t==='control'&&e.p===M.players[1],bad:e=>e.t==='kick'&&e.p.i!==0?0:0,redo:4,mark:1},
  {t:'Tembak',k:()=>keyOf('shoot','TEMBAK'),a:'shoot',p:()=>'Tahan sebentar, lalu lepas. Masukkan ke gawang!',set(){put(0,7.5,1,R90);put(7,HL-.7,-5,-R90);M.give(M.players[0]);},ev:e=>e.t==='goal',redo:2.6,goal:1},
  {t:'Trik',k:()=>keyOf('trick','TRIK'),a:'trick',p:()=>'Dekati lawan di depanmu, lalu tekan untuk melewatinya.',set(){put(0,-1,0,R90);put(4,2.2,0,-R90);M.give(M.players[0]);},ev:e=>e.t==='trick'&&e.beat.length>0,redo:3},
  {t:'Rebut bola',k:()=>keyOf('trick','REBUT'),a:'trick',p:()=>'Lawan memegang bola. Dekati, lalu rebut.',set(){put(0,-3,1,R90);put(4,2,0,-R90);M.give(M.players[4]);},ev:e=>e.t==='steal'||e.t==='tackle',bot:p=>p.i===0&&p.team===1?[Math.sin(M.T*.9)*.35,Math.cos(M.T*.9)*.35,false]:null},
  {t:'Salto',k:()=>keyOf('pass','OPER')+keyOf('shoot','TEMBAK'),a:'pass',p:()=>`Tahan ${isTouch()?'OPER':'J'} untuk umpan lambung ke teman, lalu tekan ${isTouch()?'TEMBAK':'K'} sebelum bola turun.`,set(){put(0,4.5,4,1.9);put(1,10,-.8,2);put(7,HL-.7,-5,-R90);M.give(M.players[0]);},ev:e=>e.t==='first',redo:3.4,goal:1},
  {t:'Jurus',k:()=>keyOf('jurus','JURUS'),a:'jurus',p:()=>'Meter penuh! Meter terisi dari trik dan rebutan. Tekan sekarang.',set(){put(0,5,0,R90);M.give(M.players[0]);M.meter[0]=100;},ev:e=>e.t==='kick'&&e.kind==='jurus',goal:1,hold:2},
];
function training(){initAudio();if(!worlds[0]){toMap(0).then(training);return;}if(mapNow!==0)useMap(0);begin(1,false,null,0);show('vs',false);mode='play';phase=0;cut=true;$('hud').classList.remove('off');M.state='play';M.ev.length=0;view.forEach(v=>v.key='');M.time=0;tr={i:0,ok:0,idle:0};M.train=p=>tr&&STEPS[tr.i].bot?.(p);show('coach');step0();}
function step0(){const s=STEPS[tr.i];tr.ok=0;tr.idle=0;tr.goal=s.goal;M.state='play';M.wait=false;Object.assign(M.ball,{mag:null,target:null,fire:0,curl:0,vx:0,vy:0,vz:0,kind:'',y:.21});M.charge[0]=-1;M.meter=[0,0];hot=0;fx.clearTrail();park();s.set();M.sel[0]=M.players[0];mark.visible=!!s.mark;mode='play';
  $('coN').textContent=`Latihan ${tr.i+1} dari ${STEPS.length}`;$('coK').innerHTML=s.k();$('coT').textContent=s.t;$('coP').textContent=s.p();}
function trainTick(rd,E){const s=STEPS[tr.i];mark.userData.c.position.y=(tr.i===2?2.0:1.1)+.18*Math.sin(T*6);mark.material.uniforms.t.value=T;if(tr.ok>0){tr.ok-=rd;if(tr.ok<=0){tr.i++;if(tr.i>=STEPS.length){trainDone();return;}step0();}return;}
  if(s.tick&&s.tick()||s.ev&&E.some(e=>s.ev(e))){tr.ok=(s.hold||0)+1.25;mark.visible=false;if(!s.hold)say(pick(['BAGUS!','MANTAP!','JOS!']),1);sfx.combo(2);sfx.cheer(.5,1.2);world.cheer=.8;return;}
  // lost the ball or missed: put everything back and try again
  const B=M.ball,mine=B.owner&&B.owner.team===0,want=s.bot?B.owner&&B.owner.team===1:B.owner&&(B.owner===M.players[0]);tr.idle=want?0:tr.idle+rd;if(M.state!=='play')tr.idle+=rd;if(tr.idle>(s.redo||3)){step0();$('coP').textContent='Coba lagi. '+s.p();}}
function trainDone(){cfg.trained=1;persist();tr=null;toMenu();$('fTitle')&&0;say('SIAP MAIN!',1.6);sfx.cheer(1,2);$('start').focus?.();}
$('coSkip').onclick=()=>{if(!tr)return;sfx.ui();tr.i++;if(tr.i>=STEPS.length)trainDone();else step0();};$('coEnd').onclick=()=>{sfx.ui();cfg.trained=1;persist();toMenu();};

// ---------- cameras ----------
const pos=new THREE.Vector3(0,14,24),look=new THREE.Vector3(),wp=new THREE.Vector3(),wl=new THREE.Vector3();let fov=28,cut=false,repCam=0,lead=0;
function camera(dt,rd){let k=4,f=28;dof=.5;
  if(mode==='menu'){f=30;const a=cam.aspect,d=clamp(9.6*1.78/a,8.2,13);wp.set(2.5+Math.sin(T*.22)*.5,1.75+Math.sin(T*.17)*.12,4.6+d);const sm=innerHeight<480;wl.set(2.9,sm?.80:1.12,0);if(sm)wp.z+=1.3;const side=Math.min(330,innerWidth*.29)/innerWidth*d*Math.tan(f*Math.PI/360)*a;wp.x+=side;wl.x+=side;dof=.35;k=3;}
  else if(mode==='intro'){const t=phase,a=t<1.75;f=30;const u=a?t/1.75:(t-1.75)/1.75;wp.set((a?-4.6:4.6)+lerp(-1.1,1.1,u),1.25,8.6);wl.set((a?-4.6:4.6)+lerp(-.5,.5,u),1.12,2.0);k=a&&t<.1||!a&&t<1.85?60:9;dof=.45;}
  else if(mode==='replay'){const b=fx.ball.position,s=goalEv.team?-1:1;f=33;dof=.8;k=9;if(repCam===0){wp.set(s*(HL+3.1),1.35,b.z*.25+1.1);wl.set(b.x*.8+s*2.2,.95,b.z*.8);}else if(repCam===1){wp.set(b.x-s*4.6,1.55,b.z+4.4);wl.set(b.x+s*1.6,.9+b.y*.35,b.z);f=36;}else{wp.set(s*(HL-6.5),1.3,HW-.4);wl.set(b.x,.9+b.y*.4,b.z);f=30;k=11;}}
  else if(mode==='end'){const a=.35+Math.sin(T*.18)*.28;f=30;wp.set(Math.sin(a)*8.6+2.2,1.9,1.4+Math.cos(a)*8.8);wl.set(3.7,1.25,.6);k=2.2;dof=.4;}
  else if(mode==='goal'&&goalT>.65&&M.scorer){const p=M.scorer;f=30;wp.set(p.x+1.6+Math.sin(T*.5)*.8,2.5,p.z+6.4);wl.set(p.x,1.15,p.z);k=5;}
  else if(jurusT>0&&jurusP){const p=jurusP,s=p.team?-1:1,B=M.ball;f=34;if(jurusP.act){wp.set(p.x-s*3.6,1.15,p.z+2.7);wl.set(p.x+s*1.2,1.05,p.z);k=10;}else{wp.set(B.x-s*5.4,2.6,B.z*.7+4.4);wl.set(B.x+s*2,.9,B.z);k=8;}dof=.8;}
  else{const B=M.ball,asp=cam.aspect,W=clamp(9.9*asp,16.5,20.5),d=W/(2*Math.tan(f*Math.PI/360)*asp),v=B.owner?B.owner.vx:B.vx*.35;lead+=(clamp(v*.32,-2.2,2.2)-lead)*Math.min(1,dt*2);const lim=Math.max(0,HL+2.0-W/2);const x=clamp(B.x*.88+lead,-lim,lim),z=clamp(B.z*.42,-3.2,3)-(mapNow?2.35:1.0),p=mapNow?.42:.53;wl.set(x,.3,z);wp.set(x*.97,.3+d*Math.sin(p),z+d*Math.cos(p));k=3.6;}
  if(cut){pos.copy(wp);look.copy(wl);fov=f;cut=false;}const a=1-Math.exp(-k*rd);pos.lerp(wp,a);look.lerp(wl,1-Math.exp(-k*1.25*rd));fov+=(f-fov)*a;cam.position.copy(pos);
  if(shake>0){shake=Math.max(0,shake-rd*1.7);const q=shake*shake*.45;cam.position.x+=(Math.random()-.5)*q;cam.position.y+=(Math.random()-.5)*q;}if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;}cam.updateProjectionMatrix();cam.lookAt(look);}

// ---------- replay ----------
let rt=0,r0=0,r1=0,mi=0;
function startReplay(){const g=marks.filter(m=>m[1]==='goal').pop();const kicks=marks.filter(m=>m[1]==='kick'&&m[0]<=g[0]);const ks=kicks.length?kicks[kicks.length-1][0]:g[0]-1;r0=Math.max(BUF[0][0]+.05,Math.min(ks-1.15,g[0]-1.5));r1=g[0]+.42;rt=r0;mode='replay';repCam=pick([0,1,2]);cut=true;mi=0;$('hud').classList.add('off');show('rep');flash(.6);sayT=0;$('say').classList.remove('on');fx.clearTrail();for(const r of rings)r.visible=false;nextRing.visible=false;$('ptag0').style.display=$('ptag1').style.display='none';}
function endReplay(){if(online?.host)net.send({k:'er'});show('rep',false);mode='play';M.wait=false;M.st=0;cut=true;flash(.6);BUF.length=0;$('hud').classList.remove('off');$('lines').classList.remove('on');}
function stepReplay(dt){const near=marks.some(m=>m[1]==='kick'&&Math.abs(rt-m[0]-.02)<.16)||rt>r1-.55;const p=rt;rt+=dt*(near?.30:.78);const h=playback(rt);fx.power(rt>marks.find(m=>m[1]==='kick')?.[0]?.8:0,hotC[0],hotC[1],h?2.4:1.3);for(const m of marks)if(m[0]>p&&m[0]<=rt){if(m[1]==='net'){const e=m[2];fx.net(e.s,e.z,e.y,e.v);sfx.net();}if(m[1]==='kick')sfx.kick(.8);}if(rt>=r1)endReplay();}

// ---------- online: the host runs the match, the guest shows it slightly late and smoothly ----------
const ACTS=['pass','shoot','volley','salto','header','slide','steal','stumble','fall','dive','jumpsave','throw','spin','elastico','nutmeg','sombrero','drag'],STATES=['kickoff','play','goal','end'],KEYS=['pass','shoot','trick','jurus'];
const pn=()=>performance.now(),r2=v=>Math.round(v*100),wrap=a=>((a+Math.PI)%6.28318530718+6.28318530718)%6.28318530718-Math.PI;
let SN=[],EQ=[],offs=[],clock=0,delay=60,simT=0,sendT=0,inT=0,cnt=[0,0,0,0],seen=null,rin={x:0,z:0,run:false,shoot:false,pass:false,tap:{}},ox=0,oz=0,lvx=0,lvz=0,stall=0,gameRx=0;
function resetNet(){SN=[];EQ=[];offs=[];clock=0;delay=60;simT=0;sendT=inT=0;cnt=[0,0,0,0];seen=null;rin={x:0,z:0,run:false,shoot:false,pass:false,tap:{}};ox=oz=lvx=lvz=0;stall=0;}
const idx=p=>p?M.players.indexOf(p):-1,pl=i=>Number.isInteger(i)&&i>=0&&i<8?M.players[i]:null;
function sendSnap(rd){sendT+=rd;if(sendT<1/net.rate-.004)return;sendT=0;const B=M.ball;net.quick({k:'s',w:Math.round(pn()),T:+M.T.toFixed(3),S:STATES.indexOf(M.state),tm:+M.time.toFixed(2),g:M.golden?1:0,sc:M.score,m:M.meter.map(Math.round),
  B:[r2(B.x),r2(B.y),r2(B.z),r2(B.vx),r2(B.vz),idx(B.owner),r2(B.fire)],L:M.sel.map(idx),X:M.next.map(idx),C:M.charge.map(r2),H:B.owner?.keeper?r2(B.owner.hold):0,R:idx(M.scorer),D:M.conceded??-1,
  P:M.players.map(p=>{const a=p.act;return[r2(p.x),r2(p.z),r2(p.vx),r2(p.vz),Math.round(wrap(p.a)*1000),r2(p.bank),r2(p.stam),p.run?1:0,a?ACTS.indexOf(a.n):-1,...(a?[Math.round(a.t*1000),Math.round(a.dur*1000),a.d.dir||0,r2(a.d.h??.6)]:[])];})});}
function sendEvents(E){if(!E.length)return;const w=Math.round(pn());net.send({k:'e',w,E:E.map(e=>{const o={};for(const k in e){const v=e[k];o[k]=k==='p'||k==='o'||k==='assist'?idx(v):k==='beat'?v.map(idx):typeof v==='number'?+v.toFixed(2):v;}if(e.t==='goal'||e.t==='end'){o.sc=M.score;o.stats=M.stats;o.con=M.conceded;}return o;})});}
function dueEvents(){const t=clock,out=[];while(EQ.length&&EQ[0].w<=t+8){for(const e of EQ.shift().E){if(!e||!onEv[e.t])continue;const o={...e,p:pl(e.p),o:pl(e.o),assist:pl(e.assist),beat:Array.isArray(e.beat)?e.beat.map(pl).filter(Boolean):[]};if(e.t==='goal'||e.t==='end'){if(Array.isArray(e.sc))M.score=e.sc.slice(0,2).map(Number);if(Array.isArray(e.stats))M.stats=e.stats.map(q=>({shots:+q.shots||0,tricks:+q.tricks||0,tackles:+q.tackles||0,saves:+q.saves||0}));if(e.con===0||e.con===1)M.conceded=e.con;if(e.t==='goal')M.scorer=o.p;if(e.t==='end')M.state='end';}
    if(['kick','first','trick','slide','steal','dive','blast','jurus','goal'].includes(e.t)&&!o.p||['tackle','steal'].includes(e.t)&&!o.o)continue;out.push(o);}}return out;}
function sendInput(I,rd){KEYS.forEach((k,i)=>{if(I.tap[k])cnt[i]++;});inT+=rd;const urgent=KEYS.some(k=>I.tap[k]);if(inT<1/net.rate-.004&&!urgent)return;inT=0;net.quick({k:'i',x:r2(I.x),z:r2(I.z),b:(I.run?1:0)|(I.shoot?2:0)|(I.pass?4:0),n:cnt});}
function gotInput(m){gameRx=pn();const n=v=>clamp(+v||0,-100,100)/100;rin.x=n(m.x);rin.z=n(m.z);rin.run=!!(m.b&1);rin.shoot=!!(m.b&2);rin.pass=!!(m.b&4);if(!Array.isArray(m.n))return;if(!seen)seen=[0,0,0,0];KEYS.forEach((k,i)=>{if(m.n[i]>seen[i]){seen[i]=m.n[i];rin.tap[k]=true;}});}
function remoteIn(){const I={...rin,tap:rin.tap};if(pn()-gameRx>600)I.x=I.z=0;rin.tap={};return I;}
function gotSnap(m){if(!Array.isArray(m.P)||m.P.length!==8||!Array.isArray(m.B)||SN.length&&m.w<=SN[SN.length-1].w)return;gameRx=pn();SN.push(m);if(SN.length>60)SN.shift();offs.push(pn()-m.w);if(offs.length>90)offs.shift();const s=[...offs].sort((a,b)=>a-b),jit=s[Math.floor(s.length*.93)]-s[0];delay+=(clamp(1000/net.rate*1.25+jit,42,260)-delay)*.08;}
// write the interpolated state into M, returns how much match time passed
function mirror(rd,I){if(!SN.length)return 0;const off=Math.min(...offs),want=pn()-off-delay;if(!clock||Math.abs(want-clock)>400)clock=want;else clock+=rd*1000*clamp(1+(want-clock)*.004,.85,1.18);
  while(SN.length>2&&SN[1].w<=clock)SN.shift();const a=SN[0],b=SN[1]||a,k=b===a?0:clamp((clock-a.w)/(b.w-a.w),0,1),ex=b===a||clock>b.w?clamp((clock-b.w)/1000,0,.12):0,L=(x,y)=>x+(y-x)*k;
  const t=L(a.T,b.T)+(b.T>a.T||b===a&&a.S===1?ex:0),dt=clamp(t-simT,0,.06);simT=Math.max(t,simT);M.T=simT;const q=k<1?a:b;M.state=STATES[q.S]||'play';M.time=+q.tm||0;M.golden=!!q.g;if(q.S!==2&&Array.isArray(q.sc))M.score=[+q.sc[0]||0,+q.sc[1]||0];M.meter=[clamp(+q.m[0]||0,0,100),clamp(+q.m[1]||0,0,100)];M.sel=[pl(q.L[0]),pl(q.L[1])];M.next=[pl(q.X[0]),pl(q.X[1])];M.charge=q.C.map(v=>v/100);if(q.S===2){M.scorer=pl(q.R)||M.scorer;if(q.D===0||q.D===1)M.conceded=q.D;}
  M.players.forEach((p,i)=>{const A=a.P[i],Z=b.P[i],far=Math.hypot(A[0]-Z[0],A[1]-Z[1])>250,f=(x)=>(far?(k<.5?A[x]:Z[x]):L(A[x],Z[x]))/100;p.vx=f(2);p.vz=f(3);p.x=f(0)+p.vx*ex;p.z=f(1)+p.vz*ex;p.a=A[4]/1000+wrap(Z[4]/1000-A[4]/1000)*k;p.bank=f(5);p.stam=f(6);const c=k<1?A:Z,cT=k<1?a.T:b.T;p.run=!!c[7];p.act=c[8]>=0&&ACTS[c[8]]?{n:ACTS[c[8]],t:c[9]/1000+Math.max(0,simT-cT),dur:c[10]/1000||.5,d:{dir:c[11],h:c[12]/100}}:null;if(p.act&&p.act.t>p.act.dur)p.act.t=p.act.dur;});
  const B=M.ball,A=a.B,Z=b.B,far=Math.hypot(A[0]-Z[0],A[2]-Z[2])>450,f=x=>(far?(k<.5?A[x]:Z[x]):L(A[x],Z[x]))/100;B.vx=f(3);B.vz=f(4);B.x=f(0)+B.vx*ex;B.y=f(1);B.z=f(2)+B.vz*ex;B.owner=pl(k<1?A[5]:Z[5]);B.fire=(k<1?A[6]:Z[6])/100;if(B.owner)B.owner.hold=(+q.H||0)/100;
  // lead my own player by the connection delay so the stick feels immediate
  const p=M.sel[me];if(p&&M.state==='play'&&!p.act&&!p.keeper&&!myGK()){const lagS=clamp((net.rtt+delay)/1000,.03,.22),m=Math.max(1,Math.hypot(I.x,I.z)),top=(4.1+p.d.spd*.2)*(I.run&&p.stam>.05?1.36:1)*(B.owner===p?.93:1),e=Math.min(1,rd*9.5);lvx+=(I.x/m*top-lvx)*e;lvz+=(I.z/m*top-lvz)*e;const still=Math.hypot(I.x,I.z)<.15&&B.owner!==p,tx=still?0:(lvx-p.vx)*lagS,tz=still?0:(lvz-p.vz)*lagS,g=Math.min(1,rd*14);ox+=(clamp(tx,-.9,.9)-ox)*g;oz+=(clamp(tz,-.9,.9)-oz)*g;}
  else{const g=Math.min(1,rd*9);ox-=ox*g;oz-=oz*g;lvx=p?p.vx:0;lvz=p?p.vz:0;}
  if(p){p.x=clamp(p.x+ox,-HL+.35,HL-.35);p.z=clamp(p.z+oz,-HW+.35,HW-.35);if(B.owner===p){B.x+=ox;B.z+=oz;}}return dt;}
// connection watch: false = hold this frame
function netTick(rd){if(mode==='end'||mode==='menu')return true;const live=mode==='play'||mode==='goal';if(!live)gameRx=pn();const q=(pn()-(live?Math.min(net.rx,gameRx):net.rx))/1000;if(q<(live?2:5)){if(stall){stall=0;show('wait',false);}return true;}
  if(!stall){stall=1;show('wait');}$('waitT').textContent=online.host?'Menunggu teman tersambung lagi…':'Sambungan ke teman tersendat…';
  if(q>25){show('wait',false);if(online.host)toBot('Teman terputus');else{toMenu();notice('Sambungan ke temanmu terputus.');}}return false;}
function toBot(why){stall=0;online=null;net.leave();const h=M.humans;h.length=1;M.sel.length=1;M.next.length=1;M.charge.length=1;if(mode==='play'||mode==='goal')say(why.toUpperCase()+'!',1.6,'Diganti bot, lanjut main');}

// ---------- lobby ----------
let theirReady=null,theirs=null,theirName='',lob='',busy='',secret=!!cfg.secret;const myName=()=>cleanName(cfg.name)||'Pemain';
function notice(t){lob=t;drawLobby();show('lobby');}
function drawLobby(){const up=net.up,st=!net.code?'list':up?'room':net.host?'host':'join';for(const k of['list','host','room','join'])show('lb-'+k,k===st);$('lbNote').textContent=lob;$('lbNote').classList.toggle('hid',!lob);$('lbX').textContent=st==='list'?'Kembali':st==='room'?'Keluar room':'Batal';
  if(st==='list'){$('lbT').textContent='Main online';const h=list.rooms.length?list.rooms.map(r=>`<button class="rm" data-c="${r.c}"${busy?' disabled':''}><i style="background:${TEAMS[r.t].ui||TEAMS[r.t].shirt}"></i><span><b>${r.n}</b><small>${TEAMS[r.t].name} · ${SLAB[r.s]} · ${MLAB[r.m]}</small></span><em>${busy===r.c?'MASUK…':'MASUK'}</em></button>`).join(''):`<p>${list.state==='ok'?'<b>Belum ada yang menunggu.</b><br>Buat room, nanti temanmu langsung melihatnya di sini.':list.state==='err'?'<b>Tidak bisa tersambung.</b><br>Cek internetmu, lalu buka lagi.':'Mencari room…'}</p>`;if($('lbRooms').dataset.h!==h){$('lbRooms').dataset.h=h;$('lbRooms').innerHTML=h;}}
  if(st==='host'){$('lbT').textContent='Menunggu lawan…';$('lbSee').innerHTML=secret?'Room ini disembunyikan. Hanya yang punya undangan bisa masuk.':`Temanmu tinggal buka <b>MAIN ONLINE</b> di HP-nya, lalu pilih room <b>${myName()}</b>.`;$('lbHide').textContent=secret?'🔒 Disembunyikan':'👁️ Tampil di daftar';}
  if(st==='join')$('lbT').textContent='Masuk room…';
  if(st==='room'){$('lbT').textContent='Siap tanding';const t=TEAMS[cfg.team],o=TEAMS[theirs];$('lbMeN').textContent=myName()+' (kamu)';$('lbYouN').textContent=theirName||'Teman';$('lbMe').textContent=t.name;$('lbMe').style.background=t.ui||t.shirt;$('lbYou').textContent=o?o.name:'…';$('lbYou').style.background=o?o.ui||o.shirt:'#8a7a6a';const ok=o&&theirs!==cfg.team&&net.settled&&worlds[1]&&theirReady!==0;
    $('lbGo').classList.toggle('hid',!net.host);$('lbGo').disabled=!ok;$('lbGo').textContent=ok?'MULAI':net.settled&&o&&theirs!==cfg.team?'MENYIAPKAN LAPANGAN…':'MENYAMBUNG…';$('lbWait').classList.toggle('hid',net.host);$('lbWait').textContent=`Menunggu ${theirName||'temanmu'} menekan MULAI`;$('lbSet').classList.toggle('hid',!net.host);$('lbSecs').textContent=SLAB[cfg.secs];$('lbTime').textContent=TLAB[cfg.time];$('lbTime').classList.toggle('hid',cfg.map===1);$('lbMap').textContent=MLAB[cfg.map];
    $('lbPing').textContent=net.direct?`Tersambung langsung${net.rtt?' · '+Math.round(net.rtt)+' ms':''}`:net.settled?'Tersambung lewat server (gerakan bisa sedikit tertunda)':'Mencari jalur tercepat…';}}
// stay on the list while in the menu; my room shows only while it waits for someone
function listTick(){const want=mode==='menu'&&(!document.hidden||net.host&&net.code);if(want&&(list.state==='off'||list.state==='err'&&!$('lobby').classList.contains('hid')&&(listRetry=(listRetry+1)%8)===0)){if(list.state==='err')list.off();list.on();}
  if(!want&&list.state!=='off')list.off();if(list.state!=='off')list.offer(net.host&&net.code&&!net.up&&!secret&&mode==='menu'?{c:net.code,n:myName(),t:cfg.team,s:cfg.secs,m:cfg.map,at:roomAt}:null);
  const n=list.rooms.length,b=$('onN'),h=n?n+' room menunggu':'';if(b.textContent!==h){b.textContent=h;$('onD').classList.toggle('hid',!!n);}}
let listRetry=0,roomAt=0;list.onchange=()=>{listTick();if(!$('lobby').classList.contains('hid')&&!net.code)drawLobby();};
const tell=()=>net.up&&net.send({k:'team',t:cfg.team,n:myName(),r:worlds[1]?1:0});
setInterval(()=>{listTick();if(!$('lobby').classList.contains('hid')&&net.up)drawLobby();},700);
net.onstate=s=>{if(s==='up'){lob='';busy='';theirs=null;theirReady=null;if(!worlds[1])makeMap(1).then(()=>{tell();drawLobby();});theirName='';clearTimeout(joinT);tell();sfx.ready();}
  if(s==='full'){net.leave();busy='';notice('Room itu sudah terisi. Pilih yang lain.');return;}
  if(s==='bye'||s==='lost'){theirs=null;if(net.host&&!online){lob='Temanmu keluar. Menunggu lawan lagi.';roomAt=Date.now();}if(online&&mode!=='end'){if(online.host){if(s==='bye')toBot('Teman keluar');}else if(s==='bye'){toMenu();notice('Temanmu keluar dari pertandingan.');}return;}
    if(online&&mode==='end'){return;}if(!net.host&&s==='bye'){net.leave();if(!$('lobby').classList.contains('hid'))notice('Temanmu keluar dari room.');return;}}
  if(!$('lobby').classList.contains('hid'))drawLobby();};
net.onmsg=m=>{if(m.k==='team'){const t=m.t|0;if(t>=0&&t<8){const first=theirs===null;theirs=t;theirReady=m.r===undefined?null:m.r|0;theirName=cleanName(m.n);if(!net.host&&t===cfg.team)cyc('team',8)();if(first||!net.host&&t===cfg.team)tell();else if(!net.host&&lastTold!==cfg.team)tell();lastTold=cfg.team;}drawLobby();return;}
  if(m.k==='start'&&!net.host){const t=Array.isArray(m.teams)?m.teams.map(v=>clamp(v|0,0,7)):[];if(t.length!==2||t[0]===t[1])return;{const mp=m.map===1?1:0;if(worlds[mp])useMap(mp,TIME[clamp(m.time|0,0,2)]);begin(null,false,{host:false,teams:t,secs:clamp(m.secs|0,0,2),map:mp});}return;}
  if(!online)return;if(m.k==='i'&&online.host)gotInput(m);else if(m.k==='sk'&&online.host){if(mode==='replay')endReplay();}else if(!online.host){if(m.k==='s')gotSnap(m);else if(m.k==='e'&&Array.isArray(m.E))EQ.push(m);else if(m.k==='er'&&(mode==='replay'||mode==='goal'))endReplay();}};
function backToLobby(){const up=net.up;clearMatch();online=null;me=0;mode='menu';music('menu');crowdHeat(0);for(const i of['hud','end','pause','vs','rep','wait'])show(i,false);show('menu');trophy.visible=goat.visible=false;fx.ball.position.set(3.2,.21,3.4);if(cfg.map<2&&cfg.map!==mapNow&&worlds[cfg.map])useMap(cfg.map);else world.setTime(TIME[cfg.time]);lineup();drawMenu();if(up){lob='';lastTold=-1;tell();drawLobby();show('lobby');}else{net.leave();notice('Temanmu sudah keluar.');}}
$('online').onclick=()=>{initAudio();sfx.ui();lob='';$('lbName').value=cfg.name||'';drawLobby();show('lobby');};
const fail=e=>{console.warn(e);net.leave();busy='';notice('Tidak bisa tersambung. Cek internetmu lalu coba lagi.');};
$('lbName').addEventListener('input',e=>{cfg.name=cleanName(e.target.value);persist();});$('lbName').addEventListener('keydown',e=>e.stopPropagation());
$('lbMake').onclick=async()=>{initAudio();sfx.ui();$('lbMake').disabled=true;lob='';roomAt=Date.now();try{await net.create();}catch(e){fail(e);}$('lbMake').disabled=false;listTick();drawLobby();};
let joinT,lastTold=-1;async function joinRoom(c){if(busy)return;c=cleanCode(c);if(c.length!==6)return;busy=c;lob='';drawLobby();show('lobby');clearTimeout(joinT);try{await net.join(c);drawLobby();joinT=setTimeout(()=>{if(net.code===c&&!net.up){net.leave();busy='';notice('Room itu sudah tutup. Pilih room lain atau buat baru.');}},15000);}catch(e){fail(e);}}
$('lbRooms').addEventListener('click',e=>{const b=e.target.closest('.rm');if(b&&!b.disabled){initAudio();sfx.ui();joinRoom(b.dataset.c);}});
$('lbHide').onclick=()=>{sfx.ui();secret=!secret;cfg.secret=secret;persist();listTick();drawLobby();};
$('lbX').onclick=()=>{clearTimeout(joinT);busy='';lob='';if(location.search)history.replaceState(null,'','/games/tarkam/');if(net.code){net.leave();listTick();drawLobby();}else show('lobby',false);};
$('lbShare').onclick=async()=>{const url='https://www.shogiamirzal.com/games/tarkam/?room='+net.code,text=myName()+' mengajakmu main TARKAM! Street!';try{if(navigator.share&&coarse){await navigator.share({title:'TARKAM! Street',text,url});return;}}catch(e){if(e.name==='AbortError')return;}try{await navigator.clipboard.writeText(text+' '+url);$('lbShare').textContent='LINK TERSALIN';setTimeout(()=>$('lbShare').textContent='KIRIM UNDANGAN',1600);}catch(e){}};
const lt=d=>()=>{cyc('team',8,d)();if(cfg.team===theirs)cyc('team',8,d)();lastTold=cfg.team;tell();drawLobby();};$('lbP').onclick=lt(-1);$('lbN').onclick=lt(1);$('lbSecs').onclick=()=>{cyc('secs',3)();drawLobby();};$('lbMap').onclick=()=>{cyc('map',3)();drawLobby();};$('lbTime').onclick=()=>{cyc('time',3)();drawLobby();};
$('lbGo').onclick=()=>{if(!net.up||theirs===null||theirs===cfg.team||!net.settled||!worlds[1]||theirReady===0)return;const o={teams:[cfg.team,theirs],secs:cfg.secs,map:theirReady===null?0:cfg.map<2?cfg.map:Math.random()*2|0};net.send({k:'start',...o,time:cfg.time});begin(null,false,{host:true,...o});};

// ---------- one frame ----------
const lastIn=[{x:0,z:0},{x:0,z:0}];
function frame(rd){T+=rd;if(paused)return;if(online&&!netTick(rd))return;let dt=rd;if(tsT>0){tsT-=rd;dt*=ts;if(tsT<=0)ts=1;}
  if(mode==='menu'){const s=clamp(1.35*Math.min(1,cam.aspect/1.78+.12),1.0,1.4);line.forEach((c,i)=>{c.sw-=rd;if(c.sw<0){c.sw=4+Math.random()*4;c.pose=pick(['crossed','foot','hips','wave','joget','hips'].filter(p=>p!==c.pose));if(c.pose==='wave'||c.pose==='joget')c.sw=2.4;}c.root.visible=true;c.root.position.set(2.5+(i-1.5)*s,0,3.0+(i%2)*.55);c.root.rotation.y=(1.5-i)*.10+.08;animate(c,{speed:0,act:c.pose,k:.5,face:c.pose==='wave'||c.pose==='joget'?F.happy:F.calm},rd);});
    fx.blobs([...line.map(c=>[c.root.position.x,c.root.position.z,1.15,0]),[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[fx.ball.position.x,fx.ball.position.z,.5,0]]);}
  else if(mode==='intro'){const was=phase;phase+=rd;const a=phase<1.75;$('vs').className=phase>.15?(phase>1.75?'a b':'a'):'';if(was<1.75&&phase>=1.75){sfx.whoosh();cut=true;}if(was<.15&&phase>=.15)sfx.whoosh();
    view.forEach((v,i)=>{const t=i>>2,j=i%4;v.root.position.set((t?4.6:-4.6)+(j-1.5)*1.15,0,2.0+(j%2)*.35);v.root.rotation.y=(1.5-j)*.10;animate(v,{speed:0,act:['crossed','hips','jump','wave'][(j+t)%4],k:.5,face:[F.fierce,F.smug,F.shout,F.happy][(j+t)%4]},rd);});fx.ball.position.set(0,.21,0);blobs();
    if(phase>3.6){show('vs',false);mode='play';cut=true;flash(.5);$('hud').classList.remove('off');say('SIAP…',online?1.6:.8,online?(me?'⬅ Kamu menyerang ke kiri':'Kamu menyerang ke kanan ➡'):'');view.forEach(v=>v.key='');}}
  else if(mode==='replay'){stepReplay(rd);blobs();}
  else if(mode==='end'){phase+=rd;const w=endInfo.w;M.players.forEach((p,i)=>{const v=view[i],win=p.team===w,j=p.i,L=[[2.3,.7],[.9,.2],[3.8,.2],[5.0,-.4]][j];if(win){v.root.position.set(L[0],0,L[1]);v.root.rotation.y=.12;animate(v,{speed:0,act:['jump','joget','joget','jump'][(j+(phase/3|0))%4],k:.5,face:j%2?F.happy:F.shout},rd);}else{v.root.position.set(-5.5-j*1.1,0,-2.2+j*.4);v.root.rotation.y=.8;animate(v,{speed:0,act:j%2?'headhands':'sad',k:.5,face:F.sad},rd);}});
    fx.ball.position.set(.35,.21,1.5);if(Math.random()<rd*22)fx.confetti(2.3,4.2,.4,3,CK,{w:4,d:2.5,up:.4,sp:1});trophy.position.set(1.62,0,1.15);trophy.rotation.y=T*.8;goat.position.set(3.2,0,1.75);goat.rotation.y=.5;goat.userData.head.rotation.x=.2*Math.sin(T*2.4);world.cheer=Math.max(world.cheer,.8);blobs();}
  else{const I=[0,1].map(h=>online&&h?remoteIn():read(h));lastIn[0]=I[0];lastIn[1]=I[1];let E;
    if(online&&!online.host){sendInput(I[0],rd);dt=mirror(rd,I[0]);E=dueEvents();}
    else{const n=Math.max(1,Math.ceil(dt/.0168));for(let i=0;i<n;i++){M.step(dt/n,I);for(const q of I)q.tap={};}E=M.ev.splice(0);if(online)sendEvents(E);}
    for(const e of E)onEv[e.t]?.(e);if(online?.host)sendSnap(rd);if(tr)trainTick(rd,E);if(!M){tap.clear();tt.clear();return;}if(mode==='end'){cut=true;tap.clear();tt.clear();return;}
    viewPlayers(dt);viewBall(dt);blobs();record(M.T);hud(rd);if(jurusT>0){jurusT-=rd;if(jurusT<=0)$('lines').classList.remove('on');}
    const B=M.ball,near=clamp((Math.abs(B.x)-5)/8,0,1);heat+=((M.state==='play'?near*.7+(M.time<20?.3:0):.2)-heat)*Math.min(1,rd*1.5);if((T*4|0)!==((T-rd)*4|0)){crowdHeat(heat);if(M.state==='play'&&heat>.5)world.cheer=Math.max(world.cheer,heat*.22);}
    if(mode==='goal'){goalT+=rd;if(goalT>2.7)startReplay();}}
  tap.clear();tt.clear();if(sayT>0){sayT-=rd;if(sayT<=0)$('say').classList.remove('on');}
  world.update(T,rd);camera(dt,rd);fx.step(mode==='replay'?rd*.6:dt,cam);
  if(mode==='menu')[...$('tags').children].forEach((e,i)=>{const p=line[i].root.position,[x,y]=toScreen(p.x,2.14+(i%2?.22:0),p.z);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;});}

// ---------- start ----------
if(coarse)DETAIL.q=.74;
await load(12,'Mengecat papan iklan…');try{await Promise.race([Promise.all([document.fonts.load('40px "Titan One"'),document.fonts.load('700 40px "Baloo 2"')]),wait(3500)]);}catch(e){}
await load(30,'Memanggil warga kampung…');cfg.map=clamp(cfg.map|0,0,2);{const m=cfg.map===1?1:0;await makeMap(m);mapNow=m;useMap(m);}await load(70,'Memompa bola…');fx=createFX(scene,coarse);rings=[fx.ring('#ffd23f'),fx.ring('#5fd8ff')];nextRing=fx.ring('#ffffff');nextRing.material.uniforms.dash.value=1;nextRing.scale.setScalar(.85);mark=fx.ring('#cc4533');mark.scale.setScalar(1.5);{const c=new THREE.Mesh(new THREE.ConeGeometry(.34,.62,4),new THREE.MeshBasicMaterial({color:'#cc4533'}));c.rotation.x=Math.PI;c.position.y=2;mark.add(c);mark.userData.c=c;}mark.material.uniforms.dash.value=1;
trophy=trophyMesh();trophy.scale.setScalar(1.05);goat=goatMesh();trophy.visible=goat.visible=false;scene.add(trophy,goat);fx.ball.position.set(3.2,.21,4.4);world.setTime(TIME[cfg.time]);applyGfx();lineup();drawMenu();cut=true;await load(88,'Meniup peluit…');frame(.016);R.compile(scene,cam);draw();await load(100);
show('menu');$('load').classList.add('off');setTimeout(()=>$('load').remove(),600);
let last=performance.now(),manual=false,odd=0;
function loop(n){if(manual)return;requestAnimationFrame(loop);const d=Math.max(0,(n-last)/1000);last=n;frame(Math.min(.05,d));odd^=1;R.shadowMap.autoUpdate=(gfx>1&&!coarse)||odd===0;if(!paused)draw();if(d<.25)watch(d);}
requestAnimationFrame(loop);
{const c=cleanCode(new URLSearchParams(location.search).get('room'));if(c.length===6)joinRoom(c);}
window.__t={get line(){return line;},toMap,get map(){return mapNow;},get cam(){return cam;},list,stop(){manual=true;},step(n,dt=1/60){for(let i=0;i<n;i++)frame(dt);},draw,get M(){return M;},get mode(){return mode;},set gfx(v){gfx=v;resize();},keys,tap,cfg,begin,info:R.info,net,get online(){return online;},get tr(){return tr;},get delay(){return delay;},get lead(){return[ox,oz];}};
