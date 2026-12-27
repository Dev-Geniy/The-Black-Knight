# a body made as a GLB on the bones of clay.py (extras/models) into the form of the game: python3 src/foes/fromglb.py body.glb giant 3.1 → models/giant.json
# the file is not a part of game.js: bring() in src/foes.js fetches it when the place is near
import sys,json,struct,io,os,base64,subprocess,tempfile,numpy as np;from PIL import Image
GLB,NAME,SC=os.path.abspath(sys.argv[1]),sys.argv[2],float(sys.argv[3]);SRC=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BN='pelvis spine chest neck head jaw uaL faL haL uaR faR haR thL shL ftL thR shR ftR e0 e1 e2 e3'.split();PAR=[-1,0,1,2,3,4,2,6,7,2,9,10,0,12,13,0,15,16,2,2,11,2]
b=open(GLB,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(B,t,a['count']*k,o).reshape(-1,k)
pic=lambda i:np.array(Image.open(io.BytesIO(B[(v:=g['bufferViews'][g['images'][i]['bufferView']])['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB'))
p=g['meshes'][0]['primitives'][0];at=p['attributes'];v=acc(at['POSITION'])/SC;nr=acc(at['NORMAL']).astype(float);uv=acc(at['TEXCOORD_0']);t=acc(p['indices']).reshape(-1,3).astype('u4')
sk=g['skins'][0];names=[g['nodes'][i]['name'] for i in sk['joints']];mp=np.array([BN.index(q) for q in names]);bi=mp[acc(at['JOINTS_0'])];w=acc(at['WEIGHTS_0']).astype(int).copy();bi=np.where(w>0,bi,0)
J=np.tile(np.array([0,.95,0.]),(22,1));ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4)
for i,q in enumerate(mp):J[q]=-ib[i][3,:3]/SC
J[18]=J[19]=J[21]=J[0];D=np.tile(np.array([0,-1.,0]),(22,1))
for a,c in((6,7),(9,10)):
    d=J[c]-J[a];d/=np.linalg.norm(d);D[a:a+3]=d
# what he holds is not grown into the hand
m=bi[:,0]==20;bi[m]=0;bi[m,0]=20;w[m]=0;w[m,0]=255;x=(bi==20)&(w>0);x[m]=False;w[x]=0;w=np.round(w*255/np.maximum(1,w.sum(1,keepdims=True))).astype(int);w[:,0]+=255-w.sum(1);pr=np.where(bi[:,0]==20,20,-1)[t];t=t[(pr[:,0]==pr[:,1])&(pr[:,1]==pr[:,2])]
T=tempfile.mkdtemp();f=T+'/w.bin';open(f,'wb').write(np.array([len(v),t.size],'u4').tobytes()+v.astype('f4').tobytes()+t.tobytes());subprocess.check_call(['node','lod.mjs',f,'keep'],cwd=SRC)
l=np.fromfile(f+'.lod','u4');c=l[:3];idx=l[3:];u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2')
v=v[order];lo=v.min(0);hi=v.max(0);q=np.round((v-lo)/(hi-lo)*65535).astype('<u2');U=np.round(np.clip(uv[order],0,1)*65535).astype('<u2');k=nr[order];k=k/np.abs(k).sum(1,keepdims=True);s=np.where(k[:,:2]<0,-1.,1.);ox=np.where(k[:,2:]<0,(1-np.abs(k[:,1::-1]))*s,k[:,:2]);ox=np.round(np.clip(ox,-1,1)*127).astype('i1')
il=np.zeros((len(v),20),'u1');il[:,:6]=q.view('u1').reshape(-1,6);il[:,6:10]=U.view('u1').reshape(-1,4);il[:,10:12]=ox.view('u1');il[:,12:16]=bi[order];il[:,16:]=w[order]
f=T+'/e.bin';open(f,'wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_call(['node','enc.mjs',f],cwd=SRC);raw=open(f+'.enc','rb').read()
mt=g['materials'][0];tx=lambda q:pic(g['textures'][q['index']]['source']);al=tx(mt['pbrMetallicRoughness']['baseColorTexture']);mr=tx(mt['pbrMetallicRoughness']['metallicRoughnessTexture']);nm=tx(mt['normalTexture'])
def webp(a,q,size):
    o=io.BytesIO();Image.fromarray(a).convert('RGB').resize(size,Image.LANCZOS).save(o,'WEBP',quality=q,method=6);return o.getvalue()
A=webp(al,62,(2048,2048));N=webp(np.hstack([nm[...,0],255-nm[...,1]]),44,(3072,1536));R=webp(np.hstack([mr[...,1],mr[...,2],mr[...,2]*0]),38,(1728,576))
e=lambda x:base64.b64encode(x).decode();h='data:image/webp;base64,'
json.dump(dict(n=len(v),lod=c.tolist(),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),J=J.round(4).tolist(),D=D.round(4).tolist(),par=PAR,g=e(raw),a=h+e(A),m=h+e(N),r=h+e(R)),open(SRC+f'/../models/{NAME}.json','w'),separators=(',',':'))
print(NAME,'points',len(v),'triangles',(c//3).tolist(),'KB',[len(z)//1024 for z in(raw,A,N,R)],lo,hi)
