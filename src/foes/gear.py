# ===== what the hired women wear, cut and sewn piece by piece over the sculpture (mercs.py): strips and straps with a thickness, seams, rivets, buckles, folds. Every piece lies on the
# body itself (rays are sent to the clay), goes with the same bones, and what hangs has joints of its own, which the game swings (src/mercgear.js).
# The pictures: gearpaint.py. python3 gear.py m_shield -> raw/m_shield_gear.json, taken into foes.json by packsome.py
import sys,json,math,ctypes,base64,subprocess,os,numpy as np
from clay import *;import mercs;from mercs import nz,legsec,axis,rot,mixcol,LEG
from people import _tone
import gearpaint as gp
fp=lambda a:a.ctypes.data_as(ctypes.c_void_p);PI=math.pi;sin,cos=math.sin,math.cos
LIFT=.135;up_=lambda y:y+LIFT*np.clip((y-.10)/.76,0,1)
def rgb8(h):return np.array([(h>>16)&255,(h>>8)&255,h&255],float)
def mixc(a,b,t):return rgb8(a)*(1-t)+rgb8(b)*t
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def frame(t,n):# along, across, out
    t=nz(t);n=np.asarray(n,float);n=nz(n-t*(n@t));return t,np.cross(n,t),n
class Kit:
    def __init__(s,f):s.f=f;s.P=[];s.ch=[];s.fur=[];f.on()
    # ---- a piece: points, places on a tile, triangles. w: 'body' (as the clay under it), a bone, a list of bones, or (indices, weights). at: a small hard thing keeps its shape when the legs are made longer
    def add(s,P,uv,tri,tile,tint,w='body',lod=2,at=None,crease=None,ao=1.,dim=None):
        P=np.asarray(P,float).reshape(-1,3)
        if not np.isfinite(P).all():raise Exception('nan in a piece of '+tile)
        uv=np.asarray(uv,float).reshape(-1,2);tri=np.asarray(tri,int).reshape(-1,3);tint=np.asarray(rgb8(tint) if np.ndim(tint)==0 else tint,float);tint=np.broadcast_to(tint,(len(P),3)).copy()
        # a tile may be repeated: each triangle looks into its own copy of it
        b=np.floor(uv[tri].mean(1)+1e-6);key={};nP=[];nt=np.zeros_like(tri);src=[];nuv=[]
        for i,t in enumerate(tri):
            for j,v in enumerate(t):
                k=(v,b[i,0],b[i,1])
                if k not in key:key[k]=len(src);src.append(v);nuv.append(np.clip(uv[v]-b[i],0,1))
                nt[i,j]=key[k]
        src=np.array(src);fn=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);_,wd=np.unique(np.round(P/1e-5).astype(np.int64),axis=0,return_inverse=True);wd=wd.reshape(-1);nr=np.zeros((wd.max()+1,3));[np.add.at(nr,wd[tri[:,j]],fn) for j in range(3)];nr=nr[wd];nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-15
        x,y,wt,ht=gp.T[tile];q=np.array(nuv);m=1.5;U=np.stack([(x+m+q[:,0]*(wt-2*m))/gp.S,(y+m+q[:,1]*(ht-2*m))/gp.S],1)
        s.P.append(dict(P=P[src],N=nr[src],U=U,C=tint[src],t=nt,w=w if isinstance(w,(str,int)) else (np.asarray(w[0]).reshape(len(P),-1)[src],np.asarray(w[1],float).reshape(len(P),-1)[src]),lod=lod,at=None if at is None else np.asarray(at,float),ao=ao,dim=None if dim is None else np.broadcast_to(dim,len(P))[src]))
    def grid(s,P,U,V,tile,tint,w='body',flip=False,core=None,cols=None,**o):# rows of points; from afar every second, then every fourth of them
        P=np.asarray(P,float);n,m=P.shape[:2];lod=o.pop('lod',2)
        if lod>0:
            U=np.broadcast_to(np.asarray(U,float),(n,m));V=np.asarray(V,float);V=np.broadcast_to(V[:,None] if V.ndim==1 else V,(n,m));dm=o.pop('dim',None);dm=None if dm is None else np.broadcast_to(np.asarray(dm).reshape(-1) if np.size(dm)==n*m else np.repeat(np.broadcast_to(dm,n),m),n*m);tt=np.asarray(tint,float) if np.ndim(tint)==2 else None
            if w is not None and not isinstance(w,(str,int)):w=[np.repeat(np.asarray(x)[:,None],m,1).reshape(n*m,-1) if len(x)==n else np.asarray(x).reshape(n*m,-1) for x in w]
            if tt is not None and len(tt)==n:tt=np.repeat(tt[:,None],m,1).reshape(-1,3)
            ring=m>8 and np.abs(P[:,0]-P[:,-1]).max()<1e-4;dr=P-P[:,:-1].mean(1,keepdims=True) if ring else None;P0=P;dr=None if dr is None else dr/np.maximum(np.linalg.norm(dr,axis=-1,keepdims=True),1e-6)
            for l in range(0,lod+1):
                P=P0+dr*(0,.0008,.0045)[l] if ring else P0;st=(1,2,3)[l];ri=np.unique(np.round(np.linspace(0,n-1,max(min(n,3 if n>4 else 2),int(math.ceil((n-1)/st))+1))).astype(int));ci=np.asarray(cols) if cols is not None and l else np.unique(np.round(np.linspace(0,m-1,max(min(m,5 if m>5 else m),int(math.ceil((m-1)/st))+1))).astype(int));ix=(ri[:,None]*m+ci[None]).reshape(-1);sb=lambda x:None if x is None else x.reshape(n*m,-1)[ix]
                s.grid(P[np.ix_(ri,ci)],U[np.ix_(ri,ci)],V[np.ix_(ri,ci)],tile,tint if tt is None else tt[ix],w if w is None or isinstance(w,(str,int)) else [x[ix] for x in w],flip,core,lod=0 if l==0 else -l,**(o if dm is None else {**o,'dim':dm[ix]}))
            return
        o['lod']=lod
        U=np.broadcast_to(np.asarray(U,float),(n,m));V=np.asarray(V,float);V=np.broadcast_to(V[:,None] if V.ndim==1 else V,(n,m));t=[]
        for i in range(n-1):
            for j in range(m-1):a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[[a,c,b],[b,c,d]] if not flip else [[a,b,c],[b,d,c]]
        if core is not None:Q=P.reshape(-1,3);T_=np.array(t);t=T_ if (np.cross(Q[T_[:,1]]-Q[T_[:,0]],Q[T_[:,2]]-Q[T_[:,0]])*(Q[T_].mean(1)-np.asarray(core,float))).sum()>0 else T_[:,::-1]
        if w is not None and not isinstance(w,(str,int)):w=[np.repeat(np.asarray(x)[:,None],m,1).reshape(n*m,-1) if len(x)==n else x for x in w]
        if np.ndim(tint)==2 and len(tint)==n:tint=np.repeat(np.asarray(tint)[:,None],m,1).reshape(-1,3)
        s.add(P.reshape(-1,3),np.stack([U,V],-1).reshape(-1,2),t,tile,tint,w,**o)
    # ---- a strap: the line it lies on, which way is out, half its width, how thick; two rounded edges and a back
    def strap(s,C,N,hw,th,tile,tint,v=None,w='body',vk=None,caps=1,dome=.0,thin=False,**o):
        C=np.asarray(C,float);n=len(C);N=np.asarray(N,float);hw=np.broadcast_to(np.asarray(hw,float),n);T=np.gradient(C,axis=0);X=[];Z=[]
        for i in range(n):t,x,z=frame(T[i],N[i]);X.append(x);Z.append(z)
        X=np.array(X);Z=np.array(Z);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
        if v is None:v=d*(vk or 1/(2*hw.max()*(gp.T[tile][3]/gp.T[tile][2])))
        pr=[(-1.,0,.0),(1.,0,1.)] if thin else [(-1.,.25,0.),(-.90,1.,.045),(0,1.+dome,.5),(.90,1.,.955),(1.,.25,1.),(.93,0.,.97),(-.93,0.,.03),(-1.,.25,0.)]
        if not thin and isinstance(w,str) and w!='body_':pr=pr[:5] if hw.max()>=.007 else [(-1.,.0,0.),(-.55,1.,.2),(.55,1.,.8),(1.,.0,1.)]
        elif not thin and hw.max()<.007:pr=[(-1.,.3,0.),(-.55,1.,.2),(.55,1.,.8),(1.,.3,1.),(.8,0,.9),(-.8,0,.1),(-1.,.3,0.)]
        G=np.stack([C+X*(hw*a)[:,None]+Z*(th*b) for a,b,_ in pr],1);s.grid(G,[u for *_,u in pr],v,tile,tint,w,**({} if thin else dict(cols=[0,2,4] if len(pr) in(5,8) else [0,1,2,3] if len(pr)==4 else [0,1,2,3])),**o)
        if caps and not thin:
            for i,fl in((0,0),(n-1,1)):
                m=len(pr) if len(pr)<6 else len(pr)-1;q=G[i][:m];c=q.mean(0);t=[[m,j,(j+1)%m] if not fl else [m,(j+1)%m,j] for j in range(m)];W=w
                if not isinstance(w,(str,int)):W=[np.repeat(np.asarray(x)[i][None],m+1,0) for x in w]
                s.add(np.r_[q,[c]],np.tile([[.04,min(.98,max(.02,float(v[i])%1))]],(m+1,1)),t,tile,(rgb8(tint) if np.ndim(tint)==0 else np.asarray(tint,float).reshape(-1,3)[min(i,np.asarray(tint).reshape(-1,3).shape[0]-1)])*.8,W,**{**o,'dim':None,'lod':0})
        return C+Z*th,Z,X
    def tube(s,C,r,tile,tint,w='body',m=6,vk=None,closed=False,N=None,sq=1.,**o):
        C=np.asarray(C,float);n=len(C);r=np.broadcast_to(np.asarray(r,float),n);T=np.gradient(C,axis=0)
        if closed:T[0]=T[-1]=C[1]-C[-2]
        x=None;R=[]
        for i in range(n):
            t=nz(T[i]);ref=np.asarray(N[i],float) if N is not None else (x if x is not None else (A(0,1,0) if abs(t[1])<.8 else A(1,0,0)));z=nz(ref-t*(ref@t));x=z;R.append((z,np.cross(t,z)))
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];an=np.linspace(0,2*PI,m+1);G=np.stack([[C[i]+(R[i][0]*cos(a)*sq+R[i][1]*sin(a))*r[i] for a in an] for i in range(n)]);v=d*(vk or 1/(r.max()*2*8));s.grid(G,an/(2*PI)*1.,v,tile,tint,w,**o)
    def rivet(s,c,n,r,tint=0xb8bcc2,w='body',h=.55,m=6,lod=1,**o):
        c=np.asarray(c,float);n=nz(n);x=nz(np.cross(n,A(.3,1,.2)));y=np.cross(n,x);P=[c+n*r*h];
        for q,z in((.62,.80),(1.,.0)):
            for i in range(m):a=i/m*2*PI;P.append(c+(x*cos(a)+y*sin(a))*r*q+n*r*h*z)
        t=[[0,1+i,1+(i+1)%m] for i in range(m)]
        for i in range(m):a,b=1+i,1+(i+1)%m;t+=[[a,a+m,b],[b,a+m,b+m]]
        P=np.array(P);s.add(P,.5+.4*np.stack([(P-c)@x,(P-c)@y],1)/r,t,'steel',tint,w,lod=0,at=c,**o)
        if lod:Q=np.array([c+n*r*h]+[c+(x*cos(a)+y*sin(a))*r for a in(0,PI/2,PI,PI*1.5)]);W=w if isinstance(w,(str,int)) else [np.asarray(v).reshape(len(P),-1)[:5] for v in w];s.add(Q,.5+.4*np.stack([(Q-c)@x,(Q-c)@y],1)/r,[[0,1,2],[0,2,3],[0,3,4],[0,4,1]],'steel',tint,W,lod=-1,at=c,**o)
    def buckle(s,c,t,n,hw,hl,r=.0020,tint=0xc09a50,w='body',prong=1,lod=1,**o):
        "a frame that a strap runs through, and its tongue"
        t,x,n=frame(t,n);c=np.asarray(c,float);k=.35;q=[(a,b) for a,b in((-1,-1+k),(-1,1-k),(-1+k,1),(1-k,1),(1,1-k),(1,-1+k),(1-k,-1),(-1+k,-1),(-1,-1+k))];s.tube([c+x*a*hw+t*b*hl+n*r*.6 for a,b in q],r,'steel',tint,w,m=5,closed=True,at=c,lod=lod,**o)
        if prong:s.tube([c-t*hl+n*r*1.6,c+n*r*2.0,c+t*hl*1.05+n*r*1.4],[r*.8,r*.75,r*.5],'steel',tint,w,m=4,at=c,lod=lod,**o)
    def box(s,c,R,h,tile,tint,w='body',b=.0015,**o):
        c=np.asarray(c,float);h=np.asarray(h,float)
        for ax in range(3):
            for sg in(-1,1):
                u,v=(ax+1)%3,(ax+2)%3;P=[]
                for a,b_ in((-1,-1),(1,-1),(-1,1),(1,1)):q=np.zeros(3);q[ax]=sg*h[ax];q[u]=a*(h[u]-b);q[v]=b_*(h[v]-b);P.append(c+R@q)
                s.add(P,[(0,0),(1,0),(0,1),(1,1)],[[0,1,2],[1,3,2]] if sg>0 else [[0,2,1],[1,2,3]],tile,tint,w,**o)
    # ---- something that hangs: the bone it hangs from, its joints as it hangs at rest, which way is out
    def chain(s,bone,J,n,**o):s.ch.append(dict(b=BI[bone],J=np.asarray(J,float),n=nz(n),**o));return len(s.ch)-1
    def first(s,c):return 22+sum(len(q['J'])-1 for q in s.ch[:c])
    def hang(s,c,P,soft=.014):
        "which joints a point of a hanging piece goes with: told by how far down it is"
        q=s.ch[c];J=q['J'];d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(J,axis=0),axis=1))];b0=s.first(c);n=len(J)-1;I=np.zeros((len(P),2),int);W=np.zeros((len(P),2))
        for i,p in enumerate(np.asarray(P,float)):
            best=(9,0);
            for k in range(n):e=J[k+1]-J[k];t=float(np.clip((p-J[k])@e/(e@e),0,1));g=np.linalg.norm(p-J[k]-e*t);best=min(best,(g,d[k]+t*(d[k+1]-d[k])))
            y=best[1];k=int(np.clip(np.searchsorted(d,y,'right')-1,0,n-1));a=0.;o=k
            if k<n-1 and d[k+1]-y<soft:a=.5*(1-(d[k+1]-y)/soft);o=k+1
            elif k>0 and y-d[k]<soft:a=.5*(1-(y-d[k])/soft);o=k-1
            I[i]=(b0+k,b0+o);W[i]=(1-a,a)
        return I,W
    def both(s,a,b):return np.concatenate([a[0],b[0]],1),np.concatenate([a[1]*.5,b[1]*.5],1)
    # ---- rays to the clay
    def snap(s,P,D,d=0.):P=np.asarray(P,float).reshape(-1,3);D=np.asarray(D,float).reshape(-1,3);q=s.f.snap(P,D).astype(float);return q-D/np.linalg.norm(D,axis=1,keepdims=True)*d
    def round(s,y,an,d=0.,start=.20,c=(0,-.006),tilt=0.):
        "points round the trunk at a height (tilt: lower on her right), and which way is out"
        an=np.asarray(an,float);D=np.stack([np.sin(an),0*an,np.cos(an)],1);Y=np.broadcast_to(np.asarray(y,float),an.shape)+tilt*np.sin(an);P=s.snap(np.stack([0*an+c[0],Y,0*an+c[1]],1)+D*start,-D,d);return P,D
    def field(s,P):P=np.ascontiguousarray(P,np.float32);o=np.zeros(len(P),np.float32);lib.dist(fp(P),len(P),fp(o));return o.astype(float)
    def weights(s,P):
        P=np.ascontiguousarray(P,np.float32);bw=np.zeros((len(P),64),np.float32);l=np.zeros(len(P),np.int32);m=np.zeros(len(P),np.int32);lib.verts(fp(P),len(P),fp(bw),fp(l),fp(m));bw=bw[:,:22];o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;return o,w/w.sum(1,keepdims=True)
    # ---- all together
    def pack(s,name,extra):
        s.f.on();P,N,U,C,I,W,T,L=[],[],[],[],[],[],[[],[],[]],0
        for q in s.P:
            n=len(q['P']);p=q['P'];assert np.abs(p).max()<3,('a point that missed the body',p[np.abs(p).max(1)>3][:2],q['w'])
            if isinstance(q['w'],str) and q['w'] not in('body','torso'):i,w=np.tile([[BI[q['w']],0,0,0]],(n,1)),np.tile([[1.,0,0,0]],(n,1))
            elif isinstance(q['w'],str):
                if q['at'] is not None:i,w=s.weights(q['at'][None]);i,w=np.repeat(i,n,0),np.repeat(w,n,0)
                else:i,w=s.weights(p)
                if q['w']=='torso':w=np.where((i>=6)&(i<=11),0,w);z=w.sum(1)<1e-6;i=np.where(z[:,None],BI['chest'],i);w[z,0]=1;w=w/w.sum(1,keepdims=True)
            else:
                i,w=np.asarray(q['w'][0]),np.asarray(q['w'][1]);k=i.shape[1];i,w=(np.c_[i,np.zeros((n,4-k),int)],np.c_[w,np.zeros((n,4-k))]) if k<4 else (i,w)
            arm=(((i>=6)&(i<=11))*w).sum(1,keepdims=True);dy=lambda y:up_(y)-y
            if q['at'] is not None:pl=p+A(0,1,0)*(dy(q['at'][1])*(1-arm)+LIFT*arm)
            else:pl=p+A(0,1,0)*(dy(p[:,1:2])*(1-arm)+LIFT*arm)
            # the shade in the folds and under what lies above
            e=q['N'];ao=np.ones(n)
            if q['ao']:
                for h,k in((.008,.30),(.020,.30),(.045,.22)):ao-=k*np.clip((h-s.field(p+e*(h+.0012)))/h,0,1)*q['ao']
            if q['dim'] is not None:ao=ao*q['dim']
            P.append(pl);N.append(e);U.append(q['U']);C.append(np.c_[np.clip(q['C'],0,255),np.clip(ao,.12,1)*255]);I.append(i);W.append(w)
            for l in range(3):
                if (q['lod']>=l if q['lod']>=0 else l==-q['lod']):T[l].append(q['t']+L)
            L+=n
        P,N,U,C,I,W=[np.concatenate(x) for x in(P,N,U,C,I,W)];T=[np.concatenate(t).astype(np.uint32) if t else np.zeros((0,3),np.uint32) for t in T];lo,hi=P.min(0),P.max(0);assert len(P)<65500,len(P)
        wq=np.round(W*255).astype(int);wq[:,0]+=255-wq.sum(1);o=np.argsort(-wq,1);wq=np.take_along_axis(wq,o,1);I=np.take_along_axis(I,o,1)
        n2=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9);l1=np.abs(n2).sum(1,keepdims=True)+1e-9;q=n2/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
        idx=np.concatenate([t.reshape(-1) for t in T]).astype(np.int64);u,fi=np.unique(idx,return_index=True);od=u[np.argsort(fi)];re_=np.zeros(len(P),int);re_[od]=np.arange(len(od));idx=re_[idx].astype('<u2');P,U,C,I,wq,ox=[x[od] for x in(P,U,C,I,wq,ox)]
        il=np.zeros((len(P),20),'u1');il[:,:6]=np.round((P-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(U*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(ox,-1,1)*127).astype('i1').view('u1');il[:,12:16]=I.astype('u1');il[:,16:]=wq.astype('u1')
        tmp='/tmp/gear_%s_%d.bin'%(name,os.getpid());open(tmp,'wb').write(np.array([len(P),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','foes/../enc.mjs',tmp],cwd=os.path.dirname(os.path.abspath(__file__))+'/..');raw=open(tmp+'.enc','rb').read();os.remove(tmp);os.remove(tmp+'.enc')
        e=lambda b:base64.b64encode(b).decode();r5=lambda a:[round(float(x),5) for x in np.asarray(a).reshape(-1)];lf=lambda J:[r5([p[0],up_(p[1]),p[2]]) for p in J]
        # the furs: roots of locks; they grow in the game
        F=[]
        for q in s.fur:
            i,w=(np.array([[BI[q['w']],0]]),np.array([[1.,0]])) if isinstance(q['w'],str) else q['w'];arm=float(sum(b for a,b in zip(i[0],w[0]) if 6<=a<=11));p=q['p'];F.append([round(float(x),4) for x in(p[0],p[1]+(up_(p[1])-p[1])*(1-arm)+LIFT*arm,p[2],*q['n'],*q['d'],q['l'],q['r'])]+[int(i[0][0]),int(i[0][1]),round(float(w[0][1]),2),q['k']])
        ch=[{k:(v if not isinstance(v,(np.ndarray,np.floating)) else r5(v)) for k,v in q.items() if k not in('J',)}|dict(j=lf(q['J'])) for q in s.ch]
        d=dict(n=len(P),lod=[int(t.size) for t in T],lo=r5(lo),hi=r5(hi),g=e(raw),c=e(C.round().astype('u1').tobytes()),ch=ch,fur=F,**extra);print(name,'gear: vert',len(P),'tri',[t.size//3 for t in T],'KB',(len(d['g'])+len(d['c']))//1024,'chains',len(ch),'joints',sum(len(q['J'])-1 for q in s.ch),'fur',len(F));return d
def body_shape(k):
    "what hanging things may not go into: the hips round about, the legs height by height"
    an=np.arange(24)/24*2*PI;ys=np.arange(.86,1.121,.02);R=[]
    for y in ys:
        P,D=k.round(y,an,0,start=.22,c=(0,0));r=np.linalg.norm(P*A(1,0,1),axis=1);r[r>.3]=.14;R.append(r)
    lg=[(up_(y),)+tuple(legsec(k.f,y,.003 if y>.8 else .001)) for y in np.linspace(.94,.10,29)]
    return dict(hip=dict(y=[round(float(up_(y)),4) for y in ys],r=[[round(float(x),4) for x in r] for r in R]),leg=[[round(float(x),4) for x in q] for q in lg])
# ---- pieces that more than one of them wears
def leg_pts(k,n,y,an,d):
    "points round a leg at a height; an: 0 ahead, a quarter outward"
    q=-1 if n=='L' else 1;y=np.broadcast_to(np.asarray(y,float),np.shape(an));P=[];N=[]
    for a,b,e in zip(np.asarray(an,float),y,np.broadcast_to(np.asarray(d,float),np.shape(an))):
        x,z,rx,rz=legsec(k.f,float(np.clip(b,.085,.98)));rx+=e;rz+=e;P.append((q*(x+rx*sin(a)),b,z+rz*cos(a)));N.append(nz(A(q*sin(a)/rx,0,cos(a)/rz)))
    return np.array(P),np.array(N)
def leg_strap(k,n,y,d,hw,th,tint,tile='belt',a0=0.,m=26,tilt=0.,buckle=None,lod=1,**o):
    an=a0+np.linspace(0,2*PI,m+1);P,N=leg_pts(k,n,y+tilt*np.sin(an-a0),an,d);k.strap(P,N,hw,th,tile,tint,caps=0,lod=lod,**o)
    if buckle:
        Q,M=leg_pts(k,n,[y+tilt*sin(a) for a in(-.12,0,.12,.45)],[a0-.12,a0,a0+.12,a0+.45],d+th);k.buckle(Q[1],Q[2]-Q[0],M[1],hw+.0035,hw*1.05,r=.0021,tint=buckle);e,m_=leg_pts(k,n,np.full(5,y),a0+np.linspace(.12,.62,5),d+th*1.05);k.strap(e,m_,[hw,hw,hw,hw*.9,hw*.25],th*.8,tile,_tone(tint,.06),lod=lod)
def arm_ax(k,n,part):
    J=k.f.J;a,b=(J['ua'+n],J['fa'+n]) if part=='ua' else (J['fa'+n],J['ha'+n]);q=-1 if n=='L' else 1;D=nz(b-a);o=A(q*cos(.46),sin(.46),0);o=nz(o-D*(o@D));return a,D,o,np.cross(D,o)*q,float(np.linalg.norm(b-a))
def arm_pts(k,n,part,t,an,d=0.,start=.085):
    "points round an arm: t metres from the shoulder or the elbow, an: 0 outward, a quarter ahead"
    a,D,o,fw,_=arm_ax(k,n,part);an=np.asarray(an,float);t=np.broadcast_to(np.asarray(t,float),an.shape);R=np.cos(an)[:,None]*o+np.sin(an)[:,None]*fw;c=a+D*t[:,None];P=k.snap(c+R*start,-R);r=((P-c)*R).sum(1);bad=(r>start)|(r<.012);r[bad]=np.median(r[~bad]) if (~bad).any() else .04;return c+R*(r+np.broadcast_to(d,an.shape))[:,None],R
def arm_strap(k,n,part,t,d,hw,th,tile,tint,a0=0.,m=18,buckle=None,lod=1,**o):
    P,N=arm_pts(k,n,part,t,a0+np.linspace(0,2*PI,m+1),d);b=part+n;k.strap(P,N,hw,th,tile,tint,caps=0,w=b,lod=lod,**o)
    if buckle:
        Q,M=arm_pts(k,n,part,t,[a0-.15,a0,a0+.15],d+th);k.buckle(Q[1],Q[2]-Q[0],M[1],hw+.003,hw*1.05,r=.0018,tint=buckle,w=b);e,m_=arm_pts(k,n,part,t,a0+np.linspace(.15,.85,5),d+th*1.05);k.strap(e,m_,[hw,hw,hw,hw*.9,hw*.25],th*.8,tile,_tone(tint,.06),w=b,lod=lod)
def bracer(k,n,tint,t0=.030,t1=.212,edge=0x3a2416,metal=0xb08a44,studs=0xb8bcc2,panel=None,laces=0xb09a70):
    "hard leather round the forearm: it closes on the inner side with a cord, two straps with buckles hold it, a panel with rivets lies outside"
    b='fa'+n;an=np.linspace(0,2*PI,21);T=np.linspace(t0,t1,9);R0=[]
    for t in T:P,N=arm_pts(k,n,'fa',t,an,.0042+.0042*float(sm(t1-.07,t1,t)));R0.append(P)
    G=np.array(R0);a,D,o,fw,_=arm_ax(k,n,'fa');q=-1 if n=='L' else 1
    # even and round: it does not show each muscle
    c=np.array([a+D*t for t in T]);r=np.linalg.norm(G-c[:,None],axis=2);r=np.maximum(r,.62*r+.38*r.mean(1,keepdims=True));r=np.maximum(r,np.linspace(r[0].mean(),r[-1].mean(),len(T))[:,None]*.985);dr=(G-c[:,None])/np.linalg.norm(G-c[:,None],axis=2,keepdims=True);G=c[:,None]+dr*r[...,None];k.grid(G,an/(2*PI)*1.,np.linspace(0,.86,len(T)),'leather',tint,w=b,core=a+D*(t0+t1)/2)
    for i in(0,-1):
        g=np.r_[G[i]];k.tube(g+(D*(-.001 if i==0 else .001)),.0036,'trim',edge,w=b,m=6,closed=True,vk=9);h=g+dr[i]*-.006+D*(.004 if i==0 else -.004);k.grid(np.stack([g,h]),an/(2*PI),[0,.1],'leather',_tone(tint,-.4),w=b,lod=1)
    at=lambda t,a_,d_=0.:(lambda i,j:(G[i,j]+dr[i,j]*d_,dr[i,j]))(int(round(np.interp(t,T,np.arange(len(T))))),int(round((a_%(2*PI))/(2*PI)*20)))
    def pt(t,a_,d_=0.):
        x=np.interp(t,T,np.arange(len(T)));i=min(len(T)-2,int(x));f=x-i;y=(a_%(2*PI))/(2*PI)*20;j=min(19,int(y));g=y-j;m=lambda M:(M[i,j]*(1-f)+M[i+1,j]*f)*(1-g)+(M[i,j+1]*(1-f)+M[i+1,j+1]*f)*g;N=nz(m(dr));return m(G)+N*d_,N
    def ln(ts,as_,d_):q_=[pt(t,x,d_) for t,x in zip(ts,as_)];return np.array([x[0] for x in q_]),np.array([x[1] for x in q_])
    if panel:
        P,N=ln(np.linspace(t0+.014,t1-.012,7),[0.]*7,.0002);k.strap(P,N,[.010,.0155,.0165,.016,.0150,.0135,.007],.0022,'strip',panel,w=b)
        if studs:
            for t in np.linspace(t0+.028,t1-.028,5):p,v=pt(t,0,.0024);k.rivet(p,v,.0042,studs,w=b,lod=0)
    for t in(t0+.036,t1-.034):
        P,N=ln([t]*25,np.linspace(0,2*PI,25),.0004);k.strap(P,N,.0062,.0020,'belt',edge,caps=0,w=b);p=[pt(t,x,.0022) for x in(1.15,1.30,1.45)];k.buckle(p[1][0],p[2][0]-p[0][0],p[1][1],.0088,.0070,r=.0016,tint=metal,w=b);P,N=ln([t]*5,np.linspace(1.45,2.2,5),.0024);k.strap(P,N,[.0062,.0062,.006,.0055,.002],.0018,'belt',_tone(edge,.12),w=b,lod=1)
    # the cord crosses over the seam; its ends are knotted
    m=8;ts=np.linspace(t0+.010,t1-.008,m)
    for sg in(-1,1):
        P,N=ln(np.repeat(ts,1),[PI+sg*(.20 if i%2 else -.20) for i in range(m)],.0014);k.tube(P,.0013,'cord',laces,w=b,m=4,lod=1)
    for sg in(-1,1):
        P,N=ln(np.linspace(t0+.006,t1-.004,7),[PI+sg*.24]*7,.0002);k.strap(P,N,.0032,.0012,'trim',edge,w=b,lod=1,caps=0)
def boot_fig(d=.006):
    f=Fig(5)
    for s,n in((-1,'L'),(1,'R')):
        a=A(s*.0870,.092,-.014);E=lambda c,r,k=.03:f.ell(a+A(s*c[0],c[1],c[2]),[v+d for v in r],LEATHER,0,'ft'+n,k=k);E((0,-.036,-.022),(.0265,.034,.0300));f.cap(a+A(0,.045,-.002),a+A(s*.003,-.040,.066),.0290+d,.0265+d,LEATHER,0,'ft'+n,k=.03);E((.004,-.0600,.080),(.0325,.0250,.0420));E((.005,-.0640,.120),(.0250,.0190,.0310),.025);f.J['ft'+n]=a
    return f
def boot(k,n,tint,edge=0x2a1a10,sole=0x3a2a1c,strap=1,metal=0xb08a44,laces=0,cap=1,d=.0062):
    "a shoe of leather: the upper, a sewn-on cap over the toes, a seam up the heel, a welt with stitches, a sole of layers with a low heel, a strap over the instep"
    fb=boot_fig(d);fb.on();q=-1 if n=='L' else 1;a=A(q*.0870,.092,-.014);b='ft'+n
    def ray(z,al,d_=0.,be=0.):# from the line along the foot: z along it, al round it (0 up, a quarter outward), be: turned toward the end
        c=A(a[0]+q*.004,.048-.012*sm(0,.09,z),a[2]+z);D=A(q*sin(al)*cos(be),cos(al)*cos(be),sin(be));p=fb.snap((c+D*.14)[None],(-D)[None])[0].astype(float);p=c+D*.05 if p[0]>1 else p;return p+D*d_,D
    st=[(-.022,-1.56),(-.022,-1.25),(-.022,-.80),(-.022,-.38),(-.018,0),(0,0),(.022,0),(.044,0),(.064,0),(.084,0),(.104,.12),(.116,.38),(.122,.72),(.124,1.10),(.124,1.4),(.124,1.56)];al=np.linspace(0,2*PI,17);G=[];ZN=[]
    for z,be in st:
        r=[ray(z,x,0,be) for x in al];g=np.array([x[0] for x in r]);fl=.0125+.010*float(sm(.045,-.01,z));g[:,1]=np.maximum(g[:,1],fl);G.append(g)
    fb_=k.f;k.f.on();G=np.array(G);G[10:,:,2]+=np.linspace(.0010,.0042,len(G)-10)[:,None];top=al[:]
    k.grid(G,al/(2*PI)*1.,np.linspace(0,.9,len(st)),'leather',tint,w=b,flip=q<0)
    # the sole: as wide as the shoe at each place and a little more
    q2=G.reshape(-1,3);q2=q2[q2[:,1]<.050];z0,z1=q2[:,2].min()-.0024,q2[:,2].max()+.0024;zs=np.linspace(z0,z1,41);lo_,hi_=[],[]
    for z in zs:m_=np.abs(q2[:,2]-z)<.014;x_=q2[m_][:,0] if m_.any() else np.array([a[0]]);lo_.append(x_.min());hi_.append(x_.max())
    ker=np.ones(7)/7;pad=lambda v:np.convolve(np.r_[[v[0]]*3,v,[v[-1]]*3],ker,'valid');lo_,hi_=pad(np.array(lo_)),pad(np.array(hi_));S_=[]
    for t in np.linspace(0,1,19):
        z=z0+(z1-z0)*(.5-.5*cos(PI*t));e=math.sqrt(max(0,1-abs(2*(z-z0)/(z1-z0)-1)**7));l_,h_=np.interp(z,zs,lo_),np.interp(z,zs,hi_);S_.append(((l_+h_)/2,z,max(.006,((h_-l_)/2+.0032)*e)))
    S_=np.array(S_);yb=.0015+.0165*sm(z0+.085,z0+.045,S_[:,1]);th=.0100
    ringu=lambda y,k_=1.:np.concatenate([np.stack([S_[:,0]+S_[:,2]*k_,yb+y,S_[:,1]],1),np.stack([S_[::-1,0]-S_[::-1,2]*k_,yb[::-1]+y,S_[::-1,1]],1)])
    r0,r1,r2=ringu(0,.97),ringu(th),ringu(th+.0014,.90);cl=lambda r:np.r_[r,r[:1]];U=np.linspace(0,3,len(r0)+1);k.grid(np.stack([cl(r0),cl(r1),cl(r2)]),U,[.02,.62,.70],'sole',sole,w=b,flip=False,ao=.4);nS=len(S_)
    k.grid(np.stack([np.stack([S_[:,0]-S_[:,2]*.97,yb,S_[:,1]],1),np.stack([S_[:,0]+S_[:,2]*.97,yb,S_[:,1]],1)],1),[0,1],np.linspace(0,1,nS),'sole',_tone(sole,-.3),w=b,flip=False,lod=1,ao=0)
    hz=S_[:,1]<z0+.050;H_=S_[hz];hr=lambda y,kk:np.concatenate([np.stack([H_[:,0]+H_[:,2]*kk,0*H_[:,0]+y,H_[:,1]],1),np.stack([H_[::-1,0]-H_[::-1,2]*kk,0*H_[:,0]+y,H_[::-1,1]],1)]);g=np.stack([cl(hr(.0002,.90)),cl(hr(.0190,.96))]);k.grid(g,np.linspace(0,2,g.shape[1]),[0,.95],'sole',_tone(sole,-.15),w=b,ao=.3)
    # the welt: a rolled edge held by slanted thread
    k.tube(cl(ringu(th+.0022,.985)),.0021,'trim',_tone(tint,-.15),w=b,m=5,closed=True,vk=10,lod=1,ao=.5)
    rn=lambda zs,als,d_:(lambda r:(np.array([x[0] for x in r]),np.array([x[1] for x in r])))([(lambda p:p if p[0][1]>.016 else (p[0]*A(1,0,1)+A(0,.016,0),p[1]))(ray(z,x,d_)) for z,x in zip(zs,als)])
    fb.on()
    A_=np.linspace(-1.75,1.75,13);seams=[]
    if cap:seams.append(rn(.088-.010*np.cos(A_),A_,.0008))
    seams.append(rn(.030+.020*np.abs(A_)/1.75-.0,A_,.0008))
    he=[ray(-.022,PI*0,0,be) for be in(-.35,-.6,-.9,-1.2,-1.45)]
    sp=[]
    if strap:
        for zc,wd in((.040,.0085),)+(((.012,.0075),) if strap>1 else ()):
            s1=rn(zc+.012*(np.abs(A_)/1.75)**2-.0,A_,.0010);bz=[ray(zc+.004,x,.0034) for x in(.62,.82,1.02)];e=rn(np.full(5,zc+.006),np.linspace(1.02,1.62,5),.0036);sp.append((s1,wd,bz,e))
    ed=[rn([z]*3,[x,x+.02,x+.04],.0016) for z,x in ()];lc=[]
    if laces:
        for i in range(5):z=.004+.014*i;lc.append((rn([z,z+.007,z+.014],[-.42,0,.42],.0026),rn([z,z+.007,z+.014],[.42,0,-.42],.0020)))
        ly=[rn(np.linspace(-.002,.066,6),[x]*6,.0012) for x in(-.46,.46)]
    k.f.on()
    C_=[]
    for y,d_ in((.060,.0030),(.074,.0068),(.090,.0076),(.106,.0072),(.114,.0064)):
        y_=y+.026*np.maximum(0,np.cos(al))**1.5;D_=np.stack([q*np.sin(al),0*al,np.cos(al)],1);c_=np.stack([0*al+a[0],y_,0*al+a[2]-.012],1);p_=k.snap(c_+D_*.10,-D_,0.);r_=np.linalg.norm(p_-c_,axis=1);r_[p_[:,0]>1]=.034;r_=np.minimum(r_,.058);r_=.5*r_+.25*(np.r_[r_[-2],r_[:-1]]+np.r_[r_[1:],r_[1]])+d_;C_.append(c_+D_*r_[:,None])
    k.grid(C_,al/(2*PI),np.linspace(0,.3,5),'leather',_tone(tint,-.06),core=A(a[0],.1,a[2]));k.tube(C_[-1],.0030,'trim',edge,m=5,closed=True,vk=9,lod=1)
    for P,N in seams:k.strap(P,N,.0040,.0016,'trim',_tone(tint,-.18),w=b,vk=14,lod=1)
    P=np.array([x[0] for x in he]);N=np.array([x[1] for x in he]);k.strap(P+N*.0004,N,.0050,.0016,'trim',_tone(tint,-.18),w=b,vk=14,lod=1)
    for (P,N),wd,bz,e in sp:k.strap(P,N,wd,.0026,'belt',edge,w=b);k.buckle(bz[1][0],bz[2][0]-bz[0][0],bz[1][1],wd+.003,wd*.95,r=.0018,tint=metal,w=b);k.strap(e[0],e[1],[wd,wd,wd,wd*.85,wd*.3],.0022,'belt',_tone(edge,.1),w=b,lod=1)
    if laces:
        for P,N in ly:k.strap(P,N,.0060,.0020,'strip',_tone(tint,-.1),w=b)
        for x in lc:
            for P,N in x:k.tube(P,.0017,'cord',laces,w=b,m=4,lod=1)
def lame(k,n,prof,tint,edge,ang=1.35,m=13,w=None,rv=None,tile='steel',fr=0.,lod=2,er=.0028):
    "a plate that goes round the shoulder: (how far down the arm, how far from it); its rim is rolled"
    a,D,o,fw,_=arm_ax(k,n,'ua');q=-1 if n=='L' else 1;an=np.linspace(-ang,ang,m)+fr;P=lambda s,r,x:a+D*s+(o*cos(x)+fw*sin(x)*1.05)*r;w=w or 'ua'+n;G=np.array([[P(s,r*(1-.05*(abs(x-fr)/ang)**4),x) for x in an] for s,r in prof]);k.grid(G,np.linspace(0,1,m),np.linspace(0,.8,len(prof)),tile,tint,w=w,core=a+D*np.mean([p[0] for p in prof]),lod=lod);k.tube(G[-1],er,'steel',edge,w=w,m=5,lod=max(1,lod-1));k.tube(G[1:,0],er*.7,'steel',edge,w=w,m=4,lod=1);k.tube(G[1:,-1],er*.7,'steel',edge,w=w,m=4,lod=1)
    if rv:
        for x in rv:s,r=prof[-2];p=P(s+.004,r+.0006,x+fr);k.rivet(p,o*cos(x+fr)+fw*sin(x+fr),.0040,edge,w=w,lod=1)
    return G
def pelt(k,n,s0,s1,cnt,seed,tone=(.35,1.),L=(.040,.066),ang=2.2,r=.050,fr=0.,bare=None):
    "fur over the shoulder: locks that grow out of a hide and lie down the arm"
    a,D,o,fw,_=arm_ax(k,n,'ua');q=-1 if n=='L' else 1;R=np.random.RandomState(seed);an=np.linspace(-ang,ang,13)+fr;S=np.linspace(s0,s1,6);P=lambda s,x,e=0.:a+D*s+(o*cos(x)+fw*sin(x))*(r*min(1,.35+1.0*math.sqrt(max(0,(s-s0+.004)/.05)))+e);k.grid([[P(s,x) for x in an] for s in S],np.linspace(0,2,13),np.linspace(0,1,6),'fur',0x6a5640,w='ua'+n,core=a+D*(s0+s1)/2)
    for i in range(cnt):
        s=s0+(s1-s0)*R.rand()**.8;x=fr+(R.rand()*2-1)*ang
        if bare and abs(x-fr)<bare[0] and s<bare[1]:s=bare[1]+(s1-bare[1]+.012)*R.rand()
        u=o*cos(x)+fw*sin(x);d=nz(D*.95+u*.30+A(0,-.45,0)+R.uniform(-.22,.22,3));k.fur.append(dict(p=P(s,x,-.002),n=u,d=d,l=R.uniform(*L),r=R.uniform(*tone),w='ua'+n,k=0))
def belt(k,y,hw,th,tint,d=.0035,tilt=0.,m=40,tile='belt',rv=None,rn=0,c=0.,smooth=.5,ybase=None,w='pelvis',lod=2,lean=0.,**o):
    an=c+np.linspace(0,2*PI,m+1);P,N=k.round(y,an,d,start=.23,tilt=tilt);r=np.linalg.norm(P*A(1,0,1),axis=1);r[r>.4]=np.median(r);r=np.maximum(r,smooth*r+(1-smooth)*(np.roll(r,2)+np.roll(r,-2))/2);P=np.stack([np.sin(an)*r,P[:,1],np.cos(an)*r],1);N=nz(np.stack([np.sin(an),0*an+lean,np.cos(an)],1)) if lean else N;k.strap(P,N,hw,th,tile,tint,caps=0,w=w,lod=lod,**o)
    if rv is not None:
        for i in range(rn):
            a=(i+.5)/rn*2*PI
            if abs(math.atan2(sin(a),cos(a)))>.30:x=np.interp(a,an-c,r);k.rivet(A(sin(a+c)*(x+th*1.02),y+tilt*sin(a+c),cos(a+c)*(x+th*1.02)),A(sin(a+c),0,cos(a+c)),.0050,rv,w=w,lod=1)
    return lambda a,e=0.:(A(sin(a)*(np.interp((a-c)%(2*PI),an-c,r)+th+e),y+tilt*sin(a),cos(a)*(np.interp((a-c)%(2*PI),an-c,r)+th+e)),nz(A(sin(a),lean,cos(a))))
def fall(k,a,y0,ln,cl,flare=.010,n=3,start=.22,ph=0.):
    "how a strip hangs from the belt at rest: it lies on the hip and falls straight from the widest place"
    ys=np.linspace(y0,y0-ln,25);P,D=k.round(ys,np.full(25,a),0,start=start,c=(0,0));r=np.linalg.norm(P*A(1,0,1),axis=1);r[r>.3]=0;r=np.maximum.accumulate(np.maximum(r,r[0]))+cl+flare*((y0-ys)/ln)**1.3;r=np.convolve(np.r_[[r[0]]*3,r,[r[-1]]*3],np.ones(7)/7,'valid');L=np.stack([np.sin(a)*r,ys,np.cos(a)*r],1);at=lambda t:np.array([np.interp(t,np.linspace(0,1,25),L[:,j]) for j in range(3)]);return at,A(sin(a),0,cos(a))
def strip(k,c,at,n,hw,ln,th,tint,tile='strip',rows=11,tip=.16,rv=(),rvt=0xb8bcc2,w=None,back=0.,point=.12,lod=2,**o):
    ts=np.r_[np.linspace(0,1-tip,rows-3),1-tip*.55,1-tip*.2,1.];C=np.array([at(t)+n*back for t in ts]);h=np.array([hw*(.93+.07*min(1,t*2)) if t<=1-tip+1e-6 else hw*(1-(1-point)*((t-1+tip)/tip)**1.4) for t in ts]);W=k.hang(c,C) if w is None else w(C);k.strap(C,np.repeat(n[None],len(C),0),h,th,tile,tint,v=ts*.985+.005,w=W,lod=lod,dim=None,**o)
    for t in rv:p=at(t)+n*(back+th*1.02);k.rivet(p,n,.0052,rvt,w=tuple(np.repeat(x,13,0) for x in (k.hang(c,[p]) if w is None else w([p]))),lod=1)
def pouch(k,a,y,r_,s=1.,tint=0x5a3a22,metal=0xb08a44,seed=0):
    "a bag on the belt: two loops, a body that is fuller below, a flap with a stitched edge and a toggle"
    n=A(sin(a),0,cos(a));x=A(cos(a),0,-sin(a));u=A(0,1,0);o=n*r_+u*y;c=k.chain('pelvis',[o,o-u*.085*s],n,k=60,w=.036*s,rigid=1,out=.018*s);b=k.first(c);W=lambda m:(np.full((m,1),b),np.ones((m,1)))
    G=[]
    for t in np.linspace(0,1,8):
        hx=(.030+.007*sin(t*2.6))*s*(1 if t<.95 else .86);hz=(.009+.0125*sin(min(1,t*1.12)*PI*.72))*s*(1 if t<.95 else .6);G.append([o-u*(.012+.074*t)*s+n*(.016*s)+x*hx*np.sign(cos(g))*abs(cos(g))**.55+n*hz*np.sign(sin(g))*abs(sin(g))**.7 for g in np.linspace(0,2*PI,19)])
    G=np.array(G);k.grid(G,np.linspace(0,1,19),np.linspace(.0,.4,8),'leather',tint,w=W(8*19),flip=False);k.add(np.r_[G[-1][:-1],[G[-1][:-1].mean(0)]],[(.5,.5)]*19,[[18,i,(i+1)%18] for i in range(18)],'leather',_tone(tint,-.3),W(19))
    C=[o-u*.004*s+n*.006*s,o-u*.002*s+n*.020*s,o-u*.014*s+n*.0345*s,o-u*.032*s+n*.0400*s,o-u*.046*s+n*.0415*s,o-u*.054*s+n*.0415*s];N=[u,nz(u+n),nz(n+u*.4),n,n,n];k.strap(C,N,[.0335*s,.0340*s,.0345*s,.034*s,.028*s,.013*s],.0024,'sheet',_tone(tint,-.12),v=[.15,.3,.5,.7,.9,.985],w=W(6));p=o-u*.050*s+n*.0445*s;k.tube([p-x*.010*s,p-x*.004*s,p+x*.004*s,p+x*.010*s],[.0016,.0034,.0034,.0016],'scale',0xd8ccaa,w=W(4),m=6,at=p);k.tube([p-u*.006,p+n*.004,p+u*.006],.0012,'cord',0x3a2618,w=W(3),m=4,lod=1)
    for sg in(-1,1):q=o+x*sg*.019*s;k.strap([q-u*.016+n*.014*s,q+u*.004+n*.012*s,q+u*.030+n*.006,q+u*.034-n*.004],[n,n,n,nz(u+n)],.0060,.0020,'belt',_tone(tint,-.25),w='pelvis',lod=1)
    return c
# ================================ Hild: she holds the gate
def hild(k):
    f=k.f;J=f.J;LT,LD,LB=0x9a5f38,0x4a2c1b,0x6e4427;ST,BR=0xb4b9c0,0xc79a4c
    # ---- the bodice: scales of bronze on leather, each row lies over the one below; the upper edge is bound, straps over the shoulders with buckles
    R=np.random.RandomState(3);ph=.0205;pts=[];dr=[];inf=[]
    q=[(-.126,1.324,.028),(-.100,1.376,.074),(-.052,1.394,.112),(0,1.384,.100),(.052,1.394,.112),(.100,1.376,.074),(.126,1.324,.028),(.126,1.320,-.03),(.098,1.352,-.088),(0,1.380,-.112),(-.098,1.352,-.088),(-.126,1.320,-.03),(-.126,1.324,.028)]
    from scipy.interpolate import CubicSpline;cs=CubicSpline(np.linspace(0,1,13),np.array(q),bc_type='periodic');Q=QE=cs(np.linspace(0,1,53));an_=np.arctan2(Q[:,0],Q[:,2]);o_=np.argsort(an_);edge=lambda a:float(np.interp(math.atan2(sin(a),cos(a)),an_[o_],Q[o_,1]))-.005
    for j in range(20):
        y=1.004+j*ph;m=28
        for i in range(m):
            a=(i+(j%2)*.5)/m*2*PI
            if y>edge(a)-.002:continue
            pts.append(A(0,y,-.008)+A(sin(a),0,cos(a))*.18);dr.append(A(-sin(a),0,-cos(a)));inf.append((a,y,(i%2)*.0016))
    pts,dr=np.array(pts),np.array(dr);q0=k.snap(pts,dr);q1=k.snap(pts-A(0,.026,0),dr);hw_=2*PI*.108/28*.64
    for p,b,(a,y,hh) in zip(q0,q1,inf):
        if p[0]>1 or b[0]>1 or abs(p[0])>.165:continue
        up=nz(p-b);g_=k.field(p+np.array([[.004,0,0],[-.004,0,0],[0,.004,0],[0,-.004,0],[0,0,.004],[0,0,-.004]])+A(sin(a),0,cos(a))*.004);n=nz(A(g_[0]-g_[1],g_[2]-g_[3],g_[4]-g_[5])+A(sin(a),0,cos(a))*.002);x=nz(np.cross(up,n));n=np.cross(x,up);w=.5*2*PI*np.linalg.norm((p+A(0,0,.008))*A(1,0,1))/28*1.22;L=min(.050,max(.0315,np.linalg.norm(p-b)*1.30));t=mixc(0x8a7446,0xb09a68,R.rand())*(.86+.24*R.rand());c=p+n*(.0006+hh)
        g=lambda u,v,h:c+x*u*w-up*v*L+n*h
        lift=lambda v:.0010+.0044*v;V=[(-.80,-.12),(0,-.16),(.80,-.12),(-1.,.42),(0,.40),(1.,.42),(-.72,.80),(0,1.),(.72,.80)];P=[g(u,v,lift(max(0,v))+(.0026 if u==0 else 0)) for u,v in V];tr=[[0,3,1],[1,3,4],[1,4,2],[2,4,5],[3,6,4],[4,6,7],[4,7,8],[4,8,5]];uv=[((u+1)/2,.10+.86*(v+.16)/1.16) for u,v in V];dm=[.55,.55,.55,.95,1,.95,1,1,1]
        k.add(P,uv,tr,'scale',t,w='torso',lod=0,dim=dm,ao=.55);j4=[1,3,4,5,7];k.add([P[i] for i in j4],[uv[i] for i in j4],[[0,1,2],[0,2,3],[1,4,2],[2,4,3]],'scale',t,w='torso',lod=-1,dim=[dm[i] for i in j4],ao=.4)
        rim=[3,6,7,8,5];Q=[P[i] for i in rim]+[P[i]-n*.0017 for i in rim];k.add(Q,[(.2+.15*i,.97) for i in range(5)]*2,[z for i in range(4) for z in([i,i+5,i+1],[i+1,i+5,i+6])],'scale',t*.8,w='torso',lod=0,ao=0)
        V2=[(0,-.16),(-1.,.36),(0,1.),(1.,.36)];
    # far away: the same scales, two and two, flat
    for (p,b,(a,y,_)),z in zip(zip(q0,q1,inf),range(9999)):
        if p[0]>1 or b[0]>1 or abs(p[0])>.165 or z%2:continue
        n=A(sin(a),0,cos(a));up=nz(p-b);x=nz(np.cross(up,n));t=mixc(0x8a7446,0xb09a68,.3+.4*((z*7)%10)/10);w=hw_*1.7;k.far=getattr(k,'far',[]);k.far.append((np.array([p+n*.003+up*.004,p+n*.006-x*w-up*.012,p+n*.009-up*.032,p+n*.006+x*w-up*.012]),t))
    Q=QE;an=np.arctan2(Q[:,0],Q[:,2]);D=np.stack([np.sin(an),0*an,np.cos(an)],1);P=k.snap(A(0,0,-.006)+Q*A(0,1,0)+D*.18,-D,.0022);r=np.linalg.norm((P-A(0,0,-.006))*A(1,0,1),axis=1);rq=np.linalg.norm((Q-A(0,0,-.006))*A(1,0,1),axis=1);bad=(P[:,0]>1)|(np.abs(P[:,0])>.128)|(r>rq*1.22);r[bad]=np.interp(np.arange(53)[bad],np.arange(53)[~bad],r[~bad]);r=np.convolve(np.r_[r[-4:-1],r,r[1:4]],[.1,.2,.4,.2,.1],'same')[3:-3];P=A(0,0,-.006)+Q*A(0,1,0)+D*r[:,None];P[-1]=P[0]
    k.tube(P,.0052,'trim',LB,w='torso',m=7,closed=True,vk=8);
    P1=P-A(0,.0105,0)+D*.0006;k.strap(P1,D,.0062,.0022,'strip',LD,w='torso',caps=0,vk=5,lod=1)
    for q in(-1,1):
        ph_=np.linspace(-.18,PI+.05,17);C=np.array([A(q*(.0905-.012*x/PI),1.372,-.012) for x in ph_]);D=np.stack([0*ph_,np.sin(ph_),np.cos(ph_)],1);P=k.snap(C+D*np.array([.18,.17,.17])[np.clip((np.sin(ph_)*3).astype(int),0,2)][:,None],-D,.0012);ok=P[:,0]<1;P,D=P[ok],D[ok];k.strap(P,D,.0095,.0030,'belt',LB,vk=6);i=3;k.buckle(P[i]+D[i]*.003,P[i+1]-P[i-1],D[i],.0125,.0098,r=.0020,tint=BR);k.strap(P[i+1:i+6]+D[i+1:i+6]*.0034,D[i+1:i+6],[.0095,.0095,.0095,.008,.003],.0024,'belt',_tone(LB,.1),vk=6,lod=1)
        for i in(0,-1):k.rivet(P[i]+D[i]*.003,D[i],.0042,BR,lod=1)
    helmet(k)
    # ---- a band at the throat with a drop of amber in a setting of silver
    an=np.linspace(0,2*PI,25);D=np.stack([np.sin(an),0*an,np.cos(an)],1);P=k.snap(A(0,1.512,-.016)+D*.10,-D,.0006);P[P[:,0]>1]=np.nan;r=np.linalg.norm((P-A(0,1.512,-.016)),axis=1);r=np.where(np.isnan(r),np.nanmedian(r),r);r=.5*r+.25*(np.roll(r,1)+np.roll(r,-1));P=A(0,1.512,-.016)+D*r[:,None];P[-1]=P[0];k.strap(P,D,.0068,.0022,'strip',0x4a2a1c,caps=0,vk=6,w='neck')
    for a in(-.55,-.28,.28,.55):i=np.interp(a%(2*PI),an,r);k.rivet(A(0,1.512,-.016)+A(sin(a),0,cos(a))*(i+.0024),A(sin(a),0,cos(a)),.0026,ST,w='neck',lod=0)
    c=A(0,1.4985,P[0][2]+.0050);k.tube([c+A(sin(a)*.0062,cos(a)*.0078,0) for a in np.linspace(0,2*PI,11)],.0014,'steel',ST,w='neck',m=5,closed=True,at=c);k.rivet(c-A(0,0,.0010),A(0,0,1),.0058,0xd8842a,w='neck',h=.7,m=9,lod=2);k.tube([c+A(0,.007,0),c+A(0,.0125,-.001),c+A(0,.0155,-.0022)],.0015,'steel',ST,w='neck',m=4,at=c,lod=1)
    # ---- the right shoulder: a pelt, over it three plates that follow each other, held by a strap under the arm. The left arm: a broad band with a woven knot
    pelt(k,'R',-.030,.062,230,5,r=.0540,bare=(1.42,.058))
    e0=0x8a8f96
    lame(k,'R',[(-.056,.012),(-.053,.030),(-.040,.050),(-.018,.0635),(.006,.0690),(.020,.0715),(.026,.0755)],e0,BR,ang=1.45,m=15,rv=(-1.1,-.55,0,.55,1.1))
    lame(k,'R',[(.012,.0650),(.034,.0690),(.046,.0705),(.052,.0745)],e0,BR,ang=1.38,rv=(-1.15,0,1.15));lame(k,'R',[(.040,.0640),(.062,.0675),(.074,.0690),(.080,.0730)],e0,BR,ang=1.30,rv=(-1.1,0,1.1))
    arm_strap(k,'R','ua',.098,.0010,.0085,.0026,'belt',LD,a0=.9,buckle=BR)
    P,N=arm_pts(k,'L','ua',.136,np.linspace(0,2*PI,25),.0012);k.strap(P,N,.0140,.0024,'knot',BR,caps=0,w='uaL',vk=11)
    for t in(.1215,.1505):P,N=arm_pts(k,'L','ua',t,np.linspace(0,2*PI,21),.0022);P[-1]=P[0];k.tube(P,.0026,'steel',BR,w='uaL',m=5,closed=True,lod=1)
    for n in'LR':bracer(k,n,0x7d4c2c,edge=0x3c2315,panel=0x5a3520,metal=BR,studs=ST)
    # ---- the skirt: two rows of leather strips with bound edges and rivets, each hangs by itself; the lower row looks out between them
    M=15;ln=.236;ch=[]
    for i in range(M):
        a=(i+.5*0)/M*2*PI;at,n=fall(k,a,.990,ln,.0085);c=k.chain('pelvis',[at(0),at(.34),at(.67),at(1)],n,k=34,w=.030,ring=1);ch.append((c,at,n,a))
    for i in range(M):
        a=(i+.5)/M*2*PI;l2=.212;at,n=fall(k,a,.990,l2,.0048);p,q_=ch[i][0],ch[(i+1)%M][0]
        W=lambda C,p=p,q_=q_:k.both(k.hang(p,[ch_at(ch[p%M] if 0 else ch[i],C,x) for x in C]),k.hang(q_,[ch_at(ch[(i+1)%M],C,x) for x in C]))
        strip(k,None,at,n,.0300,l2,.0036,0x3f281b,w=W,rows=9,tip=.20,point=.25,rv=(.80,),rvt=ST,ao=.5)
    R=np.random.RandomState(8)
    for i,(c,at,n,a) in enumerate(ch):strip(k,c,at,n,.0318,ln,.0042,_tone(LT,R.uniform(-.10,.10)),rv=(.30,.56,.82),rvt=ST,tip=.17,ao=.6)
    # ---- the belt: broad, stitched, with a round clasp; under it a narrow one that carries the scabbard and the bag; its end hangs down
    B=belt(k,1.004,.0200,.0050,LB,d=.0125,tile='strip',rv=ST,rn=16,vk=2.6);p,n=B(0,.001);k.tube([p+A(sin(a)*.0300,cos(a)*.0300,.002-.0*a) for a in np.linspace(0,2*PI,21)],.0042,'steel',BR,w='pelvis',m=6,closed=True)
    g=[];
    for r_,z in((.0290,.0015),(.0230,.0050),(.0130,.0066),(.0080,.0105),(.0001,.0125)):g.append([p+A(sin(a)*r_,cos(a)*r_,z) for a in np.linspace(0,2*PI,21)])
    k.grid(g,np.linspace(0,3,21),[0,.3,.6,.8,1],'knot',BR,w='pelvis',flip=False)
    for i in range(8):a=i/8*2*PI+.39;k.rivet(p+A(sin(a)*.0185,cos(a)*.0185,.0058),A(0,0,1),.0030,ST,w='pelvis',lod=0)
    B2=belt(k,.972,.0085,.0034,LD,d=.0225,tilt=.020,vk=5,smooth=.2);p,n=B2(.42,.0015);k.buckle(p,A(cos(.42),.02,-sin(.42)),n,.0125,.0100,r=.0021,tint=BR,w='pelvis')
    p,n=B2(.62,.002);c=k.chain('pelvis',[p,p-A(0,.05,0)+n*.004,p-A(0,.105,0)+n*.008],n,k=22,w=.010,out=.032);C=[p+(A(0,-t,0)+n*(.004*t/.05+.0035)) for t in np.linspace(-.004,.112,8)];k.strap(C,[n]*8,[.0085]*6+[.0075,.003],.0026,'belt',LD,w=k.hang(c,C),vk=5);e=C[-2];k.box(e+A(0,-.002,0)+n*.0014,np.stack([A(cos(.62),0,-sin(.62)),A(0,1,0),n],1),(.0088,.0090,.0024),'steel',BR,w=tuple(np.repeat(x,4,0) for x in k.hang(c,[e])),b=.001)
    pouch(k,2.45,.955,float(np.linalg.norm(B2(2.45,.012)[0]*A(1,0,1))),1.05,0x6a4328,BR)
    # ---- the scabbard on the left hip: wood under leather, a throat and a tip of brass, hung by two straps
    a=-1.42;p,n=B2(a,.018);ax=nz(A(-.10,-1.,-.30));x=nz(np.cross(n,ax));zz=np.cross(ax,x);o=p+A(0,-.030,0)+n*.006;Ls=.60;c=k.chain('pelvis',[o,o+ax*Ls],n,k=26,w=.03,rigid=1,out=.016,long=1);b=k.first(c);W=lambda m:(np.full((m,1),b),np.ones((m,1)))
    sec=lambda t:(.0265-.0085*t,.0098-.0030*t);an=np.linspace(0,2*PI,13);G=[[o+ax*(Ls*.955*t)+x*cos(g)*sec(t)[0]+zz*np.sign(sin(g))*abs(sin(g))**.8*sec(t)[1] for g in an] for t in np.linspace(0,1,12)];k.grid(G,an/(2*PI),np.linspace(0,1.9,12),'leather',0x5c2f22,w=W(12*13),flip=True)
    for t0,t1,e in((-.004,.060,.0022),(.895,.962,.0020)):
        H=[[o+ax*(Ls*t)+x*cos(g)*(sec(t)[0]+e+q_)+zz*np.sign(sin(g))*abs(sin(g))**.8*(sec(t)[1]+e+q_) for g in an] for t,q_ in((t0,.0012),(t0+.008,0),(t1-.008,0),(t1,.0012))];k.grid(H,np.linspace(0,3,13),[0,.12,.88,1],'knot',BR,w=W(52),flip=True)
    tp=o+ax*(Ls*.962);k.add(np.r_[[o+ax*(Ls*.962)+x*cos(g)*(sec(.962)[0]+.003)+zz*sin(g)*(sec(.962)[1]+.003) for g in an[:-1]],[tp+ax*.020]],[(.5,.5)]*13,[[12,(i+1)%12,i] for i in range(12)],'steel',BR,W(13))
    for t in(.10,.30):
        r_=sec(t);C=[o+ax*(Ls*t)+x*cos(g)*(r_[0]+.0012)+zz*sin(g)*(r_[1]+.0012) for g in np.linspace(0,2*PI,17)];k.strap(C,[nz(x*cos(g)/r_[0]+zz*sin(g)/r_[1]) for g in np.linspace(0,2*PI,17)],.0075,.0024,'belt',LD,caps=0,w=W(17),vk=6)
        s_=B2(a+(.16 if t<.2 else -.34),-.001)[0];e=o+ax*(Ls*t)+zz*np.sign(zz@n)*(r_[1]+.003);C=[s_+(e-s_)*u+n*.010*sin(u*PI) for u in np.linspace(0,1,6)];k.strap(C,[n]*6,.0072,.0024,'belt',LD,w=(np.c_[np.zeros(6,int),np.full(6,b)],np.c_[1-np.linspace(0,1,6),np.linspace(0,1,6)]),vk=6);k.buckle(C[2]+n*.0024,C[3]-C[1],n,.0098,.0080,r=.0017,tint=BR,w=(np.tile([[0,b]],(1,1)),np.array([[.6,.4]])) if 0 else 'pelvis',lod=1)
    # ---- warmers of knitted wool: they sag in folds of their own, no two alike, the top is turned over; thongs cross over them and are tied below the knee
    for n in'LR':
        q=-1 if n=='L' else 1;R=np.random.RandomState(20+(n=='R'));F_=[(R.uniform(.125,.445),R.uniform(-PI,PI),R.uniform(1.0,2.3),R.uniform(.0035,.0080),R.uniform(-.018,.018),R.uniform(.0085,.0125)) for _ in range(24)]+[(y,0,9,.0050,R.uniform(-.008,.008),.010) for y in(.142,.176,.215,.262,.300,.352,.398)]
        tie=lambda y,a:min(abs(math.atan2(sin(a-(y-.12)*15.),cos(a-(y-.12)*15.))),abs(math.atan2(sin(a+(y-.12)*15.),cos(a+(y-.12)*15.))))
        def fold(y,a):
            h=0.
            for y0,a0,wa,am,sl,wd in F_:da=math.atan2(sin(a-a0),cos(a-a0));h+=am*math.exp(-((y-y0-sl*sin(a-a0)*1.2)/wd)**2)*(math.exp(-(da/wa)**2) if wa<5 else .75+.25*sin(a*2+y0*50))
            return (.0050+min(.0135,h*.9)+.0075*sm(.15,.105,y))*(1-.72*math.exp(-(tie(y,a)/.13)**2)*sm(.125,.15,y)*sm(.445,.425,y))
        ys=np.linspace(.470,.104,46);yw=ys;an=np.linspace(0,2*PI,25);G=[leg_pts(k,n,y,an,[fold(y,a) for a in an])[0] for y in ys];G=np.array(G);DD=np.array([[fold(y,a) for a in an] for y in ys]);G[0]=leg_pts(k,n,.472,an,.002)[0];R2=np.random.RandomState(1);k.grid(G,np.linspace(0,3,25),np.linspace(0,5,46),'wool',0xe2d3b4,flip=q<0)
        # the turned-over top
        T=[(.466,.0030),(.4735,.0060),(.4770,.0110),(.4740,.0165),(.462,.0195),(.447,.0190),(.436,.0165),(.433,.0120),(.438,.0070)];G=[leg_pts(k,n,y,an,[d+.0022*sin(a*3+y*60)+.0016*sin(a*7) for a in an])[0]+A(0,1,0)*(.0040*np.sin(an*2+.6)+.0018*np.sin(an*5))[:,None]*(1 if y<.45 else .4) for y,d in T];k.grid(G,np.linspace(0,3,25),np.linspace(0,1,9),'wool',0xefe2c6,flip=q<0)
        surf=lambda y,a:(lambda i,f,j,g:(DD[i,j]*(1-g)+DD[i,j+1]*g)*(1-f)+(DD[i+1,j]*(1-g)+DD[i+1,j+1]*g)*f)(*(lambda x,z:(min(44,int(x)),x-min(44,int(x)),min(23,int(z)),z-min(23,int(z))))(min(45,max(0,(.470-y)/(.470-.104)*45)),(a%(2*PI))/(2*PI)*24))
        for sg in(-1,1):
            ys=np.linspace(.430,.122,42);as_=sg*(ys-.12)*15.;PN=[leg_pts(k,n,y,[a],[.0010+.0022*(sg>0)+max(surf(y+e,a+g) for e in(-.004,.004) for g in(-.05,.05))]) for y,a in zip(ys,as_)];k.strap(np.array([x[0][0] for x in PN]),np.array([x[1][0] for x in PN]),.0044,.0022,'belt',LD,vk=9,lod=2)
        for y,a0 in((.428,.55),(.121,0)):leg_strap(k,n,y,.0088 if y>.3 else .0100,.0062,.0024,LD,a0=a0)
        a0=1.05;P,N=leg_pts(k,n,.428,[a0],.0120);p,v=P[0],N[0];k.rivet(p,v,.0068,LD,lod=1,h=.9);k.tube([p+A(0,.004,0)+v*.004+A(0,0,1)*x for x in(-.016,-.010,0,.010,.016)],[.0016,.0052,.0030,.0052,.0016],'cord',LD,m=5,lod=1,at=p)
        for j,(dz,l) in enumerate(((-.006,.075),(.007,.060))):c=k.chain('sh'+n,[p+v*.004,p+v*.010+A(0,-l*.5,dz),p+v*.010+A(0,-l,dz*1.6)],v,k=12,w=.005,out=.006);C=[k.ch[c]['J'][0]*(1-t)+k.ch[c]['J'][2]*t+v*.004*sin(t*PI) for t in np.linspace(0,1,7)];k.strap(C,[v]*7,[.0040]*6+[.0016],.0020,'belt',LD,w=k.hang(c,C,.010),vk=9,lod=1)
        boot(k,n,0x8a5a38,edge=LD,sole=0x4a3220,metal=BR)
def ch_at(e,C,p):return p
def greave(k,n,y0,y1,tint,edge,ang=.95,d=.0168,m=11,rib=1):
    "a plate down the shin: it follows the leg, a rib along the middle, a rolled edge"
    ys=np.linspace(y1,y0,12);sh_=lambda t:ang*(.62+.38*math.sin(PI*min(1,t*1.15+.12)))*(1-.55*max(0,t-.8)/.2);G=[]
    for i,y in enumerate(ys):t=i/11;an=np.linspace(-1,1,m)*sh_(t);G.append(leg_pts(k,n,y+.010*np.cos(np.linspace(-PI/2,PI/2,m))*(1 if i==0 else -1 if i==11 else 0),an,d+.0060*np.exp(-(np.linspace(-1,1,m)/.16)**2)*rib)[0])
    G=np.array(G);c=leg_pts(k,n,(y0+y1)/2,np.array([0.,PI]),0.)[0].mean(0);w='sh'+n;k.grid(G,np.linspace(0,1,m),np.linspace(0,1.2,12),'steel',tint,w=w,core=c);k.tube(np.concatenate([G[0],G[1:,-1],G[-1][::-1][1:],G[1:-1,0][::-1],G[:1,0]]),.0026,'steel',edge,w=w,m=5,closed=True)
    for i,j in((2,1),(2,m-2),(9,1),(9,m-2)):p=G[i,j];k.rivet(p,nz((p-c)*A(1,0,1)),.0034,edge,w=w)
def highboot(k,n,y0,y1,tint,seed,d=.0085):
    "the leg of a high boot: soft leather that has creased at the ankle and under the knee, a seam up the back, an edge turned over at the top"
    R=np.random.RandomState(seed);q=-1 if n=='L' else 1;an=np.linspace(0,2*PI,27);F_=[(R.uniform(*z),R.uniform(-PI,PI),R.uniform(.8,1.9),R.uniform(.0018,.0040),R.uniform(-.010,.010),R.uniform(.0050,.0085)) for z in((.105,.20),)*12+((.40,.47),)*7+((.55,.60),)*4]
    def dd(y,a):
        h=0.
        for y0_,a0,wa,am,sl,wd in F_:da=math.atan2(sin(a-a0),cos(a-a0));h+=am*math.exp(-((y-y0_-sl*sin(a-a0))/wd)**2)*math.exp(-(da/wa)**2)
        return d+min(.009,h)+.0050*math.exp(-((y-.518)/.050)**2)*max(0,cos(a))+.0035*float(sm(.16,.10,y))
    ys=np.r_[np.linspace(y1,.48,14),np.linspace(.465,.22,14),np.linspace(.21,y0,14)];G=np.array([leg_pts(k,n,y,an,[dd(y,a) for a in an])[0] for y in ys]);G[:,-1]=G[:,0];k.grid(G,np.linspace(0,1,27),np.linspace(0,2.2,42),'leather',tint,core=leg_pts(k,n,.35,np.array([0.,PI]),0.)[0].mean(0))
    # inside of the top, the turned edge, the seam
    T=[(y1-.016,d-.003),(y1,d-.0005),(y1+.0045,d+.0030),(y1+.002,d+.0062),(y1-.012,d+.0072),(y1-.034,d+.0068),(y1-.038,d+.0040)];G=np.array([leg_pts(k,n,y,an,e+.0008*np.sin(an*3+y*80))[0]+A(0,1,0)*(.0035*np.cos(an))[:,None] for y,e in T]);G[:,-1]=G[:,0];k.grid(G,np.linspace(0,1,27),np.linspace(0,.35,7),'leather',_tone(tint,-.18),core=G.mean((0,1)))
    yy=np.linspace(y1-.045,y0+.01,30);PN=[leg_pts(k,n,y,[PI],[dd(y,PI)+.0004]) for y in yy];k.strap(np.array([x[0][0] for x in PN]),np.array([x[1][0] for x in PN]),.0050,.0018,'trim',_tone(tint,-.15),vk=12,lod=1)
    return dd
from scipy.interpolate import CubicSpline
def hem(k,q,d=.0022,m=53,closed=True):
    "a line round the trunk through these points (x, y, z: only the way round and the height count), laid on what is there; it does not climb on the arms"
    q=np.array(q);cs=CubicSpline(np.linspace(0,1,len(q)),q,bc_type='periodic' if closed else 'natural');Q=cs(np.linspace(0,1,m));an=np.arctan2(Q[:,0],Q[:,2]);D=np.stack([np.sin(an),0*an,np.cos(an)],1);c=A(0,0,-.006);P=k.snap(c+Q*A(0,1,0)+D*.18,-D,d);r_=np.linalg.norm((P-c)*A(1,0,1),axis=1);rq=np.linalg.norm((Q-c)*A(1,0,1),axis=1);bad=(P[:,0]>1)|(np.abs(P[:,0])>.128)|(r_>rq*1.22);r_[bad]=np.interp(np.arange(m)[bad],np.arange(m)[~bad],r_[~bad])
    r_=np.convolve(np.r_[r_[-4:-1],r_,r_[1:4]] if closed else np.r_[[r_[0]]*3,r_,[r_[-1]]*3],[.1,.2,.4,.2,.1],'same')[3:-3];P=c+Q*A(0,1,0)+D*r_[:,None]
    if closed:P[-1]=P[0]
    return P,D
def over(k,q,x0,x1,y,tint,metal,hw=.0095,back=1.30,ya=None):
    "a strap over the shoulder with a buckle in front"
    ph_=np.linspace(-.18,PI+.05,17);C=np.array([A(q*(x0+(x1-x0)*x/PI),y,-.012) for x in ph_]);D=np.stack([0*ph_,np.sin(ph_),np.cos(ph_)],1);P=k.snap(C+D*np.array([.18,.17,.17])[np.clip((np.sin(ph_)*3).astype(int),0,2)][:,None],-D,.0012+.0016*np.sin(np.clip(ph_,0,PI))[:,None]);ok=P[:,0]<1;P,D=P[ok],D[ok];k.strap(P,D,hw,.0030,'belt',tint,w='body',vk=6);i=3;k.buckle(P[i]+D[i]*.003,P[i+1]-P[i-1],D[i],hw+.003,.0098,r=.0020,tint=metal,w='body');k.strap(P[i+1:i+6]+D[i+1:i+6]*.0034,D[i+1:i+6],[hw,hw,hw,hw*.84,hw*.3],.0024,'belt',_tone(tint,.1),w='body',vk=6,lod=1)
    for i in(0,-1):k.rivet(P[i]+D[i]*.003,D[i],.0042,metal,w='body')
def lay(k,pts,hw,th,tint,tile='belt',d=.0006,m=25,w='torso',**o):
    "a strap laid over the body through these points: from outside it falls on whatever it meets"
    q=np.array(pts);Q=CubicSpline(np.linspace(0,1,len(q)),q)(np.linspace(0,1,m));an=np.arctan2(Q[:,0],Q[:,2]);D=np.stack([np.sin(an),0*an,np.cos(an)],1);c=np.stack([0*an,Q[:,1],0*an-.006],1);P=k.snap(c+D*.20,-D,d);r_=np.linalg.norm(P-c,axis=1);rq=np.linalg.norm(Q-c,axis=1);bad=(P[:,0]>1)|(r_>rq*1.35);r_[bad]=rq[bad];r_=np.convolve(np.r_[[r_[0]]*2,r_,[r_[-1]]*2],[.15,.2,.3,.2,.15],'valid');P=c+D*r_[:,None];k.strap(P,D,hw,th,tile,tint,w=w,**o);return P,D
def sling(k,pts,hw,th,tint,tile='belt',d=.003,m=61,**o):
    "one strap from the hip in front over the shoulder to the hip behind: near the shoulder it is laid from above"
    q=np.array(pts);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];Q=CubicSpline(t/t[-1],q)(np.linspace(0,1,m));g=sm(1.33,1.42,Q[:,1])[:,None];c0=np.stack([0*Q[:,0],Q[:,1],0*Q[:,0]-.006],1);c1=np.stack([Q[:,0]*.92,0*Q[:,0]+1.375,0*Q[:,0]-.014],1);c=c0*(1-g)+c1*g;D=(Q-c)/np.linalg.norm(Q-c,axis=1)[:,None];P=k.snap(c+D*.19,-D,d);r_=np.linalg.norm(P-c,axis=1);rq=np.linalg.norm(Q-c,axis=1);bad=(P[:,0]>1)|(r_>rq*1.5);r_[bad]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),r_[~bad]);r_=np.convolve(np.r_[[r_[0]]*2,r_,[r_[-1]]*2],[.15,.2,.3,.2,.15],'valid');P=c+D*(r_[:,None]+.0042*g);G_=P.copy()
    for _ in range(5):P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    P=G_+(P-G_)*np.clip(sm(1.30,1.38,Q[:,1])*1.,.25,1)[:,None];T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=D-T*(D*T).sum(1)[:,None]
    for _ in range(3):N[1:-1]=(N[:-2]+2*N[1:-1]+N[2:])/4
    N/=np.linalg.norm(N,axis=1)[:,None];k.strap(P,N,hw,th,tile,tint,w='body',**o);return P,N
def sheet(k,a,y0,ln,hw,tint,tile='sheet',th=.0026,cl=.012,nx=9,ny=13,rag=.0,seed=0,wid=1.12,lod=2,out=.012,edge=None,V1=.97,**o):
    "a cloth or a hide that hangs from the belt: two rows of joints, folds, a hem that is not straight"
    ch=[]
    for sg in(-1,1):at,n=fall(k,a+sg*.27*hw/.055,y0,ln,cl);ch.append((k.chain('pelvis',[at(0),at(.34),at(.67),at(1)],n,k=26,w=.03,out=out),at,n))
    k.ch[ch[0][0]]['mate']=ch[1][0];R=np.random.RandomState(seed);hm=R.uniform(-1,1,nx);hm=hm*rag;G=[];W=[[],[]];n=nz(ch[0][2]+ch[1][2]);x=nz(np.cross(A(0,1,0),n));ph=R.uniform(0,6)
    for i,t in enumerate(np.linspace(0,1,ny)):
        for j,u in enumerate(np.linspace(-1,1,nx)):
            tt=t*(1+hm[j]*t);b=(u*wid*(.80+.20*t)+1)/2;p=ch[0][1](min(1,tt))*(1-b)+ch[1][1](min(1,tt))*b;o_=(ch[0][1](0)+ch[1][1](0))/2;cx=(p-o_)@x;p=p+x*(u*hw*(.86+.16*t)-cx)*1.+n*(.0045*t*sin(u*5.2+ph)+.002)-A(0,1,0)*max(0,tt-1)*ln;b=min(1,max(0,b));h0,h1=k.hang(ch[0][0],[p]),k.hang(ch[1][0],[p]);G.append(p);W[0].append(np.r_[h0[0][0],h1[0][0]]);W[1].append(np.r_[h0[1][0]*(1-b),h1[1][0]*b])
    G=np.array(G).reshape(ny,nx,3);W=[np.array(W[0]),np.array(W[1])];k.grid(G+n*th,np.linspace(.02,.98,nx),np.linspace(.05,V1,ny),tile,tint,w=W,core=G.mean((0,1))-n,lod=lod,**o);k.grid(G,np.linspace(.02,.98,nx),np.linspace(.05,V1,ny),tile,_tone(tint,-.35),w=W,core=G.mean((0,1))+n,lod=1,**o)
    if edge is not None:
        ix=[i*nx for i in range(ny)]+[(ny-1)*nx+j for j in range(1,nx)]+[i*nx+nx-1 for i in range(ny-2,-1,-1)];k.tube((G+n*th*.5).reshape(-1,3)[ix],.0024,'trim',edge,w=[W[0][ix],W[1][ix]],m=5,vk=9,lod=1)
    return ch
def tail(k,a,y0,ln,hw,cnt,seed,tone=(.2,1.),L=(.030,.055),cl=.010,tint=0x6a5640):
    "a strip of pelt that hangs from the belt; the locks go with it"
    at,n=fall(k,a,y0,ln,cl);c=k.chain('pelvis',[at(0),at(.5),at(1)],n,k=24,w=.03,out=.014);ts=np.linspace(0,1,8);C=np.array([at(t) for t in ts]);k.strap(C,[n]*8,[hw,hw*1.04,hw*1.06,hw*1.04,hw,hw*.9,hw*.7,hw*.3],.003,'hide',tint,w=k.hang(c,C),vk=6);R=np.random.RandomState(seed);x=nz(np.cross(A(0,1,0),n))
    for i in range(cnt):
        t=min(1,(i+R.rand())/cnt*1.02);u=R.uniform(-1,1);p=at(t)+x*u*hw*(1-.5*t*t)+n*.003;I,W=k.hang(c,[p]);k.fur.append(dict(p=p,n=nz(n+x*u*.5),d=nz(A(0,-1,0)+n*R.uniform(.10,.40)+x*(u*.30+R.uniform(-.18,.18))),l=R.uniform(*L),r=R.uniform(*tone),w=([[int(I[0][0]),int(I[0][1])]],[[float(W[0][0]),float(W[0][1])]]),k=0))
    return c
def wraps(k,n,y0,y1,cnt,tint,seed,hw=.024,d=.0045):
    "bands of linen wound round the shin: each goes over the one below, aslant, no two alike, the edges stand off and are frayed"
    R=np.random.RandomState(seed);q=-1 if n=='L' else 1;an=np.linspace(0,2*PI,27);ys=np.linspace(y0-.004,y1-.004,18)
    more=lambda y,a:.0100*np.exp(-((y-.518)/.050)**2)*np.maximum(0,np.cos(a))+.0085*sm(.265,.215,y)
    k.grid([leg_pts(k,n,y,an,d+.0008+more(y,an))[0] for y in ys],np.linspace(0,2.4,27),np.linspace(0,4,18),'linen',_tone(tint,-.22),core=leg_pts(k,n,(y0+y1)/2,np.array([0.,PI]),0.)[0].mean(0));top=[]
    for i in range(cnt):
        y=y1+(y0-y1)*(i+.5)/cnt;tl=(.0105+.006*R.rand())*(-1)**i*(1 if R.rand()<.8 else -.4);ph=R.uniform(0,6.28);h=hw*R.uniform(.86,1.16);col=_tone(tint,R.uniform(-.16,.12));w1,w2=R.uniform(0,6.28,2);G=[]
        for v,e in((1.,.0002),(.93,.0030),(.45,.0046),(.0,.0052),(-.55,.0060),(-.93,.0066),(-1.,.0032)):
            yy=y+v*h*.62*(1+.16*np.sin(an*2+w1))+tl*np.sin(an+ph)+.0012*np.sin(an*7+w2)*(abs(v)>.9);dd=d+e+more(yy,an)+.0011*np.sin(an*3+w1+v*2)*(1-abs(v))+.0008*np.sin(an*5+w2-v*3);G.append(leg_pts(k,n,np.clip(yy,.088,.60),an,dd)[0]+A(0,1,0)*np.where(yy>.60,yy-.60,0)[:,None])
        G=np.array(G);G[:,-1]=G[:,0];u0=R.rand();k.grid(G,u0+np.linspace(0,2.4,27),R.rand()+np.array([0,.03,.2,.38,.6,.76,.80]),'linen',col,core=G.mean((0,1)),cols=None)
    return d+.0078
def fangs(k,y,z0,cnt,col=0xe6dcc0,cord=0x3a2616):
    "a cord with teeth on it, low round the neck"
    an=np.linspace(-PI,PI,81);co=np.cos(an);Q=np.stack([np.sin(an)*(.084-.012*np.maximum(0,co)),np.interp(np.abs(an),[0,.5,1.0,1.6,2.4,PI],[y,y+.012,y+.052,y+.097,y+.110,y+.108]),-.022+co*np.where(co>0,.125,.062)],1);c=A(0,y+.02,-.022)+Q*A(.25,0,0);D=(Q-c)/np.linalg.norm(Q-c,axis=1)[:,None];P=k.snap(c+D*.16,-D,.0030);r_=np.linalg.norm(P-c,axis=1);bad=P[:,0]>1;r_[bad]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),r_[~bad]);r_=np.maximum(r_,(np.roll(r_,1)+np.roll(r_,-1)+np.roll(r_,2)+np.roll(r_,-2))/4);P=c+D*r_[:,None];P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4;P[0]=P[-1]=(P[1]+P[-2])/2;k.tube(P,.0017,'cord',cord,w='torso',m=5,lod=1,closed=True);f=lambda x:np.array([np.interp(x,an,P[:,j]) for j in range(3)])
    for i in range(cnt):
        x=(i-(cnt-1)/2)*.15;p=f(x);v=A(sin(x),0,cos(x));l=.026-.0035*abs(i-(cnt-1)/2);t=nz(A(-sin(x)*.15,-1,.10));k.tube([p+v*.0022,p+v*.0026+t*l*.12,p+v*.003+t*l*.5,p+v*.0014+t*l*.85,p-v*.0008+t*l],[.0030,.0040,.0034,.0018,.0003],'linen',col,w='torso',m=6,at=p,lod=1);k.tube([p+v*.002+A(0,.002,0),p+v*.0024+t*.005],.0042,'cord',cord,w='torso',m=6,at=p,lod=1)
def knee(k,n,y,tint,edge,s=1.):
    "a plate over the knee: a dome with a rib and a rolled rim, two straps behind the knee hold it"
    c,v=leg_pts(k,n,y,np.array([0.]),.004);c,v=c[0],v[0];u=A(0,1,0);x=nz(np.cross(u,v));w='sh'+n;G=[]
    for r_,z in((1.,.0),(.96,.0045),(.80,.0135),(.55,.0205),(.28,.0240),(.001,.0250)):G.append([c+(x*cos(g)*.0400+u*sin(g)*.0520*(1+.10*sin(g)))*r_*s+v*(z*s-.020*s*(cos(g)*r_)**2+.0025) for g in np.linspace(0,2*PI,23)])
    G=np.array(G);k.grid(G,((G-c)@x)/.10+.5,((G-c)@u)/.13+.5,'steel',tint,w=w,core=c-v*.03);k.tube(G[0],.0032,'steel',edge,w=w,m=6,closed=True);k.tube([c+u*t*s+v*(.0275-.0125*(t/.045)**2)*s for t in np.linspace(-.040,.044,9)],[.0012,.0030,.0036,.0040,.0040,.0040,.0036,.0030,.0012],'steel',edge,w=w,m=5,lod=1)
    for g in(.6,PI-.6,-.6,PI+.6):p=c+(x*cos(g)*.0345+u*sin(g)*.0450)*s+v*(.0060-.020*(cos(g)*.86)**2+.0025)*s;k.rivet(p,v,.0034,edge,w=w)
def furring(k,n,y,cnt,seed,d=.008,L=(.022,.038),up=0,tone=(.2,1.)):
    R=np.random.RandomState(seed)
    for i in range(cnt):a=R.uniform(0,2*PI);P,N=leg_pts(k,n,y+R.uniform(-.006,.006),np.array([a]),d);k.fur.append(dict(p=P[0],n=N[0],d=nz(A(0,-1 if not up else 1,0)+N[0]*R.uniform(.25,.75)+R.uniform(-.2,.2,3)),l=R.uniform(*L),r=R.uniform(*tone),w='sh'+n,k=0))
# ================================ Randi: she throws from behind the others
def randi(k):
    f=k.f;J=f.J;LT,LD,LB=0x8a5a34,0x3c2617,0x6a4426;ST,BR=0x9a9c9c,0xb8924c;LIN=0xb09a74
    helmet(k,ST=0x7d8288,BR=0x9a7838,LD=LD,crest=0,cheeks=0)
    # the guard of the nose, collars where the horns come out, two thin plaits of thong with beads of bone at the temples
    P,h=f.hP,f.hr(1.)[0];pr=[(.060,.1035,.0085),(.040,.1090,.0070),(.018,.1140,.0068),(-.004,.1175,.0085),(-.016,.1165,.0060)];G=[[P(sx*w_*(1.),y,z-.0035*abs(sx)**2+.001) for sx in(-1,-.6,0,.6,1)] for y,z,w_ in pr];k.grid(G,np.linspace(0,1,5),np.linspace(0,.9,5),'steel',0x7d8288,w='head',core=P(0,.02,.02));k.tube(np.array([g[0] for g in G]+[G[-1][2]]+[g[-1] for g in G[::-1]]),.0014,'steel',0x9a7838,w='head',m=4,lod=1)
    for q in(-1,1):
        a,b=P(q*.082,.062,-.005),P(q*.112,.071,-.002);D=nz(b-a);x=nz(np.cross(D,A(0,1,0)));y=np.cross(x,D)
        for t,r_ in((.0,.0285),(.30,.0275),(.92,.0262)):k.tube([a+(b-a)*t+(x*cos(g)+y*sin(g))*r_*h for g in np.linspace(0,2*PI,15)],.0032 if t!=.30 else .0018,'steel',0x9a7838,w='head',m=5,closed=True,lod=1 if t==.30 else 2)
        p=P(q*.092,.030,.030);v=nz(A(q,0,.35));l=.150;c=k.chain('head',[p,p+A(q*.004,-l*.33,.002),p+A(q*.006,-l*.66,.004),p+A(q*.006,-l,.006)],v,k=16,w=.005,out=.010);at=lambda t:np.array([np.interp(t*3,[0,1,2,3],k.ch[c]['J'][:,j]) for j in range(3)]);T=np.linspace(0,1,22);C=np.array([at(t) for t in T]);k.tube(C,[.0030+.0008*sin(t*52) for t in T],'cord',LD,w=k.hang(c,C,.012),m=5,vk=22,lod=1)
        for t,r_,co in((.36,.0068,0xe6dcc0),(.42,.0060,BR),(.80,.0066,0xe6dcc0),(.86,.0058,0x9a3420)):p_=at(t);C=np.array([p_+A(0,z,0) for z in(.0055,.0035,0,-.0035,-.0055)]);k.tube(C,[r_*.5,r_*.9,r_,r_*.9,r_*.5],'scale',co,w=[np.repeat(x,5,0) for x in k.hang(c,[p_],.012)],m=8,lod=1)
    # ---- the top: panels of hard leather with seams, a bound edge above and below, laced together in front under a ring; straps with buckles, laced behind
    E=[(-.126,1.318,.028),(-.098,1.362,.076),(-.052,1.350,.114),(0,1.312,.098),(.052,1.350,.114),(.098,1.362,.076),(.126,1.318,.028),(.126,1.306,-.03),(.098,1.312,-.088),(0,1.314,-.112),(-.098,1.312,-.088),(-.126,1.306,-.03),(-.126,1.318,.028)];U,D=hem(k,E);k.tube(U,.0050,'trim',LT,w='torso',m=7,closed=True,vk=8)
    k.strap(U-A(0,.0100,0)+D*.0006,D,.0060,.0022,'strip',LD,w='torso',caps=0,vk=5,lod=1);E=[(s_*(x),y,z) for s_,x,y,z in((1,0,1.226,.092),(1,.060,1.220,.085),(1,.112,1.220,.02),(1,.100,1.224,-.05),(1,0,1.228,-.10),(-1,.100,1.224,-.05),(-1,.112,1.220,.02),(-1,.060,1.220,.085),(1,0,1.226,.092))];B,D2=hem(k,E,m=45);k.strap(B,D2,.0105,.0032,'strip',LB,w='torso',caps=0,vk=4);k.tube(B-A(0,.0112,0)+D2*.0010,.0030,'trim',LT,w='torso',m=5,closed=True,vk=9,lod=1)
    for i in range(16):
        a=(i+.5)/16*2*PI;j=int(np.argmin(np.abs(np.arctan2(np.sin(np.arctan2(B[:-1,0],B[:-1,2])-a),np.cos(np.arctan2(B[:-1,0],B[:-1,2])-a)))));k.rivet(B[j]+D2[j]*.0030,D2[j],.0036,BR,w='torso')
    for q in(-1,1):
        lay(k,[(q*.062,1.345,.12),(q*.066,1.300,.13),(q*.064,1.262,.12),(q*.060,1.232,.10)],.0050,.0018,LT,'trim',vk=12,m=13,lod=1);lay(k,[(q*.110,1.322,.05),(q*.106,1.280,.06),(q*.100,1.232,.05)],.0050,.0018,LT,'trim',vk=12,m=11,lod=1)
        lay(k,[(q*.026,1.330,.11),(q*.036,1.296,.12),(q*.050,1.268,.12),(q*.080,1.250,.10),(q*.108,1.254,.04)],.0075,.0024,LD,'belt',vk=7,m=17,lod=2);over(k,q,.088,.074,1.358,LB,BR)
        for x,y in((.044,1.318),(.080,1.322),(.092,1.280)):p,D_=lay(k,[(q*x,y+.001,.1),(q*x,y,.1),(q*x,y-.001,.1)],.0001,.0001,LD,m=3,lod=0);k.rivet(p[1]+D_[1]*.0004,D_[1],.0040,BR,w='torso')
    p,D_=lay(k,[(0,1.281,.1),(0,1.28,.1),(0,1.279,.1)],.0001,.0001,LD,m=3,lod=0);c=p[1]+D_[1]*.0055;k.tube([c+A(sin(g)*.0135,cos(g)*.0135,0) for g in np.linspace(0,2*PI,17)],.0030,'steel',BR,w='torso',m=6,closed=True)
    for i in range(4):
        y=1.262-.0095*i
        for sg in(-1,1):lay(k,[(-sg*.0125,y+.0035,.1),(0,y,.1),(sg*.0125,y-.0035,.1)],.0012,.0014 if sg>0 else .0024,0xc0a878,'cord',vk=12,m=5,lod=1)
    fangs(k,1.405,0,5)
    # ---- a pelt on both shoulders, sewn on hide, tied across the collar bones
    for n,sd in(('L',21),('R',22)):
        pelt(k,n,-.036,.074,250,sd,r=.0555,L=(.045,.080),tone=(.1,1.),ang=2.3);a,Dd,o,fw,_=arm_ax(k,n,'ua');k.tube([a+Dd*(-.030)+(o*cos(x)+fw*sin(x))*.030 for x in np.linspace(-2.2,2.2,15)],.0034,'trim',LB,w='ua'+n,m=5,vk=9,lod=1);arm_strap(k,n,'ua',.106,.0010,.0070,.0024,'belt',LD,a0=.9,buckle=BR)
    C,D_=sling(k,[(-.158,1.452,.012),(-.118,1.432,.046),(-.066,1.412,.066),(0,1.402,.074),(.066,1.412,.066),(.118,1.432,.046),(.158,1.452,.012)],.0058,.0024,LB,vk=8,m=41,d=.0016);p,v=C[20]+D_[20]*.0024,D_[20];k.rivet(p,v,.0125,BR,w='torso',m=9,h=.32);k.rivet(p+v*.0036,v,.0055,0x7a2418,w='torso',m=8,h=.6)
    # ---- the arms: a pair of thongs above, bracers over linen below
    for n in'LR':
        for t,tn in((.186,0),(.204,1)):arm_strap(k,n,'ua',t,.0010,.0052,.0024,'belt',LD if tn else LB,a0=.5+tn*.6,buckle=BR if tn else None)
        an=np.linspace(0,2*PI,19)
        for t0,t1 in((.020,.040),(.196,.228)):g=[arm_pts(k,n,'fa',t,an,e+.0009*np.sin(an*4+t*90))[0] for t,e in zip(np.linspace(t0,t1,5),(.0012,.0034,.0042,.0040,.0014))];g=np.array(g);g[:,-1]=g[:,0];k.grid(g,np.linspace(0,1.6,19),np.linspace(0,.5,5),'linen',LIN,w='fa'+n,core=g.mean((0,1)))
        bracer(k,n,0x5a3a22,t0=.034,t1=.200,edge=0x2e1c10,panel=0x3c2617,metal=BR,studs=ST)
    # ---- the belts, low on the hips; the loincloth before and behind: a cloth below, a hide over it; tails of pelt at the sides; a loop for the axe
    for z,s_,l,l2 in((1,1,.265,.205),(-1,-1,.255,.200)):
        a=0. if z>0 else PI;sheet(k,a,.966,l,.056,0x9a8a68,'linen',th=.0016,cl=.007,rag=.10,seed=3+z,V1=1.9,out=.010);sheet(k,a,.970,l2,.047,LT if z>0 else 0x7a4e2e,'sheet',th=.0032,cl=.0135,rag=.03,seed=7+z,edge=LD,out=.017,nx=7,ny=11)
    for q in(-1,1):
        for i,(a,l,h_) in enumerate(((1.02,.150,.026),(1.42,.180,.030),(1.84,.165,.028),(2.24,.140,.024))):tail(k,q*a,.965,l,h_,46,40+i*3+(q>0),L=(.034,.062))
    B=belt(k,.985,.0180,.0050,LB,d=.0140,tile='strip',vk=2.8,tilt=.006);p,n=B(0,.001);R_=np.stack([A(1,0,0),A(0,1,0),A(0,0,1)],1);k.box(p,R_,(.0290,.0235,.0030),'knot',BR,w='pelvis',b=.002);k.box(p+A(0,0,.0036),R_,(.0205,.0155,.0022),'leather',0x2e1c10,w='pelvis');k.rivet(p+A(0,0,.0058),A(0,0,1),.0095,BR,w='pelvis',m=8)
    for x in(-1,1):
        for y in(-1,1):k.rivet(p+A(x*.0250,y*.0195,.0030),A(0,0,1),.0030,ST,w='pelvis')
    for i in range(16):
        a=(i+.5)/16*2*PI
        if abs(math.atan2(sin(a),cos(a)))>.34:p,n=B(a,.0002);k.rivet(p,n,.0048,ST,w='pelvis')
    B2=belt(k,.952,.0070,.0032,LD,d=.0250,tilt=-.016,vk=6,smooth=.2);p,n=B2(-.55,.0015);k.buckle(p,A(cos(.55),0,sin(.55)),n,.0110,.0090,r=.0020,tint=BR,w='pelvis')
    a=-1.62;p,n=B2(a,.004);x=nz(np.cross(A(0,1,0),n));k.strap([p+n*(.020*sin(t))+A(0,1,0)*(.024*cos(t)-.004)+x*0 for t in np.linspace(0,PI,11)],[nz(n*sin(t)+A(0,1,0)*cos(t)) for t in np.linspace(0,PI,11)],.0095,.0030,'belt',LB,w='pelvis',vk=6)
    pouch(k,-2.55,.955,float(np.linalg.norm(B2(-2.55,.012)[0]*A(1,0,1))),.95,0x5a3a22,BR)
    # ---- the right thigh: a knife in its sheath, held by two garters; the left one has a garter for the thong of the wraps
    leg_strap(k,'R',.752,.0012,.0070,.0026,LB,a0=.35,buckle=BR);leg_strap(k,'R',.690,.0012,.0070,.0026,LB,a0=.35,buckle=BR);leg_strap(k,'L',.745,.0012,.0070,.0026,LB,a0=.35,buckle=BR);leg_strap(k,'L',.716,.0012,.0046,.0022,LD,a0=-.4)
    c,v=leg_pts(k,'R',.722,np.array([1.35]),.0060);c,v=c[0],v[0];ax=nz(A(.03,-1,.06));x=nz(np.cross(v,ax));Z=np.cross(ax,x);an=np.linspace(0,2*PI,11);k.grid([[c+ax*t+x*cos(g)*w_+Z*(sin(g)*.0055+.002) for g in an] for t,w_ in((-.048,.0160),(-.044,.0172),(0,.0155),(.050,.0125),(.082,.0065),(.090,.0010))],an/(2*PI),np.linspace(0,.6,6),'leather',0x4a2c1a,w='thR',core=c);k.tube([c+ax*(-.046)+x*cos(g)*.0172+Z*(sin(g)*.0068+.002) for g in an],.0022,'steel',BR,w='thR',m=5,closed=True,lod=1)
    k.tube([c+ax*t+Z*.002 for t in(-.048,-.056,-.075,-.100,-.118,-.124)],[.0085,.0098,.0082,.0092,.0098,.0040],'cord',0x2e1c10,w='thR',m=8,vk=14);k.tube([c+ax*(-.050)+x*u+Z*.002 for u in(-.020,-.018,.018,.020)],[.0020,.0042,.0042,.0020],'steel',BR,w='thR',m=6)
    # ---- the shins: linen in bands, thongs crossed over them and tied, the end of a band hangs out; boots with fur at the top; a plate on the left knee
    for n in'LR':
        q=-1 if n=='L' else 1;s0=5+(n=='R');d=wraps(k,n,.098,.592,13,LIN,s0)
        for sg in(-1,1):
            ys=np.linspace(.545,.128,38);as_=sg*(ys-.12)*13.+(.4 if n=='R' else 0);PN=[leg_pts(k,n,y,[a_],d+.0022*(sg>0)+.0085*float(sm(.265,.215,y))) for y,a_ in zip(ys,as_)];k.strap(np.array([x[0][0] for x in PN]),np.array([x[1][0] for x in PN]),.0040,.0022,'belt',LD,vk=9)
        for y,a0 in((.560,.75),(.330,2.2),(.126,.2)):leg_strap(k,n,y,d-.0004,.0056,.0024,LD,a0=a0)
        P_,N_=leg_pts(k,n,.560,[.95],d+.002);p,v=P_[0],N_[0];w_='th'+n;k.rivet(p,v,.0066,LD,lod=1,h=.9)
        for j,(dz,l) in enumerate(((-.006,.085),(.007,.066))):c=k.chain('th'+n,[p+v*.004,p+v*.010+A(0,-l*.5,dz),p+v*.010+A(0,-l,dz*1.6)],v,k=12,w=.005,out=.010);C=[k.ch[c]['J'][0]*(1-t)+k.ch[c]['J'][2]*t+v*.004*sin(t*PI) for t in np.linspace(0,1,7)];k.strap(C,[v]*7,[.0040]*6+[.0016],.0020,'belt',LD,w=k.hang(c,C,.010),vk=9,lod=1)
        P_,N_=leg_pts(k,n,.318,[2.2],d+.003);p,v=P_[0],N_[0];l=.080;c=k.chain('sh'+n,[p,p+v*.006+A(0,-l*.5,0),p+v*.006+A(0,-l,0)],v,k=12,w=.012,out=.012);C=[p*(1-t)+k.ch[c]['J'][2]*t+v*.003*sin(t*5) for t in np.linspace(0,1,8)];k.strap(C,[v]*8,[.0100,.0115,.0120,.0125,.0125,.0130,.0125,.0110],.0016,'linen',_tone(LIN,.08),w=k.hang(c,C,.012),vk=6,lod=1,thin=True)
        boot(k,n,0x5a3822,edge=0x2a1a10,sole=0x33221a,strap=2,metal=BR);furring(k,n,.126,70,60+s0,d=.012,L=(.024,.040))
    knee(k,'L',.512,ST,BR);leg_strap(k,'L',.548,.0125,.0060,.0024,LD,a0=PI-.5,buckle=BR);leg_strap(k,'L',.474,.0125,.0060,.0024,LD,a0=PI-.5,buckle=BR)
    # ---- the sling for the spare spears: a strap over the right shoulder to the left hip and two loops of hide on the back
    SL_=sling(k,[(-.150,.975,.02),(-.094,1.100,.08),(-.020,1.236,.11),(.062,1.355,.11),(.096,1.436,.045),(.094,1.452,-.02),(.076,1.398,-.085),(.030,1.290,-.11),(-.040,1.180,-.10),(-.108,1.075,-.08),(-.152,.972,-.03)],.0100,.0030,LD,vk=5);SP=SL_[0];dr=nz(A(.54,.84,0));c0=J['chest']+A(-.030,-.05,-.185)
    for t in(-.105,.105):
        c=c0+dr*t;x=nz(np.cross(dr,A(0,0,1)));P_=[c+x*cos(g)*.030+A(0,0,1)*sin(g)*.026 for g in np.linspace(0,2*PI,19)];k.strap(P_,[nz(x*cos(g)+A(0,0,1)*sin(g)) for g in np.linspace(0,2*PI,19)],.0085,.0032,'belt',LB,caps=0,w='chest' if t>0 else 'spine',vk=6)
        for sg in(-1,1):# the loop stands on two straps sewn to the sling
            bk=np.flatnonzero(SP[:,2]<-.03);e=SP[bk[np.argmin(np.abs(SP[bk,1]-c[1]-x[1]*sg*.040))]]+A(0,0,-.003);n_=nz(x*sg+A(0,0,-.35));k.strap([e-x*sg*.012+A(0,0,.001),e+A(0,0,-.003),(e+c+x*sg*.028)/2+x*sg*.002,c+x*sg*.0305+A(0,0,.004),c+x*sg*.0300-A(0,0,.012)],[nz(A(0,0,-1)+n_*.2),nz(A(0,0,-1)+x*sg),n_,nz(x*sg),nz(x*sg-A(0,0,.3))],.0105,.0030,'belt',LB,w='chest' if t>0 else 'spine',vk=6)
        P_,D_=lay(k,[(c+dr*.012)*A(1,1,1),c,c-dr*.012],.0120,.0030,LB,'belt',m=5,lod=1,w='chest' if t>0 else 'spine')
def helmet(k,ST=0x9299a2,BR=0xb8924c,LD=0x4a2c1b,crest=1,cheeks=1):
    "on the bowl of the helmet: a brow band with a woven knot and rivets, two bands crossed over it, cheek guards on hinges with a rolled brass edge, thongs to tie them, a holder with a crest of horsehair"
    P,h=k.f.hP,k.f.hr(1.)[0];C=P(0,.044,-.016)
    def sf(az,el,d=0.):D=np.stack([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)],-1).reshape(-1,3);q_=k.snap(C+D*.25,-D,d);R_=np.array([.1005,.1020,.1135])*h;re=1/np.sqrt(((D/R_)**2).sum(1));r_=np.linalg.norm(q_-C,axis=1);bad=(q_[:,0]>1)|(r_>re*1.09);q_[bad]=(C+D*(re+d)[:,None])[bad];return q_,D
    an=np.linspace(0,2*PI,41);B,D=sf(an,an*0+.085,.0004);B[-1]=B[0];k.strap(B,D,.0110,.0030,'knot',BR,caps=0,vk=9,w='head')
    for a in np.arange(18)/18*2*PI+.17:p,v=sf(np.array([a]),np.array([.085]),.003);k.rivet(p[0],v[0],.0042,ST,w='head',h=.7)
    # over the crown from ear to ear, and from the brow to the nape
    t=np.linspace(-1.36,1.36,17);Q,D=sf(np.where(t<0,-PI/2,PI/2),PI/2-np.abs(t),.0004);k.strap(Q,D,.0085,.0026,'strip',mixc(ST,0x606468,.35),vk=6,w='head')
    for x in(-1.1,-.72,-.34,.34,.72,1.1):p,v=sf(np.array([PI/2 if x>0 else -PI/2]),np.array([PI/2-abs(x)]),.0028);k.rivet(p[0],v[0],.0036,BR,w='head')
    t=np.linspace(-1.40,1.50,25);az=np.where(t<0,0.,PI);Q,D=sf(az,PI/2-np.abs(t),.0004);k.strap(Q,D,.0105,.0030,'knot',BR,vk=9,w='head')
    if crest:
        hd=lambda x:sf(np.array([0. if x<0 else PI]),np.array([PI/2-abs(x)]),.003)
        G=[]
        for x in np.linspace(-1.12,1.42,23):(p,),(v,)=hd(x);e=.0135*min(1,(x+1.16)*9,(1.46-x)*9);G.append([p+A(sx,0,0)*.0052+v*z*e for sx,z in((-1,0),(-1,.85),(-.6,1.),(.6,1.),(1,.85),(1,0))])
        k.grid(G,np.linspace(0,1,6),np.linspace(0,5,23),'trim',LD,w='head',core=C)
        R=np.random.RandomState(12)
        for i in range(200):
            x=-1.08+2.46*(i+R.rand())/200;(p,),(v,)=hd(x);back=np.cross(A(1,0,0),v);back=back if x<-9 else -back if back[2]>0 and x<.6 else back;back=nz(A(0,-abs(v[2])*np.sign(x) if x>0 else v[2]*0+max(0,v[2]),-v[1])+A(0,0,-.05))
            u=(x+1.08)/2.46;sg=1 if i%2 else -1;d=nz(v*1.0+back*(.30+.55*u*u)+A(sg*R.uniform(0,.13),0,0)+R.uniform(-.05,.05,3));k.fur.append(dict(p=p+v*.010+A(sg*.0028,0,0),n=nz(A(sg,0,0)+v*.15),d=d,l=(.058+.012*sin(u*PI)+.030*max(0,u-.7)/.3)*R.uniform(.90,1.08),r=R.uniform(.2,1),w='head',k=1))
    if not cheeks:return
    # the cheek guards
    for q in(-1,1):
        fr=lambda v:-(1-.34*math.exp(-((v-.24)/.16)**2)-.30*math.exp(-((v-.70)/.13)**2)-.06*v**4);bk=lambda v:1-.62*v**2.2
        pt=lambda u,v,e=0.:P(*(lambda a_,r_:(q*sin(a_)*r_,.042-.112*v,cos(a_)*r_-.002))(1.10+.43*((fr(v)+(bk(v)-fr(v))*(u+1)/2)),.0885-.0105*v**2+.0020*(1-u*u)+e/h));VV=np.linspace(0,1,25);UU=np.linspace(-1,1,9)
        G=np.array([[pt(u,v) for u in UU] for v in VV]);k.grid(G,np.linspace(0,1,9),np.linspace(0,.9,25),'steel',mixc(ST,0xd8dce2,.55),w='head',core=C,ao=.3)
        E=np.concatenate([[pt(-1,v) for v in VV],[pt(u,1.) for u in UU[1:-1]],[pt(1,v) for v in VV[::-1]]]);k.tube(E,.0021,'steel',BR,w='head',m=5)
        E=np.array([pt(-.62,v,.0006) for v in np.linspace(.10,.86,9)]+[pt(.62,v,.0006) for v in np.linspace(.86,.10,9)]);k.tube(E,.0011,'steel',BR,w='head',m=4,lod=0)
        a,b=pt(-.62,.0,.001),pt(.62,.0,.001);k.tube([a+(b-a)*t for t in(0,.02,.5,.98,1)],[.0012,.0040,.0040,.0040,.0012],'steel',BR,w='head',m=7,lod=1)
        for u in(-.55,0,.55):p=pt(u,.10,.001);k.rivet(p,nz((p-C)*A(1,0,1)),.0030,BR,w='head')
        c=pt(.05,.50,.0012);v=nz((c-C)*A(1,0,1));x=nz(np.cross(A(0,1,0),v))
        k.grid([[c+(x*cos(g)+A(0,1,0)*sin(g))*r_+v*z for g in np.linspace(0,2*PI,13)] for r_,z in((.0125,.0),(.0110,.0026),(.0050,.0040),(.0001,.0052))],np.linspace(0,2,13),[0,.3,.7,1],'knot',BR,w='head',core=c-v*.01,lod=1)
        p=pt(-.2,.965,.0014);v=nz((p-C)*A(1,0,1));k.rivet(p,v,.0036,BR,w='head')
        for j,(dz,l) in enumerate(((-.004,.092),(.006,.074))):ch=k.chain('head',[p+v*.002,p+v*.003+A(0,-l*.5,dz),p+v*.002+A(0,-l,dz*1.7)],v,k=10,w=.004,out=.006);C_=[k.ch[ch]['J'][0]*(1-t)+k.ch[ch]['J'][2]*t+v*.003*sin(t*PI) for t in np.linspace(0,1,7)];k.strap(C_,[v]*7,[.0032]*6+[.0014],.0018,'belt',LD,w=k.hang(ch,C_,.010),vk=9,lod=1)
# ================================ Sigrun: she meets them face to face
def sigrun(k):
    f=k.f;J=f.J;LT,LD,LB=0x6e3c22,0x2c1a10,0x4c2c1a;ST,BR=0x959ba4,0xb8924c
    # ---- the corselet: panels of hard leather with raised seams, the edge bound, laced down the belly, three belts with buckles, hooks for them; straps over the shoulders
    E=[(-.126,1.340,.028),(-.100,1.400,.074),(-.052,1.412,.112),(0,1.396,.100),(.052,1.412,.112),(.100,1.400,.074),(.126,1.340,.028),(.126,1.336,-.03),(.098,1.386,-.088),(0,1.404,-.112),(-.098,1.386,-.088),(-.126,1.336,-.03),(-.126,1.340,.028)];U,D=hem(k,E);k.tube(U,.0052,'trim',LB,w='torso',m=7,closed=True,vk=8);k.strap(U-A(0,.0105,0)+D*.0026,D,.0062,.0022,'strip',LD,w='torso',caps=0,vk=5,lod=1)
    for q in(-1,1):
        lay(k,[(q*.062,1.392,.12),(q*.070,1.330,.13),(q*.062,1.262,.12),(q*.050,1.170,.09),(q*.056,1.080,.09),(q*.066,1.014,.10)],.0055,.0022,LT,'trim',vk=12,m=33,lod=1);lay(k,[(q*.112,1.330,.03),(q*.112,1.250,.02),(q*.098,1.140,.02),(q*.112,1.020,.02)],.0055,.0022,LT,'trim',vk=12,m=29,lod=1)
        lay(k,[(q*.058,1.390,-.10),(q*.062,1.270,-.11),(q*.050,1.140,-.09),(q*.058,1.014,-.10)],.0055,.0022,LT,'trim',vk=12,m=29,lod=1);lay(k,[(q*.018,1.262,.12),(q*.050,1.236,.12),(q*.090,1.250,.09),(q*.112,1.290,.03)],.0060,.0022,LB,'trim',vk=10,m=17,lod=1)
        over(k,q,.088,.076,1.404,LB,BR,hw=.0110)
        # the lacing: a strip with eyes on each side of the opening
        P,N=lay(k,[(q*.021,1.250,.12),(q*.018,1.190,.10),(q*.018,1.110,.09),(q*.022,1.020,.10)],.0085,.0030,LD,'strip',vk=4,m=25)
        for i in range(1,24,3):k.rivet(P[i]+N[i]*.0028,N[i],.0032,BR,w='torso',h=.35)
    for i in range(8):
        y=1.240-.0278*i
        for sg in(-1,1):lay(k,[(-sg*.0185,y+.0120,.1),(0,y,.1),(sg*.0185,y-.0120,.1)],.0016,.0040 if sg>0 else .0054,0xb89c70,'cord',vk=12,m=7,lod=1)
    for i,(y,a0) in enumerate(((1.196,.42),(1.128,-.46),(1.060,.42))):
        an=a0+np.linspace(0,2*PI,37);P,N=k.round(y,an,.0062,start=.20);r_=np.linalg.norm((P-A(0,0,0))*A(1,0,1),axis=1);bad=P[:,0]>1;r_[bad]=np.median(r_[~bad]);r_=.4*r_+.3*(np.roll(r_,1)+np.roll(r_,-1));r_[-1]=r_[0];c=A(0,0,0);P=np.stack([np.sin(an)*r_,P[:,1],np.cos(an)*r_],1);k.strap(P,N,.0092,.0032,'belt',LD,w='torso',caps=0,vk=6);k.buckle(P[1]+N[1]*.0032,P[2]-P[0],N[1],.0125,.0105,r=.0022,tint=BR,w='torso');k.strap(P[1:7]+N[1:7]*.0036,N[1:7],[.0092,.0092,.0092,.0092,.0080,.003],.0026,'belt',LB,w='torso',vk=6,lod=1)
    for q in(-1,1):
        for x,y in((.086,1.345),(.092,1.300),(.040,1.300),(.078,1.160),(.080,1.095)):P,N=lay(k,[(q*x,y+.001,.09),(q*x,y,.09),(q*x,y-.001,.09)],.0001,.0001,LD,m=3,lod=0);k.rivet(P[1]-N[1]*.0010,N[1],.0044,ST,w='torso')
    # ---- the neck: a torque of twisted silver, open in front, its ends are knobs
    an=np.linspace(.32,2*PI-.32,33);t_=np.stack([np.sin(an)*.062,0*an+1.52,-.022+np.cos(an)*.054],1);V_=k.snap(t_,np.tile([[0,-1.,0]],(33,1)),.0042);V_[1:-1]=(V_[:-2]+2*V_[1:-1]+V_[2:])/4;k.tube(V_,[.0036+.0008*(i%2) for i in range(33)],'cord',ST,w='torso',m=6,vk=16)
    for p in(V_[0],V_[-1]):k.rivet(p-A(0,0,.002),A(0,0,1),.0062,BR,w='torso',h=.9,m=8)
    # ---- plates over both shoulders: a cap and three lames, each over the next, on a pad of leather with a fringe of fur; straps under the arm
    for n in'LR':
        a,Dd,o,fw,_=arm_ax(k,n,'ua')
        lame(k,n,[(-.060,.010),(-.057,.030),(-.044,.052),(-.020,.0665),(.006,.0725),(.020,.0750),(.026,.0790)],ST,BR,ang=1.62,m=17,rv=(-1.3,-.65,0,.65,1.3))
        lame(k,n,[(.010,.0690),(.034,.0725),(.047,.0740),(.053,.0780)],ST,BR,ang=1.52,m=15,rv=(-1.25,0,1.25));lame(k,n,[(.038,.0670),(.061,.0705),(.074,.0720),(.080,.0760)],ST,BR,ang=1.42,m=15,rv=(-1.2,0,1.2));lame(k,n,[(.064,.0640),(.086,.0675),(.098,.0690),(.104,.0730)],ST,BR,ang=1.30,m=13,rv=(-1.1,0,1.1))
        # a ridge over the cap, a boss with a knot
        for x0 in(-.42,0,.42):k.tube([a+Dd*s_+(o*cos(x0)+fw*sin(x0)*1.05)*(r_+.0012) for s_,r_ in((-.055,.034),(-.044,.052),(-.020,.0665),(.006,.0725),(.018,.0745))],[.0010,.0022,.0026,.0024,.0010],'steel',BR,w='ua'+n,m=5,lod=1)
        G=[[a+Dd*(-.004+cos(g)*r_)+(o*cos(sin(g)*r_/.070)+fw*sin(sin(g)*r_/.070))*(z_) for g in np.linspace(0,2*PI,15)] for r_,z_ in((.0175,.0715),(.0160,.0755),(.0080,.0775),(.0002,.0785))];k.grid(G,np.linspace(0,2,15),[0,.3,.7,1],'knot',BR,w='ua'+n,core=a)
        pelt(k,n,.084,.108,110,31+(n=='R'),r=.0540,L=(.030,.050),tone=(.0,1.),ang=1.7);arm_strap(k,n,'ua',.128,.0010,.0085,.0026,'belt',LD,a0=.9,buckle=BR)
        k.strap([a+Dd*.040+(o*cos(x)+fw*sin(x))*.0495 for x in np.linspace(1.5,2*PI-1.5,13)],[o*cos(x)+fw*sin(x) for x in np.linspace(1.5,2*PI-1.5,13)],.0075,.0026,'belt',LD,w='ua'+n,vk=6)
    # ---- the arms: linen under a bracer of leather, on it a plate of steel with ribs; everything has its own place, nothing looks through
    for n in'LR':
        an=np.linspace(0,2*PI,19)
        for t0,t1 in((.018,.040),(.198,.230)):g=np.array([arm_pts(k,n,'fa',t,an,e+.0009*np.sin(an*4+t*90))[0] for t,e in zip(np.linspace(t0,t1,5),(.0014,.0038,.0046,.0044,.0016))]);g[:,-1]=g[:,0];k.grid(g,np.linspace(0,1.6,19),np.linspace(0,.5,5),'linen',0x8a7a60,w='fa'+n,core=g.mean((0,1)))
        bracer(k,n,LT,t0=.034,t1=.202,edge=LD,panel=None,metal=BR,studs=ST);a,Dd,o,fw,_=arm_ax(k,n,'fa');G=[]
        for i,t in enumerate(np.linspace(.050,.188,10)):
            u=i/9;w_=.98*(.55+.45*sin(PI*min(1,u*1.2+.15)))*(1-.35*u);xs=np.linspace(-1,1,9)*w_;P,N=arm_pts(k,n,'fa',np.full(9,t),xs,.0105);r_=((P-a-Dd*t)*N).sum(1);r_=np.full(9,r_.mean())*.7+r_*.3+.0042*np.exp(-(np.linspace(-1,1,9)/.2)**2)+.0010*(i%3==0);G.append(a+Dd*t+N*r_[:,None])
        G=np.array(G);k.grid(G,np.linspace(0,1,9),np.linspace(0,.9,10),'steel',ST,w='fa'+n,core=a+Dd*.12);k.tube(np.concatenate([G[0],G[1:,-1],G[-1][::-1][1:],G[1:-1,0][::-1],G[:1,0]]),.0022,'steel',BR,w='fa'+n,m=5,closed=True)
        for i,j in((1,1),(1,7),(8,1),(8,7),(5,1),(5,7)):p=G[i,j];k.rivet(p,nz(p-a-Dd*((p-a)@Dd)),.0032,BR,w='fa'+n)
    # ---- the hips: plates of leather that hang by two straps each and swing, a fringe of leather below them, a tail of fur behind
    B=belt(k,.990,.0195,.0050,LB,d=.0125,tile='strip',vk=2.6,lean=.42);p,n=B(0,.001);k.tube([p+A(sin(a)*.0245,cos(a)*.0245,.002) for a in np.linspace(0,2*PI,19)],.0045,'cord',BR,w='pelvis',m=6,closed=True,vk=10);k.tube([p+A(-.031,0,.003),p+A(-.012,0,.0065),p+A(.030,.002,.0075),p+A(.036,.002,.0050)],[.0032,.0034,.0028,.0012],'steel',BR,w='pelvis',m=6);k.rivet(p+A(0,0,.0055),A(0,0,1),.0095,0x7a2418,w='pelvis',m=9,h=.6)
    for i in range(18):
        a=(i+.5)/18*2*PI
        if abs(math.atan2(sin(a),cos(a)))>.30:
            for y in(-.0095,.0095):p,n=B(a+(.04 if y>0 else -.04),.0002);k.rivet(p+nz(A(-sin(a)*.42,1,-cos(a)*.42))*y,n,.0034,ST,w='pelvis')
    B2=belt(k,.960,.0085,.0034,LD,d=.0245,tilt=.014,vk=5,smooth=.2);p,n=B2(-.50,.0015);k.buckle(p,A(cos(.5),0,sin(.5)),n,.0125,.0100,r=.0021,tint=BR,w='pelvis')
    for q in(-1,1):
        for i,(a,l,h_,co) in enumerate(((.62,.150,.034,LT),(1.16,.176,.040,LB),(1.72,.186,.042,LT),(2.28,.170,.038,LB))):
            a_=q*a;at,n_=fall(k,a_,.962,l,.0135,flare=.018);c=k.chain('pelvis',[at(0),at(.5),at(1)],n_,k=30,w=.04,out=.012);T_=[0,.04,.2,.45,.7,.86,.95,1.];hw=[h_*.86,h_*.92,h_*.98,h_*1.05,h_*1.08,h_*.95,h_*.60,h_*.16];C=np.array([at(t) for t in T_]);k.strap(C,np.repeat(n_[None],8,0),hw,.0044,'sheet',_tone(co,.06),v=np.array(T_)*.94+.03,w=k.hang(c,C),ao=.6);x=nz(np.cross(A(0,1,0),n_))
            for u,t in((-.62,.16),(.62,.16),(0,.52),(-.55,.72),(.55,.72)):p=at(t)+x*u*h_+n_*.0046;k.rivet(p,n_,.0050,ST,w=tuple(np.repeat(z,13,0) for z in k.hang(c,[p])))
            for u in(-.55,.55):
                rr=float(np.linalg.norm(at(0)*A(1,0,1)));p,n=B2(a_+u*h_/rr,0.);e=at(0)+x*u*h_;V=[(p-n*.0070+A(0,.004,0),n),(p-n*.0045+A(0,.0125,0),nz(n+A(0,1.2,0))),(p+n*.0016+A(0,.0118,0),nz(n+A(0,.8,0))),(p+n*.0030+A(0,.002,0),n),(p+n*.0018-A(0,.0115,0),n),(e*A(1,0,1)+n_*.0062+A(0,min(p[1]-.022,e[1]-.016),0),n_)];k.strap([v[0] for v in V],[v[1] for v in V],.0072,.0022,'belt',LD,w='pelvis',vk=7,lod=1)
    for i,a in enumerate((-.42,0,.42)):tail(k,PI+a,.958,(.150,.205,.150)[i],.030,60,80+i,tone=(.0,1.),L=(.036,.064),tint=0x3a2014)
    for i,a in enumerate((-.24,0,.24)):
        at,n_=fall(k,a,.958,.120+.022*(i==1),.0085);c=k.chain('pelvis',[at(0),at(.5),at(1)],n_,k=28,w=.02,out=.010);strip(k,c,at,n_,.0165,.13,.0036,LB if i==1 else LD,rows=9,tip=.2,rv=(.30,.60,.84),rvt=BR,ao=.5)
    p,n=B2(-.72,.002);c=k.chain('pelvis',[p,p-A(0,.05,0)+n*.004,p-A(0,.100,0)+n*.008],n,k=22,w=.010,out=.030);C=[p+(A(0,-t,0)+n*(.004*t/.05+.0035)) for t in np.linspace(-.004,.106,8)];k.strap(C,[n]*8,[.0085]*6+[.0075,.003],.0026,'belt',LD,w=k.hang(c,C),vk=5)
    pouch(k,-2.05,.946,float(np.linalg.norm(B2(-2.05,.014)[0]*A(1,0,1))),1.12,0x5e3822,BR);pouch(k,2.42,.950,float(np.linalg.norm(B2(2.42,.012)[0]*A(1,0,1))),.80,0x44281a,BR)
    # ---- a knife on the right hip in a sheath with a throat and a tip, it swings on its loop
    a=1.45;p,n=B2(a,.016);ax=nz(A(.06,-1.,-.16));x=nz(np.cross(n,ax));zz=np.cross(ax,x);o=p+A(0,-.012,0)+n*.006;Ls=.20;c=k.chain('pelvis',[o,o+ax*Ls],n,k=30,w=.02,rigid=1,out=.030);b=k.first(c);W=lambda m:(np.full((m,1),b),np.ones((m,1)));an=np.linspace(0,2*PI,13);sec=lambda t:(.0175-.0085*t**2,.0080-.0030*t);k.grid([[o+ax*(Ls*t)+x*cos(g)*sec(t)[0]+zz*sin(g)*sec(t)[1] for g in an] for t in np.linspace(0,.94,8)],an/(2*PI),np.linspace(0,.9,8),'leather',0x3a2014,w=W(8*13),core=o+ax*Ls/2)
    for t0,t1 in((-.02,.14),(.80,.95)):k.grid([[o+ax*(Ls*t)+x*cos(g)*(sec(max(0,t))[0]+.0018)+zz*sin(g)*(sec(max(0,t))[1]+.0018) for g in an] for t in(t0,t1)],np.linspace(0,2,13),[0,1],'knot',BR,w=W(26),core=o+ax*Ls*(t0+t1)/2)
    k.rivet(o+ax*Ls*.955,ax,.0080,BR,w=W(13),m=6,h=1.2);k.tube([o+ax*t for t in(-.004,-.012,-.040,-.070,-.090,-.098,-.104)],[.0095,.0098,.0082,.0088,.0098,.0105,.0050],'cord',0x4a2c1a,w=W(7),m=8,vk=14);k.tube([o-ax*.006+x*u for u in(-.024,-.021,.021,.024)],[.0022,.0046,.0046,.0022],'steel',BR,w=W(4),m=6)
    s_=B2(a,-.001)[0];C=[s_+A(0,.012,0),s_+n*.012+A(0,.004,0),o+ax*.022+n*.011,o+ax*.040+n*.010];k.strap(C,[n]*4,.0085,.0024,'belt',LD,w=(np.c_[np.zeros(4,int),np.full(4,b)],np.c_[[1,.7,.1,0],[0,.3,.9,1]]),vk=6)
    # ---- the thighs: garters that hold the boots up by a strap each; the boots: soft leather up over the knee, five straps with buckles, a plate on the knee and one down the shin
    for n in'LR':
        q=-1 if n=='L' else 1;bt=0x5a331f;leg_strap(k,n,.748,.0012,.0082,.0028,LB,a0=.35,buckle=BR);leg_strap(k,n,.706,.0012,.0052,.0024,LD,a0=-.5);dd=highboot(k,n,.098,.642,bt,41+(n=='R'))
        for a in(-.75,.75,2.4):
            P,N=leg_pts(k,n,np.linspace(.750,.612,8),np.full(8,a),[.0036,.0030,.0022,.0022,.0040,.0120,.0165,.0165]);k.strap(P,N,.0058,.0022,'belt',LD,vk=8,lod=1);k.rivet(P[-1]+N[-1]*.0024,N[-1],.0040,BR);k.buckle(P[2]+N[2]*.0022,P[3]-P[1],N[2],.0082,.0070,r=.0016,tint=BR)
        for i,y in enumerate((.146,.216,.288,.386,.440,.590)):leg_strap(k,n,y,.0125 if y<.2 else .0112,.0088,.0032,LD,a0=PI/2+.25*(-1)**i,buckle=BR)
        # the lacing outside, between the straps
        for i in range(9):
            y=.150+.0265*i
            for sg in(-1,1):P,N=leg_pts(k,n,np.array([y-.010*sg,y,y+.010*sg]),np.array([-2.45,-2.25,-2.05]),.0135+.0012*(sg>0));k.tube(P,.0014,'cord',0xb0946a,m=4,vk=20,lod=1)
        for a in(-2.52,-1.98):yy=np.linspace(.140,.372,12);P,N=leg_pts(k,n,yy,np.full(12,a),.0112);k.strap(P,N,.0062,.0024,'strip',LB,vk=6,lod=1)
        knee(k,n,.514,ST,BR,1.06);greave(k,n,.232,.424,ST,BR);boot(k,n,bt,edge=LD,sole=0x24180f,strap=1,metal=BR);furring(k,n,.636,60,90+(n=='R'),d=.0145,L=(.018,.032),up=0,tone=(.0,.9)) if 0 else None
    # ---- the sling of the shield on her back: a strap over the right shoulder to the left hip, a ring in the middle
    P,N=sling(k,[(-.150,.985,.02),(-.090,1.110,.09),(-.024,1.236,.11),(.060,1.360,.11),(.094,1.440,.045),(.092,1.455,-.02),(.076,1.400,-.085),(.030,1.290,-.11),(-.040,1.180,-.10),(-.105,1.085,-.08),(-.152,.980,-.03)],.0110,.0034,LD,vk=5);i=int(np.argmin(np.linalg.norm(P-A(.0,1.24,-.12),axis=1)));c=P[i]+N[i]*.006;x=A(1,0,0);k.tube([c+x*cos(g)*.022+A(0,1,0)*sin(g)*.022 for g in np.linspace(0,2*PI,17)],.0034,'steel',ST,w='chest',m=6,closed=True)
    # ---- small plaits of thong with rings at the temples
    P_=J['head']+A(0,.075,.01)
    for q in(-1,1):
        p=P_+A(q*.074,.012,.030);v=nz(A(q,0,.35));l=.150;c=k.chain('head',[p,p+A(q*.006,-l*.33,.002),p+A(q*.009,-l*.66,.006),p+A(q*.010,-l,.010)],v,k=16,w=.005,out=.010);at=lambda t:np.array([np.interp(t*3,[0,1,2,3],k.ch[c]['J'][:,j]) for j in range(3)]);T=np.linspace(0,1,22);C=np.array([at(t) for t in T]);k.tube(C,[.0026+.0007*sin(t*52) for t in T],'cord',0x6a3418,w=k.hang(c,C,.012),m=5,vk=22,lod=1)
        for t,r_,co in((.55,.0056,ST),(.62,.0056,BR),(.92,.0054,ST)):p_=at(t);C=np.array([p_+A(0,z,0) for z in(.0045,.003,-.003,-.0045)]);k.tube(C,[r_*.7,r_,r_,r_*.7],'steel',co,w=[np.repeat(z_,4,0) for z_ in k.hang(c,[p_],.012)],m=8,lod=1)
WEAR=dict(m_shield=hild,m_spear=randi,m_axe=sigrun)
def make(n):
    from models import ALL
    f=ALL[n]();k=Kit(f);f.on();WEAR[n](k)
    for P,t in getattr(k,'far',[]):k.add(P,[(.5,.1),(.0,.5),(.5,.96),(1,.5)],[[0,1,2],[0,2,3]],'scale',t,w='torso',lod=-2,ao=.5)
    f.on();return k.pack(n,dict(col=body_shape(k)))
if __name__=='__main__':
    import time
    for n in(sys.argv[1:] or list(WEAR)):t=time.time();json.dump(make(n),open('raw/'+n+'_gear.json','w'),separators=(',',':'));print('%.0fs'%(time.time()-t))
