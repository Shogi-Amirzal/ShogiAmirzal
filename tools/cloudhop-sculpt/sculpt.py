import ctypes as C,numpy as np,math,json,struct,cv2,xatlas,fast_simplification as fs,time
from skimage.measure import marching_cubes
from numpy.ctypeslib import ndpointer as nd
L=C.CDLL('./sdf.so');Q=C.CDLL('./rast.so');F=np.float32
def fa(a):return np.ascontiguousarray(a,F)
def ptr(a):return a.ctypes.data_as(C.c_void_p)
def hexc(h):
    if not isinstance(h,str):return np.array(h,float)
    return np.array([int(h[i:i+2],16) for i in(1,3,5)])/255
def rotm(r):
    x,y,z=[math.radians(a) for a in r];cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
SX=np.diag([-1.,1,1])
class Model:
    def __init__(s,name):s.name=name;s.P=[];s.bones=[];s.eyes=[];s.mem=[];s.bone_i={};s.tint={}
    def bone(s,n,p,par=None):s.bone_i[n]=len(s.bones);s.bones.append((n,np.array(p,float),par))
    def bi(s,b,m):
        if m and b.endswith('L'):b=b[:-1]+'R'
        return s.bone_i[b]
    def raw(s,t,op,k,cs,col,bone,mat,par,R,flow,c,rad):
        v=np.zeros(40);v[0]=t;v[1]=op;v[2]=k;v[3]=cs;v[4:7]=hexc(col);v[7]=bone;v[8]=mat;v[9:9+len(par)]=par;v[21:30]=R.T.reshape(-1);v[30:33]=flow;v[33:36]=c;v[36]=rad;s.P.append(v)
    def _m(s,mir):return(0,1) if mir else(0,)
    def ell(s,c,r,col='#ffffff',k=.03,bone='body',mat=1,rot=(0,0,0),m=0,op=0,cs=.006,flow=(0,-.45,-1)):
        for q in s._m(m):
            R=rotm(rot);cc=np.array(c,float);f=np.array(flow,float)
            if q:R=SX@R@SX;cc=SX@cc;f=SX@f
            s.raw(0,op,k,cs,col,s.bi(bone,q),mat,[*cc,*r],R,f/np.linalg.norm(f),cc,max(r)*1.02)
    def box(s,c,r,rr,col='#ffffff',k=.02,bone='body',mat=0,rot=(0,0,0),m=0,op=0,cs=.006):
        for q in s._m(m):
            R=rotm(rot);cc=np.array(c,float)
            if q:R=SX@R@SX;cc=SX@cc
            s.raw(2,op,k,cs,col,s.bi(bone,q),mat,[*cc,*r,rr],R,(0,-1,0),cc,float(np.linalg.norm(r)))
    def rc(s,a,ra,b,rb,col='#ffffff',k=.03,bone='body',mat=1,m=0,op=0,cs=.006,flat=None,fl=1.,flow=None):
        for q in s._m(m):
            A=np.array(a,float);B=np.array(b,float);n=np.array(flat if flat is not None else(0,0,1),float)
            if q:A=SX@A;B=SX@B;n=SX@n
            n/=np.linalg.norm(n);f=(B-A)/max(1e-6,np.linalg.norm(B-A)) if flow is None else np.array(flow,float)
            if abs(ra-rb)>=np.linalg.norm(B-A)*.985:B=A+f*max(ra,rb)*1.05
            s.raw(1,op,k,cs,col,s.bi(bone,q),mat,[*A,ra,*B,rb,*n,fl],np.eye(3),f,(A+B)/2,np.linalg.norm(B-A)/2+max(ra,rb))
    def chain(s,pts,rad,col='#ffffff',k=.03,bone='body',sub=3,cols=None,m=0,flat=None,fl=1.,mat=1,k0=None,cs=.006,op=0):
        # rantai mulus (Catmull-Rom); segmen dalam rantai menyatu tajam
        P=np.array(pts,float);n=len(P);E=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);X=[];Rr=[];U=[]
        for i in range(n-1):
            for j in range(sub):
                t=j/sub;a,b,c,d=E[i:i+4];X.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3));Rr.append(rad[i]+(rad[i+1]-rad[i])*(t*t*(3-2*t)*.5+t*.5));U.append((i+t)/(n-1))
        X.append(P[-1]);Rr.append(rad[-1]);U.append(1)
        for i in range(len(X)-1):
            c=col if cols is None else cols((U[i]+U[i+1])/2);b=bone if isinstance(bone,str) else bone((U[i]+U[i+1])/2)
            s.rc(X[i],Rr[i],X[i+1],Rr[i+1],c,(1 if op==2 else k0 if(i==0 and k0) else k if i==0 else min(k,.02)),b,mat,m,op,cs,flat,fl)
    def tuft(s,a,b,r,col,bend=(0,-.01,0),k=.007,bone='body',m=0,flat=None,fl=1.,mat=2,tip=.003,cs=.004,k0=.03,sub=3,cols=None):
        # helai bulu: pangkal gemuk tertanam, meruncing ke ujung
        A=np.array(a,float);B=np.array(b,float);M=A*.5+B*.5+np.array(bend,float);s.chain([A,M,B],[r,r*.80,tip],col,k,bone,sub,m=m,flat=flat,fl=fl,mat=mat,cs=cs,k0=k0,cols=cols)
    def scale(s,i0,c,k,e0=0):
        c=np.array(c,float)
        for v in s.P[i0:]:
            t=int(v[0]);q=v[9:21];q[0:3]=c+(q[0:3]-c)*k
            if t==1:q[3]*=k;q[4:7]=c+(q[4:7]-c)*k;q[7]*=k
            elif t==3:q[3:6]*=k
            else:q[3:6]*=k;q[6]*=k
            v[33:36]=c+(v[33:36]-c)*k;v[36]*=k
        if getattr(s,'jaw',None) is not None:s.jaw=c+(np.array(s.jaw)-c)*k
        for E in s.eyes[e0:]:E['c']=c+(E['c']-c)*k;E['r']=E['r']*k
    def snap(s,p,off=0.):
        P=s.arr();X=fa([p])
        for _ in range(12):X=fa(X-grad(P,X)*(ev(P,X)-off)[:,None]*.9)
        return X[0].astype(float)
    def horn(s,a,b,r0,r1,col,turns,depth=.16,bone='head',k=.01):
        A=np.array(a,float);B=np.array(b,float);d=B-A;l=np.linalg.norm(d);y=d/l;x=np.cross(y,[0,0,1.]);x/=np.linalg.norm(x);z=np.cross(x,y);R=np.stack([x,y,z],1)
        s.raw(3,0,k,.004,col,s.bone_i[bone],6,[*A,r0,r1,l,turns,depth],R,(0,1,0),(A+B)/2,l/2+r0)
    def eye(s,c,r,yaw,pitch,iris,iris2,bone='head',look=(0,0),pup=.42,ir=.70,lid='#2a1a22',rim=1.13,depth=.62,slit=0):
        # r=(lebar,tinggi); bola mata pipih + garis kelopak gelap di SDF
        for q in(0,1):
            R=rotm((-pitch,yaw,0));cc=np.array(c,float)
            if q:R=SX@R@SX;cc=SX@cc
            d=min(r)*depth;s.raw(0,0,.006,.003,hexc(lid),s.bone_i[bone],5,[*cc,r[0]*rim,r[1]*rim,d*.93],R,(0,-1,0),cc,max(r)*rim)
            s.eyes.append(dict(lid=hexc(lid),c=cc,R=R,r=np.array([r[0],r[1],d*1.12]),b=s.bone_i[bone],iris=hexc(iris),iris2=hexc(iris2),look=((-look[0] if q else look[0]),look[1]),pup=pup,ir=ir,asp=r[1]/r[0],slit=slit))
    def membrane(s,f,nu,nv,col,bone,m=1,th=.005):
        # f(u,v)->titik ; col(u,v)->rgb
        for q in s._m(m):s.mem.append((f,nu,nv,col,s.bi(bone,q),q,th))
    def arr(s):return fa(np.array(s.P))
def ev(P,X):
    X=fa(X);o=np.zeros(len(X),F);L.evals(ptr(P),len(P),ptr(X),len(X),ptr(o));return o
def grad(P,X,e=.003):
    g=np.stack([ev(P,X+np.eye(3)[i]*e)-ev(P,X-np.eye(3)[i]*e) for i in range(3)],1);return g/np.maximum(1e-9,np.linalg.norm(g,axis=1,keepdims=True))
def sst(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
QUAD=('lion','wolf','bear','elephant');LIDC=dict(lion='#eda63f',dragon='#d95f26',whale='#2f9fc0',wolf='#7488b8',bear='#e9eefa',elephant='#98a5cb',turtle='#7fcf70',owl='#5b6582')
def rigup(M):
    # tulang tambahan: dada (punggung bisa menekuk), ekor ruas kedua, kelopak mata
    base=M.name.split('_')[0];M.kind='quad' if base in QUAD else 'bird' if base in('dragon','owl') else base
    ry=M.bones[0][1][1]
    if M.kind in('quad','bird'):
        M.bone('chest',(0,ry+.03,0) if M.kind=='quad' else (0,ry+.06,0),'body');mv=('head','hipFL','hipFR','wingL','wingR');M.bones=[(n,p,'chest' if n in mv and p2=='body' else p2) for n,p,p2 in M.bones]
    M.auto_tail='tail2' not in M.bone_i
    if M.auto_tail:M.bone('tail2',M.bones[M.bone_i['tail']][1],'tail')
    for i,E in enumerate(M.eyes[:2]):M.bone('lid'+'LR'[i],E['c']-E['R'][:,2]*E['r'][2]*.35,'head')
    if getattr(M,'jaw',None) is not None:M.bone('jaw',(0,M.jaw[-1][1]+.004,M.jaw[-1][2]-.035),'head')
    M.lidc=hexc(getattr(M,'lidcol',None) or LIDC.get(base,'#888888'))
def jawset(M,pts):
    # pts: garis mulut dari tengah ke sudut (sisi kanan, x>=0)
    M.jaw=np.array(pts,float)
def jawcut(M,V,N,T,W,raw):
    # potong kulit persis di garis mulut, beri bobot rahang, dan isi rongga mulut
    J=M.jaw;zc=J[-1][2];B=M.bone_i;h,j=B['head'],B['jaw'];an=lambda x,z:np.arctan2(np.abs(x),np.maximum(1e-4,z-zc+.012))
    ja=an(J[:,0],J[:,2]);o=np.argsort(ja);Y=lambda P:np.interp(an(P[:,0],P[:,2]),ja[o],J[o,1]-{'lion':.012,'wolf':.012}.get(M.name.split('_')[0],.001)*sst(0,.35,np.linspace(1,0,len(J)))[o])
    f=V[:,1]-Y(V)
    for t,v in(('tU',.03),('tD',-.03)):
        if t in B:m=raw[:,B[t]]>.33;f[m]=v;W[:,h]+=W[:,B[t]];W[:,B[t]]=0
    f=np.where(np.abs(f)<1e-5,1e-5,f);act=(V[T][:,:,2].min(1)>zc-.004)&(W[T][:,:,h].min(1)>.3);s=f[T]>0;cr=act&(s.any(1))&(~s.all(1))
    VV,NN_,WW_,fl=[V],[N],[W],[f];nn=len(V);keep=T[~cr];new=[];cache={}
    def cutv(a,b,up):
        nonlocal nn
        k=(min(a,b),max(a,b),up)
        if k in cache:return cache[k]
        t=f[a]/(f[a]-f[b]);VV.append((V[a]+(V[b]-V[a])*t)[None]);q=N[a]+(N[b]-N[a])*t;NN_.append((q/max(1e-6,np.linalg.norm(q)))[None]);WW_.append((W[a]+(W[b]-W[a])*t)[None]);fl.append(np.array([1e-4 if up else -1e-4]));cache[k]=nn;nn+=1;return nn-1
    for tri in T[cr]:
        for r in range(3):
            a,b,c=tri[r],tri[(r+1)%3],tri[(r+2)%3]
            if (f[a]>0)!=(f[b]>0) and (f[a]>0)!=(f[c]>0):break
        u=f[a]>0;ab,ac=cutv(a,b,u),cutv(a,c,u);new.append((a,ab,ac));ab,ac=cutv(a,b,not u),cutv(a,c,not u);new+=[(ab,b,c),(ab,c,ac)]
    V,N,W,f=np.vstack(VV),np.vstack(NN_),np.vstack(WW_),np.concatenate(fl);T=np.vstack([keep,np.array(new,np.int32)]) if new else T
    ramp=lambda P:sst(zc,zc+.05,P[:,2])
    # vertex bawah yang masih dipakai segitiga atas (di luar daerah potong) tetap ikut kepala
    w=np.where(f<0,ramp(V)*sst(.24,.14,-f),0)*W[:,h];W=W.copy();W[:,j]+=w;W[:,h]-=w
    # rongga: langit-langit (kepala) dan dasar + lidah (rahang)
    out=[];n=len(J);m=11;tt=np.linspace(0,1,18);C_=np.stack([np.interp(tt,np.linspace(0,1,n),J[:,i]) for i in range(3)],1);C_[:,0]*=.985
    # tepi rongga diambil dari potongan sebenarnya, bukan dari garis cat
    if new:
        Cv=V[len(VV[0]):][f[len(VV[0]):]<0];ca=an(Cv[:,0],Cv[:,2]);sa=an(C_[:,0],C_[:,2]);sa=np.interp(np.linspace(0,1,len(sa)),[0,1],[0,sa.max()]);R_=[]
        for a_ in sa:
            g=np.exp(-((ca-a_)/.07)**2)+1e-9;R_.append([(np.abs(Cv[:,0])*g).sum()/g.sum(),(Cv[:,1]*g).sum()/g.sum(),(Cv[:,2]*g).sum()/g.sum()])
        R_=np.array(R_);R_[0,0]=0;C_=R_*np.array([.97,1,1])-np.array([0,.001,.004])
    dep=.42*C_[:,0].max();xm=C_[:,0].max()
    for sd in(1,-1):
        X=[];
        for c in C_:
            for u in np.linspace(-1,1,m):tp=sst(.15*xm,.75*xm,c[0]);X.append((c[0]*u,c[1]+(dep*(1-u*u)*tp if sd>0 else tp*(-.35*dep*(1-u**4)+1.15*dep*sst(.80,.30,abs(u)))),c[2]-.003))
        X=np.array(X);I=np.arange(len(X)).reshape(len(C_),m);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();t=np.vstack([np.stack([a,b,c],1),np.stack([a,c,d],1)]).astype(np.int32)
        fn=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]]).sum(0)
        if fn[1]*(-sd)<0:t=t[:,[0,2,1]]
        w=np.zeros((len(X),W.shape[1]));w[:,h]=1
        if sd<0:q=ramp(X);w[:,j]=q;w[:,h]=1-q
        out.append((X,np.tile(np.array([[0,-sd*1.,.35]])/1.06,(len(X),1)),t,w,np.full(len(X),200 if sd>0 else 201),X+np.array([0,12.+sd,0])))
    return V,N,T,W,out
def reweight(M,V,T,W):
    B=M.bone_i
    if 'chest' in B:
        s=sst(-.12,.12,V[:,2]) if M.kind=='quad' else sst(M.bones[0][1][1]-.04,M.bones[0][1][1]+.14,V[:,1]);W[:,B['chest']]=W[:,B['body']]*s;W[:,B['body']]*=1-s
    if M.auto_tail:
        t=M.bones[B['tail']][1];d=np.linalg.norm(V-t,axis=1);w=W[:,B['tail']];m=w>.6
        if m.sum()>20:
            L_=np.percentile(d[m],97);n=(d[m]>.38*L_)&(d[m]<.55*L_);pv=V[m][n].mean(0) if n.any() else t;M.bones[B['tail2']]=('tail2',np.array(pv,float),'tail');s=sst(.34*L_,.62*L_,d);W[:,B['tail2']]=w*s;W[:,B['tail']]=w*(1-s)
    from scipy.sparse import coo_matrix
    n=len(V);I=np.concatenate([T[:,0],T[:,1],T[:,2]]);J=np.concatenate([T[:,1],T[:,2],T[:,0]]);A=coo_matrix((np.ones(len(I)),(I,J)),shape=(n,n)).tocsr();A=((A+A.T)>0).astype(np.float32);dg=np.asarray(A.sum(1)).ravel();W=W/np.maximum(1e-6,W.sum(1,keepdims=True))
    for _ in range(3 if M.kind=='turtle' else 7):W=.5*W+.5*(A@W)/np.maximum(1,dg)[:,None]
    return W
def build(M,res=.0062,tris=15000,TS=1024,q=90,eyeS=2.6,verbose=1):
    import os;tris=int(getattr(M,'tris',tris)*float(os.environ.get('TRI',1)));q=int(os.environ.get('JQ',q));OUT=os.environ.get('OUT','out');rigup(M);t0=time.time();P=M.arr();U=P[(P[:,1]==0)];lo=(U[:,33:36]-U[:,36:37]).min(0)-.03;hi=(U[:,33:36]+U[:,36:37]).max(0)+.03;lo[1]=max(lo[1],-.05)
    N=np.ceil((hi-lo)/res).astype(np.int32)+1;G=np.zeros(N,F);L.grid.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_float,C.c_void_p,C.c_void_p];L.grid(ptr(P),len(P),ptr(fa(lo)),res,ptr(N),ptr(G))
    yy=lo[1]+np.arange(N[1])*res;G=np.maximum(G,-(yy-.0)[None,:,None]) # alas rata di y=0
    V,T,_,_=marching_cubes(G,0,spacing=(res,)*3);V=V+lo;T=T[:,::-1].astype(np.int32)
    # buang pulau kecil
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    e=np.vstack([T[:,:2],T[:,1:]]);nc,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),)*2),directed=False);cn=np.bincount(lb);keep=cn[lb]>max(120,cn.max()*.004);T=T[keep[T[:,0]]]
    n0=len(T);V,T=fs.simplify(fa(V),T,1-min(.999,tris/len(T)),agg=5);T=T.astype(np.int32);u,inv=np.unique(T,return_inverse=True);V=V[u];T=inv.reshape(-1,3).astype(np.int32)
    for _ in range(3):
        g=grad(P,V);d=ev(P,V);d=np.clip(d,-.004,.004);d[V[:,1]<.004]=0;V=V-g*d[:,None]
    # arah segitiga
    fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);
    if (fn*grad(P,V[T].mean(1))).sum(1).mean()<0:T=T[:,[0,2,1]];fn=-fn
    vn=np.zeros_like(V)
    for i in range(3):np.add.at(vn,T[:,i],fn)
    vn/=np.maximum(1e-9,np.linalg.norm(vn,axis=1,keepdims=True));z_=np.linalg.norm(vn,axis=1)<.5;vn[z_]=grad(P,V[z_],.006) if z_.any() else 0;g=grad(P,V,.004);g[V[:,1]<.004]=vn[V[:,1]<.004];bad=(g*vn).sum(1)<.35;NN=np.where(bad[:,None],vn,g*.75+vn*.25);NN/=np.maximum(1e-9,np.linalg.norm(NN,axis=1,keepdims=True))
    nb=len(M.bones);W=np.zeros((len(V),nb),F);L.weights.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_float,C.c_void_p];L.weights(ptr(P),len(P),ptr(fa(V)),len(V),nb,getattr(M,'soft',.022),ptr(W));raw=W/np.maximum(1e-6,W.sum(1,keepdims=True));W=reweight(M,V,T,W);cav=[]
    if getattr(M,'jaw',None) is not None:V,NN,T,W,cav=jawcut(M,V,NN,T,W,raw)
    parts=[(V,NN,T,W,np.zeros(len(V),int),V)]+cav
    # mata: tudung elipsoid
    for i,E in enumerate(M.eyes):
        nr,na=9,28;vv=[[0,0,1.]];
        for a in range(1,nr+1):
            ph=a/nr*math.pi*.5
            for b in range(na):th=b/na*2*math.pi;vv.append([math.sin(ph)*math.cos(th),math.sin(ph)*math.sin(th),math.cos(ph)])
        vv=np.array(vv);tt=[[0,1+b,1+(b+1)%na] for b in range(na)]
        for a in range(nr-1):
            for b in range(na):p,q2=1+a*na+b,1+a*na+(b+1)%na;tt+=[[p,p+na,q2],[q2,p+na,q2+na]]
        tt=np.array(tt,np.int32);X=(vv*E['r'])@E['R'].T+E['c'];n=(vv/E['r'])@E['R'].T;n/=np.linalg.norm(n,axis=1,keepdims=True)
        if np.linalg.det(E['R'])<0:tt=tt[:,[0,2,1]]
        w=np.zeros((len(X),nb));w[:,E['b']]=1;parts.append((X,n,tt,w,np.full(len(X),1+i),X*eyeS))
        if i<2:
            rl=E['r']*np.array([1.17,1.17,1.0])+np.array([0,0,.012]);X=(vv*rl)@E['R'].T+E['c'];w=np.zeros((len(X),nb));w[:,M.bone_i['lid'+'LR'[i]]]=1;parts.append((X,n,tt,w,np.full(len(X),50+i),X*1.4+np.array([0,9.,0])))
    for i,(f,nu,nv,col,b,mir,th) in enumerate(M.mem):
        uu,vv=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij');X=np.array([f(a,b2) for a,b2 in zip(uu.ravel(),vv.ravel())])
        if mir:X=X@SX
        X3=X.reshape(nu,nv,3);du=np.gradient(X3,axis=0);dv=np.gradient(X3,axis=1);n=np.cross(du,dv).reshape(-1,3);n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True));I=np.arange(nu*nv).reshape(nu,nv);a,b1,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();tt=np.vstack([np.stack([a,b1,c],1),np.stack([a,c,d],1)]).astype(np.int32)
        w=np.zeros((len(X),nb));w[:,b]=1
        for sd in(1,-1):parts.append((X+n*th*sd,n*sd,tt if sd>0 else tt[:,[0,2,1]],w,np.full(len(X),100+i),X+n*th*sd+np.array([0,3.*i+sd,0])))
    o=0;VV,NA,TT,WW,KK,UVp=[],[],[],[],[],[];muv=[]
    for v,n,t,w,k,up in parts:VV.append(v);NA.append(n);TT.append(t+o);WW.append(w);KK.append(k);UVp.append(up);o+=len(v)
    VV,NA,TT,WW,KK,UVp=fa(np.vstack(VV)),fa(np.vstack(NA)),np.vstack(TT).astype(np.uint32),np.vstack(WW),np.concatenate(KK).astype(np.int32),np.vstack(UVp)
    # koordinat (u,v) membran utk warna: simpan lewat posisi terdekat
    at=xatlas.Atlas();at.add_mesh(fa(UVp),TT,fa(NA));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=4.;po=xatlas.PackOptions();po.resolution=TS;po.padding=4;po.bilinear=True;at.generate(co,po);vm,ix,uv=at[0]
    uv=fa(uv);ix=ix.astype(np.int32);VV,NA,WW,KK=fa(VV[vm]),fa(NA[vm]),WW[vm],np.ascontiguousarray(KK[vm]);t1=time.time()
    oP=np.zeros((TS*TS,3),F);oN=np.zeros((TS*TS,3),F);oK=np.zeros(TS*TS,np.int32);Q.rast(ptr(uv),ptr(VV),ptr(NA),ptr(KK),ptr(np.ascontiguousarray(ix)),len(ix),TS,ptr(oP),ptr(oN),ptr(oK))
    img=np.zeros((TS*TS,3),F);b=np.where(oK==1)[0];X=fa(oP[b]);
    for _ in range(2):X=fa(X-grad(P,X)*np.clip(ev(P,X),-.006,.006)[:,None])
    n=grad(P,X);m=len(X);cc=np.zeros((m,3),F);mt=np.zeros(m,F);fl=np.zeros((m,3),F);L.shade(ptr(P),len(P),ptr(X),m,ptr(cc),ptr(mt),ptr(fl));mt=np.round(mt)
    fl=fl-n*(fl*n).sum(1,keepdims=True);fl=fa(fl/np.maximum(.15,np.linalg.norm(fl,axis=1,keepdims=True)))
    def fur(fr,ln):
        o=np.zeros(m,F);L.fur.argtypes=[C.c_void_p,C.c_void_p,C.c_int,C.c_float,C.c_float,C.c_void_p];L.fur(ptr(X),ptr(fl),m,fr,ln,ptr(o));return np.clip(o,-1.5,1.5)
    def noise(fr):
        o=np.zeros(m,F);L.noise.argtypes=[C.c_void_p,C.c_int,C.c_float,C.c_void_p];L.noise(ptr(X),m,fr,ptr(o));return o
    def cell(fr):
        o=np.zeros(m,F);d=np.zeros(m,F);L.cell.argtypes=[C.c_void_p,C.c_int,C.c_float,C.c_void_p,C.c_void_p];L.cell(ptr(X),m,fr,ptr(o),ptr(d));return o,d
    ao=np.ones(m)
    for h,w in((.02,.22),(.05,.24),(.10,.22),(.2,.16)):ao-=w*np.clip((h-ev(P,X+n*h))/h,0,1)
    ao=np.clip(ao,.18,1);bump=ev(P,X+n*0-fl*.0) 
    k=1+.05*noise(7)+.03*noise(19);f1,f2=fur(95,.028),fur(150,.02);h1=fur(60,.09)
    k+=(mt==1)*(.045*f1+.035*f2)+(mt==2)*(.13*h1+.05*f1)
    ce,ci=cell(46);k+=(mt==3)*(-.17*(1-sst(.02,.26,ce))+.13*(ci-.5)+.06*sst(.3,.7,ce));ce,ci=cell(40);k+=(mt==4)*(-.055*(1-sst(.0,.14,ce))+.03*(ci-.5))+(mt==7)*.018*f1
    k*=.93+.13*sst(-.6,.9,n[:,1]);a=np.clip(ao*1.12,0,1)[:,None];c=np.clip(cc,0,1)*k[:,None];sh=c*np.array([.50,.40,.46]);c=sh+(c-sh)*a**.9
    img[b]=c
    for i,E in enumerate(M.eyes):
        j=np.where(oK==2+i)[0];l=((oP[j]-E['c'])@E['R'])/E['r'];x=l[:,0]-E['look'][0];y=l[:,1]-E['look'][1];as_=min(1.25,E['asp']);r=np.hypot(x,y*1.0);aa=.035
        w=np.array([.97,.97,1.0])*(1-.30*sst(.25,1.0,l[:,1]))[:,None]*(1-.25*sst(.75,1,np.hypot(l[:,0],l[:,1])))[:,None];ang=np.arctan2(y,x);ray=.5+.5*np.sin(ang*23)*np.sin(ang*9+1);ir=E['iris2']+(E['iris']-E['iris2'])*sst(.45,-.6,y)[:,None];ir=ir*(.88+.2*ray*sst(.3,.65,r))[:,None];ir=ir*(1-.62*sst(E['ir']-.16,E['ir'],r))[:,None]
        def mx(a,b2,t):return a+(b2-a)*np.clip(t,0,1)[:,None]
        c=mx(w,ir,(E['ir']-r)/aa*.5+.5);pr=np.hypot(x*(1+E['slit']*1.6),y*(1-E['slit']*.35));c=mx(c,np.array([.05,.03,.06]),(E['pup']-pr)/aa*.5+.5)
        hx=-.24;c=mx(c,np.array([1,1,1.]),(.19-np.hypot(x-hx,y-.27))/aa*.5+.5);c=mx(c,np.array([1,1,1.]),(.085-np.hypot(x-.24,y+.26))/aa*.5+.5);c=mx(c,E['lid'],sst(.83,.90,np.hypot(l[:,0],l[:,1])));img[j]=c
    if cav:
        zc=M.jaw[-1][2];zf=M.jaw[0][2];xm=M.jaw[:,0].max()
        for kk in(200,201):
            j=np.where(oK==kk+1)[0];x=np.abs(oP[j][:,0])/xm;zz=(oP[j][:,2]-zc)/(zf-zc);c=np.tile(hexc('#4a1019'),(len(j),1))*(.55+.75*np.clip(zz,0,1))[:,None]
            if kk==201:t=sst(.66,.52,np.hypot(x,np.maximum(0,zz-.45)*1.25))*(1-.35*sst(.05,.0,x));c=c+(hexc('#e0707a')-c)*t[:,None]
            img[j]=c
    for i,E in enumerate(M.eyes[:2]):
        j=np.where(oK==51+i)[0];rl=E['r']*np.array([1.17,1.17,1.0])+np.array([0,0,.012]);l=((oP[j]-E['c'])@E['R'])/rl;x,y=l[:,0],l[:,1];c=M.lidc*(.86+.18*sst(-.8,.8,y))[:,None];d=np.abs(y-(.24-.62*x*x));t=np.clip((.085-d)/.05*.5+.5,0,1)*(np.abs(x)<.80);img[j]=c+(np.array([.13,.08,.12])-c)*t[:,None]
    for i,(f,nu,nv,col,b_,mir,th) in enumerate(M.mem):
        j=np.where(oK==101+i)[0];uu,vv=np.meshgrid(np.linspace(0,1,70),np.linspace(0,1,70),indexing='ij');X2=np.array([f(a,b2) for a,b2 in zip(uu.ravel(),vv.ravel())]);X2=X2@SX if mir else X2
        from scipy.spatial import cKDTree
        d,ii=cKDTree(X2).query(oP[j],k=3);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);img[j]=col((uu.ravel()[ii]*w).sum(1),(vv.ravel()[ii]*w).sum(1))
    im=(np.clip(img,0,1)*255).astype(np.uint8).reshape(TS,TS,3);mk=(oK==0).astype(np.uint8).reshape(TS,TS);_,lab=cv2.distanceTransformWithLabels(mk,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);src=np.zeros((lab.max()+1,3),np.uint8);src[lab[mk==0]]=im[mk==0];im=src[lab]
    ok,jp=cv2.imencode('.jpg',im[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,q]);jp=jp.tobytes()
    W4=np.argsort(-WW,1)[:,:4] if nb>=4 else None;w4=np.take_along_axis(WW,W4,1);w4[w4<.04]=0;w4/=w4.sum(1,keepdims=True);wb=np.round(w4*255).astype(int);wb[:,0]+=255-wb.sum(1);W4=np.where(wb>0,W4,0)
    # GLB
    B=bytearray();bv=[];ac=[]
    def add(a,ct,ty,tg,norm=False,mm=False):
        while len(B)%4:B.append(0)
        bv.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,**({'target':tg} if tg else{})))
        if tg==34962 and a.strides[0]%4==0 and a.ndim>1:bv[-1]['byteStride']=a.strides[0]
        B.extend(a.tobytes());d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=ty)
        if norm:d['normalized']=True
        if mm:d['min']=[float(v) for v in a.min(0)];d['max']=[float(v) for v in a.max(0)]
        ac.append(d);return len(ac)-1
    n4=np.zeros((len(VV),4),np.int8);n4[:,:3]=np.round(NA*127);at_=dict(POSITION=add(VV,5126,'VEC3',34962,mm=True),NORMAL=None,TEXCOORD_0=add(np.round(np.clip(uv,0,1)*65535).astype(np.uint16),5123,'VEC2',34962,True),JOINTS_0=add(np.ascontiguousarray(W4.astype(np.uint8)),5121,'VEC4',34962),WEIGHTS_0=add(np.ascontiguousarray(wb.astype(np.uint8)),5121,'VEC4',34962,True));at_['NORMAL']=add(n4,5120,'VEC3',34962,True)
    idx=add(ix.reshape(-1).astype(np.uint16) if len(VV)<65535 else ix.reshape(-1).astype(np.uint32),5123 if len(VV)<65535 else 5125,'SCALAR',34963)
    ib=np.tile(np.eye(4,dtype=F),(nb,1,1));
    for i,(_,p,_) in enumerate(M.bones):ib[i,3,:3]=-p
    ibm=add(ib.reshape(nb,16),5126,'MAT4',None)
    nodes=[dict(name=M.name,mesh=0,skin=0)];ch={}
    for i,(nm,p,par) in enumerate(M.bones):
        q0=p-(M.bones[M.bone_i[par]][1] if par else 0);nodes.append(dict(name=nm,translation=[float(v) for v in q0]))
        if par:ch.setdefault(M.bone_i[par],[]).append(i+1)
    for k_,v in ch.items():nodes[k_+1]['children']=v
    while len(B)%4:B.append(0)
    bv.append(dict(buffer=0,byteOffset=len(B),byteLength=len(jp)));B.extend(jp)
    while len(B)%4:B.append(0)
    J=dict(asset=dict(version='2.0'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[0,1])],nodes=nodes,skins=[dict(joints=list(range(1,nb+1)),inverseBindMatrices=ibm,skeleton=1)],meshes=[dict(primitives=[dict(attributes=at_,indices=idx,material=0)])],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1))],textures=[dict(source=0,sampler=0)],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=[dict(bufferView=len(bv)-1,mimeType='image/jpeg')],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(B))])
    j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f'{OUT}/{M.name}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x4E4942)+bytes(B))
    print(M.name,'prim',len(P),'grid',N,'tri',n0,'->',len(ix),'vert',len(VV),'KB',(len(B)+len(j))>>10,'jpg',len(jp)>>10,'atlas %.0f%%'%((oK>0).mean()*100),'t %.1f/%.1f'%(t1-t0,time.time()-t0))
def legs(M,hip=.33):
    pass
