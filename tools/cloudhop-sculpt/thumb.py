from playwright.sync_api import sync_playwright
import http.server,threading,functools,base64
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('',0),functools.partial(H,directory='/home/claude/sculpt'));threading.Thread(target=sv.serve_forever,daemon=True).start()
import cv2,numpy as np
V={'wolf_d':[24,5,2.05,.78],'wolf_e':[24,5,2.05,.78],'wolf_f':[24,5,2.05,.78],'elephant_a':[14,5,2.5,.82],'elephant_b':[14,5,2.5,.82],'elephant_c':[14,5,2.6,.84],'bear':[22,5,1.95,.74],'whale_a':[30,8,2.5,.38],'whale_b':[30,8,2.4,.42],'whale_c':[30,8,2.6,.34],'turtle_a':[22,6,1.75,.64],'turtle_b':[22,6,1.75,.64],'turtle_c':[22,6,1.75,.64],'dragon_a':[26,4,2.3,.80],'dragon_b':[26,4,2.3,.84],'dragon_c':[26,4,2.5,.88]}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':600,'height':600})
    pg.route('**/studio.html',lambda r:r.fulfill(body=open('studio.html').read().replace("antialias:true","antialias:true,alpha:true").replace("s.background=new THREE.Color('#a9d3e8');","").replace("s.add(f);",""),content_type='text/html'))
    pg.goto(f'http://localhost:{sv.server_port}/studio.html');pg.wait_for_function('window.ok')
    pg.evaluate("shot('out/bear.glb',[[0,5,3,.5]],512)")
    for h,v in V.items():
        pg.evaluate(f"shot('out/{h}.glb',[{v}],512)");d=base64.b64decode(pg.evaluate("c.toDataURL()").split(',')[1]);im=cv2.imdecode(np.frombuffer(d,np.uint8),-1);im=cv2.resize(im,(144,144),interpolation=cv2.INTER_AREA);cv2.imwrite(f'/home/claude/shogiamirzal/games/cloudhop-desa/hero/{h}.png',im)
    b.close()
