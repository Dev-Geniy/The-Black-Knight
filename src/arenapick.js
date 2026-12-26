// ===== the choice of the arena and of the level before a duel: the same reel and the same stones as in the defence of the castle.
// host: where it is put, sel: {arena, level, at} which is changed in place, X: {click, sfx, thud}, save(), go(): the fight begins, back()
import {makeRow,drive,arrows} from './reel.js';
import {ARENAS} from './arenakinds.js';
import {LEVELS} from './duel.js';
export const arenaPic=(id,k='')=>`img/arenas/${id}${k}.webp`;
export const PICKCSS=`#start#start .kings[data-v=arena]{overflow:hidden;touch-action:none;gap:6px;padding:calc(12px + env(safe-area-inset-top)) calc(20px + env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) calc(20px + env(safe-area-inset-left));background:#07080b!important}.kings[data-v=arena] header{position:relative;z-index:1}.kings header h2 small{margin-left:14px;font:400 19px Philosopher,serif;color:var(--k-mut,#a59c8a)}
.kka .bg{position:absolute;inset:0;z-index:-1;overflow:hidden}.kka .bg i{position:absolute;inset:-3%;background:center/cover;opacity:0;transition:opacity .7s;filter:blur(5px)}.kka .bg i.on{opacity:1}.kka .bg:after{content:"";position:absolute;inset:0;background:linear-gradient(#07080be6,#07080b8c 26% 60%,#07080bf2)}
.kka .mc.cur{box-shadow:0 0 0 3px var(--k-bone,#efe6d2),0 12px 30px #000c}
#start .kings[data-v=arena] .kka{display:flex;flex-direction:column;flex:1;min-height:0;gap:6px;--ch:min(calc(100vh - 340px),28vw,560px);--cw:calc(var(--ch)*1.72)}.kings[data-v=arena]{isolation:isolate}#start .kka .gob{position:absolute;right:0;bottom:12px}
@media (max-height:620px){#start .kings[data-v=arena] .kka{--ch:min(calc(100vh - 226px),30vw)}}
@media (max-height:430px){#start#start .kings[data-v=arena]{gap:2px;padding-top:calc(5px + env(safe-area-inset-top));padding-bottom:calc(5px + env(safe-area-inset-bottom))}#start .kings[data-v=arena] .kka{gap:2px;--ch:calc(100vh - 176px)}#start .kka .gob{bottom:4px;padding:5px 34px 5px 20px!important}}
@media (orientation:portrait) and (max-width:820px){#start .kings[data-v=arena] .kka{--cw:min(76vw,calc((100vh - 370px)*.86));--ch:calc(var(--cw)*1.16)}#start .kka .gob{position:static;width:100%}.kings[data-v=arena] header{flex-wrap:nowrap;gap:8px}.kings[data-v=arena] header h2{font-size:24px!important;white-space:nowrap}.kings header h2 small{display:none}}`;
export function makePick({host,sel,X,save,go,back,on,count}){
 const lv=Object.keys(LEVELS),q=s=>host.querySelector(s),mod=(v,n)=>v<0?0:v>=n?n-1:v;if(!LEVELS[sel.level])sel.level='even';if(!ARENAS.some(a=>a.id===sel.arena))sel.arena=ARENAS[0].id;
 host.innerHTML=`<div class="bg"><i></i><i></i></div><div class="reel"></div><footer><div class="stones" role="radiogroup" aria-label="Сложность">${lv.map((k,i)=>`<button type="button" role="radio" data-lv="${k}"><img class="rk" alt="" src="img/stones/${i}.webp"><img class="sw" alt="" src="img/stones/sword.webp"><b>${LEVELS[k].n}</b></button>`).join('')}</div><button class="big gob">В бой</button></footer>`;
 const reel=q('.reel'),st=q('.stones'),bg=host.querySelectorAll('.bg i');let row=null,arr=null,foot=false,lit=0,shown='',run=0,last=0,wt=0;
 const tell=()=>{const a=ARENAS[row.cur];sel.arena=a.id;save();arr(row);count(`${row.cur+1} из ${row.n}`);st.classList.toggle('lit',foot);if(shown!==a.id){shown=a.id;lit^=1;bg[lit].style.backgroundImage=`url(${arenaPic(a.id,'c')})`;bg[lit].classList.add('on');bg[lit^1].classList.remove('on')}};
 const by=d=>{const to=mod(row.cur+d,row.n);if(to===row.cur)return;row.cur=to;row.mark();foot=false;X.click();tell()};
 const stone=(k,snd=true)=>{sel.level=k;for(const b of st.children){const s=b.dataset.lv===k;b.classList.toggle('sel',s);b.setAttribute('aria-checked',s)}if(!snd)return;save();setTimeout(()=>{X.sfx('clang',.22,.7,.05);X.thud(.5,58)},190)};
 const stoneBy=d=>{const to=lv[mod(lv.indexOf(sel.level)+d,lv.length)];if(to!==sel.level)stone(to)};
 for(const b of st.children)b.onclick=()=>{b.blur();if(b.dataset.lv!==sel.level)stone(b.dataset.lv)};q('.gob').onclick=()=>{X.click();go()};
 st.addEventListener('wheel',e=>{e.preventDefault();if(e.timeStamp-wt<110)return;wt=e.timeStamp;stoneBy(Math.sign(e.deltaY))},{passive:false});
 // the arrows walk over the cards, down goes to the stones, up comes back
 addEventListener('keydown',e=>{if(!on()||!row)return;const c=e.code,x=c==='ArrowLeft'||c==='KeyA'?-1:c==='ArrowRight'||c==='KeyD'?1:0;
  if(x)foot?stoneBy(x):by(x);else if(c==='ArrowDown'||c==='KeyS'){foot=true;st.classList.add('lit')}else if(c==='ArrowUp'||c==='KeyW'){foot=false;st.classList.remove('lit')}else if(c==='Home'||c==='End')by(c==='Home'?-99:99);else if(c==='Escape')back();else if(c==='Enter'||c==='Space'){if(e.target.closest&&e.target.closest('button'))return;X.click();go()}else return;e.preventDefault();e.stopImmediatePropagation()});
 addEventListener('resize',()=>{if(on()&&row)row.size()});
 const frame=t=>{if(!on()){run=0;return}row.step(Math.min(.05,Math.max(0,t-last)/1000));last=t;requestAnimationFrame(frame)};
 return{show(){if(!row){row=makeRow(reel,{cls:'mc',label:'Арены'});arr=arrows(reel,by);drive(reel,{row:()=>row,by,pick:()=>q('.gob').click(),on})}
   row.cur=Math.max(0,ARENAS.findIndex(a=>a.id===sel.arena));row.fill(ARENAS.length,i=>{const a=ARENAS[i],w=sel.at&&sel.at[a.id];return[`<img alt="" decoding="async" draggable="false" src="${arenaPic(a.id,'c')}"><div><b>${a.n}</b><span>${a.d}</span>${w?`<em>Побед здесь: ${w}</em>`:''}</div>`]});row.size();row.pos=row.cur;foot=false;stone(sel.level,false);tell();if(!run){run=1;last=performance.now();requestAnimationFrame(frame)}}}}
