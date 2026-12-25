await sampai(()=>window.__t&&__E['game.js']('typeof world')!=='undefined'&&__E['game.js']('world')&&__t.mode==='menu');await tunggu(1500);const t=__t,m=__E['game.js'];t.stop();t.gfx=3;const cam=m('cam'),fx=m('fx'),scene=m('scene'),F=m('F'),RG=__E['rig.js']('({animate,makePlayer})'),TM=__E['teams.js']('TEAMS');
const css=document.createElement('style');document.head.append(css);const POS='body>*:not(canvas):not(#LG){visibility:hidden!important}#LG{position:fixed;z-index:99;pointer-events:none}#LG .logo{visibility:visible}';
const lg=(z,st)=>{document.getElementById('LG')?.remove();const e=document.createElement('div');e.id='LG';e.style.cssText=st;e.innerHTML=`<div class="logo" style="position:static;font-size:${z}px"><span>TARKAM</span><b>STREET</b></div>`;document.body.append(e)};
css.textContent=POS;const orang=[];const buat=(tm,i,x,z,a,o)=>{const T=TM[tm],c=RG.makePlayer(T,T.players[i],[10,7,4,1][i],i===3);scene.add(c.root);c.root.position.set(x,o.y||0,z);c.root.rotation.y=a;c.t=o.t||0;for(let k=0;k<160;k++){c.bl=9;RG.animate(c,{speed:0,look:0,...o},.016)}orang.push(c);return c};const hapus=()=>{orang.splice(0).forEach(c=>{scene.remove(c.root);c.dispose?.()})};
m('line').forEach(c=>c.root.visible=false);m('hud,0');const foto=async(n,p,l,f,b,dof=.35)=>{cam.fov=f;cam.position.set(...p);cam.lookAt(...l);cam.updateProjectionMatrix();if(b)fx.ball.position.set(...b);m('dof='+dof);t.draw();t.draw();await snap(n)};
m("show('menu',false)");m('trophy.visible=goat.visible=false');m('rings.forEach(r=>r.visible=false),nextRing.visible=false,fx.aim.visible=false,fx.blobs([])');
m('world.setTime("sore")');
// 1 salto
buat(0,0,9.3,1.0,Math.PI/2+.25,{act:'salto',k:.36,face:F.fierce,y:.55});buat(1,3,13.2,-.3,-Math.PI/2,{act:'dive',k:.30,d:{h:.8,dir:1},face:F.hurt});buat(1,2,7.2,-2.6,.6,{act:'headhands',face:F.hurt});buat(0,1,5.6,-1.0,1.2,{act:'jump',face:F.smug});
lg(104,'left:44px;top:34px');
lg(88,'left:40px;top:30px');await foto('tP1',[5.9,.7,6.3],[8.75,1.62,0],41,[10.1,2.05,1.0]);
hapus();
m('world.setTime("siang")');
const A=[[0,0,-.95,1.6,1.45],[0,1,-2.3,.9,1.2],[0,2,-3.5,.2,1.1],[0,3,-4.6,-.6,1.0]],B=[[1,0,.95,1.6,-1.45],[1,1,2.3,.9,-1.2],[1,2,3.6,.2,-1.1],[1,3,4.8,-.6,-1.0]];for(const[tm,i,x,z,a]of A.concat(B))buat(tm,i,x,z,a*.72,{act:i===0?'hips':i===2?'crossed':i===3?'hips':'crossed',face:F.fierce,t:i});
lg(112,'left:50%;top:26px;transform:translateX(-50%)');
await foto('tP2',[0,.95,8.1],[0,1.42,0],35.5,[0,.21,2.3]);
hapus();
// 3 juara

const gt=m('goat');gt.visible=true;gt.position.set(2.15,0,2.7);gt.rotation.y=-.75;const tr=m('trophy');tr.visible=true;tr.position.set(-1.0,0,2.8);tr.scale.setScalar(1.3);fx.ball.position.set(9,.2,9);for(let i=0;i<5;i++)fx.confetti(-4+i*2,2.6,.5,40,['#e2382f','#ffd23f','#ffffff','#2f6fdb','#1ea35c'],{w:1.4,up:2});for(let k=0;k<22;k++)m('fx.update?fx.update(.03):fx.step?.(.03)');
lg(104,'left:44px;top:34px');await foto('tP3',[1.3,.95,8.4],[.35,1.5,0],36);

