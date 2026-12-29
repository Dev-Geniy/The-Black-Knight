# ===== the turntable pictures of the hired women for the barracks menu: twelve views round each, on a transparent ground, in one strip
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mercs import *
from PIL import Image,ImageFilter
def arms(f,k):
    "what she carries, only for the picture: in the game the weapons are meshes of their own"
    J=f.J;hR=J['haR'];hL=J['haL']
    if k=='m_axe':
        # the great axe on her right shoulder: the haft from the right hand up over the shoulder, the double head behind it
        top=J['uaR']+A(.02,.22,-.25);bot=hR+A(.02,-.12,.12);d=(top-bot)/np.linalg.norm(top-bot);f.cap(bot,top+d*.15,.017,.019,WOOD,0x6b4526,'haR',layer='w1',k=0)
        pp=np.cross(d,A(1,0,0));pp=pp/np.linalg.norm(pp)
        for s_ in(-1,1):f.ell(top+pp*s_*.1,(.01,.1,.13),STEEL,0xa8aeb8,'haR',R=axis(pp),layer='w2',k=.004)
        f.cap(top-d*.06,top+d*.06,.028,.028,STEEL,0x6a6e76,'haR',layer='w3',k=0)
        c=A(0,1.2,-.25);f.ell(c,(.3,.3,.016),WOOD,0x6a4a30,'chest',layer='sh',k=0);f.tor(c+A(0,0,-.01),.3,.012,STEEL,0x6a6e76,'chest',R=axis(A(0,0,1)),layer='rim',k=0);f.ell(c+A(0,0,-.025),(.06,.06,.03),STEEL,0x8a8e96,'chest',layer='boss',k=0)
    if k=='m_shield':
        top=hR+A(0,.04,.03);f.cap(top,top+A(0,-.12,0),.016,.016,LEATHER,0x3a2414,'haR',layer='w1',k=0);f.box(top+A(0,-.13,0),(.1,.012,.02),GOLD,0xc09a4a,'haR',layer='w2',r=.004,k=0)
        f.cap(top+A(0,-.14,0),top+A(.02,-.8,.02),.026,.004,STEEL,0xc8ccd4,'haR',layer='w3',k=0,sz=.3)
        c=hL+A(.04,-.08,.13);n=A(-.3,0,1);n=n/np.linalg.norm(n);f.cap(c-n*.016,c+n*.016,.29,.29,LCLOTH,0x7a1a16,'haL',layer='sh',k=0);f.ell(c+n*.03,(.07,.07,.045),STEEL,0x8a8e96,'haL',layer='boss',k=0);f.tor(c+n*.012,.29,.013,STEEL,0x6a6e76,'haL',R=axis(n),layer='rim',k=0)
        for q in range(4):a=q*math.pi/2+.4;u=np.cross(n,A(0,1,0));u=u/np.linalg.norm(u);v=np.cross(u,n);f.cap(c+n*.02,c+n*.02+(u*math.cos(a)+v*math.sin(a))*.27,.012,.012,LCLOTH,0xd8c8a0,'haL',layer='paint',k=0)
    if k=='m_spear':
        bot=A(hR[0]+.03,.02,hR[2]+.05);top=A(hR[0]+.03,2.02,hR[2]+.05);f.cap(bot,top,.013,.012,WOOD,0x7a5a36,'haR',layer='w1',k=0)
        f.cap(top,top+A(0,.05,0),.016,.016,STEEL,0x8a8e96,'haR',layer='w2',k=0);f.ell(top+A(0,.16,0),(.03,.13,.008),STEEL,0xc8ccd4,'haR',layer='w2',k=.002)
        f.cap(hR+A(.03,-.06,.05),hR+A(.03,.08,.05),.017,.017,LEATHER,0x3a2414,'haR',layer='w3',k=0)
        hb=hL+A(-.01,-.02,.03);f.cap(hb+A(0,.06,0),hb+A(0,-.36,.02),.013,.015,WOOD,0x6b4526,'haL',layer='w4',k=0);f.box(hb+A(0,-.33,.07),(.012,.05,.07),STEEL,0xa8aeb8,'haL',layer='w5',r=.004,k=0)
def strip(n,out,N=12,W=200,H=360):
    f=MERCS[n]();arms(f,n);e=Fig(9);e.ell((40,0,40),(.01,.01,.01),SKIN,0,'pelvis');ims=[]
    for i in range(N):
        y=i/N*2*math.pi;a=f.view(W,H,y,.06,(0,1.0,0),1.12);b=e.view(W,H,y,.06,(0,1.0,0),1.12);d=np.abs(a.astype(int)-b.astype(int)).sum(2)
        m=Image.fromarray((np.clip((d-6)*12,0,255)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6));q=Image.fromarray(a).convert('RGBA');q.putalpha(m);ims.append(q)
    o=Image.new('RGBA',(W*N,H));[o.paste(q,(i*W,0)) for i,q in enumerate(ims)];o.save(out,'WEBP',quality=82,method=6);print(n,os.path.getsize(out))
if __name__=='__main__':
    for n in(sys.argv[1:] or MERCS):strip(n,os.path.dirname(os.path.abspath(__file__))+'/../tx/'+n.replace('m_','merc_')+'.webp')
