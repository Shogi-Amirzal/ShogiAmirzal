import sys
from playwright.sync_api import sync_playwright
# python shot.py out.png hero... ; opsi dekat
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
import http.server,threading,functools
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('',0),functools.partial(H,directory='/home/claude/sculpt'));threading.Thread(target=sv.serve_forever,daemon=True).start()
hs=[a for a in sys.argv[2:] if a[0]!='-'];near='-n' in sys.argv;S=480 if len(hs)>1 else 640
V='[[30,14],[0,5],[90,5],[205,16]]' if not near else '[[28,8,1.7,.72],[0,4,1.7,.72],[75,6,1.7,.72]]'
import cv2,numpy as np
with sync_playwright() as p:
    b=p.chromium.launch(args=A);pg=b.new_page(viewport={'width':2600,'height':700});pg.on('pageerror',lambda e:print('PE',e));pg.goto(f'http://localhost:{sv.server_port}/studio.html');pg.wait_for_function('window.ok');I=[]
    for h in hs:
        print(h,pg.evaluate(f"shot('out/{h}.glb',{V},{S})"));I.append(cv2.imdecode(np.frombuffer(pg.locator('#c').screenshot(),np.uint8),1))
    cv2.imwrite(sys.argv[1],np.vstack(I));b.close()
