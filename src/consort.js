// ===== Olga, the queen, the king's wife. She has the bones of the woman by the throne (lady.js) and a body, a face and clothes of her own (foes/olga/olga.py).
// She lives in the castle by herself and has a day of her own: sleeps and sits by the hearth in the royal chamber (bedroom.js), reads, looks over the maps and the arms, goes up on the roof to the king.
// She never runs and never fights hand to hand. In a battle she goes out on the wall, a revolver appears in her hand, and she shoots from afar; if a foe comes near, she goes in.
// Castle defence only: when she comes into the story of the campaign is for the author to say
import * as THREE from 'three';
import {makeKit,dressKit,makeBody,makeStand,LADY} from './lady.js';
import {CASTLE} from './keep.js';
import {REST,HEARTH,STOOL} from './bedroom.js';
import {STAGE,makeSwirl,makePanel} from './fitting.js';
import {makeClothes,paintOf,uniforms,LOOKS,tidy} from './wardrobe.js';
import DATA from './foes/consort.json';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),pick=l=>l[random()*l.length|0];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const SC=1.12;

// ===== her look
const PU=uniforms(),LOOK=LOOKS();
const KIT=makeKit(DATA,{hair:[1.0,.95,.86],nape:[.20,.130,.065],locks:[[.185,.105,.044],[.390,.245,.105],[.560,.390,.190]],paintU:PU,paint:paintOf(PU),wear(O,L,low){PU.uM.value.fromArray(KIT.mk);O.gown=makeClothes(O,L,low,KIT,uniforms());O.gown.wear(LOOK.day)}});
export const dressConsort=S=>dressKit(KIT,S);

// ---- the push of a heavy revolver: the hand is thrown up and comes down past the mark, the right shoulder goes back, the back gives way and she sinks a little on her
// knees, then sways until she is still. hit() at the shot, step(dt,o) before the pose: o.rk the trunk, o.dy and o.dz the hips; arm: how high the hand is thrown
export function makeRock(){const x=[0,0,0,0],v=[0,0,0,0],W=[8.4,7.6,9,13],Z=[.27,.25,.34,.36],rk=[0,0];return{arm:0,hit(k=1){k*=.85+.3*random();v[0]-=1.15*k;v[1]-=1.25*k;v[2]+=.42*k;v[3]+=7.4*k},
 step(dt,o){const n=Math.ceil(min(dt,.1)/.012)||1,h=min(dt,.1)/n;for(let i=0;i<n;i++)for(let j=0;j<4;j++){v[j]+=(-x[j]*W[j]*W[j]-v[j]*2*Z[j]*W[j])*h;x[j]+=v[j]*h}rk[0]=cl(x[0],-.22,.16);rk[1]=cl(x[1],-.26,.2);o.rk=rk;o.dy=(o.dy||0)-max(-.008,x[2]*.6);o.dz=(o.dz||0)-x[2]*.8;this.arm=cl(x[3],-.12,.62)}}}

// ---- how she holds herself. For each hand: the wrist from the joint of the breast, where the thumb looks, where the fingers point, where the elbow looks
const H=(p,b,f,e)=>[...p,...b,...f,...e],SIDEH=H([.242,-.412,.030],[-.10,-.10,.98],[.06,-.99,.05],[.42,-.05,-.90]);
const POSE={
 // the hands are folded before the girdle
 clasp:[H([.050,-.190,.215],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.35,-.30]),H([.040,-.172,.235],[-.25,.86,.40],[-.86,-.30,.38],[.88,-.35,-.30])],
 rest:[SIDEH,H([.045,-.175,.212],[-.25,.86,.40],[-.86,-.28,.40],[.88,-.35,-.30])],
 // a hand on the heart
 heart:[SIDEH,H([.075,.085,.178],[-.06,.90,.42],[-.88,.26,.38],[.78,-.62,-.05])],
 // she plays with a lock of her hair
 lock:[H([.060,-.180,.215],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.35,-.30]),H([.140,.190,.160],[-.55,.20,.80],[-.25,.95,-.12],[.85,-.45,.25])],
 // a hand on the waist
 hip:[SIDEH,H([.178,-.232,.062],[-.15,.42,-.90],[-.62,-.38,.68],[.93,-.02,-.36])],
 // the arms go lightly at her sides
 walk:[SIDEH,SIDEH],
 // a bow of the head, a hand on the heart
 curtsey:[H([.300,-.370,.030],[-.05,.10,.99],[.30,-.94,.10],[.80,.05,-.60]),H([.075,.085,.178],[-.06,.90,.42],[-.88,.26,.38],[.78,-.62,-.05])],
 // an open book before her; she turns a page now and then
 read:[H([.105,-.090,.330],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15]),H([.105,-.085,.330],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15])],
 readsit:[H([.105,-.110,.310],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15]),H([.105,-.105,.310],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15])],
 // she points at something on the map; she reaches for a thing on the shelf
 point:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.120,-.150,.440],[-.90,.35,.20],[-.12,-.50,.86],[.70,-.70,-.10])],
 take:[SIDEH,H([.110,.150,.400],[-.90,.30,-.20],[-.05,.45,.89],[.70,-.70,-.10])],
 // before the mirror she puts her hair in order
 comb:[H([.060,-.135,.290],[-.45,.70,.55],[-.70,-.35,.62],[.88,-.40,-.25]),H([.150,.230,.130],[-.55,.20,.80],[-.25,.95,-.12],[.85,-.45,.25])],
 // asleep: one hand on her waist, the other along her
 lie:[H([.080,-.150,.150],[-.25,.86,.40],[-.86,-.30,.40],[.95,-.10,-.10]),H([.275,-.400,.030],[-.10,-.10,.98],[.10,-.98,.05],[.85,-.05,-.40])],
 warm:[H([.100,-.050,.370],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15]),H([.100,-.030,.385],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15])],
 seat:[H([.060,-.135,.290],[-.45,.70,.55],[-.70,-.35,.62],[.88,-.40,-.25]),H([.050,-.118,.310],[-.45,.70,.55],[-.70,-.35,.60],[.88,-.40,-.25])],
 // a kiss is laid on the fingers and sent to him
 kiss:[SIDEH,H([.015,.215,.215],[-.85,.10,-.50],[-.25,.93,-.26],[.75,-.65,.05])],
 give:[SIDEH,H([.115,.150,.430],[.96,.05,-.25],[.05,.38,.92],[.65,-.75,-.10])],
 // the revolver: she stands half turned like a duellist, the left hand rests on the girdle
 aim:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.085,.185,.455],[0,1,0],[0,0,1],[.55,-.85,0])],
 low:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.135,.02,.265],[0,.80,-.60],[0,.62,.78],[.60,-.80,-.10])]};
const ST={clasp:{h:.62,y:-.05,t:.05,l:0,k:.03,f:[[.050,-.010,.12,0],[.056,.095,.22,.22]]},rest:{h:-.72,y:.12,t:-.12,l:-.01,k:.05,f:[[.056,.105,.24,.22],[.048,-.015,.12,0]]},hip:{h:-.85,y:.14,t:-.14,l:-.015,k:.07,f:[[.062,.120,.28,.24],[.046,-.015,.12,0]]},heart:{h:.66,y:-.06,t:.06,l:0,k:-.08,f:[[.050,-.015,.12,0],[.056,.100,.22,.22]]},
 lock:{h:-.82,y:.16,t:-.13,l:-.02,k:.15,f:[[.060,.115,.28,.24],[.046,-.015,.12,0]]},read:{h:.62,y:0,t:0,l:.01,k:.02,f:[[.050,-.010,.12,0],[.056,.090,.22,.20]]},point:{h:-.55,y:.06,t:-.04,l:.05,k:.03,f:[[.058,.100,.24,.20],[.050,-.02,.12,0]]},take:{h:.55,y:0,t:0,l:.02,k:-.04,f:[[.052,0,.12,0],[.056,-.085,.18,.35]]},walk:{h:0,y:0,t:0,l:-.01,k:0,f:[[.040,0,.08,0],[.040,0,.08,0]]},curtsey:{h:.1,y:0,t:0,l:.02,k:0,f:[[.055,.07,.18,0],[.050,-.09,.26,.35]]},
 warm:{h:.45,y:0,t:0,l:.03,k:.03,f:[[.054,0,.14,0],[.058,.07,.18,.12]]},seat:{h:0,y:0,t:0,l:-.02,k:.02,f:[[.030,.10,.04,0],[.036,.04,.06,.12]]},readsit:{h:0,y:0,t:0,l:.01,k:.02,f:[[.030,.10,.04,0],[.036,.04,.06,.12]]},comb:{h:0,y:0,t:0,l:0,k:.10,f:[[.030,.08,.04,0],[.036,.04,.06,.12]]},lie:{h:0,y:0,t:0,l:0,k:.05,f:[[.050,0,.10,0],[.046,0,.12,0]]},kiss:{h:.6,y:0,t:0,l:.02,k:.06,f:[[.050,0,.12,0],[.056,.090,.22,.20]]},give:{h:.6,y:0,t:0,l:.04,k:-.05,f:[[.050,0,.12,0],[.056,.090,.22,.20]]},
 aim:{h:-.35,y:.34,t:-.10,l:0,k:.02,f:[[.11,-.12,.40,0],[.07,.13,.05,0]]},low:{h:.3,y:.12,t:-.05,l:0,k:.03,f:[[.10,-.08,.30,0],[.07,.10,.05,0]]}};

// ===== the revolver: blued steel, a grip of bone, gold on the frame
export function revolver(){const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x2c323c,metalness:.92,roughness:.30,envMapIntensity:1.4}),au=new THREE.MeshStandardMaterial({color:0xd0a040,metalness:.95,roughness:.32,envMapIntensity:1.3}),bn=new THREE.MeshStandardMaterial({color:0xe6d8bc,roughness:.5});
  const add=(G,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(G,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;g.add(o);return o},Cy=(a,b,l,n=14)=>new THREE.CylinderGeometry(a,b,l,n);/* +z the barrel, +y up */
  add(Cy(.0085,.0095,.17,10),st,0,.050,.135,PI/2);add(Cy(.0105,.0105,.010,10),au,0,.050,.216,PI/2);add(new THREE.BoxGeometry(.005,.010,.16),st,0,.060,.13);add(new THREE.BoxGeometry(.004,.010,.012),au,0,.067,.205);const dr=add(Cy(.0205,.0205,.044,12),st,0,.045,.030,PI/2);for(let i=0;i<6;i++){const a=i*PI/3,o=new THREE.Mesh(Cy(.0045,.0045,.045,6),au);o.position.set(sin(a)*.0195,0,cos(a)*.0195);dr.add(o)}
  add(new THREE.BoxGeometry(.016,.012,.085),st,0,.070,.015);add(new THREE.BoxGeometry(.018,.022,.075),au,0,.020,.022);add(new THREE.BoxGeometry(.018,.050,.018),st,0,.042,-.012);add(new THREE.BoxGeometry(.007,.024,.010),st,0,.078,-.022,-.5);add(new THREE.TorusGeometry(.0135,.0025,6,14),st,0,.002,.030).rotation.y=PI/2;
  add(new THREE.CapsuleGeometry(.0135,.062,4,10),bn,0,-.018,-.016,.22);add(new THREE.SphereGeometry(.0145,10,8),au,0,-.060,-.026);g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return{g,dr,tip:V(0,.050,.225)}}

// the grip lies across the closed hand, the barrel looks where the fingers of the arm point
export function gripOf(g){const D=LADY.SIDE[1].D,up=V(0,0,1);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(up,D).normalize(),up,D.clone().normalize()))}
// what olga.js takes for her body in the field
export {KIT as QKIT,POSE as QPOSE,ST as QST};export const QSHUT=DATA.shut,QFACE=a=>PU.uF.value.set(...a);

// a small book in a red binding, open in her hands
function book(){const g=new THREE.Group(),pg=new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.95}),cv=new THREE.MeshStandardMaterial({color:0x5a1018,roughness:.7});for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.BoxGeometry(.098,.016,.145),pg),c=new THREE.Mesh(new THREE.BoxGeometry(.106,.005,.158),cv);a.position.set(s*.049,.012,0);c.position.set(s*.052,0,0);const h=new THREE.Group();h.rotation.z=s*.20;h.add(a,c);g.add(h)}g.visible=false;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});return g}

// ===== what she says, aloud (voice/olga_*, found by these very words). A tender wife who likes to tease her husband. With the sound off her words stand over her head as before.
// Every place and every hour has words of its own: the throne hall, the roof, the siege, the lull between the waves, her chamber and what she is busy with
const SAY={
 meet:['А вот и мой король. Замок сразу стал теплее.','Наконец-то. Я уже ревную тебя к войне.','Подойди ближе. Я не кусаюсь. Почти.','Ты вошёл, и свечи загорелись ярче. Или это я?','Орда дрожит, а я жду тебя к ужину.','Опять в доспехах? Впрочем, они тебе к лицу.','Скучал? Не отвечай, по шагам слышу.','Какой мужчина. И весь мой, по закону.'],
 // the throne hall
 hall:['Мой король, трон подождёт. А я не привыкла ждать.','Опять хмуришься? Тебе идёт.','Подданные кланяются. А я просто любуюсь.','Пройдись ещё раз до дверей. Мне понравилось.','Я выбирала платье полдня. Скажи, что заметил.','В этом зале все говорят шёпотом. Подойди, шепну.','Весь зал твой. И я в нём, заметь.','Смотришь на трон или на меня? Подумай хорошо.'],
 throne:['Садись, садись. Корона тяжёлая, я подержу.','Приказывай, мой король. А я подумаю, слушаться ли.','Сидишь так грозно. Я одна знаю, как ты улыбаешься.','Подвинься, владыка. Шучу. Или нет.','С этого места ты страшен. С моего очень мил.','Казни отложим. Сначала комплимент королеве.'],
 near:['Говорят, у тебя каменное сердце. А стучит громко.','Смотри так почаще, и я забуду, зачем пришла.','Если это осада, мой король, я почти сдалась.','Весь мир зовёт тебя тёмным. А краснеешь ты мило.','Ты умеешь брать крепости. Попробуй взять меня за руку.','Не хмурься. Под шлемом я всё равно вижу.','Обещай вернуться. А я обещаю сделать вид, что не ждала.','Стой так. Нет, ближе. Вот теперь стой.','Я опасная женщина. Ты знал и всё равно женился.','У тебя пыль на плече. Нет, показалось. Просто хотела подойти.','Осторожно, я сегодня особенно хороша.','Скажи что-нибудь грозное. Мне нравится твой голос.'],
 kiss:['Лови. И не говори, что доспехи помешали.','На удачу. Вернёшься, получишь ещё.','Воздушный. Настоящий надо заслужить.','Поймал? Верни. С процентами.'],
 fire:['Посиди со мной у огня. Война подождёт.','Огонь хорош, но твои руки теплее. Даже в железе.','Я замёрзла. Это намёк, мой король.'],
 window:['Смотрю на дорогу: не едет ли кто красивый. О, приехал.','Какая луна. Словно нарочно для двоих.','Звёзд много, а король у меня один. Обидно звёздам.'],
 // her own business
 books:['Мудрый король слушает жену. Так написано. Мной, на полях.','Ищу зелье храбрости. Тебе ни к чему, а мне любопытно.','Полка высокая. Подсадишь королеву?'],
 map:['Стрелков я бы поставила сюда. А тебя рядом со мной.','На твоей карте нет ни одного сада. Как ты жил без меня?','Вот тут они пойдут. Женщины такое чувствуют.'],
 arms:['Все клинки блестят. Но ты всё равно заметнее.','Мне нравится вон тот, поменьше. Он подходит к туфлям.','Не показывай приёмы. А впрочем, покажи.'],
 gold:['Считаю казну. Сбилась. Ты слишком красиво вошёл.','Половину на стены, половину на платья. Ладно, стенам чуть больше.','Золото холодное. Ты лучше.'],
 flowers:['Розы не вянут, если с ними говорить. С мужьями так же.','Шипы есть и у меня. Но для тебя я их прячу.','Красивые, правда? Цветы тоже ничего.'],
 dresses:['Что мне надеть к твоей победе? Выбирай, но я не послушаю.','Шесть платьев, и надеть нечего. Осада, а не жизнь.','Это надену, когда победишь. Хороший повод поспешить.'],
 mirror:['Зеркало говорит, что я опасна. Орда подтвердит.','Ещё минуту. Королеву ждут даже враги.','Вижу тебя в зеркале. Хватит любоваться. Ещё чуть-чуть можно.'],
 reading:['Тут король спасает замок. Угадай, на кого похож.','Почитать тебе вслух? Садись ближе, я читаю тихо.','На самом интересном месте. Ты умеешь появиться.'],
 // the royal chamber
 bed:['Наши покои. Меч за дверь, корону можно оставить.','Полцарства за мягкую подушку. Вторую половину оставь себе.','Останься хоть на минуту. Орда никуда не денется.','Отдохни, муж мой. Я посторожу твой сон.','Подушек четыре, и все мои. Но я щедрая.','Здесь приказываю я. Приказ первый: улыбнись.','Стучаться надо. Хотя тебе можно.'],
 wake:['Мм... Это ты. А снился кто-то без шлема. Тоже ты.','Я не спала. Я красиво лежала.','Уже волна? Нет? Тогда ещё минутку.','Тише. Королева отдыхает от того, как она хороша.'],
 // the roof before and between the waves
 roof:['Какой вид. И закат тоже ничего.','Отсюда видно всё королевство. А я смотрю на тебя.','Какой ветер. Держи меня, а то улечу.','С крыши враги такие маленькие. А ты нет.','Постоим ещё? Я скажу, что считала звёзды.','Высоты не боюсь. Боюсь, что ты уйдёшь первым.','Замок большой, а встретились на крыше. Совпадение, честно.'],
 // the lull between the waves
 lull:['Живой? Иди сюда, поправлю плащ.','Прикажу подать вина. Победителям положено.','Передышка? Тогда передохни со мной.','Проверь ворота, проверь пушки. Потом проверь, как я.','Следующих будет больше. Поклонники, что с них взять.','Опять на стену? Сейчас, найду туфли поудобнее.','Пока тихо, скажи мне что-нибудь нежное. Или грозное, я не капризна.'],
 // the siege
 out:['Кто посмел помешать нашему вечеру?','Я только возьму одну вещицу, любовь моя.','Прикрою тебя со стены. Не спорь с женой.','Гости? А я уже одета. Удачно.'],
 siege:['Без приглашения? Как невежливо.','Слева чисто, справа шумно. Как на балу.','Не лезь под удар! У меня на тебя планы.','Господа, запись на приём закрыта!','Не толпитесь, мальчики. Патронов хватит всем.','Целься в больших, милый. Мелких я очарую сама.','Веди счёт. Проигравший целует победителя.'],
 roofwar:['Вместе под стрелами. Ты умеешь выбирать свидания.','Встань чуть ближе. Нет, не из-за врагов.','Ты бьёшь, я стреляю. Идеальный брак.','Не отвлекайся на меня. Ладно, один взгляд.'],
 kill:['Одна пуля, один поклонник.','Прости, милый. Он загораживал мне мужа.','Стой ровно, дружок. Вот так.','Не сватайтесь, я замужем!','Ах, какой ты был настойчивый.','Упал к моим ногам. Почти.','Разбила ещё одно сердце. Метко.'],
 load:['Минутку, господа. Дама перезаряжает.','Шесть комплиментов кончились. Сейчас будут ещё.','Не расходитесь. Я только начала.'],
 hide:['Ближе не подходи, милый. Платье новое.','Фу, как близко. Гости так не делают.','Ближе можно только мужу. Я ухожу.'],
 // the king is badly wounded
 hurt:['Не смей умирать. Я только привыкла быть королевой.','Ты ранен! Назад, ко мне. Это приказ.','Эй, эти шрамы я не заказывала!','Держись. Чёрное мне идёт, но вдовой не хочу.','Береги себя. Второго такого мне не найти.'],
 bye:['Уже уходишь? Я запомню и отомщу. Нежно.','Иди, мой герой. И оглянись, я смотрю.','Не задерживайся. Ждать я умею, но не люблю.','Беги, беги. Со спины ты тоже хорош.'],
 won:['Ты победил. Я и не сомневалась. Почти.','Целый? Дай посмотрю. Нет, ближе.','Мой победитель. Умойся и сразу ко мне.','За такую победу положена награда. Угадай какая.'],
 // she goes with the king (olga.js, mate.js): called, let go, back on her feet, he looks out of her eyes, her copies come, a foe is too close
 mcome:['Иду. Только не беги, я на каблуках.','Веди, мой король. Револьвер со мной.','Наконец-то позвал. Я уже хотела обидеться.'],
 mbye:['Возвращаюсь к себе. Не скучай долго.','Я в замок. Постучишь.'],
 mup:['Я снова рядом. На чём мы остановились?','Пустяки. Платье жаль больше.'],
 swap:['Так вот как ты на меня смотришь.','Стреляем вместе, мой король.','Осторожно с причёской.'],
 copies:['Одной меня им мало? Держите трёх.','Нас трое. Кому теперь повезёт?','Любуйтесь. Недолго.'],
 close:['Слишком близко. Мы не представлены.','Руки прочь от платья!'],
 // he is in the body of his sister: no word of love
 her:['Береги себя в чужом теле, мой король. Доспехи я постерегу.','Возвращайся в доспехи. Мне непривычно говорить с тобой так.']};
export const QSAY=SAY;
// X.line(text,loud,side) -> true when it is spoken, X.heard(): may a voice be heard, X.len(text): how long it sounds
function lips(X){let el=null,till=0,at=null,cam_=null,vis=false,mute=false;const bag={},last={};
  // from where she stands: nearer is louder, and from her side
  const aloud=s=>{let v=.9,side=0;if(at&&cam_){const e=cam_.matrixWorld.elements,dx=at.x-e[12],dz=at.z-e[14],d=hypot(dx,dz);v=max(.35,min(1,1.1-d/48));if(d>1.5)side=max(-.5,min(.5,(dx*e[0]+dz*e[2])/d*.5))}return X.line(s,v,side)};return{
  get on(){return performance.now()/1000<till},
  say(k,gap=0){const n=performance.now()/1000;if(n<till||(last[k]||-99)+gap>n)return false;if(!bag[k]||!bag[k].length)bag[k]=[...SAY[k]].sort(()=>random()-.5);const s=bag[k][bag[k].length-1];
    // she is heard: nothing is written. Out of sight only her going out to the wall is heard, and while another speaks she waits for a better time
    if(X.heard()&&X.len(s)){if(!vis&&k!=='out'&&k!=='mcome'||!aloud(s))return false;last[k]=n;bag[k].pop();if(el)el.style.opacity=0;till=n+X.len(s);mute=true;return true}mute=false;last[k]=n;bag[k].pop();
    if(!el){el=document.createElement('div');el.id='queensay';el.style.cssText='position:fixed;left:0;top:0;max-width:min(320px,70vw);padding:9px 14px;border-radius:10px;border:1px solid rgba(208,160,64,.55);background:rgba(10,22,17,.84);color:#f4ead2;font:italic 16px/1.35 Georgia,serif;text-align:center;pointer-events:none;z-index:6;opacity:0;transition:opacity .35s;will-change:transform';document.body.appendChild(el)}el.textContent='';const nm=document.createElement('div');nm.textContent='Ольга';nm.style.cssText='font:600 12px/1.2 Georgia,serif;letter-spacing:.12em;color:#d8ac58;margin-bottom:3px';el.append(nm,s);till=n+max(3.2,1.6+s.length*.062);return true},
  // over her head, and never off the screen
  put(p,cam,seen){(at=at||p.clone()).copy(p);cam_=cam;vis=seen;if(!el||mute)return;const q=p.clone().project(cam),on=seen&&performance.now()/1000<till&&q.z<1;el.style.opacity=on?1:0;if(!on)return;const w=el.offsetWidth/2+8,h=el.offsetHeight+8,x=cl((q.x*.5+.5)*innerWidth,w,innerWidth-w),y=cl((.5-q.y*.5)*innerHeight,h+50,innerHeight*.62);el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`},
  off(){till=0;if(el)el.style.opacity=0}}}

// ===== her places in the castle: where she stands, where she looks, what she does there. chair: the seat by the fire of the war room (hall.js)
export const CHAIR=[10.15,-29.3,-1.95];const CH=[CHAIR[0]+sin(CHAIR[2])*.45,CHAIR[1]+cos(CHAIR[2])*.45];
const PLACES=[{id:'throne',x:-2.2,z:-12.35,ry:.16,do:['clasp','rest','heart','hip'],T:[22,40],say:'hall',w:3},{id:'fire',x:6.5,z:-29.35,ry:PI,do:['warm','clasp'],T:[14,24],say:'fire',w:1.6},{id:'seat',x:CH[0],z:CH[1],ry:CHAIR[2],do:['readsit','seat','readsit'],T:[25,45],say:'reading',seat:1,w:1.6},
 {id:'window',x:-10.6,z:-45.1,ry:PI,do:['clasp','lock','heart'],T:[16,30],say:'window',w:1.6},{id:'balcony',x:-1.95,z:-38.2,ry:PI/2,do:['rest','hip','clasp'],T:[12,22],say:'window',w:1.2},{id:'books',x:-12.2,z:-35.2,ry:-PI/2,do:['read','take','read'],T:[14,24],say:'books',w:1.2},{id:'map',x:3.8,z:-25.2,ry:PI/2,do:['point','rest','point'],T:[12,20],say:'map',w:1.2},{id:'hall',x:1.2,z:2.5,ry:PI,do:['clasp','lock'],T:[8,16],say:'hall',w:1.2},{id:'stele',x:6.6,z:6.2,ry:PI/2,do:['heart','clasp'],T:[9,16],say:'hall',w:.8},
 {id:'gold',x:-4.6,z:-4.4,ry:-PI/2,do:['point','rest'],T:[9,16],say:'gold',w:.8},{id:'arms',x:-15.6,z:2.9,ry:0,do:['take','rest','clasp'],T:[10,18],say:'arms',w:.9},
 // the royal chamber: she sleeps, reads by the hearth, sits before the mirror, looks through her dresses, waters the flowers
 {id:'fit',x:STAGE[0],z:STAGE[1],ry:0,do:['hip','clasp','lock','rest','heart'],T:[16,28],say:'dresses',w:1.2},{id:'bed',x:-25.4,z:-39.90,ry:PI,do:['lie'],T:[45,80],say:'wake',seat:1,lie:1,hi:.21,w:2.2},{id:'hearth',x:HEARTH[0]+sin(HEARTH[2])*.45,z:HEARTH[1]+cos(HEARTH[2])*.45,ry:HEARTH[2],do:['readsit','seat','readsit'],T:[28,48],say:'reading',seat:1,w:2},
 {id:'mirror',x:STOOL[0],z:STOOL[1]+.40,ry:0,do:['comb','seat','comb'],T:[20,34],say:'mirror',seat:1,w:1.5},{id:'dresses',x:-23.2,z:-33.0,ry:0,do:['take','rest','take'],T:[12,20],say:'dresses',w:1.1},{id:'flowers',x:-16.25,z:-32.95,ry:1.0,do:['take','heart'],T:[9,15],say:'flowers',w:1},{id:'stars',x:-16.7,z:-44.25,ry:PI,do:['clasp','lock','heart'],T:[14,24],say:'window',w:1}];
// ---- the way from hall to hall, over the floor the king walks on
function makeWays(room){const S=.4,X0=-36.4,Z0=-46,NX=126,NZ=156;let ok=null;const X=i=>X0+i*S,Zc=j=>Z0+j*S;
  const build=()=>{const st=room.stay;room.stay=null;ok=new Float32Array(NX*NZ).fill(NaN);const f=(x,z)=>room.free(x,z);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X(i),z=Zc(j);if(f(x,z)&&f(x+.18,z)&&f(x-.18,z)&&f(x,z+.18)&&f(x,z-.18))ok[j*NX+i]=room.floorY(x,z)}room.stay=st};
  const near=(x,z)=>{let b=-1,bd=9;const ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S);for(let j=max(0,cj-4);j<=min(NZ-1,cj+4);j++)for(let i=max(0,ci-4);i<=min(NX-1,ci+4);i++){const n=j*NX+i;if(ok[n]!==ok[n])continue;const d=hypot(X(i)-x,Zc(j)-z);if(d<bd){bd=d;b=n}}return b};
  const clear=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(d/.2));for(let i=1;i<n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);if(!room.free(x+.14,z+.14)||!room.free(x-.14,z-.14)||!room.free(x,z))return false}return true};
  return(x0,z0,x1,z1)=>{if(!ok)build();const s=near(x0,z0),e=near(x1,z1);if(s<0||e<0)return null;const G=new Float32Array(NX*NZ).fill(1e9),from=new Int32Array(NX*NZ).fill(-1),done=new Uint8Array(NX*NZ),q=[[0,s]],ex=e%NX,ez=floor(e/NX);G[s]=0;
    while(q.length){let k=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[k][0])k=i;const n=q[k][1];q[k]=q[q.length-1];q.pop();if(done[n])continue;done[n]=1;if(n===e)break;const i=n%NX,j=floor(n/NX);for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NZ)continue;const m=b*NX+a;if(done[m]||!(abs(ok[m]-ok[n])<.42))continue;if(di&&dj&&(ok[j*NX+a]!==ok[j*NX+a]||ok[b*NX+i]!==ok[b*NX+i]))continue;const c=G[n]+hypot(di,dj);if(c<G[m]){G[m]=c;from[m]=n;q.push([c+hypot(a-ex,b-ez),m])}}}
    if(from[e]<0&&e!==s)return null;const l=[];for(let n=e;n>=0;n=from[n])l.push([X(n%NX),Zc(floor(n/NX))]);l.reverse();l[0]=[x0,z0];l.push([x1,z1]);const o=[l[0]];let i=0;while(i<l.length-1){let j=min(l.length-1,i+14);while(j>i+1&&!clear(l[i],l[j]))j--;o.push(l[j]);i=j}return o.slice(1)}}

const GO=1.05,STEP=1.02,POSTX=5,DOOR=[0,6.5],SEE=34,SHY=5.5;
// X: S, hero, room, scene, cam, zombies, FX, sfx, chest(z), hit(z,n), power(), clear(a,b), on(): may she be here at all, war(): does she go out to shoot
export function makeConsort(X){const {S,hero,room,scene,cam,zombies}=X,L=LADY,{B}=L,O=makeBody(room.g,{scale:SC,kit:KIT,far:()=>[7,15],hung:()=>{O.write(M.pose(0,o));O.gown.step(0,0,null)}}),M=makeStand(O,{pose:POSE,st:ST,long:{lock:7,heart:7,hip:8},hail:'curtsey',bag:['clasp','rest','hip','heart','lock'],first:'clasp',shut:DATA.shut,lid:.13,drop:.009}),g=O.g,ways=makeWays(room),mouth=lips({heard:()=>!!X.heard&&X.heard(),len:t=>X.len(t),line:(t,v,s)=>X.line(t,v,s)});
  const o={far:99,sit:false,look:null,own:false,walk:0,swing:[0,0],sway:0,dy:0,dz:0,step:i=>gait[i]},lk=[0,0],gait=[[0,0,0,0],[0,0,0,0]],gun=revolver(),v=V(),w=V();gun.g.visible=false;O.bones[B.swR].add(gun.g);
  gripOf(gun.g);
  O.fin[0]=O.fin[1]=.68;O.hang();
  let mode='home',place=null,path=null,ry=0,T=0,sp=0,ph=0,seat=0,want=0,seen=false,was=false,met=0,chat=8,bore=20,gave=0,left=0,shots=6,cd=1,load=0,foe=null,pit=0,back=0,rock=makeRock(),hidden=0,kills=0,wonT=0,bySit=false,lay=0,doze=0,side=1,idle=0,stroll=false,upT=0,downT=0,words=20,readT=0,act=8;const qA=new THREE.Quaternion(),qB=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0))),UP=V(0,1,0),bk=book();O.g.add(bk);
  const p=V();p.set(-2.2,1.3,-12.35);place=PLACES[0];T=20;ry=place.ry;g.rotation.y=ry;
  const free=(x,z)=>room.free(x,z);
  // ---- what she has on: a look for the day and one for the bed, both are kept. The change itself is never seen: a cloth swirls up round her
  const swirl=makeSwirl(O.g),WKEY='bk-olga';let worn='day',fit=false,spin=0,near_=false;try{const q=JSON.parse(localStorage.getItem(WKEY)||'null');if(q){LOOK.day=tidy(q.day,LOOKS().day);LOOK.night=tidy(q.night,LOOKS().night)}}catch(e){}
  const dress=(k,quick)=>{worn=k;const f=()=>{if(O.gown)O.gown.wear(LOOK[worn])};if(quick||O.off||!O.gown)f();else{swirl.start(f);X.rustle&&X.rustle()}};
  const panel=makePanel({get:()=>LOOK,show:k=>dress(k),set(k,l){LOOK[k]=tidy(l,LOOKS()[k]);try{localStorage.setItem(WKEY,JSON.stringify(LOOK))}catch(e){}dress(k)},spin:a=>{spin+=a},zoom:()=>{near_=!near_},close:()=>fitting(false)});
  const FIT=PLACES.find(q=>q.id==='fit'),canFit=()=>!gone&&mode==='home'&&O.ready&&X.on()&&!S.she&&!S.active&&!X.net();
  function fitting(on){if(on===fit)return true;if(on){if(!canFit())return false;if(O.off||hypot(p.x-FIT.x,p.z-FIT.z)>9){p.set(-30.6,4.8,-34.1);seat=lay=doze=0;path=null;O.gown.reset()}fit=S.wardV=true;spin=0;near_=false;goto(FIT);panel.open()}else{fit=S.wardV=false;panel.close();place=FIT;T=rnd(8,14);if(worn!=='day')dress('day')}return true}
  function choose(){const h=hero.position,here=S.room&&hypot(h.x-p.x,h.z-p.z)<14;if(here&&seen&&!S.she&&random()<.4){come();if(path)return}
    let sum=0;const l=PLACES.filter(q=>q!==place).map(q=>{let k=q.w/(1+hypot(q.x-p.x,q.z-p.z)/24);if(q.id==='throne'&&S.room&&S.sit)k*=8;return[q,sum+=k]}),r=random()*sum,q=l.find(e=>r<e[1])[0];goto(q)}
  function goto(q){if(fit&&q!==FIT)q=FIT;const f=q.seat?[q.x+sin(q.ry)*.55,q.z+cos(q.ry)*.55]:[q.x,q.z],l=ways(p.x,p.z,...f);place=q;if(!l){T=3;return}if(q.seat)l.push([q.x,q.z]);path=l;T=rnd(...q.T)}
  // to the king: she stops a step and a half before him
  function come(){const h=hero.position,a=atan2(p.x-h.x,p.z-h.z);for(const d of[0,.6,-.6,1.2,-1.2]){const x=h.x+sin(a+d)*1.75,z=h.z+cos(a+d)*1.75;if(!free(x,z)||abs(room.floorY(x,z)-h.y)>.4)continue;const l=ways(p.x,p.z,x,z);if(!l)continue;place={id:'king',x,z,ry:null,do:['clasp','lock','heart','rest'],T:[10,18]};path=l;T=rnd(10,18);return}}
  const turn=(dt,a,k)=>{const e=wr(a-ry);ry=wr(ry+e*(1-exp(-dt*k)));return abs(e)};
  // one step along the way; she waits when the king stands before her
  function along(dt,floor){const [x,z]=path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<(path.length>1?.22:.04)){path.shift();if(!path.length)path=null;return}const a=atan2(dx,dz),e=turn(dt,a,4.5),h=hero.position,kx=h.x-p.x,kz=h.z-p.z,kd=hypot(kx,kz),stop=S.room===(mode!=='wall')&&kd<1.15&&(kx*sin(a)+kz*cos(a))/max(.01,kd)>.45;
    want=stop||e>1.1?0:GO*(path.length<2?cl(d/.7,.35,1):1);if(stop&&(bore-=dt*4)<0){/* he does not move: another way */bore=8;path=null;T=rnd(4,9);place={id:'stop',x:p.x,z:p.z,ry:null,do:['clasp','lock'],T:[4,9]};return}const s=min(d,sp*dt);p.x+=dx/max(d,.001)*s;p.z+=dz/max(d,.001)*s;p.y+=(floor(p.x,p.z)-p.y)*min(1,dt*9)}
  function hold(k,T_){if(M.name!==k)M.do(k,T_||9)}
  // ---- the living face: a slight smile that grows when the king is near, the brows and the lips when she speaks
  const face=[.2,0,0];let ft_=0;
  function mimic(dt){ft_+=dt;const n=M.name,talk=mouth.on&&!(o.sleep>.3),d=nearKing(),war=!!foe||mode==='wall'&&S.active,s=o.sleep>.3?.06:n==='aim'?-.05:war?.10:.24+(d<5?.22:0)+(n==='heart'||n==='kiss'||n==='curtsey'||n==='give'||n==='lock'?.30:0)+.08*sin(ft_*.31),b=n==='aim'?-.45:.10*sin(ft_*.43)+(talk?.30+.35*sin(ft_*2.1):0)+(n==='read'||n==='readsit'?-.12:0),t=talk?max(0,.42+.50*sin(ft_*13.1+2.2*sin(ft_*4.3))+.18*sin(ft_*21)):0;face[0]+=(s-face[0])*(1-exp(-dt*2.4));face[1]+=(b-face[1])*(1-exp(-dt*5));face[2]+=(t-face[2])*(1-exp(-dt*22));PU.uF.value.set(...face)}
  // ---- the body: the gait, the eyes, the skirt
  function body(dt,floor){sp+=(want-sp)*(1-exp(-dt*4));if(sp<.01)sp=0;const k=cl(sp/.45);o.walk+=(k-o.walk)*(1-exp(-dt*7));if(o.walk<.004)o.walk=0;ph=(ph+sp*dt/SC/STEP)%1;
    for(let i=0;i<2;i++){const u=(ph+i*.5)%1,A=.29*STEP*cl(sp/GO,.35,1),q=gait[i];if(u<.6){const s=u/.6;q[0]=.026;q[1]=A*(1-2*s);q[2]=0;q[3]=.55*sm((s-.72)/.28)}else{const s=(u-.6)/.4;q[0]=.026+.020*sin(PI*s);q[1]=A*(2*sm(s)-1);q[2]=sin(PI*s);q[3]=.55*(1-sm(s*1.6))}}
    // the weight goes over to the foot that stands; the arms answer the legs
    swirl.step(dt);
    o.sway=.74*sin(2*PI*(ph-.05));o.tw=.105*cos(2*PI*ph);o.swing[0]=-.088*cos(2*PI*ph)-.018;o.swing[1]=.080*cos(2*PI*ph)-.018;mimic(dt);const sit=place&&place.seat&&!path&&mode==='home',st=sit&&(T>1.4||lay>.01)?1:0;seat+=cl(st-seat,-dt*.85,dt*.85);const down=sit&&place.lie&&T>3.4&&(seat>.98||lay>0)?1:0;lay+=cl(down-lay,-dt*.55,dt*.5);const la=sm(lay),se=sm(seat)*(1-la),hi=place&&place.hi||0,cu=M.name==='curtsey'?1:0;back+=(cu-back)*(1-exp(-dt*3.2));o.dy=(-.355+hi)*se-.012*back-.008*o.walk*(1-cos(4*PI*ph));o.dz=-.40*se;rock.step(dt,o);
    g.position.copy(p);g.rotation.set(0,ry,0);room.blanket(max(0,la*2.5-1.5));if(la>0){g.quaternion.slerp(qB,la);g.position.set(mix(p.x,-24.98,la),mix(p.y,REST.y+.115,la)+.10*sin(PI*la),mix(p.z,REST.lie[1],la))}const h=hero.position;doze+=((lay>=1&&nearKing()>4.5?1:0)-doze)*(1-exp(-dt*(doze>.5?2.5:.6)));o.sleep=doze>.02?doze:0;o.look=null;if(foe){w.copy(X.chest(foe));}else if(S.room===(mode!=='wall')){w.set(h.x,h.y+(S.sit?1.35:1.75)*1.05,h.z)}else w.set(0,-99,0);
    const dx=w.x-p.x,dz=w.z-p.z,l=hypot(dx,dz);if(w.y>-50&&(foe||l<9)&&l>.3&&la<.2&&!(M.name==='read'||M.name==='readsit'&&l>3)){const a=wr(atan2(dx,dz)-ry);if(abs(a)<1.7){lk[0]=cl(a,-1.25,1.25);lk[1]=cl(atan2(p.y+1.62*SC-w.y,l),-.4,.6);o.look=lk}}o.far=99;
    O.lod();M.mind(dt,o);const arm=POSE.aim[1];{const a=pit-rock.arm,c=cos(a),s=sin(a);arm[1]=.185-.455*s;arm[2]=.455*c;arm[4]=c;arm[5]=s;arm[7]=-s;arm[8]=c}
    let b=0;for(let r=min(dt,.1);r>1e-5;r-=1/60)b=M.pose(min(r,1/60),o);const G=gun.g.visible;const rd=(M.name==='read'||M.name==='readsit')&&la<.01;O.fin[0]+=((rd?.45:.68)-O.fin[0])*min(1,dt*9);O.fin[1]+=((G?0:rd?.45:M.name==='warm'||M.name==='give'||M.name==='point'||M.name==='take'?1:.68)-O.fin[1])*min(1,dt*9);O.write(b);readT+=((rd&&!path?1:0)-readT)*min(1,dt*3);bk.visible=readT>.5;if(bk.visible){bk.position.copy(O.P[B.haL]).add(O.P[B.haR]).multiplyScalar(.5);bk.position.add(v.set(0,.045,.085));bk.rotation.set(.62,0,0)}const c=cos(ry),s=sin(ry),fy=floor;O.gown.step(dt,se,abs(fy(p.x+.7,p.z)-p.y)+abs(fy(p.x-.7,p.z)-p.y)+abs(fy(p.x,p.z+.7)-p.y)+abs(fy(p.x,p.z-.7)-p.y)<99?null:(x,z)=>(fy(p.x+(x*c+z*s)*SC,p.z+(z*c-x*s)*SC)-p.y)/SC)}
  let stayT=0;
  // ---- in the castle
  const nearKing=()=>{const h=hero.position;return S.room&&abs(h.y-p.y)<1.4?hypot(h.x-p.x,h.z-p.z):99};
  // the words of a meeting are those of the hall they meet in; between the waves she thinks of the next one
  const where=()=>{const z=room.zone(p.x,p.z);return z==='bed'?'bed':S.wave>0&&!S.active&&random()<.3?'lull':z==='hall'&&random()<.55?'hall':'meet'};
  const speak=(k,gap)=>mouth.say(S.she===1?'her':k,S.she===1?90:gap);
  function home(dt){want=0;const d=nearKing();if(!path&&seat<.01)p.y+=(room.floorY(p.x,p.z)-p.y)*min(1,dt*9);if(fit){T=max(T,5);met=max(met,20);if(!path&&place===FIT)ry+=wr(spin-ry)*(1-exp(-dt*6))}
    // she goes to bed in what is meant for it, and gets up as a queen
    if(!fit){const n=place&&place.id==='bed'&&!path&&seat>.3?'night':seat<.3||place&&place.id!=='bed'?'day':worn;if(n!==worn)dress(n)}

    if(stayT>0){/* he is calling her: she stops and turns to him */stayT-=dt;if(seat<.02)turn(dt,atan2(hero.position.x-p.x,hero.position.z-p.z),5)}else if(path)along(dt,room.floorY);else{T-=dt;const q=place;const a=q&&q.ry!==null?q.ry:d<9?atan2(hero.position.x-p.x,hero.position.z-p.z):ry;if(lay<=0&&!fit)turn(dt,seat>.02||d>3||q&&q.seat?a:a+cl(wr(atan2(hero.position.x-p.x,hero.position.z-p.z)-a),-.9,.9),2.6);if(T<=0&&seat<=.01&&lay<=0)choose()}
    if(path){if(M.name!=='walk'&&M.name!=='curtsey')hold('walk',99)}else if(gave>0){const g0=gave;gave-=dt;if(g0>1.1&&gave<=1.1)hold('give',1.3)}else if(M.name==='walk')hold(pick(place?place.do:['clasp']),rnd(7,12));else if(place&&place.seat){if(lay>0||place.lie&&seat>.98)hold('lie',99);else if(!place.do.includes(M.name)||M.name==='lie')hold(place.lie?'seat':pick(place.do),rnd(9,16));else if((act-=dt)<0){act=rnd(9,16);const n=pick(place.do);if(n!=='lie')hold(n,99)}}else if(place&&(act-=dt)<0){act=rnd(6,11);hold(pick(place.do),act+1)}
    if(!seen){met=max(0,met-dt);return}
    // ---- the king is here
    if(d<6.5&&met<=0){met=75;if(!path&&seat<.02)M.do('greet');if(lay>.9){speak('wake',20);T=min(T,14)}else speak(where(),20);chat=rnd(9,14)}
    else if(d<6.5)met=max(met,28);else met=max(0,met-dt);
    if(S.sit&&!bySit){bySit=true;if(d<9)speak('throne',60);if(!path&&place&&place.id!=='throne'&&random()<.7)T=min(T,2)}else if(!S.sit)bySit=false;
    if(X.low()&&d<8)speak('hurt',60);
    if(wonT>0&&d<8){wonT=0;speak('won',30)}
    if(d<3.4&&!S.tableV){left=2;if((chat-=dt)<=0&&!mouth.on){chat=rnd(13,22);const r=random();if(!S.she&&!path&&seat<.02&&r<.3){gave=2;hold('kiss',.95);speak('kiss',20)}else{if(!path&&seat<.02&&random()<.4)hold(pick(['lock','heart']),6);const k=place&&place.say&&!path&&(r<.55||lay>.5)?place.say:random()<.4?where():'near';speak(k==='meet'?'near':k,12)}}}
    else if(left>0&&d>4.5&&d<12){left=0;if(random()<.6)speak('bye',45)}}
  // ---- on the wall
  const floorOut=()=>CASTLE.Y,far=z=>hypot(z.g.position.x-p.x,z.g.position.z-p.z);
  const post=()=>[side*POSTX,8.2],wayOut=()=>[[side*.6,7.5],[side*(POSTX-.6),7.9],post()],wayIn=()=>[[side*(POSTX-.6),7.9],[side*.6,7.5],[...DOOR]];
  // walk: she only comes out to the king who stands on the roof
  function toWall(walk=false){room.blanket(0);mode='wall';stroll=walk;hidden=0;foe=null;seat=lay=doze=0;shots=6;load=0;cd=1.6;idle=0;downT=0;words=rnd(14,24);side=walk?hero.position.x<0?-1:1:random()<.5?-1:1;p.set(DOOR[0],CASTLE.Y,DOOR[1]);ry=0;path=wayOut();M.do('walk',99);O.gown&&O.gown.reset();if(!walk)speak('out',20)}
  function toHome(){room.blanket(0);mode='home';stroll=false;foe=null;gun.g.visible=false;hidden=0;pit=0;seat=lay=0;const q=PLACES.find(q=>q.id==='balcony');p.set(q.x,4.8,q.z);ry=-PI/2;place=q;path=null;T=1.2;met=0;upT=-20;M.do('clasp',4);O.gown&&O.gown.reset()}
  function wall(dt){want=0;let near=99,b=null,bd=SEE;for(const z of zombies){if(z.dead||z.hide||z.born<1||!z.g.visible)continue;const d=far(z);if(z.g.position.y+(z.alt||0)>CASTLE.Y-2.5||d<SHY)near=min(near,hypot(d,max(0,CASTLE.Y-z.g.position.y-(z.alt||0)-1)));if(d<bd+(z===foe?3:0)&&X.clear(p,z)){bd=d;b=z}}
    const war=S.active||zombies.length>0,h=hero.position,kd=X.up()?hypot(h.x-p.x,h.z-p.z):99;if(war)stroll=false;else if(stroll){downT=X.up()?0:downT+dt;if(downT>7)stroll=false}const run=!war&&!stroll;
    if(hidden){hidden-=dt;if(near<SHY+1.5)hidden=max(hidden,2);if(run){toHome();return}if(hidden<=0){hidden=0;g.visible=true;path=wayOut();p.set(DOOR[0],CASTLE.Y,DOOR[1]);O.gown.reset()}else return}
    // whoever comes near is left to the others
    if((near<SHY||run)&&!(path&&path.gone)){if(near<SHY&&!run&&!S.room)speak('hide',30);path=wayIn();if(hypot(p.x-DOOR[0],p.z-DOOR[1])<2)path.splice(0,2);path.gone=true;foe=null}
    if(path){const gone=path.gone;along(dt,floorOut);if(path&&gone)path.gone=true;if(!path&&gone){if(run){toHome();return}hidden=6;g.visible=false;return}if(M.name!=='walk')hold('walk',99);gun.g.visible=false;return}
    if(war&&!S.room&&X.low()&&kd<99)speak('hurt',45);
    // words of the siege, and of a quiet hour on the roof
    if(!S.room&&(words-=dt)<=0){words=rnd(20,36);if(war)speak(kd<8&&random()<.6?'roofwar':'siege',14);else if(kd<9){const r=random();if(!S.she&&r<.2){gave=2;hold('kiss',.95);speak('kiss',20)}else speak(S.wave>0&&r<.5?'lull':'roof',12)}}
    if(load>0&&(load-=dt)<=0)shots=6;foe=b;gun.g.visible=!!b||load>0;cd-=dt;
    if(!b){if(gave>0){const g0=gave;gave-=dt;if(g0>1.1&&gave<=1.1)hold('give',1.3)}else if(M.name==='aim'||M.name==='low'||M.name==='walk')hold(pick(['clasp','rest']),8);turn(dt,stroll&&kd<6?atan2(h.x-p.x,h.z-p.z):.25*side,2);
      // nobody on this side for a while: she looks from the other corner
      if(war&&(idle+=dt)>14){idle=0;const a=side;side=-side;path=[[a*(POSTX-.6),7.9],[0,7.7],[side*(POSTX-.6),7.9],post()]}return}
    idle=0;gave=0;X.chest(b).sub(v.set(p.x,p.y+1.40*SC,p.z));const c=X.chest(b),dx=c.x-p.x,dz=c.z-p.z,e=turn(dt,atan2(dx,dz)-.02,6);pit+=(cl(atan2(p.y+1.40*SC-c.y,hypot(dx,dz)),-.6,1.1)-pit)*min(1,dt*9);
    if(load>0){hold('low',99);return}hold('aim',99);
    if(cd<=0&&e<.12){cd=rnd(1.0,1.45);rock.hit();gun.dr.rotation.y+=PI/3;const n=X.power()*(random()<.18?2:1);if(!S.room){g.updateWorldMatrix(true,true);const m=gun.g.localToWorld(gun.tip.clone()),t=c.clone();X.shot(m,t)}X.hit(b,n);if(b.dead&&!S.room&&++kills%4===1)speak('kill',26);if(--shots<=0){load=2.6;if(!S.room&&random()<.5)speak('load',50)}}}
  let live=false,gone=null;
  // she has left with the king: here she is nobody until she comes back
  function leave(at){gone=at||(()=>null);room.blanket(0);if(fit)fitting(false);foe=null;path=null;seat=lay=doze=0;gun.g.visible=false;O.off=true;seen=false;room.stay=null;mode='home'}
  function back_(q){if(!gone)return;gone=null;met=40;if(q){p.set(q.x,q.y,q.z);ry=q.ry;mode='home';place={id:'stop',x:p.x,z:p.z,ry:null,do:['clasp','lock','rest'],T:[5,9]};T=rnd(5,9);path=null;M.do('clasp',5);if(O.gown)O.gown.reset()}else toHome()}
  return{leave,stay(){stayT=.3},back:back_,get gone(){return!!gone},get ry(){return ry},get seen(){return seen&&!O.off},g,O,M,places:PLACES,get mode(){return mode},get place(){return place&&place.id},get path(){return path},get foe(){return foe},get seat(){return seat},get lay(){return lay},get at(){return p},mouth,say:speak,ways,
    get ready(){return O.ready},goto:id=>{const q=PLACES.find(q=>q.id===id);if(q){goto(q)}},put(x,z,a=0,y){p.set(x,y??room.floorY(x,z),z);ry=a;path=null;O.gown.reset()},come,
    get fit(){return fit},fitting,canFit,swirl,panel,LOOK,dress,
    // where the eye of the camera is while the king chooses
    eye(at,look,wide){const u=near_?1:0,s=wide?0:.55;at.set(STAGE[0]+.15,4.8+(near_?1.65:1.45),STAGE[1]+(near_?1.75:wide?4.0:3.9));look.set(STAGE[0]+(wide?0:near_?.32:.72),4.8+(near_?1.58:wide?.55:1.02),STAGE[1])},
    reset(){gone=null;room.blanket(0);if(fit)fitting(false);mode='home';foe=null;path=null;live=false;hidden=seat=sp=pit=lay=doze=0;stroll=false;upT=0;gun.g.visible=false;place=PLACES[0];p.set(place.x,1.3,place.z);ry=place.ry;T=rnd(14,24);met=0;wonT=0;room.stay=null;if(g.parent!==room.g)room.g.add(g);O.off=true;mouth.off()},
    // every frame, in the castle and outside
    step(dt){if(gone){O.off=true;seen=false;room.stay=null;return}const on=X.on();if(!on||!O.meshes.length){if(live){this.reset()}O.off=true;room.stay=null;return}live=true;dt=min(dt,.1);
      if(mode==='home'&&X.war()&&(!seen||!S.room)&&zombies.length){toWall()}
      // the king has gone up on the roof in a quiet hour: a little later she comes to him
      if(mode==='home'&&!S.active&&!zombies.length&&!S.room&&!X.net()){upT=X.up()?upT+dt:min(upT,0);if(upT>6){upT=0;toWall(true)}}const out=mode==='wall',par=out?scene:room.g;if(g.parent!==par)par.add(g);const act=S.active;if(was&&!act)wonT=60;was=act;wonT=max(0,wonT-dt);
      // the war begins while they are together: she goes at once, by the door of the balcony
      if(mode==='home'&&seen&&X.war()&&zombies.length&&place&&place.id!=='go'){const l=seat<.02&&lay<=0?ways(p.x,p.z,-1.95,-38.2):null;if(l){speak('out',20);place={...PLACES.find(q=>q.id==='balcony'),id:'go'};path=l;T=.1}else T=min(T,1)}if(mode==='home'&&place&&place.id==='go'&&!path){toWall()}
      if(mode==='wall')wall(dt);else home(dt);const wl=mode==='wall';if((g.parent===scene)!==wl){(wl?scene:room.g).add(g)}
      const vis=wl?!S.room&&!hidden:!!S.room&&room.shows(room.zone(p.x,p.z));O.off=!vis;if(vis&&!seen){sp=0;O.gown.reset()}seen=vis;if(vis)body(dt,wl?floorOut:room.floorY);else{sp=want;seat=place&&place.seat&&!path&&!wl&&T>1.4?1:0;lay=seat&&place.lie&&T>3.4?1:0}
      // the king does not walk through her; one who already stands too close may step away
      const h=hero.position;room.stay=vis&&!wl&&lay<=0&&hypot(h.x-p.x,h.z-p.z)>.62?[p.x,p.z]:null},
    // the words over her head, after the camera has moved
    draw(){if(gone){const q=gone();mouth.put(q?v.set(q.x,q.y+2.12*SC,q.z):v.set(0,-99,0),cam,!!q);return}mouth.put(v.set(p.x,p.y+2.12*SC-.42*sm(seat),p.z),cam,seen&&!O.off)}}}
