// The other windows of the game in the cloth and iron of the pause menu: dark cloth, one red button to go on, a light plate on what is chosen.
// The title screen and the choices on level-up, decree, contract and fate keep their own look.
import {IRON,HOT,RIBBON,RIBBONH} from './menulook.js';
const W=':is(.screen:not(#start):not(#levelup):not(.km),#start>:is(.mode,.maps,.clan,.kings))',B=W+' button:where(:not(.hues button):not(#colors button):not(#crests button):not(.stones button):not(.reel-a):not(#shoprows button):not(.ksw button):not(.mswitch button))';
const CSS=`
:root{--k-ink:#15171c;--k-bone:#e9dfca;--k-mut:#aaa394;--k-red:#a01a24;--k-line:#565d6a;--k-seam:#9b7a3e}
.screen:not(#start):not(#levelup){background:linear-gradient(90deg,#06070ab8,#0b0c10f2 24% 76%,#06070ab8)!important;color:var(--k-bone);font:400 18px/1.35 Philosopher,Georgia,serif;gap:14px}
#start>:is(.mode,.maps,.clan,.kings){background:linear-gradient(#0b0c10eb,#0b0c10c7 40%,#0b0c10f2)!important}
${W} :is(h1,h2){font:400 38px/1.12 Forum,Philosopher,serif!important;color:var(--k-bone)!important;text-shadow:none!important}
${W} h3{font:400 24px/1.2 Forum,serif!important;color:var(--k-bone)!important;text-shadow:none}
${W} p,.ask{color:var(--k-mut);opacity:1;font-size:18px}
${B}{min-height:52px;padding:8px 26px!important;font:400 19px/1.15 Philosopher,serif!important;color:var(--k-bone)!important;background:none!important;border:${IRON};border-radius:0!important;clip-path:none!important;box-shadow:none!important;text-shadow:0 1px 3px #000;filter:none!important}
${B}:is(:hover,:focus-visible):not(:disabled){outline:none;border:${HOT};color:#fff3d8!important}${B}:disabled{opacity:.45;cursor:default}
${W} button.big{min-height:62px;padding:8px 56px 8px 44px!important;font:400 26px/1.1 Forum,Philosopher,serif!important;color:#fff1d2!important;background:none!important;border:${RIBBON};box-shadow:none!important}${W} button.big:disabled{filter:grayscale(.9)!important}
${W} button.big:is(:hover,:focus-visible):not(:disabled){border:${RIBBONH}}
${W} .seg{gap:0;padding:0;border-radius:0;background:#0a0b0e;box-shadow:inset 0 0 0 1px var(--k-line);border:0}${W} .seg button{min-height:48px;padding:5px 20px!important;background:none!important;box-shadow:none!important;font-size:18px!important}${W} .seg button+button{border-left:1px solid #ffffff14!important}
${W} .seg button.sel{background:var(--k-bone)!important;color:var(--k-ink)!important;font-weight:700!important}
${W} header button[aria-label]{min-width:52px;padding:0!important;font-size:24px!important}
/* clans, names */
.clan .cols h3{margin-bottom:12px}.clan .roomrow{padding:12px 16px!important;text-align:left}.clan .roomrow b{color:var(--k-bone)}
${W} :is(input[type=text],#nick,#cname,#cpass,#invlink,select){color:var(--k-bone);background-color:#0a0b0e!important;border:1px solid var(--k-line);border-radius:0;min-height:48px;font-size:18px}${W} label,${W} .lab{color:var(--k-mut);font-size:16px}
${W} :is(#crests,#colors,.hues) button.sel{box-shadow:0 0 0 3px var(--k-bone)!important}${W} #crests button{background:#1d2027!important;border-radius:0!important;box-shadow:inset 0 0 0 1px var(--k-line)}
${W} #askerr{color:#ff9a80;padding:0;margin:0}
/* the end of a battle */
#over #stats{font-size:19px;color:#d6cebd}#over #stats b{color:var(--k-bone)}#over #choice button{width:300px;padding:22px!important}#over #choice b{font:400 25px Forum,serif!important;color:var(--k-bone)}
/* forge and journal of the island, the map */
#isleforge,#islejour{background:#06070ab8}.ibox{padding:28px 32px;color:var(--k-bone);background:linear-gradient(90deg,#0000003d,#0000 9% 91%,#0000003d),repeating-linear-gradient(90deg,#ffffff08 0 1px,#0000 1px 3px),#17191ff7;border:0;box-shadow:inset 0 0 0 9px #17191f,inset 0 0 0 11px var(--k-seam),0 20px 50px #000b}.ibox h2{font-size:35px;color:var(--k-bone);text-shadow:none}.ibox p{color:var(--k-mut)}.ibox h3{color:var(--k-bone);font-size:24px}
#frows button{color:#d6cebd;background:none;border:${IRON};border-radius:0;box-shadow:none;font-size:17px}#frows button b,#jlist li b{color:var(--k-bone)}#frows button u{color:var(--k-mut)}#frows button em{color:var(--k-bone);font-weight:700}#frows button:not(.off):hover,#frows button:not(.off):focus-visible{outline:none;background:none;border:${HOT}}#frows button.off{opacity:.55}#frows button.off em{color:var(--k-mut)}
.ibox{display:flex;flex-direction:column;overflow:hidden}.ibox>*{flex:none}.ibox>:is(#jlist,#frows){flex:0 1 auto;min-height:0;overflow:auto;touch-action:pan-y}.ibox .ishut{align-self:flex-start;margin:14px 0 0}
#frows button{display:grid;grid-template-columns:1fr auto;gap:3px 14px;align-content:start;text-align:left}#frows button :is(span,em){grid-column:1/-1;text-align:left;margin:0}#frows button u{justify-self:end;align-self:center}
#jlist li.now{margin:2px 0 6px;padding:10px 16px;background:var(--velvet,none) 0 50%/100% 100%,#4c0f1b}#jlist li.now b{color:#fff6e4}#jlist li.now span{color:#ffe9dc}
.ibox .ishut,#isleclose{min-height:50px;padding:8px 26px;font:400 19px Philosopher,serif;color:var(--k-bone);background:none;border:${IRON};border-radius:0;box-shadow:none;text-shadow:0 1px 3px #000}.ibox .ishut:hover,#isleclose:hover{border:${HOT}}#isleclose{min-height:42px;padding:4px 14px}#islemap{background:#0b0c10ed}#islemap h2{color:var(--k-bone);text-shadow:none}#islefound{color:var(--k-mut)}
@media (max-height:560px){${W} :is(h1,h2){font-size:27px!important}${W} p,.ask{font-size:16px}${B}{min-height:44px;padding:5px 18px!important;font-size:17px!important}${W} button.big{min-height:48px;font-size:21px!important;padding:5px 42px 5px 26px!important}${W} .seg button{min-height:42px;padding:3px 14px!important;font-size:16px!important}.screen:not(#start):not(#levelup){gap:8px}.ibox{padding:18px 24px}.ibox h2{font-size:27px}${W} header button[aria-label]{min-width:44px}#over #choice button{padding:12px!important}#clanask .form{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;width:min(640px,92vw);max-width:none}#clanask .form>:is(.lab,#askerr){grid-column:1/-1}#askpassl{grid-row:1;grid-column:2}#clanask :is(label,.lab){margin-bottom:6px}#askcrest svg{height:32px}}
@media (max-width:600px){${W} :is(h1,h2){font-size:30px!important}.ibox{padding:22px 20px}}
`;
export function skin(){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}
