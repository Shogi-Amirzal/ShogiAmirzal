// Bentuk tiap jenis ikan (menghadap +x) dan sampah pancingan. userData.ek = ekor yang bisa dikibaskan.
import {THREE,Bd,box,cyl,sph,tor,lump,TAU} from './lib.js';
// l panjang, h tinggi, w tebal, c punggung, p perut, f sirip, e bentuk ekor, k kumis, g garis tegak, b bintik, t belang, z ukuran
const J={
 'Mas':{l:.36,h:.17,w:.10,c:'#d98a2e',p:'#ffe2a0',f:'#c9662a',e:'kipas',k:1,sisik:'#f0b04a'},
 'Nila':{l:.34,h:.20,w:.09,c:'#7f8c96',p:'#e6ecee',f:'#c9707a',e:'kipas',g:['#59656f',5]},
 'Lele':{l:.46,h:.11,w:.12,c:'#3f4650',p:'#c9ced4',f:'#2f353d',e:'bulat',k:4,panjang:1,pipih:1},
 'Gurame':{l:.36,h:.25,w:.10,c:'#a08a5c',p:'#f0e2b8',f:'#8a6f42',e:'bulat',g:['#84704a',4],benang:1,z:1.2},
 'Bawal':{l:.33,h:.27,w:.08,c:'#8a98a6',p:'#e8523f',f:'#5d6975',e:'garpu',z:1.05},
 'Patin':{l:.46,h:.15,w:.10,c:'#6f8fa8',p:'#f2f6f8',f:'#54708f',e:'garpu',k:2,z:1.15},
 'Belida':{l:.44,h:.20,w:.06,c:'#8f8aa0',p:'#e9e6f0',f:'#6f6a84',e:'runcing',b:['#2f2b3a',5],punuk:1,z:1.3},
 'Kembung':{l:.33,h:.13,w:.08,c:'#3f8f9a',p:'#f0f6f4',f:'#e0c25a',e:'garpu',b:['#1f5560',4],z:.95},
 'Tongkol':{l:.40,h:.15,w:.12,c:'#2f4a78',p:'#dfe8ee',f:'#24385a',e:'sabit',g:['#1c2e50',5,.5],z:1.1},
 'Kakap':{l:.40,h:.19,w:.10,c:'#a9a08a',p:'#fbf6ea',f:'#8a7a4a',e:'bulat',sisik:'#c9c0a6',z:1.2},
 'Tuna':{l:.46,h:.19,w:.15,c:'#1f3f7a',p:'#e8eef2',f:'#ffd23a',e:'sabit',duri:'#ffd23a',z:1.45},
 'Mas Koki':{l:.24,h:.21,w:.17,c:'#ff7a2a',p:'#ffd9a0',f:'#ffb04a',e:'selendang',mata:1.7},
 'Koi':{l:.42,h:.15,w:.11,c:'#fffaf2',p:'#ffffff',f:'#fff0e0',e:'kipas',k:2,t:['#f0452e','#f0452e','#2a2a30'],z:1.15},
 'Kerapu':{l:.38,h:.20,w:.13,c:'#8a5a3a',p:'#e0bd90',f:'#6f4429',e:'bulat',b:['#e8542f',9],mulut:1},
 'Kakap Merah':{l:.39,h:.20,w:.10,c:'#e0402f',p:'#ffc9b8',f:'#b82a22',e:'garpu',sisik:'#ff6f5a',z:1.1},
 'Ikan Kakatua':{l:.38,h:.20,w:.11,c:'#1fb0a4',p:'#7fe0c0',f:'#ff6fa8',e:'kipas',paruh:'#ffe9a0',t:['#ff8fc0','#ffd34f'],z:1.1},
 'Marlin':{l:.52,h:.16,w:.11,c:'#1f4f9a',p:'#e8f2fa',f:'#163a78',e:'sabit',moncong:1,layar:1,g:['#3f8fd0',6,.6],z:1.5},
 'Si Kumis Tua':{l:.50,h:.15,w:.16,c:'#3d4650',p:'#d9c38f',f:'#2a3038',e:'bulat',k:6,panjang:1,pipih:1,lumut:1,z:1.7},
 'Belida Pelangi':{l:.46,h:.22,w:.07,c:'#7b5fd0',p:'#ffd9f2',f:'#4fc0e0',e:'runcing',b:['#ffe27a',6],punuk:1,t:['#4fc0e0','#ff8fc0','#8fe08a'],z:1.6},
 'Kakap Raja':{l:.42,h:.23,w:.13,c:'#e0402f',p:'#ffd34f',f:'#ffb02a',e:'garpu',sisik:'#ff6f4a',mahkota:1,z:1.6},
 'Koi Naga':{l:.46,h:.16,w:.12,c:'#ff8a1f',p:'#fffaf0',f:'#ffd34f',e:'selendang',k:4,t:['#fffaf0','#e0301f'],duri:'#ffd34f',tanduk:1,z:1.6},
 'Marlin Badai':{l:.54,h:.18,w:.13,c:'#1f3f8a',p:'#cfe8ff',f:'#7fd0ff',e:'sabit',moncong:1,layar:1,g:['#7fd0ff',7,.6],z:2.0}
};
export const punya=n=>!!J[n];
const PUTIH='#ffffff',HTM='#1c1c22';
export function ikan(n){const s=J[n]||J.Mas,g=new THREE.Group(),b=new Bd(.4).bare(),{l,h,w}=s,A=new THREE.Color(s.c),P=new THREE.Color(s.p);
 // badan: punggung gelap, perut terang; meruncing ke ekor
 b.add(sph(1,22),s.c,0,0,0,{s:[l,h,w],cf:p=>p.y<-.18?P:A,g:1});
 b.add(sph(1,14),s.c,-l*.62,s.punuk?-h*.05:0,0,{s:[l*.48,h*(s.punuk?.42:.52),w*.6],cf:p=>p.y<-.18?P:A,g:1});
 if(s.punuk)b.add(sph(1,14),s.c,l*.02,h*.45,0,{s:[l*.45,h*.72,w*.8],g:1});
 if(s.pipih)b.add(sph(1,14),s.c,l*.68,-h*.05,0,{s:[l*.38,h*.72,w*1.12],cf:p=>p.y<-.25?P:A,g:1});
 const di=x=>Math.sqrt(Math.max(0,1-(x/l)*(x/l)));
 for(const z of[-1,1]){const m=s.mata||1;
  b.add(sph(.034*m,10),PUTIH,l*.66,h*.20,z*w*di(l*.66)*.86).add(sph(.022*m,8),HTM,l*.69,h*.20,z*(w*di(l*.66)*.86+.017*m));
  b.add(tor(h*.42,.008,Math.PI*.9,10),s.f,l*.42,-h*.04,z*w*di(l*.42)*.93,{rz:-Math.PI*.45});
  b.add(sph(1,8),s.f,l*.12,-h*.30,z*w*1.02,{s:[l*.26,h*.22,.014],rz:.5,ry:z*.35});
  if(s.g)for(let i=0;i<s.g[1];i++){const x=-l*.52+i*l*.92/(s.g[1]-1),k=di(x),t=s.g[2]||.85;b.add(box(.020,h*1.5*k*t,.012,.004),s.g[0],x,s.g[2]?h*.32*k:h*.06,z*w*k*(s.g[2]?.88:.97),{rx:z*(s.g[2]?-.35:0)})}
  if(s.b)for(let i=0;i<s.b[1];i++){const baris=s.b[1]<7,x=baris?-l*.45+i*l*.9/(s.b[1]-1):l*(-.55+((i*.618)%1)*1.0),y=baris?-h*(s.punuk?.12:-.28):h*(-.35+((i*.37)%1)*.85),k=di(x)*Math.sqrt(Math.max(0,1-(y/h)*(y/h)));b.add(cyl(.024,.024,.012,10),s.b[0],x,y,z*w*k*.99,{rx:Math.PI/2})}
  if(s.sisik)for(let i=0;i<9;i++){const x=-l*.45+(i%3)*l*.26+((i/3|0)&1)*l*.12,y=h*(-.12+(i/3|0)*.28),k=di(x)*Math.sqrt(Math.max(0,1-(y/h)*(y/h)));b.add(tor(.032,.006,Math.PI,8),s.sisik,x,y,z*w*k*.99,{rz:Math.PI/2})}
  if(s.t)s.t.forEach((c,i)=>{const x=l*(.30-i*.42),y=h*(i&1?.05:.28),k=di(x)*Math.sqrt(Math.max(0,1-(y/h)*(y/h)));b.add(sph(1,10),c,x,y,z*w*k*.90,{s:[l*.19,h*.34,.022],rz:i*.7})});
  if(s.k)for(let i=0;i<Math.ceil(s.k/2);i++)b.add(cyl(.004,.009,.17+.05*(s.k>3?1:0)+(s.lumut?.08:0),5),s.f,l*.98+.02*i,-h*(.34+.28*i),z*(.045+.03*i),{rz:.95+.35*i,rx:z*.55});
  if(s.benang)b.add(cyl(.004,.006,.30,5),s.f,l*.12,-h*1.12,z*.03,{rz:-.55});
 }
 // sirip punggung dan perut
 if(s.layar)for(let i=0;i<7;i++)b.add(box(.075,.26-.024*i,.012,.004),i&1?s.f:s.c,l*(.38-i*.15),h*.85*di(l*(.38-i*.15))+.10-.010*i,0,{rz:.18});
 else if(s.panjang)b.add(box(l*1.25,h*.42,.014,.005),s.f,-l*.12,h*1.02,0).add(box(l*.8,h*.40,.014,.005),s.f,-l*.34,-h*.82,0);
 else if(s.punuk)b.add(box(l*1.3,h*.34,.014,.005),s.f,-l*.28,-h*.80,0,{rz:-.14}).add(sph(1,8),s.f,-l*.10,h*1.1,0,{s:[l*.14,h*.32,.012],rz:.4});
 else{for(let i=0;i<4;i++)b.add(box(.075,h*(.62-.09*i),.014,.005),s.f,l*(.24-i*.19),h*(.98-.06*i)*di(l*(.24-i*.19)),0,{rz:.32});b.add(sph(1,8),s.f,-l*.40,-h*.86,0,{s:[l*.17,h*.28,.012],rz:.5})}
 if(s.duri)for(let i=0;i<4;i++)for(const y of[1,-1])b.add(cyl(0,.016,.05,5),s.duri,-l*(.52+i*.12),y*h*(.56-.09*i),0,{rz:y>0?.5:Math.PI-.5});
 if(s.moncong)b.add(cyl(.003,.024,.36,7),s.f,l+.14,h*.02,0,{rz:-Math.PI/2});
 if(s.paruh)b.add(sph(1,8),s.paruh,l*.97,-.004,0,{s:[.034,.045,.040]});
 if(s.mulut)b.add(sph(1,10),s.f,l*.93,-h*.12,0,{s:[.05,.042,w*.55]}).add(sph(1,8),s.p,l*.92,-h*.30,0,{s:[.055,.026,w*.5]});
 if(s.mahkota)for(let i=-1;i<2;i++)b.add(cyl(0,.026,.10-.02*Math.abs(i),6),'#ffd34f',l*.50+i*.05,h*.92-.02*i,0,{rz:-.35});
 if(s.tanduk)for(const z of[-1,1])b.add(cyl(.004,.014,.14,6),'#ffe9a0',l*.55,h*.95,z*.045,{rz:.75,rx:z*.3});
 if(s.lumut)for(let i=0;i<4;i++)b.add(lump(1,1,.25,i),'#6f8a45',l*(.2-i*.22),h*.86,(i&1?.4:-.3)*w,{s:[.045,.022,.040]});
 g.add(b.mesh());
 // ekor terpisah supaya bisa mengibas
 const t=new THREE.Group(),q=new Bd(.4).bare(),E=(x,y,sx,sy,rz)=>q.add(sph(1,10),s.f,x,y,0,{s:[sx,sy,.014],rz});t.position.x=-l*1.0;
 if(s.e==='kipas'){E(-.09,.05,.12,.055,-.5);E(-.09,-.05,.12,.055,.5);E(-.07,0,.09,.06,0)}else if(s.e==='bulat')E(-.08,0,.11,h*.62,0);
 else if(s.e==='garpu'){E(-.10,.08,.15,.036,-.72);E(-.10,-.08,.15,.036,.72)}else if(s.e==='sabit'){E(-.06,.12,.17,.026,-1.12);E(-.06,-.12,.17,.026,1.12);q.add(box(.10,.03,.03,.008),s.c,.01,0,0)}
 else if(s.e==='runcing')E(-.06,-.01,.13,.035,.05);else{for(const[y,r]of[[.09,-.35],[0,0],[-.10,.45]]){E(-.17,y,.20,.052,r)}}
 t.add(q.mesh());g.add(t);g.userData.ek=t;g.scale.setScalar(s.z||1);return g}
export function sampah(n){const g=new THREE.Group(),b=new Bd(.5).bare();
 if(/Sepatu/.test(n))b.add(box(.44,.10,.18,.05),'#3a2a20',.04,-.12,0).add(box(.42,.13,.17,.06),'#8a5a38',.04,-.03,0).add(box(.19,.30,.17,.05),'#8a5a38',-.09,.12,0).add(cyl(.075,.075,.02,12),'#4a2f1e',-.09,.27,0).add(box(.10,.02,.13,.006),'#f0e2c0',.06,.045,0,{rz:-.2}).add(box(.10,.02,.13,.006),'#f0e2c0',.01,.10,0,{rz:-.6}).add(sph(.045,8),'#6f8a45',.18,.05,.06);
 else if(/Kaleng/.test(n)){b.add(cyl(.12,.12,.30,16),'#b5663a',0,0,0);for(const y of[-.14,0,.14])b.add(tor(.122,.010,TAU,18),'#8f9aa2',0,y,0,{rx:Math.PI/2});b.add(cyl(.115,.115,.012,16),'#c3cad2',-.06,.23,0,{rz:1.0}).add(box(.13,.14,.02,.006),'#d8a06a',.0,-.01,.112)}
 else for(let i=0;i<7;i++)b.add(sph(1,8),['#3f7a45','#5f9a4a','#2f6540'][i%3],Math.sin(i*1.9)*.10,-.06-.03*(i%3),Math.cos(i*2.3)*.07,{s:[.035,.26-.02*i,.02],rz:Math.sin(i*2.7)*.6});
 g.add(b.mesh());return g}
