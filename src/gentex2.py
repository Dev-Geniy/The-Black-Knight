# textures out of height maps: every one tiles, colour follows the relief
import numpy as np,cv2,sys
from PIL import Image
S=1024
def noise(beta,seed,lo=1,hi=512,ax=1,ay=1,n=S):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((n,n)));k=np.fft.fftfreq(n)*n;X,Y=np.meshgrid(k*ax,k*ay);d=np.sqrt(X*X+Y*Y);d[0,0]=1;w=d**(-beta/2)*(d>=lo)*(d<=hi);w[0,0]=0;o=np.fft.ifft2(f*w).real;return ((o-o.mean())/o.std()).astype(np.float32)
def warp(a,dx,dy):h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);p=np.pad(a,[(64,64),(64,64)]+[(0,0)]*(a.ndim-2),mode='wrap');return cv2.remap(p,(x+dx).clip(-60,w+60)+64,(y+dy).clip(-60,h+60)+64,cv2.INTER_LINEAR)
def blur(a,s):k=int(s*3)+1;p=np.pad(a,[(k,k),(k,k)]+[(0,0)]*(a.ndim-2),mode='wrap');return cv2.GaussianBlur(p,(0,0),s)[k:-k,k:-k]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t[...,None])+np.array(b)*t[...,None] if np.ndim(b)==1 or not hasattr(b,'shape') else a*(1-t[...,None])+b*t[...,None]
C=lambda h:np.array([(h>>16&255),(h>>8&255),h&255],np.float32)/255
def normal(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx*gx+gy*gy+1);return np.dstack([-gx/l,gy/l,1/l])*.5+.5
def cav(h):return np.clip((blur(h,3)-h)*9,0,1),np.clip((h-blur(h,5))*7,0,1),np.clip((blur(h,16)-h)*3.2,0,1)
OLD={}
def save(name,col,h,k,rough=None,like=None,alpha=None,q=80,n=None):
    col=np.clip(col,0,1)
    if like:
        o=np.asarray(Image.open(f'tx.v36/{like}.webp').convert('RGB')).astype(np.float32)/255;t=(o**2.2).mean((0,1));m=(col**2.2).mean((0,1));g=(t.mean()/m.mean())**(1/2.2);col=np.clip(col*g,0,1)
    im=(col*255).astype(np.uint8)
    if alpha is not None:im=np.dstack([im,(alpha*255).astype(np.uint8)])
    Image.fromarray(im).save(f'tx/{name}.webp',quality=q-6,method=6)
    if h is not None:
        N=Image.fromarray((normal(h,k)*255).astype(np.uint8));N=N.resize((n,n),Image.LANCZOS) if n else N;N.save(f'tx/{name}_n.webp',quality=70,method=6)
    if rough is not None:Image.fromarray((np.clip(rough,0,1)*255).astype(np.uint8)).convert('RGB').resize((512,512)).save(f'tx/{name}_r.webp',quality=70,method=6)
    OLD[name]=col
# ---- blocks of hewn stone: height, tone of every block, distance to the joint
def blocks(rows,wmin,wmax,seed,joint=5,bev=13,wob=3.2):
    r=np.random.default_rng(seed);hs=r.uniform(.78,1.25,rows);hs=np.round(np.cumsum(hs/hs.sum()*S)).astype(int);y,x=np.mgrid[0:S,0:S].astype(np.float32);dx=noise(2.4,seed+1,2,60)*wob+noise(1.6,seed+2,20,300)*.8;dy=noise(2.4,seed+3,2,60)*wob+noise(1.6,seed+4,20,300)*.8;X=(x+dx)%S;Y=(y+dy)%S
    D=np.full((S,S),0,np.float32);T=np.zeros((S,S,3),np.float32);TX=np.zeros((S,S),np.float32);y0=0
    for j,y1 in enumerate(hs):
        w=[];tot=0
        while tot<S-wmin*.6:v=r.uniform(wmin,wmax);w.append(v);tot+=v
        w=np.array(w)/sum(w)*S;off=r.uniform(0,S);xs=np.cumsum(np.r_[0,w]);m=(Y>=y0)&(Y<y1)
        for i in range(len(w)):
            u=(X-off-xs[i])%S;q=m&(u<w[i])
            if not q.any():continue
            a=u[q];b=Y[q]-y0;W_,H_=w[i],y1-y0;ex=np.minimum(a,W_-a);ey=np.minimum(b,H_-b);R=bev*1.5;d=np.where((ex<R)&(ey<R),R-np.sqrt((R-ex)**2+(R-ey)**2),np.minimum(ex,ey));D[q]=d
            T[q]=r.uniform(-1,1,3);t=r.uniform(-1,1,2);TX[q]=((a/W_-.5)*t[0]+(b/H_-.5)*t[1])
        y0=y1
    return D,T,TX
def masonry(name,like,rows,wmin,wmax,seed,pal,mortar,moss,k,joint=5,bev=12,rough=1,q=80):
    D,T,TI=blocks(rows,wmin,wmax,seed,joint,bev);f1=noise(1.9,seed+9,4,512);f2=noise(1.1,seed+10,30,512);big=noise(2.6,seed+11,1,14);pit=noise(.8,seed+12,40,400)
    chip=ss(.55,1.6,noise(2.2,seed+13,8,120))*ss(38,0,D)*1.0;D2=D-chip*15
    face=ss(joint*.5,joint*.5+bev,D2);h=face*(.75+.10*T[...,0]+.16*TI+rough*(.045*f1+.011*f2)-.10*ss(1.3,2.6,pit)*rough)+(1-face)*(.12+.05*f2+.03*f1)
    crack=np.abs(warp(noise(2.3,seed+20,3,60),f1*3,f2*3));cr=ss(.035,0,crack)*ss(.4,1.1,noise(2.4,seed+21,2,18))*face;h-=.12*cr
    c,e,ao=cav(h);tone=T[...,1]*.5+.5;col=mix(np.ones((S,S,3),np.float32)*C(pal[0]),C(pal[1]),tone);col=mix(col,C(pal[2]),ss(.1,1.3,T[...,2]+.6*big)*.7)
    col*=(1+.075*f1+.03*f2+.06*big)[...,None];col*=(1-.35*ss(1.2,2.4,pit))[...,None]
    streak=ss(.5,2,noise(2.0,seed+30,2,300,1,11)+.4*big);col=mix(col,col*.62,streak*.55*face)
    lich=ss(1.25,1.9,noise(1.9,seed+31,6,200)+.5*big);col=mix(col,C(pal[3]),lich*.35*face);m=ss(joint*.5+3,0,D2);col=mix(col,C(mortar)*(1+.12*f2[...,None]),m)
    if moss:mo=ss(.35,1.5,noise(2.1,seed+32,3,160)+1.0*m+.5*c);col=mix(col,C(moss)*(1+.25*f2[...,None]),mo*np.clip(m+.35*(1-face)+.12,0,.85))
    col*=(1-.62*c-.42*ao*.8)[...,None];col=mix(col,np.clip(col*1.35+.05,0,1),e*.55);col=mix(col,col*.35,cr*.8);save(name,col,h,k,like=like,q=q)
def wood():
    n=7;r=np.random.default_rng(5);y,x=np.mgrid[0:S,0:S].astype(np.float32);w=r.uniform(.8,1.25,n);xs=np.r_[0,np.cumsum(w/w.sum()*S)];x2=(x+noise(2.6,71,1,10,1,1.7)*1.6)%S;h=np.zeros((S,S),np.float32);col=np.zeros((S,S,3),np.float32);gr=noise(1.5,72,3,512,1,22);gr2=noise(.9,73,40,512,1,33);big=noise(2.4,74,1,16,1,2.5)
    for i in range(n):
        q=(x2>=xs[i])&(x2<xs[i+1]);W=xs[i+1]-xs[i];u=(x2-xs[i])/W;sh=int(r.integers(0,S));g=np.roll(gr,sh,0);g2=np.roll(gr2,sh,0);kn=np.zeros((S,S),np.float32);wob=np.zeros((S,S),np.float32)
        for _ in range(r.integers(1,4)):
            cx,cy=r.uniform(.25,.75),r.uniform(0,S);dy=(y-cy+S/2)%S-S/2;dx=(u-cx)*W;d=np.sqrt(dx*dx+(dy*.42)**2);R=r.uniform(6,13);kn=np.maximum(kn,ss(R,R*.55,d));wob+=np.exp(-(d/(R*2.6))**2)*9*np.sign(dx)
        ring=np.sin(((u-.5)*W+wob+noise(2.6,75+i,1,8,1,4)*7)*.42+g*.9);e=np.minimum(u,1-u)*W;end=r.uniform(0,S);de=np.abs((y-end+S/2)%S-S/2);ed=np.minimum(e,de+0.0);f=ss(1.2,6,ed)
        crk=ss(1.35,2.3,np.roll(noise(1.4,90+i,6,400,1,50),sh,0))
        hh=f*(.72+.05*r.uniform(-1,1)+.035*ring+.05*g+.03*g2-.24*crk-.10*kn);base=mix(np.ones((S,S,3),np.float32)*C(0xa08a6c),C(0x7c6a56),np.full((S,S),r.uniform(0,1),np.float32));base=mix(base,C(0x8f8a80),np.clip(.35+.3*big+r.uniform(-.2,.2),0,.8));cc=base*(1+.09*ring+.10*g+.08*g2)[...,None];cc=mix(cc,C(0x2c1f16),np.clip(crk*.8+kn*.75,0,1));cc=mix(cc,C(0x17110d),1-f)
        for sy in(end-15,end+15):
            for sx in(.28,.72):d=np.sqrt(((u-sx)*W)**2+((y-sy+S/2)%S-S/2)**2);n_=ss(5.4,3.8,d);hh=hh*(1-n_)+n_*(.80-.02*d);cc=mix(cc,C(0x3a3430),n_);cc=mix(cc,cc*.6,ss(26,4,np.abs((u-sx)*W)*3+np.clip((y-sy+S/2)%S-S/2,0,60)*.5)*.5*(1-n_))
        h[q]=hh[q];col[q]=cc[q]
    c,e,ao=cav(h);col*=(1-.5*c-.3*ao)[...,None];col=mix(col,np.clip(col*1.3+.04,0,1),e*.4);save('wood',col,h,16,like='wood')
def plate():
    y,x=np.mgrid[0:S,0:S].astype(np.float32);f1=noise(2.2,31,2,300);f2=noise(1.2,32,30,512);ham=noise(3,33,6,28);big=noise(2.6,34,1,12);h=.6+.035*ham+.006*f2;D=1e9;q=S/2;ex=np.minimum(x%q,q-x%q);ey=np.minimum((y+(x//q%2)*q/2)%q,q-(y+(x//q%2)*q/2)%q);d=np.minimum(ex,ey);h-=.35*ss(3.4,1,d);h+=.05*ss(34,30,d);riv=np.zeros((S,S),np.float32)
    for i in range(8):
        for a,b in((ex,ey),(ey,ex)):s=(b if 0 else 0);
    Yb=(y+(x//q%2)*q/2)%q;Xb=x%q
    for t in range(8):
        for px,py in((17,(t+.5)*64),(q-17,(t+.5)*64),((t+.5)*64,17),((t+.5)*64,q-17)):r=np.sqrt((Xb-px)**2+(Yb-py)**2);riv=np.maximum(riv,ss(7.5,5,r)*(1-.012*r*r*.35))
    h+=riv*.16;scr=ss(1.9,2.6,noise(1.2,36,10,400,1,20))+ss(2.0,2.7,noise(1.2,37,10,400,16,1));h-=.02*scr;c,e,ao=cav(h);rust=ss(.55,1.7,f1*.6+big*.5+1.5*c+.8*ss(12,0,d)+.5*ss(.4,1.6,noise(2,38,2,200,1,8)));col=np.ones((S,S,3),np.float32)*C(0x9ba0a8)*(1+.05*f1+.04*f2+.05*big)[...,None];col=mix(col,C(0x6b3f24)*(1+.3*f2[...,None]),rust*.72);col=mix(col,C(0x3a2417),ss(.8,1.4,rust+f1*.25)*.4);col*=(1-.55*c-.3*ao)[...,None];col=mix(col,C(0xd4d8de),e*.5*(1-rust));save('plate',col,h,9,rough=.38+.42*rust+.05*f2-.08*e,like='plate')
def granite():
    f1=noise(2.0,41,2,512);f2=noise(.5,42,60,512);big=noise(2.6,43,1,10);pit=noise(1.0,44,30,300);w=warp(noise(2.3,45,2,80),f1*6,big*8);crk=ss(.03,0,np.abs(w))*ss(.5,1.2,noise(2.4,46,1,14));h=.6+.05*f1+.006*f2-.10*ss(1.2,2.3,pit)-.12*crk+.05*big;c,e,ao=cav(h);col=np.ones((S,S,3),np.float32)*C(0x98988f)*(1+.08*f1+.035*f2+.09*big)[...,None];li=ss(1,1.5,noise(1.7,47,6,220)+.35*big);col=mix(col,C(0xb4b08a),li*.55);li2=ss(1.3,1.7,noise(1.7,48,8,260));col=mix(col,C(0x5d6a44),li2*.6);st=ss(.5,2,noise(2,49,2,300,1,12));col=mix(col,col*.6,st*.6);col=mix(col,col*.4,crk*.8);col*=(1-.6*c-.35*ao)[...,None];col=mix(col,np.clip(col*1.3+.04,0,1),e*.5);save('gran',col,h,9,like='grit',n=768)
def slate():
    y,x=np.mgrid[0:S,0:S].astype(np.float32);R=8;rh=S/R;h=np.zeros((S,S),np.float32);col=np.zeros((S,S,3),np.float32);r=np.random.default_rng(8);f1=noise(1.8,51,4,512,1,1.7);f2=noise(1,52,40,512);best=np.full((S,S),-1.,np.float32);W=S/9
    for j in range(R):
        for i in range(9):
            for dy0 in(0,S):
                cx=((i+.5+(j%2)*.5)*W+r.uniform(-5,5) if dy0==0 else CX);CX=cx
                if dy0==0:L=rh*1.75+r.uniform(-10,8);wd=W*.485+r.uniform(-2,2);ton=r.uniform(0,1);til=r.uniform(-.05,.05);hu=r.uniform(0,1)
                dx=(x-cx+S/2)%S-S/2;ty=y-(j*rh)+dy0*0;ty=(ty+S/4)%S-S/4;bot=L-5*np.abs(noise_e[int(cx)%S])-ss(wd*.55,wd,np.abs(dx))*16;m=(np.abs(dx)<wd)&(ty>=0)&(ty<bot)
                z=(ty/L)*.42+.3+til*dx/wd+.02*f1;z=z*ss(0,3,wd-np.abs(dx))*1.0;up=m&(z+ (ty/L)*0>=best) if 0 else m&((ty<rh*1.02)|(best<0))
                h[up]=z[up];best[up]=1;cc=C(0x5a606c)*(1-ton)+C(0x3f4450)*ton;cc=cc*(1-.35*(hu>.8))+C(0x6a5a50)*.35*(hu>.8);col[up]=cc
        # the lower ends of the row above lie over this one
    c,e,ao=cav(h);col*=(1+.12*f1+.08*f2)[...,None];mo=ss(1,2,noise(2,53,3,160));col=mix(col,C(0x4c5a34),mo*.5);col*=(1-.7*c-.5*ao)[...,None];col=mix(col,np.clip(col*1.4+.05,0,1),e*.4);save('slate',col,h,10,n=768)
noise_e=np.random.default_rng(1).uniform(0,1,S)
def slate2():
    # rows are laid from the eaves up, so that each row covers the heads of the one below
    y,x=np.mgrid[0:S,0:S].astype(np.float32);R=8;rh=S/R;W=S/9;h=np.zeros((S,S),np.float32);col=np.zeros((S,S,3),np.float32);r=np.random.default_rng(8);f1=noise(1.8,51,4,512,1,1.7);f2=noise(1,52,40,512);wv=noise(1.5,54,8,200)
    P=[[(r.uniform(-5,5),rh*1.18+r.uniform(-9,9),W*.49+r.uniform(-3,1),r.uniform(0,1),r.uniform(-.06,.06),r.uniform(0,1)) for i in range(9)] for j in range(R)]
    for lap in(0,1):
        for j in range(R-1,-1,-1):
            if lap and j<R-1:continue
            for i,(ox,L,wd,ton,til,hu) in enumerate(P[j]):
                cx=(i+.5+(j%2)*.5)*W+ox;dx=(x-cx+S/2)%S-S/2;ty=(y-j*rh+S/2)%S-S/2;bot=L-ss(wd*.5,wd,np.abs(dx))*15+wv*2.5;m=(np.abs(dx)<wd+wv*.6)&(ty>=-2)&(ty<bot)
                if lap:m&=(ty>rh*.98)
                z=.25+(ty/L)*.5+til*dx/wd+.03*f1;z-=.12*ss(3,0,wd-np.abs(dx));h[m]=z[m];cc=C(0x626875)*(1-ton)+C(0x434854)*ton;cc=cc*(1-.4*(hu>.78))+C(0x74645a)*.4*(hu>.78);col[m]=cc
    c,e,ao=cav(h);col*=(1+.10*f1+.08*f2)[...,None];mo=ss(1.0,2,noise(2,53,3,160));col=mix(col,C(0x4c5a34),mo*.5);col*=(1-.7*c-.5*ao)[...,None];col=mix(col,np.clip(col*1.4+.05,0,1),e*.4);save('slate',col,h,9,n=768)
def hide():
    f1=noise(2.1,61,3,400);f2=noise(1,62,40,512);big=noise(2.6,63,1,9);wr=np.abs(warp(noise(2.0,64,3,60),f1*4,f1*3));h=.6+.05*f1+.012*f2-.05*ss(.12,0,wr)+.06*big;y,x=np.mgrid[0:S,0:S].astype(np.float32);col=np.ones((S,S,3),np.float32)*C(0xa88f70)*(1+.08*f1+.03*f2+.12*big)[...,None];col=mix(col,C(0x6a4a34),ss(.3,1.6,noise(2.4,65,1,30))*.6);col=mix(col,C(0xc8b594),ss(.6,1.6,noise(2.4,66,1,20))*.4)
    # patches sewn together
    for a,b,axis in((.31,0,1),(.74,0,1),(.45,0,0)):
        t=x if axis else y;s=y if axis else x;l=t-a*S+noise(2.8,int(a*100),1,8)*5;h-=.12*ss(5,1.5,np.abs(l));h+=.05*ss(16,8,np.abs(l));st=ss(4.2,2.2,np.abs(((s+l*.5)%34)-17))*ss(15,12,np.abs(l));h+=.10*st;col=mix(col,C(0x2c1d14),ss(5,1.5,np.abs(l))*.8);col=mix(col,C(0xcbbb9a),st*.85)
    c,e,ao=cav(h);col*=(1-.5*c-.35*ao)[...,None];col=mix(col,np.clip(col*1.25+.03,0,1),e*.4);save('hide',col,h,9,n=768)
# ---- banners: heavy woven cloth, the crown of the king embroidered over a sword, torn by wind and war
def emblem(W,H,cx,cy,k):
    A=4;m=np.zeros((H*A,W*A),np.uint8);e=np.zeros((H*A,W*A),np.uint8);P=lambda q:np.round((np.array(q,float)*k+[cx,cy])*A).astype(np.int32)
    sp=[(-1,-.35,-1.12),(-.5,-.62,-.52),(0,-1.25,0),(.5,-.62,.52),(1,-.35,1.12)];pts=[(-.95,.42)]
    pts=[(-.98,.45),(-1.18,-.55),(-.72,.02),(-.58,-.82),(-.27,-.12),(0,-1.45),(.27,-.12),(.58,-.82),(.72,.02),(1.18,-.55),(.98,.45)]
    cv2.fillPoly(m,[P(pts)],255,cv2.LINE_AA);cv2.fillPoly(m,[P([(-.98,.55),(.98,.55),(.94,.80),(-.94,.80)])],255,cv2.LINE_AA)
    for x in(-.62,-.31,.31,.62):cv2.fillPoly(e,[P([(x,.58),(x+.07,.675),(x,.77),(x-.07,.675)])],255,cv2.LINE_AA)
    cv2.fillPoly(e,[P([(0,.0),(.13,.2),(0,.4),(-.13,.2)])],255,cv2.LINE_AA)
    # the sword below
    cv2.fillPoly(m,[P([(-.075,1.12),(.075,1.12),(.05,2.55),(0,2.78),(-.05,2.55)])],255,cv2.LINE_AA);cv2.fillPoly(m,[P([(-.52,1.0),(-.46,1.08),(.46,1.08),(.52,1.0),(.50,1.2),(.40,1.16),(-.40,1.16),(-.50,1.2)])],255,cv2.LINE_AA);cv2.fillPoly(m,[P([(-.05,.86),(.05,.86),(.05,1.05),(-.05,1.05)])],255,cv2.LINE_AA)
    f=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    return f(m),f(e)
def flag(name,W,H,hang,seed):
    global S;y,x=np.mgrid[0:H,0:W].astype(np.float32);nn=lambda b,s,lo,hi,ax=1,ay=1:noise(b,seed*100+s,lo,hi,ax,ay)[:H,:W];f1=nn(2,1,3,400);f2=nn(1,2,40,512);big=nn(2.6,3,1,10)
    wv=(np.sin(x*np.pi/1.5)*np.sin(y*np.pi/1.5));col=np.ones((H,W,3),np.float32)*C(0x5e0d17)*(1+.10*f1+.05*f2+.12*big+.10*wv)[...,None];h=.5+.05*wv+.03*f1
    fold=nn(2.4,4,2,20,1,6) if hang else nn(2.4,4,2,20,6,1);col*=(1+.16*fold)[...,None];h+=.06*fold
    b=np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y));u=(x+y)%22;bw=max(16,W*.045);tr=ss(bw*.55,bw*.75,b)*ss(bw*1.75,bw*1.55,b);gold=C(0xb08a48)*(1+.10*f2+.16*np.sin((x-y)*.9)*.6)[...,None];col=mix(col,gold,tr*.92);h+=.14*tr
    cx,cy,k=(W*.5,H*.30,W*.23) if hang else (W*.47,H*.37,H*.185);m,e=emblem(W,H,cx,cy,k);th=.5+.5*np.sin((x*.55+y*.95)*1.5);sil=C(0xc6b48a)*(1+.20*(th-.5)+.06*f2)[...,None];ol=np.clip(cv2.dilate(m,np.ones((5,5)))-m,0,1);col=mix(col,C(0x1a0508),ol*.8);col=mix(col,sil,m);h+=.22*blur0(m,1.2)+.03*th*m;col=mix(col,C(0x3c0710),e);h-=.1*e
    if hang:
        q=np.abs(y-H*.80);bar=ss(9,6,q)*ss(W*.32,W*.30,np.abs(x-W/2));col=mix(col,gold,bar);h+=.12*bar
    st=ss(.7,1.8,nn(2.3,6,1,60)+.4*big);col=mix(col,C(0x1c0b0a),st*.55);v=(y/H if hang else x/W);col=mix(col,col*.45,ss(.72,1.05,v+.05*f1)*.7)
    # torn edge and holes
    p=x/W if hang else y/H;r=np.random.default_rng(seed);n1=np.interp(p.ravel()%1,np.linspace(0,1,40),r.uniform(0,1,40)).reshape(p.shape)*.10+np.interp(p.ravel()%1,np.linspace(0,1,160),r.uniform(0,1,160)).reshape(p.shape)*.03
    if hang:lim=.99-n1*.6-.10*np.abs(p-.5)*2-.0;lim=np.where(True,.985-np.abs(p-.5)*.30-n1*.7,0)
    else:lim=.995-n1*.9
    a=(v<lim).astype(np.float32)
    for i in range(7):
        c=r.uniform(.06,.94);dep=r.uniform(.05,.26);ww=r.uniform(.004,.012);d=np.abs(p-c-.012*f1*.4-.02*np.sin(v*20+i));t=np.clip((v-(1-dep))/dep,0,1);a*=1-(d<ww*t**.8)*(v>1-dep)
    a*=1-(nn(2.2,9,3,60)+.5*(v-.5)>2.75);ed=np.clip(1-blur0(a,3),0,1)*2;col=mix(col,C(0x120606),np.clip(ed,0,.75))
    a=blur0(a,.7);c_=np.clip((blur0(h,3)-h)*6,0,1);col*=(1-.5*c_)[...,None];OLD[name]=np.zeros((4,4,3),np.float32);Image.fromarray((np.dstack([np.clip(col,0,1),np.clip(a,0,1)])*255).astype(np.uint8)).save(f'tx/{name}.webp',quality=84,method=6);Image.fromarray((np.clip(normal(h,5),0,1)*255).astype(np.uint8)).resize((W//2,H//2),Image.LANCZOS).save(f'tx/{name}_n.webp',quality=76,method=6)
blur0=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
if __name__=='__main__':
    w=sys.argv[1:]
    J={'brick':lambda:masonry('brick','brick',9,95,205,101,(0xb9b2a4,0x97938c,0xa9977e,0xc9c6b4),0x6f6a60,0x59613c,8.5,joint=4.5,bev=9),'stone':lambda:masonry('stone','stone',7,120,250,202,(0x6d6c70,0x54545a,0x665d56,0x8b8a80),0x2a2829,None,10,joint=5,bev=11),'wood':wood,'plate':plate,'gran':granite,'slate':slate2,'hide':hide,'flag':lambda:flag('flag',768,512,False,3),'drop':lambda:flag('drop',512,1024,True,4)}
    for k in w or J:J[k]();print(k,flush=True)
    o=Image.new('RGB',(4*420,-(-len(OLD)//4)*420))
    for i,(k,v) in enumerate(OLD.items()):o.paste(Image.fromarray((np.clip(v,0,1)*255).astype(np.uint8)).resize((416,416),1),(i%4*420,i//4*420))
    o.save('/tmp/tn.png')
