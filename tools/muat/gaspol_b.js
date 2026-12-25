const G=await import('/games/gaspol/js/gfx.js'),W=await import('/games/gaspol/js/world.js'),KM=await import('/games/gaspol/js/kampung.js'),KT=await import('/games/gaspol/js/kit.js'),KR=await import('/games/gaspol/js/kart.js'),E=await import('/games/gaspol/js/engine.js');
const{THREE,U,KP,VC,Bd,box,rnd}=E;W.setSky(W.TH.kampung,G.sun,G.hemi);KP.envMap=G.makeEnv();U.uDir.value=1;U.uFr.value.set(1e5,2e5);U.uWd.value=0;
G.scene.remove(G.sun,G.sun.target,G.hemi);const K=K9(THREE,{R:G.R,sun:G.sun,hemi:G.hemi,sunDir:new THREE.Vector3(-7,11,9)});U.uSd.value.set(-7,11,9).normalize();
const P=40,EL=.42,g=new THREE.Group(),put=(k,x,z,ry=0,s=1,y=0)=>{const[f,m]=(KT.PROTO[k]||KM.BENDA[k]);const o=new THREE.Mesh(f(),m||VC);o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);g.add(o);return o};
const b=new Bd();const tl=(c,z0,z1,y,h=.4)=>b.add(box(P+2,h,z1-z0,.01),c,0,y-h/2,(z0+z1)/2,{g:1});
tl('#7cc24c',-34,-2.6,0);tl('#d8a868',-5,-1.5,.03);tl('#656877',-1.6,8.2,.02);tl('#7cc24c',8.2,30,.0);
for(let i=0;i<P/2;i++)for(const z of[-1.75,8.3])b.add(box(1.96,.34,.6,.08),i%2?'#e0242c':'#ffffff',-P/2+i*2+1,.06,z,{g:1});
for(let i=0;i<10;i++)b.add(box(2,.04,.22,.02),'#fff6d8',-P/2+i*4+1,.02,3.3,{g:1});
/* garis start kotak-kotak, panah turbo, ban pengaman */
for(let i=0;i<4;i++)for(let j=0;j<14;j++)b.add(box(.68,.03,.68,.005),(i+j)%2?'#22242e':'#ffffff',-1+i*.68,.03,-1.1+j*.68,{g:1});
for(const[x,z]of[[11,.9],[-13,5.7]]){b.add(box(4.2,.05,2.6,.05),'#2b62d8',x,.03,z,{g:1});for(let k=0;k<3;k++)for(const s of[-1,1])b.add(box(1.25,.04,.34,.03),['#ffd23d','#ffb01f','#ff8a1f'][k],x-1.15+k*1.15,.07,z+s*.42,{ry:s*.72,g:1})}
for(let i=0;i<P/.8;i++)for(let r=0;r<2;r++)b.add(E.tor(.27,.13,6.283,14),[['#e0242c','#ffffff'],['#ffffff','#2b2b36']][r][(i/2|0)%2],-P/2+.4+i*.8,.13+r*.25,-2.75,{rx:Math.PI/2});
for(let i=0;i<60;i++){const x=(rnd()-.5)*(P-1),z=9.6+rnd()*11;b.add(E.cyl(0,.07,.5,4),i%2?'#5fae3c':'#9ad65c',x,.2,z,{rz:(rnd()-.5)*.8})}
/* kotak kejutan */
for(let i=0;i<3;i++){const x=-6.4,z=.2+i*2.9;b.add(box(1.05,1.05,1.05,.16),['#ffcf2e','#ff6f9c','#48c0ff'][i],x,1.1,z,{ry:.6,rx:.2,g:1.05});b.add(box(1.1,.22,1.1,.05),'#ffffff',x,1.1,z,{ry:.6,rx:.2,g:1})}
g.add(b.mesh?b.mesh():new THREE.Mesh(b.geo(),VC));
for(const[x,k]of[[-11.4,0],[7.6,1]]){put('stand'+k,x,-5.6);for(let r=0;r<4;r++)for(let i=0;i<13;i++)if((i*7+r*3)%6)put('fan'+(i*5+r*3)%6,x-6.3+i*1.05,-5.4-r*1.5,(rnd()-.5)*.5,1.15,.8+r*.7)}
for(let i=0;i<11;i++){const x=-19+i*3.8;put('fan'+(i*5+2)%6,x+rnd(),-3.9,(rnd()-.5)*.6,1.1)}
for(const[x,z,s]of[[-2.2,-9,1],[17.4,-9,.95],[-19,-13,1.05]]){put('kelapaB',x,z,x,s);put('kelapaD',x,z,x,s)}
[-19.2,-3.3,-.6,15.6,18].forEach((x,i)=>put('umbul'+i%4,x,-3.5));put('kerupuk',17,-5.8,0,1);
K.strip('bg',g,P,-4.6,13.1873,EL,874);
const v=location.hash||0;for(let i=0;i<10;i++){const sc=new THREE.Group(),V=KR.makeKart(sc,i,true,0);await V.ready;const q=V.root;q.rotation.y=1.12;V.fl.forEach(f=>f.visible=true);V.bub.visible=false;
 K.frames('v'+i,q,4,k=>{U.uT.value=1+k*.13;V.pose('go',1+k*.3,.03,0);V.wheels.forEach(w=>w.sp.rotation.x=k*.42);V.fl.forEach(f=>f.scale.set(1.2,1.2,1.0+(k%2)*.45))},[5.2,5,5.6,6.4,7.2,5.8,5.2,4.6,5.4,5.6][i],[1.35,1.2,1.4,1.75,1.95,1.6,1.35,1.15,1.45,1.55][i],.36,440,-.42)}
return JSON.stringify(K.O)
