// Karakter bersendi dengan pegas: tiap pose dituju secara halus, ada ancang-ancang dan sisa gerak
import * as ALT from './alat.js';
import {THREE,LOWQ,TAU,Bd,VC,VD,box,cyl,sph,cap,tor,lathe,lump,clamp,lerp,sst} from './lib.js';
import {U} from './lib.js';
import {mkChar,blink,face,riang} from './balok.js';
const G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const sm=(b,p,sh=true)=>{const m=b.mesh(VC,sh);p.add(m);return m};
// saluran: 0 pinggulY 1 condongX 2 miringZ 3-5 badan xyz 6-8 kepala xyz 9 kiriX 10 kiriZ 11 sikuK 12 kananX 13 kananZ 14 sikuN 15 pahaK 16 lututK 17 pahaN 18 lututN 19 kembang
const Z=()=>new Float32Array(20);
// ketukan lagu malam, diisi dari permainan; null = pakai jam badan sendiri
export const IRAMA={b:null};
export const POSE={
 luncur(p,k){const s=Math.sin(k.t*9);p[0]=-.46;p[1]=-.3;p[15]=-1.45;p[17]=-1.45;p[16]=.12;p[18]=.12;p[10]=.0;p[9]=-2.5+s*.12;p[12]=-2.5-s*.12;p[10]=-.4;p[13]=.4;p[11]=-.2;p[14]=-.2;p[6]=.12;p[2]=s*.03},
 lambung(p,k){const s=Math.sin(k.t*8);p[9]=-2.4+s*.25;p[12]=-2.4-s*.25;p[10]=-.75;p[13]=.75;p[11]=-.2;p[14]=-.2;p[15]=-.75;p[17]=-.25;p[16]=1.25;p[18]=.75;p[6]=-.15;p[1]=.05},
 titian(p,k){POSE.walk(p,k);const s=Math.sin(k.ph||0);p[9]=-.1;p[12]=-.1;p[10]=-1.35-s*.2;p[13]=1.35-s*.2;p[11]=-.15;p[14]=-.15;p[2]=s*.09;p[6]=.1},
 snm0(p,k){const s=Math.sin(k.t*5.4);p[0]=.02+s*.03;p[9]=-2.95;p[12]=-2.95;p[10]=.18+s*.08;p[13]=-.18-s*.08;p[11]=-.1;p[14]=-.1;p[6]=-.3;p[19]=.04+s*.03},
 snm1(p,k){const s=Math.sin(k.t*5.4);p[2]=.3+s*.07;p[5]=.14;p[9]=-.1;p[10]=-.95;p[11]=-1.4;p[12]=-2.75;p[13]=.62;p[14]=-.35;p[15]=-.05;p[17]=.05;p[8]=.18},
 snm2(p,k){const s=.5+.5*Math.sin(k.t*5.4);p[0]=-.16-s*.2;p[1]=.22;p[15]=-.8-s*.7;p[17]=-.8-s*.7;p[16]=1+s*.8;p[18]=1+s*.8;p[9]=-1.5;p[12]=-1.5;p[11]=-.05;p[14]=-.05;p[6]=-.15},
 snm3(p,k){const j=Math.abs(Math.sin(k.t*5.4));p[0]=j*.24-.04;p[9]=-.1;p[12]=-.1;p[10]=-1.3-j*.9;p[13]=1.3+j*.9;p[11]=-.1;p[14]=-.1;p[15]=-.4*j;p[17]=.4*j;p[16]=.3*j;p[18]=.3*j},
 sapu(p,k){const s=Math.sin(k.t*4.6);p[1]=.16;p[4]=s*.22;p[2]=s*.02;p[12]=-.95;p[13]=-.3+s*.12;p[14]=-.5;p[9]=-1.2;p[10]=.35+s*.12;p[11]=-.6;p[15]=-.3+s*.08;p[17]=.18+s*.08;p[16]=.3;p[18]=.2;p[6]=.2},
 makan(p,k){POSE.sitg(p,k);const s=Math.max(0,Math.sin(k.t*1.1+k.ph0*3));p[12]=-.75-s*1.05;p[13]=-.15;p[14]=-.9-s*1;p[9]=-.45;p[10]=.05;p[11]=-.7;p[6]=.1-s*.12},
 layang(p,k){POSE.idle(p,k);const s=Math.sin(k.t*2.3);p[1]=-.1+s*.03;p[6]=-.42;p[7]=s*.12;p[12]=-2.05+Math.sin(k.t*5)*.09;p[13]=.1;p[14]=-.45;p[9]=-1.75-Math.sin(k.t*5)*.12;p[10]=.22;p[11]=-.7;p[15]=-.16;p[17]=.14},
 umpet(p,k){const t=k.t;p[0]=-.31+Math.sin(t*7)*.006;p[1]=.36;p[15]=-1.75;p[17]=-1.75;p[16]=2.1;p[18]=2.1;p[9]=-1.7;p[12]=-1.7;p[10]=.42;p[13]=-.42;p[11]=-1.55;p[14]=-1.55;p[6]=-.05;p[7]=Math.sin(t*.9)*.5},
 tutup(p,k){p[1]=.2;p[6]=.42;p[9]=-1.95;p[12]=-1.95;p[10]=.42;p[13]=-.42;p[11]=-1.35;p[14]=-1.35;p[5]=Math.sin(k.t*2)*.05},
 joget(p,k){const b=IRAMA.b??k.t*1.75,a=b*Math.PI,s=Math.sin(a),c=Math.abs(Math.cos(a)),m=((b/8|0)+(k.ph0*3|0))%4;p[0]=-.09+c*.07;p[2]=s*.13;p[5]=-s*.16;p[4]=s*.22;p[15]=-.35-s*.28;p[17]=-.35+s*.28;p[16]=.6+s*.35;p[18]=.6-s*.35;p[6]=-.08+c*.1;p[19]=(c-.5)*.05;
  if(m===0){p[9]=-2.6-s*.3;p[12]=-2.6+s*.3;p[10]=-.3;p[13]=.3;p[11]=-.5;p[14]=-.5}else if(m===1){p[9]=-1.3-s*.9;p[12]=-1.3+s*.9;p[11]=-1.2;p[14]=-1.2}else if(m===2){p[9]=-.15;p[10]=-1.5-s*.35;p[12]=-.15;p[13]=1.5-s*.35;p[11]=-.35;p[14]=-.35}else{p[12]=-2.7;p[13]=.35+s*.3;p[14]=-.2;p[9]=.15;p[10]=-.75;p[11]=-1.5}},
 gitar(p,k){const b=(IRAMA.b??k.t*1.75)*Math.PI;p[0]=-.05;p[2]=Math.sin(b/2)*.05;p[12]=-.75;p[13]=-.62;p[14]=-1.15+Math.sin(b*2)*.28;p[9]=-.95;p[10]=.02;p[11]=-1.05+Math.sin(b/4)*.12;p[6]=.16+Math.abs(Math.sin(b))*.1;p[7]=Math.sin(b/8)*.3;p[15]=-.12;p[17]=.1+Math.max(0,Math.sin(b))*.1;p[18]=.15},
 gendang(p,k){const b=(IRAMA.b??k.t*1.75)*Math.PI*2,s=Math.sin(b);p[0]=-.13;p[1]=.2;p[15]=-.6;p[17]=-.6;p[16]=.75;p[18]=.75;p[9]=-.95-Math.max(0,s)*.75;p[12]=-.95-Math.max(0,-s)*.75;p[11]=-.5;p[14]=-.5;p[10]=.12;p[13]=-.12;p[6]=-.12+Math.abs(s)*.1;p[7]=Math.sin(b/8)*.3},
 nyanyi(p,k){const b=(IRAMA.b??k.t*1.75)*Math.PI;p[2]=Math.sin(b/2)*.08;p[5]=-p[2];p[12]=-1.55;p[13]=-.32;p[14]=-1.62;p[9]=-.7+Math.sin(b/4)*.8;p[10]=-.55;p[11]=-.3;p[6]=-.22+Math.sin(b/2)*.08;p[7]=Math.sin(b/8)*.25;p[15]=-.08;p[17]=.08;p[19]=Math.abs(Math.sin(b))*.02},
 panjat(p,k){const s=Math.sin(k.t*7);p[9]=-2.45+s*.45;p[12]=-2.45-s*.45;p[10]=.12;p[13]=-.12;p[11]=-.5;p[14]=-.5;p[15]=-.85+s*.45;p[17]=-.85-s*.45;p[16]=1.15;p[18]=1.15;p[1]=.08;p[2]=s*.06;p[6]=-.35},
 angkut(p,k){POSE.gendong(p,k)},
 gendong(p,k){if(k.mvv)POSE.walk(p,k);else POSE.idle(p,k);p[9]=-2.7;p[12]=-2.7;p[10]=.1;p[13]=-.1;p[11]=-.5;p[14]=-.5;p[7]*=.3},
 renang(p,k){const s=Math.sin(k.t*(k.mvv?5.2:2.2)),g=k.mvv?1:.35;p[0]=-.78+Math.sin(k.t*2.2)*.03;p[1]=k.mvv?.95:.12;p[6]=k.mvv?-.8:-.15;p[9]=-1.5+s*.75*g;p[12]=-1.5+s*.75*g;p[10]=-.55-s*.45*g;p[13]=.55+s*.45*g;p[11]=-.5+s*.4*g;p[14]=-.5+s*.4*g;p[15]=.25+s*.35;p[17]=.25-s*.35;p[16]=.5;p[18]=.5},
 cuci(p,k){const s=Math.sin(k.t*11);p[1]=.5;p[0]=-.08;p[15]=-.6;p[17]=-.5;p[16]=.5;p[18]=.45;p[9]=-1.75+s*.18;p[12]=-1.75+s*.18;p[11]=-1.75;p[14]=-1.75;p[10]=.4;p[13]=-.4;p[6]=.25},
 // ---- ibadah ----
 tegak(p,k){p[3]=.02+Math.sin(k.t*1.6)*.01;p[9]=p[12]=.04;p[10]=-.08;p[13]=.08;p[11]=p[14]=-.12;p[6]=.16},
 qiyam(p,k){p[3]=.02+Math.sin(k.t*1.6)*.012;p[9]=-.34;p[12]=-.40;p[10]=.30;p[13]=-.30;p[11]=-1.30;p[14]=-1.36;p[6]=.24},
 takbir(p){p[9]=p[12]=-1.05;p[10]=-.42;p[13]=.42;p[11]=p[14]=-1.75;p[6]=.04},
 rukuk(p){p[0]=-.03;p[1]=1.25;p[9]=p[12]=-1.02;p[10]=.05;p[13]=-.05;p[11]=p[14]=-.12;p[6]=.05;p[15]=p[17]=-.05;p[16]=p[18]=.06},
 sujud(p){p[0]=-.27;p[1]=1.52;p[3]=.10;p[6]=.30;p[15]=p[17]=-.30;p[16]=p[18]=1.80;p[9]=p[12]=-2.05;p[10]=-.22;p[13]=.22;p[11]=p[14]=-1.15},
 simpuh(p,k){p[0]=-.40;p[3]=.04+Math.sin(k.t*1.6)*.012;p[15]=p[17]=-1.42;p[16]=p[18]=2.72;p[9]=p[12]=-.50;p[10]=.06;p[13]=-.06;p[11]=p[14]=-.42;p[6]=.20},
 salamR(p,k){POSE.simpuh(p,k);p[7]=-1.15;p[6]=.05},
 salamL(p,k){POSE.simpuh(p,k);p[7]=1.15;p[6]=.05},
 salaman(p,k){POSE.simpuh(p,k);p[3]=.16;p[12]=-1.12+Math.sin(k.t*7)*.07;p[13]=-.10;p[14]=-.25;p[6]=.02+Math.sin(k.t*3.2)*.06},
 dudukb(p,k){p[0]=-.42;p[3]=.05+Math.sin(k.t*1.7+k.ph0)*.012;p[15]=p[17]=-1.45;p[16]=p[18]=1.40;p[9]=p[12]=-.55;p[10]=.10;p[13]=-.10;p[11]=p[14]=-.55;p[7]=Math.sin(k.t*.4+k.ph0)*.16;p[6]=.02},
 berdoa(p,k){POSE.dudukb(p,k);p[3]=.14;p[6]=.42;p[7]=0;p[9]=p[12]=-.70;p[10]=.34;p[13]=-.34;p[11]=p[14]=-1.15},
 berdoa2(p,k){p[3]=.06+Math.sin(k.t*1.6)*.01;p[6]=.42;p[9]=p[12]=-.55;p[10]=.34;p[13]=-.34;p[11]=p[14]=-1.25},
 kidung(p,k){const s=Math.sin(k.t*1.5+k.ph0*.15);p[2]=s*.035;p[5]=-s*.05;p[8]=s*.05;p[9]=p[12]=-.62;p[10]=.24;p[13]=-.24;p[11]=p[14]=-.95;p[6]=-.08+Math.abs(Math.sin(k.t*2.4+k.ph0))*.09;p[19]=Math.sin(k.t*3)*.012},
 // ayunan: badan ikut miring dengan tali, kaki diayun; k.ay = sudut
 ayun(p,k){const a=k.ay||0,v=k.av||0;p[0]=-.42;p[1]=a*.9;p[3]=.05;p[15]=p[17]=-1.45+a*.9;p[16]=p[18]=.95-v*.75;p[9]=p[12]=-1.25;p[10]=-.22;p[13]=.22;p[11]=p[14]=-1.15;p[6]=-a*.35},
 salamS(p,k){p[3]=.14+Math.sin(k.t*1.7+k.ph0)*.03;p[12]=-1.05+Math.sin(k.t*6)*.07;p[13]=-.10;p[14]=-.35;p[9]=.05;p[10]=-.08;p[11]=-.2;p[6]=.06+Math.sin(k.t*2.6+k.ph0)*.07},
 bedug(p,k){const u=BDG.u;p[1]=.06;p[15]=.16;p[17]=-.16;p[4]=.30*(1-u);p[12]=-2.35+u*1.05;p[13]=.18-u*.20;p[14]=-.95+u*.75;p[9]=-.45;p[11]=-.5;p[10]=-.12;p[6]=-.04+u*.10},
 // berdua: bergandengan, berpelukan, dan berlutut melamar
 gandeng(p,k){p[3]=.03+Math.sin(k.t*1.7+k.ph0)*.012;p[9]=p[12]=-.78+Math.sin(k.t*1.3)*.03;p[10]=.16;p[13]=-.16;p[11]=p[14]=-.42;p[6]=-.03;p[5]=.05},
 peluk(p,k){p[3]=.10+Math.sin(k.t*1.6)*.015;p[2]=Math.sin(k.t*1.1)*.03;p[9]=-1.28;p[12]=-1.05;p[10]=.34;p[13]=-.34;p[11]=p[14]=-.72;p[6]=.10;p[5]=.18},
 lamar(p,k){p[0]=-.33;p[1]=-.03;p[3]=.03+Math.sin(k.t*1.8)*.012;p[15]=-1.45;p[16]=1.48;p[17]=.10;p[18]=1.52;p[12]=-1.22;p[13]=-.12;p[14]=-.30;p[9]=-.95;p[10]=.22;p[11]=-.75;p[6]=-.28},
 idle(p,k){const t=k.t;p[0]=Math.sin(t*2.1)*.008;p[3]=.02+Math.sin(t*2.1)*.018;p[2]=Math.sin(t*.55)*.02;p[5]=-p[2];const l=Math.sin(t*.37+k.ph0)*Math.sin(t*.83);p[7]=Math.abs(l)>.35?l*.85:0;p[6]=Math.sin(t*.61)*.06;p[9]=.06+Math.sin(t*2.1)*.03;p[12]=.06+Math.sin(t*2.1+.4)*.03;p[10]=-.14;p[13]=.14;p[11]=-.22;p[14]=-.22;p[19]=Math.sin(t*2.1)*.008},
 walk(p,k){const a=k.ph,s=Math.sin(a),c=Math.cos(a);const A=k.ayun||.62;p[15]=-s*A;p[17]=s*A;p[16]=.12+.95*Math.max(0,c);p[18]=.12+.95*Math.max(0,-c);p[0]=Math.abs(c)*.045-.025;p[1]=.07;p[2]=s*.04;p[4]=s*.16;p[7]=-s*.12;p[5]=-s*.03;p[9]=s*.62;p[12]=-s*.62;p[10]=-.12;p[13]=.12;p[11]=-.45-.2*s;p[14]=-.45+.2*s;p[6]=-.05},
 run(p,k){const a=k.ph,s=Math.sin(a),c=Math.cos(a);p[15]=-s*1.0-.15;p[17]=s*1.0-.15;p[16]=.25+1.35*Math.max(0,c);p[18]=.25+1.35*Math.max(0,-c);p[0]=Math.abs(c)*.14-.05;p[1]=.27;p[4]=s*.28;p[7]=-s*.22;p[6]=-.2;p[2]=s*.05;p[9]=s*1.05;p[12]=-s*1.05;p[10]=-.18;p[13]=.18;p[11]=-1.35;p[14]=-1.35;p[19]=(Math.abs(c)-.5)*.07},
 sit(p,k){const t=k.t;p[0]=-.42;p[3]=.1+Math.sin(t*1.9)*.02;p[15]=-1.45;p[17]=-1.45;p[16]=1.15+Math.sin(t*1.3)*.22;p[18]=1.15+Math.sin(t*1.3+2)*.22;p[9]=-.5;p[12]=-.5;p[11]=-.5;p[14]=-.5;p[10]=-.1;p[13]=.1;p[7]=Math.sin(t*.4+k.ph0)*.45;p[6]=.06},
 sitfish(p,k){POSE.sit(p,k);p[12]=-.85+Math.sin(k.t*.9)*.05;p[14]=-.4;p[13]=.3;p[9]=-.85;p[11]=-.95;p[10]=.3;p[6]=.2},
 lie(p,k){p[1]=-1.02;p[0]=-.16;p[15]=-.42;p[17]=-.52;p[16]=.1;p[18]=.35;p[9]=-2.9;p[12]=-2.9;p[11]=-1.7;p[14]=-1.7;p[10]=.55;p[13]=-.55;p[6]=.3+Math.sin(k.t*1.6)*.02;p[3]=-.0+Math.sin(k.t*1.6)*.02},
 squat(p,k){const t=k.t;p[0]=-.3;p[1]=.3;p[15]=-1.75;p[17]=-1.75;p[16]=2.1;p[18]=2.1;p[9]=-1.1+Math.sin(t*4)*.18;p[12]=-1.1-Math.sin(t*4)*.18;p[11]=-.5;p[14]=-.5;p[10]=.1;p[13]=-.1;p[6]=.15;p[7]=Math.sin(t*.7)*.3},
 sitg(p,k){const t=k.t;p[0]=-.47;p[1]=-.06;p[3]=.02+Math.sin(t*1.9)*.02;p[15]=-1.52;p[17]=-1.46;p[16]=.12;p[18]=.3;p[9]=.45;p[12]=.45;p[10]=-.35;p[13]=.35;p[11]=-.12;p[14]=-.12;p[7]=Math.sin(t*.4+k.ph0)*.4;p[6]=-.05},
 soak(p,k){const t=k.t;p[0]=-.3+Math.sin(t*1.5)*.02;p[9]=-.95;p[12]=-.95;p[10]=-.75;p[13]=.75;p[11]=-.25;p[14]=-.25;p[6]=-.18+Math.sin(t*.8)*.04;p[7]=Math.sin(t*.35)*.3;p[15]=-1.1;p[17]=-1.0;p[16]=.9;p[18]=.8},
 row(p,k){const s=Math.sin(k.t*2.4),c=Math.cos(k.t*2.4);p[0]=-.4;p[1]=.1+s*.22;p[15]=-1.45;p[17]=-1.45;p[16]=.7;p[18]=.7;p[9]=-1.15-s*.35;p[12]=-1.15-s*.35;p[11]=-.7+s*.5;p[14]=-.7+s*.5;p[10]=.1+c*.1;p[13]=-.1-c*.1},
 // menunggang: diam = duduk santai memegang kekang; jalan = condong ke depan, badan naik turun seirama langkah kuda (k.kp)
 ride(p,k){const m=k.mvv,f=k.kp??k.ph*1.2,s=m?Math.sin(f):0,c=m?Math.cos(f):0,n=Math.sin(k.t*1.8);p[0]=.03+(m?.03+.035*s:n*.006);p[1]=m?.27+.05*c:.04;p[3]=m?.05-.04*s:.04+n*.015;p[15]=m?-.62:-.42;p[17]=p[15];p[16]=m?.78+.06*s:.5;p[18]=p[16];p[9]=m?-1.12-.12*c:-.82;p[12]=p[9];p[11]=m?-.62+.10*c:-.80;p[14]=p[11];p[10]=.24;p[13]=-.24;p[6]=m?-.22-.04*c:-.02+n*.02;p[7]=m?0:Math.sin(k.t*.45)*.28;p[19]=m?s*.02:0},
 swim(p,k){const a=k.t*7;p[9]=-1.6-Math.sin(a)*1.5;p[12]=-1.6+Math.sin(a)*1.5;p[11]=-.3;p[14]=-.3;p[15]=Math.sin(a*2)*.35;p[17]=-Math.sin(a*2)*.35;p[16]=.2;p[18]=.2;p[6]=-.75;p[4]=Math.sin(a)*.25},
 talk(p,k){const t=k.t;POSE.idle(p,k);p[7]=Math.sin(t*1.1)*.1;p[6]=Math.sin(t*3.1)*.05;const a=.5+.5*Math.sin(t*1.7+k.ph0),b=.5+.5*Math.sin(t*1.3+2);p[12]=-.35-.65*a;p[14]=-1.0-.4*a+Math.sin(t*5)*.1;p[13]=.12;p[9]=-.2-.4*b;p[11]=-.7*b-.3},
 perah(p,k){const s=Math.sin(k.t*9);p[0]=-.36;p[1]=.16;p[3]=.12;p[15]=-1.35;p[17]=-1.35;p[16]=1.35;p[18]=1.35;p[9]=-1.15+s*.20;p[12]=-1.15-s*.20;p[11]=-.35-s*.25;p[14]=-.35+s*.25;p[10]=.16;p[13]=-.16;p[6]=.14;p[2]=s*.02},
 cukur(p,k){const s=Math.sin(k.at*3.4);p[0]=-.24;p[1]=.36;p[3]=.12;p[15]=-1.2;p[17]=-.9;p[16]=1.5;p[18]=1.3;p[12]=-1.15+Math.sin(k.t*16)*.05;p[13]=s*.55;p[14]=-.3;p[9]=-1.2;p[11]=-.35;p[10]=.15+s*.2;p[4]=s*.22;p[6]=.05},
 sikat(p,k){const s=Math.sin(k.at*5.2),c=Math.cos(k.at*5.2);p[1]=.16+c*.05;p[0]=-.05;p[15]=-.35;p[17]=.12;p[16]=.35;p[18]=.15;p[12]=-1.25+c*.12;p[13]=s*.62;p[14]=-.25;p[9]=-.95;p[11]=-.35;p[10]=.12;p[4]=s*.26;p[2]=s*.03;p[6]=.08},
 tuang(p,k){p[1]=.2;p[3]=.1;p[0]=-.06;p[12]=-1.35+Math.sin(k.t*13)*.06;p[14]=-.25;p[13]=-.22;p[9]=-1.3;p[11]=-.3;p[10]=.3;p[15]=-.4;p[17]=.12;p[16]=.4;p[18]=.15;p[6]=.2},
 tidur(p,k){const b=Math.sin(k.t*1.5);p[3]=b*.03;p[9]=.05;p[12]=.05;p[10]=-.2;p[13]=.2;p[11]=-.15;p[14]=-.15;p[7]=.12},
 masak(p,k){const t=k.t;POSE.idle(p,k);p[1]=.07;p[6]=.3;p[12]=-1.05+Math.sin(t*4.2)*.12;p[13]=.02+Math.cos(t*4.2)*.16;p[14]=-.75;p[9]=-.55;p[11]=-1.0;p[7]=Math.sin(t*.5)*.18},
 hips(p,k){POSE.idle(p,k);p[9]=.18;p[12]=.18;p[10]=-.72;p[13]=.72;p[11]=-1.55;p[14]=-1.55;p[1]=-.04},
 pick(p,k){p[0]=-.3;p[1]=.62;p[3]=.2;p[15]=-1.2;p[17]=-.85;p[16]=1.55;p[18]=1.35;p[9]=-1.05;p[12]=-1.05;p[11]=-.25;p[14]=-.25;p[10]=.25;p[13]=-.25;p[6]=-.15},
 sow(p,k){const s=Math.sin(k.at*9);p[1]=.22;p[0]=-.1;p[15]=-.5;p[17]=-.15;p[16]=.6;p[18]=.35;p[9]=-.8;p[11]=-1.2;p[10]=.35;p[12]=-.9+s*.45;p[14]=-.6;p[13]=.1+s*.3;p[6]=.2},
 tired(p,k){POSE.walk(p,k);p[1]=.34;p[6]=.22;p[9]*=.4;p[12]*=.4;p[11]=-.15;p[14]=-.15;p[15]*=.6;p[17]*=.6},
 wave(p,k){POSE.idle(p,k);p[12]=-2.75;p[13]=.35+Math.sin(k.t*11)*.3;p[14]=-.35;p[7]=0;p[5]=.06},
 cheer(p,k){const j=Math.max(0,Math.sin(k.t*7));p[0]=j*.3-.05;p[9]=-2.8;p[12]=-2.8;p[10]=-.4+Math.sin(k.t*14)*.14;p[13]=.4-Math.sin(k.t*14)*.14;p[11]=-.3;p[14]=-.3;p[15]=-.3*j;p[17]=-.3*j;p[16]=.7*j;p[18]=.7*j;p[6]=-.2;p[19]=j*.05-.02},
 ready(p,k){p[0]=-.14+Math.sin(k.t*3)*.015;p[1]=.24;p[15]=-.75;p[17]=-.75;p[16]=.95;p[18]=.95;p[9]=-.75;p[12]=-.75;p[11]=-.7;p[14]=-.7;p[10]=-.25;p[13]=.25;p[6]=-.28},
 bump(p,k){p[0]=-.05;p[1]=.1;p[15]=-.4;p[17]=-.4;p[16]=.5;p[18]=.5;p[9]=-1.65;p[12]=-1.65;p[10]=.42;p[13]=-.42;p[11]=-.05;p[14]=-.05;p[6]=-.35},
 set(p,k){p[0]=.05;p[9]=-2.85;p[12]=-2.85;p[10]=.1;p[13]=-.1;p[11]=-.5;p[14]=-.5;p[6]=-.5;p[1]=-.04},
 spike(p,k){p[1]=.28;p[4]=.4;p[12]=-1.1;p[14]=-.1;p[9]=.3;p[10]=-.4;p[11]=-.7;p[15]=.35;p[17]=.15;p[16]=.9;p[18]=.7;p[6]=-.1},
 wind(p,k){p[1]=-.16;p[4]=-.5;p[12]=-2.9;p[13]=.35;p[14]=-1.25;p[9]=-2.2;p[10]=-.25;p[11]=-.25;p[15]=.3;p[17]=.3;p[16]=1;p[18]=1;p[6]=-.4},
 castA(p,k){p[1]=-.1;p[3]=-.12;p[4]=-.55;p[12]=-2.55;p[13]=.35;p[14]=-1.3;p[9]=-1.9;p[11]=-1.4;p[10]=.35;p[15]=-.35;p[16]=.3;p[17]=.25;p[18]=.3;p[7]=.45;p[0]=-.05},
 castB(p,k){p[1]=.22;p[3]=.1;p[4]=.3;p[12]=-1.05;p[14]=-.08;p[13]=0;p[9]=-.9;p[11]=-.7;p[10]=.3;p[15]=-.55;p[16]=.45;p[17]=.35;p[18]=.15;p[0]=-.06},
 hold(p,k){const t=k.t;p[3]=.03+Math.sin(t*2)*.015;p[12]=-.75+Math.sin(t*1.3)*.04;p[14]=-.5;p[13]=.34;p[9]=-.95;p[11]=-.95;p[10]=.4;p[15]=-.18;p[17]=.12;p[16]=.12;p[18]=.08;p[6]=.12;p[7]=Math.sin(t*.5)*.1},
 reel(p,k){const t=k.t,s=Math.sin(t*17),b=Math.sin(t*3.2);p[1]=-.26+b*.1;p[3]=-.12;p[12]=-1.45+b*.18+s*.03;p[14]=-.75;p[13]=-.1;p[9]=-1.0+Math.cos(t*17)*.2;p[11]=-1.25+s*.25;p[10]=.45;p[15]=-.6;p[16]=.75;p[17]=.12;p[18]=.35;p[0]=-.1;p[6]=.1;p[2]=s*.02},
 show(p,k){const j=Math.exp(-(k.at||0)*3)*Math.abs(Math.sin((k.at||0)*9))*.35;p[0]=j;p[9]=-2.75;p[12]=-2.75;p[10]=.12;p[13]=-.12;p[11]=-.45;p[14]=-.45;p[6]=-.25;p[2]=Math.sin(k.t*5)*.04;p[15]=-.05;p[17]=.05},
 tepar(p,k){p[1]=0;p[2]=-1.5;p[9]=-.25;p[12]=-.1;p[10]=.25;p[13]=-.2;p[8]=.22;p[15]=-.15;p[17]=.1;p[16]=.25;p[18]=.35;p[19]=Math.sin(k.t*2)*.01;k.bl=.1},
 bopong(p,k){p[0]=Math.abs(Math.sin(k.t*5))*.03;const s=Math.sin(k.t*5);p[9]=-1.15;p[12]=-1.15;p[11]=-.55;p[14]=-.55;p[10]=-.12;p[13]=.12;p[1]=-.08;p[15]=s*.5;p[17]=-s*.5;p[16]=Math.max(0,-s)*.6;p[18]=Math.max(0,s)*.6},
 hoeA(p,k){p[1]=-.14;p[3]=-.1;p[12]=-2.75;p[14]=-.9;p[13]=-.2;p[9]=-2.6;p[11]=-1.0;p[10]=.45;p[15]=-.35;p[17]=.3;p[16]=.25;p[18]=.2;p[6]=-.15;p[0]=.02},
 hoeB(p,k){p[1]=.5;p[3]=.28;p[12]=-1.0;p[14]=-.12;p[13]=-.18;p[9]=-1.05;p[11]=-.3;p[10]=.42;p[15]=-.85;p[17]=.1;p[16]=.75;p[18]=.45;p[0]=-.13;p[6]=.0},
 pour(p,k){p[1]=.12;p[12]=-1.25+Math.sin(k.t*5)*.05;p[14]=-.35;p[13]=-.1;p[9]=-.9;p[11]=-1.0;p[10]=.4;p[15]=-.3;p[17]=.15;p[16]=.25;p[18]=.15;p[6]=.22;p[4]=Math.sin(k.t*2.5)*.18}};
export const BDG={u:0};const tg=Z();
// OVR: gerak tangan yang menumpang di atas pose apa pun (makan, minum). KDA.ph: langkah kuda yang ditunggangi pemain
export const OVR={};const SPL={ride:1.16,kepik:1.0};
export function anim(K,pose,dt,ry,o={}){K.ph0??=Math.random()*9;K.t+=dt;if(ry!=null){let d=((ry-K.ry+Math.PI)%TAU+TAU)%TAU-Math.PI;K.ry+=d*Math.min(1,dt*(o.turn||11))}tg.fill(0);POSE[pose](tg,K);if(K.ob){tg[12]=-1.45;tg[13]=-.12;tg[14]=-.62}if(K.ov)OVR[K.ov[0]](tg,K,K.ov[1]);const st=o.k||(pose==='castB'||pose==='hoeB'||pose==='spike'||pose==='bump'?620:pose==='walk'||pose==='run'||pose==='tired'?900:230),dm=2*Math.sqrt(st)*(pose==='walk'||pose==='run'?.95:.62),n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;const p=K.p,v=K.v;if(o.snap){p.set(tg);v.fill(0)}else for(let i=0;i<n;i++)for(let j=0;j<20;j++){v[j]+=((tg[j]-p[j])*st-v[j]*dm)*h;p[j]+=v[j]*h}
 K.R.rotation.y=K.ry;K.B.position.y=.6+p[0];K.B.rotation.set(p[1],0,p[2]);K.T.rotation.set(p[3],p[4],p[5]);K.H.rotation.set(p[6],p[7],p[8]);const e=1+p[19]-p[0]*.12;K.T.scale.set(2-e>0?1+(1-e)*.6:1,e,1+(1-e)*.6);
 K.a[0].rotation.set(p[9],0,p[10]);K.f[0].rotation.x=p[11];K.a[1].rotation.set(p[12],0,p[13]);K.f[1].rotation.x=p[14];
 // paha ikut dilawan condong pinggul supaya kaki tetap menapak
 const c=pose==='lie'||pose==='swim'||pose==='sitg'?0:p[1];{// menunggang: paha dibuka ke samping mengapit punggung kuda, betis menggantung lurus di luar pelana
  const q=K.sp=(K.sp||0)+((pose==='naik'?K.at>.6?1.2:K.at>.42?.45:0:SPL[pose]||0)-(K.sp||0))*(o.snap?1:Math.min(1,dt*12)),u=q/1.32;for(let i=0;i<2;i++){const w=i?1:-1,l=K.l[i];l.userData.x0??=l.position.x;l.position.x=l.userData.x0+w*.075*u;l.rotation.set(p[15+i*2]-c,0,w*(.03+q));K.k[i].rotation.set(Math.max(0,p[16+i*2]),0,-w*q)}}
 if(K.mk){const y=Math.max(.24,(.6+p[0])/.6);K.mk.rotation.x=-c;K.mk.scale.set(1+(1-y)*.18,y,1+(1-y)*1.05);K.mk.position.z=(1-y)*(p[15]<-.9?.14:0)}
 K.bl-=dt;const cl=o.eyes==='shut'?1:K.bl<.13?1:0;if(K.bl<0)K.bl=Math.random()<.2?.3:2+Math.random()*3.5;blink(K,cl)}
// ---- alat ----
export function mkRod(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.028,.034,.4,8),'#5b3a22',0,.05,0).add(cyl(.045,.045,.07,10),'#d9493c',.05,.12,0,{rz:Math.PI/2}).add(cyl(.012,.026,1.1,7),'#c98d4e',0,.75,0);const m=b.mesh();g.add(m);const tp=G(g,0,1.28,0),c=new Bd(.5).bare();c.add(cyl(.005,.012,.95,6),'#e9c48a',0,.47,0);tp.add(c.mesh());const tip=G(tp,0,.95,0);g.rotation.x=2.2;return{g,tp,tip}}
export function mkHoe(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.026,.03,1.35,8),'#b57d45',0,.42,0).add(box(.07,.09,.12,.02),'#7d838c',0,1.06,.05).add(box(.27,.035,.24,.012),'#aeb6c0',0,1.05,.2,{rx:.35});g.add(b.mesh());g.rotation.x=2.6;return{g}}
export function mkKapak(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.026,.032,1.05,8),'#b57d45',0,.34,0).add(box(.09,.17,.13,.02),'#7d838c',0,.80,.0).add(box(.05,.26,.22,.014),'#c3cad2',0,.80,.16).add(box(.02,.30,.05,.006),'#eef2f5',0,.80,.275);g.add(b.mesh());g.rotation.x=2.6;return{g}}
export function mkCan(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(cyl(.15,.17,.26,16),'#4fa9c9',0,-.12,.1).add(tor(.155,.016,TAU,16),'#f2c14e',0,-.0,.1,{rx:Math.PI/2}).add(cyl(.022,.035,.38,8),'#4fa9c9',0,-.05,.4,{rx:1.05}).add(cyl(.075,.035,.07,12),'#f2c14e',0,.06,.58,{rx:1.05}).add(tor(.12,.018,Math.PI,12),'#3a86a3',0,.0,.1,{ry:Math.PI/2});g.add(b.mesh());g.rotation.x=2.1;return{g,sp:G(g,0,.08,.62)}}
export function mkFish(c1,c2,s=1){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(sph(1,16),c1,0,0,0,{s:[.36,.17,.1],cf:p=>p.y<-.25?(b.k||(b.k=new THREE.Color(c2))):(b.h||(b.h=new THREE.Color(c1))),g:1}).add(sph(1,8),c1,-.42,.07,0,{s:[.16,.055,.02],rz:-.6}).add(sph(1,8),c1,-.42,-.07,0,{s:[.16,.055,.02],rz:.6}).add(sph(1,8),c1,.0,.17,0,{s:[.15,.07,.02],rz:.2});for(const z of[-1,1])b.add(sph(.03,8),'#fff',.23,.04,z*.08).add(sph(.018,6),'#222',.235,.04,z*.1).add(sph(1,8),c2,.05,-.04,z*.1,{s:[.09,.04,.012],rz:-.4});g.add(b.mesh());g.scale.setScalar(s);return g}
function mkGull(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(sph(1,12),'#ffffff',0,0,0,{s:[.1,.09,.26]}).add(sph(.075,10),'#ffffff',0,.05,.26).add(cyl(.0,.025,.09,6),'#f2a53c',0,.04,.36,{rx:Math.PI/2}).add(box(.1,.015,.14,.005),'#b8c4cc',0,0,-.3);g.add(b.mesh());const w=[-1,1].map(s=>{const a=G(g,s*.07,.03,0),c=new Bd(.5).bare();c.add(box(.34,.02,.2,.008),'#d7e0e6',s*.17,0,0);a.add(c.mesh());const e=G(a,s*.34,0,0),d=new Bd(.5).bare();d.add(box(.32,.018,.13,.008),'#aebbc4',s*.15,0,-.02,{ry:s*.22}).add(box(.1,.016,.08,.005),'#3a4148',s*.32,0,-.06);e.add(d.mesh());return{a,e,s}});return{g,w}}
function mkCrab(){const g=new THREE.Group(),b=new Bd(.5).bare();b.add(sph(1,12),'#ee6147',0,.1,0,{s:[.15,.08,.11]});for(const s of[-1,1]){b.add(cyl(.01,.01,.08,5),'#ee6147',s*.05,.19,.06).add(sph(.022,6),'#222',s*.05,.235,.06).add(sph(1,8),'#ff7b5e',s*.19,.12,.11,{s:[.06,.045,.06]});for(let i=0;i<3;i++)b.add(cyl(.01,.014,.15,5),'#d95540',s*.17,.06,-.07+i*.055,{rz:s*1.0})}g.add(b.mesh());return{g}}

// ==== penghubung ke game ====
const KEY=new WeakMap(),STY={sari:'tail',ayu:'bob',rini:'bun',dewi:'bob',lastri:'bun',ijah:'bun',mary:'bob',lucy:'pig',penny:'pig',lena:'tail',mei:'bob',cathy:'tail',mia:'bob',joy:'long',violet:'long',gita:'tail',flora:'long',tina:'pig'},SK=new Set(['dewi','lastri','ijah','mary','lucy','joy','violet','lena','mei']),
 HT={joko:'straw',karto:'straw',chuck:'straw',maxm:'straw',gita:'straw',udin:'cap',leo:'cap',anto:'cap',ned:'cap',sam:'sailor',walt:'cap',tommy:'cap',dedi:'fedora',elias:'fedora',finn:'bucket',zed:'bucket',lena:'straw'},
 HC={'#c8352f':'kerucut','#e6c35a':'straw','#d4a82a':'straw','#f4f4f8':'sailor','#4a3a2a':'fedora','#6fbe4a':'daun','#c9973f':'selam','#24242c':'peci','#e9d3ea':'kerudung','#d8433b':'sinter'},live=new Set();
export const tag=PF=>{for(const k in PF)KEY.set(PF[k],k)};
// badan: sebagian warga gemuk, pendek, atau tinggi
const BODY={hasan:{fat:1.26},dedi:{fat:1.34,ht:.9},rini:{fat:1.24,ht:.93},maxm:{fat:1.32},bud:{fat:1.24,ht:.88},bima:{fat:1.14,ht:1.09},karto:{ht:1.13},anto:{ht:1.1},zed:{ht:1.13},lastri:{ht:.88},ijah:{ht:.85}},
// calon pasangan
BL={ayu:{sty:'half',hair:'#a2542e',shirt:'#9fd8de',skirt:'#4f7ba8',coat:1,eye:'#2f8f8c',boot:'#6a4636',collar:'#ffffff',rib:'#8fd0d8'},
 remi:{sty:'braid',hair:'#5c3423',shirt:'#fff4e4',skirt:'#c24d78',trim:'#ffd9a0',hat:'beret',hc:'#c24d78',eye:'#9a6a2c',boot:'#7a3f3a',neck:'#7fd0c4',rib:'#ffd04f'},
 tina:{sty:'pony',hair:'#2c1b19',shirt:'#ffffff',skirt:'#e5703a',apron:'#fff4dc',eye:'#8a4a22',boot:'#7a4326',collar:'#e5703a',rib:'#e8493c'},
 flora:{sty:'wavy',hair:'#e6a856',shirt:'#ffc4d2',skirt:'#ff9fb8',trim:'#ffffff',crown:1,eye:'#4a9a52',boot:'#a8694a',neck:'#ffffff',collar:'#ffffff'},
 joy:{sty:'hime',hair:'#1f1824',shirt:'#7a4cc0',skirt:'#5d3a9c',trim:'#f2c14e',eye:'#7a55c8',boot:'#3a2a4a',neck:'#e8493c',pin:'#ff5b7a',ear:'#e8493c'}};
// ---- hero pemain: satu cowok dan satu cewek, masing-masing tiga setelan ----
export const HERO={l:{n:'Cowok',b:{hair:'#4b2b1b',skin:'#f0bf95',sty:'ikal',v:3,bintik:1,ht:1.03},o:[
  {n:'Petani',bg:'#8ec5f0',s:{hat:'straw',hc:'#f0cc6a',rib:'#d9493c',shirt:'#d8432f',kotak:'#b02f22',bib:'#3f66b0',pants:'#3f66b0',slv:'#fff3e2',boot:'#6b4128'}},
  {n:'Koboi',bg:'#f3a65a',s:{hat:'koboi',hc:'#8a5230',hb:'#d9493c',shirt:'#fff1d8',vest:'#7a4727',scarf:'#d9352f',belt:1,pants:'#41577d',slv:'#fffaf0',boot:'#7a4526'}},
  {n:'Nelayan',bg:'#7fd0c0',s:{hat:'bucket',hc:'#f6c02c',hb:'#d99a14',shirt:'#f6c02c',jaket:'#a8652c',pants:'#2c4a7a',slv:'#2c4a7a',boot:'#e0483a'}}]},
 p:{n:'Cewek',b:{bl:1,fem:1,ht:1.05,bare:1,long:1,slv:0,hair:'#7a3a22',skin:'#fbd3ac',eye:'#7a4a22',sty:'braid',rib:'#ff7fa6'},o:[
  {n:'Petani',bg:'#ffb3c6',s:{hat:'straw',hc:'#f3d27a',rib:'#ff7fa6',topibunga:1,shirt:'#fff4ea',trim:'#ff9fb8',skirt:'#4f7fc4',apron:'#6f9bdc',boot:'#8a4f34',collar:'#ff9fb8'}},
  {n:'Koboi',bg:'#ffd166',s:{hat:'koboi',hc:'#d8a666',hb:'#b5472f',shirt:'#4f7fc0',jaket:'#f2c14e',trim:'#fff1d8',skirt:'#b5693a',scarf:'#d9352f',boot:'#6a3a22'}},
  {n:'Bunga',bg:'#c3aef0',s:{crown:1,shirt:'#9ccf9a',trim:'#ffffff',skirt:'#7fbd88',collar:'#ffffff',neck:'#ffd34f',boot:'#a8694a'}}]}};
export function heroSpec(p){const H=HERO[p.h]||HERO.l,O=H.o[p.o|0]||H.o[0],c={boot:'#6b4128',slv:'#fffaf0',...H.b,...O.s},x=p.x||{};if(x.shirt){c.shirt=p.shirt;delete c.vest;delete c.jaket;delete c.kotak;delete c.apron;delete c.bib}if(x.pants){c.pants=p.pants;if(c.bib)c.bib=p.pants;if(c.skirt){c.skirt=p.pants;delete c.apron}}if(x.hair)c.hair=p.hair;if(x.hat){for(const k of['hat','hc','hb','crown','topibunga'])delete c[k];if(p.hat){c.hat=HC[p.hat]||'cap';c.hc=p.hat==='#e6c35a'?'#f0cc6a':p.hat;c.rib='#d9493c'}}
 if(x.shirt&&p.sx){delete c.bib;delete c.belt;c.slv=0;c.trim='#ffffff';delete c.collar;delete c.neck;Object.assign(c,p.sx);if(c.bl&&c.bib){c.skirt=c.bib;c.apron=c.bib2||c.bib;delete c.bib}}if(x.hat&&p.hx){delete c.hat;Object.assign(c,p.hx)}if(x.ts){delete c.bib;delete c.apron}for(const q of p.ac||[])Object.assign(c,q);return c}
// pakaian ibadah: peci, mukena, atau sekadar melepas topi
const ibd=(c,w)=>{if(!w)return c;for(const k of['hat','hc','hb','logo','crown','topibunga','pin','ayam'])delete c[k];const lps=q=>{for(const k of q)delete c[k]},BJ=['apron','bib','vest','jaket','scarf','coat','batik','bunga','mantel','kotak','collar','neck','krah'];if(w==='ngantenP'){lps([...BJ,'ransel','sayap','belt']);c.shirt=c.slv=c.skirt='#fff6ee';c.trim='#f2c14e';c.boot='#f6e6d6';c.crown=1}else if(w==='ngantenL'){lps([...BJ,'ransel','sayap','belt','skirt']);c.shirt=c.slv='#2b3f66';c.jaket='#f2c14e';c.krah='#ffffff';c.pants='#24324f';c.boot='#2a2430'}else if(w.slice(0,5)==='pesta'){lps(BJ);c.shirt=c.slv=c.krah=w.slice(5);c.batik='#f0c98a';c.pants='#3a3f4c'}else if(w.slice(0,4)==='tamu'){lps(BJ);c.shirt=c.slv=c.skirt=w.slice(4);c.trim='#fff4d8'}else if(w==='sinter'){c.hat='sinter';c.hc='#d9443c'}else if(w.slice(0,4)==='koko'){const k=w.slice(4);for(const q of['apron','bib','vest','jaket','scarf','coat','batik','bunga','mantel','kotak','collar','neck'])delete c[q];c.hat='peci';c.hc='#23232b';c.shirt=c.slv=k;c.krah='#fff8ea';c.pants='#3a3f4c'}else if(w.slice(0,3)==='krd'||w.slice(0,4)==='gaun'){const kr=w[0]==='k',k=w.slice(kr?3:4);for(const q of['apron','bib','vest','jaket','scarf','coat','batik','bunga','belt','mantel','kotak','collar','neck'])delete c[q];if(kr){c.long=1;for(const q of['sty','ransel','sayap'])delete c[q];c.hat='kerudung';c.hc='#fbf3ea';c.lis=k;c.bare=0;c.pants=k}c.shirt=c.slv=c.skirt=k;c.trim='#fff4d8'}else if(w==='peci'){c.hat='peci';c.hc='#23232b'}else if(w[0]==='#'){for(const k of['skirt','apron','bib','vest','jaket','scarf','coat','batik','bunga','belt','mantel','sty','bare','long','ransel','sayap','kotak','collar','neck','krah','bl'])delete c[k];c.fat=1;c.hat='mukena';c.hc=w.slice(0,7);c.lis=w.slice(7);c.shirt=c.pants=c.slv=c.hc;c.boot=0;c.mukena=1}return c};
const spec=p=>ibd(spec0(p),p.ib);
function spec0(p){if(p.h)return heroSpec(p);const k=KEY.get(p),c={shirt:p.shirt,pants:p.pants,hair:p.hair,skin:new THREE.Color(p.skin).lerp(new THREE.Color('#ffd2a6'),.25).getStyle(),boot:'#6b4128',slv:'#fffaf0'};{let h=0;for(const q of k||'')h=(h*31+q.charCodeAt(0))%997;c.v=h%8;c.fem=STY[k]?1:0}
 Object.assign(c,BODY[k]||{});if(BL[k]){Object.assign(c,BL[k],{bl:1,ht:1.05,bare:1,long:1,slv:0,skin:BL[k].skin||'#ffdcbf'});c.sty=BL[k].sty;return c}
 if(p.hat){c.hat=k?HT[k]||'cap':HC[p.hat]||'cap';c.hc=p.hat==='#e6c35a'?'#f0cc6a':p.hat;if(k==='udin'||k==='anto'||k==='ned'){c.logo='#f2c14e';c.badge=1}if(k==='gita')c.rib='#6a8a3a';if(k==='chuck')c.rib='#4a5a7a';if(k==='finn')c.hb='#f0c23c'}
 if(!k){c.bib=p.pants;c.slv='#ffffff'}else{c.sty=STY[k];if(SK.has(k)){c.skirt=p.pants;c.bare=1;c.boot='#5a3a2e'}if(k==='dedi')c.tie='#f2c14e';if(k==='lucy')c.skirt=p.shirt}
 for(const a of p.acc||[]){const[n,v]=a.split(':');if(n==='wide')c.hat='straw';else if(n==='chef'||n==='beret'){c.hat=n;c.hc='#c0508a'}else if(n==='bandana'){if(!c.hat){c.hat='band';c.hc=v}else c.scarf=v}else if(n==='kerucut'){c.hat=n;c.hc=v}else if(n==='robe')c.robe='#2c2c36';else if(n!=='cross')c[n]=v||1}
 return c}
// karakter malas: bentuknya baru dirakit saat pertama terlihat
export function make(pal,sc=1){const g=new THREE.Group();return{g,pal,sc,ry:0,js:''}}
function ensure(o){const js=JSON.stringify(o.pal);if(o.K&&o.js===js)return o.K;const old=o.K;o.js=js;const K=mkChar({...spec(o.pal),sc:1});if(old){o.g.remove(old.g);old.g.traverse(m=>{if(m.isMesh&&!m.userData.keep)m.geometry.dispose()});K.ry=old.ry;K.p.set(old.p);K.t=old.t}else{K.ry=o.ry;K.new=1}o.K=K;o.g.add(K.g);o.tools=null;return K}
// rakit warga satu per satu di awal, sebelum pertama kali terlihat
export const hidup=()=>live;
export const siap=R=>{for(const g of live.values())if(!g.K){const K=ensure(g);for(const s of[0,1])R.initTexture(face(K.c,s).map);return true}return false};
export const outfit=(o,pal)=>{o.pal=pal};
export const senyum=(o,v)=>{if(o.K)riang(o.K,v)};
export const rakit=o=>ensure(o);
export function npc(pal,sc){const o=make(pal,sc);o.g.scale.setScalar(1.04*(sc||1));o.g.userData.org=o;live.add(o);return{g:o.g,ch:o}}
export function step(o,pose,dt,ry,opt={}){const K=ensure(o);o.man=1;K.ayun=o.ayun||0;const sn=K.new;K.new=0;K.mvv=opt.mv;if(opt.ph!=null)K.ph=opt.ph;else if(opt.mv)K.ph+=dt*(opt.rate||5.4);K.at=opt.at||0;anim(K,pose,Math.min(dt,.05),ry,{eyes:pose==='berdoa'||pose==='berdoa2'||pose==='lie'||pose==='tidur'||pose==='tepar'||opt.shut?'shut':0,snap:sn});o.ry=K.ry;return K}
// warga di dalam ruangan & perenang
export function liveStep(dt,px,pz,indoor){for(const o of live){if(o.man===2)continue;const g=o.g;if(!g.parent){if(o.K&&o.seen)live.delete(o);continue}if(o.man&&!o.own)continue;let v=g.visible,q=g.parent;while(v&&q){v=q.visible;q=q.parent}if(!v)continue;o.own=1;o.seen=1;{const f=Math.hypot(px-g.position.x,pz-g.position.z)<(LOWQ?8:13);if(o.cs!==f){o.cs=f;g.traverse(m=>{if(m.isMesh){m.userData.cs??=m.castShadow;m.castShadow=f&&m.userData.cs}})}}let ry=g.userData.ry||0,ps=g.userData.pose||'idle';if(ps==='idle'&&indoor){const dx=px-g.position.x,dz=pz-g.position.z,d=Math.hypot(dx,dz);if(d<2.4)ry=Math.atan2(dx,dz);if(d<1.7)ps='talk'}step(o,ps,dt,ry,{mv:g.userData.mv||0})}}
// ---- partikel ----
const PN=260;let pts=null,PT,pi=0,pg,pm;const pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),cc=new THREE.Color();
export function initP(scene){PT=Array.from({length:PN},()=>({l:0}));pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,4));pg.setAttribute('size',new THREE.BufferAttribute(ps,1));pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:700}},vertexShader:'attribute vec4 color;attribute float size;varying vec4 c;uniform float h;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*h/-m.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.34,d));\n#include <colorspace_fragment>\n}'});pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=4;pts.userData.noClip=1;scene.add(pts)}
export function puff(x,y,z,col,o={}){const p=PT[pi=(pi+1)%PN];cc.set(col);const n=1-.45*U.uN.value;Object.assign(p,{l:o.l||.7,m:o.l||.7,x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,s:o.s||.16,gr:o.gr||0,r:cc.r*(o.hot||n),gn:cc.g*(o.hot||n),b:cc.b*(o.hot||n),a:o.a??.8})}
export const rf=(a,b)=>a+(b-a)*Math.random();
export function stepP(dt,H,fov){for(let i=0;i<PN;i++){const p=PT[i];if(p.l<=0){ps[i]=0;continue}p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;const u=p.l/p.m;pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;ps[i]=Math.max(0,p.s)*2.1;pc[i*4]=p.r;pc[i*4+1]=p.gn;pc[i*4+2]=p.b;pc[i*4+3]=p.a*Math.min(1,u*2.2)*Math.min(1,(1-u)*9+.15)}for(const k of['position','color','size'])pg.attributes[k].needsUpdate=true;pm.uniforms.h.value=H/(2*Math.tan(fov*Math.PI/360))}
export const dust=(x,y,z,n,col,s=.15)=>{for(let i=0;i<n;i++)puff(x+rf(-.12,.12),y+.06,z+rf(-.1,.1),col,{vx:rf(-.7,.7),vy:rf(.3,.9),vz:rf(-.5,.5),l:rf(.35,.6),s:s*rf(.7,1.2),gr:.25,a:.5,g:-1})},splash=(x,y,z,n=12,k=1)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rf(.5,1.6)*k;puff(x,y+.05,z,'#eafcff',{vx:Math.cos(a)*v,vy:rf(1.6,3.4)*k,vz:Math.sin(a)*v,g:-8.5,l:rf(.4,.75),s:rf(.06,.13),a:.95})}};
// ---- tali pancing ----
const va=new THREE.Vector3();
export const mkLine=scene=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(48),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#f5fbff',transparent:true,opacity:.75}));l.frustumCulled=false;l.renderOrder=4;l.visible=false;scene.add(l);return l};
export function line(l,tip,x,y,z,sag){tip.getWorldPosition(va);const a=l.geometry.attributes.position;for(let i=0;i<16;i++){const u=i/15;a.setXYZ(i,lerp(va.x,x,u),lerp(va.y,y,u)-sag*4*u*(1-u),lerp(va.z,z,u))}a.needsUpdate=true;l.visible=true;return va}
const keep=g=>{g.traverse(m=>{if(m.isMesh)m.userData.keep=1});return g};
export function toolsOf(o){const K=ensure(o);if(o.tools)return o.tools;const T=o.tb||(o.tb={rod:mkRod(),hoe:mkHoe(),kpk:mkKapak(),can:mkCan(),skt:ALT.mkSikat(),gnt:ALT.mkGunting(),krg:ALT.mkKarung(),jrg:ALT.mkJaring(),pal:ALT.mkPalu(),obr:ALT.mkObor()});for(const k in T){keep(T[k].g);K.hand.add(T[k].g);T[k].g.visible=false}return o.tools=T}
const FC=[['#e8663f','#ffd9a8'],['#3f8fd0','#dff1ff'],['#f2b83c','#fff2c0'],['#54708f','#e8f0f5'],['#5c9a6a','#e6f2c8'],['#b0744a','#f2ddb8']];
const LGF={'Si Kumis Tua':['#3d4650','#d9c38f',1.9],'Belida Pelangi':['#7b5fd0','#ffd9f2',1.7],'Kakap Raja':['#e0402f','#ffd34f',1.8],'Koi Naga':['#ff8a1f','#fffaf0',1.7],'Marlin Badai':['#1f4f9a','#cfe8ff',2.1]};
export const fishMesh=n=>{if(LGF[n]){const q=LGF[n],g=mkFish(q[0],q[1],q[2]),b=new Bd(.5).bare();if(n==='Si Kumis Tua')for(const s of[-1,1])b.add(cyl(.006,.012,.26,5),'#2a3038',.4,-.06,s*.07,{rz:.9,rx:s*.5});else if(n==='Marlin Badai')b.add(cyl(.004,.022,.34,6),'#16386e',.5,.01,0,{rz:-Math.PI/2}).add(sph(1,8),'#16386e',.05,.24,0,{s:[.2,.12,.014],rz:.2});else b.add(cyl(.0,.05,.07,5),'#ffd34f',.2,.2,0).add(cyl(.0,.04,.06,5),'#ffd34f',.13,.2,0).add(cyl(.0,.04,.06,5),'#ffd34f',.27,.18,0);g.add(b.mesh());return g}let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%997;const f=/Koi|Mas/.test(n)?['#f0662e','#ffffff']:/Lele/.test(n)?['#4d5560','#c9ced4']:FC[h%6];return mkFish(f[0],f[1],/Tuna|Belida|Gurame|Lele/.test(n)?1.45:1.05)};
export function cropMesh(t){const g=new THREE.Group(),b=new Bd(.5).bare();if(t===0){for(let i=0;i<7;i++)b.add(sph(1,12),'#f0862a',Math.cos(i*TAU/7)*.13,0,Math.sin(i*TAU/7)*.13,{s:[.13,.19,.13]});b.add(cyl(.03,.045,.14,7),'#4d8a3a',0,.22,0,{rz:.25})}else if(t===1){b.add(lathe([[0,-.2],[.1,-.08],[.15,.06],[.1,.15],[0,.16]],14),'#e8324c',0,0,0);for(let i=0;i<5;i++)b.add(sph(1,6),'#4da04a',Math.cos(i*TAU/5)*.08,.16,Math.sin(i*TAU/5)*.08,{s:[.07,.02,.04],ry:-i*TAU/5})}else if(t===2){b.add(sph(1,18),'#fff',0,0,0,{s:[.27,.24,.24],cf:p=>(Math.floor((Math.atan2(p.z,p.y)+Math.PI)/TAU*12)&1)?(b.k||(b.k=new THREE.Color('#2f8a3a'))):(b.h||(b.h=new THREE.Color('#7fcf5a'))),g:1})}else{b.add(cap(.085,.24,10),'#ffd23f',0,0,0,{g:.9});for(const s of[-1,1])b.add(sph(1,8),'#7dba4a',s*.07,-.08,0,{s:[.05,.18,.07],rz:s*.25})}g.add(b.mesh());return g}
