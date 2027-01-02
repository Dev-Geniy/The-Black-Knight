// clay for the enemies: signed distances, materials, baking. gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC
#include <math.h>
#include <string.h>
#include <stdlib.h>
typedef struct{float x,y,z;}v3;
static inline v3 V(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline v3 sub(v3 a,v3 b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v3 mul(v3 a,float s){return V(a.x*s,a.y*s,a.z*s);}
static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline v3 cross(v3 a,v3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(v3 a){return sqrtf(dot(a,a));}
static inline v3 nrm(v3 a){float l=len(a);return mul(a,1.f/(l>1e-9f?l:1e-9f));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sst(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline v3 mix3(v3 a,v3 b,float t){return V(mixf(a.x,b.x,t),mixf(a.y,b.y,t),mixf(a.z,b.z,t));}
static inline unsigned hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*0u+z*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline float hf(int x,int y,int z){return (hs(x,y,z)&0xffffff)/16777216.f;}
static float vn(v3 p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);c=c*c*c*(c*(c*6-15)+10);
 #define N(i,j,k) hf(x+i,y+j,z+k)
 float r=mixf(mixf(mixf(N(0,0,0),N(1,0,0),a),mixf(N(0,1,0),N(1,1,0),a),b),mixf(mixf(N(0,0,1),N(1,0,1),a),mixf(N(0,1,1),N(1,1,1),a),b),c);return r*2-1;}
static float fbm(v3 p,int o){float s=0,a=.5f;for(int i=0;i<o;i++){s+=a*vn(p);p=V(p.y*2.03f+3.1f,p.z*2.01f+7.7f,p.x*1.99f+1.3f);a*=.5f;}return s;}
// distance to the first and the second cell point
static void wor(v3 p,float*f1,float*f2,float*id){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=9,b=9,h=0;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){int X=x+i,Y=y+j,Z=z+k;v3 q=V(X+hf(X,Y,Z)-p.x,Y+hf(X+57,Y+13,Z)-p.y,Z+hf(X,Y+91,Z+37)-p.z);float d=dot(q,q);if(d<a){b=a;a=d;h=hf(X+7,Y+3,Z+11);}else if(d<b)b=d;}*f1=sqrtf(a);*f2=sqrtf(b);*id=h;}
typedef struct{float M[12];float p[6];float e[6];float col[3];float k;float ya,yb;int type,mat,layer,op,b0,b1;}Prim; // 12+6+3+1+2 floats, 6 ints
typedef struct{float x,y,z,r,cr,cg,cb,s,rough,noise;}Paint;
static Prim*P;static int NP;static float BC[4096][4];static Paint*Q;static int NQ;static int NL;static float SEED;
#define MAXL 64
static inline float smin(float a,float b,float k);
static inline float smin(float a,float b,float k){if(k<1e-5f)return fminf(a,b);float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static const float*GD=0;static int GX,GY,GZ;static float GH=1;void block(const float*d,int x,int y,int z,float h){GD=d;GX=x;GY=y;GZ=z;GH=h;}
// a leg: at each height how far it goes outward, inward, ahead and back (mercs.py)
static const float*LG=0;static int LGN=0;static float LY0=0,LDY=1;void legs(const float*o,int n,float y0,float dy){LG=o;LGN=n;LY0=y0;LDY=dy;}
static float prim(const Prim*q,v3 w){const float*M=q->M,*a=q->p;v3 p=V(M[0]*w.x+M[1]*w.y+M[2]*w.z+M[3],M[4]*w.x+M[5]*w.y+M[6]*w.z+M[7],M[8]*w.x+M[9]*w.y+M[10]*w.z+M[11]);
 switch(q->type){
 case 0:{float sx=a[3],sz=a[4],mn=sx<sz?sx:sz;if(mn>1)mn=1;p.x/=sx;p.z/=sz;float h=a[0],r1=a[1],r2=a[2],b=(r1-r2)/h,A=sqrtf(fmaxf(0,1-b*b)),qx=sqrtf(p.x*p.x+p.z*p.z),qy=p.y,k=-b*qx+A*qy;float d=k<0?sqrtf(qx*qx+qy*qy)-r1:k>A*h?sqrtf(qx*qx+(qy-h)*(qy-h))-r2:qx*A+qy*b-r1;return d*mn;}
 case 1:{v3 u=V(p.x/a[0],p.y/a[1],p.z/a[2]),v=V(u.x/a[0],u.y/a[1],u.z/a[2]);float k0=len(u),k1=len(v);if(k1<1e-6f)return -fminf(a[0],fminf(a[1],a[2]));float d=k0*(k0-1)/k1;return d;}
 case 2:{float r=a[3];float tx=1+a[4]*p.y,x=fabsf(p.x)/tx-(a[0]-r),y=fabsf(p.y)-(a[1]-r),z=fabsf(p.z+a[5]*p.x*p.x)-(a[2]-r);v3 m=V(fmaxf(x,0),fmaxf(y,0),fmaxf(z,0));return len(m)+fminf(fmaxf(x,fmaxf(y,z)),0)-r;}
 case 3:{float l=sqrtf(p.x*p.x/(a[2]*a[2])+p.z*p.z)-a[0];return sqrtf(l*l+p.y*p.y/(a[3]*a[3]))-a[1];}
 case 4:case 5:{ // capped cone (4), open shell of it (5): half height, bottom r, top r, rounding or thickness, squash z
  float sz=a[4];p.z/=sz;float mn=sz<1?sz:1;float h=a[0],r1=a[1],r2=a[2],qx=sqrtf(p.x*p.x+p.z*p.z),qy=p.y;if(q->type==5){float t=cl((qy+h)/(2*h),0,1),e=(qx-mixf(r1,r2,t))*(2*h/sqrtf(4*h*h+(r1-r2)*(r1-r2))),y=fabsf(qy)-h;e=fabsf(e)-a[3];float u=fmaxf(e,0),v=fmaxf(y,0);return (sqrtf(u*u+v*v)+fminf(fmaxf(e,y),0))*mn;}
  float ca=qx-fminf(qx,qy<0?r1:r2),cb=fabsf(qy)-h,kx=r2-r1,ky=2*h,t=cl(((r2-qx)*kx+(h-qy)*ky)/(kx*kx+ky*ky),0,1),dx=qx-r2+kx*t,dy=qy-h+ky*t,s=(dx<0&&cb<0)?-1:1;return (s*sqrtf(fminf(ca*ca+cb*cb,dx*dx+dy*dy))-a[3])*mn;}
 case 7:{ // shell of an ellipsoid cut below: radii, thickness, cut height
  v3 u=V(p.x/a[0],p.y/a[1],p.z/a[2]),v=V(u.x/a[0],u.y/a[1],u.z/a[2]);float k0=len(u),k1=len(v);float d=fabsf(k0*(k0-1)/fmaxf(k1,1e-6f))-a[3];return fmaxf(d,a[4]-p.y);}
 case 9:{ // a forged plate: part of a cone wall round the local y, facing z: half height, r below, r above, thickness, squash, half angle; e: beak below, keel, flare, bead, peak above, keel width
  const float*e=q->e;float sz=a[4],mn=sz<1?sz:1;p.z/=sz;float th=atan2f(p.x,p.z),at=fabsf(th),rr=sqrtf(p.x*p.x+p.z*p.z),u=cl(at/a[5],0,1),v=cl((p.y+a[0])/(2*a[0]),-.5f,1.4f),q1=(1-v)*(1-v),R=mixf(a[1],a[2],v)+(v<1?e[2]*q1:0)+e[1]*expf(-(th/e[5])*(th/e[5])),w=powf(1-u,1.25f),yb=-a[0]-e[0]*w,yt=a[0]+e[4]*w,er=rr-R,ey=fmaxf(yb-p.y,p.y-yt),ea=a[5]>3.1f?-1:(at-a[5])*fmaxf(rr,.01f),g=fmaxf(ey,ea),b=fabsf(er)-a[3],m0=fmaxf(b,0),m1=fmaxf(g,0),d=sqrtf(m0*m0+m1*m1)+fminf(fmaxf(b,g),0)-.0012f;
  if(e[3]>0){float gg=g+e[3]*.4f;d=smin(d,sqrtf(er*er+gg*gg)-e[3],.004f);}return d*.74f*mn;}
 case 10:{ // a forged spike: four flat sides that meet in sharp edges: length, half widths at both ends, share of it along x and z
  float h=a[0],t=cl(p.y/h,-.1f,1.1f),n=1/sqrtf(1/(a[3]*a[3])+1/(a[4]*a[4])),s=(a[1]-a[2])/h*n,x=fabsf(p.x)/a[3],z=fabsf(p.z)/a[4],r=mixf(a[1],a[2],t),d=(x+z-r)*n,ex=fmaxf(x-r,z-r)*fminf(a[3],a[4])*.9f;d=fmaxf(d,ex)/sqrtf(1+s*s);float y=fmaxf(-p.y,p.y-h)-.0014f,u=fmaxf(d,0),v=fmaxf(y,0);return sqrtf(u*u+v*v)+fminf(fmaxf(d,y),0)-.0004f;}
 case 12:{ // a piece of the leg: half height, its middle, the side, how much thicker
  float y=cl(p.y,-a[0],a[0]),t=cl((y+a[1]-LY0)/LDY,0,LGN-1.001f);int i=(int)t;t-=i;const float*A=LG+i*4,*B=A+4;float S[4];for(int j=0;j<4;j++)S[j]=A[j]+(B[j]-A[j])*t;
  float X=a[2]*p.x+.09f-(S[0]+S[1])*.5f,Z=p.z-(S[2]+S[3])*.5f,rx=(S[0]-S[1])*.5f,rz=(S[2]-S[3])*.5f,ux=X/rx,uz=Z/rz,k0=sqrtf(ux*ux+uz*uz),k1=sqrtf(ux*ux/(rx*rx)+uz*uz/(rz*rz)),d=k1<1e-5f?-fminf(rx,rz):k0*(k0-1)/k1;
  d=d*.98f-a[3];float e=fabsf(p.y)-a[0];return d>0&&e>0?sqrtf(d*d+e*e):fmaxf(d,e);}
 case 11:{ // a block of distances measured beforehand (heads.py): half sizes of the block
  v3 c=V(cl(p.x,-a[0],a[0]),cl(p.y,-a[1],a[1]),cl(p.z,-a[2],a[2]));float o=len(sub(p,c)),u=(c.x+a[0])/GH,v=(c.y+a[1])/GH,w=(c.z+a[2])/GH;int i=u,j=v,k=w;if(i>GX-2)i=GX-2;if(j>GY-2)j=GY-2;if(k>GZ-2)k=GZ-2;u-=i;v-=j;w-=k;
  #define GV_(I,J,K) GD[((I)*GY+(J))*GZ+(K)]
  return o+mixf(mixf(mixf(GV_(i,j,k),GV_(i+1,j,k),u),mixf(GV_(i,j+1,k),GV_(i+1,j+1,k),u),v),mixf(mixf(GV_(i,j,k+1),GV_(i+1,j,k+1),u),mixf(GV_(i,j+1,k+1),GV_(i+1,j+1,k+1),u),v),w);}
 case 8:return p.y-a[0]*(vn(V(w.x*a[1]+SEED,w.y*a[1]*.35f,w.z*a[1]))+.6f*vn(V(w.x*a[1]*2.7f,w.y*a[1],w.z*a[1]*2.7f+SEED))); // ragged half space
 }return 9;}
// ---- raised ornament: threads that lie on the surface, kept in a hash of small cells
typedef struct{float a[3],b[3],ra,rb;}Seg;static Seg*OS;static int ON;static int OH[1<<16];static int*ONX;static int*OI;static int OC;
#define CS .02f
static inline unsigned okey(int x,int y,int z){return hs(x,y,z)&65535;}
void orn(Seg*s,int n){OS=s;ON=n;OC=0;for(int i=0;i<65536;i++)OH[i]=-1;free(ONX);free(OI);ONX=OI=0;if(!n)return;int cap=n*40;ONX=malloc(cap*4);OI=malloc(cap*4);
 for(int i=0;i<n;i++){int lo[3],hi[3];float rr=fmaxf(s[i].ra,s[i].rb)*2.6f+.002f;for(int k=0;k<3;k++){lo[k]=floorf((fminf(s[i].a[k],s[i].b[k])-rr)/CS);hi[k]=floorf((fmaxf(s[i].a[k],s[i].b[k])+rr)/CS);}
  for(int x=lo[0];x<=hi[0];x++)for(int y=lo[1];y<=hi[1];y++)for(int z=lo[2];z<=hi[2];z++){if(OC>=cap){cap*=2;ONX=realloc(ONX,cap*4);OI=realloc(OI,cap*4);}unsigned h=okey(x,y,z);OI[OC]=i;ONX[OC]=OH[h];OH[h]=OC++;}}}
// how high the ornament stands here, in shares of its half width; w: that half width
static float ornh(v3 p,float*w){float best=0;*w=0;if(!ON)return 0;for(int c=OH[okey(floorf(p.x/CS),floorf(p.y/CS),floorf(p.z/CS))];c>=0;c=ONX[c]){Seg*s=OS+OI[c];v3 a=V(s->a[0],s->a[1],s->a[2]),d=sub(V(s->b[0],s->b[1],s->b[2]),a),e=sub(p,a);float t=cl(dot(e,d)/fmaxf(dot(d,d),1e-12f),0,1),r=mixf(s->ra,s->rb,t),l=len(sub(e,mul(d,t)))/r;if(l<2){float h=l<1?1-.42f*l*l:.58f*sst(2,1,l);h*=r;if(h>best){best=h;*w=r;}}}return best;}
// the king is made of finer stuff than the others: KG switches his own steel on; GE is the step of the fine normals, NE of the soft ones
static int KG=0;static float GE=.0011f,NE=.006f;void king(int k,float ge,float ne){KG=k;GE=ge;NE=ne;}
// a thread with a flat back, steep flanks and a thin groove cut along both sides
static float ornk(v3 p,float*w,float*on){float best=0,gr=0;*w=0;*on=0;if(!ON)return 0;for(int c=OH[okey(floorf(p.x/CS),floorf(p.y/CS),floorf(p.z/CS))];c>=0;c=ONX[c]){Seg*s=OS+OI[c];v3 a=V(s->a[0],s->a[1],s->a[2]),d=sub(V(s->b[0],s->b[1],s->b[2]),a),e=sub(p,a);float t=cl(dot(e,d)/fmaxf(dot(d,d),1e-12f),0,1),r=mixf(s->ra,s->rb,t),l=len(sub(e,mul(d,t)))/r;if(l<2.1f){float h=l<1?1-.4f*l*l*l:.6f*sst(1.35f,1,l),g=sst(1.05f,1.4f,l)*sst(2.05f,1.6f,l);if(h*r>best){best=h*r;*w=r;*on=h;}if(g*r>gr)gr=g*r;}}return best>gr*.3f?best*.82f:-gr*.2f;}
static float kdisp(int mat,v3 p,int fine){float d=0,a,b,c;switch(mat){
 case 19:case 3:if(fine){d+=ornk(p,&a,&c);wor(mul(p,24),&a,&b,&c);d+=.00042f*(a-.5f);d+=.00009f*fbm(mul(p,380),2);wor(mul(p,300),&a,&b,&c);d-=.00045f*sst(.34f,.1f,a)*sst(.16f,.42f,fbm(add(mul(p,13),V(2,8,SEED)),3));
   float s1=fabsf(vn(V(p.x*9+p.y*37,p.y*5-p.x*3,p.z*40))),s2=fabsf(vn(V(p.x*34,p.y*8-p.x*19,p.z*7+3)));d-=.00042f*sst(.010f,0,s1)*sst(.05f,.3f,vn(add(mul(p,10),V(1,4,SEED))));d-=.00036f*sst(.009f,0,s2)*sst(.05f,.3f,vn(add(mul(p,9),V(7,SEED,2))));}break;
 case 21:if(fine){d+=ornk(p,&a,&c);d+=.00006f*vn(V(p.x*700,p.y*30,p.z*500));d-=.00035f*sst(.012f,0,fabsf(vn(V(p.x*60,p.y*30+p.x*40,p.z*30))))*sst(0,.3f,vn(mul(p,21)));}break;
 case 18:{if(fine){float X0=(p.x+p.z*.7f)*92.f,row=p.y*108.f,Y=row-floorf(row)-.5f;int o=((int)floorf(row))&1;float X=X0+o*.5f;X=X-floorf(X)-.5f;float rr=sqrtf(X*X+Y*Y*.72f),X2=X0+(1-o)*.5f,Y2=Y>0?Y-1:Y+1;X2=X2-floorf(X2)-.5f;float r2=sqrtf(X2*X2+Y2*Y2*.72f);d+=.0021f*fmaxf(sst(.13f,.02f,fabsf(rr-.38f))*(.72f+.28f*sst(-.3f,.3f,X)),sst(.13f,.02f,fabsf(r2-.38f))*(.72f+.28f*sst(.3f,-.3f,X2)));}d+=.003f*vn(V(p.x*16,p.y*7,p.z*16));}break;
 case 2:if(KG==2){/* hers: finer hide, scuffs that run along, small creases */d=.0008f*fbm(mul(p,13),2);if(fine){wor(mul(p,330),&a,&b,&c);d+=.00026f*(b-a);wor(mul(p,120),&a,&b,&c);d+=.00016f*(b-a);d-=.00028f*sst(.05f,0,fabsf(vn(V(p.x*70,p.y*150+p.x*40,p.z*70))))*sst(-.05f,.3f,vn(mul(p,23)));d-=.00035f*sst(.02f,0,fabsf(vn(V(p.x*24+p.y*60,p.y*13-p.x*30,p.z*52))))*sst(.05f,.3f,vn(add(mul(p,12),V(3,SEED,1))));}break;}d=.0012f*fbm(mul(p,11),2);if(fine){wor(mul(p,190),&a,&b,&c);d+=.00042f*(b-a);d-=.0008f*sst(.02f,0,fabsf(fbm(mul(p,17),3)));}break;
 }return d;}
// large folds live in the mesh, fine relief only in the maps
static float disp(int mat,v3 p,int fine){if(KG&&(mat==19||mat==3||mat==21||mat==18||mat==2))return kdisp(mat,p,fine);float d=0,a,b,c;if(mat==25){d=.0012f*fbm(mul(p,9),2);if(fine)d+=.0004f*fbm(mul(p,40),2);return d;}if(mat==26){d=.0035f*vn(V(p.x*13+SEED,p.y*3.2f,p.z*13))+.0018f*vn(V(p.x*27,p.y*7,p.z*27+SEED));if(fine)d+=.0003f*(sinf(p.y*820)*.5f+sinf((p.x+p.z)*820)*.5f)+.0006f*fbm(mul(p,90),2);return d;}switch(mat){
 case 0:d=.004f*fbm(mul(p,9),2);if(fine){d+=.0034f*fbm(mul(p,26),4);float wr=fabsf(vn(V(p.x*30,p.y*75,p.z*30)));d-=.0013f*sst(.22f,0,wr)*sst(-.1f,.3f,vn(mul(p,9)));float v=fabsf(fbm(add(mul(p,8),V(4,9,2)),3));d+=.0024f*sst(.035f,0,v);wor(mul(p,95),&a,&b,&c);d-=.00045f*sst(.2f,0,b-a);d+=.0008f*vn(mul(p,210));}break;
 case 1:d=.012f*vn(V(p.x*13+SEED,p.y*3.2f,p.z*13))+.006f*vn(V(p.x*27,p.y*7,p.z*27+SEED));if(fine){d+=.004f*vn(V(p.x*48,p.y*20,p.z*48));d+=.0004f*(sinf(p.y*820)*.5f+sinf((p.x+p.z)*820)*.5f)+.0016f*fbm(mul(p,90),2);}break;
 // 28: smooth living skin, 29: long combed hair: the strands run down, over the crown they run from the parting to the sides
 case 28:if(fine){wor(mul(p,820),&a,&b,&c);d-=.00005f*sst(.3f,.05f,a);d+=.00012f*fbm(mul(p,60),3);}break;
 case 29:{float X=p.x-.012f,Z=p.z+.018f,q=1/sqrtf(X*X+Z*Z+1e-5f);X*=q;Z*=q;d=.0005f*vn(V(X*6,p.y*.7f,Z*6));if(fine)d+=.0005f*vn(V(X*22,p.y*.9f,Z*22))+.0003f*vn(V(X*58,p.y*1.2f,Z*58));}break;
 // 27: the twill of the ninjas: long folds, a fine slanting thread
 case 30:/* the ninja's cloth: smooth, a fine twill, small soft creases */d=.0011f*vn(V(p.x*13+SEED,p.y*4.f,p.z*13))+.0006f*vn(V(p.x*29,p.y*9,p.z*29+SEED));if(fine){float u=(p.x+p.z)*1150.f,w=p.y*1150.f;d+=.00012f*sinf(u+w)+.00035f*fbm(mul(p,46),3)+.00055f*vn(V(p.x*70+p.y*40,p.y*22,p.z*70));}break;
 case 31:/* woven muscle: ribs that run round the limb, grouped in bundles */d=.0007f*vn(V(p.x*21+SEED,p.y*6.f,p.z*21));if(fine){float q=p.y*170.f+.35f*vn(mul(p,22)),t=q-floorf(q)-.5f,g=fabsf(vn(V(p.x*30,p.y*2.2f,p.z*30)));d+=.00085f*(sst(.5f,.18f,fabsf(t))-.6f);d-=.0010f*sst(.07f,.0f,g);float u=(p.x+p.z)*1500.f;d+=.00007f*sinf(u);}break;
 case 32:if(fine){float q=p.y*150.f+(p.x+p.z)*40.f;d+=.00010f*sinf(q*6.f)+.00025f*fbm(mul(p,60),2);}break;
 case 27:d=.0042f*vn(V(p.x*13+SEED,p.y*4.f,p.z*13))+.002f*vn(V(p.x*29,p.y*9,p.z*29+SEED));if(fine){float u=(p.x+p.z)*1150.f,w=p.y*1150.f;d+=.00016f*sinf(u+w)+.0009f*fbm(mul(p,46),3)+.00025f*vn(mul(p,300));d-=.0009f*sst(.03f,0,fabsf(vn(V(p.x*26,p.y*50+p.x*30,p.z*26))));}break;
 case 33:{/* the smith's shirt: heavy linen, soft long folds that fork, a plain weave */v3 q=V(p.x*10.f+SEED,p.y*3.1f,p.z*10.f);float w=.55f*vn(mul(p,5.5f)),f1=1-fabsf(vn(V(q.x+w,q.y+w*.6f,q.z-w))),f2=1-fabsf(vn(V(p.x*19+p.y*5+w,p.y*6.5f,p.z*19-w)));d=.0078f*(f1*f1*f1-.35f)+.0040f*(f2*f2*f2-.35f);if(fine){float f3=1-fabsf(vn(V(p.x*38+p.y*13,p.y*15,p.z*38)));d+=.0021f*(f3*f3*f3-.3f);{float f4=1-fabsf(vn(V(p.x*64-p.y*22,p.y*30,p.z*64)));d+=.0009f*(f4*f4*f4-.3f);}}if(d<-.0019f)d=-.0019f;if(fine){d+=.00011f*(sinf(p.y*1900)*.5f+sinf((p.x+p.z)*1900)*.5f)+.0004f*fbm(mul(p,90),2);}break;}
 case 34:/* the apron: thick hide, stiff broad bends, worn smooth, scratched */d=.0030f*vn(V(p.x*7+2,p.y*2.6f,p.z*7))+.0010f*fbm(mul(p,14),2);if(fine){wor(mul(p,150),&a,&b,&c);d+=.00022f*(b-a);d-=.0004f*sst(.022f,0,fabsf(vn(V(p.x*30+p.y*44,p.y*15-p.x*36,p.z*30+5))))*sst(.05f,.35f,vn(mul(p,11)));d+=.0007f*fbm(mul(p,34),3);}break;
 case 35:/* boots: thick leather that has bent a thousand times */d=.0012f*fbm(mul(p,12),2);if(p.y>.07f&&p.y<.19f){float e=sst(.07f,.10f,p.y)*sst(.19f,.15f,p.y),r=vn(V(p.x*9,p.y*62+4*vn(mul(p,11)),p.z*9));d+=.0026f*e*r;}if(fine){wor(mul(p,120),&a,&b,&c);d+=.00030f*(b-a);d-=.0007f*sst(.03f,0,fabsf(vn(V(p.x*30,p.y*44+p.x*20,p.z*30))))*sst(-.05f,.3f,vn(mul(p,12)));}break;
 case 2:d=.0014f*fbm(mul(p,11),2);if(fine){wor(mul(p,70),&a,&b,&c);d+=.0012f*(b-a);d-=.0018f*sst(.03f,0,fabsf(fbm(mul(p,17),3)));}break;
 case 3:if(fine){wor(mul(p,17),&a,&b,&c);d+=.0032f*(a-.5f);d+=.0008f*fbm(mul(p,95),3);float s=fabsf(vn(V(p.x*7+p.y*60,p.y*4,p.z*60)));d-=.001f*sst(.05f,0,s);}break;
 case 4:if(fine){d+=.002f*fbm(V(p.x*40,p.y*22,p.z*40),3);d-=.0024f*sst(.022f,0,fabsf(fbm(add(mul(p,12),V(1,5,2)),3)));wor(mul(p,85),&a,&b,&c);d-=.0014f*sst(.32f,.1f,a);}break;
 case 5:d=.006f*fbm(mul(p,21),2);if(fine){d+=.005f*fbm(V(p.x*50,p.y*22,p.z*50),3);}break;
 case 6:d=.014f*vn(V(p.x*15,p.y*2.6f,p.z*15))+.008f*vn(V(p.x*30,p.y*5,p.z*30));if(fine){float r=fabsf(vn(V(p.x*46,p.y*7,p.z*46)));d-=.007f*sst(.3f,0,r);d+=.002f*fbm(mul(p,80),2);}break;
 case 7:if(fine){wor(mul(p,21),&a,&b,&c);d+=.0009f*(a-.5f);d+=.0005f*fbm(mul(p,120),2);}break;
 case 8:d=.006f*fbm(mul(p,12),2);if(fine){wor(mul(p,15),&a,&b,&c);d-=.0075f*sst(.13f,0,b-a);wor(mul(p,44),&a,&b,&c);d-=.0028f*sst(.12f,0,b-a);d+=.002f*fbm(mul(p,70),2);}break;
 case 9:d=.02f*vn(mul(p,7))+.008f*vn(mul(p,17));if(fine)d+=.0016f*fbm(mul(p,40),2);break;
 case 11:if(fine){d+=.006f*vn(V(p.x*120,p.y*12,p.z*120))+.003f*vn(V(p.x*220,p.y*22,p.z*220));}break;
 case 12:if(fine){d+=.0012f*sinf(p.y*260+4*vn(mul(p,20)));d+=.0008f*fbm(mul(p,60),2);}break;
 case 13:if(fine){float r=sqrtf(p.x*p.x+p.z*p.z)+.012f*vn(mul(p,14));d+=.002f*sinf(r*330);d-=.004f*sst(.04f,0,fabsf(vn(V(atan2f(p.x,p.z)*4,0,3))));}break;
 case 14:d=.02f*vn(V(p.x*11+SEED,p.y*2.6f,p.z*11))+.009f*vn(V(p.x*24,p.y*5,p.z*24));if(fine)d+=.003f*vn(V(p.x*60,p.y*16,p.z*60));break;
 case 15:d=.004f*fbm(mul(p,10),2);if(fine){wor(V(p.x*30,p.y*24,p.z*30),&a,&b,&c);d+=.0052f*(.5f-a)*1.4f;d-=.002f*sst(.1f,0,b-a);}break;
 // the scales of the dragon: 23 small, for the head, 24 for the body: keeled, lying back over each other
 case 23:d=.0022f*fbm(mul(p,14),2);if(fine){wor(V(p.x*74,p.y*74,p.z*52),&a,&b,&c);d+=.0046f*(.45f-a);d-=.0012f*sst(.12f,0,b-a);float a2,b2;wor(V(p.x*170,p.y*170,p.z*130),&a2,&b2,&c);d+=.0009f*(.5f-a2);}break;
 case 24:d=.004f*fbm(mul(p,9),2);if(fine){wor(V(p.x*47,p.y*47,p.z*33),&a,&b,&c);d+=.0078f*(.45f-a);d-=.002f*sst(.12f,0,b-a);d+=.0012f*vn(V(p.x*160,p.y*160,p.z*40));}break;
 case 17:if(fine){float q=fbm(add(mul(V(p.x*(p.x<0?-1:1),p.y,p.z),4.2f),V(3,1,7)),3),u=q*11.f,l=fabsf(u-floorf(u)-.5f),mk=sst(-.12f,.12f,vn(add(mul(p,6.3f),V(5,2,1))));d-=.0011f*sst(.11f,.02f,l)*mk;d+=.0005f*sst(.26f,.12f,l)*mk;wor(mul(p,24),&a,&b,&c);d+=.0005f*(a-.5f);d+=.00035f*fbm(mul(p,140),2);d-=.0007f*sst(.02f,0,fabsf(vn(V(p.x*9+p.y*50,p.y*5,p.z*55))));}break;
 case 19:if(fine){d+=ornh(p,&c)*.95f;wor(mul(p,17),&a,&b,&c);d+=.0011f*(a-.5f);d+=.00045f*fbm(mul(p,130),2);float pt=fbm(add(mul(p,95),V(2,8,SEED)),3);d-=.0007f*sst(.2f,.42f,pt);d-=.0008f*sst(.018f,0,fabsf(vn(V(p.x*11+p.y*44,p.y*6,p.z*50))));d-=.0007f*sst(.014f,0,fabsf(vn(V(p.x*40,p.y*9-p.x*22,p.z*8+3))));}break;
 case 20:d=.003f*vn(V(p.x*17,p.y*9,p.z*17+SEED))+.0016f*vn(mul(p,38));if(fine){d+=.0005f*vn(V(p.x*300,p.y*90,p.z*300))+.0007f*fbm(mul(p,75),3);wor(mul(p,150),&a,&b,&c);d+=.0012f*(.6f-a)*sst(.05f,.35f,fbm(mul(p,15),3));}break;
 case 22:if(fine){d+=.0004f*fbm(mul(p,70),2);d+=.0005f*vn(V(p.x*150,p.y*26,p.z*150));}break;
    case 21:if(fine){d+=ornh(p,&c)*.95f;d+=.00025f*vn(V(p.x*260,p.y*14,p.z*200));d-=.0006f*sst(.02f,0,fabsf(vn(V(p.x*60,p.y*30+p.x*40,p.z*30))));}break;
 case 18:{if(fine){float row=p.y*95.f,ph=(((int)floorf(row))&1)*.5f,X=(p.x+p.z*.7f)*80.f+ph,Y=row;X=X-floorf(X)-.5f;Y=Y-floorf(Y)-.5f;float rr=sqrtf(X*X+Y*Y*.8f);d+=.0032f*sst(.17f,.04f,fabsf(rr-.34f));}d+=.004f*vn(V(p.x*16,p.y*7,p.z*16));}break;
 case 16:if(fine){d-=.0016f*sst(.05f,0,fabsf(fbm(mul(p,9),3)));d+=.0006f*fbm(mul(p,60),2);}break;
 }return d;}
typedef struct{float d;int mat;v3 col;int layer;}Hit;
static __thread int*ACT=0;static __thread int NACT=0,AB[4096];
static float KX=0;void soft(float k){KX=k;}// 1: a lump is also counted as far as it still melts into the others
static void actAll(){ACT=0;}
// only the lumps near a point, or near a ray
static void actAt(v3 c,float R){NACT=0;for(int i=0;i<NP;i++){float X=c.x-BC[i][0],Y=c.y-BC[i][1],Z=c.z-BC[i][2],r=R+BC[i][3]+KX*P[i].k;if(X*X+Y*Y+Z*Z<r*r)AB[NACT++]=i;}ACT=AB;}
static void actRay(v3 o,v3 d,float R){NACT=0;for(int i=0;i<NP;i++){float X=BC[i][0]-o.x,Y=BC[i][1]-o.y,Z=BC[i][2]-o.z,t=X*d.x+Y*d.y+Z*d.z,r=R+BC[i][3]+KX*P[i].k;if(X*X+Y*Y+Z*Z-t*t<r*r)AB[NACT++]=i;}ACT=AB;}
static float field(v3 p,int fine,Hit*H,float*bw){float L[MAXL],mw[MAXL];int lm[MAXL];for(int i=0;i<NL;i++){L[i]=1e3;mw[i]=1e3;lm[i]=0;}static __thread float D[4096];const int*AC=ACT;const int NN=AC?NACT:NP;
 #define EACH for(int ii=0;ii<NN;ii++){int i=AC?AC[ii]:ii;
 EACH const Prim*q=P+i;float X=p.x-BC[i][0],Y=p.y-BC[i][1],Z=p.z-BC[i][2],lb=X*X+Y*Y+Z*Z,rr=BC[i][3]+.2f,d;if(lb>rr*rr){if(q->op){D[i]=9;continue;}d=sqrtf(lb)-BC[i][3];}else d=prim(q,p);D[i]=d;if(q->op==0){L[q->layer]=smin(L[q->layer],d,q->k);if(d<mw[q->layer]){mw[q->layer]=d;lm[q->layer]=q->mat;}}else{int a=q->layer<0?0:q->layer,b=q->layer<0?NL-1:q->layer;for(int l=a;l<=b;l++)L[l]=-smin(-L[l],d,q->k);}}
 float best=1e3;int bl=0;for(int l=0;l<NL;l++){float d=L[l];if(d<.06f)d-=disp(lm[l],p,fine);if(d<best){best=d;bl=l;}}
 if(H){H->d=best;H->layer=bl;float ws=0;v3 c=V(0,0,0);float W[64]={0};float mn=1e3;EACH if(P[i].op==0&&P[i].layer==bl&&D[i]<mn){mn=D[i];H->mat=P[i].mat;}}
  EACH const Prim*q=P+i;if(q->op||q->layer!=bl)continue;float w=expf(-(D[i]-mn)/(.004f+q->k*.22f));if(w<1e-3f)continue;c=add(c,mul(V(q->col[0],q->col[1],q->col[2]),w));ws+=w;}H->col=mul(c,1/ws);
  if(bw){EACH const Prim*q=P+i;if(q->op||q->layer!=bl)continue;float w=expf(-(D[i]-mn)/(.006f+q->k*.42f));if(w<1e-3f)continue;
    if(q->b1==-2){ // a skirt: hips above, thighs below, by side
      float t=sst(q->ya,q->yb,p.y),s=sst(-.09f,.09f,p.x);W[q->b0]+=w*(1-t);W[15]+=w*t*s;W[12]+=w*t*(1-s);}
    else if(q->type==12){float u=sst(.92f,.80f,p.y),t=sst(q->ya,q->yb,p.y);W[0]+=w*(1-u);W[q->b0]+=w*u*(1-t);W[q->b1]+=w*u*t;}
    else if(q->b1>=0){float t=sst(q->ya,q->yb,p.y);W[q->b0]+=w*(1-t);W[q->b1]+=w*t;}else W[q->b0]+=w;}
   memcpy(bw,W,sizeof W);}}
 return best;}
static Prim*A2;static int N2;static float B2[8192][4];static void bnd(Prim*p,int np,float(*BC)[4]);void env(Prim*p,int n){A2=p;N2=n;if(p)bnd(p,n,B2);}
static __thread int EB[8192],EN=-1;static void envAt(v3 c,float R){EN=0;for(int i=0;i<N2;i++){float X=c.x-B2[i][0],Y=c.y-B2[i][1],Z=c.z-B2[i][2],r=R+B2[i][3];if(!A2[i].op&&X*X+Y*Y+Z*Z<r*r)EB[EN++]=i;}}
static float occ(v3 p){float d=field(p,0,0,0);if(!A2)return d;const int EM=EN<0?N2:EN;for(int j=0;j<EM;j++){int i=EN<0?j:EB[j];float X=p.x-B2[i][0],Y=p.y-B2[i][1],Z=p.z-B2[i][2],lb=X*X+Y*Y+Z*Z,rr=B2[i][3]+.17f;if(lb>rr*rr||A2[i].op)continue;float e=prim(A2+i,p);if(e<d)d=e;}return d;}
void setup(Prim*p,int np,Paint*q,int nq,int nl,float seed){P=p;NP=np;Q=q;NQ=nq;NL=nl;SEED=seed;bnd(p,np,BC);}
static void bnd(Prim*p,int np,float(*BC)[4]){for(int i=0;i<np;i++){const Prim*e=p+i;const float*a=e->p,*M=e->M;v3 c=V(0,0,0);float R=1;switch(e->type){case 10:case 0:c.y=a[0]/2;R=a[0]/2+fmaxf(a[1],a[2])*fmaxf(1,fmaxf(a[3],a[4]));break;case 1:R=fmaxf(a[0],fmaxf(a[1],a[2]));break;case 11:R=sqrtf(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);break;case 12:R=sqrtf(a[0]*a[0]+.0144f)+a[3];break;case 2:R=sqrtf(a[0]*a[0]*(1+fabsf(a[4]*a[1]))*(1+fabsf(a[4]*a[1]))+a[1]*a[1]+a[2]*a[2])+fabsf(a[5])*a[0]*a[0];break;case 3:R=(a[0]+a[1])*fmaxf(1,fmaxf(a[2],a[3]));break;case 4:case 5:{float m=fmaxf(a[1],a[2])*fmaxf(1,a[4]);R=sqrtf(a[0]*a[0]+m*m)+a[3];break;}case 7:R=fmaxf(a[0],fmaxf(a[1],a[2]))+a[3];break;case 9:{float y=a[0]+fmaxf(e->e[0],e->e[4])+.01f,m=(fmaxf(a[1],a[2])*1.1f+fabsf(e->e[2])*1.6f+e->e[1]+a[3]+e->e[3])*fmaxf(1,a[4]);R=sqrtf(y*y+m*m);break;}default:R=1e3;}
  v3 d=sub(c,V(M[3],M[7],M[11]));BC[i][0]=M[0]*d.x+M[4]*d.y+M[8]*d.z;BC[i][1]=M[1]*d.x+M[5]*d.y+M[9]*d.z;BC[i][2]=M[2]*d.x+M[6]*d.y+M[10]*d.z;BC[i][3]=R;}}
int psize(){return sizeof(Prim);}
void grid(float*o,int nx,int ny,int nz,float x0,float y0,float z0,float h){
 // far blocks are skipped by the distance itself
 #pragma omp parallel for schedule(dynamic,2)
 for(int i=0;i<nx;i++)for(int j=0;j<ny;j++){actRay(V(x0+i*h,y0+j*h,z0),V(0,0,1),h*3.f);for(int k=0;k<nz;){float d=field(V(x0+i*h,y0+j*h,z0+k*h),0,0,0);int s=1;float a=fabsf(d);if(a>h*4)s=(int)((a-h*2.5f)*.55f/h);if(s<1)s=1;for(int m=0;m<s&&k<nz;m++,k++)o[(i*ny+j)*nz+k]=d;}actAll();}}
void verts(const float*p,int n,float*bw,int*layer,int*mat){
 #pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<n;i++){actAll();Hit h;field(V(p[i*3],p[i*3+1],p[i*3+2]),0,&h,bw+i*64);layer[i]=h.layer;mat[i]=h.mat;}}
static v3 grad(v3 p,int fine,float e){float a=field(V(p.x+e,p.y-e,p.z-e),fine,0,0),b=field(V(p.x-e,p.y-e,p.z+e),fine,0,0),c=field(V(p.x-e,p.y+e,p.z-e),fine,0,0),d=field(V(p.x+e,p.y+e,p.z+e),fine,0,0);return nrm(V(a-b-c+d,-a-b+c+d,-a+b-c+d));}
void normals(const float*p,int n,float*o){
 #pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<n;i++){actAt(V(p[i*3],p[i*3+1],p[i*3+2]),.1f);v3 g=grad(V(p[i*3],p[i*3+1],p[i*3+2]),0,NE);o[i*3]=g.x;o[i*3+1]=g.y;o[i*3+2]=g.z;actAll();}}
static v3 C(float r,float g,float b){return V(r,g,b);}
// what the surface is made of: colour, roughness, metal, glow
static float FCV=0;
#pragma omp threadprivate(FCV)
static int kpaint(v3 p,v3 n,int mat,v3 c,float ao,float cv,float*ro,float*me,float*em,v3*out){float a,b,id,cav=cl(-cv,0,1),edge=cl(cv,0,1),fe=cl(FCV,0,1),fc=cl(-FCV,0,1),n1=fbm(mul(p,5),3),n2=fbm(add(mul(p,24),V(7,1,3)),3),n3=fbm(mul(p,170),2);v3 o=c;float r=.5f,m=1;
 switch(mat){
 case 19:case 3:{float w,on,h=ornk(p,&w,&on),gv=h<0?sst(0,-.0004f,h):0;on=w>0?sst(.45f,.8f,on):0;float soot=sst(-.05f,.5f,fbm(add(mul(p,8),V(SEED,4,1)),4)+cav*.25f-edge*.25f),dust=cl(cav*.9f+fc*.5f+gv*.9f,0,1);
   o=mul(c,1.25f+.35f*n1+.12f*n2);o=mix3(o,V(c.x*1.05f+.006f,c.y*.97f+.003f,c.z*.86f),sst(0,.5f,n2+n1*.5f)*.6f);o=mix3(o,mul(c,.45f),soot*.55f);o=mix3(o,V(.012f,.0105f,.0095f),dust*.9f);
   o=mix3(o,V(.185f,.195f,.22f),on*(1-.6f*soot));float wear=cl(fe*1.1f+edge*.5f-.2f+.35f*n2,0,1)*(1-gv)*(1-.55f*on);o=mix3(o,V(.44f,.46f,.50f),wear*.75f);
   wor(mul(p,300),&a,&b,&id);float pit=sst(.34f,.1f,a)*sst(.16f,.42f,fbm(add(mul(p,13),V(2,8,SEED)),3));o=mix3(o,V(.05f,.027f,.016f),pit*.7f);
   m=1-.75f*dust-.5f*pit;r=cl(.33f+.10f*n2+.05f*n3+.20f*soot+.35f*dust-.10f*on-.12f*wear+.25f*pit,.16f,1);break;}
 case 21:{float w,on,h=ornk(p,&w,&on);on=w>0?sst(.45f,.8f,on):0;(void)h;o=mul(c,.95f+.12f*n1+.1f*vn(V(p.x*500,p.y*20,p.z*400)));o=mix3(o,mul(c,.25f),cl(cav+fc*.6f,0,1)*.85f);o=mix3(o,V(.78f,.81f,.88f),cl(edge*.6f+fe,0,1)*.85f);float so=sst(.2f,.45f,fbm(add(mul(p,11),V(3,SEED,1)),4));o=mix3(o,V(.06f,.065f,.08f),so*.35f);r=cl(.20f+.07f*n2+.2f*so-.06f*edge+.25f*cav,.1f,1);break;}
 case 18:{o=mul(c,1.3f+.5f*n2+.3f*n1);float k=cl(cav*1.2f+fc,0,1);o=mix3(o,V(.006f,.006f,.007f),k);o=mix3(o,V(.36f,.37f,.41f),cl(edge*.5f+fe*.9f,0,1)*.85f);m=1-.6f*k;r=cl(.36f+.12f*n2+.3f*k,.2f,1);break;}
 case 2:{o=mul(c,1+.3f*n1+.2f*n2);if(KG==2){float dy=sst(-.15f,.4f,fbm(add(mul(p,6),V(SEED,2,5)),3)),sc=sst(.12f,.42f,fbm(V(p.x*55,p.y*20,p.z*55),3));o=mix3(o,V(c.x*1.45f,c.y*1.15f,c.z*.85f),dy*.45f);o=mix3(o,V(c.x*2.1f+.02f,c.y*2.f+.016f,c.z*1.9f+.012f),sc*.28f);}o=mix3(o,mul(o,.3f),cl(cav+fc*.6f,0,1));float dk=c.x<.02f?.25f:1;o=mix3(o,V(c.x*1.8f+.06f*dk,c.y*1.65f+.04f*dk,c.z*1.5f+.024f*dk),cl(edge*.7f+fe*.5f,0,1)*.8f);m=0;r=cl(.62f+.15f*n2-.14f*edge+.15f*cav,.3f,1);break;}
 default:return 0;}
 o=mul(o,mixf(.72f,1,ao));*ro=cl(r,.05f,1);*me=cl(m,0,1);*em=0;*out=V(cl(o.x,0,1),cl(o.y,0,1),cl(o.z,0,1));return 1;}
// a face painted on a flat picture and laid on from the front: the eyes, the lids and lashes, the brows, the lips and the soft shading of the skin are finer than any lump
static const float*DIMG=0;static int DW,DH;static float DX0,DY0,DSX,DSY,DZ0;
void decal(const float*img,int w,int h,float x0,float y0,float sx,float sy,float z0){DIMG=img;DW=w;DH=h;DX0=x0;DY0=y0;DSX=sx;DSY=sy;DZ0=z0;}
static void dec(v3 p,v3 n,v3*o,float*r){if(!DIMG||p.z<DZ0||n.z<.05f)return;float u=(p.x-DX0)/DSX*DW-.5f,v=(1-(p.y-DY0)/DSY)*DH-.5f;if(u<0||v<0||u>=DW-1||v>=DH-1)return;int x=u,y=v;float a=u-x,b=v-y;float c[5]={0,0,0,0,0};
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){float w=(i?a:1-a)*(j?b:1-b);const float*q=DIMG+((y+j)*DW+x+i)*5;for(int k=0;k<5;k++)c[k]+=q[k]*w;}
 float k=c[3]*sst(.05f,.35f,n.z);if(k<=0)return;*o=mix3(*o,V(c[0],c[1],c[2]),k);if(c[4]>0)*r=mixf(*r,c[4],k);}
static void paint(v3 p,v3 n,int mat,v3 c,float ao,float cv,float*ro,float*me,float*em,v3*out){if(KG&&kpaint(p,n,mat,c,ao,cv,ro,me,em,out))return;float a,b,id,r=.8f,m=0,e=0;float n1=fbm(mul(p,6),3),n2=fbm(add(mul(p,24),V(7,1,3)),3),n3=vn(mul(p,150));v3 o=c;float cav=cl(-cv,0,1),edge=cl(cv,0,1);
 switch(mat){
 case 0:{o=mix3(c,mul(V(c.x*1.12f,c.y*.92f,c.z*.8f),1.08f),sst(-.1f,.35f,n1));o=mix3(o,V(c.x*.62f,c.y*.5f,c.z*.62f),sst(.06f,.4f,n2)*.75f);// bruises
   float v=fabsf(fbm(add(mul(p,8),V(4,9,2)),3));o=mix3(o,V(c.x*.5f+.02f,c.y*.55f,c.z*.72f+.03f),sst(.04f,0,v)*.6f);
   float s=sst(.2f,.4f,fbm(add(mul(p,11),V(SEED,3,8)),5));o=mix3(o,V(.095f,.016f,.012f),s*.8f);o=mix3(o,V(.2f,.15f,.075f),sst(.12f,.4f,fbm(add(mul(p,15),V(9,SEED,1)),4))*.45f);r=.72f-.3f*s+.14f*n2;
   o=mix3(o,mul(o,.35f),cav*.9f);o=mix3(o,mul(o,1.3f),edge*.5f);o=mul(o,1+.09f*n3);break;}
 case 25:{o=mix3(c,mul(V(c.x*1.1f,c.y*.94f,c.z*.88f),1.05f),sst(-.1f,.35f,n1)*.6f);o=mix3(o,V(c.x*1.08f,c.y*.82f,c.z*.8f),sst(.1f,.5f,n2)*.35f);o=mix3(o,mul(o,.55f),cav*.8f);o=mix3(o,mul(o,1.15f),edge*.4f);o=mul(o,1+.05f*n3);r=.62f+.1f*n2;break;}
 case 26:{float w=sinf(p.y*820)*sinf((p.x+p.z)*820);o=mul(c,1+.05f*w+.18f*n1+.12f*n2);float dirt=sst(.3f,-.1f,p.y+.12f*n1);o=mix3(o,V(.09f,.07f,.05f),dirt*.4f);o=mix3(o,mul(o,.4f),cav*.8f);o=mix3(o,mul(o,1.25f),edge*.4f);r=.93f;break;}
 case 33:{float w=sinf(p.y*1900)*sinf((p.x+p.z)*1900);o=mul(c,1+.035f*w+.20f*n1+.10f*n2);o=mix3(o,V(c.x*1.55f+.010f,c.y*1.50f+.010f,c.z*1.38f+.010f),sst(.05f,.5f,fbm(add(mul(V(p.x,p.y*.35f,p.z),11),V(3,SEED,7)),4))*.45f);float so=sst(.10f,.42f,fbm(add(mul(p,6.5f),V(SEED,5,1)),4));o=mix3(o,V(.010f,.0095f,.0090f),so*.50f);o=mix3(o,mul(o,.30f),cl(cav*1.0f,0,1)*.8f);o=mix3(o,V(o.x*1.5f+.008f,o.y*1.5f+.008f,o.z*1.45f+.008f),edge*.6f);r=.92f;break;}
 case 34:{o=mul(c,1+.16f*n1+.14f*n2);o=mix3(o,V(c.x*.62f,c.y*.52f,c.z*.42f),sst(.02f,.42f,fbm(add(mul(p,7),V(SEED,2,9)),4))*.55f);float bn=sst(.30f,.52f,fbm(add(mul(p,21),V(1,SEED,4)),4));o=mix3(o,V(.045f,.028f,.018f),bn*.62f);{float lw=sst(.70f,.40f,p.y+.10f*n1),up=sst(.20f,.0f,fabsf(p.y-1.02f-.06f*n1));o=mix3(o,V(c.x*.34f,c.y*.29f,c.z*.25f),cl(lw*.55f+up*.35f,0,1)*(.55f+.9f*cl(fbm(add(mul(p,9),V(6,2,SEED)),4)+.25f,0,1)));}o=mix3(o,V(c.x*1.22f,c.y*1.22f,c.z*1.20f),sst(.1f,.5f,fbm(add(mul(V(p.x,p.y*.4f,p.z),20),V(7,2,SEED)),3))*.35f);o=mix3(o,mul(o,.42f),cl(cav*1.1f,0,1)*.8f);o=mix3(o,mul(o,1.28f),edge*.6f);r=.74f+.10f*n2-.12f*edge+.08f*bn;break;}
 case 35:{o=mul(c,1+.26f*n1+.22f*n2);float du=sst(.16f,.0f,p.y+.05f*n1);o=mix3(o,V(.085f,.070f,.052f),du*.45f);o=mix3(o,mul(o,.32f),cl(cav*1.1f,0,1)*.85f);o=mix3(o,V(c.x*2.1f+.02f,c.y*2.f+.015f,c.z*1.9f+.01f),edge*.55f);r=.62f+.14f*n2-.14f*edge+.2f*du;break;}
 case 30:case 27:{float w=sinf((p.x+p.y+p.z)*1150);o=mul(c,1+.09f*w+.22f*n1+.16f*n2);o=mix3(o,V(c.x*1.5f+.012f,c.y*1.5f+.012f,c.z*1.45f+.013f),sst(.1f,.5f,fbm(add(mul(p,13),V(3,SEED,7)),3))*.4f);float dirt=sst(.42f,-.05f,p.y+.12f*n1);o=mix3(o,V(.07f,.06f,.048f),dirt*.45f);o=mix3(o,mul(o,.32f),cl(cav*1.1f,0,1)*.85f);o=mix3(o,mul(o,1.55f),edge*.5f);r=.9f+.06f*n2;break;}
 case 31:{float q=p.y*170.f+.35f*vn(mul(p,22)),t=q-floorf(q)-.5f,k=sst(.22f,.5f,fabsf(t));o=mul(c,1.25f+.2f*n1);o=mix3(o,mul(c,.28f),k*.8f);o=mix3(o,mul(o,.3f),cl(cav*1.1f,0,1)*.85f);o=mix3(o,mul(o,1.7f),edge*.5f);r=.52f+.22f*k+.05f*n2;break;}
 case 32:{o=mul(c,1.1f+.25f*n1);o=mix3(o,mul(o,.3f),cl(cav*1.2f,0,1));o=mix3(o,V(c.x*2.2f+.01f,c.y*2.2f+.01f,c.z*2.2f+.011f),edge*.6f);r=.46f+.1f*n2;break;}
 case 28:{o=mix3(c,V(c.x*1.04f,c.y*.93f,c.z*.88f),sst(-.15f,.35f,n1)*.5f);o=mix3(o,V(c.x*1.03f,c.y*.86f,c.z*.82f),sst(.1f,.5f,n2)*.22f);o=mix3(o,V(o.x*.62f,o.y*.42f,o.z*.36f),cl(cav*1.1f,0,1)*.55f);o=mix3(o,mul(o,1.08f),edge*.3f);o=mul(o,1+.025f*n3);r=.50f+.06f*n2-.05f*edge;break;}
 case 29:{float X=p.x-.012f,Z=p.z+.018f,q=1/sqrtf(X*X+Z*Z+1e-5f);X*=q;Z*=q;float h=vn(V(X*22,p.y*2.2f,Z*22)),g=vn(V(X*58,p.y*3,Z*58));o=mul(c,.92f+.42f*h+.25f*g+.08f*n1);o=mix3(o,V(c.x*1.9f,c.y*1.45f,c.z*1.2f),sst(.25f,.6f,h+.1f*n1)*.5f);o=mix3(o,mul(o,.3f),cl(cav*1.1f,0,1)*.8f);r=.42f-.08f*h+.08f*g;break;}
 case 1:{float w=sinf(p.y*820)*sinf((p.x+p.z)*820);o=mul(c,1+.05f*w+.28f*n1+.2f*n2);float dirt=sst(.35f,-.1f,p.y+.12f*n1);o=mix3(o,V(.075f,.055f,.035f),dirt*.65f);float st=sst(.18f,.36f,fbm(add(mul(p,7),V(2,SEED,5)),4));o=mix3(o,V(.12f,.022f,.018f),st*.8f);o=mix3(o,mul(o,.32f),cav*.8f);o=mix3(o,mix3(mul(o,1.5f),V(.35f,.3f,.24f),.25f),edge*.5f);r=.93f-.2f*st;break;}
 case 2:{o=mul(c,1+.35f*n1+.2f*n2);o=mix3(o,mul(o,.3f),cav);{float dk=c.x<.02f?.18f:1;o=mix3(o,V(c.x*1.7f+.05f*dk,c.y*1.6f+.035f*dk,c.z*1.5f+.02f*dk),edge*.8f);}r=.7f+.2f*n2-.1f*edge;break;}
 case 3:{float ru=sst(.02f,.34f,fbm(add(mul(p,8),V(SEED,2,6)),5)+cav*.35f-edge*.2f);wor(mul(p,30),&a,&b,&id);o=mul(c,.85f+.3f*n1+.12f*n2);v3 rs=mix3(V(.23f,.085f,.03f),V(.11f,.045f,.022f),sst(-.3f,.3f,n2));o=mix3(o,rs,ru*.85f);o=mix3(o,V(.62f,.63f,.66f),edge*.75f*(1-ru*.5f));o=mix3(o,mul(o,.25f),cav*.8f);m=cl(.95f-ru*.8f,0,1);r=cl(.36f+.4f*ru+.12f*n2-.12f*edge,.15f,1);break;}
 case 4:{o=mul(c,1+.16f*n1);float dk=sst(.3f,-.25f,n2+.35f*n1);o=mix3(o,V(c.x*.5f,c.y*.4f,c.z*.27f),dk*.7f);o=mix3(o,V(.1f,.066f,.035f),cl(cav*1.1f,0,1));o=mix3(o,V(c.x*1.15f,c.y*1.13f,c.z*1.06f),edge*.6f);r=.66f+.15f*n2;break;}
 case 5:{o=mix3(V(.32f,.03f,.022f),V(.12f,.012f,.012f),sst(-.3f,.3f,n2));o=mix3(o,V(.5f,.25f,.16f),sst(.25f,.45f,fbm(mul(p,33),3))*.6f);o=mix3(o,mul(o,.3f),cav);r=.24f+.2f*n1;break;}
 case 6:{float q=fabsf(vn(V(p.x*46,p.y*7,p.z*46)));o=mul(c,.8f+.45f*sst(0,.4f,q)+.3f*n1);o=mix3(o,mul(o,.2f),cl(cav*1.1f+sst(.12f,0,q)*.6f,0,1));o=mix3(o,mul(c,1.75f),edge*.45f);float mo=sst(.05f,.35f,n1+.45f*n.y-.1f+n2*.4f);o=mix3(o,V(.09f,.15f,.03f),mo*.75f);r=.93f;break;}
 case 7:{o=mul(c,.9f+.22f*n1);o=mix3(o,V(.2f,.09f,.02f),cl(cav*1.2f,0,1)*.85f);o=mix3(o,V(1.f,.83f,.45f),edge*.6f);m=1;r=cl(.27f+.16f*n2-.08f*edge,.12f,1);break;}
 case 8:{wor(mul(p,15),&a,&b,&id);float k=sst(.12f,.0f,b-a);float a2,b2;wor(mul(p,44),&a2,&b2,&id);k=fmaxf(k,.6f*sst(.09f,0,b2-a2)*sst(-.05f,.3f,n1));float hot=sst(-.08f,.42f,n1+.12f*sst(.9f,.5f,p.y));o=mul(c,.75f+.5f*n2+.3f*n1);o=mix3(o,V(.18f,.14f,.12f),edge*.6f);e=k*hot;o=mix3(o,V(1.f,.23f,.03f),e);r=.78f-.2f*edge;break;}
 case 9:{o=mix3(c,V(c.x*.45f,c.y*.62f,c.z*.35f),sst(-.3f,.35f,n1));wor(mul(p,16),&a,&b,&id);float bu=sst(.3f,.18f,a)*(id>.55f)*(c.x+c.y+c.z>.03f);o=mix3(o,V(c.x*1.5f+.12f,c.y*1.25f+.1f,c.z*1.4f+.05f),bu*.7f);r=.09f+.08f*n2;e=.16f+.2f*bu;break;}
 case 10:{o=c;e=1;r=.3f;break;}
 case 11:{float h=vn(V(p.x*120,p.y*12,p.z*120));o=mul(c,.8f+.5f*h+.3f*n1);o=mix3(o,mul(o,.3f),cav*.7f);r=.82f;break;}
 case 12:{o=mul(c,.9f+.2f*n1+.15f*n2);o=mix3(o,V(.09f,.06f,.04f),cav*.8f);o=mix3(o,mul(c,1.25f),edge*.4f);r=.45f+.15f*n2;break;}
 case 13:{float R=sqrtf(p.x*p.x+p.z*p.z)+.012f*vn(mul(p,14));o=mul(c,.85f+.25f*sinf(R*330)+.25f*n1);o=mix3(o,mul(o,.35f),cav);r=.88f;break;}
 case 14:{o=mul(c,1+.3f*n1+.18f*n2);float f=sst(.9f,.1f,p.y);o=mix3(o,V(c.x*.55f,c.y*.95f,c.z*1.2f),f*.6f);o=mix3(o,mul(o,.4f),cav*.7f);e=.05f+.35f*f*sst(-.2f,.4f,n1)+.25f*edge;r=.85f;break;}
 case 17:{float q=fbm(add(mul(V(p.x*(p.x<0?-1:1),p.y,p.z),4.2f),V(3,1,7)),3),u=q*11.f,l=fabsf(u-floorf(u)-.5f),mk=sst(-.12f,.12f,vn(add(mul(p,6.3f),V(5,2,1))));o=mul(c,.92f+.35f*n1+.16f*n2);o=mix3(o,mul(c,.22f),sst(.11f,.03f,l)*mk*.5f);o=mix3(o,V(c.x*.42f,c.y*.42f,c.z*.5f),cl(cav*1.3f,0,1));o=mix3(o,V(.46f,.48f,.54f),cl(edge*1.1f,0,1)*.85f);float so=sst(.16f,.4f,fbm(add(mul(p,9),V(SEED,1,4)),4));o=mix3(o,V(.028f,.025f,.026f),so*.6f);m=.95f-.35f*so;r=cl(.36f+.16f*n2+.3f*so-.16f*edge+.12f*sst(.1f,.02f,l)*mk,.13f,1);break;}
 case 19:{float w,h=ornh(p,&w),on=w>0?sst(.35f,.9f,h/w):0,wear=cl(edge*1.25f,0,1);o=mul(c,1.f+.3f*n1+.22f*n2);float ru=sst(-.1f,.6f,fbm(add(mul(p,10),V(SEED,4,1)),4)+cav*.12f);o=mix3(o,V(.021f,.021f,.024f),ru*.4f);o=mix3(o,mul(c,.22f),cl(cav*1.5f,0,1)*.9f);o=mix3(o,V(.20f,.215f,.245f),on*.72f);o=mix3(o,V(.42f,.45f,.51f),wear*(.55f+.3f*n2)*.9f);
   float fr=sst(.35f,.8f,n.y*.62f+.55f*fbm(add(mul(p,21),V(1,SEED,6)),3)+.1f*edge)*.55f,sn=sst(.735f,.80f,vn(mul(p,115)))*sst(-.3f,.5f,n.y+.6f*n1);fr=0*sn;o=mix3(o,V(.40f,.46f,.55f),fr);m=.96f-.35f*ru-.75f*fr;r=cl(.38f+.16f*n2+.14f*ru-.14f*edge-.07f*on+.35f*fr,.14f,1);break;}
 case 20:{float fr=sst(.3f,.6f,n.y*.34f+.55f*fbm(add(mul(p,12),V(6,2,SEED)),2)+.75f*fbm(add(mul(p,58),V(1,2,SEED)),4)+.4f*edge)*0;if(c.x>.2f)fr=fmaxf(fr,.6f+.4f*n2);o=mul(c,.8f+.5f*n1+.4f*n2);if(c.x>.2f)o=c;o=mix3(o,mul(o,.25f),cav);o=mix3(o,V(.27f,.32f,.4f),fr*.85f);r=.93f-.25f*fr;break;}
 case 22:{o=mul(c,.72f+.5f*n1+.25f*vn(V(p.x*150,p.y*26,p.z*150)));if(c.x>c.z*1.25f){/* a brown bird: soft and dull, not the iron blue of a raven */o=mix3(o,mul(c,.3f),cav*.8f);o=mix3(o,mul(c,1.5f),edge*.3f);r=.86f;m=0;break;}o=mix3(o,V(.028f,.045f,.115f),cl(.25f+.6f*vn(mul(p,9)),0,1)*.55f);o=mix3(o,mul(c,.25f),cav*.8f);o=mix3(o,V(.085f,.095f,.17f),edge*.5f);r=.36f+.14f*n2;m=.25f;break;}
    case 21:{float w,h=ornh(p,&w),on=w>0?sst(.35f,.9f,h/w):0;o=mul(c,.9f+.18f*n1+.2f*vn(V(p.x*260,p.y*14,p.z*200)));o=mix3(o,mul(c,.35f),cav*.85f);o=mix3(o,V(.75f,.79f,.88f),edge*.8f);o=mix3(o,V(.33f,.36f,.42f),on*.4f);float so=sst(.18f,.42f,fbm(add(mul(p,11),V(3,SEED,1)),4));o=mix3(o,V(.05f,.055f,.07f),so*.45f);m=.97f;r=cl(.24f+.1f*n2+.25f*so-.08f*edge,.1f,1);break;}
 case 18:{o=mul(c,.8f+.5f*n2+.3f*n1);o=mix3(o,mul(o,.12f),cl(cav*1.4f,0,1));o=mix3(o,V(.33f,.34f,.38f),edge*.8f);m=.85f;r=.42f+.15f*n2;break;}
 case 16:{float v=fabsf(fbm(mul(p,9),3));o=mul(c,.85f+.45f*n1);o=mix3(o,V(c.x*.35f,c.y*.25f,c.z*.35f),sst(.05f,0,v)*.8f);o=mix3(o,V(c.x*1.7f,c.y*1.5f,c.z*1.1f),sst(.1f,.4f,n2)*.4f);r=.6f+.1f*n2;e=.05f;break;}
 case 23:case 24:{if(mat==23)wor(V(p.x*74,p.y*74,p.z*52),&a,&b,&id);else wor(V(p.x*47,p.y*47,p.z*33),&a,&b,&id);float up=sst(.0f,.95f,n.y+.25f*n1),lo=sst(.05f,-.75f,n.y+.2f*n1);
   o=mul(c,.62f+.5f*id+.35f*n1);o=mix3(o,V(c.x*.20f+.004f,c.y*.42f+.004f,c.z*.5f+.006f),up*.86f);o=mix3(o,V(c.x*1.5f+.05f,c.y*2.9f+.03f,c.z*1.6f+.008f),lo*.55f);
   float mt=sst(.12f,.32f,fbm(add(mul(p,7.5f),V(SEED,1,4)),4));o=mix3(o,mul(o,.42f),mt*.7f);o=mix3(o,mul(o,.2f),cl(cav+sst(.13f,0,b-a)*.75f,0,1));o=mix3(o,V(o.x*1.5f+.035f,o.y*1.55f+.03f,o.z*1.5f+.026f),cl(edge*.6f+sst(.28f,.05f,a)*.28f,0,1));r=.52f+.2f*n2-.1f*sst(.3f,.0f,a)+.12f*mt;break;}
 case 15:{wor(V(p.x*30,p.y*24,p.z*30),&a,&b,&id);o=mul(c,.7f+.5f*id+.25f*n1);o=mix3(o,mul(o,.25f),cl(cav+sst(.12f,0,b-a)*.6f,0,1));o=mix3(o,mul(o,1.5f),edge*.5f);r=.42f+.2f*n2;break;}
 }
 for(int i=0;i<NQ;i++){Paint*q=Q+i;v3 d=sub(p,V(q->x,q->y,q->z));float l=len(d)/q->r+q->noise*fbm(add(mul(p,26),V(i,0,SEED)),3);float k=sst(1,.55f,l)*q->s;if(k<=0||mat==10)continue;o=mix3(o,V(q->cr,q->cg,q->cb),k);if(q->rough>=0){r=mixf(r,q->rough,k);if(m>0)m*=1-k*.8f;}e*=1-k*.7f;}
 dec(p,n,&o,&r);
 o=mul(o,mixf(.45f,1,ao));*ro=cl(r,.05f,1);*me=m;*em=cl(e,0,1);*out=V(cl(o.x,0,1),cl(o.y,0,1),cl(o.z,0,1));}
// for every texel of the unwrapped model: find the real surface and write down what it looks like
void bake(const float*vp,const float*vnr,const float*uv,const int*tri,int nt,int S,unsigned char*alb,unsigned char*nor,unsigned char*orm,unsigned char*mask){
 #pragma omp parallel for schedule(dynamic,8)
 for(int t=0;t<nt;t++){int A=tri[t*3],B=tri[t*3+1],D=tri[t*3+2];v3 pa=V(vp[A*3],vp[A*3+1],vp[A*3+2]),pb=V(vp[B*3],vp[B*3+1],vp[B*3+2]),pc=V(vp[D*3],vp[D*3+1],vp[D*3+2]),na=V(vnr[A*3],vnr[A*3+1],vnr[A*3+2]),nb=V(vnr[B*3],vnr[B*3+1],vnr[B*3+2]),nc=V(vnr[D*3],vnr[D*3+1],vnr[D*3+2]);
  float ax=uv[A*2]*S,ay=uv[A*2+1]*S,bx=uv[B*2]*S,by=uv[B*2+1]*S,cx=uv[D*2]*S,cy=uv[D*2+1]*S,ar=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(fabsf(ar)<1e-6f)continue;{v3 ce=mul(add(add(pa,pb),pc),1/3.f);float R=fmaxf(len(sub(pa,ce)),fmaxf(len(sub(pb,ce)),len(sub(pc,ce))));actAt(ce,R+.19f);envAt(ce,R+.36f);}v3 q0=sub(pb,pa),q1=sub(pc,pa);float s0=(bx-ax),t0=(by-ay),s1=(cx-ax),t1=(cy-ay);
  int x0=fmaxf(0,floorf(fminf(ax,fminf(bx,cx))-1)),x1=fminf(S-1,ceilf(fmaxf(ax,fmaxf(bx,cx))+1)),y0=fmaxf(0,floorf(fminf(ay,fminf(by,cy))-1)),y1=fminf(S-1,ceilf(fmaxf(ay,fmaxf(by,cy))+1));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,w1=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/ar,w2=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/ar,w0=1-w1-w2;float ex=-1.2f/sqrtf(fabsf(ar)+1);if(w0<ex||w1<ex||w2<ex)continue;int in=w0>=0&&w1>=0&&w2>=0;int o=y*S+x;if(mask[o]==2||(mask[o]==1&&!in))continue;
   v3 p=add(add(mul(pa,w0),mul(pb,w1)),mul(pc,w2)),N=nrm(add(add(mul(na,w0),mul(nb,w1)),mul(nc,w2)));float d=0,mv=0;v3 q=p;for(int i=0;i<7;i++){d=field(q,1,0,0);mv-=d*.9f;mv=cl(mv,-.03f,.03f);q=add(p,mul(N,mv));if(fabsf(d)<.0004f)break;}
   Hit h;field(q,1,&h,0);v3 g=grad(q,1,GE);if(dot(g,N)<.15f)g=nrm(add(g,mul(N,.6f-dot(g,N))));float o1=0,sc=1;float ao=0;static const float R[4]={.012f,.035f,.08f,.16f};for(int i=0;i<4;i++){float f=occ(add(q,mul(g,R[i])));ao+=cl((R[i]-f)/R[i],0,1)*(.36f-.05f*i);}ao=cl(1-ao*.95f,0,1);
   float e=.0065f;v3 u=nrm(cross(g,fabsf(g.y)<.9f?V(0,1,0):V(1,0,0))),w=cross(g,u);float lap=field(add(q,mul(u,e)),1,0,0)+field(sub(q,mul(u,e)),1,0,0)+field(add(q,mul(w,e)),1,0,0)+field(sub(q,mul(w,e)),1,0,0)-4*field(q,1,0,0);float cv=cl(lap/e*.75f,-1,1);if(KG){float e2=.0019f;float l2=field(add(q,mul(u,e2)),1,0,0)+field(sub(q,mul(u,e2)),1,0,0)+field(add(q,mul(w,e2)),1,0,0)+field(sub(q,mul(w,e2)),1,0,0)-4*field(q,1,0,0);FCV=cl(l2/e2*.6f,-1,1);}
   float ro,me,em;v3 c;paint(q,g,h.mat,h.col,ao,cv,&ro,&me,&em,&c);
   v3 q1p=cross(q1,N),q0p=cross(N,q0),T=add(mul(q1p,s0),mul(q0p,s1)),Bt=add(mul(q1p,t0),mul(q0p,t1));float sg=dot(cross(q0,q1),N)<0?-1:1;(void)sg;float dt=fmaxf(dot(T,T),dot(Bt,Bt));T=mul(T,1/sqrtf(dt));Bt=mul(Bt,1/sqrtf(dt));
   // solve g = T*x + B*y + N*z
   v3 cn=cross(T,Bt);float de=dot(cn,N);float X=dot(cross(g,Bt),N)/de,Y=dot(cross(T,g),N)/de,Z=dot(cn,g)/de;if(!(fabsf(de)>1e-4f)){X=Y=0;Z=1;}float il=1/sqrtf(X*X+Y*Y+Z*Z);X*=il;Y*=il;
   #define SR(v) (unsigned char)(255*cl(v<=.0031308f?v*12.92f:1.055f*powf(v,1/2.4f)-.055f,0,1)+.5f)
   alb[o*3]=SR(c.x);alb[o*3+1]=SR(c.y);alb[o*3+2]=SR(c.z);nor[o*2]=cl(X*.5f+.5f,0,1)*255+.5f;nor[o*2+1]=cl(Y*.5f+.5f,0,1)*255+.5f;orm[o*3]=ro*255;orm[o*3+1]=me*255;orm[o*3+2]=KG?(em>.5f?255:ao*127):em*255;mask[o]=in?2:1;}}}
// a quick look at the clay: rays through the field, light from above left
void view(unsigned char*o,int W,int Ht,float yaw,float pitch,float cx,float cy,float cz,float half){v3 f=V(-sinf(yaw)*cosf(pitch),-sinf(pitch),-cosf(yaw)*cosf(pitch)),r=nrm(cross(f,V(0,1,0))),u=cross(r,f),L=nrm(add(add(mul(u,.7f),mul(r,-.55f)),mul(f,-.6f)));
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Ht;y++)for(int x=0;x<W;x++){float a=(x+.5f-W/2)/(Ht/2)*half,b=-(y+.5f-Ht/2)/(Ht/2)*half;v3 p=add(add(add(V(cx,cy,cz),mul(r,a)),mul(u,b)),mul(f,-2.6f));float t=0,d=1;int i=0;for(;i<110&&t<5.2f;i++){d=field(add(p,mul(f,t)),t>.5f&&d<.03f,0,0);if(d<.0006f)break;t+=d*(d<.05f?.75f:.8f);}unsigned char*q=o+(y*W+x)*3;if(t>=5.2f||d>.004f){q[0]=118+30*b;q[1]=122+30*b;q[2]=130+30*b;continue;}
  p=add(p,mul(f,t));Hit h;field(p,1,&h,0);v3 g=grad(p,1,GE);float ao=0;static const float R[4]={.012f,.035f,.08f,.16f};for(int k=0;k<4;k++){float z=occ(add(p,mul(g,R[k])));ao+=cl((R[k]-z)/R[k],0,1)*(.36f-.05f*k);}ao=cl(1-ao*.95f,0,1);float e=.0065f;v3 U=nrm(cross(g,fabsf(g.y)<.9f?V(0,1,0):V(1,0,0))),w=cross(g,U);float cv=cl((field(add(p,mul(U,e)),1,0,0)+field(sub(p,mul(U,e)),1,0,0)+field(add(p,mul(w,e)),1,0,0)+field(sub(p,mul(w,e)),1,0,0)-4*field(p,1,0,0))/e*.75f,-1,1);
  if(KG){float e2=.0019f;FCV=cl((field(add(p,mul(U,e2)),1,0,0)+field(sub(p,mul(U,e2)),1,0,0)+field(add(p,mul(w,e2)),1,0,0)+field(sub(p,mul(w,e2)),1,0,0)-4*field(p,1,0,0))/e2*.6f,-1,1);}float ro,me,em;v3 c;paint(p,g,h.mat,h.col,ao,cv,&ro,&me,&em,&c);float sh=1,s=.02f;for(int k=0;k<14&&s<.9f;k++){float z=field(add(p,mul(L,s)),0,0,0);sh=fminf(sh,cl(z*9/s+.05f,0,1));s+=fmaxf(z,.02f);}
  float df=fmaxf(0,dot(g,L))*sh,hh=fmaxf(0,dot(g,nrm(sub(L,f)))),sp=powf(hh,mixf(120,6,ro))*mixf(2.2f,.1f,ro)*sh,rim=powf(1-fmaxf(0,-dot(g,f)),3)*.25f;v3 sc=me>.3f?mul(c,1.6f):V(1,1,1);v3 l=add(mul(c,(df*2.1f+(.34f+.2f*g.y)*ao+rim*ao)*(1-.45f*me)+em*2.2f),mul(sc,sp+me*.18f*ao*(1+g.y)));
  q[0]=SR(l.x);q[1]=SR(l.y);q[2]=SR(l.z);}}
void view2(unsigned char*o,float*dp,int W,int Ht,float yaw,float pitch,float cx,float cy,float cz,float half){v3 f=V(-sinf(yaw)*cosf(pitch),-sinf(pitch),-cosf(yaw)*cosf(pitch)),r=nrm(cross(f,V(0,1,0))),u=cross(r,f),L=nrm(add(add(mul(u,.7f),mul(r,-.55f)),mul(f,-.6f)));
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Ht;y++)for(int x=0;x<W;x++){float a=(x+.5f-W/2)/(Ht/2)*half,b=-(y+.5f-Ht/2)/(Ht/2)*half;v3 p=add(add(add(V(cx,cy,cz),mul(r,a)),mul(u,b)),mul(f,-2.6f));actRay(p,f,.004f);float t=0,d=1;int i=0;for(;i<110&&t<5.2f;i++){d=field(add(p,mul(f,t)),t>.5f&&d<.03f,0,0);if(d<.0006f)break;t+=d*(d<.05f?.75f:.8f);}unsigned char*q=o+(y*W+x)*3;dp[y*W+x]=t>=5.2f||d>.004f?8.9f:t;if(t>=5.2f||d>.004f){q[0]=118+30*b;q[1]=122+30*b;q[2]=130+30*b;continue;}
  p=add(p,mul(f,t));actAt(p,.17f);Hit h;field(p,1,&h,0);v3 g=grad(p,1,GE);float ao=0;static const float R[4]={.012f,.035f,.08f,.16f};for(int k=0;k<4;k++){float z=occ(add(p,mul(g,R[k])));ao+=cl((R[k]-z)/R[k],0,1)*(.36f-.05f*k);}ao=cl(1-ao*.95f,0,1);float e=.0065f;v3 U=nrm(cross(g,fabsf(g.y)<.9f?V(0,1,0):V(1,0,0))),w=cross(g,U);float cv=cl((field(add(p,mul(U,e)),1,0,0)+field(sub(p,mul(U,e)),1,0,0)+field(add(p,mul(w,e)),1,0,0)+field(sub(p,mul(w,e)),1,0,0)-4*field(p,1,0,0))/e*.75f,-1,1);
  if(KG){float e2=.0019f;FCV=cl((field(add(p,mul(U,e2)),1,0,0)+field(sub(p,mul(U,e2)),1,0,0)+field(add(p,mul(w,e2)),1,0,0)+field(sub(p,mul(w,e2)),1,0,0)-4*field(p,1,0,0))/e2*.6f,-1,1);}float ro,me,em;v3 c;paint(p,g,h.mat,h.col,ao,cv,&ro,&me,&em,&c);float sh=1,s=.02f;for(int k=0;k<14&&s<.9f;k++){float z=field(add(p,mul(L,s)),0,0,0);sh=fminf(sh,cl(z*9/s+.05f,0,1));s+=fmaxf(z,.02f);}
  float df=fmaxf(0,dot(g,L))*sh,hh=fmaxf(0,dot(g,nrm(sub(L,f)))),sp=powf(hh,mixf(120,6,ro))*mixf(2.2f,.1f,ro)*sh,rim=powf(1-fmaxf(0,-dot(g,f)),3)*.25f;v3 sc=me>.3f?mul(c,1.6f):V(1,1,1);v3 l=add(mul(c,(df*2.1f+(.34f+.2f*g.y)*ao+rim*ao)*(1-.45f*me)+em*2.2f),mul(sc,sp+me*.18f*ao*(1+g.y)));
  q[0]=SR(l.x);q[1]=SR(l.y);q[2]=SR(l.z);}}

void trace(float*p,const float*d,int n){
 #pragma omp parallel for schedule(dynamic,32)
 for(int i=0;i<n;i++){actAll();v3 o=V(p[i*3],p[i*3+1],p[i*3+2]),q=V(d[i*3],d[i*3+1],d[i*3+2]);float t=0;int k=0;for(;k<160&&t<.6f;k++){float e=field(add(o,mul(q,t)),0,0,0);if(e<.0004f)break;t+=e*.85f;}if(t>=.6f||k>=160)p[i*3]=1e9f;else{o=add(o,mul(q,t));p[i*3]=o.x;p[i*3+1]=o.y;p[i*3+2]=o.z;}}}

// how far some points are from the clay
void dist(const float*p,int n,float*o){
 #pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<n;i++){v3 c=V(p[i*3],p[i*3+1],p[i*3+2]);actAt(c,.12f);o[i]=field(c,0,0,0);actAll();}}
