/* Cloud Hop!: efek ability & suara khas hero, podium juara, dan mini game.
   Dipanggil dari index.html: var PLAY=CHPlay(env). Semua efek hanya visual, jadi bisa dijalankan juga di HP tamu online. */
window.CHPlay=function(E){'use strict';
var THREE=E.THREE,V3=THREE.Vector3,scene=E.scene,emit=E.emit,mesh=E.mesh,std=E.std,C=E.C,run=E.run,wait=E.wait,AU=E.AU,NET=E.NET,$=E.$;
var G=new THREE.Group();scene.add(G);
function glow(c,o){return new THREE.MeshBasicMaterial({color:C(c),transparent:true,opacity:o===undefined?.9:o,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false})}
function gone(m){G.remove(m);m.traverse(function(o){if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.material&&!o.material.userData.keep){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
function tmp(o,dur,fn,delay){o.visible=false;G.add(o);var d=delay||0;return run(function(dt,el){if(el<d)return false;o.visible=true;var t=Math.min(1,(el-d)/dur);fn(o,t,dt);if(t>=1){gone(o);return true}return false})}
function out(t){return 1-Math.pow(1-t,3)}
function cam(){return E.cam()}
function ringAt(P,c,r0,r1,dur,delay,w){var m=new THREE.Mesh(new THREE.RingGeometry(1-(w||.18),1,44),glow(c));m.rotation.x=-Math.PI/2;m.position.copy(P);return tmp(m,dur,function(o,t){o.scale.setScalar(r0+(r1-r0)*out(t));o.material.opacity=.95*(1-t)},delay)}

/* ---------- efek ability: k = jenis hero, p = pemain, tg = sasaran, own = perangkat yang mengatur gerak ---------- */
var FX={
 /* King Lion: tiga cakaran emas */
 cat:function(p,tg,s){var P=p.g.position,a0=p.g.rotation.y,X=P.x+Math.sin(a0)*.95*s,Z=P.z+Math.cos(a0)*.95*s;
  function claw(){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');[0,1,2].forEach(function(i){var o=48+i*62;x.beginPath();x.moveTo(o+52,10);x.quadraticCurveTo(o+44,150,o-34,246);x.quadraticCurveTo(o+22,138,o+52,10);x.closePath();x.lineWidth=12;x.strokeStyle='#e2670c';x.lineJoin='round';x.stroke();x.fillStyle='#fff3b0';x.fill()});var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;var m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.renderOrder=11;return m}
  [0,1,2].forEach(function(i){tmp(claw(),.46,function(o,t){var k=out(Math.min(1,t/.3)),d=i%2?-1:1;o.position.set(X,P.y+(.85+.25*(1-k))*s,Z);o.material.rotation=i===2?-.25:0;o.scale.set(d*1.15*s*(.6+.4*k)*(i===2?1.2:1),1.25*s*k*(i===2?1.2:1),1);o.material.opacity=t>.55?(1-t)/.45:1},.12+i*.27);
   setTimeout(function(){AU.noise(.16,.32,2600+i*500,700);E.shake(i===2?.2:.08);emit(new V3(X,P.y+.8*s,Z),['#ffd166','#fff3b0','#ff9a3c'],10+i*6,3,1.4,2,.2*s,.6)},130+i*270)});return wait(1.15)},
 /* Dragon King: semburan api panjang ke sasaran */
 dragon:function(p,tg,s){var q=tg[0],A=p.g.position.clone(),B=(q||p).g.position.clone(),L=A.distanceTo(B)||1,dir=B.clone().sub(A).normalize();p.hold=performance.now()+2300;p.yaw=p.yawT=Math.atan2(dir.x,dir.z);A.addScaledVector(dir,.55*s);A.y+=.95*s;B.y+=.5*s;
  return wait(.35).then(function(){AU.noise(1.1,.5,300,1700);AU.tone(90,1,'sawtooth',.12,0,0,55);var hit=false,N=E.lite()?5:9;
   return run(function(dt,el){var pr=Math.min(1,el/.35),n=Math.min(N,Math.ceil(dt*60*N/2));for(var i=0;i<n;i++){var u=Math.random()*pr,sp=.06+u*.42*s,x=new V3(A.x+(B.x-A.x)*u+(Math.random()-.5)*sp,A.y+(B.y-A.y)*u+Math.sin(Math.PI*u)*.25*Math.min(3,L)*.4+(Math.random()-.5)*sp,A.z+(B.z-A.z)*u+(Math.random()-.5)*sp);
     emit(x,u<.35?['#fff6c8','#ffd84d','#ffb52e']:['#ffb52e','#ff7a1f','#ff3d1f'],1,.35,.25,-.6,(.24+u*.5)*s,.34)}
    if(pr>=1&&!hit&&q){hit=true;E.shake(.22);q.so=-.3;q.sv=0;ringAt(new V3(B.x,B.y-.4*s,B.z),'#ff7a1f',.3*s,1.9*s,.55);emit(B,['#fff2a8','#ff9a3c','#ff5d3c','#5a3a3a'],34,3,2.2,1.5,.42*s,.8)}
    return el>1.05})})},
 /* Captain Whale: semburan air dari kepala dan ombak melingkar */
 whale:function(p,tg,s){var P=p.g.position;AU.noise(1.1,.35,700,3200);for(var i=0;i<3;i++)ringAt(new V3(P.x,P.y+.06,P.z),i%2?'#8fdcff':'#1f9dff',.4*s,(1.6+i*.35)*s,.9,i*.22,.26);
  return run(function(dt,el){var n=Math.ceil(dt*150);if(el<1)for(var i=0;i<n;i++)emit(new V3(P.x+(Math.random()-.5)*.1*s,P.y+1*s,P.z+(Math.random()-.5)*.1*s),['#ffffff','#9fe2ff','#4fc0ff'],1,.9*s,4.2*s,9*s,.2*s,.85,.2);return el>1.25})},
 /* Snow Wolf: lolongan bergelombang dan garis angin kencang */
 wolf:function(p,tg,s){var P=p.g.position;for(var i=0;i<4;i++){(function(i){var m=new THREE.Mesh(new THREE.TorusGeometry(1,.045,6,36),glow('#3f8dff'));m.position.set(P.x,P.y+1*s,P.z);tmp(m,.75,function(o,t){o.quaternion.copy(cam().quaternion);o.position.y=P.y+(1+t*.8)*s;o.scale.setScalar((.15+1.1*out(t))*s);o.material.opacity=.8*(1-t)},.1+i*.2)})(i)}
  var a=p.g.rotation.y;for(var j=0;j<14;j++){(function(j){var m=new THREE.Mesh(new THREE.CylinderGeometry(.018*s,.018*s,1.1*s,5),glow(j%3?'#ffffff':'#4d9bff'));m.rotation.set(Math.PI/2,0,-a);var ox=(Math.random()-.5)*1.5*s,oy=(.15+Math.random()*1.1)*s;
    tmp(m,.32,function(o,t){var d=(1.8-3.6*t)*s;o.position.set(P.x+Math.sin(a)*d+Math.cos(a)*ox,P.y+oy,P.z+Math.cos(a)*d-Math.sin(a)*ox);o.material.opacity=Math.sin(Math.PI*t)*.9},.75+j*.035)})(j)}
  setTimeout(function(){AU.noise(.6,.3,500,2600)},750);return wait(1.35)},
 /* Warlord Bear: enam lempeng besi mengunci jadi perisai */
 bear:function(p,tg,s){var P=p.g.position,W=new THREE.Group(),L=[];for(var i=0;i<6;i++){var q=mesh(new THREE.CylinderGeometry(.34,.34,.07,6),std('#5b6478',{metalness:.55,roughness:.32,emissive:C('#2b4a78'),emissiveIntensity:.5}),0,0,0),rim=new THREE.Mesh(new THREE.TorusGeometry(.33,.035,5,6),std('#ffc64a',{metalness:.5,roughness:.3,emissive:C('#8a5a00'),emissiveIntensity:.5}));rim.rotation.x=Math.PI/2;rim.rotation.z=Math.PI/6;rim.position.y=.04;q.add(rim);W.add(q);L.push(q)}
  W.scale.setScalar(s);var clang=false;tmp(W,1.5,function(o,t){o.position.set(P.x,P.y+.62*s,P.z);var k=Math.min(1,t/.42);k=k*k*(3-2*k);L.forEach(function(q,i){var a=i/6*6.283+t*3.2,r=3.2-2.35*k;q.position.set(Math.sin(a)*r,(1-k)*1.6*(i%2?1:.2)+(i%2?.16:-.12),Math.cos(a)*r);q.rotation.set(Math.PI/2,0,-a,'YXZ');q.rotation.y=a;q.rotation.z=0;q.scale.setScalar(t>.85?Math.max(.01,(1-t)/.15):.4+.6*k)});
    if(k>=1&&!clang){clang=true;AU.tone(880,.5,'triangle',.16,0,0,860);AU.tone(1320,.45,'square',.05,0,0,1290);AU.hit(1);E.shake(.12);emit(new V3(P.x,P.y+.7*s,P.z),['#ffffff','#ffd166','#9ff0ff'],26,3,1,2,.2*s,.6)}});return wait(1.45)},
 /* Mammoth: melompat lalu menghentak, tanah bergelombang */
 elephant:function(p,tg,s,own){var P=p.g.position,y0=P.y,done=false;if(own)p.busy=true;return run(function(dt,el){var t=Math.min(1,el/.62);if(own)P.y=y0+Math.sin(Math.PI*Math.pow(t,1.25))*1.25*s;if(t<1)return false;
    if(!done){done=true;if(own){P.y=y0;p.busy=false;p.so=-.45;p.sv=0;tg.forEach(function(q){q.so=.28;q.sv=0})}E.shake(.5);AU.noise(1.2,.35,200,60);AU.tone(70,.5,'sine',.4,0,0,32);for(var i=0;i<4;i++)ringAt(new V3(P.x,y0+.08,P.z),i%2?'#ffc061':'#a8642a',.4*s,(3.2+i*1.1)*s,.95,i*.11,.12);
     for(i=0;i<16;i++){var a=i/16*6.283;emit(new V3(P.x+Math.cos(a)*.7*s,y0+.1,P.z+Math.sin(a)*.7*s),['#d8c09a','#b58b5c','#ffffff'],3,2.2,1.1,2.4,.42*s,.9)}}return el>1.25})},
 /* Turbo Turtle: berputar di dalam tempurung cahaya */
 turtle:function(p,tg,s,own){var P=p.g.position,r0=p.g.rotation.y,m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),glow('#2fd06a',.2)),w=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.01,1)),new THREE.LineBasicMaterial({color:C('#1fae52'),transparent:true,toneMapped:false}));m.add(w);if(own)p.busy=true;AU.noise(1,.25,500,1900);
  tmp(m,1.35,function(o,t){o.position.set(P.x,P.y+.45*s,P.z);o.rotation.y=t*7;var k=t<.25?out(t/.25):t>.85?1+(t-.85)*2:1+.04*Math.sin(t*30);o.scale.set(1.12*s*k,.98*s*k,1.12*s*k);var f=t>.85?(1-t)/.15:1;o.material.opacity=.24*f;w.material.opacity=.95*f});
  return run(function(dt,el){var t=Math.min(1,el/1.1);if(own)p.g.rotation.y=r0+(t*t*(3-2*t))*Math.PI*8;var a=el*16;emit(new V3(P.x+Math.cos(a)*.95*s,P.y+.2*s,P.z+Math.sin(a)*.95*s),['#b6ff8a','#eaffc0','#5fd06a'],1,.35,1,.4,.24*s,.6);if(t<1)return false;if(own){p.g.rotation.y=r0;p.busy=false}return el>1.3})},
 /* Night Owl: layar meredup, bulan terbit, bintang mengitari */
 owl:function(p,tg,s){var P=p.g.position,d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(circle at 50% 50%,rgba(16,14,70,.12),rgba(10,8,52,.78));opacity:0;transition:opacity .4s';document.body.appendChild(d);requestAnimationFrame(function(){d.style.opacity=1});setTimeout(function(){d.style.opacity=0},1250);setTimeout(function(){d.remove()},1750);
  var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,250,214,1)');g.addColorStop(.5,'rgba(255,244,190,1)');g.addColorStop(.56,'rgba(200,205,255,.45)');g.addColorStop(1,'rgba(150,160,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='rgba(222,206,150,.6)';[[52,50,8],[76,60,6],[60,80,7],[80,82,4]].forEach(function(k){x.beginPath();x.arc(k[0],k[1],k[2],0,7);x.fill()});
  var W=new THREE.Group(),mo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false})),st=[];mo.renderOrder=11;W.add(mo);for(var i=0;i<8;i++){var o=new THREE.Mesh(new THREE.OctahedronGeometry(.09,0),glow(i%2?'#ffd23d':'#8f9bff'));o.scale.y=1.5;W.add(o);st.push(o)}
  AU.arp([523,659,880,1175],.16,'sine',.1);
  tmp(W,1.6,function(o,t){o.position.set(P.x,P.y,P.z);var f=t<.2?t/.2:t>.8?(1-t)/.2:1;mo.material.opacity=f;mo.scale.setScalar(1.5*s);mo.position.y=(1.5+.65*out(Math.min(1,t/.5)))*s;st.forEach(function(q,i){var a=i/8*6.283+t*5;q.position.set(Math.cos(a)*1.05*s,(.7+.3*Math.sin(a*2))*s,Math.sin(a)*1.05*s);q.rotation.y=t*9;q.scale.set(s*f,1.5*s*f,s*f)})});return wait(1.55)}};
/* ---------- adu singkat dua hero di petak yang sama: ambil jarak, menyerbu, bergulat dalam gumpalan debu, lalu pecah ---------- */
function comic(txt,c){var k=document.createElement('canvas');k.width=k.height=256;var x=k.getContext('2d');x.translate(128,128);x.beginPath();for(var i=0;i<24;i++){var a=i/24*6.283,r=i%2?78:122-(i*37%22);x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle=c;x.fill();x.lineWidth=9;x.strokeStyle='#fff';x.lineJoin='round';x.stroke();x.rotate(-.12);x.font='800 62px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#3a1f4d';x.strokeText(txt,0,6);x.fillStyle='#fff';x.fillText(txt,0,6);var tx=new THREE.CanvasTexture(k);tx.encoding=THREE.sRGBEncoding;var m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.renderOrder=12;return m}
var puffG=null;
function fight(pi,qi,sh,own){var p=E.players()[pi],q=E.players()[qi];if(!p||!q)return wait(.2);if(own)NET.ui1('fight',[pi,qi,sh]);var s=E.map().pawnScale,O=p.g.position.clone().add(q.g.position).multiplyScalar(.5),R=new V3(1,0,0).applyQuaternion(cam().quaternion);O.y=Math.min(p.g.position.y,q.g.position.y);R.y=0;R.normalize();
 var pa=p.g.position.clone(),qa=q.g.position.clone(),pl=O.clone().addScaledVector(R,-1.25*s),ql=O.clone().addScaledVector(R,1.25*s),fy=Math.atan2(R.x,R.z),up=p.g.userData,uq=q.g.userData,bd=(E.map().badges||[]).filter(function(b){return b.position&&b.parent&&b.parent.position.distanceTo(O)<3*s});bd.forEach(function(b){b.material.opacity=0});E.zoom(.5);
 function set(o,A,B,e,h){o.position.set(A.x+(B.x-A.x)*e,A.y+(B.y-A.y)*e+h,A.z+(B.z-A.z)*e)}
 if(own){p.yaw=p.yawT=fy;q.yaw=q.yawT=fy+Math.PI}
 /* 1. mundur ambil ancang-ancang, saling melotot */
 return run(function(dt,el){var t=Math.min(1,el/.42);if(own){var h=Math.sin(Math.PI*t)*.55*s;set(p.g,pa,pl,out(t),h);set(q.g,qa,ql,out(t),h);p.g.rotation.y+=Math.atan2(Math.sin(fy-p.g.rotation.y),Math.cos(fy-p.g.rotation.y))*Math.min(1,dt*14);q.g.rotation.y+=Math.atan2(Math.sin(fy+Math.PI-q.g.rotation.y),Math.cos(fy+Math.PI-q.g.rotation.y))*Math.min(1,dt*14)}return t>=1})
 .then(function(){if(own){voice(p.ch.k,'pick');if(up.sk)up.cr=true;if(uq.sk)uq.cr=true}var v=comic('VS','#6d57b5');AU.tone(180,.35,'sawtooth',.08,0,0,320);tmp(v,.62,function(o,t){o.position.set(O.x,O.y+1.75*s,O.z);var k=t<.25?out(t/.25)*1.15:1;o.scale.setScalar(1.25*s*k);o.material.opacity=t>.8?(1-t)/.2:1});return wait(.62)})
 /* 2. menyerbu ke tengah */
 .then(function(){if(own){up.cr=uq.cr=false}return run(function(dt,el){var t=Math.min(1,el/.18),e=t*t;if(own){set(p.g,pl,O,e*.78,Math.sin(Math.PI*t)*.3*s);set(q.g,ql,O,e*.78,Math.sin(Math.PI*t)*.3*s)}return t>=1})})
 /* 3. gumpalan debu, bintang, dan tulisan komik */
 .then(function(){E.shake(.3);AU.hit(1);if(!puffG){puffG=new THREE.IcosahedronGeometry(1,2);puffG.userData.keep=true}var W=new THREE.Group(),L=[],mt=[std('#fff8ea',{roughness:1}),std('#efdcc0',{roughness:1})],T9=1.35;
  for(var i=0;i<13;i++){var m=new THREE.Mesh(puffG,mt[i%2]);m.userData={a:i*2.4,y:((i*37)%100)/100,r:.45+((i*53)%100)/100*.5,z:.34+((i*29)%100)/100*.24};W.add(m);L.push(m)}
  var st=[];for(i=0;i<6;i++){var o=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),glow(i%2?'#ffd23d':'#ff7a5c',1));W.add(o);st.push(o)}
  tmp(W,T9,function(o,t){o.position.copy(O);var g=t<.12?out(t/.12):t>.88?1+(t-.88)*3:1,f=t>.88?Math.max(.01,(1-t)/.12):1;L.forEach(function(m,i){var u=m.userData,a=u.a+t*(i%2?9:-7),w=1+.22*Math.sin(t*34+i*2);m.position.set(Math.cos(a)*u.r*s*g,(.25+u.y*1.05+.08*Math.sin(t*28+i))*s,Math.sin(a)*u.r*s*g);m.scale.setScalar(u.z*s*w*g*f)});st.forEach(function(m,i){var a=i/6*6.283+t*11;m.position.set(Math.cos(a)*1.25*s,(.75+.5*Math.sin(a*2+t*9))*s,Math.sin(a)*1.25*s);m.rotation.y=t*14;m.scale.setScalar(s*f)})});
  [['POW!','#cf4a3e',-.75,1.35],['BAM!','#3d7dba',.8,1.0],['DUK!','#27a567',-.1,1.75]].forEach(function(w,i){var m=comic(w[0],w[1]);tmp(m,.5,function(o,t){o.position.copy(O).addScaledVector(R,w[2]*s);o.position.y+=w[3]*s;var k=t<.3?out(t/.3)*1.2:1.2-.2*Math.min(1,(t-.3)/.2);o.scale.setScalar(1.15*s*k);o.material.opacity=t>.75?(1-t)/.25:1},.10+i*.36)});
  var nx=0;return run(function(dt,el){if(el>nx&&el<T9-.15){nx+=.17;AU.hit(.6);AU.noise(.09,.2,1500+Math.random()*1500,500);E.shake(.12);emit(new V3(O.x+(Math.random()-.5)*s,O.y+(.4+Math.random())*s,O.z+(Math.random()-.5)*s),['#ffffff','#ffd166','#ff8a5c'],6,2.6,1.6,3,.24*s,.5)}
   if(own){var a=el*13,k=.42*s;p.g.position.set(O.x+Math.cos(a)*k,O.y+(.35+.3*Math.sin(el*21))*s,O.z+Math.sin(a)*k);q.g.position.set(O.x-Math.cos(a)*k,O.y+(.35+.3*Math.cos(el*19))*s,O.z-Math.sin(a)*k);p.g.rotation.y+=dt*15;q.g.rotation.y-=dt*17;p.g.rotation.z=Math.sin(el*24)*.5;q.g.rotation.z=Math.cos(el*22)*.5}return el>=T9})})
 /* 4. pecah: pemenang mendarat, yang kalah terpental (gerak lanjutannya diatur index.html) */
 .then(function(){E.shake(.45);AU.hit(1);AU.noise(.4,.4,500,120);ringAt(new V3(O.x,O.y+.08,O.z),'#ffffff',.4*s,2.5*s,.5);emit(new V3(O.x,O.y+.6*s,O.z),['#fff8ea','#efdcc0','#ffd166'],36,3.6,2.4,3,.42*s,.8);if(own){p.g.rotation.z=q.g.rotation.z=0;p.g.rotation.y=fy;p.yaw=p.yawT=fy;p.so=-.35;p.sv=0}var pt=p.g.position.clone(),qt=q.g.position.clone(),pb=sh?pl:pa;
  if(sh){AU.tone(880,.5,'triangle',.16,0,0,860);ringAt(new V3(qa.x,qa.y+.7*s,qa.z),'#5ee7ff',.4*s,1.9*s,.7)}
  return run(function(dt,el){var t=Math.min(1,el/.3);if(own){set(p.g,pt,pb,t,Math.sin(Math.PI*t)*(sh?.9:.4)*s);set(q.g,qt,qa,t,Math.sin(Math.PI*t)*.3*s)}return t>=1})})
 .then(function(){E.zoom(1);bd.forEach(function(b){b.material.opacity=1});if(own&&sh){up.sadT=1.2}})}
/* kind: gerak efek hero lain, dipakai saat Attack berubah jadi Shield */
function abil(pi,tis,own,kind){var p=E.players()[pi],k=kind||(p&&p.ch.k);if(!p||!FX[k])return wait(.3);if(own)NET.ui1('abil',[pi,tis,kind||'']);E.zoom(.66);var tg=(tis||[]).map(function(i){return E.players()[i]}).filter(Boolean),u=p.g.userData;if(own){voice(p.ch.k,'abil');if(u.sk&&k!=='elephant'&&k!=='turtle')u.rdyT=1.4}return wait(.25).then(function(){return FX[k](p,tg,E.map().pawnScale*1.12,own)}).then(function(){E.zoom(1)})}

/* ---------- suara khas tiap hero (disintesis, tanpa berkas audio) ---------- */
var shp=null;
function vox(o){var c=AU.ctx;if(!c||AU.muted)return;var t=c.currentTime+(o.at||0)+.01,d=o.d,g=c.createGain(),bus=AU.sfxb;if(!shp){shp=new Float32Array(257);for(var i=0;i<257;i++){var x=i/128-1;shp[i]=Math.tanh(x*3)}}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v,t+(o.a||.04));g.gain.setValueAtTime(o.v,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 var mix=c.createGain();(o.f||[[600,1.2]]).forEach(function(f){var b=c.createBiquadFilter();b.type=f[2]||'bandpass';b.frequency.setValueAtTime(f[0],t);if(f[3])b.frequency.exponentialRampToValueAtTime(f[3],t+d*.45);if(f[4])b.frequency.exponentialRampToValueAtTime(f[4],t+d);b.Q.value=f[1];mix.connect(b);b.connect(g)});
 function pitch(p,m){p.setValueAtTime(o.p[0][1]*m,t);for(var i=1;i<o.p.length;i++)p.exponentialRampToValueAtTime(o.p[i][1]*m,t+o.p[i][0]*d)}
 var end=t+d+.05,src=mix;if(o.dist){var w=c.createWaveShaper();w.curve=shp;w.connect(mix);src=w}
 (o.det||[1]).forEach(function(m){var os=c.createOscillator(),og=c.createGain();og.gain.value=1/(o.det||[1]).length;os.type=o.w||'sawtooth';pitch(os.frequency,m);if(o.vib){var l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(end)}os.connect(og);og.connect(src);os.start(t);os.stop(end)});
 if(o.n){var ns=c.createBufferSource(),ng=c.createGain();ns.buffer=AU.nb;ns.loop=true;ng.gain.value=o.n;ns.connect(ng);ng.connect(mix);ns.start(t);ns.stop(end)}
 if(o.am){var al=c.createOscillator(),ag=c.createGain(),am=c.createGain();am.gain.value=1-o.am[1]/2;al.frequency.value=o.am[0];ag.gain.value=o.am[1]/2;al.connect(ag);ag.connect(am.gain);g.connect(am);am.connect(bus);al.start(t);al.stop(end)}else g.connect(bus)}
function up(o,k,x){var q=Object.assign({},o,x||{});q.p=o.p.map(function(a){return[a[0],a[1]*k]});return q}
var ROAR={d:1.05,v:.5,a:.09,dist:1,det:[1,1.012,.5],p:[[0,95],[.25,165],[.7,130],[1,70]],f:[[420,1,'lowpass',1500,380],[900,2]],n:.5,am:[27,.55]},
 VO={cat:ROAR,
  dragon:{d:1.25,v:.5,a:.06,dist:1,det:[1,.5,1.5],p:[[0,130],[.2,210],[.55,120],[1,48]],f:[[700,1,'lowpass',2300,300],[1500,1.4]],n:.9,am:[34,.4]},
  whale:{d:1.5,v:.34,a:.2,w:'sine',det:[1,2.01],p:[[0,190],[.35,430],[.6,300],[1,520]],f:[[1800,.5,'lowpass']],vib:[5,28]},
  wolf:{d:1.45,v:.42,a:.12,w:'triangle',det:[1,1.006,2],p:[[0,300],[.22,610],[.7,590],[1,340]],f:[[900,.8],[1500,1.5]],vib:[5.5,22]},
  bear:{d:.95,v:.6,a:.05,dist:1,det:[1,.52],p:[[0,70],[.3,104],[1,56]],f:[[330,1.1,'lowpass',900,260],[560,2]],n:.35,am:[21,.75]},
  elephant:{d:.95,v:.34,a:.05,dist:1,det:[1,1.02],p:[[0,290],[.18,560],[.55,610],[.8,540],[1,380]],f:[[1250,1.6],[2300,2]],n:.12,vib:[9,45]},
  turtle:{d:.3,v:.42,a:.02,w:'triangle',p:[[0,210],[.5,330],[1,250]],f:[[700,1.2]],rep:[0,.26]},
  owl:{d:.42,v:.42,a:.07,w:'sine',det:[1,2],p:[[0,390],[.4,430],[1,350]],f:[[900,.7,'lowpass']],n:.03,rep:[0,.42,.62]}};
function voice(k,mood){NET.onSnd&&NET.onSnd('voice',[k,mood]);var o=VO[k];if(!o||!AU.ctx)return;var K=mood==='win'?1.16:mood==='sad'?.84:mood==='pick'?1.08:1,x=mood==='pick'?{d:o.d*.62,v:o.v*.7}:mood==='sad'?{d:o.d*.7,v:o.v*.6}:{},q=up(o,K,x);if(mood==='sad'){var l=q.p.length-1;q.p[l][1]*=.62}
 (o.rep||[0]).forEach(function(at,i){vox(Object.assign({},q,{at:at,d:q.d*(o.rep&&i===o.rep.length-1&&k==='owl'?1.5:1)}))});if(mood==='win'&&!o.rep&&o.d<1.1)vox(up(q,1.12,{at:q.d*.75}))}
AU.voice=voice;

/* ---------- podium juara di pulau awan ---------- */
var pod=null,PY=20,SPOT=[[0,1.35,0],[-1.72,.92,.06],[1.72,.62,.1],[3.15,0,.95]];
function rbox(w,h,d,r){var s=new THREE.Shape(),x=-w/2+r,y=-d/2+r,W=w-2*r,D=d-2*r;s.moveTo(x,y-r);s.lineTo(x+W,y-r);s.absarc(x+W,y,r,-Math.PI/2,0);s.lineTo(x+W+r,y+D);s.absarc(x+W,y+D,r,0,Math.PI/2);s.lineTo(x,y+D+r);s.absarc(x,y+D,r,Math.PI/2,Math.PI);s.lineTo(x-r,y);s.absarc(x,y,r,Math.PI,Math.PI*1.5);var g=new THREE.ExtrudeGeometry(s,{depth:h-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelOffset:-.06,bevelSegments:3,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,.06,0);return g}
function plaque(n,c){var k=document.createElement('canvas');k.width=k.height=128;var x=k.getContext('2d');x.fillStyle=c;x.beginPath();x.arc(64,64,58,0,7);x.fill();x.lineWidth=8;x.strokeStyle='#fff';x.stroke();x.font='800 82px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.lineWidth=7;x.strokeStyle='rgba(58,31,77,.55)';x.strokeText(n,64,70);x.fillText(n,64,70);var t=new THREE.CanvasTexture(k);t.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false})}
function clearPodium(){if(pod){scene.remove(pod);pod.traverse(function(o){if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()});pod=null}while(G.children.length)gone(G.children[0])}
function buildPodium(n){var g=new THREE.Group(),M=['#ffcf4a','#cfd8ea','#e59a5c'];g.position.set(0,PY,0);
 var gr=[[0,-3.3],[.9,-2.9],[1.7,-2.1],[2.9,-1.35],[3.9,-.75],[4.55,-.42]].map(function(a){return new THREE.Vector2(a[0],a[1])}),dirt=mesh(new THREE.LatheGeometry(gr,18),std('#a86f45',{flatShading:true,roughness:1}),0,0,0);g.add(dirt);
 var tp=[[4.5,-.5],[4.72,-.34],[4.74,-.16],[4.6,-.03],[0,0]].map(function(a){return new THREE.Vector2(a[0],a[1])});g.add(mesh(new THREE.LatheGeometry(tp,48),std('#8fd05a',{roughness:.95}),0,0,0));
 for(var i=0;i<Math.min(3,n);i++){var P=SPOT[i],b=mesh(rbox(1.68,P[1],1.55,.22),std('#fff3dc',{roughness:.7}),P[0],0,P[2]);g.add(b);g.add(mesh(rbox(1.74,.16,1.61,.24),std(M[i],{metalness:.35,roughness:.35,emissive:C(M[i]),emissiveIntensity:.12}),P[0],P[1]-.15,P[2]));var q=new THREE.Mesh(new THREE.CircleGeometry(Math.min(.36,P[1]*.36),28),plaque(String(i+1),['#e8a413','#8996b5','#b8682c'][i]));q.position.set(P[0],(P[1]-.15)/2,P[2]+.782);g.add(q)}
 if(n>3)g.add(mesh(rbox(1.3,.1,1.2,.3),std('#e9d9bd',{roughness:.9}),SPOT[3][0],-.02,SPOT[3][2]));
 /* gapura balon */
 var BC=['#ff5d73','#ffd166','#5ec8ff','#8fdc5a','#ff8fd0','#a98bff'],N=30;for(i=0;i<=N;i++){var a=Math.PI*(i/N),r=3.55,x=Math.cos(a)*r,y=Math.sin(a)*3.7;for(var j=0;j<2;j++){var s=.27+((i*7+j*3)%5)*.035;g.add(mesh(E.sphG,std(BC[(i+j*2)%6],{roughness:.28}),x+(j?.16:-.12)*Math.cos(a),y+(j?.2:-.06)*Math.sin(a)+.05,-1.55+(j?.2:-.1),s,s*1.08,s))}}
 /* piala & bunga */
 var gold=std('#ffce3f',{metalness:.55,roughness:.25,emissive:C('#8a5a00'),emissiveIntensity:.35});[-1,1].forEach(function(d){var t=new THREE.Group();t.position.set(d*3.35,0,-.5);if(d>0&&n>3)t.position.z=-.75;t.add(mesh(E.cylG,std('#6b4a3a'),0,.1,0,.3,.2,.3));t.add(mesh(E.cylG,gold,0,.32,0,.07,.28,.07));var cup=new THREE.Mesh(new THREE.LatheGeometry([[.06,0],[.2,.1],[.3,.32],[.33,.6],[.29,.6],[.24,.3],[0,.12]].map(function(a){return new THREE.Vector2(a[0],a[1])}),20),gold);cup.position.y=.42;cup.castShadow=true;t.add(cup);[-1,1].forEach(function(e){var h=mesh(new THREE.TorusGeometry(.14,.032,6,14),gold,e*.36,.8,0);t.add(h)});g.add(t)});
 for(i=0;i<34;i++){var an=i*2.4,rr=2.2+((i*37)%23)/23*2.2,fx=Math.cos(an)*rr,fz=Math.sin(an)*rr;if(fz<.95&&Math.abs(fx)<2.8)continue;g.add(mesh(E.sphS,std(['#ffffff','#ffd166','#ff8fb1','#b79bff'][i%4]),fx,.07,fz,.075,.05,.075))}
 for(i=0;i<9;i++){an=i/9*6.283+.3;var c=E.cloud(1.5+(i%3)*.35);c.position.set(Math.cos(an)*4.7,-1.05-(i%2)*.4,Math.sin(an)*4.5);g.add(c)}
 g.traverse(function(o){if(o.isMesh)o.receiveShadow=true});return g}
/* order = urutan indeks pemain dari juara 1 */
function podium(order,own){clearPodium();pod=buildPodium(order.length);scene.add(pod);E.podiumOn();var last=order.length-1,ps=E.players();
 order.forEach(function(pi,i){var p=ps[pi],u=p.g.userData,S=SPOT[i];if(!p)return;u.ring.visible=false;if(p.medal)p.medal.visible=false;u.bubble.visible=false;p.g.scale.setScalar(1.12);p.g.position.set(S[0],PY+S[1]+.02,S[2]);p.g.rotation.set(0,-S[0]*.1,0);
  if(own){p.busy=true;p.yaw=p.yawT=p.g.rotation.y;u.ride=u.hop=u.cr=false;u.rdyT=0;u.sadT=0;u.cheer=i<last;if(i===last)u.sadT=9999;p.so=.25;p.sv=0}});
 var COL=['#ff5d73','#ffd166','#5ee7ff','#a3e635','#ff8fd0','#ffffff'];AU.arp([523,659,784,1047,1319],.11,'triangle',.14);
 [0,.35,.9,1.6,2.4].forEach(function(at,i){run(function(dt,el){if(el<at)return false;[-1,1].forEach(function(d){emit(new V3(d*3.6,PY+.8,1),COL,E.lite()?16:28,1.6,6.2,5.5,.2,2,.5)});AU.noise(.2,.25,1200,3200);return true})});
 run(function(dt,el){if(!pod)return true;if(Math.random()<dt*24)emit(new V3((Math.random()-.5)*8,PY+6,(Math.random()-.5)*3+.4),COL,1,.5,-.3,.5,.16,4,.3);return el>60});return pod}

/* ---------- mini game: satu tombol, semua ikut (satu HP, bot, maupun online) ---------- */
var GM={tap:{t:'Tap Race',r:'Tap secepat mungkin selama 5 detik!',em:'👆'},stop:{t:'Bullseye',r:'Tap saat panah tepat di tengah!',em:'🎯'},react:{t:'Lightning Reflex',r:'Tunggu tanda hijau, lalu tap secepatnya. Jangan kecepetan!',em:'⚡'}};
var PRZ={card:'🃏 Hadiah: kartu gratis',fwd:'🚀 Hadiah: maju 2 petak'},KEYS=['A','L','F','J'];
var css=document.createElement('style');css.textContent='#mg{position:fixed;inset:0;z-index:7;display:none;flex-direction:column;background:linear-gradient(180deg,#4b2a6b,#2d1b4d);color:#fff;touch-action:none;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));font-family:"Baloo 2",system-ui,sans-serif}#mg.on{display:flex}'
+'#mgH{text-align:center;flex:none;line-height:1.15;padding:4px 0 8px}#mgH b{display:block;font-size:clamp(24px,5vh,38px);font-weight:800;color:#ffd166}#mgH span{display:block;font-size:clamp(14px,2.4vh,18px);font-weight:600}#mgH i{display:block;height:8px;border-radius:9px;background:rgba(255,255,255,.18);margin:8px auto 0;width:min(520px,86%);overflow:hidden}#mgH i u{display:block;height:100%;width:100%;background:#ffd166;border-radius:9px;transform-origin:left}'
+'#mgZ{flex:1;display:grid;gap:10px;min-height:0}.mz{position:relative;border-radius:26px;overflow:hidden;background:var(--zc);color:#3a1f4d;min-height:0;touch-action:none;box-shadow:inset 0 -8px 0 rgba(40,16,50,.16);transition:filter .15s}.mz:not(.me){filter:saturate(.7) brightness(.86)}.mz.me{cursor:pointer}.mz.dn{filter:brightness(1.12)}'
+'.mz .nm{position:absolute;left:14px;top:9px;font-weight:800;font-size:16px;display:flex;gap:7px;align-items:center;z-index:2}.mz .nm img{width:30px;height:30px}.mz .ky{position:absolute;right:12px;top:10px;padding:2px 10px 0;border-radius:9px;background:rgba(58,31,77,.85);color:#fff;font-weight:800;font-size:14px;z-index:2}'
+'.mz .vl{position:absolute;right:14px;bottom:10px;font-weight:800;font-size:clamp(24px,6vh,46px);line-height:1;z-index:2}.trk{position:absolute;left:14px;right:14px;top:68%;height:12px;margin-top:-6px;border-radius:9px;background:rgba(58,31,77,.22)}.trk:after{content:"🏁";position:absolute;right:-4px;top:-26px;font-size:30px}.trk img{position:absolute;bottom:2px;left:0;width:clamp(48px,min(9vh,13vw),92px);height:auto;transition:left .12s linear}'
+'.gau{position:absolute;left:8%;right:8%;top:50%;height:34px;border-radius:20px;background:linear-gradient(90deg,#ff6b81 0,#ffb347 28%,#ffe27a 41%,#52d681 47%,#52d681 53%,#ffe27a 59%,#ffb347 72%,#ff6b81);box-shadow:inset 0 0 0 4px rgba(58,31,77,.5)}.gau u{position:absolute;top:-22px;bottom:-10px;width:0;left:50%}.gau u:before{content:"";position:absolute;left:-4px;width:8px;top:12px;bottom:0;border-radius:6px;background:#3a1f4d}.gau u:after{content:"";position:absolute;left:-13px;top:-4px;border:13px solid transparent;border-top:18px solid #3a1f4d}'
+'.lmp{position:absolute;left:50%;top:55%;height:min(62%,30vmin);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:#d8475c;box-shadow:0 0 0 8px rgba(58,31,77,.75),inset 0 -10px 0 rgba(0,0,0,.16);display:grid;place-items:center;font-weight:800;color:#fff;font-size:clamp(15px,3.6vh,28px)}.lmp.go{background:#2fc06a;box-shadow:0 0 0 8px rgba(58,31,77,.75),0 0 44px 12px #7dffb0}'
+'#mgC{position:absolute;inset:0;display:none;place-items:center;pointer-events:none;z-index:4;text-align:center}#mgC.on{display:grid}#mgC div{padding:20px 30px 16px;border-radius:30px;background:rgba(45,27,77,.93);border:3px solid #ffd166;max-width:88vw}#mgC .n{font-size:110px;font-weight:800;line-height:1;color:#ffd166}#mgC b{display:block;font-size:30px;font-weight:800;color:#ffd166;line-height:1.1}#mgC span{display:block;font-size:17px;font-weight:600;margin-top:6px}#mgC img{width:96px;height:96px}#mgC em{display:block;font-style:normal;font-size:58px;line-height:1.1}'
+'@media (max-height:480px){#mgH{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;padding:0 0 6px}#mgH b,#mgH span{display:inline}#mgH i{margin:0;width:100%}#mgC .n{font-size:80px}#mgC img{width:64px;height:64px}#mgC em{font-size:40px}#mgC div{padding:12px 24px 10px}}';
document.head.appendChild(css);
var ui=document.createElement('div');ui.id='mg';ui.innerHTML='<div id="mgH"></div><div id="mgZ"></div><div id="mgC"></div>';document.body.appendChild(ui);
var S=null,ver=0;
function mineOf(i){var p=E.players()[i];return NET.mode==='guest'?p.owner===NET.me:!p.bot&&!p.owner}
function big(h){var c=$('mgC');c.className=h?'on':'';c.innerHTML=h?'<div>'+h+'</div>':''}
function fine(){return window.matchMedia&&matchMedia('(pointer:fine)').matches}
function layout(){if(!S)return;var n=S.pl.length,por=innerWidth<innerHeight,z=$('mgZ').style;z.gridTemplateColumns='repeat('+(por?1:n===4?2:n)+',1fr)';z.gridTemplateRows='repeat('+(por?n:n===4?2:1)+',1fr)'}
addEventListener('resize',layout);
function open(cfg){var me=ver=ver+1,ps=E.players();S={id:me,g:cfg.g,pl:cfg.pl,prize:cfg.prize,at:cfg.at,sp:cfg.sp,v:{},el:{},ph:'intro',t:0,res:null};var g=GM[S.g];
 $('mgH').innerHTML='<b>'+g.em+' '+g.t+'</b><span>'+g.r+'</span><i><u></u></i>';S.bar=$('mgH').querySelector('u');var Z=$('mgZ');Z.innerHTML='';S.mine=S.pl.filter(mineOf);
 S.pl.forEach(function(i){var p=ps[i],d=document.createElement('div'),m=mineOf(i),src=(p.ch.em.match(/src="([^"]+)"/)||[])[1],k=S.mine.indexOf(i);S.v[i]=S.g==='tap'?0:null;d.className='mz'+(m?' me':'');d.style.setProperty('--zc',p.ch.col);
  d.innerHTML='<div class="nm"><img alt="" src="'+src+'">'+p.ch.n+(p.bot?' 🤖':p.owner&&!m?' 🌐':NET.mode&&m?' (kamu)':'')+'</div>'+(m&&fine()?'<div class="ky">'+(S.mine.length===1?'Spasi':KEYS[k])+'</div>':'')+(S.g==='tap'?'<div class="trk"><img alt="" src="'+src+'"></div>':S.g==='stop'?'<div class="gau"><u></u></div>':'<div class="lmp">Tunggu…</div>')+'<div class="vl"></div>';
  if(m)d.addEventListener('pointerdown',function(e){e.preventDefault();press(i)});Z.appendChild(d);S.el[i]={d:d,vl:d.querySelector('.vl'),run:d.querySelector('.trk img'),nd:d.querySelector('.gau u'),lp:d.querySelector('.lmp')}});
 layout();ui.classList.add('on');AU.arp([523,784,1047],.08,'square',.05);return me}
addEventListener('keydown',function(e){if(!S||e.repeat)return;var k=e.key===' '?0:KEYS.indexOf(e.key.toUpperCase());if(e.key===' ')e.preventDefault();if(e.key===' '&&S.mine.length!==1)return;if(k>=0&&S.mine[k]!==undefined)press(S.mine[k])});
/* posisi panah Bullseye, -1..1 */
function needle(i,t){var k=S.pl.indexOf(i);return Math.sin(t*S.sp+k*1.3+.8)}
function press(i){if(!S||!S.el[i])return;var e=S.el[i];e.d.classList.add('dn');setTimeout(function(){e.d.classList.remove('dn')},90);
 if(S.g==='react'){if(S.v[i]!==null)return;if(S.ph==='wait'){S.v[i]=9999;show(i);AU.tone(150,.3,'square',.09);tell(i,true)}else if(S.ph==='play'){S.v[i]=Math.max(60,Math.round(performance.now()-S.go));show(i);AU.tone(880,.12,'sine',.14);tell(i,true)}return}
 if(S.ph!=='play')return;if(S.g==='tap'){S.v[i]++;show(i);AU.tone(420+S.v[i]*9,.06,'triangle',.1);tell(i)}
 else if(S.v[i]===null){S.v[i]=Math.round(Math.abs(needle(i,S.t))*1000)/1000;S.at2=S.at2||{};S.at2[i]=needle(i,S.t);show(i);AU.tone(S.v[i]<.12?1047:520,.16,'triangle',.14);tell(i,true)}}
var lastTell={};
function tell(i,now){if(NET.mode!=='guest')return;var t=performance.now();if(!now&&t-(lastTell[i]||0)<110)return;lastTell[i]=t;NET.send('mgv',{i:i,v:S.v[i]})}
function pts(v){return Math.max(0,Math.round(100-v*100))}
function show(i){var e=S.el[i],v=S.v[i];if(!e)return;if(S.g==='tap'){e.vl.textContent=v;e.run.style.left='calc('+Math.min(100,v/46*100)+'% - '+Math.min(1,v/46)*70+'px)'}
 else if(S.g==='stop'){if(v!==null){e.vl.textContent=v>=1?'0':pts(v)}}
 else if(v!==null){e.lp.className='lmp';e.lp.textContent=v>=9999?'Kecepetan!':v+' ms'}}
/* pemenang: tap terbanyak / paling tengah / paling cepat; null kalau tidak ada yang main */
function winner(){var b=null,bs=-1e9;S.pl.forEach(function(i){var v=S.v[i],s=S.g==='tap'?(v>0?v:-1e9):v===null||v>=(S.g==='stop'?1:9999)?-1e9:-v;if(s>-1e8)s+=Math.random()*1e-4;if(s>bs){bs=s;b=i}});return b}
async function play(cfg,own){var id=open(cfg),ok=function(){return S&&S.id===id},ps=E.players(),g=GM[cfg.g];
 big('<em>'+g.em+'</em><b>'+g.t+'</b><span>'+g.r+'</span><span>'+PRZ[cfg.prize]+'</span>');await wait(3);if(!ok())return null;
 for(var n=3;n>0;n--){big('<div class="n" style="background:none;border:0;padding:0">'+n+'</div>');AU.tone(440,.14,'square',.06);await wait(.7);if(!ok())return null}
 big('');AU.tone(880,.3,'square',.07);S.ph=S.g==='react'?'wait':'play';S.t=0;S.go=performance.now();
 var DUR=S.g==='tap'?5:S.g==='stop'?6:S.at+3.2,B={},net=0;S.pl.forEach(function(i){if(own&&ps[i].bot)B[i]=S.g==='tap'?{r:3.4+Math.random()*2.4,a:0}:S.g==='stop'?{t:1+Math.random()*3.2,e:Math.pow(Math.random(),1.5)*.6}:{t:.3+Math.random()*.42}});
 var tl=performance.now();await run(function(dt){if(!ok())return true;var nw=performance.now();dt=Math.min(.3,(nw-tl)/1000);tl=nw;S.t+=dt;var t=S.t;S.bar.style.transform='scaleX('+Math.max(0,1-t/DUR)+')';
  if(S.g==='react'&&S.ph==='wait'&&t>=S.at){S.ph='play';S.go=performance.now();S.pl.forEach(function(i){if(S.v[i]===null){S.el[i].lp.className='lmp go';S.el[i].lp.textContent='TAP!'}});AU.tone(1047,.25,'square',.08)}
  if(S.g==='stop')S.pl.forEach(function(i){var x=S.v[i]===null?needle(i,t):S.at2&&S.at2[i]!==undefined?S.at2[i]:S.v[i];S.el[i].nd.style.left=50+x*50+'%'});
  Object.keys(B).forEach(function(i){i=+i;var b=B[i];if(S.g==='tap'){b.a+=dt*b.r*(.7+Math.random()*.6);var v=Math.floor(b.a);if(v!==S.v[i]){S.v[i]=v;show(i)}}else if(S.v[i]===null){if(S.g==='stop'){if(t>b.t&&(Math.abs(needle(i,t))<=b.e||t>5)){S.v[i]=Math.round(Math.abs(needle(i,t))*1000)/1000;S.at2=S.at2||{};S.at2[i]=needle(i,t);show(i)}}else if(S.ph==='play'&&t>=S.at+b.t){S.v[i]=Math.round(b.t*1000);show(i)}}});
  if(own&&NET.mode==='host'){net-=dt;if(net<=0){net=.15;NET.send('mgs',S.v)}}
  return t>=DUR||(S.g!=='tap'&&S.pl.every(function(i){return S.v[i]!==null})&&(S.dn=(S.dn||0)+dt)>.5)});
 if(!ok())return null;S.ph='end';if(!own){S.mine.forEach(function(i){tell(i,true)});return null}
 if(NET.mode==='host')await wait(.7);if(!ok())return null;var w=winner();if(NET.mode==='host')NET.send('mge',{w:w,v:S.v});return result(w)}
async function result(w){var id=S.id,p=w===null?null:E.players()[w],pz=S.prize;S.ph='end';S.pl.forEach(show);if(p){big(p.ch.em.replace('class="ic" ','')+'<b>'+p.ch.n+' menang!</b><span>'+PRZ[pz].replace('Hadiah: ','')+'</span>');if(NET.mode!=='guest')voice(p.ch.k,'win');AU.arp([523,659,784,1047],.09,'triangle',.13)}else big('<em>🤷</em><b>Seri!</b><span>Tidak ada pemenang kali ini</span>');
 await wait(2.3);if(S&&S.id===id)close();return w}
function close(){S=null;ui.classList.remove('on');big('')}
/* dipanggil host / permainan satu HP */
function mini(force){var ps=E.players(),pl=[];ps.forEach(function(p,i){if(!p.done)pl.push(i)});if(pl.length<2)return Promise.resolve(null);var k=['tap','stop','react'],cfg={g:force||k[Math.random()*3|0],prize:Math.random()<.5?'card':'fwd',pl:pl,at:1.5+Math.random()*2.2,sp:2.5+Math.random()*.8};if(NET.mode==='host')NET.send('mg',cfg);return play(cfg,true).then(function(w){return w===null?null:{w:w,prize:cfg.prize}})}
/* pesan online; true kalau ditangani */
function recv(t,d,from){if(t==='mg'){play(d,false);return true}if(t==='mgs'){if(S&&S.ph!=='end')Object.keys(d).forEach(function(i){i=+i;if(S.mine.indexOf(i)<0){S.v[i]=d[i];show(i)}});return true}
 if(t==='mge'){if(S){Object.keys(d.v).forEach(function(i){S.v[i]=d.v[i]});result(d.w)}return true}
 if(t==='mgv'){var p=S&&E.players()[d.i],v=+d.v;if(p&&p.owner===from&&isFinite(v)&&v>=0){if(S.g==='tap')S.v[d.i]=Math.max(S.v[d.i],Math.min(90,Math.floor(v)));else if(S.v[d.i]===null)S.v[d.i]=v;show(d.i)}return true}return false}
return{abil:abil,fight:fight,voice:voice,podium:podium,clear:function(){clearPodium();if(S)close()},PY:PY,mini:mini,recv:recv,dbg:function(){return S}}};
