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
js='(async()=>{const B=window.BOOT||(()=>{}),nap=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30)));B(.72,"Король надевает доспехи");const T='+json.dumps(tx)+',X=window.TX={},K=Object.keys(T);let n=0;await Promise.all(K.map(k=>new Promise(r=>{const i=new Image(),e=()=>{B(.72+.1*++n/K.length);r()};i.onload=()=>{X[k]=i;e()};i.onerror=e;i.src=T[k]})));B(.83,"Поднимаются стены замка");await nap();\ntry{'+js+'\n}catch(e){if(B.fail)B.fail(/webgl/i.test(e.message)?"Браузер не может показать 3D. Включи аппаратное ускорение в настройках браузера или открой игру в другом браузере.":"Игра не смогла запуститься. Обнови страницу.");throw e}\nawait nap();if(window.WARM)await window.WARM((v,t)=>B(.88+.11*v,t));if(B.done)B.done()})()'
b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
boot=open('boot.html').read().replace('/*KING*/',b64('boot_king.webp')).replace('/*HOT*/',b64('boot_hot.webp'))
h=open('t.html').read().replace('<body>','<body>'+boot).replace('/*FONT*/',font).replace('/*THEME*/',theme).replace('/*PREV*/[]',prev).replace('/*SND*/{}',json.dumps(snd)).replace('/*JS*/',js.replace('</script','<\\/script'))
# game.html is the small page with the loading screen, game.js is everything else
import hashlib
html=h;i=html.index('<script>window.PREV=')
a,b=html[i:].split('</script><script>',1);data=a[len('<script>'):]+'\n'+b[:b.rindex('</script>')];ver=hashlib.sha256(data.encode()).hexdigest()[:10];size=len(data.encode())
open('../game.js','w').write(data)
load='''<script>
// the game itself is one big file: it is fetched here, so that the progress is real
(async()=>{const V='%s',ALL=%d,add=(src,on)=>new Promise((r,x)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=x;document.body.appendChild(s)});
try{await add('config.js?v='+Math.floor(Date.now()/3e5))}catch(e){}
const names=[[.08,'Меч входит в горн'],[.3,'Огонь лижет сталь'],[.52,'Руны пробуждаются']];
try{if(location.protocol==='file:')throw 0;const r=await fetch('game.js?v='+V);if(!r.ok)throw Error(r.status);const d=r.body.getReader(),l=[];let n=0;for(;;){const {done,value}=await d.read();if(done)break;l.push(value);n+=value.length;const p=.04+.67*Math.min(1,n/ALL);BOOT(p,(names.filter(q=>q[0]<=p).pop()||names[0])[1])}const u=URL.createObjectURL(new Blob(l,{type:'text/javascript'}));await add(u);URL.revokeObjectURL(u)}
catch(e){try{await add('game.js?v='+V)}catch(x){BOOT.fail('Не удалось скачать игру. Проверь интернет и попробуй ещё раз.')}}})();
</script>'''%(ver,size)
open('../game.html','w').write(html[:i]+load+'</body></html>')
print(len(data)//1024,'KB')
