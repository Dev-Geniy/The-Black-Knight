# ===== Eirik, the new look (a sample): the same joints as p_eirik, everything that lies on them is new. body(): the man in shirt, trousers, boots and belt; apr(): the apron alone, worn over it
from people import *
from people import _tone
from mercs import gripped,nz,mixcol
import ctypes,heads,eface,hand_e
SK,SHIRT,HIDE,BOOT=28,33,34,35
SHC,APC,BTC,PTC,BELT,HAIRC=0x282f37,0x6a5642,0x3d2c20,0x24252b,0x2c1b11,0x0b0d12
TONE,DARKT=0xb08c76,0x8a6552
def fine():lib.king(2,ctypes.c_float(.0008),ctypes.c_float(.0034))
SMALL=(.0160,.0160)# the haft the hands are closed round
def joints(f):
    o=eirik();f.J={k:v.copy() for k,v in o.J.items()};f.D={k:v.copy() for k,v in o.D.items()}
def trunk(f,mat,col,layer,d=0.,k=.045,arms=1,legs=0):
    "the body itself, d thicker: everything that is worn is laid on this"
    J=f.J;E=lambda c,r,b,R=None,k=k,**q:f.ell(c,tuple(x+d for x in r),mat,col,b,R=R,k=k,layer=layer,**q);C=lambda a,b,r1,r2,bn,k=k,**q:f.cap(a,b,r1+d,r2+d,mat,col,bn,k=k,layer=layer,**q)
    E((0,1.295,-.012),(.146,.135,.098),'chest',b1='spine',ya=1.22,yb=1.12);C((0,1.20,-.006),(0,1.05,0),.108,.104,'spine',sx=1.16,sz=.82,b1='pelvis',ya=1.10,yb=1.0,k=.06);E((0,.945,-.006),(.140,.095,.100),'pelvis',k=.06)
    C((-.145,1.418,-.022),(.145,1.418,-.022),.052,.052,'chest',k=.05)
    for s in(-1,1):
        C((s*.03,1.515,-.034),(s*.150,1.445,-.028),.034,.038,'chest',k=.05);E((s*.070,1.335,.062),(.082,.060,.036),'chest',R=rot(.1,s*.28,s*-.16),k=.035);E((s*.085,1.36,-.080),(.068,.085,.026),'chest',R=rot(-.1,s*-.3,s*.2),k=.05);E((s*.066,.905,-.062),(.078,.082,.072),'pelvis',k=.05)
def sd(f,P):
    "the clay's distance at points"
    import ctypes as C;o=[]
    for p in np.atleast_2d(P):g=np.zeros(1,np.float32);lib.grid(g.ctypes.data_as(C.c_void_p),1,1,1,C.c_float(p[0]),C.c_float(p[1]),C.c_float(p[2]),C.c_float(.001));o.append(float(g[0]))
    return np.array(o)
def neck(f):
    "the opening of the shirt: round the neck, a slit down the breast, its edge turned in and sewn"
    g=Fig(91);joints(g);lay=f.L['shirt'];g.L=dict(f.L);g.P=[q for q in f.P if q['layer']==lay];g.on();c=A(0,1.560,.014);r=A(.070,.086,.068);e=[]
    for a in np.linspace(.42,2*math.pi-.42,27):
        P=[c+r*A(math.cos(q)*math.sin(a),-math.sin(q),math.cos(q)*math.cos(a)) for q in np.linspace(0,1.5,60)];d=sd(g,P);i=int(np.argmax(d<0));e.append(P[max(1,i)])
    def fr(x,y):p=g.snap([(x,y,.4)],[(0,0,-1)])[0].astype(float);return p
    yt=e[0][1];yb=1.345;v=[fr(x,y) for x,y in((e[0][0]*.90,yt-.012),(.029,yt-.034),(.0175,(yt+yb)/2-.006),(.0055,yb+.018),(0,yb),(-.0055,yb+.018),(-.0175,(yt+yb)/2-.006),(-.029,yt-.034),(e[-1][0]*.90,yt-.012))]
    f.cut('ell',c,tuple(r),layer='shirt',k=.005);f.cut('cap',A(0,1.54,v[0][2]-.02),A(0,v[0][1]-.004,v[0][2]+.006),.050,abs(v[0][0]),sz=2.6,layer='shirt',k=.004);zf=v[4][2]
    for (a,b) in zip(v[:4],v[1:5]):
        w0,w1=max(a[0],.0015),max(b[0],.0015);f.cut('cap',A(0,a[1],a[2]+.004),A(0,b[1],b[2]+.004),w0,w1,sz=3.2,layer='shirt',k=.003)
def body():
    f=Fig(91);joints(f);J=f.J;f.cord=[];o=O(dict(mat=SK,tone=TONE,dark=DARKT,head=1.0,hands=1.0,leg=1.02));S,T=SK,TONE
    # ---- what shows of the man himself: neck, the hollow of the throat, forearms, hands
    f.cap((0,1.40,-.030),(0,1.60,-.004),.0585,.0530,S,T,'chest',b1='neck',ya=1.455,yb=1.515,k=.04)
    trunk(f,S,T,'body')
    for s in(-1,1):
        f.cap((s*.040,1.598,-.012),(s*.014,1.440,.048),.0125,.0105,S,T,'neck',b1='chest',ya=1.50,yb=1.45,k=.022);f.cap((s*.016,1.434,.046),(s*.110,1.440,.014),.0080,.0070,S,T,'chest',k=.018)# tendons, collar bones
        n='L' if s<0 else 'R';U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d2=nz(H-E);fr=nz(A(0,0,1)-d2*d2[2]);out=nz(np.cross(d2,fr))*(1 if np.cross(d2,fr)[0]*s>0 else -1)
        f.cap(U,E,.048,.040,S,T,'ua'+n,k=.03)
        f.cap(E-d2*.01,H,.0395,.0262,S,T,'fa'+n,k=.02,sz=.94);f.ell(E+d2*.072+out*.010+fr*.004,(.0330,.088,.0360),S,T,'fa'+n,R=axis(d2),k=.022);f.ell(E+d2*.070-out*.012+fr*.006,(.0270,.082,.0330),S,T,'fa'+n,R=axis(d2),k=.018);f.ell(E+d2*.060-fr*.020,(.022,.070,.018),S,T,'fa'+n,R=axis(d2),k=.018)
        for a_,b_,r0,r1 in((fr*.012+out*.020,fr*.012+out*.010,.0075,.0045),(fr*.022-out*.006,fr*.013-out*.004,.0072,.0042),(fr*.018-out*.016,fr*.011-out*.011,.0070,.0042)):f.cap(E+d2*.10+a_*1.25,H-d2*.008+b_*1.25,r0,r1,S,T,'fa'+n,k=.010)# the long tendons to the wrist
        v=[E+d2*t+fr*(.030-.055*t)+out*(.012+.014*math.sin(t*19)) for t in(.085,.125,.165,.205,.238)];f.path(v,[.0026,.0032,.0031,.0028,.0022],S,T,'fa'+n,k=.0045);f.path([v[2],v[2]+d2*.03-out*.020,v[2]+d2*.062-out*.022+fr*-.003],[.0026,.0026,.0018],S,T,'fa'+n,k=.0045)
        f.ell(H-d2*.006+out*.016-fr*.014,(.0085,.011,.0085),S,T,'fa'+n,k=.010)# the knuckle of the wrist
        hand_e.rest(f,o,n,s,mixcol)
    f.cut('ell',(0,1.452,.068),(.013,.016,.018),layer='body',k=.016)
    # ---- the head: heads.py, shaped and painted by eface.py
    g=1.045;c=J['head']+A(0,.0795,.010);q_=heads.shape(eface.FACE);pic,eye,_=heads.picture(eface.FACE,TONE,q_);pic=eface.finish(pic);q0,half,gh,gd=heads.block(q_);f.block=(gd*g,gh*g);f.add(11,c+q0*g,rot(),tuple(half*g),S,T,'head',k=.014)
    r_=rgb_=heads.rgb(eface.FACE['skin'])*A(.97,.93,.92)*255;f.dec=None;f.paint=pic;f.eye=[.0312*g,float(c[1]+.0035*g),float(c[2]+heads.EYE[2]*g),.0127*g];f.mouth=heads.mouth(q_);f.face=dict(q=[1/g,float(c[1]),1/g,float(c[2]+.004*g)],a=eye['a'],op=eye['op'],tilt=eye['tilt'],low=eye['low'],lid=(int(r_[0])<<16)+(int(r_[1])<<8)+int(r_[2]),mouth=list(f.mouth));f.hc,f.hg=c,g
    # the dark ground of the hair, close to the skull: the locks grow out of it (ehair.py)
    P=lambda x,y,z:c+A(x,y,z)*g;r=lambda *v:tuple(q*g for q in v)
    f.ell(P(0,.041,-.012),r(.0800,.0885,.1000),HAIR,HAIRC,'head',layer='hair',k=.01);f.cut('ell',P(0,-.030,.108),r(.0850,.1130,.0790),layer='hair',k=.014);f.cut('box',P(0,-.245,0),(.3,.2,.3),layer='hair',k=.02)
    for s in(-1,1):f.cut('ell',P(s*.088,-.012,.000),r(.020,.034,.022),layer='hair',k=.008)
    # ---- the shirt: one piece with its sleeves, so that nothing opens at the shoulder
    trunk(f,SHIRT,SHC,'shirt',.0155)
    f.cap((0,1.015,0),(0,1.10,0),.128,.121,SHIRT,SHC,'pelvis',layer='shirt',b1='spine',ya=1.02,yb=1.12,sx=1.14,sz=.86,k=.04)
    for s in(-1,1):
        n='L' if s<0 else 'R';U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);d2=nz(H-E);fr=A(0,0,1)
        f.ell(U+d*.01+A(s*-.003,-.008,0),(.0545,.070,.0580),SHIRT,SHC,'ua'+n,layer='shirt',R=axis(d),k=.05);f.cap(U,E,.0565,.0540,SHIRT,SHC,'ua'+n,layer='shirt',k=.040);f.cap(E,E+d2*.085,.0560,.0560,SHIRT,SHC,'fa'+n,layer='shirt',k=.03);f.ell(E-fr*.020+d*-.010,(.046,.058,.046),SHIRT,SHC,'fa'+n,layer='shirt',R=axis(d),k=.03)
        # the cloth gathers over the roll and in the bend of the elbow
        for t,a0,rr in((.030,.3,.0100),(.056,2.2,.0095),(.078,4.0,.0085)):
            X=nz(np.cross(d2,fr));Z=np.cross(X,d2);f.path([E+d2*(t+.010*math.sin(a*2+a0))+(X*math.sin(a+a0)+Z*math.cos(a+a0))*.0585 for a in np.linspace(0,4.2,9)],[.003]+[rr]*7+[.003],SHIRT,SHC,'fa'+n,layer='shirt',k=.014)
        for t,a0,L_ in((.50,.5,3.4),(.66,2.6,3.0),(.80,.9,3.6),(.92,3.4,2.8),(.34,4.2,2.4)):
            X=nz(np.cross(d,fr));Z=np.cross(X,d);f.path([U+d*.3*(t+.10*(a/L_-.5))+(X*math.sin(a+a0)+Z*math.cos(a+a0))*(.0560-.003*t) for a in np.linspace(0,L_,8)],[.002,.0060,.0085,.0095,.0095,.0085,.0060,.002],SHIRT,SHC,'ua'+n,layer='shirt',k=.018)
        # the roll of the sleeve: three turns of cloth, not quite even
        X=nz(np.cross(d2,fr));Z=np.cross(X,d2)
        for j,(t,R_,rr,ti) in enumerate(((.088,.0560,.0120,.10),(.106,.0565,.0128,-.08),(.124,.0535,.0105,.13))):
            f.path([E+d2*(t+ti*.05*math.sin(a+j))+(X*math.sin(a)+Z*math.cos(a))*(R_-.0008*math.sin(3*a+j*2)) for a in np.linspace(0,2*math.pi,19)],[rr+.0016*math.sin(a*2+j) for a in np.linspace(0,2*math.pi,19)],SHIRT,_tone(SHC,.06*(j%2)),'fa'+n,layer='roll'+str(j%2),k=.006)
        # folds from the arm pit across the breast and the back
        for z_,p in((1,[(s*.158,1.372,.070),(s*.110,1.330,.118),(s*.058,1.270,.128)]),(1,[(s*.164,1.345,.064),(s*.126,1.275,.104),(s*.090,1.200,.112)]),(-1,[(s*.160,1.365,-.080),(s*.105,1.310,-.114),(s*.050,1.262,-.112)]),(-1,[(s*.165,1.335,-.070),(s*.130,1.250,-.096),(s*.100,1.170,-.098)])):f.path(p,[.005,.0050,.0015],SHIRT,SHC,'chest',layer='shirt',b1='spine',ya=1.22,yb=1.12,k=.028)
    # cloth drawn in by the belt hangs over it a little
    for i in range(16):a=i/16*6.2832+.2*math.sin(i*2.1);f.cap((math.sin(a)*.128,1.145+.02*math.sin(i*1.7),math.cos(a)*.094),(math.sin(a)*.152,1.062,math.cos(a)*.114),.004,.0125,SHIRT,SHC,'spine',layer='shirt',b1='pelvis',ya=1.12,yb=1.0,k=.020)
    # the slit at the throat, its edge, the lace
    neck(f)
    f.cap((0,1.34,-.046),(0,1.486,-.044),.062,.060,SHIRT,SHC,'chest',layer='shirt',k=.03)# the yoke: the back of the neck stays covered
    # the tails of the shirt below the belt
    y0,r1,r0=.700,.150,.208;skirt(f,y0,1.035,r0,r1,SHIRT,SHC,'tail',t=.0060,sz=.86)
    for i in range(13):a=i/13*6.2832+.25+.12*math.sin(i*3.1);w=.0125+.004*math.sin(i*2.3);f.cap((math.sin(a)*r1*.99,.985,math.cos(a)*r1*.85),(math.sin(a)*r0*1.005,y0-.01,math.cos(a)*r0*.865),.004,w,SHIRT,SHC,'pelvis',layer='tail',b1='skirt',ya=.90,yb=y0+.05,k=.028)
    for s in(-1,1):f.ell((s*.070,.935,-.066),(.094,.100,.084),SHIRT,SHC,'pelvis',layer='tail',k=.045);f.cut('cap',(s*.185,.80,.012),(s*.262,.64,.012),.004,.018,layer='tail',k=.004)# slits at the sides
    f.rag(y0+.006,'tail',amp=.006,f=14)
    # ---- trousers: full, tucked into the boots
    for s in(-1,1):
        n='L' if s<0 else 'R';h,k_,a=J['th'+n],J['sh'+n],J['ft'+n];C=lambda *q,**w:f.cap(*q,LCLOTH,PTC,layer='pants',**w)
        f.cap(h,k_,.085,.066,LCLOTH,PTC,'th'+n,layer='pants',k=.04,sz=1.06);f.ell(h+A(s*.010,-.16,.014),(.061,.17,.060),LCLOTH,PTC,'th'+n,layer='pants',k=.04);f.ell(k_+A(0,.0,.014),(.064,.070,.066),LCLOTH,PTC,'sh'+n,layer='pants',k=.03)
        f.cap(k_,k_+A(s*.002,-.16,-.010),.062,.064,LCLOTH,PTC,'sh'+n,layer='pants',k=.03);f.ell(k_+A(0,-.118,-.006),(.074,.036,.076),LCLOTH,PTC,'sh'+n,layer='pants',k=.02)
        for t,a0 in((.06,.2),(.03,2.4),(-.05,1.2),(-.085,3.6)):f.path([k_+A(math.sin(a_+a0)*.066,t+.014*math.sin(a_*1.5),.006+math.cos(a_+a0)*.070) for a_ in np.linspace(0,3.0,7)],[.002,.007,.009,.010,.009,.007,.002],LCLOTH,PTC,'sh'+n,layer='pants',k=.016)
    f.cap((-.070,.915,0),(.070,.915,0),.108,.108,LCLOTH,PTC,'pelvis',layer='pants',k=.04,sz=.96);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    # ---- the boots: heavy, a broad cuff turned down, straps with buckles, a thick sole
    for s in(-1,1):
        n='L' if s<0 else 'R';k_,a=J['sh'+n],J['ft'+n];b='ft'+n;sh='sh'+n;B=lambda c,r,bn=b,k=.03,**q:f.ell(a+A(s*c[0],c[1],c[2]),r,BOOT,BTC,bn,layer='boot',k=k,**q)
        top=k_+A(s*.001,-.165,-.010);f.cap(top,a+A(0,.055,-.004),.0640,.0500,BOOT,BTC,sh,layer='boot',k=.03,sz=1.04);f.cap(a+A(0,.06,-.004),a+A(0,-.01,-.004),.0500,.0490,BOOT,BTC,b,layer='boot',k=.04)
        B((0,-.040,-.030),(.0430,.046,.0460));f.cap(a+A(0,.004,.008),a+A(s*.006,-.036,.082),.0480,.0400,BOOT,BTC,b,layer='boot',k=.04);B((.010,-.044,.112),(.0490,.0370,.0560),k=.035);B((.012,-.050,.135),(.0420,.0330,.0400),k=.03)
        f.cut('box',a+A(0,-.100,.05),(.12,.026,.20),layer='boot',k=.003)
        # sole and heel
        f.ell(a+A(s*.010,-.0790,.100),(.0540,.0125,.0790),LEATHER,0x1a120c,b,layer='sole',k=.012);f.ell(a+A(s*.002,-.0790,-.022),(.0450,.0125,.0520),LEATHER,0x1a120c,b,layer='sole',k=.030);f.box(a+A(0,-.0800,-.028),(.0410,.0100,.0410),LEATHER,0x1a120c,b,layer='sole',r=.012,k=.006);f.cut('box',a+A(0,-.1390,.05),(.12,.050,.24),layer='sole',k=.002)
        # the turned-down cuff
        f.tube(k_+A(s*.001,-.132,-.010),k_+A(s*.001,-.205,-.011),.0720,.0790,BOOT,_tone(BTC,.22),sh,t=.0060,sz=1.04,layer='cuffb',k=.004)
        f.path([k_+A(s*.001+math.sin(q)*.0715,-.130+.003*math.sin(3*q),-.010+math.cos(q)*.0745) for q in np.linspace(0,2*math.pi,21)],[.0078]*21,BOOT,_tone(BTC,.22),sh,layer='cuffb',k=.006)
        f.cut('cap',k_+A(s*.060,-.235,-.010),k_+A(s*.094,-.165,-.010),.010,.0015,layer='cuffb',k=.003)
        # straps
        for y,rx,rz,ti,bn in((.125,.0580,.0615,.10,sh),(.030,.0565,.0625,.34,b)):
            c_=a+A(0,y-.02,.004+(.010 if bn==b else 0));Rt=rot(ti,0,0);pts=[c_+Rt@A(math.sin(q)*rx,0,math.cos(q)*rz) for q in np.linspace(0,2*math.pi,21)];[f.path([p_+A(0,dy,0) for p_ in pts],[.0052]*21,LEATHER,BELT,bn,layer='bstrap',k=.007) for dy in(-.0055,.0055)]
            q=c_+Rt@A(s*rx*.80,0,rz*.66);R=rot(0,s*.88,0)@rot(ti*.7,0,0);f.box(q,(.0125,.0115,.0022),IRON,0x77736c,bn,R=R,layer='bbk',r=.002,k=0);f.cut('box',q,(.0078,.0070,.010),R=R,layer='bbk',k=.001)
    # ---- the belt: broad, with an iron buckle, its end hanging; a pouch and the knife he made himself
    rx,rz=.1660,.1335;f.tube((0,1.0120,0),(0,1.0560,0),rx,rx,LEATHER,BELT,'pelvis',t=.0042,sz=rz/rx,layer='belt')
    for y in(1.0130,1.0550):f.path([(math.sin(q)*(rx+.0035),y,math.cos(q)*(rz+.0035)) for q in np.linspace(0,2*math.pi,33)],[.0024]*33,LEATHER,_tone(BELT,.18),'pelvis',layer='belt',k=.003)
    z=rz+.0075;f.box((-.004,1.034,z),(.0270,.0285,.0040),IRON,0x8a867e,'pelvis',layer='buckle',r=.005,k=0);f.cut('box',(-.004,1.034,z),(.0175,.0190,.02),layer='buckle',k=.002);f.cap((-.026,1.034,z+.002),(.020,1.034,z+.0035),.0030,.0026,IRON,0x9a968e,'pelvis',layer='tong',k=0)
    f.path([(.030,1.036,z+.001),(.052,1.030,z-.003),(.058,.980,z+.006),(.061,.920,z+.018),(.063,.862,z+.030)],[.0165,.0165,.0160,.0155,.0140],LEATHER,BELT,'pelvis',layer='tongue',k=.004,sz=.26,b1='skirt',ya=.99,yb=.80)
    q=A(.1500,.955,-.052);R=rot(0,1.95,0);f.box(q,(.040,.048,.022),LEATHER,0x3a2416,'pelvis',R=R,layer='pouch',r=.016,k=.004);f.box(q+A(.004,.020,.002),(.042,.026,.0235),LEATHER,0x452c1a,'pelvis',R=R,layer='flap',r=.010,k=.003);f.ell(q+R@A(0,.0,.0262),(.0065,.0065,.004),IRON,0x8a867e,'pelvis',layer='pin',k=0)
    f.cap((-.164,1.025,-.046),(-.186,.860,-.050),.0165,.0090,LEATHER,0x24160d,'pelvis',layer='sheath',k=.003,sz=.55,sx=1.);f.cap((-.1635,1.030,-.046),(-.1560,1.112,-.046),.0100,.0115,WOOD,0x54361e,'pelvis',layer='haft',k=.002,sz=.8);f.ell((-.1555,1.116,-.046),(.0125,.0070,.0110),IRON,0x77736c,'pelvis',layer='pin',k=.002)
    return f
def ribbon(f,pts,nr,w,t,mat,col,bone,layer,**o):
    "a flat strap: pts on its middle, nr the way out at each of them"
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1];d=b-a;L_=np.linalg.norm(d);d=d/L_;n=nr[i]+nr[i+1];n=n-d*(n@d);n/=np.linalg.norm(n);R=np.stack([np.cross(d,n),d,n],1);f.box((a+b)/2,(w,L_/2+.0006,t),mat,col,bone,R=R,r=.0006,layer=layer,**o)
def smooth(p,n,m=40):
    from scipy.interpolate import CubicSpline
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],m);q=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1);k=np.stack([np.interp(t,d,n[:,i]) for i in range(3)],1)
    for _ in range(4):
        for z in(q,k):z[1:-1]=(z[:-2]+2*z[1:-1]+z[2:])/4
    return q,k/np.linalg.norm(k,axis=1,keepdims=True)
def apr():
    "the apron: thick worn hide, a bib on two straps that cross on the back, a long front that wraps the hips, a pocket, rivets"
    g=Fig(91);joints(g);trunk(g,SHIRT,SHC,'shirt',.0165);
    for s in(-1,1):n='L' if s<0 else 'R';g.ell(g.J['ua'+n],(.066,.078,.068),SHIRT,SHC,'ua'+n,layer='shirt',k=.05)
    g.cap((0,1.015,0),(0,1.10,0),.129,.122,SHIRT,SHC,'pelvis',layer='shirt',sx=1.14,sz=.86,k=.04)
    def on(p,d,e):# a point of the shirt seen from p along d, e above it, and the way out there
        p=np.atleast_2d(p).astype(float);d=np.broadcast_to(np.asarray(d,float),p.shape);q=g.snap(p,d).astype(float);h=.004;n=[]
        for x in q:
            v=np.zeros((1,3),np.float32);a=np.ascontiguousarray(x[None],np.float32);lib.normals(a.ctypes.data_as(ctypes.c_void_p),1,v.ctypes.data_as(ctypes.c_void_p));n.append(v[0].astype(float))
        n=np.array(n);return q+n*e,n
    b0,bn=on([(s*x,y,.4) for s in(-1,1) for x,y in((.078,1.385),)],(0,0,-1),.0085)
    S_=[]
    for s in(-1,1):
        pf,nf=on([(s*.078,1.385,.4),(s*.086,1.425,.4),(s*.094,1.455,.4)],(0,0,-1),.0045);pu,nu=on([(s*.097,1.9,.045),(s*.096,1.9,.000),(s*.088,1.9,-.045)],(0,-1,0),.0045);pb,nb=on([(s*.072,1.43,-.4),(s*.040,1.36,-.4),(s*.004,1.285,-.4),(s*-.034,1.21,-.4),(s*-.070,1.135,-.4),(s*-.100,1.040,-.4)],(0,0,1),.0045+(.0025 if s>0 else 0));q_,k_=smooth(np.concatenate([pf,pu,pb]),np.concatenate([nf,nu,nb]));g.on();h_=g.snap(q_+k_*.07,-k_).astype(float);e_=((h_-q_)*k_).sum(1)+.0050+(.0028 if s>0 else 0)*(np.linspace(0,1,len(q_))>.5);e_=np.clip(e_,-.01,.05)
        for _ in range(3):e_[1:-1]=np.maximum(e_[1:-1],(e_[:-2]+2*e_[1:-1]+e_[2:])/4)
        S_.append((q_+k_*e_[:,None],k_))
    f=Fig(91);joints(f)
    # the bib: the breast itself, two thicknesses, cut out like a shield
    trunk(f,HIDE,APC,'bib',.0285,k=.05);f.cap((0,1.0,0),(0,1.10,0),.142,.135,HIDE,APC,'pelvis',layer='bib',b1='spine',ya=1.02,yb=1.12,sx=1.14,sz=.86,k=.04)
    for q in list(f.P):
        if q['op']==0:c=q.copy();c['op']=1;c['k']=.002;r=(1,2) if q['type']==0 else (0,1,2);[c['p'].__setitem__(i,c['p'][i]-.0085) for i in r];f.P.append(c)
    f.cut('box',(0,1.2,-.285),(.6,.9,.300),layer='bib',k=.002)
    for s in(-1,1):f.cut('box',(s*(.078+.020+.30),1.28,0),(.300,.40,.6),R=rot(0,0,s*.20),layer='bib',k=.004)
    f.cut('box',(0,1.402+.30,0),(.6,.300,.6),layer='bib',k=.004);f.cut('box',(0,1.022-.30,0),(.6,.300,.6),layer='bib',k=.001)
    # the long front
    y0,y1,r1,r0=.385,1.052,.1640,.2480;f.tube((0,y1,0),(0,y0,0),r1,r0,HIDE,APC,'pelvis',t=.0042,sz=.86,layer='apron',b1='skirt',ya=.95,yb=.55)
    for i,a in enumerate((-1.25,-.82,-.34,.16,.60,1.08)):f.cap((math.sin(a)*r1,.99,math.cos(a)*r1*.86),(math.sin(a)*r0*1.01,y0-.02,math.cos(a)*r0*.87),.003,(.020,.013,.018,.014,.021,.015)[i],HIDE,APC,'pelvis',layer='apron',b1='skirt',ya=.95,yb=.55,k=.045)
    f.cut('box',(0,.7,-.300+.008),(.6,.6,.300),layer='apron',k=.003);f.rag(y0+.030,'apron',amp=.013,f=9)
    for s in(-1,1):f.cut('cap',(s*.30,.30,.02),(s*.245,.46,.02),.070,.010,layer='apron',k=.006)
    # the belt that holds it at the waist, over the hide
    a_=np.linspace(0,2*math.pi,41);rx,sz=.1715,.868
    f.tube((0,1.0150,0),(0,1.0530,0),rx,rx,LEATHER,0x2e1c10,'pelvis',t=.0042,sz=sz,layer='tie')
    for y in(1.0160,1.0520):f.path([(math.sin(q)*(rx+.0036),y,math.cos(q)*(rx*sz+.0036)) for q in a_],[.0022]*41,LEATHER,_tone(0x2e1c10,.16),'pelvis',layer='tie',k=.003)
    z=rx*sz+.0068;f.box((-.004,1.034,z),(.0240,.0265,.0036),IRON,0x8a867e,'pelvis',layer='tbuckle',r=.005,k=0);f.cut('box',(-.004,1.034,z),(.0155,.0175,.02),layer='tbuckle',k=.002);f.cap((-.024,1.034,z+.002),(.018,1.034,z+.0030),.0028,.0024,IRON,0x9a968e,'pelvis',layer='ttong',k=0)
    f.path([(.026,1.035,z-.001),(.052,1.030,z-.003),(.060,.990,z+.005),(.064,.930,z+.016),(.066,.885,z+.024)],[.0140,.0140,.0135,.0130,.0115],LEATHER,0x2e1c10,'pelvis',layer='tend',k=.004,sz=.26,b1='skirt',ya=.95,yb=.55)
    # the pocket, a patch, straps, rings, rivets, the strings behind
    T_=lambda a,y,e:(lambda t:A(math.sin(a)*(r1+(r0-r1)*t+e),y,math.cos(a)*(r1+(r0-r1)*t+e)*.86))((y1-y)/(y1-y0));R_=lambda a:rot(-.10,a,0)
    f.box(T_(.62,.845,.0125),(.060,.070,.0060),HIDE,_tone(APC,-.10),'pelvis',R=R_(.66),layer='pocket',r=.004,k=.003,bend=3.0,b1='skirt',ya=.95,yb=.55)
    f.box(T_(-.55,.560,.0095),(.048,.056,.0052),HIDE,_tone(APC,-.22),'pelvis',R=R_(-.58)@rot(0,0,.10),layer='patch',r=.004,k=.003,bend=2.4,b1='skirt',ya=.95,yb=.55)
    for (p,n),s in zip(S_,(-1,1)):ribbon(f,p,n,.0150,.0026,LEATHER,0x3b2516,'chest','strap'+('a' if s<0 else 'b'),k=.0008,b1='spine',ya=1.20,yb=1.08)
    for s,p,n in((-1,b0[0],bn[0]),(1,b0[1],bn[1])):
        R=np.stack([nz(np.cross(A(0,1,0),n)),nz(np.cross(n,np.cross(A(0,1,0),n))),n],1);f.tor(p+n*.0045,.0135,.0026,IRON,0x8a867e,'chest',R=R@rot(1.5708,0,0),layer='ring',k=0);f.ell(p+n*.002+A(0,-.026,0),(.0052,.0052,.0032),IRON,0x8a867e,'chest',R=R,layer='rivet',k=0)
    for s in(-1,1):
        for y in(.800,.895):f.ell(T_(.62+s*.27,y if y<.85 else .905,.0200),(.0042,.0042,.0042),IRON,0x8a867e,'pelvis',layer='rivet',k=0,b1='skirt',ya=.95,yb=.55)
    return f
ss_=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
if __name__=='__main__':
    import time;from PIL import Image;fine();t=time.time();import sys;f=apr() if sys.argv[1:]==['apr'] else body();print('built',time.time()-t,len(f.P),len(f.L))
    a=[f.view(300,560,y,.05,(0,.93,0),.98) for y in(.0,.7,3.5)];Image.fromarray(np.concatenate(a,1)).save('/tmp/v.png');print(time.time()-t)
