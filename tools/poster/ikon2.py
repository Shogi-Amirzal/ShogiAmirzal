import base64,io,asyncio
from PIL import Image,ImageDraw
from playwright.async_api import async_playwright
k=1600/700
def pot(f,x,y,s): return Image.open(f'o/{f}.png').convert('RGB').crop(tuple(int(v*k) for v in(x,y,x+s,y+s))).resize((512,512),Image.LANCZOS)
I={'ZOMBIE! Town':pot('zIk',222,58,250),'HARVEST! Town':pot('b5B',352,52,220),'GASPOL! Rem Blong':pot('gE1',222,82,248),'CLOUD! Hop':pot('cH1',285,25,300),'TARKAM! Street':pot('tS1',205,65,250)}
g=Image.new('RGB',(1,512))
for y in range(512):
    t=y/511;g.putpixel((0,y),tuple(int(a+(b-a)*t) for a,b in zip((240,128,143),(226,96,120))))
L=g.resize((512,512));w=Image.open('o/cakram.png').convert('RGBA').resize((880,880),Image.LANCZOS);m=Image.new('L',(1760,1760),0);ImageDraw.Draw(m).ellipse((4,4,1756,1756),fill=255);m=m.resize((440,440),Image.LANCZOS)
sh=Image.new('L',(512,512),0);ImageDraw.Draw(sh).ellipse((36,50,476,490),fill=70)
from PIL import ImageFilter
L.paste((120,30,60),(0,0),sh.filter(ImageFilter.GaussianBlur(14)));L.paste(w.convert('RGB').resize((440,440),Image.LANCZOS),(36,36),m)
I['LIFE! Simulation']=L
O=['ZOMBIE! Town','HARVEST! Town','LIFE! Simulation','GASPOL! Rem Blong','CLOUD! Hop','TARKAM! Street']
def b(i):
    f=io.BytesIO();i.save(f,'PNG');return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
for n in O: I[n].save('o/ikon-'+n.split('!')[0].lower()+'.png')
R='/home/claude/shogiamirzal/';op=lambda p:Image.open(R+p).convert('RGB')
S={'ZOMBIE! Town':op('games/zombietown/icon-512.png'),'HARVEST! Town':op('apple-touch-icon.png'),'LIFE! Simulation':op('apple-touch-icon.png'),'GASPOL! Rem Blong':op('games/gaspol/icon-512.png'),'CLOUD! Hop':op('games/cloudhop/icon-512.png'),'TARKAM! Street':op('apple-touch-icon.png')}
br=lambda D,z:'<div style="display:flex;justify-content:space-between">'+''.join(f'<div style="width:200px;display:grid;justify-items:center;gap:12px;font:500 19px sans-serif;color:#fff"><img src="{b(D[n])}" style="width:{z}px;height:{z}px;border-radius:{z*.225}px">{n if z>100 else ""}</div>' for n in O)+'</div>'
T=lambda t:f'<p style="font:700 24px sans-serif;color:#fff;margin:0 0 20px 14px">{t}</p>'
H='<body style="margin:0;background:linear-gradient(#33506b,#1d2b3d);padding:40px;width:1320px">'+T('Sekarang')+br(S,150)+'<div style="height:44px"></div>'+T('Usulan')+br(I,150)+'<div style="height:30px"></div>'+br(I,56)
async def mm():
    async with async_playwright() as p:
        x=await p.chromium.launch();q=await x.new_page(viewport={'width':1400,'height':670});await q.set_content(H);await q.screenshot(path='kirim/ikon-usulan.png');await x.close()
asyncio.run(mm())
