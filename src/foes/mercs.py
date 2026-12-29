# ===== the hired women of the castle: each wears what her way of fighting asks for. The weapons are not on the body: she holds them in the game
from people import *
from people import _tone
def bracer(f,n,col,mat=LEATHER,studs=0xa8a8a8):
    "a leather bracer on the forearm, laced, with a row of studs"
    wear(f,['fa'+n],.012,mat,col,'br'+n,k=.02);d=f.D.get('fa'+n,f.D['ua'+n]);J=f.J
    for i in range(3):ring(f,J['fa'+n]+d*(.06+i*.075),.038,.036,.0045,LEATHER,0x2a1a10,'fa'+n,layer='lace'+n,n=12)
    if studs:
        for i in range(4):f.ell(J['fa'+n]+d*(.05+i*.06)+A(0,.034,.0),(.006,.006,.006),STEEL,studs,'fa'+n,layer='stud'+n,k=0)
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
# ---- Sigrun with the axe: she meets them face to face. Hard leather, a bearskin over one shoulder, woad on the face, a long red braid
def m_axe():
    f,o=woman(71,**FAIR,w=.9,arm=.84,b=.66,leg=1.02,sh=.88,head=.97);bust(f,o,.005,.9);J=f.J
    wear(f,['pelvis','thL','thR','shL','shR'],.009,LCLOTH,0x3a2e28,'pants',k=.035);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    wear(f,['spine','chest'],.01,LCLOTH,0x5a2a22,'shirt');f.cut('ell',(0,1.57,.04),(.08,.09,.08),layer='shirt',k=.005)
    for n in'LR':wear(f,['ua'+n],.009,LCLOTH,0x5a2a22,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*.16,-d,.003,10)
    cuirass(f,0x4a3020);pauldron(f,'R',0x3e2818);fur_collar(f,0x4a3626,.95,open_=.5);fur_mantle(f,0x4a3626,.9)
    for n in'LR':bracer(f,n,0x3a2616);wear(f,['sh'+n,'ft'+n],.013,LEATHER,0x2e2016,'boot'+n);hem(f,'boot'+n,J['sh'+n]+A(0,-.2,0),(0,-1,0),.004,6)
    fur_boots(f,o,0x4a3626);strips(f,0x3a2618,n=13,y1=.7,stud=0xb0a070)
    ring(f,(0,1.035,0),.15,.118,.016,LEATHER,0x2a1a10,'pelvis');f.ell((0,1.035,.128),(.03,.026,.01),GOLD,0xb08a3a,'pelvis',layer='buckle',k=0);knife(f,-.14);pouch(f,.15,col=0x3a2616)
    P,r=visage(f,o,RED,'plait',fem=1,brow=1.0,jw=.9,nose=.95,big=1.06,lips=1.0,eye=0x4a7a5a);warpaint(f,o,P)
    return f
# ---- Hild with sword and shield: she holds the gate. A helmet with a red crest, a coat of scales, plates on the shins
def m_shield():
    f,o=woman(72,**PALE,w=.94,arm=.86,b=.66,leg=1.0,sh=.9,head=.96);bust(f,o,0,.88);J=f.J
    wear(f,['pelvis','thL','thR','shL','shR'],.009,LCLOTH,0x2e3442,'pants',k=.035);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    wear(f,['spine','chest'],.01,LCLOTH,0x7a1e1e,'shirt');f.cut('ell',(0,1.57,.04),(.08,.09,.08),layer='shirt',k=.005)
    for n in'LR':wear(f,['ua'+n],.009,LCLOTH,0x7a1e1e,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*.2,-d,.003,10)
    wear(f,['spine','chest'],.026,SCALE,0x8a9098,'cuir',k=.03);f.cut('ell',(0,1.58,.06),(.085,.1,.09),layer='cuir',k=.008);f.cut('box',(0,1.66,0),(.4,.12,.3),layer='cuir',k=.01)
    ring(f,(0,1.46,.0),.16,.13,.012,LEATHER,0x3a2214,'chest',layer='collar',n=18);[brooch(f,s*.09,1.42,.12,s=1.2) for s in(-1,1)]
    for n in'LR':pauldron(f,n,0x8a9098,mat=STEEL)
    for n in'LR':bracer(f,n,0x4a2e1a);greave(f,n,0x9aa0a8);wear(f,['sh'+n,'ft'+n],.013,LEATHER,0x2a1c12,'boot'+n);hem(f,'boot'+n,J['sh'+n]+A(0,-.2,0),(0,-1,0),.004,6)
    strips(f,0x5a3420,n=15,y1=.72,stud=0xc0b080);skirt(f,.82,1.0,.21,.16,LCLOTH,0x7a1e1e,'under',t=.008,sz=.84)
    ring(f,(0,1.035,0),.152,.12,.018,LEATHER,0x2a1a10,'pelvis');f.ell((0,1.035,.13),(.032,.03,.01),GOLD,0xc09a4a,'pelvis',layer='buckle',k=0)
    # a short red cloak from the shoulders, pinned with the brooches
    for i in range(7):a=(i-3)*.4;x=math.sin(a)*.2;z=-.075-math.cos(a)*.075;f.path([(x*.8,1.44,z*.85),(x*1.05,1.1,z*1.12),(x*1.2,.8,z*1.3)],[.03,.034,.034],LCLOTH,0x6a1818,'chest',layer='cloak',k=.03,sz=.42)
    P,r=visage(f,o,BLOND,'loose',fem=1,brow=.9,jw=.88,nose=.92,big=1.08,lips=1.05,eye=0x4a6a8a);helm(f,o,P,r,crest=0xa02020,cheek=1)
    return f
# ---- Randi with the spears: she throws from behind the others. Long legs, a lean tanned body, a pelt over the bare shoulders, a horned helmet,
# a leather top and a short loincloth on a broad belt, the shins bound in wraps up to the knee; the spears and the little axe are held in the game
def m_spear():
    f,o=woman(73,tone=0xa8714c,dark=0x80503a,w=.83,arm=.76,b=.6,leg=1.07,sh=.88,head=.94,feet=.86);J=f.J;S,T=o.mat,o.tone
    bust(f,o,.006,1.04)
    # the shape of her: hips wider than the waist, a firm seat, long thighs that narrow to the knee, the line of the belly
    for q in(-1,1):
        f.ell((q*.112,.9,.0),(.06,.1,.085),S,T,'pelvis',k=.05);f.ell((q*.082,.9,-.072),(.07,.08,.06),S,T,'pelvis',k=.04)
        f.ell(J['th'+('L' if q<0 else 'R')]+A(q*.03,-.1,.0),(.07,.15,.072),S,T,'th'+('L' if q<0 else 'R'),k=.04)
        f.ell((q*.042,1.12,.084),(.03,.07,.02),S,T,'spine',k=.02,b1='pelvis',ya=1.02,yb=1.12)
    f.cut('ell',(0,1.16,.112),(.009,.12,.012),k=.006)
    f.cut('ell',(0,1.04,.108),(.006,.007,.006),k=.003)
    # the top: two cups of hard leather tooled with knots, a band under them, straps over the shoulders and round the back
    col=0x5a3a22
    for q in(-1,1):
        f.ell((q*.067,1.313,.093),(.062,.06,.05),LEATHER,col,'chest',layer='bra',k=.008);f.cut('box',(q*.067,1.22,.12),(.08,.05,.06),layer='bra',k=.006)
        f.tor((q*.068,1.318,.142),.024,.0028,GOLD,0xa8844a,'chest',R=rot(1.35,0,0),layer='knot',k=.001);f.ell((q*.068,1.318,.145),(.007,.007,.004),GOLD,0xb89050,'chest',layer='knot',k=0)
        f.path([(q*.07,1.355,.12),(q*.085,1.44,.06),(q*.09,1.46,-.02),(q*.08,1.36,-.1)],[.009]*4,LEATHER,col,'chest',layer='strap',k=.003)
    ring(f,(0,1.258,.0),.128,.112,.011,LEATHER,col,'chest',layer='band',n=18)
    f.box((0,1.3,.128),(.012,.03,.008),LEATHER,col,'chest',layer='bra',r=.004,k=.002)
    # the pelt on the shoulders, over the bare skin, thick behind and on the points of the shoulders
    fur_collar(f,0x7a6650,1.1,open_=.62,back=1.3)
    for q in(-1,1):
        n='L' if q<0 else 'R';c=J['ua'+n]+A(-q*.02,.045,-.01)
        for i in range(7):a=i/7*6.28;f.ell(c+A(math.cos(a)*.04,.01*math.sin(a*2),math.sin(a)*.045),(.034,.03,.032),HAIR,_tone(0x7a6650,.08*math.sin(i*1.7)),'ua'+n,layer='pfur',k=.016)
    # the belt: broad leather sitting low on the hips, a square buckle; under it a band of cloth; the loincloth before and behind, ragged at the end
    ring(f,(0,.985,.005),.168,.13,.02,LEATHER,0x3a2414,'pelvis',layer='belt',n=20,tilt=-.05)
    f.box((0,.99,.137),(.032,.026,.006),GOLD,0x9a8050,'pelvis',layer='buckle',r=.004,k=0);f.box((0,.99,.142),(.022,.016,.004),LEATHER,0x3a2414,'pelvis',layer='buckle',r=.003,k=0)
    for i in range(10):a=i/10*6.2832+.3;f.ell((math.sin(a)*.17,.985,math.cos(a)*.132+.005),(.006,.006,.006),STEEL,0x8a8070,'pelvis',layer='bstud',k=0)
    wear(f,['pelvis'],.007,LEATHER,0x4a3020,'brief',k=.02);f.cut('box',(0,1.12,0),(.4,.14,.3),layer='brief',k=.004);f.cut('box',(0,.8,0),(.4,.07,.3),layer='brief',k=.004)
    for z,s_ in((.14,1),(-.13,-1)):
        f.path([(0,.975,z),(0,.88,z+s_*.022),(0,.78,z+s_*.028),(0,.68,z+s_*.022)],[.07,.058,.045,.03],LEATHER,0x6a4a2e,'pelvis',layer='loin',k=.005,sz=.16,b1='skirt',ya=.95,yb=.66)
    hem(f,'loin',(0,.7,0),(0,1,0),.025,8)
    # a band round the left upper arm, a laced bracer on the right forearm and a plainer one on the left
    ring(f,J['uaR']+f.D['uaR']*.15,.05,.05,.008,LEATHER,0x3a2414,'uaR',layer='arm',n=14)
    bracer(f,'R',0x5a3a20,studs=0xa89878);bracer(f,'L',0x5a3a20,studs=0)
    # bare thighs with a strap high on each; the shins bound from the ankle to over the knee in wraps of cloth, crossed with thongs; a plate on the left knee
    for n in'LR':
        q=-1 if n=='L' else 1;th=J['th'+n]
        ring(f,th+A(q*.012,-.14,.0),.078,.08,.007,LEATHER,0x3a2414,'th'+n,layer='garter',n=16)
        sh=J['sh'+n]
        wear(f,['sh'+n],.02,LCLOTH,0x8a7a60,'shin',k=.03);f.cut('box',(sh[0],.66,sh[2]),(.2,.1,.2),layer='shin',k=.01)
        for i in range(12):
            y=.13+i*.043;r_=.056+.014*min(1,(y-.13)/.22)
            ring(f,(sh[0],y,sh[2]+.006),r_,r_*1.06,.0105,LCLOTH,_tone(0x9a8a70,.07*(-1)**i),'sh'+n if y<.5 else 'th'+n,layer='wrap'+str(i%2),n=18,tilt=.13*(-1)**i)
        for i in range(4):
            y0=.14+i*.11;f.path([(sh[0]-.055,y0,sh[2]+.035),(sh[0],y0+.055,sh[2]+.062),(sh[0]+.055,y0+.11,sh[2]+.035)],[.005]*3,LEATHER,0x3a2414,'sh'+n,layer='thong',k=.002)
            f.path([(sh[0]+.055,y0,sh[2]+.035),(sh[0],y0+.055,sh[2]+.062),(sh[0]-.055,y0+.11,sh[2]+.035)],[.005]*3,LEATHER,0x3a2414,'sh'+n,layer='thong',k=.002)
        wear(f,['ft'+n],.02,LEATHER,0x3a2818,'boot',k=.03);ft=J['ft'+n];f.box(ft+A(q*.006,-.085,.035),(.04,.008,.1),LEATHER,0x24180e,'ft'+n,layer='sole',r=.012,k=.006)
        f.ell(ft+A(q*.004,-.05,.08),(.042,.035,.06),LEATHER,0x3a2818,'ft'+n,layer='toe',k=.02);ring(f,ft+A(0,.02,-.005),.05,.056,.01,HAIR,0x6a5642,'ft'+n,layer='bfur',n=14)
    f.ell(J['shL']+A(0,.03,.07),(.05,.065,.022),STEEL,0x7a7468,'shL',layer='kneep',k=.008);f.ell(J['shL']+A(0,.03,.088),(.02,.03,.008),STEEL,0x9a9488,'shL',layer='kneep',k=.004)
    # the sling on the back that holds the spare spears: a strap from the right shoulder to the left hip, two leather loops
    f.path([(.12,1.44,.07),(.02,1.3,.15),(-.1,1.12,.13),(-.16,1.0,.02)],[.011]*4,LEATHER,0x3a2414,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    f.path([(.12,1.44,-.08),(.0,1.3,-.15),(-.12,1.12,-.13),(-.16,1.0,-.02)],[.011]*4,LEATHER,0x3a2414,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    for y,x in((1.36,.06),(1.08,-.12)):ring(f,(x,y,-.155),.03,.022,.008,LEATHER,0x4a2e18,'chest' if y>1.2 else 'spine',layer='loop',n=10)
    # the face: high cheeks, a straight nose, full lips, long lashes; long dark hair from under the helmet down the back, a lock over the right shoulder
    hair=0x3a2214
    P,r=visage(f,o,hair,'part',fem=1,brow=.9,jw=.84,nose=.9,big=1.0,lips=1.08,eye=0x5a6a3a)
    for i in range(9):
        a=(i-4)*.2;x=math.sin(a)*.085;f.path([P(x,.0,-.08),P(x*1.15,-.12,-.1),A(x*1.4,1.36,-.13-.01*abs(i-4)),A(x*1.5,1.2,-.12)],[.024,.022,.02,.006],HAIR,_tone(hair,.07*math.sin(i*2.1)),'neck',layer='hair'+str(i%2),k=.012,sx=1.4,b1='chest',ya=1.52,yb=1.4)
    f.path([P(.07,-.02,.0),P(.09,-.13,.03),A(.1,1.4,.09),A(.085,1.3,.12)],[.02,.019,.016,.005],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    f.path([P(-.07,-.02,.0),P(-.09,-.12,-.01),A(-.11,1.42,-.04),A(-.1,1.34,-.06)],[.019,.018,.014,.005],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    # the helmet: a round cap with a nasal and a rim of iron, two long horns that go out and turn up
    hy=.034;f.dome(P(0,hy,-.018),r(.104,.1,.116),-.004,STEEL,0x6e6a64,'head',layer='helm',t=.014);ring(f,P(0,hy,-.016),.104*o.head,.118*o.head,.01,STEEL,0x4e4a44,'head',layer='rim',n=24)
    for a in(-.9,0,.9):f.path([P(math.sin(a)*.104,hy+.005,math.cos(a)*.116-.018),P(math.sin(a)*.075,hy+.075,math.cos(a)*.085-.018),P(0,hy+.1,-.018)],[.006,.006,.006],STEEL,0x4e4a44,'head',layer='band',k=.003)
    f.box(P(0,hy-.016,.116),(.0065,.022,.004),STEEL,0x6e6a64,'head',layer='nasal',r=.003,k=.002)
    for q in(-1,1):
        pts=[P(q*(.095+.15*math.sin(t*1.5)**1.2*(1-.35*t)),hy+.04+.25*t*t+.06*t,.0+.04*t) for t in np.linspace(0,1,9)]
        f.path(pts,[.03*(1-t)**.8+.002 for t in np.linspace(0,1,9)],HORN,0xd8ccb0,'head',layer='horn',k=.008)
        f.ell(P(q*.098,hy+.045,.0),(.022,.028,.028),STEEL,0x4e4a44,'head',layer='hbase',k=.004)
    return f
MERCS=dict(m_axe=m_axe,m_shield=m_shield,m_spear=m_spear)
