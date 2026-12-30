from man import *
R0=np.random.RandomState
def spikes(f,pts,col=0xb8b0a0,mat=HORN,r=.02,layer='spike',bone='chest'):
    for a,b in pts:f.cap(a,b,r,.002,mat,col,bone,layer=layer,k=.004)
def walk():
    f=Fig(1);o=man(f,tone=0x7a8468,dark=0x4a4f3c,gaunt=.8);J=f.J
    # the open side with ribs
    f.cut('ell',(.115,1.17,.05),(.06,.085,.07),layer='body',k=.02);f.ell((.075,1.17,.03),(.06,.09,.06),FLESH,0x4a0a0a,'spine',layer='gore',k=.02,b1='chest',ya=1.12,yb=1.24)
    for i in range(4):f.path([(.02,1.225-i*.036,.108),(.085,1.215-i*.038,.088),(.128,1.225-i*.038,.035),(.12,1.24-i*.036,-.03)],[.0085]*4,BONE,0xc8b890,'chest',layer='ribs',k=.004,b1='spine',ya=1.2,yb=1.1)
    # bare bone in the left forearm
    E,H=J['faL'],J['haL'];D=f.D['faL'];m=E+(H-E)*.55;f.cut('ell',m+A(-.012,0,.02),(.024,.07,.028),layer='body',R=axis(D),k=.012);f.cap(E+(H-E)*.25+A(0,0,.004),H,.0105,.01,BONE,0xc8b890,'faL',layer='ribs');f.ell(m,(.016,.07,.016),FLESH,0x4a0a0a,'faL',layer='gore',R=axis(D),k=.01)
    wear(f,['pelvis','spine','chest'],.014,CLOTH,0x6b6250,'shirt');hem(f,'shirt',(0,.9,0),(.1,1,0),.09,10);f.cut('ell',(.13,1.17,.07),(.085,.11,.12),layer='shirt',k=.005);f.cut('ell',(-.02,1.44,.12),(.075,.13,.08),layer='shirt',k=.005);f.cut('ell',(0,1.58,0),(.09,.1,.1),layer='shirt',k=.005)
    for n,t in(('L',.2),('R',.27)):wear(f,['ua'+n,'fa'+n],.017,CLOTH,0x655c4a,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*t,-d,.05,14)
    wear(f,['pelvis','thL','thR','shL','shR'],.013,CLOTH,0x3b3a42,'pants',k=.035);hem(f,'pants',(0,.36,0),(.35,1,0),.09,11);f.cut('box',(0,1.2,0),(.4,.175,.3),layer='pants',k=.004);f.cut('ell',(-.1,.55,.09),(.045,.05,.05),layer='pants',k=.004)
    ring(f,(0,1.0,0),.165,.128,.013,LEATHER,0x4a3220,'pelvis');f.cap((.05,1.0,.13),(.07,.86,.13),.011,.009,LEATHER,0x4a3220,'pelvis',layer='belt',k=.01)
    # the clothes up close: horn buttons down the shirt with the seam beside them, a patch sewn on the knee of the trousers with coarse stitches
    f.cap((-.03,1.36,.15),(-.03,1.06,.142),.0045,.0045,CLOTH,0x4e4636,'spine',b1='chest',ya=1.16,yb=1.3,layer='seam',k=.004)
    for y in(1.34,1.27,1.2,1.13):f.ell((-.016,y,.152-(1.34-y)*.03),(.009,.009,.005),HORN,0x8a7a5a,'spine' if y<1.2 else 'chest',layer='seam',k=0)
    kL=J['thR']+A(.012,-.24,.088);f.ell(kL,(.05,.06,.008),CLOTH,0x5a4a38,'thR',layer='patch',k=.006)
    for i in range(12):a=i/12*6.283;q=kL+A(math.cos(a)*.052,math.sin(a)*.062,.006);f.cap(q-A(math.sin(a)*.008,-math.cos(a)*.008,0),q+A(math.sin(a)*.008,-math.cos(a)*.008,0),.0025,.0025,CLOTH,0x2a2218,'thR',layer='patch',k=0)
    r=R0(3)
    for i in range(34):
        a=r.uniform(-2.6,2.6)+3.14;p=J['head']+A(math.sin(a)*.07,.125+r.uniform(-.03,.045),-.005+math.cos(a)*.085);e=p+A(math.sin(a)*.03,-r.uniform(.09,.24),math.cos(a)*.03-.01);f.path([p,(p+e)/2+A(math.sin(a)*.018,.01,math.cos(a)*.018),e],[.012,.009,.002],HAIR,0x2a241e,'head',layer='hair',k=.012)
    for c,rr in(((-.09,1.3,.12),.09),((.1,1.12,.1),.14),((.0,1.48,.09),.08)):f.spot(c,rr,0x3a0806,.85,.35,.9)
    for n in'LR':f.spot(J['ha'+n]+D*.08,.12,0x380806,.8,.35,.8)
    return f
def run():
    f=Fig(2);o=man(f,tone=0x8f7a6c,dark=0x5a3a34,gaunt=1.15,w=.9,arm=.82,leg=.88,al=1.16,b=.86,claws=.085,jaw=1.15,hands=1.12,eye=0xff3010);J=f.J
    for i in range(11):y=1.56-i*.055;f.cap((0,y,-.075-.018*math.sin(i*.35)-.006),(0,y+.012,-.135-.02*math.sin(i*.33)),.0165,.004,BONE,0xb8a888,'neck' if i<2 else 'chest' if i<6 else 'spine' if i<9 else 'pelvis',layer='spine',k=.004)
    for n in'LR':
        D=f.D['fa'+n];E,H=J['fa'+n],J['ha'+n]
        for i in range(9):
            t=.12+i*.095;c=E+(H-E)*t;f.tor(c,.041-.017*t,.0095,CLOTH,0x8a3026 if i%3 else 0x6a5c4a,'fa'+n,R=axis(D+A(.12*math.sin(i*2),0,.1*math.cos(i*3))),layer='wrap',k=.004)
        for i in range(8):c=J['sh'+n]*(1-i/8)+J['ft'+n]*(i/8)+A(0,-.02,0);f.tor(c,.052-.018*i/8,.0095,CLOTH,0x5c4a3c if i%2 else 0x7a2c24,'sh'+n,R=rot(.1*math.sin(i*2),0,.12*math.cos(i)),layer='wrap',k=.004)
    skirt(f,.62,1.0,.2,.135,CLOTH,0x5c1814,'loin',sz=.72);hem(f,'loin',(0,.69,0),(0,1,0),.13,9);f.cut('box',(.2,.7,0),(.05,.22,.3),layer='loin',R=rot(0,0,.1),k=.004);f.cut('box',(-.2,.7,0),(.05,.22,.3),layer='loin',R=rot(0,0,-.1),k=.004)
    ring(f,(0,.99,0),.143,.112,.014,LEATHER,0x3a261a,'pelvis')
    f.tube((0,1.5,-.01),(0,1.575,.0),.085,.07,CLOTH,0x5c1814,'neck',t=.016,layer='scarf',sz=1.05,k=.02);f.path([(.03,1.53,-.075),(.07,1.42,-.13),(.05,1.26,-.17),(.09,1.1,-.19)],[.022,.03,.026,.006],CLOTH,0x5c1814,'chest',sz=.4,layer='scarf',k=.02)
    h=J['head'];f.tor(h+A(0,.105,.0),.083,.014,CLOTH,0x5a1512,'head',R=rot(.15,0,.1),layer='wrap2',k=.004);f.tor(h+A(0,.13,-.005),.077,.013,CLOTH,0x74201a,'head',R=rot(.2,0,-.08),layer='wrap2',k=.004)
    f.spot(h+A(0,-.01,.09),.09,0x4a0806,.9,.3,.8);f.spot((0,1.3,.1),.16,0x4a0a08,.6,.4,1)
    for n in'LR':f.spot(J['ha'+n],.14,0x420806,.85,.3,.8)
    return f
def helm(f,o,c0=0x7d828c,eye=0xff3a10,crest=0,horn=0):
    c=f.J['head']+A(0,.07,.005);h='head'
    f.ell(c+A(0,.03,-.008),(.102,.118,.122),IRON,c0,h,layer='helm',k=.01);f.cap(c+A(0,-.03,.02),c+A(0,-.1,.03),.095,.082,IRON,c0,h,layer='helm',k=.03,sz=1.1);f.cut('ell',c+A(0,-.02,.0),(.088,.12,.105),layer='helm',k=.004);f.cut('box',c+A(0,-.19,0),(.2,.06,.2),layer='helm',k=.006)
    f.cap(c+A(0,.13,.07),c+A(0,-.1,.142),.014,.02,IRON,c0,h,layer='helm',k=.012);f.cap(c+A(0,.155,.06),c+A(0,.12,-.115),.013,.013,IRON,c0,h,layer='helm',k=.012)
    for s in(-1,1):
        f.cut('box',c+A(s*.047,.012,.12),(.033,.0085,.06),R=rot(0,0,s*.12),layer='helm',k=.003);f.cap(c+A(s*.012,.03,.137),c+A(s*.085,.04,.095),.0085,.008,IRON,c0,h,layer='helm',k=.004);f.ell(c+A(s*.04,.01,.092),(.02,.011,.008),GLOW,eye,h,layer='eye',k=0)
        for i in range(4):f.cut('ell',c+A(s*.035,-.045-.018*i,.135),(.007,.005,.05),layer='helm',k=.002)
        for i in range(3):f.ell(c+A(s*.1,.035-.05*i,.02-.005*i),(.0095,.0095,.0095),IRON,0xa08850,h,layer='rivet',k=0)
        if horn:
            for i in range(7):
                q=lambda t:c+A(s*(.085+.16*math.sin(t*1.7)),.07+.21*t*t,-.0+.07*t);a=i/7;b=(i+1)/7;f.cap(q(a),q(b),(.032-.029*a)*horn,(.032-.029*b)*horn,HORN,0x5a4c3a,h,layer='horn',k=.006)
    f.ell(c+A(0,.0,.0),(.09,.11,.105),IRON,0x0a0808,h,layer='dark',k=0)
    if crest:
        for i in range(12):a=i/11*2.3-.2;p=c+A(0,.03+.125*math.cos(a-.35),-.01-.13*math.sin(a-.35));f.cap(p,p+A(0,.075*math.cos(a-.6),-.085*math.sin(a-.2)-.02),.017,.004,HAIR,crest,h,layer='crest',k=.014)
def plates(f,o,c0,trim,layer='plate',th=.022):
    J=f.J;w=o.w
    wear(f,['spine','chest'],th,IRON,c0,layer,k=.06);f.cut('box',(0,.96,0),(.4,.085,.4),layer=layer,k=.006);f.cut('ell',(0,1.56,0),(.1*w,.1,.1),layer=layer,k=.006)
    for n,s in(('L',-1),('R',1)):f.cut('ell',J['ua'+n]+A(s*.05,-.01,0),(.075*o.arm,.085*o.arm,.085*o.arm),layer=layer,k=.006)
    f.cap((0,1.42,.1*w+th),(0,1.1,.115*w+th),.012,.018,IRON,c0,'chest',layer=layer,k=.03,b1='spine',ya=1.2,yb=1.1)
    for i in range(3):ring(f,(0,1.02-i*.042,0),.155*w+i*.012+th*.6,.118*w+i*.012+th*.6,.024,IRON,c0,'pelvis' if i else 'spine',layer=layer+'f',k=.004)
    ring(f,(0,1.475,-.005),.112*w,.092*w,.0125,GOLD if trim==1 else IRON,0xa8803a if trim==1 else trim,'chest',layer='trim')
    # rivets along the upper lame over the belly and round the collar
    for i in range(11):a_=(i-5)*.24;f.ell((math.sin(a_)*(.155*w+th*.6+.022),1.02,math.cos(a_)*(.118*w+th*.6+.022)),(.0085,.0085,.0085),IRON,0x9a948c,'spine',layer=layer+'f',k=0)
    for i in range(7):a_=(i-3)*.32;f.ell((math.sin(a_)*(.112*w+.012),1.475,-.005+math.cos(a_)*(.092*w+.012)),(.007,.007,.007),IRON,0x9a948c,'chest',layer='trim',k=0)
    for n,s in(('L',-1),('R',1)):
        a=o.arm;D=f.D['ua'+n];U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];K,An=J['sh'+n],J['ft'+n];R=axis(-D)@rot(0,0,s*.35)
        for i in range(3):f.dome(U+D*(.0+.045*i)+A(s*.012,.012,0),(.093*a+.004-.006*i,.09*a,.094*a),.012*a,IRON,c0,'ua'+n,R=R,t=.009,layer='pau%d'%i+n)
        f.ell(U+A(s*.05,.055*a,.03),(.013,.013,.013),IRON,0xb09050,'ua'+n,layer='rivet',k=0)
        f.cap(E+D*.05,H-D*.02,.055*a,.041*a,IRON,c0,'fa'+n,layer='vam'+n,sz=1.05);f.tor(H-D*.02,.042*a,.008,IRON,trim if trim!=1 else 0xa8803a,'fa'+n,R=axis(D),layer='vam'+n,k=.006);f.ell(E-A(0,0,.02),(.052*a,.05*a,.055*a),IRON,c0,'fa'+n,layer='vam'+n,k=.012);f.cap(E-A(0,0,.06*a),E-A(-s*.03,-.0,.11*a),.018,.004,IRON,c0,'fa'+n,layer='vam'+n,k=.008)
        l=o.leg;f.cap(K+A(0,-.03,.004),An+A(0,.05,0),.062*l,.046*l,IRON,c0,'sh'+n,layer='gre'+n,k=.01,sz=1.08);f.cap(K+A(0,-.05,.055*l),An+A(0,.06,.045*l),.011,.009,IRON,c0,'sh'+n,layer='gre'+n,k=.02);f.ell(K+A(0,.006,.028),(.058*l,.062*l,.05*l),IRON,c0,'sh'+n,layer='gre'+n,k=.01);f.cap(K+A(0,.01,.07),K+A(0,.02,.105),.02,.004,IRON,c0,'sh'+n,layer='gre'+n,k=.01)
        f.ell(J['th'+n]+A(s*.03,-.17,.025),(.082*l,.15,.082*l),IRON,c0,'th'+n,layer='cui'+n);f.cut('box',J['th'+n]+A(0,-.02,0),(.2,.055,.2),layer='cui'+n);f.cut('box',J['th'+n]+A(-s*.115,-.17,0),(.05,.3,.2),layer='cui'+n)
        for i in range(4):f.ell(An+A(s*.006,-.03-.012*i,.01+.036*i),(.05*l,.036-.003*i,.036),IRON,c0,'ft'+n,layer='sab',k=.004)
        f.ell(H+D*.045,(.036*a**.6,.045,.052*a**.6),IRON,c0,'ha'+n,R=axis(D),layer='gau',k=.004)
def armor():
    f=Fig(3);o=man(f,tone=0x5c6652,dark=0x3a4234,nohead=1,w=1.08,b=1.1,arm=1.12,leg=1.1,claws=.03);f.ell((0,1.62,.0),(.05,.08,.05),SKIN,0x3a4234,'neck',k=.02)
    plates(f,o,0x6c727c,1);helm(f,o,0x767c86,crest=0x5a1414)
    skirt(f,.6,.97,.235,.17,CLOTH,0x4e1414,'tab',sz=.85);hem(f,'tab',(0,.66,0),(.12,1,0),.12,9)
    for s in(-1,1):f.cut('box',(s*.25,.7,0),(.085,.25,.4),layer='tab',R=rot(0,0,s*.12),k=.004)
    wear(f,['thL','thR','uaL','uaR'],.012,IRON,0x3c3e42,'mail',k=.02)
    # a sword stuck in him from behind
    f.box((.07,1.27,.24),(.018,.004,.16),IRON,0x8a8e96,'chest',R=rot(1.5708,0,.3)@rot(0,0,0),r=.002,layer='blade');f.cap((.07,1.27,-.12),(.07,1.3,-.36),.012,.012,LEATHER,0x3a2418,'chest',layer='hilt');f.cap((-.02,1.29,-.2),(.16,1.285,-.2),.012,.012,IRON,0x8a7440,'chest',layer='hilt',k=.01);f.ell((.07,1.305,-.38),(.022,.022,.022),IRON,0x8a7440,'chest',layer='hilt',k=.004)
    f.spot((.07,1.27,.13),.1,0x2c0505,.9,.3,.8);return f
def brute():
    f=Fig(4);o=man(f,tone=0x86806a,dark=0x5a4a40,w=1.5,b=2.0,arm=2.15,leg=1.65,belly=.1,gaunt=0,head=.86,sh=1.12,hands=1.75,feet=1.35,claws=.03,al=1.12,jaw=1.35,spread=.72,eye=0xffa020);J=f.J
    # stitches
    r=R0(5)
    for (a,b,bn) in(((-.2,1.42,.13),(.02,1.12,.255),'chest'),((.05,1.36,.17),(.24,1.18,.13),'chest'),((-.02,1.05,.26),(.17,.98,.19),'spine')):
        a=A(*a);b=A(*b)
        f.cap(a,b,.006,.006,FLESH,0x4a0a0a,bn,layer='stitch');n=8
        for i in range(n):p=a+(b-a)*((i+.5)/n);f.cap(p+A(-.022,-.018,.004),p+A(.022,.018,.004),.0045,.0045,LEATHER,0x14100c,bn,layer='stitch')
    # apron of a butcher
    f.box((0,.86,.2),(.15,.24,.008),LEATHER,0x4a2c1c,'pelvis',r=.006,bend=2.0,layer='apron',b1='skirt',ya=.95,yb=.65);hem(f,'apron',(0,.66,0),(.1,1,0),.05,11);f.spot((0,.85,.22),.2,0x330604,.9,.35,1)
    ring(f,(0,1.0,.02),.262,.24,.026,LEATHER,0x33200f,'pelvis',n=20);f.box((0,1.0,.275),(.045,.036,.014),IRON,0x9a8450,'pelvis',r=.008,layer='buckle')
    wear(f,['pelvis','thL','thR'],.014,CLOTH,0x3a3026,'pants');hem(f,'pants',(0,.55,0),(0,1,0),.08,9);f.cut('box',(0,1.17,0),(.6,.17,.5),layer='pants',k=.004)
    # chains across the chest, iron on the fists
    n=26
    for i in range(n):
        t=i/(n-1);a=t*6.283;p=A(.3*math.sin(a),1.29+.17*math.sin(a+.5),.02+.215*math.cos(a)*(1 if math.cos(a)>0 else .8));f.tor(p,.021,.0068,IRON,0x74706a,'chest',R=rot(1.57*(i%2),a,.6),layer='chain',k=0,sx=1.2)
    for N,s in(('L',-1),('R',1)):
        D=f.D['fa'+N];E,H=J['fa'+N],J['ha'+N]
        for i in range(3):c=E+(H-E)*(.35+.22*i);f.tor(c,.074-.008*i,.018,IRON,0x5f5c5a,'fa'+N,R=axis(D),layer='cuff',k=.004)
        for i in range(4):c=E+(H-E)*.35;q=axis(D)@A(math.sin(i*1.57+.8),0,math.cos(i*1.57+.8));f.cap(c+q*.075,c+q*.135,.018,.002,IRON,0x8a8680,'fa'+N,layer='cuff',k=.004)
        for i in range(3):p=J['ua'+N]+A(s*(.0+.05*i),.115-.03*i,-.01);f.cap(p,p+A(s*(.03+.05*i),.13-.02*i,-.02),.03,.003,HORN,0xb8a884,'ua'+N,layer='spk',k=.008)
    f.spot(J['jaw']+A(0,-.04,.08),.1,0x3a0806,.9,.3,.8);return f
def bomber():
    f=Fig(5);o=man(f,tone=0x6e5a48,dark=0x3a2a22,gaunt=.7,w=1.04,eye=0xffc030);J=f.J
    wear(f,['spine','chest','pelvis'],.016,LEATHER,0x5a3418,'vest');hem(f,'vest',(0,.9,0),(0,1,0),.04,12);f.cut('ell',(0,1.45,.13),(.06,.2,.09),layer='vest',k=.006)
    for n in'LR':f.cut('ell',J['ua'+n],(.085,.085,.085),layer='vest',k=.006)
    wear(f,['thL','thR','shL','shR'],.015,CLOTH,0x3a2e22,'pants',k=.03);hem(f,'pants',(0,.3,0),(-.2,1,0),.06,11);f.cut('box',(0,1.1,0),(.4,.19,.3),layer='pants',k=.004)
    # a keg on the back with burning fuses
    c=A(0,1.28,-.265);f.cap(c-A(0,.17,0),c+A(0,.17,0),.118,.118,WOOD,0x6a4426,'chest',layer='keg');f.cut('box',c+A(0,.25,0),(.3,.06,.3),layer='keg');f.cut('box',c-A(0,.25,0),(.3,.06,.3),layer='keg')
    for y in(-.15,-.05,.05,.15):f.tor(c+A(0,y,0),.12,.011,IRON,0x4c4844,'chest',layer='hoop')
    f.cap(c+A(0,.19,0),c+A(.03,.29,-.01),.012,.008,CLOTH,0xa08858,'chest',layer='fuse');f.ell(c+A(.032,.3,-.01),(.022,.03,.022),GLOW,0xffb040,'chest',layer='eye',k=0);f.box(c+A(0,0,-.118),(.05,.05,.008),CLOTH,0xa89468,'chest',r=.004,layer='tag');f.spot(c+A(0,0,-.13),.035,0x080606,1,.8,.15)
    for s in(-1,1):f.path([(s*.09,1.47,-.12),(s*.1,1.49,-.02),(s*.105,1.4,.105),(s*.08,1.15,.13),(s*.1,1.12,-.13)],[.017]*5,LEATHER,0x38200f,'chest',layer='strap',k=.01)
    for i in range(6):
        a=(i-2.5)*.36;p=A(math.sin(a)*.172,1.09,math.cos(a)*.137+.02);f.cone(p-A(0,.075,0),p+A(0,.075,0),.022,.022,CLOTH,0xa82a1c,'spine',layer='tnt',rd=.003);f.tor(p+A(0,.02,0),.023,.005,LEATHER,0x2a1a10,'spine',layer='tntb');f.path([p+A(0,.075,0),p+A(.01,.1,.01),p+A(.0,.115,.02)],[.004]*3,CLOTH,0xb8a070,'spine',layer='tntb')
    ring(f,(0,1.09,.0),.17,.135,.012,LEATHER,0x38200f,'spine',layer='strap')
    # brass rivets where the straps cross the chest and a buckle on the belt of charges
    for s_ in(-1,1):
        for q in((s_*.105,1.4,.118),(s_*.094,1.27,.137),(s_*.08,1.15,.143)):f.ell(q,(.0085,.0085,.005),IRON,0xb08840,'chest',layer='rivet',k=0)
    f.box((0,1.09,.152),(.032,.026,.006),IRON,0xa07a3a,'spine',r=.003,layer='rivet');f.box((0,1.09,.158),(.02,.014,.004),IRON,0x2a2420,'spine',r=.002,layer='rivet')
    h=J['head']+A(0,.08,.005);f.ell(h+A(0,.045,-.02),(.09,.09,.11),LEATHER,0x4a2c18,'head',layer='cap');f.cut('box',h+A(0,-.03,.09),(.2,.075,.09),layer='cap',R=rot(-.25),k=.006);f.cut('box',h+A(0,-.13,0),(.2,.1,.2),layer='cap',k=.006)
    for s in(-1,1):f.tor(h+A(s*.034,.055,.092),.026,.0095,IRON,0xa07a3a,'head',R=rot(1.35,0,0)@rot(0,0,0),layer='gog');f.ell(h+A(s*.034,.055,.088),(.024,.024,.012),SCALE,0x2a5a50,'head',layer='lens');f.cap(h+A(s*.045,-.0,.07),h+A(s*.075,-.09,.02),.016,.012,LEATHER,0x4a2c18,'head',layer='cap')
    f.tor(h+A(0,.05,-.012),.095,.01,LEATHER,0x2a180c,'head',R=rot(.1),layer='gog')
    for p,q in(((0,1.35,.1),.2),(J['haR'],.13),(J['haL'],.13),((0,1.66,.08),.07)):f.spot(p,q,0x0c0908,.7,.9,1)
    return f
def gold():
    f=Fig(6);o=man(f,mat=GOLD,tone=0xe0a83a,dark=0xc08a24,gaunt=1.0,eye=0x60ffe0,teeth=0xffe090,claws=.04);J=f.J
    f.tor(J['head']+A(0,.15,-.005),.083,.013,GOLD,0xffc860,'head',R=rot(.1),layer='crown')
    for i in range(8):a=i/8*6.283;p=J['head']+A(math.sin(a)*.083,.155,-.005+math.cos(a)*.083);f.cap(p,p+A(math.sin(a)*.012,.07 if i%2 else .045,math.cos(a)*.012),.014,.004,GOLD,0xffc860,'head',layer='crown',k=.01);f.ell(p+A(math.sin(a)*.012,0,math.cos(a)*.012),(.0095,.0095,.0095),GLOW if i%2 else SCALE,0x40ffd0 if i%2 else 0x8a1020,'head',layer='gem',k=0)
    skirt(f,.52,1.0,.24,.145,CLOTH,0x4a1036,'robe',sz=.78);hem(f,'robe',(0,.58,0),(0,1,0),.1,9);f.cut('ell',(0,.6,.2),(.06,.3,.15),layer='robe',k=.004)
    ring(f,(0,1.0,0),.16,.125,.02,GOLD,0xffc860,'pelvis')
    # coins hang from the belt, gold rings on the wrists and above the elbows
    for i in range(11):a=(i-5)*.27;f.ell((math.sin(a)*.168,.962,math.cos(a)*.133),(.017,.017,.004),GOLD,0xffd070,'pelvis',R=rot(0,a,0),layer='coins',k=0)
    for n in'LR':
        D=f.D['fa'+n];f.tor(J['ha'+n]-D*.035,.032,.008,GOLD,0xffc860,'fa'+n,R=axis(D),layer='crown');f.tor(J['ha'+n]-D*.06,.034,.006,GOLD,0xffc860,'fa'+n,R=axis(D),layer='crown')
        D=f.D['ua'+n];f.tor(J['fa'+n]-D*.07,.045,.008,GOLD,0xffc860,'ua'+n,R=axis(D),layer='crown')
    r=R0(2)
    for k in range(3):
        for i in range(15):a=(i-7)*.2;p=A(math.sin(a)*(.13+.02*k),1.44-.035*k-(.09+.03*k)*math.cos(a)**2,.03+math.cos(a)*(.095+.012*k));f.ell(p,(.018,.018,.006),GOLD,0xffd070,'chest',R=rot(r.uniform(-.4,.4),a,r.uniform(-.5,.5)),layer='coins',k=0)
    # a sack of treasure on the back
    f.ell((0,1.22,-.24),(.16,.19,.13),CLOTH,0x6a5236,'chest',layer='sack',k=.03);f.cap((0,1.38,-.2),(.02,1.48,-.17),.05,.075,CLOTH,0x6a5236,'chest',layer='sack',k=.04);f.tor((0,1.405,-.195),.055,.01,LEATHER,0x3a2414,'chest',layer='belt')
    for i in range(16):f.ell((r.uniform(-.07,.09),1.49+r.uniform(-.02,.05),-.17+r.uniform(-.06,.05)),(.02,.02,.007),GOLD,0xffd070,'chest',R=rot(r.uniform(-2,2),r.uniform(-2,2),0),layer='coins',k=0)
    return f
def shaman():
    f=Fig(7);o=man(f,tone=0x647058,dark=0x3e4636,nohead=1,gaunt=1.0,arm=.85,claws=.07,hands=1.1);J=f.J
    skirt(f,.06,1.1,.33,.15,CLOTH,0x33254a,'robe',sz=.86,t=.011);hem(f,'robe',(0,.13,0),(0,1,0),.1,8);f.cut('box',(0,.4,.3),(.04,.42,.2),layer='robe',R=rot(0,0,.03),k=.004)
    skirt(f,.3,1.02,.3,.18,LEATHER,0x4a3626,'over',sz=.84,t=.009);hem(f,'over',(0,.42,0),(.25,1,0),.12,10);f.cut('box',(0,.6,.3),(.13,.5,.24),layer='over',k=.004)
    wear(f,['spine','chest','pelvis'],.02,CLOTH,0x33254a,'top')
    for n in'LR':
        D=f.D['fa'+n];E,H=J['fa'+n],J['ha'+n];wear(f,['ua'+n],.016,CLOTH,0x36264a,'sl'+n);f.tube(E-D*.04,H-D*.02,.05,.098,CLOTH,0x33254a,'fa'+n,t=.009,layer='sv'+n);hem(f,'sv'+n,H-D*.05,-D,.05,13)
    # mantle of feathers
    r=R0(4)
    for k in range(3):
        for i in range(22):
            a=i/22*6.283+k*.14;p=A(math.sin(a)*(.1+.045*k),1.53-.035*k,-.01+math.cos(a)*(.085+.035*k));q=p+A(math.sin(a)*.1,-.1-.03*r.rand(),math.cos(a)*.085);f.cap(p,q,.022,.009,HAIR,(0x1c1a22,0x2e2436,0x15131a)[k],'chest',sz=.35,layer='fea%d'%k,k=.004)
    # the skull of a stag for a face
    c=J['head']+A(0,.07,.03);hd='head';b=0xd8ccaa
    f.ell(c+A(0,.03,-.03),(.082,.08,.1),BONE,b,hd,layer='mask',k=.02);f.cap(c+A(0,.02,.05),c+A(0,-.115,.17),.05,.026,BONE,b,hd,layer='mask',k=.03);f.cut('ell',c+A(0,-.12,.185),(.016,.022,.03),layer='mask',k=.006)
    for s in(-1,1):
        f.cut('ell',c+A(s*.05,.02,.06),(.026,.022,.03),layer='mask',k=.01);f.ell(c+A(s*.043,.018,.05),(.013,.013,.013),GLOW,0xb060ff,hd,layer='eye',k=0);f.spot(c+A(s*.05,.02,.06),.034,0x080408,.95,.9,.1);f.cap(c+A(s*.05,-.0,.07),c+A(s*.03,-.1,.15),.012,.01,BONE,b,hd,layer='mask',k=.012)
        P=[c+A(s*.045,.09,-.03),c+A(s*.13,.2,-.07),c+A(s*.2,.33,-.05),c+A(s*.19,.47,.0)];f.path(P,[.021,.018,.014,.004],HORN,0x6a543c,hd,layer='ant',k=.01)
        for a_,d in((1,(.02,.13,.08)),(1,(.12,.05,-.03)),(2,(.11,.08,.03)),(2,(-.03,.1,.09))):f.path([P[a_],P[a_]+A(s*d[0]*.6,d[1]*.5,d[2]*.6),P[a_]+A(s*d[0],d[1],d[2])],[.014,.011,.003],HORN,0x6a543c,hd,layer='ant',k=.008)
        for i in range(4):f.cap(c+A(s*.018,-.105-.0,.15-.018*i),c+A(s*.018,-.128,.15-.018*i),.006,.004,HORN,0xc8bc94,hd,layer='tee',k=0)
    f.dome(c+A(0,.0,-.045),(.125,.17,.135),-.14,CLOTH,0x2a1c3a,hd,layer='hood',t=.012);f.cut('ell',c+A(0,-.02,.1),(.1,.15,.12),layer='hood',k=.01);f.cap((0,1.6,-.05),(0,1.47,-.07),.09,.13,CLOTH,0x2a1c3a,'neck',layer='hood',k=.05)
    f.ell(c,(.07,.1,.07),SKIN,0x15100f,hd,layer='dark',k=0)
    for i in range(9):a=(i-4)*.27;p=A(math.sin(a)*.17,1.38-.08*math.cos(a),.05+math.cos(a)*.135);skull(f,p,.3,'chest',layer='neckl',jaw=False,k=.004,R=rot(0,a,0)) if i%2==0 else f.cap(p,p-A(0,.05,0),.008,.004,BONE,0xc8b890,'chest',layer='neckl2')
    # a bone disc on a cord with a glowing rune, and strings of beads under the necklace
    f.path([A(-.05,1.33,.128),A(0,1.24,.15),A(.05,1.33,.128)],[.003]*3,LEATHER,0x2a1a10,'chest',layer='pend',k=0);f.ell((0,1.22,.152),(.032,.034,.007),BONE,0xd8ccaa,'chest',layer='pend',k=0)
    for q in(((-.012,1.235),(.012,1.205)),((.012,1.235),(-.012,1.205)),((0,1.24),(0,1.2))):f.cap(A(q[0][0],q[0][1],.159),A(q[1][0],q[1][1],.159),.003,.003,GLOW,0xb060ff,'chest',layer='eye',k=0)
    for i in range(13):a=(i-6)*.2;f.ell(A(math.sin(a)*.15,1.29-.07*math.cos(a)**2,.06+math.cos(a)*.11),(.008,.008,.008),SCALE,(0x6a2a8a,0xc8b890,0x2a1a3a)[i%3],'chest',layer='bead',k=0)
    # the staff, held in the right hand
    f.par[18]=11;H=J['haR']+f.D['haR']*.075;J['e0']=H;up=A(0,1,0);T=.66
    f.path([H+A(0,-.92,0),H+A(.01,-.4,.0),H+A(-.008,.1,.005),H+A(.0,.75,.0)],[.016,.019,.018,.022],WOOD,0x4a3420,'e0',layer='staff',k=.01)
    for i in range(5):a=i*1.257;q=lambda t:H+A(math.sin(a+t)*.075*math.sin(t*2.4+.3),.75+.2*t,math.cos(a+t)*.075*math.sin(t*2.4+.3));f.path([q(0),q(.35),q(.7),q(1.05)],[.016,.014,.011,.003],WOOD,0x3a2818,'e0',layer='staff',k=.008)
    f.ell(H+A(0,.86,0),(.038,.062,.038),GLOW,0xa050ff,'e0',layer='eye',k=0)
    for i in range(3):f.cap(H+A(.02*(i-1),.68,.02),H+A(.05*(i-1),.5-.03*i,.03),.004,.004,LEATHER,0x2a1c10,'e0',layer='str');f.cap(H+A(.05*(i-1),.5-.03*i,.03),H+A(.055*(i-1),.4-.03*i,.03),.018,.004,HAIR,0x1a1820,'e0',sz=.4,layer='str')
    return f
def flyer():
    f=Fig(8);o=man(f,tone=0x6a4a5c,dark=0x3a2432,gaunt=1.1,w=.92,arm=.85,leg=.86,claws=.08,jaw=1.1,eye=0xffb020,hands=1.1,feet=1.15,al=1.05);J=f.J;hd=J['head']
    for s in(-1,1):
        for i in range(6):q=lambda t:hd+A(s*(.05+.07*math.sin(t*2)),.14+.2*t,.02-.13*t*t);f.cap(q(i/6),q((i+1)/6),.02-.017*i/6,.02-.017*(i+1)/6,HORN,0x1e1618,'head',layer='horn',k=.004)
        f.path([hd+A(s*.075,.075,-.0),hd+A(s*.14,.11,-.04),hd+A(s*.19,.17,-.08)],[.03,.022,.003],SKIN,0x6a4a5c,'head',sz=.35,k=.015)
    for i in range(12):y=1.6-i*.055;f.cap((0,y,-.08),(0,y+.02,-.13),.014,.003,HORN,0x1e1618,'neck' if i<2 else 'chest' if i<7 else 'spine',layer='ridge',k=.004)
    # wings: arm, long fingers and skin between them
    for n,s in(('L',-1),('R',1)):
        a,b=('e0','e1') if s<0 else('e2','e3');i0=18 if s<0 else 20;f.par[i0+1]=i0;S0=A(s*.07,1.42,-.1);S1=S0+A(s*.42,.3,-.06);S2=S1+A(s*.42,-.02,-.02);J[a]=S0;J[b]=S1
        f.cap(S0,S1,.036,.024,SKIN,0x55384a,a,layer='wing',k=.02);f.ell(S0+A(s*.08,.05,0),(.06,.05,.045),SKIN,0x55384a,a,layer='wing',k=.03);f.cap(S1,S1+A(s*-.02,.13,.03),.016,.002,HORN,0x1e1618,b,layer='wclaw')
        tips=[S2+A(s*.36,-.1,0),S2+A(s*.2,-.5,-.01),S1+A(s*.16,-.78,-.02),S1+A(s*-.16,-.8,.0)]
        f.path([S1,S2,tips[0]],[.02,.015,.003],SKIN,0x4a303e,b,layer='wing',k=.008)
        for t in tips[1:3]:f.path([S1,(S1+t)/2+A(s*.05,.05,0),t],[.017,.012,.003],SKIN,0x4a303e,b,layer='wing',k=.008)
        f.path([S1,(S1+tips[3])/2+A(s*.02,0,0),tips[3]],[.015,.011,.003],SKIN,0x4a303e,a,layer='wing',k=.008)
        # the membrane as a fan of thin plates with a scalloped edge
        def sail(p,q,r_,bn,b1=None):
            m=8
            for i in range(m):
                t=(i+.5)/m;e=q+(r_-q)*t;sc=1-.16*math.sin(t*math.pi);e=p+(e-p)*sc;f.cap(p+(e-p)*.04,e,.012,.5*np.linalg.norm(r_-q)/m*1.25,MEMB,0x7a2830,bn,sz=.0065/.03,layer='mem',k=.012)
        sail(S1,tips[0],tips[1],b);sail(S1,tips[1],tips[2],b);sail(S1,tips[2],tips[3],b);sail(S1,tips[3],A(s*.09,1.02,-.09),a);sail(S1,A(s*.09,1.02,-.09),S0+A(0,-.05,0),a)
    f.path([(0,.92,-.09),(0,.75,-.24),(0,.55,-.34),(0,.42,-.5)],[.04,.028,.018,.008],SKIN,0x55384a,'pelvis',k=.03);f.cap((0,.42,-.5),(0,.4,-.62),.03,.002,HORN,0x1e1618,'pelvis',sz=.3,layer='ridge')
    skirt(f,.62,.98,.19,.135,LEATHER,0x2a1a18,'loin',sz=.75);hem(f,'loin',(0,.72,0),(0,1,0),.12,10);f.spot(hd+A(0,-.01,.09),.08,0x3a0608,.9,.3,.8);return f
def spit():
    f=Fig(9);o=man(f,tone=0x6e7a4a,dark=0x444e2c,w=1.18,b=1.25,arm=.92,leg=1.05,belly=.13,gaunt=0,head=1.12,jaw=1.5,claws=.05,eye=0xe8ff40,feet=1.2);J=f.J;r=R0(7)
    # sacs that glow from within
    f.ell((0,1.1,.235),(.15,.165,.1),SLIME,0x6e9c24,'spine',layer='sac',k=.03,b1='chest',ya=1.12,yb=1.3)
    for i in range(22):
        a=r.uniform(-1.25,1.25);y=r.uniform(.94,1.4);p=A(math.sin(a)*.21,y,.06+math.cos(a)*(.2 if y<1.25 else .1));q=r.uniform(.016,.04);f.ell(p,(q,q,q),SLIME,0x9cc038,'chest' if y>1.22 else 'spine',layer='sac',k=.02)
    f.ell(J['neck']+A(0,.0,.09),(.085,.075,.07),SLIME,0x7aa828,'neck',layer='sac2',k=.02)
    for i in range(46):
        a=r.uniform(0,6.28);y=r.uniform(.8,1.5);q=r.uniform(.008,.022);w=.2 if y<1.3 else .17;f.ell((math.sin(a)*w,y,-.02+math.cos(a)*.13),(q,q,q),SKIN,0x98a858,'chest' if y>1.22 else 'spine' if y>1.02 else 'pelvis',k=.012)
    for i in range(9):
        a=(i-4)*.35;p=J['neck']+A(math.sin(a)*.12,-.02,-.05-math.cos(a)*.05);f.path([p,p+A(math.sin(a)*.05,.06,-.06),p+A(math.sin(a)*.09,.05,-.13)],[.022,.016,.003],SKIN,0x5a6a30,'chest',k=.015)
    h=J['head'];f.path([h+A(-.03,-.05,.1),h+A(-.034,-.11,.12),h+A(-.03,-.17,.115)],[.009,.007,.01],SLIME,0xb0ff40,'jaw',layer='drip',k=.006);f.path([h+A(.02,-.05,.11),h+A(.022,-.13,.125)],[.008,.009],SLIME,0xb0ff40,'jaw',layer='drip',k=.006)
    f.spot(h+A(0,-.02,.1),.06,0x9ae030,.7,.1,.7);wear(f,['pelvis','thL','thR'],.014,CLOTH,0x3c3a22,'pants');hem(f,'pants',(0,.6,0),(.2,1,0),.09,10);f.cut('box',(0,1.13,0),(.5,.17,.4),layer='pants',k=.004);return f
def ram():
    f=Fig(10);o=man(f,tone=0x74705c,dark=0x4a443a,w=1.55,b=1.95,arm=1.95,leg=1.75,belly=.06,gaunt=0,nohead=1,sh=1.1,hands=1.7,feet=1.4,claws=.03,spread=.66,al=1.1);J=f.J
    f.cap((0,1.45,0),(0,1.62,.02),.1,.08,SKIN,0x74705c,'neck',k=.05);plates(f,O(o,w=1.52,arm=1.75,leg=1.55),0x5a5652,0x8a6a40,th=.02);helm(f,o,0x5c5854,eye=0xff8020,horn=1.5)
    wear(f,['pelvis','thL','thR'],.016,CLOTH,0x2e2822,'pants');f.cut('box',(0,1.17,0),(.6,.17,.5),layer='pants',k=.004)
    f.par[18]=2;c=A(0,1.12,.42);J['e0']=c;z=A(0,0,1)
    f.cap(c-z*.62,c+z*.62,.125,.13,WOOD,0x5c3e26,'e0',layer='log');f.cut('box',c-z*.75,(.3,.3,.14),layer='log')
    for i in range(5):f.tor(c+z*(-.5+.25*i),.135,.02,IRON,0x4e4a48,'e0',R=axis(z),layer='bands')
    for i in range(6):a=i*1.05;f.ell(c+z*.0+A(math.sin(a)*.155,math.cos(a)*.155,0),(.018,.018,.018),IRON,0x8a8480,'e0',layer='bands',k=.004)
    # the iron head of a ram
    h=c+z*.72;f.ell(h,(.13,.145,.17),IRON,0x6e6a66,'e0',layer='rh',k=.03);f.cap(h+A(0,.03,.08),h+A(0,-.06,.25),.095,.062,IRON,0x6e6a66,'e0',layer='rh',k=.04)
    for s in(-1,1):
        P=[h+A(s*(.1+.13*min(1,t*1.4)),.09+.12*math.sin(t*5.2),-.02-.14*math.cos(t*5.2)+.1) for t in np.linspace(0,1.15,12)];f.path(P,list(np.linspace(.052,.012,12)),IRON,0x8a8274,'e0',layer='rh',k=.01);f.cut('ell',h+A(s*.085,.045,.13),(.026,.018,.03),layer='rh',k=.006);f.ell(h+A(s*.076,.045,.115),(.013,.012,.012),GLOW,0xff6018,'e0',layer='eye',k=0)
    return f
def skel():
    f=Fig(11);b=0xd2c6a2;J=f.J;f.lay('body');S=BONE
    o=O(dict(tone=b,dark=0xa89a74,mat=BONE,spread=.62,hands=1,feet=1,claws=.0))
    J.update(pelvis=A(0,.95,0),spine=A(0,1.08,0),chest=A(0,1.27,-.01),neck=A(0,1.5,-.02),head=A(0,1.6,.005),jaw=A(0,1.6,.035))
    for i in range(16):y=.95+i*.041;zz=-.045+.03*math.sin(i*.42+.6);bn='pelvis' if i<3 else 'spine' if i<7 else 'chest' if i<13 else 'neck';f.ell((0,y,zz),(.026,.0165,.025),S,b,bn,k=.008);f.cap((0,y,zz-.02),(0,y-.012,zz-.055),.009,.005,S,b,bn,k=.006);f.cap((-.035,y,zz-.012),(.035,y,zz-.012),.007,.007,S,b,bn,k=.006)
    for i in range(10):
        y=1.47-i*.034;w=.085+.062*math.sin(min(1,(i+1)/6)*1.57)-max(0,i-6)*.008;fr=.1+.02*math.sin(i*.4)
        for s in(-1,1):
            P=[(0,y+.02,-.05),(s*w*.75,y+.022,-.085),(s*w*1.02,y-.004,-.02),(s*w*.86,y-.034,.062)]+([(s*.022,y-.042,fr)] if i<7 else []);f.path(P,[.0105,.0105,.0102,.0095,.0085][:len(P)],S,b,'chest',k=.007)
    f.box((0,1.355,.095),(.018,.085,.0075),S,b,'chest',R=rot(-.12),r=.007,k=.012)
    for n,s in(('L',-1),('R',1)):
        d=A(s*math.sin(.62),-math.cos(.62),0);u=A(s*.195,1.445,-.015);J['ua'+n]=u;J['fa'+n]=u+d*.3;J['ha'+n]=J['fa'+n]+(d+A(0,0,.06))*.27
        for k in('ua','fa','ha'):f.D[k+n]=d
        J['th'+n]=A(s*.095,.92,0);J['sh'+n]=A(s*.105,.5,.012);J['ft'+n]=A(s*.11,.09,-.012);E,H=J['fa'+n],J['ha'+n]
        f.path([(0,1.45,.07),(s*.09,1.475,.055),(s*.185,1.48,-.02)],[.0115,.01,.012],S,b,'chest',k=.008);f.box((s*.12,1.38,-.1),(.05,.062,.006),S,b,'chest',R=rot(.12,s*.3,s*.25),r=.006,k=.012,taper=3)
        f.ell(u,(.031,.031,.031),S,b,'ua'+n,k=.012);f.cap(u,E,.0175,.0155,S,b,'ua'+n,k=.012);f.ell(E,(.031,.024,.026),S,b,'fa'+n,R=axis(d),k=.012);f.cap(E+A(0,0,.012),H+A(0,0,.012),.0125,.011,S,b,'fa'+n,k=.006);f.cap(E-A(0,0,.014),H-A(0,0,.012),.0115,.012,S,b,'fa'+n,k=.006);f.ell(H,(.02,.018,.027),S,b,'ha'+n,R=axis(d),k=.01);hand(f,O(o,hands=.96),n,s)
        h,K,a=J['th'+n],J['sh'+n],J['ft'+n];f.ell((s*.075,.985,-.015),(.07,.055,.022),S,b,'pelvis',R=rot(.3,s*-.5,s*.35),k=.02);f.cut('ell',(s*.052,.9,.02),(.026,.03,.05),layer='body',k=.012);f.path([(s*.09,.94,.0),(s*.055,.875,.03),(0,.885,.045)],[.02,.014,.015],S,b,'pelvis',k=.014)
        f.ell(h,(.033,.033,.033),S,b,'th'+n,k=.012);f.path([h,h+A(s*.03,-.045,0),K+A(0,.03,0)],[.018,.021,.0185],S,b,'th'+n,k=.014);f.ell(K+A(0,.014,.0),(.039,.029,.032),S,b,'th'+n,k=.014);f.ell(K+A(0,.01,.038),(.02,.024,.012),S,b,'sh'+n,k=.004);f.ell(K+A(0,-.022,0),(.036,.02,.03),S,b,'sh'+n,k=.012);f.cap(K+A(-s*.006,-.03,.006),a+A(-s*.004,.01,.004),.0175,.014,S,b,'sh'+n,k=.01);f.cap(K+A(s*.026,-.045,-.01),a+A(s*.022,.01,-.004),.0085,.0085,S,b,'sh'+n,k=.006);f.ell(a+A(0,-.012,-.018),(.024,.034,.036),S,b,'ft'+n,k=.014);foot(f,O(o,feet=.9),n,s)
    skull(f,J['head']+A(0,.075,.01),1.02,'head',layer='sk',eye=0x60c8ff)
    # hood and rags, quiver, bow
    c=J['head']+A(0,.075,0);f.dome(c+A(0,.01,-.03),(.112,.13,.135),-.13,CLOTH,0x3e3a30,'head',layer='hood',t=.01);f.cut('ell',c+A(0,-.02,.115),(.086,.12,.1),layer='hood',k=.01)
    f.tube((0,1.36,-.02),(0,1.57,-.02),.235,.085,CLOTH,0x3e3a30,'chest',t=.012,layer='cape',sz=.8,k=.03);hem(f,'cape',(0,1.38,0),(.15,1,0),.09,10)
    f.path([(-.0,1.44,-.13),(-.02,1.2,-.17),(0,.98,-.16),(.02,.72,-.2)],[.1,.12,.13,.13],CLOTH,0x36322a,'chest',sz=.1,layer='cloak',k=.03,b1='pelvis',ya=1.2,yb=.95);hem(f,'cloak',(0,.72,0),(.2,1,0),.14,9)
    skirt(f,.6,1.0,.17,.13,CLOTH,0x4a4030,'loin',sz=.75);hem(f,'loin',(0,.7,0),(0,1,0),.14,10);ring(f,(0,.99,0),.135,.105,.013,LEATHER,0x3a2414,'pelvis')
    q0=A(.05,1.12,-.23);q1=A(.17,1.5,-.21);f.cone(q0,q1,.036,.048,LEATHER,0x54341c,'chest',layer='quiv');f.tor(q1,.049,.007,IRON,0x8a7440,'chest',R=axis(q1-q0),layer='quivb');u=(q1-q0)/np.linalg.norm(q1-q0);r=R0(1)
    for i in range(6):
        p=q1+A(r.uniform(-.026,.026),0,r.uniform(-.026,.026));e=p+u*(.13+.05*r.rand());f.cap(p-u*.05,e,.004,.004,WOOD,0x8a6a44,'chest',layer='arr')
        for k in range(3):an=k*2.09;v=axis(u)@A(math.sin(an),0,math.cos(an));f.box(e-u*.03+v*.012,(.0125,.03,.0015),HAIR,0x8a1c1c if i%2 else 0xb0a890,'chest',R=axis(u)@rot(0,an+1.57,0),r=.001,layer='arr')
    f.path([(.13,1.46,-.12),(.06,1.42,.1),(-.1,1.2,.12),(-.14,1.1,-.08)],[.011]*4,LEATHER,0x3a2414,'chest',layer='strap',k=.01)
    f.par[18]=8;f.par[19]=8;H=J['haL']+f.D['haL']*.075+A(0,0,.02);J['e0']=H;J['e1']=H+A(0,0,-.17)
    P=[H+A(0,.62*math.sin(t),.62*math.cos(t)*.55-.341-(.05*max(0,abs(t)-1.0)*-6)) for t in np.linspace(-1.25,1.25,15)];P=[p+A(0,0,.0) for p in P];f.path(P,[.009+.0095*math.cos(i/14*3.14-1.57) for i in range(15)],LEATHER,0x5a3a22,'e0',layer='bow',k=.006);f.cap(H-A(0,.05,0),H+A(0,.05,0),.017,.017,LEATHER,0x2a1a10,'e0',layer='bow',k=.006)
    for e in(P[1],P[-2]):f.cap(e,(e+J['e1']*3)/4,.006,.006,CLOTH,0xd8d0b8,'e0',layer='string');f.cap((e+J['e1']*3)/4,J['e1'],.006,.006,CLOTH,0xd8d0b8,'e1',layer='string')
    return f
def shield():
    f=Fig(12);o=man(f,tone=0x5c6652,dark=0x3a4234,nohead=1,w=1.18,b=1.35,arm=1.35,leg=1.3,claws=.03);J=f.J;f.cap((0,1.45,0),(0,1.62,.02),.075,.065,SKIN,0x3a4234,'neck',k=.04)
    plates(f,O(o,w=1.16,arm=1.26,leg=1.22),0x454850,0x8a6a3a);helm(f,o,0x4c5058,horn=1.05);wear(f,['thL','thR','uaL','uaR'],.012,IRON,0x35373c,'mail',k=.02)
    skirt(f,.58,.97,.25,.19,CLOTH,0x2c2a30,'tab',sz=.85);hem(f,'tab',(0,.64,0),(0,1,0),.1,9)
    # wall of a shield on the left arm
    f.par[18]=7;D=f.D['faL'];c=J['faL']+D*.14+A(-.02,-.0,.13);J['e0']=c;w0=0x3a3c44
    for i in range(-3,4):f.box(c+A(i*.088,0,-(i*i)*.0085),(.0455,.56-.028*abs(i),.017),WOOD if 0 else IRON,(0x4a4c54,0x3c3e46)[i%2],'e0',R=rot(0,i*.19,0),r=.008,layer='shd',k=.006)
    for y in(-.46,-.02,.42):
        for i in range(-3,4):f.box(c+A(i*.088,y,.013-(i*i)*.0085),(.047,.03,.017),IRON,0x8a7440,'e0',R=rot(0,i*.19,0),r=.007,layer='band',k=.008);f.ell(c+A(i*.088,y,.034-(i*i)*.0085),(.012,.012,.01),IRON,0xb0a070,'e0',layer='riv',k=0)
    f.ell(c+A(0,.0,.02),(.1,.1,.055),IRON,0x8a7440,'e0',layer='boss',k=.02);f.cap(c+A(0,0,.06),c+A(0,0,.2),.034,.003,IRON,0xa0a4ac,'e0',layer='boss',k=.015);skull(f,c+A(0,.23,.045),1.0,'e0',layer='trophy',jaw=False)
    for i in range(-3,4):f.cap(c+A(i*.088,.53-.028*abs(i),-(i*i)*.0085),c+A(i*.105,.68-.03*abs(i),-(i*i)*.0085),.024,.003,IRON,0x9a9ea6,'e0',layer='spk',k=.006)
    # a mace in the right hand
    f.par[19]=11;H=J['haR']+f.D['haR']*.075;J['e1']=H;z=A(0,0,1);f.cap(H-z*.16,H+z*.5,.016,.014,WOOD,0x3a2616,'e1',layer='mace');m=H+z*.55;f.ell(m,(.07,.07,.08),IRON,0x5c6068,'e1',layer='mace',k=.01)
    for i in range(14):y=1-2*(i+.5)/14;a=i*2.4;v=A(math.sin(a)*math.sqrt(1-y*y),y,math.cos(a)*math.sqrt(1-y*y));f.cap(m+v*.05,m+v*.125,.018,.002,IRON,0x9a9ea6,'e1',layer='mace',k=.006)
    return f
def ghost():
    f=Fig(13);J=f.J;f.lay('body');b=0x9ab0b8;G=0x7890a4
    J.update(pelvis=A(0,.95,0),spine=A(0,1.08,0),chest=A(0,1.27,-.01),neck=A(0,1.5,-.02),head=A(0,1.6,.005),jaw=A(0,1.6,.035));o=O(dict(tone=b,dark=0x7a9098,mat=BONE,spread=.62,hands=1.2,feet=1,claws=.09))
    for n,s in(('L',-1),('R',1)):
        d=A(s*math.sin(.62),-math.cos(.62),0);u=A(s*.2,1.445,-.01);J['ua'+n]=u;J['fa'+n]=u+d*.32;J['ha'+n]=J['fa'+n]+(d+A(0,0,.06))*.3
        for k in('ua','fa','ha'):f.D[k+n]=d
        J['th'+n]=A(s*.1,.8,0);J['sh'+n]=A(s*.1,.45,0);J['ft'+n]=A(s*.1,.1,0);E,H=J['fa'+n],J['ha'+n];f.cap(u,E,.02,.017,BONE,b,'ua'+n,k=.01);f.cap(E+A(0,0,.01),H+A(0,0,.01),.014,.0125,BONE,b,'fa'+n,k=.008);f.cap(E-A(0,0,.014),H-A(0,0,.012),.0125,.0125,BONE,b,'fa'+n,k=.008);f.ell(H,(.022,.02,.028),BONE,b,'ha'+n,k=.01);hand(f,o,n,s)
        f.tube(u-d*.03,E+d*.16,.075,.135,GHOST,G,'ua'+n,t=.008,layer='gs'+n,b1='fa'+n,ya=float((u+d*.24)[1]),yb=float((u+d*.36)[1]));hem(f,'gs'+n,E+d*.1,-d,.11,9)
        for i in range(3):f.tor(H-d*(.03+.03*i),.028,.006,IRON,0x5a6a74,'fa'+n,R=axis(d),layer='chn',k=0)
    # the shroud: a wide cloak that thins out into strips
    f.par[18]=0;f.par[19]=18;f.par[20]=0;f.par[21]=20;J['e0']=A(0,.7,.06);J['e1']=A(0,.35,.05);J['e2']=A(0,.7,-.08);J['e3']=A(0,.35,-.1)
    f.cap((0,1.05,-.01),(0,1.36,-.015),.13,.15,GHOST,G,'chest',sx=1.2,sz=.85,layer='gb',k=.06);f.cap((-.17,1.45,-.02),(.17,1.45,-.02),.062,.062,GHOST,G,'chest',layer='gb',k=.06)
    f.cap((0,.75,-.01),(0,1.1,-.01),.17,.14,GHOST,G,'pelvis',sx=1.15,sz=.95,layer='gb',k=.06,b1='chest',ya=.9,yb=1.15)
    r=R0(3)
    for i in range(16):
        a=i/16*6.283;fr=math.cos(a)>0;b0,b1=('e0','e1') if fr else('e2','e3');p=A(math.sin(a)*.17,.82,-.01+math.cos(a)*.14);L=r.uniform(.45,.78);m=p+A(math.sin(a)*.05,-L*.5,math.cos(a)*.05);e=p+A(math.sin(a)*.02+r.uniform(-.04,.04),-L,math.cos(a)*.03-.03);f.path([p,m,e],[.06,.05,.005],GHOST,0x86a2b8,b0,sz=.3,tw=0,layer='gt',k=.035,b1=b1,ya=.6,yb=.3)
    c=J['head']+A(0,.08,0);f.dome(c+A(0,.01,-.03),(.125,.155,.15),-.17,GHOST,G,'head',layer='hood',t=.013);f.cut('ell',c+A(0,-.02,.12),(.09,.135,.11),layer='hood',k=.012);f.cap(c+A(0,.13,-.07),c+A(0,.17,-.19),.055,.012,GHOST,G,'head',layer='hood',k=.05);f.cap((0,1.6,-.05),(0,1.45,-.04),.09,.14,GHOST,G,'neck',layer='hood',k=.05)
    skull(f,c+A(0,.0,-.005),1.0,'head',layer='sk',col=0x8aa4ae,eye=0x80f0ff);return f
def blob():
    f=Fig(14);J=f.J;f.lay('body');G=0x4e7c1e;B='pelvis';J.update(pelvis=A(0,.05,0),spine=A(0,.55,0),chest=A(0,.95,.02),neck=A(0,1.15,.03),head=A(0,1.2,.04),jaw=A(0,.86,.2))
    for n,s in(('L',-1),('R',1)):J['ua'+n]=A(s*.36,.95,.05);J['fa'+n]=A(s*.56,.75,.14);J['ha'+n]=A(s*.68,.55,.24);J['th'+n]=A(s*.25,.2,0);J['sh'+n]=A(s*.3,.1,0);J['ft'+n]=A(s*.35,.02,0)
    f.ell((0,.42,0),(.52,.42,.48),SLIME,G,'pelvis',k=.12,b1='spine',ya=.25,yb=.6);f.ell((.02,.85,.01),(.38,.34,.35),SLIME,G,'spine',k=.14,b1='chest',ya=.65,yb=.95);f.ell((0,1.2,.03),(.23,.2,.22),SLIME,G,'head',k=.14)
    r=R0(5)
    for i in range(13):a=i/13*6.283;q=.42+.1*r.rand();f.ell((math.sin(a)*q,.07,math.cos(a)*q),(.16,.075,.16),SLIME,0x436e1a,'pelvis',k=.08)
    for n,s in(('L',-1),('R',1)):f.cap(J['ua'+n]-A(s*.12,0,0),J['fa'+n],.13,.1,SLIME,G,'ua'+n,k=.1);f.cap(J['fa'+n],J['ha'+n],.1,.075,SLIME,G,'fa'+n,k=.06);f.ell(J['ha'+n],(.1,.09,.1),SLIME,G,'ha'+n,k=.05);[f.path([J['ha'+n]+A(s*.02,-.02,.04),J['ha'+n]+A(s*(.09+.03*i),-.05-.05*abs(i),.11-.03*i),J['ha'+n]+A(s*(.1+.04*i),-.15-.03*i,.13-.04*i)],[.04,.03,.012],SLIME,0x5a8c24,'ha'+n,k=.03) for i in(-1,0,1)]
    # a mouth from side to side
    f.cut('ell',(0,.9,.36),(.24,.085,.2),layer='body',k=.05);f.ell((0,.9,.2),(.24,.12,.13),SLIME,0x1c3008,'spine',layer='maw',k=0,b1='chest',ya=.65,yb=.95)
    for i in range(11):
        a=(i-5)*.17;x=math.sin(a)*.235;z=.03+math.cos(a)*.33
        f.cap((x,.965,z),(x*.97,.965-(.09 if i%2 else .055),z+.01),.017,.004,BONE,0xd8d0a0,'chest',layer='teeth',k=.004)
        if i%2==0:f.cap((x,.845,z+.015),(x*.97,.915,z+.015),.016,.004,BONE,0xd8d0a0,'jaw',layer='teeth',k=.004)
    f.ell((0,.82,.29),(.23,.05,.1),SLIME,G,'jaw',k=.05)
    for s in(-1,1):f.ell((s*.105,1.22,.2),(.05,.05,.04),SLIME,0x24400a,'head',layer='soc',k=0);f.ell((s*.105,1.22,.222),(.033,.033,.03),GLOW,0xe8ff50,'head',layer='eye',k=0);f.cap((s*.05,1.265,.245),(s*.17,1.3,.19),.026,.02,SLIME,0x436e1a,'head',k=.03)
    # what it has eaten
    skull(f,(-.27,.52,.34),1.25,'pelvis',layer='eaten',R=rot(-.2,-.6,.5));f.cap((.12,.36,.46),(.4,.62,.27),.026,.024,BONE,0xc8bc90,'pelvis',layer='eaten2');f.ell((.12,.36,.46),(.042,.036,.036),BONE,0xc8bc90,'pelvis',layer='eaten2',k=.02);f.ell((.4,.63,.27),(.045,.036,.036),BONE,0xc8bc90,'pelvis',layer='eaten2',k=.02)
    f.box((.18,.95,-.34),(.02,.34,.006),IRON,0x8a8e96,'spine',R=rot(-.55,.2,-.35),r=.003,layer='sw');f.cap((.29,1.26,-.51),(.33,1.4,-.58),.016,.016,LEATHER,0x3a2414,'spine',layer='sw');f.cap((.2,1.29,-.52),(.39,1.23,-.52),.016,.016,IRON,0x9a8040,'spine',layer='sw')
    for i in range(24):a=r.uniform(0,6.28);y=r.uniform(.15,1.05);q=.5-.18*y;f.ell((math.sin(a)*q,y,math.cos(a)*q*.93),(r.uniform(.02,.055),)*3,SLIME,0x78a430,'pelvis' if y<.45 else 'spine',k=.03)
    return f
def hound():
    f=Fig(15);J=f.J;f.lay('body');c=0x241c1a;S=CHAR
    # slots of a man, put on four legs: the arms are the front legs
    J.update(pelvis=A(0,.74,-.36),spine=A(0,.78,-.12),chest=A(0,.78,.2),neck=A(0,.9,.4),head=A(0,1.02,.58),jaw=A(0,.98,.62),e0=A(0,.8,-.5),e1=A(0,.72,-.72));f.par[18]=0;f.par[19]=18
    f.path([(0,.75,-.42),(0,.78,-.2),(0,.77,.02),(0,.75,.24)],[.115,.1,.125,.155],S,c,'pelvis',k=.07);P=f.P[-3:]
    for q,b,b1,y in((P[0],'pelvis',None,0),(P[1],'spine',None,0),(P[2],'chest',None,0)):q['b0']=BI[b]
    f.ell((0,.7,.26),(.125,.17,.15),S,c,'chest',k=.06);f.path([(0,.82,.3),(0,.96,.46),(0,1.02,.56)],[.13,.1,.085],S,c,'neck',k=.06)
    h=A(0,1.03,.6);f.ell(h,(.085,.082,.1),S,c,'head',k=.04);f.cap(h+A(0,.0,.05),h+A(0,-.03,.25),.058,.036,S,c,'head',k=.03,sx=1.05);f.cap(h+A(0,.03,.08),h+A(0,.0,.26),.018,.016,S,c,'head',k=.02);f.ell(h+A(0,-.012,.285),(.024,.02,.018),SKIN,0x0a0808,'head',k=.008)
    f.path([h+A(-.06,-.045,.01),h+A(-.04,-.085,.13),h+A(0,-.09,.23),h+A(.04,-.085,.13),h+A(.06,-.045,.01)],[.026,.02,.018,.02,.026],S,c,'jaw',layer='jaw',k=.03);f.ell(h+A(0,-.055,.12),(.036,.016,.1),FLESH,0x5a1010,'jaw',layer='mouth',k=0);f.ell(h+A(0,-.045,.1),(.04,.02,.11),GLOW,0xff4a10,'head',layer='throat',k=0)
    for s in(-1,1):
        for i in range(7):
            z=.1+i*.024;l=.05 if i in(5,) else .026;f.cap(h+A(s*(.045-.0035*i),-.04,z),h+A(s*(.045-.0035*i),-.04-l,z+.004),.0085,.0015,HORN,0xd8cca0,'head',layer='teeth',k=0);f.cap(h+A(s*(.038-.0035*i),-.082,z-.004),h+A(s*(.039-.0035*i),-.05,z),.0075,.0015,HORN,0xd8cca0,'jaw',layer='teeth',k=0)
        f.cap(h+A(s*.02,.052,.07),h+A(s*.07,.05,.04),.02,.018,S,c,'head',k=.015);f.cut('ell',h+A(s*.052,.025,.085),(.022,.016,.026),k=.01);f.ell(h+A(s*.045,.024,.074),(.0165,.0135,.014),GLOW,0xffa020,'head',layer='eye',k=0)
        f.path([h+A(s*.055,.06,-.03),h+A(s*.09,.14,-.07),h+A(s*.1,.21,-.12)],[.036,.024,.003],S,c,'head',sz=.45,k=.02);f.path([h+A(s*.05,.085,.0),h+A(s*.075,.17,-.06),h+A(s*.06,.24,-.16)],[.02,.014,.002],HORN,0x4a3c30,'head',layer='hor',k=.008)
        for i in range(6):z=.18-i*.062;f.path([(0,.87-.0*i,z-.02),(s*.105,.83,z-.01),(s*.13,.74,z+.01),(s*.07,.655+.012*i,z+.03)],[.016,.0145,.014,.009],BONE,0x8a7c66,'chest' if i<4 else 'spine',layer='rib',k=.006)
        n='LR'[s>0]
        J['ua'+n]=A(s*.125,.76,.27);J['fa'+n]=A(s*.14,.47,.2);J['ha'+n]=A(s*.14,.13,.25);J['th'+n]=A(s*.11,.74,-.4);J['sh'+n]=A(s*.13,.47,-.3);J['ft'+n]=A(s*.13,.17,-.5)
        def leg(a,b,c_,w,na,nb,nc):
            f.D[na]=(b-a)/np.linalg.norm(b-a);f.D[nb]=(c_-b)/np.linalg.norm(c_-b);f.D[nc]=A(0,-1,0)
            f.ell(a+A(0,.01,0),(.062*w,.11*w,.095*w),S,c,na,k=.05);f.cap(a,b,.066*w,.04*w,S,c,na,k=.04);f.cap(b,c_,.04*w,.024,S,c,nb,k=.03);f.ell(b+(c_-b)*.25-A(0,0,.012),(.034*w,.08,.036*w),S,c,nb,R=axis(c_-b),k=.02)
            t=A(c_[0],.045,c_[2]+.03);f.cap(c_,t,.026,.034,S,c,nc,k=.02);f.ell(t+A(0,-.008,.03),(.05,.034,.058),S,c,nc,k=.02)
            for i in range(-1,2):q=t+A(i*.03,-.012,.07);f.ell(q,(.019,.02,.032),S,c,nc,k=.012);f.cap(q+A(0,0,.02),q+A(0,-.018,.07),.0105,.0015,HORN,0x1a1412,nc,layer='claw',k=.003)
        leg(J['ua'+n],J['fa'+n],J['ha'+n],1.1,'ua'+n,'fa'+n,'ha'+n);leg(J['th'+n],J['sh'+n],J['ft'+n],1.25,'th'+n,'sh'+n,'ft'+n)
    for i in range(13):t=i/12;p=A(0,.99-.12*t+(.1 if i<3 else 0)*(1-i/3),.46-.95*t);l=.15-.06*abs(t-.35)-.03*t;f.cap(p-A(0,.05,0),p+A(0,l*.75,-l*.75),.028,.002,HORN,0x3a302a,'neck' if i<3 else 'chest' if i<7 else 'spine' if i<10 else 'pelvis',layer='spk',k=.012)
    f.path([(0,.8,-.48),(0,.77,-.62),(0,.7,-.76),(0,.68,-.92),(0,.74,-1.05)],[.045,.034,.027,.02,.006],S,c,'e0',k=.03)
    for q in f.P[-2:]:q['b0']=BI['e1']
    for i in range(7):t=i/6;p=A(0,.785-.09*t,-.55-.42*t);f.cap(p,p+A(0,.06-.02*t,-.045),.013,.002,HORN,0x3a302a,'e0' if i<3 else 'e1',layer='spk',k=.006)
    return f
def boss():
    f=Fig(16);o=man(f,tone=0x5e3a3e,dark=0x341c22,w=1.38,b=1.7,arm=1.65,leg=1.5,gaunt=.2,head=1.05,sh=1.12,hands=1.45,feet=1.3,claws=.06,al=1.08,jaw=1.2,eye=0xffd040);J=f.J;hd=J['head']
    for s in(-1,1):
        q=lambda t:hd+A(s*(.075+.24*math.sin(t*1.6)),.12+.05*t+.3*t*t,.02+.05*t-.2*math.sin(t*1.4)*(1-t));n=11
        for i in range(n):f.cap(q(i/n),q((i+1)/n),.043-.038*i/n,.043-.038*(i+1)/n,HORN,0x4a3c30,'head',layer='horn',k=.006);(i<9 and f.tor(q((i+.5)/n),.042-.036*i/n,.006,HORN,0x2c221a,'head',R=axis(q((i+1)/n)-q(i/n)),layer='horn',k=.006))
        f.cap(hd+A(s*.06,-.04,.06),hd+A(s*.1,-.06,.14),.014,.002,HORN,0xc8b890,'jaw',layer='horn',k=.004)
    f.tor(hd+A(0,.145,-.005),.09,.016,GOLD,0xd8a040,'head',R=rot(.12),layer='crown')
    for i in range(9):a=i/9*6.283;p=hd+A(math.sin(a)*.09,.15,-.005+math.cos(a)*.09);f.cap(p,p+A(math.sin(a)*.02,.1 if i%3==0 else .06,math.cos(a)*.02),.015,.003,GOLD,0xd8a040,'head',layer='crown',k=.01)
    f.ell(hd+A(0,.15,.1),(.016,.02,.012),GLOW,0xff3020,'head',layer='eye',k=0)
    # iron over the shoulders and belly, a burning wound in the chest
    c0=0x3c3a40
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];R=axis(-D)@rot(0,0,s*.4)
        for i in range(4):f.dome(U+D*(.0+.055*i)+A(s*.02,.02,0),(.15-.008*i,.145,.155-.008*i),.02,IRON,c0,'ua'+n,R=R,t=.011,layer='pau%d'%i+n)
        for i in range(3):p=U+A(s*(.02+.055*i),.14-.035*i,0);f.cap(p,p+A(s*(.05+.05*i),.2-.03*i,-.01),.034,.003,IRON,0x6a666c,'ua'+n,layer='spk'+n,k=.01)
        f.cap(E+D*.05,H-D*.03,.09,.064,IRON,c0,'fa'+n,layer='vam'+n)
        for i in range(3):p=E+(H-E)*(.25+.25*i)+A(s*.055,.04,-.02);f.cap(p,p+A(s*.06,.05,-.05),.02,.002,IRON,0x6a666c,'fa'+n,layer='vam'+n,k=.008)
        # rows of rivets round the ends of the iron on the forearms and the shins
        Df=f.D['fa'+n];Rf=axis(Df)
        for t_,rr in((.12,.088),(.86,.068)):
            for j in range(8):a_=j/8*6.283;f.ell(E+D*.05+(H-D*.03-E-D*.05)*t_+Rf@A(math.cos(a_)*(rr+.004),0,math.sin(a_)*(rr+.004)),(.0075,.0075,.0075),IRON,0x9a9690,'fa'+n,layer='rvt'+n,k=0)
        Ks,As=J['sh'+n]+A(0,-.02,.006),J['ft'+n]+A(0,.05,0);Rs=axis(As-Ks)
        for t_,rr in((.1,.087),(.88,.066)):
            for j in range(8):a_=j/8*6.283;f.ell(Ks+(As-Ks)*t_+Rs@A(math.cos(a_)*(rr+.004),0,math.sin(a_)*(rr+.004)),(.0075,.0075,.0075),IRON,0x9a9690,'sh'+n,layer='rvt'+n,k=0)
        K,An=J['sh'+n],J['ft'+n];f.cap(K+A(0,-.02,.006),An+A(0,.05,0),.088,.062,IRON,c0,'sh'+n,layer='gre'+n);f.ell(K+A(0,.01,.035),(.085,.08,.07),IRON,c0,'sh'+n,layer='gre'+n,k=.012);f.cap(K+A(0,.02,.09),K+A(0,.05,.17),.028,.003,IRON,0x6a666c,'sh'+n,layer='gre'+n,k=.01)
    for i in range(3):ring(f,(0,1.05-i*.055,.01),.222+i*.016,.172+i*.016,.031,IRON,c0,'pelvis' if i else 'spine',layer='belly',k=.004,n=18)
    f.box((0,1.0,.2),(.055,.06,.02),GOLD,0xb88a3a,'pelvis',r=.012,layer='buck');skull(f,(0,1.005,.225),.62,'pelvis',layer='buck2',jaw=False,col=0xd8ccaa,eye=0xff5020)
    f.cut('ell',(0,1.29,.17),(.035,.1,.05),layer='body',R=rot(0,0,.25),k=.02);f.ell((0,1.29,.13),(.032,.095,.035),GLOW,0xff4818,'chest',R=rot(0,0,.25),layer='eye',k=0)
    for i in range(7):a=i*.9;p=A(.03*math.sin(a*2),1.29+.09*math.cos(a),.16);f.path([p,p+A(.05*math.sin(a),.035*math.cos(a),.004),p+A(.09*math.sin(a+.3),.07*math.cos(a+.2),-.012)],[.006,.004,.002],GLOW,0xff4818,'chest',layer='eye',k=.002)
    skirt(f,.42,.97,.34,.21,CLOTH,0x3a1016,'tab',sz=.86);hem(f,'tab',(0,.5,0),(0,1,0),.13,8)
    for s in(-1,1):f.cut('box',(s*.33,.6,0),(.1,.3,.5),layer='tab',R=rot(0,0,s*.14),k=.004)
    # cape on two joints
    f.par[18]=2;f.par[19]=18;J['e0']=A(0,1.42,-.16);J['e1']=A(0,.95,-.24)
    for i in range(-5,6):x=i*.052;f.path([(x*.8,1.47,-.13-.0*abs(i)),(x*1.15,1.2,-.21+.004*i*i*.8),(x*1.4,.8,-.25+.006*i*i),(x*1.6,.25,-.27+.008*i*i)],[.035,.045,.052,.055],CLOTH,0x4a0e14 if i%2 else 0x3a0a10,'e0',sz=.32,layer='cape',k=.03,b1='e1',ya=1.05,yb=.8)
    hem(f,'cape',(0,.3,0),(0,1,0),.18,7)
    # a cleaver as tall as a man
    f.par[20]=11;H=J['haR']+f.D['haR']*.1;J['e2']=H;z=A(0,0,1);f.cap(H-z*.24,H+z*.36,.022,.02,LEATHER,0x2a1810,'e2',layer='clv');f.ell(H-z*.27,(.034,.034,.034),IRON,0x8a7440,'e2',layer='clv',k=.01);f.box(H+z*.78+A(0,-.07,0),(.0125,.15,.44),IRON,0x74767e,'e2',r=.006,layer='clb');f.box(H+z*.78+A(0,-.2,0),(.006,.06,.43),IRON,0xa8acb4,'e2',r=.003,layer='clb',k=.02);f.cut('ell',H+z*1.24+A(0,-.27,0),(.1,.16,.16),layer='clb',k=.006)
    for i in range(4):f.cut('ell',H+z*(.48+.19*i)+A(0,-.27,0),(.1,.022,.03),layer='clb',k=.006)
    f.cut('ell',H+z*1.08+A(0,.0,0),(.1,.03,.03),layer='clb',k=.004);f.cap(H+z*.36+A(0,.09,0),H+z*.36+A(0,-.16,0),.026,.022,IRON,0x8a7440,'e2',layer='clv',k=.01);f.spot(H+z*.9+A(0,-.22,0),.24,0x3a0604,.85,.3,1);return f
def chief():
    f=Fig(17);o=man(f,tone=0x78806a,dark=0x4a4c40,w=1.45,b=1.85,arm=2.0,leg=1.6,belly=.05,gaunt=.1,head=.92,sh=1.15,hands=1.7,feet=1.35,claws=.05,al=1.14,jaw=1.3,spread=.72,eye=0xff4010);J=f.J;hd=J['head'];r=R0(9)
    # a bear for a hat
    c=hd+A(0,.2,-.02);f.ell(c+A(0,.03,-.05),(.115,.1,.14),HAIR,0x3a2a1e,'head',layer='bear',k=.04);f.cap(c+A(0,.03,.03),c+A(0,.0,.17),.07,.045,HAIR,0x3a2a1e,'head',layer='bear',k=.04);f.ell(c+A(0,.01,.21),(.026,.022,.02),SKIN,0x0c0a0a,'head',layer='bear',k=.006)
    for s in(-1,1):f.ell(c+A(s*.085,.12,-.04),(.036,.04,.02),HAIR,0x3a2a1e,'head',layer='bear',k=.015);f.ell(c+A(s*.045,.055,.085),(.014,.012,.012),SCALE,0x0a0808,'head',layer='beye',k=0);[f.cap(c+A(s*(.045-.004*i),-.025,.1+.03*i),c+A(s*(.045-.004*i),-.06-(.02 if i==2 else 0),.105+.03*i),.0095,.002,HORN,0xd8cca0,'head',layer='bt',k=0) for i in range(4)]
    for k in range(4):
        for i in range(24):a=i/24*6.283+k*.13;p=A(math.sin(a)*(.13+.05*k),1.56-.035*k,-.03+math.cos(a)*(.1+.036*k));q=p+A(math.sin(a)*.09,-.11-.05*r.rand(),math.cos(a)*.07);f.cap(p,q,.03,.006,HAIR,(0x3a2a1e,0x4a3626,0x2e2118,0x3e2c1e)[k],'chest',sz=.6,layer='fur%d'%k,k=.012)
    # trophies on the belt, paint, bones on the arms
    ring(f,(0,.99,.01),.242,.2,.027,LEATHER,0x33200f,'pelvis',n=20)
    for i in range(5):a=(i-2)*.55;skull(f,(math.sin(a)*.27,.9,.0+math.cos(a)*.235),.78,'pelvis',layer='tr%d'%(i%2),R=rot(.1,a,r.uniform(-.2,.2)),jaw=i%2==0)
    wear(f,['pelvis','thL','thR'],.015,LEATHER,0x3a2a1c,'pants');hem(f,'pants',(0,.5,0),(0,1,0),.07,10);f.cut('box',(0,1.16,0),(.6,.17,.5),layer='pants',k=.004)
    # an iron buckle on the trophy belt, coarse seams down the outside of the leather trousers
    f.box((0,.99,.236),(.062,.052,.012),IRON,0x4a4038,'pelvis',r=.006,layer='buck');f.box((0,.99,.246),(.036,.03,.006),IRON,0x1a1614,'pelvis',r=.004,layer='buck');f.cap((-.02,.99,.25),(.02,.99,.25),.006,.006,IRON,0x6a5a48,'pelvis',layer='buck',k=0)
    for n,s_ in(('L',-1),('R',1)):
        P=[A(s_*.292,.88,0),A(s_*.278,.74,.004),A(s_*.262,.6,.008)];f.path(P,[.005]*3,LEATHER,0x1e140c,'th'+n,layer='seam',k=.003)
        for i in range(8):y=.86-i*.035;x=s_*(.292-(.86-y)*.1+.004);f.cap(A(x,y,-.014),A(x,y-.006,.014),.0028,.0028,LEATHER,0x6a5236,'th'+n,layer='seam',k=0)
    for n,s in(('L',-1),('R',1)):
        E,H=J['fa'+n],J['ha'+n];D=f.D['fa'+n]
        for i in range(5):an=(i-2)*.7;q=axis(D)@A(math.sin(an)*s,0,math.cos(an));f.cap(E+D*.05+q*.075,H-D*.03+q*.06,.016,.013,BONE,0xc8bc98,'fa'+n,layer='bon',k=.004)
        for i in range(3):f.tor(E+(H-E)*(.2+.3*i),.082-.012*i,.012,LEATHER,0x33200f,'fa'+n,R=axis(D),layer='bon2')
        K,An=J['sh'+n],J['ft'+n]
        for i in range(12):a=i/12*6.283;p=K*.35+An*.65+A(math.sin(a)*.065,.09,math.cos(a)*.07);f.cap(p,p+A(math.sin(a)*.025,-.12,math.cos(a)*.025),.028,.006,HAIR,0x3a2a1e,'sh'+n,sz=.7,layer='boot',k=.012)
    for a,b in(((-.18,1.38,.14),(.0,1.2,.2)),((.18,1.38,.14),(.02,1.2,.2)),((-.12,1.3,.17),(.12,1.3,.17))):
        for i in range(9):f.spot(A(*a)+(A(*b)-A(*a))*i/8,.03,0x8a120c,.9,.6,.35)
    for s in(-1,1):f.spot(hd+A(s*.045,.05,.09),.022,0x8a120c,.9,.6,.4)
    return f
def stump():
    f=Fig(18);J=f.J;f.lay('body');c=0x5a4430;W=WOOD;r=R0(8)
    J.update(pelvis=A(0,.42,0),spine=A(0,.6,0),chest=A(0,.9,0),neck=A(0,1.1,0),head=A(0,1.12,0),jaw=A(0,.72,.3))
    f.cap((0,.5,0),(0,1.12,0),.42,.37,W,c,'spine',k=.05,b1='chest',ya=.6,yb=.9);f.cut('box',(0,1.55,0),(.7,.33,.7),layer='body',R=rot(.05,0,-.07),k=.012);f.ell((0,.4,0),(.44,.16,.44),W,c,'pelvis',k=.1)
    f.cone((0,1.1,0),(.0,1.225,0),.335,.32,RINGS,0xa88458,'chest',layer='top');
    for i in range(9):a=i*.7+.3;p=A(math.sin(a)*.36,1.1,math.cos(a)*.36);f.cap(p-A(0,.2,0),p+A(math.sin(a)*.03,.12+.13*r.rand(),math.cos(a)*.03),.055,.008,W,c,'chest',k=.03)
    for i in range(11):a=i*.571;p=A(math.sin(a)*.38,.62+.3*r.rand(),math.cos(a)*.38);(abs(math.sin(a/2))>.5) and f.ell(p,(.06,.07,.05),W,0x4a3626,'spine',k=.05)
    # a hollow for a mouth, splinters for teeth
    f.cut('ell',(0,.72,.42),(.23,.105,.2),layer='body',k=.03);f.ell((0,.72,.24),(.24,.13,.1),WOOD,0x140c08,'spine',layer='maw',k=0);f.ell((0,.71,.3),(.1,.04,.06),GLOW,0xff6a18,'spine',layer='throat',k=0)
    for i in range(9):
        a=(i-4)*.15;x=math.sin(a)*.42;z=math.cos(a)*.42-.03;f.cap((x,.82-.012*abs(i-4),z),(x*.95+.01,.82-.012*abs(i-4)-(.13 if i%2 else .08),z+.01),.024,.003,WOOD,0xb89a6a,'chest',layer='teeth',k=.004)
        if 0<i<8:f.cap((x+.02,.615+.008*abs(i-4),z+.01),(x+.02,.615+(.1 if i%2==0 else .06),z+.01),.022,.003,WOOD,0xb89a6a,'jaw',layer='teeth',k=.004)
    for s in(-1,1):f.cut('ell',(s*.145,.97,.39),(.066,.045,.1),layer='body',R=rot(0,0,s*.4),k=.02);f.ell((s*.14,.965,.325),(.034,.03,.022),GLOW,0xffa030,'chest',layer='eye',k=0);f.cap((s*.05,1.0,.41),(s*.25,1.07,.33),.034,.024,W,c,'chest',k=.03)
    f.cap((0,.9,.4),(0,.84,.45),.03,.04,W,c,'chest',k=.03)
    for n,s in(('L',-1),('R',1)):
        J['ua'+n]=A(s*.37,.92,.02);J['fa'+n]=A(s*.62,.7,.1);J['ha'+n]=A(s*.74,.4,.22);J['th'+n]=A(s*.2,.4,.02);J['sh'+n]=A(s*.31,.22,.08);J['ft'+n]=A(s*.34,.06,.12);U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];f.D['ua'+n]=(E-U)/np.linalg.norm(E-U);f.D['fa'+n]=(H-E)/np.linalg.norm(H-E);f.D['ha'+n]=f.D['fa'+n]
        f.cap(U-A(s*.1,0,0),E,.1,.066,W,c,'ua'+n,k=.05);f.cap(E,H,.07,.05,W,c,'fa'+n,k=.04);f.path([U+A(0,.05,-.02),(U+E)/2+A(0,.06,.04),E],[.04,.03,.03],W,0x4a3626,'ua'+n,k=.02)
        for i in range(4):a=(i-1.5)*.5;f.path([H,H+A(s*(.05+.02*i),-.09,.05*math.cos(a)+.09*math.sin(a)),H+A(s*.05*math.cos(a),-.24,.06+.17*math.sin(a))],[.034,.026,.004],W,0x4a3626,'ha'+n,k=.02)
        f.path([E,E+A(s*.12,.1,-.05),E+A(s*.15,.22,-.03)],[.03,.018,.003],W,0x4a3626,'fa'+n,k=.02)
        f.cap(J['th'+n],J['sh'+n],.13,.085,W,c,'th'+n,k=.07);f.cap(J['sh'+n],J['ft'+n],.085,.07,W,c,'sh'+n,k=.04)
        for i in range(5):a=(i-2)*.62+s*.45;p=J['ft'+n];f.path([p,p+A(math.sin(a)*.14,-.01,math.cos(a)*.14),p+A(math.sin(a)*.28,-.055,math.cos(a)*.28)],[.06,.04,.006],W,0x4a3626,'ft'+n,k=.03)
    for (x,y,z,q) in((.3,.88,-.22,.07),(.36,.8,-.14,.055),(-.38,.78,.1,.065),(-.33,.7,.2,.05),(.1,1.22,-.15,.05),(-.15,1.23,-.1,.06)):f.dome((x,y,z),(q,q*.55,q),-.0,SCALE if 0 else LEATHER,0xb8562a,'chest' if y>.75 else 'spine',t=.012,layer='mush');f.cap((x,y-.05,z),(x,y+.01,z),.016,.014,LEATHER,0xd8c8a0,'chest' if y>.75 else 'spine',layer='mush2')
    return f
def troll():
    "the first of the seven: a hill that got up. A forest on his back, a stone crown grown into his skull"
    f=Fig(23);o=man(f,tone=0x69705f,dark=0x3a4034,w=1.72,b=2.35,arm=2.75,leg=2.15,belly=.13,gaunt=.0,head=1.42,sh=1.16,hd=(0,.075,.1),mat=BONE,hands=2.35,feet=1.95,claws=.05,al=1.4,jaw=1.75,spread=.5,eye=0xffb030,teeth=0xc8b888);J=f.J;hd=J['head'];r=R0(23);U_=lambda a,b:r.uniform(a,b)
    ST=(0x6e6c66,0x5a5a56,0x7c786e,0x4c4e4a);MO=(0x3a5a1c,0x2e4a18,0x4c6a22,0x26401a);S=o.mat
    # a hump under the forest, a neck that cannot be seen
    f.ell((0,1.4,-.13),(.33,.2,.2),S,o.tone,'chest',k=.09);f.ell((0,1.2,-.12),(.27,.2,.16),S,o.tone,'spine',k=.09,b1='chest',ya=1.12,yb=1.28)
    # the face: a heavy brow of stone, a nose like a root, tusks, a beard of moss
    f.cap(hd+A(-.1,.135,.115),hd+A(.1,.135,.115),.04,.04,BONE,ST[1],'head',layer='brow',k=.02);f.ell(hd+A(0,.15,.135),(.034,.034,.034),BONE,ST[0],'head',layer='brow',k=.02)
    f.path([hd+A(0,.12,.14),hd+A(0,.075,.19),hd+A(.004,.03,.2)],[.03,.04,.05],S,0x7a7464,'head',k=.02);[f.ell(hd+A(s*.04,.035,.175),(.028,.024,.03),S,0x7a7464,'head',k=.015) for s in(-1,1)]
    for s in(-1,1):
        q=lambda t:hd+A(s*(.066+.085*math.sin(t*1.7)),-.05+.03*t+.12*t*t,.115+.075*math.sin(t*2.1));[f.cap(q(i/9),q((i+1)/9),.026-.0025*i,.026-.0025*(i+1),HORN,0xc0b088,'jaw',layer='tusk',k=.012) for i in range(9)]
        f.cap(hd+A(s*.1,.09,0),hd+A(s*.27,.15,-.07),.044,.006,S,0x5e6456,'head',sz=.5,k=.02);f.cap(hd+A(s*.045,-.055,.1),hd+A(s*.052,-.01,.115),.012,.004,HORN,0xc8b888,'jaw',layer='tusk',k=.003)
    for i in range(34):
        a=(i%17-8)/8*1.15;k=i//17;p=hd+A(math.sin(a)*(.1+.01*k),-.075-.012*k,.035+math.cos(a)*(.1-.02*k));L=U_(.14,.3)*(1-.35*abs(a)/1.15);f.path([p,p+A(math.sin(a)*.04,-L*.45,.07),p+A(math.sin(a)*.04+U_(-.02,.02),-L,.085)],[.02,.016,.003],HAIR,MO[i%4],'jaw',layer='beard%d'%(i%3),k=.012,sz=.7)
    # the crown: seven points of black stone, four are broken, between the brows a shard that still burns
    for i in range(18):
        a=i/18*6.283;p=hd+A(math.sin(a)*.142,.215+.012*math.sin(a*3),-.012+math.cos(a)*.15);f.box(p,(.029,.036+.01*(i%3),.024),BONE,0x34323a if i%2 else 0x413e46,'head',R=rot(0,a,U_(-.12,.12)),r=.005,layer='crn%d'%(i%2),k=.004)
    for i in range(7):
        a=(i/7)*6.283;w=i in(0,2,5);h=(.24 if i==0 else .17) if w else U_(.035,.06);p=hd+A(math.sin(a)*.142,.235,-.012+math.cos(a)*.15);f.cone(p,p+A(math.sin(a)*.03,h,math.cos(a)*.03),.032,.003 if w else .021,BONE,0x34323a,'head',layer='crn0',k=.006)
    f.ell(hd+A(0,.232,.158),(.025,.044,.016),GLOW,0xff5a18,'head',layer='shard',k=0,R=rot(0,0,.12))
    for i in range(6):a=i*1.05;p=hd+A(0,.232,.153);f.path([p,p+A(math.sin(a)*.035,math.cos(a)*.03,-.004),p+A(math.sin(a+.4)*.06,math.cos(a+.4)*.048,-.02)],[.0045,.003,.0015],GLOW,0xff5a18,'head',layer='shard',k=.002)
    # stone has grown over the shoulders, the forearms, the shins and down the back
    def slab(p,n,sz,b,l):
        n=n/np.linalg.norm(n);R=axis(n,U_(0,3));f.box(p,(sz*U_(.8,1.15),sz*U_(.35,.5),sz*U_(.75,1.05)),BONE,ST[r.randint(4)],b,R=R@rot(U_(-.2,.2),0,U_(-.2,.2)),r=sz*.13,layer=l,k=.012)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];K,An=J['sh'+n],J['ft'+n]
        for i in range(9):a=i*2.4;d=A(s*(.55+.4*math.sin(a)),.75+.2*math.cos(a*.7),.65*math.cos(a));d/=np.linalg.norm(d);slab(U+d*.172+D*.03*(i%3),d,.074,'ua'+n,'sl%d'%(i%3)+n)
        for i in range(10):a=i*2.1;q=axis(D)@A(math.sin(a),0,math.cos(a));slab(E+(H-E)*(.1+.075*i)+q*(.108-.004*i),q,.052,'fa'+n,'sf%d'%(i%3)+n)
        for i in range(9):a=(i%3-1)*.75;q=A(math.sin(a),.05,math.cos(a));slab(K+(An-K)*(.02+.1*i)+q*(.1-.004*i),q,.045,'sh'+n,'ss%d'%(i%2)+n)
        for i in range(4):f.ell(K+A(math.sin(i*1.6-1.6)*.07,.05,.05+.03*math.cos(i*1.6-1.6)),(.04,.036,.032),BONE,ST[i%4],'sh'+n,layer='kn'+n,k=.012)
        # moss runs down the arms
        for i in range(16):p=U+(E-U)*U_(-.1,.9)+A(s*.098*U_(.3,1.),.045,U_(-.08,.08));f.cap(p,p+A(s*U_(0,.03),-U_(.06,.16),U_(-.02,.02)),.022,.003,HAIR,MO[i%4],'ua'+n,layer='mo%d'%(i%2)+n,k=.012,sz=.6)
        for i in range(9):p=E+(H-E)*U_(0,.7)+A(s*.075,.0,U_(-.05,.05));f.cap(p,p+A(0,-U_(.05,.13),0),.018,.003,HAIR,MO[(i+1)%4],'fa'+n,layer='mf'+n,k=.01,sz=.6)
    for i in range(20):a=(i%5-2)*.42;y=1.52-.1*(i//5)+U_(-.02,.02);q=A(math.sin(a),.35-.14*(i//5),-math.cos(a));q/=np.linalg.norm(q);b='chest' if y>1.24 else 'spine';slab(A(0,y-.06,-.13)+q*A(.33,.16,.2),q,.075,b,'bk%d'%(i%4))
    # turf over the hump and the shoulders
    [f.ell(J['ua'+n]+A(-s*.05,.14,-.03),(.13,.045,.12),HAIR,MO[1],'chest',layer='turf',k=.05) for n,s in(('L',-1),('R',1))];f.ell((0,1.5,-.16),(.37,.135,.21),HAIR,MO[1],'chest',layer='turf',k=.05);[f.ell((U_(-.36,.36),U_(1.44,1.6),U_(-.32,-.04)),(U_(.05,.09),U_(.03,.05),U_(.05,.08)),HAIR,MO[i%4],'chest',layer='turf',k=.04) for i in range(16)]
    for i in range(30):a=U_(-1.5,1.5);p=A(math.sin(a)*.35,U_(1.4,1.52),-.13-math.cos(a)*.17);f.path([p,p+A(math.sin(a)*.02,-.09,-math.cos(a)*.02),p+A(math.sin(a)*.0,-U_(.15,.32),-math.cos(a)*.0)],[.018,.014,.003],HAIR,MO[i%4],'chest',layer='vin%d'%(i%2),k=.01,sz=.6,b1='spine')
    # the forest: firs, one dead, one birch bent by the wind
    TR=[(-.24,1.53,-.17,.42),(-.08,1.6,-.21,.56),(.12,1.59,-.19,.47),(.27,1.52,-.15,.36),(-.17,1.5,-.3,.33),(.05,1.5,-.33,.4),(.2,1.46,-.3,.3),(-.35,1.48,-.08,.25),(.38,1.47,-.06,.22)]
    for j,(x,y,z,h) in enumerate(TR):
        c=A(x,y,z);t=A(x*.35+U_(-.04,.04),1,-.22+U_(-.05,.05));t/=np.linalg.norm(t);R=axis(t);l='fir%d'%(j%3)
        if j==6:f.path([c,c+t*h*.5,c+t*h],[.018,.012,.004],WOOD,0x5a5048,'chest',layer='dead',k=.008);[f.path([c+t*h*q,c+t*h*q+R@A(math.sin(a)*.09,.03,math.cos(a)*.09),c+t*h*q+R@A(math.sin(a)*.13,.08,math.cos(a)*.13)],[.008,.005,.0015],WOOD,0x5a5048,'chest',layer='dead',k=.005) for q,a in((.35,0),(.5,2.2),(.62,4.2),(.75,1.1))];continue
        f.cap(c-t*.02,c+t*h*.9,.017+.012*h,.005,WOOD,0x3e2c1e,'chest',layer='trk',k=.02);m=5
        for i in range(m):
            q=i/m;b=c+t*h*(.2+.74*q);w=(.115*h/.42)*(1-q*.82)
            for e in range(9):a=e/9*6.283+i*.5;d=R@A(math.sin(a),-.42,math.cos(a));f.cap(b+t*h*.1,b+d*w*U_(.85,1.12),.021*h/.42*(1.1-q*.6),.004,HAIR,(0x1e3c1a,0x28481e,0x183018)[(e+i)%3],'chest',layer=l,k=.008,sz=.75)
    # toadstools, a nest, old steel left in his hide by those who came before
    for i,(x,y,z,q) in enumerate(((-.3,1.33,-.22,.045),(-.34,1.27,-.17,.035),(.33,1.3,-.2,.04),(.28,1.22,-.24,.05),(-.2,1.12,-.27,.036))):f.dome((x,y,z),(q,q*.6,q),0,LEATHER,0xb0522a,'chest',t=.01,layer='mush');f.cap((x,y-.05,z+.01),(x,y+.01,z),.012,.01,LEATHER,0xd8c8a0,'chest',layer='mush',k=.006)
    for p,d,b in((A(.14,1.34,.15),A(.35,.5,1),'chest'),(A(-.27,1.5,.0),A(-.5,1,.35),'chest'),(A(-.1,1.12,-.27),A(-.3,.3,-1),'spine'),(A(.12,.72,.15),A(.5,.35,1),'thR')):
        d=d/np.linalg.norm(d);R=axis(d);f.box(p+d*.05,(.0085,.075,.0028),STEEL,0x8a8c90,b,R=R,r=.0015,layer='swd',k=.002);f.box(p+d*.125,(.026,.0045,.005),IRON,0x7a6a4a,b,R=R,r=.002,layer='swd',k=.002);f.cap(p+d*.125,p+d*.165,.0048,.0042,LEATHER,0x2a1a10,b,layer='swd',k=.002)
    # a hide round the hips, held by a ship's rope; skulls of men look like beads on it
    ring(f,(0,.99,.02),.27,.235,.026,LEATHER,0x6a5230,'pelvis',n=22);ring(f,(0,.955,.02),.275,.24,.018,LEATHER,0x5a4426,'pelvis',n=22)
    for i in range(13):a=(i-6)*.34;skull(f,(math.sin(a)*.29,.925-.012*(i%2),.03+math.cos(a)*.255),.42,'pelvis',layer='tr%d'%(i%2),R=rot(.1,a,U_(-.3,.3)),jaw=i%3!=0)
    skirt(f,.5,.97,.34,.25,LEATHER,0x4a3826,'tab',sz=.86,z=.01);hem(f,'tab',(0,.56,0),(0,1,0),.13,7);[f.cut('box',(s*.36,.6,0),(.1,.3,.5),layer='tab',R=rot(0,0,s*.16),k=.004) for s in(-1,1)]
    # the club: an oak torn out with its roots, stones and blades stuck in the wood
    f.par[20]=11;H=J['haR']+f.D['haR']*.15;J['e2']=H;z=A(0,0,1);q=lambda t:H+A(.02*math.sin(t*4),.018*math.sin(t*5+1),t);n=10
    for i in range(n):a,b=-.3+1.45*i/n,-.3+1.45*(i+1)/n;w=lambda t:.043+.062*sm_((t+.1)/1.1);f.cap(q(a),q(b),w(a),w(b),WOOD,0x4a3626,'e2',layer='clv',k=.03)
    for i in range(13):a=i*.483+U_(-.1,.1);d=A(math.sin(a),math.cos(a),0);p=q(1.12)+d*.07;f.path([p,p+d*.09+z*U_(.03,.1),p+d*U_(.14,.2)+z*U_(.05,.2)],[.04,.025,.005],WOOD,0x3c2c1e,'e2',layer='clv',k=.025)
    for i in range(9):a=i*2.4;t=.55+.065*i;d=A(math.sin(a),math.cos(a),0);f.ell(q(t)+d*(w(t)+.005),(U_(.03,.05),U_(.03,.05),U_(.03,.05)),BONE,ST[i%4],'e2',layer='clr%d'%(i%2),k=.01)
    for i in range(3):a=1+i*2.1;t=.7+.17*i;d=A(math.sin(a),math.cos(a),.2);f.box(q(t)+d*.15,(.012,.07,.003),STEEL,0x7a7c80,'e2',R=axis(d),r=.0015,layer='clr0',k=.002)
    f.cap(q(-.1),q(.12),.055,.055,LEATHER,0x3a2818,'e2',layer='grp',k=.008)
    # warts on the great belly, and an old cut across it held shut with thick stitches
    bc,br=A(0,1.1,.166),A(.323,.196,.198)
    for i in range(22):th=U_(-1.1,1.1);ph_=U_(-.7,.7);n_=A(math.sin(th)*math.cos(ph_),math.sin(ph_),math.cos(th)*math.cos(ph_));f.ell(bc+n_*br*1.0,(U_(.008,.018),)*3,S,0x5a6050,'spine',k=.008,b1='pelvis',ya=1.02,yb=1.12)
    for i in range(9):
        th=-.55+i*.13;ph_=-.15+i*.04;n_=A(math.sin(th)*math.cos(ph_),math.sin(ph_),math.cos(th)*math.cos(ph_));q=bc+n_*br;f.cut('ell',q,(.03,.006,.012),k=.004)
        if i%2==0:f.cap(q+A(0,.022,.004),q-A(0,.022,-.004),.005,.005,LEATHER,0x1e1810,'spine',layer='grp',k=0)
    f.spot(bc+A(math.sin(-.05)*.32,-.0,.19),.09,0x3a1810,.6,.6,.5)
    for i in range(5):f.spot(A(U_(-.2,.2),U_(1.1,1.4),.2),.07,0x3a4a22,.6,.9,.8)
    return f
def queen():
    "the second of the seven: she drowned and the bog kept her. Roots instead of legs, a green heart between the ribs"
    f=Fig(29);o=man(f,tone=0x86a08c,dark=0x3e5548,w=.98,b=.82,arm=.86,leg=.7,gaunt=1.15,head=.98,sh=.98,hands=1.75,feet=0,claws=.13,al=1.52,jaw=.78,spread=.6,eye=0x9cff4a,teeth=0xb8b48a);f.P=[q for q in f.P if int(q['b0']) not in(12,13,14,15,16,17)];J=f.J;hd=J['head'];r=R0(29);U_=lambda a,b:r.uniform(a,b)
    W=(0x3a2e22,0x2c241c,0x46382a);HR=(0x16241c,0x1e3022,0x0e1814,0x2a3e26);LF=(0x2e5a24,0x3e6e2a,0x24481e)
    # roots: eighteen of them, on four joints, they carry her through the mud
    for i,n in enumerate(('e0','e1','e2','e3')):f.par[18+i]=0;J[n]=A((-1,1,-1,1)[i]*.13,.62,(1,1,-1,-1)[i]*.12)
    f.cap((0,.98,0),(0,.62,0),.135,.19,WOOD,W[0],'pelvis',sx=1.1,layer='root',k=.05)
    for i in range(22):
        a=i/22*6.283+U_(-.1,.1);d=A(math.sin(a),0,math.cos(a));t=A(-d[2],0,d[0]);b='e%d'%((0 if d[2]>0 else 2)+(1 if d[0]>0 else 0));L=U_(.62,1.02);w=U_(.05,.082);k=U_(-.22,.22)
        P=[A(0,.9,0)+d*.1,A(0,.62,0)+d*.2+t*k*.2,A(0,.3,0)+d*.32+t*k*.6,A(0,.09,0)+d*(.32+L*.35)+t*k,A(0,.05,0)+d*(.32+L*.7)+t*k*.6,A(0,.13 if i%3 else .32,0)+d*(.32+L*.95)+t*k*.2]
        f.path(P,[w*1.1,w,w*.86,w*.66,w*.4,.007],WOOD,W[i%3],b,layer='rt%d'%(i%4),k=.03,b1='pelvis',ya=.6,yb=.9)
        if i%2:q=P[3];f.path([q,q+d*.1+t*.12+A(0,.02,0),q+d*.22+t*.2+A(0,.06,0)],[w*.45,w*.28,.004],WOOD,W[1],b,layer='rt%d'%(i%4),k=.02)
    for i in range(26):a=U_(0,6.28);y=U_(.62,1.0);p=A(math.sin(a)*(.15+.14*(1-y)),y,math.cos(a)*(.14+.14*(1-y)));f.path([p,p+A(math.sin(a)*.03,-.12,math.cos(a)*.03),p+A(math.sin(a)*.05,-U_(.2,.36),math.cos(a)*.05)],[.02,.014,.002],HAIR,LF[i%3],'pelvis',layer='wd%d'%(i%2),k=.01,sz=.55)
    # the heart of the bog: ribs torn open, a green light behind them
    f.cut('ell',(0,1.285,.12),(.052,.1,.07),layer='body',k=.022);f.ell((0,1.285,.055),(.05,.07,.04),GLOW,0x6cff3a,'chest',layer='heart',k=0)
    for s in(-1,1):
        for i in range(4):y=1.35-.045*i;f.path([A(s*.085,y+.012,.085),A(s*.04,y+.004,.122),A(s*.008,y-.008,.122)],[.0095,.0085,.004],BONE,0xc4c29a,'chest',layer='ribs',k=.006)
    for i in range(9):a=i*.7;p=A(.05*math.sin(a),1.285+.085*math.cos(a),.1);f.path([p,p+A(.05*math.sin(a),.05*math.cos(a),.0),p+A(.1*math.sin(a+.3),.1*math.cos(a+.2),-.03)],[.0065,.0045,.0015],GLOW,0x58e02c,'chest',layer='heart',k=.002)
    # weeds and shells for a gown
    for i in range(40):
        a=(i%20)/20*6.283;y=1.2-.09*(i//20);p=A(math.sin(a)*.132,y,-.0+math.cos(a)*.1);(abs(a-3.14)>2.75 and i<20) or f.path([p,p+A(math.sin(a)*.03,-.13,math.cos(a)*.03),p+A(math.sin(a)*.055,-U_(.22,.36),math.cos(a)*.055)],[.022,.018,.003],HAIR,LF[i%3],'spine',layer='gw%d'%(i%2),k=.012,sz=.5,b1='pelvis',ya=1.05,yb=.92)
    ring(f,(0,1.12,.0),.135,.108,.012,BONE,0xb8b48c,'spine',n=20,layer='belt')
    for i in range(7):a=(i-3)*.42;skull(f,(math.sin(a)*.15,1.075,math.cos(a)*.122),.3,'spine',layer='tr%d'%(i%2),R=rot(.1,a,U_(-.3,.3)),jaw=False,col=0xa8ac84)
    # shoulders: lily leaves, a flower, driftwood spikes
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n]
        for i in range(4):q=U+A(s*(.0+.028*i),.045-.022*i,.0);f.dome(q,(.082-.007*i,.036,.09-.007*i),.0,SCALE,LF[i%3],'ua'+n,R=rot(.15*(i-1),0,-s*(.35+.18*i)),t=.007,layer='lf%d'%(i%2)+n)
        for i in range(5):p=U+A(s*(.02+.02*i),.04,-.03-.015*i);f.path([p,p+A(s*(.05+.02*i),.09+.02*i,-.05),p+A(s*(.06+.045*i),.2+.02*i-.02*i*i,-.07)],[.017,.011,.002],WOOD,W[i%3],'ua'+n,layer='spk'+n,k=.01)
        for i in range(10):t=U_(0,.95);p=E+(H-E)*t+A(s*.02,-.005,0);f.path([p,p+A(s*.01,-.08,0),p+A(U_(-.02,.02),-U_(.14,.3)*(1-.4*t),U_(-.02,.02))],[.014,.01,.002],HAIR,LF[i%3],'fa'+n,layer='sl%d'%(i%2)+n,k=.008,sz=.5)
        f.path([U+D*.05,U+D*.16+A(0,.0,.045),E+D*.02,E+(H-E)*.4+A(0,0,.032),H-D*.02],[.012,.014,.012,.011,.006],WOOD,W[2],'ua'+n,layer='vn'+n,k=.01,b1='fa'+n,ya=float((U+D*.38)[1]),yb=float((U+D*.5)[1]))
    c=J['uaL']+A(-.03,.075,.05)
    for k in range(2):
        for i in range(8):a=i/8*6.283+k*.39;d=A(math.sin(a),.55+.6*k,math.cos(a));f.cap(c,c+d*(.055-.012*k),.007,.016-.004*k,MEMB,0xd8c8d8 if k else 0xb890b8,'uaL',sz=.4,layer='lily%d'%k,k=.004)
    f.ell(c+A(0,.025,0),(.012,.012,.012),GOLD,0xd8b040,'uaL',layer='lily0',k=.003)
    # wet hair down to the water
    for i in range(74):
        a=(i%37)/36*4.7-2.35;k=i//37;h0=hd+A(math.sin(a)*(.07+.012*k),.13-.05*k-.03*abs(math.sin(a)),-.012-math.cos(a)*-.0-abs(math.cos(a/2))*.06);b_=-1 if abs(a)<1.7 else .35
        q=A(math.sin(a)*(.115+.02*k),1.5,-.06-.055*math.cos(a));L=U_(.35,.78);e=A(math.sin(a)*U_(.13,.2),1.5-L,-.08-.1*math.cos(a)+U_(-.02,.02))
        if abs(a)>1.75:q=q+A(0,0,.05);e=e+A(0,.12,.13)
        f.path([h0,q],[.02,.021],HAIR,HR[i%4],'head',layer='hr%d'%(i%4),k=.012,sz=.6);f.path([q,(q+e)/2+A(0,0,-.015),e],[.021,.018,.003],HAIR,HR[i%4],'chest',layer='hr%d'%(i%4),k=.012,sz=.6)
    f.ell(hd+A(0,.12,-.03),(.083,.075,.09),HAIR,HR[0],'head',layer='hr0',k=.02)
    # the crown: drowned antlers and reeds, one green shard on the brow
    ring(f,hd+A(0,.158,-.008),.082,.092,.012,WOOD,W[1],'head',n=18,layer='crn',tilt=.12)
    for s in(-1,1):
        g=lambda t:hd+A(s*(.055+.2*math.sin(t*1.5)),.16+.34*t,-.03-.1*t+.06*t*t);[f.cap(g(i/8),g((i+1)/8),.019-.0018*i,.019-.0018*(i+1),HORN,0x8a8468,'head',layer='ant',k=.008) for i in range(8)]
        for t,x,y,z,l in((.22,.4,.7,.6,.1),(.42,1.0,.55,.1,.13),(.62,-.25,.9,.45,.12),(.8,.8,.7,-.2,.1)):p=g(t);d=A(s*x,y,z);d/=np.linalg.norm(d);f.path([p,p+d*l*.55,p+d*l+A(0,.03,0)],[.012,.009,.002],HORN,0x8a8468,'head',layer='ant',k=.008)
        for i in range(5):p=g(.3+.14*i);f.path([p,p+A(0,-.07,.005),p+A(U_(-.02,.02),-U_(.12,.24),0)],[.008,.007,.0015],HAIR,LF[i%3],'head',layer='mos',k=.006,sz=.5)
    for i in range(9):a=(i-4)*.36;p=hd+A(math.sin(a)*.08,.165,-.008+math.cos(a)*.088);f.cap(p,p+A(math.sin(a)*.02,.05+.05*(i%2)+.05*(i==4),math.cos(a)*.02),.009,.0015,BONE,0xb8b48c,'head',layer='crn',k=.006)
    f.ell(hd+A(0,.172,.094),(.0135,.026,.009),GLOW,0x7cff40,'head',layer='shard',k=0);return f
def sandk():
    "the fourth of the seven: he ordered the desert to bury his name with him, and it did. A mummy under a broken mask of gold"
    f=Fig(53);T0=0x7a5c3a;o=man(f,tone=T0,dark=0x3a2818,w=1.1,b=1.12,arm=1.0,leg=.92,gaunt=1.2,sh=1.16,hands=1.45,feet=1.15,claws=.07,al=1.2,spread=.6,nohead=1);J=f.J;hd=J['head'];r=R0(53);U_=lambda a,b:r.uniform(a,b)
    LN=(0x9c8862,0x86724c,0x705c3c,0xa8966e);GD=0xa8782a;DK=0x16202e;AM=0xffa828;BC=0xc8b48c
    # strips of linen: they go round the arms, the legs and the body, some hang loose
    def wrap(a,b,ra,rb,n,bone,lay,sz=1,skip=.12):
        a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;L=np.linalg.norm(d);d/=L;R=axis(d)
        for i in range(n):
            if U_(0,1)<skip:continue
            t=(i+.5)/n;c=a+(b-a)*t;q=ra+(rb-ra)*t;Q=R@rot(U_(-.28,.28),0,U_(-.28,.28));P=[c+Q@A(math.sin(k/12*6.2832)*q,0,math.cos(k/12*6.2832)*q*sz) for k in range(13)];f.path(P,[L/n*.44]*13,CLOTH,LN[i%4],bone,layer=lay+str(i%2),k=.004,sx=.34)
    def loose(p,d,L,bone,lay='ls',w=.022):
        p=np.asarray(p,float);d=np.asarray(d,float);f.path([p,p+d*L*.35+A(0,-.12*L,0),p+d*L*.55+A(0,-.55*L,0),p+d*L*.5+A(0,-L,0)],[w,w*.95,w*.8,w*.3],CLOTH,LN[int(U_(0,3.9))],bone,layer=lay,k=.004,sz=.28)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];wrap(U+D*.13,E-D*.02,.056,.046,7,'ua'+n,'wu'+n);wrap(E+D*.05,H-D*.0,.047,.034,8,'fa'+n,'wf'+n,skip=.05)
        k_=J['sh'+n];an=J['ft'+n];h=J['th'+n];wrap(h+A(0,-.16,0),k_+A(0,.05,0),.083,.062,7,'th'+n,'wt'+n,1.08);wrap(k_+A(0,-.05,0),an+A(0,.05,0),.058,.038,8,'sh'+n,'ws'+n,1.1,.06)
        for i in range(3):loose(E+D*(.04+.07*i)+A(s*.02,-.02,0),A(s*.25,0,U_(-.4,.2)),U_(.2,.42),'fa'+n)
        loose(k_+A(s*.04,-.06,-.02),A(s*.3,0,-.4),.26,'sh'+n)
        # gold on the arms: a wide bracelet, a ring over the elbow, shoulders of scale plates
        f.plate(E+(H-E)*.8,axis(H-E),.055,.053,.045,GOLD,GD,'fa'+n,ang=6.2,layer='gb',bead=.006);f.plate(E+(H-E)*.8,axis(H-E),.018,.056,.05,GOLD,DK,'fa'+n,ang=6.2,layer='gb2')
        f.plate(U+(E-U)*.62,axis(E-U),.03,.06,.056,GOLD,GD,'ua'+n,ang=6.2,layer='gb',bead=.005)
        R=axis(-D)@rot(0,0,s*.45)
        for i in range(4):f.dome(U+D*(-.005+.043*i)+A(s*.016,.018,0),(.112-.004*i,.115,.12-.005*i),.018,GOLD if i%2==0 else IRON,GD if i%2==0 else 0x2a2a30,'ua'+n,R=R,t=.0085,layer='pd%d'%i+n)
        for i in range(3):p=U+A(s*(.03+.045*i),.1-.03*i,-.01);f.cap(p,p+A(s*(.045+.04*i),.15-.025*i,-.02),.021,.002,HORN,0x2a221a,'ua'+n,layer='sp',k=.008)
        # sandals of gold and iron
        f.ell(an+A(s*.01,-.055,.05),(.052,.016,.13),LEATHER,0x3a2414,'ft'+n,layer='snd',k=.006);f.plate(an+A(0,-.02,-.006),rot(),.05,.052,.055,GOLD,GD,'ft'+n,ang=4.4,layer='gb')
        K=k_;f.plate(K+(an-K)*.45+A(0,0,.012),axis(an-K),.13,.062,.05,GOLD,GD,'sh'+n,ang=3.0,layer='gr',keel=.012,bead=.006);f.ell(K+A(0,.01,.05),(.045,.055,.03),GOLD,GD,'sh'+n,layer='gr',k=.01)
    wrap((0,1.0,0),(0,1.24,0),.148,.16,7,'spine','wb',.78,.1)
    for i in range(3):f.path([A(-.16,1.2+.06*i,.075),A(-.05,1.27+.05*i,.125),A(.08,1.33+.03*i,.118),A(.17,1.4,.05)],[.021]*4,CLOTH,LN[i],'chest',layer='wx',k=.004,sz=.32)
    # the breast is torn open: ribs and a heart of hot sand
    f.cut('ell',(.0,1.25,.125),(.05,.085,.06),layer='body',k=.018);f.ell((0,1.25,.062),(.044,.066,.034),GLOW,AM,'chest',layer='heart',k=0)
    for s in(-1,1):
        for i in range(4):y=1.305-.036*i;f.path([A(s*.09,y+.012,.095),A(s*.045,y+.004,.132),A(s*.008,y-.008,.133)],[.0095,.0085,.0045],BONE,BC,'chest',layer='ribs',k=.006)
    for i in range(8):a=i*.785;p=A(.045*math.sin(a),1.25+.072*math.cos(a),.118);f.path([p,p+A(.045*math.sin(a),.045*math.cos(a),.004),p+A(.085*math.sin(a+.25),.085*math.cos(a+.2),-.02)],[.0055,.004,.0015],GLOW,AM,'chest',layer='heart',k=.002)
    # the broad collar of a pharaoh, five rows of gold and dark enamel
    for j in range(5):
        for i in range(26):
            a=(i+.5*(j%2))/26*6.2832;q=A(math.sin(a),0,math.cos(a));p=A(0,1.52-.024*j-.012*max(0,math.cos(a))*j,-.015)+q*A(.082+.033*j,0,.072+.022*j);R=axis(q*A(1,0,1)*.95+A(0,-.62-.06*j,0));f.box(p,(.0125+.0022*j,.0185,.0052),GOLD,(GD,DK,GD,0x7a1c14,GD)[j],'chest' if j else 'neck',R=R,r=.004,layer='co%d'%(j%2),k=.002)
    for i in range(13):a=(i-6)*.2;q=A(math.sin(a),0,math.cos(a));p=A(0,1.385-.05*math.cos(a),-.015)+q*A(.222,0,.168);f.ell(p,(.0085,.016,.0085),GOLD,GD,'chest',layer='co0',k=.002)
    # belt, a scarab, a pleated kilt with a stiff golden front and torn linen
    ring(f,(0,1.0,0),.172,.142,.02,GOLD,GD,'pelvis',n=24,layer='belt');ring(f,(0,.965,0),.178,.148,.013,LEATHER,0x241810,'pelvis',n=24,layer='belt')
    c0=A(0,.985,.165);f.ell(c0,(.042,.05,.022),GOLD,0x1c3440,'pelvis',layer='scb',k=.004);f.ell(c0+A(0,.045,.004),(.026,.018,.018),GOLD,GD,'pelvis',layer='scb',k=.006);f.ell(c0+A(0,.0,.02),(.012,.016,.008),GLOW,AM,'pelvis',layer='heart',k=0)
    for s in(-1,1):
        for i in range(3):f.path([c0+A(s*.03,.024-.024*i,.004),c0+A(s*.065,.04-.034*i,.006),c0+A(s*.08,.02-.045*i,.0)],[.007,.006,.002],GOLD,GD,'pelvis',layer='scb',k=.004)
        for i in range(6):t=i/5;f.path([c0+A(s*.035,.02,-.002),c0+A(s*(.12+.02*i),.06-.028*i,-.02),c0+A(s*(.19-.012*i),.05-.04*i,-.055)],[.0085,.0085,.003],GOLD,(GD,DK)[i%2],'pelvis',layer='wn%d'%(i%2),k=.002,sz=.4)
    skirt(f,.46,.975,.262,.17,CLOTH,0xa8916a,'kl',sz=.84);hem(f,'kl',(0,.52,0),(0,1,0),.1,9)
    for i in range(34):a=i/34*6.2832;q=A(math.sin(a),0,math.cos(a));f.cap(A(0,.95,0)+q*A(.182,0,.155),A(0,.56,0)+q*A(.252,0,.215),.0085,.011,CLOTH,LN[i%4],'pelvis',layer='kl',k=.008,b1='skirt',ya=.88,yb=.5)
    for i in range(7):y=.9-.062*i;w=.05+.006*i;f.box(A(0,y,.168+.012*i),(w,.0275,.006),GOLD,(GD,DK,GD,0x7a1c14)[i%4],'pelvis',R=rot(-.17),r=.004,layer='pn%d'%(i%2),k=.002)
    for i in range(12):a=1.1+i/11*4.1;q=A(math.sin(a),0,math.cos(a));loose(A(0,.9-.05*(i%3),0)+q*A(.2,0,.17),q*.25,U_(.4,.7),'pelvis','lk',.032)
    # a train of rotten cloth on two joints
    f.par[18]=2;f.par[19]=18;J['e0']=A(0,1.42,-.15);J['e1']=A(0,.95,-.24)
    for i in range(-5,6):x=i*.056;f.path([(x*.75,1.46,-.125),(x*1.1,1.2,-.205+.004*i*i*.8),(x*1.45,.8,-.255+.006*i*i),(x*1.75,.2+.03*abs(i),-.3+.009*i*i)],[.036,.046,.054,.05],CLOTH,(0x4a3420,0x5a4228)[i%2],'e0',sz=.3,layer='cape',k=.03,b1='e1',ya=1.05,yb=.8)
    hem(f,'cape',(0,.3,0),(0,1,0),.24,8)
    for p,w in(((.12,.62,-.3),.05),((-.16,.75,-.28),.045),((-.04,.5,-.32),.06),((.2,.9,-.24),.035)):f.cut('ell',p,(w*.6,w*1.7,.12),layer='cape',k=.01)
    # the skull, half of it under a mask of gold that is cracked down the middle
    skull(f,hd+A(0,.085,.012),1.13,'head',col=BC,eye=0);c=hd+A(0,.085,.012);P=lambda x,y,z:c+A(x,y,z)*1.13
    f.cap(hd+A(0,.0,-.02),A(0,1.48,-.03),.05,.062,SKIN,T0,'neck',layer='body',k=.03)
    for s in(-1,1):f.ell(P(s*.031,-.003,.07),(.0165,.014,.0145),GLOW,AM,'head',layer='eye',k=0)
    M_=dict(layer='msk',k=.012);f.ell(P(.03,.02,.02),(.075,.105,.1),GOLD,GD,'head',**M_);f.ell(P(.026,-.045,.055),(.055,.07,.066),GOLD,GD,'head',**M_);f.cap(P(.004,.03,.108),P(.006,-.028,.128),.0095,.0125,GOLD,GD,'head',**M_);f.path([P(.012,.035,.118),P(.045,.044,.108),P(.078,.024,.068)],[.007,.009,.005],GOLD,DK,'head',**M_)
    f.ell(P(.018,-.062,.108),(.022,.009,.012),GOLD,GD,'head',**M_);f.cut('ell',P(0,-.02,.0),(.077,.12,.082),layer='msk',k=.004);f.cut('box',P(-.112,0,.05),(.12,.3,.2),R=rot(0,0,.1),layer='msk',k=.002);f.cut('ell',P(.034,.0,.115),(.026,.0135,.05),layer='msk',k=.004)
    for i in range(6):f.cut('ell',P(-.004+.012*(i%2),.1-.036*i,.09),(.013,.02,.06),layer='msk',k=.002)
    for a,b in((P(.02,.09,.1),P(.05,.05,.1)),(P(.05,.05,.1),P(.045,.03,.112)),(P(.05,-.03,.095),P(.075,-.07,.05)),(P(.075,-.07,.05),P(.055,-.1,.06))):f.cut('cap',a,b,.0028,.0022,layer='msk',k=.001)
    # the striped hood
    H_=lambda x,y,z:hd+A(x,y+.09,z)
    f.ell(H_(0,.045,-.022),(.118,.105,.122),CLOTH,DK,'head',layer='nm',k=.01)
    for s in(-1,1):f.path([H_(s*.098,.06,.0),H_(s*.15,-.03,-.02),H_(s*.165,-.13,-.02),H_(s*.12,-.2,.03)],[.04,.05,.05,.026],CLOTH,DK,'head',layer='nm',k=.03,sz=.6);f.path([H_(s*.11,-.17,.05),H_(s*.1,-.25,.105),H_(s*.092,-.36,.125)],[.032,.034,.03],CLOTH,DK,'neck',layer='nm',k=.02,sz=.4)
    f.cut('ell',H_(0,-.02,.07),(.088,.135,.105),layer='nm',k=.008);f.cut('box',H_(0,-.2,.0),(.075,.12,.2),layer='nm',k=.01)
    for i in range(9):
        a=.35+i*.24;y=.045+.115*math.cos(a*.92);q=.128*math.sin(a*.92)+.004;f.path([H_(-math.sin(k*.35)*q*1.02,y-.012*abs(k)*.3,-.022+math.cos(k*.35)*q*1.04*(-1 if a>1.75 else 1)) for k in range(-4,5)],[.0075]*9,GOLD,GD,'head',layer='nms',k=.002)
    for s in(-1,1):
        for i in range(6):y=-.0-.034*i;x=.128+.036*math.sin(i*.5);f.path([H_(s*(x-.022),y+.004,.03),H_(s*(x+.006),y,.032),H_(s*(x+.027),y-.006,.012),H_(s*(x+.03),y-.012,-.03)],[.006,.0072,.0072,.005],GOLD,GD,'head',layer='nms',k=.002)
        for i in range(4):f.box(H_(s*.095,-.24-.034*i,.118),(.03,.0085,.012),GOLD,GD,'neck',r=.003,layer='nms',k=.002)
    # the crown: a black iron ring with tall blades, a rearing cobra of gold, a shard that burns
    ring(f,H_(0,.055,-.01),.112,.122,.0165,IRON,0x26262c,'head',n=26,layer='crn',tilt=.1);ring(f,H_(0,.083,-.013),.108,.118,.007,GOLD,GD,'head',n=26,layer='crn',tilt=.1)
    for i in range(13):
        a_=i/13*6.2832;d=A(math.sin(a_),0,math.cos(a_));p=H_(0,.075,-.012)+d*A(.11,0,.12);h=(.17,.27,.13)[i%3]*(1.0 if i!=5 else .4);b=abs(math.cos(a_))
        if d[2]>.86:continue
        f.path([p,p+A(0,h*.5,0)+d*.03,p+A(0,h,0)+d*.022],[.019,.0135,.002],IRON,0x2c2c34,'head',layer='crn',k=.006,sz=.6);f.cap(p+A(0,.01,0)+d*.012,p+A(0,h*.4,0)+d*.036,.004,.002,GOLD,GD,'head',layer='crn',k=.002)
    q=[H_(0,.05,.112),H_(0,.09,.142),H_(0,.14,.13),H_(0,.195,.122),H_(0,.222,.136),H_(0,.226,.165)];f.path(q,[.011,.0125,.014,.012,.0115,.0095],GOLD,GD,'head',layer='cob',k=.012);f.ell(H_(0,.15,.127),(.034,.05,.0095),GOLD,GD,'head',layer='cob',k=.012);f.ell(H_(0,.226,.172),(.0135,.0095,.021),GOLD,GD,'head',layer='cob',k=.008);f.ell(H_(0,.152,.139),(.0095,.024,.0075),GLOW,AM,'head',layer='shard',k=0)
    # the sickle sword, longer than a man
    f.par[20]=11;H=J['haR']+f.D['haR']*.095;J['e2']=H;z=A(0,0,1);f.cap(H-z*.3,H+z*.3,.021,.021,LEATHER,0x2a1a10,'e2',layer='kh')
    for i in range(7):f.tor(H+z*(-.27+.09*i),.022,.005,GOLD,GD,'e2',R=rot(1.57),layer='kh',k=.002)
    f.ell(H-z*.335,(.034,.034,.045),GOLD,GD,'e2',layer='kh',k=.008);f.cap(H+z*.31+A(0,.06,0),H+z*.31+A(0,-.06,0),.028,.028,GOLD,GD,'e2',layer='kh',k=.01)
    def kh(t):
        if t<.3:u=t/.3;return A(0,.0,.33+.42*u)
        u=(t-.3)/.7;a=-.15+u*2.75;return A(0,.36-.36*math.cos(a)-.02-.0*u,.75+.4*math.sin(a)+.1*u)
    n=22;pt=[H+kh(i/n) for i in range(n+1)];w=[.03 if i<6 else .03+.055*math.sin(min(1,(i-6)/9)*1.57)*(1 if i<17 else max(.05,1-(i-17)/5.2)) for i in range(n+1)];f.path(pt,w,BLADE,0x9a8450,'e2',layer='khb',k=.01,sx=.2)
    f.path([pt[i]+A(.0,0,0) for i in range(4,20)],[.0115 if i<18 else .006 for i in range(4,20)],GLOW,AM,'e2',layer='khg',k=.002,sx=1.35)
    return f
def siren():
    "the fifth of the seven: the sea took her on the way to her own wedding. A gown of kelp and nets, a crown of coral, an anchor chain, eight arms under the hem"
    f=Fig(67);T0=0x8fa3a6;o=man(f,tone=T0,dark=0x3c545c,w=.92,b=.78,arm=.82,leg=.7,gaunt=1.05,head=1.0,sh=.98,hands=1.45,feet=.8,claws=.1,al=1.32,jaw=.85,spread=.58,eye=0x58f0ff,teeth=0xc8ccb8);J=f.J;hd=J['head'];r=R0(67);U_=lambda a,b:r.uniform(a,b)
    KP=(0x1f3a34,0x16302e,0x2a4a3a,0x122624);CL=(0x7a8f90,0x5e7678,0x90a29c,0x4a6064);CO=(0x7c4034,0xa07460,0x5c2c28);PR=0xd8dcd0;GD=0x8a7a48;CY=0x48e4ff;TN=0x5a3c4c;SU=0xb89aa0
    # eight arms from under the hem, with rows of suckers
    for i in range(8):
        a=i/8*6.283+.39+U_(-.12,.12);d=A(math.sin(a),0,math.cos(a));t=A(-d[2],0,d[0]);k=(-1)**i*U_(.1,.24);L=U_(.55,.85);w=U_(.062,.08)
        P=[A(0,.55,0)+d*.1,A(0,.26,0)+d*.24,A(0,.07,0)+d*.4+t*k*.4,A(0,.045,0)+d*(.4+L*.4)+t*k,A(0,.05,0)+d*(.4+L*.72)+t*k*.4,A(0,.15,0)+d*(.4+L*.92)-t*k*.4,A(0,.27,0)+d*(.4+L*.84)-t*k*.9,A(0,.27,0)+d*(.4+L*.7)-t*k*.8]
        f.path(P,[w*1.1,w,w*.92,w*.74,w*.54,w*.36,w*.22,.006],SLIME,TN if i%2 else 0x4a3444,'pelvis',layer='tn%d'%(i%4),k=.03,b1='skirt',ya=.75,yb=.35)
        for j in range(9):
            u=j/9*4.2+1.6;q=int(u);g=P[q]*(1-u+q)+P[q+1]*(u-q);z=w*(1.0-.125*u);s=-1 if j%2 else 1;f.tor(g+t*s*z*.75+A(0,-z*.05,0),z*.26,z*.13,BONE,SU,'pelvis',R=axis(t*s+A(0,-.2,0))@rot(1.57),layer='tn%d'%(i%4),k=.004,b1='skirt',ya=.75,yb=.35)
    # the gown: long, wet, torn, two skirts of it, a net and kelp over them
    skirt(f,.1,1.0,.36,.15,CLOTH,CL[1],'gw',sz=.92);hem(f,'gw',(0,.2,0),(0,1,0),.14,11)
    for i in range(40):a=i/40*6.2832;q=A(math.sin(a),0,math.cos(a));f.cap(A(0,.98,0)+q*A(.155,0,.135),A(0,.17+.05*math.sin(i*2.3),0)+q*A(.36,0,.33),.0085,.0145,CLOTH,CL[i%4],'pelvis',layer='gw',k=.012,b1='skirt',ya=.88,yb=.4)
    for i in range(22):a=i/22*6.283+U_(-.1,.1);q=A(math.sin(a),0,math.cos(a));L=U_(.35,.75);f.path([A(0,1.0,0)+q*A(.158,0,.135),A(0,1.0-L*.45,0)+q*A(.235,0,.215),A(0,1.0-L,0)+q*A(.3,0,.28)],[.026,.03,.004],HAIR,KP[i%4],'pelvis',layer='kp%d'%(i%2),k=.008,sz=.35,b1='skirt',ya=.88,yb=.5)
    for i in range(16):a=i/16*6.283;f.path([A(.17*math.sin(a),.94,.148*math.cos(a)),A(.235*math.sin(a+.35),.72,.21*math.cos(a+.35)),A(.3*math.sin(a),.48,.27*math.cos(a))],[.0045]*3,LEATHER,0x9a8a62,'pelvis',layer='net0',k=.002,b1='skirt',ya=.88,yb=.5);f.path([A(.17*math.sin(a),.94,.148*math.cos(a)),A(.235*math.sin(a-.35),.72,.21*math.cos(a-.35)),A(.3*math.sin(a),.48,.27*math.cos(a))],[.0045]*3,LEATHER,0x9a8a62,'pelvis',layer='net1',k=.002,b1='skirt',ya=.88,yb=.5)
    for i in range(16):a=U_(0,6.28);y=U_(.3,.85);p=A(math.sin(a)*(.15+.23*(1-y)),y,math.cos(a)*(.135+.215*(1-y)));f.cone(p,p+A(math.sin(a),.25,math.cos(a))*.03,.022,.009,BONE,0xb4b09c,'pelvis',layer='bar',k=.006,b1='skirt',ya=.88,yb=.5)
    # a corset of whale bone, laced with a chain, pearls run round it
    for i in range(15):a=(i-7)*.43;q=A(math.sin(a),0,math.cos(a));f.path([A(0,.97,0)+q*A(.15,0,.128),A(0,1.12,0)+q*A(.127,0,.108),A(0,1.27,0)+q*A(.155,0,.128)],[.0125,.0105,.0085],BONE,0xb8b49a,'spine',layer='cor',k=.004,b1='chest',ya=1.14,yb=1.25)
    f.cap((0,.98,0),(0,1.24,0),.135,.133,CLOTH,0x27383c,'spine',sx=1.1,sz=.92,layer='crs',k=.02,b1='chest',ya=1.14,yb=1.25)
    ring(f,(0,.99,0),.165,.145,.017,IRON,0x4a4038,'pelvis',n=22,layer='belt');f.ell((0,.98,.15),(.05,.06,.02),IRON,0x3a332c,'pelvis',layer='belt',k=.004);f.ell((0,.98,.168),(.018,.028,.01),GLOW,CY,'pelvis',layer='heart',k=0)
    # the open throat of the chest: what sings in there
    f.cut('ell',(0,1.335,.115),(.026,.07,.05),layer='body',k=.016);f.ell((0,1.335,.062),(.026,.06,.03),GLOW,CY,'chest',layer='heart',k=0)
    for i in range(5):f.cap((-.034,1.385-.026*i,.098),(.034,1.378-.026*i,.098),.0028,.0028,HAIR,0x0c1416,'chest',layer='st',k=.001)
    for j in range(3):
        for i in range(15):a=(i-7)*(.2-.012*j);q=A(math.sin(a),0,math.cos(a));p=A(0,1.5-.03*j-(.05+.03*j)*max(0,math.cos(a)),-.012)+q*A(.085+.035*j,0,.078+.022*j);f.ell(p,(.0095+.001*j,)*3,BONE,PR,'chest' if j else 'neck',layer='pr%d'%(j%2),k=.001)
    # shoulders: shells and coral
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];R=axis(-D)@rot(0,0,s*.4)
        for i in range(3):f.dome(U+D*(.0+.045*i)+A(s*.012,.016,0),(.098-.01*i,.1,.108-.01*i),.02,BONE if i%2==0 else SCALE,(0x9a8f88,0x5a6a70,0x8a7a78)[i],'ua'+n,R=R,t=.0085,layer='sh%d'%i+n)
        def cor(p,d,L,w,dep,b,lay):
            d=d/np.linalg.norm(d);q=p+d*L;f.cap(p,q,w,w*.68,BONE,CO[dep%3],b,layer=lay,k=.008)
            if dep<3:
                for e in(-1,1):cor(q-d*L*.12,d+A(U_(-.25,.25)+e*.5,U_(-.05,.3),U_(-.4,.4)),L*U_(.6,.78),w*.68,dep+1,b,lay)
        for i in range(3):cor(U+A(s*(.02+.045*i),.09-.02*i,-.03),A(s*(.35+.3*i),1,-.3),.075-.008*i,.0135,0,'ua'+n,'co'+n)
        for i in range(7):t=U_(0,.9);p=E+(H-E)*t+A(s*.02,0,0);f.path([p,p+A(s*.012,-.1,0),p+A(0,-U_(.18,.36),U_(-.03,.03))],[.017,.014,.002],HAIR,KP[i%4],'fa'+n,layer='sl'+n,k=.008,sz=.4)
        for i in range(8):p=U+(E-U)*U_(.2,1)+A(s*.03,.012,U_(-.03,.03));f.cone(p,p+A(s*.6,.5,U_(-.5,.5))*.028,.014,.006,BONE,0xaaa692,'ua'+n,layer='bar',k=.005)
    # an anchor chain round the left arm, its end hangs
    E,H=J['faL'],J['haL'];D=(H-E)/np.linalg.norm(H-E)
    for i in range(20):a=i*.95;x=axis(D);q=E+D*(.03+.0125*i)+x@A(math.sin(a)*.044,0,math.cos(a)*.044);f.tor(q,.0165,.0052,IRON,0x5a4638,'faL',R=x@rot(1.57*(i%2),a,.4),layer='ch%d'%(i%2),k=.001)
    for i in range(9):f.tor(H+A(-.02,-.03-.026*i,0),.0165,.0052,IRON,0x5a4638,'faL',R=rot(0,1.57*(i%2),0),sx=.75,layer='ch%d'%(i%2),k=.001)
    c0=H+A(-.02,-.29,0);f.cap(c0,c0+A(0,-.15,0),.011,.012,IRON,0x4a3a30,'faL',layer='anc',k=.004);f.cap(c0+A(-.045,-.02,0),c0+A(.045,-.02,0),.008,.008,IRON,0x4a3a30,'faL',layer='anc',k=.004)
    for s in(-1,1):f.path([c0+A(0,-.15,0),c0+A(s*.05,-.14,0),c0+A(s*.085,-.09,0)],[.0125,.0115,.007],IRON,0x4a3a30,'faL',layer='anc',k=.004);f.cone(c0+A(s*.085,-.1,0),c0+A(s*.095,-.055,0),.022,.002,IRON,0x4a3a30,'faL',layer='anc',k=.003,sz=.4)
    # hair, a river of it, on two joints
    f.par[18]=4;f.par[19]=18;J['e0']=hd+A(0,.04,-.09);J['e1']=A(0,1.12,-.22)
    for i in range(46):
        x=(i%23-11)/11;k=i//23;p=hd+A(math.sin(x*1.5)*.082,.12-.06*abs(x)-.03*k,-.02-.075*math.cos(x*1.45));L=U_(.95,1.4)
        f.path([p,A(x*.12,1.45,-.15-.03*k),A(x*.17+U_(-.02,.02),1.1,-.23-.03*k),A(x*.21+U_(-.05,.05),1.55-L,-.25+U_(-.05,.04))],[.02,.029,.026,.003],HAIR,KP[(i*7)%4],'e0',layer='hr%d'%(i%4),k=.014,sz=.6,b1='e1',ya=1.3,yb=.95)
    for s in(-1,1):
        for i in range(5):f.path([hd+A(s*.06,.13-.02*i,.03-.02*i),hd+A(s*(.1+.004*i),.0,.045-.02*i),A(s*(.105+.012*i),1.38,.09-.03*i),A(s*(.1+.02*i),1.16-U_(0,.12),.125-.03*i)],[.015,.018,.016,.002],HAIR,KP[i%4],'head',layer='hr%d'%(i%4),k=.01,sz=.6,b1='chest',ya=1.55,yb=1.42)
    f.ell(hd+A(0,.115,-.028),(.086,.078,.09),HAIR,KP[1],'head',layer='hr0',k=.02)
    # a crown of coral and the ribs of a ship, one blue shard
    ring(f,hd+A(0,.155,-.008),.085,.095,.0125,GOLD,GD,'head',n=20,layer='crn',tilt=.1)
    for i in range(9):
        a=(i-4)*.52;d=A(math.sin(a),0,math.cos(a));p=hd+A(0,.16,-.008)+d*A(.086,0,.095);cor(p,d*.35+A(0,1,0),(.085,.11,.095)[i%3]+(.03 if i==4 else 0),.0125,1 if i%2 else 0,'head','cr%d'%(i%2))
    f.ell(hd+A(0,.172,.098),(.013,.028,.009),GLOW,CY,'head',layer='shard',k=0)
    for i in range(9):a=(i-4)*.3;f.ell(hd+A(math.sin(a)*.082,.128,math.cos(a)*.094-.004),(.0075,.011,.0075),BONE,PR,'head',layer='pr0',k=.001)
    # the trident, grown over with shells
    f.par[20]=11;H=J['haR']+f.D['haR']*.09;J['e2']=H;z=A(0,0,1);f.cap(H-z*.62,H+z*.78,.0165,.0165,GOLD,0x5a6a58,'e2',layer='td',k=.004)
    for i in range(9):f.tor(H+z*(-.55+.14*i),.0185,.005,GOLD,GD,'e2',R=rot(1.57),layer='td',k=.002)
    f.ell(H-z*.65,(.026,.026,.045),GOLD,GD,'e2',layer='td',k=.008);b=H+z*.78;f.ell(b,(.035,.05,.04),GOLD,GD,'e2',layer='td',k=.012)
    f.path([b,b+z*.2,b+z*.44],[.017,.02,.002],BLADE,0x8a9a98,'e2',layer='tb',k=.006,sx=.55)
    for s in(-1,1):f.path([b,b+A(0,s*.1,.02),b+A(0,s*.145,.12),b+A(0,s*.13,.36)],[.018,.018,.0175,.002],BLADE,0x8a9a98,'e2',layer='tb',k=.006,sx=.55);f.path([b+A(0,s*.13,.3),b+A(0,s*.165,.24)],[.011,.002],BLADE,0x8a9a98,'e2',layer='tb',k=.004)
    f.path([b+z*.03,b+z*.2,b+z*.34],[.007,.008,.002],GLOW,CY,'e2',layer='tg',k=.001,sx=2.4)
    for i in range(9):p=H+z*(.25+.05*i)+A(U_(-.014,.014),U_(-.016,.016),0);f.cone(p,p+A(U_(-1,1),U_(-1,1),0)*.024,.014,.006,BONE,0xaaa692,'e2',layer='td',k=.005)
    for i in range(4):p=H+z*(.6+.05*i);f.path([p,p+A(.01,-.12,0),p+A(0,-U_(.2,.34),.02)],[.013,.012,.002],HAIR,KP[i],'e2',layer='td',k=.006,sz=.5)
    print(len(f.L),'layers');return f
def rootk():
    "the sixth of the seven: a king who asked to stay with his land for ever, and the land agreed. Roots, bark, a split breast full of red sap, a boulder on a handle"
    f=Fig(83);o=man(f,tone=0x54432f,dark=0x2a2016,w=1.2,b=1.35,arm=1.45,leg=1.35,gaunt=.9,sh=1.16,hands=1.95,feet=0,claws=.1,al=1.42,spread=.56,nohead=1,mat=WOOD);J=f.J;hd=J['head'];r=R0(83);U_=lambda a,b:r.uniform(a,b)
    W=WOOD;BK=(0x4a3a28,0x5c4a34,0x382a1c,0x6a563c);RT=(0x3e2e20,0x57442e,0x2c2016,0x6b5538);MO=(0x3a5a1c,0x2e4a18,0x4c6a22,0x26401a);SP=0xff2038;ST=(0x6e6c66,0x5a5a56,0x7c786e);LF=(0x8e1c1c,0xa83020,0x6e1418)
    def twist(a,b,ra,rb,n,bone,lay,out=.0,turns=1.2,**q):
        D=(b-a)/np.linalg.norm(b-a);X=axis(D);L=np.linalg.norm(b-a)
        for i in range(n):
            ph=i/n*6.283+U_(-.2,.2);w=U_(.75,1.25);tw=turns*(1 if i%3 else -.6);pts=[];rr=[]
            for j in range(7):t=j/6;g=ph+tw*t*3.0;R_=ra+(rb-ra)*t+out*math.sin(t*3.14);pts.append(a+D*L*t+X@A(math.sin(g)*R_,0,math.cos(g)*R_));rr.append((.3*ra+(.3*rb-.3*ra)*t)*w)
            f.path(pts,rr,W,RT[i%4],bone,layer=lay+str(i%2),k=.014,**q)
    # the body is a trunk wound with roots
    twist(A(0,.95,0),A(0,1.24,0),.125,.135,11,'spine','tr',b1='chest',ya=1.14,yb=1.25)
    for i in range(26):
        a=i/26*6.283;q=A(math.sin(a),0,math.cos(a));
        if abs(math.sin(a))<.34 and math.cos(a)>0:continue
        y=1.4+U_(-.05,.05);f.path([A(0,y,-.01)+q*A(.2,0,.13),A(0,y-.1,-.01)+q*A(.205,0,.15)+A(U_(-.02,.02),0,0),A(0,y-.24,0)+q*A(.155,0,.128)],[.03,.032,.018],W,BK[i%4],'chest',layer='bk%d'%(i%2),k=.016,b1='spine',ya=1.24,yb=1.14)
    # the breast is split from top to bottom; the sap of the island shines in it
    f.cut('ell',(0,1.31,.17),(.045,.145,.12),layer='body',k=.02);f.ell((0,1.31,.07),(.055,.13,.045),GLOW,SP,'chest',layer='heart',k=0)
    for i in range(6):
        for s in(-1,1):y=1.415-.043*i;f.path([A(s*.12,y+.02,.115),A(s*.065,y+.006,.158),A(s*.012,y-.022,.128)],[.019,.0135,.004],W,RT[(i+(s>0))%4],'chest',layer='rib%d'%(i%2),k=.006)
    for i in range(7):a=U_(-.9,.9);p=A(math.sin(a)*.15,U_(1.12,1.4),.09+.055*math.cos(a));f.path([p,p+A(U_(-.03,.03),-.05,.012),p+A(U_(-.04,.04),-.12,.006)],[.0045,.0055,.0015],GLOW,SP,'chest' if p[1]>1.2 else 'spine',layer='sap',k=.002)
    # a hump: the broken trunk that he was once
    f.cap((0,1.3,-.13),(.03,1.66,-.27),.15,.1,W,BK[0],'chest',layer='body',k=.07)
    for i in range(12):a=i/12*6.283;q=A(math.sin(a)*.085,0,math.cos(a)*.085);c=A(.03,1.65,-.27);f.cone(c+q-A(0,.07,0),c+q*1.15+A(0,U_(.03,.17),0),.034,.004,W,BK[i%4],'chest',layer='stp',k=.012)
    f.cut('ell',(.03,1.74,-.27),(.07,.12,.07),layer='body',k=.02)
    for i in range(8):a=i/8*6.283;p=A(math.sin(a)*.12,1.42+.03*(i%3),-.17+math.cos(a)*.11);f.ell(p,(U_(.06,.09),U_(.03,.045),U_(.05,.08)),HAIR,MO[i%4],'chest',layer='turf',k=.03)
    for i in range(18):a=U_(-1.7,1.7);p=A(math.sin(a)*.24,U_(1.36,1.5),-.09-math.cos(a)*.12);f.path([p,p+A(math.sin(a)*.03,-.12,-.02*math.cos(a)),p+A(math.sin(a)*.02,-U_(.24,.5),0)],[.017,.014,.003],HAIR,MO[i%4],'chest',layer='vin%d'%(i%2),k=.01,sz=.6,b1='spine')
    # shelves of fungus
    for i,(x,y,z,q,b) in enumerate(((-.19,1.3,-.14,.055,'chest'),(-.2,1.23,-.11,.045,'chest'),(.2,1.34,-.13,.05,'chest'),(.16,1.12,-.1,.045,'spine'),(.11,1.56,-.3,.045,'chest'),(-.04,1.52,-.37,.05,'chest'))):f.dome((x,y,z),(q,q*.42,q),0,LEATHER,(0xc47a3a,0xa85a2c)[i%2],b,t=.011,layer='mush');f.dome((x,y-.012,z),(q*.86,q*.3,q*.86),0,LEATHER,0xe0c898,b,t=.008,layer='mush')
    # arms: the left one is not an arm any more, it is a bundle of roots with claws
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];big=n=='L';m=1.45 if big else 1.0
        twist(U-D*.02,E,.06*m,.054*m,9,'ua'+n,'ua'+n);twist(E-D*.02,H,.058*m,.045*m,9,'fa'+n,'fa'+n)
        for i in range(7):a=i*2.4;d=A(s*(.5+.4*math.sin(a)),.75,.6*math.cos(a));d/=np.linalg.norm(d);p=U+d*.075*m;f.path([p-d*.03,p+d*.05+A(s*.03,0,0),p+d*U_(.09,.15)+A(s*.07,U_(-.03,.06),0)],[.036*m,.022*m,.003],W,BK[i%4],'ua'+n,layer='sh%d'%(i%2)+n,k=.02)
        f.ell(U+A(0,.06,-.01),(.085*m,.04,.08*m),HAIR,MO[1],'ua'+n,layer='turf',k=.03)
        for i in range(6):p=E+(H-E)*U_(.0,.8)+A(s*.05*m,0,-.02);f.path([p,p+A(s*.05,.03,-.04),p+A(s*U_(.06,.12),U_(.05,.13),-.06)],[.022*m,.014,.002],W,RT[i%4],'fa'+n,layer='th'+n,k=.012)
        for i in range(8):p=U+(H-U)*U_(.1,.95)+A(s*.045*m,-.02,U_(-.04,.04));f.path([p,p+A(0,-.08,.01),p+A(U_(-.02,.02),-U_(.12,.26),0)],[.012,.01,.002],HAIR,MO[i%4],'ua'+n if i<4 else 'fa'+n,layer='mo'+n,k=.008,sz=.6)
        q=axis(D)
        if big:
            for i in range(9):
                a=(i-4)*.33;L=U_(.2,.3);d=D+q@A(math.sin(a)*.8,0,math.cos(a)*.5);d/=np.linalg.norm(d);x=q@A(math.sin(a)*.06,0,.02);f.path([H-D*.03+x,H+d*L*.45+x*.8,H+d*L*.85+A(0,0,.05),H+d*L*1.15+A(0,-.02,.12)],[.034,.029,.02,.002],W,RT[i%4],'ha'+n,layer='cl%d'%(i%2),k=.012)
            for i in range(4):a=i*1.5;x=q@A(math.sin(a)*.07,0,math.cos(a)*.07);f.path([E+x,E+(H-E)*.5+x*1.12,H+x],[.003,.0065,.003],GLOW,SP,'fa'+n,layer='sap',k=.002)
        # legs: pillars of roots that hold the ground
        T_,K,An=J['th'+n],J['sh'+n],J['ft'+n];twist(T_+A(0,-.05,0),K,.09,.075,9,'th'+n,'lg');twist(K,An+A(0,-.03,0),.072,.07,9,'sh'+n,'lg',turns=.9)
        for i in range(10):
            a=i/10*6.283;d=A(math.sin(a),0,math.cos(a));p=An+A(0,.0,0)+d*.04;L=U_(.13,.24)*(1.15 if math.cos(a)>.2 else .85);f.path([p+A(0,.09,0),An+d*.1+A(0,-.03,0),An+d*(.1+L*.55)+A(0,-.066,0),An+d*(.1+L)+A(U_(-.03,.03),-.085,U_(-.03,.03))],[.036,.036,.024,.004],W,RT[i%4],'ft'+n,layer='ft%d'%(i%2),k=.018)
    # a skirt of roots and bark, leaves of the red forest held in it
    for i in range(30):
        a=i/30*6.283+U_(-.08,.08);q=A(math.sin(a),0,math.cos(a));L=U_(.42,.74);f.path([A(0,1.02,0)+q*A(.165,0,.14),A(0,1.0-L*.45,0)+q*A(.235,0,.215),A(0,1.0-L,0)+q*A(.27+U_(-.02,.04),0,.255)],[.027,.025,.003],W,RT[i%4],'pelvis',layer='sk%d'%(i%2),k=.012,b1='skirt',ya=.9,yb=.52)
    for i in range(12):a=i/12*6.283+.2;q=A(math.sin(a),0,math.cos(a));y=.9+.02*(i%2);f.box(A(0,y-.06,0)+q*A(.205,0,.185),(.045,.095,.014),W,BK[i%4],'pelvis',R=rot(0,a)@rot(-.18,0,U_(-.12,.12)),r=.01,layer='pl%d'%(i%2),k=.008,b1='skirt',ya=.9,yb=.6)
    def leaf(p,d,z_,b,c,lay='lf'):
        d=d/np.linalg.norm(d);x=axis(d);f.box(p+d*z_*.5,(z_*.3,z_*.5,.0035),HAIR,c,b,R=x@rot(0,U_(0,3),0),r=.003,layer=lay,k=.002)
    ring(f,(0,1.0,0),.185,.16,.02,W,RT[3],'pelvis',n=20,layer='belt')
    # the head: a mask that the tree grew over his face. Two hollow eyes, a mouth like a split
    f.ell(hd+A(0,.05,.0),(.1,.135,.112),W,BK[1],'head',layer='hd',k=.03);f.cap(hd+A(0,-.02,.04),hd+A(0,.12,.06),.062,.082,W,BK[1],'head',layer='hd',k=.03)
    f.cap(J['neck']+A(0,-.02,0),hd+A(0,-.02,-.02),.075,.07,W,BK[0],'neck',layer='body',k=.04)
    for s in(-1,1):
        f.path([hd+A(s*.012,.098,.142),hd+A(s*.05,.118,.13),hd+A(s*.1,.155,.075)],[.02,.024,.012],W,BK[2],'head',layer='brw',k=.012);f.cut('ell',hd+A(s*.043,.075,.135),(.03,.021,.04),layer='hd',k=.01,R=rot(0,0,s*.35));f.ell(hd+A(s*.042,.073,.098),(.0125,.0095,.01),GLOW,SP,'head',layer='eye',k=0)
        f.path([hd+A(s*.058,.045,.118),hd+A(s*.064,-.005,.108),hd+A(s*.04,-.07,.09)],[.018,.02,.012],W,BK[3],'head',layer='chk',k=.012)
        f.path([hd+A(s*.045,.06,.128),hd+A(s*.05,.02,.13),hd+A(s*.046,-.03,.118)],[.0018,.0026,.0008],GLOW,SP,'head',layer='sap',k=.001)
    f.path([hd+A(0,.1,.135),hd+A(0,.05,.165),hd+A(.003,.018,.16)],[.014,.02,.017],W,BK[3],'head',layer='chk',k=.012)
    f.cut('ell',hd+A(0,-.022,.125),(.042,.026,.05),layer='hd',k=.012);f.ell(hd+A(0,-.022,.07),(.042,.024,.03),W,0x140a08,'head',layer='maw',k=0);f.ell(hd+A(0,-.022,.082),(.022,.01,.012),GLOW,SP,'jaw',layer='heart',k=0)
    f.ell(hd+A(0,-.075,.055),(.062,.035,.06),W,BK[0],'jaw',layer='jw',k=.02)
    for i in range(7):x=(i-3)*.0125;f.cap(hd+A(x,.004,.118),hd+A(x,-.016+.004*abs(i-3),.12),.0055,.0012,W,0xb89a6a,'head',layer='teeth',k=.002);f.cap(hd+A(x*.9,-.052,.108),hd+A(x*.9,-.034,.112),.0055,.0012,W,0xb89a6a,'jaw',layer='teeth',k=.002)
    # a beard of thin roots down to the belt
    for i in range(30):
        a=(i%15-7)/7*1.05;k=i//15;p=hd+A(math.sin(a)*(.066+.008*k),-.07-.012*k,.02+math.cos(a)*(.075-.01*k));L=U_(.22,.44)*(1-.45*abs(a));f.path([p,p+A(math.sin(a)*.06,-L*.3,.09),p+A(math.sin(a)*.06+U_(-.02,.02),-L*.72,.115),p+A(math.sin(a)*.04+U_(-.04,.04),-L,.1+U_(0,.04))],[.0145,.013,.009,.0015],W,RT[i%4],'jaw',layer='bd%d'%(i%3),k=.006,b1='chest',ya=1.5,yb=1.36)
    # the crown: his own branches, a shard at the brow, the last red leaves
    ring(f,hd+A(0,.145,-.005),.105,.115,.017,W,RT[2],'head',n=18,layer='crn',tilt=.08);f.ell(hd+A(0,.162,.112),(.015,.03,.011),GLOW,SP,'head',layer='shard',k=0)
    def br(p,d,L,w,dep,lay):
        d=d/np.linalg.norm(d);m=p+d*L*.5+A(U_(-.02,.02),.01,U_(-.02,.02));q=p+d*L;f.path([p,m,q],[w,w*.85,w*.62 if dep<2 else .002],W,RT[(dep+1)%4],'head',layer=lay,k=.007)
        if dep<2:
            for e in(-1,1):br(q-d*L*.08,d+A(e*U_(.35,.65),U_(-.05,.35),U_(-.45,.45)),L*U_(.55,.78),w*.62,dep+1,lay)
        if dep>0:[leaf(p+d*L*U_(.3,1),A(U_(-1,1),U_(-.6,.8),U_(-1,1)),U_(.028,.042),'head',LF[int(U_(0,2.99))]) for _ in range(2)]
    for i in range(9):a=(i-4)*.66;d=A(math.sin(a),0,math.cos(a));back=abs(a)>1.2;br(hd+A(0,.145,-.005)+d*A(.105,0,.115),d*(.55 if back else .3)+A(0,1,0),(.2 if back else .1)*U_(.85,1.15),.018 if back else .0125,0 if back else 1,'cr%d'%(i%2))
    for i in range(20):a=U_(0,6.28);p=A(math.sin(a)*.25,U_(.5,.9),math.cos(a)*.24);leaf(p,A(math.sin(a),-.4,math.cos(a)),U_(.035,.055),'pelvis',LF[i%3],'lf')
    # the maul: a boulder that a young tree picked up from the ground and never let go
    f.par[20]=11;H=J['haR']+f.D['haR']*.11;J['e2']=H;z=A(0,0,1);q=lambda t:H+A(.012*math.sin(t*5),.012*math.sin(t*6+1),t)
    n=10
    for i in range(n):a,b=-.42+1.24*i/n,-.42+1.24*(i+1)/n;f.cap(q(a),q(b),.027+.004*math.sin(i*2.),.027+.004*math.sin(i*2.+2),W,BK[2],'e2',layer='hdl',k=.012)
    c=q(.93);f.ell(c,(.15,.165,.13),BONE,ST[1],'e2',layer='bld',k=.02);[f.box(c+A(math.sin(i*2.4)*.075,math.cos(i*2.4)*.085,U_(-.05,.05)),(U_(.07,.1),U_(.07,.1),U_(.06,.09)),BONE,ST[i%3],'e2',R=rot(U_(0,3),U_(0,3),U_(0,3)),r=.02,layer='bld',k=.03) for i in range(9)]
    for i in range(9):
        a=i/9*6.283+.2;d=A(math.sin(a),math.cos(a),0);w=1.0;f.path([q(.62)+d*.02,q(.76)+d*.115,c+d*A(.19,.2,0),c+d*A(.13,.14,0)+z*.125,c+d*.03+z*.155],[.024,.026,.021,.016,.004],W,RT[i%4],'e2',layer='grw%d'%(i%2),k=.012)
    for i in range(5):a=i*1.3+.5;d=A(math.sin(a),math.cos(a),0);f.path([c+d*A(.155,.17,0)-z*.06,c+d*A(.17,.18,0)+z*.02,c+d*A(.13,.14,0)+z*.1],[.003,.006,.002],GLOW,SP,'e2',layer='sap2',k=.002)
    for i in range(6):a=i*1.1;f.ell(c+A(math.sin(a)*.12,.12*math.cos(a),-.07),(.05,.045,.035),HAIR,MO[i%4],'e2',layer='bmo',k=.012)
    for i in range(6):p=q(-.38+.06*i);f.path([p,p+A(U_(-.06,.06),-.05,0),p+A(U_(-.08,.08),-U_(.1,.2),0)],[.009,.007,.0015],W,RT[i%4],'e2',layer='hdl',k=.006)
    print(len(f.L),'layers');return f
def raven():
    "the third of the seven: a king whom his birds have grown over. A raven's head under an iron crown, a barrel of a breast, drumsticks and long scaled shanks. The long feathers (wings, mantle, ruff, crest, tail) are not here: they are laid one by one in src/plume.js"
    f=Fig(41);o=man(f,tone=0x17161e,dark=0x0d0c12,w=.94,b=1.05,arm=.8,leg=.6,gaunt=.0,sh=1.08,hands=1.5,feet=0,claws=.13,al=1.24,spread=.62,nohead=1,abs=0);J=f.J;hd=J['head'];r=R0(41);U_=lambda a,b:r.uniform(a,b)
    F=(0x1b1e30,0x242840,0x151620,0x2c314e);SH=0x2b2830;HN=0x16151b;VI=0xb070ff;BC=0xb9ad92;GO=0xd8a83a
    # one small feather of the coat: a drop that lies on the body, its tip a little raised
    def co(p,d,L,w,b,lay,nrm,c=None,lift=.16,**q):
        d=np.asarray(d,float);n=np.asarray(nrm,float);n=n/np.linalg.norm(n);d=d-n*(d@n);d/=np.linalg.norm(d)+1e-9;d=d+n*lift;d/=np.linalg.norm(d);x=np.cross(d,n);x/=np.linalg.norm(x)+1e-9;z=np.cross(x,d);R=np.stack([x,d,z],1);c=F[int(U_(0,3.99))] if c is None else c
        f.add(0,np.asarray(p,float),R,(L*.55,w*.8,w,1,.26),FEATHER,c,b,layer=lay,k=.005,**q);f.add(0,np.asarray(p,float)+d*L*.53,R,(L*.47,w,w*.1,1,.26),FEATHER,c,b,layer=lay,k=.005,**q);f.cap(np.asarray(p,float)+z*w*.2,np.asarray(p,float)+d*L*.85+z*w*.2,.0032,.0016,HORN,0x2a2a38,b,layer=lay,k=.003,**q)
    # the trunk of a bird: a deep keel of a breast, a waist, a heavy rump
    B=dict(layer='body');f.ell((0,1.29,.045),(.185,.2,.165),FEATHER,0x12131d,'chest',R=rot(.25),k=.06,**B);f.ell((0,1.1,.03),(.142,.16,.13),FEATHER,0x12131d,'spine',k=.06,b1='chest',ya=1.08,yb=1.22,**B);f.ell((0,.95,-.02),(.15,.13,.15),FEATHER,0x12131d,'pelvis',k=.06,**B)
    f.cap((0,1.4,.0),(0,1.56,.015),.115,.085,FEATHER,0x12131d,'neck',k=.06,**B)
    # the coat, row over row from the rump to the throat
    for j in range(13):
        y=.9+.046*j;u=(y-.9)/.55;rx=.158+.035*math.sin(u*2.6);rz=.13+.075*math.sin(cl_(u*1.15-.05)*2.7);zc=-.01+.055*math.sin(cl_(u)*2.4);n=20
        for i in range(n):
            a_=(i+.5*(j%2))/n*6.283;q=A(math.sin(a_),0,math.cos(a_));p=A(q[0]*rx,y+.035,zc+q[2]*rz);b='pelvis' if y<1.02 else 'spine' if y<1.2 else 'chest'
            co(p,A(q[0]*.12,-1,q[2]*.1),.115,.03,b,'co%d'%(j%3),A(q[0]/rx,.15,q[2]/rz))
    for j in range(5):# shoulders and neck: the ruff of long narrow hackles comes on top of these
        for i in range(18):a_=(i+.5*(j%2))/18*6.283;q=A(math.sin(a_),0,math.cos(a_));R_=.16-.017*j;co(A(q[0]*R_*1.05,1.43+.032*j,.005+q[2]*R_),A(q[0]*.4,-1,q[2]*.4),.12,.024,'chest' if j<2 else 'neck','nk%d'%(j%3),A(q[0],.5,q[2]))
    for n,s in(('L',-1),('R',1)):
        # what the wing is hung on; the hand of the wing ends in a claw
        a,b=('e0','e1') if s<0 else('e2','e3');i0=18 if s<0 else 20;f.par[i0]=2;f.par[i0+1]=i0;S0=A(s*.085,1.42,-.1);S1=S0+A(s*.46,.2,-.05);S2=S1+A(s*.48,.06,.02);S3=S2+A(s*.2,-.02,.01);J[a]=S0;J[b]=S1
        f.cap(S0,S1,.052,.036,FEATHER,0x12131d,a,layer='wa'+n,k=.02);f.cap(S1,S2,.036,.027,FEATHER,0x12131d,b,layer='wa'+n,k=.02);f.cap(S2,S3,.027,.012,FEATHER,0x12131d,b,layer='wa'+n,k=.02);f.ell(S1,(.042,.042,.038),SCALE,SH,b,layer='wa'+n,k=.01)
        for i in range(3):f.path([S2+A(s*(.02+.03*i),.01,.01),S2+A(s*(.03+.05*i),.08,.035),S2+A(s*(.075+.06*i),.12,.085)],[.0125,.0095,.0015],HORN,HN,b,layer='claw',k=.004)
        for g in range(2):
            for i in range(15):t=i/14;p=S0+(S1-S0)*t;co(p+A(0,.02-.018*g,.028+.008*g),A(s*.3,-1,.1),.1,.022,a,'wc%d'%(i%2)+n,A(0,.35,1));co(p+A(0,.02-.018*g,-.03),A(s*.3,-1,-.1),.1,.022,a,'wc%d'%(i%2)+n,A(0,.35,-1))
            for i in range(20):t=i/19;p=S1+(S3-S1)*t;co(p+A(0,.016-.016*g,.02+.006*g),A(s*.45,-1,.1),.09,.02,b,'wc%d'%(i%2)+n,A(0,.35,1));co(p+A(0,.016-.016*g,-.022),A(s*.45,-1,-.1),.09,.02,b,'wc%d'%(i%2)+n,A(0,.35,-1))
        # the arm: feathers down to the elbow, below it a scaled shank with a bracer of a dead king
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];sd=A(0,0,1);ot=np.cross(sd,D)*-1
        for j in range(8):
            for i in range(9):ph=(i+.5*(j%2))/9*6.283;q=ot*math.cos(ph)+sd*math.sin(ph);rr=.066-.0035*j;co(U+D*(.0+.04*j)+q*rr,D+q*.1,.105,.024,'ua'+n if j<7 else 'fa'+n,'am%d'%(j%3)+n,q)
        for i in range(9):t=.1+.1*i;p=E+(H-E)*t+sd*.018;f.ell(p,(.03-.0012*i,.019,.022),SCALE,SH,'fa'+n,R=axis(H-E),layer='body',k=.006)
        f.plate(E+(H-E)*.52,axis(H-E),.1,.047,.036,STEEL,0x34343f,'fa'+n,ang=4.4,layer='br');f.tor(E+(H-E)*.34,.049,.006,GOLD,GO,'fa'+n,R=axis(H-E),layer='br2',k=.002);f.tor(E+(H-E)*.7,.04,.0055,GOLD,GO,'fa'+n,R=axis(H-E),layer='br2',k=.002)
        # the leg: a drumstick in feathers, then a long bare shank with plates in front, and a foot that can carry off a man
        T_,k_,an=J['th'+n],J['sh'+n],J['ft'+n];f.ell(T_+(k_-T_)*.36+A(s*.01,0,.0),(.088,.2,.098),FEATHER,0x12131d,'th'+n,k=.05,**B)
        for j in range(8):
            for i in range(11):
                a_=(i+.5*(j%2))/11*6.283;q=A(math.sin(a_),0,math.cos(a_));t=.04+.105*j;rr=(.098-.0082*max(0,j-2)*1.05);co(T_+(k_-T_)*t+q*A(rr,0,rr*1.08),A(q[0]*.1,-1,q[2]*.1),.12-.004*j,.028-.0012*j,'th'+n,'dr%d'%(j%3)+n,q)
        f.ell(k_+A(0,-.01,0),(.04,.046,.042),SCALE,SH,'sh'+n,layer='body',k=.02);f.cap(k_,an,.031,.027,SCALE,SH,'sh'+n,layer='body',k=.02)
        for i in range(12):p=k_+(an-k_)*(.1+.072*i)+A(0,0,.017);f.ell(p,(.028,.019,.02),SCALE,0x35313a,'sh'+n,layer='body',k=.005)
        f.path([k_+A(0,-.22,-.02),k_+A(0,-.24,-.075),k_+A(0,-.205,-.12)],[.013,.01,.0015],HORN,HN,'sh'+n,layer='claw',k=.004)# a spur
        f.ell(an+A(0,-.02,.0),(.038,.034,.045),SCALE,SH,'ft'+n,layer='body',k=.02)
        for x,z,l in((-.085,.165,1),(.006,.225,1),(.095,.16,1),(.0,-.15,.85)):
            p0=an+A(x*.12,-.03,z*.1);p1=an+A(x*.6,-.032,z*.52);p2=an+A(x*1.12,-.062,z*1.0);dz=1 if z>0 else -1;f.path([p0,p1,p2],[.03,.024,.0185],SCALE,SH,'ft'+n,layer='body',k=.012)
            for i in range(5):t=.2+.17*i;p=(p0+(p1-p0)*t*2 if t<.5 else p1+(p2-p1)*(t*2-1))+A(0,.012,0);f.ell(p,(.019,.011,.013),SCALE,0x35313a,'ft'+n,layer='body',k=.004)
            v=(p2-p1)/np.linalg.norm(p2-p1);f.path([p2-v*.01,p2+v*.045+A(0,.02,0),p2+v*.085+A(0,.002,0),p2+v*.105+A(0,-.03,0)],[.0165,.014,.0085,.0012],HORN,0x0e0d12,'ft'+n,layer='claw',k=.005)
    # the stone of the third king on a chain of small crowns
    f.path([A(math.sin(a_)*.232,1.455-.12*math.cos(a_*.5)**6,.02+math.cos(a_)*.247) for a_ in np.linspace(-1.9,1.9,25)],[.0105]*25,GOLD,GO,'chest',layer='gold',k=.003)
    pz=.292;f.tor((0,1.285,pz-.018),.046,.0105,GOLD,GO,'chest',R=rot(1.35,0,0),layer='gold',k=.003);f.ell((0,1.285,pz-.018),(.034,.042,.022),GLOW,VI,'chest',layer='heart',k=0)
    for k in range(9):q_=k/9*6.283;d=A(math.sin(q_),math.cos(q_),0);f.cap(A(0,1.285,pz-.018)+d*.046,A(0,1.285,pz-.022)+d*(.082 if k%3==0 else .066),.007,.002,GOLD,GO,'chest',layer='gold',k=.003)
    ring(f,(0,1.0,-.005),.178,.168,.013,LEATHER,0x1c1612,'pelvis',n=24,layer='belt')
    for i in range(7):
        a_=(i-3)*.42;p=A(math.sin(a_)*.198,.975-.016*math.cos(a_*2),-.005+math.cos(a_)*.186);R=rot(.25,a_,U_(-.25,.25))
        if i%2:
            c0=p+A(0,-.06,.02);f.path([c0+R@A(math.sin(k/10*6.283)*.046,0,math.cos(k/10*6.283)*.046) for k in range(11)],[.0078]*11,GOLD,GO,'pelvis',layer='gold',k=.003)
            for k in range(7):q_=k/7*6.283;v=R@A(math.sin(q_)*.046,0,math.cos(q_)*.046);f.cap(c0+v,c0+v*1.15+R@A(0,.036,0),.0068,.002,GOLD,GO,'pelvis',layer='gold',k=.003)
        else:f.tor(p+A(0,-.05,.008),.027,.007,GOLD,0xc89830,'pelvis',R=R@rot(1.57,0,0),layer='gold',k=.003)
        f.cap(p,p+A(0,-.03,.005),.0055,.0055,IRON,0x5a5a60,'pelvis',layer='gold',k=.003)
    # the head of a raven, a fifth larger than a man's
    P=lambda x,y,z:hd+A(x*1.2,y*1.2+.085,z*1.2);SK='sk';B_=dict(layer=SK,k=.025)
    f.ell(P(0,.025,-.025),(.095,.094,.125),FEATHER,0x12131d,'head',**B_);f.ell(P(0,.008,.045),(.074,.074,.09),FEATHER,0x12131d,'head',**B_);f.cap(P(0,-.01,-.06),A(0,1.52,-.0),.085,.1,FEATHER,0x12131d,'neck',layer='body',k=.05)
    # the bill: heavy, arched, hooked; the gape runs back under the eye
    q=lambda t:P(0,.026+.010*math.sin(t*2.2)-.108*t**3.2,.072+.30*t);m=12
    for i in range(m):a_,b_=i/m,(i+1)/m;w=lambda t:.054*(1-t)**.5*(1-.12*t)+.003;f.cap(q(a_),q(b_),w(a_),w(b_),HORN,0x121117,'head',sx=.64,layer='bill',k=.012)
    f.cap(P(0,.07,.07),q(.62)+A(0,.026,0),.012,.005,HORN,0x1b1a21,'head',layer='bill',k=.014)
    ql=lambda t:P(0,-.03-.012*t-.03*t*t,.05+.255*t);m=9
    for i in range(m):a_,b_=i/m,(i+1)/m;w=lambda t:.036*(1-t)**.55+.003;f.cap(ql(a_),ql(b_),w(a_),w(b_),HORN,0x121117,'jaw',sx=.72,layer='jw',k=.01)
    f.path([P(0,-.012,.05),P(0,-.017,.15),P(0,-.026,.235)],[.017,.014,.004],FLESH,0x5a1418,'jaw',sx=1.2,sz=.6,layer='tng',k=.004)
    for s in(-1,1):
        f.path([P(s*.058,-.02,-.02),P(s*.05,-.026,.04),P(s*.03,-.026,.1)],[.016,.015,.012],SKIN,0x141218,'jaw',layer='jw',k=.012)
        # the eye: a deep socket, a bright ring, a slit of dark in it that lives, a heavy angry brow
        f.cut('ell',P(s*.068,.032,.052),(.026,.027,.028),layer=SK,k=.012);f.tor(P(s*.0655,.032,.052),.0225,.0055,SCALE,0x3a363e,'head',R=axis(A(s*.92,.05,.42)),layer='lid',k=.003);f.ell(P(s*.056,.032,.0475),(.025,.025,.025),GLOW,VI,'head',layer='eye',k=0);f.ell(P(s*.0722,.032,.0545),(.0088,.0128,.0088),BLACK,0x020104,'head',layer='pup',k=0)
        f.path([P(s*.03,.066,.098),P(s*.066,.067,.066),P(s*.088,.056,.012),P(s*.09,.04,-.04)],[.012,.0165,.014,.006],FEATHER,0x12131d,'head',layer=SK,k=.012)
        for i in range(6):t=i/5;p=P(s*(.03+.062*t),.074-.012*t,.1-.12*t);co(p,A(s*.35*t,.1,-1),.085,.016,'head','bw%d'%(i%2),A(s*.6*t,1,.1),lift=.25)
        f.cut('ell',P(s*.032,.034,.135),(.007,.008,.02),layer='bill',k=.004)
        for i in range(9):y_=(i-4)*.011;f.path([P(s*.036,.034+y_*.9,.082),P(s*.038,.036+y_,.13),P(s*.027,.036+y_*.7,.185+.01*(i%2))],[.0052,.004,.0009],HAIR,0x0a0a10,'head',layer='bris',k=.002)# bristles over the nostrils
        for j in range(5):
            for i in range(7):a_=.35+i*.36;q_=A(s*math.sin(a_),math.cos(a_),0);z_=.03-.036*j;p=P(0,.02,z_)+q_*A(.098 if j else .088,.1 if j else .09,0);co(p,A(q_[0]*.1,q_[1]*.1-.15,-1),.085,.02,'head' if j<4 else 'neck','hc%d'%(j%3),q_)
    for j in range(4):# the beard of the throat: long pointed feathers, a raven bristles them when it is angry
        for i in range(9):a_=(i-4)*.3;q_=A(math.sin(a_),0,math.cos(a_));co(P(0,-.05-.032*j,.045-.012*j)+q_*A(.062+.012*j,0,.05+.012*j),q_*.45+A(0,-1,0),.13+.012*j,.0155,'neck' if j else 'head','be%d'%(j%3),q_+A(0,.25,0),lift=.3)
    # the crown: black iron, seven tall points, each held by a bird's claw of gold; one is broken
    ring(f,P(0,.092,-.032),.088,.102,.0145,STEEL,0x34343f,'head',n=24,layer='crn',tilt=.14);ring(f,P(0,.081,-.032),.09,.104,.0065,GOLD,GO,'head',n=24,layer='crg',tilt=.14)
    for i in range(12):
        a_=i/12*6.283;d=A(math.sin(a_),0,math.cos(a_));p=P(0,.092,-.032)+d*A(.088,0,.102)+A(0,d[2]*-.012,0);h=(.2,.105)[i%2]*(1.22 if d[2]>.8 else 1)*(1 if i!=4 else .4);f.path([p,p+A(0,h*.45,0)+d*.03,p+A(0,h*.8,0)+d*.03,p+A(0,h,0)+d*.018],[.0145,.0115,.007,.0015],STEEL,0x3a3a46,'head',layer='crn',k=.006,sz=.65)
        if i%2==0:f.tor(p+A(0,h*.3,0)+d*.018,.0135,.0035,GOLD,GO,'head',layer='crg',k=.002)
    f.ell(P(0,.112,.076),(.014,.028,.01),GLOW,VI,'head',layer='shard',k=0);return f
cl_=lambda x:max(0,min(1,x))
sm_=lambda k:(lambda k:k*k*(3-2*k))(max(0,min(1,k)))
from folk import folk,folkw
from people import ALLP
from mercs import MERCS
ALL=dict(**{'p_'+k:v for k,v in ALLP.items()},**MERCS,folk=folk,folkw=folkw,rootk=rootk,siren=siren,sandk=sandk,raven=raven,troll=troll,queen=queen,walk=walk,run=run,armor=armor,brute=brute,bomber=bomber,gold=gold,shaman=shaman,flyer=flyer,spit=spit,ram=ram,skel=skel,shield=shield,ghost=ghost,blob=blob,hound=hound,boss=boss,chief=chief,stump=stump)
