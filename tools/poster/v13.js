await sampai(()=>window.__zt&&window.__E&&__E.z);await tunggu(2500);const z=__E.z,Q=__zt,{THREE}=z('({THREE})');const css=document.createElement('style');document.head.append(css);const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Baloo+2:wght@800';document.head.append(lk);
const beku=()=>{window.requestAnimationFrame=()=>0};const jln=(n,dt=1/30)=>{for(let i=0;i<n;i++)z('step')(dt)};
z('pickWho="ayah"');z('startSolo')(1);await tunggu(1500);[...document.querySelectorAll('button,a,u,span')].filter(e=>/Lewati intro/.test(e.textContent)&&e.children.length===0).forEach(e=>e.click());await tunggu(1200);beku();jln(20);const cam=z('cam'),scene=z('scene');
const bekas=()=>{Q.ZS.slice().forEach(q=>{try{z('delZ')(q)}catch(e){}})};
const langit=(h,x,zz)=>{Q.setVH(h);Q.P.x=x;Q.P.z=zz;Q.W.min=h*60;jln(3)};
css.textContent='body>*:not(canvas):not(#LG){visibility:hidden!important}';bekas();if(Q.PCH)Q.PCH.g.visible=false;const an=z('animChar'),CH=z('CHARS'),SW=z('setWeap');let G=[];const bersih=()=>{G.forEach(g=>scene.remove(g));G=[]};
const siluet=q=>q.g.traverse(m=>{if(m.material&&m.material.depthFunc===THREE.GreaterDepth)m.visible=false});
const H=(k,x,zz,ry,o={})=>{const q=z('charMesh')(k,o.sk||0);siluet(q);SW(q,o.gun||null,o.mel||null);q.g.scale.setScalar(CH[k].sc*(o.s||1));const g=new THREE.Group();g.add(q.g);g.position.set(x,o.y||0,zz);scene.add(g);q.ry=ry;let a=o.a||0;for(let i=0;i<60;i++){if(o.mv)a+=.16;an(q,ry,o.mv?1:0,a,.03,o)}G.push(g);return q};
const Zb=(t,id,x,zz,ry,o={})=>{const q=z('zRig')(t,id);siluet(q);q.g.scale.setScalar((Q.ZT[t].sc||.9)*(o.s||1));const g=new THREE.Group();g.add(q.g);g.position.set(x,o.y||0,zz);scene.add(g);q.ry=ry;q.tt=id*.7;let a=id;for(let i=0;i<60;i++){a+=.12;an(q,ry,o.diam?0:1,a,.03,{zom:1,...o})}G.push(g);return q};
const label=()=>scene.traverse(o=>{if(o.isSprite&&o.visible&&o.material.map&&o.material.map.image&&o.material.map.image.width>o.material.map.image.height*1.6)o.visible=false});
const foto=async(n,p,l,f,near=.1,roll=0)=>{cam.near=near;cam.fov=f;cam.position.set(...p);cam.lookAt(...l);cam.rotateZ(roll);cam.updateProjectionMatrix();label();const sc=z('sun');z('draw')(scene,cam);z('draw')(scene,cam);await snap(n)};
const lampu=(c,i,d,x,y,zz)=>{const p=new THREE.PointLight(c,i,d,1.6);p.position.set(x,y,zz);scene.add(p);G.push(p)};
const lg=(sz,st)=>{document.getElementById('LG')?.remove();const e=document.createElement('div');e.id='LG';e.style.cssText='position:fixed;z-index:99;'+st;e.innerHTML=`<div style="font:400 ${sz}px/.92 'Black Ops One';letter-spacing:.01em;transform:rotate(-2deg);filter:drop-shadow(0 5px 0 #2a0804) drop-shadow(0 0 26px #0008)"><span style="display:block;background:linear-gradient(#ffd9a0,#ff8a2e 55%,#d8321c);-webkit-background-clip:text;color:transparent">ZOMBIE</span><span style="display:block;background:linear-gradient(#ffd9a0,#ff8a2e 55%,#d8321c);-webkit-background-clip:text;color:transparent">TOWN</span></div><div style="display:inline-block;margin-top:${sz*.12}px;background:#c81e1e;color:#fff;font:400 ${sz*.2}px/1 'Black Ops One';letter-spacing:.28em;padding:.4em .4em .35em .7em;transform:rotate(-2deg)">LAST STAND</div>`;document.body.append(e)};
await document.fonts.load("40px 'Black Ops One'").catch(()=>{});
for(const[n,u,w]of[['Lilita One','lilita','400'],['Black Ops One','ops','400'],['Baloo 2','baloo','800']]){const f=new FontFace(n,`url(/o/${u}.woff2)`,{weight:w});await f.load().catch(()=>{});document.fonts.add(f)}
const STU=(T3,sc,bx,by,bz,ex=[])=>{const lama=new Set(sc.children.filter(o=>!o.isLight)),S=new T3.Group(),ok=new Set(ex),tg=new Set();sc.add(S);sc.children.forEach(o=>{if(o.isLight&&o.target)tg.add(o.target)});const srgb=t=>{if('colorSpace'in t)t.colorSpace='srgb';else t.encoding=T3.sRGBEncoding;return t};
const sembunyi=()=>lama.forEach(o=>{if(!ok.has(o)&&!tg.has(o))o.visible=false});
const latar=(a,b,kata,o={})=>{S.clear?S.clear():S.remove(...S.children);const c=document.createElement('canvas');c.width=8;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,8,512);const M=q=>{const m=new T3.MeshBasicMaterial({fog:false,...q});m.toneMapped=false;return m};
const s=new T3.Mesh(new T3.SphereGeometry(o.R||60,32,24),M({map:srgb(new T3.CanvasTexture(c)),side:T3.BackSide}));s.position.set(bx,by,bz);s.frustumCulled=false;S.add(s);
if(!o.tanpaLantai){const sm=new T3.ShadowMaterial({opacity:o.sh??.26,color:'#140a12'});sm.fog=false;const f=new T3.Mesh(new T3.CircleGeometry((o.R||60)*.97,48),sm);f.rotation.x=-Math.PI/2;f.position.set(bx,by,bz);f.receiveShadow=true;S.add(f)}
const k=document.createElement('canvas');k.width=2048;k.height=640;const y=k.getContext('2d');y.font=`${o.fw||400} 520px '${o.font||'Lilita One'}'`;y.textAlign='center';y.textBaseline='middle';y.fillStyle=o.w||'#fff6e6';const l=Math.min(o.kmax||1,1980/y.measureText(kata).width);y.translate(1024,330);y.scale(l,l);y.fillText(kata,0,0);const t=srgb(new T3.CanvasTexture(k));t.anisotropy=8;const L=o.lebar||13.4,q=new T3.Mesh(new T3.PlaneGeometry(L,L*640/2048),M({map:t,transparent:true,depthWrite:false}));q.position.set(bx+(o.x||0),by+(o.y??3.55),bz-(o.z??4.6));q.renderOrder=-1;S.add(q);sembunyi()};
return{S,latar,sembunyi}};
css.textContent='body>*:not(canvas):not(#LG){visibility:hidden!important}';langit(10.5,13,34);const st=STU(THREE,scene,13,0,34);
const ga=(q,o={})=>{const w=o.w??.2;q.lg[0].rotation.set(o.l0??-.22,0,-w);q.lg[1].rotation.set(o.l1??.2,0,w);q.kn[0].rotation.x=.16;q.kn[1].rotation.x=.12;q.hip.position.y=.595;q.sp.rotation.set(-.07,o.by||0,0);q.H.rotation.set(.02,o.hy||0,0);if(o.ar){const[a,b,c,d,e,f]=o.ar;q.ar[0].rotation.set(a,0,b);q.el[0].rotation.x=c;q.ar[1].rotation.set(d,0,e);q.el[1].rotation.x=f}};
const jp=async n=>{st.sembunyi();await foto(n,[13,1.05,42.8],[13,1.75,34],33);bersih()},op={font:'Black Ops One'};let q;
const BX0=13,BY0=0,BZ0=34;const ck=(T,x,y,zz,r,c)=>{const m=new T.MeshBasicMaterial({color:c,fog:false});m.toneMapped=false;const q=new T.Mesh(new T.CircleGeometry(r,72),m);q.position.set(BX0+x,BY0+y,BZ0+zz);st.S.add(q);return q};const bdg=(T,x,ro,c,zz=-6)=>{const m=new T.MeshBasicMaterial({color:c,fog:false,side:T.DoubleSide});m.toneMapped=false;const q=new T.Mesh(new T.PlaneGeometry(30,40),m);q.geometry.translate(15,0,0);q.position.set(BX0+x,BY0+1.5,BZ0+zz);q.rotation.z=ro;st.S.add(q);return q};

const gen=(jam)=>0;const F=async(n,p,l,f)=>{st.sembunyi();await foto(n,p,l,f);bersih()};
const JU='#2c5a4c',JB='#234a3e',MN='#b9cf6a';
// A: 2 lawan 2, bulan besar
st.latar(JU,JB,'',{sh:.42});ck(THREE,2.0,2.35,-3.5,3.0,MN);
q=H('ayah',12.0,33.5,.75,{gun:'shotgun',s:1.35});ga(q,{l0:-.3,l1:.3,ar:[-.5,-.35,-1.0,-2.35,.3,-.35]});
q=H('mama',13.5,34.3,.95,{gun:'rifle',aim:1,s:1.35});ga(q,{l0:-.3,l1:.3});
Zb('n',4,15.75,34.6,-.95,{s:1.35});Zb('r',8,17.05,33.6,-.95,{s:1.35});await F('zA',[13,1.05,42.8],[13,1.75,34],33);
// B: dua keluarga saling memunggungi di tengah, zombie dari dua sisi
st.latar('#3a2350','#2a1a3c','',{sh:.5});ck(THREE,0,1.55,-3.5,2.6,'#ef8a4a');
q=H('mama',12.45,34.3,-1.0,{gun:'rifle',aim:1,s:1.35});ga(q,{l0:-.3,l1:.3});
q=H('ayah',13.6,34.2,1.0,{gun:'shotgun',aim:1,s:1.3});ga(q,{l0:-.3,l1:.3});
Zb('n',4,9.6,34.3,.95,{s:1.35});Zb('r',8,16.4,34.2,-.95,{s:1.35});await F('zB',[13,1.05,42.8],[13,2.15,34],33);
// C: raja zombie raksasa di belakang
st.latar('#241a33','#1b1327','',{sh:.5});ck(THREE,2.3,2.4,-3.5,3.05,'#e2472f');
Zb('K',0,15.75,32.0,-.5,{s:.98});Zb('n',4,16.75,34.6,-1.0,{s:1.1});
q=H('ayah',11.95,33.9,1.0,{gun:'shotgun',aim:1,s:1.12});ga(q,{l0:-.3,l1:.3});
q=H('bara',13.75,35.5,1.1,{gun:'sling',aim:1,s:1.15});ga(q,{w:.26,l0:-.3,l1:.3});await F('zC',[13,1.05,42.8],[13,1.75,34],33);
