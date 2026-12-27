// ===== the black box: what the game was doing when the browser closed it. Every 1.5 s and at every button it writes, in the browser,
// where the player is, the last button, the last step and how many bodies, pictures and shaders the video card holds ('bk-box').
// A page that leaves on its own clears the mark; a tab the browser kills (an iPhone out of memory) leaves it, and the next start shows it on the home screen.
const K='bk-box';
const read=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
export function makeBox({R,where}){const was=read(),crashed=was&&was.alive?was:null,st={alive:1,t:Date.now(),step:'загрузка',btn:'',where:'',geo:0,tex:0,prog:0,max:{geo:0,tex:0}};
 const info=()=>{try{const m=R.info.memory;st.geo=m.geometries;st.tex=m.textures;st.prog=(R.info.programs||[]).length;st.max.geo=Math.max(st.max.geo,st.geo);st.max.tex=Math.max(st.max.tex,st.tex)}catch(e){}};
 const save=()=>{st.t=Date.now();try{st.where=where()||''}catch(e){}info();try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
 const bye=()=>{st.alive=0;save()},back=()=>{st.alive=1;save()};
 addEventListener('pagehide',bye);addEventListener('beforeunload',bye);document.addEventListener('visibilitychange',()=>document.hidden?bye():back());
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,[role=button],a');if(!b)return;st.btn=(b.getAttribute('aria-label')||b.textContent||'').replace(/\s+/g,' ').trim().slice(0,40);save()},true);
 // an error of the game itself: its words and where in game.js, kept with the box and shown on the home screen, so a picture of the screen tells what broke
 const err=e=>{const x=e&&(e.error||e.reason||e),m=String(x&&x.message||x||'').slice(0,140),w=String(x&&x.stack||'').split('\n').find(l=>/game\.js|blob:/.test(l))||'',at=(w.match(/:(\d+):(\d+)\)?\s*$/)||[]).slice(1).join(':');st.err=m+(at?' @'+at:'');st.errStep=st.step;save()};
 addEventListener('error',err);addEventListener('unhandledrejection',err);
 setInterval(save,1500);save();
 return{crashed,err,mark(step){st.step=step;save()},
  // the last error of this run, on the home screen
  oops(el){if(!el||!st.err)return;el.textContent=`⚠ Ошибка в игре: ${st.err} (шаг «${st.errStep}»). Пришли снимок этой строки. Нажми, чтобы скрыть`;el.hidden=false;el.onclick=()=>{el.hidden=true;st.err='';save()}},
  // the line on the home screen; a tap puts it away
  show(el){if(!el||!crashed)return;if(crashed.err)crashed.step+=`», ошибка «${crashed.err}`;const ago=Math.max(1,Math.round((Date.now()-crashed.t)/60000));el.textContent=`⚠ Прошлый раз игра закрылась сама ${ago<90?ago+' мин':Math.round(ago/60)+' ч'} назад: ${crashed.where||'меню'}, шаг «${crashed.step}»${crashed.btn?`, последняя кнопка «${crashed.btn}»`:''}. В видеокарте было моделей ${crashed.geo}, текстур ${crashed.tex}, шейдеров ${crashed.prog}. Нажми, чтобы скрыть`;el.hidden=false;el.onclick=()=>{el.hidden=true}}}}
