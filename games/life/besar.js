// Kejadian besar: satu kabar untuk semua pemain dan satu kabar pribadi per babak, plus petak bayi. Dibuat ringan: satu kartu, langsung kelihatan hasilnya.
const acak=L=>L[Math.random()*L.length|0],kocok=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
// jenis: sakit (ditahan BPJS), uang (ditahan dana darurat), seru (semua senang)
export const KABAR={3:{sakit:['Musim flu sekantor','Satu orang bersin saat rapat, besoknya semua pakai selimut.'],uang:['Bulan lagi sepi','Pesanan turun, tapi harga gorengan malah naik.'],seru:['Timnas menang!','Semua kendaraan bunyi klakson, semua orang jadi komentator.']},
 4:{sakit:['Cacar air keliling RT','Satu gang penuh bedak putih, seperti habis perang tepung.'],uang:['Hujan semalaman','Ember habis di semua toko. Bebek tetangga malah senang.'],seru:['Pasar malam datang!','Lampunya kelap-kelip, gulalinya lebih besar dari kepala.']},
 5:{sakit:['Encok berjamaah','Senam paginya terlalu semangat. Satu lapangan pegang pinggang.'],uang:['Harga cabai naik','Sambal jadi barang mewah, tapi tidak ada yang mau berhenti.'],seru:['Panggung tujuh belasan!','Organ tunggal menyala, sandal bertebaran.']}};
const SERU=[['Joget terheboh',0,5],['Dapat doorprize',12,2],['Nyanyi fals',0,4],['Juara tebakan',8,3],['Makan 3 piring',4,4]],RUGI=18;
export function besar(C){const{PL,PAGE,ask,wait,react,hud,coins,SF,rp,pakai,isiMobil,pesta,peran}=C,plus=(v,s)=>[v?`${v>0?'+':'−'}${Math.abs(v)} rb`:'',s?`+${s}★`:''].filter(Boolean).join(' ')||'aman';
 // ditawarkan sekali setelah dapat pekerjaan pertama
 const jaga=async p=>{const a=Math.min(6,p.money),b=Math.min(14,p.money),i=await ask(p,{g:'Gaji pertama',k:'#2fb463',t:'Sisihkan buat jaga-jaga?',d:'Di depan bisa ada kejutan. Mau siap-siap apa?',m:'ok',b:[['Ikut BPJS',`−${a} rb, kalau sakit gratis`],['Dana darurat',`−${b} rb, kalau uang seret tetap aman`],['Jajan dulu','+3★']]});if(i===0){p.money-=a;p.jaga='bpjs'}else if(i===1){p.money-=b;p.jaga='dana'}else p.star+=3;hud()};
 const semua=async()=>{const A=PL[0];A.ur??=kocok(['sakit','uang','seru']);const j=A.ur[PAGE-3],[t,d]=KABAR[PAGE][j],S=kocok(SERU);
  const H=PL.map((p,k)=>{let x,v,s;if(j==='seru')[x,v,s]=S[k%S.length];else{const aman=j==='sakit'?p.jaga==='bpjs':p.jaga==='dana',separuh=j==='sakit'&&p.jaga==='dana';[x,v,s]=aman?[j==='sakit'?'Gratis, BPJS':'Dana darurat',0,2]:separuh?['Dana darurat',-RUGI/2,1]:[j==='sakit'?'Bayar sendiri':'Pakai tabungan',-RUGI,1];v=-Math.min(p.money,-v)||0}return{p,x,v,s}});
  SF.wow();PL.forEach((p,k)=>react(p,H[k].v<0?'sad':'happy'));await wait(.8);
  await ask(PL[C.cur()],{g:'Kabar besar',k:j==='seru'?'#e0862e':j==='sakit'?'#2b9fc4':'#7a5a3a',t,d,m:j==='seru'?'happy':'wow',h:H.map(h=>[0,h.p,h.x,plus(h.v,h.s)]),b:['Oke']});
  H.forEach(({p,v,s})=>{p.money+=v;p.star+=s;if(v>0)coins(p,8)});j==='seru'?SF.win():SF.coin();hud();await wait(.5);PL.forEach(p=>C.biasa(p))};
 const hasil=async(p,ok,t,d,v,s)=>{react(p,ok?'happy':'sad');ok?SF.win():SF.lose();if(v>0)coins(p,10);await wait(.5);p.money=Math.max(0,p.money+v);p.star+=s;hud();await ask(p,{g:'Hasilnya',k:ok?'#2fb463':'#e04b42',t,d,v,s,m:ok?'happy':'sad'})};
 const tanya=(p,t,d,b)=>ask(p,{g:'Kabar buat kamu',k:'#c0567a',m:'wow',t,d,b});
 const D={3:[
  async p=>{const a=p.jaga==='dana'?0:Math.min(10,p.money),i=await tanya(p,'Kantormu tutup','Bosnya pamit, mau fokus jualan cilok. Sekarang bagaimana?',[['Cari kerja serupa',`${a?`−${a} rb`:'Dana darurat menahan'}, gaji tetap`],['Banting setir','+2★, kerja baru, gaji −2 sampai +4 rb']]);if(i===0){p.money-=a;hud();return}
   const b=acak([-2,0,2,4]),[n,d]=acak([['Juragan cilok','Bosmu yang lama sekarang jadi sainganmu.'],['Pemandu wisata','Sering nyasar, tapi ceritanya bagus.'],['Penyiar radio','Suaramu menemani orang macet.'],['Tukang tanaman','Semua tanamanmu punya nama.']]);p.job=n;p.gaji=Math.max(6,p.gaji+b);pakai(p);await hasil(p,true,`Sekarang kamu ${n}!`,`${d} Gaji ${rp(p.gaji)}.`,0,2)},
  async p=>{const i=await tanya(p,'Ditawari pindah kota','Gajinya naik, tapi jauh dari warung bakso langganan.',[['Ambil','Gaji +2 rb'],['Tetap di sini','+4★']]);if(i)p.star+=4;else p.gaji+=2;react(p,'happy');SF.win();hud();await wait(.6)},
  async p=>{const i=await tanya(p,'Dititipi proyek kilat','Harus selesai besok pagi. Kopinya sudah disiapkan.',[['Terima','60%: +25 rb. Kalau gagal: +1★'],['Tidur saja','+3★']]);if(i){p.star+=3;hud();return}const ok=Math.random()<.6;await hasil(p,ok,ok?'Selesai jam lima pagi!':'Ketiduran di atas laptop',ok?'Kliennya senang, matamu panda.':'Isi filenya cuma huruf jjjjjjjj.',ok?25:0,ok?0:1)}],
 4:[
  async p=>{const a=Math.min(12,p.money),b=Math.min(8,p.money),i=await tanya(p,'Orang tua makin sepuh','Dulu mereka yang antar kamu sekolah. Sekarang gantian.',[['Ajak tinggal bareng',`−${a} rb, +7★`],['Kirim uang bulanan',`−${b} rb, +6★`],['Gantian sama saudara','+4★']]);if(i===0){p.money-=a;p.star+=7}else if(i===1){p.money-=b;p.star+=6}else p.star+=4;react(p,'happy');SF.win();hud();await wait(.7)},
  async p=>{const a=Math.min(15,p.money),i=await tanya(p,'Sepupu mau pinjam uang','Katanya buat modal jualan es. Janjinya bulan depan.',[['Pinjamkan',`−${a} rb, 65% kembali lebih`],['Tolak halus','+2★']]);if(i){p.star+=2;hud();return}p.money-=a;hud();const ok=Math.random()<.65;await hasil(p,ok,ok?'Es-nya laku keras!':'Es-nya mencair',ok?'Uangmu kembali, plus es gratis seumur hidup.':'Uangnya belum kembali, tapi kamu dikirimi es sekarung.',ok?a+12:0,ok?1:3)},
  async p=>{const i=await tanya(p,'Diminta jadi ketua RT','Semua orang mundur satu langkah. Kamu telat.',[['Terima','+5★, −4 rb buat kopi rapat'],['Jadi bendahara','+3★, +4 rb']]);if(i){p.star+=3;p.money+=4}else{p.star+=5;p.money=Math.max(0,p.money-4)}react(p,'happy');SF.win();hud();await wait(.6)}]};
 // muncul sekali per pemain, di awal gilirannya, tidak serentak
 const pribadi=async p=>{if(p.kd||!D[PAGE]||p.fin||!p.i||PAGE===3&&!p.job||(p.i<11&&Math.random()>.5))return;p.kd=1;await acak(D[PAGE])(p)};
 // ---- petak bayi ----
 const BAYI={bL:['Bayi laki-laki!','Nangisnya kencang, bakat jadi vokalis.',[1,2]],bP:['Bayi perempuan!','Baru lahir sudah pintar mencuri perhatian.',[0,3]],bK:['Kembar!','Dokternya menghitung dua kali. Kamu juga.',null]};
 const satu=j=>acak(j==='L'?[1,2]:[0,3]);
 const lahir=async(p,L,g,t,d,s)=>{const h=L.length*20,c=Math.min(p.money,h),k=h-c;if(k){p.utang=(p.utang||0)+k;p.cicil=Math.max(p.cicil||0,5)}p.anak=[...(p.anak||[]),...L];p.money-=c;p.star+=s;isiMobil(p,1);react(p,'happy');await pesta(p,L.length+1);hud();await ask(p,{g,k:'#ff5c86',t,d:k?`${d} Kurang ${k} rb, dicicil tiap gajian.`:d,v:-c,s,m:'happy'})};
 const jenis=a=>a===0||a===3?'perempuan':'laki-laki';
 // STOP rumah bersalin: jenis kelaminnya kejutan
 const kelahiran=async(p,n)=>{const L=Array.from({length:n},()=>satu(Math.random()<.5?'L':'P'));await lahir(p,L,'Selamat!',n===1?`Bayi ${jenis(L[0])}!`:n===2?(jenis(L[0])===jenis(L[1])?`Dua anak ${jenis(L[0])}!`:'Laki-laki dan perempuan!'):'Tiga anak, rumah jadi ramai!',n===1?'Tidurnya bergantian, bahagianya bareng-bareng.':'Popoknya sekarang beli per kardus.',n===1?4:n)};
 const petakBayi=async(p,k)=>{const[t,d]=BAYI[k],n=k==='bK'?2:1,ada=p.anak?.length||0;react(p,'wow');SF.wow();await wait(.6);
  if(!p.nikah){const s=n+4;p.star+=s;p.money+=5;react(p,'happy');await pesta(p,1);hud();await ask(p,{g:'Keponakan baru',k:'#ff5c86',t:`Kamu jadi ${p.fem?'tante':'om'}!`,d:n>1?'Keponakannya kembar. Kamu dipanggil dua kali tiap mau pergi.':'Langsung diminta gendong, langsung diompoli.',v:5,s,m:'happy'});return}
  if(ada+n>4){p.star+=4;react(p,'happy');hud();await ask(p,{g:'Rumah sudah penuh',k:'#ff5c86',t:'Bayi tetangga mampir!',d:'Anakmu berebut mau menggendong. Mobilmu sudah tidak muat lagi.',s:4,m:'happy'});return}
  const c=n*20,i=await ask(p,{g:'Petak bayi',k:'#ff5c86',t:ada?`${t} Tambah lagi?`:t,d:n>1?'Bangau mengetuk pintu, bawaannya dua.':'Bangau mengetuk pintu sambil bawa bungkusan.',m:'wow',b:[['Sambut!',`−${c} rb, +${n+2}★, nilai akhir +${n*5}`],[ada?'Sudah cukup':'Belum dulu','+3★, +5 rb']]});
  if(i){p.star+=3;p.money+=5;react(p,'happy');hud();return}
  const L=n>1?acak([[1,2],[0,3],[1,3],[2,0]]):[satu(k==='bL'?'L':'P')];await lahir(p,L,'Selamat!',t,d,n+2)};
 return{jaga,semua,pribadi,petakBayi,kelahiran}}
