# raw sculptures → GLB: mesh, skeleton, clips, textures (JPEG)
import sys,json,io,struct,math,os,numpy as np;from PIL import Image
A=lambda *v:np.array(v,float);PI=math.pi
def R(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return A([1,0,0],[0,cx,-sx],[0,sx,cx])@A([cy,0,sy],[0,1,0],[-sy,0,cy])@A([cz,-sz,0],[sz,cz,0],[0,0,1])
def quat(m):
    t=np.trace(m)
    if t>0:s=math.sqrt(t+1)*2;q=((m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4)
    else:
        i=int(np.argmax(np.diag(m)));j=(i+1)%3;k=(i+2)%3;s=math.sqrt(max(1e-12,1+m[i,i]-m[j,j]-m[k,k]))*2;q=[0]*4;q[i]=s/4;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s;q[3]=(m[k,j]-m[j,k])/s
    q=np.array(q);return q/np.linalg.norm(q)
S=math.sin;C=math.cos;sm=lambda t:(lambda k:k*k*(3-2*k))(min(1,max(0,t)));mix=lambda a,b,t:a+(b-a)*t
def keys(t,K):
    for (a,u),(b,v) in zip(K,K[1:]):
        if t<=b:return mix(u,v,sm((t-a)/(b-a)))
    return K[-1][1]
# a pose: bone → rotation in its parent; '@bone' → rotation in the world
def person(kind):
    lean,head=dict(man=(.13,.1),woman=(.08,.16),child=(.03,-.06),old=(.34,-.12))[kind]
    def base(p,br=0):
        p['spine']=R(lean*.5+br*.012);p['chest']=R(lean*.5+br*.02);p['neck']=R(-lean*.15);p['head']=R(head)
        for n,s in(('L',1),('R',-1)):p['ua'+n]=R(.05,0,s*(.36+br*.012));p['fa'+n]=R(-.28,0,s*.05);p['ha'+n]=R(-.05,0,s*.1)
        if kind=='man':
            for n,s in(('L',1),('R',-1)):p['ua'+n]=R(.06,0,s*.27);p['fa'+n]=R(-.45,0,s*.12)
        if kind=='woman':# one hand holds the shawl closed
            p['uaR']=R(-.3,0,-.34);p['faR']=R(0,-.95,0)@R(-1.95,0,0);p['haR']=R(-.25,0,-.3)
        if kind=='old':
            p['uaR']=R(-.38-lean,0,-.16);p['faR']=R(-.95,0,-.1);p['haR']=R(.2,0,0);p['@e0']=R(-PI/2+.05,0,0);p['uaL']=R(-lean*.7,0,.3)
        return p
    def idle(t):
        a=t*2*PI;br=S(a*2);p=base({},br);sw=S(a);p['pelvis']=R(0,.03*sw,.018*sw);p['spine']=p['spine']@R(0,0,-.018*sw);p['thL']=R(-.03,0,-.018*sw-.02);p['thR']=R(.03,0,-.018*sw+.02);p['shL']=R(.05);p['shR']=R(.02)
        look=keys(t,[(0,0),(.12,0),(.22,.38),(.42,.38),(.56,-.3),(.74,-.3),(.88,0),(1,0)]);p['neck']=p['neck']@R(0,look*.4,0);p['head']=p['head']@R(0,look*.6,0);return p
    AM=dict(man=.42,woman=.32,child=.44,old=.24)[kind]
    def walk(t):
        a=t*2*PI;p=base({},S(a*2)*.5);p['pelvis']=R(.02,.07*S(a),.02*C(a));p['chest']=p['chest']@R(0,-.11*S(a),0)
        for n,o in(('L',0),('R',PI)):
            q=a+o;f=S(q);p['th'+n]=R(-AM*f-.06);lift=max(0,C(q));kn=.12+AM*1.75*lift**1.3+.1*max(0,-f);p['sh'+n]=R(kn);p['ft'+n]=R(-kn*.55+AM*f*.55)
        k=1 if kind!='old' else .5
        if not(kind=='old'):p['uaR']=R(AM*.62*S(a)*(0.12 if kind=='woman' else 1))@p['uaR']
        else:p['uaR']=R(-.1*S(a))@p['uaR']
        p['uaL']=R(-AM*.62*k*S(a+PI))@p['uaL'];p['head']=p['head']@R(.02*S(a*2),.05*S(a),0);return p
    return dict(idle=(6 if kind!='child' else 5,idle),walk=(dict(man=1.15,woman=1.15,child=.86,old=1.6)[kind],walk))
def giant():
    def base(p,br=0):
        p['spine']=R(.1+.02*br);p['chest']=R(.08+.025*br);p['neck']=R(.02);p['head']=R(-.12);p['uaL']=R(.02,0,.2+.015*br);p['faL']=R(-.5,0,.12);p['haL']=R(-.1,0,.1)
        p['uaR']=R(.12,0,-.1);p['faR']=R(-1.95,0,-.05);p['haR']=R(.1,0,0);p['@e2']=R(-PI/2-.42,.0,.0)@R(0,0,.4);p['jaw']=R(.02+.02*br)
        for n,s in(('L',-1),('R',1)):p['th'+n]=R(-.08,0,s*.06);p['sh'+n]=R(.14);p['ft'+n]=R(-.06,0,-s*.06)
        return p
    def idle(t):
        a=t*2*PI;p=base({},S(a*2));w=S(a);p['pelvis']=R(0,.03*w,.02*w);p['spine']=p['spine']@R(0,0,-.02*w);lk=keys(t,[(0,0),(.1,0),(.22,.35),(.42,.35),(.55,-.35),(.75,-.35),(.88,0),(1,0)]);p['head']=p['head']@R(0,lk*.7,0);p['neck']=p['neck']@R(0,lk*.3,0);return p
    def walk(t):
        a=t*2*PI;p=base({},S(a*2)*.4);p['pelvis']=R(.03,.1*S(a),.045*C(a));p['chest']=p['chest']@R(0,-.16*S(a),-.05*C(a));AM=.4
        for n,o,s in(('L',0,-1),('R',PI,1)):q=a+o;f=S(q);l=max(0,C(q));kn=.16+.72*l**1.3+.1*max(0,-f);p['th'+n]=R(-AM*f-.1,0,s*.05);p['sh'+n]=R(kn);p['ft'+n]=R(-kn*.55+AM*f*.5,0,-s*.05)
        p['uaL']=R(-.42*S(a+PI))@p['uaL'];p['uaR']=R(.08*S(a))@p['uaR'];p['head']=p['head']@R(.03*S(a*2),.08*S(a),0);return p
    def attack(t):# from the shoulder up over the head, a blow at the ground, back
        p=base({});u=keys(t,[(0,0),(.3,1),(.4,1),(.52,0),(1,0)]);d=keys(t,[(0,0),(.4,0),(.52,1),(.68,1),(1,0)])
        p['spine']=R(.1-.2*u+.42*d);p['chest']=R(.08-.22*u+.36*d,.0-.3*u+.22*d,0);p['pelvis']=R(-.05*u+.16*d);p['head']=R(-.12+.1*u-.4*d);p['jaw']=R(.05+.32*max(u*.6,d))
        p['uaR']=R(.12-2.35*u-1.15*d,0,-.1+.1*u+.1*d);p['faR']=R(-1.95+1.0*u+1.7*d,0,-.05);al=keys(t,[(0,-PI/2-.42),(.3,-PI/2-1.1),(.4,-PI/2-1.1),(.52,.5),(.68,.5),(1,-PI/2-.42)]);p['@e2']=R(al)@R(0,0,.4*(1-max(u,d)))
        p['uaL']=R(.02-1.0*u+.35*d,0,.2-.25*d);p['faL']=R(-.5-.5*u-.2*d,0,.12)
        for n,s,k in(('L',-1,1),('R',1,-1)):p['th'+n]=R(-.08-.12*u-(.34 if k>0 else .02)*d,0,s*.08);p['sh'+n]=R(.14+.2*u+(.5 if k>0 else .5)*d);p['ft'+n]=R(-.06-.08*u-(.16 if k>0 else .55)*d,0,-s*.08)
        return p
    return dict(idle=(5,idle),walk=(1.9,walk),attack=(2.2,attack))
def hatch():
    def base(p,br=0):
        p['spine']=R(.012*br);p['head']=R(.05)
        for i in range(1,6):p['tail%d'%i]=R(-.02*i)
        return p
    def idle(t):
        a=t*2*PI;p=base({},S(a*3));lk=keys(t,[(0,0),(.1,.5),(.3,.5),(.42,-.45),(.62,-.45),(.74,0),(1,0)]);tl=keys(t,[(0,0),(.12,.28),(.3,.28),(.42,-.25),(.62,-.2),(.75,0),(1,0)]);cry=keys(t,[(0,0),(.76,0),(.82,1),(.9,1),(.97,0),(1,0)])
        p['neck1']=R(-.22*cry,lk*.35,0);p['neck2']=R(-.22*cry,lk*.3,0);p['head']=R(.05-.18*cry,lk*.35,tl);p['jaw']=R(.05+.02*S(a*3)+.42*cry)
        for i in range(1,6):p['tail%d'%i]=R(-.02*i,.2*S(a*2-i*.7),0)
        f=.05*S(a*3)+.45*cry*abs(S(t*2*PI*9))
        for n,s in(('L',-1),('R',1)):p['wing'+n]=R(0,0,s*f);p['wingtip'+n]=R(0,0,s*f*.7)
        return p
    def walk(t):
        a=t*2*PI;p=base({});p['pelvis']=R(0,.07*S(a),.05*C(a));p['spine']=R(0,-.07*S(a),-.03*C(a));p['chest']=R(0,-.05*S(a),-.05*C(a));p['neck1']=R(.05*S(a*2),.05*S(a),0);p['head']=R(.05-.05*S(a*2+.5),.06*S(a),0);p['jaw']=R(.08)
        for hi,lo,ft,n,o,k in(('shoulder','forearm','paw','L',0,-1),('shoulder','forearm','paw','R',PI,-1),('thigh','shin','foot','R',.35,1),('thigh','shin','foot','L',PI+.35,1)):
            q=a+o;f=S(q);l=max(0,C(q));p[hi+n]=R(-.42*f-(.12*l if k>0 else .2*l));b=.65*l**1.2;p[lo+n]=R(b if k>0 else b*.9);p[ft+n]=R(.42*f-b*.6)
        for i in range(1,6):p['tail%d'%i]=R(-.02*i,.16*S(a-i*.8),0)
        for n,s in(('L',-1),('R',1)):p['wing'+n]=R(0,0,s*(.12+.1*S(a*2)));p['wingtip'+n]=R(0,0,s*.08*S(a*2-.6))
        return p
    return dict(idle=(6,idle),walk=(.8,walk))
CLIPS=dict(refugee_man=person('man'),refugee_woman=person('woman'),refugee_child=person('child'),refugee_old_man=person('old'),giant=giant(),dragon_hatchling=hatch())
def fk(p,B,J,off=A(0,0,0)):
    W={};P={};L={}
    for i,(b,(par,_)) in enumerate(B.items()):
        w=W[par] if par else np.eye(3);l=w.T@p['@'+b] if '@'+b in p else p.get(b,np.eye(3));L[b]=l;W[b]=w@l;P[b]=(P[par]+w@(J[i]-J[list(B).index(par)])) if par else J[i]+off
    return L,W,P
def pack(n,out,fps=15,q=86):
    z=np.load('raw/'+n+'.npz');sc=float(z['scale']);v=z['v'].astype(float);J=z['J'].copy()
    if n=='refugee_child':
        for vv in(v,J):y=vv[:,1];vv[:,1]=np.where(y<.95,y*.8,y-.19)# a child's legs are short
    v=v*sc;v0=float(v[:,1].min());v=v-A(0,v0,0);J=J*sc-A(0,v0,0);B=json.loads(str(z['bones']));names=list(B);nr=z['n'];nr=nr/(np.linalg.norm(nr,axis=1,keepdims=True)+1e-9);nr[np.abs(nr).sum(1)<.5]=(0,1,0);t=z['t'];skin=len(B)>1
    # a corner whose normal looks away from its triangle would shine black
    bufs=[];views=[];acc=[]
    def view(b,target=None):
        o=sum(len(x) for x in bufs);pad=(-len(b))%4;bufs.append(b+b'\0'*pad);e=dict(buffer=0,byteOffset=o,byteLength=len(b));
        if target:e['target']=target
        views.append(e);return len(views)-1
    def ac(a,ty,ct,target=None,norm=False,mm=False):
        e=dict(bufferView=view(a.tobytes(),target),componentType=ct,count=len(a),type=ty)
        if norm:e['normalized']=True
        if mm:e['min']=np.atleast_1d(a.min(0)).tolist();e['max']=np.atleast_1d(a.max(0)).tolist()
        acc.append(e);return len(acc)-1
    f32=lambda a:np.ascontiguousarray(a,np.float32)
    at=dict(POSITION=ac(f32(v),'VEC3',5126,34962,mm=True),NORMAL=ac(f32(nr),'VEC3',5126,34962),TEXCOORD_0=ac(f32(z['uv']),'VEC2',5126,34962))
    if skin:
        w=z['w'];o=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,o,1);x=x/x.sum(1,keepdims=True);x[x<.03]=0;x/=x.sum(1,keepdims=True);wq=np.round(x*255).astype(int);wq[:,0]+=255-wq.sum(1);o=np.where(wq>0,o,0);at['JOINTS_0']=ac(o.astype(np.uint8),'VEC4',5121,34962);at['WEIGHTS_0']=ac(wq.astype(np.uint8),'VEC4',5121,34962,norm=True)
    ix=ac(t.astype(np.uint16).ravel(),'SCALAR',5123,34963)
    al=Image.open(f'raw/{n}_a.png');nm=np.array(Image.open(f'raw/{n}_n.png')).astype(float)[...,:2]/255*2-1;orm=np.array(Image.open(f'raw/{n}_r.png'));S_=al.size[0]
    nz=np.sqrt(np.clip(1-(nm**2).sum(2),0,1));N=np.dstack([nm[...,0],-nm[...,1],nz]);N=((N*.5+.5)*255+.5).astype(np.uint8);em=orm[...,2].astype(float)/255;glow=em.max()>.5
    mr=np.dstack([np.full_like(orm[...,0],255),orm[...,0],orm[...,1]]);imgs=[]
    def img(im,name,size,ql):
        im=Image.fromarray(im) if isinstance(im,np.ndarray) else im;im=im.convert('RGB')
        if size!=im.size[0]:im=im.resize((size,size),Image.LANCZOS)
        b=io.BytesIO();im.save(b,'JPEG',quality=ql,subsampling=0 if 'normal' in name else 2);imgs.append(dict(bufferView=view(b.getvalue()),mimeType='image/jpeg',name=name));return len(imgs)-1
    mat=dict(name=n,pbrMetallicRoughness=dict(baseColorTexture=dict(index=img(al,'color',S_,q)),metallicRoughnessTexture=dict(index=img(mr,'roughness_metal',S_//2,82))),normalTexture=dict(index=img(N,'normal',S_,q)))
    if glow:mat['emissiveTexture']=dict(index=img((np.array(al)*np.where(em>.5,1,0)[...,None]).astype(np.uint8),'glow',S_//2,82));mat['emissiveFactor']=[1,1,1]
    g=dict(asset=dict(version='2.0',generator='The Black Knight sculpt tools',copyright='The Black Knight, own work'),scene=0,scenes=[dict(nodes=[0])],materials=[mat],textures=[dict(source=i,sampler=0) for i in range(len(imgs))],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=imgs,meshes=[dict(name=n,primitives=[dict(attributes=at,indices=ix,material=0)])],animations=[])
    info=dict(name=n,tri=len(t),vert=len(v),tex=S_,bones=len(B) if skin else 0,size=(v.max(0)-v.min(0)).round(2).tolist(),clips={})
    if not skin:
        g['nodes']=[dict(name=n,mesh=0)];T=np.arange(0,31)/15;r=[quat(R(.05*S(k*2*PI*1.5)*math.exp(-k*1.2)*(1 if k<2 else 0),0,.11*S(k*2*PI*2)*math.exp(-k*1.6)*(1 if k<2 else 0))) for k in T];ti=ac(f32(T),'SCALAR',5126,mm=True);g['animations'].append(dict(name='rock',samplers=[dict(input=ti,output=ac(f32(np.array(r)),'VEC4',5126),interpolation='LINEAR')],channels=[dict(sampler=0,target=dict(node=0,path='rotation'))]));info['clips']['rock']=2.0
    else:
        par=[B[b][0] for b in names];kid={b:[2+i for i,p in enumerate(par) if p==b] for b in names};cl=CLIPS[n]
        soles=[(b,q*sc if False else q) for b,q in ([('ft'+s,A(x,-J[names.index('ft'+s)][1],zz)) for s in'LR' for x in(0,) for zz in(.17*sc*(1.6 if n=='giant' else 1),-.07*sc*(1.6 if n=='giant' else 1))] if 'ftL' in names else [(b+s,A(0,-J[names.index(b+s)][1],zz)) for b in('paw','foot') for s in'LR' for zz in(.03,)])]
        def solve(p):
            L,W,P=fk(p,B,J);lo=min((P[b]+W[b]@q)[1] for b,q in soles);return L,-lo
        L0,d0=solve(cl['idle'][1](0));nodes=[dict(name=n,children=[1,2]),dict(name=n+'_mesh',mesh=0,skin=0)]
        for i,b in enumerate(names):
            tr=J[i]+A(0,d0,0) if par[i] is None else J[i]-J[names.index(par[i])];nd=dict(name=b,translation=tr.round(6).tolist(),rotation=quat(L0[b]).round(6).tolist())
            if kid[b]:nd['children']=kid[b]
            nodes.append(nd)
        g['nodes']=nodes;ib=np.tile(np.eye(4),(len(names),1,1));ib[:,3,:3]=-J;g['skins']=[dict(joints=[2+i for i in range(len(names))],skeleton=2,inverseBindMatrices=ac(f32(ib.reshape(-1,16)),'MAT4',5126))]
        for c,(T,fn) in cl.items():
            m=max(9,round(T*fps)+1);ts=np.linspace(0,1,m);ro={b:[] for b in names};py=[]
            for k in ts:
                L,d=solve(fn(k%1 if k<1 else 0));py.append(J[0]+A(0,d,0));[ro[b].append(quat(L[b])) for b in names]
            ti=ac(f32(ts*T),'SCALAR',5126,mm=True);sa=[dict(input=ti,output=ac(f32(np.array(py)),'VEC3',5126),interpolation='LINEAR')];ch=[dict(sampler=0,target=dict(node=2,path='translation'))]
            for i,b in enumerate(names):
                r=np.array(ro[b])
                for j in range(1,len(r)):
                    if r[j]@r[j-1]<0:r[j]=-r[j]
                if np.abs(r-r[0]).max()<1e-4 and np.abs(r[0]-quat(L0[b])).max()<1e-4:continue
                if np.abs(r-r[0]).max()<1e-4:r=r[:1].repeat(len(r),0)
                sa.append(dict(input=ti,output=ac(f32(r),'VEC4',5126),interpolation='LINEAR'));ch.append(dict(sampler=len(sa)-1,target=dict(node=2+i,path='rotation')))
            g['animations'].append(dict(name=c,samplers=sa,channels=ch));info['clips'][c]=T
        # how far one walking cycle carries him: the planted foot moves back over the ground
        T,fn=cl['walk'];fb=[b for b,_ in soles];zs={b:[] for b in set(fb)}
        for k in np.linspace(0,1,60,endpoint=False):
            _,_,P=fk(fn(k),B,J);[zs[b].append(P[b][2]) for b in zs]
        info['walk_speed']=round(float(np.mean([2*(max(x)-min(x)) for x in zs.values()]))/T,2)
    g['accessors']=acc;g['bufferViews']=views;b=b''.join(bufs);g['buffers']=[dict(byteLength=len(b))];js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
    p=f'{out}/{n}.glb';open(p,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b);info['bytes']=os.path.getsize(p);print(json.dumps(info));return info
if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    for n in sys.argv[1:]:json.dump(pack(n,'out'),open(f'raw/{n}.json','w'))
