# profil muat: kapan tampilan muncul, berapa program/tekstur dibuat sesudahnya, long task
import sys,time,json,re,os
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
INS=r'''
window.__L=[];const t0=performance.now;
for(const C of[self.WebGL2RenderingContext,self.WebGLRenderingContext]){if(!C)continue;const P=C.prototype;
 for(const k of['linkProgram','texImage2D','texSubImage2D','bufferData','generateMipmap']){const o=P[k];P[k]=function(...a){const s=performance.now(),r=o.apply(this,a);const e=performance.now();let z=0;if(k==='texImage2D'){z=(a.length>6?a[3]*a[4]:(a[5]&&(a[5].width||a[5].videoWidth)*(a[5].height))||0)}else if(k==='bufferData'){z=a[1]&&a[1].byteLength||0}__L.push([k,Math.round(s),Math.round(e-s),z]);return r}}}
try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__L.push(['long',Math.round(e.startTime),Math.round(e.duration),0]))).observe({entryTypes:['longtask']})}catch(e){}
'''
def ctx(b,w=1280,h=720,init=''):
    c=b.new_context(viewport={'width':w,'height':h});pg=c.new_page();pg.errs=[]
    pg.on('pageerror',lambda e:pg.errs.append('PE '+str(e)[:300]))
    pg.on('response',lambda r:pg.errs.append(r.url) if r.status>=400 and '_vercel' not in r.url else None)
    pg.route('**/cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='/tmp/cdn/t/package/'+r.request.url.split('three@0.160.0/')[1].split('?')[0],content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
    pg.route(re.compile('fonts.g|googletag|supabase.co'),lambda r:r.abort())
    pg.add_init_script(INS+init);return pg
def rep(pg,t0,t1=1e9):
    L=[x for x in pg.evaluate('__L') if t0<=x[1]<t1]
    f=lambda k:[x for x in L if x[0]==k]
    lt=f('long');return {'program':len(f('linkProgram')),'tex':len([x for x in f('texImage2D') if x[3]>4096]),'texMP':round(sum(x[3] for x in f('texImage2D'))/1e6,1),'bufMB':round(sum(x[3] for x in f('bufferData'))/1e6,1),'long>200':[(x[1],x[2]) for x in lt if x[2]>200][:12]}
