# ===== a dragon egg and what comes out of it
from figs import *
HB=dict(pelvis=None,spine='pelvis',chest='spine',neck1='chest',neck2='neck1',head='neck2',jaw='head',tail1='pelvis',tail2='tail1',tail3='tail2',tail4='tail3',tail5='tail4')
for n in'LR':HB.update({'shoulder'+n:'chest','forearm'+n:'shoulder'+n,'paw'+n:'forearm'+n,'thigh'+n:'pelvis','shin'+n:'thigh'+n,'foot'+n:'shin'+n,'wing'+n:'chest','wingtip'+n:'wing'+n})
for i,n in enumerate(HB):BI['h_'+n]=22+i
RD=(0x4a1a16,0x3a1412,0x5c241c);DK2=(0x1c1012,0x2a1618,0x140c0e);GO2=(0x9a7a4e,0x86683e,0xaa8a5c);HRN=0x2a211c;EMB=0xff6a18
def egg():
    f=Fig(95);r=R0(95);b='pelvis';f.J['pelvis']=A(0,0,0);f.bones={'root':(None,'pelvis')}
    r1,r2,h,y1=.192,.118,.19,.192;k=(r1-r2)/h;ph=math.acos(k);L1,L2,L3=(math.pi-ph)*r1,h*math.sqrt(1-k*k),ph*r2;LL=L1+L2+L3
    def at(u,a):# along the shell from below to the top, and around it
        l=u*LL
        if l<L1:f_=math.pi-l/r1;q=(math.sin(f_)*r1,y1+math.cos(f_)*r1)
        elif l<L1+L2:f_=ph;t=(l-L1)/L2;q=(math.sin(f_)*(r1+(r2-r1)*t),y1+h*t+math.cos(f_)*(r1+(r2-r1)*t))
        else:f_=(LL-l)/r2;q=(math.sin(f_)*r2,y1+h+math.cos(f_)*r2)
        n=A(math.sin(f_)*math.sin(a),math.cos(f_),math.sin(f_)*math.cos(a));up=A(-math.cos(f_)*math.sin(a),math.sin(f_),-math.cos(f_)*math.cos(a));return A(q[0]*math.sin(a),q[1],q[0]*math.cos(a)),n,up,q[0]
    f.cap((0,y1,0),(0,y1+h,0),r1,r2,CHAR,0x140c0c,b,k=0)
    # he is knocking from inside: a crack from the top down, with branches, and fire under it
    CR=[[(.99,.4),(.9,.25),(.83,.55),(.75,.3),(.68,.62),(.6,.42),(.53,.75),(.46,.6),(.4,.9)],[(.83,.55),(.8,1.05),(.72,1.3),(.69,1.75),(.62,1.95)],[(.68,.62),(.64,.1),(.57,-.15),(.54,-.6),(.48,-.7)],[(.9,.25),(.86,-.6),(.78,-1.1),(.76,-1.6)],[(.53,.75),(.5,1.2),(.44,1.4)]];pts=[]
    for c in CR:
        q=[at(*p)[0]+at(*p)[1]*.004 for p in c];n=len(q);f.path(q,[.013-.009*i/(n-1) for i in range(n)],GLOW,EMB,b,layer='hot',k=.004)
        for i in range(n-1):pts+=[q[i]+(q[i+1]-q[i])*t for t in np.linspace(0,1,8)]
    pts=np.array(pts);N=22
    for i in range(N):
        u=.012+.976*i/(N-1);R_=at(u,0)[3];m=max(1,int(2*math.pi*R_/.056))
        for j in range(m):
            a=(j+.5*(i%2))/m*6.2832+r.uniform(-.04,.04);p,n,up,_=at(u,a);x=np.cross(up,n);R=np.stack([x,up,n],1)@rot(-.24,0,r.uniform(-.08,.08));s=1.06-.3*u;d=np.linalg.norm(pts-p,axis=1);w=d.min()
            if w<.0135:continue
            if w<.036:v=p-pts[d.argmin()];v-=n*(v@n);p=p+v/np.linalg.norm(v)*.006+n*.004;s*=.84
            col=(RD[r.randint(3)],DK2[r.randint(3)])[r.rand()<.4]
            f.ell(p+n*.003-up*.008,(.034*s,.045*s,.0115),HORN,col,b,R=R,layer='s%d'%((i%3)*2+j%2),k=.002);f.ell(p+n*.0115-up*.02*s,(.0065*s,.024*s,.006),HORN,HRN,b,R=R,layer='s%d'%((i%3)*2+j%2),k=.01)
    for i in range(10):f.spot((r.uniform(-.2,.2),r.uniform(.0,.12),r.uniform(-.2,.2)),.09,0x1a1510,.7,.95,.9)
    return f
cl_=lambda x:min(1,max(0,x))
def hatchling():
    f=Fig(96);r=R0(96);U_=lambda a,b:r.uniform(a,b);S=DSCALE;f.lay('body')
    J=dict(pelvis=A(0,.27,-.15),spine=A(0,.285,-.03),chest=A(0,.285,.09),neck1=A(0,.325,.175),neck2=A(0,.405,.235),head=A(0,.485,.275),jaw=A(0,.47,.305),tail1=A(0,.262,-.235),tail2=A(.0,.225,-.36),tail3=A(0,.165,-.475),tail4=A(.0,.105,-.585),tail5=A(0,.07,-.7));TE=A(0,.075,-.86)
    for n,s in(('L',-1),('R',1)):J.update({'shoulder'+n:A(s*.075,.27,.11),'forearm'+n:A(s*.112,.17,.06),'paw'+n:A(s*.112,.04,.1),'thigh'+n:A(s*.075,.265,-.15),'shin'+n:A(s*.12,.17,-.09),'foot'+n:A(s*.112,.045,-.17),'wing'+n:A(s*.06,.355,.09),'wingtip'+n:A(s*.215,.465,-.02)})
    f.J.update({'h_'+k:v for k,v in J.items()});f.bones={k:(p,'h_'+k) for k,p in HB.items()};B=lambda n:'h_'+n
    # the trunk: thin ribs, a full belly, a neck too weak for the head
    f.cap(J['pelvis'],J['spine'],.082,.094,S,RD[0],B('pelvis'),b1=B('spine') if 0 else None,k=.05);f.cap(J['spine'],J['chest'],.094,.092,S,RD[0],B('spine'),k=.05);f.ell(J['spine']+A(0,-.028,.0),(.084,.08,.115),S,RD[0],B('spine'),k=.05)
    f.cap(J['chest'],J['neck1'],.088,.056,S,RD[0],B('chest'),k=.045);f.cap(J['neck1'],J['neck2'],.054,.043,S,RD[0],B('neck1'),k=.035);f.cap(J['neck2'],J['head'],.043,.043,S,RD[0],B('neck2'),k=.03)
    T=[J['pelvis'],J['tail1'],J['tail2'],J['tail3'],J['tail4'],J['tail5'],TE];w=[.076,.062,.045,.032,.022,.0135,.004]
    for i in range(6):f.cap(T[i],T[i+1],w[i],w[i+1],S,RD[0] if i<4 else RD[1],B('pelvis' if i==0 else 'tail%d'%i),k=.03)
    for s in(-1,1):
        for i in range(5):z=-.05+.034*i;f.path([(s*.055,.352,z),(s*.093,.29,z+.004),(s*.07,.225,z+.012)],[.003,.0065,.003],S,RD[0],B('spine' if i<3 else 'chest'),k=.014)
    # belly plates
    pts=[(J['head']+A(0,-.045,-.01),.036,'neck2'),(J['neck2']+A(0,-.02,.036),.038,'neck2'),(J['neck2']+A(0,-.055,.03),.041,'neck1'),(J['neck1']+A(0,-.02,.052),.046,'neck1'),(J['neck1']+A(0,-.06,.052),.052,'chest'),(J['chest']+A(0,-.055,.078),.058,'chest'),(J['chest']+A(0,-.085,.045),.062,'chest'),(J['chest']+A(0,-.1,.0),.064,'chest'),(A(0,.182,.035),.066,'spine'),(A(0,.177,-.01),.066,'spine'),(A(0,.178,-.055),.064,'spine'),(A(0,.184,-.1),.06,'pelvis'),(A(0,.195,-.145),.054,'pelvis'),(A(0,.2,-.19),.046,'pelvis'),(A(0,.203,-.235),.042,'tail1'),(A(0,.193,-.28),.038,'tail1'),(A(0,.18,-.325),.034,'tail1')]
    for i,(p,q,b) in enumerate(pts):
        a=pts[max(0,i-1)][0];c=pts[min(len(pts)-1,i+1)][0];R=axis(c-a);f.ell(p-R[:,2]*.006*(1 if R[2,2]>0 or 1 else 1),(q*.86,.026,.0115),HORN,GO2[i%3],B(b),R=R@rot(.1,0,0),layer='be%d'%(i%2),k=.005)
    # the ridge down the back
    L=[J['head']+A(0,.03,-.045),J['neck2']+A(0,.03,-.035),J['neck1']+A(0,.05,-.035),J['chest']+A(0,.088,-.01),J['spine']+A(0,.09,0),J['pelvis']+A(0,.08,0),J['tail1']+A(0,.06,0),J['tail2']+A(0,.043,.01),J['tail3']+A(0,.03,.005),J['tail4']+A(0,.021,0),J['tail5']+A(0,.013,0)];bn=['neck2','neck1','chest','chest','spine','pelvis','tail1','tail2','tail3','tail4']
    k=0
    for i in range(10):
        for t in(0,.33,.66):
            p=L[i]+(L[i+1]-L[i])*t;h=(.034 if i<3 else .026 if i<5 else .034)*(1-.055*max(0,i-5)*2)*U_(.85,1.15);d=L[i+1]-L[i];d/=np.linalg.norm(d);u=np.cross(d,A(1,0,0));u=u if u[1]>0 or i<3 else -u
            if i<3:u=A(0,.35,-1) if u@A(0,.3,-1)<0 else u
            f.path([p-u*.01,p+u*h*.6+d*h*.35,p+u*h+d*h*.95],[.0115,.0075,.0012],HORN,HRN if k%2 else 0x3a2c22,B(bn[i]),layer='ri%d'%(k%2),k=.006,sx=.5);k+=1
    # legs too big for him
    for n,s in(('L',-1),('R',1)):
        a,b,c=[J[q+n] for q in('shoulder','forearm','paw')];f.ell(a+A(0,.0,0),(.045,.062,.055),S,RD[0],B('shoulder'+n),k=.035);f.cap(a,b,.043,.031,S,RD[0],B('shoulder'+n),k=.03);f.cap(b,c,.032,.0235,S,RD[2],B('forearm'+n),k=.022)
        d,e,g=[J[q+n] for q in('thigh','shin','foot')];f.ell(d+A(s*.012,-.03,.015),(.044,.075,.066),S,RD[0],B('thigh'+n),R=rot(-.5,0,0),k=.035);f.cap(d,e,.052,.036,S,RD[0],B('thigh'+n),k=.03);f.cap(e,g,.035,.022,S,RD[2],B('shin'+n),k=.022)
        for c_,bb,m in((c,'paw'+n,1.),(g,'foot'+n,1.12)):
            f.ell(c_+A(0,-.012,.012),(.032*m,.024,.034*m),S,RD[1],B(bb),k=.018)
            for i in range(4):
                t=(i-1.5)*.42+s*.1;v=A(math.sin(t),0,math.cos(t));l=.058*m*(1-.08*abs(i-1.5));q=c_+A(0,-.018,.01);f.path([q+v*.015,q+v*l*.6+A(0,.008,0),q+v*l+A(0,-.007,0)],[.0165*m,.0135*m,.0115*m],S,RD[1],B(bb),k=.008);f.path([q+v*(l-.002)+A(0,-.002,0),q+v*(l+.018)+A(0,.002,0),q+v*(l+.036)+A(0,-.013,0)],[.0095*m,.0065*m,.0008],HORN,0x15100e,B(bb),layer='cl',k=.002)
            f.path([c_+A(0,.012,-.02),c_+A(0,.008,-.048),c_+A(0,-.006,-.06)],[.011,.007,.001],HORN,0x15100e,B(bb),layer='cl',k=.003)
        f.path([b+A(0,.0,-.02),b+A(s*.004,.012,-.055)],[.012,.0015],HORN,HRN,B('forearm'+n),layer='cl',k=.006)
        # a wing, half open, wet and crumpled
        W0,W1=J['wing'+n],J['wingtip'+n];TP=[A(s*.42,.485,-.17),A(s*.385,.37,-.27),A(s*.29,.29,-.31)];MB=0x5e261e
        f.cap(W0,W1,.0225,.0145,S,RD[0],B('wing'+n),k=.02);f.ell(W1,(.0175,)*3,S,RD[1],B('wingtip'+n),k=.01);f.path([W1,W1+A(s*.012,.028,.018),W1+A(s*.014,.046,.045)],[.0095,.0065,.0008],HORN,0x15100e,B('wingtip'+n),layer='cl',k=.003)
        MD=[]
        for i,t in enumerate(TP):
            m=(W1+t)/2+A(s*.018,.022-.006*i,.0);MD.append(m);f.path([W1,m,t],[.0115,.0085,.0025],S,RD[1],B('wingtip'+n),layer='fing',k=.006)
        def mem(a,b,c,bb,**o):f.tri(a,b,c,LEATHER,MB,B(bb),t=.0036,layer='mem',k=.006,**o)
        for i in range(2):
            a_,b_,m1,m2=TP[i],TP[i+1],MD[i],MD[i+1];q=(a_+b_)/2+(W1-(a_+b_)/2)*.2+A(0,-.012,0);c0=(m1+m2)/2+A(0,-.012,0)
            for tr in((W1,m1,c0),(W1,c0,m2),(m1,a_,c0),(m2,c0,b_),(a_,q,c0),(q,b_,c0)):mem(*tr,'wingtip'+n)
        BK=[J['chest']+A(s*.055,.06,-.02),J['spine']+A(s*.07,.05,-.03),J['pelvis']+A(s*.066,.045,.02)];q=(TP[2]+BK[2])/2+(W1-(TP[2]+BK[2])/2)*.22;c0=(MD[2]+BK[1])/2+A(0,-.02,.02);h=(W0+W1)/2
        for tr,bb in(((W1,MD[2],c0),'wingtip'+n),((MD[2],TP[2],c0),'wingtip'+n),((TP[2],q,c0),'wingtip'+n),((q,BK[2],c0),'wing'+n),((BK[2],BK[1],c0),'wing'+n),((BK[1],BK[0],c0),'wing'+n),((BK[0],h,c0),'wing'+n),((h,W1,c0),'wing'+n),((BK[0],W0,h),'wing'+n)):mem(*tr,bb)
        # scutes along the sides
        for i in range(8):
            for j in range(2):z=-.2+.045*i;y=.33-.045*j;x=.072+.018*j;f.ell((s*x,y+.004*math.sin(i),z),(.009,.013,.017),HORN,DK2[(i+j)%3],B('pelvis' if z<-.09 else 'spine' if z<.03 else 'chest'),R=rot(0,0,s*(.5-.35*j)),layer='sc%d'%((i+j)%2),k=.005)
        for i in range(6):p=T[1]+(T[3]-T[1])*(i/6);q=w[1]+(w[3]-w[1])*(i/6);f.ell(p+A(s*q*.8,q*.5,0),(.008,.0105,.016),HORN,DK2[i%3],B('tail1' if i<3 else 'tail2'),R=rot(0,0,s*.6),layer='sc%d'%(i%2),k=.005)
    # the head: big, short in the nose
    o=J['head'];P=lambda x,y,z:o+A(x,y,z);H,Jw=B('head'),B('jaw');f.ell(P(0,.022,.02),(.062,.058,.066),S,RD[0],H,k=.025);f.cap(P(0,.018,.05),P(0,.002,.125),.05,.03,S,RD[0],H,sx=1.08,k=.03);f.ell(P(0,.004,.132),(.033,.0235,.027),S,RD[1],H,k=.012)
    for s in(-1,1):
        f.ell(P(s*.044,-.008,.03),(.026,.032,.036),S,RD[0],H,k=.02);f.cut('ell',P(s*.05,.026,.066),(.02,.0185,.0235),layer='body',R=rot(0,s*.45,0),k=.006)
        e=P(s*.0385,.0255,.0635);f.ell(e,(.0205,.0195,.0205),HORN,0xd8901c,H,layer='eye',k=0);d=A(s*.8,.08,.6);d/=np.linalg.norm(d);f.cap(e+d*.0196-A(0,.0115,0),e+d*.0196+A(0,.0115,0),.0022,.0022,BLACK,0x040303,H,layer='pup',k=.001);f.ell(e+d*.0198,(.0038,.0095,.0038),BLACK,0x040303,H,layer='pup',k=.001)
        f.path([P(s*.024,.036,.096),P(s*.047,.05,.077),P(s*.06,.047,.052),P(s*.058,.03,.03)],[.005,.0085,.0085,.005],S,DK2[0],H,layer='lid',k=.004);f.path([P(s*.028,.012,.094),P(s*.051,.0055,.078),P(s*.062,.013,.05)],[.004,.006,.0045],S,RD[1],H,layer='lid',k=.004)
        f.path([P(s*.034,.062,.01),P(s*.045,.09,-.02),P(s*.05,.103,-.055)],[.0145,.01,.0015],HORN,HRN,H,layer='hn',k=.008)
        for j,(y,z,l) in enumerate(((.02,-.005,.05),(-.008,.0,.045),(-.03,.012,.034))):q=P(s*.058,y,z);f.path([q,q+A(s*l*.5,l*.1,-l*.6),q+A(s*l*.7,l*.12,-l*1.1)],[.0095,.006,.001],HORN,HRN if j%2 else 0x3a2c22,H,layer='fr',k=.005)
        f.cut('ell',P(s*.0165,.014,.152),(.005,.0042,.008),layer='body',k=.004)
        f.path([P(s*.05,-.016,.055),P(s*.04,-.014,.1),P(s*.026,-.012,.135),P(s*.006,-.013,.153)],[.007,.0075,.0072,.007],S,RD[2],H,k=.007)
        for i in range(7):t=i/6;x=.041-.027*t**1.4;z=.078+.068*t;f.cap(P(s*x,-.016,z),P(s*x*.98,-.016-(.0135 if i in(2,5) else .009),z+.001),.0052,.0012,BONE,0xd0c4a0,H,layer='tU',k=.001)
        f.path([P(s*.046,-.03,.035),P(s*.041,-.05,.07),P(s*.027,-.058,.112),P(s*.005,-.057,.135)],[.0145,.0115,.0095,.009],S,RD[1],Jw,layer='jw',k=.012)
        for i in range(6):t=i/5;x=.036-.024*t**1.4;z=.078+.05*t;f.cap(P(s*x,-.05,z),P(s*x*.96,-.038,z+.002),.0048,.0012,BONE,0xd0c4a0,Jw,layer='tL',k=.001)
        for i in range(4):f.ell(P(s*.0105,.05-.0085*i,.075+.019*i),(.0075,.005,.01),HORN,DK2[i%3],H,layer='ns',k=.004)
    f.cap(P(0,-.052,.05),P(0,-.06,.115),.034,.02,S,RD[1],Jw,layer='jw',sz=.4,k=.01);f.path([P(0,-.044,.05),P(0,-.04,.09),P(0,-.043,.118)],[.014,.0125,.004],FLESH,0x9a3a34,Jw,layer='tng',k=.004,sz=.45);f.cone(P(0,.014,.152),P(0,.034,.163),.0075,.001,HORN,0xc8b890,H,layer='eggt',k=.003)
    # a piece of the shell he came out of is still on his head
    q=P(-.012,.052,-.012);R=rot(-.35,.2,.28);f.dome(q,(.058,.044,.06),.004,HORN,0x4a1c18,H,R=R,layer='shell',t=.0042);f.rag(0,'shell',.016,34,R=R,c=q+R@A(0,.012,0))
    # a baby's head is too big for him
    K=1.3
    for i,q in enumerate(f.P):
        if int(q['b0']) in(BI[H],BI[Jw]) or q['type']==8:
            M=q['M'].reshape(3,4).astype(float);c=-M[:,:3].T@M[:,3];c=o+(c-o)*K;M[:,3]=-M[:,:3]@c;q['M']=M.ravel();n_={0:3,1:3,2:4,4:4,7:5,8:1}[int(q['type'])]
            q['p'][:n_]*=K
            if q['type']==8:q['p'][1]/=K
            q['k']*=1.1
    f.spot(P(0,.1,.0),.07,0x120a0a,.35,-1,.8);f.spot(A(0,.4,-.02),.12,0x140a0a,.6,-1,.9);f.spot(A(0,.36,-.2),.11,0x140a0a,.6,-1,.9)
    for i in range(8):f.spot((U_(-.12,.12),U_(.0,.08),U_(-.2,.16)),.05,0x1a1510,.6,.9,.9)
    return f
FIG2=dict(dragon_egg=egg,dragon_hatchling=hatchling)
