import cairocffi as cairo,numpy as np,cv2,math
T=512;rs=np.random.RandomState(9);U=lambda a,b:a+(b-a)*rs.rand()
mix=lambda a,b,t:[a[i]+(b[i]-a[i])*t for i in range(3)]
def tile(f):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,T,T);q=cairo.Context(s);q.set_line_cap(1);q.translate(T/2,T);f(q);a=np.ndarray((T,T,4),np.uint8,s.get_data()).astype(np.float32)/255;A=a[...,3:4];c=a[...,2::-1]/np.maximum(A,1e-3)
    w=(A>.5).astype(np.float32);acc=c*w;W=w.copy();r=c*w;done=w.copy()
    for k in range(9):
        sg=2**k*.8;x=cv2.GaussianBlur(acc,(0,0),sg);y=cv2.GaussianBlur(W[...,0],(0,0),sg)[...,None];n=(y>.004)&(done<.5);r=np.where(n,x/np.maximum(y,1e-4),r);done=np.where(n,1,done)
    r=np.where(done>.5,r,(acc.sum((0,1))/W.sum()));return np.dstack([np.clip(r,0,1),A])
def leaf(q,x,y,a,L,w,c,lobed=False,sh=.62):
    q.save();q.translate(x,y);q.rotate(a)
    if lobed:
        q.move_to(0,0)
        for sg in(1,-1):
            P=[(.10,.12),(.42,.2),(.2,.36),(.55,.5),(.24,.62),(.38,.8),(.1,.88)] if sg>0 else [(.1,.88),(.38,.8),(.24,.62),(.55,.5),(.2,.36),(.42,.2),(.10,.12)]
            for u,v in P:q.line_to(sg*u*w*2,-v*L)
            if sg>0:q.line_to(0,-L)
        q.close_path()
    else:q.move_to(0,0);q.curve_to(w,-L*.25,w*.9,-L*.65,0,-L);q.curve_to(-w*.9,-L*.65,-w,-L*.25,0,0)
    g=cairo.LinearGradient(-w,0,w,0);g.add_color_stop_rgb(0,*[v*sh for v in c]);g.add_color_stop_rgb(.48,*[v*.95 for v in c]);g.add_color_stop_rgb(.52,*[min(1,v*1.12) for v in c]);g.add_color_stop_rgb(1,*[v*.86 for v in c]);q.set_source(g);q.fill();q.set_source_rgba(*[min(1,v*1.4) for v in c],.5);q.set_line_width(1);q.move_to(0,0);q.line_to(0,-L*.92);q.stroke();q.restore()
def fir(q):
    def spray(x,y,a,L,d):
        q.save();q.translate(x,y);q.rotate(a);n=int(L/2.0)
        for k in range(n):
            t=k/n;yy=-t*L
            for sg in(-1,1):
                l=(17-6*t)*U(.8,1.15);an=sg*(1.0-.35*t+U(-.12,.12));c=mix((.055,.12,.065),(.17,.27,.12),min(1,U(0,.75)+.35*t));q.set_source_rgb(*c);q.set_line_width(2.1);q.move_to(0,yy);q.line_to(math.sin(an)*l,yy-math.cos(an)*l);q.stroke()
        q.set_source_rgb(.20,.14,.09);q.set_line_width(max(1.4,4-d*1.2));q.move_to(0,4);q.line_to(0,-L*.97);q.stroke();q.restore()
    for k in range(13):
        t=(k+1)/14.;y=-30-t*420;L=215*(1-t)**.75+34
        for sg in(-1,1):spray(0,y,sg*(1.12-.35*t+U(-.06,.06)),L*U(.88,1.05),1)
    spray(0,0,0,490,0)
def cluster(cols,L,W,lob,n,R0=205):
    def f(q):
        q.set_source_rgb(.22,.16,.11)
        for k in range(9):
            a=U(-1.5,1.5);q.set_line_width(4);q.move_to(0,-20);q.curve_to(0,-130,math.sin(a)*90,-200-math.cos(a)*40,math.sin(a)*190,-256-math.cos(a)*170);q.stroke()
        for k in range(n):
            t=k/n;r=R0*math.sqrt(rs.rand())*(1.06-.35*t);a=U(0,6.283);x=math.cos(a)*r;y=-256+math.sin(a)*r;c=mix(cols[0],cols[1],min(1,.15+.75*t*U(.6,1.2)+.12*(-math.sin(a))));leaf(q,x,y,math.atan2(x,-(y+230))*.8+U(-.9,.9),L*U(.75,1.2),W*U(.8,1.15),c,lob)
    return f
def palm(q):
    q.set_source_rgb(.36,.38,.16)
    for k in range(92):
        t=k/92.;y=-8-t*490
        for sg in(-1,1):
            l=(150*math.sin(math.pi*min(1,(t*.93+.09)))**.7+12)*U(.92,1.05);a=sg*(1.18-.62*t+U(-.05,.05));c=mix((.12,.20,.06),(.34,.42,.14),min(1,U(.1,.8)+.2*t));leaf(q,0,y,a,l,5.2,c)
    q.set_line_width(5);q.set_source_rgb(.40,.40,.18);q.move_to(0,0);q.line_to(0,-498);q.stroke()
def fern(q):
    for m,(a0,L) in enumerate([(-.95,400),(.95,400),(-.5,455),(.52,450),(0,490)]):
        q.save();q.rotate(a0*.9)
        for k in range(40):
            t=k/40.;y=-20-t*(L-20)
            for sg in(-1,1):leaf(q,sg*0,y,sg*(1.25-.5*t),(74*(1-t)**.8+8)*min(1,t*6+.35),7.5,mix((.10,.19,.05),(.27,.40,.11),min(1,.15*m+U(0,.6)+.2*t)))
        q.set_source_rgb(.22,.24,.09);q.set_line_width(3);q.move_to(0,0);q.line_to(0,-L);q.stroke();q.restore()
def vine(q):
    for m in range(7):
        x=(m-3)*62+U(-14,14);L=U(330,508);p=U(0,6);pts=[(x+9*math.sin(y/46+p),-T+y) for y in np.arange(0,L,6)];q.set_source_rgb(.17,.17,.07);q.set_line_width(3.6);q.move_to(*pts[0]);[q.line_to(*a) for a in pts[1:]];q.stroke()
        for k,(a,b) in enumerate(pts):
            if k%2==0:leaf(q,a,b,math.pi+U(-1.5,1.5),U(22,42),U(8,13),mix((.09,.17,.04),(.30,.42,.12),rs.rand()))
def twig(q):
    q.scale(1.32,1.32)
    def br(x,y,a,L,w,d):
        X=x+math.sin(a)*L;Y=y-math.cos(a)*L;v=U(.75,1.1);q.set_source_rgb(.27*v,.235*v,.205*v);q.set_line_width(w);q.move_to(x,y);q.curve_to(x+math.sin(a+.25)*L*.4,y-math.cos(a+.25)*L*.4,X-math.sin(a-.2)*L*.3,Y+math.cos(a-.2)*L*.3,X,Y);q.stroke()
        if d<6:
            for k in range(2 if d else 3):br(X,Y,a+U(-.75,.75),L*U(.6,.82),w*.64,d+1)
            if rs.rand()<.6:t=U(.4,.8);br(x+(X-x)*t,y+(Y-y)*t,a+(1 if rs.rand()<.5 else -1)*U(.5,.95),L*.62,w*.5,d+1)
    br(0,0,0,118,13,0)
def moss(q):
    for k in range(420):
        x=U(-235,235);L=U(120,500)*(1-abs(x)/420);c=mix((.17,.19,.10),(.42,.45,.28),rs.rand());q.set_source_rgba(*c,.95);q.set_line_width(U(1.5,3.2));q.move_to(x*.8,-T);q.curve_to(x+U(-20,20),-T+L*.4,x+U(-26,26),-T+L*.7,x+U(-20,20),-T+L);q.stroke()
A=[tile(f) for f in(fir,cluster([(.09,.15,.04),(.33,.42,.13)],50,17,True,560),cluster([(.05,.12,.04),(.22,.38,.10)],82,20,False,230,190),palm,fern,vine,twig,moss)]
im=np.concatenate([np.concatenate(A[:4],1),np.concatenate(A[4:],1)],0);cv2.imwrite('tx/leaves.webp',(np.dstack([im[...,2::-1],im[...,3]])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
v=im[...,:3]*im[...,3:]+(1-im[...,3:])*np.array([.55,.65,.8]);cv2.imwrite('/tmp/leaf.png',(v[...,::-1]*255).astype(np.uint8))
