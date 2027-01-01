// ===== the demons of hell speak with their own voices (voice/dem_*), and the narrator tells the way down (voice/tale_hell_*).
// The circles are not touched: this file only looks, once a frame, at who is alive near the king (E.demons.list) and at the step of hell,
// and hears which lines of helltalk.js were put on the screen (heard). Everything here waits until nobody speaks
import {TXT} from './helltalk.js';
// see: when he comes near, fight: now and then, hurt: under half of his life, end: the last words
export const DEMW={
 rogach:{who:'Рогач',see:['Дорогу!'],fight:['Растопчу!','Рога помнят тебя!'],hurt:['Стой... где стоял!'],end:'Ноги... держите... ноги...'},
 gornilo:{who:'Горнило',see:['Раздуть.'],fight:['Перекую.','Ещё удар. Ещё.'],hurt:['Мягкое. Слишком мягкое.'],end:'Гасну...'},
 twoface:{who:'Двуликий',see:['Проснись, пора есть!'],fight:['Вижу, вижу, вижу!','Ещё минуту...','Кто... кричит...'],hurt:['Бей меня! Его не буди!','Опять ты меня разбудил.']},
 degot:{who:'Дёготь',see:['Темно. Хорошо.'],fight:['Ложись. Здесь мягко.','Я держу всех. И тебя подержу.'],hurt:['Огонь... убери огонь...']},
 weeper:{who:'Плакальщица',see:['Пожалей меня...'],fight:['Почему ты не плачешь?','Плачь со мной. Плачь!'],hurt:['Тише... сейчас закричу...']},
 terz:{who:'Терзатель',see:['Кричи громче, душа!'],fight:['Бей сильнее! Ей больно, не мне!','Не отпущу!'],end:'Цепь... где моя цепь...'},
 sixarm:{who:'Шестирукий',see:['Выбирай, которая рука.'],fight:['Раз. Два. Три. Четыре.','Осталось больше, чем у тебя.'],hurt:['Одной тоже хватит.']},
 zlorada:{who:'Злорада',see:['Хороший удар. Они оценили.'],fight:['Ударь ещё. За меня.','Посмотри, как они тебя боятся.'],hurt:['Мне никогда не больно, Хальвдан.']},
 yester:{who:'Вчерашний',see:['Опять утро.'],fight:['Сюда. Всегда сюда.','Ты здесь стоял вчера.']},
 brota:{who:'Старший брат',see:['Крюк держит.'],fight:['Иди ко мне.'],hurt:['Не тронь малого!']},
 brotb:{who:'Младший брат',see:['Дай мне! Дай я!'],fight:['Брат, он открылся!'],hurt:['Отпусти цепь, тесно!']},
 clockeater:{who:'Часоед',see:['Твоё время горькое.'],fight:['Секунда. Другая. Всё.','Поздно. Уже поздно. Всегда поздно.'],hurt:['Раны? Я их съел.']},
 stitched:{who:'Сшитый',see:['Чья это рука?'],fight:['Мы тебя... я тебя...'],hurt:['Не тяни нитку!']},
 bodiless:{who:'Бесплотный',see:['Я за тобой.'],fight:['Погаси. Погаси свет.','Ты бьёшь воздух.'],hurt:['Тень... не отдам...']},
 shellback:{who:'Панцирник',see:['Раздавлю.'],fight:['Твёрдый. Я твёрже.'],end:'Не... под меня...'},
 tailor:{who:'Портной',see:['Стой ровно, я снимаю мерку!'],fight:['Подол подогнём, голову отрежем.','Какой материал! Какая чёрная нить!'],hurt:['Ай! По живому шьёте!'],end:'Примерка окончена!'},
 cauldron:{who:'Котёл',see:['Буль... подлить?'],fight:['Кипит! Кипит!'],end:'Кто вынул... пробку...'},
 carrier:{who:'Носильщик',see:['Тяжело...'],fight:['Слезайте... все слезайте...'],hurt:['Колено...']},
 palach:{who:'Палач',see:['Мать твоя тоже стояла.'],fight:['Меньшая кричала громче.','Топор тот же. Помнишь?'],hurt:['Тысяча первый будет ты.'],end:'Дом... это мой дом...'},
 counter:{who:'Счётчик',small:1,far:16,fight:['Раз... два... три...','Не сходится.','Кто шевельнулся?','Один лишний.']},
 grebun:{who:'Гребун',small:1,far:16,fight:['Моё! Моё!','Отдай! Блестит!','Это я нашёл!'],end:'Ещё одну... одну...'},
 spark:{who:'Искра',small:1,far:14,fight:['Горячо-горячо-горячо!','Лови меня!','Ба-бах!']}};
// whoever has no body of his own in that list: [first step, last step, who, lines, seconds between, while(S.hell)]
export const AIRW=[
 [200,214,'Мертвец',['Не оборачивайся.','Который год стоим?','Не беги. Прошу тебя.'],19],
 [225,229,'Ненаеда',['Иди сюда. Ты вкусный.','Железо тоже еда.','Мало. Мало. Мало!','Кто там внизу? И тебя съем.'],15,H=>!H.nen],
 [285,289,'Немая',['Ммм... ммм...','Аааа!'],13,H=>!H.mute]];
// what follows a line that has just been on the screen: [the line, who, the words]. No name: the narrator
const T=TXT,c=T.c9,last=l=>l[l.length-1];
export const AFTER=[
 [T.owl[0][0],'','Мёртвые не говорят. Но сова видела, кого увели вниз.'],
 [T.owl[3][1],'','За горой лежит тихий огонь. Он ждёт того, кто не боится.'],
 [last(T.voice),'Голос ада','Ещё один мёртвый, который не верит.'],
 [T.c1.n0[1],'','Второй раз он входит в эти доспехи. Теперь ради неё.'],
 [T.c1.row[0],'','Первый круг. Здесь мёртвые стоят в очереди. И никто не помнит, за чем.'],
 [T.c1.gate[2],'Перечень','Живых не записываю.'],
 [T.c1.you,'Перечень','Имя. Громче.'],
 [T.c1.dead,'Перечень','Ошибок у меня не бывает.'],
 [T.c1.heart[2],'Перечень','Ты уже был в списке. Двадцать лет назад.'],
 [T.c1b.n1[1],'','Кто-то отмечал здесь свой рост. Ребёнок. И он всё рос...'],
 [T.c1b.rog,'','Рогач. Он не умеет сворачивать. И никогда не умел.'],
 [T.pass.in,'Голос ада','Ты пришёл сам. Это смешнее всего.'],
 [T.c2.n3[1],'','Второй круг. Золото здесь тяжелее грехов.'],
 [T.c2.nen[0],'','Её нельзя победить. Её можно только накормить.'],
 [T.c3.n5[1],'','Третий круг. Грязь липнет к тем, кто останавливается.'],
 [T.c3.n7[1],'','Это озеро смотрит. И оно голодно.'],
 [T.c4.home[0],'','Дым из труб. Живые лица. Ад хорошо знает, чего он хочет.'],
 [T.liv.come[0],'','В тумане две пары следов. Одна из них... не его.'],
 [T.c4.child[0],'','На пороге сидит девочка. Не смотри ей на тень.'],
 [T.c4.child[0],'Шептун','Эйрик... мне холодно...'],
 [T.c4.beg[0],'Шептун','Возьми за руку.'],
 [T.c4.beg[0],'Шептун','Ты же обещал.'],
 [T.c4.not[0],'Шептун','Я могу быть кем хочешь.'],
 [T.c5.in[0],'','Пятый круг. Здесь за каждый твой удар платит другой.'],
 [last(T.c5.post),'','Один столб пуст. Она говорит о нём спокойно. Слишком спокойно.'],
 [T.c6.in[0],'','Шестой круг. Здесь нет завтра. Только вчера.'],
 [T.c6.clock[0],'','Он съел столько лет, что забыл, когда начал.'],
 [T.c7.in[0],'','Седьмой круг. Мастерская. Тут из мёртвых шьют новых.'],
 [T.c7.gate[1],'','С него сняли доспехи. И под ними... никого.',T.c7.strip[0]],
 [T.c7.crack,'','Дым может уйти. Дым свободен. Но дым остаётся.'],
 [T.c8.in[0],'','Восьмой круг не имеет пола. Он и есть падение.'],
 [last(T.c8.song),'','Она напевает. Эту песню знали только у одного костра.'],
 [c.n23[1],'Голос ада','Девять дверей. Ни одной обратно.'],
 [c.hill[1],'','На самом дне стоит дом. Его построил тот, кто ещё надеялся.'],
 [last(c.know[0]),'','Десять тысяч лет. И одно имя.',last(c.name1)],
 [last(c.horn),'','Тысяча. Она считала их. Теперь считают её.'],
 [last(c.head),'','Он всегда возвращается домой. А дом его здесь.'],
 [last(c.vault),'Голос ада','Верни её!'],
 [last(c.run),'','Ад держит всех. Но двоих он не удержал.'],
 [c.count[0],'Перечень','Табличка... треснула...',last(c.again)],
 [last(c.again),'Голос ада','Двое... вышли двое...'],
 [T.rise.sun[0],'','Солнце. Она забыла, какое оно громкое.',T.rise.sun[2]]].map(a=>({at:a[3]||a[0],who:a[1],t:a[2]}));
const GAP=7;
// X: S, hell() -> {list, step, film}, hero, line(text,who,loud,side,over,hall) -> true when it is spoken, tell(text): the narrator, ear() -> [x,z,rx,rz], now() seconds, soon(text)
export function makeDemonVoice(X){const S=X.S,now=X.now||(()=>performance.now()/1000);let lastT=-99,Q=[],step0=0,air=-99;const mem=new WeakMap(),bag={},used={};
 // every line of a bag is heard once before any repeats
 const pick=(k,L)=>{let b=(bag[k]||[]).filter(t=>L.includes(t));if(!b.length)b=L.slice().sort(()=>Math.random()-.5);if(b.length>1&&b[0]===used[k])b.push(b.shift());const t=b.shift();bag[k]=b;return used[k]=t};
 const side=p=>{const E=X.ear(),dx=p.x-E[0],dz=p.z-E[1],d=Math.hypot(dx,dz);return[Math.max(.45,Math.min(1,1.15-d/60)),d>2?Math.max(-.5,Math.min(.5,(dx*E[2]+dz*E[3])/d*.5)):0]};
 const speak=(t,who,p)=>{const [v,pan]=p?side(p):[1,0];if(!X.line(t,who,v,pan,false,.12))return false;lastT=now();return true};
 return{get wait(){return Q},
  // the lines that the game puts on the screen come by here
  heard(l){for(const q of l){const s=q.t||q;for(const a of AFTER)if(a.at===s)if(!a.who){const H=S.hell||(S.hell={}),i=AFTER.indexOf(a);H.tl=H.tl||[];if(!H.tl.includes(i)){H.tl.push(i);Q.push({...a,till:now()+120});X.soon(a.t)}}else if(!Q.some(w=>w.t===a.t)&&!(now()-(used[a.t]||-999)<60)){used[a.t]=now();Q.push({...a,till:now()+90})}}},
  step(){const t=now(),H=X.hell();if(!H)return;
   if(S.paused||S.choosing||S.over||S.talkOn||H.film||S.cine||S.down>0)return;
   while(Q[0]&&t>Q[0].till)Q.shift();
   const h=X.hero.position;
   if(Q.length){if(t-lastT<.9)return;const q=Q[0];if(q.who?speak(q.t,q.who,q.p):X.tell(q.t)){lastT=t+(q.who?0:3);Q.shift()}return}
   if(!H.step){step0=0;return}if(H.step!==step0){step0=H.step;air=t+4}
   let best=null,bd=1e9;
   for(const z of H.list){const k=z.kind_||z.tt,W=DEMW[k];if(!W)continue;const p=z.g.position,d=Math.hypot(p.x-h.x,p.z-h.z);let m=mem.get(z);if(!m){if(z.dead||z.hide||d>(W.far||40))continue;mem.set(z,m={k,n:0,at:t+(W.small?3+Math.random()*6:10)});if(W.see&&!(t-(used['see'+k]||-999)<60)){used['see'+k]=t;Q.push({t:W.see[0],who:W.who,p,till:t+9})}}
    // his end is heard even when another one still fights
    if(z.dead){if(!m.end){m.end=1;if(W.end&&(!W.small||Math.random()<.25))Q.unshift({t:W.end,who:W.who,p,till:t+7})}continue}
    if(d<(W.far||44)&&d<bd){bd=d;best=[z,W,m,p]}}
   if(Q.length||t-lastT<GAP)return;
   if(best){const [z,W,m,p]=best;if(W.hurt&&!m.hurt&&z.hp<z.max*.5){const w=W.hurt[m.n++%W.hurt.length];if(speak(w,W.who,p)){m.hurt=1;used[m.k]=w;m.at=t+13}return}
    if(t>m.at){const L=m.hurt?W.fight.concat(W.hurt||[]):W.fight;if(speak(pick(m.k,L),W.who,p))m.at=t+(W.small?15:12)+Math.random()*6;return}}
   else if(t>air)for(const a of AIRW)if(H.step>=a[0]&&H.step<=a[1]&&(!a[5]||a[5](S.hell||{}))){if(speak(pick(a[2],a[3]),a[2]))air=t+a[4]+Math.random()*5;break}}}}
