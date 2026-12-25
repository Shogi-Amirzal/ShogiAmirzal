# simpan hasil render ke games/muat-img (webp)
from PIL import Image
import glob,os
O='/tmp/ml/o/';D='/home/claude/shogiamirzal/games/muat-img/'
K={'gaspol':'gp','tarkam':'tk','life':'lf','farm':'fm','zombie':'zt'}
for g,k in K.items():
    t=0
    for f in sorted(glob.glob(O+g+'-*.png')):
        n=os.path.basename(f)[len(g)+1:-4];m=Image.open(f)
        if n=='bg':
            print(g,m.size,'warna bawah',m.resize((1,m.height),Image.BOX).getpixel((0,m.height-3)));m.save(D+k+'-bg.webp',quality=80,method=6)
        else:
            if g in('gaspol','life'):m=m.resize((m.width*400//440 if g=='gaspol' else m.width*400//420,400),Image.LANCZOS)
            N=max(1,round(m.width/m.height));q=m.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox()[3];dy=round(m.height*.915)-q
            t2=Image.new('RGBA',m.size,(0,0,0,0));t2.paste(m,(0,dy));print(n,'atas',t2.getchannel('A').getbbox()[1],end=' ');m=t2
            m.save(D+k+'-'+n+'.webp',quality=80,method=6)
        t+=os.path.getsize(D+k+'-'+n+'.webp')
    print(g,t//1024,'KB total, bg',os.path.getsize(D+k+'-bg.webp')//1024)
