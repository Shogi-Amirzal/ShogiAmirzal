# Latar mini untuk LQ di games/muat.js. Jalankan setelah mengganti gambar latar: isi LQ langsung diperbarui.
import base64,io,os,re
from PIL import Image,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../games/');lq={}
for n in('zt-jal','fm-lad','tk-lap','gp-bg','lf-bg'):
    i=Image.open(R+'muat-img/'+n+'.webp');w=64
    if n.endswith('-bg'): i=i.resize((1,27),Image.BOX).resize((w,27))  # latar bergulir: rata kiri ke kanan supaya sambungannya tidak terlihat
    else: i=i.resize((w,round(w*i.height/i.width)),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.1))
    b=io.BytesIO();i.save(b,'WEBP',quality=80,method=6,alpha_quality=70);lq[n]=base64.b64encode(b.getvalue()).decode()
p=R+'muat.js';s=open(p,encoding='utf-8').read();s,k=re.subn(r'var LQ=\{.*?\};',lambda _:'var LQ={'+','.join("'%s':'%s'"%x for x in lq.items())+'};',s,count=1);assert k==1
open(p,'w',encoding='utf-8').write(s);print({k:len(v) for k,v in lq.items()})
