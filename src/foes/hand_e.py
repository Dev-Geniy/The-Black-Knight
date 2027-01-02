# the hand of Eirik: an open, easy hand in the clay, and the same skin closed round a haft, worked out joint by joint
import numpy as np,math
A=lambda *v:np.array(v,float);nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
G=.94;LS=((.040,.0255,.0200),(.044,.029,.0215),(.041,.0270,.0205),(.033,.0210,.0180));RA=(.0090,.0094,.0090,.0081);REST=((.20,.55,.80),(.24,.62,.90),(.30,.68,.98),(.36,.74,1.02))
def frame(J,n,s):
    H=J['ha'+n];D=nz(H-J['fa'+n]);fr=nz(A(0,0,1)-D*D[2]);inn=nz(A(-s*math.cos(.46),-math.sin(.46),0));inn=nz(inn-D*(inn@D));return H,D,fr,inn
def chains(J,n,s,r,shut):
    "the five chains of joints, [thumb, fore, middle, ring, small]: open (shut 0), half closed (.5) or round a haft of thickness r (1)"
    H,D,fr,inn=frame(J,n,s);C=H+D*.070+inn*(.010+r);o=[]
    rt=.0108;R_=r+rt+.0005;at=lambda ph,R,z0:C+(-inn*math.cos(ph)+D*math.sin(ph))*R+fr*z0
    p0=H+D*.016*G+fr*.019*G+inn*.005;ph=-1.12;p1=at(ph,R_+.006,.037*G);l=[np.linalg.norm(p1-p0),.0315*G,.0265*G];a=nz(D*.80+fr*.50+inn*.42);b=nz(D*.93+fr*.20+inn*.36);c=nz(D*.95+fr*.02+inn*.42)
    o_=[p0];[o_.append(o_[-1]+d*q) for d,q in zip((a,b,c),l)]
    s_=[p0,p1];[(s_.append(None),) for _ in range(0)];f1=ph-2*math.asin(min(.95,l[1]/(2*R_)));f2=f1-2*math.asin(min(.95,l[2]/(2*R_)));p2=at(f1,R_+.0015,.040*G);p2=p1+nz(p2-p1)*l[1];p3=at(f2,R_+.0035,.031*G);p3=p2+nz(p3-p2)*l[2];s_=[p0,p1,p2,p3];o.append((o_,s_))
    for i in range(4):
        z0=(.0290-.0193*i)*G;ra=RA[i];R=r+ra+.0002;P0=H+D*(.080-.0022*abs(i-1.1)**1.5)*G+inn*.0035+fr*z0;ls=[q*G for q in LS[i]];sp=(.13,.03,-.05,-.14)[i]
        q=[P0]
        for t,L in zip(REST[i],ls):d=D*math.cos(t)+inn*math.sin(t);q.append(q[-1]+nz(d+fr*sp*(1-t*.5))*L)
        # round the haft: from the knuckle the chain is laid on the circle
        w=[P0];ph=math.atan2((P0-C)@D,-(P0-C)@inn);ph=max(.3,min(1.0,ph))
        for L in ls:
            ph+=2*math.asin(min(.95,L/(2*R)));w.append(w[-1]+nz(at(ph,R,z0)-w[-1])*L)
        o.append((q,w))
    if shut<=0:return [a for a,b in o]
    if shut>=1:return [b for a,b in o]
    m=[]
    for q,w in o:# half way: every bone turned half of its way
        x=[q[0]]
        for i in range(3):
            d0=nz(q[i+1]-q[i]);d1=nz(w[i+1]-w[i]);a_=math.acos(np.clip(d0@d1,-1,1));e=nz(d1-d0*(d0@d1)) if a_>1e-3 else d0*0;x.append(x[-1]+(d0*math.cos(a_*shut)+e*math.sin(a_*shut))*np.linalg.norm(q[i+1]-q[i]))
        m.append(x)
    return m
def rest(f,o,n,s,mixcol):
    "the open hand"
    H,D,fr,inn=frame(f.J,n,s);S,T=o.mat,o.tone;b='ha'+n;z=mixcol(T,o.dark,.5);X=np.stack([inn,D,fr],1);Q=chains(f.J,n,s,.016,0)
    f.cap(H-D*.014,H+D*.028,.0200,.0225,S,T,b,k=.018,sx=.84,sz=1.10)
    f.ell(H+D*.047*G-inn*.0015,(.0120,.044*G,.0375*G),S,T,b,R=X,k=.012)
    f.ell(H+D*.030+fr*.020+inn*.0085,(.0120,.027,.0135),S,T,b,R=X,k=.010);f.ell(H+D*.036-fr*.022+inn*.0070,(.0095,.030,.0110),S,T,b,R=X,k=.010)# the balls of the thumb and of the small finger
    for i,q in enumerate(Q[1:]):
        ra=RA[i];k0=H+D*.050*G-inn*.0050+fr*(.0250-.0168*i)*G;f.cap(k0,q[0]-inn*.0015,ra*.55,ra*.80,S,T,b,k=.007);f.ell(q[0]-inn*.0022,(ra*1.00,ra*1.12,ra*1.0),S,T,b,R=X,k=.0045)
        for a_,b_,r0,r1,c in((q[0],q[1],.98,.90,T),(q[1],q[2],.90,.83,z),(q[2],q[3]-nz(q[3]-q[2])*ra*.55,.83,.70,z)):f.cap(a_,b_,ra*r0,ra*r1,S,c,b,k=.0020)
        for j,e in((1,.93),(2,.86)):f.ell(q[j]-inn*.0008,(ra*e,)*3,S,T,b,k=.0025)
        dn=nz(q[3]-q[2]);up=nz(-inn-dn*(-inn@dn));f.ell(q[3]-dn*ra*.95+up*ra*.48,(ra*.56,ra*.72,ra*.26),S,mixcol(T,0xe0b8a8,.5),b,R=np.stack([nz(np.cross(dn,up)),dn,up],1),k=.0012)# the nail
        f.spot(q[0]-inn*.008,.0085,0xb4603f,.22,.5,.4)
    q=Q[0];f.cap(q[0],q[1],.0142,.0112,S,T,b,k=.010);f.cap(q[1],q[2],.0108,.0098,S,T,b,k=.003);dn=nz(q[3]-q[2]);f.cap(q[2],q[3]-dn*.005,.0098,.0078,S,z,b,k=.0025)
def skin(v,J,n,s,r,shut):
    "where the points of the open hand go when it closes: (new places, how much of each point is finger)"
    Q=chains(J,n,s,r,0);W=chains(J,n,s,r,shut);N=len(v);best=np.full(N,9.);own=np.zeros(N,int);rad=[.0125]+[x for x in RA]
    for c,q in enumerate(Q):
        for a,b in zip(q[:-1],q[1:]):
            d=b-a;t=np.clip(((v-a)@d)/(d@d),0,1);e=np.linalg.norm(v-a-t[:,None]*d,axis=1)-rad[c];m=e<best;best[m]=e[m];own[m]=c
    def rt(u,w,k):# turn from u to w, k of it: matrices
        ax=np.cross(u,w);sn=np.linalg.norm(ax);an=math.atan2(sn,u@w);ax=ax/max(sn,1e-9);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);th=an*np.asarray(k)[:,None,None];return np.eye(3)+np.sin(th)*K+(1-np.cos(th))*(K@K)
    o=v.copy();M=np.tile(np.eye(3),(N,1,1));ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    for c,(q,w) in enumerate(zip(Q,W)):
        m=own==c;p=v[m];u=[nz(b-a) for a,b in zip(q[:-1],q[1:])];U=[nz(b-a) for a,b in zip(w[:-1],w[1:])];B=rt(u[0],U[0],np.ones(1))[0];x=(p-q[0])@u[0];k0=ss(-.011,.006,x) if c else ss(-.006,.018,x);R=rt(u[0],U[0],k0);P=w[0]+np.einsum('nij,nj->ni',R,p-q[0]);acc=B
        for j in(1,2):
            # the next joint: its turn on top of the one before
            r2=rad[c];bis=nz(u[j-1]+u[j]);x=(p-q[j])@bis;k=ss(-r2*.75,r2*.75,x);uj=acc@u[j];T=rt(uj,U[j],k);R2=np.einsum('nij,jk->nik',T,acc);P2=w[j]+np.einsum('nij,nj->ni',R2,p-q[j]);on=k>0;P[on]=P2[on];R[on]=R2[on];acc=rt(uj,U[j],np.ones(1))[0]@acc
        o[m]=P;M[m]=R
    return o,M
