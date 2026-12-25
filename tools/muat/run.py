import sys,re,json,base64,io,os,mimetypes;sys.path.insert(0,'/tmp')
from pf import A
from playwright.sync_api import sync_playwright
from PIL import Image
G='/home/claude/shogiamirzal/games/'
g=sys.argv[1];page=sys.argv[2] if len(sys.argv)>2 else None  # page: buka game asli; tanpa page: hanya modul
js=open('/tmp/ml/%s.js'%(sys.argv[3] if len(sys.argv)>3 else g)).read()
IM='{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}'
def srv(r):
    u=r.request.url.split('localhost:8765')[1].split('?')[0]
    if u.endswith('/h.html'):return r.fulfill(body='<!DOCTYPE html><html><head><meta charset="utf-8"><script type="importmap">%s</script></head><body><canvas id="gl"></canvas></body></html>'%IM,content_type='text/html')
    if u=='/games/muat.js':return r.fulfill(body='',content_type='text/javascript')
    f='/home/claude/shogiamirzal'+u+('index.html' if u.endswith('/') else '')
    if not os.path.exists(f):return r.fulfill(status=404,body='')
    if f.endswith('.js') and '/vendor/' not in f and not '/cloudhop/' in f:
        t=open(f).read()
        if f.endswith('gaspol/js/gfx.js'):t=t.replace("canvas:document.getElementById('gl'),","canvas:document.getElementById('gl'),alpha:true,preserveDrawingBuffer:true,")
        k=u.split('/')[-1]
        return r.fulfill(body=t+"\n;(window.__E??={})['%s']=c=>eval(c);"%k,content_type='text/javascript')
    if f.endswith('zombietown/index.html'):
        t=open(f).read().replace("canvas:cv,antialias:","canvas:cv,alpha:true,preserveDrawingBuffer:true,antialias:");i=t.rindex('</script>');return r.fulfill(body=t[:i]+"\n;(window.__E??={})['z']=c=>eval(c);\n"+t[i:],content_type='text/html')
    r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
with sync_playwright() as p:
    b=p.chromium.launch(args=A);c=b.new_context(viewport={'width':640,'height':400});pg=c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:400]));pg.on('console',lambda m:errs.append(m.type+' '+m.text[:6000]) if m.type in('error','warning') and 'ReadPixels' not in m.text and '404' not in m.text else None)
    pg.route(re.compile('fonts.g|googletag|supabase.co|_vercel'),lambda r:r.abort())
    pg.route('**/localhost:8765/**',srv)
    pg.route('**/cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='/tmp/cdn/t/package/'+r.request.url.split('three@0.160.0/')[1].split('?')[0],content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
    pg.goto('http://localhost:8765/games/'+(page or g+'/h.html?q=high'));pg.set_default_timeout(400000)
    if page:pg.wait_for_function(open('/tmp/ml/%s.ready'%g).read())
    pg.add_script_tag(path='/tmp/ml/kit.js');pg.add_script_tag(path='/tmp/ml/pers.js')
    try:r=json.loads(pg.evaluate('(async()=>{'+js+'})()'))
    except Exception as e:print('GAGAL',str(e)[:900]);r={}
    print(errs[:6]);b.close()
os.makedirs('/tmp/ml/o',exist_ok=True);ims=[]
for k,(d,ov) in r.items():
    if k=='info':open('/tmp/ml/o/%s-info.json'%g,'w').write(d);continue
    m=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
    if ov: # haluskan sambungan: ujung kanan yang lebih dilebur ke ujung kiri
        o=int(ov);W=m.width-o;import numpy as np;a=np.asarray(m).astype('float32').copy();t=np.linspace(0,1,o)[None,:,None];a[:,:o]=a[:,:o]*t+a[:,W:W+o]*(1-t);a=np.concatenate([a[:,:W],a[:,:8]],1);m=Image.fromarray(a.round().astype('uint8'))
    m.save('/tmp/ml/o/%s-%s.png'%(g,k));ims.append((k,m))
if ims:
    rows=[];W=1800
    for k,m in ims:s=min(1,W/m.width);s=s if k.startswith('bg') else min(s,150/m.height);rows.append(m.resize((int(m.width*s),int(m.height*s))))
    S=Image.new('RGB',(W,2200),(130,185,235));x=y=h=0
    for m in rows:
        if x+m.width>W:x=0;y+=h+4;h=0
        S.paste(m,(x,y),m);x+=m.width+6;h=max(h,m.height)
    S.crop((0,0,W,y+h+4)).save('/tmp/ml/%s.png'%g)
