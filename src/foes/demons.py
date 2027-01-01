# ===== the bodies of hell: the great demons and the small ones. They live in files of their own (models/NAME.json), so that foes.json stays as it is.
# python3 demons.py see NAME.. : a picture in /tmp/see.png; python3 demons.py make NAME.. : the sculpture becomes models/NAME.json
import sys,os,json,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from man import *
from clay import *
R0=lambda s:np.random.RandomState(s)
def horn(f,q,n,r0,r1,col,bone,layer='horn',ring=.006,cr=0x1c1512,k=.006,mat=HORN):
    for i in range(n):
        a,b=i/n,(i+1)/n;f.cap(q(a),q(b),r0+(r1-r0)*a,r0+(r1-r0)*b,mat,col,bone,layer=layer,k=k)
        if ring and a<.62:f.tor(q((a+b)/2),(r0+(r1-r0)*(a+b)/2)*.97,ring,mat,cr,bone,R=axis(q(b)-q(a)),layer=layer,k=k)
def hoof(f,n,s,l,col=0x17120f):
    a=f.J['ft'+n];b='ft'+n
    for t in(-1,1):f.cone(a+A(t*.034*l,-.02,.035*l),a+A(t*.04*l,-.088,.062*l),.034*l,.05*l,HORN,col,b,layer='hoof',k=.004,rd=.012)
    f.ell(a+A(0,.0,-.01),(.062*l,.05,.062*l),SKIN,0x2c211d,b,k=.03)

def rogach():
    "a hill of muscle under horns wider than a gate. In front he is all bone and scar, his back is bare"
    f=Fig(41);T,Dk=0x5a3a34,0x2c1a18
    o=man(f,tone=T,dark=Dk,w=1.78,b=2.7,arm=3.0,leg=2.05,belly=.0,gaunt=.0,head=1.05,sh=1.42,hd=(0,-.03,.27),hands=2.3,feet=1.6,claws=.0,al=1.2,waist=.92,jaw=1.2,spread=.6,eye=0xff6a18,abs=1,nohead=1);f.P=[q for q in f.P];J=f.J;hd=J['head'];r=R0(41);U_=lambda a,b:r.uniform(a,b)
    # the breast of a bull: two slabs, the wings of the back, a belly of ropes
    for s in(-1,1):
        f.ell((s*.15,1.37,.13),(.17,.125,.12),SKIN,T,'chest',R=rot(.1,s*.35,s*-.12),k=.04);f.ell((s*.25,1.28,-.05),(.12,.2,.14),SKIN,T,'chest',R=rot(0,0,s*-.3),k=.06);f.ell((s*.17,1.12,.04),(.09,.13,.13),SKIN,T,'spine',R=rot(0,0,s*-.2),k=.05,b1='chest',ya=1.1,yb=1.22)
        for i in range(3):f.ell((s*.058,1.2-.075*i,.178-.006*i),(.054,.036,.034),SKIN,T,'spine',k=.012,b1='chest',ya=1.14,yb=1.24)
    # the neck is a wall that goes from the hump into the skull
    f.ell((0,1.49,-.03),(.36,.21,.25),SKIN,T,'chest',k=.09);f.cap((0,1.5,.02),hd+A(0,.02,-.02),.2,.155,SKIN,T,'neck',k=.09,b1='head',ya=1.5,yb=1.58)
    # the skull: broad between the horns, a long heavy muzzle
    c=hd+A(0,.05,.03);f.ell(c,(.155,.12,.135),SKIN,T,'head',k=.05);f.path([c+A(0,.0,.08),c+A(0,-.07,.19),c+A(0,-.125,.27)],[.105,.082,.07],SKIN,T,'head',k=.05);f.ell(c+A(0,-.135,.3),(.078,.05,.05),SKIN,0x3a2522,'head',k=.03)
    f.path([c+A(0,-.1,.04),c+A(0,-.175,.15),c+A(0,-.2,.255)],[.07,.058,.045],SKIN,Dk,'jaw',layer='jaw',k=.03)
    # a plate of bone over the brow, split by old blows
    for i in range(5):f.box(c+A(0,.095-.052*i,.1+.042*i),(.1-.012*i,.034,.022),BONE,0x9a8a74 if i%2 else 0x857660,'head',R=rot(-.62-.05*i,0,U_(-.05,.05)),r=.014,taper=-.3,layer='bplate',k=.012)
    f.cut('box',c+A(.035,.05,.17),(.004,.09,.05),R=rot(0,0,.35),layer='bplate',k=.004);f.cut('box',c+A(-.05,-.0,.19),(.0035,.07,.05),R=rot(0,0,-.5),layer='bplate',k=.004)
    for s in(-1,1):
        f.cut('ell',c+A(s*.093,.0,.115),(.032,.022,.034),k=.016);f.ell(c+A(s*.088,-.002,.1),(.02,.018,.02),GLOW,0xff6a18,'head',layer='eye',k=0);f.cap(c+A(s*.05,.035,.135),c+A(s*.13,.02,.085),.02,.024,SKIN,Dk,'head',k=.014)
        f.cut('ell',c+A(s*.034,-.125,.335),(.016,.022,.03),k=.012);f.ell(c+A(s*.034,-.125,.318),(.011,.014,.01),GLOW,0xff5010,'head',layer='eye',k=0)
        for i in range(4):f.cap(c+A(s*(.03+.013*i),-.165,.29-.04*i),c+A(s*(.032+.013*i),-.21+.006*i,.295-.04*i),.013,.004,HORN,0xc8b48c,'head',layer='teeth',k=0)
        f.cap(c+A(s*.045,-.2,.235),c+A(s*.075,-.12,.29),.018,.003,HORN,0xcdb992,'jaw',layer='teeth',k=.004)
        f.path([c+A(s*.13,.01,-.02),c+A(s*.23,-.02,-.06),c+A(s*.29,-.06,-.07)],[.034,.026,.004],SKIN,T,'head',sz=.4,k=.02)
        # the horns: out, forward, up. Wider than a gate
        q=lambda t,s=s:c+A(s*(.1+.98*math.sin(t*1.5)),.05+.05*math.sin(t*3)+.34*t**2.2,-.02+.1*t+.36*t*t);horn(f,q,18,.098,.008,0x40332a,'head',ring=.012);f.ell(c+A(s*.13,.055,-.01),(.085,.085,.08),BONE,0x5a4a3c,'head',layer='bplate',k=.02)
        for i in range(7):p=q(.12+.07*i);f.cut('box',p+A(0,.07,.02),(.004,.03,.05),R=rot(U_(-.6,.6),0,U_(-.6,.6)),layer='horn',k=.004)
    # a mane that hangs from the neck to the breast in front; behind there is none
    HC=(0x1a1210,0x2a1a14,0x140e0c)
    for i in range(64):
        a=U_(-1.75,1.75);y=U_(1.4,1.6);p=A(math.sin(a)*U_(.2,.3),y,.05+math.cos(a)*.17);L=U_(.14,.3);d=A(math.sin(a)*.06,-L*.5,.06*max(0,math.cos(a)));f.path([p,p+d,p+A(math.sin(a)*.05+U_(-.03,.03),-L,.05*max(.1,math.cos(a)))],[.026,.02,.003],HAIR,HC[i%3],'chest' if y<1.5 else 'neck',layer='mane%d'%(i%4),k=.012,sz=.6)
    # the front: plates of horn over the breast, the shoulders and the forearms, thick scars
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];K,An=J['sh'+n],J['ft'+n]
        for i in range(4):f.dome(U+D*(-.02+.062*i)+A(s*.03,.03,.035),(.155-.012*i,.135,.15-.012*i),.03,BONE,(0x6a5a4c,0x5a4c40)[i%2],'ua'+n,R=axis(-D)@rot(.35,0,s*.35),t=.016,layer='pau%d'%i+n)
        for i in range(3):p=U+A(s*(.03+.06*i),.15-.04*i,.03);horn(f,lambda t,p=p,i=i,s=s:p+A(s*(.05+.02*i)*t,.15*t*(1-.2*i),.03*t),4,.04-.004*i,.004,0x3a2e26,'ua'+n,layer='spk'+n,ring=0)
        for i in range(4):cc=E+(H-E)*(.12+.2*i);f.plate(cc,axis(H-E)@rot(0,.0,0),.042,.112-.009*i,.1-.009*i,BONE,(0x63544a,0x52453c)[i%2],'fa'+n,ang=1.75,t=.014,layer='vam%d'%(i%2)+n,k=.006)
        for i in range(3):f.box(J['chest']+A(s*(.13+.05*i),.115-.08*i,.268-.03*i),(.1-.012*i,.055,.022),BONE,(0x6a5a4c,0x584a3f)[i%2],'chest',R=rot(-.12,s*.42,s*(.3+.1*i)),r=.016,layer='brst%d'%(i%2),k=.01,bend=1.2)
        for i in range(3):f.ell(K+A(0,.03-.05*i,.075-.005*i),(.062-.006*i,.045,.036),BONE,0x5a4c40,'sh'+n,layer='kn'+n,k=.012)
        hoof(f,n,s,1.9)
        for i in range(12):a=i/12*6.283;p=An+A(math.sin(a)*.075,.13,math.cos(a)*.075);f.cap(p,p+A(math.sin(a)*.04,-.13,math.cos(a)*.04),.022,.003,HAIR,HC[i%3],'sh'+n,layer='fet'+n,k=.014,sz=.6)
        # knuckles of horn
        for i in range(4):p=H+f.D['ha'+n]*.13+A(s*.03,0,.06-.04*i);f.ell(p,(.026,.026,.024),HORN,0x2a211b,'ha'+n,layer='kn'+n,k=.006)
    # the bare back: thin red skin over muscle, the bones of the spine, old burns; it is brighter than all the rest of him
    f.ell((0,1.33,-.17),(.27,.2,.1),FLESH,0x9a3a2c,'chest',layer='back',k=.05);f.ell((0,1.14,-.135),(.21,.17,.08),FLESH,0x8c3226,'spine',layer='back',k=.06,b1='chest',ya=1.1,yb=1.24)
    for s in(-1,1):
        f.ell((s*.13,1.38,-.2),(.12,.13,.07),FLESH,0xa8443a,'chest',R=rot(0,0,s*.4),layer='back',k=.03);f.ell((s*.075,1.18,-.18),(.05,.16,.045),FLESH,0xa03c30,'spine',layer='back',k=.025,b1='chest',ya=1.12,yb=1.24)
        for i in range(5):f.path([A(s*.03,1.42-.075*i,-.262+.012*i),A(s*.13,1.4-.08*i,-.262+.012*i),A(s*.22,1.35-.08*i,-.205+.01*i)],[.006,.0075,.004],FLESH,0x5c1410,'chest' if i<3 else 'spine',layer='back',k=.006)
    for i in range(10):f.ell((0,1.5-.055*i,-.262+.006*i),(.018,.02,.022),BONE,0xb49a80,'chest' if i<5 else 'spine',layer='spn',k=.012)
    f.spot((0,1.3,-.24),.24,0xc0503c,.45,.45,.6)
    # a girdle of broken chain, what is left of a gate beam hangs on it
    n=30
    for i in range(n):a=i/n*6.283;f.tor((math.sin(a)*.258,.975+.012*math.sin(a*5),.0+math.cos(a)*.215),.026,.0085,IRON,0x5c5650,'pelvis',R=rot(1.57*(i%2),a,.5),layer='chain',k=0,sx=1.25)
    for x,L in((-.16,7),(.13,10),(.2,5)):
        for i in range(L):f.tor((x+.01*math.sin(i),.95-.036*i,.215+.012*math.sin(i*.8)),.022,.0075,IRON,0x5c5650,'pelvis',R=rot(0,1.57*(i%2),0),layer='chain',k=0,sy=1,sx=1,b1='skirt',ya=.95,yb=.55)
    skirt(f,.52,.98,.3,.225,LEATHER,0x2c1f1a,'loin',sz=.84);hem(f,'loin',(0,.62,0),(0,1,0),.16,8);[f.cut('box',(s*.3,.66,0),(.09,.3,.5),layer='loin',R=rot(0,0,s*.16),k=.004) for s in(-1,1)]
    return f

def gornilo():
    "a smith of iron whose right hand is a hammer. A furnace burns in his belly; cold, he is nothing but plates"
    f=Fig(43);C0,C1,C2=0x33343a,0x45464c,0x24252a
    o=man(f,tone=C2,dark=0x141416,w=1.6,b=2.1,arm=2.2,leg=2.0,belly=.09,gaunt=0,head=1.1,sh=1.16,hands=1.9,feet=.9,claws=0,al=1.12,jaw=1.2,spread=.52,mat=IRON,nohead=1,eye=0xffa030);J=f.J;hd=J['head'];r=R0(43);U_=lambda a,b:r.uniform(a,b)
    def rv(c,b,l='rv',q=.0095):f.ell(c,(q,q,q),IRON,0x8c867c,b,layer=l,k=0)
    # the barrel of the furnace: hoops of plate, rivets, a mouth with a grate
    for i in range(4):
        y=1.02+.105*i;w=(.262,.292,.3,.285)[i];f.plate((0,y,.03 if i<3 else .015),rot(),.058,w,w*1.015,IRON,(C0,C1)[i%2],'spine' if i<3 else 'chest',ang=6.3,t=.016,sz=.92,bead=.007,layer='hoop%d'%(i%2),k=.004,b1='chest' if i in(1,2) else None,ya=1.1,yb=1.3)
        for j in range(18):a=j/18*6.283;rv((math.sin(a)*(w+.016),y+.04,(.03 if i<3 else .015)+math.cos(a)*(w*.92+.016)),'spine' if i<3 else 'chest')
    m=A(0,1.12,.29);f.cut('box',m,(.115,.078,.1),r=.03,layer='hoop0',k=.01);f.cut('box',m,(.115,.078,.1),r=.03,layer='hoop1',k=.01);f.ell(m+A(0,-.0,-.055),(.125,.09,.05),GLOW,0xff6a18,'spine',layer='fire',k=0)
    f.path([m+A(-.13,-.09,.012),m+A(-.13,.05,.012),m+A(-.07,.105,.0),m+A(.07,.105,.0),m+A(.13,.05,.012),m+A(.13,-.09,.012),m+A(-.13,-.09,.012)],[.019]*7,IRON,C1,'spine',layer='gate',k=.006)
    for i in range(6):x=-.1+.04*i;f.cap(m+A(x,-.09,.018-.6*x*x),m+A(x,.1-1.5*x*x,.012-.6*x*x),.0095,.0095,IRON,0x54504a,'spine',layer='gate',k=.004)
    # breast plates over the barrel, a seam of light between them
    for s in(-1,1):f.box((s*.125,1.42,.175),(.118,.085,.02),IRON,C0,'chest',R=rot(-.22,s*.3,s*.06),r=.016,bend=1.4,layer='br'+str(s),k=.004);[rv((s*(.05+.05*i),1.485-.005*i,.196-.02*i),'chest') for i in range(4)]
    f.cap((0,1.33,.19),(0,1.5,.165),.012,.012,GLOW,0xff7a20,'chest',layer='seam',k=0)
    # the head: a bucket of iron with a slit, a chimney behind it, a jaw like an anvil
    c=hd+A(0,.085,.02);f.cap((0,1.46,-.01),hd+A(0,.04,0),.13,.12,IRON,C2,'neck',k=.04)
    f.tube(c+A(0,-.115,.005),c+A(0,.1,-.005),.135,.118,IRON,C1,'head',t=.02,sz=1.08,layer='pot');f.dome(c+A(0,.09,-.005),(.122,.07,.13),.0,IRON,C0,'head',t=.018,layer='pot',k=.004);f.ell(c+A(0,.0,.02),(.105,.1,.105),GLOW,0xff6a18,'head',layer='fire',k=0)
    for s in(-1,1):f.cut('box',c+A(s*.052,.018,.15),(.04,.0135,.06),r=.004,R=rot(0,0,s*.16),layer='pot',k=.004);f.box(c+A(s*.055,.05,.142),(.055,.016,.018),IRON,C2,'head',R=rot(0,s*.38,s*.2),r=.006,layer='brow',k=.006)
    for i in range(5):f.cut('box',c+A(-.05+.025*i,-.06,.15),(.005,.035,.06),r=.002,layer='pot',k=.003)
    for j in range(12):a=j/12*6.283;rv(c+A(math.sin(a)*.137,-.1,.005+math.cos(a)*.148),'head')
    f.box(hd+A(0,-.045,.085),(.115,.034,.07),IRON,C0,'jaw',r=.012,taper=-.4,layer='anv',k=.006)
    for x,z,h in((-.1,-.17,.36),(.09,-.19,.26)):f.tube((x,1.42,z),(x*1.15,1.5+h,z-.06),.055,.06,IRON,C2,'chest',t=.014,layer='chim');f.tor((x*1.15,1.5+h,z-.06),.062,.013,IRON,C1,'chest',layer='chim',k=.004);f.ell((x*1.12,1.5+h-.05,z-.055),(.045,.03,.045),GLOW,0xff5a10,'chest',layer='fire',k=0);f.tor((x*1.05,1.52+h*.4,z-.03),.06,.01,IRON,C1,'chest',layer='chim',k=.004)
    # limbs: riveted sleeves, pauldrons like broken cauldrons
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];K,An=J['sh'+n],J['ft'+n];Th=J['th'+n]
        f.dome(U+A(s*.02,.02,0),(.2,.18,.19),-.0,IRON,C1,'ua'+n,R=axis(-D)@rot(0,0,s*.45),t=.018,layer='pau'+n);f.dome(U+D*.07+A(s*.02,.01,0),(.18,.16,.175),-.0,IRON,C0,'ua'+n,R=axis(-D)@rot(0,0,s*.3),t=.016,layer='pa2'+n)
        f.cap(E+D*.03,H-D*.02,.118,.1 if s<0 else .125,IRON,C0,'fa'+n,layer='vam'+n);[f.tor(E+(H-E)*t,.12 if s<0 else .125,.014,IRON,C1,'fa'+n,R=axis(H-E),layer='vam'+n,k=.004) for t in(.12,.5,.88)]
        for t in(.3,.7):
            for j in range(8):a=j/8*6.283;q=axis(H-E)@A(math.sin(a),0,math.cos(a));rv(E+(H-E)*t+q*(.115 if s<0 else .125),'fa'+n)
        f.cap(E+A(0,.02,0),E-A(0,.02,0),.1,.1,IRON,C2,'fa'+n,layer='elb'+n,k=.01)
        f.cap(Th+A(0,-.08,0),K+A(0,.08,0),.13,.112,IRON,C0,'th'+n,layer='cui'+n);f.ell(K+A(0,.01,.04),(.09,.088,.078),IRON,C1,'sh'+n,layer='kne'+n,k=.008);f.cap(K+A(0,-.06,.006),An+A(0,.06,0),.112,.098,IRON,C0,'sh'+n,layer='gre'+n)
        for t in(.14,.86):f.tor(K+(An-K)*t,.115-.012*t,.013,IRON,C1,'sh'+n,layer='gre'+n,k=.004)
        f.box(An+A(0,-.045,.05),(.082,.042,.135),IRON,C0,'ft'+n,r=.02,layer='boot'+n);f.box(An+A(0,-.045,.17),(.086,.04,.05),IRON,C2,'ft'+n,r=.014,layer='boot'+n,k=.006)
    # coal and slag crusted on the shoulders; a glow in the joints
    for i in range(26):n=('L','R')[i%2];p=J['ua'+n]+A(U_(-.13,.13),U_(.15,.19),U_(-.12,.12));z=U_(.02,.045);f.box(p,(z,z*.7,z),CHAR,0x14110f,'ua'+n,R=rot(U_(0,3),U_(0,3),U_(0,3)),r=.008,layer='coal'+n,k=.006)
    for n in 'LR':f.ell(J['fa'+n]+A(0,.05,0)-f.D['ua'+n]*.02,(.085,.03,.085),GLOW,0xff5a10,'ua'+n,R=axis(f.D['ua'+n]),layer='fire',k=0);f.ell(J['sh'+n]+A(0,.075,0),(.095,.022,.095),GLOW,0xff5a10,'th'+n,layer='fire',k=0)
    # the hammer grown out of the right arm: a block of dark iron with a worn face, held by straps
    H=J['haR'];D=f.D['haR'];P0=H+D*.13;R=axis(D);f.cap(H-D*.06,P0,.105,.1,IRON,C2,'haR',layer='hm',k=.01)
    B_=P0+D*.09;f.box(B_,(.15,.145,.26),IRON,0x4a4a50,'haR',R=R,r=.022,layer='hmb',k=.004)
    for z in(-1,1):f.box(B_+R@A(0,0,z*.27),(.172,.165,.035),IRON,0x5e5c5a,'haR',R=R,r=.02,layer='hmb',k=.01)
    for z in(-.1,.1):f.box(B_+R@A(0,0,z),(.158,.153,.024),IRON,C2,'haR',R=R,r=.008,layer='hms',k=.002);[rv(B_+R@A(x*.162,y*.1,z),'haR','hms',.012) for x in(-1,1) for y in(-1,0,1)]
    for i in range(6):f.cut('ell',B_+R@A(U_(-.17,.17),U_(-.15,.15),(1 if i%2 else -1)*.31),(.03,.03,.022),layer='hmb',k=.012)
    # the left hand holds tongs that are part of it
    H=J['haL'];D=f.D['haL'];
    # a leather apron burnt through, chains with horseshoes
    f.box((0,.82,.235),(.18,.22,.01),LEATHER,0x2a1a12,'pelvis',r=.006,bend=1.7,layer='apron',b1='skirt',ya=.92,yb=.6);hem(f,'apron',(0,.64,0),(.1,1,0),.08,9);[f.cut('ell',(U_(-.14,.14),U_(.65,.9),.25),(U_(.015,.03),U_(.015,.03),.06),layer='apron',k=.004) for i in range(7)]
    ring(f,(0,.98,.01),.292,.265,.032,LEATHER,0x201510,'pelvis',n=22)
    for i in range(7):a=(i-3)*.42;p=A(math.sin(a)*.31,.89-.02*(i%2),.01+math.cos(a)*.285);f.path([p+A(math.cos(a)*x,y,-math.sin(a)*x) for x,y in((-.035,.045),(-.045,0),(-.03,-.04),(0,-.052),(.03,-.04),(.045,0),(.035,.045))],[.0115]*7,IRON,0x6a645c,'pelvis',layer='shoe%d'%(i%2),k=.006)
    return f

def counter():
    "he who counts: tall, no face, ropes with knots instead of a book"
    f=Fig(47);T,Dk=0x8a8880,0x5a5852
    o=man(f,tone=T,dark=Dk,w=.86,b=.8,arm=.78,leg=.84,gaunt=1.25,head=.95,sh=.98,hands=1.35,feet=1.05,claws=.075,al=1.34,spread=.3,nohead=1,waist=.82);J=f.J;hd=J['head'];r=R0(47);U_=lambda a,b:r.uniform(a,b)
    # the neck is long, the head smooth like a pebble from the river; three rows of small cuts where a face should be
    c=hd+A(0,.12,.005);f.cap((0,1.5,-.01),c+A(0,-.09,-.01),.042,.038,SKIN,T,'neck',k=.03,b1='head',ya=1.55,yb=1.66);f.ell(c,(.076,.115,.092),SKIN,0x98968c,'head',k=.03);f.ell(c+A(0,.045,-.025),(.079,.085,.088),SKIN,0x98968c,'head',k=.03)
    for j in range(4):
        for i in range(9):
            a=(i-4)*.2;y=.055-.036*j
            if (i+j*3)%5!=4:f.cut('box',c+A(math.sin(a)*.077,y,math.cos(a)*.09),(.0022,.012,.014),R=rot(0,a,.12),k=.002)
    f.cut('ell',c+A(0,-.01,.1),(.05,.05,.018),k=.03)
    # a shroud with a hood thrown back, wet at the hem
    G=(0x4a4a48,0x3c3d3c,0x565550);wear(f,['chest','spine','pelvis','uaL','uaR'],.016,CLOTH,G[0],'robe',k=.05);hem(f,'robe',J['uaL']+f.D['uaL']*.26,-f.D['uaL'],.05,10) if 0 else None
    skirt(f,.06,1.02,.26,.125,CLOTH,G[1],'skrt',t=.01,sz=.82);hem(f,'skrt',(0,.13,0),(0,1,0),.14,9);[f.cut('box',(s*.26,.42,0),(.05,.42,.4),layer='skrt',R=rot(0,0,s*.13),k=.004) for s in(-1,1)]
    for i in range(16):a=i/16*6.283;p=A(math.sin(a)*.128,1.02,math.cos(a)*.105);f.path([p,A(math.sin(a)*.18,.6,math.cos(a)*.15),A(math.sin(a)*.25,.14,math.cos(a)*.2)],[.008,.013,.012],CLOTH,G[i%3],'pelvis',layer='skrt',k=.016,b1='skirt',ya=.85,yb=.2)
    for i in range(9):a=(i-4)*.5+3.14;p=A(math.sin(a)*.13,1.5-.02*abs(i-4),-.02+math.cos(a)*.11);f.ell(p,(.055,.045,.05),CLOTH,G[i%3],'chest',layer='hood',k=.03)
    # ropes: round the neck, round the waist, from both hands. Every knot is somebody
    RP=(0x9a7c50,0x84683f,0xae9060)
    def rope_(pts,b,l,kn=.05,w=.0095,b1=None,ya=0,yb=1):
        f.path(pts,[w]*len(pts),LEATHER,RP[l%3],b,layer='rp%d'%(l%4),k=.003,b1=b1,ya=ya,yb=yb)
        for a,b_ in zip(pts[:-1],pts[1:]):
            n=max(1,int(np.linalg.norm(np.asarray(b_)-a)/kn))
            for i in range(n):p=np.asarray(a)+(np.asarray(b_)-a)*((i+.5)/n);f.ell(p,(w*2.1,w*1.7,w*2.1),LEATHER,RP[(l+1)%3],b,R=rot(U_(-.4,.4),0,U_(-.4,.4)),layer='rp%d'%(l%4),k=.002,b1=b1,ya=ya,yb=yb)
    for l in range(5):
        x=-.1+.05*l;rope_([A(x*.9,1.5,-.02),A(x*1.15,1.44,.09),A(x*1.2,1.2-.02*l,.125),A(x*1.1,.98-.05*(l%3),.13)],'chest',l,b1='spine',ya=1.24,yb=1.1)
    for l in range(3):f.path([A(math.sin(i/14*6.283)*.14,1.03-.022*l+.006*math.sin(i*2),math.cos(i/14*6.283)*.118) for i in range(15)],[.0095]*15,LEATHER,RP[l],'pelvis',layer='rp%d'%l,k=.003)
    for l in range(6):x=-.12+.048*l;rope_([A(x,1.0,.12-.3*x*x),A(x*1.2,.72,.165),A(x*1.25,.4+.07*(l%3),.185)],'pelvis',l,b1='skirt',ya=.9,yb=.4)
    for n,s in(('L',-1),('R',1)):
        H=J['ha'+n]+f.D['ha'+n]*.07
        for l in range(4):rope_([H+A(0,.02,.02),H+A(s*.02*(l-1),-.14,.05+.015*l),H+A(s*.03*(l-1.5),-.34-.05*l,.03+.02*l)],'ha'+n,l,w=.0085)
        E=J['fa'+n];[f.tor(E+(J['ha'+n]-E)*(.55+.09*i),.031,.009,LEATHER,RP[i%3],'fa'+n,R=axis(f.D['fa'+n]),layer='rp%d'%i,k=.002) for i in range(4)]
    return f

def grebun():
    "he who rakes: four arms, a bag of a belly, everything about him is under gold dust"
    f=Fig(53);T,Dk=0x7a5a30,0x4a3018
    o=man(f,tone=T,dark=Dk,w=.98,b=.95,arm=.92,leg=.95,gaunt=.8,belly=.07,head=1.12,hd=(0,-.04,.07),hands=1.45,feet=1.25,claws=.05,al=1.1,spread=.7,jaw=1.3,eye=0xffe070,teeth=0xe0b040);J=f.J;hd=J['head'];r=R0(53);U_=lambda a,b:r.uniform(a,b)
    # the second pair of arms, lower and longer: from the ribs
    for n,s in(('L',-1),('R',1)):
        a,b=('e0','e1') if s<0 else('e2','e3');i0=18 if s<0 else 20;f.par[i0]=2;f.par[i0+1]=i0;S0=A(s*.15,1.27,.02);S1=S0+A(s*.27,-.12,.1);S2=S1+A(s*.03,-.12,.29);J[a]=S0;J[b]=S1;f.D[a]=(S1-S0)/np.linalg.norm(S1-S0);f.D[b]=(S2-S1)/np.linalg.norm(S2-S1)
        f.ell(S0,(.055,.06,.055),SKIN,T,a,k=.04);f.cap(S0,S1,.043,.032,SKIN,T,a,k=.03);f.ell(S0+(S1-S0)*.45+A(0,.02,0),(.045,.036,.04),SKIN,T,a,k=.02);f.ell(S1,(.036,.036,.036),SKIN,T,b,k=.02);f.cap(S1,S2,.033,.021,SKIN,T,b,k=.02);f.ell(S1+(S2-S1)*.3,(.036,.036,.07),SKIN,T,b,R=axis(S2-S1)@rot(1.57,0,0),k=.02)
        d=(S2-S1)/np.linalg.norm(S2-S1);f.ell(S2+d*.04,(.042,.02,.045),SKIN,T,b,k=.015)
        for i in range(4):q=S2+d*.07+A(s*(-.036+.024*i),0,0);m=q+d*.055+A(s*(-.006+.004*i),-.012,0);e=m+d*.04+A(0,-.035,0);f.cap(q,m,.0125,.0105,SKIN,T,b,k=.006);f.cap(m,e,.0105,.0085,SKIN,Dk,b,k=.005);f.cap(e,e+d*.012+A(0,-.045,0),.008,.0012,HORN,0x2c1c0c,b,layer='claw',k=.003)
        q=S2+d*.03+A(-s*.035,.005,0);f.cap(q,q+d*.05+A(-s*.04,-.01,0),.015,.011,SKIN,T,b,k=.008)
        # rings on the arms, and no two alike
        for i in range(3):f.tor(S1+(S2-S1)*(.45+.15*i),.034-.003*i,.0085,GOLD,(0xe0a830,0xc88a20,0xf0c050)[i],b,R=axis(d),layer='ringa',k=.002)
        E,H=J['fa'+n],J['ha'+n];[f.tor(E+(H-E)*(.4+.16*i),.04-.004*i,.009,GOLD,(0xc88a20,0xf0c050,0xe0a830)[i],'fa'+n,R=axis(H-E),layer='ringa',k=.002) for i in range(3)]
        f.path([hd+A(s*.08,.08,0),hd+A(s*.16,.1,-.05),hd+A(s*.24,.06,-.09)],[.03,.022,.004],SKIN,T,'head',sz=.35,k=.015);f.tor(hd+A(s*.15,.06,-.05),.022,.005,GOLD,0xf0c050,'head',R=rot(1.4,0,0),layer='ringa',k=0)
        for i in range(3):q=lambda t,i=i,s=s:hd+A(s*(.03+.022*i)+s*.02*t,.155-.01*i+.07*t,-.02-.05*t);horn(f,q,3,.012,.002,0x3a2818,'head',ring=0)
    # what he has swallowed shines through the skin of the belly; coins are stuck to him
    for i in range(16):th=U_(-1,1);ph=U_(-.6,.7);n_=A(math.sin(th)*math.cos(ph),math.sin(ph),math.cos(th)*math.cos(ph));f.dome(A(0,1.1,.09)+n_*A(.165,.165,.13),(.026,.009,.026),-.0,GOLD,0xd89a28,'spine',R=axis(n_)@rot(U_(-.4,.4),0,U_(-.4,.4)),t=.006,layer='coin%d'%(i%2),k=.002)
    for i in range(12):n=('L','R')[i%2];s=(-1,1)[i%2];p=J['ua'+n]+A(s*U_(-.03,.05),U_(.05,.075),U_(-.05,.06));f.dome(p,(.024,.008,.024),0,GOLD,0xe0a830,'ua'+n,R=rot(U_(-.6,.6),0,U_(-.6,.6)),t=.005,layer='coin%d'%(i%2),k=.002)
    # a sack on the back, a loin cloth of a rich man's cloak, a dozen chains
    f.ell((0,1.32,-.2),(.17,.19,.13),LEATHER,0x4a3018,'chest',layer='sack',k=.03);f.ell((0,1.5,-.19),(.08,.05,.07),LEATHER,0x4a3018,'chest',layer='sack',k=.03);ring(f,(0,1.46,-.19),.075,.065,.012,LEATHER,0x9a7c50,'chest',n=10,layer='sackr')
    for i in range(10):f.dome((U_(-.06,.06),1.52+U_(0,.035),-.19+U_(-.05,.05)),(.028,.009,.028),0,GOLD,(0xe0a830,0xf0c050)[i%2],'chest',R=rot(U_(-.9,.9),0,U_(-.9,.9)),t=.006,layer='coin%d'%(i%2),k=.002)
    for l in range(3):
        n=22
        for i in range(n):a=(i/(n-1)-.5)*2.6;f.ell((math.sin(a)*(.1+.02*l),1.46-.05*l-(.05+.03*l)*math.cos(a),.02+math.cos(a)*(.1+.012*l)),(.0095,.0095,.0095),GOLD,(0xe0a830,0xc88a20)[i%2],'chest',layer='nk%d'%l,k=.002)
    skirt(f,.5,.99,.22,.15,CLOTH,0x5a1420,'loin',sz=.82);hem(f,'loin',(0,.6,0),(.2,1,0),.12,9);ring(f,(0,.985,.01),.165,.145,.018,GOLD,0xc88a20,'pelvis',n=18)
    f.spot((0,1.3,.12),.3,0xe0a030,.35,.35,1);f.spot(J['ua'+'L'],.16,0xe0a030,.45,.35,1);f.spot(J['ua'+'R'],.16,0xe0a030,.45,.35,1);f.spot(hd+A(0,.12,.05),.12,0xe0a030,.5,.35,1);f.spot(hd+A(0,-.02,.09),.06,0x3a1a08,.6,.4,.8)
    return f

def nenaeda():
    "he who is never full: a hill of fat that has sunk over its own legs. The mouth goes from ear to ear, gold sits in every fold"
    f=Fig(59);T,Dk,L_=0xa8876a,0x6e4c38,0xc2a284
    o=man(f,tone=T,dark=Dk,w=1.7,b=2.2,arm=2.1,leg=1.9,belly=.2,gaunt=0,head=1.2,sh=1.15,hd=(0,-.12,.2),hands=1.9,feet=1.5,claws=.02,al=1.05,spread=.6,jaw=1.2,nohead=1,eye=0xffd070);J=f.J;hd=J['head'];r=R0(59);U_=lambda a,b:r.uniform(a,b)
    # the fat lies in rolls, each hangs over the next one, the lowest lies on the floor
    f.ell((0,.42,.06),(.52,.42,.5),SKIN,T,'pelvis',k=.08);f.ell((0,.2,.05),(.62,.24,.58),SKIN,T,'pelvis',layer='r3',k=.04);f.ell((0,.52,.12),(.57,.27,.52),SKIN,T,'pelvis',layer='r2',k=.04)
    f.ell((0,.86,.12),(.5,.27,.46),SKIN,L_,'spine',layer='r1',k=.04,b1='pelvis',ya=1.0,yb=.7);f.ell((0,1.14,.09),(.43,.24,.38),SKIN,T,'chest',layer='r0',k=.05,b1='spine',ya=1.2,yb=1.0)
    for s in(-1,1):
        f.ell((s*.2,1.2,.27),(.19,.17,.14),SKIN,L_,'chest',R=rot(0,0,s*-.2),layer='r0',k=.03);f.ell((s*.21,1.12,.385),(.03,.03,.02),SKIN,Dk,'chest',layer='r0',k=.01)
        f.ell((s*.34,1.3,-.03),(.2,.17,.2),SKIN,T,'chest',k=.06);f.ell((s*.3,.36,.42),(.24,.2,.2),SKIN,T,'pelvis',layer='r2',k=.05)
        f.ell((s*.3,.06,.55),(.11,.06,.14),SKIN,Dk,'pelvis',layer='toe',k=.02);[f.ell((s*(.22+.045*i),.045,.67-.012*i),(.026,.032,.04),SKIN,T,'pelvis',layer='toe',k=.012) for i in range(5)]
    f.cut('ell',(0,.74,.6),(.035,.03,.08),layer='r1',k=.03)
    # the head has no neck: it lies on the breast like a toad on a stone
    c=hd+A(0,.0,.06);f.ell((0,1.42,.08),(.36,.2,.28),SKIN,T,'chest',k=.08);f.ell(c+A(0,.06,-.04),(.25,.17,.22),SKIN,T,'head',k=.05);f.ell(c+A(0,.03,.1),(.27,.1,.17),SKIN,T,'head',k=.05)
    f.ell(c+A(0,-.12,.06),(.29,.085,.21),SKIN,L_,'jaw',layer='jaw',k=.03);f.ell(c+A(0,-.19,.0),(.32,.1,.22),SKIN,T,'jaw',layer='jaw',k=.05);f.cut('ell',c+A(0,-.045,.12),(.245,.05,.2),layer='jaw',k=.015);f.cut('ell',c+A(0,-.05,.12),(.24,.045,.2),k=.015)
    f.ell(c+A(0,-.045,.03),(.2,.03,.13),FLESH,0x5a1010,'head',layer='pal',k=0);f.ell(c+A(0,-.1,.15),(.12,.022,.15),FLESH,0xa03a34,'jaw',layer='tng',k=.01)
    f.path([c+A(math.sin(a)*.262,-.028,.09+math.cos(a)*.18) for a in np.linspace(-1.7,1.7,15)],[.02]*15,SKIN,Dk,'head',k=.012);f.path([c+A(math.sin(a)*.27,-.072,.09+math.cos(a)*.19) for a in np.linspace(-1.7,1.7,15)],[.024]*15,SKIN,Dk,'jaw',layer='jaw',k=.012)
    for i in range(22):
        a=(i/21-.5)*3.1;p=c+A(math.sin(a)*.245,-.035,.085+math.cos(a)*.17);G_=GOLD if i%4==1 else BONE;f.box(p,(.013,.021+.006*(i%3),.009),G_,0xf0c050 if i%4==1 else 0xb8a47c,'head',R=rot(0,a,U_(-.15,.15)),r=.004,layer='tth',k=.002);p=c+A(math.sin(a)*.25,-.075,.085+math.cos(a)*.18);f.box(p,(.013,.02+.006*((i+1)%3),.009),GOLD if i%5==2 else BONE,0xe0a830 if i%5==2 else 0xa8946c,'jaw',R=rot(0,a,U_(-.15,.15)),r=.004,layer='ttj',k=.002)
    for s in(-1,1):
        f.cut('ell',c+A(s*.12,.115,.13),(.034,.02,.04),k=.012);f.ell(c+A(s*.12,.112,.115),(.02,.014,.02),GLOW,0xffd070,'head',layer='eye',k=0);f.ell(c+A(s*.125,.15,.115),(.06,.024,.05),SKIN,Dk,'head',R=rot(0,0,s*-.25),k=.014);f.ell(c+A(s*.2,.0,.13),(.09,.075,.08),SKIN,L_,'head',k=.04)
        f.cut('ell',c+A(s*.026,.07,.265),(.013,.016,.03),k=.01);f.path([c+A(s*.24,.06,-.04),c+A(s*.34,.03,-.08),c+A(s*.37,-.05,-.09)],[.04,.036,.012],SKIN,T,'head',sz=.45,k=.02);[f.tor(c+A(s*(.31+.02*i),-.0-.035*i,-.075),.026,.007,GOLD,(0xf0c050,0xc88a20)[i%2],'head',R=rot(.3,1.2,0),layer='ear',k=0) for i in range(3)]
    f.ell(c+A(0,.075,.24),(.055,.035,.035),SKIN,T,'head',k=.02)
    for i in range(14):f.ell(c+A(U_(-.22,.22),U_(.1,.2),U_(-.12,.12)),(U_(.008,.018),)*3,SKIN,Dk,'head',k=.01)
    # a crown too small for him, that has grown in
    for i in range(16):a=i/16*6.283;p=c+A(math.sin(a)*.105,.205,-.03+math.cos(a)*.095);f.box(p,(.024,.02,.008),GOLD,0xe0a830,'head',R=rot(0,a,0),r=.004,layer='crn',k=.004);i%2 or f.cone(p+A(0,.015,0),p+A(math.sin(a)*.016,.075,math.cos(a)*.016),.017,.003,GOLD,0xf0c050,'head',layer='crn',k=.003,rd=.002)
    # arms like hams, rings that will never come off again
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n];f.ell(U+D*.1+A(0,-.02,0),(.17,.19,.17),SKIN,T,'ua'+n,k=.05);f.ell(U+D*.2+A(0,-.07,0),(.13,.13,.14),SKIN,L_,'ua'+n,k=.05);f.ell(E+(H-E)*.35,(.125,.14,.125),SKIN,T,'fa'+n,k=.05);f.ell(H+f.D['ha'+n]*.05,(.09,.085,.09),SKIN,T,'ha'+n,k=.03)
        for i in range(4):q=E+(H-E)*(.28+.2*i);f.tor(q,.122-.014*i,.013,GOLD,(0xe0a830,0xc88a20,0xf0c050)[i%3],'fa'+n,R=axis(H-E),layer='rg'+n,k=.004)
        f.tor(U+D*.17,.15,.014,GOLD,0xc88a20,'ua'+n,R=axis(D),layer='rg'+n,k=.004)
    # what fell into the folds stayed there: coins, a cup, hands of those who came to take it back
    for i in range(150):
        a=U_(-2.1,2.1);y,w,d,z0,b=[(.98,.45,.42,.1,'chest'),(.72,.52,.49,.12,'spine'),(.36,.6,.55,.08,'pelvis'),(1.38,.36,.3,.06,'chest')][i%4];p=A(math.sin(a)*w,y+U_(-.02,.045),z0+math.cos(a)*d);n_=A(math.sin(a),U_(.2,1),math.cos(a));f.dome(p,(.034,.011,.034),0,GOLD,(0xe0a830,0xf0c050,0xc88a20)[i%3],b,R=axis(n_/np.linalg.norm(n_))@rot(U_(-.5,.5),0,U_(-.5,.5)),t=.007,layer='cn%d'%(i%3),k=.002)
    for i in range(5):a=(-1.3,-.5,.35,1.0,1.7)[i];p=A(math.sin(a)*.5,.71,.12+math.cos(a)*.47);q=p+A(math.sin(a)*.08,.05,math.cos(a)*.08);f.cap(p-A(math.sin(a)*.08,0,math.cos(a)*.08),q,.022,.017,BONE,0xa89878,'spine',layer='hnd',k=.006);[f.cap(q+A(.012*(j-1.5)*math.cos(a),.0,-.012*(j-1.5)*math.sin(a)),q+A(math.sin(a)*.05+.02*(j-1.5)*math.cos(a),.035,math.cos(a)*.05-.02*(j-1.5)*math.sin(a)),.0075,.005,BONE,0xb8a888,'spine',layer='hnd',k=.003) for j in range(4)]
    for i in range(20):a=U_(0,6.28);f.spot((math.sin(a)*.5,U_(.2,1.2),.1+math.cos(a)*.45),U_(.05,.12),(0x7a4434,0xc8a080)[i%2],.4,.4,.8)
    f.spot(c+A(0,-.05,.25),.16,0x8a3a2a,.4,.35,.8)
    return f

# ---- a second face: what was sculpted in front is laid once more on the other side
cl_=lambda x:max(0,min(1,x))
def turned(f,i0,zc,names=None):
    R=rot(0,math.pi,0);c=A(0,0,zc)
    for q in [p.copy() for p in f.P[i0:]]:
        M=q['M'].reshape(3,4).astype(float);T=M[:,:3]@R.T;o=M[:,3]+M[:,:3]@(c-R.T@c);q['M']=np.concatenate([np.r_[T[i],o[i]] for i in range(3)])
        if q['layer']>=0:
            n=[k for k,v in f.L.items() if v==q['layer']][0];q['layer']=f.lay(n if n=='body' else n+'B')
        f.P.append(q)

def twoface():
    "he who looks both ways: two faces on one skull, two breasts, a pair of arms for either side. He has no back"
    f=Fig(61);T,Dk=0x6a6258,0x332c28
    o=man(f,tone=T,dark=Dk,w=1.5,b=1.9,arm=2.1,leg=1.75,gaunt=.35,sh=1.16,hands=1.9,feet=1.5,claws=.05,al=1.16,waist=.95,spread=.6,nohead=1,abs=1);J=f.J;hd=J['head']=A(0,1.66,.0);J['jaw']=A(0,1.66,.03);J['neck']=A(0,1.52,0);r=R0(61);U_=lambda a,b:r.uniform(a,b)
    for s in(-1,1):f.ell((s*.14,1.37,.11),(.14,.1,.09),SKIN,T,'chest',R=rot(.1,s*.3,s*-.14),k=.035);f.ell((s*.14,1.37,-.11),(.14,.1,.09),SKIN,T,'chest',R=rot(-.1,-s*.3,s*-.14),k=.035);[f.ell((s*.052,1.22-.07*i,z*(.155-.004*i)),(.048,.032,.03),SKIN,T,'spine',k=.01,b1='chest',ya=1.14,yb=1.24) for i in range(3) for z in(-1,1)]
    f.cap((0,1.44,0),hd+A(0,.0,0),.135,.12,SKIN,T,'neck',k=.06)
    # the skull is long from face to face
    c=hd+A(0,.085,0);f.ell(c+A(0,.03,0),(.115,.115,.155),SKIN,T,'head',k=.04)
    i0=len(f.P)
    f.ell(c+A(0,-.02,.1),(.1,.125,.08),SKIN,T,'head',k=.03);f.path([c+A(-.09,.055,.125),c+A(-.045,.05,.175),c+A(0,.035,.185),c+A(.045,.05,.175),c+A(.09,.055,.125)],[.018,.026,.022,.026,.018],SKIN,T,'head',k=.016)
    f.path([c+A(0,.04,.175),c+A(0,-.02,.21),c+A(0,-.045,.215)],[.014,.019,.025],SKIN,T,'head',k=.012);f.ell(c+A(0,-.12,.1),(.082,.06,.07),SKIN,T,'jaw',k=.03)
    for s in(-1,1):
        f.ell(c+A(s*.062,-.03,.145),(.04,.028,.034),SKIN,T,'head',k=.016);f.cut('ell',c+A(s*.043,.016,.19),(.027,.019,.03),k=.01);f.ell(c+A(s*.042,.014,.166),(.021,.02,.02),GLOW,0xffb060,'head',layer='eye',k=0)
        f.path([c+A(s*.018,-.05,.205),c+A(s*.05,-.075,.175),c+A(s*.06,-.12,.14)],[.009,.01,.006],SKIN,Dk,'head',k=.01)
        for i in range(3):f.cap(c+A(s*(.02+.03*i),.1+.012*i,.15-.01*i),c+A(s*(.03+.035*i),.135,.12),.006,.004,SKIN,Dk,'head',k=.008)
        horn(f,lambda t,s=s:c+A(s*(.06+.09*t),.1+.11*t-.05*t*t,.09+.05*t),5,.022,.003,0x2c2420,'head',ring=.004)
    f.cut('ell',c+A(0,-.095,.19),(.055,.024,.06),k=.012)
    for i in range(7):x=(i-3)*.0145;f.cap(c+A(x,-.075,.172-abs(x)*.5),c+A(x,-.1+abs(i-3)*.002,.178-abs(x)*.5),.0062,.002,HORN,0xcdbc90,'head',layer='teeth',k=0);f.cap(c+A(x,-.122,.166-abs(x)*.5),c+A(x,-.1,.172-abs(x)*.5),.006,.002,HORN,0xbfae86,'jaw',layer='teeth',k=0)
    for i in range(9):x=(i-4)*.016;f.path([c+A(x,-.155+abs(x)*.3,.13),c+A(x*1.1,-.22,.15),c+A(x*.8,-.3+abs(x),.13)],[.012,.01,.002],HAIR,(0x2a221c,0x1c1612)[i%2],'jaw',layer='beard%d'%(i%2),k=.01)
    turned(f,i0,0)
    # a seam of iron runs over the skull where the two were joined
    for i in range(13):a=(i/12-.5)*3.6;p=c+A(math.sin(a)*.122,.025+math.cos(a)*.128,0);f.box(p,(.011,.007,.036),IRON,0x3e3a38,'head',R=rot(0,0,-a),r=.004,layer='stap',k=.003)
    # the other pair of arms, as strong as the first
    for n,s in(('L',-1),('R',1)):
        a,b=('e0','e1') if s<0 else('e2','e3');i0=18 if s<0 else 20;f.par[i0]=2;f.par[i0+1]=i0;S0=A(s*.25,1.4,-.1);S1=S0+A(s*.2,-.27,-.12);S2=S1+A(s*.02,-.27,-.14);J[a]=S0;J[b]=S1;f.D[a]=(S1-S0)/np.linalg.norm(S1-S0);f.D[b]=(S2-S1)/np.linalg.norm(S2-S1);d=f.D[b]
        f.ell(S0,(.12,.13,.12),SKIN,T,a,k=.06);f.cap(S0,S1,.09,.07,SKIN,T,a,k=.04);f.ell(S0+(S1-S0)*.45-A(0,0,.03),(.065,.1,.07),SKIN,T,a,R=axis(f.D[a]),k=.025);f.ell(S1,(.066,.066,.066),SKIN,T,b,k=.02);f.cap(S1,S2,.07,.044,SKIN,T,b,k=.03);f.ell(S1+d*.1,(.066,.1,.068),SKIN,T,b,R=axis(d),k=.03)
        f.ell(S2+d*.06,(.045,.075,.06),SKIN,T,b,R=axis(d),k=.02);x_=np.cross(d,A(s,0,0));x_/=np.linalg.norm(x_)
        for i in range(4):q=S2+d*.11+x_*(.05-.034*i);m=q+d*.07+A(-s*.012,0,0);e=m+d*.045+A(-s*.045,0,0);f.cap(q,m,.021,.018,SKIN,T,b,k=.01);f.cap(m,e,.018,.014,SKIN,Dk,b,k=.008);f.cap(e,e+d*.03+A(-s*.03,0,0),.011,.002,HORN,0x221a14,b,layer='claw',k=.003)
        for k in range(3):f.tor(S1+(S2-S1)*(.35+.2*k),.07-.007*k,.011,IRON,0x3a3634,b,R=axis(d),layer='irn',k=.004)
        E,H=J['fa'+n],J['ha'+n];[f.tor(E+(H-E)*(.35+.2*k),.078-.008*k,.011,IRON,0x3a3634,'fa'+n,R=axis(H-E),layer='irn',k=.004) for k in range(3)]
    # a kilt of hides with a belt of two buckles
    for z in(1,-1):
        for i in range(7):a=(i/6-.5)*2.3;p=A(math.sin(a)*.2,.94,z*math.cos(a)*.17);f.path([p,p*A(1.12,1,1.12)+A(0,-.2,0),p*A(1.2,1,1.2)+A(0,-.4-U_(0,.08),0)],[.062,.06,.03],LEATHER,(0x3a2a1e,0x2c2018,0x46321f)[i%3],'pelvis',layer='hide%d'%(i%2),k=.012,sz=.4,b1='skirt',ya=.86,yb=.5)
        f.box((0,.955,z*.19),(.05,.04,.014),IRON,0x6a5a44,'pelvis',r=.01,layer='buck',k=.004)
    ring(f,(0,.96,0),.21,.18,.03,LEATHER,0x1e1612,'pelvis',n=22)
    for i in range(12):a=U_(0,6.28);f.spot((math.sin(a)*.25,U_(.9,1.5),math.cos(a)*.2),U_(.05,.11),(0x8a5a4a,0x3a3430)[i%2],.35,.4,.8)
    return f

def smolyan():
    "he gets up out of a puddle: a man of pitch, half run down again"
    f=Fig(67);T,Dk=0x131013,0x080608
    o=man(f,tone=T,dark=Dk,w=1.1,b=1.15,arm=1.25,leg=1.35,gaunt=0,belly=.05,sh=1.0,hands=1.35,feet=0,claws=0,al=1.16,spread=.5,nohead=1,abs=0,mat=SLIME);J=f.J;hd=J['head']=A(0,1.56,.07);J['jaw']=A(0,1.55,.1);r=R0(67);U_=lambda a,b:r.uniform(a,b)
    # the head has sunk into the shoulders; two holes and a gap that will not close
    f.cap((0,1.45,0),hd+A(0,.05,.0),.14,.11,SLIME,T,'neck',k=.09,b1='head',ya=1.46,yb=1.56);f.ell(hd+A(0,.05,.01),(.115,.13,.115),SLIME,T,'head',k=.06);f.ell(hd+A(0,-.07,.06),(.085,.06,.07),SLIME,T,'jaw',k=.04)
    for s in(-1,1):f.cut('ell',hd+A(s*.045,.055,.115),(.024,.032,.045),k=.014);f.ell(hd+A(s*.044,.05,.085),(.013,.016,.012),GLOW,0xff7a1c,'head',layer='eye',k=0)
    f.cut('ell',hd+A(0,-.05,.13),(.05,.05,.055),k=.014)
    for i in range(6):x=(i-2.5)*.016;f.cap(hd+A(x,-.005,.118),hd+A(x+U_(-.004,.004),-.1,.118),.0045,.003,SLIME,T,'jaw',k=.008)
    # what runs off him: folds, threads, drops
    for i in range(46):
        a=U_(0,6.28);y=U_(.95,1.52);rr=.19 if y>1.25 else .165;p=A(math.sin(a)*rr*1.1,y,math.cos(a)*rr*.72);L=U_(.06,.24);b='chest' if y>1.24 else 'spine' if y>1.05 else 'pelvis';f.cap(p,p+A(math.sin(a)*.012,-L,math.cos(a)*.012),U_(.013,.026),U_(.008,.014),SLIME,T,b,k=.03);f.ell(p+A(math.sin(a)*.012,-L-.008,math.cos(a)*.012),(.016,.022,.016),SLIME,T,b,k=.012)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n]
        for i in range(9):t=i/8;p=(U+(E-U)*t*2 if t<.5 else E+(H-E)*(t*2-1));L=U_(.06,.2);b='ua'+n if t<.5 else 'fa'+n;f.cap(p-A(0,.03,0),p+A(0,-.03-L,0),.018,.007,SLIME,T,b,k=.02);f.ell(p+A(0,-.035-L,0),(.013,.02,.013),SLIME,T,b,k=.01)
        k_,an=J['sh'+n],J['ft'+n];f.cap(k_,an+A(0,-.04,0),.08,.13,SLIME,T,'sh'+n,k=.06);f.ell(an+A(s*.02,-.065,.03),(.17,.04,.19),SLIME,T,'ft'+n,k=.05)
        for i in range(5):a=U_(0,6.28);f.ell(an+A(math.sin(a)*.16,-.075,.03+math.cos(a)*.17),(.05,.022,.05),SLIME,T,'ft'+n,k=.04)
    # bones of somebody who was here before
    for i in range(4):y=1.36-.055*i;f.path([A(.02,y,.15),A(.09,y+.012,.135),A(.15,y-.005,.07)],[.011,.011,.006],BONE,0x9a8a68,'chest',layer='rib',k=.01)
    f.cap((-.1,1.12,.13),(-.03,1.02,.16),.014,.012,BONE,0x8a7a5a,'spine',layer='rib',k=.01);f.ell((-.022,1.005,.162),(.02,.016,.018),BONE,0x8a7a5a,'spine',layer='rib',k=.01)
    return f

def weeper():
    "she hangs in chains of her own tears. The mouth is as long as her face"
    f=Fig(71);T,Dk=0x93a0a8,0x4a5662
    o=man(f,tone=T,dark=Dk,w=.82,b=.72,arm=.66,leg=.6,gaunt=.95,sh=1.0,hands=1.35,feet=0,claws=.07,al=1.22,waist=.84,spread=.66,nohead=1);J=f.J;hd=J['head']=A(0,1.66,.02);J['jaw']=A(0,1.63,.05);J['neck']=A(0,1.5,-.01);r=R0(71);U_=lambda a,b:r.uniform(a,b)
    f.cap((0,1.42,-.01),hd+A(0,.0,-.02),.045,.042,SKIN,T,'neck',k=.03);c=hd+A(0,.085,.01)
    f.ell(c,(.082,.108,.095),SKIN,T,'head',k=.03);f.path([c+A(0,-.03,.05),c+A(0,-.1,.065),c+A(0,-.185,.06)],[.07,.062,.036],SKIN,T,'jaw',k=.03)
    for s in(-1,1):
        f.cut('ell',c+A(s*.034,.01,.1),(.025,.03,.04),k=.012);f.ell(c+A(s*.033,.008,.068),(.016,.02,.014),GLOW,0xaee6ff,'head',layer='eye',k=0);f.cap(c+A(s*.01,.046,.095),c+A(s*.07,.022,.07),.011,.009,SKIN,T,'head',k=.012);f.ell(c+A(s*.052,-.035,.07),(.022,.014,.02),SKIN,T,'head',k=.012)
        # the tears have cut their beds, and hang on as beads
        f.path([c+A(s*.036,-.018,.102),c+A(s*.046,-.07,.1),c+A(s*.044,-.13,.088)],[.006,.0075,.006],SKIN,Dk,'jaw',k=.006)
        for i in range(16):t=i/15;f.ell(c+A(s*(.038+.02*math.sin(t*3)),-.02-.3*t,.108-.03*t+.07*math.sin(t*3.1)),(.0075+.003*(i%3),.011,.0075+.003*(i%3)),GLOW,0x9adcff,'head' if t<.3 else 'neck' if t<.55 else 'chest',layer='bead',k=.001)
    f.path([c+A(0,.03,.095),c+A(0,-.02,.118),c+A(0,-.035,.112)],[.008,.011,.012],SKIN,T,'head',k=.01)
    f.cut('ell',c+A(0,-.115,.1),(.034,.066,.06),k=.012);f.ell(c+A(0,-.125,.045),(.028,.05,.02),GLOW,0xaee6ff,'neck',layer='eye',k=0)
    for i in range(8):x=(i-3.5)*.0075;f.cap(c+A(x,-.055-abs(x)*.5,.11),c+A(x,-.075-abs(x)*.4,.112),.0035,.001,HORN,0xcfd4d0,'head',layer='teeth',k=0);f.cap(c+A(x,-.178+abs(x)*.6,.1),c+A(x,-.156+abs(x)*.6,.104),.0034,.001,HORN,0xcfd4d0,'jaw',layer='teeth',k=0)
    # wet hair to the hips, spread as if it were under water
    H_=(0x0e1016,0x1a1e28,0x08090d)
    for i in range(96):
        a=U_(-2.25,2.25)+math.pi;q=A(math.sin(a),0,math.cos(a));p=c+A(q[0]*.062,.055+U_(-.02,.045),q[2]*.07-.01);L=U_(.45,.95);o=U_(.05,.2);w=U_(-.05,.05);g=lambda t:p+A(q[0]*o*t**.6+w*math.sin(t*5),.035*math.sin(t*3.1)*(1-t)-L*t,q[2]*o*t**.6-.03*t)
        P_=[g(t) for t in(0,.07,.18,.36,.58,.8,1)];W_=[.02,.023,.02,.017,.014,.01,.002]
        for k in range(6):f.cap(P_[k],P_[k+1],W_[k],W_[k+1],HAIR,H_[i%3],'head' if k<2 else 'neck' if k<3 else 'chest',layer='hr%d'%(i%5),k=.008,sz=.6)
    for i in range(18):a=(i/17-.5)*2.4;p=c+A(math.sin(a)*.05,.1-abs(a)*.01,.035);f.path([p,p+A(math.sin(a)*.045,-.015,.02*math.cos(a)),p+A(math.sin(a)*.085,-.11,.01),p+A(math.sin(a)*.1,-.26-.1*abs(a),.0)],[.017,.019,.014,.003],HAIR,H_[i%3],'head',layer='hr%d'%(i%5),k=.008,sz=.6)
    # a shroud that ends in rags long before the ground
    skirt(f,.12,1.3,.3,.125,CLOTH,0x59646e,'shr',sz=.8,t=.007);hem(f,'shr',(0,.3,0),(.2,1,0),.24,8);skirt(f,.34,1.0,.34,.15,CLOTH,0x3c4650,'shr2',sz=.82,t=.007);hem(f,'shr2',(0,.5,0),(.1,1,.1),.22,7)
    f.tube((0,1.02,0),(0,1.36,-.005),.13,.135,CLOTH,0x59646e,'spine',t=.006,sz=.78,layer='shr3',b1='chest',ya=1.12,yb=1.24)
    for i in range(24):a=U_(0,6.28);p=A(math.sin(a)*.26,U_(.2,.5),math.cos(a)*.2);L=U_(.2,.45);f.path([p,p+A(math.sin(a)*.05,-L*.5,math.cos(a)*.05),p+A(math.sin(a)*.03,-L,math.cos(a)*.03)],[.024,.018,.003],CLOTH,(0x4a545e,0x38414a)[i%2],'pelvis',layer='rg%d'%(i%3),k=.006,sz=.35,b1='skirt',ya=.7,yb=.2)
    # chains of tears that harden into glass: round the breast, from wrist to wrist, to the ground
    def chain(q,n,b,k=1):
        for i in range(n):t=i/(n-1);p=q(t);f.ell(p,(.0125*k,.017*k,.0125*k) if i%2 else (.0095*k,)*3,GLOW if i%4==0 else STEEL,0x8fd0f0 if i%4==0 else 0x8fa6b4,b(t) if callable(b) else b,layer='ch%d'%(i%2),k=.002)
    for j in range(3):chain(lambda t,j=j:A(math.sin((t-.5)*6.2)*(.15+.012*j),1.32-.085*j-.05*math.cos((t-.5)*6.2),math.cos((t-.5)*6.2)*(.115+.01*j)),44,'chest' if j<1 else 'spine')
    for n,s in(('L',-1),('R',1)):
        H=J['ha'+n];[f.tor(H+(J['fa'+n]-H)*(.04+.1*k),.032,.0075,STEEL,0x8fa6b4,'fa'+n,R=axis(H-J['fa'+n]),layer='cf',k=.003) for k in range(3)];chain(lambda t,H=H,s=s:H+A(s*.02*math.sin(t*5),-.62*t,.03*math.sin(t*4)),26,'ha'+n,1.1)
        f.path([J['ua'+n]+A(0,.03,0),J['ua'+n]*.5+J['fa'+n]*.5+A(0,-.05,0),J['fa'+n]+A(0,-.22,0)],[.05,.05,.006],CLOTH,0x46505a,'ua'+n,layer='slv',k=.01,sz=.5)
    return f

def owl():
    "the owl that has been dead for a long time and has not been told: soot for feathers, holes for eyes with a ring that smoulders in them, and a bill that opens further than a bill can"
    f=Fig(73);man(f,nohead=1,hands=0,feet=0);f.P=[];f.L={};J=f.J;r=R0(73);U_=lambda a,b:r.uniform(a,b)
    J['pelvis']=A(0,.62,-.02);J['spine']=A(0,.72,0);J['chest']=A(0,.9,0);J['neck']=A(0,1.16,.0);J['head']=A(0,1.24,.0);J['jaw']=A(0,1.275,.05);BS=0x1a1412
    for n,s in(('L',-1),('R',1)):J['ua'+n]=A(s*.2,1.08,-.02);J['fa'+n]=A(s*.25,.85,-.05);J['ha'+n]=A(s*.2,.6,-.12);J['th'+n]=A(s*.09,.6,.02);J['sh'+n]=A(s*.09,.5,.02);J['ft'+n]=A(s*.09,.42,.03)
    TA=(0x4a3c32,0x33281f,0x5a4a3c,0x1c1512);CR=(0x857868,0x6a5e52,0x9a8d7a);DK=(0x17100d,0x0d0908,0x241a15);W0=A(.055,.93,.2);hurt=lambda p:((p[0]-W0[0])/.085)**2+((p[1]-W0[1])/.13)**2<1 and p[2]>.05
    def co(p,d,L,w,b,lay,nrm,c,sh=0x0a0605,lift=.14,sw=.0045):
        if hurt(p) or U_(0,1)<.035:return
        if U_(0,1)<.09:lift+=U_(.15,.5);L*=U_(.6,1.1)
        p=np.asarray(p,float);d=np.asarray(d,float);n=np.asarray(nrm,float);n=n/np.linalg.norm(n);d=d-n*(d@n);d/=np.linalg.norm(d)+1e-9;d=d+n*lift;d/=np.linalg.norm(d);x=np.cross(d,n);x/=np.linalg.norm(x)+1e-9;z=np.cross(x,d);R=np.stack([x,d,z],1)
        f.add(0,p,R,(L*.55,w*.8,w,1,.24),FEATHER,c,b,layer=lay,k=.004);f.add(0,p+d*L*.53,R,(L*.47,w,w*.15,1,.24),FEATHER,c,b,layer=lay,k=.004)
        if sw:f.cap(p+z*w*.2+d*L*.25,p+d*L*.93+z*w*.2,sw,sw*.4,FEATHER,sh,b,layer=lay,k=.003)
    B=dict(layer='body',k=.08)
    f.ell((0,.9,.02),(.185,.3,.172),FEATHER,BS,'chest',**B);f.ell((0,.68,-.02),(.128,.17,.125),FEATHER,BS,'pelvis',**B);f.cap((0,1.05,.0),(0,1.24,.01),.135,.115,FEATHER,BS,'neck',**B)
    f.ell((0,1.31,.0),(.185,.15,.15),FEATHER,BS,'head',layer='hd',k=.05)
    # the breast: cream with dark streaks; the back: brown, barred
    for j in range(17):
        y=.56+.042*j;u=(y-.56)/.68;rx=.118+.088*math.sin(cl_(u*1.02+.05)*2.85);rz=.112+.085*math.sin(cl_(u*1.02+.05)*2.85);n=26
        for i in range(n):
            a=(i+.5*(j%2))/n*6.283;q=A(math.sin(a),0,math.cos(a));fr=q[2]>.25;p=A(q[0]*rx,y+.04,.012+q[2]*rz);b='pelvis' if y<.7 else 'chest' if y<1.12 else 'neck'
            co(p,A(q[0]*.1,-1,q[2]*.1),.105,.027,b,'co%d'%(j%3),A(q[0]/rx,.1,q[2]/rz),(CR if fr else TA)[int(U_(0,2.99))],sh=DK[0],sw=.0085 if fr and j>6 else .005 if fr else .004)
            if U_(0,1)<(.25 if fr else .5):t=p+A(q[0]*.03,-.05,q[2]*.03);f.spot(t,.02,DK[0],.55,-1,.4)
    # a white bib under the chin
    for j in range(3):
        for i in range(11):a=(i-5)*.17;q=A(math.sin(a),0,math.cos(a));co(A(q[0]*.175,1.19-.03*j,.012+q[2]*(.17+.012*j)),A(q[0]*.3,-1,.2),.09,.022,'neck','bib%d'%(j%2),q,(0x8a7d6c,0x5a1712,0x74685a)[int(U_(0,2.99)) if abs(i-5)<4 else 0],sw=0)
    for n,s in(('L',-1),('R',1)):
        # the folded wing: coverts like tiles, then the long barred quills that cross over the tail
        W=lambda t,v:A(s*(.215+.035*math.sin(t*2.4)-.075*t*t)*1+s*.0*v,1.1-.52*t,.085*(1-t*.9)-.03-.17*v*(1-.1*t))
        f.ell((s*.19,.93,-.045),(.06,.25,.15),FEATHER,BS,'ua'+n,layer='wb'+n,k=.03,R=rot(.12,0,s*.1))
        for j in range(8):
            for i in range(6):t=.02+.095*j;v=(i+.5*(j%2))/6;p=W(t,v);nr=A(s*1,.15,-.55*v+.15);co(p,A(-s*.05*t,-1,-.22-.3*t),.135+.01*j,.03+.001*j,'ua'+n,'wc%d'%(j%3)+n,nr,(TA if (i+j)%3 else DK)[int(U_(0,2.99))],sh=CR[2] if j%2 else DK[0],lift=.1);f.spot(p+A(s*.02,-.09,-.03),.014,CR[int(U_(0,2.99))],.7,-1,.3)
        for i in range(9):
            t0=.48+.03*i;p=W(.5+.02*i,.15+.095*i)+A(s*.012,0,0);d=A(-s*(.1+.035*i),-1,-.42);L=.42-.012*i;co(p,d,L,.03,'ha'+n,'pr%d'%(i%3)+n,A(s,.1,-.3),TA[1] if i%2 else DK[2],sh=DK[1],lift=.02);dn=d/np.linalg.norm(d)
            for k in range(6):f.spot(p+dn*L*(.2+.14*k)+A(s*.01,0,0),.02,CR[0],.75,-1,.25)
        # trousers of down, toes in feathers, black hooks
        T_=J['th'+n];f.cap(T_+A(0,.03,0),J['ft'+n]+A(0,.06,0),.062,.024,FEATHER,DK[2],'th'+n,layer='body',k=.05);f.cap(J['ft'+n]+A(0,.1,0),J['ft'+n],.021,.017,HORN,0x4a4036,'th'+n,layer='toe',k=.01);[f.cap(J['ft'+n]+A(0,.018+.016*q_,0),J['ft'+n]+A(0,.022+.016*q_,0),.0205,.0205,HORN,0x2a221c,'th'+n,layer='toe',k=.002) for q_ in range(5)]
        for j in range(3):
            for i in range(9):a=(i+.5*(j%2))/9*6.283;q=A(math.sin(a),0,math.cos(a));co(T_+A(0,-.02-.04*j,0)+q*(.066-.007*j),A(q[0]*.1,-1,q[2]*.1),.07,.02,'th'+n,'dr%d'%(j%2)+n,q,CR[i%3],sw=0)
        an=J['ft'+n]
        for x,z in((-.05,.1),(0,.125),(.055,.1),(.0,-.08)):
            e=an+A(x,-.022,z);f.cap(an,an+A(x*.6,.004,z*.55),.018,.014,HORN,0x4a4036,'ft'+n,layer='toe',k=.014);f.cap(an+A(x*.6,.004,z*.55),e,.0165,.012,HORN,0x564a3e,'ft'+n,layer='toe',k=.008);v=(e-an)/np.linalg.norm(e-an);f.path([e,e+v*.05+A(0,.014,0),e+v*.085+A(0,-.008,0),e+v*.092+A(0,-.045,0)],[.0125,.011,.007,.0008],HORN,0x0c0908,'ft'+n,layer='claw',k=.004);f.cap(e+v*.075+A(0,.002,0),e+v*.092+A(0,-.04,0),.0095,.002,LEATHER,0x200404,'ft'+n,layer='claw',k=.004)
        # the disc of the face: rays of stiff feathers round the eye, a dark rim
        ey=A(s*.077,1.325,.135)
        for j in range(3):
            for i in range(22):
              a=i/22*6.283+.14*j;d=A(math.sin(a),math.cos(a),-.12)
              if s<0 and d[1]<.45 and d[0]<.5:continue
              R_=.036+.022*j;inn=s*d[0]<-.55;co(ey+d*R_+A(0,0,.008-.011*j),d+A(0,0,-.15*j),.05 if inn else .066,.0125,'head','fc%d'%(j%3)+n,A(s*.25,.05,1),(0x7a6e60,0x554a40,0x8f8272)[(i+j)%3],sh=0x1a1210,sw=.0022,lift=.05)
        for i in range(24):a=i/24*4.3-1.1;d=A(s*math.sin(a),math.cos(a),-.1);co(ey+d*.106+A(0,0,-.03),d+A(0,0,-.35),.05,.015,'head','rim%d'%(i%2),A(s*.3,.1,1),DK[i%3],sw=0,lift=.12)
        if s<0:f.ell(ey+A(-.012,-.03,-.035),(.075,.085,.05),BONE,0x9a8f7c,'head',layer='hd',k=.012);[f.path([ey+A(-.03-.012*i,-.05-.008*i,.012-.012*i),ey+A(-.036-.011*i,-.075-.012*i,.004-.014*i),ey+A(-.03-.014*i,-.1-.01*i,-.006-.012*i)],[.002,.0016,.0008],BLACK,0x1a1210,'head',layer='tear',k=.001) for i in range(4)]
        # the eyes are gone. Deep in the hole a thin ring still burns
        f.cut('ell',ey+A(0,0,.012),(.044,.046,.052),layer='hd',k=.008);f.cut('ell',ey+A(0,0,.012),(.040,.042,.05),layer='fc0'+n,k=.002);f.cut('ell',ey+A(0,0,.012),(.040,.042,.05),layer='fc1'+n,k=.002)
        f.ell(ey+A(0,0,-.03),(.047,.049,.02),BLACK,0x020101,'head',layer='pit',k=0)
        for i in range(16):
            a=i/16*6.283;b_=(i+1.12)/16*6.283
            if i in((1,5,6,11) if s>0 else(0,1,2,3,8,9,12,15)):continue
            w_=.0014+.0018*abs(math.sin(i*2.3+s));f.cap(ey+A(math.sin(a)*.0225,math.cos(a)*.0235,-.016),ey+A(math.sin(b_)*.0225,math.cos(b_)*.0235,-.016),w_,w_,GLOW,0xff3c08,'head',layer='eye',k=0)
        # lids torn to threads, and what ran out of the holes has dried
        for i in range(9):a=i/9*6.283+.3;q=A(math.sin(a),math.cos(a),0);f.path([ey+q*.045+A(0,0,.012),ey+q*.036+A(0,0,.026),ey+q*.027+A(0,-.006,.02)],[.0045,.003,.0008],FLESH,0x3a0c0c,'head',layer='lid',k=.003)
        for i in range(4):x=(-.022,-.006,.01,.024)[i]*s;L=(.06,.13,.09,.045)[i];f.path([ey+A(x,-.038,.016),ey+A(x*1.1,-.06-L*.3,.022),ey+A(x*1.15,-.05-L,-.002)],[.0045,.0036,.0012],LEATHER,0x1c0504,'head',layer='tear',k=.006,sz=.5)
        # the brow: a white stroke that runs up into the horn of feathers
        for i in range(8):t=i/7;p=ey+A(s*(-.05+.1*t),.045+.028*t,.035-.03*t);co(p,A(s*(.55+.4*t),.55+.5*t,-.25),.07+.02*t,.016,'head','brw%d'%(i%2),A(0,.3,1),(0x6a5e52,0x17100d)[i%3==2],sw=0,lift=.12)
        for i in range(9):a=(i-4)*.1;p=A(s*(.105+.008*i),1.42,.05-.01*i);co(p,A(s*(.5+a*.9),1,-.3+a*.5),(.27 if s>0 or i%3 else .1)-.02*abs(i-4),.0135,'head','ear%d'%(i%3)+n,A(0,.1,1),DK[i%3] if i%3 else TA[1],sh=CR[1],lift=.03)
    # crown and nape
    for j in range(8):
        for i in range(16):
            a=(i+.5*(j%2))/16*6.283;th=.25+.2*j;q=A(math.sin(th)*math.sin(a),math.cos(th),math.sin(th)*math.cos(a));p=A(0,1.31,0)+q*A(.185,.15,.15)
            if q[2]<.45 or q[1]>.75:co(p,A(q[0]*.4,-.5,-1),.08,.021,'head','cr%d'%(j%3),q+A(0,.01,0),TA[int(U_(0,3.99))],sh=DK[1],sw=.006)
    # the bill goes down between the eyes, half sunk in bristles
    # the gape is cut back to under the ears; inside it is red, and there are teeth, which no bird has
    f.cut('ell',(0,1.245,.13),(.075,.026,.11),layer='hd',k=.01);f.ell((0,1.25,.06),(.072,.03,.06),FLESH,0x3a0406,'head',layer='pit',k=.006)
    f.path([A(0,1.34,.14),A(0,1.325,.2),A(0,1.285,.23),A(0,1.235,.222),A(0,1.205,.2)],[.021,.0235,.019,.011,.0012],BONE,0x1a1512,'head',layer='bill',k=.004,sx=.72);f.path([A(0,1.345,.155),A(0,1.325,.222),A(0,1.27,.243)],[.003,.003,.001],BLACK,0x3a2c24,'head',layer='eye',k=.002)
    f.path([A(0,1.25,.1),A(0,1.238,.16),A(0,1.232,.205)],[.03,.0185,.003],BONE,0x1a1512,'jaw',layer='bil3',k=.004,sx=.95,sz=.45);f.ell((0,1.235,.1),(.066,.016,.075),FEATHER,DK[2],'jaw',layer='chin',k=.01);f.ell((0,1.247,.1),(.056,.008,.072),FLESH,0x4a080a,'jaw',layer='tng',k=.004);f.path([A(0,1.25,.07),A(0,1.256,.13),A(0,1.25,.178)],[.014,.011,.002],FLESH,0x7a1418,'jaw',layer='tng',k=.004,sz=.5)
    for i in range(13):
        t=(i-6)/6;a=t*1.25;q=A(math.sin(a)*.066,0,.085+math.cos(a)*.062)
        if abs(i-6)>0:fang_(f,q+A(0,1.263,0),A(0,-1,.05),(.02,.032,.024)[i%3],'head',.0036)
        fang_(f,q*A(.9,1,.97)+A(0,1.238,0),A(0,1,.05),(.022,.016,.027)[i%3],'jaw',.0034,'fang2')
    for s in(-1,1):
        for i in range(3):f.path([A(s*(.068-.004*i),1.27,.07+.014*i),A(s*(.07-.004*i),1.252,.078+.014*i),A(s*(.066-.004*i),1.236,.072+.014*i)],[.0035,.0018,.0035],FLESH,0x5a1214,'jaw',layer='tear',k=.002)
    # what it has eaten
    for i in range(7):x=(-.05,-.03,-.012,.006,.022,.04,.055)[i];L=(.05,.1,.16,.2,.13,.09,.04)[i];f.path([A(x,1.225,.165-abs(x)*.6),A(x*1.1,1.19-L*.3,.185-abs(x)*.5),A(x*1.15,1.18-L,.2-abs(x)*.5)],[.006,.0045,.0015],LEATHER,0x1e0504,'neck',layer='tear',k=.008,sz=.6)
    # the open side: three ribs and the dark behind them
    f.ell(W0+A(0,0,-.1),(.085,.13,.05),FLESH,0x1a0405,'chest',layer='wnd',k=.01)
    for j in range(4):y=.845+.05*j;f.path([A(-.03,y+.02,.182),A(.045,y+.004,.19),A(.105,y-.012,.15),A(.14,y-.02,.09)],[.0075,.0085,.0075,.004],BONE,0x8f8068,'chest',layer='rib',k=.003)
    for i in range(10):a=i*.628;q=W0+A(math.cos(a)*.085,math.sin(a)*.128,-.02);f.path([q,q+A(math.cos(a)*.01-.0,-.02,.018),q+A(math.cos(a)*.004,-.05,.012)],[.005,.003,.001],LEATHER,0x260707,'chest',layer='tear',k=.003)
    for s in(-1,1):
        for i in range(0,8,2):f.path([A(s*.016,1.33-.01*i,.168),A(s*(.032+.002*i),1.31-.014*i,.2),A(s*(.03+.004*i),1.275-.016*i,.2)],[.0045,.003,.0006],HAIR,0x2a201a,'head',layer='bris',k=.002)
    # the tail
    for i in range(9):x=(i-4);co(A(x*.02,.66,-.14),A(x*.05,-1,-.25),.4-.008*abs(x),.03,'pelvis','tl%d'%(i%3),A(x*.05,.25,-1),TA[1] if i%2 else DK[2],sh=DK[1],lift=.03);[f.spot(A(x*.024,.58-.07*k,-.175-.018*k),.022,CR[0],.7,-1,.3) for k in range(5)]
    return f

def fist_(f,n,s,H,d,b,c,T,Dk):
    "a closed hand round a handle that runs along z"
    f.ell(H+d*.05*c,(.034*c,.05*c,.046*c),SKIN,T,b,R=axis(d),k=.02);x=A(-s,0,0)
    for i in range(4):q=H+d*.085*c+A(0,0,(.036-.024*i)*c);f.cap(q+x*-.02*c,q+x*.03*c+d*.01,.0165*c,.0145*c,SKIN,T,b,k=.008);f.cap(q+x*.03*c+d*.01,q+x*.035*c-d*.035*c,.0135*c,.011*c,SKIN,Dk,b,k=.006)
    f.cap(H+d*.03*c+A(0,0,.045*c)+x*.01,H+d*.075*c+A(0,0,.055*c)+x*.045*c,.0155*c,.012*c,SKIN,T,b,k=.01)
def sixarm():
    "six arms and one head that looks at nobody. One of the arms is gone, and the stump still burns"
    f=Fig(79);T,Dk=0x5c3f38,0x2a1a18
    o=man(f,tone=T,dark=Dk,w=1.42,b=1.75,arm=1.85,leg=1.7,gaunt=.3,sh=1.12,hands=0,feet=1.5,claws=.04,al=1.12,waist=.9,spread=.78,nohead=1,abs=1,hd=(0,.03,.02));J=f.J;hd=J['head'];r=R0(79);U_=lambda a,b:r.uniform(a,b)
    # a long trunk: three pairs of shoulders need a back
    for s in(-1,1):
        f.ell((s*.14,1.38,.1),(.14,.095,.085),SKIN,T,'chest',R=rot(.1,s*.3,s*-.14),k=.035)
        for j,y in enumerate((1.27,1.14)):f.ell((s*.17,y,.02),(.1,.085,.12),SKIN,T,'chest' if j<1 else 'spine',k=.04);f.ell((s*.09,y-.02,.105),(.085,.045,.05),SKIN,T,'chest' if j<1 else 'spine',R=rot(0,0,s*-.2),k=.02)
        [f.ell((s*.05,1.1-.06*i,.135),(.046,.03,.03),SKIN,T,'spine',k=.01) for i in range(2)]
    # the head: shaved, an iron plate hammered over the eyes, a slit that glows, a beard in three plaits
    f.cap((0,1.45,0),hd+A(0,.02,0),.115,.1,SKIN,T,'neck',k=.06);c=hd+A(0,.09,.01);f.ell(c+A(0,.02,-.01),(.098,.115,.115),SKIN,T,'head',k=.03);f.ell(c+A(0,-.075,.035),(.075,.06,.07),SKIN,T,'head',k=.03)
    f.path([c+A(0,.01,.11),c+A(0,-.03,.135),c+A(0,-.045,.13)],[.014,.018,.022],SKIN,T,'head',k=.01)
    f.plate(c+A(0,.035,.0),rot(),.04,.112,.108,IRON,0x3c3a3e,'head',ang=3.3,t=.014,sz=1.12,bead=.006,layer='visor',k=.004);f.cut('box',c+A(0,.03,.14),(.07,.0075,.05),r=.003,layer='visor',k=.003);f.ell(c+A(0,.03,.07),(.085,.016,.05),GLOW,0xff3a10,'head',layer='eye',k=0)
    for i in range(7):a=(i-3)*.42;f.ell(c+A(math.sin(a)*.118,.065,math.cos(a)*.13),(.009,.009,.009),IRON,0x8a8480,'head',layer='visor',k=0)
    f.cut('ell',c+A(0,-.085,.115),(.042,.014,.04),k=.008);[f.cap(c+A((i-3)*.012,-.075,.095),c+A((i-3)*.012,-.095,.1),.0055,.003,HORN,0xbfae86,'head',layer='teeth',k=0) for i in range(7)]
    for s in(-1,0,1):
        P_=[c+A(s*.035,-.115,.085),c+A(s*.05,-.19,.115),c+A(s*.05,-.28,.125),c+A(s*.045,-.35,.12)];f.path(P_,[.022,.019,.015,.006],HAIR,0x1c1412,'head',layer='beard',k=.008);[f.tor(P_[1]+(P_[2]-P_[1])*t,.02,.006,GOLD,0xa8782c,'head',layer='brd',k=0) for t in(.2,.8)]
    for s in(-1,1):f.path([c+A(s*.1,.0,-.0),c+A(s*.135,.035,-.03),c+A(s*.14,.07,-.045)],[.022,.018,.004],SKIN,T,'head',sz=.5,k=.014)
    for i in range(5):horn(f,lambda t,i=i:c+A(0,.12-.045*i,-.03-.035*i)+A(0,.07,-.05)*t*(1-.12*i),3,.018,.003,0x2c2420,'chest' if i>3 else 'head',ring=0)
    W=dict(iron=0x6a6866,dk=0x3e3c3e,wood=0x3a2618,edge=0x9a948a)
    def grip(H,b,a=-.16,e=.2,r_=.016):f.cap(H+A(0,0,a),H+A(0,0,e),r_,r_,LEATHER,0x24160e,b,layer='hilt',k=.002);[f.tor(H+A(0,0,a+.03+.03*i),r_+.002,.005,LEATHER,0x1c1410,b,R=rot(1.57,0,0),layer='hilt',k=.002) for i in range(6)];f.ell(H+A(0,0,a-.01),(.026,.026,.02),IRON,W['iron'],b,layer='hilt',k=.004)
    # the upper pair hangs on the common shoulders: a cleaver on the right, a mace on the left
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=f.D['ha'+n];f.ell(U+A(0,.02,0),(.125,.12,.12),SKIN,T,'ua'+n,k=.05);fist_(f,n,s,H,d,'ha'+n,1.75,T,Dk)
        for i in range(3):f.plate(E+(H-E)*(.25+.22*i),axis(H-E),.034,.085-.007*i,.08-.007*i,IRON,(W['dk'],W['iron'])[i%2],'fa'+n,ang=5.8,t=.01,bead=.004,layer='vam'+n,k=.003)
        f.dome(U+A(s*.03,.035,0),(.15,.1,.145),-.1,IRON,W['dk'],'ua'+n,R=axis(-f.D['ua'+n])@rot(0,0,s*.5),t=.013,layer='pau'+n,k=.004);[f.cone(U+A(s*(.06+.045*i),.12-.035*i,.0),U+A(s*(.09+.07*i),.2-.03*i,.0),.02,.002,IRON,W['iron'],'ua'+n,layer='pau'+n,k=.004) for i in range(3)]
    Hr=J['haR']+f.D['haR']*.1;grip(Hr,'haR',-.17,.24);f.box(Hr+A(0,-.05,.62),(.012,.145,.38),BLADE,W['iron'],'haR',r=.004,layer='clv',k=.002);f.box(Hr+A(0,-.2,.62),(.005,.03,.37),BLADE,W['edge'],'haR',r=.002,layer='clv',k=.006);f.cut('ell',Hr+A(0,.03,.88),(.05,.035,.035),layer='clv',k=.003);[f.cut('ell',Hr+A(0,-.235,.36+.13*i+U_(-.03,.03)),(.05,.02,.016),layer='clv',k=.003) for i in range(5)];f.box(Hr+A(0,.0,.24),(.03,.05,.02),IRON,W['dk'],'haR',r=.008,layer='hilt',k=.003)
    Hl=J['haL']+f.D['haL']*.1;grip(Hl,'haL',-.17,.55,.018);m=Hl+A(0,0,.66);f.ell(m,(.1,.1,.12),IRON,W['dk'],'haL',layer='mace',k=.01)
    for i in range(8):a=i/8*6.283;q=A(math.cos(a),math.sin(a),0);f.box(m+q*.1,(.012,.05,.1),IRON,W['iron'],'haL',R=rot(0,0,a-1.57),r=.005,taper=.3,layer='mace',k=.004);f.cone(m+q*.14,m+q*.21,.018,.001,IRON,W['edge'],'haL',layer='mace',k=.003)
    f.cone(m+A(0,0,.1),m+A(0,0,.24),.03,.001,IRON,W['edge'],'haL',layer='mace',k=.004)
    # the middle pair: two bones each. An axe on the left, a hooked sword on the right
    for n,s in(('L',-1),('R',1)):
        a,b=('e0','e1') if s<0 else('e2','e3');i0=18 if s<0 else 20;f.par[i0]=2;f.par[i0+1]=i0;S0=A(s*.27,1.27,.01);S1=S0+A(s*.25,-.2,.02);S2=S1+A(s*.06,-.2,.2);J[a]=S0;J[b]=S1;f.D[a]=(S1-S0)/np.linalg.norm(S1-S0);d=f.D[b]=(S2-S1)/np.linalg.norm(S2-S1)
        f.ell(S0,(.1,.1,.1),SKIN,T,a,k=.05);f.cap(S0,S1,.08,.062,SKIN,T,a,k=.04);f.ell(S0+(S1-S0)*.5+A(0,.03,0),(.06,.055,.065),SKIN,T,a,k=.025);f.ell(S1,(.06,.06,.06),SKIN,T,b,k=.02);f.cap(S1,S2,.062,.04,SKIN,T,b,k=.03);f.ell(S1+d*.09,(.056,.085,.058),SKIN,T,b,R=axis(d),k=.025);fist_(f,n,s,S2,d,b,1.6,T,Dk)
        for i in range(2):f.tor(S1+(S2-S1)*(.45+.25*i),.058-.006*i,.012,IRON,W['dk'],b,R=axis(d),layer='irn',k=.004)
        K=S2+d*.09
        if s<0:
            grip(K,b,-.2,.5,.016);x=K+A(0,0,.42)
            for q in(-1,1):f.box(x+A(0,q*.1,.0),(.013,.06,.075),BLADE,W['iron'],b,r=.004,taper=-.5*q,layer='axe',k=.004);f.ell(x+A(0,q*.16,.0),(.009,.05,.15),BLADE,W['edge'],b,layer='axe',k=.008)
            f.cone(x+A(0,0,.08),x+A(0,0,.2),.02,.001,IRON,W['edge'],b,layer='axe',k=.004)
        else:
            grip(K,b,-.13,.12,.015);f.path([K+A(0,0,.12),K+A(0,.03,.4),K+A(0,.02,.62),K+A(0,-.07,.76),K+A(0,-.17,.74)],[.034,.036,.034,.026,.003],BLADE,W['iron'],b,layer='hook',k=.006,sx=.28);f.box(K+A(0,0,.12),(.05,.03,.014),IRON,W['dk'],b,r=.006,layer='hilt',k=.003)
    # the lowest pair: what is left of the left one glows, the right one holds a spike. It is one bone, the one of the jaw
    L0=A(-.24,1.13,.02);f.ell(L0,(.09,.09,.09),SKIN,T,'spine',k=.05);f.cap(L0,L0+A(-.15,-.08,.03),.07,.055,SKIN,T,'spine',k=.04);e=L0+A(-.16,-.085,.032);f.ell(e,(.03,.052,.052),CHAR,0x15100e,'spine',R=rot(0,0,.5),layer='stmp',k=.008);f.ell(e+A(-.012,-.006,.0),(.026,.036,.036),GLOW,0xff5a14,'spine',R=rot(0,0,.5),layer='ember',k=0);f.tor(L0+A(-.1,-.052,.02),.066,.012,IRON,W['dk'],'spine',R=rot(0,0,-1.05),layer='irn',k=.004)
    f.par[5]=1;S0=A(.25,1.12,.02);S1=S0+A(.2,-.17,.05);S2=S1+A(-.02,-.05,.25);J['jaw']=S0;d=(S2-S1)/np.linalg.norm(S2-S1);b='jaw'
    f.ell(S0,(.09,.09,.09),SKIN,T,b,k=.05);f.cap(S0,S1,.07,.056,SKIN,T,b,k=.035);f.ell(S1,(.056,.056,.056),SKIN,T,b,k=.02);f.cap(S1,S2,.056,.038,SKIN,T,b,k=.03);f.ell(S1+d*.08,(.05,.075,.052),SKIN,T,b,R=axis(d),k=.02)
    f.ell(S2+d*.05,(.05,.07,.055),SKIN,T,b,R=axis(d),k=.02);[f.cap(S2+d*.05+A(-.05,.035-.024*i,.0),S2+d*.07+A(.045,.035-.024*i,.02),.018,.016,SKIN,T,b,k=.008) for i in range(4)];K=S2+d*.06;f.cap(K-d*.22,K+d*.5,.0165,.014,IRON,W['dk'],b,layer='hilt',k=.002);f.spike(K+d*.46,K+d*.86,.034,.002,BLADE,W['edge'],b,A(0,1,0),sz=.5,layer='hook',k=.004);f.tor(K+d*.46,.022,.009,IRON,W['dk'],b,R=axis(d),layer='irn',k=.003)
    # a kilt of straps, a belt with the hands of those he has beaten, straps across the breast
    for i in range(16):a=i/16*6.283;p=A(math.sin(a)*.205,.95,math.cos(a)*.17);f.path([p,p*A(1.12,1,1.12)+A(0,-.18,0),p*A(1.22,1,1.22)+A(0,-.36-U_(0,.1),0)],[.045,.045,.026],LEATHER,(0x2e1c14,0x22150f,0x3c261a)[i%3],'pelvis',layer='str%d'%(i%2),k=.008,sz=.32,b1='skirt',ya=.86,yb=.5);i%2 or f.ell(p*A(1.22,1,1.22)+A(0,-.26,0),(.014,.014,.01),IRON,W['iron'],'pelvis',layer='stu',k=0,b1='skirt',ya=.86,yb=.5)
    ring(f,(0,.97,0),.215,.182,.032,LEATHER,0x1a110d,'pelvis',n=22);f.ell((0,.965,.2),(.055,.055,.018),IRON,W['iron'],'pelvis',layer='buck',k=.004);skull(f,A(0,.97,.215),.62,'pelvis',layer='trophy',jaw=False)
    for s in(-1,1):f.path([A(s*.2,1.5,-.06),A(s*.16,1.47,.1),A(s*.02,1.32,.165),A(s*-.14,1.15,.15)],[.03]*4,LEATHER,0x2a1a12,'chest',layer='belt'+str(s),k=.008,sz=.35,b1='spine',ya=1.3,yb=1.15)
    for i in range(14):a=U_(0,6.28);f.spot((math.sin(a)*.24,U_(.95,1.5),math.cos(a)*.18),U_(.04,.1),(0x8a4a3a,0x241614)[i%2],.4,.4,.8)
    return f

def brother(k):
    f=Fig(83+k);T,Dk=((0x8a7466,0x4a3a34),(0x6e6a5e,0x34322c))[k]
    o=man(f,tone=T,dark=Dk,w=(1.6,1.14)[k],b=(1.9,1.3)[k],arm=(1.95,1.5)[k],leg=(1.75,1.4)[k],belly=(.13,0)[k],gaunt=(0,.8)[k],sh=(1.1,1.06)[k],hands=(1.9,1.6)[k],feet=1.45,claws=0,al=(1.06,1.2)[k],waist=(1,.86)[k],spread=.6,nohead=1,abs=k,hd=(0,(-.03,.03)[k],.04));J=f.J;hd=J['head'];r=R0(83+k);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.08,.01);I0,I1=0x3c3a3a,0x6c6864
    f.cap((0,1.44,0),hd+A(0,.02,0),(.15,.09)[k],(.13,.075)[k],SKIN,T,'neck',k=.06);f.ell(c,(.11,.12,.115) if k<1 else(.088,.12,.1),SKIN,T,'head',k=.04)
    if k<1:# he who holds: a muzzle of iron bars, eyes sewn narrow
        f.ell(c+A(0,-.08,.04),(.1,.065,.085),SKIN,T,'head',k=.04);f.cap((0,1.47,.06),c+A(0,-.1,.05),.12,.1,SKIN,T,'neck',k=.06)
        for i in range(5):a=(i-2)*.42;f.path([c+A(math.sin(a)*.1,.03,.0+math.cos(a)*.13),c+A(math.sin(a)*.125,-.05,.01+math.cos(a)*.155),c+A(math.sin(a)*.1,-.14,.0+math.cos(a)*.125)],[.0095]*3,IRON,I1,'head',layer='muz',k=.002)
        for y,q in((.03,.13),(-.05,.157),(-.13,.128)):f.path([c+A(math.sin(a)*q*.84,y,.005+math.cos(a)*q) for a in np.linspace(-1.9,1.9,15)],[.0085]*15,IRON,I0,'head',layer='muz',k=.003)
        for s in(-1,1):f.cut('ell',c+A(s*.045,.035,.11),(.026,.012,.03),k=.008);f.ell(c+A(s*.044,.034,.092),(.018,.011,.016),GLOW,0xffb050,'head',layer='eye',k=0);f.ell(c+A(s*.045,.06,.1),(.04,.016,.025),SKIN,Dk,'head',R=rot(0,0,s*-.3),k=.01)
        f.cut('ell',c+A(0,-.06,.12),(.05,.018,.04),k=.01);[f.cap(c+A((i-3)*.013,-.05,.1),c+A((i-3)*.013,-.073,.105),.006,.003,HORN,0xbfae86,'head',layer='teeth',k=0) for i in range(7)]
    else:# he who strikes: a hood of sacking, two holes, a rope round the neck
        f.ell(c+A(0,.0,-.0),(.104,.14,.122),CLOTH,0x5a4c38,'head',layer='hood',k=.02);f.cone(c+A(0,-.06,.0),c+A(0,-.19,.0),.1,.15,CLOTH,0x5a4c38,'head',layer='hood',k=.03,rd=.02);hem(f,'hood',c+A(0,-.19,0),(0,1,0),.06,11);f.path([c+A(0,.12,-.02),c+A(.01,.2,-.06),c+A(.0,.24,-.12)],[.05,.03,.008],CLOTH,0x4e4230,'head',layer='hood',k=.03)
        for s in(-1,1):f.cut('ell',c+A(s*.04,.02,.12),(.024,.016,.035),layer='hood',k=.006);f.ell(c+A(s*.04,.018,.085),(.016,.014,.014),GLOW,0xff5a20,'head',layer='eye',k=0)
        for i in range(5):f.cap(c+A((i-2)*.018,-.045,.122-.1*abs(i-2)*.05),c+A((i-2)*.018+.004,-.085,.126),.0035,.0035,LEATHER,0x1a120c,'head',layer='stch',k=.001)
        ring(f,c+A(0,-.155,0),.118,.13,.013,LEATHER,0x8a6f48,'neck',n=18,layer='rp')
    # one collar, one chain: the ring on it is as thick as an arm
    y=(1.5,1.47)[k];f.tor((0,y,.01),(.185,.15)[k],.032,IRON,I0,'chest',R=rot(.14,0,0),layer='coll',k=.004,sy=1);z=(.205,.17)[k];f.tor((0,y-.075,z),.055,.017,IRON,I1,'chest',R=rot(1.57,0,0),layer='coll',k=.004);[f.ell((math.sin(a)*(.215,.18)[k],y,.01+math.cos(a)*(.215,.18)[k]),(.014,.014,.014),IRON,I1,'chest',layer='coll',k=0) for a in np.linspace(-2.6,2.6,9)]
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];D=f.D['ua'+n]
        for i in range(3):f.tor(E+(H-E)*(.4+.2*i),(.085,.064)[k]-.006*i,.012,IRON,(I0,I1)[i%2],'fa'+n,R=axis(H-E),layer='irn',k=.004)
        f.ell(U+A(0,.02,0),((.13,.12,.13),(.1,.095,.1))[k],SKIN,T,'ua'+n,k=.05)
        # scars of the whip in rows
        for i in range(4):f.path([A(s*.05,1.4-.06*i,-.13*(1.5,1.1)[k]),A(s*.14,1.36-.065*i,-.12*(1.5,1.1)[k]),A(s*.2,1.3-.06*i,-.07)],[.006,.008,.004],FLESH,0x7a2a20,'chest' if i<3 else 'spine',k=.008)
    if k<1:
        # a great hook on a pole-thick arm, a second one on the belt; an apron stiff with old blood
        H=J['haR']+f.D['haR']*.11;f.cap(H+A(0,0,-.1),H+A(0,0,.22),.022,.02,IRON,I0,'haR',layer='hk',k=.004);f.path([H+A(0,0,.2),H+A(0,.02,.42),H+A(0,-.03,.6),H+A(0,-.17,.64),H+A(0,-.27,.54),H+A(0,-.25,.42)],[.028,.034,.036,.032,.022,.002],IRON,I1,'haR',layer='hk',k=.01)
        H=J['haL'];[f.tor(H+f.D['haL']*(.08+.0*i)+A(0,-.05*i,.03*(i%2)),.03,.0105,IRON,I1,'haL',R=rot(0,1.57*(i%2),0),layer='chn',k=0,sy=1.3) for i in range(6)]
        f.box((0,.84,.25),(.2,.27,.012),LEATHER,0x3a2018,'pelvis',r=.008,bend=1.5,layer='apron',b1='skirt',ya=.92,yb=.55);hem(f,'apron',(0,.6,0),(.1,1,0),.09,8)
        for i in range(7):f.spot((U_(-.15,.15),U_(.65,1.05),.26),U_(.04,.09),0x1a0605,.6,.35,.8)
    else:
        # the cleaver is as long as his leg
        H=J['haR']+f.D['haR']*.1;f.cap(H+A(0,0,-.34),H+A(0,0,.3),.018,.018,LEATHER,0x2a1a10,'haR',layer='hilt',k=.002);f.ell(H+A(0,0,-.35),(.03,.03,.025),IRON,I1,'haR',layer='hilt',k=.004);f.box(H+A(0,-.07,.68),(.013,.17,.4),BLADE,0x6a6866,'haR',r=.004,layer='clv',k=.002);f.box(H+A(0,-.25,.68),(.005,.025,.39),BLADE,0x9a948a,'haR',r=.002,layer='clv',k=.006);f.cut('ell',H+A(0,.03,.98),(.05,.045,.045),layer='clv',k=.003);[f.cut('ell',H+A(0,-.285,.4+.13*i+U_(-.03,.03)),(.05,.022,.016),layer='clv',k=.003) for i in range(5)]
        for i in range(3):f.path([H+A(.018,-.0-.06*i,.45+.1*i),H+A(.018,-.12-.04*i,.56+.1*i)],[.01,.006],FLESH,0x3a0c08,'haR',layer='clv',k=.004)
    for i in range(12):a=i/12*6.283;w=(.235,.18)[k];p=A(math.sin(a)*w,.95,math.cos(a)*w*.84);f.path([p,p*A(1.12,1,1.12)+A(0,-.2,0),p*A(1.2,1,1.2)+A(0,-.4-U_(0,.1),0)],[.062,.06,.026],CLOTH if i%3 else LEATHER,(0x30261e,0x3c3024,0x241a14)[i%3],'pelvis',layer='rag%d'%(i%2),k=.012,sz=.35,b1='skirt',ya=.86,yb=.5)
    n=26;w=(.25,.19)[k]
    for i in range(n):a=i/n*6.283;f.tor((math.sin(a)*w,.97+.01*math.sin(a*4),math.cos(a)*w*.86),.027,.009,IRON,I1,'pelvis',R=rot(1.57*(i%2),a,.5),layer='chain',k=0,sx=1.25)
    for i in range(14):a=U_(0,6.28);f.spot((math.sin(a)*.24,U_(.9,1.5),math.cos(a)*.2),U_(.04,.1),(0x8a4a3a,0x2a201c)[i%2],.35,.4,.8)
    return f
def brota():
    "the elder of the brothers on the chain: he holds"
    return brother(0)
def brotb():
    "the younger: he strikes"
    return brother(1)

def terz():
    "a tormentor: nothing but sinew, his skin hangs on hooks, a whip has grown out of the right hand"
    f=Fig(89);T,Dk=0x84473a,0x431a16
    o=man(f,tone=T,dark=Dk,w=.84,b=.85,arm=.85,leg=.86,gaunt=1.35,head=1,sh=1.02,hands=1.4,feet=1.15,claws=.07,al=1.22,waist=.82,spread=.56,nohead=1);J=f.J;hd=J['head']=A(0,1.6,.05);J['jaw']=A(0,1.6,.08);r=R0(89);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.08,.02);I=0x6a6460
    f.cap((0,1.47,-.01),hd,.05,.046,SKIN,T,'neck',k=.04);f.ell(c,(.07,.1,.092),SKIN,T,'head',k=.03);f.path([c+A(0,-.05,.04),c+A(0,-.11,.055)],[.055,.036],SKIN,T,'jaw',k=.02)
    for s in(-1,1):
        f.cut('ell',c+A(s*.032,.012,.09),(.02,.012,.035),k=.008);f.ell(c+A(s*.031,.011,.068),(.014,.01,.012),GLOW,0xffc840,'head',layer='eye',k=0);f.path([c+A(s*.055,-.045,.06),c+A(s*.075,-.03,.02),c+A(s*.1,-.02,-.05)],[.006,.0055,.005],IRON,I,'head',layer='hk',k=.002);horn(f,lambda t,s=s:c+A(s*(.045+.07*math.sin(t*2)),.075+.16*t,-.01-.1*t),5,.02,.003,0x2a1a16,'head',ring=.004)
    f.cut('ell',c+A(0,-.06,.09),(.044,.018,.05),k=.008)
    for i in range(8):x=(i-3.5)*.011;f.cap(c+A(x,-.045,.078-abs(x)*.5),c+A(x,-.07,.082-abs(x)*.5),.0045,.001,HORN,0xd8cc9c,'head',layer='teeth',k=0);f.cap(c+A(x,-.085,.07-abs(x)*.5),c+A(x,-.062,.076-abs(x)*.5),.0042,.001,HORN,0xd8cc9c,'jaw',layer='teeth',k=0)
    # the skin of the back is drawn away by hooks like wings
    for n,s in(('L',-1),('R',1)):
        for i in range(4):
            a=A(s*(.05+.03*i),1.42-.07*i,-.1);b=a+A(s*(.14+.02*i),.06-.02*i,-.1);f.path([a,(a+b)/2+A(0,-.03,0),b],[.04,.028,.006],FLESH,0xa85040,'chest' if i<3 else 'spine',layer='flap',k=.03,sz=.25);f.path([b+A(0,.02,0),b+A(s*.02,.0,-.01),b+A(s*.01,-.03,-.01),b+A(-s*.012,-.02,0)],[.006,.007,.006,.001],IRON,I,'chest' if i<3 else 'spine',layer='hk',k=.002);f.path([b+A(0,.02,0),A(s*.08,1.5,-.16)],[.004,.004],IRON,I,'chest',layer='hk',k=.001)
        E,H=J['fa'+n],J['ha'+n]
        for i in range(5):f.tor(E+(H-E)*(.25+.15*i),.036-.003*i,.006,LEATHER,0x1e1410,'fa'+n,R=axis(H-E)@rot(.2,0,.15),layer='wr',k=.002)
        for i in range(4):p=J['ua'+n]+(E-J['ua'+n])*(.15+.2*i)+A(0,.03,0);f.cap(p,p+A(s*.02,.05,-.02),.006,.001,IRON,I,'ua'+n,layer='hk',k=.002)
    # a girdle of hooks and keys, a collar with a broken ring: once he was on the other end of the chain
    f.tor((0,1.49,.0),.075,.016,IRON,0x3c3836,'chest',R=rot(.15,0,0),layer='coll',k=.003);f.tor((0,1.44,.075),.026,.008,IRON,I,'chest',R=rot(1.57,0,0),layer='coll',k=.002)
    skirt(f,.48,.98,.2,.12,LEATHER,0x1e1210,'loin',sz=.8);hem(f,'loin',(0,.6,0),(.2,1,0),.16,9);[f.cut('box',(s*.2,.62,0),(.07,.3,.5),layer='loin',R=rot(0,0,s*.16),k=.004) for s in(-1,1)]
    ring(f,(0,.985,.0),.13,.112,.016,LEATHER,0x120c0a,'pelvis',n=18)
    for i in range(11):a=(i-5)*.36;p=A(math.sin(a)*.14,.96,math.cos(a)*.12);f.path([p,p+A(0,-.07,.005),p+A(.0,-.1,.02),p+A(0,-.085,.036),p+A(0,-.065,.034)],[.006,.006,.007,.005,.001],IRON,I,'pelvis',layer='hk',k=.002)
    for i in range(10):a=U_(0,6.28);f.spot((math.sin(a)*.14,U_(.95,1.5),math.cos(a)*.11),U_(.03,.07),(0xa85844,0x2e1210)[i%2],.45,.35,.8)
    return f

def zlorada():
    "the mistress of the fifth circle: nine chains begin in her girdle, and all of them are somebody's"
    f=Fig(97);T,Dk=0x9c5248,0x4a1c1a
    o=man(f,tone=T,dark=Dk,w=1.0,b=.86,arm=.95,leg=1.0,gaunt=.25,head=1,sh=.96,hands=1.35,feet=0,claws=.09,al=1.16,waist=.74,spread=.6,nohead=1,abs=0);J=f.J;hd=J['head']=A(0,1.66,.02);J['jaw']=A(0,1.65,.05);J['neck']=A(0,1.5,-.01);r=R0(97);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.08,.015);I0,I1=0x34302f,0x6e6660
    # a tall body in a bodice of iron thorns
    f.cap((0,1.44,-.01),hd+A(0,.0,-.01),.048,.046,SKIN,T,'neck',k=.03)
    for s in(-1,1):f.ell((s*.075,1.335,.085),(.075,.07,.065),SKIN,T,'chest',k=.03)
    f.ell(c,(.078,.108,.092),SKIN,T,'head',k=.03);f.path([c+A(0,-.045,.04),c+A(0,-.115,.06)],[.056,.026],SKIN,T,'jaw',k=.02);f.path([c+A(0,.03,.09),c+A(0,-.02,.112),c+A(0,-.034,.108)],[.009,.011,.013],SKIN,T,'head',k=.01)
    for s in(-1,1):f.cut('ell',c+A(s*.033,.012,.095),(.021,.011,.032),R=rot(0,0,s*.3),k=.007);f.ell(c+A(s*.032,.011,.076),(.015,.01,.012),GLOW,0xffd050,'head',layer='eye',k=0);f.cap(c+A(s*.01,.03,.098),c+A(s*.064,.052,.07),.008,.006,SKIN,Dk,'head',k=.008);f.ell(c+A(s*.05,-.03,.065),(.022,.016,.02),SKIN,T,'head',k=.014)
    # the smile was cut wider than it had been
    f.path([c+A(math.sin(a)*.062,-.062+.022*abs(math.sin(a)),.03+math.cos(a)*.07) for a in np.linspace(-1.35,1.35,11)],[.006]*11,FLESH,0x3a0806,'head',k=.004);[f.cap(c+A(math.sin(a)*.06,-.052+.02*abs(math.sin(a)),.03+math.cos(a)*.068),c+A(math.sin(a)*.06,-.07+.02*abs(math.sin(a)),.03+math.cos(a)*.069),.0042,.001,HORN,0xe0d4b0,'head',layer='teeth',k=0) for a in np.linspace(-1.15,1.15,14)]
    # a crown of thorns as long as daggers, hair drawn back into plaits with hooks
    for i in range(17):a=(i-8)*.3;q=A(math.sin(a),0,math.cos(a));p=c+A(0,.07,-.01)+q*A(.072,0,.085);f.path([p,p+q*.045+A(0,.07+.03*math.cos(a),0),p+q*.07+A(0,.18+.1*math.cos(a)-.04*(i%2),-.03)],[.014,.011,.001],IRON,(I0,I1)[i%2],'head',layer='crown',k=.004)
    ring(f,c+A(0,.065,-.008),.08,.094,.012,IRON,I0,'head',n=18,layer='crown',tilt=-.1)
    for j in range(9):
        a=(j-4)*.34+math.pi;q=A(math.sin(a),0,math.cos(a));p=c+A(0,.06,-.02)+q*A(.07,0,.075);P_=[p,p+q*.05+A(0,-.1,0),p+q*.07+A(0,-.32,-.02),p+q*.06+A(0,-.56-.03*(j%3),-.03)];f.path(P_,[.026,.024,.018,.008],HAIR,(0x14090a,0x240e0e)[j%2],'head',layer='plt%d'%(j%2),k=.006,b1='chest',ya=1.62,yb=1.45);e=P_[-1];f.path([e,e+A(0,-.05,0),e+A(0,-.075,-.02),e+A(0,-.06,-.045)],[.006,.007,.005,.001],IRON,I1,'chest',layer='plh',k=.002)
    # the bodice: lames that end in thorns, a high collar of spikes
    for i in range(5):y=1.02+.062*i;w=(.12,.108,.112,.125,.14)[i];f.plate((0,y,.0),rot(),.036,w*1.0,w*1.05,IRON,(I0,0x453c3a)[i%2],'spine' if i<3 else 'chest',ang=6.3,t=.009,sz=.84,bead=.005,layer='bod%d'%(i%2),k=.003,b1='chest' if i==2 else None,ya=1.12,yb=1.22);[f.cone(A(math.sin(a)*(w+.008),y+.02,math.cos(a)*(w+.008)*.84),A(math.sin(a)*(w+.05),y+.05,math.cos(a)*(w+.05)*.84),.008,.0006,IRON,I1,'spine' if i<3 else 'chest',layer='thn%d'%(i%2),k=.002) for a in np.linspace(.3,6.0,9)+.2*(i%2)]
    for i in range(13):a=(i-6)*.33+math.pi;q=A(math.sin(a),0,math.cos(a));p=A(0,1.47,-.02)+q*A(.13,0,.09);f.cone(p,p+q*.12+A(0,.2+.04*(i%2),0),.02,.001,IRON,(I0,I1)[i%2],'chest',layer='ruff',k=.004)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n]
        for i in range(3):f.dome(U+A(s*(.02+.03*i),.04-.03*i,0),(.085-.008*i,.06,.085-.008*i),-.1,IRON,(I0,0x453c3a)[i%2],'ua'+n,R=rot(0,0,s*-.5),t=.008,layer='pau%d'%i+n,k=.003);f.cone(U+A(s*(.05+.035*i),.085-.03*i,0),U+A(s*(.1+.07*i),.2-.05*i,-.02),.016,.001,IRON,I1,'ua'+n,layer='pau%d'%i+n,k=.003)
        for i in range(6):f.tor(E+(H-E)*(.1+.16*i),.047-.0035*i,.008,IRON,(I0,I1)[i%2],'fa'+n,R=axis(H-E)@rot(.15,0,.1),layer='brc',k=.003)
    # a girdle with nine rings; the gown under it is all strips and hooks
    ring(f,(0,.985,0),.155,.135,.026,IRON,I0,'pelvis',n=24,layer='gird')
    for i in range(9):a=i/9*6.283+.2;q=A(math.sin(a),0,math.cos(a));p=A(0,.975,0)+q*A(.18,0,.158);f.tor(p,.033,.0115,IRON,I1,'pelvis',R=rot(0,a+1.57,0)@rot(1.57,0,0),layer='ring9',k=.002)
    skirt(f,.02,.98,.34,.15,CLOTH,0x2c0e0e,'gown',sz=.86,t=.008);hem(f,'gown',(0,.1,0),(0,1,0),.12,13);[f.cut('box',(math.sin(a)*.3,.3,math.cos(a)*.26),(.025,.36,.05),layer='gown',R=rot(0,a,0)@rot(.2,0,0),k=.004) for a in(.5,-.5,2.4,-2.4)]
    for i in range(26):a=i/26*6.283;L=U_(.5,.92);q=A(math.sin(a),0,math.cos(a));p=A(0,.97,0)+q*A(.155,0,.135);e=A(0,.97-L,0)+q*A(.16+.2*L,0,.135+.17*L);f.path([p,(p+e)/2+q*.012,e],[.03,.032,.016],LEATHER if i%2 else CLOTH,(0x3c1212,0x1c0a0a,0x521a18)[i%3],'pelvis',layer='stp%d'%(i%3),k=.006,sz=.3,b1='skirt',ya=.86,yb=.15);f.path([e,e+A(0,-.03,0)+q*.01,e+A(0,-.04,0)+q*.035,e+A(0,-.02,0)+q*.045],[.006,.008,.006,.001],IRON,I1,'pelvis',layer='stp%d'%(i%3),k=.002,b1='skirt',ya=.86,yb=.15)
    for i in range(10):a=U_(-1.5,1.5);f.spot((math.sin(a)*.12,U_(1.25,1.5),math.cos(a)*.1),U_(.03,.07),(0xc87a68,0x5a2420)[i%2],.35,.4,.8)
    return f

def ice(f,p,d,L,r_,b,i=0,layer='ice'):
    d=np.asarray(d,float);d=d/np.linalg.norm(d);f.spike(p-d*.02,p+d*L,r_,r_*.12,STEEL,(0x9fd4ee,0xc8ecfa,0x7ab8dc)[i%3],b,A(.3,.2,1) if abs(d[2])<.9 else A(1,0,0),sz=.8,layer=layer,k=.006)
def yester():
    "one of yesterday: a warrior who froze in the middle of his only blow"
    f=Fig(101);T,Dk=0x5e7c90,0x2c4254
    o=man(f,tone=T,dark=Dk,w=1.06,b=1.1,arm=1.1,leg=1.1,gaunt=.7,sh=1.04,hands=1.25,feet=1.1,claws=0,al=1.06,spread=.55,nohead=1);J=f.J;hd=J['head'];r=R0(101);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.08,.01)
    f.cap((0,1.45,0),hd,.058,.054,SKIN,T,'neck',k=.04);f.ell(c,(.078,.108,.095),SKIN,T,'head',k=.03);f.ell(c+A(0,-.08,.03),(.055,.045,.055),SKIN,T,'jaw',k=.025);f.path([c+A(0,.02,.09),c+A(0,-.02,.112)],[.01,.014],SKIN,T,'head',k=.01)
    for s in(-1,1):f.cut('ell',c+A(s*.033,.012,.095),(.021,.016,.032),k=.008);f.ell(c+A(s*.032,.01,.074),(.014,.012,.012),GLOW,0x9ae4ff,'head',layer='eye',k=0)
    f.cut('ell',c+A(0,-.07,.09),(.03,.024,.04),k=.01)
    # an old helmet, mail, a wolfskin: all of it under ice
    f.dome(c+A(0,.03,-.005),(.1,.1,.115),-.05,IRON,0x4a5660,'head',t=.01,layer='hlm',k=.004);ring(f,c+A(0,.03,-.005),.1,.115,.011,IRON,0x6a7882,'head',n=18,layer='hlm');f.box(c+A(0,-.005,.118),(.01,.045,.008),IRON,0x6a7882,'head',r=.003,layer='hlm',k=.004)
    wear(f,['chest','spine','pelvis','uaL','uaR'],.014,MAIL,0x6a7a86,'mail',k=.05);skirt(f,.58,1.0,.22,.15,MAIL,0x64747f,'mskt',sz=.82);hem(f,'mskt',(0,.64,0),(.1,1,0),.08,10);ring(f,(0,.98,0),.165,.142,.02,LEATHER,0x2a2420,'pelvis',n=20)
    for i in range(40):a=U_(-2.2,2.2)+math.pi;p=A(math.sin(a)*.2,1.47+U_(-.03,.04),-.02+math.cos(a)*.13);f.path([p,p+A(math.sin(a)*.03,-.07,math.cos(a)*.04),p+A(math.sin(a)*.03,-U_(.12,.24),math.cos(a)*.05)],[.026,.02,.002],HAIR,(0x8a98a4,0x5a6872,0xaebcc6)[i%3],'chest',layer='fur%d'%(i%3),k=.008,sz=.6)
    H=J['haR']+f.D['haR']*.08;f.cap(H+A(0,0,-.1),H+A(0,0,.1),.014,.013,LEATHER,0x2a2420,'haR',layer='hilt',k=.002);f.box(H+A(0,0,.11),(.012,.07,.012),IRON,0x6a7882,'haR',r=.005,layer='hilt',k=.003);f.spike(H+A(0,0,.11),H+A(0,0,.86),.033,.012,BLADE,0xa4bccb,'haR',A(1,0,0),sz=.3,layer='swd',k=.002);f.ell(H+A(0,0,-.115),(.02,.02,.016),IRON,0x6a7882,'haR',layer='hilt',k=.002)
    for i in range(9):ice(f,H+A(0,-.01,.2+.07*i),A(U_(-.3,.3),-1,U_(-.1,.1)),U_(.05,.14),.011,'haR',i,'icw')
    # the ice: crystals that grew out of the shoulders and the back, sheets on the breast, icicles under the arms
    for i in range(46):
        a=U_(0,6.283);y=U_(1.0,1.5);b='chest' if y>1.24 else 'spine' if y>1.05 else 'pelvis';w=.17 if y>1.2 else .145;q=A(math.sin(a),0,math.cos(a));p=A(q[0]*w*1.08,y,q[2]*w*.78);bk=q[2]<.1;ice(f,p,q+A(0,U_(-.2,.9) if bk else U_(-.9,.1),0),U_(.08,.3) if bk else U_(.03,.09),U_(.014,.032) if bk else U_(.012,.02),b,i,'ic%d'%(i%3))
    for n,s in(('L',-1),('R',1)):
        U,E,Hh=J['ua'+n],J['fa'+n],J['ha'+n]
        for i in range(8):ice(f,U+A(s*U_(-.02,.05),U_(.02,.07),U_(-.05,.05)),A(s*U_(.2,1),U_(.6,1.2),U_(-.6,.4)),U_(.08,.24),U_(.014,.028),'ua'+n,i,'ica'+n)
        for i in range(7):t=i/6;ice(f,E+(Hh-E)*t-A(0,.02,0),A(U_(-.2,.2),-1,U_(-.2,.2)),U_(.05,.15),.012,'fa'+n,i,'ica'+n)
        an=J['ft'+n];[ice(f,an+A(math.sin(a)*.05,-.06,.02+math.cos(a)*.07),A(math.sin(a),U_(.5,1.2),math.cos(a)),U_(.05,.14),.018,'ft'+n,j,'icf'+n) for j,a in enumerate(np.linspace(0,5.4,7))]
    for i in range(18):a=U_(0,6.28);f.spot((math.sin(a)*.17,U_(.9,1.6),math.cos(a)*.13),U_(.04,.1),0xd4eef8,.6,.25,.9)
    return f

def clockeater():
    "he eats hours: a giant frozen to the waist. The mouth is in his belly, round like a dial, and his arms are two hands of a clock, a long one and a short one"
    f=Fig(103);T,Dk=0x4c6478,0x22323f
    o=man(f,tone=T,dark=Dk,w=1.75,b=2.1,arm=2.0,leg=1.6,belly=.1,gaunt=.6,sh=1.16,hands=0,feet=0,al=1.15,spread=.7,nohead=1,abs=0,hd=(0,-.04,.12));J=f.J;hd=J['head'];r=R0(103);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.06,.03);G0,G1=0x8a6a34,0xb89048
    for s in(-1,1):f.ell((s*.18,1.36,.08),(.17,.11,.12),SKIN,T,'chest',R=rot(.1,s*.3,s*-.14),k=.04);f.ell((s*.24,1.2,-.02),(.11,.2,.15),SKIN,T,'chest',k=.06)
    f.ell((0,1.5,-.06),(.3,.15,.2),SKIN,T,'chest',k=.08);f.cap((0,1.5,.0),hd+A(0,.02,-.02),.15,.12,SKIN,T,'neck',k=.07)
    # a small old head without a mouth: only brows, a white beard of icicles and sunken lights
    f.ell(c,(.1,.12,.11),SKIN,T,'head',k=.04);f.path([c+A(-.09,.04,.09),c+A(-.04,.03,.125),c+A(0,.015,.13),c+A(.04,.03,.125),c+A(.09,.04,.09)],[.018,.026,.02,.026,.018],SKIN,T,'head',k=.014);f.path([c+A(0,.01,.115),c+A(0,-.06,.15)],[.014,.022],SKIN,T,'head',k=.012)
    for s in(-1,1):f.cut('ell',c+A(s*.042,-.006,.12),(.026,.016,.035),k=.01);f.ell(c+A(s*.04,-.008,.095),(.016,.013,.014),GLOW,0xaaf0ff,'head',layer='eye',k=0);f.path([c+A(s*.015,.045,.125),c+A(s*.06,.06,.11),c+A(s*.11,.035,.07)],[.012,.016,.003],HAIR,0xd8e8f0,'head',layer='brow',k=.006)
    for i in range(30):a=(i/29-.5)*2.9;p=c+A(math.sin(a)*.085,-.075+.03*abs(a),.02+math.cos(a)*.085);L=.34*math.cos(a*.6)+U_(-.04,.05);ice(f,p,A(math.sin(a)*.25,-1,.22*math.cos(a)),L,.021,'head',i,'bd%d'%(i%3))
    # the dial: a ring of old gold let into the flesh, twelve marks, and inside it the teeth go round and round
    m=A(0,1.06,.2);f.ell((0,1.06,.05),(.34,.3,.24),SKIN,T,'spine',k=.07);f.cut('ell',m+A(0,0,.06),(.185,.185,.17),k=.03)
    f.ell(m+A(0,0,-.085),(.175,.175,.03),GLOW,0x4cc4f4,'spine',layer='gut',k=0)
    f.tor(m+A(0,0,.055),.215,.03,GOLD,G0,'spine',R=rot(1.57,0,0),layer='dial',k=.008);f.tor(m+A(0,0,.07),.25,.012,GOLD,G1,'spine',R=rot(1.57,0,0),layer='dial',k=.004)
    for i in range(12):a=i/12*6.283;q=A(math.sin(a),math.cos(a),0);f.box(m+q*.215+A(0,0,.085),(.009 if i%3 else .016,.024,.008),GOLD,0xe8c878,'spine',R=rot(0,0,-a),r=.003,layer='mark',k=.002)
    for j,(R_,n,z) in enumerate(((.18,18,.045),(.15,14,-.01),(.115,11,-.05))):
        for i in range(n):a=(i+.5*j)/n*6.283;q=A(math.sin(a),math.cos(a),0);f.cone(m+q*R_+A(0,0,z),m+q*(R_-.07)+A(0,0,z+.035),.014,.001,BONE,(0xd8d4c0,0xb8b4a0)[i%2],'spine',layer='tth%d'%j,k=.002)
    # the arms are the hands of the clock: the left one short and broad, the right one long and sharp. Both are ice from the elbow
    for n,s,L,w in(('L',-1,.62,.085),('R',1,1.05,.052)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];d=(H-E)/np.linalg.norm(H-E);f.ell(U+A(0,.03,0),(.16,.15,.15),SKIN,T,'ua'+n,k=.06);f.ell(H+d*.02,(.075,.085,.075),SKIN,Dk,'ha'+n,R=axis(d),k=.03)
        f.tor(H-d*.03,.085,.02,GOLD,G0,'fa'+n,R=axis(d),layer='wrst',k=.004);f.tor(E+d*.06,.11,.018,GOLD,G1,'fa'+n,R=axis(d),layer='wrst',k=.004)
        f.spike(H,H+d*L,w,w*.9,STEEL,0xa8dcf2,'ha'+n,A(0,0,1),sz=.35,layer='hand'+n,k=.01);f.spike(H+d*L,H+d*(L+.28),w*2.1,.003,STEEL,0xc8f0fc,'ha'+n,A(0,0,1),sz=.22,layer='hand'+n,k=.008)
        for i in range(12):ice(f,H+d*U_(0,L),A(U_(-1,1),U_(-1,1),U_(-1,1)),U_(.06,.16),.016,'ha'+n,i,'ich'+n)
        for i in range(12):ice(f,U+A(s*U_(-.05,.1),U_(.05,.14),U_(-.1,.08)),A(s*U_(.1,1),U_(.7,1.4),U_(-.7,.3)),U_(.14,.42),U_(.022,.042),'ua'+n,i,'icu'+n)
    for i in range(26):a=U_(-1.9,1.9)+math.pi;y=U_(1.05,1.55);q=A(math.sin(a),0,math.cos(a));ice(f,A(q[0]*.27,y,-.02+q[2]*.2),q+A(0,U_(.2,1.3),0),U_(.16,.5),U_(.024,.05),'chest' if y>1.25 else 'spine',i,'icb%d'%(i%3))
    # from the hips down he is the ice of the lake itself
    f.cap((0,.84,0),(0,.66,0),.27,.3,SKIN,T,'pelvis',k=.06);f.cap((0,.6,0),(0,.0,0),.33,.62,STEEL,0x5f9cbc,'pelvis',layer='base',k=.05)
    for i in range(64):a=i*2.39996;t=i/64;R_=.3+.48*t;y=.72-.62*t;q=A(math.sin(a),0,math.cos(a));ice(f,q*A(R_*.9,0,R_*.85)+A(0,y-.1,0),q*.8+A(0,U_(.5,1.6),0),U_(.14,.36),U_(.03,.065),'pelvis',i,'icp%d'%(i%4))
    for i in range(20):a=U_(0,6.28);f.spot((math.sin(a)*.28,U_(1.0,1.6),math.cos(a)*.2),U_(.05,.12),(0xbfe0ee,0x2a3c4a)[i%2],.4,.3,.9)
    return f

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'depths.py'),encoding='utf8').read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'maw.py'),encoding='utf8').read())
nenaeda,counter,twoface,terz,brota,grebun=[(lambda g=g,h=h:g(h)) for g,h in((hungry,nenaeda),(reckoner,counter),(twice,twoface),(flayed,terz),(gutted,brota),(glutton,grebun))]
ALL=dict(maw=maw,imp=imp,stitched=stitched,bodiless=bodiless,shellback=shellback,carrier=carrier,cauldron=cauldron,spark=spark,tailor=tailor,mute=mute,rogach=rogach,gornilo=gornilo,counter=counter,grebun=grebun,nenaeda=nenaeda,twoface=twoface,smolyan=smolyan,weeper=weeper,owl=owl,sixarm=sixarm,brota=brota,brotb=brotb,terz=terz,zlorada=zlorada,yester=yester,clockeater=clockeater)
SEE=dict(maw=(1.1,.98),imp=(1.05,.95),stitched=(1.1,.95),bodiless=(1.2,1.02),shellback=(1.15,1),carrier=(1.15,1),cauldron=(1.1,.95),spark=(1.1,.95),tailor=(1.15,1),mute=(1.15,1),rogach=(1.4,1.12),gornilo=(1.3,1.12),counter=(1.12,.95),grebun=(1.12,.95),nenaeda=(1.2,.85),twoface=(1.15,1),smolyan=(1.0,.9),weeper=(1.15,1),owl=(.62,.95),sixarm=(1.15,1),brota=(1.15,1),brotb=(1.15,1),terz=(1.05,.95),zlorada=(1.15,1),yester=(1.05,.95),clockeater=(1.5,1.0))
BIG=('maw','bodiless','shellback','carrier','cauldron','tailor','mute','rogach','gornilo','nenaeda','twoface','weeper','sixarm','zlorada','clockeater','brota','brotb')
if __name__=='__main__':
    from PIL import Image
    if sys.argv[1]=='see':
        im=[]
        for n in sys.argv[3:]:
            f=ALL[n]();h,c=SEE.get(n,(1.15,1));w=int(sys.argv[2])
            for y in(.45,3.5):im.append(f.view(w,int(w*(1.2 if n in('rogach',) else 1.45)),y,.06,(0,c,0),h))
        H=max(i.shape[0] for i in im);im=[np.concatenate([i,np.zeros((H-i.shape[0],i.shape[1],3),np.uint8)]) for i in im];Image.fromarray(np.concatenate(im,1)).save(os.environ.get('OUT','/tmp/see.png'))
    if sys.argv[1]=='make':
        import io,base64,subprocess,make as M
        here=os.path.dirname(os.path.abspath(__file__));M.ALL.update(ALL);M.TRI.update(maw=21000,imp=8800,stitched=9600,bodiless=14000,shellback=18000,carrier=19000,cauldron=18000,spark=6000,tailor=17000,mute=21000,rogach=21000,gornilo=21000,counter=9000,grebun=9600,nenaeda=21000,twoface=21000,weeper=19000,smolyan=8600,owl=15000,sixarm=22000,brota=17000,brotb=17000,terz=9000,zlorada=20000,yester=9600,clockeater=21000);os.chdir(here)
        for n in sys.argv[2:]:
            big=n in BIG;M.make(n,2048 if big else 1024);os.chdir(here+'/..');z=dict(np.load('foes/raw/'+n+'.npz'));tm='/tmp/dm_'+n
            v=z['v'].astype('f4');open(tm,'wb').write(np.array([len(v),z['t'].size],'u4').tobytes()+v.tobytes()+z['t'].astype('u4').tobytes());subprocess.check_output(['node','lod.mjs',tm]);l=np.fromfile(tm+'.lod','u4');c=l[:3];idx=l[3:]
            u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');v=v[order];lo=v.min(0);hi=v.max(0);p=np.round((v-lo)/(hi-lo)*65535).astype('<u2');uv=np.round(np.clip(z['uv'][order],0,1)*65535).astype('<u2');ox=np.round(np.clip(z['ox'][order],-1,1)*127).astype('i1')
            il=np.zeros((len(v),20),'u1');il[:,:6]=p.view('u1').reshape(-1,6);il[:,6:10]=uv.view('u1').reshape(-1,4);il[:,10:12]=ox.view('u1');il[:,12:16]=z['b'][order].astype('u1');il[:,16:]=z['w'][order].astype('u1');open(tm+'e','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tm+'e']);raw=open(tm+'e.enc','rb').read()
            def webp(k,q,size=None):
                im=Image.open(f'foes/raw/{n}_{k}.png');im=im.resize(size,Image.LANCZOS) if size else im;t=io.BytesIO();im.save(t,'WEBP',quality=q,method=6);return t.getvalue()
            A_,N,R=(webp('a',60),webp('n',42,(3072,1536)),webp('r',38,(1728,576))) if big else (webp('a',64),webp('n',44,(1536,768)),webp('r',40,(1152,384)));e=lambda x:base64.b64encode(x).decode();q='data:image/webp;base64,'
            o=dict(n=len(v),lod=c.tolist(),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],J=np.round(z['J'],4).tolist(),D=np.round(z['D'],4).tolist(),par=z['par'].tolist(),g=e(raw),a=q+e(A_),m=q+e(N),r=q+e(R));json.dump(o,open(f'../models/{n}.json','w'),separators=(',',':'));print(n,len(v),[x//3 for x in c.tolist()],os.path.getsize(f'../models/{n}.json')//1024,'KB');os.chdir(here)
