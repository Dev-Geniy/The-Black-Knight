# the cloth over her mouth: a net thrown over the finished face and drawn tight, one half of it; python3 ladymask.py -> ladymask.json (src/ladymask.js sews it on)
import json;from lady import *;allprims();NA,NV=34,18;C=HD+A(0,0,-.012);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
u=np.linspace(0,1,NA);a=math.pi*(u**1.12);d=np.stack([np.sin(a),0*a,np.cos(a)],1);dg=np.degrees(a)
# upper edge: the bridge of the nose, lower under the eyes, up to the ear, down to the nape; lower edge: under the chin, along the jaw, up to the nape
top=np.interp(dg,[0,7,16,28,48,75,95,125,180],[-.0105,-.0125,-.0185,-.0215,-.0165,-.0070,-.0040,-.018,-.030]);bot=np.interp(dg,[0,14,30,50,72,95,125,180],[-.114,-.112,-.104,-.091,-.074,-.056,-.052,-.058])
for _ in range(3):
    for q in(top,bot):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4;q[0]=(q[0]+q[1])/2
v=np.linspace(0,1,NV);Y=top+(bot-top)*v[:,None];r=np.zeros((NV,NA));D=np.broadcast_to(d,(NV,NA,3)).reshape(-1,3);p=C+A(0,1,0)*Y.reshape(-1,1)+D*.25
q,ok=ray(['head'],p,-D);r=np.where(ok,.25-np.linalg.norm(q-p,axis=1),.03).reshape(NV,NA);r0=r.copy()
def hull(x,y):# the upper hull of a line: cloth does not go into hollows
    h=[]
    for i in range(len(x)):
        while len(h)>1 and (y[h[-1]]-y[h[-2]])*(x[i]-x[h[-2]])<=(y[i]-y[h[-2]])*(x[h[-1]]-x[h[-2]]):h.pop()
        h.append(i)
    return np.interp(x,x[h],y[h])
def round_(x):# the same around the head, in the plane
    X,Z=x*np.sin(a),x*np.cos(a);o=x.copy()
    for i in range(NA):
        for j in range(i):
            for k in range(i+1,NA):
                if a[k]-a[j]>2.4:break
                s=x[j]*x[k]*math.sin(a[k]-a[j])/(x[j]*math.sin(a[i]-a[j])+x[k]*math.sin(a[k]-a[i]));o[i]=max(o[i],s)
    return o
for j in range(NV):r[j]=r[j]*.12+.88*round_(r[j])
for i in range(NA):
    n=int(NV*.90) if dg[i]<70 else NV;h=hull(-Y[:,i][:n],r[:n,i]);r[:n,i]=np.maximum(r[:n,i],r[:n,i]*.22+h*.78)
    for j in range(n,NV):r[j,i]=max(r[j,i],r[n-1,i]*(1-.10*(j-n+1)))# under the chin it goes in to the throat
e=np.pad(r,1,mode='edge');e[:,0]=e[:,2];wide=np.max([e[1+y:NV+1+y,1+x:NA+1+x] for y in(-1,0,1) for x in(-1,0,1)],0);nose=np.exp(-(dg/17)**2)*np.exp(-((v[:,None]-.24)/.22)**2);r=r+(wide-r)*nose+.0016*nose# room for the tip of the nose
for _ in range(4):
    e=np.pad(r,1,mode='edge');e[:,0]=e[:,2];r=np.maximum((e[:-2,1:-1]+e[2:,1:-1]+e[1:-1,:-2]+e[1:-1,2:]+4*r)/8,np.minimum(r0,r))
r+=.0024
# folds: from the nose to the ear and across the cheek, a slack one under the chin
A_,V_=np.broadcast_to(dg,r.shape),np.broadcast_to(v[:,None],r.shape);w=sm(14,40,A_)*(1-sm(120,160,A_))
r+=.0017*w*np.sin((V_*3.1+A_*.0075)*6.283)*sm(.02,.2,V_)+.0013*w*np.sin((V_*5.3-A_*.012+.3)*6.283)*sm(.3,.7,V_)+.0019*(1-sm(20,55,A_))*np.sin((V_*3+.1)*6.283)*sm(.62,.8,V_)
P3=C+np.stack([r*np.sin(a),Y,r*np.cos(a)],2)-J['head'];json.dump(dict(na=NA,nv=NV,p=[int(round(float(x)*1e5)) for x in P3.reshape(-1)]),open('ladymask.json','w'),separators=(',',':'));print(r[::3,::4].round(3))
