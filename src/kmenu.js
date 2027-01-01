// The pause menu and the settings: a war banner that hangs over the picture. One pennant shows where you are, a light plate shows what is chosen.
import {makeFlag,velvet} from './kmflag.js';import {CSS as LEGCSS} from './legacy.js';
// The pages are plain lists of rows given by the game, see kmset.js; this file only draws them and walks between them.
const CSS=`
.km{position:fixed;inset:0;z-index:30;display:none;color:var(--bone);font:400 18px/1.35 Philosopher,Georgia,serif;user-select:none;-webkit-user-select:none;text-align:left;
 --ink:#15171c;--bone:#e9dfca;--mut:#aaa394;--red:#a01a24;--redd:#5b151c;--line:#565d6a;--seam:#9b7a3e;--bl:clamp(0px,4.5vw,72px);--bw:clamp(300px,29vw,400px)}
.km *{box-sizing:border-box}.km button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;text-align:left;cursor:pointer;touch-action:manipulation}
.km :focus,.km input:focus-visible{outline:none!important}.km h1,.km h2{margin:0;font:400 40px/1.1 Forum,Philosopher,serif;color:var(--bone);text-shadow:none;letter-spacing:0}
.km p{margin:0}
.km-shade{position:absolute;inset:0;background:linear-gradient(90deg,#06070ae0,#06070a8c 42%,#06070a4d);transition:background-color .2s}.km.sheet .km-shade{background-color:#06070a8c}
/* the banner */
.km-ban{position:absolute;z-index:2;top:0;left:calc(var(--bl) + env(safe-area-inset-left));width:var(--bw);max-height:100%;display:flex;flex-direction:column;padding:34px 0 84px;animation:kmdrop .34s cubic-bezier(.2,.9,.3,1)}
@keyframes kmdrop{from{transform:translateY(-46%);opacity:0}}
.km-cloth{position:absolute;inset:0;z-index:-1;filter:drop-shadow(0 18px 26px #000b)}.km-cloth.live{filter:none}.km-cloth.live i{display:none}
.km-cloth i{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 52px),0 100%);background:
 linear-gradient(90deg,#0009,#0000 9% 91%,#0009),linear-gradient(90deg,#0000 0,#ffffff0d 13%,#0000004d 27%,#ffffff10 42%,#00000045 58%,#ffffff0d 74%,#0000004d 88%,#0000),
 repeating-linear-gradient(90deg,#ffffff0a 0 1px,#0000 1px 3px),repeating-linear-gradient(0deg,#0000002e 0 1px,#0000 1px 3px),linear-gradient(#23262e,#1a1c22)}
.km-cloth i:before{content:"";position:absolute;inset:-4px 9px 15px;border:2px solid var(--seam);border-width:0 2px}
.km-cloth i:after{content:"";position:absolute;left:9px;right:9px;bottom:0;height:80px;background:var(--seam);clip-path:polygon(0 64px,50% 14px,100% 64px,100% 66.500px,50% 16.500px,0 66.500px)}
.km-rod{position:absolute;left:-16px;right:-16px;top:-4px;height:14px;border-radius:7px;background:linear-gradient(#8b909c,#454954 38%,#17181d);box-shadow:0 4px 9px #000a}
.km-crest{display:block;width:74px;height:46px;margin:0 0 10px 30px;fill:var(--seam)}
.km-ban h1{padding:0 30px}.km-where{padding:5px 30px 0;color:var(--mut);font-size:17px}
.km-list{margin:20px -26px 0 0;padding:2px 26px 4px 0;overflow:auto;touch-action:pan-y;scrollbar-width:none;display:flex;flex-direction:column}.km-list::-webkit-scrollbar{display:none}
.km .km-i{position:relative;flex:none;display:flex;align-items:center;width:100%;min-height:58px;padding:4px 30px;font:400 27px/1.1 Forum,Philosopher,serif;z-index:0}
.km-i:before{content:"";position:absolute;z-index:-1;inset:3px -20px 3px 0;background:var(--velvet,none) 0 50%/100% 100%,#4c0f1b;clip-path:polygon(0 0,100% 0,calc(100% - 15px) 50%,100% 100%,0 100%);transform:scaleX(0);transform-origin:0 50%;transition:transform .15s ease-out}
.km-i.cur:before{transform:none;filter:brightness(.62)}.km-i.lit:before{transform:none;filter:none}
.km-i.lit,.km-i.cur{color:#fff6e4}.km-i.back{color:var(--mut)}.km-i.back.lit{color:#fff6e4}.km-i+.km-i.gap{margin-top:12px}
/* the sheet beside it */
.km-sheet{position:absolute;z-index:1;top:0;bottom:0;left:calc(var(--bl) + var(--bw) - 24px + env(safe-area-inset-left));right:0;max-width:900px;display:none;flex-direction:column;padding:34px calc(34px + env(safe-area-inset-right)) 26px 74px;background:linear-gradient(90deg,#0b0c10f7,#12141af2 60%);box-shadow:inset -1px 0 0 #ffffff1a}
.km.sheet .km-sheet{display:flex}.km-sheet>p{margin:8px 0 0;color:var(--mut);max-width:38em}
.km-rows{flex:1;min-height:0;overflow:auto;touch-action:pan-y;margin:18px -14px 0;padding:0 0 6px}
.km-r{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:6px 26px;align-items:center;min-height:66px;padding:9px 14px;border-top:1px solid #ffffff17}
.km-r:first-child,.km-h+.km-r{border-top-color:#0000}.km-r.lit{background:#ffffff0d;box-shadow:inset 4px 0 0 var(--red)}
.km-r b{display:block;font-weight:400;font-size:19px;line-height:1.25}.km-r small{display:block;margin-top:2px;font-size:15px;line-height:1.3;color:var(--mut)}
.km-r.one{grid-template-columns:minmax(0,1fr)}.km-h{margin:0;padding:24px 14px 6px;font:400 24px/1.2 Forum,serif;color:var(--bone)}.km-h:first-child{padding-top:4px}
.km-seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:#0a0b0e;box-shadow:inset 0 0 0 1px var(--line)}
.km .km-seg button{min-height:46px;padding:5px 6px;text-align:center;font-size:17px;line-height:1.1;color:#cfc7b6}.km-seg button+button{border-left:1px solid #ffffff14!important}
.km-seg.many{grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(106px,1fr))}.km-seg.many button{border-left:0!important;box-shadow:inset 0 0 0 .500px #ffffff1c}
.km-seg button:hover{background:#ffffff14!important}.km .km-seg button.on{background:var(--bone)!important;color:var(--ink);font-weight:700}
.km-rng{display:grid;grid-template-columns:minmax(0,1fr) 3.4em;gap:14px;align-items:center}.km-rng.v{grid-template-columns:46px minmax(0,1fr) 3.4em}.km-rng output{text-align:right;font-weight:700;font-size:18px;font-variant-numeric:tabular-nums}
.km .km-spk{width:46px;height:46px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px var(--line);background:var(--bone);color:var(--ink)}.km .km-spk.off{background:#0a0b0e;color:#cfc7b6}.km-spk svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.km-rng.mut input,.km-rng.mut output{opacity:.42}
.km input[type=range]{-webkit-appearance:none;appearance:none;width:100%;min-width:0;height:46px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
.km input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:0;background:linear-gradient(90deg,var(--bone) var(--v,50%),#0a0b0e 0);box-shadow:0 0 0 1px var(--line)}
.km input[type=range]::-moz-range-track{height:8px;border-radius:0;background:linear-gradient(90deg,var(--bone) var(--v,50%),#0a0b0e 0);box-shadow:0 0 0 1px var(--line)}
.km input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:32px;margin-top:-12px;border-radius:1px;border:0;background:linear-gradient(#ffffff2b,#0000 50%,#0003),var(--red);box-shadow:0 0 0 2px var(--bone),0 3px 8px #000a}
.km input[type=range]::-moz-range-thumb{width:18px;height:32px;border-radius:1px;border:0;background:linear-gradient(#ffffff2b,#0000 50%,#0003),var(--red);box-shadow:0 0 0 2px var(--bone),0 3px 8px #000a}
.km .km-b{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:6px 26px;font-size:19px;line-height:1.1;text-align:center;background:#1d2027;box-shadow:inset 0 0 0 1px var(--line)}
.km .km-b.main{background:var(--red);box-shadow:none;color:#fff6e4}.km .km-b.lit,.km .km-b:hover{background:#343944;color:#fff6e4}.km .km-b.main.lit,.km .km-b.main:hover{background:#c02a35}.km .km-b.lit{box-shadow:0 0 0 2px var(--bone)}
.km.solo .km-ban{display:none}.km.solo .km-sheet{left:0;right:0;margin:0 auto;max-width:1080px;padding-left:max(34px,env(safe-area-inset-left))}.km-hall-top{font-size:17px;color:#d6cebd;margin:4px 0 12px}.km-hall ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}.km-hall li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.04);opacity:.55}.km-hall li.on{opacity:1;background:rgba(255,211,90,.09)}.km-hall .m{font-size:22px}.km-hall .t{flex:1;min-width:0}.km-hall .t b{display:block;font-size:16px;color:#efe6d2}.km-hall .t small{display:block;font-size:13px;color:#a99f8c;line-height:1.3}.km-hall .n{font-size:14px;color:#ffd35a;white-space:nowrap}.km-plan{max-width:none!important;padding:12px 14px 20px;font-size:17px;color:#d6cebd}.km-plan b{font-weight:700;color:var(--bone)}.km .km-b:disabled{opacity:.4;cursor:default;background:#1d2027;box-shadow:inset 0 0 0 1px var(--line);color:inherit}.km-b.w{width:100%}.km-r .km-b{justify-self:start}.km-acts{display:flex;flex-wrap:wrap;gap:12px;padding:14px}
.km-keyr{display:flex;align-items:center;gap:14px;min-height:54px;padding:3px 14px;border-top:1px solid #ffffff17}.km-keyr span{flex:1}.km .km-keyr .km-b{min-width:112px;min-height:44px;padding:4px 14px;background:var(--bone);color:var(--ink);font-weight:700;box-shadow:none}.km .km-keyr .km-b.lit,.km .km-keyr .km-b:hover{box-shadow:0 0 0 3px var(--red);background:#fff6e2;color:var(--ink)}.km .km-keyr .km-b.ask{background:var(--red);color:#fff6e4}.km-two{columns:2;column-gap:30px}.km-two>*{break-inside:avoid}@media (max-width:760px){.km-two{columns:1}}
.km-foot{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;padding-top:16px;border-top:1px solid #ffffff1f}.km-foot:empty{display:none}
.km-save{display:flex;gap:10px;align-items:center;min-height:66px;padding:8px 14px;border-top:1px solid #ffffff17}.km-save div{flex:1;min-width:0}.km-save b{display:block;font-weight:400;font-size:19px;line-height:1.25}.km-save small{color:var(--mut);font-size:15px}.km-save.new{background:#ffffff12}
.km .km-save .km-b{padding:6px 18px;font-size:17px;min-height:46px}
.km-keys{columns:2;column-gap:34px;padding:0 14px}.km-keys section{break-inside:avoid;margin:0 0 20px}.km-keys h3{margin:0 0 6px;font:400 23px/1.2 Forum,serif;color:var(--bone);text-shadow:none}.km-keys p{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:baseline;padding:5px 0;font-size:17px;line-height:1.3;color:#d6cebd}
.km kbd{display:inline-block;min-width:34px;padding:3px 9px;font:700 15px/1.3 Philosopher,serif;text-align:center;color:var(--ink);background:var(--bone);border-radius:2px;box-shadow:0 2px 0 #8d8470}
.km #netbox{padding:0 14px;width:auto}.km #netbox label{display:block;margin:0 0 14px;color:var(--mut);font-size:16px}.km #netbox input{display:block;width:100%;max-width:340px!important;margin:5px 0 0!important;padding:11px 12px;font:400 18px Philosopher,serif;color:var(--bone);background:#0a0b0e;border:1px solid var(--line);border-radius:0;user-select:text;-webkit-user-select:text}
.km #men p{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:50px;font-size:19px}.km .hues button{width:42px;height:42px;border:2px solid #000!important;border-radius:50%!important}.km .hues button.sel{box-shadow:0 0 0 3px var(--bone)!important}
/* the bars and the words of a scene step aside too: the scene waits behind the menu */
body.kmon>#cinebars{visibility:hidden}
body.kmon.inmenu #start>div{visibility:hidden!important}
body.cine>#pause.km.km:not(#_):not(#_):not(#_){opacity:1!important;pointer-events:auto!important}
body.nosubs #sub,body.notips #isletip{display:none!important}
/* nothing but the picture stands behind the banner */
body.kmon>:is(#hud,#mini,#top,#next,#boss,#combo,#msg,#banner,#toast,#cross,#ammo,#quest,#tut,#gps,#hint,#panel,#islehud,#isleact,#isletip,#islebig,#adv,#sub,#buffs,#team,#tags,#feed,#modes,#pick,#mark,#pops,#finmk,#filmskip,#epilog,.zone,.round){visibility:hidden!important}
@media (max-height:760px){.km-crest{display:none}.km-ban{padding-top:30px}.km-sheet{padding-top:30px;padding-bottom:18px}}
@media (max-height:560px){.km{font-size:16px;--bw:clamp(228px,29vw,300px);--bl:clamp(0px,2vw,24px)}.km h1,.km h2{font-size:27px}.km-ban{padding:20px 0 46px}.km-ban h1,.km-where,.km .km-i{padding-left:22px;padding-right:22px}.km-where{font-size:14px;padding-top:2px}.km-list{margin-top:8px}.km .km-i{min-height:44px;font-size:21px}.km-i+.km-i.gap{margin-top:4px}
 .km-cloth i{clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 28px),0 100%)}.km-cloth i:before{inset:-4px 9px 13px}.km-cloth i:after{height:60px;clip-path:polygon(0 46px,50% 20px,100% 46px,100% 48px,50% 22px,0 48px)}
 .km-sheet{padding:18px calc(18px + env(safe-area-inset-right)) 10px 62px}.km-sheet>p{margin-top:3px;font-size:15px}.km-rows{margin-top:8px}.km-r{min-height:56px;padding:5px 12px;gap:4px 16px}.km-r b,.km-save b{font-size:17px}.km-r small,.km-save small{font-size:14px;line-height:1.2}.km .km-seg button{font-size:15px;min-height:44px;padding:3px 4px}.km-foot{padding-top:8px}.km .km-b{min-height:44px;font-size:17px;padding:4px 18px}.km-h{padding:14px 12px 4px;font-size:21px}.km-save{min-height:56px;padding:5px 12px}.km-keys p{font-size:15px;padding:3px 0}.km-keys h3{font-size:20px}}
@media (min-width:640px) and (max-width:860px){.km-r:not(.tight){grid-template-columns:1fr}}
@media (max-width:639px){.km{--bl:0px;--bw:min(340px,calc(100vw - 34px))}.km-ban{left:14px;padding-top:44px}.km-sheet{left:0;max-width:none;padding:calc(20px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));background:#0e1015f5}.km-rows{margin-left:-6px;margin-right:-6px}.km.sheet .km-ban{display:none}.km h1,.km h2{font-size:33px}
 .km-r:not(.tight){grid-template-columns:minmax(0,1fr)}.km-r{padding:12px 8px}.km-r.tight{grid-template-columns:minmax(0,1fr) 148px}.km-keys{columns:1;padding:0 8px}.km-h{padding-left:8px}.km-save,.km-acts,.km #netbox{padding-left:8px;padding-right:8px}.km-foot .km-b{flex:1}}
@media (prefers-reduced-motion:reduce){.km-ban{animation:none}.km-i:before{transition:none}}
`;
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/><path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.500a7.700 7.700 0 0 1 0 11"/></svg>',SPX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/><path d="M15.500 9.500l5 5M20.500 9.500l-5 5"/></svg>',
CREST='<svg class="km-crest" viewBox="0 0 74 46" aria-hidden="true"><path d="M7 30L1 6l12 12L17 2l9 15L37 0l11 17 9-15 4 16L73 6l-6 24zM8 34h58v4H8zM12 41h50v4H12z"/></svg>';
export function makeMenu(root,X){
  // X: pages (name -> page), sound(kind), onClose(), touch
  const st=document.createElement('style');st.textContent=CSS+LEGCSS;document.head.appendChild(st);root.className='km';document.documentElement.style.setProperty('--velvet',`url(${velvet()})`);root.setAttribute('role','dialog');root.setAttribute('aria-label','Меню');
  root.innerHTML=`<div class="km-shade"></div><nav class="km-ban"><div class="km-cloth"><i></i></div><div class="km-rod"></div>${CREST}<h1></h1><p class="km-where"></p><div class="km-list"></div></nav><section class="km-sheet"><h2></h2><p></p><div class="km-rows"></div><div class="km-foot"></div></section>`;
  const q=s=>root.querySelector(s),wind=makeFlag(q('.km-cloth'),q('.km-ban')),list=q('.km-list'),rows=q('.km-rows'),foot=q('.km-foot'),wide=()=>innerWidth>=640;
  let stack=[],lit=null,kb=false,live=[],covered=null;const mem={},at={};
  const page=p=>typeof p==='string'?X.pages[p]:p,top=()=>stack[stack.length-1],val=(f,...a)=>typeof f==='function'?f(...a):f,isList=p=>!!page(p).list;
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
  function light(e,focus){if(lit&&lit!==e)lit.classList.remove('lit');lit=e;if(!e)return;e.classList.add('lit');if(focus){const f=e.matches('.km-r')?e.querySelector('input,.km-seg,button')||e:e;f.focus({preventScroll:true});e.scrollIntoView({block:'nearest'})}}
  const hover=e=>{e.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse'&&lit!==e){kb=false;light(e)}});return e};
  let born=0;/* the finger that opened the menu lifts over it a moment later: that is not a choice */
  const press=(e,f)=>{e.onclick=v=>{v.stopPropagation();if(v.detail&&performance.now()-born<350)return;X.sound&&X.sound('press');f(e)};return e};
  const go=r=>{if(typeof r.go==='string'||r.go&&r.go.rows)open(r.go);else if(r.go)r.go()};
  // ----- one row of the sheet
  function row(r){
    if(r.when&&!r.when())return null;
    if(r.head)return el('h3','km-h',r.head);
    if(r.node){const n=val(r.node);return n}
    if(r.acts){const d=el('div','km-acts');for(const a of r.acts){if(a.when&&!a.when())continue;const b=hover(el('button','km-b'+(a.main?' main':''),val(a.t)));press(b,()=>go(a));d.appendChild(b)}return d}
    if(r.save){const d=el('div','km-save'+(r.fresh?' new':''),'<div><b></b><small></small></div>');d.querySelector('b').textContent=r.save;d.querySelector('small').textContent=r.note||'';for(const a of r.btns){const b=hover(el('button','km-b',a.t));if(a.label)b.setAttribute('aria-label',a.label);press(b,()=>go(a));d.appendChild(b)}return d}
    const d=hover(el('div','km-r'+(r.one?' one':'')+(r.tight||r.sw?' tight':''),`<div><b>${r.t}</b><small></small></div>`)),note=d.querySelector('small'),upd=[()=>{const t=val(r.note)||'';note.innerHTML=t;note.style.display=t?'':'none'}];
    const opts=r.sw?[[false,'Выкл'],[true,'Вкл']]:r.opts;
    if(opts){const s=el('div','km-seg');s.tabIndex=0;s.setAttribute('role','radiogroup');s.setAttribute('aria-label',r.t);const O=val(opts);s.classList.toggle('many',O.length>5);O.forEach(([v,n])=>{const b=el('button','',n);b.tabIndex=-1;b.setAttribute('role','radio');press(b,()=>{r.set(v);refresh()});s.appendChild(b)});
      s.step=k=>{const v=r.get(),i=O.findIndex(o=>o[0]===v),j=Math.max(0,Math.min(O.length-1,i+k));if(i!==j){r.set(O[j][0]);X.sound&&X.sound('move');refresh()}};upd.push(()=>{const v=r.get();[...s.children].forEach((b,i)=>{b.classList.toggle('on',O[i][0]===v);b.setAttribute('aria-checked',O[i][0]===v)})});d.appendChild(s)}
    else if(r.max!==undefined){const w=el('div','km-rng'+(r.mute?' v':'')),i=el('input'),o=el('output');i.type='range';i.min=r.min;i.max=r.max;i.step=r.step;i.setAttribute('aria-label',r.t);
      if(r.mute){const b=el('button','km-spk');b.tabIndex=-1;press(b,()=>{r.mute.set(!r.mute.get());refresh()});w.appendChild(b);upd.push(()=>{const off=r.mute.get();b.innerHTML=off?SPX:SPK;b.classList.toggle('off',off);b.setAttribute('aria-label',(off?'Включить: ':'Выключить: ')+r.t);w.classList.toggle('mut',off)})}
      i.oninput=()=>{r.set(+i.value);upd.forEach(f=>f())};i.onchange=()=>X.sound&&X.sound(r.try||'move');w.append(i,o);upd.push(()=>{const v=r.get();if(+i.value!==v)i.value=v;i.style.setProperty('--v',((v-r.min)/(r.max-r.min)*100)+'%');o.textContent=r.fmt?r.fmt(v):Math.round(v*100)+'%'});d.appendChild(w)}
    else if(r.go){const b=hover(el('button','km-b',val(r.label)));if(r.off)b.disabled=true;press(b,()=>go(r));d.appendChild(b)}
    live.push(...upd);return d}
  function refresh(){if(!on())return;for(const f of live)f()}
  function draw(){const W=wide(),t=top(),li=stack.filter(isList).pop(),sheet=isList(t)?null:page(t),L=li?page(li):null;live=[];lit=null;
    const inList=L?stack[stack.lastIndexOf(li)+1]:null;root.classList.toggle('sheet',!!sheet);root.classList.toggle('solo',!L);
    if(L){q('.km-ban h1').textContent=val(L.t);const w=val(L.sub)||'';q('.km-where').textContent=w;q('.km-where').style.display=w?'':'none';list.innerHTML='';
        for(const r of val(L.list)){if(r.when&&!r.when())continue;const b=hover(el('button','km-i'+(r.back?' back gap':'')+(r.gap?' gap':'')+(sheet&&r.go===inList?' cur':'')));b.textContent=val(r.t);b.km=r;press(b,()=>{if(r.back)return up();stack.length=stack.lastIndexOf(li)+1;at[li]=[...list.children].indexOf(b);go(r)});list.appendChild(b)}}else list.innerHTML='';
    rows.innerHTML=foot.innerHTML='';if(!sheet)return;if(L&&L.first&&inList===t)mem[li]=t;
    q('.km-sheet h2').textContent=val(sheet.t);const s=val(sheet.sub)||'';q('.km-sheet>p').innerHTML=s;q('.km-sheet>p').style.display=s?'':'none';
    for(const r of val(sheet.rows)){const e=row(r);if(e)rows.appendChild(e)}
    const own=L&&W&&val(L.list).some(r=>r.back)&&inList===t&&L.first,M=val(sheet.main);if(!own&&!sheet.noback)foot.appendChild(press(hover(el('button','km-b','Назад')),up));
    if(M){const b=hover(el('button','km-b main',M.t));b.style.marginLeft='auto';press(b,()=>go(M));foot.appendChild(b)}
    if(sheet.reset){const b=hover(el('button','km-b','Сбросить'));b.style.marginLeft='auto';press(b,()=>open({t:'Сбросить раздел?',sub:`Раздел «${val(sheet.t)}» станет таким, каким был в начале игры.`,rows:[{acts:[{t:'Сбросить',main:1,go:()=>{sheet.reset();up()}},{t:'Отмена',go:up}]}],noback:1}));foot.appendChild(b)}
    rows.scrollTop=0;refresh()}
  const nav=()=>[...list.querySelectorAll('.km-i'),...root.querySelectorAll('.km-rows .km-r,.km-rows .km-b,.km-rows input[type=text],.km-rows [data-nav],.km-foot .km-b')].filter(e=>e.offsetParent&&!(e.matches('.km-b')&&e.closest('.km-r')));
  function first(keep){const n=nav();if(root.classList.contains('solo')&&!keep){light(root.querySelector('.km-foot .main')||n[0],true);return}const sh=root.classList.contains('sheet');let e=null;if(keep)e=n.find(x=>x.km&&x.km.go===keep);if(!e)e=sh?n.find(x=>x.closest('.km-sheet')):n[keep?at[top()]||0:0];light(e,true)}
  // ----- walking
  // on a wide screen a list with sections and its open section are one picture, so they open and close together
  const start=p=>isList(p)&&page(p).first&&wide()?mem[p]||page(p).first:null,has=(p,c)=>val(page(p).list).some(r=>r.go===c);
  function open(p,fresh){if(fresh)stack=[];if(!stack.length){born=performance.now();root.style.display='block';document.body.classList.add('kmon');hold()}wind();stack.push(p);const f=start(p);if(f)stack.push(f);draw();if(f)light(list.querySelector('.cur')||list.firstChild,true);else first()}
  function up(){let gone=stack.pop();if(stack.length&&start(top())&&has(top(),gone))gone=stack.pop();if(!stack.length){close();X.onClose&&X.onClose();return}draw();first(gone)}
  function close(){if(covered)covered();stack=[];root.style.display='none';document.body.classList.remove('kmon');if(root.contains(document.activeElement))document.activeElement.blur()}
  const on=()=>stack.length>0;
  // the phone's own "back" goes one level up instead of leaving the game
  function hold(){try{if(!history.state||!history.state.km)history.pushState({km:1},'')}catch(e){}}
  addEventListener('popstate',()=>{if(covered){covered();hold();return}if(on()){up();if(on())hold();else setTimeout(hold,0)}else if(X.onBack&&X.onBack())hold()});
  // ----- keys: arrows walk and change, Enter presses, Esc goes one level up; the game hears none of it
  function move(k){let n=nav();if(!n.length)return;const li=stack.filter(isList).pop(),L=li?page(li):{},inL=lit&&lit.matches('.km-i');if(L.first&&wide())n=n.filter(e=>e.matches('.km-i')===!!inL);const i=n.indexOf(lit),e=n[i<0?0:(i+k+n.length)%n.length];light(e,true);X.sound&&X.sound('move');
    // the sections turn over as the pennant passes them
    if(inL&&L.first&&wide()&&e.km&&typeof e.km.go==='string'&&top()!==e.km.go){stack.length=stack.lastIndexOf(li)+1;stack.push(e.km.go);draw();light(list.querySelector('.cur'),true)}}
  addEventListener('keydown',e=>{if(!on())return;if(covered){e.stopImmediatePropagation();if(e.code==='Escape'||e.code==='Enter'){e.preventDefault();covered()}return}const c=e.code,tx=e.target.matches&&e.target.matches('input[type=text]');if(X.grab&&X.grab(e)){e.preventDefault();e.stopImmediatePropagation();return}
    if(tx&&c!=='Escape'&&c!=='ArrowDown'&&c!=='ArrowUp'&&c!=='Tab'){e.stopImmediatePropagation();return}
    e.stopImmediatePropagation();if(/^F\d+$/.test(c)||e.ctrlKey||e.metaKey)return;const had=kb;kb=true;
    if(c==='Escape'||c==='Backspace'){e.preventDefault();if(e.repeat)return;X.sound&&X.sound('back');const s=lit&&lit.closest('.km-sheet'),l=stack.filter(isList).pop();if(had&&s&&l&&start(l)&&has(l,top())){light(list.querySelector('.cur'),true);return}up();return}
    if(c==='KeyP'&&!e.repeat&&isList(top())){up();return}
    if(c==='ArrowDown'||c==='KeyS'||c==='Tab'&&!e.shiftKey){e.preventDefault();move(1)}else if(c==='ArrowUp'||c==='KeyW'||c==='Tab'){e.preventDefault();move(-1)}
    else if(c==='ArrowRight'||c==='ArrowLeft'||c==='KeyD'||c==='KeyA'){e.preventDefault();const k=c==='ArrowRight'||c==='KeyD'?1:-1;if(!lit)return;const s=lit.querySelector&&lit.querySelector('.km-seg'),i=lit.querySelector&&lit.querySelector('input[type=range]');if(s)s.step(k);else if(i){k>0?i.stepUp():i.stepDown();i.oninput();i.onchange()}else if(k>0&&lit.matches('.km-i.cur'))first();else if(k<0&&lit.closest('.km-sheet')&&!lit.closest('.km-save,.km-acts'))light(list.querySelector('.cur')||lit,true);else if(lit.closest('.km-save,.km-acts'))move(k)}
    else if((c==='Enter'||c==='Space'||c==='NumpadEnter')&&!e.repeat){e.preventDefault();if(!lit)return;const s=lit.querySelector('.km-seg'),m=lit.querySelector('.km-spk'),b=lit.matches('button')?lit:lit.querySelector('.km-b');if(s){const n=s.children.length,i=[...s.children].findIndex(x=>x.classList.contains('on'));s.children[(i+1)%n].click()}else if(m)m.click();else if(lit.km&&lit.matches('.cur'))first();else if(b)b.click()}},true);
  let W0=wide();addEventListener('resize',()=>{if(!on()||covered)return;const w=wide();if(w!==W0){W0=w;const t=top();if(start(t))stack.push(start(t));draw();first()}});
  root.addEventListener('contextmenu',e=>e.preventDefault());
  // while the buttons are being moved about the menu steps aside, and "back" ends the moving
  function cover(end){covered=end;root.style.display='none';document.body.classList.remove('kmon')}
  function uncover(){covered=null;if(!on())return;root.style.display='block';document.body.classList.add('kmon');wind();draw();first()}
  return{pages:X.pages,cover,uncover,open:p=>open(p,true),push:p=>{const l=stack.filter(isList).pop();if(l&&has(l,p))stack.length=stack.lastIndexOf(l)+1;open(p)},up,close,refresh,on,redraw:k=>{if(on()&&!covered){const s=rows.scrollTop;draw();rows.scrollTop=s;const e=k&&rows.querySelector(`[data-key="${k}"]`);if(e)light(e,true);else first()}},top}}
