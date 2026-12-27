# paints the plates of the menu: forged iron, crimson cloth, the bar of the switch, stone gates of the modes, a scrap of parchment
# python3 plates.py <folder with the emblems from shot.js> <out folder>. The numbers of border-image in menulook.js follow the sizes here
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cloth import fbm,noise,ss,mix,col,light
src,out=sys.argv[1:3]
def grid(w,h):return np.meshgrid(np.arange(w,dtype=np.float32)+.5,np.arange(h,dtype=np.float32)+.5)
def save(n,C,A,q=88):Image.fromarray((np.dstack([np.clip(C,0,1),np.clip(A,0,1)])*255+.5).astype(np.uint8),'RGBA').save(f'{out}/{n}.webp',quality=q,method=6,alpha_quality=95);print(n,C.shape)
def box(X,Y,x0,y0,x1,y1,c=0):
    """how deep inside a box with cut corners"""
    d=np.minimum(np.minimum(X-x0,x1-X),np.minimum(Y-y0,y1-Y))
    if c:d=np.minimum(d,(np.minimum(X-x0,x1-X)+np.minimum(Y-y0,y1-Y)-c)*.7071)
    return d
full=lambda c,s:np.broadcast_to(col(*c),s+(3,)).copy()
def bump(C,h,k=.5,a=1.25,b=.16,g=0,ex=22):
    l,n=light(nd.gaussian_filter(h,.8),k);C=C*(np.clip(l,0,1.5)*a+b)[...,None]
    return C+(g*np.clip(l,0,1.2)**ex*.5)[...,None] if g else C
def rivet(X,Y,x,y,s):d=np.hypot(X-x,Y-y);return np.sqrt(np.clip(1-(d/s)**2,0,1))*s,ss(s+4,s,d)*ss(s-1.5,s+1,d)
# ---- forged iron
def iron(n,w=640,h=160,c=26,hot=0,seed=3,rim=(150,118,66),base=(70,75,86),hollow=0):
    r=np.random.default_rng(seed);X,Y=grid(w,h);D=box(X,Y,2,2,w-2,h-2,c)+(noise(r,9,9,w,h)-.5)*2.2;A=ss(0,1.6,D);m=fbm(r,60,4,1,w,h);f=fbm(r,6,2,1,w,h)
    # hammer marks: shallow round dents
    dent=np.zeros((h,w),np.float32)
    for _ in range(w*h//420):x,y,s=r.uniform(0,w),r.uniform(0,h),r.uniform(9,20);d2=((X-x)**2+(Y-y)**2)/s**2;dent-=np.exp(-d2*2.4)*r.uniform(.5,1.7)
    H=np.minimum(D,13)*1.15-5*ss(15,18,D)*ss(25,20,D)+dent*1.25+m*7+f*1.2
    for _ in range(26):
        x,y,a,l=r.uniform(0,w),r.uniform(0,h),r.uniform(-.5,.5),r.uniform(20,90);u=(X-x)*np.cos(a)+(Y-y)*np.sin(a);v=-(X-x)*np.sin(a)+(Y-y)*np.cos(a);H-=2.2*np.exp(-(v/1.1)**2)*ss(l,l*.6,np.abs(u))
    C=full(base,(h,w))*(.5+.5*m+.16*(f-.5))[...,None];ru=ss(.5,.7,fbm(r,50,4,1,w,h)+.12*ss(30,0,D));C=mix(C,full((96,52,30),(h,w))*(.5+.7*f)[...,None],ru*.36)
    ln=ss(2.4,1.2,np.abs(D-18.5));C=mix(C,full(rim,(h,w)),ln*ss(.3,.5,fbm(r,22,3,1,w,h)));sh=0
    for x in(35,w-35):
        for y in(35,h-35):a,b=rivet(X,Y,x,y,8.5);H+=a*1.5;sh=np.maximum(sh,b);C=mix(C,full(rim,(h,w)),(a>0)*.8)
    C=bump(C,H,.36,1.5,.13,.55);C*=(1-.6*sh)[...,None]*(1.12-.42*Y/h)[...,None]
    C*=(1-.35*ss(24,44,D))[...,None]
    if hot:
        e=ss(17,3,D)*(.55+.6*fbm(r,26,3,1,w,h));C+=e[...,None]*np.array([1.,.4,.1],np.float32)*.8+(ss(70,0,D)*.16)[...,None]*np.array([1.,.35,.1],np.float32);C*=1.18
    save(n,C,A)
# ---- crimson cloth in an iron rim: what is chosen
def red(n,w=640,h=160,seed=5,hot=0):
    r=np.random.default_rng(seed);X,Y=grid(w,h);D=box(X,Y,2,2,w-2,h-2,26)+(noise(r,9,9,w,h)-.5)*2;A=ss(0,1.6,D);m=fbm(r,120,4,.8,w,h);f=fbm(r,5,2,1,w,h);sl=np.sin(X*.026+m*9)*6+np.sin(X*.05+Y*.012+m*7)*3
    H=np.where(D<15,np.minimum(D,8)*1.6+6,0)+sl*(D>15)*.8+f*2.4+m*6*(D>15);C=full((84,11,18),(h,w))*(.42+.8*m+.25*(f-.5))[...,None];C=mix(C,full((168,130,68),(h,w))*(.6+.6*fbm(r,18,3,1,w,h))[...,None],ss(15.5,14.5,D));
    for x in(27,w-27):
        for y in(27,h-27):a,_=rivet(X,Y,x,y,7);H+=a*1.6
    C=bump(C,H,.4,1.45,.18,.35);C*=(1-.45*ss(24,15,D)*(D>15))[...,None]
    if hot:C=C*1.3+(ss(60,0,D)*.1)[...,None]*np.array([1.,.4,.2],np.float32)
    save(n,C,A)
# ---- the ribbon of the main button: an iron clasp on the left, a torn and scorched tail on the right
def ribbon(n,w=720,h=180,seed=9,hot=0):
    r=np.random.default_rng(seed);X,Y=grid(w,h);v=np.abs(Y/h-.5)*2;m=fbm(r,130,4,.7,w,h);f=fbm(r,5,2,1,w,h);sl=np.sin(X*.024+m*10)*7+np.sin(X*.052-Y*.02+m*6)*4
    tail=w-72+v*62+(noise(r,3000,26,w,h)-.5)*30+(noise(r,3000,7,w,h)-.5)*16;E=np.minimum(box(X,Y,20,12,w+90,h-12)+(noise(r,40,3000,w,h)-.5)*7*ss(80,300,X),tail-X)
    for y,x0,k in((h*.27,w-170,7),(h*.7,w-140,9)):t=X-x0;E=np.minimum(E,np.where(t>0,np.abs(Y-y-(noise(r,50,50,w,h)-.5)*22)-np.clip(t/110,0,1)*k,99))
    A=ss(-.5,1.3,E);H=sl+f*2.6+m*7+3*ss(6,0,E);C=full((92,12,19),(h,w))*(.4+.85*m+.25*(f-.5))[...,None]
    ed=np.abs(np.minimum(Y-12,h-12-Y)-15);ln=ss(3.6,2.4,ed)*ss(-34,-52,X-tail);C=mix(C,full((206,162,86),(h,w))*(.55+.5*np.sin((X+Y)*.7))[...,None],ln*ss(.3,.45,fbm(r,24,3,1,w,h)));H+=ln*5
    C=bump(C,H,.4,1.5,.17,.12);bn=tail-X+(fbm(r,40,4,1,w,h)-.5)*60;C=mix(C,full((34,18,12),(h,w)),ss(74,20,bn)*.75);C=mix(C,full((12,9,9),(h,w)),ss(30,6,bn)*.95);em=ss(6,.5,E)*ss(26,6,bn)*ss(.4,.6,fbm(r,24,3,1,w,h));C+=em[...,None]*np.array([1.1,.42,.09],np.float32)+nd.gaussian_filter(em,7)[...,None]*np.array([.7,.2,.03],np.float32)
    # clasp
    d=box(X,Y,2,2,66,h-2,18);a=ss(0,1.6,d);h2=np.minimum(d,10)*1.4+fbm(r,14,3,1,w,h)*5;S=0
    for y in(34,h/2,h-34):q,s=rivet(X,Y,34,y,9);h2+=q*1.5;S=np.maximum(S,s)
    K=bump(full((92,96,106),(h,w))*(.55+.5*fbm(r,40,4,1,w,h))[...,None],h2,.4,1.5,.14,.6);K*=(1-.55*S)[...,None];C*=(1-.6*ss(100,60,X))[...,None];C=mix(C,K,a);A=np.maximum(A*(X>30),a)
    if hot:C=C*1.32+.015
    save(n,C,A)
# ---- the bar of the switch: a groove in black iron, the ends are drawn out into points
def bar(n,w=900,h=170,seed=13):
    r=np.random.default_rng(seed);X,Y=grid(w,h);u=np.minimum(X,w-X);v=np.abs(Y-h/2);D=np.minimum(h/2-4-v,box(X,Y,46,4,w-46,h-4,24));sp=(1-np.clip(v/ (4+u*.55),0,9))*12*(u<60);D=np.maximum(D,np.where(u<60,sp,-9))+(noise(r,9,9,w,h)-.5)*2;A=ss(0,1.6,D)
    m=fbm(r,60,4,1,w,h);f=fbm(r,6,2,1,w,h);g=box(X,Y,66,24,w-66,h-24,14);H=np.minimum(D,11)*1.3+m*8+f*1.4-13*ss(-1,5,g);C=full((78,82,92),(h,w))*(.45+.6*m)[...,None];C=mix(C,full((90,48,28),(h,w))*(.5+.7*f)[...,None],ss(.5,.68,fbm(r,44,4,1,w,h))*.55);C=mix(C,full((168,130,68),(h,w)),ss(2.4,1.2,np.abs(g+4))*ss(.3,.45,fbm(r,20,3,1,w,h)))
    C=bump(C,H,.4,1.5,.13,.55);C*=(1-.72*ss(0,8,g))[...,None];C*=(1-.4*ss(26,0,g-0)*(g>0)*ss(h*.6,0,Y))[...,None];save(n,C,A)
def boss(n,s=150):
    r=np.random.default_rng(4);X,Y=grid(s,s);x,y=X-s/2,Y-s/2;d=np.hypot(x,y);a=np.arctan2(y,x);R=56+9*np.abs(np.cos(a*4))**6;D=R-d;m=fbm(r,30,4,1,s,s);H=np.minimum(D,8)*1.6+np.sqrt(np.clip(1-(d/36)**2,0,1))*26-6*ss(4,1,np.abs(d-40))+m*5
    e=np.asarray(Image.open(f'{src}/duel.png').convert('L').crop((160,0,480,205)).resize((64,41),Image.LANCZOS),np.float32)/255;E=np.zeros((s,s),np.float32);E[s//2-23:s//2+18,s//2-32:s//2+32]=e;H=H+E*4
    C=mix(full((96,100,110),(s,s))*(.5+.6*m)[...,None],full((206,162,86),(s,s)),np.maximum(E,ss(4,2,np.abs(d-47))));save(n,bump(C,H,.42,1.45,.15,.6),ss(0,1.6,D))
# ---- stone
def stones(r,X,Y,w,h,seam,seed_tint=(112,110,112)):
    m=fbm(r,90,5,1,w,h);f=fbm(r,9,3,1,w,h);pit=ss(.66,.8,fbm(r,8,2,1,w,h));H=m*16+f*6-pit*5-9*ss(4,0,seam);C=full(seed_tint,(h,w))*(.42+.55*m+.4*(f-.5))[...,None];C*=(1-.62*ss(4.5,.5,seam))[...,None]
    return C,H,m,f
def crack(r,X,Y,x,y,a,l):
    d=np.full(X.shape,1e3,np.float32)
    for i in range(int(l//7)):
        a+=r.normal(0,.42);x2,y2=x+np.cos(a)*7,y+np.sin(a)*7;t=np.clip(((X-x)*(x2-x)+(Y-y)*(y2-y))/49,0,1);d=np.minimum(d,np.hypot(X-x-t*(x2-x),Y-y-t*(y2-y))-1.7*(1-i*7/l));x,y=x2,y2
    return d
def finish(r,C,H,X,Y,w,h,op,moss,low):
    """moss above and below, blood that ran down, the shade of the opening"""
    for _ in range(9):c=crack(r,X,Y,r.uniform(0,w),r.uniform(0,h),r.uniform(0,6),r.uniform(50,150));H=H-6*ss(2,-1,c);C*=(1-.5*ss(1.6,-.6,c))[...,None]
    H=H+np.minimum(op,16)*.95;C=bump(C,H,.42,1.42,.13);g=ss(.5,.66,fbm(r,40,4,1,w,h)*.8+moss);C=mix(C,full((58,72,34),(h,w))*(.35+.95*fbm(r,5,2,1,w,h))[...,None],g*.8);return C
def gate(n,w=620,h=860,seed=21):
    r=np.random.default_rng(seed);X,Y=grid(w,h);x=X-w/2;hw,spring,top,sill=226,384,62,566
    # the pointed opening: two arcs that meet above
    R=(hw*hw+(spring-top)**2)/(2*hw);ar=R-np.hypot(np.abs(x)+R-hw,np.minimum(Y-spring,0));sd=hw-np.abs(x);inn=np.where(Y<spring,ar,sd);O=np.minimum(inn,sill-Y);op=-O
    # the outer edge: broad jambs, a gable with a broken edge
    out=np.minimum(w/2-10-np.abs(x),h-6-Y);gab=np.where(Y<spring,(R+70)-np.hypot(np.abs(x)+R-hw,Y-spring),99);D=np.minimum(out,gab);pl=box(X,Y,4,sill+8,w-4,h-4,10);D=np.maximum(D,pl)+(fbm(r,24,3,1,w,h)-.5)*8;A=ss(0,2,D)*ss(0,2,op)
    # courses: along the arch above, straight in the jambs
    an=np.arctan2(np.minimum(Y-spring,0),np.abs(x)+R-hw)*R;c1=np.abs((an%66)-33);c1=33-c1;c2=33-np.abs(((Y-spring)%66)-33);seam=np.where(Y<spring,c1,c2);seam=np.minimum(seam,np.where(Y<sill,np.abs(op-34)+0,99));seam=np.where(pl>0,np.minimum(pl,99),seam)
    C,H,m,f=stones(r,X,Y,w,h,seam);rnd=np.floor(np.where(Y<spring,an,Y-spring)/66)+(x>0)*17+(op>34)*31;C*=(.8+.42*np.modf(np.abs(np.sin(rnd*12.9898)*43758.5))[0])[...,None]
    H+=ss(0,5,D)*0+np.minimum(D,14)*.8
    # the slab for the name: cut deeper, with a worn gold line
    s=box(X,Y,30,sill+30,w-30,h-30,18);H-=9*ss(-2,6,s);C*=(1-.42*ss(0,10,s))[...,None];C=mix(C,full((168,130,68),(h,w)),ss(2.6,1.2,np.abs(s-11))*ss(.36,.5,fbm(r,24,3,1,w,h))*.9)
    C=finish(r,C,H,X,Y,w,h,np.where(pl>0,30,op),.06*ss(200,60,Y)+.1*ss(h-150,h,Y)-.1*ss(0,20,s),0);C*=(1-.5*ss(14,0,op)*(pl<=0))[...,None]
    # the keystone: iron shield with a crown
    kx,ky=0,54;q=np.minimum(46-np.abs(x-kx),np.minimum(Y-8,(98-Y)-np.abs(x-kx)*.55+0));a=ss(0,2,q);E=np.zeros((h,w),np.float32);e=np.asarray(Image.open(f'{src}/duel.png').convert('L').crop((160,0,480,205)).resize((72,46),Image.LANCZOS),np.float32)/255;E[20:66,w//2-36:w//2+36]=e;H2=np.minimum(q,9)*1.6+E*5+f*4;K=bump(mix(full((74,77,86),(h,w))*(.5+.6*m)[...,None],full((206,162,86),(h,w)),E),H2,.4,1.5,.15,.5);C=mix(C*(1-.5*ss(-12,0,q)*(q<0))[...,None],K,a);A=np.maximum(A,a);save(n,C,A)
def frame(n,w=420,h=420,t=46,seed=27):
    r=np.random.default_rng(seed);X,Y=grid(w,h);o=box(X,Y,3,3,w-3,h-3,16);D=o+(fbm(r,24,3,1,w,h)-.5)*7;op=t-o;A=ss(0,2,D)*ss(0,2,op);k=np.where(np.minimum(X,w-X)<np.minimum(Y,h-Y),(Y-t)%82,(X-t)%82);seam=np.where(o<t,np.minimum(k,82-k),99);C,H,m,f=stones(r,X,Y,w,h,seam);H+=np.minimum(D,12)*.8;C=finish(r,C,H,X,Y,w,h,op,.03,0);C*=(1-.5*ss(10,0,op))[...,None];save(n,C,A)
def grate(n,w=460,h=560,seed=31):
    r=np.random.default_rng(seed);X,Y=grid(w,h);step=w/6;v=np.abs(((X)%step)-step/2);hz=np.abs(((Y-18)%84)-42);low=h-10-0*X;tip=(h-4-Y);bv=np.where(tip<60,np.minimum(np.interp(tip,[0,34,60],[0,17,9]),99)-v,9-v);bh=np.where((Y<h-64),8-hz,-9);D=np.maximum(bv,bh);H=np.sqrt(np.clip(np.maximum(bv,0)*2,0,18))*3.6+(np.maximum(bh,0)>0)*np.sqrt(np.clip(bh*2,0,18))*3.2;m=fbm(r,40,4,1,w,h);f=fbm(r,6,2,1,w,h);C=mix(full((70,73,82),(h,w))*(.5+.6*m)[...,None],full((98,52,30),(h,w))*(.5+.7*f)[...,None],ss(.42,.62,fbm(r,34,4,1,w,h))*.8);cr=np.hypot(v,hz);H+=np.sqrt(np.clip(1-(cr/9)**2,0,1))*9;save(n,bump(C,H+f*3,.4,1.5,.12,.4),ss(0,1.6,D),84)
# ---- a scrap of parchment held by a nail, with a seal of wax
def parch(n,w=560,h=170,seed=41):
    r=np.random.default_rng(seed);X,Y=grid(w,h);D=box(X,Y,10,12,w-10,h-10)+(fbm(r,40,4,1,w,h)-.5)*22+(noise(r,6,6,w,h)-.5)*5;A=ss(0,1.6,D);m=fbm(r,90,5,1,w,h);f=fbm(r,6,3,1,w,h);C=full((206,178,128),(h,w))*(.6+.5*m+.12*(f-.5))[...,None];C=mix(C,full((92,58,28),(h,w)),ss(34,0,D)*.7);C=mix(C,full((22,14,10),(h,w)),ss(8,0,D)*.7);C=mix(C,full((120,80,40),(h,w)),ss(3,1,np.abs(np.hypot(X-120,(Y-120))-52+m*9))*.25)
    H=m*14+f*3+4*np.sin(X*.03+m*5);C=bump(C,H,.3,1.15,.3);a,s=rivet(X,Y,w/2,24,11);C*=(1-.6*s)[...,None]*(1-.35*np.exp(-np.hypot(X-w/2-6,Y-32)/12))[...,None];C=mix(C,bump(full((88,92,102),(h,w)),a*1.5,.5,1.5,.15,.7),(a>0)*1.)
    x,y=X-(w-66),Y-(h-58);d=np.hypot(x,y);an=np.arctan2(y,x);Rr=45+5*np.sin(an*5+1)+4*np.sin(an*3);q=Rr-d;e=np.asarray(Image.open(f'{src}/duel.png').convert('L').resize((52,52),Image.LANCZOS),np.float32)/255;E=np.zeros((h,w),np.float32);cy,cx=int(h-58),int(w-66);E[cy-26:cy+26,cx-26:cx+26]=e;Hw=np.minimum(q,9)*1.5-7*ss(30,33,Rr-q+0)*0-6*ss(33,29,d)+E*6+m*5;Wx=bump(full((132,14,20),(h,w)),Hw,.4,1.45,.2,.7);C*=(1-.4*ss(8,0,-q)*(q<0))[...,None];C=mix(C,Wx,ss(0,1.6,q));A=np.maximum(A,ss(0,1.6,q));save(n,C,A)
iron('iron');iron('iron-h',hot=1);red('red');red('red-h',hot=1);ribbon('ribbon');ribbon('ribbon-h',hot=1);bar('bar');boss('boss');gate('gate');gate('gate2',seed=22);gate('gate3',seed=29);frame('frame');grate('grate');parch('parch')
