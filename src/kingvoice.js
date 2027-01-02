// ===== what the king says aloud of his own accord (voice/kingn_*, found by these very words). Like bossvoice.js and mercvoice.js this file only looks at what goes on,
// once a frame, and says a line that fits. He speaks when nobody else does, seldom, and never while the player is in the body of another
export const KINGW={
 troll:['Ты камень. Камень я ломаю.','На колени, гора.'],queen:['Моих лет тебе не забрать. Их нет.','Вода помнит твоё лицо. Ты нет.'],raven:['Ты всё видел. Кроме меня.','Спустись. Поговорим на земле.'],
 sand:['Имя потерял ты. Своё я держу.','Песок не держит корону.'],siren:['Свадьбы не будет.','Пой. Я не дышу, меня не утопить.'],root:['Этот сад сажала моя мать.','Отпусти корни. Ты устал.'],
 drag:['Семь корон на твоей совести. Отдавай последнюю.','Жги. Я уже горел.'],serp:['Ты сторожишь дверь. Я иду домой.','Голову ниже, червь.'],ash:['Я пришёл не за короной.','Вставай. Я закончу то, что ты начал.'],
 sons:['Трое на одного? Зовите отца.','Один упал. Кто из вас следующий?'],exec:['Я помню твой топор.','Это за мать.'],
 parry:['Открылся.','Не так.'],kill:['Лежи.','Имя твоё забудут.','Мёртвым, так мёртвым.','Голову можешь оставить.'],seize:['Смотри на меня.','Тихо.'],fly:['Крыльев у меня много.','Не там смотрите.'],
 low:['Железо ещё держит.','Не сейчас.'],rose:['Земля меня не взяла.','Мне там не понравилось.'],
 liv:['Держись рядом, Лив.'],livwar:['Не лезь вперёд. Знаю, что полезешь.'],livwon:['Хорошо бьёшь. Ульф бы смеялся.'],olgawar:['Стреляй. Я закрою.'],olgawon:['Платье целое? Тогда всё хорошо.'],olgabye:['К ужину вернусь.'],
 mercs:['Сигрун, руби. Хильд, держи. Ранди, не скучай.','За мной. Все трое.'],mercgo:['К воротам. Отдыхайте.'],fallen:['Он стоял до конца. Запомните имя.'],chest:['Посмотрим, что прислала тьма.'],
 hellin:['Горячо. Значит, верно иду.'],hellup:['Ради тебя надену их ещё раз.'],hell:['Я не живой. Вам нечего бояться и нечего взять.','В очередь. Все успеете.','Где она?','Вы звали Хальвдана. Он пришёл.'],
 circle:['Круг открыт.','Передай вниз, что я иду.','Ещё на один ближе.'],both:['Спина к спине, сестра.','Больше я руку не отпущу.','Домой, Лив.']};
// how long the same kind of words is not heard again, how likely it is, how long a line may wait for silence
const RULE={parry:[16,.45,.9],kill:[45,.4,1.6],seize:[30,.5,1],fly:[50,.6,1.5],low:[75,1,2.5],rose:[25,1,4],liv:[240,1,8],livwar:[150,.6,4],livwon:[200,.5,9],olgawar:[150,.6,4],olgawon:[200,.5,9],olgabye:[200,.7,5],
 mercs:[40,.5,.1],mercgo:[60,.5,.1],fallen:[150,.5,5],chest:[5,1,5],hellin:[1e9,1,20],hellup:[1e9,1,9],hell:[80,.7,4],circle:[20,1,14],both:[150,.7,6]};
// X: S, line(text,who) -> true when it is spoken, free(): the armour is his and nobody plays another, mode() and who(): his companion, hp(): the share of life, and the fights: guard, hold, sons, serp, ash, exec, troops, foes(r)
export function makeKingVoice(X){const {S}=X,now=X.now||(()=>performance.now()/1000),next={},bag={},was={},dead=new WeakSet();let wait=null,quiet=0,T=0;
 const pick=k=>{let b=bag[k];if(!b||!b.length)b=bag[k]=KINGW[k].slice().sort(()=>Math.random()-.5);return b[b.length-1]};
 const go=(text,till,after)=>{wait={text,till:now()+till,after};return true};
 const out=()=>{const w=wait;if(!w||S.talkOn||!X.line(w.text))return false;quiet=now()+5;wait=null;w.after&&w.after();return true};
 // some words of this kind, if it is their time
 function say(k,sure){const R=RULE[k],t=now();if(!sure&&((next[k]||0)>t||quiet>t||wait||Math.random()>R[1]))return false;const w=pick(k);return go(w,R[2],()=>{bag[k].pop();next[k]=now()+R[0]})&&out()}
 // the answer to a king: n 0 to his first words, 1 to his cry. It waits until he has finished
 const reply=(k,n)=>{if(KINGW[k]&&X.free())go(KINGW[k][n],n?25:40)};
 const edge=(k,v)=>{const o=was[k];was[k]=v;return o!==undefined&&o!==v?1:0};
 function step(dt){const t=now();if(!S.started||S.over||!X.free()){wait=null;for(const k in was)delete was[k];return}
  if(wait){if(t>wait.till)wait=null;else if(!S.cine||wait.cine)out()}
  const g=X.guard(),c=S.cine;if(g&&edge('parry',g.n.parry+g.n.won)&&!c)say('parry');
  // an execution begins: the kings and the scenes of the story have words of their own
  if(edge('cine',!!c)&&c&&c.z&&c.z.type!=='boss'&&!S.bossOn&&!/wake|rise|\d$/.test(c.kind||'')&&say('kill')===false&&wait)wait.cine=1;
  if(edge('hold',!!X.hold())&&was.hold&&!c)say('seize');if(edge('fly',!!S.crow)&&was.fly)say('fly');
  if(edge('down',S.down>0)&&!was.down&&S.hp>0&&!c)say('rose');
  if((T-=dt)>0)return;T=.25;const hp=X.hp();if(edge('low',hp<.26)&&was.low&&S.down<=0&&!c)say('low');if(was.low&&hp>.5)was.low=false;
  // the fights which have no voice of their own
  const q=X.sons();if(edge('sons',q.on)&&q.on)go(KINGW.sons[0],15);if(q.on){if(edge('left',q.left)&&q.left===2)go(KINGW.sons[1],9)}else delete was.left;
  for(const k of['serp','ash','exec']){const f=X[k]();if(edge(k,f.on)&&f.on)go(KINGW[k][0],18);if(f.on){if(edge(k+'h',k==='exec'?f.hp<.3:f.hp<.45)&&was[k+'h'])go(KINGW[k][1],9)}else delete was[k+'h']}
  const H=S.isle&&S.hell&&S.hell.in||0;if(H){const o=was.hell;was.hell=H;if(o===0||o===undefined&&H===1&&!S.hell.mark)say('hellin');else if(o&&H>o)say('circle',1);if(edge('falls',S.hell.falls||0))say('hellup');if(S.fightT>0||X.foes(12)>1)say(S.hell.saved?'both':'hell')}else was.hell=0;
  const m=X.mode(),w=m==='with'?X.who():0,act=!!S.active||S.fightT>0&&!!S.isle;if(!H){const o=was.mate;was.mate=w;if(o!==undefined&&o!==w){if(w===1)say('liv');else if(!w&&o===2)say('olgabye')}
   if(w&&act&&X.foes(14)>1)say(w===1?'livwar':w===2?'olgawar':'livwar');if(edge('act',!!S.active)&&!S.active&&w&&w<3)say(w===1?'livwon':'olgawon')}
  for(const o of X.troops())if(o.hp<=0&&!o.merc&&!dead.has(o)){dead.add(o);if(act)say('fallen')}}
 return{step,say,reply,get wait(){return wait}}}
