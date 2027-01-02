// ===== Test links: the author opens any place of the game at once, as a player who has come that far.
// The game itself does not know about this file: game.html loads it only when the address has ?x=…
// HOW TO ADD A SCENE: put one line into PLACES at the end of this file, nothing else is needed.
//   [key, name, what to check, state, launch, options]
//   key     plain words, never a step number: the key stays in saved links
//   state   kid(step,{…}) the boy, prince(step,{…}) the armour, king(deed,{…}) the seven kings, siege({…}) the castle battle,
//           duel(the way of the king, the way of the bot): blade, fire or stone
//   launch  0, or async t=>{…}: t.G is window.game, see the helpers in makeRun
//   options {film:1} the opening film is a part of the scene; {bad:'why'} does not work yet; {still:1} nothing to win here
// THE MEASURE OF SPEED: the line below the name of the place shows pictures a second, the worst picture, jerks (longer than 50 ms), the level of
//   graphics, the size and the video card. F8 or the button copies the lines of all places opened since the last copy; H hides everything
const LOCK={salt:'xUHUTJo7lFP/6vhSlb5k9Q==',iter:600000,check:'ikV1a3TsDPsj3qMz9f1yMsbfkHa/z2X4zPtigJtEp6w='};
const KEY='bk-test',enc=new TextEncoder(),dec=new TextDecoder(),sleep=ms=>new Promise(r=>setTimeout(r,ms)),{sin,cos,hypot,atan2,PI,min,max,floor}=Math;
const b64=u=>btoa(String.fromCharCode(...u)),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),url64=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unurl=s=>un64(s.replace(/-/g,'+').replace(/_/g,'/'));
// ---- the lock. Here lies only a check of the code: half of the derived bits. The other half opens the links and is kept in the author's browser
export async function unlock(code){const k=await crypto.subtle.importKey('raw',enc.encode(code.trim()),'PBKDF2',false,['deriveBits']),d=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un64(LOCK.salt),iterations:LOCK.iter},k,512));if(b64(d.subarray(32))!==LOCK.check)return null;const s=b64(d.subarray(0,32));localStorage.setItem(KEY,s);return s}
export const saved=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}},forget=()=>localStorage.removeItem(KEY);
const aes=s=>crypto.subtle.importKey('raw',un64(s),'AES-GCM',false,['encrypt','decrypt']);
export async function seal(s,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(s),enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return url64(u)}
async function open(s,x){const u=unurl(x);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},await aes(s),u.subarray(12))))}
export const link=async(s,o)=>'game.html?x='+await seal(s,o);
// ---- the way in. Whatever is wrong with the link or the code, the ordinary game opens and says nothing
export async function gate(x){let o=null,s=saved();if(!s)return;try{o=await open(s,x)}catch(e){return}const i=ROWS.findIndex(r=>r[0]===o.k);if(i<0)return;
 const base=read(localStorage,'ninja-settings')||{};REAL=localStorage;if(!sandbox())return;const st=ROWS[i];LS.set('ninja-settings',JSON.stringify({...base,nohelp:true,...(o.q>=0?{gfx:+o.q,gfxPick:1}:{})}));
 (async()=>{for(let k=0;k<9000&&!window.game;k++)await sleep(100);if(!window.game)return;for(let k=0;k<300;k++){const b=document.getElementById('boot');if(!b||b.classList.contains('cut'))break;await sleep(100)}makeRun(i,o,s)})()}
const read=(b,k)=>{try{return JSON.parse(b.getItem(k))}catch(e){return null}};
// ---- the measure of speed: every place that was opened leaves a line, also from one link to another, until the lines are copied
const SPEED='bk-test-speed';let REAL=null;
// ---- the real saves are out of reach: while a test runs the page has a storage of its own, in memory
const LS=new Map();
function sandbox(){const make=m=>{const f={getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>void m.set(String(k),String(v)),removeItem:k=>void m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null};Object.defineProperty(f,'length',{get:()=>m.size});return f};
 try{for(const [n,m] of[['localStorage',LS],['sessionStorage',new Map()]]){const f=make(m);Object.defineProperty(window,n,{value:f,configurable:false,writable:false});if(window[n]!==f)return false}localStorage.setItem('_','1');const ok=LS.get('_')==='1';LS.delete('_');return ok}catch(e){return false}}

// ===== who comes in: what the hero owns by this point of the story
// people the dragon has taken by a given deed; two of them are lost already in act five
const PREY=['brand','eyvind','astrid','ranveig','signe','geir','oddny'],DUE=[5,9,14,19,24,29,34],KINGS=['troll','queen','raven','sand','siren','root','dragon'];
const WEAK={wood:3,stone:2,souls:25};
// the stones of the wall that a usual player has woken: the sword first, then what keeps him alive
const GROW=['blade','parry','regen','reach','swing','guard','blade','fury','reap','regen','vamp','parry','blade','speed','guard','reach','crit','swing','fury','blade','regen'];
const stones=n=>{const o={};for(let i=0;i<n;i++){const k=GROW[i%GROW.length];o[k]=(o[k]||0)+1}return o};
// the map shows only the land he has walked over
function seen(...at){const a=new Array(4096).fill('0');for(const [x,z,r=300] of at)for(let i=0;i<4096;i++)if(hypot((i%64+.5-32)*48-x,((i>>6)+.5-32)*48-z)<r)a[i]='1';return a.join('')}
const VIL=[440,-800],WAY_=[[-300,-560],[440,-800],[-120,-500],[-560,560],[850,-672],[-790,870],[-884,-138],[-1224,110],[-335,-205],[496,185],[669,528],[-300,770]];
const isle=(o,ls)=>({isle:{x:VIL[0],z:VIL[1],yaw:0,wood:0,stone:0,souls:0,sword:0,armor:0,wp:{},deed:0,hp:9999,clock:.3,tale:[],fires:[],found:['village'],folk:{gone:[],news:null},...o},ls});
// the hour of every stage of the three days
/* the last day of Solvik: a stage of src/dawn.js, the errands of the forge already done */const morn=(s,did=0,o={})=>isle({tale0:2,seen:seen([...VIL,260]),toy:['fire','shore','track','mound','back'].includes(s)?1:0,morn:{s,did:['sven','orm','tora'].slice(0,did),coin:0},...o});
const HOUR={dawn:.07,kari:.08,forge:.12,arm:.17,wood:.22,build:.42,gate:.55,folk:.672,sleep:.75,watch:.88,night:.9,oath:.7};
const kid=(step,o={})=>isle({tale0:step,seen:seen([...VIL,260]),toy:step>7?1:0,...o});
const PROM={hakon:1,tora:1,arne:1,frida:1,ulf:1,ingrid:2};
const prince=(step,o={})=>{const five=step>=25;return isle({tale0:step,toy:1,seen:seen([...VIL,520]),days:{done:1,prom:PROM,son:1},cave:step>=15?'K':null,yard:step>=16?{n:9,x:1}:null,souls:step>=20?60:0,folk:{gone:five?['brand','eyvind']:[],news:null,dead:[]},...o})};
// the wall of Solvik at the beginning of a part of its work (src/ring.js): 1 stones, 2 the sword, 3 building, 4 the night
const wallAt=ph=>({ring:{ph,heap:ph===2||ph===3?64:0,lg:ph>1?30:0,sack:0,load:0,p:(ph<3?'1':'0').repeat(30),s:Array(16).fill(ph>3?3:0)}});
// the troubles of Solvik he has already helped with
const WOE={stone:5,well:10,young:14,crow:15,name:20,face:24,sea:25,girl:30,fork:35,graves:39},woesBy=(d,but)=>Object.fromEntries(Object.keys(WOE).filter(k=>d>=WOE[k]&&k!==but).map(k=>[k,1]));
function king(deed,o={}){const n=KINGS.filter((k,i)=>deed>=[9,14,19,24,29,34,39][i]).length,own=KINGS.slice(0,n),perks=floor((3*n+floor(deed/4))*.45),wp=stones(perks),due=DUE.filter(d=>deed>=d).length,sword=deed<3?0:min(7,1+(deed>5)+(deed>9)+(deed>14)+(deed>24)+(deed>30)+(deed>39));
 const fires=[...(deed>3?['village']:[]),...(deed>4?['camp']:[])];
 return isle({tale0:99,toy:1,deed,days:{done:1,prom:PROM,son:1},cave:'K',yard:{n:9,x:1},sword,armor:max(0,sword-1),wood:deed===2?10:deed<2?0:6+deed%5*2,stone:deed===2?4:deed<2?0:4+deed%4*2,souls:deed<3?20:40+deed*12,wp,sealU:floor((3*n+floor(deed/4))*.8),shards:own,shardAt:null,fires,found:['castle','village',...(deed>0?['sword']:[]),...(deed>4?['camp']:[])],gun:1,woes:woesBy(deed),morn:{done:1,coin:1,song:1},fin:deed>40?{door:1,walk:1,mem:1,toy:1,ing:1,name:1}:null,folk:{gone:PREY.slice(0,max(2,due)),news:null,dead:deed>=36?['bjorn']:[]},
  giants:deed>5?1:0,tph:deed>7?3:0,coc:deed>11?7:0,qph:deed>12?3:0,fir:deed>16?7:0,rph:deed>17?3:0,mir:deed>21?3:0,sph:deed>22?3:0,memo:deed>22?['tora','hakon','arne','solveig','astrid','frida','kari','ulf']:[],memory:deed>22?1:0,bel:deed>26?2:0,wph:deed>27?3:0,walkN:deed>27?3:0,walked:deed>27?1:0,druids:deed>30?1:0,undroot:deed>31?1:0,oph:deed>32?3:0,march:deed>35?2:0,dph:deed>37?3:0,buried:deed>39?1:0,
  serpDead:deed>40?1:0,fang:deed>40?1:0,letter:deed>40?1:0,ending:deed>41?2:0,seen:seen(...WAY_.slice(0,min(12,4+floor(deed/4))).map(p=>[...p,330])),clock:[.3,.42,.55,.36][deed%4],...o})}
const day=(d,name,o={},w0)=>{const PL={1:[1,15,2,14,3],2:[4,13,5,12,6],3:[11,7,10,8,9]},ASK={1:['tora','hakon','astrid','torstein'],2:['brand','arne','frida','found'],3:['eyvind','bjorn','halli','ingrid']},ORD={1:['dawn','wood','fire','cellar','build','herb','folk','sleep','night'],2:['kari','forge','arm','wood','build','hedge','gate','spears','spar','folk','watch','night'],3:['dawn','wood','build','bolt','tar','drill','folk','oath','night','rest','rope','break','back']}[d],s=ORD.indexOf(name),past=q=>s>ORD.indexOf(q),hp=new Array(16).fill(0),met=[];
 for(let q=1;q<=d;q++)if(q<d||past('build')){for(const i of PL[q])hp[i]=q<d?.85:1}for(let q=1;q<=d;q++)if(q<d||past('folk'))met.push(...ASK[q]);if(d===1&&past('build'))met.push('torstein');if(d===2&&past('wood'))met.push('found');
 return kid(12,{sub:name,days:{d,s:1,w:w0??(name==='build'?{1:16,2:14,3:15}[d]:name==='gate'?4:past('build')?3:0),hp,met:[...new Set(met)],prom:d>1?{hakon:1,tora:1,...(d>2?{arne:1,frida:1}:{})}:{},arms:d>2||d===2&&past('arm')?['brand','hakon','kari']:[],gate:d>2||d===2&&past('gate')?1:0},...o})};
const siege=(o={})=>({siege:o});

// ===== the run of one place
function makeRun(idx,opt,secret){const G=window.game,S=G.S;let key,name,check,state,launch,o;const take=i=>{idx=i;[key,name,check,state,launch,o={}]=ROWS[i]};take(idx);let id=0,sig0='',hero=G.hero,cover,panel,tag,dead=0,won=0,ready_=0;
 const css=document.createElement('style');css.textContent=`#start{visibility:hidden!important}#tcov{position:fixed;inset:0;z-index:990;background:#070506;color:#ead9b4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;font-family:Philosopher,Georgia,serif;transition:opacity .5s}#tcov.off{opacity:0;pointer-events:none}#tcov b{font:400 clamp(24px,5vw,40px)/1.15 Forum,Georgia,serif;color:#ffe2a0;text-wrap:balance}#tcov span{font-size:18px;line-height:1.4;max-width:34em}#tcov i{font-style:normal;color:#a8966e;font-size:15px;min-height:1.3em}
#ttag{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(4px + env(safe-area-inset-bottom));z-index:70;font:13px/1.3 Philosopher,Georgia,serif;color:#e8d8b0;opacity:.6;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none}
#tpan{position:fixed;left:50%;bottom:calc(9% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:980;display:none;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;width:max-content;max-width:calc(100vw - 24px);padding:12px 14px;background:#0e0a0bf2;border:1px solid #7a5c28;color:#f0dfba;font:17px/1.2 Philosopher,Georgia,serif}#tpan.on{display:flex}#tpan b{width:100%;text-align:center;font:400 21px Forum,Georgia,serif;color:#ffe2a0}#tpan button{min-height:44px;padding:8px 16px;font:inherit;color:inherit;background:#2a1a14;border:1px solid #7a5c28;border-radius:2px;cursor:pointer}
#tmet{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));z-index:981;font:13px/1.35 Philosopher,Georgia,serif;font-variant-numeric:tabular-nums;color:#f0dfba;background:#0e0a0bc8;padding:5px 8px;display:flex;gap:10px;align-items:center;max-width:min(460px,calc(100vw - 16px))}#tmet button{min-height:32px;padding:3px 10px;font:inherit;color:inherit;background:#2a1a14;border:1px solid #7a5c28;border-radius:2px;cursor:pointer;white-space:nowrap}
#tpan button:hover,#tmet button:hover,#tmet button:focus-visible,#tpan button:focus-visible{background:#4a2416;outline:none;border-color:#e0b050}`;document.head.appendChild(css);
 const div=(i,h)=>{const e=document.createElement('div');e.id=i;e.innerHTML=h;document.body.appendChild(e);return e};
 cover=div('tcov','<b></b><span></span><i></i>');tag=div('ttag','');const met=meter();panel=div('tpan','<b>Место пройдено</b><button data-a="again">Ещё раз</button><button data-a="next">Следующая ссылка</button><button data-a="list">К списку</button><button data-a="x" aria-label="Закрыть">✕</button>');
 panel.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;panel.classList.remove('on');if(a==='again')play();if(a==='next')next();if(a==='list')location.href='test.html'};
 for(const n of['pointerdown','mousedown','keydown'])panel.addEventListener(n,e=>e.stopPropagation());
 addEventListener('keydown',e=>{if(e.code==='KeyH'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))met.el.style.display=tag.style.display=tag.style.display==='none'?'':'none';if(e.code==='F8'){e.preventDefault();met.copy()}},true);
 // the next place opens in the same page, the address follows it
 async function next(k){const i=k?ROWS.findIndex(r=>r[0]===k):ROWS.findIndex((r,j)=>j>idx&&!(r[5]&&r[5].bad));if(i<0){location.href='test.html';return}const u=await link(secret,{...opt,k:ROWS[i][0]});history.replaceState(null,'',u);take(i);return play()}
 if(opt.g){let hp=S.hp;Object.defineProperty(S,'hp',{configurable:true,enumerable:true,get:()=>hp,set:v=>{hp=v<hp&&v<20?20:v}})}
 // the mouse is let go when a place begins anew or the panel opens: the game must not take it for a pause
 let calm=0;addEventListener('pointerlockchange',e=>{if(!document.pointerLockElement&&(!ready_||performance.now()<calm))e.stopImmediatePropagation()},true);
 // what a scene may ask for. Every helper stops by itself when the place is started anew
 class Stop extends Error{}
 const mk=me=>{const live=()=>{if(me!==id)throw new Stop()},t={G,S,hero,key,
  get on(){return me===id},wait:async s=>{await sleep(s*1000);live()},
  until:async(f,s=30,step=60)=>{const e=performance.now()+s*1000;for(;;){live();let v=0;try{v=f()}catch(x){}if(v)return v;if(performance.now()>e)throw Error('не дождались: '+f);await sleep(step)}},
  H:(x,z)=>G.ISL.H(x,z),dry:(x,z)=>G.ISL.water(x,z)<G.ISL.H(x,z)+.1&&G.ISL.slopeAt(x,z)<.75,
  // to stand d metres from a point, on even dry ground, with the face to it
  to:(at,d=0,from=null)=>{const [x,z]=at;let b=[x,z];if(d){let best=1e9;const a0=from??atan2(hero.position.x-x,hero.position.z-z);for(let i=0;i<48;i++)for(const k of[1,.85,1.2]){const a=a0+(i%2?1:-1)*ceil2(i)*PI/24,r=d*k,X=x+sin(a)*r,Z=z+cos(a)*r;if(!t.dry(X,Z))continue;const s=G.ISL.slopeAt(X,Z)*6+Math.abs(t.H(X,Z)-t.H(x,z))/d*8+i*.04+Math.abs(k-1)*2+(G.isle().pl.under&&G.isle().pl.under(X,t.H(X,Z)+1,Z)?20:0);if(s<best){best=s;b=[X,Z]}}}t.put(...b);t.face(at)},
  put:(x,z)=>{hero.position.set(x,t.H(x,z),z);S.air=false;S.vy=0;S.swim=false;S.dash=0;t.land()},
  land:()=>{const I=G.isle();if(!I||!I.gr)return;for(let i=0;i<60&&I.gr.update(hero.position,60)>0;i++);const p=hero.position.clone();try{I.pl.push(p,.5)}catch(e){}hero.position.x=p.x;hero.position.z=p.z;hero.position.y=t.H(p.x,p.z)},
  face:at=>{const a=atan2(at[0]-hero.position.x,at[1]-hero.position.z);S.camYaw=a;hero.rotation.y=a},
  film:()=>G.TALE.film||S.cine||G.EPIC&&G.EPIC.on,
  // films that lead into the scene are passed by, until there is quiet
  skip:async(s=1.2,cap=40)=>{let q=performance.now(),e=q+cap*1000;for(;;){live();if(t.film()){try{G.TALE.skip()}catch(x){}try{G.CINE.skip()}catch(x){}try{G.EPIC.skip()}catch(x){}q=performance.now()}if(performance.now()-q>s*1000)return;if(performance.now()>e)throw Error('фильм не кончается');await sleep(50)}},
  // the thing he can do right here with K
  act:async(re,s=12)=>{const n=await t.until(()=>{const n=G.TALE.near(hero.position);return n&&(!re||re.test(n.t))&&n},s);n.go()},
  // the picture opens. After it the hero looks round before the enemy moves
  show:async(s=0)=>{live();ready();if(s)await t.wait(s)},
  shut:()=>{for(let i=G.zombies.length-1;i>=0;i--){const z=G.zombies[i];G.scene.remove(z.g);G.zombies.splice(i,1)}}};return t};
 const ceil2=i=>Math.ceil(i/2);
 function ready(){if(ready_)return;ready_=1;calm=performance.now()+1200;/* time to look round before the first blow */for(const z of G.zombies)if(!z.keep||z.keep!==13)z.stun=max(z.stun||0,2.5);if(S.isle&&S.tale0>=15&&S.down<=0)S.hp=100+40*(S.perks.hp||0);cover.classList.add('off');sig0=sig();won=0;met.begin(name);window.__test={key,next,ready:1}}
 // ---- frames a second, the longest frame, the video card and the level of the picture. Copied as text with F8 or with the button: every place gives a line
 function meter(){const el=div('tmet','<span></span><button>Скопировать (F8)</button>'),out=el.children[0],btn=el.children[1],LV=['Быстрая','Стандартная','Высокая','Ультра'];let gpu='неизвестна';try{const c=G.R.getContext(),x=c.getExtension('WEBGL_debug_renderer_info');gpu=String(c.getParameter(x?x.UNMASKED_RENDERER_WEBGL:c.RENDERER)).replace(/^ANGLE \(|\)$/g,'')}catch(e){}
  let L=[],cur=null,last=0,sec=0,n=0,fps=0;try{L=JSON.parse(REAL.getItem(SPEED))||[]}catch(e){}
  const level=()=>LV[G.settings.gfx]||'?',size=()=>{const c=G.R.domElement;return c.width+'×'+c.height},line=q=>`${q.p} | ${q.q} | ${q.s} | в среднем ${(q.n/q.t*1000).toFixed(0)} к/с | медленные кадры ${q.lo} к/с | худший кадр ${q.w} мс | рывков дольше 50 мс: ${q.j}`;
  const low=()=>{/* one frame in a hundred is slower than this */if(!cur)return 0;let k=cur.n*.01,i=cur.h.length-1;for(;i>0;i--)if((k-=cur.h[i])<=0)break;return Math.round(1000/(i+1))};
  const keep=()=>{if(!cur||cur.n<60)return;const q={p:cur.p,q:level(),s:size(),n:cur.n,t:cur.t,w:Math.round(cur.w),j:cur.j,lo:low()};L=L.filter(o=>o.p!==q.p||o.q!==q.q);L.push(q);L=L.slice(-220);try{REAL.setItem(SPEED,JSON.stringify(L))}catch(e){}};
  const tick=t=>{requestAnimationFrame(tick);const d=t-last;last=t;if(!cur||document.hidden||d<=0||d>5000||S.paused)return;/* what happens in the dark between two scenes is not a jerk */if(document.getElementById('fade').classList.contains('hold')||cur.skip-->0)return;cur.n++;cur.t+=d;cur.w=max(cur.w,d);if(d>50)cur.j++;cur.h[min(499,floor(d))]++;n++;sec+=d;if(sec>500){fps=n/sec*1000;n=sec=0;out.textContent=`${fps.toFixed(0)} к/с, худший кадр ${cur.w.toFixed(0)} мс, рывков ${cur.j}. ${level()}, ${size()}. ${gpu}`}};requestAnimationFrame(tick);
  setInterval(keep,3000);
  const copy=async()=>{keep();const text=`Замер Black Knight\nВидеокарта: ${gpu}\nБраузер: ${navigator.userAgent}\nЭкран: ${innerWidth}×${innerHeight}, плотность ${devicePixelRatio}\n`+L.map(line).join('\n');let ok=true;try{await navigator.clipboard.writeText(text)}catch(e){const a=document.createElement('textarea');a.value=text;document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}btn.textContent=ok?`Скопировано, мест: ${L.length}`:'Не вышло, нажми ещё раз';setTimeout(()=>btn.textContent='Скопировать (F8)',2500);return text};
  for(const k of['pointerdown','mousedown'])el.addEventListener(k,e=>e.stopPropagation());btn.onclick=()=>{copy();btn.blur()};
  return{el,copy,begin(p){keep();cur={p,n:0,t:0,w:0,j:0,h:new Array(500).fill(0),skip:3}}}}
 // ---- what counts as a victory: the story has moved on
 const sig=()=>{if(state().siege)return S.wave+':'+(S.active?1:0);const d=S.days||{},m=S.morn||{};return[S.deed,S.tale0,m.done?'':m.s,m.did?m.did.length:'',d.done?9:d.d,d.done?9:G.TALE.days?G.TALE.days.st:'',S.giants,S.druids,S.undroot,S.march?1:0,S.memory,S.walked,S.fang,S.letter,S.serpDead,S.ending,(S.folk&&S.folk.gone||[]).length,S.fires&&S.fires.length,G.TALE.night&&(G.TALE.night.st+G.TALE.night.N.wave)].join('|')};
 function win(){won=1;const me=id;(async()=>{await sleep(3500);for(let i=0;i<120&&me===id&&(S.cine||G.TALE.film||S.down>0);i++)await sleep(500);if(me!==id||S.choosing||S.paused)return;panel.classList.add('on');if(document.pointerLockElement){calm=performance.now()+800;document.exitPointerLock()}})()}
 setInterval(()=>{if(!ready_)return;const down=S.isle?S.down>0:!!S.over;if(down&&!dead&&!o.still){dead=1;const me=id;setTimeout(()=>{if(me===id)play()},2600)}if(!down)dead=0;if(!won&&!o.still&&!down){const q=sig();if(state().siege?S.wave>=1&&!S.active&&sig0.endsWith(':1'):q!==sig0)win();else if(state().siege)sig0=q}},250);
 // ---- to begin the place, and to begin it anew
 async function play(){const me=++id,t=mk(me),st=state();ready_=dead=won=0;panel.classList.remove('on');cover.classList.remove('off');window.__test={key,next};cover.children[0].textContent=name;cover.children[1].textContent=check;cover.children[2].textContent='Остров поднимается из тумана';tag.textContent=name+(opt.g?' · бессмертие':'');
  // the second eye cannot be put out again: such a place begins with a fresh page
  {const two=!!(st.ls&&st.ls['bk-father']);if(G.eyes.two()&&!two){location.reload();return}if(two&&!G.eyes.two())G.eyes.father(false)}
  try{for(const q of['#isledead','#islebig'])document.querySelector(q)?.classList.remove('on');S.paused=false;S.over=false;if(G.PVP.on)G.PVP.close();/* a film of a blow holds the foe it shows: it must not outlive the island */if(!S.inMenu){try{if(G.WALL.on)G.WALL.close();if(G.SCOPE.on)G.SCOPE.close();if(S.shop)G.openShop()}catch(x){}S.choosing=S.picking=false;if(S.cine)try{G.CINE.abort()}catch(x){}S.cine=null;const e=document.querySelector('#credits button');if(e){e.click();e.parentNode.style.display='none'}G.menu()}
   for(const k of['bk-isle','bk-isle-saves','ninja-save','bk-father','bk-dragon','bk-raid','bk-raid-base','bk-cut'])LS.delete(k);for(const k in st.ls||{})LS.set(k,st.ls[k]);
   if(st.isle){LS.set('bk-isle',JSON.stringify(st.isle));if(await G.openIsle()===false)throw Error('остров не загрузился');await t.until(()=>S.isle&&G.isle().li,60);if(S.hp>1000)S.hp=100+40*(S.perks.hp||0)}
   else if(!st.duel)await besiege(t,st.siege);
   if(st.isle&&st.isle.sub){await t.until(()=>G.TALE.days,20);const TD=G.TALE.days;t.shut();TD.skipTo(st.isle.days.d,st.isle.sub);if(HOUR[st.isle.sub])S.clock=floor(S.clock)+HOUR[st.isle.sub]}
   if(launch)await launch(t);else if(st.duel){G.PVP.open(...st.duel);await t.until(()=>G.PVP.D.ph==='ready',15,16)}else if(st.siege){await t.wait(.6);S.next=st.siege.next||4}else if(!o.film)await t.skip();else await t.until(()=>t.film(),12).catch(e=>{if(e instanceof Stop)throw e});await t.show()}
  catch(e){if(e instanceof Stop)return;console.error('test '+key,e);window.__test={key,next,err:String(e&&e.message||e)};cover.querySelector('i').textContent='Это место не открылось. Напиши его название в заметку.';await sleep(2500);if(me===id)cover.classList.add('off')}}
 // ---- the castle a usual player has by wave w: walls and towers on the open roads, the sword, some stones of the wall
 async function besiege(t,q){await t.until(()=>1,1);if(!await G.needIsle())throw Error('остров не загрузился');G.start(1);await t.until(()=>S.started&&!S.isle,20);const w=q.w||1,b=w-1,own=min(4,1+floor(b/6));
  if(!q.bare){S.wave=b;for(;S.sides<G.sidesAt(w);)G.openSide(G.ORDER[S.sides++]);S.gold=1e6;const lv=min(5,floor((b+3)/5)),up=(p,n)=>{while(p.lv<n&&G.raise(p,true));};if(lv)for(let s=0;s<S.sides;s++)for(const p of G.sideParts(G.ORDER[s]))up(p,lv);up(G.hq,1+min(4,floor(b/6)));
   const roads=G.ORDER.slice(0,S.sides),M=G.mounts.filter(m=>m.slot.lv&&(m.slot.side===undefined||roads.includes(m.slot.side))).map((m,i)=>[m,(i*7)%5]).sort((x,y)=>x[1]-y[1]);let n=min(M.length,2+floor(b*.75));for(const [m] of M)if(n>0&&G.place([0,1,3,0,2,4][n%6],m.x,m.z))n--;
   if(w<3)for(const [x,z] of[[-4,-9],[4,-9]])G.place(0,x,z)}
  G.save();const o=JSON.parse(LS.get(LS.has('ninja-save')?'ninja-save':[...LS.keys()].find(k=>k.startsWith('ninja-save')))),K=[...LS.keys()].find(k=>k.startsWith('ninja-save'));o.pads.forEach((p,i)=>{p[3]=min(4,1+floor((b+i%3*2)/6));if(b>21&&i%2)p[4]=1+i%4%2;p[6]=60*p[3]});
  Object.assign(o.s,{gold:q.bare?540:90+b*28,wave:b,level:1+floor(b*.7),perks:stones(floor(b*.7)),sword:min(6,floor(b/4)),owned:[...Array(own).keys()],weapon:own-1,treasury:min(6,floor(b/4)),army:min(5,floor(b/5)),ess:floor(b/2),quest:99,sealU:floor(b/2),seals:floor(b/2)+3,troph:[...Array(floor(b/5)).keys()],earned:b*160},q.set);if(q.set&&q.set.cap)o.s.capN=q.set.cap.length;o.squad=min(8,floor(b/3));
  G.menu();LS.set(K,JSON.stringify(o));G.resume(K);await t.until(()=>S.started,10);S.next=q.next||9999;S.hp=100+40*(S.perks.hp||0);
  if(q.kind!==undefined)(async()=>{try{const z=await t.until(()=>G.zombies.find(z=>z.type==='boss'),600,16);z.kind=q.kind;const B=G.BOSS[q.kind];z.own[1].color.set(B.c);if(B.c2)z.own[0].color.set(B.c2)}catch(e){}})()}
 play()}

// raids on the castle of the king: r is what bk-raid holds (src/raidrule.js)
const raid=(r,o={})=>{const q=king(6,{wood:60,stone:40,souls:320,clock:4.6,...o});q.ls={'bk-raid':JSON.stringify({n:1,ok:1,...r})};return q};
// Solvik sacked and what became of it (src/ruin.js, town.js, burg.js): k is what S.sack holds
const WALL18=Array.from({length:18},(_,i)=>i),sacked=(k,o={},r={d:99})=>raid(r,{...o,sack:{d0:3,...k}}),newTown=(k={},o={})=>sacked({p:5,choice:'stay',built:1,old:1,hb:3,hn:7,nn:10,wv:3,wb:WALL18,wt:1,rs:{n:0,d:99},...k},o);
const duel=(me,foe)=>({duel:[me,foe]});
// the end of a duel: who falls (0 the bot, 1 the player), and which scene plays at once
const duelEnd=(me,foe,w,kind)=>async t=>{const P=t.G.PVP;P.open(me,foe);await t.until(()=>P.D.ph==='go',15,16);const F=P.D.F;F.wins[w]=1;F.men[1-w].hp=1;F.men[1-w].burn=2;if(kind){await t.until(()=>P.doom.c&&P.doom.c.st==='pick',15,16);P.doom.play(kind)}else if(w)await t.until(()=>P.doom.on,15,16);await t.show()};
// ===== launches used more than once
// a king wakes in front of the hero; the picture of his waking is passed by
const boss=(B,fire)=>async t=>{const K=t.G[B];t.G.toFire(fire);t.land();t.face(K.place().at(0,0));await t.skip(.4);await t.show(2.5);K.wake();await t.until(()=>K.on||t.S.cine,14);await t.skip(.4)};
// a task of the seven kings: beside its mark, with the words of the teller
const task=(d=22,at)=>async t=>{const D=t.G.DEEDS[t.S.deed],p=at?at(t):D.at&&D.at();if(p)t.to(p,d);await t.skip(.4);await t.show();if(D.go)D.go()};
const step=n=>async t=>{await t.until(()=>t.G.TALE.step===n||t.G.TALE.film,25);await t.skip()};
// the last day of Solvik: he stands near the one he is sent to; go: what he does there
const dawn=(s,who,go,d=6)=>async t=>{const D=await t.until(()=>{const D=t.G.TALE.dawn;return D&&D.st===s&&D},25);await t.skip();if(who){const p=()=>D.men.find(o=>o.id===who).g.position;await t.wait(.3);t.to([p().x,p().z],go?2.4:d);if(go){await t.act(go);await t.show();return}}};
const wave=n=>async t=>{const N=(await t.until(()=>t.G.TALE.night,10)).N;t.S.clock=floor(t.S.clock)+.88;if(n){N.wave=n-1;N.st='run';N.clear=1;N.wt=999;N.rest=3}else N.rest=max(N.rest||0,3);await t.show()};
const at_=(t,id)=>{const p=t.G.ISL.placeOf(id);return[-p.e,p.n]},two=s=>({...s,ls:{'bk-father':'1'}});
const court=async t=>{await step(18)(t);const p=t.G.TALE.at();t.to(p,4);await t.act(/Гуннар/)},gunnar=async(t,k)=>{await court(t);const Q=()=>t.G.TALE.on.Q;for(const last of[0,1]){await t.until(()=>{t.G.tellOff();const T=t.G.TALE.on;T.cut&&T.cut();return t.S.choosing&&(last?Q().phase===3:Q().phase===2)},50);if(!last)t.G.choose(Q().L.length-1)}await t.show(1);t.G.choose(k-1)};
// a trouble of Solvik: it begins by itself when he comes to the village
const trouble=async t=>{await t.until(()=>t.G.TALE.on,25);await t.show()},woe=(k,name,check,o={})=>['trouble-'+({name:'names',sea:'sleepers',graves:'burial'}[k]||k),name,check,()=>king(WOE[k],{woes:woesBy(WOE[k],k),...o}),trouble];
const scout=async t=>{await step(21)(t);const q=t.G.TALE.on.Q;q.seen=[1,1,1];q.phase=1;const p=t.G.TALE.at();t.put(...p);t.S.talkOn=0};
const khaez=hp=>async t=>{await step(43)(t);await t.until(()=>t.G.TALE.on.Q.F&&t.G.TALE.on.Q.F[0]&&t.G.TALE.on.Q.F[0].z_,20);await t.show(2.5);t.G.TALE.on.Q.F[0].z_.hp=hp};
const dragon=async t=>{const D=t.G.DRAGON;t.G.toFire('peak');t.land();t.face(D.place().at(0,0));await t.skip(.4);await t.show(2.5);const p=D.place().at(0,12);t.put(...p);await t.until(()=>D.on||t.S.cine,14);await t.skip(.4)};
const serpent=st=>async t=>{const P=t.G.SERP,p=st==='rim'?P.at():P.grove;t.to(p,st==='rim'?16:22);await t.skip(.4);await t.show(2.5);P.start(st);await t.skip(.4)};
// the father: his seven gifts come one after another as his strength goes
const ash=(n,past)=>async t=>{const A=t.G.ASH;t.to(t.G.SERP.door,8);await t.skip(.4);A.begin();t.G.tellOff();await t.until(()=>A.z,20);await t.until(()=>{if(t.film())t.skip(.1);t.S.talkOn=0;return A.st==='fight'||A.st==='gift'},30);if(n){A.z.hp=A.z.max*(1-n/7)-1;if(past)await t.until(()=>{if(t.film())t.G.TALE.skip();if(A.st==='memory'){const T=t.G.TALE.on;T&&T.step===122&&T.cut()}return A.ph>=n&&A.st!=='memory'},40)}await t.show()};
const last=n=>async t=>{t.to(t.G.SERP.door,8);await t.skip(.4);t.G.TALE.go(n);await t.show()};
const kneel=async t=>{await ash(0)(t);const A=t.G.ASH;await t.until(()=>A.st==='fight',10);t.G.damage(A.z,A.z.max*9,'star');await t.until(()=>A.st==='kneel',5)},final=k=>async t=>{await kneel(t);t.G.tellOff();t.G.ASH.end(k)},epilogue=k=>async t=>{await t.skip(.4);t.G.ASH.epi(k);await t.show()};

// the castle between two waves, and a walk to one of its places
const rest=o=>siege({w:10,next:900,set:o&&o.cap?{cap:[{t:'boss',k:0,id:1},{t:'brute',k:0,id:2},{t:'armor',k:0,id:3}]}:{}});
const room=(id,d=0,y=0)=>async t=>{const G=t.G,C=G.CASTLE;t.S.next=900;t.hero.position.set(0,0,C.GZ+1.4);await t.wait(.3);G.enterRoom();await t.until(()=>t.S.room,6);if(id){let p=G.ROOM[id];if(Array.isArray(p[0]))p=p[0];const h=t.hero.position,x=p[0]+(p[0]>0?-1:1)*(Math.abs(p[0])>3?d*.6:0),z=p[1]+(id==='throne'?d:d*.6);h.set(x,y,z);t.hero.rotation.y=t.S.camYaw=atan2(p[0]-x,p[1]-z)}await t.wait(.4);await t.show()};
// ===== THE LIST, in the order of the game. A line with one name in it opens a section
// the quest of hell: a step 0 is the island with the owl and the pool, more: what else the quest remembers
const hell=(n,o={},mark=0,more={})=>king(12,{hell:{test:1,in:n,x:-306,z:1000,mark,owl:n?4:0,...more},...o});
const PLACES=[
['Пролог'],
['prologue-hall','Тронный зал','Король идёт по ковру и садится на трон, рассказчик начинает',()=>kid(0)],
['Акт 1. Последний день Сольвика'],
['act1-wake','Лив будит Эйрика','Сено, утро, голоса брата и сестры, слова по очереди',()=>morn('wake')],
['act1-chase','Догони Лив','Бег по деревне: Лив ждёт, если отстал, никто не застревает',()=>morn('chase'),dawn('chase')],
['act1-anvil','Кузница Ульфа','Пять точных ударов по железу, подсказки понятны новичку',()=>morn('forge'),dawn('forge')],
['act1-sven','Подкова для Свена','Легко ли найти конюха и отдать подкову',()=>morn('round'),dawn('round','sven')],
['act1-sheep','Три овцы','Овцы идут от Эйрика шагом в загон, от бега разбегаются',()=>morn('round'),dawn('round','sven',/Свен/)],
['act1-fish','Рыбалка с Ормом','Поплавок тонет, леска тянется, три рыбы',()=>morn('round',1),dawn('round','orm',/Орм/)],
['act1-tora','Слепая Тора','Веди её от двери к двери, она держится за рукав',()=>morn('round',2),dawn('round','tora',/Тор/)],
['act1-jarl','Ярл и монета','Гуннар роняет монету: поднять или нет',()=>morn('jarl',3),dawn('jarl','gunnar')],
['act1-mother','Мать у дома','Асне и Эйрик говорят, лица и голоса на месте',()=>morn('home',3),dawn('home','asne')],
['act1-log','Полено для дракончика','Видно, где лежит полено, его можно взять',()=>morn('wood',3),dawn('wood')],
['act1-carve','Резьба дракончика','Три раза стружка летит, игрушка появляется в руках',()=>morn('carve',3),dawn('carve')],
['act1-liv','Подарок для Лив','Лив берёт дракончика и обнимает брата',()=>morn('toy',3),dawn('toy','liv')],
['act1-fire','Вечер у костра','Все живы и сидят у огня, Ингрид поёт',()=>morn('fire',3)],
['act1-song','Песня у воды','Ингрид ведёт к берегу и поёт, приходит Лив',()=>morn('shore',3),dawn('shore','ingrid',/Ингрид/)],
['act1-track','След к кургану','Клочья шерсти и кровь видны в темноте, Лив рядом с огнём',()=>morn('track',3),dawn('track')],
['act1-mound','Курган','Первый бой в жизни: мертвец, потом ещё двое, Лив за спиной',()=>morn('mound',3),dawn('mound')],
['act1-bell','Колокол ночью','Бегом домой с Лив, начинается Ночь пепла',()=>morn('back',3),dawn('back')],
['Акт 1. Ночь пепла'],
['act1-wave1','Ночь пепла: первая волна','Орда с холмов, мать и Лив рядом, молот бьёт честно',()=>kid(9),wave(0)],
['act1-wave2','Ночь пепла: вторая волна','Бегуны, громила и пёс, жители держатся',()=>kid(9),wave(1)],
['act1-wave3','Ночь пепла: третья волна','Самая тяжёлая волна, хватает ли места и сил',()=>kid(9),wave(2)],
['act1-executioner','Палач Орды','Его железо не пробить, он идёт к матери',()=>kid(9),wave(3)],
['act1-loss','Мать и Лив','Удар палача, тишина, Ульф тащит Эйрика прочь',()=>kid(9),async t=>{await wave(3)(t);const n=t.G.TALE.night;await t.until(()=>n.N.st==='exec',20);await t.wait(1);n.N.wt=41}],
['act1-escape','Побег к обрыву','Мёртвые за спиной, Ульф ведёт к обрыву',()=>kid(9),async t=>{await wave(3)(t);const n=t.G.TALE.night;await t.until(()=>n.N.st==='exec',20);n.N.wt=41;await t.until(()=>n.N.st==='flee',40)}],
['act1-pit','Ульф у ямы','Разговор у обрыва и огни внизу',()=>kid(9),async t=>{await wave(3)(t);const n=t.G.TALE.night;await t.until(()=>n.N.st==='exec',20);n.N.wt=41;await t.until(()=>n.N.st==='flee',40);await t.wait(.5);t.to(t.G.TALE.at(),2)}],
['Акт 2. День первый'],
['act2-day1','День первый: рассвет','Пустой Сольвик, Ульф у остывшего горна',()=>day(1,'dawn'),async t=>{await t.show()}],
['act2-day1-wood','День первый: лес','Дерево рубится, Ульф помогает носить',()=>day(1,'wood'),step(12)],
['act2-day1-wall','День первый: частокол','Торстейн показывает место, колья встают по разметке',()=>day(1,'build'),step(12)],
['act2-day1-fire','День первый: пожар в пекарне','Вода из колодца, бежать и не расплескать',()=>day(1,'fire'),step(12)],
['act2-day1-cellar','День первый: завал у погреба','Жердь, балки и мука для Астрид',()=>day(1,'cellar'),step(12)],
['act2-day1-herb','День первый: травы для Ульфа','Белый тысячелистник на лугу с Сольвейг',()=>day(1,'herb'),step(12)],
['act2-day1-evening','Вечер первый у костра','Тора, Хакон и Астрид: разговоры и обещания',()=>day(1,'folk'),step(12)],
['act2-day1-sleep','День первый: сон у горна','Можно лечь, ночь начинается',()=>day(1,'sleep'),step(12)],
['act2-night1','Ночь первая у частокола','Гуннар видит огни, мертвецы ломают колья',()=>day(1,'night'),step(12)],
['Акт 2. День второй'],
['act2-day2','День второй: Кари','Подмастерье признаётся, что злился',()=>day(2,'kari'),async t=>{await t.show()}],
['act2-day2-forge','День второй: наконечники','Удары по железу для копий',()=>day(2,'forge'),step(12)],
['act2-day2-spears','День второй: раздать копья','Бранд, Хакон и Кари берут копья',()=>day(2,'arm'),step(12)],
['act2-day2-wood','День второй: балки сгоревших домов','Вытащить балки и дотащить к Ульфу, он тешет',()=>day(2,'wood'),step(12)],
['act2-day2-cry','Крик из леса: Фрида и Халли','Успеть на крик, проводить их в Сольвик',()=>day(2,'wood',{},10),step(12)],
['act2-day2-wall','День второй: частокол','Новые колья, старые целы',()=>day(2,'build'),step(12)],
['act2-day2-hedge','День второй: рогатки','Три рогатки, пять проходов, выбирает игрок',()=>day(2,'hedge'),step(12)],
['act2-day2-gate','День второй: ворота','Четыре бревна, ворота на месте',()=>day(2,'gate'),step(12)],
['act2-day2-spears','День второй: бросок копья','Четыре соломенных чучела за воротами',()=>day(2,'spears'),step(12)],
['act2-day2-spar','День второй: урок для Халли','Уйти от копья и ткнуть самому',()=>day(2,'spar'),step(12)],
['act2-day2-evening','Вечер второй у костра','Бранд, Арне, Фрида и Халли с хутора',()=>day(2,'folk'),step(12)],
['act2-day2-watch','Стража с Гуннаром','Зажечь три факела вдоль стены, потом ударить в колокол',()=>day(2,'watch'),step(12)],
['act2-night2','Ночь вторая: обход частокола','Мертвецы заходят от дома рыбака',()=>day(2,'night'),step(12)],
['Акт 2. День третий'],
['act2-day3','День третий: рассвет','Все живы, до ночи нужно достроить',()=>day(3,'dawn'),step(12)],
['act2-day3-wall','День третий: последние колья','Кольцо частокола замыкается',()=>day(3,'build'),step(12)],
['act2-day3-bolt','День третий: засов в два молота','Ульф бьёт, Эйрик отвечает',()=>day(3,'bolt'),step(12)],
['act2-day3-tar','День третий: бочки смолы','Выкатить за ворота и разлить дугой',()=>day(3,'tar'),step(12)],
['act2-day3-drill','День третий: учебная тревога','Колокол, пять дверей, все в погреб',()=>day(3,'drill'),step(12)],
['act2-day3-evening','Вечер третий у костра','Эйвинд, Бьёрн, Халли и Ингрид',()=>day(3,'folk'),step(12)],
['act2-oath','Клятва Сольвика','Люди встают на колени у ворот, Гуннар стоит в стороне',()=>day(3,'oath'),async t=>{await t.show()}],
['act2-night3','Ночь третья: большой приступ','Мертвецы со всех сторон, люди с копьями держат стену',()=>day(3,'night'),step(12)],
['act2-rest','Затишье перед предательством','Гуннар отправляет Эйрика спать',()=>day(3,'rest'),async t=>{await t.show()}],
['act2-betrayal','Предательство: верёвка','Бегом к воротам: Гуннар рубит верёвку',()=>day(3,'rope'),async t=>{await t.show()}],
['act2-open-gate','Ворота открыты','Орда внутри, люди бегут в погреб, Фрида к брату',()=>day(3,'break'),step(12)],
['act2-stab','Удар в спину','Закрыть детей собой у погреба',()=>day(3,'back'),async t=>{await t.show()}],
['Акт 3. Чёрные доспехи'],
['act3-crawl','Ползком через двор','Шум, укрытия, мертвецы у костра',()=>kid(13),step(13)],
['act3-hound','Гончая берёт след','Кровь на земле, вода её смывает',()=>kid(13),async t=>{await step(13)(t);const c=t.G.TALE.CRAWL.c;for(let i=0;i<46;i++){const p=c.pt(-i*.3,.1*sin(i));c.blood.push(c.trail.add(p[0],p[1]))}await t.show(2.5);c.houndT=29;c.seenHound=1}],
['act3-pit','Псы над ямой','Гончие находят его, он срывается вниз',()=>kid(13),async t=>{await step(13)(t);await t.show();t.G.TALE.__fall()}],
['act3-cave','Старая пещера: начало','Темно, но видно, куда ползти',()=>kid(14,{cave:'S'}),step(14)],
['act3-cave-graves','Пещера: каменные гробы','Рассказчик говорит про сдвинутую крышку',()=>kid(14,{cave:'E'}),step(14)],
['act3-cave-window','Пещера: щель с видом на Сольвик','Видно, как горит деревня',()=>kid(14,{cave:'H'}),step(14)],
['act3-cave-bones','Большая пещера: летучие мыши','Он встаёт, хромает, и стая срывается со свода',()=>kid(14,{cave:'I'}),step(14)],
['act3-cave-pit','Пещера: плита над ямой','Пройти вперёд по тёсаному ходу и провалиться',()=>kid(14,{cave:'J'}),step(14)],
['act3-cave-climb','Пещера: из ямы на руках','Подъём по трещине, ноги не держат',()=>kid(14,{cave:'O'}),step(14)],
['act3-cave-voice','Пещера: голос из темноты','Последний ход перед доспехами',()=>kid(14,{cave:'K'}),step(14)],
['act3-armour','Доспехи','Коснуться доспехов: дым входит в героя, он теряет сознание',()=>kid(14,{cave:'K'}),async t=>{await step(14)(t);t.G.TALE.__oath();await t.show()}],
['Акт 4. Возвращение в Сольвик'],
['act4-yard','Двор: голые руки','Схватить за горло, бросить на колья, девять мертвецов',()=>prince(15),step(15)],
['act4-executioner','Двор: Палач','Сначала ослабить кулаками, потом схватить',()=>prince(15,{yard:{n:9,x:0}}),step(15)],
['act4-ulf','Двор: Ульф у ворот','Опуститься к нему, закрыть глаза, отнести к наковальне',()=>prince(16),step(16)],
['act4-cellar','Стук из погреба','Балка поднимается рывками, внизу Ингрид с ножом и дети',()=>prince(17),step(17)],
['act4-court','Гуннар на стене','Поднять предателя за горло, люди смотрят снизу',()=>prince(18),step(18)],
['act4-questions','Гуннар: три вопроса','Ворота, Халли, слово «сын»: ответы помнят акт 2',()=>prince(18),court],
['act4-gunnar-absorb','Гуннар: поглотить','Что говорят люди и доспехи после этого',()=>prince(18),async t=>{await gunnar(t,1)}],
['act4-gunnar-drop','Гуннар: сбросить со стены','Падение и слова жителей',()=>prince(18),async t=>{await gunnar(t,2)}],
['act4-pyre','Костёр на троих','Факел, огонь, имена, песня Ингрид, рассвет',()=>prince(19,{gun:2}),step(19)],
['act4-velgar','Вельгар у ворот','Незнакомец говорит о прежнем хозяине доспехов',()=>prince(19,{gun:2}),async t=>{await step(19)(t);const T=t.G.TALE;t.put(...T.at());await t.act(/факел/);t.put(...T.at());await t.act(/огонь/);await t.act(/рассвет/,40);await t.until(()=>T.on.Q.v,10);t.to(T.at(),7)}],
['Акт 5. Вторая смерть'],
['act5-wall','Стена ночью','Ингрид, Торстейн, тишина после боя',()=>prince(20),step(20)],
['act5-star','Огонь за холмами','Падает огненный шар, князь уходит один',()=>prince(20),async t=>{await step(20)(t);await t.show();const T=t.G.TALE.on;T.cut();t.G.tellOff();const q=T.Q;q.phase=1;q.w=3}],
['act5-scout','Разведка: чужой след','Три находки, которых здесь не бывает',()=>prince(21),step(21)],
['act5-ambush','Засада','Семь стрелков, их почти не видно',()=>prince(21),async t=>{await scout(t);await t.show()}],
['act5-death','Смерть у обрыва','Выстрелы, граната, падение с обрыва',()=>prince(21),async t=>{await scout(t);const T=t.G.TALE.on,q=T.Q;await t.until(()=>q.phase===3||(q.phase===2&&T.cut(),0),20);await t.show();q.t=22}],
['act5-cave','Пробуждение в пещере','Он встаёт без меча, красные жилы в стенах',()=>prince(22),async t=>{await t.until(()=>t.G.TALE.step===22,20);await t.show()}],
['act5-sword','Меч Ульфа','Матка слышит шаги, увести её звоном и вытянуть меч',()=>prince(23),step(23)],
['act5-mother','Матка Глубин','Уворот, она врезается в стену, тогда бить',()=>prince(24),step(24)],
['act5-hearths','Холодные очаги','Сольвик без Бранда и Эйвинда',()=>prince(25),step(25)],
['act5-blame','Хакон спрашивает: где ты был?','Упрёк, три ответа и слова Ингрид',()=>prince(25),async t=>{await step(25)(t);const T=t.G.TALE.on,q=T.Q;T.cut();q.heard[0]=q.heard[1]=1;t.G.tellOff();t.S.talkOn=0;q.w=1;await t.show()}],
['Акт 6. Лига Теней'],
['act6-hunt','Охота в лесу','Шесть теней с огоньками, подходить со спины',()=>prince(41),step(41)],
['act6-camp','Лагерь у корабля','Выйти на свет к чужим',()=>prince(42),step(42)],
['act6-khaez','Кхаэз','Тень без следов, бить того, кто их оставляет',()=>prince(43),step(43)],
['act6-khaez-dark','Кхаэз: темнота','Свет гаснет, остаются следы и слух',()=>prince(43),khaez(510)],
['act6-khaez-last','Кхаэз: последний рывок','Самая быстрая часть поединка',()=>prince(43),khaez(225)],
['act6-oath','Клятва Лиги','Кхаэз на коленях, решение князя',()=>prince(44),async t=>{await t.until(()=>t.G.TALE.step===44,20);await t.show()}],
['act6-return','Возвращение и дары','Три ящика: оружие, броня, гранаты',()=>prince(45),step(45)],
['act6-stones','Камни для стены','Разбивать скалы мечом, носить камни в кучу во дворе',()=>prince(45,wallAt(1)),step(45)],
['act6-stakes','Снос частокола','Пройти по кругу и снести колья мечом',()=>prince(45,wallAt(2)),step(45)],
['act6-wall','Каменная стена','Брать камень из кучи и класть стену вместе с Лигой',()=>prince(45,wallAt(3)),step(45)],
['act6-siege','Набег на новую стену','Ночь, мертвецы у ворот, Лига стреляет со стены',()=>prince(45,wallAt(4)),step(45)],
['act6-guest','Гость у ворот','Вельгар называет имя',()=>prince(46),step(46)],
['Следы семи королей. Начало'],
['kings-sword','Меч великана','Семь рун на огромном клинке, путь лучом',()=>king(0),task(24)],
['kings-wood','Дерево и камень','Деревья валятся, валуны колются, счёт идёт',()=>king(1),task(38,t=>t.G.ISL.placeOf('castle')&&at_(t,'castle'))],
['kings-forge','Закалить меч','Горн во дворе замка, понятны ли цены',()=>king(2),task(12)],
['kings-bell','Колокол деревни','Три волны на сожжённую деревню',()=>king(3),task(8)],
['kings-camp','Лагерь мертвецов','Двенадцать врагов и вожак в еловой чаще',()=>king(4),task(34)],
['Глава первая. Сыновья Тролля'],
woe('stone','Камни с неба','Держать крышу, пока выходят люди',{giants:0}),
['kings-giants','Три великана у Сольвика','Валуны летят, братья воют друг о друге',()=>king(5),task(30)],
['kings-woods','Громилы ломают лес','Большие идут на короля прямо через деревья, стволы падают',()=>king(6),async t=>{t.to([360,-100],0);await t.skip(.4);const G=t.G,h=G.hero.position;for(let i=0;i<4;i++){const a=i*1.6,z=G.foe(i?'brute':'chief',h.x+Math.sin(a)*19,h.z+Math.cos(a)*19,{});z.prey=G.KING}await t.show()}],
['kings-giants-forge','После великанов: вторая ступень меча','Дорога к горну и цена ступени',()=>king(5,{giants:1,sword:1,wood:14,stone:10,souls:120}),task(12)],
['kings-gates','Каменные врата','Дорога к пещере Короля-Тролля',()=>king(6),task(60)],
['raid-omen','Набег: вороны над замком','День до набега: двор замка, кузница, укрепить стену, нанять стражу',()=>raid({d:5}),async t=>{t.to(at_(t,'castle'),22);await t.show()}],
['raid-alarm','Набег: тревога','Идёт время, дым над замком. Успей к воротам',()=>raid({d:4,on:1,T:300,t:270}),task(150)],
['raid-late','Набег: опоздал','Встать на оборону: часть волн отбита, стены побиты',()=>raid({d:4,on:1,T:300,t:20}),async t=>{t.to(at_(t,'castle'),34);await t.show()}],
['raid-lost','Замок в руках мёртвых','Выбить вожака и всех во дворе, вернуть души',()=>raid({d:4,on:2,loot:90}),async t=>{t.to(at_(t,'castle'),62);await t.show()}],
['kings-troll-crown','Каменная корона','Поднять корону, новая сила земли',()=>king(8),task(9)],
['kings-rune1','Первая руна гаснет','Осколок вкладывают в Меч великана',()=>king(9),task(14)],
['Глава вторая. Королева Топи'],
woe('well','Седая Ингрид','Три колодца, вода уходит, люди молодеют'),
['kings-witch','Хижина ведьмы','Записка в котле, вид на болота',()=>king(10),task(30)],
['kings-cocoons','Три кокона','Рубить коконы, твари рядом',()=>king(11),task(20)],
['kings-mirror','Золотое зеркальце','Взять осколок второй короны',()=>king(13),task(9)],
['kings-rune2','Вторая руна гаснет','Удары мечом теперь лечат',()=>king(14),task(14)],
['Глава третья. Вороний король'],
woe('young','Ингрид снова молодая','Осталась одна седая прядь'),
woe('crow','Петля для пастуха','Идти за Бьёрном в темноте, вороны, пёс Бран, петля'),
['kings-crow-tree','Воронье дерево','Стая над деревом, дорога к нему',()=>king(15),task(85,t=>t.G.RAVEN.place().at(0,0))],
['kings-fires','Три костра','Стоять у огня, пока не разгорится',()=>king(16),task(12)],
['kings-mask','Железная маска','Взять осколок третьей короны',()=>king(18),task(9)],
['kings-rune3','Третья руна гаснет','Плащ ворона: парить с высоты',()=>king(19),task(14)],
['Глава четвёртая. Король Песка'],
woe('name','Имена под песком','Вспомнить имена, доски под песком, камень с именами'),
['kings-grave','Могила без имени','Пустыня, игла и корона в песке',()=>king(20),task(50)],
['kings-mirrors','Три зеркала','Луч проходит по зеркалам до короны',()=>king(21),task(12)],
['kings-sceptre','Скипетр солнечных часов','Взять осколок четвёртой короны',()=>king(23),task(9)],
['kings-rune4','Четвёртая руна гаснет','Рывок уносит вдвое дальше',()=>king(24),task(14)],
['Глава пятая. Утонувшая королева'],
woe('face','Лицо Лив','Она стоит у камня с именами и тает'),
woe('sea','Лунатики','Нести спящих к огню, ответить песне Ингрид у воды'),
['kings-shoal','Поющая отмель','Песня из-под воды, восточный берег',()=>king(25),task(50)],
['kings-bells','Песня под водой','Запомнить порядок и повторить на колоколах',()=>king(26),task(12)],
['kings-ring','Обручальное кольцо','Взять осколок пятой короны',()=>king(28),task(9)],
['kings-rune5','Пятая руна гаснет','Теперь можно идти по воде',()=>king(29),task(14)],
['Глава шестая. Король-Корень'],
woe('girl','Пустая постель','Арне молчит, следы Сольвейг в траве'),
['kings-arne','Похищенная девочка: Арне','Вести Арне через лес и беречь от пней',()=>king(30),task(16)],
['kings-druids','Круг друидов','Пять друидов, у каждого своя сила',()=>king(30),async t=>{const D=t.G.DRUIDS;t.to(D.at(),5);await t.skip(.4);const a=await t.until(()=>D.arne,15);t.put(a.g.position.x+2,a.g.position.z+2);await t.until(()=>D.st==='lead',12);const s=D.spot(),x=s.x+s.dx*24.6,z=s.q+s.dz*24.6;t.put(x+s.dx*3,z+s.dz*3);t.face([s.x,s.q]);a.g.position.set(x,t.H(x,z),z);await t.until(()=>D.st!=='lead',15);await t.skip(.4)}],
['kings-roots','Корни в Сольвике','Три узла, вырвать людей из корней',()=>king(31),task(16)],
['kings-glade','Красная поляна','Лес закрывается за спиной',()=>king(31,{undroot:1}),task(55)],
['kings-heart','Сердце-семя','Взять осколок шестой короны',()=>king(33),task(9)],
['kings-rune6','Шестая руна гаснет','Тяжёлый удар поднимает корни',()=>king(34),task(14)],
['Глава седьмая. Дракон'],
woe('fork','Вилы и факелы','Вечер перед драконом: вилы, дверь, шёпот, люди у колокола'),
['kings-march','Поход к Дракону','Люди берут вилы и факелы и идут следом',()=>king(35),task(9)],
['kings-ballista','Сбить дракона','Три баллисты, золотое кольцо на прицеле',()=>king(36),task(8)],
['kings-horn','Рог с короной','Взять осколок последней короны',()=>king(38),task(9)],
['kings-rune7','Седьмая руна гаснет','Огонь дракона в мече',()=>king(39),task(14)],
woe('graves','Камни у дверей','После дракона: камень под каждым именем',{buried:0}),
['Глава восьмая. Дверь под вулканом'],
['kings-fang','Клык змея','Взять клык-ключ у мёртвого змея',()=>king(40,{serpDead:1}),async t=>{await t.until(()=>t.G.SERP.near(),15);const n=t.G.SERP.near();t.to([n.x,n.z],6);await t.skip(.4)}],
['kings-door','Последняя дверь','Клык открывает дверь, за ней письмо',()=>king(40,{serpDead:1,fang:1}),async t=>{await t.until(()=>t.G.SERP.near(),15);const n=t.G.SERP.near();t.to([n.x,n.z],12);await t.skip(.4)}],
['act8-door','Последняя дверь: прощание','Письмо Сигрид, Вельгар, Ингрид, Арне с дракончиком, Торстейн',()=>king(41,{fin:null}),async t=>{t.to(t.G.SERP.door,6);await t.until(()=>t.G.TALE.on,20);await t.show()}],
['act8-floor','Чёрный пол','Те, кого он потерял, говорят по дороге к отцу',()=>king(41),last(121)],
['act8-morning','Воспоминание: утро до пепла','Лив, кузница, костёр, все живы',()=>king(41),async t=>{t.to(t.G.SERP.door,8);t.G.TALE.go(122);await t.show()}],
['kings-father','Спуск к отцу','Король Харальд ждёт, бой начинается сразу',()=>king(41),task(12)],
['Боссы'],
['boss-troll','Король-Тролль','Подрубить ноги, взобраться к короне',()=>king(7),boss('TROLL','troll')],
['boss-troll-2','Король-Тролль: вторая фаза','Одна трещина на короне, он злее',()=>king(7,{tph:1}),boss('TROLL','troll')],
['boss-troll-3','Король-Тролль: третья фаза','Две трещины, последний подъём',()=>king(7,{tph:2}),boss('TROLL','troll')],
['boss-queen','Королева Топи','Корни, песня, омут под ногами',()=>king(12),boss('QUEEN','queen')],
['boss-queen-2','Королева Топи: вторая фаза','Она прячется за коконами',()=>king(12,{qph:1}),boss('QUEEN','queen')],
['boss-queen-3','Королева Топи: третья фаза','Двойники, найти настоящую',()=>king(12,{qph:2}),boss('QUEEN','queen')],
['boss-raven','Вороний король','Бить, когда он пикирует',()=>king(17),boss('RAVEN','crows')],
['boss-raven-2','Вороний король: вторая фаза','Одна рана, стая гуще',()=>king(17,{rph:1}),boss('RAVEN','crows')],
['boss-raven-3','Вороний король: третья фаза','Две раны, затмение',()=>king(17,{rph:2}),boss('RAVEN','crows')],
['boss-sand','Король Песка','Заманить его в колонну',()=>king(22),boss('SAND','sand')],
['boss-sand-2','Король Песка: вторая фаза','Ветер, прятаться за колоннами',()=>king(22,{sph:1}),boss('SAND','sand')],
['boss-sand-3','Король Песка: третья фаза','Две раны, колонн всё меньше',()=>king(22,{sph:2}),boss('SAND','sand')],
['boss-siren','Утонувшая королева','Звон колокола для неё хуже меча',()=>king(27),boss('SIREN','siren')],
['boss-siren-2','Утонувшая королева: вторая фаза','Прилив, успеть на камень',()=>king(27,{wph:1}),boss('SIREN','siren')],
['boss-siren-3','Утонувшая королева: третья фаза','Две раны, песня и волны вместе',()=>king(27,{wph:2}),boss('SIREN','siren')],
['boss-root','Король-Корень','Терновник сжимается, рубить ветви',()=>king(32),boss('ROOT','root')],
['boss-root-2','Король-Корень: вторая фаза','Узлы под землёй',()=>king(32,{oph:1}),boss('ROOT','root')],
['boss-root-3','Король-Корень: третья фаза','Две раны, клетка из корней',()=>king(32,{oph:2}),boss('ROOT','root')],
['boss-dragon','Дракон на вершине','Огонь, крылья, баллисты на пике',()=>king(37),dragon],
['boss-dragon-2','Дракон: вторая фаза','Одна рана, он уходит в небо',()=>king(37,{dph:1}),dragon],
['boss-dragon-3','Дракон: третья фаза','Две раны, огонь по кругу',()=>king(37,{dph:2}),dragon],
['boss-serpent','Огненный змей: погоня с кратера','Бежать вниз, он за спиной',()=>king(40),serpent('rim')],
['boss-serpent-pillars','Огненный змей: бой у столбов','Заманить его головой в столб три раза',()=>king(40),serpent('grove')],
['boss-ash','Король пепла: дар тролля','Начало боя с отцом, камни',()=>king(41),ash(0)],
['boss-ash-2','Король пепла: дар Королевы','Зеркала и двойники',()=>king(41),ash(1)],
['boss-ash-3','Король пепла: дар ворона','Стая и налёты сверху',()=>king(41),ash(2)],
['boss-ash-memory','Король пепла: воспоминание','Сольвик до Ночи пепла посреди боя',()=>king(41),ash(3)],
['boss-ash-4','Король пепла: дар песка','Песок и ветер',()=>king(41),ash(3,1)],
['boss-ash-5','Король пепла: дар воды','Волны в кратере',()=>king(41),ash(4)],
['boss-ash-6','Король пепла: дар корней','Корни из-под пепла',()=>king(41),ash(5)],
['boss-ash-7','Король пепла: дар дракона','Последний дар, огонь',()=>king(41),ash(6)],
['Финалы'],
['final-choice','Выбор финала','Отец на коленях, три решения',()=>king(41),kneel],
['final-1','Финал первый','Второй глаз загорается, трон отца',()=>king(41),final(1)],
['final-2','Финал второй','Доспехи сняты, Сольвик отстраивается',()=>king(41),final(2)],
['final-3','Финал третий','Сад Сигрид на склоне вулкана',()=>king(41),final(3)],
['epilogue-1','Эпилог первого финала','Последние картины и слова',()=>two(king(42,{ending:1})),epilogue(1),{film:1}],
['epilogue-2','Эпилог второго финала','Последние картины и слова',()=>king(42,{ending:2}),epilogue(2),{film:1}],
['epilogue-3','Эпилог третьего финала','Последние картины и слова',()=>king(42,{ending:3}),epilogue(3),{film:1}],
['credits','Титры','Имена, музыка, выход в конце',()=>king(42),async t=>{await t.skip(.4);await t.show();t.G.credits(()=>{})},{still:1}],
['after-1','Остров после: король с двумя глазами','Орда ждёт приказов, оба глаза горят',()=>two(king(42,{ending:1})),task(10,t=>at_(t,'village')),{still:1}],
['after-2','Остров после: кузнец','Мирный Сольвик, мертвецов меньше',()=>king(42,{ending:2}),task(10,t=>at_(t,'village')),{still:1}],
['Беды деревни'],
['after-lady','Остров воительницей','Король вышел на остров в её теле',()=>king(42,{ending:2,she:1,hell:{saved:1,owl:4}}),task(10,t=>at_(t,'village')),{still:1}],
['trouble-dawn','Дракон на рассвете','Колокол, люди бегут, дракон уносит жителя',()=>king(9,{clock:.05}),async t=>{t.to(at_(t,'village'),14);await t.skip(.4);await t.until(()=>t.G.FOLK.list.length,25);await t.show(2.5);t.G.FOLK.test()}],
['trouble-news','Весть дозорного','Дракон прилетал, пока князя не было',()=>king(11,{folk:{gone:['brand','eyvind','astrid'],news:'astrid',dead:[]}}),task(12,t=>at_(t,'village')),{still:1}],
['trouble-roots','Корни хватают людей','Три узла, вырвать каждого, кого схватили',()=>king(31),task(16)],
['trouble-refugees','Беженцы у костра','Старик, женщина, ребёнок и мужчина греются у огня',()=>king(12),async t=>{t.to(t.G.TALE.fire,5);await t.skip(.4);await t.show()},{still:1}],
['trouble-lighthouse','Последний свет','Зажечь маяк на берегу, нужно десять дерева',()=>king(14,{wood:12}),async t=>{t.to(at_(t,'light'),14);await t.skip(.4);await t.show()}],
['Оборона замка: волны'],
['siege-lesson','Обучающий бой','Первые шаги новичка, задания по порядку',()=>siege({}),async t=>{t.G.train();await t.show()},{still:1}],
['siege-build','Замок до первой волны','Строить пушки и стены с начальными деньгами',()=>siege({w:1,next:300,bare:1}),0],
['siege-wave1','Первая волна','Враг идёт с севера, пушек почти нет',()=>siege({w:1}),0],
['siege-wave3','Третья волна: большие головы','Смешная волна, враги видны издалека',()=>siege({w:3}),0],
['siege-wave7','Седьмая волна: кровавая','Враги быстрее, монет больше',()=>siege({w:7}),0],
['siege-wave9','Девятая волна: туман','Дальше десяти шагов почти не видно',()=>siege({w:9}),0],
['siege-wave12','Двенадцатая волна: середина','Две дороги, войско и пушки второй ступени',()=>siege({w:12}),0],
['siege-wave19','Девятнадцатая волна: три дороги','Много врагов сразу, скорость игры',()=>siege({w:19}),0],
['siege-wave28','Двадцать восьмая волна: поздняя','Четыре стороны, самый тяжёлый обычный бой',()=>siege({w:28}),0],
['Оборона замка: боссы'],
['siege-lady','Оборона воительницей','Двенадцатая волна в её теле: два кинжала, оружие на спине, все удары',()=>siege({w:12,set:{she:1}}),0],
['siege-ninja','Оборона ниндзя','Двенадцатая волна в его теле: клинки, шаг тени [Shift], звёзды [1–3], дым [F], танец клинков [E], обратно [R]',()=>siege({w:12}),async t=>{await t.show(.3);const r=PI/4,x=-17.4-1.75*cos(r)+2.7*sin(r),z=-17.4+1.75*sin(r)+2.7*cos(r);t.hero.position.set(x,t.G.GY(x,z),z);t.hero.rotation.y=t.S.camYaw=r;await t.wait(.4);if(!t.G.SHIN.press())throw Error('ниндзя не принял короля');await t.show()}],
['siege-butcher','Мясник','Пятая волна, рывок к воротам',()=>siege({w:5,kind:0}),0],
['siege-necromancer','Некромант','Десятая волна, поднимает мёртвых',()=>siege({w:10,kind:1}),0],
['siege-golem','Голем','Пятнадцатая волна, удар по земле',()=>siege({w:15,kind:2}),0],
['siege-thunder','Громовержец','Двадцатая волна, молнии бьют по пушкам',()=>siege({w:20,kind:3}),0],
['siege-firelord','Огненный лорд','Двадцать пятая волна, пламя у стен',()=>siege({w:25,kind:4}),0],
['siege-deadking','Король мёртвых','Тридцатая волна, все силы сразу',()=>siege({w:30,kind:5}),0],
['siege-victory','Победа в обороне','Итог битвы, медали и выбор дальше',()=>siege({w:30,next:300}),async t=>{await t.show(1.5);t.G.finish(true)},{still:1}],
['Комнаты замка'],
['room-hall','Тронный зал: вход','Дверь, колонны, трофеи семи королей',()=>rest(),room()],
['room-lady','Воительница у трона','Стоит на верхней ступени, встречает князя и следит за ним взглядом',()=>rest(),async t=>{await room('throne',6)(t);const h=t.hero.position;h.set(1.4,0,-8.4);t.hero.rotation.y=t.S.camYaw=atan2(2.2-h.x,-12.35-h.z);await t.show()},{still:1}],
['room-queen','Королева у трона','Жена короля: ходит по залам, стоит, сидит у огня в штабе, замечает короля и говорит с ним',()=>rest(),async t=>{await room('throne',6)(t);const h=t.hero.position;h.set(-1.2,0,-8.4);t.hero.rotation.y=t.S.camYaw=atan2(-2.2-h.x,-12.35-h.z);await t.show()},{still:1}],
['room-possess','Вселиться в воительницу','Стоишь рядом с ней: нажми R, дым перейдёт в её тело, доспехи сядут на трон',()=>rest(),async t=>{await room('throne',6)(t);const h=t.hero.position;h.set(.9,.9,-9.9);t.hero.rotation.y=t.S.camYaw=atan2(2.2-h.x,-12.35-h.z);await t.until(()=>t.G.room.lady.ready,20);await t.show()},{still:1}],
['room-return','Вернуться в доспехи','Король в теле воительницы, доспехи на троне: подойди и нажми R',()=>siege({w:10,next:900,set:{she:1}}),async t=>{await room('throne',6)(t);const h=t.hero.position;h.set(.5,0,-8);t.hero.rotation.y=t.S.camYaw=PI;await t.show()},{still:1}],
['room-throne','Трон и указ','Сесть на трон, выбрать указ на волну',()=>rest(),room('throne',2.2)],
['room-wall','Стена развития','Камни умений, цена и что они дают',()=>rest(),async t=>{await room('wall',1.2)(t);t.S.choosing='wall';t.G.WALL.show()},{still:1}],
['room-treasury','Казна','Вложить монеты, доход виден',()=>rest(),room('gold',2)],
['room-guns','Оружие на стене','Четыре ружья, взять и сравнить',()=>rest(),room('guns',1.4)],
['room-forge','Кузница замка','Заточить меч и починить доспех',()=>rest(),room('forge',2)],
['room-store','Кладовая','Припасы и цены',()=>rest(),room('store',1.6)],
['room-arms','Оружейная','Войско короля и его цена',()=>rest(),room('arms',2)],
['room-egg','Гнездо дракона','Купить и согреть яйцо',()=>rest(),room('egg',2.4)],
['room-table','Штаб: стол битвы','Карта боя, отряд выходит к врагу',()=>rest(),room('table',3.4)],
['room-advisor','Вельгар, советник','Что он советует перед волной',()=>rest(),room('advisor',1.7)],
['room-trophies','Трофеи боссов','Головы и что о них сказано',()=>rest(),room('troph',2)],
['room-runes','Башня: руны','Круг рун и их выбор',()=>rest(),room('rune',2,4.8)],
['room-telescope','Башня: у подзорной трубы','Подойти к трубе, понятно ли, что в неё смотрят',()=>rest(),room('eye',1.8,4.8)],
['spyglass','Подзорная труба','Звёзды и предзнаменования, управление',()=>rest(),async t=>{await room('eye',1.6,4.8)(t);await t.wait(.3);t.G.gaze()},{still:1}],
['room-balcony','Балкон короля','Вид на двор сверху, выход и вход',()=>rest(),async t=>{await room('balc',1.4,4.8)(t);t.G.leaveRoom(true)},{still:1}],
['room-brew','Башня рун: зелья','Сварить зелье на следующую волну',()=>rest(),room('brew',0,4.8)],
['room-warden','Начальник охраны','Сидит за столом в темнице, встаёт, выходит к арке и докладывает о пленных',()=>rest({cap:1}),async t=>{await room('dunout',0,-4.8)(t)}],
['room-cells','Темница','Пленники: допросить или обратить',()=>rest({cap:1}),async t=>{await room('cells',1.8,-4.8)(t)}],
['shop','Магазин','Оружие и снаряжение, цены и описания',()=>rest(),async t=>{await t.show(.3);t.G.openShop()},{still:1}],
['contract','Контракт на волну','Две сделки и отказ, понятен ли риск',()=>rest(),async t=>{await t.show(.5);t.G.contract()},{still:1}],
['Разорение Сольвика'],
['sack-dog','Клык в лесу','Пса держат корни: слышно ли лай, понятно ли, что рубить',()=>sacked({p:1,dog:[600,-780]}),async t=>{t.to([600,-780],16);await t.show(2)}],
['sack-ruins','Сольвик горит','Руины, громилы с брёвнами, дым. Люди в погребе у колодца',()=>sacked({p:2,free:1,alarm:1,dog:[600,-780]}),async t=>{t.to(VIL,74);await t.show(2)}],
['sack-choice','Судьба Сольвика','Решить самому или дать людям голос, замок или стройка',()=>sacked({p:4,t4:20,out:1}),async t=>{t.to(VIL,7);await t.show(2)}],
['town-houses','Стройка с нуля','Жители поднимают сгоревшие дома один за другим',()=>sacked({p:5,choice:'stay',hb:4.6,hn:2,nn:0}),async t=>{t.to(VIL,14);await t.show(3)}],
['town-wall','Новая стена','Светлые контуры, цены, ниндзя носят камень и дерево',()=>newTown({wb:[0,1,2,8,14],wt:0},{wood:900,stone:900}),async t=>{t.to(VIL,24);await t.show(2)}],
['town-whole','Новый Сольвик','Лестница, ход по стене, башни с катапультами, места для пушек',()=>newTown({guns:{'6.0':1,'7.0':2}},{wood:600,stone:600}),async t=>{t.to(VIL,24);await t.show(2)}],
['town-raid','Набег на Сольвик','Ворота, таран, лестницы, жители с копьями и топорами, ниндзя на стене',()=>newTown({guns:{'6.0':1,'6.1':1,'7.0':1,'7.1':1},rs:{n:2,d:4.605,warned:1}},{wood:200,stone:200}),async t=>{t.to(VIL,20);await t.show(8)}],
['yard-town','Сольвик у замка','Двор за второй стеной, улица, колокол, оружейная',()=>sacked({p:5,choice:'castle',mv:3,moved:1,seen:1}),async t=>{t.to(at_(t,'castle'),48);await t.show(2)}],
['yard-raid','Осада: жители на стене','Встать на оборону: люди берут оружие и идут к воротам и на стену',()=>sacked({p:5,choice:'castle',mv:3,moved:1,seen:1},{},{d:4,on:1,T:300,t:200}),async t=>{t.to(at_(t,'castle'),64);await t.show()}],
['Арена'],
['duel-blade','Дуэль: Сигурд Семь Ран, путь меча','Быстрые серии бота, парирование, читается ли замах',()=>duel('fire','blade'),0,{still:1}],
['duel-fire','Дуэль: Ивар Уголёк, путь огня','Стрелы издали, кольцо огня, горящая земля',()=>duel('blade','fire'),0,{still:1}],
['duel-stone','Дуэль: Торгрим Скала, путь стойкости','Крепкий блок бота, каменная кожа',()=>duel('blade','stone'),0,{still:1}],
['duel-last','Дуэль: решающий раунд','Кровавая луна, счёт один на один',()=>duel('fire','stone'),async t=>{t.G.PVP.open('fire','stone',true);const D=t.G.PVP.D;D.F.wins[0]=D.F.wins[1]=1;D.F.round=3;t.G.PVP.arena.mood(1,true);await t.until(()=>D.ph==='go',15,16);await t.show()},{still:1}],
['duel-end','Дуэль: выбор победителя','Кнопки «Пощадить», «Добить», «Казнить» и своя у каждого пути',()=>duel('blade','fire'),duelEnd('blade','fire',0),{still:1}],
['duel-end-fire','Дуэль: выбор, путь огня','Четвёртая кнопка: ядерная стрела',()=>duel('fire','stone'),duelEnd('fire','stone',0),{still:1}],
['duel-end-stone','Дуэль: выбор, путь стойкости','Четвёртая кнопка: хребет горы, голыми руками',()=>duel('stone','blade'),duelEnd('stone','blade',0),{still:1}],
['duel-head','Дуэль: казнь «Снять корону»','Обезглавливание',()=>duel('blade','stone'),duelEnd('blade','stone',0,'head'),{still:1}],
['duel-half','Дуэль: казнь «Надвое»','Разрубить пополам',()=>duel('blade','fire'),duelEnd('blade','fire',0,'half'),{still:1}],
['duel-split','Дуэль: казнь «От короны до пят»','Две половины расходятся, между ними виден победитель',()=>duel('blade','stone'),duelEnd('blade','stone',0,'split'),{still:1}],
['duel-impale','Дуэль: «Вознесение»','Поднять на клинок, путь меча',()=>duel('blade','fire'),duelEnd('blade','fire',0,'impale'),{still:1}],
['duel-nuke','Дуэль: «Ядерная стрела»','Выстрел в небо и взрыв за спиной, путь огня',()=>duel('fire','stone'),duelEnd('fire','stone',0,'nuke'),{still:1}],
['duel-back','Дуэль: «Хребет горы»','Голыми руками через колено, путь стойкости',()=>duel('stone','fire'),duelEnd('stone','fire',0,'back'),{still:1}],
['duel-mercy','Дуэль: «Пощада»','Меч опущен, соперник встаёт',()=>duel('blade','stone'),duelEnd('blade','stone',0,'mercy'),{still:1}],
['duel-fall','Дуэль: падение короля','Победил бот: последние вздохи короля, потом решение бота',()=>duel('blade','fire'),duelEnd('blade','fire',1),{still:1}],
['Спуск в ад'],
['hell-owl','Сова на кладбище','Подойти и послушать четыре раза, третий раз издалека',()=>hell(0,{x:803,z:-553}),0,{still:1}],
['hell-pool','Лужа за вулканом','Подняться по базальтовой лестнице и войти в лаву',()=>hell(0,{x:-322,z:984,hell:{test:1,owl:4}}),0,{still:1}],
['hell-1','Круг первый: Перекличка','Встать в строй и дойти до ворот',()=>hell(210),0],
['hell-rogach','Рогач','Стая летунов, потом бык на ящерном хвосте',()=>hell(215),0],
['hell-pass','Огненный перевал','Узкая дорога, ветер, лужи огня',()=>hell(217),0],
['hell-river','Река лавы','Пробежать или перелететь стаей',()=>hell(217,{},3),0],
['hell-maw','Глоть','Отскочить от руки и рубить её, пока торчит в земле',()=>hell(217,{},4),0],
['hell-2','Круг второй: Жадность','Золото тянет вниз, Гребуны тащат в огонь',()=>hell(220),0],
['hell-gornilo','Горнило','Бой на железной плите',()=>hell(220,{},1),0],
['hell-nenaeda','Ненаеда','Кормить золотом, пока не треснет пол',()=>hell(225),0],
['hell-3','Круг третий: Скверна','Взять факел и поджечь смолу перед собой',()=>hell(230),0],
['hell-twoface','Двуликий','Бить ту морду, которая спит',()=>hell(230,{},1),0],
['hell-degot','Дёготь','Поджечь озеро с трёх берегов и успеть на камень',()=>hell(235),0],
['hell-4','Круг четвёртый: Обман','Ложный Солвик: следы есть только у живых',()=>hell(240),0],
['hell-duel','Бой с незнакомкой','Три части, в конце «Пощадить»',()=>hell(242,{},1),0],
['hell-weeper','Плакальщица','Камень в рот, когда свет дойдёт до горла',()=>hell(244,{},1),0],
['hell-child','Маленькая Лив у двери','Пройти мимо',()=>hell(246,{},2),0],
['hell-5','Круг пятый: Злоба','Сначала разорвать цепь, потом бить Терзателя',()=>hell(250),0],
['hell-six','Шестирукий','Бить навстречу удару, руки отлетают по одной',()=>hell(250,{},1),0],
['hell-pair','Рогач и Горнило вдвоём','Встать между ними, чтобы один снёс другого',()=>hell(250,{},2),0],
['hell-zlorada','Злорада','Разорвать девять цепей, её саму не бить',()=>hell(255),0],
['hell-6','Круг шестой: Безвременье','Тень повторяет короля через десять секунд',()=>hell(260),0],
['hell-brothers','Братья на цепи','Увести младшего и перерубить натянутую цепь',()=>hell(260,{},2),0],
['hell-clock','Часоед','Бить вместе со своей тенью, пока он ест',()=>hell(265),0],
['hell-7','Круг седьмой: Чужая кожа','Сшитые, тень без хозяина у костра и ползучая скала',()=>hell(270),0],
['hell-shell','Панцирник','Забежать под него, когда он прыгнул',()=>hell(270,{},2),0],
['hell-smoke','Ворота из игл','Без доспехов: вселиться в гончую, громилу и летуна, снять незнакомку с колеса',()=>hell(274),0],
['hell-tailor','Портной','Рвать с него доспехи чужими шкурами, потом добить вдвоём',()=>hell(277),0],
['hell-8','Круг восьмой: Глотка','Прыжок в колодец и бой в воздухе спина к спине',()=>hell(280),0],
['hell-kettle','Котёл','Выбить пробку у него со спины',()=>hell(280,{},1),0],
['hell-carrier','Носильщик','Бить в хромое колено, Искры взрываются среди своих',()=>hell(280,{},2),0],
['hell-mute','Немая','Вести её вниз, шагая по загривку, и пробить пять полов',()=>hell(285),0],
['hell-9','Дно ада','Чёрная равнина и дом из демонских щитов: узнавание',()=>hell(290),0],
['hell-thousand','Тысяча: спина к спине','Бой вдвоём, смена тел на Ё',()=>hell(290,{},1,{left:1000}),0],
['hell-levers','Тысяча: её дом','Дёргать рычаг, который кричит Лив',()=>hell(290,{},1,{left:800}),0],
['hell-tower','Тысяча: живая башня','Подрубить башню снизу, пока не доросла до крыши',()=>hell(290,{},1,{left:600}),0],
['hell-souls','Тысяча: освобождённые','Души с пятого круга дерутся рядом',()=>hell(290,{},1,{left:400,souls:9}),0],
['hell-dark','Тысяча: тьма доспехов','Держать удар и вовремя отпустить',()=>hell(290,{},1,{left:200}),0],
['hell-palach','Палач Орды','Ударить навстречу топору и держать, пока бьёт Лив',()=>hell(290,{},2),0],
['hell-up','Дорога наверх','Бежать за Лив через обломки кругов',()=>hell(297),0],
['hell-gate','Перечень считает снова','Ворота в конце дороги наверх',()=>hell(297,{},0,{sec:8}),0],
['hell-after','Лив рядом','Остров после спасения: отпустить и позвать её, поменяться местами',()=>king(12,{hell:{saved:1,owl:4,tipT:20},mate:1,x:-306,z:1000}),0],
['hell-rite','Беда: последнее имя с Лив','Вспомнить имена, потом Лив держит камень, и имя матери они режут вдвоём',()=>king(WOE.name,{woes:woesBy(WOE.name,'name'),hell:{saved:1,owl:4},mate:1}),trouble],
['hell-act8','Чёрный пол с Лив','Маленькой Лив на полу нет, взрослая идёт рядом и спрашивает отца',()=>king(41,{hell:{saved:1,owl:4},mate:1}),last(121)],
['hell-lost-1','Финал первый с Лив','Он её не узнаёт, она уводит людей и сама закрывает ворота',()=>king(41,{hell:{saved:1,owl:4},mate:1}),final(1)],
['hell-lost-3','Финал третий с Лив','Слова Лив перед шагом в лаву',()=>king(41,{hell:{saved:1,owl:4},mate:1}),final(3)],
['hell-memory','Ад после третьего финала: воспоминание','Сова говорит иначе, лужа открыта. После ада король у лужи один',()=>king(42,{ending:3,hell:{owl:0},x:-306,z:1000}),0,{still:1}],
['hell-home','Эпилог второго финала с Лив','Лив учит Сольвейг держать нож',()=>king(42,{ending:2,hell:{saved:1,owl:4}}),epilogue(2),{film:1}],
['hell-toy','Дракончик для Сольвейг','Подойти с Лив к Сольвейг в Сольвике',()=>king(12,{hell:{saved:1,owl:4},mate:1}),task(10,t=>at_(t,'village')),{still:1}],
['Два королевства'],
['realms','Два королевства: партия с начала','Добыча, казарма (B), отряд, приказы 1–4, карта (M)',()=>({}),t=>t.G.REALM.start('even'),{still:1}],
['realms-mid','Два королевства: 14-я минута','Отряды собраны, враг уже нашёл тебя',()=>({}),t=>t.G.REALM.start('even',5,840),{still:1}],
['realms-moon','Два королевства: кровавая луна','Двадцать минут после первой встречи: ворота рушатся у обоих',()=>({}),t=>t.G.REALM.start('even',12,1545),{still:1}],
];
export{PLACES};export const ROWS=PLACES.filter(r=>r.length>1);
