import numpy as np,ctypes,math,os
HERE=os.path.dirname(os.path.abspath(__file__))
if not os.path.exists(HERE+'/sculpt.so') or os.path.getmtime(HERE+'/sculpt.c')>os.path.getmtime(HERE+'/sculpt.so'):
    os.system(f'cd {HERE} && gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC sculpt.c -o sculpt.so -lm')
lib=ctypes.CDLL(HERE+'/sculpt.so')
PT=np.dtype([('M','f4',12),('p','f4',6),('e','f4',6),('col','f4',3),('k','f4'),('ya','f4'),('yb','f4'),('type','i4'),('mat','i4'),('layer','i4'),('op','i4'),('b0','i4'),('b1','i4')])
QT=np.dtype([('x','f4'),('y','f4'),('z','f4'),('r','f4'),('c','f4',3),('s','f4'),('rough','f4'),('noise','f4')])
assert PT.itemsize==lib.psize()
SKIN,CLOTH,LEATHER,IRON,BONE,FLESH,WOOD,GOLD,CHAR,SLIME,GLOW,HAIR,HORN,RINGS,GHOST,SCALE,MEMB,STEEL,MAIL,BLACK,WOOL,BLADE,FEATHER,DSCALE,BSCALE,LSKIN,LCLOTH=range(27)
BN='pelvis spine chest neck head jaw uaL faL haL uaR faR haR thL shL ftL thR shR ftR e0 e1 e2 e3'.split();BI={n:i for i,n in enumerate(BN)}
PAR=[-1,0,1,2,3,4,2,6,7,2,9,10,0,12,13,0,15,16,2,2,2,2]
A=lambda *v:np.array(v,float)
def lin(h):
    if not isinstance(h,int):return tuple(h)
    c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def rot(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return A([1,0,0],[0,cx,-sx],[0,sx,cx])@A([cy,0,sy],[0,1,0],[-sy,0,cy])@A([cz,-sz,0],[sz,cz,0],[0,0,1])
def axis(d,twist=0):# local y along d, x close to the world x
    y=d/np.linalg.norm(d);x=A(1,0,0) if abs(y[0])<.95 else A(0,0,1)*-np.sign(y[0]);x=x-y*(x@y);x/=np.linalg.norm(x);z=np.cross(x,y);R=np.stack([x,y,z],1);return R@rot(0,twist,0) if twist else R
class Fig:
    def __init__(s,seed=1):s.P=[];s.Q=[];s.L={};s.J={};s.D={};s.seed=seed;s.par=list(PAR);s.O=[]
    def lay(s,n):return s.L.setdefault(n,len(s.L))
    def add(s,t,c,R,par,mat,col,bone,layer='body',k=.03,op=0,b1=None,ya=0,yb=1,e=None):
        q=np.zeros((),PT);T=R.T;o=-T@np.asarray(c,float);q['M']=np.concatenate([np.r_[T[i],o[i]] for i in range(3)]);p=list(par)+[0]*(6-len(par));q['p']=p;q['col']=lin(col);q['k']=k;q['e']=e if e is not None else 0;q['type']=t;q['mat']=mat;q['layer']=-1 if layer is None else s.lay(layer);q['op']=op
        q['b0']=BI[bone] if isinstance(bone,str) else bone;q['b1']=-1 if b1 is None else -2 if b1=='skirt' else BI[b1];q['ya']=ya;q['yb']=yb;s.P.append(q);return s
    def cap(s,a,b,r1,r2,mat,col,bone,sx=1,sz=1,tw=0,**o):a=np.asarray(a,float);b=np.asarray(b,float);return s.add(0,a,axis(b-a,tw),(np.linalg.norm(b-a),r1,r2,sx,sz),mat,col,bone,**o)
    def spike(s,a,b,r1,r2,mat,col,bone,out,sx=1,sz=1,**o):# four-sided, z looks along out
        a=np.asarray(a,float);b=np.asarray(b,float);y=(b-a)/np.linalg.norm(b-a);z=np.asarray(out,float);z=z-y*(z@y);z/=np.linalg.norm(z);return s.add(10,a,np.stack([np.cross(y,z),y,z],1),(np.linalg.norm(b-a),r1,r2,sx,sz),mat,col,bone,**o)
    def path(s,pts,rs,mat,col,bone,**o):
        for i in range(len(pts)-1):s.cap(pts[i],pts[i+1],rs[i],rs[i+1],mat,col,bone,**o)
        return s
    def ell(s,c,r,mat,col,bone,R=None,**o):return s.add(1,c,rot() if R is None else R,r,mat,col,bone,**o)
    def box(s,c,h,mat,col,bone,R=None,r=.01,taper=0,bend=0,**o):return s.add(2,c,rot() if R is None else R,(*h,r,taper,bend),mat,col,bone,**o)
    def tor(s,c,rad,r,mat,col,bone,R=None,sx=1,sy=1,**o):return s.add(3,c,rot() if R is None else R,(rad,r,sx,sy),mat,col,bone,**o)
    def cone(s,a,b,r1,r2,mat,col,bone,rd=.004,sz=1,**o):a=np.asarray(a,float);b=np.asarray(b,float);return s.add(4,(a+b)/2,axis(b-a),(np.linalg.norm(b-a)/2,r1,r2,rd,sz),mat,col,bone,**o)
    def tube(s,a,b,r1,r2,mat,col,bone,t=.012,sz=1,**o):a=np.asarray(a,float);b=np.asarray(b,float);return s.add(5,(a+b)/2,axis(b-a),(np.linalg.norm(b-a)/2,r1,r2,t,sz),mat,col,bone,**o)
    def dome(s,c,r,cut,mat,col,bone,R=None,t=.012,**o):return s.add(7,c,rot() if R is None else R,(*r,t,cut),mat,col,bone,**o)
    def plate(s,c,R,h,r1,r2,mat,col,bone,ang=3.2,t=.0032,sz=1,pt=0,keel=0,flare=0,bead=.0038,peak=0,kw=.16,**o):return s.add(9,c,R,(h,r1,r2,t,sz,ang),mat,col,bone,e=(pt,keel,flare,bead,peak,kw),**o)
    def rag(s,y,layer,amp=.07,f=11,R=None,c=None,**o):return s.add(8,(0,y,0) if c is None else c,rot() if R is None else R,(amp,f),0,0,0,layer=layer,op=1,k=.004,**o)
    def cut(s,t,*a,**o):o.setdefault('k',.012);return getattr(s,t)(*a,SKIN,0,0,op=1,**o)
    def spot(s,c,r,col,a=1,rough=-1,noise=.6):q=np.zeros((),QT);q['x'],q['y'],q['z']=c;q['r']=r;q['c']=lin(col);q['s']=a;q['rough']=rough;q['noise']=noise;s.Q.append(q);return s
    def on(s):
        assert len(s.L)<=64 and len(s.P)<4096,(len(s.L),len(s.P))
        D=getattr(s,'dec',None)
        if D is not None:s._dimg=np.ascontiguousarray(D[0],np.float32);lib.decal(s._dimg.ctypes.data_as(ctypes.c_void_p),D[0].shape[1],D[0].shape[0],*[ctypes.c_float(x) for x in D[1:]])
        else:lib.decal(None,0,0,*[ctypes.c_float(0)]*5)
        B_=getattr(s,'block',None)
        if B_ is not None:s._bl=np.ascontiguousarray(B_[0],np.float32);lib.block(s._bl.ctypes.data_as(ctypes.c_void_p),*[int(x) for x in s._bl.shape],ctypes.c_float(B_[1]))
        G_=getattr(s,'legs_',None)
        if G_ is not None:s._lg=np.ascontiguousarray(G_[0],np.float32);lib.legs(s._lg.ctypes.data_as(ctypes.c_void_p),len(s._lg),ctypes.c_float(G_[1]),ctypes.c_float(G_[2]))
        s._p=np.array(s.P,PT);s._q=np.array(s.Q,QT) if s.Q else np.zeros(1,QT);o=np.ascontiguousarray(np.array(s.O,np.float32).reshape(-1,8));s._o=o;lib.orn(o.ctypes.data_as(ctypes.c_void_p),len(o));lib.setup(s._p.ctypes.data_as(ctypes.c_void_p),len(s._p),s._q.ctypes.data_as(ctypes.c_void_p),len(s.Q),max(1,len(s.L)),ctypes.c_float(s.seed*3.7))
    def view(s,W=360,H=640,yaw=.5,pitch=.08,c=(0,1,0),half=1.12):
        s.on();o=np.zeros((H,W,3),np.uint8);F=ctypes.c_float;lib.view(o.ctypes.data_as(ctypes.c_void_p),W,H,F(yaw),F(pitch),F(c[0]),F(c[1]),F(c[2]),F(half));return o
    def snap(s,p,d):
        s.on();p=np.array(p,np.float32).reshape(-1,3).copy();d=np.array(d,np.float32).reshape(-1,3).copy();d/=np.linalg.norm(d,axis=1,keepdims=True);lib.trace(p.ctypes.data_as(ctypes.c_void_p),d.ctypes.data_as(ctypes.c_void_p),len(p));return p
    fine_=None
    def fine(s,q,w):# the king's threads get a point every few millimetres, so that they lie on round plates
        q=np.asarray(q,float);w=np.broadcast_to(w,len(q)).astype(float)
        if not s.fine_:return q,w
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(len(q),int(d[-1]/s.fine_)+2);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,q[:,0]),np.interp(t,d,q[:,1])],1),np.interp(t,d,w)
    def draw(s,lines,ch):# lines: [(n,2) points, (n,) half widths]; ch maps u,v to a start and a direction
        if not lines:return s
        lines=[s.fine(*l) for l in lines]
        u=np.concatenate([l[0] for l in lines]);w=np.concatenate([np.broadcast_to(l[1],len(l[0])) for l in lines]);q,d=ch(u);q=s.snap(q,d);i=0
        for l in lines:
            n=len(l[0])
            for j in range(i,i+n-1):
                a,b=q[j],q[j+1]
                if a[0]<1e8 and b[0]<1e8 and np.linalg.norm(a-b)<.03+2.5*np.linalg.norm(u[j]-u[j+1]):s.O.append([*a,*b,w[j],w[j+1]])
            i+=n
        return s
