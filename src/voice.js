// ===== recordings of the lines of the story. They lie apart in voice/ and come one by one, when a line is on the screen.
// voice/have.json: which recordings exist and how long they are; voice/lines.json: the text on the screen -> its recordings, in order
const key=t=>String(t).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,'');
let ac=null,have=null,lines=null,inner=null,lists=null,none=false;const B=new Map(),get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}),J=u=>get(u).catch(()=>new Promise(y=>setTimeout(y,1500)).then(()=>get(u))).catch(()=>({}));
// «Имя: «слова»»: who says it and what
const SAID=/^([^«:]{2,44}):\s*«([\s\S]*)»\.?$/;
// the two lists as they were read: by the whole line, and by the words alone for a line that is written with its speaker in one place and without him in another
export function setLists(h,l){lines={};inner={};for(const k in l){lines[key(k)]=l[k];const m=SAID.exec(k),q=key(m?m[2]:k);(inner[q]||(inner[q]=[])).push([m?key(m[1]):'',l[k]])}have=h}
export function initVoice(a){if(ac)return;ac=a;lists=Promise.all([J('voice/have.json'),J('voice/lines.json')]).then(([h,l])=>{if(Object.keys(h).length)setLists(h,l);else none=true})}
export const voiceNames=t=>{if(!have)return null;let l=lines[key(t)];if(!l){const m=SAID.exec(t),w=m?key(m[1]):'',q=(inner[key(m?m[2]:t)]||[]).filter(e=>!w||!e[0]||e[0]===w);if(q.length&&q.every(e=>String(e[1])===String(q[0][1])))l=q[0][1]}return l&&l.every(n=>have[n])?l:null};
const names=voiceNames;
// may this line be heard: yes, too, while the lists are still on their way
export const voiceHas=t=>have?!!names(t):!!lists&&!none;
// the narrator is heard dry, with no echo of the hall; '-dry' in the address tells the browser that these are new recordings of the same length
export const told=n=>/^tale_/.test(n);
const whole=n=>B.get(n)||(B.set(n,fetch('voice/'+n+'.mp3?v='+have[n]+(told(n)?'-dry':'')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,q)=>{const p=ac.decodeAudioData(b,y,q);p&&p.catch&&p.catch(()=>{})})).catch(()=>{B.delete(n);return null})),B.size>40&&B.delete(B.keys().next().value),B.get(n));
// a recording that did not come is asked for once more
const one=n=>whole(n).then(b=>b||whole(n));
export const voiceLen=t=>{const l=names(t);return l?l.reduce((s,n)=>s+have[n]+.28,0):0};
// the next line of a talk is fetched while this one still sounds
export const voiceSoon=t=>{const l=names(t);l&&l.forEach(one)};
// go(buffers,names) when all of it is here, no() when there is nothing to hear
export function voiceOf(t,go,no=()=>{}){if(!have&&lists&&!none){lists.then(()=>voiceOf(t,go,no));return}const l=names(t);if(l)Promise.all(l.map(one)).then(L=>L.every(Boolean)?go(L,l):no());else no()}
// one recording by its own name, null when there is none
export const clip=n=>have&&have[n]?one(n):Promise.resolve(null);
