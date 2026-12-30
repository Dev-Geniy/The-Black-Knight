// ===== the sister learns. She gets experience for every foe who falls while she fights beside the king (twice as much for her own), every level gives one point,
// and by the throne the king spends the points on three ways of five steps: the blades, the endurance, the devotion.
// A battle keeps its own school (S.sis goes into the saved game), the campaign keeps another one, and a raid on the castle belongs to the campaign
export const TOP=15,STEPS=5,BACK=100;
const need=l=>10+6*l,fresh=()=>({xp:0,lv:0,w:[0,0,0],lost:0}),pc=n=>`+${n}%`;
export const WAYS=[
  {i:'⚔️',n:'Клинки',d:'Её удары сильнее',f:n=>pc(12*n),last:'Каждый удар бьёт всех вокруг'},
  {i:'🛡️',n:'Стойкость',d:'Больше здоровья, чаще уходит от ударов',f:n=>pc(15*n),last:'Раненая встаёт за 8 секунд'},
  {i:'❤',n:'Верность',d:'Лечит короля, пока рядом',f:n=>'+'+(.3*n).toFixed(1).replace('.',','),u:' в сек.',last:'Раз за волну поднимает короля, если он упал'}];
export function makeSchool(X){const {S,$}=X;let raid=null,open=false,tick=0,last=0,her=null,max0=0,saveT=0,told=0;
  const ok=q=>q&&Array.isArray(q.w)?q:null;
  const st=()=>{if(X.raid())return raid=raid||ok((X.store('bk-isle')||{}).sis)||fresh();raid=null;return S.sis=ok(S.sis)||fresh()};
  const w=i=>st().w[i],spent=()=>st().w.reduce((a,b)=>a+b,0),pts=()=>st().lv-spent();
  function keep(){if(X.raid()){const o=X.store('bk-isle');if(o){o.sis=st();X.store('bk-isle',o)}}else X.saved()}
  const with_=()=>S.she===1||X.mate().on&&(X.mate().who===1);
  const A={st,pts,w,get open(){return open},
    // what the steps give
    dmg:()=>1+.12*w(0),wide:()=>w(0)>=STEPS,hp:()=>1+.15*w(1),dodge:()=>1-.09*w(1),down:()=>w(1)>=STEPS?8:18,
    // a foe has fallen: hers says that her blades did it
    kill(z,hers){if(X.net()||!with_()||S.human)return;const M=X.mate();if(S.she!==1&&!(M.vis&&M.down<=0))return;const s=st();if(s.lv>=TOP)return;
      const T=z.T,n=(z.type==='boss'?15:T.size>1.3?3:1)*(hers?2:1)*(S.isle?2.5:1);s.xp+=n;let up=0;while(s.lv<TOP&&s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;up++}
      if(up){X.rise(s.lv,pts());keep()}else if(X.raid()&&performance.now()-saveT>4000){saveT=performance.now();keep()}},
    // the king falls and the fifth step of devotion is hers: once in a wave, on the island once in three minutes
    save(){if(w(2)<STEPS||S.she||X.net())return false;const M=X.mate();if(!M.on||M.who!==1||!M.vis||M.down>0||Math.hypot(M.p.x-X.hero.position.x,M.p.z-X.hero.position.z)>16)return false;
      const s=st(),t=S.isle?Date.now():S.wave+1;if(S.isle?t-(s.lost||0)<18e4&&t>=(s.lost||0):s.lost===t)return false;s.lost=t;S.hp=X.maxHp()*.5;X.lift();return true},
    step(dt){// her body holds more than his armour: when the player goes from one into the other by the throne, the share of life stays
      const on=S.she===1,m=X.maxHp();if(her!==null&&her!==on&&!X.mate().on&&max0>0&&S.hp>0)S.hp=Math.min(m,S.hp*m/max0);her=on;max0=m;if(S.hp>m)S.hp=m;
      const n=w(2);if(!n||!S.started||S.over||S.paused||S.choosing||S.cine||S.human||X.net())return;const M=X.mate();if(!M.on||M.who!==1||!M.vis||M.down>0)return;
      if(Math.hypot(M.p.x-X.hero.position.x,M.p.z-X.hero.position.z)>14)return;if(M.sw){if(M.hp<1)M.hp=Math.min(1,M.hp+.003*n*dt)}else if(S.down<=0&&S.hp>0&&S.hp<m)S.hp=Math.min(m,S.hp+.3*n*dt)},
    // ---- the lesson by the throne
    can:()=>!X.net()&&S.she!==2&&S.she!==3,
    show(){if(open||!X.canRoom()||!A.can())return;X.pre();open=true;S.offer=[];S.choosing='sis';$('levelup').dataset.kind='sis';draw();$('levelup').style.display='flex'},
    shut(){if(!open)return;open=false;foot(false);S.choosing=false;$('levelup').style.display='none';X.done();keep()},
    take(i){if(!open||pts()<1||w(i)>=STEPS)return X.no();st().w[i]++;X.learn(st().w[i]>=STEPS);draw();keep()},
    back(){if(!open||!spent())return X.no();if(!S.isle&&!X.raid()){if(S.gold<BACK)return X.no();S.gold-=BACK}st().w=[0,0,0];X.learn(false);draw();keep()},
    close(){open=false;foot(false)}};
  function foot(on){let e=document.getElementById('sisfoot');if(!on){e&&e.remove();return}if(!e){e=document.createElement('div');e.id='sisfoot';$('levelup').appendChild(e)}return e}
  const btn=(e,html,cls,fn,off)=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.disabled=!!off;b.onclick=fn;e.appendChild(b)};
  function draw(){const s=st(),p=pts(),full=s.lv>=TOP;$('lvtitle').textContent=`${X.kin()?'Обучение Лив':'Обучение воительницы'}: уровень ${s.lv}`;const el=$('cards');el.innerHTML='';
    WAYS.forEach((q,i)=>{const n=s.w[i],max=n>=STEPS,b=document.createElement('button');b.disabled=max||p<1;b.className=max?'full':p<1?'dry':'';
      b.innerHTML=`<u>${q.i}</u><b>${q.n}</b><span>${q.d}</span><div class="dots" aria-label="${n} из ${STEPS}">${Array.from({length:STEPS},(_,j)=>`<s class="${j<n?'on':''}${j===STEPS-1?' big':''}"></s>`).join('')}</div><small>${max?'Освоено: ':'5-я ступень: '}${q.last.charAt(0).toLowerCase()+q.last.slice(1)}</small><i>${max?q.f(n):n?`${q.f(n)} → ${q.f(n+1)}`:q.f(1)}${q.u||''}</i><em class="hit"></em>`;b.onclick=()=>A.take(i);el.appendChild(b)});
    const e=foot(true);e.innerHTML=`<p><b>${p?`Очков: ${p}`:full?'Все уровни пройдены':'Очков нет'}</b><span>${full?'Больше уровней не бывает':`До уровня ${s.lv+1}: ${Math.floor(s.xp)} из ${need(s.lv)}. Она растёт в боях рядом с тобой`}</span></p>${full?'':`<div class="bar"><i style="width:${Math.min(100,s.xp/need(s.lv)*100).toFixed(1)}%"></i></div>`}<div class="row"></div>`;
    const r=e.lastChild,free=S.isle||X.raid();btn(r,free?'Забрать очки':`Забрать очки 🪙 ${BACK}`,'',()=>A.back(),!spent()||!free&&S.gold<BACK);btn(r,'Готово','big',()=>A.shut())}
  addEventListener('keydown',e=>{if(!open)return;const n=/^(?:Digit|Numpad)([123])$/.exec(e.code);if(n)A.take(n[1]-1);else if(['Escape','Enter','KeyT','Space'].includes(e.code)){if(!e.repeat)A.shut()}else return;e.preventDefault();e.stopImmediatePropagation()},true);
  return A}
