// Online: Supabase Realtime (broadcast + presence, tidak menyimpan data)
const URL_='https://whxglpmudiknueuzdovi.supabase.co',KEY='sb_publishable_-CE2t1csb5IsiAxTF8XT-g_BPixEX_s';
export const NET={mode:null,code:'',ch:null,client:null,me:Math.random().toString(36).slice(2,10),lobby:[],started:false,jt:0,info:{},on:{},
 load(){if(this.client)return Promise.resolve();return new Promise((ok,bad)=>{const go=()=>{try{this.client=window.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:30}}});ok()}catch(e){bad(e)}};if(window.supabase)return go();const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=go;s.onerror=()=>bad(new Error('load'));document.head.appendChild(s)})},
 send(t,d){if(this.ch)this.ch.send({type:'broadcast',event:'m',payload:{t,f:this.me,d}})},
 async join(code,mode){await this.load();return new Promise((ok,bad)=>{const ch=this.client.channel('gaspol-'+code,{config:{broadcast:{self:false},presence:{key:this.me}}});let done=false;
  ch.on('broadcast',{event:'m'},m=>{const p=m.payload||{};try{this.on.msg&&this.on.msg(p.t,p.d,p.f)}catch(e){console.warn(e)}});ch.on('presence',{event:'sync'},()=>this.sync());
  const to=setTimeout(()=>{if(!done){done=true;this.client.removeChannel(ch);bad(new Error('timeout'))}},12000);
  ch.subscribe(st=>{if(done)return;if(st==='SUBSCRIBED'){done=true;clearTimeout(to);this.ch=ch;this.code=code;this.mode=mode;this.lobby=[];this.hadHost=false;this.jt=Date.now();this.track();if(mode==='guest')setTimeout(()=>{if(this.ch===ch&&this.mode==='guest'&&!this.hadHost){this.leave();this.on.lost&&this.on.lost('Room ini sudah ditutup')}},5000);ok()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){done=true;clearTimeout(to);this.client.removeChannel(ch);bad(new Error(st))}})})},
 track(){if(this.ch)this.ch.track({role:this.mode,t:this.jt,...this.info})},
 leave(){if(this.ch)this.client.removeChannel(this.ch);this.ch=null;this.mode=null;this.started=false;this.lobby=[];this.on.ui&&this.on.ui()},
 sync(){if(!this.ch)return;const st=this.ch.presenceState(),all=Object.keys(st).map(k=>({...st[k][st[k].length-1],id:k,...(k===this.me?{role:this.mode}:{})})),host=all.filter(p=>p.role==='host').sort((a,b)=>a.t-b.t)[0];
  const gs=all.filter(p=>p.role==='guest').sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));
  if(this.mode==='guest'){if(host)this.hadHost=true;
   /* host keluar: pemain yang paling lama di room menjadi host, balapan tetap jalan */
   else if(this.hadHost&&gs.length){const old=this.lobby[0];this.lobby=gs.slice(0,4);this.on.peers&&this.on.peers(all.map(p=>p.id));if(gs[0].id===this.me){this.mode='host';this.on.host&&this.on.host(old);this.track()}return this.on.ui&&this.on.ui()}}
  else if(this.mode==='host'&&host&&host.id!==this.me){this.mode='guest';this.hadHost=true;this.track();return this.sync()}
  if(!host){this.lobby=[];return this.on.ui&&this.on.ui()}
  this.lobby=[host,...gs.slice(0,3)];
  if(this.mode==='guest'&&all.length>1&&all.some(p=>p.id===this.me)&&!this.lobby.some(p=>p.id===this.me)){this.leave();this.on.lost&&this.on.lost('Room penuh (maks 4 pemain)');return}
  this.on.peers&&this.on.peers(all.map(p=>p.id));this.on.ui&&this.on.ui()}};
/* Daftar room yang sedang terbuka: host mengumumkan room-nya, semua yang ada di menu melihatnya */
export const LOBI={ch:null,ok:0,me:'',rooms:[],ui:null,busy:0,
 async tick(want,pub){if(!want){if(this.ch){const c=this.ch;this.ch=null;this.ok=0;this.rooms=[];try{NET.client.removeChannel(c)}catch(e){}}return}
  if(!this.ch){if(this.busy)return;this.busy=1;try{await NET.load();const ch=NET.client.channel('gaspol-lobi',{config:{broadcast:{self:false},presence:{key:NET.me}}});ch.on('presence',{event:'sync'},()=>this.ch===ch&&this.read());this.ch=ch;ch.subscribe(st=>{if(this.ch!==ch)return;if(st==='SUBSCRIBED'){this.ok=1;this.me='';setTimeout(()=>this.read(),400)}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){this.ok=2;this.ui&&this.ui()}})}catch(e){this.ch=null;if(this.ok!==2){this.ok=2;this.ui&&this.ui()}}this.busy=0;return}
  if(this.ok!==1)return;const k=pub?JSON.stringify(pub):'';if(k===this.me)return;this.me=k;try{const p=pub?this.ch.track(pub):this.ch.untrack();p&&p.catch&&p.catch(()=>this.me='?')}catch(e){this.me='?'}},
 read(){if(!this.ch)return;const st=this.ch.presenceState(),M=new Map();for(const id in st){if(id===NET.me)continue;const m=st[id][st[id].length-1];if(!m||!/^[A-Z0-9]{4,8}$/.test(m.c)||!Array.isArray(m.l)||!m.l.length)continue;const o=M.get(m.c);if(!o||m.t<o.t)M.set(m.c,m)}
  this.rooms=[...M.values()].sort((a,b)=>(a.l.length>3)-(b.l.length>3)||(a.s|0)-(b.s|0)||a.t-b.t).slice(0,20);this.ui&&this.ui()}};
