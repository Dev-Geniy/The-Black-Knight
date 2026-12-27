# python3 makelady.py consort  -> consort.json, the queen (src/consort.js)
# the woman by the throne: surface, fewer triangles, unwrapping, baking, packing.  python3 makelady.py  -> lady.json, sewn into the game by src/lady.js
# what is the same on both sides is baked once: the left side serves the right one as a mirror
import sys,time,base64,io,json,subprocess,os;WHO='consort' if 'consort' in sys.argv else 'lady'
if WHO=='consort':from consort import *
else:from lady import *
from make import bounds,F,fl;from skimage import measure;import fast_simplification as fs,xatlas;from PIL import Image
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;from scipy.ndimage import distance_transform_edt as edt
PART=dict(gown=1,belt=1,slip=2,toe=2,crown=3,jewel=4)# which pieces of the queen can be taken off: k is the kind + 4 * the part, written as one letter
S,TOTAL=2048,52000 if WHO=='lady' else 50000;t0=time.time();E=allprims();lib.env(F(E),0);M=[]
IMP=dict(head=2.6,eyes=2.4,lids=1.2,hair=.95,body=.85,top=1.4,collar=1.1,belt=1.1,handL=1.3,swordL=1.2,briefs=.5,bootL=.95,toeL=.8,pauldL=1.2,braid=.9,crown=1.5,jewel=1.5,gown=1.0,slipL=.4)
right=lambda n:n[-1]=='R' and n[:-1]+'L' in P and n not in('pauldR',) and not n.startswith('lame');pair=lambda n:n[-1]=='L' and n[:-1]+'R' in P and right(n[:-1]+'R')
for n,(f,k,h) in P.items():
    if right(n):continue
    f.on();lo,hi=bounds(f);d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    if (np.cross(v[t[:,1]],v[t[:,2]])*v[t[:,0]]).sum()<0:t=t[:,::-1].copy()
    e=np.concatenate([t[:,:2],t[:,1:]]);kk,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=kk);t=t[c[lb[t[:,0]]]>40];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32)
    M.append([n,f,k,v,t,np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1).sum()/2])
print('surfaces %.0f'%(time.time()-t0),flush=True)
W=sum(m[2]*m[5]**.72*(2 if pair(m[0]) else 1) for m in M);at=xatlas.Atlas();G=[]
for n,f,k,v,t,a in M:
    f.on();tg=max(70,int(TOTAL*k*a**.72/W));v,t=fs.simplify(v,t,target_count=tg,agg=5) if len(t)>tg else (v,t);v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32);ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-10]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=~((gn*nr).sum(1)>.35);nr[bad]=gn[bad];nr[~np.isfinite(nr).all(1)|(np.abs(nr).sum(1)<1e-6)]=(0,1,0)
    t=np.ascontiguousarray(t,np.int32);at.add_mesh(v*np.float32(IMP.get(n,1)),t.astype(np.uint32),nr);G.append((n,f,v,t,nr));print(n,len(t),end=' ')
co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);print('\natlases',at.atlas_count,'charts',at.chart_count,at.width,at.height,'%.0f'%(time.time()-t0),flush=True);assert at.atlas_count==1
alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);out=[];lib.env(F(E),len(E));RL={BI[n]:BI[n[:-1]+'R'] for n in BN if n[-1]=='L'};MB=np.array([RL.get(i,i) for i in range(len(BN))])
KIND=[]# what a vertex is made of: 1 skin, 2 hair, 3 eyes, 0 the rest
for i,(n,f,v,t,nr) in enumerate(G):
    m,t2,uv=at[i];v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32);f.on();lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=ly.copy();lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);o[wq==0]=0
    kd=np.where(ma==SKN,1,np.where((ma==HR)&np.isin(n,('hair','braid')),2,np.where(ma==HORN,3,0)));kd=kd+4*(PART.get(n,PART.get(n[:-1],0)) if WHO=='consort' else 0);out.append((v2,n2,uv,t2,o,wq,kd))
    if pair(n):q=np.array([-1,1,1],np.float32);out.append((v2*q,n2*q,uv,t2[:,::-1].copy(),MB[o],wq,kd))
ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);mean=alb[mk==2].mean(0).astype(np.uint8);print('cover %.2f'%(mk>0).mean(),'%.0f'%(time.time()-t0));alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>8;alb[fa]=mean;nor[fa]=128;orm[fa]=(110,120,110)
o=0;T=[]
for q in out:T.append(q[3]+o);o+=len(q[0])
v,n,uv,b,w,kd=[np.concatenate([q[j] for q in out]) for j in(0,1,2,4,5,6)];T=np.concatenate(T);l1=np.abs(n).sum(1,keepdims=True);q=n/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
# ---- packing: three bodies in one, the far ones made of fewer triangles; the face keeps more of its own
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));v=v.astype('f4');tmp='/tmp/lad'
keep=(kd%4==3).astype('f4');open(tmp,'wb').write(np.array([len(v),T.size],'u4').tobytes()+np.concatenate([v,n,uv,keep[:,None]],1).astype('f4').tobytes()+T.astype('u4').tobytes());print(subprocess.check_output(['node','foes/lodn.mjs',tmp]+([] if WHO=='lady' else ['.5','.17'])).decode());l=np.fromfile(tmp+'.lod','u4');c=l[:3];idx=l[3:]
u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');assert len(order)<65536;v=v[order];lo=v.min(0);hi=v.max(0)
il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(uv[order],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(ox[order],-1,1)*127).astype('i1').view('u1');il[:,12:16]=b[order];il[:,16:]=w[order]
open(tmp,'wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tmp]);raw=open(tmp+'.enc','rb').read()
def webp(im,q):x=io.BytesIO();im.save(x,'WEBP',quality=q,method=6);return x.getvalue()
def panels(a,s):o=Image.new('L',(s*a.shape[2],s));[o.paste(Image.fromarray(a[...,i]).resize((s,s),Image.LANCZOS),(i*s,0)) for i in range(a.shape[2])];return o
a_,n_,r_=webp(Image.fromarray(alb),78),webp(panels(nor,1536),52),webp(panels(orm,768),46);e=lambda x:base64.b64encode(x).decode();h='data:image/webp;base64,'
json.dump(dict(n=len(v),lod=[int(x) for x in c],lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],names=BN,par=[-1 if PAR[x] is None else BN.index(PAR[x]) for x in BN],J=[[round(float(q),4) for q in J[x]] for x in BN],hair=[[int(round(1e4*r)),BN.index(a),BN.index(b),round(ya,2),round(yb,2),[int(round(float(x)*1e4)) for i in range(12) for x in [np.interp(i/11*(len(q)-1),range(len(q)),q[:,j]) for j in range(3)]]] for q,r,a,b,ya,yb in GUIDES],g=e(raw),k=''.join('0123456789abcdefghijklmnopqrstuv'[x] for x in kd[order]),a=h+e(a_),m=h+e(n_),r=h+e(r_)),open('foes/%s.json'%WHO,'w'),separators=(',',':'));Image.fromarray(alb).save('/tmp/lad_a.png')
print('vert',len(v),'tri',[int(x)//3 for x in c],'KB geo',len(raw)//1024,'a',len(a_)//1024,'n',len(n_)//1024,'r',len(r_)//1024,'%.0fs'%(time.time()-t0))
