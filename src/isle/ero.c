// droplet erosion, thermal slides, and cheapest roads on a height grid
#include <math.h>
#include <stdlib.h>
#include <string.h>
static unsigned s=12345;static float rnd(){s=s*1664525u+1013904223u;return (s>>8)/16777216.f;}
void droplets(float*h,const float*hard,int n,int count,float cell){
 for(int d=0;d<count;d++){float x=1+rnd()*(n-3),y=1+rnd()*(n-3),dx=0,dy=0,v=1,w=1,sed=0;
  for(int k=0;k<70;k++){int i=x,j=y;float u=x-i,t=y-j;int o=j*n+i;float a=h[o],b=h[o+1],c=h[o+n],e=h[o+n+1];
   float gx=((b-a)*(1-t)+(e-c)*t),gy=((c-a)*(1-u)+(e-b)*u),z=a*(1-u)*(1-t)+b*u*(1-t)+c*(1-u)*t+e*u*t;if(z<-2)break;
   dx=dx*.12f-gx*.88f;dy=dy*.12f-gy*.88f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;float X=x+dx,Y=y+dy;if(X<1||Y<1||X>=n-2||Y>=n-2)break;
   int I=X,J=Y;float U=X-I,T=Y-J;int O=J*n+I;float z2=h[O]*(1-U)*(1-T)+h[O+1]*U*(1-T)+h[O+n]*(1-U)*T+h[O+n+1]*U*T,dz=z2-z;
   float cap=fmaxf(-dz/cell,.012f)*v*w*4.2f;
   if(sed>cap||dz>0){float q=dz>0?fminf(dz,sed):(sed-cap)*.22f;sed-=q;h[o]+=q*(1-u)*(1-t);h[o+1]+=q*u*(1-t);h[o+n]+=q*(1-u)*t;h[o+n+1]+=q*u*t;}
   else{float q=fminf((cap-sed)*.24f*hard[o],-dz);sed+=q;for(int m=-1;m<=2;m++)for(int p=-1;p<=2;p++){float D=(p-u)*(p-u)+(m-t)*(m-t);float W=fmaxf(0,1-sqrtf(D)/2.f)/3.6f;int Q=o+m*n+p;if(Q>=0&&Q<n*n)h[Q]-=q*W;}}
   v=sqrtf(fmaxf(0,v*v-dz*.35f));w*=.985f;x=X;y=Y;}}}
void thermal(float*h,const float*lim,int n,int it){float*t=malloc(n*n*4);for(int k=0;k<it;k++){memcpy(t,h,n*n*4);for(int j=1;j<n-1;j++)for(int i=1;i<n-1;i++){int o=j*n+i;int N[4]={o+1,o-1,o+n,o-n};for(int m=0;m<4;m++){float d=t[o]-t[N[m]];if(d>lim[o]){float q=(d-lim[o])*.12f;h[o]-=q;h[N[m]]+=q;}}}}free(t);}
// Dijkstra with 16 directions; the price grows fast with the grade
typedef struct{float c;int o;}Q;static Q*hp;static int hn;
static void push(float c,int o){int i=hn++;while(i){int p=(i-1)/2;if(hp[p].c<=c)break;hp[i]=hp[p];i=p;}hp[i].c=c;hp[i].o=o;}
static Q pop(){Q r=hp[0],l=hp[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].c<hp[c].c)c++;if(hp[c].c>=l.c)break;hp[i]=hp[c];i=c;}hp[i]=l;return r;}
int road(const float*h,const float*pr,int n,int a,int b,float grade,float cell,int down,int*out){float*C=malloc(n*n*4);int*P=malloc(n*n*4);for(int i=0;i<n*n;i++){C[i]=1e30f;P[i]=-1;}hp=malloc(sizeof(Q)*n*n*8);hn=0;C[a]=0;push(0,a);
 static const int DX[16]={1,1,0,-1,-1,-1,0,1,2,1,-1,-2,-2,-1,1,2},DY[16]={0,1,1,1,0,-1,-1,-1,1,2,2,1,-1,-2,-2,-1};
 while(hn){Q q=pop();if(q.c>C[q.o])continue;if(q.o==b)break;int x=q.o%n,y=q.o/n;for(int k=0;k<16;k++){int X=x+DX[k],Y=y+DY[k];if(X<2||Y<2||X>=n-2||Y>=n-2)continue;int o=Y*n+X;float L=sqrtf(DX[k]*DX[k]+DY[k]*DY[k])*cell,dz=h[o]-h[q.o],g=fabsf(dz)/L,c;
   if(down)c=L*(pr[o]+(dz>0?dz*60:0));else{float e=g/grade;c=L*(pr[o]+e*e*2.f+(e>1?(e-1)*30:0));}
   c+=q.c;if(c<C[o]){C[o]=c;P[o]=q.o;push(c,o);}}}
 int m=0;for(int o=b;o>=0&&m<n*20;o=P[o])out[m++]=o;free(C);free(P);free(hp);return m;}
