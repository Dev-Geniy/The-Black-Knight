# the masonry of the castle: hewn stones with worn rims, chisel marks and chips, laid in lime; only numpy and Pillow. Every picture tiles, colour follows the relief
# python3 gentex3.py [brick stone gran]: writes tx/NAME.webp, tx/NAME_n.webp and tx/NAME_h.webp; the mean brightness of the picture that was there stays, so no tint in the game changes
import numpy as np,sys
from PIL import Image
S=1024
K=np.fft.fftfreq(S)*S;FX,FY=np.meshgrid(K,K)
def noise(beta,seed,lo=1,hi=512,ax=1,ay=1):
    f=np.fft.fft2(np.random.default_rng(seed).standard_normal((S,S)));d=np.hypot(FX*ax,FY*ay);d[0,0]=1;w=d**(-beta/2)*(d>=lo)*(d<=hi);w[0,0]=0;o=np.fft.ifft2(f*w).real;return((o-o.mean())/o.std()).astype(np.float32)
def blur(a,s):
    g=np.exp(-2*(np.pi*s/S)**2*(FX**2+FY**2));return np.fft.ifft2(np.fft.fft2(a)*g).real.astype(np.float32)
def warp(a,dx,dy):
    y,x=np.mgrid[0:S,0:S];X=x+dx;Y=y+dy;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);u=X-i;v=Y-j;g=lambda p,q:a[q%S,p%S];return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
C=lambda h:np.array([h>>16&255,h>>8&255,h&255],np.float32)/255
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def normal(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx*gx+gy*gy+1);return np.dstack([-gx/l,gy/l,1/l])*.5+.5
def save(name,col,h,k,H=None,q=82):
    o=np.asarray(Image.open(f'tx/{name}.webp').convert('RGB')).astype(np.float32)/255;t=(o**2.2).mean((0,1));col=np.clip(col,0,1);m=(col**2.2).mean((0,1));col=np.clip(col*(.35*(t/m)+.65*t.mean()/m.mean())**(1/2.2),0,1)
    Image.fromarray((col*255).astype(np.uint8)).save(f'tx/{name}.webp',quality=q,method=6);Image.fromarray((normal(h,k)*255).astype(np.uint8)).save(f'tx/{name}_n.webp',quality=74,method=6)
    if H is not None:Image.fromarray((np.clip(H,0,1)*255).astype(np.uint8)).convert('RGB').resize((512,512),Image.LANCZOS).save(f'tx/{name}_h.webp',quality=70,method=6)
# stones in courses of different height; now and then two low stones or a tall one stand in a course. Gives the distance to the joint, numbers of the stone, its own coordinates
def courses(rows,wmin,wmax,seed,bev,wob):
    r=np.random.default_rng(seed);hs=r.uniform(.72,1.3,rows);hs=np.r_[0,np.round(np.cumsum(hs/hs.sum()*S))].astype(int);y,x=np.mgrid[0:S,0:S].astype(np.float32);dx=noise(2.6,seed+1,2,40)*wob+noise(1.8,seed+2,24,260)*.7;dy=noise(2.6,seed+3,2,40)*wob+noise(1.8,seed+4,24,260)*.7;X=(x+dx)%S;Y=(y+dy)%S
    D=np.zeros((S,S),np.float32);T=np.zeros((S,S,6),np.float32);U=np.zeros((S,S,2),np.float32);off0=0
    def stone(q,a,b,W,H):
        ex=np.minimum(a,W-a);ey=np.minimum(b,H-b);R=bev*r.uniform(1.,2.2);D[q]=np.where((ex<R)&(ey<R),R-np.hypot(R-ex,R-ey),np.minimum(ex,ey));T[q]=r.uniform(-1,1,6);U[q,0]=a/W-.5;U[q,1]=b/H-.5
    for j in range(rows):
        y0,y1=hs[j],hs[j+1];w=[];tot=0
        while tot<S-wmin*.6:v=r.uniform(wmin,wmax)*(1.25 if r.random()<.16 else 1);w.append(v);tot+=v
        w=np.array(w)/sum(w)*S;off0+=S*r.uniform(.17,.4);xs=np.cumsum(np.r_[0,w]);m=(Y>=y0)&(Y<y1);H=y1-y0
        for i in range(len(w)):
            u=(X-off0-xs[i])%S;q=m&(u<w[i])
            if not q.any():continue
            v=Y-y0
            if H>96 and w[i]>wmin*1.15 and r.random()<.16:
                c=H*r.uniform(.42,.58)
                for lo,hi in((0,c),(c,H)):p=q&(v>=lo)&(v<hi);p.any() and stone(p,u[p],v[p]-lo,w[i],hi-lo)
            else:stone(q,u[q],v[q],w[i],H)
    return D,T,U
def masonry(name,rows,wmin,wmax,seed,pal,lime,k,joint,bev,wob,moss=None,pick=1.):
    D,T,U=courses(rows,wmin,wmax,seed,bev,wob);f1=noise(2.1,seed+9,3,300);f2=noise(1.2,seed+10,60,420);big=noise(2.8,seed+11,1,10);mid=noise(2.3,seed+14,6,60)
    # chips: the rim of a stone has broken off here and there
    chip=ss(.7,1.7,noise(2.4,seed+13,10,90))*ss(26,2,D);D2=D-chip*9+.45*f2*ss(12,0,D)
    face=ss(joint*.55,joint*.55+2.2,D2);dome=1-np.exp(-np.maximum(D2-joint*.5,0)/(bev*.8))
    # marks of the chisel: fine slanting strokes, each stone in its own direction, only on a part of the stones
    a,b=noise(1.3,seed+40,40,260,1,7),noise(1.3,seed+41,40,260,7,1);c_=noise(1.5,seed+42,26,150);tool=np.where(T[...,3]>.35,warp(a,U[...,1]*26,0),np.where(T[...,3]<-.45,warp(b,0,U[...,0]*26),c_));tool=tool*(.45+.55*np.abs(T[...,4]))
    pit=ss(1.5,2.7,noise(1.5,seed+12,40,220))*(.4+.6*(T[...,5]>.1));w=warp(noise(2.5,seed+20,3,40),f1*4,mid*4);cr=ss(.022,0,np.abs(w))*ss(.9,1.5,noise(2.6,seed+21,2,12))*face
    tilt=U[...,0]*T[...,0]*.11+U[...,1]*T[...,1]*.10;stone=.60+.30*dome+.055*T[...,2]+tilt+.05*mid+.022*f1+pick*.017*tool+.005*f2-.10*pit-.10*cr
    gone=ss(.9,1.8,noise(2.3,seed+15,5,60));bed=.42+.028*f2+.03*f1+.03*mid-.24*gone;h=np.where(face>0,stone*face+bed*(1-face),bed)
    # colour: every stone its own, then weather, the worn rim, lime in the joints, shade where the lime has fallen out
    t=T[...,1]*.5+.5;col=mix(np.ones((S,S,3),np.float32)*C(pal[0]),C(pal[1]),t);col=mix(col,C(pal[2]),ss(.25,1.,T[...,4]+.18*mid)*.75);col=mix(col,C(pal[3]),ss(.45,1.,T[...,5]+.15*mid)*.6);col=col*(1+.085*T[...,2]+.055*mid+.035*f1+.02*f2+.022*tool)[...,None]
    col=mix(col,col*.66,pit*.7);run=ss(.7,2.2,noise(2.3,seed+30,2,120,1,9)+.5*big);col=mix(col,col*C(0x9b978f)*1.25,run*.45);rust=ss(1.5,2.3,noise(2.3,seed+33,3,60)+.3*big);col=mix(col,col*np.array([1.06,.9,.72],np.float32),rust*.5)
    rim=np.exp(-((D2-joint-3.5)/3.6)**2)*face;col=mix(col,np.clip(col*1.22+.03,0,1),rim*(.35+.3*T[...,3]**2));col=mix(col,np.clip(col*1.15+.04,0,1),chip*face*.55)
    L=C(lime)*(1+.10*f2+.07*f1+.06*mid)[...,None];col=mix(L,col,face);col=mix(col,col*.40,gone*(1-face)*.8);col=mix(col,col*.42,cr*.75)
    hb=blur(h,5);col*=(1-np.clip((hb-h)*1.5,0,.34))[...,None];col*=(1-np.clip((blur(h,20)-h)*.4,0,.18))[...,None]
    if moss:mo=ss(.9,2.,noise(2.3,seed+32,3,120)+.9*(1-face)+.25*mid);col=mix(col,C(moss)*(1+.2*f2)[...,None]*.9,mo*(.18+.42*(1-face)))
    save(name,col,h,k,H=blur(.13+.87*face*(.55+.45*dome)+.10*T[...,2]*face-.5*gone*(1-face),1.2))
# dressed stone of frames, string courses and copings: fine grain, pores, soft drips, a few hair cracks and lichen; no black specks
def dressed():
    f1=noise(2.1,41,2,260);f2=noise(1.1,42,70,420);big=noise(2.7,43,1,8);mid=noise(2.2,44,8,70);pit=ss(1.9,3.3,noise(1.9,45,30,200))*.7;w=warp(noise(2.5,46,2,40),f1*6,mid*6);cr=ss(.016,0,np.abs(w))*ss(1.,1.6,noise(2.6,47,1,10));comb=noise(1.2,49,50,260,1,8)
    h=.6+.05*mid+.03*f1+.010*comb+.006*f2-.09*pit-.09*cr+.04*big;col=np.ones((S,S,3),np.float32)*C(0xa3a198)*(1+.05*mid+.04*f1+.022*f2+.018*comb+.06*big)[...,None]
    col=mix(col,C(0xb7ab92),ss(.2,1.6,noise(2.5,50,2,24))*.42);run=ss(.6,2.1,noise(2.3,51,2,140,1,10));col=mix(col,col*.70,run*.5);li=ss(1.5,2.1,noise(2.0,52,6,120)+.3*big);col=mix(col,C(0xbdb994),li*.4);li2=ss(1.9,2.5,noise(2.0,53,8,140));col=mix(col,C(0x6d7656),li2*.45)
    col=mix(col,col*.6,pit*.7);col=mix(col,col*.45,cr*.7);col*=(1-np.clip((blur(h,4)-h)*2.4,0,.4))[...,None];save('gran',col,h,7)
J={'brick':lambda:masonry('brick',9,112,250,331,(0xb6b0a3,0x9a978f,0xb39f83,0x8e9090),0xa59d8b,7.5,3.4,7,2.4,0x5c6442),
   'stone':lambda:masonry('stone',7,140,290,541,(0x6d6c70,0x58585f,0x6b6058,0x7d7c76),0x5c5853,8,3.6,8,2.6,None,1.3),'gran':dressed}
if __name__=='__main__':
    for k in sys.argv[1:] or J:J[k]();print(k,flush=True)
