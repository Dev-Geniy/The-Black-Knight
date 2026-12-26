# draws single leaves, small sprays of needles and little bunches for the distance, and packs them into ../tx/leaves.webp (colour and shape, 4 by 4 tiles of 256 points)
# every tile is one leaf that fills it from edge to edge: the stalk is at the bottom, the tip at the top; treegen.js hangs thousands of them on every tree
# the plants themselves (leaf, needle, tube) come from foliage.html. python3 leaves.py [picture.jpg]
import subprocess,os,tempfile,sys,base64
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));src=open(D+'/foliage.html').read()
a=src.index('const OAK={L:');b=src.index('const S=1024')
tiles='''
const full=(sh,c,o={})=>leaf(V(0,.02,0),V(0,1,0),V(0,0,1),1.95,.97,c,sh,{bend:.12,fold:.18,n:40,...o});
const wav=(f,k,p=0)=>s=>t=>{const [a,b]=s(t);return[a*(1-k+k*abs(sin(t*f+p))),b*(1-k+k*abs(sin(t*f+p+.9)))]};
// lobes of an oak: narrow at the stalk, widest above the middle
const oakL=p=>t=>{if(t<.07)return[.045,.045];const e=pow(sin(PI*pow((t-.05)/.95,1.12)),.62),f=x=>e*(.50+.50*pow(abs(sin(PI*(t*4.2+x))),.62));return[f(p),f(p+.28)]};
const stalk=(c,L=.16)=>tube([V(0,0,.02),V(0,L,.03)],.016,.012,c,5);
// a shoot with needles on both sides; k: how long they are, w: how thick
function shoot(b,a,L,k,w,den,c0,c1,brown=[.30,.21,.13]){const l=curve(b,a,L,U(-.2,.2),8);tube(l,.02,.008,brown,5);const m=floor(L*den);for(let i=0;i<m;i++){const t=i/m,[p,d]=on(l,t),A0=Math.atan2(d.x,d.y);for(const s of[-1,1,0]){const A=A0+(s?s*U(.75,1.15)*(1-.45*t):U(-.6,.6)),L1=k*U(.8,1.12)*(1-.45*pow(t,4)),q=p.clone().add(V(0,0,s?U(-.02,.02):.04)),x=q.clone().add(V(sin(A)*L1,cos(A)*L1,0));if(abs(x.x)>.97||x.y>1.97||x.y<.01)continue;needle(q,V(sin(A),cos(A),s?U(-.25,.3):.5).normalize(),L1,w,mix(c0,c1,min(1,U(0,.7)+.35*t)))}}return l}
// one shoot with needles all round it, as wide as its tile; n: rows of needles, k: their length, w: thickness, lean: how far they point forward
const brush=(n,k,w,c0,c1,lean=0)=>{tube([V(0,0,0),V(0,1.75,0)],.05,.02,[.33,.23,.14]);for(let i=0;i<n;i++){const t=i/n;for(const s of[-1,-.55,.5,1]){const A=Math.sign(s)*(U(1.12,1.32)-lean*.42)*(1-.92*pow(t,4)),y=.02+1.62*t+U(0,.03),L=k*U(.85,1.08)*mix([1],[.36],t*t*t)[0]*Math.abs(s)*min(1.35,1/max(.6,abs(sin(A))))*(abs(s)<1?1.1:1),b=V(0,y,s*s<1?.06:0),x=sin(A)*L,q=min(1,.97/max(.01,abs(x)),(1.97-y)/max(.01,cos(A)*L));needle(b,V(sin(A),cos(A),abs(s)<1?.5:U(-.1,.15)).normalize(),L*q,w,mix(c0,c1,min(1,U(0,.65)+.4*t)))}}};
const FC=[[.085,.155,.075],[.29,.41,.175]];
const bunch=(n,L,W,sh,c0,c1,wood,o={})=>{const m=curve(V(0,0,0),U(-.05,.05),1.5,.15,8);tube(m,.022,.008,wood);for(let i=0;i<n;i++){const t=.12+.88*i/(n-1),[p,d]=on(m,t),s=i&1?1:-1,e=i===n-1,A=Math.atan2(d.x,d.y)+(e?0:s*U(.65,1.15)),k=L*U(.82,1.1),D=V(sin(A),cos(A),U(-.1,.35)).normalize(),q=p.clone().add(V(0,0,.02+.01*i)),x=q.clone().addScaledVector(D,k);const g=min(1,max(.45,.95/max(.01,abs(x.x)),0)),kk=k*min(g,abs(x.y)>1.95?.8:1);leaf(q,D,V(U(-.5,.5),U(-.2,.4),1).normalize(),kk,W*U(.9,1.1),mix(c0,c1,rn()),typeof sh==='function'&&sh.length===0?sh():sh,{bend:U(.2,.7),fold:.3,twist:U(-.3,.3),n:16,...o})}};
const OC=[[.13,.215,.06],[.36,.45,.155]],BC=[[.15,.25,.065],[.44,.53,.18]],JC=[[.06,.155,.05],[.24,.41,.12]],WC=[[.17,.24,.10],[.45,.52,.25]];
const mid=(c,k)=>mix(c[0],c[1],k);
const TILE=[
 ()=>{stalk([.35,.40,.14]);full(oakL(.1),mid(OC,.55))},
 ()=>{stalk([.35,.40,.14]);full(oakL(.42),mid(OC,.75),{fold:.3})},
 ()=>{stalk([.34,.34,.14]);full(t=>{const w=t<.06?.04:pow(1-t,.70)*min(1,pow((t-.05)*4.4,.75))*1.12,s=.90+.10*abs(sin(t*46));return[min(1,w*s),min(1,w*s)]},mid(BC,.6))},
 ()=>{stalk([.30,.38,.12]);full(oval(.80,.6),mid(JC,.55),{fold:.3})},
 ()=>{full(oval(.52),mid(JC,.8),{fold:.25})},
 ()=>full(oval(.62),mid(WC,.55),{fold:.3}),
 ()=>full(oval(.42),[.27,.37,.12],{fold:.5}),
 ()=>{tube([V(0,0,0),V(0,1.9,0)],.02,.006,[.26,.30,.11]);for(let i=0;i<19;i++){const t=(i+.3)/19;for(const s of[-1,1]){const A=s*(1.32-.5*t+U(-.05,.05)),k=.93*pow(1-t,.62)*min(1,.55+t*3)+.05;leaf(V(0,.03+1.86*t,0),V(sin(A),cos(A),U(-.1,.2)),V(0,0,1),k,.062,mix([.13,.23,.055],[.34,.47,.14],min(1,U(0,.7)+.3*t)),oval(.6),{n:6,bend:.3})}}},
 ()=>brush(92,.90,.036,...FC),
 ()=>brush(74,1.0,.028,[.095,.18,.09],[.36,.48,.20],1.0),
 ()=>{for(let i=0;i<120;i++){const x0=U(-.32,.32),L=U(.5,1.95)*(1-.4*abs(x0)),c=mix([.23,.25,.16],[.54,.57,.41],rn()),p0=U(0,6),n=12;let a=V(x0,0,0);for(let j=1;j<=n;j++){const q=V(x0*(1-.3*j/n)+.07*sin(j*.8+p0),L*j/n,0),d=q.clone().sub(a);needle(a,d.clone().normalize(),d.length()*1.3,.026*(1-.6*j/n),c);if(rn()<.6){const A=U(-1,1);needle(a,V(sin(A),cos(A),.1),U(.1,.22),.018,c)}a=q}}},
 ()=>bunch(9,.92,.29,()=>oakL(U(0,.5)),...OC,BARK),
 ()=>bunch(11,.74,.27,birchS,...BC,[.23,.14,.11]),
 ()=>bunch(8,1.02,.27,oval(.72),...JC,[.24,.24,.12]),
 ()=>bunch(15,.66,.085,oval(.62),...WC,[.33,.30,.14]),
 ()=>{const l=shoot(V(0,0,0),0,1.92,.16,.024,95,...FC);for(let i=0;i<15;i++){const [p,d]=on(l,.05+.058*i),s=i&1?1:-1,L=(1.0-.052*i)*U(.88,1.05),m=shoot(p,Math.atan2(d.x,d.y)+s*U(.75,.95),L,.13,.022,88,...FC);if(L>.5)for(let k=0;k<2;k++){const [x,e]=on(m,.35+.25*k);shoot(x,Math.atan2(e.x,e.y)+(k?1:-1)*.75,L*.4,.11,.022,80,...FC)}}}];
'''
o=tempfile.mkdtemp();open(o+'/page.html','w').write(src[:a]+tiles+src[b:])
js='''const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),D=process.argv[2],O=process.argv[3];(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>{console.error(String(e.stack||e));process.exit(1)});p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.route('http://x/**',r=>{const f=r.request().url().slice(9);r.fulfill({path:f==='three.module.js'?D+'/../node_modules/three/build/three.module.js':O+'/page.html',contentType:f.endsWith('.js')?'text/javascript':'text/html'})});await p.goto('http://x/page.html');await p.waitForFunction(()=>window.ready);for(let i=0;i<16;i++){const a=await p.evaluate(i=>bake(i),i);a.forEach((s,k)=>fs.writeFileSync(O+'/'+i+'_'+k+'.png',Buffer.from(s,'base64')))}await b.close()})()'''
open(o+'/b.js','w').write(js);subprocess.check_call(['node',o+'/b.js',D,o])
def spread(c,al):
    # the colour runs out under the holes, so that small copies keep it
    w=(al>.35).astype(np.float32);r=c*w[...,None];R=r.copy();done=w>0;H,W=al.shape
    for s in(2,4,8,16,32,64):
        z=lambda x:np.asarray(Image.fromarray(np.asarray(Image.fromarray(x.astype(np.float32)).resize((max(1,W//s),max(1,H//s)),Image.BOX))).resize((W,H),Image.BILINEAR))
        q=z(w);n=(~done)&(q>.02)
        for k in range(3):R[...,k]=np.where(n,z(r[...,k])/np.maximum(q,1e-3),R[...,k])
        done|=n
    return np.where(done[...,None],R,r.sum((0,1))/w.sum())
A=[]
for i in range(16):
    im0=Image.open(f'{o}/{i}_0.png').convert('RGBA');x0,_,x1,_=im0.getchannel('A').getbbox();e=max(512-x0,x1-512)+6
    # a narrow shoot is stretched over its whole tile, so that the quads carry no empty edges; treegen.js knows the true width
    if i in(14,15):im0=im0.crop((512-e,0,512+e,1024)).resize((1024,1024),Image.LANCZOS);print('width',i,round(e/512,2))
    c=np.asarray(im0,np.float32)/255;a=c[...,3];p=c[...,:3]*a[...,None]
    z=lambda x:x.reshape(256,4,256,4).mean((1,3));al=z(a);rgb=np.dstack([z(p[...,k]) for k in range(3)])/np.maximum(al,1e-3)[...,None]
    # thin needles must not melt away in the small copies
    al=np.clip(al*(1.5 if i in(15,7) else 1.2 if i in(8,9,10) else 1.12),0,1);A.append(np.dstack([spread(rgb,al),al]));print(i,'cover %.2f'%al.mean(),np.round((rgb*al[...,None]).sum((0,1))/al.sum(),2))
im=Image.fromarray((np.clip(np.concatenate([np.concatenate(A[k:k+4],1) for k in(0,4,8,12)],0),0,1)*255+.5).astype(np.uint8),'RGBA');im.save(D+'/../tx/leaves.webp',quality=86,alpha_quality=90,method=6,exact=True)
if len(sys.argv)>1:b=Image.new('RGBA',im.size,(150,175,215,255));b.alpha_composite(im);b.convert('RGB').save(sys.argv[1],quality=90)
print(os.path.getsize(D+'/../tx/leaves.webp'))
