from PIL import Image
import glob,os,json
O='/tmp/ml/o/';D='/home/claude/shogiamirzal/games/muat-img/'
tot={}
def sv(g,k,n,q=74,w=None):
    m=Image.open(O+g+'-'+n+'.png')
    if m.getextrema()[3][0]==255:m=m.convert('RGB')
    if w:m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS)
    f=D+k+'-'+n+'.webp';m.save(f,quality=q,method=6);tot[k+'-'+n]=os.path.getsize(f)//1024
def rapi(g,k,n):  # telapak di 91,5% tinggi
    m=Image.open(O+g+'-'+n+'.png');N=round(m.width/m.height);m=m.resize((400*N,400),Image.LANCZOS)
    q=m.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox()[3];t=Image.new('RGBA',m.size,(0,0,0,0));t.paste(m,(0,366-q));f=D+k+'-'+n+'.webp';t.save(f,quality=78,method=6);tot[k+'-'+n]=os.path.getsize(f)//1024
for f in glob.glob(D+'*'):
    if os.path.basename(f)[:3] in('tk-','fm-','zt-','lf-','gp-') and 'bola' not in f:os.remove(f)
sv('gaspol','gp','bg',78);sv('life','lf','bg',78);sv('life','lf','roda',82);sv('life','lf','jarum',82)
for i in range(10):rapi('gaspol','gp','v%d'%i)
for i in range(4):rapi('life','lf','m%d'%i)
sv('tarkam','tk','lap',72);[sv('tarkam','tk',n) for n in('kiper','s-ucok','s-sari','s-putri','s-jago')]
sv('farm','fm','lad',72);[sv('farm','fm',n) for n in json.load(open(O+'farm-info-all.json'))]
sv('zombie','zt','jal',74);[sv('zombie','zt',n) for n in json.load(open(O+'zombie-info.json'))]
print(tot,sum(tot.values()))
