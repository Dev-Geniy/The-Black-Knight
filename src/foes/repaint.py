# the painted faces alone, without baking the bodies again: python3 repaint.py [names]
import sys,json,numpy as np;from PIL import Image;import mercs,facepaint as FP,people
FP.SOFT=True
for n,t in(('m_axe',0xc49878),('m_shield',0xd3aa90),('m_spear',0xa8714c)):
    if sys.argv[1:] and n not in sys.argv[1:]:continue
    Z=dict(people.LIVZ);Z.update(mercs.FACES[n]);a_=FP.paint(Z,t);c_=np.clip(a_[...,:3],0,1);c_=np.where(c_<=.0031308,c_*12.92,1.055*np.maximum(c_,1e-6)**(1/2.4)-.055);Image.fromarray((np.concatenate([c_,a_[...,3:4]],-1)*255+.5).astype(np.uint8),'RGBA').save('raw/'+n+'_f.png')
    q=json.load(open('raw/'+n+'_f.json'));q.update(a=round(.0134*Z['ew'],5),op=Z['open'],tilt=Z.get('tilt',.0014));json.dump(q,open('raw/'+n+'_f.json','w'))
