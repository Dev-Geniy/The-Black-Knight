# ===== the hired women of the castle: each wears what her way of fighting asks for. The weapons are not on the body: she holds them in the game
from people import *
from people import _tone
def bracer(f,n,col,mat=LEATHER,studs=0xa8a8a8):
    "a leather bracer on the forearm, laced, with a row of studs"
    wear(f,['fa'+n],.012,mat,col,'br'+n,k=.02);d=f.D.get('fa'+n,f.D['ua'+n]);J=f.J
    for i in range(3):ring(f,J['fa'+n]+d*(.06+i*.075),.038,.036,.0045,LEATHER,0x2a1a10,'fa'+n,layer='lace'+n,n=12)
    if studs:
        for i in range(4):f.ell(J['fa'+n]+d*(.05+i*.06)+A(0,.034,.0),(.006,.006,.006),STEEL,studs,'fa'+n,layer='stud'+n,k=0)
def greave(f,n,col,mat=STEEL):
    "a plate over the shin, from the knee to the boot"
    J=f.J;d=f.D.get('sh'+n,A(0,-1,0));c=J['sh'+n]+d*.12+A(0,0,.035);f.ell(c,(.052,.13,.032),mat,col,'sh'+n,R=axis(d),layer='grv'+n,k=.01);f.ell(J['sh'+n]+A(0,.02,.055),(.04,.04,.024),mat,col,'sh'+n,layer='knee'+n,k=.006)
def wraps(f,n,col,y0=.16,y1=.42):
    "cloth bound round the shin, turn over turn"
    J=f.J
    for i in range(7):y=y0+(y1-y0)*i/6;ring(f,(J['sh'+n][0],y,J['sh'+n][2]+.005),.055-.012*(y<.25),.058-.012*(y<.25),.008,LCLOTH,col,'sh'+n,layer='wrap'+n+str(i%2),n=14,tilt=.12*(-1)**i)
def strips(f,col,n=11,y0=1.0,y1=.66,r0=.17,r1=.2,mat=LEATHER,stud=None,front=1,back=1):
    "a skirt of leather strips hanging from the belt"
    for i in range(n):
        a=i/n*6.2832+.15;fr=math.cos(a)>0
        if fr and not front or not fr and not back:continue
        x0,z0=math.sin(a)*r0,math.cos(a)*r0*.82;x1,z1=math.sin(a)*r1,math.cos(a)*r1*.84
        f.path([(x0,y0,z0),(x1,(y0+y1)/2,z1),(x1*1.04,y1,z1*1.04)],[.018,.02,.02],mat,col,'pelvis',layer='strip'+str(i%2),k=.004,sx=1.7,sz=.35,b1='skirt',ya=y0-.05,yb=y1)
        if stud:f.ell((x1*1.02,y1+.04,z1*1.05),(.007,.007,.005),STEEL,stud,'pelvis',layer='sstud',b1='skirt',ya=y0-.05,yb=y1,k=0)
def warpaint(f,o,P,col=0x2a3a7a):
    "two stripes of woad over the eyes and down the cheek"
    for s in(-1,1):f.spot(P(s*.032,.006,.088),.02*o.head,col,.9,.9,.3);f.spot(P(s*.05,-.028,.074),.017*o.head,col,.85,.9,.3);f.spot(P(s*.04,-.05,.07),.013*o.head,col,.8,.9,.3)
def helm(f,o,P,r,col=0x9aa0a8,crest=None,horns=None,nasal=1,cheek=0):
    "a round helmet with a nasal; a crest of red horsehair or a pair of horns"
    f.dome(P(0,.046,-.016),r(.1,.098,.112),-.004,STEEL,col,'head',layer='helm',t=.014);ring(f,P(0,.046,-.014),.1*o.head,.113*o.head,.008,STEEL,0x6a6e76,'head',layer='rim',n=20)
    f.path([P(0,.15,.07),P(0,.16,-.02),P(0,.13,-.1)],[.009,.01,.009],STEEL,0x6a6e76,'head',layer='ridge',k=.004)
    if nasal:f.box(P(0,.022,.109),(.008,.028,.004),STEEL,col,'head',layer='nasal',r=.003,k=.002)
    if cheek:
        for s in(-1,1):f.box(P(s*.088,-.01,.035),(.006,.045,.032),STEEL,col,'head',R=rot(0,s*.25,0),layer='cheek',r=.006,k=.003)
    if crest:
        for i in range(9):t=i/8;f.path([P(0,.17-.02*t*t,.08-.2*t),P(0,.21-.03*t,.06-.24*t),P(0,.17-.12*t,.0-.3*t)],[.012,.01,.003],HAIR,crest,'head',layer='crest'+str(i%2),k=.006)
    if horns:
        for s in(-1,1):f.path([P(s*.085,.07,-.01),P(s*.13,.11,.0),P(s*.15,.18,.03),P(s*.13,.24,.06)],[.017,.013,.008,.002],HORN,horns,'head',layer='horn',k=.005)
def cuirass(f,col,mat=LEATHER,y1=1.5):
    "a hard leather corselet over the shirt, shaped to the body, with a laced seam in front"
    wear(f,['spine','chest'],.018,mat,col,'cuir',k=.03);f.cut('ell',(0,1.58,.06),(.09,.1,.09),layer='cuir',k=.008);f.cut('box',(0,1.66,0),(.4,.12,.3),layer='cuir',k=.01)
    for i in range(6):y=1.08+i*.06;f.cap((-.02,y,.15),(.02,y+.03,.15),.003,.003,LEATHER,0x1a120a,'spine' if y<1.2 else 'chest',layer='lace',k=.002)
def pauldron(f,n,col,mat=LEATHER,rows=3):
    "plates over the shoulder, one over the other"
    J=f.J;s=-1 if n=='L' else 1;c=J['ua'+n]+A(0,.035,0)
    for i in range(rows):f.ell(c+A(s*.012*i,-.035*i,0),(.075-.006*i,.03,.07-.005*i),mat,col,'ua'+n,R=rot(0,0,s*(.35+.12*i)),layer='pd'+n+str(i),k=.006)

# ---- parts that move on their own: the hair swings from the back of the head, the cloth before and behind from the belt, the pelt or the crest
# bounces. Each goes onto a bone of its own (e0..e3); the game moves those bones with springs
def parts(f,hair=(),front=(),back=(),split=(),bounce=(),bpar='chest',bj=None):
    L={f.lay(n):n for n in set(hair)|set(front)|set(back)|set(split)|set(bounce)};E={k:BI[k] for k in('e0','e1','e2','e3')}
    for q in f.P:
        n=L.get(int(q['layer']))
        if n is None or q['op']:continue
        M=q['M'].reshape(3,4);c=-M[:,:3].T@M[:,3]
        e='e0' if n in hair else 'e1' if n in front else 'e2' if n in back else ('e1' if c[2]>0 else 'e2') if n in split else 'e3'
        q['b0']=E[e];q['b1']=-1
    f.J['e0']=f.J['head']+A(0,.06,-.075);f.J['e1']=A(0,.97,.14);f.J['e2']=A(0,.97,-.13);f.J['e3']=bj if bj is not None else f.J['chest']+A(0,.2,-.02)
    f.par[BI['e0']]=BI['head'];f.par[BI['e1']]=BI['pelvis'];f.par[BI['e2']]=BI['pelvis'];f.par[BI['e3']]=BI[bpar]
# ---- Sigrun with the axe: she meets them face to face. Tall and strong, long legs; a fitted coat of hard leather laced in front and crossed
# with straps, plates over both shoulders, tight leggings and boots up the thigh with straps round them, plates on the knees; long red hair
# loose down her back; the great axe and the round shield are held in the game
def m_axe():
    f,o=woman(71,**FAIR,w=.9,arm=.8,b=.62,leg=1.08,sh=.92,head=.9,feet=.86,waist=.8,abs=0);J=f.J;S,T=o.mat,o.tone
    bust(f,o,.006,1.06)
    for q in(-1,1):
        n='L' if q<0 else 'R';f.ell((q*.11,.9,.0),(.058,.1,.085),S,T,'pelvis',k=.05);f.ell(J['th'+n]+A(q*.028,-.1,0),(.072,.15,.074),S,T,'th'+n,k=.04)
        f.ell(J['ua'+n]+A(q*.02,-.05,0),(.05,.07,.05),S,T,'ua'+n,k=.03)
    # tight leggings of dark leather from the waist into the boots
    wear(f,['pelvis','thL','thR','shL','shR'],.008,LEATHER,0x2e2420,'pants',k=.03);f.cut('box',(0,1.2,0),(.4,.2,.3),layer='pants',k=.004)
    # the coat: hard leather shaped to the body from the hips to the breast, open at the neck, laced up the front, a seam down each side
    wear(f,['pelvis','spine','chest'],.016,LEATHER,0x5a3826,'coat',k=.03);f.cut('ell',(0,1.6,.06),(.11,.15,.1),layer='coat',k=.01);f.cut('box',(0,1.68,0),(.4,.12,.3),layer='coat',k=.01);f.cut('box',(0,.78,0),(.4,.1,.3),layer='coat',k=.006)
    for i in range(9):y=1.02+i*.045;f.cap((-.022,y,.152-.012*(y>1.26)),(.022,y+.025,.152-.012*(y>1.26)),.003,.003,LEATHER,0x1a120a,'spine' if y<1.2 else 'chest',layer='lace',k=.002)
    for q in(-1,1):f.path([(q*.13,1.4,.05),(q*.15,1.2,.07),(q*.145,1.0,.06)],[.005]*3,LEATHER,0x3a2214,'chest',layer='seam',k=.002,b1='spine',ya=1.2,yb=1.05)
    # straps across the coat: from each shoulder to the other hip, buckled where they cross the belly
    for q in(-1,1):f.path([(q*.12,1.45,.06),(q*.06,1.33,.16),(-q*.06,1.13,.135),(-q*.14,1.0,.07)],[.012]*4,LEATHER,0x2a1a10,'chest',layer='strap',k=.004,b1='spine',ya=1.22,yb=1.08)
    f.box((0,1.215,.142),(.022,.02,.006),STEEL,0xa8aeb8,'spine',layer='buckle',r=.003,k=0)
    # plates over both shoulders, three each; a broad belt with a buckle, a knife on the right hip, short panels of leather before and behind
    for n in'LR':pauldron(f,n,0x4a2e1e,rows=3)
    ring(f,(0,.99,.005),.165,.128,.019,LEATHER,0x2a1a10,'pelvis',layer='belt',n=20,tilt=-.04);f.box((0,.99,.135),(.03,.026,.006),STEEL,0xa8aeb8,'pelvis',layer='buckle',r=.004,k=0)
    knife(f,.15);pouch(f,-.15,col=0x3a2616)
    for z,s_ in((.14,1),(-.13,-1)):
        for x in(-.06,.06):f.path([(x,.97,z),(x*1.15,.86,z+s_*.025),(x*1.25,.76,z+s_*.03)],[.03,.032,.03],LEATHER,0x4a2e1e,'pelvis',layer='tasset',k=.004,sz=.25,b1='skirt',ya=.95,yb=.74)
    # bracers that reach over the back of the hand
    for n in'LR':bracer(f,n,0x3a2616)
    # boots up the thigh with straps round them, a plate on each knee
    for n in'LR':
        q=-1 if n=='L' else 1;sh=J['sh'+n]
        wear(f,['sh'+n,'ft'+n],.016,LEATHER,0x3a2618,'boot',k=.03);wear(f,['th'+n],.014,LEATHER,0x3a2618,'boot',k=.03)
        f.cut('box',(sh[0],.95,sh[2]),(.15,.2,.2),layer='boot',k=.01)
        for y in(.2,.32,.44,.62,.72):ring(f,(sh[0]*(1 if y<.55 else 1.02),y,sh[2]+.01),.06+.012*(y>.55),.064+.012*(y>.55),.008,LEATHER,0x1e140c,'sh'+n if y<.52 else 'th'+n,layer='bstrap',n=16)
        f.ell(sh+A(0,.02,.07),(.052,.06,.024),STEEL,0x8a8e96,'sh'+n,layer='knee',k=.008);f.ell(sh+A(0,.02,.09),(.018,.022,.008),STEEL,0xa8aeb8,'sh'+n,layer='knee',k=.004)
        ft=J['ft'+n];f.box(ft+A(q*.006,-.085,.035),(.04,.008,.1),LEATHER,0x1e140c,'ft'+n,layer='sole',r=.012,k=.006);f.ell(ft+A(q*.004,-.05,.08),(.042,.035,.06),LEATHER,0x3a2618,'ft'+n,layer='boot',k=.02)
    # the sling of the shield on her back: a strap from the left shoulder down to the right hip, a ring behind
    f.path([(-.12,1.44,-.08),(.0,1.28,-.15),(.12,1.1,-.13),(.15,1.0,-.03)],[.011]*4,LEATHER,0x2a1a10,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    ring(f,(0,1.28,-.16),.025,.02,.006,STEEL,0x8a8e96,'chest',layer='loop',n=10)
    # the face: a strong chin, high cheeks, eyes narrowed; woad on it; long red hair loose down the back and a lock over the left shoulder
    hair=0x8a3a1a
    P,r=visage(f,o,hair,'part',fem=1,liv=dict(chin=(-.093,.068,.0138,.0112,.0124),jaw=1.08,cheek=1.12,full=.92,nose=1.02,tip=-.001,lip=.95,lips=0x9a4a42,iris=0x4a6a4a,brow=0x6a2a14,arch=.0015,smile=-.0015,open=.9,lift=-.001,blush=0xc06a50,width=1.02))
    for i in range(11):
        a=(i-5)*.18;x=math.sin(a)*.09;f.path([P(x,.02,-.085),P(x*1.2,-.12,-.11),A(x*1.45,1.36,-.135-.008*abs(i-5)),A(x*1.5,1.16,-.13),A(x*1.4,1.04,-.12)],[.024,.023,.021,.016,.004],HAIR,_tone(hair,.08*math.sin(i*2.3)),'neck',layer='hair'+str(i%2),k=.012,sx=1.4,b1='chest',ya=1.52,yb=1.38)
    f.path([P(-.07,-.02,.0),P(-.09,-.13,.03),A(-.1,1.4,.09),A(-.085,1.28,.125)],[.02,.019,.016,.004],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    f.path([P(.07,-.02,.0),P(.09,-.12,-.01),A(.11,1.42,-.04),A(.1,1.32,-.06)],[.019,.018,.014,.004],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    parts(f,hair=('hair0','hair1','lock'),split=('tasset',))
    return f
# ---- Hild with sword and shield: she holds the gate. Strong arms and thighs; a quilted bodice with a collar at the throat, a plate trimmed
# with fur on the right shoulder and a band on the left arm; a broad belt with a round boss, fur under it, a skirt of riveted strips over
# pleated cloth; the shins bound thick to the knee, soft boots; a closed helmet with a crest and cheek pieces, long straight hair to the waist
def m_shield():
    f,o=woman(72,**PALE,w=.92,arm=.82,b=.64,leg=1.08,sh=.92,head=.9,feet=.86,waist=.8,abs=0);J=f.J;S,T=o.mat,o.tone
    bust(f,o,.006,1.06)
    for q in(-1,1):
        n='L' if q<0 else 'R';f.ell((q*.108,.9,.0),(.058,.1,.085),S,T,'pelvis',k=.05);f.ell(J['th'+n]+A(q*.03,-.1,.01),(.075,.15,.076),S,T,'th'+n,k=.04)
        f.ell(J['ua'+n]+A(q*.022,-.05,0),(.052,.075,.052),S,T,'ua'+n,k=.03);f.ell(J['sh'+n]+A(0,-.12,-.03),(.05,.1,.048),S,T,'sh'+n,k=.03)
    # the quilted bodice: from the waist up over the breast, a lattice of stitched seams with a stud at every crossing
    col=0x6a5a48
    wear(f,['spine','chest'],.016,LCLOTH,col,'bodice',k=.03);f.cut('ell',(0,1.47,.13),(.075,.09,.06),layer='bodice',k=.01);f.cut('box',(0,1.6,0),(.4,.14,.3),layer='bodice',k=.01)
    for q in(-1,1):f.cut('box',(q*.2,1.5,0),(.06,.06,.3),layer='bodice',k=.02)
    for i in range(7):
        for j in range(5):
            x=(j-2)*.05+(.025 if i%2 else 0);y=1.04+i*.05;z=.128-.01*abs(x)*6+(.02 if 1.27<y<1.37 and abs(x)>.02 else 0)
            if abs(x)<.13:f.ell((x,y,z),(.0055,.0055,.004),STEEL,0x8a8478,'spine' if y<1.2 else 'chest',layer='qstud',k=0)
    for i in range(6):
        y=1.06+i*.05;f.path([(-.12,y,.1),(-.06,y+.025,.125),(0,y,.13),(.06,y+.025,.125),(.12,y,.1)],[.0035]*5,LCLOTH,_tone(col,-.25),'spine' if y<1.2 else 'chest',layer='seam',k=.002)
    ring(f,(0,1.565,-.01),.052,.05,.009,LEATHER,0x3a2818,'neck',layer='collar',n=16);f.ell((0,1.55,.05),(.012,.012,.006),STEEL,0xa8aeb8,'neck',layer='collar',k=0)
    for q in(-1,1):f.path([(q*.07,1.42,.1),(q*.09,1.47,.03),(q*.08,1.45,-.06)],[.009]*3,LEATHER,0x3a2818,'chest',layer='strap',k=.003)
    # the right shoulder: a curved plate with a rim, fur along its lower edge; the left arm: a broad band
    c=J['uaR']+A(.01,.04,0)
    for i in range(2):f.ell(c+A(.012*i,-.035*i,0),(.08-.006*i,.032,.075-.005*i),STEEL,0x8a8e96,'uaR',R=rot(0,0,.38+.14*i),layer='pd',k=.006)
    for i in range(9):a=i/9*3.4-.2;f.ell(c+A(.05+.03*math.cos(a)*0,-.06,0)+A(.03*math.sin(a),0,.07*math.cos(a)),(.026,.022,.024),HAIR,_tone(0x6a5640,.1*math.sin(i*1.9)),'uaR',layer='pfur',k=.012)
    ring(f,J['uaL']+f.D['uaL']*.12,.054,.054,.013,LEATHER,0x4a3020,'uaL',layer='arm',n=14)
    for n in'LR':bracer(f,n,0x4a2e1a,studs=0xa89878)
    # the belt: broad, with a round boss in front; a row of fur hanging under it; the skirt: strips of leather with rivets over pleated cloth
    ring(f,(0,1.01,.005),.16,.126,.026,LEATHER,0x3a2414,'pelvis',layer='belt',n=20);f.tor((0,1.01,.14),.026,.008,STEEL,0x8a8e96,'pelvis',R=rot(1.57,0,0),layer='boss',k=.002);f.ell((0,1.01,.142),(.016,.016,.008),STEEL,0xa8aeb8,'pelvis',layer='boss',k=0)
    R_=np.random.RandomState(72)
    for i in range(22):a=i/22*6.2832;f.ell((math.sin(a)*.168,.975,math.cos(a)*.134),(.022,.022,.014),HAIR,_tone(0x6a5640,R_.uniform(-.12,.1)),'pelvis',layer='bfur',R=rot(0,a,0),k=.01)
    skirt(f,.72,.98,.21,.165,LCLOTH,0x5a4a3a,'under',t=.008,sz=.84)
    for i in range(14):
        a=i/14*6.2832+.11;x0,z0=math.sin(a)*.17,math.cos(a)*.14;x1,z1=math.sin(a)*.215,math.cos(a)*.18
        f.path([(x0,.96,z0),(x1*.96,.85,z1*.96),(x1,.74,z1)],[.028,.03,.03],LEATHER,0x4a3020,'pelvis',layer='strip'+str(i%2),k=.004,sx=1.6,sz=.3,b1='skirt',ya=.92,yb=.72)
        for y in(.9,.8):f.ell((x1*(.9+.1*(.96-y)*10),y,z1*(.9+.1*(.96-y)*10)),(.006,.006,.005),STEEL,0x9a9488,'pelvis',layer='rivet',b1='skirt',ya=.92,yb=.72,k=0)
    # the shins: thick wraps from the ankle to under the knee, thongs crossing them; soft boots with fur at the top
    for n in'LR':
        q=-1 if n=='L' else 1;sh=J['sh'+n]
        wear(f,['sh'+n],.024,LCLOTH,0x8a7a62,'shin',k=.035);f.cut('box',(sh[0],.66,sh[2]),(.2,.12,.2),layer='shin',k=.012)
        for i in range(8):y=.16+i*.05;ring(f,(sh[0],y,sh[2]+.006),.06+.012*min(1,(y-.16)/.2),.064+.012*min(1,(y-.16)/.2),.012,LCLOTH,_tone(0x8a7a62,.07*(-1)**i),'sh'+n,layer='wrap'+str(i%2),n=18,tilt=.14*(-1)**i)
        for y in(.24,.42):ring(f,(sh[0],y,sh[2]+.008),.074,.078,.006,LEATHER,0x2a1a10,'sh'+n,layer='thong',n=16,tilt=.3*q)
        ring(f,(sh[0],.55,sh[2]+.006),.078,.082,.018,LCLOTH,0x9a8a70,'sh'+n,layer='wrap0',n=18)
        wear(f,['ft'+n],.02,LEATHER,0x4a3624,'boot',k=.03);ft=J['ft'+n];f.ell(ft+A(q*.004,-.05,.08),(.042,.035,.06),LEATHER,0x4a3624,'ft'+n,layer='boot',k=.02);f.box(ft+A(q*.006,-.085,.035),(.04,.008,.1),LEATHER,0x2a1a10,'ft'+n,layer='sole',r=.012,k=.006)
        ring(f,ft+A(0,.04,0),.056,.06,.012,HAIR,0x6a5640,'ft'+n,layer='bfur',n=14)
    # the face under the helmet: calm, high cheeks; long straight fair hair from under the helmet down to the waist
    hair=0xb09060
    P,r=visage(f,o,hair,'part',fem=1,liv=dict(chin=(-.091,.066,.0128,.0104,.0114),jaw=.96,cheek=1.05,full=1.0,nose=.95,tip=.0005,lip=1.05,lips=0xa4585a,iris=0x4a6a8a,brow=0x8a6a40,arch=0,smile=.0008,open=1.0,lift=.0006,blush=0xd07a6a,width=.98))
    for i in range(13):
        a=(i-6)*.16;x=math.sin(a)*.095;f.path([P(x,.02,-.09),P(x*1.2,-.12,-.115),A(x*1.4,1.36,-.14-.008*abs(i-6)),A(x*1.45,1.14,-.14),A(x*1.35,.98,-.13)],[.024,.023,.021,.017,.004],HAIR,_tone(hair,.08*math.sin(i*2.3)),'neck',layer='hair'+str(i%2),k=.012,sx=1.45,b1='chest',ya=1.52,yb=1.38)
    for q in(-1,1):f.path([P(q*.075,-.03,.0),P(q*.09,-.14,.0),A(q*.105,1.4,.02)],[.019,.018,.006],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    # the helmet: a closed bowl down over the cheeks, a gap for the eyes and mouth, a ridge with a crest on top
    hc=0x8a8e96;f.dome(P(0,.046,-.014),r(.104,.104,.118),-.004,STEEL,hc,'head',layer='helm',t=.012);ring(f,P(0,.044,-.012),.104*o.head,.118*o.head,.008,STEEL,0x6a6e76,'head',layer='rim',n=22)
    for q in(-1,1):f.box(P(q*.078,-.005,.055),(.01,.05,.034),STEEL,hc,'head',R=rot(0,q*.55,q*.06),layer='cheek',r=.01,k=.006)
    f.box(P(0,.03,.118),(.007,.03,.004),STEEL,hc,'head',layer='brow',r=.003,k=.002)
    f.path([P(0,.12,.1),P(0,.165,.0),P(0,.13,-.12)],[.016,.018,.014],STEEL,0x6a6e76,'head',layer='ridge',k=.004)
    for i in range(9):t=i/8;f.path([P(0,.17-.02*t*t,.08-.2*t),P(0,.23-.03*t,.06-.24*t),P(0,.19-.13*t,-.01-.3*t)],[.014,.012,.003],HAIR,0x5a5048,'head',layer='crest'+str(i%2),k=.006)
    parts(f,hair=('hair0','hair1','lock'),split=('strip0','strip1','rivet'),bounce=('crest0','crest1'),bpar='head',bj=P(0,.17,.04))
    return f
# ---- Randi with the spears: she throws from behind the others. Long legs, a lean tanned body, a pelt over the bare shoulders, a horned helmet,
# a leather top and a short loincloth on a broad belt, the shins bound in wraps up to the knee; the spears and the little axe are held in the game
def m_spear():
    f,o=woman(73,tone=0xa8714c,dark=0x80503a,w=.84,arm=.72,b=.58,leg=1.08,sh=.87,head=.89,feet=.84,waist=.78,abs=0);J=f.J;S,T=o.mat,o.tone
    bust(f,o,.008,1.1)
    # the shape of her: hips wider than the waist, a firm seat, long thighs that narrow to the knee, the line of the belly
    for q in(-1,1):
        f.ell((q*.112,.9,.0),(.06,.1,.085),S,T,'pelvis',k=.05);f.ell((q*.082,.9,-.072),(.07,.08,.06),S,T,'pelvis',k=.04)
        f.ell(J['th'+('L' if q<0 else 'R')]+A(q*.03,-.1,.0),(.07,.15,.072),S,T,'th'+('L' if q<0 else 'R'),k=.04)
    f.cut('ell',(0,1.04,.108),(.006,.007,.006),k=.003)
    # the top: two cups of hard leather tooled with knots, a band under them, straps over the shoulders and round the back
    col=0x5a3a22
    for q in(-1,1):
        f.ell((q*.067,1.313,.101),(.071,.068,.056),LEATHER,col,'chest',layer='bra',k=.008);f.cut('box',(q*.067,1.22,.12),(.08,.05,.06),layer='bra',k=.006)
        f.tor((q*.068,1.318,.155),.024,.0028,GOLD,0xa8844a,'chest',R=rot(1.35,0,0),layer='knot',k=.001);f.ell((q*.068,1.318,.158),(.007,.007,.004),GOLD,0xb89050,'chest',layer='knot',k=0)
        f.path([(q*.07,1.355,.12),(q*.085,1.44,.06),(q*.09,1.46,-.02),(q*.08,1.36,-.1)],[.009]*4,LEATHER,col,'chest',layer='strap',k=.003)
    ring(f,(0,1.258,.0),.128,.112,.011,LEATHER,col,'chest',layer='band',n=18)
    f.box((0,1.3,.128),(.012,.03,.008),LEATHER,col,'chest',layer='bra',r=.004,k=.002)
    # the pelt on the shoulders, over the bare skin, thick behind and on the points of the shoulders
    fur_collar(f,0x7a6650,1.1,open_=.62,back=1.3)
    for q in(-1,1):
        n='L' if q<0 else 'R';c=J['ua'+n]+A(-q*.02,.045,-.01)
        for i in range(7):a=i/7*6.28;f.ell(c+A(math.cos(a)*.04,.01*math.sin(a*2),math.sin(a)*.045),(.034,.03,.032),HAIR,_tone(0x7a6650,.08*math.sin(i*1.7)),'ua'+n,layer='pfur',k=.016)
    # the belt: broad leather sitting low on the hips, a square buckle; under it a band of cloth; the loincloth before and behind, ragged at the end
    ring(f,(0,.985,.005),.168,.13,.02,LEATHER,0x3a2414,'pelvis',layer='belt',n=20,tilt=-.05)
    f.box((0,.99,.137),(.032,.026,.006),GOLD,0x9a8050,'pelvis',layer='buckle',r=.004,k=0);f.box((0,.99,.142),(.022,.016,.004),LEATHER,0x3a2414,'pelvis',layer='buckle',r=.003,k=0)
    for i in range(10):a=i/10*6.2832+.3;f.ell((math.sin(a)*.17,.985,math.cos(a)*.132+.005),(.006,.006,.006),STEEL,0x8a8070,'pelvis',layer='bstud',k=0)
    wear(f,['pelvis'],.007,LEATHER,0x4a3020,'brief',k=.02);f.cut('box',(0,1.12,0),(.4,.14,.3),layer='brief',k=.004);f.cut('box',(0,.8,0),(.4,.07,.3),layer='brief',k=.004)
    for z,s_ in((.14,1),(-.13,-1)):
        f.path([(0,.975,z),(0,.88,z+s_*.022),(0,.78,z+s_*.028),(0,.68,z+s_*.022)],[.07,.058,.045,.03],LEATHER,0x6a4a2e,'pelvis',layer='loin',k=.005,sz=.16,b1='skirt',ya=.95,yb=.66)
    hem(f,'loin',(0,.7,0),(0,1,0),.025,8)
    # a band round the left upper arm, a laced bracer on the right forearm and a plainer one on the left
    ring(f,J['uaR']+f.D['uaR']*.15,.05,.05,.008,LEATHER,0x3a2414,'uaR',layer='arm',n=14)
    bracer(f,'R',0x5a3a20,studs=0xa89878);bracer(f,'L',0x5a3a20,studs=0)
    # bare thighs with a strap high on each; the shins bound from the ankle to over the knee in wraps of cloth, crossed with thongs; a plate on the left knee
    for n in'LR':
        q=-1 if n=='L' else 1;th=J['th'+n]
        ring(f,th+A(q*.012,-.14,.0),.078,.08,.007,LEATHER,0x3a2414,'th'+n,layer='garter',n=16)
        sh=J['sh'+n]
        wear(f,['sh'+n],.02,LCLOTH,0x8a7a60,'shin',k=.03);f.cut('box',(sh[0],.66,sh[2]),(.2,.1,.2),layer='shin',k=.01)
        for i in range(12):
            y=.13+i*.043;r_=.056+.014*min(1,(y-.13)/.22)
            ring(f,(sh[0],y,sh[2]+.006),r_,r_*1.06,.0105,LCLOTH,_tone(0x9a8a70,.07*(-1)**i),'sh'+n if y<.5 else 'th'+n,layer='wrap'+str(i%2),n=18,tilt=.13*(-1)**i)
        for i in range(4):
            y0=.14+i*.11;f.path([(sh[0]-.055,y0,sh[2]+.035),(sh[0],y0+.055,sh[2]+.062),(sh[0]+.055,y0+.11,sh[2]+.035)],[.005]*3,LEATHER,0x3a2414,'sh'+n,layer='thong',k=.002)
            f.path([(sh[0]+.055,y0,sh[2]+.035),(sh[0],y0+.055,sh[2]+.062),(sh[0]-.055,y0+.11,sh[2]+.035)],[.005]*3,LEATHER,0x3a2414,'sh'+n,layer='thong',k=.002)
        wear(f,['ft'+n],.02,LEATHER,0x3a2818,'boot',k=.03);ft=J['ft'+n];f.box(ft+A(q*.006,-.085,.035),(.04,.008,.1),LEATHER,0x24180e,'ft'+n,layer='sole',r=.012,k=.006)
        f.ell(ft+A(q*.004,-.05,.08),(.042,.035,.06),LEATHER,0x3a2818,'ft'+n,layer='toe',k=.02);ring(f,ft+A(0,.02,-.005),.05,.056,.01,HAIR,0x6a5642,'ft'+n,layer='bfur',n=14)
    f.ell(J['shL']+A(0,.03,.07),(.05,.065,.022),STEEL,0x7a7468,'shL',layer='kneep',k=.008);f.ell(J['shL']+A(0,.03,.088),(.02,.03,.008),STEEL,0x9a9488,'shL',layer='kneep',k=.004)
    # the sling on the back that holds the spare spears: a strap from the right shoulder to the left hip, two leather loops
    f.path([(.12,1.44,.07),(.02,1.3,.15),(-.1,1.12,.13),(-.16,1.0,.02)],[.011]*4,LEATHER,0x3a2414,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    f.path([(.12,1.44,-.08),(.0,1.3,-.15),(-.12,1.12,-.13),(-.16,1.0,-.02)],[.011]*4,LEATHER,0x3a2414,'chest',layer='sling',k=.004,b1='spine',ya=1.2,yb=1.06)
    for y,x in((1.36,.06),(1.08,-.12)):ring(f,(x,y,-.155),.03,.022,.008,LEATHER,0x4a2e18,'chest' if y>1.2 else 'spine',layer='loop',n=10)
    # the face: high cheeks, a straight nose, full lips, long lashes; long dark hair from under the helmet down the back, a lock over the right shoulder
    hair=0x3a2214
    P,r=visage(f,o,hair,'part',fem=1,liv=dict(chin=(-.0905,.067,.0124,.0102,.0112),jaw=.92,cheek=1.15,full=.95,nose=.92,tip=.0008,lip=1.15,lips=0x9a4a48,iris=0x5a5a2a,brow=0x2a1810,arch=.002,smile=.0012,open=1.05,lift=.0012,blush=0xb8604a,paint=1,width=.97))
    for i in range(9):
        a=(i-4)*.2;x=math.sin(a)*.085;f.path([P(x,.0,-.08),P(x*1.15,-.12,-.1),A(x*1.4,1.36,-.13-.01*abs(i-4)),A(x*1.5,1.2,-.12)],[.024,.022,.02,.006],HAIR,_tone(hair,.07*math.sin(i*2.1)),'neck',layer='hair'+str(i%2),k=.012,sx=1.4,b1='chest',ya=1.52,yb=1.4)
    f.path([P(.07,-.02,.0),P(.09,-.13,.03),A(.1,1.4,.09),A(.085,1.3,.12)],[.02,.019,.016,.005],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    f.path([P(-.07,-.02,.0),P(-.09,-.12,-.01),A(-.11,1.42,-.04),A(-.1,1.34,-.06)],[.019,.018,.014,.005],HAIR,hair,'neck',layer='lock',k=.01,b1='chest',ya=1.5,yb=1.4)
    # the helmet: a round cap with a nasal and a rim of iron, two long horns that go out and turn up
    hy=.034;f.dome(P(0,hy,-.018),r(.104,.1,.116),-.004,STEEL,0x6e6a64,'head',layer='helm',t=.014);ring(f,P(0,hy,-.016),.104*o.head,.118*o.head,.01,STEEL,0x4e4a44,'head',layer='rim',n=24)
    for a in(-.9,0,.9):f.path([P(math.sin(a)*.104,hy+.005,math.cos(a)*.116-.018),P(math.sin(a)*.075,hy+.075,math.cos(a)*.085-.018),P(0,hy+.1,-.018)],[.006,.006,.006],STEEL,0x4e4a44,'head',layer='band',k=.003)
    f.box(P(0,hy-.016,.116),(.0065,.022,.004),STEEL,0x6e6a64,'head',layer='nasal',r=.003,k=.002)
    for q in(-1,1):
        pts=[P(q*(.095+.15*math.sin(t*1.5)**1.2*(1-.35*t)),hy+.04+.25*t*t+.06*t,.0+.04*t) for t in np.linspace(0,1,9)]
        f.path(pts,[.03*(1-t)**.8+.002 for t in np.linspace(0,1,9)],HORN,0xd8ccb0,'head',layer='horn',k=.008)
        f.ell(P(q*.098,hy+.045,.0),(.022,.028,.028),STEEL,0x4e4a44,'head',layer='hbase',k=.004)
    parts(f,hair=('hair0','hair1','lock'),split=('loin',),bounce=('fur0','fur1','clump0','clump1','clump2'))
    return f
MERCS=dict(m_axe=m_axe,m_shield=m_shield,m_spear=m_spear)
