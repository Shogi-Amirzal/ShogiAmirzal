// Online: Supabase Realtime (broadcast + presence, tidak menyimpan data)
const URL_='https://whxglpmudiknueuzdovi.supabase.co',KEY='sb_publishable_-CE2t1csb5IsiAxTF8XT-g_BPixEX_s';
export const NET={mode:null,code:'',ch:null,client:null,me:Math.random().toString(36).slice(2,10),lobby:[],started:false,jt:0,info:{},on:{},
 load(){if(this.client)return Promise.resolve();return new Promise((ok,bad)=>{const go=()=>{try{this.client=window.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:30}}});ok()}catch(e){bad(e)}};if(window.supabase)return go();const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=go;s.onerror=()=>bad(new Error('load'));document.head.appendChild(s)})},
 send(t,d){if(this.ch)this.ch.send({type:'broadcast',event:'m',payload:{t,f:this.me,d}})},
 async join(code,mode){await this.load();return new Promise((ok,bad)=>{const ch=this.client.channel('cloudrush2-'+code,{config:{broadcast:{self:false},presence:{key:this.me}}});let done=false;
  ch.on('broadcast',{event:'m'},m=>{const p=m.payload||{};try{this.on.msg&&this.on.msg(p.t,p.d,p.f)}catch(e){console.warn(e)}});ch.on('presence',{event:'sync'},()=>this.sync());
  const to=setTimeout(()=>{if(!done){done=true;this.client.removeChannel(ch);bad(new Error('timeout'))}},12000);
  ch.subscribe(st=>{if(done)return;if(st==='SUBSCRIBED'){done=true;clearTimeout(to);this.ch=ch;this.code=code;this.mode=mode;this.lobby=[];this.hadHost=false;this.jt=Date.now();this.track();ok()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){done=true;clearTimeout(to);this.client.removeChannel(ch);bad(new Error(st))}})})},
 track(){if(this.ch)this.ch.track({role:this.mode,t:this.jt,...this.info})},
 leave(){if(this.ch)this.client.removeChannel(this.ch);this.ch=null;this.mode=null;this.started=false;this.lobby=[];this.on.ui&&this.on.ui()},
 sync(){if(!this.ch)return;const st=this.ch.presenceState(),all=Object.keys(st).map(k=>({id:k,...st[k][st[k].length-1]})),host=all.filter(p=>p.role==='host').sort((a,b)=>a.t-b.t)[0];
  if(this.mode==='guest'){if(host)this.hadHost=true;else if(this.hadHost){this.leave();this.on.lost&&this.on.lost('Host keluar dari room');return}}
  if(!host){this.lobby=[];return this.on.ui&&this.on.ui()}
  this.lobby=[host,...all.filter(p=>p.role==='guest').sort((a,b)=>a.t-b.t).slice(0,3)];
  if(this.mode==='guest'&&all.length>1&&all.some(p=>p.id===this.me)&&!this.lobby.some(p=>p.id===this.me)){this.leave();this.on.lost&&this.on.lost('Room penuh (maks 4 pemain)');return}
  this.on.peers&&this.on.peers(all.map(p=>p.id));this.on.ui&&this.on.ui()}};
