await sampai(()=>window.__E&&__E.z&&window.__m);const z=__E.z,m=__m,{ORG,G,MP,scene,cam,P}=m;await tunggu(4000);
z("hbTutup()");MP.ready=true;MP.want=false;z("save=()=>{}".replace('save=','window.__sv='));Object.assign(G.own,{fl_awal:3,cr0:1,fl_tiba:1,b2:1,b3:1,b4:1,dog:1});G.dog=1;G.day=5;for(let i=0;i<16;i++)G.own['cr'+i]=1;G.wal=860;G.coins=2400;G.fit={h:'l',o:1,x:{}};for(let i=1;i<=9;i++)G.done['ms'+i]=1;try{z("applyOutfit();syncCrit()")}catch(e){console.log('@',e.message)}
MP.clock.p=1;const jam=h=>{G.min=h*60;MP.clock.min=h*60;MP.clock.at=Date.now()+MP.off};
const ladang=()=>{let i=0;m.plots.forEach((p,k)=>{p.st=4;p.g=9;p.wet=1;p.ty=[3,1,0,2][((k/200|0)>>0)%4];i++});m.refreshPlots()};
const css=document.createElement('style');document.head.append(css);const HID='body>*:not(canvas):not(#LG){visibility:hidden!important}';
let G9=[],TK9=[];const adegan=(a,la,h,fov)=>{m.ADEGAN.tes={n:'tes',shots:[{d:1e6,jam:h,a,la,on(){},tk(t){TK9.forEach(f=>f(t))}}]};if(m.FILM)z("filmTutup()");z("filmMulai('tes')")};
const O=(pal,x,zz,ry,pose,o={})=>{const q=ORG.make(pal,o.s||1);scene.add(q.g);const y=o.y??m.hAt(x,zz);const f=()=>{q.g.position.set(x,y,zz);ORG.step(q,pose,.016,ry,{mv:o.mv||0,rate:5})};for(let i=0;i<60;i++)f();TK9.push(f);try{ORG.senyum(q,1)}catch(e){}G9.push(q.g);return q};
const HW=z("typeof HWN!=='undefined'?HWN:null");const A=(g,x,zz,ry,s=1,y=0)=>{g.scale.setScalar(s);g.position.set(x,m.hAt(x,zz)+y,zz);g.rotation.y=ry;scene.add(g);G9.push(g);return g};
const buang=()=>{G9.forEach(g=>scene.remove(g));G9=[];TK9=[]};
const lg=(sz,st,c1,c2)=>{document.getElementById('LG')?.remove();const e=document.createElement('div');e.id='LG';e.style.cssText='position:fixed;z-index:99999;'+st.replace('display:flex','display:flex!important')+';visibility:visible!important;opacity:1!important';e.innerHTML=`<div style="position:relative;font:400 ${sz}px/1 'Lilita One';letter-spacing:.02em;white-space:nowrap"><span style="position:absolute;inset:0;top:.07em;color:${c2};-webkit-text-stroke:.3em ${c2}">Harvest Town</span><span style="position:absolute;inset:0;color:${c1};-webkit-text-stroke:.24em ${c1}">Harvest Town</span><span style="position:relative;background:linear-gradient(#fff,#fff6d8 50%,#ffe79a);-webkit-background-clip:text;color:transparent">Harvest Town</span></div>`;document.body.append(e)};
{const f=new FontFace('Lilita One','url(/o/lilita.woff2)');await f.load().catch(()=>{});document.fonts.add(f)}
css.textContent=HID;const L=(h,o)=>({h,o});
O(L('l',0),30.75,42.6,-.35,'wave');A(HW.mkCow(0),26.4,39.6,-.5);A(HW.mkCow(5),33.6,39.6,3.8);
A(HW.mkChicken(),29.35,43.0,-.15,.95);A(HW.mkChicken(),28.35,43.3,-.15,.55);A(HW.mkChicken(),27.6,43.4,-.15,.48);
adegan([29.4,1.9,48.6],[29.3,2.25,36],8.6);await tunggu(5000);await snap('h5C');