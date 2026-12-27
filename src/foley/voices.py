# after new recordings are put into voice/: python3 src/foley/voices.py
# writes voice/have.json (which recordings exist, their length) and says which texts of voice/lines.json are no longer in the game
import json,os,subprocess,re,sys
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=os.path.join(os.path.dirname(S),'voice')
key=lambda t:re.sub(r'[^a-zа-я0-9]+','',t.lower().replace('ё','е'))
have={f[:-4]:round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{V}/{f}'])),2) for f in sorted(os.listdir(V)) if f.endswith('.mp3')}
json.dump(have,open(f'{V}/have.json','w'),separators=(',',':'))
L=json.load(open(f'{V}/lines.json',encoding='utf-8'));src=key(''.join(open(f'{S}/{f}',encoding='utf-8').read() for f in sorted(os.listdir(S)) if f.endswith('.js') and not f.endswith('data.js')))
lost=[k for k in L if key(k) not in src];known={n for v in L.values() for n in v}|set(re.findall(r'she_\d{3}',open(S+'/sound.js',encoding='utf-8').read()))|{n for n in have if n.startswith('she_p')}
print(len(L),'texts,',len(known),'recordings expected,',len(have),'exist; unknown files:',[n for n in have if n not in known])
print(len(lost),'texts not found word for word in src (text changed, or a name or number is put in by the code):');[print(' ',L[k],k) for k in lost]
