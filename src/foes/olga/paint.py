# the skin: what colour it is, how it shines and its smallest relief, for every point given
import numpy as np;from PIL import Image,ImageDraw,ImageFilter;from scipy.ndimage import map_coordinates,gaussian_filter
A=lambda *v:np.array(v,float);sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1));ss=lambda a,b,x:sm((x-a)/(b-a))
def lin(h):c=np.array([h>>16&255,h>>8&255,h&255])/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
_G=np.random.RandomState(11).rand(48,48,48)
def noise(p,f):return map_coordinates(_G,((p*f)+A(7.3,3.1,5.7)).T%47,order=1,mode='wrap')*2-1
def fbm(p,f,o=3):s=0;a=.5
def fbm(p,f,o=3):
    s=0;a=.55
    for i in range(o):s=s+a*noise(p+i*.37,f*2.03**i);a*=.5
    return s
BASE=lin(0xDFB29C)
def strokes(L,box,W):# hairs drawn from the front: L: (points, width in metres, strength); box: x0,y0,x1,y1; returns a picture of how much hair there is
    x0,y0,x1,y1=box;H=int(W*(y1-y0)/(x1-x0));k=W/(x1-x0);im=np.zeros((H,W),np.float32);lay=Image.new('F',(W,H),0)
    d=ImageDraw.Draw(lay)
    for pts,w,a in L:
        for i in range(len(pts)-1):t=i/(len(pts)-1);d.line([((p[0]-x0)*k,(y1-p[1])*k) for p in(pts[i],pts[i+1])],fill=float(a*(1-.55*t)),width=max(1,int(round(w*k*(1-.6*t)))))
    return np.asarray(lay.convert('F'))
def pick(im,box,x,y):
    x0,y0,x1,y1=box;H,W=im.shape;k=W/(x1-x0);return map_coordinates(im,[(y1-y)*k-.5,(x-x0)*k-.5],order=1,mode='constant')
# the line of the brows, from the eye: how far aside, how far up
BROW=[(-.0195,.0166,.0038),(-.0090,.0204,.0041),(.0030,.0236,.0035),(.0130,.0243,.0026),(.0215,.0205,.0010)]
def brows(EYE,R):
    L=[];q=np.array(BROW);tt=np.linspace(0,1,len(q))
    at=lambda t,j:np.interp(t,tt,q[:,j]) if 0 else np.polyval(np.polyfit(tt,q[:,j],3),t)
    for s in(-1,1):
        for i in range(330):
            t=R.rand()**.92;c=A(at(t,0),at(t,1));w=max(.0004,at(t,2));v=(R.rand()*2-1);c=c+A(0,v*w*.85)
            # near the nose the hairs stand up, farther they lie along the brow, the upper ones look down, the lower ones up
            a=np.interp(t,[0,.12,.35,.7,1],[1.35,.95,.42,.05,-.45])-v*.38+R.randn()*.10;l=(.0042+.0024*R.rand())*np.interp(t,[0,.2,.8,1],[.75,1,.9,.6]);p=[c+A(np.cos(a-.25*u),np.sin(a-.25*u))*l*(u-.35) for u in np.linspace(0,1,5)]
            L.append(([A(s*(EYE[0]+x),EYE[1]+y) for x,y in p],.00016+.00008*R.rand(),(.42+.45*R.rand())*np.interp(t,[0,.12,1],[.55,1,1])))
    return L
def skin(d):
    p,n,ao,eye,R=d['p'],d['n'],d['ao'],d['eye'],d['R'];x,y,z=p.T;ax=np.abs(x);m=len(p);face=(d['isl']==0);J=d['J'];ex,ey,ez=eye;dx=ax-ex;dy=y-ey
    c=np.tile(BASE,(m,1));mix=lambda c,k,a:c+(lin(k) if isinstance(k,int) else k-c*0)*0+((lin(k) if isinstance(k,int) else k)-c)*np.clip(a,0,1)[:,None]
    g=lambda q,r:np.exp(-(((p-A(*q))/r)**2).sum(1));g2=lambda q,r:np.exp(-(((np.stack([ax,y,z],1)-A(*q))/r)**2).sum(1))
    # large soft spots of warmer and paler skin
    a=fbm(p,28,3);b=fbm(p+3.3,60,3);c=c*(1+.050*a+.030*b)[:,None];c=c*(1+np.stack([.018*b,-.040*b,-.050*b],1));mo=fbm(p,420,2);c=c*(1+np.stack([.020*mo,.045*mo,.050*mo],1))
    c=mix(c,0xF0CDB9,.35*face*ss(.0,.05,z)*(np.exp(-((y-ey-.045)/.022)**2)*np.exp(-(x/.045)**2)))
    # blood near the surface
    ROSE=0xD07C6C;red=.34*g2((ex+.018,ey-.032,.062),(.020,.015,.03))+.12*g2((ex+.026,ey-.018,.055),(.014,.012,.03));tip=p[(face)&(ax<.004)&(y>ey-.05)&(y<ey-.02)];tz=tip[tip[:,2].argmax()] if len(tip) else A(0,ey-.035,.105);red+=.24*g((0,tz[1],tz[2]),(.012,.011,.02))+.10*g2((0,ey-.088,.08),(.016,.012,.03))
    ear=face&(ax>.066)&(z<.03)&(y>ey-.06)&(y<ey+.03);red+=.22*ear
    for q in 'LR':
        s=1 if q=='L' else -1
        for k,r,w_ in(('fa',.030,.20),('sh',.040,.18),('fi',.030,.16),('fj',.022,.18),('tb',.022,.12),('ft',.03,.10)):
            j=np.array(J[k+q]);red+=w_*np.exp(-((p-j)**2).sum(1)/r**2)*(1 if k!='fa' else ss(.0,-.02,z-j[2])) if s>0 or 1 else 0
    red+=.06*np.exp(-((y-1.42)/.05)**2)*np.exp(-(x/.07)**2)*(z>0)
    c=mix(c,ROSE,red)
    # round the eyes: a little cooler below, warm shade on the lid and in its outer corner
    lid=d['lid'];up=dy>-.002+.0*dx
    c=mix(c,0xC08E88,.22*face*np.exp(-((dx-.000)/.014)**2-((dy+.0135)/.0045)**2)*(z>.03))
    e2=np.sqrt((dx/.0215)**2+((dy-.0035)/.0125)**2);sh=ss(1.12,.55,e2)*(dy>-.001)*(z>.03)*face;c=mix(c,0x9C6450,.55*sh);o2=np.exp(-((dx-.0145)/.008)**2-((dy-.0050)/.0055)**2)*(z>.03)*face;c=mix(c,0x5A3226,.66*o2)
    c=mix(c,0xF1D3C2,.30*face*(z>.03)*np.exp(-((dx-.004)/.012)**2-((dy-.0165)/.0028)**2))
    ln=face&(lid<9);upm=ss(-.0025,.0010,dy-.10*dx);k=np.where(ln,ss(2.7,3.5,lid)*ss(5.0,4.0,lid),0)*upm*np.clip(.55+(dx+.010)/.014,.45,1);c=mix(c,0x120B0A,.97*k);k=np.where(ln,ss(3.0,3.8,lid)*ss(5.3,4.2,lid),0)*(1-upm)*np.clip(.3+(dx+.004)/.014,.1,1);c=mix(c,0x4A2E28,.50*k)
    c=mix(c,0xD9A096,.75*np.where(ln,ss(3.3,2.6,lid),0)*(1-.5*upm));c=mix(c,0xC4746A,.75*np.where(ln&(dx<-.0105),ss(3.8,2.8,lid),0));c=mix(c,0x9A5A52,np.where((d['isl']==3)|(d['isl']==6),.8,0))
    # the shadows that model a face: under the cheekbones, by the nose, in the fold of the lid, along the jaw
    ct_=.30*g2((.054,ey-.048,.045),(.015,.017,.035))+.30*g2((.0125,ey-.016,.092),(.0042,.017,.025))+.34*np.exp(-((dx-.002)/.018)**2-((dy-.0118)/.0036)**2)*(z>.03)+.26*np.exp(-((y-ey+.098)/.010)**2)*ss(.012,.035,ax)*(z>.0)+.22*g2((0,ey-.0885,.085),(.012,.004,.03));c=mix(c,0x9C6048,ct_*face)
    # lips
    L=d['lip'];lm=face&(L<12);sy=y[lm&(L<1.2)&(ax<.012)].mean() if (lm&(L<1.2)&(ax<.012)).any() else ey-.066;low=ss(-.0008,.0008,sy-y);lim=6.55+.55*low;lp=np.where(lm,ss(lim+.32,lim-.32,L),0);fur=fbm(p*A(1,.16,.16),900,2);fl=noise(p*A(1,.12,.12),520)
    LC=lin(0xA8454F)*(1+.10*fbm(p,260,2)+.10*fur)[:,None];c=c+(LC-c)*(lp*.88)[:,None];c=mix(c,0x8E3A42,.45*lp*ss(1.6,.0,abs(L-lim)));c=mix(c,0xC96C70,.45*lp*low*np.exp(-((L-4.2)/1.3)**2)*np.exp(-(x/.010)**2));c=mix(c,0x6A2228,.75*np.where(lm,ss(2.6,.9,L),0)*lp)
    ins=(d['isl']==1)|(d['inn']>.5);c=np.where(ins[:,None],lin(0x3A1012),c)
    # brows, single hairs over a soft shade
    BX=(-.085,ey-.01,.085,ey+.055);im=strokes(brows(eye,R),BX,6800);so=gaussian_filter(im,26);fr=face&(z>.02)&(n[:,2]>-.2);bh=np.where(fr,pick(im,BX,x,y),0);bs=np.where(fr,pick(so,BX,x,y),0);c=mix(c,0x5E3E28,np.clip(bs*1.6,0,.80));c=mix(c,0x2C1A0E,bh*.95)
    # small spots of her own
    for q,r,w_ in(((.0235,ey-.052),.0009,.75),((-.047,ey-.040),.0007,.55),((.012,1.405),.0011,.6),((-.052,1.43),.0010,.5)):c=mix(c,0x5E3626,w_*ss(r*1.5,r*.6,np.hypot(x-q[0],y-q[1]))*(z>.02)*(np.abs(d['isl'])!=4))
    fk=noise(p,420);fk2=noise(p+1.7,90);c=mix(c,0xB8795C,.30*face*ss(.62,.80,fk)*ss(-.2,.5,fk2)*np.exp(-((y-ey+.030)/.014)**2)*np.exp(-(x/.055)**2))
    # the roots of the hair
    H=d['hairline'](p);rt=np.where(face,ss(-.0045,.0100,H+.0045*fbm(p*A(1,.35,1),300,2)),0);c=mix(c,0x6E5232,rt*.88);c=c*(1-.30*ss(.006,.02,H)*face)[:,None]
    # nails
    nail=np.zeros(m)
    for q in d.get('nails',NAILS):
        ct,dr,up_,w_,l_=q;r=p-ct;u=r@dr;v=r@np.cross(dr,up_);h_=n@up_;nail=np.maximum(nail,ss(1.08,.92,np.sqrt((u/l_)**2+(v/w_)**4))*ss(.25,.5,h_)*(np.abs(r@up_)<.008))
    c=mix(c,0xC9615F,.85*nail);c=c*.93*np.where(face,.80+.20*np.clip(ao,0,1),1)[:,None]
    # ---- the smallest relief and the shine
    po=noise(p,1500);po2=noise(p+.9,2700);hg=np.where(face,-.000026*np.abs(po)-.000014*po2,-.000022*po)*(1-lp)*(1-nail);hg+=np.where(lm,lp*(.000085*fur+.000060*fl),0);hg+=bh*.00010*fr
    ro=.50+.05*a;T=np.exp(-(x/.018)**2)*face*(z>.04);ro=ro-.09*T-.05*g2((ex+.012,ey-.018,.07),(.016,.010,.03))-.06*sh;ro=np.where(face,ro,.60+.05*a);ro=ro*(1-lp)+(.34+.05*fur)*lp;ro=ro+(.80-ro)*rt;ro=ro*(1-nail)+.16*nail;ro=np.where(ln&(lid<3.2),.25,ro);ro=np.where(ins,.35,ro);ro=np.where(bh>.3,.6,ro)
    return np.clip(c,.0005,1),hg,np.clip(ro,.12,.95)
NAILS=[]
