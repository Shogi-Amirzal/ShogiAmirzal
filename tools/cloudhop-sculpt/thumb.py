from playwright.sync_api import sync_playwright
import http.server,threading,functools,base64
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('',0),functools.partial(H,directory='/home/claude/sculpt'));threading.Thread(target=sv.serve_forever,daemon=True).start()
import cv2,numpy as np
V={'lion_a':[24,5,2.45,.76],'lion_b':[24,5,2.25,.76],'lion_c':[24,5,2.3,.74],'wolf_a':[24,5,2.05,.78],'wolf_b':[24,5,2.05,.78],'wolf_c':[24,5,2.05,.78],'owl_a':[22,4,2.0,.66],'owl_b':[22,4,2.0,.64],'owl_c':[22,4,2.0,.66],'lion':[24,5,2.3,.74],'dragon':[26,4,2.1,.76],'whale':[38,8,2.35,.40],'wolf':[24,5,1.95,.76],'bear':[22,5,1.85,.72],'elephant':[14,5,2.2,.72],'turtle':[22,6,2.1,.70],'owl':[22,4,2.0,.74]}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':600,'height':600})
    pg.route('**/studio.html',lambda r:r.fulfill(body=open('studio.html').read().replace("antialias:true","antialias:true,alpha:true").replace("s.background=new THREE.Color('#a9d3e8');","").replace("s.add(f);",""),content_type='text/html'))
    pg.goto(f'http://localhost:{sv.server_port}/studio.html');pg.wait_for_function('window.ok')
    pg.evaluate("shot('out/bear.glb',[[0,5,3,.5]],512)")
    for h,v in V.items():
        pg.evaluate(f"shot('out/{h}.glb',[{v}],512)");d=base64.b64decode(pg.evaluate("c.toDataURL()").split(',')[1]);im=cv2.imdecode(np.frombuffer(d,np.uint8),-1);im=cv2.resize(im,(144,144),interpolation=cv2.INTER_AREA);cv2.imwrite(f'/home/claude/shogiamirzal/games/cloudhop-desa/hero/{h}.png',im)
    b.close()
