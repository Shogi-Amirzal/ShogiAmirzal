/* foto perspektif: latar dan tokoh memakai kamera yang sama, jadi letak dan bayangannya pas. Koordinat = panggung 1000x600 */
window.P9=function(THREE,R,S,cam){
 const O={},hid=[];const sm=new THREE.Mesh(new THREE.PlaneGeometry(200,200).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.36}));sm.receiveShadow=true;sm.position.y=.015;
 const v=new THREE.Vector3();
 function shot(x,y,w,h,s){cam.setViewOffset(1000,600,x,y,w,h);R.setRenderTarget(null);R.setPixelRatio(1);R.setSize(Math.round(w*s),Math.round(h*s),false);R.setClearColor(0,0);R.clear();R.render(S,cam);return R.domElement}
 return{O,shot,
  bg(n,x,y,w,h,s){O[n]=[shot(x,y,w,h,s).toDataURL('image/png'),0]},
  only(on){if(on){for(const c of S.children)if(!c.isLight&&c.type!=='Object3D'&&c.visible){c.visible=false;hid.push(c)}S.userData.bg=S.background;S.background=null;S.userData.fog=S.fog;S.fog=null;S.add(sm)}else{hid.forEach(c=>c.visible=true);hid.length=0;S.background=S.userData.bg;S.fog=S.userData.fog;S.remove(sm)}},
  px(p){cam.clearViewOffset();cam.updateMatrixWorld();v.copy(p).project(cam);return[(v.x+1)*500,(1-v.y)*300]},
  grid(n,rect,s,N,cols,fn){const[x,y,w,h]=rect,W=Math.round(w*s),H=Math.round(h*s),c=document.createElement('canvas');c.width=W*cols;c.height=H*Math.ceil(N/cols);const g=c.getContext('2d');for(let i=0;i<N;i++){fn(i);g.drawImage(shot(x,y,w,h,s),i%cols*W,(i/cols|0)*H)}O[n]=[c.toDataURL('image/png'),0]}}};
