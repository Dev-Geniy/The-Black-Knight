import numpy as np
def cc(P,f,extra=(),uv=None,fuv=None):# one step of catmull-clark; extra: numbers carried by the points (weights and the like), straight between them
    n=len(P);m=len(f);e=np.stack([f,np.roll(f,-1,1)],-1).reshape(-1,2);es=np.sort(e,1);key=es[:,0].astype(np.int64)*n+es[:,1];u,first,inv,cnt=np.unique(key,return_index=True,return_inverse=True,return_counts=True);ne=len(u);ev=es[first]
    fp=P[f].mean(1);fi=np.repeat(np.arange(m),4);S=np.zeros((ne,3));np.add.at(S,inv,fp[fi]);mid=P[ev].mean(1);bd=cnt!=2;ep=np.where(bd[:,None],mid,(mid*2+S)/4)
    # old points
    val=np.zeros(n);np.add.at(val,f.ravel(),1);Fa=np.zeros((n,3));np.add.at(Fa,f.ravel(),np.repeat(fp,4,0));Ra=np.zeros((n,3));en=np.zeros(n)
    for j in(0,1):np.add.at(Ra,ev[:,j],mid);np.add.at(en,ev[:,j],1)
    v=np.maximum(val,1)[:,None];Q=(Fa/v+2*Ra/np.maximum(en,1)[:,None]+(v-3)*P)/v
    b=np.zeros(n,bool);b[ev[bd].ravel()]=True;Rb=np.zeros((n,3))
    for j in(0,1):np.add.at(Rb,ev[bd][:,j],mid[bd])
    Q[b]=P[b]*.5+Rb[b]*.25;Q[val==0]=P[val==0]
    E=(n+m+inv.reshape(m,4));c=n+np.arange(m);f2=np.stack([np.stack([f[:,i],E[:,i],c,E[:,(i-1)%4]],1) for i in range(4)],1).reshape(-1,4)
    X=[np.concatenate([x,x[f].mean(1),x[ev].mean(1)]) for x in extra]
    if uv is not None:
        k=len(uv);u4=uv[fuv];c=u4.mean(1);e_=(u4+np.roll(u4,-1,1))/2;U=np.concatenate([uv,c,e_.reshape(-1,2)]);ci=k+np.arange(m);ei=k+m+np.arange(m*4).reshape(m,4);fu=np.stack([np.stack([fuv[:,i],ei[:,i],ci,ei[:,(i-1)%4]],1) for i in range(4)],1).reshape(-1,4)
        # the points on one edge are one point where both sides agree
        U,iv=np.unique(np.round(U,7),axis=0,return_inverse=True);fu=iv.ravel()[fu]
    else:U=fu=None
    return np.concatenate([Q,fp,ep]),f2,X,U,fu
