import sys;sys.argv=['x','snow'];import king;import props;from props import *;from PIL import Image
F=ctypes.c_float;O=[]
for n in P:
    q=P[n][0];q.on();lib.env(None,0);tall=1.75 if n=='horned' else 1
    for yaw in((.45,1.3) if 'skull' in n or n=='horned' else (.5,)):
        o=np.zeros((330,330,3),np.uint8);d=np.zeros((330,330),np.float32);lib.view2(o.ctypes.data_as(ctypes.c_void_p),d.ctypes.data_as(ctypes.c_void_p),330,330,F(yaw),F(.12),F(0),F(.85 if tall>1 else .5),F(0),F(1.0 if tall>1 else .72));O.append(o)
r=5
while len(O)%r:O.append(O[0]*0)
Image.fromarray(np.concatenate([np.concatenate(O[i:i+r],1) for i in range(0,len(O),r)])).save('/tmp/props.png')
