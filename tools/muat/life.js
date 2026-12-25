const m=c=>__E['main.js'](c),w=c=>__E['world.js'](c),{THREE,U,Bd,box,VC,cyl,sph,sky}=m('({THREE,U,Bd,box,VC,cyl,sph,sky})');
const mk=m('mkChar'),anim=m('anim'),setMood=m('setMood'),mobilku=m('mobilku'),HERO=m('HERO'),BJ=m('BJ'),kucing=m('kucing'),ANK=m('ANK'),PCW=m('PCW'),PCO=m('PCO');m('0');
const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();sky(12.5,sun,hemi);hemi.intensity*=1.15;U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;U.uO&&U.uO.value.set(0,0,0);
const K=K9(THREE,{sun,hemi,sunDir:new THREE.Vector3(-7,11,9)}),LAND=w('LAND'),rnd=w('rnd');
const B0=w('BU.length');const P=21,g=new THREE.Group(),b=new Bd(),sc=new THREE.Group(),Y=LAND,tl=(k,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),k,0,Y+y-h/2,(z0+z1)/2,{g:1});
tl('#86c95a',-8,-2.1,0);tl('#efe2c6',-2.1,-1.2,.05);tl('#7b8090',-1.2,2.9,.0);tl('#efe2c6',2.9,3.6,.05);tl('#86c95a',3.6,16,0);
for(let i=0;i<7;i++)b.add(box(1.5,.03,.12,.01),'#fff6dc',-P/2+1.5+i*3,Y+.01,.85,{g:1});
for(let i=0;i<P;i++)for(const z of[-1.2,2.9])b.add(box(.94,.16,.16,.03),i%2?'#ffffff':'#e8483f',-P/2+.5+i,Y+.03,z,{g:1});
w('sekolahKecil')(b,sc,-7.6,-4.3,0,'SD NEGERI 1','#d6323b','#7b4d2c',w('GT'));
w('rumah')(b,{x:-2.7,z:-4.5,w:3,d:2,h:1.5,wall:'#bfe3d2',door:'#c9543f'});
w('toko')(b,sc,2.4,-4.2,{n:'KANTOR',c:'#cfe3f7',s:'#2f7fe0',c2:'#1f4f94',p:'#33506e',t:'#3d9bf0',w:3.2});
w('warung')(b,sc,7.2,-4.1,0,'WARUNG CINTA\nEs Teh · Bakso','#ff6f91');
const tree=(x,z,s,cs)=>{b.add(cyl(.09*s,.14*s,1.1*s,8),'#8a5a34',x,Y+.5*s,z);const q=new THREE.InstancedMesh(w('crown')([[0,1.45*s,0,.78*s],[.42*s,1.25*s,.1,.5*s],[-.42*s,1.3*s,.05,.52*s],[0,1.95*s,0,.5*s]],320,.5*s),w('LM'),1);q.setMatrixAt(0,new THREE.Matrix4().makeTranslation(x,Y,z));q.setColorAt(0,new THREE.Color(cs));g.add(q)};
tree(-5,-5.4,1.25,'#7ccb50');tree(-.1,-5.6,1.3,'#ff9ec6');tree(4.8,-5.5,1.3,'#94d15a');tree(9.9,-5.2,1.2,'#ffb066');tree(-10,-5.4,1.1,'#94d15a');
/* papan tahap hidup di trotoar */
[['SD','#e0262e',-9.6],['Kuliah','#2f7fe0',-5.05],['Kerja','#1f8a47',-.05],['Nikah','#e0609a',4.75],['Pensiun','#c98a1e',9.3]].forEach(([t,c,x])=>{b.add(cyl(.05,.06,1.5,8),'#8a5a34',x,Y+.75,-1.65);b.add(box(1.36,.52,.07,.03),'#ffffff',x,Y+1.55,-1.65,{g:1});const s=w('sign')(t,1.28,.44,c,'#fff');s.position.set(x,Y+1.55,-1.6);g.add(s)});
for(let i=0;i<40;i++){const x=(rnd()-.5)*(P-1),z=4.2+rnd()*7;b.add(sph(.07,7),['#ff7f9f','#ffd34f','#ffffff'][i%3],x,Y+.14,z).add(cyl(.02,.02,.14,5),'#4f9f43',x,Y+.06,z)}
g.add(b.mesh(),sc);
const BU=w('BU').slice(B0).filter(q=>q[2]<-1.9);if(BU.length){const im=new THREE.InstancedMesh(w('crown')([[0,.5,0,.95]],60,.72),w('LM'),BU.length);BU.forEach(([x,y,z,r],i)=>{im.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,Y,z),new THREE.Quaternion(),new THREE.Vector3(r,r,r)));im.setColorAt(i,new THREE.Color(['#6fbd4c','#8bcf58'][i%2]))});g.add(im)}
g.position.y=-Y;K.strip('bg',g,P,-2.4,7.16,.28,874);
const FAM=[['bima','raka',0],['rani','dito',1],['putri','gilang',2],['mei','kirana',3]];
FAM.forEach(([a,z,n])=>{const h=HERO.find(q=>q.id===a),car=mobilku(h.c),q=new THREE.Group(),L=[];q.add(car.g);const add=(o,x,y,zz,hp)=>{const c=mk(o);setMood(c,'happy');c.g.position.set(x,y,zz);c.mt=2;q.add(c.g);L.push([c,hp]);c.t=n+x};
 add({...h.u,...BJ[a],ht:.84,bare:0},-.29,.14,-.06,'bike');const ps=(h.fem?PCO:PCW)[n];add({...ps,pants:'#4b4a52',skirt:ps.sty?'#4b4a52':0,boot:'#33303a',ht:.80},.29,.15,-.08,'bwave');add({...ANK[n],skin:h.u.skin,pants:'#4b6ea8',bare:1,ht:.5},-.24,.49,-.66,'duduk');const kc=kucing();kc.position.set(.28,.66,-.64);q.add(kc);
 for(const[c,p]of L)for(let i=0;i<40;i++)anim(c,p,.02,0);q.rotation.y=.8;
 K.frames('m'+n,q,4,i=>{for(const[c,p]of L)for(let k=0;k<4;k++)anim(c,p,.035,0);car.wh.forEach(o=>o.rotation.x=i*.39);},3.0,.95,.24,420)});
return JSON.stringify(K.O)
