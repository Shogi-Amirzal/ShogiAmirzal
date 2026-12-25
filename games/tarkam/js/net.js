// Two-player connection. Supabase only introduces the two phones by room id; after that they talk
// directly (WebRTC). If the network blocks a direct link, the same messages go through Supabase, less often.
const URL_='https://whxglpmudiknueuzdovi.supabase.co',KEY='sb_publishable_-CE2t1csb5IsiAxTF8XT-g_BPixEX_s';
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}],ABC='ABCDEFGHJKLMNPQRSTUVWXYZ';
const now=()=>performance.now(),rid=()=>Math.random().toString(36).slice(2,10);
export const makeId=()=>Array.from({length:6},()=>ABC[Math.random()*ABC.length|0]).join('');
let client,ch,pc,rel,fast,hi,beat,tries=0,retryT,joinedAt=0;
export const net={host:false,code:'',me:rid(),peer:null,up:false,rtt:0,rx:0,since:0,onmsg(){},onstate(){},
  get direct(){return rel?.readyState==='open'&&fast?.readyState==='open';},
  get settled(){return this.up&&(this.direct||now()-this.since>7000);},
  get rate(){return this.direct?30:12;},
  async create(){await open(makeId(),true);return this.code;},
  async join(code){await open(code,false);const ask=()=>{if(!net.up)post({k:'hi',id:net.me});};ask();hi=setInterval(ask,1500);},
  send(o){if(this.direct)try{rel.send(JSON.stringify(o));return;}catch(e){}post({k:'d',to:this.peer,d:o});},
  quick(o){if(this.direct){if(fast.bufferedAmount<20000)try{fast.send(JSON.stringify(o));}catch(e){}return;}post({k:'d',to:this.peer,d:o});},
  leave(){if(this.peer)this.send({k:'bye'});clearInterval(hi);clearInterval(beat);clearTimeout(retryT);const c=ch,p=pc;ch=pc=rel=fast=null;setTimeout(()=>{try{p?.close();}catch(e){}if(c)client?.removeChannel(c);},250);this.up=false;this.peer=null;this.code='';}};
const post=m=>{if(ch)ch.send({type:'broadcast',event:'m',payload:{...m,f:net.me}});};
function script(){return new Promise((ok,bad)=>{if(window.supabase?.createClient)return ok();const s=document.createElement('script');s.src='/games/tarkam/vendor/supabase.js';s.onload=ok;s.onerror=()=>bad(Error('net'));document.head.appendChild(s);});}
const connect=async()=>{await script();return client||=window.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:40}}});};
// ---------- list of rooms waiting for an opponent (Supabase presence, nothing stored) ----------
let lc=null,mine='';
export const list={state:'off',rooms:[],onchange(){},
  async on(){if(this.state==='wait'||this.state==='ok')return;this.state='wait';try{await connect();}catch(e){this.state='err';this.onchange();return;}if(this.state!=='wait')return;
    const me=rid(),c=lc=client.channel('tarkam-lobi',{config:{presence:{key:me}}});mine='';
    const read=()=>{if(c!==lc)return;const m=new Map(),st=c.presenceState();for(const k in st)if(k!==me)for(const q of st[k]){const id=cleanCode(q.c);if(id.length===6)m.set(id,{c:id,n:cleanName(q.n)||'Pemain',t:Math.max(0,Math.min(7,q.t|0)),s:Math.max(0,Math.min(2,q.s|0)),m:Math.max(0,Math.min(2,q.m|0)),at:+q.at||0});}
      list.rooms=[...m.values()].sort((a,b)=>b.at-a.at).slice(0,20);list.onchange();};
    c.on('presence',{event:'sync'},read);c.subscribe(s=>{if(c!==lc)return;if(s==='SUBSCRIBED'){list.state='ok';const w=mine;mine='';if(w)list.offer(JSON.parse(w));setTimeout(read,400);list.onchange();}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){list.state='err';list.onchange();}});},
  offer(o){const k=o?JSON.stringify(o):'';if(k===mine)return;mine=k;if(this.state!=='ok'||!lc)return;const r=o?lc.track(o):lc.untrack();r?.catch?.(()=>{mine='?';});},
  off(){const c=lc;lc=null;mine='';this.state='off';this.rooms=[];if(c)client.removeChannel(c);}};
export const cleanName=s=>String(s||'').replace(/[<>&"]/g,'').trim().slice(0,14);
async function open(code,host){
  if(ch)net.leave();await connect();
  net.host=host;net.code=code;net.me=rid();net.peer=null;net.up=false;tries=0;const c=ch=client.channel('tarkam-'+code,{config:{broadcast:{self:false,ack:false}}});
  c.on('broadcast',{event:'m'},({payload})=>{if(c===ch&&payload&&typeof payload==='object')signal(payload).catch(e=>console.warn('signal',e));});
  await new Promise((ok,bad)=>{const t=setTimeout(()=>bad(Error('net')),12000);c.subscribe(s=>{if(s==='SUBSCRIBED'){clearTimeout(t);ok();}else if(s==='CHANNEL_ERROR'&&!joinedAt)0;});});
  beat=setInterval(()=>{if(net.up){net.quick({k:'pi',t:now()});if(now()-net.rx>7000&&!net.direct)lost();}},1500);
}
function lost(){if(!net.up)return;net.up=false;net.onstate('lost');if(net.host)net.peer=null;}
function link(id){net.peer=id;net.up=true;net.rx=net.since=now();net.onstate('up');}
async function signal(m){
  if(m.to&&m.to!==net.me)return;
  if(m.k==='hi'&&net.host){if(net.peer&&net.peer!==m.f&&net.up&&now()-net.rx<6000){post({k:'full',to:m.f});return;}const fresh=net.peer!==m.f||!net.up;post({k:'ok',to:m.f});if(fresh){link(m.f);tries=0;offer();}return;}
  if(m.k==='ok'&&!net.host){if(!net.up)link(m.f);return;}
  if(m.k==='full'&&!net.host&&!net.up){net.onstate('full');return;}
  if(m.f!==net.peer)return;
  if(m.k==='d'){got(m.d);return;}
  if(!window.RTCPeerConnection)return;
  if(m.k==='offer'){rtc();pc.ondatachannel=e=>wire(e.channel);await pc.setRemoteDescription(m.s);const a=await pc.createAnswer();await pc.setLocalDescription(a);post({k:'answer',to:net.peer,s:{type:a.type,sdp:a.sdp}});flush();}
  if(m.k==='answer'&&pc&&pc.signalingState==='have-local-offer'){await pc.setRemoteDescription(m.s);flush();}
  if(m.k==='ice'&&m.c){if(pc?.remoteDescription)await pc.addIceCandidate(m.c).catch(()=>{});else wait.push(m.c);}
}
let wait=[];const flush=()=>{for(const c of wait.splice(0))pc.addIceCandidate(c).catch(()=>{});};
function rtc(){try{pc?.close();}catch(e){}rel=fast=null;const p=pc=new RTCPeerConnection({iceServers:ICE});p.onicecandidate=e=>{if(e.candidate&&p===pc)post({k:'ice',to:net.peer,c:e.candidate.toJSON()});};
  p.onconnectionstatechange=()=>{if(p!==pc)return;if(p.connectionState==='failed'){rel=fast=null;net.onstate('relay');if(net.host&&net.up&&tries<3){clearTimeout(retryT);retryT=setTimeout(offer,4000);}}};}
async function offer(){if(!window.RTCPeerConnection||!net.up)return;tries++;wait=[];rtc();wire(pc.createDataChannel('rel'));wire(pc.createDataChannel('fast',{ordered:false,maxRetransmits:0}));const o=await pc.createOffer();await pc.setLocalDescription(o);post({k:'offer',to:net.peer,s:{type:o.type,sdp:o.sdp}});}
function wire(c){if(c.label==='rel')rel=c;else fast=c;c.onopen=()=>{if(net.direct)net.onstate('direct');};c.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}const L=window.__lag;if(L){if(c.label==='fast'&&Math.random()<L.loss)return;const go=()=>got(m);setTimeout(go,L.ms+(c.label==='fast'?Math.random()*L.jit:0));}else got(m);};c.onclose=()=>{if(c===rel||c===fast)net.onstate('relay');};}
function got(m){if(!m||typeof m!=='object')return;net.rx=now();if(m.k==='pi'){net.quick({k:'po',t:m.t});return;}if(m.k==='po'){const r=now()-m.t;net.rtt=net.rtt?net.rtt*.7+r*.3:r;return;}if(m.k==='bye'){net.up=false;net.onstate('bye');if(net.host)net.peer=null;return;}net.onmsg(m);}
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
addEventListener('pagehide',()=>{if(net.up)net.send({k:'bye'});});
