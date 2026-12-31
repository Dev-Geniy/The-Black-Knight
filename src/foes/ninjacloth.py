# what hangs on the ninja: the tails of the coat, the cloth before it, the ends of the scarf and of the sash. Each is a sheet with two sides, a hem and folds,
# not a lump of clay: makeninja.py puts them into the same picture and the same mesh, ninja.js makes them swing (its chains use the same joints)
import numpy as np,math
A=lambda *v:np.array(v,float)
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def lin(h):c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];return np.array([x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c])
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# a smooth noise that is the same every time
_R=np.random.RandomState(7).rand(256,256)
def noise(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);i=np.floor(x).astype(int);j=np.floor(y).astype(int);a=x-i;b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);g=lambda p,q:_R[p&255,q&255];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
class Sheet:
    # line: points of the middle from the top down; out: where its outer side looks at each of them; wid: half widths; Rc: how it is bent across; bones: names and the heights (share of the length) where each begins
    def __init__(s,name,line,out,wid,Rc,bones,look,nu=8,nv=16,fold=.006,waves=2.2,cut=lambda u:0*u,seed=0,k=1.,th=.0026,roll=0):
        s.name=name;s.k=k;s.look=look;s.seed=seed;L=np.asarray(line,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];s.len=d[-1];O=np.array([nz(o) for o in out]);wid=np.asarray(wid,float);Rc=np.broadcast_to(Rc,len(L)).astype(float);s.wid=(d/d[-1],wid)
        V=np.linspace(0,1,nv+1);U=np.linspace(-1,1,nu+1);P=np.zeros((2,nv+1,nu+1,3));par=np.zeros((2,nv+1,nu+1,3))
        for i,v0 in enumerate(V):
            for j,u in enumerate(U):
                v=v0*(1-float(cut(u)));x=v*d[-1];C=A(*[np.interp(x,d,L[:,q]) for q in range(3)]);e=min(x+.01,d[-1]);T=nz(A(*[np.interp(e,d,L[:,q])-np.interp(e-.012,d,L[:,q]) for q in range(3)]));n=A(*[np.interp(x,d,O[:,q]) for q in range(3)]);n=nz(n-T*(n@T));w=np.cross(T,n);hw=np.interp(x,d,wid);r=np.interp(x,d,Rc);a=u*hw/r
                f=fold*sm(0,.35,v)*(math.sin(u*waves*math.pi*.5+seed+1.1*math.sin(v*2.1+seed))+.45*math.sin(u*waves*math.pi*1.1+seed*2.3+v*2))*(.35+.65*v)
                p=C+w*math.sin(a)*r+n*((math.cos(a)-1)*r+f);nn=nz(n*math.cos(a)+w*math.sin(a));t=th*(.9 if v0 in(0,1) or abs(u)==1 else 1)
                for q in(0,1):P[q,i,j]=p+nn*(t/2 if q==0 else -t/2);par[q,i,j]=(u*hw,x,q)
        idx=lambda q,i,j:q*(nv+1)*(nu+1)+i*(nu+1)+j;T=[]
        for i in range(nv):
            for j in range(nu):
                a,b,c,e=(i,j),(i,j+1),(i+1,j),(i+1,j+1);D=[(a,c,e),(a,e,b)] if (i+j)%2 else [(a,c,b),(b,c,e)]
                for t in D:T.append([idx(0,*t[0]),idx(0,*t[1]),idx(0,*t[2])]);T.append([idx(1,*t[0]),idx(1,*t[2]),idx(1,*t[1])])
        s.v=P.reshape(-1,3);T=np.array(T,np.int32)
        # the outer side must look out
        v=s.v;t=T[0];mid=tuple(np.array([nv//2,nu//2]));g=np.cross(v[t[1]]-v[t[0]],v[t[2]]-v[t[0]]);o=O[0]
        if g@o<0:T=T[:,::-1].copy()
        # the rim joins both sides
        def ring():
            for i in range(nv):yield (i,0),(i+1,0)
            for j in range(nu):yield (nv,j),(nv,j+1)
            for i in range(nv,0,-1):yield (i,nu),(i-1,nu)
            for j in range(nu,0,-1):yield (0,j),(0,j-1)
        R=[]
        for a,b in ring():p,q,r,w=idx(0,*a),idx(0,*b),idx(1,*a),idx(1,*b);R+=[[p,r,q],[q,r,w]]
        R=np.array(R,np.int32);c=v.mean(0);i=len(R)//3;t=R[i];g=np.cross(v[t[1]]-v[t[0]],v[t[2]]-v[t[0]]);m=v[t].mean(0)
        e=m-np.array([np.interp(par.reshape(-1,3)[t[0],1],d,L[:,q]) for q in range(3)])
        if g@e<0:R=R[:,::-1].copy()
        s.t=T;s.rim=R;s.par=par.reshape(-1,3);n=np.zeros_like(v);fn=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);[np.add.at(n,T[:,j],fn) for j in range(3)];s.n=n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
        y=s.par[:,1]/d[-1];s.bones=[b for b,_ in bones];h=[x for _,x in bones];W=np.zeros((len(v),len(bones)))
        for i in range(len(bones)):lo=sm(h[i]-.07,h[i]+.07,y) if i else np.ones(len(y));hi=sm(h[i+1]-.07,h[i+1]+.07,y) if i+1<len(bones) else np.zeros(len(y));W[:,i]=lo*(1-hi)
        s.w=W/W.sum(1,keepdims=True)
    def paint(s,a,b,side,texel):# a: across in metres, b: down in metres, side 0 the outer one; gives colour (linear), height (metres), roughness, metal, shade 0..1, light 0..1
        hw=np.interp(b/s.len,*s.wid);e=np.minimum(hw-np.abs(a),(s.len-b));return s.look(s,a,b,side,e,hw)
def weave(a,b,c,sd=0):
    n=noise(a*22+sd,b*9+3*sd)*.6+noise(a*70,b*34+sd)*.4;f=noise(a*160+sd,b*160);return c*(0.80+.42*n+.14*(f-.5))[:,None],.00025*noise(a*60+sd,b*18)+.0005*noise(a*26+sd,b*5)
dash=lambda x,p,k=.62:sm(0,.12,((x/p)%1))*(1-sm(k-.12,k,((x/p)%1)))
GRAPH=lin(0x2b2e34);RED=lin(0x5e141a);BRONZE=lin(0x9a7038);STEELC=lin(0x7d838c);GLO=lin(0x34c8ff)
def hem(a,b,e,col,h,edge,w=.011):# a turned hem with a row of stitches
    m=1-sm(w-.0012,w+.0002,e);col=col*(1-m[:,None]*.0)+(edge-col)*(m*.85)[:,None];h=h+.0009*m;st=(1-sm(.0004,.0010,np.abs(e-w+.0026)))*dash(b+a,.0062);col=col+(STEELC*.55-col)*(st*.8)[:,None];return col,h+.0005*st
def coat(s,a,b,side,e,hw):
    out=side<.5;col,h=weave(a,b,GRAPH,s.seed);ci,hi=weave(a,b,RED*.62,s.seed+5);col=np.where(out[:,None],col,ci);h=np.where(out,h,hi);col,h=hem(a,b,e,col,h,np.where(out[:,None],GRAPH*.62,RED*.4))
    # on the outer side a thread of light runs along the hem and breaks into signs above the lower edge
    lit=(1-sm(.0007,.0013,np.abs(e-.0175)))*(b>.16)*dash(b*1.+a*1.,.115,.72)
    q=s.len-b;S=0*a
    for i,(x,y0,y1) in enumerate(((-.030,.040,.075),(-.030,.082,.094),(-.012,.040,.058),(-.012,.066,.105),(.006,.040,.088),(.024,.040,.054),(.024,.062,.080),(.024,.088,.098))):S=np.maximum(S,(1-sm(.0008,.0014,np.abs(a-x)))*(q>y0)*(q<y1))
    for x0,x1,y in((-.030,-.012,.058),(-.012,.006,.088),(.006,.024,.054),(-.030,-.012,.094)):S=np.maximum(S,(1-sm(.0008,.0014,np.abs(q-y)))*(a>x0)*(a<x1))
    lit=np.maximum(lit,S)*out;seam=(1-sm(.0006,.0016,np.abs(a)))*out*(q>.115);h=h-.0007*seam;col=col*(1-.45*seam)[:,None];col=col+(GLO-col)*lit[:,None];shade=np.where(out,1,.8);dirt=sm(.16,0,q)*noise(a*40+9,b*30)*.6;col=col*(1-dirt*.35)[:,None]+lin(0x3a3128)*(dirt*.18)[:,None];return col,h,.88+0*a,0*a,shade,lit
def tabard(s,a,b,side,e,hw):
    out=side<.5;col,h=weave(a,b,GRAPH*.9,s.seed);ci,hi=weave(a,b,RED*.6,s.seed+5);col=np.where(out[:,None],col,ci);h=np.where(out,h,hi);col,h=hem(a,b,e,col,h,np.where(out[:,None],RED,RED*.4),.0125)
    # the sign of the guard, sewn with bronze thread: a throwing star of four bent blades, a drop of blood under it
    x=a;y=b-.245;r=np.hypot(x,y);th=np.arctan2(y,x)-r*9.;t=(th%(math.pi/2))/(math.pi/2);R=.0440-.0330*t**.55;m=1-sm(R-.0006,R+.0006,r);m=np.where(r<.0066,sm(.0036,.0044,r),m);g=np.abs(r-(R-.0034));m=m*(1-.75*(1-sm(.0004,.0009,g))*(r>.012))
    m=np.maximum(m,1-sm(.9,1.1,np.hypot(x/.0032,(y-.060)/.0060)))
    m=np.maximum(m,(1-sm(.0010,.0016,np.abs(a)))*((b>.325)&(b<.40)|(b>.06)&(b<.19)));m=m*out;th_=.75+.35*np.sin((x*.7+y)*2600);col=col+(BRONZE*th_[:,None]-col)*m[:,None];h=h+.0006*m;q=s.len-b;dirt=sm(.14,0,q)*noise(a*40+2,b*30)*.6;col=col*(1-dirt*.4)[:,None]
    return col,h,np.where(m>.5,.5,.88),m*.5,np.where(out,1,.8),0*a
def scarf(s,a,b,side,e,hw):
    q=s.len-b;col,h=weave(a,b,lin(0x343840),s.seed);col,h=hem(a,b,np.where(hw-np.abs(a)<q,hw-np.abs(a),1),col,h,lin(0x23262b),.007)
    for y,w in((.060,.0045),(.074,.0022),(.040,.0022)):m=1-sm(w-.0006,w+.0006,np.abs(q-y));c2,_=weave(a,b,RED,3);col=col+(c2-col)*m[:,None];h=h+.0003*m
    fr=sm(.024,.012,q);t=np.abs((a/.0042)%1-.5)*2;col=col*(1-.75*fr*sm(.45,.8,t))[:,None];h=h-.0011*fr*sm(.4,.9,t);return col,h,.92+0*a,0*a,1+0*a,0*a
def sash(s,a,b,side,e,hw):
    q=s.len-b;col,h=weave(a,b,RED*.95,s.seed);col,h=hem(a,b,np.where(hw-np.abs(a)<q,hw-np.abs(a),1),col,h,RED*.55,.006);m=1-sm(.0032,.0042,np.abs(q-.050));col=col+(BRONZE*.8-col)*m[:,None]
    fr=sm(.034,.026,q);t=np.abs((a/.0050)%1-.5)*2;col=col*(1-.8*fr*sm(.45,.8,t))[:,None];h=h-.0014*fr*sm(.4,.9,t)+.0008*np.sin(a*620+1.4*np.sin(b*22))*(1-fr);return col,h,np.where(m>.5,.55,.86),m*.4,1+0*a,0*a
def sheets(J):
    S=[]
    a,b,c=J['caL'],J['cbL'],J['ccL']
    S.append(Sheet('coatL',[a+A(-.004,.012,.012),a+A(.002,-.05,-.006),b,c,A(.112,.435,-.208)],[A(.42,.1,-1),A(.42,.1,-1),A(.40,.1,-1),A(.36,.1,-1),A(.34,.1,-1)],[.076,.082,.094,.104,.108],[.19,.20,.24,.32,.4],[('caL',0),('cbL',.36),('ccL',.70)],coat,nu=8,nv=18,fold=.0085,waves=2.4,cut=lambda u:.05*(1+u)+.035*abs(u),seed=1.7,k=1.0))
    f1,f2,f3=J['fr1'],J['fr2'],J['fr3'];S.append(Sheet('tabard',[f1+A(0,.004,.002),f1+A(0,-.06,.012),f2,f3,A(0,.555,.190)],[A(0,.05,1)]*5,[.060,.063,.068,.072,.073],[.17,.18,.26,.4,.5],[('fr1',0),('fr2',.37),('fr3',.72)],tabard,nu=8,nv=16,fold=.0050,waves=2.0,cut=lambda u:.13*abs(u)**1.3,seed=.4,k=1.15))
    a,b,c=J['sc1'],J['sc2'],J['sc3'];S.append(Sheet('scarfA',[a+A(-.02,.010,.02),a+A(.004,-.03,-.012),b,c,A(.098,1.03,-.225)],[A(.25,.15,-1),A(.2,.15,-1),A(.1,0,-1),A(.2,0,-1),A(.35,0,-1)],[.026,.036,.044,.050,.052],.10,[('sc1',0),('sc2',.38),('sc3',.74)],scarf,nu=6,nv=16,fold=.0080,waves=2.1,cut=lambda u:.03*(1+u),seed=2.9,k=.9))
    a,b,c=J['sd1'],J['sd2'],J['sd3'];S.append(Sheet('scarfB',[a+A(.012,.010,.02),a+A(0,-.03,-.012),b,c,A(-.050,1.135,-.222)],[A(-.2,.15,-1),A(-.2,.15,-1),A(-.1,0,-1),A(-.2,0,-1),A(-.3,0,-1)],[.022,.030,.037,.042,.043],.09,[('sd1',0),('sd2',.36),('sd3',.74)],scarf,nu=6,nv=14,fold=.0075,waves=1.9,cut=lambda u:.035*(1-u),seed=5.1,k=.9))
    a,b=J['sa1'],J['sa2']
    for i,(dz,dl,w) in enumerate(((.016,.0,.027),(-.020,.07,.023))):S.append(Sheet('sash%d'%i,[a+A(.008,.0,dz*.4),a+A(.020,-.05,dz*.8),b+A(.004*i,0,dz),A(.196+.004*i,.70+dl,.098+dz*1.3)],[A(1,.05,.35+dz*6)]*4,[.010,.017,w*.9,w],.07,[('sa1',0),('sa2',.48)],sash,nu=4,nv=12,fold=.0050,waves=2.0,cut=lambda u,i=i:.03*(1+(u if i else -u)),seed=1.2+i*2,k=.9))
    return S
