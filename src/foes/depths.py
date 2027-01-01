# ===== the bodies of the seventh and the eighth circle; demons.py reads this file into itself
def stitch_(f,pts,b,col=0xff8a30,w=.022,n=9,layer='thr',glow=1):
    "a seam: cross stitches over a line of points"
    pts=[np.asarray(p,float) for p in pts];L=[np.linalg.norm(pts[i+1]-pts[i]) for i in range(len(pts)-1)];T=sum(L)
    for i in range(n):
        t=(i+.5)/n*T;j=0
        while j<len(L)-1 and t>L[j]:t-=L[j];j+=1
        p=pts[j]+(pts[j+1]-pts[j])*(t/L[j]);d=(pts[j+1]-pts[j])/L[j];o=A(0,0,1 if p[2]>=0 else -1);s=np.cross(d,o);s/=max(1e-6,np.linalg.norm(s));e=.012 if p[2]>=0 else -.012
        f.cap(p-s*w+A(0,.006,0),p+s*w-A(0,.006,0),.0042,.0042,GLOW if glow else LEATHER,col,b,layer=layer,k=0);f.cap(p-s*w*.8+A(0,0,-e*.6),p-s*w*.8+A(0,0,e*.4),.006,.006,FLESH,0x2a0c08,b,layer=layer+'h',k=.002)
def stitched():
    "sewn from pieces that never knew one another: a bear's arm, a dead man's arm with a sickle, a ram's leg, half a face of each. The thread down the breast is what holds them"
    f=Fig(107);T,Dk=0x8a7a68,0x4a3a30
    o=man(f,tone=T,dark=Dk,w=1.12,b=1.1,arm=1.0,leg=1.05,gaunt=.6,belly=.03,sh=1.08,hands=0,feet=0,al=1.1,spread=.6,nohead=1,hd=(.02,-.02,.05));J=f.J;hd=J['head'];r=R0(107);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.08,.01)
    f.cap((0,1.45,0),hd,.064,.06,SKIN,0x6a5a50,'neck',k=.04)
    # two halves of two heads
    f.ell(c+A(-.03,0,0),(.062,.11,.098),SKIN,0x9a8f80,'head',k=.02);f.ell(c+A(.036,.0,.0),(.064,.105,.1),SKIN,0x4e3226,'head',k=.02);f.path([c+A(.03,-.02,.07),c+A(.035,-.06,.13),c+A(.033,-.08,.155)],[.04,.034,.026],SKIN,0x4a2e24,'head',k=.02);f.ell(c+A(-.02,-.085,.045),(.05,.03,.05),SKIN,0x9a8f80,'jaw',k=.02)
    f.cut('ell',c+A(-.04,.015,.095),(.026,.02,.03),k=.008);f.ell(c+A(-.04,.013,.075),(.017,.016,.013),GLOW,0xffe0a0,'head',layer='eye',k=0);f.ell(c+A(.05,.03,.09),(.013,.009,.011),GLOW,0xff4a18,'head',layer='eye',k=0)
    horn(f,lambda t:c+A(.06+.1*math.sin(t*2.6),.08+.05*t-.1*t*t,-.02-.12*math.sin(t*2)),8,.034,.006,0x3a2a20,'head',ring=.006);f.path([c+A(-.085,.01,0),c+A(-.12,.02,-.02),c+A(-.125,-.0,-.03)],[.02,.016,.004],SKIN,0x8a7f70,'head',sz=.5,k=.01)
    f.cut('ell',c+A(-.01,-.06,.1),(.045,.014,.05),k=.008)
    for i in range(8):x=-.045+.012*i;f.cap(c+A(x,-.05,.09+.03*(x>0)),c+A(x,-.072,.094+.03*(x>0)),.005,.0015,HORN,0xc8b88c,'head',layer='teeth',k=0)
    stitch_(f,[c+A(.004,.115,-.02),c+A(.004,.09,.075),c+A(.004,.02,.1),c+A(.01,-.03,.11)],'head',w=.016,n=8,glow=0,col=0x1a0c08)
    # patches of other people's skin
    for i,(x,y,z,a,b_,col,b) in enumerate(((-.08,1.36,.1,.1,.085,0x5f6a58,'chest'),(.085,1.33,.1,.09,.1,0x9c6a54,'chest'),(-.06,1.14,.095,.08,.08,0xa89880,'spine'),(.07,1.12,.1,.075,.09,0x4c3a34,'spine'),(.0,1.34,-.11,.15,.12,0x6f4a3c,'chest'),(-.02,1.12,-.1,.12,.1,0x7c8068,'spine'))):f.ell((x,y,z),(a,b_,.04),SKIN,col,b,layer='ptc%d'%(i%3),k=.016)
    # the seam on the breast shines: there he comes apart
    f.cut('box',(0,1.24,.16),(.006,.21,.05),k=.008);f.ell((0,1.24,.118),(.012,.2,.022),GLOW,0xff8a30,'chest',layer='seam',k=0,b1='spine',ya=1.3,yb=1.2)
    stitch_(f,[(0,1.45,.1),(0,1.35,.152),(0,1.2,.15),(0,1.04,.135)],'chest',w=.034,n=11)
    for s in(-1,1):stitch_(f,[(s*.03,1.24,.15),(s*.12,1.27,.115),(s*.19,1.25,.03)],'chest',w=.02,n=6,glow=0,col=0x1a0c08,layer='th2')
    # the left arm was a bear's
    U,E,H=J['uaL'],J['faL'],J['haL'];D=f.D['uaL'];f.ell(U,(.12,.12,.12),SKIN,0x3a281e,'uaL',k=.04);f.cap(U,E,.095,.08,SKIN,0x3a281e,'uaL',k=.03);f.cap(E,H,.09,.085,SKIN,0x3a281e,'faL',k=.03);f.ell(H+D*.06,(.085,.1,.085),SKIN,0x2c1e18,'haL',R=axis(D),k=.03)
    for i in range(52):t=U_(0,1);a=U_(0,6.28);b='uaL' if t<.5 else 'faL';p=(U+(E-U)*t*2) if t<.5 else E+(H-E)*(t*2-1);q=A(math.sin(a),.1,math.cos(a))*.085;f.path([p+q,p+q*1.25+A(0,-.06,0),p+q*1.2+A(0,-.13,0)],[.02,.014,.002],HAIR,(0x241812,0x3a2a1e,0x18100c)[i%3],b,layer='fur%d'%(i%3),k=.008,sz=.6)
    for i in range(5):q=H+D*.13+A(.0,0,.065-.033*i);f.cap(q,q+D*.05+A(.01,-.0,0),.024,.018,SKIN,0x2c1e18,'haL',k=.01);f.path([q+D*.05,q+D*.1+A(.02,0,0),q+D*.15+A(.05,0,0)],[.014,.01,.001],HORN,0xa89a78,'haL',layer='clw',k=.002)
    stitch_(f,[U+A(.09,.06,.07),U+A(.07,-.02,.12),U+A(.05,-.09,.1)],'chest',w=.02,n=6,glow=0,col=0x1a0c08,layer='th2')
    # the right one a reaper's, with the sickle still in it
    U,E,H=J['uaR'],J['faR'],J['haR'];D=f.D['uaR'];fist_(f,'R',1,H,f.D['haR'],'haR',1.25,0x9a8f80,0x5a4c40);K=H+f.D['haR']*.09;f.cap(K+A(0,0,-.12),K+A(0,0,.3),.014,.013,WOOD,0x3a2618,'haR',layer='hilt',k=.002)
    P_=[K+A(0,.0,.3),K+A(0,.1,.44),K+A(0,.08,.64),K+A(0,-.06,.76),K+A(0,-.2,.74)];f.path(P_,[.03,.036,.034,.026,.002],BLADE,0x8a8680,'haR',layer='sck',k=.006,sx=.26);f.tor(K+A(0,0,.29),.018,.006,IRON,0x4a4440,'haR',R=rot(1.57,0,0),layer='hilt',k=.002)
    for i in range(3):f.tor(E+(H-E)*(.3+.2*i),.046,.0075,LEATHER,0x2a1a12,'faR',R=axis(H-E)@rot(.2,0,.1),layer='wr',k=.003)
    # one leg of a ram, one of a man
    hoof(f,'L',-1,1.35);f.ell(J['shL']+A(0,-.1,-.05),(.075,.14,.08),SKIN,0x3c2c22,'shL',k=.03);o.feet=1.1;foot(f,o,'R',1);[f.tor(J['shR']+A(0,-.1-.07*i,0),.055,.009,CLOTH,0x6a5c48,'shR',layer='wr',k=.004) for i in range(4)]
    for i in range(20):a=U_(0,6.28);p=J['shL']+A(math.sin(a)*.07,U_(-.25,.02),math.cos(a)*.07);f.path([p,p+A(math.sin(a)*.02,-.1,math.cos(a)*.02)],[.018,.002],HAIR,(0x241812,0x3a2a1e)[i%2],'shL',layer='fur%d'%(i%3),k=.008,sz=.6)
    skirt(f,.56,.99,.21,.14,LEATHER,0x3a2a20,'loin',sz=.82);hem(f,'loin',(0,.62,0),(.3,1,0),.1,8);ring(f,(0,.985,0),.16,.14,.015,LEATHER,0x1a120c,'pelvis',n=18)
    for i in range(18):a=U_(0,6.28);f.spot((math.sin(a)*.17,U_(.95,1.5),math.cos(a)*.13),U_(.03,.08),(0x5a1c14,0xa89880,0x2a201a)[i%3],.45,.4,.8)
    return f

def bodiless():
    "nobody sees him. When a scream or a wound shows him, there is not much to see: a tall thing of burnt gauze with a hole for a face and fingers as long as forearms"
    f=Fig(109);T,Dk=0x3a3640,0x1a181e
    o=man(f,tone=T,dark=Dk,w=.92,b=.8,arm=.8,leg=.8,gaunt=1.3,sh=1.1,hands=0,feet=.9,claws=0,al=1.28,waist=.74,spread=.55,nohead=1,hd=(0,.04,.05));J=f.J;hd=J['head'];r=R0(109);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.09,.01)
    f.cap((0,1.47,-.01),hd,.05,.045,SKIN,T,'neck',k=.04);f.ell(c,(.075,.13,.09),SKIN,T,'head',k=.03);f.cut('ell',c+A(0,-.01,.09),(.052,.095,.06),k=.016);f.ell(c+A(0,-.01,.04),(.04,.08,.02),GLOW,0xa8c8ff,'head',layer='eye',k=0)
    for s in(-1,1):
        for j in range(4):q=lambda t,s=s,j=j:c+A(s*(.045+.05*j*.5+.12*t),.08-.03*j+.2*t-.05*j*t,-.03-.06*t);horn(f,q,5,.014,.002,0x26222c,'head',ring=0)
    for i in range(46):a=U_(0,6.283);y=U_(1.0,1.6);b='chest' if y>1.24 else 'spine';w=.15 if y>1.2 else .11;p=A(math.sin(a)*w,y,math.cos(a)*w*.75);L=U_(.2,.5);f.path([p,p+A(math.sin(a)*.04,-L*.5,math.cos(a)*.04),p+A(math.sin(a)*.07+U_(-.03,.03),-L,math.cos(a)*.07)],[.024,.02,.004],CLOTH,(0x2a2630,0x46404e,0x1c1a22)[i%3],b,layer='gz%d'%(i%3),k=.008,sz=.3)
    for n,s in(('L',-1),('R',1)):
        E,H=J['fa'+n],J['ha'+n];d=f.D['ha'+n];f.ell(H+d*.04,(.03,.05,.045),SKIN,T,'ha'+n,R=axis(d),k=.02)
        for i in range(5):q=H+d*.07+A(0,0,.05-.025*i);m=q+d*.14+A(s*.02,0,.02);e=m+d*.16+A(-s*.04,0,.01);f.path([q,m],[.012,.01],SKIN,Dk,'ha'+n,k=.004);f.path([m,e],[.01,.001],HORN,0xb8c4d8,'ha'+n,layer='clw',k=.003)
        for i in range(6):p=E+(H-E)*(i/6);f.path([p,p+A(s*.02,-.12,0),p+A(s*.03,-.2-.04*(i%2),.01)],[.022,.016,.003],CLOTH,(0x2a2630,0x46404e)[i%2],'fa'+n,layer='gz%d'%(i%3),k=.006,sz=.3)
    for i in range(22):a=i/22*6.283;p=A(math.sin(a)*.14,.96,math.cos(a)*.12);L=U_(.4,.8);f.path([p,p*A(1.25,1,1.25)+A(0,-L*.5,0),p*A(1.5,1,1.5)+A(0,-L,0)],[.034,.03,.006],CLOTH,(0x2a2630,0x46404e,0x1c1a22)[i%3],'pelvis',layer='sk%d'%(i%2),k=.008,sz=.3,b1='skirt',ya=.86,yb=.3)
    return f

def shellback():
    "a rock that crawls: from above there is nothing but stone, underneath he is as soft as a snail"
    f=Fig(113);T,Dk=0x9a6a58,0x4a2c24
    o=man(f,tone=T,dark=Dk,w=1.75,b=1.9,arm=2.0,leg=1.75,belly=.1,gaunt=0,sh=1.2,hands=2.2,feet=1.7,claws=.07,al=1.02,waist=1.1,spread=.72,nohead=1,hd=(0,-.1,.16),abs=0);J=f.J;hd=J['head'];r=R0(113);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.06,.03);S0,S1=0x6a645c,0x4a4640
    f.cap((0,1.44,.02),hd+A(0,.0,0),.15,.11,SKIN,Dk,'neck',k=.06);f.ell(c,(.1,.085,.115),SKIN,Dk,'head',k=.03);f.path([c+A(0,-.01,.06),c+A(0,-.03,.14),c+A(0,-.07,.17)],[.07,.05,.014],HORN,0x3a3028,'head',layer='beak',k=.014);f.path([c+A(0,-.06,.04),c+A(0,-.085,.12)],[.06,.03],SKIN,Dk,'jaw',k=.02)
    for s in(-1,1):f.cut('ell',c+A(s*.07,.02,.075),(.026,.018,.03),k=.008);f.ell(c+A(s*.066,.02,.06),(.018,.014,.016),GLOW,0xffa830,'head',layer='eye',k=0);f.ell(c+A(s*.07,.05,.07),(.045,.022,.04),STEEL,S1,'head',R=rot(0,0,s*-.3),layer='brw',k=.01)
    f.dome(c+A(0,.05,-.03),(.13,.09,.13),-.1,STEEL,S0,'head',t=.02,layer='brw',k=.01)
    # the belly: pale, soft, a light goes through it
    f.ell((0,1.18,.14),(.25,.3,.13),FLESH,0xd88a70,'spine',layer='bel',k=.05,b1='chest',ya=1.16,yb=1.3)
    for i in range(6):f.path([A(math.sin(a)*.24,1.4-.085*i,.13+math.cos(a)*.13) for a in np.linspace(-1.1,1.1,7)],[.012,.018,.02,.021,.02,.018,.012],FLESH,0xc06a54,'chest' if i<2 else 'spine',layer='bel',k=.014)
    f.ell((0,1.17,.235),(.07,.09,.03),GLOW,0xff6a30,'spine',layer='hrt',k=.012)
    # the shell: slabs of rock from the neck to the tail, moss and old blades in it
    for j in range(5):
        y=1.5-.145*j;n=(4,6,7,6,4)[j]
        for i in range(n):a=(i-(n-1)/2)*(2.9/n)+math.pi;q=A(math.sin(a),0,math.cos(a));w=(.24,.33,.37,.34,.25)[j];p=A(0,y,-.02)+q*A(w,0,w*.95);f.box(p+A(0,U_(-.02,.02),0),(U_(.12,.15),U_(.1,.13),U_(.06,.1)),STEEL,(S0,S1,0x7a7266)[(i+j)%3],'chest' if j<3 else 'spine' if j<4 else 'pelvis',R=rot(U_(-.25,.25),a+U_(-.25,.25),U_(-.45,.45))@rot(-.2+.14*j,0,0),r=.055,taper=U_(.2,.55),layer='rk%d'%((i+j)%4),k=.012)
    for i in range(11):a=U_(-1.1,1.1)+math.pi;q=A(math.sin(a),0,math.cos(a));y=U_(1.0,1.5);f.cone(A(0,y,0)+q*.36,A(0,y+U_(.05,.2),0)+q*U_(.55,.68),.06,.006,STEEL,(S0,S1)[i%2],'chest' if y>1.2 else 'spine',layer='spk',k=.014)
    for i in range(3):a=math.pi+(-.5,.15,.7)[i];q=A(math.sin(a),0,math.cos(a));p=A(0,1.3+.06*i,0)+q*.34;f.spike(p,p+q*.45+A(.08*(i-1),.3,0),.03,.02,BLADE,0x6a6866,'chest',A(1,0,0),sz=.25,layer='bld',k=.002)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];an=J['ft'+n];K=J['sh'+n]
        for i in range(3):f.box(U+(E-U)*(.15+.35*i)+A(s*.05,.05,-.03),(.09-.01*i,.08,.08),STEEL,(S0,S1)[i%2],'ua'+n,R=axis(E-U)@rot(U_(-.4,.4),s*.5,U_(-.5,.5)),r=.05,taper=.45,layer='rka'+n,k=.01)
        for i in range(3):f.box(E+(H-E)*(.2+.3*i)+A(s*.045,.04,0),(.075,.06,.075),STEEL,(S1,S0)[i%2],'fa'+n,R=axis(H-E)@rot(U_(-.4,.4),s*.6,U_(-.5,.5)),r=.042,taper=.45,layer='rkf'+n,k=.01)
        for i in range(2):f.box(K+A(s*.05,-.06-.14*i,.03),(.06,.07,.07),STEEL,(S0,S1)[i],'sh'+n,R=rot(U_(-.4,.4),s*.5,U_(-.5,.5)),r=.045,taper=.45,layer='rkl'+n,k=.01)
        f.box(J['th'+n]+A(s*.08,-.14,.0),(.06,.12,.1),STEEL,S1,'th'+n,R=rot(U_(-.3,.3),s*.3,U_(-.4,.4)),r=.045,taper=.45,layer='rkl'+n,k=.01)
    for i in range(16):a=U_(0,6.28);f.spot((math.sin(a)*.34,U_(.95,1.55),-.1+math.cos(a)*.3),U_(.05,.12),(0x3a4a28,0x8a8478)[i%2],.5,.5,.9)
    return f

def carrier():
    "he goes on all fours under a frame of bones and rope: a dozen small ones live on his back. One knee was broken long ago and glows through the rags"
    f=Fig(127);T,Dk=0x6e5a4e,0x33261f
    o=man(f,tone=T,dark=Dk,w=1.5,b=1.9,arm=1.8,leg=1.7,belly=.05,gaunt=.9,sh=1.15,hands=2.0,feet=1.7,claws=.05,al=1.34,waist=1.0,spread=.5,nohead=1,hd=(0,-.06,.16),abs=0);J=f.J;hd=J['head'];r=R0(127);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.06,.03)
    f.cap((0,1.46,.0),hd,.14,.1,SKIN,T,'neck',k=.06);f.ell(c,(.085,.1,.12),SKIN,T,'head',k=.03);f.path([c+A(0,-.03,.05),c+A(0,-.08,.14),c+A(0,-.11,.2)],[.075,.06,.045],SKIN,T,'head',k=.03);f.path([c+A(0,-.1,.02),c+A(0,-.15,.1),c+A(0,-.17,.17)],[.055,.045,.034],SKIN,Dk,'jaw',k=.02)
    for s in(-1,1):
        f.cut('ell',c+A(s*.055,.03,.085),(.024,.02,.03),k=.008);f.ell(c+A(s*.052,.03,.066),(.017,.015,.014),GLOW,0xffd070,'head',layer='eye',k=0);horn(f,lambda t,s=s:c+A(s*(.07+.16*t),.06-.12*t,-.03+.22*t*t),6,.03,.005,0x40332a,'head');f.path([c+A(s*.08,-.01,-.03),c+A(s*.17,-.05,-.05),c+A(s*.2,-.11,-.05)],[.03,.026,.005],SKIN,T,'head',sz=.45,k=.014)
        for i in range(4):f.cap(c+A(s*(.02+.012*i),-.13,.2-.035*i),c+A(s*(.022+.012*i),-.17,.2-.035*i),.011,.002,HORN,0xc8b48c,'head',layer='teeth',k=0)
    # an iron bit in the mouth and a chain that nobody holds
    f.cap(c+A(-.09,-.11,.13),c+A(.09,-.11,.13),.012,.012,IRON,0x5a5450,'head',layer='bit',k=.002);[f.tor(c+A(s*.095,-.11,.13),.03,.008,IRON,0x6a6460,'head',R=rot(0,0,1.57),layer='bit',k=.002) for s in(-1,1)]
    # the frame on the back: ribs of something bigger, planks, rope
    for s in(-1,1):f.path([A(s*.2,1.5,-.12),A(s*.26,1.3,-.26),A(s*.25,1.08,-.28),A(s*.2,.92,-.2)],[.03,.034,.034,.026],BONE,0xb8a888,'chest',layer='fr',k=.006,b1='spine',ya=1.24,yb=1.1)
    for i in range(5):y=1.47-.12*i;f.path([A(-.33,y,-.2),A(-.18,y+.01,-.3),A(.18,y+.01,-.3),A(.33,y,-.2)],[.016,.022,.022,.016],WOOD if i%2 else BONE,(0xa89878,0x4a3424)[i%2],'chest' if i<3 else 'spine',layer='pl%d'%(i%2),k=.004);[f.tor((s*.25,y,-.27),.04,.011,LEATHER,0x8a7048,'chest' if i<3 else 'spine',R=rot(1.2,0,.4*s),layer='rp',k=.003) for s in(-1,1)]
    for i in range(6):a=-.9+.36*i;p=A(.3*math.sin(a),1.48,-.2);f.cone(p,p+A(.05*math.sin(a),.14+.05*(i%2),-.12),.016,.002,BONE,0xb8a888,'chest',layer='fr',k=.004)
    for s in(-1,1):f.path([A(s*.2,1.5,-.1),A(s*.17,1.47,.12),A(s*.02,1.3,.19),A(-s*.16,1.14,.14)],[.028]*4,LEATHER,0x2a1a12,'chest',layer='belt%d'%s,k=.008,sz=.4,b1='spine',ya=1.3,yb=1.15)
    for n,s in(('L',-1),('R',1)):
        E,H=J['fa'+n],J['ha'+n];K,an=J['sh'+n],J['ft'+n]
        for i in range(5):f.tor(E+(H-E)*(.3+.13*i),.082-.006*i,.014,CLOTH,(0x5a4c3a,0x443828)[i%2],'fa'+n,R=axis(H-E)@rot(.15,0,.1*(i%2)),layer='wr',k=.006)
        f.ell(K+A(0,0,.05),(.075,.08,.06),BONE,0x8a7c68,'sh'+n,layer='knee',k=.014)
    # the bad knee: rags round a light
    K=J['shR'];f.cut('ell',K+A(.01,.0,.11),(.045,.055,.05),layer='knee',k=.01);f.ell(K+A(.005,0,.055),(.06,.065,.05),GLOW,0xff6a24,'shR',layer='kgl',k=.006)
    for i in range(5):f.tor(K+A(0,.13-.03*i if i<2 else -.02-.045*i,.0),.1-.004*i,.016,CLOTH,(0x6a2a1c,0x54453a)[i%2],'thR' if i<2 else 'shR',R=rot(.15*(i%3-1),0,.1),layer='wr',k=.006)
    for i in range(10):a=U_(0,6.28);p=K+A(math.sin(a)*.1,-.08,math.cos(a)*.1);f.path([p,p+A(math.sin(a)*.03,-.1,.02),p+A(math.sin(a)*.03,-.2,0)],[.022,.016,.003],CLOTH,0x54453a,'shR',layer='wr',k=.006,sz=.3)
    for i in range(14):a=i/14*6.283;p=A(math.sin(a)*.22,.95,math.cos(a)*.18);f.path([p,p*A(1.1,1,1.1)+A(0,-.16,0),p*A(1.15,1,1.15)+A(0,-.32-U_(0,.1),0)],[.055,.05,.02],LEATHER,(0x2e1c14,0x3c2a1c)[i%2],'pelvis',layer='str%d'%(i%2),k=.01,sz=.32,b1='skirt',ya=.86,yb=.5)
    for i in range(16):a=U_(0,6.28);f.spot((math.sin(a)*.24,U_(.95,1.5),math.cos(a)*.18),U_(.05,.11),(0x8a7260,0x2a1e18)[i%2],.4,.4,.8)
    return f

def cauldron():
    "a belly of iron with something boiling in it, two short legs, and a bung between the shoulders that whistles"
    f=Fig(131);T,Dk=0x7a4a3a,0x3a201a;I0,I1=0x2e2b2a,0x5c5550
    o=man(f,tone=T,dark=Dk,w=1.7,b=1.8,arm=1.7,leg=1.9,belly=0,gaunt=0,sh=1.25,hands=2.0,feet=1.9,claws=.03,al=.98,waist=.9,spread=.9,nohead=1,hd=(0,-.13,.13),abs=0);J=f.J;hd=J['head'];r=R0(131);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.06,.03)
    # the head is little more than a spout
    f.cap((0,1.44,.03),hd,.13,.11,SKIN,T,'neck',k=.05);f.ell(c,(.1,.085,.1),SKIN,T,'head',k=.03);f.ell(c+A(0,-.045,.05),(.085,.05,.07),SKIN,T,'jaw',k=.03)
    for s in(-1,1):f.cut('ell',c+A(s*.045,.03,.085),(.022,.014,.03),k=.007);f.ell(c+A(s*.044,.03,.07),(.015,.01,.012),GLOW,0xffe060,'head',layer='eye',k=0);f.path([c+A(s*.09,.0,0),c+A(s*.14,.02,-.02),c+A(s*.15,.06,-.03)],[.022,.018,.004],SKIN,T,'head',sz=.5,k=.01)
    f.tor(c+A(0,-.03,.125),.05,.018,IRON,I1,'head',R=rot(1.57,0,0),layer='spt',k=.008);f.cut('ell',c+A(0,-.03,.14),(.036,.036,.07),k=.006);f.ell(c+A(0,-.03,.085),(.034,.034,.015),GLOW,0xffa030,'head',layer='spg',k=0)
    # the kettle: a round iron belly in hoops, seams of rivets, the heat shows through the cracks
    m=A(0,1.1,.06);f.ell(m,(.37,.34,.34),IRON,I0,'spine',layer='ket',k=.01,b1='chest',ya=1.2,yb=1.4)
    for y,w in((1.3,.3),(1.1,.375),(.9,.3)):f.tor((0,y,.06),w*.97,.022,IRON,I1,'spine',layer='hoop',k=.006,sy=.93);[f.ell((math.sin(a)*w*1.02,y,.06+math.cos(a)*w*.96),(.016,.016,.016),IRON,0x8a8078,'spine',layer='hoop',k=0) for a in np.linspace(0,5.9,16)]
    for i in range(9):a=-1.2+.3*i;y=1.1+U_(-.14,.14);q=A(math.sin(a),0,math.cos(a));p=m+q*A(.36,0,.33)+A(0,y-1.1,0);f.cut('box',p,(.006,U_(.05,.1),.03),R=rot(0,a,U_(-.9,.9)),layer='ket',k=.004)
    f.ell(m,(.35,.32,.32),GLOW,0xff6a18,'spine',layer='fire',k=0)
    # the bung: brass, a wheel on it, the only thing on him that is not stuck fast
    b=A(0,1.36,-.27);d=A(0,.35,-1);d/=np.linalg.norm(d);f.cap(b-d*.08,b+d*.02,.1,.09,IRON,I1,'chest',layer='bng',k=.008);f.cap(b+d*.0,b+d*.11,.06,.052,GOLD,0xc88a30,'chest',layer='bng2',k=.004);f.tor(b+d*.13,.085,.014,GOLD,0xe0a840,'chest',R=axis(d),layer='bng2',k=.003)
    for i in range(4):a=i*1.57+.4;R=axis(d);f.cap(b+d*.13,b+d*.13+R@A(math.sin(a)*.085,0,math.cos(a)*.085),.008,.008,GOLD,0xc88a30,'chest',layer='bng2',k=.002)
    f.tor(b+d*.03,.075,.012,GLOW,0xff8a30,'chest',R=axis(d),layer='bgl',k=0)
    for n,s in(('L',-1),('R',1)):
        U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];f.ell(U,(.14,.13,.13),SKIN,T,'ua'+n,k=.05);f.path([A(s*.2,1.47,-.12),A(s*.3,1.5,-.02),A(s*.24,1.44,.14)],[.026]*3,IRON,I1,'chest',layer='hoop',k=.006)
        for i in range(3):f.tor(E+(H-E)*(.35+.22*i),.088-.006*i,.017,IRON,(I0,I1)[i%2],'fa'+n,R=axis(H-E),layer='brc',k=.005)
        f.path([A(s*.3,1.28,-.16),A(s*.36,1.1,-.14),A(s*.3,.92,-.1)],[.026,.03,.026],IRON,I1,'spine',layer='pip'+n,k=.006)
    for i in range(12):a=i/12*6.283;p=A(math.sin(a)*.24,.86,.02+math.cos(a)*.22);f.path([p,p*A(1.08,1,1.08)+A(0,-.14,0),p*A(1.1,1,1.1)+A(0,-.26-U_(0,.08),0)],[.06,.055,.02],LEATHER,(0x2a1a12,0x3a281a)[i%2],'pelvis',layer='str%d'%(i%2),k=.01,sz=.32,b1='skirt',ya=.84,yb=.5)
    for i in range(14):a=U_(0,6.28);f.spot((math.sin(a)*.3,U_(.9,1.5),math.cos(a)*.3),U_(.05,.12),(0x7a3a1c,0x1a1210)[i%2],.5,.5,.9)
    return f

def spark():
    "a spark: a child's body of burnt wood that is all embers inside, it runs to you with open arms"
    f=Fig(137);T,Dk=0x241a16,0x120c0a
    o=man(f,tone=T,dark=Dk,mat=CHAR,w=.95,b=.9,arm=.8,leg=.85,gaunt=.2,belly=.12,sh=.95,hands=1.5,feet=1.35,claws=.03,al=.92,spread=.8,nohead=1,hd=(0,-.05,.03),abs=0);J=f.J;hd=J['head'];r=R0(137);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.11,.01)
    f.cap((0,1.45,0),hd,.06,.06,CHAR,T,'neck',k=.04);f.ell(c,(.15,.15,.145),CHAR,T,'head',k=.03)
    for s in(-1,1):f.cut('ell',c+A(s*.055,.02,.14),(.036,.04,.05),k=.01);f.ell(c+A(s*.053,.02,.105),(.03,.034,.02),GLOW,0xffe070,'head',layer='eye',k=0)
    f.cut('ell',c+A(0,-.065,.13),(.075,.026,.05),k=.01);f.ell(c+A(0,-.065,.09),(.07,.022,.03),GLOW,0xff8a20,'head',layer='mth',k=0);[f.cone(c+A((i-3)*.02,-.045,.135),c+A((i-3)*.02,-.075,.14),.009,.001,CHAR,0x3a2a22,'head',layer='teeth',k=0) for i in range(7)]
    # the embers shine out of the cracks
    f.ell((0,1.14,.05),(.19,.17,.16),GLOW,0xff5a10,'spine',layer='emb',k=0)
    for i in range(26):a=i*2.39996;h_=1-2*(i+.5)/26;q=A(math.sin(a)*math.sqrt(1-h_*h_),h_,math.cos(a)*math.sqrt(1-h_*h_));p=A(0,1.14,.05)+q*A(.185,.17,.16);f.box(p,(.062,.05,.022),CHAR,(T,0x32241e,Dk)[i%3],'spine',R=axis(q)@rot(1.57,0,U_(-1,1)),r=.014,taper=.2,layer='cr%d'%(i%4),k=.003)
    for i in range(14):a=U_(0,6.283);p=c+A(math.sin(a)*.08,.11,math.cos(a)*.08);f.path([p,p+A(math.sin(a)*.05,.08,math.cos(a)*.04),p+A(math.sin(a)*.03,U_(.16,.26),math.cos(a)*.02-.04)],[.03,.022,.002],GLOW,(0xff7a18,0xffb040,0xff4a08)[i%3],'head',layer='fl%d'%(i%2),k=.01)
    for n,s in(('L',-1),('R',1)):
        for a_,b_,bn in((J['ua'+n],J['fa'+n],'ua'),(J['fa'+n],J['ha'+n],'fa'),(J['th'+n],J['sh'+n],'th'),(J['sh'+n],J['ft'+n],'sh')):
            for i in range(2):p=a_+(b_-a_)*(.35+.35*i);f.tor(p,.036,.009,GLOW,0xff6a14,bn+n,R=axis(b_-a_)@rot(.3,0,.2),layer='jnt',k=0)
    return f

def tailor():
    "the master of the seventh circle: long as a thread, a pincushion for a hump, needles instead of fingers, two buttons where the eyes were"
    f=Fig(139);T,Dk=0xb09c88,0x5c4a3e
    o=man(f,tone=T,dark=Dk,w=.8,b=.7,arm=.72,leg=.8,gaunt=1.4,sh=1.0,hands=0,feet=1.1,claws=0,al=1.36,waist=.78,spread=.5,nohead=1,hd=(0,-.02,.11));J=f.J;hd=J['head'];J['jaw']=hd+A(0,.0,.03);r=R0(139);U_=lambda a,b:r.uniform(a,b);c=hd+A(0,.09,.02)
    f.path([A(0,1.45,-.03),A(0,1.54,.04),hd],[.045,.036,.036],SKIN,T,'neck',k=.03);f.ell(c,(.068,.115,.09),SKIN,T,'head',k=.03);f.path([c+A(0,-.05,.04),c+A(0,-.13,.07)],[.05,.02],SKIN,T,'jaw',k=.02);f.path([c+A(0,.03,.085),c+A(0,-.02,.13),c+A(0,-.045,.15)],[.01,.014,.009],SKIN,T,'head',k=.01)
    for s in(-1,1):# buttons, sewn on crosswise
        b=c+A(s*.032,.02,.088);R=rot(1.5,s*.25,0);f.dome(b,(.024,.008,.024),0,GOLD,0xd8b060,'head',R=R,t=.006,layer='btn',k=0);f.tor(b,.022,.004,GOLD,0xa87a30,'head',R=R,layer='btn',k=0);[f.ell(b+A(x*.007,y*.007,.007),(.0035,.0035,.004),GLOW,0xff5a20,'head',layer='eye',k=0) for x in(-1,1) for y in(-1,1)];f.path([c+A(s*.066,.01,0),c+A(s*.1,.03,-.02),c+A(s*.1,.07,-.03)],[.02,.016,.003],SKIN,T,'head',sz=.5,k=.01)
    f.path([c+A(math.sin(a)*.05,-.07+.012*abs(math.sin(a)),.035+math.cos(a)*.062) for a in np.linspace(-1.2,1.2,9)],[.005]*9,FLESH,0x4a1008,'head',k=.004);stitch_(f,[c+A(math.sin(a)*.052,-.07+.012*abs(math.sin(a)),.045+math.cos(a)*.062) for a in np.linspace(-1.1,1.1,7)],'head',w=.014,n=7,glow=0,col=0x1a0c08)
    for i in range(7):a=(i-3)*.5;q=A(math.sin(a),0,math.cos(a));p=c+A(0,.1,-.01)+q*A(.04,0,.05);f.path([p,p+A(0,.02,0)+q*.02,p+A(0,-.03,-.0)+q*.05],[.008,.007,.002],HAIR,0xd8ccb8,'head',layer='hr',k=.003)
    # the hump is a pincushion: pins with coloured heads, needles with thread
    m=A(0,1.42,-.15);f.ell(m,(.17,.15,.13),CLOTH,0x7a1c20,'chest',layer='pin',k=.02);[f.path([m+A(math.sin(a)*.17,0,math.cos(a)*.13) if y==0 else m+A(math.sin(a)*.1,y,math.cos(a)*.08) for a in np.linspace(0,6.283,15)],[.006]*15,CLOTH,0x4a0c10,'chest',layer='pin',k=.003) for y in(0,.11)]
    for i in range(30):a=i*2.39996;h_=1-1.5*(i+.5)/30;z_=math.sqrt(max(0,1-h_*h_));q=A(math.sin(a)*z_,h_*.8+.2,-abs(math.cos(a)*z_));p=m+q*A(.165,.145,.125);e=p+q*U_(.07,.17);f.cap(p,e,.0035,.003,IRON,0xc8c4bc,'chest',layer='nd%d'%(i%3),k=0);f.ell(e,(.012,.012,.012),(GOLD,GLOW,IRON)[i%3],(0xe0b050,0xff7a30,0xd8d4cc)[i%3],'chest',layer='nd%d'%(i%3),k=0)
    # an apron of skin, a measuring tape, shears at the belt
    for s in(-1,1):f.path([A(s*.06,1.5,.05),A(s*.1,1.36,.11),A(s*.09,1.2,.11)],[.012]*3,LEATHER,0x3a2418,'chest',layer='strp',k=.004,sz=.4)
    f.box((0,1.02,.115),(.13,.27,.008),LEATHER,0xa8826a,'spine',r=.008,bend=2.2,layer='aprn',b1='pelvis',ya=1.05,yb=.9,k=.006);skirt(f,.3,.98,.24,.13,LEATHER,0x8a6650,'loin',sz=.8);hem(f,'loin',(0,.36,0),(.1,1,0),.1,8);f.cut('box',(0,.5,-.3),(.3,.5,.2),layer='loin',k=.01);stitch_(f,[(-.1,.9,.145),(-.04,.7,.18),(.06,.55,.2)],'pelvis',w=.018,n=8,glow=0,col=0x2a120a)
    f.path([A(-.09,1.5,.03),A(-.1,1.35,.1),A(-.095,1.1,.13),A(-.1,.9,.15)],[.014]*4,CLOTH,0xd8b048,'chest',layer='tape',k=.002,sz=.25,b1='spine',ya=1.3,yb=1.1);f.path([A(.09,1.5,.03),A(.1,1.35,.1),A(.095,1.15,.125)],[.014]*3,CLOTH,0xd8b048,'chest',layer='tape',k=.002,sz=.25)
    ring(f,(0,.985,0),.115,.1,.012,LEATHER,0x1a100c,'pelvis',n=16)
    for s in(-1,1):f.spike((.13,.95,.05),(.13+s*.02,.66,.07),.018,.003,BLADE,0xa8a49c,'pelvis',A(0,0,1),sz=.3,layer='shr',k=.003);f.tor((.13+s*.028,1.0,.05),.026,.007,IRON,0x3a3634,'pelvis',R=rot(1.57,0,0),layer='shr',k=.002)
    for i in range(5):f.cap((-.13-.0*i,.93-.035*i,.02),(-.19,.93-.035*i,.02),.0155,.0155,CLOTH,(0xa02020,0x2a3a6a,0xc8a040,0x1a1a1a,0xd8d0c0)[i],'pelvis',layer='spl%d'%(i%2),k=.001)
    for n,s in(('L',-1),('R',1)):
        E,H=J['fa'+n],J['ha'+n];d=f.D['ha'+n];f.ell(H+d*.035,(.02,.045,.038),SKIN,T,'ha'+n,R=axis(d),k=.014)
        for i in range(5):q=H+d*.07+A(0,0,.04-.02*i);m=q+d*.05+A(-s*.005,0,.004);e=m+d*(.3-.03*abs(i-1.5))+A(-s*.05,0,.02*(2-i));f.cap(q,m,.009,.008,SKIN,Dk,'ha'+n,k=.003);f.spike(m-d*.02,e,.0085,.0012,STEEL,0xd8dce0,'ha'+n,A(0,0,1),layer='ndl'+n,k=.001);f.tor(m+d*.01,.0105,.003,GOLD,0xc89a40,'ha'+n,R=axis(d),layer='ndl'+n,k=0)
        for i in range(4):f.tor(E+(H-E)*(.2+.2*i),.03-.002*i,.006,CLOTH,(0xa02020,0x1a1a1a)[i%2],'fa'+n,R=axis(H-E)@rot(.2,0,.1),layer='wr',k=.002)
    for i in range(10):a=U_(0,6.28);f.spot((math.sin(a)*.12,U_(1.0,1.5),math.cos(a)*.1),U_(.03,.07),(0xc8b49c,0x6a5040)[i%2],.4,.4,.8)
    return f

def mute():
    "Немая, as big as a fortress. Here are only her head and the nape: a skull like the prow of a ship, the mouth sewn up, a hole in the cheek where somebody cut her way out"
    f=Fig(149);T,Dk=0x54403c,0x281c1c;J=f.J;man(Fig(1)).w;q0=Fig(1);man(q0);f.J.update(q0.J);f.D.update(q0.D);r=R0(149);U_=lambda a,b:r.uniform(a,b)
    # she looks along z; the neck comes from behind, the body of the sculpture hangs on the breast, the skull on the head, the chin on the jaw
    J['pelvis']=A(0,1.0,-.75);J['spine']=A(0,1.0,-.5);J['chest']=A(0,1.0,-.25);J['neck']=A(0,1.0,.0);J['head']=A(0,1.0,.12);J['jaw']=A(0,.9,.2);c=A(0,1.0,.45)
    f.path([A(0,.98,-.95),A(0,1.0,-.55),A(0,1.0,-.15),A(0,1.0,.15)],[.3,.31,.3,.27],SKIN,T,'chest',k=.06,sx=1.1)
    f.path([A(0,1.02,.1),A(0,1.03,.38),A(0,1.0,.66),A(0,.95,.92),A(0,.9,1.08)],[.3,.29,.22,.15,.09],SKIN,T,'head',k=.08,sx=1.12);f.path([A(0,.86,.1),A(0,.8,.42),A(0,.79,.72),A(0,.82,1.0)],[.22,.2,.15,.08],SKIN,Dk,'jaw',k=.05,sx=1.05)
    for s in(-1,1):
        f.path([A(s*.12,1.2,.1),A(s*.2,1.22,.34),A(s*.17,1.12,.6),A(s*.08,1.02,.86)],[.09,.1,.075,.03],BONE,0x6e5c50,'head',k=.03,layer='brow')
        f.cut('ell',A(s*.25,1.08,.5),(.07,.055,.1),k=.03);f.ell(A(s*.215,1.08,.5),(.05,.042,.07),GLOW,0xffb040,'head',layer='eye',k=0);f.ell(A(s*.268,1.08,.51),(.006,.04,.012),SKIN,0x050202,'head',layer='pup',k=0)
        for j in range(3):q=lambda t,s=s,j=j:A(s*(.16+.07*j+.2*math.sin(t*1.4)),1.2-.06*j+.22*t-.05*j*t,.1-.12*j-.5*t-.1*t*t);horn(f,q,14,.075-.014*j,.006,0x3a2e28,'head',ring=.008)
        f.ell(A(s*.05,.98,1.07),(.022,.016,.03),SKIN,0x140a0a,'head',k=.01)
        for i in range(7):a=i/7;p=A(s*(.3-.03*i),.96-.02*i,.1+.06*i);f.path([p,p+A(s*.05,.02,-.06),p+A(s*.04,.05,-.16)],[.03,.02,.003],HORN,0x4a3c34,'head',layer='chk',k=.01)
        for i in range(8):z=-.9+.13*i;f.path([A(s*.1,1.28,z),A(s*.24,1.2,z-.02),A(s*.33,1.02,z-.03),A(s*.3,.84,z)],[.035,.045,.04,.02],SKIN,(T,Dk)[i%2],'chest',k=.03)
    # the mouth: lips drawn together with ropes as thick as masts
    M=[A(s*x,y,z) for s,x,y,z in((1,.235,.9,.42),(1,.215,.885,.62),(1,.15,.88,.84),(1,.07,.88,1.03),(0,0,.88,1.09),(-1,.07,.88,1.03),(-1,.15,.88,.84),(-1,.215,.885,.62),(-1,.235,.9,.42))]
    for i in range(8):f.cut('cap',M[i],M[i+1],.012,.012,k=.02)
    for i in range(8):
        for t in(.15,.5,.85):p=M[i]+(M[i+1]-M[i])*t;o=p-A(0,p[1],.45);o=A(p[0],0,p[2]-.45);o/=np.linalg.norm(o);p=p+o*.02;f.cap(p+A(0,.05,0),p+A(U_(-.02,.02),-.055,0),.011,.011,LEATHER,0xb09468,'head',layer='rope',k=.002);[f.ell(p+A(0,y,0)-o*.005,(.022,.016,.022),FLESH,0x5a1814,'head',layer='hol',k=.006) for y in(.055,-.06)]
    # the cheek she came out of: an old wound with torn edges, a light in it
    w=A(.245,.95,.3);f.cut('ell',w+A(.03,0,0),(.07,.09,.075),k=.014);f.ell(w-A(.06,0,0),(.04,.08,.065),GLOW,0xff5a20,'head',layer='wnd',k=0);[f.path([w+A(.02,math.sin(a)*.085,math.cos(a)*.072),w+A(.055,math.sin(a)*.1,math.cos(a)*.086),w+A(.06,math.sin(a)*.14,math.cos(a)*.12)],[.02,.014,.004],FLESH,0x8a3a30,'head',layer='wnde',k=.008) for a in np.linspace(0,5.8,11)]
    # a crest of plates down the nape: one can hold on to it
    for i in range(11):z=.3-.118*i;h_=.14+.07*math.sin(i*1.1+1);f.box(A(0,1.28+h_*.45,z),(.018,h_*.6,.055),BONE,(0x8a7860,0x6a5a4a)[i%2],'head' if z>.1 else 'chest',R=rot(-.5,0,0),r=.012,taper=.7,layer='crs%d'%(i%2),k=.012)
    for i in range(44):a=U_(-1.5,1.5);z=U_(-.9,.3);p=A(math.sin(a)*.34,1.0+math.cos(a)*.3,z);f.ell(p,(.035,.014,.045),SCALE,(0x6a5248,0x3c2c2a)[i%2],'chest' if z<.1 else 'head',R=rot(0,0,-a),layer='scl%d'%(i%3),k=.01)
    for i in range(24):a=U_(0,6.28);z=U_(-.9,.9);f.spot((math.sin(a)*.3,1+math.cos(a)*.28,z),U_(.07,.16),(0x8a5a4c,0x1c1414,0x6a6a5a)[i%3],.45,.4,.9)
    return f
