/* Penggabung papan Cloud Hop (three r128). Ribuan benda kecil digambar dalam beberapa panggilan saja.
   - benda diam digabung jadi satu mesh per jenis material
   - benda bergerak (orang, hewan, petak, balon) digabung juga; tiap bagian yang bergerak jadi satu "tulang"
   Yang bergerak dikenali dengan menjalankan animasi papan beberapa puluh kali lalu melihat apa yang berubah. */
(function(G){'use strict';
var ID=null;
function uber(TH,o){var m=new TH.MeshStandardMaterial({roughness:1,metalness:0,side:o.dbl?TH.DoubleSide:TH.FrontSide,skinning:!!o.skin});
 m.onBeforeCompile=function(s){s.vertexShader='attribute vec4 aC;attribute vec4 aE;varying vec4 vC4;varying vec4 vE4;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC4=aC;vE4=aE;');
  s.fragmentShader='varying vec4 vC4;varying vec4 vE4;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vC4.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vC4.a;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vE4.a;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vE4.rgb*4.;')};
 m.customProgramCacheKey=function(){return'chuber'};return m}
function flat(TH,o){var m=new TH.MeshBasicMaterial({toneMapped:false,side:o.dbl?TH.DoubleSide:TH.FrontSide,skinning:!!o.skin});
 m.onBeforeCompile=function(s){s.vertexShader='attribute vec4 aC;varying vec4 vC4;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC4=aC;');s.fragmentShader='varying vec4 vC4;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vC4.rgb;')};
 m.customProgramCacheKey=function(){return'chflat'};return m}
/* lod: [[geometri asli, [[skala maks, pengganti], ...]], ...] */
function bake(TH,g,tick,o){o=o||{};var t0=performance.now(),all=[],i,j,k;if(!ID)ID=new TH.Matrix4();g.updateMatrixWorld(true);
 g.traverse(function(q){if(q!==g)all.push(q)});
 // ---- kenali yang bergerak ----
 var n=all.length,sn=new Float32Array(n*10),vis=new Uint8Array(n),dyn=new Uint8Array(n),gv={},ma={},dm={};
 function rd(q,a,b){var p=q.position,r=q.quaternion,s=q.scale;a[b]=p.x;a[b+1]=p.y;a[b+2]=p.z;a[b+3]=r._x;a[b+4]=r._y;a[b+5]=r._z;a[b+6]=r._w;a[b+7]=s.x;a[b+8]=s.y;a[b+9]=s.z}
 function ms(m){return m.opacity+'|'+(m.emissiveIntensity||0)+'|'+(m.color?m.color.getHex():0)}
 all.forEach(function(q,x){rd(q,sn,x*10);vis[x]=q.visible?1:0;if(q.geometry&&q.geometry.attributes.position)gv[q.uuid]=q.geometry.attributes.position.version;if(q.material)ma[q.material.uuid]=[q.material,ms(q.material)]});
 var tmp=new Float32Array(10),NS=o.samples||36;
 if(tick)for(i=0;i<NS;i++){tick(i*1.37+(i%5)*.11,.12);for(j=0;j<n;j++){var q=all[j];if(!vis[j]!==!q.visible)dyn[j]=1;if(dyn[j])continue;rd(q,tmp,0);for(k=0;k<10;k++)if(Math.abs(tmp[k]-sn[j*10+k])>1e-5){dyn[j]=1;break}}for(var u in ma)if(!dm[u]&&ms(ma[u][0])!==ma[u][1])dm[u]=1}
 (o.nightMats||[]).forEach(function(m){dm[m.uuid]=1});
 var D=new Map();all.forEach(function(q,x){if(dyn[x])D.set(q,1)});(o.force||[]).forEach(function(q){D.set(q,1)});
 g.updateMatrixWorld(true);
 // ---- kumpulkan ----
 var bones=[],bi=new Map(),B={},M=new TH.Matrix4(),lod=new Map(o.lod||[]);
 function boneOf(q){if(bi.has(q))return bi.get(q);var id=bones.length;bones.push(q);bi.set(q,id);return id}
 all.forEach(function(q){if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||!q.geometry||Array.isArray(q.material))return;if(gv[q.uuid]!==undefined&&q.geometry.attributes.position.version!==gv[q.uuid])return;
  var m=q.material;if(m.isShaderMaterial||(m.map&&m.map.image&&m.map===o.scrollMap))return;
  // rantai ke atas sampai simpul bergerak terdekat
  var p=q,d=null;M.identity();while(p&&p!==g){if(D.has(p)){d=p;break}p.updateMatrix();M.premultiply(p.matrix);p=p.parent}
  if(p!==g&&!d)return;var W=q.matrixWorld,e=W.elements,sc=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10])),geo=q.geometry,L=lod.get(geo);
  if(!geo.boundingSphere)geo.computeBoundingSphere();var rad=geo.boundingSphere.radius*sc,cast=q.castShadow&&rad>(o.minCast||.075);
  if(L)for(var l=0;l<L.length;l++)if(sc<L[l][0]){geo=L[l][1];break}
  var kind,dbl=m.side===TH.DoubleSide;
  if(q.userData.decal)kind='D';
  else if(dm[m.uuid]){if(d)return;kind='M'+m.uuid}
  else if(m.isMeshStandardMaterial&&!m.map&&!m.transparent&&!m.vertexColors&&m.toneMapped!==false)kind='U'+(dbl?2:1);
  else if(m.isMeshBasicMaterial&&!m.map&&!m.transparent)kind='B'+(dbl?2:1);
  else if(m.isMeshStandardMaterial||m.isMeshBasicMaterial)kind='M'+m.uuid;else return;
  var key=kind+(d?'d':'s')+(kind[0]==='D'||!cast?'0':'1')+(q.renderOrder||0);(B[key]=B[key]||{kind:kind,d:!!d,cast:kind[0]!=='D'&&cast,ro:q.renderOrder||0,l:[]}).l.push({q:q,m:m,g:geo,M:M.clone(),b:d?boneOf(d):0})});
 // ---- kerangka bersama utk semua yang bergerak ----
 var skel=null;
 function skeleton(){if(skel)return skel;var N=bones.length,par=bones.map(function(q){var c=[],p=q;while(p&&p!==g){c.push(p);p=p.parent}return c});skel=new TH.Skeleton(bones,bones.map(function(){return ID}));
  skel.update=function(){var A=skel.boneMatrices;for(var i=0;i<N;i++){var c=par[i],v=true;for(var j=0;j<c.length;j++)if(!c[j].visible){v=false;break}var e=bones[i].matrixWorld.elements,o=i*16;if(v)for(j=0;j<16;j++)A[o+j]=e[j];else for(j=0;j<16;j++)A[o+j]=0}if(skel.boneTexture)skel.boneTexture.needsUpdate=true};return skel}
 // ---- atlas gambar petak ----
 var atlas=null,AN=10,AS=2048;
 function atl(list){var c=document.createElement('canvas');c.width=c.height=AS;var x=c.getContext('2d'),s=AS/AN;list.forEach(function(e,i){var im=e.m.map.image;x.drawImage(im,(i%AN)*s+2,((i/AN)|0)*s+2,s-4,s-4)});var t=new TH.CanvasTexture(c);t.encoding=TH.sRGBEncoding;t.anisotropy=4;return t}
 var made=[],nm=new TH.Matrix3(),calls=0,verts=0,V=new TH.Vector3(),A=new TH.Vector3(),C=new TH.Vector3(),gone=[];
 Object.keys(B).forEach(function(key){var b=B[key],l=b.l;if(b.kind==='D'&&l.length>AN*AN)return;if(l.length<2&&b.kind[0]==='M')return;
  var hasC=b.kind[0]==='U'||b.kind[0]==='B',hasE=b.kind[0]==='U',hasUV=!hasC,nv=0,ni=0;
  l.forEach(function(e){var g0=e.g,fl=e.m.flatShading,ix=g0.index;e.fl=fl;e.nv=fl?(ix?ix.count:g0.attributes.position.count):g0.attributes.position.count;e.ni=ix?ix.count:g0.attributes.position.count;nv+=e.nv;ni+=e.ni});
  var P=new Float32Array(nv*3),N=new Int8Array(nv*4),K=hasC?new Uint16Array(nv*4):null,E=hasE?new Uint16Array(nv*4):null,UVa=hasUV?new Float32Array(nv*2):null,SI=b.d?new Uint16Array(nv*4):null,SW=b.d?new Uint8Array(nv*4):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),vo=0,io=0;
  l.forEach(function(e,ei){var p=e.g.attributes.position,nr=e.g.attributes.normal,uv=e.g.attributes.uv,ix=e.g.index,m=e.m,cr=m.color?Math.min(1,m.color.r):1,cg=m.color?Math.min(1,m.color.g):1,cb=m.color?Math.min(1,m.color.b):1,ek=(m.emissiveIntensity||0)/4,er=0,eg=0,eb=0;
   if(m.emissive){er=Math.min(1,m.emissive.r*ek);eg=Math.min(1,m.emissive.g*ek);eb=Math.min(1,m.emissive.b*ek)}nm.getNormalMatrix(e.M);var flip=e.M.determinant()<0;
   for(var i=0;i<e.nv;i++){var s=e.fl&&ix?ix.getX(i):i,o3=(vo+i)*3,o4=(vo+i)*4;V.fromBufferAttribute(p,s).applyMatrix4(e.M);P[o3]=V.x;P[o3+1]=V.y;P[o3+2]=V.z;
    if(!e.fl&&nr){V.fromBufferAttribute(nr,s).applyMatrix3(nm).normalize();N[o4]=V.x*127;N[o4+1]=V.y*127;N[o4+2]=V.z*127}
    if(K){K[o4]=cr*65535;K[o4+1]=cg*65535;K[o4+2]=cb*65535;K[o4+3]=(m.roughness===undefined?1:m.roughness)*65535}
    if(E){E[o4]=er*65535;E[o4+1]=eg*65535;E[o4+2]=eb*65535;E[o4+3]=(m.metalness||0)*65535}
    if(UVa&&uv){var ux=uv.getX(s),uy=uv.getY(s);if(b.kind==='D'){var tx=ei%AN,ty=(ei/AN)|0,q=4/AS*AN;ux=(tx+q/2+ux*(1-q))/AN;uy=1-(ty+1-(q/2+uy*(1-q)))/AN}UVa[(vo+i)*2]=ux;UVa[(vo+i)*2+1]=uy}
    if(SI){SI[o4]=e.b;SW[o4]=255}}
   if(e.fl)for(i=0;i<e.nv;i+=3){var a=(vo+i)*3;V.set(P[a],P[a+1],P[a+2]);A.set(P[a+3],P[a+4],P[a+5]).sub(V);C.set(P[a+6],P[a+7],P[a+8]).sub(V);A.cross(C).normalize();if(flip)A.negate();for(var z=0;z<3;z++){var w=(vo+i+z)*4;N[w]=A.x*127;N[w+1]=A.y*127;N[w+2]=A.z*127}}
   for(i=0;i<e.ni;i++){var r=i;if(flip){var t=i%3;r=i-t+(t===1?2:t===2?1:0)}I[io+i]=vo+(e.fl||!ix?r:ix.getX(r))}vo+=e.nv;io+=e.ni});
  var G2=new TH.BufferGeometry();G2.setAttribute('position',new TH.BufferAttribute(P,3));G2.setAttribute('normal',new TH.BufferAttribute(N,4,true));if(K)G2.setAttribute('aC',new TH.BufferAttribute(K,4,true));if(E)G2.setAttribute('aE',new TH.BufferAttribute(E,4,true));if(UVa)G2.setAttribute('uv',new TH.BufferAttribute(UVa,2));
  if(SI){G2.setAttribute('skinIndex',new TH.BufferAttribute(SI,4));G2.setAttribute('skinWeight',new TH.BufferAttribute(SW,4,true))}G2.setIndex(new TH.BufferAttribute(I,1));
  var mat,dbl=b.kind[1]==='2';if(b.kind[0]==='U')mat=uber(TH,{dbl:dbl,skin:b.d});else if(b.kind[0]==='B')mat=flat(TH,{dbl:dbl,skin:b.d});
  else if(b.kind==='D'){atlas=atl(l);mat=new TH.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,toneMapped:false,skinning:b.d})}
  else if(b.d){mat=l[0].m.clone();mat.skinning=true}else mat=l[0].m;
  var me=b.d?new TH.SkinnedMesh(G2,mat):new TH.Mesh(G2,mat);if(b.d){me.bind(skeleton(),ID)}me.frustumCulled=false;me.castShadow=b.cast;me.receiveShadow=b.kind[0]!=='B'&&b.kind!=='D';me.renderOrder=b.ro;me.matrixAutoUpdate=false;me.name='bake-'+key.slice(0,6);made.push(me);calls++;verts+=nv;
  l.forEach(function(e){gone.push(e.q);if(b.kind==='D'){e.m.map.dispose();e.m.dispose()}})});
 // ---- cabut aslinya; simpul bergerak tetap ada tapi tidak digambar ----
 gone.forEach(function(q){if(D.has(q)||q.children.length||(o.keep&&o.keep(q)))q.layers.mask=0;else if(q.parent)q.parent.remove(q)});
 all.slice().reverse().forEach(function(q){if(q.type==='Group'&&!q.children.length&&!D.has(q)&&!(o.keep&&o.keep(q))&&q.parent)q.parent.remove(q)});
 // yang diam tidak perlu dihitung ulang matriksnya tiap frame
 g.traverse(function(q){if(q===g||D.has(q)||q.isSprite)return;var p=q,d=false;while(p&&p!==g){if(D.has(p)){d=true;break}p=p.parent}q.updateMatrix();q.matrixAutoUpdate=false});
 made.forEach(function(m){g.add(m)});
 return{calls:calls,verts:verts,bones:bones.length,ms:Math.round(performance.now()-t0),from:gone.length}}
G.CHBake=bake})(window);
