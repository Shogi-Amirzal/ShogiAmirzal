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
J=[('K1','cH1',K('CLOUD!','HOP','L',138,'#fff')),('K2','cH2',K('CLOUD!','HOP','L',138,'#fffaf0')),('K3','cH3',K('CLOUD!','HOP','L',138,'#fff')),
('U1','tV1',K('TARKAM!','STREET','L',104,W,52,26)+lereng('a',((1310,600),(1225,410),(1118,312)),54,'#ffffff',.6)+lereng('b',((1310,560),(1215,350),(1122,268)),6,'#ffffff')+lereng('c',((1290,660),(1205,450),(1098,340)),6,'#ffffff')),('U2','tV2',K('TARKAM!','STREET','L',126,W,52,40)),('U3','tV3',K('TARKAM!','STREET','L',126,W,52,40)+lereng('a',((905,432),(800,372),(672,396)),120,'#ffe9c4',.75)+lereng('b',((900,405),(810,318),(655,318)),8,'#ffffff')+lereng('c',((905,465),(810,466),(668,478)),8,'#ffffff')),
('H1','o3a',K('HARVEST!','TOWN','L',98,'#fffaf0',52,42)),('H2','h4c',K('HARVEST!','TOWN','L',118,'#17586e',52,44)),('H3x','o2b',tengah('HARVEST!','TOWN',126,'#fff1d2',22)),
('N-zombietown-2','zX',K('ZOMBIE!','TOWN','O',96,W,48,40)),('N-zombietown-3','zH1',K('ZOMBIE!','TOWN','O',96,'#3a1a14',48,40)),
('N-life-3','n-lP2',tengah('LIFE!','SIMULATION',150,'#fff',30).replace('400 150px/1 L','800 150px/1 B')),('N-tarkam-2','n-tP2',tengah('TARKAM!','STREET',98,'#8f1d18',14))]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,s,h in J:
            await pg.set_content(CS+f'<img src="data:image/png;base64,{b("o/"+s+".png")}" style="display:block;width:1280px;height:720px;{'transform:scale(1.035);transform-origin:50% 0;' if o.startswith('N-zombie') else ''}">'+h);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
