from shape import *
b=GN.index('body');f=np.array([x for x,g_ in zip(F,G) if g_==b]);ft=np.array([x for x,g_ in zip(FT,G) if g_==b]);n=13380
# islands of the picture
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components
m=len(UV);e=np.stack([ft,np.roll(ft,-1,1)],-1).reshape(-1,2);_,lab=connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)),False);fl=lab[ft[:,0]]
isl={}
for l in np.unique(fl):
    q=fl==l;u=UV[ft[q]].reshape(-1,2);isl[l]=(q.sum(),u.min(0).round(3),u.max(0).round(3),P[f[q]].reshape(-1,3).mean(0).round(3))
if __name__=='__main__':
    for k,v in isl.items():print(k,v)
adj=sp.coo_matrix((np.ones(len(e)),(np.stack([f,np.roll(f,-1,1)],-1).reshape(-1,2).T)),(n,n)).tocsr();adj=adj+adj.T
def ring(seed,within,k=14):
    r=np.full(n,99);r[seed]=0;cur=np.zeros(n);cur[seed]=1
    for i in range(1,k):cur=((adj@cur)>0).astype(float)*within;r[(cur>0)&(r==99)]=i;cur=(r<=i).astype(float)
    return r
def isl_v(l):return np.unique(f[fl==l])
