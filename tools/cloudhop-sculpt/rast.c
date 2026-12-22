#include <math.h>
#include <string.h>
// rasterkan segitiga UV: posisi, normal, jenis
void rast(const float*UV,const float*P,const float*N,const int*K,const int*T,int nt,int S,float*oP,float*oN,int*oK){
 for(int t=0;t<nt;t++){const int*v=T+t*3;float x[3],y[3];for(int i=0;i<3;i++){x[i]=UV[v[i]*2]*S-.5f;y[i]=UV[v[i]*2+1]*S-.5f;}
  float D=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(fabsf(D)<1e-9f)continue;
  int x0=floorf(fminf(x[0],fminf(x[1],x[2]))-1),x1=ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))+1),y0=floorf(fminf(y[0],fminf(y[1],y[2]))-1),y1=ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))+1);
  for(int j=y0<0?0:y0;j<=y1&&j<S;j++)for(int i=x0<0?0:x0;i<=x1&&i<S;i++){float b=((i-x[0])*(y[2]-y[0])-(x[2]-x[0])*(j-y[0]))/D,c=((x[1]-x[0])*(j-y[0])-(i-x[0])*(y[1]-y[0]))/D,a=1-b-c;float mn=fminf(a,fminf(b,c));if(mn<-.02f)continue;int q=j*S+i;if(oK[q]&&mn<0)continue;oK[q]=K[v[0]]+1;for(int k=0;k<3;k++){oP[q*3+k]=a*P[v[0]*3+k]+b*P[v[1]*3+k]+c*P[v[2]*3+k];oN[q*3+k]=a*N[v[0]*3+k]+b*N[v[1]*3+k]+c*N[v[2]*3+k];}}}}
