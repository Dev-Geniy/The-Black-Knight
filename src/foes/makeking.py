# the king: surface, fewer triangles, unwrapping, baking.  python3 makeking.py [hd]
# hd is the body for looking at closely: it is loaded apart from the game. The left side is baked once and serves the right side as a mirror.
import sys,time;from king import *;from make import bounds,F,fl;from skimage import measure;import fast_simplification as fs,xatlas;from PIL import Image
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;from scipy.ndimage import distance_transform_edt as edt
HD='hd' in sys.argv;S,TOTAL,HK,OUT=(4096,118000,.5,'hraw') if HD else (3072,34000,.8,'kraw');t0=time.time();E=allprims();lib.env(F(E),0);M=[]
# how much of the picture a piece deserves
IMP=dict(helm=2.0,crown=1.8,breast=1.5,belt=1.6,gorget=1.4,clasp=1.7,pa1L=1.3,pa2L=1.15,rosette=1.3,rod=1.2,yoke=1.1,handL=1.35,fgAL=1.2,fgBL=1.2,thumbL=1.2,vamL=1.1,blade=1.1,guard=1.35,under=.75,arms=.85,legs=.45,mantle=.4,rime=.3,culet=.8,sabL=.8,toeL=.8,greaveL=.85,cuisL=.85,back=.9,rereL=.8)
side=lambda n:n[-1]=='R' and n[:-1]+'L' in P;mirror=lambda n:n[-1]=='L' and n[:-1]+'R' in P
for n,(f,k,h) in P.items():
    if side(n):continue
    h=h*(HK if n not in('mantle','rime') else 1);f.on();lo,hi=bounds(f);d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    if (np.cross(v[t[:,1]],v[t[:,2]])*v[t[:,0]]).sum()<0:t=t[:,::-1].copy()
    e=np.concatenate([t[:,:2],t[:,1:]]);kk,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=kk);t=t[c[lb[t[:,0]]]>(160 if HD else 60)];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32)
    a=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1).sum()/2;M.append([n,f,k,v,t,a])
print('surfaces %.0f'%(time.time()-t0),flush=True)
W=sum(m[2]*m[5]**.72 for m in M);at=xatlas.Atlas();G=[]
for n,f,k,v,t,a in M:
    f.on();tg=max(160,int(TOTAL*k*a**.72/W));v,t=fs.simplify(v,t,target_count=min(tg,len(t)-2),agg=4 if HD else 5) if len(t)>tg else (v,t);v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32);ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-10]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=~((gn*nr).sum(1)>.35);nr[bad]=gn[bad];nr[~np.isfinite(nr).all(1)|(np.abs(nr).sum(1)<1e-6)]=(0,1,0)
    t=np.ascontiguousarray(t,np.int32);at.add_mesh(v*np.float32(IMP.get(n,1)),t.astype(np.uint32),nr);G.append((n,f,v,t,nr))
co=xatlas.ChartOptions();co.max_cost=3.0;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=4 if HD else 3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);print('atlases',at.atlas_count,'charts',at.chart_count,at.width,at.height,'%.0f'%(time.time()-t0),flush=True)
alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);out=[];lib.env(F(E),len(E));RL={BI[n]:BI[n[:-1]+'R'] for n in BN if n[-1]=='L' and n[:-1]+'R' in BI};MB=np.array([RL.get(i,i) for i in range(len(BN))])
for i,(n,f,v,t,nr) in enumerate(G):
    m,t2,uv=at[i];v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32);f.on();lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=ly.copy();lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);out.append((v2,n2,uv,t2,o,wq))
    if mirror(n):q=np.array([-1,1,1],np.float32);out.append((v2*q,n2*q,uv,t2[:,::-1].copy(),MB[np.minimum(o,len(BN)-1)],wq))
    print(n,len(t2),'%.0f'%(time.time()-t0),flush=True)
ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);mean=alb[mk==2].mean(0).astype(np.uint8);print('cover',(mk>0).mean());alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>8;alb[fa]=mean;nor[fa]=128;orm[fa]=(110,230,110)
o=0;T=[]
for q in out:T.append(q[3]+o);o+=len(q[0])
v,n,uv,b,w=[np.concatenate([q[j] for q in out]) for j in(0,1,2,4,5)];l1=np.abs(n).sum(1,keepdims=True);q=n/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
np.savez(OUT+'.npz',v=v,uv=uv,ox=ox,b=b,w=w,t=np.concatenate(T),rime=len(T[-1])+len(T[-2]),J=np.array([J[x] for x in BN]),names=np.array(BN))
c=OUT[0];Image.fromarray(alb).save(c+'_a.png');Image.fromarray(np.concatenate([nor[...,0],nor[...,1]],1)).save(c+'_n.png');Image.fromarray(np.concatenate([orm[...,0],orm[...,1],orm[...,2]],1)).save(c+'_r.png');print('DONE',len(v),sum(map(len,T)),'%.0f'%(time.time()-t0))
