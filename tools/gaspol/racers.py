# Memahat pembalap GASPOL!: python3 racers.py [nama] -> games/gaspol/models/r-<nama>.bin dan -l.bin (ringan)
import sys,os,numpy as np,trimesh
TAU=2*np.pi
from sdf import *
OUT=os.path.join(os.path.dirname(__file__),'../../games/gaspol/models/')
EC=np.array([.176,.008,.256]);ER=.158# mata: pusat dan jari-jari (harus sama dengan racers.js)
def angs(X,Y,Z,s,o):
    x=(X-s*EC[0])*s;y=Y-EC[1];z=Z-EC[2];r=np.sqrt(x*x+y*y+z*z)+1e-6;u=np.arctan2(x,z)-.06;v=np.arcsin(np.clip(y/r,-1,1));c,q=np.cos(o['tilt']),np.sin(o['tilt']);return u*c+v*q,-u*q+v*c,r
def lids(u,o):
    w=np.clip(np.abs(u)/.78,0,1);return o['up']*(1-w**2.3),-o['lo']*(1-w**2.6)
def head(o):
    h=.0105 if FAST else .0078;e_=o.get('ext',.62);g=Grid((-e_,-.80,-max(.72,e_)),(e_,.82,max(.72,e_)),h);X,Y,Z=g.X,g.Y,g.Z;J=o['jaw']
    d=ell(X,Y,Z,(0,.10,-.045),(.425,.425,.445));d=smin(d,ell(X,Y,Z,(0,-.17,.045),(.300+J*.05,.29,.335)),.16)
    for s in(1,-1):
        d=smin(d,sph(X,Y,Z,(s*.205,-.165,.205),.146+o['cheek']),.12)# pipi
        d=smin(d,sph(X,Y,Z,(s*(.205+J*.04),-.255,.03),.10),.13)# rahang
    d=smin(d,ell(X,Y,Z,(0,-.415+o.get('chiny',0),.205),(.085+J*.04,.070,.080)),.13)# dagu
    d=smin(d,ell(X,Y,Z,(0,.155,.335),(.24,.055,.05)),.10)# tulang alis
    # hidung
    ns=o['nose'];d=smin(d,cone(X,Y,Z,(0,.05,.385),(0,-.075,.440),.012,.022),.075);d=smin(d,ell(X,Y,Z,(0,-.092,.452+ns*.2),(.041+ns,.037+ns*.7,.042+ns)),.050)
    for s in(1,-1):d=smin(d,ell(X,Y,Z,(s*(.040+ns),-.103,.425),(.027+ns*.5,.024,.030)),.034)
    for s in(1,-1):d=smax(d,-ell(X,Y,Z,(s*(.022+ns*.5),-.134,.455),(.010,.007,.012)),.012)
    # telinga
    for s in((1,-1)if not o.get('noear')else()):
        e=ell(X,Y,Z,(s*.462,-.065,-.010),(.046,.138,.098),ry=s*-.60,rz=s*-.20);e=smax(e,-ell(X,Y,Z,(s*.492,-.055,.022),(.036,.092,.056),ry=s*-.60,rz=s*-.20),.022);d=smin(d,e,.035)
    # kelopak
    for s in(1,-1):
        u,v,r=angs(X,Y,Z,s,o);d=smin(d,(r-(ER+.017)).astype(F),.035);U,L=lids(u,o);op=np.maximum(np.maximum(v-U,L-v)*ER,r-(ER+.075)).astype(F);op=np.where(np.abs(u)<.95,op,9).astype(F);d=smax(d,-op,.010)
    # mulut: senyum terbuka
    mw,mu,md,my=o['mouth'];sk=o.get('smirk',0)
    yy=Y-(my+ 2.1*X*X)-sk*X;t=np.clip(np.abs(X)/mw,0,1);top=mu*(1-t**2.4)*.35;bot=-md*(1-t**2.2)
    m2=np.maximum(np.maximum(yy-top,bot-yy),np.abs(X)-mw);
    ring=np.sqrt((np.abs(m2))**2+(np.clip(np.abs(d),0,1))**2)-.010;d=smin(d,(ring+np.where(Z>.15,0,9)).astype(F),.030)# bibir
    d0=d.copy();cav=np.maximum(m2,.14-Z).astype(F);d=smax(d,-cav,.014)
    face=d.copy();neck=cone(X,Y,Z,(0,-.36,-.06),(0,-.78,-.09),.130+J*.03,.150+J*.04);d=smin(d,neck,.07)
    # gigi, lidah
    teeth=np.maximum(ell(X,Y,Z,(0,my+.02,.225),(mw*1.02,.20,.155)),np.maximum(yy-top-.012,(top-o.get('teeth',.045))-yy)).astype(F);teeth=smax(teeth,m2-.012,.01)
    tong=ell(X,Y,Z,(0,my-md*1.06,.195),(mw*.70,md*.46,.130));tong=smax(tong,np.maximum(m2-.004,Z-.302).astype(F),.03)
    base,blush,lip,shade=hx(o['skin']),hx(o['blush']),hx(o['lip']),hx(o['skin'])*np.array([.80,.66,.60],F)
    def col(v,n):
        x,y,z=v.T;c=np.tile(base,(len(v),1));gs=lambda cx,cy,cz,w:np.exp(-((np.abs(x)-cx)**2+(y-cy)**2+(z-cz)**2)/w**2)[:,None]
        c=c+(blush-c)*np.clip(gs(.235,-.12,.33,.115)*o['bl']+gs(0,-.095,.47,.060)*.42+gs(.46,-.03,0,.10)*.40,0,1)
        for s in(1,-1):
            u,w,r=angs(x,y,z,s,o);U,L=lids(u,o);k=np.clip(1-np.abs(r-(ER+.016))/.03,0,1)*(np.abs(u)<1.0)
            up=np.clip((w-U)/.42,0,1);c=c+((hx(o['lid'])if o.get('lid')else shade)-c)*(k*np.where(w>U-.08,(1-up)**1.4,0)*o.get('lk',.40))[:,None]
            c=c+(shade-c)*(k*np.where(w<L+.05,np.clip(1-(L-w)/.22,0,1),0)*.22)[:,None]
        Yy=y-(my+2.1*x*x)-sk*x;tt=np.clip(np.abs(x)/mw,0,1);tp=mu*(1-tt**2.4)*.35;bt=-md*(1-tt**2.2);dm=np.maximum(np.maximum(Yy-tp,bt-Yy),np.abs(x)-mw)
        inn=(dm<.012)&(samp(g,d0,v)<-.016)&(z>.10);k=np.clip(1-np.abs(dm-.010)/.022,0,1)*(z>.24)*o['lipk'];c=c+(lip-c)*k[:,None];c[inn]=hx('#4a1018');return c
    M={};ex={};occ=d.copy();P=o['extra'](g,face,d,ex);
    for k,(D,_,_,_)in P.items():occ=np.minimum(occ,D)
    q=.85
    M['skin_h']=mesh(g,d,col,occ,int(17000*q),nb=1.8);M['teeth']=mesh(g,teeth,'#fffdf8',np.minimum(occ,teeth),900,aok=.32);M['tongue']=mesh(g,tong,'#ee7f84',np.minimum(occ,teeth),500,aok=.7)
    # garis bulu mata dan alis
    ld=g.full()
    for s in(1,-1):
        pts=[];c,q2=np.cos(o['tilt']),np.sin(o['tilt'])
        for u in np.linspace(-.77,.82,11):
            U,_=lids(np.array(u),o);U=float(U)+.015;uu=u*c-U*q2+.06;vv=u*q2+U*c;R=ER+.020;pts.append([s*(EC[0]+R*np.cos(vv)*np.sin(uu)),EC[1]+R*np.sin(vv),EC[2]+R*np.cos(vv)*np.cos(uu)])
        if o.get('lash'):e=np.array(pts[-1]);pts.append(list(e+np.array([s*.034,.030,-.014])))
        tube(g,ld,pts,[a*o.get('lw',1)for a in(.003,.009,.012,.013,.012,.010)]if not o.get('lash')else[.003,.009,.012,.014,.013,.003],n=22)
        if o.get('lash'):
            for j in():e=np.array(pts[j]);tube(g,ld,[e,e+[s*.014,.018,.010],e+[s*.030,.030,.008]],[.007,.005,.002],n=6)
    M['lash']=mesh(g,ld,'#24120e',occ,2600,aok=.2)
    bd=g.full();b=o['brow']
    for s in(1,-1):
        pts=[]
        for t in np.linspace(0,1,6):
            x=.062+t*.215;y=b['y']+b['arch']*np.sin(np.pi*min(1,t*1.12))+b['slope']*(t-.4)+(b.get('up',0)if s>0 else 0);p=np.array([[s*x,y,.30]]);
            for _ in range(14):p[0,2]-=samp(g,face,p)[0]*1.0/max(.35,grad(g,face,p)[0,2])
            pts.append([p[0,0],y,p[0,2]+.006])
        tube(g,bd,pts,list(np.array([.55,1,1,.9,.7,.22])*b['w']),n=20)
    M['brow']=mesh(g,bd,o['hair'],occ,2200,aok=.3)
    for k,(D,c,tr,ao)in P.items():M[k]=mesh(g,D,c,occ,int(tr*q),aok=ao)
    return M
def clumps(g,D,L,k=.010,n=14,split=1):
    for P,R in L:
        P=np.array(P,float);R=np.array(R,float)
        if split:
            Tn=np.gradient(P,axis=0);out=P-np.array([0,.08,-.06]);sd=np.cross(Tn,out);sd/=np.linalg.norm(sd,axis=1,keepdims=True)+1e-9;e=np.linspace(1.,.45,len(P))[:,None]
            S=[(P+sd*R[:,None]*o*e+out/np.linalg.norm(out,axis=1,keepdims=True)*R[:,None]*(.22 if o==0 else -.05),R*q)for o,q in((-.62,.52),(0,.62),(.62,.52))]
        else:S=[(P,R)]
        T=g.full()
        for p,q in S:tube(g,T,p,q,n=n,kk=.02,k=.004)
        D[:]=smin(D,T,k)
    return D
def hands(g,D,s,P,R=.92,out=0):# kepalan menggenggam setang di titik P (setang mendatar)
    P=np.array(P);k=.022;add(g,D,lambda X,Y,Z:ell(X,Y,Z,P+[s*.004,.026,-.055],(.082*R,.066*R,.078*R)),P-.25,P+.25,.04)
    for i in range(4):
        x=(-.060+i*.041)*R;l=[.92,1.05,1.02,.86][i if s>0 else 3-i]
        tube(g,D,[P+[x,.058,-.050],P+[x*1.02,.074*l,.022],P+[x*1.02,.030,.076*l],P+[x,-.030,.060]],[.030*R,.030*R,.029*R,.025*R],k=.012,n=9)
    tube(g,D,[P+[-s*.055,.018,-.065],P+[-s*.080,-.030,-.018],P+[-s*.050,-.052,.036]],[.034*R,.031*R,.026*R],k=.02,n=7)
# ================= BANG JAJA =================
def jaja():
    HR='#2b1812'
    def extra(g,face,skin,ex):
        X,Y,Z=g.X,g.Y,g.Z;cap=smin(ell(X,Y,Z,(0,.115,-.065),(.450,.455,.462)),ell(X,Y,Z,(0,-.05,-.20),(.36,.30,.28)),.10)
        front=(Y-(.285+.10*np.clip(Z-.1,0,1)-1.9*np.clip(np.abs(X)-.24,0,1)))# garis rambut depan
        side=np.where(Z<.17,Y+.02+.9*np.clip(-Z-.02,-.12,.32)*1.0,front);cut=np.where(Z>.17,-front,-(Y+.06+np.clip(-Z,-.1,.34)*.95)).astype(F)
        H=smax(cap,cut,.03);
        for s in(1,-1):H=smin(H,cone(X,Y,Z,(s*.392,.10,.115),(s*.388,-.125,.140),.040,.016),.03)# cambang
        L=[]
        for r,(z0,y0,lf,ln)in enumerate([(.335,.315,.235,.42),(.275,.375,.250,.46),(.17,.45,.215,.48),(.04,.49,.150,.44),(-.10,.48,.095,.34),(-.23,.42,.060,.26)]):
            m=[5,6,7,7,6,5][r]
            for i in range(m):
                t=(i-(m-1)/2)/((m-1)/2);x=t*[.235,.290,.310,.310,.290,.240][r];y=y0-.62*x*x*1.5;e=lf*(1-.55*t*t);z=z0-.10*t*t;sw=.05+.02*(i%2);w=[.070,.072,.074,.074,.070,.066][r]
                L.append(([(x*.96,y-.05,z-.01),(x*1.04+sw*.3,y+e*.62,z+.055*(1-r*.2)),(x*1.08+sw*.7,y+e*1.02+.012*(i%2),z-ln*.30),(x*(1.04-.14*t*t)+sw,y+e*.80,z-ln*.68),(x*(.92-.26*t*t)+sw*.9,y+e*.36-.05-.10*(r>3),z-ln)],[w*.8,w,w*.95,w*.66,.008]))
        for r_,(y,ph)in enumerate([(.22,0),(.08,.5),(-.06,0)]):
            for i in range(13):
                a=np.pi*(.06+.88*(i+ph)/12.5);rr=[.985,1.0,.99][r_];c=lambda yy,ex:(np.cos(a)*.450*ex*np.sqrt(max(.05,1-((yy-.115)/.47)**2)),yy,-.065-np.sin(a)*.462*ex*np.sqrt(max(.05,1-((yy-.115)/.47)**2)))
                L.append(([c(y+.07,.97),c(y,1.0),c(y-.09,1.005),c(y-.16,.985)],[.030,.044,.036,.006]))
        clumps(g,H,L,.009)
        # kumis lebat
        K=g.full();ml=[]
        for s in(1,-1):
            for j,(dy,ln,r)in enumerate([(0,1.0,.026),(-.020,.86,.024),(.016,.80,.020)]):ml.append(([(s*.006,-.158+dy,.452),(s*.070*ln,-.170+dy,.445),(s*.140*ln,-.186+dy*.8,.402),(s*.190*ln,-.168+dy*.4,.352),(s*.215*ln,-.135+dy*.2,.325)],[r*.62,r*.90,r*.84,r*.52,.004]))
        clumps(g,K,ml,.006,split=0);pass
        # kacamata las
        FR=g.full();LN=g.full();ST=g.full()
        for s in(1,-1):
            c=np.array([s*.122,.375,.436]);n=dict(rx=.62,ry=s*-.30)
            def ring(X,Y,Z,c=c,n=n):
                x,y,z=rot(X-c[0],Y-c[1],Z-c[2],**n);q=np.sqrt(x*x+y*y)-.100;return (np.sqrt(q*q+(z*.8)**2)-.022).astype(F)
            def cup(X,Y,Z,c=c,n=n):
                x,y,z=rot(X-c[0],Y-c[1],Z-c[2],**n);return smax((np.sqrt(x*x+y*y)-.098).astype(F),(np.abs(z+.030)-.038).astype(F),.02)
            add(g,FR,ring,c-.17,c+.17);add(g,ST,cup,c-.17,c+.17,.01);add(g,LN,lambda X,Y,Z:ell(X,Y,Z,c+[0,.008,.014],(.090,.090,.030),**n),c-.17,c+.17)
        tube(g,FR,[(-.030,.392,.468),(0,.398,.474),(.030,.392,.468)],[.014,.014,.014],n=6)
        shell=smin(face,H,.0);band=np.maximum(np.abs(Y-.285-.19*Z)-.030,np.abs(ell(X,Y,Z,(0,.115,-.060),(.470,.478,.482)))-.012).astype(F);ST=smin(ST,band,.02);H=smax(H,-np.maximum(np.abs(Y-.285-.19*Z)-.034,-ell(X,Y,Z,(0,.115,-.060),(.455,.463,.467))).astype(F),.01)
        hc=lambda v,n:hx(HR)*(1+.55*np.clip(n[:,1:2],0,1)**2+.35*(np.sin(v[:,0:1]*70+v[:,2:3]*20)*.5+.5)*.5)
        return{'hair':(H,hc,13000,1.),'stache':(K,hx(HR)*1.0 if 0 else HR,3500,.7),'metal':(FR,'#e0a030',4200,.8),'lens':(LN,'#38b6f0',1400,.3),'strap':(ST,'#6b3d20',4200,.9)}
    hd=head(dict(skin='#e6b088',blush='#d8553a',lip='#a8513f',bl=.40,lipk=.35,jaw=.25,cheek=.000,nose=.007,up=0.62,lo=.54,tilt=.07,mouth=(.150,.030,.122,-.258),teeth=.048,smirk=.05,lw=.62,hair=HR,brow=dict(y=.226,arch=.044,slope=-.004,w=.031,up=.016),extra=extra))
    # ---- badan ----
    h=.0135 if FAST else .010;g=Grid((-.82,-.12,-.46),(.82,.74,.80),h);X,Y,Z=g.X,g.Y,g.Z
    HP=[(s*.46,.300,.600)for s in(1,-1)];SKN=g.full();SH=g.full();SG=g.full();TW=g.full()
    SG=smin(ell(X,Y,Z,(0,.13,0),(.265,.30,.200)),ell(X,Y,Z,(0,.32,.0),(.285,.16,.165)),.12);SG=smin(SG,ell(X,Y,Z,(0,.02,.05),(.255,.18,.205)),.10)
    TR=SG.copy();SKN=smin(SKN,cone(X,Y,Z,(0,.40,.0),(0,.70,.02),.135,.130),.0);SKN=smin(SKN,ell(X,Y,Z,(0,.385,.02),(.20,.075,.135)),.06)
    neckline=ell(X,Y,Z,(0,.50,.09),(.165,.155,.17));SG=smax(SG,-neckline,.015)
    # kemeja terbuka
    op=np.maximum(np.abs(X)-(.085+.16*np.clip(.42-Y,0,.6)),-Z);SH=smax(TR-.034,-op.astype(F),.022)
    for s,P in zip((1,-1),HP):
        el=(s*.545,.105,.120);tube(g,SH,[(s*.235,.385,-.005),(s*.355,.345,.0),(s*.450,.235,.045)],[.110,.122,.128],k=.06,n=10);
        cuff=cone(X,Y,Z,(s*.405,.285,.025),(s*.475,.205,.055),.139,.143);cuff=np.maximum(cuff,-((X*s-.405)*.62-(Y-.285)*.72+(Z-.025)*.28)).astype(F);SH=smin(SH,cuff,.006)
        hole=np.maximum(cone(X,Y,Z,(s*.42,.26,.03),(s*.62,.03,.12),.108,.112),0*X-1).astype(F);SH=smax(SH,-np.maximum(hole,(.445-X*s+(Y-.235)*.0)).astype(F),.012)
        tube(g,SKN,[(s*.36,.325,.0),(s*.490,.160,.090),(s*.550,.110,.260),(s*.500,.200,.450),(P[0],P[1]+.012,P[2]-.060)],[.088,.088,.084,.066,.056],k=.03,n=18);hands(g,SKN,s,P,.95)
    # lipatan kain
    fold=.0055*np.sin(X*26+Y*34+3*np.sin(Z*9))*np.clip((.36-Y)*4,0,1)+.004*np.sin(Y*60+np.abs(X)*20)*np.clip((np.abs(X)-.30)*8,0,1);SH=(SH+fold).astype(F);SG=(SG+.004*np.sin(X*30+Y*12)*np.clip((.3-Y)*4,0,1)).astype(F)
    # kerah
    for s in(1,-1):tube(g,SH,[(s*.015,.505,-.170),(s*.150,.490,-.090),(s*.190,.440,.060),(s*.120,.330,.215)],[.034,.040,.046,.018],k=.03,n=14)
    # handuk di leher
    for s in(1,-1):
        Q=spline([(0,.545,-.165),(s*.135,.535,-.085),(s*.165,.480,.080),(s*.135,.360,.215),(s*.128,.215,.258),(s*.132,.080,.268)],22)
        for i in range(22):
            a,b=Q[i],Q[i+1];w=np.interp(i/22,[0,.3,.5,1],[.045,.048,.062,.066]);t=np.interp(i/22,[0,.4,1],[.045,.040,.020])
            sl=g.box(np.minimum(a,b)-.12,np.maximum(a,b)+.12);x,y,z=g.sub(sl);TW[sl]=smin(TW[sl],ell(x,y,z,(a+b)/2,(w,.045,t),ry=0),.02)
    TW=(TW+.0035*np.sin(Y*95+X*8)*np.sin(X*90)).astype(F)
    occ=np.minimum.reduce([SKN,SH,SG,TW]);sk=hx('#e6b088')
    def tc(v,n):
        y=v[:,1];c=np.tile(hx('#fff8ea'),(len(v),1))
        for a,k in((.115,'#e23b2e'),(.150,'#2f6fd8')):c[np.abs(y-a)<.012]=hx(k)
        return c
    def sc(v,n):c=np.tile(sk,(len(v),1));r=np.exp(-((np.abs(v[:,0])-.55)**2+(v[:,1]-.10)**2+(v[:,2]-.24)**2)/.008)[:,None]*.35;return c+(hx('#d8553a')-c)*r
    q=.62
    B={'skin_b':mesh(g,SKN,sc,occ,int(9000*q)),'cloth1':mesh(g,SH,'#1f9c8c',occ,int(12000*q)),'cloth2':mesh(g,SG,'#fdf6e6',occ,int(3500*q)),'cloth3':mesh(g,TW,tc,occ,int(6500*q))}
    return hd,B
# ================= BU MIMIN =================
def mimin():
    HR='#3a1f18'
    def extra(g,face,skin,ex):
        X,Y,Z=g.X,g.Y,g.Z;cap=ell(X,Y,Z,(0,.10,-.065),(.452,.450,.462));cap=smin(cap,ell(X,Y,Z,(0,-.10,-.20),(.37,.33,.28)),.12)
        fr=.300-2.2*np.clip(np.abs(X)-.17,0,1)**1.25;cut=np.where(Z>.12,-(Y-fr),-(Y+.30+np.clip(Z,0,.12)*2.2)).astype(F);H=smax(cap,cut,.03)
        L=[]
        for s in(1,-1):# poni disisir ke samping dan ikal di pipi
            for j in range(4):x=s*(.05+j*.075);L.append(([(x*.7,.335,.330-j*.012),(x*1.05,.300,.362-j*.030),(x*1.25+s*.03,.235-j*.02,.330-j*.050),(x*1.32+s*.045,.165-j*.03,.285-j*.062)],[.030,.040,.032,.006]))
            L.append(([(s*.370,.16,.150),(s*.420,.02,.165),(s*.408,-.12,.180),(s*.365,-.20,.215),(s*.345,-.165,.245)],[.040,.046,.038,.026,.006]));L.append(([(s*.385,.10,.090),(s*.440,-.06,.105),(s*.425,-.20,.110),(s*.385,-.285,.135)],[.040,.046,.034,.006]))
        # sanggul rendah
        H=smin(H,ell(X,Y,Z,(0,-.215,-.500),(.150,.140,.120)),.02)
        for j in range(7):a=j*TAU/7;L.append(([(.150*np.cos(a),-.215+.140*np.sin(a),-.440),(.150*np.cos(a+.5),-.215+.140*np.sin(a+.5),-.520),(.100*np.cos(a+1.1),-.215+.095*np.sin(a+1.1),-.600),(.02*np.cos(a+1.8),-.215+.02*np.sin(a+1.8),-.625)],[.030,.044,.040,.018]))
        clumps(g,H,L,.010)
        # helm bogo
        out=ell(X,Y,Z,(0,.130,-.060),(.520,.500,.535));inn=ell(X,Y,Z,(0,.130,-.060),(.480,.460,.495));edge=np.where(Z>0,.325+.02*Z-1.05*np.clip(np.abs(X)-.24,0,1)**1.0*np.clip(1.25-Z*2.6,0,1),.325-1.05*(np.sqrt(np.clip(np.abs(X)-.24,0,1)**2))*1.25+np.clip(-Z,0,.12)*0)
        eb=np.where(Z>-.02,edge,np.minimum(edge,.02-.5*np.clip(-Z,0,.5)));cutH=(eb-Y).astype(F);HL=smax(smax(out,-inn,.01),cutH*.75,.018)
        # bibir helm + visor
        rim=np.sqrt((np.clip(np.abs(cutH*.75),0,9))**2+(ell(X,Y,Z,(0,.130,-.060),(.502,.482,.517)))**2)-.017;RM=np.where(Y>-.5,rim,9).astype(F)
        vis=np.maximum(np.maximum(np.sqrt((X*.92)**2+(Z-.10)**2)-.560,np.abs(Y-(.375-.22*(Z-.35)-.55*X*X))-.006),.36-Z).astype(F);vis=smax(np.maximum(np.sqrt((X*1.0)**2+(Z-.10)**2)-.530,.36-Z).astype(F),(np.abs(Y-(.375-.22*(Z-.35)-.55*X*X))-.004).astype(F),.014)-.010;HL=smin(HL,vis,.035)
        H=smax(H,np.minimum(inn+.012,-cutH).astype(F),.008)
        RO=g.full();PN=g.full()
        for i in range(3):# rol rambut mengintip di bawah visor
            c=np.array([(i-1)*.150,.285-abs(i-1)*.022,.432-abs(i-1)*.045]);ry=-(i-1)*.42
            def rl(X,Y,Z,c=c,ry=ry):
                x,y,z=rot(X-c[0],Y-c[1],Z-c[2],ry=ry);r=np.sqrt(y*y+z*z);return smax((r-.050-.006*np.cos(x*170)).astype(F),(np.abs(x)-.066).astype(F),.02)
            add(g,RO,rl,c-.13,c+.13)
        ST=g.full()
        for s in(1,-1):tube(g,ST,[(s*.470,.03,-.03),(s*.440,-.16,.05),(s*.300,-.375,.13),(0,-.500,.165)],[.016,.016,.016,.018],n=20);tube(g,PN,[(s*.462,-.155,.012),(s*.462,-.158,.013)],[.030,.030],n=2);tube(g,PN,[(s*.468,-.205,.015),(s*.468,-.208,.015)],[.022,.022],n=2)
        hc=lambda v,n:hx(HR)*(1+.50*np.clip(n[:,1:2],0,1)**2+.35*(np.sin(v[:,0:1]*60+v[:,2:3]*30)*.5+.5)*.5)
        return{'hair':(H,hc,10000,1.),'paint':(HL,'#ffffff',12000,.6),'strap':(np.minimum(RM,ST),'#2a2330',7000,.7),'roll':(RO,lambda v,n:np.where((np.abs(v[:,0:1])<.075),hx('#7fe3d2'),hx('#ff86b4')),4200,.8),'metal':(PN,'#f0b83c',900,.4)}
    hd=head(dict(skin='#f0bd96',blush='#f0605e',lip='#d94a5a',bl=.50,lipk=.70,jaw=-.10,cheek=.022,nose=-.004,up=0.65,lo=.56,tilt=.13,mouth=(.160,.030,.128,-.236),teeth=.050,lash=1,lid='#5ab0bd',lk=.42,hair=HR,brow=dict(y=.212,arch=.046,slope=.012,w=.025,up=.014),extra=extra))
    h=.0135 if FAST else .0105;g=Grid((-.78,-.80,-.50),(.78,1.02,1.02),h);X,Y,Z=g.X,g.Y,g.Z
    HP=[(s*.52,.418,.722)for s in(1,-1)];SK=g.full();DR=g.full();SD=g.full();CO=g.full()
    DR=smin(ell(X,Y,Z,(0,.17,-.01),(.340,.34,.285)),ell(X,Y,Z,(0,.50,.0),(.275,.22,.185)),.16);DR=smin(DR,ell(X,Y,Z,(0,.44,.095),(.225,.115,.130)),.10);DR=smin(DR,ell(X,Y,Z,(0,.0,-.06),(.375,.23,.30)),.12)
    for s in(1,-1):tube(g,DR,[(s*.15,.02,.02),(s*.215,.055,.30),(s*.225,-.005,.545),(s*.225,-.110,.610)],[.200,.188,.165,.158],k=.05,n=14)
    DR=smin(DR,cone(X,Y,Z,(0,-.01,.20),(0,-.03,.54),.14,.10),.10)
    hem=np.maximum(np.maximum(-.165-Y,-9),-9)# ujung daster
    SK=smin(SK,cone(X,Y,Z,(0,.56,.01),(0,.90,.045),.118,.120),0);SK=smin(SK,ell(X,Y,Z,(0,.590,.035),(.185,.075,.120)),.06);DR=smax(DR,-ell(X,Y,Z,(0,.735,.075),(.170,.165,.165)),.015)
    for s,P in zip((1,-1),HP):
        tube(g,DR,[(s*.215,.560,.0),(s*.320,.545,.010),(s*.395,.470,.055)],[.110,.142,.125],k=.05,n=9);tube(g,DR,[(s*.415+0*0,.440,.075),(s*.425,.428,.082)],[.108,.106],k=.01,n=2)
        tube(g,SK,[(s*.355,.500,.030),(s*.505,.300,.220),(s*.565,.255,.400),(s*.550,.345,.580),(P[0],P[1]+.010,P[2]-.065)],[.092,.092,.082,.062,.052],k=.03,n=20);hands(g,SK,s,P,.90)
        tube(g,SK,[(s*.225,-.06,.560),(s*.232,-.300,.620),(s*.222,-.520,.640),(s*.222,-.590,.655)],[.105,.100,.066,.064],k=.02,n=14);foot=ell(X,Y,Z,(s*.225,-.605,.745),(.082,.052,.150));SK=smin(SK,foot,.05)
        for i in range(5):tube(g,SK,[(s*(.170+i*.027),-.600,.850-abs(i-1)*.010),(s*(.166+i*.030),-.618,.892-i*.012)],[.021,.018-(i>0)*.003],k=.012,n=2)
        SD=smin(SD,rbox(X,Y,Z,(s*.225,-.672,.755),(.098,.018,.180),.017),0);tube(g,SD,[(s*.150,-.650,.700),(s*.170,-.560,.755),(s*.205,-.548,.815),(s*.196,-.640,.862)],[.013,.014,.014,.012],n=12);tube(g,SD,[(s*.300,-.650,.700),(s*.290,-.565,.755),(s*.215,-.545,.815)],[.013,.014,.014],n=12)
        for q in(0,.034):
            a=np.array([s*.553,.332,.560])-np.array([0,.012,1])*q
            def br(X,Y,Z,a=a):
                x,y,z=rot(X-a[0],Y-a[1],Z-a[2],rx=-.42,ry=s*.12);e=np.sqrt(x*x+y*y)-.078;return(np.sqrt(e*e+z*z)-.0125).astype(F)
            add(g,CO,br,a-.13,a+.13)
    fold=.008*np.sin(X*20+2.5*np.sin(Y*11))*np.clip((.42-Y)*3,0,1)+.006*np.sin(np.arctan2(X,Z)*14+Y*8)*np.clip((.25-Y)*3,0,1);DR=(DR+fold).astype(F)
    nk=[(np.sin(a)*.150,.625-.055*np.cos(a)*1.2,.055+np.cos(a)*.155)for a in np.linspace(-1.6,1.6,9)];tube(g,CO,nk,[.010,.012,.010],n=24);tube(g,CO,[(0,.548,.215),(0,.530,.222)],[.024,.018],n=2)
    occ=np.minimum.reduce([SK,DR,SD,CO]);sk=hx('#f0bd96')
    def sc(v,n):c=np.tile(sk,(len(v),1));r=(np.exp(-((np.abs(v[:,0])-.55)**2+(v[:,1]-.22)**2+(v[:,2]-.36)**2)/.010)*.35+(np.abs(v[:,1]+.62)<.03)*(v[:,2]>.87)*0)[:,None];c=c+(hx('#f0605e')-c)*r;t=(v[:,2]>.880)&(v[:,1]>-.612)&(n[:,1]>.35);c[t]=hx('#e8304f');return c
    q=.62
    B={'skin_b':mesh(g,SK,sc,occ,int(12000*q)),'floral':mesh(g,DR,'#5140d0',occ,int(14000*q)),'cloth1':mesh(g,SD,'#2ba6e6',occ,int(3000*q)),'metal_b':mesh(g,CO,'#f0b83c',occ,int(3000*q),aok=.5)}
    return hd,B
# ================= BAGIAN BERSAMA =================
def hcol(HR):return lambda v,n:hx(HR)*(1+.50*np.clip(n[:,1:2],0,1)**2+.35*(np.sin(v[:,0:1]*65+v[:,2:3]*25)*.5+.5)*.5)
def hcap(X,Y,Z,front=.285,nape=-.06,side=.24):
    c=smin(ell(X,Y,Z,(0,.115,-.065),(.450,.455,.462)),ell(X,Y,Z,(0,-.05,-.20),(.36,.30,.28)),.10);fr=front-1.9*np.clip(np.abs(X)-side,0,1);cut=np.where(Z>.17,-(Y-fr),-(Y-nape+np.clip(-Z,-.1,.34)*.95)).astype(F);return smax(c,cut,.03)
def onhead(a,y,ex=1.):# titik di permukaan tengkorak, a: 0 kanan, 90 derajat depan
    k=np.sqrt(max(.04,1-((y-.10)/.46)**2));return np.array([np.cos(a)*.445*ex*k,y,-.055+np.sin(a)*.455*ex*k])
def nape(L,HR=0,lo=-.06):
    for r_,(y,ph)in enumerate([(.20,0),(.06,.5),(lo,0)]):
        for i in range(13):a=-np.pi*(.04+.92*(i+ph)/12.5);L.append(([onhead(a,y+.07,.97),onhead(a,y,1.),onhead(a,y-.09,1.005),onhead(a,y-.16,.985)],[.030,.044,.036,.006]))
def stachef(g,sz=1.,drop=0.):
    K=g.full();ml=[]
    for s in(1,-1):
        for j,(dy,ln,r)in enumerate([(0,1.0,.026),(-.018,.86,.022)]):ml.append(([(s*.006,-.158+dy,.450),(s*.070*ln,-.172+dy,.443),(s*.135*ln,-.190+dy-drop*.3,.400),(s*.180*ln,-.180+dy-drop,.356)],[r*.62*sz,r*.9*sz,r*.8*sz,.004]))
    return clumps(g,K,ml,.006,split=0)
def roni():
    HR='#1f1310'
    def extra(g,face,skin,ex):# topi dibalik, poni keluar dari lubang topi
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z);L=[]
        for i in range(6):x=-.20+i*.08;L.append(([(x,.330,.340-abs(x)*.3),(x*1.05+.02,.300,.400-abs(x)*.35),(x*1.1+.05,.235,.405-abs(x)*.4),(x*1.1+.075,.190,.385-abs(x)*.4)],[.030,.040,.032,.005]))
        nape(L);clumps(g,H,L,.009);out=ell(X,Y,Z,(0,.120,-.060),(.490,.500,.505));cut=(.262+.10*np.clip(Z,0,1)-.14*np.clip(-Z,0,1)-Y).astype(F)
        C=smax(out,cut,.02);hole=ell(X,Y,Z,(0,.300,.470),(.165,.135,.22));C=smax(C,-hole,.015);C=smin(C,np.maximum(np.abs(Y-.300)-.022,np.abs(ell(X,Y,Z,(0,.120,-.060),(.480,.490,.495)))-.016).astype(F)+np.where(Z>.2,0,9).astype(F),.01)
        bill=smax((np.sqrt((X/1.05)**2+(Z+.40)**2)-.345).astype(F),(np.abs(Y-(.235+.22*(Z+.40)-.40*X*X))-.018).astype(F),.02);bill=np.maximum(bill,Z+.44).astype(F);C=smin(C,bill,.03);C=smin(C,sph(X,Y,Z,(0,.620,-.06),.032),.01)
        H=smax(H,np.where((Y>.26)&(Z<.28),1,-1)*0-smax(out+.02,cut,.01),.01)
        return{'hair':(H,hcol(HR),9000,1.),'cap':(C,'#e2372f',7000,.7)}
    hd=head(dict(skin='#e2ad83',blush='#d8553a',lip='#a8513f',bl=.40,lipk=.30,jaw=.30,cheek=.004,nose=.006,up=0.61,lo=.54,tilt=.06,mouth=(.158,.030,.122,-.250),teeth=.050,smirk=-.05,lw=.6,hair=HR,brow=dict(y=.215,arch=.030,slope=.010,w=.034,up=-.012),extra=extra))
    return hd,body('#e2ad83',HP=(.27,.36,.62),shirt='#ffb52e',collar='#e2372f')
def jon():
    HR='#2a1712'
    def extra(g,face,skin,ex):# gondrong + ikat kepala
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z,front=.30,nape=-.20);L=[]
        for i in range(6):# belah tengah
            for s in(1,-1):
                t=i/5;z=.30-t*.64;x0=.03;L.append(([(s*x0,.545-.10*abs(t-.45),z*.55-.03),(s*.23,.50-.10*abs(t-.45),z*.85-.02),(s*.405,.27,z*.95-.03),(s*.460,.03-.10*(i%2),z*.75-.05)],[.050,.084,.080,.020]))
        for i in range(13):
            a=-np.pi*(-.10+1.20*i/12);p=onhead(a,.02,1.02);w=.05*np.sin(i*2.1);q=lambda y,e:np.array([p[0]*e,y,-.055+(p[2]+.055)*e]);L.append(([q(.06,1.0),q(-.16,1.04)+[w,0,0],q(-.38,.98)-[w,0,0],q(-.55+.04*(i%2),1.06)+[w*1.4,0,0]],[.056,.066,.056,.008]))
        clumps(g,H,L,.010);BN=np.maximum(np.abs(Y-(.268+.05*Z))-.052,np.abs(ell(X,Y,Z,(0,.115,-.060),(.492,.498,.500)))-.016).astype(F);BN=smax(BN,(np.abs(Y-(.268+.05*Z))-.050).astype(F),.015)
        for s in(1,-1):tube(g,BN,[(s*.02,.25,-.560),(s*.09,.17,-.620),(s*.13,.04,-.630)],[.030,.040,.018],n=9)
        K=stachef(g,.85,.03);clumps(g,K,[([(x,-.402,.335-abs(x)),(x*1.1,-.450,.318-abs(x)),(x*.6,-.505,.285)],[.020,.026,.006])for x in(-.035,0,.035)],.006,split=0)
        return{'hair':(H,hcol(HR),15000,1.),'stache':(K,hcol(HR),2600,.7),'cap':(BN,'#d92c2c',4000,.8)}
    hd=head(dict(skin='#d8a37a',blush='#cf5238',lip='#9c4a3a',bl=.35,lipk=.30,jaw=.55,cheek=-.004,nose=.012,up=0.55,lo=.52,tilt=.05,mouth=(.150,.030,.112,-.262),teeth=.048,smirk=.06,lw=.6,hair=HR,brow=dict(y=.200,arch=.030,slope=.022,w=.036,up=.010),extra=extra))
    return hd,body('#d8a37a',HP=(.27,.36,.62),shirt='#2b2f3d',fat=1.10,singlet=1)
def tejo():
    HR='#1d1210'
    def extra(g,face,skin,ex):# topi rimba
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z);L=[];nape(L);clumps(g,H,L,.009);r=np.sqrt(X*X+(Z+.05)**2);out=ell(X,Y,Z,(0,.13,-.05),(.485,.470,.490));crown=smax(smax(out,(.255-Y).astype(F),.02),(Y-.575).astype(F),.09)
        brim=smax((r-.655).astype(F),(np.abs(Y-(.300-.30*(r-.44)))-.012).astype(F),.02);brim=smax(brim,(.44-r).astype(F),.01);C=smin(crown,brim,.035);band=np.maximum(np.abs(Y-.335)-.026,np.abs(ell(X,Y,Z,(0,.13,-.05),(.490,.475,.495)))-.010).astype(F)
        H=smax(H,-smax(out+.01,(.262-Y).astype(F),.01),.01);return{'hair':(H,hcol(HR),8000,1.),'stache':(stachef(g,.60,.0),hcol(HR),1800,.7),'cap':(C,'#e9dcb8',9000,.7),'strap':(band,'#2f7d5b',2500,.6)}
    hd=head(dict(ext=.70,skin='#e8b78e',blush='#e0604a',lip='#b0584a',bl=.46,lipk=.30,jaw=.05,cheek=.020,nose=.002,up=0.62,lo=.58,tilt=.08,mouth=(.165,.030,.120,-.250),teeth=.050,lw=.6,hair=HR,brow=dict(y=.208,arch=.046,slope=-.022,w=.028,up=.010),extra=extra))
    return hd,body('#e8b78e',HP=(.50,.34,.60),shirt='#3f86d8',legs='#54483c',apron='#fff6e4',strip=1)
def dodo():
    HR='#4a2a1c'
    def extra(g,face,skin,ex):# rambut jabrik ikal seperti hero hijau LIFE!
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z,front=.315,nape=-.10);L=[];rng=np.random.RandomState(7)
        for y,n,ln,ph in((.50,6,.21,0),(.42,11,.23,.4),(.30,15,.22,0),(.17,16,.21,.5),(.04,15,.18,0),(-.08,13,.15,.5),(-.18,11,.11,0)):
            for i in range(n):
                a=TAU*(i+ph)/n+.25;p=onhead(a,y,.98);f=p[2]>.12
                if f and y<.30:continue
                o_=np.array([p[0],(y-.05)*1.2+.10,p[2]+.05]);o_/=np.linalg.norm(o_);tn=np.array([-np.sin(a),0,np.cos(a)])*(1 if i%2 else -1);l=ln*rng.uniform(.85,1.15);dn=np.array([0,-1.,0])
                L.append(([p,p+o_*l*.40+tn*l*.12+dn*l*.05,p+o_*l*.50+tn*l*.55+dn*l*.42,p+o_*l*.72+tn*l*1.05+dn*l*.62],[.062,.080,.064,.010]))
        for x,sx in((-.22,-.10),(-.12,-.09),(-.02,.08),(.09,.10),(.20,.09)):L.append(([(x,.42,.31-abs(x)*.35),(x+sx*.25,.405,.405-abs(x)*.4),(x+sx*.9,.310,.425-abs(x)*.45),(x+sx*1.6,.235,.395-abs(x)*.45)],[.050,.062,.046,.006]))
        clumps(g,H,L,.010);x,y,z=rot(X-.245,Y+.125,Z-.31,rz=.5,ry=0);PL=np.maximum(np.maximum(np.abs(x)-.062,np.abs(y)-.026),np.abs(face)-.010).astype(F);PL=np.where(Z>.1,PL,9).astype(F)
        return{'hair':(H,hcol(HR),17000,1.),'strap':(PL,'#f4d3a0',900,.2)}
    hd=head(dict(skin='#efb98f',blush='#f0685a',lip='#c4645a',bl=.52,lipk=.30,jaw=-.15,cheek=.018,nose=-.010,up=0.69,lo=.60,tilt=.08,mouth=(.172,.030,.130,-.240),teeth=.050,lw=.62,smirk=.05,hair=HR,brow=dict(y=.232,arch=.044,slope=.004,w=.029,up=.016),extra=extra))
    return hd,body('#efb98f',HP=(.25,.30,.60),shirt='#e8352e',legs='#2f5fb8',strip=1,flat=1,fat=.92)
def karyo():
    HR='#f1eee8'
    def extra(g,face,skin,ex):# caping bambu, kumis dan jenggot putih
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z,nape=-.10);L=[];nape(L,lo=-.08);clumps(g,H,L,.009);r=np.sqrt(X*X+(Z+.04)**2)+1e-6;yy=.700-.560*r-.05*r*r+.10*np.exp(-(r/.10)**2)*0;C=smax(((np.abs(Y-yy)-.016)*.87).astype(F),(r-.685).astype(F),.015);C=(C+.004*np.sin(r*110)).astype(F)
        H=smax(H,(Y-(yy-.02)).astype(F),.01);K=stachef(g,1.25,.055);clumps(g,K,[([(x,-.395,.345-abs(x)*.8),(x*1.15,-.470,.340-abs(x)*.8),(x*.8,-.550,.315-abs(x)*.6),(x*.3,-.620,.285)],[.030,.042,.034,.006])for x in(-.105,-.055,0,.055,.105)],.008,split=0)
        ST=g.full()
        for s in(1,-1):tube(g,ST,[(s*.445,.40,.00),(s*.455,.0,.06),(s*.32,-.34,.12),(0,-.485,.15)],[.010]*4,n=16)
        return{'hair':(H,hcol(HR),7000,.8),'stache':(K,hcol(HR),4500,.6),'straw':(C,'#e0b566',9000,.7),'strap':(ST,'#7a4a2a',1800,.5)}
    hd=head(dict(ext=.74,skin='#d49f76',blush='#d0583e',lip='#a05244',bl=.44,lipk=.25,jaw=.10,cheek=.016,nose=.014,up=0.55,lo=.60,tilt=.02,mouth=(.150,.030,.105,-.255),teeth=.046,lw=.55,hair=HR,brow=dict(y=.196,arch=.040,slope=-.040,w=.036,up=.0),extra=extra))
    return hd,body('#d49f76',HP=(.50,.34,.60),shirt='#6b4a34',legs='#26324a',lurik=1)
def ina():
    HR='#2c1a16'
    def extra(g,face,skin,ex):# hijab
        X,Y,Z=g.X,g.Y,g.Z;K=smin(ell(X,Y,Z,(0,.075,-.055),(.500,.520,.525)),cone(X,Y,Z,(0,-.20,-.05),(0,-.70,-.03),.36,.37),.16);op=(np.sqrt((X/.352)**2+((Y+.035)/np.where(Y>-.035,.330,.425))**2)-1)*.34;op=np.maximum(op,.02-Z).astype(F);K=smin(K,(face-.030).astype(F),.05);K=smax(K,-op,.045)
        rm=np.sqrt(op**2+(smin(ell(X,Y,Z,(0,.075,-.055),(.495,.515,.520)),cone(X,Y,Z,(0,-.20,-.05),(0,-.70,-.03),.355,.365),.16))**2)-.017;K=smin(K,np.where(Z>.06,rm,9).astype(F),.02);a=np.arctan2(X,Z);K=(K+.010*np.sin(a*9+Y*16)*np.clip((-.32-Y)*5,0,1)+.006*np.sin((np.abs(X)*.6+Y)*34)*np.clip((np.abs(X)-.30)*6,0,1)*(Z<.2)).astype(F)
        IN=smax(ell(X,Y,Z,(0,.10,-.050),(.446,.446,.466)),(.255+.9*np.clip(np.abs(X)-.15,0,1)**1.4-Y).astype(F),.02);pass
        return{'hijab':(K,'#ff9fb8',15000,.8),'strap':(IN,'#d9577f',3000,.6),}
    hd=head(dict(noear=1,skin='#f0bf98',blush='#f2646a',lip='#dd5a68',bl=.55,lipk=.60,jaw=-.15,cheek=.016,nose=-.010,up=0.69,lo=.58,tilt=.13,mouth=(.160,.030,.122,-.238),teeth=.050,lash=1,hair=HR,brow=dict(y=.226,arch=.048,slope=-.004,w=.024,up=.010),extra=extra))
    B=body('#f0bf98',HP=(.27,.36,.62),shirt='#7a5ce0',long=1,shawl='#ff9fb8');return hd,B
def bram():
    HR='#1a1312'
    def extra(g,face,skin,ex):# cepak, kacamata hitam di kepala, jenggot
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z,front=.300,side=.27);L=[]
        for r,(z0,y0)in enumerate([(.33,.33),(.20,.44),(.05,.49),(-.11,.48)]):
            for i in range(8):x=-.29+i*.083+(r%2)*.03;y=y0-.85*x*x;L.append(([(x,y-.03,z0),(x*1.03,y+.055,z0+.02),(x*1.04+.01,y+.075,z0-.07),(x*1.02+.02,y+.03,z0-.17)],[.040,.052,.046,.008]))
        nape(L);clumps(g,H,L,.009);GL=g.full();FR=g.full()
        for s in(1,-1):
            c=np.array([s*.150,.385,.392]);add(g,GL,lambda X,Y,Z:ell(X,Y,Z,c,(.125,.082,.034),rx=.62,ry=s*-.32),c-.18,c+.18);tube(g,FR,[(s*.27,.385,.335),(s*.40,.30,.16),(s*.45,.16,.0)],[.014,.014,.012],n=8)
        tube(g,FR,[(-.05,.405,.425),(.05,.405,.425)],[.015,.015],n=2)
        B=g.full();bl=[]
        for i in range(15):
            a=np.pi*(-.02+1.04*i/14);x=np.cos(a)*.335;z=.03+np.sin(a)*.325;y=-.235-.165*np.sin(a);bl.append(([(x*1.02,y+.10,z*.98),(x*1.05,y,z*1.02+.01),(x*.97,y-.075,z*.96)],[.036,.050,.012]))
        clumps(g,B,bl,.012,split=0);B=smin(B,stachef(g,.95,.05),.02);m2=np.maximum(ell(X,Y,Z,(0,-.275,.40),(.150,.085,.20)),-9);B=smax(B,-m2,.01)
        return{'hair':(H,hcol(HR),11000,1.),'stache':(B,hcol(HR),6000,.7),'lens':(GL,'#1a1c26',1800,.3),'metal':(FR,'#e8b83c',1200,.4)}
    hd=head(dict(skin='#d6a077',blush='#d2583e',lip='#a5503f',bl=.34,lipk=.30,jaw=.60,cheek=.0,nose=.012,up=.58,lo=.50,tilt=.05,mouth=(.150,.030,.110,-.255),teeth=.050,smirk=.05,lw=.6,hair=HR,brow=dict(y=.205,arch=.030,slope=.018,w=.038,up=.010),extra=extra))
    return hd,body('#d6a077',HP=(.27,.36,.62),shirt='#e9ecf2',collar='#d9262e',fat=1.14)
def sari():
    HR='#3b2018'
    def extra(g,face,skin,ex):# poni samping, kuncir kuda, bandana
        X,Y,Z=g.X,g.Y,g.Z;H=hcap(X,Y,Z,front=.31,nape=-.12,side=.22);L=[]
        for i in range(5):t=i/4;L.append(([(-.10-.03*i,.47-.02*i,.24-.05*i),(-.02+.05*i,.44-.02*i,.37-.03*i),(.13+.05*i,.33-.03*i,.36-.05*i),(.25+.035*i,.17-.05*i,.27-.05*i)],[.050,.066,.056,.010]))
        for i in range(3):L.append(([(-.16-.04*i,.45,.24-.05*i),(-.28-.03*i,.36,.27-.07*i),(-.37-.02*i,.18,.20-.07*i),(-.395-.01*i,.0,.17-.06*i)],[.046,.060,.050,.008]))
        for s in(1,-1):L.append(([(s*.400,.16,.12),(s*.445,.0,.13),(s*.43,-.16,.14),(s*.385,-.27,.17)],[.036,.044,.034,.006]))
        nape(L,lo=-.08)
        for i in range(9):
            a=TAU*i/9;x,y=np.cos(a),np.sin(a);L.append(([(x*.05,.26+y*.05,-.50),(x*.13,.24+y*.10,-.66),(x*.16+.03*np.sin(i),-.08+y*.05,-.74),(x*.12,-.36,-.66),(x*.05+.06*np.sin(i*2),-.56+.05*(i%2),-.58)],[.045,.078,.078,.060,.008]))
        clumps(g,H,L,.010);BN=np.maximum(np.abs(Y-(.335-.30*Z)-.02)-.045,np.abs(ell(X,Y,Z,(0,.115,-.060),(.500,.515,.505)))-.016).astype(F);BN=np.where(Z>.36,9,BN).astype(F);add(g,BN,lambda X,Y,Z:(np.sqrt((np.sqrt(X*X+(Y-.25)**2)-.075)**2+(Z+.55)**2)-.035).astype(F),(-.15,.1,-.65),(.15,.4,-.45))
        PN=g.full()
        for s in(1,-1):tube(g,PN,[(s*.468,-.215,.020),(s*.470,-.218,.020)],[.028,.028],n=2)
        return{'hair':(H,hcol(HR),17000,1.),'cap':(BN,'#ffcf3f',3500,.7),'metal':(PN,'#f0c04a',500,.3)}
    hd=head(dict(ext=.86,skin='#efbb92',blush='#f2646a',lip='#dd5262',bl=.52,lipk=.60,jaw=-.10,cheek=.014,nose=-.008,up=.68,lo=.57,tilt=.12,mouth=(.162,.030,.125,-.240),teeth=.050,lash=1,smirk=-.04,hair=HR,brow=dict(y=.222,arch=.046,slope=.006,w=.025,up=.012),extra=extra))
    return hd,body('#efbb92',HP=(.27,.36,.62),shirt='#27b3a4',strip=1,fat=.90)
def body(skin,HP,shirt,fat=1.,legs=None,long=0,apron=None,shawl=None,collar=None,singlet=0,strip=0,lurik=0,flat=0):
    h=.0135 if FAST else .0105;lo=-.86 if legs and not flat else -.40 if legs else -.14;g=Grid((-.80,lo,-.48),(.80,.76,1.16 if flat else .92),h);X,Y,Z=g.X,g.Y,g.Z;SK=g.full();P0=np.array(HP)
    T=smin(ell(X,Y,Z,(0,.13,0),(.285*fat,.31,.225*fat)),ell(X,Y,Z,(0,.33,.0),(.310,.170,.185)),.12);T=smin(T,ell(X,Y,Z,(0,.02,.05),(.280*fat,.19,.235*fat)),.10);S=T-.012
    SK=smin(cone(X,Y,Z,(0,.40,.0),(0,.70,.02),.130,.128),ell(X,Y,Z,(0,.395,.02),(.20,.075,.135)),.06);S=smax(S,-ell(X,Y,Z,(0,.52,.085),(.160,.130,.17)),.015)
    for s in(1,-1):
        P=P0*[s,1,1];E=np.array([s*(.50 if P0[0]>.4 else .47),.085,P[2]*.40]);M=E*.45+P*.55+[s*.02,-.02,0];AR=[(s*.33,.345,.0),((s*.33+E[0])/2+s*.045,.235,E[2]*.45),E,M,(P[0],P[1]+.012,P[2]-.060)]
        if long:
            tube(g,S,[(s*.24,.385,-.005)]+AR[:4]+[AR[4]-np.array([0,0,.03])],[.115,.120,.112,.102,.090,.078],k=.05,n=20);S=smax(S,-sph(X,Y,Z,P+[0,.0,-.03],.075),.01)
        elif singlet:SK=tube(g,SK,[(s*.22,.37,-.005)]+AR,[.10,.118,.104,.096,.076,.060],k=.05,n=20)
        else:tube(g,S,[(s*.235,.385,-.005),AR[0],AR[1]],[.112,.128,.134],k=.06,n=10);C=np.array(AR[1]);D_=E-C;D_=D_/np.linalg.norm(D_);S=smax(S,((X-C[0])*D_[0]+(Y-C[1])*D_[1]+(Z-C[2])*D_[2]-.045).astype(F)+np.where(np.abs(X)*1.>.30,0,-9).astype(F),.02)
        if not singlet:tube(g,SK,AR,[.088,.088,.086,.068,.056],k=.03,n=18)
        hands(g,SK,s,P,.95)
    parts={}
    if legs:
        PT=ell(X,Y,Z,(0,-.05,.0),(.290*fat,.16,.235));SH=g.full()
        for s in(1,-1):
            if flat:Q=[(s*.13,-.06,.04),(s*.20,.0,.42),(s*.19,-.10,.80)];ft=np.array([s*.19,-.10,.92]);tube(g,PT,Q[:2]+[(s*.20,-.03,.55)],[.150,.125,.122],k=.05,n=12);tube(g,SK,Q[1:]+[tuple(ft)],[.085,.075,.060],k=.02,n=10);SH=smin(SH,ell(X,Y,Z,ft+[0,.045,.02],(.080,.135,.075)),0)
            else:Q=[(s*.14,-.05,.02),(s*.23,-.06,.42),(s*.21,-.42,.40),(s*.20,-.66,.38)];ft=np.array([s*.20,-.745,.46]);tube(g,PT,Q[:3]+[(s*.21,-.50,.39)],[.160,.135,.112,.108],k=.05,n=16);tube(g,SK,Q[2:]+[(s*.20,-.72,.38)],[.074,.060,.060],k=.02,n=6);SH=smin(SH,ell(X,Y,Z,ft,(.088,.066,.165)),0);SH=smax(SH,(-.80-Y).astype(F),.02)
        PT=(PT+.004*np.sin(X*30+Y*18)).astype(F);parts['cloth2']=(PT,legs,5000);parts['cloth3']=(SH,'#2b2a35' if not flat else '#ffffff',1800)
    S=(S+.0055*np.sin(X*24+Y*30+3*np.sin(Z*9))*np.clip((.36-Y)*4,0,1)).astype(F)
    if collar:
        CL=g.full()
        for s in(1,-1):tube(g,CL,[(s*.01,.520,-.165),(s*.150,.505,-.085),(s*.185,.450,.075),(s*.055,.380,.205)],[.030,.036,.040,.018],k=.02,n=12)
        parts['cloth4']=(CL,collar,2200)
    if apron:
        A=np.maximum(np.maximum(np.abs(S-.012)-.012,np.abs(X)-(.175+.30*np.clip(.28-Y,0,.35))),np.maximum(Y-.33,.04-Z)).astype(F);A=smax(A,(np.abs(X)-.23).astype(F),.02)
        for s in(1,-1):tube(g,A,[(s*.15,.32,.20),(s*.165,.44,.12),(s*.12,.53,-.05)],[.018,.018,.018],n=8)
        parts['cloth4']=(A,apron,3500)
    if shawl:
        W=smin(ell(X,Y,Z,(0,.40,.01),(.345,.185,.275)),cone(X,Y,Z,(0,.45,.0),(0,.70,-.01),.31,.25),.08);W=(W+.012*np.sin(np.arctan2(X,Z)*10)*np.clip((.50-Y)*5,0,1)).astype(F);parts['hijab']=(W,shawl,5000)
    occ=np.minimum.reduce([SK,S]+[p[0]for p in parts.values()]);q=.62;B={'skin_b':mesh(g,SK,skin,occ,int(9000*q)),('strip' if strip else 'lurik' if lurik else 'cloth1'):mesh(g,S,shirt,occ,int(11000*q))}
    for k,(D,c,t)in parts.items():B[k]=mesh(g,D,c,occ,int(t*q))
    return B
FAST='-f'in sys.argv
if __name__=='__main__':
    R=dict(jaja=jaja,mimin=mimin,roni=roni,jon=jon,tejo=tejo,dodo=dodo,karyo=karyo,ina=ina,bram=bram,sari=sari);W=[a for a in sys.argv[1:]if a in R]or list(R)
    for w in W:
        hd,B=R[w]();P={**{'H_'+k:m for k,m in hd.items()},**{'B_'+k:m for k,m in B.items()}}
        for q,e in((0,''),(1,'-l')):d=pack(P,q);open(OUT+f'r-{w}{e}.bin','wb').write(d);print(w+e,sum(len(O[q][3])for O in P.values()),'segitiga',len(d)//1024,'KB')
