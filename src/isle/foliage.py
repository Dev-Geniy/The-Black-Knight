# draws the twigs of foliage.html and packs them into ../tx/foliage.webp (colour and shape, 4 by 4 tiles) and ../tx/foliage_n.webp (which way the leaves look)
# python3 foliage.py   (needs node with playwright, numpy, pillow)
import subprocess,os,io,json,base64,tempfile,sys
import numpy as np
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));T=512
js='''const {chromium}=require('playwright'),fs=require('fs'),D=process.argv[2],O=process.argv[3];(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>{console.error(String(e.stack||e));process.exit(1)});p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.route('http://x/**',r=>{const f=r.request().url().slice(9);r.fulfill({path:f==='three.module.js'?D+'/../node_modules/three/build/three.module.js':D+'/foliage.html',contentType:f.endsWith('.js')?'text/javascript':'text/html'})});await p.goto('http://x/foliage.html');await p.waitForFunction(()=>window.ready);for(let i=0;i<16;i++){const a=await p.evaluate(i=>bake(i),i);a.forEach((s,k)=>fs.writeFileSync(O+'/'+i+'_'+k+'.png',Buffer.from(s,'base64')))}await b.close()})()'''
o=tempfile.mkdtemp();open(o+'/b.js','w').write(js);subprocess.check_call(['node',o+'/b.js',D,o])
rd=lambda i,k:np.asarray(Image.open(f'{o}/{i}_{k}.png').convert('RGBA'),np.float32)/255
def blur(a,r):
    z=max(1,int(r//4));h,w=a.shape;q=Image.fromarray(a.astype(np.float32),'F').resize((w//z,h//z),Image.BOX)
    x=np.asarray(q);k=np.exp(-.5*(np.arange(-12,13)/max(.6,r/z))**2);k/=k.sum()
    x=np.apply_along_axis(lambda v:np.convolve(np.pad(v,12,'edge'),k,'valid'),0,x);x=np.apply_along_axis(lambda v:np.convolve(np.pad(v,12,'edge'),k,'valid'),1,x)
    return np.asarray(Image.fromarray(x.astype(np.float32),'F').resize((w,h),Image.BILINEAR))
half=lambda a:(a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2])/4
def spread(c,a):
    # the colour of the leaves runs out under the holes, so that small copies of the picture keep it
    r=c*(a>.5)[...,None];w=(a>.5).astype(np.float32);R=r.copy();done=w>0
    for s in(1,2,4,8,16,40):
        b=blur(w,s);n=(~done)&(b>.01)
        for k in range(3):R[...,k]=np.where(n,blur(r[...,k],s)/np.maximum(b,1e-3),R[...,k])
        done|=n
    m=r.sum((0,1))/w.sum();return np.where(done[...,None],R,m)
A=[];B=[]
for i in range(16):
    c,n,d=rd(i,0),rd(i,1),rd(i,2)[...,0];a=c[...,3];d=np.where(a>.5,d,0)
    # shade between the leaves: what lies deeper than its neighbours gets less sky
    w=(a>.5).astype(np.float32);ao=np.ones_like(d)
    for r,k in((5,5.),(22,3.2)):ao*=1-np.clip((blur(d,r)/np.maximum(blur(w,r),.05)-d)*k,0,.5)*np.clip(blur(w,r)*1.6-.25,0,1)
    rgb=c[...,:3]/np.maximum(a,1e-3)[...,None]*ao[...,None];al=half(a);A.append(np.dstack([spread(half(np.clip(rgb,0,1)*a[...,None])/np.maximum(al,1e-3)[...,None],al),al]))
    nn=n[...,:3]/np.maximum(n[...,3:],1e-3);nl=half(nn*a[...,None])/np.maximum(al,1e-3)[...,None];B.append(np.where((al>.4)[...,None],nl,np.array([.5,.5,1.])))
    print(i,'cover %.2f'%al.mean(),'colour',np.round((A[-1][...,:3]*al[...,None]).sum((0,1))/al.sum(),2))
join=lambda L:np.concatenate([np.concatenate(L[k:k+4],1) for k in(0,4,8,12)],0)
im=Image.fromarray((np.clip(join(A),0,1)*255+.5).astype(np.uint8),'RGBA');im.save(D+'/../tx/foliage.webp',quality=80,alpha_quality=80,method=6,exact=True)
nm=Image.fromarray((np.clip(join(B),0,1)*255+.5).astype(np.uint8),'RGB').resize((1024,1024),Image.BOX);nm.save(D+'/../tx/foliage_n.webp',quality=78,method=6)
if len(sys.argv)>1:b=Image.new('RGBA',im.size,(150,175,215,255));b.alpha_composite(im);b.convert('RGB').save(sys.argv[1],quality=88)
print([os.path.getsize(D+'/../tx/'+f) for f in('foliage.webp','foliage_n.webp')])
