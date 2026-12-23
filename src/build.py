import re,subprocess,base64,json,os
js=subprocess.check_output(['npx','esbuild','game.js','--bundle','--minify','--format=iife'],text=True)
f=lambda n:base64.b64encode(open(f'node_modules/@fontsource/russo-one/files/russo-one-{n}-400-normal.woff2','rb').read()).decode()
font=''.join('@font-face{font-family:"Russo One";src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}'%(f(n),r) for n,r in[('cyrillic','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('latin','U+0000-00FF,U+2000-206F')])
U={'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','latin':'U+0000-00FF,U+2000-206F'}
font=''.join('@font-face{font-family:"%s";font-weight:%s;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}'%(fam,w,base64.b64encode(open(f'node_modules/@fontsource/{k}/files/{k}-{n}-{w}-normal.woff2','rb').read()).decode(),U[n]) for fam,k,ws,ns in[('Forum','forum',[400],['cyrillic','latin']),('Philosopher','philosopher',[400,700],['cyrillic','latin']),('Pirata One','pirata-one',[400],['latin'])] for w in ws for n in ns)
theme=re.sub(r'(\d\.\d)00\b',r'\1',open('theme.css').read())
prev=open('prev.json').read() if os.path.exists('prev.json') else '[]'
snd={f[:-4]:base64.b64encode(open('au/out/'+f,'rb').read()).decode() for f in sorted(os.listdir('au/out'))} if os.path.isdir('au/out') else {}
tx={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open('tx/'+f,'rb').read()).decode() for f in sorted(os.listdir('tx')) if f.endswith('.webp')}
js='window.PROPS='+open('foes/props.json').read()+';window.KHERO='+open('foes/king.json').read()+';window.FOES='+open('foes/foes.json').read()+';(async()=>{const B=window.BOOT||(()=>{}),nap=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30)));B(.72,"Король надевает доспехи");const T='+json.dumps(tx)+',X=window.TX={},K=Object.keys(T);let n=0;await Promise.all(K.map(k=>new Promise(r=>{const i=new Image(),e=()=>{B(.72+.1*++n/K.length);r()};i.onload=()=>{X[k]=i;e()};i.onerror=e;i.src=T[k]})));B.calm&&B.calm();B(.87,"Поднимаются стены замка",4500);await nap();\ntry{'+js+'\n}catch(e){if(B.fail)B.fail(/webgl/i.test(e.message)?"Браузер не может показать 3D. Включи аппаратное ускорение в настройках браузера или открой игру в другом браузере.":"Игра не смогла запуститься. Обнови страницу.");throw e}\nawait nap();if(window.DRESS)await window.DRESS(nap,v=>B(.88+.05*v,"Мёртвые встают из земли"));if(window.WARM)await window.WARM((v,t)=>B(.93+.06*v,t));if(B.done)B.done()})()'
b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
boot=open('boot.html').read().replace('/*KING*/',b64('boot_king.webp')).replace('/*HOT*/',b64('boot_hot.webp')).replace('/*GLOW*/',b64('boot_glow.webp'))
h=open('t.html').read().replace('<html lang="ru">','<html lang="ru" style="background:#030204">',1).replace('<body>','<body>'+boot).replace('/*FONT*/',font).replace('/*THEME*/',theme).replace('/*PREV*/[]',prev).replace('/*SND*/{}',json.dumps(snd)).replace('/*JS*/',js.replace('</script','<\\/script'))
# game.html is the small page with the loading screen, game.js is everything else, isle.js is the island of the campaign
exec(open('mkisle.py').read())
import hashlib
D='..';html=h;i=html.index('<script>window.PREV=')
a,b=html[i:].split('</script><script>',1);data=a[len('<script>'):]+'\n'+b[:b.rindex('</script>')];ver=hashlib.sha256(data.encode()).hexdigest()[:10];size=len(data.encode())
open(D+'/game.js','w').write(data)
idat=open('isle/isle.js','rb').read();iv=hashlib.sha256(idat).hexdigest()[:10];isz=len(idat);open(D+'/isle.js','wb').write(idat)
load='''<script>
// the game itself is one big file: it is fetched here, so that the progress is real
window.ISLEV='%s';window.ISLEN=%d;
(async()=>{const V='%s',ALL=%d,add=(src,on)=>new Promise((r,x)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=x;document.body.appendChild(s)}),wait=ms=>new Promise(r=>setTimeout(r,ms));
const cfg=add('config.js?v='+Math.floor(Date.now()/3e5)).catch(()=>{});
const names=[[.08,'Меч входит в горн'],[.3,'Огонь лижет сталь'],[.52,'Руны пробуждаются']];
// a silent line for 20 seconds counts as a break
const soon=(p,c)=>{let t;return Promise.race([p,new Promise((_,x)=>t=setTimeout(()=>{c.abort();x(Error('silent'))},20000))]).finally(()=>clearTimeout(t))};
async function bring(){const c=new AbortController(),r=await soon(fetch('game.js?v='+V,{signal:c.signal}),c);if(!r.ok)throw Error(r.status);const d=r.body.getReader(),l=[];let n=0;for(;;){const {done,value}=await soon(d.read(),c);if(done)break;l.push(value);n+=value.length;const p=.04+.67*Math.min(1,n/ALL);BOOT(p,(names.filter(q=>q[0]<=p).pop()||[])[1]);BOOT.net(n,ALL)}if(n<ALL)throw Error('short');return new Blob(l,{type:'text/javascript'})}
let blob;if(location.protocol!=='file:')for(let i=0;i<3&&!blob;i++)try{blob=await bring()}catch(e){console.warn(e);if(i<2){BOOT(0,'Связь прервалась, пробую снова');await wait(1500*(i+1))}}
await cfg;try{if(!blob)throw 0;const u=URL.createObjectURL(blob);await add(u);URL.revokeObjectURL(u)}
catch(e){try{await add('game.js?v='+V)}catch(x){BOOT.fail('Не удалось скачать игру. Проверь интернет и попробуй ещё раз.')}}})();
</script>'''%(iv,isz,ver,size)
# the page with the loading screen is kept tiny: its fonts and pictures are files of their own and come at once, side by side
import base64
page=html[:i]
for f in sorted(os.listdir('../fonts')):page=page.replace('data:font/woff2;base64,'+base64.b64encode(open('../fonts/'+f,'rb').read()).decode(),'fonts/'+f)
page=page.replace('unicode-range','font-display:swap;unicode-range')
for n in('king','glow','hot'):
    raw=open(f'boot_{n}.webp','rb').read();name=f'img/boot-{n}-{hashlib.sha256(raw).hexdigest()[:6]}.webp'
    for old in [f for f in os.listdir(D+'/img') if f.startswith(f'boot-{n}-')]:os.remove(D+'/img/'+old)
    open(D+'/'+name,'wb').write(raw);page=page.replace('data:image/webp;base64,'+base64.b64encode(raw).decode(),name)
    page=page.replace('<style>',f'<link rel="preload" as="image" href="{name}"><style>',1)
page=page.replace('<style>','<link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/pirata-one-latin-400-normal.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/forum-cyrillic-400-normal.woff2"><meta name="theme-color" content="#030204"><style>',1)
assert 'base64,d09G' not in page
pics=[l for l in os.listdir(D+'/img') if l.startswith('boot-')]
open(D+'/game.html','w').write(page+load+'</body></html>');print('game.html',len(page+load)//1024,'KB')
p=open('../index.html').read();open('../index.html','w').write(re.sub(r'(game\.js|config\.js)\?v=\w+',r'\1?v='+ver,p))
print(len(data)//1024,'KB')
