import sys;from models import *;from look import *
names=sys.argv[2:];t=time.time();im=[]
for n in names:
    f=ALL[n]();c=(0,.95,0);h=1.05
    if n in('shaman','boss','ram','shield','flyer','troll','queen'):h=1.2;c=(0,1.02,0)
    if n in('raven','sandk'):h=1.2;c=(0,1.05,.0)
    if n=='hound':h=.8;c=(0,.65,0)
    for y in(.5,3.6):im.append(f.view(int(sys.argv[1]),int(int(sys.argv[1])*1.75),y,.06,c,h))
W=im[0].shape[1];k=6;rows=[np.concatenate(im[i:i+k]+[np.zeros_like(im[0])]*(k-len(im[i:i+k])),1) for i in range(0,len(im),k)];Image.fromarray(np.concatenate(rows,0)).save('/tmp/see.png');print(time.time()-t)
