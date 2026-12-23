import numpy as np,base64,json,os,subprocess,io
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));z=np.load('foes/kraw.npz');v=z['v'].astype('f4');t=z['t'].reshape(-1)
# two bodies: the full one and a light one for shadows and for looking from afar
T=z['t'];nr=int(z['rime']);mt=T[:-nr].reshape(-1);rt=T[-nr:].reshape(-1)
def lod(t):open('/tmp/w.bin','wb').write(np.array([len(v),t.size],'u4').tobytes()+v.tobytes()+t.astype('u4').tobytes());subprocess.check_output(['node','lod.mjs','/tmp/w.bin']);l=np.fromfile('/tmp/w.bin.lod','u4');return l[:3].copy(),l[3:]
c0,l0=lod(mt);light=l0[c0[0]:c0[0]+c0[1]];idx=np.concatenate([mt,rt,light]);c=[mt.size,rt.size,light.size]
u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');v=v[order];lo=v.min(0);hi=v.max(0)
il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(z['uv'][order],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(z['ox'][order],-1,1)*127).astype('i1').view('u1');il[:,12:16]=z['b'][order];il[:,16:]=z['w'][order]
open('/tmp/e.bin','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs','/tmp/e.bin']);raw=open('/tmp/e.bin.enc','rb').read()
def webp(k,q,size):im=Image.open(f'foes/k_{k}.png');im=im.resize(size,Image.LANCZOS) if im.size!=size else im;b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
A,N,R=webp('a',76,(2560,2560)),webp('n',44,(4096,2048)),webp('r',50,(3840,1280));e=lambda x:base64.b64encode(x).decode();w='data:image/webp;base64,'
json.dump(dict(n=len(v),lod=[int(x) for x in c],lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],names=z['names'].tolist(),J=np.round(z['J'],4).tolist(),g=e(raw),cape=w+e(open('foes/kcape.webp','rb').read()),tab=w+e(open('foes/ktab.webp','rb').read()),a=w+e(A),m=w+e(N),r=w+e(R)),open('foes/king.json','w'),separators=(',',':'));print(len(v),[x//3 for x in c],'geo',len(raw)//1024,'a',len(A)//1024,'n',len(N)//1024,'r',len(R)//1024)
