import sys,time;from clay import *;from PIL import Image
def sheet(figs,out,H=620,W=330,views=((.5,.05),(3.6,.05))):
    im=[]
    for f,c,h in figs:
        for y,p in views:im.append(f.view(W,H,y,p,c,h))
    Image.fromarray(np.concatenate(im,1)).save(out)
