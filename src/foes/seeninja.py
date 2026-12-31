import sys,time;from ninja import *;from PIL import Image
F=ctypes.c_float;t=time.time();E=allprims();print(len(P),'pieces',len(E),'prims',len(BN),'bones')
def look(W,H,yaw,pitch,c,half):
    out=np.full((H,W,3),120,np.uint8);best=np.full((H,W),9.,np.float32);lib.env(E.ctypes.data_as(ctypes.c_void_p),len(E))
    for n,(q,_,_) in P.items():
        q.on();o=np.zeros((H,W,3),np.uint8);d=np.zeros((H,W),np.float32);lib.view2(o.ctypes.data_as(ctypes.c_void_p),d.ctypes.data_as(ctypes.c_void_p),W,H,F(yaw),F(pitch),F(c[0]),F(c[1]),F(c[2]),F(half));m=d<best;out[m]=o[m];best[m]=d[m]
    return out
V={'full':(420,860,.4,.03,(0,.95,0),1.0),'back':(420,860,2.75,.05,(0,.95,0),1.0),'side':(420,860,1.6,.03,(0,.95,0),1.0),'head':(700,700,.4,.02,(0,1.68,0),.24),'top':(800,700,.3,.02,(0,1.42,0),.36),'arm':(600,760,1.0,.02,(.3,1.2,0),.4),'gun':(700,420,1.1,.1,(1.0,1.05,.13),.26),'hand':(700,700,1.5,.0,(.43,.93,0),.17),'palm':(700,700,-1.3,.0,(.43,.93,0),.17),'boot':(700,700,.9,.25,(.14,.07,.03),.2),'hoodb':(700,700,2.5,.1,(0,1.68,0),.26),'leg':(520,820,.45,.05,(.08,.5,0),.55)}
Image.fromarray(np.concatenate([look(*V[k]) for k in(sys.argv[1:] or['full','side','back'])],1)).save('/tmp/ninja_'+(sys.argv[1] if len(sys.argv)>1 else 'full')+'.png');print('%.0f'%(time.time()-t))
