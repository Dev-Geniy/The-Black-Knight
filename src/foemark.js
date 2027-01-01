// ===== where the last of them are. While a fight asks for every one of them, and none stands close, the compass shows a red tooth for each
// of the four nearest and says how far the nearest is. It goes out as soon as one is near enough to be seen and heard.
const CSS=`.foemk{position:absolute;left:50%;top:calc(38px + env(safe-area-inset-top));width:0;height:0;margin-left:-5px;border:5px solid #0000;border-bottom:9px solid #ff4a2e;border-top:0;filter:drop-shadow(0 0 4px #000);opacity:0;transition:opacity .35s;pointer-events:none}
.foemk.first{margin-left:-7px;border-width:0 7px 12px}.foemk i{position:absolute;top:13px;left:-40px;width:80px;text-align:center;font:400 15px Forum,serif;color:#ffb09a;text-shadow:0 1px 3px #000,0 0 6px #000}
.foemk.gold{border-bottom-color:#ffc24a}.foemk.gold i{color:#ffe0a0}
@media (orientation:portrait){.touch .foemk{top:calc(80px + env(safe-area-inset-top))}}@media (max-width:620px){.foemk{top:calc(80px + env(safe-area-inset-top))}}`;
const N=4,NEAR=12,LEAVE=17,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(x,a,b)=>x<a?a:x>b?b:x;
export function makeFoeMarks(hud,comp){let E=null,was=false,on=false,t=0,L=[];
 const make=()=>{const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);E=[...Array(N)].map((_,i)=>{const e=document.createElement('div');e.className='foemk'+(i?'':' first');if(!i)e.appendChild(document.createElement('i'));hud.appendChild(e);return e})};
 return{get on(){return on},/* foes: those the fight asks for, or null */step(dt,h,yaw,foes,gold){if(!foes){if(on){on=false;for(const e of E)e.style.opacity=0}L=[];return}
  if((t-=dt)<=0){t=.15;L=foes.map(z=>[Math.hypot(z.g.position.x-h.x,z.g.position.z-h.z),z]).sort((a,b)=>a[0]-b[0]).slice(0,N);const d=L.length?L[0][0]:0;on=L.length>0&&(on?d>NEAR:d>LEAVE||L.length&&d>NEAR&&foes.length<=3)}
  if(!E){if(!on)return;make()}if(gold!==was)for(const e of E)e.classList.toggle('gold',was=gold);const W=comp.clientWidth/2;for(let i=0;i<N;i++){const e=E[i],q=L[i];e.style.opacity=on&&q?i?.7:1:0;if(!on||!q)continue;const p=q[1].g.position,a=wrap(Math.atan2(p.x-h.x,p.z-h.z)-yaw);e.style.transform=`translateX(${cl(-a*57.3*2,-W+8,W-8)}px)`;if(!i){const s=Math.round(Math.hypot(p.x-h.x,p.z-h.z))+' м';if(e.firstChild.textContent!==s)e.firstChild.textContent=s}}}}}
