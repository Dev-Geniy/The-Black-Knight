# ===== the faceless ones: black skin like new mirror plastic under oil. No eyes, no face, only a seam, and the seam is a mouth; demons.py reads this file into itself
def teeth_(f,c,rx,rz,y,up,n,b,ln=.05,a=1.25,lay_='teeth',row=0,out=0):
    "a row of needles on an arc round c; up: 1 they hang from above; out: how far they lean over the other lip"
    for i in range(n):
        t=(i+.5*(row%2)+.25)/n*2-1;an=t*a;q=c+A(math.sin(an)*rx,y+.02*t*t*(1 if up>0 else 1),math.cos(an)*rz);L=ln*(1-.45*t*t)*(1.2,.55,.95,.5,1.1,.7)[(i*5+row*3)%6];d=A(math.sin(an)*out,-up,math.cos(an)*out);d/=np.linalg.norm(d)
        m=q+d*L*.55;e=q+d*L-A(math.sin(an),0,math.cos(an))*L*(.25+.4*max(out,0));f.cap(q-d*.014,m,.0074-.0016*row,.005-.001*row,BONE,(0xe6dcc0,0xcbbd98)[i%2],b,layer=lay_+str(row),k=.002);f.cap(m,e,.005-.001*row,.0007,BONE,(0xe6dcc0,0xcbbd98)[i%2],b,layer=lay_+str(row),k=.002)
GAPE=.62
def gape(f,i0,piv,names):
    "the lower half is sculpted hanging open, or the teeth of one lip would grow together with the other; the game closes it"
    ids=[f.L[n] for n in names if n in f.L];R=rot(GAPE,0,0);piv=np.asarray(piv,float)
    for q in f.P[i0:]:
        if int(q['layer']) in ids:M=q['M'].reshape(3,4).copy();r=M[:,:3]@R.T;o=M[:,3]+M[:,:3]@piv-r@piv;q['M']=np.concatenate([np.r_[r[i],o[i]] for i in range(3)])
def mawhead(f,hd,s=1,T=0x08080a,long=1):
    "a smooth drop with a seam from ear to ear; where the seam opens there is nothing but teeth. The neck runs into it as into a bag"
    J=f.J;i0=len(f.P);c=hd+A(0,.06,.035)*s;J['head']=hd;J['jaw']=c+A(0,-.005,-.07)*s;tl=.10;K_=dict(k=.03);E_=A(.083,.112,.128*long)*s
    f.ell(c+A(0,.012,0)*s,E_,LSKIN,T,'head',layer='skull',k=.03);f.ell(c+A(0,.03,-.06)*s,A(.072,.085,.09)*s,LSKIN,T,'head',layer='skull',k=.05)
    for q in(-1,1):f.path([c+A(q*.048,.06,.09)*s,c+A(q*.075,.03,.05)*s,c+A(q*.08,.0,-.02)*s],[.01*s,.014*s,.016*s],LSKIN,T,'head',layer='skull',k=.04)
    f.cut('box',c+A(0,-.112,.06)*s,tuple(A(.2,.1,.125)*s),layer='skull',k=.01,R=rot(tl,0,0))
    # a thin seam over the crown: there too it could open
    for i in range(10):t=i/9;an=-.75+t*1.95;f.cut('ell',c+A(0,.012+.113*math.cos(an),.129*long*math.sin(an))*s,tuple(A(.0028,.009,.02)*s),layer='skull',k=.014,R=rot(an,0,0))
    f.ell(c+A(0,.0,-.0)*s,A(.068,.062,.1*long)*s,FLESH,0x6a0c0c,'head',layer='mouth',k=.01);f.cut('ell',c+A(0,-.035,.05)*s,tuple(A(.056,.05,.09)*s),layer='mouth',k=.01)
    # the lower half of the same drop
    f.ell(c+A(0,.0,-.004)*s,A(.081,.1,.122*long)*s,LSKIN,T,'jaw',layer='jaw',k=.02);f.cut('box',c+A(0,.088,.06)*s,tuple(A(.2,.1,.2)*s),layer='jaw',k=.01,R=rot(tl,0,0));f.cut('ell',c+A(0,-.005,.03)*s,tuple(A(.062,.05,.088)*s),layer='jaw',k=.012);f.cut('box',c+A(0,-.05,-.16)*s,tuple(A(.2,.2,.075)*s),layer='jaw',k=.02)
    f.ell(c+A(0,-.045,.026)*s,A(.06,.024,.082)*s,FLESH,0x7a1010,'jaw',layer='gum',k=.01)
    f.path([c+A(0,-.03,-.03)*s,c+A(0,-.026,.03)*s,c+A(.008,-.036,.085)*s],[.022*s,.02*s,.007*s],FLESH,0xa01a1c,'jaw',layer='tongue',sz=.5,k=.01)
    zl=long/1.15;teeth_(f,c,.0795*s,.1235*zl*s,-.004*s,1,15,'head',.066*s,1.35,'tup',0,.1);teeth_(f,c,.056*s,.09*zl*s,.0,1,10,'head',.05*s,1.3,'tup',1,-.1)
    teeth_(f,c,.074*s,.115*zl*s,-.03*s,-1,14,'jaw',.056*s,1.3,'tdn',0,.1);teeth_(f,c,.052*s,.084*zl*s,-.034*s,-1,9,'jaw',.045*s,1.2,'tdn',1,-.1)
    gape(f,i0,J['jaw'],('jaw','gum','tongue','tdn0','tdn1'))
def maw():
    "Глоть: nobody ever saw him eat twice. Long as a shadow in the evening; under the skin of the breast there is another mouth"
    f=Fig(131);T=0x08080a
    o=man(f,tone=T,dark=T,w=.96,b=.86,arm=.8,leg=.84,gaunt=1.05,sh=1.2,hands=0,feet=0,al=1.34,waist=.66,spread=.5,nohead=1,mat=LSKIN,abs=0,hd=(0,.05,.09));J=f.J;r=R0(131);U_=lambda a,b:r.uniform(a,b);hd=J['head']
    f.path([(0,1.42,-.03),(0,1.53,-.01),hd+A(0,.02,-.02),hd+A(0,.09,-.05)],[.064,.052,.054,.07],LSKIN,T,'neck',k=.05);mawhead(f,hd,1.18,T,1.35)
    for s in(-1,1):
        # cords of the neck that run into the shoulders; the hump of the blades
        f.path([hd+A(s*.045,.05,-.03),(s*.07,1.53,-.02),(s*.15,1.46,-.03)],[.014,.019,.022],LSKIN,T,'neck',k=.03);f.ell((s*.13,1.42,-.1),(.085,.1,.05),LSKIN,T,'chest',R=rot(.35,s*.3,s*.2),k=.05)
        # the ribs show like the ribs of a boat
        for i in range(5):y=1.33-.055*i;f.path([(s*.045,y+.05,-.13),(s*.15,y+.02,-.09),(s*.158,y-.005,.0),(s*.12,y-.03,.075)],[.011,.013,.013,.009],LSKIN,T,'chest' if i<3 else 'spine',k=.03)
        # long hands: four fingers of three joints and no nails, each goes over into a point
        H,D=J['ha'+s_(s)],f.D['ha'+s_(s)];X_=np.cross(D,A(0,0,1));X_/=np.linalg.norm(X_);f.ell(H+D*.05,(.03,.06,.045),LSKIN,T,'ha'+s_(s),R=axis(D),k=.025)
        for i in range(4):
            q=H+D*.085+A(0,0,1)*(.048-.032*i);e=.9+.25*(i in(1,2));a=q+D*.085*e+A(0,0,.012-.008*i);b=a+D*.075*e+X_*-.012*s;g=b+D*.085*e+X_*-.03*s;f.path([q,a,b,g],[.0135,.0125,.0105,.0012],LSKIN,T,'ha'+s_(s),k=.008)
        q=H+D*.03+A(0,0,.045);f.path([q,q+D*.05+A(0,0,.045),q+D*.115+A(0,0,.06)],[.014,.0125,.0015],LSKIN,T,'ha'+s_(s),k=.008)
        # feet like a hound's: he stands on his toes
        F=J['ft'+s_(s)];f.path([F+A(0,.02,-.03),F+A(0,-.03,.05),F+A(0,-.062,.12)],[.04,.034,.026],LSKIN,T,'ft'+s_(s),k=.03)
        for i in range(3):f.path([F+A((i-1)*.03,-.06,.11),F+A((i-1)*.05,-.066,.18),F+A((i-1)*.058,-.082,.235)],[.019,.014,.0015],LSKIN,T,'ft'+s_(s),k=.012)
        f.path([F+A(0,0,-.03),F+A(0,.03,-.1),F+A(0,.0,-.14)],[.026,.016,.002],LSKIN,T,'ft'+s_(s),k=.02)
        for n,w in(('ua',.05),('th',.07)):f.ell(J[n+s_(s)]+f.D.get(n+s_(s),A(0,-1,0))*.12,(w*.8,w*2,w*.85),LSKIN,T,n+s_(s),R=axis(f.D.get(n+s_(s),A(0,-1,.01))),k=.03)
    for i in range(13):y=1.52-.047*i;z=-.115-.035*math.sin(i/12*math.pi)-(.02 if i<4 else 0);f.path([(0,y,z+.02),(0,y-.012,z-.028)],[.017,.007],LSKIN,T,'chest' if y>1.24 else 'spine' if y>1.06 else 'pelvis',k=.016)
    # the second mouth: the breast is two doors; behind them wet flesh and needles that grow inwards
    f.cut('ell',(0,1.24,.115),(.075,.19,.07),k=.02);f.ell((0,1.24,.07),(.072,.175,.045),FLESH,0x5a0a0a,'chest',layer='well',k=.01,b1='spine',ya=1.26,yb=1.14);f.ell((0,1.22,.085),(.026,.12,.03),GLOW,0xff3a12,'chest',layer='ember',k=0,b1='spine',ya=1.26,yb=1.14)
    for s,b,i0 in((-1,'e0',18),(1,'e1',19)):
        f.par[i0]=2;J[b]=A(s*.098,1.25,.085);f.D[b]=A(0,-1,0)
        for i in range(9):y=1.4-.04*i;w=.072*math.sqrt(max(.05,1-((y-1.24)/.2)**2));f.path([(s*(w+.034),y,.07),(s*w*.6,y-.004,.112),(s*.004,y-.006,.124)],[.02,.018,.011],LSKIN,T,b,layer='door%d'%(s>0),k=.028)
        for i in range(10):y=1.385-.034*i;f.cap((s*.006,y,.118),(s*.034,y-.006,.058+.012*(i%2)),.0062,.0008,BONE,(0xe6dcc0,0xcbbd98)[i%2],b,layer='dt%d'%(s>0),k=0)
    f.Q=[]
    return f
def s_(s):return 'L' if s<0 else 'R'
def imp():
    "a little one of the same brood: runs on all fours, and where the neck ends the mouth begins"
    f=Fig(137);T=0x08080a
    o=man(f,tone=T,dark=T,w=.84,b=.78,arm=.78,leg=.78,gaunt=1.15,sh=.98,hands=0,feet=0,al=1.16,waist=.62,spread=.55,nohead=1,mat=LSKIN,abs=0,hd=(0,.03,.07));J=f.J;hd=J['head']
    f.path([(0,1.42,-.03),(0,1.52,-.01),hd+A(0,.03,-.03),hd+A(0,.11,-.06)],[.055,.05,.06,.08],LSKIN,T,'neck',k=.05);mawhead(f,hd,1.45,T,1.15)
    for s in(-1,1):
        n=s_(s);f.ell((s*.1,1.4,-.1),(.07,.09,.045),LSKIN,T,'chest',R=rot(.3,s*.3,s*.2),k=.05)
        for i in range(4):y=1.32-.06*i;f.path([(s*.04,y+.05,-.12),(s*.13,y+.02,-.08),(s*.132,y-.005,.0),(s*.09,y-.03,.07)],[.01,.012,.012,.009],LSKIN,T,'chest' if i<2 else 'spine',k=.03)
        H,D=J['ha'+n],f.D['ha'+n];f.ell(H+D*.04,(.032,.055,.045),LSKIN,T,'ha'+n,R=axis(D),k=.025)
        for i in range(3):q=H+D*.07+A(0,0,.045-.045*i);f.path([q,q+D*.06+A(0,0,.012-.01*i),q+D*.13+A(0,0,.02-.02*i)],[.016,.014,.0015],LSKIN,T,'ha'+n,k=.008)
        F=J['ft'+n];f.path([F+A(0,.02,-.03),F+A(0,-.04,.07)],[.036,.03],LSKIN,T,'ft'+n,k=.03);[f.path([F+A((i-1)*.03,-.055,.07),F+A((i-1)*.045,-.064,.13),F+A((i-1)*.05,-.08,.19)],[.018,.014,.0015],LSKIN,T,'ft'+n,k=.012) for i in range(3)]
    for i in range(11):y=1.5-.052*i;z=-.11-.03*math.sin(i/10*math.pi);f.path([(0,y,z+.02),(0,y-.01,z-.05)],[.016,.003],LSKIN,T,'chest' if y>1.24 else 'spine' if y>1.06 else 'pelvis',k=.014)
    f.Q=[]
    return f
