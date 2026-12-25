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
A1=BL+disc(900,846,290,0)+mb(3,410,695,190)+jd(62,300,214)
A2=disc(905,360,212)+panah(905,128)+''.join(muka(n,905+290*math.cos(math.radians(-67.5+i*45)),360+290*math.sin(math.radians(-67.5+i*45)),112) for i,n in enumerate(N))+jd(62,96,200)+mb(3,450,56,372)
A3=disc(120,360,430,90)+mb(3,560,640,318)+jd(640,70,220)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,h in(('L1',A1),('L2',A2),('L3',A3)):
            await pg.set_content(CS+h);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(300);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
