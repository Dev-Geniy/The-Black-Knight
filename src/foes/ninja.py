# the warriors who serve the king: a hood, a steel mask with burning slits, black plates over cloth, leather harness, a sword on the back.
# every plate is a body of its own on its own joint, like the armour of the king.  L is his left hand (+x), he looks along +z
import clay;from clay import *;lib.king(2,ctypes.c_float(.0008),ctypes.c_float(.0038))
S0=0x4c5159;S1=0x34383f;S2=0x202226;ED=0x747a83;HO=0x2f3238;SC=0x363a41;SU=0x1d1f23;PA=0x292b30;LE=0x3a2c20;SK=0x8a6a58;LD=0x241f1d;GL=0x34c8ff;BL=0x8f98a8
BZ=0x8a6434;CR=0x5a1218;RU=0x17181b# old bronze, the dark red of the sash and the linings, black rubber
SIDE='cla ua fa ha fg f2 tm pau pa2 th sh ft toe kc tas ca cb cc'.split()
BN='hips spine chest neck head'.split()+[s+n for n in'LR' for s in SIDE]+'kat sc1 sc2 sc3 sd1 sd2 sd3 fr1 fr2 fr3 sa1 sa2 gun'.split();BI=clay.BI;BI.clear();BI.update({n:i for i,n in enumerate(BN)})
J={'hips':A(0,.985,0),'spine':A(0,1.12,-.005),'chest':A(0,1.3,-.012),'neck':A(0,1.572,-.022),'head':A(0,1.64,-.005),'kat':A(-.02,1.36,-.15),'sc1':A(.05,1.555,-.115),'sc2':A(.075,1.36,-.185),'sc3':A(.09,1.16,-.215),'sd1':A(-.015,1.55,-.12),'sd2':A(-.03,1.41,-.185),'sd3':A(-.042,1.25,-.21),'fr1':A(0,1.035,.160),'fr2':A(0,.86,.182),'fr3':A(0,.69,.186),'sa1':A(.158,1.04,.075),'sa2':A(.186,.87,.092)}
J['gun']=A(1.0,1.0,0);PAR=dict(gun='chest',hips=None,spine='hips',chest='spine',neck='chest',head='neck',kat='chest',sc1='chest',sc2='sc1',sd1='chest',sd2='sd1',sc3='sc2',sd3='sd2',fr1='hips',fr2='fr1',fr3='fr2',sa1='hips',sa2='sa1')
for n,s in(('L',1),('R',-1)):
    d=A(s*.42,-.907,0);d/=np.linalg.norm(d);U=A(s*.197,1.508,-.012);E=U+d*.295;H=E+(d*1+A(0,0,.05))/np.linalg.norm(d+A(0,0,.05))*.268
    J.update({'cla'+n:A(s*.04,1.5,-.01),'ua'+n:U,'fa'+n:E,'ha'+n:H,'fg'+n:H+d*.086+A(0,0,.004),'pau'+n:U+A(-s*.015,.02,0),'pa2'+n:U+A(-s*.005,.0,0),'th'+n:A(s*.1,.955,0),'sh'+n:A(s*.116,.522,.012),'ft'+n:A(s*.124,.098,-.012),'toe'+n:A(s*.137,.036,.107),'kc'+n:A(s*.116,.522,.012),'tas'+n:A(s*.165,1.0,.0),'ca'+n:A(s*.082,1.04,-.158),'cb'+n:A(s*.094,.83,-.192),'cc'+n:A(s*.104,.62,-.205)})
    fr_=A(0,0,1);in_=A(-s*.907,-.42,0);in_/=np.linalg.norm(in_);J['f2'+n]=J['fg'+n]+(d*.955+in_*.295)*.043;J['tm'+n]=H+d*.028+fr_*.034+in_*.008
    PAR.update({'cla'+n:'chest','ua'+n:'cla'+n,'fa'+n:'ua'+n,'ha'+n:'fa'+n,'fg'+n:'ha'+n,'f2'+n:'fg'+n,'tm'+n:'ha'+n,'ca'+n:'hips','cb'+n:'ca'+n,'cc'+n:'cb'+n,'pau'+n:'cla'+n,'pa2'+n:'cla'+n,'th'+n:'hips','sh'+n:'th'+n,'ft'+n:'sh'+n,'toe'+n:'ft'+n,'kc'+n:'th'+n,'tas'+n:'hips'})
P={}
def piece(name,k=1.0,h=.004):
    f=Fig(len(P)+1);f.J=J;P[name]=(f,k,h);return f
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def face(n,up=(0,1,0)):z=nz(n);y=np.array(up,float);y=nz(y-z*(y@z));return np.stack([np.cross(y,z),y,z],1)
def along(a,b,n):y=nz(np.array(a,float)-np.array(b,float));n=np.array(n,float);z=nz(n-y*(n@y));return np.stack([np.cross(y,z),y,z],1)
STEEL=clay.BLACK;CLOTH=30;MUS=31;BRZ=clay.GOLD;RUB=32# smoother than the lady's cloth (27)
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
def band(f,c,ax,r,w,b,mat=LEATHER,col=LE,layer='bd',t=.0019,sz=1.,r2=None,bead=.0014,**o):# a flat strap that goes all the way round
    f.plate(c,axis(np.asarray(ax,float)),w,r,r if r2 is None else r2,mat,col,b,ang=3.2,t=t,sz=sz,bead=bead,layer=layer,k=.0015,**o)
def fold(f,name,pts,r,b,k=.0045,mat=None,col=None,layer='m',cen=None,sink=.55,**o):# a fold of cloth: it grows out of the surface and dies in it
    n=17;p=np.asarray(pts,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,d[-1],n);p=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1)
    out=np.array([nz(x-(np.asarray(cen(x)) if callable(cen) else np.asarray(cen))) for x in p]);q,ok=ray([name],p+out*.12,-out)
    if ok.sum()<4:return
    q=q[ok];out=out[ok];m=len(q)
    for _ in range(4):q[1:-1]=.25*q[:-2]+.5*q[1:-1]+.25*q[2:]
    w=np.sin(np.linspace(.12,math.pi-.12,m))**.8;f.path([x-e*r*(sink+.75*(1-v)) for x,e,v in zip(q,out,w)],list(r*(.35+.65*w)),CLOTH if mat is None else mat,HO if col is None else col,b,layer=layer,k=k,**o)
def hub(f,c,n,r,b,h=.008,layer='hb',glow=False):# the joint of a limb: a turned ring, a disc, a bolt
    c=np.asarray(c,float);n=nz(n);f.cone(c-n*h,c+n*h*.5,r,r*.94,STEEL,S1,b,rd=.0018,layer=layer,k=.001);f.tor(c+n*h*.6,r*.80,.0028,BRZ,BZ,b,R=axis(n),layer=layer+'r',k=.0008);f.cone(c+n*h*.4,c+n*h*1.05,r*.50,r*.42,STEEL,S0,b,rd=.0012,layer=layer+'c',k=.001)
    if glow:f.ell(c+n*h*1.1,(r*.24,.0022,r*.24),GLOW,GL,b,R=axis(n),layer=layer+'g',k=0)
    else:f.cut('box',c+n*h*1.35,(r*.34,.002,r*.07),R=axis(n),layer=layer+'c',k=.0008)
def hose(f,pts,r,b,layer='ho',col=RU,ring=.011,**o):# a ribbed hose with a bronze collar at each end
    p=np.asarray(pts,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(3,int(d[-1]/.012));t=np.linspace(0,d[-1],n);q=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1);f.path(q,[r]*n,RUB,col,b,layer=layer,k=.001,**o)
    for i,j in((0,1),(-1,-2)):e=nz(q[j]-q[i]);f.cap(q[i],q[i]+e*ring,r*1.38,r*1.38,BRZ,BZ,b,layer=layer+'e',k=.001,**o)
def piston(f,a,c,r,b,layer='ps'):# a bright rod in a dark barrel
    a=np.asarray(a,float);c=np.asarray(c,float);f.cap(a,c,r*.52,r*.52,STEEL,0x9aa0a8,b,layer=layer+'r');m=a+(c-a)*.56;f.cap(a,m,r,r,STEEL,S1,b,layer=layer,k=.001);f.cap(m-(c-a)*.05,m,r*1.22,r*1.22,BRZ,BZ,b,layer=layer+'c',k=.0008);f.ell(c,(r*1.25,)*3,STEEL,S0,b,layer=layer+'c',k=.001);f.ell(a,(r*1.35,)*3,STEEL,S0,b,layer=layer+'c',k=.001)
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
    # ---- the suit: a second skin of woven muscle, ribbed across, with long bundles down the sides
    f=piece('suit',.8,.0045)
    f.cap((0,.945,0),(0,1.12,0),.128,.112,CLOTH,PA,'hips',sx=1.16,sz=.86,b1='spine',ya=1.05,yb=1.16,k=.05);f.cap((0,1.1,0),(0,1.28,-.005),.110,.134,MUS,SU,'spine',sx=1.12,sz=.84,b1='chest',ya=1.17,yb=1.29,k=.05);f.cap((0,1.28,-.008),(0,1.42,-.016),.134,.126,MUS,SU,'chest',sx=1.24,sz=.84,k=.05);f.cap((-.15,1.49,-.02),(.15,1.49,-.02),.058,.058,MUS,SU,'chest',k=.05);f.cap((0,1.46,-.025),(0,1.62,-.008),.062,.054,MUS,SU,'chest',b1='neck',ya=1.52,yb=1.59,k=.04)
    for s in(-1,1):
        f.ell((s*.055,.945,-.045),(.095,.1,.082),CLOTH,PA,'hips',k=.09)
        for i in range(3):a=s*(1.12+.36*i);f.path([A(math.sin(a)*(.126-.004*i),1.12,math.cos(a)*.099),A(math.sin(a)*.127,1.19,math.cos(a)*.1),A(math.sin(a+s*.05)*.150,1.27,math.cos(a+s*.05)*.112)],[.017,.019,.017],MUS,SU,'spine',b1='chest',ya=1.17,yb=1.29,k=.014)
    # ---- sleeves
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);f=piece('arm'+n,.95,.0042);w=nz(A(s*.907,.42,0))
        f.ell(U+A(s*.004,-.004,0),(.060,.068,.064),MUS,SU,'ua'+n,k=.04,b1='cla'+n,ya=1.5,yb=1.57);f.cap(U,E,.052,.041,MUS,SU,'ua'+n,k=.03);f.ell(U+d*.13+A(0,0,.018),(.043,.082,.045),MUS,SU,'ua'+n,R=axis(d),k=.02);f.ell(U+d*.14-A(0,0,.020),(.043,.088,.040),MUS,SU,'ua'+n,R=axis(d),k=.02)
        f.cap(E,H,.043,.028,MUS,SU,'fa'+n,k=.035);f.ell(E+d*.07+w*.006,(.047,.08,.047),MUS,SU,'fa'+n,R=axis(d),k=.03)
        for i in range(5):f.tor(E+d*(-.034+.017*i),.0425,.0052,RUB,RU,'ua'+n if i<2 else 'fa'+n,R=axis(d+A(.05*math.sin(i*2.1),0,.07*math.cos(i*1.7))),k=.004)# the bellows at the elbow
    # ---- trousers, gathered over the boots
    for n,s in(('L',1),('R',-1)):
        T,K,F=J['th'+n],J['sh'+n],J['ft'+n];f=piece('leg'+n,.8,.0045)
        f.ell(T+A(s*.004,.0,-.006),(.092,.12,.1),CLOTH,PA,'hips',k=.08,b1='th'+n,ya=1.03,yb=.93);f.cap(T+A(0,-.03,0),K+A(0,.05,-.008),.088,.063,CLOTH,PA,'th'+n,k=.06,sz=1.06);f.ell(T+A(s*.012,-.17,.022),(.067,.15,.064),CLOTH,PA,'th'+n,k=.03);f.ell(T+A(0,-.15,-.03),(.060,.15,.058),CLOTH,PA,'th'+n,k=.03)
        f.ell(K+A(0,.028,-.006),(.063,.052,.062),CLOTH,PA,'th'+n,k=.03,b1='sh'+n,ya=.56,yb=.49)
        # folds: they start at the crotch and at the straps and die on the thigh; above the knee the cloth is gathered
        for a0,y0,a1,y1,r in((-.5,-.06,.75,-.13,.0085),(-.4,-.10,.6,-.185,.0075),(2.6,-.06,3.9,-.16,.009),(2.4,-.14,3.7,-.23,.0075),(.2,-.29,1.7,-.262,.007),(1.9,-.30,3.3,-.27,.007),(3.4,-.29,5.2,-.265,.007),(-.7,-.325,.9,-.345,.008),(1.2,-.34,2.9,-.325,.008),(3.0,-.35,4.9,-.33,.008)):
            fold(f,'leg'+n,[T+A(s*math.sin(a0+(a1-a0)*t)*.09+s*.004,y0+(y1-y0)*t,math.cos(a0+(a1-a0)*t)*.09) for t in np.linspace(0,1,7)],r*1.15,'th'+n,cen=lambda x:A(T[0]+s*.004,x[1],T[2]),col=PA)
        f.cap(K+A(0,-.01,0),F+A(0,.03,0),.053,.037,MUS,SU,'sh'+n,k=.04);f.ell(K+A(0,-.13,-.024),(.047,.11,.047),MUS,SU,'sh'+n,k=.03)
        for i in range(4):f.tor(K+A(0,.002-.018*i,-.004),.0565-.0006*i,.0058,RUB,RU,'th'+n if i<1 else 'sh'+n,R=rot(.10*math.sin(i*2.3+s),0,.08*math.cos(i*1.9)),k=.004)
        f.path([T+A(s*.093,-.02,.0),T+A(s*.090,-.15,.0),T+A(s*.077,-.3,-.002)],[.003]*3,CLOTH,HO,'th'+n,k=.003)# the side seam
    # ---- the breastplate: two plates that meet over the heart of light, a second pair lies on the collar bones
    f=piece('breast',1.75,.0034);B_=dict(layer='m')
    f.ell((0,1.405,.012),(.186,.15,.126),STEEL,S0,'chest',k=.05,**B_);f.ell((0,1.31,.006),(.148,.12,.110),STEEL,S0,'chest',k=.06,**B_)
    for s in(-1,1):f.ell((s*.074,1.425,.07),(.104,.086,.052),STEEL,S0,'chest',R=rot(.08,s*.3,s*-.14),k=.05,**B_)
    f.cut('box',(0,1.36,-.155),(.4,.4,.15),k=.004,**B_);f.cut('box',(0,1.2,0),(.4,.062,.4),k=.005,**B_);f.cut('ell',(0,1.592,.01),(.112,.088,.15),k=.006,**B_)
    for s in(-1,1):
        f.cut('ell',(s*.246,1.452,.0),(.082,.13,.17),k=.007,**B_);f.cut('box',(s*.115,1.232,.1),(.14,.045,.3),R=rot(0,0,s*.42),k=.005,**B_)
        f.cut('ell',(s*.176,1.318,.05),(.05,.052,.14),k=.004,**B_)# open at the ribs: the muscle and the hoses are seen there
    f.cut('cap',(0,1.405,.05),(0,1.405,.2),.0265,.0265,k=.002,**B_)
    groove(f,'breast',[(0,1.5,.1),(0,1.435,.1)],.0048,(0,0,1));groove(f,'breast',[(0,1.375,.1),(0,1.23,.1)],.0048,(0,0,1))
    for s in(-1,1):
        groove(f,'breast',[(s*.004,1.352,.1),(s*.05,1.338,.1),(s*.105,1.35,.08),(s*.158,1.385,.05)],.0056,(s*.35,-.1,1));groove(f,'breast',[(s*.030,1.392,.1),(s*.062,1.372,.1),(s*.115,1.380,.08)],.0030,(s*.3,0,1));groove(f,'breast',[(s*.055,1.335,.1),(s*.06,1.29,.1),(s*.085,1.25,.1)],.0036,(s*.2,0,1));groove(f,'breast',[(s*.020,1.33,.1),(s*.026,1.29,.1),(s*.020,1.25,.1)],.0028,(0,0,1))
        seam(f,['breast'],[(s*.165,1.5,.05),(s*.158,1.45,.05),(s*.162,1.4,.05),(s*.143,1.36,.05)],.0036,'chest',(s*.7,0,1),layer='m')
        f.plate((s*.004,1.452,-.012),rot(-.10,s*.52,s*-.10),.034,.166,.158,STEEL,S1,'chest',ang=.46,sz=.86,t=.0036,pt=.020,peak=.006,keel=.006,flare=.002,bead=.0032,kw=.2,layer='cl%d'%s)# over the collar bone
        rivets(f,ray(['breast'],[(s*.052,1.478,.3),(s*.128,1.462,.3)],(0,0,-1))[0],'chest',.0042)
    f.plate((0,1.505,.002),rot(),.024,.150,.126,STEEL,S2,'chest',ang=.95,sz=.86,pt=.026,keel=.008,bead=.0034,kw=.16,layer='col')
    q=ray(['breast'],[(0,1.4335,.3)],(0,0,-1))[0][0];zc=q[2]-.004# the heart: a lens in a bronze ring held by four claws
    f.cone((0,1.405,zc-.022),(0,1.405,zc-.004),.0262,.0262,STEEL,S2,'chest',rd=.001,layer='hs');f.tor((0,1.405,zc-.002),.0205,.0042,BRZ,BZ,'chest',R=axis(A(0,0,1)),layer='hr',k=.001);f.ell((0,1.405,zc-.004),(.0162,.0162,.007),GLOW,GL,'chest',layer='hg',k=0)
    for a in(.785,2.356,3.927,5.498):e=A(math.sin(a),math.cos(a),0);f.spike(A(0,1.405,zc+.001)+e*.027,A(0,1.405,zc+.003)+e*.0115,.0042,.0016,STEEL,ED,'chest',(0,0,1),layer='hc',k=.001)
    rivets(f,ray(['breast'],[(s*x,y,.3) for s in(-1,1) for x,y in((.142,1.392),(.088,1.283))],(0,0,-1))[0],'chest')
    # ---- the belly: narrow plates on the woven muscle, each slides under the one above it; hoses run down beside them
    for i in range(4):
        y=1.262-i*.044;a=(.152,.146,.142,.144)[i];f=piece('abs%d'%i,1.15,.0036);b='spine' if i>0 else 'chest'
        for s in(-1,1):f.plate((0,y,.0),rot(0,s*.29,0),.0245,a+.007,a-.002,STEEL,(S0,S1)[i%2],b,ang=.275,sz=.86,pt=.012,peak=-.006,keel=.005,flare=.004,bead=.0028,kw=.2,layer='m%d'%s)
        if i<3:rivets(f,[A(s*.076,y+.008,math.sqrt(max(0,1-(.076/(a+.006))**2))*(a+.004)*.86) for s in(-1,1)],b,.0034)
    f=piece('hoses',1.1,.0032)
    for s in(-1,1):
        for x,z,r in((.104,.098,.0082),(.122,.078,.0074),(.136,.052,.0074)):hose(f,[(s*(x+.014),1.302,z+.010),(s*x,1.262,z+.013),(s*(x-.004),1.18,z+.004),(s*(x+.006),1.10,z+.006),(s*(x+.012),1.066,z+.004)],r,'spine',layer='h%d'%(s*int(x*1000)),b1='chest',ya=1.2,yb=1.29)
    # ---- the back: shoulder blades, and a spine of steel with light between its joints
    f=piece('back',1.35,.0038);f.ell((0,1.4,-.028),(.182,.15,.112),STEEL,S0,'chest',k=.05,**B_);f.ell((0,1.29,-.022),(.15,.1,.1),STEEL,S0,'chest',k=.06,**B_);f.cut('box',(0,1.36,.12),(.4,.4,.13),k=.004,**B_);f.cut('box',(0,1.175,0),(.4,.06,.4),k=.005,**B_);f.cut('ell',(0,1.6,-.02),(.1,.075,.12),k=.006,**B_);f.cut('box',(0,1.36,-.152),(.026,.3,.03),k=.004,**B_)
    for s in(-1,1):
        f.cut('ell',(s*.246,1.452,-.03),(.082,.13,.17),k=.007,**B_);f.ell((s*.082,1.43,-.098),(.066,.085,.036),STEEL,S0,'chest',R=rot(-.1,s*-.3,s*.25),k=.02,**B_);groove(f,'back',[(s*.040,1.5,-.1),(s*.038,1.24,-.1)],.0036,(0,0,-1));groove(f,'back',[(s*.042,1.38,-.1),(s*.09,1.345,-.1),(s*.15,1.36,-.08)],.0046,(s*.3,0,-1));groove(f,'back',[(s*.06,1.5,-.1),(s*.09,1.44,-.1),(s*.15,1.41,-.08)],.003,(s*.3,0,-1))
        f.plate((s*.0,1.415,.012),face((s*.62,.05,-1)),.050,.152,.158,STEEL,S1,'chest',ang=.30,sz=.95,t=.0036,pt=.030,peak=.012,keel=.008,bead=.0032,kw=.16,layer='bl%d'%s);rivets(f,ray(['back'],[(s*.062,1.30,-.4),(s*.13,1.31,-.4)],(0,0,1))[0],'chest',.004)
        hose(f,[(s*.026,1.53,-.128),(s*.034,1.47,-.146),(s*.032,1.36,-.147),(s*.030,1.24,-.130),(s*.028,1.10,-.122)],.0068,'chest',layer='bh%d'%s)
    f=piece('spinal',1.5,.003)
    for i in range(10):
        y=1.535-i*.0465;z=-.140+.0030*(i-3)**2*.42;b='chest' if i<7 else 'spine';z=min(z,-.122);f.box((0,y,z),(.0185-.0006*i,.0145,.0135),STEEL,S1,b,R=rot(.10,0,0),r=.004,layer='v%d'%(i%2),k=.002);f.spike((0,y+.010,z-.008),(0,y-.016,z-.021),.0075,.0022,STEEL,ED,b,(0,0,-1),layer='vs',k=.002)
        for s in(-1,1):f.cap((s*.010,y,z-.004),(s*.0245,y-.004,z+.004),.0042,.0030,BRZ,BZ,b,layer='vb',k=.001)
        if i<9:f.box((0,y-.0232,z-.004),(.0085,.0038,.0095),GLOW,GL,b,r=.001,layer='gl',k=0)
    f=piece('loin',.8,.004)
    for i in range(3):f.plate((0,1.21-i*.044,.0),face((0,0,-1)),.026,.153+.0*i,.145,STEEL,(S1,S0)[i%2],'spine',ang=1.05,sz=.84,pt=.014,keel=.006,flare=.004,bead=.003,layer='m%d'%i)
    f=piece('culet',.8,.004);f.plate((0,.985,.0),face((0,-.06,-1)),.040,.166,.152,STEEL,S0,'hips',ang=.62,sz=.9,t=.0036,pt=.024,keel=.008,flare=.008,bead=.0036,kw=.14,layer='m0')
    # ---- lights on the trunk: from the heart out to the shoulders and down
    f=piece('lights',1.5,.003)
    for s in(-1,1):
        glow(f,['breast'],[(s*.034,1.414,.1),(s*.060,1.424,.1),(s*.098,1.418,.09)],'chest',.0022,(s*.2,0,1));glow(f,['breast'],[(s*.026,1.375,.1),(s*.044,1.352,.1),(s*.046,1.318,.1)],'chest',.0022,(s*.1,0,1));glow(f,['back'],[(s*.118,1.32,-.1),(s*.070,1.342,-.1)],'chest',.0030,(0,0,-1))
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
    # ---- cowl: thick folds of cloth round the neck, held by a clasp
    f=piece('cowl',1.6,.0036)
    for i,(y,rx,rz,r,ti,dz) in enumerate(((1.524,.134,.120,.026,.1,.0),(1.548,.121,.110,.022,.2,.004),(1.570,.110,.100,.020,.06,.003),(1.590,.101,.094,.018,.20,.0),(1.606,.092,.088,.017,.10,.0),(1.506,.112,.122,.022,.46,.016),(1.492,.092,.128,.017,.62,.018))):
        aa=np.linspace(0,6.2832,33);f.path([A(math.sin(a)*rx*(1+.035*math.sin(3*a+i*2)),y+.010*math.sin(2*a+i*1.7)-math.cos(a)*ti*.09,-.014+dz+math.cos(a)*rz*(1+.04*math.sin(2*a+i))) for a in aa],[r*.85*(1+.16*math.sin(3*a+i*1.3)+.08*math.sin(7*a+i)) for a in aa],CLOTH,SC,'neck' if i in(3,4) else 'chest',k=.011,sz=.72)
    for i in range(7):# folds that fall to the clasp
        a=.62-.21*i;f.path([A(math.sin(a)*.118,1.578-.004*i,-.012+math.cos(a)*.112),A(.030+math.sin(a)*.080,1.525,.018+math.cos(a)*.108),A(.048,1.492,.128)],[.0065,.0085,.0050],CLOTH,SC,'chest',k=.012)
    q=A(.049,1.487,.138);R=axis(nz(A(.30,-.10,1)));ax_=nz(A(.30,-.10,1));f.cone(q-ax_*.006,q+ax_*.004,.0225,.0205,BRZ,BZ,'chest',rd=.0018,layer='cp',k=.001);f.tor(q+ax_*.004,.0150,.0026,STEEL,ED,'chest',R=R,layer='cp2');f.ell(q+ax_*.0045,(.0088,.0040,.0088),GLOW,GL,'chest',R=R,layer='cpg',k=0)
    for a in range(6):e=R@A(math.sin(a*1.0472),0,math.cos(a*1.0472));f.ell(q+e*.0188+ax_*.004,(.0021,)*3,STEEL,ED,'chest',layer='cp2',k=0)
    # ---- hood: three panels sewn over a steel rim, a beak over the brow, a soft point at the back
    c=J['head']+A(0,.108,.0);f=piece('hood',2.0,.0032);H_=dict(layer='m')
    f.ell(c+A(0,.012,-.012),(.119,.136,.138),CLOTH,HO,'head',k=.04,**H_);f.ell(c+A(0,-.075,-.028),(.116,.105,.118),CLOTH,HO,'head',b1='neck',ya=1.66,yb=1.58,k=.05,**H_);f.cap(c+A(0,.112,.02),c+A(0,.074,.128),.050,.014,CLOTH,HO,'head',k=.06,sx=1.25,**H_);f.cap(c+A(0,.1,-.04),c+A(0,.058,-.158),.06,.020,CLOTH,HO,'head',k=.06,**H_)
    f.cut('ell',c+A(0,-.012,.03),(.0975,.118,.118),k=.006,**H_);f.cut('ell',c+A(0,-.045,.12),(.086,.115,.12),k=.008,**H_);f.cut('box',c+A(0,-.2,.03),(.2,.05,.2),k=.006,**H_)
    HC=lambda x:c+A(0,min(.02,x[1]-c[1]),-.01)
    for s in(-1,1):# folds: down from the crown to the shoulder, and at the nape
        FO=[]
        for i in range(5):FO.append(([c+A(s*(.030+.012*i),.128-.022*i,.045-.036*i),c+A(s*(.098+.004*i),.066-.026*i,.026-.030*i),c+A(s*(.115-.004*i),-.02-.018*i,.006-.024*i),c+A(s*(.106-.006*i),-.105-.012*i,.020-.026*i)],.0085-.0005*i))
        for i in range(3):FO.append(([c+A(s*(.086-.030*i),.0,-.100-.014*i),c+A(s*(.080-.028*i),-.12,-.108-.012*i)],.0070))
        FO.append(([c+A(s*.020,.10,.13),c+A(s*.075,.088,.07),c+A(s*.112,.03,.02)],.0065))
        for q_,r_ in FO:fold(f,'hood',q_,r_,'head',cen=HC)
    for s in(-1,1):# the seams of the panels: a sunken line with a welt on both sides
        for o_,r_ in((0,.0022),(.0085,.0011),(-.0085,.0011)):
            SM=[A(s*(.040+o_),.139,.085),A(s*(.050+o_),.145,.02),A(s*(.052+o_),.128,-.06),A(s*(.046+o_),.070,-.125),A(s*(.036+o_),-.02,-.152),A(s*(.030+o_),-.09,-.150)]
            for a_,b_ in zip(SM,SM[1:]):groove(f,'hood',[c+a_,c+b_],r_,nz(np.array(a_)+np.array(b_)+A(0,.05,0)),k=.0008)
    rim=lambda a,o=0,y=0:c+A(math.sin(a)*(.0935+o),-.045+math.cos(a)*(.133+o)+y,.112-.052*abs(math.sin(a))**2-.035*(1-math.cos(a))*.6)
    f.path([rim(a) for a in np.linspace(-2.2,2.2,27)],[.0072]*27,CLOTH,HO,'head',k=.003,**H_)
    # small plates of steel along the edge of the hood; a thread of light runs between them
    AA=np.linspace(-1.62,1.62,13)
    for i,a in enumerate(AA):
        p=rim(a,.0045)+A(0,0,.0035);t=nz(rim(a+.05)-rim(a-.05));o=nz(A(math.sin(a)*.55,math.cos(a)*.45,.72));f.box(p,(.0062,.0142 if i!=6 else .0100,.0022),STEEL,S0 if i%2 else S1,'head',R=along(p+t,p,o),r=.0016,layer='rp%d'%(i%2),k=.0008);f.ell(p+o*.0026,(.0018,)*3,BRZ,BZ,'head',layer='rr',k=0)
    p=rim(0,.004)+A(0,-.002,.004);f.spike(p+A(0,.020,-.004),p+A(0,-.020,.004),.0090,.0020,STEEL,ED,'head',(0,.2,1),sz=.6,layer='bk',k=.001)# the beak of steel over the brow
    q=c+A(0,.052,-.166);f.tor(q,.0085,.0024,BRZ,BZ,'head',R=rot(1.2,0,0),layer='rg');f.cap(q+A(0,-.008,-.002),q+A(0,-.036,-.004),.0036,.0062,STEEL,S1,'head',layer='wg')# a weight that keeps it in place
    # ---- the face: a shell of steel in three plates over a dark skull. Between the brow and the cheeks look two lenses; what is seen in them is drawn by the game
    f=piece('mask',3.4,.0022);f.ell(c+A(0,-.012,.004),(.081,.104,.092),RUB,0x101114,'head',k=.02,layer='in')
    f.ell(c+A(0,-.048,.030),(.0715,.082,.0790),STEEL,S0,'head',k=.012,**H_);f.cap(c+A(0,-.004,.1065),c+A(0,-.060,.1115),.0060,.0125,STEEL,S0,'head',k=.022,**H_)# the shell and its ridge
    for s in(-1,1):
        f.cut('box',c+A(s*.098,-.078,.092),(.036,.10,.05),R=rot(-.10,s*.84,s*-.10),k=.0025,**H_)# flat cheeks, cut as with a chisel
        f.cut('box',c+A(s*.052,.012,.098),(.052,.0150,.05),R=rot(0,s*.2,s*.27),k=.0025,**H_)# where the eyes are
        f.cap(c+A(s*.013,-.024,.1065),c+A(s*.064,-.006,.0730),.0042,.0030,STEEL,ED,'head',k=.004,**H_)# the lower lid of steel
        f.cap(c+A(s*.017,-.040,.1050),c+A(s*.058,-.050,.0700),.0040,.0028,STEEL,S0,'head',k=.006,**H_)
    f.cut('box',c+A(0,-.125,.05),(.2,.036,.2),R=rot(-.10,0,0),k=.002,**H_);f.cut('box',c+A(0,-.07,-.07),(.2,.2,.07),k=.003,**H_);f.cut('box',c+A(0,.075,.05),(.2,.060,.2),k=.002,**H_)
    f.cut('cap',c+A(0,-.014,.121),c+A(0,-.086,.123),.0016,.0016,k=.001,**H_)
    # the jaw is a plate of its own, with slits to breathe
    f.plate(c+A(0,-.094,.026),rot(.16,0,0),.0235,.050,.0665,STEEL,S1,'head',ang=1.18,sz=1.18,t=.0032,pt=.016,peak=-.005,keel=.0085,flare=.0,bead=.0026,kw=.30,layer='jw')
    for s in(-1,1):
        for i in range(4):f.cut('box',c+A(s*(.0165+.0095*i),-.0935+.0015*i,.0985-.0075*i),(.0017,.0100-.0008*i,.02),R=rot(0,s*.35,s*(-.28-.03*i)),layer='jw',k=.0008)
        rivets(f,[c+A(s*.0585,-.082,.054),c+A(s*.047,-.111,.058)],'head',.0030)
        # beside the ear a hub on which the jaw turns, a piston from it to the chin
        hub(f,c+A(s*.0760,-.050,.030),A(s*1,.05,.32),.0150,'head',h=.006,layer='eh%d'%s);piston(f,c+A(s*.0745,-.066,.040),c+A(s*.0530,-.112,.066),.0036,'head',layer='jp%d'%s)
        # the lens
        f.ell(c+A(s*.0370,.0075,.0845),(.0310,.0128,.0095),GLOW,GL,'head',R=rot(0,s*.44,s*.24),layer='eye',k=0)
        # the brow: two slanting plates that meet over the ridge
        f.box(c+A(s*.0400,.0345,.0845),(.0430,.0098,.0125),STEEL,S0,'head',R=rot(.34,s*.47,s*.30),r=.0024,taper=-6,layer='br',k=.003);f.spike(c+A(s*.004,.0200,.1080),c+A(s*.0800,.0560,.0480),.0062,.0030,STEEL,ED,'head',(s*.3,-.2,1),sz=.7,layer='br',k=.0012)
        groove(f,'mask',[c+A(s*.024,.075,.11),c+A(s*.030,.056,.11),c+A(s*.056,.062,.10)],.0018,(s*.2,.2,1),layer='fh')
    f.ell(c+A(0,.046,.040),(.0735,.058,.0665),STEEL,S1,'head',layer='fh',k=.01);f.cut('box',c+A(0,.012,.06),(.2,.022,.2),layer='fh',k=.002);f.cut('box',c+A(0,.05,-.06),(.2,.2,.06),layer='fh',k=.002)
    f.spike(c+A(0,.0980,.0820),c+A(0,.0060,.1180),.0058,.0044,STEEL,ED,'head',(0,.3,1),sz=1.2,layer='rd',k=.002)# the ridge of the brow
    f.ell(c+A(0,.0560,.1085),(.0040,.0085,.0040),GLOW,GL,'head',R=rot(-.35,0,0),layer='dt',k=0)
    # ---- shoulders: three plates that slide one under another, sharp at the edge
    for n,s in(('L',1),('R',-1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);w=nz(A(s*.907,.42,0));Rn=along(U,E,w)
        f=piece('pauld'+n,1.6,.0034);b='pau'+n;R=rot(0,0,-s*.52);c0=U+A(s*.010,-.002,-.002);f.dome(c0,(.086,.088,.098),-.016,STEEL,S0,b,R=R,t=.0048,layer='m',k=.01);f.cut('box',c0+R@A(-s*.124,0,0),(.066,.2,.2),R=R,layer='m',k=.006)
        for q in(-1,1):f.cut('box',c0+R@A(s*.030,.060,q*.122),(.2,.12,.036),R=R@rot(q*.40,0,0),layer='m',k=.003)# the front and the back are planed flat
        f.path([c0+R@A(s*math.sin(a)*.088,-.016-.020*math.exp(-((a-1.5708)/.34)**2),math.cos(a)*.099) for a in np.linspace(.42,2.72,17)],[.0036]*17,STEEL,ED,b,layer='m',k=.001)
        f.path([c0+R@A(s*math.sin(t)*.090,math.cos(t)*.092,0) for t in np.linspace(-.25,1.72,28)],list(np.linspace(.0062,.0036,28)),STEEL,S1,b,layer='m',k=.004)# the keel
        for i in range(3):t=.18+.40*i;p=c0+R@A(s*math.sin(t)*.0965,math.cos(t)*.0985,0);f.ell(p,(.0032,)*3,BRZ,BZ,b,layer='riv',k=0)
        for q in(-1,1):groove(f,'pauld'+n,[c0+R@A(s*.010,.1,q*.034),c0+R@A(s*.055,.08,q*.046),c0+R@A(s*.09,.012,q*.042)],.0032,R@A(s*.7,.7,q*.45))
        rivets(f,list(ray(['pauld'+n],[c0+R@A(s*.2,.06,q*.15) for q in(-1,1)],np.array([-(R@A(s*.2,.06,q*.15)) for q in(-1,1)]))[0]),b,.0046)
        glow(f,['pauld'+n],[c0+R@A(s*.050,.050,.09),c0+R@A(s*.072,.014,.09),c0+R@A(s*.052,-.006,.09)],b,.0024,(s*.45,.1,1));glow(f,['pauld'+n],[c0+R@A(s*.058,.04,-.09),c0+R@A(s*.070,.005,-.09)],b,.0026,(s*.45,.1,-1))
        for i in range(2):
            f=piece('lame%d'%i+n,.95,.0036);b='pa2'+n if i==0 else 'ua'+n;f.plate(U+d*(.058+.040*i)+w*.002,Rn,.027,.088-.010*i,.078-.010*i,STEEL,(S1,S0)[i],b,ang=1.55,t=.0032,pt=.024,peak=.004,keel=.009,flare=.006,bead=.0032,kw=.14,layer='m');rivets(f,[U+d*(.058+.040*i)+w*.002+Rn@A(math.sin(q*1.1)*(.089-.010*i),-.006,math.cos(q*1.1)*(.089-.010*i)) for q in(-1,1)],b,.004)
        f=piece('bicep'+n,.9,.0034);band(f,U+d*.198,d,.0535,.0105,'ua'+n,r2=.0550);band(f,U+d*.226,d,.0515,.0055,'ua'+n,layer='bd2',r2=.0525);buckle(f,U+d*.198+w*.056,face(w,-d),.0135,'ua'+n)
        # ---- elbow: a hub on each side, a plate behind; the forearm is a case for blades
        bk=nz(A(s*.3,-.1,-1));bk=nz(bk-d*(bk@d));sd=nz(np.cross(bk,d));f=piece('elbow'+n,1.1,.0034);Re=face(bk,-d);f.plate(E+d*.002,Re,.034,.054,.056,STEEL,S0,'fa'+n,ang=.92,t=.0034,pt=.020,peak=.026,keel=.020,bead=.0032,kw=.22,layer='m');f.plate(E+d*.042,Re,.018,.052,.054,STEEL,S1,'fa'+n,ang=1.0,t=.003,pt=.014,keel=.012,bead=.0028,kw=.2,layer='m2')
        for q in(-1,1):hub(f,E+sd*q*.0475+d*.002,sd*q,.0170,'fa'+n,h=.006,layer='h%d'%q)
        d2=nz(H-E);o=nz(A(s*.8,.35,.45));o=nz(o-d2*(o@d2));R2=along(E,H,o);f=piece('vam'+n,1.9,.0032);cc=E+d2*.158
        f.plate(cc,R2,.083,.043,.057,STEEL,S0,'fa'+n,ang=1.38,t=.0034,pt=.018,peak=.030,keel=.009,flare=.004,bead=.0034,kw=.20,layer='m');f.plate(cc+d2*(-.030),R2,.036,.0590,.0630,STEEL,S1,'fa'+n,ang=.60,t=.0030,pt=.024,peak=.018,keel=.010,bead=.0028,kw=.18,layer='m1');f.plate(cc+d2*.050,R2,.020,.0485,.0510,STEEL,S1,'fa'+n,ang=.70,t=.0028,pt=.014,peak=.004,keel=.008,bead=.0028,layer='m2')
        for q in(-1,1):f.cut('box',cc+R2@A(q*.034,.028,.048),(.0024,.020,.03),R=R2@rot(0,q*.62,0),layer='m',k=.001);f.cut('box',cc+R2@A(q*.030,-.040,.044),(.0022,.016,.03),R=R2@rot(0,q*.62,0),layer='m',k=.001)
        # the case with the hidden blade lies under the forearm, its point looks out over the wrist
        Rb=along(H,E,-o);cb=cc-o*.0395;f.box(cb,(.0135,.072,.0085),STEEL,S1,'fa'+n,R=Rb,r=.0028,layer='bx',k=.001);f.box(cb-o*.0088,(.0060,.066,.0014),STEEL,S2,'fa'+n,R=Rb,r=.001,layer='bs',k=.0008)
        for y in(-.052,-.018,.018,.052):f.box(cb+d2*y-o*.0020,(.0155,.0042,.0098),BRZ,BZ,'fa'+n,R=Rb,r=.0014,layer='bc',k=.0008)
        f.spike(cb+d2*.060,cb+d2*.108,.0078,.0008,clay.BLADE,BL,'fa'+n,-o,sz=.30,layer='bd')
        # three needles in loops on the outer side
        sx=R2@A(1,0,0)
        for i in range(3):q=cc+sx*(-s*(.0455-.0010*i))+o*(.012-.0110*i)-d2*.006;f.cap(q-d2*.050,q+d2*.050,.0026,.0022,STEEL,0x9aa0a8,'fa'+n,layer='nd');f.ell(q-d2*.054,(.0038,)*3,BRZ,BZ,'fa'+n,layer='nb',k=0)
        for y in(-.032,.020):band(f,cc+d2*y,d2,.0515 if y<0 else .0470,.0058,'fa'+n,layer='st',col=LD,r2=.0525 if y<0 else .0480)
        glow(f,['vam'+n],[cc+R2@A(-s*-.026,.066,.0),cc+R2@A(-s*-.032,.02,0),cc+R2@A(-s*-.024,-.02,0),cc+R2@A(-s*-.020,-.062,0)],'fa'+n,.0025,R2@A(s*.75,0,1))
        f.tor(H-d2*.020,.0345,.0052,BRZ,BZ,'fa'+n,R=axis(d2),layer='cuff',k=.001)
        for i in range(10):a=i*.6283;e=axis(d2)@A(math.sin(a),0,math.cos(a));f.box(H-d2*.020+e*.0385,(.0032,.0036,.0030),BRZ,BZ,'fa'+n,R=face(e,d2),r=.0008,layer='cuff',k=.0008)# a toothed ring at the wrist
        # ---- the hand: a glove of black leather, steel on its back and on every joint. The fingers bend in two places, the thumb by itself
        f=piece('glove'+n,1.9,.0027);D=d;fr=A(0,0,1);inn=nz(A(-s*.907,-.42,0));b='ha'+n
        f.cap(H-D*.030,H+D*.012,.0305,.0285,LEATHER,LD,b,k=.012,layer='g');f.ell(H+D*.048,(.0205,.051,.0405),LEATHER,LD,b,R=axis(D),k=.018,layer='g');f.ell(H+D*.030+fr*.024+inn*.007,(.0165,.032,.0205),LEATHER,LD,b,R=axis(D),k=.014,layer='g');f.ell(H+D*.036-fr*.026+inn*.006,(.0140,.032,.0150),LEATHER,LD,b,R=axis(D),k=.012,layer='g')
        Rh=along(H,H+D,-inn);f.box(H+D*.053-inn*.0215,(.0330,.0255,.0034),STEEL,S0,b,R=Rh,r=.0030,taper=1.5,bend=5,layer='pl',k=.002);f.box(H+D*.053-inn*.0258,(.0135,.0165,.0020),STEEL,S1,b,R=Rh,r=.0018,bend=5,layer='pl3',k=.001);f.box(H+D*.015-inn*.0258,(.0260,.0115,.0034),STEEL,S1,b,R=Rh,r=.003,bend=6,layer='pl2',k=.002);rivets(f,[H+D*.066-inn*.0235+fr*q*.0225 for q in(-1,1)],b,.0026)
        FR=[.0305,.0102,-.0100,-.0290]
        for i in range(4):f.ell(H+D*.086+fr*FR[i]-inn*.0118,(.0092,.0125,.0078),STEEL,S0,b,R=along(H,H+D,-inn),layer='kn',k=.002);f.cap(H+D*.050+fr*FR[i]*.8-inn*.0285,H+D*.080+fr*FR[i]-inn*.0215,.0016,.0016,STEEL,0x9aa0a8,b,layer='tn')# tendons of steel
        f1=piece('fing'+n,1.5,.0025);f2=piece('fin2'+n,1.5,.0025)
        for i in range(4):
            p0=H+D*.084+fr*FR[i];L=(.042,.046,.044,.036)[i];sp=fr*(.045-.030*i);d1=nz(D*.955+inn*.295+sp);p1=p0+d1*L;d2_=nz(D*.80+inn*.60+sp*.6);p2=p1+d2_*L*.68;d3=nz(D*.52+inn*.86+sp*.4);p3=p2+d3*L*.50
            f1.cap(p0-d1*.004,p1,.0112,.0100,LEATHER,LD,'fg'+n,k=.003,layer='f%d'%i);f1.box((p0*.42+p1*.58)-nz(inn-d1*(inn@d1))*.0092,(.0078,L*.30,.0024),STEEL,S1,'fg'+n,R=along(p0,p1,-inn),r=.0018,bend=20,layer='fp%d'%i,k=.0015)
            f2.cap(p1-d2_*.002,p2,.0101,.0092,LEATHER,LD,'f2'+n,k=.003,layer='f%d'%i);f2.cap(p2,p3,.0091,.0072,LEATHER,LD,'f2'+n,k=.003,layer='f%d'%i)
            f2.box((p1+p2)/2-nz(inn-d2_*(inn@d2_))*.0086,(.0070,L*.24,.0023),STEEL,S0,'f2'+n,R=along(p1,p2,-inn),r=.0016,bend=20,layer='fp%d'%i,k=.0015);f2.spike((p2+p3)/2-nz(inn-d3*(inn@d3))*.0066-d3*L*.20,(p2+p3)/2-nz(inn-d3*(inn@d3))*.0062+d3*L*.36,.0062,.0022,STEEL,S0,'f2'+n,-nz(inn-d3*(inn@d3)),sz=.5,layer='fq%d'%i,k=.001)
        t0=J['tm'+n];f3=piece('thum'+n,1.5,.0025);t1=t0+nz(D*.72+fr*.52+inn*.46)*.044;t2=t1+nz(D*.80+fr*.20+inn*.58)*.032;f3.ell(t0,(.0165,)*3,LEATHER,LD,'tm'+n,k=.008,layer='t');f3.cap(t0,t1,.0148,.0115,LEATHER,LD,'tm'+n,k=.008,layer='t');f3.cap(t1,t2,.0112,.0084,LEATHER,LD,'tm'+n,k=.003,layer='t')
        bt=nz(fr*.55-inn*.75+D*.1);f3.box((t0+t1)/2+bt*.0118,(.0082,.0140,.0024),STEEL,S1,'tm'+n,R=along(t0,t1,bt),r=.0018,bend=16,layer='tp',k=.0015);f3.box((t1+t2)/2+bt*.0092,(.0068,.0115,.0023),STEEL,S0,'tm'+n,R=along(t1,t2,bt),r=.0016,bend=18,layer='tq',k=.0015)
    # ---- belt: under it a sash of dark red, a knot of it on the left hip
    f=piece('belt',1.6,.0034);f.ell((0,1.055,0),(.166,.017,.142),LEATHER,LD,'hips',layer='m',k=.004)
    f.tube((0,1.028,.0),(0,1.092,.0),.1700,.1625,CLOTH,CR,'hips',t=.0070,sz=.86,layer='ss')
    for i in range(3):f.path(oval((0,1.040+.0215*i,0),.1755-.002*i,.1510-.002*i,n=30,y=lambda a,i=i:.0045*math.sin(2*a+i*1.9)),[.0068]*31,CLOTH,CR,'hips',layer='ss',k=.008)
    f.tube((0,1.040,.0),(0,1.073,.0),.1815,.1775,LEATHER,LE,'hips',t=.0036,sz=.86,layer='m')
    for y in(1.0415,1.0715):f.path(oval((0,y,0),.1835-(y-1.04)*.12,.1580-(y-1.04)*.10,n=30),[.0019]*31,LEATHER,LE,'hips',layer='m',k=.002)
    q=A(0,1.057,.1600);R=face((0,0,1));f.box(q,(.0330,.0245,.0060),STEEL,S0,'hips',r=.0035,layer='bk');f.box(q+A(0,0,.0055),(.0235,.0165,.0035),STEEL,S2,'hips',r=.003,layer='bk2');f.tor(q+A(0,0,.0082),.0105,.0022,BRZ,BZ,'hips',R=axis(A(0,0,1)),layer='bk3')
    for a in(0,1.5708,3.1416,4.7124):e=A(math.sin(a),math.cos(a),0);g=A(math.cos(a),-math.sin(a),0);f.spike(q+A(0,0,.0082)+e*.0020,q+A(0,0,.0084)+e*.0118+g*.0058,.0036,.0008,STEEL,ED,'hips',(0,0,1),sz=.6,layer='bk4',k=.0006)# a throwing star: the sign of the guard
    rivets(f,[A(math.sin(a)*.1850,1.057,math.cos(a)*.1585) for a in np.linspace(.30,5.98,15) if abs(math.sin(a))>.2],'hips',.0030)
    for a,h in((.62,(.025,.028,.016)),(-.62,(.025,.028,.016)),(-1.15,(.028,.032,.018)),(2.42,(.032,.028,.017)),(-2.42,(.032,.028,.017))):n_=A(math.sin(a),0,math.cos(a)*1.1);pouch(f,A(math.sin(a)*.194,1.040,math.cos(a)*.169),face(n_),h,'hips')
    kn_=A(.172,1.052,.070);f.ell(kn_,(.018,.022,.026),CLOTH,CR,'hips',R=rot(0,.9,0),layer='kt',k=.006)
    for a in(-.5,.35,1.1):f.path([kn_+A(.006,.020,-.014+.012*a),kn_+A(.019,.004,.004*a),kn_+A(.008,-.019,.016*a)],[.005,.0075,.005],CLOTH,CR,'hips',layer='kt',k=.006)
    # ---- straps on the thighs, plates over them, a knife on the right one, a bag on the left one
    for n,s in(('L',1),('R',-1)):
        T,K=J['th'+n],J['sh'+n];f=piece('hang'+n,1.0,.0034);Q=nz(A(s,0,.12));Rt=face(Q,(0,1,.0))
        for i,(y,r) in enumerate(((-.175,.0935),(-.235,.0885))):band(f,T+A(s*.004,y,.002),A(s*-.05,1,0),r,.0100,'th'+n,layer='s%d'%i,sz=1.05,r2=r+.0018)
        f.box(T+A(s*.0935,-.205,.02),(.028,.070,.0048),STEEL,S1,'th'+n,R=Rt,r=.005,bend=3,layer='pl',k=.003);rivets(f,[T+A(s*.0985,-.150,.02),T+A(s*.0985,-.260,.02)],'th'+n,.0036)
        for y,r in((-.175,.0935),(-.235,.0885)):buckle(f,T+A(s*.041,y,r*.945),face((s*.42,0,1)),.0135,'th'+n)
        if s<0:
            o0=T+A(s*.1075,-.2,.02);f.box(o0,(.017,.062,.009),LEATHER,LD,'th'+n,R=Rt,r=.005,layer='sh');f.box(o0+A(s*.009,-.045,0),(.0178,.010,.0030),BRZ,BZ,'th'+n,R=Rt,r=.002,layer='shb',k=.001);f.cap(o0+A(0,.06,0),o0+A(0,.075,0),.0165,.015,STEEL,ED,'th'+n,layer='gd',sz=.6,k=.002);f.cap(o0+A(0,.075,0),o0+A(0,.145,.006),.0095,.0108,LEATHER,LE,'th'+n,layer='gr');[f.tor(o0+A(0,.083+.011*i,.0007*i),.0098,.0024,LEATHER,LD,'th'+n,layer='wr',k=.001) for i in range(6)];f.tor(o0+A(0,.158,.006),.0085,.0022,STEEL,ED,'th'+n,R=rot(0,0,1.57),layer='gd',k=.001)
        else:pouch(f,T+A(s*.116,-.2,.02),Rt,(.032,.044,.018),'th'+n)
        f=piece('tasset'+n,1.2,.0034);b='tas'+n
        for i in range(2):f.plate(A(s*.078,.976-i*.062,.0),rot(0,s*1.22,0),.042,.128+.005*i,.112+.006*i,STEEL,(S0,S1)[i],b,ang=.52,t=.0034,pt=.034,peak=0,keel=.010,flare=.006,bead=.0032,kw=.13,layer='m%d'%i)
        strap(f,[A(s*.172,1.04,.05),A(s*.187,1.0,.05)],.010,b,(s*1,0,.5));strap(f,[A(s*.172,1.04,-.04),A(s*.187,1.0,-.04)],.010,b,(s*1,0,-.5));rivets(f,[A(s*.190,1.008,.052),A(s*.190,1.008,-.043)],b,.004)
        # ---- knee: a hub on each side, a pointed cop; behind the shin two pistons work
        F=J['ft'+n];f=piece('knee'+n,1.5,.0032);kn=K+A(0,.010,.014);b='kc'+n
        f.ell(kn+A(0,.0,.022),(.0545,.060,.052),STEEL,S0,b,layer='m');f.cap(kn+A(0,.055,.054),kn+A(0,-.040,.072),.0045,.0080,STEEL,S0,b,layer='m',k=.02);f.cut('ell',kn+A(0,0,-.012),(.0625,.09,.0665),layer='m',k=.003);[f.cut('box',kn+A(q*.052,-.004,.075),(.030,.07,.03),R=rot(0,q*.62,0),layer='m',k=.003) for q in(-1,1)]
        f.path([kn+A(math.sin(a)*.0475,math.cos(a)*.052,.046-.022*abs(math.sin(a))) for a in np.linspace(0,6.2832,21)],[.0026]*21,STEEL,ED,b,layer='m',k=.003);f.plate(kn+A(0,-.046,.001),rot(.06,s*.06,0),.017,.0640,.0650,STEEL,S1,b,ang=.80,t=.003,pt=.018,keel=.010,bead=.0026,layer='m3');f.plate(kn+A(0,.046,-.003),rot(-.12,s*.06,0),.024,.0660,.0725,STEEL,S1,b,ang=.86,t=.003,peak=.022,pt=-.004,keel=.012,bead=.0028,kw=.18,layer='m1')
        for q in(-1,1):hub(f,K+A(q*.0575,.004,.002),A(q,0,.12),.0215,b,h=.0065,layer='kh%d'%q)
        d3=nz(F-K);Rg=along(K,F,A(s*.1,0,1));cg=K+d3*.222;f=piece('greave'+n,1.9,.0034);b='sh'+n
        f.plate(cg,Rg,.138,.0455,.0605,STEEL,S0,b,ang=1.32,t=.0036,sz=1.06,pt=.022,peak=.040,keel=.013,flare=.007,bead=.0034,kw=.17,layer='m');f.plate(cg+d3*(-.050),Rg,.058,.0610,.0680,STEEL,S1,b,ang=.55,t=.0030,sz=1.06,pt=.046,peak=.024,keel=.012,bead=.0028,kw=.17,layer='m1');f.plate(cg+d3*.103,Rg,.021,.0525,.0535,STEEL,S1,b,ang=.92,t=.0030,sz=1.06,pt=.020,keel=.011,flare=.005,bead=.0028,layer='m2')
        for q in(-1,1):f.cut('box',cg+Rg@A(q*.040,.045,.046),(.0024,.030,.03),R=Rg@rot(0,q*.7,0),layer='m',k=.001);piston(f,K+d3*.070+Rg@A(q*.026,0,-.0560),K+d3*.330+Rg@A(q*.020,0,-.0390),.0062,b,layer='p%d'%q)
        glow(f,['greave'+n],[cg+Rg@A(s*.030,.02,0),cg+Rg@A(s*.022,-.03,0),cg+Rg@A(s*.026,-.075,0)],b,.0025,Rg@A(s*.6,0,1))
        for i,(y,r) in enumerate(((.072,.0615),(-.020,.0560),(-.098,.0480))):band(f,cg+Rg@A(0,y,-.002),d3,r-.0015,.0078,b,layer='st%d'%i,sz=1.04,r2=r+.0015,col=LE if i<1 else LD);buckle(f,cg+Rg@A(s*r*.98,y,-.012),face(Rg@A(s,0,-.18)),.0108,b)
        # ---- the boot: soft leather to the ankle, the big toe apart from the others, steel scales on the instep, a sole with a heel
        f=piece('boot'+n,1.5,.0032);t=nz(A(s*.013,0,.119));Rf=face(t);o=dict(layer='b',k=.02);b='ft'+n;so=0x131211
        f.cap(F+A(0,.052,0),F+A(0,-.02,.0),.0415,.0425,LEATHER,LD,b,b1='sh'+n,ya=.13,yb=.16,**o);f.ell(F+A(0,-.046,-.020),(.0385,.043,.048),LEATHER,LD,b,**o);f.cap(F+A(0,-.027,.02),F+t*.125+A(0,-.058,0),.0415,.0325,LEATHER,LD,b,sx=1.08,**o)
        for y in(.034,.018):f.tor(F+A(0,y,-.002),.0425,.0048,LEATHER,LD,b,R=rot(.12,0,0),layer='b',k=.006)# creases at the ankle
        f.cap(F-t*.030+A(0,-.0835,0),F+t*.120+A(0,-.0835,0),.0360,.0385,RUB,so,b,sx=1.0,sz=.24,layer='sole');f.cap(F-t*.030+A(0,-.0905,0),F+t*.006+A(0,-.0905,0),.0352,.0335,RUB,so,b,sz=.22,layer='heel');f.cut('box',F+A(0,-.114,.04),(.2,.0165,.3),k=.001)
        f.cap(F-t*.032+A(0,-.0755,0),F+t*.118+A(0,-.0745,0),.0368,.0392,LEATHER,LE,b,sz=.13,layer='welt')# the welt, sewn round
        for i in range(4):f.plate(F+t*(.012+.030*i)+A(0,-.032-.0118*i,0),Rf@rot(-.92+.12*i,0,0),.021,.0455-.0012*i,.0468-.001*i,STEEL,(S0,S1)[i%2],b,ang=1.12,t=.0030,pt=.012,peak=.008,keel=.0065,bead=.0026,kw=.18,layer='sa%d'%i,k=.001)
        band(f,F+A(0,.004,-.004),A(0,1,-.28),.0465,.0075,b,layer='s',r2=.0465);buckle(f,F+A(s*.0480,.004,.006),face((s,0,.1)),.0115,b)
        for q in(-1,1):hub(f,F+A(q*.0430,-.018,-.008),A(q,0,0),.0145,b,h=.005,layer='ah%d'%q)
        f.box(F-t*.066+A(0,-.040,0),(.0165,.030,.0038),STEEL,S0,b,R=face(-t),r=.0025,bend=14,layer='hp',k=.002)# steel on the heel
        f=piece('toe'+n,1.4,.003);b='toe'+n;p=J['toe'+n];X_=Rf@A(1,0,0)
        # the inner toe stands apart
        for off,w_,L_,ln in((-s*.0245,.0165,.052,'t1'),(s*.0125,.0245,.044,'t2')):
            q=p+X_*off;f.cap(q-t*.014+A(0,.001,0),q+t*L_+A(0,-.007,0),w_,w_*.82,LEATHER,LD,b,sz=.95,layer=ln,k=.006);f.cap(q+t*(L_-.022)+A(0,-.002,0),q+t*(L_+.003)+A(0,-.0085,0),w_*1.09,w_*.86,STEEL,S0,b,sz=.92,layer=ln+'c',k=.001);f.cut('box',q+t*(L_-.040),(.06,.06,.0100),R=Rf,layer=ln+'c',k=.001);f.cap(q-t*.012+A(0,-.0215,0),q+t*(L_+.002)+A(0,-.0215,0),w_*1.06,w_*.92,RUB,so,b,sz=.32,layer=ln+'s')
        f.cut('box',p+A(0,-.0520,.03),(.1,.0165,.12),k=.001)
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
