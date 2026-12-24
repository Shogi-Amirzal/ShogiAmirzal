from options2 import *
# ============ BERUANG SANGAR: bahu berpunuk, moncong panjang, mata kecil di bawah alis tebal, cakar panjang ============
def bear3(name,A,D,Lt,Mz,ir,mode,brow=.45,roar=0,tp=None,seed=4,claw='#23232e',mass=1.,inner='#6b5560',fur=None,arm=('#5d7898','#36496a','#a9c4dc','#8fe6ff'),moon='#ffcf57',lite=0,ice=('#c9f2ff','#5fb6ea')):
    M=Model(name);H='head';N='#1d1d27';M.tris=20000;M.lidcol=A;rn=random.Random(seed);tp=tp or D;w=mass
    quad_bones(M,(.180,.33,.17),(.170,.29,-.24),(0,.57,.22),(0,.40,-.46),foot=.12)
    # badan: dada besar, punuk bahu, pinggul lebih rendah
    M.ell((0,.420,.06),(.285*w,.255,.270),A,.03,mat=2);M.ell((0,.375,-.20),(.265*w,.235,.265),A,.08,mat=2);M.ell((0,.600,.045),(.190*w,.140,.185),A,.09,mat=2);M.rc((0,.52,.12),.200,(0,.64,.25),.165,A,.06)
    M.ell((0,.700,-.02),(.17,.16,.25),D,.85,op=2,cs=.07);M.ell((0,.19,-.04),(.20,.09,.28),Lt,.6,op=2,cs=.06)
    M.ell((.200*w,.440,.150),(.125,.165,.140),A,.05,'hipFL',m=1)
    for z,b,x0,r in((.185,'F',.185,.128),(-.245,'B',.172,.122)):
        M.chain([(x0,.36,z),(x0+.022,.20,z+.010),(x0+.024,.085,z+.018)],[r,r*.90,r*.84],A,.05,lambda u,b=b:f'hip{b}L' if u<.55 else f'foot{b}L',2,m=1)
        x=x0+.024;M.ell((x,.052,z+.045),(.112,.056,.130),A,.03,f'foot{b}L',m=1,flow=(0,-.2,1))
        for i in range(5):
            t=(i-2)/2;tx=x+t*.078;tz=z+.142-abs(t)*.030;M.ell((tx,.042,tz),(.030,.036,.042),A,.010,f'foot{b}L',m=1);L=.075 if b=='F' else .050
            M.chain([(tx,.046,tz+.026),(tx+t*.006,.044,tz+.026+L*.55),(tx+t*.010,.010,tz+.026+L)],[.0135,.011,.002],claw,.004,f'foot{b}L',4,m=1,mat=0)
        for k in range(4):
            a=-1.9+k*.62;xx,zz=x+.095*math.cos(a),z-.005+.095*math.sin(a);lock(M,[(xx,.26,zz),(x+.118*math.cos(a),.20,z+.118*math.sin(a)),(x+.128*math.cos(a),.13,z+.135*math.sin(a))],.034,gr3(A,A,tp),f'hip{b}L',tip=.004,k=.012) if 0 else None
            for q in(1,-1):lock(M,[(q*xx,.27,zz),(q*(x+.112*math.cos(a)),.205,z+.112*math.sin(a)),(q*(x+.128*math.cos(a)),.135,z+.130*math.sin(a))],.036,gr3(A,A,tp),f'hip{b}'+('L' if q>0 else 'R'),tip=.004,k=.013)
    M.ell((0,.43,-.455),(.060,.055,.050),A,.02,'tail')
    # kepala
    i0=len(M.P);M.ell((0,.760,.300),(.198,.160,.180),A,.05,H);M.ell((.112,.700,.310),(.105,.100,.115),A,.05,H,m=1);M.ell((0,.850,.270),(.120,.070,.120),A,.05,H)
    M.chain([(0,.745,.42),(0,.722,.520),(0,.712,.600)],[.108,.088,.074],A,.05,H,4,flat=(0,1,0),fl=.88);M.ell((0,.700,.590),(.115,.080,.115),Mz,.95,H,op=2,cs=.028)
    M.ell((0,.762,.655),(.060,.040,.036),N,.010,H,5);M.ell((-.018,.784,.676),(.018,.008,.011),'#8d90a8',.8,H,5,op=2,cs=.004)
    for s in(1,-1):M.ell((s*.026,.754,.688),(.014,.010,.010),'#000008',1,H,5,op=2,cs=.004)
    dy=-.050*roar
    if roar:
        M.ell((0,.655,.525),(.078,.040+.014*roar,.115),'#5a1622',.004,H,5);M.chain([(0,.640+dy*.3,.36),(0,.622+dy,.47),(0,.625+dy,.575)],[.085,.064,.052],A,.03,H,4,flat=(0,1,0),fl=.75);M.ell((0,.655+dy*.65,.540),(.046,.014,.075),'#d8606c',.004,H,5)
        M.ell((0,.600+dy,.56),(.08,.05,.08),Mz,.9,H,op=2,cs=.025)
        for x,z,l,r in((.056,.622,.052,.0135),(.064,.565,.030,.011),(.069,.520,.028,.011)):M.rc((x,.688,z),r,(x*1.02,.688-l,z+.004),.002,'#fff8e6',.003,H,0,m=1)
        for x,z,l,r in((.032,.612,.034,.0105),(.052,.555,.020,.008)):M.rc((x,.640+dy,z),r,(x*1.02,.640+dy+l,z+.004),.002,'#fff8e6',.003,H,0,m=1)
        for x in(.012,.033):M.rc((x,.686,.652),.0085,(x,.668,.654),.004,'#fff8e6',.003,H,0,m=1)
    else:
        M.rc((0,.640,.42),.080,(0,.638,.575),.052,A,.014,H);M.ell((0,.622,.58),(.08,.04,.09),Mz,.9,H,op=2,cs=.025)
        M.rc((0,.728,.688),.0048,(0,.672,.672),.0048,N,1,H,5,op=2,cs=.003);pr=None;jp=[];M.bone('tU',(0,.70,.45),'head');M.bone('tD',(0,.66,.45),'head')
        for t in np.linspace(0,1,22):
            p=np.array(M.snap((.100*t**.8,.668-.012*math.sin(t*3.1),.665-.225*t**1.5)))
            if pr is not None:M.rc(pr,.0062,p,.0062,N,1,H,5,m=1,op=2,cs=.003)
            pr=p;jp.append(p)
        jp[0][0]=0;jawset(M,jp)
        for x,y,l in((.056,.664,-.044),):p=np.array(M.snap((x,y,.64)));M.rc(p-np.array((0,0,.006)),.0125,p+np.array((0,l,.004)),.002,'#fff8e6',.003,'tU' if l<0 else 'tD',0,m=1)
    # kerut hidung
    for k in range(3):
        P=[np.array(M.snap((.045*t,.830+.012*k-.014*t*t,.585-.045*k))) for t in np.linspace(-1,1,9)]
        for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0048,b_,.0048,D,.6,H,-1,op=2,cs=.004)
    # telinga kecil
    M.ell((.158,.905,.225),(.056,.058,.036),A,.022,H,m=1,rot=(0,14,-26));M.ell((.163,.908,.262),(.033,.035,.020),inner,.010,H,5,m=1,op=1);M.ell((.162,.907,.248),(.038,.040,.026),inner,1,H,0,m=1,op=2,rot=(0,14,-26))
    # mata kecil + alis tulang
    M.eye((.090,.800,.443),(.036,.035),20,2,ir[0],ir[1],look=(-.10,-.06),pup=.38,ir=.80,rim=1.16,depth=.55);M.chain([(.030,.822-.014*brow,.482),(.086,.850+.006*brow,.468),(.150,.868+.030*brow,.390)],[.020,.026,.013],D,.016,H,5,m=1,flat=(.3,0,1),fl=.85)
    # bulu pipi dan leher
    for n,r0,z0,L,g,bk,ww,c in() if fur else ((13,.150,.10,.235,.85,1.0,.060,gr3(A,A,tp)),(13,.165,.205,.175,.90,.6,.050,gr3(A,A,Lt))):
        for i in range(n):
            a=(i+.5*(n%2)+rn.uniform(-.15,.15))/n*6.2832
            if math.cos(a)>.35:continue
            lock(M,strand(rn,a,r0,z0,.72,L*rn.uniform(.9,1.12),g,bk,.12,6,rn.uniform(0,6.28)),ww*rn.uniform(.9,1.08),c,k=.014,cs=.024,tip=.004,fl=.8,flat=(math.sin(a)*.6,math.cos(a)*.6,.8))
    for x,y1,z1 in((0,.970,.255),(.045,.955,.225),(-.045,.955,.225)):lock(M,[(x,.880,.285),(x*1.1,.925,.285),(x*1.4,y1,z1-.03)],.038,D,tip=.004,k=.014)
    M.scale(i0,(0,.64,.24),1.04)
    if fur:
        for P_,w_,c in(([(.185,.790,.225),(.248,.720,.200),(.272,.630,.180),(.258,.540,.165)],.060,gr3(A,A,tp)),([(.175,.745,.290),(.235,.675,.282),(.253,.585,.262),(.234,.490,.245)],.060,gr3(A,A,tp)),([(.155,.690,.335),(.203,.625,.338),(.215,.545,.322),(.192,.455,.305)],.056,gr3(A,Lt,tp))):
            for q in(1,-1):lock(M,[(q*x,y,z) for x,y,z in P_],w_,c,H,tip=.004,k=.010,cs=.024,flat=(q*1,.2,.5),fl=.75,k0=.028)
        cape(M,rn,((.120,.20,.064,5,82,.085),(.030,.21,.066,5,84,.090),(-.065,.21,.064,5,82,.088),(-.165,.20,.060,4,72,.080),(-.260,.17,.052,3,52,.065)),.46,lambda S:gr3(D,D,tp) if S<.8 else gr3(A,A,tp),r=.42,k=.007)
    # bulu punuk + dada
    for x,y,z,x1,y1,z1 in() if fur else ((0,.765,.03,0,.700,-.20),(.085,.750,.03,.115,.680,-.17),(.165,.700,.04,.235,.600,-.12),(.05,.700,-.10,.06,.590,-.32),(.135,.660,-.08,.19,.540,-.27),(0,.620,-.21,0,.545,-.43),(.10,.590,-.22,.13,.500,-.40)):
        for q in((1,-1) if x else (1,)):lock(M,[(q*x,y,z),(q*(x*.6+x1*.4),(y+y1)/2+.050,(z+z1)/2),(q*x1,y1,z1)],.070,gr3(D,D,tp),'body',tip=.005,k=.013,cs=.026,flat=(q*x*2,.8,-.6),fl=.8)
    for x,y,z,x1,y1,z1 in((0,.56,.30,0,.290,.375),(.07,.55,.28,.095,.320,.350),(.14,.54,.24,.185,.350,.300)):
        if mode=='moon' and x<.1:continue
        for q in((1,-1) if x else (1,)):lock(M,[(q*x,y,z),(q*(x+x1)/2,(y+y1)/2+.02,z1+.022),(q*x1,y1,z1)],.066,gr3(Lt,Lt,Lt) if mode!='moon' else gr3(A,A,tp),'body',tip=.005,k=.014,flat=(q*x*2,.2,1),fl=.8)
    def scar(col,s=1):
        for dx,l in((0,1.),(.026,.7)):
            P=[M.snap((s*(.118+dx+.016*t),.905-.215*l*t-.03*(1-l),.50-.05*t)) for t in np.linspace(0,1,9)]
            for a_,b_ in zip(P[:-1],P[1:]):M.rc(a_,.0062,b_,.0052,col,.95,H,0,op=2,cs=.003)
    if mode in('grizzly','polar','shadow'):scar('#f0b9a4' if mode=='grizzly' else '#b9c4d8' if mode=='shadow' else '#d98a92',-1)
    if mode in('polar','shadow'):
        # kristal es di bahu dan punggung
        I1,I2=ice;ic=lambda u:hexc(I2)*(1-u)+hexc(I1)*u
        for x,y,z,dx,dyy,dz,r in((.235,.560,.12,.105,.150,-.03,.040),(.275,.510,.06,.130,.070,-.05,.034),(.215,.600,.03,.070,.140,-.08,.034),(.275,.480,.17,.120,.060,.03,.028),(.0,.745,-.05,0,.150,-.10,.042),(.065,.720,-.13,.045,.120,-.10,.032),(0,.650,-.24,0,.120,-.10,.034)):
            for q in((1,-1) if x else (1,)):
                b='body' if x<.2 else 'hipF'+('L' if q>0 else 'R');M.chain([(q*x,y,z),(q*(x+dx*.55),y+dyy*.55,z+dz*.55),(q*(x+dx),y+dyy,z+dz)],[r,r*.85,.003],I1,.004,b,2,mat=6,cols=ic,cs=.004)
    if mode=='armor':
        S1,S2,S3,G=arm
        # pelindung bahu berlapis
        for q in(1,-1):
            b='hipF'+('L' if q>0 else 'R')
            for k,(x,y,z,rx,ry,rz) in enumerate(((.250,.520,.150,.122,.066,.146),) if lite else ((.255,.430,.155,.118,.060,.150),(.262,.500,.150,.118,.066,.152),(.235,.575,.145,.120,.074,.150))):
                M.ell((q*x,y,z),(rx,ry,rz),S1 if k!=1 else S2,.004,b,0,rot=(0,0,-q*24),cs=.003);M.ell((q*(x+(.018 if lite else .012)),y-(.046 if lite else .042),z),(rx*(.93 if lite else .98),.018,rz*(.95 if lite else 1.02)),S3,.003,b,0,rot=(0,0,-q*24),cs=.003)
            if lite:continue
            for dz,l in((-.05,.10),(.045,.13)):M.rc((q*.270,.610,.145+dz),.028,(q*.345,.610+l,.135+dz*1.3),.003,G,.003,b,6)
            M.ell((q*.352,.520,.165),(.022,.030,.030),G,.003,b,0,cs=.002)
        # helm dahi
        if not lite:
            ring=lambda a,dy=0.,g=0.:np.array(((.163+g)*math.sin(a),.905+dy-.016*(1-math.cos(a)),.290+(.160+g)*math.cos(a)))
            for dy,rr,c in((0,.021,S1),(.022,.010,S3),(-.021,.010,S3)):
                for a in np.linspace(-1.5,1.44,50):M.rc(ring(a,dy,.004),rr,ring(a+.06,dy,.004),rr,c,.004,H,0,cs=.002)
            for a,l,r_ in((0,.070,.022),) if lite else ((0,.150,.026),(.42,.095,.023),(.82,.075,.021),(1.2,.055,.019)):
                for q in((1,-1) if a else (1,)):p=ring(q*a,.010);M.rc(p,r_,p+np.array((q*math.sin(a)*l*.30,l,math.cos(a)*l*.10)),.003,G if a==0 else S3,.004,H,6 if a==0 else 0)
            p=ring(0,-.002,.020);M.ell(p,(.028,.032,.018),S3,.004,H,0,cs=.002);M.ell(p+np.array((0,0,.012)),(.018,.022,.015),G,.003,H,0,cs=.002)
    if mode=='moon':
        P1=M.arr();pr=None
        for t in np.linspace(-1,1,29):
            p=surf(P1,(.165*t,.350+.110*abs(t)**1.5,.36))[0]
            if pr is not None:r_=.034*(1-.55*abs(t));M.rc(pr,r_,p,r_,moon,1,'body',-1,op=2,cs=.008)
            pr=p
    return M
def bear_a():return bear3('bear_a','#f1f5fb','#a9b7cf','#ffffff','#dfe6f1',('#7fdcff','#1f78c8'),'polar',brow=.75,roar=1,tp='#b9c8e0',seed=4)
def bear_b():return bear3('bear_b','#7a4a2a','#432614','#a87344','#c79a68',('#ffc23d','#c8680c'),'grizzly',brow=.75,roar=1,tp='#b9834e',seed=6,claw='#e6d7b8',mass=1.04,inner='#4a2a1c')
def bear_c():return bear3('bear_c','#e6ecf6','#8d9cb8','#fbfdff','#d3dcea',('#8ff0ff','#1a86c0'),'armor',brow=.6,roar=0,tp='#a9b8d2',seed=9)
def bear_d():return bear3('bear_d','#4a4c5a','#262831','#666979','#b08d68',('#ffd24a','#e0760e'),'moon',brow=.85,roar=1,tp='#797d92',seed=3,claw='#d9d3c4',mass=.97,inner='#1a1a22',fur=1)
def bear_e():return bear3('bear_e','#434650','#23252c','#626875','#9298a5',('#8ff2ff','#1f9fd8'),'shadow',brow=.85,roar=1,tp='#7f8a9e',seed=5,claw='#cfe6f2',inner='#1a1c28',fur=1,ice=('#b5f4ff','#2f9fe0'))
def bear_f():return bear3('bear_f','#434140','#242221','#605c5a','#b08a66',('#ff8a4a','#d8260f'),'armor',brow=.8,roar=0,tp='#7b7470',seed=9,claw='#e6d3a8',inner='#1c1716',fur=1,lite=1,arm=('#6e5228','#3a2a20','#c9993c','#e8503a'))
def bear_g():return bear3('bear_g','#4a4d5b','#8e96a8','#6a6e7f','#a3a6b2',('#ffd24a','#e0760e'),'moon',brow=.7,roar=0,tp='#c6ccd8',seed=3,claw='#e8e4da',mass=1.05,inner='#1a1a22',fur=1,moon='#eef1f7')
B3={f.__name__:f for f in(bear_a,bear_b,bear_c,bear_d,bear_e,bear_f,bear_g)}
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or B3:build(B3[k]())
