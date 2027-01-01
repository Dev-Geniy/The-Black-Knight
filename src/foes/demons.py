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

ALL=dict(rogach=rogach,gornilo=gornilo,counter=counter,grebun=grebun,nenaeda=nenaeda)
SEE=dict(rogach=(1.4,1.12),gornilo=(1.3,1.12),counter=(1.12,.95),grebun=(1.12,.95),nenaeda=(1.2,.85))
BIG=('rogach','gornilo','nenaeda')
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
        here=os.path.dirname(os.path.abspath(__file__));M.ALL.update(ALL);M.TRI.update(rogach=21000,gornilo=21000,counter=9000,grebun=9600,nenaeda=21000);os.chdir(here)
        for n in sys.argv[2:]:
            big=n in BIG;M.make(n,2048 if big else 1024);os.chdir(here+'/..');z=dict(np.load('foes/raw/'+n+'.npz'));tm='/tmp/dm_'+n
            v=z['v'].astype('f4');open(tm,'wb').write(np.array([len(v),z['t'].size],'u4').tobytes()+v.tobytes()+z['t'].astype('u4').tobytes());subprocess.check_output(['node','lod.mjs',tm]);l=np.fromfile(tm+'.lod','u4');c=l[:3];idx=l[3:]
            u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');v=v[order];lo=v.min(0);hi=v.max(0);p=np.round((v-lo)/(hi-lo)*65535).astype('<u2');uv=np.round(np.clip(z['uv'][order],0,1)*65535).astype('<u2');ox=np.round(np.clip(z['ox'][order],-1,1)*127).astype('i1')
            il=np.zeros((len(v),20),'u1');il[:,:6]=p.view('u1').reshape(-1,6);il[:,6:10]=uv.view('u1').reshape(-1,4);il[:,10:12]=ox.view('u1');il[:,12:16]=z['b'][order].astype('u1');il[:,16:]=z['w'][order].astype('u1');open(tm+'e','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tm+'e']);raw=open(tm+'e.enc','rb').read()
            def webp(k,q,size=None):
                im=Image.open(f'foes/raw/{n}_{k}.png');im=im.resize(size,Image.LANCZOS) if size else im;t=io.BytesIO();im.save(t,'WEBP',quality=q,method=6);return t.getvalue()
            A_,N,R=(webp('a',60),webp('n',42,(3072,1536)),webp('r',38,(1728,576))) if big else (webp('a',64),webp('n',44,(1536,768)),webp('r',40,(1152,384)));e=lambda x:base64.b64encode(x).decode();q='data:image/webp;base64,'
            o=dict(n=len(v),lod=c.tolist(),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],J=np.round(z['J'],4).tolist(),D=np.round(z['D'],4).tolist(),par=z['par'].tolist(),g=e(raw),a=q+e(A_),m=q+e(N),r=q+e(R));json.dump(o,open(f'../models/{n}.json','w'),separators=(',',':'));print(n,len(v),[x//3 for x in c.tolist()],os.path.getsize(f'../models/{n}.json')//1024,'KB');os.chdir(here)
