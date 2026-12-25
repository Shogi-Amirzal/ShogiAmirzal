// Stats 1-10: spd lari, sht tendang, skl trik, def tahan. Player index 3 is the keeper.
const P=(name,nick,spd,sht,skl,def,look)=>({name,nick,spd,sht,skl,def,look});
const S={sawo:'#dba278',kuning:'#f3c293',gelap:'#b98058',terang:'#ffdab4'};
export const TEAMS=[
 {short:'RAJAWALI',name:'Rajawali RT 01',desc:'Seimbang dan jago adu tendang',shirt:'#e2382f',alt:'#ffffff',kit:'sash',shorts:'#fff8ea',sock:'#e2382f',jurus:'TENDANGAN GELEDEK',jc:['#fff27a','#ffb300'],curl:0,players:[
  P('Ucok','Si Geledek',7,9,6,5,{skin:S.sawo,hair:'spike',hc:'#2a1a14',shoe:'#ffffff'}),
  P('Asep','Kaki Kilat',9,6,8,4,{skin:S.kuning,hair:'short',hc:'#33201a',band:'#ffffff',shoe:'#ffd23f'}),
  P('Bowo','Tembok',5,7,4,9,{skin:S.gelap,hair:'fade',hc:'#1c1412',big:1.2,beard:true}),
  P('Jajang','Tangan Lem',6,5,4,8,{skin:S.sawo,hair:'cap',hc:'#2a1a14',cap:'#2f3a56',shoe:'#30303c'})]},
 {short:'BUAYA KALI',name:'Buaya Kali RT 02',desc:'Rajanya trik dan kolong',shirt:'#fbf5e6',alt:'#0b6b48',kit:'centre',c2:'#0b6b48',c3:'#dcb24e',sleeve:'#0b6b48',shorts:'#0b6b48',sock:'#fbf5e6',num:['#fff6df','#06402b'],numF:['#0b6b48','#fbf5e6'],ui:'#0e7a52',jurus:'SABETAN BUAYA',jc:['#b8ff6a','#19c37d'],curl:5,players:[
  P('Dimas','Raja Kolong',8,6,10,3,{skin:S.kuning,hair:'mohawk',hc:'#f0b433',shoe:'#ffffff'}),
  P('Sari','Si Lincah',9,6,9,4,{skin:S.terang,hair:'bob',hc:'#2b2022',streak:'#17b48a',bow:'#17b48a',fem:true,shoe:'#ff5c9a'}),
  P('Togar','Badak',5,8,4,8,{skin:S.gelap,hair:'curly',hc:'#1c1412',big:1.18}),
  P('Ujang','Kodok',6,4,6,8,{skin:S.sawo,hair:'short',hc:'#241712',shoe:'#30303c'})]},
 {short:'ELANG SAWAH',name:'Elang Sawah RT 03',desc:'Paling ngebut se-kelurahan',shirt:'#ffc53d',alt:'#fff3d6',kit:'senja',c2:'#dd5f22',c3:'#ffe08a',shorts:'#fff3d6',sock:'#dd5f22',num:['#ffffff','#7a2f10'],ui:'#e88a1c',jurus:'ANGIN PUTING BELIUNG',jc:['#ffffff','#8fe3ff'],curl:9,players:[
  P('Wahyu','Angin Sawah',10,6,7,4,{skin:S.sawo,hair:'spike',hc:'#241712'}),
  P('Putri','Sambar',9,7,8,5,{skin:S.terang,hair:'wavy',hc:'#5a3424',band:'#a56fd6',flower:true,fem:true,shoe:'#ffffff'}),
  P('Mamat','Caping Sakti',7,7,5,7,{skin:S.gelap,hair:'caping',hc:'#2a1a14'}),
  P('Darto','Jaring',5,5,5,9,{skin:S.sawo,hair:'fade',hc:'#1c1412',big:1.08,shoe:'#30303c'})]},
 {short:'MACAN PASAR',name:'Macan Pasar RT 04',desc:'Keras di duel, tembakan maut',shirt:'#1c3a86',alt:'#ff9a3c',kit:'pin',c2:'#2c52ae',c3:'#ff9a3c',shorts:'#f4f1ea',sock:'#1c3a86',num:['#ffffff','#0c1f50'],jurus:'CAKARAN MACAN',jc:['#ffb347','#ff4d1c'],curl:3,players:[
  P('Bang Jago','Meriam',6,10,5,7,{skin:S.gelap,hair:'peci',hc:'#1a1a22',big:1.12,mus:true,shoe:'#1f1f28'}),
  P('Rian','Belut',8,6,8,5,{skin:S.kuning,hair:'curly',hc:'#5a321e',shoe:'#ffffff'}),
  P('Butet','Tekel Besi',7,6,6,9,{skin:S.sawo,hair:'pony',hc:'#33201a',bow:'#ff8a1e',fem:true,shoe:'#ff8a1e'}),
  P('Koh Aming','Refleks',6,6,5,9,{skin:S.terang,hair:'cap',hc:'#241712',cap:'#ff8a1e',shoe:'#30303c'})]},
 {short:'HIU PANTAI',name:'Hiu Pantai RT 05',desc:'Anak nelayan, larinya paling awet',sta:1.6,shirt:'#19b5c9',alt:'#ffffff',kit:'waves',shorts:'#ffffff',sock:'#19b5c9',jurus:'OMBAK SELATAN',jc:['#c9fbff','#17a7e0'],curl:6,players:[
  P('Made','Ombak',8,8,7,5,{skin:S.gelap,hair:'long',hc:'#6b4423',band:'#ffffff'}),
  P('Kadek','Ikan Terbang',9,7,7,4,{skin:S.sawo,hair:'mohawk',hc:'#241712'}),
  P('Bima','Jangkar',5,7,5,9,{skin:S.gelap,hair:'bald',hc:'#241712',big:1.2,beard:true}),
  P('Nyoman','Jala',6,5,6,8,{skin:S.sawo,hair:'bucket',hc:'#241712',cap:'#fff2cf',shoe:'#30303c'})]},
 {short:'BANTENG',name:'Banteng Lapangan RT 06',desc:'Maju terus, badan kuat',shirt:'#7b3fb5',alt:'#ffd98a',kit:'chest',shorts:'#2a1840',sock:'#7b3fb5',jurus:'SERUDUKAN BANTENG',jc:['#e3b8ff','#8a3fe0'],curl:0,players:[
  P('Slamet','Seruduk',6,9,5,8,{skin:S.sawo,hair:'fade',hc:'#1c1412',big:1.16,mus:true,shoe:'#1f1f28'}),
  P('Agus','Turbo',8,7,6,6,{skin:S.kuning,hair:'short',hc:'#33201a',shoe:'#ffffff'}),
  P('Tejo','Tanduk',6,7,5,8,{skin:S.gelap,hair:'spike',hc:'#1c1412',band:'#e2382f'}),
  P('Parman','Gerbang',5,6,4,9,{skin:S.gelap,hair:'peci',hc:'#1a1a22',big:1.12,shoe:'#30303c'})]},
 {short:'KEMBANG DESA',name:'Kembang Desa RT 07',desc:'Tim putri, operan paling rapi',shirt:'#f0629a',alt:'#fff2f7',kit:'checks',shorts:'#fff2f7',sock:'#f0629a',jurus:'BADAI MELATI',jc:['#fff0fa','#ff6bb0'],curl:8,players:[
  P('Ayu','Melati',9,8,8,4,{skin:S.terang,hair:'pony',hc:'#2a1a14',band:'#ffffff',bow:'#ff5c9a',fem:true,shoe:'#ffffff'}),
  P('Dewi','Kupu-kupu',9,6,10,3,{skin:S.kuning,hair:'puf',hc:'#33201b',band:'#ffd34f',fem:true,shoe:'#ffd23f'}),
  P('Nur','Teratai',7,7,7,8,{skin:S.terang,hair:'bob',hc:'#5a3424',streak:'#ff7fb8',bow:'#ff7fb8',fem:true,shoe:'#f0629a'}),
  P('Lastri','Pagar Ayu',7,5,6,8,{skin:S.sawo,hair:'braid',hc:'#33201a',band:'#ff5c9a',flower:true,fem:true,shoe:'#30303c'})]},
 {short:'NAGA KOTA',name:'Naga Kota RT 08',desc:'Juara bertahan. Hati-hati!',shirt:'#23202e',alt:'#ffc93c',kit:'dragon',shorts:'#23202e',sock:'#ffc93c',jurus:'NAPAS NAGA',jc:['#ffd84d','#ff3b1f'],curl:4,players:[
  P('Reno','Kapten Naga',9,9,8,6,{skin:S.kuning,hair:'long',hc:'#1c1412',band:'#ffc93c',shoe:'#ffc93c'}),
  P('Kevin','Bayangan',10,7,9,4,{skin:S.terang,hair:'mohawk',hc:'#d23c2a',shoe:'#ffffff'}),
  P('Tigor','Karang',7,8,5,9,{skin:S.gelap,hair:'bald',hc:'#1c1412',big:1.2,beard:true,shoe:'#e2382f'}),
  P('Leo','Sisik Baja',7,6,6,10,{skin:S.sawo,hair:'cap',hc:'#1c1412',cap:'#ffc93c',shoe:'#30303c'})]},
];
