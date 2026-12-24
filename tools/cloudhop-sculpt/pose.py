import sys,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
import cv2,numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('',0),functools.partial(H,directory='/home/claude/sculpt'));threading.Thread(target=sv.serve_forever,daemon=True).start()
# pose.py out.jpg "pose:t[:f],..." hero...
C=[dict(p=c.split(':')[0],t=float(c.split(':')[1]),fly=c.endswith(':f')) for c in sys.argv[2].split(',')];S=int(1500/len(C))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1600,'height':S+20});pg.on('pageerror',lambda e:print('PE',e));pg.goto(f'http://localhost:{sv.server_port}/pose.html');pg.wait_for_function('window.ok');I=[]
    for h in sys.argv[3:]:
        pg.evaluate(f"sheet('out/{h}.glb','{h.split('_')[0]}',{json.dumps(C)},{S})");I.append(cv2.imdecode(np.frombuffer(pg.locator('#c').screenshot(),np.uint8),1))
    cv2.imwrite(sys.argv[1],np.vstack(I));b.close()
