// What stands in the pause menu and in the settings. Pages are lists of rows; a new graphics level appears here by itself once it is in GFX.
import {ACTS,HIDES,keyName} from './kmui.js';
export const DEF={sens:1,sensAim:1,invY:false,music:true,voice:true,mute:false,vol:1,vMus:1,vVoc:1,vFx:1,gunV:.55,subs:true,bright:1,fps:false,cine:0,shake:1,tips:true,nohelp:false,nums:true};
// settings of older versions: the guns had four steps
export function upgradeSettings(s){if(s.gunV===undefined&&s.guns!==undefined)s.gunV=[0,.28,.55,1][s.guns]??.55;for(const k in DEF)if(s[k]===undefined)s[k]=DEF[k];
  // the numbers of the blows used to go together with the coins
  if(s.ui&&s.ui.hide&&s.ui.hide.nums&&!s.numsOld){s.nums=false}s.numsOld=1;return s}
// what each level gives, in the words of the player
export const LEVELS={min:'Самая лёгкая картина, для слабого компьютера и телефона: рядом только деревья и камни, без травы, теней и сияния, почти без дыма и осколков. Враги, цели и подсказки видны все.',0:'Весь лес и трава рядом, но без теней и сияния. Дыма, искр, осколков и следов вдвое меньше.',1:'Тени, сглаживание, трава и деревья дальше. Для обычного ноутбука.',2:'Сияние огня и металла, мягкие тени в углах, глубина между камнями, густой лес, осколки и следы остаются дольше.',3:'Всё, что умеет игра: свет, отражённый от стен и земли, светящийся воздух у огня, отражения в воде, лучи солнца, самые чёткие тени, больше светильников, дыма, осколков и следов. Нужна мощная видеокарта.',own:'Каждая часть картины на своей ступени.'};
export function makePages(X){
  const {S,set:s,touch,HOST}=X,put=(k,f)=>v=>{s[k]=v;(f||X.soft)()},get=k=>()=>s[k],
    sw=(t,k,note)=>({t,note,sw:1,get:get(k),set:put(k)}),
    vol=(t,k,o={})=>({t,note:o.note,min:0,max:1,step:.05,try:o.try,get:()=>s[k],set:v=>{s[k]=v;if(o.on){if(v>0&&o.off())o.on(true);else if(v===0&&!o.off())o.on(false)}X.soft()},mute:{get:()=>o.off?o.off():s[k]===0,set:m=>{if(o.on){o.on(!m);if(!m&&!s[k])s[k]=DEF[k]}else{if(m){s['_'+k]=s[k];s[k]=0}else s[k]=s['_'+k]||DEF[k]}X.soft()}}}),
    back=(...K)=>()=>{for(const k of K)s[k]=DEF[k];X.soft()};
  // «Своя»: each part of the picture on its own step. The hero and the foes take their clothes at the start, so the size of those comes after a restart
  const own=()=>{if(!s.own||!s.own.on)return[];const top=X.GFX.length-1,L=l=>l.filter(q=>q[0]<=top),R=(k,t,note,l)=>({t,note,opts:L(l),get:()=>s.own[k],set:v=>{s.own[k]=v;if(k==='light')s.gfx=Math.max(0,v);X.hard()}});
    return[R('nature','Природа','Листва, трава и деревья вдали. Больше всего нагружает видеокарту.',[[-1,'Выкл'],[0,'Низко'],[1,'Средне'],[2,'Высоко'],[3,'Ультра']]),
      R('light','Свет','Сияние огня и металла, сглаживание, зерно камня.'+(top>2?' «Кино» добавляет лучи солнца и отражённый свет.':''),[[0,'Простой'],[1,'Обычный'],[2,'Сияние'],[3,'Кино']]),
      R('shadow','Тени','Тени от солнца и их чёткость.',[[0,'Выкл'],[1,'Низкие'],[2,'Средние'],[3,'Высокие']]),
      R('hero','Герой','Чёткость того, кем ты играешь: король, Лив, Ольга. Ткани лица и брони станут чётче после перезапуска.',[[0,'Низко'],[1,'Средне'],[2,'Высоко'],[3,'Ультра']]),
      R('foes','Враги','Как далеко видны враги и воины и как подробно они нарисованы.',[[0,'Близко'],[1,'Средне'],[2,'Далеко'],[3,'Очень далеко']]),
      R('fin','Бой и добивания','Дым, искры, осколки, кровь и следы на земле, подробность добиваний.',[[0,'Мало'],[1,'Средне'],[2,'Много'],[3,'Всё']])]};
  const FULL=()=>({t:'На весь экран',note:'Так Ctrl и W вместе не закроют игру.',sw:1,get:()=>!!document.fullscreenElement,set:v=>{const K=navigator.keyboard;if(v)document.documentElement.requestFullscreen().then(()=>K&&K.lock&&K.lock(['KeyW','KeyT','KeyN','AltLeft','Tab'])).catch(()=>{}).then(()=>X.KM().redraw());else document.exitFullscreen().catch(()=>{}).then(()=>X.KM().redraw())}});
  let fresh='';
  const saves=()=>{const L=X.campSaves(),R=!S.started?[]:[{acts:[{t:'Сохранить сейчас',main:1,go:()=>{fresh=X.saveNow();X.KM().redraw()}}]}];
    R.push({head:L.length?`Сохранённые игры: ${L.length} из 8`:'Сохранённых игр пока нет'});
    for(const q of L)R.push({save:q.name,note:X.when(q.t)+(q.id===fresh?', только что':''),fresh:q.id===fresh,btns:[{t:'Загрузить',go:{t:'Загрузить эту игру?',sub:`${X.safe(q.name)}, ${X.when(q.t)}. Нынешняя игра останется в списке сохранений.`,rows:[{acts:[{t:'Загрузить',main:1,go:()=>X.loadSave(q.id)},{t:'Отмена',go:()=>X.KM().up()}]}],noback:1}},{t:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M9.500 7V4h5v3M6.500 7l1 13h9l1-13M10.300 10.500v6M13.700 10.500v6" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="square"/></svg>',label:'Удалить сохранение',go:{t:'Удалить сохранение?',sub:`${X.safe(q.name)}, ${X.when(q.t)}. Вернуть его будет нельзя.`,rows:[{acts:[{t:'Удалить',main:1,go:()=>{X.delSave(q.id);X.KM().up()}},{t:'Оставить',go:()=>X.KM().up()}]}],noback:1}}]});
    if(S.started)R.push({head:'Новая кампания'},{t:'Начать кампанию заново',note:'Нынешняя игра останется в списке сохранений.',label:'Начать заново',go:{t:'Начать кампанию заново?',sub:'Ты вернёшься к самому началу. Нынешняя игра останется в списке сохранений.',rows:[{acts:[{t:'Начать заново',main:1,go:X.restart},{t:'Отмена',go:()=>X.KM().up()}]}],noback:1}});return R};
  const leave=()=>{const t=X.NET.on?(HOST()?'Знамя рода перейдёт к другому игроку.':'Род продолжит бой без тебя.'):S.tut?'Обучение начнётся сначала.':!S.isle&&(S.active||S.queue.length)?`Волна ${S.wave} ещё идёт. Вернёшься к её началу.`:'';
    t?X.KM().push({t:'Выйти в меню?',sub:t,rows:[{acts:[{t:'Выйти в меню',main:1,go:X.menu},{t:'Остаться',go:()=>X.KM().up()}]}],noback:1}):X.menu()};
  let said='';X.say=t=>said=t;
  const binds=()=>{const K=X.keyset(),d=document.createElement('div');d.className='km-two';for(const [t,l] of ACTS){const g=document.createElement('div');g.innerHTML=`<h3 class="km-h">${t}</h3>`;for(const [c,n,tell] of l){const r=document.createElement('div');r.className='km-keyr';r.innerHTML='<span></span><button class="km-b"></button>';r.firstChild.textContent=n;const b=r.lastChild,w=K.waiting()===c;b.textContent=w?'Жми…':K.name(c);b.classList.toggle('ask',w);b.setAttribute('aria-label',`${n}: ${K.name(c)}`);b.dataset.key=c;b.onclick=e=>{e.stopPropagation();K.ask(c);said='Нажми новую клавишу. Esc отменяет.';X.KM().redraw(b.dataset.key)};r.style.breakInside='avoid';if(tell){/* the same key held, not one of its own */b.disabled=true;b.classList.remove('ask');b.textContent=K.name(c);b.style.opacity=.6}g.appendChild(r)}d.appendChild(g)}return[{node:d}]};
  const plan='<p class="km-plan"><b>План боя.</b> Пять минут строй базу: ворота, стены, пушки на стенах. Враги идут сначала с севера, с 10-й волны ещё с юга, с 15-й с востока, с 20-й со всех четырёх сторон. Всего 30 волн, игра сохраняется после каждой. За стеной герой сам встаёт на мостки и стреляет поверх. Разные пушки рядом усиливают друг друга, у кристаллов бьют дальше.</p>';
  // who the king can go into, and how each one fights: for the computer and for the phone
  const heroes=k=>k==='tel'?'<p class="km-plan"><b>Герои.</b> Король может вселиться в других и вернуться в доспехи кнопкой ⇄. <b>Лив</b> у трона: те же удары, свои движения. <b>Ольга</b> в замке: стреляет сама в того, кто ближе, ×3 зовёт две её копии; два попадания подряд в одного дают очередь из трёх пуль. <b>Ниндзя</b> у двери казармы: удар клинками, рывок это шаг тени сквозь врагов, бросок это три звезды, ☁ дым ослепляет ближних, ⚔ танец клинков, когда полно дыхание.</p>':'<p class="km-plan"><b>Герои.</b> Король может вселиться в других: R рядом с героем, Ё или R обратно в доспехи. <b>Лив</b> у трона: те же удары, свои движения. <b>Ольга</b> в замке: ЛКМ выстрел туда, куда смотрит крест, F две копии, R перезарядка; два попадания подряд в одного врага дают очередь из трёх пуль, а выстрел в голову может показать добивание. <b>Ниндзя</b> у двери казармы: ЛКМ клинки, четвёртый удар по кругу, Shift шаг тени сквозь врагов, 1–3 три звезды веером, F дым ослепляет ближних и утяжеляет следующий удар, E танец клинков, когда убийства наполнили дыхание.</p>';
  let dev='';
  const memo=()=>{const pg=X.KM().top(),go=pg&&pg.go,k=dev||(touch?'tel':'pc'),d=X.keys(k);d.insertAdjacentHTML('beforeend',X.enemies());const w=document.createElement('div');w.innerHTML=plan+heroes(k);return[...go?[{t:'Показывать перед каждым боем',sw:1,get:()=>!s.nohelp,set:v=>{s.nohelp=!v;X.soft()}}]:[],{t:'Устройство',tight:0,opts:[['pc','Компьютер'],['tel','Телефон']],get:()=>k,set:v=>{dev=v;setTimeout(()=>X.KM().redraw())}},...[...w.children].map(n=>({node:n})),{node:d}]};
  return{
    camp:{t:'Кампания',sub:()=>X.hasCamp()?X.campAt():'Путь Эйрика',list:()=>[{t:'Продолжить',go:X.campGo,when:X.hasCamp},{t:'Новая кампания',go:()=>X.hasCamp()?X.KM().push({t:'Начать новую кампанию?',sub:'Нынешняя игра останется в списке сохранений.',rows:[{acts:[{t:'Начать',main:1,go:X.restart},{t:'Отмена',go:()=>X.KM().up()}]}],noback:1}):X.campGo()},{t:'Сохранения',go:'saves',when:()=>X.campSaves().length},{t:'Назад',back:1}]},
    memo:{t:'Управление',solo:1,rows:memo,main:()=>{const p=X.KM().top();return p&&p.go?{t:'В бой',go:()=>{const f=p.go;X.KM().close();f()}}:null}},
    root:{t:()=>X.NET.on?'Меню рода':'Пауза',sub:()=>X.NET.on?'Бой идёт дальше, но враги тебя не трогают.':X.where(),list:()=>[
      {t:'Продолжить',go:X.resume},{t:'Сохранить игру',go:'saves',when:()=>S.isle},{t:'Позвать друга',go:X.invite,when:HOST},{t:'Мой род',go:'clan',when:()=>X.NET.on},
      {t:'Настройки',go:'settings'},{t:'Наследие рода',go:'legacy',when:()=>!S.isle&&!(S.tut&&S.tut<99)},{t:'Награды',go:'hall'},{t:'Закончить обучение',go:X.tutQuit,when:()=>S.tut&&S.tut<99},{t:'В меню',go:leave}]},
    saves:{t:'Сохранения',sub:'Кампания и сама запоминает, где ты остановился. Здесь хранятся копии, к которым можно вернуться.',rows:saves},
    clan:{t:'Мой род',rows:()=>[{node:X.clan}]},
    legacy:{t:'Наследие рода',noback:1,main:()=>({t:'Готово',go:()=>X.KM().up()}),rows:()=>[{node:X.legacy()}]},
    hall:{t:'Награды',sub:'Всё, что ты заслужил во всех боях. Награда даётся один раз за бой.',rows:()=>[{node:X.hall()}]},
    settings:{t:'Настройки',first:'gfx',list:()=>[{t:'Графика',go:'gfx'},{t:'Звук',go:'sound'},{t:'Управление',go:'control'},{t:'Игра',go:'play'},{t:'Интерфейс',go:'ui'},{t:'Назад',back:1}]},
    gfx:{t:'Графика',rows:()=>[
      {t:'Качество',one:X.GFX.length>3,note:()=>{const m=s.mini&&!s.gfx,o=s.own&&s.own.on;return(s.gfxPick||o?'':`Игра сама подбирает под твоё устройство. Сейчас: ${m?'минимум':X.GFX[s.gfx].toLowerCase()}. `)+LEVELS[o?'own':m?'min':s.gfx]+`<br>Точек в кадре: ${X.pix()}.`+(X.noCard?' Браузер рисует без видеокарты, поэтому игра идёт медленно. Включи в настройках браузера аппаратное ускорение и перезапусти его.':'')},opts:[['auto','Авто'],['min','Минимум'],...X.GFX.map((n,i)=>[i,n]),['own','Своя']],get:()=>s.own&&s.own.on?'own':s.gfxPick?s.mini&&!s.gfx?'min':s.gfx:'auto',set:v=>{if(v==='own'){const g=s.gfx;s.own={nature:s.mini&&!g?-1:g,light:g,shadow:g,hero:g,foes:g,fin:g,...s.own,on:true};s.gfxPick=1;s.gfx=s.own.light;s.mini=false}else{if(s.own)s.own.on=false;s.mini=v==='min';if(v==='min')v=0;if(v==='auto'){s.gfxPick=0;s.gfx=X.autoGfx}else{s.gfxPick=1;s.gfx=v}}X.hard();/* the rows of «Своя» come and go at once */X.KM().redraw()}},
      ...own(),
      {t:'Яркость',min:.6,max:1.6,step:.05,get:get('bright'),set:put('bright')},
      ...!touch&&document.fullscreenEnabled?[FULL()]:[],
      sw('Счётчик кадров','fps','Показывает внизу, насколько плавно идёт игра.')],reset:()=>{s.gfxPick=0;s.gfx=X.autoGfx;s.mini=false;if(s.own)s.own.on=false;s.bright=1;s.fps=false;X.hard()}},
    sound:{t:'Звук',rows:()=>[
      vol('Общая громкость','vol',{off:()=>s.mute,on:v=>s.mute=!v,try:'ding'}),
      vol('Музыка','vMus',{off:()=>!s.music,on:v=>s.music=v}),vol('Голоса','vVoc',{off:()=>!s.voice,on:v=>s.voice=v}),
      vol('Эффекты','vFx',{note:'Удары, шаги, ветер и море.',try:'ding'}),vol('Орудия','gunV',{note:'Пушки и лучники замка.',try:'gun'}),
      sw('Субтитры','subs','Слова короля и воинов внизу экрана.')],reset:back('mute','music','voice','vol','vMus','vVoc','vFx','gunV','subs')},
    control:{t:'Управление',rows:()=>[
      {t:'Скорость камеры',min:.3,max:2.5,step:.1,get:get('sens'),set:put('sens'),fmt:v=>v.toFixed(1)},
      {t:'Скорость прицела',note:'Относительно скорости камеры.',min:.3,max:2,step:.1,get:get('sensAim'),set:put('sensAim'),fmt:v=>v.toFixed(1)},
      {t:'Вверх и вниз наоборот',sw:1,get:get('invY'),set:put('invY')},
      ...touch?[{t:'Кнопки на экране',note:'Подвинуть и изменить размер.',label:'Расставить',tight:1,go:X.edit,when:()=>S.started}]:[{t:'Клавиши',note:'Каждому действию можно дать свою.',label:'Настроить',tight:1,go:'bind'}],
      {t:touch?'Кнопки и жесты':'Памятка по управлению',label:'Показать',tight:1,go:'keys'}],reset:back('sens','sensAim','invY')},
    bind:{t:'Клавиши',sub:()=>said||'Нажми на клавишу справа и выбери новую. Esc отменяет.',rows:binds,reset:()=>{X.keyset().reset();said='';X.soft()}},
    keys:{t:()=>touch?'Кнопки и жесты':'Все клавиши',rows:()=>[{node:()=>X.keys(touch?'tel':'pc')},{head:'Другое устройство'},{t:touch?'Клавиши компьютера':'Кнопки телефона',label:'Показать',tight:1,go:'keys2'}]},
    keys2:{t:()=>touch?'Клавиши компьютера':'Кнопки телефона',rows:()=>[{node:()=>X.keys(touch?'pc':'tel')}]},
    ui:{t:'Интерфейс',rows:()=>{const u=X.ui().ui,A=()=>{X.ui().apply();X.soft()};return[
      {t:'Размер надписей и полос',min:.7,max:1.5,step:.05,get:()=>u.size,set:v=>{u.size=v;A()}},
      ...touch?[{t:'Размер кнопок',min:.7,max:1.4,step:.05,get:()=>u.btn,set:v=>{u.btn=v;A()}}]:[],
      {t:touch?'Место кнопок и панелей':'Место панелей',note:S.started?'Перетащи их, куда удобно.':'Открой настройки из паузы, во время игры.',label:'Расставить',tight:1,go:X.edit,off:!S.started},
      {head:'Что показывать'},{t:'Цифры урона по врагам',note:'Сколько сняла каждая рана. Без них чище экран, а игре в большом бою легче.',sw:1,get:()=>s.nums!==false,set:put('nums')},...HIDES.filter(h=>(touch||!h[3].includes('t'))&&(!S.started||!/[bi]/.test(h[3])||h[3].includes(S.isle?'i':'b'))).map(h=>({t:h[1],sw:1,get:()=>!u.hide[h[0]],set:v=>{if(v)delete u.hide[h[0]];else u.hide[h[0]]=1;A()}}))]},reset:()=>{X.ui().reset();s.nums=true;X.soft()}},
    play:{t:'Игра',rows:()=>[
      {t:'Сцены добивания',note:'Камера показывает последний удар вблизи.',opts:[[0,'Часто'],[1,'Редко'],[2,'Выкл']],get:()=>s.cine||0,set:put('cine')},
      {t:'Тряска камеры',note:'От взрывов и тяжёлых ударов, на арене тоже.',min:0,max:1,step:.1,get:get('shake'),set:put('shake')},
      sw('Советы по ходу игры','tips','Короткие подсказки, что можно сделать.'),
      {t:'Памятка перед боем',note:'Управление и план боя перед «Защитой замка».',sw:1,get:()=>!s.nohelp,set:v=>{s.nohelp=!v;X.soft()}}],reset:back('cine','shake','tips','nohelp')}}}
