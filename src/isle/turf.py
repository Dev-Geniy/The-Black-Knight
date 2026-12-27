# the floor of the island seen from a man's height: python3 turf.py [0 1 9], after tex.py, which paints the other kinds
#   0 meadow   1 floor of the fir forest   9 moss, which the shader lays in patches over 1 and 2
# nothing larger than a hand may stand out here: a spot that the eye finds once it finds again every four metres
import sys
exec(open('tex.py',encoding='utf-8').read().split('# 0 meadow')[0])
want=sys.argv[1:] or['0','1','9']
def stroke(L,b,w,c,z):
    def f(q,hh):q.move_to(-L/2,0);q.curve_to(-L*.2,b,L*.2,b,L/2,0);q.set_line_cap(1);q.set_source_rgb(*((z,)*3 if hh else c));q.set_line_width(w);q.stroke()
    return f
def twig(L,b,w,c):
    n=[(U(-.3,.35),U(-1,1)) for _ in range(rs.randint(2,5))]
    def f(q,hh):
        for v,o in((.55,1.),(1.,.55)):
            q.set_line_cap(1);q.set_source_rgb(*((.6+.4*v,)*3 if hh else [k*v for k in c]));q.set_line_width(w*o);q.move_to(-L/2,0);q.curve_to(-L*.2,b,L*.2,-b*.4,L/2,b*.3);q.stroke()
            q.set_line_width(w*o*.5)
            for t,s in n:q.move_to(t*L,b*.25*(1-t*2));q.line_to(t*L+L*.13,s*L*.16);q.stroke()
    return f
def cone(q,hh):
    for i in range(12):
        r=6.6*math.sin((i+1.2)/13.5*math.pi)**.7
        for j in(-1,0,1):
            q.arc(j*r*.62+(i%2-.5)*1.6,i*3.1-18,2.9,0,6.3);v=.55+.035*i;k=.72+.3*(j==0)+.12*(i%2);q.set_source_rgb(*((v,)*3 if hh else (.30*k,.205*k,.135*k)));q.fill()
def trefoil(R0,c,z):
    def f(q,hh):
        for i in range(3):
            q.save();q.rotate(i*2.094);q.move_to(0,0);q.curve_to(R0*.9,-R0*.5,R0*.7,-R0*1.45,0,-R0*1.1);q.curve_to(-R0*.7,-R0*1.45,-R0*.9,-R0*.5,0,0)
            if hh:q.set_source_rgb(z,z,z)
            else:g=cairo.RadialGradient(0,0,0,0,0,R0*1.5);g.add_color_stop_rgb(0,*[v*.55 for v in c]);g.add_color_stop_rgb(1,*c);q.set_source(g)
            q.fill();q.restore()
    return f
def feather(L,c,z):
    # a stem of moss with its little leaves
    def f(q,hh):
        q.set_line_cap(1);q.set_line_width(1.15);n=int(L/2.1)
        for i in range(n):
            t=i/n;v=.6+.55*t;q.set_source_rgb(*((z*(.75+.25*t),)*3 if hh else [min(1,k*v) for k in c]));y=-L*t;l=3.6*(1-t*.75);q.move_to(-l,y-l*.8);q.line_to(0,y);q.line_to(l,y-l*.8);q.stroke()
    return f
at=lambda n,x,y:n[int(y)%S,int(x)%S]
def soft(n,a):return 1+a*(n-n.mean())/n.std()*.5 # drift without a spot
if '0' in want:
    s=Sheet((40,36,20));fl=noise(5,41,3)*4*math.pi
    for k in range(1500):s.put(U(0,S),U(0,S),U(0,6.283),1,leaf(U(9,20),mixc((.16,.17,.07),(.33,.27,.14),rs.rand()),.12+.1*rs.rand()),30)
    for k in range(34000):
        x,y=U(0,S),U(0,S);d=k/34000;z=.22+.78*d;c=mixc((.150,.205,.070),(.335,.385,.140),rs.rand()*.55+.45*d)
        if rs.rand()<.13:c=mixc(c,(.52,.45,.24),U(.4,1))
        s.put(x,y,at(fl,x,y)+rs.randn()*.75,1,blade(U(15,40)*(1.1-.35*d),U(.8,1.9),U(-10,10),c,z),45)
        if k%62==0:
            for q in range(rs.randint(1,4)):s.put(x+U(-26,26),y+U(-26,26),U(0,6.283),1,trefoil(U(4.5,7.5),mixc((.17,.26,.10),(.27,.36,.15),rs.rand()),.45+.5*d),20)
    c,h=s.get();c=c*soft(n1,.05)[...,None];out('t0',c,h+.22*n2,1.15,.7)
if '1' in want:
    s=Sheet((37,28,21))
    for k in range(1400):v=U(.7,1.15);s.put(U(0,S),U(0,S),0,1,stone(U(3,11),(.175*v,.13*v,.095*v),U(.1,.3)),30)
    for k in range(500):s.put(U(0,S),U(0,S),U(0,6.283),1,leaf(U(14,26),mixc((.20,.145,.09),(.33,.25,.16),rs.rand()),.2+.1*rs.rand(),rs.randint(2)),30)
    P=[(.33,.215,.125),(.41,.285,.175),(.25,.17,.115),(.36,.30,.225),(.20,.145,.105),(.30,.235,.16)]
    for k in range(30000):
        d=k/30000;x,y,a=U(0,S),U(0,S),U(0,6.283);v=U(.72,1.12)*(.72+.38*d);c=[q*v for q in P[rs.randint(6)]];L=U(10,23);z=.28+.5*d
        s.put(x,y,a,1,stroke(L,U(-3.4,3.4),U(1.,1.6),c,z),25)
        if k%4==0:s.put(x+2,y+1,a+U(-.3,.3),1,stroke(L,U(-3,3),1.2,c,z),25)
    for k in range(520):
        x,y=U(0,S),U(0,S);c=mixc((.17,.20,.08),(.27,.30,.125),rs.rand())
        for q in range(rs.randint(3,11)):s.put(x+rs.randn()*8,y+rs.randn()*8,U(0,6.283),1,feather(U(6,13),c,U(.5,.75)),20)
    for k in range(46):s.put(U(0,S),U(0,S),U(0,6.283),1,twig(U(40,120),U(-12,12),U(2.2,4.6),mixc((.22,.17,.125),(.36,.30,.235),rs.rand())),90)
    for k in range(15):s.put(U(0,S),U(0,S),U(0,6.283),U(.8,1.15),cone,30)
    for k in range(4200):v=U(.8,1.2);s.put(U(0,S),U(0,S),U(0,6.283),1,stroke(U(9,19),U(-3,3),U(.9,1.4),[q*v for q in P[rs.randint(4)]],U(.75,.95)),25)
    for k in range(85):s.put(U(0,S),U(0,S),U(0,6.283),1,trefoil(U(4,6.5),mixc((.20,.27,.10),(.29,.36,.14),rs.rand()),.95),20)
    c,h=s.get();out('t1',c*soft(n1,.05)[...,None]*soft(n2,.08)[...,None],h*.9+.22*n2,1.15,.75)
if '9' in want:
    s=Sheet((24,27,13));cu=[(U(0,S),U(0,S),U(22,74),rs.rand()) for _ in range(330)];hill=np.zeros((S,S),np.float32);yy,xx=np.mgrid[0:S,0:S].astype(np.float32);hue=np.full((S,S),.5,np.float32)
    for x,y,r,t in cu:
        dx=np.abs(xx-x);dy=np.abs(yy-y);d=np.hypot(np.minimum(dx,S-dx),np.minimum(dy,S-dy)*1.15)/r;b=np.sqrt(np.clip(1-d*d,0,1))*(.5+.5*r/74);m=b>hill;hill=np.where(m,b,hill);hue=np.where(m,t,hue)
    for k in range(21000):
        x,y=U(0,S),U(0,S);d=k/21000;t=at(hue,x,y);b=at(hill,x,y);c=mixc((.150,.195,.060),(.315,.345,.120),min(1,.15+.4*b+.3*t+.25*rs.rand()));c=mixc(c,(.30,.26,.12),max(0,rs.rand()*1.3-.95));s.put(x,y,U(0,6.283),1,feather(U(8,19),c,.35+.6*d),25)
    for k in range(900):s.put(U(0,S),U(0,S),U(0,6.283),1,stroke(U(9,20),U(-3,3),1.3,mixc((.24,.165,.10),(.38,.29,.18),rs.rand()),.85),25)
    for k in range(700):s.put(U(0,S),U(0,S),U(0,6.283),1,blade(U(14,34),U(.8,1.5),U(-9,9),mixc((.17,.24,.08),(.33,.38,.15),rs.rand()),.95),45)
    for k in range(120):s.put(U(0,S),U(0,S),U(0,6.283),1,trefoil(U(4,7),mixc((.18,.27,.10),(.28,.36,.14),rs.rand()),1.),20)
    c,h=s.get();c=c*(.8+.28*hill)[...,None];out('t9',c,.7*h+.5*hill,1.3,.6)
