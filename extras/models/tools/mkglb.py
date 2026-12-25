# sculpture → surface → fewer triangles → unwrapping → baking → GLB with a skeleton and clips
import sys,json,io,time,struct;from hatch import *;FIG.update(FIG2)
from skimage import measure;from PIL import Image;import fast_simplification as fs,xatlas
from scipy.ndimage import distance_transform_edt as edt;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
F=lambda a:a.ctypes.data_as(ctypes.c_void_p);fl=ctypes.c_float
# name: voxel, triangles, texture, scale to metres, how much finer the head is, from what height
SET=dict(refugee_man=(.0062,8000,1024,1.03,2.1,1.55),refugee_woman=(.0062,8000,1024,.97,2.1,1.55),refugee_child=(.0062,7000,1024,.74,1.9,1.53),refugee_old_man=(.0062,8000,1024,.98,2.1,1.55),giant=(.0066,16000,2048,3.1,1.7,1.62),dragon_egg=(.0034,3500,1024,1.,1,9),dragon_hatchling=(.0032,10000,1024,1.,1,9))
def bounds(f):
    lo=np.full(3,9.);hi=-lo
    for q in f._p:
        if q['op'] or q['type']==8:continue
        M=q['M'].reshape(3,4);R=M[:,:3];t=M[:,3];p=q['p'];ty=q['type'];c=np.zeros(3)
        if ty in(0,10):c[1]=p[0]/2;e=A(max(p[1],p[2])*p[3],p[0]/2+max(p[1],p[2]),max(p[1],p[2])*p[4])
        elif ty in(1,7):e=A(*p[:3])+.012
        elif ty==2:e=A(p[0]*(1+abs(p[4]*p[1])),p[1],p[2]+abs(p[5])*p[0]**2)
        elif ty==3:e=A((p[0]+p[1])*p[2],p[1]*p[3]*1.1,p[0]+p[1])
        elif ty==11:e=A(max(abs(p[0]),abs(p[1])),abs(p[2]),0)+p[3]
        else:r=max(p[1],p[2])+p[3];e=A(r,p[0]+p[3],r*max(1,p[4]))
        w=R.T@(c-t);h=np.abs(R.T)@e;lo=np.minimum(lo,w-h);hi=np.maximum(hi,w+h)
    return lo-.02,hi+.02
def warp(v,k,y0,inv=False):# the face gets more triangles and more texels: before cutting and unwrapping the head is blown up
    if k==1:return v
    v=v.copy();y=v[:,1]
    if inv:yo=np.where(y>y0,y0+(y-y0)/k,y)
    else:yo=y
    s=1+(k-1)*np.clip((yo-y0)/.05,0,1)
    if inv:v[:,1]=yo;v[:,0]/=s;v[:,2]/=s
    else:v[:,1]=np.where(y>y0,y0+(y-y0)*k,y);v[:,0]*=s;v[:,2]*=s
    return v.astype(np.float32)
def build(n):
    t0=time.time();h,TR,S,SC,HK,HY=SET[n];f=FIG[n]();f.on();lo,hi=bounds(f);d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));t1=time.time()
    v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    p=v[t];vol=np.einsum('ij,ij->i',p[:,0],np.cross(p[:,1],p[:,2])).sum()
    if vol<0:t=t[:,::-1].copy()
    e=np.concatenate([t[:,:2],t[:,1:]]);k,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=k)
    # crumbs and closed bubbles inside the body go away
    p=v[t];sv=np.bincount(lb[t[:,0]],weights=np.einsum('ij,ij->i',p[:,0],np.cross(p[:,1],p[:,2])),minlength=k);t=t[((c>120)&(sv>0))[lb[t[:,0]]]];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32);full=len(t)
    v,t=fs.simplify(warp(v,HK,HY),t,target_count=TR,agg=5);v=np.ascontiguousarray(warp(v,HK,HY,True),np.float32);t=np.ascontiguousarray(t,np.int32)
    ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-8]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=~((gn*nr).sum(1)>.35);nr[bad]=gn[bad]
    at=xatlas.Atlas();at.add_mesh(warp(v,HK,HY),t.astype(np.uint32),nr);co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);m,t2,uv=at[0];assert at.atlas_count==1
    v=np.ascontiguousarray(v[m],np.float32);nr=np.ascontiguousarray(nr[m],np.float32);t=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32)
    alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);lib.bake(F(v),F(nr),F(uv),F(t),len(t),S,F(alb),F(nor),F(orm),F(mk))
    ds,ix=edt(mk==0,return_indices=True);mean=alb[mk==2].mean(0).astype(np.uint8);alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>8;alb[fa]=mean;nor[fa]=128;orm[fa]=(200,0,0)
    bw=np.zeros((len(v),64),np.float32);ly=np.zeros(len(v),np.int32);ma=np.zeros(len(v),np.int32);lib.verts(F(v),len(v),F(bw),F(ly),F(ma))
    os.makedirs('raw',exist_ok=True);bones=getattr(f,'bones',None)
    if bones is None:
        used={i for i in range(22) if bw[:,i].max()>.01};bones={b:(None if f.par[i]<0 else BN[f.par[i]],b) for i,b in enumerate(BN) if i<18 or i in used}
    idx=[BI[b[1]] for b in bones.values()];w=bw[:,idx]
    assert abs(bw.sum()-w.sum())<1,(n,'weights lost',[(i,float(bw[:,i].sum())) for i in range(64) if i not in idx and bw[:,i].sum()>.1])
    np.savez('raw/'+n+'.npz',v=v,n=nr,uv=uv,t=t,w=w,J=np.array([f.J.get(b[1],A(0,0,0)) for b in bones.values()]),bones=json.dumps(bones),scale=SC,full=full)
    Image.fromarray(alb).save('raw/'+n+'_a.png');Image.fromarray(np.dstack([nor,nor[...,0]])).save('raw/'+n+'_n.png');Image.fromarray(orm).save('raw/'+n+'_r.png')
    print(n,'full',full,'tri',len(t),'vert',len(v),'cover %.2f'%(mk>0).mean(),'grid %.0fs all %.0fs'%(t1-t0,time.time()-t0),flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]:build(n)
