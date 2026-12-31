# the far bodies are made by pulling points together, also across the borders of the picture: a triangle whose corners lie in different pieces of it would show scraps of strangers.
# Such a corner is taken anew, in the piece where most of the triangle lies
import numpy as np
from scipy.sparse import coo_matrix
from PIL import Image,ImageDraw
from scipy.sparse.csgraph import connected_components
def mend(I,C,uv):
    """I: all the triangles one after another, C: how many corners each body has (the first is whole), uv: the places in the picture. Gives the corners anew, whose place in space each new point takes, and its place in the picture"""
    n=len(uv);T=I[:C[0]].reshape(-1,3);r=np.concatenate([T[:,0],T[:,1]]);c=np.concatenate([T[:,1],T[:,2]]);isl=connected_components(coo_matrix((np.ones(len(r)),(r,c)),(n,n)),False)[1]
    I=I.copy();Z=1024;im=Image.new('I',(Z,Z));dr=ImageDraw.Draw(im)
    for t in T:dr.polygon([(float(x)*Z,float(y)*Z) for x,y in uv[t]],fill=int(isl[t[0]])+1)
    mp=np.asarray(im);ce=np.clip((uv[T].mean(1)*Z).astype(int),0,Z-1);same=np.zeros(isl.max()+1,int);same[isl[T[:,0]]]=mp[ce[:,1],ce[:,0]]# the left and the right of him share one piece
    new={};src=[];nuv=[]
    for t in range(C[0]//3,len(I)//3):
        q=I[t*3:t*3+3];j=isl[q]
        k=1 if j[1]==j[2] else 0;home=j[k];u=q[k];flat=False
        if j[0]==j[1]==j[2]:# all in one piece, but the piece is bent and others lie in its bay
            if t<(C[0]+C[1])//3:continue
            w=uv[q];m=np.stack([w.mean(0),w[0]+w[1],w[1]+w[2],w[2]+w[0]]);m[1:]/=2;g=np.clip((m*Z).astype(int),0,Z-1);h=mp[g[:,1],g[:,0]];flat=((h!=same[home])&(h>0)).any()
            if not flat:continue
        for a in range(3):
            if j[a]!=home or flat and a!=k:
                key=(int(q[a]),int(u),a if flat else 3)
                if key not in new:new[key]=n+len(src);src.append(int(q[a]));nuv.append(np.clip(uv[u]+([[0,0],[1/1024,0],[0,1/1024]][a] if flat else 0),0,1))
                I[t*3+a]=new[key]
    return I,np.array(src,int),np.array(nuv).reshape(-1,2)
