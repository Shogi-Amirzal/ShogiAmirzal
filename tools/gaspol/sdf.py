# Alat pahat: bidang jarak (SDF) dengan gabungan halus, lalu dijadikan mesh dengan warna dan bayangan sudut
import numpy as np, trimesh, fast_simplification
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
F=np.float32
def hx(c):c=c.lstrip('#');return np.array([int(c[i:i+2],16)/255 for i in(0,2,4)],F)
class Grid:
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,F);s.h=h;s.n=np.ceil((np.array(hi)-lo)/h).astype(int)+1
        s.ax=[(s.lo[i]+np.arange(s.n[i])*h).astype(F) for i in range(3)]
        s.X,s.Y,s.Z=np.meshgrid(*s.ax,indexing='ij',sparse=True)
    def full(s,v=9.):return np.full(tuple(s.n),v,F)
    def box(s,lo,hi):
        a=np.clip(np.floor((np.array(lo)-s.lo)/s.h).astype(int),0,s.n);b=np.clip(np.ceil((np.array(hi)-s.lo)/s.h).astype(int)+1,0,s.n)
        return tuple(slice(i,j) for i,j in zip(a,b))
    def sub(s,sl):return s.ax[0][sl[0]][:,None,None],s.ax[1][sl[1]][None,:,None],s.ax[2][sl[2]][None,None,:]
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.clip(k-np.abs(a-b),0,None)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k):return -smin(-a,-b,k)
def rot(x,y,z,rx=0,ry=0,rz=0):# putar titik balik: benda diputar rz lalu ry lalu rx
    if rx:c,s=np.cos(rx),np.sin(rx);y,z=c*y+s*z,-s*y+c*z
    if ry:c,s=np.cos(ry),np.sin(ry);x,z=c*x-s*z,s*x+c*z
    if rz:c,s=np.cos(rz),np.sin(rz);x,y=c*x+s*y,-s*x+c*y
    return x,y,z
def ell(X,Y,Z,c,r,rx=0,ry=0,rz=0):
    x,y,z=rot(X-c[0],Y-c[1],Z-c[2],rx,ry,rz);k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2);k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)+1e-6
    return (k0*(k0-1)/k1).astype(F)
def sph(X,Y,Z,c,r):return (np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)-r).astype(F)
def cone(X,Y,Z,a,b,ra,rb):# kapsul meruncing
    a=np.array(a,F);b=np.array(b,F);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/max(1e-9,float(d@d)),0,1)
    return (np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)).astype(F)
def rbox(X,Y,Z,c,b,r,rx=0,ry=0,rz=0):
    x,y,z=rot(X-c[0],Y-c[1],Z-c[2],rx,ry,rz);qx,qy,qz=np.abs(x)-b[0]+r,np.abs(y)-b[1]+r,np.abs(z)-b[2]+r
    return (np.sqrt(np.clip(qx,0,None)**2+np.clip(qy,0,None)**2+np.clip(qz,0,None)**2)+np.minimum(np.maximum(np.maximum(qx,qy),qz),0)-r).astype(F)
def spline(P,n):
    P=np.array(P,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[];m=len(P)-3
    for i in range(n+1):
        u=i/n*m;j=min(m-1,int(u));f=u-j;a,b,c,d=P[j:j+4];o.append(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return np.array(o)
def tube(g,D,P,R,k=0.,n=12,kk=.012):# rantai kapsul sepanjang kurva, R: daftar jari-jari
    Q=spline(P,n);r=np.interp(np.linspace(0,1,n+1),np.linspace(0,1,len(R)),R);pad=max(R)+max(k,.03)+.02;sl=g.box(Q.min(0)-pad,Q.max(0)+pad);X,Y,Z=g.sub(sl);d=None
    for i in range(n):e=cone(X,Y,Z,Q[i],Q[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,kk)
    D[sl]=smin(D[sl],d,k);return D
def add(g,D,f,lo,hi,k=0.):sl=g.box(lo,hi);D[sl]=smin(D[sl],f(*g.sub(sl)),k);return D
def samp(g,D,P):return map_coordinates(D,((P-g.lo)/g.h).T,order=1,mode='nearest')
def grad(g,D,P,e=None):
    e=e or g.h*1.2;o=np.stack([samp(g,D,P+np.eye(3)[i]*e)-samp(g,D,P-np.eye(3)[i]*e) for i in range(3)],1);return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-9)
def mesh(g,D,col,occ,tris,aok=1.,nb=.9,me=.055):
    """occ: SDF gabungan semua bagian untuk bayangan sudut. Hasil: [halus, ringan]"""
    from scipy.ndimage import gaussian_filter
    from trimesh.remesh import subdivide_to_size
    V,Fc,_,_=marching_cubes(D,0,spacing=(g.h,)*3);V=(V+g.lo).astype(F);Fc=Fc[:,::-1].astype(np.int32);Dn=gaussian_filter(D,nb);Gn=np.gradient(Dn);O=[]
    for q in(1.,.24):
        t=max(60,int(tris*q));v,f=fast_simplification.simplify(V,Fc,target_reduction=1-t/len(Fc)) if len(Fc)>t else (V,Fc)
        if me and q==1:v,f=subdivide_to_size(v,f,me,max_iter=6);w=trimesh.Trimesh(v,f,process=True);v,f=np.array(w.vertices,F),np.array(w.faces)
        for _ in range(2):v=v-grad(g,D,v)*np.clip(samp(g,D,v),-g.h*1.5,g.h*1.5)[:,None]
        n=np.stack([samp(g,G_,v)for G_ in Gn],1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;tr=v[f];fn=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0])
        if (fn*n[f[:,0]]).sum(1).mean()<0:f=f[:,::-1]
        a=np.zeros(len(v),F);w=0
        for i,s in enumerate((.02,.045,.09,.16)):k=.75**i;a+=k*np.clip((s-samp(g,occ,v+n*s))/s,0,1);w+=k
        ao=1-np.clip(a/w*1.15,0,1)*.72*aok
        c=col(v,n) if callable(col) else np.tile(hx(col),(len(v),1));c=np.clip(c,0,1)*ao[:,None]**np.array([.80,1.08,1.12],F)# bayangan sudut hangat
        O.append((v.astype(F),n.astype(F),np.clip(c,0,1),f.astype(np.uint32)))
    return O
def pack(P,q):
    """format ringkas: panjang json, json, lalu data (posisi i16, normal i8, warna u8, indeks u16/u32) rata 4 bita"""
    import json;J=[];B=b'';pad=lambda b:b+b'\0'*(-len(b)%4)
    for k,O in P.items():
        v,n,c,f=O[q];s=float(np.abs(v).max());I=np.uint16 if len(v)<65536 else np.uint32
        J.append([k,len(v),f.size,round(s,5),int(I==np.uint32)]);J[-1][3]=s
        B+=pad(np.round(v/s*32767).astype('<i2').tobytes())+pad(np.round(n*127).astype(np.int8).tobytes())+pad((c*255).round().astype(np.uint8).tobytes())+pad(f.astype(I).tobytes())
    j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);return len(j).to_bytes(4,'little')+j+B
