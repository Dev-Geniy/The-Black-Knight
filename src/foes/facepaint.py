# A face painted on a flat picture, then laid on the head from the front (sculpt.c decal). The sculpt gives the shape: skull, cheekbones, nose, lips, the round of the eyes;
# the picture gives what a lump cannot: the almond of the open eye, the iris with its rings and the light in it, the line of the lashes and the lashes themselves,
# the crease of the lid, brows drawn hair by hair, lips with their colour, seam and shine, and the soft shading that makes skin look like skin.
# Units are those of livface (q): x across (right is +), y up, measured from the middle of the head; the picture covers x -.08..08, y -.125..075.
import math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
SOFT=False;N=1024;X0,X1,Y0,Y1=-.08,.08,-.125,.075
def px(x,y):return((x-X0)/(X1-X0)*N,(1-(y-Y0)/(Y1-Y0))*N)
def rgb(h):return((h>>16)&255,(h>>8)&255,h&255)
def mixc(a,b,t):return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
class Canvas:
    def __init__(s):s.im=Image.new('RGBA',(N,N),(0,0,0,0));s.rough=Image.new('L',(N,N),0)
    def layer(s,draw,blur=0,rough=None):
        L=Image.new('RGBA',(N,N),(0,0,0,0));draw(ImageDraw.Draw(L))
        if blur and SOFT:# the colour is spread together with its share, so that no dark rim is left round a soft light
            from scipy.ndimage import gaussian_filter as gf
            q=np.asarray(L,np.float32);al=q[...,3:4]/255.;p=np.stack([gf(q[...,i]*al[...,0],blur) for i in range(3)],-1);b_=gf(al[...,0],blur)[...,None];L=Image.fromarray(np.concatenate([np.clip(p/np.maximum(b_,1e-4),0,255),b_*255],-1).astype(np.uint8),'RGBA')
        elif blur:L=L.filter(ImageFilter.GaussianBlur(blur))
        s.im=Image.alpha_composite(s.im,L)
        if rough is not None:
            a=L.split()[3].point(lambda v:v);m=Image.new('L',(N,N),rough);s.rough=Image.composite(m,s.rough,a.point(lambda v:255 if v>60 else 0))
    def out(s):
        a=np.asarray(s.im,np.float32)/255.;c=a[...,:3];lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);r=np.asarray(s.rough,np.float32)/255.
        return np.ascontiguousarray(np.concatenate([lin,a[...,3:4],r[...,None]],-1)[::1])
def poly(d,pts,col,a):d.polygon([px(*p) for p in pts],fill=col+(int(a*255),))
def ellipse(d,x,y,rx,ry,col,a):x0,y0=px(x-rx,y+ry);x1,y1=px(x+rx,y-ry);d.ellipse([x0,y0,x1,y1],fill=col+(int(a*255),))
def stroke(d,pts,w0,w1,col,a):
    n=len(pts)
    for i in range(n-1):
        w=(w0+(w1-w0)*i/max(1,n-2))/(X1-X0)*N;d.line([px(*pts[i]),px(*pts[i+1])],fill=col+(int(a*255),),width=max(1,int(round(w))))
        x,y=px(*pts[i+1]);r=w/2;d.ellipse([x-r,y-r,x+r,y+r],fill=col+(int(a*255),))
def paint(Z,tone):
    """Z: the face's own measures (livface); tone: the skin. Returns the picture (N,N,5: linear rgb, alpha, roughness) and its frame."""
    Z=dict(Z)
    if Z.get('paint'):Z.setdefault('liner',1.5);Z.setdefault('wing',1.7)
    C=Canvas();sk=rgb(tone);dark=mixc(sk,(70,35,25),.55);deep=mixc(sk,(40,18,12),.7);light=mixc(sk,(255,240,230),.35)
    iris=rgb(Z['iris']);brow=rgb(Z['brow']);lip=rgb(Z['lips']);shadow=rgb(Z.get('shade',0x7a5040));rnd=np.random.default_rng(Z.get('seed',7))
    tilt=Z.get('tilt',.0014);op=Z.get('open',1.);EX,EY=.0312,.0035
    def eye(s):
        # the almond: the inner corner a little lower than the outer one, the upper lid higher and rounder than the lower
        a=.0134*Z.get('ew',1.);t=np.linspace(-1,1,41);base=lambda t:EY+(-.0007+(t+1)/2*(tilt+.0007))
        up=[(s*(EX+(t_*a)),base(t_)+.0059*op*(1-t_*t_)**.75*(1+.12*t_)) for t_ in t];lo=[(s*(EX+(t_*a)),base(t_)-.0033*(1-t_*t_)**1.1*(1-.1*t_)) for t_ in t]
        if s<0:up=[(x,y) for x,y in up];lo=[(x,y) for x,y in lo]
        # skin around: the shadow of the socket, the crease of the lid, a soft colour on the lid, the shade under the eye
        cr=[(x,y+.0042+.0014*(1-((x/s-EX)/a)**2)) for x,y in up]
        C.layer(lambda d:poly(d,cr+up[::-1],shadow,.32),blur=9)
        C.layer(lambda d:stroke(d,cr[4:-2],.0011,.0007,deep,.32),blur=4)
        C.layer(lambda d:ellipse(d,s*(EX+.0015),EY-.0085,.012,.0042,dark,.16),blur=14)
        # the white of the eye, darker in the corners and under the lid
        C.layer(lambda d:poly(d,up+lo[::-1],rgb(Z.get('white',0xe2dcd6)),1.),blur=1.2,rough=40)
        C.layer(lambda d:(ellipse(d,s*(EX-a*.82),base(-1)+.0003,.0032,.0028,(190,150,145),.8),ellipse(d,s*(EX+a*.85),base(1),.003,.0026,(200,185,180),.6)),blur=4)
        C.layer(lambda d:poly(d,up+[(x,y-.0022) for x,y in up[::-1]],(120,95,90),.35),blur=3)
        # the iris: a dark ring at its edge, the colour with fine spokes, a lighter ring round the pupil, the pupil, and the light of the sky in it
        ix,iy,ri=s*(EX+.0004),EY+.0006,.0067*Z.get('ir',1.)
        def iri(d):
            ellipse(d,ix,iy,ri,ri,mixc(iris,(10,10,10),.6),1.)
            ellipse(d,ix,iy,ri*.9,ri*.9,iris,1.)
            for k in range(70):
                an=k/70*2*math.pi+rnd.uniform(-.04,.04);r0=ri*rnd.uniform(.32,.45);r1=ri*rnd.uniform(.7,.92);c=mixc(iris,(255,245,220) if k%3 else (20,15,10),rnd.uniform(.15,.4))
                stroke(d,[(ix+math.cos(an)*r0,iy+math.sin(an)*r0),(ix+math.cos(an)*r1,iy+math.sin(an)*r1)],.0003,.0002,c,.6)
            ellipse(d,ix,iy,ri*.48,ri*.48,mixc(iris,(230,200,120),.35),.55)
            ellipse(d,ix,iy,ri*.38,ri*.38,(8,6,6),1.)
        mask=Image.new('L',(N,N),0);ImageDraw.Draw(mask).polygon([px(*q) for q in up+lo[::-1]],fill=255)
        L=Image.new('RGBA',(N,N),(0,0,0,0));iri(ImageDraw.Draw(L));L=L.filter(ImageFilter.GaussianBlur(.8));L.putalpha(Image.fromarray(np.minimum(np.asarray(L.split()[3]),np.asarray(mask.filter(ImageFilter.GaussianBlur(1))))));C.im=Image.alpha_composite(C.im,L)
        C.layer(lambda d:poly(d,up+[(x,y-.0026) for x,y in up[::-1]],(20,10,8),.45),blur=2.5)
        C.layer(lambda d:(ellipse(d,ix-s*ri*.3,iy+ri*.38,ri*.2,ri*.2,(255,255,255),.95),ellipse(d,ix+s*ri*.35,iy-ri*.35,ri*.08,ri*.08,(255,255,255),.6)),blur=.6)
        # the lashes: a dark line along the upper lid that thickens outwards and lifts a little past the corner, lashes curving up and out; a fine line below
        wing=[up[-1],(s*(EX+a+.0028*Z.get('wing',1.)),base(1)+.0024*Z.get('wing',1.))]
        C.layer(lambda d:(stroke(d,up,.0008*Z.get('liner',1.),.0017*Z.get('liner',1.),(18,10,8),.95),stroke(d,wing,.0014*Z.get('liner',1.),.0003,(18,10,8),.9)),blur=.9)
        def lashes(d):
            for k in range(30):
                t_=-.9+1.85*k/29;x,y=s*(EX+t_*a),base(t_)+.0059*op*(1-t_*t_)**.75*(1+.12*t_);L_=.0022+.0016*(t_+1)/2;ang=math.pi/2-s*(.15+.85*(t_+1)/2)
                pts=[(x+math.cos(ang)*L_*q+s*.0009*q*q,y+math.sin(ang)*L_*q-.0005*q*q) for q in np.linspace(0,1,5)];stroke(d,pts,.00042,.00012,(14,8,6),.85)
        C.layer(lashes,blur=.5)
        C.layer(lambda d:stroke(d,lo[6:],.00035,.0006,(60,35,30),.55),blur=.8)
        C.layer(lambda d:stroke(d,[(x,y+.0006) for x,y in lo[8:-6]],.0004,.0004,(200,130,125),.35),blur=.8)
        def low(d):
            for k in range(12):
                t_=-.4+1.3*k/11;x,y=s*(EX+t_*a),base(t_)-.0033*(1-t_*t_)**1.1*(1-.1*t_);stroke(d,[(x,y),(x+s*.0004,y-.0011)],.00025,.0001,(40,22,18),.5)
        C.layer(low,blur=.4)
    def browl(s):
        # a brow: full at the inner end, the hairs there stand up; it rises to an arch two thirds of the way out and thins to a fine tail
        P=[(.0105,.0112+Z.get('blift',0)),(.0200,.0152),(.0330,.0183+Z.get('arch',0)),(.0435,.0178),(.0525,.0140)];Pw=[.0042,.0039,.0033,.0022,.0009]
        xs=np.linspace(0,4,60);bx=np.interp(xs,range(5),[p[0] for p in P]);by=np.interp(xs,range(5),[p[1] for p in P]);bw=np.interp(xs,range(5),Pw)*Z.get('bw',1.)
        top=[(s*x,y+w*.5) for x,y,w in zip(bx,by,bw)];bot=[(s*x,y-w*.5) for x,y,w in zip(bx,by,bw)]
        C.layer(lambda d:poly(d,top+bot[::-1],brow,.55),blur=2.5)
        def hairs(d):
            for k in range(260):
                u=rnd.uniform(0,4);x=np.interp(u,range(5),[p[0] for p in P]);y=np.interp(u,range(5),[p[1] for p in P]);w=np.interp(u,range(5),Pw)*Z.get('bw',1.)
                yy=y+rnd.uniform(-.5,.5)*w;inner=max(0,1-u/1.3);ang=math.radians(70*inner+12*(1-inner)) if u<3 else math.radians(-8-14*(u-3));L_=.0024+.001*inner
                c=mixc(brow,(0,0,0),rnd.uniform(0,.35));stroke(d,[(s*x,yy),(s*(x+math.cos(ang)*L_),yy+math.sin(ang)*L_)],.00026,.00012,c,.8)
        C.layer(hairs,blur=.45)
    # ---- the skin first: light on the forehead, the bridge and the tops of the cheeks, shade under the cheekbones, at the sides of the nose and under the jaw, colour on the cheeks
    C.layer(lambda d:(ellipse(d,0,.045,.03,.018,light,.18),ellipse(d,0,-.012,.0035,.02,light,.22),ellipse(d,.036,-.012,.012,.006,light,.14),ellipse(d,-.036,-.012,.012,.006,light,.14),ellipse(d,0,-.088,.009,.006,light,.15)),blur=22)
    C.layer(lambda d:[poly(d,[(s*.052,-.022),(s*.034,-.046),(s*.03,-.05),(s*.05,-.032)],dark,.2) for s in(-1,1)],blur=20)
    C.layer(lambda d:[ellipse(d,s*.0098,-.022,.0024,.014,dark,.16) for s in(-1,1)],blur=10)
    C.layer(lambda d:[ellipse(d,s*.041,-.026,.014,.011,rgb(Z.get('blush',0xc06a58)),.2) for s in(-1,1)],blur=22)
    if Z.get('freckle'):C.layer(lambda d:[ellipse(d,s*rnd.uniform(.006,.05),rnd.uniform(-.035,-.005),.0006,.0006,mixc(sk,(120,60,30),.5),.5) for s in(-1,1) for _ in range(40)],blur=.6)
    for s in(-1,1):eye(s);browl(s)
    # ---- the nose: the nostrils in shadow, a little light on the tip
    C.layer(lambda d:[ellipse(d,s*.0052,-.0405,.0026,.0015,(45,22,18),.85) for s in(-1,1)],blur=2.5)
    C.layer(lambda d:ellipse(d,0,-.0335,.003,.0025,light,.3),blur=6)
    C.layer(lambda d:ellipse(d,0,-.044,.007,.0022,dark,.25),blur=6)
    # ---- the lips: the upper with the two peaks of the bow, the fuller lower; darker at the seam and the corners, a shine on the lower; the groove under the nose
    lw=.0195*Z.get('mw',1.);sm_=Z.get('smile',0);ly=-.0640;
    xs=np.linspace(-1,1,41)
    def upy(x):return ly+.0016+.0040*Z.get('lip',1.)*(1-abs(x)**2.2)**.6+.0011*math.exp(-((abs(x)-.28)/.13)**2)-.0009*math.exp(-(x/.08)**2)+sm_*x*x
    def loy(x):return ly-.0002-.0058*Z.get('lip',1.)*(1-abs(x)**2.4)**.7+sm_*x*x
    def sey(x):return ly+.0004*math.cos(x*4.7)*(1-abs(x))+sm_*x*x
    U=[(x*lw,upy(x)) for x in xs];S=[(x*lw*.98,sey(x)) for x in xs];L=[(x*lw*.94,loy(x)) for x in xs]
    C.layer(lambda d:[stroke(d,[(s*.0032,-.047),(s*.0046,upy(.28*s)+.001)],.0011,.0013,dark,.18) for s in(-1,1)],blur=5)
    C.layer(lambda d:(poly(d,U+S[::-1],mixc(lip,(40,10,10),.18),.92),poly(d,S+L[::-1],lip,.92)),blur=1.6,rough=90)
    C.layer(lambda d:stroke(d,S,.0005,.0005,mixc(lip,(30,5,5),.6),.8),blur=1.2)
    C.layer(lambda d:[ellipse(d,s*lw*.95,ly+sm_,.0022,.0016,mixc(lip,(30,5,5),.5),.6) for s in(-1,1)],blur=3)
    C.layer(lambda d:(ellipse(d,0,ly-.0035,.0075,.0016,(255,235,230),.35),ellipse(d,.004,upy(.2)-.001,.0025,.0006,(255,230,225),.25)),blur=3)
    C.layer(lambda d:stroke(d,U,.0004,.0004,mixc(lip,(255,230,220),.35),.4),blur=1.5)
    C.layer(lambda d:ellipse(d,0,ly-.0105,.0085,.0028,dark,.15),blur=9)
    return C.out()
