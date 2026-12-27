# what is not skin: the eyes, the lashes, the shoes, the jewels. Things of one colour take it from small squares in the corner of the picture
import numpy as np,math
from paint import lin,sm,ss,noise,fbm,A
from scipy.spatial import cKDTree
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-15)
SW={};
def build(d):
    S=d['S'];NB=d['NB'];BI=d['BI'];R=d['R'];Q,N2,X2,EYE=d['Q'],d['N2'],d['X2'],d['EYE'];out=[];J=d['J']
    def swatch(k,i,col,ro,mt,var=.0):# 40 texels wide
        x,y=1692+44*(i%8),830+44*(i//8);n=R.rand(40,40)
        d['img'][y:y+40,x:x+40]=lin(col)*(1+var*(n[...,None]-.5));d['RG'][y:y+40,x:x+40]=ro;d['MT'][y:y+40,x:x+40]=mt;d['OC'][y:y+40,x:x+40]=1;d['M'][y:y+40,x:x+40]=True;SW[k]=((x+20)/S,(y+20)/S)
    swatch('gold',0,0xD9A94E,.24,1.0,.06);swatch('gold2',1,0x9C6E28,.42,1.0,.08);swatch('stone',2,0xF4F1F2,.06,.15);swatch('pearl',3,0xEFE4DA,.20,.05);swatch('lash',4,0x0A0706,.95,0);swatch('shoe',5,0x1F1619,.30,0,0);swatch('sole',6,0x1B1416,.62,0,.1);swatch('seam',7,0x2A1F22,.45,0,.1);swatch('emer',8,0x0E6B48,.07,.1)
    def put(v,n,t,uv,w,kd,ex=None):out.append((np.asarray(v,float),nz(np.asarray(n,float)),np.asarray(uv,float) if not isinstance(uv,str) else np.tile(SW[uv],(len(v),1)),np.asarray(t,np.int64),w if not isinstance(w,str) else np.eye(NB)[[BI[w]]].repeat(len(v),0),np.full(len(v),kd),ex or [np.zeros((len(v),3)) for _ in range(3)]))
    def tube(pts,rad,k=8,close=False):# a round thread along points
        p=np.asarray(pts,float);n=len(p);r=np.broadcast_to(rad,n);T=np.gradient(p,axis=0) if not close else np.roll(p,-1,0)-np.roll(p,1,0);T=nz(T);u=A(0,1,0) if abs(T[0][1])<.9 else A(0,0,1);V_=[];N_=[]
        for i in range(n):
            u=nz(u-T[i]*(u@T[i]));w=np.cross(T[i],u);a=np.arange(k)/k*2*math.pi;o=np.cos(a)[:,None]*u+np.sin(a)[:,None]*w;V_.append(p[i]+o*r[i]);N_.append(o)
        t=[];m=n if close else n-1
        for i in range(m):
            for j in range(k):a,b,c,e=i*k+j,i*k+(j+1)%k,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k;t+=[(a,b,c),(b,e,c)]
        return np.concatenate(V_),np.concatenate(N_),np.array(t)
    def ball(c,r,nu=14,nv=10,Rm=np.eye(3)):
        v=[];t=[]
        for i in range(nv+1):
            for j in range(nu):a=i/nv*math.pi;b=j/nu*2*math.pi;v.append((math.sin(a)*math.cos(b),math.cos(a),math.sin(a)*math.sin(b)))
        for i in range(nv):
            for j in range(nu):a,b,c_,e=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j,(i+1)*nu+(j+1)%nu;t+=[(a,b,c_),(b,e,c_)]
        v=np.array(v);r=np.asarray(r,float)*np.ones(3);return (v*r)@Rm.T+c,(v/r)@Rm.T,np.array(t)
    def stone(c,r,out_,up=A(0,1,0),n=8,long=1.):# a cut stone: a table, a girdle, flat facets with their own light
        z=nz(out_);y=nz(up-z*(up@z));x=np.cross(y,z);P=lambda a,q,h:c+x*math.sin(a)*r*q+y*math.cos(a)*r*q*long+z*r*h;f=[]
        for i in range(n):
            a,b=i/n*2*math.pi,(i+1)/n*2*math.pi;m=(a+b)/2;f+=[(P(a,1,0),P(b,1,0),P(m,.58,.42)),(P(a,1,0),P(m,.58,.42),P(a-math.pi/n,.58,.42)),(P(m,.58,.42),P(m-2*math.pi/n,.58,.42),c+z*r*.42)]
        v=np.array(f).reshape(-1,3);k=np.cross(v[1::3]-v[0::3],v[2::3]-v[0::3]);fl=(k@z)<0;v=v.reshape(-1,3,3);v[fl]=v[fl][:,[0,2,1]];k[fl]*=-1;return v.reshape(-1,3),np.repeat(k,3,0),np.arange(len(v)*3).reshape(-1,3)
    # ===== the eyes: the picture of the iris is stretched towards the middle, where it is looked at
    E0,EW=(1692,1000),340;yy,xx=np.mgrid[0:EW,0:EW];X=(xx+.5)/EW*2-1;Y=(yy+.5)/EW*2-1;rr=np.hypot(X,Y);an=np.arctan2(X,-Y);TH=np.clip(rr,1e-6,1)**(1/.56)*math.radians(105);I=math.radians(25)
    k=TH/I;pn=np.stack([np.cos(an)*3,np.sin(an)*3,k*1.2],-1).reshape(-1,3);fb=noise(pn*A(1,1,.25),7).reshape(EW,EW)*.6+noise(pn*A(1,1,.18)+2,17).reshape(EW,EW)*.5;big=noise(pn*A(1,1,.8)+5,1.7).reshape(EW,EW)
    c=np.tile(lin(0xE7DFDA),(EW,EW,1)).astype(float);mx=lambda c,h,a:c+(lin(h)-c)*np.clip(a,0,1)[...,None]
    ve=noise(np.stack([X*9,Y*9,X*0],-1).reshape(-1,3),1.0).reshape(EW,EW);ve2=noise(np.stack([X*21,Y*21,X*0+4],-1).reshape(-1,3),1.0).reshape(EW,EW);c=mx(c,0xC98A80,.10+.45*ss(1.4,3.4,k)*.7);c=mx(c,0xB84A42,.38*np.exp(-(ve/.05)**2)*ss(1.3,2.4,k)+.22*np.exp(-(ve2/.06)**2)*ss(1.5,2.8,k))
    ir=np.zeros((EW,EW,3))+lin(0x5E8CA8);ir=ir*(1+.55*fb)[...,None];ir=mx(ir,0xA6C6D2,.50*ss(.05,.6,fb));ir=mx(ir,0x9A7C48,.62*np.exp(-((k-.47)/.12)**2)*(1+.6*big));ir=mx(ir,0x24353F,ss(.74,1.0,k)*.86);ir=ir*(1-.30*np.exp(-((Y+.55)/.35)**2))[...,None];ir=mx(ir,0x050404,ss(.40,.355,k+.012*fb))
    a=ss(1.06,.955,k);c=c*(1-a)[...,None]+ir*a[...,None];x,y=E0;s_=np.s_[y:y+EW,x:x+EW];d['img'][s_]=c;d['RG'][s_]=.05;d['MT'][s_]=0;d['OC'][s_]=1;d['M'][s_]=True
    r0=.01443
    for q,s in(('L',1),('R',-1)):
        v=[];t=[];uv=[];nu,ths=36,[0,5,10,15,20,24,28,34,42,52,64,78,94]
        for i,th in enumerate(ths):
            h=math.radians(th);bulge=.00105*ss(math.radians(29),math.radians(8),h);m=1 if i==0 else nu
            for j in range(m):a_=j/nu*2*math.pi;r=r0+bulge;v.append((math.sin(a_)*math.sin(h)*r,math.cos(a_)*math.sin(h)*r,math.cos(h)*r));rr_=(h/math.radians(105))**.56;uv.append(((x+EW/2+math.sin(a_)*rr_*EW/2)/S,(y+EW/2-math.cos(a_)*rr_*EW/2)/S))
        for j in range(nu):t.append((0,1+j,1+(j+1)%nu))
        for i in range(1,len(ths)-1):
            for j in range(nu):a_,b,c_,e=1+(i-1)*nu+j,1+(i-1)*nu+(j+1)%nu,1+i*nu+j,1+i*nu+(j+1)%nu;t+=[(a_,c_,b),(b,c_,e)]
        v=np.array(v);t=np.array(t);kf=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
        if (kf*v[t[:,0]]).sum()<0:t=t[:,::-1]
        nn=d['normals'](v,t);put(v+EYE*A(s,1,1),nn,t,uv,'ey'+q,2003)
    # ===== the lashes: each is a thread of its own that grows from the rim of the lid
    V0=Q;lr=d['lid'];tree=None
    for s in(1,-1):
        for up in(1,0):
            rel=Q-EYE*A(s,1,1);o=rel*A(s,1,1);rg=3.75 if up else 3.6;ang=np.arctan2(o[:,1],o[:,0]);ok=(np.abs(lr-rg)<.45)&(np.linalg.norm(rel,axis=1)<.03);o_=np.where(ok)[0]
            # the rim as a line: points by angle, averaged
            A0=np.linspace(math.radians(8),math.radians(176),60) if up else np.linspace(math.radians(-6),math.radians(-150),40);line=[];wl=[];el=[]
            for a_ in A0:
                w=np.exp(-((np.angle(np.exp(1j*(ang[o_]-a_))))/.09)**2-((lr[o_]-rg)/.22)**2)+1e-12;w/=w.sum();line.append(w@Q[o_]);wl.append(w@X2[o_]);el.append([w@e[o_] for e in d['ex']])
            line=np.array(line);wl=np.array(wl);el=np.array(el);nL=86 if up else 40;vv=[];nn=[];tt=[];ww=[];ee=[[],[],[]]
            for i in range(nL):
                u=(i+.5)/nL+(R.rand()-.5)*.008;f=u*(len(A0)-1);i0=min(int(f),len(A0)-2);fr=f-i0;p=line[i0]*(1-fr)+line[i0+1]*fr;w=wl[i0]*(1-fr)+wl[i0+1]*fr;ei=el[i0]*(1-fr)+el[i0+1]*fr# u: 0 at the outer corner
                od=nz((p-EYE*A(s,1,1))*A(1,.6,1));fan=A(s*np.interp(u,[0,.35,1],[.85,.30,-.42]),0,0);cl=math.sin(i*2.4)*.10
                if up:L=np.interp(u,[0,.18,.5,1],[.0074,.0088,.0078,.0042])*(.82+.28*R.rand());d0=nz(od*.9+A(0,-.02,.35)+fan*.8+A(cl*s,0,0));curl=.95
                else:L=np.interp(u,[0,.3,1],[.0040,.0036,.0020])*(.75+.4*R.rand());d0=nz(od*.8+A(0,-.35,.3)+fan*.7+A(cl*s,0,0));curl=-.05
                sd=nz(np.cross(d0,A(0,1,0)));m=4;w0=.00017 if up else .00012;b0=len(vv)
                for j in range(m+1):
                    q=j/m;c_=p+d0*L*q+A(0,1,0)*L*curl*q*q*.62;hw=w0*(1-.82*q)
                    for g_ in(-1,1):vv.append(c_+sd*hw*g_);nn.append(nz(A(0,.5,.8)));ww.append(w);[ee[z].append(ei[z]) for z in range(3)]
                for j in range(m):a_=b0+j*2;tt+=[(a_,a_+1,a_+2),(a_+1,a_+3,a_+2),(a_,a_+2,a_+1),(a_+1,a_+2,a_+3)]
            put(vv,nn,tt,'lash',np.array(ww),1000,[np.array(e) for e in ee])
    # ===== the shoes: pumps lofted over the foot. Rows run from the heel to the toe, columns from the bottom up both sides
    ft_=X2[:,BI['ftL']]+X2[:,BI['toeL']];fv=(ft_>.5)&(Q[:,1]<.13);v=Q[fv];w=X2[fv];zs0,zs1=v[:,2].min(),v[:,2].max()
    zz=np.linspace(zs0+.004,zs1-.004,44);cut=lambda z:np.interp(z,[-.075,-.05,-.018,.018,.046,.074,.090],[.083,.072,.051,.040,.041,.041,.041])
    m_=[]
    for z_ in zz:
        q=v[(np.abs(v[:,2]-z_)<.005)];q=q[q[:,1]<cut(z_)+.004];m_.append((q[:,0].min(),q[:,0].max(),q[:,1].min(),np.percentile(q[:,1],98)))
    m_=np.array(m_)
    for _ in range(4):m_[1:-1]=(m_[:-2]+2*m_[1:-1]+m_[2:])/4
    tip=zs1+.013;NR=40;NC=17;zb=zs0-.0022;zr=np.concatenate([zb+.030*(1-np.cos(np.linspace(0,math.pi/2,9)))[:-1]*1.0,np.linspace(zb+.030,.080,17)[:-1],.080+(tip-.080)*np.sin(np.linspace(0,math.pi/2,15))]);NR=len(zr)
    f_=lambda j,z:np.interp(z,zz,m_[:,j]);cx=(f_(0,zr)+f_(1,zr))/2;hw=(f_(1,zr)-f_(0,zr))/2+.0026
    # the plan: round behind, coming to a soft point before
    zh_=zb+.030;hh=np.interp(zh_,zr,hw);hw=np.where(zr<zh_,hh*np.sqrt(np.clip(1-((zh_-zr)/.030)**2,0,1)),hw);zt=.062;ht0=np.interp(zt,zr,hw);ut=np.clip((zr-zt)/(tip-zt),0,1);hw=np.where(zr>zt,ht0*np.clip(1-ut**2.1,0,1)**.78,hw);cx=cx+np.where(zr>zt,(np.interp(zt,zr,cx)-.002-cx)*sm_(ut*1.2),0)
    bt=np.minimum(f_(2,zr),.050);bt=np.where(zr>.03,np.minimum(bt,.0045+.004*ut**2),bt)-.0012
    tp=np.maximum(f_(3,zr)+.0030,0);tt0=np.interp(zt,zr,tp);tp=np.where(zr>zt,bt+.0055+(tt0-bt-.0055)*np.clip(1-ut**1.9,0,1)**.62,tp);tp=np.where(zr<.045,np.maximum(tp,cut(zr)+.006),tp)
    tp=tp+.0060*np.exp(-((zr-.058)/.020)**2);hw=hw+.0018*np.exp(-((zr-.050)/.022)**2)
    for a_ in(cx,hw,bt,tp):
        for _ in range(2):a_[1:-1]=(a_[:-2]+2*a_[1:-1]+a_[2:])/4
    thr=.0660;lm=cut(zr);P_=np.zeros((NR,NC+4,3));
    for i in range(NR):
        z_=zr[i];H_=tp[i]-bt[i];ym=bt[i]+H_*.42
        def sec(ph):# 0 at the bottom, pi at the top
            c_,s_=-math.cos(ph),math.sin(ph);pe=2.1 if c_>0 else 3.2;r_=(abs(c_)**pe+abs(s_)**pe)**(-1/pe);return cx[i],hw[i]*s_*r_,ym+(tp[i]-ym if c_>0 else ym-bt[i])*c_*r_
        if z_>=thr:om=math.pi
        else:
            # how far up the sides: the line of the cut, closing in a round over the toes
            q=np.linspace(.3,math.pi,120);ys=np.array([sec(a_)[2] for a_ in q]);om=q[np.argmax(ys>=min(lm[i],ys.max()-1e-5))];g_=max(0,(z_-.030)/(thr-.030));om=om+(math.pi-om)*(1-math.sqrt(max(0,1-g_**3.2)))
        for j in range(NC):
            a_=om*(j/(NC-1)*2-1);x_,dx,y_=sec(abs(a_));P_[i,j+2]=(x_+math.copysign(dx,a_) if a_ else x_,y_,z_)
        for e_,(a,b) in((2,(1,0)),(NC+1,(NC+2,NC+3))):
            p_=P_[i,e_];s_=1 if e_==2 else -1;k_=0 if z_>=thr else 1;zi=.0022*max(0,1-(z_-zb)/.022)*k_;P_[i,a]=p_+A(s_*.0016*k_,-.0002*k_,zi);P_[i,b]=p_+A(s_*.0024*k_,-.0100*k_,zi*1.3)
    nc=NC+4;ii=lambda i,j:i*nc+j;T_=[(ii(i,j),ii(i,j+1),ii(i+1,j),ii(i,j+1),ii(i+1,j+1),ii(i+1,j)) for i in range(NR-1) for j in range(nc-1) if not(zr[i]>=thr and (j<2 or j>=NC+1))];T_=np.array(T_).reshape(-1,3);PV=P_.reshape(-1,3);nn=d['normals'](PV,T_);
    if ((PV-PV.mean(0))*nn)[(PV[:,1]>.01)&(PV[:,2]>.07)].sum()<0:T_=T_[:,::-1];nn=-nn
    # both edges of the toe meet on top
    for i in range(NR):
        if zr[i]>=thr:q=nn[ii(i,2)]+nn[ii(i,NC+1)];nn[ii(i,2)]=nn[ii(i,NC+1)]=q/np.linalg.norm(q)
    ar_=np.linalg.norm(np.cross(PV[T_[:,1]]-PV[T_[:,0]],PV[T_[:,2]]-PV[T_[:,0]]),axis=1)>1e-9;T_=T_[ar_]
    kt=cKDTree(v);wq=lambda p:(lambda d_,i_:np.einsum('ij,ijk->ik',(1/(d_+1e-3))/(1/(d_+1e-3)).sum(1)[:,None],w[i_]))(*kt.query(p,k=8));sets=[(PV,nn,T_,'shoe',wq(PV))]
    # a welt along the cut
    k_=[i for i in range(NR) if zr[i]<thr];lp=np.concatenate([P_[k_,2],P_[k_[::-1],NC+1]]);lp=lp[np.concatenate([[True],np.linalg.norm(np.diff(lp,axis=0),axis=1)>1e-4])];a_,b_,c_=tube(lp+A(0,.0002,0),.00095,6,True);sets.append((a_,b_,c_,'seam',wq(a_)))
    # the sole: a thin leather plate with its edge, and the heel
    sw=np.maximum(hw*.86,.0004);S_=[]
    for i in range(NR):z_=zr[i]+(.0035 if i==0 else -.003 if i==NR-1 else 0);S_+=[(cx[i]-sw[i],bt[i]+.0016,z_),(cx[i]+sw[i],bt[i]+.0016,z_),(cx[i]+sw[i]*.99,bt[i]-.0022,z_),(cx[i]-sw[i]*.99,bt[i]-.0022,z_)]
    ST_=[]
    for i in range(NR-1):
        for j in range(4):a_,b_,c_,e_=i*4+j,i*4+(j+1)%4,i*4+4+j,i*4+4+(j+1)%4;ST_+=[(a_,b_,c_),(b_,e_,c_)]
    def flat(P_,T_):p=np.array(P_)[np.array(T_)];k_=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);k_/=np.linalg.norm(k_,axis=1)[:,None]+1e-12;return p.reshape(-1,3),np.repeat(k_,3,0),np.arange(len(p)*3).reshape(-1,3)
    a_,b_,c_=flat(S_,ST_);
    if ((a_-np.stack([np.interp(a_[:,2],zr,cx),np.interp(a_[:,2],zr,bt),a_[:,2]],1))*b_).sum()<0:c_=c_[:,::-1];b_=-b_
    sets.append((a_,b_,c_,'sole',wq(a_)))
    k_=18;lv=[0,.10,.28,.5,.75,1];hv=[];ht=[];y0=np.interp(zb+.022,zr,bt)
    for q in lv:
        for j in range(k_):
            a_=j/k_*2*math.pi;zt_=zb+.0245+math.cos(a_)*.0225;xt=np.interp(zt_,zr,cx);wt_=np.interp(zb+.0245,zr,sw)*.97;yt=np.interp(zt_,zr,bt)-.0015
            top=A(xt+math.sin(a_)*wt_*(1-.1*math.cos(a_)),yt,zt_);bo=A(cx[8]+math.sin(a_)*.0066,-.0012,zb+.0150+math.cos(a_)*.0068);g_=1-(1-q)**2.6;h_=top+(bo-top)*g_;h_[1]=top[1]+(bo[1]-top[1])*q;hv.append(h_)
    for i in range(len(lv)-1):
        for j in range(k_):a_,b_,c_,e_=i*k_+j,i*k_+(j+1)%k_,(i+1)*k_+j,(i+1)*k_+(j+1)%k_;ht+=[(a_,c_,b_),(b_,c_,e_)]
    L_=(len(lv)-1)*k_;hv.append((cx[8],-.0012,zb+.0150));ht+=[(L_+j,len(hv)-1,L_+(j+1)%k_) for j in range(k_)];hv=np.array(hv);ht=np.array(ht);hn=d['normals'](hv,ht)
    if ((hv-hv.mean(0))*hn*A(1,0,1)).sum()<0:ht=ht[:,::-1];hn=-hn
    mir=lambda W:W[:,np.array([BI[{'L':'R','R':'L'}.get(b[-1],'')and b[:-1]+{'L':'R','R':'L'}[b[-1]]] if b[-1] in'LR' else i for i,b in enumerate(BNAMES)])]
    sets.append((hv,hn,ht,'shoe',np.eye(NB)[[BI['ftL']]].repeat(len(hv),0)))
    for v_,n_,t_,c_,w_ in sets:
        n_=nz(n_)
        put(v_,n_,t_,c_,w_,1+4*2-1);put(v_*A(-1,1,1),n_*A(-1,1,1),np.asarray(t_)[:,::-1],c_,mir(w_),1+4*2-1)
    # ===== the jewels
    crown=3*4;jew=4*4
    HO=A(0,1.7000,.0025);Rt=np.array([[1,0,0],[0,math.cos(-.16),-math.sin(-.16)],[0,math.sin(-.16),math.cos(-.16)]]);rx,rz=.0880,.1115;on=lambda a_,y_=0,g_=0:HO+Rt@A(math.sin(a_)*(rx+g_),y_,math.cos(a_)*(rz+g_));od=lambda a_:Rt@nz(A(math.sin(a_)/rx,.10,math.cos(a_)/rz))
    an=np.linspace(-1.75,1.75,90)
    for y_,r_ in((0,.00125),(.0052,.0010)):v_,n_,t_=tube([on(a_,y_) for a_ in an],r_,6);put(v_,n_,t_,'gold','head',crown)
    for a_ in np.linspace(-1.7,1.7,58):v_,n_,t_=stone(on(a_,.0026,.0002),.0017,od(a_),n=5);put(v_,n_,t_,'stone','head',crown)
    M_=6
    for i in range(-M_,M_+1):
        c0=i*.205;h_=.0215*math.exp(-(i/3.4)**2)+.0080;w_=.100;q=np.linspace(0,1,17);lf=lambda u,k_=1:on(c0+w_*k_*math.sin(u*2*math.pi)*(1-.35*u if u<.5 else .65+.35*(u-.5)*0)*math.sin(math.pi*u)**.35*.9,.0052+h_*math.sin(math.pi*u)**.8*k_)
        for k_,r_ in((1,.00095),(.62,.0007)):v_,n_,t_=tube([lf(u,k_) for u in q],r_,5);put(v_,n_,t_,'gold','head',crown)
        v_,n_,t_=stone(on(c0,.0052+h_*.40,.0006),.0032 if i else .0046,od(c0),n=8,long=1.35);put(v_,n_,t_,'emer' if i==0 else 'stone','head',crown)
        v_,n_,t_=ball(on(c0,.0052+h_+.0022),.0021 if i else .0028,10,7);put(v_,n_,t_,'pearl','head',crown)
        if i<M_:
            c1=c0+.1025;v_,n_,t_=tube([on(c1,.0052),on(c1,.0052+h_*.34)],.0007,5);put(v_,n_,t_,'gold','head',crown);v_,n_,t_=stone(on(c1,.0052+h_*.38,.0003),.0020,od(c1),n=6);put(v_,n_,t_,'stone','head',crown)
    # a fine chain with a pearl and small stones; drops in the ears; the ring of a wife
    fr=(N2[:,2]>.05)&(Q[:,1]>1.36)&(Q[:,1]<1.53)&(np.abs(Q[:,0])<.12);kq=cKDTree(Q[fr][:,:2]);fz=Q[fr];fn=N2[fr];fw=X2[fr]
    def skinat(x_,y_):dd,i_=kq.query((x_,y_),k=6);g_=1/(dd+1e-4);g_/=g_.sum();return A(x_,y_,g_@fz[i_][:,2]),nz(g_@fn[i_]),g_@fw[i_]
    ch=[skinat(x_,1.4265+.9*abs(x_)**1.55*1.9) for x_ in np.linspace(-.064,.064,61)];cp_=np.array([a_+b_*.0011 for a_,b_,_ in ch]);
    for _ in range(4):cp_[1:-1]=(cp_[:-2]+2*cp_[1:-1]+cp_[2:])/4
    v_,n_,t_=tube(cp_,.00062,5);put(v_,n_,t_,'gold',np.repeat(np.array([c_ for _,_,c_ in ch]),5,0),jew)
    for i in range(22,39,2):v_,n_,t_=stone(cp_[i]+ch[i][1]*.0006,.0015 if i!=30 else .0024,ch[i][1],n=6);put(v_,n_,t_,'stone',np.repeat(ch[i][2][None],len(v_),0),jew)
    a_,b_,c_=skinat(0,1.4175);v_,n_,t_=ball(a_+b_*.0040,(.0037,.0044,.0037),14,10);put(v_,n_,t_,'pearl',np.repeat(c_[None],len(v_),0),jew)
    er=Q[(np.abs(Q[:,1]-1.6)<.03)&(Q[:,0]>.066)&(np.abs(Q[:,2])<.03)];lb=er[er[:,1].argmin()]
    for s in(1,-1):
        o=(lb+A(.0005,.0035,.002))*A(s,1,1);v_,n_,t_=stone(o,.0024,A(s*.8,0,.6),n=8);put(v_,n_,t_,'stone','head',0);v_,n_,t_=tube([o+A(0,-.002,.0008),o+A(0,-.010,.001)],.0005,5);put(v_,n_,t_,'gold','head',0);v_,n_,t_=ball(o+A(0,-.0145,.001),(.0036,.0048,.0036),12,9);put(v_,n_,t_,'pearl','head',0)
    if d.get('ringf') is not None:
        c_,ax_,r_=d['ringf'];u=nz(np.cross(ax_,A(0,1,0)));w_=np.cross(ax_,u);pt=[c_+(u*math.sin(q)+w_*math.cos(q))*r_ for q in np.linspace(0,2*math.pi,29)[:-1]];v_,n_,t_=tube(pt,.0010,6,True);put(v_,n_,t_,'gold','fiL',0);b_=c_+d['ringn']*(r_+.0012);v_,n_,t_=stone(b_,.0026,d['ringn'],n=8);put(v_,n_,t_,'stone','fiL',0)
    return out
def sm_(x):x=np.clip(x,0,1);return x*x*(3-2*x)
BNAMES=[]
