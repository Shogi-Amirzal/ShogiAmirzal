const L=await import('/games/tarkam/js/lib.js'),RG=await import('/games/tarkam/js/rig.js'),TM=await import('/games/tarkam/js/teams.js'),W=await import('/games/tarkam/js/world.js'),FX=await import('/games/tarkam/js/fx.js');
const{THREE,U,Bd,box,VC,rnd,cyl,sph}=L,w=c=>__E['world.js'](c);const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),sc=new THREE.Scene();sc.background=new THREE.Color();L.sky(15.5,sun,hemi,sc);U.uDir.value=1;hemi.intensity*=1.35;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
const K=K9(THREE,{sun,hemi,sunDir:new THREE.Vector3(-7,11,9)});w("api_shade=()=>{};groundY=()=>0;0".replace('groundY=()=>0;',''));w("coast=()=>-9;0");
const P=22,g=new THREE.Group(),b=new Bd(),c=new Bd(),tl=(k,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),k,0,y-h/2,(z0+z1)/2,{g:1});
tl('#86c653',-14,-2.35,0);tl('#eec07c',-2.35,16,.01);
tl('#fff8ea',-1.35,-1.2,.03,.05);
for(let i=0;i<60;i++){const x=(rnd()-.5)*(P-1),z=-1+rnd()*11;b.add(box(.10+rnd()*.12,.05,.08+rnd()*.08,.02),i%3?'#d9a564':'#f8dca6',x,.02,z,{ry:rnd()*3})}
const house=w('house'),palm=w('palm'),banana=w('banana'),bush=w('bush'),motor=w('motor');
house(b,-7.6,-5.6,.04,{w:5.2,wall:'#f9dc9f',rf:'#c9603c',ac:'#2f8f8a',awn:'#e2483d'});house(b,.4,-5.8,-.03,{w:4.8,wall:'#a9dccd',rf:'#b9523a',ac:'#d9683f',awn:'#2f8fc4'});house(b,7.4,-5.7,.02,{w:4.6,wall:'#f6b7a0',rf:'#4d8f8a',ac:'#5b7fae',awn:'#ffc23c'});
palm(b,c,-3.7,-7.2,3.4,.6);palm(b,c,4.0,-7.4,3.6,-.4);palm(b,c,-10.4,-7.2,3.5,.3);banana(b,c,3.9,-4.2,1);banana(b,c,-3.6,-4.4,.9);
const FL=['#ff7f9f','#ffd34f','#ffffff','#ff6b57'];for(const[x,s]of[[-10.3,.9],[-5,.8],[-2.7,.8],[2.9,.8],[5.2,.8],[10,.9]])bush(b,x,-2.95,s,FL);
/* pagar bendera kecil dan ban bekas pembatas lapangan */
for(let i=0;i<11;i++){const x=-10+i*2;b.add(cyl(.05,.06,1.0,8),'#8a5a34',x,.5,-2.2);b.add(box(2,.07,.05,.02),'#b07a48',x+1,.86,-2.2).add(box(2,.07,.05,.02),'#b07a48',x+1,.5,-2.2)}
for(let i=0;i<44;i++){const x=-P/2+.25+i*.5,u=(i%4)/4;b.add(box(.26,.3,.02,.005),['#e2382f','#ffffff','#f7b51c','#2f6fdb','#1ea35c'][i%5],x,2.55-.16*Math.sin(u*Math.PI),-2.2,{rz:.0})}
for(const x of[-9,-1,7])b.add(cyl(.05,.05,2.7,8),'#e8dcc0',x,1.35,-2.2);
motor(b,4.1,-1.75,.1,'#e2382f');g.add(b.mesh(VC),c.mesh(w("typeof VCD!=='undefined'?VCD:VC")));
K.strip('bg',g,P,-2.4,7.7,.28,874);
const pick=[[0,0,'ucok'],[1,1,'sari'],[2,1,'putri'],[3,0,'jago'],[6,0,'ayu'],[7,0,'reno'],[2,2,'mamat'],[1,0,'dimas']];
for(const[t,i,n]of pick){const T=TM.TEAMS[t],q=RG.makePlayer(T,T.players[i],i+7,false),N=8,sp=6.4,S=2.62;q.root.rotation.y=.98;q.t=1;for(let k=0;k<200;k++)RG.animate(q,{speed:sp},.012);q.ph=0;q.bl=9;for(let k=0;k<64;k++)RG.animate(q,{speed:sp},S/sp/N/4);q.ph=0;
 K.frames('h-'+n,q.root,N,()=>{q.bl=9;for(let k=0;k<4;k++)RG.animate(q,{speed:sp},S/sp/N/4)},2.25,.93,.2,300)}
const f=FX.createFX(sc,false);f.ball.position.set(0,0,0);f.ball.geometry.computeBoundingSphere();const br=f.ball.geometry.boundingSphere.radius;K.frames('bola',f.ball,1,()=>f.ball.rotation.set(.5,.6,.2),br*2.15,0,.2,160);
const hen=w('hen')('#ffffff');K.frames('ayam',hen,1,()=>{hen.rotation.y=1.15},.8,.3,.2,220);const gt=W.goatMesh();K.frames('kambing',gt,1,()=>{gt.rotation.y=1.1},1.75,.72,.2,300);
return JSON.stringify(K.O)
