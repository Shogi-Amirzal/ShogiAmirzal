# tempel logo gaya baru (KATA! + pil) ke adegan tanpa logo
import base64,asyncio
from playwright.async_api import async_playwright
F='node_modules/@fontsource/%s/files/%s-latin-400-normal.woff2'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
# keluaran, sumber, kata, pil, ukuran, posisi, isi huruf, tepi, tepi gelap, pil bg, pil teks, font
G=('linear-gradient(#ffe45a,#ffb21f)','#2a1450','#170a30','#e0263c','#fff')
Z=('linear-gradient(#ffd9a0,#ff8a2e 55%,#d8321c)','#2a120c','#120503','#c81e1e','#fff')
T=('#fff','#4a2414','#2c1409','#ffc233','#4a2414')
C=('linear-gradient(#fff,#bfe4ff)','#5b46c9','#3d2c97','#ffd34f','#3d2c97')
H=('linear-gradient(#fff,#fff3c9 60%,#ffe79a)','#c2452b','#8f2f18','#ffd34f','#8f2f18')
L='left:44px;top:24px';R='right:44px;top:24px';M='left:0;right:0;top:16px;margin:auto;width:max-content'
J=[('S-tarkam','tQ1','TARKAM!','STREET',84,'left:30px;top:18px',T),('ZS','zH1','ZOMBIE!','TOWN',92,L,Z),('S-farm-hd','hH1','HARVEST!','TOWN',104,'left:0;right:0;top:12px;margin:auto;width:max-content',('linear-gradient(#fff,#fffbe6 60%,#fff0b8)','#2f7d3c','#1d5428','#ffd34f','#1d5428'))]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,s,k,l,z,pos,(f,a,d,pb,pt) in J:
            zo=o[0]=='Z';fn='B' if zo else 'A'
            t=lambda st:f'<span style="position:absolute;inset:0;{st}">{k}</span>'
            await pg.set_content(f"""<style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{b(F%('lilita-one','lilita-one'))})}}@font-face{{font-family:B;src:url(data:font/woff2;base64,{b(F%('black-ops-one','black-ops-one'))})}}body{{margin:0}}</style><img src="data:image/png;base64,{b('o/'+s+'.png')}" style="display:block;width:1280px;height:720px"><div style="position:absolute;{pos}"><div style="transform:rotate({0 if pos==M else -3}deg);text-align:center;display:grid;justify-items:center;padding:.1em"><div style="position:relative;font:400 {z}px/1.08 {fn};letter-spacing:.02em;white-space:nowrap;filter:drop-shadow(0 6px 12px #0006)">{t(f'top:.07em;color:{d};-webkit-text-stroke:.27em {d};stroke-linejoin:round;paint-order:stroke')}{t(f'color:{a};-webkit-text-stroke:.24em {a};paint-order:stroke')}<span style="position:relative;background:{f if 'grad' in f else f'linear-gradient({f},{f})'};-webkit-background-clip:text;color:transparent">{k}</span></div><div style="position:relative;margin-top:{z*.06}px;background:{pb};color:{pt};border:{z*.045}px solid {a};border-radius:99px;font:400 {z*.34}px/1 {fn};letter-spacing:.12em;padding:.32em .8em .3em .92em;filter:drop-shadow(0 4px 0 {d})">{l}</div></div></div>""")
            await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        CS="<style>@font-face{font-family:A;src:url(data:font/woff2;base64,"+b(F%('lilita-one','lilita-one'))+")}body{margin:0}</style>"
        for o,s in(('S-gaspol','gD1'),('S-gaspol-2','gD2'),('S-gaspol-3','gD3')):
            await pg.set_content(CS+f'<img src="data:image/png;base64,{b("o/"+s+".png")}" style="display:block;width:1280px;height:720px"><div style="position:absolute;left:0;right:0;bottom:30px;text-align:center;font:400 38px/1 A;letter-spacing:.36em;text-indent:.36em;color:#fff1dc">REM BLONG</div>');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
