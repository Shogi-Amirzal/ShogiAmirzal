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
async def mm():
    async with async_playwright() as p:
        x=await p.chromium.launch();q=await x.new_page(viewport={'width':512,'height':512})
        for n,h in LH.items(): await q.set_content('<body style="margin:0">'+h);await q.wait_for_timeout(200);await q.screenshot(path=f'o/ik-{n}.png')
        I={'Z1':pot('iZ1',200,30,300),'Z2':pot('iZ2',225,50,250),'Z3':pot('iZ3',215,20,270),'H1':pot('iH1',250,58,196),'H2':pot('iH2',196,12,300),'H3':pot('iH3',217,0,330) if False else pot('iH3',205,0,320) ,'G':pot('iG1',150,0,392),'C':pot('cH1',285,25,300),'T':pot('tS1',205,65,250)}
        for n,i in I.items(): i.save(f'o/ik-{n}.png')
        kt=lambda n,l='':f'<div style="width:200px;display:grid;justify-items:center;gap:14px"><img src="{b(f"o/ik-{n}.png")}" style="width:160px;height:160px;border-radius:36px"><div style="display:flex;gap:12px;align-items:center"><img src="{b(f"o/ik-{n}.png")}" style="width:52px;height:52px;border-radius:12px"><b style="font:700 26px sans-serif;color:#fff">{l}</b></div></div>'
        br=lambda t,L:f'<div style="display:flex;align-items:center;margin-bottom:34px"><b style="width:170px;font:700 24px sans-serif;color:#fff">{t}</b>'+''.join(kt(a,l) for a,l in L)+'</div>'
        H='<body style="margin:0;background:linear-gradient(#33506b,#1d2b3d);padding:36px 40px;width:800px">'+br('ZOMBIE!',[('Z1','A'),('Z2','B'),('Z3','C')])+br('HARVEST!',[('H1','A'),('H2','B'),('H3','C')])+br('LIFE!',[('L1','A'),('L2','B'),('L3','C')])+br('GASPOL!<br>CLOUD!<br>TARKAM!',[('G',''),('C',''),('T','')])
        q=await x.new_page(viewport={'width':880,'height':1120},device_scale_factor=1.6);await q.set_content(H);await q.screenshot(path='kirim/ikon-opsi.png');await x.close()
asyncio.run(mm())
