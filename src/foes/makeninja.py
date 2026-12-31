# the warriors of the king: surface, fewer triangles, unwrapping, baking, packing.  python3 makeninja.py  -> ninja.json, sewn into the game by src/ninja.js
# what is the same on both sides is baked once: the left side serves the right one as a mirror
import sys,time,base64,io,json,subprocess,os;from ninja import *;from ninjacloth import sheets;from heads import raster;from make import bounds,F,fl;from skimage import measure;import fast_simplification as fs,xatlas;from PIL import Image
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;from scipy.ndimage import distance_transform_edt as edt
S,TOTAL=2048,int(os.environ.get('TRI',27000));t0=time.time();E=allprims();lib.env(F(E),0);M=[]
IMP=dict(mask=2.3,hood=1.3,breast=1.25,cowl=1.15,harness=1.0,belt=1.15,pauldL=1.15,vamL=1.15,gloveL=1.45,fingL=1.35,fin2L=1.35,thumL=1.25,katana=1.0,suit=.55,legL=.7,legR=.7,armL=.75,back=.95,spinal=1.0,bootL=1.0,toeL=1.0,gun=1.05,coatL=.85,tabard=1.0,scarfA=.8,scarfB=.8,sash0=.8,sash1=.8)
right=lambda n:n[-1]=='R' and n in P and n[:-1]+'L' in P and n[:-1]!='hang';pair=lambda n:n=='coatL' or n[-1]=='L' and right(n[:-1]+'R')
for n,(f,k,h) in P.items():
    if right(n):continue
    f.on();lo,hi=bounds(f);d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h));v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    if (np.cross(v[t[:,1]],v[t[:,2]])*v[t[:,0]]).sum()<0:t=t[:,::-1].copy()
    e=np.concatenate([t[:,:2],t[:,1:]]);kk,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=kk);t=t[c[lb[t[:,0]]]>50];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32)
    M.append([n,f,k,v,t,np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1).sum()/2])
print('surfaces %.0f'%(time.time()-t0),flush=True)
W=sum(m[2]*m[5]**.72*(2 if pair(m[0]) else 1) for m in M);at=xatlas.Atlas();G=[]
for n,f,k,v,t,a in M:
    f.on();tg=max(70,int(TOTAL*k*a**.72/W));v,t=fs.simplify(v,t,target_count=tg,agg=5) if len(t)>tg else (v,t);v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32);ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-10]
    # nobody sees what lies deep under the plates
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr));gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=~((gn*nr).sum(1)>.35);nr[bad]=gn[bad];nr[~np.isfinite(nr).all(1)|(np.abs(nr).sum(1)<1e-6)]=(0,1,0)
    t=np.ascontiguousarray(t,np.int32);at.add_mesh(v*np.float32(IMP.get(n,1)),t.astype(np.uint32),nr);G.append((n,f,v,t,nr))
SH=sheets(J)
for q in SH:# the hanging cloth: its sides and its rim
    t=np.concatenate([q.t,q.rim]);v=np.ascontiguousarray(q.v,np.float32);t=np.ascontiguousarray(t,np.int32);nr=np.ascontiguousarray(q.n,np.float32);at.add_mesh(v*np.float32(IMP.get(q.name,1)*q.k),t.astype(np.uint32),nr);G.append((q.name,q,v,t,nr))
co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);print('atlases',at.atlas_count,'charts',at.chart_count,at.width,at.height,'%.0f'%(time.time()-t0),flush=True);assert at.atlas_count==1
alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);out=[];lib.env(F(E),len(E));RL={BI[n]:BI[n[:-1]+'R'] for n in BN if n[-1]=='L'};MB=np.array([RL.get(i,i) for i in range(len(BN))])
for i,(n,f,v,t,nr) in enumerate(G):
    m,t2,uv=at[i];v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32)
    if f in SH:
        par=f.par[m];_,id_,B_=raster(np.column_stack([uv*S-.5,np.zeros(len(uv))]),t2,S,S);yy,xx=np.where(id_>=0);tt=t2[id_[yy,xx]];ww=B_[yy,xx];pr=(par[tt]*ww[...,None]).sum(1);side=np.round(par[tt[:,0],2]);area=np.linalg.norm(np.cross(v2[t2[:,1]]-v2[t2[:,0]],v2[t2[:,2]]-v2[t2[:,0]]),axis=1).sum()/2;texel=math.sqrt(area/max(1,len(yy)));col,h,ro,me,sh,li=f.paint(pr[:,0],pr[:,1],side,texel)
        c_=np.clip(col,0,1);c_=np.where(c_<=.0031308,c_*12.92,1.055*np.maximum(c_,1e-6)**(1/2.4)-.055);alb[yy,xx]=(c_*255+.5).astype(np.uint8);H_=np.zeros((S,S));H_[yy,xx]=h;ok=np.zeros((S,S),bool);ok[yy,xx]=True
        gx=np.where(np.roll(ok,-1,1)&np.roll(ok,1,1),(np.roll(H_,-1,1)-np.roll(H_,1,1))/(2*texel),0)[yy,xx];gy=np.where(np.roll(ok,-1,0)&np.roll(ok,1,0),(np.roll(H_,-1,0)-np.roll(H_,1,0))/(2*texel),0)[yy,xx];l=1/np.sqrt(gx*gx+gy*gy+1);nor[yy,xx,0]=np.clip(128-127*gx*l,0,255);nor[yy,xx,1]=np.clip(128-127*gy*l,0,255)
        orm[yy,xx,0]=np.clip(ro*255,0,255);orm[yy,xx,1]=np.clip(me*255,0,255);orm[yy,xx,2]=np.where(li>.5,255,np.clip(sh*127,0,127));mk[yy,xx]=2;w=np.zeros((len(m),4));w[:,:f.w.shape[1]]=f.w[m];o=np.zeros((len(m),4),int);o[:,:f.w.shape[1]]=[BI[b] for b in f.bones];wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);o[wq==0]=0;out.append((v2,n2,uv,t2,o,wq))
        if pair(n):q=np.array([-1,1,1],np.float32);out.append((v2*q,n2*q,uv,t2[:,::-1].copy(),MB[o],wq))
        continue
    f.on();lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=ly.copy();lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);o[wq==0]=0;out.append((v2,n2,uv,t2,o,wq))
    if pair(n):q=np.array([-1,1,1],np.float32);out.append((v2*q,n2*q,uv,t2[:,::-1].copy(),MB[o],wq))
ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);mean=alb[mk==2].mean(0).astype(np.uint8);print('cover %.2f'%(mk>0).mean(),'%.0f'%(time.time()-t0));alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>8;alb[fa]=mean;nor[fa]=128;orm[fa]=(110,120,110)
o=0;T=[]
for q in out:T.append(q[3]+o);o+=len(q[0])
v,n,uv,b,w=[np.concatenate([q[j] for q in out]) for j in(0,1,2,4,5)];T=np.concatenate(T);l1=np.abs(n).sum(1,keepdims=True);q=n/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
# ---- packing: three bodies in one, the far ones made of fewer triangles
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));v=v.astype('f4');tmp='/tmp/nin'
# what shines must be seen from afar too: the far bodies keep it
pix=alb[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)].astype(int);gl=((pix[:,2]>150)&(pix[:,2]-pix[:,0]>90)).astype('f4');print('shines',int(gl.sum()))
open(tmp,'wb').write(np.array([len(v),T.size],'u4').tobytes()+np.concatenate([v,n,uv,gl[:,None]],1).astype('f4').tobytes()+T.astype('u4').tobytes());print(subprocess.check_output(['node','foes/lodn.mjs',tmp]).decode());l=np.fromfile(tmp+'.lod','u4');c=l[:4];idx=l[4:]
import sys;sys.path.insert(0,'foes');from seams import mend;idx,sr,su=mend(idx.astype(int),c.astype(int),uv);v,b,w,ox=[np.concatenate([q,q[sr]]) for q in(v,b,w,ox)];uv=np.concatenate([uv,su]);print('mended',len(sr))
u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');assert len(order)<65536;v=v[order];lo=v.min(0);hi=v.max(0)
il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(uv[order],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(ox[order],-1,1)*127).astype('i1').view('u1');il[:,12:16]=b[order];il[:,16:]=w[order]
open(tmp,'wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tmp]);raw=open(tmp+'.enc','rb').read()
def webp(im,q):x=io.BytesIO();im.save(x,'WEBP',quality=q,method=6);return x.getvalue()
def panels(a,s):o=Image.new('L',(s*a.shape[2],s));[o.paste(Image.fromarray(a[...,i]).resize((s,s),Image.LANCZOS),(i*s,0)) for i in range(a.shape[2])];return o
a_,n_,r_=webp(Image.fromarray(alb),66),webp(panels(nor,1536),46),webp(panels(orm,768),42);e=lambda x:base64.b64encode(x).decode();h='data:image/webp;base64,'
json.dump(dict(n=len(v),lod=[int(x) for x in c],lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],names=BN,par=[-1 if PAR[x] is None else BN.index(PAR[x]) for x in BN],J=[[round(float(q),4) for q in J[x]] for x in BN],g=e(raw),a=h+e(a_),m=h+e(n_),r=h+e(r_)),open('foes/ninja.json','w'),separators=(',',':'));Image.fromarray(alb).save('/tmp/nin_a.png')
print('vert',len(v),'tri',[int(x)//3 for x in c],'KB geo',len(raw)//1024,'a',len(a_)//1024,'n',len(n_)//1024,'r',len(r_)//1024,'%.0fs'%(time.time()-t0))
