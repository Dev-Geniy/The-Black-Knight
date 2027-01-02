# clay → model for the new Eirik: python3 make_e.py body|apr
import sys,time,json,os;from clay import *;from make import bounds,F,fl;from skimage import measure;import fast_simplification as fs,xatlas,heads;from PIL import Image
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;from scipy.ndimage import distance_transform_edt as edt
import eirikn
def crumbs(v,t,m=90):
    e=np.concatenate([t[:,:2],t[:,1:]]);k,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=k);t=t[c[lb[t[:,0]]]>m];u,i=np.unique(t,return_inverse=True);return v[u],i.reshape(-1,3).astype(np.int32)
def mc(lo,hi,h):
    lo=np.asarray(lo,np.float32);d=np.ceil((np.asarray(hi)-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));v,t,_,_=measure.marching_cubes(g,0);return (v*h+lo).astype(np.float32),t.astype(np.int32)
def orient(v,t,f):
    # outward: along the gradient of the clay
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);return t if (fn*nr[t[:,0]]).sum()>0 else t[:,::-1].copy()
def keep(v,t,m):t=t[m];u,i=np.unique(t,return_inverse=True);return v[u],i.reshape(-1,3).astype(np.int32)
def near(t,v,n):return n
def make(n,f,S,parts,log=print):
    "parts: [(lo,hi,step,keep(centres),triangles)]"
    t0=time.time();f.on();V,T=[],[];o=0
    for lo,hi,h,kp,cnt in parts:
        v,t=mc(lo,hi,h);t=orient(v,t,f);v,t=crumbs(v,t,120);full=len(t)
        if callable(kp) and not isinstance(cnt,int):# one skin, cut in parts of different fineness along its own edges: no seam between them
            import subprocess;nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));q=np.asarray(kp(v[t].mean(1)),np.uint8);tb='/tmp/e_simp';open(tb,'wb').write(np.array([len(v),t.size],'u4').tobytes()+v.astype('f4').tobytes()+nr.astype('f4').tobytes()+t.astype('u4').tobytes()+q.tobytes());log(subprocess.check_output(['node','simp.mjs',tb,*map(str,cnt)]).decode().split(chr(10)));t=np.fromfile(tb+'.s','u4').astype(np.int32).reshape(-1,3);v,t=keep(v,t,np.ones(len(t),bool))
        else:v,t=keep(v,t,kp(v[t].mean(1)));v,t=fs.simplify(np.ascontiguousarray(v),np.ascontiguousarray(t),target_count=cnt,agg=5)
        v=np.asarray(v,np.float32);t=np.asarray(t,np.int32);V.append(v);T.append(t+o);o+=len(v);log('part',h,full,len(t),"%.0fs"%(time.time()-t0),flush=True)
    v=np.ascontiguousarray(np.concatenate(V),np.float32);t=np.ascontiguousarray(np.concatenate(T),np.int32);ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-9]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;gn[~np.isfinite(gn).all(1)|(np.abs(gn).sum(1)<.5)]=(0,1,0);bad=~((gn*nr).sum(1)>=.35);nr[bad]=gn[bad]
    va=v.copy()
    if n=='body':# the head and the hands get more of the picture than their size would give them
        m=(v[:,1]>f.J['neck'][1]+.045);va[m]=(v[m]-A(0,1.545,0))*1.55+A(0,1.545,0)
        for s in'LR':
            H=f.J['ha'+s];d=eirikn.nz(H-f.J['fa'+s]);m=((v-H)@d>-.006)&(np.linalg.norm(v-H,axis=1)<.21);va[m]=(v[m]-H)*1.35+H
    va=va.astype(np.float32);at=xatlas.Atlas();at.add_mesh(va,t.astype(np.uint32),nr);co=xatlas.ChartOptions();co.max_cost=4.0;co.normal_deviation_weight=1.4;po=xatlas.PackOptions();po.padding=4;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);m,t2,uv=at[0];assert at.atlas_count==1
    log('atlas',at.chart_count,'%.0fs'%(time.time()-t0),flush=True)
    v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.array(uv,np.float32)
    if n=='body':uv[:,1]*=.9375# the last strip of the picture is kept for the hair
    uv=np.ascontiguousarray(uv)
    alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=np.zeros(len(v2),np.int32);lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));bw=bw[:,:22]
    LN={i:k for k,i in f.L.items()};layer=np.array([LN[int(x)] for x in ly])
    np.savez('raw/e_%s.npz'%n,v=v2,n=n2,uv=uv,t=t2,bw=bw,layer=layer,alb=alb,nor=nor,orm=orm,mk=mk);log(n,'tri',len(t2),'vert',len(v2),'cover %.2f'%(mk>0).mean(),'%.0fs'%(time.time()-t0))
if __name__=='__main__':
    os.makedirs('raw',exist_ok=True);eirikn.fine();W=sys.argv[1]
    if W=='body':
        f=eirikn.body();f.on();lo,hi=bounds(f);J=f.J;yc=1.548;hp={s:(J['ha'+s],eirikn.nz(J['ha'+s]-J['fa'+s])) for s in'LR'};ish=lambda c,s,e:((c-hp[s][0])@hp[s][1]>-.008+e)&(np.linalg.norm(c-hp[s][0],axis=1)<.22);thr=lambda c:(c[:,1]>yc)|((c[:,1]>1.405)&(np.hypot(c[:,0],c[:,2]+.01)<.094)&(c[:,2]>-.03))
        P=[(lo,hi,.0023,lambda c:np.where(thr(c),1,np.where(ish(c,'L',0),2,np.where(ish(c,'R',0),3,0))),(17000,6300,2300,2300))]
        make('body',f,2048,P);json.dump(dict(face={k:(v if not isinstance(v,np.ndarray) else v.tolist()) for k,v in f.face.items()},eye=list(map(float,f.eye)),mouth=list(f.mouth),hc=f.hc.tolist(),hg=f.hg,J={k:v.tolist() for k,v in J.items()},D={k:v.tolist() for k,v in f.D.items()},cord=[c.tolist() for c in f.cord],par=f.par),open('raw/e_body.json','w'));np.save('raw/e_face.npy',f.paint)
    else:
        f=eirikn.apr();f.on();lo,hi=bounds(f);make('apr',f,1024,[(lo,hi,.0030,lambda c:c[:,0]>-9,3600)])
