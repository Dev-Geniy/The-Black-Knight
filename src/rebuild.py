# puts the game together again without touching sounds and pictures: python3 src/rebuild.py
# the code is game.js. Everything heavy (sounds, bodies, pictures) lies in data/, every thing in a file of its own with the print of its content in the name: core (what the main menu needs),
# ninja, lady, consort, snd, f_NAME (a body from foes/foes.json). The list of them stands in game.html (PARTS), the page fetches them (window.PART) and keeps them in the browser.
# data.js holds the same things in one piece, as it was before: for a page opened from the disk and for a browser that cannot read the parts. Nobody else downloads it.
# the versions and the sizes go into game.html, and the prefetch of index.html follows them
import subprocess,hashlib,re,os,base64,json,zlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=R+'/src/';rd=lambda p:open(p,encoding='utf-8').read();js=lambda p:json.loads(rd(p));D=R+'/data/'
TX='const T=window.TXD;window.TXD=null;const X=window.TX={}'# the pictures are let go of once read
b=subprocess.check_output(['node','esb.mjs'],cwd=S,text=True)
# ---- the code: the start that stands around it is taken from the old game.js
s=rd(R+'/game.js')
def put(a,z,new):
    global s
    i=s.find(a);assert i>=0 and s.count(a)==1,a;i+=len(a);j=s.find(z,i);assert j>i,z;s=s[:i]+new+s[j:]
put('await nap();\ntry{','\n}catch(e){if(B.fail)',b.replace('</script','<\\/script'));assert s.count(TX)==1;code=s.encode()
# ---- the data. The sounds live in data.js alone
old=rd(R+'/data.js');i=old.find('window.SND=')+len('window.SND=');snd,_=json.JSONDecoder().raw_decode(old[i:i+20000000])
foes,king,props=js(S+'foes/foes.json'),js(S+'foes/king.json'),js(S+'foes/props.json')
tx={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(S+'tx/'+f,'rb').read()).decode() for f in sorted(os.listdir(S+'tx')) if f.endswith('.webp')}
HEAVY=json.loads(re.search(r"HEAVY=(\[.*?\])",rd(S+'esb.mjs')).group(1).replace("'",'"'))
kits={n:{k:v for k,v in js(S+f'foes/{n}.json').items() if k in HEAVY} for n in('ninja','lady','consort')}
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
data=('window.PREV=[];window.SND='+J(snd)+';window.PROPS='+J(props)+';window.KHERO='+J(king)+';window.FOES='+J(foes)+';window.KITS='+J(kits)+';window.TXD='+J(tx)+';').encode()
# ---- a part: [length of z][z: length of json, json, bytes of meshes and sounds][pictures]. In the json their places are empty, refs says what belongs where: [path, kind, from, length]
B64=re.compile(r'^[A-Za-z0-9+/]+={0,2}$')
def part(o):
    o=json.loads(json.dumps(o));bins,imgs,refs=bytearray(),bytearray(),[]
    def walk(v,p):
        for k in(list(v) if isinstance(v,dict) else range(len(v))):
            x=v[k]
            if isinstance(x,(dict,list)):walk(x,p+[k])
            elif isinstance(x,str) and len(x)>60:
                if x.startswith('data:image/webp;base64,'):
                    w=base64.b64decode(x[23:])
                    if len(w)>40000:refs.append([p+[k],1,len(imgs),len(w)]);imgs.extend(w);v[k]=0
                elif k!='k' and len(x)%4==0 and B64.match(x):
                    w=base64.b64decode(x);refs.append([p+[k],0,len(bins),len(w)]);bins.extend(w+b'\0'*(-len(w)%4));v[k]=0
    walk(o,[]);h=json.dumps({'o':o,'refs':refs},ensure_ascii=False,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    z=zlib.compress(len(h).to_bytes(4,'little')+h+bytes(bins),9);return len(z).to_bytes(4,'little')+z+bytes(imgs)
P={'core':{'TXD':tx,'PROPS':props,'KHERO':king,'ninja':kits['ninja']},'lady':kits['lady'],'consort':kits['consort'],'snd':snd,**{'f_'+n:d for n,d in foes.items()}}
ver=lambda r:hashlib.sha256(r).hexdigest()[:10];os.makedirs(D,exist_ok=True);L={};files=set()
for n,o in P.items():
    r=part(o);h=ver(r);f=f'{n}-{h}.bin';L[n]=[h,len(r)];files.add(f)
    if not os.path.exists(D+f):open(D+f,'wb').write(r)
# the files of the release that is live now stay one release longer: somebody may be playing it and ask for a body later
m=re.search(r'PARTS=(\{.*?\});',subprocess.run(['git','show','HEAD:game.html'],cwd=R,capture_output=True,text=True).stdout);files|={f'{n}-{q[0]}.bin' for n,q in(json.loads(m.group(1)) if m else {}).items() if n not in('isle','king_hd')}
for f in os.listdir(D):
    if f not in files:os.remove(D+f)
v,dv=ver(code),ver(data)
open(R+'/game.js','wb').write(code);open(R+'/data.js','wb').write(data);isle=open(R+'/isle.js','rb').read();hd=open(R+'/king_hd.bin','rb').read()
h=rd(R+'/game.html')
def sub(p,new):
    global h
    h,n=re.subn(p,lambda _:new,h);assert n==1,p
sub(r"const V='[0-9a-f]{10}',ALL=\d+,DV='[0-9a-f]{10}',DALL=\d+","const V='%s',ALL=%d,DV='%s',DALL=%d"%(v,len(code),dv,len(data)))
L['isle']=[ver(isle),len(isle)];L['king_hd']=[ver(hd),len(hd)];sub(r"PARTS=\{.*?\};",'PARTS='+J(L)+';');sub(r"window\.ISLEV='[0-9a-f]{10}';window\.ISLEN=\d+;","window.ISLEV='%s';window.ISLEN=%d;"%(ver(isle),len(isle)))
open(R+'/game.html','w',encoding='utf-8').write(h)
i=rd(R+'/index.html');i,n=re.subn(r"add\('[^']*','fetch'\);add\('game\.js\?v=[0-9a-f]{10}','fetch'\)","add('data/core-%s.bin','fetch');add('game.js?v=%s','fetch')"%(L['core'][0],v),i);assert n==1;open(R+'/index.html','w',encoding='utf-8').write(i)
open(R+'/ver.txt','w').write(v+' '+dv+'\n')# asked by game.html at the start: an old page kept by the browser loads itself anew
g=lambda f:sum(q[1] for n,q in L.items() if f(n) and n in P)/1e6
print('game.js',len(code),v,'data.js',len(data),dv,'| core %.1f, other parts %.1f MB in %d files'%(g(lambda n:n=='core'),g(lambda n:n!='core'),len(P)-1))
