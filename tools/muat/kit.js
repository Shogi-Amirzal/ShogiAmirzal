window.K9=function(THREE,o){ // o:{R,sun,hemi,sunDir}
 const R=o.R||new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});if(!o.R){R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=o.tone||THREE.NoToneMapping;R.toneMappingExposure=o.exp||1}
 R.shadowMap.enabled=true;R.shadowMap.autoUpdate=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);R.setPixelRatio(1);
 const S=new THREE.Scene(),{sun,hemi}=o;S.add(sun,sun.target,hemi);sun.castShadow=true;const D=o.sunDir.clone().normalize();
 function sh(cx,cy,r){sun.target.position.set(cx,cy,0);sun.position.set(cx,cy,0).addScaledVector(D,60);const c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=140;c.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sun.shadow.radius=2}
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);
 function view(cx,cy,w,h,el){cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.position.set(cx,cy+Math.sin(el)*120,Math.cos(el)*120);cam.lookAt(cx,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 const O={};let post=o.post;
 function prep(g){g.traverse(m=>{m.frustumCulled=false;const J=m.geometry&&m.geometry.userData.J;if(J){m.onBeforeRender=m.onAfterRender=m.onBeforeShadow=m.onAfterShadow=()=>{};m.geometry.setDrawRange(0,J.n)}m.layers.enable(0);if(m.isMesh&&!m.userData.nosh&&m.material&&!m.material.transparent)m.castShadow=m.receiveShadow=true})}
 function draw(w,h){R.setRenderTarget(null);R.setSize(w,h,false);R.setClearColor(0,0);R.clear();R.render(S,cam);return R.domElement}
 return{R,S,O,
  // latar berulang: lebar P satuan, tampak dari y0 sampai y1 (di bidang z=0)
  strip(n,g,P,y0,y1,el,hpx,ov=1.2,step=4){prep(g);const L=[-1,0,1].map(k=>{const q=k?g.clone(true):g;q.position.x+=k*P;S.add(q);return q});const H=(y1-y0)*Math.cos(el)/1,u=hpx/H,W=Math.round((P+ov)*u),c=document.createElement('canvas');c.width=W;c.height=hpx;const x=c.getContext('2d');
   for(let i=0;i<step;i++){const w=Math.ceil(W/step),a=i*w,cx=-P/2+(a+w/2)/u;sh(cx,1,P/step*.6+7);view(cx,(y0+y1)/2,w/u,H,el);x.drawImage(draw(w,hpx),a,0)}
   L.forEach(q=>S.remove(q));O[n]=[c.toDataURL('image/png'),ov*u]},
  // deret bingkai: fn(i) menyiapkan pose
  frames(n,g,N,fn,vis,cy,el,px,cx=0,shadow=true){S.add(g);sh(0,cy,vis*1.1);const c=document.createElement('canvas');c.width=px*N;c.height=px;const x=c.getContext('2d');for(let i=0;i<N;i++){fn&&fn(i);prep(g);view(cx,cy,vis,vis,el);x.drawImage(draw(px,px),i*px,0)}S.remove(g);O[n]=[c.toDataURL('image/png'),0]}}};
