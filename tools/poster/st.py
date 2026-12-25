# studio: buka game asli, jalankan skrip adegan, simpan jepretan 1600x900. st.py game adegan.js [query] [W H DPR]
import asyncio,sys,re,os,mimetypes,base64,json
from playwright.async_api import async_playwright
ROOT='/home/claude/shogiamirzal';g,js=sys.argv[1],sys.argv[2];q=sys.argv[3] if len(sys.argv)>3 else 'q=high';W,H,D=(map(float,sys.argv[4:7]) if len(sys.argv)>6 else (1280,720,1.25))
FS='/home/claude/st/node_modules/@fontsource/'
def fontcss(u):
    out=''
    for fam,ws in re.findall(r'family=([^:&]+)(?::wght@([\d;.]+))?',u):
        n=fam.replace('+',' ');d=n.lower().replace(' ','-')
        for w in (ws or '400').split(';'):
            f=f'{FS}{d}/files/{d}-latin-{w}-normal.woff2'
            if os.path.exists(f):out+="@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,base64.b64encode(open(f,'rb').read()).decode())
    return out
async def srv(r):
    u=r.request.url.split('localhost:8765')[1].split('?')[0].split('#')[0]
    if u=='/games/muat.js':return await r.fulfill(body='',content_type='text/javascript')
    f=ROOT+u+('index.html' if u.endswith('/') else '')
    if u.startswith('/o/'):f='/home/claude/st'+u
    if not os.path.isfile(f):return await r.fulfill(status=404,body='')
    if f.endswith('.js') and '/vendor/' not in f and '/cloudhop/' not in f:
        t=open(f).read();t=re.sub(r'new THREE\.WebGLRenderer\(\{','new THREE.WebGLRenderer({preserveDrawingBuffer:true,',t)
        if f.endswith('kampungan.js'):t=t.replace("'#c96a82'","(globalThis.__MC||'#c96a82')")
        return await r.fulfill(body=t+"\n;(window.__E??={})['%s']=c=>eval(c);"%u.split('/')[-1],content_type='text/javascript')
    if f.endswith('cloudhop/index.html'):
        t=open(f).read();i=t.rindex('})();\n</script>');return await r.fulfill(body=t[:i]+"\nwindow.__C=c=>eval(c);\n"+t[i:],content_type='text/html')
    if f.endswith('zombietown/index.html') or f.endswith('farm-hd/index.html'):
        t=open(f).read();t=re.sub(r'new THREE\.WebGLRenderer\(\{','new THREE.WebGLRenderer({preserveDrawingBuffer:true,',t);t=t.replace("rr(b,'#c8281e',0,1.18,.705,.44,.13,.02,.005);rr(b,'#c8281e',0,1.18,.705,.13,.44,.02,.005);","rr(b,'#c8281e',-.15,1.18,.705,.11,.44,.02,.005);rr(b,'#c8281e',.15,1.18,.705,.11,.44,.02,.005);rr(b,'#c8281e',0,1.18,.705,.3,.11,.02,.005);") if os.environ.get('HELI_H') else t;i=t.rindex('</script>');return await r.fulfill(body=t[:i]+"\n;(window.__E??={})['z']=c=>eval(c);\n"+t[i:],content_type='text/html')
    await r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':int(W),'height':int(H)},device_scale_factor=D,service_workers='block');pg=await c.new_page()
        pg.on('pageerror',lambda e:print('PE',str(e)[:400],flush=True));pg.on('console',lambda m:print('LOG',m.text[:900],flush=True) if m.text.startswith('@') else None)
        async def snap(src,n):
            if os.environ.get('PRE'):await pg.add_style_tag(content='#LG{display:none!important}')
            await pg.screenshot(path=f'o/{os.environ.get("PRE","")}{n}.png',timeout=300000);print('snap',n,flush=True)
        await pg.expose_binding('snap',snap)
        await pg.route(re.compile('googletag|supabase.co|_vercel|gstatic'),lambda r:r.abort())
        async def fo(r):await r.fulfill(body=fontcss(r.request.url),content_type='text/css')
        await pg.route(re.compile('fonts.googleapis'),fo)
        await pg.route('**/localhost:8765/**',srv)
        await pg.route('**/cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='/home/claude/t/package/'+r.request.url.split('three@0.160.0/')[1].split('?')[0],content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
        await pg.goto(f'http://localhost:8765/games/{g}/?{q}',timeout=120000);pg.set_default_timeout(580000)
        try:print(await pg.evaluate('async()=>{const tunggu=t=>new Promise(r=>setTimeout(r,t)),sampai=async(f,t=90000)=>{const a=Date.now();while(!f()){if(Date.now()-a>t)throw "lama "+f;await tunggu(100)}};'+open(js).read()+'}'))
        except Exception as e:print('GAGAL',str(e)[:900])
        await b.close()
asyncio.run(main())
