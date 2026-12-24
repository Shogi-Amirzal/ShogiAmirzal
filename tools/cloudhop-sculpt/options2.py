from options import *
def orient(n):
    n=np.array(n,float)/np.linalg.norm(n);return(math.degrees(math.acos(max(-1,min(1,n[1])))),math.degrees(math.atan2(n[0],n[2])),0)
def surf(P,p,off=0.):
    X=fa([p])
    for _ in range(16):X=fa(X-grad(P,X)*(ev(P,X)-off)[:,None]*.9)
    return X[0].astype(float),grad(P,X)[0].astype(float)
def smile(M,w,y,z,up=.036,dip=.022,r=.0048,col='#262633',n=34,bone='head',tilt=0.):
    pr=None;out=[]
    for t in np.linspace(-1,1,n):
        try:p=np.array(zs(M,w*t,y-dip*math.sin(abs(t)*math.pi*.6)+up*abs(t)**2.4+tilt*max(0,t)))
        except Exception:continue
        if pr is not None:M.rc(pr,r,p,r,col,1,bone,5,op=2,cs=.003)
        pr=p;out.append(p)
    c=[q for q in out if q[0]>=-1e-6];c[0][0]=0;return c
# helai yang menempel: tiap titik diproyeksikan ke permukaan, jadi jatuh mengikuti badan
def hug(M,P0,p,d,L,w,cols,bone,lift=.012,n=5,fl=.62,tip=.004,k=.010,side=0.,k0=.02,down=0.):
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d);q,nn=surf(P0,p);out=[q-nn*w*.45];st=L/(n-1);nm=nn
    for i in range(1,n):
        d=d-nn*np.dot(d,nn)+np.array((0,-down*.25,0));d/=np.linalg.norm(d);sd=np.cross(nn,d)*side*math.sin(i/(n-1)*4.5)
        q,nn=surf(P0,q+(d+sd)*st);out.append(q+nn*(lift*(i/(n-1))**1.3-w*.12*(1-i/(n-1))))
    lock(M,out,w,cols,bone,tip=tip,k=k,cs=.018,flat=tuple(nm),fl=fl,k0=k0,prof=(.75,1,.88,.50))
def around(P0,phi,y,cz=.02,r=.30):return surf(P0,(r*math.sin(phi),y,cz+r*math.cos(phi)))[0]
def coat(M,style,rn,front,back,cz=.02,y0=.0,f0=50,wide=1.,bh=.62,rows=None):
    # front/back: warna helai depan dan belakang; style: flow | shingle | sleek
    R=rows or {'flow':[(.500,.17,.058,9),(.600,.21,.062,9),(.715,.24,.062,8)],'shingle':[(.475,.115,.052,11),(.540,.12,.052,11),(.605,.12,.052,10),(.670,.12,.050,10),(.735,.12,.046,9)],'sleek':[(.505,.13,.050,11)]}[style]
    P0=M.arr()
    for j,(y,L,w,m) in enumerate(R):
        for i in range(m):
            ph=math.radians(f0+(180-f0)*(i+.5*(j%2)+rn.uniform(-.12,.12))/(m-.5))
            for q in(1,-1):
                if q<0 and ph>math.radians(176):continue
                yy=y+y0+rn.uniform(-.012,.012);p=around(P0,q*ph,yy,cz);b_=sst(math.radians(85),math.radians(130),ph)
                d=(q*math.sin(ph)*.10,-1,-.30-.55*b_);hug(M,P0,p,d,L*rn.uniform(.88,1.12),w*wide*rn.uniform(.9,1.1),back if ph>math.radians(105) else front,'head' if yy>bh and ph<math.radians(115) else 'body',side=rn.uniform(-.25,.25) if style=='flow' else 0,lift=.050 if style=='flow' else .042,n=6 if style=='flow' else 5,down=.5 if style=='flow' else 0,k=.006,fl=.72,k0=.014)
# jubah bulu: akar di punggung dan bahu, ujung ke belakang bawah, tiap baris menutupi akar baris berikutnya
def cape(M,rn,rows,cy,col,r=.32,bone='body',k=.011):
    P0=M.arr()
    for j,(z0,L,w,m,hi,lift) in enumerate(rows):
        for i in range(m+1):
            th=math.radians(hi)*(i+.5*(j%2))/m
            for q in((1,-1) if th>.01 else (1,)):
                t_=th+rn.uniform(-.05,.05)*(th>.01);S,C_=math.sin(t_),math.cos(t_);p,nn=surf(P0,(q*r*S,cy+r*C_,z0));d=np.array((q*S*.12,-.30-.85*S,-1.+.45*S));d/=np.linalg.norm(d);l=L*rn.uniform(.9,1.1);out=[p-nn*w*.95]
                for u,h in((.33,.02),(.68,.42),(1.,1.)):
                    x,n2=surf(P0,p+d*l*u);out.append(x+n2*lift*h)
                lock(M,out,w*rn.uniform(.93,1.07),col(S),bone,tip=.003,k=k,cs=.024,flat=tuple(nn),fl=.70,k0=.02,prof=(.7,1,.80))
# ============ SERIGALA (surai helai seperti singa) ============
def wolf3(name,A,D,Lt,ir,ey=(.047,.052),brow=.3,mz=1.,ears=1.,hs=1.06,rl=1.,leg=1.,fang=0,tips=None,scar=0,seed=5,fur=None,fc=None):
    M=Model(name);H='head';quad_bones(M,(.11,.32,.16),(.11,.31,-.22),(0,.56,.19),(0,.42,-.31));M.tris=20000;M.lidcol=A;w=leg;rn=random.Random(seed);tp=tips or D
    M.ell((0,.400,.12),(.165,.185,.175),A,.03);M.rc((0,.395,.08),.150,(0,.385,-.19),.128,A,.06);M.ell((0,.27,.02),(.10,.075,.26),Lt,1,op=2,cs=.035);M.rc((0,.45,.16),.140,(0,.62,.20),.130,A,.05);M.ell((0,.55,-.10),(.075,.08,.26),D,.85,op=2,cs=.05)
    M.chain([(.11,.38,.15),(.118,.22,.158),(.118,.075,.170)],[.092*w,.060*w,.052*w],A,.045,lambda u:'hipFL' if u<.6 else 'footFL',4,m=1)
    M.ell((.120,.305,-.20),(.088,.138,.125),A,.05,'hipBL',m=1);M.chain([(.127,.25,-.19),(.130,.165,-.250),(.130,.065,-.215)],[.078*w,.049*w,.050*w],A,.03,lambda u:'hipBL' if u<.4 else 'footBL',4,m=1)
    M.ell((.118,.03,.19),(.12,.115,.13),Lt,1,op=2,cs=.022,m=1,bone='footFL');M.ell((.130,.03,-.21),(.12,.100,.13),Lt,1,op=2,cs=.022,m=1,bone='footBL');paw(M,.118,.190,.074,Lt,'footFL',cl='#2a2a36');paw(M,.130,-.205,.072,Lt,'footBL',cl='#2a2a36')
    tc=gr3(A,A,tp)
    M.chain([(0,.425,-.29),(0,.43,-.42),(0,.47,-.55),(0,.56,-.66),(0,.68,-.71)],[.052,.092,.118,.092,.010],A,.03,'tail',6,cols=tc,mat=2,cs=.03)
    for q in range(7):
        a=q/7*6.2832;c,s=math.cos(a),math.sin(a);lock(M,[(.03*c,.43+.03*s,-.38),(.095*c,.475+.080*s,-.52),(.090*c,.56+.075*s,-.65),(.035*c,.70+.03*s,-.735)],.054,tc,'tail',tip=.005,k=.014,cs=.03)
    i0=len(M.P)
    # kepala: tengkorak lebar, moncong tebal, dahi menurun halus
    M.ell((0,.745,.205),(.182,.158,.172),A,.05,H);M.ell((.088,.690,.255),(.100,.086,.110),A,.05,H,m=1);M.chain([(0,.735,.31),(0,.705,.40),(0,.690,.455+.05*mz)],[.092,.074,.058],A,.055,H,4,flat=(0,1,0),fl=.95)
    M.ell((0,.628,.38),(.170,.082,.26),Lt,1,H,op=2,cs=.018);M.ell((.112,.690,.36),(.070,.058,.10),Lt,1,H,op=2,cs=.022,m=1);M.ell((.074,.815,.35),(.030,.022,.08),Lt,.95,H,op=2,cs=.012,m=1,rot=(0,0,14));M.ell((0,.885,.24),(.055,.12,.22),D,.8,H,op=2,cs=.045)
    zN=.455+.05*mz;M.ell((.034,.668,zN-.005),(.046,.038,.046),Lt,.022,H,m=1);M.rc((0,.622,.34),.060,(0,.618,zN-.035),.036,Lt,.014,H);M.ell((0,.722,zN+.048),(.040,.030,.028),'#20202b',.010,H,5);M.ell((-.012,.738,zN+.064),(.013,.006,.008),'#8f93a8',.8,H,5,op=2,cs=.003);M.rc((0,.70,zN+.06),.0045,(0,.670,zN+.055),.0045,'#20202b',1,H,5,op=2,cs=.0025);jawset(M,smile(M,.086,.648,0,up=.030,dip=.020))
    if fang:M.rc((.040,.640,zN-.002),.010,(.042,.606,zN+.002),.0015,'#ffffff',.003,H,0,m=1)
    e=ears;M.rc((.110,.850,.165),.088*e,(.150,.990+.045*e,.145),.016,A,.026,H,m=1,flat=(.25,0,1),fl=.6);M.rc((.116,.862,.222),.050*e,(.147,.955+.04*e,.190),.009,'#6d5560',.012,H,5,m=1,op=1,flat=(.25,0,1),fl=.55);M.rc((.116,.862,.216),.058*e,(.147,.962+.04*e,.188),.014,'#8a6a74',1,H,0,m=1,op=2,flat=(.25,0,1),fl=.62,cs=.010);M.ell((.150,1.02,.145),(.05,.045,.05),D,.9,H,m=1,op=2,cs=.03)
    # surai pipi dan leher berlapis
    M.ell((0,.68,.04),(.195,.190,.125),A,.04,H,2);M.ell((0,.625,-.055),(.185,.170,.165),A if fur else D,.05,'body',2);M.ell((0,.55,-.17),(.135,.115,.15),A if fur else D,.06,'body',2)
    for n,r0,z0,L,g,bk,ww,c in() if fur else ((13,.120,-.06,.24,.80,1.1,.064,gr3(D,D,tp)),(16,.140,.03,.235,.78,1.0,.056,gr3(A,A,D)),(14,.155,.125,.185,.85,.55,.046,gr3(A,Lt,Lt))):
        for i in range(n):
            a=(i+.5*(n%2)+rn.uniform(-.15,.15))/n*6.2832
            if math.cos(a)>(.12 if z0<0 else .62 if z0<.1 else .30):continue
            P_=strand(rn,a,r0,z0,.70,L*rl*rn.uniform(.88,1.1),g,bk,.14,6,rn.uniform(0,6.28));lock(M,P_,ww*rn.uniform(.9,1.08),c,k=.013,cs=.024,tip=.004,fl=.8,flat=(math.sin(a)*.6,math.cos(a)*.6,.8))
    for x,y,z,x1,y1,z1,ww in() if fur else ((0,.780,-.07,0,.700,-.295,.070),(.085,.765,-.05,.115,.690,-.270,.066),(.150,.725,-.03,.215,.640,-.225,.062),(.05,.690,-.17,.065,.565,-.370,.066),(.130,.660,-.13,.185,.530,-.320,.062),(0,.600,-.25,0,.470,-.430,.060),(.085,.570,-.23,.125,.440,-.375,.056)):
        for q in((1,-1) if x else (1,)):lock(M,[(q*x,y,z),(q*(x*.6+x1*.4),(y+y1)/2+.052,(z+z1)/2-.025),(q*x1,y1,z1)],ww,gr3(D,D,tp),'body',tip=.005,k=.012,cs=.024,flat=(q*x*2,.7,-1),fl=.8)
    for x,y1,z1 in((0,.985,.225),(.05,.960,.200),(-.05,.965,.190)):lock(M,[(x,.880,.245),(x*1.1,.925,.250),(x*1.4,y1,z1-.03)],.040,D,tip=.004,k=.014)
    M.eye((.082,.768,.350),ey,20,2,ir[0],ir[1],look=(-.12,-.03),pup=.40,ir=.80,rim=1.10,depth=.48);y=ey[1];M.chain([(.024,.772+y*(1.02-brow*.9),.392),(.080,.774+y*(1.30-brow*.35),.376),(.142,.774+y*(1.25+brow*.4),.318)],[.012,.020,.009],D,.014,H,5,m=1,flat=(.3,0,1),fl=.75)
    if scar:M.rc((-.100,.862,.40),.0065,(-.114,.690,.43),.004,'#ffd0c6',.95,H,0,op=2,cs=.003)
    M.scale(i0,(0,.62,.18),hs)
    if fur:
        M.ell((0,.615,.045),(.200,.200,.185),A,.06,'body',2);M.ell((0,.50,.02),(.178,.150,.235),A,.06,'body',2);[M.ell((0,.68-.05*t,-.10-.05*t),(.10+.05*t,.13+.05*t,.13+.06*t),D,.34,op=2,cs=.05) for t in(0,.5,1,1.5)]
        dk,ww_='#6f788a' if fc is None else fc[0],'#b9c0ce' if fc is None else fc[1];cc=lambda S:gr3(dk,D,ww_) if S<.72 else gr3(D,A,Lt) if S<.90 else gr3(ww_,A,Lt)
        if fur=='flow':cape(M,rn,((.085,.27,.066,4,88,.090),(-.030,.27,.068,4,86,.095),(-.145,.24,.062,4,80,.085),(-.235,.18,.050,2,52,.060)),.50,cc,k=.007)
        if fur=='shingle':cape(M,rn,((.085,.17,.052,5,90,.085),(.000,.17,.054,5,90,.090),(-.085,.17,.052,5,88,.088),(-.170,.16,.048,4,78,.080),(-.245,.13,.040,3,62,.065)),.50,cc,k=.006)
        if fur=='sleek':[M.ell((0,.72-.10*t,-.02-.18*t),(.10+.02*t,.10,.15),D,.45,op=2,cs=.05,mat=-1) for t in(0,.5,1,1.4)]
        for q in(1,-1):
            for P_,w_,c in([([(.160,.735,.200),(.205,.700,.170),(.232,.655,.130)],.044,gr3(A,A,D)),([(.155,.690,.225),(.200,.645,.200),(.222,.590,.165)],.042,gr3(A,Lt,Lt))] if fur=='sleek' else [([(.160,.76,.20),(.215,.715,.17),(.262,.650,.125)],.044,gr3(A,A,D)),([(.160,.715,.215),(.212,.660,.195),(.250,.585,.155)],.046,gr3(A,A,D)),([(.150,.670,.235),(.200,.605,.225),(.228,.525,.195)],.046,gr3(A,Lt,Lt)),([(.135,.640,.265),(.172,.570,.268),(.190,.485,.245)],.044,gr3(Lt,Lt,Lt))] if fur=='shingle' else (([(.165,.775,.150),(.222,.715,.135),(.248,.625,.120),(.240,.535,.105)],.056,gr3(A,A,D)),([(.150,.735,.215),(.205,.675,.215),(.228,.590,.205),(.215,.495,.190)],.058,gr3(A,Lt,Lt)),([(.135,.685,.265),(.175,.625,.280),(.190,.545,.275),(.172,.455,.262)],.054,gr3(Lt,Lt,Lt)))):lock(M,[(q*x,y,z) for x,y,z in P_],w_,c,H,tip=.004,k=.010,cs=.024,flat=(q*1,.2,.5),fl=.75,k0=.028)
    # dada + punggung
    for x,y,z,x1,y1,z1,ww in((0,.58,.24,0,.290,.345,.070),(.07,.58,.21,.105,.320,.310,.068),(.14,.58,.14,.200,.370,.225,.066),(.035,.46,.27,.050,.225,.315,.054),(.10,.45,.22,.130,.245,.255,.050)):
        for s in((1,-1) if x else (1,)):lock(M,[(s*x,y,z),(s*(x+.015),y-.035,z+.050),(s*(x*.35+x1*.65),(y+y1)/2-.02,z1+.012),(s*x1,y1,z1)],ww*(.8+.2*rl),gr3(Lt,Lt,Lt) if x<.12 else gr3(A,Lt,Lt),'body',tip=.005,k=.013,flat=(s*x*2,.2,1),fl=.8)
    for x,y,z,x1,y1,z1,ww in() if fur else ((0,.70,.02,0,.560,-.18,.080),(.09,.66,.03,.150,.500,-.12,.074),(0,.55,-.08,0,.490,-.30,.062),(.07,.53,-.06,.120,.430,-.24,.060)):
        for s in((1,-1) if x else (1,)):lock(M,[(s*x,y,z),(s*(x+x1)/2,(y+y1)/2+.035,(z+z1)/2-.01),(s*x1,y1,z1)],ww,gr3(D,D,tp),'body',tip=.005,k=.014)
    return M
def wolf_d():return wolf3('wolf_d','#8b95a8','#454d61','#f2f4f8',('#ffc845','#d97a10'),brow=.42,rl=1.1,seed=5)
def wolf_e():return wolf3('wolf_e','#eef1f7','#9aa3b4','#ffffff',('#7fdcff','#2a7fd0'),ey=(.052,.060),brow=.22,rl=1.22,ears=.92,mz=.75,hs=1.12,tips='#747d90',seed=8)
def snow(n,fur,seed):return wolf3(n,'#eef1f7','#9aa3b4','#ffffff',('#7fdcff','#2a7fd0'),ey=(.052,.060),brow=.22,rl=1.22,ears=.92,mz=.75,hs=1.12,tips='#747d90',seed=seed,fur=fur)
def wolf_g():return snow('wolf_g','flow',8)
def wolf_h():return snow('wolf_h','shingle',9)
def wolf_i():return snow('wolf_i','sleek',10)
def wolf_f():return wolf3('wolf_f','#3a3d4c','#1b1d28','#8d93a6',('#ff5a4a','#b01e22'),ey=(.047,.044),brow=.62,rl=1.15,ears=1.05,mz=1.25,leg=1.08,fang=1,scar=1,seed=3)
# ============ GAJAH ============
def ele(name,A,Dk,Lt,Pk,mode):
    from scipy.interpolate import CubicSpline
    M=Model(name);H='head';Iv='#fff3d6';M.tris=18000;M.lidcol=A;woo=mode=='mammoth';sk=1 if woo else 4;rn=random.Random(7)
    quad_bones(M,(.150,.40,.16),(.158,.39,-.21),(0,.72,.22),(0,.52,-.38),ry=.50,foot=.14);M.bone('trunk',(0,.80,.42),'head');M.bone('trunk2',(0,.47,.575),'trunk');M.bone('earL',(.18,.90,.20),'head');M.bone('earR',(-.18,.90,.20),'head')
    # badan tinggi dan gendut
    M.ell((0,.525,-.04),(.305,.280,.350),A,.03,mat=sk);M.ell((0,.62,-.02),(.240,.210,.28),A,.09,mat=sk);M.ell((0,.43,-.03),(.290,.215,.31),A,.07,mat=sk);M.ell((0,.26,-.02),(.19,.09,.27),Lt,.7,op=2,cs=.06,mat=-1);M.rc((0,.60,.16),.190,(0,.74,.22),.170,A,.06,mat=sk)
    for z,b in((.165,'F'),(-.215,'B')):
        M.chain([(.150,.46,z),(.160,.25,z+.004),(.163,.075,z+.008)],[.122,.104,.108],A,.05,lambda u,b=b:f'hip{b}L' if u<.6 else f'foot{b}L',4,m=1,mat=sk);M.ell((.164,.045,z+.014),(.112,.050,.116),A,.02,f'foot{b}L',sk,m=1)
        for t in(-1.5,-.5,.5,1.5):M.ell((.164+t*.044,.034,z+.116-abs(t)*.017),(.024,.028,.018),Iv,.005,f'foot{b}L',0,m=1,rot=(0,t*20,0))
        if not woo:
            for y in(.20,.155):M.rc((.075,y,z+.105),.004,(.245,y+.006,z+.085),.004,Dk,.35,f'hip{b}L',-1,op=2,m=1,cs=.005)
    if mode=='royal':
        R1,R2,G='#c8324a','#8e1f3f','#ffc93a';P0=M.arr()
        for y,h,col in((.62,.30,R1),):
            M.box((0,.68,-.06),(.40,.205,.185),.03,R1,1,'body',2,op=2,cs=.004)
        for z in(-.245,.125):M.box((0,.68,z),(.40,.205,.016),.01,G,1,'body',0,op=2,cs=.003)
        M.box((0,.485,-.06),(.40,.018,.20),.01,G,1,'body',0,op=2,cs=.003)
        for z in(-.18,-.06,.06):
            p,n=surf(P0,(.33,.60,z));M.ell(p,(.034,.034,.034),G,1,'body',0,op=2,m=1,cs=.003);M.ell(p,(.018,.018,.018),R2,1,'body',0,op=2,m=1,cs=.003)
        for z in np.linspace(-.22,.10,7):p,n=surf(P0,(.34,.478,z),.006);M.rc(p,.013,p-np.array((0,.045,0)),.017,G,.004,'body',0,m=1,cs=.002)
    if woo:
        W1,W2,W3='#5c3420','#7d4a2c','#a06a40'
        cape(M,rn,((.150,.24,.070,5,96,.070),(.055,.25,.072,5,98,.078),(-.040,.25,.072,5,98,.080),(-.135,.24,.070,5,96,.078),(-.225,.22,.064,4,90,.070),(-.300,.17,.054,3,75,.055)),.50,lambda S:gr3('#4a2817',W2,W3) if S<.8 else gr3(W1,W2,'#b98050'),r=.46,k=.008)
    # kepala berkubah dua
    M.ell((0,.895,.250),(.200,.190,.180),A,.05,H,sk);M.ell((.070,.990,.245),(.105,.095,.115),A,.045,H,sk,m=1);M.ell((.110,.815,.310),(.105,.095,.105),A,.05,H,sk,m=1)
    c=np.array([(0,.860,.360),(0,.775,.475),(0,.640,.545),(0,.500,.575),(0,.375,.610),(0,.320,.690),(0,.375,.755)]);rad=[.112,.098,.080,.068,.059,.055,.058];q=np.linspace(0,6,33);cs_=CubicSpline(range(7),c);rr=CubicSpline(range(7),rad);tb=lambda a:H if a<.8 else 'trunk' if a<3.0 else 'trunk2'
    for a_,b_ in zip(q[:-1],q[1:]):M.rc(cs_(a_),float(rr(a_)),cs_(b_),float(rr(b_)),A,.07 if a_==0 else .012,tb(a_),0)
    for u in np.arange(1.2,5.4,.42):
        o=cs_(u);d=cs_(u,1);d/=np.linalg.norm(d);up=-np.cross([1,0,0],d);R_=float(rr(u));P=[o+(np.array([1,0,0])*math.sin(a)+up*math.cos(a))*R_ for a in np.linspace(-1.0,1.0,11)]
        for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0045,b_,.0045,Dk,.45,'trunk',-1,op=2,cs=.004)
    e=cs_(6.0);M.ell(e+np.array([0,.050,.020]),(.028,.026,.028),'#b9788a',.012,'trunk2',0,op=1);M.ell(e+np.array([0,.048,.020]),(.038,.026,.038),Pk,1,'trunk2',0,op=2,cs=.006)
    # telinga lebar bergelombang
    es=.66 if woo else 1.
    for (x,y,z),(a,b,t),r_ in(((.375,.900,.150),(.215,.215,.034),-8),((.345,.755,.155),(.135,.150,.030),16),((.290,.690,.165),(.075,.080,.026),20)):
        x=.18+(x-.18)*es;y=.90+(y-.90)*es;M.ell((x,y,z),(a*es,b*es,t),A,.03,'earL',sk,m=1,rot=(4,26,r_))
    M.rc((.15,.92,.20),.055,(.18+.10*es,.90,.185),.026,A,.03,'earL',sk,m=1,flat=(-.4,0,1),fl=.6)
    for (x,y,z),(a,b,t),r_ in(((.385,.890,.190),(.170,.170,.034),-8),((.350,.760,.190),(.098,.112,.030),16)):
        x=.18+(x-.18)*es;y=.90+(y-.90)*es;M.ell((x,y,z),(a*es,b*es,t),Pk,1,'earL',0,m=1,op=2,rot=(4,26,r_),cs=.018)
    # mulut + gading
    M.rc((0,.725,.32),.085,(0,.700,.405),.050,A,.02,H,sk);M.ell((0,.742,.44),(.055,.016,.055),'#8a3a4a',1,H,5,op=2)
    if woo:M.chain([(.118,.765,.390),(.175,.640,.480),(.215,.545,.600),(.190,.560,.735),(.120,.665,.790)],[.036,.034,.030,.022,.005],Iv,.008,H,6,m=1,mat=0)
    else:M.chain([(.118,.765,.395),(.150,.680,.480),(.150,.655,.570)],[.034,.029,.008],Iv,.008,H,5,m=1,mat=0,cs=.004)
    M.ell(M.snap((.175,.815,.42)),(.045,.030,.05),Pk,.5,H,-1,op=2,cs=.020,m=1)
    M.chain([(0,.54,-.36),(.02,.44,-.43),(.04,.31,-.45),(.06,.24,-.48)],[.034,.020,.016,.014],A,.02,'tail',4,mat=sk)
    for a in range(5):q_=a/5*6.28;M.tuft((.058,.26,-.475),(.07+.04*math.cos(q_),.115,-.505+.04*math.sin(q_)),.022,Dk,bone='tail',bend=(.012*math.cos(q_),0,.012*math.sin(q_)),k0=.01)
    if woo:
        M.eye((.112,.898,.402),(.046,.049),25,2,'#e0a040','#7a3c12',look=(-.09,-.02),pup=.46,ir=.82,rim=1.09,depth=.52,lid='#3a1e12');M.chain([(.060,.950,.424),(.114,.973,.406),(.168,.980,.350)],[.013,.018,.009],'#3a1e12',.014,H,5,m=1,flat=(.4,0,1),fl=.85,mat=2);pass
        for dx,l in():
            P=[M.snap((-(.092+dx+.014*t),1.010-.20*l*t-.02*(1-l),.44)) for t in np.linspace(0,1,9)]
            for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0062,b_,.0050,'#d9a486',.95,H,0,op=2,cs=.003)
    else:M.eye((.112,.905,.402),(.046,.056),25,2,'#c98a4a','#5c3216',look=(-.08,0),pup=.52,ir=.82,rim=1.05,depth=.5);M.chain([(.070,.975,.408),(.116,.988,.395),(.160,.965,.358)],[.008,.012,.007],Dk,.008,H,4,m=1,flat=(.4,0,1),fl=.7)
    if not woo:
        for x,x1,y1,z1 in[(0,.01,1.145,.23),(.035,.07,1.12,.20),(-.035,-.065,1.125,.21),(.012,.03,1.13,.30)]:M.tuft((x,1.045,.25),(x1,y1,z1),.024,Dk,bone=H,bend=(0,.02,.01),k0=.012)
    if mode=='royal':
        P1=M.arr();pr=None
        for t in np.linspace(-1,1,17):
            p,n=surf(P1,(.150*t,1.030-.075*(1-abs(t)),.45),.004)
            if pr is not None:M.rc(pr,.012,p,.012,G,.004,H,0,cs=.002)
            pr=p
        p,n=surf(P1,(0,.945,.50),.004);M.ell(p,(.030,.036,.018),G,.004,H,0,cs=.002);M.ell(p+n*.010,(.018,.023,.014),'#2fb5a8',.003,H,0,cs=.002)
    if woo:
        W1,W2,W3='#5c3420','#7d4a2c','#a06a40'
        for x,y,z,x1,y1,z1 in((0,1.05,.22,.02,1.20,.27),(.06,1.04,.22,.12,1.165,.24),(-.06,1.04,.22,-.11,1.17,.23),(0,1.05,.14,0,1.19,.10),(.09,1.02,.16,.17,1.11,.12),(-.09,1.02,.16,-.17,1.11,.12),(.03,1.05,.29,.06,1.10,.41),(-.03,1.05,.29,-.03,1.11,.415)):lock(M,[(x,y,z),((x+x1)/2,(y+y1)/2+.03,(z+z1)/2),(x1,y1,z1)],.056,gr2(W1,W3),tip=.005,k=.014)
        for s in(1,-1):
            for x,z,l in((.13,.32,.20),(.17,.25,.24),(.18,.17,.24)):lock(M,[(s*x,.80,z),(s*(x+.035),.72,z+.01),(s*(x+.02),.80-l,z+.01)],.052,gr2(W1,W2),tip=.005,k=.014)
    return M
def elephant_a():return ele('elephant_a','#8fa0c4','#5b6790','#b4c0dc','#f3a5b0','classic')
def elephant_b():return ele('elephant_b','#a3a4b4','#62627a','#c6c6d2','#f0a898','royal')
def elephant_c():return ele('elephant_c','#8a5a3a','#4a2a1c','#b08258','#d99a86','mammoth')
# ============ BERUANG lebih gembul ============
def bear_new():
    import inspect
    src=inspect.getsource(bear)
    for a,b in(("(.255,.235,.330)","(.300,.275,.345)"),("(.265,.225,.230)","(.310,.265,.250)"),("(.205,.195,.170)","(.240,.225,.185)"),("[r,r*.95,r*.88]","[r*1.12,r*1.08,r*1.0]"),("(.232,.190,.190)","(.248,.200,.195)"),("(.128,.108,.125)","(.142,.118,.130)"),("(.140,.29,z),(.155,.16,z+.008),(.158,.07,z+.012)","(.165,.29,z),(.180,.16,z+.008),(.183,.07,z+.012)"),("paw(M,.158,z+.028,.100","paw(M,.183,z+.028,.110"),("(.205*math.sin(a),.560-.038*math.cos(a),.170+.180*math.cos(a))","(.232*math.sin(a),.572-.040*math.cos(a),.165+.205*math.cos(a))"),("[(.085,.515,.345),(.120,.42,.375),(.128,.32,.365)]","[(.085,.525,.368),(.120,.43,.392),(.128,.33,.378)]"),("(.080,.530,.355)","(.080,.540,.378)"),("(.128+dx,.285,.365),.012,(.130+dx*1.1,.245,.362)","(.128+dx,.295,.378),.012,(.130+dx*1.1,.255,.374)")):
        assert a in src,a;src=src.replace(a,b)
    g=dict(globals());exec(src,g);M=g['bear']();M.name='bear';M.bones=[(n,np.array((p[0]*1.18,p[1],p[2])) if n[:3]=='hip' or n[:4]=='foot' else p,q) for n,p,q in M.bones];M.tris=18000;return M
def ytop(M,z):
    ys=np.linspace(.95,.3,160);d=ev(M.arr(),fa([(0,y,z) for y in ys]));return float(ys[np.argmax(d<0)])
# ============ PAUS TUA ============
def whale2(name,A,Dk,W,Bw,ir,mode):
    M=Model(name);H='head';M.tris=18000;M.lidcol=A;sperm=mode=='sperm';rn=random.Random(4)
    M.bone('body',(0,.40,0));M.bone('head',(0,.40,.10),'body');M.bone('tail',(0,.42,-.24),'body');M.bone('hipFL',(.22,.28,.08),'body');M.bone('hipFR',(-.22,.28,.08),'body');M.bone('tail2',(0,.48,-.47),'tail');M.bone('hipBL',(.03,.63,-.60),'tail2');M.bone('hipBR',(-.03,.63,-.60),'tail2')
    if sperm:
        M.box((0,.445,.185),(.215,.225,.275),.150,A,.03,'body',0);M.ell((0,.43,-.04),(.245,.235,.30),A,.08,mat=0);M.rc((0,.200,.02),.085,(0,.190,.330),.050,Bw,.018,'body',0,flat=(0,1,0),fl=.8)
    else:M.ell((0,.420,.12),(.285,.265,.320),A,.03,mat=0);M.ell((0,.325,.25),(.240,.170,.235),A,.06,mat=0)
    M.chain([(0,.415,.03),(0,.400,-.18),(0,.430,-.36),(0,.520,-.50),(0,.635,-.59)],[.250,.200,.120,.068,.044],A,.06,lambda u:'body' if u<.3 else 'tail' if u<.66 else 'tail2',6,mat=0)
    M.chain([(0,.63,-.59),(.105,.700,-.615),(.220,.710,-.660),(.305,.650,-.730)],[.044,.068,.052,.006],A,.02,'hipBL',6,m=1,flat=(.05,.85,.5),fl=.38,mat=0);L_=1.0 if not sperm else .62
    M.chain([(.185,.275,.12),(.185+.14*L_,.200,.06),(.185+.235*L_,.150,-.04),(.185+.255*L_,.135,-.13)],[.058,.070,.050,.006],A,.02,'hipFL',6,m=1,flat=(.35,1,.1),fl=.42,mat=0)
    if sperm:
        for z,h in((-.16,.050),(-.24,.040),(-.31,.032),(-.37,.026)):y=ytop(M,z);M.ell((0,y-.004,z),(.026,h,.045),A,.02,'body' if z>-.2 else 'tail',0)
    else:M.chain([(0,.640,-.02),(0,.705,-.10),(0,.712,-.175)],[.066,.038,.006],A,.03,'body',4,flat=(1,0,0),fl=.45,mat=0)
    if not sperm:
        M.ell((0,.165,.18),(.295,.235,.47),W,1,op=2,mat=0,cs=.010);M.ell((0,.31,-.25),(.11,.08,.28),W,1,op=2,mat=0,cs=.02);M.ell((.36,.11,.0),(.19,.075,.22),W,1,op=2,m=1,mat=0,cs=.012,bone='hipFL')
        for x in(0,.05,.10,.15,.197):
            ar=M.arr();X=fa([(x*(1-.25*abs(z-.13)/.3),.0,z) for z in np.linspace(.46,-.12,40)])
            for _ in range(40):d=ev(ar,X);X[:,1]+=np.clip(d,-.02,.02)*.9
            q=[tuple(v) for v in X if v[1]<.36]
            for a_,b_ in zip(q[:-1],q[1:]):M.rc(a_,.0068,b_,.0068,Bw,.9,'body',0,m=x>0,op=2,cs=.004)
        ar=M.arr();pr=None
        for t in np.linspace(0,1,40):
            a=t*1.02;p=M.snap((.34*math.sin(a),.325+.070*t**2.4,.13+.37*math.cos(a)))
            if pr is not None:M.rc(pr,.0062,p,.0062,Dk,.012,'body',5,m=1,op=1);M.rc(pr,.0072,p,.0072,Dk,1,'body',5,m=1,op=2,cs=.003)
            pr=p
    else:
        pr=None
        for t in np.linspace(0,1,30):
            p=M.snap((.10+.115*t,.232+.045*t*t,.42-.30*t))
            if pr is not None:M.rc(pr,.006,p,.006,Dk,1,'body',5,m=1,op=2,cs=.003)
            pr=p
        M.ell((0,.21,.34),(.19,.065,.16),W,.8,op=2,mat=0,cs=.03);pr=None
        for t in np.linspace(-1,1,36):
            p=np.array(M.snap((.175*t,.275+.055*abs(t)**2.2,.50-.09*abs(t)**3)))
            if pr is not None:M.rc(pr,.0062,p,.0062,Dk,1,'body',5,op=2,cs=.003)
            pr=p
        for p0,p1 in(((.12,.60,.40),(.19,.50,.33)),((.06,.62,.41),(.15,.47,.43)),((-.18,.56,.30),(-.21,.40,.22)),((-.05,.655,.30),(-.14,.62,.16))):
            P=[M.snap(np.array(p0)*(1-t)+np.array(p1)*t) for t in np.linspace(0,1,9)]
            for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0055,b_,.0045,'#c9d3de',.85,'body',0,op=2,cs=.003)
    ey=(.200,.415,.340) if not sperm else (.205,.400,.345);yw=43 if not sperm else 48;rr_=(.050,.058)
    c=np.array(M.snap(ey,-.012));M.eye(tuple(c),rr_,yw,3,ir[0],ir[1],look=(-.16,-.05),pup=.52,ir=.84,rim=1.10,lid=Dk);Rm=rotm((-3,yw,0))
    # kelopak atas berat + kantung mata + kerut
    M.rc(c+Rm@np.array((-.050,.066,.020)),.017,c+Rm@np.array((.060,.030,.016)),.022,A,.014,'body',0,m=1)
    for k,(dy,w_) in enumerate(((-.062,.050),(-.078,.036))):
        P=[M.snap(c+Rm@np.array((w_*t,dy-.010*(1-t*t),.03))) for t in np.linspace(-1,1,9)]
        for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0045,b_,.0045,Dk,.6,'body',-1,op=2,m=1,cs=.004)
    for k in range(3):
        P=[M.snap(c+Rm@np.array((.075+.035*t,-.02+.028*k+(.018*(k-1))*t,.0))) for t in np.linspace(0,1,6)]
        for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0042,b_,.0030,Dk,.55,'body',-1,op=2,m=1,cs=.004)
    # alis putih lebat
    wh='#f6f9ff'
    for s in(1,-1):
        S_=np.array((s,1,1))
        for t,l,dn in((-.058,.060,.004),(-.034,.075,.012),(-.008,.085,.026),(.018,.090,.044),(.042,.085,.062)):
            p=c+Rm@np.array((t,.098-.22*max(0,t+.03),.012));q=p+Rm@np.array((l*.45,.012-dn*.6,.016));e_=p+Rm@np.array((l*.85,-dn*1.3,.008));lock(M,[p*S_,q*S_,e_*S_],.021,wh,'body',tip=.004,k=.008,k0=.010)
    if mode in('elder','sage'):
        n=13 if mode=='sage' else 11
        for i in range(n):
            t=(i-(n-1)/2)/((n-1)/2);x=(.150 if mode=='sage' else .125)*t;p=np.array(M.snap((x,.250-.01*abs(t),.50-.10*t*t)));l=(.27 if mode=='sage' else .175)*(1-.62*t*t);lock(M,[p-np.array((0,0,.01)),p+np.array((-x*.04,-l*.30,.026)),p+np.array((-x*.25,-l*.72,.040)),p+np.array((-x*.50+.006*math.sin(i*2.1),-l,.055))],.027,gr2(wh,'#d5deee'),'body',tip=.004,k=.010,k0=.014)
    # teritip
    B0=M.arr()
    for _ in range(26 if mode=='sperm' else 18):
        s=rn.choice((1,-1));p,n=surf(B0,rn.choice(((s*rn.uniform(.05,.22),rn.uniform(.56,.70),rn.uniform(-.05,.34)),(s*rn.uniform(.20,.30),rn.uniform(.22,.32),rn.uniform(.0,.30)),(s*rn.uniform(.30,.42),.17,rn.uniform(-.08,.04)))));r=rn.uniform(.010,.020)
        if np.linalg.norm(p-c*np.array((s,1,1)))<.12:continue
        M.ell(p,(r,r,r),'#e8e2d2',.006,'body' if abs(p[0])<.29 else ('hipFL' if s>0 else 'hipFR'),0,cs=.002);M.ell(p+n*r*.9,(r*.45,)*3,'#6b6a66',1,'body',5,op=2,cs=.003)
    if mode=='sage':
        G='#ffd86a';P0=M.arr();pts=[(.06,.68,.22),(.15,.63,.12),(.20,.58,-.02),(.16,.60,-.14),(.24,.48,-.08),(.10,.665,.02)]
        for a,b in((0,1),(1,2),(2,3),(2,4),(1,5),(5,3)):
            P=[M.snap(np.array(pts[a])*(1-t)+np.array(pts[b])*t) for t in np.linspace(0,1,8)]
            for u,v in zip(P[:-1],P[1:]):M.rc(u,.0032,v,.0032,G,.8,'body',0,op=2,m=1,cs=.003)
        for p in pts:M.ell(M.snap(p),(.013,)*3,'#fff3b8',1,'body',0,op=2,m=1,cs=.004)
    else:
        for _ in range(22):
            a=rn.uniform(-1.2,1.2);z=rn.uniform(-.20,.30);p=M.snap((.3*math.sin(a),.42+.3*math.cos(a),z));r=rn.uniform(.006,.015);M.ell(p,(r,r,r),Bw,.7,'body',0,op=2,cs=.005)
    p=M.snap((0,.80,.10) if not sperm else (-.06,.75,.38));M.ell(p,(.036,.016,.028),Dk,.012,op=0,mat=0);M.ell(p+np.array([0,.012,0]),(.020,.02,.014),Dk,.006,op=1,mat=5)
    return M
def whale_a():return whale2('whale_a','#2c5f95','#143459','#f1f6fb','#9fbcd8',('#8fc7ea','#2a6fae'),'elder')
def whale_b():return whale2('whale_b','#64738a','#2f3a4c','#d5dce4','#8795a8',('#c9a36a','#6b4420'),'sperm')
def whale_c():return whale2('whale_c','#23577a','#0f2b45','#e8f2f4','#7fb2c4',('#ffd772','#c98a1e'),'sage')
# ============ KURA-KURA ============
def turtle2(name,A,Lt,Dk,S,Pl,Pi,Rm_,mode,ir):
    M=Model(name);H='head';M.tris=18000;M.lidcol=A;rn=random.Random(5);snp=mode=='snap'
    quad_bones(M,(.185,.27,.17),(.190,.26,-.22),(0,.42,.24),(0,.26,-.36),ry=.36,foot=.11)
    M.ell((0,.365,-.05),(.285,.270,.335),S,.02,mat=0);M.ell((0,.265,-.05),(.265,.130,.315),'#e9d6a0',.02,mat=0);M.box((0,0,-.05),(.6,.262,.6),.02,'#e9d6a0',1,op=2,mat=0,cs=.010);D0=M.arr()
    pt=lambda th,ph,k=1.:(.285*math.sin(th)*math.sin(ph),.365+.270*math.cos(th),-.05+.335*math.sin(th)*math.cos(ph))
    cells=[(0.,0.,.118)]+[(.66,i/6*6.2832,.122) for i in range(6)]+[(1.21,(i+.5)/11*6.2832,.090) for i in range(11)]
    for th,ph,r in cells:
        p,n=surf(D0,pt(th,ph));o=orient(n)
        M.ell(p-n*.002,(r,.024,r),Pl,.006,'body',0,rot=o,cs=.005);
        for f_,c_ in((.66,Pi),):M.ell(p+n*.015,(r*f_,.040,r*f_),c_,.8,'body',0,op=2,rot=o,cs=.022)
        if snp and th<1.2:l=.085 if th<.3 else .078 if th<1 else .055;M.rc(p+n*.008,r*.50,p+n*(l+.012)+np.array((0,0,-.030)),.006,Pi,.016,'body',0,cs=.02)
    m=20
    for i in range(m):
        a=(i+.5)/m*6.2832;p=np.array((.292*math.sin(a),.285,-.05+.348*math.cos(a)));o=(0,math.degrees(a),0);M.ell(p,(.054,.030,.034),Rm_ if i%2 else Pi,.008,'body',0,rot=o,cs=.004)
        if snp and i%2:M.rc(p,.026,p+np.array((math.sin(a)*.058,.006,math.cos(a)*.058)),.005,Pi,.008,'body',0)
    for z,b,dz in((.195,'F',.030),(-.225,'B',-.020)):
        M.chain([(.160,.235,z-dz),(.210,.165,z+dz*.5),(.222,.065,z+dz)],[.078,.076,.076],A,.03,lambda u,b=b:f'hip{b}L' if u<.55 else f'foot{b}L',4,m=1,mat=3);M.ell((.224,.046,z+dz+.018),(.082,.050,.092),A,.025,f'foot{b}L',3,m=1)
        for t in(-1,0,1):M.rc((.224+t*.044,.032,z+dz+.090-abs(t)*.014),.021,(.224+t*.048,.016,z+dz+.128-abs(t)*.016),.006,'#f0e2bd',.006,f'foot{b}L',0,m=1)
        for y,x in((.215,.268),(.155,.288),(.185,.235)):M.ell((x,y,z+dz*.6+.055),(.026,.024,.03),Lt,.75,f'hip{b}L',-1,op=2,m=1,cs=.010)
    M.chain([(0,.26,-.34),(0,.23,-.42),(0,.21,-.50)],[.046,.032,.006],A,.02,'tail',4,mat=3)
    i0=len(M.P);M.chain([(0,.365,.20),(0,.450,.300),(0,.580,.345)],[.115,.105,.105],A,.03,lambda u:'body' if u<.25 else H,5,mat=3)
    for y,z in((.43,.385),(.485,.425)):M.rc((-.07,y,z-.005),.004,(.07,y,z-.005),.004,Dk,.5,H,-1,op=2,cs=.005)
    # kepala setara gaya hero lain: tengkorak lebar, paruh tumpul
    M.ell((0,.690,.335),(.172,.150,.165),A,.045,H,3);M.ell((.085,.635,.400),(.090,.078,.092),A,.045,H,3,m=1);M.ell((0,.648,.440),(.112,.072,.088),A,.05,H,3);M.rc((0,.600,.40),.078,(0,.592,.462),.058,Lt,.014,H,0)
    M.ell((0,.560,.46),(.17,.050,.16),Lt,1,H,-1,op=2,cs=.016);M.ell((0,.47,.40),(.075,.11,.08),Lt,.9,H,-1,op=2,cs=.025);M.ell(zs(M,.026,.668),(.0085,.010,.010),Dk,1,H,5,m=1,op=2,cs=.003);smile(M,.118,.606,0,up=.042 if not snp else .010,dip=.014,r=.0055,col=Dk)
    pass
    P0=M.arr()
    for x,y,z,q in((0,.86,.33,.034),(.060,.835,.27,.028),(-.060,.835,.27,.028),(0,.82,.21,.030),(.105,.79,.30,.024),(-.105,.79,.30,.024)):M.ell(surf(P0,(x,y,z))[0],(q,q,q),Dk,.55,H,-1,op=2,cs=.008)
    for y,z in((.665,.30),(.625,.33)):
        P=[surf(P0,(.17,y+.012*t,z+.09*t))[0] for t in np.linspace(-1,1,8)]
        for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.009,b_,.007,Lt,.85,H,-1,op=2,m=1,cs=.004)
    ey=(.058,.068) if not snp else (.052,.054);M.eye((.084,.722,.452),ey,21,3,ir[0],ir[1],look=(-.10,-.02),pup=.48 if not snp else .36,ir=.82,rim=1.06,depth=.5)
    b=-.05 if not snp else .50;y=ey[1];M.chain([(.030,.728+y*(1.05-b*.8),.486),(.084,.730+y*(1.36-b*.35),.478),(.140,.730+y*(1.20+b*.35),.428)],[.010,.015,.007],Dk,.014,H,5,m=1,flat=(.3,0,1),fl=.75,mat=0);M.scale(i0,(0,.42,.25),1.08)
    if mode=='moss':
        P0=M.arr();G1,G2='#5f9e3a','#8cc850'
        for _ in range(9):
            a=rn.uniform(0,6.28);th=rn.uniform(.1,.95);p,n=surf(P0,pt(th,a));r=rn.uniform(.05,.085);M.ell(p,(r,.022,r),G1,.012,'body',2,rot=orient(n),cs=.008)
            for k in range(5):b=rn.uniform(0,6.28);q=p+np.array((math.cos(b)*r*.6,.008,math.sin(b)*r*.6));M.tuft(q,q+n*rn.uniform(.035,.060)+np.array((rn.uniform(-.015,.015),0,rn.uniform(-.015,.015))),.013,G2,k0=.006,tip=.002)
        for (th,ph,h,r,c_) in((.35,.6,.085,.050,'#e8483a'),(.55,1.1,.055,.034,'#e8483a'),(.60,-1.9,.070,.042,'#f0a03a'),(.95,2.6,.050,.032,'#e8483a')):
            p,n=surf(P0,pt(th,ph));d=n*.6+np.array((0,.6,0));d/=np.linalg.norm(d);M.rc(p-n*.01,.015,p+d*h,.012,'#fff2dc',.005,'body',0,cs=.002);o=orient(d);t_=p+d*h;M.ell(t_,(r,r*.62,r),c_,.003,'body',0,rot=o,cs=.002);M.ell(t_-d*r*.55,(r*1.2,r*.45,r*1.2),c_,.003,'body',0,op=1,rot=o)
            for k in range(4):b=k*1.7+ph;M.ell(t_+d*r*.42+np.array((math.cos(b),0,math.sin(b)))*r*.48,(r*.17,)*3,'#fff7ea',1,'body',0,op=2,cs=.002)
    return M
def turtle_a():return turtle2('turtle_a','#8fa95c','#d9d79a','#4a5c2c','#4e3420','#8a5c32','#c08a48','#a8763e','land',('#c98a3c','#5c3214'))
def turtle_b():return turtle2('turtle_b','#5fa587','#cfe6b8','#24564c','#3f3a2c','#6d6a48','#9a9560','#7f7c54','moss',('#ffcf5a','#b8761a'))
def turtle_c():return turtle2('turtle_c','#5d7a55','#b9b98a','#26382a','#2f2a26','#5a4c3e','#8d7a60','#6b5a48','snap',('#ffb03a','#c0520f'))
# ============ NAGA ============
def drag(name,A,Dk,Bl,Bl2,Hn,m1,m2,ir,style,kw=1.12,mass=1.):
    M=Model(name);H='head';o=.075;M.tris=19000;M.lidcol=A
    M.bone('body',(0,.31,0));M.bone('head',(0,.66,.05),'body');M.bone('tail',(0,.25,-.14),'body')
    for n,p in(('hipFL',(.155,.52,.05)),('hipBL',(.125,.25,0))):M.bone(n,p,'body');M.bone(n[:-1]+'R',(-p[0],p[1],p[2]),'body')
    for n,p in(('footFL',(.215,.42,.11)),('footBL',(.150,.09,-.02))):M.bone(n,p,'hip'+n[4:]);M.bone(n[:-1]+'R',(-p[0],p[1],p[2]),'hip'+n[4:-1]+'R')
    M.bone('wingL',(.085,.56,-.10),'body');M.bone('wingR',(-.085,.56,-.10),'body');M.bone('tail2',(.03,.09,-.44),'tail');m=mass
    M.ell((0,.325,-.005),(.178*m,.195,.168*m),A,.03,mat=3);M.ell((0,.475,.010),(.158*m,.135,.135*m),A,.07,mat=3);M.chain([(0,.55,.010),(0,.655,.045),(0,.755,.070)],[.112,.094,.096],A,.06,lambda u:'body' if u<.5 else H,4,mat=3)
    ar=M.arr()
    for i in range(12):
        y=.150+.053*i;w=[.075,.100,.114,.118,.112,.104,.100,.096,.084,.072,.064,.058][i]*(.5+.5*m);z=surf(ar,(0,y,.26))[0][2];M.ell((0,y,z-.030),(w,.040,.039),Bl if i%2 else Bl2,.004,'body' if i<9 else H,0,rot=(-22 if i<5 else -4,0,0),cs=.003)
    M.ell((.130,.215,.005),(.094*m,.126,.122),A,.04,'hipBL',3,m=1);M.chain([(.145,.155,.02),(.150,.098,-.02),(.152,.05,.005)],[.074,.054,.055],A,.03,lambda u:'hipBL' if u<.45 else 'footBL',3,m=1,mat=3);M.ell((.152,.040,.062),(.068,.044,.100),A,.03,'footBL',3,m=1)
    for t in(-1,0,1):M.ell((.152+t*.041,.034,.136-abs(t)*.012),(.028,.032,.038),A,.010,'footBL',3,m=1);M.rc((.152+t*.044,.034,.158-abs(t)*.012),.018,(.152+t*.050,.010,.204-abs(t)*.014),.004,Hn,.004,'footBL',0,m=1)
    M.chain([(.125,.520,.040),(.200,.450,.075),(.215,.410,.125),(.185,.385,.195)],[.066,.050,.043,.040],A,.03,lambda u:'hipFL' if u<.52 else 'footFL',4,m=1,mat=3)
    for t in(-1,0,1):M.rc((.180+t*.022,.385+abs(t)*.004,.212),.017,(.172+t*.030,.372,.246),.013,A,.008,'footFL',3,m=1);M.rc((.171+t*.031,.370,.250),.012,(.168+t*.035,.346,.276),.003,Hn,.003,'footFL',0,m=1)
    tp=[(0,.26,-.09),(0,.155,-.235),(.03,.090,-.39),(.090,.085,-.545),(.130,.155,-.655),(.115,.265,-.710)];M.chain(tp,[.140,.102,.070,.048,.031,.022],A,.05,lambda u:'tail' if u<.5 else 'tail2',5,mat=3);T_=np.array(tp[-1])
    if style=='frost':
        for d,l,r in(((0,1,-.1),.17,.030),((-.6,.7,0),.12,.024),((.6,.7,0),.12,.024),((0,.6,-.7),.10,.022)):d=np.array(d)/np.linalg.norm(d);M.rc(T_,r,T_+d*l,.004,Hn,.006,'tail2',6)
    elif style=='shadow':
        for s in(1,-1):M.chain([T_,T_+np.array((s*.065,.050,-.01)),T_+np.array((s*.080,.150,-.02))],[.022,.034,.004],m1,.008,'tail2',4,flat=(0,0,1),fl=.4,mat=0)
        M.rc(T_,.022,T_+np.array((0,.15,-.02)),.004,m1,.006,'tail2',0,flat=(0,0,1),fl=.5)
    else:
        M.rc(T_,.026,T_+np.array((-.02,.17,-.02)),.004,Dk,.006,'tail2',0,flat=(0,0,1),fl=.6)
        for s in(-1,1):M.chain([T_,T_+np.array((s*.062,.040,-.005)),T_+np.array((s*.085,.118,-.018))],[.024,.030,.004],Dk,.008,'tail2',4,flat=(0,0,1),fl=.6,mat=0)
    # duri punggung
    spc=Hn if style=='frost' else m1 if style=='shadow' else Dk;sk={'king':1.15,'frost':1.35,'shadow':1.1}[style]
    for x,y,z,dx,dy,dz,r,b in[(0,.845+o,.0,0,.080,-.07,.036,H),(0,.77+o,-.04,0,.055,-.10,.038,H),(0,.665+o,-.052,0,.045,-.11,.040,H),(0,.585,-.100,0,.040,-.11,.040,'body'),(0,.475,-.145,0,.040,-.11,.040,'body'),(0,.360,-.175,0,.055,-.095,.038,'body'),(0,.265,-.215,0,.080,-.065,.033,'tail'),(.012,.175,-.315,0,.085,-.045,.028,'tail'),(.05,.132,-.45,0,.078,-.035,.022,'tail'),(.108,.13,-.575,-.005,.066,-.03,.017,'tail2')]:
        d=np.array((dx,dy,dz))*sk
        if style=='frost':M.rc((x,y,z),r*.80,tuple(np.array((x,y,z))+d*1.05),.004,Hn,.008,b,6)
        else:M.chain([(x,y,z),tuple(np.array((x,y,z))+d*np.array((.5,.35,.6))),tuple(np.array((x,y,z))+d)],[r,r*.72,.003],spc,.008,b,3,flat=(1,0,0),fl=.5,k0=.012,mat=0)
    # kepala
    i0=len(M.P);sn={'king':.03,'frost':0.,'shadow':.045}[style]
    M.ell((0,.765+o,.105),(.156,.126,.152),A,.05,H,3);M.ell((.085,.715+o,.145),(.080,.075,.092),A,.05,H,3,m=1);M.chain([(0,.750+o,.21),(0,.738+o,.31+sn*.6),(0,.728+o,.370+sn)],[.098,.081,.070],A,.05,H,4,flat=(0,1,0),fl=.82,mat=3)
    M.ell((.040,.765+o,.396+sn),(.030,.027,.035),A,.018,H,3,m=1);M.ell((.046,.775+o,.424+sn),(.011,.009,.014),'#2a1016',.004,H,5,m=1,op=1);M.ell((.046,.775+o,.422+sn),(.015,.013,.018),'#3a161c',1,H,5,m=1,op=2)
    M.chain([(0,.665+o,.17),(0,.653+o,.28+sn*.5),(0,.658+o,.345+sn)],[.080,.062,.050],Bl,.010,H,4,flat=(0,1,0),fl=.72,mat=0);M.ell((0,.690+o,.32+sn),(.068,.010,.10),'#5a1626',1,H,5,op=2,cs=.004)
    jawset(M,[(0 if a<.01 else (q:=M.snap((.10*math.sin(a),.690+o,.27+sn*.5+(.17+sn*.5)*math.cos(a))))[0],.690+o,(M.snap((0,.690+o,.46+sn))[2] if a<.01 else q[2])) for a in np.linspace(0,1.75,24)]);M.bone('tU',(0,.70+o,.35),'head');M.bone('tD',(0,.69+o,.35),'head')
    for x,z,l in[(.044,.418,.038),(.066,.374,.028),(.074,.326,.022)]:M.rc((x,.698+o,z+sn),.0112,(x*1.02,.698+o-l,z+sn+.002),.002,'#fffaf0',.003,'tU',0,m=1)
    if style=='king':
        # tanduk domba besar melingkar + janggut duri + dahi berpelat
        hc=lambda u:hexc('#6b4a30')*(1-sst(.0,.25,u))+hexc(Hn)*sst(.0,.25,u)
        M.chain([(.085,.850+o,.050),(.150,.945+o,-.010),(.225,.950+o,-.110),(.262,.860+o,-.175),(.255,.765+o,-.130),(.262,.720+o,-.045)],[.050,.047,.040,.031,.021,.004],Hn,.012,H,6,m=1,mat=6,cols=hc)
        for u in np.linspace(.12,.8,9):pass
        for x,z,l in((0,.31,.085),(.035,.27,.070),(.060,.21,.055)):M.rc((x,.625+o,z),.018,(x*1.1,.625+o-l,z-.02),.003,Dk,.008,H,0,m=x>0)
        for x0,y0,z0,x1,y1,z1,r in[(.140,.760,.050,.255,.775,-.050,.036),(.140,.705,.075,.245,.665,-.020,.032),(.118,.660,.100,.195,.580,.030,.028)]:M.chain([(x0,y0+o,z0),((x0+x1)/2+.01,(y0+y1)/2+o,(z0+z1)/2+.012),(x1,y1+o,z1)],[r,r*.75,.003],A,.01,H,3,m=1,flat=(.5,.2,1),fl=.6,k0=.025,mat=3,cols=lambda u:A if u<.55 else Dk,cs=.012)
    elif style=='frost':
        # mahkota kristal
        for x,y,z,x1,y1,z1,r in((.070,.855,.060,.120,1.105,-.075,.036),(.115,.835,.030,.235,1.010,-.070,.030),(.140,.795,.030,.285,.880,-.060,.026),(.030,.870,.075,.045,1.015,.020,.024)):M.rc((x,y+o,z),r,(x1,y1+o,z1),.004,Hn,.010,H,6,m=1);M.rc((x,y+o,z),r*1.25,(x*.6+x1*.4,y*.6+y1*.4+o,z*.6+z1*.4),r*.75,A,.6,H,-1,op=2,m=1,cs=.02)
        for x0,y0,z0,x1,y1,z1 in((.135,.700,.09,.245,.640,-.01),(.110,.655,.12,.185,.560,.05)):M.rc((x0,y0+o,z0),.030,(x1,y1+o,z1),.004,Hn,.012,H,6,m=1)
    else:
        # tanduk lurus panjang + sirip pipi
        M.chain([(.075,.855+o,.050),(.120,.960+o,-.040),(.150,1.060+o,-.170),(.140,1.130+o,-.310)],[.038,.034,.025,.004],Hn,.012,H,6,m=1,mat=6,cols=lambda u:hexc('#1a1428')*(1-sst(.1,.6,u))+hexc(Hn)*sst(.1,.6,u))
        for k,(x1,y1,z1) in enumerate(((.300,.880,-.100),(.330,.775,-.085),(.285,.675,-.045))):
            M.chain([(.135,.755+o-.03*k,.060),((.135+x1)/2,(.755+y1)/2+o,(.06+z1)/2+.02),(x1,y1+o,z1)],[.020,.014,.004],Dk,.008,H,4,m=1,mat=3)
        F=[np.array(v)+np.array((0,o,0)) for v in((.300,.880,-.100),(.330,.775,-.085),(.285,.675,-.045))];C0=np.array((.135,.735+o,.055))
        def ff(u,v):
            q=min(u*2,1.9999);i=int(q);t=q-i;e=F[i]*(1-t)+F[i+1]*t;e=e+(C0-e)*.22*math.sin(math.pi*t);return C0*(1-v)+e*v+np.array((0,0,.018*math.sin(math.pi*v)))
        a_,b_=hexc(m1),hexc(m2);M.membrane(ff,17,6,lambda u,v:b_+(a_-b_)*sst(.1,1,v)[:,None],'head',1,.004)
    M.eye((.090,.795+o,.207),(.043,.047),27,2,ir[0],ir[1],look=(-.12,-.05),pup=.42,ir=.80,slit=.9);M.chain([(.036,.834+o,.252),(.080,.864+o,.238),(.146,.892+o,.160)],[.015,.021,.012],Dk,.016,H,4,m=1,mat=3)
    # sayap
    sh=np.array((.085,.560,-.095));f_=lambda v:sh+(np.array(v)-np.array((.075,.505,-.095)))*kw
    wr,tA,tB,tC=[f_(v) for v in((.265,.800,-.215),(.640,.915,-.300),(.610,.610,-.270),(.430,.395,-.235))];bd=np.array((.095,.360,-.145))
    M.chain([sh,f_((.150,.690,-.165)),wr],[.038,.029,.026],A,.02,'wingL',5,m=1,mat=3);M.rc(wr,.022,wr+np.array([.014,.085,.012]),.004,Hn,.004,'wingL',0,m=1)
    for tp_,b in((tA,.05),(tB,.035),(tC,.02)):M.chain([wr,(wr+tp_)/2+np.array([0,b,-.015]),tp_],[.022,.015,.005],A,.01,'wingL',5,m=1,mat=3)
    ed=[tA,tB,tC,bd,sh];bw=[.05,.035,.02,0,0]
    def f(u,v):
        q=min(u*4,3.9999);i=int(q);t=q-i;e=ed[i]*(1-t)+ed[i+1]*t;sc=[.24,.24,.22,0][i]*math.sin(math.pi*t);e=e+(wr-e)*sc;b=bw[i]*(1-t)+bw[i+1]*t;return wr*(1-v)+e*v+np.array([0,b,-.015-.035*math.sin(math.pi*t)*(i<3)])*math.sin(math.pi*v)
    a,b=hexc(m1),hexc(m2)
    def col(u,v):
        t=(u*4)%1;k=sst(.05,1.,v)[:,None];c=b+(a-b)*k;c=c*(1-.28*(1-sst(.0,.12,np.minimum(t,1-t)))[:,None]);return c*(1-.07*(.5+.5*np.sin(v*34+np.abs(t-.5)*9))[:,None])
    M.membrane(f,49,9,col,'wingL',1,.004);return M
def dragon_a():return drag('dragon_a','#c5302c','#5f1220','#ffd486','#f2b65c','#efdcb4','#ff9a3c','#7e1626',('#ffe14a','#f08a12'),'king',1.18,1.10)
def dragon_b():return drag('dragon_b','#58a9de','#2a5a9e','#f4fbff','#cfe8f8','#dff7ff','#d8f3ff','#3f7fcc',('#fff2a0','#e8a81c'),'frost',1.12,1.0)
def dragon_c():return drag('dragon_c','#463a70','#1f183a','#cbb8f5','#a892dc','#f0e6ff','#ff5fc8','#3a2380',('#ff7ae0','#b01e8a'),'shadow',1.2,.95)
O2={f.__name__:f for f in(wolf_g,wolf_h,wolf_i,wolf_d,wolf_e,wolf_f,elephant_a,elephant_b,elephant_c,bear_new,whale_a,whale_b,whale_c,turtle_a,turtle_b,turtle_c,dragon_a,dragon_b,dragon_c)}
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or O2:build(O2[k]())
