# Packs of recorded takes: python3 free.py DIR, where DIR holds the recordings as name.1.mp3. Writes ../../snd/r_*.mp3, l_*.mp3 and free.json.
# All of these were made with ElevenLabs (elevenlabs.io) on the free plan: non-commercial use only, see ../../snd/FREE.md
import sys,json,os,hashlib,numpy as np
sys.argv,D=[sys.argv[0]],sys.argv[1]
from bake import R,N,OUT,HERE,level,trim,fade,mp3
import subprocess
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
# cuts by ear of the machine: 'one' is the whole sound, 'many' are the separate cries of one recording; a long one is cut into parts that overlap
def auto(x,many,longest=3.4):
    w=N(.02);n=len(x)//w;e=20*np.log10(np.sqrt((x[:n*w].reshape(n,w)**2).mean(1))+1e-7);e-=e.max();on=np.where(e>(-24 if many else -36))[0]
    if not many:return[(on[0]*.02,min(n,on[-1]+2)*.02)]
    S=[];a=b=on[0]
    for i in on[1:]:
        if i-b>9:S.append((a,b));a=i
        b=i
    S.append((a,b));r=[]
    for a,b in S:
        a,b=max(0,a*.02-.02),b*.02+.1
        if b-a<.09:continue
        if b-a>longest+.6:
            k=int(np.ceil((b-a-longest)/(longest*.6)))+1;r+=[(a+(b-a-longest)*q/(k-1),a+(b-a-longest)*q/(k-1)+longest) for q in range(k)]
        else:r.append((a,b))
    return r[:6]
# name: pack, loudness, cuts of the recording in seconds
C={'trollr':('troll',-10,'troll',[(.3,3.5),(2.6,5.7),(5,8.7)]),'troll_p':('troll',-12,'troll_p',[(.5,1.4),(2.3,3.5),(4.1,5.2),(5.8,6.8)]),'troll_d':('troll',-10,'troll_d',[(.3,8.7)]),
'giantr':('giant',-10,'giant',[(1.3,4.8),(4,7.6),(6,9.6)]),'giant_p':('giant',-13,'giant_p',[(.6,1.6),(1.6,2.9)]),'giant_d':('giant',-10,'giant_d',[(0,6.7)]),
'bogr':('bog',-13,'bog',[(.7,2.2),(2.2,5.1),(5.4,7.6)]),'bog_p':('bog',-15,'bog_p',[(.4,1.2),(1.35,2.4),(4.2,5.1)]),'bog_d':('bog',-12,'bog_d',[(.5,5.8)]),
'ravr':('rav',-11,'rav',[(.55,1.5),(1.55,3)]),'rav_p':('rav',-13,'rav_p',[(.3,1.1),(1.55,2.6)]),'rav_d':('rav',-11,'rav_d',[(.4,5)]),
'sandr':('sand',-11,'sand',[(3.3,5.4),(3.7,5.4)]),'sand_p':('sand',-13,'sand_p',[(1.8,2.5)]),'sand_d':('sand',-12,'sand_d',[(.6,6)]),
'sirenr':('siren',-13,'siren',[(1.5,5.4),(3.8,7.8)]),'siren_p':('siren',-15,'siren_p',[(1,3.2),(2.4,5)]),
'rootr':('root',-11,'root',[(3.5,6.6),(5.5,8.5),(7.4,10.3)]),'root_p':('root',-13,'root_p',[(.6,1.9),(1.8,2.9),(2.7,4.2)]),'root_d':('root',-11,'root_d',[(1.5,9.5)]),'siren_d':('siren',-12,'siren_d','one'),'drake_d':('drake',-9,'drake_d','one'),
'emberr':('ember',-10,'ember',[(.5,3.7),(2.6,5.8),(4.8,8.3)]),'ember_p':('ember',-13,'ember_p',[(1.3,1.9),(1.9,3)]),'ember_d':('ember',-10,'ember_d','one'),'mothr':('moth',-11,'moth',[(.3,2.6),(2.5,5.6)]),'moth_p':('moth',-13,'moth_p',[(.9,2.2),(2.1,3.4)]),'moth_d':('moth',-12,'moth_d',[(.4,8.6)]),
'druidr':('druid',-14,'druid',[(.5,2.2),(1.9,4.4)]),
'serpr':('serp',-11,'serp',[(1.3,4.5),(3.6,6.6),(6.2,9.4)]),'serp_p':('serp',-13,'serp_p',[(1.1,2.1),(4.8,5.6)]),'serp_d':('serp',-11,'serp_d',[(.6,7.2)]),
'draker':('drake',-9,'drake',[(.4,3.6),(1.9,5.6),(4.3,7.8)]),'drake_p':('drake',-12,'drake_p',[(.8,1.9),(1.5,3.2)]),
'x_groan':('dead',-19,'groan','many'),'x_snarl':('dead',-15,'snarl',[(.35,1.1),(1.2,2.4),(2.4,3.3),(3.3,4.75)]),'x_deaddie':('dead',-17,'deaddie','many'),
'sheep':('vil',-18,'sheep',[(.3,1.9),(3.8,4.9),(5.2,7.1)])}
L={'l_fnight':(-33,'l_fnight')}
P={};M={'clips':{},'loops':{}};F={}
for k,(g,db,f,cuts) in C.items():
    x=load(f if '.' in f else f+'.1');l=[]
    if isinstance(cuts,str):cuts=auto(x,cuts=='many')
    for a,b in cuts:
        y=x[N(a):N(b)];y=fade(level(trim(y),db),.012 if a>.6 else .004,min(.5,(b-a)*.25));p=P.setdefault('r_'+g,[N(.1),[np.zeros(N(.1))]]);pad=np.zeros(N(.09));l.append([round(p[0]/R,3),round(len(y)/R,3)]);p[0]+=len(y)+len(pad);p[1]+=[y,pad]
    M['clips'][k]=['r_'+g,l];F.setdefault('r_'+g,[]).append(k)
for g,(_,l) in P.items():mp3(g,np.concatenate(l),72)
for k,(db,f) in L.items():
    x=load(f+'.1');x*=10**((db-10*np.log10((x*x).mean()))/20);e=N(.12);mp3(k,np.concatenate([x[-e:],x,x[:e]]),56);M['loops'][k]=[.12,round(len(x)/R,3)];F[k]=[k]
M['v']=hashlib.md5(b''.join(open(f'{OUT}/{f}.mp3','rb').read() for f in sorted(F))).hexdigest()[:8]
json.dump(M,open(f'{HERE}/free.json','w'),separators=(',',':'))
open(f'{OUT}/FREE.md','w').write('# Звуки с бесплатного тарифа ElevenLabs\n\nСделаны на elevenlabs.io (eleven_text_to_sound_v3) 26.12.2026 на бесплатном тарифе. Условия: только некоммерческое использование и «elevenlabs.io» в названии. Перед коммерческим использованием их нужно записать заново на платном тарифе.\n\n'+''.join(f'- `snd/{f}.mp3`: {", ".join(F[f])}\n' for f in sorted(F)))
print(M['v'],{f:os.path.getsize(f'{OUT}/{f}.mp3')//1024 for f in F})
