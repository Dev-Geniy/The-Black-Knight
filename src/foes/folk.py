# ===== the living: the villagers of Solvik. Same body as the dead, but a whole face, clean clothes and a warm skin
from man import *
R0=np.random.RandomState
def face(f,o,beard=0,hair=0x3a2a1c,long=0,brow=1.0,jw=1.0,top=1,cap=1):
    "a living head: eyes that look, lips that close, cheeks that are full"
    S=o.mat;T=o.tone;dk=o.dark;c=f.J['head']+A(0,.075,.01);h=o.head;P=lambda x,y,z:c+A(x,y,z)*h;r=lambda *v:tuple(q*h for q in v)
    f.ell(P(0,.035,-.018),r(.08,.094,.1),S,T,'head',k=.03);f.ell(P(0,-.025,.028),r(.066,.082,.07),S,T,'head',k=.035)
    f.cap(P(-.042,.03,.082),P(.042,.03,.082),.014*h*brow,.014*h*brow,S,T,'head',k=.02)# brow
    f.cap(P(0,.022,.09),P(0,-.018,.106),.0105*h,.0135*h,S,T,'head',k=.012);f.ell(P(0,-.02,.1),r(.017,.012,.012),S,T,'head',k=.01)# nose
    for s in(-1,1):
        f.ell(P(s*.046,-.026,.064),r(.026*jw,.02,.026),S,T,'head',k=.022)# cheek
        f.cut('ell',P(s*.031,.006,.092),r(.019,.013,.02),k=.01*h)
        f.ell(P(s*.031,.004,.079),r(.0135,.0125,.0125),HORN,0xe8e2d4,'head',layer='eye',k=0)
        f.ell(P(s*.031,.004,.0905),r(.0064,.0064,.003),HORN,0x3a2c1e,'head',layer='iris',k=0)
        f.cap(P(s*.016,.0135,.088),P(s*.046,.0135,.086),.0062*h,.006*h,S,T,'head',k=.006)# upper lid
        f.ell(P(s*.08,.0,-.008),r(.01,.027,.018),S,T,'head',R=rot(0,s*.35,s*-.12),k=.01);f.cut('ell',P(s*.088,.002,.0),r(.006,.014,.008),k=.005)# ear
        f.cap(P(s*.02,.03,.094),P(s*.05,.034,.088),.004*h,.0035*h,HAIR,hair,'head',layer='brow',k=.003)
    # mouth: lips closed
    f.cap(P(-.017,-.058,.091),P(.017,-.058,.091),.0048*h,.0048*h,S,0xb88270,'head',layer='lip',k=.006);f.cap(P(-.015,-.066,.089),P(.015,-.066,.089),.0055*h,.0055*h,S,0xb07868,'jaw',layer='lip',k=.006)
    f.path([P(-.064,-.03,-.0),P(-.052,-.09,.03),P(0,-.112,.07),P(.052,-.09,.03),P(.064,-.03,-.0)],[.015*h*jw,.015*h*jw,.017*h*jw,.015*h*jw,.015*h*jw],S,T,'jaw',k=.024,layer='jaw')
    rr=R0(int(hair)%97+3)
    if beard:
        f.ell(P(0,-.084,.06),r(.058,.042*beard,.04),HAIR,hair,'jaw',layer='beard',k=.025);f.ell(P(0,-.06,.04),r(.07,.05,.05),HAIR,hair,'jaw',layer='beard',k=.03)
        f.cut('ell',P(0,-.062,.098),r(.022,.014,.02),layer='beard',k=.006)
        f.cap(P(-.028,-.047,.094),P(0,-.043,.1),.0075*h,.006*h,HAIR,hair,'head',layer='must',k=.006);f.cap(P(0,-.043,.1),P(.028,-.047,.094),.006*h,.0075*h,HAIR,hair,'head',layer='must',k=.006)
    if cap:f.dome(P(0,.048,-.014),r(.088,.1,.104),-.02,HAIR,hair,'head',layer='hair',t=.016);f.cut('ell',P(0,-.005,.108),r(.088,.07,.066),layer='hair',k=.012)
    if top:f.ell(P(0,.085,.01),r(.08,.048,.08),HAIR,hair,'head',layer='hair',k=.03)
    if long:
        f.ell(P(0,-.02,-.075),r(.085,.13,.045),HAIR,hair,'head',layer='hair',k=.04)
        f.path([P(0,-.08,-.1),P(0,-.2,-.12),P(0,-.33,-.11)],[.026,.022,.012],HAIR,hair,'neck',layer='braid',k=.012)
def dressed(f,o,shirt,pants,belt=0x4a3220,boots=0x3a2a1c,sleeve=.85,tunic=.78):
    J=f.J
    wear(f,['pelvis','spine','chest'],.016,LCLOTH,shirt,'shirt');
    f.cut('ell',(0,1.56,.03),(.075,.085,.07),layer='shirt',k=.005)
    skirt(f,tunic-.02,1.02,.2,.15,LCLOTH,shirt,'tail',t=.009,sz=.78)
    for n in'LR':
        wear(f,['ua'+n,'fa'+n],.014,LCLOTH,shirt,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*.3*sleeve/.55,-d,.004,10)
    wear(f,['pelvis','thL','thR','shL','shR'],.012,LCLOTH,pants,'pants',k=.035);f.cut('box',(0,1.2,0),(.4,.18,.3),layer='pants',k=.004)
    for n in'LR':wear(f,['sh'+n,'ft'+n],.012,LEATHER,boots,'boot'+n);hem(f,'boot'+n,J['sh'+n]+A(0,-.2,0),(0,-1,0),.01,6)
    ring(f,(0,1.0,0),.16,.125,.013,LEATHER,belt,'pelvis')
def gown(f,o,dress,apron=None,boots=0x3a2a1c):
    J=f.J
    wear(f,['pelvis','spine','chest'],.015,LCLOTH,dress,'shirt');f.cut('ell',(0,1.56,.04),(.07,.08,.07),layer='shirt',k=.005)
    skirt(f,.12,1.02,.3,.15,LCLOTH,dress,'skirt',t=.01,sz=.82)
    if apron:skirt(f,.3,1.0,.315,.158,LCLOTH,apron,'apron',t=.006,sz=.84);f.cut('box',(0,.6,-.2),(.5,.5,.2),layer='apron',k=.004)
    for n in'LR':wear(f,['ua'+n,'fa'+n],.013,LCLOTH,dress,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*.5,-d,.004,10)
    for n in'LR':wear(f,['ft'+n],.012,LEATHER,boots,'boot'+n)
    ring(f,(0,1.04,0),.145,.115,.01,LEATHER,0x5a3a22,'pelvis')
def folk():
    f=Fig(21);o=man(f,mat=LSKIN,tone=0xb88a6c,dark=0x9a6e58,nohead=1,gaunt=0,claws=0,arm=1.0,w=1.02,spread=.55)
    dressed(f,o,0x7a6a52,0x4a4038);face(f,o,beard=1,hair=0x5a3a22)
    return f
def folkw():
    f=Fig(22);o=man(f,mat=LSKIN,tone=0xc89c80,dark=0xaa7e68,nohead=1,gaunt=0,claws=0,arm=.7,w=.86,sh=.84,spread=.55,b=.7)
    gown(f,o,0x6a4a3a,apron=0xb8a888);face(f,o,hair=0x6a4222,long=1,brow=.8,jw=.8,top=0,cap=0)
    # a kerchief over the hair
    c=f.J['head']+A(0,.075,.01);f.dome(c+A(0,.05,-.02),(.096,.105,.112),.0,LCLOTH,0x9a3a2a,'head',layer='scarf',t=.01);f.cut('ell',c+A(0,-.01,.1),(.09,.08,.07),layer='scarf',k=.01)
    return f
