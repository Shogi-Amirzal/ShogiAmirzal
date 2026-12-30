// Online: Supabase Realtime (broadcast + presence, tidak menyimpan data)
const URL_='https://whxglpmudiknueuzdovi.supabase.co',KEY='sb_publishable_-CE2t1csb5IsiAxTF8XT-g_BPixEX_s';
/* maksimal pemain per room, sama dengan jumlah kendaraan di lintasan */
export const MAXP=8;
/* Data balapan mengalir langsung antar-perangkat (WebRTC) dengan host sebagai pusat; Supabase hanya untuk room dan perkenalan.
   Alasannya: paket gratis Supabase dibatasi 100 pesan per detik untuk seluruh proyek, sedangkan 8 pemain butuh ratusan.
   Kalau sambungan langsung gagal, pemain itu memakai jalur cadangan: kanal Supabase berdua dengan host, lajunya dibatasi. */
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
const LK=new Map(),RL=new Map();/* id pemain -> sambungan langsung / kanal cadangan */
const buka=c=>!!c&&c.e?.readyState==='open'&&c.k?.readyState==='open'&&!/failed|closed|disconnected/.test(c.pc.connectionState);
const tutup=id=>{const c=LK.get(id);if(c){LK.delete(id);try{c.pc.close()}catch(e){}}};
const tutupR=id=>{const c=RL.get(id);if(c){RL.delete(id);try{NET.client.removeChannel(c.ch)}catch(e){}}};
const kumpul=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
const terima=(id,raw)=>{let m;try{m=typeof raw==='string'?JSON.parse(raw):raw}catch(e){return}if(!Array.isArray(m))return;const[t,d,f0]=m,f=NET.mode==='host'?id:f0||id;try{NET.on.msg&&NET.on.msg(t,d,f)}catch(e){console.warn(e)}
 /* host meneruskan kejadian dari satu pemain ke pemain lain */if(NET.mode==='host'&&(t==='ev'||t==='fin'))for(const g of NET.lobby)if(g.id!==NET.me&&g.id!==id&&!NET.ke(g.id,t,d,id))NET.siar(t,d,[g.id],id)};
const pasang=(id,c,ch)=>{c[ch.label]=ch;ch.onmessage=e=>terima(id,e.data);ch.onopen=ch.onclose=()=>NET.atur()};
export const NET={mode:null,code:'',ch:null,client:null,me:Math.random().toString(36).slice(2,10),lobby:[],started:false,jt:0,info:{},on:{},hz:15,hit:0,
 load(){if(this.client)return Promise.resolve();return new Promise((ok,bad)=>{const go=()=>{try{this.client=window.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:30}}});ok()}catch(e){bad(e)}};if(window.supabase)return go();const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=go;s.onerror=()=>bad(new Error('load'));document.head.appendChild(s)})},
 /* umum: ke seluruh room lewat Supabase */
 siar(t,d,to,f=this.me){if(this.ch){this.hit+=Math.max(1,this.lobby.length);this.ch.send({type:'broadcast',event:'m',payload:{t,f,d,to}})}},
 /* ke satu pemain: sambungan langsung, lalu kanal cadangan */
 ke(id,t,d,f=this.me,cepat=false){const c=LK.get(id);if(buka(c)){const h=cepat?c.k:c.e;if(cepat&&h.bufferedAmount>16000)return true;try{h.send(JSON.stringify([t,d,f]));return true}catch(e){}}const r=RL.get(id);if(r&&r.ok){this.hit+=2;r.ch.send({type:'broadcast',event:'m',payload:[t,d,f]});return true}return false},
 send(t,d){if(!this.ch)return;/* pesan room selalu lewat Supabase, sisanya lewat host */if(/^(start|go|rtc|room)$/.test(t))return this.siar(t,d);
  if(this.mode==='guest'){const h=this.lobby[0];if(!h||!this.ke(h.id,t,d))this.siar(t,d);return}const sisa=this.lobby.filter(g=>g.id!==this.me&&!this.ke(g.id,t,d)).map(g=>g.id);if(sisa.length)this.siar(t,d,sisa)},
 /* gerak kendaraan. milik(): kendaraan yang kukendalikan. semua(id): semua kecuali milik pemain id */
 gerak(dt,milik,semua,main){this.sT=(this.sT||0)-dt;this.sR=(this.sR||0)-dt;const a=this.sT<=0,b=this.sR<=0;if(!a&&!b)return;const cad=[...RL.values()].filter(r=>r.ok).length;if(a)this.sT=1/this.hz;if(b)this.sR=1/Math.min(8,Math.max(2,70/(4*Math.max(1,this.mode==='host'?cad:this.cad||1))));
  if(this.mode==='guest'){const h=this.lobby[0];if(!h)return;const l=buka(LK.get(h.id));if(l?a:b){if(!this.ke(h.id,'k',milik(),this.me,true)&&b)this.siar('k',milik())}return}
  for(const g of this.lobby){if(g.id===this.me||main&&!main.has(g.id))continue;const l=buka(LK.get(g.id));if(l?a:b)this.ke(g.id,'r',{c:cad,l:semua(g.id)},this.me,true)}},
 sambung(){let l=0,r=0;for(const g of this.lobby)if(g.id!==this.me){if(buka(LK.get(g.id)))l++;else if(RL.get(g.id)?.ok)r++}return{l,r}},
 /* menjaga sambungan: tamu menelepon host; host menyediakan kanal cadangan bagi yang meminta */
 atur(){if(!this.ch||!this.lobby.length)return;const h=this.lobby[0],ids=new Set(this.lobby.map(p=>p.id));
  if(this.mode==='guest'){for(const id of[...LK.keys()])if(id!==h.id)tutup(id);for(const id of[...RL.keys()])if(id!==h.id)tutupR(id);if(h.id===this.me)return;const c=LK.get(h.id);if(buka(c)){this.gagal=0;if(this.rl){this.rl=0;tutupR(h.id);this.track()}return}
   if(!c||performance.now()-c.t>7000||/failed|closed/.test(c.pc.connectionState)){if(c){this.gagal=(this.gagal||0)+1;tutup(h.id)}if(this.gagal>=1&&!this.rl){this.rl=1;this.track()}if((this.gagal||0)<4)this.telepon(h.id)}if(this.rl)this.cadangan(h.id,this.me)}
  else{for(const id of[...LK.keys()])if(!ids.has(id))tutup(id);for(const id of[...RL.keys()])if(!ids.has(id))tutupR(id);for(const g of this.lobby){if(g.id===this.me)continue;if((g.st|0)>=10)this.cadangan(g.id,g.id);else tutupR(g.id)}}},
 async telepon(id){if(!window.RTCPeerConnection||this.paksa){LK.set(id,{t:performance.now(),pc:{connectionState:'new',close(){}}});return}let c;try{const pc=new RTCPeerConnection(ICE);c={pc,t:performance.now(),n:Math.random().toString(36).slice(2,7)};LK.set(id,c);pasang(id,c,pc.createDataChannel('k',{ordered:false,maxRetransmits:0}));pasang(id,c,pc.createDataChannel('e'));pc.onconnectionstatechange=()=>this.atur();await pc.setLocalDescription(await pc.createOffer());await kumpul(pc);if(LK.get(id)===c)this.siar('rtc',{to:id,n:c.n,s:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}catch(e){}},
 async rtc(d,f){if(!d||d.to!==this.me||!d.s||!this.lobby.some(p=>p.id===f))return;try{if(d.s.type==='offer'&&this.mode==='host'){tutup(f);const pc=new RTCPeerConnection(ICE),c={pc,t:performance.now()};LK.set(f,c);pc.ondatachannel=e=>pasang(f,c,e.channel);pc.onconnectionstatechange=()=>this.atur();await pc.setRemoteDescription(d.s);await pc.setLocalDescription(await pc.createAnswer());await kumpul(pc);if(LK.get(f)===c)this.siar('rtc',{to:f,n:d.n,s:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}else if(d.s.type==='answer'){const c=LK.get(f);if(c&&c.n===d.n&&c.pc.signalingState==='have-local-offer')await c.pc.setRemoteDescription(d.s)}}catch(e){console.warn('rtc',e.message)}},
 cadangan(id,kunci){if(RL.has(id)||!this.client)return;const ch=this.client.channel(`gaspol11-${this.code}-${kunci}`,{config:{broadcast:{self:false},presence:{key:this.me}}}),r={ch,ok:false};RL.set(id,r);ch.on('broadcast',{event:'m'},m=>terima(id,m.payload));ch.subscribe(st=>{if(st==='SUBSCRIBED')r.ok=true;else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED')r.ok=false})},
 async join(code,mode){await this.load();return new Promise((ok,bad)=>{const ch=this.client.channel('gaspol11-'+code,{config:{broadcast:{self:false},presence:{key:this.me}}});let done=false;
  ch.on('broadcast',{event:'m'},m=>{const p=m.payload||{};if(p.to&&!p.to.includes(this.me))return;if(p.t==='rtc')return this.rtc(p.d,p.f);try{this.on.msg&&this.on.msg(p.t,p.d,p.f)}catch(e){console.warn(e)}});ch.on('presence',{event:'sync'},()=>this.sync());
  const to=setTimeout(()=>{if(!done){done=true;this.client.removeChannel(ch);bad(new Error('timeout'))}},12000);
  ch.subscribe(st=>{if(done)return;if(st==='SUBSCRIBED'){done=true;clearTimeout(to);this.ch=ch;this.code=code;this.mode=mode;this.lobby=[];this.hadHost=false;this.gagal=this.rl=0;this.jt=Date.now();this.track();clearInterval(this.iv);this.iv=setInterval(()=>this.atur(),1500);if(mode==='guest')setTimeout(()=>{if(this.ch===ch&&this.mode==='guest'&&!this.hadHost){this.leave();this.on.lost&&this.on.lost('This room is closed')}},5000);ok()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){done=true;clearTimeout(to);this.client.removeChannel(ch);bad(new Error(st))}})})},
 /* kabar diri di room; dijarangkan supaya gonta-ganti kendaraan tidak membanjiri server */
 track(){if(!this.ch||this.tk)return;const w=Math.max(0,450-(performance.now()-(this.tl||-1e9)));this.tk=setTimeout(()=>{this.tk=0;this.tl=performance.now();if(this.ch){const i=this.info;this.ch.track({role:this.mode,t:this.jt,...i,st:(i.st|0)+(this.rl?10:0)})}},w)},
 leave(){clearInterval(this.iv);clearTimeout(this.tk);this.tk=0;for(const id of[...LK.keys()])tutup(id);for(const id of[...RL.keys()])tutupR(id);if(this.ch)this.client.removeChannel(this.ch);this.ch=null;this.mode=null;this.started=false;this.lobby=[];this.on.ui&&this.on.ui()},
 sync(){if(!this.ch)return;const st=this.ch.presenceState(),all=Object.keys(st).map(k=>({...st[k][st[k].length-1],id:k,...(k===this.me?{role:this.mode}:{})})),host=all.filter(p=>p.role==='host').sort((a,b)=>a.t-b.t)[0];
  const gs=all.filter(p=>p.role==='guest').sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));
  if(this.mode==='guest'){if(host)this.hadHost=true;
   /* host keluar: pemain yang paling lama di room menjadi host, balapan tetap jalan */
   else if(this.hadHost&&gs.length){const old=this.lobby[0];this.lobby=gs.slice(0,MAXP);this.on.peers&&this.on.peers(all.map(p=>p.id));if(gs[0].id===this.me){this.mode='host';this.rl=0;this.on.host&&this.on.host(old);this.track()}this.atur();return this.on.ui&&this.on.ui()}}
  else if(this.mode==='host'&&host&&host.id!==this.me){this.mode='guest';this.hadHost=true;this.track();return this.sync()}
  if(!host){this.lobby=[];return this.on.ui&&this.on.ui()}
  this.lobby=[host,...gs.slice(0,MAXP-1)];
  if(this.mode==='guest'&&all.length>1&&all.some(p=>p.id===this.me)&&!this.lobby.some(p=>p.id===this.me)){this.leave();this.on.lost&&this.on.lost(`This room is full (${MAXP} players)`);return}
  this.atur();this.on.peers&&this.on.peers(all.map(p=>p.id));this.on.ui&&this.on.ui()}};
/* Daftar room yang sedang terbuka: host mengumumkan room-nya, semua yang ada di menu melihatnya */
export const LOBI={ch:null,ok:0,me:'',rooms:[],ui:null,busy:0,
 async tick(want,pub){if(!want){if(this.ch){const c=this.ch;this.ch=null;this.ok=0;this.rooms=[];try{NET.client.removeChannel(c)}catch(e){}}return}
  if(!this.ch){if(this.busy)return;this.busy=1;try{await NET.load();const ch=NET.client.channel('gaspol11-lobi',{config:{broadcast:{self:false},presence:{key:NET.me}}});ch.on('presence',{event:'sync'},()=>this.ch===ch&&this.read());this.ch=ch;ch.subscribe(st=>{if(this.ch!==ch)return;if(st==='SUBSCRIBED'){this.ok=1;this.me='';setTimeout(()=>this.read(),400)}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){this.ok=2;this.ui&&this.ui()}})}catch(e){this.ch=null;if(this.ok!==2){this.ok=2;this.ui&&this.ui()}}this.busy=0;return}
  if(this.ok!==1)return;const k=pub?JSON.stringify(pub):'';if(k===this.me)return;this.me=k;try{const p=pub?this.ch.track(pub):this.ch.untrack();p&&p.catch&&p.catch(()=>this.me='?')}catch(e){this.me='?'}},
 read(){if(!this.ch)return;const st=this.ch.presenceState(),M=new Map();for(const id in st){if(id===NET.me)continue;const m=st[id][st[id].length-1];if(!m||!/^[A-Z0-9]{4,8}$/.test(m.c)||!Array.isArray(m.l)||!m.l.length)continue;const o=M.get(m.c);if(!o||m.t<o.t)M.set(m.c,m)}
  this.rooms=[...M.values()].sort((a,b)=>(a.l.length>=MAXP)-(b.l.length>=MAXP)||(a.s|0)-(b.s|0)||a.t-b.t).slice(0,20);this.ui&&this.ui()}};
