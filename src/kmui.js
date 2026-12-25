// The player's own screen: size of the panels and of the touch buttons, what is shown at all, where each thing stands, and which key does what.
const PARTS=[ // id, name, where: b battle, i island, t only with fingers
 ['left','Шаг','t'],['right','Прицел','t'],['dash','Рывок','t'],['jump','Прыжок','it'],['hitb','Удар','it'],['grabb','Захват','it'],['fistb','Меч и руки','it'],['gren','Бросок','bt'],['air','Стрела','bt'],['army','Отряд','bt'],['disco','Танец','bt'],['reload','Заряд','t'],['zoomb','Зум','t'],['swap','Оружие','t'],
 ['hud','Здоровье','b'],['mini','Карта','b'],['top','Верхние кнопки',''],['quest','Задание','b'],['boss','Полоса босса',''],['islecomp','Компас','i'],['isleq','Задание','i'],['islehp','Здоровье','i'],['isleres','Запасы','i']];
export const HIDES=[['quest','Задание','#quest,#isleq',''],['map','Карта и компас','#mini,#islecomp,#islemk',''],['res','Дерево, камень и души','#isleres,#islereg','i'],['next','Состав следующей волны','#next','b'],['nums','Цифры урона и монет','.pop:not(.talk)','b'],['combo','Серия ударов','#combo','b'],['disco','Кнопка танца','#disco','bt']];
const CSS=`body :is(#hud,#mini,#top,#quest,#boss,#islehud,#buffs,#next,#toast,#adv,#team,#hint,#panel){zoom:var(--ui,1)}body #islehud :is(#boss){zoom:1}
${HIDES.map(h=>`body.h-${h[0]} :is(${h[2]}){display:none!important}`).join('')}
#uied{position:fixed;inset:0;z-index:31;display:none;touch-action:none;color:#e9dfca;font:400 18px/1.3 Philosopher,Georgia,serif;user-select:none;-webkit-user-select:none;background:#06070a99}#uied.on{display:block}
#uied .h{position:absolute;display:grid;place-items:center;box-sizing:border-box;border:2px dashed #e9dfca99;background:#15171c66;cursor:grab;touch-action:none;text-align:center;font-size:13px;line-height:1.05;text-shadow:0 1px 2px #000,0 0 6px #000;overflow:visible}#uied .h.r{border-radius:50%}#uied .h.r span{font-size:12px;background:#15171cd9;padding:1px 3px}#uied .h.sel{border:3px solid #e9dfca;background:#a01a2466;z-index:2}#uied .h.sel,#uied .h:active{cursor:grabbing}
#uied .uib{position:absolute;height:auto;width:max-content;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;gap:12px;align-items:center;padding:16px 20px;background:#15171cf2;box-shadow:0 0 0 1px #565d6a,0 14px 34px #000b;text-align:center;cursor:move;max-width:min(430px,calc(100vw - 24px));box-sizing:border-box}#uied .uib p{margin:0}#uied .uib div{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
#uied button{min-height:46px;min-width:46px;padding:5px 18px;font:400 18px/1.1 Philosopher,serif;color:#e9dfca;background:#262a33;border:0;box-shadow:inset 0 0 0 1px #565d6a;cursor:pointer;touch-action:manipulation}#uied button:hover{background:#343944}#uied button.main{background:#a01a24;box-shadow:none;color:#fff6e4}#uied button:disabled{opacity:.4;cursor:default}
@media (max-height:480px){#uied .uib{padding:9px 12px;gap:7px;font-size:15px}#uied button{min-height:40px;font-size:16px;padding:3px 14px}}`;
const $=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export function makeUI(X){const s=X.set,ui=s.ui=Object.assign({size:1,btn:1,hide:{},pos:{}},s.ui);const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const way=()=>(innerWidth>innerHeight?'l':'p')+(X.isle()?'i':'b'),zoomed=id=>/^(hud|mini|top|quest|boss)$/.test(id)?ui.size:/^isle/.test(id)?ui.size:1;
  // places are kept as parts of the screen, apart for a standing and a lying phone and for the battle and the campaign
  function put(id){const e=$(id);if(!e)return;const p=(ui.pos[way()]||{})[id];if(!p){e.style.translate=e.style.scale='';return}const z=zoomed(id);e.style.translate=`${(p.x*innerWidth/z).toFixed(1)}px ${(p.y*innerHeight/z).toFixed(1)}px`;e.style.scale=p.s&&p.s!==1?p.s:''}
  function apply(){const b=document.body;b.style.setProperty('--ui',ui.size);b.style.setProperty('--ts',ui.btn);for(const h of HIDES)b.classList.toggle('h-'+h[0],!!ui.hide[h[0]]);for(const p of PARTS)put(p[0])}
  addEventListener('resize',()=>{apply();if(box.classList.contains('on'))lay()});
  let was=X.isle();new MutationObserver(()=>{if(X.isle()!==was){was=X.isle();apply()}}).observe(document.body,{attributes:true,attributeFilter:['class']});
  // ----- moving things about
  const box=document.createElement('div');box.id='uied';box.innerHTML='<div class="uib"><p></p><div><button data-a="-" aria-label="Меньше">−</button><button data-a="+" aria-label="Больше">+</button><button data-a="one">Вернуть на место</button></div><div><button data-a="all">Вернуть всё</button><button data-a="ok" class="main">Готово</button></div></div>';document.body.appendChild(box);
  const bar=box.querySelector('.uib'),say=bar.querySelector('p');let sel=null,kept=[],done=null,H={};
  const list=()=>PARTS.filter(([id,,w])=>$(id)&&(X.touch||!w.includes('t'))&&(!/[bi]/.test(w)||w.includes(X.isle()?'i':'b')));
  function lay(){for(const [id] of list()){const h=H[id];if(!h)continue;const r=$(id).getBoundingClientRect();h.style.cssText=`left:${r.left}px;top:${r.top}px;width:${Math.max(26,r.width)}px;height:${Math.max(22,r.height)}px`}}
  function pick(id){sel=id;for(const k in H)H[k].classList.toggle('sel',k===id);say.textContent=id?PARTS.find(p=>p[0]===id)[1]:'Перетащи кнопки и панели, куда удобно.';for(const a of['-','+','one'])bar.querySelector(`[data-a="${a}"]`).disabled=!id}
  const spot=id=>{const w=way(),o=ui.pos[w]=ui.pos[w]||{};return o[id]=o[id]||{x:0,y:0,s:1}};
  // nothing may leave the screen
  function inside(id){const p=spot(id),r=$(id).getBoundingClientRect();let dx=0,dy=0;if(r.left<0)dx=-r.left;else if(r.right>innerWidth)dx=Math.max(innerWidth-r.right,-r.left);if(r.top<0)dy=-r.top;else if(r.bottom>innerHeight)dy=Math.max(innerHeight-r.bottom,-r.top);if(dx||dy){p.x+=dx/innerWidth;p.y+=dy/innerHeight;put(id)}}
  function edit(end){done=end;kept=[];H={};box.querySelectorAll('.h').forEach(h=>h.remove());document.body.classList.add('uied');
    for(const [id,name] of list()){const e=$(id);kept.push([e,e.style.getPropertyValue('display'),e.style.getPropertyPriority('display'),e.style.opacity]);e.style.setProperty('display',id==='top'||id==='isleres'?'flex':'block','important');if(id==='quest'&&!e.textContent||id==='isleq'&&!e.textContent){e.dataset.fill=1;e.textContent='Здесь будет задание'}
      const h=document.createElement('div');h.className='h'+(e.classList.contains('round')||e.classList.contains('zone')?' r':'');h.innerHTML='<span></span>';h.firstChild.textContent=name;H[id]=h;box.appendChild(h);let d=null;
      h.addEventListener('pointerdown',v=>{v.preventDefault();pick(id);h.setPointerCapture(v.pointerId);const p=spot(id);d={x:v.clientX,y:v.clientY,px:p.x,py:p.y}});
      h.addEventListener('pointermove',v=>{if(!d)return;const p=spot(id);p.x=d.px+(v.clientX-d.x)/innerWidth;p.y=d.py+(v.clientY-d.y)/innerHeight;put(id);inside(id);lay()});
      for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>{if(d){d=null;X.save()}})}
    box.classList.add('on');bar.style.cssText='';pick(null);lay()}
  function shut(){box.classList.remove('on');document.body.classList.remove('uied');for(const [e,v,p,o] of kept){e.style.removeProperty('display');if(v)e.style.setProperty('display',v,p);if(e.dataset.fill){e.textContent='';delete e.dataset.fill}}kept=[];X.save();const f=done;done=null;f&&f()}
  bar.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a==='ok'){shut();return}if(a==='all'){delete ui.pos[way()];pick(null)}else if(sel){if(a==='one'){const o=ui.pos[way()];if(o)delete o[sel]}else{const p=spot(sel);p.s=+cl((p.s||1)+(a==='+'?.1:-.1),.6,1.8).toFixed(2)}}apply();if(sel&&a!=='one')inside(sel);lay();X.save()});
  {let d=null;bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=bar.getBoundingClientRect();d={x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};bar.setPointerCapture(e.pointerId)});bar.addEventListener('pointermove',e=>{if(!d)return;bar.style.left=cl(e.clientX-d.x,60,innerWidth-60)+'px';bar.style.top=cl(e.clientY-d.y,30,innerHeight-30)+'px'});for(const n of['pointerup','pointercancel'])bar.addEventListener(n,()=>d=null)}
  apply();return{ui,apply,edit,shut,editing:()=>box.classList.contains('on'),reset(){ui.size=ui.btn=1;ui.hide={};ui.pos={};apply()}}}

// ===== keys. The game knows each action by its first key; a changed key is translated before anyone hears it
export const ACTS=[['Герой',[['KeyW','Вперёд'],['KeyS','Назад'],['KeyA','Влево'],['KeyD','Вправо'],['ShiftLeft','Рывки, пока держишь'],['KeyC','Один рывок'],['Space','Прыжок, удар схваченным о землю, пропуск сцены'],['CapsLock','Шаг или бег в кампании']]],
 ['Бой',[['KeyE','Прицел'],['KeyQ','Бросок'],['KeyR','Казнь, перезарядка, поворот'],['KeyZ','Сменить оружие'],['KeyF','Ядерная стрела, захват и бросок руками'],['KeyV','Танец мертвецов']]],
 ['Дела',[['KeyK','Действие рядом, построить'],['KeyJ','Журнал, вся сторона стен'],['KeyL','Ремонт'],['KeyN','Нанять воина'],['KeyO','Войти в замок и выйти'],['KeyT','Стройка'],['KeyY','Пушки или ловушки'],['KeyU','Улучшить пушку, первый путь'],['KeyI','Улучшить пушку, второй путь'],['KeyX','Убрать меч и достать, убрать постройку']]],
 ['Меню',[['KeyG','Начать волну'],['KeyB','Магазин'],['KeyM','Карта'],['KeyP','Пауза'],['KeyH','Подсказка']]]];
const ALL=ACTS.flatMap(a=>a[1].map(b=>b[0])),NAME={Space:'Пробел',ShiftLeft:'Shift',ShiftRight:'Правый Shift',CapsLock:'Caps Lock',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Backslash:'\\',Comma:',',Period:'.',Slash:'/',Insert:'Insert',Delete:'Delete',Home:'Home',End:'End',PageUp:'Page Up',PageDown:'Page Down',IntlBackslash:'\\'};
export const keyName=c=>NAME[c]||(c||'').replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
const FREE=c=>/^Key[A-Z]$|^Numpad/.test(c)&&c!=='NumpadEnter'||c in NAME&&c!=='Tab';
export function makeKeys(X){const s=X.set;s.keys=s.keys||{};let inv={},wait=null;const of=c=>s.keys[c]||c;
  const build=()=>{inv={};for(const c of ALL)if(!s.keys[c]||s.keys[c]===c)delete s.keys[c];for(const c in s.keys)if(!ALL.includes(c))delete s.keys[c];const any=Object.keys(s.keys).length;if(!any)return;for(const c in s.keys)inv[c]=inv[c]||'None';for(const c in s.keys)inv[s.keys[c]]=c};build();
  const turn=e=>{const c=inv[e.code];if(!c||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;Object.defineProperty(e,'code',{value:c})};addEventListener('keydown',turn,true);addEventListener('keyup',turn,true);
  // the letters written in hints follow the player's choice
  const back={'Пробел':'Space','Shift':'ShiftLeft','Caps Lock':'CapsLock'},word=t=>/^W ?A ?S ?D$/.test(t)?['KeyW','KeyA','KeyS','KeyD'].map(c=>keyName(of(c))).join(''):/^[A-Z]$/.test(t)||back[t]?keyName(of(back[t]||'Key'+t)):t;
  const mend=n=>{if(n.nodeType!==1||n.closest('.km'))return;for(const k of n.matches('kbd')?[n]:n.querySelectorAll('kbd')){if(k.dataset.k)continue;const t=k.textContent.trim(),w=word(t);k.dataset.k=1;if(w!==t)k.textContent=w}};
  new MutationObserver(l=>{if(Object.keys(s.keys).length)for(const r of l)r.addedNodes.forEach(mend)}).observe(document.body,{childList:true,subtree:true});
  return{of,name:c=>keyName(of(c)),word,waiting:()=>wait,last:'',ask(c){wait=this.last=c},changed:()=>Object.keys(s.keys).length>0,reset(){s.keys={};build()},
    // the menu gives every key here while it waits for one; true means the key was taken
    grab(e){if(!wait)return false;if(e.type!=='keydown'||e.repeat)return true;const c=wait,k=e.code;if(k==='Escape'){wait=null;X.redraw('');return true}if(!FREE(k)){X.redraw(`Клавишу ${keyName(k)||e.key} занять нельзя, выбери другую.`);return true}
      const old=of(c),other=ALL.find(a=>a!==c&&of(a)===k);s.keys[c]=k;let msg='';if(other){s.keys[other]=old;msg=`«${ACTS.flatMap(a=>a[1]).find(a=>a[0]===other)[1]}» теперь на клавише ${keyName(old)}.`}wait=null;build();X.save();X.redraw(msg);return true}}}
