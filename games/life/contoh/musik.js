// Musik latar LIFE!: empat lagu pendek asli, disintesis langsung (tanpa file audio). Tiap babak punya lagu sendiri.
// notasi per bar: 8 ketukan not 1/8. angka = nada tangga mayor, - = ditahan, . = kosong, e = si rendah
const LAGU={
 1:{bpm:112,k:60,sw:.10,A:['5.3.5.3.','6.4.6---','5.3.1.3.','2---..2.','3.5.8.5.','6.8.6.4.','5.4.3.2.','1---....'],B:['8.7.6.7.','6.5.4---','5.6.5.3.','2---..5.','8.7.6.7.','6.5.4.6.','5.5.6.7.','8---....'],a:'14151451',b:'64156451',lead:'kayu',per:1},
 3:{bpm:118,k:55,sw:0,A:['6..5.3..','4..3.1..','5..3.5.6','5---2...','6..5.3..','4..6.8..','8..7.5.7','8---....'],B:['6.6.5.4.','7.7.6.5.','5..3.5..','6---..5.','4.5.6.8.','7.6.5.7.','8---5.3.','1---....'],a:'64156451',b:'45364511',lead:'tuts',per:2},
 4:{bpm:98,k:65,sw:.16,A:['3..4.5..','8...6...','6..5.4..','5---....','3..4.5..','8...9.8.','6..8.7.5','8---....'],B:['6...8...','5..3.5..','6...8...','5---3...','4.4.6.5.','3.3.5.3.','2..3.4.2','1---....'],a:'16251451',b:'41412351',lead:'kayu',per:1},
 5:{bpm:82,k:62,sw:.12,A:['5---3...','7---5...','6..5.4.6','5---....','5---3...','7---8...','6..4.3.2','1---....'],B:['8---7.6.','5---3...','4.5.6.4.','2---....','8---7.6.','5...6.8.','4.3.2.e.','1---....'],a:'13451351',b:'63456151',lead:'petik',per:0}};
const SK=[0,2,4,5,7,9,11],nada=(k,d)=>k+SK[((d-1)%7+7)%7]+12*Math.floor((d-1)/7),hz=m=>440*Math.pow(2,(m-69)/12);
export function musik(ac,dest,hal){const L=LAGU[hal]||LAGU[1],bus=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6500;bus.connect(lp);lp.connect(dest);
 const nb=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const n=(t,f,dur,v,ty,dk,a=.006)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(0,t+Math.max(a,dur),dk);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+dk*7)},
 kayu=(t,m,d,v)=>{const f=hz(m);n(t,f,.01,v,'sine',.20+d*.12);n(t,f*3.93,.004,v*.22,'sine',.035);n(t,f*2,.006,v*.18,'triangle',.10)},
 tuts=(t,m,d,v)=>{const f=hz(m);n(t,f,d*.7,v*.62,'triangle',.10);n(t,f*2.003,d*.4,v*.22,'sine',.09);n(t,f*.5,d*.5,v*.16,'sine',.10)},
 petik=(t,m,d,v)=>{const f=hz(m);n(t,f,.02,v*.8,'triangle',.34+d*.2);n(t,f*2,.01,v*.24,'sine',.20);n(t,f*3,.005,v*.09,'sine',.10)},
 alat={kayu,tuts,petik},
 kocok=(t,v,fr)=>{const s=ac.createBufferSource(),g=ac.createGain(),h=ac.createBiquadFilter();s.buffer=nb;h.type='highpass';h.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+.012,.022);s.connect(h);h.connect(g);g.connect(bus);s.start(t);s.stop(t+.18)},
 dug=t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(48,t+.11);g.gain.setValueAtTime(.34,t);g.gain.setTargetAtTime(0,t+.04,.05);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.4)};
 const q=30/L.bpm,BENTUK=['i','A','A','B','A','i','A2','B2','A'];let bag=0,bar=0,tb=0;
 const mainBar=(t)=>{const S=BENTUK[bag],isB=S[0]==='B',intro=S==='i',mel=isB?L.B:L.A,ch=+(isB?L.b:L.a)[bar],w=i=>t+i*q+(i%2?q*L.sw:0),r=nada(L.k-24,ch),two=S[1]==='2';
  // bas
  n(w(0),hz(r+(r<L.k-20?12:0)),q*1.4,.26,'triangle',.07);n(w(4),hz(nada(L.k-24,ch+(L.per===2?0:4))+(r<L.k-20?12:0)),q*1.1,.20,'triangle',.07);if(L.per===2)n(w(3),hz(r+12),q*.5,.13,'triangle',.05);
  // iringan akor
  const tr=[ch,ch+2,ch+4].map(d=>{let m=nada(L.k,d);while(m>L.k+9)m-=12;return m});if(L.per===0)[0,1,2,1,0,1,2,1].forEach((j,i)=>petik(w(i),tr[j],q,.075));else(L.per===2?[1,3,6]:[2,6]).forEach(i=>tr.forEach(m=>(L.per===2?tuts:petik)(w(i),m,q*.6,.066)));
  tr.forEach(m=>n(w(0),hz(m),q*7,.016,'triangle',.25,.35));
  // melodi
  if(!intro){const s=mel[bar],f=alat[two?(L.lead==='petik'?'kayu':'petik'):L.lead];for(let i=0;i<8;i++){const c=s[i];if(c==='.'||c==='-')continue;let l=1;while(s[i+l]==='-')l++;const d=c==='e'?0:+c;f(w(i),nada(L.k+12,d),l*q,.20);if(two&&i%4===0)f(w(i),nada(L.k+12,d-2),l*q,.07)}}
  // perkusi
  if(L.per){for(let i=0;i<8;i++)kocok(w(i),i%2?.040:.022,6500);kocok(w(2),.07,2600);kocok(w(6),.07,2600);dug(w(0));dug(w(L.per===2?3:4));if(L.per===2)dug(w(5))}else for(let i=0;i<8;i+=2)kocok(w(i),.016,7000);
  bar++;if(bar>=(intro?2:8)){bar=0;bag=(bag+1)%BENTUK.length}};
 return{bus,isi(sampai){if(tb<ac.currentTime)tb=ac.currentTime+.12;while(tb<sampai){mainBar(tb);tb+=8*q}}}}
