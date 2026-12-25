from PIL import Image
d='/home/claude/shogiamirzal/games/muat-img/';N={'cat':'lion','elephant':'mammoth'}
for k in('cat','dragon','whale','wolf','bear','elephant','turtle','owl'):
    S=Image.new('RGBA',(640,320))
    for i in(0,1):S.paste(Image.open('/tmp/sp_%s%d.png'%(k,i)).resize((320,320),Image.LANCZOS),(i*320,0))
    S.save(d+'ch-%s.webp'%N.get(k,k),quality=80,method=6)
def sv(n,o,w,q=82):
    m=Image.open('/tmp/sp_%s.png'%n);m=m.resize((w,m.height*w//m.width),Image.LANCZOS);m.save(d+'ch-%s.webp'%o,quality=q,method=6)
for i in range(1,5):sv('p%d'%i,'p%d'%i,440)
sv('i1','i1',440);sv('i2','i2',440);sv('bl','bl',200);sv('aw','aw',560,92);sv('dd','dd',160)
