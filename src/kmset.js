// What stands in the pause menu and in the settings. Pages are lists of rows; a new graphics level appears here by itself once it is in GFX.
export const DEF={sens:1,sensAim:1,invY:false,music:true,voice:true,mute:false,vol:1,vMus:1,vVoc:1,vFx:1,gunV:.55,subs:true,bright:1,fps:false,cine:0,shake:1,tips:true,nohelp:false};
// settings of older versions: the guns had four steps
export function upgradeSettings(s){if(s.gunV===undefined&&s.guns!==undefined)s.gunV=[0,.28,.55,1][s.guns]??.55;for(const k in DEF)if(s[k]===undefined)s[k]=DEF[k];return s}
export function makePages(X){
  const {S,set:s,touch,HOST}=X,put=(k,f)=>v=>{s[k]=v;(f||X.soft)()},get=k=>()=>s[k],
    sw=(t,k,note)=>({t,note,sw:1,get:get(k),set:put(k)}),
    vol=(t,k,o={})=>({t,note:o.note,min:0,max:1,step:.05,try:o.try,get:()=>s[k],set:v=>{s[k]=v;if(o.on){if(v>0&&o.off())o.on(true);else if(v===0&&!o.off())o.on(false)}X.soft()},mute:{get:()=>o.off?o.off():s[k]===0,set:m=>{if(o.on){o.on(!m);if(!m&&!s[k])s[k]=DEF[k]}else{if(m){s['_'+k]=s[k];s[k]=0}else s[k]=s['_'+k]||DEF[k]}X.soft()}}}),
    back=(...K)=>()=>{for(const k of K)s[k]=DEF[k];X.soft()};
  let fresh='';
  const saves=()=>{const L=X.campSaves(),R=[{acts:[{t:'Сохранить сейчас',main:1,go:()=>{fresh=X.saveNow();X.KM().redraw()}}]}];
    R.push({head:L.length?`Сохранённые игры: ${L.length} из 8`:'Сохранённых игр пока нет'});
    for(const q of L)R.push({save:q.name,note:X.when(q.t)+(q.id===fresh?', только что':''),fresh:q.id===fresh,btns:[{t:'Загрузить',go:{t:'Загрузить эту игру?',sub:`${X.safe(q.name)}, ${X.when(q.t)}. Нынешняя игра останется в списке сохранений.`,rows:[{acts:[{t:'Загрузить',main:1,go:()=>X.loadSave(q.id)},{t:'Отмена',go:()=>X.KM().up()}]}],noback:1}},{t:'✕',label:'Удалить сохранение',go:{t:'Удалить сохранение?',sub:`${X.safe(q.name)}, ${X.when(q.t)}. Вернуть его будет нельзя.`,rows:[{acts:[{t:'Удалить',main:1,go:()=>{X.delSave(q.id);X.KM().up()}},{t:'Оставить',go:()=>X.KM().up()}]}],noback:1}}]});
    R.push({head:'Новая кампания'},{t:'Начать кампанию заново',note:'Нынешняя игра останется в списке сохранений.',label:'Начать заново',go:{t:'Начать кампанию заново?',sub:'Ты вернёшься к самому началу. Нынешняя игра останется в списке сохранений.',rows:[{acts:[{t:'Начать заново',main:1,go:X.restart},{t:'Отмена',go:()=>X.KM().up()}]}],noback:1}});return R};
  const leave=()=>{const t=X.NET.on?(HOST()?'Знамя рода перейдёт к другому игроку.':'Род продолжит бой без тебя.'):S.tut?'Обучение начнётся сначала.':!S.isle&&(S.active||S.queue.length)?`Волна ${S.wave} ещё идёт. Вернёшься к её началу.`:'';
    t?X.KM().push({t:'Выйти в меню?',sub:t,rows:[{acts:[{t:'Выйти в меню',main:1,go:X.menu},{t:'Остаться',go:()=>X.KM().up()}]}],noback:1}):X.menu()};
  return{
    root:{t:()=>X.NET.on?'Меню рода':'Пауза',sub:()=>X.NET.on?'Бой идёт дальше, но враги тебя не трогают.':X.where(),list:()=>[
      {t:'Продолжить',go:X.resume},{t:'Сохранить игру',go:'saves',when:()=>S.isle},{t:'Позвать друга',go:X.invite,when:HOST},{t:'Мой род',go:'clan',when:()=>X.NET.on},
      {t:'Настройки',go:'settings'},{t:'Закончить обучение',go:X.tutQuit,when:()=>S.tut&&S.tut<99},{t:'В меню',go:leave}]},
    saves:{t:'Сохранения',sub:'Кампания и сама запоминает, где ты остановился. Здесь хранятся копии, к которым можно вернуться.',rows:saves},
    clan:{t:'Мой род',rows:()=>[{node:X.clan}]},
    settings:{t:'Настройки',first:'gfx',list:()=>[{t:'Графика',go:'gfx'},{t:'Звук',go:'sound'},{t:'Управление',go:'control'},{t:'Игра',go:'play'},{t:'Назад',back:1}]},
    gfx:{t:'Графика',rows:()=>[
      {t:'Качество',one:X.GFX.length>3,note:()=>s.gfxPick?'':`Игра сама подбирает под твоё устройство. Сейчас: ${X.GFX[s.gfx].toLowerCase()}.`,opts:[['auto','Авто'],...X.GFX.map((n,i)=>[i,n])],get:()=>s.gfxPick?s.gfx:'auto',set:v=>{if(v==='auto'){s.gfxPick=0;s.gfx=touch?1:2}else{s.gfxPick=1;s.gfx=v}X.hard()}},
      {t:'Яркость',min:.6,max:1.6,step:.05,get:get('bright'),set:put('bright')},
      sw('Счётчик кадров','fps','Показывает внизу, насколько плавно идёт игра.')],reset:()=>{s.gfxPick=0;s.gfx=touch?1:2;s.bright=1;s.fps=false;X.hard()}},
    sound:{t:'Звук',rows:()=>[
      vol('Общая громкость','vol',{off:()=>s.mute,on:v=>s.mute=!v,try:'ding'}),
      vol('Музыка','vMus',{off:()=>!s.music,on:v=>s.music=v}),vol('Голоса','vVoc',{off:()=>!s.voice,on:v=>s.voice=v}),
      vol('Эффекты','vFx',{note:'Удары, шаги, ветер и море.',try:'ding'}),vol('Орудия','gunV',{note:'Пушки и лучники замка.',try:'gun'}),
      sw('Субтитры','subs','Слова короля и воинов внизу экрана.')],reset:back('mute','music','voice','vol','vMus','vVoc','vFx','gunV','subs')},
    control:{t:'Управление',rows:()=>[
      {t:'Скорость камеры',min:.3,max:2.5,step:.1,get:get('sens'),set:put('sens'),fmt:v=>v.toFixed(1)},
      {t:'Скорость прицела',note:'Относительно скорости камеры.',min:.3,max:2,step:.1,get:get('sensAim'),set:put('sensAim'),fmt:v=>v.toFixed(1)},
      {t:'Вверх и вниз наоборот',sw:1,get:get('invY'),set:put('invY')},
      {t:touch?'Кнопки и жесты':'Все клавиши',label:'Показать',tight:1,go:'keys'}],reset:back('sens','sensAim','invY')},
    keys:{t:()=>touch?'Кнопки и жесты':'Все клавиши',rows:()=>[{node:()=>X.keys(touch?'tel':'pc')},{head:'Другое устройство'},{t:touch?'Клавиши компьютера':'Кнопки телефона',label:'Показать',tight:1,go:'keys2'}]},
    keys2:{t:()=>touch?'Клавиши компьютера':'Кнопки телефона',rows:()=>[{node:()=>X.keys(touch?'pc':'tel')}]},
    play:{t:'Игра',rows:()=>[
      {t:'Сцены добивания',opts:[[0,'Часто'],[1,'Редко'],[2,'Выкл']],get:()=>s.cine||0,set:put('cine')},
      {t:'Тряска камеры',min:0,max:1,step:.1,get:get('shake'),set:put('shake')},
      sw('Советы по ходу игры','tips','Короткие подсказки, что можно сделать.'),
      {t:'Памятка перед боем',note:'Управление и план боя перед одиночной битвой.',sw:1,get:()=>!s.nohelp,set:v=>{s.nohelp=!v;X.soft()}}],reset:back('cine','shake','tips','nohelp')}}}
