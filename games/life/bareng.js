// Main bareng: mini game untuk semua pemain, adu cepat berdua, dan kejadian antar pemain.
import {THREE,TAU,clamp,lerp,sst,VC,Bd,box,cyl,sph} from './core.js';
import {POSE,setMood} from './chars.js';
POSE.karung=(p,k)=>{const h=k.hop||0;p[0]=-.10+h*.12;p[1]=.10-h*.12;p[9]=p[12]=-.62-h*.5;p[10]=-.16;p[13]=.16;p[11]=p[14]=-.95;p[15]=p[17]=-.12;p[16]=p[18]=.2;p[6]=-.12;p[19]=h*.05};
POSE.keranjang=(p,k)=>{const u=k.up||0;p[0]=-.06+u*.06;p[9]=p[12]=lerp(-1.05,-2.85,u);p[10]=lerp(.18,.02,u);p[13]=-p[10];p[11]=p[14]=lerp(-.75,-.12,u);p[15]=p[17]=-.12;p[16]=p[18]=.2;p[6]=-.38};
const KEYS=['KeyA','KeyF','KeyJ','KeyL'],HURUF=['A','F','J','L'],acak=L=>L[Math.random()*L.length|0],rf=(a,b)=>a+Math.random()*(b-a);
export function bareng(C){const{$,PL,WL,PAGE,F,scene,run,wait,ask,hud,react,coins,spark,puff,SF,rp,FACE,TOP,LAND,TILES,fokus}=C,bayar=(p,v)=>{const a=v<0?-Math.min(p.money,-v):v;p.money+=a;return a};
 let tap=null;const box_=$('mg'),teks=t=>{const e=$('mgt');e.textContent=t||'';e.className=''};
 addEventListener('keydown',e=>{const i=KEYS.indexOf(e.code);if(!tap||i<0||e.repeat)return;e.preventDefault();const b=box_.children[i];if(b){b.classList.add('t');setTimeout(()=>b.classList.remove('t'),110);tap(i)}});
 function tombol(L,f){box_.replaceChildren();const kb=matchMedia('(pointer:fine)').matches;L.forEach((p,i)=>{const b=document.createElement('button'),m=document.createElement('img'),n=document.createElement('b'),s=document.createElement('i');b.style.setProperty('--k',p.c);m.src=FACE[p.k].ok;m.alt='';n.textContent=p.n;s.textContent='0';b.append(m,n,s);if(kb){const k=document.createElement('kbd');k.textContent=HURUF[i];b.append(k)}b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('t');setTimeout(()=>b.classList.remove('t'),110);tap?.(i)});box_.append(b)});document.body.classList.add('mg');tap=f}
 const tutupT=()=>{tap=null;document.body.classList.remove('mg');teks('')},skor=(i,t)=>{box_.children[i].querySelector('i').textContent=t};
 // simpan keadaan pemain di papan, lalu kembalikan setelah selesai
 const turun=()=>PL.map(p=>{const s={p,off:p.off,lane:p.lane,naik:p.naik,pose:p.pose,pos:[...p.ch.g.position],fam:p.fam?.map(f=>f.g.visible),ry:p.ry,v:p.v};p.v=0;p.bk.g.visible=false;p.fam?.forEach(f=>f.g.visible=false);p.ch.g.position.set(0,0,0);setMood(p.ch,'ok');return s}),
  naikLagi=S=>S.forEach(({p,off,lane,naik,pos,fam,ry,v})=>{p.off=off;p.lane=lane;p.naik=naik;p.ry=ry;p.v=v;p.pose='bike';p.bk.g.visible=true;p.fam?.forEach((f,i)=>f.g.visible=fam[i]);p.ch.g.position.set(...pos);p.ch.hop=p.ch.up=0;setMood(p.ch,'ok')});
 const hitung=async()=>{for(const n of['3','2','1']){$('num').textContent=n;$('num').className='on';SF.tick();await wait(.55);$('num').className='';await wait(.12)}$('num').textContent='Mulai!';$('num').className='on kc';SF.bell();wait(.6).then(()=>$('num').className='')};
 const lepasM=g=>{g.removeFromParent();g.traverse(o=>o.geometry?.dispose())};
 async function hasil(U,H,B,sat){// U: urutan [{p,x}], pemain dengan nilai sama dapat hadiah sama
  let r=0;U.forEach((u,i)=>{if(i&&U[i-1].x!==u.x)r=i;u.r=r;u.h=H[r]||0;u.b=B[r]||0});U.filter(u=>!u.r).forEach(({p})=>{setMood(p.ch,'happy');p.pose='cheer'});SF.win();const w=U.filter(u=>!u.r).map(u=>u.p.n);
  for(let i=0;i<3;i++){U.filter(u=>!u.r).forEach(({p})=>spark(p.g.position.x,p.g.position.y+1.7,p.g.position.z,22,undefined,1.3));await wait(.32)}await wait(.5);
  return ask(U[0].p,{g:'Hasil',k:'#e0262e',m:'happy',t:w.length>1?`${w.slice(0,-1).join(', ')} dan ${w.at(-1)} seri!`:`${w[0]} juara!`,d:'',h:U.map(u=>[u.r+1,u.p,sat(u.x),`+${rp(u.h)}${u.b?`  +${u.b}★`:''}`]),b:['Lanjut']}).then(()=>{U.forEach(u=>{u.p.money+=u.h;u.p.star+=u.b});SF.coin()})}
 // ---- balap karung di jalan petak ----
 async function karung(){await ask(PL[C.cur()],{g:'Semua main!',k:'#e0262e',t:'Balap karung 17-an!',d:'Tekan tombol warnamu tiap kaki menyentuh tanah. Paling dulu sampai garis finis, menang.',m:'happy',b:['Siap!']});
  const at=WL[0].at,s0=TILES[0].s+1.1,J=13.4,N=PL.length,S=turun(),X=PL.map((_,i)=>(i-(N-1)/2)*(N>3?.86:1.1)),gb=[];
  PL.forEach((p,i)=>{const b=new Bd().bare();b.add(box(.62,.62,.50,.14),'#c79a5e',0,.33,0,{g:.8}).add(box(.66,.09,.54,.04),'#a97c44',0,.64,0).add(box(.30,.20,.02,.006),p.c,0,.36,.255,{g:1});const m=b.mesh();m.castShadow=true;p.g.add(m);gb.push(m);p.lane=X[i];p.pose='karung';p.x_=0;p.air=0;p.done=0;p.naik=TOP-LAND-.02});
  const fg=new THREE.Group(),q=at(s0+J),b=new Bd().bare();for(const s of[-1,1])b.add(cyl(.05,.06,2.5,10),'#fff',0,1.25,s*1.5).add(sph(.1,10),'#ffd34f',0,2.55,s*1.5);for(let i=0;i<10;i++)b.add(box(.05,.34,.3,.01),i%2?'#fff':'#e0262e',0,2.15,-1.35+i*.3);for(let i=0;i<8;i++)for(let j=0;j<2;j++)b.add(box(.16,.015,.31,.003),(i+j)%2?'#2b2b33':'#fff',-.08+j*.16,.01,-1.1+i*.315);const fm=b.mesh();fm.castShadow=true;fg.add(fm);fg.position.set(q.x,TOP,q.z);fg.rotation.y=Math.atan2(-q.tz,q.tx);scene.add(fg);
  const pasang=()=>PL.forEach(p=>{const a=at(s0+p.x_);p.off={x:a.x,z:a.z,tx:a.tx,tz:a.tz}}),cam_=k=>{const m=PL.reduce((a,p)=>a+p.x_,0)/N,mx=Math.max(...PL.map(p=>p.x_)),a=at(s0+clamp(lerp(m,mx,.4)+1.2,1.5,J-1));F.x=lerp(F.x,a.x,k);F.z=lerp(F.z,a.z+.5,k)};
  pasang();{const a=at(s0+1.5);F.x=a.x;F.z=a.z+.5}F.y=.25;F.d=10.5;F.p=.50;await fokus(1);let mulai=false,sel=0,t0=0;
  tombol(PL,i=>{const p=PL[i];if(!mulai||p.done||p.air>0)return;p.air=.30;p.a0=p.x_;SF.step(i*2)});PL.forEach((_,i)=>skor(i,''));await hitung();mulai=true;
  await new Promise(res=>{const lok=()=>run(.5,(u,dt)=>{if(sel>1)return;t0+=dt;PL.forEach((p,i)=>{if(p.air>0){p.air=Math.max(0,p.air-dt);const u=1-p.air/.30;p.x_=p.a0+.56*u;p.ch.hop=Math.sin(u*Math.PI);p.naik=TOP-LAND-.02+p.ch.hop*.34;if(!p.air){p.ch.hop=0;puff(p.g.position.x,TOP+.05,p.g.position.z,'#e8d9b8',{vx:rf(-.4,.4),vy:.5});if(p.x_>=J&&!p.done){p.done=t0;skor(i,'Finis!');setMood(p.ch,'happy');p.pose='cheer';SF.coin();spark(p.g.position.x,p.g.position.y+1.6,p.g.position.z,20)}}}});pasang();cam_(1-Math.exp(-dt*4));if(!sel&&(PL.every(p=>p.done)||PL.filter(p=>!p.done).length<=1&&N>2||t0>32))sel=1}).then(()=>{if(sel){sel=2;res()}else lok()});lok()});
  tutupT();const U=PL.map(p=>({p,x:p.done?1000-Math.round(p.done*100)/100:Math.round(p.x_*100)/100})).sort((a,b)=>b.x-a.x);
  await hasil(U,[8,5,3,2],[2,1,1,0],x=>x>100?(1000-x).toFixed(1).replace('.',',')+' detik':'hampir!');await fokus(0);gb.forEach(lepasM);lepasM(fg);naikLagi(S);hud()}
 // ---- tangkap mangga ----
 async function mangga(){await ask(PL[C.cur()],{g:'Semua main!',k:'#ff9a1f',t:'Panen mangga!',d:'Tekan tombol warnamu untuk mengangkat keranjang tepat saat mangga jatuh. Awas, kelapa jangan ditangkap!',m:'happy',b:['Siap!']});
  const N=PL.length,at=WL[0].at,T0=TILES.reduce((a,t)=>t.z*1-Math.abs(t.x)*.25-Math.abs(t.tz)*6>a.z-Math.abs(a.x)*.25-Math.abs(a.tz)*6?t:a),sm=T0.s,arah=T0.tx<0?-1:1,S=turun(),X=PL.map((_,i)=>(i-(N-1)/2)*2.05),gr=[],YT=TOP+1.98;
  PL.forEach((p,i)=>{const a=at(sm+X[i]*arah);p.lane=0;p.off={x:a.x,z:a.z,tx:0,tz:1};p.ry=0;p.naik=TOP-LAND-.02;p.pose='keranjang';p.sk=0;p.tepat=0;p.angkat=0;p.x0=a.x;p.z0=a.z;
   const kb=new Bd().bare();kb.add(cyl(.33,.24,.26,14),'#c98d4b',0,0,0,{g:.8});for(let k=0;k<3;k++)kb.add(cyl(.335-.025*(2-k)*.8,.33-.025*(2-k)*.8,.035,14),'#a86f35',0,-.09+k*.1,0,{g:1});kb.add(cyl(.29,.29,.02,14),'#7a4c22',0,.125,0);const K=kb.mesh();K.castShadow=true;p.g.add(K);
   const mk=(L)=>{const b=new Bd().bare();L(b);const m=b.mesh();m.castShadow=true;m.visible=false;scene.add(m);return m},mg=mk(b=>b.add(sph(.19,14),'#ffb21e',0,0,0,{g:.9}).add(sph(.155,12),'#ff8a2a',.06,-.07,.03).add(cyl(.018,.018,.1,6),'#6b4423',0,.21,0).add(box(.17,.02,.09,.008),'#4fae3c',.09,.23,0,{rz:.4})),kl=mk(b=>b.add(sph(.23,14),'#6e4526',0,0,0,{g:.85}).add(sph(.045,8),'#2c1a0e',.07,.08,.195).add(sph(.045,8),'#2c1a0e',-.07,.08,.195).add(sph(.045,8),'#2c1a0e',0,-.03,.215));gr.push({p,K,mg,kl})});
  const dg=new THREE.Group(),b=new Bd().bare(),H0=['#3f9a35','#57b341','#6cc34a','#4aa63c'];for(let i=0;i<34;i++){const x=lerp(-N*1.15-1,N*1.15+1,(i%17)/16)+rf(-.2,.2);b.add(sph(rf(.55,.8),9),H0[i%4],x,4.35+rf(-.15,.5)+(i>16?.5:0),rf(-.7,.35),{g:.8})}for(let i=0;i<10;i++)b.add(sph(.15,10),'#ffb21e',rf(-N*1.1,N*1.1),3.62+rf(-.05,.15),.4);const dm=b.mesh();dg.add(dm);const c0=at(sm);dg.position.set(c0.x,TOP,c0.z);scene.add(dg);
  F.x=c0.x;F.y=1.55;F.z=c0.z;F.d=12.4;F.p=.20;await fokus(1);let main=false;
  tombol(PL,i=>{const p=PL[i];if(!main||p.angkat>-.16)return;p.angkat=.40;SF.tap()});await hitung();main=true;
  const urut=['m','m','k','m','m','m','k','m','m','k','m','m'];for(let i=urut.length-1;i>3;i--){const j=2+(Math.random()*(i-1)|0);[urut[i],urut[j]]=[urut[j],urut[i]]}
  PL.forEach(p=>p.angkat=-1);const gerak=dt=>gr.forEach(({p,K})=>{p.angkat-=dt;const w=p.angkat>0?1:0;p.ch.up=lerp(p.ch.up||0,w,1-Math.exp(-dt*26));K.position.set(0,lerp(1.02,1.90,p.ch.up),lerp(.42,.10,p.ch.up))});
  for(let n=0;n<urut.length;n++){const k=urut[n]==='k',f=lerp(1.35,.82,n/(urut.length-1));SF.wow();gr.forEach(o=>{o.b=k?o.kl:o.mg;o.st=0;o.b.visible=true;o.b.scale.setScalar(1)});
   await run(f*1.42,(u,dt)=>{gerak(dt);const t=u*1.42,y=TOP+3.75-(TOP+3.75-YT)*t*t;gr.forEach((o,i)=>{const p=o.p;if(o.st)return;o.b.position.set(p.x0,Math.max(y,TOP+.2),p.z0+.10);o.b.rotation.set(t*1.2,i+t*2,t*.8);
     if(p.angkat>0&&Math.abs(y-YT)<.30){o.st=1;o.b.visible=false;if(k){p.sk=Math.max(0,p.sk-1);setMood(p.ch,'sad');SF.lose()}else{p.sk++;p.tepat+=Math.abs(y-YT);setMood(p.ch,'happy');SF.coin()}skor(i,p.sk);spark(p.x0,YT+.1,p.z0+.2,k?6:12,k?['#6e4526','#a57a4c']:['#ffb21e','#ffe07a','#8bd45a'],.8)}
     else if(y<=TOP+.2){o.st=2;o.b.visible=false;for(let j=0;j<6;j++)puff(p.x0,TOP+.1,p.z0+.2,k?'#a57a4c':'#ffb21e',{vx:rf(-1,1),vy:rf(.6,1.6)});if(!k)setMood(p.ch,'sad')}})});
   gr.forEach(o=>o.b.visible=false);await run(.22,(u,dt)=>gerak(dt));PL.forEach(p=>setMood(p.ch,'ok'))}
  main=false;tutupT();const U=PL.map(p=>({p,x:p.sk})).sort((a,b)=>b.x-a.x);await hasil(U,[18,12,8,5],[2,1,1,0],x=>x+' mangga');await fokus(0);gr.forEach(o=>[o.K,o.mg,o.kl].forEach(lepasM));lepasM(dg);naikLagi(S);hud()}
 // ---- adu cepat berdua ----
 async function duel(p,q,o){const L=[p,q].sort((a,b)=>a.k-b.k);let w=null,cepat=false,nyala=false;await ask(p,{g:'Tantangan',k:'#e0262e',m:'wow',t:o.t,d:'Tunggu tulisan SEKARANG, lalu tekan tombolmu secepatnya. Kalau kecepetan, kalah.',b:['Siap!']});
  tombol(L,i=>{if(w)return;if(nyala)w=L[i];else{w=L[1-i];cepat=true}});box_.querySelectorAll('i').forEach(e=>e.textContent='');teks('Tunggu…');let t=rf(1.4,3.6);while(t>0&&!w){await wait(.05);t-=.05}if(!w){nyala=true;teks('SEKARANG!');$('mgt').className='on';SF.bell();let s=0;while(!w&&s<4){await wait(.03);s+=.03}w??=acak(L)}
  const k=w===p?q:p;SF.win();teks(cepat?`${k.n} kecepetan!`:`${w.n} paling cepat!`);setMood(w.ch,'happy');setMood(k.ch,'sad');w.pose='bcheer';k.pose='bsad';spark(w.g.position.x,w.g.position.y+1.5,w.g.position.z,24);await wait(1.5);tutupT();w.money+=o.v||0;w.star+=o.s||0;hud();await ask(w,{g:'Menang',k:'#2fb463',m:'happy',t:`${w.n} menang!`,d:o.d,v:o.v,s:o.s});setMood(k.ch,'ok');w.pose=k.pose='bike'}
 // ---- kejadian antar pemain ----
 const lain=p=>PL.filter(q=>q!==p),pilih=async(p,o)=>{const L=lain(p);return L[await ask(p,{g:'Bareng',k:'#7a4fc0',m:'ok',...o,b:L.map(q=>[q.n,o.hq,q])})]},senang=(...L)=>{L.forEach(q=>{setMood(q.ch,'happy');q.pose='bcheer';spark(q.g.position.x,q.g.position.y+1.5,q.g.position.z,16)});SF.win();hud();return wait(1.1).then(()=>L.forEach(q=>{setMood(q.ch,'ok');q.pose='bike'}))};
 const semua=async(p,o,f)=>{const i=await ask(p,{g:'Bareng',k:'#7a4fc0',m:'happy',...o});await f(i)},
  arisan=(t,d,v)=>async p=>{const pot=[];await ask(p,{g:'Bareng',k:'#7a4fc0',m:'wow',t,d:`${d} Semua setor ${rp(v)}, satu nama keluar.`,b:['Kocok!']});let s=0;PL.forEach(q=>s-=bayar(q,-v));hud();SF.wow();for(let i=0;i<9;i++){teks(PL[i%PL.length].n);SF.tick();await wait(.10+i*.022)}const w=acak(PL);teks(w.n+'!');w.money+=s;coins(w,12);await senang(w);teks('');await ask(w,{g:'Arisan',k:'#2fb463',m:'happy',t:`${w.n} dapat arisan!`,d:'Yang lain tepuk tangan sambil menghitung giliran berikutnya.',v:s})},
  berdua=(o,a,b)=>async p=>{const q=await pilih(p,o);p.star+=a.s||0;p.money+=a.v||0;q.star+=b.s||0;q.money+=b.v||0;await senang(p,q)},
  tantang=(o,h)=>async p=>{const q=lain(p).length>1?await pilih(p,{...o,hq:'Tantang'}):lain(p)[0];await duel(p,q,{...o,...h,d:h.d})},
  traktir=(t,d,v,s,ya,no)=>async p=>{const c=Math.min(p.money,v*lain(p).length);await semua(p,{t,d,b:[[ya,`−${c} rb, kamu +${s}★, semua teman +2★`],[no,'+1★']]},async i=>{if(i){p.star+=1;hud();return}p.money-=c;p.star+=s;lain(p).forEach(q=>q.star+=2);await senang(...PL)})};
 const D={1:[
   berdua({t:'Teman lupa bawa bekal',d:'Bekalmu cukup buat berdua. Mau dibagi ke siapa?',hq:'Kamu +2★, dia +3 rb'},{s:2},{v:3}),
   berdua({t:'Tukaran stiker',d:'Stiker dobelmu akhirnya ada gunanya. Tukaran dengan siapa?',hq:'Kalian +1★ dan +2 rb'},{s:1,v:2},{s:1,v:2}),
   tantang({t:'Adu cepat ke gerbang!',d:'Yang kalah bawakan tas. Mau menantang siapa?'},{v:6,s:1,d:'Tasnya dibawakan sampai kelas. Senyumnya lebar sekali.'}),
   async p=>{await semua(p,{t:'Kamu ulang tahun!',d:'Semua teman patungan kado, lalu tiup lilin bareng.',b:['Tiup lilin']},async()=>{lain(p).forEach(q=>{p.money-=bayar(q,-2);q.star+=1});p.star+=1;await senang(...PL)})}],
  3:[traktir('Hari gajian!','Teman-teman melirik ke arahmu sejak pagi.',4,5,'Traktir semua','Pura-pura rapat'),
   berdua({t:'Proyek bareng',d:'Klien minta dua orang. Siapa rekanmu?',hq:'Kalian +10 rb'},{v:10},{v:10}),
   tantang({t:'Final futsal kantor!',d:'Adu penalti penentuan. Siapa lawanmu?'},{v:10,s:1,d:'Pialanya kecil, tapi dipajang di meja paling depan.'}),
   arisan('Arisan kantor','Namanya ditulis di kertas, dikocok dalam gelas kopi.',6)],
  4:[arisan('Arisan keluarga besar','Kue sudah habis sebelum nama dikocok.',10),
   berdua({t:'Titip jaga rumah',d:'Kamu mudik seminggu. Kunci rumah dititip ke siapa?',hq:'Kamu +3★, dia +10 rb'},{s:3},{v:10}),
   tantang({t:'Lomba masak RT!',d:'Nasi goreng lawan nasi goreng. Siapa lawanmu?'},{v:14,s:1,d:'Jurinya minta tambah dua kali.'}),
   traktir('Syukuran kecil','Tikar sudah digelar, tinggal undang tetangga.',4,6,'Undang semua','Makan sendiri')],
  5:[tantang({t:'Catur di pos ronda',d:'Kopinya sudah tiga gelas. Siapa lawanmu?'},{s:4,d:'Skakmat! Papannya langsung disusun lagi.'}),
   berdua({t:'Kirim rantang',d:'Masakanmu kebanyakan. Kirim ke siapa?',hq:'Kamu +3★, dia +2★'},{s:3},{s:2}),
   berdua({t:'Foto bareng sahabat lama',d:'Gayanya masih sama seperti waktu SD. Foto dengan siapa?',hq:'Kalian +3★'},{s:3},{s:3}),
   async p=>{await semua(p,{t:'Reuni di teras rumah',d:'Semua datang bawa cerita lama yang makin dilebihkan.',b:['Gelar tikar']},async()=>{PL.forEach(q=>q.star+=2);await senang(...PL)})}]};
 let T=[];const kejadian=async p=>{if(!T.length)T=[...D[PAGE]];await T.splice(Math.random()*T.length|0,1)[0](p)};
 return{MAIN:{1:karung,4:mangga}[PAGE],kejadian,duel,karung,mangga,D}}
