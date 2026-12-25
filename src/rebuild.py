# puts the game together again without touching sounds and pictures: python3 src/rebuild.py
# the bundle of src/game.js, the king (foes/king.json), the enemies (foes/foes.json) and the pictures changed in tx/ go into game.js; the version and the size go into game.html
import subprocess,hashlib,re,os,base64,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=R+'/src/';rd=lambda p:open(p,encoding='utf-8').read()
b=subprocess.check_output(['npx','esbuild','game.js','--bundle','--minify','--format=iife','--log-level=error'],cwd=S,text=True);s=rd(R+'/game.js')
def put(a,z,new):
    global s
    i=s.find(a);assert i>=0 and s.count(a)==1,a;i+=len(a);j=s.find(z,i);assert j>i,z;s=s[:i]+new+s[j:]
put('await nap();\ntry{','\n}catch(e){if(B.fail)',b.replace('</script','<\\/script'));put('window.KHERO=',';window.FOES=',rd(S+'foes/king.json'));put('window.FOES=',';(async()=>{',rd(S+'foes/foes.json'))
put('const T=',',X=window.TX={}',json.dumps({f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(S+'tx/'+f,'rb').read()).decode() for f in sorted(os.listdir(S+'tx')) if f.endswith('.webp')}))
raw=s.encode();open(R+'/game.js','wb').write(raw);v=hashlib.md5(raw).hexdigest()[:10];h=rd(R+'/game.html');h,n=re.subn(r"const V='[0-9a-f]{10}',ALL=\d+","const V='%s',ALL=%d"%(v,len(raw)),h);assert n==1;open(R+'/game.html','w',encoding='utf-8').write(h);print('game.js',len(raw),v)
