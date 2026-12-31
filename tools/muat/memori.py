# Pakai: python3 memori.py kini   (atau path muat.js lain untuk pembanding). Jaga di bawah ~100 MB per game.
# perkiraan memori lapisan gaya WebKit: ukuran tata letak x DPR^2 x 4 byte; lapisan >2048 dihitung seluas layar; canvas = piksel aslinya
import asyncio,threading,http.server,functools,sys
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8935),functools.partial(H,directory=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../..')));threading.Thread(target=sv.serve_forever,daemon=True).start()
J="""()=>{let t=0,n=0,k=0;for(const e of document.querySelectorAll('#muat *')){const c=getComputedStyle(e);if(e.tagName=='CANVAS'){t+=e.width*e.height*4;n++;k++;continue}
 if(e.tagName!='IMG'||c.visibility=='hidden'&&0)continue;const komp=c.animationName!='none'||c.willChange.includes('transform')||[...function*(p){while(p&&p.id!='muat'){yield p;p=p.parentElement}}(e.parentElement)].some(p=>getComputedStyle(p).animationName!='none');
 t+=e.naturalWidth*e.naturalHeight*4;if(!komp)continue;n++;const w=e.offsetWidth,h=e.offsetHeight;t+=(w>2048||h>2048)?Math.min(w,1700)*Math.min(h,800)*36:w*h*36}return[Math.round(t/1e6)+' MB',n+' lapisan',k+' canvas']}"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for v in sys.argv[1:]:
            for d in('zombie','tarkam','farm','life','gaspol','cloudhop'):
                c=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=3);q=await c.new_page();q.on('pageerror',lambda e:print('ERR',d,e))
                if v!='kini': await q.route('**/games/muat.js',lambda r:r.fulfill(path=v,content_type='text/javascript'))
                await q.route('**/uji.html',lambda r,_q,d=d:r.fulfill(content_type='text/html',body=f'<!DOCTYPE html><html><head><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><script src="/games/muat.js" data-g="{d}"></script></head><body><p id="load" class="on"></p></body></html>'))
                await q.goto('http://127.0.0.1:8935/uji.html');await q.wait_for_timeout(1500);print(v.split('/')[-1],d,await q.evaluate(J));await c.close()
        await b.close()
asyncio.run(m())
