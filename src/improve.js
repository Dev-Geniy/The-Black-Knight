// ===== Left Alt held: the mouse is free, and over every gun, wall and tower nearby hangs a plate with what can be done with it. A click on the plate does it at once.
const CSS=`#impr{position:fixed;inset:0;z-index:4;pointer-events:none;display:none}#impr.on{display:block}
#impr .p{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:3px;width:max-content;pointer-events:none}
#impr .p span{font:700 13px/1.1 Philosopher,serif;color:#ffe2a0;text-shadow:0 1px 2px #000,0 0 6px #000,0 0 6px #000}
#impr .r{display:flex;gap:4px}
#impr button{pointer-events:auto;cursor:pointer;font:700 15px/1.15 Philosopher,serif;color:#ffe7b0;padding:7px 11px;border:0;border-radius:3px;background:linear-gradient(#ffd98a2a,#0000 45%,#0007),#4c1016;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #c8923c,0 4px 12px #000a;transition:filter .12s}
#impr button.fix{background:linear-gradient(#b8e07a2a,#0000 45%,#0007),#24331a}
#impr button.off{color:#b8a888;background:#1b1716e0;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #5a4a30}
#impr button:hover{filter:brightness(1.4)}
#impr h5{position:absolute;left:50%;top:17%;transform:translateX(-50%);margin:0;font:400 19px Forum,Georgia,serif;color:#f0dfba;text-shadow:0 1px 2px #000,0 0 8px #000,0 0 8px #000;white-space:nowrap}`;
// X.list() gives what is near: {o, n: its name, at: [x,y] on the screen or null, b: [{t, c: price, off, cls, fn}]}; X.none: what to say when there is nothing
export function makeImprove(X){let el=null,on=false,t=0,seen='',row=[];
 const make=()=>{const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);el=document.createElement('div');el.id='impr';document.body.appendChild(el)};
 // plates do not cover one another: the farther one moves up
 const spread=()=>{for(const r of row)if(r.at&&(r.at[0]<-40||r.at[0]>innerWidth+40||r.at[1]<-40||r.at[1]>innerHeight+40))r.at=null;const L=row.filter(r=>r.at).sort((a,b)=>b.at[1]-a.at[1]),put=[];for(const r of L){const w=r.w/2+4,h=r.h+5;let [x,y]=r.at;x=Math.min(innerWidth-w,Math.max(w,x));y=Math.min(innerHeight-170,Math.max(h+58,y));if(y<275+h&&x<240+w)x=240+w;/* beside the bars and the small map */for(let i=0;i<12;i++){const q=put.find(q=>Math.abs(q.x-x)<q.w+w&&y>q.y-q.h&&y-h<q.y);if(!q)break;y=q.y-q.h-2}put.push({x,y,w,h});r.el.style.transform=`translate(${(x-r.w/2).toFixed(1)}px,${(y-r.h).toFixed(1)}px)`}for(const r of row)r.el.style.visibility=r.at?'':'hidden'};
 const draw=()=>{const l=X.list(),key=l.map(i=>[i.id,i.n,...i.b.map(b=>b.t+b.c+(b.off?1:0))].join()).join('|')||'none';if(key!==seen){seen=key;el.innerHTML='';row=l.map(i=>{const p=document.createElement('div');p.className='p';p.innerHTML='<span></span><div class="r"></div>';p.firstChild.textContent=i.n;for(const b of i.b){const k=document.createElement('button');k.className=(b.cls||'')+(b.off?' off':'');k.innerHTML=`${b.t} 🪙${b.c}`;k.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.button)return;b.fn();seen='';t=0});p.lastChild.appendChild(k)}el.appendChild(p);return{el:p,w:p.offsetWidth,h:p.offsetHeight,at:i.at}});if(!l.length){const h=document.createElement('h5');h.textContent=X.none;el.appendChild(h)}}else l.forEach((i,j)=>row[j].at=i.at);spread()};
 return{get on(){return on},show(v){if(v===on)return;if(!el)make();on=v;seen='';t=0;row=[];el.innerHTML='';el.classList.toggle('on',v)},
  step(dt){if(on&&(t-=dt)<=0){t=.03;draw()}}}}
