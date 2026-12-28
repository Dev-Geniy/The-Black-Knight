// ===== recordings of the lines of the story. They lie apart in voice/ and come one by one, when a line is on the screen.
// voice/have.json: which recordings exist and how long they are; voice/lines.json: the text on the screen -> its recordings, in order
const key=t=>String(t).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,'');
let ac=null,have=null,lines=null;const B=new Map(),J=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
export function initVoice(a){if(ac)return;ac=a;J('voice/have.json').then(h=>{if(!Object.keys(h).length)return;J('voice/lines.json').then(l=>{lines={};for(const k in l)lines[key(k)]=l[k];have=h})})}
const names=t=>{const l=have&&lines[key(t)];return l&&l.every(n=>have[n])?l:null};
// the narrator is heard dry, with no echo of the hall; '-dry' in the address tells the browser that these are new recordings of the same length
export const told=n=>/^tale_/.test(n);
const one=n=>B.get(n)||(B.set(n,fetch('voice/'+n+'.mp3?v='+have[n]+(told(n)?'-dry':'')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,q)=>{const p=ac.decodeAudioData(b,y,q);p&&p.catch&&p.catch(()=>{})})).catch(()=>{B.delete(n);return null})),B.size>30&&B.delete(B.keys().next().value),B.get(n));
export const voiceLen=t=>{const l=names(t);return l?l.reduce((s,n)=>s+have[n]+.28,0):0};
// the next line of a talk is fetched while this one still sounds
export const voiceSoon=t=>{const l=names(t);l&&l.forEach(one)};
export function voiceOf(t,go){const l=names(t);if(l)Promise.all(l.map(one)).then(L=>L.every(Boolean)&&go(L,l))}
// one recording by its own name, null when there is none
export const clip=n=>have&&have[n]?one(n):Promise.resolve(null);
