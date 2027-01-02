// every recording of the story, without a screen and without sound: node --experimental-default-type=module src/talk.test.mjs [list.csv]
// 1. is each recording bound to words the game still says; 2. each line is played through the real talk.js, voice.js and sound.js while the game does its worst:
// new lines, new scenes, titles, shouts of kings, a slow net; 3. a recording that was broken off, lost or laid over another one is an error
import {registerHooks} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const R=fileURLToPath(new URL('..',import.meta.url)),NO='data:text/javascript,'+encodeURIComponent('const f=()=>false;export const initFoley=f,foley=f,airStep=f,withSis=f');
registerHooks({resolve(s,c,n){return /foley\.js$|sisact\.js$/.test(s)?{url:NO,format:'module',shortCircuit:true}:n(s,c)}});
// ---- a world with its own clock
let T=0,id=0;const jobs=[];globalThis.performance={now:()=>T*1000};const realSoon=setImmediate,breathe=()=>new Promise(r=>realSoon(r));
globalThis.setTimeout=(f,ms=0)=>{jobs.push({at:T+ms/1000,f,id:++id});return id};globalThis.clearTimeout=i=>{const k=jobs.findIndex(j=>j.id===i);if(k>=0)jobs.splice(k,1)};globalThis.window={};globalThis.localStorage={getItem:()=>null,setItem(){}};
const have=JSON.parse(fs.readFileSync(R+'voice/have.json')),lines=JSON.parse(fs.readFileSync(R+'voice/lines.json'));
let slow=()=>.05,heard=[];const wait=(s,v)=>new Promise(y=>setTimeout(()=>y(v),s*1000));
globalThis.fetch=u=>{const m=/^voice\/([^.]+)\.(json|mp3)/.exec(u);return wait(slow(),{ok:true,json:async()=>m[1]==='have'?have:lines,arrayBuffer:async()=>m[1]})};
const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({gain:P(),pan:P(),threshold:P(),knee:P(),ratio:P(),attack:P(),release:P(),frequency:P(),Q:P(),playbackRate:P(),connect(n){return n}});
class AC{state='running';sampleRate=8;destination={};get currentTime(){return T}createGain(){return node()}createDynamicsCompressor(){return node()}createConvolver(){return node()}createStereoPanner(){return node()}createBiquadFilter(){return node()}createOscillator(){return{...node(),start(){},stop(){}}}
 createBuffer(c,n,r){return{numberOfChannels:c,length:n,sampleRate:r,duration:n/r,getChannelData:()=>new Float32Array(n)}}
 decodeAudioData(n,y){y({name:n,duration:have[n],numberOfChannels:1,length:have[n]*8|0,sampleRate:8,getChannelData(){return new Float32Array(this.length)}})}
 createBufferSource(){const s={...node(),start(at=T){s.at=at;s.to=at+(s.buffer.duration||1);if(s.buffer.name){heard.push(s);setTimeout(()=>s.onended&&s.onended(),(s.to-T)*1000)}},stop(t=T){if(s.to!==undefined&&t<s.to-.01)s.broken=t}};return s}}
const {setLists,voiceNames,voiceSoon}=await import('./voice.js'),SND=await import('./sound.js'),{makeTalk}=await import('./talk.js');
// ---- 1. the words
setLists(have,lines);const key=t=>String(t).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,''),SAID=/^([^«:]{2,44}):\s*«([\s\S]*)»\.?$/,src=Object.fromEntries(fs.readdirSync(R+'src').filter(f=>/\.js$/.test(f)&&!/^(sound|test)\.js$/.test(f)).map(f=>[f,key(fs.readFileSync(R+'src/'+f,'utf8'))]));
const rows=[],whole=Object.keys(lines).filter(t=>lines[t].every(n=>have[n]));for(const t of whole){const m=SAID.exec(t),k=key(t),q=m&&key(m[2]),f=Object.keys(src).find(f=>src[f].includes(k))||q&&Object.keys(src).find(f=>src[f].includes(q));rows.push({t,f:f||'',n:voiceNames(t)})}
const lost=rows.filter(r=>!r.f);
// the tables of the talks: [who, words] becomes «Имя: «слова»» on the screen, and that has to find its recording whenever the words alone have one
const NAME={ulf:'Ульф',gunnar:'Гуннар',torstein:'Торстейн',tora:'Тора',hakon:'Хакон',arne:'Арне',solveig:'Сольвейг',astrid:'Астрид',kari:'Кари',brand:'Бранд',ingrid:'Ингрид',eyvind:'Эйвинд',signe:'Сигне',bjorn:'Бьорн',halli:'Халли',frida:'Фрида',eirik:'Эйрик',asne:'Асне',liv:'Лив',sven:'Свен',orm:'Орм',tord:'Торд',leif:'Лейф',vigi:'Вигги',roald:'Роальд',velgar:'Вельгар'};
const by={};for(const t of whole){const m=SAID.exec(t);(by[key(m?m[2]:t)]||(by[key(m?m[2]:t)]=[])).push(t)}
const said=new Set,S0={days:{prom:{}},folk:{gone:[]},morn:{},road:{},woes:{},hell:{}};const walk=(v,d=0)=>{if(d>9||!v)return;if(typeof v==='function'){for(const s of[S0]){try{walk(v(s),d+1)}catch(e){}}return}if(Array.isArray(v)&&typeof v[0]==='string'&&(NAME[v[0]]||v[0]==='')&&typeof v[1]==='string')said.add(v[0]?`${NAME[v[0]]}: «${v[1]}»`:v[1]);if(typeof v==='object')for(const k in v)walk(v[k],d+1)};
for(const f of['daytalk','dawntalk','act4talk','act8talk','woetalk'])walk({...await import('./'+f+'.js')});
const odd=[...said].filter(t=>!voiceNames(t)&&by[key((SAID.exec(t)||[])[2]||t)]);
// ---- 2. the sound
const S={};SND.initSound(new AC,{muted:()=>false,voice:()=>true,sub(){}});const TK=makeTalk({S,show(){},hide(){},voice:{has:SND.sayable,play:SND.speak,sounding:SND.telling,stop:SND.unspeak,soon:voiceSoon}});
const DT=1/20;async function run(sec,each){for(let n=Math.ceil(sec/DT);n-->0;){T+=DT;for(;;){let k=-1;for(let i=0;i<jobs.length;i++)if(jobs[i].at<=T&&(k<0||jobs[i].at<jobs[k].at))k=i;if(k<0)break;const j=jobs.splice(k,1)[0];j.f();await breathe()}await breathe();SND.voiceStep();TK.step(DT);if(each&&each()===false)return true}return false}
await run(1);const err=[];
// what came out for each line of a batch: every recording of it from its first second to its last, in order, and nothing over it
function judge(batch,name){const H=heard.slice().sort((a,b)=>a.at-b.at);for(const t of batch){const l=voiceNames(t),h=l.map(n=>H.find(s=>s.buffer.name===n));const st=h.some(s=>!s)?'не прозвучала':h.some(s=>s.broken)?'оборвана':'целиком';if(st!=='целиком')err.push([name,st,t]);res[t]=res[t]&&res[t]!=='целиком'?res[t]:st}
 for(let i=1;i<H.length;i++)if(!H[i-1].merc&&!H[i].merc&&H[i].at<H[i-1].to-.02&&!H[i-1].broken)err.push([name,'поверх другой',H[i].buffer.name+' / '+H[i-1].buffer.name])}
const res={},rnd=(a,b)=>a+Math.random()*(b-a),idle=()=>run(400,()=>TK.on||SND.telling()?undefined:false),B=14,used=new Set,pool=whole.filter(t=>{const k=String(voiceNames(t));if(used.has(k))return false;used.add(k);return true});
const MODES={'подряд':async b=>{TK.talk(...b)},
 'новая реплика посреди старой':async b=>{for(const t of b){TK.talk(t);await run(rnd(.1,2.5))}},
 'новая сцена, заставки и крики':async b=>{for(const t of b){TK.talk(t);await run(rnd(.1,1.5));const r=Math.random();if(r<.3)TK.talk();else if(r<.5)TK.aside('Раз. По железу.');else if(r<.7)SND.mercSay('Мост мой. Остров мой. Ты еда.','Король-Тролль',1,0,false);else if(r<.8)TK.talk('Эта строка без записи.');await run(rnd(0,1))}},
 'медленная сеть':async b=>{slow=()=>rnd(.3,4);for(const t of b){TK.talk(t);await run(rnd(.1,2))}}};
const quick=process.argv.includes('--quick'),names=Object.keys(MODES);let bi=0;
for(let i=0;i<pool.length;i+=B){const b=pool.slice(i,i+B),L=quick?[names[bi++%4]]:names;for(const m of L){heard=[];slow=()=>.05;await MODES[m](b);if(!await idle())err.push([m,'не кончилась очередь',b[0]]);judge(b,m);TK.cut();await run(.5)}}
for(const t of whole)if(!res[t]){const k=String(voiceNames(t)),o=pool.find(p=>String(voiceNames(p))===k);res[t]=res[o]}
const ok=rows.filter(r=>r.f&&res[r.t]==='целиком').length;
console.log(`реплик с записью ${whole.length}: в игре и целиком ${ok}, нет в игре ${lost.length}, другой говорящий ${odd.length}, ошибок звука ${err.length}`);for(const r of lost)console.log('нет в игре:',r.n,r.t);for(const t of odd)console.log('не тот говорящий:',t,'|',by[key((SAID.exec(t)||[])[2]||t)][0]);for(const e of err.slice(0,20))console.log(...e);
const out=process.argv.find(a=>/\.csv$/.test(a));if(out)fs.writeFileSync(out,'\ufeffЗаписи;Секунд;Где в игре;Звучит;Слова\n'+rows.map(r=>[r.n.join(' + '),r.n.reduce((s,n)=>s+have[n],0).toFixed(1),r.f||'нет',r.f?res[r.t]:'не вызывается',`"${r.t.replace(/"/g,'""')}"`].join(';')).join('\n'));
process.exit(err.length||odd.length?1:0);
