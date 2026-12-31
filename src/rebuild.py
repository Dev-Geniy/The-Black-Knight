# puts the game together again without touching sounds and pictures: python3 src/rebuild.py
# the game lies in two files. data.js: the sounds (window.SND), the king (foes/king.json), the enemies (foes/foes.json) and the pictures of tx/ (window.TXD).
# game.js: the code of src/game.js and the start. A change of code changes only game.js, so players download the big data.js again only when the data changes.
# the versions and the sizes of both go into game.html, and the prefetch of index.html follows them
import subprocess,hashlib,re,os,base64,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=R+'/src/';rd=lambda p:open(p,encoding='utf-8').read()
CUT=';(async()=>{';TX='const T=window.TXD;window.TXD=null;const X=window.TX={}';TX0='const T=window.TXD,X=window.TX={}'# the pictures are let go of once read; TX0 the older form
# the whole game as one text, as it was before the split: data, then the code
def whole():
    if not os.path.exists(R+'/data.js'):return rd(R+'/game.js')
    d=rd(R+'/data.js');head,tj=d.rsplit(';window.TXD=',1);tj=tj.rstrip(';\n');c=rd(R+'/game.js')
    t=TX if TX in c else TX0;assert c.count(t)==1;return head+';'+c.replace(t,'const T='+tj+',X=window.TX={}')
b=subprocess.check_output(['npx','esbuild','game.js','--bundle','--minify','--format=iife','--log-level=error'],cwd=S,text=True);s=whole()
def put(a,z,new):
    global s
    i=s.find(a);assert i>=0 and s.count(a)==1,a;i+=len(a);j=s.find(z,i);assert j>i,z;s=s[:i]+new+s[j:]
put('await nap();\ntry{','\n}catch(e){if(B.fail)',b.replace('</script','<\\/script'));put('window.KHERO=',';window.FOES=',rd(S+'foes/king.json'));put('window.FOES=',CUT,rd(S+'foes/foes.json'))
put('const T=',',X=window.TX={}',json.dumps({f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(S+'tx/'+f,'rb').read()).decode() for f in sorted(os.listdir(S+'tx')) if f.endswith('.webp')}))
# split: everything before the start is data, the pictures go with it
k=s.find(CUT);assert k>0 and s.count(CUT)==1;t=s.find('const T=',k);u=s.find(',X=window.TX={}',t);assert k<t<u
data=(s[:k]+';window.TXD='+s[t+8:u]+';').encode();code=(s[k+1:t]+TX+s[u+len(',X=window.TX={}'):]).encode()
ver=lambda r:hashlib.md5(r).hexdigest()[:10];v,dv=ver(code),ver(data)
open(R+'/game.js','wb').write(code);open(R+'/data.js','wb').write(data)
h=rd(R+'/game.html');h,n=re.subn(r"const V='[0-9a-f]{10}',ALL=\d+(,DV='[0-9a-f]{10}',DALL=\d+)?","const V='%s',ALL=%d,DV='%s',DALL=%d"%(v,len(code),dv,len(data)),h);assert n==1;open(R+'/game.html','w',encoding='utf-8').write(h)
i=rd(R+'/index.html');i,n=re.subn(r"add\('(?:data|game)\.js\?v=[0-9a-f]{10}','fetch'\)(;add\('game\.js\?v=[0-9a-f]{10}','fetch'\))?","add('data.js?v=%s','fetch');add('game.js?v=%s','fetch')"%(dv,v),i);assert n==1;open(R+'/index.html','w',encoding='utf-8').write(i)
open(R+'/ver.txt','w').write(v+' '+dv+'\n')# asked by game.html at the start: an old page kept by the browser loads itself anew
print('game.js',len(code),v,'data.js',len(data),dv)
