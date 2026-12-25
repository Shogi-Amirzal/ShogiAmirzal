const m=c=>__E['main.js'](c),w=c=>__E['world.js'](c),{THREE,U,Bd,box,VC,cyl,sph,sky}=m('({THREE,U,Bd,box,VC,cyl,sph,sky})');
const mk=m('mkChar'),anim=m('anim'),setMood=m('setMood'),mobilku=m('mobilku'),HERO=m('HERO'),BJ=m('BJ'),kucing=m('kucing'),ANK=m('ANK'),PCW=m('PCW'),PCO=m('PCO');m('0');
const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();sky(12.5,sun,hemi);hemi.intensity*=1.15;U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;U.uO&&U.uO.value.set(0,0,0);
const K=K9(THREE,{sun,hemi,sunDir:new THREE.Vector3(-7,11,9)}),LAND=w('LAND'),rnd=w('rnd');
const TILES=w('TILES'),TY=w('TY'),TL=w('TL'),RW=2*w('RW'),EL=.6,NTL=5,P=TL*NTL,g=new THREE.Group(),b=new Bd(),sc=new THREE.Group(),Y=LAND,B0=w('BU.length'),tl=(k,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),k,0,Y+y-h/2,(z0+z1)/2,{g:1});
tl('#86c95a',-9.5,30,0);tl('#ecd9ae',-RW/2-.55,RW/2+.55,.03);
const dt=TILES.filter(t=>Math.abs(t.tx)>.72&&t.k!=='start');const kn=[];for(const k of['pay','evt','stop','bad','good'])kn.push(dt.find(t=>t.k===k&&!kn.includes(t))||dt.find(t=>t.k===k)||dt[kn.length%dt.length]);
kn.forEach((t,i)=>{const x=-P/2+(i+.5)*TL,c=TY[t.k];b.add(box(TL-.12,.26,RW,.09),c[1],x,Y+.10,0,{g:1}).add(box(TL-.2,.1,RW-.08,.06),c[0],x,Y+.2,0,{g:1});const m=new THREE.Mesh(t.ic.geometry,t.ic.material);m.position.set(x,Y+.265,0);m.userData.nosh=1;m.receiveShadow=true;g.add(m)});
const RD=m('mkRoda');const old=m('scene').children.length,WHx=[0],rd=RD(0,0);m('scene').remove(rd.g);rd.d.visible=false;rd.p.visible=false;for(const x of WHx){const q=rd.g.clone(true);q.position.set(x,Y,-3.6);g.add(q)}
w('sekolahKecil')(b,sc,-6.9,-5.0,0,'SD NEGERI 1','#d6323b','#7b4d2c',w('GT'));w('toko')(b,sc,6.3,-4.7,{n:'KANTOR',c:'#cfe3f7',s:'#2f7fe0',c2:'#1f4f94',p:'#33506e',t:'#3d9bf0',w:3.2});w('rumah')(b,{x:10.4,z:-5.6,w:3,d:2,h:1.5,wall:'#bfe3d2',door:'#c9543f'});
const tree=(x,z,s,cs)=>{b.add(cyl(.09*s,.14*s,1.1*s,8),'#8a5a34',x,Y+.5*s,z);const q=new THREE.InstancedMesh(w('crown')([[0,1.45*s,0,.78*s],[.42*s,1.25*s,.1,.5*s],[-.42*s,1.3*s,.05,.52*s],[0,1.95*s,0,.5*s]],320,.5*s),w('LM'),1);q.setMatrixAt(0,new THREE.Matrix4().makeTranslation(x,Y,z));q.setColorAt(0,new THREE.Color(cs));g.add(q)};
tree(-3.3,-5.0,1.25,'#7ccb50');tree(3.2,-5.2,1.3,'#ff9ec6');tree(-10.6,-5.4,1.3,'#94d15a');tree(8.4,-6.6,1.2,'#ffb066');tree(-4.4,-7.6,1.3,'#ffb066');tree(-.9,-7.4,1.25,'#94d15a');tree(2,-8.2,1.2,'#7ccb50');tree(-9.4,-8.4,1.2,'#ff9ec6');tree(5.6,-8.4,1.3,'#94d15a');
tl('#f0dcae',-10.6,-9.4,.02);tl('#35b8de',-34,-10.6,.03);tl('#9fe6f2',-10.95,-10.6,.05);tl('#7fd8ec',-13.1,-12.9,.045);tl('#7fd8ec',-16.4,-16.2,.045);
for(let i=0;i<90;i++){const x=(rnd()-.5)*(P-1),z=i%3?RW/2+1.2+rnd()*9:-RW/2-.9-rnd()*1.0;b.add(sph(.07,7),['#ff7f9f','#ffd34f','#ffffff'][i%3],x,Y+.14,z).add(cyl(.02,.02,.14,5),'#4f9f43',x,Y+.06,z)}
g.add(b.mesh(),sc);
const BU=w('BU').slice(B0).filter(q=>q[2]<-1.9);if(BU.length){const im=new THREE.InstancedMesh(w('crown')([[0,.5,0,.95]],60,.72),w('LM'),BU.length);BU.forEach(([x,y,z,r],i)=>{im.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,Y,z),new THREE.Quaternion(),new THREE.Vector3(r,r,r)));im.setColorAt(i,new THREE.Color(['#6fbd4c','#8bcf58'][i%2]))});g.add(im)}
const u=92,y0=-3.0,y1=y0+942/u/Math.cos(EL);g.position.y=-Y;K.strip('bg',g,P,y0,y1,EL,874);
/* piringan roda dan jarumnya, diputar lewat CSS */
{const T=rd.d.parent,h=new THREE.Group();const D=rd.d;D.visible=true;T.updateMatrixWorld();h.add(D);h.rotation.x=-.72;K.frames('roda',h,1,null,3.25,0,EL,360);const h2=new THREE.Group();rd.p.visible=true;h2.add(rd.p);h2.rotation.x=-.72;K.frames('jarum',h2,1,null,4.2,0,EL,300)}
const yy=(y,z)=>660-((y-y0)*Math.cos(EL)-z*Math.sin(EL))*u;K.O.info=[JSON.stringify({W:P*u,roda:WHx.map(x=>[(x+P/2)*u,yy(1.62,-3.52),3.25*u,4.2*u]),jalan:yy(.26,0),TL,RW}),0];
const FAM=[['bima','raka',0],['rani','dito',1],['putri','gilang',2],['mei','kirana',3]];
FAM.forEach(([a,z,n])=>{const h=HERO.find(q=>q.id===a),car=mobilku(h.c),q=new THREE.Group(),L=[];q.add(car.g);const add=(o,x,y,zz,hp)=>{const c=mk(o);setMood(c,'happy');c.g.position.set(x,y,zz);c.mt=2;q.add(c.g);L.push([c,hp]);c.t=n+x};
 add({...h.u,...BJ[a],ht:.84,bare:0},-.29,.14,-.06,'bike');const ps=(h.fem?PCO:PCW)[n];add({...ps,pants:'#4b4a52',skirt:ps.sty?'#4b4a52':0,boot:'#33303a',ht:.80},.29,.15,-.08,'bwave');add({...ANK[n],skin:h.u.skin,pants:'#4b6ea8',bare:1,ht:.5},-.24,.49,-.66,'duduk');const kc=kucing();kc.position.set(.28,.66,-.64);q.add(kc);
 for(const[c,p]of L)for(let i=0;i<40;i++)anim(c,p,.02,0);q.rotation.y=.8;
 K.frames('m'+n,q,4,i=>{for(const[c,p]of L)for(let k=0;k<4;k++)anim(c,p,.035,0);car.wh.forEach(o=>o.rotation.x=i*.39);},3.0,.95,.5,420)});
return JSON.stringify(K.O)
