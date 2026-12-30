await sampai(()=>window.__CR&&__CR.W);await tunggu(1200);window.__man=1;const C=__CR,R=C.R,m=__E['main.js'],{THREE}=__E['engine.js']('({THREE})'),cam=m('cam'),G=C.G,U=m('U');
const css=document.createElement('style');document.head.append(css);css.textContent='body>*:not(canvas):not(#LG){visibility:hidden!important}#LG{position:fixed;z-index:99;pointer-events:none}';
const lg=(html,st)=>{document.getElementById('LG')?.remove();const d=document.createElement('div');d.id='LG';d.style.cssText=st;d.innerHTML=html;document.body.append(d)};
let me,A,ox,oz,oy,sAwal=0;const mulai=async(mp)=>{C.solo(mp);await sampai(()=>R.on&&R.K.length==8);for(let i=0;i<60*4.6;i++)C.step(1/60);me=R.me};
const dasar=(x,z,a)=>{ox=x;oz=z;A=a};
const W2=(r,f)=>[ox+Math.cos(A)*-r+Math.sin(A)*f,oz+Math.sin(A)*r+Math.cos(A)*f];
const taruh=(k,r,f,o={})=>{const V=k.V,[x,z]=W2(r,f),y=(o.y||0)+C.W.tr.at(sAwal+f,0).y+.045+(k.V.ban||0);V.root.visible=true;V.root.position.set(x,y,z);V.root.rotation.set(o.p||0,A+(o.a||0),o.r||0,'YXZ');for(let i=0;i<30;i++)V.pose(o.ps||'go',2+i*.05+r,.05,o.st||0);V.wheels.forEach(w=>w.sp.rotation.x=1);V.bub.visible=false;V.fl.forEach(q=>{q.visible=!!o.fl;q.scale.set(1.25,1.25,1.4)})};
const kam=(r,f,y,R_,F_,Y_,fov,roll=0)=>{const a=W2(r,f),b=W2(R_,F_),h=C.W.tr.at(sAwal,0).y;cam.clearViewOffset();cam.fov=fov;cam.position.set(a[0],h+y,a[1]);cam.up.set(0,1,0);cam.lookAt(b[0],h+Y_,b[1]);cam.rotateZ(roll);cam.updateProjectionMatrix();cam.updateMatrixWorld();G.dome.position.copy(cam.position);const c=W2(0,(f+F_)/2);G.sun.target.position.set(c[0],h,c[1]);G.sun.position.copy(G.sun.target.position).addScaledVector(U.uSd.value,95);U.uPl.value.set(c[0],h,c[1]);C.W.tick(3,.016,cam);G.shot();G.draw();G.draw()};
const MK=async(L)=>{R.K.forEach(k=>{k.V.root.visible=false;k.V.bub.visible=false});const o=[];for(const[c,g]of L){const V=__E['kart.js']('makeKart')(G.scene,c,true,g);await V.ready;o.push({V})}return o};
const buang=L=>L.forEach(k=>{k.V.root.visible=false;k.V.bub.visible=false});

await mulai(0);sAwal=C.W.tr.satu?C.W.tr.S0+30:30;const p0=C.W.tr.at(sAwal,0);dasar(p0.x,p0.z,p0.h);R.K.forEach(k=>{k.V.root.visible=false});for(const s of R.shots)G.scene.remove(s.m);
const SJm=__E['senjata.js'],tp=SJm('tampilS'),JT=SJm('JT'),BLg=SJm('BL').ghost;
for(const[g,nm]of[[0,'a'],[1,'b'],[2,'c']]){const L=await MK([[1,g]]),V=L[0].V,k={V,gh:0,c:1,ang:A,v:30,slot:0,rollA:0,pn:0,sb:0,x:0,y:0,z:0};
 const ke=async(t,n,st)=>{V.jr.e=0;V.jr.f=0;k.jg=false;k.gh=t>0?BLg+JT:0;for(let u=0;u<t-1e-6;u+=1/60){k.gh-=1/60;k.jg=k.gh>0&&k.gh<=BLg;tp(k,1/60)}if(!t)tp(k,1/60);taruh({V},0,0,{st});V.jr.g.updateMatrixWorld(true)};
 for(const[t,q]of[[0,0],[.13,1],[.24,2],[.75,3]]){if(g&&(q==1||q==2))continue;await ke(t,'',0);kam(3.1,-3.0,1.9,0,-.15,.75,34);await snap('j'+nm+q);if(q===3){await ke(t,'',-1);kam(0,-5.2,2.3,0,0,.85,38);await snap('j'+nm+'4')}}
 V.root.visible=false}
{const L=await MK([[2,0]]),V=L[0].V;const k={V,gh:BLg+JT,c:2,ang:A,v:30,slot:0,rollA:0,pn:0,sb:0,x:0,y:0,z:0};SJm('jetRakit')(V,false);for(let u=0;u<.75;u+=1/60){k.gh-=1/60;k.jg=k.gh>0&&k.gh<=BLg;tp(k,1/60)}taruh({V},0,0,{});kam(4.2,-4.4,2.6,0,0,1,36);await snap('jv');V.root.visible=false}
{const L=await MK([[6,0]]),V=L[0].V;taruh({V},0,0,{});kam(2.9,4.2,2.1,0,.1,.95,34);await snap('jk')}
