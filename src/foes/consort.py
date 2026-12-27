# the queen, the king's wife: a grown woman of the same clay and the same bones as the woman by the throne (lady.py), but with a face, hair and clothes of her own.
# Fair hair to the waist under a golden crown, a gown of green velvet, ivory sleeves.  Below the girdle there is only the frame: the skirt is made in the game (src/consort.js)
import os;os.environ['CONSORT']='1'
import lady;from lady import *
lady.TONE=TONE=0xdca585;lady.LIPC=0xb45a5a
FACE.update(chin=(-.0880,.0660,.0118,.0108,.0112),jaw=.80,cheek=1.0,full=.92,nose=.88,tip=.0022,lip=.96,lips=0x7a2c30,iris=0x4f7a5c,brow=0x6e4a28,arch=.0030,soft=.0052,smile=.0044,notch=False,bold=.70,lid=0xb88068,paint=False,open=1.16,lift=.0022)
GRN=0x14553f;GRD=0x0d3a2c;IVO=0xcdbb94;GLD=0xd0a040;FAIR=0xa87a40;RUBY=0x8a1020

def trunk():# only what the gown leaves bare: the neck, the collarbones; the rest is cut away under the cloth
    body();f=P['body'][0];f.cut('box',(0,.60,0),(.6,.72,.4),layer='b',k=.002)
    for s in(-1,1):f.cut('box',(s*.36,1.2,0),(.225,.5,.3),layer='b',k=.002)

def gown():
    f=piece('gown',1.1,.0034);K=dict(layer='m');c=lambda a,b,r1,r2,bn,k=.05,col=GRN,**o:f.cap(a,b,r1,r2,CLOTH,col,bn,k=k,**K,**o);e=lambda p,r,bn,k=.06,col=GRN,**o:f.ell(p,r,CLOTH,col,bn,k=k,**K,**o)
    e((0,1.265,-.018),(.127,.158,.100),'chest',b1='spine',ya=1.2,yb=1.1);c((0,1.18,-.013),(0,1.055,-.006),.103,.101,'spine',sx=1.06,sz=.80,b1='hips',ya=1.09,yb=.99);e((0,.950,-.010),(.150,.095,.098),'hips',k=.07)
    c((-.108,1.392,-.026),(.108,1.392,-.026),.053,.053,'chest');e((0,1.29,.048),(.098,.066,.054),'chest',k=.06)
    for s,n in((1,'L'),(-1,'R')):
        U,E=J['ua'+n],J['fa'+n];d=nz(E-U);e((s*.060,1.284,.050),(.060,.064,.058),'chest',k=.05);e((s*.062,1.33,-.085),(.066,.08,.034),'chest',k=.06)
        e(U+d*.02+A(s*.004,.008,0),(.054,.070,.056),'ua'+n,R=axis(d),k=.045,b1='cla'+n,ya=1.4,yb=1.47)
    f.cut('ell',(0,1.482,.070),(.094,.086,.105),k=.006,**K);f.cut('ell',(0,1.500,-.03),(.074,.062,.10),k=.008,**K);f.cut('box',(0,.80,0),(.4,.13,.3),k=.004,**K)
    # a seam down the middle with golden cords, and the golden edge of the neck
    q=[]
    for a in np.linspace(0,6.2832,73):# where the cloth first lies above the skin, all the way round the neck
        rs=np.linspace(.045,.17,90);p=[(math.sin(a)*r,1.62,math.cos(a)*r-.025) for r in rs];g,o1=ray(['gown'],p,(0,-1,0));b,o2=ray(['body'],p,(0,-1,0));up=np.where(o1&(~o2|(g[:,1]>b[:,1]+.001)))[0];q.append(g[up[0]] if len(up) else q[-1])
    q=np.array(q);q[-1]=q[0]
    for _ in range(3):q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4;q[0]=q[-1]=(q[1]+q[0]*2+q[-2])/4
    f.path(q+A(0,.0004,0),[.0048]*len(q),STEEL,GLD,'chest',layer='tr',k=.0015)
    for s in(-1,1):
        ys=np.linspace(1.375,1.075,26);q,u=lie(['gown'],[(s*(.012+.030*((y-1.075)/.3)**1.4),y,.2) for y in ys],(0,0,1),30);w=dict(b1='spine',ya=1.2,yb=1.1);f.path(q+u*.0008,[.0026]*len(q),STEEL,GLD,'chest',layer='tr',k=.001,**w)
        for i in range(9):
            y=1.350-.031*i;h=.012+.030*((y-1.075)/.3)**1.4;q,u=lie(['gown'],[(-s*h,y,.2),(s*h,y-.022,.2)],(0,0,1),7);f.path(q+u*.0014,[.0014]*len(q),STEEL,GLD,'chest',layer='l%d'%(s>0),k=.0006,**w)
    for s,n in((1,'L'),(-1,'R')):# velvet to the elbow, ivory below it, a wide golden cuff
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);d2=nz(H-E);f=piece('sleeve'+n,.9,.0034);w=dict(b1='fa'+n,ya=E[1]+.028,yb=E[1]-.028)
        f.cap(U+d*.02,E+d*.004,.0490,.0415,CLOTH,GRN,'ua'+n,layer='m',k=.02);f.cap(E,E+d2*.03,.0385,.0385,CLOTH,IVO,'ua'+n,layer='u',k=.02,**w);f.cap(E,H-d2*.012,.0385,.0265,CLOTH,IVO,'ua'+n,layer='u',k=.02,**w)
        for t,r in((.020,.0445),(.010,.0455),(-.150,.0482)):f.tor(E-d*t if t>0 else U+d*.150,r,.0030,STEEL,GLD,'ua'+n,R=axis(d),sy=1.6,layer='tr',k=.0015)
        f.cone(H-d2*.052,H-d2*.004,.0318,.0292,STEEL,GLD,'fa'+n,rd=.002,layer='cu',k=.002)
        for t in(-.053,-.028,-.003):f.tor(H+d2*t,.0318+(.0010 if t<-.03 else -.0012),.0024,STEEL,0xe0b860,'fa'+n,R=axis(d2),layer='cu',k=.0015)
        hand(n,s,False)
    f=P['handL'][0]# the ring of a wife
    p=J['haL']+nz(J['faL']-J['uaL'])*.092+A(0,0,.0265-.0175*2);f.tor(p-A(-.907,-.42,0)*.003,.0092,.0016,STEEL,GLD,'fiL',R=axis(nz(nz(J['faL']-J['uaL'])*.62+A(-.907,-.42,0)*.78)),layer='ring',k=.0005)

def jewels():
    f=piece('jewel',1.5,.0024);T_=['body','gown']# a golden chain with a stone on the breastbone
    for r_,y0 in((.062,1.452),(.066,1.440)):
        a_=np.linspace(-1.15,1.15,29);q,ok=ray(T_,[(math.sin(a)*.25,y0+.030-.055*math.cos(a),math.cos(a)*.25-.02) for a in a_],np.array([-A(math.sin(a),0,math.cos(a)) for a in a_]))
        q=q[ok];f.path(q+A(0,0,.0015),[.0019]*len(q),STEEL,GLD,'chest',b1='neck',ya=1.45,yb=1.50,layer='c',k=.001)
    q,ok=ray(T_,[(0,1.408,.3)],(0,0,-1));p=q[0]+A(0,0,.003);f.ell(p,(.0105,.0135,.0045),STEEL,GLD,'chest',layer='c',k=.002);f.ell(p+A(0,0,.0035),(.0068,.0092,.0040),HORN,RUBY,'chest',layer='s',k=0)
    # the girdle: a wide golden belt low on the hips, over the upper edge of the skirt
    f=piece('belt',1.3,.003);Y=lambda a:1.004-.022*math.cos(a);an=np.linspace(0,6.2832,49);pts=[(math.sin(a)*.2,Y(a),math.cos(a)*.2-.008) for a in an];dd=np.array([(math.sin(a),.12,math.cos(a)) for a in an]);q,u=belt(f,['gown'],pts,dd,.0165,'hips',GRD,t=.0050,gap=.0095,edge=False,n=52,far=0,layer='m')
    for v in(-.0165,.0165):f.path([a+b*.004+A(0,v,0) for a,b in zip(q,u)],[.0034]*len(q),STEEL,GLD,'hips',layer='g',k=.001)
    for i in range(1,len(q)-1,3):f.box(q[i]+u[i]*.0055,(.0085,.0085,.0024),STEEL,GLD,'hips',R=face(u[i])@rot(0,0,.785),r=.002,layer='g2',k=.001);f.ell(q[i]+u[i]*.0085,(.0040,.0040,.0030),HORN,RUBY if i%2 else 0x1c6a4c,'hips',layer='s',k=0)
    b0,ok=ray(['gown','belt'],[(0,.982,.4)],(0,0,-1));o=b0[0]+A(0,0,.003);f.ell(o,(.026,.026,.0065),STEEL,GLD,'hips',layer='bk',k=.002);f.tor(o+A(0,0,.004),.0205,.0028,STEEL,0xe0b860,'hips',R=axis(A(0,0,1)),layer='bk',k=.001);f.ell(o+A(0,0,.0065),(.0120,.0120,.0055),HORN,RUBY,'hips',layer='s',k=0)
    # the crown: a hoop that sits on the hair, nine leaves, stones
    f=piece('crown',1.6,.0024);o=HD+A(0,.066,-.020);R=rot(-.13,0,0);rx,rz=.1005,.1165;on=lambda a,y=0,g=0:o+R@A(math.sin(a)*(rx+g+y*.10),y,math.cos(a)*(rz+g+y*.10));an=np.linspace(0,6.2832,61)
    for y,r in((-.0085,.0030),(.0085,.0030)):f.path([on(a,y) for a in an],[r]*61,STEEL,GLD,'head',layer='h',k=.002)
    for a,b in zip(an,an[1:]):f.box((on(a)+on(b))/2,(np.linalg.norm(on(b)-on(a))/2+.002,.0085,.0018),STEEL,0xb88a34,'head',R=along(on(0,.01)-on(0,-.01),A(0,0,0),(math.sin((a+b)/2)/rx,0,math.cos((a+b)/2)/rz)),r=.001,layer='h',k=.001)
    for i in range(18):
        a=i*6.2832/18;big=i%2==0;h=(.046 if i==0 else .036) if big else .019;n_=nz((math.sin(a),0,math.cos(a)));t_=nz((math.cos(a),0,-math.sin(a)));L=dict(layer='lf',k=.0022)
        f.cap(on(a,.007),on(a,h*.72),.0030,.0024,STEEL,GLD,'head',**L)
        if big:
            f.spike(on(a,h*.45),on(a,h+.006),.0062,.0008,STEEL,GLD,'head',n_,sz=.5,**L)
            for s in(-1,1):f.path([on(a,.012)+t_*s*.002,on(a,h*.42)+t_*s*.0095,on(a,h*.62)+t_*s*.0125,on(a,h*.52)+t_*s*.0160],[.0026,.0026,.0022,.0012],STEEL,GLD,'head',**L)
            f.ell(on(a,0,.0022),(.0062,.0062,.0045) if i else (.0085,.0085,.0060),HORN,RUBY if i%4==0 else 0x1c6a4c,'head',R=face(n_),layer='s',k=0)
        else:f.ell(on(a,h),(.0042,.0042,.0042),STEEL,0xe6dccb,'head',layer='p',k=0)

def tresses():# parted in the middle, combed back over the ears and loose down to the waist, with a thin plait on each side
    f=piece('hair',3.2,.0028);c=HD;R=np.random.RandomState(4);L=dict(layer='h');HC=FAIR
    f.ell(c+A(0,.040,-.022),(.0775,.0865,.0955),HR,HC,'head',k=.006,**L);f.cut('ell',c+A(0,-.026,.085),(.0660,.106,.066),layer='h',k=.008);f.cut('box',c+A(0,-.235,0),(.3,.2,.3),layer='h',k=.01)
    f.path([c+A(0,.0,-.085),c+A(0,-.1,-.105),c+A(0,-.17,-.115),c+A(0,-.23,-.118)],[.055,.058,.045,.018],HR,HC,'hb1',b1='hb2',ya=1.5,yb=1.4,sx=1.25,sz=.5,k=.02,**L)
    for s in(-1,1):f.path([c+A(s*.052,.01,-.05),c+A(s*.066,-.08,-.055),(s*.082,1.47,-.052),(s*.088,1.38,-.05),(s*.086,1.30,-.045)],[.026,.024,.022,.018,.008],HR,HC,'hb1',b1='hb2',ya=1.52,yb=1.40,k=.012,**L)
    def strand(pts,r0,b1,b2,ya,yb,wave=.009,k=.0012,start=.6):
        q=np.array([np.asarray(x,float) for x in pts]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(12,int(d[-1]/.026));t=np.linspace(0,d[-1],n);q=np.stack([np.interp(t,d,q[:,i]) for i in range(3)],1)
        for _ in range(3):q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4
        ph=R.rand()*6.3;u=np.clip((t/d[-1]-.35)/.65,0,1);q[:,0]+=wave*u*np.sin(u*11+ph);q[:,2]+=wave*.7*u*np.cos(u*10+ph);GUIDES.append((q.copy(),r0,b1,b2,ya,yb));m=max(5,int((q[:,1]>1.475).sum()))
        f.path(q[:m],[r0*(start+(1.15-start)*math.sin(min(1,i/6)*1.57))*.80*min(1,.25+(m-1-i)*.25) for i in range(m)],HR,(HC,0x946834,0xb88a4c,0x80582c)[R.randint(4)],b1,b1=b2,ya=ya,yb=yb,sz=.55,k=k,**L)
    def crown(a,z0=0,m=7,e=1.62):return [c+A(0,.040,-.022+z0*(1-t)**1.5)+A(math.sin(a)*math.sin(t*e+.05),math.cos(t*e+.05),math.cos(a)*math.sin(t*e+.05))*A(.0855,.0935,.1025)*(1+.02*math.sin(t*3.1)) for t in np.linspace(0,1,m)]
    for i in range(30):u=(i+.5)/30*2-1;x=u*.112;w=1-u*u;strand(crown(math.pi+u*1.5,.03*(1-abs(u)))+[(x,1.50,-.094-.042*w),(x*1.05,1.36,-.121-.026*w),(x*.9+.01*R.randn(),1.13-.05*R.rand()+.05*u*u,-.122-.02*w+.008*R.randn())],.0128+.003*R.rand(),'hb1','hb2',1.52,1.36)
    for i in range(14):u=(i+.5)/14*2-1;x=u*.088;strand([(x*.6,1.63,-.055),(x*.95,1.57,-.095),(x*1.1,1.48,-.128),(x*1.1,1.33,-.146),(x,1.09-.04*R.rand(),-.135)],.0128,'hb2','hb3',1.36,1.2)
    for s,n in((1,'L'),(-1,'R')):
        for i in range(11):# from the parting in a soft wave over the temple and the ear, then behind the shoulder
            u=i/10;strand([c+A(s*.002,.1290-.002*u,.046-.052*u),c+A(s*.026,.1190,.058-.050*u),c+A(s*.054,.088+.004*u,.058-.048*u),c+A(s*.0755,.046+.004*u,.040-.036*u),c+A(s*.0835,.004,.014-.022*u),c+A(s*.0850,-.050,-.020-.014*u),(s*(.092-.004*u),1.50,-.040-.020*u),(s*(.104-.006*u),1.39,-.066-.020*u),(s*(.098-.01*u+.006*R.randn()),1.20+.05*R.rand(),-.088-.02*u)],.0098+.003*R.rand(),'head' if i<4 else 'hb1','hb1' if i<4 else 'hb2',1.56 if i<4 else 1.52,1.49 if i<4 else 1.36)
        for i in range(9):a=s*(1.35+i*.07);u=i/8;strand(crown(a,.03)+[(s*(.098-.004*u),1.50,-.035-.03*u),(s*(.110-.005*u),1.40,-.055-.04*u),(s*.103,1.22+.04*R.rand(),-.075-.035*u)],.0115,'hb1','hb2',1.52,1.36)
    b=piece('braid',1.0,.0022)# the plaits run back from the temples under the crown and meet behind
    for s in(-1,1):
        N_=17
        for i in range(N_):
            t=i/(N_-1);a=.98+t*(math.pi-1.06);p=c+A(0,.028-.018*t,-.020)+A(s*math.sin(a)*.0985,0,math.cos(a)*.1140);v=nz(A(s*math.cos(a),-.05,-math.sin(a)));w=nz(np.cross(v,A(0,1,0)))*s
            for g in(-1,1):b.ell(p+A(0,g*.0044,0),(.0052,.0092,.0056),HR,(0xb88a4c,0x946834)[g>0],'head',R=np.stack([w,nz(v+A(0,g*.75,0)),nz(np.cross(w,nz(v+A(0,g*.75,0))))],1),layer='p%d'%(g>0),k=.0012)

def slippers():
    for n,s in(('L',1),('R',-1)):
        F_=J['ft'+n];t=nz(A(s*.011,0,.106));Rf=face(t);f=piece('slip'+n,.5,.0036);S=dict(layer='b',k=.02)
        f.cap(F_+A(0,.10,0),F_+A(0,0,-.002),.034,.034,CLOTH,IVO,'sh'+n,b1='ft'+n,ya=.17,yb=.10,**S);f.ell(F_+A(0,-.045,-.016),(.031,.038,.040),CLOTH,GRD,'ft'+n,**S);f.cap(F_+A(0,-.026,.016),F_+t*.112+A(0,-.058,0),.033,.024,CLOTH,GRD,'ft'+n,**S)
        f=piece('toe'+n,.5,.0034);p=J['toe'+n];f.ell(p+t*.018,(.031,.021,.054),CLOTH,GRD,'toe'+n,R=Rf,layer='b',k=.01);f.path([p+t*.03+A(-.028,.006,0),p+t*.036+A(0,.019,0),p+t*.03+A(.028,.006,0)],[.0024]*3,STEEL,GLD,'toe'+n,layer='t',k=.001)
trunk();gown();head();tresses();jewels();slippers()
