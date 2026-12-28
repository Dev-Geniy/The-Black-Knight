// ===== the legacy of the line: what stays with the player after every castle defence, won or lost.
// Waves held give glory; glory is spent here on gifts that wait for him at the start of the next battle. Every day three errands, the same for everybody,
// count over all battles of that day. Kept in the browser under 'bk-legacy'. game.js tells of deeds with tell(), of waves with wave(), and asks for gifts with up().
// The trial of the day is fought without gifts: it is the same battle for everyone.
import {today} from './daily.js';
const KEY='bk-legacy';
export const GIFTS=[
 {id:'gold',i:'🪙',n:'Казна предков',d:'Больше монет в начале боя',max:5,c:10,f:n=>`+${n*60} монет`},
 {id:'gate',i:'🚪',n:'Северный рубеж',d:'Северная сторона уже стоит, когда ты приходишь',max:3,c:12,f:n=>['','ворота','ворота и стены','ворота и стены из камня'][n]},
 {id:'base',i:'🏰',n:'Крепкий двор',d:'Замок выдержит больше прорывов',max:5,c:10,f:n=>`прочность +${n*2}`},
 {id:'men',i:'🪖',n:'Верная стража',d:'Воины стоят на стенах с первой волны',max:3,c:15,f:n=>`${n} ${n>1?'воина':'воин'}`},
 {id:'boss',i:'⚔️',n:'Гроза вожаков',d:'Любой урон по вожакам сильнее',max:5,c:12,f:n=>`+${n*5}%`},
 {id:'sword',i:'🗡️',n:'Закалённый клинок',d:'Меч короля закалён ещё до боя',max:2,c:25,f:n=>`закалка ${n}`},
 {id:'seal',i:'❖',n:'Печати рода',d:'Печати для Стены рода в начале боя',max:3,c:20,f:n=>`${n} ${n>1?'печати':'печать'}`},
 {id:'nuke',i:'🏹',n:'Тугая тетива',d:'Ядерная стрела в начале боя уже копит силу',max:3,c:10,f:n=>`заряд ${35+n*15}%`}];
export const cost=(g,n)=>g.c*(n+1);
export const RANKS=[[0,'Кузнец'],[40,'Оруженосец'],[120,'Страж ворот'],[300,'Рыцарь мёртвых'],[600,'Барон костей'],[1100,'Лорд осады'],[1800,'Хозяин стен'],[3000,'Тёмный король']];
export const rankAt=all=>{let i=0;while(RANKS[i+1]&&all>=RANKS[i+1][0])i++;return{i,n:RANKS[i][1],from:RANKS[i][0],to:RANKS[i+1]?RANKS[i+1][0]:0,next:RANKS[i+1]?RANKS[i+1][1]:''}};
// the errands: ev is the deed that game.js tells of, top: the best one counts and not the sum
export const ERRANDS=[
 {id:'mine',ev:'mine',n:[60,90,120],t:n=>`Срази ${n} врагов своей рукой`},
 {id:'head',ev:'head',n:[8,12],t:n=>`Убей ${n} врагов выстрелом в голову`},
 {id:'boss',ev:'boss',n:[1,2],t:n=>n>1?`Повергни ${n} вожаков`:'Повергни вожака'},
 {id:'clean',ev:'clean',n:[4,6],t:n=>`Отбей ${n===4?'4 волны':'6 волн'} без прорывов`},
 {id:'mod',ev:'mod',n:[2,3],t:n=>`Доведи ${n} пушки до модификации`},
 {id:'combo',ev:'combo',top:1,n:[12,18],t:n=>`Собери комбо ×${n}`},
 {id:'air',ev:'air',n:[20,35],t:n=>`Сожги ядерной стрелой ${n} врагов`},
 {id:'squad',ev:'squad',n:[3,5],t:n=>n===3?'Отправь 3 отряда ниндзя':'Отправь 5 отрядов ниндзя'},
 {id:'far',ev:'wave',top:1,n:[8,12],t:n=>`Отбей волну ${n}`},
 {id:'other',ev:'other',n:[25,40],t:n=>`Срази ${n} врагов в теле Лив, Ольги или ниндзя`},
 {id:'thief',ev:'gold',n:[2,3],t:n=>`Поймай ${n} золотых воров`},
 {id:'cage',ev:'cage',n:[2,3],t:n=>`Возьми в темницу ${n} пленников`},
 {id:'law',ev:'law',n:[2,3],t:n=>`Издай ${n} указа с трона`}];
export const PAY=8,ALL3=10;
const seed=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// three different errands a day
export function errands(key=today()){const r=seed('errand'+key),L=ERRANDS.slice(),o=[];let q=r;for(let i=0;i<3;i++){q=Math.imul(q^q>>>13,1540483477)>>>0;const e=L.splice(q%L.length,1)[0],n=e.n[(q>>>9)%e.n.length];o.push({id:e.id,ev:e.ev,top:e.top,n,t:e.t(n)})}return o}
const fresh=()=>({g:0,all:0,up:{},day:{k:'',p:[0,0,0]}}),num=v=>Math.max(0,Math.floor(+v)||0);
let M=null;
export function load(){if(!M){M=fresh();try{const o=JSON.parse(localStorage.getItem(KEY)||'{}')||{};M.g=num(o.g);M.all=Math.max(M.g,num(o.all));for(const q of GIFTS)M.up[q.id]=Math.min(q.max,num(o.up&&o.up[q.id]));if(o.day&&Array.isArray(o.day.p))M.day={k:String(o.day.k),p:[0,1,2].map(i=>num(o.day.p[i]))}}catch(e){}}
 const k=today();if(M.day.k!==k)M.day={k,p:[0,0,0]};return M}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
export const up=id=>load().up[id]||0;
// more glory: answers the new rank when it has risen
export function give(n){const o=load(),was=rankAt(o.all).i;n=Math.max(0,Math.round(n));o.g+=n;o.all+=n;keep();const r=rankAt(o.all);return r.i>was?r:null}
export function buy(id){const o=load(),q=GIFTS.find(q=>q.id===id),n=o.up[id]||0;if(!q||n>=q.max||o.g<cost(q,n))return false;o.g-=cost(q,n);o.up[id]=n+1;keep();return true}
// all glory put into the gifts can be taken back for nothing
export function reset(){const o=load();let s=0;for(const q of GIFTS){for(let i=0;i<(o.up[q.id]||0);i++)s+=cost(q,i);o.up[q.id]=0}o.g+=s;keep();return s}
export const day=()=>{const o=load();return errands(o.day.k).map((e,i)=>({...e,p:Math.min(e.n,o.day.p[i]),done:o.day.p[i]>=e.n}))};
// a deed: answers the errands that have just been finished, with what they paid
export function tell(ev,n=1){const o=load(),E=errands(o.day.k),l=[];let hit=false;E.forEach((e,i)=>{if(e.ev!==ev||o.day.p[i]>=e.n)return;const v=e.top?Math.max(o.day.p[i],n):o.day.p[i]+n;if(v===o.day.p[i])return;hit=true;o.day.p[i]=Math.min(e.n,v);if(o.day.p[i]>=e.n)l.push({t:e.t,pay:PAY})});if(!hit)return l;
 if(l.length&&E.every((e,i)=>o.day.p[i]>=e.n))l.push({t:'Все поручения дня',pay:ALL3});for(const q of l)q.rank=give(q.pay);if(!l.length)keep();return l}
// what a held wave is worth: harder battles pay more
export const waveWorth=(w,clean,diff)=>Math.max(1,Math.round((1+(clean?1:0)+(w%5===0?3:0))*([.7,1,1.4,2][diff]||1)));
// ===== the page: rank, errands of the day, gifts
export const CSS=`.lg{display:grid;gap:18px}.lg .rk{background:#ffffff0a;padding:14px 16px}.lg .rk b{font:400 28px/1.1 Forum,serif;color:#ffe6b0}.lg .rk span{float:right;font-size:22px;color:#ffd35a}.lg .bar_{height:10px;margin:10px 0 6px;background:#0a0b0e;box-shadow:0 0 0 1px var(--line)}.lg .bar_ i{display:block;height:100%;background:linear-gradient(#ffd98a,#a8741c)}.lg small{font-size:15px;color:var(--mut)}
.lg h3{margin:0 0 8px;font:400 24px/1.2 Forum,serif}.lg ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.lg .er{grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}.lg .er li{display:grid;align-content:space-between;grid-template-columns:1fr auto;gap:4px 12px;padding:9px 14px;background:#ffffff0a}.lg .er li.ok{background:#ffd35a1c}.lg .er em{font-style:normal;color:#ffd35a;white-space:nowrap}.lg .er .bar_{grid-column:1/3;height:6px;margin:2px 0}
.lg .gf{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}.lg .gf li{display:flex;flex-direction:column;gap:5px;padding:12px 14px;background:#ffffff0a}.lg .gf b{font-size:18px;font-weight:700}.lg .gf p{color:#d6cebd;font-size:15px;line-height:1.3;flex:1}.lg .gf .now{color:#ffd35a}.lg .gf .km-b{min-height:44px;font-size:17px;padding:4px 14px}.lg .pips{letter-spacing:3px;color:#ffd35a;font-size:13px}`;
export function node(o={}){const d=document.createElement('div');d.className='lg';const draw=()=>{const m=load(),r=rankAt(m.all),E=day();
 d.innerHTML=`<div class="rk"><span>⚜ ${m.g}</span><b>${r.n}</b><div class="bar_"><i style="width:${r.to?Math.round((m.all-r.from)/(r.to-r.from)*100):100}%"></i></div><small>${r.to?`До звания «${r.next}» ещё ${r.to-m.all} славы.`:'Высшее звание рода.'} Славу дают отбитые волны, вожаки и поручения. Она остаётся с тобой, даже если замок пал.</small></div>
 <div><h3>Поручения дня</h3><ul class="er">${E.map(e=>`<li class="${e.done?'ok':''}"><span>${e.done?'✓ ':''}${e.t}</span><em>${e.done?'получено':`+${PAY} ⚜`}</em><div class="bar_"><i style="width:${Math.round(e.p/e.n*100)}%"></i></div><small>${e.p} из ${e.n}</small></li>`).join('')}</ul><small>Все три: ещё +${ALL3} ⚜. Считаются за все бои дня в защите замка, новые появятся в полночь.</small></div>
 <div><h3>Дары предков</h3><ul class="gf"></ul><small>Дары ждут тебя в начале каждого нового боя. В испытании дня они не действуют: оно одинаковое для всех.</small></div>`;
 const ul=d.querySelector('.gf');for(const q of GIFTS){const n=m.up[q.id]||0,li=document.createElement('li'),c=cost(q,n);li.innerHTML=`<b>${q.i} ${q.n}</b><div class="pips">${'●'.repeat(n)}${'○'.repeat(q.max-n)}</div><p>${q.d}${n?`<br><span class="now">Сейчас: ${q.f(n)}</span>`:''}</p>`;const b=document.createElement('button');b.type='button';b.className='km-b'+(n<q.max&&m.g>=c?' main':'');b.disabled=n>=q.max||m.g<c;b.textContent=n>=q.max?'Всё получено':`${q.f(n+1)} · ${c} ⚜`;b.onclick=e=>{e.stopPropagation();if(buy(q.id)){o.paid&&o.paid();draw()}};li.appendChild(b);ul.appendChild(li)}
 if(GIFTS.some(q=>m.up[q.id])){const b=document.createElement('button');b.type='button';b.className='km-b';b.style.marginTop='12px';b.textContent='Вернуть всю славу из даров';b.onclick=e=>{e.stopPropagation();reset();draw()};d.lastChild.appendChild(b)}};draw();return d}
// for the tests: what is read once is read again
export const _again=()=>{M=null};
