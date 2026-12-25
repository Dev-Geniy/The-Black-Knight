import sys,time;from king import *;from PIL import Image
t=time.time();f=Fig(1)
for n,(q,_,_) in P.items():
    m={v:k for k,v in q.L.items()}
    for p in q.P:
        c=p.copy();f.P.append(c)
print(len(P),'pieces',sum(len(q.P) for q,_,_ in P.values()),'prims');E=allprims()
# a look at all of them: each piece traced on its own, the nearest wins
F=ctypes.c_float
def look(W,H,yaw,pitch,c,half,only=None):
    if 'snow' not in sys.argv:only=[n for n in P if n not in('mantle','rime')]
    out=np.full((H,W,3),120,np.uint8);best=np.full((H,W),9.,np.float32)
    lib.env(E.ctypes.data_as(ctypes.c_void_p),len(E))
    for n,(q,_,_) in P.items():
        if only and not any(n.startswith(o) for o in only):continue
        q.on();o=np.zeros((H,W,3),np.uint8);d=np.zeros((H,W),np.float32);lib.view2(o.ctypes.data_as(ctypes.c_void_p),d.ctypes.data_as(ctypes.c_void_p),W,H,F(yaw),F(pitch),F(c[0]),F(c[1]),F(c[2]),F(half));m=d<best;out[m]=o[m];best[m]=d[m]
    return out
if __name__=='__main__' and len(sys.argv)<2:
    a=[look(520,900,.5,.03,(0,1.12,0),1.16),look(520,900,1.75,.05,(0,1.12,0),1.16),look(700,900,.4,.02,(0,1.42,0),.5)];Image.fromarray(np.concatenate(a,1)).save('/tmp/king.png');print(time.time()-t)
if len(sys.argv)>1:
    V={'full':(420,800,.35,.02,(0,1.1,0),1.22),'back':(420,800,2.75,.03,(0,1.1,0),1.22),'top':(800,800,.3,.02,(0,1.62,0),.42),'head':(620,820,.25,.0,(0,1.92,.0),.36),'arm':(600,820,.9,.02,(.3,1.35,0),.42),'leg':(520,820,.35,.02,(.08,.55,0),.6),'sword':(300,820,.3,.02,(1.25,.95,0),.75),'sh':(620,620,.95,.12,(.24,1.62,0),.24),'hd':(560,620,.25,.02,(0,1.83,0),.17),'ch':(620,620,.2,.02,(0,1.45,0),.2),'hilt':(800,700,.25,.02,(1.25,.45,0),.27)}
    for k in [a for a in sys.argv[1:] if a!='snow']:Image.fromarray(look(*V[k])).save(f'/tmp/k_{k}.png');print(k,time.time()-t)
