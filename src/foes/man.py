from clay import *
class O(dict):
    __getattr__=lambda s,k:s[k]
def man(f,**q):
    o=O(dict(w=1,b=1,arm=1,leg=1,belly=0,gaunt=.5,head=1,tone=0x76806a,dark=0x4e5444,spread=.62,al=1,ll=1,sh=1,jaw=1,hands=1,feet=1,claws=.05,face='dead',teeth=0xd8cc9c,eye=0xff5a20,nohead=0,horn=0,mat=SKIN,nose=1,hd=None,waist=1,abs=1));o.update(q);w,b=o.w,o.b;T=o.tone;S=o.mat
    J=f.J;sw=.205*w*o.sh;J['pelvis']=A(0,.95,0);J['spine']=A(0,1.08,0);J['chest']=A(0,1.27,-.01);J['neck']=A(0,1.5,-.02);J['head']=A(0,1.6,.005);J['jaw']=A(0,1.6,.035)
    if o.hd:J['head']=J['head']+A(*o.hd);J['jaw']=J['jaw']+A(*o.hd)
    for n,s in(('L',-1),('R',1)):
        d=A(s*math.sin(o.spread),-math.cos(o.spread),0);u=A(s*sw,1.445,-.01);J['ua'+n]=u;J['fa'+n]=u+d*.3*o.al;J['ha'+n]=J['fa'+n]+(d+A(0,0,.06))*.27*o.al
        for k in('ua','fa','ha'):f.D[k+n]=d
        h=.1*w;J['th'+n]=A(s*h,.92,0);J['sh'+n]=A(s*(h+.02),.5,.012);J['ft'+n]=A(s*(h+.028),.09,-.012)
    # trunk
    f.cap((0,.93,0),(0,1.08,0),.118*w,.108*w*o.waist,S,T,'pelvis',sx=1.18,sz=.86,b1='spine',ya=1.0,yb=1.12,k=.05)
    f.cap((0,1.06,.0),(0,1.24,0),.104*w*o.waist,.125*w,S,T,'spine',sx=1.16,sz=.84,b1='chest',ya=1.12,yb=1.24,k=.05)
    f.cap((0,1.24,-.005),(0,1.38,-.01),.132*w,.125*w,S,T,'chest',sx=1.3,sz=.86*b**.3,k=.05)
    if o.belly:f.ell((0,1.1,.07*w+o.belly*.35),(.15*w+o.belly*.5,.15+o.belly*.35,.1+o.belly*.75),S,T,'spine',b1='chest',ya=1.12,yb=1.3,k=.07)
    f.cap((-sw*.85,1.42,-.02),(sw*.85,1.42,-.02),.062*b,.062*b,S,T,'chest',k=.06)
    f.cap((0,1.4,-.025),(0,1.56,-.005),.066*b,.05*b**.5,S,T,'neck',k=.05,b1=None)
    for n,s in(('L',-1),('R',1)):
        g=o.gaunt
        f.ell((s*.085*w,1.345,.082*w),(.1*w,.066,.034*b),S,T,'chest',R=rot(.12,s*.3,s*-.18),k=.022)# breast
        f.cap((s*.045,1.53,-.03),(s*sw*.8,1.455,-.03),.036*b,.045*b,S,T,'chest',k=.045)# trapezius
        f.cap((s*.02,1.58,.0),(s*.035,1.42,.055),.014,.012,S,T,'neck',k=.02)# tendons of the neck
        f.cap((s*.02,1.435,.085*w),(s*sw*.9,1.47,.02),.0125,.012,S,T,'chest',k=.014)# collar bone
        f.cap((s*.155*w,1.36,-.05),(s*.1*w,1.12,-.03),.05*b,.03*b,S,T,'chest',k=.05,b1='spine',ya=1.24,yb=1.12)# back muscle
        for i in range(3 if o.abs else 0):f.ell((s*.036*w,1.235-i*.062,.098*w*(.3+.7*o.waist)+(.0 if not o.belly else o.belly*.9)),(.033*w,.028,.024),S,T,'spine',k=.009,b1='chest',ya=1.16,yb=1.26)
        if g>.3:
            for i in range(5):f.cap((s*.045*w,1.31-i*.036,.105*w-i*.004),(s*.15*w,1.33-i*.043,.03),.0085*g+.003,.0085*g+.003,S,T,'chest',k=.018,b1='spine',ya=1.2,yb=1.1)
        f.ell((s*.075*w,.92,-.065),(.082*w,.085,.075),S,T,'pelvis',k=.05)# seat
        # finer build: the obliques over the hip, the blade of the shoulder, the ridge of the spine on a lean back
        f.ell((s*.11*w*o.waist,1.08,.035*w),(.035*w,.07,.03),S,T,'spine',R=rot(0,0,s*-.25),k=.02,b1='pelvis',ya=1.02,yb=1.1)
        f.ell((s*.085*w,1.37,-.085),(.055*w,.07,.018*b),S,T,'chest',R=rot(0,0,s*.35),k=.016)
        if g>.25:
            for i in range(6):f.ell((0,1.42-i*.06,-.1*w+.004*i),(.012,.014,.012),S,T,'chest' if i<3 else 'spine',k=.008)
        # arm
        D=f.D['ua'+n];U,E,H=J['ua'+n],J['fa'+n],J['ha'+n];a=o.arm;fr=A(0,0,1);out=A(s*math.cos(o.spread),math.sin(o.spread),0)
        f.ell(U+D*.02+out*.012,(.062*a,.075*a,.066*a),S,T,'ua'+n,R=axis(D),k=.045)
        f.cap(U,E,.047*a,.037*a,S,T,'ua'+n,k=.035);f.ell(U+D*.16*o.al+fr*.018*a,(.036*a,.08*o.al,.042*a),S,T,'ua'+n,R=axis(D),k=.012);f.ell(U+D*.15*o.al-fr*.02*a,(.036*a,.09*o.al,.03*a),S,T,'ua'+n,R=axis(D),k=.02)
        f.ell(E-fr*.018*a,(.03*a**.6,.034,.028*a**.6),S,T,'fa'+n,k=.02)
        f.cap(E,H,.038*a,.024*a**.7,S,T,'fa'+n,k=.03);f.ell(E+D*.075*o.al+out*.013*a,(.03*a,.085*o.al,.036*a),S,T,'fa'+n,R=axis(D),k=.025);f.cap(E+D*.1-fr*.0,H,.02*a,.017,S,T,'fa'+n,k=.012,sz=1.5)
        # veins that stand out on the forearm and the back of the upper arm
        f.path([E+D*.03+fr*.03*a,E+D*.12*o.al+fr*.034*a+out*.012,E+D*.22*o.al+fr*.026*a],[.0055*a,.005*a,.0045*a],S,o.dark,'fa'+n,k=.004)
        f.path([U+D*.08-fr*.04*a,U+D*.2*o.al-fr*.042*a-out*.01],[.005*a,.0045*a],S,o.dark,'ua'+n,k=.004)
        if o.hands:hand(f,o,n,s)
        # leg
        h=J['th'+n];k_=J['sh'+n];an=J['ft'+n];l=o.leg
        f.cap(h+A(0,.0,0),k_,.079*l,.048*l,S,T,'th'+n,k=.045,sz=1.1);f.ell(h+A(s*.022,-.16,.03*l),(.05*l,.15,.045*l),S,T,'th'+n,k=.03);f.ell(h+A(-s*.015,-.13,-.02),(.045*l,.14,.05*l),S,T,'th'+n,k=.03)
        f.ell(k_+A(0,.005,.034*l),(.034*l**.7,.042,.026),S,T,'sh'+n,k=.02)
        f.cap(k_,an,.047*l,.03*l**.5,S,T,'sh'+n,k=.03);f.ell(k_+A(0,-.12,-.028*l),(.045*l,.11,.043*l),S,T,'sh'+n,k=.03);f.cap(k_+A(0,-.02,.034*l),an+A(0,.05,.025),.014,.011,S,T,'sh'+n,k=.02)
        if o.feet:foot(f,o,n,s)
    if not o.nohead:head(f,o)
    return o
def hand(f,o,n,s):
    H=f.J['ha'+n];D=f.D['ha'+n];c=o.hands;S=o.mat;T=o.tone;fr=A(0,0,1);side=np.cross(D,fr);b='ha'+n;z=o.dark
    # palm turned to the body, fingers half bent: ready to grab
    f.ell(H+D*.045*c,(.022*c,.05*c,.041*c),S,T,b,R=axis(D),k=.02);inn=A(-s*math.cos(o.spread),-math.sin(o.spread),0)
    for i in range(4):
        o0=fr*(.032-.021*i)*c;p0=H+D*.082*c+o0;L=(.042,.05,.047,.036)[i]*c;d1=D*.92+inn*.3+fr*(.12-.07*i);d1/=np.linalg.norm(d1);p1=p0+d1*L;d2=D*.55+inn*.8+fr*(.04-.03*i);d2/=np.linalg.norm(d2);p2=p1+d2*L*.85
        f.cap(p0,p1,.0125*c,.0112*c,S,T,b,k=.008);f.cap(p1,p2,.0112*c,.0092*c,S,z,b,k=.006);f.ell(p1,(.0135*c,.0135*c,.0135*c),S,T,b,k=.006)
        if o.claws:f.cap(p2-d2*.006,p2+(d2+inn*.25)*o.claws*c**.5,.008*c,.0012,HORN,0x2c241c,b,layer='claw',k=.003)
    p0=H+D*.03*c+fr*.036*c;d=D*.6+fr*.75+inn*.25;d/=np.linalg.norm(d);p1=p0+d*.045*c;p2=p1+(D*.8+fr*.25+inn*.45)*.036*c;f.cap(p0,p1,.0155*c,.013*c,S,T,b,k=.012);f.cap(p1,p2,.0125*c,.01*c,S,z,b,k=.006)
    if o.claws:f.cap(p2,p2+(D*.8+inn*.5)*o.claws*.8,.008*c,.0012,HORN,0x2c241c,b,layer='claw',k=.003)
def foot(f,o,n,s):
    a=f.J['ft'+n];l=o.feet;S=o.mat;T=o.tone;b='ft'+n
    f.ell(a+A(0,-.045,-.035),(.034*l,.042,.04*l),S,T,b,k=.03);f.cap(a+A(0,-.02,.0),a+A(s*.012,-.058,.1*l),.034*l,.026*l,S,T,b,sx=1.15,k=.03)
    for i in range(5):
        x=(-.033+.0165*i)*s*l;L=(.05,.046,.042,.036,.03)[i]*l;p=a+A(x+s*.012,-.066,.1*l-(.004*i*i)*.8);f.cap(p,p+A(x*.25,-.006,L),.0135*l if i==0 else .0105*l,.010*l,S,o.dark,b,k=.008)
        if o.claws:f.cap(p+A(x*.25,-.003,L),p+A(x*.3,-.016,L+.028*l),.0075,.0012,HORN,0x2c241c,b,layer='claw',k=.003)
def head(f,o):
    S=o.mat;T=o.tone;c=f.J['head']+A(0,.075,.01);h=o.head;dk=o.dark;P=lambda x,y,z:c+A(x,y,z)*h;r=lambda *v:tuple(q*h for q in v)
    f.ell(P(0,.035,-.018),r(.078,.092,.098),S,T,'head',k=.03);f.ell(P(0,-.02,.03),r(.062,.08,.066),S,T,'head',k=.03)
    f.cap(P(-.045,.028,.079),P(.045,.028,.079),.017*h,.017*h,S,T,'head',k=.018)# brow
    f.cap(P(0,.02,.088),P(0,-.016,.102),.011*h,.0125*h,S,T,'head',k=.014)
    for s in(-1,1):
        f.ell(P(s*.05,-.018,.062),r(.026,.017,.028),S,T,'head',k=.018);f.cap(P(s*.052,-.022,.06),P(s*.07,-.004,.0),.012*h,.01*h,S,T,'head',k=.015)
        f.cut('ell',P(s*.031,.004,.094),r(.021,.0165,.026),k=.014*h)
        f.ell(P(s*.031,.003,.074),r(.0125,.0125,.0125),GLOW,o.eye,'head',layer='eye',k=0);f.cap(P(s*.013,.014,.094),P(s*.052,.026,.078),.0085*h,.008*h,S,dk,'head',k=.01)
        f.ell(P(s*.078,.0,-.008),r(.009,.028,.019),S,T,'head',R=rot(0,s*.35,s*-.12),k=.01);f.cut('ell',P(s*.087,.002,.0),r(.006,.016,.009),k=.006)
        f.ell(P(s*.042,-.05,.052),r(.022,.03,.028),S,dk,'head',k=.02)# hollow cheeks come from the cut
        f.cut('ell',P(s*.066,-.052,.06),r(.02,.026,.03),k=.025*h);f.cut('ell',P(s*.009,-.02,.112),r(.0055,.008,.012),k=.006)
        f.spot(P(s*.031,.004,.085),.034*h,0x0c0605,.92,.5,.25)
        # the finer face: a slit in the glow, swollen lids under it, creases at the corners, the wings of the nose, the folds from the nose to the mouth, a vein at the temple
        f.ell(P(s*.031,.003,.0868),r(.0035,.009,.0015),S,0x080303,'head',layer='eye',k=0)
        f.ell(P(s*.033,-.014,.086),r(.016,.006,.008),S,dk,'head',k=.01)
        for j in(-1,0,1):f.cut('ell',P(s*.057,.004+j*.0065,.07),r(.0075,.0016,.007),k=.003*h)
        f.ell(P(s*.014,-.021,.1),r(.009,.007,.009),S,T,'head',k=.008)
        f.cap(P(s*.021,-.018,.097),P(s*.041,-.058,.083),.0055*h,.0045*h,S,T,'head',k=.01)
        f.cut('ell',P(s*.009,.033,.093),r(.0028,.013,.006),k=.004*h)
        f.spot(P(s*.072,.03,.035),.022*h,0x2a0c18,.55,.5,.3)
    # the forehead is furrowed and the upper lip is drawn back from the teeth
    for j in range(3):f.cut('ell',P(0,.055+j*.016,.079-.004*j),r(.045-.007*j,.0025,.008),k=.004*h)
    f.cap(P(-.028,-.054,.094),P(.028,-.054,.094),.005*h,.005*h,S,dk,'head',k=.007)
    # upper jaw, lower jaw, teeth, tongue
    f.ell(P(0,-.05,.066),r(.036,.02,.034),S,T,'head',k=.014);jw=o.jaw
    f.path([P(-.062,-.035,-.0),P(-.05,-.095,.03),P(0,-.115,.078),P(.05,-.095,.03),P(.062,-.035,-.0)],[.014*h*jw,.0155*h*jw,.018*h*jw,.0155*h*jw,.014*h*jw],S,T,'jaw',k=.02,layer='jaw')
    f.ell(P(0,-.104,.045),r(.036,.013,.04),S,dk,'jaw',layer='jaw',k=.015);f.ell(P(0,-.066,.045),r(.03,.02,.036),FLESH,0x3a0808,'head',layer='mouth',k=.01);f.ell(P(0,-.09,.05),r(.019,.008,.034),FLESH,0x5a1414,'jaw',layer='mouth',k=.004)
    for i in range(9):
        a=(i-4)*.27;x=math.sin(a)*.036;z=.052+math.cos(a)*.041;l=.017 if i in(2,6) else .0105
        f.cap(P(x,-.0615,z),P(x*.98,-.0615-l,z+.002),.0052*h,.0026*h,HORN,o.teeth,'head',layer='teeth',k=0)
        if i%8:f.cap(P(x*.98,-.1,z-.003),P(x*.96,-.1+l*.95,z-.001),.0048*h,.0024*h,HORN,o.teeth,'jaw',layer='teeth',k=0)
    f.spot(P(0,-.085,.09),.055*h,0x2a0505,.75,.35,.7)

def wear(f,bones,d,mat,col,layer,src='body',k=.05,skip=()):
    "clothes: the body itself, a little thicker"
    L=f.L[src];B={BI[b] for b in bones}
    for q in list(f.P):
        if q['layer']==L and q['op']==0 and int(q['b0']) in B and q['type']==12:c=q.copy();c['p'][3]+=d;c['mat']=mat;c['col']=lin(col);c['layer']=f.lay(layer);f.P.append(c);continue
        if q['layer']==L and q['op']==0 and int(q['b0']) in B and q['type'] in(0,1):
            c=q.copy();r=(1,2) if q['type']==0 else (0,1,2)
            if max(float(q['p'][i]) for i in r)<.0135:continue
            for i in r:c['p'][i]+=d
            c['mat']=mat;c['col']=lin(col);c['layer']=f.lay(layer);c['k']=max(k,float(q['k']));f.P.append(c)
def hem(f,layer,p,n,amp=.05,fr=12):
    "a torn edge: only what lies on the side of n stays"
    n=np.asarray(n,float);f.add(8,p,axis(n/np.linalg.norm(n)),(amp,fr),0,0,0,layer=layer,op=1,k=.004)
def skirt(f,y0,y1,r0,r1,mat,col,layer,t=.008,sz=.8,z=0,**o):f.tube((0,y1,z),(0,y0,z),r1,r0,mat,col,'pelvis',t=t,sz=sz,layer=layer,b1='skirt',ya=y0+(y1-y0)*.85,yb=y0+.05,**o)
def skull(f,c,h,bone,layer='bone',col=0xcfc3a0,R=None,jaw=True,eye=0,k=.012,horns=0):
    c=np.asarray(c,float);R=rot() if R is None else R;P=lambda x,y,z:c+R@(A(x,y,z)*h);r=lambda *v:tuple(q*h for q in v)
    f.ell(P(0,.035,-.018),r(.077,.085,.098),BONE,col,bone,R=R,layer=layer,k=k);f.ell(P(0,-.025,.045),r(.05,.05,.046),BONE,col,bone,R=R,layer=layer,k=k*2)
    f.cap(P(-.045,.022,.075),P(.045,.022,.075),.014*h,.014*h,BONE,col,bone,layer=layer,k=k)
    for s in(-1,1):
        f.cap(P(s*.045,-.02,.068),P(s*.074,-.01,-.005),.012*h,.0085*h,BONE,col,bone,layer=layer,k=k*.8);f.cut('ell',P(s*.031,-.003,.088),r(.023,.02,.034),layer=layer,k=.008*h);f.cut('ell',P(s*.072,-.04,.03),r(.022,.028,.04),layer=layer,k=.012*h);f.spot(P(s*.031,-.003,.068),.033*h,0x060403,.95,.9,.1)
        if eye:f.ell(P(s*.031,-.003,.066),r(.0115,.0115,.0115),GLOW,eye,bone,layer='eye',k=0)
        for i in range(horns and 6):a=i/6;b=(i+1)/6;q=lambda t:P(s*(.06+.17*math.sin(t*1.9)),.07+.16*t*t+.03*t,-.02-.1*math.sin(t*2.2));f.cap(q(a),q(b),(.024-.021*a)*h*horns,(.024-.021*b)*h*horns,HORN,0x3a2f24,bone,layer=layer,k=.006)
    f.cut('ell',P(0,-.032,.1),r(.0125,.019,.02),layer=layer,k=.006*h);f.spot(P(0,-.032,.085),.02*h,0x080504,.9,.9,.1)
    for i in range(9):a=(i-4)*.25;f.cap(P(math.sin(a)*.036,-.06,.052+math.cos(a)*.036),P(math.sin(a)*.035,-.078,.052+math.cos(a)*.036),.0058*h,.0045*h,HORN,0xd8cc9c,bone,layer=layer+'t',k=0)
    if jaw:
        j='jaw' if bone=='head' else bone
        f.path([P(-.062,-.035,.0),P(-.05,-.1,.035),P(0,-.115,.082),P(.05,-.1,.035),P(.062,-.035,.0)],[.0095*h,.0125*h,.015*h,.0125*h,.0095*h],BONE,col,j,layer=layer+'j',k=k)
        for i in range(9):a=(i-4)*.25;f.cap(P(math.sin(a)*.034,-.1,.05+math.cos(a)*.035),P(math.sin(a)*.034,-.083,.05+math.cos(a)*.036),.0052*h,.004*h,HORN,0xd8cc9c,j,layer=layer+'t',k=0)
def rope(f,y,rx,col,bone,mat=LEATHER,r=.016,sz=.8,z=0,**o):f.tor((0,y,z),rx,r,mat,col,bone,R=rot(0,0,.03)@np.diag([1,1,1]),sx=1/1,layer=o.pop('layer','belt'),k=.01,**o) if sz==1 else ring(f,(0,y,z),rx,rx*sz,r,mat,col,bone,**o)
def ring(f,c,rx,rz,r,mat,col,bone,n=14,layer='belt',ry=0,tilt=0,k=.006,**o):
    c=np.asarray(c,float);R=rot(tilt,ry,0);P=[c+R@A(math.sin(i/n*6.2832)*rx,0,math.cos(i/n*6.2832)*rz) for i in range(n+1)];f.path(P,[r]*(n+1),mat,col,bone,layer=layer,k=k,**o)
