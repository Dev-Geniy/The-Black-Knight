# the body of Olga: the free human mesh of MakeHuman (CC0), shaped by its own sliders, laid on the bones of the woman by the throne
import sys,json,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import *
K=1.083/10;A=lambda *v:np.array(v,float);nz=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True);sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
LJ=json.load(open(os.environ.get('LADY',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lady.json'))));BN=LJ['names'];BI={n:i for i,n in enumerate(BN)};J={n:A(*p) for n,p in zip(BN,LJ['J'])}
g='female-young-averagemuscle-averageweight';gm='female-young-averagemuscle-minweight'
BODY=[('macrodetails/caucasian-female-young',1),('macrodetails/universal-'+g,.52),('macrodetails/universal-'+gm,.48),('macrodetails/proportions/%s-idealproportions'%g,.52),('macrodetails/proportions/%s-idealproportions'%gm,.48),
 ('breast/%s-maxcup-averagefirmness'%g,.22),('breast/%s-averagecup-maxfirmness'%g,.5),('hip/hip-scale-horiz-incr',.10),('torso/torso-scale-horiz-decr',.14),('measure/measure-waist-circ-decr',.16),('measure/measure-upperarm-circ-decr',.35),('armslegs/@-upperarm-fat-decr',.30),('armslegs/@-lowerarm-fat-decr',.25),('measure/measure-thigh-circ-decr',.10),('stomach/stomach-tone-incr',.35),('neck/neck-scale-horiz-decr',.35),('neck/neck-scale-depth-decr',.25)]
# both: sliders that come in pairs, left and right
EYO=.562
FACE=[('head/head-oval',.45),('head/head-invertedtriangular',.40),('head/head-scale-horiz-decr',.45),('head/head-scale-depth-decr',.15),('eyes/@-eye-scale-incr',1.0),('eyes/@-eye-height1-incr',.10),('eyes/@-eye-height2-incr',.20),('eyes/@-eye-height3-incr',.05),('eyes/@-eye-corner2-up',.55),('eyes/@-eye-corner1-down',.15),('eyes/@-eye-trans-out',EYO),('eyes/@-eye-bag-decr',.6),('eyes/@-eye-eyefold-up',.45),('eyes/@-eye-eyefold-convex',.2),
 ('cheek/@-cheek-bones-incr',.55),('cheek/@-cheek-volume-decr',.10),('cheek/@-cheek-trans-up',.25),('nose/nose-scale-horiz-decr',.50),('nose/nose-scale-depth-decr',.32),('nose/nose-point-up',.40),('nose/nose-point-width-decr',.45),('nose/nose-nostrils-width-decr',.45),('nose/nose-flaring-decr',.40),('nose/nose-width2-decr',.25),('nose/nose-curve-concave',.18),('nose/nose-scale-vert-decr',.25),
 ('mouth/mouth-upperlip-volume-incr',.32),('mouth/mouth-lowerlip-volume-incr',.40),('mouth/mouth-upperlip-height-incr',.40),('mouth/mouth-lowerlip-height-incr',.30),('mouth/mouth-upperlip-middle-down',.25),('mouth/mouth-lowerlip-middle-up',.25),('mouth/mouth-cupidsbow-incr',.45),('mouth/mouth-angles-up',.45),('mouth/mouth-scale-horiz-decr',.12),
 ('chin/chin-width-decr',.45),('chin/chin-prominent-incr',.12),('chin/chin-height-decr',.10),('chin/chin-bones-decr',.55),('eyebrows/eyebrows-trans-up',.55),('eyebrows/eyebrows-angle-up',.25),('eyebrows/eyebrows-trans-backward',.25),('forehead/forehead-scale-vert-decr',.20),('ears/@-ear-scale-decr',.40),('ears/@-ear-wing-decr',.80)]
cfg=os.environ.get('CFG')
if cfg:
    for k,v in json.load(open(cfg)).items():
        L=FACE if any(k==n for n,_ in FACE) or k.split('/')[0] in('head','eyes','cheek','nose','mouth','chin','eyebrows','forehead','ears') else BODY;L[:]=[(n,w) for n,w in L if n!=k]+[(k,v)]
V,UV,F,FT,G,GN=base();V0=V.copy()
for n,w in [(n.replace('@',s),w) for n,w in BODY+FACE for s in(('l','r') if '@' in n else('',))]:
    i,x=target(n);V[i]+=x*w
ids=lambda n:np.unique([i for f,g_ in zip(F,G) if g_==GN.index(n) for i in f]);jt={n[6:]:V[ids(n)].mean(0) for n in GN if n.startswith('joint-')}
# expressions, as the sum of what the face does: how every point of the face moves (in the measures of the mesh)
def express(L):
    d=np.zeros_like(V)
    for n,w in L:i,x=target('expression/units/caucasian/'+n);d[i]+=x*w
    return d
LR=lambda n,w:[(n.replace('@',s),w) for s in('left','right')]
EXP=dict(smile=express([('mouth-corner-puller',.55),('mouth-elevation',.05)]+LR('eye-@-slit',.10)),brow=express(LR('eyebrows-@-up',.45)+LR('eyebrows-@-inner-up',.15)),talk=express([('mouth-open',.22),('mouth-parling',.15)]),shut=express(LR('eye-@-closure',1)))
W=json.load(open(D+'rigs/default_weights.mhw'))['weights'];nb=13380
def grp(*p):
    w=np.zeros(len(V))
    for k,l in W.items():
        if any(k==q or (q.endswith('*') and k.startswith(q[:-1])) for q in p):
            l=np.array(l);w[l[:,0].astype(int)]+=l[:,1]
    return w
E_=lambda s:(lambda e:(e.min(0)+e.max(0))/2)(V[ids('helper-%s-eye'%s)]);GY=-8.1819
for s_,n in(('l','L'),):pass
eyeT=J['eyL'];print('eye x',E_('l')[0]*K,eyeT[0]);off=A(0,eyeT[1]-(E_('l')[1])*K,0)
# ---- the trunk, the neck and the head only grow and slide; the spine of the bones is straighter than that of the mesh
def trunk(p):
    q=p*K+off;y=q[:,1:2];z=-.0165+(eyeT[2]-E_('l')[2]*K+.0165)*sm((y-1.36)/.21);q[:,2:3]+=z;q[:,1:2]+=.010*sm((y-1.10)/.25)*sm((1.50-y)/.09)-.006*sm((1.10-y)/.2);return q
def frame(a,b,h):y=nz(b-a);z=nz(h-y*(h@y));return np.stack([np.cross(y,z),y,z],1)
def minrot(a,b):
    a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b;x=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+x+x@x/(1+c)
def rod(ax,t):ax=nz(ax);x=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(t)*x+(1-math.cos(t))*x@x
def seg(a,b,a2,b2,R=None,tw=0,fat=1):# a piece of a limb from a-b onto a2-b2
    d=nz(b-a);R=minrot(b-a,b2-a2) if R is None else R;k=np.linalg.norm(b2-a2)/np.linalg.norm(b-a);M=R@(np.eye(3)*K*fat+np.outer(d,d)*(k-K*fat));M=rod(b2-a2,tw)@M;return lambda p:(p-a)@M.T+a2
T=[(1-sum(0 for _ in ()),None)];parts=[]
SHO=A(0,-.010,0);NAILS=[]
for s,n,q in(('l','L',1),('r','R',-1)):
    U,E,H=jt[s+'-shoulder'],jt[s+'-elbow'],jt[s+'-hand'];U2,E2,H2=J['ua'+n]+SHO,J['fa'+n],J['ha'+n]
    m=n;parts.append((grp('upperarm01.'+m,'upperarm02.'+m),seg(U,E,U2,E2)))
    # the hand: along the arm, the palm to the thigh, the thumb forward
    D2=nz(E2-U2+0);Dv=A(q*.42,-.907,0);Dv=nz(Dv);k1=[jt['%s-finger-%d-1'%(s,i)] for i in(2,3,4,5)];fw=nz((k1[0]+k1[1]+k1[2]+k1[3])/4-H);ac=nz(k1[0]-k1[3]);S1=frame(H,H+fw,ac);S2=frame(H2,H2+Dv,A(0,0,1));RH=S2@S1.T
    R0=minrot(H-E,H2-E2);d=nz(H2-E2);u=nz(np.cross(d,A(0,0,1)));a=R0.T@u;b=RH@a;b=nz(b-d*(b@d));tw=math.atan2(np.cross(u,b)@d,u@b);print('twist',n,round(tw,2))
    parts.append((grp('lowerarm01.'+m),seg(E,H,E2,H2,tw=tw*.22)));parts.append((grp('lowerarm02.'+m),seg(E,H,E2,H2,tw=tw*.68)))
    kh=.985*K;hand=lambda p,H=H,H2=H2,RH=RH:(p-H)@(RH.T)*kh+H2
    parts.append((grp('wrist.'+m,'metacarpal*')*(V[:,0]*q>0),hand))
    # the fingers: first laid straight along the palm, then closed as the grip of the bones has them, each a little in its own way
    inn=nz(A(-q*.907,-.42,0));z_=A(0,0,1);tr=0
    for i in range(1,6):
        js=[hand(jt['%s-finger-%d-%d'%(s,i,j)][None])[0] for j in(1,2,3,4)]
        if i>1:
            curl=[(.10,.14,.10),(.13,.18,.14),(.17,.22,.16),(.20,.24,.16)][i-2];want=[nz(Dv+z_*(.10,.02,-.05,-.12)[i-2])]
            ang=[q*(-(.62)-curl[0]),q*(-(.62+1.05)-curl[0]-curl[1]),q*(-(.62+1.05)-curl[0]-curl[1]-curl[2])]
        base_=js[0];Rp=np.eye(3)
        for j in range(3):
            a0,b0=js[j],js[j+1];d0=nz(b0-a0)
            if i>1:
                tgt=rod(z_,ang[j])@want[0];R=minrot(want[0],tgt)@minrot(d0,want[0])
            else:
                tz=q*(-.45);R=rod(z_,tz)@rod(Dv,q*0.10)
            nb_=base_+R@(b0-a0);M=R;f=lambda p,M=M,a0=a0,base_=base_,hand=hand:(hand(p)-a0)@M.T+base_
            parts.append((grp('finger%d-%d.%s'%(i,j+1,m)),f))
            if j==2:
                dr=nz(nb_-base_);u_=(rod(z_,ang[2])@(-inn)) if i>1 else -inn*.62+z_*.75;u_=nz(u_-dr*(u_@dr));NAILS.append((nb_-dr*.0042+u_*(.0040 if i<5 else .0034),dr,u_,(.0062,.0050,.0052,.0050,.0042)[i-1],(.0068,.0060,.0062,.0060,.0050)[i-1]))
            base_=nb_
    HP,KN,AN=jt[s+'-upper-leg'],jt[s+'-knee'],jt[s+'-ankle'];h2,k2,a2=J['th'+n],J['sh'+n],J['ft'+n]
    k2=k2+A(0,0,.002);parts.append((grp('upperleg01.'+m,'upperleg02.'+m),seg(HP,KN,h2,k2)));parts.append((grp('lowerleg01.'+m,'lowerleg02.'+m),seg(KN,AN,k2,a2,fat=.97)))
    # the foot in a shoe with a small heel: the heel is raised, the toes lie flat
    t1=jt[s+'-foot-2'];fd=nz((t1-AN)*A(1,0,1));Ry=minrot(fd,nz(A(q*.011,0,.106)));kf=.93*K;pit=.20;Rf=rod(np.cross(A(0,1,0),nz(A(q*.011,0,.106))),pit)@Ry
    foot=lambda p,AN=AN,a2=a2,Rf=Rf:(p-AN)@Rf.T*kf+a2;ball=jt[s+'-foot-1'];b2=foot(ball[None])[0];toe=lambda p,ball=ball,b2=b2,Ry=Ry:(p-ball)@Ry.T*kf+b2
    parts.append((grp('foot.'+m),foot));parts.append((grp('toe*')*(V[:,0]*q>0),toe));print('sole',n,b2.round(3),foot(jt['ground'][None]*0+A(AN[0],GY,AN[2]-.6)[None])[0].round(3))
# a smooth dressed form between the breast and the thighs: clothes of every kind are put on it in the game, and it is never seen without them
BUST=.70
def doll(V):
    from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import spsolve
    q=np.array([f for f,g_ in zip(F,G) if g_==GN.index('body')]);t=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);n=len(V);I=[];Jj=[];C=[]
    for a,b,c in((0,1,2),(1,2,0),(2,0,1)):u=V[t[:,a]]-V[t[:,c]];w_=V[t[:,b]]-V[t[:,c]];ct=np.clip((u*w_).sum(1)/(np.linalg.norm(np.cross(u,w_),axis=1)+1e-9),.02,6)/2;I+=[t[:,a],t[:,b]];Jj+=[t[:,b],t[:,a]];C+=[ct,ct]
    Wm=coo_matrix((np.concatenate(C),(np.concatenate(I),np.concatenate(Jj))),(n,n)).tocsr();L=diags(np.asarray(Wm.sum(1)).ravel())-Wm;B=(L@L).tocsr()
    y=V[:,1]*K+off[1];x_=abs(V[:,0]);fr=V[:,2]>.2;tp=V[c_[V[c_,2].argmax()]];dy=V[:,1]-tp[1]-.05;r_=np.hypot((x_-abs(tp[0])*.95)/np.where(x_>abs(tp[0]),.98,.90),dy/np.where(dy>0,1.35,.80));use=np.zeros(n,bool);use[q.ravel()]=True
    m=use&((r_<1.22)&(V[:,2]>.05)|((x_<.62)&(y>.80)&(y<.965)&(V[:,2]>-.9*0-1.2)&(y<.90+.06*(fr)))|((np.hypot(x_,(y-1.03)/K)<.42)&fr));Q=V.copy();k=np.where(m)[0];o=np.where(~m)[0];Q[k]=spsolve(L[k][:,k].tocsc(),-(L[k][:,o]@V[o]));h=BUST*np.clip(1-(r_/1.20)**2.4,0,1)**1.35*(V[:,2]>.05)*use;Q[:,2]+=h;Q[:,0]+=np.sign(V[:,0])*h*.16
    dg=np.asarray((Wm>0).sum(1)).ravel();Wu=(Wm>0).astype(float);mk=(sm((1.75-r_)/.5)*(V[:,2]>.05)*use)[:,None]
    for _ in range(14):Q=Q+((Wu@Q)/np.maximum(dg,1)[:,None]-Q)*mk*.6
    # each side becomes one round smooth form: a low polynomial has no point at its top
    for sg in(-1,1):
        z_=use&(V[:,2]>.05)&(V[:,0]*sg>.02)&(r_<1.45);x0=Q[z_,0]-sg*abs(tp[0]);y0=Q[z_,1]-tp[1]-.05;M_=np.stack([x0**i*y0**j for i in range(6) for j in range(6-i)],1);w_=np.sqrt(np.clip(1.5-r_[z_],.02,1))*np.where(r_[z_]<.35,.12,1);co=np.linalg.lstsq(M_*w_[:,None],Q[z_,2]*w_,rcond=None)[0];Q[z_,2]+=(M_@co-Q[z_,2])*sm((1.30-r_[z_])/.45)
    # cloth is drawn straight from one side to the other
    m=use&(V[:,2]>.05)&(x_<abs(tp[0])*.62)&(abs(dy+.10)<1.05);k=np.where(m)[0];o=np.where(~m)[0];Q[k]=spsolve(L[k][:,k].tocsc(),-(L[k][:,o]@Q[o]));mk=(use*(V[:,2]>.05)*sm((abs(tp[0])*.98-x_)/(abs(tp[0])*.45))*sm((1.35-abs(dy+.10))/.4))[:,None]
    for _ in range(10):Q=Q+((Wu@Q)/np.maximum(dg,1)[:,None]-Q)*mk*.5
    return Q
b_=np.unique(np.array([f for f,g_ in zip(F,G) if g_==GN.index('body')]));c_=b_[(V[b_,2]>1.0)&(V[b_,1]>2)&(V[b_,1]<4.2)&(abs(V[b_,0])<1.8)];V=doll(V)
w=sum(p[0] for p in parts);rest=np.clip(1-w,0,1);P=trunk(V)*rest[:,None]
for wi,f in parts:
    m=wi>0
    if m.any():P[m]+=f(V[m])*wi[m,None]
P/= (rest+w)[:,None]
