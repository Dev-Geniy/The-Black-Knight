# the lips are cut apart along the line between them, with a dark strip behind, and the chin goes with the jaw: as make.py does it for the hired women
import numpy as np;from scipy.ndimage import distance_transform_edt as edt
def mouth(v2,n2,uv,t2,W,L,z,M,im):
    alb,nor,orm=im;S=alb.shape[0];F=M['face'];g_=1/F['q'][0];XC=.0178;m0,m1=M['mouth'];Q=np.stack([v2[:,0]/g_,(v2[:,1]-F['q'][1])/g_,(v2[:,2]-F['q'][3])/g_+.004],1);ho=Q[:,1]-(m0+m1*np.minimum(Q[:,0]**2,.0006));ho[np.abs(ho)<1e-6]=1e-6;hd=ho>0;n0=len(v2);E={};new=[[],[],[],[]];LL=[v2,n2,uv,W];sd=[]
    def pt(a,b):
        k=(a,b) if a<b else (b,a)
        if k not in E:
            a,b=k;t_=ho[a]/(ho[a]-ho[b]);p=Q[a]+(Q[b]-Q[a])*t_
            if abs(p[0])<XC and p[2]>.055:
                E[k]=n0+len(sd)
                for s_ in(1,-1):[new[i].append(LL[i][a]+(LL[i][b]-LL[i][a])*t_) for i in range(4)];sd.append(s_)
            else:E[k]=None
        return E[k]
    cr=np.where(hd[t2].any(1)&~hd[t2].all(1)&(np.abs(Q[t2][:,:,0]).min(1)<.03)&(Q[t2][:,:,2].max(1)>.05))[0];cs=set(cr.tolist());tn=[t2[[i for i in range(len(t2)) if i not in cs]]];ends=set();seg=[]
    for i in cr:
        t_=list(map(int,t2[i]));u_=[hd[x] for x in t_];j=[k for k in range(3) if u_[k]!=u_[(k+1)%3] and u_[k]!=u_[(k+2)%3]][0];a,b,c=t_[j],t_[(j+1)%3],t_[(j+2)%3];p,q=pt(a,b),pt(a,c);o_=0 if hd[a] else 1
        if p is None and q is None:tn.append([[a,b,c]])
        elif q is None:ends.add(p);tn.append([[a,p,c],[p,b,c]])
        elif p is None:ends.add(q);tn.append([[a,b,q],[q,b,c]])
        else:tn.append([[a,p+o_,q+o_],[p+1-o_,b,c],[p+1-o_,c,q+1-o_]]);seg.append((p,q))
    side=np.zeros(n0,int);sd=np.array(sd,int)
    for e in ends:sd[e-n0:e-n0+2]=0
    tn=np.concatenate([np.array(x,np.int64).reshape(-1,3) for x in tn]);r_=np.arange(n0+len(sd));[r_.__setitem__(e+1,e) for e in ends];tn=r_[tn];vn,nn,un,wn=[np.concatenate([LL[i],np.array(new[i])]) for i in range(4)];side=np.concatenate([side,sd])
    ds=edt(z['mk'][:int(S*.93)]==0);y,x=np.unravel_index(ds[8:-8,8:-8].argmax(),ds[8:-8,8:-8].shape);y+=8;x+=8;sl=(slice(y-6,y+7),slice(x-6,x+7));alb[sl]=(9,4,4);nor[sl]=128;orm[sl]=(225,0,0)
    base=len(vn);iv=np.arange(n0,n0+len(sd));vi=vn[iv].copy();vi[:,2]-=np.where(np.arange(len(iv))%2==0,.0012,.0020);vi[:,1]+=.0015*sd;vn=np.concatenate([vn,vi]);nn=np.concatenate([nn,nn[iv]]);un=np.concatenate([un,np.full((len(iv),2),((x+.5)/S,(y+.5)/S))]);wn=np.concatenate([wn,wn[iv]]);side=np.concatenate([side,sd]);st=[]
    for p,q in seg:
        if vn[p][0]>vn[q][0]:p,q=q,p
        p,q=[x_-n0+base for x_ in(p,q)];st+=[[p,p+1,q+1],[p,q+1,q]]
    print('mouth',len(seg),'ends',len(ends),'free',ds.max());return vn,nn,un,np.concatenate([tn,np.array(st)]),wn,np.concatenate([L,np.array(['body']*(len(vn)-len(L)))]),side
def jaw(v,bw,L,side,M):
    F=M['face'];gq=1/F['q'][0];s=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));qy=(v[:,1]-F['q'][1])/gq;qz=(v[:,2]-F['q'][3])/gq+.004;qx=v[:,0]/gq;my=M['mouth'][0]+M['mouth'][1]*np.minimum(qx*qx,.0006);dy=qy-my;cx=.5*s(.0100,.0178,np.abs(qx));w=np.where((side>0)|(side==0)&(dy>0),cx*s(.008,0,dy),1-cx*s(-.008,0,dy));w=w*s(-.020,.030,qz)*s(-.150,-.112,qy)*(L=='body');h=bw[:,4].copy();bw[:,4]-=h*w;bw[:,5]+=h*w;return bw
