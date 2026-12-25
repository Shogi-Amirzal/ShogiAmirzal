/* Peta tambahan Cloud Hop: Pirate Bay dan Lava Island. Dipanggil index.html lewat CHMaps(E); E = alat bersama dari index.html.
   Tiap peta mengembalikan objek yang bentuknya sama dengan buildLembah, ditambah aturan khas per ronde:
   - setRound(r,inst): atur keadaan papan untuk ronde r (dipakai host, tamu online, dan simpanan)
   - round(r): dipanggil host di awal ronde baru (animasi + memindahkan pemain)
   - info(): satu kalimat keadaan papan untuk baris giliran */
window.CHMaps=function(E){'use strict';
var T3=E.THREE,V3=T3.Vector3,C=E.C,VIL=E.VIL,mesh=E.mesh,std=E.std,MP=1.0,SP1=Math.sin(MP),CP1=Math.cos(MP);
function lerp(a,b,t){return a+(b-a)*t}function smooth(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function nz(x,z){return Math.sin(x*1.1+z*.7+1.3)*Math.cos(x*.6-z*1.2)+.5*Math.sin(x*2.3-z*1.9)*Math.cos(z*2.1+x*.9)}
function mx(x,y,z,ry,s,sy){return new T3.Matrix4().compose(new V3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(0,ry||0,0)),new V3(s,sy||s,s))}
var R=Math.random;

/* ---------- laut & lava: satu bidang datar yang tahu kedalaman tanah di bawahnya ---------- */
function hTex(H,W,Z){var a=new Uint8Array(W*Z*4);for(var i=0;i<W*Z;i++){var v=Math.max(0,Math.min(65535,(H[i]+4)/16*65535))|0;a[i*4]=a[i*4+1]=a[i*4+2]=Math.round((H[i]+4)/16*255);a[i*4+3]=255}var t=new T3.DataTexture(a,W,Z,T3.RGBAFormat);t.magFilter=t.minFilter=T3.LinearFilter;t.needsUpdate=true;return t}
function fluid(kind,tex,HX,HZ){var U=VIL.U,lv={value:0},sea=kind==='sea',m=new T3.MeshStandardMaterial({roughness:sea?.5:1,metalness:0,transparent:true,depthWrite:false});VIL.mats();
 m.onBeforeCompile=function(s){s.uniforms.uT=U.uT;s.uniforms.uN=U.uN;s.uniforms.uNt=U.uNt;s.uniforms.uH={value:tex};s.uniforms.uRh={value:new T3.Vector4(-HX,-HZ,2*HX,2*HZ)};s.uniforms.uLv=lv;
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  var body=sea?'float n=texture2D(uNt,w*.05+vec2(uT*.004,uT*.006)).r,m=texture2D(uNt,w*.13-vec2(uT*.006,uT*.003)).b,ca=texture2D(uNt,w*.085+vec2(uT*.007,-uT*.009)).g;'+
   'vec3 c=mix(vec3(.13,.66,.66),vec3(.03,.38,.62),smoothstep(.05,1.0,d+(n-.5)*.35));c=mix(c,vec3(.012,.20,.46),smoothstep(.9,1.9,d+(n-.5)*.9));c*=.92+.2*m;'+
   'c+=ca*ca*mix(.16,.05,smoothstep(.2,1.4,d))*(1.-uN);c+=smoothstep(.62,.70,texture2D(uNt,w*vec2(.10,.24)+vec2(uT*.010,0.)).b)*smoothstep(.5,.7,n)*.22*(1.-uN*.6);'+
   'float fo=smoothstep(.20,.10,d+(m-.5)*.16+.05*sin(uT*.9+n*9.));float f2=smoothstep(.05,.0,abs(d-.42-.07*sin(uT*.7+n*7.))-.012+(m-.5)*.05)*.55;c=mix(c,vec3(.95,.99,1.),max(fo,f2)*(.92-.4*uN));'+
   'diffuseColor=vec4(c,mix(.50,.97,smoothstep(.02,.75,d))*smoothstep(-.02,.03,d));'
   :'float m=texture2D(uNt,w*.16+vec2(-uT*.006,uT*.004)).b,b=texture2D(uNt,w*.017+uT*.0012).r,b2=texture2D(uNt,w*.05-uT*.002).r;vec2 q=w*.032+(vec2(b2,texture2D(uNt,w*.05+.37).r)-.5)*.05+vec2(uT*.003,-uT*.0022);float n=texture2D(uNt,q).g;'+
   'float near=smoothstep(1.7,.0,d)*in0,hot=max(near,smoothstep(.56,.80,b)*.55),k=smoothstep(mix(.80,.40,hot),mix(1.02,.95,hot),n+(m-.5)*.09),ed=smoothstep(.34,.06,d+(m-.5)*.22);'+
   'vec3 c=mix(vec3(.040,.013,.018),vec3(.095,.026,.026),m*.6+b2*.4)+vec3(.16,.022,.0)*near;gl=mix(vec3(0.),mix(vec3(.95,.10,.012),vec3(1.,.42,.05),smoothstep(.3,.9,k)),k*(.40+.6*hot))+vec3(1.,.55,.10)*ed*(.85+.15*sin(uT*2.+m*8.));'+
   'diffuseColor=vec4(c,smoothstep(-.02,.03,d));';
  s.fragmentShader='uniform float uT,uN,uLv;uniform sampler2D uNt,uH;uniform vec4 uRh;varying vec3 vW;vec3 gl;\n'+s.fragmentShader.replace('#include <color_fragment>','gl=vec3(0.);{vec2 w=vW.xz,uvh=(w-uRh.xy)/uRh.zw;float in0=step(0.,uvh.x)*step(uvh.x,1.)*step(0.,uvh.y)*step(uvh.y,1.),h=mix(-1.7,texture2D(uH,uvh).r*16.-4.,in0),d=uLv-h;'+body+'}')
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;')};
 m.customProgramCacheKey=function(){return'chfl'+kind};
 var g=new T3.PlaneGeometry(260,260);g.rotateX(-Math.PI/2);g.addEventListener('dispose',function(){tex.dispose();m.dispose()});var o=new T3.Mesh(g,m);o.receiveShadow=true;o.renderOrder=3;o.frustumCulled=false;o.userData.set=function(y){o.position.y=y;lv.value=y};return o}

/* ---------- kerangka bersama: jalur, petak, link, hiasan ---------- */
function base(o){
 var pre=E.preset(),N=E.len(),LST=N-1,big=N>40,SPT=big?2.5:2.95,A=E.areaAsp(),cls=E.cls(),LY=o.lay[cls],RA=Math.max(.45,Math.min(2.3,A*.79))*(o.ra||1)*(o.raq&&!big&&cls==='L'?o.raq:1),HZ=10,HX,i,j,S,TOT,cv,NS=1400,g=new T3.Group(),G=new T3.Group(),feats=[],occ=[],ST=[],lv={};
 function W(c){return new V3((c[0]/LY.w-.5)*1.8*HX,0,(c[1]/LY.h-.5)*1.8*HZ)}
 function mk(){HX=HZ*RA;cv=new T3.CatmullRomCurve3(LY.ctrl.map(W),false,'centripetal');S=[];var a=0,pv=null;for(i=0;i<=NS;i++){var p=cv.getPoint(i/NS);if(pv)a+=Math.hypot(p.x-pv.x,p.z-pv.z);S.push({x:p.x,z:p.z,a:a});pv=p}TOT=a}
 mk();HZ*=LST*SPT/TOT;mk();
 for(var tr=0;tr<9;tr++){var P=[],mn=99;for(i=0;i<N;i++)P.push(S[Math.min(NS,at0(TOT*i/LST))]);for(i=0;i<N;i++)for(j=i+3;j<N;j++)mn=Math.min(mn,Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z));if(mn>=SPT*.92)break;HZ*=1.06;mk()}
 function at0(a){var lo=0,hi=NS;while(hi-lo>1){var m=(lo+hi)>>1;if(S[m].a<a)lo=m;else hi=m}return a-S[lo].a<S[hi].a-a?lo:hi}
 function atA(a){a=Math.max(0,Math.min(TOT,a));var lo=0,hi=NS;while(hi-lo>1){var m=(lo+hi)>>1;if(S[m].a<a)lo=m;else hi=m}var p=S[lo],q=S[hi],t=(a-p.a)/((q.a-p.a)||1);return{x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),y:lerp(p.y||0,q.y||0,t)}}
 var SP=TOT/LST,PR=Math.max(1,Math.min(1.35,SP/2.05)),x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;S.forEach(function(q){q.u=q.a/TOT;x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)});
 var K={cls:cls,N:N,LST:LST,big:big,S:S,TOT:TOT,SP:SP,PR:PR,atA:atA,W:W,x0:x0,x1:x1,z0:z0,z1:z1,HX:0,HZ:0,g:g,G:G,feats:feats,occ:occ,ST:ST,lv:lv,LY:LY,sc:[],scS:[],sHX:HX,sHZ:HZ};
 var NP=[];for(i=0;i<N;i++){var q=atA(TOT*i/LST);NP.push(q)}K.NP=NP;
 /* jalan pintas (gosong pasir) */
 function segD(p,a,b){var dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)}
 if(o.cuts){if(pre&&pre.sc)K.sc=pre.sc.map(function(c){return[c[0],c[1],c[2]]});else o.cuts.forEach(function(c){var best=null;for(var a=Math.max(2,Math.round(c[0]*LST));a<=Math.round(c[1]*LST);a++)for(var b=a+6;b<=a+15&&b<LST-1;b++){var d=Math.hypot(NP[a].x-NP[b].x,NP[a].z-NP[b].z);if(d<SP*(o.dmin||2)||d>SP*4.6)continue;var cl=99;for(var t=0;t<N;t++)if(t!==a&&t!==b)cl=Math.min(cl,segD(NP[t],NP[a],NP[b]));if(cl<SP*.66)continue;var s=(b-a)/(d/SP)*1.2+cl*.4+R()*.8;if(!best||s>best.s)best={s:s,c:[a,b,Math.max(2,Math.round(d/SP)-1)]}}if(best&&!K.sc.some(function(q){return Math.abs(q[0]-best.c[0])<3||Math.abs(q[1]-best.c[1])<2||(best.c[0]<q[1]&&best.c[1]>q[0]&&Math.abs(best.c[0]-q[1])<2)}))K.sc.push(o.cliff?[best.c[0],best.c[1],1]:best.c)});
  K.sc.forEach(function(c){var a=NP[c[0]],b=NP[c[1]];for(var t=0;t<=30;t++)K.scS.push({x:lerp(a.x,b.x,t/30),z:lerp(a.z,b.z,t/30),t:t/30,sc:true})})}
 var SS=S.filter(function(s,i){return i%4===0});
 function near(x,z,main){var bd=1e9,bs=null,L=main?[SS]:[SS,K.scS];L.forEach(function(A){for(var t=0;t<A.length;t++){var s=A[t],dx=x-s.x,dz=z-s.z,d=dx*dx+dz*dz;if(d<bd){bd=d;bs=s}}});return{d:Math.sqrt(bd),s:bs}}
 K.near=near;K.SS=SS;
 /* --- tanah --- */
 o.shape(K);var mg=o.margin||6;HX=Math.max(-x0,x1)+mg;HZ=Math.max(-z0,z1)+mg;K.HX=HX;K.HZ=HZ;
 var stp=.32,sx=Math.round(2*HX/stp),sz=Math.round(2*HZ/stp),n1=sx+1,n2=sz+1,H=new Float32Array(n1*n2),pos=new Float32Array(n1*n2*3),col=new Float32Array(n1*n2*3),ix,iz,id;
 for(iz=0;iz<n2;iz++)for(ix=0;ix<n1;ix++){id=iz*n1+ix;var x=-HX+ix*2*HX/sx,z=-HZ+iz*2*HZ/sz,h=o.height(K,x,z);H[id]=h;pos[id*3]=x;pos[id*3+1]=h;pos[id*3+2]=z}
 function gY(x,z){var fx=Math.max(0,Math.min(sx-.001,(x+HX)/(2*HX)*sx)),fz=Math.max(0,Math.min(sz-.001,(z+HZ)/(2*HZ)*sz)),a=fx|0,b=fz|0,tx=fx-a,tz=fz-b;return lerp(lerp(H[b*n1+a],H[b*n1+a+1],tx),lerp(H[(b+1)*n1+a],H[(b+1)*n1+a+1],tx),tz)}
 K.gY=gY;K.slope=function(x,z){return Math.hypot(gY(x+.3,z)-gY(x-.3,z),gY(x,z+.3)-gY(x,z-.3))/.6};
 for(iz=0;iz<n2;iz++)for(ix=0;ix<n1;ix++){id=iz*n1+ix;var c=o.color(K,pos[id*3],H[id],pos[id*3+2],K.slope(pos[id*3],pos[id*3+2]));col[id*3]=c.r;col[id*3+1]=c.g;col[id*3+2]=c.b}
 var tg=new T3.PlaneGeometry(2*HX,2*HZ,sx,sz);tg.rotateX(-Math.PI/2);tg.setAttribute('position',new T3.BufferAttribute(pos,3));tg.setAttribute('color',new T3.BufferAttribute(col,3));tg.computeVertexNormals();
 var terr=new T3.Mesh(tg,VIL.mats().gr);terr.receiveShadow=terr.castShadow=true;G.add(terr);K.tex=hTex(H,n1,n2);K.gd=VIL.ground(HX,HZ);
 /* --- petak --- */
 var nodes=K.nodes=[],links,ty=[];for(i=0;i<N;i++)ty.push(o.nodeY(K,i));
 var ex=[];K.sc.forEach(function(c){ex.push(c[0],c[1])});var gen=E.genLinks(ty,ex,o.kinds);links=K.links=gen.links;
 for(i=0;i<N;i++){var n=E.mkNode(nodes,new V3(NP[i].x,ty[i]+.23,NP[i].z),'n',i/LST);n.num=i+1;n.ty=ty[i];n.zone=o.zone(i/LST);n.bounce=0;n.onBridge=o.bridge?o.bridge(K,i):false}
 for(i=0;i<LST;i++){nodes[i].next.push(nodes[i+1]);nodes[i+1].prev=nodes[i]}
 nodes[0].type='start';nodes[LST].type='finish';gen.cards.slice().sort(function(a,b){return a-b}).forEach(function(c,ci){nodes[c].type=E.mini()&&ci%3===1?'game':'card'});
 K.cuts=[];K.sc.forEach(function(c){var a=nodes[c[0]],b=nodes[c[1]],pv=a,made=[];for(var t=1;t<=c[2];t++){var u=t/(c[2]+1),y=typeof o.cutY==='function'?o.cutY(K,c):o.cutY,nn=E.mkNode(nodes,new V3(lerp(a.pos.x,b.pos.x,u),y+.23,lerp(a.pos.z,b.pos.z,u)),'n',lerp(a.prog,b.prog,u));nn.num=o.cliff?'4+':c[0]+1+'·'+t;nn.cliff=!!o.cliff;nn.chest=!o.cliff&&t===Math.ceil(c[2]/2);nn.ty=y;nn.zone=a.zone;nn.bounce=0;nn.shortcut=true;nn.cut=true;if(t===1)nn.branch=true;else pv.next.push(nn);nn.prev=pv;pv=nn;made.push(nn)}pv.next.push(b);K.cuts.push({a:a,b:b,n:made})});
 links.forEach(function(L){L.from=nodes[L.from];L.to=nodes[L.to];L.type=E.KIND[L.kind].tp;if(!pre&&o.rekind)L.kind=o.rekind(K,L);L.name=E.KIND[L.kind].nm;L.from.link=L});
 /* koin emas: di petak biasa, berjarak rata (sama di semua perangkat karena diturunkan dari susunan petak) */
 if(o.gold){var lc=0;nodes.forEach(function(n){if(n.chest)n.gold=3;else if(!n.cut&&n.type==='n'&&!n.link&&n.id-lc>=3){n.gold=1;lc=n.id}})}
 /* --- gambar petak --- */
 var badges=[],MC={};function pm(c){return MC[c]||(MC[c]=std(c,{roughness:.65}))}
 var padG=new T3.LatheGeometry([[0,-.25],[.86,-.25],[.9,0],[.86,.075],[.79,.11],[0,.11]].map(function(a){return new T3.Vector2(a[0],a[1])}),20),dG=new T3.CircleGeometry(.79,30);
 nodes.forEach(function(n,k){var pg=new T3.Group(),bob=new T3.Group(),sc=n.cliff?PR*.74:n.shortcut?PR*.85:PR,lk=null,tgc=null,icon=null;pg.position.set(n.pos.x,n.ty,n.pos.z);pg.scale.set(sc,1,sc);pg.add(bob);
  bob.add(mesh(padG,pm({start:'#3fbf8c',card:'#e0a437',game:'#8f62e6'}[n.chest||n.cliff?'card':n.type]||(n.link?(n.link.type==='ladder'?'#1fa85f':'#d63a55'):o.padc[n.zone])),0,.12,0));
  if(n.type==='finish')icon='🏆';else if(n.chest)icon='💰';else if(n.cliff)icon='🧗';else if(n.type==='card')icon=E.xmas()?'🎁':'🃏';else if(n.type==='game')icon='🎮';
  if(n.link)lk={up:n.link.type==='ladder',d:Math.max(1,Math.abs(Math.round((n.link.to.prog-n.prog)*LST)))};links.forEach(function(L){if(L.to===n)tgc=L.type==='ladder'?'#19b864':'#e8264f'});
  var dec=new T3.Mesh(dG,new T3.MeshBasicMaterial({map:E.padTexN(String(n.num),icon,null,lk,tgc,n.chest||n.cliff?'card':n.type,o.padz[n.zone]),transparent:true,depthWrite:false,toneMapped:false}));dec.userData.decal=true;dec.rotation.x=-Math.PI/2;dec.position.y=.235;dec.renderOrder=2;bob.add(dec);
  if(lk){var bs=new T3.Sprite(new T3.SpriteMaterial({map:E.badgeTex(lk.up,lk.d,E.KIND[n.link.kind].em),depthTest:false,toneMapped:false}));bs.renderOrder=9;bs.userData.n=n;badges.push(bs);bs.scale.set(1.5,.75,1);bs.position.y=1.15;pg.add(bs);feats.push(function(T){bs.position.y=1.15+Math.sin(T*2.4+k)*.1})}
  if(n.type==='card'){var cm=mesh(new T3.BoxGeometry(.4,.58,.05),std('#ffd166',{emissive:C('#ff9f1a'),emissiveIntensity:.6,metalness:.3,roughness:.3}),0,1.05,0);pg.add(cm);feats.push(function(T){cm.scale.setScalar(E.taken(n)||n.sub?.001:1);cm.rotation.y=T*1.6;cm.position.y=1.05+Math.sin(T*2+k)*.08})}
  if(n.gold!==undefined){var co=new T3.Group(),cG=new T3.CylinderGeometry(.3,.3,.09,20),cI=new T3.CylinderGeometry(.2,.2,.11,16);cG.rotateX(Math.PI/2);cI.rotateX(Math.PI/2);var q9=n.chest?[[-.32,0],[.32,0],[0,.42]]:[[0,0]];q9.forEach(function(v){co.add(mesh(cG,std('#ffc21f',{emissive:C('#b06a00'),emissiveIntensity:.55,metalness:.25,roughness:.3}),v[0],v[1],0),mesh(cI,std('#ffe27a',{emissive:C('#c98a10'),emissiveIntensity:.5,roughness:.3}),v[0],v[1],0))});pg.add(co);feats.push(function(T){co.scale.setScalar(n.gold>0&&!n.sub?1:.001);co.rotation.y=T*2+k;co.position.y=.82+Math.sin(T*2.4+k)*.06;co.position.z=-.62})}
  if(n.type==='game'){var gd=new T3.Group();gd.add(mesh(new T3.BoxGeometry(.44,.44,.44),std('#a06bff',{emissive:C('#6a2fe0'),emissiveIntensity:.55,roughness:.3}),0,0,0));[[0,0,.23],[.23,0,0],[-.23,0,0],[0,0,-.23],[0,.23,0]].forEach(function(q){gd.add(mesh(E.sphG,E.white,q[0],q[1],q[2],q[0]?.03:.1,q[1]?.03:.1,q[2]?.03:.1))});gd.position.y=1.05;pg.add(gd);feats.push(function(T){gd.scale.setScalar(E.taken(n)||n.sub?.001:1);gd.rotation.set(.5,T*1.5,.4);gd.position.y=1.05+Math.sin(T*2+k)*.09})}
  pg.traverse(function(q){if(q.isMesh&&q!==dec)q.castShadow=q.receiveShadow=true});n.pg=pg;n.bob=bob;g.add(pg)});
 feats.push(function(T,dt){nodes.forEach(function(n){if(n.bounce>0){n.bounce=Math.max(0,n.bounce-dt*2.2);var b=n.bounce,w=Math.sin((1-b)*Math.PI*3);n.bob.position.y=-w*b*.1;n.bob.scale.set(1+w*b*.05,1,1+w*b*.05)}})});
 /* --- panah link: hanya tampil saat mendarat / petak diketuk --- */
 var dm=new T3.Object3D(),chG=new T3.ConeGeometry(1,1.6,4);chG.rotateX(Math.PI/2);var dM={ladder:new T3.MeshBasicMaterial({color:C('#ffe14d'),toneMapped:false,depthTest:false,transparent:true}),snake:new T3.MeshBasicMaterial({color:C('#ff3d5e'),toneMapped:false,depthTest:false,transparent:true})};
 links.forEach(function(L){var a=L.from.pos.clone(),b=L.to.pos.clone(),m;a.y+=.5;b.y+=.5;m=a.clone().lerp(b,.5);m.y+=2.2+a.distanceTo(b)*.2;var c3=new T3.QuadraticBezierCurve3(a,m,b),Lc=c3.getLength(),cnt=Math.max(5,Math.round(Lc/.9)),im=new T3.InstancedMesh(chG,dM[L.type],cnt),pp=new V3(),tt=new V3();im.frustumCulled=false;im.visible=false;im.renderOrder=8;g.add(im);
  feats.push(function(T){im.visible=(L.shU||0)>T;if(!im.visible)return;for(var t=0;t<cnt;t++){var u=(t/cnt+T*.9/Lc)%1;c3.getPointAt(u,pp);c3.getTangentAt(u,tt);dm.position.copy(pp);dm.lookAt(pp.x+tt.x,pp.y+tt.y,pp.z+tt.z);var s=.17*Math.sin(Math.PI*u)+.11;dm.scale.set(s,s*.5,s);dm.updateMatrix();im.setMatrixAt(t,dm.matrix)}im.instanceMatrix.needsUpdate=true})});
 /* --- menaruh hiasan: tidak boleh menutupi petak dari kamera peta --- */
 function hides(x,z,y,h,w){for(var k=0;k<nodes.length;k++){var n=nodes[k];if(n.pos.z>z-.2||Math.abs(n.pos.x-x)>w+.95*PR)continue;var v=n.ty*CP1-n.pos.z*SP1,a=y*CP1-z*SP1;if(v-.75*PR*SP1<a+h*CP1&&v>a-.4)return true}return false}
 function free(x,z,r){for(var k=0;k<occ.length;k++)if(Math.hypot(x-occ[k][0],z-occ[k][1])<r+occ[k][2])return false;return true}
 K.hides=hides;K.free=free;
 /* q: {r jari-jari, m jarak ke jalan, h tinggi, w lebar, y:[min,max] tinggi tanah, s kemiringan maks, u:[a,b] bagian jalur, c:[x,z] dekat titik, n percobaan} */
 K.find=function(q){var b=null,bs=1e9;for(var t=0;t<(q.n||260);t++){var x=(R()*2-1)*(HX-1),z=(R()*2-1)*(HZ-1),y=gY(x,z),yr=q.y||[.5,99];if(y<yr[0]||y>yr[1]||!free(x,z,q.r))continue;var N0=near(x,z);if(N0.d<q.m*PR+q.r*.4||(q.far&&N0.d>q.far))continue;if(q.u){var N1=near(x,z,true);if(N1.s.u<q.u[0]||N1.s.u>q.u[1])continue}if(K.slope(x,z)>(q.s||.5)||(!q.any&&hides(x,z,y,q.h||.3,q.w||q.r)))continue;var sc=q.c?Math.hypot(x-q.c[0],z-q.c[1])+R():q.close?N0.d:R();if(sc<bs){bs=sc;b=[x,z,y]}if(!q.c&&!q.close)break}return b};
 K.put=function(k,x,z,ry,s,y,tint){var m=mx(x,y===undefined?gY(x,z)-.03:y,z,ry,s);ST.push(tint?[k,m,tint]:[k,m]);return m};
 K.drop=function(k,cnt,q,s0,s1,cb){for(var t=0;t<cnt;t++){var p=K.find(q);if(!p)continue;occ.push([p[0],p[1],q.r*.85]);var s=s0+R()*(s1-s0),kk=typeof k==='string'?k:k[t%k.length],m=K.put(kk,p[0],p[1],q.face!==undefined?(R()-.5)*q.face:R()*6.28,s);K.gd.ao(p[0],p[1],q.r*.8,.5);if(cb)cb(p,s,m)}};
 K.bush=function(x,y,z,s,c){ST.push(['bushc',mx(x,y,z,x*3,s)]);(lv.bush=lv.bush||[]).push([mx(x,y,z,z*5,s),C(c)])};
 K.water=function(x,z,r,deep){var b=null,bs=1e9;for(var a=0;a<6.28;a+=.26)for(var d=r;d<7;d+=.3){var X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(gY(X,Z)>deep||near(X,Z).d<r||!free(X,Z,.6))continue;var s=d+(Z<z?.5:0);if(s<bs){bs=s;b=[X,Z]}}return b};
 /* gapura Start & Finish */
 function gate(n0,n1,txt,c1,c2,hoop,fin){var gy=Math.atan2(n1.pos.x-n0.pos.x,n1.pos.z-n0.pos.z)+(fin?Math.PI:0),gs=.86*PR;[-1,1].forEach(function(sd){var x=n0.pos.x+Math.cos(gy)*sd*1.35*gs,z=n0.pos.z-Math.sin(gy)*sd*1.35*gs,m=mx(x,n0.ty-.08,z,gy,gs);ST.push(['post',m],['hoop',m,hoop]);occ.push([x,z,.75])});
  var b=document.createElement('canvas');b.width=768;b.height=192;var x9=b.getContext('2d');x9.save();E.rr2(x9,6,6,756,180,56);x9.clip();x9.fillStyle=c1;x9.fillRect(0,0,768,192);if(fin)for(var q=0;q<32;q++)for(var e=0;e<2;e++){x9.fillStyle=(q+e)%2?'#2c2440':'#fff';x9.fillRect(q*24,e*18,24,18);x9.fillRect(q*24,156+e*18,24,18)}x9.restore();E.rr2(x9,6,6,756,180,56);x9.lineWidth=12;x9.strokeStyle='#fff6e2';x9.stroke();x9.textAlign='center';x9.textBaseline='middle';x9.font='800 '+(fin?100:116)+'px "Baloo 2",system-ui,sans-serif';x9.lineWidth=16;x9.lineJoin='round';x9.strokeStyle=c2;x9.strokeText(txt,384,104);x9.fillStyle='#fff';x9.fillText(txt,384,104);var t=new T3.CanvasTexture(b);t.encoding=T3.sRGBEncoding;t.anisotropy=8;var m=new T3.MeshStandardMaterial({map:t,transparent:true,alphaTest:.5,roughness:.8});
  [0,Math.PI].forEach(function(a){var p=new T3.Mesh(new T3.PlaneGeometry(2.9*gs,.725*gs),m);p.position.set(n0.pos.x+Math.sin(gy+a)*.05,n0.ty+2.42*gs,n0.pos.z+Math.cos(gy+a)*.05);p.rotation.y=gy+a;p.castShadow=true;G.add(p)})}
 gate(nodes[0],nodes[1],'START','#22b386','#0b5e44',[.02,.45,.24]);gate(nodes[LST],nodes[LST-1],'FINISH','#f4b52e','#7a3b00',[.035,.025,.06],true);
 /* papan nama zona */
 K.signs=function(q){E.zs(o.id).forEach(function(Z,k){if(!k)return;var zn=nodes.filter(function(n){return n.zone===k&&!n.cut}),c=zn[1]||zn[0],p=K.find(Object.assign({r:.9,m:1.15,h:1.5,w:1.3,c:[c.pos.x,c.pos.z],n:2200,s:.9},q||{}));if(!p||Math.hypot(p[0]-c.pos.x,p[1]-c.pos.z)>6.5)return;occ.push([p[0],p[1],1]);var bg=new T3.Group(),wd=std(Z.wood),y=p[2];bg.position.set(p[0],y,p[1]);[-1,1].forEach(function(s){bg.add(mesh(E.cylG,wd,s*1.05,.45,-.05,.07,1.0,.07))});var tl=new T3.Group();tl.position.y=1.0;tl.rotation.x=-.5;tl.add(mesh(new T3.BoxGeometry(2.7,.72,.08),wd,0,0,-.05));var f=new T3.Mesh(new T3.PlaneGeometry(2.6,.65),new T3.MeshBasicMaterial({map:E.signTex(Z.em+' '+Z.n,Z.bg),toneMapped:false}));tl.add(f);bg.add(tl);bg.scale.setScalar(.9);g.add(bg)})};
 K.flush=function(){K.gd.done();if(ST.length)G.add(VIL.stat(ST));Object.keys(lv).forEach(function(k){if(lv[k].length)G.add(VIL.leaves(k,lv[k]))})};
 K.solo=function(k,x,y,z,ry,s,dbl){var m=VIL.solo(k,dbl);m.position.set(x,y,z);m.rotation.y=ry||0;m.scale.setScalar(s||1);G.add(m);return m};
 K.out=function(ex){var B=[],pb={x0:x0-1.6,x1:x1+1.6,z0:z0-1.6,z1:z1+1.5};nodes.forEach(function(n){[-1,1].forEach(function(a){B.push(new V3(n.pos.x+a*1.5*PR,n.ty,n.pos.z+1.4*PR),new V3(n.pos.x+a*1.5*PR,n.ty+1.3*PR,n.pos.z-.9*PR))})});[nodes[0],nodes[LST]].forEach(function(n){[-1,1].forEach(function(a){B.push(new V3(n.pos.x+a*1.8*PR,n.ty+2.6*PR,n.pos.z))})});(ex.bounds||[]).forEach(function(v){B.push(v)});
  var r={id:o.id,post:G,sc:K.sc.map(function(c){return[c[0],c[1],c[2]]}),badges:badges,bounds:B,mainLen:N,nodes:nodes,start:nodes[0],finish:nodes[LST],group:g,cam:'overview',pawnScale:1.3*Math.min(1.2,PR),shadowExt:Math.max(K.sHX,K.sHZ)+8,dims:[130,130],pbox:pb,cls:cls,center:new V3(0,ex.cy||.8,0),links:links,zones:true,gy:gY,
   tick:function(T,dt){VIL.U.uT.value=T;for(var k=0;k<feats.length;k++)feats[k](T,dt);if(ex.tick)ex.tick(T,dt)}};
  for(var k in ex)if(k!=='tick'&&k!=='bounds'&&k!=='cy')r[k]=ex[k];g.userData.dispose=true;E.scene.add(g);return r};
 return K}

/* =====================================================  PIRATE BAY  ===================================================== */
var LOW=-.04,HIGH=.40,LAND=.78;
var PB={id:'bajak',kinds:{up:['meriam','lumba'],down:['gurita','pusar'],nu:3,nd:4},cuts:[[.05,.34],[.44,.72]],cutY:.13,gold:true,margin:7,
 padc:['#e9dcc0','#e0b98a','#d8cdb8','#ecd9a4'],padz:[0,2,1,0],
 lay:{L:{w:300,h:160,isl:[[0,.105],[.165,.30],[.36,.475],[.535,.655],[.715,.845],[.905,1]],ctrl:[[14,146],[46,134],[80,150],[114,136],[150,150],[186,136],[220,148],[256,138],[284,116],[268,90],[234,80],[200,94],[166,78],[130,92],[94,78],[58,92],[24,76],[14,46],[42,24],[78,36],[114,20],[150,34],[186,18],[222,32],[256,18],[288,24]]},
  P:{w:160,h:300,isl:[[0,.10],[.155,.28],[.335,.45],[.51,.63],[.69,.81],[.885,1]],ctrl:[[16,286],[44,272],[78,290],[112,274],[146,268],[142,238],[108,226],[74,240],[40,224],[14,206],[22,178],[56,168],[90,182],[124,166],[148,146],[134,118],[100,112],[66,126],[32,110],[12,86],[24,58],[56,48],[86,62],[116,56],[134,34],[112,12]]}},
 zone:function(u){return u<.32?0:u<.5?1:u<.69?2:3},
 shape:function(K){var I=K.LY.isl;K.land=[];K.S.forEach(function(s,i){s.on=false;I.forEach(function(q,k){if(s.u>=q[0]&&s.u<=q[1]){s.on=true;s.isl=k;var t=(s.u-q[0])/(q[1]-q[0]);if(i%5===0)K.land.push([s.x,s.z,(k===0||k===5?1.35:1.05)+.72*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,(k===5?t*.7:k===0?.3+t*.7:t)))),.7),k])}})});
  /* pulau kecil lepas untuk hiasan */
  K.islets=[];for(var t=0;t<900&&K.islets.length<4;t++){var x=lerp(K.x0-2,K.x1+2,R()),z=lerp(K.z0-1.5,K.z1+1,R()),d=K.near(x,z).d,e=1e9;if(d<3.1)continue;K.land.forEach(function(l){e=Math.min(e,Math.hypot(x-l[0],z-l[1])-l[2])});K.islets.forEach(function(l){e=Math.min(e,Math.hypot(x-l[0],z-l[1])-5.5)});if(e<2.0)continue;K.islets.push([x,z,.62])}},
 height:function(K,x,z){var e=1e9,i,l;for(i=0;i<K.land.length;i++){l=K.land[i];var d=Math.hypot(x-l[0],z-l[1])-l[2];if(d<e)e=d}for(i=0;i<K.islets.length;i++){l=K.islets[i];e=Math.min(e,Math.hypot(x-l[0],z-l[1])-l[2])}
  var w=nz(x,z);e+=w*.30;var h=e<0?LAND+.05*w+Math.min(.22,-e*.10):e<1.05?lerp(LAND,-.12,Math.pow(e/1.05,.8)):lerp(-.12,-1.7,smooth(1.0,3.5,e));
  /* gosong pasir */
  var b=1e9;for(i=0;i<K.scS.length;i++){l=K.scS[i];b=Math.min(b,Math.hypot(x-l.x,z-l.z))}if(b<2.6)h=Math.max(h,b<.8?.13:lerp(.13,-1.5,smooth(.8,2.6,b+w*.14)));
  return h},
 color:function(K,x,h,z,sl){var c=C('#f0d9a2').lerp(C('#fbeec8'),smooth(-.2,.5,h));if(h<.1)c.lerp(C('#c9ae78'),smooth(.1,-.35,h)*.8);var gr=smooth(.80,.90,h+nz(x*1.6,z*1.6)*.035);if(gr>0)c.lerp(C('#86c94e').lerp(C('#5fae45'),.5+.5*nz(x*.5,z*.5)),gr);if(sl>.9)c.lerp(C('#b9976a'),.5);return c},
 nodeY:function(K,i){return LAND+.06},bridge:function(K,i){var s=K.near(K.NP[i].x,K.NP[i].z,true).s;return!s.on},
 rekind:function(K,L){if(L.type==='ladder')return L.from.onBridge?'lumba':R()<.6?'meriam':'lumba';return L.from.onBridge?(R()<.7?'pusar':'gurita'):(R()<.7?'gurita':'pusar')}};
function buildPirate(){
 var K=base(PB),PR=K.PR,g=K.g,G=K.G,gY=K.gY,feats=K.feats,occ=K.occ,S0=.6*Math.min(1.12,PR),nodes=K.nodes,big=K.big,sea=fluid('sea',K.tex,K.HX,K.HZ),lvl=LOW,tgt=LOW,low=true,i,t;G.add(sea);
 /* jembatan papan di atas tiang */
 var wood=std('#6b4423',{roughness:.85}),rope=std('#f0dfb8',{roughness:1}),PC=[[.40,.18,.065],[.47,.225,.085],[.33,.145,.052],[.43,.20,.075]],cur=[],segs=[];K.S.forEach(function(s,i){if(i%3)return;s.y=LAND+.10;if(!s.on)cur.push(s);else{if(cur.length>3)segs.push(cur);cur=[]}});if(cur.length>3)segs.push(cur);
 var eu=new T3.Euler(0,0,0,'YXZ');segs.forEach(function(sg){var a=K.atA(sg[0].a-.9),b=K.atA(sg[sg.length-1].a+.9),pts=[a].concat(sg,[b]).map(function(s){return new V3(s.x,LAND+.09,s.z)}),cv=new T3.CatmullRomCurve3(pts),L=cv.getLength(),n=Math.round(L/.36),q;
  for(q=0;q<n;q++){var u=(q+.5)/n,p=cv.getPointAt(u),tg=cv.getTangentAt(u);eu.set(0,Math.atan2(-tg.z,tg.x),0);K.ST.push(['plank',new T3.Matrix4().compose(p,new T3.Quaternion().setFromEuler(eu),new V3(1.08,1,1.7*PR+(q%3-1)*.06)),PC[q%4]])}
  var rl=[[],[]],m=Math.max(3,Math.round(L/1.7));for(q=0;q<=m*3;q++){u=q/(m*3);p=cv.getPointAt(u);tg=cv.getTangentAt(u);[-1,1].forEach(function(sd,si){var x=p.x-tg.z*sd*.86*PR,z=p.z+tg.x*sd*.86*PR;rl[si].push(new V3(x,p.y+(q%3?.36:.48),z));if(q%3===0)g.add(mesh(E.cylG,wood,x,p.y-.55,z,.075,2.1,.075))})}
  rl.forEach(function(r){g.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(r),m*6,.028,5,false),rope))})});
 K.sc.forEach(function(c){});
 nodes.forEach(function(n){if(!n.onBridge&&!n.cut){K.gd.ao(n.pos.x,n.pos.z,1.05*PR,.35)}});
 K.cuts.forEach(function(c){c.n.forEach(function(n){if(n.chest)K.put('chest',n.pos.x-1.25*PR,n.pos.z-.35,.5,S0*1.05,.08);occ.push([n.pos.x,n.pos.z,1.2])});/* bendera penanda di ujung */
  [c.n[0],c.n[c.n.length-1]].forEach(function(n,k){var x=n.pos.x+1.15*PR,z=n.pos.z-.2;K.put('star',x,z,k,S0*.9,.12)})});
 /* link: benda di samping petak */
 K.links.forEach(function(L,li){var n=L.from,x=n.pos.x,z=n.pos.z,dx=L.to.pos.x-x,dz=L.to.pos.z-z,w;
  if(L.kind==='meriam'){var best=null,bs=-9;for(var a=0;a<6.28;a+=.4){var X=x+Math.cos(a)*1.55*PR,Z=z+Math.sin(a)*1.55*PR,sc=Math.min(1.3,K.near(X,Z).d)*2+(gY(X,Z)>.6?2:0)-(K.free(X,Z,.4)?0:3)-(K.hides(X,Z,.8,.9,.5)?2:0);if(sc>bs){bs=sc;best=[X,Z]}}var y=Math.max(gY(best[0],best[1]),n.onBridge?LAND+.05:.2);occ.push([best[0],best[1],.7]);L.obj=K.solo('cannon',best[0],y,best[1],Math.atan2(dx,dz),S0*1.35)}
  else if(L.kind==='lumba'){w=K.water(x,z,1.5*PR,-.55);if(!w)return;occ.push([w[0],w[1],1]);var d=VIL.solo('dolphin');d.scale.setScalar(S0*1.35);G.add(d);feats.push(function(T){var u=(T*.32+li*.37)%1,a=T*.0+li*2,k=u*2.2,X=w[0]+(Math.min(1,k)*2-1)*.95,h=Math.sin(Math.PI*Math.min(1,k));d.visible=k<1.05&&!L.busy;d.position.set(X,lvl-.35+h*1.15,w[1]);d.rotation.set(0,Math.PI/2,0);d.rotation.order='YXZ';d.rotation.x=-Math.cos(Math.PI*Math.min(1,k))*1.0;if(d.visible&&!d.userData.v||!d.visible&&d.userData.v)E.emit(new V3(X,lvl+.05,w[1]),['#ffffff','#bfe9ff'],6,.8,1.4,5,.2,.5,.2);d.userData.v=d.visible})}
  else if(L.kind==='gurita'){for(var q=0;q<2;q++){w=K.water(x,z,1.45*PR,-.35);if(!w)break;occ.push([w[0],w[1],.45]);(function(w,q){var o=VIL.solo('tent');o.scale.setScalar(S0*(q?1.0:1.35));G.add(o);var fy=Math.atan2(-(z-w[1]),x-w[0]);feats.push(function(T){o.position.set(w[0],lvl-.55+Math.sin(T*1.1+li+q*2)*.14,w[1]);o.rotation.set(Math.sin(T*1.3+q*2+li)*.14,fy+Math.sin(T*.8+q)*.25,Math.sin(T*1.7+li+q)*.16)})})(w,q)}}
  else if(L.kind==='pusar'){w=K.water(x,z,1.75*PR,-.5);if(!w)return;occ.push([w[0],w[1],1.2]);L.at=w;var s=swirl();s.scale.setScalar(1.25*PR);s.position.set(w[0],0,w[1]);G.add(s);feats.push(function(){s.position.y=lvl+.02})}});
 /* gurita raksasa, kapal, perahu, tengkorak, karam: di laut lepas */
 function sea1(r,mind){var b=null,bs=-1;for(var t=0;t<700;t++){var x=lerp(K.x0-3,K.x1+3,R()),z=lerp(K.z0-3,K.z1+2.5,R());if(gY(x,z)>-.8||!K.free(x,z,r))continue;var d=K.near(x,z).d;if(d<mind||K.hides(x,z,0,2.2,r))continue;var ok=true;K.islets.forEach(function(l){if(Math.hypot(x-l[0],z-l[1])<r+1.6)ok=false});if(!ok)continue;var s=Math.min(d,5)+R();if(s>bs){bs=s;b=[x,z]}}return b}
 var sp=sea1(1.6,2.9);if(sp){occ.push([sp[0],sp[1],2]);var sh=new T3.Group();sh.add(VIL.solo('ship',true));sh.scale.setScalar(S0*1.25);sh.position.set(sp[0],0,sp[1]);sh.rotation.y=.9;G.add(sh);feats.push(function(T){sh.position.y=lvl-.12+Math.sin(T*.9)*.06;sh.rotation.z=Math.sin(T*.8)*.05;sh.rotation.x=Math.sin(T*.6+1)*.03})}
 var kr=K.links.some(function(L){return L.kind==='gurita'})?sea1(1.0,2.3):null;if(kr){occ.push([kr[0],kr[1],1.3]);var ko=VIL.solo('kraken');ko.scale.setScalar(S0*1.35);G.add(ko);feats.push(function(T){ko.position.set(kr[0],lvl-.42+Math.sin(T*.8)*.16,kr[1]);ko.rotation.y=Math.sin(T*.4)*.5;ko.rotation.z=Math.sin(T*1.1)*.05});[[-.95,.3],[.95,.35],[.1,-.9]].forEach(function(q,k){var o=VIL.solo('tent');o.scale.setScalar(S0*.95);G.add(o);feats.push(function(T){o.position.set(kr[0]+q[0],lvl-.5+Math.sin(T*1.2+k*2)*.15,kr[1]+q[1]);o.rotation.set(Math.sin(T+k)*.15,k*2.1+Math.sin(T*.7+k)*.3,Math.sin(T*1.5+k)*.15)})})}
 ['boat0','boat1'].forEach(function(k,i){var p=sea1(.7,2.0);if(!p)return;occ.push([p[0],p[1],1]);var b=VIL.solo(k,true);b.scale.setScalar(S0*1.05);b.rotation.y=R()*6;G.add(b);feats.push(function(T){b.position.set(p[0],lvl+.02+Math.sin(T*1.4+i*2)*.03,p[1]);b.rotation.z=Math.sin(T*1.1+i)*.07})});
 for(i=0;i<(big?4:3);i++)(function(i){var p=sea1(.4,1.9);if(!p)return;occ.push([p[0],p[1],.6]);var b=VIL.solo('buoy');b.scale.setScalar(S0*.9);G.add(b);feats.push(function(T){b.position.set(p[0],lvl-.08+Math.sin(T*1.6+i*2)*.04,p[1]);b.rotation.z=Math.sin(T*1.3+i)*.14})})(i);
 var sk=false;K.islets.forEach(function(l,k){occ.push([l[0],l[1],1.2]);if(!sk&&!K.hides(l[0],l[1],.8,1.3,1)){sk=true;K.put('skull',l[0],l[1],(R()-.5)*.6,S0*1.25,.35)}else if(k===1){K.put('wreck',l[0],l[1],1+R(),S0*1.15,.45)}else{K.put('palm',l[0],l[1],R()*6,S0*(K.hides(l[0],l[1],.8,1.7,.8)?.7:1.0));K.put('rock',l[0]+.6,l[1]+.4,1,.2)}});
 /* di pulau */
 var F=nodes[K.LST],far=99;K.signs({y:[.35,9],m:1.05,s:1.2});
 K.drop('chest',1,{r:.6,m:1.0,h:.6,w:.6,y:[.55,9],c:[F.pos.x,F.pos.z],n:700,s:1.2},S0*1.7,S0*1.7);
 [.22,.42].forEach(function(u){var p0=K.atA(K.TOT*u);K.drop('hut',1,{r:1.0,m:1.15,h:1.7,w:1.1,y:[.6,9],c:[p0.x,p0.z],n:900,face:.7,s:.9},S0*.85,S0*.95)});
 K.drop('barrels',big?4:3,{r:.42,m:1.05,h:.5,w:.45,y:[.6,9],n:300,s:.9},S0*.85,S0);
 K.drop('palm',big?20:13,{r:.45,m:1.05,h:2.3,w:1.0,y:[.35,9],n:300,s:1.6},S0*.8,S0*1.2);
 K.drop('palm',big?8:5,{r:.35,m:1.0,h:1.3,w:.7,y:[.35,9],n:200,s:1.6},S0*.5,S0*.65);
 for(t=0;t<(big?18:12);t++){var bp=K.find({r:.22,m:.98,h:.3,y:[.76,9],s:.8,n:80});if(bp){occ.push([bp[0],bp[1],.2]);K.bush(bp[0],bp[2],bp[1],.16+R()*.14,['#6fbf4c','#8ad05a','#4fa545'][t%3])}}
 K.drop('fern',big?8:5,{r:.35,m:.98,h:.4,y:[.74,9],s:.9,n:80},S0*.6,S0*.8);K.drop(['star','shell'],big?12:8,{r:.14,m:.95,h:.1,y:[.1,.6],s:1.4,n:80},S0*.6,S0*.85);K.drop('rock',big?10:6,{r:.2,m:.95,h:.2,y:[-.1,.9],s:1.6,n:80},.12,.28);
 for(i=0;i<(big?4:3);i++)(function(i){var p=K.find({r:.25,m:1.0,h:.3,y:[.25,.8],s:1.3,n:160});if(!p)return;var c=VIL.solo('crab');c.scale.setScalar(S0*.75);G.add(c);feats.push(function(T){var u=Math.sin(T*.7+i*2)*.35;c.position.set(p[0]+u,gY(p[0]+u,p[1])+.01+Math.abs(Math.sin(T*9+i))*.02,p[1]);c.rotation.y=Math.sin(T*.35+i)*.3})})(i);
 K.flush();
 /* rumput di pulau */
 var gl=[];for(t=0;t<(big?9000:6000)&&gl.length<(E.mobile?1300:2800);t++){var gx=(R()*2-1)*K.HX,gz=(R()*2-1)*K.HZ,gh=gY(gx,gz);if(gh<.84||K.near(gx,gz).d<.95*PR)continue;var q=PB.color(K,gx,gh,gz,0);gl.push([gx,gh-.02,gz,.16+R()*.14,q.r,q.g,q.b])}if(gl.length)G.add(VIL.grass(gl));
 function open(v){K.cuts.forEach(function(c){var n=c.a.next,k=n.indexOf(c.n[0]);if(v&&k<0)n.push(c.n[0]);else if(!v&&k>=0)n.splice(k,1)})}open(true);
 function isLow(r){return Math.floor(r/2)%2===0}
 function fill(chest){nodes.forEach(function(n){if(n.gold!==undefined&&(!n.chest||chest))n.gold=n.chest?3:1})}
 var M=K.out({exact:true,bounds:[],
  gold:{get:function(){return nodes.filter(function(n){return n.gold>0}).map(function(n){return n.id})},set:function(a){nodes.forEach(function(n){if(n.gold!==undefined)n.gold=a.indexOf(n.id)>=0?(n.chest?3:1):0})}},
  pass:function(p){var n=p.node,g=n.gold;if(!g)return;n.gold=0;p.coin+=g;p.st.coin=(p.st.coin||0)+g;var v=p.g.position.clone();v.y+=.8;E.emit(v,['#ffd166','#fff3b0','#ffb300'],g>1?26:9,1.8,2.2,4,.26,.6);E.AU.arp(g>1?[784,988,1175,1568]:[988,1319],.06,'triangle',.1);if(g>1)E.toast('💰 Peti harta! '+p.ch.n+' dapat '+g+' koin')},
  setRound:function(r,inst){low=isLow(r);open(low);tgt=low?LOW:HIGH;if(inst){lvl=tgt}M.rd=r},
  round:async function(r){var was=isLow(r-1);M.setRound(r);if(low===was)return;fill(low);E.AU.splash();E.toast(low?'🏝️ Air surut! Jalan pasir & peti harta terbuka':'🌊 Air pasang! Jalan pasir tenggelam, ombak membawa koin baru');await E.wait(1.5);
   if(!low){var P=E.players().filter(function(p){return p.node.cut&&!p.done});for(var k=0;k<P.length;k++){var p=P[k],c=K.cuts.filter(function(c){return c.n.indexOf(p.node)>=0})[0],w=p.ch.k==='whale'||p.shell,to=w?c.b:c.a;E.toast(w?'🌊 '+p.ch.n+' berenang maju ikut arus!':'🌊 '+p.ch.n+' hanyut kembali ke petak '+to.num);E.AU.splash();await E.move(p,to,function(){if(R()<.7)E.emit(p.g.position,['#9fd8ff','#ffffff'],2,1.1,1.6,6,.35,.5)});if(!w){p.st.down++;p.g.userData.sadT=2}await E.wait(.7)}}},
  info:function(){var left=2-(M.rd||0)%2;return(M.rd?'':'🪙 Koin terbanyak menang! · ')+(low?'🏝️ Surut: jalan pasir terbuka'+(left===1?', <b>pasang ronde depan!</b>':''):'🌊 Pasang: jalan pasir tertutup')},
  pathTxt:function(n){return n.cut?['🏝️ Jalan pasir','Pintas + peti 3 koin. Kalau air pasang, hanyut balik!']:['🌉 Jembatan','Lebih panjang, tapi aman']},
  tick:function(T,dt){lvl+=(tgt-lvl)*(1-Math.exp(-dt*1.6));sea.userData.set(lvl+Math.sin(T*.7)*.018)}});
 M.setRound(0,true);sea.userData.set(LOW);return M}
/* pusaran air: cakram dengan garis spiral berputar */
function swirl(){var g=new T3.CircleGeometry(1,40),m=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:VIL.U.uT,uN:VIL.U.uN},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT,uN;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x),s=sin(a*3.+log(r+.06)*7.+uT*3.2),k=smoothstep(.35,.9,s)*smoothstep(1.,.75,r)*smoothstep(.10,.32,r);vec3 c=mix(vec3(.02,.13,.36),vec3(.05,.34,.62),smoothstep(0.,.8,r));c=mix(c,vec3(.92,.98,1.),k*.85);c*=1.-uN*.62;gl_FragColor=vec4(pow(c,vec3(1./2.2)),smoothstep(1.,.62,r)*.95);}'});g.rotateX(-Math.PI/2);var o=new T3.Mesh(g,m);o.renderOrder=4;return o}

/* =====================================================  LAVA ISLAND  ===================================================== */
function hull(P){P=P.slice().sort(function(a,b){return a.x-b.x||a.z-b.z});function cr(o,a,b){return(a.x-o.x)*(b.z-o.z)-(a.z-o.z)*(b.x-o.x)}var L=[],U=[],i;for(i=0;i<P.length;i++){while(L.length>1&&cr(L[L.length-2],L[L.length-1],P[i])<=0)L.pop();L.push(P[i])}for(i=P.length-1;i>=0;i--){while(U.length>1&&cr(U[U.length-2],U[U.length-1],P[i])<=0)U.pop();U.push(P[i])}L.pop();U.pop();return L.concat(U)}
var LV={id:'lava',cliff:true,raq:.8,dmin:1.5,cuts:[[.05,.42],[.42,.80]],cutY:function(K,c){return K.led[K.sc.indexOf(c)].y},ra:1.16,kinds:{up:['geyser','ptero'],down:['batu','bom'],nu:3,nd:4},margin:7.5,padc:['#e9dcc0','#dcc79f','#e0b98a','#cdbfc6'],padz:[0,1,2,4],
 lay:{L:{w:300,h:160,cone:[132,2],ctrl:[[14,150],[52,140],[94,152],[138,141],[182,152],[226,141],[268,146],[290,124],[272,104],[232,99],[192,108],[152,96],[112,106],[72,96],[42,80],[60,60],[98,56],[136,66],[174,53],[212,62],[244,48],[238,26],[210,20]]},
  P:{w:160,h:300,cone:[62,14],ctrl:[[14,290],[46,276],[80,291],[114,276],[146,270],[146,242],[112,232],[78,246],[44,230],[14,216],[20,188],[54,180],[88,194],[122,178],[142,156],[120,134],[86,146],[52,130],[28,112],[46,88],[80,96],[112,82],[128,58],[112,38]]}},
 zone:function(u){return u<.24?0:u<.5?1:u<.74?2:3},
 shape:function(K){K.HT=K.big?5.6:4.4;K.S.forEach(function(s){s.y=.62+K.HT*Math.pow(s.u,1.06)});K.led=K.sc.map(function(c){var a=K.atA(K.TOT*c[0]/K.LST),b=K.atA(K.TOT*c[1]/K.LST);return{x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:(a.y+b.y)/2}});K.hl=hull(K.S.filter(function(s,i){return i%10===0}));K.q=K.S.filter(function(s,i){return i%7===0});var c=K.W(K.LY.cone);K.cone={x:c.x,z:c.z-1.2,h:.62+K.HT+3.1}},
 height:function(K,x,z){var sw=0,sy=0,i,md=1e9,my=0;for(i=0;i<K.q.length;i++){var q=K.q[i],d=(x-q.x)*(x-q.x)+(z-q.z)*(z-q.z),w=1/Math.pow(d+.2,3);sw+=w;sy+=w*q.y;if(d<md){md=d;my=q.y}}md=Math.sqrt(md);
  var P=K.hl,ins=true,dO=1e9;for(i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],ex=b.x-a.x,ez=b.z-a.z;if(ex*(z-a.z)-ez*(x-a.x)<0)ins=false;var t=Math.max(0,Math.min(1,((x-a.x)*ex+(z-a.z)*ez)/(ex*ex+ez*ez||1)));dO=Math.min(dO,Math.hypot(x-a.x-ex*t,z-a.z-ez*t))}if(ins)dO=0;
  var n=nz(x*.8,z*.8),h=sy/sw+n*.16*smooth(1.2,2.4,md),cd=Math.hypot((x-K.cone.x)*.9,z-K.cone.z)+n*.25,ch=K.cone.h-Math.max(0,cd-1.15)*1.25;if(cd<1.15)ch=K.cone.h-.2-(1.15-cd)*1.3;
  h=lerp(h,-1.7,smooth(1.25,4.3,dO+n*.45));if(cd<9){var bl=smooth(1.05,2.6,md);h=lerp(h,Math.max(h,ch),bl)}
  for(i=0;i<K.led.length;i++){var l=K.led[i],ld=Math.hypot(x-l.x,z-l.z);if(ld<2.3)h=lerp(h,l.y-.04,(1-smooth(1.0,2.2,ld))*smooth(.9,1.7,md))}
  return h},
 color:function(K,x,h,z,sl){var s=K.near(x,z,true).s,u=s.u,c,n=nz(x*.7,z*.7);var gA=C('#8fc653'),gB=C('#5fa04a'),gC=C('#c79a5e'),gD=C('#6d6474');
  c=u<.24?C('#f0d9a2').lerp(gA,smooth(.05,.16,u+n*.03)):u<.5?gA.clone().lerp(gB,smooth(.24,.36,u)):u<.74?gB.clone().lerp(gC,smooth(.46,.56,u+n*.03)):gC.clone().lerp(gD,smooth(.70,.80,u+n*.03));
  if(h<.62)c.lerp(C('#f3dfae'),smooth(.62,.4,h));if(h<.05)c.lerp(C('#c4a872'),smooth(.05,-.3,h));
  var rk=C('#8d7a80').lerp(C('#a88468'),smooth(.75,.45,u)*.8);if(h>.5)c.lerp(rk,smooth(.62,1.1,sl));
  var cd=Math.hypot(x-K.cone.x,z-K.cone.z),ck=smooth(6.2,3.4,cd+n*.6)*smooth(1.2,2.2,K.near(x,z,true).d);c.lerp(C('#5b5163').lerp(C('#463c4e'),.5+.5*n),ck);if(cd<1.5)c.lerp(C('#7a2a18'),smooth(1.5,1.0,cd));return c},
 nodeY:function(K,i){return K.atA(K.TOT*i/K.LST).y+.02}};
function buildLava(){
 var K=base(LV),PR=K.PR,g=K.g,G=K.G,gY=K.gY,feats=K.feats,occ=K.occ,S0=.6*Math.min(1.12,PR),nodes=K.nodes,big=K.big,i,t,cone=K.cone,sea=fluid('sea',K.tex,K.HX,K.HZ),lava=fluid('lava',K.tex,K.HX,K.HZ),lvl=-2.2,tgt=-2.2,idx=-1;G.add(sea,lava);sea.userData.set(0);lava.renderOrder=4;
 /* kawah: kolam lava kecil + asap */
 var pool=new T3.Mesh(new T3.CircleGeometry(1.0,28),new T3.MeshBasicMaterial({color:C('#ff7a1a'),toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.set(cone.x,cone.h-.92,cone.z);G.add(pool);var pol2=new T3.Mesh(new T3.CircleGeometry(.62,24),new T3.MeshBasicMaterial({color:C('#ffd34d'),toneMapped:false}));pol2.rotation.x=-Math.PI/2;pol2.position.set(cone.x,cone.h-.88,cone.z);G.add(pol2);
 /* aliran lava di lereng kerucut */
 var flM=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{uT:VIL.U.uT,uNt:VIL.U.uNt},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;uniform sampler2D uNt;varying vec2 v;void main(){float e=abs(v.x-.5)*2.,n=texture2D(uNt,vec2(v.x*.3,v.y*.5-uT*.05)).b,m=texture2D(uNt,vec2(v.x*.5,v.y*.8-uT*.09)).r;vec3 c=mix(vec3(1.,.78,.22),vec3(.95,.25,.05),smoothstep(.1,.85,e+(n-.5)*.7));c=mix(c,vec3(.28,.07,.06),smoothstep(.62,.8,m)*.7);gl_FragColor=vec4(c,smoothstep(1.,.82,e+(n-.5)*.3)*smoothstep(1.,.88,v.y));}'});
 [-.75,.35,1.25].forEach(function(a,k){var p=[],uv=[],I=[],ok=0;for(var q=0;q<=22;q++){var d=.95+q*.155,wv=a+Math.sin(q*.45+k*2)*.10,x=cone.x+Math.sin(wv)*d/.9,z=cone.z+Math.cos(wv)*d;if(K.near(x,z,true).d<1.75*PR)break;var w=.20+.08*Math.sin(q*.8+k),px=Math.cos(wv),pz=-Math.sin(wv);[-1,1].forEach(function(s,j){var X=x+px*w*s,Z=z+pz*w*s;p.push(X,Math.max(gY(X,Z),gY(x,z))+.05,Z);uv.push(j,q)});if(q)I.push(q*2-2,q*2-1,q*2,q*2-1,q*2+1,q*2);ok=q}if(ok<4)return;for(q=1;q<uv.length;q+=2)uv[q]/=ok;var ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(p,3));ge.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));ge.setIndex(I);var fm=new T3.Mesh(ge,flM);fm.renderOrder=1;G.add(fm)});
 /* jalan tanah */
 K.gd.draw(0,function(c){c.lineWidth=1.6*PR;c.beginPath();K.S.forEach(function(s,i){if(i%3)return;if(i)c.lineTo(s.x,s.z);else c.moveTo(s.x,s.z)});c.stroke()},.95);
 nodes.forEach(function(n){K.gd.ao(n.pos.x,n.pos.z,1.05*PR,.35);if(n.zone>0)K.put('ring',n.pos.x,n.pos.z,n.id*1.7,PR*.98,n.ty-.04,n.zone===3?[.42,.38,.46]:null)});
 occ.push([cone.x,cone.z,2.6]);
 /* jalur tebing: tangga kayu dari petak bawah ke atas lewat satu pijakan */
 var eu=new T3.Euler(0,0,0,'YXZ'),lw=std('#7a4b2a',{roughness:.85});K.cuts.forEach(function(c){var L=c.n[0];occ.push([L.pos.x,L.pos.z,1.3]);K.put('ring',L.pos.x,L.pos.z,1,PR*.74,L.ty-.03,[.9,.62,.3]);[[c.a,L],[L,c.b]].forEach(function(e){var A=e[0].pos,B=e[1].pos,d=Math.hypot(B.x-A.x,B.z-A.z),ux=(B.x-A.x)/d,uz=(B.z-A.z)/d,ry=Math.atan2(-uz,ux),r0=.8*PR,n=Math.max(2,Math.round((d-2*r0)/.3)),pts=[[],[]];for(var q=0;q<=n;q++){var u=r0+(d-2*r0)*q/n,x=A.x+ux*u,z=A.z+uz*u,y=gY(x,z)+.13,y2=gY(x+ux*.15,z+uz*.15)-gY(x-ux*.15,z-uz*.15);eu.set(0,ry,Math.atan2(y2,.3));K.ST.push(['plank',new T3.Matrix4().compose(new V3(x,y,z),new T3.Quaternion().setFromEuler(eu),new V3(.62,1.3,.95*PR)),[.55,.27,.10]]);[-1,1].forEach(function(s,j){pts[j].push(new V3(x-uz*s*.48*PR,y+.05,z+ux*s*.48*PR))})}
  pts.forEach(function(p){g.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(p),p.length*2,.055,5,false),lw))})})});
 /* link: benda di samping petak */
 function side(n,r,up){var b=null,bs=-99;for(var a=0;a<6.28;a+=.35){var X=n.pos.x+Math.cos(a)*r*PR,Z=n.pos.z+Math.sin(a)*r*PR,s=Math.min(1.5,K.near(X,Z).d)*2.5-(K.free(X,Z,.4)?0:3)-(K.hides(X,Z,gY(X,Z),.6,.5)?1.6:0)-Math.abs(gY(X,Z)-n.ty)*(up?.3:.8)+(up&&Z<n.pos.z?1.4:0);if(s>bs){bs=s;b=[X,Z]}}return b}
 K.links.forEach(function(L,li){var n=L.from,w,o;
  if(L.kind==='geyser'){w=side(n,1.5);occ.push([w[0],w[1],.7]);K.put('vent',w[0],w[1],li,S0*1.05);L.at=w;var y=gY(w[0],w[1])+.5,tm=R();feats.push(function(T,dt){tm-=dt;if(tm<0&&!n.sub){tm=T%4<1.3?.05:.5;E.emit(new V3(w[0],y,w[1]),['#ffffff','#d8f4ff'],T%4<1.3?2:1,.25,T%4<1.3?2.6:.8,.9,.3,1.1,.12)}})}
  else if(L.kind==='ptero'){o=new T3.Group();var b=VIL.solo('ptero'),wl=VIL.solo('wing',true),wr=VIL.solo('wing',true);wr.scale.x=-1;wl.position.x=.12;wr.position.x=-.12;wl.position.y=wr.position.y=.1;o.add(b,wl,wr);o.scale.setScalar(S0*1.1);G.add(o);L.obj=o;L.fl=[wl,wr];feats.push(function(T){var f=Math.sin(T*(L.busy?13:6)+li)*.55;wl.rotation.z=f;wr.rotation.z=-f;o.visible=L.busy||!n.sub;if(L.busy)return;var a=T*.9+li*2;o.position.set(n.pos.x+Math.cos(a)*.75,n.ty+2.35+Math.sin(T*2)*.12,n.pos.z+Math.sin(a)*.5);o.rotation.set(0,-a,-.22)})}
  else if(L.kind==='batu'){w=side(n,1.55,true);occ.push([w[0],w[1],.65]);o=K.solo('boulder',w[0],gY(w[0],w[1])+.42*S0*1.4,w[1],li,S0*1.35);L.obj=o;L.at=w;feats.push(function(T){if(!L.busy)o.rotation.z=Math.sin(T*2.2+li)*.06*(Math.sin(T*.7+li)>.3?1:0)})}
  else{w=side(n,1.45);occ.push([w[0],w[1],.6]);K.put('lrock',w[0],w[1],li,S0*.95);L.at=w;var t9=R();feats.push(function(T,dt){t9-=dt;if(t9<0&&!n.sub){t9=.35;E.emit(new V3(w[0],gY(w[0],w[1])+.5,w[1]),['#ff9a3c','#ffd166'],1,.25,.9,-.2,.14,.9,.1)}})}});
 /* hiasan tiap zona */
 K.signs({y:[.5,99],m:1.1,s:1.0});var Z=[[0,.24],[.24,.5],[.5,.74],[.74,1]];
 K.drop('altar',1,{r:1.3,m:1.35,h:2.4,w:1.2,u:[.8,1],y:[2,99],c:[nodes[K.LST].pos.x,nodes[K.LST].pos.z],n:900,s:1.3,face:.4},S0*.85,S0*.85);
 K.drop('hut',1,{r:1,m:1.2,h:1.7,w:1.1,u:Z[0],y:[.4,9],n:700,s:.8,face:.6},S0*.85,S0*.9);
 K.drop('palm',big?12:8,{r:.42,m:1.05,h:1.8,w:.7,u:Z[0],y:[.35,9],n:160,s:1.0},S0*.75,S0*1.15);K.drop(['star','shell'],8,{r:.14,m:.95,h:.1,u:Z[0],y:[.1,.7],s:1.4,n:80},S0*.6,S0*.85);
 K.drop('ruin',big?2:1,{r:1.1,m:1.2,h:1.9,w:1.1,u:Z[1],n:700,s:1.1,face:.6},S0*.8,S0*.9);K.drop('totem',2,{r:.45,m:1.05,h:1.6,w:.5,u:Z[1],n:400,s:1.1,face:.6},S0*.85,S0);
 K.drop('fossil',big?2:1,{r:.95,m:1.1,h:.7,w:.8,u:Z[2],n:600,s:1.0,face:1.6},S0*.95,S0*1.1);K.drop('basalt',big?6:4,{r:.6,m:1.1,h:1.0,w:.6,u:Z[2],n:300,s:1.4},S0*.65,S0*.95);K.drop('dead',4,{r:.35,m:1.0,h:.9,w:.4,u:[.6,.95],n:200,s:1.4},S0*.75,S0);K.drop('lrock',big?6:4,{r:.45,m:1.05,h:.4,w:.45,u:Z[3],n:200,s:1.5},S0*.6,S0*.9);
 var TC=[['#7cc94c','#93d858'],['#5fb04a','#76c052']];function trees(k,cnt,u,hh,s0){for(var t=0;t<cnt;t++){var p=K.find({r:.5,m:1.1,h:hh,w:.75,u:u,n:140,s:1.2,y:[.7,99]});if(!p)continue;var s=S0*(s0+R()*.3),m=mx(p[0],p[2]-.04,p[1],R()*6.28,s);occ.push([p[0],p[1],.5]);K.ST.push(['trunk'+k,m]);(K.lv['crown'+k]=K.lv['crown'+k]||[]).push([m,C(TC[k][t%2])]);K.gd.ao(p[0],p[1],.65*s,.5)}}
 trees(0,big?14:9,Z[1],2.0,.62);trees(1,big?8:5,[.16,.58],1.9,.58);K.drop('fern',big?16:10,{r:.32,m:1.0,h:.4,u:[.18,.56],n:100,s:1.3},S0*.6,S0*.85);K.drop('rock',big?16:10,{r:.2,m:1.0,h:.2,n:80,s:1.6},.14,.32);
 for(t=0;t<(big?20:13);t++){var bp=K.find({r:.22,m:1.0,h:.3,u:[.1,.6],s:1.2,n:80});if(bp){occ.push([bp[0],bp[1],.2]);K.bush(bp[0],bp[2],bp[1],.15+R()*.14,['#5fb04a','#7cc455','#4a9a42'][t%3])}}
 K.flush();
 var gl=[];for(t=0;t<9000&&gl.length<(E.mobile?1500:3400);t++){var gx=(R()*2-1)*K.HX,gz=(R()*2-1)*K.HZ,gh=gY(gx,gz);if(gh<.75)continue;var nn=K.near(gx,gz,true);if(nn.d<.95*PR||nn.s.u<.12||nn.s.u>.52||K.slope(gx,gz)>.6)continue;var q=LV.color(K,gx,gh,gz,0);gl.push([gx,gh-.02,gz,.17+R()*.15,q.r,q.g,q.b])}if(gl.length)G.add(VIL.grass(gl));
 /* aturan khas: lava naik dari bawah mulai ronde 3 */
 var R0=2,RATE=big?3.2:2.5,MAXI=K.LST-Math.round(K.N*.14);
 function idxAt(r){return r<R0?-1:Math.min(MAXI,Math.floor((r-R0)*RATE)+1)}
 K.cuts.forEach(function(c){c.a.next.push(c.n[0])});
 /* hujan batu: ronde ganjil menandai 40% petak yang masih aman dari lava, ronde genap batunya jatuh.
    Pilihannya dihitung dari ronde + susunan petak, jadi sama di semua perangkat dan saat permainan dilanjutkan */
 var RAIN=.4,KNOCK=2,seed0=K.links.reduce(function(a,L){return(a*31+L.from.id*7+L.to.id)%99991},17),marks=[],rkM=null;
 function marksFor(r){if(r<1||r%2===0)return[];var lo=Math.max(1,idxAt(r+1)+1),P=[],q=seed0*1009+r*7919;for(var a=lo;a<K.LST;a++)P.push(a);function rnd(){q=(q*16807+11)%2147483647;return q/2147483647}rnd();rnd();for(a=P.length-1;a>0;a--){var b=Math.floor(rnd()*(a+1)),c=P[a];P[a]=P[b];P[b]=c}return P.slice(0,Math.round(P.length*RAIN))}
 var rgG=new T3.RingGeometry(.56,.86,32),rdG=new T3.CircleGeometry(.56,24),tkG=new T3.PlaneGeometry(.13,.5),rgM=new T3.MeshBasicMaterial({color:C('#e0140a'),transparent:true,opacity:.95,depthWrite:false,toneMapped:false}),rdM=new T3.MeshBasicMaterial({color:C('#ff4a1f'),transparent:true,opacity:.3,depthWrite:false,toneMapped:false});
 function mark(n){if(!n.hotM){n.hotM=new T3.Group();[[rgG,rgM],[rdG,rdM]].forEach(function(o){var m=new T3.Mesh(o[0],o[1]);m.rotation.x=-Math.PI/2;m.renderOrder=3;n.hotM.add(m)});for(var q=0;q<4;q++){var tk=new T3.Mesh(tkG,rgM),h=new T3.Group();tk.rotation.x=-Math.PI/2;tk.position.z=.8;tk.renderOrder=3;h.rotation.y=q*Math.PI/2;h.add(tk);n.hotM.add(h)}n.hotM.position.y=.262;n.bob.add(n.hotM)}return n.hotM}
 function setMarks(a){marks.forEach(function(i){nodes[i].hotM.visible=false});marks=a;a.forEach(function(i){mark(nodes[i]).visible=true})}
 /* gambar batu berjatuhan dari atas; snd=false di layar tamu online karena suaranya dikirim host */
 function rain(r,snd){var L=marksFor(r),s=Math.min(1.1,PR);if(!rkM)rkM=VIL.solo('boulder');erupt(45);E.shake(.5);L.forEach(function(i){mark(nodes[i]).visible=true;nodes[i].hotM.scale.setScalar(1)});
  return Promise.all(L.map(function(id,k){var n=nodes[id],o=new T3.Mesh(rkM.geometry,rkM.material),d=.7+k*.09,sx=(R()-.5)*3,sz=-1.5-R()*2,z=(.62+R()*.22)*s,y0=n.ty+15;o.castShadow=true;o.visible=false;o.scale.setScalar(z);g.add(o);
   return E.run(function(dt,el){var t=Math.min((el-d)/.62,1);if(t<0)return false;var u=t*t*.75+t*.25;o.visible=true;o.position.set(n.pos.x+sx*(1-u),lerp(y0,n.ty+.45*z,u),n.pos.z+sz*(1-u));o.rotation.x+=dt*9;o.rotation.z+=dt*6;if(R()<.8)E.emit(o.position,['#ff9a3c','#ff5d3c','#6d6072'],1,.3,.5,0,.32*s,.55);
    if(t<1)return false;n.bounce=1;if(snd){E.AU.land();if(k%4===0)E.AU.rumble()}E.shake(.28);E.emit(new V3(n.pos.x,n.ty+.35,n.pos.z),['#8a7a8f','#5c5266','#ff9a3c','#e2cfa5'],13,2.8,2.2,7,.32*s,.7);if(marks.indexOf(id)<0)n.hotM.visible=false;g.remove(o);return true})}))}
 async function rainRound(r){var L=marksFor(r-1);if(!L.length)return;E.toast('☄️ Hujan batu! Awas yang di petak merah!');E.ui('rain',[r-1]);await rain(r-1,true);await E.wait(.25);
  var P=E.players().filter(function(p){return!p.done&&L.indexOf(p.node.id)>=0&&!p.node.cliff}).sort(function(a,b){return a.node.id-b.node.id});
  for(var k=0;k<P.length;k++){var p=P[k],top=p.g.position.clone();top.y+=1.1;p.so=-.6;p.sv=0;E.AU.hit(1);
   if(await E.shell(p))continue;
   if(p.shield){p.shield=false;p.g.userData.bubble.visible=false;E.emit(top,['#9ff0ff','#ffffff'],24,2.4,1.5,0,.4,.7);E.toast('🛡️ Perisai '+p.ch.n+' menahan batu!');E.hud();await E.wait(1);continue}
   var n=Math.max(0,Math.min(KNOCK,p.node.id-Math.max(0,idx+1)));E.emit(top,['#ffe14d','#ffffff','#ffd166'],16,1.6,1.2,1.5,.3,.9);p.g.userData.sadT=2;p.st.down++;E.toast('🪨 '+p.ch.n+' kejatuhan batu! '+(n?'Mundur '+n+' petak':'Untung tidak mundur'));await E.wait(.55);if(n)await E.back(p,n);await E.wait(.5)}}
 var smT=0,M=K.out({exact:false,cy:K.HT*.45,bounds:[new V3(cone.x,cone.h+.3,cone.z)],
  setRound:function(r,inst){idx=idxAt(r);tgt=idx<0?-2.2:nodes[idx].ty+.30;if(inst)lvl=tgt;M.rd=r;setMarks(marksFor(r))},
  rain:function(r){rain(r,false)},hotV:function(n){return marks.indexOf(n.id)>=0?-1.6:0},hotT:function(n){return marks.indexOf(n.id)>=0?'☄️ Ronde depan batu jatuh di petak '+n.num+'. Yang kena mundur 2':''},marksFor:marksFor,
  round:async function(r){var o=idx;M.setRound(r);await rainRound(r);if(marks.length&&idx===o&&r!==R0-1)E.toast('☄️ Petak merah akan kejatuhan batu ronde depan!');if(idx===o&&r!==R0-1)return;if(r===R0-1){E.AU.rumble();E.shake(.35);E.toast('🌋 Gunung bergemuruh! Ronde depan lava naik dan batu jatuh di petak merah');erupt(24);await E.wait(1.7);return}
   E.AU.rumble();if(o<0){E.shake(.7);erupt(60);E.toast('🌋 Gunung meletus! Laut berubah jadi lava!');await E.wait(2.6)}else{E.toast('🔥 Lava naik sampai petak '+nodes[idx].num+'!');await E.wait(1.5)}},
  /* pemain yang petaknya sudah tertutup lava: melompat beberapa petak di atas lava, lalu istirahat satu giliran */
  sweep:async function(){if(idx<0)return;var P=E.players().filter(function(p){return!p.done&&p.node.id<=idx});for(var k=0;k<P.length;k++){var p=P[k],to=nodes[Math.min(K.LST-1,idx+Math.ceil(RATE)+1)],dr=p.ch.k==='dragon',sh=!dr&&p.shield;E.AU.zap();E.emit(p.g.position.clone(),['#ff9a3c','#ffd166','#ff5d3c'],30,3,2.4,5,.4,.7);
    if(sh){p.shield=false;p.g.userData.bubble.visible=false}E.toast(dr?'🐲 '+p.ch.n+' kebal panas, terbang ke petak '+to.num:sh?'🛡️ Perisai melindungi '+p.ch.n+' dari lava!':'🔥 '+p.ch.n+' kena lava! Lompat ke petak '+to.num+', istirahat 1 giliran');
    await E.move(p,to,function(){if(R()<.8)E.emit(p.g.position,['#ff9a3c','#ffd166'],2,.8,.6,2,.3,.5)});if(!dr&&!sh){p.skip=Math.max(1,p.skip);p.burn=true;p.st.down++;p.g.userData.sadT=2}await E.wait(1)}},
  info:function(){var r=M.rd||0;return(idx<0?(r===R0-1?'🌋 <b>Lava naik ronde depan!</b>':'🌋 Lava naik '+(R0-r)+' ronde lagi'):'🔥 Lava sampai petak '+nodes[idx].num+(idx<MAXI?', ronde depan '+nodes[idxAt(r+1)].num:''))+(marks.length?'<br>☄️ <b>Batu jatuh di petak merah ronde depan</b>':'')},
  danger:function(){return idx},
  pathTxt:function(n){var c=K.cuts.filter(function(c){return c.n[0]===n||c.a.next[0]===n})[0];return n.cliff?['🧗 Panjat tebing','Dadu 4-6: naik ke petak '+c.b.num+'. Dadu 1-3: merosot 3 petak']:['🌿 Jalan biasa','Lanjutkan sisa langkahmu']},
  /* panjat tebing: satu lemparan dadu menentukan naik ke atas atau merosot ke arah lava */
  climb:async function(p,L){var c=K.cuts.filter(function(c){return c.n[0]===L})[0];E.climb(p,c.b.num,0);await E.hop(p,c.a,L);p.node=L;await E.wait(1.3);var v=await E.roll(p);E.climb(p,c.b.num,v);await E.wait(1.5);E.climb(p,0,-1);
   if(v>=4){E.toast('💪 Berhasil! '+p.ch.n+' sampai di petak '+c.b.num);E.AU.up();await E.hop(p,L,c.b);p.node=c.b;p.st.up++;E.hud();await E.wait(.4);return}
   E.AU.rumble();var A=p.g.position.clone(),B=E.stand(p,c.a),sh=p.shield;p.busy=true;p.g.userData.ride=true;await E.run(function(dt,el){var t=Math.min(el/.75,1),e=t*t;p.g.position.set(lerp(A.x,B.x,e),Math.max(lerp(A.y,B.y,e),gY(lerp(A.x,B.x,e),lerp(A.z,B.z,e))+.15),lerp(A.z,B.z,e));p.g.rotation.z=Math.sin(t*16)*.3;if(R()<.7)E.emit(p.g.position,['#b58b5c','#8a7a8f','#e2cfa5'],2,1.2,1,5,.34,.5);return t>=1});p.g.rotation.z=0;p.busy=false;p.g.userData.ride=false;p.node=c.a;E.hud();
   if(await E.shell(p))return;
   if(sh){p.shield=false;p.g.userData.bubble.visible=false;E.toast('🛡️ Perisai menahan '+p.ch.n+' di petak '+c.a.num);E.hud();await E.wait(.9);return}
   E.toast('😱 Dadu kecil! '+p.ch.n+' mundur 3 petak');p.st.down++;await E.back(p,3);await E.wait(.4)},
  tick:function(T,dt){if(marks.length){var pu=.5+.5*Math.sin(T*5);rgM.opacity=.78+.22*pu;rdM.opacity=.16+.22*pu;marks.forEach(function(i){nodes[i].hotM.scale.setScalar(1+pu*.07)})}lvl+=(tgt-lvl)*(1-Math.exp(-dt*1.1));lava.visible=lvl>-1.6;nodes.forEach(function(n){n.sub=n.ty+.22<lvl});sea.visible=lvl<.35;if(lava.visible)lava.userData.set(lvl+Math.sin(T*.8)*.02);if(sea.visible)sea.userData.set(Math.sin(T*.7)*.018);pol2.scale.setScalar(1+Math.sin(T*2.3)*.1);
   smT-=dt;if(smT<0){smT=.32;E.emit(new V3(cone.x+(R()-.5)*.6,cone.h-.2,cone.z),idx<0?['#efe9f2','#d8cfdd']:['#6d6072','#8f7f8f'],1,.12,.95,-.12,.75,2.8,.2)}
   if(R()<dt*(idx<0?1.2:4))E.emit(new V3(cone.x,cone.h-.4,cone.z),['#ff9a3c','#ffd166'],1,1.0,3.4,4.5,.16,1.1,.2);if(idx>=0&&R()<dt*5){var a=K.S[Math.floor(R()*K.S.length)],x=a.x+(R()-.5)*6,z=a.z+(R()-.5)*6;if(gY(x,z)<lvl-.1)E.emit(new V3(x,lvl+.05,z),['#ff9a3c','#ffd166'],1,.3,1.2,.4,.13,1.1,.1)}}});
 function erupt(n){for(var k=0;k<3;k++)E.emit(new V3(cone.x,cone.h,cone.z),['#ff5d3c','#ff9a3c','#ffd166'],n/3|0,3.2,6+k,7,.4,1.5,.3)}
 M.crater=cone;M.setRound(0,true);return M}

/* ---------- naik / turun khas ---------- */
function flyTo(p,A,B,dur,f){return E.follow(p,E.arcCurve(A,B),dur,f)}
var ride={
 meriam:async function(p,L,A,B,d,s){E.toast('💥 Pirate Cannon! Ditembakkan ke '+L.to.num);var o=L.obj,m=o?o.position.clone():A.clone();m.y+=.5;await E.follow(p,E.arcCurve(A,m),.45);p.g.visible=false;if(o){var s0=o.scale.x;await E.run(function(dt,el){var t=Math.min(el/.5,1);o.scale.set(s0*(1+.12*Math.sin(t*20)),s0*(1-.12*t),s0*(1+.12*Math.sin(t*20)));return t>=1});o.scale.setScalar(s0)}
  p.g.visible=true;E.AU.zap();E.shake(.4);E.hap(60);E.emit(m,['#ffffff','#d9d2e2','#ffd166'],34,3.4,2.2,1,.5,.9);await flyTo(p,m,B,1.05+d*.04,function(t,dt){p.g.rotation.x+=dt*10;if(R()<.7)E.emit(p.g.position,['#ffffff','#d9d2e2'],1,.3,.2,0,.4*s,.7)})},
 lumba:async function(p,L,A,B,d,s){E.toast('🐬 Dolphin Ride! Diantar ke '+L.to.num);E.AU.up();L.busy=true;var o=VIL.solo('dolphin');o.scale.setScalar(1.25*s);E.scene.add(o);var n=Math.max(2,Math.round(d/4.5)),lp=0;p.busy=true;
  await E.run(function(dt,el){var t=Math.min(el/(1.2+d*.09),1),e=E.easeIO(t),h=Math.abs(Math.sin(Math.PI*e*n)),x=lerp(A.x,B.x,e),z=lerp(A.z,B.z,e),k=Math.floor(e*n);p.g.position.set(x,lerp(A.y,B.y,e)+h*1.5*s+.25*s,z);p.g.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);o.position.set(x,p.g.position.y-.28*s,z);o.rotation.order='YXZ';o.rotation.y=p.g.rotation.y;o.rotation.x=-Math.cos(Math.PI*((e*n)%1))*.7;if(k!==lp){lp=k;E.AU.splash();E.emit(o.position,['#9fd8ff','#ffffff'],16,2,2.2,6,.3*s,.6)}if(R()<.5)E.emit(o.position,['#9fd8ff','#ffffff'],1,.6,.6,4,.24*s,.5);return t>=1});E.scene.remove(o);o.geometry.dispose();L.busy=false},
 gurita:async function(p,L,A,B,d,s){E.toast('🐙 Kraken! Dilempar ke '+L.to.num);E.AU.rumble();var o=VIL.solo('tent');o.scale.setScalar(.95*s);o.position.set(A.x-.75*s,A.y-1.8*s,A.z);E.scene.add(o);p.busy=true;await E.run(function(dt,el){var t=Math.min(el/.55,1);o.position.y=A.y-1.8*s+E.easeO(t)*1.5*s;return t>=1});E.shake(.3);
  await E.run(function(dt,el){var t=Math.min(el/.8,1);o.rotation.z=Math.sin(t*14)*.22;p.g.position.set(A.x+Math.sin(t*14)*.5*s,A.y+t*1.3*s,A.z);p.g.rotation.z=Math.sin(t*18)*.4;return t>=1});E.AU.splash();run2(o,s,A);var A2=p.g.position.clone();await flyTo(p,A2,B,.9+d*.04,function(t,dt){p.g.rotation.z+=dt*9;if(R()<.6)E.emit(p.g.position,['#d78bc4','#9fd8ff'],1,.8,.4,3,.3*s,.5)})},
 pusar:async function(p,L,A,B,d,s){E.toast('🌀 Whirlpool! Terseret ke '+L.to.num);E.AU.splash();p.st.river++;var w=L.at?new V3(L.at[0],A.y-.5,L.at[1]):A.clone();await E.follow(p,E.arcCurve(A,w),.5);await E.run(function(dt,el){var t=Math.min(el/1.2,1),r=(1-t)*.9*s;p.g.position.set(w.x+Math.cos(t*16)*r,w.y-t*.7*s,w.z+Math.sin(t*16)*r);p.g.rotation.y+=dt*16;if(R()<.8)E.emit(p.g.position,['#9fd8ff','#ffffff'],2,1.2,1,4,.26*s,.5);return t>=1});p.g.visible=false;await E.wait(.35);p.g.visible=true;E.AU.splash();var u=B.clone();u.y-=.8*s;E.emit(B,['#9fd8ff','#ffffff','#5ee7ff'],30,2.2,3,6,.34*s,.7);await E.run(function(dt,el){var t=Math.min(el/.45,1);p.g.position.set(B.x,lerp(u.y,B.y,E.easeO(t))+Math.sin(Math.PI*t)*.9*s,B.z);return t>=1})},
 geyser:async function(p,L,A,B,d,s){E.toast('♨️ Geyser! Menyembur ke '+L.to.num);E.AU.rumble();E.shake(.2);var w=L.at?new V3(L.at[0],A.y+.35,L.at[1]):A.clone();await E.follow(p,E.arcCurve(A,w),.45);p.so=.25;await E.wait(.3);E.AU.wind();await flyTo(p,w,B,1.2+d*.045,function(t,dt){p.g.rotation.y+=dt*8;if(t<.45)E.emit(new V3(w.x+(R()-.5)*.2,w.y+R()*p.g.position.y*.1,w.z),['#ffffff','#d8f4ff','#9fe6ff'],3,.5,5.5,5,.5*s,.8);if(R()<.6)E.emit(p.g.position,['#ffffff','#d8f4ff'],1,.4,.2,1,.35*s,.6)})},
 ptero:async function(p,L,A,B,d,s){E.toast('🦅 Ptero Lift! Diterbangkan ke '+L.to.num);E.AU.up();L.busy=true;var o=L.obj,H=1.55*s,c=E.arcCurve(A,B);if(o){var o0=o.position.clone(),r0=Math.atan2(B.x-A.x,B.z-A.z);await E.run(function(dt,el){var t=Math.min(el/.5,1),e=E.easeIO(t);o.position.set(lerp(o0.x,A.x,e),lerp(o0.y,A.y+H,e),lerp(o0.z,A.z,e));o.rotation.set(0,r0,0);return t>=1})}
  await E.follow(p,c,1.5+d*.055,function(t){p.g.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);p.g.rotation.x=Math.sin(t*20)*.08;if(o)o.position.set(p.g.position.x,p.g.position.y+H,p.g.position.z)});L.busy=false},
 batu:async function(p,L,A,B,d,s){E.toast('🪨 Rolling Boulder! Terguling ke '+L.to.num);E.AU.rumble();E.shake(.3);L.busy=true;var o=VIL.solo('boulder');o.scale.setScalar(1.15*s);E.scene.add(o);if(L.obj)L.obj.visible=false;var gy=E.gy(),st=L.at?new V3(L.at[0],0,L.at[1]):A.clone();function pt(e,off){var x=lerp(A.x,B.x,e),z=lerp(A.z,B.z,e);return new V3(x,Math.max(lerp(A.y,B.y,e)-.6,gy(x,z))+off,z)}
  await E.run(function(dt,el){var t=Math.min(el/.4,1);o.position.set(lerp(st.x,A.x,t),A.y+.6*s+Math.sin(Math.PI*t)*.5,lerp(st.z,A.z,t));o.rotation.x+=dt*9;return t>=1});p.so=-.4;E.AU.hit(1);p.busy=true;
  await E.run(function(dt,el){var t=Math.min(el/(1.1+d*.07),1),e=t*t*(1.4-.4*t),q=pt(e,.55*s+Math.abs(Math.sin(t*18))*.25),r=pt(Math.max(0,e-.06),.6*s+Math.abs(Math.sin(t*18+1))*.2);p.g.position.copy(q);o.position.copy(r);p.g.rotation.x+=dt*8;p.g.rotation.z+=dt*6;o.rotation.x+=dt*12;if(R()<.8)E.emit(r,['#b58b5c','#8a7a8f','#e2cfa5'],2,1.4,1.2,5,.4*s,.6);return t>=1});E.emit(o.position,['#8a7a8f','#5c5266','#b58b5c'],22,3,2,6,.36*s,.7);E.scene.remove(o);o.geometry.dispose();if(L.obj)L.obj.visible=true;L.busy=false},
 bom:async function(p,L,A,B,d,s){E.toast('☄️ Lava Bomb! Terlempar ke '+L.to.num);E.AU.rumble();var M=E.map(),c=M.crater,o=mesh(E.sphG,new T3.MeshBasicMaterial({color:C('#ff7a1a'),toneMapped:false}),0,0,0,.34*s),f=c?new V3(c.x,c.h,c.z):A.clone().add(new V3(3,8,-4)),cv=E.arcCurve(f,A);E.scene.add(o);p.g.userData.cr=true;await E.run(function(dt,el){var t=Math.min(el/1.0,1);o.position.copy(cv.getPoint(t*t*.4+t*.6));E.emit(o.position,['#ff9a3c','#ffd166','#6d6072'],2,.4,.2,0,.4*s,.6);return t>=1});p.g.userData.cr=false;E.scene.remove(o);E.AU.zap();E.shake(.6);E.hap(70);E.emit(new V3(A.x,A.y+.4,A.z),['#ff5d3c','#ff9a3c','#ffd166','#ffffff'],44,4,2.8,6,.44*s,.8);await flyTo(p,A,B,1.0+d*.045,function(t,dt){p.g.rotation.z+=dt*11;p.g.rotation.y+=dt*6;if(R()<.7)E.emit(p.g.position,['#ff9a3c','#6d6072'],1,.6,.3,0,.36*s,.6)})}};
function run2(o,s,A){var y0=o.position.y;E.run(function(dt,el){var t=Math.min(el/.6,1);o.position.y=y0-t*t*2.2*s;if(t>=1){E.scene.remove(o);o.geometry.dispose()}return t>=1})}
/* ---------- angin kencang di Cloud Valley ----------
   Ronde genap menandai 3 jalur angin, ronde berikutnya angin bertiup dan mendorong yang berdiri di sana 2 petak.
   Jalur dan arah dihitung dari ronde + susunan petak, jadi sama di semua perangkat dan saat permainan dilanjutkan */
function wind(M){
 var nodes=M.nodes,LST=M.mainLen-1,PUSH=2,PR=nodes[1].pg?nodes[1].pg.scale.x:1,seed0=M.links.reduce(function(a,L){return(a*31+L.from.id*7+L.to.id)%99991},17),now=null,ti0=M.tick;
 function gust(r){if(r<2||r%2)return null;var q=seed0*1013+r*7919;function rnd(){q=(q*16807+11)%2147483647;return q/2147483647}rnd();rnd();
  var dir=rnd()<.6?1:-1,len=Math.max(4,Math.round(LST*.15)),third=(LST-1)/3,seg=[];for(var k=0;k<3;k++){var a=1+Math.round(k*third+rnd()*Math.max(0,third-len)),o=[];for(var j=0;j<len&&a+j<LST;j++)o.push(a+j);seg.push(o)}return{dir:dir,seg:seg,ids:[].concat.apply([],seg)}}
 var rg=new T3.RingGeometry(.6,.84,32),ch=new T3.Shape();ch.moveTo(-.3,-.16);ch.lineTo(0,.16);ch.lineTo(.3,-.16);ch.lineTo(.3,.06);ch.lineTo(0,.38);ch.lineTo(-.3,.06);ch.closePath();var cg=new T3.ShapeGeometry(ch);cg.rotateX(-Math.PI/2);
 function mt(c){return new T3.MeshBasicMaterial({color:C(c),transparent:true,opacity:.95,depthWrite:false,toneMapped:false,side:T3.DoubleSide})}
 var mF=mt('#0b8df0'),mB=mt('#8b2fe0');
 function mark(n){if(!n.wdM){var g=new T3.Group(),t=new T3.Group(),a=new T3.Mesh(rg);a.rotation.x=-Math.PI/2;a.renderOrder=3;g.add(a);g.add(t);[-1.1].forEach(function(z){var c=new T3.Mesh(cg);c.position.set(0,.012,z);c.scale.set(1.25,1,1.25);c.renderOrder=4;t.add(c)});g.position.y=.262;n.bob.add(g);n.wdM=g;n.wdT=t}return n.wdM}
 function show(o){if(now)now.ids.forEach(function(i){nodes[i].wdM.visible=false});now=o;if(o)o.ids.forEach(function(i){var n=nodes[i],g=mark(n),b=o.dir>0?n.next[0]:n.prev,m=o.dir>0?mF:mB;g.visible=true;g.traverse(function(q){if(q.isMesh)q.material=m});n.wdT.rotation.y=Math.atan2(-(b.pos.x-n.pos.x),-(b.pos.z-n.pos.z))})}
 /* gambar angin: garis-garis putih melesat sepanjang jalur */
 function blow(r){var o=gust(r);if(!o)return Promise.resolve();var m=new T3.MeshBasicMaterial({color:C('#ffffff'),transparent:true,opacity:.85,depthWrite:false,toneMapped:false}),bg=new T3.BoxGeometry(.1,.07,1),all=[];E.shake(.25);
  o.seg.forEach(function(ids){var P=ids.map(function(i){return new V3(nodes[i].pos.x,nodes[i].ty+.8,nodes[i].pos.z)});if(o.dir<0)P.reverse();var cv=new T3.CatmullRomCurve3(P);
   for(var k=0;k<14;k++)(function(k){var b=new T3.Mesh(bg,m),d=k*.13,ox=(R()-.5)*1.5*PR,oy=R()*1.3,ln=(1+R()*1.1)*PR,A=new V3(),D=new V3();b.visible=false;M.group.add(b);
    all.push(E.run(function(dt,el){var t=(el-d)/.75;if(t<0)return false;if(t>=1){M.group.remove(b);return true}cv.getPointAt(t,A);cv.getTangentAt(t,D);b.visible=true;b.position.set(A.x-D.z*ox,A.y+oy+Math.sin(t*9+k)*.12,A.z+D.x*ox);b.scale.set(1,1,ln*Math.sin(Math.PI*Math.min(1,t+.08)));b.rotation.y=Math.atan2(D.x,D.z);if(R()<.35)E.emit(b.position,['#ffffff','#d8f3ff','#ffd0e4'],1,.5,.2,.2,.24,.7);return false}))})(k)});
  return Promise.all(all).then(function(){bg.dispose();m.dispose()})}
 async function blowRound(r){var o=gust(r-1);if(!o)return;E.toast(o.dir>0?'💨 Angin kencang mendorong maju!':'💨 Angin kencang meniup mundur!');E.ui('wind',[r-1]);E.AU.wind();var bl=blow(r-1);await E.wait(.9);E.AU.wind();
  var P=E.players().filter(function(p){return!p.done&&o.ids.indexOf(p.node.id)>=0}).sort(function(a,b){return(b.node.id-a.node.id)*o.dir});
  for(var k=0;k<P.length;k++){var p=P[k];
   if(o.dir<0&&await E.shell(p))continue;
   if(o.dir<0&&p.shield){var top=p.g.position.clone();top.y+=1.1;p.shield=false;p.g.userData.bubble.visible=false;E.emit(top,['#9ff0ff','#ffffff'],24,2.4,1.5,0,.4,.7);E.toast('🛡️ Perisai '+p.ch.n+' menahan angin!');E.hud();await E.wait(1);continue}
   var n=o.dir>0?Math.min(PUSH,LST-1-p.node.id):Math.min(PUSH,p.node.id);if(n<1)continue;E.toast('💨 '+p.ch.n+(o.dir>0?' terdorong maju ':' tertiup mundur ')+n+' petak');
   if(o.dir<0){p.st.down++;await E.back(p,n)}else for(var j=0;j<n;j++){var to=p.node.next[0];await E.hop(p,p.node,to,true);p.node=to;E.hud()}await E.wait(.45)}
  await bl}
 M.setRound=function(r){M.rd=r;show(gust(r))};
 M.wind=blow;M.gust=gust;
 M.hotV=function(n){return now&&now.ids.indexOf(n.id)>=0?now.dir*1.2:0};
 M.hotT=function(n){return M.hotV(n)?'💨 Ronde depan angin '+(now.dir>0?'mendorong maju':'meniup mundur')+' 2 petak dari sini':''};
 M.info=function(){return now?'💨 <b>Ronde depan angin '+(now.dir>0?'mendorong MAJU 2 di petak biru':'meniup MUNDUR 2 di petak ungu')+'</b>':'🍃 Angin sedang tenang'};
 M.round=async function(r){if(now)now.ids.forEach(function(i){nodes[i].wdM.visible=true});await blowRound(r);M.setRound(r);if(now){E.toast(now.dir>0?'💨 Angin datang! Petak biru akan terdorong maju':'💨 Angin datang! Petak ungu akan tertiup mundur');await E.wait(1.2)}};
 M.tick=function(T,dt){if(now){var u=(T*1.1)%1;mF.opacity=mB.opacity=.72+.28*Math.sin(T*5);now.ids.forEach(function(i){var t=nodes[i].wdT;t.position.set(-Math.sin(t.rotation.y)*u*.16,0,-Math.cos(t.rotation.y)*u*.16)})}ti0(T,dt)};
 M.setRound(0);return M}
return{wind:wind,bajak:buildPirate,lava:buildLava,ride:ride}};
