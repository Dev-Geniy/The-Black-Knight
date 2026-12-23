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
js='(async()=>{const T='+json.dumps(tx)+',X=window.TX={};await Promise.all(Object.keys(T).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{X[k]=i;r()};i.onerror=()=>r();i.src=T[k]})));\n'+js+'\n})()'
h=open('t.html').read().replace('/*FONT*/',font).replace('/*THEME*/',theme).replace('/*PREV*/[]',prev).replace('/*SND*/{}',json.dumps(snd)).replace('/*JS*/',js.replace('</script','<\\/script'))
i=h.index('<script>window.PREV=');open('../game.html','w').write(h[:i]+'<script src="config.js"></script>'+h[i:]);print(len(h)//1024,'KB')
