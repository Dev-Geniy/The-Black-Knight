# pictures of the loading screen: the king cut out of the dark, and the same king lit by his burning blade
import cv2,numpy as np
from PIL import Image
im=np.array(Image.open('boot_king.src.webp').convert('RGB'));H,W=im.shape[:2]
L=im.max(2);m=cv2.morphologyEx((cv2.GaussianBlur(L,(0,0),1.2)>9).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
ff=np.zeros((H+2,W+2),np.uint8);p=cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0);q=p.copy();mk=np.zeros((H+4,W+4),np.uint8);cv2.floodFill(q,mk,(0,0),2);sil=(q[1:-1,1:-1]!=2).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(sil);sil=np.isin(lab,[i for i in range(1,n) if st[i,4]>500]).astype(np.uint8)
a=cv2.GaussianBlur(sil.astype(np.float32),(0,0),1.1);a=np.clip((a-.35)/.5,0,1)
rgba=np.dstack([im,(a*255).astype(np.uint8)]);Image.fromarray(rgba).save('boot_king.webp',quality=84,alpha_quality=80,method=6)
# light of the blade: falls off with the distance from it, faces show by their own relief
hot=np.array(Image.open('boot_hot.webp').convert('RGBA'));f=np.zeros((H,W),np.float32);x0,y0=round(.2778*W),round(.3714*H);ha=(hot[...,3]>150).astype(np.float32);f[y0:y0+880,x0:x0+320]=ha[:H-y0]
g=sum(w*cv2.GaussianBlur(f,(0,0),s) for w,s in((.5,18),(1.1,55),(2.2,150)));g/=g.max()
lum=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype(np.float32)/255;rel=np.clip(lum*2.1,0,1)**.8
e=rel*g**.8*a*(1-cv2.GaussianBlur(f,(0,0),1.5));out=np.dstack([np.clip(e*1.75,0,1),np.clip(e*1.75,0,1)**1.55*.62,np.clip(e*1.75,0,1)**2.6*.3])
al=out.max(2);Image.fromarray(np.dstack([np.clip(out/np.maximum(al,.004)[...,None],0,1)*255,al*255]).astype(np.uint8)).resize((540,1050),Image.LANCZOS).save('boot_glow.webp',quality=60,alpha_quality=70,method=6)
bg=np.zeros((H,W,3),np.float32)+np.array([190,70,20]);Image.fromarray(np.hstack([(bg*(1-a[...,None])+im*a[...,None]).astype(np.uint8),(out*255).astype(np.uint8)])).save('/tmp/mk.png')
