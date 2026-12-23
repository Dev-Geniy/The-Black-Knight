import cairocffi as cairo,numpy as np,cv2,math,os
S=1024;os.makedirs('tx',exist_ok=True)
def noise(L,seed,o=5,g=.55):
    r=np.random.RandomState(seed);s=0;a=1;t=0;L=2**int(round(math.log2(L)))
    for k in range(o):
        m=L*2**k
        if m>S//2:break
        q=r.rand(m,m).astype(np.float32);q=np.pad(q,2,'wrap');b=cv2.resize(q,None,fx=S//m,fy=S//m,interpolation=cv2.INTER_CUBIC);p=2*S//m;s=s+a*b[p:p+S,p:p+S];t+=a;a*=g
    return s/t
bl=lambda a,s:cv2.GaussianBlur(np.pad(a.astype(np.float32),((64,64),(64,64))+((0,0),)*(a.ndim-2),'wrap'),(0,0),s)[64:-64,64:-64]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
class Sheet: # colour and height are drawn together, everything wraps round the edges
    def __init__(s,col):
        s.c=cairo.ImageSurface(cairo.FORMAT_RGB24,S,S);s.h=cairo.ImageSurface(cairo.FORMAT_RGB24,S,S);s.C=cairo.Context(s.c);s.H=cairo.Context(s.h);s.C.set_source_rgb(*[v/255 for v in col]);s.C.paint();s.H.set_source_rgb(0,0,0);s.H.paint()
    def put(s,x,y,a,k,f,R=60):
        for ox in(-S,0,S):
            for oy in(-S,0,S):
                X,Y=x+ox,y+oy
                if -R<X<S+R and -R<Y<S+R:
                    for q,hh in((s.C,0),(s.H,1)):q.save();q.translate(X,Y);q.rotate(a);q.scale(k,k);f(q,hh);q.restore()
    def get(s):
        g=lambda z:np.ndarray((S,S,4),np.uint8,z.get_data())[...,2::-1].astype(np.float32)/255
        return g(s.c),g(s.h)[...,0]
def out(name,col,h,k=1.,amb=.5):
    h=(h-h.min())/(np.ptp(h)+1e-6);ao=np.clip(1+(h-bl(h,9))*amb*2.2,.45,1.35);col=np.clip(col*ao[...,None],0,1);cv2.imwrite(f'tx/{name}.webp',(col[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
    H=cv2.resize(h,(512,512),interpolation=cv2.INTER_AREA);P=np.pad(H,1,'wrap');gx=(P[1:-1,2:]-P[1:-1,:-2])*14*k;gy=(P[2:,1:-1]-P[:-2,1:-1])*14*k;l=np.sqrt(gx*gx+gy*gy+1);nm=np.dstack([-gx/l*.5+.5,-gy/l*.5+.5,H]);cv2.imwrite(f'tx/{name}_n.webp',(nm[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
rs=np.random.RandomState(5);U=lambda a,b:a+(b-a)*rs.rand()
def mixc(a,b,t):return [a[i]+(b[i]-a[i])*t for i in range(3)]
def blade(L,w,b,c,z):
    def f(q,hh):
        q.move_to(-w,0);q.curve_to(-w*.8,-L*.4,b-w*.4,-L*.8,b*1.6,-L);q.curve_to(b+w*.4,-L*.7,w*.9,-L*.35,w,0);q.close_path()
        if hh:g=cairo.LinearGradient(0,0,0,-L);g.add_color_stop_rgba(0,z*.5,z*.5,z*.5,1);g.add_color_stop_rgba(1,z,z,z,1);q.set_source(g)
        else:g=cairo.LinearGradient(0,0,0,-L);d=[v*.5 for v in c];g.add_color_stop_rgb(0,*d);g.add_color_stop_rgb(.6,*c);g.add_color_stop_rgb(1,*[min(1,v*1.25) for v in c]);q.set_source(g)
        q.fill()
    return f
def leaf(L,c,z,kind=0):
    def f(q,hh):
        w=L*(.34 if kind==0 else .5)
        if kind==2: # lobed
            q.move_to(0,L*.5)
            for sgn in(1,-1):
                for t in range(4):
                    y=L*(.4-t*.27) if sgn>0 else L*(-.41+t*.27);q.curve_to(sgn*w*1.1,y,sgn*w*1.1,y-sgn*L*.16,sgn*w*.35,y-sgn*L*.2)
            q.close_path()
        else:q.move_to(0,-L*.5);q.curve_to(w,-L*.25,w,L*.2,0,L*.5);q.curve_to(-w,L*.2,-w,-L*.25,0,-L*.5);q.close_path()
        if hh:q.set_source_rgb(z,z,z);q.fill_preserve();q.set_source_rgba(0,0,0,.35);q.set_line_width(1.4);q.stroke()
        else:
            g=cairo.LinearGradient(-w,0,w,0);g.add_color_stop_rgb(0,*[v*.78 for v in c]);g.add_color_stop_rgb(.5,*c);g.add_color_stop_rgb(1,*[min(1,v*1.18) for v in c]);q.set_source(g);q.fill_preserve();q.set_source_rgba(0,0,0,.35);q.set_line_width(.9);q.stroke()
            q.set_source_rgba(c[0]*.5,c[1]*.45,c[2]*.4,.8);q.set_line_width(1);q.move_to(0,-L*.48);q.line_to(0,L*.62);q.stroke();q.set_line_width(.5)
            for t in(-.25,-.05,.15):q.move_to(0,t*L);q.line_to(w*.55,(t-.16)*L);q.move_to(0,t*L);q.line_to(-w*.55,(t-.16)*L)
            q.stroke()
    return f
def stone(R0,c,z,m=9):
    p=[(math.cos(i/m*6.283)*R0*U(.72,1.05),math.sin(i/m*6.283)*R0*U(.6,.95)) for i in range(m)]
    def f(q,hh):
        q.move_to((p[0][0]+p[-1][0])/2,(p[0][1]+p[-1][1])/2)
        for i in range(m):a,b=p[i],p[(i+1)%m];q.curve_to(*a,*a,(a[0]+b[0])/2,(a[1]+b[1])/2)
        q.close_path();g=cairo.RadialGradient(-R0*.3,-R0*.35,0,0,0,R0*1.1)
        if hh:g.add_color_stop_rgb(0,z,z,z);g.add_color_stop_rgb(.7,z*.8,z*.8,z*.8);g.add_color_stop_rgb(1,z*.3,z*.3,z*.3)
        else:g.add_color_stop_rgb(0,*[min(1,v*1.22) for v in c]);g.add_color_stop_rgb(.65,*c);g.add_color_stop_rgb(1,*[v*.5 for v in c])
        q.set_source(g);q.fill()
    return f
n1,n2,n3=noise(4,1),noise(16,2,5),noise(64,3,4)
def tint(col,a,lo,hi):return col*(lo+(hi-lo)*a)[...,None]
# 0 meadow
s=Sheet((38,44,20))
for k in range(26000):
    x,y=U(0,S),U(0,S);t=n1[int(y),int(x)];z=.25+.75*k/26000;c=mixc((.20,.27,.085),(.40,.45,.16),rs.rand());c=mixc(c,(.56,.50,.24),max(0,rs.rand()*1.6-1.05+(t-.5)));s.put(x,y,U(0,6.283),1,blade(U(16,38),U(1.1,2.3),U(-9,9),c,z),45)
for k in range(170):
    x,y=U(0,S),U(0,S);c=(.21,.31,.11)
    for q in range(3):s.put(x,y,q*2.09+U(-.2,.2),1,lambda Q,hh,c=c:(Q.arc(0,-4,3.5,0,6.3),Q.set_source_rgb(*((.95,)*3 if hh else c)),Q.fill()),20)
c,h=s.get();c=tint(c,n1,.82,1.2);out('t0',c,h+.25*n2,1.,.55)
# 1 fir forest floor
s=Sheet((46,33,22))
for k in range(170):s.put(U(0,S),U(0,S),0,1,stone(U(8,26),(.17,.21,.09),.3),40)
for k in range(24000):
    c=mixc((.27,.17,.10),(.50,.34,.20),rs.rand());z=.3+.6*k/24000;L=U(9,22)
    s.put(U(0,S),U(0,S),U(0,6.283),1,lambda q,hh,c=c,z=z,L=L,b=U(-3,3):(q.move_to(-L/2,0),q.curve_to(-L*.2,b,L*.2,b,L/2,0),q.set_source_rgb(*((z,)*3 if hh else c)),q.set_line_width(1.35),q.stroke()),25)
for k in range(60):
    L=U(50,130);c=mixc((.26,.19,.13),(.40,.31,.23),rs.rand());s.put(U(0,S),U(0,S),U(0,6.283),1,lambda q,hh,c=c,L=L,b=U(-14,14):(q.move_to(-L/2,0),q.curve_to(-L*.2,b,L*.2,-b*.4,L/2,b*.3),q.set_source_rgb(*((1,)*3 if hh else c)),q.set_line_width(4),q.stroke(),q.move_to(0,b*.2),q.line_to(L*.2,-14),q.set_line_width(2),q.stroke()),90)
for k in range(22):
    def cone(q,hh):
        for i in range(9):
            for j in(-1,0,1):q.arc(j*4.2*(1-abs(i-4)/6),i*3.6-15,3.1,0,6.3);v=.6+.05*i;q.set_source_rgb(*((v,)*3 if hh else (.36-.012*i+.05*j,.23-.01*i,.13)));q.fill()
    s.put(U(0,S),U(0,S),U(0,6.283),1.1,cone,30)
c,h=s.get();mo=ss(.52,.66,n1+.25*(n2-.5))[...,None];g=np.dstack([.20+.16*n3,.27+.2*n3,.08+.07*n3]);c=c*(1-.8*mo)+.8*mo*g;out('t1',tint(c,n2,.8,1.2),h*(1-.5*mo[...,0])+.5*mo[...,0]*n3,1.1,.6)
# 2 fallen leaves
s=Sheet((44,32,20));pal=[(.40,.27,.14),(.46,.34,.17),(.33,.22,.13),(.50,.39,.21),(.31,.29,.15),(.40,.22,.12),(.27,.31,.13),(.36,.27,.17)]
for k in range(5200):
    c=pal[rs.randint(len(pal))];m_=U(.75,1.15);c=[v*m_ for v in c];s.put(U(0,S),U(0,S),U(0,6.283),1,leaf(U(20,38),c,.25+.72*k/5200,rs.randint(3)),40)
for k in range(24):
    L=U(60,140);s.put(U(0,S),U(0,S),U(0,6.283),1,lambda q,hh,L=L,b=U(-14,14):(q.move_to(-L/2,0),q.curve_to(-L*.2,b,L*.2,-b*.4,L/2,b*.3),q.set_source_rgb(*((1,)*3 if hh else (.30,.22,.15))),q.set_line_width(4.5),q.stroke()),95)
c,h=s.get();out('t2',tint(c,n1,.78,1.18),h,1.,.6)
# 3 sand: wind ripples
yy,xx=np.mgrid[0:S,0:S]/S*2*np.pi;w=3.2*np.sin(xx+2*n1*3)+7*(n1-.5)*2;ph=yy*22+w+1.2*np.sin(3*xx+yy);rp=(np.sin(ph)*.5+.5)**1.6*(.35+.65*ss(.35,.65,noise(3,9,3)));gr=np.random.RandomState(1).rand(S,S).astype(np.float32);h=rp*.8+.2*n2+.10*bl(gr,.7)
c=np.array([.80,.66,.44])*(.80+.26*rp+.16*(n1-.5)+.12*(gr-.5))[...,None];c=c*np.dstack([np.ones((S,S)),1-.05*n2,1-.16*n2]);out('t3',c,h,.55,.35)
# 4 cliff: beds of stone broken by cracks
def cells(m,seed,sx=1.,sy=1.):
    r=np.random.RandomState(seed);p=r.rand(m,2);q=np.concatenate([p+[a,b] for a in(-1,0,1) for b in(-1,0,1)]);y,x=np.mgrid[0:S,0:S]/S;x=x+.05*(n2-.5)+.03*(n1-.5);y=y+.05*(noise(12,seed+50)-.5);d1=np.full((S,S),9.);d2=d1.copy();id_=np.zeros((S,S),int)
    for k,(a,b) in enumerate(q):
        if not(-.4<a<1.4 and -.4<b<1.4):continue
        d=np.hypot((x-a)*sx,(y-b)*sy);n_=d<d1;d2=np.where(n_,d1,np.minimum(d2,d));id_=np.where(n_,k%m,id_);d1=np.where(n_,d,d1)
    return d1,d2-d1,r.rand(m)[id_],r.rand(m)[id_]
d1,e1,r1,s1=cells(34,4,.75,1.6);d2,e2,r2,s2=cells(210,6,.8,1.5);st=np.sin(yy*5+5*n1+3*n2)*.5+.5
h=.55*r1*ss(0,.03,e1)+.24*r2*ss(0,.012,e2)+.22*n2+.12*n3+.14*st;cr=np.minimum(ss(0,.016,e1),.45+.55*ss(0,.006,e2))
c=np.array([.40,.375,.35])*(.62+.55*h)[...,None];c=c*(1-.18*ss(.5,.75,n1))[...,None]+np.array([.07,.055,.02])*ss(.52,.7,noise(6,77))[...,None]+np.array([.03,.05,.015])*(ss(.58,.72,noise(10,78))*ss(.3,.7,n3))[...,None];c=c*(.38+.62*cr)[...,None];out('t4',c,h*(.6+.4*cr),1.5,.7)
# 5 stony earth
s=Sheet((88,72,54))
for k in range(5200):
    z=(k/5200)**1.5;R0=3+22*(1-k/5200)**2.4*U(.5,1);c=mixc((.40,.35,.30),(.60,.54,.46),rs.rand());m_=U(.72,1.12);c=[v*m_ for v in c];s.put(U(0,S),U(0,S),U(0,6.283),1,stone(R0,c,.45+.5*rs.rand()),32)
c,h=s.get();e=np.array([.40,.32,.23])*(.7+.6*n3)[...,None];mk=ss(.42,.62,n1*.5+n2*.5)[...,None];c=c*(1-mk*.85)+e*mk*.85;out('t5',c,h*(1-.75*mk[...,0])+.3*n3,1.2,.6)
# 6 snow
h=.6*n1+.3*n2+.08*n3+.25*(np.sin(yy*4+6*n1)*.5+.5);c=np.array([.90,.93,.98])*(.86+.14*n2+.05*(gr-.5))[...,None];sp=(gr>.9965)[...,None];c=np.where(sp,1.,c);out('t6',c,h,.35,.3)
# 7 ash and cooled lava
d1,e1,r1,s1=cells(26,8);d2,e2,r2,s2=cells(160,12);rope=np.sin((d1*70+4*n2+6*r1))*.5+.5;h=.5*r1*ss(0,.04,e1)+.22*rope*ss(0,.05,e1)+.25*n2+.2*n3*r2;c=np.array([.155,.14,.145])*(.6+.9*h)[...,None];c=c*(.45+.55*ss(0,.022,e1))[...,None];du=ss(.5,.75,n1)[...,None];c=c*(1-.6*du)+.6*du*np.array([.27,.25,.25])*(.8+.4*n3)[...,None];out('t7',c,h*(1-.5*du[...,0]),1.3,.6)
# 8 jungle: roots, moss, wet leaves
s=Sheet((30,34,16))
for k in range(2600):
    c=mixc((.13,.20,.06),(.30,.36,.12),rs.rand());c=mixc(c,(.36,.24,.12),max(0,rs.rand()*1.5-1));s.put(U(0,S),U(0,S),U(0,6.283),1,leaf(U(22,52),c,.15+.5*k/2600,rs.randint(2)),50)
for k in range(34):
    L=U(200,520);w=U(6,15);b=[U(-60,60) for _ in range(3)]
    def root(q,hh,L=L,w=w,b=b):
        for lw,v in((w,.55),(w*.66,.75),(w*.3,1)):q.move_to(-L/2,0);q.curve_to(-L*.2,b[0],L*.15,b[1],L/2,b[2]);q.set_line_width(lw);q.set_line_cap(1);q.set_source_rgb(*((v,)*3 if hh else (.32*v,.245*v,.16*v)));q.stroke()
    s.put(U(0,S),U(0,S),U(0,6.283),1,root,330)
for k in range(5200):
    x,y=U(0,S),U(0,S)
    if n1[int(y),int(x)]+.3*(n2[int(y),int(x)]-.5)<.5:continue
    c=mixc((.17,.27,.05),(.36,.46,.12),rs.rand());v=U(.5,1);s.put(x,y,0,1,lambda q,hh,c=c,v=v,R0=U(2,6):(q.arc(0,0,R0,0,6.3),q.set_source_rgb(*((v,)*3 if hh else c)),q.fill()),10)
c,h=s.get();out('t8',tint(c,n2,.75,1.2),h+.2*n3,1.2,.65)
# bark, water
d1,e1,r1,s1=cells(60,14,1.9,.45);h=ss(0,.05,e1)*(.55+.45*r1)+.25*noise(8,15)+.15*n3;c=np.array([.34,.25,.18])*(.45+.75*h)[...,None];c+=np.array([.02,.045,.01])*ss(.55,.75,noise(5,16))[...,None];out('bark',c,h,1.6,.7)
w=noise(6,20,5,.62)*.6+noise(11,21,5,.6)*.4;w=1-np.abs(w-.5)*2.6;P=np.pad(cv2.resize(w,(512,512),interpolation=cv2.INTER_AREA),1,'wrap');gx=(P[1:-1,2:]-P[1:-1,:-2])*9;gy=(P[2:,1:-1]-P[:-2,1:-1])*9;l=np.sqrt(gx*gx+gy*gy+1);cv2.imwrite('tx/water.webp',(np.dstack([np.clip(P[1:-1,1:-1],0,1),-gy/l*.5+.5,-gx/l*.5+.5])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
