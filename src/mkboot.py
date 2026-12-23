# pictures of the loading screen: the king cut out of the dark, and the same king lit by his burning blade
import cv2,numpy as np
from PIL import Image
import json
im=np.array(Image.open('boot_king.src.webp').convert('RGB'));wh=np.array(Image.open('/tmp/bootwhite.png').convert('RGB')).astype(np.float32);H,W=im.shape[:2]
bg=wh[4,4].mean();a=np.clip(1-(wh.mean(2)-im.mean(2))/bg,0,1);a=np.clip((a-.06)/.86,0,1)
# the red-hot blade: its outline is taken from the game
X0,Y0,HW,HH=200,680,320,720;P=np.array(json.load(open('/tmp/blade.json')),np.float32);P[P[:,1]<780,1]=684;ss=4;q=np.zeros((HH*ss,HW*ss),np.uint8);cv2.fillPoly(q,[np.round((P-[X0,Y0])*ss).astype(np.int32)],255);k=cv2.resize(q,(HW,HH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
core=im[Y0:Y0+HH,X0:X0+HW].max(2).astype(np.float32)/255;xx=np.abs(np.arange(HW)-(360-X0))[None]/22.;t=np.clip(.55+.55*np.exp(-(xx*2.6)**2)+.5*(core-.3),0,1.25)
rng=np.random.default_rng(3);nz=cv2.GaussianBlur(cv2.resize(rng.random((90,40)).astype(np.float32),(HW,HH),interpolation=cv2.INTER_CUBIC),(0,0),3)-.5;t=t+nz*.5*np.exp(-(xx*2)**2)
col=np.dstack([np.clip(.55+t*.6,0,1),np.clip((t-.35)*.95,0,1)**1.3,np.clip((t-.85)*1.3,0,1)]);halo=sum(w*cv2.GaussianBlur(k,(0,0),s) for w,s in((.5,9),(.45,24)));al=np.maximum(k,np.clip(halo*.85,0,1)*.9)
rgb=col*k[...,None]+np.array([1.,.32,.06])*(1-k[...,None]);Image.fromarray((np.dstack([rgb,al]).clip(0,1)*255).astype(np.uint8)).save('boot_hot.webp',quality=86,alpha_quality=88,method=6)
rgba=np.dstack([im,(a*255).astype(np.uint8)]);Image.fromarray(rgba).save('boot_king.webp',quality=84,alpha_quality=80,method=6)
# light of the blade: falls off with the distance from it, faces show by their own relief
hot=np.array(Image.open('boot_hot.webp').convert('RGBA'));f=np.zeros((H,W),np.float32);x0,y0=X0,Y0;ha=(hot[...,3]>150).astype(np.float32);f[y0:y0+720,x0:x0+320]=ha[:H-y0]
g=sum(w*cv2.GaussianBlur(f,(0,0),s) for w,s in((.5,18),(1.1,55),(2.2,150)));g/=g.max()
lum=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype(np.float32)/255;rel=np.clip(lum*2.1,0,1)**.8
e=rel*g**.8*a*(1-cv2.GaussianBlur(f,(0,0),1.5));out=np.dstack([np.clip(e*1.75,0,1),np.clip(e*1.75,0,1)**1.55*.62,np.clip(e*1.75,0,1)**2.6*.3])
al=out.max(2);Image.fromarray(np.dstack([np.clip(out/np.maximum(al,.004)[...,None],0,1)*255,al*255]).astype(np.uint8)).resize((540,1050),Image.LANCZOS).save('boot_glow.webp',quality=60,alpha_quality=70,method=6)
bg=np.zeros((H,W,3),np.float32)+np.array([190,70,20]);Image.fromarray(np.hstack([(bg*(1-a[...,None])+im*a[...,None]).astype(np.uint8),(out*255).astype(np.uint8)])).save('/tmp/mk.png')
