# Recorded takes from open packs (CC0, opengameart.org): python3 cc0.py DIR, where DIR holds the unpacked packs, one folder each.
# Writes ../../snd/r_c*.mp3 and the loops, adds them to free.json. Run it after free.py. Where every pack comes from: ../../snd/FREE.md
import sys,json,os,re,glob,subprocess,hashlib,numpy as np
sys.argv,D=[sys.argv[0]],sys.argv[1]
from bake import R,N,OUT,HERE,level,trim,fade,mp3,loud,lp,hp
rng=np.random.default_rng(5)
def load(f,r=1,ss=0,t=90):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(t),'-i',f,'-ac','1','-ar',str(int(R/r)),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
def auto(x,many,longest=3.4):  # as in free.py: the whole sound, or the separate cries of one recording
    w=N(.02);n=len(x)//w;e=20*np.log10(np.sqrt((x[:n*w].reshape(n,w)**2).mean(1))+1e-7);e-=e.max();on=np.where(e>(-22 if many else -38))[0]
    if not many:return[(max(0,on[0]*.02-.01),min(len(x)/R,(on[-1]+3)*.02))]
    S=[];a=b=on[0]
    for i in on[1:]:
        if i-b>7:S.append((a,b));a=i
        b=i
    S.append((a,b));return[(max(0,a*.02-.015),min(len(x)/R,b*.02+.12)) for a,b in S if b-a>3][:6]
def find(p):
    a,b=p.split('/',1);d=sorted((x for x in os.listdir(D) if x.startswith(a)),key=len)[0];l=sorted(f for f in glob.glob(f'{D}/{d}/**/*',recursive=True) if re.search(b,os.path.basename(f)) and f.lower().endswith(('.ogg','.wav','.flac','.mp3')));assert l,p;return l
# name: pack of ours, loudness, [files], how: 'one' whole sound, 'many' separate cries of one recording; pitch; longest
T={
'x_clangs':('csteel',-13,['20-sword/clash\\.[1-9]\\.ogg'],'one'),
'x_swing':('csteel',-18,['swishes/swish-[1-7]\\.wav'],'one'),
'x_shield':('csteel',-13,['75-cc0/wood_hit_0[1-3]','100-cc0-metal/wood_slam'],'one'),
'x_fallarm':('csteel',-15,['75-cc0/metal_falling_0[1-4]'],'one'),
'bowshot':('csteel',-16,['battle-sound-e/Bow\\.wav'],'one'),
'chainr':('csteel',-17,['80-cc0-rpg/^chain_0','chain-winch/Marker #[2-5]'],'one'),
'x_bark':('cbeast',-14,['dog-sounds/Dog__Dog Bark( 1| 2| 3)?\\.wav'],'many'),
'x_hgrowl':('cbeast',-16,['dog-growl/','dog-snarl/growl|snarl'],'many'),
'x_hwhine':('cbeast',-18,['dog-sounds/Sad Dog'],'many'),
'x_caw':('cbeast',-17,['crow-caw/','crow/crow_0'],'many'),
'x_flock':('cbeast',-17,['crows-singing/'],'many'),
'x_groan':('cdead',-18,['zombies-sound-pack/zombie-[1-9]\\.wav'],'one'),
'x_snarl':('cdead',-16,['zombie-skeleton/zombieYell[1-7]\\.wav'],'one'),
'x_deaddie':('cdead',-17,['zombie-skeleton/zombieDeath'],'one'),
'brute':('cbig',-11,['rpg-sound-pack/ogre[1-5]'],'one',.84),
'brute_d':('cbig',-11,['monster-or-beast-s/Dieing Beast'],'one',.85),
'ghost':('cbig',-16,['ghost-monster-voice/GhostMoan0[1-5]\\.wav'],'one',1,2.4),
'wraithw':('cbig',-14,['monster-or-beast-s/Spirit Shout','rpg-sound-pack/shade[1-4]\\.wav'],'one'),
'bones':('cbig',-17,['bones-rattle/[0-9]\\.ogg'],'rattle'),
'bonesdie':('cbig',-14,['bones-2/bones-2\\.ogg'],'one'),
'gateo':('cplace',-12,['iron-door/','100-cc0-sfx/^door_0[12]'],'one',.8),
'dooro':('cplace',-17,['door-open/DoorOpen0[1-6]\\.ogg'],'one'),
'doorc':('cplace',-15,['door-open/DoorClose0[1-6]\\.ogg'],'one'),
'x_anvil':('cplace',-14,['hammer-on-anvil/','blacksmiths/\\.wav'],'many'),
'x_chop':('cplace',-15,['woodcutting/'],'many'),
'x_treefall':('cplace',-12,['tree-chop/'],'one'),
'x_splash':('cplace',-15,['40-cc0/splash_0[1-6]','6-short/splash-0[1-3]'],'one'),
'x_rockfall':('cplace',-13,['75-cc0/rock_falling_0[1-5]'],'one'),
'x_flame':('cplace',-14,['80-cc0-rpg/spell_fire_0[1-5]'],'one'),
'x_heart':('cplace',-15,['heartbeat/slow_0\\.wav'],'one'),
'coins':('cplace',-18,['80-cc0-rpg/item_coins','sack-of-gold/'],'one'),
'x_u_page':('cplace',-22,['10-book/flip\\.[1-6]\\.ogg'],'one'),
'chest':('cplace',-15,['open-chest/'],'one'),
'cannonr':('cwar',-8,['25-cc0/cannon_0'],'one'),
'boomr':('cwar',-9,['100-cc0-sfx/^explosion','muffled/'],'one'),
'warhorn':('cwar',-12,['their-coming/theircoming_0'],'one'),
'horndark':('cwar',-11,['their-coming/theircoming3'],'one',.72),
'gust':('cplace',-18,['25-sounds/gust','swishes/swish-1[0-3]\\.wav'],'one'),
'wind':('csteel',-17,['25-sounds/woosh'],'one'),
'crackr':('cplace',-12,['75-cc0/wood_breaking_0','35-wooden/crack0[1-4]'],'one',1,2.2),
'runer':('cwar',-16,['magic-spell/magical_[1-4]'],'one')}

# beds that go round: loudness, [(file, gain, from second)], seconds
Z={'l_vnight':(-36,[('crickets-ambient/',1,2),('birdcricket/birdNight',.35,0)],14),
'l_sea':(-31,[('beach-ocean/wave_01',1,4)],18),
'l_snow':(-31,[('storm-arwen/',1,20)],18),
'l_dread':(-34,[('loopable-dungeon/',1,0)],20),
'l_cave':(-37,[('dripping-water/',1,1)],16),
'l_swamp':(-34,[('swamp-env/^swamp\\.ogg',1,3)],18),
'l_forest':(-36,[('park-amb/birds',1,3)],18),
'l_fire':(-31,[('fire-crackling/\\.ogg',1,.3)],12)}
def bed(x,s,k=1.5):n=N(s);k=N(k);a=x[:n].copy();w=np.linspace(0,1,k);a[:k]=a[:k]*np.sqrt(w)+x[n:n+k]*np.sqrt(1-w);return a
M=json.load(open(f'{HERE}/map.json'));_P={}
def made(k):  # how loud the made one is, the recorded one steps in at the same height
    if k in M['clips']:
        g,l=M['clips'][k];x=_P[g]=_P.get(g) if g in _P else load(f'{OUT}/{g}.mp3',1,0,600);return float(np.mean([loud(x[N(a):N(a+d)]) for a,d in l]))
    if k in M['loops']:x=load(f'{OUT}/{k}.mp3');return float(10*np.log10((x*x).mean()))
J=json.load(open(f'{HERE}/free.json'))
for k in [k for k,v in J['clips'].items() if v[0].startswith('r_c')]:del J['clips'][k]
P={};SRC={};rep=[]
for k,(g,db,fs,how,*o) in T.items():
    m=made(k[2:]) if k.startswith('x_') else None;db=m if m else db;r=o[0] if o else 1;l=[];F=[f for p in fs for f in find(p)];SRC[k]=sorted({f[len(D):].strip('/').split('/')[0] for f in F})
    if how=='rattle':  # single clicks are thrown together into a walk of dry bones
        W=[load(f) for f in F];F=[]
        for q in range(5):
            y=np.zeros(N(1.1));t=.02
            while t<.75:v=W[rng.integers(len(W))];v=v/max(abs(v).max(),1e-6)*rng.uniform(.35,1);a=N(t);v=v[:len(y)-a];y[a:a+len(v)]+=v;t+=rng.uniform(.05,.16)
            y=fade(level(trim(y),db),.003,.1);p=P.setdefault('r_'+g,[N(.1),[np.zeros(N(.1))]]);l.append([round(p[0]/R,3),round(len(y)/R,3)]);p[0]+=len(y)+N(.09);p[1]+=[y,np.zeros(N(.09))]
    for f in F:
        x=load(f,r,0,12);x=x/max(abs(x).max(),1e-6)*.6
        for a,b in auto(x,how=='many'):
            b=min(b,a+(o[1] if len(o)>1 else 4.5 if how=='one' else 2.5));y=x[N(a):N(b)]
            if len(y)<N(.05):continue
            y=fade(level(trim(y),db),.003,min(.4,(b-a)*.25));p=P.setdefault('r_'+g,[N(.1),[np.zeros(N(.1))]]);l.append([round(p[0]/R,3),round(len(y)/R,3)]);p[0]+=len(y)+N(.09);p[1]+=[y,np.zeros(N(.09))]
    J['clips'][k]=['r_'+g,l];rep.append((k,round(db,1),len(l),[q[1] for q in l][:8]))
# the horde far behind the wall: many voices over each other, dull with the distance
V=[load(f) for p in('zombies-sound-pack/zombie-1?[0-9]\\.wav','zombie-noises/zombienoise') for f in find(p)];l=[];p=P['r_cdead'];SRC['hordef']=['zombies-sound-pack','zombie-noises-and-moans']
for q in range(3):
    n=N(5.5);y=np.zeros(n+N(4))
    for i in range(46):v=V[rng.integers(len(V))];v=v[:N(3)]/max(abs(v).max(),1e-6);a=rng.integers(0,n-N(1));y[a:a+len(v)]+=v*rng.uniform(.3,1)
    y=lp(y[:n],rng.uniform(900,1300))*np.sin(np.linspace(0,np.pi,n))**.6;y=level(y,-16);l.append([round(p[0]/R,3),round(len(y)/R,3)]);p[0]+=len(y)+N(.09);p[1]+=[y,np.zeros(N(.09))]
J['clips']['hordef']=['r_cdead',l]
for g,(_,l) in P.items():mp3(g,np.concatenate(l),72)
for k,(db,fs,s) in Z.items():
    m=made(k);db=m if m else db;y=0
    for p,v,a in fs:
        f=find(p)[0];x=load(f,1,a,s+2);x=x if len(x)>N(3) else load(f);x=x/(np.sqrt((x*x).mean())+1e-9)
        while len(x)<N(s+1.6):x=np.r_[x,x]
        y=y+bed(x,s)*v;SRC.setdefault(k,[]).append(f[len(D):].strip('/').split('/')[0])
    y=hp(y,30);y*=10**((db-10*np.log10((y*y).mean()))/20);pk=abs(y).max();y=np.tanh(y/.7)*.7 if pk>.7 else y;e=N(.12);mp3(k,np.concatenate([y[-e:],y,y[:e]]),56);J['loops'][k]=[.12,round(len(y)/R,3)];rep.append((k,round(db,1),s,round(pk,2)))
fl=sorted({v[0] for v in J['clips'].values()}|set(J['loops']));J['v']=hashlib.md5(b''.join(open(f'{OUT}/{f}.mp3','rb').read() for f in fl)).hexdigest()[:8]
json.dump(J,open(f'{HERE}/free.json','w'),separators=(',',':'));json.dump(SRC,open('/tmp/cc0src.json','w'))
for r in rep:print(*r)
