# the painted faces alone, without baking the bodies again: python3 repaint.py [names]
import sys,json,numpy as np;from PIL import Image;import mercs,heads
for n,t in(('m_axe',0xc49878),('m_shield',0xd3aa90),('m_spear',0xa8714c)):
    if sys.argv[1:] and n not in sys.argv[1:]:continue
    a_,e_,_=heads.picture(mercs.FACES[n]['human'],t);c_=np.clip(a_[...,:3],0,1);c_=np.where(c_<=.0031308,c_*12.92,1.055*np.maximum(c_,1e-6)**(1/2.4)-.055);Image.fromarray((np.concatenate([c_,a_[...,3:4]],-1)*255+.5).astype(np.uint8),'RGBA').save('raw/'+n+'_f.png')
    q=json.load(open('raw/'+n+'_f.json'));q.update({k:round(e_[k],5) for k in('a','op','tilt','low')});r=heads.rgb(mercs.FACES[n]['human'].get('skin',t))*heads.A(1.03,1.02,1.03)*255;q['lid']=(int(r[0])<<16)+(int(r[1])<<8)+int(r[2]);json.dump(q,open('raw/'+n+'_f.json','w'))
