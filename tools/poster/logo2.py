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
J=[('Z1','zX','ZOMBIE!','TOWN',96,L,Z),('C1','cA1','CLOUD!','HOP',104,L,C),('C3','cC2','CLOUD!','HOP',88,'right:30px;top:20px',C)]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.25)
        for o,s,k,l,z,pos,(f,a,d,pb,pt) in J:
            zo=o[0]=='Z';fn='B' if zo else 'A'
            t=lambda st:f'<span style="position:absolute;inset:0;{st}">{k}</span>'
            await pg.set_content(f"""<style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{b(F%('lilita-one','lilita-one'))})}}@font-face{{font-family:B;src:url(data:font/woff2;base64,{b(F%('black-ops-one','black-ops-one'))})}}body{{margin:0}}</style><img src="data:image/png;base64,{b('o/'+s+'.png')}" style="display:block;width:1280px;height:720px"><div style="position:absolute;{pos}"><div style="transform:rotate({0 if pos==M else -3}deg);text-align:center;display:grid;justify-items:center;padding:.1em"><div style="position:relative;font:400 {z}px/1.08 {fn};letter-spacing:.02em;white-space:nowrap;filter:drop-shadow(0 6px 12px #0006)">{t(f'top:.07em;color:{d};-webkit-text-stroke:.27em {d};stroke-linejoin:round;paint-order:stroke')}{t(f'color:{a};-webkit-text-stroke:.24em {a};paint-order:stroke')}<span style="position:relative;background:{f if 'grad' in f else f'linear-gradient({f},{f})'};-webkit-background-clip:text;color:transparent">{k}</span></div><div style="position:relative;margin-top:{z*.06}px;background:{pb};color:{pt};border:{z*.045}px solid {a};border-radius:99px;font:400 {z*.34}px/1 {fn};letter-spacing:.12em;padding:.32em .8em .3em .92em;filter:drop-shadow(0 4px 0 {d})">{l}</div></div></div>""")
            await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        A=f"<style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{b(F%('lilita-one','lilita-one'))})}}@font-face{{font-family:Q;font-weight:800;src:url(data:font/woff2;base64,{b('node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2')})}}body{{margin:0}}</style>"
        bg=lambda s:f'<img src="data:image/png;base64,{b("o/"+s+".png")}" style="display:block;width:1280px;height:720px">'
        z=165
        life=f'''<div style="position:absolute;left:52px;top:56px"><div style="font:800 {z}px/.8 Q;letter-spacing:-.01em;color:#fff;-webkit-text-stroke:{z*.2}px #e0262e;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #8e1219);transform:rotate(-3deg)">LIFE!</div><div style="display:inline-block;margin:{z*.12}px 0 0 {z*.12}px;background:#ffc62e;color:#3a2417;font:800 {z*.18}px/1 Q;letter-spacing:.12em;padding:{z*.06}px {z*.16}px {z*.03}px;border-radius:99px;transform:rotate(-3deg);box-shadow:0 5px 0 #b9760a">SIMULATION</div></div>'''
        X=[('L2','lS1',life)]+[(o,s,'<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font:400 27px/1 A;letter-spacing:.62em;text-indent:.62em;color:#fff1dc">REM BLONG</div>') for o,s in(('G1','gS1'),('G2','gS5'),('G3','gS4'))]
        for o,s,x in X:
            await pg.set_content(A+bg(s)+x);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(150);await pg.screenshot(path=f'o/{o}.png')
        await br.close()
asyncio.run(main())
