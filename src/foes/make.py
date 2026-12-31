# sculpture → game model: surface, fewer triangles, unwrapping, baking, packing
import sys,json,base64,subprocess,time,io
from models import *;from skimage import measure;from PIL import Image;import fast_simplification as fs,xatlas
TRI=dict(folk=7600,folkw=7600,rootk=25000,siren=24000,sandk=23000,raven=21000,queen=19000,troll=19000,walk=7600,run=7200,armor=8600,brute=8400,bomber=8200,gold=7600,shaman=9000,flyer=8600,spit=7400,ram=9400,skel=10500,shield=9800,ghost=7600,blob=5600,hound=8200,boss=12500,chief=10500,stump=7600)
F=lambda a:a.ctypes.data_as(ctypes.c_void_p);fl=ctypes.c_float
def bounds(f):
    lo=np.full(3,9.);hi=-lo
    for q in f._p:
        if q['op'] or q['type']==8:continue
        M=q['M'].reshape(3,4);R=M[:,:3];t=M[:,3];p=q['p'];ty=q['type'];c=np.zeros(3)
        if ty in(0,10):c[1]=p[0]/2;e=A(max(p[1],p[2])*p[3],p[0]/2+max(p[1],p[2]),max(p[1],p[2])*p[4])
        elif ty in(1,7):e=A(*p[:3])+.012
        elif ty==2:e=A(p[0]*(1+abs(p[4]*p[1])),p[1],p[2]+abs(p[5])*p[0]**2)
        elif ty==3:e=A((p[0]+p[1])*p[2],p[1]*p[3]*1.1,p[0]+p[1])
        else:r=max(p[1],p[2])+p[3];e=A(r,p[0]+p[3],r*max(1,p[4]))
        w=R.T@(c-t);h=np.abs(R.T)@e;lo=np.minimum(lo,w-h);hi=np.maximum(hi,w+h)
    return lo-.03,hi+.03
def make(n,S=1024):
    t0=time.time();f=ALL[n]();f.on();lo,hi=bounds(f);h=.0052 if n[:2] in('p_','m_') else .0062 if n not in('blob','stump','boss','troll') else .0075;d=np.ceil((hi-lo)/h).astype(int);g=np.zeros(d,np.float32);lib.grid(F(g),*[int(x) for x in d],fl(lo[0]),fl(lo[1]),fl(lo[2]),fl(h))
    v,t,_,_=measure.marching_cubes(g,0);v=(v*h+lo).astype(np.float32);t=t[:,::-1].astype(np.int32)
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
    if (a*(v[t].mean(1)-v.mean(0))).sum()<0:t=t[:,::-1].copy()
    # crumbs smaller than a fingernail go away
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    def crumbs(v,t,m=90):
        e=np.concatenate([t[:,:2],t[:,1:]]);k,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2),False);c=np.bincount(lb[t[:,0]],minlength=k);t=t[c[lb[t[:,0]]]>m];u,i=np.unique(t,return_inverse=True);return v[u],i.reshape(-1,3).astype(np.int32)
    v,t=crumbs(v,t);full=len(t)
    if n[:2]=='m_':
        # the hired women: the head is grown again on a grid more than twice as fine, so the face keeps its eyes, lids, lips and brows;
        # the two meshes meet in a thin overlap at the neck
        yc=float(f.J['neck'][1])+.02;h2=.0023;lo2=np.array([lo[0],yc-.02,lo[2]],np.float32);d2=np.ceil((hi-lo2)/h2).astype(int);g2=np.zeros(d2,np.float32);lib.grid(F(g2),*[int(x) for x in d2],fl(lo2[0]),fl(lo2[1]),fl(lo2[2]),fl(h2))
        v2,t2_,_,_=measure.marching_cubes(g2,0);v2=(v2*h2+lo2).astype(np.float32);t2_=t2_[:,::-1].astype(np.int32)
        if (np.cross(v2[t2_[:,1]]-v2[t2_[:,0]],v2[t2_[:,2]]-v2[t2_[:,0]])*(v2[t2_].mean(1)-v2.mean(0))).sum()<0:t2_=t2_[:,::-1].copy()
        cb=v[t].mean(1)[:,1]<yc+.002;t=t[cb];u,i=np.unique(t,return_inverse=True);v=v[u];t=i.reshape(-1,3).astype(np.int32)
        ch=v2[t2_].mean(1)[:,1]>yc-.004;t2_=t2_[ch];u,i=np.unique(t2_,return_inverse=True);v2=v2[u];t2_=i.reshape(-1,3).astype(np.int32);v2,t2_=crumbs(v2,t2_,40)
        v,t=fs.simplify(v,t,target_count=17000,agg=5);v2,t2_=fs.simplify(v2,t2_,target_count=8500,agg=5)
        t=np.concatenate([t,t2_+len(v)]);v=np.concatenate([v,v2]);full+=0
    else:v,t=fs.simplify(v,t,target_count=TRI.get(n,9400 if n.startswith('p_') else 15000 if n.startswith('m_') else 6200),agg=5)
    v=np.ascontiguousarray(v,np.float32);t=np.ascontiguousarray(t,np.int32)
    ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-9]
    nr=np.zeros_like(v);lib.normals(F(v),len(v),F(nr))
    # where the clay is thin its gradient can point inside: trust the triangles then
    gn=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);[np.add.at(gn,t[:,j],fn) for j in range(3)];gn/=np.linalg.norm(gn,axis=1,keepdims=True)+1e-12;bad=(gn*nr).sum(1)<.35;nr[bad]=gn[bad]
    va=v.copy()
    if n[:2]=='m_':# the head gets three times the picture that its size would give it
        hy=float(f.J['neck'][1])+.045;va=np.where((v[:,1:2]>hy),(v-A(0,hy,0))*1.9+A(0,hy,0),v).astype(np.float32)
    at=xatlas.Atlas();at.add_mesh(va,t.astype(np.uint32),nr);co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.create_image=False;at.generate(co,po);m,t2,uv=at[0]
    if at.atlas_count>1:raise Exception('atlas')
    v2=np.ascontiguousarray(v[m],np.float32);n2=np.ascontiguousarray(nr[m],np.float32);t2=np.ascontiguousarray(t2,np.int32);uv=np.ascontiguousarray(uv,np.float32)
    alb=np.zeros((S,S,3),np.uint8);nor=np.full((S,S,2),128,np.uint8);orm=np.zeros((S,S,3),np.uint8);mk=np.zeros((S,S),np.uint8);lib.bake(F(v2),F(n2),F(uv),F(t2),len(t2),S,F(alb),F(nor),F(orm),F(mk))
    if n[:2]=='m_':# the finer clay writes the shade of the folds beside the glow: it goes into the colour, nothing on them glows
        ao=orm[...,2].astype(np.float32)/127.;alb=np.where((mk>0)[...,None],np.clip(alb*(.52+.48*np.clip(ao,0,1))[...,None],0,255),alb).astype(np.uint8);orm[...,2]=0
    # colour runs out past the edges of the pieces, so that seams do not show from afar
    from scipy.ndimage import distance_transform_edt as edt
    ix=edt(mk==0,return_distances=False,return_indices=True);ds=edt(mk==0);cov=(mk>0).mean()
    mean=alb[mk==2].mean(0).astype(np.uint8);alb=alb[ix[0],ix[1]];nor=nor[ix[0],ix[1]];orm=orm[ix[0],ix[1]];fa=ds>6;alb[fa]=mean;nor[fa]=128;orm[fa]=(200,0,0)
    bw=np.zeros((len(v2),64),np.float32);ly=np.zeros(len(v2),np.int32);ma=np.zeros(len(v2),np.int32);lib.verts(F(v2),len(v2),F(bw),F(ly),F(ma));bw=bw[:,:22]
    o=np.argsort(-bw,1)[:,:4];w=np.take_along_axis(bw,o,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1)
    J=np.array([f.J.get(b,f.J['pelvis']) for b in BN]);D=np.array([f.D.get(b,A(0,-1,0)) for b in BN])
    n2[~np.isfinite(n2).all(1)]=0;z=np.abs(n2).sum(1)<1e-6;n2[z]=(0,1,0);n2/=np.linalg.norm(n2,axis=1,keepdims=True);l1=np.abs(n2).sum(1,keepdims=True);q=n2/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
    if n[:2]=='m_':# long legs: everything under the hips grows by a sixteenth, what is above goes up with them
        up=lambda y:y+.055*np.minimum(y,.90)/.90
        v2=v2.copy();v2[:,1]=up(v2[:,1]);J=J.copy();J[:,1]=up(J[:,1])
    if getattr(f,'paint',None) is not None:# the painted face goes as a picture of its own, with its measures
        import json;a_=f.paint;c_=np.clip(a_[...,:3],0,1);c_=np.where(c_<=.0031308,c_*12.92,1.055*np.maximum(c_,1e-6)**(1/2.4)-.055);Image.fromarray((np.concatenate([c_,a_[...,3:4]],-1)*255+.5).astype(np.uint8),'RGBA').save((os.makedirs('raw',exist_ok=True) or 'raw/')+n+'_f.png')
        q_=dict(f.face);q_['q']=[q_['q'][0],q_['q'][1]+.055,q_['q'][2],q_['q'][3]];e_=list(map(float,f.eye));e_[1]+=.055;q_['eye']=e_;json.dump({k_:([round(float(x),5) for x in v_] if isinstance(v_,list) else round(float(v_),5)) for k_,v_ in q_.items()},open('raw/'+n+'_f.json','w'))
    os.makedirs('raw',exist_ok=True);np.savez('raw/'+n+'.npz',v=v2,uv=uv,t=t2,ox=ox,b=o,w=wq,J=J,D=D,par=np.array(f.par))
    Image.fromarray(alb).save('raw/'+n+'_a.png');Image.fromarray(np.concatenate([nor[...,0],nor[...,1]],1)).save('raw/'+n+'_n.png');Image.fromarray(np.concatenate([orm[...,0],orm[...,1],orm[...,2]],1)).save('raw/'+n+'_r.png')
    print(n,'full',full,'tri',len(t2),'vert',len(v2),'charts',at.chart_count,'cover %.2f'%cov,'bad',int(bad.sum()),'%.0fs'%(time.time()-t0),flush=True)
if __name__=='__main__':
  for n in(sys.argv[1:] or ALL):make(n,2048 if n in('troll','queen','raven','sandk','siren','rootk') or n.startswith('m_') else 1024)
