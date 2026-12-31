# ===== the hired women of the castle: each wears what her way of fighting asks for. The weapons are not on the body: she holds them in the game
from people import *
from people import _tone
import ctypes
# her skin, the steel, the hide and the hair are of the finer clay of the woman by the throne (sculpt.c, KG 2)
LSKIN,HR,STEEL=28,29,BLACK
def fine():lib.king(2,ctypes.c_float(.0009),ctypes.c_float(.0036))
# ---- the body of a warrior woman: long legs with the muscles of one who runs, a narrow waist, strong shoulders, a neck and a belly like living ones, hands closed round a haft.
# hip, waist, thigh, bustk, arm, musc: what makes each of them her own
def amazon(seed,tone,dark,hip=1.,waist=1.,thigh=1.,calf=1.,bustk=1.,arm=1.,sh=1.,musc=1.,head=.885):
    f=Fig(seed);o=O(dict(mat=LSKIN,tone=tone,dark=dark,head=head,leg=1,w=.88,arm=arm,gaunt=0,feet=.86,claws=0,hands=.86));J=f.J;S=LSKIN;T=tone;sw=.1625*sh
    J['pelvis']=A(0,.95,0);J['spine']=A(0,1.08,-.004);J['chest']=A(0,1.235,-.012);J['neck']=A(0,1.468,-.026);J['head']=A(0,1.553,-.006);J['jaw']=A(0,1.60,.03)
    for n,s in(('L',-1),('R',1)):
        a=.46;d=A(s*math.sin(a),-math.cos(a),0);u=A(s*sw,1.412,-.022);J['ua'+n]=u;J['fa'+n]=u+d*.272;d2=nz(d+A(0,0,.05));J['ha'+n]=J['fa'+n]+d2*.24
        for k in('ua','fa','ha'):f.D[k+n]=d
        J['th'+n]=A(s*.088,.915,0);J['sh'+n]=A(s*.103,.5,.012);J['ft'+n]=A(s*.108,.092,-.016)
    e=lambda c,r,b,R=None,k=.05,**q:f.ell(c,r,S,T,b,R=R,k=k,**q);c_=lambda a,b,r1,r2,bn,k=.04,**q:f.cap(a,b,r1,r2,S,T,bn,k=k,**q);m=musc
    # the trunk: the cage of the ribs, the waist, the basin; the line of the belly and the two cords beside the spine
    e((0,1.288,-.018),(.116*sh,.134,.087),'chest',b1='spine',ya=1.21,yb=1.11);c_((0,1.19,-.013),(0,1.06,-.006),.091*waist,.090*waist,'spine',sx=1.06,sz=.77,b1='pelvis',ya=1.10,yb=1.0,k=.06)
    e((0,.940,-.010),(.153*hip,.098,.088),'pelvis',k=.07);c_((-.108*sh,1.402,-.026),(.108*sh,1.402,-.026),.045,.045,'chest',k=.05)
    c_((0,1.41,-.032),(0,1.575,-.004),.048,.0395,'chest',b1='neck',ya=1.44,yb=1.51,k=.030)
    for n,s in(('L',-1),('R',1)):
        c_((s*.025,1.487,-.034),(s*.128*sh,1.425,-.03),.028,.027,'chest',k=.05)
        e((s*.064*hip,.902,-.070),(.077*hip,.084,.077),'pelvis',k=.034,b1='th'+n,ya=.86,yb=.77);e((s*.108*hip,.935,-.022),(.050,.072,.062),'pelvis',k=.05)
        e((s*.066,1.290,.052),(.0585*bustk,.0625*bustk,.056*bustk),'chest',k=.040,R=rot(.1,s*.25,0))
        c_((s*.018,1.428,.028),(s*.128*sh,1.436,.0),.0062,.0068,'chest',k=.018);e((s*.062,1.34,-.085),(.06,.075,.026),'chest',R=rot(-.1,s*-.35,s*.2),k=.05)
        c_((s*.02,1.31,-.098),(s*.024,1.04,-.071),.016,.018,'chest',b1='spine',ya=1.21,yb=1.11,k=.05);c_((s*.022,1.19,.058*waist),(s*.024,1.01,.064*waist),.0135*m,.012*m,'spine',b1='pelvis',ya=1.07,yb=.99,k=.055)
        e((s*.078*waist,1.10,.040),(.022,.075,.020),'spine',R=rot(0,0,s*-.22),k=.03,b1='pelvis',ya=1.04,yb=.99)
        T_,K,F=J['th'+n],J['sh'+n],J['ft'+n];g=thigh;w=dict(b1='sh'+n,ya=.535,yb=.465)
        c_(T_+A(s*.008,-.03,.004),K+A(0,.035,-.004),.0815*g,.0405,'pelvis',b1='th'+n,ya=.91,yb=.81,k=.05);e(T_+A(s*.013,-.14,.018),(.066*g,.165,.060*g),'th'+n,k=.05);e(T_+A(0,-.17,-.028),(.056*g,.15,.05*g),'th'+n,k=.05);e(K+A(s*-.016,.082,.014),(.021,.042,.021),'th'+n,k=.035)
        e(T_+A(s*.045*g,-.20,.018),(.030,.135,.040*m),'th'+n,k=.022);e(K+A(s*.022,.112,.018),(.019,.058,.020*m),'th'+n,k=.022);e(K+A(s*-.024,.096,.015),(.0185,.042,.020*m),'th'+n,k=.020);e(T_+A(s*.026,-.215,-.045),(.025,.150,.026),'th'+n,k=.036);e(T_+A(s*-.020,-.220,-.042),(.024,.150,.026),'th'+n,k=.036)
        c_(K+A(0,.02,-.004),F,.0385,.0262,'th'+n,k=.035,**w);e(K+A(0,.006,.026),(.0205,.0245,.0155),'th'+n,k=.020,**w);c_(K+A(0,-.022,.026),K+A(0,-.052,.024),.0085,.0095,'th'+n,k=.018,**w)
        f.cut('ell',K+A(0,.002,-.056),(.0155,.036,.0190),layer='body',k=.034)
        for q,x in((1,.0225),(-1,-.0215)):c_(K+A(s*x*1.05,.095,-.034),K+A(s*x,-.018,-.0275),.0085,.0058,'th'+n,k=.016,**w)
        e(K+A(s*-.0215,-.124,-.0320*calf),(.0300*calf,.084,.0345*calf),'sh'+n,k=.020,R=rot(.05,0,s*.05));e(K+A(s*.0235,-.108,-.0290*calf),(.0285*calf,.078,.0315*calf),'sh'+n,k=.020,R=rot(.05,0,s*-.05));e(K+A(0,-.19,-.020),(.031,.085,.028),'sh'+n,k=.035);c_(K+A(0,-.23,-.040),F+A(0,.03,-.028),.0125,.0085,'sh'+n,k=.03);c_(K+A(s*-.004,-.07,.024),K+A(s*-.002,-.27,.012),.0125,.0105,'sh'+n,k=.03)
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);d2=nz(H-E);a=arm
        e(U+d*.03+A(s*.004,.004,0),(.044*a,.066,.047*a),'ua'+n,R=axis(d),k=.04);c_(U,E,.038*a,.0315*a**.5,'ua'+n,k=.035);e(U+d*.135+A(0,0,.013*m),(.029*a,.07,.029*a),'ua'+n,R=axis(d),k=.03);e(U+d*.12+A(0,0,-.015*m),(.028*a,.08,.027*a),'ua'+n,R=axis(d),k=.03)
        c_(E,H,.0325*a,.0215,'ua'+n,b1='fa'+n,ya=E[1]+.025,yb=E[1]-.025,k=.03);e(E+d2*.07+A(s*.006,0,.002),(.031*a,.075,.033*a),'fa'+n,R=axis(d2),k=.03);e(E+A(0,0,-.022),(.014,.018,.012),'ua'+n,b1='fa'+n,ya=E[1]+.02,yb=E[1]-.02,k=.025)
        for q_,r_ in((K+A(0,.006,.048),.030),(E+A(0,0,-.036),.024),(U+A(s*.02,.02,.02),.045)):f.spot(q_,r_,0xb4603f,.14,.5,.5)
        gripped(f,o,n,s);foot(f,o,n,s)
    f.cut('cap',(0,1.21,.085),(0,1.06,.0855),.0035,.003,layer='body',k=.03);f.cut('cap',(0,1.39,-.13),(0,1.03,-.112),.009,.012,layer='body',k=.035);f.cut('ell',(0,1.038,.0765),(.0055,.0085,.012),layer='body',k=.008);f.spot((0,1.038,.071),.012,dark,.5,.6,.2)
    return f,o
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def gripped(f,o,n,s):
    "a hand closed round a haft that lies across the palm: the back of it broad and flat, four fingers bent twice, the thumb laid over them"
    H=f.J['ha'+n];D=nz(f.J['ha'+n]-f.J['fa'+n]);S=o.mat;T=o.tone;fr=nz(A(0,0,1)-D*D[2]);inn=nz(A(-s*math.cos(.46),-math.sin(.46),0));b='ha'+n;z=mixcol(T,o.dark,.5);g=.92
    f.cap(H-D*.01,H+D*.03,.0195,.024*g,S,T,b,k=.02,sx=.8,sz=1.15);f.ell(H+D*.050*g-inn*.004,(.0145,.043*g,.0385*g),S,T,b,R=axis(D),k=.014)
    for i in range(4):
        z0=(.0285-.0192*i)*g;L=(.0375,.042,.039,.032)[i]*g;q0=H+D*(.081-.0035*abs(i-1.2))*g+fr*z0;d1=nz(D*.45+inn*.9);q1=q0+d1*L*.78;d2=nz(-D*.80+inn*.42);q2=q1+d2*L*.62;d3=nz(-D*.75-inn*.68);q3=q2+d3*L*.44
        f.ell(q0,(.0104,.0104,.0104),S,T,b,k=.007);f.cap(q0,q1,.0099,.0092,S,T,b,k=.005);f.cap(q1,q2,.0092,.0083,S,z,b,k=.004);f.cap(q2,q3,.0083,.0070,S,z,b,k=.004)
        f.spot(q0-inn*.008,.0085,0xb4603f,.25,.5,.4)
    p0=H+D*.022*g+fr*.026*g+inn*.004;p1=H+D*.052*g+fr*.041*g+inn*.020;p2=H+D*.068*g+fr*.026*g+inn*.040;p3=H+D*.069*g+fr*.006*g+inn*.046
    f.cap(p0,p1,.0150,.0118,S,T,b,k=.012);f.cap(p1,p2,.0112,.0098,S,T,b,k=.006);f.cap(p2,p3,.0096,.0078,S,z,b,k=.005)
def mixcol(a,b,t):f=lambda i:int(((a>>i)&255)*(1-t)+((b>>i)&255)*t);return f(16)<<16|f(8)<<8|f(0)
def lames(f,n,col=0x8a9098,rows=3,edge=GOLD,ecol=0xb08a44,r=.0555,up=.016):
    "the plates of a shoulder: a cap over the joint and lames that follow each other down the arm"
    q=-1 if n=='L' else 1;D=f.D['ua'+n];out=nz(A(q*-D[1],q*D[0],0));U=f.J['ua'+n]+D*-.004;R=np.stack([np.cross(-D,out),-D,out],1)
    f.dome(U+out*.004-D*up*.4,(r+.004,r*1.02,r+.008),.004,STEEL,col,'ua'+n,R=np.stack([np.cross(nz(out-D*.55),A(0,0,1)),nz(out-D*.55),A(0,0,1)],1),layer='pd0',t=.006,k=.003)
    for i in range(rows):
        c=U+D*(.020+.027*i)+out*(.001*i);f.plate(c,R,.0185,r+.0035+.0018*i,r+.0055+.0018*i,STEEL,col,'ua'+n,ang=2.9-.12*i,t=.0032,sz=1.06,flare=.004,bead=.0032,layer='pd'+str(1+i%2),k=.002)
        for a in(-1.15,0,1.15):p=c+R@A(math.sin(a)*(r+.0085+.0018*i),-.006,math.cos(a)*(r+.0085+.0018*i)*1.06);f.ell(p,(.0040,.0040,.0040),edge,ecol,'ua'+n,layer='pstud',k=0)
        pts=[c+R@A(math.sin(a)*(r+.0085+.0018*i),-.0185,math.cos(a)*(r+.0085+.0018*i)*1.06) for a in np.linspace(-1.42+.06*i,1.42-.06*i,13)];f.path(pts,[.0026]*13,edge,ecol,'ua'+n,layer='pdr',k=.001)
def surf(f,pts,dr):return f.snap(pts,dr)
def scales(f,y0,y1,col,ph=.0235,pw=.0245):
    "rows of scales laid on the bodice, each row over the one below; they stop at its upper edge"
    n=int((y1-y0)/ph);R_=np.random.RandomState(9);pts=[];dr=[];inf=[]
    for j in range(n):
        y=y0+j*ph;m=int(6.2832*.108/pw)
        for i in range(m):
            a=(i+(j%2)*.5)/m*6.2832;d=A(math.sin(a),0,math.cos(a));lim=1.318+.052*max(0,1-((abs(math.atan2(math.sin(a),math.cos(a)))-.52)/.62)**2) if math.cos(a)>-.1 else 1.335
            if y>lim-.012 or y>1.27 and abs(math.sin(a))>.93:continue
            pts.append(A(0,y,-.008)+d*.30);dr.append(-d);inf.append((d,y))
    q=f.snap(np.array(pts),np.array(dr))
    for p,(d,y) in zip(q,inf):
        if p[0]>1e8:continue
        c=_tone(col,R_.uniform(-.16,.14));z_=nz(d+A(0,-.22,0));x_=nz(np.cross(A(0,1,0),z_));f.ell(np.asarray(p,float)+d*.0012,(pw*.50,ph*.80,.0040),STEEL,c,'spine',R=np.stack([x_,np.cross(z_,x_),z_],1),layer='sc'+str(int((y-y0)/ph+.5)%2),k=.0012,b1='chest',ya=1.17,yb=1.24)
def furpad(f,n,col,rows=4):
    "a thick pelt over the shoulder: locks that hang down the arm"
    q=-1 if n=='L' else 1;U=f.J['ua'+n];D=f.D['ua'+n];out=nz(A(q*-D[1],q*D[0],0));R_=np.random.RandomState(col%977+(n=='R'))
    f.ell(U+out*.012-D*.006,(.060,.058,.066),HAIR,_tone(col,-.25),'ua'+n,R=axis(D),layer='fur0',k=.02)
    for i in range(rows):
        m=11+i
        for k in range(m):
            a=(k+.5*(i%2))/m*4.1-2.05+R_.uniform(-.08,.08);s_=out*math.cos(a)+A(0,0,1)*math.sin(a);p=U+D*(-.050+.030*i)+s_*(.046+.010*min(i,2));d=nz(D*.92+s_*.42+A(0,-.35,0)+R_.uniform(-.12,.12,3));L=R_.uniform(.044,.060)
            f.path([p,p+d*L*.55+s_*.004,p+d*L],[.0135,.0115,.0022],HAIR,_tone(col,R_.uniform(-.22,.2)),'ua'+n,layer='fur'+str(1+(i+k)%2),k=.007)
def shorts(f,col,y=.812,mat=LEATHER,edge=None,d=.0065):
    "short shorts that sit close on the hips, the hem rolled over, higher on the outside"
    wear(f,['pelvis','thL','thR'],d,mat,col,'shorts',k=.03);f.cut('box',(0,1.2,0),(.4,.21,.3),layer='shorts',k=.004)
    for q in(-1,1):f.cut('box',(q*.2,y-.30+.012,0),(.2,.30,.3),R=rot(0,0,q*.16),layer='shorts',k=.004)
    J=f.J
    for n in'LR':
        q=-1 if n=='L' else 1;T_=J['th'+n];ring(f,(T_[0]+q*.012,y+.012,.002),.083,.084,.0062,mat,edge or _tone(col,-.25),'th'+n,layer='shem',n=22,k=.004)
    f.cap((0,.975,.104),(0,.87,.088),.0022,.0022,mat,_tone(col,-.45),'pelvis',layer='sseam',k=.003)
def ring(f,c,rx,rz,r,mat,col,bone,n=14,layer='belt',ry=0,tilt=0,k=.006,R0=None,**o):
    c=np.asarray(c,float);R=rot(tilt,ry,0) if R0 is None else R0@rot(tilt,ry,0);P=[c+R@A(math.sin(i/n*6.2832)*rx,0,math.cos(i/n*6.2832)*rz) for i in range(n+1)];f.path(P,[r]*(n+1),mat,col,bone,layer=layer,k=k,**o)
def bracer(f,n,col,mat=LEATHER,studs=0xa8a8a8):
    "a leather bracer on the forearm, laced, with a row of studs"
    d=f.D.get('fa'+n,f.D['ua'+n]);J=f.J;d_=J['ha'+n]-J['fa'+n];f.cap(J['fa'+n]+d_*.16,J['fa'+n]+d_*.93,.0415,.0300,mat,col,'fa'+n,layer='br'+n,k=.01,sz=1.06)
    for t,r_ in((.17,.0425),(.92,.0315)):ring(f,J['fa'+n]+d_*t,r_,r_*1.06,.0050,LEATHER,_tone(col,-.35),'fa'+n,layer='lace'+n,n=16,ry=0,R0=axis(d_))
    for i in range(3):t=.33+i*.18;r_=.0425-.0130*(t-.17)/.75;ring(f,J['fa'+n]+d_*t,r_,r_*1.06,.0034,LEATHER,0x2a1a10,'fa'+n,layer='lace'+n,n=16,R0=axis(d_))
    if studs:
        q=-1 if n=='L' else 1;o_=nz(A(q*-d[1],q*d[0],0))
        for i in range(4):t=.27+i*.18;f.ell(J['fa'+n]+d_*t+o_*(.0425-.0130*(t-.17)/.75+.001),(.0055,.0055,.0055),STEEL,studs,'fa'+n,layer='stud'+n,k=0)
def greave(f,n,col,mat=STEEL):
    "a plate over the shin, from the knee to the boot"
    J=f.J;d=f.D.get('sh'+n,A(0,-1,0));c=J['sh'+n]+d*.12+A(0,0,.035);f.ell(c,(.052,.13,.032),mat,col,'sh'+n,R=axis(d),layer='grv'+n,k=.01);f.ell(J['sh'+n]+A(0,.02,.055),(.04,.04,.024),mat,col,'sh'+n,layer='knee'+n,k=.006)
def wraps(f,n,col,y0=.16,y1=.42):
    "cloth bound round the shin, turn over turn"
    J=f.J
    for i in range(7):y=y0+(y1-y0)*i/6;ring(f,(J['sh'+n][0],y,J['sh'+n][2]+.005),.055-.012*(y<.25),.058-.012*(y<.25),.008,LCLOTH,col,'sh'+n,layer='wrap'+n+str(i%2),n=14,tilt=.12*(-1)**i)
def strips(f,col,n=11,y0=1.0,y1=.66,r0=.17,r1=.2,mat=LEATHER,stud=None,front=1,back=1):
    "a skirt of leather strips hanging from the belt"
    for i in range(n):
        a=i/n*6.2832+.15;fr=math.cos(a)>0
        if fr and not front or not fr and not back:continue
        x0,z0=math.sin(a)*r0,math.cos(a)*r0*.82;x1,z1=math.sin(a)*r1,math.cos(a)*r1*.84
        f.path([(x0,y0,z0),(x1,(y0+y1)/2,z1),(x1*1.04,y1,z1*1.04)],[.018,.02,.02],mat,col,'pelvis',layer='strip'+str(i%2),k=.004,sx=1.7,sz=.35,b1='skirt',ya=y0-.05,yb=y1)
        if stud:f.ell((x1*1.02,y1+.04,z1*1.05),(.007,.007,.005),STEEL,stud,'pelvis',layer='sstud',b1='skirt',ya=y0-.05,yb=y1,k=0)
def warpaint(f,o,P,col=0x2a3a7a):
    "two stripes of woad over the eyes and down the cheek"
    for s in(-1,1):f.spot(P(s*.032,.006,.088),.02*o.head,col,.9,.9,.3);f.spot(P(s*.05,-.028,.074),.017*o.head,col,.85,.9,.3);f.spot(P(s*.04,-.05,.07),.013*o.head,col,.8,.9,.3)
def helm(f,o,P,r,col=0x9aa0a8,crest=None,horns=None,nasal=1,cheek=0):
    "a round helmet with a nasal; a crest of red horsehair or a pair of horns"
    f.dome(P(0,.046,-.016),r(.1,.098,.112),-.004,STEEL,col,'head',layer='helm',t=.014);ring(f,P(0,.046,-.014),.1*o.head,.113*o.head,.008,STEEL,0x6a6e76,'head',layer='rim',n=20)
    f.path([P(0,.15,.07),P(0,.16,-.02),P(0,.13,-.1)],[.009,.01,.009],STEEL,0x6a6e76,'head',layer='ridge',k=.004)
    if nasal:f.box(P(0,.022,.109),(.008,.028,.004),STEEL,col,'head',layer='nasal',r=.003,k=.002)
    if cheek:
        for s in(-1,1):f.box(P(s*.088,-.01,.035),(.006,.045,.032),STEEL,col,'head',R=rot(0,s*.25,0),layer='cheek',r=.006,k=.003)
    if crest:
        for i in range(9):t=i/8;f.path([P(0,.17-.02*t*t,.08-.2*t),P(0,.21-.03*t,.06-.24*t),P(0,.17-.12*t,.0-.3*t)],[.012,.01,.003],HAIR,crest,'head',layer='crest'+str(i%2),k=.006)
    if horns:
        for s in(-1,1):f.path([P(s*.085,.07,-.01),P(s*.13,.11,.0),P(s*.15,.18,.03),P(s*.13,.24,.06)],[.017,.013,.008,.002],HORN,horns,'head',layer='horn',k=.005)
def cuirass(f,col,mat=LEATHER,y1=1.5):
    "a hard leather corselet over the shirt, shaped to the body, with a laced seam in front"
    wear(f,['spine','chest'],.018,mat,col,'cuir',k=.03);f.cut('ell',(0,1.58,.06),(.09,.1,.09),layer='cuir',k=.008);f.cut('box',(0,1.66,0),(.4,.12,.3),layer='cuir',k=.01)
    for i in range(6):y=1.08+i*.06;f.cap((-.02,y,.15),(.02,y+.03,.15),.003,.003,LEATHER,0x1a120a,'spine' if y<1.2 else 'chest',layer='lace',k=.002)
def pauldron(f,n,col,mat=LEATHER,rows=3):
    "plates over the shoulder, one over the other"
    J=f.J;s=-1 if n=='L' else 1;c=J['ua'+n]+A(0,.035,0)
    for i in range(rows):f.ell(c+A(s*.012*i,-.035*i,0),(.075-.006*i,.03,.07-.005*i),mat,col,'ua'+n,R=rot(0,0,s*(.35+.12*i)),layer='pd'+n+str(i),k=.006)

# ---- parts that move on their own: the hair swings from the back of the head, the cloth before and behind from the belt, the pelt or the crest
# bounces. Each goes onto a bone of its own (e0..e3); the game moves those bones with springs
def parts(f,hair=(),front=(),back=(),split=(),bounce=(),bpar='chest',bj=None):
    L={f.lay(n):n for n in set(hair)|set(front)|set(back)|set(split)|set(bounce)};E={k:BI[k] for k in('e0','e1','e2','e3')}
    for q in f.P:
        n=L.get(int(q['layer']))
        if n is None or q['op']:continue
        M=q['M'].reshape(3,4);c=-M[:,:3].T@M[:,3]
        e='e0' if n in hair else 'e1' if n in front else 'e2' if n in back else ('e1' if c[2]>0 else 'e2') if n in split else 'e3'
        q['b0']=E[e];q['b1']=-1
    f.J['e0']=f.J['head']+A(0,.06,-.075);f.J['e1']=A(0,.97,.14);f.J['e2']=A(0,.97,-.13);f.J['e3']=bj if bj is not None else f.J['chest']+A(0,.2,-.02)
    f.par[BI['e0']]=BI['head'];f.par[BI['e1']]=BI['pelvis'];f.par[BI['e2']]=BI['pelvis'];f.par[BI['e3']]=BI[bpar]
# ---- the three faces, each out of a living head (heads.py): lids: how far the upper lids come down; long, jaw, width, tilt: the measures of the face; move and grow: a place, how far
# round it, and where it goes or how it grows; the colours; top: up to where the picture of the face lies (the helmet is above)
FACES=dict(
 # Sigrun: a calm northern face, a little longer, a straight nose, a firm jaw, high cheekbones, freckles, a level look
 m_axe=dict(human=dict(skin=0x9a765d,gain=.86,band=.046,lids=.04,part=-.30,smile=.18,long=.0045,jaw=1.035,width=1.0,tilt=.0004,iris=0x64805a,core=0x9a8a4a,brow=0x7a4424,browk=.95,lips=0xa05a4e,lipk=.85,liner=.75,wing=.25,freckle=150,seed=5,top=.060,white=0xddd6d0,
  move=[((.082,-.010,-.008),(.012,.035,.030),(-.0065,0,0)),((.060,-.047,.012),(.013,.017,.024),(.0030,0,.0010)),((0,-.004,.086),(.012,.020,.03),(0,0,.0012)),((0,-.031,.104),(.012,.010,.02),(0,-.0026,.0004)),((.050,-.016,.040),(.016,.014,.03),(.0014,.0008,.0016)),((.040,-.046,.050),(.016,.016,.03),(-.0020,0,-.0026)),((.030,.021,.076),(.02,.007,.03),(0,-.0012,.0008))],
  grow=[((0,-.062,.084),(.026,.014,.03),(1.02,.90,.97)),((0,-.032,.098),(.014,.012,.02),(1.06,1,1))])),
 # Hild: softer and rounder, a short nose that turns up, full lips with a small smile, wide blue eyes, fair and rosy
 m_shield=dict(human=dict(skin=0x9a7a67,gain=.86,lids=.0,side=.052,softx=.005,part=-.30,smile=.40,long=-.0050,jaw=.985,width=1.045,tilt=.0010,iris=0x68849e,core=0x8a9aa8,brow=0x9a7850,browk=.85,lips=0xb0645e,lipk=.85,liner=.62,wing=.15,freckle=26,seed=8,top=.036,soft_=.004,white=0xe2dcd8,
  move=[((.082,-.010,-.008),(.012,.035,.030),(-.0065,0,0)),((.060,-.047,.012),(.013,.017,.024),(.0030,0,.0010)),((0,-.031,.104),(.012,.010,.02),(0,.0032,-.0022)),((0,-.004,.086),(.012,.018,.03),(0,0,-.0012)),((.038,-.036,.055),(.018,.016,.03),(.0030,.0006,.0036)),((0,-.094,.07),(.020,.012,.03),(0,.0012,-.0010)),((.030,.022,.076),(.022,.008,.03),(0,.0012,-.0006))],
  grow=[((0,-.062,.084),(.026,.014,.03),(.94,1.0,1.02)),((0,-.032,.098),(.016,.012,.02),(.94,.95,.95)),((.0312,.0035,.085),(.020,.012,.03),(1.05,1.10,1))])),
 # Randi: dark and sharp, high broad cheekbones, eyes that rise outwards under kohl, a broader nose with a bend, a wide full mouth
 m_spear=dict(human=dict(skin=0x7a5136,gain=.82,lids=.06,nasal=(-.019,-.0165),part=-.30,smile=.22,long=.0005,jaw=1.02,width=1.045,tilt=.0030,iris=0x7a5426,core=0xa87a34,brow=0x2c1a12,browk=1.1,lips=0x8a463c,lipk=.85,liner=1.25,wing=1.0,seed=11,top=.036,soft_=.004,white=0xd6ccc0,
  move=[((.082,-.010,-.008),(.012,.035,.030),(-.0065,0,0)),((.060,-.047,.012),(.013,.017,.024),(.0030,0,.0010)),((0,.002,.088),(.009,.010,.03),(0,0,.0030)),((.052,-.014,.040),(.017,.014,.03),(.0040,.0014,.0036)),((.042,-.048,.048),(.016,.018,.03),(-.0020,0,-.0026)),((0,-.094,.07),(.018,.012,.03),(0,0,.0012)),((.034,.021,.074),(.018,.007,.03),(0,.0010,.0008))],
  grow=[((0,-.062,.084),(.030,.015,.03),(1.12,.98,1.02)),((0,-.034,.096),(.017,.010,.02),(1.24,1,1))])))
def skullcap(f,P,r,hair,low=-.03):
    "the dark ground under the ribbons of hair: close to the skull, off the face"
    f.ell(P(0,.040,-.010),r(.0790,.0900,.0995),HR,_tone(hair,-.35),'head',layer='hair',k=.01);f.cut('ell',P(0,-.034,.112),r(.078,.100,.080),layer='hair',k=.010);f.cut('box',P(0,low-.2,0),(.3,.2*.9,.3),layer='hair',k=.012)
    f.path([P(0,-.01,-.076),P(0,-.075,-.064)],[.046,.030],HR,_tone(hair,-.45),'head',layer='hair',k=.02,sx=1.15,sz=.5)
# ---- Sigrun with the axe: she meets them face to face. Tall and strong, long legs; a fitted coat of hard leather laced in front and crossed
# with straps, plates over both shoulders, tight leggings and boots up the thigh with straps round them, plates on the knees; long red hair
# loose down her back; the great axe and the round shield are held in the game
def m_axe():
    f,o=amazon(71,0xc49878,0x9c6e58,hip=1.0,waist=.78,thigh=1.02,arm=.98,sh=1.0,musc=1.1,bustk=1.02);J=f.J;S,T=o.mat,o.tone
    shorts(f,0x3a2519,y=.815)
    # the corselet: hard leather shaped to the body from the waist to the breast, its upper edge cut like a heart, a plate of riveted leather down the belly, three belts with buckles over it
    col=0x5e3420
    wear(f,['spine','chest'],.0085,LEATHER,col,'coat',k=.022);f.cut('ell',(0,1.475,.10),(.062,.072,.09),layer='coat',k=.012);f.cut('box',(0,1.60,0),(.4,.170,.3),layer='coat',k=.012)
    for q in(-1,1):f.cut('ell',(q*.195,1.41,-.02),(.062,.085,.12),layer='coat',k=.012)
    f.cut('box',(0,.90,0),(.4,.085,.3),layer='coat',k=.006)
    f.path([(-.128,1.375,.03),(-.098,1.408,.078),(-.052,1.392,.112),(0,1.360,.100),(.052,1.392,.112),(.098,1.408,.078),(.128,1.375,.03)],[.0062]*7,LEATHER,0x2a1810,'chest',layer='edge',k=.004)
    f.plate((0,1.115,.0),rot(),.115,.112,.108,LEATHER,0x43261a,'spine',ang=1.15,t=.0045,sz=.86,layer='belly',k=.004,b1='chest',ya=1.17,yb=1.24)
    for i,y in enumerate((1.205,1.135,1.065)):
        ring(f,(0,y,-.006),(.1130,.1030,.1080)[i],(.0950,.0900,.0900)[i],.0070,LEATHER,0x2a1810,'spine' if y<1.2 else 'chest',layer='sbelt',n=26,k=.003);f.box((0,y,(.098,.092,.090)[i]),(.0135,.0125,.0042),GOLD,0xb08a44,'spine' if y<1.2 else 'chest',layer='buckle',r=.003,k=0);f.box((0,y,(.1015,.0955,.0935)[i]),(.0075,.0068,.003),LEATHER,0x2a1810,'spine',layer='sbelt',r=.002,k=0)
    for x in(-.055,.055):
        for y in(1.10,1.17,1.235):f.ell((x,y,.090),(.0052,.0052,.0045),STEEL,0xa8aeb8,'spine',layer='studs',k=0)
    for q in(-1,1):f.path([(q*.084,1.385,.098),(q*.092,1.440,.040),(q*.088,1.452,-.030),(q*.078,1.400,-.100)],[.0085]*4,LEATHER,0x43261a,'chest',layer='strap',k=.004)
    # plates of steel over both shoulders, three each, one under the other, with a bead of brass along the edge
    for n in'LR':lames(f,n,0x8a9098,rows=3)
    # a broad belt with a clasp, a second one hanging aslant, plates of leather on the hips, a tail of fur behind, a knife and a pouch
    ring(f,(0,.992,-.004),.152,.118,.0165,LEATHER,0x43261a,'pelvis',layer='belt',n=26,k=.003);f.tor((0,.992,.124),.021,.0055,GOLD,0xb08a44,'pelvis',R=rot(1.57,0,0),layer='boss',k=.002);f.ell((0,.992,.124),(.0135,.0135,.009),GOLD,0xc09a50,'pelvis',layer='boss',k=0)
    ring(f,(0,.957,-.006),.164,.118,.0085,LEATHER,0x2a1810,'pelvis',layer='belt2',n=26,tilt=0,k=.003)
    for q in(-1,1):
        for a,l in((.95,.125),(1.60,.140),(2.25,.125)):
            x,z=math.sin(a)*q,math.cos(a);f.path([(x*.158,.975,z*.118-.004),(x*.176,.975-l*.55,z*.136-.004),(x*.184,.975-l,z*.143-.004)],[.036,.039,.030],LEATHER,0x5e3420 if a!=1.6 else 0x4a2a1a,'pelvis',layer='tasset' if a!=1.6 else 'tasset2',k=.004,sx=1.,sz=.17,b1='skirt',ya=.95,yb=.83)
            for y in(.94,.88):f.ell((x*(.170+.10*(.96-y)),y,z*(.129+.10*(.96-y))),(.0050,.0050,.0050),STEEL,0xa8aeb8,'pelvis',layer='tstud',b1='skirt',ya=.95,yb=.83,k=0)
    R_=np.random.RandomState(71)
    for i in range(16):
        x=(i%8-3.5)*.016;y=.955-.055*(i//8);f.path([(x,y,-.116-.012*(i//8)),(x*1.25,y-.06,-.140-.008*(i//8)),(x*1.2,y-.115,-.138)],[.016,.014,.004],HAIR,_tone(0x6a4028,R_.uniform(-.2,.2)),'pelvis',layer='tail'+str(i%2),k=.008,b1='skirt',ya=.93,yb=.80)
    knife(f,.150)
    for n in'LR':
        bracer(f,n,0x5e3420,studs=0);H=J['fa'+n];d=f.D['fa'+n];q=-1 if n=='L' else 1;out=A(q*math.cos(.46),math.sin(.46),0);f.ell(H+d*.135+out*.022+A(0,0,.004),(.016,.078,.034),STEEL,0x8a9098,'fa'+n,R=axis(d),layer='vamb',k=.004)
        ring(f,J['ua'+n]+f.D['ua'+n]*.185,.0415,.0435,.0068,LEATHER,0x43261a,'ua'+n,layer='arm',n=18,R0=axis(f.D['ua'+n]))
    # high boots up the thigh, laced and strapped; a cop of steel on each knee, a plate down the shin
    for n in'LR':
        q=-1 if n=='L' else 1;sh=J['sh'+n]
        wear(f,['sh'+n,'ft'+n],.0095,LEATHER,0x4c2c1c,'boot',k=.03);wear(f,['th'+n],.0085,LEATHER,0x4c2c1c,'boot',k=.03);f.cap(sh+A(0,-.16,-.018),J['ft'+n]+A(0,-.03,-.012),.043,.037,LEATHER,0x4c2c1c,'sh'+n,layer='boot',k=.03,b1='ft'+n,ya=.13,yb=.07)
        f.cap(sh+A(-q*.004,.150,.004),sh+A(0,-.03,-.004),.0685,.0520,LEATHER,0x4c2c1c,'th'+n,layer='boot',k=.03,b1='sh'+n,ya=.535,yb=.465,sz=1.04);f.cut('box',(sh[0],.90,sh[2]),(.15,.255,.2),layer='boot',k=.006)
        ring(f,(sh[0]*.99,.648,sh[2]-.004),.0665,.0690,.0082,LEATHER,0x2a1810,'th'+n,layer='bstrap',n=22,k=.004)
        for y,r in((.150,.040),(.225,.047),(.300,.054),(.375,.058),(.590,.0585)):ring(f,(sh[0],y,sh[2]-.010+.006*(y<.2)),r,r*1.10,.0060,LEATHER,0x2a1810,'sh'+n if y<.52 else 'th'+n,layer='bstrap',n=20,k=.003);f.box((sh[0]+q*(r+.003),y,sh[2]+.004),(.004,.0095,.0095),GOLD,0xb08a44,'sh'+n if y<.52 else 'th'+n,layer='buckle',r=.002,k=0)
        f.ell(sh+A(0,.016,.049),(.045,.055,.027),STEEL,0x8a9098,'sh'+n,layer='knee',k=.006);f.ell(sh+A(0,.016,.071),(.016,.022,.010),STEEL,0xa8aeb8,'sh'+n,layer='knee',k=.006)
        f.ell(sh+A(0,-.155,.037),(.032,.108,.019),STEEL,0x8a9098,'sh'+n,R=rot(.07,0,0),layer='shinp',k=.006)
        ring(f,J['th'+n]+A(q*.012,-.175,.002),.0715,.0745,.0052,LEATHER,0x43261a,'th'+n,layer='garter',n=20,k=.003);f.box(J['th'+n]+A(q*.030,-.175,.072),(.009,.0085,.0035),GOLD,0xb08a44,'th'+n,R=rot(0,q*.35,0),layer='buckle',r=.002,k=0)
        ft=J['ft'+n];f.box(ft+A(q*.006,-.083,.035),(.037,.008,.098),LEATHER,0x1e140c,'ft'+n,layer='sole',r=.012,k=.006);f.ell(ft+A(q*.004,-.05,.08),(.038,.032,.058),LEATHER,0x4c2c1c,'ft'+n,layer='boot',k=.02);f.cap(ft+A(q*.004,-.050,.030),ft+A(q*.007,-.058,.122),.040,.0365,LEATHER,0x4c2c1c,'ft'+n,layer='boot',k=.018,sz=1.)
    # the sling of the shield on her back
    f.path([(-.105,1.445,-.070),(.0,1.29,-.122),(.095,1.11,-.092),(.140,1.0,-.02)],[.0095]*4,LEATHER,0x2a1810,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    ring(f,(0,1.29,-.130),.022,.018,.005,STEEL,0x8a8e96,'chest',layer='loop',n=12)
    # the face: strong and calm, green eyes, freckles; a band of gold round the brow; the red hair itself is laid in ribbons by the game (src/merchair.js)
    hair=0x7a2f14
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_axe']))
    import heads;g_=o.head*1.05;c_=J['head']+A(0,.08,.012);bd=[c_+p*g_ for p in heads.band(FACES['m_axe']['human'],.046,.10)];f.path(bd,[.0030]*len(bd),GOLD,0xc09a50,'head',layer='diadem',k=.002);f.ell(bd[0]+A(0,-.001,.0022),(.0052,.0068,.0040),STEEL,0x2f7a4a,'head',layer='gem',k=0)
    skullcap(f,P,r,hair)
    parts(f,split=('tasset','tasset2','tstud','tail0','tail1'))
    return f
# ---- Hild with sword and shield: she holds the gate. Strong arms and thighs; a quilted bodice with a collar at the throat, a plate trimmed
# with fur on the right shoulder and a band on the left arm; a broad belt with a round boss, fur under it, a skirt of riveted strips over
# pleated cloth; the shins bound thick to the knee, soft boots; a closed helmet with a crest and cheek pieces, long straight hair to the waist
def m_shield():
    f,o=amazon(72,0xd3aa90,0xa87a66,hip=1.0,waist=.76,thigh=1.0,arm=.90,sh=.95,musc=.95,bustk=1.04);J=f.J;S,T=o.mat,o.tone
    shorts(f,0x2c1f17,y=.832,d=.0022)
    # the bodice of scales: strapless, its upper edge like a heart, bound with leather; two straps draw it in
    col=0x8c7a58
    wear(f,['spine','chest'],.0065,LEATHER,0x4a3826,'coat',k=.022);f.cut('ell',(0,1.462,.10),(.058,.070,.09),layer='coat',k=.012);f.cut('box',(0,1.60,0),(.4,.205,.3),layer='coat',k=.012)
    for q in(-1,1):f.cut('ell',(q*.195,1.40,-.02),(.062,.085,.12),layer='coat',k=.012)
    f.cut('box',(0,.90,0),(.4,.085,.3),layer='coat',k=.006)
    scales(f,1.012,1.372,col)
    f.path([(-.126,1.352,.028),(-.096,1.388,.080),(-.052,1.372,.112),(0,1.343,.100),(.052,1.372,.112),(.096,1.388,.080),(.126,1.352,.028)],[.0066]*7,LEATHER,0x4a2f1e,'chest',layer='edge',k=.004)
    f.path([(.126,1.352,.028),(.128,1.348,-.03),(.092,1.362,-.092),(0,1.372,-.112),(-.092,1.362,-.092),(-.128,1.348,-.03),(-.126,1.352,.028)],[.0058]*7,LEATHER,0x4a2f1e,'chest',layer='edge',k=.004)
    for q in(-1,1):f.path([(q*.090,1.375,.092),(q*.094,1.432,.040),(q*.088,1.448,-.030),(q*.076,1.372,-.102)],[.0062]*4,LEATHER,0x4a2f1e,'chest',layer='strap',k=.003)
    # a choker with a pendant
    ring(f,(0,1.515,-.016),.0455,.0455,.0052,LEATHER,0x3a2418,'neck',layer='collar',n=20,k=.003);f.ell((0,1.505,.033),(.0085,.0105,.0045),GOLD,0xc09a50,'neck',layer='pend',k=0)
    # the right shoulder: two lames of steel over a thick pelt; the left arm: a broad band
    furpad(f,'R',0x7d684e);lames(f,'R',0x969ca4,rows=2,r=.0585,up=.020)
    for t,r_ in((.120,.0455),(.150,.0445)):ring(f,J['uaL']+f.D['uaL']*t,r_,r_*1.06,.0056,LEATHER,0x5b3822,'uaL',layer='arm',n=18,R0=axis(f.D['uaL']))
    ring(f,J['uaL']+f.D['uaL']*.135,.0465,.0490,.0050,GOLD,0xc09a50,'uaL',layer='armg',n=18,R0=axis(f.D['uaL']),k=.002)
    for n in'LR':bracer(f,n,0x6a4529,studs=0xa89878)
    # the belt: broad, with a round boss of brass and rivets; the skirt: strips of thick leather with rivets and pointed ends, a second row looking out between them
    ring(f,(0,1.000,-.004),.143,.108,.0185,LEATHER,0x5b3822,'pelvis',layer='belt',n=28,k=.003)
    for y in(1.018,.982):ring(f,(0,y,-.004),.153,.118,.0040,LEATHER,0x33231a,'pelvis',layer='belt2',n=28,k=.002)
    f.ell((0,1.0,.118),(.036,.036,.011),GOLD,0xb08a44,'pelvis',layer='boss',k=.002);f.tor((0,1.0,.126),.027,.0040,GOLD,0xd0aa60,'pelvis',R=rot(1.57,0,0),layer='boss2',k=.001);f.ell((0,1.0,.128),(.0115,.0115,.008),GOLD,0xd0aa60,'pelvis',layer='boss2',k=.002)
    for i in range(16):
        a=(i+.5)/16*6.2832
        if abs(math.atan2(math.sin(a),math.cos(a)))>.3:f.ell((math.sin(a)*.1605,1.0,math.cos(a)*.1255-.004),(.0050,.0050,.0050),STEEL,0xa8aeb8,'pelvis',layer='bstud',k=0)
    N_=15
    for row,(l,w_,c_1) in enumerate(((.205,.0300,0x35241a),(.232,.0335,0x5f3d25))):
        for i in range(N_):
            a=(i+(.5 if row==0 else 0))/N_*6.2832;sx_,cx_=math.sin(a),math.cos(a);r0,r1=(.160,.206) if row else (.156,.199);P_=lambda v,o_=0:A(sx_*(r0+(r1-r0)*v**.8+o_),.988-l*v,cx_*((r0+(r1-r0)*v**.8)*(.80 if cx_>0 else .80+.17*min(1,v*2.2)*-cx_)+o_)-.004);R0=rot(0,math.atan2(sx_,cx_*1.1),0)
            for v0,v1 in((0,.36),(.36,.72)):p0,p1=P_(v0),P_(v1);y_=nz(p0-p1);z_=nz(A(sx_,0,cx_*1.1)-y_*(A(sx_,0,cx_*1.1)@y_));f.box((p0+p1)/2,(w_*(.86+.14*v1),np.linalg.norm(p1-p0)/2+.004,.0034),LEATHER,_tone(c_1,.10*(-1)**i),'pelvis',R=np.stack([np.cross(y_,z_),y_,z_],1),r=.002,layer='strip'+str(i%2) if row else 'under',k=.003,b1='skirt',ya=.95,yb=.80)
            p0,p1=P_(.70),P_(1.0);y_=nz(p0-p1);z_=nz(A(sx_,0,cx_*1.1)-y_*(A(sx_,0,cx_*1.1)@y_));f.box((p0+p1)/2,(w_*.52,np.linalg.norm(p1-p0)/2+.002,.0034),LEATHER,_tone(c_1,.10*(-1)**i),'pelvis',R=np.stack([np.cross(y_,z_),y_,z_],1),r=.002,taper=-9.5/1 if 0 else 0,layer='strip'+str(i%2) if row else 'under',k=.012,b1='skirt',ya=.95,yb=.80)
            if row:
                for v in(.22,.50,.76):f.ell(P_(v,.0045),(.0060,.0060,.0055),STEEL,0xb0b4ba,'pelvis',layer='rivet',b1='skirt',ya=.95,yb=.80,k=0)
    # the shins: warmers of thick wool, turn over turn, a roll under the knee, thongs across them; soft shoes
    for n in'LR':
        q=-1 if n=='L' else 1;sh=J['sh'+n]
        for i in range(9):
            y=.122+i*.0405;t=min(1,(y-.122)/.22);r_=.0375+.0170*t;ring(f,(sh[0]+(1-t)*q*.004,y,sh[2]-.004-.016*math.sin(t*2.6)),r_,r_*1.12,.0125,LCLOTH,_tone(0xa89878,.05*(-1)**i),'sh'+n,layer='wrap0',n=22,tilt=(.16,-.11,.05,-.17,.12,-.06,.15,-.12,.08)[i],k=.022)
        f.cap(sh+A(0,-.02,-.014),J['ft'+n]+A(0,.02,-.006),.052,.040,LCLOTH,0x9a8a6e,'sh'+n,layer='wrap0',k=.02)
        ring(f,(sh[0],.463,sh[2]-.008),.0535,.0590,.0150,LCLOTH,0xb8a888,'sh'+n,layer='roll',n=22,tilt=.05,k=.012)
        for y in(.452,):ring(f,(sh[0],y-.022,sh[2]-.010),.0625,.0680,.0040,LEATHER,0x4a2e1c,'sh'+n,layer='thong',n=22,tilt=.05,k=.002);f.ell((sh[0]+q*.060,y-.026,sh[2]+.022),(.0065,.010,.0065),LEATHER,0x4a2e1c,'sh'+n,layer='thong',k=.002)
        wear(f,['ft'+n],.0125,LEATHER,0x5f4028,'boot',k=.03);ft=J['ft'+n];f.ell(ft+A(q*.004,-.05,.08),(.038,.032,.058),LEATHER,0x5f4028,'ft'+n,layer='boot',k=.02);f.cap(ft+A(q*.004,-.050,.030),ft+A(q*.007,-.058,.122),.040,.0365,LEATHER,0x5f4028,'ft'+n,layer='boot',k=.018,sz=1.);f.box(ft+A(q*.006,-.083,.035),(.037,.008,.098),LEATHER,0x2a1a10,'ft'+n,layer='sole',r=.012,k=.006)
    # the face, and over it the helmet: a bowl with a ridge, a brow of brass with rivets, cheek guards that follow the jaw, a crest of red horsehair
    hair=0xa8824e
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_shield']));skullcap(f,P,r,hair)
    hc=0x969ca4;f.dome(P(0,.044,-.016),r(.0985,.1010,.1120),-.004,STEEL,hc,'head',layer='helm',t=.007);ring(f,P(0,.050,-.016),.0985*o.head,.1125*o.head,.0062,GOLD,0xb08a44,'head',layer='rim',n=28,k=.003)
    f.path([P(0,.074,.092),P(0,.116,.060),P(0,.142,.0),P(0,.122,-.070),P(0,.070,-.116)],[.0075,.0085,.0090,.0085,.0070],GOLD,0xb08a44,'head',layer='ridge',k=.003)
    for i in range(18):a=(i+.5)/18*6.2832;f.ell(P(math.sin(a)*.1055,.050,math.cos(a)*.1195-.016),(.0036,.0036,.0036),STEEL,0xd0d4da,'head',layer='hstud',k=0)
    for q in(-1,1):
        f.plate(P(q*.006,-.010,-.002),rot(0,q*1.06,0)@rot(.0,0,q*.05),.050*o.head,.0790*o.head,.0915*o.head,STEEL,hc,'head',ang=.44,t=.0032,sz=1.02,bead=.0026,layer='cheek',k=.002)
        for y in(.022,-.028):f.ell(P(q*.0905*math.cos(.50),y,.0905*math.sin(.50)+.0),(.0036,.0036,.0036),GOLD,0xd0aa60,'head',layer='hstud',k=0)
    for i in range(13):
        t=i/12;an=-.55+2.35*t;c_=A(0,math.cos(an)*.146,-math.sin(an)*.120);u_=nz(A(0,math.cos(an),-math.sin(an)*1.1));v_=A(0,-math.sin(an),-math.cos(an));p0=P(0,*(c_[1:]));L_=.046+.018*math.sin(t*3.1)
        f.path([p0,p0+(u_*L_*.62+v_*L_*.25),p0+(u_*L_*.80+v_*L_*.95)],[.0082,.0086,.0022],HAIR,_tone(0x8a2018,.12*(-1)**i),'head',layer='crest'+str(i%2),k=.006,sx=.75)
    parts(f,split=('strip0','strip1','under','rivet'),bounce=('crest0','crest1'),bpar='head',bj=P(0,.15,.02))
    return f
# ---- Randi with the spears: she throws from behind the others. Long legs, a lean tanned body, a pelt over the bare shoulders, a horned helmet,
# a leather top and a short loincloth on a broad belt, the shins bound in wraps up to the knee; the spears and the little axe are held in the game
def m_spear():
    f,o=amazon(73,0xa8714c,0x80503a,hip=.98,waist=.77,thigh=.97,calf=.97,arm=.90,sh=.95,musc=1.08,bustk=1.04);J=f.J;S,T=o.mat,o.tone
    shorts(f,0x4a3020,y=.832)
    # the top: tooled hard leather, high at the sides and low in the middle, bound with a lighter hide, a ring between; straps over the shoulders; the belly is bare
    col=0x5c3a22
    wear(f,['chest'],.0085,LEATHER,col,'bra',k=.022);f.cut('ell',(0,1.462,.10),(.060,.080,.09),layer='bra',k=.012);f.cut('box',(0,1.60,0),(.4,.222,.3),layer='bra',k=.010);f.cut('box',(0,1.00,0),(.4,.213,.3),layer='bra',k=.006)
    for q in(-1,1):f.cut('ell',(q*.195,1.40,-.02),(.062,.095,.12),layer='bra',k=.012);f.cut('box',(q*.0,1.46,-.14),(.3,.13,.075),layer='bra',k=.010)
    for pts,r_ in(([(-.124,1.335,.030),(-.092,1.372,.084),(-.052,1.352,.114),(0,1.312,.098),(.052,1.352,.114),(.092,1.372,.084),(.124,1.335,.030)],.0056),([(-.112,1.222,.020),(-.085,1.216,.066),(-.045,1.218,.092),(0,1.224,.092),(.045,1.218,.092),(.085,1.216,.066),(.112,1.222,.020)],.0068)):f.path(pts,[r_]*7,LEATHER,0x8a5f38,'chest',layer='edge',k=.003)
    f.tor((0,1.272,.1035),.0135,.0034,GOLD,0xc09a50,'chest',R=rot(1.45,0,0),layer='knot',k=.001)
    for q in(-1,1):
        for x,y,z in((.040,1.262,.121),(.072,1.255,.119),(.100,1.262,.088),(.056,1.325,.128),(.084,1.330,.108)):f.ell((q*x,y,z),(.0048,.0048,.0048),GOLD,0xb08a44,'chest',layer='knot',k=0)
        f.path([(q*.090,1.362,.090),(q*.097,1.432,.036),(q*.092,1.448,-.030),(q*.080,1.330,-.106)],[.0070]*4,LEATHER,0x8a5f38,'chest',layer='strap',k=.003)
    # the pelt on both shoulders, a cord between them across the collar bones with a clasp
    for n in'LR':furpad(f,n,0x86705a)
    f.path([(-.140,1.438,.022),(-.080,1.418,.046),(0,1.404,.052),(.080,1.418,.046),(.140,1.438,.022)],[.0042]*5,LEATHER,0x6a4529,'chest',layer='cord',k=.002);f.ell((0,1.402,.056),(.0110,.0110,.0050),GOLD,0xc09a50,'chest',layer='knot',k=0)
    # a belt low on the hips with a square clasp, a thinner one aslant; the loincloth before and behind, ragged at the end; tails of pelt on the hips
    ring(f,(0,.986,-.004),.152,.118,.0140,LEATHER,0x5b3822,'pelvis',layer='belt',n=28,tilt=.05,k=.003);f.box((0,.981,.122),(.030,.024,.0060),GOLD,0xb08a44,'pelvis',layer='buckle',r=.004,k=0);f.box((0,.981,.1275),(.020,.0145,.0040),LEATHER,0x3a2414,'pelvis',layer='buckle2',r=.003,k=0);f.ell((0,.981,.131),(.0070,.0070,.0045),GOLD,0xd0aa60,'pelvis',layer='buckle',k=0)
    ring(f,(0,.950,-.006),.166,.121,.0062,LEATHER,0x33231a,'pelvis',layer='belt2',n=28,k=.003)
    for i in range(14):
        a=(i+.5)/14*6.2832
        if math.cos(a)<.96:f.ell((math.sin(a)*.1625,.983-.004*math.cos(a),math.cos(a)*.1225-.004),(.0048,.0048,.0048),STEEL,0xb0a898,'pelvis',layer='bstud',k=0)
    for z,s_,l,c_1 in((.118,1,.285,0x7d5836),(-.150,-1,.275,0x70502f)):
        for i,(x,dl) in enumerate(((-.040,-.03),(0,0),(.040,-.045))):f.path([(x*.80,.958,z*(.96 if s_>0 else .84)),(x*.95,.89,z+s_*.012),(x*1.0,.958-l*.7-dl*.5,z+s_*.020),(x*1.05,.958-l-dl,z+s_*.016)],[.026,.028,.025,.010],LEATHER,_tone(c_1,.08*(i-1)),'pelvis',layer='loin'+str(i%2),k=.005,sx=1.,sz=.15,b1='skirt',ya=.93,yb=.75)
    R_=np.random.RandomState(73)
    for q in(-1,1):
        for i in range(12):
            a=q*(1.10+.085*(i%6))+R_.uniform(-.04,.04);y=.952-.045*(i//6);x_,z_=math.sin(a),math.cos(a);L=R_.uniform(.07,.10);f.path([(x_*.164,y,z_*.124-.006),(x_*.186,y-L*.55,z_*.146-.006),(x_*.184,y-L,z_*.146-.006)],[.0145,.0125,.0025],HAIR,_tone(0x7a6048,R_.uniform(-.2,.2)),'pelvis',layer='tuft'+str(i%2),k=.007,b1='skirt',ya=.94,yb=.86)
    # bands on both upper arms, bracers with studs
    for n in'LR':
        for t in(.190,.212):ring(f,J['ua'+n]+f.D['ua'+n]*t,.0405,.0425,.0044,LEATHER,0x5b3822,'ua'+n,layer='arm',n=18,R0=axis(f.D['ua'+n]))
        bracer(f,n,0x5a3a20,studs=0xb0a898)
    # bare thighs with straps; the shins bound to over the knee with bands of cloth, thongs crossing them; a plate on the left knee
    for n in'LR':
        q=-1 if n=='L' else 1;th=J['th'+n];sh=J['sh'+n]
        ring(f,th+A(q*.012,-.170,.002),.0700,.0730,.0050,LEATHER,0x5b3822,'th'+n,layer='garter',n=22,tilt=.08,k=.003)
        if n=='L':ring(f,th+A(q*.012,-.205,.002),.0665,.0700,.0042,LEATHER,0x5b3822,'th'+n,layer='garter',n=22,tilt=-.08,k=.003)
        f.box(th+A(q*.030,-.170,.071),(.0085,.0080,.0035),GOLD,0xb08a44,'th'+n,R=rot(0,q*.35,0),layer='gbuck',r=.002,k=0)
        f.cap(sh+A(0,.05,-.004),J['ft'+n]+A(0,.02,-.006),.0465,.0355,LCLOTH,0x8a7356,'sh'+n,layer='shin',k=.02,b1='th'+n,ya=.47,yb=.53)
        for i in range(15):
            y=.118+i*.0305;t=min(1,max(0,(y-.118)/.24));r_=(.036+.0165*t) if y<.47 else .0480+.05*(y-.47);zc=sh[2]-.004-.018*math.sin(min(1,t)*2.7)*(y<.47)
            f.plate((sh[0]+(1-t)*q*.004,y,zc),rot(.15*(-1)**i+R_.uniform(-.03,.03),0,.05*(-1)**i),.0225,r_+.0100,r_+.0060,LCLOTH,_tone(0x9a8462,.10*(-1)**i+R_.uniform(-.05,.05)),'sh'+n if y<.5 else 'th'+n,ang=3.2,t=.0056,sz=1.10,bead=.0012,layer='wrap'+str(i%2),k=.004)
        for y,tl in((.205,.46),(.205,-.46),(.355,.46),(.355,-.46)):ring(f,(sh[0],y,sh[2]-.016),.0540+.007*(y>.3),.0605+.008*(y>.3),.0032,LEATHER,0x3a2414,'sh'+n,layer='thong',n=22,tilt=tl,k=.002)
        ring(f,(sh[0]*.99,.566,sh[2]-.003),.0580,.0610,.0062,LEATHER,0x5b3822,'th'+n,layer='wtop',n=22,k=.003)
        wear(f,['ft'+n],.0125,LEATHER,0x4a3020,'boot',k=.03);ft=J['ft'+n];f.box(ft+A(q*.006,-.083,.035),(.037,.008,.098),LEATHER,0x24180e,'ft'+n,layer='sole',r=.012,k=.006);f.ell(ft+A(q*.004,-.05,.08),(.038,.032,.058),LEATHER,0x4a3020,'ft'+n,layer='toe',k=.02);f.cap(ft+A(q*.004,-.050,.030),ft+A(q*.007,-.058,.122),.040,.0365,LEATHER,0x4a3020,'ft'+n,layer='toe',k=.018);ring(f,ft+A(0,.025,-.004),.043,.049,.0085,HAIR,0x7a6048,'ft'+n,layer='bfur',n=16)
    f.ell(J['shL']+A(0,.020,.042),(.046,.058,.026),STEEL,0x8a8e92,'shL',layer='kneep',k=.006);f.ell(J['shL']+A(0,.020,.064),(.015,.026,.009),STEEL,0xa8aeb2,'shL',layer='kneep',k=.005)
    # the sling on the back that holds the spare spears: a strap from the right shoulder to the left hip, two leather loops
    f.path([(.118,1.435,.055),(.060,1.345,.130),(-.030,1.225,.100),(-.100,1.10,.066),(-.142,.995,.010)],[.0080]*5,LEATHER,0x3a2414,'chest',layer='sling',k=.003,b1='spine',ya=1.21,yb=1.07)
    f.path([(.118,1.435,-.075),(.050,1.31,-.124),(-.060,1.15,-.096),(-.142,.995,-.030)],[.0080]*4,LEATHER,0x3a2414,'chest',layer='sling',k=.003,b1='spine',ya=1.21,yb=1.07)
    for y,x in((1.345,.060),(1.10,-.090)):ring(f,(x,y,-.135),.026,.020,.0065,LEATHER,0x4a2e18,'chest' if y>1.2 else 'spine',layer='loop',n=12)
    # the face: high cheeks, full lips, dark lines round amber eyes; dark hair, laid by the game
    hair=0x2e1c12
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_spear']));skullcap(f,P,r,hair)
    # the helmet: a round cap of iron under a cross of bands, a brow with rivets, a guard for the nose, two long horns that go out and turn up
    hc=0x787c82;f.dome(P(0,.044,-.016),r(.0995,.0990,.1125),-.004,STEEL,hc,'head',layer='helm',t=.008);ring(f,P(0,.050,-.016),.0995*o.head,.1130*o.head,.0078,GOLD,0x8a6a34,'head',layer='rim',n=28,k=.003)
    for a in(0,1.5708):f.path([P(math.sin(a)*.1035*math.cos(t),.046+.1035*math.sin(t),math.cos(a)*.1165*math.cos(t)-.016) for t in np.linspace(0,3.1416,13)],[.0068]*13,GOLD,0x8a6a34,'head',layer='band',k=.003,sz=1.)
    for i in range(16):a=(i+.5)/16*6.2832;f.ell(P(math.sin(a)*.1085,.050,math.cos(a)*.1220-.016),(.0036,.0036,.0036),STEEL,0xd0d4da,'head',layer='hstud',k=0)
    f.path([P(0,.052,.1010),P(0,.022,.1085),P(0,-.008,.1125)],[.0060,.0066,.0074],STEEL,hc,'head',layer='nasal',k=.003,sz=.6)
    for q in(-1,1):
        n_=17;pts=[P(q*(.088+.128*math.sin(t*1.62)**1.1*(1-.30*t*t)),.066+.030*t+.215*t*t,-.004+.045*t) for t in np.linspace(0,1,n_)];f.path(pts,[.0245*(1-t)**.75*(1+.05*math.sin(t*62))+.0016 for t in np.linspace(0,1,n_)],HORN,0xdccfae,'head',layer='horn',k=.004)
        f.cap(P(q*.076,.062,-.006),P(q*.108,.070,-.003),.0265,.0250,GOLD,0x8a6a34,'head',layer='hbase',k=.003)
    parts(f,split=('loin0','loin1','tuft0','tuft1'))
    return f
def _of(g):
    def h():fine();return g()
    return h
MERCS={k:_of(g) for k,g in dict(m_axe=m_axe,m_shield=m_shield,m_spear=m_spear).items()}
