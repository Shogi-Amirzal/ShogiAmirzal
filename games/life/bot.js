// Bot: pemain komputer. p.bot 1 = santai (sering asal pilih, tangannya lambat), 2 = jago.
export const TINGKAT=['Orang','Bot santai','Bot jago'],NAMA=['Udin','Mimin','Jojo','Siti','Tono','Wati'];
const rf=(a,b)=>a+Math.random()*(b-a),peluang=x=>Math.random()<x;
// pilihan terbaik menurut simulasi. -1 = semua sama baiknya, jadi bebas
const T=[[/^Hari pertama sek/,0],[/^Pilih ekskul/,-1],[/^Tampil di/,0],[/^Lulus SMA/,-1],[/^Pilih jurusan/,-1],[/^Sidang/,0],[/^Mau kerja/,2],[/^Ada peluang/,0],[/^Bos membuka/,0],[/^Ada yang ters/,0],[/^Hari bahagia/,-1],[/^Dikenalkan/,-1],[/^Mau tinggal/,2],[/: bayarnya/,0],[/^Mau punya anak/,-1],[/^Ada kucing/,0],[/^Anak-anak masuk/,0],[/^Rencana/,0],[/^Selamat pensiun/,0],[/^Kamu jadi/,0],[/^Rumahmu jadi/,0],[/^Apa yang/,0],[/^Hari gajian/,0],[/^Syukuran/,0],[/^Sisihkan/,-1],[/^Kantormu/,1],[/^Orang tua/,-1]];
// bot jago mengejar misi rahasianya
const MISI={ramai:[[/^Ada yang ters/,0],[/^Hari bahagia|^Dikenalkan/,0],[/^Mau punya anak/,1],[/^Bayi |^Kembar/,0]],kucing:[[/^Ada yang ters/,1],[/^Hari bahagia|^Dikenalkan/,2],[/^Ada kucing/,0]],istana:[[/^Mau tinggal/,2]],juragan:[[/^Ada peluang/,0],[/^Selamat pensiun/,0]],baik:[[/^Hari gajian|^Syukuran/,0]]};
export const pilihBot=(p,o)=>{const n=o.b?.length||1,asal=()=>Math.random()*n|0;if(n<2)return 0;if(/: bayarnya/.test(o.t))return 0;
 if(p.bot>1)for(const[r,i]of MISI[p.misi]||[])if(r.test(o.t))return Math.min(i,n-1);
 const k=T.find(q=>q[0].test(o.t))?.[1]??-1;return k<0||!peluang(p.bot>1?.85:.4)?asal():Math.min(k,n-1)};
// tangan bot di mini game: semua dalam detik atau satuan jarak
export const TANGAN={
 karung:p=>p.bot>1?rf(.04,.18):rf(.3,.7),
 mangga:(p,kelapa)=>peluang(kelapa?(p.bot>1?.05:.22):p.bot>1?.9:.66),
 rem:p=>(Math.random()+Math.random()+Math.random()-1.5)*(p.bot>1?.9:2.2),
 pancing:p=>peluang(p.bot>1?.04:.14)?9:p.bot>1?rf(.24,.5):rf(.45,1.0),
 duel:p=>p.bot>1?rf(.26,.44):rf(.42,.85)};
