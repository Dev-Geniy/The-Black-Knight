# the dark king: every plate is a body of its own, on its own joint
import clay;from clay import *;CLEATHER=2;lib.king(1,ctypes.c_float(.0006),ctypes.c_float(.0035));Fig.fine_=.004
S0=0x33363d;S1=0x282a31;ED=0x4a4e58;AU=0x3c3f47;BK=0x0f0f13;LE=0x1b1512;CL=0x11141b;FR=0x8c9aac;BL=0x7a8294;GOLD=clay.BLACK;STEEL=clay.BLACK
B1='hips spine chest neck head'.split()
SIDE='scap ua fa ha fg1 fg2 th1 pa1 pa2 pa3 pa4 ec thg shn ft toe kc ts1 ts2 ts3'.split()
MISC='fa1 fa2 fa3 cul chain dag pouch gor sword rod'.split()
BN=B1+[s+n for n in'LR' for s in SIDE]+MISC;BI=clay.BI;BI.clear();BI.update({n:i for i,n in enumerate(BN)})
J={'hips':A(0,1.0,0),'spine':A(0,1.16,-.01),'chest':A(0,0,0),'neck':A(0,1.665,-.015),'head':A(0,1.72,0),'fa1':A(0,1.225,0),'fa2':A(0,1.175,0),'fa3':A(0,1.125,0),'cul':A(0,1.09,-.13),'chain':A(.0,1.552,.155),'rod':A(0,1.078,.19),'dag':A(-.17,1.09,-.09),'pouch':A(.185,1.09,-.06),'gor':A(0,1.665,-.01),'sword':A(1.25,.35,0)}
D={}
for n,s in(('L',1),('R',-1)):
    sh=A(s*.212,1.625,-.005);el=sh+A(s*.092,-.35,-.004);wr=el+A(s*.068,-.318,.012);pa=wr+A(s*.016,-.085,.0)
    J['scap'+n]=A(s*.05,1.6,-.02);J['ua'+n]=sh;J['fa'+n]=el;J['ha'+n]=wr;J['fg1'+n]=wr+A(s*.018,-.095,.012);J['fg2'+n]=wr+A(s*.02,-.1,.05);J['th1'+n]=wr+A(-s*.012,-.035,.03);J['ec'+n]=el
    for i in range(4):J['pa%d'%(i+1)+n]=sh+A(-s*.02,.02,0)
    hp=A(s*.108,.985,0);kn=A(s*.122,.532,.012);an=A(s*.128,.098,-.012);J['thg'+n]=hp;J['shn'+n]=kn;J['ft'+n]=an;J['toe'+n]=an+A(s*.012,-.062,.135);J['kc'+n]=kn
    J['ts1'+n]=A(s*.13,1.085,.05);J['ts2'+n]=A(s*.14,1.0,.06);J['ts3'+n]=A(s*.19,1.085,-.03)
P={}
def piece(name,k=1.0,h=.004):
    f=Fig(len(P)+1);f.J=J;P[name]=(f,k,h);return f
def horn(f,p,d,l,r,bone,mat=STEEL,col=ED,bend=(0,0,0),n=3,**o):
    p=A(*p);d=A(*d);d=d/np.linalg.norm(d);b=A(*bend);q=[p+d*l*t+b*l*t*t for t in np.linspace(0,1,n+1)]
    n*=2;q=[p+d*l*t+b*l*t*t for t in np.linspace(0,1,n+1)];R_=[r*(1-t)*(1-.18*math.sin(t*3.1416))+.0007 for t in np.linspace(0,1,n+1)]
    for i in range(n):f.cap(q[i],q[i+1],R_[i],R_[i+1],mat,col,bone,layer='horn',k=0,**o)
def rim(f,pts,r,bone,mat=GOLD,col=AU,**o):f.path(pts,[r]*len(pts),mat,col,bone,layer='rim',k=.002,**o)
def oval(c,rx,rz,y=lambda a:0,a0=0,a1=6.2832,n=28,R=None):
    c=A(*c);return [c+(A(math.sin(a)*rx,y(a),math.cos(a)*rz) if R is None else R@A(math.sin(a)*rx,y(a),math.cos(a)*rz)) for a in np.linspace(a0,a1,n+1)]
def rivets(f,pts,r,bone,col=AU,mat=GOLD):
    for p in pts:f.ell(p,(r,r,r),mat,col,bone,layer='riv',k=0)

# ---- drawing of the ornament: ribs like the veins of a wing, arcs between them, thorny twigs, curls
def bz(*p,n=16):
    p=np.array(p,float);t=np.linspace(0,1,n)[:,None];q=[p[i][None]*np.ones_like(t) for i in range(len(p))]
    while len(q)>1:q=[q[i]*(1-t)+q[i+1]*t for i in range(len(q)-1)]
    return q[0]
def taper(n,a,b=None):return np.linspace(a,a*.45 if b is None else b,n)
def curl(p,ang,L,turn,w,depth=1,side=1,thorn=True):
    n=max(6,int(L/.0055));q=[np.array(p,float)];a=ang;out=[]
    for i in range(n):
        t=i/n;a+=turn*(.3+2.1*t*t)/n;q.append(q[-1]+np.array([math.cos(a),math.sin(a)])*L/n)
        if depth and i in(int(n*.28),int(n*.55)):out+=curl(q[-1],a-np.sign(turn)*.75,L*(.55 if i<n*.4 else .4),-turn*1.05,w*.78,depth-1,side,thorn)
        elif thorn and i==int(n*.42):b=a-np.sign(turn)*1.1;e=q[-1]+np.array([math.cos(b),math.sin(b)])*.014;out.append((np.array([q[-1],e]),np.array([w*.8,.0005])))
    return [(np.array(q),taper(n+1,w,w*.6))]+out
def fan(ribs,arcs=(.45,.78),w=.0026,sag=.22,twig=True,seed=0):
    r=np.random.RandomState(seed);o=[(q,taper(len(q),w,w*.55)) for q in ribs]
    at=lambda q,t:q[min(len(q)-1,int(round(t*(len(q)-1))))]
    for i in range(len(ribs)-1):
        for t in arcs:
            a,b=at(ribs[i],t),at(ribs[i+1],t);m=(a+b)/2;c=m+(at(ribs[i],0)*.5+at(ribs[i+1],0)*.5-m)*sag*1.6;o.append((bz(a,c,b,n=9),w*.62))
        if twig:
            for t in(.3,.62,.88):
                q=ribs[i];k=min(len(q)-2,int(t*(len(q)-1)));d=q[k+1]-q[k];a=math.atan2(d[1],d[0]);n=ribs[i+1][k]-q[k];sg=1 if d[0]*n[1]-d[1]*n[0]>0 else -1;l=np.linalg.norm(n)*.62
                if l>.008:o+=curl(q[k],a+sg*.55,min(.05,l*1.15),-sg*r.uniform(.9,2.0),w*.6,0 if l<.03 else 1)
    return o
def flat(O,Uv,Vv,N,s=1,off=.22):
    O,Uv,Vv,N=[np.array(x,float) for x in(O,Uv,Vv,N)];N/=np.linalg.norm(N)
    return lambda q:(O+q[:,:1]*Uv*s+q[:,1:]*Vv+N*off,np.repeat(-N[None],len(q),0))
def wrapc(c,R,r,s=1,sz=1,off=.12):# u: way round (metres) from the facing, v: along
    c=np.array(c,float)
    def f(q):th=q[:,0]*s/r;D=np.stack([np.sin(th),0*th,np.cos(th)*sz],1);D/=np.linalg.norm(D,axis=1,keepdims=True);return (c+(D*(r+off))@R.T+np.outer(q[:,1],R[:,1]),-(D@R.T))
    return f
def face(n,up=(0,1,0)):
    z=np.array(n,float);z/=np.linalg.norm(z);y=np.array(up,float);y-=z*(y@z);y/=np.linalg.norm(y);return np.stack([np.cross(y,z),y,z],1)
def along(a,b,n):# y from b to a (upwards), z to the side n
    return face(n,np.array(a,float)-np.array(b,float)) if 0 else (lambda y,n:(lambda z:np.stack([np.cross(y,z),y,z],1))((n-y*(n@y))/np.linalg.norm(n-y*(n@y))))((np.array(a,float)-np.array(b,float))/np.linalg.norm(np.array(a,float)-np.array(b,float)),np.array(n,float))
def mir(l,s=-1):return [(q*np.array([s,1]),w) for q,w in l]
def buckle(f,c,R,w,bone):
    f.box(c,(w,w*.8,.0035),BLACK,ED,bone,R=R,r=.003,layer='bk');f.cut('box',c,(w*.62,w*.45,.02),R=R,layer='bk',k=.002);f.cap(c+R@A(0,-w*.7,.002),c+R@A(0,w*.8,.005),.0022,.0016,BLACK,ED,bone,layer='bk',k=0)

# the outermost surface of several pieces: what is laid on the armour is laid on top of all of it
def outer(names,p,d,gap=0):
    p=np.asarray(p,float).reshape(-1,3);d=np.broadcast_to(np.asarray(d,float),p.shape).copy();d/=np.linalg.norm(d,axis=1,keepdims=True);o=np.full(len(p),9.);
    for n in names:q=P[n][0].snap(p,d);t=((q-p)*d).sum(1);o=np.where((q[:,0]<1e8)&(t<o),t,o)
    return p+d*(o-gap)[:,None],o<9
def even(p,step):# points at equal distances along a line
    p=np.asarray(p,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(2,int(round(d[-1]/step)));t=np.linspace(0,d[-1],n+1);return np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1)
def smooth(z,n=2):
    for _ in range(n):z=np.maximum(z,np.convolve(np.pad(z,1,'edge'),[.25,.5,.25],'valid'))
    return z
MARK={}
def build():
    # ---- under the iron: mail and padded leather, soft, bends at the joints
    f=piece('under',.45,.005);M_=MAIL;mc=0x1c1d22
    f.cap((0,.95,0),(0,1.1,0),.145,.138,M_,mc,'hips',sx=1.12,sz=.86,b1='spine',ya=1.04,yb=1.16,k=.05);f.cap((0,1.09,0),(0,1.3,-.005),.132,.15,M_,mc,'spine',sx=1.1,sz=.84,b1='chest',ya=1.16,yb=1.3,k=.05);f.cap((0,1.3,-.005),(0,1.52,-.01),.15,.13,M_,mc,'chest',sx=1.24,sz=.86,k=.05);f.cap((-.17,1.6,-.015),(.17,1.6,-.015),.066,.066,M_,mc,'chest',k=.05);f.cap((0,1.56,-.02),(0,1.74,-.005),.076,.07,WOOL,CL,'chest',b1='neck',ya=1.6,yb=1.68,k=.04)
    f=piece('arms',.5,.0045)
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];o=dict(layer='a'+n);f.ell(U,(.068,.072,.07),M_,mc,'ua'+n,k=.04,b1='scap'+n,ya=1.6,yb=1.68,**o);f.cap(U,E,.06,.05,M_,mc,'ua'+n,k=.05,**o);f.cap(E,H,.05,.033,LEATHER,BK,'fa'+n,k=.05,**o)
    f=piece('legs',.5,.005)
    for n,s in(('L',1),('R',-1)):
        T,K,F=J['thg'+n],J['shn'+n],J['ft'+n];o=dict(layer='l'+n);f.ell(T+A(s*.005,.0,-.01),(.092,.1,.1),LEATHER,BK,'hips',k=.06,b1='thg'+n,ya=1.05,yb=.95,**o);f.cap(T+A(0,-.03,0),K,.088,.058,LEATHER,BK,'thg'+n,k=.05,sz=1.08,**o);f.cap(K,F,.057,.04,LEATHER,BK,'shn'+n,k=.05,**o);f.ell(K+A(0,0,-.012),(.059,.06,.057),M_,mc,'shn'+n,k=.05,**o);f.ell(F,(.042,.05,.048),M_,mc,'ft'+n,k=.04,**o)
    # ---- the breastplate: a muscled shell with a sharp keel, wings of ornament on both sides
    f=piece('breast',1.7,.004);f.lay('m');B_=dict(layer='m')
    f.ell((0,1.45,.024),(.216,.185,.15),BLACK,S0,'chest',k=.05,**B_);f.ell((0,1.31,.02),(.168,.15,.132),BLACK,S0,'chest',k=.07,**B_)
    for s in(-1,1):f.ell((s*.084,1.485,.092),(.122,.100,.050),BLACK,S0,'chest',R=rot(.1,s*.26,s*-.12),k=.075,**B_);f.ell((s*.062,1.35,.12),(.07,.1,.042),BLACK,S0,'chest',R=rot(0,s*.3,s*.12),k=.03,**B_)
    f.cap((0,1.6,.128),(0,1.44,.178),.006,.009,BLACK,ED,'chest',k=.02,**B_);f.cap((0,1.44,.178),(0,1.2,.156),.009,.006,BLACK,ED,'chest',k=.02,**B_)
    f.cut('box',(0,1.36,-.13),(.4,.4,.148),k=.004,**B_);f.cut('box',(0,1.105,0),(.4,.1,.4),k=.006,**B_);f.cut('ell',(0,1.675,.03),(.118,.09,.16),k=.008,**B_)
    for s in(-1,1):f.cut('ell',(s*.272,1.555,.03),(.09,.135,.19),k=.008,**B_);f.cut('box',(s*.13,1.17,.1),(.16,.05,.3),R=rot(0,0,s*.38),k=.006,**B_)
    k=lambda y:(0.0035,y)
    ribs=[bz(k(1.375),(.02,1.45),(.05,1.54),(.062,1.6)),bz(k(1.365),(.035,1.44),(.09,1.52),(.135,1.575)),bz(k(1.35),(.05,1.41),(.115,1.46),(.18,1.51)),bz(k(1.335),(.06,1.375),(.125,1.405),(.195,1.43)),bz(k(1.32),(.06,1.345),(.12,1.35),(.185,1.345))]
    for i in range(5):
        y=1.365-.036*i;a=(.203,.197,.190,.183,.176)[i];f.plate((0,y,.012),rot(),.024,a+.006,a-.004,BLACK,(S0,S1)[i%2],'chest',ang=1.32,sz=(.90,.915,.925,.93,.93)[i],t=.0032,pt=.034,peak=-.012,keel=.009,flare=.006,bead=.0036,kw=.12,layer='la%d'%i)
        for sg in(-1,1):f.cap((sg*.05,y+.004,.012+(a*.92)*.965),(sg*.125,y+.02,.012+(a*.92)*.74),.0042,.0012,BLACK,ED,'chest',layer='la%d'%i,k=.01)
    for s in(-1,1):f.draw(fan(ribs,(.4,.68,.93),.0031,.2,seed=3),flat((0,0,0),(1,0,0),(0,1,0),(0,0,1),s,.4));f.draw([(bz((.012,1.565-.004*i),(.04+.01*i,1.50-.028*i),(.12,1.475-.028*i),(.186,1.545-.034*i),n=20),taper(20,.0044,.002)) for i in range(4)],flat((0,0,0),(1,0,0),(0,1,0),(0,0,1),s,.4))
    f.draw([(np.stack([np.sin(a)*.125,1.675-.1*np.cos(a)],1),.0042) for a in[np.linspace(-1.15,1.15,24)]]+[(np.stack([x,1.212-.055*np.maximum(0,1-np.abs(x)/.15)**1.2+.0*x],1),.004) for x in[np.linspace(-.155,.155,24)]],flat((0,0,0),(1,0,0),(0,1,0),(0,0,1),1,.4))
    # ---- back
    f=piece('back',.9,.0045);f.lay('m');f.ell((0,1.44,-.012),(.21,.185,.142),BLACK,S0,'chest',k=.05,**B_);f.ell((0,1.3,-.008),(.166,.13,.124),BLACK,S0,'chest',k=.06,**B_);f.cut('box',(0,1.36,.14),(.4,.4,.15),k=.004,**B_);f.cut('box',(0,1.11,0),(.4,.1,.4),**B_);f.cut('ell',(0,1.68,.0),(.11,.08,.13),k=.008,**B_)
    for s in(-1,1):f.cut('ell',(s*.272,1.555,-.02),(.09,.135,.19),k=.008,**B_);f.ell((s*.085,1.5,-.115),(.08,.1,.042),BLACK,S0,'chest',R=rot(-.1,s*-.3,s*.2),k=.03,**B_)
    for i in range(7):y=1.56-i*.047;f.cap((0,y,-.146+.004*i),(0,y-.034,-.16+.004*i),.017,.009,BLACK,S1,'chest',layer='sp',k=.006)
    for s in(-1,1):f.draw(fan([bz((.012,1.3),(.06,1.36),(.12,1.4+.05*i),(.18-.03*i,1.42+.06*i)) for i in range(4)],(.5,.9),.0026,twig=False),flat((0,0,0),(1,0,0),(0,1,0),(0,0,-1),s,.4))
    # ---- throat
    f=piece('gorget',.6);f.plate((0,1.632,-.003),rot(),.045,.142,.124,BLACK,S0,'gor',sz=1.05,bead=.0045,pt=.03,keel=.004,layer='m');f.cut('ell',(0,1.690,.142),(.040,.042,.030),layer='m',k=.004);f.plate((0,1.6,-.008),rot(),.03,.165,.13,BLACK,S0,'chest',sz=.95,bead=.004,pt=.045,keel=.006,layer='m2');# the thorns stand on the lower ring and lean away: the helm turns and nods inside them without touching
    [horn(f,(math.sin(a)*.163,1.612,-.008+math.cos(a)*.132),(math.sin(a)*1.25,.62,math.cos(a)*1.25),(.056 if i%2 else .038)*(1-.35*abs(math.sin(a))**4),.0088,'chest',bend=A(0,.45,0),n=4) for i,a in enumerate(np.linspace(1.5,4.7832,9))]
    # ---- waist: lames that slide over one another
    for i in range(3):
        b='fa%d'%(i+1);f=piece('fauld%d'%i,.8);y=1.222-i*.048;a=.158+.007*i;f.plate((0,y,.003),rot(),.032,a+.016,a,BLACK,(S0,S1,S0)[i],b,sz=.87+.01*i,pt=.022,peak=-.006,keel=.007,flare=.004,bead=.0036,kw=.12,layer='m');rivets(f,[(s*(a+.012)*math.sin(q),y-.01,.003+(a+.012)*.88*math.cos(q)) for s in(-1,1) for q in(1.25,)],.0055,b)
        for s in(-1,1):f.draw([(bz((.012,y-.008),(.05,y+.018),(.1,y+.005),(.15,y+.012),n=20),.0019)]+curl((.045,y+.006),-.5,.03,-2.2,.0015,0),wrapc((0,0,.003),rot(),a,s,.87))
    # ---- belt with buckled straps that carry the plates of the hips
    f=piece('belt',.9);f.lay('m');f.tube((0,1.066,.003),(0,1.104,.003),.197,.192,LEATHER,LE,'hips',t=.0075,sz=.86,layer='m');rivets(f,[(math.sin(a)*.206,1.085,.003+math.cos(a)*.177) for a in np.linspace(.62,5.66,15)],.0055,'hips')
    c=A(0,1.084,.178);R=face((0,0,1));f.box(c,(.036,.028,.006),BLACK,ED,'hips',r=.006,layer='bk');f.cut('box',c,(.024,.016,.02),layer='bk',k=.002);f.cap(c+A(-.03,0,.006),c+A(.03,0,.008),.003,.0022,BLACK,ED,'hips',layer='bk',k=0)
    for q in(-1,1):horn(f,c+A(0,q*.026,.004),(0,q,.15),.03,.008,'hips',n=2)
    for s in(-1,1):
        for an in(.36,.62):
            p=A(s*math.sin(an)*.205,1.085,.003+math.cos(an)*.176);R=face((s*math.sin(an),0,math.cos(an)));f.box(p+A(s*.004,-.045,.004),(.0125,.078,.0034),LEATHER,LE,'hips',R=R@rot(-.07),r=.003,layer='st%d'%(an>.5),k=.002);buckle(f,p+R@A(0,-.032,.008),R,.019,'hips');rivets(f,[p+A(s*.007,-.085,.011)],.0045,'hips')
    # ---- flap behind
    f=piece('culet',.9);f.lay('m')
    for i in range(3):
        y=1.035-i*.066;f.plate((0,y,0),face((0,0,-1)),.045,.226+.02*i,.2+.016*i,BLACK,(S0,S1,S0)[i],'cul',ang=1.25,sz=.86,pt=.03,keel=.008,flare=.01,bead=.004,layer='m%d'%i)
        for s in(-1,1):f.draw([(bz((.01,y-.05),(.06,y),(.14,y+.02),(.24,y+.015),n=20),.0022),(bz((.02,y-.052),(.09,y-.03),(.16,y-.03),(.25,y-.025),n=20),.0017)],wrapc((0,0,0),face((0,0,-1)),.21,s,.86))
    # ---- long plates of the hips: they hang on hinges and slide over one another
    for n,s in(('L',1),('R',-1)):
        c0=A(s*.09,0,-.0)
        for b,y,hh,r1,r2,an,wd,pt in(('ts1',1.012,.08,.150,.134,.60,.74,.03),('ts2',.862,.105,.166,.146,.62,.76,.066),('ts3',.94,.145,.166,.134,1.74,.64,.055)):
            f=piece(b+n,1.35);R=rot(0,s*an,0);f.plate(c0+A(0,y,0),R,hh,r1,r2,BLACK,S0 if b!='ts2' else S1,b+n,ang=wd,t=.0034,pt=pt,keel=.012,flare=.009,bead=.0046,kw=.1,layer='m')
            top=y+hh*.86;bot=y-hh-pt*.55
            for q in(-1,1):f.draw(fan([bz((.004,top-.01),(.004,y),(.004,bot),n=12),bz((.006,top-.008),(.03,y+hh*.2),(.045,y-hh*.55),(.05,y-hh*.92),n=14),bz((.008,top-.004),(.045,y+hh*.5),(.075,y),(.092,y-hh*.75),n=14),bz((.01,top),(.05,top-.004),(.085,top-.02),(.105,y+hh*.25),n=14)],(.5,.86),.0026,.2,seed={'ts1':3,'ts2':5,'ts3':6}[b]),wrapc(c0,R,(r1+r2)/2,q))
            rivets(f,[c0+R@A(math.sin(q*wd*.8)*(r2+.004),y+hh*.78,math.cos(q*wd*.8)*(r2+.004)) for q in(-1,1)],.0058,b+n)
    # ---- shoulders: beaked lames with thorns, one over the other
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n]
        for i in range(4):
            b='pa%d'%(i+1)+n;f=piece(b,1.7 if i==0 else 1.1);f.lay('m')
            if i==0:
                R=rot(0,0,-s*.42);c=U+A(s*.022,.004,-.004);f.dome(c,(.138,.128,.15),-.034,BLACK,S0,b,R=R,t=.0052,layer='m',k=.01);f.cut('box',c+R@A(-s*.182,0,0),(.09,.3,.3),R=R,layer='m',k=.006)
                f.path([c+R@A(s*math.sin(t)*.141,math.cos(t)*.131,0) for t in np.linspace(-.35,1.75,9)],[.006]*8+[.004],BLACK,ED,b,layer='m',k=.018)
                f.path([c+R@A(s*math.sin(a)*.139,-.034-.022*math.exp(-((a-1.5708)/.35)**2),math.cos(a)*.151) for a in np.linspace(.15,2.99,17)],[.0045]*17,BLACK,ED,b,layer='m',k=.006)
                Rc=face(R@A(s*1,0,0),R@A(0,1,0))
                for q in(-1,1):f.draw(fan([bz((.002,.112),(.004,.05),(.003,-.035),n=14),bz((.004,.11),(.03,.07),(.045,.02),(.05,-.034),n=14),bz((.004,.112),(.05,.095),(.085,.05),(.095,-.03),n=14),bz((.004,.114),(.06,.115),(.115,.08),(.128,-.01),n=14)],(.36,.62,.86),.0031,.2,seed=5),flat(c,R@A(0,0,1),R@A(0,1,0),R@A(s,.35,0),q,.3));f.draw(fan([bz((s*.13,-.03),(s*.07,.02),(-s*.02,.1),n=14),bz((s*.13,-.035),(s*.05,-.01),(-s*.05,.075),n=14),bz((s*.13,-.04),(s*.03,-.035),(-s*.075,.03),n=14)],(.4,.7),.0028,.2,twig=False),flat(c,R@A(1,0,0),R@A(0,1,0),(0,0,q),1,.3))
                # rows of sharp iron feathers, each row lies over the next
                for row,(h_,m_,ln) in enumerate(((-.004,7,.05),(.040,6,.052),(.080,5,.05))):
                    for j in range(m_):
                        a=1.5708+(j-(m_-1)/2)*(.385,.40,.46)[row];k_=math.sqrt(max(.05,1-(h_/.128)**2));n_=A(s*math.sin(a)*k_/.138,h_/.128**1,math.cos(a)*k_/.15);n_/=np.linalg.norm(n_);p0=c+R@A(s*math.sin(a)*.138*k_,h_,math.cos(a)*.15*k_);nw=R@n_;up=R@A(0,1,0)
                        F_=face(nw,up);f.plate(p0-F_[:,2]*.096+F_[:,2]*(.0050+.0042*row+.0022*(j%2)),F_,.027,.104,.098,BLACK,(S0,S1)[(j+row)%2],b,ang=(.315,.325,.30)[row],t=.0026,pt=.030,keel=.0075,flare=.005,bead=.0030,kw=.055,layer='fe%d%d'%(row,j%2),k=.001)
                        if (j+row)%2==0 or row==2:horn(f,p0+F_[:,2]*.012-F_[:,1]*.012,F_[:,2]*1.0+F_[:,1]*(.35+.35*row),(.05,.066,.085)[row]-.006*abs(j-(m_-1)/2),.0095,b,bend=F_[:,1]*.5,n=3)
                for k_,(a,ln,up) in enumerate(((.05,.125,1),(-.36,.08,.95),(.44,.095,.95),(-.72,.1,.85),(.84,.065,.8),(-1.1,.06,.55),(1.2,.07,.55))):
                    q=c+R@A(-s*.02,.122*math.cos(a),.142*math.sin(a));horn(f,q,R@A(s*.22,up,math.sin(a)*.75),ln,.0165-.002*(k_>0)-.0015*(k_>2),b,bend=A(s*.55,.25,-.2*math.sin(a)),n=6)
            else:
                d=(E-U)/np.linalg.norm(E-U);R=along(U,E,A(s,0,.12));c=U+d*(.066+.042*i)+R@A(0,0,-.012);rr=.121-.0115*i;f.plate(c,R,.034,rr+.006,rr-.006,BLACK,(S0,S1,S0,S1)[i],b,ang=1.75,t=.0033,sz=1.0,pt=.024,peak=.012,keel=.01,flare=.006,bead=.0042,kw=.13,layer='m')
                for q in(-1,1):f.draw([(bz((.004,-.036),(.03,-.004),(.07,.012),(.15,.014),n=18),.0024),(bz((.012,.02),(.05,.026),(.1,.02),(.15,-.01),n=14),.0018),(bz((.05,.0),(.06,-.012),(.066,-.024),n=6),.0018),(bz((.09,.012),(.098,-.004),(.102,-.024),n=6),.0018)]+curl((.03,.0),.3,.028,-2.4,.0016,0),wrapc(c,R,rr,q))
                rivets(f,[c+R@A(math.sin(q*1.15)*(rr+.009),-.022,math.cos(q*1.15)*(rr+.009)) for q in(-1,1)]+[c+R@A(math.sin(q*.55)*(rr+.009),-.018,math.cos(q*.55)*(rr+.009)) for q in(-1,1)],.005,b)
                [horn(f,c+R@A(math.sin(w_)*(rr+.006),-.024+.012*abs(w_),math.cos(w_)*(rr+.006)),R@A(math.sin(w_),.35,math.cos(w_)),(.062 if w_==0 else .045)-.008*i,.0095,b,bend=A(0,.4,0),n=3) for w_ in(-1.05,-.5,0,.5,1.05)]
        d=(E-U)/np.linalg.norm(E-U);L=np.linalg.norm(E-U);R=along(U,E,A(s,0,.1))
        f=piece('rere'+n,.8);f.plate(U+d*(L*.66),R,.055,.066,.068,BLACK,S1,'ua'+n,bead=.004,pt=.02,keel=.008,layer='m');f.plate(U+d*(L*.66-.036),R,.026,.071,.072,BLACK,S0,'ua'+n,ang=1.7,bead=.0036,pt=.024,keel=.01,layer='m1')
        # elbow: a beaked cop with a swept fin
        f=piece('ec'+n,1.2);o=A(s*.42,0,-1);o/=np.linalg.norm(o);R=face(o);f.plate(E-o*.008,R,.05,.073,.073,BLACK,S0,'ec'+n,ang=1.5,pt=.03,peak=.03,keel=.022,bead=.0042,kw=.22,layer='m');w=A(s,0,.15);w/=np.linalg.norm(w)
        f.ell(E+w*.055,(.008,.06,.05),BLACK,S1,'ec'+n,R=rot(0,0,s*.06),layer='fan',k=.008);rim(f,[E+w*.058+A(0,math.cos(a)*.058,math.sin(a)*.048) for a in np.linspace(0,6.2832,17)],.0036,'ec'+n,BLACK,ED);rivets(f,[E+w*.064],.0085,'ec'+n)
        for y_,rr in((.062,.071),(.036,.0745),(-.036,.0755),(-.06,.0735)):f.plate(E+A(0,y_,0)-o*.004,face(o),.017,rr+.002,rr,BLACK,(S1,S0)[y_>0],'ec'+n,ang=1.75,t=.0028,pt=.012*(1 if y_>0 else -.4),peak=.012*(1 if y_<0 else -.4),keel=.012,bead=.003,kw=.2,layer='j%d'%int(y_*1000+80),k=.001)
        horn(f,E+o*.09,o*.9+A(0,.75,0),.085,.0135,'ec'+n,bend=A(0,.4,0),n=4)
        for q in(-1,1):f.draw(fan([bz((.003,-.06),(.003,0),(.003,.06),n=12),bz((.006,-.055),(.04,-.03),(.045,.03),(.01,.058),n=16),bz((.01,-.058),(.08,-.05),(.085,.045),(.012,.06),n=16)],(.3,.5,.7),.0022,-.1,twig=False),wrapc(E-o*.008,R,.073,q))
        # forearm: crescent lames that swell and narrow towards the wrist, and a torn iron wing behind the elbow
        d2=(H-E)/np.linalg.norm(H-E);L2=np.linalg.norm(H-E);f=piece('vam'+n,2.1,.0036);R=along(E,H,A(s*.55,0,1));Rb=along(E,H,A(-s*.55,0,-1));c=E+d2*(L2*.53)
        f.plate(c,Rb,.112,.045,.066,BLACK,S1,'fa'+n,ang=1.75,bead=.004,pt=.008,layer='bk')
        for i in range(8):
            t=i/7;y=.112-.0315*i;rr=.079-.030*t;f.plate(c+R@A(0,y,0),R,.0205,rr+.0055,rr-.0035,BLACK,(S0,S1)[i%2],'fa'+n,ang=1.72,t=.003,pt=.026-.006*t,peak=-.010,keel=.013-.005*t,flare=.007,bead=.0036,kw=.24,layer='v%d'%i)
            for q in(-1,1):f.path([c+R@A(q*math.sin(a)*(rr+.002),y+.004+.012*a,math.cos(a)*(rr+.002)) for a in(.22,.55,.95,1.3)],[.0042,.0034,.0024,.0008],BLACK,ED,'fa'+n,layer='v%d'%i,k=.009)
        f.plate(c+R@A(0,.128,0),R,.02,.081,.086,BLACK,S0,'fa'+n,ang=1.9,t=.0036,peak=.034,keel=.016,bead=.0046,kw=.2,layer='top')
        wd_=A(s*.86,0,-.5);wd_/=np.linalg.norm(wd_);W_=lambda y,o_:c+R[:,1]*y+wd_*o_
        TP=[(.118,.055,.222,.150),(.098,.055,.128,.168),(.062,.052,.062,.142),(.022,.049,.006,.118),(-.02,.046,-.05,.088),(-.062,.042,-.094,.052)]
        for i,(y0,o0,y1,o1) in enumerate(TP):
            a=W_(y0,o0);e=W_(y1,o1);m=(a+e)/2+wd_*.012-R[:,1]*.006*(i>0);b_=bz(a,m,e,n=6);f.path(list(b_),list(np.linspace(.0082-.0007*i,.0006,6)),BLACK,ED,'fa'+n,layer='wr',k=.001)
            if i<5:
                y2,o2,y3,o3=TP[i+1]
                for k_ in range(1,13):
                    t=k_/13;hollow=1-.52*math.sin(t*3.1416)**.8;p0=W_(y0+(y2-y0)*t,o0+(o2-o0)*t-.008);tip=W_(y1+(y3-y1)*t,o1+(o3-o1)*t);f.cap(p0,p0+(tip-p0)*hollow,.0042,.0026,BLACK,S1,'fa'+n,layer='web',k=.006)
        # gauntlet: a flared cuff, sharp plates of the hand, clawed fingers of two joints
        d3=A(s*.02,-1,.0);d3/=np.linalg.norm(d3);R=along(H,H+d3,A(s,0,0));f=piece('hand'+n,1.35,.0034);f.plate(H-d3*.02,R,.034,.041,.062,BLACK,S1,'ha'+n,bead=.0042,peak=.045,keel=.01,flare=0,kw=.3,layer='cuf');f.plate(H+d3*.03-A(s,0,0)*.022,R,.034,.054,.05,BLACK,S0,'ha'+n,ang=.72,t=.003,pt=.03,peak=.02,keel=.009,bead=.0032,kw=.2,layer='big');f.box(H+d3*.05,(.019,.05,.042),LEATHER,BK,'ha'+n,R=axis(d3),r=.016,layer='m',k=.01);out=A(s,0,0)
        for i in range(4):c=H+d3*(.016+.0225*i);f.plate(c-out*.024,R,.0155,.05,.047,BLACK,(S0,S1)[i%2],'ha'+n,ang=1.0,t=.0028,sz=.98,pt=.011,keel=.004,bead=.0028,layer='hp%d'%(i%2),k=.002)
        for i in range(4):c=H+d3*.096+out*.022+A(0,0,.034-.0225*i);horn(f,c,out+d3*.9,.02,.0088,'ha'+n,n=1)
        f1=piece('fgA'+n,1.0,.003);f2=piece('fgB'+n,1.0,.003)
        for i in range(4):
            z=.034-.0225*i;l=(.045,.05,.047,.038)[i];a0=H+d3*.095+A(s*.006,0,z);inn=A(-s,0,0);a1=a0+d3*l*.75+inn*l*.45;a2=a1+inn*l*.75+d3*l*.1;a3=a2+inn*l*.25-d3*l*.45
            f1.cap(a0,a1,.0108,.0098,LEATHER,BK,'fg1'+n,layer='m',k=.004)
            for t0,t1 in((-.02,.5),(.42,1.0)):q0=a0+(a1-a0)*t0+A(s*.0045,-.002,0);q1=a0+(a1-a0)*t1+A(s*.0045,-.002,0);f1.cap(q0,q1,.0088,.0108,BLACK,(S0,S1)[t0>0],'fg1'+n,layer='pl%d'%(t0>0),k=.002)
            f2.cap(a1,a2,.0098,.009,LEATHER,BK,'fg2'+n,layer='m',k=.004);f2.cap(a2,a3,.009,.0074,LEATHER,BK,'fg2'+n,layer='m',k=.004);f2.cap(a1+A(s*.003,-.005,0),a2+A(0,-.005,0),.0098,.0086,BLACK,S1,'fg2'+n,layer='pl');f2.cap(a2+A(-s*.004,-.004,0),a3+A(-s*.005,.004,0),.0082,.0018,BLACK,ED,'fg2'+n,layer='pl2')
        J['fg1'+n]=H+d3*.095+A(s*.006,0,0);J['fg2'+n]=H+d3*(.095+.034)+A(-s*.014,0,0)
        f=piece('thumb'+n,.9,.003);a0=H+d3*.03+A(-s*.004,0,.036);a1=a0+A(-s*.018,-.034,.012);a2=a1+A(-s*.022,-.024,-.012);f.cap(a0,a1,.0132,.0114,LEATHER,BK,'th1'+n,layer='m',k=.006);f.cap(a1,a2,.0114,.0085,LEATHER,BK,'th1'+n,layer='m',k=.006);f.cap(a0+A(s*.002,0,.006),a1+A(s*.002,0,.006),.0105,.0095,BLACK,S0,'th1'+n,layer='pl');f.cap(a1+A(s*.002,-.002,.005),a2+A(0,-.004,.002),.0095,.002,BLACK,S1,'th1'+n,layer='pl2');J['th1'+n]=a0
        # ---- legs
        T,K,F=J['thg'+n],J['shn'+n],J['ft'+n];f=piece('cuis'+n,1.3);R=along(T,K,A(s*.18,0,1));c=(T*.44+K*.56)+A(s*.004,.02,.006)
        f.plate(c,R,.125,.082,.108,BLACK,S0,'thg'+n,ang=2.1,sz=1.05,pt=.02,peak=.02,keel=.012,bead=.0046,kw=.12,layer='m');f.plate(c-R@A(0,.095,0),R,.034,.088,.09,BLACK,S1,'thg'+n,ang=1.9,sz=1.05,pt=.022,keel=.012,bead=.004,kw=.12,layer='m1');[f.plate(c+R@A(0,.075-.045*j_,0),R,.026,.111-.0055*j_,.106-.0055*j_,BLACK,(S1,S0)[j_%2],'thg'+n,ang=1.55,t=.003,sz=1.05,pt=.032,keel=.013,flare=.006,bead=.0036,kw=.12,layer='q%d'%j_) for j_ in range(4)]
        for q in(-1,1):f.draw(fan([bz((.003,-.12),(.003,.0),(.003,.13),n=16),bz((.005,-.11),(.03,-.05),(.045,.04),(.035,.12),n=18),bz((.006,-.108),(.07,-.06),(.095,.02),(.085,.115),n=18),bz((.012,-.1),(.11,-.07),(.15,.0),(.145,.1),n=18)],(.4,.68,.92),.0028,.2,seed=2),wrapc(c,R,.095,q,1.05))
        # the knee: a tall diamond with a keel
        f=piece('kc'+n,1.35);c=K+A(0,.006,.006);f.plate(c,rot(0,s*.08,0),.05,.075,.079,BLACK,S0,'kc'+n,ang=1.45,sz=1.02,pt=.075,peak=.085,keel=.026,bead=.0048,kw=.2,layer='m');w=A(s,0,-.05);f.ell(c+w*.07-A(0,0,.012),(.008,.052,.05),BLACK,S1,'kc'+n,layer='fan',k=.008);rim(f,[c+w*.074+A(0,math.cos(a)*.05,-.012+math.sin(a)*.048) for a in np.linspace(0,6.2832,17)],.0036,'kc'+n,BLACK,ED);rivets(f,[c+w*.08-A(0,0,.012)],.0085,'kc'+n)
        horn(f,c+w*.072+A(0,.02,-.03),(s*.8,.6,-.8),.05,.009,'kc'+n,bend=A(0,.3,0),n=2)
        for q in(-1,1):f.draw(fan([bz((.003,-.11),(.003,0),(.003,.12),n=14),bz((.005,-.1),(.03,-.03),(.032,.04),(.006,.11),n=18),bz((.006,-.105),(.06,-.05),(.065,.05),(.006,.115),n=18),bz((.02,-.07),(.09,-.05),(.09,.05),(.02,.08),n=18)],(.28,.5,.72),.0024,-.12,seed=6),wrapc(c,rot(0,s*.08,0),.08,q))
        f=piece('greave'+n,1.5);R=along(K,F,A(s*.1,0,1));c=K*.47+F*.53+A(0,.0,.004);f.plate(c,R,.148,.05,.074,BLACK,S0,'shn'+n,ang=1.95,sz=1.08,pt=.014,peak=.012,keel=.012,bead=.0046,kw=.13,layer='m');f.plate(c-A(0,-.01,.006),along(K,F,A(0,0,-1)),.13,.05,.072,BLACK,S1,'shn'+n,ang=1.35,sz=1.0,bead=.004,layer='bk')
        for q in(-1,1):f.draw(fan([bz((.003,-.15),(.003,.0),(.003,.14),n=20),bz((.005,-.145),(.02,-.05),(.03,.05),(.022,.14),n=22),bz((.006,-.14),(.045,-.07),(.065,.04),(.055,.14),n=22),bz((.02,-.135),(.075,-.08),(.1,.03),(.1,.13),n=22)],(.3,.5,.7,.9),.0026,.2,seed=8),wrapc(c,R,.064,q,1.08))
        for y in(.05,-.06):p=c+A(s*.066,y,-.012)-A(s*.012*(y<0),0,0);f.box(p,(.004,.011,.03),LEATHER,LE,'shn'+n,r=.003,layer='st');buckle(f,p+A(s*.005,0,.006),face((s,0,0)),.013,'shn'+n)
        # the foot: sharp lames down to a pointed toe
        f=piece('sab'+n,1.1);f.lay('m');f.ell(F+A(0,-.045,-.02),(.046,.056,.056),BLACK,S0,'ft'+n,layer='m',k=.02);f.cap(F+A(0,-.02,.01),F+A(s*.01,-.054,.115),.05,.04,BLACK,S1,'ft'+n,layer='m',sx=1.02,k=.02);f.cut('box',F+A(0,-.193,0),(.3,.1,.5),layer='m',k=.004)
        for i in range(5):
            z=.004+.027*i;q=F+A(s*.0025*i,-.03-.0085*i,z);R=face((0,1,.12+.0*i),(0,.12,-1));f.plate(q-R@A(0,0,.012),R,.017,.06-.002*i,.056-.002*i,BLACK,(S0,S1)[i%2],'ft'+n,ang=1.75,sz=1.0,pt=.014,keel=.007,bead=.0034,t=.003,layer='l%d'%i);f.cut('box',F+A(0,-.193,0),(.3,.1,.5),layer='l%d'%i,k=.004)
        horn(f,F+A(0,-.03,-.07),(0,.25,-1),.05,.0085,'ft'+n)
        f=piece('toe'+n,1.0);f.lay('m');q=J['toe'+n];f.ell(q+A(0,-.002,.016),(.045,.034,.05),BLACK,S0,'toe'+n,layer='m',k=.02);f.cap(q+A(0,-.004,.03),q+A(s*.004,-.012,.125),.031,.004,BLACK,S0,'toe'+n,layer='m',k=.02);f.cut('box',q+A(0,-.131,0),(.3,.1,.5),layer='m',k=.004);f.cap(q+A(0,.03,.0),q+A(s*.004,-.005,.12),.005,.003,BLACK,ED,'toe'+n,layer='m',k=.012)
        for sg in(-1,1):f.draw([(bz((.004,.1),(.02,.06),(.034,.02),(.036,-.01),n=14),.0022)],flat(q,(1,0,0),(0,0,1),(0,1,0),sg,.2))
    # ---- the mantle: heavy cloth gathered at the throat, thrown over both shoulders, white with rime
    f=piece('mantle',1.3,.0045);r=np.random.RandomState(4);bn=lambda x:'chest' if abs(x)<.1 else 'scap'+'RL'[int(x>0)];g=A(0,1.572,.172)
    f.lay('co');ends=[]
    for s in(-1,1):
        sc=bn(s);l_='m'+sc[-1];o=dict(layer=l_);c=A(s*.19,1.585,-.012);f.dome(c,(.168,.166,.19),-.3,WOOL,CL,sc,t=.0065,k=.03,**o);f.dome((s*.07,1.61,-.03),(.13,.115,.185),-.3,WOOL,CL,'chest',t=.0065,k=.05,**o)
        L=[]
        for i in range(13):# folds run from the clasp, over the shoulder and down the back
            t=i/12;x1=.075+.27*t;L.append(([(.012+.004*i,1.578-.0025*i),(x1*.5,1.60+.03*(1-t)-.03*t),(x1*.8,1.62-.06*t+.05*(1-t)),(x1,1.66-.16*t)],.008+.007*r.rand()))
        for q,w in L:
            u=bz(*q,n=12);p=f.snap(np.stack([u[:,0]*s,u[:,1],np.full(12,.42)],1),np.tile([0,0,-1.],(12,1)));p=p[p[:,0]<1e8]
            for j in range(len(p)-1):
                if np.linalg.norm(p[j]-p[j+1])<.07:f.cap(p[j]+A(0,0,-.003),p[j+1]+A(0,0,-.003),w*(.75+.5*j/12),w*(.75+.5*(j+1)/12),WOOL,CL,'chest' if abs(p[j][0])<.12 else sc,k=.007,**o)
        for i in range(12):
            t=i/11;x0=.05+.27*t;zz=np.linspace(.11,-.17,9);u=np.stack([s*(x0+.02*np.sin(zz*9+i)),np.full(9,1.95),zz],1);p=f.snap(u,np.tile([0,-1.,0],(9,1)));p=p[p[:,0]<1e8];w=.007+.007*r.rand()
            for j in range(len(p)-1):
                if np.linalg.norm(p[j]-p[j+1])<.07:f.cap(p[j],p[j+1],w,w,WOOL,CL,'chest' if abs(p[j][0])<.12 else sc,k=.007,**o)
        for i in range(12):
            t=i/11;y=np.linspace(1.7,1.44,8);x=(.03+.29*t)*(1+.12*(1.7-y)/.26);p=f.snap(np.stack([s*x,y,np.full(8,-.45)],1),np.tile([0,0,1.],(8,1)));p=p[p[:,0]<1e8];w=.008+.007*r.rand()
            for j in range(len(p)-1):
                if np.linalg.norm(p[j]-p[j+1])<.07:f.cap(p[j],p[j+1],w,w*1.1,WOOL,CL,'chest' if abs(p[j][0])<.12 else sc,k=.007,**o)
        f.cut('ell',(0,1.74,-.0),(.098,.16,.112),k=.012,**o);f.cut('box',(-s*.2,1.6,0),(.2,.4,.4),k=.004,**o)
        f.rag(0,l_,amp=.034,f=26,c=(s*.05,1.545,0),R=rot(-.10,0,-s*.36));f.rag(0,l_,amp=.02,f=60,c=(s*.05,1.538,0),R=rot(-.10,0,-s*.36))
        # torn, rimed threads along the edge and over the cloth
        N=230;q=r.uniform(-1.0,3.6,N);y=1.553-.36*np.abs(.05+.25*np.sin(np.clip(q,0,3.14)))*.95+.028+r.uniform(-.012,.02,N);D=np.stack([s*np.sin(q),0*q,np.cos(q)],1);p=f.snap(np.array([s*.15,0,-.012])+D*.42+np.stack([0*q,y,0*q],1),-D)
        for i in range(N):
            if p[i,0]<1e8 and s*p[i,0]>.02:d=D[i]*r.uniform(.05,.45)+A(r.uniform(-.25,.25),-1.1,r.uniform(-.25,.25));ends.append((p[i],d,r.uniform(.03,.12),r.uniform(.0026,.0052),1))
        N=210;u=np.stack([s*r.uniform(.07,.34,N),np.full(N,1.98),r.uniform(-.17,.13,N)],1);p=f.snap(u,np.tile([0,-1.,0],(N,1)))
        for i in range(N):
            if p[i,0]<1e8 and p[i,1]>1.5:ends.append((p[i],A(s*r.uniform(-.1,1.1),r.uniform(-.1,.7),r.uniform(-.9,.9)),r.uniform(.022,.055),r.uniform(.0014,.0025),0))
    # the cowl: rolls of cloth round the throat that meet under the clasp
    for i in range(4):
        q=[A(math.sin(a)*(.112+.012*i),1.60+.105*(.5-.5*math.cos(a))**.7-.016*i+.004*math.sin(a*5+i*2),-.012+math.cos(a)*(.122+.016*i)+(.03 if math.cos(a)>0 else 0)*math.cos(a)) for a in np.linspace(0,6.2832,29)];f.path(q,[.0165+.004*math.sin(j*1.7+i) for j in range(29)],WOOL,(CL,0x171b24)[i%2],'chest',layer='co',k=.012)
    man=f;rime=piece('rime',1.0,.0036)
    for i,(p,d,L,w,ed) in enumerate(ends):
        d=d/np.linalg.norm(d);b=bn(p[0]);m=p+d*L*.5+A(*r.uniform(-.006,.006,3));e=p+d*L+A(0,-.014*ed,0)+A(*r.uniform(-.008,.008,3));ice=i%3>0 or not ed;f=rime if ice else man;co=FR if ice else CL;f.path([p-d*.008,m,e],[w,w*.6,.0009],WOOL,co,b,layer='t%d'%(i%3),k=.005)
        if i%2:v=A(*r.uniform(-1,1,3));v/=np.linalg.norm(v);f.cap(m,m+(d*.5+v*.8)*L*.4,w*.5,.0008,WOOL,co,b,layer='t%d'%(i%3),k=.003)
    # ---- the clasp
    f=piece('clasp',1.2,.003);c=A(0,1.575,.196);R=face((0,.12,1));f.plate(c-A(0,.052,.1),face((0,.0,1)),.02,.104,.104,BLACK,S0,'chest',ang=.62,pt=.05,keel=.012,bead=.0036,kw=.14,layer='m')
    f.ell(c,(.021,.032,.014),BLACK,ED,'chest',R=R,layer='g',k=.006);f.cap(c+A(0,.034,.004),c+A(0,-.036,.004),.003,.003,BLACK,ED,'chest',layer='g',k=.012)
    for s in(-1,1):
        for q,l in((.25,.075),(-.18,.066),(-.6,.045)):f.cap(c+A(s*.012,q*.02,.002),c+A(s*l,q*l*.55+.0,-.012-.1*l),.0085,.003,BLACK,S0,'chest',sz=.6,layer='g',k=.006)
        f.draw(curl((.006,-.045),-.2,.055,1.8,.002,1)+curl((.006,-.07),.1,.04,-1.8,.0017,0),flat(c,(1,0,0),(0,1,0),(0,0,1),s,.2))
    # ---- two chains of the breast hang from rosettes, below the clasp and over the plates
    f=piece('rosette',4.0,.003);C_=J['chain'];RO=[]
    for s in(-1,1):
        q,_=outer(('breast',),[(s*.128,C_[1],.5)],(0,0,-1));c=q[0]+A(0,0,.002);n=face((s*.42,.35,1));f.ell(c,(.0185,.0185,.007),BLACK,S0,'chest',R=n,layer='g',k=.004);f.tor(c+n@A(0,0,.003),.0165,.0028,BLACK,ED,'chest',R=n@rot(1.5708,0,0),layer='g',k=.002);f.ell(c+n@A(0,0,.007),(.008,.008,.007),BLACK,ED,'chest',R=n,layer='g',k=.003)
        for i in range(8):an=i*.7854;f.cap(c+n@A(0,0,.006),c+n@A(math.cos(an)*.015,math.sin(an)*.015,.004),.0026,.0014,BLACK,ED,'chest',layer='g',k=.002)
        RO.append(c+n@A(0,-.004,.012));f.tor(RO[-1]+A(0,-.008,0),.0068,.0022,BLACK,ED,'chest',R=rot(1.5708,0,0),layer='ri',k=0)
    # the links themselves are bodies of their own in the game (src/chains.js), here is the line on which they rest
    for nm,dip,rad in(('c1',.098,.0066),('c2',.142,.0056)):
        t=np.linspace(-1,1,61);x=t*RO[1][0];y=RO[0][1]-.012-dip*(1-t*t*(.86+.14*t*t));q,_=outer(('breast','clasp'),np.stack([x,y,0*x+.5],1),(0,0,-1),rad+.0012);q[:,2]=smooth(q[:,2],3);e=np.clip((np.abs(t)-.86)/.14,0,1);q[:,2]=q[:,2]*(1-e)+np.maximum(q[:,2],RO[0][2])*e;MARK[nm]=even(np.r_[[RO[0]],q[2:-2],[RO[1]]],.012)
    # ---- a chain round the belt, over everything that hangs there; on it, by five rings, the bar with the front cloth
    f=piece('girdle',3.0,.003);W_=('belt','fauld2','ts1L','ts1R','ts3L','ts3R','culet');ra=lambda a:np.stack([np.sin(a),0*a,np.cos(a)],1)
    def ring(a,y,gap):q,_=outer(W_,ra(a)*.6+np.stack([0*a,y,0*a],1),-ra(a),gap);return q
    hk=(1.22,2.72);yb=lambda a:1.101-.030*np.maximum(0,1-(a/1.22)**2)
    for lo,hi in((-hk[0],hk[0]),(hk[1],6.2832-hk[1])):
        a=np.linspace(lo,hi,90);y=yb(a) if lo<0 else 1.099-.016*(1-((a-3.1416)/(3.1416-hk[1]))**2);q=ring(a,y,.0082);rr=np.hypot(q[:,0],q[:,2]);r2=smooth(rr,6);q[:,0]*=r2/rr;q[:,2]*=r2/rr;MARK['g1' if lo<0 else 'g2']=even(q,.012)
        for e in(q[0],q[-1]):n=A(e[0],0,e[2]);n/=np.linalg.norm(n);R=face(n);f.ell(e-n*.004,(.0135,.0165,.006),BLACK,S0,'hips',R=R,layer='h',k=.003);f.cap(e+A(0,.009,0),e+n*.012+A(0,.002,0),.003,.0026,BLACK,ED,'hips',layer='h',k=.003);f.cap(e+n*.012+A(0,.002,0),e+n*.009-A(0,.009,0),.0026,.001,BLACK,ED,'hips',layer='h',k=.002)
        if lo<0:FR_=q
    fz=lambda x:np.interp(x,FR_[:,0],FR_[:,2]);fy=lambda x:np.interp(x,FR_[:,0],FR_[:,1])
    f=piece('rod',5.0,.003);x=np.linspace(-.142,.142,25);q,_=outer(('belt','ts1L','ts1R'),np.stack([x,0*x+1.040,0*x+.5],1),(0,0,-1),.013);z=smooth(q[:,2],6);z=np.maximum(z,z[::-1]);z=np.maximum(z,.196-1.25*x*x);BAR=np.stack([x,0*x+1.040,z],1);f.path(BAR,[.0062]*25,BLACK,S0,'rod',layer='m',k=.002)
    for i in(0,24):d=BAR[i]-BAR[abs(i-1)];d/=np.linalg.norm(d);f.ell(BAR[i],(.0095,.0095,.0095),BLACK,ED,'rod',layer='m',k=.003);f.cap(BAR[i],BAR[i]+d*.03,.0062,.0006,BLACK,ED,'rod',layer='m',k=.002)
    MARK['bar']=BAR;bz_=lambda x_:np.interp(x_,x,z);RX=(-.112,-.056,0,.056,.112)
    # ---- the yoke of the cloak: a leather band over the shoulder blades, riveted to the back plate, held by two great brooches
    f=piece('yoke',3.0,.0034);a=np.linspace(-1,1,33);x=a*.178;y=1.532+.046*np.abs(a)**2.2;q,ok=outer(('back','gorget','under'),np.stack([x,y,0*x-.6],1),(0,0,1),.010);z=-smooth(-q[:,2],5);YK=np.stack([x,y,z],1);MARK['yoke']=YK
    for i in range(32):
        c=(YK[i]+YK[i+1])/2;d=YK[i+1]-YK[i];l=np.linalg.norm(d);d/=l;n=A(d[2],0,-d[0]);n=n*(-1 if n[2]>0 else 1);n/=np.linalg.norm(n);u=np.cross(n,d);f.box(c,(l/2+.003,.017,.0042),LEATHER,LE,'chest',R=np.stack([d,u,n],1),r=.003,layer='m',k=.004)
        for q_ in(-1,1):f.cap(YK[i]+u*.0145*q_+n*.004,YK[i+1]+u*.0145*q_+n*.004,.0017,.0017,LEATHER,0x2a201a,'chest',layer='m',k=.001)
        if i%4==2:f.ell(c+n*.005,(.0062,.0062,.0045),BLACK,ED,'chest',R=face(n),layer='m',k=.001)
    for s in(-1,1):
        c=YK[-1 if s>0 else 0]+A(0,0,-.006);n=face((s*.35,.1,-1));f.ell(c,(.031,.031,.010),BLACK,S0,'chest',R=n,layer='b',k=.004);f.tor(c+n@A(0,0,.004),.028,.0036,BLACK,ED,'chest',R=n@rot(1.5708,0,0),layer='b',k=.003);f.ell(c+n@A(0,0,.010),(.0115,.0115,.009),BLACK,ED,'chest',R=n,layer='b',k=.004)
        for i in range(10):an=i*.6283;f.cap(c+n@A(0,0,.009),c+n@A(math.cos(an)*.0265,math.sin(an)*.0265,.006),.0034,.0018,BLACK,ED,'chest',layer='b',k=.002)
    f=piece('dagger',.8);a=J['dag']+A(-.035,-.0,-.02);b=a+A(-.035,-.27,-.07);f.cap(a+A(0,-.03,0),b,.0165,.006,LEATHER,LE,'dag',sz=.6,layer='m');f.tor(a+A(-.001,-.035,-.001),.0165,.0045,BLACK,ED,'dag',R=axis(b-a),layer='rim');f.cap(b,b+(b-a)*.06,.009,.002,BLACK,ED,'dag',layer='rim');f.cap(a,a+A(.012,.095,.025),.0105,.0115,LEATHER,BK,'dag',layer='gr');f.cap(a+A(-.034,.0,.0),a+A(.036,-.004,.012),.0065,.0065,BLACK,ED,'dag',layer='rim',k=.004);horn(f,a+A(.012,.098,.026),(.1,1,.25),.03,.013,'dag',n=1)
    f=piece('pouch',.7);c=J['pouch']+A(.062,-.058,-.052);f.box(c,(.024,.04,.045),LEATHER,LE,'pouch',r=.016,layer='m');f.box(c+A(.006,.016,0),(.024,.028,.047),LEATHER,0x120d0b,'pouch',r=.013,layer='fl');buckle(f,c+A(.031,-.006,0),face((1,0,0)),.011,'pouch');f.box(c+A(-.004,.05,0),(.01,.02,.02),LEATHER,0x120d0b,'pouch',r=.004,layer='fl2')
    # ---- the helm: a tall closed bucket, two slanted slits and a gap down both sides of a long nose blade
    f=piece('helm',3.0,.0034);f.lay('m');h=A(0,1.682,0);H_='head';o=dict(layer='m')
    f.ell(h+A(0,.2,-.006),(.101,.085,.118),BLACK,S0,H_,k=.02,**o);f.cone(h+A(0,-.05,.004),h+A(0,.205,-.004),.1005,.101,BLACK,S0,H_,sz=1.17,k=.02,**o)
    f.cap(h+A(0,.235,.098),h+A(0,.12,.124),.010,.013,BLACK,S0,H_,k=.045,**o);f.cap(h+A(0,.12,.124),h+A(0,-.07,.106),.013,.018,BLACK,S0,H_,k=.045,**o)
    f.cut('ell',h+A(0,.06,-.006),(.0925,.24,.107),k=.004,**o)
    for s in(-1,1):f.cut('box',h+A(s*.1,-.116,.03),(.13,.062,.3),R=rot(0,0,s*.2),k=.004,**o)
    f.cut('box',h+A(0,-.07,-.13),(.2,.075,.13),k=.006,**o)
    for s in(-1,1):
        q=[(.021,.098),(.034,.113),(.055,.127),(.082,.148)];w=[.006,.0098,.0092,.0022]
        for i in range(3):
            (xa,ya),(xb,yb)=q[i],q[i+1];an=math.atan2(yb-ya,xb-xa);f.cut('box',h+A(s*(xa+xb)/2,(ya+yb)/2,.12),(math.hypot(xa-xb,ya-yb)/2+.003,(w[i]+w[i+1])/2,.09),R=rot(0,0,s*an),k=.002,**o)
        for (xa,ya),(xb,yb) in(((.0225,.104),(.0175,.03)),((.0175,.034),(.0112,-.1))):an=math.atan2(xa-xb,ya-yb);f.cut('box',h+A(s*(xa+xb)/2,(ya+yb)/2,.13),(.0066,math.hypot(xa-xb,ya-yb)/2+.002,.09),R=rot(0,0,-s*an),k=.0015,**o)
        for i in range(3):
            for j in range(2):a=s*(.62+.16*i);f.cut('cap',h+A(math.sin(a)*.2,.035-.026*j-.008*i,math.cos(a)*.2),h+A(math.sin(a)*.05,.035-.026*j-.008*i,math.cos(a)*.05),.0027,.0027,k=.001,**o)
        # raised lips round the slits
        f.draw([(np.array([(.0305,.092),(.05,.108),(.075,.13),(.0945,.152)]),np.array([.0032,.0032,.003,.002])),(np.array([(.014,.115),(.032,.128),(.055,.142),(.09,.16)]),np.array([.0026,.003,.003,.002])),(np.array([(.0305,.092),(.0285,.05),(.0245,0),(.0205,-.05),(.0185,-.068)]),.0032),(np.array([(.0185,-.066),(.045,-.058),(.07,-.052),(.096,-.045)]),.0036)],flat(h,(1,0,0),(0,1,0),(0,0,1),s,.35))
        f.draw(curl((.008,.185),-.1,.075,1.9,.0023,2)+curl((.008,.165),.35,.06,-2.1,.0021,1)+curl((.012,.15),.15,.05,1.9,.0019,1)+curl((.008,.2),.5,.05,-2.2,.002,1),flat(h,(1,0,0),(0,1,0),(0,0,1),s,.35))
        f.draw(fan([bz((.03,-.05),(.034,.02),(.04,.08),n=14),bz((.034,-.05),(.05,0),(.062,.05),(.066,.105),n=16),bz((.042,-.046),(.075,-.01),(.09,.04),(.096,.12),n=16),bz((.055,-.04),(.1,-.02),(.125,.05),(.135,.14),n=16)],(.45,.75),.0021,.2,seed=9),wrapc(h,rot(),.1,s,1.15))
        f.draw(curl((.12,.19),2.9,.06,1.8,.002,1)+curl((.13,.17),.2,.08,-1.7,.002,1),wrapc(h,rot(),.1,s,1.15))
    # the blade of the nose
    q=[(.232,.128),(.17,.146),(.11,.157),(.05,.158),(-.0,.152),(-.03,.145)];w=[.013,.0125,.0118,.0098,.006,.0012]
    for i in range(5):f.spike(h+A(0,q[i][0],q[i][1]-.004),h+A(0,q[i+1][0],q[i+1][1]-.004),w[i]*1.12,w[i+1]*1.12,BLACK,ED,H_,(0,0,1),sz=1.0,layer='nose',k=0)
    f.ell(h+A(0,.08,-.004),(.08,.17,.094),LEATHER,0x030304,H_,layer='dark',k=0)
    for i in range(3):f.plate(h+A(0,.02-.03*i,-.01),face((0,0,-1)),.026,.112+.01*i,.102+.008*i,BLACK,(S1,S0,S1)[i],H_,ang=1.25,sz=1.1,pt=.012,keel=.005,bead=.0034,layer='nape%d'%i)
    # ---- the crown grows out of the helm: tall needles and hanging arcs between them
    f=piece('crown',3.0,.0032);b=h+A(0,.222,-.004);f.lay('m');f.plate(b,rot(),.024,.1055,.109,BLACK,S0,H_,sz=1.17,bead=.0042,pt=.006,peak=.0,t=.0038,layer='m')
    P_=lambda a,r=.112,y=0:b+A(math.sin(a)*r,y,math.cos(a)*r*1.17);N=16;hs=[.36,.095,.185,.105,.195,.1,.155,.09,.165,.09,.155,.1,.195,.105,.185,.095]
    for i in range(N):
        a=i/N*6.2832;l=hs[i];p=P_(a,.111,.0);u=A(math.sin(a)*.11,1,math.cos(a)*.11);u/=np.linalg.norm(u);big=i%2==0;tg=A(math.cos(a),0,-math.sin(a));ts=(-.02/l,.1,.24,.5,.8,1);w=(.0125,.0095,.0066,.0046,.0028,.0008) if big else (.0085,.006,.0042,.003,.0019,.0006)
        if i==0:w=(.0205,.018,.0138,.0088,.0048,.0009);u=A(0,1,.05);u/=np.linalg.norm(u)
        rd=A(math.sin(a),0,math.cos(a))
        for k in range(5):(f.spike(p+u*l*ts[k],p+u*l*ts[k+1],w[k]*1.15,w[k+1]*1.15,BLACK,ED,H_,rd,sz=.85,layer='sp%d'%(i%3),k=0) if big else f.cap(p+u*l*ts[k],p+u*l*ts[k+1],w[k],w[k+1],BLACK,S0,H_,sz=.7,layer='sp%d'%(i%3),k=0))
        if big:f.ell(p+u*l*.3,(w[2]*1.45,.0035,w[2]*1.45),BLACK,ED,H_,layer='sp%d'%(i%3),k=.005);[horn(f,p+u*l*.12,tg*sg+u*1.2,.03 if i else .045,.0048,H_,bend=u*.5,n=2) for sg in(-1,1)]
        a2=a+6.2832/N;q=[P_(a+(a2-a)*t,.1115,.05*(2*t-1)**2+.018) for t in np.linspace(0,1,9)];f.path(q,[.0042,.0036,.0032,.003,.003,.003,.0032,.0036,.0042],BLACK,ED,H_,layer='arc',k=.004)
        f.draw([(bz((.0,-.02),(.011,-.004),(.022,.02),n=7),.0019),(bz((.0445,-.02),(.033,-.004),(.022,.02),n=7),.0019)],wrapc(b,rot(0,a,0),.109,1,1.17))
    f.draw([(np.stack([np.linspace(-.35,.35,70),np.full(70,-.019)],1),.0026)],wrapc(b,rot(),.111,1,1.17))
    # ---- the sword: long, straight, a carved guard with horned ends
    W=J['sword'];f=piece('blade',2.0,.0034);n_=20;tip=1.41
    wd=lambda t:.0305*(1-.30*t) if t<.9 else .0305*.73*(1-((t-.9)/.1)**1.5)+.0004
    f.cap(W+A(0,.15,0),W+A(0,1.24,0),.0315,.0232,BLADE,BL,'sword',sz=.2,layer='m',k=0);f.cap(W+A(0,1.238,0),W+A(0,1.33,0),.0232,.0145,BLADE,BL,'sword',sz=.2,layer='m',k=0);f.cap(W+A(0,1.33,0),W+A(0,1.408,0),.0145,.0007,BLADE,BL,'sword',sz=.2,layer='m',k=0)
    for s in(-1,1):
        for x in(-.0085,.0085):f.cut('cap',W+A(x,.17,s*.0098),W+A(x*.5,1.12,s*.0072),.0058,.0032,layer='m',k=.003)
        f.draw([(bz((0,.17),(0,.6),(0,1.15),n=30),.0014)],flat(W,(1,0,0),(0,1,0),(0,0,s),1,.1))
        for i in range(9):y=.27+i*.036;f.box(W+A(0,y,s*.0078),(.0014,.011,.0012),GLOW,0x9fc4ff,'sword',r=.0008,layer='ru',k=0);f.box(W+A((.004 if i%2 else -.004),y+(.004 if i%3 else -.004),s*.0078),(.0036,.0013,.0012),GLOW,0x9fc4ff,'sword',R=rot(0,0,.6 if i%2 else -.6),r=.0008,layer='ru',k=0)
    f=piece('guard',2.2,.0028);o=dict(layer='m',k=.0012)
    for s in(-1,1):
        f.path([W+A(s*x,y,0) for x,y in((.0,.128),(.05,.138),(.1,.146),(.15,.143))],[.0085,.0062,.0054,.008],BLACK,ED,'sword',**o);f.path([W+A(s*x,y,0) for x,y in((.012,.185),(.045,.163),(.09,.166),(.146,.158))],[.007,.0046,.0044,.006],BLACK,ED,'sword',**o)
        f.path([W+A(s*x,y,0) for x,y in((.166,.098),(.16,.12),(.157,.15),(.166,.185),(.185,.228))],[.0012,.0075,.0115,.0078,.001],BLACK,ED,'sword',sz=.8,**o)
        for x in(.034,.062,.092,.12):f.path([W+A(s*(x-.012),.137+.02*(x/.12)*.4,0),W+A(s*x,.152,0),W+A(s*(x+.012),.166,0)],[.0026,.0032,.0026],BLACK,ED,'sword',**o);f.path([W+A(s*(x+.012),.143,0),W+A(s*x,.152,0),W+A(s*(x-.012),.166,0)],[.0026,.0032,.0026],BLACK,ED,'sword',**o)
        f.box(W+A(s*.078,.152,0),(.0035,.014,.0085),BLACK,S0,'sword',r=.002,layer='b');f.path([W+A(s*x,y,0) for x,y in((.016,.18),(.03,.2),(.028,.225),(.046,.236))],[.007,.0055,.0045,.0008],BLACK,ED,'sword',**o)
        for z in(-1,1):f.cap(W+A(s*.014,.2,z*.008),W+A(0,.3,z*.0085),.0042,.0012,BLACK,ED,'sword',**o)
    f.ell(W+A(0,.158,0),(.021,.036,.0135),BLACK,S0,'sword',**o)
    for z in(-1,1):f.cap(W+A(0,.118,z*.013),W+A(0,.29,z*.0095),.0035,.0014,BLACK,ED,'sword',**o)
    f=piece('grip',1.1,.003);f.cap(W+A(0,-.118,0),W+A(0,.12,0),.0148,.0168,LEATHER,LE,'sword',layer='m')
    for i in range(19):y=-.112+i*.0122;f.tor(W+A(0,y,0),.0155+.002*(y+.118)/.24,.0036,LEATHER,0x241a15,'sword',R=rot(.16,0,.1),layer='w%d'%(i%2),k=.002)
    f.tor(W+A(0,-.122,0),.0165,.0042,BLACK,ED,'sword',layer='r');f.tor(W+A(0,.118,0),.018,.0045,BLACK,ED,'sword',layer='r');f.cone(W+A(0,-.165,0),W+A(0,-.125,0),.027,.014,BLACK,S0,'sword',layer='p',k=.006);f.cone(W+A(0,-.21,0),W+A(0,-.165,0),.002,.027,BLACK,S0,'sword',layer='p',k=.004)
    for i in range(6):a=i/6*6.2832;f.path([W+A(math.sin(a)*.0155,-.126,math.cos(a)*.0155),W+A(math.sin(a)*.0295,-.165,math.cos(a)*.0295),W+A(0,-.214,0)],[.0024,.0032,.0012],BLACK,ED,'sword',layer='p',k=.004)
def last():P['mantle']=P.pop('mantle');P['rime']=P.pop('rime')
def wrap(a):return math.atan2(math.sin(a),math.cos(a))
build();last()
def allprims():
    L=[]
    for f,_,_ in P.values():L+=f.P
    return np.array(L,PT)
