# ===== new figures for The Black Knight: refugees, a giant, a dragon egg and a hatchling
from people import *
R0=np.random.RandomState
sm=lambda t:(lambda k:k*k*(3-2*k))(min(1,max(0,t)))
MUD,SOOT,BLOOD=0x2a1f14,0x16120f,0x3a0a08
def dirt(f,seed,n=14,col=MUD,y=(.05,.9),r=(.05,.12),a=.6):
    q=np.random.RandomState(seed)
    for i in range(n):t=q.rand()*6.283;f.spot((math.sin(t)*q.uniform(.08,.26),q.uniform(*y),math.cos(t)*q.uniform(.06,.22)),q.uniform(*r),col,a*q.uniform(.5,1),.95,.9)
def sheet(f,G,mat,col,layer,bone,t=.0085,k=.0015,**o):
    "cloth between the points of a grid; bone may depend on the place"
    from scipy.ndimage import zoom
    G=np.asarray(G,float);n,m=G.shape[:2];G=np.stack([zoom(G[...,i],((n*2-1)/n,(m*2-1)/m),order=3,mode='nearest',grid_mode=False) for i in range(3)],2);n,m=G.shape[:2]
    for i in range(n-1):
        for j in range(m-1):
            a,b,c,d=G[i,j],G[i,j+1],G[i+1,j+1],G[i+1,j]
            for T in((a,b,c),(a,c,d)) if (i+j)%2 else ((a,b,d),(b,c,d)):
                if np.linalg.norm(np.cross(T[1]-T[0],T[2]-T[0]))<1e-5:continue
                q=dict(o);B=bone
                if callable(bone):B,e=bone((T[0]+T[1]+T[2])/3);q.update(e)
                f.tri(*T,mat,col,B,t=t,layer=layer,k=k,**q)
def drape(f,rows,a0,a1,mat,col,layer,bone,m=22,fold=(.0,.02),nf=9,torn=0,seed=0,**o):
    "cloth that hangs around the body: rows of (y,rx,rz,z), angles from the front; folds grow downwards"
    q=np.random.RandomState(seed);ph=q.uniform(0,6);G=[]
    js=q.uniform(-1,1,m)
    for i,(y,rx,rz,z) in enumerate(rows):
        t=i/(len(rows)-1);am=fold[0]+(fold[1]-fold[0])*t;R=[]
        for j in range(m):a=a0+(a1-a0)*j/(m-1);w=am*(math.cos(a*nf+ph)+.5*math.cos(a*nf*1.7+ph*2));R.append((math.sin(a)*(rx+w),y+(js[j]*torn if i==len(rows)-1 else 0),z+math.cos(a)*(rz+w)))
        G.append(R)
    sheet(f,G,mat,col,layer,bone,**o)
def mantle_bone(p):
    x,y=p[0],p[1]
    if abs(x)>.17 and y<1.47:return 'chest',dict(b1='uaR' if x>0 else 'uaL',ya=1.475,yb=1.38)
    return 'chest',{}
def cloak_bone(p):
    if p[1]<1.02:return 'pelvis',dict(b1='skirt',ya=.95,yb=.4)
    return ('chest',dict(b1='pelvis',ya=1.22,yb=1.0)) if p[1]<1.25 or abs(p[0])<.17 else mantle_bone(p)
def wraps(f,o,n,col,k=6,y0=.12,y1=.42):
    "strips of cloth wound round the shin: a sleeve with turns on it"
    L='wr'+n;wear(f,['sh'+n],.0165,LCLOTH,col,L,k=.03);S=f.J['sh'+n];F_=f.J['ft'+n];l=o.leg
    for i in range(k):
        t=i/(k-1);y=y0+.012+(y1-y0-.02)*t;x=F_[0]+(S[0]-F_[0])*sm((y-.09)/.41);c=sm((y-.12)/.2);w=(.041+.0155*c)*(.5+.5*l);ring(f,(x,y,-.004-.014*c),w,w+.009*c+.004,.0105,LCLOTH,col if i%2 else 0x5a5040,'sh'+n,layer=L,tilt=.2*(-1)**i,k=.008,n=12)
    f.cut('box',(f.J['sh'+n][0],y1+.2,0),(.12,.2,.2),layer=L,k=.004);f.cut('box',(F_[0],y0-.2,0),(.12,.2,.25),layer=L,k=.004)
def grip(f,o,n,s,r):
    "a hand closed round a haft that runs along z; gives back the middle of the haft"
    H=f.J['ha'+n];D=f.D['ha'+n];D=D/np.linalg.norm(D);c=o.grip;S=o.mat;T=o.tone;b='ha'+n;Z=A(0,0,1);inn=A(-s*math.cos(o.spread),-math.sin(o.spread),0);inn-=D*(inn@D);inn/=np.linalg.norm(inn);m=H+D*.07*c+inn*(r+.02*c);p=lambda a,z,q:m+(-inn*math.cos(a)+D*math.sin(a))*(r+q*c)+Z*z*c
    f.ell(H+D*.04*c-inn*.002,(.024*c,.052*c,.043*c),S,T,b,R=axis(D),k=.02)
    for i in range(4):
        z=.034-.0225*i;f.path([p(a,z,.0125) for a in(.15,.75,1.4,2.1,2.9,3.6)],[x*c for x in(.0145,.0145,.0135,.0125,.0115,.0095)],S,T,b,k=.006);f.ell(p(.75,z,.0155),(.0145*c,)*3,S,T,b,k=.006)
    f.path([H+D*.03*c+Z*.03*c,p(-.9,.046,.012),p(-1.7,.05,.013),p(-2.5,.045,.012)],[.019*c,.0165*c,.0145*c,.011*c],S,T,b,k=.012);return m
def oneface(f):
    "chin and cheeks are one piece"
    if 'jaw' in f.L:
        for q in f.P:
            if q['layer']==f.L['jaw']:q['layer']=f.L['body']
def shoes(f,n,col,h=.26):
    wear(f,['sh'+n,'ft'+n],.0125,LEATHER,col,'boot'+n);a=f.J['ft'+n];s=-1 if n=='L' else 1;f.ell(a+A(s*.014,-.055,.105),(.05,.032,.088),LEATHER,col,'ft'+n,layer='boot'+n,k=.02);f.cut('box',a+A(0,-.19,0),(.2,.1,.3),layer='boot'+n,k=.004);hem(f,'boot'+n,f.J['sh'+n]+A(0,-h,0),(0,-1,0),.012,7)
    f.L_=0
def bosom(f,o,z=.0,s=1.):[f.ell((q*.062,1.3,.082+z),(.058*s,.056*s,.045*s),o.mat,o.tone,'chest',k=.04) for q in(-1,1)]
def shirt(f,o,col,pants,tunic=.72,sleeve=.95,belt=0x33241a,torn=.05,seed=0):
    "an old shirt with a torn hem, creases at the waist and patched trousers"
    J=f.J;w=max(.88,o.w);r1=.15*w;r0=(.205+(.78-tunic)*.17)*w
    wear(f,['spine','chest'],.013,LCLOTH,col,'shirt');f.cut('ell',(0,1.56,.035),(.066,.085,.066),layer='shirt',k=.006)
    f.ell((0,1.17,.05*w),(.115*w,.13,.078*w),LCLOTH,col,'spine',layer='shirt',k=.05,b1='chest',ya=1.12,yb=1.26)
    f.cap((0,1.0,0),(0,1.12,0),.13*w,.12*w,LCLOTH,col,'pelvis',layer='shirt',b1='spine',ya=1.02,yb=1.12,sx=1.12,sz=.92,k=.04)
    q=np.random.RandomState(seed+7)
    f.path([(-.12*w,1.42,.07),(-.02,1.31,.128*w),(.09*w,1.2,.12*w)],[.004,.011,.004],LCLOTH,col,'chest',layer='shirt',k=.025);f.path([(.13*w,1.4,.06),(.05,1.29,.12*w),(-.05*w,1.16,.12*w)],[.004,.01,.004],LCLOTH,col,'chest',layer='shirt',k=.025)
    skirt(f,tunic-.08,1.03,r0,r1,LCLOTH,col,'tail',t=.0095,sz=.84)
    for i in range(11):a=i/11*6.2832+q.uniform(-.15,.15);f.cap((math.sin(a)*r1*.98,.97,math.cos(a)*r1*.82),(math.sin(a)*r0,tunic-.08,math.cos(a)*r0*.84),.004,q.uniform(.012,.022),LCLOTH,col,'pelvis',layer='tail',b1='skirt',ya=.92,yb=tunic,k=.03)
    [f.ell((e*.06*w,.93,-.055),(.11*w,.12,.105),LCLOTH,col,'pelvis',layer='tail',k=.06) for e in(-1,1)];hem(f,'tail',(0,tunic,0),(0,1,0),torn,17)
    for n in'LR':
        wear(f,['ua'+n,'fa'+n],.011,LCLOTH,col,'sl'+n);d=f.D['ua'+n];s=-1 if n=='L' else 1;hem(f,'sl'+n,J['ua'+n]+d*.55*sleeve,-d,.022,16)
        fr=A(0,0,1);out=np.cross(d,fr)
        for i in range(3):p=J['fa'+n]+d*(-.045+.055*i);f.path([p+fr*.045+out*.02,p+out*.0-fr*.0+d*.012+fr*.05,p-out*.035+fr*.03],[.003,.011,.003],LCLOTH,col,'fa'+n if i>0 else 'ua'+n,layer='sl'+n,k=.026)
    wear(f,['thL','thR','shL','shR'],.011,LCLOTH,pants,'pants',k=.035);f.cap((-.07*w,.9,0),(.07*w,.9,0),.1,.1,LCLOTH,pants,'pelvis',layer='pants',k=.04,sz=.95);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    if belt:ring(f,(0,1.035,0),r1*1.05,r1*.93,.0125,LEATHER,belt,'pelvis',n=18);f.path([(.03,1.035,r1*.95),(.045,.97,r1*1.0),(.04,.9,r1*1.06)],[.0125,.0095,.006],LEATHER,belt,'pelvis',layer='belt',k=.004)
def cape(f,col,y0=.4,w=1.,layer='cape',torn=.07,gap=.62,seed=0,nf=9):
    "a heavy travelling cloak: lies on the shoulders, falls down the back in folds, torn below"
    rows=[(1.56,.074,.08,-.015),(1.55,.13,.1,-.02),(1.522,.208*w,.12,-.02),(1.44,.272*w,.138,-.02),(1.3,.31*w,.16,-.025),(1.05,.3*w,.185,-.035),(.8,.31*w,.205,-.045),((.8+y0)/2,.325*w,.225,-.05),(y0,.335*w,.24,-.055)]
    drape(f,rows,gap,6.2832-gap,LCLOTH,col,layer,cloak_bone,m=26,fold=(.0,.02),nf=nf,torn=torn,seed=seed);hem(f,layer,(0,y0,0),(0,1,0),torn*.6,17)
def cowl(f,col,layer='cowl'):
    "a thick scarf round the neck"
    for i,(y,r,t) in enumerate(((1.475,.098,.1),(1.505,.088,-.16),(1.53,.079,.12))):ring(f,(0,y,.0),r,r*1.0,.021,LCLOTH,col,'neck',layer=layer+str(i%2),tilt=t,k=.014,n=14)
def bag(f,c,s,col,rope_=0x7a6a48,bone='chest',layer='bag',seed=1):
    "a bundle tied with rope: everything that could be carried away"
    q=np.random.RandomState(seed);c=np.asarray(c,float);f.ell(c,(.17*s,.13*s,.115*s),LCLOTH,col,bone,layer=layer,k=.03)
    for i in range(8):a=i/8*6.283;f.ell(c+A(math.sin(a)*.12*s,math.cos(a)*.085*s,q.uniform(-.03,.02)*s),(.062*s,.05*s,.07*s),LCLOTH,col,bone,layer=layer,k=.035)
    for x in(-.07,.07):
        P=[c+A(x*s+.004*math.sin(t*3),math.sin(t)*.139*s,math.cos(t)*.128*s) for t in np.linspace(0,6.283,15)];f.path(P,[.0075]*15,WOOL,rope_,bone,layer=layer+'r',k=.004)
    f.path([c+A((t-.5)*.36*s,.018*math.sin(t*9),-.122*s*(1-(2*t-1)**2*.55)) for t in np.linspace(0,1,9)],[.0075]*9,WOOL,rope_,bone,layer=layer+'r',k=.004)
def patch(f,c,n,h,col,bone,layer,a=0):
    n=np.asarray(n,float);R=axis(n/np.linalg.norm(n),a);f.box(c,(h,.005,h*1.15),LCLOTH,col,bone,R=R,r=.004,layer=layer,k=.003)
    for i in range(4):
        for s in(-1,1):p=np.asarray(c)+R@A((i-1.5)*h*.55,.006,s*h*1.1);f.cap(p-R@A(0,0,.009),p+R@A(0,0,.009),.0022,.0022,WOOL,0xb0a488,bone,layer=layer+'s',k=0)
# ---- the refugees
def r_man():
    f,o=body(71,tone=0xa87c62,dark=0x7c5646,w=.9,arm=.9,b=.8,leg=.94,gaunt=.4,head=1.04,sh=.93);shirt(f,o,0x5c5040,0x35302a,tunic=.64,torn=.07,seed=1)
    P,r=visage(f,o,0x2a1e16,'messy','full',brow=1.25,jw=.94,nose=1.12,eye=0x5a6a6c,old=1)
    # a bandage over the brow, blood through it
    f.ell(P(0,.047,-.021),r(.0925,.105,.108),LCLOTH,0x93866e,'head',layer='bnd',k=.0);f.cut('box',P(0,.082+.3,0),(.3,.3*o.head,.3),R=rot(.1,0,.12),layer='bnd',k=.004);f.cut('box',P(0,.034-.3,0),(.3,.3*o.head,.3),R=rot(.1,0,-.1),layer='bnd',k=.004)
    ring(f,P(0,.058,-.021),.0915*o.head,.1065*o.head,.0075,LCLOTH,0x93866e,'head',layer='bnd',tilt=.1,n=16,k=.01)
    f.spot(P(.055,.06,.075),.045,BLOOD,.9,.6,.7);f.spot(P(.065,.0,.07),.03,BLOOD,.6,.5,.8)
    cape(f,0x3a3228,y0=.42,seed=2);cowl(f,0x4e2e26);bag(f,(0,1.27,-.31),1.1,0x5e523e,seed=3)
    [f.path([(s*.1,1.38,-.22),(s*.11,1.49,-.13),(s*.115,1.525,-.02),(s*.115,1.46,.1),(s*.12,1.36,.135),(s*.14,1.2,.14),(s*.19,1.12,.08)],[.0125]*7,LEATHER,0x2e2016,'chest',layer='strap',k=.004) for s in(-1,1)]
    for n in'LR':shoes(f,n,0x2c2018);wraps(f,o,n,0x6a5e4a)
    patch(f,(.13,.75,.155),(.35,.1,1),.042,0x4a4a4c,'thR','pt');knife(f,-.15)
    dirt(f,1,18);dirt(f,2,8,SOOT,(1.0,1.5),(.04,.1),.5);f.spot(P(-.05,-.03,.07),.03,SOOT,.5,.9,.9);return f
def r_woman():
    f,o=woman(72,tone=0xb88e74,dark=0x8a6252,gaunt=.2,w=.84);bosom(f,o,0,.9);gown(f,o,0x47403f,y0=.02,r0=.315,sleeve=.56,belt=0x2c2018,boots=0x261c16);hem(f,'skirt',(0,.12,0),(0,1,0),.075,16)
    P,r=visage(f,o,0x3a2618,'under',fem=1,brow=.95,jw=.84,nose=.9,big=1.05,lips=1.05,eye=0x51604e);f.ell((0,.94,-.045),(.152,.13,.112),LCLOTH,0x47403f,'pelvis',layer='skirt',k=.05)
    [f.path([P(s*.05,.055,.066),P(s*.068,.0,.055),P(s*.071,-.06,.05),P(s*.062,-.12,.06)],[.006,.0085,.007,.002],HAIR,0x3a2618,'head',layer='lock',k=.006) for s in(-1,1)]
    # one big shawl: over the head, round the neck, crossed on the breast
    S=0x54382f;hood(f,o,P,r,S);[f.path([P(s*.03,.125,.02),P(s*.085,.06,-.02),P(s*.095,-.04,-.03)],[.004,.01,.004],LCLOTH,S,'head',layer='hood',k=.02) for s in(-1,1)]
    drape(f,[(1.555,.076,.085,.005),(1.535,.12,.112,.0),(1.505,.188,.135,-.005),(1.42,.25,.156,-.005),(1.3,.285,.176,-.005),(1.18,.295,.186,-.01)],.0,6.2832,LCLOTH,S,'shawl',mantle_bone,m=25,fold=(.002,.012),nf=8,torn=.03,seed=3);f.path([(-.1,1.47,.12),(-.03,1.4,.165),(.02,1.345,.178)],[.02,.026,.018],LCLOTH,S,'chest',layer='shawl',k=.03);f.path([(.1,1.47,.12),(.05,1.4,.16),(.02,1.345,.178)],[.02,.024,.018],LCLOTH,S,'chest',layer='shawl',k=.03)
    f.ell((.02,1.335,.182),(.026,.024,.02),LCLOTH,S,'chest',layer='knot',k=.01);[f.path([(.02,1.335,.185),(.02+x*.6,1.27,.2),(.02+x,1.19,.2)],[.014,.02,.012],LCLOTH,S,'chest',layer='knot',k=.012,sz=.5) for x in(-.035,.04)]
    for i in range(24):a=i/24*6.283;x,z=math.sin(a)*.297,-.01+math.cos(a)*.188;B,e=mantle_bone((x,1.2,z));f.cap((x,1.18,z),(x*1.01,1.105+.02*(i%3),z*1.02),.0095,.004,WOOL,0x6a4a3c,B,layer='fringe',k=.006,**e)
    AP=0x6e6552;drape(f,[(1.05,.158,.134,.0),(.93,.18,.156,.0),(.75,.212,.184,.0),(.55,.246,.212,.0),(.36,.278,.24,.0)],-1.0,1.0,LCLOTH,AP,'apron','pelvis',m=13,fold=(.002,.01),nf=11,torn=.03,seed=2,b1='skirt',ya=.85,yb=.07);hem(f,'apron',(0,.4,0),(0,1,0),.035,17);ring(f,(0,1.045,0),.158,.131,.0105,LEATHER,0x2c2018,'pelvis',layer='belt3',n=18)
    # a wicker basket would not survive the road: a satchel and a cooking pot at the hip
    f.ell((.2,.92,.0),(.05,.09,.085),LEATHER,0x4a3422,'pelvis',layer='sat',k=.01);f.box((.245,.955,.0),(.012,.05,.07),LEATHER,0x3a281a,'pelvis',layer='flap',r=.01,k=.005);f.path([(.12,1.13,.125),(.17,1.07,.09),(.21,.99,.02)],[.0095]*3,LEATHER,0x2e2016,'chest',layer='strap',k=.004,b1='pelvis',ya=1.2,yb=1.05)
    patch(f,(-.1,.58,.234),(-.38,.17,1),.045,0x5a4a3a,'pelvis','pt',.3)
    dirt(f,3,22,y=(.0,.55),r=(.07,.15),a=.75);dirt(f,4,6,SOOT,(1.0,1.4),(.04,.09),.4);f.spot(P(.045,-.03,.08),.028,SOOT,.5,.9,.9);f.spot(P(-.02,.05,.09),.024,SOOT,.4,.9,.9);return f
def r_child():
    f,o=body(73,tone=0xc09a82,dark=0x906a58,w=.86,arm=.7,b=.6,leg=.84,head=1.5,hands=.95,feet=.95,sh=.84);shirt(f,o,0x6a5a42,0x3c342c,tunic=.5,sleeve=1.02,belt=0x7a6a4a,torn=.07,seed=4)
    P,r=visage(f,o,0x6a4a2a,'messy','',brow=.55,jw=.86,nose=.6,big=1.1,lips=.85,eye=0x5a7488);S=0x3f4a46
    # a grown-up's shawl wound twice round the neck and tied behind
    for i,(y,q,t) in enumerate(((1.46,.125,.12),(1.5,.112,-.14),(1.535,.098,.1))):ring(f,(0,y,.005),q,q*.98,.026,LCLOTH,S,'neck' if i else 'chest',layer='cw%d'%(i%2),tilt=t,k=.016,n=16)
    drape(f,[(1.55,.08,.085,.0),(1.532,.13,.11,.0),(1.5,.186,.13,-.005),(1.41,.235,.15,-.01),(1.28,.262,.165,-.01)],0,6.2832,LCLOTH,S,'shawl',mantle_bone,m=25,fold=(.001,.012),nf=8,torn=.03,seed=8);f.path([(-.04,1.45,.13),(-.07,1.36,.175),(-.08,1.2,.185),(-.085,1.0,.18)],[.03,.036,.04,.036],LCLOTH,S,'chest',layer='cwe',b1='pelvis',ya=1.25,yb=1.05,k=.015,sz=.4);hem(f,'cwe',(0,1.0,0),(0,1,0),.04,20)
    for n in'LR':shoes(f,n,0x4a3c2c,.32);wraps(f,o,n,0x6a5c46,5,.1,.34)
    # a rag doll that he will not give up
    H=f.J['haL']+f.D['haL']*.1;c=H+A(-.0,-.075,.03);f.ell(c+A(0,.075,0),(.03,.033,.028),LCLOTH,0xa89a7c,'haL',layer='doll',k=.006);f.cap(c+A(0,.04,0),c+A(0,-.03,0),.021,.036,LCLOTH,0x6e2c24,'haL',layer='doll',k=.008)
    for s in(-1,1):f.cap(c+A(s*.02,.032,0),c+A(s*.066,.0,.012),.011,.009,LCLOTH,0xa89a7c,'haL',layer='doll',k=.006);f.cap(c+A(s*.014,-.03,0),c+A(s*.022,-.095,0),.0125,.01,LCLOTH,0xa89a7c,'haL',layer='doll',k=.006);f.ell(c+A(s*.011,.08,.026),(.0045,.0045,.003),HORN,0x14100c,'haL',layer='dye',k=0)
    f.ell(c+A(0,.098,-.006),(.032,.02,.03),WOOL,0x4a2e1a,'haL',layer='dh',k=.006)
    patch(f,(.1,.72,.17),(.3,.1,1),.05,0x4c4c50,'pelvis','pt',.2);dirt(f,5,18,y=(0,.7));dirt(f,6,6,SOOT,(1.0,1.4),(.05,.1),.45);f.spot(P(.045,-.028,.075),.034,SOOT,.55,.9,.9);f.spot(P(-.03,.045,.085),.03,SOOT,.4,.9,.9);return f
def r_old():
    f,o=body(74,tone=0xa8846e,dark=0x7a5a4a,w=.88,arm=.78,b=.74,leg=.86,gaunt=.6,hd=(0,-.02,.05),hands=0,grip=1.);o['hands']=1.;hand(f,o,'L',-1);HM=grip(f,o,'R',1,.0165);shirt(f,o,0x4c4a44,0x2e2a28,tunic=.42,torn=.07,seed=5,belt=0x6a5c40)
    P,r=visage(f,o,0xa8a298,'under','long',brow=1.6,jw=.92,nose=1.3,old=1,eye=0x6a7a84)
    f.path([P(0,-.12,.075),P(-.01,-.22,.09),P(.005,-.32,.08)],[.04,.032,.007],HAIR,0xa8a298,'jaw',layer='beard',k=.03);[f.path([P(s*.03,-.1,.07),P(s*.045,-.17,.085),P(s*.035,-.25,.08)],[.022,.018,.004],HAIR,0x989288,'jaw',layer='brd2',k=.014) for s in(-1,1)]
    hood(f,o,P,r,0x322c2c);cowl(f,0x322c2c);cape(f,0x322c2c,y0=.17,w=1.0,gap=.4,seed=6);f.tor((0,1.455,.112),.02,.0055,IRON,0x5a5a5c,'chest',R=rot(1.4,0,0),layer='pin',k=0)
    # a blanket roll across the back
    f.cap((-.2,1.18,-.265),(.2,1.3,-.265),.062,.062,LCLOTH,0x5e4a3a,'chest',layer='roll',k=.01);[f.tor((x,1.24+x*.3,-.265),.064,.008,LEATHER,0x2a1e16,'chest',R=axis(A(.4,.12,0)),layer='rollt',k=.003) for x in(-.12,.12)]
    # the staff: he leans on it; its own bone, child of the right hand
    f.par[18]=11;H=HM;f.J['e0']=H;d=f.D['haR'];n=np.cross(d,A(0,0,1));n=A(0,0,1)*1.;q=lambda t:H+n*t+A(.008*math.sin(t*9),.01*math.sin(t*7+1),0)
    ts=np.linspace(-1.08,.42,15);f.path([q(t) for t in ts],[.0135+.004*math.sin(i*2.1) for i in range(15)],HORN,0x4a3826,'e0',layer='staff',k=.01)
    f.path([q(.4),q(.46)+A(.03,.02,0),q(.5)+A(.075,.02,0),q(.45)+A(.1,.01,0)],[.0175,.02,.0165,.008],HORN,0x4a3826,'e0',layer='staff',k=.014);[f.ell(q(t),(.021,.021,.024),HORN,0x42321f,'e0',layer='staff',k=.012) for t in(-.6,-.2,.3)]
    for n in'LR':shoes(f,n,0x2a2018);wraps(f,o,n,0x5a5040)
    dirt(f,7,20,y=(0,.6),r=(.06,.14));f.spot(P(.04,-.02,.08),.03,0x7a4038,.35,.6,.5);return f
# ---- the giant: a jotun, a man of the mountains; the troll was stone, he is flesh, hide and iron
def giant():
    T,DK_=0x8a8078,0x5c4c46;f=Fig(81);o=man(f,mat=LSKIN,tone=T,dark=DK_,nohead=1,gaunt=.0,claws=0,w=1.55,b=1.95,arm=2.15,leg=1.75,belly=.09,sh=1.12,hands=0,grip=1.75,feet=1.6,al=1.3,spread=.5,head=1.18,hd=(0,.055,.115));J=f.J;o['hands']=1.85;hand(f,o,'L',-1);HM=grip(f,o,'R',1,.04);q=R0(81);U_=lambda a,b:q.uniform(a,b);S=LSKIN
    # hunched back, a neck like a bull's
    f.ell((0,1.42,-.11),(.3,.17,.18),S,T,'chest',k=.09);f.cap((0,1.47,-.03),J['head']+A(0,.03,.0),.15,.095,S,T,'neck',k=.06)
    [f.ell((s*.13,1.33,.135),(.135,.085,.06),S,T,'chest',R=rot(.12,s*.3,s*-.15),k=.02) for s in(-1,1)];f.ell((0,1.085,.25),(.013,.014,.03),S,DK_,'spine',op=1,k=.02) if 0 else None
    H_=0x3a2a20;P,r=visage(f,o,H_,'mane','braid',brow=1.5,jw=1.22,nose=1.45,eye=0xc8d4d8,old=1,big=1.08,lips=.9)
    [f.path([P(s*.012,.021,.098),P(s*.03,.033,.1),P(s*.05,.04,.088),P(s*.062,.034,.07)],[.0085,.0125,.01,.003],HAIR,H_,'head',layer='br2',k=.005) for s in(-1,1)];f.path([P(-.016,.045,.092),P(0,.03,.098),P(.016,.045,.092)],[.006,.011,.006],S,T,'head',k=.012)
    # beard: three thick braids bound with iron
    for x,L in((-.05,.24),(0,.33),(.05,.22)):
        pts=[P(x*(1+.5*t),-.1-L*t,.07+.05*math.sin(t*2.4)) for t in np.linspace(0,1,9)]
        for i in range(8):f.ell((pts[i]+pts[i+1])/2,(.034*(1-.07*i),.034,.03*(1-.07*i)),HAIR,H_ if i%2 else 0x4a382a,'jaw',layer='bb%d'%(i%2),R=rot(0,0,.5*(-1)**i),k=.008)
        f.tor(pts[7],.026,.0085,IRON,0x4a4a4e,'jaw',layer='bri',k=0);f.cap(pts[8],pts[8]+A(0,-.045,0),.02,.003,HAIR,H_,'jaw',layer='bb0',k=.008)
    for i in range(16):a=(i-7.5)/7.5*2.0;p=P(math.sin(a)*-.075,.02,-.03-math.cos(a)*.085);f.path([p,p+A(-math.sin(a)*.045,-.12,-.045*math.cos(a)),p+A(-math.sin(a)*.07,-U_(.2,.3),-.07*math.cos(a))],[.022,.022,.003],HAIR,(H_,0x4a382a,0x2c2018)[i%3],'head',layer='mn%d'%(i%2),b1='neck',ya=1.6,yb=1.48,k=.012,sz=.7)
    f.path([P(.035,.075,.08),P(.045,.02,.088),P(.055,-.05,.07)],[.003,.0055,.003],FLESH,0x8a4a40,'head',layer='scar',k=.003)
    # a bear's skin on the shoulders, the paws tied on the breast, the bear's skull on the left shoulder
    FU=(0x2e241c,0x3a2e24,0x241c16);f.cap((-.24,1.5,-.07),(.24,1.5,-.07),.125,.125,WOOL,FU[0],'chest',layer='fur0',k=.06);f.ell((0,1.38,-.19),(.32,.24,.14),WOOL,FU[0],'chest',layer='fur0',k=.06)
    for j in range(9):
        y=1.6-.068*j;m=15 if j else 9
        for i in range(m):
            a=((i+.5*(j%2))/(m-1)*2-1)*1.7+U_(-.05,.05);w=.335 if y<1.45 else .335-(y-1.45)*.9;yy=y+U_(-.02,.02);p=A(math.sin(a)*w,yy,-.09-math.cos(a)*(.235 if y<1.5 else .235-(y-1.5)*1.1));n=A(math.sin(a),.12+max(0,(y-1.45)*4),-math.cos(a));n/=np.linalg.norm(n);L=U_(.12,.17);sd=A(math.cos(a),0,math.sin(a))*U_(-.03,.03)
            f.path([p-n*.02,p+n*.022+A(0,-L*.4,0)+sd*.5,p+n*.012+A(0,-L,0)+sd],[.036,.028,.003],WOOL,FU[(i+j)%3],'chest',layer='fur%d'%((i+j)%3),k=.012,sz=.55,b1='spine',ya=1.2,yb=1.05)
    for n,s in(('L',-1),('R',1)):
        U=J['ua'+n];D=f.D['ua'+n];out=A(s*math.cos(.5),math.sin(.5),0);f.ell(U+out*.05-A(0,0,.02),(.15,.13,.16),WOOL,FU[1],'ua'+n,R=axis(D),layer='fs'+n,k=.04);f.cap((s*.2,1.52,-.02),U+out*.09,.12,.12,WOOL,FU[1],'chest',layer='fs'+n,k=.05,b1='ua'+n,ya=1.62,yb=1.45)
        for i in range(26):a=U_(-1.9,1.9);t=U_(-.02,.13);v=out*math.cos(a)+A(0,0,1)*math.sin(a);p=U+D*t+v*.14;f.path([p,p+v*.028+D*.05,p+v*.014+D*U_(.1,.15)],[.028,.021,.002],WOOL,FU[i%3],'ua'+n,layer='ft%d'%(i%2)+n,k=.012,sz=.7)
        f.path([(s*.23,1.53,.08),(s*.15,1.41,.2),(s*.05,1.33,.225)],[.05,.043,.034],WOOL,FU[1],'chest',layer='paw',k=.02,sz=.62);[f.path([(s*(.23-.02*i)+U_(-.03,.03),1.53-.025*i,.09+.018*i),(s*(.215-.02*i)+U_(-.02,.02),1.47-.025*i,.135+.016*i),(s*(.2-.02*i),1.41-.02*i,.14+.016*i)],[.024,.02,.002],WOOL,FU[i%3],'chest',layer='pf%d'%(i%2),k=.01,sz=.6) for i in range(9)];[f.path([(s*(.045+.018*i),1.33+.008*i,.24),(s*(.03+.02*i),1.3,.262),(s*(.02+.02*i),1.265,.255)],[.009,.007,.001],HORN,0x1a1512,'chest',layer='pcl',k=.002) for i in range(3)]
    skull(f,J['uaL']+A(-.055,.15,.05),1.15,'uaL',layer='bsk',col=0xb0a484,R=rot(-.35,-.75,.35),jaw=False,k=.012)
    c=J['uaL']+A(-.055,.15,.05);R=rot(-.35,-.75,.35);f.ell(c+R@A(0,-.055,.12),(.045,.042,.075),BONE,0xb0a484,'uaL',R=R,layer='bsk',k=.03);[f.path([c+R@A(s*.032,-.075,.16),c+R@A(s*.036,-.12,.17),c+R@A(s*.03,-.15,.15)],[.0125,.009,.001],HORN,0xc8bc98,'uaL',layer='bskt',k=.003) for s in(-1,1)]
    # iron: he was a slave once. A collar's chain round the breast, broken shackles on the wrists
    for n,s in(('L',-1),('R',1)):
        H=J['ha'+n];D=f.D['ha'+n];R=axis(D);E=J['fa'+n]
        f.tube(H-D*.09,H-D*.015,.082,.074,IRON,0x3c3c40,'fa'+n,t=.013,layer='shk'+n,k=.004);[f.tor(H-D*t,.082-.004*i,.011,IRON,0x46464a,'fa'+n,R=R,layer='shk'+n,k=.004) for i,t in enumerate((.09,.015))]
        c=H-D*.05+R@A(0,0,-.1);[f.tor(c+A(0,-.045*i,0),.024,.0085,IRON,0x46464a,'fa'+n,R=rot(1.57,0,0)@rot(0,0,0) if i%2 else rot(1.57,1.57,0)@rot(0,0,0) if 0 else rot(0,0,1.57) if i%2 else rot(1.57,0,0),sx=1,layer='chn%d'%(i%2)+n,k=0) for i in range(4 if s<0 else 2)]
        for i in range(5):p=E+(H-E)*(.1+.1*i);f.tor(p,.098-.005*i,.0125,LEATHER,0x3a281c,'fa'+n,R=axis(D+A(.12*(-1)**i,0,.1)),layer='wrp%d'%(i%2)+n,k=.004)
    # a wide belt, a kilt of hides, bones and a skull on it
    B=(.262,.238);f.tube((0,.935,.015),(0,1.03,.015),B[0]+.012,B[0],LEATHER,0x33231a,'pelvis',t=.017,sz=.92,layer='belt',k=.004);[ring(f,(0,y,.015),B[0]+.017,(B[0]+.017)*.92,.0115,LEATHER,0x4a3424,'pelvis',layer='bltr',n=22) for y in(.94,1.025)]
    f.dome((0,.985,.235),(.062,.062,.034),-.02,IRON,0x4a4a50,'pelvis',layer='bck',t=.012);f.tor((0,.985,.262),.05,.0095,IRON,0x5a5a60,'pelvis',R=rot(1.5708,0,0),layer='bck',k=.003)
    for l,y0,y1,r0,c in(('kl0',.5,.98,.335,0x3e2e22),('kl1',.6,.98,.35,0x54402e)):skirt(f,y0-.1,y1,r0,B[0]-.005,LEATHER,c,l,sz=.9,z=.012,t=.0105);hem(f,l,(0,y0,0),(0,1,0),.11,8)
    for i in range(10):a=i/10*6.283+.3;f.cap((math.sin(a)*.27,.93,math.cos(a)*.245),(math.sin(a)*.345,.5,math.cos(a)*.31),.006,.024,LEATHER,0x54402e,'pelvis',layer='kl1',b1='skirt',ya=.88,yb=.6,k=.03)
    f.cut('box',(0,.55,.33),(.07,.3,.14),layer='kl1',R=rot(0,0,.15),k=.01)
    for i in range(26):a=U_(-3.1,3.1);p=(math.sin(a)*.285,U_(.86,.93),.012+math.cos(a)*.262);f.path([p,(p[0]*1.08,p[1]-.06,p[2]*1.08),(p[0]*1.1,p[1]-U_(.12,.19),p[2]*1.1)],[.034,.026,.003],WOOL,FU[i%3],'pelvis',layer='kf%d'%(i%2),k=.014,sz=.7,b1='skirt',ya=.85,yb=.6)
    skull(f,(.17,.86,.29),.62,'pelvis',layer='hs',R=rot(.15,.55,.1),jaw=False);skull(f,(-.2,.87,.265),.58,'pelvis',layer='hs2',R=rot(.1,-.7,-.12),jaw=True)
    # hides on the shins, tied with rope
    for n in'LR':
        K,An=J['sh'+n],J['ft'+n];f.cap(K+A(0,-.1,-.01),An+A(0,.02,0),.108,.085,WOOL,FU[1],'sh'+n,layer='bt'+n,k=.03);[f.path([K+A(math.sin(a)*.1,-.06,math.cos(a)*.1),K+A(math.sin(a)*.125,-.11,math.cos(a)*.125),K+A(math.sin(a)*.115,-.18,math.cos(a)*.115)],[.026,.024,.004],WOOL,FU[i%3],'sh'+n,layer='bu'+n,k=.014,sz=.8) for i,a in enumerate(np.linspace(0,5.8,12))]
        for i in range(4):f.tor(K+(An-K)*(.4+.15*i),.112-.009*i,.0095,LEATHER,0x7a6844,'sh'+n,R=axis(A(.12*(-1)**i,1,.08)),layer='rp'+n,k=.004)
        for i in range(5):s=1 if n=='R' else -1;p=An+A(s*((-.033+.0165*i)*1.6+.012),-.068,.235-.006*i*i);f.ell(p,(.013,.0065,.015),HORN,0x4a4034,'ft'+n,layer='nl'+n,k=.002)
    # old wounds and war paint
    for p in([(-.06,1.36,.2),(.02,1.29,.205),(.1,1.2,.21)],[(.06,1.14,.24),(.0,1.09,.26),(-.07,1.05,.25)]):f.path(p,[.004,.0085,.004],FLESH,0x8a5048,'chest',layer='scar',k=.004,b1='spine',ya=1.24,yb=1.14)
    for i in range(9):f.spot((U_(-.25,.25),U_(.98,1.4),.2),U_(.05,.1),0x5a3c36,.35,.7,.9)
    for s in(-1,1):f.spot(P(s*.032,.004,.085),.036,0x120c0c,.75,.7,.5);f.spot(J['ha'+('L' if s<0 else 'R')]+f.D['haL' if s<0 else 'haR']*.1,.13,0x3a2620,.6,.8,.8)
    dirt(f,8,14,MUD,(.0,.35),(.08,.16),.7)
    # the hammer: a boulder lashed to a young oak; its own bone, child of the right hand
    f.par[20]=11;D=f.D['haR'];H=HM;J['e2']=H;z=A(0,0,1);p=lambda t:H+A(.014*math.sin(t*5),.012*math.sin(t*6+1),t);ts=np.linspace(-.34,.86,13);f.path([p(t) for t in ts],[.034+.012*sm(t/.8)+.003*math.sin(i*2.3) for i,t in enumerate(ts)],HORN,0x4a3626,'e2',layer='haft',k=.02)
    c=p(.86);RS=rot(.2,.1,.3);f.box(c,(.2,.125,.12),BONE,0x55554f,'e2',R=RS,r=.035,layer='stone',k=.03);[f.box(c+RS@A(U_(-.16,.16),U_(-.07,.07),U_(-.07,.07)),(U_(.05,.09),U_(.05,.08),U_(.05,.08)),BONE,(0x5e5e58,0x4a4a46,0x66645a)[i%3],'e2',R=rot(U_(0,3),U_(0,3),U_(0,3)),r=.016,layer='stone',k=.014) for i in range(12)]
    for a in(-.55,.55):
        d=RS@A(a,0,1);d/=np.linalg.norm(d)
        for x in(-.035,0,.035):
            u=RS@A(1,0,0)*x;R2=RS;f.path([c+u+RS@A(math.sin(a)*.0+.03*math.sin(t)*np.sign(a),math.cos(t)*.145,math.sin(t)*.14) for t in np.linspace(0,6.283,13)],[.0115]*13,WOOL,0x6a5a3c,'e2',layer='lash',k=.005)
    [f.cap(p(-.12+.035*i),p(-.105+.035*i),.042,.042,LEATHER,0x2e2018,'e2',layer='grip',k=.006) for i in range(7)];f.spot(c+A(.2,0,0),.09,BLOOD,.8,.4,.8)
    return f
def one(g):
    def h():f=g();oneface(f);return f
    return h
FIG=dict(refugee_man=r_man,refugee_woman=r_woman,refugee_child=r_child,refugee_old_man=r_old,giant=giant)
FIG={k:one(v) for k,v in FIG.items()}
