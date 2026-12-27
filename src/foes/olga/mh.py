import numpy as np,json,os
D=os.environ.get('MH','makehuman/makehuman/data')+'/'
def base():
    V=[];T=[];F=[];FT=[];G=[];g='';names=[]
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':T.append([float(x) for x in p[1:3]])
        elif p[0]=='g':
            g=p[1]
            if g not in names:names.append(g)
        elif p[0]=='f':
            a=[q.split('/') for q in p[1:]];F.append([int(q[0])-1 for q in a]);FT.append([int(q[1])-1 for q in a]);G.append(names.index(g))
    return np.array(V),np.array(T),F,FT,np.array(G),names
_c={}
def target(n):
    if n not in _c:
        I=[];X=[]
        for l in open(D+'targets/'+n+'.target'):
            if l[0]=='#' or not l.strip():continue
            p=l.split();I.append(int(p[0]));X.append([float(x) for x in p[1:4]])
        _c[n]=(np.array(I,int),np.array(X,float).reshape(-1,3))
    return _c[n]
