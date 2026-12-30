// Garis angin tipis di sekitar kamera: makin kencang makin terlihat. Jalan di semua tingkat kualitas (tanpa pasca-proses)
import {THREE,LOWQ} from './engine.js';import {scene,level} from './gfx.js';
const N=LOWQ?34:54,P=new Float32Array(N*12),A=new Float32Array(N*12),I=[];
for(let i=0;i<N;i++){const h=n=>{const x=Math.sin((i+1)*n)*43758.5453;return x-Math.floor(x)},a=h(12.9)*Math.PI*2,r=3.2+h(78.2)*4.6,z=h(37.7);
 for(let j=0;j<4;j++){P.set([Math.cos(a),Math.sin(a),r],(i*4+j)*3);A.set([j%2?1:-1,j>1?1:0,z],(i*4+j)*3)}I.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('a',new THREE.BufferAttribute(A,3));g.setIndex(I);
const u={j:{value:0},k:{value:0},l:{value:0}};
const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:u,vertexShader:`attribute vec3 a;uniform float j,l;varying float w;varying float s;void main(){float z=fract(a.z+j/46.)*46.-44.;float e=z-a.y*l;vec2 t=vec2(-position.y,position.x);vec3 p=vec3(position.xy*position.z*vec2(1.25,1.)+t*a.x*.032,e);w=smoothstep(-44.,-30.,z)*smoothstep(1.,-5.,z)*(1.-a.y*.7);s=a.x;/* bagian bawah layar dibiarkan bersih supaya jalan tetap terbaca */w*=smoothstep(-.75,-.1,position.y);gl_Position=projectionMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float k;varying float w,s;void main(){gl_FragColor=vec4(1.,.985,.95,w*k*(1.-s*s));}'});
const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.renderOrder=9;M.visible=false;scene.add(M);
/* v: laju, t: batas laju, bo: sedang turbo */
let kk=0;export function angin(v,t,bo,dt){const w=Math.min(1,Math.max(0,(v/t-.74)/.26))*.42+(bo&&level<2?.36:0);kk+=(w-kk)*(1-Math.exp(-dt*5));u.k.value=kk;u.j.value=(u.j.value+v*1.35*dt)%46;u.l.value=1.2+v*.075;M.visible=kk>.015}
