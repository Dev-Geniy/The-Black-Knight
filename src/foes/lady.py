# the woman who stands by the throne: skin, long dark hair, studded leather, two short swords.  Own sculpture, made of the same clay as the ninjas.
# L is her left hand (+x), she looks along +z; metres, 1.74 tall without the soles
import clay,os;from clay import *;lib.soft(ctypes.c_float(1));lib.king(2,ctypes.c_float(.0007),ctypes.c_float(.0034))
SKN,HR=28,29;CLOTH=27;STEEL=clay.BLACK
TONE=0xcb9168;LIPC=0xa9615c;HC=0x26130f;LE=0x46301f;LD=0x2b1d14;LX=0x5a3f29;ED=0x8d8a86;SIL=0x9a9c9e;GO=0xb58a3c;BLD=0xb4bcc8
SIDE='cla ua fa ha pau pa2 sw th sh ft toe ey lid'.split()
BN='hips spine chest neck head jaw'.split()+[s+n for n in'LR' for s in SIDE]+'hb1 hb2 hb3 hfL hgL hfR hgR glL glR fiL fjL tbL fiR fjR tbR'.split();BI=clay.BI;BI.clear();BI.update({n:i for i,n in enumerate(BN)})
HD=A(0,1.628,.004)
J={'hips':A(0,.945,0),'spine':A(0,1.07,-.004),'chest':A(0,1.215,-.012),'neck':A(0,1.452,-.026),'head':A(0,1.545,-.008),'jaw':HD+A(0,-.012,.012)}
PAR=dict(hips=None,spine='hips',chest='spine',neck='chest',head='neck',jaw='head',hb1='head',hb2='hb1',hb3='hb2',hfL='head',hgL='hfL',hfR='head',hgR='hfR')
J.update(hb1=A(0,1.60,-.085),hb2=A(0,1.42,-.125),hb3=A(0,1.26,-.135),hfL=A(.078,1.60,.01),hgL=A(.092,1.45,.035),hfR=A(-.078,1.60,.01),hgR=A(-.092,1.45,.035))
EY=lambda s:HD+A(s*.0312,.0035,.0735)
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
for n,s in(('L',1),('R',-1)):
    d=A(s*.42,-.907,0);d/=np.linalg.norm(d);U=A(s*.158,1.405,-.022);E=U+d*.268;H=E+(d+A(0,0,.05))/np.linalg.norm(d+A(0,0,.05))*.238
    J.update({'cla'+n:A(s*.03,1.4,-.01),'ua'+n:U,'fa'+n:E,'ha'+n:H,'pau'+n:U+A(-s*.012,.02,0),'pa2'+n:U.copy(),'sw'+n:H+d*.068+A(-s*.907,-.42,0)*.026,'th'+n:A(s*.086,.905,0),'gl'+n:A(s*.086,.905,0),'sh'+n:A(s*.101,.495,.012),'ft'+n:A(s*.107,.092,-.018),'toe'+n:A(s*.118,.03,.088),'ey'+n:EY(s),'lid'+n:EY(s),'fi'+n:H+d*.079+A(-s*.907,-.42,0)*-.003,'fj'+n:H+d*.079+nz(d*.62+A(-s*.907,-.42,0)*.78)*.035,'tb'+n:H+d*.03+A(0,0,.031)+A(-s*.907,-.42,0)*.006})
    PAR.update({'cla'+n:'chest','ua'+n:'cla'+n,'fa'+n:'ua'+n,'ha'+n:'fa'+n,'pau'+n:'cla'+n,'pa2'+n:'cla'+n,'sw'+n:'ha'+n,'th'+n:'hips','gl'+n:'hips','sh'+n:'th'+n,'ft'+n:'sh'+n,'toe'+n:'ft'+n,'ey'+n:'head','lid'+n:'head','fi'+n:'ha'+n,'fj'+n:'fi'+n,'tb'+n:'ha'+n})
P={}
def piece(name,k=1.0,h=.004):
    f=Fig(len(P)+1);f.J=J;P[name]=(f,k,h);return f
def face(n,up=(0,1,0)):z=nz(n);y=np.array(up,float);y=nz(y-z*(y@z));return np.stack([np.cross(y,z),y,z],1)
def along(a,b,n):y=nz(np.array(a,float)-np.array(b,float));n=np.array(n,float);z=nz(n-y*(n@y));return np.stack([np.cross(y,z),y,z],1)
def oval(c,rx,rz,a0=0,a1=6.2832,n=24,y=lambda a:0):c=np.asarray(c,float);return [c+A(math.sin(a)*rx,y(a),math.cos(a)*rz) for a in np.linspace(a0,a1,n+1)]
def ray(names,p,d):# where a ray first meets the pieces already made
    p=np.asarray(p,float).reshape(-1,3);d=np.broadcast_to(nz(d),p.shape).copy() if np.ndim(d)==1 else d/np.linalg.norm(d,axis=1,keepdims=True);o=np.full(len(p),9.)
    for n in names:q=P[n][0].snap(p,d);t=((q-p)*d).sum(1);o=np.where((q[:,0]<1e8)&(t<o),t,o)
    return p+d*o[:,None],o<9
def lie(names,p,out,n=18,far=.2):# a line that lies on what is under it; out: which way it looks, one for all or one for each point
    p=np.asarray(p,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],n);ip=lambda q:np.stack([np.interp(t,d,q[:,i]) for i in range(3)],1);w=ip(p);o=np.broadcast_to(nz(out),w.shape) if np.ndim(out)==1 else ip(np.asarray(out,float));o=o/np.linalg.norm(o,axis=1,keepdims=True);q,ok=ray(names,w+o*far,-o);return q[ok],o[ok]
TH=0x86694a# waxed thread
def stitch(f,q,u,b,layer='st',step=.0078,l=.0046,r=.00085,k=0,col=TH,**o):# a seam: short slanting threads along a line that lies on the leather; u: which way the leather looks
    q=np.asarray(q,float);u=np.broadcast_to(np.asarray(u,float),q.shape);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=int(d[-1]/step);ip=lambda a,t:A(*[np.interp(t,d,a[:,i]) for i in range(3)])
    for i in range(n):t=(i+.5)*step;a=ip(q,t-l/2);c=ip(q,t+l/2);w=nz(ip(u,t));x=nz(np.cross(w,c-a))*.0007;f.cap(a+x-w*r*.35,c-x-w*r*.35,r,r,CLOTH,col,b,layer=layer,k=k,**o)
def belt(f,names,p,out,w,b,col=LE,t=.0032,gap=.0025,edge=True,layer='strap',n=18,far=.2,**o):# a flat strap with sewn edges
    q,u=lie(names,p,out,n,far);q=q+u*gap
    for i in range(len(q)-1):
        a,c=q[i],q[i+1];R=along(c,a,u[i]+u[i+1]);f.box((a+c)/2,(w,np.linalg.norm(c-a)/2+.004,t),LEATHER,col,b,R=R,r=.002,layer=layer,k=.004,**o)
    if edge:
        for s in(-1,1):f.path([q[i]+along(q[min(i+1,len(q)-1)],q[max(i-1,0)],u[i])@A(s*w*.86,0,t*.75) for i in range(len(q))],[.0016]*len(q),LEATHER,LX,b,layer=layer,k=.0015,**o)
        if w>.0115:
            for s in(-1,1):stitch(f,[q[i]+along(q[min(i+1,len(q)-1)],q[max(i-1,0)],u[i])@A(s*w*.60,0,t+.0002) for i in range(len(q))],u,b,**{k_:v_ for k_,v_ in o.items() if k_ in('b1','ya','yb')})
    return q,u
def studs(f,pts,b,r=.0042,col=ED,layer='stud'):
    for p in pts:f.ell(p,(r,r,r),STEEL,col,b,layer=layer,k=0)

def body():
    f=piece('body',1.55,.0034);S=dict(layer='b');T=TONE
    e=lambda c,r,b,R=None,k=.05,**o:f.ell(c,r,SKN,T,b,R=R,k=k,**S,**o);c_=lambda a,b,r1,r2,bn,k=.04,**o:f.cap(a,b,r1,r2,SKN,T,bn,k=k,**S,**o)
    e((0,1.265,-.018),(.116,.15,.088),'chest',b1='spine',ya=1.2,yb=1.1);c_((0,1.18,-.013),(0,1.055,-.006),.091,.090,'spine',sx=1.06,sz=.76,b1='hips',ya=1.09,yb=.99,k=.06)
    e((0,.930,-.010),(.155,.098,.088),'hips',k=.07);c_((-.108,1.392,-.026),(.108,1.392,-.026),.045,.045,'chest',k=.05)
    c_((0,1.4,-.032),(0,1.56,-.006),.052,.047,'chest',b1='neck',ya=1.43,yb=1.5,k=.045)
    for s,n in((1,'L'),(-1,'R')):
        c_((s*.025,1.475,-.034),(s*.128,1.415,-.03),.029,.027,'chest',k=.05)
        e((s*.064,.892,-.070),(.078,.084,.078),'gl'+n,k=.034,b1='th'+n,ya=.84,yb=.76);e((s*.108,.925,-.022),(.050,.072,.062),'hips',k=.05,b1='gl'+n,ya=.95,yb=.88);e((s*.066,1.282,.052),(.058,.062,.056),'chest',k=.045,R=rot(.1,s*.25,0))
        c_((s*.018,1.417,.028),(s*.128,1.426,.0),.0065,.007,'chest',k=.018)# collarbones
        e((s*.062,1.33,-.085),(.06,.075,.026),'chest',R=rot(-.1,s*-.35,s*.2),k=.05)# shoulder blades
        c_((s*.02,1.3,-.098),(s*.024,1.03,-.071),.016,.018,'chest',b1='spine',ya=1.2,yb=1.1,k=.05);c_((s*.022,1.18,.058),(s*.024,1.0,.064),.014,.012,'spine',b1='hips',ya=1.06,yb=.98,k=.06)# along the spine; the belly
        T_,K,F=J['th'+n],J['sh'+n],J['ft'+n]
        c_(T_+A(s*.008,-.03,.004),K+A(0,.035,-.004),.082,.0405,'gl'+n,b1='th'+n,ya=.90,yb=.80,k=.05);e(T_+A(s*.013,-.14,.018),(.066,.165,.060),'th'+n,k=.05);e(T_+A(0,-.17,-.028),(.056,.15,.05),'th'+n,k=.05);e(K+A(s*-.016,.082,.014),(.021,.042,.021),'th'+n,k=.035)
        w=dict(b1='sh'+n,ya=.53,yb=.46)
        c_(K+A(0,.02,-.004),F+A(0,.0,.0),.0385,.0265,'th'+n,k=.035,**w);e(K+A(0,.006,.026),(.0205,.0245,.0155),'th'+n,k=.020,**w);c_(K+A(0,-.022,.026),K+A(0,-.052,.024),.0085,.0095,'th'+n,k=.018,**w)# the kneecap, its cord and the knob of the shin
        # behind: the hollow of the knee between two cords, the two heads of the calf, the inner one lower and fuller, the heel cord
        f.cut('ell',K+A(0,.002,-.056),(.0155,.036,.0190),layer='b',k=.034)
        for q,x in((1,.0225),(-1,-.0215)):c_(K+A(s*x*1.05,.095,-.034),K+A(s*x,-.018,-.0275),.0085,.0058,'th'+n,k=.016,**w)
        e(K+A(s*-.0215,-.124,-.0320),(.0300,.084,.0345),'sh'+n,k=.020,R=rot(.05,0,s*.05));e(K+A(s*.0235,-.108,-.0290),(.0285,.078,.0315),'sh'+n,k=.020,R=rot(.05,0,s*-.05));e(K+A(0,-.19,-.020),(.031,.085,.028),'sh'+n,k=.035);c_(K+A(0,-.23,-.040),F+A(0,.03,-.028),.0125,.0085,'sh'+n,k=.03)
        c_(K+A(s*-.004,-.07,.024),K+A(s*-.002,-.27,.012),.0125,.0105,'sh'+n,k=.03)
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);d2=nz(H-E)
        e(U+d*.03+A(s*.004,.004,0),(.043,.066,.046),'ua'+n,R=axis(d),k=.04,b1='cla'+n,ya=1.4,yb=1.47);c_(U,E,.038,.0315,'ua'+n,k=.035);e(U+d*.135+A(0,0,.013),(.029,.07,.029),'ua'+n,R=axis(d),k=.035);e(U+d*.12+A(0,0,-.015),(.028,.08,.027),'ua'+n,R=axis(d),k=.035)
        c_(E,H,.0325,.0215,'ua'+n,b1='fa'+n,ya=E[1]+.025,yb=E[1]-.025,k=.03);e(E+d2*.07+A(s*.006,0,.002),(.031,.075,.033),'fa'+n,R=axis(d2),k=.03);e(E+A(0,0,-.022),(.014,.018,.012),'ua'+n,b1='fa'+n,ya=E[1]+.02,yb=E[1]-.02,k=.025)
        if FACE['notch']:f.cut('cap',(s*.012,1.44,.03),(0,1.415,.04),.008,.006,layer='b',k=.02)
        # the legs of one who runs and rides: the long muscles of the thigh stand apart, the drops over the knee, two cords behind
        e(T_+A(s*.045,-.20,.018),(.030,.135,.040),'th'+n,k=.022);e(K+A(s*.022,.112,.018),(.019,.058,.020),'th'+n,k=.022);e(K+A(s*-.024,.096,.015),(.0185,.042,.020),'th'+n,k=.020);e(T_+A(s*.026,-.215,-.045),(.025,.150,.026),'th'+n,k=.036);e(T_+A(s*-.020,-.220,-.042),(.024,.150,.026),'th'+n,k=.036)
        # where the blood is near the skin it is redder
        for q,r_ in((K+A(0,.006,.048),.030),(E+A(0,0,-.036),.024),(U+A(s*.02,.02,.02),.045),(T_+A(s*.05,-.25,.05),.060)):f.spot(q,r_,0xb4603f,.16,.5,.5)
    f.cut('cap',(0,1.2,.085),(0,1.05,.0855),.0035,.003,layer='b',k=.03);f.cut('cap',(0,1.38,-.13),(0,1.02,-.112),.009,.012,layer='b',k=.035);f.cut('ell',(0,1.028,.0765),(.0055,.0085,.012),layer='b',k=.008);f.spot((0,1.028,.071),.012,0x6a3a28,.5,.6,.2)
    if FACE['boots']:f.cut('box',(0,.025,0),(.4,.215,.3),layer='b',k=.002)# nothing of her is under the boots
    for s in(-1,1):f.cut('cap',(s*.062,1.15,.070),(s*.075,1.0,.062),.0012,.001,layer='b',k=.05)

# what makes a face her own; another woman of the same clay may have other numbers
FACE=dict(chin=(-.0915,.0685,.0132,.0108,.0118),jaw=1,cheek=1,full=1,nose=1,tip=0,lip=1,lips=0x5c2228,iris=0x3c4c54,brow=0x2e1c13,arch=0,soft=0,smile=0,notch=True,bold=1,lid=0x5b3a33,paint=True,open=1,lift=0,boots=True,rest=-.03)
def head():
    f=piece('head',4.6,.0019);Z=FACE;c=HD;Q=lambda x,y,z:c+A(x,y,z);S=dict(layer='b')
    e=lambda p,r,b='head',R=None,k=.02,**o:f.ell(p,r,SKN,TONE,b,R=R,k=k,**S,**o);cp=lambda a,b,r1,r2,k=.012,bn='head',col=TONE,**o:f.cap(a,b,r1,r2,SKN,col,bn,k=k,**S,**o)
    e(Q(0,.034,-.016),(.0705,.084,.092),k=.03);e(Q(0,.010,.018),(.0590,.076,.063),k=.03);e(Q(0,.046,.04),(.049,.036,.036),k=.03)# skull, face, forehead
    f.cap(A(0,1.45,-.03),A(0,1.57,-.006),.0455,.0415,SKN,TONE,'neck',b1='head',ya=1.5,yb=1.565,k=.018,**S)
    e(Q(0,-.060,.030),(.036,.037,.039),k=.026);e(Q(0,Z['chin'][0],Z['chin'][1]),Z['chin'][2:],k=.022)# jaw, chin
    for s in(-1,1):
        cp(Q(s*.0440,-.040,.002),Q(s*.0110,-.0875,.0555),.0140*Z['jaw'],.0104*Z['jaw'],k=.034)# the line of the jaw
        cp(Q(s*.0365,-.013,.0590),Q(s*.0555,-.002,.022),.0125*Z['cheek'],.0115*Z['cheek'],k=.028)# cheekbone
        e(Q(s*.0245,-.044,.050),(.0172*Z['full'],.028,.0172*Z['full']),k=.028);e(Q(s*.0475,-.022,.012),(.0115,.032,.032),k=.025)
        cp(Q(s*.012,.0205,.0805),Q(s*.048,.0245,.059),.0068,.0060,k=.014)# brow
        f.cut('ell',Q(s*.0315,.0088,.094),(.0180,.0080,.0165),k=.010,layer='b')# socket
        e(Q(s*.0735,-.004,-.006),(.0075,.0265,.0165),R=rot(0,s*.38,s*-.12),k=.008);f.cut('ell',Q(s*.081,-.001,.0),(.0045,.0145,.0075),k=.004,layer='b')
        f.spot(Q(s*.044,-.02,.066),.022,0xb8604a,.14,.5,.5);Z['paint'] and f.spot(Q(s*.0335,.0165,.082),.0135,0x1c0f0c,.85,.5,.3);f.spot(Q(s*.036,-.004,.08),.0080,0x7a4a3c,.06,.5,.3);f.spot(Q(s*.034,-.0165,.077),.0135,0xd2a07e,.75,.5,.2)
    # nose
    e(Q(0,-.040,.066),(.0195,.024,.0195),k=.016);cp(Q(0,.019,.0785),Q(0,-.0275,.0975),.0049,.0054,k=.011);e(Q(0,-.0322+Z['tip'],.0985),(.0067*Z['nose'],.0062*Z['nose'],.0074),k=.006)
    for s in(-1,1):
        e(Q(s*.0078,-.0345,.0905),(.0050,.0049,.0063),k=.005);f.cut('ell',Q(s*.0050,-.0402,.0945),(.0026,.0022,.0040),k=.002,layer='b');f.spot(Q(s*.0050,-.0392,.0945),.0045,0x2a100c,.85,.7,.1)
    # mouth: the mound, the furrow above it, two lips and the line between them
    e(Q(0,-.0635,.0675),(.0240,.0185,.0165),k=.016);f.cut('cap',Q(-.009,-.0818,.0925),Q(.009,-.0818,.0925),.004,.004,k=.012,layer='b')
    on=lambda pts,g:[q+A(0,0,g) for q in ray(['head'],[Q(x,y,.2) for x,y in pts],(0,0,-1))[0]]
    lipu,lipl=[],[];xs=np.linspace(-1,1,17);up=on([(x*.0192,-.0624+Z['smile']*x*x+.0036*math.cos(x*1.57)-.0014*math.exp(-(x/.14)**2)) for x in xs],-.0008);lo=on([(x*.0175,-.0652+Z['smile']*x*x-.0048*math.cos(x*1.57)) for x in xs],-.0010);seam=on([(x*.0192,-.0640+Z['smile']*x*x+.0006*math.cos(x*4.7)) for x in xs],.0006)
    f.path(up,[.0006+.0022*Z['lip']*(1-abs(x)**2.0) for x in xs],SKN,LIPC,'head',layer='lip',k=.0024);f.path(lo,[.0006+.0033*Z['lip']*(1-abs(x)**2.0) for x in xs],SKN,LIPC,'head',layer='lip',k=.0024)
    f.path([q-A(0,0,.0012) for q in seam],[.0006+.0016*(1-abs(x)**3) for x in xs],SKN,Z['lips'],'head',layer='lip',k=.0008)
    for q in seam[1:-1]:f.spot(q-A(0,0,.0008),.0021,0x30100f,.75,.6,.05)
    # eyes: the ball, the iris and the pupil turn on their own; the lids close over them
    R_=.0137
    for n,s in(('L',1),('R',-1)):
        o=EY(s);Rl=rot(0,s*.12,s*.16);e(o,(R_+.0017,)*3,k=.007);f.cut('ell',o+Rl@A(s*.0005,.0022,R_*1.02),(.0166,.0073*Z['open'],.0125),R=Rl,k=.0008,layer='b')
        f.spot(o+A(-s*.0148,-.002,.0085),.0032,0x9a4a40,.7,.4,.1)
        for t in np.linspace(-1,1,13):f.spot(o+Rl@A(t*.0156,.0042*(1-t*t)**.5,R_+.0014-.0055*t*t),.0022,0x120807,.8 if Z['paint'] else .55,.7,.05)
    for s in(-1,1) if Z['paint'] else ():
        o=EY(s);Rl=rot(0,s*.12,s*.16)
        for t in np.linspace(-1,1,11):
            f.spot(o+Rl@A(t*.0175,.0068*(1-t*t)**.5+.0012,R_-.0045*t*t),.0062,0x2a1512,.62,.6,.6);f.spot(o+Rl@A(t*.0165,-.0062*(1-t*t)**.5-.0006,R_-.0050*t*t),.0046,0x2a1512,.50,.6,.6)
        for t in np.linspace(0,1,7):f.spot(o+Rl@A(s*(.0165+.0125*t),.0022+.0046*t,R_*(.70-.62*t)),.0036*(1-.65*t),0x140909,.62*(1-.5*t),.6,.3)# a wing at the outer corner
    P_=[(x,y+Z['lift']+Z['arch']*math.sin(i*.785)+Z['soft']*(1-i/2)) for i,(x,y) in enumerate([(.0095,.0098),(.020,.0138),(.032,.0184),(.043,.0208),(.0535,.0180)])]
    for s in(-1,1):
        q=on([(s*np.interp(t,range(5),[a for a,_ in P_]),np.interp(t,range(5),[b for _,b in P_])) for t in np.linspace(0,4,34)],0.0);f.path(q,[.0006+.0012*Z['bold']*math.sin(min(1,(1-i/34)*1.25)*1.57)*(.6+.4*min(1,i/7)) for i in range(34)],HR,Z['brow'],'head',layer='brow',k=.002)
    g=piece('eyes',2.2,.0014)
    for n,s in(('L',1),('R',-1)):
        o=EY(s);b='ey'+n;g.ell(o,(R_,R_,R_),HORN,0xb5aca3,b,layer='w'+n,k=0);g.ell(o+A(0,0,R_*.80),(.0066,.0066,.0038),HORN,FACE['iris'],b,layer='i'+n,k=0);g.ell(o+A(0,0,R_*.93),(.0031,.0031,.0022),HORN,0x040303,b,layer='p'+n,k=0)
    g=piece('lids',2.0,.0012)
    for n,s in(('L',1),('R',-1)):
        o=EY(s);b='lid'+n;R=rot(FACE['rest'],0,s*.16);r=R_+.0021;g.dome(o,(r,r,r),.0031,SKN,FACE['lid'],b,R=R,t=.0011,layer='l'+n,k=0)
        l=[o+R@A(math.sin(a)*(r+.0006),.0031,math.cos(a)*(r+.0006)) for a in np.linspace(-1.12,1.12,25)];g.path(l,[.0005+.0004*math.sin((i+1)/26*math.pi) for i in range(25)],HR,0x0c0706,b,layer='e'+n,k=.0006)
        for i in range(13):a=-.95+i*.158;p=o+R@A(math.sin(a)*(r+.0008),.0031,math.cos(a)*(r+.0008));q=p+R@A(math.sin(a)*.0030+s*.0012,.0014,math.cos(a)*.0040);g.cap(p,q,.0006,.00035,HR,0x0c0706,b,layer='e'+n,k=.0008)

GUIDES=[]# the line of every lock: the ribbons of single hairs are laid along them in the game (ladyhair.js)
def hair():# locks from the parting: over the skull, then down; a cap under them so that no skin is seen
    f=piece('hair',3.6,.0028);c=HD;R=np.random.RandomState(11);L=dict(layer='h');px=.012
    f.ell(c+A(0,.040,-.022),(.0775,.0865,.0955),HR,HC,'head',k=.006,**L);f.cut('ell',c+A(0,-.028,.085),(.0655,.106,.068),layer='h',k=.008);f.cut('box',c+A(0,-.235,0),(.3,.2,.3),layer='h',k=.01)
    f.path([c+A(0,.0,-.085),c+A(0,-.1,-.105),c+A(0,-.17,-.115),c+A(0,-.23,-.118)],[.055,.058,.045,.018],HR,HC,'hb1',b1='hb2',ya=1.5,yb=1.4,sx=1.25,sz=.5,k=.02,**L)
    for s,n in((1,'L'),(-1,'R')):f.path([c+A(s*.052,.01,-.05),c+A(s*.066,-.08,-.055),(s*.082,1.47,-.052),(s*.088,1.38,-.05),(s*.086,1.30,-.045)],[.026,.024,.022,.018,.008],HR,HC,'hb1',b1='hb2',ya=1.52,yb=1.40,k=.012,**L)
    def strand(pts,r0,b1,b2,ya,yb,wave=.006,col=HC,tip=.62,k=.0012,start=.55,shade=False):
        q=np.array([np.asarray(x,float) for x in pts]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(12,int(d[-1]/.026));t=np.linspace(0,d[-1],n);q=np.stack([np.interp(t,d,q[:,i]) for i in range(3)],1)
        for _ in range(3):q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4
        ph=R.rand()*6.3;u=np.clip((t/d[-1]-.35)/.65,0,1);q[:,0]+=wave*u*np.sin(u*8+ph);q[:,2]+=wave*.7*u*np.cos(u*7+ph)
        rs=[r0*(start+(1.15-start)*math.sin(min(1,i/6)*1.57))*(1 if i<n*tip else max(.1,1-((i/n-tip)/(1-tip))**1.6)) for i in range(n)]
        GUIDES.append((q.copy(),r0,b1,b2,ya,yb))
        if shade and FACE['paint']:# the skin lies in the shade of the lock that frames it
            h=[a for a in q if a[1]>HD[1]-.03 and a[2]>HD[2]+.02];g,ok_=ray(['head'],[a+A(0,0,.1) for a in h],(0,0,-1))
            for a,o_ in zip(g,ok_):
                if o_:P['head'][0].spot(a,.0125,0x5a2c1c,.30,.55,.1)
        m_=max(5,int((q[:,1]>1.475).sum()));f.path(q[:m_],[x*.80*min(1,.25+(m_-1-i)*.25) for i,x in enumerate(rs[:m_])],HR,col,b1,b1=b2,ya=ya,yb=yb,sz=.55,k=k,**L)
    def crown(a,z0=0,m=7,e=1.62):# down the skull from the parting; a: 0 ahead, pi back
        o=[]
        for t in np.linspace(0,1,m):th=t*e+.05;o.append(c+A(px*(1-t),.040,-.022+z0*(1-t)**1.5)+A(math.sin(a)*math.sin(th),math.cos(th),math.cos(a)*math.sin(th))*A(.0855,.0935,.1025)*(1+.02*math.sin(t*3.1)))
        return o
    cl_=lambda:[HC,0x2c1612,0x1f0f0d,0x321a16][R.randint(4)]
    for i in range(28):# the back
        u=(i+.5)/28*2-1;a=math.pi+u*1.5;x=u*.108;lo=1.19-.05*R.rand()+.05*u*u;w=1-u*u
        strand(crown(a,.03*(1-abs(u)))+[(x*1.0,1.50,-.094-.042*w),(x*1.05,1.36,-.121-.026*w),(x*.8+.01*R.randn(),lo,-.118-.02*w+.008*R.randn())],.0125+.003*R.rand(),'hb1','hb2',1.52,1.36,col=cl_())
    for i in range(13):# a second row under them, longer
        u=(i+.5)/13*2-1;x=u*.085;strand([(x*.6,1.63,-.055),(x*.95,1.57,-.095),(x*1.1,1.48,-.128),(x*1.1,1.33,-.146),(x,1.16-.04*R.rand(),-.135)],.0125,'hb2','hb3',1.36,1.2,col=cl_())
    for s,n in((1,'L'),(-1,'R')):
        for i in range(8):# the sides: from the parting over the temple, before the ear and down on the breast
            u=i/7;z=.052-.062*u;out=.0785+.005*math.sin(u*3)
            strand([c+A(px,.1275-.002*u,.024-.03*u),c+A(px+s*.024,.121,.036-.035*u),c+A(s*.055,.094,z-.004),c+A(s*.0745,.05,z-.002),c+A(s*out,.0,z-.006),c+A(s*(out+.002),-.055,z-.012),(s*(.083+.022*u),1.50,.052-.052*u),(s*(.087+.03*u),1.40,.074-.055*u),(s*(.085+.03*u+.006*R.randn()),1.27+.03*R.rand()+.035*u,.092-.05*u)],.0098+.003*R.rand(),'hf'+n,'hg'+n,1.53,1.41,col=cl_(),start=.6)
        for i in range(9):# the crown between them and the back
            a=s*(1.05+i*.09);u=i/8;strand(crown(a,.03)+[(s*(.098-.004*u),1.50,-.02-.035*u),(s*(.112-.005*u),1.40,-.035-.05*u),(s*.105,1.27+.04*R.rand(),-.06-.04*u)],.0115,'hb1','hb2',1.52,1.36,col=cl_())
    if FACE['paint']:# a short layer that goes with the head: when the long locks swing apart, hair is seen between them and not the bare form
        for i in range(18):
            u=(i+.5)/18*2-1;a=math.pi+u*1.75;q=[c+(p-c)*.955 for p in crown(a,.03*(1-abs(u)),6,1.5)];x=math.sin(a)
            strand(q+[(x*.074,1.565,-.012+math.cos(a)*.078),(x*.070,1.50,-.022+math.cos(a)*.074),(x*.066,1.435+.02*R.rand(),-.030+math.cos(a)*.074)],.0120,'head','hb1',1.47,1.40,col=cl_())
    hx=.020
    for i in range(20):# the great lock: from the parting on her left, down over the brow and the right eye, and back past the cheek
        u=i/19;e=[(hx-.004*u,.098+.022*u),(-.002-.018*u,.066+.046*u),(-.026-.026*u,.026+.062*u),(-.050-.022*u,-.012+.070*u),(-.068-.012*u,-.046+.066*u)]
        q,ok=ray(['head'],[c+A(x*.97,y,.2) for x,y in e],(0,0,-1));lift=(.0125,.0165,.0175,.0155,.0115);z=[a[2]+l if g and a[2]>c[2]-.02 else c[2]+.02 for a,g,l in zip(q,ok,lift)];z=[min(b,c[2]+.100) for b in z];z[4]=max(z[4],c[2]+.048-.040*u);z[3]=max(z[3],c[2]+.066-.032*u)
        pt=[c+A(hx+.002,.121+.004*u,.030-.022*u)]+[A(c[0]+x,c[1]+y,b) for (x,y),b in zip(e,z)]
        strand(pt+[c+A(-.0785-.008*u,-.095+.03*u,.030-.036*u),(-(.086+.016*u),1.47,.040-.045*u),(-(.090+.022*u),1.38,.062-.05*u),(-(.088+.022*u),1.27+.03*R.rand(),.075-.05*u)],.0088,'head','hgR',1.52,1.42,wave=.004,col=cl_(),start=.7,k=.0014,shade=i<4)
    for i in range(7):# the other side of the parting frames the left cheek
        u=i/6;strand([c+A(hx,.121+.003*u,.034-.02*u),c+A(hx+.004+.010*u,.101+.012*u,.0715-.020*u),c+A(.041+.011*u,.074+.014*u,.0745-.022*u),c+A(.0665+.007*u,.030+.01*u,.054-.020*u),c+A(.0765+.006*u,-.03,.036-.014*u),(.081+.010*u,1.52,.036-.02*u),(.088+.014*u,1.40,.066-.03*u),(.088+.012*u,1.27+.03*R.rand(),.088-.03*u)],.0088,'hfL','hgL',1.53,1.41,wave=.004,col=cl_(),start=.7,k=.0014,shade=i<4)

# the hand closed on the grip; the fingers have joints of their own and open in the game
def hand(n,s,grip=True):
    f=piece('hand'+n,1.8,.0024);U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=nz(E-U);fr=A(0,0,1);inn=nz(A(-s*.907,-.42,0));b='ha'+n;S=dict(layer='b')
    f.cap(H-D*.02,H+D*.02,.0225,.0215,SKN,TONE,b,b1='fa'+n,ya=H[1]-.01,yb=H[1]+.02,k=.012,sx=.9,**S);f.ell(H+D*.045-inn*.003,(.0135,.042,.034),SKN,TONE,b,R=axis(D),k=.016,**S);f.ell(H+D*.026+fr*.02+inn*.006,(.0115,.026,.016),SKN,TONE,b,R=axis(D),k=.012,**S)
    for i in range(4):
        p0=H+D*.079+fr*(.0265-.0175*i)-inn*.003;L=(.0345,.038,.0355,.029)[i];p1=p0+nz(D*.62+inn*.78)*L;p2=p1+nz(-D*.42+inn*.9)*L*.62;p3=p2+nz(-D*.95-inn*.2)*L*.55
        f.cap(p0,p1,.0089,.0080,SKN,TONE,'fi'+n,layer='f%d'%i,k=.003);f.cap(p1,p2,.0079,.0072,SKN,TONE,'fj'+n,layer='f%d'%i,k=.003);f.cap(p2,p3,.0071,.0058,SKN,TONE,'fj'+n,layer='f%d'%i,k=.003);f.ell(p0-inn*.0035,(.0088,.0085,.0072),SKN,TONE,b,R=along(H,H+D,-inn),layer='f%d'%i,k=.006)
    t0=H+D*.03+fr*.031+inn*.006;t1=t0+nz(D*.62+fr*.28+inn*.75)*.036;t2=t1+nz(D*.55-fr*.45+inn*.35)*.027;f.cap(t0,t1,.0112,.0092,SKN,TONE,'tb'+n,k=.01,**S);f.cap(t1,t2,.0092,.0068,SKN,TONE,'tb'+n,k=.004,**S)
    if grip:f.cap(H-D*.012,H+D*.052,.0265,.0195,LEATHER,LD,b,sx=.74,sz=1.72,layer='g',k=.004,b1=None);f.path([H+D*.055-inn*.0+(A(0,0,1)*math.cos(a)*.0365+inn*math.sin(a)*.0175) for a in np.linspace(0,6.2832,21)],[.0026]*21,LEATHER,LX,b,layer='g',k=.002)
    return D,inn

def armour():
    # ---- the top: two studded cups that cover the breast up to the collarbones, a band under them round the back, straps that cross and climb to the collar
    f=piece('top',1.4,.003);K=dict(layer='m')
    for s in(-1,1):f.ell((s*.066,1.286,.055),(.0665,.072,.0635),LEATHER,LE,'chest',R=rot(.1,s*.25,0),k=.012,**K)
    f.ell((0,1.262,-.018),(.1235,.052,.0975),LEATHER,LE,'chest',k=.02,**K);f.ell((0,1.262,.03),(.08,.035,.07),LEATHER,LE,'chest',k=.02,**K)
    f.cut('box',(0,1.13,0),(.3,.09,.3),k=.004,**K);f.cut('box',(0,1.37,-.12),(.3,.13,.128),k=.004,**K)
    f.cut('cap',(0,1.39,.125),(0,1.3,.135),.014,.004,k=.012,**K)
    T_=['body','top']
    for s in(-1,1):
        for w0,l in(((.0085),'e%d'%s),):
            q,u=lie(['top'],[(s*.126,1.30,.03),(s*.112,1.335,.07),(s*.08,1.352,.1),(s*.045,1.34,.1),(s*.014,1.31,.1)],(s*.35,.25,1),22);f.path(q,[.0034]*len(q),LEATHER,LX,'chest',layer='m',k=.002);q,u=lie(['top'],[(s*.124,1.293,.03),(s*.108,1.326,.07),(s*.079,1.342,.1),(s*.047,1.331,.1),(s*.020,1.304,.1)],(s*.35,.25,1),22);stitch(f,q,u,'chest')
        o_=A(s*.25,0,1);pts=[]
        for r_ in range(5):
            for i in range(6):x=.018+.0205*i+(.01 if r_%2 else 0);y=1.243+.0195*r_;pts.append((s*x,y))
        q,ok=ray(['top'],[(x,y,.3) for x,y in pts],(0,0,-1));q2=[p for p,(x,y),g in zip(q,pts,ok) if g and p[2]>.06 and ((abs(x)-.066)/.056)**2+((y-1.283)/.056)**2<1];studs(f,q2,'chest',.0044)
    qs=oval((0,1.228,-.008),.16,.14,n=36);d_=np.array(qs)-A(0,1.228,-.008);q,u=belt(f,['body','top'],qs,d_,.0125,'chest',LD,layer='band',n=40,far=0);studs(f,[q[i]+u[i]*.003 for i in range(0,len(q),2)],'chest',.0034)
    f=piece('straps',1.2,.003)
    for s in(-1,1):# they cross under the throat and go over the shoulders
        belt(f,T_,[(s*.052,1.342,.1),(s*.012,1.376,.08),(-s*.020,1.414,.055),(-s*.030,1.430,.045)],(0,.1,1),.0135,'chest',LE,layer='x%d'%s,gap=.0035+(.003 if s>0 else 0),n=14)
        belt(f,T_,[(s*.1,1.335,.08),(s*.104,1.38,.06),(s*.102,1.43,.03),(s*.1,1.46,-.02),(s*.1,1.43,-.07),(s*.09,1.33,-.12),(s*.075,1.222,-.11)],np.array([(s*.1,0,1),(s*.1,.3,1),(s*.1,1,.5),(s*.1,1,-.2),(s*.1,.5,-1),(0,.1,-1),(0,0,-1)],float),.012,'chest',LD,layer='v%d'%s,n=26)
    q,ok=ray(T_+['straps'],[(0,1.392,.3)],(0,0,-1));f.box(q[0]+A(0,0,.002),(.013,.013,.004),STEEL,SIL,'chest',R=rot(0,0,.785),r=.003,layer='bk');f.ell(q[0]+A(0,0,.006),(.006,.006,.004),STEEL,ED,'chest',layer='bk2')
    # ---- the collar hides where the head joins the trunk
    f=piece('collar',1.5,.0028);n0=A(0,1.470,-.022)
    for y,r in((-.012,.0600),(.0,.0585),(.012,.0575)):f.path([n0+A(math.sin(a)*r,y-.35*(r*math.cos(a)+.0)*.3,math.cos(a)*r*1.0) for a in np.linspace(0,6.2832,33)],[.0078]*33,LEATHER,LE,'neck',layer='m',k=.006,sz=1)
    for y in(-.021,.021):f.path([n0+A(math.sin(a)*.0635,y-.105*.0635*math.cos(a),math.cos(a)*.0635) for a in np.linspace(0,6.2832,33)],[.003]*33,LEATHER,LX,'neck',layer='m',k=.002)
    for i in range(9):
        t=i/8;y=1.466-.083*t;w=.082*(1-t)**.85+.012;xs=np.linspace(-w,w,max(4,int(w/.009)));q,u=lie(['body'],[(x,y+.012*(abs(x)/.08),.02 if 0 else .1) for x in xs],np.array([(x*3,.35,1-6*abs(x)) for x in xs],float),len(xs)+4);q=q+u*.0035
        f.path(q,[.0062]*len(q),LEATHER,LE,'chest',layer='bib',k=.010)
    for s in(-1,1):q,u=lie(['body'],[(s*.088,1.468,.08),(s*.055,1.43,.1),(s*.014,1.384,.1)],(s*.2,.3,1),12);f.path(q+u*.0085,[.0026]*len(q),LEATHER,LX,'chest',layer='bib',k=.003)
    a_=np.linspace(-2.6,2.6,15);q=ray(['collar'],[n0+A(math.sin(a)*.2,-.105*.066*math.cos(a),math.cos(a)*.2) for a in a_],np.array([-A(math.sin(a),0,math.cos(a)) for a in a_]))[0];studs(f,q,'neck',.0044)
    # ---- shoulders: hardened leather in overlapping scales, the left one heavier
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);w=nz(A(s*.907,.42,0));Rn=along(U,E,w);g=1.0 if s>0 else .9
        f=piece('pauld'+n,1.5,.0034);b='pau'+n;R=rot(0,0,-s*.50);c0=U+A(s*.006,.006,-.002);f.dome(c0,(.073*g,.071*g,.08*g),-.006,LEATHER,LE,b,R=R,t=.0042,layer='m',k=.008);f.cut('box',c0+R@A(-s*.108,0,0),(.05,.2,.2),R=R,layer='m',k=.005)
        f.path([c0+R@A(s*math.sin(a)*.0745*g,-.006,math.cos(a)*.0815*g) for a in np.linspace(.35,2.79,17)],[.0034]*17,LEATHER,LX,b,layer='m',k=.001)
        on=lambda a,h,l=0:c0+R@(A(s*math.sin(a)*math.cos(h)*(.0730+l)*g,math.sin(h)*(.0710+l)*g,math.cos(a)*math.cos(h)*(.0800+l)*g))
        for j in(0,1):f.path([on(a,.50+.16*math.sin((a-1.57)*7+j*math.pi),.0005+.0006*math.cos((a-1.57)*7*1.0+j*math.pi)) for a in np.linspace(.30,2.84,61)],[.0021]*61,LEATHER,LX,b,layer='m',k=.0012)
        for h in(.27,.74):f.path([on(a,h) for a in np.linspace(.28,2.86,31)],[.0014]*31,LEATHER,LD,b,layer='m',k=.001)
        qs=[on(a,.17,.0004) for a in np.linspace(.32,2.82,40)];stitch(f,qs,[q-c0 for q in qs],b)
        for t in(.0,.55,-.55):f.path([c0+R@A(s*math.sin(q)*.0735*g*math.cos(t),math.cos(q)*.0715*g,math.sin(t)*math.sin(q)*.081*g) for q in np.linspace(-.1,1.5,9)],[.0032]*9,LEATHER,LX,b,layer='m',k=.003)
        q=[c0+R@A(s*math.sin(a)*.073*g,.008,math.cos(a)*.0805*g) for a in np.linspace(.5,2.64,9)];studs(f,q,b,.0044)
        for i in range(4 if s>0 else 2):
            f=piece('lame%d'%i+n,1.0,.0034);b='pa2'+n if i<2 else 'ua'+n;cc=U+d*(.035+.027*i)+w*.001;f.plate(cc,Rn,.0205,(.0735-.0045*i)*g,(.0665-.0045*i)*g,LEATHER,(LE,LX)[i%2],b,ang=1.5,t=.0032,pt=.009,flare=.005,bead=.003,layer='m');qs=[cc+Rn@A(math.sin(q)*(.0738-.0045*i)*g,.0135,math.cos(q)*(.0738-.0045*i)*g) for q in np.linspace(-1.42,1.42,24)];stitch(f,qs,[q-cc for q in qs],b);studs(f,[cc+Rn@A(math.sin(q)*(.0755-.0045*i)*g,-.012,math.cos(q)*(.0755-.0045*i)*g) for q in(-1.1,-.55,0,.55,1.1)],b,.0036)
        f=piece('armband'+n,.8,.0032);y=.172;f.cone(U+d*(y-.034),U+d*(y+.012),.0475,.0445,LEATHER,LE,'ua'+n,rd=.002,layer='m',k=.003);studs(f,[U+d*(y-.012)+Rn@A(math.sin(q)*.0482,0,math.cos(q)*.0482) for q in(-1.5,-.9,-.3,.3,.9,1.5)],'ua'+n,.0038);[f.tor(U+d*(y+t),.0452,.0018,LEATHER,LX,'ua'+n,R=axis(d),layer='m',k=.001) for t in(.0,.011)]
        # ---- bracers: thick leather, wound with straps, over the back of the hand; the fingers are bare
        d2=nz(H-E);o=nz(A(s*.8,.35,.45));o=nz(o-d2*(o@d2));R2=along(E,H,o);f=piece('brace'+n,1.3,.003)
        f.cone(E+d2*.085,E+d2*.232,.0408,.0288,LEATHER,LE,'fa'+n,layer='m',k=.004,rd=.002)
        for t,r in((.088,.0418),(.228,.0302)):f.tor(E+d2*t,r,.0038,LEATHER,LX,'fa'+n,R=axis(d2),sy=1.4,layer='m',k=.003)
        for i in range(5):t=.108+.026*i;f.tor(E+d2*t,.0402-.0122*(t-.085)/.147+.0012,.0024,LEATHER,(LD,RED)[i%2],'fa'+n,R=axis(d2+A(.16*(-1)**i,0,.12)),sy=2.8,layer='w%d'%(i%2),k=.002)
        studs(f,[E+d2*t+o*(.0415-.012*(t-.085)/.147) for t in(.1,.13,.16,.19,.215)],'fa'+n,.0042)
        for a0 in(-.32,.32):qs=[E+d2*t+R2@A(math.sin(a0)*(.0412-.012*(t-.085)/.147),0,math.cos(a0)*(.0412-.012*(t-.085)/.147)) for t in np.linspace(.094,.226,22)];stitch(f,qs,[q-E-d2*((q-E)@d2) for q in qs],'fa'+n,step=.0085)
        D,inn=hand(n,s)
        sword(n,s,D,inn)
    waist()

RUNES=[[(0,.2,1,.2),(1,.2,.6,.9),(.7,.2,.3,.9)],[(0,.5,1,.5),(.7,.05,.45,.95)],[(0,.15,1,.15),(0,.85,1,.85),(.65,.15,.35,.85)],[(0,.5,1,.5),(1,.5,.7,.05),(1,.5,.7,.95)],[(0,.2,1,.2),(1,.2,.72,.85),(.72,.85,.48,.2),(.48,.2,.0,.9)],[(0,.5,1,.5),(.5,.5,.85,.95),(.5,.5,.15,.05)]]
RED=0x4f1512# the red of the cloth over her mouth
def sword(n,s,D,inn):# the blade looks along the thumb
    f=piece('sword'+n,2.6,.0017);O=J['sw'+n];x=A(0,0,1);b='sw'+n;q=nz(np.cross(x,inn));Q=lambda t,u=0,v=0:O+x*t+q*u+inn*v
    f.cap(Q(-.052),Q(.044),.0112,.0118,LEATHER,LD,b,sz=1,layer='gr',k=.002)
    for i in range(9):f.tor(Q(-.046+.011*i),.0118,.0019,LEATHER,(LE,RED)[i%3==1],b,R=axis(x+q*.12),layer='gr',k=.0015)
    f.ell(Q(-.066),(.0165,.0165,.0145),STEEL,GO,b,layer='pm',k=.003,);f.tor(Q(-.066),.0158,.0026,STEEL,0x8a6428,b,R=axis(x),layer='pm',k=.002);f.cap(Q(-.08),Q(-.088),.0055,.0035,STEEL,GO,b,layer='pm',k=.003)
    f.path([Q(.049,-.055),Q(.052,-.034),Q(.05,0),Q(.052,.034),Q(.049,.055)],[.0072,.0062,.0092,.0062,.0072],STEEL,GO,b,layer='gd',k=.004);[f.ell(Q(.0485,z),(.0098,.0098,.0098),STEEL,GO,b,layer='gd',k=.003) for z in(-.058,.058)]
    Rb=np.stack([q,x,inn],1);W=[(.052,.0205),(.425,.0250),(.548,.0012)]# a leaf of steel, broad before the point
    for (a,wa),(e,we) in zip(W,W[1:]):f.spike(Q(a-(.012 if a>.1 else 0)),Q(e),wa*1.0,we*1.0,clay.BLADE,BLD,b,inn,sx=1,sz=.2,layer='bl',k=.0012)
    for v in(-1,1):
        f.cut('cap',Q(.215,0,v*.0062),Q(.40,0,v*.0062),.0036,.0024,layer='bl',k=.001)
        # signs cut into the steel above the guard, blackened with age
        for i,g in enumerate(RUNES):
            t0=.076+.0225*i
            for (a0,b0,a1,b1) in g:
                p,q_=Q(t0+a0*.0150,(b0-.5)*.0150,v*.0044),Q(t0+a1*.0150,(b1-.5)*.0150,v*.0044);f.cut('cap',p,q_,.0013,.0013,layer='bl',k=.0004)
                for z in np.linspace(0,1,6):f.spot(p+(q_-p)*z,.0019,0x15110f,.92,.85,.12)
    f.box(Q(.0605),(.0165,.0052,.0062),STEEL,GO,b,R=np.stack([q,inn,x],1),r=.002,layer='gd',k=.002)# the collar of the blade

def waist():
    TB=['body']
    f=piece('briefs',.8,.0036);K=dict(layer='m')
    f.ell((0,.918,-.010),(.1555,.10,.0945),LEATHER,LD,'hips',k=.035,**K)
    for s,n in((1,'L'),(-1,'R')):f.ell((s*.064,.892,-.070),(.0855,.0915,.0855),LEATHER,LD,'gl'+n,k=.045,b1='th'+n,ya=.84,yb=.76,**K);f.ell((s*.108,.925,-.022),(.0575,.0795,.0695),LEATHER,LD,'hips',k=.05,b1='gl'+n,ya=.95,yb=.88,**K);f.cap(J['th'+n]+A(s*.009,-.01,.010),J['th'+n]+A(s*.012,-.12,.012),.0930,.0900,LEATHER,LD,'gl'+n,b1='th'+n,ya=.90,yb=.80,k=.05,**K);f.cut('box',J['th'+n]+A(s*.10,-.166,0),(.2,.1,.2),R=rot(0,0,s*.42),k=.004,**K)
    f.cut('box',(0,1.064,0),(.3,.085,.3),R=rot(.2,0,0),k=.004,**K)
    # sewn of pieces: a yoke behind, a seam down the middle, a sewn strip on each side with cords drawn crosswise through it
    out=lambda pts:np.array([nz((x,.05,z)) for x,y,z in pts],float)
    for sg,pts in((0,[(0,.975,-.2),(0,.93,-.2),(0,.885,-.2)]),(1,[(.14,.955,-.13),(.08,.925,-.19),(0,.905,-.2)]),(-1,[(0,.905,-.2),(-.08,.925,-.19),(-.14,.955,-.13)])):
        w=dict(b1='gl'+('L' if sg>0 else 'R'),ya=.95,yb=.88) if sg else {}
        q,u=lie(['briefs'],pts,out(pts),18);f.path(q+u*.0006,[.0016]*len(q),LEATHER,LX,'hips',layer='sm',k=.0012,**w);stitch(f,q+np.array([A(0,-.0062,0) if sg else A(.0062,0,0)])+u*.0008,u,'hips',**w)
    for s,n in((1,'L'),(-1,'R')):
        w=dict(b1='gl'+n,ya=.95,yb=.88)
        for z0 in(-.021,.013):
            pts=[(s*.2,y,z0) for y in(.955,.93,.90,.872)];q,u=lie(['briefs'],pts,(s,0,0),12);f.path(q+u*.001,[.0032]*len(q),LEATHER,LX,'hips',layer='sm',k=.0015,**w)
        for i in range(4):
            y=.945-.020*i
            for a_,b_ in((-.021,.013),(.013,-.021)):q,u=lie(['briefs'],[(s*.2,y,a_),(s*.2,y-.017,b_)],(s,0,0),6);f.path(q+u*.0030,[.0017]*len(q),CLOTH,TH,'hips',layer='lc%d'%(a_>0),k=.0008,**w)
    # ---- the belt sits low on the hips; a silver shield before it
    f=piece('belt',1.4,.003);Y=lambda a:.966-.026*math.cos(a);C=A(0,0,-.008);pts=[(math.sin(a)*.2,Y(a),math.cos(a)*.2-.008) for a in np.linspace(0,6.2832,41)];dd=np.array([(math.sin(a)*.8,.28,math.cos(a)) for a in np.linspace(0,6.2832,41)]);q,u=belt(f,['body','briefs'],pts,dd,.0175,'hips',LE,t=.0045,gap=.004,n=48,far=0,layer='m')
    studs(f,[q[i]+u[i]*.005 for i in range(4,len(q)-3,3)],'hips',.0048)
    b0,ok=ray(['body','briefs','belt'],[(0,.94,.4)],(0,0,-1));o=b0[0]+A(0,-.002,.025);M=dict(layer='bk')
    f.plate(o+A(0,.0,-.116),rot(),.033,.119,.119,STEEL,SIL,'hips',ang=.52,t=.0042,pt=.016,peak=-.013,bead=.0036,layer='bk',k=.002)
    for r in(.0195,.0105):f.path([o+A(math.sin(a)*r,math.cos(a)*r-.004,.0055) for a in np.linspace(0,6.2832,25)],[.0021]*25,STEEL,ED,'hips',layer='bk',k=.0015)
    for s in(-1,1):f.path([o+A(s*(.022+.0*t+.026*t),-.004+.011*math.sin(t*5),.0052-.0115*t*t) for t in np.linspace(0,1,11)],[.0022-.0009*t for t in np.linspace(0,1,11)],STEEL,ED,'hips',layer='bk',k=.0015);studs(f,[o+A(s*.05,-.004,-.006)],'hips',.0045,layer='bk')
    f.ell(o+A(0,-.004,.0055),(.0065,.0065,.0045),STEEL,GO,'hips',layer='gem',k=0)
    # a second, narrower belt hangs askew over the first one and carries a purse on her right side behind
    pts=[(math.sin(a)*.22,.938-.030*math.cos(a)-.014*math.sin(a),math.cos(a)*.22-.008) for a in np.linspace(.20,6.08,41)];dd=np.array([(math.sin(a),.1,math.cos(a)) for a in np.linspace(.20,6.08,41)]);q,u=belt(f,['body','briefs','belt'],pts,dd,.0098,'hips',LX,t=.0032,gap=.0030,n=46,far=0,layer='m2');studs(f,[q[i]+u[i]*.0035 for i in range(3,len(q)-2,5)],'hips',.0034)
    a=-1.95;p=A(math.sin(a)*.3,.925,math.cos(a)*.3);n_=nz((math.sin(a),0,math.cos(a)));o,ok=ray(['briefs','belt'],[p],-n_);o=o[0]+n_*.013;R=face(n_);f.box(o+A(0,-.012,0),(.030,.030,.0135),LEATHER,LE,'hips',R=R,r=.011,layer='pu',k=.003);f.box(o+A(0,.004,0)+n_*.0025,(.0315,.0180,.0145),LEATHER,LD,'hips',R=R,r=.009,layer='pf',k=.002);f.box(o+A(0,-.012,0)+n_*.0165,(.0055,.017,.0022),LEATHER,LX,'hips',R=R,r=.0015,layer='pf',k=.001);studs(f,[o+A(0,-.022,0)+n_*.018],'hips',.0045);stitch(f,[o+R@A(x,-.036,.0125) for x in np.linspace(-.022,.022,8)],n_,'hips')
    # ---- a wide net of straps on her left leg only, from the band of the thigh down into the boot; it lies on the skin and bends with it
    f=piece('net',1.5,.0026);w=dict(b1='shL',ya=.53,yb=.46);T_,K_,F=J['thL'],J['shL'],J['ftL'];ax=lambda y:A(np.interp(y,[F[1],K_[1],T_[1]],[F[0],K_[0],T_[0]+.008]),y,np.interp(y,[F[1],K_[1],T_[1]],[-.018,.0,.004]));y0,y1,hp=.703,.262,.130
    for g in(-1,1):
        for h in(0,1):
            ys=np.linspace(y0,y1,90);an=[g*(y0-y)/hp*math.pi/2+h*math.pi for y in ys];dd=np.array([(math.sin(a),0,math.cos(a)) for a in an]);belt(f,['body'],[ax(y)+d_*.098 for y,d_ in zip(ys,dd)],dd,.0048,'thL',LX if g>0 else LE,t=.0019,gap=.0012+(.0022 if g>0 else 0),edge=False,n=84,far=0,layer='n%d%d'%(g,h),**w)
    for i in range(1,4):
        for a in((0,math.pi) if i%2==0 else(math.pi/2,-math.pi/2)):
            y=y0-hp*i;u_=A(math.sin(a),0,math.cos(a));q,ok=ray(['net'],[ax(y)+u_*.098],-u_)
            if ok[0]:f.ell(q[0],(.0062,.0062,.0030) if 1 else 0,STEEL,ED,'thL',layer='stud',k=0,**w)
    # ---- a strap on each thigh, boots to the knee with a turned cuff, wound with bands
    for n,s in(('L',1),('R',-1)):
        T_,K_,F=J['th'+n],J['sh'+n],J['ft'+n];f=piece('thigh'+n,.9,.0034);y=.705;pts=[(T_[0]+math.sin(a)*.1,y+s*.012*math.sin(a),math.cos(a)*.12+.004) for a in np.linspace(0,6.2832,29)];dd=np.array([(math.sin(a),0,math.cos(a)) for a in np.linspace(0,6.2832,29)])
        q,u=belt(f,['body'],pts,dd,.0125,'th'+n,LE,t=.0035,n=30,far=0,layer='m');i=7 if s>0 else 22;f.box(q[i]+u[i]*.005,(.0135,.0165,.0032),STEEL,SIL,'th'+n,R=face(u[i]),r=.003,layer='bk')
        f=piece('boot'+n,1.2,.0036);d3=nz(F-K_);S=dict(layer='b',k=.02);b='sh'+n;top=K_+d3*.232
        f.cap(top,F+A(0,.05,0),.0455,.0395,LEATHER,LE,b,**S)
        f.cap(F+A(0,.05,0),F+A(0,-.012,-.002),.0405,.0405,LEATHER,LE,'ft'+n,b1=b,ya=.115,yb=.155,**S);t=nz(A(s*.011,0,.106));Rf=face(t);f.ell(F+A(0,-.04,-.016),(.034,.04,.043),LEATHER,LE,'ft'+n,**S);f.cap(F+A(0,-.018,.016),F+t*.112+A(0,-.054,0),.037,.0285,LEATHER,LE,'ft'+n,sx=1.05,**S);f.box(F+t*.010+A(0,-.056,0),(.0285,.0235,.058),LEATHER,LE,'ft'+n,R=Rf,r=.018,**S)
        f.cut('box',top+A(0,.052,0),(.1,.05,.1),k=.003,layer='b')
        f.tube(top-d3*(-.024),top-d3*.016,.0485,.0555,LEATHER,LX,b,t=.0042,layer='cf',k=.004);f.rag(top[1]-.024,'cf',amp=.010,f=30,c=(0,top[1]-.019,0));f.tor(top-d3*.016,.0553,.0042,LEATHER,LX,b,R=axis(d3),layer='cf',k=.003);f.tor(top-d3*.004,.0505,.0075,LEATHER,LD,b,R=axis(d3),layer='in',k=.003);qs=[top+A(math.sin(a)*.0535,-.006,math.cos(a)*.0535) for a in np.linspace(0,6.2832,48)];stitch(f,qs,[q-top for q in qs],b)
        for i in range(4):
            t_=.275+.028*i;p=K_+d3*t_;r=.0452-.0016*i;f.tor(p+A(0,0,-.006*math.exp(-((t_-.14)/.09)**2)),r,.0036,LEATHER,(LE,LX)[i%2],b,R=axis(d3+A(.16*(-1)**i*s,0,.10)),sy=3.1,layer='w%d'%(i%2),k=.003)
        f.tor(F+A(0,.012,.0),.0425,.0036,LEATHER,LX,'ft'+n,R=rot(.3,0,0),sy=2.4,layer='an',k=.003);f.box(F+A(s*.044,.014,.006),(.011,.011,.003),STEEL,SIL,'ft'+n,R=face((s,0,.15)),r=.003,layer='bk')
        # a buckled strap under the cuff and one over the instep, a sewn cap on the toe, a heel, folds where the foot bends
        for y0,rr,b_ in((.020,.0525,b),):
            c0=top-d3*(-y0);f.tor(c0,rr-.0012,.0030,LEATHER,LD,b_,R=axis(d3),sy=3.0,layer='sb',k=.002);w=nz((s*1,0,.45));f.box(c0+w*(rr+.0025),(.0105,.0115,.0026),STEEL,SIL,b_,R=face(w),r=.002,layer='bk');f.cut('box',c0+w*(rr+.0045),(.0058,.0068,.0024),R=face(w),layer='bk',k=.0005);f.box(c0+w*(rr+.0045),(.0009,.0100,.0009),STEEL,ED,b_,R=face(w),r=.0004,layer='bk',k=0)
        for i,(a0,h0) in enumerate(((.030,.030),(.046,.014),(.060,.002))):f.path([F+t*a0+A(math.sin(q)*.036,h0+.010*(math.cos(q)-1)-.004,.0) for q in np.linspace(-1.1,1.1,9)],[.0019]*9,LEATHER,LX,'ft'+n,layer='b',k=.007)
        f.box(F+t*-.014+A(0,-.0905,0),(.0275,.0075,.0250),LEATHER,0x120d09,'ft'+n,R=Rf,r=.004,layer='sole',k=.002)
        f.box(F+t*.026+A(0,-.0835,0),(.0300,.0085,.064),LEATHER,0x17110c,'ft'+n,R=Rf,r=.006,layer='sole')
        f=piece('toe'+n,.9,.0034);b='toe'+n;p=J['toe'+n];f.ell(p+t*.018+A(0,.001,0),(.0365,.0265,.052),LEATHER,LE,b,R=Rf,layer='b',k=.01);f.box(p+t*.018+A(0,-.0215,0),(.0320,.0095,.046),LEATHER,0x17110c,b,R=Rf,r=.006,layer='sole',k=.004)
def build():
    body();armour();head();hair()
def wear():
    R=np.random.RandomState(5)
    for n,k in(('pauldL',26),('pauldR',22),('braceL',16),('braceR',16),('bootL',34),('bootR',34),('toeL',12),('toeR',12),('belt',20),('briefs',26),('top',22),('collar',12)):
        f=P[n][0];C=np.array([-(e['M'].reshape(3,4)[:,:3].T@e['M'].reshape(3,4)[:,3]) for e in f.P if e['M'].any()]);lo,hi=C.min(0)-.03,C.max(0)+.03;m=(lo+hi)/2
        for i in range(k):
            p=lo+(hi-lo)*R.rand(3);d=nz(R.randn(3)*(1,.4,1));q,ok=ray([n],[A(m[0],p[1],m[2])+d*.35],-d)
            if ok[0]:l=R.rand()<.55;f.spot(q[0],(.010+.020*R.rand()),0x7a583c if l else 0x17100b,.16+.20*R.rand(),.55 if l else .8,.6)
def allprims():
    L=[]
    for f,_,_ in P.values():L+=f.P
    return np.array(L,PT)
if not os.environ.get('CONSORT'):build();wear()
