// Bentuk sirkuit: garis tengah, lebar, jembatan, celah, dan letak benda permainan (tanpa gambar)
import * as THREE from '../vendor/three160/three.module.min.js';
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* semua letak memakai u = 0..1 sepanjang lintasan; d = geser ke kanan (m) */
/* tanjakan lompat: panjang dan tinggi bibirnya */
export const RL=9,RH=2.1;
export const MAPS=[
 {id:'kampung',lap:4,pm:.2,/* pm khusus Hard */ph:.75,n:'Kampung Festival',sub:'Sheep meadow, train crossing, secret alley',hard:1,wl:2.7,hw:7.2,lv:[.84,.90,1],
  p:[[0,0,0],[0,0,78],[8,0,122],[36,.6,150],[68,1,155],[98,1.4,149],[121,2,128],[122,3,96],[124,4,64],[148,4.6,46],[184,5,40],[206,5,6],[190,4.4,-42],[152,4,-56],[128,3.4,-74],[122,3,-112],[100,2.6,-146],[64,2,-160],[28,1.4,-150],[6,1,-122],[0,.4,-84],[0,0,-44]],
  /* lapangan: jalan tanah tanpa pagar */lp:[[.178,.262]],rel:{x:150,z0:-300,z1:300,v:27,P:23,n:4},
  cb:{a:.614,b:.948,sd:-1,hw:3.3,p:[[100,2.9,-91],[80,2.6,-95],[59,2.2,-104],[40,1.7,-98],[23,1.2,-85],[12.5,.8,-71]]},
  br:[[.442,.512]],gap:null,ramp:[.052,.71,.868],hump:[[.145,2.2,15],[.315,2.4,14],[.785,2.6,16]],pad:[[.285,0],[.845,0]],
  /* rombongan hewan: u, jumlah, jenis, fase, jenis ketua */kawan:[[.200,6,'domba',0],[.236,6,'domba',2.1],[.370,6,'anakayam',.5,'ayam'],[.905,6,'anakayam',1.6,'ayam']],
  ob:[[.118,-3.2,'kerucut'],[.126,3.2,'kerucut'],[.183,1,'kambing'],[.219,-1,'kambing'],[.256,1,'kambing'],[.345,0,'tidur'],[.462,-3.2,'genangan'],[.545,3.4,'genangan'],[.578,1,'kerbau',0],[.740,-2.6,'gerobak',0],[.772,2.6,'gerobak',2],[.81,0,'ayam',2],[.25,-1.5,'drum',0,1],[.42,1.6,'kerucut',0,1],[.545,0,'ayam',1,1],[.70,-1.6,'kerucut',0,1]],tun:[[.955,.982]],ice:[]},
 {id:'snow',pm:1.35,ph:1.6,pe:1.75,n:'Snowy Peak',sub:'One-way downhill: outrun the avalanche',hard:3,hw:9.5,off:1,satu:1,ak:.74,lv:[.88,.94,.98],
  p:[[-305,100,0],[-220,99,0],[-134,96,17],[-49,93,-15],[49,90,-11],[134,87,19],[220,84,13],[288,81,52],[298,78,108],[242,75,158],[159,72,149],[73,69,175],[-12,66,149],[-98,62,162],[-183,58,179],[-254,54,205],[-285,50,257],[-246,47,307],[-171,44,324],[-85,41,305],[0,37,333],[85,33,320],[171,29,302],[246,26,324],[293,22,374],[273,18,430],[207,15,464],[122,12,460],[37,9,488],[-49,6,469],[-134,3,486],[-220,1,475],[-305,0,475],[-390,0,475]],
  /* gua es: memotong belokan besar kedua */cb:{a:.435,b:.548,sd:-1,hw:3.4,tipe:'gua',lj:.92,gua:[.17,.83],p:[[-208,55.5,206],[-213,53,236],[-207,50,266],[-195,47,294]]},
  /* puncak dan punggung gunung: x, z, jari-jari, tinggi */pk:[[-40,-112,96,84],[10,240,64,34],[95,392,56,30],[-115,400,56,28]],
  /* longsoran: u awal, u akhir, fase; bertanda 1 hanya di bagian akhir */lsr:[[.083,.112,0],[.592,.620,3.5],[.803,.828,7],[.884,.908,1.5,1]],
  /* longsoran yang mengejar dari belakang: u awal, laju (m/dtk) */kejar:[.735,30],
  zn:[[.055,.070,-10,-1,'bubuk'],[.130,.145,0,10,'bubuk'],[.155,.186,-10,10,'es'],[.200,.215,-10,-1,'bubuk'],[.224,.259,-10,10,'es'],[.300,.315,1,10,'bubuk'],[.332,.366,-10,10,'es'],[.500,.515,0,10,'bubuk'],[.565,.580,-10,-1,'bubuk'],[.650,.665,1,10,'bubuk'],[.668,.733,-10,10,'es'],[.735,.750,-10,-1,'bubuk'],[.752,.766,-10,10,'es'],[.840,.855,0,10,'bubuk'],[.864,.884,-10,10,'es'],[.925,.938,-10,-1,'bubuk']],
  br:[[.3935,.4013]],gap:[.395,13],ramp:[.05,.275],hump:[[.120,2.2,15],[.235,1.3,8],[.243,1.3,8],[.251,1.3,8],[.475,2.2,15],[.625,1.3,8],[.632,1.3,8],[.639,1.3,8],[.674,2.2,15],[.770,1.3,8],[.777,1.3,8],[.784,1.3,8],[.865,1.3,8],[.872,1.3,8],[.915,2.4,15]],pad:[[.078,0],[.225,0],[.375,0],[.555,0],[.660,2],[.755,3],[.900,0]],
  kawan:[[.170,8,'pinguin',0],[.350,8,'pinguin',1.4],[.702,9,'pinguin',.6]],
  ob:[[.066,4,'es'],[.140,-4,'kerucut'],[.208,4,'es'],[.222,-1,'rusa'],[.308,-4,'es'],[.322,-1,'bolaS',2.2],[.415,4,'kerucut'],[.460,1,'bolaS',.3],[.508,-4,'es'],[.573,4,'es'],[.588,-1,'bolaS',1.6],[.656,-4,'es'],[.742,4,'es'],[.792,1,'bolaS',.9],[.848,-4,'es'],[.920,-1,'rusa'],[.931,4,'es'],[.36,1.6,'es',0,1],[.52,-1.6,'es',0,1],[.68,1.6,'es',0,1]],tun:[],ice:[]},
 {id:'volcano',pm:1.08,/* pe khusus Extreme */ph:1.5,pe:1.32,n:'Volcano Pass',sub:'One-way rally: tea hills, crater, lava canyon',hard:3,hw:10,off:1,satu:1,ak:.62,lv:[.88,.94,.98],
  p:[[-305,38,0],[-220,38,0],[-134,40,19],[-49,43,-15],[37,45,-6],[122,47,22],[207,49,9],[276,50,45],[295,51,108],[288,51,177],[242,50,235],[171,49,253],[107,47,222],[37,43,201],[-37,39,220],[-110,35,199],[-183,31,212],[-251,27,244],[-276,23,302],[-224,19,348],[-146,16,354],[-61,12.5,352],[24,9,354],[110,6,335],[185,4,354],[254,3,395],[254,1.5,454],[185,0.8,490],[98,0.3,477],[12,0,499],[-73,0,482],[-159,0,486],[-244,0,486],[-329,0,486]],
  /* jembatan gantung di atas kawah */cb:{a:.243,b:.385,sd:1,hw:3.2,tipe:'gantung',br:[.27,.73],lj:1,p:[[272,50.6,116],[243,50,140],[212,49.5,163],[178,49,184],[140,48,200]]},
  /* danau lava: x, z, jari-jari, tinggi */lava:[[214,166,38,39]],gn:[52,102,58,86],/* bagian kawah */kwh:[.235,.415],
  /* permukaan: u awal, u akhir, d kiri, d kanan, jenis */zn:[[.060,.075,-10.5,-1.5,'lumpur'],[.100,.115,1.5,10.5,'batu'],[.135,.150,0,10.5,'lumpur'],[.195,.210,-10.5,-2,'batu'],[.255,.285,-10.5,10.5,'abu'],[.300,.316,-1,10.5,'batu'],[.325,.350,-10.5,10.5,'abu'],[.425,.440,-10.5,0,'lumpur'],[.505,.520,-10.5,0,'batu'],[.555,.570,1,10.5,'lumpur'],[.700,.715,-10.5,-1,'lumpur'],[.755,.770,1,10.5,'batu'],[.790,.805,0,10.5,'lumpur'],[.875,.888,-10.5,-2,'batu'],[.905,.918,-10.5,-2,'lumpur']],
  /* sungai yang diseberangi: u, setengah panjang (m) */kali:[.475,8],
  br:[[.5985,.6065]],gap:[.600,13],ramp:[.05,.450,.825],hump:[[.165,1.3,8],[.173,1.3,8],[.181,1.3,8],[.395,2.2,15],[.475,-1.5,13],[.660,1.3,8],[.668,1.3,8],[.676,1.3,8],[.735,2.2,15],[.852,1.3,8],[.859,1.3,8],[.866,1.3,8]],pad:[[.090,0],[.215,0],[.417,0],[.535,0],[.722,0],[.895,0]],
  kawan:[[.086,5,'sapi',0],[.434,5,'sapi',1.2],[.820,7,'anakayam',.4,'ayam'],[.934,6,'domba',1]],
  ob:[[.068,3.5,'kerucut'],[.122,-3.5,'drum'],[.155,-1,'babi'],[.190,1,'bolaV',0],[.204,4,'kerucut'],[.262,-4,'sembur',0],[.278,3.5,'sembur',1.5],[.294,-4.5,'sembur',3],[.312,-1,'bolaV',1],[.335,4,'sembur',2],[.352,-3.5,'sembur',.7],[.404,3.5,'drum'],[.489,-1,'bolaV',.5],[.500,0,'kerbau',1],[.513,3.5,'drum'],[.546,1,'bolaV',1.4],[.563,-4,'kerucut'],[.645,-3.5,'drum'],[.648,1,'babi'],[.728,-1,'babi'],[.708,4,'drum'],[.763,-4,'kerucut'],[.798,-4,'drum'],[.782,1,'babi'],[.842,1,'bolaV',.2],[.898,-1,'kambing'],[.882,4,'kerucut'],[.912,3.5,'drum'],[.36,.9,'sembur',.8,1],[.50,-.9,'sembur',2.2,1],[.63,.9,'sembur',3.6,1]],tun:[],ice:[]},
 {id:'beach',lap:4,pm:1.08,ph:1.4,n:'Sunset Beach',sub:'Wooden pier, big waves, low-tide sandbar',hard:2,hw:7.2,lv:[.84,.92,1],
  p:[[0,2,0],[0,2,80],[12,2.2,126],[48,2.4,158],[96,3.1,170],[138,3.4,152],[158,3.0,112],[152,1.7,72],[116,1.6,50],[78,2.1,32],[74,2.0,-4],[106,1.0,-28],[136,.1,-58],[138,.1,-102],[112,.5,-138],[70,2.0,-152],[30,2.6,-140],[6,2.3,-106],[0,2,-56]],
  /* gundukan pasir, hanya kering saat surut */cb:{a:.385,b:.685,sd:1,hw:3.3,tipe:'pasir',p:[[164,.55,42],[172,.15,10],[166,.1,-22],[154,.12,-44]]},
  /* ombak besar: rentang u */omb:[.625,.735],
  br:[[.20,.345]],gap:null,ramp:[.055,.775,.90],hump:[[.13,2.0,14],[.47,2.2,14],[.84,2.4,15]],pad:[[.27,0],[.93,0]],
  kawan:[[.430,9,'kepiting',0],[.810,9,'kepiting',1.3]],
  ob:[[.105,-3.2,'istana'],[.112,3,'istana'],[.165,0,'kelapa',0],[.235,-3.2,'kerucut'],[.30,3.2,'kerucut'],[.50,3.2,'payung'],[.520,0,'kuda',1],[.555,0,'kelapa',2],[.755,-3.4,'istana'],[.765,2.5,'istana'],[.870,0,'kuda',0],[.885,3.4,'payung'],[.40,1.4,'istana',0,1],[.62,-1.4,'istana',0,1]],tun:[],ice:[]},
 {id:'city',pm:1.0,ph:.72,n:'Twilight City',sub:'Red lights, wrong-way bikes, busway shortcut',hard:2,hw:8,lv:[.84,.92,1],
  p:[[0,0,0],[0,0,48],[15,0,74],[33,0,106],[21,0,140],[-13,0,152],[-60,0,148],[-110,0,150],[-160,0,154],[-201,0,146],[-228,0,118],[-234,0,80],[-244,0,40],[-234,0,2],[-238,0,-40],[-216,.4,-76],[-178,3,-92],[-140,7,-97],[-104,9,-100],[-68,9,-100],[-34,6,-108],[-2,2,-118],[23,.3,-108],[33,0,-82],[23,0,-57],[8,0,-34],[0,0,-14]],
  /* perempatan lampu merah (x dunia), bundaran (x, z), dan tol di atas kepala (u) */lampu:{x:-100},bundar:[-8,102],tol:[.432,.578],
  /* busway: memotong belokan besar; kadang ada bus dari depan */cb:{a:.312,b:.664,sd:1,hw:4.6,tipe:'bus',lj:1,p:[[-166,0,135],[-180,0,116],[-188,0,88],[-193,0,50],[-199,0,10],[-205,0,-28],[-205,.2,-54],[-201,.6,-68]]},
  zn:[[.222,.234,0,7.6,'air'],[.292,.302,-7.6,-1,'air'],[.446,.458,-7.6,0,'air'],[.496,.508,.5,7.6,'air'],[.548,.558,-7.6,-.5,'air'],[.612,.622,-7.6,0,'air'],[.948,.956,-7.6,-.5,'air']],
  br:[[.682,.848]],gap:[.772,13],ramp:[.472],hump:[[.205,2.0,14],[.566,2.0,14]],pad:[[.255,0],[.427,0],[.735,0]],
  kawan:[[.236,5,'kucing',0],[.535,5,'kucing',1.4]],
  ob:[[.055,-3.6,'kerucut'],[.095,2.6,'nasgor',0],[.135,-3.6,'barier'],[.208,-4.4,'kerucut'],[.262,4.4,'barier'],[.372,-4,'barier'],[.398,3.8,'kerucut'],[.440,3.6,'kerucut'],[.512,-2.6,'nasgor',2],[.508,5.3,'lawan',.4],[.587,-3.8,'barier'],[.700,3.8,'kerucut'],[.688,-3.8,'barier'],[.822,3.6,'barier'],[.862,-3.6,'kerucut'],[.945,4,'kerucut'],[.30,-2.2,'kerucut',0,1],[.72,2.2,'kerucut',0,1]],tun:[[.876,.936]],ice:[]},
 {id:'jungle',pm:1.08,ph:1.5,pe:1.32,n:'Jungle Temple',sub:'One-way: river rapids, a broken bridge, temple traps',hard:3,hw:9.5,off:1,satu:1,ak:.62,lv:[.88,.94,.98],
  p:[[305,46,0],[225,46,0],[140,47,16],[60,49,-14],[-20,48,-12],[-95,45,20],[-170,43,4],[-240,41,28],[-283,38.5,85],[-268,36,143],[-205,34,166],[-135,32.5,150],[-60,31.5,166],[15,30.5,150],[90,29.8,165],[142,29.5,160],[163,29.1,162],[181,21.4,166],[230,19.8,203],[238,19.5,258],[195,20,295],[120,20.5,302],[45,20.5,300],[-30,20,303],[-110,18,300],[-185,16.5,310],[-237,15.2,334],[-263,13.8,388],[-238,12,442],[-180,10.5,455],[-100,8,440],[-20,6,452],[60,4,470],[140,2,460],[215,.6,480],[295,0,480],[375,0,480],[422,0,480]],
  /* u: sungai, candi; jr: setengah lebar jurang (m) */arus:[.330,.462],candi:[.645,.902],jw:52,jebak:[.692,.818,.846,.880],
  /* makam rahasia di bawah piramida; kapak ayun (bagian dari jalur) */cb:{a:.662,b:.783,sd:-1,hw:3.9,tipe:'makam',lj:1,p:[[-187,16.6,323],[-201,16.2,336],[-210,15.5,354],[-214,14.4,377],[-213,13.1,400],[-204,12,420],[-188,11,433],[-168,10.2,438]]},makam:[.27,.75],kapak:[.36,.52,.67],piram:[-212,381],
  zn:[[.048,.062,-10.5,-1,'lumpur'],[.126,.140,0,10.5,'lumpur'],[.180,.193,-10.5,-1,'lumpur'],[.222,.235,1,10.5,'lumpur'],[.286,.300,-10.5,0,'lumpur'],[.486,.500,0,10.5,'lumpur'],[.532,.544,-10.5,-1.5,'lumpur'],[.712,.724,0,10.5,'batu'],[.760,.773,-10.5,-1,'batu'],[.918,.930,0,10.5,'lumpur']],
  br:[[.570,.624]],gap:[.597,13],ramp:[.066,.4405,.910],hump:[[.112,1.3,8],[.119,1.3,8],[.126,1.3,8],[.200,2.2,15],[.262,1.3,8],[.269,1.3,8],[.276,1.3,8],[.514,2.2,15],[.828,1.3,8],[.834,1.3,8],[.864,2.2,15]],pad:[[.092,0],[.2215,0],[.310,0],[.480,0],[.555,0],[.735,0],[.895,0]],
  kawan:[[.152,6,'monyet',0],[.246,6,'monyet',1.3],[.525,6,'monyet',.6],[.745,6,'monyet',1.9]],
  ob:[[.055,4,'kayuT'],[.100,-4,'kayuT'],[.140,-1,'babi'],[.170,0,'gajah',0],[.187,4,'kayuT'],[.230,-1,'babi'],[.292,4,'kayuT'],[.322,-4,'kayuT'],[.348,-4,'batuK'],[.360,1.7,'buaya',0],[.374,4,'batuK'],[.386,-1.7,'buaya',1.1],[.400,-3.5,'batuK'],[.412,1.4,'buaya',2.2],[.424,4,'batuK'],[.493,-4,'kayuT'],[.503,0,'gajah',1.5],[.540,4,'kayuT'],[.667,4,'gentong'],[.718,-4,'gentong'],[.731,4,'gentong'],[.766,4,'gentong'],[.790,4,'gentong'],[.808,4,'gentong'],[.856,-4,'gentong'],[.890,4,'gentong'],[.924,-4,'kayuT'],[.938,-1,'babi']],tun:[],ice:[]}];
export class Track{
 /* satu: jalur sekali jalan, ujungnya tidak bersambung */constructor(def){this.def=def;const sj=this.satu=!!def.satu;const c=new THREE.CatmullRomCurve3(def.p.map(p=>new THREE.Vector3(...p)),!sj,'centripetal');c.arcLengthDivisions=sj?4000:1200;const L=this.LEN=c.getLength(),N=this.N=Math.round(L/1.2),DS=this.DS=L/N,T=this.T=[],ii=i=>sj?clamp(i,0,N-1):((i%N)+N)%N;/* garis start dan garis finis (m) */this.S0=sj?72:0;this.SF=sj?L-120:0;
  for(let i=0;i<N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:t.y,k:0,br:0,ed:0,ln:0,ic:0})}
  // haluskan tinggi
  for(let q=0;q<3;q++){const y=T.map(t=>t.y);for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=y[ii(i+j)];T[i].y=s/13}}/* gundukan: bentuk bukit kecil yang membuat mobil melayang kalau kencang */for(const[u,a,w]of def.hump||[])for(let i=0;i<N;i++){let ds=i*DS-u*L;ds-=Math.round(ds/L)*L;if(Math.abs(ds)<w)T[i].y+=a/2*(1+Math.cos(Math.PI*ds/w))}
  for(let i=0;i<N;i++)T[i].sl=(T[ii(i+1)].y-T[ii(i-1)].y)/(2*DS);
  const inR=(R,u)=>R.some(r=>u>=r[0]&&u<=r[1]);
  T.forEach((t,i)=>{const u=i/N;t.k=angDiff(T[ii(i+3)].h,T[ii(i-3)].h)/(6*DS);t.br=inR(def.br,u)?1:0;t.tn=inR(def.tun,u)?1:0;t.ic=inR(def.ice,u)?1:0;t.lp=def.lp&&inR(def.lp,u)?1:0});
  const hw=this.HW=def.hw;T.forEach((t,i)=>{let b=0;for(let j=-10;j<=10;j++)b=Math.max(b,(T[ii(i+j)].br||T[ii(i+j)].tn)?1-Math.abs(j)/11:0);t.ed=lerp(hw+4.2,hw+.9,sst(0,.6,b));let l=0;for(let j=-8;j<=8;j++)l+=T[ii(i+j)].lp;t.ed+=l/17*7.5});
  // garis balap: ke dalam tikungan, dihaluskan
  const kk=T.map(t=>t.k);T.forEach((t,i)=>{let s=0,w=0;for(let j=-26;j<=26;j++){const g=1-Math.abs(j)/27;s+=kk[ii(i+j)]*g;w+=g}t.ln=clamp(-s/w*150,-hw+2.4,hw-2.4)});
  /* lengkung dihaluskan, untuk rem bot */T.forEach((t,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=kk[ii(i+j)];t.ks=s/9});this.gap=def.gap?[def.gap[0]*L,def.gap[0]*L+def.gap[1]]:null;this.ramps=def.ramp.map(u=>u*L);/* booster harus selalu bisa dipakai: tidak di tikungan tajam, tidak di bawah lintasan loncat. Yang melanggar digeser ke tempat sah terdekat */const sah=s=>{for(const r of[...this.ramps,...(this.gap?[this.gap[0]-4]:[])]){const e=s-r;if(e>-20&&e<66)return false}for(let j=-14;j<=8;j+=2)if(Math.abs(T[ii(Math.round((s+j)/this.DS))].ks)>1/38)return false;return s>8&&s<L-12};this.pads=def.pad.map(a=>{let s=a[0]*L;if(!sah(s))for(let j=2;j<160;j+=2){if(sah(s+j)){s+=j;break}if(sah(s-j)){s-=j;break}}return{s,d:a[1]}});this.B=def.cb?new Cabang(this,def.cb):null;this.TS=this.B?[...T,...this.B.T]:T;
 }
 maju(s,m){return this.w(s+m)}
 ix(i){const N=this.N;return this.satu?clamp(i,0,N-1):((i%N)+N)%N}
 /* posisi di titik lintasan */fs(s){return(this.satu?clamp(s,0,this.LEN-.01):this.w(s))/this.DS}
 /* bagian penutup balapan: putaran terakhir, atau sepertiga akhir jalur sekali jalan */akhir(k,laps){return this.satu?k.s>this.SF*(this.def.ak||.64):k.lap>=laps-1}
 w(s){const L=this.LEN;return((s%L)+L)%L}
 at(s,d,o={}){const f=this.fs(s),i=Math.floor(f),t=f-i,a=this.T[this.ix(i)],b=this.T[this.ix(i+1)];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return this.T[this.ix(Math.round(this.fs(s)))]}
 /* kemiringan halus */sl(s){const f=this.fs(s),i=Math.floor(f);return lerp(this.T[this.ix(i)].sl,this.T[this.ix(i+1)].sl,f-i)}
 y(s){const f=this.fs(s),i=Math.floor(f);return lerp(this.T[this.ix(i)].y,this.T[this.ix(i+1)].y,f-i)}
 /* titik terdekat di jalan utama (seluruh lintasan, atau di sekitar s) */dekat(x,z,s){const T=this.T;let b=0,bd=1e12;const n=s===undefined?this.N:24,c=s===undefined?0:this.ix(Math.round(this.w(s)/this.DS))-12;for(let j=0;j<n;j++){const i=this.ix(c+j),q=T[i],d=(x-q.x)**2+(z-q.z)**2;if(d<bd){bd=d;b=i}}const q=T[b];return{i:b,s:b*this.DS,d:(x-q.x)*q.rx+(z-q.z)*q.rz,al:(x-q.x)*Math.sin(q.h)+(z-q.z)*Math.cos(q.h)}}
 /* permukaan khusus di titik (s,d): lumpur, batu, abu */zona(s,d){const Z=this.def.zn;if(!Z)return null;const kl=this.def.kali;if(kl&&Math.abs(this.w(s)-kl[0]*this.LEN)<kl[1])return'air';const u=this.w(s)/this.LEN;for(const z of Z)if(u>z[0]&&u<z[1]&&d>z[2]&&d<z[3])return z[4];return null}
 inGap(s){return!!this.gap&&s>this.gap[0]&&s<this.gap[1]}
 /* posisi dunia -> (s,d), dicari di sekitar indeks terakhir supaya jembatan silang tidak tertukar */
 locate(k){const T=this.T,L=this.LEN;let best=k.i,bd=1e12;for(let j=-9;j<=9;j++){const i=this.ix(k.i+j),q=T[i],dx=k.x-q.x,dz=k.z-q.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i}}
  const q=T[best],dx=k.x-q.x,dz=k.z-q.z,al=dx*Math.sin(q.h)+dz*Math.cos(q.h);k.i=best;k.d=dx*q.rx+dz*q.rz;const s=this.satu?clamp(best*this.DS+al,0,L-.01):this.w(best*this.DS+al),ds=s-k.s;if(this.satu);else if(ds>L/2)k.lap--;else if(ds<-L/2)k.lap++;k.s=s;k.prog=k.lap*L+s}
}
/* jalan pintas: garis tengah sendiri, tetapi s-nya memakai ukuran jalan utama supaya posisi balapan tetap sebanding */
class Cabang{
 constructor(M,def){this.M=M;const L=M.LEN,sd=this.sd=def.sd,a=this.s0=def.a*L,b=this.s1=def.b*L,V=(s,d)=>{const p=M.at(s,d);return new THREE.Vector3(p.x,p.y,p.z)};this.HW=def.hw;this.lj=def.lj||.76;this.gua=def.gua;this.LEN=L;
  const c=new THREE.CatmullRomCurve3([V(a,sd*3.2),V(a+9,sd*4.6),V(a+17,sd*8.4),...def.p.map(p=>new THREE.Vector3(...p)),V(b-17,sd*8.4),V(b-9,sd*4.6),V(b,sd*3.2)],false,'centripetal');c.arcLengthDivisions=800;const l=this.LB=c.getLength(),N=this.N=Math.round(l/1.2),T=this.T=[];this.DS=l/N;this.S=b-a;
  for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),h=Math.atan2(t.x,t.z);T.push({x:p.x,y:p.y,z:p.z,h,rx:-Math.cos(h),rz:Math.sin(h),sl:0,k:0,ks:0,tn:def.gua&&u>=def.gua[0]-.01&&u<=def.gua[1]+.01?1:0,ic:def.gua&&u>=def.gua[0]&&u<=def.gua[1]?1:0,lp:0,ln:0,ed:def.hw+.75,cb:1,br:def.br&&u>=def.br[0]&&u<=def.br[1]?1:0})}
  for(let q=0;q<2;q++){const y=T.map(t=>t.y);for(let i=1;i<N;i++){let s=0,n=0;for(let j=-5;j<=5;j++)if(y[i+j]!==undefined){s+=y[i+j];n++}T[i].y=s/n}}
  for(let i=0;i<=N;i++){const p=T[Math.max(0,i-2)],n=T[Math.min(N,i+2)],w=Math.min(N,i+2)-Math.max(0,i-2);T[i].sl=(n.y-p.y)/(w*this.DS);T[i].k=angDiff(n.h,p.h)/(w*this.DS)}
  T.forEach((t,i)=>{let s=0,n=0;for(let j=-3;j<=3;j++)if(T[i+j]){s+=T[i+j].k;n++}t.ks=s/n;t.ln=clamp(-t.ks*30,-def.hw+1.6,def.hw-1.6)});
  /* bagian yang masih menempel ke jalan utama: d terhadap jalan utama */T.forEach(t=>{const q=M.dekat(t.x,t.z);t.md=q.d;t.ms=q.s+q.al});
  this.i0=T.findIndex(t=>Math.abs(t.md)>M.HW+4.4+def.hw);let e=N;while(e>0&&Math.abs(T[e].md)<=M.HW+4.4+def.hw)e--;this.i1=e;
  this.m0=T[this.i0].ms;this.m1=T[this.i1].ms;
  /* s tiap titik: di mulut gang sama dengan jalan utama, di tengah dibagi rata, jadi peringkat tidak melompat saat pindah jalur */
  T.forEach((t,i)=>t.s=i<=this.i0?t.ms:i>=this.i1?t.ms:lerp(this.m0,this.m1,(i-this.i0)/(this.i1-this.i0)));T[0].s=a;T[N].s=b;for(let i=1;i<=N;i++)T[i].s=Math.max(T[i].s,T[i-1].s+.01);this.s1=T[N].s;
  /* pagar jalan utama terbuka di mulut gang: eo = batas baru di sisi itu */for(let i=0;i<=N;i++)if(i<this.i0+1||i>this.i1-1){const m=M.T[M.ix(Math.round(T[i].ms/M.DS))];for(const o of[-1,0,1]){const q=M.T[M.ix(M.ix(Math.round(T[i].ms/M.DS))+o)];q.eo=Math.max(q.eo||0,q.ed,Math.abs(T[i].md)+def.hw+.75)}m.es=sd}for(const t of M.T)if(t.eo)t.es=sd;
  /* ec: batas untuk mobil. Sama dengan eo di mulut, lalu menyempit perlahan sesudahnya, jadi pagar tidak tiba-tiba mendorong */const E=M.T.map(t=>t.eo||0);M.T.forEach((t,i)=>{let e=E[i];if(!e)for(let n=1;n<=14;n++)for(const o of[-n,n]){const j=M.ix(i+o);if(E[j]&&!e)e=lerp(Math.min(E[j],t.ed+4),t.ed,n/15)}t.ec=e?Math.max(e,t.ed):0;t.ecs=sd})}
 ix(i){return clamp(i,0,this.N)}w(s){return this.M.w(s)}ada(s){return s>=this.s0&&s<=this.s1}
 f(s){const T=this.T;let a=0,b=this.N;while(b-a>1){const m=a+b>>1;T[m].s<=s?a=m:b=m}return a+clamp((s-T[a].s)/(T[b].s-T[a].s),0,1)}
 /* s setelah maju m meter di jalur ini */maju(s,m){if(s>=this.s1||s<this.s0)return s+m;const f=this.f(s)+m/this.DS;if(f>=this.N)return this.s1+(f-this.N)*this.DS;const i=Math.max(0,Math.floor(f));return lerp(this.T[i].s,this.T[Math.min(this.N,i+1)].s,clamp(f-i,0,1))}
 at(s,d,o={}){if(s>this.s1||s<this.s0)return this.M.at(s,d,o);const f=this.f(s),i=Math.min(this.N-1,Math.floor(f)),t=f-i,a=this.T[i],b=this.T[i+1];o.x=lerp(a.x+a.rx*d,b.x+b.rx*d,t);o.z=lerp(a.z+a.rz*d,b.z+b.rz*d,t);o.y=lerp(a.y,b.y,t);o.h=a.h+angDiff(b.h,a.h)*t;return o}
 q(s){return s>this.s1||s<this.s0?this.M.q(s):this.T[Math.round(this.f(s))]}
 y(s){const f=this.f(s),i=Math.min(this.N-1,Math.floor(f));return lerp(this.T[i].y,this.T[i+1].y,f-i)}
 sl(s){return this.q(s).sl}inGap(){return false}zona(){return null}get pads(){return[]}get ramps(){return[]}
 cari(k,i,n){const T=this.T;let b=i,bd=1e12;for(let j=Math.max(0,i-n);j<=Math.min(this.N,i+n);j++){const q=T[j],d=(k.x-q.x)**2+(k.z-q.z)**2;if(d<bd){bd=d;b=j}}const q=T[b];return{i:b,d:(k.x-q.x)*q.rx+(k.z-q.z)*q.rz,al:(k.x-q.x)*Math.sin(q.h)+(k.z-q.z)*Math.cos(q.h)}}
 locate(k){const c=this.cari(k,k.i,9),L=this.LEN;k.i=c.i;k.d=c.d;k.s=this.maju(this.T[c.i].s,c.al);k.prog=k.lap*L+k.s}
 /* keadaan di mulut gang, dilihat dari dua jalan sekaligus: eM dan eB = jarak ke tepi masing-masing jalan (minus berarti di dalam). null kalau bukan di mulut */
 mulut(k){const s=k.s,M=this.M;if(!(s>this.s0-1&&s<this.m0+16||s>this.m1-16&&s<this.s1+1))return null;let i,d,j,D;if(k.B){i=k.i;d=k.d;const q=M.dekat(k.x,k.z,this.T[i].ms);j=q.i;D=q.d}else{const c=this.cari(k,Math.round(this.f(clamp(s,this.s0,this.s1))),16);i=c.i;d=c.d;j=k.i;D=k.d}const eM=Math.abs(D)-M.HW,eB=Math.abs(d)-this.HW,a=M.T[j],b=this.T[i];return{i,d,j,D,eM,eB,a,b,/* bobot gang: letak saja, sama nilainya dilihat dari jalan mana pun */p:clamp(.5+(eM-eB)/4,0,1)}}
 /* pindah jalur di mulut gang: yang lebih dekat yang berlaku. Selama masih di aspal jalan utama, tetap jalan utama */
 pindah(k){const m=this.mulut(k);if(!m)return null;if(!k.B){if(m.D*this.sd>0&&k.s>this.s0+3&&k.s<this.s1-3&&m.eM>-.4&&m.eB<m.eM-.1){k.B=this;k.i=m.i;this.locate(k);return this.mulut(k)}return m}
  if(m.D*this.sd<0||m.eM<-1.2||m.eM<m.eB-.9&&(k.i<this.i0+2||k.i>this.i1-2)||k.i>=this.N-1&&k.s>=this.s1-.5||k.i<1&&k.s<=this.s0+.5){if(k.i<this.i0+4||k.i>this.i1-4){k.B=null;k.i=m.j;this.M.locate(k);return this.mulut(k)}}return m}
 /* tepi sebelah dalam gang: di mulut terbuka, lalu menyempit perlahan seperti corong supaya mobil digiring, bukan digeser mendadak */
 tepi(i,luar){if(luar){const t=this.T[i];return i<=this.i0||i>=this.i1?Math.max(this.HW+.75,this.M.q(t.ms).ed-Math.abs(t.md)):this.HW+.75}const C=12,a=i-this.i0,b=this.i1-i,n=Math.min(a,b);return n<0?99:this.HW+.75+3*Math.max(0,1-n/C)}}
