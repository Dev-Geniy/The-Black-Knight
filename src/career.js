// ===== the Arena career: experience, levels, titles, seven circles of bots and the tree of skills (skills.js).
// It lives beside the free duel with a bot and never touches it: the skills work only in a career fight.
// Kept in the browser under 'bk-career'. pvp.js asks: next() what fight comes, boost() the skills of the king, award() what a fight was worth.
import {WAYS,LEVELS} from './duel.js';
import {BRANCH,SKILLS,TOTAL,spent,can,boosted,inBranch} from './skills.js';
import {duelOf,duelDone,duelWin} from './daily.js';
const KEY='bk-career',MAXL=30;
// the seven circles: who stands in each, how good his hands are, and on which arena (arenakinds.js) he waits
export const CIRCLES=[
 {way:'blade',lvl:'easy',n:'Первая кровь',arena:'moss'},
 {way:'fire',lvl:'easy',n:'Угли под ногами',arena:'forge'},
 {way:'stone',lvl:'even',n:'Камень на камень',arena:'snow'},
 {way:'blade',lvl:'even',n:'Семь ран',arena:'moss'},
 {way:'fire',lvl:'hard',n:'Огненный круг',arena:'forge'},
 {way:'stone',lvl:'hard',n:'Гора не кланяется',arena:'snow'},
 {way:'any',lvl:'mad',n:'Последний круг',arena:'temple'}];
const TITLES=[[1,'Оруженосец'],[3,'Рыцарь'],[6,'Барон'],[10,'Граф'],[14,'Ярл'],[19,'Король'],[25,'Король королей']];
export const title=l=>TITLES.filter(t=>l>=t[0]).pop()[1];
// experience for the next level, and what a fight gives: a win by the hands of the bot, a loss a little for each round taken
export const need=l=>100+40*(l-1);
const BASE={easy:60,even:100,hard:150,mad:220};
export function worth(lvl,win,rounds,clean,first){const b=BASE[lvl]||100;return win?Math.round(b*(clean?1.25:1)+(first?100:0)):Math.round(15+b*.2*rounds)}
const fresh=()=>({xp:0,lvl:1,sk:{},at:0,w:0,l:0,best:0,row:0});
export function loadCareer(){let c=fresh();try{Object.assign(c,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}if(!c.sk||typeof c.sk!=='object')c.sk={};c.lvl=Math.max(1,Math.min(MAXL,c.lvl|0));c.at=Math.max(0,Math.min(CIRCLES.length,c.at|0));return c}
// one skill point for each level; the tree can always be taken back for nothing
export const free=c=>Math.max(0,c.lvl-spent(c.sk));
export const CAREERCSS=`.kings[data-v=career] .kkr{display:grid}.kkr{grid-template-columns:minmax(0,.9fr) minmax(0,1.6fr);gap:20px 30px;width:100%;max-width:1180px;margin:auto;flex:none}.kkr h3{margin:0 0 10px;font:400 23px Forum,serif;color:#e8c070}.kkr h3 small{font:400 15px Philosopher,serif;color:#cbbd9f;margin-left:8px}
.kkr .me{background:#120b0cf2;border:1px solid #6a5024;padding:14px 18px;display:flex;flex-direction:column;gap:8px}.kkr .me b{font:400 30px/1.05 Forum,serif;color:#ffe6b0}.kkr .me span{color:#cfc2a8;font-size:15.5px}.kkr .xp{height:12px;background:#0a0607d9;box-shadow:0 0 0 1px #8a6a30;position:relative}.kkr .xp i{position:absolute;inset:0;transform-origin:0 0;background:linear-gradient(#ffd98a,#a8741c)}
.kkr ol{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:7px}.kkr ol li{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:8px 12px;background:#0f090af0;border:1px solid #3a2a18}.kkr ol li i{font:400 22px Forum,serif;color:#8a7650;font-style:normal;text-align:center;grid-row:1/3}.kkr ol li b{font:400 19px/1.1 Forum,serif;color:#e8dcc4}.kkr ol li span{font-size:13.5px;color:#a89c86;grid-column:2}.kkr ol li em{font-style:normal;font-size:13.5px;color:#8a7650;grid-row:1/3;grid-column:3}
.kkr ol li.won i,.kkr ol li.won em{color:#7cba87}.kkr ol li.now{border-color:#e8b04a;box-shadow:0 0 0 1px #e8b04a;background:#2a1214f2}.kkr ol li.now i{color:#ffe6b0}.kkr ol li.now b{color:#ffe6b0}.kkr ol li.shut{opacity:.5}.kkr .fight{margin-top:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.kkr .fight button{margin:0!important}.kkr .day{margin-top:8px}.kkr .day span{opacity:.85}
.kkr .tree{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.kkr .br h4{margin:0 0 2px;font:400 20px Forum,serif;color:#ffe6b0}.kkr .br p{margin:0 0 8px;font-size:13.5px;color:#a89c86}.kkr .br button{display:flex!important;flex-direction:column;align-items:flex-start;gap:3px;width:100%;margin:0 0 8px!important;padding:9px 12px!important;text-align:left;white-space:normal}.kkr .br button b{font:400 17px/1.1 Forum,serif;color:#ffe6b0}.kkr .br button span{font-size:13px;line-height:1.25;color:#bdb09a}.kkr .br button u{text-decoration:none;font-size:12.5px;color:#d8a24a}.kkr .br button.full{box-shadow:0 0 0 2px #7cba87!important}.kkr .br button.shut{opacity:.45}.kkr .br button.shut u{color:#8a7650}
.kkr .pts{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px}.kkr .pts p{margin:0;color:#cfc2a8}.kkr .pts p b{font:400 22px Forum,serif;color:#ffd77a}.kkr .pts button{margin:0!important;padding:6px 14px!important;font-size:15px!important}
.kkr .gain,#pvp .end .gain{color:#ffd77a;font-style:normal}
@media (max-width:900px){.kkr{grid-template-columns:minmax(0,1fr)}}@media (max-width:620px){.kkr .tree{grid-template-columns:minmax(0,1fr)}}`;
// the page of the career inside the menu «Битва». fight(c, circle, way) starts the fight; it is pvp.js that knows how
export function makeCareer({host,X,me,fight}){let c=loadCareer();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}};
 host.innerHTML=`<section><h3>Карьера на Арене</h3><div class="me"></div><ol></ol><div class="fight"><button class="big go">В бой</button><span></span></div><div class="fight day"><button class="dayb"></button><span></span></div></section><section><div class="pts"><p></p><button class="back">Сбросить умения</button></div><div class="tree"></div></section>`;
 const $=s=>host.querySelector(s),now=()=>Math.min(c.at,CIRCLES.length-1),done=()=>c.at>=CIRCLES.length;
 function draw(gain){const l=c.lvl,top=l>=MAXL,k=top?1:c.xp/need(l);
  $('.me').innerHTML=`<b>${title(l)}</b><span>Уровень ${l}${top?' (высший)':`, опыт ${c.xp} из ${need(l)}`}${gain?` <i class="gain">${gain}</i>`:''}</span><div class="xp"><i style="transform:scaleX(${k})"></i></div><span>Побед ${c.w}, поражений ${c.l}${c.best>1?`, лучшая серия ${c.best}`:''}</span>`;
  $('ol').innerHTML=CIRCLES.map((q,i)=>{const s=i<c.at?'won':i===now()&&!done()?'now':'shut',who=q.way==='any'?'Любой из трёх':WAYS[q.way].bot;return `<li class="${s}"><i>${i+1}</i><b>${q.n}</b><span>${who}, ${LEVELS[q.lvl].n.toLowerCase()}</span><em>${s==='won'?'пройден':s==='now'?'сейчас':''}</em></li>`}).join('');
  $('.fight span').textContent=done()?'Все семь кругов пройдены. Дальше бой с любым, сложность «Безумно».':`Круг ${now()+1} из ${CIRCLES.length}. Твой путь: ${WAYS[me()].n}.`;
  {const D=duelOf(),ok=duelDone();$('.dayb').textContent=ok?'Поединок дня ✓':'Поединок дня';$('.day span').textContent=`${WAYS[D.way].bot}, ${LEVELS[D.lvl].n.toLowerCase()}. ${ok?'Награда взята, новый поединок завтра.':`Победа даст ещё +${D.xp} опыта.`}`}
  const f=free(c);$('.pts p').innerHTML=`Очки умений: <b>${f}</b> · вложено ${spent(c.sk)} из ${TOTAL}`;$('.back').disabled=!spent(c.sk);
  $('.tree').innerHTML=BRANCH.map(([b,n,t])=>`<div class="br"><h4>${n}</h4><p>${t}, вложено ${inBranch(c.sk,b)}</p>${SKILLS[b].map(q=>{const k=c.sk[q.id]|0,full=k>=q.max,open=inBranch(c.sk,b)>=q.need,ok=can(c.sk,f,q.id);return `<button data-id="${q.id}" class="${full?'full':open?'':'shut'}" ${ok?'':'aria-disabled="true"'}><b>${q.n}</b><span>${q.t}</span><u>${open?`${k} из ${q.max}`:`Откроется, когда в ветке будет ${q.need}`}</u></button>`}).join('')}</div>`).join('');
  for(const e of host.querySelectorAll('.tree button'))e.onclick=()=>{const id=e.dataset.id;if(!can(c.sk,free(c),id))return;X.click();c.sk[id]=(c.sk[id]|0)+1;save();draw()}}
 $('.back').onclick=()=>{X.click();c.sk={};save();draw()};
 let day=null;const go=()=>{day=null;const q=CIRCLES[now()];fight(q,done()?'mad':q.lvl)};$('.go').onclick=()=>{X.click();go()};
 // the duel of the day (daily.js): outside the circles, the same for everyone that day
 const dayGo=()=>{day=duelOf();fight({way:day.way,lvl:day.lvl,n:'Поединок дня',arena:day.arena},day.lvl)};$('.dayb').onclick=()=>{X.click();dayGo()};
 return{show(){c=loadCareer();draw()},boost:()=>boosted(c.sk),again:()=>day?dayGo():go(),
  // what one career fight was worth; returns the lines for the panel at the end
  award(win,rounds,clean){const D=day,i=now(),first=win&&!done()&&!D,lvl=D?D.lvl:done()?'mad':CIRCLES[i].lvl,bonus=D&&win&&duelWin(D.key)?D.xp:0,n=worth(lvl,win,rounds,clean,first)+bonus,was=c.lvl;
   if(win){c.w++;c.row++;c.best=Math.max(c.best,c.row);if(first)c.at++}else{c.l++;c.row=0}
   if(c.lvl<MAXL){c.xp+=n;while(c.lvl<MAXL&&c.xp>=need(c.lvl)){c.xp-=need(c.lvl);c.lvl++}if(c.lvl>=MAXL)c.xp=0}save();
   const up=c.lvl-was,lines=[`+${n} опыта`];if(bonus)lines.push(`Поединок дня выигран: +${bonus} опыта сверху`);if(first)lines.push(i+1<CIRCLES.length?`Круг ${i+1} пройден. Дальше: «${CIRCLES[i+1].n}»`:'Все семь кругов пройдены');if(up)lines.push(`Новый уровень: ${c.lvl}${title(c.lvl)!==title(was)?`, звание «${title(c.lvl)}»`:''}. Очков умений: ${free(c)}`);return lines}}}
