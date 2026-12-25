import sys,base64;sys.path.insert(0,'/tmp')
from g import *
from PIL import Image
import io
JS=r'''(async function(){
 var R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=renderer.toneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);
 var S=new THREE.Scene(),H=new THREE.HemisphereLight(C('#eaf4ff'),C('#b0a478'),.78),L=new THREE.DirectionalLight(C('#fff0d4'),1.25);L.position.set(-7,12,9);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.camera.left=L.shadow.camera.bottom=-6;L.shadow.camera.right=L.shadow.camera.top=6;L.shadow.camera.far=40;L.shadow.normalBias=.03;S.add(H,L);
 VIL.U.uN.value=0;var cam=new THREE.PerspectiveCamera(20,1,.1,100),O={};
 function shot(n,o,w,h,vis,cy,el){S.add(o);o.traverse(function(m){if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false}});R.setSize(w,h,false);cam.aspect=w/h;var d=vis/2/Math.tan(10*Math.PI/180);cam.position.set(0,cy+Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(0,cy,0);cam.updateProjectionMatrix();R.render(S,cam);R.render(S,cam);O[n]=R.domElement.toDataURL('image/png');S.remove(o)}
 XMAS=false;
 var K9={cat:1.45,dragon:1.98,whale:1.98,wolf:1.45,bear:1.45,elephant:2.0,turtle:1.25,owl:1.25};var ks=['cat','dragon','whale','wolf','bear','elephant','turtle','owl'];
 for(var k of ks){await needModel(k);var ch=CH.filter(function(c){return c.k===k})[0],g=makePawn(ch),u=g.userData;u.seed=3;if(u.bubble)u.bubble.visible=false;(u.ring||{}).visible=false;
  g.traverse(function(m){if(m.isMesh&&m.geometry&&(/Ring|Torus/.test(m.geometry.type))&&!m.isSkinnedMesh)m.visible=false});
  g.rotation.y=1.0;for(var i=0;i<20;i++)u.anim(1+i*.05,.05,g);shot(k+'0',g,440,440,K9[k]*1.0,K9[k]*.5-.12,.16);
  u.hop=true;u.mvT=1;u.pf=0;for(i=0;i<14;i++){u.pu=.45;u.anim(2+i*.05,.05,g)}shot(k+'1',g,440,440,K9[k]*1.0,K9[k]*.5-.12,.16)}
 function V(k,x,y,z,s,ry){var m=VIL.solo(k,k==='sail');m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.y=ry||0;return m}
 function lump(col,x,y,z,s,sy){var m=mesh(new THREE.IcosahedronGeometry(1,3),std(col,{roughness:1}),x,y,z,s,s*(sy||1),s);return m}
 function awan(g,y,sc,n){var r=[[0,0,0,1],[-1.05,-.12,.1,.72],[1.05,-.1,.15,.76],[-1.75,-.28,0,.46],[1.8,-.26,0,.5],[.45,.12,-.4,.8],[-.5,.1,-.35,.78],[0,-.25,.55,.75],[.8,-.3,.5,.55],[-.8,-.3,.5,.55]];r.slice(0,n||10).forEach(function(q){g.add(lump('#ffffff',q[0]*sc,y+q[1]*sc,q[2]*sc,q[3]*sc,.72))})}
 /* petak bernomor di atas awan */
 [['p1','7',null,null,'n',0],['p2','12',null,{up:true,d:6},'n',1],['p3','18','🎁',null,'card',0],['p4','25',null,null,'n',3]].forEach(function(q){var g=new THREE.Group();awan(g,-1.0,1.02);var pg=new THREE.Group();pg.add(V('pad',0,0,0,.001),mesh(new THREE.LatheGeometry([[0,-.3],[.86,-.3],[.92,0],[.88,.09],[.8,.14],[0,.14]].map(function(a){return new THREE.Vector2(a[0],a[1])}),48),std(q[3]?'#1fa85f':q[4]==='card'?'#e0a437':'#e2c79a',{roughness:.6}),0,0,0));var d=new THREE.Mesh(new THREE.CircleGeometry(.8,48),new THREE.MeshBasicMaterial({map:padTexN(q[1],q[2],null,q[3],null,q[4],q[5]),transparent:true,toneMapped:false}));d.rotation.x=-Math.PI/2;d.position.y=.146;pg.add(d);pg.scale.setScalar(1.25);g.add(pg);shot(q[0],g,520,360,3.2,-.55,.42)});
 /* pulau terbang */
 function pulau(r){var g=new THREE.Group();g.add(mesh(new THREE.LatheGeometry([[0,.14],[r*.7,.12],[r*.95,.02],[r,-.12],[r*.96,-.26]].map(function(a){return new THREE.Vector2(a[0],a[1])}),40),std('#8fcf52',{roughness:1}),0,0,0));for(var i=0;i<34;i++){var u=i/34,rr0=r*.92*Math.sqrt(1-u),a=i*2.4;g.add(mesh(new THREE.DodecahedronGeometry(1,0),std(['#a8744a','#8f5f3c','#bd8a5c'][i%3],{roughness:1}),Math.cos(a)*rr0*.62,-.78-u*r*.86,Math.sin(a)*rr0*.62,r*(.42-.24*u),r*(.36-.14*u),r*(.42-.24*u)))}return g}
 function pohon(g,x,z,s,c){var m=new THREE.Matrix4().compose(new V3(x,.1,z),new THREE.Quaternion(),new V3(s,s,s));g.add(VIL.stat([['trunk0',m]]));g.add(VIL.leaves('crown0',[[m,C(c)]]))}
 var A=pulau(2.1);A.add(V('mill',-.1,.1,-.3,.5,.35),(function(){var q=V('sail',-.1+Math.sin(.35)*.62,1.86,-.3+Math.cos(.35)*.62,.5,.35);return q})());pohon(A,1.25,-.1,.62,'#7cc94c');pohon(A,-1.35,.2,.5,'#ff9fc0');pohon(A,.95,.85,.36,'#93d858');A.add(V('hay',.35,.12,1.15,.5,.4),V('sheep',-.75,.12,1.15,.7,.9));shot('i1',A,640,760,6.7,.05,.24);
 var B=pulau(2.1);B.add(V('castle',0,.1,-.2,.5,0));pohon(B,1.5,.5,.42,'#7cc94c');pohon(B,-1.5,.45,.46,'#93d858');B.add(V('balloon',9,9,9,.01));shot('i2',B,640,760,6.7,.05,.24);
 var D=new THREE.Group();D.add(V('balloon',0,0,0,1));var b9=new THREE.Box3().setFromObject(D);shot('bl',D,320,440,(b9.max.y-b9.min.y)*1.08,(b9.max.y+b9.min.y)/2,.02);
 var E1=new THREE.Group();awan(E1,0,1.3);shot('aw',E1,600,300,3.1,0,.2);
 var Dd=dice.clone();Dd.visible=true;Dd.position.set(0,0,0);Dd.scale.setScalar(1);Dd.rotation.set(.5,.6,.25);var bb=new THREE.Box3().setFromObject(Dd);shot('dd',Dd,260,260,(bb.max.y-bb.min.y)*1.12,0,0);
 return JSON.stringify(O)})()'''
with sync_playwright() as p:
    b=p.chromium.launch(args=A);pg=page(b,500,400,extra="window.__HQ='&q=low&test';");pg.wait_for_function("__ev('VIL.ready')",timeout=60000);pg.wait_for_timeout(1500)
    pg.set_default_timeout(200000);r=json.loads(pg.evaluate("c=>eval(c)" if 0 else "c=>__ev(c)",JS));print([e for e in pg.errs if 'vercel' not in e and '404' not in e][:4]);b.close()
S=Image.new('RGB',(1800,1500),(150,200,240));x=y=0;hm=0
for k,v in r.items():
    m=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA');m.save('/tmp/sp_%s.png'%k);t=m.resize((m.width//2,m.height//2))
    if x+t.width>1800:x=0;y+=hm;hm=0
    S.paste(t,(x,y),t);x+=t.width;hm=max(hm,t.height)
S.save('/tmp/sp.png')
