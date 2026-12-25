# King Lion versi tegap: kaki panjang, leher dan pinggang terlihat, surai hanya di kepala + leher
from lions2 import *
import inspect
_src=inspect.getsource(lion3);_a=_src.index('    # muka:');_b=_src.index('    # massa surai')
_ns=dict(globals());exec('def _face(M,A,Cr,O,R,Br,H,N,rn,roar,noble,ir,brow,scar):\n'+_src[_a:_b],_ns);face=_ns['_face']
def place(M,i0,e0,c,k,dv):
    M.scale(i0,c,k,e0);dv=np.array(dv,float)
    for v in M.P[i0:]:
        v[9:12]+=dv;v[33:36]+=dv
        if int(v[0])==1:v[13:16]+=dv
    for E in M.eyes[e0:]:E['c']=E['c']+dv
    if getattr(M,'jaw',None) is not None:M.jaw=M.jaw+dv
def ring(M,rn,c,n,a0,a1,z0,rx,ry,L,w,out,back,grav,col,bone='head',lf=lambda a:1.,ph=0.,fl=.66,lift=0.,jit=.05,k=.007):
    # helai melingkar muka: sudut 0 = atas, 180 = dagu
    for i in range(n+1):
        a=a0+(a1-a0)*min(1,(i+ph)/n)
        if (i+ph)/n>1.001:continue
        for q in((1,-1) if a>.5 else (1,)):
            t=math.radians(a)+rn.uniform(-jit,jit)*(a>.5);S,C_=q*math.sin(t),math.cos(t);l=L*lf(a)*rn.uniform(.90,1.10)
            p=np.array(c)+np.array((rx*S,ry*C_,z0));d=np.array((S*out,C_*out+lift,-back),float);d/=np.linalg.norm(d);P=[p-d*w*.6]
            for u in(.38,.34,.34):
                p=p+d*l*u;P.append(p.copy());d=d+np.array((-S*.10,-grav,-back*.25));d/=np.linalg.norm(d)
            lock(M,P,w*rn.uniform(.93,1.07),col,bone,tip=.003,k=k,cs=.02,flat=(S*.45,C_*.45,1.),fl=fl,k0=.02,prof=(.80,1,.74))
def lion4(name,style,brow=.5,roar=0,noble=0,seed=5,scar=0,ir=('#ffc43a','#b8540a'),pal=None,A='#f4b04a',lean=1.):
    Cr,O,R,Br='#fff0d2','#e27a26','#8a3216','#3a1a12';M=Model(name);H='head';N='#3a1712';rn=random.Random(seed);M.tris=22000;M.lidcol=A
    c1,c2,c3,c4=pal;w=lean
    # badan PANJANG: jarak kaki depan ke belakang +60%, punggung lurus, dada dalam, pinggang ramping
    quad_bones(M,(.125,.36,.16),(.118,.35,-.44),(0,.62,.22),(0,.46,-.58),ry=.38,foot=.13)
    M.ell((0,.465,.09),(.172*w,.180,.200),A,.03);M.rc((0,.465,.04),.155*w,(0,.450,-.20),.128*w,A,.06);M.rc((0,.450,-.20),.128*w,(0,.445,-.44),.122*w,A,.07);M.ell((0,.430,-.43),(.142*w,.128,.150),A,.05)
    M.ell((0,.325,-.12),(.10,.070,.36),Cr,.8,op=2,cs=.04);M.rc((0,.52,.15),.152,(0,.70,.225),.130,A,.06)
    M.ell((.120*w,.465,.145),(.084,.135,.112),A,.045,'hipFL',m=1)
    M.chain([(.126*w,.41,.16),(.136*w,.255,.160),(.136*w,.165,.168),(.136*w,.075,.180)],[.094,.070,.061,.063],A,.045,lambda u:'hipFL' if u<.62 else 'footFL',3,m=1)
    M.ell((.114*w,.375,-.435),(.092,.150,.138),A,.05,'hipBL',m=1);M.chain([(.124*w,.30,-.405),(.130*w,.200,-.490),(.132*w,.135,-.490),(.132*w,.062,-.445)],[.084,.060,.050,.057],A,.03,lambda u:'hipBL' if u<.45 else 'footBL',3,m=1)
    for x,z,b,r in((.138*w,.202,'F',.086),(.133*w,-.422,'B',.081)):
        M.ell((x,.047,z+.012),(r,.049,r*1.18),A,.03,f'foot{b}L',m=1)
        for i in range(4):
            t=(i-1.5)/1.5;tx=x+t*.055;tz=z+.086-abs(t)*.019;M.ell((tx,.038,tz),(.026,.033,.037),A,.010,f'foot{b}L',m=1);M.chain([(tx,.040,tz+.024),(tx,.034,tz+.044),(tx,.012,tz+.056)],[.0100,.0082,.002],'#3a2a26',.004,f'foot{b}L',4,m=1,mat=0)
    M.chain([(0,.48,-.56),(0,.45,-.70),(0,.49,-.84),(0,.62,-.91)],[.042,.027,.023,.023],A,.03,'tail',5)
    for i in range(7):
        a=i/7*6.2832;c,s=math.cos(a),math.sin(a);lock(M,[(.010*c,.605+.01*s,-.905),(.050*c,.675,-.910+.046*s),(.052*c,.745,-.890+.050*s),(.016*c,.855+.02*s,-.845)],.037,gr3(c3(0),c2(.4),c1(.9)),'tail',tip=.003,k=.009,cs=.02)
    # kepala: wajah lama yang sudah disukai, dinaikkan dan sedikit dikecilkan supaya proporsinya tegap
    i0,e0=len(M.P),len(M.eyes);face(M,A,Cr,O,R,Br,H,N,rn,roar,noble,ir,brow,scar)
    M.ell((.165,.905,.225),(.060,.066,.038),A,.018,H,m=1,rot=(0,14,-24));M.ell((.171,.908,.264),(.036,.041,.021),'#6a3420',.010,H,5,m=1,op=1);M.ell((.169,.907,.250),(.040,.045,.029),'#8a4a30',1,H,0,m=1,op=2,rot=(0,14,-24))
    dv=(0,.075,.045);place(M,i0,e0,(0,.70,.20),.93,dv);hc=(0,.825,.250)
    M.ell((0,.805,.140),(.185,.185,.120),hexc(c3(.3)),.02,H,2);M.ell((0,.710,.050),(.165,.185,.135),hexc(c4(.3)),.05,H,2)
    return M,rn,hc
def g3(a,b,c):
    f=gr3(a,b,c);return lambda u:f(max(0,min(1,u)))
def bib(M,rn,c2,c3,L=1.):
    # jumbai dada: berhenti di atas kaki, tidak menutup badan
    for x,y,z,x1,y1,z1,w,c in((.150,.735,.130,.180,.545,.185,.056,c3),(.100,.745,.205,.125,.500,.262,.058,c3),(.045,.735,.240,.060,.455,.302,.056,c2),(0,.745,.255,0,.420,.318,.060,c2)):
        for q in((1,-1) if x else (1,)):lock(M,[(q*x,y-.09,z+.035),(q*(x+.014),y-.14,z+.080),(q*(x*.35+x1*.65),(y+y1*L)/2-.10,z1+.047),(q*x1,y1-.09,z1+.035)],w,c,'body',tip=.004,k=.010,cs=.022,flat=(q*x*2,.2,1),fl=.75)
def nape(M,rn,c,L=.20):
    # tengkuk: helai rebah sampai bahu saja, punggung tetap terlihat
    P0=M.arr()
    for y,m,wd,z in((.60,2,.10,-.10),(.69,2,.12,-.12),(.79,2,.11,-.12)):
        for i in range(-m,m+1):
            x=wd*i/m;p,nn=surf(P0,(x,y,z));hug(M,P0,p,(x*1.0,-.7,-.7),L*rn.uniform(.9,1.1),.056,c,'head' if y>.65 else 'body',lift=.050,n=5,fl=.72,tip=.003,k=.007,k0=.015)
def center(M,dz=.10):
    # badan panjang: geser ke depan supaya tengah badan pas di tengah petak
    place(M,0,0,(0,0,0),1.,(0,0,dz));M.bones=[(n,q+np.array((0,0,dz)),b) for n,q,b in M.bones];return M
def lion_j():
    # A. Raja Tegap: surai mekar seperti matahari, bata gelap dengan ujung emas, mahkota
    pal=(g3('#b5471a','#e27a24','#ffc45a'),g3('#93351a','#c85a1e','#f59a3a'),g3('#6e2413','#9c3b18','#d56a24'),g3('#4c180e','#702512','#a5441a'));M,rn,c=lion4('lion_j','sun',brow=.35,noble=1,pal=pal,seed=5);c1,c2,c3,c4=pal
    lf=lambda a:1.05-.25*sst(60,150,a)
    ring(M,rn,c,8,0,140,-.150,.150,.150,.255,.058,.75,.85,.16,c4,lf=lf,ph=.5);ring(M,rn,c,9,0,146,-.080,.165,.165,.250,.056,.95,.55,.13,c3,lf=lf);ring(M,rn,c,9,0,150,-.015,.165,.165,.215,.052,.92,.50,.10,c2,lf=lf,ph=.5);ring(M,rn,c,10,0,150,.045,.158,.160,.160,.042,.95,.36,.07,c1,lf=lf)
    nape(M,rn,c4);bib(M,rn,c2,c3);crown(M,(0,1.080,.185),1.22,(6,0,0));return center(M)
def lion_k():
    # B. Pemburu: ramping, surai hitam tersapu angin ke belakang, tatapan tajam, bekas luka
    pal=(g3('#5a2414','#8a3a18','#e8842a'),g3('#3e1a14','#602616','#b8541e'),g3('#2c1412','#451c14','#7a3018'),g3('#21100f','#331613','#5a2216'));M,rn,c=lion4('lion_k','swept',brow=1.0,noble=0,scar=1,pal=pal,seed=8,A='#eda544',lean=.95,ir=('#ffd24a','#c86a08'));c1,c2,c3,c4=pal
    lf=lambda a:1.12-.35*sst(40,150,a)
    ring(M,rn,c,7,0,140,-.150,.140,.145,.330,.060,.50,1.,.10,c4,lf=lf,ph=.5,lift=.10);ring(M,rn,c,8,0,146,-.080,.155,.160,.330,.058,.62,.95,.09,c3,lf=lf,lift=.12);ring(M,rn,c,8,0,150,-.010,.158,.160,.290,.052,.75,.75,.08,c2,lf=lf,ph=.5,lift=.12);ring(M,rn,c,9,0,150,.050,.150,.155,.200,.042,.85,.50,.06,c1,lf=lf,lift=.08)
    nape(M,rn,c4,L=.24);bib(M,rn,c2,c3);return M
def lion_l():
    # C. Raja Perang: zirah dada dan bahu emas, surai merah tua, mahkota
    pal=(g3('#a8321a','#d85a22','#ffa94a'),g3('#86241a','#b03c1c','#e87a30'),g3('#651a16','#8a2a18','#bf4e20'),g3('#471312','#641c14','#943218'));M,rn,c=lion4('lion_l','sun',brow=.7,noble=0,pal=pal,seed=15);c1,c2,c3,c4=pal;G,G2,Rd='#f6bd38','#c98a1c','#d8283a'
    lf=lambda a:1.08-.42*sst(50,140,a)
    ring(M,rn,c,8,0,132,-.150,.145,.150,.250,.056,.70,.90,.12,c4,lf=lf,ph=.5,lift=.06);ring(M,rn,c,9,0,138,-.080,.160,.162,.240,.054,.90,.60,.10,c3,lf=lf,lift=.05);ring(M,rn,c,9,0,142,-.012,.162,.162,.200,.050,.92,.55,.08,c2,lf=lf,ph=.5);ring(M,rn,c,10,0,146,.048,.156,.158,.150,.040,.95,.40,.06,c1,lf=lf)
    nape(M,rn,c4,L=.17)
    # selimut pelana merah bertepi emas, dan medali di dada
    M.ell((0,.505,-.235),(.172,.110,.235),G,.004,'body',0,cs=.002);M.ell((0,.517,-.235),(.166,.118,.218),'#a81e2c',.004,'body',0,cs=.002)
    for q in(1,-1):
        p,n=surf(M.arr(),(q*.30,.530,-.235));M.ell(p,(.016,.034,.034),G,.004,'body',0,cs=.002)
    bib(M,rn,c2,c3,.9)
    pr=None
    for t in np.linspace(-1,1,25):
        q=np.array((.150*t,.620-.155*(1-t*t),.265+.128*(1-t*t)))
        if pr is not None:M.rc(pr,.0130,q,.0130,G,.004,'body',0,cs=.002)
        pr=q
    M.ell((0,.445,.398),(.048,.052,.020),G,.004,'body',0,cs=.002);M.ell((0,.445,.411),(.030,.034,.016),Rd,.003,'body',0,cs=.002)
    crown(M,(0,1.080,.185),1.22,(6,0,0));return center(M)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:]:build(globals()[k]())
