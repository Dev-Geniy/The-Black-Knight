# Living faces for the hired women. The head of the woman of the castle (consort.json: the free human mesh of MakeHuman, CC0, shaped by foes/olga) is the clay:
# every one of the three gets her own skull, jaw, nose, eyes and mouth out of it, her own skin and colours. Two things come out: the head as a block of distances
# that the other lumps melt into (sculpt.c, lump 11), and the picture of the face seen from the front, laid on by the game (foes.js).
# Units are those of livface: x across, y up from the middle of the head, z ahead; the eyes are at .0312, .0035
import os,json,math,subprocess,base64,numpy as np
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));A=lambda *v:np.array(v,float);sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1));ss=lambda a,b,x:sm((x-a)/(b-a))
EYE=A(.0312,.0035,.0595)
_T={}
def template():
    if _T:return _T
    o='/tmp/dechead%d'%os.getpid();subprocess.check_call(['node',HERE+'/dechead.mjs',o]);d=json.load(open(HERE+'/consort.json'));n=d['n'];il=np.fromfile(o+'.v','u1').reshape(n,20);I=np.fromfile(o+'.i','<u2').astype(int)
    lo,hi=A(*d['lo']),A(*d['hi']);P=il[:,:6].copy().view('<u2').reshape(-1,3)/65535*(hi-lo)+lo;UV=il[:,6:10].copy().view('<u2').reshape(-1,2)/65535;K=np.array([int(c,32) for c in d['k']]);T=I[:d['lod'][0]].reshape(-1,3)
    # how the face moves: a smile, the brows, speech
    MV=[]
    for q in d['mv']:e=np.zeros((n,3));i=np.frombuffer(base64.b64decode(q['i']),'<u2').astype(int);e[i]=np.frombuffer(base64.b64decode(q['d']),'i1').reshape(-1,3)/127*q['k'];MV.append(e)
    li=[d['names'].index(x) for x in('lidL','lidR')];lid=sum(((il[:,12:16]==j)*il[:,16:]).sum(1) for j in li)/255.
    y=P[T].mean(1)[:,1];keep=(y>1.47)&np.isin(K[T[:,0]],(0,1,3));T=T[keep];u,i=np.unique(T,return_inverse=True);T=i.reshape(-1,3)
    _T.update(P=P[u],UV=UV[u],K=K[u],T=T,MV=[e[u] for e in MV],lid=lid[u],tex=np.asarray(Image.open(o+'.webp').convert('RGB'),np.float32)/255.,eye=A(*d['eye']));return _T
G=lambda q,c,r:np.exp(-(((np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],1)-A(*c))/A(*r))**2).sum(1))
def shape(Z):
    "the points of the head in the units of the face, shaped by Z"
    t=template();P=t['P']+t['MV'][0]*Z.get('smile',0)+t['MV'][1]*Z.get('brow_',0)+t['MV'][2]*Z.get('part',0)
    for s in(-1,1):# the upper lid comes down a little: a calm look
        e=t['eye']*A(s,1,1);m=(t['lid']>.003)&(np.sign(P[:,0])==s);a=Z.get('lids',.2)*t['lid'][m];r=P[m]-e;P[m]=np.stack([r[:,0],r[:,1]*np.cos(a)-r[:,2]*np.sin(a),r[:,1]*np.sin(a)+r[:,2]*np.cos(a)],1)+e
    q=P-A(0,t['eye'][1],0)+A(0,EYE[1],EYE[2]-t['eye'][2]);sg=np.sign(q[:,0]);D=np.zeros_like(q)
    def mv(c,r,d):D[:]+=G(q,c,r)[:,None]*A(*d)*np.stack([sg,sg*0+1,sg*0+1],1)
    def sc(c,r,k):# a part grows or shrinks round its own middle
        w=G(q,c,r)[:,None];ax=np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],1);d=(ax-A(*c))*(A(*k)-1)*w;d[:,0]*=sg;D[:]+=d
    for o in Z.get('move',()):mv(*o)
    for o in Z.get('grow',()):sc(*o)
    q=q+D
    # the mouth closes at the corners: what lies inside is drawn together
    # the lower face: longer or shorter, narrower or broader
    lw=ss(-.018,-.085,q[:,1]);fr=ss(-.045,.0,q[:,2]);q[:,1]-=Z.get('long',0)*lw*fr*ss(-.130,-.112,q[:,1]);q[:,0]*=1+(Z.get('jaw',1)-1)*lw*fr
    q[:,0]*=1+(Z.get('width',1)-1)*(1-np.exp(-(np.abs(q[:,0])/.045)**4))
    t2=Z.get('tilt',0);e=G(q,(EYE[0],EYE[1],.075),(.026,.014,.05));q[:,1]+=t2*e*(np.abs(q[:,0])-EYE[0])/.0155
    return q
def raster(p,t,W,H):
    zb=np.full((H,W),-1e9);idm=np.full((H,W),-1);B=np.zeros((H,W,3),np.float32);a,b,c=p[t[:,0]],p[t[:,1]],p[t[:,2]];ar=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);mn=np.minimum(np.minimum(a,b),c);mx=np.maximum(np.maximum(a,b),c)
    for i in np.where(np.abs(ar)>1e-9)[0]:
        X0,X1,Y0,Y1=max(0,int(mn[i,0])),min(W-1,int(mx[i,0])+1),max(0,int(mn[i,1])),min(H-1,int(mx[i,1])+1)
        if X0>X1 or Y0>Y1:continue
        gx,gy=np.meshgrid(np.arange(X0,X1+1),np.arange(Y0,Y1+1));w1=((gx-a[i,0])*(c[i,1]-a[i,1])-(c[i,0]-a[i,0])*(gy-a[i,1]))/ar[i];w2=((b[i,0]-a[i,0])*(gy-a[i,1])-(gx-a[i,0])*(b[i,1]-a[i,1]))/ar[i];w0=1-w1-w2
        z=w0*a[i,2]+w1*b[i,2]+w2*c[i,2];s=(slice(Y0,Y1+1),slice(X0,X1+1));m=(w0>=-1e-6)&(w1>=-1e-6)&(w2>=-1e-6)&(z>zb[s])
        if m.any():zb[s][m]=z[m];idm[s][m]=i;B[s][m]=np.stack([w0,w1,w2],-1)[m]
    return zb,idm,B
N=1024;X0,X1,Y0,Y1=-.08,.08,-.125,.075
def rgb(h):return A(h>>16&255,h>>8&255,h&255)/255.
def front(q,kinds=(1,3)):
    t=template();T=t['T'][np.isin(t['K'][t['T'][:,0]],kinds)];p=np.stack([(q[:,0]-X0)/(X1-X0)*N-.5,(1-(q[:,1]-Y0)/(Y1-Y0))*N-.5,q[:,2]*1e3],1);zb,idm,B=raster(p,T,N,N);return T,idm,B
def picture(Z,tone,q=None):
    "the face from the front (N,N,5: linear rgb, share, roughness) and the measures of the open eye for the game"
    from scipy.ndimage import map_coordinates as mc,gaussian_filter as gf
    t=template();q=shape(Z) if q is None else q;T,idm,B=front(q);M=idm>=0;tt=T[idm[M]];b=B[M];uv=(t['UV'][tt]*b[...,None]).sum(1);S=t['tex'].shape[0];c=np.stack([mc(t['tex'][...,k],[uv[:,1]*S-.5,uv[:,0]*S-.5],order=1) for k in range(3)],-1)
    r=((t['P']-A(0,t['eye'][1],0)+A(0,EYE[1],0))[tt]*b[...,None]).sum(1);ax=np.abs(r[:,0]);eye=t['K'][tt[:,0]]==3;yy,xx=np.where(M);X=X0+(xx+.5)/N*(X1-X0);Y=Y1-(yy+.5)/N*(Y1-Y0)
    skin0=A(.862,.682,.594);sk=rgb(Z.get('skin',tone));gn=Z.get('gain',1.);lum=c@A(.3,.55,.15);l0=skin0@A(.3,.55,.15);rnd=np.random.default_rng(Z.get('seed',5))
    red=(c[:,0]-c[:,1])/np.maximum(c[:,0],.05);lips=ss(.33,.45,red)*(r[:,1]<-.045)*(ax<.03)*(~eye);brow=ss(.86,.45,lum/l0)*ss(.0165,.0185,r[:,1])*(r[:,1]<.034)*(ax>.008)*(ax<.058)
    # the skin: her own tone with all the small life of the picture; moles of the other woman are gone
    d=c/skin0;mole=(np.hypot(r[:,0]-.0235,r[:,1]+.0485)<.002)|(np.hypot(r[:,0]+.047,r[:,1]+.0365)<.0018);d[mole]=np.median(d[(np.hypot(r[:,0]-.0235,r[:,1]+.0485)<.004)&~mole],0) if mole.any() else 1;k_=np.clip(Z.get('shade_',1.),0,2);o=sk*np.clip(1+(d-1)*k_,.02,1.4)
    ch=np.exp(-(((ax-.042)/.016)**2+((r[:,1]+.030)/.013)**2))*Z.get('rose',.16);o=o+(sk*A(1.10,.74,.70)-o)*ch[:,None]
    # her brows
    if brow.any():o=o+(rgb(Z['brow'])*gn*(.55+.5*np.clip(lum/l0,0,1))[:,None]-o)*(np.clip(brow*Z.get('browk',1.15),0,1)*(1-lips))[:,None]
    # her lips: the light and the dark of the picture, her colour
    ll=np.clip(lum/.40,.35,1.5)[:,None];lc=rgb(Z['lips'])*ll*gn*.86;o=o+(lc-o)*(lips*Z.get('lipk',.9))[:,None]
    # the eye: the white is never pure, the iris is hers
    if eye.any():
        e=c.copy();bl=ss(.0,.10,c[:,2]-c[:,0]);dr=ss(.35,.12,lum);ir=np.clip(bl,0,1)*(1-dr);v=np.clip(lum/.42,.3,1.7)[:,None];e=e*rgb(Z.get('white',0xe6e0da))/A(.87,.83,.80);e=e*(gn+.12)+(rgb(Z['iris'])*v*(gn+.08)-e*(gn+.12))*ir[:,None];gold=ss(.06,.2,c[:,0]-c[:,2])*(np.hypot(ax-EYE[0],r[:,1]-EYE[1])<.0048)*(1-dr);e=e+(rgb(Z.get('core',Z['iris']))*1.25*v*(gn+.08)-e)*(gold*.8)[:,None];o[eye]=e[eye]
    im=np.zeros((N,N,3));im[M]=np.clip(o,0,1);E=np.zeros((N,N),bool);E[M]=eye
    # the open eye: how it lies, for the lids of the game
    s=E&(np.arange(N)[None,:]>N//2);xs=np.where(s.any(0))[0];top=np.array([np.where(s[:,x])[0].min() for x in xs]);bot=np.array([np.where(s[:,x])[0].max() for x in xs]);fx=lambda p:X0+(p+.5)/N*(X1-X0);fy=lambda p:Y1-(p+.5)/N*(Y1-Y0)
    x_,u_,l_=fx(xs),fy(top)+.0001,fy(bot)-.0001
    from scipy.optimize import least_squares
    def al(p,x):
        t_=(x-.0312)/p[0];k=np.maximum(1-t_*t_,0);b_=.0028+(t_+1)*.5*(p[2]+.0007);return b_+.0059*p[1]*k**.75*(1+.12*t_),b_-.0033*p[3]*k**1.1*(1-.1*t_)
    a_=max(.0312-x_[0],x_[-1]-.0312)+.0003;m_=slice(int(len(x_)*.10),int(len(x_)*.94));f=least_squares(lambda p:np.concatenate([a-b_ for a,b_ in zip(al([a_,*p],x_[m_]),(u_[m_],l_[m_]))])*1e3,[1.,.0014,1.]);fit=[a_,*f.x];err=np.abs(f.fun).max()
    pic=Image.fromarray((im*255+.5).astype(np.uint8));L=Image.new('RGBA',(N*2,N*2),(0,0,0,0));dr_=ImageDraw.Draw(L);pp=lambda x,y:((x-X0)/(X1-X0)*N*2,(Y1-y)/(Y1-Y0)*N*2)
    ln=Z.get('liner',1.);dk=(22,13,10)
    def st(pts,w0,w1,al_):
        n=len(pts)
        for i in range(n-1):w=(w0+(w1-w0)*i/max(1,n-2))/(X1-X0)*N*2;dr_.line([pp(*pts[i]),pp(*pts[i+1])],fill=dk+(int(255*al_),),width=max(1,int(round(w))))
    for s_ in(-1,1):# the line of the lashes and the lashes
        n=len(x_);st([(s_*x_[i],u_[i]+.0002) for i in range(int(n*.12),n,3)]+[(s_*(x_[-1]+.0022*Z.get('wing',.6)),u_[-1]+.0016*Z.get('wing',.6))],.0004*ln,.0013*ln,.85)
        for k in range(44):
            v=.10+.90*k/43;i=min(n-1,int(v*n));x,y=x_[i],u_[i];g=.0020+.0022*v+rnd.uniform(-.0003,.0003);a=math.pi/2-(.05+.95*v)+rnd.uniform(-.06,.06);st([(s_*(x+math.cos(a)*g*h_+.0010*h_*h_*v),y+math.sin(a)*g*h_*(1-.18*h_)) for h_ in np.linspace(0,1,6)],.00032,.00010,.78)
        for k in range(20):
            v=.35+.62*k/19;i=min(n-1,int(v*n));x,y=x_[i],l_[i];st([(s_*x,y),(s_*(x+.0004),y-.0010-.0004*v)],.00020,.00008,.45)
    L=L.resize((N,N),Image.LANCZOS);pic=Image.alpha_composite(pic.convert('RGBA'),L);im=np.asarray(pic,np.float32)[...,:3]/255.
    if Z.get('freckle'):
        for _ in range(int(Z['freckle'])):
            x=rnd.normal(0,.026);y=rnd.normal(-.018,.009)
            if abs(x)>.055 or (abs(abs(x)-.0312)<.018 and y>-.006):continue
            i,j=int((Y1-y)/(Y1-Y0)*N),int((x-X0)/(X1-X0)*N);R=rnd.uniform(1.3,3.0);g_=np.exp(-((np.arange(-7,8)[:,None]**2+np.arange(-7,8)[None]**2)/R**2))[...,None]*rnd.uniform(.12,.34);w=im[i-7:i+8,j-7:j+8];w+=(sk*A(.72,.52,.42)-w)*g_
    if Z.get('woad'):im=Z['woad'](im,E)
    al_=gf(M.astype(np.float32),6)*0+M;nz_=gf(np.where(M,1.,0.),14);YY=Y1-(np.arange(N)[:,None]+.5)/N*(Y1-Y0);XX=np.abs(X0+(np.arange(N)[None]+.5)/N*(X1-X0));al_=ss(.55,.9,nz_)*ss(Z.get('top',.060),Z.get('top',.060)-Z.get('soft_',.012),YY)*ss(Z.get('side',.078),Z.get('side',.078)-Z.get('softx',.014),XX)*ss(-.112,-.098,YY)
    if Z.get('nasal'):al_=al_*(1-ss(.0090,.0080,XX)*ss(*Z['nasal'],YY))
    if Z.get('band'):yb=Z['band']-.009*np.sqrt(np.clip(1-(XX/.074)**2,0,1));al_=al_*ss(.0034,.0056,np.abs(YY-yb))*(1-ss(.0088,.0066,XX)*ss(.0108,.0084,np.abs(YY-yb)))
    # colour runs out under the edge so that it does not darken there
    from scipy.ndimage import distance_transform_edt as edt
    ix=edt(~M,return_distances=False,return_indices=True);im=im[ix[0],ix[1]];lin=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4);ro=np.zeros((N,N));ro[M]=np.where(lips>.4,.36,0)
    return np.ascontiguousarray(np.concatenate([lin,al_[...,None],ro[...,None]],-1),np.float32),dict(a=float(fit[0]),op=float(fit[1]),tilt=float(fit[2]),low=float(fit[3]),err=float(err),x=(float(x_[0]),float(x_[-1]))),im
def block(q,h=.0012):
    "distances to the skin and to the balls of the eyes on a fine lattice; hollows that no one sees from outside are filled"
    from scipy.spatial import cKDTree;from scipy.ndimage import label,distance_transform_edt as edt
    t=template();lo=A(-.092,-.150,-.118);hi=A(.092,.126,.116);n=np.ceil((hi-lo)/h).astype(int)+1;ax=[lo[i]+np.arange(n[i])*h for i in range(3)];out=np.full(n,9.,np.float32)
    for kd in(1,3):
        T=t['T'][t['K'][t['T'][:,0]]==kd];V=q[T];L=np.linalg.norm(V-np.roll(V,1,1),axis=2).max(1);m=np.clip(np.ceil(L/.0007),1,24).astype(int);u,iv=np.unique(q.round(6),axis=0,return_inverse=True);iv=iv.ravel();f=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]);nn=np.zeros_like(u);[np.add.at(nn,iv[T[:,j]],f) for j in range(3)];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-15;NV=nn[iv];pts=[];nr=[]
        for k in np.unique(m):
            a,b=np.meshgrid(np.arange(k+1),np.arange(k+1),indexing='ij');s=a+b<=k;a,b=a[s]/k,b[s]/k;w=np.stack([1-a-b,a,b],1);z=T[m==k];pts.append(np.einsum('pi,tij->tpj',w,q[z]).reshape(-1,3));nr.append(np.einsum('pi,tij->tpj',w,NV[z]).reshape(-1,3))
        pts=np.concatenate(pts);nr=np.concatenate(nr);kd_=cKDTree(pts);near=np.zeros(n,bool);i=np.round((pts-lo)/h).astype(int);ok=((i>=0)&(i<n)).all(1);near[tuple(i[ok].T)]=True;band=edt(~near)<6;I=np.stack(np.where(band),1);x=lo+I*h;d,j=kd_.query(x,k=3,workers=-1);s=((x[:,None]-pts[j])*nr[j]).sum(2);s1=np.where(np.abs(s).max(1)>0,np.take_along_axis(s,np.abs(s).argmax(1)[:,None],1)[:,0],1)
        # near the skin the height over it, farther the plain distance
        e=np.where(d[:,0]<.0009,s[:,0],np.sign(s1)*d[:,0]);D=np.full(n,np.nan,np.float32);D[tuple(I.T)]=e;far=~band;lb,k=label(far);top=lb[0,-1,-1];D[far&(lb==top)]=6*h;D[far&(lb!=top)]=-6*h;out=np.minimum(out,D)
    # the lips are shut: behind the line between them there is nothing
    from scipy.ndimage import gaussian_filter as gf
    i0,i1=[int((v-lo[0])/h) for v in(-.028,.028)];j0,j1=[int((v-lo[1])/h) for v in(-.076,-.052)];k0=int((.02-lo[2])/h);w_=out[i0:i1,j0:j1,k0:];zf=w_.shape[2]-1-(w_[:,:,::-1]<0).argmax(2);zs=np.maximum(gf(zf.astype(float),(.6,.8)),0);kk=np.arange(w_.shape[2])[None,None];dz=(kk-(zs[...,None]-1.1))*h;w_[:]=np.where(dz<0,np.minimum(w_,np.maximum(dz,-.004)),w_);out[:]=gf(out,.65)
    o=out>.0;lb,k=label(o);keep=lb==lb[0,-1,-1];out[o&~keep]=-.0015;return (lo+hi)/2*0+lo+(n-1)*h/2,(n-1)*h/2,h,out
def mouth(q):
    "the line between the lips: y in its middle and how it bends towards the corners"
    T,idm,B=front(q,(1,));M=idm>=0;z=np.full((N,N),-9.);z[M]=(q[T[idm[M]]][...,2]*B[M]).sum(1);X=[];Y=[];j0,j1=[int((Y1-y)/(Y1-Y0)*N) for y in(-.050,-.080)]
    for x in np.linspace(-.014,.014,15):
        c=z[j0:j1,int((x-X0)/(X1-X0)*N)];k=len(c);i=[i for i in range(4,k-4) if c[i]<=c[max(0,i-4):i+5].min()+1e-9 and c[:i].max()>c[i]+.0006 and c[i:].max()>c[i]+.0006]
        if i:i=min(i,key=lambda i:abs(Y1-(i+j0+.5)/N*(Y1-Y0)+.063));X.append(x);Y.append(Y1-(i+j0+.5)/N*(Y1-Y0))
    p=np.polyfit(np.array(X)**2,Y,1);return float(p[1]),float(p[0])
def head(Z,tone):
    q=shape(Z);pic,eye,_=picture(Z,tone,q);r=rgb(Z.get('skin',tone))*A(1.03,1.02,1.03)*255;return dict(block=block(q),mouth=mouth(q),pic=pic,eye=eye,lid=(int(r[0])<<16)+(int(r[1])<<8)+int(r[2]))
def band(Z,y,tilt,up=.0012,n=26):
    "a line round the brow that lies on this very head: points in the units of the face"
    q=shape(Z);q=q[template()['K']==1];o=[]
    for i in range(n+1):
        a=i/n*2*math.pi;d=A(math.sin(a),0,math.cos(a));p=q-A(0,0,-.006);yy=y-tilt*math.cos(a)*.09;m=np.abs(q[:,1]-yy)<.006;r=np.hypot(p[:,0],p[:,2]);an=(p@d)/np.maximum(r,1e-6);k=m&(an>.985);o.append(A(0,yy,-.006)+d*((r[k]*an[k]).max()+up if k.any() else .09))
    o=np.array(o);r=np.linalg.norm(o[:-1]-A(0,0,-.006)-o[:-1]*A(0,1,0),axis=1);r=(np.roll(r,1)+2*r+np.roll(r,-1))/4;return [A(0,o[i%n][1],-.006)+A(math.sin(i/n*2*math.pi),0,math.cos(i/n*2*math.pi))*max(r[i%n],np.hypot(o[i%n][0],o[i%n][2]+.006)-.0004) for i in range(n+1)]
