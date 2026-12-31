# ===== the hired women of the castle: each wears what her way of fighting asks for. The weapons are not on the body: she holds them in the game
from people import *
from people import _tone
import ctypes
# her skin, the steel, the hide and the hair are of the finer clay of the woman by the throne (sculpt.c, KG 2)
LSKIN,HR,STEEL=28,29,BLACK
def fine():lib.king(2,ctypes.c_float(.0009),ctypes.c_float(.0036))
# ---- the body of a warrior woman: long legs with the muscles of one who runs, a narrow waist, strong shoulders, a neck and a belly like living ones, hands closed round a haft.
# hip, waist, thigh, bustk, arm, musc: what makes each of them her own
# A leg is one smooth shape from the hip to the ankle: at each height how far it goes outward, inward, ahead and back (of a leg that stands straight). Boots, wraps and
# straps are measured on the same shape, so they follow the thigh, the knee and the calf
from scipy.interpolate import PchipInterpolator as _pc
LEG=np.array([(.990,.1000,.0350,.0200,-.0300),(.930,.1400,.0120,.0600,-.0720),(.885,.1530,.0060,.0750,-.0800),(.840,.1560,.0055,.0810,-.0810),(.780,.1560,.0075,.0865,-.0780),(.710,.1520,.0150,.0860,-.0710),(.640,.1445,.0262,.0775,-.0610),(.580,.1368,.0365,.0665,-.0510),(.535,.1335,.0418,.0605,-.0420),
 (.500,.1322,.0440,.0575,-.0368),(.465,.1322,.0430,.0530,-.0405),(.420,.1350,.0380,.0480,-.0545),(.370,.1362,.0350,.0430,-.0625),(.320,.1328,.0375,.0370,-.0605),(.260,.1240,.0480,.0295,-.0520),(.200,.1160,.0555,.0235,-.0450),(.145,.1130,.0600,.0205,-.0415),(.080,.1135,.0610,.0215,-.0430)])
_lg=[_pc(LEG[::-1,0],LEG[::-1,i]) for i in(1,2,3,4)]
def legsec(f,y,d=0.):
    "the leg at a height: the middle of it (x outward, z) and half of its width and depth, d thicker"
    xo,xi,zf,zb=[float(g(y)) for g in _lg];t=min(1,max(0,(y-.44)/.12));m=f.calf_*(1-t)+f.thigh_*t;w=min(1,abs(y-.5)/.07+.35);m=1+(m-1)*w;return (xo+xi)/2,(zf+zb)/2,(xo-xi)/2*m+d,(zf-zb)/2*m+d
def loft(f,n,y0,y1,d,mat,col,layer,k=.004,b0='th',b1='sh',ya=.548,yb=.452):
    "a piece of the leg from y1 up to y0, d thicker"
    q=-1 if n=='L' else 1;f.add(12,(q*.09,(y0+y1)/2,0),rot(),((y0-y1)/2,(y0+y1)/2,q,d),mat,col,b0+n if b0!='pelvis' else b0,layer=layer,k=k,b1=b1+n,ya=ya,yb=yb)
def legring(f,n,y,d,r,mat,col,layer,tilt=0,m=24,k=.004):
    "a strap round the leg, close to it"
    q=-1 if n=='L' else 1;x,z,rx,rz=legsec(f,y,d);ring(f,(q*x,y,z),rx,rz,r,mat,col,('th' if y>.5 else 'sh')+n,layer=layer,n=m,tilt=tilt,k=k)
def band(f,n,y,d,h,mat,col,layer):loft(f,n,y+h,y-h,d,mat,col,layer,k=.002);loft(f,n,y+h*.45,y-h*.45,d+.0012,mat,col,layer,k=.004)
def footb(f,n):
    "a foot that is always in a shoe"
    q=-1 if n=='L' else 1;a=f.J['ft'+n];E=lambda c,r,k=.03:f.ell(a+A(q*c[0],c[1],c[2]),r,f.S_,f.T_,'ft'+n,k=k);E((0,-.036,-.022),(.0265,.034,.0300));f.cap(a+A(0,.012,-.002),a+A(q*.003,-.040,.066),.0290,.0265,f.S_,f.T_,'ft'+n,k=.03);E((.004,-.0600,.080),(.0315,.0240,.0410));E((.005,-.0640,.120),(.0240,.0180,.0300),.025)
def hose(f,y,col):
    "what the skin wears under the sewn boots, so that from afar, where they are coarse, no skin looks through"
    wear(f,['thL','thR','shL','shR','ftL','ftR'],.0014,LEATHER,col,'hose',k=.03);f.cut('box',(0,y+.60,0),(.4,.60,.4),layer='hose',k=.003)
def shoe(f,n,mat,col,sole,d=.006):
    "a boot on a low heel: narrow, the toe rounded"
    q=-1 if n=='L' else 1;a=f.J['ft'+n];b='ft'+n
    for m_,c_,l_,e in((f.S_,f.T_,'body',0.),(mat,col,'boot',d)):
        E=lambda c,r,k=.03:f.ell(a+A(q*c[0],c[1],c[2]),[v+e for v in r],m_,c_,b,layer=l_,k=k);E((0,-.036,-.022),(.0265,.034,.0300));f.cap(a+A(0,.012,-.002),a+A(q*.003,-.040,.066),.0290+e,.0265+e,m_,c_,b,layer=l_,k=.03)
        E((.004,-.0640,.080),(.0325,.0270,.0420));E((.005,-.0680,.120),(.0250,.0200,.0310),.025)
        if l_=='boot':f.cut('box',a+A(q*.004,-.0840-.030,.090),(.06,.030,.085),layer=l_,k=.003)
    D_=lambda x,z,rx,rz:f.ell(a+A(q*x,-.0870,z),(rx,.0062,rz),LEATHER,sole,b,layer='sole',k=.010);D_(.004,.078,.0400,.0520);D_(.005,.120,.0330,.0385);f.cap(a+A(q*.002,-.0810,.045),a+A(0,-.0710,-.012),.0095,.0095,LEATHER,sole,b,layer='sole',k=.012,sx=2.0)
    f.box(a+A(0,-.0790,-.026),(.0215,.0125,.0225),LEATHER,sole,b,layer='sole',r=.007,k=.004)
def amazon(seed,tone,dark,hip=1.,waist=1.,thigh=1.,calf=1.,bustk=1.,arm=1.,sh=1.,musc=1.,head=.885,grip=(.019,.019)):
    f=Fig(seed);o=O(dict(mat=LSKIN,tone=tone,dark=dark,head=head,leg=1,w=.88,arm=arm,gaunt=0,feet=.86,claws=0,hands=.86));J=f.J;S=LSKIN;T=tone;sw=.1625*sh
    J['pelvis']=A(0,.95,0);J['spine']=A(0,1.08,-.004);J['chest']=A(0,1.235,-.012);J['neck']=A(0,1.468,-.026);J['head']=A(0,1.553,-.006);J['jaw']=A(0,1.60,.03)
    for n,s in(('L',-1),('R',1)):
        a=.46;d=A(s*math.sin(a),-math.cos(a),0);u=A(s*sw,1.412,-.022);J['ua'+n]=u;J['fa'+n]=u+d*.272;d2=nz(d+A(0,0,.05));J['ha'+n]=J['fa'+n]+d2*.24
        for k in('ua','fa','ha'):f.D[k+n]=d
        J['th'+n]=A(s*.088,.915,0);J['sh'+n]=A(s*.0885,.5,.010);J['ft'+n]=A(s*.0870,.092,-.014)
    e=lambda c,r,b,R=None,k=.05,**q:f.ell(c,r,S,T,b,R=R,k=k,**q);c_=lambda a,b,r1,r2,bn,k=.04,**q:f.cap(a,b,r1,r2,S,T,bn,k=k,**q);m=musc;f.thigh_,f.calf_,f.S_,f.T_=thigh,calf,S,T;Y_=np.linspace(.08,.99,183);G_=np.array([legsec(f,y) for y in Y_]);f.legs_=(np.stack([G_[:,0]+G_[:,2],G_[:,0]-G_[:,2],G_[:,1]+G_[:,3],G_[:,1]-G_[:,3]],1),Y_[0],Y_[1]-Y_[0])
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
        T_,K,F=J['th'+n],J['sh'+n],J['ft'+n];w=dict(b1='sh'+n,ya=.548,yb=.452)
        loft(f,n,.985,.084,0.,S,T,'body',k=.040)
        x,z,rx,rz=legsec(f,.508);e((s*x,.509,z+rz-.0158),(.0220,.0310,.0140),'th'+n,k=.026,**w)
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=nz(E-U);d2=nz(H-E);a=arm
        e(U+d*.03+A(s*.004,.004,0),(.044*a,.066,.047*a),'ua'+n,R=axis(d),k=.04);c_(U,E,.038*a,.0315*a**.5,'ua'+n,k=.035);e(U+d*.135+A(0,0,.013*m),(.029*a,.07,.029*a),'ua'+n,R=axis(d),k=.03);e(U+d*.12+A(0,0,-.015*m),(.028*a,.08,.027*a),'ua'+n,R=axis(d),k=.03)
        c_(E,H,.0325*a,.0215,'ua'+n,b1='fa'+n,ya=E[1]+.025,yb=E[1]-.025,k=.03);e(E+d2*.07+A(s*.006,0,.002),(.031*a,.075,.033*a),'fa'+n,R=axis(d2),k=.03);e(E+A(0,0,-.022),(.014,.018,.012),'ua'+n,b1='fa'+n,ya=E[1]+.02,yb=E[1]-.02,k=.025)
        for q_,r_ in((K+A(0,.006,.048),.028),(E+A(0,0,-.036),.024),(U+A(s*.02,.02,.02),.045)):f.spot(q_,r_,0xb4603f,.14,.5,.5)
        gripped(f,o,n,s,grip[s>0])
    f.cut('cap',(0,1.21,.085),(0,1.06,.0855),.0035,.003,layer='body',k=.03);f.cut('cap',(0,1.39,-.13),(0,1.03,-.112),.009,.012,layer='body',k=.035);f.cut('ell',(0,1.038,.0765),(.0055,.0085,.012),layer='body',k=.008);f.spot((0,1.038,.071),.012,dark,.5,.6,.2)
    return f,o
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def gripped(f,o,n,s,r=.019):
    "a hand closed round a haft of this thickness (r) that lies across the palm along fr: four fingers go round it joint by joint, the thumb comes from the other side and lies over them"
    H=f.J['ha'+n];D=nz(f.J['ha'+n]-f.J['fa'+n]);S=o.mat;T=o.tone;fr=nz(A(0,0,1)-D*D[2]);inn=nz(A(-s*math.cos(.46),-math.sin(.46),0));b='ha'+n;z=mixcol(T,o.dark,.5);g=.92
    f.cap(H-D*.01,H+D*.03,.0195,.024*g,S,T,b,k=.02,sx=.8,sz=1.15);f.ell(H+D*.046*g-inn*.0065,(.0125,.043*g,.0385*g),S,T,b,R=axis(D),k=.012)
    C=H+D*.068+inn*(.010+r);at=lambda ph,R_,z0:C+(-inn*math.cos(ph)+D*math.sin(ph))*R_+fr*z0
    for i in range(4):
        z0=(.0288-.0192*i)*g;ra=(.0092,.0096,.0092,.0084)[i];R_=r+ra-.0008;ph=.52+.05*abs(i-1.2);ls=[l*g for l in((.036,.024,.018),(.040,.027,.019),(.037,.025,.018),(.030,.020,.016))[i]];P=[at(ph,R_,z0)]
        for l in ls:ph+=2*math.asin(min(.95,l/(2*R_)));P.append(at(ph,R_,z0))
        q0=H+D*.060*g-inn*.004+fr*z0;f.cap(q0,P[0],ra+.0010,ra+.0008,S,T,b,k=.007);f.ell(P[0],(ra+.0012,)*3,S,T,b,k=.004)
        for a_,b_,r0,r1,c in((P[0],P[1],1.,.95,T),(P[1],P[2],.95,.88,z),(P[2],P[3],.86,.74,z)):f.cap(a_,b_,ra*r0,ra*r1,S,c,b,k=.0025)
        f.spot(P[0]-inn*.008,.0085,0xb4603f,.25,.5,.4)
    rt=.0108;R_=r+rt-.001;p0=H+D*.018*g+fr*.022*g+inn*.002;p1=at(-1.05,R_+.003,.036*g);p2=at(-1.05-2*math.asin(min(.95,.031*g/(2*R_))),R_+.001,.041*g);p3=at(-1.05-2*math.asin(min(.95,.031*g/(2*R_)))-2*math.asin(min(.95,.026*g/(2*R_))),R_+.0045,.033*g)
    f.cap(p0,p1,.0150,.0122,S,T,b,k=.012);f.cap(p1,p2,.0114,.0104,S,T,b,k=.004);f.cap(p2,p3,.0102,.0082,S,z,b,k=.003)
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
            pts.append(A(0,y,-.008)+d*.18);dr.append(-d);inf.append((d,y))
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
        legring(f,n,y+.010,d+.0025,.0058,mat,edge or _tone(col,-.25),'shem')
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
 m_axe=dict(human=dict(skin=0xa27056,gain=.86,band=.046,lids=.04,part=-.30,smile=.18,long=.0045,jaw=1.035,width=1.0,tilt=.0004,iris=0x64805a,core=0x9a8a4a,brow=0x7a4424,browk=.95,lips=0xa05a4e,lipk=.85,liner=.75,wing=.25,freckle=150,seed=5,top=.060,white=0xddd6d0,
  move=[((.082,-.010,-.008),(.012,.035,.030),(-.0065,0,0)),((.060,-.047,.012),(.013,.017,.024),(.0030,0,.0010)),((0,-.004,.086),(.012,.020,.03),(0,0,.0012)),((0,-.031,.104),(.012,.010,.02),(0,-.0026,.0004)),((.050,-.016,.040),(.016,.014,.03),(.0014,.0008,.0016)),((.040,-.046,.050),(.016,.016,.03),(-.0020,0,-.0026)),((.030,.021,.076),(.02,.007,.03),(0,-.0012,.0008))],
  grow=[((0,-.062,.084),(.026,.014,.03),(1.02,.90,.97)),((0,-.032,.098),(.014,.012,.02),(1.06,1,1))])),
 # Hild: softer and rounder, a short nose that turns up, full lips with a small smile, wide blue eyes, fair and rosy
 m_shield=dict(human=dict(skin=0x9e725b,gain=.86,lids=.0,side=.052,softx=.005,part=-.30,smile=.40,long=-.0050,jaw=.985,width=1.045,tilt=.0010,iris=0x68849e,core=0x8a9aa8,brow=0x9a7850,browk=.85,lips=0xb0645e,lipk=.85,liner=.62,wing=.15,freckle=26,seed=8,top=.036,soft_=.004,white=0xe2dcd8,
  move=[((.082,-.010,-.008),(.012,.035,.030),(-.0065,0,0)),((.060,-.047,.012),(.013,.017,.024),(.0030,0,.0010)),((0,-.031,.104),(.012,.010,.02),(0,.0032,-.0022)),((0,-.004,.086),(.012,.018,.03),(0,0,-.0012)),((.038,-.036,.055),(.018,.016,.03),(.0030,.0006,.0036)),((0,-.094,.07),(.020,.012,.03),(0,.0012,-.0010)),((.030,.022,.076),(.022,.008,.03),(0,.0012,-.0006))],
  grow=[((0,-.062,.084),(.026,.014,.03),(.94,1.0,1.02)),((0,-.032,.098),(.016,.012,.02),(.94,.95,.95)),((.0312,.0035,.085),(.020,.012,.03),(1.05,1.10,1))])),
 # Randi: dark and sharp, high broad cheekbones, eyes that rise outwards under kohl, a broader nose with a bend, a wide full mouth
 m_spear=dict(human=dict(skin=0x774b35,gain=.82,lids=.06,nasal=(-.019,-.0165),part=-.30,smile=.22,long=.0005,jaw=1.02,width=1.045,tilt=.0030,iris=0x7a5426,core=0xa87a34,brow=0x2c1a12,browk=1.1,lips=0x8a463c,lipk=.85,liner=1.25,wing=1.0,seed=11,top=.036,soft_=.004,white=0xd6ccc0,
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
    f,o=amazon(71,0xce9070,0xa0684a,hip=1.0,waist=.78,thigh=1.02,arm=.98,sh=1.0,musc=1.1,bustk=1.02,grip=(.0205,.0205));J=f.J;S,T=o.mat,o.tone
    shorts(f,0x3a2519,y=.815)
    # the ground of the corselet: hard leather shaped to the body from the waist to the breast, its upper edge cut like a heart
    wear(f,['spine','chest'],.0085,LEATHER,0x5e3420,'coat',k=.022);f.cut('ell',(0,1.475,.10),(.058,.082,.09),layer='coat',k=.008);f.cut('box',(0,1.60,0),(.4,.190,.3),layer='coat',k=.008)
    for q in(-1,1):f.cut('ell',(q*.165,1.42,-.02),(.076,.088,.15),layer='coat',k=.010)
    f.cut('box',(0,.90,0),(.4,.085,.3),layer='coat',k=.006)
    # what she wears over it is sewn piece by piece: gear.py
    for n in'LR':footb(f,n)
    hose(f,0.618,0x4a2a1a)
    # the face: strong and calm, green eyes, freckles; a band of gold round the brow; the red hair itself is laid in ribbons by the game (src/merchair.js)
    hair=0x7a2f14
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_axe']))
    import heads;g_=o.head*1.05;c_=J['head']+A(0,.08,.012);bd=[c_+p*g_ for p in heads.band(FACES['m_axe']['human'],.046,.10)];f.path(bd,[.0030]*len(bd),GOLD,0xc09a50,'head',layer='diadem',k=.002);f.ell(bd[0]+A(0,-.001,.0022),(.0052,.0068,.0040),STEEL,0x2f7a4a,'head',layer='gem',k=0)
    skullcap(f,P,r,hair)
    parts(f)
    return f
# ---- Hild with sword and shield: she holds the gate. Strong arms and thighs; a quilted bodice with a collar at the throat, a plate trimmed
# with fur on the right shoulder and a band on the left arm; a broad belt with a round boss, fur under it, a skirt of riveted strips over
# pleated cloth; the shins bound thick to the knee, soft boots; a closed helmet with a crest and cheek pieces, long straight hair to the waist
def m_shield():
    f,o=amazon(72,0xd99f7f,0xac7355,hip=1.0,waist=.76,thigh=1.0,arm=.90,sh=.95,musc=.95,bustk=1.04,grip=(.0135,.0190));J=f.J;S,T=o.mat,o.tone
    shorts(f,0x2c1f17,y=.832,d=.0022)
    # the bodice of scales: strapless, its upper edge like a heart, bound with leather; two straps draw it in
    col=0x8c7a58
    wear(f,['spine','chest'],.0065,LEATHER,0x54452c,'coat',k=.022);f.cut('ell',(0,1.462,.10),(.058,.076,.09),layer='coat',k=.008);f.cut('box',(0,1.60,0),(.4,.212,.3),layer='coat',k=.008)
    for q in(-1,1):f.cut('ell',(q*.165,1.41,-.02),(.076,.094,.15),layer='coat',k=.010)
    f.cut('box',(0,.90,0),(.4,.085,.3),layer='coat',k=.006)
    # what she wears over it is sewn piece by piece: gear.py
    for n in'LR':footb(f,n)
    hose(f,.440,0x8a7f6c)
    # the face, and over it the helmet: a bowl with a ridge, a brow of brass with rivets, cheek guards that follow the jaw, a crest of red horsehair
    hair=0xa8824e
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_shield']));skullcap(f,P,r,hair)
    hc=0x969ca4;f.dome(P(0,.044,-.016),r(.0985,.1010,.1120),-.004,STEEL,hc,'head',layer='helm',t=.007);ring(f,P(0,.050,-.016),.0985*o.head,.1125*o.head,.0062,GOLD,0xb08a44,'head',layer='rim',n=28,k=.003)
    f.hP,f.hr=P,r# the band, the ridge, the cheek guards and the crest are made in gear.py
    parts(f)
    return f
# ---- Randi with the spears: she throws from behind the others. Long legs, a lean tanned body, a pelt over the bare shoulders, a horned helmet,
# a leather top and a short loincloth on a broad belt, the shins bound in wraps up to the knee; the spears and the little axe are held in the game
def m_spear():
    f,o=amazon(73,0xa4694a,0x804c34,hip=.98,waist=.77,thigh=.97,calf=.97,arm=.90,sh=.95,musc=1.08,bustk=1.04,grip=(.0142,.0142));J=f.J;S,T=o.mat,o.tone
    shorts(f,0x4a3020,y=.832)
    # the ground of the top: hard leather, high at the sides and low in the middle; the belly is bare
    wear(f,['chest'],.0085,LEATHER,0x5c3a22,'bra',k=.022);f.cut('ell',(0,1.462,.10),(.056,.147,.09),layer='bra',k=.008);f.cut('box',(0,1.60,0),(.4,.246,.3),layer='bra',k=.008);f.cut('box',(0,1.00,0),(.4,.216,.3),layer='bra',k=.006)
    for q in(-1,1):f.cut('ell',(q*.165,1.41,-.02),(.076,.100,.15),layer='bra',k=.010);f.cut('box',(q*.0,1.46,-.14),(.3,.146,.085),layer='bra',k=.008)
    # what she wears over it is sewn piece by piece: gear.py
    for n in'LR':footb(f,n)
    hose(f,0.572,0x7a6a4e)
    # the face: high cheeks, full lips, dark lines round amber eyes; dark hair, laid by the game
    hair=0x2e1c12
    P,r=visage(f,o,hair,'bare',fem=1,liv=dict(soft=1,**FACES['m_spear']));skullcap(f,P,r,hair)
    # the helmet: a round cap of iron under a cross of bands, a brow with rivets, a guard for the nose, two long horns that go out and turn up
    hc=0x787c82;f.dome(P(0,.044,-.016),r(.0995,.0990,.1125),-.004,STEEL,hc,'head',layer='helm',t=.008)
    for q in(-1,1):
        n_=17;pts=[P(q*(.088+.128*math.sin(t*1.62)**1.1*(1-.30*t*t)),.066+.030*t+.215*t*t,-.004+.045*t) for t in np.linspace(0,1,n_)];f.path(pts,[.0245*(1-t)**.75*(1+.05*math.sin(t*62))+.0016 for t in np.linspace(0,1,n_)],HORN,0xdccfae,'head',layer='horn',k=.004)
    f.hP,f.hr=P,r# the brow, the bands, the guard for the nose and the collars of the horns are made in gear.py
    parts(f)
    return f
def _of(g):
    def h():fine();return g()
    return h
MERCS={k:_of(g) for k,g in dict(m_axe=m_axe,m_shield=m_shield,m_spear=m_spear).items()}
