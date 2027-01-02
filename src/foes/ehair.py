# his hair: black, thick, cut with a knife, falling over the brow. Every lock is a path that grows from the skull, is carried by its own stiffness and drawn down by its weight.
# locks(): the paths in the units of the head (heads.py); mesh(): the locks as solid pointed blades; the single hairs on top of them are laid by the game's own hair (ehair.js)
import numpy as np,math
A=lambda *v:np.array(v,float);C=A(0,.041,-.012);RR=A(.0800,.0885,.1000)
nz=lambda v:v/(np.linalg.norm(v)+1e-9)
def skin(d):# a point of the skull in direction d
    d=nz(d);return C+d/np.linalg.norm(d/RR)
def locks(seed=4):
    R=np.random.default_rng(seed);L=[];crown=nz(A(.10,.90,-.38))
    def grow(d,flow,ln,w,off=.007,lift=.35,grav=1.,wave=.0,side=0.,flick=0.,kind='top',free=0):
        p=skin(d)*1.;n=nz((p-C)/RR**2);f=nz(flow-n*(flow@n));v=nz(f+n*lift);pts=[p-n*.004];s=0;ds=.0045;sd=np.cross(n,f);ph=R.uniform(0,6.3);k=R.uniform(.8,1.2)
        while s<ln:
            t=s/ln;n=nz((p-C)/RR**2);v=v+A(0,-1,0)*grav*ds*(9+30*t)+sd*side*ds*12+sd*wave*ds*60*math.cos(ph+s*70*k);v=nz(v)
            o=off*min(1,.35+t*3);m=v@n;h=np.linalg.norm((p-C)/RR);dist=(h-1)*np.linalg.norm(p-C)/h
            if t>.25 and dist>o and p[1]>(.012 if kind=='back' and flick else -.05):v=nz(v-n*min(.5,(dist-o)*(70 if kind in('back','side') else 34)))
            if dist<o+.004 and m<0:v=nz(v-n*m*(1-max(0,dist-o)/.004))
            if kind=='back' and flick and p[1]<.0:# off the skull: along the neck, and away from it
                e=A(p[0],0,p[2]+.012);l_=np.linalg.norm(e)+1e-9;v=nz(v+e/l_*ds*(4+13*flick*max(0,t-.45)+(34 if l_<.064 else 0)))
            if t>.62 and flick:v=nz(v+(n*A(1,0,1)*flick+sd*side*.5)*ds*34*(t-.55))
            p=p+v*ds;h=np.linalg.norm((p-C)/RR);dist=(h-1)*np.linalg.norm(p-C)/h
            if dist<o:p=p+nz((p-C)/RR**2)*(o-dist)*.7
            pts.append(p.copy());s+=ds
        q=np.array(pts);d_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,d_[-1],12);L.append(dict(p=np.stack([np.interp(t,d_,q[:,i]) for i in range(3)],1),w=w,kind=kind,r=R.random(),free=free))
    dr=lambda az,el:A(math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el))
    u=lambda a,b:R.uniform(a,b);part=nz(A(-.34,.92,.16))# the parting: high, a little to one side
    fl=lambda d,c=crown:nz(d-c*(d@c))
    # the nape: long points that reach the collar and turn outward
    for i in range(11):az=2.02+2.24*(i+u(.25,.75))/11;d=dr(az,u(-.50,-.34));grow(d,A(.25*math.sin(az),-1,.25*math.cos(az)),u(.062,.104),u(.0105,.0150),off=.007,lift=.40,grav=.85,side=u(-.45,.45),flick=u(.5,1.2),kind='back')
    for i in range(10):az=1.92+2.44*(i+u(.25,.75))/10;d=dr(az,u(-.20,-.02));grow(d,fl(d)+A(u(-.3,.3),-.3,0),u(.092,.138),u(.0130,.0180),off=u(.009,.014),lift=.50,grav=.85,side=u(-.4,.4),flick=u(.35,.9),kind='back')
    # the back: broad locks, row over row, each standing off a little more
    for i in range(10):az=1.75+2.78*(i+u(.25,.75))/10;d=dr(az,u(.18,.36));grow(d,fl(d)+A(u(-.35,.35),-.15,0),u(.086,.124),u(.0135,.0185),off=u(.014,.021),lift=.70,grav=.85,side=u(-.45,.45),flick=u(.25,.8),kind='back')
    for i in range(9):az=1.5+3.28*(i+u(.25,.75))/9;d=dr(az,u(.58,.80));grow(d,fl(d)+A(u(-.35,.35),0,0),u(.096,.132),u(.0140,.0190),off=u(.024,.031),lift=.95,grav=.9,side=u(-.5,.5),flick=u(.1,.6),kind='top')
    for i in range(13):az=6.283*(i+u(.2,.8))/13;d=nz(crown+.42*dr(az,0));grow(d,fl(d)+A(u(-.3,.3),0,.1),u(.090,.125),u(.0130,.0175),off=u(.029,.036),lift=1.15,grav=.95,side=u(-.5,.5),flick=u(.0,.4),kind='top')
    # the sides: behind the ear down to the neck, over its upper half, and a long piece before it
    for s in(-1,1):
        for az,el,ln,w,fk,sd_ in((1.86,-.10,.078,.0115,.5,.25),(1.74,.16,.086,.0130,.45,.3),(1.60,.42,.084,.0140,.35,.25),(1.42,.52,.070,.0130,.25,.15),(1.24,.50,.088,.0120,.1,-.05),(1.12,.34,.098,.0095,.05,-.10),(1.02,.56,.110,.0115,.0,-.12),(1.30,.70,.082,.0150,.3,.2)):
            d=dr(s*(az+u(-.05,.05)),el+u(-.05,.05));grow(d,A(s*.25,-1,-.30 if az>1.5 else .12),ln*u(.92,1.1),w,off=.008+.012*el,lift=.45,grav=1.,side=s*sd_,flick=fk,wave=.03,kind='side')
    # the top goes over from the parting: most of it to one side, the rest to the other
    for i in range(13):
        q=(i+u(.2,.8))/13;d=nz(part*1.0+A(.10+.50*u(0,1),0,.55-1.25*q));grow(d,A(1.,.05,.55-.55*q),u(.092,.128),u(.0125,.0180),off=u(.022,.033),lift=u(.8,1.2),grav=u(.85,1.1),side=u(-.3,.3),flick=u(0,.4),kind='top')
    for i in range(7):
        q=(i+u(.2,.8))/7;d=nz(part*1.0+A(-.08-.22*u(0,1),0,.50-1.15*q));grow(d,A(-1.,.0,.45-.5*q),u(.080,.110),u(.0120,.0165),off=u(.016,.025),lift=u(.6,.9),grav=1.05,side=u(-.3,.3),flick=u(0,.4),kind='top')
    # the fringe, lock by lock: (place on the brow line, height, which way it falls, length, width, how far it stands off, its bend)
    for x,y,sw,ln,w,off,bd,kd in(
        (-.16,.86,.50,.108,.0120,.022,-.25,'fringe'),(-.02,.90,.62,.126,.0130,.026,-.30,'fringe'),(.14,.88,.66,.138,.0140,.027,-.34,'fringe'),(.30,.82,.62,.166,.0155,.024,-.36,'fringe'),(.44,.74,.46,.170,.0145,.020,-.30,'fringe'),(.56,.64,.32,.158,.0130,.016,-.22,'fringe'),(.22,.92,.86,.150,.0125,.032,-.45,'fringe'),
        (-.30,.86,-.50,.104,.0115,.020,.28,'fringe'),(-.42,.78,-.50,.134,.0135,.018,.30,'fringe'),(-.54,.66,-.34,.130,.0125,.014,.22,'fringe'),(-.36,.90,-.80,.120,.0120,.024,.40,'fringe'),
        (-.08,.88,.16,.142,.0060,.021,-.12,'strand'),(.08,.88,.36,.160,.0066,.026,-.25,'strand'),(.38,.80,.34,.178,.0070,.023,-.22,'strand'),(-.34,.84,-.22,.140,.0056,.019,.16,'strand'),(.52,.68,.16,.166,.0060,.017,-.10,'strand'),
        (.34,.84,.50,.200,.0100,.030,-.30,'fall'),(.46,.76,.40,.212,.0115,.027,-.26,'fall'),(.58,.68,.26,.196,.0105,.022,-.16,'fall'),(.26,.88,.46,.196,.0070,.033,-.20,'fall'),(-.50,.72,-.30,.166,.0085,.018,.16,'fall')):
        d=nz(A(x*.72,y,.62 if abs(x)<.4 else .55));grow(d,A(sw,.25,1.),ln,w,off=off,lift=.75,grav=1.10,side=bd,wave=.03,flick=.10,kind=kd,free=1)
    # a few that stand up and curl over, and short ones that stick out
    for x,y,z,tx,tz,ln,w,sd_ in((.02,.95,-.10,.7,.3,.062,.0050,.9),(-.10,.96,-.22,-.5,.2,.052,.0046,-.9),(.20,.90,-.34,.9,-.3,.058,.0056,.6),(-.30,.84,-.42,-.9,-.4,.054,.0056,-.5),(.10,.80,-.60,.2,-1.,.056,.0060,.5),(.42,.80,-.20,1.,0,.052,.0060,.4)):
        d=nz(A(x,y,z));grow(d,A(tx,.6,tz),ln,w,off=.050,lift=1.9,grav=.28,side=sd_,flick=.5,wave=.05,kind='tuft')
    for i in range(10):az=u(1.3,4.98);d=dr(az,u(-.1,.9));grow(d,fl(d)+A(u(-.6,.6),.2,u(-.3,.3)),u(.060,.090),u(.0050,.0075),off=u(.026,.036),lift=1.0,grav=.6,side=u(-.9,.9),flick=u(.7,1.3),kind='tuft')
    # the eyes stay open: what would lie across them is cut above
    out=[]
    for l in L:
        if l['kind']=='tuft' and np.abs(l['p'][:,0]).max()>.108:continue# one that stands out over the ear looks like a stick
        p=l['p'];m=(np.abs(np.abs(p[:,0])-.0312)<.0150)&(p[:,1]<(.010 if l['r']>.35 else .016))&(p[:,1]>-.03)&(p[:,2]>.045)
        if m.any() and l['kind'] not in('strand','fall'):
            j=max(3,int(np.argmax(m)));d_=np.linspace(0,j,12);l['p']=np.stack([np.interp(d_,np.arange(12),p[:,i]) for i in range(3)],1);l['w']*=.9
        out.append(l)
    return out
def plain(L):
    "the same locks for the lighter bodies, which have no single hairs to fill the gaps: broader, closer to the skull, without the small ones that stick out"
    o=[]
    for l in L:
        if l['kind']=='tuft':continue
        l=dict(l);p=l['p'].copy();fr=l['kind'] in('fringe','strand','fall')
        if not fr:
            h=np.linalg.norm((p-C)/RR,axis=1,keepdims=True);t=np.linspace(0,1,12)[:,None];k=1-.50*np.clip(1.5-t*1.3,0,1);p=C+(p-C)*(np.maximum(1,1+(h-1)*k)/h)
        l['p']=p;l['w']*=1.25 if fr else 1.95;o.append(l)
    return o
def mesh(L,seg=7):
    "solid blades: a ridge in the middle, two edges, a flat back; round at the root, pointed at the end. v, n, uv (u along, v across, in tiles), t"
    V,N,U,T=[],[],[],[];o=0;R=np.random.default_rng(9)
    for l in L:
        P=l['p'];k=seg if l['kind']!='strand' else seg+1;t=np.linspace(0,1,k+1)**.9*11;q=np.stack([np.interp(t,np.arange(12),P[:,i]) for i in range(3)],1);tn=np.gradient(q,axis=0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);tile=int(R.integers(0,4))
        for i in range(k+1):
            s=i/k;n=nz((q[i]-C)/RR**2*A(1,.6,1));n=nz(n-tn[i]*(n@tn[i]));b=np.cross(tn[i],n);w=l['w']*(.62+.38*math.sin(min(1,s*1.9+.18)*math.pi*.5))*(1-max(0,s-.30)/.70)**.80+1e-4;h=w*.42
            for j,(x,y,nx,ny) in enumerate(((-1,0,-.75,.55),(-.30,.85,-.25,1),(.42,.80,.3,1),(1,0,.75,.55),(0,-.45,0,-1))):
                V.append(q[i]+b*x*w+n*y*h);N.append(nz(b*nx+n*ny));U.append((s*.96+.02,(tile+(.06,.34,.70,.94,.5)[j])/4))
        for i in range(k):
            for j in range(5):
                a,b=o+i*5+j,o+i*5+(j+1)%5;c,d=a+5,b+5;T+=[[a,b,c],[b,d,c]] if 0 else [[a,c,b],[b,c,d]]
        o+=(k+1)*5
    V,N,U,T=np.array(V),np.array(N),np.array(U),np.array(T)
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);
    if (f*N[T].mean(1)).sum()<0:T=T[:,::-1]
    return V,N,U,T
def strands(W=512,H=30):
    "the picture of one lock: hairs side by side: light (0..1), slope across"
    R=np.random.default_rng(2);o=[]
    for k in range(4):
        y=np.arange(H)[:,None]+0.;x=np.arange(W)[None]/W;g=np.zeros((H,W));br=np.full((H,W),.35);z=np.full((H,W),-1.)
        for i in range(46):
            c=R.uniform(-1,H+1)+R.uniform(-5,5)*x**1.6+1.0*np.sin(x*R.uniform(4,11)+R.uniform(0,6));w=R.uniform(.7,1.7);d=(y-c)/w;m=(np.abs(d)<1);zz=R.random()*(1-.5*d*d);q=m&(zz>z);z=np.where(q,zz,z);br=np.where(q,(.25+.75*R.random()**1.3)*(1-.45*d*d),br);g=np.where(q,d,g)
        o.append((br,g))
    return np.concatenate([a for a,_ in o],0),np.concatenate([b for _,b in o],0)
if __name__=='__main__':
    L=locks();V,N,U,T=mesh(L);print(len(L),len(V),len(T))
