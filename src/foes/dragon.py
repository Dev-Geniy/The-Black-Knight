# the last of the seven: he was never a man. Three sculptures on one skeleton: the body with the neck and the tail, the head, the bones of a wing
from models import *
NN,NT=8,14
Z0,Z1=.66,1.78   # the neck in the clay is straight: from Z0 to Z1
T0,T1=-.74,-2.84 # and so is the tail
yn=lambda z:.95+.03*sm_((z-.66)/1.1)
JOINTS=dict(PE=A(0,.84,-.52),SP=A(0,.85,-.08),CH=A(0,.86,.36))
for i in range(NN):z=Z0+(Z1-Z0)*i/NN;JOINTS['N%d'%i]=A(0,yn(z),z)
JOINTS['HD']=A(0,yn(Z1),Z1);JOINTS['JW']=A(0,yn(Z1)-.035,Z1+.095)
for i in range(NT):JOINTS['T%d'%i]=A(0,.83,T0+(T1-T0)*i/NT)
for n,s in(('L',-1),('R',1)):
    JOINTS.update({'fa'+n:A(s*.225,.80,.44),'fb'+n:A(s*.315,.50,.27),'fc'+n:A(s*.30,.205,.43),'fd'+n:A(s*.31,.062,.485)})
    JOINTS.update({'ha'+n:A(s*.19,.80,-.50),'hb'+n:A(s*.335,.52,-.27),'hc'+n:A(s*.305,.265,-.60),'hd'+n:A(s*.315,.062,-.50)})
JOINTS.update(W0=A(.15,1.12,.36),W1=A(.60,1.12,.16),W2=A(1.18,1.12,.50))
TIP=[A(2.56,1.12,.30),A(2.30,1.12,-.36),A(1.80,1.12,-.80),A(1.20,1.12,-.98)];MID=[.44,.42,.42,.44]
for i in range(4):JOINTS['F%da'%i]=JOINTS['W2'].copy();JOINTS['F%db'%i]=JOINTS['W2']+(TIP[i]-JOINTS['W2'])*MID[i]+[A(0,0,.05),A(.05,0,.04),A(.06,0,0),A(.05,0,-.02)][i]
NAMES=list(JOINTS);assert len(NAMES)<=60
for i,n in enumerate(NAMES):BI[n]=i
BI['CHAIN']=62
CH_=['T%d'%i for i in range(NT)][::-1]+['PE','SP','CH']+['N%d'%i for i in range(NN)]+['HD']
RED=(0x7a2016,0x6a1a13,0x8a2c1c,0x54140f);DK=(0x241012,0x1a0c10,0x30161a);GO=(0xb08a52,0x9a7440,0xc09a60);HR=(0x2c2420,0x3c3028,0x1e1816);CR=0xc8b48c;EM=0xff7a1e
# the outline of the trunk: z, height of the axis, half width, half height
PROF=[(-2.86,.83,.012,.014),(-2.5,.83,.03,.034),(-2.0,.83,.052,.06),(-1.5,.83,.082,.096),(-1.1,.83,.118,.138),(-.8,.835,.165,.185),(-.52,.84,.225,.245),(-.2,.84,.235,.265),(.08,.83,.27,.32),(.34,.83,.285,.345),(.52,.86,.235,.29),(.68,.92,.165,.2),(.9,.955,.122,.148),(1.2,.97,.1,.12),(1.5,.977,.09,.106),(1.78,.98,.088,.1),(1.86,.98,.08,.09)]
def prof(z):
    i=0
    while i<len(PROF)-2 and z>PROF[i+1][0]:i+=1
    a,b=PROF[i],PROF[i+1];t=min(1,max(0,(z-a[0])/(b[0]-a[0])));t=t*t*(3-2*t);return [a[k]+(b[k]-a[k])*t for k in(1,2,3)]
def body():
    f=Fig(91);r=R0(91);U_=lambda a,b:r.uniform(a,b);C='CHAIN';f.lay('body');S=BSCALE
    zs=np.linspace(PROF[0][0],PROF[-1][0],64)
    for a,b in zip(zs[:-1],zs[1:]):
        p,q=prof(a),prof(b);f.cap((0,p[0],a),(0,q[0],b),p[2],q[2],S,RED[0],C,sx=(p[1]/p[2]+q[1]/q[2])/2,k=.03)
    # muscles: the breast that moves the wings, shoulders, loins, the root of the tail
    for s in(-1,1):
        f.ell((s*.13,.66,.36),(.15,.15,.26),S,RED[0],C,R=rot(.1,s*.15,0),k=.06);f.ell((s*.16,1.02,.3),(.12,.12,.24),S,RED[0],C,R=rot(0,s*-.2,s*.4),k=.06)
        f.cap((s*.1,1.0,-.5),(s*.11,1.02,.16),.075,.085,S,RED[1],C,k=.06);f.cap((s*.1,.86,-.62),(s*.06,.85,-1.3),.1,.05,S,RED[0],C,k=.06)
        for i in range(7):z=-.12+.085*i;f.path([(s*.12,1.03,z+.02),(s*.262,.86,z),(s*.24,.64,z-.03)],[.012,.02,.012],S,RED[0],C,k=.03)
        for i in range(6):z=.72+.17*i;y,w,h=prof(z);f.path([(s*w*.75,y+h*.5,z),(s*w*1.0,y,z+.09),(s*w*.7,y-h*.6,z+.17)],[.015,.021,.013],S,RED[0],C,k=.03)
    # plates of the belly, from the throat to the tail
    z=1.74;i=0
    while z>-2.1:
        y,w,h=prof(z);L=max(.022,.05*min(1,w/.12));f.ell((0,y-h*.93,z),(w*.62,h*.16+.006,L*.95),HORN,GO[i%3],C,R=rot(-.3,0,0),layer='be%d'%(i%2),k=.006)
        if z>-.7:[f.ell((s*w*.66,y-h*.74,z-.006),(w*.24,h*.13+.006,L*.8),HORN,GO[(i+1)%3],C,R=rot(-.3,0,s*.75),layer='be%d'%(i%2),k=.006) for s in(-1,1)]
        z-=L*1.12;i+=1
    # the fire inside shows between the plates of the throat and the breast
    for i in range(46):z=1.72-.035*i;y,w,h=prof(z);[f.path([(s*w*.36,y-h*.9,z),(s*w*.62,y-h*.76,z-.012),(s*w*.84,y-h*.52,z-.004)],[.004,.0058,.002],GLOW,EM,C,layer='hot',k=.001) for s in(-1,1)]
    # the ridge: blades that lean back, taller on the neck and the loins
    z=1.76;i=0
    while z>-2.78:
        y,w,h=prof(z);H=(.105+.03*math.sin(i*1.7)) if z>.75 else (.06 if z>.1 else .1) if z>-.8 else .095*(1-((-.8-z)/2.05)**1.3)+.012
        wd=max(.013,min(.05,H*.46));b=A(0,y+h*.9,z);f.path([b,b+A(U_(-.006,.006),H*.62,-H*.42),b+A(U_(-.01,.01),H*.98,-H*1.0)],[wd,wd*.66,.002],HORN,HR[i%3],C,layer='ri%d'%(i%2),k=.01,sx=.34)
        z-=max(.032,H*.72);i+=1
    # rows of keeled scutes along the back and the sides
    for k,(ph,sz,dz) in enumerate(((.42,.034,.062),(.78,.030,.058),(1.14,.025,.054))):
        z=1.7;i=0
        while z>-2.5:
            y,w,h=prof(z);q=min(1.25,max(.35,w/.16));m=sz*q;zz=z-(.5*dz*q if k%2 else 0)
            for s in(-1,1):p=A(s*w*math.sin(ph)*.98,y+h*math.cos(ph)*.98,zz);n=A(s*math.sin(ph)/w,math.cos(ph)/h,0);n/=np.linalg.norm(n);f.cone(p-n*m*.25+A(0,0,m*.5),p+n*m*.75-A(0,0,m*.9),m*.95,.003,HORN,DK[(i+k)%3],C,layer='sc%d'%((i+k)%3),k=.008,sz=.62)
            z-=dz*q;i+=1
    # legs
    for n,s in(('L',-1),('R',1)):
        J=JOINTS;a,b,c,d=[J['f'+q+n] for q in'abcd'];
        f.ell(a+A(s*.01,.0,-.02),(.125,.19,.165),S,RED[0],'fa'+n,k=.06);f.cap(a,b,.118,.085,S,RED[0],'fa'+n,sx=.85,k=.05);f.cap(a+A(s*.02,-.02,-.06),b+A(0,.02,-.05),.08,.06,S,RED[0],'fa'+n,k=.04)
        f.cap(b,c,.085,.056,S,RED[1],'fb'+n,k=.045);f.cap(b+A(s*.01,-.02,.03),b+(c-b)*.6+A(s*.012,0,.03),.056,.036,S,RED[1],'fb'+n,k=.04);f.cap(c,d,.056,.062,S,RED[1],'fc'+n,k=.035)
        for i in range(4):f.cone(b+A(0,.0-.03*i,-.05+.012*i),b+A(s*.01,.03-.05*i,-.125+.03*i),.02,.002,HORN,HR[i%3],'fb'+n,layer='ls'+n,k=.01)
        def toes(d,bn,m,an,L,back=1):
            for i in range(an):
                t=(i-(an-1)/2)*.42+s*.08;v=A(math.sin(t),0,math.cos(t));l=L*(1-.1*abs(i-(an-1)/2));f.path([d+A(0,.012,-.01),d+v*l*.5+A(0,.03,0),d+v*l+A(0,-.018,0)],[.038*m,.032*m,.025*m],S,RED[1],bn,k=.022)
                f.path([d+v*(l-.012)+A(0,-.008,0),d+v*(l+.055*m)+A(0,.008,0),d+v*(l+.125*m)+A(0,-.056*m,0)],[.0225*m,.0165*m,.0015],HORN,HR[2],bn,layer='cl'+n,k=.004)
                for j in range(3):f.ell(d+v*l*(.3+.28*j)+A(0,.042*m-.012*j,0),(.021*m,.0125*m,.026*m),HORN,DK[j%3],bn,R=rot(0,t,0),layer='tp'+n,k=.005)
            if back:v=A(-s*.35,0,-1);f.path([d+A(0,.03,0),d+v*.07,d+v*.1+A(0,-.02,0)],[.028*m,.021*m,.017*m],S,RED[1],bn,k=.02);f.path([d+v*.09,d+v*.135+A(0,-.005,0),d+v*.165+A(0,-.045,0)],[.0165*m,.012*m,.0015],HORN,HR[2],bn,layer='cl'+n,k=.004)
        toes(d,'fd'+n,1.3,4,.145)
        a,b,c,d=[J['h'+q+n] for q in'abcd'];f.ell(a+A(s*.03,-.06,.07),(.12,.215,.19),S,RED[0],'ha'+n,R=rot(-.5,0,0),k=.07);f.cap(a,b,.16,.098,S,RED[0],'ha'+n,sx=.8,k=.06);f.cap(b,c,.098,.053,S,RED[1],'hb'+n,k=.045);f.cap(b+A(0,-.02,-.05),b+(c-b)*.55+A(0,-.01,-.03),.07,.036,S,RED[1],'hb'+n,k=.04);f.cap(c,d,.054,.066,S,RED[1],'hc'+n,k=.03);f.cone(c+A(0,.0,-.02),c+A(0,.05,-.1),.024,.002,HORN,HR[0],'hc'+n,layer='ls'+n,k=.012)
        toes(d,'hd'+n,1.42,4,.16)
        for i in range(16):
            for P,Q,bn,m in((J['fa'+n],J['fb'+n],'fa'+n,.122),(J['ha'+n]+A(s*.03,.02,.02),J['hb'+n],'ha'+n,.148)):
                t=(i//4)*.24;u=(i%4-1.5)*.5;p=P+(Q-P)*t;q=A(s*math.cos(u),.12,math.sin(u));f.ell(p+q*m*(1-.34*t),(.012,.031,.026),HORN,DK[i%3],bn,R=rot(0,-u if s>0 else u,0),layer='lp%d'%(i%2)+n,k=.01)
        for i in range(12):
            for P,Q,bn,m in((J['fb'+n],J['fc'+n],'fb'+n,.074),(J['hb'+n],J['hc'+n],'hb'+n,.08)):
                t=.1+(i//2)*.15;u=((i%2)-.5)*.8+1.57;p=P+(Q-P)*t;q=A(math.cos(u),0,math.sin(u));f.ell(p+q*m*(1-.3*t),(.026,.024,.011),HORN,DK[i%3],bn,layer='lq%d'%(i%2)+n,k=.008)
    # old wounds, and iron that was left in him
    for z,y,x in((.2,1.02,.2),(-.35,.98,-.2),(1.15,1.02,-.07)):f.path([(x,y,z),(x*1.1,y-.06,z-.05),(x*1.05,y-.13,z-.07)],[.004,.008,.003],FLESH,0x8a4038,C,layer='scar',k=.004)
    for p,d in((A(.17,1.03,.06),A(.6,1,.3)),(A(-.2,.98,-.3),A(-.7,1,-.2))):d=d/np.linalg.norm(d);f.cap(p-d*.02,p+d*.17,.0065,.006,WOOD,0x4a3626,C,layer='spr',k=.002)
    f.spot(A(0,1.2,.1),.5,0x2a0c0c,.5,-1,.9);f.spot(A(0,1.15,1.2),.45,0x2a0c0c,.5,-1,.9);f.spot(A(0,1.05,-1.3),.6,0x2a0c0c,.55,-1,.9)
    print(len(f.L),'layers',len(f.P));return f
def head():
    f=Fig(92);r=R0(92);U_=lambda a,b:r.uniform(a,b);H,J='HD','JW';S=DSCALE;o=JOINTS['HD'];P=lambda x,y,z:o+A(x,y,z);f.lay('body')
    # skull: a wedge, wide at the cheeks, narrow at the nose, high at the brow
    f.ell(P(0,.012,.03),(.088,.09,.1),S,RED[0],H,k=.03);f.cap(P(0,.03,.07),P(0,.03,.21),.082,.06,S,RED[0],H,sx=1.1,k=.04);f.cap(P(0,.03,.2),P(0,.01,.41),.056,.031,S,RED[0],H,sx=1.05,k=.035);f.ell(P(0,.022,.425),(.042,.032,.046),S,RED[1],H,k=.02);f.path([P(0,.02,.45),P(0,.004,.482),P(0,-.034,.488)],[.018,.0135,.002],HORN,HR[0],H,layer='bek',k=.006)
    for s in(-1,1):
        f.ell(P(s*.068,-.012,.09),(.04,.052,.075),S,RED[0],H,k=.03)# the muscle that shuts the jaw
        f.path([P(s*.036,.088,.235),P(s*.066,.096,.165),P(s*.076,.085,.095),P(s*.07,.08,.03)],[.013,.0245,.024,.014],HORN,DK[0],H,layer='brow',k=.012)
        f.cut('ell',P(s*.074,.05,.165),(.026,.021,.037),layer='body',R=rot(0,s*.35,s*-.15),k=.01);f.ell(P(s*.058,.049,.166),(.0225,.021,.0255),GLOW,0xffa020,H,layer='eye',k=0);f.cap(P(s*.0795,.0335,.169),P(s*.0785,.0645,.167),.0034,.0034,BLACK,0x050304,H,sz=.6,layer='pup',k=0)
        f.path([P(s*.07,.03,.215),P(s*.083,.028,.165),P(s*.08,.034,.115)],[.008,.0105,.008],S,RED[1],H,layer='lid',k=.006);f.path([P(s*.067,.066,.212),P(s*.0805,.072,.165),P(s*.078,.066,.118)],[.0075,.011,.0075],S,DK[0],H,layer='lid',k=.006)
        f.path([P(s*.05,.05,.24),P(s*.044,.047,.33),P(s*.03,.053,.405)],[.014,.016,.012],S,RED[1],H,k=.02);f.ell(P(s*.028,.043,.437),(.0175,.0145,.0235),S,RED[1],H,k=.01);f.cut('ell',P(s*.034,.044,.452),(.0085,.0065,.0135),layer='body',R=rot(0,s*.5,0),k=.006)
        # upper lip, teeth in it
        f.path([P(s*.076,-.024,.12),P(s*.066,-.022,.22),P(s*.05,-.024,.33),P(s*.036,-.02,.42),P(s*.012,-.018,.462)],[.013,.0135,.0125,.0125,.012],S,RED[2],H,k=.012)
        for i in range(12):
            t=i/11;x=.066-.034*t**1.2;z=.175+.262*t;L=(.052 if i in(3,9) else .04 if i in(2,4,8,10) else .026)*U_(.88,1.1);f.path([P(s*x,-.024,z),P(s*(x+.003),-.028-L*.55,z+.003),P(s*(x-.001),-.026-L,z-.006)],[.0082,.0056,.0008],BONE,CR,H,layer='teU',k=.002)
        for i in range(2):f.path([P(s*(.008+.014*i),-.022,.458-.006*i),P(s*(.008+.014*i),-.05,.462-.006*i),P(s*(.008+.014*i),-.066,.455-.006*i)],[.0075,.005,.0008],BONE,CR,H,layer='teU',k=.002)
        # lower jaw
        f.path([P(s*.07,-.04,.09),P(s*.063,-.068,.17),P(s*.047,-.074,.3),P(s*.028,-.068,.41),P(s*.006,-.064,.44)],[.026,.022,.0185,.0165,.016],S,RED[1],J,layer='jw',k=.02)
        for i in range(11):
            t=i/10;x=.058-.034*t**1.2;z=.185+.235*t;L=(.046 if i in(2,8) else .036 if i in(1,3,7,9) else .023)*U_(.88,1.1);f.path([P(s*(x-.004),-.06,z),P(s*(x-.003),-.054+L*.55,z+.003),P(s*(x-.008),-.056+L,z-.004)],[.0078,.0052,.0008],BONE,CR,J,layer='teL',k=.002)
        for i in range(5):f.path([P(s*(.045-.008*i),-.085,.2+.05*i),P(s*(.05-.008*i),-.115-.01*(i%2),.185+.05*i),P(s*(.05-.008*i),-.145-.016*(i%2),.15+.05*i)],[.011,.008,.001],HORN,HR[i%3],J,layer='chn',k=.006)
        # the great horns: back, out, and up at the ends; ringed at the root
        hp=[P(s*.052,.085,.055),P(s*.095,.135,-.03),P(s*.142,.165,-.16),P(s*.165,.17,-.3),P(s*.158,.205,-.43),P(s*.135,.265,-.51)];f.path(hp,[.034,.0315,.0265,.02,.0125,.0015],HORN,HR[1],H,layer='hn'+str(s+1),k=.008)
        for i in range(13):
            t=.12+i*.21;j=int(t);p=hp[j]+(hp[j+1]-hp[j])*(t-j);f.tor(p,.0325*(1-t/5.6),.0042,HORN,HR[2],H,R=axis(hp[j+1]-hp[j]),layer='hr',k=.004)
        for j,(x,y,z,l) in enumerate(((.082,.04,.01,.2),(.09,-.002,.02,.17),(.082,-.045,.035,.13),(.066,.075,.0,.16))):
            q=P(s*x,y,z);f.path([q,q+A(s*l*.42,l*(.14-.22*(j%3)),-l*.45),q+A(s*l*.62,l*(.24-.3*(j%3)),-l*1.0)],[.0175,.012,.0012],HORN,HR[j%3],H,layer='fr%d'%(j%2),k=.008)
        for i in range(5):q=P(s*(.05-.006*i),.055+.004*i,.24+.036*i);f.cone(q-A(0,.004,0),q+A(s*.005,.024-.003*i,-.02),.0125,.0015,HORN,DK[i%3],H,layer='ns',k=.005)
        for i in range(14):q=P(s*(.082+.012*math.sin(i*2.3)),.03-.018*(i%5),.13-.02*(i//2)*.9);f.ell(q,(.009,.014,.016),HORN,DK[i%3],H,layer='ck%d'%(i%2),k=.005)
    for i in range(8):q=P(0,.098-.006*i,.17+.035*i) if i<7 else P(0,.056,.43);f.cone(q-A(0,.012,0),q+A(0,.03-.0025*i,-.028),.016,.0015,HORN,HR[i%3],H,layer='ns',k=.006,sz=.6)
    for i in range(5):q=P(0,.092+.006*i,.12-.035*i);f.path([q,q+A(0,.05,-.03),q+A(0,.075+.012*i,-.085)],[.016,.011,.0015],HORN,HR[i%3],H,layer='ri0',k=.008,sx=.4)
    # the mouth: palate, tongue, the hot gullet
    f.cut('ell',P(0,-.028,.27),(.044,.016,.17),layer='body',k=.012);f.ell(P(0,-.012,.26),(.042,.012,.17),FLESH,0x7a2a28,H,layer='pal',k=0);f.ell(P(0,-.03,.075),(.04,.03,.03),GLOW,EM,H,layer='gul',k=0)
    f.cap(P(0,-.066,.12),P(0,-.075,.38),.05,.03,FLESH,0x5a1c1c,J,sz=.28,layer='gum',k=.01);f.path([P(0,-.056,.11),P(0,-.048,.22),P(0,-.052,.32),P(0,-.046,.385)],[.0225,.0205,.015,.005],FLESH,0x9a3a34,J,layer='tng',k=.004,sz=.45)
    for i in range(9):z=.13+.034*i;f.ell(P(0,-.093+.003*i*.5,z),(.045-.0032*i,.012,.022),HORN,GO[i%3],J,layer='jb%d'%(i%2),k=.005)
    for i in range(6):z=.09-.03*i;f.ell(P(0,-.074-.0*i,z),(.052,.02,.026),HORN,GO[i%3],H,layer='jb%d'%(i%2),k=.006)
    # the last crown hangs on the left horn: it was too small for him
    c=P(-.142,.165,-.16);d=P(-.165,.17,-.3)-P(-.095,.135,-.03);R=axis(d)@rot(.18,0,.1);f.tor(c,.05,.0105,GOLD,0xc8963a,H,R=R,layer='crw',k=.002);f.tor(c+R@A(0,.018,0),.05,.0055,GOLD,0xa87828,H,R=R,layer='crw',k=.002)
    for i in range(8):a=i*.7854;q=c+R@A(math.sin(a)*.05,0,math.cos(a)*.05);t=q+R@A(math.sin(a)*.012,.062 if i%2 else .042,math.cos(a)*.012);f.cone(q,t,.0125,.0012,GOLD,0xc8963a,H,layer='crw',k=.003,sz=.5);f.ell(t,(.0055,)*3,GOLD,0xd8a848,H,layer='crw',k=.001)
    q=c+R@A(-.05,.014,0);f.ell(q,(.0125,.019,.0125),GLOW,EM,H,R=R,layer='shd',k=0)
    f.spot(P(0,.1,.1),.16,0x200a0a,.55,-1,.8);f.spot(P(0,.06,.4),.09,0x200a0a,.5,-1,.8)
    print(len(f.L),'layers',len(f.P));return f
def wing():
    f=Fig(93);r=R0(93);U_=lambda a,b:r.uniform(a,b);J=JOINTS;S=BSCALE;a,b,c=J['W0'],J['W1'],J['W2'];f.lay('body')
    f.ell(a+A(.0,0,0),(.09,.085,.11),S,RED[0],'W0',k=.05);f.cap(a,b,.075,.046,S,RED[0],'W0',k=.04);f.cap(a+A(.04,.0,-.05),b+A(-.1,0,-.02),.05,.028,S,RED[0],'W0',k=.04);f.ell(b,(.052,.046,.052),S,RED[1],'W1',k=.03)
    f.cap(b,c,.045,.031,S,RED[1],'W1',k=.03);f.cap(b+A(.03,0,.03),b+(c-b)*.55+A(0,.0,.02),.034,.022,S,RED[1],'W1',k=.03);f.ell(c,(.047,.041,.047),S,RED[1],'W2',k=.025)
    f.cone(b+A(-.01,0,-.03),b+A(-.05,.01,-.13),.024,.002,HORN,HR[0],'W1',layer='sp',k=.01)
    # the thumb: a claw to climb with
    f.path([c+A(.01,.01,.02),c+A(.05,.03,.1),c+A(.12,.03,.15)],[.026,.0205,.017],S,RED[1],'W2',k=.015);f.path([c+A(.115,.03,.147),c+A(.18,.035,.165),c+A(.235,.01,.145)],[.0165,.0115,.0012],HORN,HR[2],'W2',layer='cl',k=.004)
    for i in range(4):
        m=J['F%db'%i];t=TIP[i];q=c+(m-c)*.06;w=(.0255,.0225,.0205,.0195)[i];f.cap(q,m,w,w*.68,S,RED[1],'F%da'%i,layer='body' if i==0 else 'f%d'%i,k=.012);f.ell(m,(w*.92,)*3,HORN,DK[i%3],'F%db'%i,layer='body' if i==0 else 'f%d'%i,k=.012)
        n=t-m;e=m+n*.5+[A(.0,0,.03),A(.03,0,.02),A(.03,0,-.01),A(.02,0,-.02)][i];f.path([m,e,t],[w*.66,w*.46,.0035],S,RED[3],'F%db'%i,layer='body' if i==0 else 'f%d'%i,k=.008);f.path([t-n*.03,t+n*.02+A(0,.004,0),t+n*.065],[.0062,.0055,.0008],HORN,HR[2],'F%db'%i,layer='cl',k=.003)
    for P_,Q_,bn,m,k in((a,b,'W0',.06,9),(b,c,'W1',.039,10)):
        for i in range(k):
            for s in(-1,0,1):p=P_+(Q_-P_)*(.08+.9*i/k);y=math.cos(s*.8);d=A(0,y,math.sin(s*.8)*1.0);f.cone(p+d*m*(1-.25*i/k)-A(.012,0,0),p+d*(m*(1-.25*i/k)+.012)+A(.03,0,0),.018,.002,HORN,DK[(i+s)%3],bn,layer='sc%d'%((i+s)%2),k=.006,sz=.7)
    print(len(f.L),'layers',len(f.P));return f
KIND=dict(dragonb=(body,.0082,30000,2048),dragonh=(head,.0036,17000,2048),dragonw=(wing,.0056,9000,1024))
