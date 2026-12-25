import base64,asyncio
from playwright.async_api import async_playwright
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
CS="<style>"+"".join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b('o/'+f+'.woff2')})}}" for n,f,w in(('L','lilita',400),('O','ops',400),('B','baloo',800)))+"body{margin:0}div{position:absolute;white-space:nowrap}</style>"
def kiri(k,l,f,z,c,x,y,w=400,ls=.0):
    return f'<div style="left:{x}px;top:{y}px;color:{c}"><p style="margin:0;font:{w} {z}px/1 {f};letter-spacing:{ls}em">{k}</p><p style="margin:{0 if f=='B' else z*.14}px 0 0 {z*.05}px;font:400 38px/1 {"O" if f=="O" else "L"};letter-spacing:.34em">{l}</p></div>'
def tengah(k,l,z,c,y):
    return f'<div style="left:0;right:0;top:{y}px;text-align:center;color:{c}"><p style="margin:0;font:400 {z}px/1 L;letter-spacing:.01em">{k}</p><p style="margin:{z*.1}px 0 0;font:400 38px/1 L;letter-spacing:.34em;text-indent:.34em">{l}</p></div>'
def belah(t,a,c1,c2,k,l,z,x,y): # huruf berganti warna tepat di garis belah
    T=lambda c,cl:f'<div style="inset:0;clip-path:{cl}"><div style="left:{x}px;top:{y}px;color:{c}"><p style="margin:0;font:400 {z}px/1 L">{k}</p><p style="margin:{z*.1}px 0 0 {z*.05}px;font:400 38px/1 L;letter-spacing:.34em">{l}</p></div></div>'
    return T(c1,f'polygon(0 0,{t}% 0,{a}% 100%,0 100%)')+T(c2,f'polygon({t}% 0,100% 0,100% 100%,{a}% 100%)')
W='#fff3df'

K=lambda k,s,f,z,c,x=52,y=38:kiri(k,s,f,z,c,x,y)
def lereng(id,P,w,c,o=.95):
    (a,b),(m,n),(d,e)=P
    return f'<svg style="position:absolute;left:0;top:0" width="1280" height="720"><defs><linearGradient id="{id}" gradientUnits="userSpaceOnUse" x1="{a}" y1="{b}" x2="{d}" y2="{e}"><stop offset="0" stop-color="{c}" stop-opacity="0"/><stop offset="1" stop-color="{c}" stop-opacity="{o}"/></linearGradient></defs><path d="M{a} {b}Q{m} {n} {d} {e}" fill="none" stroke="url(#{id})" stroke-width="{w}"/></svg>'
J=[('N-zombietown-3','zH4',K('ZOMBIE!','TOWN','O',96,'#3a1a14',48,40)),('N-cloudhop-3','cH9',K('CLOUD!','HOP','L',138,'#fff'))]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,s,h in J:
            await pg.set_content(CS+f'<img src="data:image/png;base64,{b("o/"+s+".png")}" style="display:block;width:1280px;height:720px;{'transform:scale(1.035);transform-origin:50% 0;' if o.startswith('N-zombie') else ''}">'+h);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
