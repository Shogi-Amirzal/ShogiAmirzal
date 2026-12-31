# Latar mini untuk LQ di games/muat.js. Jalankan setelah mengganti gambar latar: isi LQ langsung diperbarui.
import base64,io,os,re
from PIL import Image,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../games/');lq={}
GULIR={'gp-bg':(1.003716,2320),'lf-bg':(1.003899,2212)}  # r dan w dari dn di muat.js
for n in('zt-jal','fm-lad','tk-lap','gp-bg','lf-bg'):
    i=Image.open(R+'muat-img/'+n+'.webp');w=200
    if n in GULIR:  # latar bergulir: satu putaran + sambungan 90 px (sama dengan .lq .bg img di muat.js)
        r,L=GULIR[n];P=round(i.width/r);t=Image.new(i.mode,(P*2,i.height));[t.paste(i,(P*k,0)) for k in(1,0)];i=t.crop((0,0,round(P*(r+90/L)),i.height))
    i=i.resize((w,round(w*i.height/i.width)),Image.LANCZOS)
    b=io.BytesIO();i.save(b,'WEBP',quality=32,method=6,alpha_quality=70);lq[n]=base64.b64encode(b.getvalue()).decode()
p=R+'muat.js';s=open(p,encoding='utf-8').read();s,k=re.subn(r'var LQ=\{.*?\};',lambda _:'var LQ={'+','.join("'%s':'%s'"%x for x in lq.items())+'};',s,count=1);assert k==1
open(p,'w',encoding='utf-8').write(s);print({k:len(v) for k,v in lq.items()})
