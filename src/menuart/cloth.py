# paints the war banners of the page «Битва»: cloth, embroidery, seams, then what the war did to them (cuts, stitches, blood, fire)
# python3 cloth.py <folder with the emblems from shot.js> <out folder>; needs numpy, scipy, pillow
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
W,H=720,1160
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def noise(r,fx,fy,w=W,h=H):
    """smooth noise 0..1 with a grain of fx by fy pixels"""
    g=r.random((int(h/fy)+4,int(w/fx)+4)).astype(np.float32);z=nd.zoom(g,((h+fy*2)/g.shape[0]+.01,(w+fx*2)/g.shape[1]+.01),order=3)
    return np.clip(z[:h,:w],0,1)
def fbm(r,f,o=4,ay=1.,w=W,h=H):
    s=t=0
    for i in range(o):a=.5**i;s=s+a*noise(r,max(2,f/2**i),max(2,f*ay/2**i),w,h);t+=a
    return s/t
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,k:a+(b-a)*k[...,None]
col=lambda *c:np.array(c,np.float32)/255
def light(h,k=1.):
    gy,gx=np.gradient(h);n=1/np.sqrt((gx*k)**2+(gy*k)**2+1);return (-gx*k*-.55+-gy*k*-.62+.56)*n,n
def cut(r,x,y,a,l,w):
    """a sword cut: distance below zero is the gap"""
    c,s=np.cos(a),np.sin(a);u=(X-x)*c+(Y-y)*s;v=-(X-x)*s+(Y-y)*c;v=v+(noise(r,40,40)-.5)*9;t=np.clip(1-(u/l)**2,0,1);return np.abs(v)-w*np.sqrt(t)*(.75+.5*noise(r,14,14))+np.where(np.abs(u)>l,np.abs(u)-l+1,0),u,v
def rows(r,xs,y0,dy):return [(x,y0+dy*r.random()) for x in xs]
GOLD=col(201,158,84)
KIND={
 'duel':dict(seed=11,a=col(104,14,20),b=None,edge=col(30,12,14),em=col(226,196,132),blood=[(560,250,86),(130,700,70)],cuts=[(210,120+640,-.62,120,7),(560,560,1.0,96,6)],burn=[(700,1040,240),(60,1120,150)],stitch=1),
 'two':dict(seed=23,a=col(26,42,70),b=col(72,80,94),edge=col(16,20,30),em=col(222,214,192),blood=[(160,330,96),(520,880,64)],cuts=[(540,250,.75,110,6),(170,830,-1.05,110,7)],burn=[(20,1000,230),(520,1150,150)],stitch=1),
 'siege':dict(seed=37,a=col(38,33,34),b='chev',edge=col(12,10,11),em=col(224,142,58),blood=[(600,640,74)],cuts=[(150,240,.9,90,6),(420,860,-.35,150,8)],burn=[(360,1170,250),(720,300,120)],stitch=0),
 'realms':dict(seed=52,a=col(24,56,43),b=col(128,110,80),edge=col(14,24,19),em=col(232,204,142),blood=[(520,300,70),(250,860,90)],cuts=[(620,760,-1.15,130,7),(120,420,.5,80,5)],burn=[(690,1130,220),(0,620,120)],stitch=1)}
def banner(k,src):
    q=KIND[k];r=np.random.default_rng(q['seed']);top=78
    # ---- cloth
    big=fbm(r,240,3);mid=fbm(r,46,4);fine=fbm(r,7,2);C=np.broadcast_to(q['a'],(H,W,3)).copy();two=q['b']
    if isinstance(two,str):
        v=Y-810+np.abs(X-W/2)*.62;band=ss(-1.5,1.5,56-np.abs(v));C=mix(C,np.broadcast_to(col(118,50,16),C.shape),band)
    elif two is not None:
        s=X-W/2+(noise(r,30,30)-.5)*4;C=mix(C,np.broadcast_to(two,C.shape),ss(-1.5,1.5,s))
    C=C*(.62+.5*big+.38*(mid-.5))[...,None]
    # sun has eaten the colour in long streaks, dirt has gathered below
    fade=ss(.5,.85,fbm(r,60,3,6.));C=mix(C,C.mean(-1,keepdims=True)*1.15+.045,fade*.42);dirt=ss(.42,.75,fbm(r,130,4)+ss(500,H,Y)*.22);C=mix(C,C*.42+col(24,18,12)*.5,dirt*.7)
    ht=np.zeros((H,W),np.float32)
    # folds fall from the rod, wide and deep below
    f=noise(r,70,1400)*1.+noise(r,34,900)*.45;wob=noise(r,120,300);fold=np.sin((X*.028+wob*2.4+f*3.2))*(5+9*ss(top,H,Y))+np.sin(X*.071+wob*3+f*2)*(2+2.5*ss(300,H,Y));ht+=fold*1.1+mid*7+big*14
    weave=(np.sin(X*np.pi/1.5)*.5+np.sin(Y*np.pi/1.5)*.5)
    # ---- the shape
    e=np.minimum(X-34,W-34-X)+(fbm(r,60,4,1.6)-.5)*26+(noise(r,5,9)-.5)*5
    c=np.abs(X/W-.5)*2;foot=H-170+c*100+(noise(r,64,3000)-.5)*150+(noise(r,17,3000)-.5)*62+(noise(r,5,400)-.5)*20
    D=np.minimum(e,(foot-Y)*.7);
    # rips that run up from the edge
    for x in r.uniform(80,W-80,4):
        t=r.uniform(850,960);yy=Y-t;d=np.abs(X-x-(noise(r,60,60)-.5)*60)-np.clip(yy/300,0,1)*r.uniform(12,30);D=np.minimum(D,np.where(yy>0,d,np.hypot(np.maximum(d,0),yy)))
    # holes: moth, arrows, sparks
    hs=[(r.uniform(60,W-60),r.uniform(560,1000),r.uniform(5,17)) for _ in range(9)]+[(r.uniform(60,W-60),r.uniform(130,480),r.uniform(3,7)) for _ in range(4)]
    wn=fbm(r,22,3)
    for x,y,s in hs:D=np.minimum(D,(np.hypot((X-x),(Y-y)*r.uniform(.6,1.2))-s*(.45+wn*1.2))*.9)
    stitches=[]
    for i,(x,y,a,l,w) in enumerate(q['cuts']):
        d,u,v=cut(r,x,y,a,l,w);sew=q['stitch'] and i==0
        if sew:stitches.append((u,v,l));d=d+w*.75;ht-=6*np.exp(-(v/7)**2)*(np.abs(u)<l)
        else:ht+=9*np.exp(-np.maximum(d,0)/9)
        D=np.minimum(D,d)
    # fire eats round its places
    bn=(fbm(r,90,4)-.5)*190;B=np.full((H,W),1e3,np.float32)
    for x,y,s in q['burn']:B=np.minimum(B,np.hypot(X-x,(Y-y)*1.1)-s+bn+70)
    D=np.minimum(D,B*.8);
    # tabs over the rod
    tab=np.zeros((H,W),np.float32)
    for x in np.linspace(72,W-72,7):tab=np.maximum(tab,ss(24,22,np.abs(X-x))*(Y>30)*(Y<top+26))
    sheet=ss(-.8,1.4,D)*(Y>top+(noise(r,50,50)-.5)*5);A=np.maximum(sheet,tab)
    ht+=np.where((tab>0)&(Y<top),12*np.sqrt(np.clip(1-((Y-56)/28)**2,0,1)),0)+5*ss(8,0,np.abs(Y-top-24))
    # ---- border and seam of gold
    ins=np.minimum(np.minimum(X-34,W-34-X),np.where(Y>top,Y-top,0));bd=ss(27,24,ins);C=mix(C,np.broadcast_to(q['edge'],C.shape)*(.6+.8*mid)[...,None],bd*.88)
    ln=ss(3.4,2.2,np.abs(ins-27))*(Y>top+20);rope=.55+.45*np.sin((X+Y)*.62);worn=ss(.36,.52,fbm(r,26,3));C=mix(C,GOLD*(.5+.55*rope)[...,None],ln*worn);ht+=ln*worn*(4+rope*2)
    # ---- the emblem: satin stitch, raised over the cloth, worn through here and there
    m=np.zeros((H,W),np.float32);S=520;im=np.asarray(Image.open(f'{src}/{k}.png').convert('L').resize((S,S),Image.LANCZOS),np.float32)/255;ox,oy=(W-S)//2,122;m[oy:oy+S,ox:ox+S]=im
    m=nd.map_coordinates(m,[Y+(noise(r,40,40)-.5)*5,X+(noise(r,40,40)-.5)*5+fold*.25],order=1)
    dist=nd.distance_transform_edt(m>.5);puff=np.sqrt(np.clip(dist/9,0,1))*8;an=np.where(((X//46+Y//61)%2)>0,.7,-.55);th=np.sin((X*np.cos(an)+Y*np.sin(an))*2.05)
    lose=ss(.62,.72,fbm(r,34,4));mm=m*(1-lose*.85);E=np.broadcast_to(q['em'],C.shape)*(.6+.3*mid+.17*th+.12*fine)[...,None]
    dark=nd.gaussian_filter(m,7)*(1-m);C=C*(1-.55*dark*(1-lose*.5))[...,None];C=mix(C,E,mm);ht+=puff*(1-lose*.8)+th*mm*.55
    outl=ss(3.4,1.6,np.abs(nd.distance_transform_edt(m<=.5)-2.4))*(m<.5)*(1-lose);C=mix(C,q['em']*.38*(1+.5*np.sin((X-Y)*.8))[...,None],outl*.8)
    # ---- light
    ht=ht+weave*.42+fine*2.2;soft=nd.gaussian_filter(ht,1.1);l,nz=light(soft,.34);ao=np.clip(1+(soft-nd.gaussian_filter(soft,16))*.03,.5,1.25)
    C=C*(np.clip(l,0,1.4)*1.32+.13)[...,None]*ao[...,None];C*=(1+.09*weave)[...,None]
    C*=(.62+.38*ss(0,70,np.minimum(X-34,W-34-X)))[...,None]
    # ---- frayed threads along every cut
    fr=ss(9,1,D)*(1-ss(60,10,B));C=mix(C,C*1.5+.07,fr*(.25+.5*(noise(r,2.4,16)>.55)))
    # ---- threads of the mended cut
    for u,v,sl in stitches:
        s=np.abs(((u+9)%19)-9.5+(v*.22));t=ss(2.6,1.4,s)*(np.abs(v)<15+5*np.sin(np.floor((u+9)/19)*2.3))*(np.abs(u)<sl);C=mix(C,col(176,160,126)*(.55+.4*np.cos(v*.12))[...,None],t*.95);C*=(1-.45*ss(5,3,s)*(1-t)*(np.abs(v)<18)*(np.abs(u)<sl))[...,None]
    # ---- blood: a splash with fingers, drops thrown from it, runs that dried on the way down
    bl=np.zeros((H,W),np.float32);bz=fbm(r,34,4)
    for x,y,s in q['blood']:
        a=np.arctan2(Y-y,X-x);d=np.hypot(X-x,Y-y);spike=np.interp(a,np.linspace(-np.pi,np.pi,49),(lambda z:np.r_[z,z[:1]])(r.random(48)**2.2));bl=np.maximum(bl,ss(0,14,s*(.56+.55*spike*(.5+.8*bz)+.75*(bz-.5))-d))
        for _ in range(46):
            g=r.uniform(-np.pi,np.pi);z=s*(1+r.exponential(.75));dx,dy=np.cos(g)*z,np.sin(g)*z;sz=min(11,max(1.5,r.exponential(3.9)*(1.7-z/s*.35)));x0,x1,y0,y1=[int(max(0,p)) for p in(x+dx-26,x+dx+26,y+dy-26,y+dy+26)]
            if x1<=x0 or y1<=y0 or x0>=W or y0>=H:continue
            U=(X[y0:y1,x0:x1]-x-dx)*np.cos(g)+(Y[y0:y1,x0:x1]-y-dy)*np.sin(g);Vv=-(X[y0:y1,x0:x1]-x-dx)*np.sin(g)+(Y[y0:y1,x0:x1]-y-dy)*np.cos(g);bl[y0:y1,x0:x1]=np.maximum(bl[y0:y1,x0:x1],ss(0,2,sz-np.hypot(U*.5,Vv)))
        for _ in range(5):
            xx=x+r.uniform(-.55,.55)*s;ln_=r.uniform(.8,2.9)*s;w=r.uniform(2.2,5);t=(Y-y)/ln_;dd=np.abs(X-xx-(noise(r,30,60)-.5)*14)-w*(1-.45*np.clip(t,0,1))-3.2*np.exp(-((t-.97)*ln_/7)**2);bl=np.maximum(bl,ss(1.6,-1.2,dd)*(t>0)*(t<1))
    rim=np.clip(bl-nd.gaussian_filter(bl,5),0,1);bc=np.broadcast_to(col(58,3,6),C.shape)*(.42+.9*np.clip(l,0,1.3)*(.7+.5*bz))[...,None];C=mix(C,bc,bl*(.8+.14*bz));C*=(1-.5*rim)[...,None]
    sp=np.clip(l-.72,0,1)**2*3.2*bl*ss(.45,.7,bz);C+=sp[...,None]*col(190,60,52)
    # ---- fire: brown scorch, char, a thread of ember
    b2=B*.8+(fbm(r,30,4)-.5)*42;C=mix(C,col(58,33,17)*(.35+.9*np.clip(l,0,1.2))[...,None],ss(105,40,b2)*.8);ch=ss(48,14,b2);C=mix(C,col(15,12,12)*(.35+1.1*np.clip(l,0,1.2)*(.6+.8*fine))[...,None],ch*.96)
    em=ss(6.5,.5,np.minimum(D,B*.8))*ss(40,14,b2)*ss(.42,.62,fbm(r,30,3));C+=(em[...,None]*np.array([1.,.36,.07])*1.15).astype(np.float32);C+=(nd.gaussian_filter(em,9)[...,None]*np.array([.75,.2,.03])*1.2).astype(np.float32)
    # ---- threads that hang from the edge
    T=np.zeros((H,W),np.float32)
    for _ in range(34):
        x=int(r.uniform(50,W-50));ys=np.nonzero(sheet[:,x]>.6)[0]
        if not len(ys) or B[ys[-1],x]<55:continue
        y=ys[-1]-2;n=int(r.exponential(26)+8);p=r.uniform(0,6);
        for i in range(n):
            xx=x+np.sin(p+i*.09)*i*.12
            if y+i<H-1 and 1<xx<W-2:j=int(xx);z=xx-j;T[y+i,j]=max(T[y+i,j],(1-z)*(1-i/n*.5));T[y+i,j+1]=max(T[y+i,j+1],z*(1-i/n*.5))
    th_=T*(1-A);C=mix(C,np.broadcast_to(q['a']*.7+.06,C.shape),th_);A=np.maximum(A,T*.9)
    # ---- the rod with its rings, behind the tabs
    y0=54;hr=12;t=(Y-y0)/hr;rod=(np.abs(t)<1)&(X>14)&(X<W-14);sh=np.sqrt(np.clip(1-t*t,0,1));iron=col(92,95,104)*(.18+.85*np.clip(sh*.55-t*.6,0,1)+.3*np.exp(-((t+.45)/.16)**2))[...,None]*(.6+.7*fbm(r,30,4))[...,None];rust=ss(.52,.7,fbm(r,44,4));iron=mix(iron,iron*col(255,150,90)*1.05,rust*.7)
    for sx in(1,-1):
        cx=22 if sx>0 else W-22;d=np.hypot(X-cx,Y-y0);bal=d<21;n=np.sqrt(np.clip(1-(d/21)**2,0,1));sh2=np.clip(n*.55-(Y-y0)/21*.5-(X-cx)/21*.35,0,1);iron=np.where(bal[...,None],col(150,118,62)*(.16+1.05*sh2+.7*np.clip(sh2-.72,0,1))[...,None]*(.65+.6*mid)[...,None],iron);rod=rod|bal
    under=rod&(tab<.5);out=np.where(under[...,None],iron,C);al=np.where(rod,1.,A).astype(np.float32)
    # the rod throws a shade on the cloth
    out=out*(1-.5*ss(top+34,top,Y)*(~rod)*(Y>top))[...,None]
    return Image.fromarray((np.dstack([np.clip(out,0,1),np.clip(al,0,1)])*255+.5).astype(np.uint8),'RGBA')
if __name__=='__main__':
    src,out=sys.argv[1:3]
    for i,k in enumerate(sys.argv[3:] or KIND):banner(k,src).save(f'{out}/flag-{k}.webp',quality=84,method=6,alpha_quality=90);print(k)
