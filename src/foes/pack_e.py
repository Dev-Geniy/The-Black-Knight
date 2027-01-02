# raw/e_body.npz + hair, raw/e_apr.npz → lab/p_eirikc.json, p_eirika.json
import numpy as np,json,base64,io,subprocess,os,sys;from PIL import Image;from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf;from scipy.sparse import coo_matrix,diags
import ehair,hand_e;OUT=os.environ.get('OUT','/root/w/lab/');A=lambda *v:np.array(v,float)
BN='pelvis spine chest neck head jaw uaL faL haL uaR faR haR thL shL ftL thR shR ftR e0 e1 e2 e3'.split();B={n:i for i,n in enumerate(BN)};M=json.load(open('raw/e_body.json'));J=np.array([M['J'].get(b,M['J']['pelvis']) for b in BN]);D=np.array([M['D'].get(b,[0,-1,0]) for b in BN]);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
HI,KD=.93,.42
SH={}
def cloth(v,w0=None,front=0):# a skirt before and behind: the bones of gown.js
    y=v[:,1];t=sm(HI+.005,HI-.25,y);f=.5+.5*np.cos(np.arctan2(v[:,0],v[:,2]/.84));f=1-(1-f)*(1-front*.75);u=sm(HI-KD+.1,HI-KD-.1,y);W=np.zeros((len(v),22));W[:,0]=1-t;W[:,18]=t*f*(1-u);W[:,19]=t*(1-f)*(1-u);W[:,20]=t*f*u;W[:,21]=t*(1-f)*u;return W
def weld(v):u,i=np.unique(np.round(v/2e-4).astype(int),axis=0,return_inverse=True);return i.ravel(),len(u)
def smoothw(v,t,W,sel,n,lam=.5):
    "the weights of the chosen points are spread over the mesh, n times"
    i,m=weld(v);e=np.concatenate([i[t[:,[0,1]]],i[t[:,[1,2]]],i[t[:,[2,0]]]]);s=np.zeros(m,bool);s[i[sel]]=1;e=e[s[e].all(1)&(e[:,0]!=e[:,1])];G=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(m,m)).tocsr();G.data[:]=1;dg=np.asarray(G.sum(1)).ravel();P=diags(1/np.maximum(dg,1))@G;X=np.zeros((m,22));c=np.zeros(m);np.add.at(X,i,W);np.add.at(c,i,1);X/=c[:,None];ok=(dg>0)&s
    for _ in range(n):Y=P@X;X[ok]+=(Y[ok]-X[ok])*lam
    o=W.copy();o[sel]=X[i[sel]];return o
def pack(name,v,n,uv,t,W,imgs,face=None,lod=(.36,.11),JJ=None,par=None,fixed=None,more=None,bare=None):
    n=np.where(np.isfinite(n).all(1,keepdims=True),n,0);n[np.abs(n).sum(1)<1e-6]=(0,1,0);n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);l1=np.abs(n).sum(1,keepdims=True);q=n/l1;ox=np.where(q[:,2:]<0,(1-np.abs(q[:,1::-1]))*np.where(q[:,:2]>=0,1,-1),q[:,:2])
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w[w<.02]=0;w/=w.sum(1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1)
    tb='/tmp/e_'+name;open(tb,'wb').write(np.array([len(v),t.size],'u4').tobytes()+v.astype('f4').tobytes()+t.astype('u4').tobytes()+uv.astype('f4').tobytes()+(fixed if fixed is not None else np.zeros(len(v))).astype('u4').tobytes());print(subprocess.check_output(['node','lode.mjs',tb,*map(str,lod)]).decode().split())
    l=np.fromfile(tb+'.lod','u4');c=l[:3];idx=l[3:]
    if bare is not None:a=idx[:c[0]].reshape(-1,3);a=a[~bare[a].any(1)].ravel();idx=np.concatenate([a,idx[c[0]:]]);c=c.copy();c[0]=len(a)
    u,first=np.unique(idx,return_index=True);order=u[np.argsort(first)];re=np.zeros(len(v),int);re[order]=np.arange(len(order));idx=re[idx].astype('<u2');v=v[order];lo=v.min(0);hi=v.max(0);p=np.round((v-lo)/(hi-lo)*65535).astype('<u2');U=np.round(np.clip(uv[order],0,1)*65535).astype('<u2');x=np.round(np.clip(ox[order],-1,1)*127).astype('i1')
    il=np.zeros((len(v),20),'u1');il[:,:6]=p.view('u1').reshape(-1,6);il[:,6:10]=U.view('u1').reshape(-1,4);il[:,10:12]=x.view('u1');il[:,12:16]=o[order];il[:,16:]=wq[order];open(tb+'.b','wb').write(np.array([len(v),len(idx)],'u4').tobytes()+il.tobytes()+idx.tobytes());subprocess.check_output(['node','../enc.mjs',tb+'.b']);raw=open(tb+'.b.enc','rb').read();e=lambda x:base64.b64encode(x).decode();ur='data:image/webp;base64,'
    def webp(im,q,size):im=Image.fromarray(im);im=im.resize(size,Image.LANCZOS) if im.size!=size else im;b=io.BytesIO();im.save(b,'WEBP',quality=q,method=5);return b.getvalue()
    alb,nor,orm=imgs;S=alb.shape[0];Ai,Ni,Ri=webp(alb,78,(S,S)),webp(np.concatenate([nor[...,0],nor[...,1]],1),70,(S*2,S)),webp(np.concatenate([orm[...,0],orm[...,1],orm[...,2]],1),55,(S*3//2,S//2))
    d=dict(n=len(v),lod=[int(a) for a in c],lo=[round(float(a),5) for a in lo],hi=[round(float(a),5) for a in hi],J=np.round(JJ if JJ is not None else J,4).tolist(),D=np.round(D,4).tolist(),par=par or M['par'],g=e(raw),a=ur+e(Ai),m=ur+e(Ni),r=ur+e(Ri))
    if face:d.update(face)
    if more:d.update(more(order,v))
    json.dump(d,open(OUT+name+'.json','w'));print(name,'vert',len(v),'tri',[int(a)//3 for a in c],'KB geo',len(raw)//1024,'pictures',(len(Ai)+len(Ni)+len(Ri))//1024)
def spread(z):
    mk=z['mk'];ix=edt(mk==0,return_distances=False,return_indices=True);return [z[k][ix[0],ix[1]].copy() for k in('alb','nor','orm')]
def shade(alb,orm,k=.55):
    ao=orm[...,2].astype(np.float32)/127.;orm[...,2]=0;return np.clip(alb*(1-k+k*np.clip(ao,0,1))[...,None],0,255).astype(np.uint8)
def clear(v,L):
    "the apron lies on the shirt: where the shirt stands further out, the hide is moved out with it, both faces together"
    from scipy.ndimage import maximum_filter,gaussian_filter as g2
    z=np.load('raw/e_body.npz');q=z['v'].astype(float);l=z['layer'];m=np.isin(l,['shirt','tail','edge','pants','belt','buckle','tong'])&(q[:,2]>-.06)&(np.abs(q[:,0])<.24);q=q[m];t=z['t'];
    import heads;NA,NY=180,260;th=lambda p:np.arctan2(p[:,0],(p[:,2]+.02)/.84);rr=lambda p:np.hypot(p[:,0],(p[:,2]+.02)/.84);ix=lambda p:(np.clip(((p[:,1]-.36)/1.1*NY),0,NY-1).astype(int),np.clip((th(p)+1.8)/3.6*NA,0,NA-1).astype(int))
    R=np.zeros((NY,NA));a=t[np.isin(l[t[:,0]],['shirt','tail','edge','pants','belt','buckle','tong'])];P=z['v'].astype(float)
    for b in((1,0,0),(0,1,0),(0,0,1),(.5,.5,0),(0,.5,.5),(.5,0,.5),(.33,.33,.34),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)):p=P[a[:,0]]*b[0]+P[a[:,1]]*b[1]+P[a[:,2]]*b[2];p=p[(p[:,2]>-.06)&(np.abs(np.arctan2(p[:,0],(p[:,2]+.02)/.84))<1.78)&(np.abs(p[:,0])<.21)];np.maximum.at(R,ix(p),rr(p))
    R=maximum_filter(R,(5,5));w=np.isin(L,['bib','apron','pocket','patch','tie','tbuckle','ttong','tend'])|(L=='rivet')|(L=='ring');I=np.full((NY,NA),9.);k=np.isin(L,['bib','apron']);np.minimum.at(I,ix(v[k]),rr(v[k]));from scipy.ndimage import minimum_filter;I=minimum_filter(I,(5,5));need=np.where((R>0)&(I<9),np.maximum(0,R+.0075-I),0)
    y=.36+(np.arange(NY)+.5)/NY*1.1;need=g2(maximum_filter(need,(9,9)),(3,3));side=np.sin(np.clip(np.abs(th(v)),0,1.57))**2*np.clip((.93-v[:,1])/.25,0,1)*.020;d=(need[ix(v)]+side)*w;r=rr(v);s=(r+d)/np.maximum(r,1e-6);o=v.copy();o[:,0]*=s;o[:,2]=(v[:,2]+.02)*s-.02+w*np.clip((.95-v[:,1])/.22,0,1)*.058*np.sin(np.clip(np.abs(th(v)),0,1.57))**2;print('apron moved out by up to',d.max().round(4),'mean',d[w].mean().round(4));return o
P2=list(M['par']);J2=J.copy();J2[18]=J2[19]=[0,HI,0];J2[20]=J2[21]=[0,HI-KD,0];P2[18]=P2[19]=0;P2[20]=18;P2[21]=19
def apron():
    z=np.load('raw/e_apr.npz');v,n,uv,t,W,L=[z[k].astype(float) if k not in('t','layer') else z[k] for k in('v','n','uv','t','bw','layer')];alb,nor,orm=spread(z);alb=shade(alb,orm)
    ap=np.isin(L,['apron','pocket','patch','tend'])|((L=='rivet')&(v[:,1]<1));W[ap]=cloth(v[ap],front=1);up=np.isin(L,['bib','strapa','strapb','ring','rivet'])&~ap;from scipy.spatial import cKDTree as KD;_,i=KD(SH['v']).query(v[up],14);W[up]=SH['W'][i].mean(1);W[np.isin(L,['tie','tbuckle','ttong'])]=np.eye(22)[0];W=smoothw(v,t,W,np.isin(L,['bib','strapa','strapb']),6);stitch(z,alb,nor,v,uv,t,L)
    v=clear(v,L);
    # the net of the cloth: 13 threads down, 11 across, in the shape the clay gave it; under each knot the thighs it must not sink into
    from scipy.spatial import cKDTree as KD;q=v[ap&(L[...]=='apron')] if (L=='apron').any() else v[ap];th=np.arctan2(q[:,0],(q[:,2]+.02)/.84);rr=np.hypot(q[:,0],(q[:,2]+.02)/.84);K=KD(np.stack([th*.2,q[:,1]],1));NX,NY=13,11;th_=np.linspace(-1.5,1.5,NX);y_=np.linspace(.95,.40,NY);g=[]
    for y in y_:
        for a in th_:d,i=K.query([a*.2,y],10);k=1/(d+.006)**2;r_=(rr[i]*k).sum()/k.sum();g.append((r_*np.sin(a),y,r_*np.cos(a)*.84-.02))
    g=np.array(g);w=SH['legs'](g)[:,[0,12,15]]
    pack('eirika',v,n,uv,t,W,(alb,nor,orm),lod=(.45,.15),JJ=J2,par=P2,more=lambda o,_:dict(cloth=dict(nx=NX,ny=NY,p=np.round(g,4).ravel().tolist(),w=np.round(w,3).ravel().tolist())));return v[ap]
def posmap(v,uv,t,S):
    import heads;p=np.column_stack([uv*S-.5,np.zeros(len(uv))]);_,i,b=heads.raster(p,t,S,S);m=i>=0;return m,i,b
def stitch(z,alb,nor,v,uv,t,L):
    "waxed thread along the top of the bib, the hem and the two sides"
    S=alb.shape[0];m,i,b=posmap(v.astype(np.float32),uv.astype(np.float32),t.astype(np.int32),S);k=np.zeros((S,S,3));k[m]=(v[t[i[m]]]*b[m][...,None]).sum(1);x,y,zz=k[...,0],k[...,1],k[...,2];ly=np.zeros((S,S),bool);ly[m]=np.isin(L[t[i[m],0]],['bib','apron'])
    an=np.arctan2(x,(zz+.02)/.84);li=[]
    for off in(.0,.0085):
        li+=[(np.abs(y-(1.388-off))<.0013,x),(np.abs(y-(.452+off))<.0014,an*.2)];xe=.100+(1.28-y)*np.tan(.20)-.020-off;li+=[(np.abs(np.abs(x)-xe)*.98<.0013)&(y>1.085)&(y<1.385)&(zz>0)and None if False else ((np.abs(np.abs(x)-xe)<.0013)&(y>1.085)&(y<1.385)&(zz>0),y)]
        li+=[((np.abs(np.abs(an)-(1.40-off*4))<.0062)&(y<.98)&(y>.47),y)]
    for q,u in li:
        q=q&m&ly;d=(u*1000/7.5)%1;th=q&(d<.62);alb[q]=(alb[q]*.55).astype(np.uint8);alb[th]=np.array([152,134,104])
        nor[th,1]=np.clip(nor[th,1].astype(int)+20,0,255).astype(np.uint8)
def seams(alb,nor,v,uv,t,L):
    "the seams of the shirt: round the arm holes, over the shoulder, along the hem of its tails"
    S=alb.shape[0];m,i,b=posmap(v.astype(np.float32),uv.astype(np.float32),t.astype(np.int32),S);k=np.zeros((S,S,3));k[m]=(v[t[i[m]]]*b[m][...,None]).sum(1);x,y,zz=k[...,0],k[...,1],k[...,2];ls=np.zeros((S,S),bool);lt=ls.copy();ls[m]=L[t[i[m],0]]=='shirt';lt[m]=L[t[i[m],0]]=='tail';ax=np.abs(x);an=np.arctan2(x,zz)
    ah=ax-(.150+.020*sm(1.30,1.44,y));li=[(ls&(y>1.27)&(np.abs(ah)<.0016),None,0),(ls&(y>1.27)&(np.abs(ah+.0070)<.0011),y+zz,1),(ls&(y>1.40)&(ax<.158)&(np.abs(zz+.026)<.0015),None,0),(ls&(y>1.40)&(ax<.158)&(np.abs(zz+.019)<.0011),ax,1),(lt&(np.abs(y-.7230)<.0011),an*.18,1),(lt&(np.abs(y-.7300)<.0008),None,0)]
    for q,u,th in li:
        if not th:alb[q]=(alb[q]*.45).astype(np.uint8);continue
        e=q&(((u*1000/6)%1)<.58);alb[q]=(alb[q]*.7).astype(np.uint8);alb[e]=np.array([84,92,102]);nor[e,1]=np.clip(nor[e,1].astype(int)+16,0,255).astype(np.uint8)
def hairline(alb,nor,v,uv,t,L):
    "the forehead is of one colour with the face up to the hair, and the dark ground of the hair has no edge: it thins out into the skin hair by hair"
    S=alb.shape[0];m,i,b=posmap(v.astype(np.float32),uv.astype(np.float32),t.astype(np.int32),S);q=((v[t[i[m]]]*b[m][...,None]).sum(1)-A(*M['hc']))/M['hg'];l=L[t[i[m],0]];x,y,z_=q.T
    f=np.load('raw/e_face.npy');N=f.shape[0];yy=.075-(np.arange(N)[:,None]+.5)/N*.2;xx=np.abs(-.08+(np.arange(N)[None]+.5)/N*.16);k=(f[...,3]>.9)&(yy>.034)&(yy<.046)&(xx<.035);c=np.clip(np.median(f[k][:,:3],0),0,1);c=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)*255;print('forehead',c.round(),k.sum())
    R=np.random.default_rng(6);from scipy.ndimage import gaussian_filter1d as g1;n=g1(R.random(900),1.1,mode='wrap');n=(n-n.min())/np.ptp(n);e=np.linalg.norm((q-A(0,-.030,.108))/A(.0850,.1130,.0790),axis=1)-1;th=np.arctan2(y+.03,np.abs(x))+.35*e;h=n[((th/np.pi%1)*899).astype(int)]
    w=np.zeros(len(q));bo=(l=='body')&(y>.02);w[bo]=(sm(.026,.042,y)*sm(-.03,.01,z_))[bo];k2=(l=='body')&(e<.10)&(e>-.3)&(y>-.045)&(z_>-.03)&(alb[m].max(1)<95);w[k2]=1;ha=l=='hair';w[ha]=(1-sm(-.02,.24,e+.16*(h-.5)))[ha]*sm(-.045,-.015,y[ha]);a=alb[m].astype(float);g_=a[ha].mean(1,keepdims=True);a[ha]=g_*A(.52,.60,.78);alb[m]=np.clip(a+(c-a)*w[:,None],0,255).astype(np.uint8);o=nor[m].astype(float);nor[m]=(o+(128-o)*(w*.7)[:,None]).astype(np.uint8)
def lips(alb,v,uv,t):
    "the line between the closed lips is dark"
    S=alb.shape[0];m,i,b=posmap(v.astype(np.float32),uv.astype(np.float32),t.astype(np.int32),S);p=(v[t[i[m]]]*b[m][...,None]).sum(1);F=M['face'];g=1/F['q'][0];x=p[:,0]/g;y=(p[:,1]-F['q'][1])/g;z=(p[:,2]-F['q'][3])/g+.004;m0,m1=M['mouth'];d=np.abs(y-(m0+m1*np.minimum(x*x,.0006)))/np.maximum(.0013*(1-.5*np.abs(x)/.021),.0004);k=np.clip(1-d*d*.5,0,1)*(np.abs(x)<.0215)*sm(.0215,.016,np.abs(x))*(z>.05)*.80;a=alb[m].astype(float);alb[m]=np.clip(a*(1-k[:,None])+np.array([46,20,18])*k[:,None],0,255).astype(np.uint8);print('lip points',int((k>.1).sum()))
def legs(v,W,L):
    "how much of each thigh is in a point that lies over the trousers"
    from scipy.spatial import cKDTree as KD;m=L=='pants';K=KD(v[m]);w=W[m]/np.maximum(W[m].sum(1,keepdims=True),1e-6)
    def f(p):
        d,i=K.query(p,24);k=1/(d+.01)**2;o=(w[i]*k[...,None]).sum(1)/k.sum(1)[:,None];x=sm(-.075,.075,p[:,0]);a=o[:,[12,15]].sum(1);b=o[:,[13,16]].sum(1);c=sm(.97,.88,p[:,1]);a=np.maximum(a+b,0)*c;o=np.zeros((len(p),22));o[:,12]=a*(1-x);o[:,15]=a*x;o[:,0]=1-a;return o
    SH['legs']=f;return f
def body():
    import make_e_mouth as mm
    z=dict(np.load('raw/e_body.npz'));alb,nor,orm=spread(z);S=alb.shape[0];alb=shade(alb,orm);v,n,uv,t,W,L=[z[k].astype(float) if k not in('t','layer') else z[k] for k in('v','n','uv','t','bw','layer')]
    v,n,uv,t,W,L,side=mm.mouth(v,n,uv,t,W,L,z,M,(alb,nor,orm));W=mm.jaw(v,W,L,side,M)
    lips(alb,v,uv,t);seams(alb,nor,v,uv,t,L);hairline(alb,nor,v,uv,t,L)
    # the shoulder is one cloth: its weights go over from the breast to the arm little by little
    for s,q in(('L',-1),('R',1)):
        U,E,H=J[B['ua'+s]],J[B['fa'+s]],J[B['ha'+s]];d=(E-U)/np.linalg.norm(E-U);d2=(H-E)/np.linalg.norm(H-E);on=(L=='shirt')&(v[:,0]*q>.08)
        x=(v-U)@d;y=v[:,0]*q;pd=np.linalg.norm(np.cross(v-U,d),axis=1);a=sm(-.060,.085,x+.55*(y-.187))*np.where(x>.02,sm(.098,.070,pd),1);e=sm(-.050,.050,(v-E)@d2);k=on&(a>0);tr=W[:,:6].sum(1)
        base=np.zeros((len(v),22));c=sm(1.12,1.22,v[:,1]);base[:,2]=c;base[:,1]=1-c;arm=np.zeros((len(v),22));arm[:,B['ua'+s]]=1-e;arm[:,B['fa'+s]]=e;m=on&(y>.11);W[m]=(base*(1-a[:,None])+arm*a[:,None])[m]
    W=smoothw(v,t,W,L=='shirt',26);SH['v']=v[L=='shirt'];SH['W']=W[L=='shirt'];W=smoothw(v,t,W,L=='pants',10);tl=np.isin(L,['tail','tongue']);W[tl]=legs(v,W,L)(v[tl]);W=smoothw(v,t,W,L=='boot',8);W=smoothw(v,t,W,(L=='body')&(v[:,1]<1.52),5)
    # the belt and what hangs on it goes with the hips
    # ---- hair: blades in the last strip of the picture
    hl=ehair.locks();hm=ehair.plain(hl);V,N,Uh,T=ehair.mesh(hm);c,g=A(*M['hc']),M['hg'];br,gr=ehair.strands(512,S//64);y0=int(S*.9375);hb=S-y0;h_,w_=br.shape;br=np.asarray(Image.fromarray(br.astype(np.float32)).resize((S//2,hb),Image.LANCZOS));gr=np.asarray(Image.fromarray(gr.astype(np.float32)).resize((S//2,hb),Image.LANCZOS));x=np.arange(S//2)/(S//2)
    root=sm(0,.35,x)[None];col=(np.array([10,12,17])[None,None]*(1-br[...,None])+np.array([40,47,62])[None,None]*br[...,None])*(.55+.45*root[...,None]);alb[y0:,:S//2]=np.clip(col,0,255);alb[y0:,S//2:]=alb[y0:,:S//2];nor[y0:]=128;ny=np.clip(128+gr*62,0,255).astype(np.uint8);nor[y0:,:S//2,1]=ny;nor[y0:,S//2:,1]=ny;orm[y0:]=np.array([118,0,0]);orm[y0:,:S//2,0]=np.clip(178-34*br,0,255);orm[y0:,S//2:,0]=orm[y0:,:S//2,0]
    Uh=np.stack([Uh[:,0]*.5,.9375+(.02+.96*Uh[:,1])*.0625],1);o=len(v);v=np.concatenate([v,V*g+c]);n=np.concatenate([n,N]);uv=np.concatenate([uv,Uh]);t=np.concatenate([t,T+o]);Wh=np.zeros((len(V),22));Wh[:,4]=1;W=np.concatenate([W,Wh]);L=np.concatenate([L,np.array(['lock']*len(V))]);alb=np.ascontiguousarray(alb);
    v,n,uv,t,W,L=cord(v,n,uv,t,W,L,alb,nor,orm,S)
    json.dump(dict(c=c.tolist(),g=g,L=[dict(p=np.round(l['p'],5).ravel().tolist(),w=round(l['w'],5),k=l['kind'],r=round(float(l['r']),4)) for l in hl]),open(OUT+'hair.json','w'))
    f=np.load('raw/e_face.npy');c_=np.clip(f[...,:3],0,1);c_=np.where(c_<=.0031308,c_*12.92,1.055*np.maximum(c_,1e-6)**(1/2.4)-.055);b=io.BytesIO();Image.fromarray((np.concatenate([c_,f[...,3:4]],-1)*255+.5).astype(np.uint8),'RGBA').resize((768,768),Image.LANCZOS).save(b,'WEBP',quality=88,alpha_quality=90);F=dict(M['face']);F['eye']=M['eye'];JD={k:np.array(q) for k,q in M['J'].items()};V0=v.copy()
    def hands(order,_):
        o=V0[order];ids,mid,shut,nn=[],[],[],[];N0=(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9))[order];l=L[order]
        for s,q in(('L',-1),('R',1)):
            H,D_,fr,inn=hand_e.frame(JD,s,q);k=np.where((l=='body')&((o-H)@D_>.002)&(np.linalg.norm(o-H,axis=1)<.24))[0];a,_m=hand_e.skin(o[k],JD,s,q,.0205,.5);b,R=hand_e.skin(o[k],JD,s,q,.0205,1);nr=np.einsum('nij,nj->ni',R,N0[k]);mv=np.linalg.norm(b-o[k],axis=1)>1e-5;ids.append(k[mv]);mid.append((a-o[k])[mv]);shut.append((b-o[k])[mv]);nn.append(nr[mv])
        def tuck(o,l):w=sm(0,.055,o[:,2])*sm(1.0,.93,o[:,1])*np.isin(l,['tail','tongue']);i=np.where(w>.01)[0];j=np.where(np.isin(l,['tail','tongue','cord']))[0];sw=np.where(l[j]=='cord',.35*sm(1.50,1.36,o[j,1]),np.where(l[j]=='tail',sm(.95,.72,o[j,1]),sm(1.0,.86,o[j,1])));print('sway',len(j),set(l[j]));return dict(si=base64.b64encode(j.astype('<u2').tobytes()).decode(),sw=base64.b64encode(np.round(sw*255).astype('u1').tobytes()).decode(),ti=base64.b64encode(i.astype('<u2').tobytes()).decode(),t=base64.b64encode(np.round(w[i]*255).astype('u1').tobytes()).decode())
        ids=np.concatenate(ids);m=np.concatenate(mid+shut);m=np.concatenate([np.concatenate(mid),np.concatenate(shut)],1);nn=np.concatenate(nn);print('hand points',len(ids),'farthest',np.abs(m).max().round(3))
        return dict(fist=dict(n=len(ids),i=base64.b64encode(ids.astype('<u2').tobytes()).decode(),d=base64.b64encode(np.round(m/.16*32767).astype('<i2').tobytes()).decode(),m=base64.b64encode(np.round(nn*127).astype('i1').tobytes()).decode(),**tuck(o,l)),hair=json.load(open(OUT+'hair.json')))
    fx=np.zeros(len(v));fx[(np.abs(v[:,0])<.05)&(v[:,2]>.05)&(v[:,1]>1.60)&(v[:,1]<1.72)&(L=='body')]=1
    # the locks over the brow stay whole in the lighter bodies too
    e=o
    for q_,l in enumerate(hm):
        k=(8 if l['kind']!='strand' else 9)*5
        if l['kind'] in('strand','fall') or l['kind']=='fringe' and q_%2:fx[e:e+k]=1
        e+=k
    pack('eirikc',v,n,uv,t,W,(alb,nor,orm),face=dict(f='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),face=F),JJ=J2,par=P2,fixed=fx,lod=(.215,.05),more=hands,bare=L=='lock')
    return v[L=='tail']
def tube(P,r,closed=False,k=6,up=None):
    P=np.asarray(P,float);r=np.broadcast_to(r,len(P));tn=np.roll(P,-1,0)-np.roll(P,1,0) if closed else np.gradient(P,axis=0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);V,N,T=[],[],[];a=np.cross(tn[0],[.3,1,.2]);m=len(P)
    for i in range(m):
        a=a-tn[i]*(a@tn[i]);a/=np.linalg.norm(a);b=np.cross(tn[i],a)
        for j in range(k):q=j/k*6.28318;d=a*np.cos(q)+b*np.sin(q);V.append(P[i]+d*r[i]);N.append(d)
    for i in range(m if closed else m-1):
        for j in range(k):a_,b_,c,d=i*k+j,i*k+(j+1)%k,((i+1)%m)*k+j,((i+1)%m)*k+(j+1)%k;T+=[[a_,b_,c],[b_,d,c]]
    V,N,T=np.array(V),np.array(N),np.array(T);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);return V,N,(T if (f*N[T[:,0]]).sum()>0 else T[:,::-1])
def hem(v,n,t,L):
    "where the shirt ends on the neck and breast: that line, smoothed, for a sewn edge"
    i,m=weld(v);p=np.zeros((m,3));p[i]=v;lay=np.zeros(m,int);lay[i]=(L=='shirt');nn=np.zeros((m,3));nn[i]=n;ok=np.zeros(m,bool);ok[i]=np.isin(L,['shirt','body'])&(v[:,1]>1.30)&(np.abs(v[:,0])<.11);T=i[t];T=T[ok[T].all(1)];import collections;G=collections.defaultdict(set)
    for a in T:
        e=[tuple(sorted((a[j],a[(j+1)%3]))) for j in range(3) if lay[a[j]]!=lay[a[(j+1)%3]]]
        if len(e)==2:G[e[0]].add(e[1]);G[e[1]].add(e[0])
    best=[];seen=set()
    for s0 in G:
        if s0 in seen:continue
        c=[s0];seen.add(s0)
        while True:
            q=[x for x in G[c[-1]] if x not in seen]
            if not q:break
            c.append(q[0]);seen.add(q[0])
        if len(c)>len(best):best=c
    P=np.array([(p[a]+p[b])/2 for a,b in best]);N=np.array([nn[a] if lay[a] else nn[b] for a,b in best]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[P,P[:1]],axis=0),axis=1))];k=int(d[-1]/.007);u=np.linspace(0,d[-1],k+1)[:-1];f=lambda X:np.stack([np.interp(u,d,np.r_[X,X[:1]][:,j]) for j in range(3)],1)
    from scipy.ndimage import gaussian_filter1d as g1;P,N=g1(f(P),1.6,axis=0,mode='wrap'),g1(f(N),2,axis=0,mode='wrap');N/=np.linalg.norm(N,axis=1,keepdims=True);print('hem',len(best),k,'gap',np.linalg.norm(P[0]-P[-1]).round(4),P[:,1].min().round(3),P[:,1].max().round(3));return P+N*.0006
def cord(v,n,uv,t,W,L,alb,nor,orm,S):
    "a cord round the neck and on it the first thing he forged: a ring bent out of a nail, with its head left on"
    from scipy.spatial import cKDTree as KD;sk=(L=='body')&(v[:,1]>1.38)&(v[:,1]<1.56);p=v[sk];nn=n[sk];Wk=W[sk];K=KD(p);o=[]
    def on(q,e):
        for _ in range(3):d,i=K.query(q,6);c=p[i].mean(0);m=nn[i].mean(0);m/=np.linalg.norm(m);q=q+m*(e-(q-c)@m)
        return q
    y0=int(S*.9375);x0=S-S//32;x1=S-S//16;G=A(0,1.402,.085);Z=[]
    for a in np.linspace(-1,1,41):
        b=abs(a);s=np.sign(a);u=min(1,b/.42);
        q=A(s*.047*u**.9,G[1]+.100*u**1.25,.085-.045*u) if b<.42 else A(s*.060*np.cos((b-.42)/.58*1.5708),1.502+.022*np.sin((b-.42)/.58*1.5708),.034-.100*np.sin((b-.42)/.58*1.5708));Z.append(on(q,.0030))
    Z=np.array(Z);X=Z.copy()
    for _ in range(3):X[1:-1]=(X[:-2]+X[1:-1]*2+X[2:])/4
    E=hem(v,n,t,L);V0,N0,T0=tube(E,.0037,True,k=6);x2=S-S//8;alb[y0:,x2:x1]=(33,39,46);nor[y0:,x2:x1]=128;orm[y0:,x2:x1]=(232,0,0);yy=np.arange(S-y0)[:,None];alb[y0:,x2:x1]=(alb[y0:,x2:x1]*(.8+.3*((yy%8)/8.)[...,None])).astype(np.uint8)
    V1,N1,T1=tube(X,.0019,k=5);g=X[20];c=g+A(0,-.0165,.0030);q=np.linspace(0,2*np.pi,15)[:-1];V2,N2,T2=tube(np.stack([c[0]+.0125*np.sin(q),c[1]+.0135*np.cos(q),c[2]+.0015*np.sin(q)],1),.0023+.0007*np.cos(q*1+2.5),True,k=6);V3,N3,T3=tube(np.array([c+A(.0105,.006,.001),c+A(.0135,.0085,.0022),c+A(.0150,.0100,.0026)]),[.0026,.0042,.0036],k=6)
    alb[y0:,x0:]=(118,112,104);nor[y0:,x0:]=128;orm[y0:,x0:]=(92,235,0);alb[y0:,x1:x0]=(52,36,26);nor[y0:,x1:x0]=128;orm[y0:,x1:x0]=(205,0,0);yy=np.arange(S-y0)[:,None];alb[y0:,x1:x0]=(alb[y0:,x1:x0]*(.75+.35*((yy+np.arange(x0-x1)[None])%12/12.)[...,None])).astype(np.uint8)
    for V,N,T,u in((V0,N0,T0,(S-S*3//32)/S),(V1,N1,T1,(x1+S//64)/S),(V2,N2,T2,(x0+S//64)/S),(V3,N3,T3,(x0+S//64)/S)):
        o=len(v);w=np.zeros((len(V),22));
        if V is V1:d,i=K.query(V,8);w=Wk[i].mean(1)
        elif V is V0:q=(L=='shirt')|(L=='body');d,i=KD(v[q]).query(V,6);w=W[q][i].mean(1)
        else:w[:,2]=1
        h=(np.arange(len(V))//5%8)/8.;v=np.concatenate([v,V]);n=np.concatenate([n,N]);uv=np.concatenate([uv,np.stack([np.full(len(V),u)+(np.arange(len(V))%5-2)*.0015,.945+.045*h],1)]);t=np.concatenate([t,T+o]);W=np.concatenate([W,w]);L=np.concatenate([L,np.array(['cord']*len(V))])
    return v,n,uv,t,W,L
def profile(ap,tl):
    "how far the cloth stands off at every height, for gown.js"
    lo=float(ap[:,1].min());ln=HI-lo;rf,rb=[],[]
    for i in range(14):
        y=HI-(i+.5)*ln/14;m=(np.abs(ap[:,1]-y)<ln/28)&(np.abs(ap[:,0])<.16)&(np.abs(ap[:,0])>.07)&(ap[:,2]>0);rf.append(float(np.percentile(ap[m,2],45))-.022 if m.any() else rf[-1]);m=(np.abs(tl[:,1]-y)<ln/28)&(np.abs(tl[:,0])<.16)&(np.abs(tl[:,0])>.07)&(tl[:,2]<0);rb.append(float(np.percentile(-tl[m,2],75)) if m.any() else .60)
    json.dump(dict(len=ln,rf=rf,rb=rb,dy=HI-float(J[0][1]),cloth=[],lo=lo,man=1),open(OUT+'gown.json','w'));print('gown',ln,np.round(rf,3),np.round(rb,3))
if __name__=='__main__':body();apron()
