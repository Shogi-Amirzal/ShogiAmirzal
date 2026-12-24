from lions import *
gr2=lambda a,b,l=.15,h=.95:(lambda u:hexc(a)*(1-sst(l,h,u))+hexc(b)*sst(l,h,u))
def gr3(a,b,c):return lambda u:hexc(a)*(1-u*2)+hexc(b)*u*2 if u<.5 else hexc(b)*(2-u*2)+hexc(c)*(u*2-1)
def lock(M,P_,w,cols,bone='head',tip=.006,k0=.03,k=.010,fl=1.,flat=None,sub=4,cs=.012,prof=(.8,1,.92,.62)):
    n=len(P_);pr=np.interp(np.linspace(0,1,n-1),np.linspace(0,1,len(prof)),prof);M.chain(P_,[*(w*pr),tip],cols(0) if callable(cols) else cols,k,bone,sub,k0=k0,mat=2,cs=cs,cols=cols if callable(cols) else None,fl=fl,flat=flat)
def strand(rn,a,r0,z0,cy,L,grav,back,wave,n=6,ph=0.,squash=1.0):
    # helai mengalir: keluar dari muka, lalu jatuh dan melengkung; menghindari kepala/badan
    s,c=math.sin(a),math.cos(a);p=np.array((r0*s,cy+r0*c*squash,z0));d=np.array((s*.95,c*.95+.12,.35));out=[p.copy()];st=L/(n-1)
    for i in range(1,n):
        t=i/(n-1);d=d+np.array((0,-grav*t*1.15,-back*(1-t*.4)))*.55;d/=np.linalg.norm(d);side=np.array((c,-s,0))*math.sin(t*5.2+ph)*wave;p=p+(d+side)*st
        for C_,R_ in(((0,.70,.17),(.215,.205,.19)),((0,.40,.06),(.20,.21,.24))):
            q=(p-np.array(C_))/np.array(R_);l=np.linalg.norm(q)
            if l<1.06:p=np.array(C_)+q/l*1.06*np.array(R_)
        out.append(p.copy())
    return out
# ============ SINGA ============
def lionbody(name,A,Cr,O,R,Br,leg=1.02,chest=1.05):
    M=Model(name);H='head';quad_bones(M,(.11,.30,.15),(.115,.29,-.20),(0,.54,.17),(0,.40,-.30),foot=.13);M.tris=19000;M.lidcol=A;w=leg
    M.ell((0,.375,.11),(.168*chest,.175,.165),A,.03);M.rc((0,.36,.08),.150,(0,.350,-.17),.142,A,.06);M.ell((0,.27,.02),(.10,.07,.24),Cr,.9,op=2,cs=.035);M.rc((0,.44,.15),.14,(0,.60,.19),.13,A,.05)
    M.chain([(.11,.36,.14),(.120,.21,.15),(.120,.07,.160)],[.090*w,.066*w,.060*w],A,.045,lambda u:'hipFL' if u<.6 else 'footFL',4,m=1)
    M.ell((.120,.285,-.18),(.088,.132,.124),A,.05,'hipBL',m=1);M.chain([(.127,.23,-.17),(.130,.145,-.220),(.130,.06,-.195)],[.082*w,.056*w,.056*w],A,.03,lambda u:'hipBL' if u<.4 else 'footBL',4,m=1)
    paw(M,.120,.180,.080*w,A,'footFL',3,.058);paw(M,.130,-.180,.078*w,A,'footBL',3,.055)
    for z,b in((.255,'footFL'),(-.105,'footBL')):M.ell((.125,.022,z),(.085,.036,.045),Cr,.8,b,op=2,m=1,cs=.02)
    M.chain([(0,.40,-.28),(0,.40,-.40),(0,.47,-.50),(0,.585,-.53)],[.040,.028,.024,.024],A,.03,'tail',5)
    M.chain([(0,.560,-.532),(0,.630,-.535),(.0,.720,-.505),(.0,.835,-.430)],[.026,.064,.060,.005],R,.010,'tail',5,k0=.012,mat=2,cs=.016,cols=gr2(R,O))
    for q in(.6,2.5,4.4):M.tuft((.03*math.cos(q),.615,-.535+.03*math.sin(q)),(.085*math.cos(q),.750,-.50+.07*math.sin(q)),.036,O,bone='tail',bend=(.03*math.cos(q),0,.03*math.sin(q)),k0=.015)
    return M
def lionface(M,A,Cr,Br,ey=(.055,.068),iris=('#ffb638','#a5480d'),brow=0.,pup=.50,ears=1.,blush=None,sm=1.):
    # muka: pipi penuh, moncong pendek, hidung besar, senyum
    H='head';M.ell((0,.725,.235),(.196,.176,.165),A,.05,H);M.ell((.096,.655,.300),(.104,.084,.092),A,.045,H,m=1)
    M.chain([(0,.800,.360),(0,.745,.405),(0,.705,.425)],[.050,.046,.044],A,.045,H,3)
    M.ell((0,.668,.385),(.088,.060,.070),A,.045,H);M.ell((0,.612,.41),(.155,.080,.14),Cr,1,H,op=2,cs=.012);M.ell((.046,.645,.425),(.060,.049,.048),Cr,.020,H,m=1);M.rc((0,.600,.340),.060,(0,.602,.398),.038,Cr,.014,H)
    M.ell((0,.702,.452),(.050,.032,.030),Br,.012,H,5);M.ell((-.014,.720,.470),(.016,.007,.010),'#b98a78',.7,H,5,op=2,cs=.004);M.rc((0,.690,.470),.0048,(0,.650,.478),.0048,Br,1,H,5,op=2,cs=.003);pr=None
    for t in np.linspace(-1,1,34):
        p=M.snap((.076*t*sm,.628-.030*math.sin(abs(t)*math.pi*.60)+.040*abs(t)**3,.52-.06*t*t))
        if pr is not None:M.rc(pr,.0052,p,.0052,Br,1,H,5,op=2,cs=.003)
        pr=p
    for x,y in((.072,.655),(.090,.640),(.066,.634)):M.ell(M.snap((x,y,.48)),(.0055,)*3,'#a8693a',.9,H,5,op=2,m=1,cs=.002)
    M.ell((.092,.815,.385),(.050,.024,.08),Cr,.75,H,op=2,cs=.012,m=1,rot=(0,0,10))
    if blush:M.ell(M.snap((.158,.660,.36)),(.040,.026,.04),blush,.6,H,-1,op=2,m=1,cs=.016)
    e=ears;M.ell((.180,.893,.190),(.074*e,.076*e,.040),A,.014,H,m=1,rot=(0,16,-28));M.ell((.188,.898,.238),(.046*e,.048*e,.026),'#ffd9b0',.012,H,5,m=1,op=1);M.ell((.185,.895,.224),(.049*e,.052*e,.032),'#f0ae88',1,H,0,m=1,op=2,rot=(0,16,-28))
    M.eye((.090,.745,.378),ey,20,3,iris[0],iris[1],look=(-.09,0),pup=pup,ir=.84,rim=1.03,depth=.48)
    y=ey[1];M.chain([(.036,.752+y*(1.02-brow*.5),.410),(.088,.752+y*(1.36),.395),(.146,.752+y*(1.10+brow*.3),.350)],[.010,.015,.007],Br,.008,H,5,m=1,flat=(.25,0,1),fl=.65)
def crown(M,c,k=1.,tilt=(0,0,0),G='#ffc93a'):
    Rm=rotm(tilt);c=np.array(c);f=lambda x,y,z:c+Rm@(np.array((x,y,z))*k);n=22
    for i in range(n):a,b=i/n*6.2832,(i+1)/n*6.2832;M.rc(f(.100*math.sin(a),0,.096*math.cos(a)),.019*k,f(.100*math.sin(b),0,.096*math.cos(b)),.019*k,G,.004 if i else .008,'head',0,cs=.003)
    for i in range(6):
        a=i/6*6.2832;d=Rm@np.array((math.sin(a),0,math.cos(a)));p=f(.102*math.sin(a),.012,.098*math.cos(a));q=f(.126*math.sin(a),.100,.121*math.cos(a));M.rc(p,.034*k,q,.007*k,G,.008,'head',0,cs=.003,flat=d,fl=.45);M.ell(q,(.014*k,)*3,'#fff0b0',.003,'head',0,cs=.002);M.ell(f(.120*math.sin(a),.004,.116*math.cos(a)),(.0145*k,)*3,['#e8384f','#3aa0f0'][i%2],.003,'head',0,cs=.002)
def lion_a():
    # Raja 2.0: surai tebal bergelombang, emas di dekat muka ke cokelat tua di ujung
    A,Cr,O,R,Br='#f9b94e','#fff1d6','#e87a26','#8a3216','#54281a';M=lionbody('lion_a',A,Cr,O,R,Br);rn=random.Random(11);H='head';i0=len(M.P);lionface(M,A,Cr,Br,brow=.35)
    M.ell((0,.70,.05),(.215,.215,.135),R,.03,H,2)
    for n,r0,z0,L,g,bk,w,c in((13,.13,-.03,.50,.95,.95,.076,gr3('#6d2512','#7f2d14','#a5441a')),(16,.17,.06,.44,.85,.62,.068,gr3('#8a3216','#a5431a','#cf6420')),(18,.185,.135,.37,.80,.34,.058,gr3('#b3501c','#d56a22','#f09a3c')),(17,.180,.195,.25,.72,.10,.046,gr3('#dc7a28','#f0983a','#ffc364'))):
        for i in range(n):
            a=(i+.5*(n%2)+rn.uniform(-.18,.18))/n*6.2832
            if n in(17,18) and math.cos(a)>.80:continue
            l=L*rn.uniform(.86,1.10)*(1.0 if math.cos(a)>-.5 else .72);P_=strand(rn,a,r0,z0,.715,l,g,bk,.22,6,rn.uniform(0,6.28));lock(M,P_,w*rn.uniform(.88,1.1),c,k=.011,cs=.018,prof=(.85,1,1,.8,.5),fl=.82,flat=(math.sin(a)*.6,math.cos(a)*.6,.8))
    # dada
    for x,y,z,x1,y1,z1,w in((0,.53,.20,0,.255,.300,.062),(.07,.54,.18,.105,.29,.275,.060),(.13,.54,.13,.185,.335,.205,.058),(.035,.45,.24,.045,.215,.285,.048)):
        for s in((1,-1) if x else (1,)):lock(M,[(s*x,y,z),(s*(x+.02),y-.03,z+.055),(s*(x*.4+x1*.6),(y+y1)/2-.02,z1+.012),(s*x1,y1,z1)],w,gr3('#d56a22','#f0953a','#ffbf60'),'body',cs=.016)
    crown(M,(0,.918,.165),1.16,(2,0,0));M.scale(i0,(0,.60,.17),1.06);return M
def lion_b():
    # Pangeran: singa muda, surai sedang yang empuk, mahkota kecil miring, jubah merah
    A,Cr,O,R,Br='#ffc55a','#fff3dc','#f58f2e','#c4561c','#5e2f1c';M=lionbody('lion_b',A,Cr,O,R,Br,leg=.98,chest=.98);rn=random.Random(4);H='head';i0=len(M.P);lionface(M,A,Cr,Br,ey=(.061,.076),iris=('#7fd06a','#2c7d45'),brow=.05,pup=.52,blush='#ff9d86')
    M.ell((0,.70,.04),(.205,.205,.12),R,.03,H,2)
    for n,r0,z0,L,g,bk,w,c in((14,.14,.0,.27,.55,.55,.078,gr2('#a8431a','#c4561c')),(16,.175,.10,.225,.55,.30,.066,gr2('#d0641f','#ee8a30')),(15,.180,.18,.155,.50,.05,.050,gr2('#f08c30','#ffb552'))):
        for i in range(n):
            a=(i+.5*(n%2)+rn.uniform(-.12,.12))/n*6.2832;
            if n==15 and math.cos(a)>.75:continue
            P_=strand(rn,a,r0,z0,.715,L*rn.uniform(.9,1.08),g,bk,.18,5,rn.uniform(0,6.28));lock(M,P_,w,c,k=.014,cs=.018,tip=.012,prof=(.9,1,.95,.62),fl=.85,flat=(math.sin(a)*.6,math.cos(a)*.6,.8))
    lock(M,[(.02,.870,.26),(-.03,.900,.335),(-.085,.880,.375),(-.120,.835,.375)],.036,gr2('#f08c30','#ffb552'),tip=.006);lock(M,[(.04,.870,.26),(.085,.895,.325),(.125,.865,.350)],.032,gr2('#f08c30','#ffb552'),tip=.006)
    crown(M,(.030,.955,.160),.98,(4,0,-12));M.scale(i0,(0,.60,.17),1.12)
    # jubah merah berkerah bulu
    C1,C2='#d8343f','#a81f35'
    for j in range(13):
        t=j/12*2-1;x=.205*t;M.chain([(x*.85,.535-.03*abs(t),.02-.02*(1-abs(t))),(x*1.05,.545-.12*t*t,-.14),(x*1.12,.46-.12*t*t,-.27),(x*1.22,.330-.10*t*t,-.345-.012*math.cos(j*2.3)),(x*1.32,.215-.06*t*t,-.385-.018*math.cos(j*2.3))],[.030,.030,.028,.028,.026],C1 if j%2 else '#c92c3b',.022,'body',4,flat=(.3*t,.75,-.6),fl=.55,mat=0,cs=.010)
    for i in range(16):
        a=i/16*6.2832;M.ell((.178*math.sin(a),.545-.030*math.cos(a),.110+.165*math.cos(a)),(.046,.040,.046),'#fffaf0',.016,'body',1,cs=.004)
    M.ell((0,.505,.285),(.036,.036,.022),'#ffc93a',.004,'body',0,cs=.002);M.ell((0,.505,.302),(.020,.020,.014),'#3aa0f0',.003,'body',0,cs=.002);return M
def lion_c():
    # Matahari: gaya bersih seperti figur, surai belasan ikal besar berputar searah
    A,Cr,O,R,Br='#ffbf4d','#fff2d8','#f2682a','#d4431f','#5a2418';M=lionbody('lion_c',A,Cr,O,R,Br,leg=1.04);H='head';i0=len(M.P);lionface(M,A,Cr,Br,ey=(.057,.070),iris=('#5fc4f2','#1d6fb0'),brow=.22,pup=.50)
    M.ell((0,.705,.06),(.215,.215,.115),R,.03,H,2)
    for n,ph,r0,z0,r1,z1,w,tw,c in((11,.0,.15,.02,.385,-.07,.098,.55,gr2('#b93a1c','#d4431f')),(12,.5,.17,.12,.325,.060,.080,.50,gr2('#e4551f','#ff8a3a')),(11,.2,.175,.19,.255,.165,.052,.42,gr2('#ff8f38','#ffbe58'))):
        for i in range(n):
            a=(i+ph)/n*6.2832;P_=[]
            for t in(0,.3,.62,.86,1.):
                b=a+tw*t*t*(1+.8*t);rr=lp(r0,r1,t**.85)*(1-.10*max(0,t-.8)*5);P_.append((rr*math.sin(b),.715+rr*math.cos(b)*(1.02 if math.cos(b)>0 else 1.10),lp(z0,z1,t)+.05*math.sin(t*3.14)))
            lock(M,P_,w,c,tip=.008,k=.007,cs=.014,prof=(.78,1,.86,.50),fl=.80,flat=(math.sin(a)*.5,math.cos(a)*.5,1),sub=5)
    for s in(1,-1):lock(M,[(s*.03,.55,.20),(s*.075,.50,.28),(s*.070,.40,.315),(s*.02,.315,.305)],.072,gr2('#e4551f','#ff8a3a'),'body',tip=.008);lock(M,[(s*.11,.56,.14),(s*.175,.50,.17),(s*.185,.41,.185),(s*.140,.34,.195)],.070,gr2('#d4431f','#f2682a'),'body',tip=.008)
    M.scale(i0,(0,.60,.17),1.06);return M
# ============ SERIGALA ============
def wolf2(name,A,D,Lt,ir,lid,Nz='#262633',ey=(.052,.062),brow=0.,smile=1,mask=1,tail=1.,ruff=1.,leg=1.,inner='#e9a9b8',dog=0):
    M=Model(name);H='head';quad_bones(M,(.10,.31,.16),(.105,.30,-.21),(0,.53,.19),(0,.41,-.30));M.tris=18000;M.lidcol=lid;w=leg
    # badan ramping bersih, bulu hanya di titik penting
    M.ell((0,.390,.12),(.148,.165,.160),A,.03);M.rc((0,.385,.08),.130,(0,.375,-.18),.112,A,.06);M.ell((0,.27,.02),(.10,.075,.26),Lt,1,op=2,cs=.030);M.ell((0,.36,.27),(.115,.20,.10),Lt,1,op=2,cs=.025);M.rc((0,.44,.16),.125,(0,.60,.20),.120,A,.05)
    M.ell((0,.52,-.06),(.055,.07,.24),D,.8,op=2,cs=.035)
    M.chain([(.10,.37,.15),(.108,.215,.158),(.108,.075,.168)],[.080*w,.050*w,.044*w],A,.045,lambda u:'hipFL' if u<.6 else 'footFL',4,m=1)
    M.ell((.112,.300,-.19),(.078,.130,.115),A,.05,'hipBL',m=1);M.chain([(.118,.245,-.18),(.122,.160,-.240),(.122,.065,-.208)],[.070*w,.042*w,.042*w],A,.03,lambda u:'hipBL' if u<.4 else 'footBL',4,m=1)
    M.ell((.108,.03,.185),(.12,.125,.13),Lt,1,op=2,cs=.016,m=1,bone='footFL');M.ell((.122,.03,-.20),(.12,.110,.13),Lt,1,op=2,cs=.016,m=1,bone='footBL');paw(M,.108,.185,.064,Lt,'footFL');paw(M,.122,-.198,.062,Lt,'footBL')
    # ekor lebat halus
    tc=lambda u:hexc(A)*(1-sst(.45,.70,u))+hexc(Lt)*sst(.45,.70,u);k=tail
    M.chain([(0,.415,-.28),(0,.455,-.40),(0,.56,-.50),(0,.72,-.525),(0,.875,-.440)],[.048,.080*k,.112*k,.092*k,.006],A,.03,'tail',6,cols=tc,mat=2,cs=.02)
    for sx in(1,-1):lock(M,[(sx*.04,.50,-.44),(sx*.095,.59,-.52),(sx*.105,.72,-.535),(sx*.055,.850,-.475)],.056*k,tc,'tail',tip=.006,k=.016)
    lock(M,[(0,.50,-.47),(0,.60,-.585),(0,.73,-.605),(0,.855,-.530)],.060*k,tc,'tail',tip=.006,k=.016)
    # kepala: dahi lebar, moncong ramping, pipi empuk
    i0=len(M.P);M.ell((0,.735,.225),(.196,.168,.172),A,.05,H);M.ell((.090,.670,.265),(.105,.088,.110),A,.05,H,m=1);M.rc((0,.690,.32),.088,(0,.662,.465),.050,A,.050,H,flat=(0,1,0),fl=.92)
    if mask:
        M.ell((0,.615,.36),(.175,.105,.22),Lt,1,H,op=2,cs=.014);M.ell((.100,.690,.395),(.076,.062,.10),Lt,1,H,op=2,cs=.014,m=1);M.ell((.082,.812,.375),(.036,.028,.09),Lt,1,H,op=2,cs=.010,m=1,rot=(0,0,18));M.ell((0,.690,.47),(.040,.040,.09),A,.0,H,op=2)
    M.ell((0,.88,.27),(.040,.15,.2),D,.8,H,op=2,cs=.030);M.chain([(0,.80,.41),(0,.735,.46),(0,.700,.50)],[.020,.016,.012],D,.7,H,3,op=2,cs=.018)
    M.ell((.034,.640,.468),(.043,.036,.044),Lt,.020,H,m=1);M.rc((0,.596,.34),.056,(0,.592,.440),.034,Lt,.014,H);M.ell((0,.694,.512),(.036,.027,.027),Nz,.008,H,5);M.ell((-.010,.708,.527),(.012,.006,.008),'#8f93a8',.8,H,5,op=2,cs=.003);M.rc((0,.68,.525),.0042,(0,.645,.522),.0042,Nz,1,H,5,op=2,cs=.0025);pr=None
    for t in np.linspace(-1,1,34):
        p=M.snap((.078*t,.622-.022*math.sin(abs(t)*math.pi*.6)+(.036*smile)*abs(t)**2.4+(.012*max(0,t)),.56-.10*t*t))
        if pr is not None:M.rc(pr,.0048,p,.0048,Nz,1,H,5,op=2,cs=.0028)
        pr=p
    # telinga tegak besar
    M.rc((.112,.845,.190),.086,(.158,1.045,.175),.014,A,.022,H,m=1,flat=(.25,0,1),fl=.55);M.rc((.118,.860,.240),.052,(.155,1.000,.215),.008,inner,.010,H,5,m=1,op=1,flat=(.25,0,1),fl=.55);M.rc((.118,.860,.236),.060,(.155,1.005,.214),.014,inner,1,H,0,m=1,op=2,flat=(.25,0,1),fl=.62,cs=.007);M.rc((.154,1.00,.175),.05,(.17,1.1,.175),.03,D,1,H,m=1,op=2,cs=.016)
    # pipi: tiga helai besar yang lembut
    for x0,y0,z0,x1,y1,z1,ww,c in[(.150,.735,.17,.275,.690,.05,.062,A),(.150,.685,.20,.280,.590,.10,.064,Lt),(.125,.630,.23,.205,.500,.17,.058,Lt)]:lock(M,[(x0,y0,z0),((x0+x1)/2+.022,(y0+y1)/2+.012,(z0+z1)/2+.018),(x1,y1,z1)],ww,c,tip=.008,k=.016,flat=(.6,0,1),fl=.75);lock(M,[(-x0,y0,z0),(-(x0+x1)/2-.022,(y0+y1)/2+.012,(z0+z1)/2+.018),(-x1,y1,z1)],ww,c,tip=.008,k=.016,flat=(-.6,0,1),fl=.75)
    for P_,ww in[([(.0,.875,.27),(.015,.945,.290),(.055,.965,.300)],.036),([(-.02,.880,.22),(-.03,.955,.215),(.005,.985,.225)],.038)]:lock(M,P_,ww,D,tip=.006)
    M.eye((.088,.742,.372),ey,20,3,ir[0],ir[1],look=(-.10,-.02),pup=.44,ir=.82,rim=1.06,depth=.48);y=ey[1]
    M.chain([(.030,.750+y*(1.10-brow),.405),(.084,.750+y*(1.38-brow*.25),.390),(.140,.750+y*(1.20+brow*.35),.345)],[.010,.016,.007],D,.010,H,5,m=1,flat=(.3,0,1),fl=.7)
    M.scale(i0,(0,.60,.18),1.06)
    # kerah bulu dada
    for x,y,z,x1,y1,z1,ww in((0,.56,.23,0,.310,.330,.066),(.065,.565,.21,.095,.340,.300,.064),(.125,.575,.15,.185,.390,.220,.062),(.035,.46,.25,.045,.255,.300,.052)):
        for s in((1,-1) if x else (1,)):lock(M,[(s*x,y,z),(s*(x+.015),y-.035,z+.050),(s*(x*.35+x1*.65),(y+y1)/2-.02,z1+.012),(s*x1,y1,z1)],ww*ruff,Lt,'body',tip=.008,k=.014,flat=(s*x*2,.2,1),fl=.8)
    for x,y,z,x1,y1,z1,ww in((0,.70,.05,0,.555,-.10,.070),(.085,.66,.06,.145,.505,-.04,.066),(0,.56,.02,0,.50,-.17,.056)):
        for s in((1,-1) if x else (1,)):lock(M,[(s*x,y,z),(s*(x+x1)/2,(y+y1)/2+.03,(z+z1)/2-.02),(s*x1,y1,z1)],ww,D if not x else A,'body',tip=.008,k=.016)
    return M
def wolf_a():return wolf2('wolf_a','#6f86b4','#3b4c78','#f7faff',('#7fe0ff','#1f86d8'),'#6f86b4',ey=(.058,.070),brow=.10,smile=1.2)
def wolf_b():
    M=wolf2('wolf_b','#3c4258','#20243a','#8d97b8',('#6ff5ff','#10a8d8'),'#3c4258',Nz='#12131f',ey=(.054,.056),brow=.42,smile=.7,ruff=1.05,inner='#3f7f9c')
    # corak cahaya biru
    G='#66e6ff'
    for P_ in([(.118,.40,.262),(.150,.44,.17),(.150,.43,.06)],[(.150,.34,-.12),(.175,.33,-.19),(.150,.24,-.24)],[(.148,.46,.05),(.140,.45,-.05),(.120,.43,-.14)]):
        Q_=[M.snap(p) for p in np.array([np.array(P_[0])*(1-t)**2+2*np.array(P_[1])*t*(1-t)+np.array(P_[2])*t*t for t in np.linspace(0,1,10)])]
        for i in range(9):w=.012*math.sin((i+.7)/9.4*3.1);M.rc(Q_[i],max(.003,w),Q_[i+1],max(.003,w*.9),G,1,'body',0,op=2,m=1,cs=.004)
    p=[M.snap(q) for q in((0,.905,.36),(0,.86,.42),(0,.825,.44))]
    for a,b in zip(p[:-1],p[1:]):M.rc(a,.012,b,.006,G,1,'head',0,op=2,cs=.004)
    return M
def wolf_c():
    M=wolf2('wolf_c','#a98d74','#5f4a40','#fbf0df',('#ffcf5a','#c9780f'),'#a98d74',ey=(.056,.068),brow=.16,smile=1.1)
    # bandana hijau
    C1,C2='#2f9e78','#fff3d6';n=26;f=lambda a:(.196*math.sin(a),.548-.045*math.cos(a),.150+.215*math.cos(a))
    for i in range(n):M.rc(f(i/n*6.2832),.040,f((i+1)/n*6.2832),.040,C1,.010,'body',0,cs=.003)
    for i in range(7):
        t=i/6*2-1;M.rc((t*.145,.505+.015*abs(t),.372-.055*t*t),.034,(t*.030,.315+.115*abs(t),.402-.025*abs(t)),.024,C1,.014,'body',0,cs=.003,flat=(0,.1,1),fl=.6)
    rn=random.Random(1)
    for x,y in((0,.49),(.055,.47),(-.055,.47),(0,.425),(.03,.375),(-.03,.40)):M.ell(M.snap((x,y,.42)),(.011,.011,.011),C2,1,'body',0,op=2,cs=.003)
    return M
# ============ BURUNG HANTU ============
def zs(M,x,y,off=0.):
    # titik permukaan depan tepat di (x,y)
    P=M.arr();z=.5
    for _ in range(40):z-=float(ev(P,[(x,y,z)])[0])*.7
    return (x,y,z+off)
def owl2(name,A,D,Lt,Fc,ir,lid,G='#e8a23a',T='#8493c4',ears=1.,heart=0,chest='#c9d2ea',ey=(.066,.074)):
    M=Model(name);H='head';M.tris=18000;M.lidcol=lid
    M.bone('body',(0,.28,0));M.bone('head',(0,.50,.03),'body');M.bone('tail',(0,.22,-.15),'body')
    for n,x,y,z in(('hipFL',.1,.4,.05),('hipBL',.080,.17,.01)):M.bone(n,(x,y,z),'body');M.bone(n[:-1]+'R',(-x,y,z),'body')
    for n,x,y,z in(('footFL',.1,.35,.05),('footBL',.085,.06,.02)):M.bone(n,(x,y,z),'hip'+n[4:]);M.bone(n[:-1]+'R',(-x,y,z),'hip'+n[4:-1]+'R')
    M.bone('wingL',(.170,.44,-.02),'body');M.bone('wingR',(-.170,.44,-.02),'body')
    # badan telur empuk
    M.ell((0,.310,.0),(.215,.235,.205),A,.03);M.ell((0,.44,.01),(.190,.150,.180),A,.08);M.ell((0,.285,.130),(.165,.195,.13),Lt,1,op=2,cs=.030)
    rn=random.Random(6)
    for j,(y,n) in enumerate(((.40,4),(.335,5),(.27,4),(.205,3))):
        for i in range(n):
            x=(i-(n-1)/2)*.062;p=M.snap((x,y,.32));M.ell(p+np.array((0,0,-.004)),(.020,.013,.014),chest,1,'body',-1,op=2,cs=.006);M.ell(p+np.array((0,.012,-.004)),(.022,.013,.014),Lt,1,'body',-1,op=2,cs=.006)
    # kaki pendek
    M.ell((.085,.125,.02),(.070,.060,.070),A,.04,'hipBL',m=1);M.rc((.085,.10,.02),.032,(.085,.040,.030),.030,G,.012,'footBL',6,m=1)
    for t in(-1,0,1):M.rc((.085+t*.018,.030,.045),.026,(.085+t*.046,.024,.108-abs(t)*.014),.023,G,.012,'footBL',6,m=1)
    # kepala besar menyatu
    i0=len(M.P);M.ell((0,.665,.030),(.235,.190,.200),A,.07,H)
    if heart:
        for s in(1,-1):M.ell((s*.082,.690,.165),(.112,.118,.12),Fc,1,H,op=2,cs=.010)
        M.ell((0,.610,.18),(.105,.095,.12),Fc,1,H,op=2,cs=.010)
    else:M.ell((.094,.675,.165),(.120,.122,.12),Fc,1,H,op=2,m=1,cs=.012);M.ell((.094,.675,.175),(.096,.100,.12),lid if 0 else Fc,1,H,op=2,m=1,cs=.02)
    M.chain([(0,.800,.200),(0,.735,.222),(0,.680,.228)],[.034,.028,.018],A,.020,H,4,mat=1)
    M.chain([(0,.655,.205),(0,.648,.248),(0,.612,.268)],[.036,.030,.010],G,.010,H,5,mat=6)
    if ears:
        for s in(1,-1):lock(M,[(s*.110,.790,.06),(s*.165,.875,.055),(s*.205,.945*ears+.0,.015)],.058,gr2(A,D),tip=.016,k=.020,fl=.8,flat=(0,0,1));lock(M,[(s*.105,.800,.09),(s*.140,.862,.092),(s*.168,.900,.066)],.026,T,tip=.012,k=.012)
    lock(M,[(0,.835,.09),(.015,.885,.105),(.050,.900,.110)],.036,D,tip=.012);lock(M,[(-.01,.840,.04),(-.01,.895,.03),(.025,.920,.035)],.036,D,tip=.012)
    M.eye(zs(M,.100,.684,-.016),ey,21,1,ir[0],ir[1],look=(-.10,-.02),pup=.52,ir=.90,rim=1.05,depth=.50)
    M.chain([zs(M,.040,.772,.002),zs(M,.104,.800,.002),zs(M,.172,.775,.002)],[.012,.019,.010],D,.012,H,5,m=1,flat=(.3,0,1),fl=.75)
    # sayap membulat: bulu berujung tumpul bersusun
    sh,tp=np.array((.175,.470,-.015)),np.array((.330,.560,-.075));M.chain([sh,(sh+tp)/2+np.array((.0,.02,0)),tp],[.062,.054,.042],A,.04,'wingL',4,m=1)
    for row,(n,l0,l1,w,c,dz) in enumerate(((6,.225,.250,.062,gr3(D,D,T),0.),(6,.135,.150,.054,gr2(A,Lt,.5,1.),.026))):
        for i in range(n):
            t=i/(n-1);p=sh*(1-t)+tp*t+np.array((0,0,dz));a=math.radians(-96+92*t);l=lp(l0,l1,math.sin(t*3.14)*.8);q=p+np.array((math.cos(a)*l,math.sin(a)*l,-.030));M.chain([p,(p+q)/2+np.array((0,.006,.010)),q],[w*.86,w,w*.62],A,.006,'wingL',4,m=1,flat=(0,.1,1),fl=.36,k0=.02,mat=2,cs=.010,cols=c)
    for i in range(5):
        t=(i-2)/2;q=np.array((t*.115,.095+.01*abs(t),-.330+.03*abs(t)));p=np.array((t*.05,.235,-.12));M.chain([p,(p+q)/2+np.array((0,.012,-.02)),q],[.050,.054,.036],D,.006,'tail',4,flat=(0,1,.6),fl=.42,k0=.03,mat=2,cs=.010,cols=gr2(D,T,.5,1.))
    return M
def owl_a():return owl2('owl_a','#46527a','#28304f','#c3cde8','#e6ecfa',('#ffd84a','#f08c12'),'#8f9bc2',chest='#6f7ca6')
def owl_b():
    M=owl2('owl_b','#2f3a66','#1c2347','#f3e4cf','#fff6ea',('#7a5636','#2c1810'),'#f3e6d6',G='#eab08a',T='#5f72b0',ears=0,heart=1,chest='#c49a78',ey=(.062,.074));rn=random.Random(9)
    for _ in range(38):
        a=rn.uniform(-2.6,2.6);y=rn.uniform(.28,.84);p=M.snap((.4*math.sin(a),y,-.4*math.cos(a)));M.ell(p,(.009,.011,.009),'#dfe6ff',.9,'body',-1,op=2,cs=.004)
    return M
def owl_c():
    M=owl2('owl_c','#5a4238','#35241f','#e9d3b0','#f6e6cb',('#ffc247','#d9780f'),'#c9a67f',G='#e89a3a',T='#a07a58',chest='#8a6448');H='head'
    # kacamata bulat + dasi kupu-kupu
    Gd='#f2c14e'
    for s in(1,-1):
        c=np.array(zs(M,s*.128,.684,.022))*np.array((0,1,1))+np.array((s*.103,0,0));Rm=rotm((0,s*20,0));n=26;P_=[c+Rm@np.array((.086*math.cos(a),.088*math.sin(a),0)) for a in np.linspace(0,6.2832,n+1)]
        for a,b in zip(P_[:-1],P_[1:]):M.rc(a,.0095,b,.0095,Gd,.003,H,0,cs=.002)
    M.chain([(-.024,.704,.262),(0,.712,.266),(.024,.704,.262)],[.009,.009,.009],Gd,.003,H,3,mat=0);C1='#d8443c'
    for s in(1,-1):M.rc((s*.012,.485,.212),.020,(s*.085,.490,.190),.044,C1,.006,'body',0,cs=.003,flat=(0,0,1),fl=.55)
    M.ell((0,.485,.232),(.024,.026,.020),'#ffd98a',.004,'body',0,cs=.002);return M
OPT=dict(lion_a=lion_a,lion_b=lion_b,lion_c=lion_c,wolf_a=wolf_a,wolf_b=wolf_b,wolf_c=wolf_c,owl_a=owl_a,owl_b=owl_b,owl_c=owl_c)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or OPT:build(OPT[k]())
