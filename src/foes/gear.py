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
            for l in range(0,lod+1):
                st=(1,2,3)[l];ri=np.unique(np.round(np.linspace(0,n-1,max(min(n,3 if n>4 else 2),int(math.ceil((n-1)/st))+1))).astype(int));ci=np.asarray(cols) if cols is not None and l else np.unique(np.round(np.linspace(0,m-1,max(min(m,5 if m>5 else m),int(math.ceil((m-1)/st))+1))).astype(int));ix=(ri[:,None]*m+ci[None]).reshape(-1);sb=lambda x:None if x is None else x.reshape(n*m,-1)[ix]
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
    def buckle(s,c,t,n,hw,hl,r=.0020,tint=0xc09a50,w='body',prong=1,**o):
        "a frame that a strap runs through, and its tongue"
        t,x,n=frame(t,n);c=np.asarray(c,float);k=.35;q=[(a,b) for a,b in((-1,-1+k),(-1,1-k),(-1+k,1),(1-k,1),(1,1-k),(1,-1+k),(1-k,-1),(-1+k,-1),(-1,-1+k))];s.tube([c+x*a*hw+t*b*hl+n*r*.6 for a,b in q],r,'steel',tint,w,m=5,closed=True,at=c,**o)
        if prong:s.tube([c-t*hl+n*r*1.6,c+n*r*2.0,c+t*hl*1.05+n*r*1.4],[r*.8,r*.75,r*.5],'steel',tint,w,m=4,at=c,**o)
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
            n=len(q['P']);p=q['P']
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
    fb_=k.f;k.f.on();G=np.array(G);top=al[:]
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
def belt(k,y,hw,th,tint,d=.0035,tilt=0.,m=40,tile='belt',rv=None,rn=0,c=0.,smooth=.5,ybase=None,w='pelvis',lod=2,**o):
    an=c+np.linspace(0,2*PI,m+1);P,N=k.round(y,an,d,start=.23,tilt=tilt);r=np.linalg.norm(P*A(1,0,1),axis=1);r[r>.4]=np.median(r);r=np.maximum(r,smooth*r+(1-smooth)*(np.roll(r,2)+np.roll(r,-2))/2);P=np.stack([np.sin(an)*r,P[:,1],np.cos(an)*r],1);k.strap(P,N,hw,th,tile,tint,caps=0,w=w,lod=lod,**o)
    if rv is not None:
        for i in range(rn):
            a=(i+.5)/rn*2*PI
            if abs(math.atan2(sin(a),cos(a)))>.30:x=np.interp(a,an-c,r);k.rivet(A(sin(a+c)*(x+th*1.02),y+tilt*sin(a+c),cos(a+c)*(x+th*1.02)),A(sin(a+c),0,cos(a+c)),.0050,rv,w=w,lod=1)
    return lambda a,e=0.:(A(sin(a)*(np.interp((a-c)%(2*PI),an-c,r)+th+e),y+tilt*sin(a),cos(a)*(np.interp((a-c)%(2*PI),an-c,r)+th+e)),A(sin(a),0,cos(a)))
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
        n=A(sin(a),0,cos(a));up=nz(p-b);x=nz(np.cross(up,n));t=mixc(0x8a7446,0xb09a68,.3+.4*((z*7)%10)/10);w=hw_*1.7;k.far=getattr(k,'far',[]);k.far.append((np.array([p+n*.001+up*.004,p+n*.0035-x*w-up*.012,p+n*.005-up*.030,p+n*.0035+x*w-up*.012]),t))
    Q=QE;an=np.arctan2(Q[:,0],Q[:,2]);D=np.stack([np.sin(an),0*an,np.cos(an)],1);P=k.snap(A(0,0,-.006)+Q*A(0,1,0)+D*.18,-D,.0022);r=np.linalg.norm((P-A(0,0,-.006))*A(1,0,1),axis=1);rq=np.linalg.norm((Q-A(0,0,-.006))*A(1,0,1),axis=1);bad=(P[:,0]>1)|(np.abs(P[:,0])>.128)|(r>rq*1.22);r[bad]=np.interp(np.arange(53)[bad],np.arange(53)[~bad],r[~bad]);r=np.convolve(np.r_[r[-4:-1],r,r[1:4]],[.1,.2,.4,.2,.1],'same')[3:-3];P=A(0,0,-.006)+Q*A(0,1,0)+D*r[:,None];P[-1]=P[0]
    k.tube(P,.0052,'trim',LB,w='torso',m=7,closed=True,vk=8);
    P1=P-A(0,.0105,0)+D*.0006;k.strap(P1,D,.0062,.0022,'strip',LD,w='torso',caps=0,vk=5,lod=1)
    for q in(-1,1):
        ph_=np.linspace(-.18,PI+.05,17);C=np.array([A(q*(.0905-.012*x/PI),1.372,-.012) for x in ph_]);D=np.stack([0*ph_,np.sin(ph_),np.cos(ph_)],1);P=k.snap(C+D*np.array([.18,.13,.11])[np.clip((np.sin(ph_)*3).astype(int),0,2)][:,None],-D,.0012);ok=P[:,0]<1;P,D=P[ok],D[ok];k.strap(P,D,.0095,.0030,'belt',LB,vk=6);i=3;k.buckle(P[i]+D[i]*.003,P[i+1]-P[i-1],D[i],.0125,.0098,r=.0020,tint=BR);k.strap(P[i+1:i+6]+D[i+1:i+6]*.0034,D[i+1:i+6],[.0095,.0095,.0095,.008,.003],.0024,'belt',_tone(LB,.1),vk=6,lod=1)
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
def helmet(k,ST=0x9299a2,BR=0xb8924c,LD=0x4a2c1b,crest=1):
    "on the bowl of the helmet: a brow band with a woven knot and rivets, two bands crossed over it, cheek guards on hinges with a rolled brass edge, thongs to tie them, a holder with a crest of horsehair"
    P,h=k.f.hP,k.f.hr(1.)[0];C=P(0,.044,-.016)
    def sf(az,el,d=0.):D=np.stack([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)],-1).reshape(-1,3);return k.snap(C+D*.25,-D,d),D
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
WEAR=dict(m_shield=hild)
def make(n):
    from models import ALL
    f=ALL[n]();k=Kit(f);f.on();WEAR[n](k)
    for P,t in getattr(k,'far',[]):k.add(P,[(.5,.1),(.0,.5),(.5,.96),(1,.5)],[[0,1,2],[0,2,3]],'scale',t,w='torso',lod=-2,ao=.5)
    f.on();return k.pack(n,dict(col=body_shape(k)))
if __name__=='__main__':
    import time
    for n in(sys.argv[1:] or list(WEAR)):t=time.time();json.dump(make(n),open('raw/'+n+'_gear.json','w'),separators=(',',':'));print('%.0fs'%(time.time()-t))
