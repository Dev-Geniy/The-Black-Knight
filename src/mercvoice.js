// ===== the voices of the three hired women. What each of them does is read from her own state once a frame (a swing, a throw, a wound, a retreat),
// and a line of hers that fits is spoken. The recordings lie in voice/ (merc_*), found by these very words. Shouts of the fight are short and may
// sound over other voices; everything else waits until nobody speaks. One woman talks at a time and none of them chatters
export const WORDS={
 axe:{who:"Сигрун",
  hire:["Золото вижу. А врагов где прячешь?","Топор наточен, король. Показывай, кого рубить.","Беру дорого. Зато рублю сразу двоих."],
  idle:["Тихо. Не люблю, когда тихо.","Топор скучает. Я тоже.","Хильд, хватит полировать щит. В него всё равно будут бить."],
  near:["Плечи у тебя ничего. Железо снимешь, посмотрим.","Победишь меня на топорах, налью. Проиграешь, нальёшь ты.","Не стой так близко, король. Я отвлекаюсь."],
  follow:["Веди! Только не к столу. Сначала драка.","Слева от тебя моё место. Не занимай.","Наконец-то. Ноги затекли."],
  gate:["Ладно. Стенку подержу.","Зови, когда станет весело."],
  see:["Сколько вас! Мне даже делиться не придётся!","Подходи кучей! По одному долго!","О! Мои пришли!"],
  hit:["Н-на!","Пополам!","Ложись!","Шире круг!"],
  spin:["Окружили? Кого вы окружили?!","Все назад! Я сейчас кружиться буду!"],
  fin:["Вот теперь точно мёртвый.","Дрова готовы. Следующий!","Сверху всегда надёжнее."],
  big:["Большой! Чур, мой!","Таких я валю с корня."],
  hurt:["Царапнул. Зря.","Кровь? Ну всё, разозлил!"],
  back:["Отхожу! Я сейчас вернусь, не расходитесь!","Дайте минуту. И топор не трогать!"],
  return:["Отдышалась! Кто тут остался?","Соскучились? Я вернулась!"],
  fall:["Топор... не отдавать...","Хорошо подрались, король."],
  win:["Всё? А я только согрелась!","Считайте головы. Я сбилась на двадцати.","Где обещанное пиво, король?"]},
 shield:{who:"Хильд",
  hire:["Я стою там, где поставят. И не ухожу.","Ворота мои. Остальное делите сами.","Щит держит удар. Слово держу я."],
  idle:["Ветер с севера. Придут к ночи.","Петли смазаны, засов крепкий. Ждём.","Спи, король. Я не сплю за двоих."],
  near:["За моим щитом хватит места двоим. Если прижаться.","Ты ранен и молчишь. Мужчины.","Смотришь на щит? Звезда выше, король."],
  follow:["Иду справа. Бьют пусть в меня.","Держись за щитом. Это не просьба.","Ворота подождут. Ты нет."],
  gate:["Возвращаюсь к воротам.","Если позовёшь, услышу."],
  see:["Строй! Они идут.","Ко мне! Бейте сюда, если руки не дрожат!","Не спешить. Пусть подойдут."],
  hit:["Стоять!","Назад!","Мимо!","Моя очередь."],
  taunt:["На меня! Все на меня!","Эй! Вон та, со щитом, ваша!"],
  fin:["Закрыто.","Я предупреждала.","Дальше ворот никто не ходит."],
  big:["Тяжёлый. Ничего, стены тоже тяжёлые, а стоят.","Бей. Посмотрим, кто устанет."],
  hurt:["Держу.","Больно. Потом."],
  healed:["Зажило. Продолжим.","Ещё стою. Запомните это."],
  wall:["Держать ворота! Плечом, все!","Ни шагу! За спиной дети!"],
  fall:["Закройте... ворота...","Я стояла, король. Ты видел."],
  win:["Отбились. Раненых ко мне.","Ворота целы. Король цел. Хороший день.","Улыбнись, король. Один раз. Я никому не скажу."]},
 spear:{who:"Ранди",
  hire:["Три копья, король. Лишних слов не будет. Почти.","Покажи цель и отойди. Совсем отойди.","Я бью издалека. Поэтому платье чистое."],
  idle:["Ворона на башне. Попаду? Попаду. Живи, ворона.","Сигрун опять храпит стоя.","Считаю шаги до леса. На восьмидесятом будет мёртвый."],
  near:["Не загораживай солнце, король. Хотя стой, так лучше.","Я никогда не промахиваюсь. Ни копьём, ни взглядом.","Хочешь, научу метать? Руку вот сюда. Это не нежность, это хват."],
  follow:["Иду сзади. Вид отсюда хороший.","Беги, король. Я догоню копьём.","Прикрываю спину. Твою. Спина хорошая."],
  gate:["Ну и ладно. Мне со стены виднее.","Позовёшь. Все зовут."],
  see:["Вижу. Первый, в шапке. Уже без шапки.","Далеко? Для меня близко.","Кто самый смелый? Сделай шаг."],
  hit:["Лови!","Держи!","Насквозь.","Не дёргайся."],
  empty:["Пусто! Ладно, топорик тоже острый.","Копья кончились. Злости много."],
  close:["Руки! Копьё длиннее!","Ближе не надо. Я кусаюсь."],
  fin:["Пришпилила.","Полежи. Копьё мне ещё нужно.","Чисто. Красиво. Дальше."],
  big:["В такого и с закрытыми глазами попаду.","Большая мишень. Обидно даже."],
  hurt:["Ай! Это был мой любимый бок!","Ты в меня попал? Ты?!"],
  gather:["Моё. Моё. И это моё. Фу, вытри потом.","Отдай копьё, мёртвый. Тебе уже ни к чему."],
  fall:["Промахнулась... первый раз.","Копья собери. Они мне ещё понадобятся."],
  win:["Девять бросков, девять мёртвых. Считай, король.","Сигрун, сколько у тебя? Маловато.","Поцелуй победительнице? Шучу. Щёку можно."]}};
// how long the same event keeps silent for one woman, for all of them, and how likely a line is. over: may sound while another speaks.
// What matters (LAST: how many seconds it may wait) is said as soon as nobody speaks; the rest is dropped
const RULE={hire:[0,0,1],idle:[120,60,1],near:[120,45,1],follow:[0,0,1],gate:[0,0,1],see:[30,14,.8],hit:[8,2.8,.3,1],spin:[24,10,.7],fin:[16,8,.45],big:[45,12,1],hurt:[16,6,.7],back:[20,0,1],return:[20,0,1],fall:[0,0,1],
 win:[20,6,1],taunt:[20,0,.7],healed:[60,10,.7],wall:[40,20,1],empty:[20,4,.9],close:[14,5,.6],gather:[40,12,.6]};
const LAST={hire:6,follow:2.5,gate:2.5,fall:3.5,win:4,back:2,return:3,wall:3,hurt:1.5,healed:4,empty:2,big:3};
const {hypot,random,max,min}=Math;
// X.line(text,who,loud,side,over) -> true when it is spoken; ear(): where the listener stands and the way to his right [x,z,rx,rz]; now(): seconds
export function makeMercVoice(X){const now=X.now||(()=>performance.now()/1000),next={},bag={};let quiet=0,was=false,swear=0,wait=null;
 // every line of an event is heard once before any of them repeats
 const pick=(k,e)=>{const L=WORDS[k][e];if(!L)return null;const q=k+e;let b=bag[q];if(!b||!b.length){const last=b&&b.last;b=bag[q]=L.slice().sort(()=>random()-.5);if(b.length>1&&b[b.length-1]===last)b.unshift(b.pop())}return b[b.length-1]};
 const spoken=(k,e,t)=>{const b=bag[k+e];b.pop();b.last=t};
 function say(m,e,sure){const R=RULE[e],t=now(),k=m.merc;if(!WORDS[k][e]||!sure&&((next[k+e]||0)>t||(next[e]||0)>t||random()>R[2]))return false;if(wait&&!sure&&!R[3])return false;if(tell(m,e))return true;if(LAST[e]&&(!wait||sure))wait={m,e,t:t+LAST[e]};return false}
 function tell(m,e){const R=RULE[e],t=now(),k=m.merc,who=k+e;if(!R[3]&&quiet>t)return false;
  const E=X.ear(),dx=m.x-E[0],dz=m.z-E[1],d=hypot(dx,dz);if(d>42)return false;const loud=min(1,1.15-d/46)*(R[3]?.75:1),side=d<1?0:max(-.7,min(.7,(dx*E[2]+dz*E[3])/d*.7)),w=pick(k,e);
  if(!w||!X.line(w,WORDS[k].who,max(.12,loud),side,!!R[3]))return false;spoken(k,e,w);next[who]=t+R[0];next[e]=t+R[1];if(!R[3])quiet=t+1.5;return true}
 const nearest=L=>{const E=X.ear();let b=null,bd=1e9;for(const m of L){const d=hypot(m.x-E[0],m.z-E[1]);if(d<bd){bd=d;b=m}}return b};
 // one woman, one frame: what has just begun
 function one(m,foes,act){const v=m.vo||(m.vo={hp:m.hp,hp0:m.hp,arm:m.arm,low:0,t:random()*.3});
  if(m.hp<=0){if(!v.dead){v.dead=1;say(m,'fall',1)}return}
  if(m.oath>0){if(!v.hire&&m.oath<1.9){v.hire=1;say(m,'hire',1)}v.hp=m.hp;return}
  const bl=m.hd&&m.hd.b,fin=m.hit&&m.hit.fin;
  if(m.spin&&!v.spin)say(m,'spin');v.spin=!!m.spin;
  if(bl&&bl!==v.bl&&!m.spin){if(fin)v.fin=.9;else if(m.merc!=='spear')say(m,'hit')}v.bl=bl;
  if(m.thr&&!v.thr)say(m,'hit');v.thr=!!m.thr;if(m.stab&&!v.stab)say(m,'close');v.stab=!!m.stab;
  if(m.leap&&!v.leap)v.fin=1.1;v.leap=!!m.leap;
  if(m.bash>v.bash+1)say(m,'taunt');v.bash=m.bash||0;
  if(m.merc==='spear'){if(m.arm==='axe'&&v.arm!=='axe')say(m,'empty');v.arm=m.arm;if(m.pick&&!v.pick&&!act)say(m,'gather');v.pick=!!m.pick}
  if(m.st!==v.st){if(m.st==='back')say(m,'back');else if(v.st==='back')say(m,'return');v.st=m.st}
  const mx=m.max||1;if(m.hp<v.hp-mx*.06&&m.st!=='back')say(m,'hurt');v.hp=m.hp;if(m.hp<mx*.45)v.low=1;else if(v.low&&m.hp>mx*.88){v.low=0;if(m.merc==='shield')say(m,'healed')}
  return foes}
 // now and then, not every frame: who stands about her, the king beside her, foes in sight
 function look(m,foes,act,hero){const v=m.vo;if(!v||m.hp<=0||m.oath>0)return;let n=0,d0=1e9,big=null;for(const z of foes){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<d0)d0=d;if(d<14&&(z.type==='boss'||z.T&&z.T.size>1.7))big=z;if(d<16)n++}
  if(big&&!big.mv){big.mv=1;say(m,'big')}else if(n&&!v.saw&&act)v.saw=say(m,'see')?1:random()<.3?1:0;if(!n)v.saw=0;
  if(!n&&!act&&m.rest){const d=hero?hypot(hero.x-m.x,hero.z-m.z):99;if(d<2.6)say(m,'near');else if(d<30&&(v.idle=(v.idle||8+random()*20)-.5)<0){v.idle=25+random()*40;say(m,'idle')}}}
 let lk=0,hp0=null;
 function step(dt,troops,foes,S,hero){const L=troops.filter(m=>m.merc);if(!L.length){was=!!S.active;return}const act=!!S.active;
  for(const m of L){one(m,foes,act);const v=m.vo;if(v.fin>0&&(v.fin-=dt)<=0&&m.hp>0)say(m,'fin')}
  if(was&&!act&&!S.over)swear=1.1;was=act;if(swear>0&&(swear-=dt)<=0){const m=nearest(L.filter(m=>m.hp>0));if(m)say(m,'win',1)}
  if(wait){if(wait.t<now()||wait.e!=='fall'&&wait.m.hp<=0||tell(wait.m,wait.e))wait=null}
  if((lk-=dt)<=0){lk=.5;for(const m of L)look(m,foes,act,hero);const g=X.gates?X.gates():null;if(act&&hp0!==null&&g!==null&&g<hp0-.5){const m=L.find(q=>q.merc==='shield'&&q.hp>0);if(m)say(m,'wall')}hp0=g}}
 // the king calls them or sends them back: one of them answers for all
 const order=(L,on)=>{const A=L.filter(m=>m.merc&&m.hp>0&&!(m.oath>0));return A.length?say(A[random()*A.length|0],on?'follow':'gate',1):false};
 return{step,order,say}}
