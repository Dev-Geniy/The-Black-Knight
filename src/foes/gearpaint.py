# the pictures of what the hired women wear (gear.py): one sheet for all three. Leather with stitches, wool, linen, steel. The colours are light and even, each piece has its own tint
# python3 gearpaint.py -> ../tx/mercgear.webp (colour), mercgear_n.webp (relief), mercgear_r.webp (g: how rough, b: metal)
import numpy as np,os;from PIL import Image;from scipy.ndimage import gaussian_filter as G
S=1024;H=np.zeros((S,S));C=np.zeros((S,S,3));RG=np.full((S,S),.7);ME=np.zeros((S,S));rs=np.random.RandomState(4)
# where a piece of the sheet lies: x, y, width, height
T=dict(strip=(0,0,256,512),belt=(256,0,128,512),cord=(384,0,64,512),trim=(448,0,64,512),leather=(512,0,512,512),wool=(0,512,256,256),linen=(256,512,256,256),hide=(512,512,256,256),steel=(768,512,256,256),scale=(0,768,128,128),fur=(128,768,128,256),sole=(256,768,256,256),knot=(512,768,256,256),sheet=(768,768,256,256))
def noise(h,w,s,ax=1.,seed=0):# even noise that joins at its edges; ax: stretched along the length
    r=np.random.RandomState(seed);a=G(r.randn(h,w),(s*ax,s),mode='wrap');return a/a.std()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def put(n,h,c,r,m=0.):
    x,y,w,k=T[n];H[y:y+k,x:x+w]=h;C[y:y+k,x:x+w]=c if np.ndim(c)==3 else np.asarray(c)[...,None]*np.ones(3);RG[y:y+k,x:x+w]=r;ME[y:y+k,x:x+w]=m
def grid(n):x,y,w,k=T[n];return np.meshgrid((np.arange(w)+.5)/w,(np.arange(k)+.5)/k)
def grain(w,k,seed):# hide: small cells with creases between them, scuffs, darker hollows
    a=noise(k,w,1.3,1,seed);b=noise(k,w,3.2,1,seed+1);c=noise(k,w,18,1.6,seed+2);d=noise(k,w,1.0,9,seed+3);cr=np.exp(-(b/.16)**2);sc=sm(1.5,2.3,d);f=noise(k,w,40,1,seed+4);cz=np.exp(-(noise(k,w,14,.45,seed+5)/.035)**2)
    h=.10*a+.10*b-.32*cr+.25*c-.18*sc-.5*cz;v=.70+.035*a+.035*c+.035*f-.12*cr*.6+.13*sc-.14*cz;return h,v,np.clip(.62-.04*c+.10*cr+.06*sc,.3,.95)
def stitch(U,V,x0,n,wd,off=0.):# a thread that goes in and out along a line
    p=(V*n+off)%1;d=np.abs(U-x0-(p-.5)*wd*.5)/wd;return np.clip(1.25-(d*1.25)**2,0,1)*sm(.10,.20,p)*sm(.90,.80,p),np.clip(1.3-d*.8,0,1)
warm=lambda v,k=(1.,.965,.92):np.stack([np.clip(v*x,0,1) for x in k],-1)
# a strip of the skirt: a bevelled edge worn light, a line pressed beside it, stitches, folds across where it bends
U,V=grid('strip');h,v,r=grain(256,512,10);e=np.minimum(U,1-U)*256;ew=sm(9,1,e+2*noise(512,256,5,3,20));h+=-7*sm(9,0,e)-1.6*np.exp(-((e-34)/2.6)**2);v+=.16*ew*(.6+.4*(noise(512,256,4,3,21)>0))-.13*np.exp(-((e-34)/3.)**2)-.10*sm(26,8,e)*(1-ew)
for x0 in(20/256,236/256):
    s,g=stitch(U,V,x0,26,5/256);h+=2.4*s-1.3*(g-s).clip(0);v=v*(1-.35*(g-s).clip(0)*(s<.1));v=v*(1-s)+(.86+.08*noise(512,256,1.5,1,22))*s
for y0,a in((.30,.6),(.55,.8),(.62,.4)):q=np.exp(-((V-y0-.012*noise(512,256,40,.3,23))/.0045)**2)*a*(.5+.5*np.sin(U*3.14));h-=2.2*q;v-=.10*q
put('strip',h,warm(v),r)
# a strap: two lines of stitches, holes are left to the buckles
U,V=grid('belt');h,v,r=grain(128,512,30);e=np.minimum(U,1-U)*128;ew=sm(7,1,e+1.5*noise(512,128,4,3,31));h+=-6*sm(7,0,e)+1.2*np.cos((U-.5)*3.14);v+=.15*ew-.10*sm(20,7,e)*(1-ew)
for x0 in(15/128,113/128):s,g=stitch(U,V,x0,28,4/128);h+=2.2*s-1.2*(g-s).clip(0);v=v*(1-.35*(g-s).clip(0)*(s<.1));v=v*(1-s)+.86*s
put('belt',h,warm(v),r)
# a twisted cord, and the edge of a hem: rolled leather held by slanted thread
U,V=grid('cord');q=(V*32+U*1.2)%1;rd=np.sqrt(np.clip(1-((U-.5)*2)**2,0,1));h=6*rd+3.2*np.sin(q*3.14)**.6+.3*noise(512,64,1.2,2,40);v=.40+.40*np.sin(q*3.14)**.7+.05*noise(512,64,2,1,41);put('cord',h,warm(v),.85)
U,V=grid('trim');rd=np.sqrt(np.clip(1-((U-.5)*2)**2,0,1));h,v,r=grain(64,512,44);q=(V*24+U*.55)%1;s=sm(.34,.40,q)*sm(.62,.56,q);h+=6*rd+2.0*s;v=v*(1-s)+.88*s;v-=.10*np.exp(-((q-.30)/.05)**2);put('trim',h,warm(v),r)
U,V=grid('leather');h,v,r=grain(512,512,50);put('leather',h,warm(v),r)
# wool, knitted: columns of small loops, fluff; linen: threads over and under, some thicker
U,V=grid('wool');nx,ny=16,20;x=(U*nx)%1-.5;y=(V*ny+np.abs(x)*1.5)%1;lp=np.exp(-((np.abs(x)-.24)/.17)**2)*(.45+.55*np.sin(y*3.14)**.8);h=6.*lp+.55*noise(256,256,1.0,1,60)+.8*noise(256,256,6,1,61);v=.47+.36*lp+.045*noise(256,256,1.0,1,62)+.04*noise(256,256,9,1,63);put('wool',h,warm(v,(1.,.97,.91)),.95)
U,V=grid('linen');n=44;tx=1+.25*noise(256,256,2,12,70);ty=1+.25*noise(256,256,12,1/6,71);a=np.sin(U*n*np.pi)**2*tx;b=np.sin(V*n*np.pi)**2*ty;ck=(np.floor(U*n)+np.floor(V*n))%2;q=np.where(ck>0,a*.7+b*.3,b*.7+a*.3);h=2.6*q+.8*noise(256,256,9,.6,72);v=.50+.27*q+.05*noise(256,256,14,1,73)-.05*sm(1.,2.,noise(256,256,10,1,74))+.02*noise(256,256,1,1,75);put('linen',h,warm(v,(1.,.965,.89)),.93)
# rough hide, the flesh side; brushed steel with dents; a picture of hair for pelts
h,v,r=grain(256,256,80);n1=noise(256,256,1,2.5,81);put('hide',h*.5+.35*n1,warm(.68+.05*n1+(v-.7)*.6,(1.,.95,.87)),.92)
n1=noise(256,256,.8,14,90);n2=noise(256,256,14,1,91);sc=sm(2.2,2.8,noise(256,256,.8,20,92));dt=sm(1.4,2.2,noise(256,256,5,1,93));put('steel',.25*n1+1.6*n2-.9*sc-1.6*dt,np.stack([.70+.035*n1+.04*n2-.10*sc-.12*dt]*3,-1)*np.array([.985,.995,1.02]),np.clip(.36+.05*n1+.05*n2+.22*dt+.1*sc,.2,.9),1.)
U,V=grid('scale');X=(U-.5)*2;e=1-np.sqrt((X/1.0)**2+np.clip((V-.35)/.63,0,9)**2);rg=np.exp(-(X/.13)**2)*sm(1.,.7,V);n1=noise(128,128,.8,2.2,95);n2=noise(128,128,6,1,96);n3=noise(128,128,14,1,97);rim=np.exp(-((e-.06)/.05)**2);put('scale',6*np.sqrt(np.clip(e*2.2,0,1))+2.6*rg+.18*n1+1.5*n2,np.stack([.60+.26*rim+.10*rg-.30*sm(.30,.0,V)+.012*n1+.035*n2+.05*n3]*3,-1)*np.array([1.03,.99,.90]),np.clip(.40-.12*rim+.06*n2+.05*n3,.2,.9),1.)
n1=noise(256,128,.9,22,97);n2=noise(256,128,5,3,98);put('fur',2.2*n1+1.5*n2,warm(.55+.13*n1+.08*n2,(1.,.93,.84)),.95)
# the sole: layers of leather seen from the side, nails under it
U,V=grid('sole');ly=np.sin(V*3*2*np.pi)**2;n1=noise(256,256,3,.25,99);put('sole',2.5*ly+.5*n1,warm(.42+.16*ly+.04*n1),.85)
# a band with a woven knot, raised
U,V=grid('knot');u=(U-.5)*2;n=4;a1=np.sin(V*n*np.pi*2)*.52;a2=-a1;w=.17;d1=np.abs(u-a1);d2=np.abs(u-a2);ov=np.sin(V*n*np.pi*2+np.pi/2)>0;k1=np.sqrt(np.clip(1-(d1/w)**2,0,1));k2=np.sqrt(np.clip(1-(d2/w)**2,0,1));q=np.where(ov,np.maximum(k1,k2*.72*(k1<=0)),np.maximum(k2,k1*.72*(k2<=0)));e=np.minimum(U,1-U)*256;bd=np.exp(-((e-14)/6)**2);n1=noise(256,256,.8,10,101);z=np.maximum(q,bd);put('knot',7*z+.25*n1,np.stack([.40+.42*z+.03*n1]*3,-1)*np.array([1.01,1.,.97]),np.clip(.52-.18*z+.04*n1,.2,.9),1.)
# a sheet of hide with a hem: the cloth before and behind
U,V=grid('sheet');h,v,r=grain(256,256,110);n2=noise(256,256,26,1.6,111);e=np.minimum(np.minimum(U,1-U),1-V)*256;h=h*.6-4*sm(6,0,e)+2.5*n2;v=.70+(v-.7)*.7+.06*n2+.12*sm(7,1,e)-.10*sm(24,7,e)*(1-sm(7,1,e))
for x0 in(15/256,241/256):s,g=stitch(U,V,x0,18,5/256);h+=2.4*s-1.2*(g-s).clip(0);v=v*(1-s)+.9*s
s,g=stitch(V,U,241/256,18,5/256);h+=2.4*s-1.2*(g-s).clip(0);v=v*(1-s)+.9*s;put('sheet',h,warm(v,(1.,.95,.86)),.88)
if __name__=='__main__':
    N=np.zeros((S,S,3));
    for x,y,w,k in T.values():
        q=H[y:y+k,x:x+w];gx=(np.roll(q,-1,1)-np.roll(q,1,1))*.5;gy=(np.roll(q,-1,0)-np.roll(q,1,0))*.5;gx[:,[0,-1]]=0;gy[[0,-1]]*=0;n=np.stack([-gx*.55,gy*.55,np.ones_like(gx)],-1);N[y:y+k,x:x+w]=n/np.linalg.norm(n,axis=-1,keepdims=True)
    q=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8));O=os.path.dirname(os.path.abspath(__file__))+'/../tx/'
    q(C).save(O+'mercgear.webp','WEBP',quality=84,method=6);q(N*.5+.5).save(O+'mercgear_n.webp','WEBP',quality=80,method=6);q(np.stack([np.ones((S,S)),RG,ME],-1)).save(O+'mercgear_r.webp','WEBP',quality=60,method=6)
    for n in('','_n','_r'):print(n,os.path.getsize(O+'mercgear%s.webp'%n)//1024,'KB')
    q(np.concatenate([C,N*.5+.5],1)).save('/tmp/gp.png')
