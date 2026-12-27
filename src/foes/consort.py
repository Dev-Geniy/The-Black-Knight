# Olga, the queen, the king's wife: a grown woman of the same clay and the same bones as the woman by the throne (lady.py), but with a face, hair and clothes of her own.
# Light hair to the shoulders under a thin golden circlet, a fitted dark dress on thin straps with a lace edge.  The skirt below the sash is made in the game (src/consort.js)
import os;os.environ['CONSORT']='1'
import lady;from lady import *
lady.TONE=TONE=0xe2b192;lady.LIPC=0xb8706a
FACE.update(chin=(-.0885,.0655,.0148,.0112,.0118),jaw=.90,cheek=1.02,full=1.10,nose=.96,tip=.0014,lip=.82,lips=0x8a4640,iris=0x5d7c8c,brow=0x8a6a48,arch=.0022,soft=.0078,smile=.0052,notch=False,bold=.62,lid=0xc79a82,paint=False,open=1.22,lift=.0020,boots=False,rest=-.19)
GLD=0xd0a040;FAIR=0xc8a468;INK=0x2c2023;INK2=0x3a2b2e;LAC=0x1f1619;PEARL=0xe6dccb

def trunk():# a smooth dressed form: clothes of many kinds are put on it in the game (src/wardrobe.js), and it is never seen without them
    body();f=P['body'][0];K=dict(layer='b');c=lambda a,b,r1,r2,bn,k=.05,**o:f.cap(a,b,r1,r2,SKN,TONE,bn,k=k,**K,**o);e=lambda p,r,bn,k=.06,**o:f.ell(p,r,SKN,TONE,bn,k=k,**K,**o)
    e((0,1.262,-.018),(.112,.140,.086),'chest',b1='spine',ya=1.2,yb=1.1,k=.03);c((0,1.18,-.013),(0,1.055,-.006),.092,.091,'spine',sx=1.06,sz=.79,b1='hips',ya=1.09,yb=.99);e((0,.950,-.010),(.143,.088,.089),'hips',k=.06)
    e((0,1.268,.038),(.078,.040,.046),'chest',k=.03)

def gown():
    f=piece('gown',1.25,.0032);K=dict(layer='m');c=lambda a,b,r1,r2,bn,k=.05,**o:f.cap(a,b,r1,r2,CLOTH,INK,bn,k=k,**K,**o);e=lambda p,r,bn,k=.06,**o:f.ell(p,r,CLOTH,INK,bn,k=k,**K,**o)
    e((0,1.265,-.018),(.122,.155,.095),'chest',b1='spine',ya=1.2,yb=1.1);c((0,1.18,-.013),(0,1.055,-.006),.098,.097,'spine',sx=1.06,sz=.79,b1='hips',ya=1.09,yb=.99);e((0,.950,-.010),(.150,.095,.096),'hips',k=.07);e((0,1.29,.048),(.096,.064,.052),'chest',k=.06)
    for s in(-1,1):e((s*.060,1.284,.050),(.060,.064,.058),'chest',k=.05);e((s*.055,1.285,-.082),(.074,.085,.036),'chest',k=.06)
    # the upper edge: a soft heart in front, straight behind
    f.cut('box',(0,1.555,.10),(.4,.212,.10),k=.006,**K);f.cut('box',(0,1.555,-.12),(.4,.232,.12),k=.006,**K);f.cut('box',(0,.80,0),(.4,.13,.3),k=.004,**K)
    an=np.linspace(0,6.2832,65);ring=lambda y:([(math.sin(a)*.3,y(a),math.cos(a)*.3-.01) for a in an],[(math.sin(a),0,math.cos(a)) for a in an])
    w=dict(b1='spine',ya=1.2,yb=1.1);R=np.random.RandomState(8)
    for i in range(11):# the cloth is gathered: soft folds that run a little aslant from the lacing to the seams
        y0=1.250-i*.024+.006*R.rand();b='chest' if y0>1.14 else 'spine';o=w if y0>1.14 else dict(b1='hips',ya=1.09,yb=.99);p=R.rand()*6.3;q,u=lie(['gown'],*ring(lambda a:y0+.016*math.sin(a+p)+.006*math.sin(a*3+p)),64);m=len(q)
        f.path(q-u*.0014,[.0030*(.35+.45*abs(math.sin(j/m*6.2832*1.5+p)))*(1+.25*math.sin(j*.7+p)) for j in range(m)],CLOTH,(INK,INK2)[i%2],b,layer='m',k=.012,**o)
    q,u=lie(['gown'],*ring(lambda a:1.332 if math.cos(a)>-.1 else 1.312),96)# lace on the edge: a cord and small leaves
    f.path(q+u*.0008,[.0024]*len(q),CLOTH,LAC,'chest',layer='tr',k=.0015,**w)
    for i in range(0,len(q)-1,2):f.ell(q[i]+u[i]*.0012+A(0,.0055,0),(.0052,.0066,.0018),CLOTH,LAC,'chest',R=face(u[i]),layer='tr',k=.002,**w)
    # thin straps over the shoulders
    for s in(-1,1):
        q,u=lie(['gown','body'],[(s*.080,1.335,.3),(s*.090,1.38,.25),(s*.098,1.45,.10),(s*.098,1.50,-.03),(s*.092,1.44,-.16),(s*.080,1.36,-.3),(s*.075,1.305,-.3)],[(0,0,1),(0,.3,1),(0,1,.7),(0,1,0),(0,.7,-1),(0,.1,-1),(0,0,-1)],40);f.path(q+u*.0018,[.0030]*len(q),CLOTH,LAC,'chest',layer='s%d'%(s>0),k=.0015)
    # the lacing in the middle: a cord, crossings, a small bow with two long ends
    q,u=lie(['gown'],[(0,1.325,.3),(0,1.0,.3)],(0,0,1),40);f.path(q+u*.0016,[.0021]*len(q),CLOTH,LAC,'chest',layer='c',k=.001,**w)
    for i in range(6):
        for s in(-1,1):y=1.300-i*.020;g,u=lie(['gown'],[(-s*.012,y,.3),(s*.012,y-.014,.3)],(0,0,1),6);f.path(g+u*.0022,[.0014]*len(g),CLOTH,LAC,'chest',layer='c%d'%(s>0),k=.0006,**w)
    o,ok=ray(['gown'],[(0,1.318,.3)],(0,0,-1));o=o[0]+A(0,0,.005);f.ell(o,(.0048,.0048,.0042),CLOTH,LAC,'chest',layer='bw',k=.001)
    for s in(-1,1):
        f.path([o,o+A(s*.014,.011,.003),o+A(s*.030,.008,.001),o+A(s*.028,-.006,.001),o+A(s*.012,-.004,.003),o],[.0019]*6,CLOTH,LAC,'chest',layer='bw',k=.001)
        g,u=lie(['gown'],[(s*.004,1.312,.3),(s*.012,1.27,.3),(s*.009,1.19+.02*s,.3)],(0,0,1),16);f.path(g+u*.004,[.0018]*len(g),CLOTH,LAC,'chest',layer='bw',k=.001,**w)
    for s,n in((1,'L'),(-1,'R')):hand(n,s,False)
    p=J['haL']+nz(J['faL']-J['uaL'])*.092+A(0,0,.0265-.0175*2);f=P['handL'][0];f.tor(p-A(-.907,-.42,0)*.003,.0092,.0016,STEEL,GLD,'fiL',R=axis(nz(nz(J['faL']-J['uaL'])*.62+A(-.907,-.42,0)*.78)),layer='ring',k=.0005)# the ring of a wife

def jewels():
    f=piece('jewel',1.2,.0022)# a thin chain with one pearl
    a_=np.linspace(-1.25,1.25,33);q,ok=ray(['body'],[(math.sin(a)*.25,1.478-.050*math.cos(a),math.cos(a)*.25-.02) for a in a_],np.array([-A(math.sin(a),0,math.cos(a)) for a in a_]));q=q[ok];f.path(q+A(0,0,.0010),[.0013]*len(q),STEEL,GLD,'chest',b1='neck',ya=1.45,yb=1.50,layer='c',k=.001)
    q,ok=ray(['body'],[(0,1.421,.3)],(0,0,-1));f.ell(q[0]+A(0,0,.004),(.0052,.0058,.0050),HORN,PEARL,'chest',layer='s',k=0)
    # the sash hides where the bodice ends and the skirt begins
    f=piece('belt',1.1,.003);an=np.linspace(0,6.2832,49);pts=[(math.sin(a)*.2,1.000,math.cos(a)*.2-.008) for a in an];dd=np.array([(math.sin(a),.12,math.cos(a)) for a in an]);q,u=belt(f,['gown'],pts,dd,.0150,'hips',INK,t=.0038,gap=.0085,edge=False,n=52,far=0,layer='m')
    for v in(-.010,-.002,.007):f.path([a+b*.0036+A(0,v+.002*math.sin(i*.9+v*300),0) for i,(a,b) in enumerate(zip(q,u))],[.0036]*len(q),CLOTH,INK2,'hips',layer='m',k=.004)
    # a thin golden circlet, higher over the forehead
    f=piece('crown',1.0,.0021);o=HD+A(0,.066,-.020);R=rot(-.13,0,0);rx,rz=.0900,.1075;on=lambda a,y=0,g=0:o+R@A(math.sin(a)*(rx+g),y,math.cos(a)*(rz+g));an=np.linspace(0,6.2832,61);f.path([on(a) for a in an],[.0026]*61,STEEL,GLD,'head',layer='h',k=.001)
    for i in range(-4,5):
        a=i*.155;h=.026-.0045*abs(i);f.path([on(a-.075,.001),on(a-.03,h*.55),on(a,h),on(a+.03,h*.55),on(a+.075,.001)],[.0017]*5,STEEL,GLD,'head',layer='l%d'%(i%2),k=.0008);f.ell(on(a,h+.001),(.0030,)*3 if i else (.0046,)*3,HORN,PEARL,'head',layer='s',k=0)

def tresses():# parted a little aside, in soft waves to the shoulders
    f=piece('hair',3.2,.0028);c=HD;R=np.random.RandomState(4);L=dict(layer='h');HC=FAIR
    f.ell(c+A(0,.040,-.022),(.0775,.0865,.0955),HR,HC,'head',k=.006,**L);f.cut('ell',c+A(0,-.026,.085),(.0660,.106,.066),layer='h',k=.008);f.cut('box',c+A(0,-.235,0),(.3,.2,.3),layer='h',k=.01)
    f.path([c+A(0,.0,-.085),c+A(0,-.1,-.105),c+A(0,-.17,-.115),c+A(0,-.225,-.112)],[.055,.056,.040,.014],HR,HC,'hb1',b1='hb2',ya=1.5,yb=1.4,sx=1.25,sz=.5,k=.02,**L)
    for s in(-1,1):f.path([c+A(s*.052,.01,-.055),c+A(s*.060,-.08,-.075),(s*.070,1.47,-.085),(s*.074,1.42,-.085),(s*.072,1.37,-.080)],[.026,.022,.018,.012,.006],HR,HC,'hb1',b1='hb2',ya=1.52,yb=1.40,k=.012,**L)
    f.ell(c+A(0,.082,.026),(.060,.040,.048),HR,HC,'head',k=.010,**L)
    def strand(pts,r0,b1,b2,ya,yb,wave=.009,k=.0012,start=.6):
        q=np.array([np.asarray(x,float) for x in pts]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(12,int(d[-1]/.026));t=np.linspace(0,d[-1],n);q=np.stack([np.interp(t,d,q[:,i]) for i in range(3)],1)
        for _ in range(3):q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4
        ph=R.rand()*6.3;u=np.clip((t/d[-1]-.35)/.65,0,1);q[:,0]+=wave*u*np.sin(u*11+ph);q[:,2]+=wave*.7*u*np.cos(u*10+ph);GUIDES.append((q.copy(),r0,b1,b2,ya,yb));m=max(5,int((q[:,1]>1.475).sum()))
        f.path(q[:m],[r0*(start+(1.15-start)*math.sin(min(1,i/6)*1.57))*.80*min(1,.25+(m-1-i)*.25) for i in range(m)],HR,(HC,0xb48c50,0xdcbc84,0xa07a44)[R.randint(4)],b1,b1=b2,ya=ya,yb=yb,sz=.55,k=k,**L)
    def crown(a,z0=0,m=7,e=1.62):return [c+A(0,.040,-.022+z0*(1-t)**1.5)+A(math.sin(a)*math.sin(t*e+.05),math.cos(t*e+.05),math.cos(a)*math.sin(t*e+.05))*A(.0855,.0935,.1025)*(1+.02*math.sin(t*3.1)) for t in np.linspace(0,1,m)]
    for i in range(30):u=(i+.5)/30*2-1;x=u*.112;w=1-u*u;strand(crown(math.pi+u*1.5,.03*(1-abs(u)))+[(x,1.50,-.094-.042*w),(x*1.10,1.41,-.112-.026*w),(x*1.02+.01*R.randn(),1.315-.035*R.rand()+.02*u*u,-.108-.02*w+.008*R.randn())],.0128+.003*R.rand(),'hb1','hb2',1.52,1.36)
    for i in range(14):u=(i+.5)/14*2-1;x=u*.088;strand([(x*.6,1.63,-.055),(x*.95,1.57,-.095),(x*1.1,1.49,-.128),(x*1.15,1.40,-.140),(x*1.05,1.30-.03*R.rand(),-.128)],.0128,'hb2','hb3',1.36,1.2)
    for s,n in((1,'L'),(-1,'R')):
        for i in range(11):# from the parting in a soft wave over the temple and the ear, then behind the shoulder
            u=i/10;strand([c+A(.016+s*.002,.1285-.002*u,.046-.052*u),c+A(.010+s*.027,.1190,.058-.050*u),c+A(s*.054,.088+.004*u,.058-.048*u),c+A(s*.0755,.046+.004*u,.040-.036*u),c+A(s*.0835,.004,.014-.022*u),c+A(s*.0860,-.050,.004-.020*u),(s*(.098-.002*u),1.51,.012-.030*u),(s*(.112-.004*u),1.43,.038-.050*u),(s*(.098+.002*u+.006*R.randn()),1.335+.03*R.rand(),.066-.075*u)],.0098+.003*R.rand(),'head' if i<4 else 'hb1','hb1' if i<4 else 'hb2',1.56 if i<4 else 1.52,1.49 if i<4 else 1.36)
        for i in range(9):a=s*(1.35+i*.07);u=i/8;strand(crown(a,.03)+[(s*(.100-.004*u),1.50,-.025-.03*u),(s*(.118-.005*u),1.42,-.045-.04*u),(s*.112,1.32+.03*R.rand(),-.062-.035*u)],.0115,'hb1','hb2',1.52,1.36)
def shoes():# dark pumps on a small heel, the instep is bare
    for n,s in(('L',1),('R',-1)):
        F_=J['ft'+n];t=nz(A(s*.011,0,.106));Rf=face(t);b=P['body'][0];S=dict(layer='b')
        b.cap(F_+A(0,.03,0),F_+A(0,-.012,-.004),.0275,.0265,SKN,TONE,'sh'+n,b1='ft'+n,ya=.125,yb=.095,k=.02,**S);b.ell(F_+A(0,-.040,-.020),(.0225,.034,.029),SKN,TONE,'ft'+n,k=.02,**S);b.cap(F_+A(0,-.020,.012),F_+t*.105+A(0,-.056,0),.0265,.0205,SKN,TONE,'ft'+n,k=.02,**S)
        for q in(-1,1):b.ell(F_+A(q*.024,.0,-.004),(.0085,.0105,.0095),SKN,TONE,'ft'+n,k=.012,**S)
        f=piece('slip'+n,.6,.0032);S=dict(layer='b',k=.012);f.ell(F_+A(0,-.050,-.018),(.0285,.034,.036),LEATHER,LAC,'ft'+n,**S);f.cap(F_+A(0,-.070,.0),F_+t*.10+A(0,-.066,0),.0255,.0270,LEATHER,LAC,'ft'+n,sx=1.05,**S);f.cut('ell',F_+t*.034+A(0,-.018,0),(.0275,.036,.066),R=Rf,layer='b',k=.006)
        f.box(F_+A(0,-.082,-.030),(.0135,.0085,.0125),LEATHER,LAC,'ft'+n,r=.002,layer='hl',k=.002);f.path([F_+A(math.sin(a)*.0300,.012,math.cos(a)*.0310-.003) for a in np.linspace(0,6.2832,25)],[.0024]*25,LEATHER,LAC,'ft'+n,layer='an',k=.001)
        f=piece('toe'+n,.5,.0032);p=J['toe'+n];f.ell(p+t*.018+A(0,-.002,0),(.0315,.0215,.054),LEATHER,LAC,'toe'+n,R=Rf,layer='b',k=.01)
trunk();shoes();gown();head();tresses();jewels()
