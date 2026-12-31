# the black hound of the king: sculpted here from signed distances, baked into models/hound.bin, hound_c.webp (colour), hound_n.webp (strands of the fur), hound_m.webp (shade, roughness, length of the hair)
#   pip install numpy scipy scikit-image xatlas fast-simplification pillow;  python3 src/foes/hound.py
# He stands on y=0 and looks along +z, L is his left side (+x). Metres; the withers are at .80. houndking.js brings him to life.
import numpy as np,json,struct,sys,os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
from skimage.measure import marching_cubes
import xatlas,fast_simplification
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../models/');A=lambda *v:np.array(v,float);SZ=int(os.environ.get('SZ',2048))
nz=lambda v:np.asarray(v,float)/max(1e-9,np.linalg.norm(v))
# ---- the bones: name, parent, where
J=[];JI={}
def bone(n,p,*at):JI[n]=len(J);J.append((n,-1 if p is None else JI[p],A(*at)))
bone('hips',None,0,.70,-.33);bone('sp1','hips',0,.70,-.17);bone('sp2','sp1',0,.69,.0);bone('chest','sp2',0,.68,.14)
bone('nk1','chest',0,.74,.27);bone('nk2','nk1',0,.86,.365);bone('head','nk2',0,.985,.455);bone('jaw','head',0,.962,.535);bone('tg1','jaw',0,.948,.62);bone('tg2','tg1',0,.947,.70)
for s,n in((1,'L'),(-1,'R')):
    bone('ear'+n,'head',s*.052,1.046,.490);bone('er2'+n,'ear'+n,s*.092,1.012,.508)
    bone('sc'+n,'chest',s*.07,.755,.215);bone('hu'+n,'sc'+n,s*.10,.575,.325);bone('ra'+n,'hu'+n,s*.105,.455,.19);bone('mc'+n,'ra'+n,s*.10,.20,.215);bone('ft'+n,'mc'+n,s*.10,.062,.240)
    bone('fe'+n,'hips',s*.085,.655,-.365);bone('ti'+n,'fe'+n,s*.110,.475,-.255);bone('mt'+n,'ti'+n,s*.10,.255,-.437);bone('bt'+n,'mt'+n,s*.10,.060,-.400)
T=[(0,.728,-.455),(0,.665,-.540),(0,.575,-.590),(0,.475,-.618),(0,.375,-.640),(0,.285,-.680)]
for i,p in enumerate(T):bone('tl%d'%i,'hips' if i==0 else 'tl%d'%(i-1),*p)
NB=len(J)
# the head was drawn small; it grows about its joint
HC=J[JI['head']][2].copy();HS=1.14;HB={JI[n] for n in('head','jaw','tg1','tg2','earL','earR','er2L','er2R')};grow=lambda p:HC+(np.asarray(p,float)-HC)*HS
for i in HB:J[i]=(J[i][0],J[i][1],grow(J[i][2]))
# ---- the clay
FUR,NOSE,CLAW,MOUTH,TOOTH,PAD,SKIN=range(7)
class Piece:
    def __init__(s,name,h,tris,mat=FUR):s.n,s.h,s.t,s.mat,s.p=name,h,tris,mat,[]
P=[]
def piece(*a,**k):P.append(Piece(*a,**k));return P[-1]
def frame(y,x):y=nz(y);x=np.asarray(x,float);x=nz(x-y*(x@y));return np.stack([x,y,np.cross(x,y)])
def cone(f,a,b,r1,r2,bn,b1=None,sx=1,sz=1,side=(1,0,0),k=.03,flow=None,op=0,mat=None):
    a,b=A(*a),A(*b)
    if JI[bn] in HB:a,b,r1,r2,k=grow(a),grow(b),r1*HS,r2*HS,k*HS
    f.p.append(dict(t=0,o=a,R=frame(b-a,side),h=np.linalg.norm(b-a),r=(r1,r2),s=(sx,sz),b=JI[bn],b1=JI[b1] if b1 else JI[bn],k=k,fl=nz(b-a if flow is None else flow),op=op,m=f.mat if mat is None else mat,c=(a+b)/2,q=np.linalg.norm(b-a)/2+max(r1,r2)*max(1,sx,sz)))
def ell(f,c,r,bn,pitch=0,roll=0,yaw=0,k=.03,flow=(0,-.25,-1),op=0,mat=None):# pitch: the nose of the lump goes down
    def rot(i,a):c_,s_=np.cos(a),np.sin(a);m=np.eye(3);j,l=[(1,2),(2,0),(0,1)][i];m[j,j]=m[l,l]=c_;m[j,l]=-s_;m[l,j]=s_;return m
    c=A(*c)
    if JI[bn] in HB:c,r,k=grow(c),tuple(q*HS for q in r),k*HS
    f.p.append(dict(t=1,o=A(*c),R=(rot(1,yaw)@rot(0,pitch)@rot(2,roll)).T,r=r,b=JI[bn],b1=JI[bn],k=k,fl=nz(flow),op=op,m=f.mat if mat is None else mat,c=A(*c),q=max(r)))
def dist(q,p):
    v=(p-q['o'])@q['R'].T
    if q['t']==1:
        r=np.array(q['r']);k0=np.linalg.norm(v/r,axis=1);k1=np.linalg.norm(v/(r*r),axis=1);return np.where(k1>1e-6,k0*(k0-1)/np.maximum(k1,1e-6),-min(r))
    sx,sz=q['s'];mn=min(1,sx,sz);x=np.hypot(v[:,0]/sx,v[:,2]/sz);y=v[:,1];h=q['h'];r1,r2=q['r'];b=np.clip((r1-r2)/h,-.999,.999);a=np.sqrt(1-b*b);k=-b*x+a*y
    return np.where(k<0,np.hypot(x,y)-r1,np.where(k>a*h,np.hypot(x,y-h)-r2,x*a+y*b-r1))*mn
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def field(f,p):
    d=np.full(len(p),1e3)
    for q in f.p:
        near=((p-q['c'])**2).sum(1)<(q['q']+.10)**2
        if not near.any():continue
        e=np.full(len(p),1e3 if q['op']==0 else -1e3);e[near]=dist(q,p[near])
        d=smin(d,e,q['k']) if q['op']==0 else -smin(-d,e,q['k'])# op 1: cut away (e holds the distance)
    return d
def fieldc(f,p):# cuts keep the distance to the cutter with its sign
    d=np.full(len(p),1e3)
    for q in f.p:
        near=((p-q['c'])**2).sum(1)<(q['q']+.10)**2
        if not near.any():continue
        e=dist(q,p[near]);d[near]=smin(d[near],e,q['k']) if q['op']==0 else -smin(-d[near],e,q['k'])
    return d
def two(f):
    for s,n in((1,'L'),(-1,'R')):f(s,n)
# ---------------- the body
B=piece('body',.0042,26000)
ell(B,(0,.628,.085),(.118,.178,.275),'chest',pitch=.10,k=.05);ell(B,(0,.600,.315),(.080,.120,.085),'chest',k=.06,flow=(0,-1,-.2));ell(B,(0,.475,.20),(.060,.050,.15),'chest',pitch=.05,k=.06)
cone(B,(0,.612,.0),(0,.668,-.28),.118,.088,'sp2','hips',sx=.92,k=.07,flow=(0,-.15,-1));cone(B,(0,.728,.12),(0,.722,-.30),.056,.062,'sp2','hips',sx=1.15,k=.06,flow=(0,.0,-1));ell(B,(0,.690,-.375),(.088,.090,.115),'hips',pitch=-.25,k=.05)
ell(B,(0,.752,.205),(.042,.055,.12),'chest',k=.05,flow=(0,0,-1))
cone(B,(0,.690,.235),(0,.835,.352),.118,.090,'chest','nk1',sx=.88,k=.06,flow=(0,-.7,-.7));cone(B,(0,.835,.352),(0,.975,.440),.090,.070,'nk1','nk2',sx=.86,k=.04,flow=(0,-.75,-.65))
cone(B,(0,.945,.505),(0,.76,.405),.036,.040,'nk2','nk1',k=.05,flow=(0,-1,-.3))# throat
two(lambda s,n:[cone(B,(s*.030,.930,.420),(s*.078,.665,.330),.028,.032,'nk2','chest',k=.03,flow=(0,-1,-.3)),# muscle of the neck
  ell(B,(s*.080,.665,.232),(.034,.125,.068),'sc'+n,pitch=-.42,roll=s*.12,k=.035,flow=(0,-1,-.35)),cone(B,(s*.092,.735,.190),(s*.106,.590,.300),.022,.030,'sc'+n,k=.02,flow=(0,-1,-.2)),
  cone(B,(s*.100,.585,.312),(s*.106,.462,.205),.056,.046,'hu'+n,sx=.86,k=.035,flow=(0,-1,-.4)),cone(B,(s*.100,.625,.185),(s*.108,.480,.168),.046,.030,'hu'+n,sx=.72,k=.03,flow=(0,-1,-.1)),ell(B,(s*.107,.468,.164),(.019,.026,.020),'ra'+n,k=.02,flow=(0,-1,0)),
  cone(B,(s*.105,.455,.198),(s*.101,.300,.212),.0455,.0305,'ra'+n,k=.025),cone(B,(s*.101,.300,.212),(s*.100,.205,.217),.0305,.0255,'ra'+n,k=.02),cone(B,(s*.101,.400,.180),(s*.100,.215,.198),.018,.011,'ra'+n,k=.014),ell(B,(s*.100,.200,.219),(.0255,.024,.0255),'mc'+n,k=.016,flow=(0,-1,0)),ell(B,(s*.100,.190,.193),(.011,.014,.011),'mc'+n,k=.012,flow=(0,-1,0)),
  cone(B,(s*.100,.195,.217),(s*.100,.075,.240),.0245,.0275,'mc'+n,sx=1.1,k=.02),cone(B,(s*.076,.150,.212),(s*.070,.118,.226),.008,.006,'mc'+n,k=.008),
  ell(B,(s*.088,.615,-.345),(.052,.125,.105),'fe'+n,pitch=-.30,roll=s*.08,k=.045,flow=(0,-1,-.1)),cone(B,(s*.092,.595,-.300),(s*.110,.482,-.262),.074,.050,'fe'+n,sx=.62,k=.04,flow=(0,-1,.2)),cone(B,(s*.080,.640,-.425),(s*.103,.430,-.345),.064,.034,'fe'+n,sx=.66,k=.035,flow=(0,-1,-.2)),
  ell(B,(s*.112,.478,-.246),(.026,.032,.024),'ti'+n,k=.02,flow=(0,-1,0)),cone(B,(s*.108,.465,-.282),(s*.102,.335,-.385),.047,.0275,'ti'+n,sx=.80,k=.03),cone(B,(s*.102,.335,-.385),(s*.100,.262,-.434),.0285,.0230,'ti'+n,k=.02),cone(B,(s*.102,.400,-.372),(s*.100,.278,-.458),.019,.0125,'ti'+n,k=.013),
  ell(B,(s*.100,.268,-.455),(.0155,.024,.0175),'mt'+n,pitch=.3,k=.012,flow=(0,-1,0)),ell(B,(s*.100,.250,-.436),(.0235,.028,.024),'mt'+n,k=.014,flow=(0,-1,0)),cone(B,(s*.100,.245,-.434),(s*.100,.075,-.402),.0230,.0260,'mt'+n,sx=1.08,k=.02)])
def paw(s,x,z,up,ft,m=1.):# four toes: they arch up and come down on the claw
    X=lambda a:s*x+s*a*m
    ell(B,(X(0),.045*m,z+.022),(.037*m,.031*m,.040*m),ft,k=.02,flow=(0,-.3,1));ell(B,(X(0),.018,z+.004),(.021*m,.0135*m,.018*m),ft,k=.006,mat=PAD)
    for a,dz in((-.0265,.030),(-.0093,.050),(.0093,.050),(.0265,.030)):
        a1=a*1.05;p=[(X(a*.8),.048*m,z+dz*.55),(X(a1),.046*m,z+dz+.012),(X(a1*1.03),.0215*m,z+dz+.034)];cone(B,p[0],p[1],.0150*m,.0155*m,ft,k=.012);cone(B,p[1],p[2],.0155*m,.0140*m,ft,k=.010);ell(B,(X(a1),.0105,z+dz+.020),(.0105*m,.0095*m,.0135*m),ft,k=.003,mat=PAD)
        CL.append(((X(a1*1.05),.0235*m,z+dz+.040),(X(a1*1.07),.0135*m,z+dz+.058),ft))
CL=[];two(lambda s,n:[paw(s,.100,.240,'mc'+n,'ft'+n),paw(s,.100,-.398,'mt'+n,'bt'+n,.94)])
TL=[(0,.740,-.440)]+T[1:]+[(0,.225,-.745)]
for i in range(6):cone(B,TL[i],TL[i+1],[.034,.0265,.0225,.0195,.0165,.0135][i],[.0265,.0225,.0195,.0165,.0135,.0075][i],'tl%d'%i,k=.02)
# the head
ell(B,(0,1.006,.512),(.066,.060,.086),'head',pitch=-.12,k=.03,flow=(0,.1,-1));ell(B,(0,1.046,.445),(.022,.020,.030),'head',k=.03,flow=(0,-.1,-1))
cone(B,(0,.988,.575),(0,.980,.755),.046,.031,'head',sx=.86,sz=.86,k=.03,flow=(0,.15,-1));cone(B,(0,1.012,.585),(0,.998,.772),.020,.0165,'head',sx=1.1,k=.018,flow=(0,.1,-1))
two(lambda s,n:[ell(B,(s*.029,1.040,.572),(.022,.0125,.022),'head',roll=-s*.35,yaw=s*.35,k=.016,flow=(s*.3,.5,-1)),ell(B,(s*.050,.985,.528),(.026,.044,.056),'head',yaw=s*.10,k=.025,flow=(0,-.2,-1)),cone(B,(s*.050,1.000,.560),(s*.036,.992,.625),.014,.011,'head',k=.018,flow=(0,0,-1)),
  ell(B,(s*.0245,.962,.712),(.0165,.027,.050),'head',pitch=.05,yaw=-s*.08,k=.016,flow=(0,-.25,-1)),ell(B,(s*.0335,.957,.640),(.0150,.027,.050),'head',pitch=-.10,yaw=-s*.14,k=.016,flow=(0,-.25,-1)),ell(B,(s*.013,.976,.765),(.0145,.021,.018),'head',k=.010,flow=(0,-.2,-1)),
  cone(B,(s*.030,1.052,.500),(s*.064,1.044,.496),.022,.018,'head',sx=1.,k=.02,flow=(s,0,-.5))])
# hollow of the mouth, the groove of the brow, the sockets of the eyes and the nostrils' lip
cone(B,(0,.930,.560),(0,.928,.790),.030,.0215,'head',sx=.92,sz=1.05,k=.006,op=1,mat=MOUTH);cone(B,(0,1.066,.590),(0,1.080,.500),.020,.022,'head',k=.022,op=1)
EY=[];two(lambda s,n:[ell(B,(s*.0395,1.0195,.5985),(.0165,.0145,.0165),'head',k=.007,op=1,mat=SKIN),EY.append(grow([s*.0325,1.0185,.5905]).tolist())])
two(lambda s,n:[cone(B,(s*.0265,1.0315,.6090),(s*.0475,1.0300,.5905),.0042,.0036,'head',k=.006,mat=SKIN),cone(B,(s*.0275,1.0070,.6085),(s*.0470,1.0085,.5915),.0038,.0034,'head',k=.006,mat=SKIN),cone(B,(s*.0235,1.018,.6125),(s*.0265,1.0315,.6090),.0036,.0036,'head',k=.005,mat=SKIN),cone(B,(s*.0235,1.018,.6125),(s*.0275,1.0070,.6085),.0036,.0036,'head',k=.005,mat=SKIN)])
# ---------------- the lower jaw, the nose, the ears, the tongue, teeth, claws
JW=piece('jaw',.0028,2600);cone(JW,(0,.948,.545),(0,.9455,.742),.0270,.0140,'jaw',sx=.95,sz=.80,k=.01,flow=(0,-.1,-1));cone(JW,(0,.930,.600),(0,.938,.735),.012,.010,'jaw',k=.012,flow=(0,0,-1))
two(lambda s,n:cone(JW,(s*.021,.953,.575),(s*.009,.954,.742),.0075,.0055,'jaw',k=.006,flow=(0,-.3,-1)));cone(JW,(0,.962,.575),(0,.9605,.735),.0145,.0070,'jaw',k=.004,op=1,mat=MOUTH)
NO=piece('nose',.0020,1700,NOSE);ell(NO,(0,.994,.781),(.0205,.0155,.0165),'head',k=.004);cone(NO,(0,.990,.792),(0,.968,.782),.007,.004,'head',k=.008);two(lambda s,n:[ell(NO,(s*.0135,.992,.783),(.0095,.0110,.0125),'head',k=.006),ell(NO,(s*.0100,.9925,.7975),(.0048,.0055,.0080),'head',k=.003,op=1,yaw=-s*.5),cone(NO,(s*.013,.9890,.796),(s*.022,.9850,.783),.0020,.0018,'head',k=.003,op=1)]);cone(NO,(0,.997,.800),(0,.966,.791),.0014,.0014,'head',k=.003,op=1)
def ear(s,n):
    E=piece('ear'+n,.0028,1900);q=[(.044,1.049,.488),(.070,1.049,.492),(.0905,1.022,.504),(.0985,.978,.522),(.0955,.932,.538),(.0925,.906,.548)];w=[.020,.030,.037,.036,.024,.011];nn=[(.2,1,0),(.75,.7,0),(1,.25,-.1),(1,0,-.2),(1,-.1,-.2)]
    for i in range(5):cone(E,(s*q[i][0],)+q[i][1:],(s*q[i+1][0],)+q[i+1][1:],w[i],w[i+1],'ear'+n if i<2 else 'er2'+n,sx=.17,side=(s*nn[i][0],nn[i][1],nn[i][2]),k=.018)
    cone(E,(s*.060,1.026,.500),(s*.082,.968,.530),.012,.010,'ear'+n,'er2'+n,sx=.5,side=(1,.2,0),k=.012,op=1,mat=SKIN)
two(ear)
TG=piece('tongue',.0026,1100,MOUTH);cone(TG,(0,.9535,.585),(0,.9535,.690),.0150,.0155,'tg1',sz=.34,k=.01);cone(TG,(0,.9535,.690),(0,.9510,.738),.0150,.0100,'tg2',sz=.34,k=.01);cone(TG,(0,.9615,.60),(0,.9605,.74),.0022,.0016,'tg1',k=.004,op=1)
TE=piece('teeth',.0016,1100,TOOTH);TJ=piece('teethlow',.0016,800,TOOTH)# apart, or they grow together when the mouth is shut
two(lambda s,n:[cone(TE,(s*.0185,.958,.742),(s*.0175,.9475,.745),.0046,.0012,'head',k=.002),cone(TJ,(s*.0115,.953,.733),(s*.0120,.9615,.737),.0040,.0012,'jaw',k=.002)]+[cone(TE,(s*(.0205+.0022*i),.9620+.0010*i,.722-i*.017),(s*(.0205+.0022*i),.9555+.0014*i,.722-i*.017),.0046,.0016,'head',sx=.6,k=.002) for i in range(5)]+[cone(TE,(s*(.004+.0052*i),.957,.7580-.0012*i*i),(s*(.004+.0052*i),.9515,.7615-.0012*i*i),.0026,.0014,'head',k=.001) for i in range(3)]+[cone(TJ,(s*(.0145+.0014*i),.951,.712-i*.016),(s*(.0145+.0014*i),.9555,.712-i*.016),.0034,.0014,'jaw',sx=.6,k=.002) for i in range(4)])
CW=piece('claws',.0020,1900,CLAW);[cone(CW,a,b,.0052,.0014,ft,k=.001) for a,b,ft in CL];two(lambda s,n:cone(CW,(s*.069,.120,.228),(s*.068,.106,.236),.0035,.001,'mc'+n,k=.001))

# ---- from clay to skin
def grad(f,p,e=.0012):
    g=sum(np.outer(fieldc(f,p+np.array(o)*e),o) for o in((1,-1,-1),(-1,-1,1),(-1,1,-1),(1,1,1)));return g/np.maximum(1e-9,np.linalg.norm(g,axis=1,keepdims=True))
def skinof(f,p):# for every point: bones, the way the hair lies, what it is made of
    D=np.full((len(p),len(f.p)),9.)
    for i,q in enumerate(f.p):
        near=((p-q['c'])**2).sum(1)<(q['q']+.10)**2
        if near.any():D[near,i]=np.abs(dist(q,p[near])) if q['op'] else dist(q,p[near])
    add=np.array([q['op']==0 for q in f.p]);W=np.exp(-(D-D[:,add].min(1,keepdims=True))/.010)*add;W/=W.sum(1,keepdims=True);bw=np.zeros((len(p),NB));fl=W@np.array([q['fl'] for q in f.p])
    for i,q in enumerate(f.p):
        if q['t']==0 and q['b']!=q['b1']:t=np.clip(((p-q['o'])@q['R'][1])/q['h'],0,1);t=t*t*(3-2*t)
        else:t=0
        bw[:,q['b']]+=W[:,i]*(1-t);bw[:,q['b1']]+=W[:,i]*t
    M=np.zeros((len(p),7))
    for i,q in enumerate(f.p):
        if q['op']==0:M[:,q['m']]+=W[:,i]
    for i,q in enumerate(f.p):# what a cut opens shows the stuff of the cutter
        if q['op'] and q['m']!=f.mat:t=np.clip(1-D[:,i]/.0045,0,1)[:,None];M=M*(1-t);M[:,q['m']]+=t[:,0]
    return bw,fl,M
def build(f):
    lo=np.min([q['c']-q['q'] for q in f.p if not q['op']],0)-f.h*3;hi=np.max([q['c']+q['q'] for q in f.p if not q['op']],0)+f.h*3;n=np.ceil((hi-lo)/f.h).astype(int);V=np.empty(n,np.float32);yy,zz=np.meshgrid(lo[1]+np.arange(n[1])*f.h,lo[2]+np.arange(n[2])*f.h,indexing='ij')
    for i in range(n[0]):V[i]=fieldc(f,np.stack([np.full(yy.size,lo[0]+i*f.h),yy.ravel(),zz.ravel()],1)).reshape(yy.shape)
    v,t,_,_=marching_cubes(np.minimum(V,1),0);v=v*f.h+lo;t=t[:,::-1] if False else t
    # a big mesh with soft weights
    bw,fl,M=skinof(f,v);N=len(v);e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);L=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(N,N)).tocsr();L.data[:]=1;L=diags(1/np.maximum(1,np.asarray(L.sum(1)).ravel()))@L
    if f.n=='body':
        # the head stays stiff, the rest melts over the joints
        stiff=np.clip((bw[:,JI['head']]-.5)*4,0,1)[:,None];b0=bw.copy()
        for _ in range(46):bw=L@bw
        paws=np.clip((.115-v[:,1])/.03,0,1)[:,None];bw=b0*stiff+bw*(1-stiff);bs=b0.copy()
        for _ in range(12):bs=L@bs
        bw=bw*(1-paws)+bs*paws
        for _ in range(30):fl=L@fl
    elif f.n[:3]=='ear' or f.n=='tongue':
        for _ in range(40):bw=L@bw
    v2,t2=fast_simplification.simplify(v.astype(np.float32),t.astype(np.int32),target_count=min(f.t,len(t)-4),agg=4);k=cKDTree(v).query(v2,3);w=1/np.maximum(1e-6,k[0]);w/=w.sum(1,keepdims=True);pick=lambda a:(a[k[1]]*w[...,None]).sum(1)
    nr=grad(f,v2);fn=np.cross(v2[t2[:,1]]-v2[t2[:,0]],v2[t2[:,2]]-v2[t2[:,0]]);
    if (fn*nr[t2[:,0]]).sum()<0:t2=t2[:,::-1]
    print(f.n,'clay',len(t),'->',len(t2),flush=True);return v2,t2,nr,pick(bw),pick(fl),pick(M)
if __name__=='__main__':
    R=[];o=0
    for f in P:
        r=list(build(f));r[1]=r[1]+o;o+=len(r[0]);R.append(r+[np.full(len(r[0]),P.index(f))])
    v,t,n,bw,fl,M,pc=[np.concatenate([r[i] for r in R]) for i in range(7)]
    at=xatlas.Atlas();at.add_mesh(v.astype(np.float32),t.astype(np.uint32),n.astype(np.float32));co=xatlas.ChartOptions();co.max_cost=6;co.normal_seam_weight=1;po=xatlas.PackOptions();po.resolution=SZ;po.padding=6;po.bilinear=True;at.generate(co,po);vm,t,uv=at[0];print('atlas',at.width,at.height,at.chart_count,'use',at.utilization)
    # ---------------- the coat, painted hair by hair
    v,n,bw,fl,M,pc=[a[vm] for a in(v,n,bw,fl,M,pc)];W,H=SZ,SZ;UV=uv*np.array([W,H])-.5
    fl=fl-n*(fl*n).sum(1,keepdims=True);fl/=np.maximum(1e-6,np.linalg.norm(fl,axis=1,keepdims=True))
    def occl(p,n):# how much stands around a point
        a=np.ones(len(p))
        for d,w in((.012,.30),(.035,.34),(.09,.36)):
            q=p+n*d;m=np.full(len(p),9.)
            for f in P[:1]+P[1:2]+P[3:5]:m=np.minimum(m,fieldc(f,q))
            a-=w*np.clip(1-m/d,0,1)
        return a
    ao=occl(v,n)
    # hair: where it is long
    v0=v;v=v.copy();q=np.clip((v[:,2]-.46)/.03,0,1)*np.clip((v[:,1]-.90)/.03,0,1);v=v+((HC+(v-HC)/HS)-v)*q[:,None]
    x,y,z=v.T;bump=lambda c,r,X=None:np.exp(-(((v if X is None else X)-np.array(c))/np.array(r))**2@np.ones(3))
    ln=.42+.35*bump((0,.62,.36),(.12,.16,.10))+.30*bump((0,.86,.30),(.12,.16,.12))+.25*np.clip(-(z+.40)/.08,0,1)*np.clip((y-.40)/.1,0,1)-.26*np.clip((z-.52)/.08,0,1)*np.clip((y-.88)/.04,0,1)-.22*np.clip((.42-y)/.12,0,1)*(np.abs(x)>.05);ln=np.clip(ln,.10,1);ln=np.where((pc==3)|(pc==4),.16,ln)
    fur=np.clip(M[:,FUR],0,1);ln=ln*fur**2;ln=np.where(pc==1,.08*fur,ln)
    v=v0;img=[np.zeros((H*W,k),np.float32) for k in(3,3,3,7,2,1)];hit=np.zeros(H*W,bool);src=(v,n,fl,M,np.stack([ao,ln],1),pc[:,None].astype(float))
    q=UV[t];ID=[];BC=[];TI=[]
    for i in range(len(t)):
        a,b,c=q[i];x0,y0=np.maximum(0,np.floor(q[i].min(0)).astype(int));x1,y1=np.minimum(W-1,np.ceil(q[i].max(0)).astype(int));d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2;m=(w0>-.02)&(w1>-.02)&(w2>-.02)
        ID.append((Y[m]*W+X[m]));BC.append(np.stack([w0[m],w1[m],w2[m]],1));TI.append(np.full(m.sum(),i))
    ID=np.concatenate(ID);BC=np.concatenate(BC);TI=np.concatenate(TI);ID,u=np.unique(ID,return_index=True);BC,TI=BC[u],TI[u];print('texels',len(ID),flush=True)
    g=lambda a:np.einsum('ij,ijk->ik',BC,a[t[TI]]);p,nn,f_,m_,al,_=[g(a) for a in src];pcx=pc[t[TI][:,0]];ao_,ln_=al.T;f_/=np.maximum(1e-6,np.linalg.norm(f_,axis=1,keepdims=True))
    from scipy.ndimage import map_coordinates,distance_transform_edt
    rng=np.random.default_rng(5);NT=rng.random((128,)*3).astype(np.float32)-.5;ns=lambda q,s:map_coordinates(NT,(q/s).T%128,order=1,mode='grid-wrap')
    low=lambda s,o=0:ns(p+o,s)*.6+ns(p+o+.3,s*.45)*.3+ns(p+o+.7,s*.2)*.1
    side=np.cross(nn,f_);wav=low(.05)[:,None]*.9+low(.014)[:,None]*.5;f_=f_+side*wav;f_/=np.linalg.norm(f_,axis=1,keepdims=True)
    def comb(w,l,k):
        s=0
        for a in np.linspace(-1,1,k):s=s+ns(p+f_*(a*l),w)
        return s/s.std()
    L_=np.clip(ln_/.45,.25,1.6)[:,None];h1=comb(.0013,.011*L_,15);h2=comb(.0036,.020*L_,11);h3=comb(.0100,.035*L_,9);FU=np.clip(m_[:,FUR],0,1)
    q=np.clip((p[:,2]-.46)/.03,0,1)*np.clip((p[:,1]-.90)/.03,0,1);q=np.where((pcx==3)|(pcx==4),1,q);p=p+((HC+(p-HC)/HS)-p)*q[:,None]
    x,y,z=p.T;ax=np.abs(x);ED=low(.03)*.8+h2*.10;S=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1));bp=lambda c,r:1-S(.72,1.12,np.sqrt((((np.stack([ax,y,z],1)-np.array(c))/np.array(r))**2).sum(1))+ED)
    tan=np.maximum.reduce([bp((.032,1.047,.583),(.0125,.010,.013)),bp((.036,.955,.66),(.030,.036,.095)),bp((.050,.945,.56),(.022,.034,.050)),bp((.044,.585,.385),(.042,.042,.060)),bp((0,.890,.545),(.030,.05,.05)),
      S(.335,.235,y+ED*.09+(z-.2)*.0)*(z>0),S(.36,.25,y+ED*.10-(ax-.10)*.9*-1)*(z<0)*S(-.36,-.42,z+ED*.02)*.0+S(.300,.225,y+ED*.09)*(z<-.12)*(z>-.52)*(ax>.05),bp((.055,.50,-.33),(.030,.16,.07)),bp((0,.655,-.492),(.030,.040,.030))])
    tan=np.where((pcx==3)|(pcx==4),0,tan);tan=np.where(pcx==1,np.maximum(tan,S(.60,.66,z)),tan);tan*=1-S(.985,.998,y+ED*.01)*(z>.6)*(y<1.02)*1.;tan*=1-.75*(S(.034,.030,y)*(ax>.05)*S(.004,.0015,np.abs(np.abs(ax-.100)-.0098)))# the black pencil on the toes
    col=lambda a:np.array(a,float)/255
    blk=col((32,29,31))[None]*(1+.10*low(.12)[:,None]*2)+col((16,9,4))[None]*np.clip(.35+low(.2,.5)*2,0,1)[:,None]*S(.72,.52,y)[:,None];tn=col((150,88,44))[None]*(1+.5*low(.05,.2)[:,None])*np.where(y<.12,.86,1)[:,None]
    # short hair lies close: fine strands lead, tufts are hardly seen. Grooves between the muscles are darker, their tops catch the light
    def relief(d):
        m=np.full(len(v),9.)
        for f in P[:1]+P[1:2]+P[3:5]:m=np.minimum(m,fieldc(f,v-n*d))
        return m/d
    cv=np.clip((relief(.022)+1),-.6,.9);cv=g((cv-np.median(cv))[:,None])[:,0]*FU;cv=np.clip(cv,-.35,.45)
    edge=4*tan*(1-tan)# where black meets tan the hairs of both colours mix
    tn=tn*(1+.30*S(.25,.95,tan)-.24)[:,None]*(1+np.array([.02,-.03,-.10])*edge[:,None]);tn=tn*(1-.22*S(.02,.0,y-.045)*0)[:,None]
    back=S(.66,.80,y)*(z<.35);blk=blk*(1+np.array([-.05,-.01,.10])*back[:,None])
    tan=np.clip(tan+edge*.35*np.sign(h1)*np.clip(np.abs(h1),0,1),0,1);C=blk*(1-tan[:,None])+tn*tan[:,None];C*=(1-.55*cv)[:,None]
    k=1+(.23*h1+.10*h2+.025*h3)*(1-.30*tan);C*=np.clip(k,.35,1.9)[:,None]
    gry=(h1>1.9)*S(.60,.76,z)*S(.93,.95,y)*.34+(h1>2.7)*.20*S(.2,.5,z);C=C*(1-gry[:,None])+col((168,160,152))*gry[:,None]# an old warrior: grey hairs on the muzzle
    for a,b,w in(((.036,1.012,.655),(.046,.972,.700),.0019),((.030,1.008,.672),(.043,.985,.690),.0014),((.106,.70,.20),(.112,.60,.27),.0030),((.110,.69,.225),(.112,.625,.262),.0022)):# scars, on his left side
        a,b=A(*a),A(*b);u=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.linalg.norm(p-(a+u[:,None]*(b-a)),axis=1)+low(.01)*.002;s=S(w,w*.4,d)[:,None];C=C*(1-s)+col((128,92,84))*s;ln_=ln_*(1-S(w*1.8,w*.6,d))
    m=lambda i:np.clip(m_[:,i],0,1)[:,None];ntx=low(.004)[:,None];cell=np.abs(ns(p,.0011))[:,None]
    for i,c in((NOSE,col((24,21,23))*(1+.9*cell)),(CLAW,col((40,34,30))*(1+.6*ntx)),(MOUTH,col((168,78,80))*(1+.35*ntx+.15*cell)),(TOOTH,col((226,214,186))*(1+.12*ntx)),(PAD,col((46,38,38))*(1+.8*cell)),(SKIN,col((26,20,21))*(1+.4*ntx))):C=C*(1-m(i))+c*m(i)
    JM=(pcx==1)|((pcx==0)&(m_[:,MOUTH]>.4));C=np.where((JM&(m_[:,MOUTH]>.4))[:,None],C*np.clip(.35+(z-.56)/.15,.12,1)[:,None],C);C*=np.where(m_[:,TOOTH]>.5,.9,.45+.55*np.clip(ao_,0,1))[:,None]
    ro=.51-.045*h1+.10*tan+.10*cv+.16*S(.50,.36,y);ro=ro*FU+(1-FU)*.5
    for i,r in((NOSE,.17),(CLAW,.35),(MOUTH,.28),(TOOTH,.22),(PAD,.62),(SKIN,.38)):ro=ro*(1-m(i)[:,0])+r*m(i)[:,0]
    hgt=(h1*.00018+h2*.00017+h3*.00009+low(.016)*.0011*S(.30,.42,y))*FU+(m(NOSE)*cell*.0011+m(PAD)*cell*.0012+m(MOUTH)*ntx*.0004+m(SKIN)*ntx*.0004)[:,0]
    full=np.zeros(H*W,bool);full[ID]=True;near=distance_transform_edt(~full.reshape(H,W),return_distances=False,return_indices=True);near=(near[0]*W+near[1]).ravel()
    def lay(a):
        o=np.zeros((H*W,)+a.shape[1:],np.float32);o[ID]=a;return o[near].reshape((H,W)+a.shape[1:])
    hh=lay(hgt);pp=lay(g(v));du=np.linalg.norm(np.roll(pp,-1,1)-pp,axis=2);tex=np.median(du[full.reshape(H,W)]);gx=(np.roll(hh,-1,1)-np.roll(hh,1,1))/(2*tex);gy=(np.roll(hh,-1,0)-np.roll(hh,1,0))/(2*tex);N=np.stack([-gx,-gy,np.ones_like(gx)],2);N/=np.linalg.norm(N,axis=2,keepdims=True);print('texel mm',tex*1000)
    sv=lambda a,nm,q,s=None:(lambda im:(im.resize((s,s),Image.LANCZOS) if s else im).save(OUT+nm,quality=q,method=6))(Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)))
    sv(lay(C),'hound_c.webp',86);sv(N*.5+.5,'hound_n.webp',82);sv(lay(np.stack([np.clip(ao_,0,1),np.clip(ro,.05,1),ln_],1)),'hound_m.webp',84,SZ//2)
    # ---- the file: a head in json, then the numbers
    lo,hi=v.min(0),v.max(0);si=np.argsort(-bw,1)[:,:4];sw=np.take_along_axis(bw,si,1);sw/=sw.sum(1,keepdims=True);sw=np.round(sw*255);sw[:,0]+=255-sw.sum(1);i8=lambda a:np.round(np.clip(a,-1,1)*127).astype(np.int8);pad=lambda a:np.c_[a,np.zeros(len(a),a.dtype)]
    order=np.concatenate([np.where(pc[t[:,0]]==i)[0] for i in range(len(P))]);t=t[order];cnt=[int((pc[t[:,0]]==i).sum()*3) for i in range(len(P))]
    bufs=dict(p=pad(np.round((v-lo)/(hi-lo)*65535).astype(np.uint16)),n=pad(i8(n)),c=pad(i8(fl)),u=np.round(uv*65535).astype(np.uint16),i=si.astype(np.uint8),w=sw.astype(np.uint8),t=t.astype(np.uint16))
    head=json.dumps(dict(n=len(v),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),bones=[[a,b,*np.round(c,4).tolist()] for a,b,c in J],parts=[[f.n,c] for f,c in zip(P,cnt)],eyes=EY,bufs=[[k,b.dtype.name,b.size] for k,b in bufs.items()])).encode();head+=b' '*((-len(head)-4)%4)
    with open(OUT+'hound.bin','wb') as f:
        f.write(struct.pack('<I',len(head))+head)
        for b in bufs.values():r=b.tobytes();f.write(r+b'\0'*(-len(r)%4))
    print('verts',len(v),'tris',len(t),{k:os.path.getsize(OUT+k) for k in('hound.bin','hound_c.webp','hound_n.webp','hound_m.webp')})
