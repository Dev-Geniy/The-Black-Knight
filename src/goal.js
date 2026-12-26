// ===== the great goals of the campaign: one line in the middle of the screen, written like the name of a place, about once in a chapter.
// It comes softly, stands three seconds, goes out, and stays as a small line at the top. It takes no control away. It says what he wants, never how.
// It waits while someone speaks, while a scene or a fight with a king goes on, or while another great line is on the screen.
let S=null,el=null,wait=null,run=null,last='',cur='';
const $=k=>document.getElementById(k),LONG=4.6;
const CSS=`#goalsm{position:absolute;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);max-width:min(380px,46vw);text-align:center;font:400 17px/1.2 Forum,Philosopher,serif;letter-spacing:.03em;color:#e9dfca;opacity:0;transition:opacity 1.2s;text-shadow:0 1px 3px #000,0 0 8px #000}
#goalsm.on{opacity:.9}#goalsm::before,#goalsm::after{content:'';display:inline-block;width:16px;height:1px;margin:0 8px 5px;background:#9b7a3e}
.touch #goalsm{font-size:15px}@media (orientation:portrait){#goalsm{top:calc(84px + env(safe-area-inset-top));max-width:80vw}}@media (max-width:600px){#goalsm::before,#goalsm::after{display:none}}`;
function make(){if(el&&el.isConnected)return;if(!$('goalcss')){const s=document.createElement('style');s.id='goalcss';s.textContent=CSS;document.head.appendChild(s)}el=document.createElement('div');el.id='goalsm';($('islehud')||document.body).appendChild(el)}
const small=t=>{make();if(t)el.textContent=t;el.classList.toggle('on',!!t)};
const plays=()=>{const b=$('islebig');return !!b&&b.classList.contains('on')&&b.getAnimations().some(a=>a.playState==='running')};
// goal(text): shown once. then: what is said after it. now: a new chapter begins here, whatever was being said is over
export function goal(text,{then,now}={}){if(text===last&&!then)return;last=text;run=null;small('');if(now){const a=$('adv');if(a)a.className=''}wait={text,then,t:0,now:!!now}}
// what he lives for has ended: the small line goes away
export function noGoal(){last=cur='';wait=run=null;if(el)small('')}
const CH={0:'Найди следы семи королей',5:'Защити Сольвик от великанов',10:'Одолей Королеву Топи',15:'Одолей Вороньего короля',20:'Одолей Короля Песка',25:'Одолей Утонувшую королеву',30:'Спаси Сольвейг',35:'Одолей Дракона',40:'Открой дверь под вулканом',41:'Встреться с отцом',42:''};
let ch=null;
// every frame of the game. free: the story of the first night is over, the chapters of the king give the goals. film: a scene holds the camera
export function goalStep(X,dt,free,film){S=X;if(free&&S.deed>=0){const k=Math.max(...Object.keys(CH).map(Number).filter(n=>n<=S.deed));if(k!==ch){ch=k;CH[k]?goal(CH[k]):noGoal()}}else ch=null;
 if(run){run.t+=dt;const b=$('islebig');if(b.textContent!==run.text&&run.t<LONG){/* the name of a place came over it: once more, later */wait={...run,t:0};run=null;return}if(run.t>=LONG){cur=run.text;small(cur);const f=run.then;run=null;if(f)f()}return}
 if(!wait)return;wait.t+=dt;const busy=film||S.cine||S.film||S.bossOn||S.ev||S.choosing||S.paused||S.mapI||S.down>0||document.body.classList.contains('film')||plays()||!wait.now&&(S.talkOn||$('adv')&&$('adv').classList.contains('on'));
 if(busy)return;if(wait.t<.7)return;const b=$('islebig');b.textContent=wait.text;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');run={...wait,t:0};wait=null}
export const goalNow=()=>({wait:wait&&wait.text,run:run&&run.text,small:cur});
export function goalClear(){ch=null;noGoal()}
