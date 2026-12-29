# ===== the named people of Solvik: every one has a face, hair, height and clothes of their own
from man import *
BLOND,RED,BROWN,DARK,GREY,WHITE,SAND=0xb08a4a,0x8a3c18,0x4e301a,0x1e1510,0x7e7a74,0xc4beb2,0x8a6a40
# ---- a woman's face made the way the warrior woman by the throne has hers (lady.py), in the measures of these bodies; Z: what makes it her own
LIVZ=dict(chin=(-.0915,.0685,.0132,.0108,.0118),jaw=1,cheek=1,full=1,nose=1,tip=0,lip=1,lips=0x8a3a3a,iris=0x3c4c54,brow=0x2e1c13,arch=0,soft=0,smile=0,open=1,lift=0,paint=0,lid=0x8a5a4a,blush=0xb8604a,width=1)
def livface(f,o,P0,r0,Z0):
    Z=dict(LIVZ);Z.update(Z0);S=o.mat;T=o.tone;g=o.head*1.05;c=f.J['head']+A(0,.08,.012);W=Z['width']
    Q=lambda x,y,z:c+A(x*W,y,z)*g;sc=lambda *v:tuple(q*g for q in v)
    e=lambda p,rr,b='head',R=None,k=.02,**q:f.ell(p,sc(*rr),S,T,b,R=R,k=k*g,**q);cp=lambda a,b,r1,r2,k=.012,bn='head',col=T,**q:f.cap(a,b,r1*g,r2*g,S,col,bn,k=k*g,**q)
    e(Q(0,.034,-.016),(.0705*W,.084,.092),k=.03);e(Q(0,.010,.018),(.0590*W,.076,.063),k=.03);e(Q(0,.046,.04),(.049*W,.036,.036),k=.03)# skull, face, forehead
    e(Q(0,-.060,.030),(.036*W,.037,.039),b='jaw',k=.026,layer='jaw');e(Q(0,Z['chin'][0],Z['chin'][1]),Z['chin'][2:],b='jaw',k=.022,layer='jaw')# jaw, chin
    for s in(-1,1):
        cp(Q(s*.0440,-.040,.002),Q(s*.0110,-.0875,.0555),.0140*Z['jaw'],.0104*Z['jaw'],k=.034,bn='jaw',layer='jaw')# the line of the jaw
        cp(Q(s*.0365,-.013,.0590),Q(s*.0555,-.002,.022),.0125*Z['cheek'],.0115*Z['cheek'],k=.028)# cheekbone
        e(Q(s*.0245,-.044,.050),(.0172*Z['full'],.028,.0172*Z['full']),k=.028);e(Q(s*.0475,-.022,.012),(.0115,.032,.032),k=.025)
        cp(Q(s*.012,.0205,.0805),Q(s*.048,.0245,.059),.0068,.0060,k=.014)# brow
        f.cut('ell',Q(s*.0315,.0088,.094),sc(.0180,.0080,.0165),k=.010*g)# socket
        e(Q(s*.0735,-.004,-.006),(.0075,.0265,.0165),R=rot(0,s*.38,s*-.12),k=.008);f.cut('ell',Q(s*.081,-.001,.0),sc(.0045,.0145,.0075),k=.004*g)# ear
        f.spot(Q(s*.044,-.02,.066),.022*g,Z['blush'],.16,.5,.5);f.spot(Q(s*.036,-.004,.08),.008*g,0x7a4a3c,.08,.5,.3)
        if Z['paint']:f.spot(Q(s*.0335,.0165,.082),.0135*g,0x1c0f0c,.6,.5,.3)
    # nose
    e(Q(0,-.040,.066),(.0195,.024,.0195),k=.016);cp(Q(0,.019,.0785),Q(0,-.0275,.0975),.0049*Z['nose'],.0054*Z['nose'],k=.011);e(Q(0,-.0322+Z['tip'],.0985),(.0067*Z['nose'],.0062*Z['nose'],.0074),k=.006)
    for s in(-1,1):
        e(Q(s*.0078,-.0345,.0905),(.0050,.0049,.0063),k=.005);f.cut('ell',Q(s*.0050,-.0402,.0945),sc(.0026,.0022,.0040),k=.002*g);f.spot(Q(s*.0050,-.0392,.0945),.0045*g,0x2a100c,.85,.7,.1)
    # mouth: the mound, the furrow, two lips and the line between them, laid on the curve of the face
    e(Q(0,-.0635,.0675),(.0240,.0185,.0165),k=.016);f.cut('cap',Q(-.009,-.0818,.0925),Q(.009,-.0818,.0925),.004*g,.004*g,k=.012*g)
    xs=np.linspace(-1,1,17);zf=lambda x:.0845-.0075*x*x
    up=[Q(x*.0192,-.0624+Z['smile']*x*x+.0036*math.cos(x*1.57)-.0014*math.exp(-(x/.14)**2),zf(x)) for x in xs];lo=[Q(x*.0175,-.0652+Z['smile']*x*x-.0048*math.cos(x*1.57),zf(x)-.0006) for x in xs];seam=[Q(x*.0192,-.0640+Z['smile']*x*x+.0006*math.cos(x*4.7),zf(x)+.0012) for x in xs]
    f.path(up,[(.0006+.0019*Z['lip']*(1-abs(x)**2.0))*g for x in xs],S,Z['lips'],'head',layer='lip',k=.0024*g);f.path(lo,[(.0006+.0029*Z['lip']*(1-abs(x)**2.0))*g for x in xs],S,Z['lips'],'jaw',layer='lip2',k=.0024*g)
    f.path([q-A(0,0,.0012*g) for q in seam],[(.0006+.0014*(1-abs(x)**3))*g for x in xs],S,_tone(Z['lips'],-.45),'head',layer='lip',k=.0008*g)
    # eyes: the ball, the iris, the pupil, a light lid over each, lashes that sweep out at the corner
    R_=.0137
    for s in(-1,1):
        o_=Q(s*.0312,.0035,.0735);Rl=rot(0,s*.12,s*.16)
        f.ell(o_,sc(R_,R_,R_),HORN,0xe8e2da,'head',layer='eye',k=0);f.ell(o_+A(0,0,R_*.80*g),sc(.0066,.0066,.0038),HORN,Z['iris'],'head',layer='iris',k=0);f.ell(o_+A(0,0,R_*.93*g),sc(.0031,.0031,.0022),HORN,0x040303,'head',layer='pupil',k=0)
        f.cut('ell',o_+Rl@A(s*.0005,.0022,R_*1.02)*g,sc(.0166,.0073*Z['open'],.0125),R=Rl,k=.0008*g)
        rl=R_+.0021;Rd=rot(-.03,0,s*.16);f.dome(o_,sc(rl,rl,rl),.0031*g,S,Z['lid'],'head',R=Rd,t=.0011*g,layer='lid',k=0)
        l=[o_+Rd@A(math.sin(a)*(rl+.0006),.0031,math.cos(a)*(rl+.0006))*g for a in np.linspace(-1.12,1.12,19)];f.path(l,[(.0005+.0004*math.sin((i+1)/20*math.pi))*g for i in range(19)],HAIR,0x0c0706,'head',layer='lash',k=.0006*g)
        for i in range(11):a=-.95+i*.19;p=o_+Rd@A(math.sin(a)*(rl+.0008),.0031,math.cos(a)*(rl+.0008))*g;q=p+Rd@A(math.sin(a)*.0030+s*.0012*(i/10),.0016,math.cos(a)*.0040)*g;f.cap(p,q,.0006*g,.00035*g,HAIR,0x0c0706,'head',layer='lash',k=.0008*g)
        for t in np.linspace(-1,1,11):f.spot(o_+Rl@A(t*.0175,.0068*(1-t*t)**.5+.0012,R_-.0045*t*t)*g,.006*g,0x2a1512,.35,.6,.6)
    # brows: thin arcs above the eyes, fuller at the inner end
    P_=[(x,y+Z['lift']+Z['arch']*math.sin(i*.785)+Z['soft']*(1-i/2)) for i,(x,y) in enumerate([(.0095,.0098),(.020,.0138),(.032,.0184),(.043,.0208),(.0535,.0180)])]
    for s in(-1,1):
        pts=[];ws=[]
        for i,t in enumerate(np.linspace(0,4,22)):
            x=np.interp(t,range(5),[a for a,_ in P_]);y=np.interp(t,range(5),[b for _,b in P_]);z=.0878-(x-.012)*.605
            pts.append(Q(s*x,y+.003,z));ws.append((.0006+.0012*math.sin(min(1,(1-i/22)*1.25)*1.57)*(.6+.4*min(1,i/5)))*g)
        f.path(pts,ws,HAIR,Z['brow'],'head',layer='brow',k=.002*g)
    return
def visage(f,o,hair=BROWN,cut='short',beard='',brow=1.,jw=1.,nose=1.,eye=0x4a5a5e,big=1.,lips=1.,old=0,fem=0,blind=0,k=1.,liv=None):
    S=o.mat;T=o.tone;dk=o.dark;h=o.head;c=f.J['head']+A(0,.075,.01);P=lambda x,y,z:c+A(x,y,z)*h;r=lambda *v:tuple(q*h for q in v)
    hd=lambda *a,**q:f.ell(*a,'head',**q)
    if liv is not None:livface(f,o,P,r,liv)
    else:
     hd(P(0,.036,-.018),r(.077,.09,.097),S,T,k=.03);hd(P(0,-.012,.026),r(.0665,.076,.066),S,T,k=.035)
     f.ell(P(0,-.062,.03),r(.054*jw,.046,.05),S,T,'jaw',layer='jaw',k=.035);f.ell(P(0,-.1,.066-.004*fem),r(.024*jw,.0175,.019),S,T,'jaw',layer='jaw',k=.03)
     hd(P(0,.03,.072),r(.052,.012*brow,.016),S,T,k=.024)# brow ridge
     f.cap(P(0,.026,.084),P(0,-.014,.1),.0088*h*nose**.5,.0105*h*nose**.5,S,T,'head',k=.014);hd(P(0,-.019,.102+.004*(nose-1)),r(.0125*nose,.0105*nose,.0115*nose),S,T,k=.008)
     for s in(-1,1):
         hd(P(s*.0125*nose,-.024,.092),r(.0068*nose,.0062,.008),S,T,k=.005);f.cut('ell',P(s*.0062*nose,-.0305,.099),r(.0034,.003,.0045),k=.003)
         hd(P(s*.044,-.013,.062),r(.026,.019,.026),S,T,k=.024);hd(P(s*.035*jw**.5,-.048,.052),r(.0215-.002*fem,.026,.0225-.002*fem),S,T,k=.03)
         f.cut('ell',P(s*.0305,.0045,.0945),r(.0185,.0115,.0165),k=.012*h)
         b=big;hd(P(s*.0305,.0035,.0775),r(.0138*b,.0132*b,.0132*b),HORN,0xe6e0d4,layer='eye',k=0)
         if blind:hd(P(s*.0305,.0025,.0762+.0132*b),r(.0066*b,.0066*b,.0024),HORN,0xc8ccd0,layer='iris',k=0)
         else:hd(P(s*.0302,.0028,.0762+.0132*b),r(.0066*b,.0066*b,.0024),HORN,eye,layer='iris',k=0);hd(P(s*.0301,.0028,.0779+.0132*b),r(.0033*b,.0033*b,.0015),HORN,0x0c0a08,layer='pupil',k=0)
         lid=[P(s*.0145,.0035,.087),P(s*.022,.0098*b,.0896),P(s*.032,.0112*b,.09),P(s*.041,.0088*b,.0855),P(s*.0475,.002,.0785)];f.path(lid,[.0032*h,.004*h,.0042*h,.004*h,.0032*h],S,dk if not fem else 0x6a4436,'head',layer='lid',k=.003)
         if fem:f.path([P(s*.016,.006,.0885),P(s*.026,.0125*b,.0912),P(s*.037,.0128*b,.0905),P(s*.0485,.0062,.0815)],[.0009*h,.0014*h,.0014*h,.0019*h],HAIR,0x3a2a20,'head',layer='lash',k=.002)
         f.path([P(s*.0145,.002,.0868),P(s*.024,-.0075*b,.0882),P(s*.036,-.0078*b,.086),P(s*.0475,.001,.078)],[.003*h]*4,S,T,'head',layer='lid2',k=.004)
         w=.0052*brow*(.62 if fem else 1);f.path([P(s*.013,.0235,.0915),P(s*.027,.029+.003*fem,.0915),P(s*.042,.0275+.002*fem,.0845),P(s*.053,.019,.074)],[w*h,w*1.12*h,w*.9*h,w*.35*h],S,hair if beard!='w' else GREY,'head',layer='brow',k=.004)
         hd(P(s*.0775,.0,-.008),r(.0088,.0265,.0175),S,T,R=rot(0,s*.35,s*-.12),k=.01);f.cut('ell',P(s*.0855,.002,.0),r(.0055,.0145,.008),k=.005)
         if old:
             f.path([P(s*.017,-.018,.099),P(s*.031,-.036,.09),P(s*.034,-.056,.082)],[.0026,.003,.0016],S,dk,'head',layer='fold',k=.004)
             f.cap(P(s*.02,-.013,.091),P(s*.044,-.0145,.08),.0042,.0028,S,dk,'head',layer='bag',k=.006)
     if old:
         for i in range(3):f.path([P((j-2)*.016,.047+i*.012-.0012*(j-2)**2,.0815-.0034*(j-2)**2-i*.0065) for j in range(5)],[.001,.0022,.0024,.0022,.001],S,dk,'head',layer='wr',k=.003)
     lc=(0xa45e50 if fem else 0x96645a) if not old else 0x966a5c;q=lips*.86
     f.path([P(-.0255,-.0588,.0785),P(-.010,-.0553,.0895),P(0,-.0568,.0915),P(.010,-.0553,.0895),P(.0255,-.0588,.0785)],[.0014*h,.0032*q*h,.003*q*h,.0032*q*h,.0014*h],S,lc,'head',layer='lip',k=.003)
     f.path([P(-.0225,-.0607,.079),P(-.008,-.0642,.0885),P(.008,-.0642,.0885),P(.0225,-.0607,.079)],[.0016*h,.0039*q*h,.0039*q*h,.0016*h],S,lc,'jaw',layer='lip2',k=.003);f.spot(P(0,-.0605,.092),.016*h,0x5a2c24,.35,.6,.2)
     if fem:
         for s in(-1,1):f.spot(P(s*.045,-.02,.078),.026*h,0xc06a54,.3,.6,.5)
    H=lambda *a,b='head',layer='hair',**q:f.ell(*a,HAIR,hair,b,layer=layer,**q)
    # ---- the beard
    if beard and beard!='w':
        B=lambda *a,**q:f.ell(*a,HAIR,hair,'jaw',layer='beard',**q)
        if beard=='stub':
            for x in(-.04,-.02,0,.02,.04):f.spot(P(x,-.085,.075-abs(x)*.5),.03*h,hair,.45,.9,.9)
        if beard in('full','long','fork','braid','round'):
            B(P(0,-.086,.048),r(.058*jw,.04,.044),k=.025);[B(P(s*.052,-.045,.022),r(.02,.045,.03),k=.02) for s in(-1,1)];f.cut('ell',P(0,-.0585,.1),r(.0225,.0125,.016),layer='beard',k=.005);f.cut('ell',P(0,-.02,.09),r(.052,.034,.05),layer='beard',k=.008)
        if beard=='long':f.path([P(0,-.1,.066),P(0,-.16,.074),P(0,-.225,.066)],[.045,.036,.01],HAIR,hair,'jaw',layer='beard',k=.03)
        if beard=='round':B(P(0,-.115,.06),r(.055,.045,.04),k=.03)
        if beard=='fork':[f.path([P(s*.014,-.105,.07),P(s*.026,-.15,.078),P(s*.022,-.19,.074)],[.024,.017,.007],HAIR,hair,'jaw',layer='beard',k=.014) for s in(-1,1)]
        if beard=='braid':f.path([P(0,-.1,.072),P(0,-.135,.082),P(0,-.17,.082),P(0,-.21,.078)],[.03,.019,.015,.01],HAIR,hair,'jaw',layer='beard',k=.016);f.tor(P(0,-.155,.082),.017,.005,GOLD,0xb08a3a,'jaw',layer='ring',k=0)
        if beard=='goat':B(P(0,-.108,.07),r(.02,.03,.018),k=.012)
        if beard in('full','long','fork','braid','round','goat','must'):
            m=1.35 if beard=='must' else 1;[f.path([P(s*.002,-.0445,.1),P(s*.017*m,-.049,.0955),P(s*.034*m,-.062*(1+.12*(m>1)),.081)],[.0062*h*m,.0068*h*m,.003*h],HAIR,hair,'head',layer='must',k=.005) for s in(-1,1)]
    # ---- the hair: a cap that follows the skull, cut away from the face, then what hangs
    def cap(up=1.,low=-.03,z=0.,fr=.07):
        H(P(0,.044,-.022),r(.086*up,.093*up,.1*up),k=.01);f.cut('ell',P(0,-.03,.088+z),r(.07,.094,.074),layer='hair',k=.012);f.cut('box',P(0,low-.2,0),(.3,.2*h,.3),layer='hair',k=.012)
    if cut=='short':cap(1,-.02)
    if cut=='crop':cap(.955,.0)
    if cut=='messy':
        cap(1.03,-.045);rr=np.random.RandomState(5)
        for i in range(12):a=i*.52;p=P(math.sin(a)*.062,.085+rr.rand()*.03,-.02+math.cos(a)*.07);f.cap(p,p+A(math.sin(a)*.02+.01,.005,math.cos(a)*.03)*h,.018*h,.004,HAIR,hair,'head',layer='hair',k=.016)
    if cut=='fringe':cap(1.03,-.05);f.path([P(-.05,.06,.066),P(0,.05,.09),P(.052,.05,.066)],[.018,.017,.015],HAIR,hair,'head',layer='hair',k=.014)
    if cut=='mane':
        cap(1.05,-.075);H(P(0,-.05,-.06),r(.082,.085,.05),k=.03);[f.path([P(s*.07,.0,-.02),P(s*.08,-.08,-.02),P(s*.078,-.15,-.01)],[.024,.026,.01],HAIR,hair,'head',layer='hair',k=.02) for s in(-1,1)]
    if cut=='tail':cap(1,-.04);f.path([P(0,.03,-.115),P(0,-.04,-.145),P(0,-.13,-.13)],[.026,.025,.008],HAIR,hair,'head',layer='hair',k=.02);f.tor(P(0,.025,-.122),.022,.006,LEATHER,0x3a2216,'head',R=rot(.5,0,0),layer='tie',k=0)
    if cut=='ring':# only what is left around the ears
        H(P(0,.005,-.026),r(.086,.052,.094),k=.01);f.cut('ell',P(0,-.03,.075),r(.09,.12,.085),layer='hair',k=.01);f.cut('ell',P(0,.075,.0),r(.07,.055,.085),layer='hair',k=.01);f.spot(P(0,.12,0),.06*h,T,.3,.35,.1)
    if cut=='under':# what shows from under a kerchief or a hood
        [f.path([P(s*.004,.082,.071),P(s*.04,.06,.064),P(s*.068,.01,.026),P(s*.066,-.03,-.01)],[.011,.013,.012,.006],HAIR,hair,'head',layer='hair',k=.01) for s in(-1,1)]
    if cut in('part','bun','twin','plait','loose'):
        H(P(0,.05,-.02),r(.066,.088,.098),k=.01)
        for s in(-1,1):H(P(s*.03,.05,-.012),r(.06,.086,.096),R=rot(0,0,s*-.12),k=.004,layer='hair')
        H(P(0,.02,-.045),r(.082,.085,.078),k=.012);f.cut('ell',P(0,-.032,.09),r(.066,.097,.074),layer='hair',k=.01);f.cut('box',P(0,-.27,0),(.3,.2*h,.3),layer='hair',k=.012)
        [f.path([P(s*.012,.09,.066),P(s*.05,.055,.056),P(s*.071,.0,.02),P(s*.066,-.035,-.025)],[.011,.016,.016,.012],HAIR,hair,'head',layer='hair',k=.012) for s in(-1,1)]
    if cut=='bun':H(P(0,.045,-.125),r(.042,.04,.034),k=.008);f.tor(P(0,.045,-.112),.03,.0065,LCLOTH,0x8a2a22,'head',R=rot(1.4,0,0),layer='tie',k=0)
    def plait(p0,p1,p2,b,r0=.017,n=7):
        pts=[p0*(1-t)**2+p1*2*t*(1-t)+p2*t*t for t in np.linspace(0,1,n*2+1)]
        for i in range(n):f.ell(pts[i*2+1],(r0*(1-.35*i/n),np.linalg.norm(pts[1]-pts[0])*1.25,r0*.9*(1-.35*i/n)),HAIR,hair,b,layer='plait'+str(i%2),R=axis(pts[i*2+2]-pts[i*2])@rot(0,0,.35*(-1)**i),k=.004)
        f.cap(pts[-1],pts[-1]+A(0,-.035,0),.012,.004,HAIR,hair,b,layer='plait0',k=.006);f.tor(pts[-1],.0115,.004,LCLOTH,0x9a2a22,b,layer='tie',k=0)
    if cut=='plait':plait(P(0,-.03,-.105),P(0,-.16,-.15),A(0,1.3,-.17),'neck',.022)
    if cut=='twin':[plait(P(s*.07,-.045,-.01),P(s*.1,-.17,.03),A(s*.085,1.31,.125),'neck' if 0 else 'chest',.017) for s in(-1,1)]
    if cut=='loose':H(P(0,-.05,-.075),r(.085,.12,.045),k=.03);f.path([P(0,-.1,-.09),P(0,-.2,-.11),P(0,-.29,-.115)],[.055,.05,.02],HAIR,hair,'neck',layer='hair2',k=.03,sx=1.35)
    return P,r
def dressed(f,o,shirt,pants,belt=0x4a3220,boots=0x3a2a1c,sleeve=.85,tunic=.78,trim=None):
    "a shirt that falls over the hips, trousers, boots"
    J=f.J;w=max(.92,o.w);r1=.152*w;r0=(.215+(.78-tunic)*.16)*w
    wear(f,['spine','chest'],.014,LCLOTH,shirt,'shirt');f.cut('ell',(0,1.56,.03),(.075,.085,.07),layer='shirt',k=.005)
    f.cap((0,1.0,0),(0,1.12,0),.132*w,.122*w,LCLOTH,shirt,'pelvis',layer='shirt',b1='spine',ya=1.02,yb=1.12,sx=1.12,sz=.92,k=.04)
    skirt(f,tunic-.03,1.03,r0,r1,LCLOTH,shirt,'tail',t=.011,sz=.86)
    for i in range(9):a=i/9*6.2832+.35;f.cap((math.sin(a)*r1*.98,.97,math.cos(a)*r1*.84),(math.sin(a)*r0,tunic-.02,math.cos(a)*r0*.86),.004,.017,LCLOTH,shirt,'pelvis',layer='tail',b1='skirt',ya=.92,yb=tunic,k=.03)
    for s in(-1,1):f.ell((s*.072*w,.935,-.07),(.1*w,.105,.088),LCLOTH,shirt,'pelvis',layer='tail',k=.045)
    if trim:ring(f,(0,tunic+.012,0),r0*1.03,r0*.89,.017,LCLOTH,trim,'pelvis',layer='trim',n=20,k=.003)
    for n in'LR':
        wear(f,['ua'+n,'fa'+n],.0095,LCLOTH,shirt,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*.3*sleeve/.55,-d,.003,10)
    wear(f,['thL','thR','shL','shR'],.009,LCLOTH,pants,'pants',k=.035);f.cap((-.07*w,.9,0),(.07*w,.9,0),.1,.1,LCLOTH,pants,'pelvis',layer='pants',k=.04,sz=.95);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    for n in'LR':wear(f,['sh'+n,'ft'+n],.012,LEATHER,boots,'boot'+n);hem(f,'boot'+n,J['sh'+n]+A(0,-.2,0),(0,-1,0),.004,6);ring(f,J['sh'+n]+A(0,-.205,-.005),.058*o.leg,.062*o.leg,.007,LEATHER,0x2a1c12,'sh'+n,layer='cuff'+n)
    ring(f,(0,1.035,0),r1*1.03,r1*.9,.0135,LEATHER,belt,'pelvis');f.box((0,1.035,r1*.9+.008),(.022,.02,.006),GOLD,0x9a7a3a,'pelvis',layer='buckle',r=.004,k=0)
def scarf(f,o,P,r,col,tie=1,down=0):
    "a kerchief that lies on the head: the face stays open, a corner hangs behind"
    f.ell(P(0,.042,-.024),r(.092,.099,.106),LCLOTH,col,'head',layer='scarf',k=.01);f.cut('ell',P(0,-.03,.1),r(.076,.108,.082),layer='scarf',k=.006);f.cut('box',P(0,-.255-down,0),(.3,.2,.3),layer='scarf',k=.006)
    f.path([P(0,-.02,-.115),P(0,-.09,-.13),P(0,-.15,-.12)],[.04,.03,.008],LCLOTH,col,'head',layer='scarf',k=.02,sx=1.3,sz=.5)
    if tie:f.ell(P(0,-.03,-.13),r(.022,.016,.014),LCLOTH,col,'head',layer='scarf',k=.004)
def hood(f,o,P,r,col):
    f.ell(P(0,.036,-.035),r(.108,.12,.118),LCLOTH,col,'head',layer='hood',k=.01);f.ell(P(0,-.085,-.03),r(.098,.07,.09),LCLOTH,col,'neck',layer='hood',k=.03);f.cut('ell',P(0,-.02,.102),r(.074,.108,.1),layer='hood',k=.008);f.path([P(-.075,-.08,.04),P(-.084,.02,.045),P(-.055,.1,.045),P(0,.128,.048),P(.055,.1,.045),P(.084,.02,.045),P(.075,-.08,.04)],[.009]*7,LCLOTH,col,'head',layer='hood',k=.008)
def shoulders(f,col,mat=LCLOTH,y=1.36,layer='shawl',t=.02,front=1):
    "a shawl or a fur over the shoulders"
    J=f.J;f.cap((-.155,1.452,-.02),(.155,1.452,-.02),.092,.092,mat,col,'chest',layer=layer,k=.04,sz=.98);f.ell((0,1.43,-.01),(.17,.1,.125),mat,col,'chest',layer=layer,k=.04)
    f.cut('ell',(0,1.56,.045),(.07,.085,.075),layer=layer,k=.008);f.cut('box',(0,y-.3,0),(.5,.3,.4),layer=layer,k=.01)
def cloak(f,col,y0=.16,fur=0):
    "a cloak down the back"
    for i in range(7):
        a=(i-3)*.4;x=math.sin(a)*.2;z=-.075-math.cos(a)*.075;f.path([(x*.8,1.44,z*.85),(x*1.02,1.1,z*1.12),(x*1.25,.65,z*1.35),(x*1.4,y0,z*1.5)],[.032,.036,.04,.036],LCLOTH,col,'chest',layer='cloak',k=.03,sz=.42)
    if fur:
        for i in range(11):
            a=(i-5)*.5;f.ell((math.sin(a)*.165,1.475-.018*math.cos(a),-.02-math.cos(a)*.1),(.072,.058,.066),WOOL,fur,'chest',layer='fur',k=.025)
def bust(f,o,z=.0,s=1.):
    [f.ell((q*.066,1.31,.088+z),(.058*s,.056*s,.045*s),o.mat,o.tone,'chest',k=.035) for q in(-1,1)];[f.ell((q*.08,.93,-.01),(.085,.1,.09),o.mat,o.tone,'pelvis',k=.05) for q in(-1,1)]
def gown(f,o,dress,y0=.1,r0=.3,sleeve=.5,belt=0x5a3a22,boots=0x3a2a1c,neck=.0,trim=None):
    J=f.J;wear(f,['pelvis','spine','chest'],.013,LCLOTH,dress,'shirt');f.cut('ell',(0,1.565,.05),(.068,.09+neck,.07),layer='shirt',k=.005)
    skirt(f,y0,1.03,r0,.145,LCLOTH,dress,'skirt',t=.01,sz=.84);n_=11
    for i in range(n_):a=i/n_*6.2832+.2;f.cap((math.sin(a)*.14,.98,math.cos(a)*.118),(math.sin(a)*r0*.985,y0+.02,math.cos(a)*r0*.84*.985),.004,.02,LCLOTH,dress,'pelvis',layer='skirt',b1='skirt',ya=.85,yb=y0+.05,k=.03)
    if trim:ring(f,(0,y0+.04,0),r0*1.01,r0*.84*1.02,.017,LCLOTH,trim,'pelvis',layer='trim',n=22,k=.004)
    for n in'LR':
        wear(f,['ua'+n,'fa'+n],.013,LCLOTH,dress,'sl'+n);d=f.D['ua'+n];hem(f,'sl'+n,J['ua'+n]+d*sleeve,-d,.003,10);wear(f,['ft'+n,'sh'+n],.012,LEATHER,boots,'boot'+n);hem(f,'boot'+n,J['sh'+n]+A(0,-.22,0),(0,-1,0),.004,6)
    ring(f,(0,1.045,0),.146*max(1,o.w),.113*max(1,o.w),.011,LEATHER,belt,'pelvis')
def apron(f,col,y0=.3,y1=1.02,bib=0,mat=LCLOTH,w=.17,r0=.31,z=.9,rt=.166):
    skirt(f,y0,y1,r0,max(.166,rt),mat,col,'apron',t=.008,sz=z);f.ell((0,min(.8,y1-.18),r0*.5),(r0*.68,.21,r0*.42),mat,col,'pelvis',layer='apron',k=.05,b1='skirt',ya=.95,yb=.6);f.cut('box',(0,y0+.3,-.24),(.6,.6,.27),layer='apron',k=.004)
    if bib:
        wear(f,['pelvis','spine','chest'],.024,mat,col,'bib');f.cut('box',(0,1.2,-.27),(.6,.9,.3),layer='bib',k=.004);[f.cut('box',(q*.42,1.2,0),(.3,.9,.6),layer='bib',k=.012) for q in(-1,1)];f.cut('box',(0,1.68,0),(.6,.3,.6),layer='bib',k=.01);f.cut('box',(0,.7,0),(.6,.3,.6),layer='bib',k=.004);[f.path([(q*.1,1.36,.115),(q*.105,1.47,.04),(q*.07,1.47,-.09)],[.0125]*3,LEATHER,0x3a2618,'chest',layer='strap',k=.004) for q in(-1,1)]
def pouch(f,x,y=.95,col=0x5a3a20,s=1.):f.ell((x,y-.03,.075),(.045*s,.055*s,.03*s),LEATHER,col,'pelvis',layer='pouch',k=.004);f.box((x,y+.0,.09),(.04*s,.018*s,.022*s),LEATHER,col,'pelvis',layer='flap',r=.008,k=.004)
def knife(f,x):f.cap((x,1.0,.06),(x*1.12,.84,.075),.014,.008,LEATHER,0x2e1c10,'pelvis',layer='sheath',k=.003,sz=.6);f.cap((x*.98,1.01,.06),(x*.93,1.08,.055),.0095,.011,WOOD,0x6a4424,'pelvis',layer='haft',k=.002)
def brooch(f,x,y,z,col=0xb08a3a,s=1.):f.ell((x,y,z),(.017*s,.017*s,.007),GOLD,col,'chest',layer='brooch',k=0);f.tor((x,y,z+.003),.015*s,.0035,GOLD,col,'chest',R=rot(1.57,0,0),layer='brooch',k=.001)
def fist(f):
    "both hands closed: they were made to hold a haft"
    for n,s in(('L',-1),('R',1)):
        pass
def body(seed,**q):
    f=Fig(seed);d=dict(mat=LSKIN,tone=0xbc8e70,dark=0x9a6a54,nohead=1,gaunt=0,claws=0,arm=1.,w=1.,spread=.55,sh=.93);d.update(q);return f,man(f,**d)
PALE,FAIR,WARM,TAN,OLD=dict(tone=0xd0a68c,dark=0xa87a66),dict(tone=0xc49878,dark=0x9c6e58),dict(tone=0xb4845f,dark=0x8e6048),dict(tone=0xa06f4e,dark=0x7c503a),dict(tone=0xb89078,dark=0x906654)
def woman(seed,**q):d=dict(arm=.72,w=.86,sh=.84,b=.68,leg=.92,feet=.88,hands=.86,head=.95);d.update(q);f,o=body(seed,**d);return f,o
def fur_vest(f,col):
    wear(f,['spine','chest'],.034,WOOL,col,'vest');f.cut('ell',(0,1.4,.17),(.062,.4,.12),layer='vest',k=.01);f.cut('ell',(0,1.56,.03),(.085,.09,.09),layer='vest',k=.01)
# ---- the furs of the north: tufts of pelt laid round the neck and shoulders, on the tops of the boots, a short mantle on the back
def _tone(col,d):
    r,g,b=(col>>16)&255,(col>>8)&255,col&255;f=lambda v:max(0,min(255,int(v*(1+d))));return (f(r)<<16)|(f(g)<<8)|f(b)
def fur_collar(f,col,s=1.,y=1.462,open_=.42,back=1.):
    "a ring of pelt round the neck, thick at the back, open at the throat: a soft core and clumps of hair lying outwards and down"
    R=np.random.RandomState(col%997+int(s*100))
    for ring_,(rx,rz,yy,sz) in enumerate(((.17*s,.13*s,y,1.),(.138*s,.108*s,y+.032*s,.82))):
        n=20
        for i in range(n):
            a=i/n*6.2832
            if abs(math.atan2(math.sin(a),math.cos(a)))<open_*(1.15 if ring_ else 1):continue
            bk=1+.32*back*max(0,-math.cos(a));x=math.sin(a)*rx;z=math.cos(a)*rz-.02
            q=R.uniform(.9,1.1)*s*sz*bk;f.ell((x,yy+R.uniform(-.01,.01)*s,z),(.048*q,.038*q,.044*q),HAIR,_tone(col,R.uniform(-.12,.1)),'chest',R=rot(R.uniform(-.3,.3),a,R.uniform(-.25,.25)),layer='fur'+str(ring_),k=.024)
    for i in range(34):
        a=i/34*6.2832+R.uniform(-.07,.07)
        if abs(math.atan2(math.sin(a),math.cos(a)))<open_*.95:continue
        bk=1+.32*back*max(0,-math.cos(a));x=math.sin(a)*.19*s;z=math.cos(a)*.148*s-.02
        o_=A(math.sin(a)*.8,-.6-R.uniform(0,.3),math.cos(a)*.65);o_=o_/np.linalg.norm(o_);ln=R.uniform(.028,.04)*s*bk
        f.ell(A(x,y-.012*s,z)+o_*ln*.6,(.02*s*bk,ln,.014*s),HAIR,_tone(col,R.uniform(-.2,.14)),'chest',R=axis(o_)@rot(0,R.uniform(-.4,.4),0),layer='clump'+str(i%3),k=.014)
def fur_mantle(f,col,s=1.,y1=1.08):
    "a short mantle of pelt on the back and the shoulders, its edge ragged"
    shoulders(f,col,mat=WOOL,y=y1+.28,layer='mantle',t=.03);R=np.random.RandomState(col%991+7)
    for i in range(15):
        a=(i-7)/7*1.9;x=math.sin(a)*.19*s;z=-.02-math.cos(a)*.13*s;f.ell((x,y1+.26+R.uniform(-.02,.02),z*1.05),(.045,.06,.04),WOOL,_tone(col,R.uniform(-.12,.12)),'chest',layer='mantle2',k=.02)
    fur_collar(f,col,s*1.02)
def fur_boots(f,o,col):
    "pelt wrapped over the tops of the boots, its hair hanging over the leather"
    R=np.random.RandomState(col%983+3)
    for n in'LR':
        c=f.J['sh'+n]+A(0,-.17,0);lg=o.leg
        for i in range(10):
            a=i/10*6.2832;f.ell(c+A(math.sin(a)*.058*lg,R.uniform(-.01,.01),math.cos(a)*.062*lg),(.03,.034,.027),HAIR,_tone(col,R.uniform(-.12,.1)),'sh'+n,layer='bfur'+n,k=.016)
        for i in range(12):
            a=i/12*6.2832+R.uniform(-.1,.1);d=A(math.sin(a)*.45,-1,math.cos(a)*.45);d=d/np.linalg.norm(d);ln=R.uniform(.024,.034)
            f.ell(c+A(math.sin(a)*.07*lg,-.01,math.cos(a)*.074*lg)+d*ln*.6,(.016,ln,.011),HAIR,_tone(col,R.uniform(-.2,.14)),'sh'+n,R=axis(d),layer='btuft'+n,k=.01)
# ---- men
def eirik():
    f,o=body(31,**FAIR,w=.98,arm=1.12,grip=1,leg=1.02,head=.98);dressed(f,o,0xa8997c,0x4c443c,belt=0x4a2e1a,tunic=.74);apron(f,0x4e3018,y0=.52,bib=1,mat=LEATHER,r0=.285,rt=.172)
    visage(f,o,SAND,'messy','stub',brow=1.05,jw=.96,eye=0x4a7488);knife(f,.13);fur_boots(f,o,0x6a5038);return f
def ulf():
    f,o=body(32,**TAN,w=1.2,arm=1.4,belly=.05,leg=1.12,b=1.2,hands=1.12);dressed(f,o,0x6a5e50,0x3a3430,tunic=.72,sleeve=.4);apron(f,0x382314,y0=.42,bib=1,mat=LEATHER,r0=.35,rt=.212)
    visage(f,o,GREY,'ring','round',brow=1.4,jw=1.12,nose=1.25,old=1,eye=0x4a4038);pouch(f,-.16);fur_collar(f,0x3a2c20,1.12);fur_boots(f,o,0x3a2c20);return f
def eyvind():
    f,o=body(33,**TAN,w=.98,arm=1.);dressed(f,o,0x3a5a70,0x5a5044,tunic=.7,boots=0x2a221c);visage(f,o,BLOND,'mane','full',brow=1.1,eye=0x5a8298);f.path([(-.17,1.5,.02),(-.05,1.3,.13),(.12,1.08,.12)],[.018]*3,LCLOTH,0xa89a78,'chest',layer='rope',k=.006,b1='spine',ya=1.2,yb=1.08);knife(f,-.13);fur_mantle(f,0x7a7a72);fur_boots(f,o,0x5a5048);return f
def torstein():
    f,o=body(34,**OLD,w=.95,arm=.92,b=.9,hd=(0,-.012,.03));dressed(f,o,0x8a7a5c,0x4a4238,tunic=.6);visage(f,o,WHITE,'ring','long',brow=1.5,jw=.98,nose=1.25,old=1,eye=0x6a8290);apron(f,0x6a4a2c,y0=.55,mat=LEATHER,r0=.285,rt=.17);pouch(f,.15,col=0x7a5430);fur_mantle(f,0xc8c0b0,.98);fur_boots(f,o,0x8a8070);return f
def kari():
    f,o=body(35,**PALE,w=.88,arm=.92,b=.85,head=1.04);dressed(f,o,0x7a4030,0x4a4640,tunic=.7,sleeve=.5);apron(f,0x46301e,y0=.5,bib=1,mat=LEATHER,r0=.27,rt=.165);visage(f,o,RED,'fringe','',brow=.9,jw=.92,eye=0x5a7a4a,big=1.08);fur_boots(f,o,0x5a4030);return f
def brand():
    f,o=body(36,**WARM,w=1.16,arm=1.3,b=1.12,leg=1.1);dressed(f,o,0x7a2e22,0x40382e,tunic=.7);fur_vest(f,0x4a3626);visage(f,o,RED,'mane','braid',brow=1.35,jw=1.1,nose=1.15,eye=0x4a6a5a);f.cap((-.17,1.12,-.05),(-.2,.74,-.02),.013,.012,WOOD,0x6a4424,'pelvis',layer='axe',k=0);f.box((-.225,1.06,-.045),(.045,.045,.01),STEEL,0x9a9ea6,'pelvis',layer='axeh',r=.004,k=0);fur_collar(f,0x4a3626,1.15);fur_boots(f,o,0x4a3626);return f
def hakon():
    f,o=body(37,**WARM,w=1.08,arm=1.08,belly=.07,b=1.05);dressed(f,o,0x5a4a34,0x3a322a,tunic=.68);apron(f,0x7a4a26,y0=.4,bib=1,mat=LEATHER,r0=.33,rt=.19);visage(f,o,DARK,'crop','must',brow=1.25,jw=1.08,nose=1.2,eye=0x3a2c20);pouch(f,.17);knife(f,-.15);fur_collar(f,0x5a4228,1.08);fur_boots(f,o,0x5a4228);return f
def gunnar():
    f,o=body(38,**FAIR,w=1.08,arm=1.08,b=1.05);dressed(f,o,0x2c3a66,0x2a2a34,belt=0x2a1a10,tunic=.5,boots=0x201814,trim=0xb8903c);cloak(f,0x1c2444);fur_collar(f,0x8a8078,1.12,open_=.36);visage(f,o,DARK,'mane','fork',brow=1.2,jw=1.04,nose=1.1,eye=0x7a8a92)
    c=f.J['head']+A(0,.075,.01);ring(f,c+A(0,.055,-.018),.094,.107,.0075,GOLD,0xb8903c,'head',layer='crown',n=18);brooch(f,-.1,1.43,.105,s=1.4);brooch(f,.1,1.43,.105,s=1.4);f.path([(-.1,1.43,.112),(0,1.395,.135),(.1,1.43,.112)],[.0055]*3,GOLD,0xb8903c,'chest',layer='chain',k=.001);ring(f,(0,1.0,0),.172,.135,.016,LEATHER,0x3a2214,'pelvis',layer='belt2');f.ell((0,1.0,.14),(.03,.024,.01),GOLD,0xb8903c,'pelvis',layer='buckle',k=0);fur_boots(f,o,0x8a8078);return f
def bjorn():
    f,o=body(39,**FAIR,w=.97,arm=.95);dressed(f,o,0x8a8468,0x5a5040,tunic=.66);fur_vest(f,0xb0a48c);v=visage(f,o,SAND,'short','goat',brow=1.,eye=0x5a6a44,nose=1.1);P,r=v;f.dome(P(0,.05,-.015),r(.098,.09,.112),.12,WOOL,0x6a5a44,'head',layer='hat',t=.014);fur_boots(f,o,0xb0a48c);return f
def geir():
    f,o=body(40,**TAN,w=1.,arm=1.05,b=.95);dressed(f,o,0x4a5230,0x3a3226,tunic=.62,boots=0x2c2016);P,r=visage(f,o,BROWN,'tail','full',brow=1.15,jw=1.,nose=1.05,eye=0x4a5a3a);shoulders(f,0x3c4428,y=1.33)
    f.cap((.13,1.5,-.13),(-.1,1.02,-.14),.045,.036,LEATHER,0x4a2e1a,'chest',layer='quiver',k=0);[f.cap((.13+i*.012-.02,1.5+.0,-.13-(i%2)*.02),(.165+i*.014-.02,1.62,-.13-(i%2)*.02),.0075,.0075,WOOD,0x8a6a40,'chest',layer='arr',k=0) for i in range(4)];[f.ell((.163+i*.014-.02,1.6,-.13-(i%2)*.02),(.014,.03,.0085),LCLOTH,[0xc8c0b0,0x8a2a20][i%2],'chest',layer='fl',k=0) for i in range(4)];f.path([(.14,1.47,.05),(0,1.28,.135),(-.15,1.1,.07)],[.011]*3,LEATHER,0x3a2414,'chest',layer='strap',k=.004,b1='spine',ya=1.22,yb=1.1);fur_collar(f,0x8a8a80,1.04);fur_boots(f,o,0x6a6a60);return f
def arne():
    f,o=body(41,**PALE,w=.9,arm=.8,b=.72,head=1.24,hands=.95,sh=.88);dressed(f,o,0x3e6a4e,0x5a4a3a,tunic=.7);visage(f,o,DARK,'fringe','',brow=.75,jw=.86,nose=.85,big=1.18,eye=0x4a3424);fur_collar(f,0x8a6a4a,.86);return f
def sven():
    f,o=body(42,**FAIR,w=.94,arm=.98,b=.92);dressed(f,o,0x5a6a48,0x4a3e34,tunic=.7);visage(f,o,BLOND,'tail','stub',brow=.95,jw=.94,eye=0x5a7a5a);fur_collar(f,0x7a5a3a);fur_boots(f,o,0x6a4a2e);return f
def orm():
    f,o=body(43,**WARM,w=1.1,arm=1.1,belly=.09,b=1.02);dressed(f,o,0x44586a,0x3e362e,tunic=.66);visage(f,o,BROWN,'crop','round',brow=1.1,jw=1.12,nose=1.15,eye=0x4a4a3a);pouch(f,.16);fur_collar(f,0x5a5a52,1.06);fur_boots(f,o,0x4a4a42);return f
# ---- women
def asne():
    f,o=woman(51,**FAIR);bust(f,o);gown(f,o,0x6a4a5a,trim=0xb09058);apron(f,0xc0b294,y0=.34,r0=.29);P,r=visage(f,o,BROWN,'bun',fem=1,brow=.95,jw=.86,nose=.92,big=1.08,lips=1.15,eye=0x4a6a50);shoulders(f,0x4a5a62,y=1.36);brooch(f,0,1.4,.125);fur_collar(f,0x6a5040,.9);return f
def liv():
    f,o=woman(52,**PALE,head=1.22,b=.6,arm=.68);gown(f,o,0xc08a3a,y0=.24,r0=.25,sleeve=.42);visage(f,o,BLOND,'twin',fem=1,brow=.7,jw=.82,nose=.8,big=1.22,lips=1.05,eye=0x4a7a98);fur_collar(f,0xe0d8cc,.84);return f
def ingrid():
    f,o=woman(53,**PALE);bust(f,o);gown(f,o,0x3a6a78,trim=0xc8b070,neck=.01);visage(f,o,BLOND,'plait',fem=1,brow=.85,jw=.83,nose=.88,big=1.14,lips=1.25,eye=0x3f7f9a)
    apron(f,0xd8cdb4,y0=.4,r0=.28);[brooch(f,s*.085,1.4,.1) for s in(-1,1)];f.path([(-.085,1.4,.108),(0,1.355,.135),(.085,1.4,.108)],[.0055]*3,HORN,0xc85a2a,'chest',layer='beads',k=.001);fur_collar(f,0xd8d0c0,.88);return f
def signe():
    f,o=woman(54,**TAN,w=.92,arm=.84);bust(f,o);gown(f,o,0x4a6068,y0=.36,r0=.26,sleeve=.4,boots=0x2a2420);P,r=visage(f,o,SAND,'under',fem=1,brow=1.05,jw=.94,nose=1.05,big=1.02,lips=1.,eye=0x5a8088);scarf(f,o,P,r,0x2e4a6a);apron(f,0x6a5a42,y0=.44,mat=LEATHER,r0=.275,bib=1);knife(f,.13);fur_collar(f,0x5a4a3a,.9);return f
def tora():
    f,o=woman(55,**OLD,w=.88,arm=.7,hd=(0,-.02,.045));gown(f,o,0x3a3444,sleeve=.56);P,r=visage(f,o,WHITE,'under',fem=1,old=1,blind=1,brow=1.1,jw=.9,nose=1.15,lips=.8);hood(f,o,P,r,0x4a4256);shoulders(f,0x4a4256,y=1.24);f.path([(-.05,1.42,.1),(0,1.3,.15),(.05,1.42,.1)],[.006]*3,BONE,0xd0c4a4,'chest',layer='beads',k=.001);f.ell((0,1.29,.155),(.018,.026,.008),BONE,0xd8ccb0,'chest',layer='amu',k=0);fur_collar(f,0x8a8278,.86,y=1.44);return f
def solveig():
    f,o=woman(56,**PALE,head=1.22,b=.6,arm=.68);gown(f,o,0x9a3228,y0=.26,r0=.25,sleeve=.44,trim=0xd8c8a0);visage(f,o,DARK,'twin',fem=1,brow=.78,jw=.83,nose=.82,big=1.22,lips=1.05,eye=0x4a3424);fur_collar(f,0x2a2220,.84);return f
def astrid():
    f,o=woman(57,**FAIR,w=1.08,arm=.98,belly=.05,sh=.8,b=.82);bust(f,o,.01,1.15);gown(f,o,0xb07a4a,sleeve=.36,r0=.34);apron(f,0xe4dccb,y0=.24,r0=.345,bib=1);P,r=visage(f,o,RED,'under',fem=1,brow=.95,jw=1.02,nose=.98,big=1.05,lips=1.1,eye=0x5a6a3a);scarf(f,o,P,r,0xe0d6c0);[f.spot((s*.05,1.2,.14),.05,0xf4f0e6,.5,.95,1) for s in(-1,1)];fur_collar(f,0x8a5a3a,.94);return f
def ranveig():
    f,o=woman(58,**WARM,arm=.74);bust(f,o,0,.95);gown(f,o,0x4e5e3a,trim=0x8a7a4a);cloak(f,0x3a4a30);P,r=visage(f,o,GREY,'loose',fem=1,old=1,brow=.95,jw=.88,nose=1.05,lips=.95,eye=0x5a7a4a);shoulders(f,0x3a4a30,y=1.38)
    f.ell((-.19,.98,.03),(.05,.085,.075),LEATHER,0x6a4a2a,'pelvis',layer='bag',k=.006);f.path([(.13,1.48,.03),(0,1.28,.14),(-.17,1.05,.06)],[.01]*3,LEATHER,0x4a3018,'chest',layer='strap',k=.004,b1='spine',ya=1.22,yb=1.1)
    for i in range(6):f.cap((-.19+.02*(i-3)*.8,1.05,.05+.01*(i%2)),(-.2+.04*(i-3)*.8,1.15,.06+.02*(i%2)),.007,.003,LCLOTH,[0x6a8a3a,0x8a6a9a,0x7a9a4a][i%3],'pelvis',layer='herb',k=.002)
    fur_collar(f,0x6a6a5a,.9);return f
def oddny():
    f,o=woman(59,**FAIR,w=.84);bust(f,o,0,.92);gown(f,o,0x5a3a72,trim=0xc09a4a,sleeve=.54);visage(f,o,DARK,'plait',fem=1,brow=.9,jw=.87,nose=1.,big=1.05,lips=1.05,eye=0x4a4a5a);apron(f,0x2c2a40,y0=.3,r0=.29);shoulders(f,0x8a4a5a,y=1.37);[ring(f,(0,.36+i*.05,0),.284-i*.009,.244-i*.008,.006,LCLOTH,[0xc09a4a,0xb04a3a][i%2],'pelvis',layer='band',n=22,k=.002) for i in range(2)];fur_collar(f,0x3a2a2a,.88);return f
MEN=dict(eirik=eirik,ulf=ulf,eyvind=eyvind,torstein=torstein,kari=kari,brand=brand,hakon=hakon,gunnar=gunnar,bjorn=bjorn,geir=geir,arne=arne,sven=sven,orm=orm)
WOMEN=dict(asne=asne,liv=liv,ingrid=ingrid,signe=signe,tora=tora,solveig=solveig,astrid=astrid,ranveig=ranveig,oddny=oddny)
ALLP={**MEN,**WOMEN}
def velgar():
    f,o=body(60,**OLD,w=.94,arm=.9,b=.88);dressed(f,o,0x26242e,0x1e1c24,belt=0x1a1410,tunic=.4,boots=0x15110e,sleeve=.95);cloak(f,0x1a1822,y0=.1);P,r=visage(f,o,GREY,'under','long',brow=1.25,jw=.95,nose=1.2,old=1,eye=0x7a5a2a);hood(f,o,P,r,0x1c1a24);shoulders(f,0x1c1a24,y=1.3)
    brooch(f,0,1.4,.13,0x9a2a20,1.3);return f
ALLP['velgar']=velgar
