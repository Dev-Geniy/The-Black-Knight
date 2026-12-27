import sys,time,os;
if os.environ.get('WHO')=='consort':from consort import *
else:from lady import *
from PIL import Image
F=ctypes.c_float;t=time.time();E=allprims();ONLY=os.environ.get('ONLY','').split();print(len(P),'pieces',len(E),'prims',len(BN),'bones')
def look(W,H,yaw,pitch,c,half):
    out=np.full((H,W,3),120,np.uint8);best=np.full((H,W),9.,np.float32);lib.env(E.ctypes.data_as(ctypes.c_void_p),len(E))
    cc=np.array(c,float)
    for n,(q,_,_) in P.items():
        if ONLY and n not in ONLY:continue
        if not any(abs((lambda o:o[1]-cc[1])(-(e['M'].reshape(3,4)[:,:3].T@e['M'].reshape(3,4)[:,3])))<half*1.15+.03 for e in q.P):continue
        q.on();o=np.zeros((H,W,3),np.uint8);d=np.zeros((H,W),np.float32);lib.view2(o.ctypes.data_as(ctypes.c_void_p),d.ctypes.data_as(ctypes.c_void_p),W,H,F(yaw),F(pitch),F(c[0]),F(c[1]),F(c[2]),F(half));m=d<best;out[m]=o[m];best[m]=d[m]
    return out
V={'arm':(700,520,.75,.1,(.14,1.36,0),.17),'eye':(520,520,.15,.02,(.02,1.62,0),.055),'eyes':(520,520,.9,.02,(.02,1.62,0),.055),'lip':(520,520,.1,0,(0,1.56,0),.04),'full':(480,900,.4,.03,(0,.88,0),.96),'back':(480,900,2.75,.05,(0,.88,0),.96),'side':(480,900,1.6,.03,(0,.88,0),.96),'front':(480,900,0,.03,(0,.88,0),.96),'head':(520,520,.4,.02,(0,1.62,0),.17),'headf':(520,520,0,.0,(0,1.62,0),.17),'heads':(520,520,1.5,.0,(0,1.62,0),.17),'top':(520,520,.3,.02,(0,1.36,0),.3),'topb':(520,520,2.8,.02,(0,1.36,0),.3),'arm':(600,760,1.0,.02,(.3,1.05,0),.36),'mid':(520,520,.3,.02,(0,.95,0),.3),'midb':(520,520,2.8,.02,(0,.95,0),.3),'leg':(520,820,.45,.05,(.08,.4,0),.45),'legb':(520,820,2.8,.05,(.0,.4,0),.45),'legs':(520,820,1.57,.05,(.0,.4,0),.45),'legf':(520,820,0,.05,(.0,.4,0),.45)}
Image.fromarray(np.concatenate([look(*V[k]) for k in(sys.argv[1:] or['full','side','back'])],1)).save('/tmp/lady_'+(sys.argv[1] if len(sys.argv)>1 else 'full')+'.png');print('%.0f'%(time.time()-t))
