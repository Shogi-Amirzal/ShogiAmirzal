# Mengemas rumah, kincir, pohon, dll. dari halaman utama (games/cloudhop/home/world.js, three r160)
# menjadi berkas biner ringan games/cloudhop/village.bin untuk papan game (three r128).
# Jalankan: python3 pack.py  (butuh playwright + server lokal di folder repo port 8765 + meshoptimizer di /tmp/pk)
import json,re,subprocess
from playwright.sync_api import sync_playwright
R='/home/claude/shogiamirzal/games/cloudhop/'
core=open(R+'home/core.js').read().replace("'../vendor/","'/games/cloudhop/vendor/").replace("export function H(x,z){","export function H(x,z){return 0;")
w=open(R+'home/world.js').read()
for a,b in(("y=H(x,z)-.1,m=mat(x,y,z,.42)","y=0,m=mat(x,y,z,0)"),("m=mat(x,y,z,.3);ao(x,z,.85","m=mat(x,y,z,0);ao(x,z,.85")):
    assert w.count(a)==1,a;w=w.replace(a,b)
w=w.replace("const[x,z]=MILL,","const[x,z]=[0,0],")
w+="\nexport{house,mill,fence,lamp,hay,well,stall,cart,balloon,mkSheep,crown,CR,PINE,BU,stones,gable,roof,ST,WD,PL};"
js="""import*as W from'./w.js';import{THREE,Bd,box,cyl,tor,sph,lump,lathe}from'./core.js';
const O={},sc=new THREE.Scene();function put(n,b,x){const g=b.isBufferGeometry?b:b.geo(),A=g.attributes;O[n]={p:[...A.position.array],n:[...A.normal.array],c:A.color?[...A.color.array]:null,f:[...A.fx.array],u:A.uv?[...A.uv.array]:null,...(x||{})}}
const HS=[{w:3,d:2.3,h:1.35,roof:['#e07a4b','#cf6a40','#eb8c5a'],door:'#4d9a8a',sh:'#4d9a8a',dx:-.55,ivy:1},{w:3.2,d:2.4,h:1.45,roof:['#5b8fd0','#4b7ec0','#6da0dc'],door:'#d8573f',sh:'#d8573f',wall:'#fdf4e4'},{w:2.6,d:2.1,h:1.25,roof:['#8a6cc4','#7a5cb4','#9b7dd4'],door:'#f0a63c',sh:'#f0a63c',wall:'#fff1dc',dx:.5},{w:2.6,d:2.1,h:1.25,roof:['#54a88f','#46977f','#66ba9f'],door:'#8a5a3a',sh:'#f0a63c'}];
HS.forEach((h,i)=>{W.BU.length=0;W.smokes.length=0;const b=new Bd();W.house(b,{x:0,z:0,r:0,...h});put('house'+i,b,{bu:W.BU.map(q=>[...q]),sm:W.smokes[0].toArray()})});
{const b=new Bd(),s=new THREE.Scene();W.spin.length=0;W.mill(b,s);put('mill',b);const m=W.spin[0].children[0];put('sail',m.geometry,{at:[0,4.12,1.66]})}
const one=(n,f)=>{const b=new Bd();f(b);put(n,b)};one('well',b=>W.well(b,0,0));one('stall',b=>W.stall(b,0,0,0));one('cart',b=>W.cart(b,0,0,0));one('lamp',b=>W.lamp(b,0,0));one('hay',b=>{W.hay(b,0,0,.4);W.hay(b,.95,.25,0,1);W.hay(b,.35,-.85,1.5)});one('fence',b=>W.fence(b,[[-1.3,0],[1.3,0]]));
put('balloon',W.balloon().children[0].geometry);{const s=W.mkSheep(0);put('sheep',s.b.geometry);put('sheepH',s.h.geometry)}
one('pad',b=>{b.add(lathe([[0,-.25],[.86,-.25],[.9,0],[.86,.075],[.79,.11],[0,.11]],28),'#e9dcc0',0,0,0,{g:.72})});
one('ring',b=>{for(let k=0;k<10;k++){const a=k/10*6.283,R=1+Math.sin(k*5)*.05;b.add(lump(1,1,.2,k%4+1),W.ST[k%4],Math.cos(a)*R,.02,Math.sin(a)*R,{s:[.13+.03*Math.sin(k*3),.08,.12],ry:a,j:.15})}});
one('rock',b=>b.add(lump(1,1,.2,2),W.ST[2],0,.3,0,{s:[1.2,.8,1],j:.1,g:.7}));
one('post',b=>{b.add(cyl(.12,.15,2.7,12),W.PL,0,1.3,0,{g:.8});b.add(sph(.19,14),'#ffd166',0,2.78,0);b.add(cyl(.28,.34,.3,12),W.ST[0],0,.1,0)});one('hoop',b=>{for(let i=0;i<5;i++)b.add(tor(.135,.05,6.2832,14),'#ffffff',0,.35+i*.5,0,{rx:Math.PI/2,g:1})});
for(let v=0;v<3;v++){put('crown'+v,W.crown(W.CR[v],130,.70));one('trunk'+v,b=>{b.add(cyl(.09,.17,1.7,8),'#7d5136',0,.8,0,{g:.7});for(const q of[-1,1])b.add(cyl(.04,.07,.7,6),'#7d5136',q*.22,1.45,0,{rz:-q*.65});for(let k=0;k<4;k++){const a=k/4*6.283;b.add(cyl(.02,.075,.4,5),'#74492f',Math.cos(a)*.17,.05,Math.sin(a)*.17,{rz:-Math.cos(a),rx:Math.sin(a)})}W.CR[v].forEach(o=>b.add(sph(1,8),['#46863a','#5c9040','#b96a86'][v],o[0],o[1],o[2],{s:o[3]*.74}))})}
put('bush',W.crown([[0,.5,0,.95]],34,.8));one('bushc',b=>b.add(lump(1,1,.13,2),'#3f7f38',0,.5,0,{s:.86,g:.55}));
window.OUT=JSON.stringify(O);"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:400]));pg.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
    for n,t in(('core.js',core),('w.js',w.replace("'./core.js'","'./core.js'")),('main.js',js)):pg.route(re.compile('/pk/'+re.escape(n)+'$'),(lambda t:lambda r:r.fulfill(body=t,content_type='application/javascript'))(t))
    pg.route(re.compile(r'/pk/\?q'),lambda r:r.fulfill(body='<canvas></canvas><script>globalThis.__lapang=1</script><script type=module src=main.js></script>',content_type='text/html'))
    pg.goto('http://localhost:8765/pk/?q=high',wait_until='commit');pg.wait_for_function('window.OUT',timeout=170000);open('/tmp/pk/raw.json','w').write(pg.evaluate('window.OUT'));b.close()
r=subprocess.run('cp %s /tmp/pk/ && cd /tmp/pk && node pack.mjs'%__file__.replace('pack.py','pack.mjs'),shell=True,capture_output=True,text=True);print(r.stdout,r.stderr[:900])
