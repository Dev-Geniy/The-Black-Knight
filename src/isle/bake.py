import numpy as np,cv2,ctypes,json,time
lib=ctypes.CDLL('./ero.so');P=lambda a:a.ctypes.data_as(ctypes.c_void_p);F=ctypes.c_float
n=1024;C=3.0;g=(np.arange(n)-n/2)*C;E,N=np.meshgrid(g.astype(np.float32),g.astype(np.float32)) # N grows with the row
ix=lambda e,no:(int(round(no/C+n/2)),int(round(e/C+n/2)))
def perlin(x,y,seed):
    r=np.random.RandomState(seed);a=r.rand(256,256)*2*np.pi;gx,gy=np.cos(a),np.sin(a);i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j
    f=lambda t:t*t*t*(t*(t*6-15)+10)
    d=lambda a,b:gx[(j+b)&255,(i+a)&255]*(u-a)+gy[(j+b)&255,(i+a)&255]*(v-b)
    U,W=f(u),f(v);return ((d(0,0)*(1-U)+d(1,0)*U)*(1-W)+(d(0,1)*(1-U)+d(1,1)*U)*W)*1.5
def fbm(e,no,L,o,seed,gain=.5):
    s=0;a=1;t=0
    for k in range(o):s=s+a*perlin(e/L*2**k+17*k,no/L*2**k+31*k,seed+k);t+=a;a*=gain
    return s/t
def ridged(e,no,L,o,seed,gain=.5):
    s=0;a=1;t=0;w=1
    for k in range(o):
        q=(1-np.abs(perlin(e/L*2**k+17*k,no/L*2**k+31*k,seed+k)))**2;s=s+a*q*w;w=np.clip(q*1.6,0,1);t+=a;a*=gain
    return s/t
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bl=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
wE=E+90*fbm(E,N,420,4,1);wN=N+90*fbm(E,N,420,4,11)
D=lambda e,no,x=wE,y=wN:np.hypot(x-e,y-no)
# ---- the outline: capes and bays
th=np.arctan2(wN,wE);r=np.hypot(wE,wN*1.02)
R=1230+130*np.sin(2*th+.6)+90*np.sin(3*th-1.1)+70*np.sin(5*th+2)+150*fbm(E,N,520,4,21)
coast=R-r
for e,no,q,d in[(-1180,-330,230,260),(980,-420,200,240),(-280,1290,190,210),(1130,560,210,230),(330,-1290,150,190),(-560,-1190,170,150)]:coast-=d*np.exp(-(D(e,no)/q)**2)*1.5
isl=[(1290,-1010,95,46),(-1320,-900,80,38),(560,1330,70,52),(-1330,640,60,60),(1390,170,55,30)]
# ---- regions, softly mixed
def reg(e,no,q):return np.exp(-(D(e,no)/q)**2)
mount=np.maximum.reduce([reg(-930,120,230),reg(-780,330,280),reg(-640,560,310),reg(-430,790,260)])
volc=D(300,770);ashw=ss(640,330,volc)
desert=ss(520,300,D(870,-20)+60*fbm(E,N,200,3,31));jungle=ss(500,300,D(690,-690)+60*fbm(E,N,200,3,41))*(1-desert)
swamp=ss(330,190,D(-800,-640)+50*fbm(E,N,160,3,51))
fir=ss(620,380,D(-560,-60)+70*fbm(E,N,230,3,61));oak=ss(420,260,D(330,-250)+70*fbm(E,N,230,3,71))*(1-desert)*(1-jungle)
inl=ss(0,260,coast)
h=np.where(coast>0,16*(1-np.exp(-coast/150))+coast*.012,np.maximum(coast*.11-1.2,-42))
h+=inl*(15*fbm(E,N,330,5,81)+9*ridged(E,N,210,4,91)-3)
# mountains
rm=ridged(wE,wN,430,7,101,.52);h+=ss(-60,240,coast)*(mount**1.15)*(120+330*rm**1.25)
pk=D(-650,520);h+=170*np.exp(-(pk/105)**1.25)*(.75+.5*ridged(wE,wN,120,4,111))
# jungle: humps and gullies; mesas in the desert; dunes
h+=jungle*inl*(26*fbm(E,N,150,5,121)+20*ridged(E,N,190,4,131)-6)
du=perlin((wE*.8+wN*.35)/95,(wN*.8-wE*.35)/260,141);h=h*(1-.55*desert)+desert*inl*(8+11*(1-np.abs(du))**2.2+3*fbm(E,N,60,3,151))
ms=fbm(E,N,170,3,161);mesa=desert*ss(.17,.235,ms)*ss(60,200,coast)*ss(70,150,np.hypot(E-900,N+120));h+=mesa*(44+6*fbm(E,N,40,3,171))+desert*ss(.02,.17,ms)*9*ss(60,200,coast)
# swamp: flat, half under water
h=h*(1-swamp)+swamp*np.where(coast>0,-.05+1.9*fbm(E,N,46,4,181)+2.2*ss(.18,.5,fbm(E,N,120,3,191)),h)
# volcano
vr=volc+16*fbm(E,N,90,4,201);an=np.arctan2(wN-770,wE-300);rib=ridged(an*3.2+5,vr/260,.6,3,211)
cone=330*np.exp(-np.maximum(vr-88,0)/185)*(.86+.2*rib);h=np.where(vr<620,np.maximum(h,0)*ss(120,560,vr)+cone*ss(620,360,vr)*ss(-120,120,coast+80),h)
# crags on the north-west shore, and stony hills everywhere
crag=reg(850,860,230)*ss(0,40,coast);h+=crag*(46+26*ridged(E,N,110,4,221))
tor=ss(.30,.42,fbm(E,N,260,3,231))*inl*(1-swamp)*(1-desert)*(1-ashw)*ss(140,260,np.hypot(E,N+1020))*ss(170,260,np.hypot(E-30,N-20));h+=tor*(16+14*ridged(E,N,90,4,241))
for e,no,q,H in isl:
    k=np.exp(-(D(e,no)/q)**4);h=h*(1-ss(0,.12,k))+ss(0,.12,k)*np.maximum(h,(H+14*ridged(E,N,70,4,251))*k*1.15-9)
h=h.astype(np.float32);t=time.time()
hard=((1-.8*mesa-.55*desert)*ss(2,12,h)*(1-swamp)).astype(np.float32);hard=np.ascontiguousarray(np.clip(hard,.1,1));land=h>1
lib.droplets(P(h),P(hard),n,900000,F(C));lim=np.ascontiguousarray((C*(1.15+1.1*np.clip(mount+crag+mesa+tor,0,1)+.9*fbm(E,N,80,3,261))).clip(1.6,9).astype(np.float32));lib.thermal(P(h),P(lim),n,14)
print('erosion',round(time.time()-t,1),h.min(),h.max())
# fine stony relief where it is steep
def slope(a):gy,gx=np.gradient(a,C);return np.hypot(gx,gy)
sl=slope(h);h+=(ss(.55,1.2,sl)*(5*ridged(E,N,38,4,271)-2.4)).astype(np.float32)
# crater: steep walls down to the lava
vr2=np.hypot(E-300,N-770)+7*fbm(E,N,50,3,281);LAVA=182.;h=np.where(vr2<96,np.minimum(h,LAVA-14+(ss(56,92,vr2)**.8)*150),h).astype(np.float32)
# ---- lake
LK=(20,30);LV=21.;lr=D(*LK)+18*fbm(E,N,110,3,291);h=np.where(lr<300,h*ss(150,300,lr)+(1-ss(150,300,lr))*np.maximum(LV+1.6+ (lr-118)*.035,np.minimum(h,LV+14)),h);h=np.where(lr<124,np.minimum(h,LV+1.5-13*ss(124,40,lr)-1.7*ss(126,112,lr)),h).astype(np.float32)
# ---- the castle stands on a flat shelf above the shore
CS=(0,-985);cr=np.hypot(E-CS[0],N-CS[1]);h=(h*ss(62,150,cr)+(1-ss(62,150,cr))*9.).astype(np.float32)
def flat(e,no,q,z=None,out=2.2):
    global h;d=np.hypot(E-e,N-no);z=float(h[ix(e,no)]) if z is None else z;w=ss(q*out,q,d);h=(h*(1-w)+w*z).astype(np.float32);return z
water=np.full((n,n),-99,np.float32)
rivers=[]
def carve(path,z0,z1,wid,deep,casc=False):
    global h;pts=np.array([[p%n,p//n] for p in path],np.float32)[::-1];
    k=cv2.GaussianBlur(np.pad(pts,((12,12),(0,0)),'edge'),(1,0),0,sigmaY=5) if False else np.stack([np.convolve(np.pad(pts[:,c],8,'edge'),np.ones(17)/17,'valid') for c in(0,1)],1)
    bed=np.array([cv2.remap(h,np.float32([[p[0]]]),np.float32([[p[1]]]),1)[0,0] for p in k]);lev=np.minimum.accumulate(np.minimum(bed-.4,z0));lev=np.maximum(lev,z1)
    s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(k,axis=0).T))])*C
    if not casc:lev=np.minimum(lev,np.interp(s,[0,s[-1]],[z0,z1])+3)
    lev=np.minimum.accumulate(np.convolve(np.pad(lev,2,'edge'),np.ones(5)/5,'valid'));q=np.arange(0,s[-1],6.);X=np.interp(q,s,k[:,0]);Y=np.interp(q,s,k[:,1]);L=np.interp(q,s,lev)
    d=np.full((n,n),1e9,np.float32);lv=np.zeros((n,n),np.float32)
    for m in range(0,len(q)):
        i,j=int(X[m]),int(Y[m]);a=14;sl_=np.s_[max(0,j-a):j+a+1,max(0,i-a):i+a+1];yy,xx=np.mgrid[sl_[0].start:min(n,j+a+1),sl_[1].start:min(n,i+a+1)];dd=np.hypot(xx-X[m],yy-Y[m])*C;b=dd<d[sl_];d[sl_]=np.where(b,dd,d[sl_]);lv[sl_]=np.where(b,L[m],lv[sl_])
    w=ss(38,wid,d);h=np.where(d<40,np.minimum(h,(h*(1-w)+w*(lv+1.2))),h);h=np.where(d<wid*1.25,np.minimum(h,lv+.9-(deep+.9)*ss(wid*1.25,wid*.45,d)),h).astype(np.float32)
    rivers.append([[round(float((x-n/2)*C),1),round(float((y-n/2)*C),1),round(float(l),2),wid] for x,y,l in zip(X,Y,L)])
def road(a,b,pr,grade,down=0,hh=None):
    out=np.zeros(n*n,np.int32);src=np.ascontiguousarray(bl(h,1.) if hh is None else hh);m=lib.road(P(src),P(np.ascontiguousarray(pr.astype(np.float32))),n,ix(*a)[0]*n+ix(*a)[1],ix(*b)[0]*n+ix(*b)[1],F(grade),F(C),down,P(out));return out[:m]
base=1+1.2*np.abs(fbm(E,N,70,3,301))
carve(road((-20,-80),(-330,-1190),base+3*(cr<190)+2*swamp,.3,1),LV-.05,-.25,7.5,1.1)
carve(road((-470,330),(-60,70),base,.3,1),240,LV,5,.8,True)
carve(road((600,-470),(760,-1060),base,.3,1),90,-.25,5,.9,True)
rw=np.zeros((n,n),np.float32)
for rv in rivers:
    for a,b in zip(rv,rv[1:]):cv2.line(rw,ix(a[0],a[1])[::-1],ix(b[0],b[1])[::-1],1,3)
wet=np.maximum(np.where(lr<122,1,0),(h<.3)*1.)
# ---- places; their ground is levelled
PL=json.load(open('places.json'));pools=[]
q=np.where(D(-650,520,E,N)<170,bl(h,3),-99);j,i=np.unravel_index(q.argmax(),q.shape);print('peak at',(i-n/2)*C,(j-n/2)*C,h[j,i])
for p in PL:
    if p['id']=='peak':p['e'],p['n']=float((i-n/2)*C),float((j-n/2)*C);p['z']=float(q.max()-10)
    if p['id']=='troll':
        c=(D(p['e'],p['n'],E,N)<140)*(h>2.2)*(h<4.5)*(bl(h,5)>7);jj,ii=np.where(c);k=np.hypot(E[jj,ii]-p['e'],N[jj,ii]-p['n']).argmin();p['e'],p['n']=float(E[jj[k],ii[k]]),float(N[jj[k],ii[k]]);p['z']=3.2;print('troll',p)
for p in PL:
    if p.get('flat'):p['y']=flat(p['e'],p['n'],p['flat'],p.get('z'))
op=np.hypot(E-1010,N-90)+4*fbm(E,N,30,3,351);oy=[p for p in PL if p['id']=='oasis'][0]['y'];h=np.where(op<26,oy-.35-3.*ss(26,6,op),h).astype(np.float32);pools.append([1010,90,30,oy-.7])
# ---- roads
pth=np.zeros((n,n),np.float32);RD=json.load(open('roads.json'));pos={p['id']:(p['e'],p['n']) for p in PL};pos.update({k:tuple(v) for k,v in RD['nodes'].items()});rep=[]
for a,b,gr in RD['roads']:
    pr=base*np.where(pth>.3,.35,1)+wet*25+rw*5;o=road(pos[a],pos[b],pr,gr);pts=np.array([[q%n,q//n] for q in o],np.float32);k=np.stack([np.convolve(np.pad(pts[:,c],2,'edge'),np.ones(5)/5,'valid') for c in(0,1)],1);k=np.concatenate([k,pts[-1:]]);k=np.concatenate([pts[:1],k])
    z=np.array([cv2.remap(h,np.float32([[p[0]]]),np.float32([[p[1]]]),1)[0,0] for p in k]);s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(k,axis=0).T))])*C;m=max(1,int(4));z=np.convolve(np.pad(z,m,'edge'),np.ones(2*m+1)/(2*m+1),'valid')
    q=np.arange(0,s[-1],2.);X=np.interp(q,s,k[:,0]);Y=np.interp(q,s,k[:,1]);L=np.interp(q,s,z)
    d=np.full((n,n),1e9,np.float32);lv=np.zeros((n,n),np.float32);A=6
    for x,y,l in zip(X,Y,L):
        i,j=int(x),int(y);yy,xx=np.mgrid[max(0,j-A):min(n,j+A+1),max(0,i-A):min(n,i+A+1)];dd=np.hypot(xx-x,yy-y)*C;S_=np.s_[max(0,j-A):min(n,j+A+1),max(0,i-A):min(n,i+A+1)];b_=dd<d[S_];d[S_]=np.where(b_,dd,d[S_]);lv[S_]=np.where(b_,l,lv[S_])
    w=ss(11,3.6,d)*(1-np.clip(bl(rw,1.2)*3,0,1));h=(h*(1-w)+w*lv).astype(np.float32);pth=np.maximum(pth,ss(5.2,1.6,d));gr_=np.abs(np.diff(L))/2;rep.append((a,b,round(float(s[-1])),round(float(np.percentile(gr_,99)),2)))
print(rep)
sl=slope(h);curv=h-bl(h,8)
# ---- what covers the ground (weights 0..1): grass needles leaves sand scree snow ash jungle
beach=ss(3.4,1.2,h+1.2*fbm(E,N,40,3,311))*(1-swamp*.75);n1=fbm(E,N,75,4,321)
snowl=185+50*n1;W={}
W['snow']=ss(snowl-22,snowl+22,h)*(1-ss(260,420,D(-650,520))*ashw)*(mount>.05)*ss(2.6,1.5,sl)*(1-ashw)
W['ash']=ss(.25,.75,ashw+.25*n1);W['sand']=np.maximum(beach,ss(.3,.7,desert+.18*n1));W['jungle']=np.maximum(ss(.3,.7,jungle+.2*n1),.75*ss(.35,.7,swamp+.15*n1))
W['needles']=ss(.3,.75,fir+.35*n1)*.95+ss(.2,.5,mount)*.55;W['leaves']=ss(.3,.7,oak+.4*n1)
W['scree']=np.clip(ss(.45,.8,sl)*.8+ss(170,230,h)*.7*(1-ashw)+crag*.4+tor*.35,0,1)
order=['snow','ash','sand','jungle','scree','needles','leaves'];left=np.ones((n,n),np.float32);O={}
for k in order:O[k]=np.clip(W[k],0,1)*left;left=left-O[k]
O['grass']=left
# ---- how thick the woods stand
gl=ss(-.02,.2,fbm(E,N,130,4,331)) # clearings
dry=(h>1.6)*(1-ss(.5,1.,sl))*(1-ss(.1,.5,bl(pth,1.2)))*(lr>132)*(1-np.clip(bl(rw,1.6)*4,0,1))
for p in PL:dry=dry*ss(p.get('r',p.get('flat',10))*1.0,p.get('r',p.get('flat',10))*1.5+6,np.hypot(E-p['e'],N-p['n']))
dry=dry*ss(95,150,cr)
fdn=np.clip(ss(.25,.7,fir)*(.45+.55*gl)+ss(.12,.4,mount)*ss(235,190,h)*.75,0,1)*(1-ashw)*(1-desert)
odn=ss(.25,.7,oak)*(.4+.6*gl);jdn=ss(.25,.6,jungle)*(.62+.38*gl);sdn=ss(.3,.7,swamp)*.32*ss(.4,.9,h)
rest=np.clip(1-fdn-odn-jdn-sdn-desert-ashw,0,1)*inl;mdn=rest*(.05+.5*ss(.22,.4,fbm(E,N,170,4,341)))
den={k:np.clip(v,0,1)*dry for k,v in dict(fir=fdn,oak=np.clip(odn+mdn,0,1),jungle=jdn,swamp=sdn).items()}
np.savez_compressed('isle.npz',h=h,pth=pth,rw=rw,**{'O_'+k:v for k,v in O.items()},**{'d_'+k:v for k,v in den.items()},lr=lr,crag=crag,tor=tor,mesa=mesa,desert=desert,ashw=ashw)
json.dump(dict(rivers=rivers,places=PL,pools=pools,lake=[*LK,LV],lava=LAVA),open('isle.json','w'),ensure_ascii=False)
# ---- a map to look at
col=dict(grass=(96,122,58),needles=(70,84,50),leaves=(112,104,52),sand=(214,186,128),scree=(122,114,104),snow=(236,240,246),ash=(58,52,54),jungle=(52,92,44))
im=sum(O[k][...,None]*np.array(col[k],np.float32) for k in O);rk=ss(.8+1.*O['snow'],1.15+1.2*O['snow'],sl)[...,None];im=im*(1-rk)+rk*np.array([104,96,90]);fo=np.clip(den['fir']+den['oak']+den['jungle']+den['swamp'],0,1)[...,None];im=im*(1-.5*fo)+.5*fo*np.array([34,58,30])
gy,gx=np.gradient(h,C);sh=np.clip((-gx*-.6+ -gy*.6*1+1)/np.sqrt(1+gx*gx+gy*gy)/1.25,.25,1.5)[...,None];im=im*sh
im=im*(1-.75*pth[...,None])+.75*pth[...,None]*np.array([196,164,110])
w=ss(.25,-.4,h)[...,None];dp=np.clip(-h/30,0,1)[...,None];im=im*(1-w)+w*((1-dp)*np.array([70,150,160])+dp*np.array([18,52,84]));la=np.maximum((lr<121)*(h<LV),(bl(rw,.8)>.35)&(h>.2))[...,None];im=np.where(la>0,np.array([50,110,140]),im);lvq=((vr2<75)&(h<LAVA))[...,None];im=np.where(lvq,np.array([255,110,20]),im)
im=np.clip(im,0,255).astype(np.uint8)[::-1];cv2.imwrite('mapraw.png',im[...,::-1]);v=im.copy()
for k,p in enumerate(PL):
    j,i=ix(p['e'],p['n']);j=n-1-j;cv2.circle(v,(i,j),4,(255,40,40),-1);cv2.putText(v,p['id'],(i+6,j+4),0,.42,(0,0,0),3);cv2.putText(v,p['id'],(i+6,j+4),0,.42,(255,255,255),1)
cv2.imwrite('/tmp/map.png',v[...,::-1])
print('land km2',(h>0).sum()*9/1e6,'peak',h.max(),'steep share',((sl>1)&(h>0)).sum()/(h>0).sum())
for p in PL:print(p['id'],round(float(h[ix(p['e'],p['n'])]),1),'slope',round(float(sl[ix(p['e'],p['n'])]),2),end='; ')

# ---- everything the game needs, packed tight
import zlib,base64
def pack(a):return base64.b64encode(zlib.compress(a.tobytes(),9)).decode()
q=np.round((h+50)/.015).astype(np.int32);z=np.zeros((n+1,n+1),np.int32);z[1:,1:]=q;res=(z[1:,1:]-z[1:,:-1]-z[:-1,1:]+z[:-1,:-1]).astype(np.int16);res=((res<<1)^(res>>15)).astype(np.uint16)
half=lambda a:cv2.resize(np.ascontiguousarray(a.astype(np.float32)),(512,512),interpolation=cv2.INTER_AREA)
O4=np.stack([half(O[k]) for k in['needles','leaves','sand','scree','snow','ash','jungle']]);O4=np.round(O4*15).astype(np.uint8)
D4=np.stack([half(den[k]) for k in['fir','oak','jungle','swamp']]);D4=np.round(D4*15).astype(np.uint8)
data=dict(h=pack(np.stack([(res&255).astype(np.uint8),(res>>8).astype(np.uint8)])),o=pack(O4),d=pack(D4),p=pack(np.round(pth*15).astype(np.uint8)))
cv2.imwrite('map.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,82]);data['map']='data:image/webp;base64,'+base64.b64encode(open('map.webp','rb').read()).decode()
data['info']=dict(rivers=rivers,places=PL,pools=pools,lake=[*LK,LV],lava=LAVA)
json.dump(data,open('data.json','w'),ensure_ascii=False,separators=(',',':'));print({k:len(v)//1024 for k,v in data.items() if isinstance(v,str)})
