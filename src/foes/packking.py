# python3 packking.py  -> king.json, sewn into the game;  python3 packking.py hd -> ../../king_hd.bin, loaded later by strong computers
import numpy as np,base64,json,os,subprocess,io,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
HD='hd' in sys.argv;K='h' if HD else 'k';os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));z=np.load(f'foes/{K}raw.npz');v=z['v'].astype('f4')
T=z['t'];nr=int(z['rime']);mt=T[:-nr].reshape(-1);rt=T[-nr:].reshape(-1);tmp=f'/tmp/{K}w.bin'
def lod(t):open(tmp,'wb').write(np.array([len(v),t.size],'u4').tobytes()+v.tobytes()+t.astype('u4').tobytes());subprocess.check_output(['node','foes/../lod.mjs',tmp]);l=np.fromfile(tmp+'.lod','u4');return l[:3].copy(),l[3:]
c0,l0=lod(mt);mid=l0[c0[0]:c0[0]+c0[1]];far=l0[c0[0]+c0[1]:]
# bodies: the full one, frost, (for hd: a middle one for looking from afar), a light one for shadows
parts=[mt,rt,mid,far] if HD else [mt,rt,mid];idx=np.concatenate(parts);c=[p.size for p in parts]
u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));it='<u4' if HD else '<u2';assert HD or len(order)<65536;idx=re[idx].astype(it);v=v[order];lo=v.min(0);hi=v.max(0)
il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(z['uv'][order],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(z['ox'][order],-1,1)*127).astype('i1').view('u1');il[:,12:16]=z['b'][order];il[:,16:]=z['w'][order]
tmp=f'/tmp/{K}e.bin';open(tmp,'wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tmp,str(np.dtype(it).itemsize)]);raw=open(tmp+'.enc','rb').read()
def webp(im,q,size=None):im=im.resize(size,Image.LANCZOS) if size and im.size!=size else im;b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6 if not HD else 4);return b.getvalue()
def panels(k,s):# side by side pictures are made smaller one by one, so that they do not run into each other
    im=Image.open(f'foes/{K}_{k}.png');n=im.width//im.height;h=im.height;o=Image.new('L',(s*n,s));[o.paste(im.crop((i*h,0,i*h+h,h)).resize((s,s),Image.LANCZOS),(i*s,0)) for i in range(n)];return o
from king import MARK
base=dict(line={k:v.round(4).tolist() for k,v in MARK.items()},n=len(v),lod=[int(x) for x in c],lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],names=z['names'].tolist(),J=np.round(z['J'],4).tolist())
if HD:
    import cv2
    # fine grain and hair scratches of worked steel, repeats without a seam: two pictures, the slopes along x and y
    n=512;r=np.random.default_rng(5);w=lambda s,a:a*cv2.GaussianBlur(np.tile(r.standard_normal((n,n)),(3,3)),(0,0),s)[n:2*n,n:2*n]*s;H=w(.7,.20)+w(1.6,.22)+w(5,.22);L=np.zeros((n*3,n*3),np.float32)
    for i in range(210):
        x,y=r.uniform(0,n,2);a=r.normal(.5,.5) if i%3 else r.uniform(0,3.14);l=r.uniform(20,190);bend=r.normal(0,.12);p=np.array([[x+np.cos(a+bend*t)*l*t,y+np.sin(a+bend*t)*l*t] for t in np.linspace(0,1,9)]);g=np.zeros_like(L)
        for ox in(0,n,2*n):
            for oy in(0,n,2*n):cv2.polylines(g,[np.round((p+[ox,oy])*16).astype(np.int32)],False,float(r.uniform(.25,1)),1,cv2.LINE_AA,4)
        L=np.maximum(L,g)
    H=H-1.5*L[n:2*n,n:2*n];dx=(np.roll(H,-1,1)-np.roll(H,1,1))*.42;dy=(np.roll(H,-1,0)-np.roll(H,1,0))*.42;q=1/np.sqrt(1+dx*dx+dy*dy);D=Image.fromarray((np.hstack([-dx*q,-dy*q])*127.5+128).clip(0,255).astype(np.uint8))
    files=dict(g=raw,a=webp(Image.open('foes/h_a.png'),80),m=webp(Image.open('foes/h_n.png'),58),r=webp(panels('r',2048),62),d=webp(D,82));o=0;at={}
    for k,x in files.items():at[k]=[o,len(x)];o+=len(x)
    base['at']=at;h=json.dumps(base,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open('../king_hd.bin','wb').write(np.array([len(h)],'<u4').tobytes()+h+b''.join(files.values()));import hashlib;open('khdver.js','w').write("export const HDV='%s';\n"%hashlib.md5(open('../king_hd.bin','rb').read()).hexdigest()[:10]);print('hd',len(v),[x//3 for x in c],{k:len(x)//1024 for k,x in files.items()},(o+len(h))//1024,'KB')
else:
    e=lambda x:base64.b64encode(x).decode();w='data:image/webp;base64,';A,N,R=webp(Image.open('foes/k_a.png'),78,(2048,2048)),webp(panels('n',2048),62),webp(panels('r',1024),60)
    json.dump(dict(base,g=e(raw),cape=w+e(open('foes/kcape.webp','rb').read()),tab=w+e(open('foes/ktab.webp','rb').read()),a=w+e(A),m=w+e(N),r=w+e(R)),open('foes/king.json','w'),separators=(',',':'));print(len(v),[x//3 for x in c],'geo',len(raw)//1024,'a',len(A)//1024,'n',len(N)//1024,'r',len(R)//1024)
