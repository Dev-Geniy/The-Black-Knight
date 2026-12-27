# Olga, the queen: python3 olga.py -> ../consort.json (src/consort.js). The body and the face are the free human mesh of MakeHuman (CC0, github.com/makehumancommunity/makehuman, MH= its data folder),
# shaped in shape.py; the skin, the eyes, the lashes, the hair lines and the jewels are made here
import sys,time,io,base64,subprocess,ctypes
t0=time.time();from rings import *
import subd;from PIL import Image,ImageDraw,ImageFilter;from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,map_coordinates
from hairline import guides,HAIRLINE
HERE=os.path.dirname(os.path.abspath(__file__));os.path.exists(HERE+'/rast.so') or subprocess.check_call(['gcc','-O2','-shared','-fPIC','-o',HERE+'/rast.so',HERE+'/rast.c','-lm']);lib=ctypes.CDLL(os.path.dirname(os.path.abspath(__file__))+'/rast.so');cp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
S=2048;R_=np.random.RandomState(3)
# ---- slim ankles
for q_ in(1,-1):
    i_=np.where((P[:,1]>.075)&(P[:,1]<.36)&(P[:,0]*q_>0)&(abs(P[:,0])<.2))[0];yy_=P[i_,1];g_=np.linspace(.075,.36,30);m_=np.array([[(P[i_[abs(yy_-y_)<.012]][:,k].min()+P[i_[abs(yy_-y_)<.012]][:,k].max())/2 for k in(0,2)] for y_ in g_])
    f_=1-.13*np.exp(-((yy_-.150)/.050)**2)*sm((yy_-.085)/.04)
    for k,j in((0,0),(1,2)):c_=np.interp(yy_,g_,m_[:,k]);P[i_,j]=c_+(P[i_,j]-c_)*f_
# ---- slender arms
for m_,q_ in(('L',1),('R',-1)):
    for a_,b_,k_ in((J['ua'+m_],J['fa'+m_],.13),(J['fa'+m_],J['ha'+m_],.05)):
        D_=b_-a_;L_=np.linalg.norm(D_);D_=D_/L_;q=P-a_;t_=q@D_;rr=q-t_[:,None]*D_;ok_=(P[:,0]*q_>.12)&(t_>0)&(t_<L_)&(np.linalg.norm(rr,axis=1)<.075);f_=1-k_*np.sin(np.clip(t_/L_,0,1)*math.pi)**1.2*ok_*sm((t_/L_-.10)/.25);P[:]=a_+t_[:,None]*D_+rr*f_[:,None]
# ---- whose bone moves a point
NB=len(BN);X=np.zeros((n,NB));y=P[:n,1]
def add(b,w):X[:,BI[b]]+=w[:n]
tors=np.zeros(len(V));known=np.zeros(len(V))
for m,q in(('L',1),('R',-1)):
    side=V[:,0]*q>0
    a=grp('upperarm01.'+m,'upperarm02.'+m);add('ua'+m,a);c=grp('lowerarm01.'+m,'lowerarm02.'+m);add('fa'+m,c);h=grp('wrist.'+m,'metacarpal*')*side;add('ha'+m,h);fi=grp('finger2-1.'+m,'finger3-1.'+m,'finger4-1.'+m,'finger5-1.'+m);fj=sum(grp('finger%d-%d.%s'%(i,j,m)) for i in(2,3,4,5) for j in(2,3));tb=grp('finger1-*')*side;add('fi'+m,fi);add('fj'+m,fj);add('tb'+m,tb)
    cl=grp('clavicle.'+m,'shoulder01.'+m);add('cla'+m,cl);known+=a+c+h+fi+fj+tb+cl
    th=grp('upperleg01.'+m,'upperleg02.'+m);k=sm((.90-(V[:,1]*K+off[1]))/.13);add('th'+m,th*k);add('gl'+m,th*(1-k));sh=grp('lowerleg01.'+m,'lowerleg02.'+m);add('sh'+m,sh);ft_=grp('foot.'+m);add('ft'+m,ft_);to=grp('toe*')*side;add('toe'+m,to);known+=th+sh+ft_+to
n1,n2,n3=grp('neck01'),grp('neck02'),grp('neck03');tr=grp('root','pelvis*','spine*','breast*');allw=sum(grp(k) for k in W);hd=np.clip(allw-known-n1-n2-n3-tr,0,None)
add('head',hd+n3*.70+n2*.28);add('neck',n1*.6+n2*.72+n3*.30);add('chest',n1*.4)
a1=sm((P[:,1]-1.00)/.10);a2=sm((P[:,1]-1.11)/.11);add('hips',tr*(1-a1));add('spine',tr*a1*(1-a2));add('chest',tr*a1*a2)
s_=X.sum(1);X[s_<1e-6,BI['head']]=1;X/=X.sum(1,keepdims=True)
# the upper lid turns round the eye: how much of the turn each point takes makes the lid close as a living one does
shut=EXP['shut'][:n]*K;SHUT=0;lidw=np.zeros(n)
for m,q in(('L',1),('R',-1)):
    e=J['ey'+m]*A(1,1,1);e=A(q*eyeP[0],eyeP[1],eyeP[2]) if 0 else (P[ids('helper-%s-eye'%m.lower())].min(0)+P[ids('helper-%s-eye'%m.lower())].max(0))/2
    r=P[:n]-e;near=(np.linalg.norm(r,axis=1)<.034)&(V[:n,0]*q>0)&(np.linalg.norm(shut,axis=1)>1e-5);best=None
    for th_ in np.linspace(.3,1.1,41):
        c,s=math.cos(th_),math.sin(th_);d=np.stack([r[:,0]*0,r[:,1]*(c-1)-r[:,2]*s,r[:,1]*s+r[:,2]*(c-1)],1);w_=(d*shut).sum(1)/np.maximum((d*d).sum(1),1e-9);w_=np.where(near&(shut[:,1]<0),w_,0)
        if w_.max()<=1.0:best=(th_,np.clip(w_,0,1));break
    SHUT=best[0];lidw+=best[1]
    if m=='L':EYE=e
print('shut',SHUT,'eye',EYE)
for m,q in(('L',1),('R',-1)):w_=lidw*(V[:n,0]*q>0);X[:,BI['lid'+m]]+=w_;X[:,BI['head']]-=w_
X=np.clip(X,0,1)
# ---- rings round the mouth and the eyes: the red of the lips, the line of the lashes
h0=isl_v(0);w0=np.zeros(n);w0[h0]=1;eL=np.intersect1d(h0,isl_v(6));eR=np.intersect1d(h0,isl_v(3));mo=np.intersect1d(h0,isl_v(1));rm=np.minimum(ring(mo,w0,16),16.);re_=np.minimum(np.minimum(ring(eL,w0,16),ring(eR,w0,16)),16.);inn=np.zeros(n);inn[np.setdiff1d(isl_v(1),h0)]=1
ex=[X,rm[:,None],re_[:,None],inn[:,None]]+[EXP[k][:n]*K for k in('smile','brow','talk')]
# ---- the picture: the head gets most of it, and the face most of the head; what is alike on both sides is drawn once
def warp(t,c,w,k):# monotone: round c the picture is k times larger
    x=np.linspace(0,1,2001);d=1+(k-1)*np.exp(-((x-c)/w)**2);s=np.r_[0,np.cumsum((d[1:]+d[:-1])/2)];s/=s[-1];return np.interp(t,x,s)
U=UV*[1,-1]+[0,1];lb=lab;Un=np.zeros_like(U);box=lambda l,x,y,w,h,f=lambda q:q:Un.__setitem__(lb==l,(lambda q:f((q-q.min(0))/(q.max(0)-q.min(0)))*[w,h]+[x,y])(U[lb==l]))
box(0,6,6,1236,1672,lambda q:np.stack([warp(q[:,0],.73,.20,3.6),warp(q[:,1],.5,.15,3.9)],1))
q=U[lb==2];cx=(q[:,0].min()+q[:,0].max())/2;hw=(q[:,0].max()-q[:,0].min())/2;q=np.stack([abs(q[:,0]-cx)/hw,(q[:,1]-q[:,1].min())/(q[:,1].max()-q[:,1].min())],1);Un[lb==2]=q*[420,940]+[1254,6]
for l,o in((4,7),(5,8)):# hands and feet: the right one is the left one in a mirror
    w,h,x_,y_=(490,480,1254,960) if l==4 else (360,340,1682,6)
    for i_ in(o,l):
        u=U[lb==i_].copy()
        if i_==l:u[:,0]=-u[:,0]
        u=(u-u.min(0))/(u.max(0)-u.min(0));Un[lb==i_]=u*[w,h]+[x_,y_]
box(1,1690,700,150,110);box(3,1850,700,70,90);box(6,1930,700,70,90)
Q,f2,ex2,U2,fu2=subd.cc(P[:n],f,ex,Un/S,ft);fl2=np.tile(fl,(4,1)).T.reshape(-1) if 0 else np.repeat(fl,4)
print('subdivided %.0f'%(time.time()-t0),len(Q),len(f2))
def normals(Q,t):
    k=np.cross(Q[t[:,1]]-Q[t[:,0]],Q[t[:,2]]-Q[t[:,0]]);N=np.zeros_like(Q);[np.add.at(N,t[:,j],k) for j in range(3)];return nz(N+1e-15)
tq=lambda f:np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]])
N2=normals(Q,tq(f2))
# one row for every point of the mesh together with its place in the picture
key=f2.ravel().astype(np.int64)*len(U2)+fu2.ravel();uk,fi_,iv=np.unique(key,return_index=True,return_inverse=True);pv=f2.ravel()[fi_];pu=fu2.ravel()[fi_];face=tq(iv.reshape(-1,4));isv=np.zeros(len(uk),int);isv[iv]=np.repeat(fl2,4)
MESH=[];# position, normal, uv, triangles, weights, kind, expression (3 of them)
kind=np.ones(len(uk),int);MESH.append((Q[pv],N2[pv],U2[pu],face,ex2[0][pv],kind,[ex2[4+i][pv] for i in range(3)]))
# ---- what is baked: for every texel where it lies
uv32=np.ascontiguousarray(U2[pu],np.float32);tri=np.ascontiguousarray(face,np.int32);idm=np.full((S,S),-1,np.int32);ba=np.zeros((S,S,2),np.float32)
left=Q[pv][face].mean(1)[:,0]>-1e-4;keep=left|np.isin(isv[face[:,0]],(0,1,3,6));tk=np.ascontiguousarray(tri[keep]);lib.rast(cp(uv32),cp(tk),len(tk),S,cp(idm),cp(ba));M=idm>=0;ty,tx=np.where(M);tt=tk[idm[M]];b1=ba[M];bw=np.stack([1-b1.sum(1),b1[:,0],b1[:,1]],1)
at=lambda a:(a[tt]*bw.reshape(bw.shape+(1,)*(a.ndim-1))).sum(1)
pos=at(Q[pv]);nor=nz(at(N2[pv]));RM=at(ex2[1][pv])[:,0];RE=at(ex2[2][pv])[:,0];INN=at(ex2[3][pv])[:,0];IS=isv[tt[:,0]]
# ---- shade of the hollows
def shade():
    sub=np.arange(len(uk));pp=np.ascontiguousarray(Q[pv],np.float32);nn=np.ascontiguousarray(N2[pv],np.float32);from scipy.spatial import cKDTree
    vv=pp;ce=vv[tri].mean(1);kd=cKDTree(ce);R=.045;L=kd.query_ball_point(pp,R*.8,workers=-1);cs=np.r_[0,np.cumsum([min(len(l),420) for l in L])].astype(np.int32);ci=np.concatenate([np.array(l if len(l)<=420 else R_.choice(l,420,False),np.int32) for l in L]);d=R_.randn(56,3).astype(np.float32);d=np.ascontiguousarray(d/np.linalg.norm(d,axis=1,keepdims=True),np.float32);o=np.zeros(len(pp),np.float32);lib.ao(cp(pp),cp(nn),len(pp),cp(vv),cp(tri),cp(cs),cp(ci),cp(d),len(d),ctypes.c_float(R),cp(o));return o
if os.path.exists('/tmp/ao.npy') and os.environ.get('FAST'):aov=np.load('/tmp/ao.npy')
else:aov=shade();np.save('/tmp/ao.npy',aov)
AO=at(aov.astype(float));print('shade %.0f'%(time.time()-t0))
import paint;paint.NAILS[:]=NAILS;from paint import skin
alb,hgt,rough=skin(dict(p=pos,n=nor,lip=RM,lid=RE,inn=INN,isl=IS,ao=AO,eye=EYE,R=R_,J=J,hairline=HAIRLINE))
img=np.zeros((S,S,3),np.float32);HT=np.zeros((S,S),np.float32);RG=np.full((S,S),.55,np.float32);MT=np.zeros((S,S),np.float32);OC=np.ones((S,S),np.float32);NX=np.zeros((S,S),np.float32);NY=NX.copy()
img[M]=alb;HT[M]=hgt;RG[M]=rough;OC[M]=np.clip(.30+.85*AO,0,1);PM=np.zeros((S,S,3),np.float32);PM[M]=pos
ix=edt(~M,return_distances=False,return_indices=True)
HTf=HT[ix[0],ix[1]]
def d_(a,ax):return (np.roll(a,-1,ax)-np.roll(a,1,ax))/2
lu=np.linalg.norm(d_(PM,1),axis=2);lv=np.linalg.norm(d_(PM,0),axis=2);ok=M&(lu>1e-6)&(lv>1e-6)&(lu<.004)&(lv<.004)
NX[ok]=-(d_(HTf,1)[ok]/np.maximum(lu[ok],2e-5));NY[ok]=-(d_(HTf,0)[ok]/np.maximum(lv[ok],2e-5));l=np.sqrt(NX**2+NY**2+1);NX/=l;NY/=l
w4=grp('finger4-1.L')[:n]>.75;q=P[:n][w4];c_=q.mean(0);u_=np.linalg.svd(q-c_)[2][0];r_=np.linalg.norm((q-c_)-((q-c_)@u_)[:,None]*u_,axis=1);nl=nz(A(.907,.42,0));nl=nl-u_*(nl@u_);RF=((c_,u_,float(np.percentile(r_,70))+.0006),nz(nl))
# the toes and the sole are in the shoe and are never seen
def hide(m):
    p=m[0];w=m[4];f_=w[:,[BI[k] for k in('ftL','toeL','ftR','toeR')]].sum(1)>.5;lim=np.interp(p[:,2],[-.075,-.05,-.018,.018,.052,.074,.090],[.082,.071,.050,.036,.036,.040,.040])-.010;in_=f_&((p[:,1]<lim)|(p[:,2]>.0700));t=m[3];return m[:3]+(t[~in_[t].all(1)],)+m[4:]
# the form a skirt lies on, from the waist down: how far the body goes in 24 directions round the line of the skirt, at 12 heights
def hips():
    q=Q[(ex2[0][:,[BI[k] for k in('uaL','uaR','faL','faR','haL','haR','fiL','fiR','fjL','fjR','tbL','tbR')]].sum(1)<.2)];o=[];N_=36
    for i in range(24):
        y_=1.003-.02*i;yd=.02*i;zc=-.008*(1-min(1,yd/.445))+.012*max(0,yd-.1)/.41;s_=q[np.abs(q[:,1]-y_)<.011][:,[0,2]]-[0,zc];a=np.arange(N_)/N_*2*math.pi-math.pi;D_=np.stack([np.sin(a),np.cos(a)],1);h_=(s_@D_.T).max(0);r=np.array([min(h_[j]/max(1e-3,D_[j]@D_[k]) for j in range(N_) if D_[j]@D_[k]>.3) for k in range(N_)])*1.004;o.append([round(float(x),4) for x in r])
    return o
# one leg by its depth under the waist: how far its middle is from the line of the bones, how wide and how deep it is; a row every 5 cm
def legs():
    w=ex2[0][:,[BI[k] for k in('thL','glL','shL','ftL')]].sum(1);q=Q[(w>.5)&(Q[:,0]>.004)];o=[];pts=[(1.003,0,-.008),(J['thL'][1],J['thL'][0],J['thL'][2]),(J['shL'][1],J['shL'][0],J['shL'][2]),(J['ftL'][1],J['ftL'][0],J['ftL'][2])];ys=[p[0] for p in pts][::-1]
    for i in range(20):
        y_=1.003-.05*i;s_=q[np.abs(q[:,1]-y_)<.014]
        if len(s_)<6:o.append(None);continue
        x0,x1=s_[:,0].min(),s_[:,0].max();z0,z1=s_[:,2].min(),s_[:,2].max();bx,bz=[np.interp(y_,ys,[p[k] for p in pts][::-1]) for k in(1,2)];o.append([round(float(x),4) for x in((x0+x1)/2-bx,(z0+z1)/2-bz,(x1-x0)/2,(z1-z0)/2)])
    k=[x for x in o if x][0];return [x or k for x in o]
LEGT=legs()
HIP=hips()
# ---- swatches and the eye: things of one colour, their own places in the picture
import things;things.BNAMES[:]=BN;from things import build
MESH[0]=hide(MESH[0]);MESH+=build(dict(img=img,RG=RG,MT=MT,OC=OC,NX=NX,NY=NY,M=M,S=S,EYE=EYE,Q=Q,f2=f2,N2=N2,X2=ex2[0],lid=ex2[2][:,0],ex=ex2[4:7],P=P,J=J,BI=BI,NB=NB,R=R_,V=V,K=K,tq=tq,normals=normals,ringf=RF[0],ringn=RF[1]))
print('things %.0f'%(time.time()-t0))
ix=edt(~M,return_distances=False,return_indices=True);fill=lambda a:a[ix[0],ix[1]]
enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,1)**(1/2.4)-.055)
A8=(np.clip(enc(fill(img)),0,1)*255+.5).astype(np.uint8);N8=(np.clip(np.stack([fill(NX),fill(NY)],2)*.5+.5,0,1)*255+.5).astype(np.uint8);O8=(np.clip(np.stack([fill(RG),fill(MT),fill(OC)*.5],2),0,1)*255+.5).astype(np.uint8)
pass
# ---- one body of all of it
o=0;T=[]
for m in MESH:T.append(m[3]+o);o+=len(m[0])
v,nr,uv,bw_,kd=[np.concatenate([m[j] for m in MESH]) for j in(0,1,2,4,5)];TS=np.concatenate([t for t,m in zip(T,MESH) if m[5][0]<1000]);T1=np.concatenate([t for t,m in zip(T,MESH) if 1000<=m[5][0]<2000]);T2=np.concatenate([t for t,m in zip(T,MESH) if m[5][0]>=2000]);T=TS;EX=[np.concatenate([m[6][i] for m in MESH]) for i in range(3)]
b=np.argsort(-bw_,1)[:,:4];w=np.take_along_axis(bw_,b,1);w[w<.02]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);b[wq==0]=0
l1=np.abs(nr).sum(1,keepdims=True);q=nr/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');os.chdir(SRC);tmp='/tmp/olg';keep=((kd%4==3)|(kd>=1000)).astype('f4');FA=np.clip((v[:,2]-.03)/.03,0,1)*(v[:,1]>1.52)
open(tmp,'wb').write(np.array([len(v),T.size],'u4').tobytes()+np.concatenate([v,nr,uv,keep[:,None]],1).astype('f4').tobytes()+T.astype('u4').tobytes());print(len(v),len(T));print(subprocess.check_output(['node',os.path.dirname(os.path.abspath(__file__))+'/lodo.mjs',tmp,'46000','20000','6500']).decode());l=np.fromfile(tmp+'.lod','u4');c=l[:3].astype(int);q=np.split(l[3:].astype(np.int64),np.cumsum(c)[:2]);q=[np.concatenate([q[0],T1.ravel(),T2.ravel()]),np.concatenate([q[1],T2.ravel()]),np.concatenate([q[2],T2.ravel()])];c=np.array([len(x) for x in q]);idx=np.concatenate(q)
u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');assert len(order)<65536;v=v[order];lo=v.min(0);hi=v.max(0)
il=np.zeros((len(v),20),'u1');il[:,:6]=np.round((v-lo)/(hi-lo)*65535).astype('<u2').view('u1').reshape(-1,6);il[:,6:10]=np.round(np.clip(uv[order],0,1)*65535).astype('<u2').view('u1').reshape(-1,4);il[:,10:12]=np.round(np.clip(ox[order],-1,1)*127).astype('i1').view('u1');il[:,12:16]=b[order];il[:,16:]=wq[order]
open(tmp,'wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','enc.mjs',tmp]);raw=open(tmp+'.enc','rb').read()
# how the face moves: only the points that do, three small numbers each
mv=[]
for e in EX:
    e=e[order];i=np.where(np.abs(e).max(1)>4e-5)[0];k=np.abs(e).max();mv.append(dict(k=round(float(k),6),i=base64.b64encode(i.astype('<u2').tobytes()).decode(),d=base64.b64encode(np.round(e[i]/k*127).astype('i1').tobytes()).decode()));print('moves',len(i),round(k*1000,2),'mm')
def webp(im,q):x=io.BytesIO();im.save(x,'WEBP',quality=q,method=6);return x.getvalue()
def panels(a,s):o=Image.new('L',(s*a.shape[2],s));[o.paste(Image.fromarray(a[...,i]).resize((s,s),Image.LANCZOS),(i*s,0)) for i in range(a.shape[2])];return o
a_,n_,r_=webp(Image.fromarray(A8),90),webp(panels(N8,1536),78),webp(panels(O8,1024),60);e=lambda x:base64.b64encode(x).decode();h='data:image/webp;base64,'
JJ=[[round(float(q),4) for q in J[x]] for x in BN]
json.dump(dict(n=len(v),lod=[int(x) for x in c],lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],names=BN,par=LJ['par'],J=JJ,shut=round(SHUT,3),eye=[round(float(x),5) for x in EYE],mv=mv,hair=guides(BN),hip=HIP,leg=LEGT,g=e(raw),k=''.join('0123456789abcdefghijklmnopqrstuv'[x%1000] for x in kd[order]),a=h+e(a_),m=h+e(n_),r=h+e(r_)),open('foes/consort.json','w'),separators=(',',':'))
print('vert',len(v),'tri',[int(x)//3 for x in c],'KB geo',len(raw)//1024,'a',len(a_)//1024,'n',len(n_)//1024,'r',len(r_)//1024,'%.0fs'%(time.time()-t0))
