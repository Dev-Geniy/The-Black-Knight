# the face of the smith: out of the free human head (heads.py), made a young man's: brow, nose, jaw, chin, a stronger neck line; the picture of the face with his brows and a shadow of a beard
import numpy as np,heads
from heads import A,ss,sm,rgb,N,X0,X1,Y0,Y1
FACE=dict(skin=0xb08c76,gain=.90,lids=.16,part=-.30,smile=-.10,long=.0070,jaw=1.035,width=.985,tilt=-.0006,iris=0x39434a,core=0x525c5e,brow=0x14100e,browk=.9,lips=0x9c7464,lipk=.80,liner=.42,wing=.0,seed=5,top=.050,soft_=.014,side=.072,white=0xd6d0ca,rose=.05,shade_=1.15,
 move=[((.082,-.010,-.008),(.012,.035,.030),(-.0040,0,0)),# ears closer
  ((.060,-.055,.006),(.016,.020,.030),(.0040,-.0015,.0010)),# the corner of the jaw
  ((.030,-.088,.040),(.022,.016,.040),(.0040,-.0010,.0010)),# the line of the jaw to the chin
  ((0,-.100,.066),(.024,.014,.034),(0,-.0015,.0042)),# chin
  ((.013,-.100,.066),(.012,.012,.030),(.0026,0,.0)),
  ((.026,.0200,.078),(.026,.0085,.030),(0,-.0022,.0048)),# the ridge of the brow
  ((0,.018,.085),(.012,.010,.03),(0,0,.0022)),
  ((0,-.006,.090),(.010,.016,.03),(0,0,.0036)),# bridge of the nose
  ((0,-.030,.104),(.012,.010,.02),(0,-.0024,.0022)),# its tip
  ((.050,-.014,.040),(.016,.014,.03),(.0026,.0006,.0020)),# cheekbones
  ((.042,-.046,.046),(.016,.020,.03),(-.0036,0,-.0042)),# the hollow under them
  ((.0312,.0100,.080),(.018,.006,.02),(0,-.0012,0)),
  ((0,.062,.060),(.050,.026,.05),(0,0,-.0030))],# the forehead goes back
 grow=[((0,-.062,.084),(.028,.014,.03),(1.00,.64,.86)),((0,-.032,.098),(.016,.012,.02),(1.16,1.05,1)),((.0312,.0035,.085),(.020,.010,.03),(.95,.80,1))])
def finish(pic):
    "his own things on the picture: thick straight brows drawn hair by hair, the shadow of a beard, a little soot. pic: linear rgb, share, roughness"
    from PIL import Image,ImageDraw;from scipy.ndimage import gaussian_filter as gf
    R=np.random.default_rng(3);K=2;L=Image.new('L',(N*K,N*K),0);d=ImageDraw.Draw(L);pp=lambda x,y:((x-X0)/(X1-X0)*N*K,(Y1-y)/(Y1-Y0)*N*K)
    for s in(-1,1):
        for i in range(1500):
            t=R.random()**.85;x=.0100+.0400*t;yc=.0172+.0050*np.sin(min(1,t/.80)*np.pi*.5)-.0045*max(0,t-.72)/.28;h=.0046*(1-max(0,t-.45)*1.35)*min(1,.55+t*4);y=yc+R.uniform(-1,1)*h
            a=(1.05-1.05*min(1,t*2.0))-.16*max(0,t-.6)/.4+R.normal(0,.10)-(y-yc)/max(h,.0005)*.22;l=R.uniform(.0030,.0052)*(1-.3*t);q=[(x+np.cos(a)*l*u,y+np.sin(a)*l*u*(1-.25*u)) for u in(0,.5,1)];d.line([pp(s*a_,b_) for a_,b_ in q],fill=int(R.uniform(160,250)),width=int(R.integers(2,4)))
    im=pic[...,:3];yy=Y1-(np.arange(N)[:,None]+.5)/N*(Y1-Y0);xx=np.abs(X0+(np.arange(N)[None]+.5)/N*(X1-X0))
    # the brows and the red lips of the other woman go: skin is drawn together over them
    lum=im@np.array([.3,.55,.15]);zone=ss(.0118,.0150,yy)*ss(.040,.034,yy)*ss(.0055,.0085,xx)*ss(.064,.058,xx);ref=np.median(lum[(xx<.05)&(yy>.036)&(yy<.045)]);w=(lum>ref*.80).astype(np.float32)*(pic[...,3]>.5)+1e-5
    fill=np.stack([gf(im[...,k]*w,11)/gf(w,11) for k in range(3)],-1);im+=(fill-im)*zone[...,None]
    lp=(pic[...,4]>0).astype(np.float32);lb=gf(lp,5);ls=ss(.35,1.0,lb)*lp;sk=fill*0+np.median(im[(xx<.03)&(yy<-.085)&(yy>-.095)],0);ll=np.clip(lum/np.maximum(np.median(lum[lp>0]),1e-4),.45,1.35)[...,None];im+=(sk*np.array([.86,.70,.66])*ll**.8-im)*(lp*.85)[...,None];edge=gf(lp,3)*(1-ls);im+=(sk*.93-im)*(np.clip(edge*1.1,0,1)*.60)[...,None]
    br=np.asarray(L.resize((N,N),Image.LANCZOS),np.float32)/255;br=np.clip(np.maximum(br,gf(br,2.2)*.95),0,1);im+= (np.array([.0055,.0042,.0036])-im)*np.clip(br*.97,0,1)[...,None]
    lip=np.exp(-((xx/.024)**4+((yy+.0665)/.0085)**4))
    # where a beard would grow
    b=ss(-.030,-.058,yy+.35*np.maximum(0,.050-xx)-.0115)*(1-lip)*ss(.0785,.060,xx);mu=np.exp(-((xx/.022)**4+((yy+.0505)/.0055)**2));b=np.clip(np.maximum(b*.9,mu*.8),0,1)
    sp=gf((R.random((N,N))<.075).astype(np.float32),.75);sp=np.clip(sp*3.4,0,1);im*=1-(b*.17)[...,None]*np.array([.85,.95,.90]);im+=(np.array([.018,.013,.011])-im)*(b*sp*.34)[...,None]
    so=heads_noise(R,26)*heads_noise(R,7);so=np.clip((so-.30)*2.4,0,1)*(ss(.030,.062,xx)*.9+.12)*ss(-.11,-.06,yy);im+=(np.array([.020,.017,.015])-im)*(so*.20)[...,None]
    pic[...,:3]=np.clip(im,0,1);return pic
def heads_noise(R,s):
    from scipy.ndimage import gaussian_filter as gf
    a=gf(R.standard_normal((N,N)),s);a=(a-a.min())/(a.max()-a.min());return a
def quick(out='/tmp/f.png'):
    "front, three quarters and side, lit, without the clay"
    from PIL import Image
    q=heads.shape(FACE);pic,eye,im=heads.picture(FACE,FACE['skin'],q);pic=finish(pic);t=heads.template();T=t['T'];S=520;o=[]
    lin=pic[...,:3];al=pic[...,3]
    f=np.cross(q[T[:,1]]-q[T[:,0]],q[T[:,2]]-q[T[:,0]]);u,iv=np.unique(q.round(6),axis=0,return_inverse=True);iv=iv.ravel();nn=np.zeros_like(u);[np.add.at(nn,iv[T[:,j]],f) for j in range(3)];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-15;nv=nn[iv]
    for yaw in(0,.6,1.5):
        c,s=np.cos(yaw),np.sin(yaw);Ry=np.array([[c,0,-s],[0,1,0],[s,0,c]]);p=q@Ry.T;P=np.stack([(p[:,0]/.125+1)*S/2,(1-(p[:,1]+.005)/.14)*S/2*1.12,p[:,2]*1e3],1);z,i,B=heads.raster(P,T,S,int(S*1.12));M=i>=0;tt=T[i[M]];b=B[M][...,None];r=(q[tt]*b).sum(1);n=(nv[tt]*b).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)
        x=np.clip(((r[:,0]-X0)/(X1-X0)*N).astype(int),0,N-1);y=np.clip(((Y1-r[:,1])/(Y1-Y0)*N).astype(int),0,N-1);sk=rgb(FACE['skin'])**2.2;a=(al[y,x]*ss(.02,.05,r[:,2]))[:,None];col=sk*(1-a)+lin[y,x]*a
        ld=np.array([.45,.55,.70])/1.0;ld/=np.linalg.norm(ld);l=np.clip(n@Ry.T@ld,0,1)*1.9+.35+.25*np.clip(n[:,1],0,1);v=np.full((int(S*1.12),S,3),.22);v[M]=np.clip(col*l[:,None],0,1)**(1/2.2);o.append(v)
    Image.fromarray((np.concatenate(o,1)*255).astype(np.uint8)).save(out);return eye
if __name__=='__main__':print(quick())
