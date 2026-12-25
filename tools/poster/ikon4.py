import base64,io,asyncio
from PIL import Image
from playwright.async_api import async_playwright
k=1600/700
def pot(f,x,y,s): return Image.open(f'o/{f}.png').convert('RGB').crop(tuple(int(round(v*k)) for v in(x,y,x+s,y+s))).resize((512,512),Image.LANCZOS)
def b(i):
    if isinstance(i,str): return 'data:image/'+('jpeg' if i.endswith('jpg') else 'png')+';base64,'+base64.b64encode(open(i,'rb').read()).decode()
    f=io.BytesIO();i.save(f,'PNG');return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
LI='/home/claude/shogiamirzal/games/life/img/'
WR=['#e8413a','#f6a93b','#22b35a','#2f8fe0','#f4845f','#8f5fd0']
bg='position:relative;width:512px;height:512px;overflow:hidden;background:linear-gradient(#f0808f,#e2607a)'
import math
def jalur():
    o='';cx,cy,r1,r2=256,1010,560,690
    for i in range(-5,5):
        a0=math.radians(-90+i*9.4+.5);a1=math.radians(-90+(i+1)*9.4-.5)
        P=lambda r,a:f'{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}'
        o+=f'<path d="M{P(r2,a0)}A{r2} {r2} 0 0 1 {P(r2,a1)}L{P(r1,a1)}A{r1} {r1} 0 0 0 {P(r1,a0)}Z" fill="{WR[i%6]}" stroke="#fff3df" stroke-width="10" stroke-linejoin="round"/>'
    return f'<svg style="position:absolute;inset:0" width="512" height="512">{o}</svg>'
im=lambda s,w,x,y:f'<img src="{b(s)}" style="position:absolute;width:{w}px;left:{x}px;top:{y}px">'
LH={'L1':f'<div style="{bg}">{jalur()}{im("o/mb3.png",462,25,68)}</div>',
'L2':f'<div style="{bg};display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#fff3df">'+''.join(f'<div style="background:url({b(LI+n+"-happy.jpg")}) 50% 26%/340px"></div>' for n in('biru','putri','kirana','skate'))+'</div>',
'L3':f'<div style="{bg}">{im("o/mb3.png",880,-150,40)}</div>'}

R='/home/claude/shogiamirzal/games/'
aman=lambda h:h.replace(bg,bg+';background:none').replace('<div style="','<div style="transform:scale(.8);',1)
async def mm():
    async with async_playwright() as p:
        x=await p.chromium.launch();q=await x.new_page(viewport={'width':512,'height':512})
        L=LH['L1'];dalam=L[len(f'<div style="{bg}">'):-6]
        M=f'<div style="{bg}"><div style="position:absolute;inset:0;transform:scale(.8);transform-origin:50% 56%">{dalam.replace("range","range")}</div></div>'.replace('style="position:absolute;inset:0" width="512" height="512"','style="position:absolute;inset:0;overflow:visible" width="512" height="512"')
        for n,h in(('L',L),('Lm',M)): await q.set_content('<body style="margin:0">'+h);await q.wait_for_timeout(200);await q.screenshot(path=f'o/ik-{n}.png')
        await x.close()
    B=lambda n:Image.open(f'o/ik-{n}.png').convert('RGB')
    D={'zombietown':(pot('iZ2',225,50,250),pot('iZ2',194,22,312)),'farm-hd':(pot('iH1',250,58,196),pot('iH1',226,40,244)),'life':(B('L'),B('Lm')),'gaspol':(pot('iG1',150,0,392),pot('iG2',160,0,393)),'cloudhop':(pot('cH9',285,25,300),pot('cH9',262,2,362)),'tarkam':(pot('tS1',205,65,250),pot('tS1',172,34,316))}
    s=Image.new('RGB',(6*260,520),'#888')
    for k,(g,(a,m)) in enumerate(D.items()):
        a.save(R+g+'/ikon-512.png',optimize=True);m.save(R+g+'/ikon-aman-512.png',optimize=True)
        for w in(192,180):a.resize((w,w),Image.LANCZOS).save(R+g+f'/ikon-{w}.png',optimize=True)
        s.paste(a.resize((256,256)),(k*260,0))
        from PIL import ImageDraw
        mk=Image.new('L',(512,512),0);ImageDraw.Draw(mk).ellipse((51,51,461,461),fill=255);c=Image.new('RGB',(512,512),'#888');c.paste(m,(0,0),mk);s.paste(c.resize((256,256)),(k*260,262))
    s.save('o/c.jpg',quality=90)
asyncio.run(mm())
