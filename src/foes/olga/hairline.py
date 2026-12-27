# where the hair begins, and how every lock of it lies: soft waves, parted a little aside, down over the shoulders
import numpy as np,math
A=lambda *v:np.array(v,float);sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1));EY=1.6315
def HAIRLINE(p):# how far inside the hair a point lies, metres
    x,y,z=p.T;ax=np.abs(x);a=y-(EY+.0700-7.0*ax**2+.0022*np.exp(-(x/.012)**2)*-1);b=(.0245+.55*np.clip(y-EY-.010,0,.05)-.25*np.clip(EY-.012-y,0,.05))-z;c=y-np.interp(z,[-.07,-.04,-.005,.01],[1.545,1.552,1.592,1.612]);return np.maximum(a,np.minimum(b,c))
C=A(0,1.668,.004)
class _R:# the skull is longer before than behind
    def of(s,d):return A(.0775,.0845,.1050 if d[2]>0 else .0970)
    def __rmul__(s,d):return d*s.of(d)
    def __getitem__(s,i):return (.0775,.0845,.1050)[i]
RD=_R()
def dirv(az,po):return A(math.sin(az)*math.sin(po),math.cos(po),math.cos(az)*math.sin(po))
def slerp(a,b,t):
    w=math.acos(np.clip(a@b,-1,1));return (math.sin((1-t)*w)*a+math.sin(t*w)*b)/math.sin(w) if w>1e-4 else a
def guides(BN):
    R=np.random.RandomState(4);G=[];ix=BN.index
    def lay(pts,r0,b1,b2,ya,yb,wave,f=10,ph=None):
        q=np.array(pts);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,d[-1],48);q=np.stack([np.interp(t,d,q[:,i]) for i in range(3)],1)
        for _ in range(26):q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4
        ph=R.rand()*.9+(ph or 0);u=np.clip((t-.13)/max(.05,d[-1]-.13),0,1)*np.clip((t-.13)/.08,0,1);out=q-A(0,0,-.02);out[:,1]=0;out/=np.linalg.norm(out,axis=1,keepdims=True)+1e-9;sd=np.cross(out,A(0,1,0));w=(t-.13)*2*math.pi/.165
        q=q+out*(wave*.75*u*np.sin(w+ph))[:,None]+sd*(wave*u*np.cos(w+ph))[:,None]
        k=np.linspace(0,47,12);q=np.stack([np.interp(k,range(48),q[:,j]) for j in range(3)],1);G.append([int(round(1e4*r0)),ix(b1),ix(b2),round(ya,2),round(yb,2),[int(round(v*1e4)) for v in q.ravel()]])
    # from the parting over the skull to the height of the ear, then down
    def fall(root,az,po,vol,tail,n=9):
        a=(root-C);a=a/RD.of(a);a/=np.linalg.norm(a);b=dirv(az,po);o=[]
        for i in range(n):t=i/(n-1);o.append(C+RD.__rmul__(slerp(a,b,t))*(1+vol*math.sin(math.pi*min(1,t*.86+.03))**.8))
        return o+[A(*q) for q in tail]
    part=lambda u:C+dirv(0,0)*0+(lambda d:RD.__rmul__(d))(dirv(.16*(1-u),1.10*(1-u/.68)) if u<.68 else dirv(math.pi,(u-.68)/.32*.55+.001))+A(.012*(1-.6*u),0,0)
    for s,n in((1,'L'),(-1,'R')):
        # the first row, from the very edge of the forehead back to the temple: it hides the skin under the parting
        for i in range(12):
            u=i/11;x=s*(.002+.044*u);yh=EY+.0715-7.0*x*x;d=A(x/RD[0],(yh+.003-C[1])/RD[1],0);d[2]=math.sqrt(max(.02,1-d@d));e=R.randn()*.004;lay(fall(C+RD.__rmul__(d),s*(1.02+.12*u),1.58+.05*u,.055+.03*(1-u),[(s*.0905,1.575,.024),(s*.0925,1.52,.026),(s*(.098+e),1.455,.050),(s*(.093+e),1.41,.084),(s*(.086+e),1.36+.03*R.rand(),.102)]),.0088,'hf'+n,'hg'+n,1.54,1.43,.0095,ph=s*1.2)
        # over the temple, before the ear, on the breast
        for i in range(22):
            u=i/21;e=R.randn()*.004;ln=1.335+.035*R.rand()+.02*u;lay(fall(part(.02+.24*u),s*(1.06+.46*u),1.60+.12*u,.095,[(s*(.092+.004*u),1.575,.020-.020*u),(s*(.094+.006*u),1.52,.022-.022*u),(s*(.099+.008*u+e),1.455,.046-.030*u),(s*(.094+.012*u+e),1.40,.082-.040*u),(s*(.086+.014*u+e),ln,.104-.048*u)]),.0098,'hf'+n,'hg'+n,1.54,1.43,.0105,ph=s*1.2)
        # over the ear and the shoulder
        for i in range(15):
            u=i/14;e=R.randn()*.005;ln=1.31+.04*R.rand();lay(fall(part(.26+.26*u),s*(1.62+.44*u),1.66,.115,[(s*(.095-.004*u),1.57,-.018-.024*u),(s*(.099-.006*u),1.50,-.036-.028*u),(s*(.110-.012*u+e),1.43,-.066-.028*u),(s*(.104-.012*u+e),1.37,-.094-.022*u),(s*(.098-.012*u+e),ln,-.102-.022*u)]),.0108,'hb1','hb2',1.52,1.36,.0100,ph=s*1.0+1)
    # the back, and a second row under it
    for i in range(44):
        u=(i+.5)/44*2-1;s=1 if u>0 else -1;w=1-u*u;x=u*.092;e=R.randn()*.005;f_=u*1.15;sn,cs=math.sin(f_),math.cos(f_);lay(fall(part(.52+.46*(1-abs(u)**1.4)),math.pi-u*1.12,1.66,.10,[(sn*.094,1.565,-.004-.110*cs),(sn*.098,1.49,-.012-.112*cs),(sn*.104+e,1.41,-.052-.088*cs),(sn*.100+e,1.35,-.072-.074*cs),(sn*.094+e,1.285-.03*R.rand()+.02*u*u,-.078-.062*cs)]),.0125,'hb1','hb2',1.52,1.36,.0100,ph=s*.8)
    for i in range(20):
        u=(i+.5)/20*2-1;x=u*.076;lay([(x*.7,1.64,-.085),(x*.95,1.58,-.098),(x*1.08,1.50,-.106),(x*1.12,1.42,-.122),(x*1.08,1.35,-.132),(x,1.28-.03*R.rand(),-.128)],.0125,'hb2','hb3',1.36,1.2,.009)
    return G
