# sculpture → game model: surface, fewer triangles, unwrapping, baking, packing
import sys,json,base64,subprocess,time,io
from dragon import *;from skimage import measure;from PIL import Image;import fast_simplification as fs,xatlas
TRI=dict(rootk=25000,siren=24000,sandk=23000,raven=21000,queen=19000,troll=19000,walk=7600,run=7200,armor=8600,brute=8400,bomber=8200,gold=7600,shaman=9000,flyer=8600,spit=7400,ram=9400,skel=10500,shield=9800,ghost=7600,blob=5600,hound=8200,boss=12500,chief=10500,stump=7600)
F=lambda a:a.ctypes.data_as(ctypes.c_void_p);fl=ctypes.c_float
def bounds(f):
    lo=np.full(3,9.);hi=-lo
    for q in f._p:
        if q['op'] or q['type']==8:continue
        M=q['M'].reshape(3,4);R=M[:,:3];t=M[:,3];p=q['p'];ty=q['type'];c=np.zeros(3)
        if ty==0:c[1]=p[0]/2;e=A(max(p[1],p[2])*p[3],p[0]/2+max(p[1],p[2]),max(p[1],p[2])*p[4])
        elif ty in(1,7):e=A(*p[:3])+.012
        elif ty==2:e=A(p[0]*(1+abs(p[4]*p[1])),p[1],p[2]+abs(p[5])*p[0]**2)
        elif ty==3:e=A((p[0]+p[1])*p[2],p[1]*p[3]*1.1,p[0]+p[1])
        else:r=max(p[1],p[2])+p[3];e=A(r,p[0]+p[3],r*max(1,p[4]))
        w=R.T@(c-t);h=np.abs(R.T)@e;lo=np.minimum(lo,w-h);hi=np.maximum(hi,w+h)
    return lo-.03,hi+.03
def make(n):
    fn,h_,tri,S=KIND[n]
    t0=time.time();f=fn();f.on();lo,hi=bounds(f);h=h_;d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h))
    v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
    if (a*(v[t].mean(1)-v.mean(0))).sum()<0:t=t[:,::-1].copy()
    # crumbs smaller than a fingernail go away
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    e=np.concatenate([t[:,:2],t[:,1:]]);k,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=k);t=t[c[lb[t[:,0]]]>90];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32);full=len(t)
    v,t=fs.simplify(v,t,target_count=tri,agg=5);v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32)
    ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-9]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr))
    # where the clay is thin its gradient can point inside: trust the triangles then
    gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=(gn*nr).sum(1)<.35;nr[bad]=gn[bad]
    at=xatlas.Atlas();at.add_mesh(v,t.astype(np.uint32),nr);co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);m,t2,uv=at[0]
    if at.atlas_count>1:raise Exception('atlas')
    v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32)
    alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    # colour runs out past the edges of the pieces, so that seams do not show from afar
    from scipy.ndimage import distance_transform_edt as edt
    ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);cov=(mk>0).mean()
    mean=alb[mk==2].mean(0).astype(np.uint8);alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>6;alb[fa]=mean;nor[fa]=128;orm[fa]=(200,0,0)
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=np.zeros(len(v2),np.int32);lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));
    # along the trunk the weight flows from bone to bone, so that the neck and the tail bend like a rod and not like a chain
    cen=[(T0+(T1-T0)*(i+.5)/NT,'T%d'%i) for i in range(NT)][::-1]+[(-.45,'PE'),(.0,'SP'),(.42,'CH')]+[(Z0+(Z1-Z0)*(i+.5)/NN,'N%d'%i) for i in range(NN)]+[(1.87,'HD')]
    zc=np.array([q[0] for q in cen]);ic=np.array([BI[q[1]] for q in cen]);z=v2[:,2];k=np.clip(np.searchsorted(zc,z)-1,0,len(zc)-2);t=np.clip((z-zc[k])/(zc[k+1]-zc[k]),0,1);t=t*t*(3-2*t);m=bw[:,62].copy();bw[:,62]=0;I_=np.arange(len(v2));bw[I_,ic[k]]+=m*(1-t);bw[I_,ic[k+1]]+=m*t
    if n=='dragonw':
        # an elbow and a wrist of a wing bend softly too
        for a_,b_,r_ in(('W0','W1',.09),('W1','W2',.07)):
            p=v2-JOINTS[b_];d=JOINTS[b_]-JOINTS[a_];d/=np.linalg.norm(d);q=p@d;w_=np.clip(q/r_*.5+.5,0,1);w_=w_*w_*(3-2*w_);near=(np.linalg.norm(p,axis=1)<.16);tot=bw[:,BI[a_]]+bw[:,BI[b_]];bw[near,BI[a_]]=(tot*(1-w_))[near];bw[near,BI[b_]]=(tot*w_)[near]
    o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1)
    J=np.array([JOINTS[q] for q in NAMES]);D=np.zeros((0,3))
    n2[~np.isfinite(n2).all(1)]=0;z=np.abs(n2).sum(1)<1e-6;n2[z]=(0,1,0);n2/=np.linalg.norm(n2,axis=1,keepdims=True);l1=np.abs(n2).sum(1,keepdims=True);q=n2/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
    os.makedirs('raw',exist_ok=True);np.savez('raw/'+n+'.npz',v=v2,uv=uv,t=t2,ox=ox,b=o,w=wq,J=J,D=D,par=np.zeros(0,int))
    Image.fromarray(alb).save('raw/'+n+'_a.png');Image.fromarray(np.concatenate([nor[...,0],nor[...,1]],1)).save('raw/'+n+'_n.png');Image.fromarray(np.concatenate([orm[...,0],orm[...,1],orm[...,2]],1)).save('raw/'+n+'_r.png')
    print(n,'full',full,'tri',len(t2),'vert',len(v2),'charts',at.chart_count,'cover %.2f'%cov,'bad',int(bad.sum()),'%.0fs'%(time.time()-t0),flush=True)
if __name__=='__main__':
  for n in(sys.argv[1:] or KIND):make(n)
