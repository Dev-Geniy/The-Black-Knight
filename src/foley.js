// ===== takes of the sounds of events: several of each, so that nothing repeats the same way. They are made by foley/bake.py,
// lie apart from the game in snd/ and come only when they are needed; until then the caller plays what it played before
import MAP from './foley/map.json';
// recorded takes (foley/free.py): until their pack is here, or where there is none, the made one sounds in their place
import REC from './foley/free.json';
const INST={trollr:'troll',giantr:'giant',bogr:'bog',ravr:'bigcaw',sandr:'sandy',sirenr:'drown',rootr:'creak',serpr:'serpent',draker:'drake',emberr:'ember',druidr:'whisper'},LOOPS={...MAP.loops,...REC.loops};
const C={...MAP.clips,...REC.clips},PK={},LP={},air={};let ac=null,out,wet,off=()=>true,room=()=>false,dir='snd/',want={},hold=null;
const get=(n,done)=>fetch(dir+n+'.mp3?v='+(n.startsWith('r_')||REC.loops[n]?REC.v:MAP.v)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n_)=>{const p=ac.decodeAudioData(b,y,n_);p&&p.catch&&p.catch(()=>{})})).then(done);
function pack(g){const p=PK[g];if(p)return p.b;if(!ac)return null;const q=PK[g]={b:null};get(g,b=>q.b=b).catch(()=>{setTimeout(()=>{if(PK[g]===q)delete PK[g]},20000)});return null}
export function initFoley(a,o){ac=a;out=o.out;wet=o.wet;off=o.off;room=o.room;pack('core')}
export const warm=(...g)=>g.forEach(pack),ready=k=>!!(C[k]&&PK[C[k][0]]&&PK[C[k][0]].b);
const last={},prev={};
// x_name, x_name2: recorded takes of a sound that was made here before; they step in as soon as their pack is loaded
const RE={};for(const k in REC.clips)if(k.startsWith('x_'))(RE[k.slice(2).replace(/\d$/,'')]??=[]).push(k);
// one take; r bends its height. False while the pack is still on its way
export function foley(k,v=.5,r=1,gap=.04,pan=0,at=0){const l0=RE[k];if(l0&&Math.random()<l0.length*3/(l0.length*3+2)){const q=l0[Math.random()*l0.length|0];if(pack(C[q][0])){if(last[k]&&ac.currentTime-last[k]<gap)return true;last[k]=ac.currentTime;k=q}}const c=C[k];if(!c||!ac)return false;const b=pack(c[0]);if(!b)return INST[k]?foley(INST[k],v,r,gap,pan,at):false;if(off()||v<.008)return true;const t=ac.currentTime;if(last[k]&&t-last[k]<gap)return true;last[k]=t;
 const l=c[1];let i=Math.random()*l.length|0;if(i===prev[k]&&l.length>1)i=(i+1+(Math.random()*(l.length-1)|0))%l.length;prev[k]=i;const [q,d]=l[i],s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=b;s.playbackRate.value=r*(.94+Math.random()*.12);
 // a little brighter or duller every time, like a real blow
 f.type='highshelf';f.frequency.value=2600;f.gain.value=-4+Math.random()*6;g.gain.value=v*1.25*(.88+Math.random()*.24);let n=s.connect(f).connect(g);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));n=n.connect(p)}n.connect(out);if(room())g.connect(wet);s.start(t+at,Math.max(0,q-.004),d+.03);return true}
foley.has=k=>{const c=C[k];return!!(c&&PK[c[0]]&&PK[c[0]].b)};
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// a creature with a voice of its own: M says what it has in place of the common roar and howl. [take, the usual height of its calls]
// after its last cry a creature is silent
let lastCry=-9;export const cry=(k,v)=>{if(foley(k,v,1,.5)){lastCry=ac.currentTime;return true}return false};
export const throat=(M,sfx)=>(k,v,r=1,gap,pan)=>{const m=M[k];if(m){if(ac&&ac.currentTime-lastCry<5&&(k==='roar'||k==='wraith'))return true;const e=typeof m==='function'?m(r):m;if(e&&foley(e[0],Math.min(1,v*(e[2]||1)),cl(Math.pow(r/e[1],.55),.72,1.4),gap??.05,pan)){if(e[3])foley(e[3],v*.5,1,gap??.05,pan);return true}}return sfx(k,v,r,gap,pan)};
export const THROATS={
 troll:{roar:['trollr',.6],wraith:r=>r>1.2?['flock',1.9,1.6]:['groan',.5],cannon:r=>r<.9&&['fallbig',.5],hit:['hitlow',.5]},
 giants:{roar:['giantr',.75],cannon:['fallbig',.6],sword:['swinglow',.6]},
 queen:{wraith:['bogr',.9]},
 raven:{wraith:r=>r<1?['ravr',.8]:r>1.55?['flock',1.8]:['caw',1.35],roar:['ravr',1.4]},
 sand:{roar:['sandr',.75],cannon:['fallbig',.55]},
 siren:{wraith:['sirenr',.7]},
 root:{wraith:['rootr',.5],cannon:['rockfall',.6]},
 serpent:{roar:r=>r>1.3?['hiss',1.6]:['serpr',.55,1,'hiss'],wraith:['hiss',.7]},
 druids:{wraith:r=>r<1?['druidr',.6]:['whisper',.8,1.4]},
 ash:{roar:['emberr',.5],wraith:['ember',1],splash:['lava',.9]},
 tale:{roar:['howl',1.6],hound:['bark',.92]},
 folk:{wraith:['drake',1.6]},
 dragon:{roar:['draker',.8]}};
export const step=(s,v,jing=0)=>{if(!foley('st_'+s,v,1,.05))return false;if(jing)foley('jing',v*jing,1,.05);return true};
// what sounds around: loops melt into each other. L is name -> loudness
export function around(L){want=L||{}}
export const holdAir=L=>{hold=L};
export function airStep(dt){if(!ac)return;const W=off()?{}:hold||want,T=ac.currentTime;for(const n in W){if(W[n]>.01&&!air[n]&&LOOPS[n]){const q=air[n]={k:0,x:0};const go=b=>{if(air[n]!==q)return;const [a,d]=LOOPS[n],s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=a+d;g.gain.value=0;s.connect(g).connect(out);s.start(0,a+Math.random()*d);q.s=s;q.g=g};LP[n]?go(LP[n]):get(n,b=>{LP[n]=b;go(b)}).catch(()=>{q.x=-30})}}
 for(const n in air){const q=air[n],to=W[n]||0;if(!q.g){if(q.x<0&&(q.x+=dt)>=0)delete air[n];else if(!to&&q.x>=0)delete air[n];continue}q.k+=(to-q.k)*Math.min(1,dt*1.3);q.g.gain.setTargetAtTime(q.k,T,.08);if(!to&&q.k<.004){try{q.s.stop()}catch(e){}delete air[n];if(Object.keys(LP).length>5)delete LP[n]}}}
export const hasLoop=n=>!!LOOPS[n];
export const _fol={PK,LP,air,get want(){return hold||want}};
