import sys,time;import king,props;from props import *;from make import bounds,F,fl;from skimage import measure;import fast_simplification as fs,xatlas;from PIL import Image
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;from scipy.ndimage import distance_transform_edt as edt
S=2048;TOTAL=17000;t0=time.time();E=king.allprims();M=[]
for n,(f,k,h) in P.items():
    f.on();lo,hi=bounds(f);d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    vol=(np.cross(v[t[:,1]],v[t[:,2]])*v[t[:,0]]).sum()
    if vol<0:t=t[:,::-1].copy()
    e=np.concatenate([t[:,:2],t[:,1:]]);kk,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=kk);t=t[c[lb[t[:,0]]]>40];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32)
    a=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1).sum()/2;M.append([n,f,k,v,t,a])
W=sum(m[2]*m[5]**.72 for m in M);at=xatlas.Atlas();G=[]
for n,f,k,v,t,a in M:
    f.on();tg=max(160,int(TOTAL*k*a**.72/W));full=len(t);v,t=fs.simplify(v,t,target_count=min(tg,len(t)-2),agg=5) if len(t)>tg else (v,t);v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32);ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-10]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=~((gn*nr).sum(1)>.35);nr[bad]=gn[bad];nr[~np.isfinite(nr).all(1)|(np.abs(nr).sum(1)<1e-6)]=(0,1,0)
    t=np.ascontiguousarray(t,np.int32);at.add_mesh(v,t.astype(np.uint32),nr);G.append((n,f,v,t,nr))
co=xatlas.ChartOptions();co.max_cost=3.0;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);print('atlases',at.atlas_count,'charts',at.chart_count,at.width,at.height,'%.0f'%(time.time()-t0),flush=True)
sc=min(1,S/max(at.width,at.height));alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);out=[];lib.env(None,0)
for i,(n,f,v,t,nr) in enumerate(G):
    m,t2,uv=at[i];v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32);f.on();lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=ly.copy();lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);out.append((v2,n2,uv,t2,o,wq));print(n,len(t2),'%.0f'%(time.time()-t0),flush=True)
ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);mean=alb[mk==2].mean(0).astype(np.uint8);print('cover',(mk>0).mean());alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>6;alb[fa]=mean;nor[fa]=128;orm[fa]=(120,200,0)
v,n,uv=[np.concatenate([q[j] for q in out]) for j in(0,1,2)];l1=np.abs(n).sum(1,keepdims=True);q=n/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
import subprocess,base64,json,os;os.chdir('..');R={};o=0;I=[];c0=0
for (n_,*_),q in zip(G,out):
    vv,t=q[0],q[3].reshape(-1);open('/tmp/w.bin','wb').write(np.array([len(vv),t.size],'u4').tobytes()+vv.tobytes()+t.astype('u4').tobytes());subprocess.check_output(['node','lod.mjs','/tmp/w.bin']);l=np.fromfile('/tmp/w.bin.lod','u4');c=l[:3];lo_=l[3+c[0]:3+c[0]+c[1]];R[n_]=[c0,int(c[0]),c0+int(c[0]),int(c[1]),o,len(vv)];I+=[l[3:3+c[0]]+o,lo_+o];c0+=int(c[0]+c[1]);o+=len(vv)
idx=np.concatenate(I);u,first=np.unique(idx,return_index=True);lo,hi=v.min(0),v.max(0);il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(uv,0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(ox,-1,1)*127).astype('i1').view('u1')
open('/tmp/e.bin','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.astype('<u2').tobytes());subprocess.check_output(['node','enc.mjs','/tmp/e.bin']);raw=open('/tmp/e.bin.enc','rb').read()
json.dump(dict(n=len(v),m=len(idx),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],r=R,g=base64.b64encode(raw).decode()),open('foes/props.json','w'),separators=(',',':'))
Image.fromarray(alb).save('tx/props.webp',quality=80,method=6);nz=np.sqrt(np.clip(1-((nor/127.5-1)**2).sum(2),0,1));Image.fromarray(np.dstack([nor,((nz*.5+.5)*255).astype(np.uint8)])).resize((1024,1024),Image.LANCZOS).save('tx/props_n.webp',quality=80,method=6);print('DONE',len(v),len(idx)//3,{k:(a[1]//3,a[3]//3) for k,a in R.items()},len(raw)//1024,os.path.getsize('tx/props.webp')//1024,os.path.getsize('tx/props_n.webp')//1024)
