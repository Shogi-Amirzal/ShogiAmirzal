// Misi rahasia: satu per pemain, dibuka di hitungan akhir.
export const BONUS=12;
export const MISI={
 ramai:['Keluarga ramai','Punya 2 anak atau lebih.',p=>(p.anak?.length||0)>=2],
 istana:['Rumah impian','Tinggal di rumah besar, tunai atau KPR.',p=>p.rumah===3],
 bintang:['Kolektor bintang','Kumpulkan 80 bintang atau lebih.',p=>p.star>=80],
 tabung:['Rajin menabung','Punya uang Rp 200.000 atau lebih di akhir.',p=>p.money-(p.utang||0)>=200],
 jago:['Jagoan lomba','Jadi juara 1 mini game, minimal sekali. Kalau main berdua, dua kali.',(p,n)=>(p.mm||0)>=(n>2?1:2)],
 baik:['Teman baik','Berbagi atau mentraktir teman, minimal sekali.',p=>(p.bagi||0)>=1],
 kucing:['Sahabat kucing','Hidup sendiri dan pelihara kucing oranye.',p=>!!p.kucing&&!p.nikah],
 juragan:['Juragan sejati','Usaha di Kota Karier laku, lalu buka warung di Masa Tua.',p=>(p.usaha||0)>=14]};
export const bagi=n=>{const L=Object.keys(MISI);return Array.from({length:n},()=>L.splice(Math.random()*L.length|0,1)[0])};
export const berhasil=(p,n)=>!!(p.misi&&MISI[p.misi]?.[2](p,n));
