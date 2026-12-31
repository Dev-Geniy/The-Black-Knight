// ===== what a fighter of the Арена may learn, how his tree grows and who comes out against him. Nothing is drawn here: career.js shows it, duel.js fights by the numbers of sum().
// A tree has six branches. A branch is as long as the number of skills taken from it, and they stand in the order they were won: two trees are never the same.
import {EVERY} from './duel.js';
const pc=n=>`${String(+(n*100).toFixed(1)).replace('.',',')}%`,sec=n=>`${+n.toFixed(2)} с`.replace('.',','),num=n=>String(+n.toFixed(1)).replace('.',',');
export const TOP=5;// the highest level of a skill
export const BRANCH={
 steel:{n:'Сталь',t:'быстрые удары и серии',c:'#d9584a'},force:{n:'Сила',t:'тяжёлые удары',c:'#e08a3c'},stone:{n:'Стойкость',t:'броня, блок и живучесть',c:'#8fa3b8'},
 wind:{n:'Ветер',t:'шаг, рывок и дыхание',c:'#6fbf86'},fire:{n:'Огонь и стрелы',t:'бой издали, огонь и лёд',c:'#e3b341'},soul:{n:'Дух',t:'сила героя, ответ и кровь',c:'#a98be0'}};
// id: [branch, name, which number it changes, value of a level, picture (24x24, strokes), what it gives (v: the value, l: the level), a word for the queen if it works otherwise with a revolver]
const L=(b,n,k,v,i,t,q)=>({b,n,k,v,i,t,q});
export const SKILLS={
 edge:L('steel','Острая сталь','light',l=>.05*l,'M5 19l3-3M4 15l5 5M8 14L19 3h2v2L10 16',v=>`Быстрые удары наносят на ${pc(v)} больше урона.`,v=>`Быстрые выстрелы наносят на ${pc(v)} больше урона.`),
 reach:L('steel','Длинная рука','reach',l=>.03*l,'M3 12h15M14 7l5 5-5 5M3 8v8',v=>`Все удары достают на ${pc(v)} дальше.`,v=>`Пули попадают легче: уйти от них на ${pc(v*2)} труднее.`),
 row:L('steel','Злая серия','combo',l=>.03*l,'M4 18L9 5M10 18l5-13M16 18l5-13',v=>`Каждый удар подряд прибавляет ${pc(v)} урона, до четырёх раз. Пропустишь удар: счёт начнётся заново.`),
 swift:L('steel','Быстрая кисть','rate',l=>.025*l,'M12 4a8 8 0 1 0 8 8M12 7v5l3 2M16 3l4 1-1 4',v=>`Быстрые удары становятся на ${pc(v)} скорее.`),
 bleed:L('steel','Рваная рана','bleed',l=>.7*l,'M12 3c3 5 5 7 5 11a5 5 0 0 1-10 0c0-4 2-6 5-11M10 15a2 2 0 0 0 2 2',v=>`После третьего удара подряд враг три секунды теряет по ${num(v)} здоровья в секунду.`),
 final:L('steel','Последний росчерк','end',l=>.09*l,'M3 20C8 18 16 12 20 4M20 4l-6 2M20 4l-1 6',v=>`Удар, который завершает серию, сильнее на ${pc(v)}.`,v=>'Револьверу не нужен: завершающих ударов у Ольги нет.'),
 rend:L('steel','Рассечение','chip',l=>.07*l,'M12 2l8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5zM15 6L9 18',v=>`Быстрые удары пробивают блок: сквозь него проходит ещё ${pc(v)} урона.`),
 heavy:L('force','Тяжёлая рука','heavy',l=>.06*l,'M6 3h12v7H6zM11 10h2v11h-2z',v=>`Тяжёлый удар сильнее на ${pc(v)}.`,v=>`Меткий выстрел сильнее на ${pc(v)}.`),
 breaker:L('force','Сокрушитель','breaker',l=>.12*l,'M12 2l8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5zM12 5l-2 5 4 3-3 6',v=>`Когда враг закрывается, твои удары отнимают на ${pc(v)} больше дыхания. Кончится дыхание, и блок сломан.`),
 quake:L('force','Гул земли','quake',l=>1.2*l,'M3 18h18M5 14l3-3 3 3 3-5 5 5M12 3v5',v=>`Тяжёлый удар мимо всё равно бьёт землёй: ${num(v)} урона, если враг рядом.`,v=>'Револьверу не нужен: Ольга не бьёт по земле.'),
 fall:L('force','Падающая скала','leap',l=>.09*l,'M7 3l9 2 2 7-6 5-7-3zM12 19v3M7 18l-2 3M17 18l2 3',v=>`Прыжок с рубкой и таран сильнее на ${pc(v)}.`,v=>'Револьверу не нужен: Ольга не прыгает.'),
 stagger:L('force','Оглушение','stagger',l=>.07*l,'M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2',v=>`Враг приходит в себя на ${pc(v)} дольше.`),
 boot:L('force','Железный сапог','kick',l=>1.5*l,'M7 3h6v8l5 3c2 1 3 3 3 6H7zM7 16h13',v=>`Пинок наносит ещё ${num(v)} урона.`,v=>`Шаг назад с выстрелом наносит ещё ${num(v)} урона.`),
 rage:L('force','Ярость','rage',l=>.015*l,'M4 9l5 2M20 9l-5 2M7 17c3-3 7-3 10 0M8 13h.01M16 13h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',v=>`Каждая рана злит: ${pc(v)} к урону на пять секунд, до пяти раз.`),
 bone:L('stone','Крепкая кость','hp',l=>4*l,'M7 7a2.500 2.500 0 1 0-3 3 2.500 2.500 0 0 0 3 0l7 7a2.500 2.500 0 1 0 3 3 2.500 2.500 0 0 0 0-3l3-0a2.500 2.500 0 0 0-3-3l-7-7',v=>`Здоровья больше на ${num(v)}.`),
 plate:L('stone','Кованая броня','armor',l=>.03*l,'M7 3l5 2 5-2 3 5-3 3v9H7v-9L4 8zM12 5v15',v=>`Все раны слабее на ${pc(v)}.`),
 wall:L('stone','Глухая стена','guard',l=>.08*l,'M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M9 15v4',v=>`Блок отнимает на ${pc(v)} меньше дыхания.`),
 rock:L('stone','Как скала','steady',l=>.07*l,'M3 20L9 6l4 6 3-4 5 12zM9 6l1 7',v=>`Ты приходишь в себя после удара на ${pc(v)} быстрее.`),
 mend:L('stone','Заживление','mend',l=>.5*l,'M12 20C5 15 3 11 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 7-9 12zM12 9v6M9 12h6',v=>`Четыре секунды без ран, и здоровье растёт: ${num(v)} в секунду.`),
 thorn:L('stone','Шипы','thorn',l=>.8*l,'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 7V2M12 22v-5M7 12H2M22 12h-5M8.500 8.500L5 5M19 19l-3.500-3.500M15.500 8.500L19 5M5 19l3.500-3.500',v=>`Кто бьёт по твоему блоку, сам теряет ${num(v)} здоровья.`),
 last:L('stone','Последний вздох','last',l=>5*l,'M12 21c-5 0-7-4-7-7 0-4 4-5 4-10 4 2 5 5 5 7 1-1 2-2 2-3 2 2 3 4 3 6 0 4-3 7-7 7z',v=>`Один раз за бой смертельный удар не убивает: остаётся ${num(v)} здоровья.`),
 step:L('wind','Лёгкий шаг','sp',l=>.03*l,'M5 17c4 0 5-3 7-6s4-5 8-5M4 21h9M15 21h5',v=>`Ты ходишь быстрее на ${pc(v)}.`),
 rush:L('wind','Лёгкий рывок','dash',l=>.07*l,'M3 7h9M3 12h13M3 17h9M14 6l6 6-6 6',v=>`Рывок отнимает на ${pc(v)} меньше дыхания.`),
 breath:L('wind','Второе дыхание','breath',l=>.07*l,'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7',v=>`Дыхание возвращается на ${pc(v)} быстрее.`),
 ghost:L('wind','Тень','ghost',l=>.013*l,'M6 21V10a6 6 0 0 1 12 0v11l-3-2-3 2-3-2zM10 10h.01M14 10h.01',v=>`Уйти рывком в последний миг легче: окно длиннее на ${sec(v)}.`),
 slash:L('wind','Удар из рывка','dcut',l=>.1*l,'M3 16h8M3 20h12M9 12L20 3M20 3l-1 6M20 3l-6 1',v=>`Подрез сразу после рывка сильнее на ${pc(v)}.`,v=>'Револьверу не нужен: Ольга не бьёт из рывка.'),
 moment:L('wind','Верный миг','edge',l=>.08*l,'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5h5',v=>`Первый удар после уворота в последний миг или отбитого удара сильнее ещё на ${pc(v)}.`),
 gust:L('wind','Порыв','gust',l=>.05*l,'M13 2L5 14h6l-1 8 9-13h-6z',v=>`Увернулся в последний миг: три секунды ты двигаешься и бьёшь быстрее на ${pc(v)}.`),
 quiver:L('fire','Полный колчан','quiver',l=>l,'M8 8l8 0-1 13H9zM9 8L7 3M12 8V2M15 8l2-5',v=>`Стрел и ножей больше на ${v}.`,v=>`Патронов в барабане больше на ${v}.`),
 eye:L('fire','Верный глаз','arrow',l=>.08*l,'M2 12c4-6 16-6 20 0-4 6-16 6-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',v=>`Стрелы и ножи ранят сильнее на ${pc(v)}.`,v=>`Быстрые выстрелы ранят сильнее на ${pc(v/2)}.`),
 ember:L('fire','Жгучая сталь','burn',l=>.6*l,'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z',v=>`Тяжёлый удар поджигает врага на ${sec(v)}.`),
 string:L('fire','Быстрая тетива','draw',l=>.08*l,'M7 3c8 4 8 14 0 18M7 3v18M7 12h13M17 9l3 3-3 3',v=>`Выстрел и бросок быстрее на ${pc(v)}.`,v=>`Револьвер перезаряжается быстрее на ${pc(v)}.`),
 frost:L('fire','Северный лёд','frost',l=>.05*l,'M12 2v20M3 7l18 10M21 7L3 17M9 4l3 3 3-3M9 20l3-3 3 3',v=>`Стрела или нож замедляет врага на ${pc(v)}, на две с половиной секунды.`,v=>`Пуля замедляет врага на ${pc(v)}, на две с половиной секунды.`),
 ash:L('fire','Пепел в глаза','ash',l=>.05*l,'M4 20c2-4 5-4 8-4s6 0 8 4M8 12h.01M12 9h.01M16 12h.01M10 5h.01M15 4h.01M6 8h.01M18 8h.01',v=>`Горящий или замёрзший враг ранит тебя слабее на ${pc(v)}.`),
 rain:L('fire','Огненный дождь','rain',l=>l,'M6 3l-2 6M12 3l-2 6M18 3l-2 6M5 20c0-3 2-4 2-7 2 2 3 3 3 5 1-1 2-3 2-5 3 3 4 5 4 7z',v=>`Когда ты пускаешь в ход силу героя, рядом с врагом загорается земля. Костров: ${v}.`),
 thirst:L('soul','Жажда битвы','pow',l=>.08*l,'M13 2L5 14h6l-1 8 9-13h-6zM3 4l2 2M20 18l2 2',v=>`Полоса силы растёт на ${pc(v)} быстрее.`),
 hot:L('soul','Горячая кровь','start',l=>8*l,'M12 20C5 15 3 11 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 7-9 12zM6 11h3l2-3 2 5 2-2h3',v=>`Каждый раунд начинается с полосой силы, полной на ${num(v)}%.`),
 blood:L('soul','Сила рода','power',l=>.08*l,'M2 20h20M2 6l5 5 5-8 5 8 5-5-2 10H4z',v=>`Сила героя наносит на ${pc(v)} больше урона.`,v=>`Копии Ольги ранят на ${pc(v)} сильнее.`),
 drain:L('soul','Жажда крови','drain',l=>.035*l,'M5 4h14l-2 9a5 5 0 0 1-10 0zM12 18v3M8 21h8M8 8h8',v=>`К тебе возвращается ${pc(v)} нанесённого урона.`),
 keen:L('soul','Чуткий клинок','parry',l=>.012*l,'M5 19L19 5M5 5l14 14M3 12h3M18 12h3M12 3v3',v=>`Отбить удар в последний миг легче: окно длиннее на ${sec(v)}.`),
 answer:L('soul','Ответ','answer',l=>.1*l,'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3',v=>`Ответный укол после отбитого удара сильнее на ${pc(v)}.`,v=>'Револьверу не нужен: ответного укола у Ольги нет.'),
 crown:L('soul','Корона','crown',l=>.05*l,'M3 18h18l1-11-6 4-4-7-4 7-6-4zM3 21h18',v=>`Когда здоровья меньше трети, урон больше на ${pc(v)}.`)};
export const about=(id,l,way)=>{const s=SKILLS[id],v=s.v(l);return way==='olga'&&s.q?s.q(v,l):s.t(v,l)};
export const idleFor=(id,way)=>way==='olga'&&/^Револьверу не нужен/.test(about(id,1,'olga'));
// a tree is a list in the order of winning: [{id, l, from}]
export const has=(tree,id)=>tree.find(q=>q.id===id);
export const points=tree=>tree.reduce((s,q)=>s+q.l,0);
export const branchOf=(tree,b)=>tree.filter(q=>SKILLS[q.id].b===b);
export const strongest=tree=>{let k='',m=0;for(const b in BRANCH){const n=points(branchOf(tree,b));if(n>m){m=n;k=b}}return k};
// the numbers for the fight. gift: what he was born with, a random opponent has some
// ---- the marks of a branch: a branch grown far enough gives a gift of its own, on top of its skills. [points in the branch, numbers it adds, name, what it gives]
// So it pays to grow one or two branches deep and not only to collect skills here and there
export const MARKS={
 steel:[[4,{combo:.03},'Ритм','Каждый удар подряд прибавляет ещё 3% урона.'],[10,{rate:.05},'Вихрь стали','Быстрые удары скорее ещё на 5%.'],[18,{end:.15},'Мастер серий','Удар, который завершает серию, сильнее ещё на 15%.']],
 force:[[4,{heavy:.06},'Тяжёлое плечо','Тяжёлый удар сильнее ещё на 6%.'],[10,{stagger:.12},'Звон в ушах','Враг приходит в себя после удара на 12% дольше.'],[18,{breaker:.25},'Ломатель щитов','Удары по блоку отнимают у врага ещё 25% дыхания.']],
 stone:[[4,{hp:6},'Толстая шкура','Здоровья больше на 6.'],[10,{armor:.05},'Двойная кольчуга','Все раны слабее ещё на 5%.'],[18,{last:8},'Несгибаемый','Один раз за бой смертельный удар не убивает: остаётся ещё 8 здоровья.']],
 wind:[[4,{sp:.04},'Попутный ветер','Ты ходишь быстрее ещё на 4%.'],[10,{breath:.12},'Глубокий вдох','Дыхание возвращается быстрее ещё на 12%.'],[18,{gust:.08},'Буря','Увернулся в последний миг: ты двигаешься и бьёшь быстрее ещё на 8%.']],
 fire:[[4,{arrow:.08},'Меткий','Стрелы, ножи и пули ранят сильнее ещё на 8%.'],[10,{quiver:1},'Запасливый','Стрел, ножей и патронов больше ещё на 1.'],[18,{burn:.8},'Пламя в крови','Тяжёлый удар поджигает врага ещё на 0,8 с.']],
 soul:[[4,{pow:.08},'Жар души','Полоса силы растёт быстрее ещё на 8%.'],[10,{drain:.03},'Кровь за кровь','К тебе возвращается ещё 3% нанесённого урона.'],[18,{crown:.08},'Последний король','Когда здоровья меньше трети, урон больше ещё на 8%.']]};
// the marks a tree has earned: [branch, index, the mark]
export const marks=tree=>{const r=[];for(const b in MARKS){const n=points(branchOf(tree,b));MARKS[b].forEach((m,i)=>{if(n>=m[0])r.push([b,i,m])})}return r};
// the next mark of a branch: [the mark, points left], or nothing
export const nextMark=(tree,b)=>{const n=points(branchOf(tree,b)),m=MARKS[b].find(m=>n<m[0]);return m?[m,m[0]-n]:null};
export const sum=(tree,gift={})=>{const o={...gift};for(const q of tree){const s=SKILLS[q.id];if(s)o[s.k]=(o[s.k]||0)+s.v(q.l)}for(const [,,m] of marks(tree))for(const k in m[1])o[k]=(o[k]||0)+m[1][k];return o};
// won: one level more, or a new place at the end of its branch
export function learn(tree,id,from){const q=has(tree,id);if(q){q.l=Math.min(TOP,q.l+1);return q}const n={id,l:1,from};tree.push(n);return n}
// the three that may be taken from the beaten one: the most developed, then the last ones of his strongest branch. What is already at the top is passed over
export function spoils(foe,mine,way){const best=points(branchOf(foe,strongest(foe))),at=q=>branchOf(foe,SKILLS[q.id].b);return foe.filter(q=>{const h=has(mine,q.id);return !idleFor(q.id,way)&&(!h||h.l<TOP)}).map(q=>({q,s:q.l*10+4*points(at(q))/best+3*at(q).indexOf(q)/at(q).length})).sort((a,b)=>b.s-a.s).slice(0,3).map(o=>o.q)}

// ===== who comes out
const HIS=['Хродгар','Сигурд','Торвальд','Эйнар','Ульв','Асмунд','Грим','Бьорн','Кнуд','Свейн','Хакон','Рагнвальд','Орм','Стюр','Вагн','Ивар','Гейр','Освальд','Дагфинн','Лейф','Халльвард','Ёрунд','Скули','Фроди'],HER=['Сигрид','Астрид','Хельга','Рагнхильд','Гудрун','Торунн','Ингеборг','Свейнлауг','Тюра','Йорунн','Вигдис','Альвхильд','Бергльот','Раннвейг','Дагню','Халльгерд'],
 M_=['Пепельный','Молчаливый','Семь Шрамов','Ржавый Клинок','с Чёрной Скалы','Бездомный','Волчья Пасть','Сын Грома','Кривой Нож','Белый Ворон','Последний из Рода','Тяжёлая Поступь','Ледяной Глаз','Без Короны','Сломанный Щит','из Дымного Леса'],F_=['Пепельная','Молчаливая','Семь Шрамов','с Чёрной Скалы','Лунная Тень','Дочь Грома','Белая Рысь','Последняя из Рода','Холодный Взгляд','из Дымного Леса','Без Имени','Медная Коса','Северный Ветер','Тихий Выстрел'];
export const HEROES={king:{n:'Король',t:'Чёрные доспехи и меч. Три пути на выбор.',ways:['blade','fire','stone']},guard:{n:'Страж',t:'Воин, который служит королю. Катана, ножи и шаг в тень.',ways:['guard']},liv:{n:'Лив',t:'Сестра короля. Два клинка и самые быстрые удары.',ways:['liv'],f:1},olga:{n:'Ольга',t:'Королева. Револьвер вместо меча, вблизи не дерётся.',ways:['olga'],f:1}};
export const heroOf=way=>HEROES[way]?way:'king';
const GIFTS=[['vit','Здоровье',.1],['might','Урон',.08],['sp','Шаг',.08],['breath','Дыхание',.15]];
export const gifts=g=>GIFTS.map(([k,n])=>[n,g[k]||0]);
// a tree by chance: some branches are dearer to him than others, a point goes deeper or farther
export function wildTree(n,way,R=Math.random){const w={};for(const b in BRANCH)w[b]=R()**2.2+.04;const t=[],pick=l=>{let s=0;for(const [,x] of l)s+=x;s*=R();for(const [k,x] of l)if((s-=x)<=0)return k;return l[l.length-1][0]},idle=id=>idleFor(id,way);
 for(let i=0;i<n;i++){const up=t.filter(q=>q.l<TOP),b=pick(Object.entries(w)),free=Object.keys(SKILLS).filter(id=>SKILLS[id].b===b&&!has(t,id)&&!idle(id));if(t.length>=3&&up.length&&(R()<.52||!free.length)){const q=pick(up.map(q=>[q,w[SKILLS[q.id].b]+.05]));q.l++}else if(free.length)t.push({id:free[R()*free.length|0],l:1});else i-=R()<.9?1:0;if(t.length>=Object.keys(SKILLS).length&&!t.some(q=>q.l<TOP))break}
 return t}
// he: the hero of the career. The more he has won, the more the other one knows and the better he fights
export function wildFoe(he,R=Math.random){const pickOf=l=>l[R()*l.length|0],kind=pickOf(['king','king','guard','guard','liv','olga']),way=pickOf(HEROES[kind].ways),f=HEROES[kind].f,p=points(he.tree),w=he.w||0,/* after two defeats in a row the next ones are easier, until he wins again */low=Math.min(3,Math.max(0,(he.fall|0)-1)),n=Math.max(low?2:3,Math.round((p*(.72+R()*.5)+R()*2.4)*(1-.1*low))),gift={};for(const [k,,m] of GIFTS)gift[k]=+((R()*2-1)*m).toFixed(3);
 const s=w*.72+R()*5-low*6,lvl=s<4?'easy':s<13?'even':s<26?'hard':R()<.5?'hard':'mad';let color=R()*8|0;if(color===he.color)color=(color+1+(R()*6|0))%8;
 return{name:`${pickOf(f?HER:HIS)} ${pickOf(f?F_:M_)}`,hero:kind,way,color,crest:R()*8|0,tree:wildTree(n,way,R),gift,lvl}}
// a name by chance, not longer than n letters
export function anyName(f,n=99,R=Math.random){const p=l=>l[R()*l.length|0];for(let i=0;i<60;i++){const a=`${p(f?HER:HIS)} ${p(f?F_:M_)}`;if(a.length<=n)return a}return p(f?HER:HIS)}
export const wayName=way=>EVERY[way].n;
