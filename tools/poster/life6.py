import base64,asyncio,sys
from playwright.async_api import async_playwright
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
CS="<style>"+"".join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b('o/'+f+'.woff2')})}}" for n,f,w in(('L','lilita',400),('B','baloo',800)))+"body{margin:0;background:linear-gradient(#f0808f,#e4657b);width:1280px;height:720px;overflow:hidden;position:relative}.a{position:absolute}p{margin:0;white-space:nowrap}</style>"
I='/home/claude/shogiamirzal/games/life/img/';N=['rani','hijau','kirana','biru','putri','merah','mei','skate'];P={n:b(I+n+'-happy.jpg') for n in N};M=b('o/mobil.png')
def strip(ns,w,h,zoom,gap,sk=-9,r=26,pos='50% 40%'):
    return ''.join(f'<div style="position:relative;flex:0 0 {w}px;height:{h}px;overflow:hidden;transform:skewX({sk}deg);border-radius:{r}px"><div style="position:absolute;inset:0 -80px;transform:skewX({-sk}deg);background:url(data:image/jpeg;base64,{P[n]}) {pos}/{zoom}px no-repeat"></div></div>' for n in ns)
T=lambda z,x,y,al='left':f'<div class="a" style="left:{x}px;top:{y}px;color:#fff3df;text-align:{al}"><p style="font:800 {z}px/.8 B;letter-spacing:-.02em">LIFE!</p><p style="font:400 26px/1 L;letter-spacing:.6em;margin:{z*.02}px 0 0 {z*.05}px">SIMULATION</p></div>'
car=lambda w,x,y:f'<img class="a" src="data:image/png;base64,{M}" style="width:{w}px;left:{x}px;top:{y}px">'
A=f'<div class="a" style="left:-46px;top:-20px;display:flex;gap:12px">{strip(N,162,370,390,12)}</div>'+car(478,720,318)+T(220,70,452)
B=f'<div class="a" style="left:640px;top:-30px;display:flex;gap:14px">{strip(["biru","putri","merah","mei"],170,560,560,14,-9,30)}</div>'+car(500,650,312)+T(230,64,270)
C=f'<div class="a" style="left:0;right:0;top:64px;display:flex;gap:18px;justify-content:center">'+''.join(f'<div style="width:128px;height:128px;border-radius:50%;background:url(data:image/jpeg;base64,{P[n]}) 50% 30%/170px"></div>' for n in N)+'</div>'+car(540,650,258)+T(230,70,350)
RD=b('o/roda.png');rd=lambda w,x,y:f'<img class="a" src="data:image/png;base64,{RD}" style="width:{w}px;left:{x}px;top:{y}px">'
BL='<div class="a" style="left:0;right:0;top:44px;display:flex;gap:18px;justify-content:center">'+''.join(f'<div style="width:122px;height:122px;border-radius:50%;background:url(data:image/jpeg;base64,{P[n]}) 50% 30%/162px"></div>' for n in N)+'</div>'
CK=b('o/cakram.png')
def F(k,op):
    car2=f'<img class="a" src="data:image/png;base64,{b(f"o/mb{k}.png")}" style="width:440px;left:692px;top:404px">'
    ring=f'<div class="a" style="left:547px;top:226px;width:718px;height:718px;border-radius:50%;background:url(data:image/png;base64,{CK}) center/100%;opacity:{op};box-shadow:0 10px 40px #7a1f3055"></div><div class="a" style="left:906px;top:200px;width:0;height:0;border:14px solid transparent;border-top:40px solid #fff3df"></div>'
    return BL+ring+car2+f'<div class="a" style="left:62px;top:352px;color:#fff3df"><p style="font:800 214px/.8 B;letter-spacing:-.02em">LIFE!</p><p style="font:400 36px/1 L;letter-spacing:.36em;margin:10px 0 0 10px">SIMULATION</p></div>'

disc=lambda cx,cy,r,rot=0:f'<div class="a" style="left:{cx-r}px;top:{cy-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;background:url(data:image/png;base64,{CK}) center/100%;transform:rotate({rot}deg);box-shadow:0 12px 44px #7a1f3066"></div>'
panah=lambda cx,y,s=1:f'<div class="a" style="left:{cx-16}px;top:{y}px;width:0;height:0;border:16px solid transparent;border-top:44px solid #fff3df"></div>'
mb=lambda k,w,x,y,rot=0:f'<img class="a" src="data:image/png;base64,{b(f"o/mb{k}.png")}" style="width:{w}px;left:{x}px;top:{y}px;transform:rotate({rot}deg)">'
muka=lambda n,x,y,d:f'<div class="a" style="left:{x-d/2}px;top:{y-d/2}px;width:{d}px;height:{d}px;border-radius:50%;background:url(data:image/jpeg;base64,{P[n]}) 50% 30%/{d*1.32}px"></div>'
jd=lambda x,y,z:f'<div class="a" style="left:{x}px;top:{y}px;color:#fff3df"><p style="font:800 {z}px/.8 B;letter-spacing:-.02em">LIFE!</p><p style="font:400 {z*.168}px/1 L;letter-spacing:.36em;margin:{z*.05}px 0 0 {z*.05}px">SIMULATION</p></div>'
import math

RD2=lambda w,x,y:f'<img class="a" src="data:image/png;base64,{RD}" style="width:{w}px;left:{x}px;top:{y}px">'
sv=lambda s:f'<svg class="a" style="left:0;top:0" width="1280" height="720">{s}</svg>'
WR=['#e8413a','#f6a93b','#22b35a','#2f8fe0','#f4845f','#8f5fd0']
# A jalan melengkung, roda di sampingnya
jl='M-40 700 C 380 720 560 520 860 540 S 1240 600 1340 520'
A1=BL+sv(f'<path d="{jl}" fill="none" stroke="#c9485f" stroke-width="132" transform="translate(0,12)"/><path d="{jl}" fill="none" stroke="#5d4a5e" stroke-width="120"/><path d="{jl}" fill="none" stroke="#fff3df" stroke-width="7" stroke-dasharray="44 34"/>')+RD2(200,1010,322)+mb(3,400,590,262)+jd(62,240,196)
# B bukit
A2=sv('<circle cx="0" cy="0" r="0"/><path d="M-20 730 V640 C 260 560 520 470 820 500 S 1180 600 1300 590 V730Z" fill="#7cc46a"/><path d="M-20 730 V690 C 300 640 700 620 1300 680 V730Z" fill="#5fae52"/>')+BL+RD2(250,980,318)+mb(3,410,540,248)+jd(62,212,186)
# C jalur petak warna
def petak():
    import math
    P0,P1,P2,P3=(-60,560),(420,760),(700,380),(1340,560);o=''
    B=lambda t:[(1-t)**3*a+3*(1-t)**2*t*b_+3*(1-t)*t*t*c+t**3*d for a,b_,c,d in zip(P0,P1,P2,P3)]
    n=11
    for k in range(n):
        pts=[]
        for side in(1,-1):
            q=[]
            for m in range(9):
                t=(k+.03+.94*m/8)/n;x,y=B(t);x2,y2=B(t+.002);dx,dy=x2-x,y2-y;l=math.hypot(dx,dy);w=74
                q.append((x-dy/l*w*side,y+dx/l*w*side))
            pts+=q if side==1 else q[::-1]
        d=' '.join(f'{x:.0f},{y:.0f}' for x,y in pts);o+=f'<polygon points="{d}" fill="#b23f57" transform="translate(0,16)"/><polygon points="{d}" fill="{WR[k%6]}" stroke="#fff3df" stroke-width="7" stroke-linejoin="round"/>'
    return sv(o)
A3=BL+petak()+mb(3,400,560,236)+RD2(190,1040,226)+jd(62,232,190)
L2=f'<div class="a" style="inset:0;background:url(data:image/webp;base64,{b("/home/claude/shogiamirzal/games/life/img/dunia.webp")}) 50% 38%/138%"></div><div class="a" style="inset:0;background:linear-gradient(#0c5f7a00 40%,#0c5f7ad8 62%,#0b5168f2)"></div><div class="a" style="left:-70px;right:-70px;top:-14px;height:400px;display:flex;gap:10px">'+''.join(f'<div style="position:relative;flex:1;overflow:hidden;transform:skewX(-9deg);border-bottom:10px solid #fff3df;border-radius:0 0 22px 22px"><div style="position:absolute;inset:0 -60px;transform:skewX(9deg);background:url(data:image/jpeg;base64,{P[n]}) 50% 100%/390px no-repeat,url(data:image/jpeg;base64,{P[n]}) 50% 0/900% 3000%"></div></div>' for n in N)+'</div><div class="a" style="left:0;right:0;top:436px;text-align:center;color:#fff3df"><p style="font:800 206px/.8 B;letter-spacing:-.02em">LIFE!</p><p style="font:400 36px/1 L;letter-spacing:.36em;text-indent:.36em;margin-top:8px">SIMULATION</p></div>'
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,h in(('M1',A1),('M2',A2),('M3',A3),('N-life-2',L2)):
            await pg.set_content(CS+h);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(300);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
