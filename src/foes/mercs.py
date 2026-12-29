# ===== the hired women of the castle: each wears what her way of fighting asks for. The weapons are not on the body: she holds them in the game
from people import *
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
# ---- Randi with the spears: she throws from behind the others. Light leather, horns on the helmet, wraps on the shins, a quiver of javelins on the back
def m_spear():
    f,o=woman(73,**TAN,w=.86,arm=.8,b=.64,leg=1.04,sh=.86,head=.97);bust(f,o,0,.9);J=f.J
    wear(f,['pelvis','thL','thR','shL','shR'],.009,LCLOTH,0x4a4030,'pants',k=.035);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    wear(f,['spine','chest'],.01,LCLOTH,0x6a5a3a,'shirt');f.cut('ell',(0,1.57,.04),(.08,.09,.08),layer='shirt',k=.005)
    cuirass(f,0x6a4a2a);fur_collar(f,0x8a7a62,.92,open_=.45)
    for n in'LR':bracer(f,n,0x5a3a20,studs=0);wraps(f,n,0xb0a080);wear(f,['ft'+n],.012,LEATHER,0x3a2a1a,'boot'+n)
    # the flap of leather in front and behind, over the trousers
    f.path([(0,1.0,.13),(0,.82,.16),(0,.62,.15)],[.06,.065,.06],LEATHER,0x5a3a20,'pelvis',layer='flap',k=.006,sz=.25,b1='skirt',ya=.95,yb=.62)
    f.path([(0,1.0,-.12),(0,.82,-.15),(0,.64,-.14)],[.06,.065,.06],LEATHER,0x5a3a20,'pelvis',layer='flap',k=.006,sz=.25,b1='skirt',ya=.95,yb=.62)
    ring(f,(0,1.035,0),.15,.118,.014,LEATHER,0x3a2214,'pelvis');f.ell((0,1.035,.125),(.026,.024,.01),BONE,0xd8ccb0,'pelvis',layer='buckle',k=0);knife(f,.14)
    # the quiver: a long case of leather slung across the back, five javelin shafts in it
    f.cap((.16,1.55,-.15),(-.12,.98,-.16),.05,.042,LEATHER,0x4a2e18,'chest',layer='quiver',k=0)
    for i in range(5):x=.15+i*.014-.03;f.cap((x,1.5,-.15-(i%2)*.02),(x+.05,1.86,-.15-(i%2)*.02),.008,.008,WOOD,0x8a6a40,'chest',layer='jav',k=0);f.cap((x+.05,1.86,-.15-(i%2)*.02),(x+.058,1.94,-.15-(i%2)*.02),.012,.001,STEEL,0xb0b6be,'chest',layer='tip',k=0)
    f.path([(.14,1.47,.06),(0,1.28,.14),(-.16,1.04,.06)],[.012]*3,LEATHER,0x3a2214,'chest',layer='strap',k=.004,b1='spine',ya=1.22,yb=1.1)
    P,r=visage(f,o,DARK,'twin',fem=1,brow=.95,jw=.86,nose=.95,big=1.08,lips=1.05,eye=0x5a4a2a);helm(f,o,P,r,col=0x7a7a7a,horns=0xd8ccb0)
    return f
MERCS=dict(m_axe=m_axe,m_shield=m_shield,m_spear=m_spear)
