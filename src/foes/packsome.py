import numpy as np,base64,json,os,subprocess,io,sys
from PIL import Image
import sys as S0;os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');WANT=S0.argv[1:];o=json.load(open('foes/foes.json'));tot=0
for f in sorted(os.listdir('foes/raw')):
    if not f.endswith('.npz'):continue
    n=f[:-4]
    if WANT and n not in WANT:continue
    z=dict(np.load('foes/raw/'+f))
    if n=='skel':# every bone is a piece of its own: it can fly away
        t=z['t'];b0=z['b'][:,0][t];tb=np.where(b0[:,1]==b0[:,2],b0[:,1],b0[:,0]);key=t.astype(np.int64)*32+tb[:,None];u,i=np.unique(key,return_inverse=True);z['t']=i.reshape(-1,3).astype('i4');vi=(u//32).astype(int);bb=(u%32).astype(int)
        for q in('v','uv','ox'):z[q]=z[q][vi]
        z['b']=np.zeros((len(vi),4),int);z['b'][:,0]=bb;z['w']=np.zeros((len(vi),4),int);z['w'][:,0]=255
    LO=dict(ram=[18],shaman=[18],shield=[18,19],boss=[20],troll=[20],sandk=[20],siren=[20],rootk=[20]).get(n)
    if LO:# what is held in the hands is not grown into them
        b,w,t=z['b'],z['w'],z['t']
        for q in LO:
            m=(b[:,0]==q);b[m]=0;b[m,0]=q;w[m]=0;w[m,0]=255;x_=(b==q)&(w>0);x_[m]=False;w[x_]=0
        w[:]=np.where(w.sum(1,keepdims=True)>0,np.round(w*255/np.maximum(1,w.sum(1,keepdims=True))),0);w[:,0]+=255-w.sum(1);pr=np.where(np.isin(b[:,0],LO),b[:,0],-1)[t];z['t']=t[(pr[:,0]==pr[:,1])&(pr[:,1]==pr[:,2])]
    v=z['v'].astype('f4');open('/tmp/w.bin','wb').write(np.array([len(v),z['t'].size],'u4').tobytes()+v.tobytes()+z['t'].astype('u4').tobytes()+(z['uv'].astype('f4').tobytes() if n.startswith('m_') else b''));print(subprocess.check_output(['node','lodm.mjs' if n.startswith('m_') else 'lod.mjs','/tmp/w.bin']).decode().split())
    l=np.fromfile('/tmp/w.bin.lod','u4');c=l[:3];idx=l[3:]
    # vertices in the order of use: better for the cache and for packing
    u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2')
    v=v[order];lo=v.min(0);hi=v.max(0);p=np.round((v-lo)/(hi-lo)*65535).astype('<u2');uv=np.round(np.clip(z['uv'][order],0,1)*65535).astype('<u2');ox=np.round(np.clip(z['ox'][order],-1,1)*127).astype('i1');b=z['b'][order].astype('u1');w=z['w'][order].astype('u1')
    il=np.zeros((len(v),20),'u1');il[:,:6]=p.view('u1').reshape(-1,6);il[:,6:10]=uv.view('u1').reshape(-1,4);il[:,10:12]=ox.view('u1');il[:,12:16]=b;il[:,16:]=w;open('/tmp/e.bin','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs','/tmp/e.bin']);raw=open('/tmp/e.bin.enc','rb').read()
    def webp(k,q,size=None):
        im=Image.open(f'foes/raw/{n}_{k}.png');im=im.resize(size,Image.LANCZOS) if size else im;t=io.BytesIO();im.save(t,'WEBP',quality=q,method=6);return t.getvalue()
    A,N,R=(webp('a',62),webp('n',44,(3072,1536)),webp('r',38,(1728,576))) if n in('troll','queen','raven','sandk','siren','rootk','dragonb','dragonh') else (webp('a',58),webp('n',36,(1024,512)),webp('r',34,(768,256))) if n.startswith('p_') else (webp('a',64),webp('n',44,(1536,768)),webp('r',40,(1152,384)));e=lambda x:base64.b64encode(x).decode();u='data:image/webp;base64,'
    o[n]=dict(n=len(v),lod=c.tolist(),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],J=np.round(z['J'],4).tolist(),D=np.round(z['D'],4).tolist(),par=z['par'].tolist(),g=e(raw),a=u+e(A),m=u+e(N),r=u+e(R))
    if os.path.exists(f'foes/raw/{n}_f.png'):t=io.BytesIO();Image.open(f'foes/raw/{n}_f.png').resize((640,640),Image.LANCZOS).save(t,'WEBP',quality=82,method=6,alpha_quality=90);o[n]['f']=u+e(t.getvalue());o[n]['face']=json.load(open(f'foes/raw/{n}_f.json'));print('face',len(t.getvalue())//1024)
    if n.startswith('dragon'):
        import sys as _s;_s.path.insert(0,'foes');import dragon as dg;o[n]['names']=dg.NAMES;o[n]['tips']=[[round(float(x),4) for x in t_] for t_ in dg.TIP]
    if os.path.exists(f'foes/raw/{n}_gear.json'):o[n]['gear']=json.load(open(f'foes/raw/{n}_gear.json'))
    s=sum(map(len,(raw,A,N,R)));tot+=s;print(n,len(v),c//3,'geo',len(raw)//1024,'a',len(A)//1024,'n',len(N)//1024,'r',len(R)//1024)
json.dump(o,open('foes/foes.json','w'),separators=(',',':'));print('total KB',tot//1024,os.path.getsize('foes/foes.json')//1024)
