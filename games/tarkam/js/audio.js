// All sound is synthesised: koplo-style groove, crowd, ball, whistle.
let ac,out,mus,crowd,crowdF,noise,rev,step=0,next=0,mode='menu';
const store={get(){try{return localStorage.getItem('tarkam-mute')==='1';}catch(e){return false;}},set(v){try{localStorage.setItem('tarkam-mute',v?'1':'0');}catch(e){}}};
export let muted=store.get();
export function initAudio(){
  if(ac){if(ac.state!=='running')ac.resume();return;}
  try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(ac.destination);out=ac.createGain();out.gain.value=muted?0:.9;out.connect(cp);
  mus=ac.createGain();mus.gain.value=.5;mus.connect(out);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.6*b+.4*w;d[i]=b*1.4;}}
  const ir=ac.createBuffer(2,ac.sampleRate*1.1,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2);}rev=ac.createConvolver();rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.22;rev.connect(rg);rg.connect(out);
  // crowd: breathy noise plus a loose choir of "aaa"
  crowd=ac.createGain();crowd.gain.value=.012;crowd.connect(out);crowd.connect(rev);const s=ac.createBufferSource();s.buffer=noise;s.loop=true;crowdF=ac.createBiquadFilter();crowdF.type='bandpass';crowdF.frequency.value=900;crowdF.Q.value=.5;s.connect(crowdF);crowdF.connect(crowd);s.start();
  const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter();f1.type=f2.type='bandpass';f1.frequency.value=820;f2.frequency.value=1250;f1.Q.value=5;f2.Q.value=7;f1.connect(crowd);f2.connect(crowd);
  for(let i=0;i<14;i++){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.value=(i%3?170:300)*Math.pow(2,Math.random()*.7);l.frequency.value=.3+Math.random()*4;lg.gain.value=6+Math.random()*10;l.connect(lg);lg.connect(o.frequency);g.gain.value=.10;o.connect(g);g.connect(f1);g.connect(f2);o.start();l.start();}
  next=ac.currentTime+.1;setInterval(tick,50);
}
const N=(f)=>440*Math.pow(2,(f-69)/12);
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function osc(f,type,t,a,d,v,to,f2,q){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+(q||d));env(g,t,a,v,d);o.connect(g);g.connect(to);o.start(t);o.stop(t+a+d+.05);return[o,g];}
function hiss(t,d,v,f,to,type='bandpass',Q=1){const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=Q;env(g,t,.002,v,d);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*1.5);s.stop(t+d+.05);}
// kendang: "dut" slides up, "tak" is dry, "tung" rings
const dut=(t,v=1)=>{osc(82,'sine',t,.003,.22,.75*v,mus,138,.09);hiss(t,.02,.10*v,900,mus);},tung=(t,v=1)=>osc(215,'triangle',t,.002,.15,.38*v,mus,186,.1),tak=(t,v=1)=>{hiss(t,.045,.42*v,2300,mus,'bandpass',2.5);osc(620,'triangle',t,.001,.04,.16*v,mus);},cek=(t,v=1)=>hiss(t,.035,.16*v,8200,mus,'highpass'),kick=t=>osc(118,'sine',t,.002,.16,.62,mus,46,.08);
function suling(m,t,d,v){const[o,g]=osc(N(m),'triangle',t,.03,d,v,mus);g.connect(rev);const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(N(m)*.013,t+d*.6);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.1);hiss(t,d*.5,v*.10,N(m)*2,mus,'bandpass',6);}
function organ(ms,t,d,v){for(const m of ms){osc(N(m),'square',t,.006,d,v*.34,mus);osc(N(m)*2,'sine',t,.006,d,v*.5,mus);}}
const bass=(m,t,d)=>{osc(N(m),'triangle',t,.006,d,.50,mus);osc(N(m)*2,'sine',t,.004,d*.6,.10,mus);};
// A minor, four bars of two phrases; 0 = rest
const CH=[[57,[69,72,76]],[53,[69,72,77]],[55,[67,71,74]],[52,[68,71,76]]],MEL=[
 [76,0,0,76,79,0,76,0,74,0,72,0,74,0,76,0, 77,0,0,77,76,0,74,0,72,0,69,0,72,0,74,0, 74,0,0,74,79,0,77,0,74,0,71,0,74,0,77,0, 76,0,80,0,83,0,80,0,76,0,0,0,71,74,76,0],
 [81,0,81,0,79,0,76,0,0,0,76,79,81,0,84,0, 81,0,0,0,77,0,81,0,79,0,77,0,76,0,74,0, 79,0,79,0,77,0,74,0,0,0,74,77,79,0,83,0, 80,0,0,0,76,0,80,0,83,0,0,0,0,0,0,0]];
function tick(){if(!ac||ac.state!=='running'){if(ac)next=ac.currentTime+.1;return;}if(next<ac.currentTime-.2)next=ac.currentTime+.05;const six=60/(mode==='menu'?126:138)/4;
  while(next<ac.currentTime+.22){const s=step%16,b=((step/16)|0)%4,ph=((step/64)|0)%4,t=next+(s%2?six*.10:0),[r,c]=CH[b],full=mode==='menu'||ph>1;
    if(mode!=='off'){if([0,8].includes(s))kick(t);if([3,6,11,14].includes(s))dut(t,s===6||s===14?1:.7);if([2,5,10,13].includes(s))tak(t,s%8===5?1:.65);if([4,7,12,15].includes(s))tung(t,.8);if(b===3&&s>11)tak(t,.9);if(s%2===0)cek(t,s%4===2?1:.5);
      if([0,3,8,11].includes(s))bass(r-12+(s===11?7:0),t,six*2.2);if([2,6,10,14].includes(s))organ(c,t,six*.9,.09);
      if(full){const n=MEL[ph%2][b*16+s];if(n){let l=1;while(l<6&&s+l<16&&!MEL[ph%2][b*16+s+l])l++;suling(n,t,six*l*1.05,mode==='menu'?.26:.17);}}}
    step++;next+=six;}}
export function music(m){mode=m;if(ac)mus.gain.setTargetAtTime(m==='menu'?.50:m==='off'?0:.26,ac.currentTime,.4);}
let heat=0;export function crowdHeat(k){heat=k;if(ac){crowd.gain.setTargetAtTime(.012+k*.05,ac.currentTime,.5);crowdF.frequency.setTargetAtTime(800+k*700,ac.currentTime,.5);}}
const T=()=>ac.currentTime,ok=()=>ac&&ac.state==='running';
export const sfx={
  kick(p=.5){if(!ok())return;const t=T();osc(170+p*70,'sine',t,.001,.13+p*.06,.55+p*.4,out,48,.09);hiss(t,.03+p*.03,.30+p*.35,1500+p*900,out);if(p>.6)hiss(t+.02,.35,.16*p,700,rev);},
  touch(){if(ok())osc(210,'sine',T(),.001,.06,.16,out,110,.05);},bounce(v){if(ok())osc(150,'sine',T(),.001,.08,Math.min(.35,v*.03),out,70,.06);},
  wall(v){if(!ok())return;const t=T(),k=Math.min(1,v/16);osc(130,'triangle',t,.001,.14,.5*k,out,70,.1);hiss(t,.07,.4*k,420,out);},
  post(){if(!ok())return;const t=T();for(const[f,v]of[[410,.4],[655,.25],[1040,.14]])osc(f,'triangle',t,.001,.5,v,rev),osc(f,'triangle',t,.001,.22,v,out);},
  net(){if(ok()){hiss(T(),.38,.5,2600,out,'bandpass',.6);hiss(T()+.05,.4,.25,900,out);}},slide(){if(ok())hiss(T(),.42,.42,620,out,'bandpass',.8);},thud(){if(ok()){osc(95,'sine',T(),.001,.2,.7,out,40,.12);hiss(T(),.09,.4,320,out);}},
  whoosh(){if(!ok())return;const t=T(),s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noise;b.type='bandpass';b.Q.value=1.6;b.frequency.setValueAtTime(400,t);b.frequency.exponentialRampToValueAtTime(3200,t+.16);b.frequency.exponentialRampToValueAtTime(500,t+.34);env(g,t,.08,.45,.26);s.connect(b);b.connect(g);g.connect(out);s.start(t);s.stop(t+.5);},
  combo(n){if(!ok())return;const t=T();[0,4,7,12].slice(0,2+Math.min(2,n)).forEach((k,i)=>osc(N(76+k+(n>3?3:0)),'square',t+i*.05,.004,.12,.10,out));},
  ready(){if(!ok())return;const t=T();[69,72,76,81].forEach((k,i)=>osc(N(k),'triangle',t+i*.07,.004,.25,.24,rev));},
  charge(){if(!ok())return;const t=T();osc(60,'sawtooth',t,.5,.3,.20,out,420,.75);hiss(t,.75,.25,500,rev);},
  blast(){if(!ok())return;const t=T();osc(140,'sine',t,.001,.55,1,out,28,.4);hiss(t,.6,.8,260,out,'lowpass');hiss(t,.12,.6,3000,out);},
  whistle(n=1){if(!ok())return;for(let i=0;i<n;i++){const t=T()+i*.34,d=i===n-1&&n>1?.55:.22;for(const f of[2320,2440]){const[o]=osc(f,'square',t,.01,d,.045,out),l=ac.createOscillator(),g=ac.createGain();l.frequency.value=32;g.gain.value=70;l.connect(g);g.connect(o.frequency);l.start(t);l.stop(t+d+.1);}}},
  cheer(k=1,d=2.6){if(!ok())return;const t=T();crowd.gain.cancelScheduledValues(t);crowd.gain.setTargetAtTime(.05+.17*k,t,.05);crowd.gain.setTargetAtTime(.012+heat*.05,t+d*.4,d*.45);for(let i=0;i<10*k*d;i++)hiss(t+Math.random()*d,.02,.10*k,1500+Math.random()*1400,rev);if(k>=1)for(let i=0;i<3;i++)osc(N(64+i*4),'sawtooth',t+.05,.12,1.5,.020,rev);},
  ooh(){if(!ok())return;const t=T();crowd.gain.cancelScheduledValues(t);crowd.gain.setTargetAtTime(.12,t,.06);crowd.gain.setTargetAtTime(.012+heat*.05,t+.45,.4);},
  ui(){if(ok()){tak(T(),.7);osc(N(81),'triangle',T(),.002,.09,.16,out);}},goat(){if(!ok())return;const t=T(),[o]=osc(420,'sawtooth',t,.05,.7,.12,rev,330,.7),l=ac.createOscillator(),g=ac.createGain();l.frequency.value=13;g.gain.value=45;l.connect(g);g.connect(o.frequency);l.start(t);l.stop(t+.9);},
};
export function toggleMute(){muted=!muted;store.set(muted);if(out)out.gain.setTargetAtTime(muted?0:.9,ac.currentTime,.05);return muted;}
export const suspend=v=>{if(ac)v?ac.suspend():ac.resume();};
