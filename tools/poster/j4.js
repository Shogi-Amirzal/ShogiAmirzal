await sampai(()=>window.__CR&&__CR.W);await tunggu(1200);window.__man=1;const C=__CR,R=C.R,m=__E['main.js'],{THREE}=__E['engine.js']('({THREE})'),cam=m('cam'),G=C.G,U=m('U');
const css=document.createElement('style');document.head.append(css);css.textContent='body>*:not(canvas):not(#LG){}#LG{position:fixed;z-index:99;pointer-events:none}';
const lg=(html,st)=>{document.getElementById('LG')?.remove();const d=document.createElement('div');d.id='LG';d.style.cssText=st;d.innerHTML=html;document.body.append(d)};
let me,A,ox,oz,oy,sAwal=0;
m('hero=1');
const mm=m('fill');let bad=0,seen=new Set();for(let i=0;i<300;i++){const L=mm([{c:1,g:0,b:0}]);L.forEach(e=>seen.add(e.c));if(L.length!=8||new Set(L.map(e=>e.c)).size!=8)bad++}console.log('@bot',[...seen].sort().join(),'salah',bad);
C.solo(0);await sampai(()=>R.on&&R.K.length==8);for(let i=0;i<60*4.6;i++)C.step(1/60);me=R.me;console.log('@me',me.c,R.K.map(k=>k.c).join());me.bot=true;
for(let i=0;i<60*6;i++)C.step(1/60);
const SJm=__E['senjata.js'];me.cw=0;me.spin=0;console.log('@v0',me.v.toFixed(1),'pakai',SJm('tembak')(me));const T=[];
const pot=async n=>{G.shot();G.draw();G.draw();await snap(n)};
let x=0;for(let f=1;f<=170;f++){C.step(1/60);if([1,10,20,24,40,90,150].includes(f))T.push([f,+me.v.toFixed(1),+me.gh.toFixed(2),me.jg?1:0,+me.V.jr.e.toFixed(2)]);if([8,20,45,95,150].includes(f))await pot('jm'+(x++))}
console.log('@'+JSON.stringify(T),'akhir',me.V.jr.e,me.V.jr.f.toFixed(3));for(let i=0;i<60*40;i++)C.step(1/60);console.log('@ok',R.t.toFixed(1),me.lap,R.K.map(k=>k.c+':'+k.prog.toFixed(0)).join(' '));
