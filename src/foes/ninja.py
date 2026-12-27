# the warriors who serve the king: a hood, a steel mask with burning slits, black plates over cloth, leather harness, a sword on the back.
# every plate is a body of its own on its own joint, like the armour of the king.  L is his left hand (+x), he looks along +z
import clay;from clay import *;lib.king(1,ctypes.c_float(.0008),ctypes.c_float(.0038))
S0=0x44484f;S1=0x2f3238;S2=0x202226;ED=0x686d74;HO=0x2c2f34;SC=0x33363c;SU=0x1b1c20;PA=0x25272b;LE=0x3b3324;SK=0x8a6a58;LD=0x2b2724;GL=0x34c8ff;BL=0x8f98a8
SIDE='cla ua fa ha fg pau pa2 th sh ft toe kc tas'.split()
BN='hips spine chest neck head'.split()+[s+n for n in'LR' for s in SIDE]+'kat sc1 sc2 sd1 sd2 gun'.split();BI=clay.BI;BI.clear();BI.update({n:i for i,n in enumerate(BN)})
J={'hips':A(0,.985,0),'spine':A(0,1.12,-.005),'chest':A(0,1.3,-.012),'neck':A(0,1.572,-.022),'head':A(0,1.64,-.005),'kat':A(-.02,1.36,-.15),'sc1':A(.05,1.555,-.115),'sc2':A(.075,1.36,-.185),'sd1':A(-.015,1.55,-.12),'sd2':A(-.03,1.41,-.185)}
J['gun']=A(1.0,1.0,0);PAR=dict(gun='chest',hips=None,spine='hips',chest='spine',neck='chest',head='neck',kat='chest',sc1='chest',sc2='sc1',sd1='chest',sd2='sd1')
for n,s in(('L',1),('R',-1)):
    d=A(s*.42,-.907,0);d/=np.linalg.norm(d);U=A(s*.197,1.508,-.012);E=U+d*.295;H=E+(d*1+A(0,0,.05))/np.linalg.norm(d+A(0,0,.05))*.268
    J.update({'cla'+n:A(s*.04,1.5,-.01),'ua'+n:U,'fa'+n:E,'ha'+n:H,'fg'+n:H+d*.086+A(0,0,.004),'pau'+n:U+A(-s*.015,.02,0),'pa2'+n:U+A(-s*.005,.0,0),'th'+n:A(s*.1,.955,0),'sh'+n:A(s*.116,.522,.012),'ft'+n:A(s*.124,.098,-.012),'toe'+n:A(s*.137,.036,.107),'kc'+n:A(s*.116,.522,.012),'tas'+n:A(s*.165,1.0,.0)})
    PAR.update({'cla'+n:'chest','ua'+n:'cla'+n,'fa'+n:'ua'+n,'ha'+n:'fa'+n,'fg'+n:'ha'+n,'pau'+n:'cla'+n,'pa2'+n:'cla'+n,'th'+n:'hips','sh'+n:'th'+n,'ft'+n:'sh'+n,'toe'+n:'ft'+n,'kc'+n:'th'+n,'tas'+n:'hips'})
P={}
def piece(name,k=1.0,h=.004):
    f=Fig(len(P)+1);f.J=J;P[name]=(f,k,h);return f
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def face(n,up=(0,1,0)):z=nz(n);y=np.array(up,float);y=nz(y-z*(y@z));return np.stack([np.cross(y,z),y,z],1)
def along(a,b,n):y=nz(np.array(a,float)-np.array(b,float));n=np.array(n,float);z=nz(n-y*(n@y));return np.stack([np.cross(y,z),y,z],1)
STEEL=clay.BLACK;CLOTH=30# smoother than the lady's cloth (27)
def rivets(f,pts,b,r=.0046):
    for p in pts:f.ell(p,(r,r,r),STEEL,ED,b,layer='riv',k=0)
def light(f,pts,r,b,g=1.9):# a glowing line sunk into the plate
    f.path(pts,[r*g]*len(pts),STEEL,S2,b,layer='lamp',k=.002);f.path([p for p in pts],[r*1.0]*len(pts),STEEL,S2,b,layer='lamp',k=0)
def oval(c,rx,rz,a0=0,a1=6.2832,n=24,y=lambda a:0,R=None):
    c=np.asarray(c,float);R=np.eye(3) if R is None else R;return [c+R@A(math.sin(a)*rx,y(a),math.cos(a)*rz) for a in np.linspace(a0,a1,n+1)]
def strap(f,pts,w,b,out=None,mat=LEATHER,col=LE,layer='strap',t=.0045,**o):# a flat belt along a line: the pieces lie on their broad side
    pts=[np.asarray(p,float) for p in pts]
    for i in range(len(pts)-1):
        a,c=pts[i],pts[i+1];n=np.asarray(out(.5*(a+c)) if callable(out) else out,float);R=along(c,a,n);f.box((a+c)/2,(w,np.linalg.norm(c-a)/2+.004,t),mat,col,b,R=R,r=.0025,layer=layer,k=.004,**o)
def buckle(f,c,R,w,b):
    f.box(c,(w,w*.8,.0045),STEEL,ED,b,R=R,r=.003,layer='bk');f.cut('box',c,(w*.62,w*.45,.02),R=R,layer='bk',k=.002);f.cap(c+R@A(0,-w*.7,.002),c+R@A(0,w*.8,.006),.0026,.002,STEEL,ED,b,layer='bk',k=0)
def pouch(f,c,R,h,b,col=LE):
    c=np.asarray(c,float);f.box(c,h,LEATHER,col,b,R=R,r=.009,layer='po',k=.004);f.box(c+R@A(0,h[1]*.45,h[2]*.35),(h[0]*1.07,h[1]*.62,h[2]*.85),LEATHER,col,b,R=R,r=.008,layer='pf',k=.004);f.ell(c+R@A(0,-h[1]*.05,h[2]*1.22),(.006,.006,.004),STEEL,ED,b,R=R,layer='riv',k=0)
def ray(f_names,p,d,gap=0):# where a ray first meets the pieces already made
    p=np.asarray(p,float).reshape(-1,3);d=np.broadcast_to(nz(d),p.shape).copy() if np.ndim(d)==1 else d/np.linalg.norm(d,axis=1,keepdims=True);o=np.full(len(p),9.)
    for n in f_names:q=P[n][0].snap(p,d);t=((q-p)*d).sum(1);o=np.where((q[:,0]<1e8)&(t<o),t,o)
    return p+d*(o-gap)[:,None],o<9
def glow(f,on,p,b,r,out):# a line of light laid on what is under it; p: points in the air, out: where the light looks
    n=16;p=np.asarray(p,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],n);p=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1);o=nz(out);q,ok=ray(on,p+o*.12,-o)
    q=[x for x,k in zip(q,ok) if k]
    if len(q)<2:return
    f.path([x-o*.001 for x in q],[r*2.1]*len(q),STEEL,S2,b,layer='lp',k=.001);f.path([x+o*r*1.15 for x in q],[r*1.15]*len(q),GLOW,GL,b,layer='gl',k=0)

def groove(f,name,p,r,out,layer='m',k=.0005):# a line cut into the plate; p: points in the air
    n=14;p=np.asarray(p,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],n);p=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1);o=nz(out);q,ok=ray([name],p+o*.15,-o);q=[x+o*r*.25 for x,g in zip(q,ok) if g]
    for a,b in zip(q,q[1:]):
        if np.linalg.norm(a-b)<.06:f.cut('cap',a,b,r,r,layer=layer,k=k)
def seam(f,names,p,r,b,out,col=None,mat=None,layer='seam'):# a raised edge or a thread that lies on what is under it
    n=16;p=np.asarray(p,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],n);p=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1);o=nz(out);q,ok=ray(names,p+o*.15,-o);q=[x for x,g in zip(q,ok) if g]
    if len(q)>1:f.path(q,[r]*len(q),STEEL if mat is None else mat,ED if col is None else col,b,layer=layer,k=.0004)
def build():
    # ---- the suit: padded cloth, quilted on the belly, soft at the joints
    f=piece('suit',.62,.005)
    f.cap((0,.945,0),(0,1.12,0),.128,.114,CLOTH,PA,'hips',sx=1.16,sz=.86,b1='spine',ya=1.05,yb=1.16,k=.05);f.cap((0,1.1,0),(0,1.28,-.005),.114,.136,CLOTH,SU,'spine',sx=1.14,sz=.84,b1='chest',ya=1.17,yb=1.29,k=.05);f.cap((0,1.28,-.008),(0,1.42,-.016),.136,.126,CLOTH,SU,'chest',sx=1.24,sz=.84,k=.05);f.cap((-.15,1.49,-.02),(.15,1.49,-.02),.058,.058,CLOTH,SU,'chest',k=.05);f.cap((0,1.46,-.025),(0,1.62,-.008),.062,.054,CLOTH,SU,'chest',b1='neck',ya=1.52,yb=1.59,k=.04)
    for s in(-1,1):f.ell((s*.055,.945,-.045),(.095,.1,.082),CLOTH,PA,'hips',k=.09)
    # ---- sleeves
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);f=piece('arm'+n,.62,.0045)
        f.ell(U+A(s*.004,-.004,0),(.062,.07,.066),CLOTH,SU,'ua'+n,k=.04,b1='cla'+n,ya=1.5,yb=1.57);f.cap(U,E,.058,.046,CLOTH,SU,'ua'+n,k=.03);f.ell(U+d*.13+A(0,0,.012),(.05,.085,.052),CLOTH,SU,'ua'+n,R=axis(d),k=.03)
        f.cap(E,H,.047,.03,CLOTH,SU,'fa'+n,k=.035);f.ell(E+d*.07,(.05,.08,.05),CLOTH,SU,'fa'+n,R=axis(d),k=.03)
        for i in range(4):f.tor(E+d*(-.052+.034*i),.047,.0085,CLOTH,SU,'ua'+n if i<2 else 'fa'+n,R=axis(d+A(.07*math.sin(i*2.1),0,.1*math.cos(i*1.7))),k=.012)# folds at the elbow
    # ---- trousers, gathered over the boots
    for n,s in(('L',1),('R',-1)):
        T,K,F=J['th'+n],J['sh'+n],J['ft'+n];f=piece('leg'+n,.6,.005)
        f.ell(T+A(s*.004,.0,-.006),(.092,.12,.1),CLOTH,PA,'hips',k=.08,b1='th'+n,ya=1.03,yb=.93);f.cap(T+A(0,-.03,0),K+A(0,.05,-.008),.09,.068,CLOTH,PA,'th'+n,k=.06,sz=1.06);f.ell(T+A(s*.012,-.17,.022),(.07,.15,.066),CLOTH,PA,'th'+n,k=.03);f.ell(T+A(0,-.15,-.03),(.062,.15,.06),CLOTH,PA,'th'+n,k=.03)
        f.ell(K+A(0,.028,-.006),(.068,.052,.066),CLOTH,PA,'th'+n,k=.03,b1='sh'+n,ya=.56,yb=.49)
        for i,(y,r) in enumerate(((.105,.066),(.072,.067),(.04,.065),(.008,.06))):f.tor(K+A(0,y,-.01),r,.0105,CLOTH,PA,'th'+n if i<3 else 'sh'+n,R=rot(.14*math.sin(i*2.3+s),0,.13*math.cos(i*1.9)),k=.016)
        f.cap(K+A(0,-.01,0),F+A(0,.03,0),.058,.041,CLOTH,SU,'sh'+n,k=.04);f.ell(K+A(0,-.13,-.024),(.05,.11,.05),CLOTH,SU,'sh'+n,k=.03)
        for i in range(3):f.cap(T+A(s*(.03+.0*i),-.09-.1*i,.082-.006*i),T+A(s*(.085),-.12-.1*i,.04),.006,.004,CLOTH,PA,'th'+n,k=.02)
    # ---- the breastplate: two plates that meet on a keel, and a collar plate
    f=piece('breast',1.6,.0036);B_=dict(layer='m')
    f.ell((0,1.405,.012),(.19,.15,.128),STEEL,S0,'chest',k=.05,**B_);f.ell((0,1.31,.006),(.152,.12,.112),STEEL,S0,'chest',k=.06,**B_)
    for s in(-1,1):f.ell((s*.074,1.425,.07),(.106,.088,.052),STEEL,S0,'chest',R=rot(.08,s*.3,s*-.14),k=.05,**B_)
    f.cut('box',(0,1.36,-.155),(.4,.4,.15),k=.004,**B_);f.cut('box',(0,1.2,0),(.4,.062,.4),k=.005,**B_);f.cut('ell',(0,1.592,.01),(.112,.088,.15),k=.006,**B_)
    for s in(-1,1):f.cut('ell',(s*.246,1.452,.0),(.082,.13,.17),k=.007,**B_);f.cut('box',(s*.115,1.232,.1),(.14,.045,.3),R=rot(0,0,s*.42),k=.005,**B_)
    groove(f,'breast',[(0,1.5,.1),(0,1.23,.1)],.0052,(0,0,1))
    for s in(-1,1):
        groove(f,'breast',[(s*.004,1.352,.1),(s*.05,1.338,.1),(s*.105,1.35,.08),(s*.158,1.385,.05)],.0062,(s*.35,-.1,1));groove(f,'breast',[(s*.04,1.5,.1),(s*.026,1.45,.1),(s*.03,1.4,.1),(s*.012,1.372,.1)],.0036,(0,0,1));groove(f,'breast',[(s*.03,1.4,.1),(s*.08,1.405,.1),(s*.13,1.44,.08)],.0032,(s*.3,0,1));groove(f,'breast',[(s*.055,1.335,.1),(s*.06,1.29,.1),(s*.085,1.25,.1)],.004,(s*.2,0,1))
        seam(f,['breast'],[(s*.165,1.5,.05),(s*.158,1.45,.05),(s*.162,1.4,.05),(s*.15,1.34,.05),(s*.12,1.27,.06)],.0042,'chest',(s*.7,0,1),layer='m');seam(f,['breast'],[(s*.02,1.32,.1),(s*.045,1.3,.1),(s*.05,1.25,.1)],.0034,'chest',(0,0,1),layer='m')
    f.plate((0,1.505,.002),rot(),.026,.158,.13,STEEL,S1,'chest',ang=.95,sz=.86,pt=.028,keel=.008,bead=.0036,kw=.16,layer='col')
    rivets(f,ray(['breast'],[(s*x,y,.3) for s in(-1,1) for x,y in((.128,1.485),(.142,1.385),(.092,1.29))],(0,0,-1))[0],'chest')
    # ---- the belly: five rows of plates, each slides under the one above it
    for i in range(4):
        y=1.262-i*.044;a=(.158,.152,.148,.150)[i];f=piece('abs%d'%i,1.0,.0038);b='spine' if i>0 else 'chest'
        for s in(-1,1):f.plate((0,y,.0),rot(0,s*.36,0),.025,a+.007,a-.002,STEEL,(S0,S1)[i%2],b,ang=.335,sz=.86,pt=.012,peak=-.006,keel=.004,flare=.004,bead=.003,kw=.2,layer='m%d'%s);f.plate((0,y+.004,-.002),rot(0,s*1.12,0),.025,a+.005,a-.004,STEEL,(S1,S2)[i%2],b,ang=.36,sz=.86,pt=.01,flare=.003,bead=.0026,layer='n%d'%s)
    # ---- the back: shoulder blades, a spine of small plates
    f=piece('back',1.2,.004);f.ell((0,1.4,-.028),(.182,.15,.112),STEEL,S0,'chest',k=.05,**B_);f.ell((0,1.29,-.022),(.15,.1,.1),STEEL,S0,'chest',k=.06,**B_);f.cut('box',(0,1.36,.12),(.4,.4,.13),k=.004,**B_);f.cut('box',(0,1.175,0),(.4,.06,.4),k=.005,**B_);f.cut('ell',(0,1.6,-.02),(.1,.075,.12),k=.006,**B_)
    for s in(-1,1):f.cut('ell',(s*.246,1.452,-.03),(.082,.13,.17),k=.007,**B_);f.ell((s*.078,1.43,-.098),(.07,.085,.036),STEEL,S0,'chest',R=rot(-.1,s*-.3,s*.25),k=.02,**B_);groove(f,'back',[(s*.032,1.5,-.1),(s*.03,1.24,-.1)],.004,(0,0,-1));groove(f,'back',[(s*.034,1.38,-.1),(s*.09,1.345,-.1),(s*.15,1.36,-.08)],.0052,(s*.3,0,-1));groove(f,'back',[(s*.06,1.5,-.1),(s*.09,1.44,-.1),(s*.15,1.41,-.08)],.0034,(s*.3,0,-1))
    for i in range(6):y=1.5-i*.046;f.box((0,y,-.139+.0022*(i-2)**2*.6),(.017-.001*i,.019,.012),STEEL,S1,'chest' if i<6 else 'spine',R=rot(.12,0,0),r=.004,layer='sp%d'%(i%2),k=.002)
    f=piece('loin',.7,.0042)
    for i in range(3):f.plate((0,1.21-i*.044,.0),face((0,0,-1)),.026,.153+.0*i,.145,STEEL,(S1,S0)[i%2],'spine',ang=1.25,sz=.84,pt=.014,keel=.006,flare=.004,bead=.003,layer='m%d'%i)
    f=piece('culet',.9,.004)
    for i in range(2):f.plate((0,.985-i*.062,.0),face((0,-.06,-1)),.044,.166+.007*i,.152+.007*i,STEEL,(S0,S1)[i],'hips',ang=.62,sz=.9,t=.0036,pt=.024,keel=.008,flare=.008,bead=.0038,kw=.14,layer='m%d'%i)
    # ---- lights on the trunk
    f=piece('lights',1.5,.003)
    for s in(-1,1):
        glow(f,['breast','abs0','abs1','abs2','abs3'],[(s*.098,1.282,.1),(s*.076,1.245,.1),(s*.068,1.15,.1)],'chest',.0032,(s*.25,0,1));glow(f,['back'],[(s*.115,1.32,-.1),(s*.062,1.345,-.1)],'chest',.0036,(0,0,-1))
    # the lower half of the lines belongs to the belly
    for q in f.P:
        if q['b0']==BI['chest'] and False:pass
    # ---- harness: two belts over the breast, crossed on the back
    f=piece('harness',1.0,.0036);T_=['breast','back','abs0','loin','suit']
    def lay(p,o,b,w=.0165,gap=.004,**k):# a belt that lies on whatever is under it
        q,ok=ray(T_,np.asarray(p,float),o);d=np.broadcast_to(-nz(o),q.shape) if np.ndim(o)==1 else -o
        q=[x+e*gap for x,e,g in zip(q,d,ok) if g];strap(f,q,w,b,lambda m:nz(A(m[0]*1.0,0,m[2]*1.7)),**k);return q
    ts=np.linspace(0,1,13)
    for s in(-1,1):
        fr=np.stack([s*(.115+.03*ts-.03*ts**2),1.515-.255*ts,0*ts],1);a=np.stack([fr[:,0]*.3,0*ts,1+0*ts],1);a/=np.linalg.norm(a,axis=1,keepdims=True);lay(fr+a*.4,-a,'chest',layer='s%d'%s)
        bk=np.stack([s*(.118-.27*ts),1.515-.27*ts,0*ts],1);a=np.stack([bk[:,0]*.3,0*ts,-1+0*ts],1);a/=np.linalg.norm(a,axis=1,keepdims=True);q=lay(bk+a*.4,-a,'chest',layer='b%d'%s,gap=.016 if s>0 else .009)
        buckle(f,ray(T_,[(s*.122,1.43,.4)],(0,0,-1))[0][0]+A(0,0,.011),face((s*.3,.1,1)),.0185,'chest');strap(f,[(s*.118,1.512,.085),(s*.12,1.552,.045),(s*.12,1.562,-.02),(s*.119,1.538,-.075),(s*.118,1.512,-.115)],.0165,'chest',lambda m:nz(m-A(m[0]*.9,1.49,-.02)),layer='o%d'%s)
    # ---- cowl: thick folds of cloth round the neck
    f=piece('cowl',1.5,.004)
    for i,(y,rx,rz,r,ti,dz) in enumerate(((1.527,.132,.118,.03,.1,.0),(1.553,.118,.106,.03,.2,.004),(1.58,.106,.096,.028,.08,.002),(1.603,.094,.09,.024,.24,.0),(1.512,.11,.118,.027,.42,.016))):
        f.path([A(math.sin(a)*rx*(1+.03*math.sin(3*a+i*2)),y+.011*math.sin(2*a+i*1.7)-math.cos(a)*ti*.09,-.014+dz+math.cos(a)*rz*(1+.035*math.sin(2*a+i))) for a in np.linspace(0,6.2832,25)],[r*.85*(1+.06*math.sin(3*a+i*1.3)) for a in np.linspace(0,6.2832,25)],CLOTH,SC,'neck' if i==3 else 'chest',k=.022,sz=.8)
    # two tails of the scarf fly behind him
    for nm,b,x0,dx,L,w0 in(('tailA','sc',.05,.035,.5,.052),('tailB','sd',-.015,-.03,.34,.043)):
        f=piece(nm,.85,.004);p0=J[b+'1'];pts=[];n=12
        for i in range(n+1):t=i/n;pts.append(p0+A(dx*t+.012*math.sin(t*7),.01-L*t,-.075*math.sin(min(1,t*1.6)*1.57)-.012*math.sin(t*9)))
        for i in range(n):
            t=(i+.5)/n;a,c=pts[i],pts[i+1];R=along(a,c,A(.25*math.sin(t*5),0,-1));f.box((a+c)/2,(w0*(.62+.5*t),np.linalg.norm(a-c)/2+.008,.0042),CLOTH,SC,b+'1',R=R,r=.004,bend=1.6*math.sin(t*6+1),b1=b+'2',ya=J[b+'2'][1]+.06,yb=J[b+'2'][1]-.05,k=.014,layer='m')
        e=pts[-1];f.cut('box',e+A(.05,-.02,0),(.07,.05,.1),R=rot(0,0,.6),layer='m',k=.004)
        for q in(-1,1):f.cap(pts[-2]+A(q*w0*.8,.005,0),pts[-1]+A(q*w0*.95,-.018,-.002),.0045,.001,CLOTH,SC,b+'2',layer='m',k=.008)
    # ---- hood: deep, with a beak over the brow and a seam along the crown
    c=J['head']+A(0,.108,.0);f=piece('hood',1.8,.0036);H_=dict(layer='m')
    f.ell(c+A(0,.012,-.012),(.121,.138,.138),CLOTH,HO,'head',k=.04,**H_);f.ell(c+A(0,-.075,-.028),(.118,.105,.118),CLOTH,HO,'head',b1='neck',ya=1.66,yb=1.58,k=.05,**H_);f.cap(c+A(0,.115,.02),c+A(0,.082,.118),.05,.02,CLOTH,HO,'head',k=.06,sx=1.3,**H_);f.cap(c+A(0,.1,-.04),c+A(0,.07,-.15),.06,.026,CLOTH,HO,'head',k=.06,**H_)# the hood falls to a soft point at the back
    f.cut('ell',c+A(0,-.012,.03),(.099,.119,.118),k=.006,**H_);f.cut('ell',c+A(0,-.045,.12),(.088,.115,.12),k=.01,**H_);f.cut('box',c+A(0,-.2,.03),(.2,.05,.2),k=.006,**H_)
    f.path([c+A(0,.146,.05),c+A(0,.156,.0),c+A(0,.142,-.07),c+A(0,.09,-.133),c+A(0,.0,-.158)],[.0045]*5,CLOTH,HO,'head',k=.012,**H_)
    f.path([c+A(math.sin(a)*(.094),-.045+math.cos(a)*.135-.0*a,.108-.052*abs(math.sin(a))**2-.035*(1-math.cos(a))*.6) for a in np.linspace(-2.2,2.2,23)],[.0085]*23,CLOTH,HO,'head',k=.003,**H_)# the hem
    for s in(-1,1):
        for i in range(3):f.path([c+A(s*.05,.12-.03*i,.05-.03*i),c+A(s*(.105),.05-.04*i,.02-.03*i),c+A(s*.115,-.05-.03*i,.0-.02*i)],[.003,.0045,.003],CLOTH,HO,'head',k=.016,**H_)
    # ---- the face: dark cloth, a brow plate, a mask with a ridge and breathing slits, two burning slits
    f=piece('mask',2.4,.0028);f.ell(c+A(0,-.012,.006),(.083,.105,.096),CLOTH,0x101216,'head',k=.02,layer='in')
    f.ell(c+A(0,-.066,.034),(.073,.066,.078),STEEL,S0,'head',k=.02,**H_);f.cap(c+A(0,-.02,.107),c+A(0,-.118,.1),.013,.024,STEEL,S0,'head',k=.035,**H_);f.cut('box',c+A(0,.012,.1),(.2,.026,.2),R=rot(.0,0,0),k=.004,**H_);f.cut('box',c+A(0,-.07,-.07),(.2,.2,.07),k=.004,**H_)
    for s in(-1,1):
        f.cut('box',c+A(s*.055,-.018,.09),(.045,.02,.08),R=rot(0,0,s*.34),k=.004,**H_);f.cap(c+A(s*.03,-.052,.1),c+A(s*.066,-.03,.066),.007,.005,STEEL,S0,'head',k=.01,**H_)
        for i in range(3):f.cut('cap',c+A(s*.018,-.079-.013*i,.125),c+A(s*.04,-.072-.013*i,.1),.0026,.0022,k=.0015,**H_)
        f.cap(c+A(s*.05,-.085,.075),c+A(s*.072,-.06,.03),.006,.005,STEEL,S1,'head',layer='ch',k=.004);rivets(f,[c+A(s*.069,-.045,.062),c+A(s*.063,-.095,.052)],'head',.0045)
        f.path([c+A(s*.012,-.003,.1015),c+A(s*.036,.003,.0965),c+A(s*.064,.0175,.078)],[.0068,.0078,.0022],GLOW,GL,'head',sz=1,layer='eye',k=.002)
        f.cap(c+A(s*.004,.03,.106),c+A(s*.074,.045,.072),.0125,.008,STEEL,S0,'head',layer='br',k=.012)
    f.ell(c+A(0,.05,.055),(.07,.045,.05),STEEL,S0,'head',layer='br',k=.02);f.cap(c+A(0,.088,.09),c+A(0,.012,.115),.007,.009,STEEL,S0,'head',layer='br',k=.012)
    f.cut('box',c+A(0,.0,.1),(.2,.012,.06),layer='br',k=.004)
    # ---- shoulders
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);w=nz(A(s*.907,.42,0));Rn=along(U,E,w)
        f=piece('pauld'+n,1.5,.0036);b='pau'+n;R=rot(0,0,-s*.52);c0=U+A(s*.012,.0,-.002);f.dome(c0,(.092,.092,.104),-.022,STEEL,S0,b,R=R,t=.0055,layer='m',k=.01);f.cut('box',c0+R@A(-s*.128,0,0),(.066,.2,.2),R=R,layer='m',k=.006)
        f.path([c0+R@A(s*math.sin(a)*.094,-.022-.014*math.exp(-((a-1.5708)/.4)**2),math.cos(a)*.106) for a in np.linspace(.3,2.84,15)],[.0044]*15,STEEL,ED,b,layer='m',k=.001);f.path([c0+R@A(s*math.sin(t)*.096,math.cos(t)*.096,0) for t in np.linspace(-.3,1.6,8)],[.0046]*8,STEEL,ED,b,layer='m',k=.0015)
        for q in(-1,1):groove(f,'pauld'+n,[c0+R@A(s*.01,.1,q*.04),c0+R@A(s*.06,.08,q*.055),c0+R@A(s*.1,.0,q*.05)],.0042,R@A(s*.7,.7,q*.35));groove(f,'pauld'+n,[c0+R@A(s*.0,.06,q*.1),c0+R@A(s*.035,.02,q*.1),c0+R@A(s*.03,-.01,q*.1)],.0036,R@A(s*.2,.35,q))
        for t in(.022,.036):f.cut('cap',c0+R@A(s*(.1),t,-.02),c0+R@A(s*(.1),t,.02),.0044,.0044,layer='m',k=.002)
        rivets(f,list(ray(['pauld'+n],[c0+R@A(s*.2,.09,q*.155) for q in(-1,1)],np.array([-(R@A(s*.2,.09,q*.155)) for q in(-1,1)]))[0]),b,.0055);glow(f,['pauld'+n],[c0+R@A(s*.05,.045,.09),c0+R@A(s*.078,.012,.09),c0+R@A(s*.05,-.01,.09)],b,.0031,(s*.45,.1,1));glow(f,['pauld'+n],[c0+R@A(s*.06,.04,-.09),c0+R@A(s*.075,.005,-.09)],b,.0036,(s*.45,.1,-1))
        for i in range(2):
            f=piece('lame%d'%i+n,.95,.0036);b='pa2'+n if i==0 else 'ua'+n;f.plate(U+d*(.062+.045*i)+w*.002,Rn,.029,.092-.007*i,.083-.008*i,STEEL,(S1,S0)[i],b,ang=1.75,t=.0034,pt=.018,peak=.004,keel=.007,flare=.005,bead=.0036,kw=.16,layer='m');rivets(f,[U+d*(.062+.045*i)+w*.002+Rn@A(math.sin(q*1.25)*(.093-.008*i),-.006,math.cos(q*1.25)*(.093-.008*i)) for q in(-1,1)],b)
        f=piece('bicep'+n,.7,.004);f.tor(U+d*.2,.0555,.008,LEATHER,LE,'ua'+n,R=axis(d),sy=1.9,layer='s',k=.004);buckle(f,U+d*.2+w*.063,face(w,-d),.015,'ua'+n)
        # ---- elbow and forearm
        bk=nz(A(s*.3,-.1,-1));bk=nz(bk-d*(bk@d));f=piece('elbow'+n,1.0,.0036);Re=face(bk,-d);f.plate(E+d*.004,Re,.04,.06,.062,STEEL,S0,'fa'+n,ang=1.15,t=.0036,pt=.024,peak=.022,keel=.02,bead=.0036,kw=.24,layer='m');f.plate(E+d*.046,Re,.02,.056,.058,STEEL,S1,'fa'+n,ang=1.2,t=.003,pt=.014,keel=.012,bead=.003,kw=.2,layer='m2')
        d2=nz(H-E);o=nz(A(s*.8,.35,.45));o=nz(o-d2*(o@d2));R2=along(E,H,o);f=piece('vam'+n,1.7,.0034);cc=E+d2*.158
        f.plate(cc,R2,.085,.047,.063,STEEL,S0,'fa'+n,ang=1.45,t=.0038,pt=.02,peak=.03,keel=.011,flare=.004,bead=.004,kw=.22,layer='m');f.plate(cc+d2*(-.03),R2,.034,.0655,.07,STEEL,S1,'fa'+n,ang=.72,t=.0034,pt=.026,peak=.02,keel=.012,bead=.0034,kw=.2,layer='m1');f.plate(cc+d2*.052,R2,.022,.0535,.056,STEEL,S1,'fa'+n,ang=.8,t=.003,pt=.016,peak=.004,keel=.009,bead=.003,layer='m2')
        glow(f,['vam'+n],[cc+R2@A(-.03,.07,.0),cc+R2@A(-.036,.02,0),cc+R2@A(-.026,-.02,0),cc+R2@A(-.022,-.07,0)],'fa'+n,.0032,R2@A(-.75,0,1))
        for y in(.045,-.045):f.tor(cc+R2@A(0,y,0),.047+.09*(y+.045)*.8*.12,.0062,LEATHER,LD,'fa'+n,R=axis(d2),sy=1.8,layer='st',k=.003)
        # ---- glove: a leather palm with steel on the back of the hand; the fingers bend on their own
        f=piece('glove'+n,1.5,.003);D=d;fr=A(0,0,1);inn=nz(A(-s*.907,-.42,0));b='ha'+n
        f.cap(H-D*.045,H+D*.012,.037,.031,CLOTH,LD,b,k=.012,layer='g',b1=None);f.tor(H-D*.035,.0365,.006,LEATHER,LE,b,R=axis(D),layer='g',k=.004)
        f.ell(H+D*.048,(.022,.052,.042),CLOTH,LD,b,R=axis(D),k=.02,layer='g');f.ell(H+D*.028+fr*.024+inn*.006,(.017,.034,.022),CLOTH,LD,b,R=axis(D),k=.016,layer='g')
        Rh=along(H,H+D,-inn);f.box(H+D*.05-inn*.0225,(.034,.03,.0042),STEEL,S0,b,R=Rh,r=.004,taper=1.5,bend=4,layer='pl',k=.003);f.box(H+D*.012-inn*.027,(.026,.014,.004),STEEL,S1,b,R=Rh,r=.004,bend=5,layer='pl2',k=.003)
        for i in range(4):f.ell(H+D*.087+fr*(.031-.0205*i)-inn*.0135,(.0095,.012,.0085),STEEL,S0,b,R=along(H,H+D,-inn),layer='kn',k=.003)
        f2=piece('fing'+n,1.2,.0028);b='fg'+n
        for i in range(4):
            p0=H+D*.084+fr*(.031-.0205*i);L=(.040,.045,.043,.034)[i];d1=nz(D*.86+inn*.5+fr*(.05-.035*i));p1=p0+d1*L;d2_=nz(D*.12+inn*1.0);p2=p1+d2_*L*.72;d3=nz(-D*.62+inn*.75);p3=p2+d3*L*.5
            f2.cap(p0,p1,.0118,.0108,CLOTH,LD,b,k=.004,layer='f%d'%i);f2.cap(p1,p2,.0106,.0098,CLOTH,LD,b,k=.003,layer='f%d'%i);f2.cap(p2,p3,.0092,.0078,SKIN,SK,b,k=.003,layer='f%d'%i);f2.box((p0+p1)/2-inn*.0098,(.0075,L*.36,.003),STEEL,S1,b,R=along(p0,p1,-inn),r=.002,layer='fp%d'%i,k=.002)
        t0=H+D*.03+fr*.04+inn*.006;t1=t0+nz(D*.7+fr*.5+inn*.55)*.045;t2=t1+nz(D*.55-fr*.1+inn*.8)*.034;f.cap(t0,t1,.0148,.0122,CLOTH,LD,'ha'+n,k=.01,layer='g');f.cap(t1,t2,.0116,.0094,SKIN,SK,'ha'+n,k=.004,layer='g')
    # ---- belt, buckle, pouches
    f=piece('belt',1.4,.0036);f.tube((0,1.035,.0),(0,1.078,.0),.172,.166,LEATHER,LE,'hips',t=.0085,sz=.86,layer='m')
    f.ell((0,1.055,0),(.166,.017,.142),LEATHER,LD,'hips',layer='m',k=.004)# the lining: no hole is seen when the waist turns
    for y in(1.036,1.077):f.path(oval((0,y,0),.18,.155,n=28),[.0028]*29,LEATHER,LE,'hips',layer='m',k=.003)
    q=A(0,1.057,.156);R=face((0,0,1));f.box(q,(.037,.027,.007),STEEL,S0,'hips',r=.005,layer='bk');f.box(q+A(0,0,.006),(.023,.016,.005),STEEL,S1,'hips',r=.004,layer='bk2');f.cut('cap',q+A(-.03,.02,.008),q+A(-.03,-.02,.008),.002,.002,layer='bk',k=.001);f.cut('cap',q+A(.03,.02,.008),q+A(.03,-.02,.008),.002,.002,layer='bk',k=.001)
    for a,h in((.62,(.026,.031,.017)),(-.62,(.026,.031,.017)),(1.15,(.03,.036,.02)),(-1.15,(.03,.036,.02)),(2.5,(.036,.03,.018)),(-2.5,(.036,.03,.018))):n_=A(math.sin(a),0,math.cos(a)*1.1);pouch(f,A(math.sin(a)*.19,1.044,math.cos(a)*.166),face(n_),h,'hips')
    # ---- straps down to the thighs, plates over them, a knife on the right one, a bag on the left one
    for n,s in(('L',1),('R',-1)):
        T,K=J['th'+n],J['sh'+n];f=piece('hang'+n,.9,.0036);Q=nz(A(s,0,.12));Rt=face(Q,(0,1,.0))
        for y,r in((-.175,.0905),(-.235,.0865)):f.tor(T+A(s*.003,y,.002),r,.0055,LEATHER,LE,'th'+n,R=rot(0,0,s*.05),sy=2.6,layer='s',k=.003)
        f.box(T+A(s*.088,-.205,.02),(.03,.075,.0055),STEEL,S1,'th'+n,R=Rt,r=.006,bend=3,layer='pl',k=.004);buckle(f,T+A(s*.04,-.175,.092),face((s*.4,0,1)),.0165,'th'+n);buckle(f,T+A(s*.04,-.235,.088),face((s*.4,0,1)),.0165,'th'+n)
        if s<0:
            o0=T+A(s*.103,-.2,.02);f.box(o0,(.017,.062,.009),LEATHER,LD,'th'+n,R=Rt,r=.005,layer='sh');f.cap(o0+A(0,.06,0),o0+A(0,.075,0),.0165,.015,STEEL,ED,'th'+n,layer='gd',sz=.6,k=.002);f.cap(o0+A(0,.075,0),o0+A(0,.145,.006),.0095,.0108,LEATHER,LE,'th'+n,layer='gr');[f.tor(o0+A(0,.083+.011*i,.0007*i),.0098,.0024,LEATHER,LD,'th'+n,layer='wr',k=.001) for i in range(6)];f.ell(o0+A(0,.15,.006),(.012,.008,.012),STEEL,ED,'th'+n,layer='gd',k=.002)
        else:pouch(f,T+A(s*.112,-.2,.02),Rt,(.034,.046,.019),'th'+n);pouch(f,T+A(s*.1,-.2,-.052),face((s*1,0,-.7)),(.02,.034,.014),'th'+n)
        f=piece('tasset'+n,1.15,.0036);b='tas'+n
        for i in range(2):f.plate(A(s*.075,.978-i*.066,.0),rot(0,s*1.2,0),.046,.128+.006*i,.112+.006*i,STEEL,(S0,S1)[i],b,ang=.62,t=.0036,pt=.026,peak=0,keel=.008,flare=.006,bead=.0038,kw=.14,layer='m%d'%i)
        strap(f,[A(s*.168,1.04,.05),A(s*.182,1.0,.05)],.011,b,(s*1,0,.5));strap(f,[A(s*.168,1.04,-.04),A(s*.182,1.0,-.04)],.011,b,(s*1,0,-.5));rivets(f,[A(s*.183,1.012,.052),A(s*.183,1.012,-.043)],b)
        strap(f,[A(s*.065,1.045,.146),A(s*.105,.95,.128),A(s*.15,.87,.088)],.0095,'hips',(s*.3,0,1),layer='dg',b1='th'+n,ya=.97,yb=.9)
        # ---- knee, shin, boot
        F=J['ft'+n];f=piece('knee'+n,1.4,.0034);kn=K+A(0,.012,.02);f.ell(kn+A(0,.0,.026),(.058,.064,.056),STEEL,S0,'kc'+n,layer='m');f.cap(kn+A(0,.055,.062),kn+A(0,-.045,.078),.006,.009,STEEL,S0,'kc'+n,layer='m',k=.02);f.cut('ell',kn+A(0,0,-.012),(.066,.09,.071),layer='m',k=.003);f.path([kn+A(math.sin(a)*.052,math.cos(a)*.056,.05-.022*abs(math.sin(a))) for a in np.linspace(0,6.2832,21)],[.0036]*21,STEEL,ED,'kc'+n,layer='m',k=.004);f.plate(kn+A(0,-.05,.004),rot(.06,s*.08,0),.018,.069,.07,STEEL,S1,'kc'+n,ang=.9,t=.003,pt=.016,keel=.01,bead=.003,layer='m3');f.plate(kn+A(0,.05,-.002),rot(-.12,s*.08,0),.026,.071,.078,STEEL,S1,'kc'+n,ang=.95,t=.0032,peak=.016,pt=-.004,keel=.012,bead=.0032,kw=.2,layer='m1');rivets(f,[kn+A(q*.05,.0,.048) for q in(-1,1)],'kc'+n,.0055)
        f.tor(kn+A(0,-.002,-.002),.066,.0055,LEATHER,LE,'kc'+n,sy=2.0,layer='s',k=.003)
        d3=nz(F-K);Rg=along(K,F,A(s*.1,0,1));cg=K+d3*.222;f=piece('greave'+n,1.7,.0036);f.plate(cg,Rg,.142,.05,.0665,STEEL,S0,'sh'+n,ang=1.55,t=.004,sz=1.06,pt=.02,peak=.036,keel=.014,flare=.007,bead=.0042,kw=.2,layer='m');f.plate(cg+d3*(-.052),Rg,.06,.0665,.075,STEEL,S1,'sh'+n,ang=.62,t=.0034,sz=1.06,pt=.045,peak=.022,keel=.013,bead=.0034,kw=.2,layer='m1');f.plate(cg+d3*.105,Rg,.022,.057,.0585,STEEL,S1,'sh'+n,ang=1.0,t=.0032,sz=1.06,pt=.018,keel=.012,flare=.005,bead=.0032,layer='m2')
        glow(f,['greave'+n],[cg+Rg@A(s*.032,.02,0),cg+Rg@A(s*.024,-.03,0),cg+Rg@A(s*.028,-.075,0)],'sh'+n,.0032,Rg@A(s*.6,0,1))
        for y in(.07,-.02,-.095):f.tor(cg+Rg@A(0,y,-.004),.052+.06*y,.006,LEATHER,LE if y>0 else LD,'sh'+n,R=axis(d3),sy=1.9,layer='st',k=.003);buckle(f,cg+Rg@A(s*.03,y,-.056-.05*y),face(Rg@A(s*.6,0,-1)),.0125,'sh'+n)
        f=piece('boot'+n,1.1,.0038);t=nz(A(s*.013,0,.119));Rf=face(t);o=dict(layer='b',k=.02);b='ft'+n
        f.cap(F+A(0,.05,0),F+A(0,-.02,.0),.0455,.046,LEATHER,LD,b,b1='sh'+n,ya=.13,yb=.16,**o);f.ell(F+A(0,-.045,-.022),(.041,.045,.05),LEATHER,LD,b,**o);f.cap(F+A(0,-.025,.02),F+t*.125+A(0,-.056,0),.044,.036,LEATHER,LD,b,sx=1.08,**o)
        f.box(F+t*.03+A(0,-.0875,0),(.038,.0095,.086),LEATHER,0x141210,b,R=Rf,r=.006,layer='sole')
        for i in range(3):f.plate(F+t*(.018+.034*i)+A(0,-.03-.012*i,0),Rf@rot(-.95+.13*i,0,0),.026,.049-.001*i,.05,STEEL,(S0,S1)[i%2],b,ang=1.25,t=.0034,pt=.012,peak=.01,keel=.006,bead=.0032,kw=.2,layer='sa%d'%i,k=.001)
        f.tor(F+A(0,.012,-.004),.0485,.0055,LEATHER,LE,b,R=rot(.25,0,0),sy=1.7,layer='s',k=.003);buckle(f,F+A(s*.05,.012,.006),face((s,0,.1)),.013,b)
        f=piece('toe'+n,1.0,.0036);b='toe'+n;p=J['toe'+n];f.ell(p+t*.022+A(0,.002,0),(.0405,.028,.058),LEATHER,LD,b,R=Rf,layer='b',k=.01);f.box(p+t*.022+A(0,-.0255,0),(.04,.0095,.055),LEATHER,0x141210,b,R=Rf,r=.006,layer='sole',k=.004);f.ell(p+t*.034+A(0,.006,0),(.0415,.03,.052),STEEL,S0,b,R=Rf,layer='cap',k=.004);f.cut('box',p+t*(-.01)+A(0,0,0),(.08,.08,.02),R=Rf,layer='cap',k=.004);f.cut('box',p+A(0,-.035,.03),(.1,.02,.1),layer='cap',k=.003)
    # ---- the sword on his back, over the right shoulder
    f=piece('katana',1.5,.0034);d=nz(A(-.55,.83,0));o=J['kat']+A(0,0,-.022);Q=lambda t,x=0,z=0:o+d*t+nz(np.cross(d,A(0,0,1)))*(x+.05*(t*t)*1.2)+A(0,0,z);b='kat'
    f.path([Q(t) for t in np.linspace(-.38,.2,9)],[.0195]*9,LEATHER,0x15161a,b,sz=.58,layer='sc',k=.004);
    for t in(-.385,-.37):f.cap(Q(t),Q(t+.03),.0212,.0212,STEEL,ED,b,sz=.6,layer='kj',k=.004)
    for t in(-.18,.02,.16):f.cap(Q(t),Q(t+.016),.0218,.0218,STEEL,S0,b,sz=.64,layer='rg',k=.002)
    for t in np.linspace(-.05,.0,4):f.cap(Q(t),Q(t+.007),.0222,.0222,CLOTH,SC,b,sz=.68,layer='sg',k=.004)
    f.cone(Q(.206),Q(.2115),.033,.033,STEEL,ED,b,rd=.0015,layer='ts',k=.002);f.cap(Q(.213),Q(.228),.0185,.0175,STEEL,S0,b,sz=.75,layer='hb')
    f.path([Q(t) for t in np.linspace(.225,.455,6)],[.0158]*6,LEATHER,0x3a3936,b,sz=.78,layer='tk',k=.002)
    for i in range(10):
        t=.236+i*.0215
        for z in(-1,1):f.cap(Q(t,-.0135,z*.0085),Q(t+.018,.0135,z*.0085),.0046,.0046,CLOTH,0x18181b,b,layer='wr',k=.002);f.cap(Q(t,.0135,z*.0085),Q(t+.018,-.0135,z*.0085),.0046,.0046,CLOTH,0x18181b,b,layer='wr',k=.002)
    f.cap(Q(.452),Q(.47),.0175,.0165,STEEL,ED,b,sz=.8,layer='kj',k=.004)
    # ---- the gun: a short carbine. Its joint is the place of the right hand, the barrel looks along +z
    f=piece('gun',2.3,.003);G=lambda x,y,z:J['gun']+A(x,y,z);b='gun';X=rot()
    f.box(G(0,.062,.04),(.021,.031,.135),STEEL,S1,b,r=.006,layer='m',k=.003);f.box(G(0,.098,.03),(.014,.008,.125),STEEL,S0,b,r=.003,layer='m',k=.002);f.box(G(0,.06,.225),(.0225,.0265,.085),STEEL,S0,b,r=.007,layer='fo',k=.003)
    for i in range(4):
        for q in(-1,1):f.cut('box',G(q*.026,.06,.17+.034*i),(.008,.011,.0085),layer='fo',k=.002)
    f.cap(G(0,.066,.3),G(0,.066,.5),.0115,.0105,STEEL,S2,b,layer='ba');f.cap(G(0,.066,.44),G(0,.066,.53),.019,.0185,STEEL,S1,b,layer='mu',k=.002);f.cut('cap',G(0,.066,.51),G(0,.066,.56),.0085,.0085,layer='mu',k=.001)
    for i in range(3):f.cut('box',G(0,.066,.457+.02*i),(.03,.007,.0045),layer='mu',k=.001);
    f.cap(G(0,.038,.3),G(0,.038,.36),.008,.007,STEEL,S2,b,layer='ba')
    f.box(G(0,-.022,-.008),(.0135,.046,.021),LEATHER,LD,b,R=rot(.26,0,0),r=.007,layer='gr',k=.004);[f.box(G(0,.0-.018*i,.0-.0048*i),(.0148,.0035,.0215),LEATHER,LE,b,R=rot(.26,0,0),r=.002,layer='gw') for i in range(4)]
    f.box(G(0,-.025,.105),(.0125,.056,.024),STEEL,S2,b,R=rot(-.16,0,0),r=.004,layer='mg',k=.003);[f.cut('box',G(q*.0135,-.03-.018*i,.105),(.002,.004,.018),R=rot(-.16,0,0),layer='mg',k=.001) for i in range(3) for q in(-1,1)]
    f.path([G(0,.03,.018),G(0,.003,.03),G(0,.003,.058),G(0,.03,.066)],[.0034]*4,STEEL,ED,b,layer='tg',k=.002);f.cap(G(0,.03,.036),G(0,.01,.041),.0036,.0028,STEEL,ED,b,layer='tr')
    f.box(G(0,.058,-.135),(.0135,.019,.05),STEEL,S2,b,r=.005,layer='st',k=.003);f.box(G(0,.046,-.222),(.0175,.041,.042),STEEL,S1,b,r=.009,layer='sb',k=.003);f.box(G(0,.045,-.262),(.0185,.045,.007),LEATHER,LD,b,r=.005,layer='bp');f.cut('box',G(0,.03,-.2),(.03,.014,.02),layer='sb',k=.003)
    f.cap(G(0,.128,-.035),G(0,.128,.075),.0165,.0165,STEEL,S2,b,layer='sc',k=.002);f.cap(G(0,.128,.06),G(0,.128,.092),.0205,.0215,STEEL,S1,b,layer='sr',k=.002);f.cap(G(0,.128,-.05),G(0,.128,-.025),.0185,.0185,STEEL,S1,b,layer='sr',k=.002);f.cut('cap',G(0,.128,.084),G(0,.128,.11),.0165,.0165,layer='sr',k=.001);f.ell(G(0,.128,.082),(.0155,.0155,.004),GLOW,GL,b,layer='gl',k=0);[f.box(G(0,.109,z),(.0125,.01,.009),STEEL,ED,b,r=.002,layer='mo') for z in(-.01,.05)]
    for q in(-1,1):f.box(G(q*.0215,.07,.05),(.0018,.0035,.055),GLOW,GL,b,r=.001,layer='gl',k=0);rivets(f,[G(q*.021,.048,z) for z in(-.06,.0,.14)],b,.0036)
def allprims():
    L=[]
    for f,_,_ in P.values():L+=f.P
    return np.array(L,PT)
build()
