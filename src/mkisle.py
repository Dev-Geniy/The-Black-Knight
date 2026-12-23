import json,base64,os
d=json.load(open('isle/data.json'));T='isle/tx/';d['tx']={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(T+f,'rb').read()).decode() for f in sorted(os.listdir(T))}
open('isle/isle.js','w').write('window.ISLE='+json.dumps(d,ensure_ascii=False,separators=(',',':')));print(os.path.getsize('isle/isle.js')//1024,'KB')
