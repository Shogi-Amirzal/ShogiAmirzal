const z=__E.z,{THREE,city,scene,R}=z(`({THREE,city,scene,R})`);z(`WINM.emissiveIntensity=2.6;WINM.color.set('#e8b860')`);R.toneMappingExposure=1.25;
const sun=new THREE.DirectionalLight('#aebcff',2.7),hemi=new THREE.HemisphereLight('#8f9fe8','#5a3f58',2.0);const K=K9(THREE,{R,sun,hemi,sunDir:new THREE.Vector3(-7,11,9)});
scene.remove(city);city.updateMatrixWorld(true);
const g=new THREE.Group(),P=24,v=new THREE.Vector3();
/* ambil potongan kota: semua segitiga di dalam kotak x0..x1, z0..z1 */
function ambil(x0,x1,z0,z1,X,Z){const q=new THREE.Group();city.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.visible||m.isSprite||(m.material&&m.material.transparent&&m.material.opacity<.5))return;const G=m.geometry,p=G.attributes.position,ix=G.index,n=ix?ix.count:p.count,L=[];const c=[];
 for(let i=0;i<n;i+=3){let ok=true;for(let j=0;j<3;j++){const k=ix?ix.getX(i+j):i+j;v.fromBufferAttribute(p,k).applyMatrix4(m.matrixWorld);if(v.x<x0||v.x>x1||v.z<z0||v.z>z1||v.y>9||v.y<-.5){ok=false;break}c[j]=k}if(ok)L.push(c[0],c[1],c[2])}
 if(!L.length)return;const N=new THREE.BufferGeometry();for(const a in G.attributes){const s=G.attributes[a],d=new s.array.constructor(L.length*s.itemSize),nn=s.itemSize;for(let i=0;i<L.length;i++)for(let t=0;t<nn;t++)d[i*nn+t]=s.isInterleavedBufferAttribute?s.getComponent(L[i],t):s.array[L[i]*nn+t];N.setAttribute(a,new THREE.BufferAttribute(d,nn,s.normalized))}
 const o=new THREE.Mesh(N,m.material);o.matrixAutoUpdate=false;o.matrix.copy(m.matrixWorld);q.add(o)});q.position.set(X-(x0+x1)/2,0,Z-z1);const w=new THREE.Group();w.add(q);g.add(w);return w}
const LM=c=>new THREE.MeshLambertMaterial({color:c}),kt=(c,w,h,d,x,y,zz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w===P?P+2:w,h,d),LM(c));o.position.set(x,y,zz);g.add(o)};
kt('#3f5a34',P,.4,6.5,0,-.2,-5.4);kt('#8b8694',P,.4,1.5,0,-.14,-1.5);kt('#4a4a58',P,.4,5,0,-.2,1.75);kt('#8b8694',P,.4,1.0,0,-.14,4.75);kt('#3f5a34',P,.4,16,0,-.2,13.25);
for(let i=0;i<8;i++)kt('#e8d9a0',1.4,.03,.13,-P/2+1.5+i*3,.01,1.9);for(let i=0;i<P/1.5;i++)for(const zz of[-.72,4.22])kt(i%2?'#a8a2b0':'#7a7486',1.44,.12,.1,-P/2+.75+i*1.5,.04,zz);
ambil(34.4,42.6,31,37.4,-7,-2.3);ambil(8.4,15.6,3.2,9,1.6,-2.6);ambil(33.2,42.8,-15,-5.4,8.4,-2.2);
/* pohon dari hutan pinggir kota, lampu jalan, mobil rongsok */
[[-11.6,-4.4],[-2.6,-4.6],[5.0,-6.4]].forEach(([x,zz],i)=>ambil(...[[25.2,27.2],[30.2,32.2],[12,14.2]][i],36.8,42,x,zz));
const c=z('car')(0,0,0,'#c23a2e');city.remove(c);c.position.set(-2.4,0,-1.35);g.add(c);
for(const x of[-10.6,-.9,5.3]){kt('#2c2a36',.12,3.4,.12,x,1.7,-1.0);kt('#2c2a36',.7,.09,.09,x+.3,3.4,-1.0);const l=new THREE.Mesh(new THREE.BoxGeometry(.34,.12,.2),new THREE.MeshBasicMaterial({color:'#ffe9a8',toneMapped:false}));l.position.set(x+.58,3.33,-1.0);g.add(l);const p=new THREE.PointLight('#ffc56a',16,6.5,1.6);p.position.set(x+.58,3.0,-.4);g.add(p)}
K.strip('bg',g,P,-2.7,8.23,.28,874);
const T=Math.PI*2,N=8,an=z('animChar'),H=['benzi','bara','ayah','mama'];
for(const k of H){const q=z('charMesh')(k,0);q.g.traverse(m=>{if(m.material&&m.material.depthFunc===THREE.GreaterDepth)m.visible=false});let a=0;const st=()=>{for(let i=0;i<4;i++){a+=T/N/4;an(q,.92,1,a,.02,{run:1})}};for(let i=0;i<24;i++)st();a=0;const s=z(`CHARS`)[k].sc||.85;q.g.scale.setScalar(s*1.1);K.frames('o-'+k,q.g,N,st,2.0,.82,.22,300)}
for(const[k,id,e]of[['n',0,1],['n',5,1],['r',2,1],['f',1,1.1],['n',10,1]]){const q=z('zRig')(k,id);let a=0;const st=()=>{for(let i=0;i<4;i++){a+=T/N/4;an(q,.92,1,a,.03,{zom:1})}};for(let i=0;i<24;i++)st();q.tt=1;K.frames('z-'+k+id,q.g,N,st,2.1,.86,.22,300)}
return JSON.stringify(K.O)
