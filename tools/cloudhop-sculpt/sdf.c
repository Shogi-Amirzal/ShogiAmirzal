#include <math.h>
#include <stdlib.h>
#include <string.h>
// prim: 0 type,1 op(0 union,1 sub,2 paint),2 k,3 cs, 4-6 col,7 bone,8 mat, 9.. params(12), 21-29 inv rot, 30 flowx,y,z, 33 cx cy cz(bound) 36 rad
#define S 40
typedef float f;
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;}
static inline f prim(const f*P,f x,f y,f z){const f*q=P+9;int t=(int)P[0];
 if(t==0||t==2||t==3){f a=x-q[0],b=y-q[1],c=z-q[2];const f*m=P+21;f X=m[0]*a+m[1]*b+m[2]*c,Y=m[3]*a+m[4]*b+m[5]*c,Z=m[6]*a+m[7]*b+m[8]*c;
  if(t==0){f u=X/q[3],v=Y/q[4],w=Z/q[5];f k0=sqrtf(u*u+v*v+w*w);f A=u/q[3],B=v/q[4],C=w/q[5];f k1=sqrtf(A*A+B*B+C*C);return k1<1e-6f?-fminf(q[3],fminf(q[4],q[5])):k0*(k0-1.f)/k1;}
  if(t==2){f r=q[6];f u=fabsf(X)-q[3]+r,v=fabsf(Y)-q[4]+r,w=fabsf(Z)-q[5]+r;f o=sqrtf(fmaxf(u,0)*fmaxf(u,0)+fmaxf(v,0)*fmaxf(v,0)+fmaxf(w,0)*fmaxf(w,0));return o+fminf(fmaxf(u,fmaxf(v,w)),0)-r;}
  // spiral horn along +Y: q3 r0, q4 r1, q5 len, q6 turns, q7 depth
  f h=cl(Y/q[5],0,1),R=q[3]+(q[4]-q[3])*h,an=atan2f(Z,X),rr=sqrtf(X*X+Z*Z);f g=.5f+.5f*cosf(an*2.f-h*q[6]*6.2831f);g=1.f-powf(1.f-g,3.f);R*=1.f-q[7]*(1.f-g);f dy=Y<0?-Y:Y>q[5]?Y-q[5]:0;f d=(rr-R)*.75f;return dy>0?sqrtf(fmaxf(d,0)*fmaxf(d,0)+dy*dy):d;}
 // round cone a(0-2) ra(3) b(4-6) rb(7), squash dir n(8-10) with factor 11 (thickness scale)
 f bx=q[4]-q[0],by=q[5]-q[1],bz=q[6]-q[2],px=x-q[0],py=y-q[1],pz=z-q[2];f sq=1;
 if(q[11]>0&&q[11]!=1.f){f n=px*q[8]+py*q[9]+pz*q[10];f s=n/q[11]-n;px+=q[8]*s;py+=q[9]*s;pz+=q[10]*s;sq=q[11];}
 f r1=q[3],r2=q[7],l2=bx*bx+by*by+bz*bz,rr=r1-r2,a2=l2-rr*rr,il2=1.f/l2;f yy=px*bx+py*by+pz*bz,zz=yy-l2;f cx=px*l2-bx*yy,cy=py*l2-by*yy,cz=pz*l2-bz*yy;f x2=cx*cx+cy*cy+cz*cz,y2=yy*yy*l2,z2=zz*zz*l2;f k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;f d;
 if((zz>0?1:-1)*a2*z2>k)d=sqrtf(x2+z2)*il2-r2;else if((yy>0?1:-1)*a2*y2<k)d=sqrtf(x2+y2)*il2-r1;else d=(sqrtf(x2*a2*il2)+yy*rr)*il2-r1;
 return sq<1?d*(.5f+.5f*sq):d;}
static f ev(const f*P,int n,f x,f y,f z){f d=1e3;for(int i=0;i<n;i++){const f*p=P+i*S;int op=(int)p[1];if(op==2)continue;
  f ex=x-p[33],ey=y-p[34],ez=z-p[35],far=sqrtf(ex*ex+ey*ey+ez*ez)-p[36],k=p[2];if(op==0&&far>d+k)continue;if(op==1&&far>k-d&&far>0)continue;
  f e=prim(p,x,y,z);if(op==0){f h=fmaxf(k-fabsf(d-e),0)/k;d=fminf(d,e)-h*h*k*.25f;}else{e=-e;f h=fmaxf(k-fabsf(d-e),0)/k;d=fmaxf(d,e)+h*h*k*.25f;}}return d;}
void grid(const f*P,int n,const f*o,f s,const int*N,f*out){const int B=8;
 #pragma omp parallel for schedule(dynamic) collapse(2)
 for(int I=0;I<N[0];I+=B)for(int J=0;J<N[1];J+=B)for(int K=0;K<N[2];K+=B){f c=B*.5f*s;f d=ev(P,n,o[0]+I*s+c,o[1]+J*s+c,o[2]+K*s+c);int sk=fabsf(d)>c*1.75f*1.7f+.01f;
  for(int i=I;i<I+B&&i<N[0];i++)for(int j=J;j<J+B&&j<N[1];j++)for(int k=K;k<K+B&&k<N[2];k++)out[((size_t)i*N[1]+j)*N[2]+k]=sk?d:ev(P,n,o[0]+i*s,o[1]+j*s,o[2]+k*s);}}
void evals(const f*P,int n,const f*X,int m,f*out){
 #pragma omp parallel for
 for(int i=0;i<m;i++)out[i]=ev(P,n,X[i*3],X[i*3+1],X[i*3+2]);}
// warna + material + arah bulu
void shade(const f*P,int n,const f*X,int m,f*C,f*M,f*F){
 #pragma omp parallel for
 for(int a=0;a<m;a++){f x=X[a*3],y=X[a*3+1],z=X[a*3+2],d=1e3,c[3]={0,0,0},mt=0,fl[3]={0,-.4,-1};
  for(int i=0;i<n;i++){const f*p=P+i*S;int op=(int)p[1];f e=prim(p,x,y,z);
   if(op==0){f t=cl((d-e)/(2*p[3])+.5f,0,1);t=t*t*(3-2*t);for(int j=0;j<3;j++)c[j]+=(p[4+j]-c[j])*t;if(t>.5f){mt=p[8];fl[0]=p[30];fl[1]=p[31];fl[2]=p[32];}
    f k=p[2],h=fmaxf(k-fabsf(d-e),0)/k;d=fminf(d,e)-h*h*k*.25f;}
   else if(op==1){f k=p[2];e=-e;f h=fmaxf(k-fabsf(d-e),0)/k;d=fmaxf(d,e)+h*h*k*.25f;}
   else{f t=cl(.5f-e/(2*p[3]),0,1);t=t*t*(3-2*t)*p[2];for(int j=0;j<3;j++)c[j]+=(p[4+j]-c[j])*t;if(p[8]>=0&&t>.5f)mt=p[8];}}
  C[a*3]=c[0];C[a*3+1]=c[1];C[a*3+2]=c[2];M[a]=mt;F[a*3]=fl[0];F[a*3+1]=fl[1];F[a*3+2]=fl[2];}}
void weights(const f*P,int n,const f*X,int m,int nb,f soft,f*W){
 #pragma omp parallel for
 for(int a=0;a<m;a++){f best=1e3;f D[64];for(int i=0;i<n;i++){const f*p=P+i*S;if((int)p[1]!=0){D[i%64]=0;continue;}f e=prim(p,X[a*3],X[a*3+1],X[a*3+2]);best=fminf(best,e);}
  for(int i=0;i<n;i++){const f*p=P+i*S;if((int)p[1]!=0)continue;f e=prim(p,X[a*3],X[a*3+1],X[a*3+2]);f w=expf(-(e-best)/soft);if(w>W[a*nb+(int)p[7]])W[a*nb+(int)p[7]]=w;}}}
static inline unsigned hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static f vn(f x,f y,f z){int X=floorf(x),Y=floorf(y),Z=floorf(z);f a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);f r=0;for(int i=0;i<8;i++){int p=i&1,q=i>>1&1,s=i>>2;r+=(p?a:1-a)*(q?b:1-b)*(s?c:1-c)*(hs(X+p,Y+q,Z+s)&65535)/65535.f;}return r;}
// serat: derau 3D dirata-rata sepanjang arah bulu -> [-1,1]
void fur(const f*X,const f*F,int m,f fr,f len,f*o){
 #pragma omp parallel for
 for(int a=0;a<m;a++){f s=0;for(int i=-6;i<=6;i++){f t=i*len/6;s+=vn((X[a*3]+F[a*3]*t+9)*fr,(X[a*3+1]+F[a*3+1]*t+9)*fr,(X[a*3+2]+F[a*3+2]*t+9)*fr);}o[a]=(s/13-.5f)*6;}}
void noise(const f*X,int m,f fr,f*o){
 #pragma omp parallel for
 for(int a=0;a<m;a++)o[a]=vn((X[a*3]+9)*fr,(X[a*3+1]+9)*fr,(X[a*3+2]+9)*fr)*2-1;}
void cell(const f*X,int m,f fr,f*o,f*id){
 #pragma omp parallel for
 for(int a=0;a<m;a++){f x=(X[a*3]+9)*fr,y=(X[a*3+1]+9)*fr,z=(X[a*3+2]+9)*fr;int A=floorf(x),B=floorf(y),C=floorf(z);f d1=9,d2=9;unsigned I=0;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){unsigned h=hs(A+i,B+j,C+k);f u=A+i+.15f+.7f*(h&1023)/1023.f-x,v=B+j+.15f+.7f*(h>>10&1023)/1023.f-y,w=C+k+.15f+.7f*(h>>20&1023)/1023.f-z;f d=sqrtf(u*u+v*v+w*w);if(d<d1){d2=d1;d1=d;I=h;}else if(d<d2)d2=d;}o[a]=d2-d1;id[a]=(I>>8&255)/255.f;}}
