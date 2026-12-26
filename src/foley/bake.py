# makes the sounds of events: python3 src/foley/bake.py  -> snd/*.mp3 and src/foley/map.json
# Nothing is downloaded: every sound is built here from noise, tones and pieces of the recordings in src/au/out.
# Several takes of each, so that nothing repeats the same way. Needs numpy, scipy, ffmpeg.
import numpy as np,json,os,subprocess,zlib,sys
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly,lfilter
R=44100;HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);OUT=os.path.join(os.path.dirname(SRC),'snd')
rng=np.random.default_rng(1);U=lambda a,b:float(rng.uniform(a,b))
N=lambda s:max(1,int(round(s*R)));T=lambda n:np.arange(n)/R;Z=lambda s:np.zeros(N(s))
def rec(k,_c={}):
    if k not in _c:
        b=subprocess.check_output(['ffmpeg','-v','error','-i',f'{SRC}/au/out/{k}.mp3','-ac','1','-ar',str(R),'-f','f32le','-']);_c[k]=np.frombuffer(b,'<f4').astype(float)
    return _c[k]
noise=lambda s:rng.standard_normal(N(s))
def pink(s):x=rng.standard_normal(N(s)+4000);return lfilter([.05,-.096,.05,-.0044],[1,-2.495,2.017,-.522],x)[4000:]*4
def flt(x,f,kind,o=2):return sosfilt(butter(o,np.clip(np.array(f)/(R/2),1e-4,.98),kind,output='sos'),x)
lp=lambda x,f,o=2:flt(x,f,'low',o);hp=lambda x,f,o=2:flt(x,f,'high',o);bp=lambda x,a,b,o=2:flt(x,[a,b],'band',o)
def ad(n,a,d):t=T(n);return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)          # quick rise, natural fall
def fade(x,a=.004,b=.02):x=x.copy();i,j=min(N(a),len(x)//2),min(N(b),len(x)//2);x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**2;return x
def curve(n,*p):t=np.linspace(0,1,n);return np.interp(t,[q[0] for q in p],[q[1] for q in p])
def mix(*l):
    n=max(N(a)+len(x) for a,x in l);y=np.zeros(n)
    for a,x in l:y[N(a) if a else 0:][:len(x)]+=x
    return y
def rate(x,r):  # like a tape: slower is lower. r may bend
    n=len(x)
    if np.isscalar(r):return np.interp(np.arange(0,n-1,r),np.arange(n),lp(x,min(20000,20000/r),4) if r>1 else x)
    p=np.cumsum(r);p=p[p<n-1];return np.interp(p,np.arange(n),x)
cut=lambda x,a,b:fade(x[N(a):N(b)],.01,.05)
def sweep(x,f,q=1.2):  # band that moves: state variable filter
    lo=bd=0.;y=np.empty(len(x));k=2*np.sin(np.pi*np.minimum(f,9000)/R);d=1/q
    for i in range(len(x)):
        lo+=k[i]*bd;h=x[i]-lo-d*bd;bd+=k[i]*h;y[i]=bd
    return y
def modal(s,F,D,A,j=.012):
    t=T(N(s));y=np.zeros(len(t))
    for f,d,a in zip(F,D,A):y+=a*np.sin(2*np.pi*f*U(1-j,1+j)*t+U(0,6.28))*np.exp(-t/(d*U(.8,1.2)))
    y[:40]*=np.linspace(0,1,40);return y
def glot(f,rough=.02,fry=0):  # throat: a saw with a trembling pitch
    n=len(f);j=lp(rng.standard_normal(n),30)*rough*12;ph=np.cumsum(f*(1+j)/R);s=2*(ph%1)-1
    if fry:s*=1-fry*(.5+.5*np.sin(np.pi*ph))*(rng.random(n//200+2).repeat(200)[:n])
    return lfilter([1],[1,-.86],s)*.3
def vowel(x,F,B=None,G=None):  # mouth
    y=np.zeros(len(x))
    for i,f in enumerate(F):
        b=(B or [90,110,170,250])[i];r=np.exp(-np.pi*b/R);y+=((G or [1,.6,.3,.18])[i])*lfilter([1-r],[1,-2*r*np.cos(2*np.pi*f/R),r*r],x)*3
    return y
def tremble(x,f,k):n=len(x);return x*(1-k*(.5+.5*np.sin(2*np.pi*np.cumsum(f*(1+.6*lp(rng.standard_normal(n),8)*8))/R)))
soft=lambda x,g=2:np.tanh(x/(abs(x).max()+1e-9)*g)
def thump(s,f0,f1,d,a=1):t=T(N(s));f=f1+(f0-f1)*np.exp(-t/.03);return a*np.sin(2*np.pi*np.cumsum(f)/R)*ad(len(t),.002,d)
def grains(s,n,mk,dens=None):  # many small events
    y=Z(s+.4)
    for _ in range(n):
        p=rng.random() if dens is None else dens();g=mk();i=N(p*s);g=g[:len(y)-i];y[i:i+len(g)]+=g
    return y
def echo(x,d=.09,k=.45,n=5,f=2500):
    y=np.concatenate([x,Z(d*n)]);w=x
    for i in range(1,n):w=lp(w,f)*k;o=N(d*i*U(.92,1.08));y[o:o+len(w)]+=w[:len(y)-o]
    return y
bub=lambda lo=180,hi=520,d=.05:(lambda t,f:np.sin(2*np.pi*np.cumsum(f*(1+t*U(6,16)))/R)*ad(len(t),.004,d)*U(.3,1))(T(N(d*4)),U(lo,hi))
ping=lambda lo,hi,d:modal(d*5,[U(lo,hi) for _ in range(4)],[d,d*.8,d*.6,d*.5],[1,.7,.5,.4])
click=lambda f=2500,d=.006:bp(noise(d*6),f*.6,min(f*1.6,18000))*ad(N(d*6),.0005,d)
crackle=lambda s,n:grains(s,n,lambda:click(U(1500,7000),U(.001,.006))*rng.pareto(1.8)*.25)
roar=lambda a,b,r:rate(cut(rec('roar'),a,b),r)
hound=lambda r,a=.2,b=.75:rate(cut(rec('hound'),a,b),r)
wraith=lambda r,a=0,b=1.7:rate(cut(rec('wraith'),a,b),r)
def grunt(voices,lo,hi,dur,i):  # a cry in the man's own voice: one loud steady vowel of his recordings, sung again period by period on a falling note
    x=rec(voices[i%len(voices)]);w=N(.05);y=lp(x,1400);best=(0,0,0)
    for q in range(N(.05),len(x)-3*w,N(.01)):
        f=y[q:q+2*w];e=(f*f).mean();L=np.convolve(f*f,np.ones(w),'valid');c=(np.correlate(f,f[:w],'valid')/np.sqrt(L*L[0]+1e-9))[N(1/420):N(1/85)];k=int(c.argmax());v=e**.5*max(0,c[k])**10
        if v>best[0]:best=(v,q,k+N(1/420))
    _,q,P=best;n=N(dur);out=np.zeros(n+2*P);t=0.;env=curve(n,(0,0),(.07,1),(.4,.8),(1,0))
    while t<n-1:
        k=t/n;c=q+int(k*w*.5)//P*P;c=max(P,min(len(x)-P-1,c+int(np.argmax(y[c:c+P]))));g=x[c-P:c+P]*np.hanning(2*P);out[int(t):int(t)+2*P]+=g*env[int(t)];t+=P/np.interp(k,[0,.2,1],[(lo+hi)/2,hi,lo])*U(.985,1.015)
    a=abs(out).max();return mix((0,out),(0,bp(noise(dur+.14),700,3200)*ad(N(dur+.14),.04,.1)*.05*a),(dur*.7,bp(noise(.22),500,2400)*curve(N(.22),(0,0),(.3,1),(1,0))*.035*a))
def helm(x):y=lp(x,2600);d=N(.0031);y[d:]+=.45*y[:-d];d=N(.0067);y[d:]+=.3*y[:-d];return y
B={}  # name: (group, takes, loudness of the loudest 60 ms in dB, maker)
def S(name,g,n,db,mk):B[name]=(g,n,db,mk)
# ---- feet
S('st_grass','core',6,-20,lambda i:mix((0,bp(noise(.16),500,4200)*ad(N(.16),.012,.03)),(U(.03,.05),bp(noise(.14),1800,7000)*ad(N(.14),.02,.03)*.5),(0,thump(.1,90,55,.025,.5))))
S('st_stone','core',6,-19,lambda i:mix((0,click(U(1500,2600),.006)*1.2),(0,thump(.1,150,75,.022,.9)),(U(.04,.07),bp(noise(.09),900,3800)*ad(N(.09),.006,.018)*.5),(0,modal(.09,[U(420,560),U(900,1300)],[.014,.01],[.4,.25]))))
S('st_sand','core',6,-20,lambda i:mix((0,bp(noise(.24),900,5200)*curve(N(.24),(0,0),(.15,1),(.4,.45),(.55,.7),(1,0))*(.5+.5*rng.random(N(.24)//60+1).repeat(60)[:N(.24)])),(0,thump(.1,80,50,.03,.4))))
S('st_snow','core',6,-20,lambda i:mix((0,grains(.17,46,lambda:click(U(700,2600),.004)*U(.3,1))),(.01,bp(noise(.2),300,1500)*ad(N(.2),.05,.05)*.6)))
S('st_water','core',5,-18,lambda i:mix((0,bp(noise(.3),500,5200)*ad(N(.3),.015,.06)),(.03,grains(.22,9,lambda:bub(260,700,.03)*.6)),(0,thump(.12,110,60,.035,.5))))
S('st_mud','core',5,-19,lambda i:mix((0,sweep(noise(.22),curve(N(.22),(0,250),(.5,900),(1,1700)),2.5)*curve(N(.22),(0,0),(.2,1),(.7,.5),(1,0))),(.05,grains(.12,5,lambda:bub(140,300,.03))),(0,thump(.12,85,45,.035,.8))))
S('st_wood','core',5,-19,lambda i:mix((0,modal(.2,[U(150,190),U(310,390),U(620,800)],[.045,.03,.018],[1,.6,.3])),(0,click(1700,.006)*.7),(.05,bp(noise(.08),600,2400)*ad(N(.08),.01,.02)*.25)))
S('st_ash','core',5,-20,lambda i:mix((0,grains(.15,24,lambda:click(U(1800,5200),.003)*U(.2,1))),(0,thump(.12,110,60,.03,.9)),(.02,bp(noise(.16),700,2600)*ad(N(.16),.02,.04)*.5)))
S('jing','core',6,-25,lambda i:mix((0,hp(cut(rec('chain'),.25+i*.38,.5+i*.38),1500)*2),(U(0,.03),ping(2600,5200,.03)*.12)))
# ---- steel and flesh
S('swing','core',6,-15,lambda i:(lambda d:sweep(noise(d),curve(N(d),(0,U(300,420)),(.55,U(1500,2300)),(1,500)),1.5)*curve(N(d),(0,0),(.55,1),(1,0))**1.6)(U(.2,.32)))
S('swinglow','core',4,-14,lambda i:(lambda d:sweep(noise(d),curve(N(d),(0,110),(.6,U(420,620)),(1,150)),1.4)*curve(N(d),(0,0),(.6,1),(1,0))**1.7)(U(.42,.6)))
S('cut','core',6,-13,lambda i:mix((0,hp(rate(cut(rec('sword'),0,.14),U(.9,1.25)),900)*.5),(0,thump(.16,190,60,.04,.7)),(.012,sweep(noise(.2),curve(N(.2),(0,2600),(1,U(350,600))),1.6)*ad(N(.2),.004,.05)*.9),(.05,grains(.12,6,lambda:bub(200,500,.02)*.35))))
S('shield','core',5,-13,lambda i:mix((0,modal(.3,[U(170,210),U(350,430),U(700,860)],[.06,.04,.02],[1,.7,.4])),(0,rate(rec('clang')[:N(.4)],U(.7,1.05))*.8),(0,click(3000,.005))))
S('clangs','core',6,-14,lambda i:mix((0,rate(rec('clang'),U(.82,1.3))),(0,modal(.7,np.array([1,2.32,3.61,5.17,6.9])*U(700,1150),[.2,.16,.11,.07,.05],[.16,.2,.14,.09,.06]))))
S('hits','core',7,-13,lambda i:mix((0,thump(.2,U(150,200),50,.05,1.1)),(0,bp(noise(.1),500,U(1800,3000))*ad(N(.1),.002,.018)*1.1),(U(.01,.03),bp(noise(.14),180,800)*ad(N(.14),.004,.04)*.9)))
S('hitlow','core',5,-11,lambda i:mix((0,thump(.45,U(100,130),30,.12,1.5)),(0,bp(noise(.14),250,1700)*ad(N(.14),.003,.03)),(.01,lp(noise(.5),240)*ad(N(.5),.01,.12)*2.4),(.05,grains(.2,8,lambda:click(U(900,2600),.006)*.4))))
S('punch','core',5,-13,lambda i:mix((0,thump(.18,U(170,220),55,.04,1)),(0,bp(noise(.05),900,4200)*ad(N(.05),.001,.01)*1.4),(.01,bp(noise(.12),250,900)*ad(N(.12),.004,.03))))
S('heavy','core',4,-11,lambda i:mix((0,thump(.4,140,34,.1,1.5)),(0,bp(noise(.08),700,3400)*ad(N(.08),.001,.014)*1.3),(.02,grains(.12,9,lambda:click(U(1200,3000),.008)*.9)),(.01,lp(noise(.35),300)*ad(N(.35),.008,.08)*2)))
S('bone','core',5,-14,lambda i:grains(.12,7,lambda:mix((0,click(U(1300,3200),.007)),(0,modal(.05,[U(480,900),U(1200,1900)],[.009,.006],[.7,.5])))*U(.5,1.2)))
S('tear','core',3,-13,lambda i:mix((0,(bp(noise(.45),400,5000)*curve(N(.45),(0,0),(.7,1),(1,.2))*(rng.random(N(.45)//220+1)**2).repeat(220)[:N(.45)])),(.22,grains(.12,6,lambda:click(2200,.008))),(.3,thump(.25,120,40,.06,.9)),(.32,grains(.2,8,lambda:bub(180,420,.025)*.5))))
S('fallarm','core',4,-13,lambda i:mix((0,thump(.35,120,42,.08,1.3)),(0,rate(rec('clang')[:N(.5)],U(.5,.65))*.8),(U(.09,.13),rate(rec('clang')[:N(.4)],U(.75,.95))*.55),(U(.2,.26),thump(.2,110,50,.05,.6)),(U(.2,.27),rate(rec('clang')[:N(.3)],U(1,1.3))*.3),(.1,hp(cut(rec('chain'),.3+i*.5,.8+i*.5),1200)*.7)))
S('fallbody','core',4,-15,lambda i:mix((0,thump(.3,115,45,.07,1.2)),(0,bp(noise(.2),250,1500)*ad(N(.2),.006,.05)),(U(.1,.17),thump(.25,95,42,.06,.7)),(.12,bp(noise(.3),700,3200)*ad(N(.3),.03,.07)*.4)))
stone=lambda a=1:mix((0,click(U(700,3200),U(.004,.012))),(0,modal(.09,[U(260,700),U(900,1900)],[.02,.012],[.7,.4])))*rng.pareto(2.2)*.4*a
S('fallbig','core',3,-9,lambda i:mix((0,thump(1.1,75,24,.35,2)),(0,lp(noise(1.3),190)*ad(N(1.3),.02,.35)*4),(.05,grains(1.1,70,stone,lambda:rng.random()**2)),(0,cut(rec('cannon'),0,1.2)*.5)))
S('rockfall','core',4,-12,lambda i:mix((0,grains(1.5,150,stone,lambda:rng.beta(1.3,2.6))),(0,lp(noise(1.7),260)*curve(N(1.7),(0,0),(.15,1),(.5,.45),(1,0))*2.2),(U(.1,.3),thump(.5,90,34,.13,1.4)),(U(.5,.8),thump(.4,80,36,.1,.9))))
# ---- people and the dead
S('kingpain','core',5,-17,lambda i:helm(grunt(['king8','c5','e8','m5','king11'],.62,.86,.34,i)))
S('boypain','core',5,-16,lambda i:grunt(['a2','f3','a5','f8','a1'],.78,1.12,.3,i))
dead=lambda i,s:vowel(soft(mix((0,roar(.4+.23*i,.4+.23*i+s*1.05,U(.85,1.15))),(0,glot(curve(N(s),(0,U(80,105)),(.4,U(95,130)),(1,U(58,74))),.05,.8)*.9)),2),[U(420,620),U(900,1250),2300,3300],[140,180,300,400])*curve(N(s),(0,0),(.18,1),(.6,.75),(1,0))[:None]
def deadg(i,s):
    n=N(s);a=roar(.4+.2*i,min(4.2,.4+.2*i+s*1.3),U(.85,1.15));a=np.pad(a,(0,max(0,n-len(a))))[:n];g=glot(curve(n,(0,U(78,105)),(.4,U(95,130)),(1,U(55,72))),.05,.8);x=soft(a/(abs(a).max()+1e-9)*.8+g/(abs(g).max()+1e-9)*.9,2)
    return vowel(x,[U(420,620),U(900,1250),2300,3300],[140,180,300,400])*curve(n,(0,0),(.18,1),(.6,.75),(1,0))
S('groan','core',8,-19,lambda i:deadg(i,U(.8,1.5)))
S('deaddie','core',7,-17,lambda i:(lambda x:rate(x,curve(len(x),(0,1.15),(1,.7))))(deadg(i+2,U(.55,.8))))
S('snarl','core',5,-15,lambda i:mix((0,hound(U(.78,1))),(0,deadg(i,.5)*.6)))
S('drag','core',5,-22,lambda i:bp(noise(.6),350,2600)*curve(N(.6),(0,0),(.3,1),(.5,.5),(.7,.8),(1,0))*(.35+.65*rng.random(N(.6)//150+1).repeat(150)[:N(.6)]))
# ---- hands of the menu
S('u_tick','core',4,-27,lambda i:mix((0,modal(.06,[U(900,1100),U(2100,2500)],[.01,.006],[1,.4])),(0,click(3200,.003)*.7)))
S('u_ok','core',3,-22,lambda i:mix((0,modal(.16,[U(300,340),U(760,840),2400],[.03,.02,.03],[1,.5,.18])),(0,click(2600,.004)),(.045,modal(.12,[U(500,560),1500],[.02,.015],[.5,.3]))))
S('u_back','core',3,-23,lambda i:mix((0,modal(.16,[U(190,220),U(430,480)],[.035,.02],[1,.5])),(0,bp(noise(.09),500,2200)*ad(N(.09),.01,.02)*.5)))
S('u_no','core',3,-19,lambda i:mix((0,modal(.2,[U(120,135),U(245,280),U(520,560)],[.045,.03,.015],[1,.6,.25])),(.085,modal(.2,[U(108,120),U(225,250)],[.045,.03],[.8,.5]))))
S('u_page','core',4,-24,lambda i:bp(noise(.26),1200,8000)*curve(N(.26),(0,0),(.3,.7),(.6,1),(1,0))*(.4+.6*rng.random(N(.26)//90+1).repeat(90)[:N(.26)]))
drum=lambda a=1:mix((0,thump(.9,85,48,.22,1.6*a)),(0,bp(noise(.08),200,1600)*ad(N(.08),.002,.02)*.5*a))
hrn=lambda r,s,a=1:fade(rate(cut(rec('horn'),0,min(5.4,s*r)),r),.03,.4)*a
S('up','core',1,-15,lambda i:mix((0,drum()),(.02,hrn(1.5,1.6,.5)),(.28,hrn(2,1.6,.4)),(.3,modal(2,[880,1320,1760,2640],[.6,.5,.4,.2],[.12,.1,.06,.03]))))
S('decree','core',1,-15,lambda i:mix((0,drum()),(.32,drum(.8)),(.6,drum(1.1)),(.6,hrn(.75,2,.8))))
S('win','core',1,-13,lambda i:mix((0,drum()),(0,hrn(1,1,.8)),(.6,hrn(1.335,1,.8)),(1.1,drum()),(1.1,hrn(1.5,2.2,.8)),(1.1,hrn(1,2.2,.5)),(1.1,modal(2.4,[660,990,1320],[.8,.6,.4],[.1,.08,.05]))))
S('lose','core',1,-14,lambda i:mix((0,drum(.9)),(.05,hrn(.6,1.5,.9)),(1.0,drum(.7)),(1.0,lp(hrn(.5,2.4),900)*1.2),(1.0,modal(2.6,[98,117,196,268],[1.2,.9,.7,.4],[.6,.3,.25,.12]))))
S('horn2','core',2,-13,lambda i:(lambda x:mix((0,x),(0,lp(x,300)*.6)))(soft(hrn([.62,.55][i],3.2),3.2)))
# ---- beasts
S('troll','wild',4,-12,lambda i:(lambda a:mix((0,a),(0,lp(roar(.1,1.8,.4),400)*1.1),(0,tremble(lp(noise(len(a)/R),160)*2.5,24,.8)*curve(len(a),(0,0),(.1,1),(.7,.6),(1,0)))))(fade(lp(roar([0,.5,.2,.9][i],[1.6,1.7,1.1,2.4][i],[.6,.54,.66,.5][i]),2600),.02,.4)))
S('giant','wild',4,-13,lambda i:(lambda a:mix((0,vowel(soft(a,1.6),[[520,980],[430,800],[600,1150],[480,900]][i%4]+[2300,3200],[160,200,300,400])),(0,a*.4)))(fade(roar(.2+.5*i,1.5+.5*i,U(.66,.8)),.02,.35)))
S('hsniff','wild',4,-22,lambda i:mix(*[(q*.13+U(0,.03),bp(noise(.09),1400,4600)*curve(N(.09),(0,0),(.7,1),(1,0))*U(.6,1)) for q in range(3+i%2)]))
S('hgrowl','wild',4,-18,lambda i:tremble(fade(np.concatenate([lp(hound(U(.42,.5)),1900)]*1),.08,.3),31,.7))
S('hwhine','wild',4,-22,lambda i:(lambda n:lp(vowel(glot(curve(n,(0,U(520,600)),(.25,U(820,960)),(1,U(480,560)))*(1+.02*np.sin(T(n)*44)),.012),[900,1700,2900,3800],[200,260,300,400]),2400,3)*curve(n,(0,0),(.2,1),(.7,.6),(1,0)))(N(U(.4,.65))))
S('howl','wild',2,-15,lambda i:(lambda n:mix((0,lp(vowel(glot(curve(n,(0,210),(.25,U(400,450)),(.65,U(380,420)),(1,240)),.02,.2),[520,980,2400,3300],[90,140,300,400]),1700,3)*curve(n,(0,0),(.12,1),(.75,.8),(1,0))),(0,fade(hound(.5),.05,.2)*.35)))(N(2.1)))
S('bark','wild',4,-13,lambda i:mix((0,hound(U(.82,1.12),.21,.6)),(0,thump(.12,150,80,.03,.3))))
S('bog','lords',5,-15,lambda i:(lambda s:mix((0,lp(wraith(U(.55,.8)),1500)[:N(s)]),(0,grains(s*.9,34,lambda:bub(110,360,U(.03,.08))*.55)),(0,sweep(noise(s),curve(N(s),(0,200),(.4,700),(1,240)),2)*curve(N(s),(0,0),(.3,1),(1,0))*.5)))(U(1.3,1.8)))
def caw(f,s,big=0):
    n=N(s);g=glot(curve(n,(0,f*.86),(.15,f),(1,f*.74)),.05,.5);g=tremble(g,75,.6)+bp(noise(s),900,4200)*.1;return soft(vowel(g,[1150-big*350,1850-big*500,3100-big*700,4300],[220,260,400,500],[1,.9,.5,.3]),1.8)*curve(n,(0,0),(.08,1),(.6,.8),(1,0))
S('caw','lords',6,-16,lambda i:mix(*[(q*U(.36,.44),caw(U(330,430),U(.24,.34))*U(.7,1)) for q in range(1+i%3)]))
flap=lambda f=1:sweep(noise(.2/f),curve(N(.2/f),(0,180*f),(.4,520*f),(1,150*f)),1.1)*curve(N(.2/f),(0,0),(.35,1),(1,0))
S('bigcaw','lords',3,-12,lambda i:mix((0,caw(U(170,200),1.25,1)),(0,fade(wraith(1.35),.02,.2)[:N(1.2)]*.5),(0,fade(roar(.3,2,1.45),.02,.2)*.45)))
S('flock','lords',3,-15,lambda i:mix((0,grains(1.7,34,lambda:flap(U(1.3,2.2))*U(.3,1))),(0,grains(1.4,7,lambda:caw(U(340,520),U(.14,.26))*U(.3,.8)))))
def creak(s,a,b):  # wood that gives way: small slips, faster and faster
    y=Z(s+.2);t=0
    while t<s:
        f=np.interp(t/s,[0,1],[a,b])*U(.8,1.25);g=modal(.09,[185,420,770,1310,2150],[.03,.022,.014,.009,.005],[1,.9,.6,.4,.25],.05)*U(.4,1)*np.interp(t/s,[0,.2,.8,1],[.2,1,1,.3]);i=N(t);y[i:i+len(g)]+=g[:len(y)-i];t+=1/f
    return y
S('creak','lords',5,-16,lambda i:mix((0,creak(U(.8,1.4),U(16,26),U(55,95))),(U(.5,.8),grains(.2,7,lambda:click(U(900,2600),.012)*.9)),(0,lp(roar(1,2.4,.5),500)*.5)))
S('sandy','lords',5,-15,lambda i:(lambda s:mix((0,vowel(noise(s)*.5,[U(500,800),1500,2900,4600],[300,400,700,900],[1,.8,.6,.6])*curve(N(s),(0,0),(.35,1),(.7,.6),(1,0))),(0,lp(roar(.3+.3*i,2+.3*i,.62),900)[:N(s)]*.8),(0,hp(noise(s),3500)*.12*curve(N(s),(0,.2),(.5,1),(1,0))*(rng.random(N(s)//200+1)).repeat(200)[:N(s)])))(U(1.3,1.9)))
S('hiss','deep',4,-17,lambda i:(lambda s:hp(noise(s),2600)*curve(N(s),(0,0),(.1,1),(.5,.55),(1,0))*(.7+.3*np.sin(T(N(s))*U(120,170)))+bp(noise(s),700,1800)*.25*curve(N(s),(0,0),(.2,1),(1,0)))(U(.8,1.4)))
S('serpent','deep',4,-12,lambda i:(lambda a:mix((0,a),(0,hp(noise(len(a)/R),2200)*.14*curve(len(a),(0,0),(.1,1),(.8,.5),(1,0))),(0,lp(wraith(.42),700)*.7),(.1,crackle(1.2,60)*.4)))(fade(tremble(roar(.2+.3*i,2+.3*i,U(.68,.82)),38,.5),.03,.4)))
def whisper(s):
    n=N(s);y=np.zeros(n);t=0
    while t<s-.12:
        d=U(.07,.17);V=[[700,1200],[400,2000],[350,800],[550,1700],[450,1000]][rng.integers(5)];w=vowel(noise(d)*.4,V+[2700,4200],[130,160,300,500],[1,.9,.7,.6])*curve(N(d),(0,0),(.3,1),(1,0));i=N(t);w=w[:n-i];y[i:i+len(w)]+=w*U(.5,1);t+=d*U(.8,1.5)
    return y
S('whisper','deep',5,-20,lambda i:mix((0,whisper(1.6)),(U(.05,.2),rate(whisper(1.3),.8)*.8),(U(0,.2),rate(whisper(1.8),1.25)*.5),(0,fade(lp(wraith(.5),500)[:N(1.8)],.02,.5)*.3)))
S('drown','deep',5,-15,lambda i:(lambda w:mix((0,w[::-1]*curve(len(w),(0,0),(.4,1),(1,0))),(0,grains(1.4,20,lambda:bub(220,600,.04)*.35)),(0,lp(vowel(glot(curve(N(1.4),(0,330+i*20),(.4,400+i*24),(1,250)),.015),[600,1050,2600,3500],[120,150,300,400]),1500,3)*curve(N(1.4),(0,0),(.4,1),(1,0))*.5)))(lp(wraith(U(.85,1.1)),2400)))
S('ember','deep',4,-14,lambda i:mix((0,fade(lp(roar(.3+.4*i,2.1+.4*i,.72),2200),.03,.4)),(0,crackle(1.6,130)*.7),(0,sweep(noise(1.8),curve(N(1.8),(0,160),(.4,700),(1,200)),1)*curve(N(1.8),(0,0),(.35,1),(1,0))*.6)))
S('drake','deep',3,-10,lambda i:mix((0,fade(roar([0,.3,.8][i],[3.4,2.8,3][i],[.8,.92,.7][i]),.02,.5)),(0,rate(cut(rec('dragon'),1.6,2.4),.5)*.6),(0,hound(.42)*.7),(0,lp(noise(2.6),140)*2.5*curve(N(2.6),(0,0),(.1,1),(1,0)))))
S('inhale','deep',2,-15,lambda i:mix((0,sweep(noise(1.1),curve(N(1.1),(0,260),(1,1700)),1.8)*curve(N(1.1),(0,0),(.9,1),(1,0))),(0,tremble(lp(noise(1.1),260)*2,27,.9)*curve(N(1.1),(0,0),(.8,1),(1,0)))))
S('flame','deep',3,-11,lambda i:mix((0,lp(noise(1.9),900)*1.5*curve(N(1.9),(0,0),(.05,1),(.6,.8),(1,0))),(0,sweep(noise(1.9),curve(N(1.9),(0,500),(.2,1600),(1,400)),.9)*curve(N(1.9),(0,0),(.08,1),(.7,.6),(1,0))),(0,crackle(1.7,150))))
S('wing','deep',4,-13,lambda i:flap(U(.32,.42)))
S('chirp','deep',5,-20,lambda i:mix(*[(q*U(.13,.2),(lambda n,f:(np.sin(2*np.pi*np.cumsum(curve(n,(0,f),(.3,f*U(1.3,1.6)),(1,f*.8)))/R)+.35*np.sin(4*np.pi*np.cumsum(curve(n,(0,f),(.3,f*1.4),(1,f*.8)))/R))*tremble(curve(n,(0,0),(.15,1),(1,0)),46,.5))(N(U(.1,.17)),U(850,1300))) for q in range(1+i%3)]))
S('purr','deep',2,-24,lambda i:tremble(lp(noise(1.5),420)*2+bp(noise(1.5),500,1300)*.3,25+i*3,.95)*curve(N(1.5),(0,0),(.2,1),(.8,.8),(1,0)))
S('shell','deep',4,-18,lambda i:grains(.35,9+i*3,lambda:mix((0,click(U(2200,5200),.004)),(0,modal(.05,[U(1300,2100)],[.007],[.6])))*U(.3,1)))
# ---- places and work
S('drop','place',7,-24,lambda i:echo((lambda n,f:np.sin(2*np.pi*np.cumsum(curve(n,(0,f),(.25,f*.92),(1,f*1.7)))/R)*ad(n,.002,.02))(N(.09),U(700,1500)),U(.07,.13),.5,6))
S('splash','place',4,-14,lambda i:mix((0,bp(noise(.7),350,5500)*ad(N(.7),.01,.13)),(0,thump(.3,120,45,.08,1)),(.08,grains(.5,20,lambda:bub(200,650,.04)*.5))))
S('wade','place',5,-19,lambda i:mix((0,bp(noise(.55),400,3400)*curve(N(.55),(0,0),(.35,1),(1,0))*.8),(.1,grains(.4,12,lambda:bub(240,700,.035)*.5))))
S('lava','place',3,-13,lambda i:mix((0,grains(.6,9,lambda:bub(60,130,.12))),(0,lp(noise(.9),700)*ad(N(.9),.03,.2)*1.5),(.1,hp(noise(1.1),3000)*ad(N(1.1),.1,.25)*.4)))
S('heart','place',2,-17,lambda i:mix((0,thump(.25,72,42,.06,1)),(.2,thump(.25,62,38,.07,.75))))
S('crawl','place',7,-21,lambda i:mix((0,bp(noise(.55),260,2200)*curve(N(.55),(0,0),(.25,.8),(.5,.35),(.75,1),(1,0))*(.4+.6*rng.random(N(.55)//110+1).repeat(110)[:N(.55)])),(U(0,.06),thump(.12,130,70,.03,.35)),(U(.25,.4),click(1600,.008)*.4)))
S('breath','place',4,-25,lambda i:mix((0,vowel(noise(.75)*.4,[700,1500,2600,3600],[300,300,400,500],[.7,1,.6,.4])*curve(N(.75),(0,0),(.6,1),(1,0))),(.85,vowel(noise(.95)*.4,[480,1050,2300,3300],[250,300,400,500])*curve(N(.95),(0,0),(.2,1),(1,0)))))
S('anvil','place',5,-13,lambda i:(lambda f:mix((0,modal(1.8,np.array([1,2.76,4.07,5.4,8.93])*f,[.5,.36,.24,.17,.09],[.5,.4,.22,.24,.1],.004)),(0,click(4200,.004)*1.1),(0,thump(.12,230,95,.03,.7))))(U(1060,1240)))
S('bell','place',2,-12,lambda i:mix((0,modal(5.5,np.array([.5,1,1.19,1.5,2,2.74,3.76,5.4])*[247,233][i],[2.4,2,1.5,1.2,1,.6,.4,.2],[.5,.6,.36,.24,.34,.18,.1,.07],.002)),(0,click(1800,.012)*.5)))
S('chop','place',5,-13,lambda i:mix((0,modal(.3,[U(150,200),U(330,430),U(700,950)],[.05,.03,.015],[1,.7,.4])),(0,click(U(1500,2300),.01)*1.3),(.02,grains(.12,6,lambda:click(U(1800,4200),.005)*.5))))
S('treefall','place',2,-11,lambda i:mix((0,creak(1.1,14,80)*.8),(.8,bp(noise(1.2),500,5200)*curve(N(1.2),(0,0),(.55,1),(1,0))*.6),(1.55,thump(.7,85,30,.18,1.8)),(1.55,bp(noise(.8),300,4200)*ad(N(.8),.01,.16))))
S('chip','place',5,-14,lambda i:mix((0,click(U(2400,3600),.006)*1.2),(0,modal(.25,[U(1700,2300),U(2900,3700),U(4600,5600)],[.05,.035,.02],[.4,.3,.2])),(.04,grains(.25,10,stone))))
# ---- loops of places
L={}
def loop(name,s,db,mk):L[name]=(s,db,mk)
def wrap(s,n,mk):  # events that run over the end come in at the beginning
    y=Z(s)
    for _ in range(n):
        g=mk();i=rng.integers(len(y));idx=(i+np.arange(len(g)))%len(y);np.add.at(y,idx,g)
    return y
def bed(s,mk,x=1.0):y=mk(s+x);n=N(s);k=N(x);a=y[:n].copy();w=np.linspace(0,1,k);a[:k]=a[:k]*np.sqrt(w)+y[n:n+k]*np.sqrt(1-w);return a
nb=lambda q,a,b:(lambda y:y/y.std()*.03)(bp(pink(q),a,b))
slow=lambda n,f=.35:np.clip(.5+lp(rng.standard_normal(n),f,1)*(9/np.sqrt(f)),0,1)
wind=lambda s,a,b:(lambda y:y/y.std()*.02)(bed(s,lambda q:bp(pink(q),a,b)*(.35+.65*slow(N(q))),2))
bird=lambda lo=2400,hi=4200:np.concatenate([(lambda n,f:np.sin(2*np.pi*np.cumsum(curve(n,(0,f),(.5,f*U(.8,1.25)),(1,f*U(.85,1.1))))/R)*curve(n,(0,0),(.3,1),(1,0)))(N(U(.05,.12)),U(lo,hi)) if q%2==0 else Z(U(.03,.08)) for q in range(2*rng.integers(2,6))])*U(.2,1)
cluck=lambda:np.concatenate([vowel(glot(curve(N(.07),(0,430),(1,U(300,360))),.03,.3),[800,1600,2800,3700],[150,200,300,400])*curve(N(.07),(0,0),(.2,1),(1,0)) if q%2==0 else Z(U(.06,.16)) for q in range(2*rng.integers(2,6))])*U(.3,.8)
fire=lambda s,n,a=1:bed(s,lambda q:nb(q,90,900)*(.5+.5*slow(N(q),3))*a)+wrap(s,n,lambda:click(U(1200,6500),U(.001,.007))*min(2,rng.pareto(1.7))*.11)
loop('l_fire',9,-27,lambda s:fire(s,170))
loop('l_blaze',11,-22,lambda s:fire(s,520,2.6)+wrap(s,7,lambda:creak(.5,12,50)*.12)+bed(s,lambda q:nb(q,180,1600)*(.4+.6*slow(N(q),1.2)),1)*2)
loop('l_day',16,-30,lambda s:wind(s,400,2600)*.9+wrap(s,16,lambda:bird()*.05)+wrap(s,6,lambda:cluck()*.16)+wrap(s,3,lambda:creak(.4,10,24)*.05)+wrap(s,3,lambda:lp(ping(900,1300,.12),2000)*.05))
loop('l_ruin',16,-30,lambda s:wind(s,130,900)*1.3+wrap(s,3,lambda:creak(U(.6,1),8,26)*.12)+wrap(s,3,lambda:lp(caw(U(330,400),.3),1500)*.07)+wrap(s,30,lambda:click(U(1500,5000),.004)*.1))
loop('l_forest',16,-31,lambda s:wind(s,700,5200)*.8+wrap(s,20,lambda:bird(2000,4800)*.05)+wrap(s,2,lambda:creak(.6,9,20)*.06))
loop('l_swamp',16,-30,lambda s:wind(s,120,500)*.8+wrap(s,42,lambda:bub(90,320,U(.03,.09))*.13)+wrap(s,9,lambda:np.concatenate([tremble(vowel(glot(np.full(N(.16),U(95,140)),.03),[480,1300,2300,3200],[80,120,200,300]),40,.8)*curve(N(.16),(0,0),(.3,1),(1,0)),Z(.12)]*rng.integers(1,4))*.16)+bed(s,lambda q:bp(noise(q),4300,5200)*.02*(.4+.6*slow(N(q),1.5))))
loop('l_desert',15,-31,lambda s:wind(s,500,3400)+bed(s,lambda q:hp(noise(q),4200)*.05*slow(N(q),.6),2))
loop('l_volcano',14,-26,lambda s:bed(s,lambda q:nb(q,45,190)*(.5+.5*slow(N(q),.7)),2)*3+wrap(s,90,lambda:click(U(700,4000),U(.002,.01))*min(2,rng.pareto(1.8))*.1)+wrap(s,9,lambda:bub(55,120,.14)*.25))
loop('l_night',12,-34,lambda s:sum(wrap(s,n,lambda:np.concatenate([np.sin(2*np.pi*f*T(N(.022)))*np.hanning(N(.022)),Z(.018)]*4)*U(.3,1)*.12) for f,n in((4100,26),(4650,18),(3700,12)))+wind(s,200,900)*.35)
loop('l_hall',14,-33,lambda s:bed(s,lambda q:nb(q,70,260)*(.6+.4*slow(N(q),.5)),2)+wrap(s,80,lambda:click(U(1200,5200),U(.001,.005))*min(2,rng.pareto(1.8))*.06)+bed(s,lambda q:nb(q,300,1500)*slow(N(q),2)*.6))
loop('l_cave',15,-33,lambda s:bed(s,lambda q:nb(q,80,420)*(.5+.5*slow(N(q),.4)),2)*.7+wrap(s,7,lambda:echo(bub(700,1300,.02),U(.08,.15),.55,7)*.09))
loop('l_forge',11,-28,lambda s:fire(s,120,1.2)+wrap(s,4,lambda:sweep(noise(1.3),curve(N(1.3),(0,150),(.5,520),(1,170)),1)*curve(N(1.3),(0,0),(.45,1),(1,0))*.1))
def loud(x):w=N(.06);e=np.convolve(x*x,np.ones(w)/w,'same');return 10*np.log10(e.max()+1e-12)
def level(x,db):
    x=hp(x,28);e=(hp(x,250)**2).sum()/(x*x).sum()
    if e<.16:y=lp(x,240);y=bp(np.tanh(y/(abs(y).max()+1e-9)*5),180,1100)*abs(y).max();x=x*.9+y*.42
    x=x*1.;x=x*10**((db-loud(x))/20);p=abs(x).max();lim=.84
    if p>lim:x=np.where(abs(x)>.55,np.sign(x)*(.55+(lim-.55)*np.tanh((abs(x)-.55)/(lim-.55))),x)
    return x
def trim(x):
    e=np.where(abs(x)>abs(x).max()*.012)[0];return x[max(0,e[0]-N(.002)):min(len(x),e[-1]+N(.02))]
def mp3(name,x,kb):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1',f'{OUT}/{name}.mp3'],input=x.astype('<f4').tobytes(),check=True)
def main():
    global rng
    os.makedirs(OUT,exist_ok=True);packs={};M={'clips':{},'loops':{}};rep=[];keep={}
    for k,(g,n,db,mk) in B.items():
        l=[]
        for i in range(n):
            rng=np.random.default_rng(zlib.crc32(f'{k}{i}'.encode()));x=mk(i);assert np.isfinite(x).all(),k;x=fade(level(trim(x),db),.002,.03);p=packs.setdefault(g,[N(.1)*1.,[np.zeros(N(.1))]]);l.append([round(p[0]/R,3),round(len(x)/R,3)]);pad=np.zeros(N(.09));p[1]+=[x,pad];p[0]+=len(x)+len(pad);keep.setdefault(k,[]).append(x);rep.append((k,i,len(x)/R,abs(x).max(),loud(x)))
        M['clips'][k]=[g,l]
    for g,(_,l) in packs.items():mp3(g,np.concatenate(l),72)
    for k,(s,db,mk) in L.items():
        rng=np.random.default_rng(zlib.crc32(k.encode()));x=mk(s);x=x*10**((db-10*np.log10((x*x).mean()))/20);p=abs(x).max()
        if p>.5:x=np.where(abs(x)>.3,np.sign(x)*(.3+.2*np.tanh((abs(x)-.3)/.2)),x)
        e=N(.12);mp3(k,np.concatenate([x[-e:],x,x[:e]]),56);M['loops'][k]=[.12,s];keep[k]=[x];rep.append((k,0,s,abs(x).max(),10*np.log10((x*x).mean())))
    import hashlib;M['v']=hashlib.md5(b''.join(open(f'{OUT}/{f}','rb').read() for f in sorted(os.listdir(OUT)))).hexdigest()[:8];json.dump(M,open(f'{HERE}/map.json','w'),separators=(',',':'));return rep,keep,M
if __name__=='__main__':
    rep,keep,M=main();print(len(rep),'takes',round(sum(r[2] for r in rep)),'s; peak max',round(max(r[3] for r in rep),2));print({f:os.path.getsize(f'{OUT}/{f}')//1024 for f in sorted(os.listdir(OUT))})
    if len(sys.argv)>1:np.save(sys.argv[1],np.array([keep],dtype=object),allow_pickle=True)
