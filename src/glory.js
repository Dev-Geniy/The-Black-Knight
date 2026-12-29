// ===== the hall of glory: every award the player ever took, kept in the browser under 'bk-glory' ({id: how many times}).
// game.js marks an award here when it is given in battle; the pause menu shows the hall (page 'hall' in kmset.js); not hall.js, which is the throne hall.
const KEY='bk-glory';
export function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}}
export function mark(id){const o=load();o[id]=(o[id]||0)+1;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}return o[id]}
// list: AWARDS of game.js ({id:[title,gold]}); day: what daily.js keeps ({streak,best,last}); car: the best hero of the Arena career ({name,title,lvl,w,l,best}) or nothing
export function node(list,day={},car=null){const o=load(),ids=Object.keys(list),got=ids.filter(i=>o[i]).length,d=document.createElement('div');d.className='km-hall';
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  let h=`<p class="km-hall-top"><b>${got} из ${ids.length}</b> наград получено${day.best?`. Испытание дня: лучшая серия ${day.best} ${day.best%10===1&&day.best%100!==11?'день':day.best%10>=2&&day.best%10<=4&&(day.best%100<12||day.best%100>14)?'дня':'дней'} подряд`:''}</p>${car?`<p class="km-hall-top">Карьера на Арене: <b>${esc(car.name)}</b>, ${esc(car.title.toLowerCase())}, уровень ${car.lvl}, побед ${car.w}, поражений ${car.l}${car.best>1?`, лучшая серия ${car.best}`:''}</p>`:''}<ul>`;
  for(const i of ids){const [t,n]=list[i],[name,how]=String(t).split(/:\s*/),k=o[i]||0;
    h+=`<li class="${k?'on':''}"><span class="m">${k?'🏆':'🔒'}</span><span class="t"><b>${esc(name)}</b>${how?`<small>${esc(how)}</small>`:''}</span><span class="n">${k?(k>1?`×${k}`:'есть'):n?`+${n} 🪙`:'сундук'}</span></li>`}
  d.innerHTML=h+'</ul>';return d}
