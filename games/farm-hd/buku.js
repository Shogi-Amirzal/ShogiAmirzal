// Buku menu: ikon tab, tingkat ikan, dan daftar pencapaian. Tidak menyentuh dunia permainan.
const S=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
export const IKON={
 hri:S('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>'),
 tas:S('<path d="M6 10a6 6 0 0 1 12 0v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9.5 4.6V4a1.5 1.5 0 0 1 1.500-1.500h2A1.500 1.500 0 0 1 14.500 4v.6M9 21v-5a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 16v5M10 10h4"/>'),
 rch:S('<path d="M3 11l3.500-5.500L12 3l5.500 2.500L21 11v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M8.500 21v-7h7v7M8.500 14l7 7M15.500 14l-7 7M10.500 9h3"/>'),
 wrg:S('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.600c2.200.8 3.500 2.700 3.500 5.400"/>'),
 kol:S('<path d="M12 6.500C10 4.800 7 4.200 3 4.500v14c4-.3 7 .3 9 2 2-1.700 5-2.300 9-2v-14c-4-.3-7 .3-9 2zM12 6.500v14"/>'),
 cap:S('<path d="M7.500 3.500h9V9a4.500 4.500 0 0 1-9 0zM7.500 5H4v1.500A3.500 3.500 0 0 0 7.600 10M16.500 5H20v1.500a3.500 3.500 0 0 1-3.600 3.500M12 13.500V17M8 20.500h8M9.500 20.500c0-2 1-3.500 2.500-3.500s2.500 1.500 2.500 3.500"/>'),
 atr:S('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800l1.300 2.600 2.900-.4.900 2.700 2.600 1.300-.800 2.800.8 2.800-2.600 1.300-.9 2.700-2.900-.4L12 21l-1.300-2.800-2.900.4-.9-2.700-2.600-1.300.8-2.800-.8-2.800 2.600-1.300.9-2.700 2.900.4z"/>'),
 peta:S('<path d="M3 6l6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500"/>'),
 pulang:S('<path d="M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>'),
 sangkut:S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.600"/><path d="M5.700 5.700l3.700 3.700M14.600 14.600l3.700 3.700M18.300 5.700l-3.700 3.700M9.400 14.600l-3.700 3.700"/>'),
 kunci:S('<rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'),
 cek:S('<path d="M5 12.500l4.500 4.500L19 7.500"/>')};
// [kelompok, halaman pertama, judul, sub-halaman]
export const TAB=[['hri','Hari ini',[['hri','Ringkasan'],['crt','Misi'],['kal','Kalender']]],['tas','Ransel',[['tas','Barang'],['alt','Alat']]],['rch','Ranch',[['sum','Ringkasan'],['hwn','Hewan'],['bgn','Bangunan']]],['wrg','Warga',[['wrg','Semua'],['hti','Hati']]],['kol','Koleksi',[['ikn','Ikan'],['rsp','Resep'],['bku','Buku harian']]],['cap','Pencapaian',[['cap','Pencapaian']]],['atr','Pengaturan',[['atr','Umum'],['pml','Pemain']]]];
// ---- ikan: 7, 6, 5, 4 ----
export const LAMA={'Mas':'Ikan Mas','Kakap':'Kuwe','Ikan Kakatua':'Baronang','Belida':'Gabus','Marlin':'Layaran','Kakap Raja':'Kakap Putih','Si Kumis Tua':'Arapaima','Belida Pelangi':'Arwana Emas','Koi Naga':'Koi Platinum','Marlin Badai':'Marlin Hitam'};
export const IKAN=[
 [['Ikan Mas','Danau'],['Nila','Danau'],['Lele','Danau'],['Bawal','Sungai'],['Patin','Sungai'],['Kembung','Pantai'],['Mas Koki','Onsen']],
 [['Tongkol','Pantai'],['Kerapu','Pulau Barat'],['Kakap Merah','Pulau Barat'],['Gurame','Danau'],['Kuwe','Pantai'],['Baronang','Pulau Barat']],
 [['Gabus','Sungai'],['Koi','Onsen'],['Tuna','Pantai'],['Layaran','Pulau Barat'],['Kakap Putih','Pantai']],
 [['Arapaima','Raksasa danau. Ia baru naik saat semua orang tidur.'],['Arwana Emas','Penghuni sungai yang suka menari di bawah hujan.'],['Koi Platinum','Putih berkilau di air hangat, saat salju turun.'],['Marlin Hitam','Menyisir laut Pulau Barat menjelang senja.']]];
const TK=new Map();IKAN.forEach((L,i)=>L.forEach(q=>TK.set(q[0],i+1)));
export const tingkat=n=>TK.get(n)||1,NIKAN=TK.size,bintang=n=>'★'.repeat(n);
// tangkapan lama tetap tercatat dengan nama barunya
export function pindahIkan(col,own){for(const a in LAMA){const b=LAMA[a];if(col&&col[a]){col[b]=(col[b]|0)+col[a];delete col[a]}const k='fc_'+a,m='fc_'+b;if(own&&own[k]){own[m]=Math.max(own[m]|0,own[k]);delete own[k]}}}
// ---- pencapaian ----
// id, nama, keterangan, sasaran, nilai(q), gold, gelar, rahasia
export const LOMBA=['bunga','sapi','ayam','renang','mancing','voli','tomat','domba','balap','kuda','kontes','masak','salju'];
const C=(id,n,h,g,v,u,x={})=>({id,n,h,g,v,u,...x});
export const CAP=[
 {k:'kebun',n:'Kebun',ic:'🌱',s:'jenis',g:13,v:q=>q.tnm+q.buah+q.bnga,L:[C('k1','Panen pertama','Panen satu jenis apa saja',1,q=>q.tnm+q.buah,150),C('k2','Empat petak','Panen labu, stroberi, semangka, dan jagung',4,q=>q.tnm,500),C('k3','Juragan buah','Panen apel, jeruk, mangga, dan ceri',4,q=>q.buah,800),C('k4','Pemetik bunga','Petik 5 jenis bunga di seluruh pulau',5,q=>q.bnga,500),C('k5','Tangan Hijau','Panen semua 13 jenis',13,q=>q.tnm+q.buah+q.bnga,1500,{gl:'Tangan Hijau',r:1})]},
 {k:'bangun',n:'Bangunan',ic:'🏡',s:'selesai',g:9,v:q=>q.bgn,L:[C('b1','Tukang baru','Selesaikan bangunan pertama',1,q=>q.bgn,200),C('b2','Semua kandang','Rumah anjing, kandang ayam, ternak, dan istal',4,q=>q.kdg,1000),C('b3','Rumah kaca','Pulihkan rumah kaca',1,q=>q.kaca,500),C('b4','Rumah terbesar','Perbesar rumah 2 kali',2,q=>q.rmh,1000),C('b5','Tuan Ranch','Selesaikan semua 9 bangunan',9,q=>q.bgn,2000,{gl:'Tuan Ranch',r:1})]},
 {k:'hewan',n:'Hewan',ic:'🐄',s:'jenis',g:11,v:q=>q.hwn,L:[C('h1','Teman berkaki','Pelihara 3 jenis hewan',3,q=>q.hwn,200),C('h2','Ranch ramai','Ayam, sapi, domba, kambing, kuda, anjing, kucing',7,q=>q.hbs,800),C('h3','Sahabat Kakek','Alpaka, burung unta, jerapah, dan gajah pulang',4,q=>q.hst,500),C('h4','Warna-warni','Miliki 7 warna langka sapi dan domba',7,q=>q.wrn,1500,{r:1}),C('h5','Sahabat Hewan','Pelihara semua 11 jenis hewan',11,q=>q.hwn,1500,{gl:'Sahabat Hewan'})]},
 {k:'koleksi',n:'Koleksi',ic:'📖',s:'terkumpul',g:54,v:q=>q.ikn+q.rsp,L:[C('c1','Kail beruntung','Tangkap 11 jenis ikan',11,q=>q.ikn,400),C('c2','Raja Pancing','Tangkap semua 22 jenis ikan',22,q=>q.ikn,1500,{gl:'Raja Pancing'}),C('c3','Buku resep tebal','Kuasai 16 resep',16,q=>q.rsp,500),C('c4','Juru Masak','Kuasai semua 32 resep',32,q=>q.rsp,2000,{gl:'Juru Masak'}),C('c5','Cerita nelayan','Tangkap satu ikan ★★★★',1,q=>q.leg,500,{r:1})]},
 {k:'warga',n:'Warga',ic:'💛',s:'jadi teman',g:q=>q.nwr,v:q=>q.tmn,L:[C('w1','Teman pertama','Berteman dengan 1 warga',1,q=>q.tmn,100),C('w2','Sepuluh teman','Berteman dengan 10 warga',10,q=>q.tmn,600),C('w3','Sahabat sejati','Punya 1 sahabat',1,q=>q.shb,400),C('w4','Kesayangan Desa','Berteman dengan semua warga',q=>q.nwr,q=>q.tmn,1500,{gl:'Kesayangan Desa'}),C('w5','Dua cangkir teh','Menikah',1,q=>q.nkh,1000,{r:1})]},
 {k:'fest',n:'Festival',ic:'🏆',s:'dijuarai',g:LOMBA.length,v:q=>q.jra,L:[C('f1','Ikut meramaikan','Ikut 1 lomba atau festival',1,q=>q.ikt,100),C('f2','Juara!','Juara 1 di satu lomba',1,q=>q.jra,300),C('f3','Serba bisa','Juara 1 di 3 lomba berbeda',3,q=>q.jra,400),C('f4','Sang Juara','Juara 1 di semua '+LOMBA.length+' lomba',LOMBA.length,q=>q.jra,2000,{gl:'Sang Juara'}),C('f5','Bertahan di puncak','Juara lomba yang sama 2 tahun berturut-turut',1,q=>q.brt,800,{r:1})]}];
export const SEMUA=CAP.flatMap(c=>c.L);
export const sasar=(a,q)=>typeof a.g==='function'?a.g(q):a.g;
export const punya=(a,q)=>Math.min(sasar(a,q),a.v(q)|0);
// juara dua tahun berturut-turut di lomba yang sama
export const beruntun=T=>T.some(y=>T.includes(y+1));
