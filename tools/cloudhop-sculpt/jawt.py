import sys,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
import cv2,numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('',0),functools.partial(H,directory='/home/claude/sculpt'));threading.Thread(target=sv.serve_forever,daemon=True).start()
import cv2
S=380
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1600,'height':S+20});pg.on('pageerror',lambda e:print('PE',e));pg.goto(f'http://localhost:{sv.server_port}/jaw.html');pg.wait_for_function('window.ok');I=[]
    for h,y,a in(('lion_i',.70,.5),('wolf_h',.74,.44),('bear_f',.70,.46),('dragon_a',.80,.46)):
        pg.evaluate(f"jaw('out/{h}.glb',[[0,30,2,{y}],[{a},30,2,{y}],[{a},0,6,{y}],[{a},80,2,{y}]],{S})");I.append(cv2.imdecode(np.frombuffer(pg.locator('#c').screenshot(),np.uint8),1))
    cv2.imwrite(sys.argv[1],np.vstack(I));b.close()
