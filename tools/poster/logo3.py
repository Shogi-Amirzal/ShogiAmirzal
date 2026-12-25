import base64,asyncio
from playwright.async_api import async_playwright
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
CS="<style>"+"".join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b('o/'+f+'.woff2')})}}" for n,f,w in(('L','lilita',400),('O','ops',400),('B','baloo',800)))+"body{margin:0}div{position:absolute;white-space:nowrap}</style>"
def kiri(k,l,f,z,c,x,y,w=400,ls=.0):
    return f'<div style="left:{x}px;top:{y}px;color:{c}"><p style="margin:0;font:{w} {z}px/1 {f};letter-spacing:{ls}em">{k}</p><p style="margin:{0 if f=='B' else z*.14}px 0 0 {z*.05}px;font:400 26px/1 {"O" if f=="O" else "L"};letter-spacing:.6em">{l}</p></div>'
def tengah(k,l,z,c,y):
    return f'<div style="left:0;right:0;top:{y}px;text-align:center;color:{c}"><p style="margin:0;font:400 {z}px/1 L;letter-spacing:.01em">{k}</p><p style="margin:{z*.1}px 0 0;font:400 25px/1 L;letter-spacing:.6em;text-indent:.6em">{l}</p></div>'
def belah(t,a,c1,c2,k,l,z,x,y): # huruf berganti warna tepat di garis belah
    T=lambda c,cl:f'<div style="inset:0;clip-path:{cl}"><div style="left:{x}px;top:{y}px;color:{c}"><p style="margin:0;font:400 {z}px/1 L">{k}</p><p style="margin:{z*.1}px 0 0 {z*.05}px;font:400 26px/1 L;letter-spacing:.6em">{l}</p></div></div>'
    return T(c1,f'polygon(0 0,{t}% 0,{a}% 100%,0 100%)')+T(c2,f'polygon({t}% 0,100% 0,100% 100%,{a}% 100%)')
W='#fff3df'
J=[('Q-zombietown','VZ1',kiri('ZOMBIE!','TOWN','O',104,W,64,296)),('Q-zombietown-2','VZ2',kiri('ZOMBIE!','TOWN','O',104,W,64,296)),('Q-zombietown-3','VZ3',kiri('ZOMBIE!','TOWN','O',104,W,64,296)),
('Q-cloudhop','VC1',kiri('CLOUD!','HOP','L',158,'#fff',64,56)),('Q-cloudhop-2','VC2',kiri('CLOUD!','HOP','L',158,'#fff',64,56)),('Q-cloudhop-3','VC3',kiri('CLOUD!','HOP','L',158,'#fff',64,56)),
('Q-farm-hd','VH1',tengah('HARVEST!','TOWN',118,'#3f6b1c',46)),('Q-farm-hd-2','VH2',tengah('HARVEST!','TOWN',118,'#6b3f7d',46)),('Q-farm-hd-3','VH3',tengah('HARVEST!','TOWN',118,'#1f6b5a',46)),
('Q-tarkam','VT1',belah(56.4,37.9,'#d8321f',W,'TARKAM!','STREET',178,60,448)),('Q-tarkam-2','VT2',tengah('TARKAM!','STREET',112,W,26)),('Q-tarkam-3','VT3',belah(56.2,37.7,W,W,'TARKAM!','STREET',136,60,60)),
('Q-life-2','VL2',kiri('LIFE!','SIMULATION','B',210,W,64,220,800,-.02)),('Q-life-3','VL3',kiri('LIFE!','SIMULATION','B',210,W,64,220,800,-.02))]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,s,h in J:
            await pg.set_content(CS+f'<img src="data:image/png;base64,{b("o/"+s+".png")}" style="display:block;width:1280px;height:720px">'+h);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
