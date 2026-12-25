// Own engraved icons instead of system emoji: the same everywhere, on any computer and phone
const G='linear-gradient(#ffe9a8,#e0a83c 48%,#8a5a16)',R='linear-gradient(#ff8a5a,#d8281a 55%,#6e0a0c)',S='linear-gradient(#f4f6fb,#a4acbc 52%,#555c6c)',B='linear-gradient(#e4d8c0,#b09a74 55%,#665234)',I='linear-gradient(#dff6ff,#7cc0e0 55%,#2c6a94)',V='linear-gradient(#e2c4ff,#9a54d8 55%,#441a74)',N='linear-gradient(#d4f0a8,#7ca83c 55%,#38561a)';
const st=d=>`<g fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='square'><path d='${d}'/></g>`,P={
coin:[G,'M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16a8 8 0 0 1 0-16zM7.4 15.6h9.2v1.7H7.4zM6.7 8.6l2.9 2.5L12 6.7l2.4 4.4 2.9-2.5-.8 5.9H7.5z'],
helm:[S,'M12 1.5C6.8 1.5 4 5.6 4 11v6l4.2 5.5L9.4 16 6.6 12.6 12 14.4l5.4-1.8L14.6 16l1.2 6.5L20 17v-6c0-5.4-2.8-9.5-8-9.500zM11.2 4h1.600v7h-1.600z'],
swords:[S,'M2.3 2.300l3.1.7L18.5 16.100l-2.2 2.200L3 5.400zM14.6 19.700l5-5 1.4 1.4-1.8 1.7 2.9 2.9-1.4 1.4-2.9-2.9-1.7 1.800zM21.7 2.300l-3.1.7L5.5 16.100l2.2 2.200L21 5.400zM9.4 19.700l-5-5L3 16.100l1.8 1.7-2.9 2.9 1.4 1.4 2.9-2.9 1.7 1.800z',1],
star4:[R,'M12 .800l2.7 8.5 8.5 2.7-8.5 2.700L12 23.200l-2.7-8.500L.8 12l8.5-2.700zm0 9.200a2 2 0 1 0 0 4a2 2 0 0 0 0-4z'],
ok:[N,'M2.5 12.500l3.2-2.7 4.1 4.400L18.7 3.600l3 2.500L10.2 20.500z'],no:[R,'M5 2.500l7 6.7 7-6.7 2.5 2.5-6.7 7 6.7 7-2.5 2.5-7-6.7-7 6.700L2.5 19l6.7-7-6.7-7z'],
note:[V,'M8.5 3.500L20.5 1v14.700a3.6 3.6 0 1 1-2.2-3.300V6.700L10.7 8.300v10.600a3.6 3.6 0 1 1-2.2-3.300z'],
hammer:[S,'M2.5 4.500L5 2.500h9.500c3.5 0 6 2.5 7 5.5-2-1.5-4-2-6.5-1.700V9.500H12.300v12H8V9.500H5L2.5 7.500z'],
bomb:[N,'M9 1.500h6V5h-1.200v1.300a8.2 8.2 0 1 1-3.6 0V5H9zM16 3l4.7 2.6-.9 1.7-4.3-2.200zM8 11.200a5 5 0 0 0-1 4.300l1.7-.4a3.3 3.3 0 0 1 .6-2.800z'],
star:[G,'M12 1.200l3.2 7 7.6.8-5.7 5.1 1.6 7.500L12 17.800l-6.7 3.8 1.6-7.500L1.2 9l7.6-.8z'],starx:['linear-gradient(#4a4650,#26242c)','M12 1.200l3.2 7 7.6.8-5.7 5.1 1.6 7.500L12 17.800l-6.7 3.8 1.6-7.500L1.2 9l7.6-.8z'],
meteor:[R,'M22.5 1.500l-8.2 8.600a6.7 6.7 0 1 1-4.7-2.400L14.5 2l-2.6 5.200zM8.8 11a3.3 3.3 0 1 0 0 6.600a3.3 3.3 0 0 0 0-6.600z'],
swap:[S,'M7.5 3v3.500H20v3H7.500V13L1.5 8zM16.5 11v3.500H4v3h12.500V21l6-5z'],bolt:[R,'M14.5.500L3.5 13.700h6.300L8 23.500l12.5-14H13.300z'],
fire:[R,'M12.3.800c.8 4.4 6.2 6.8 6.2 13A6.5 6.5 0 0 1 12 22.5 6.5 6.5 0 0 1 5.5 16c0-3.2 1.7-4.9 2.8-6.9.6 1.7 1.2 2.5 2.3 3.200C11.5 8.7 10.8 5 12.3.800zM12 14.500c-1.4 1.6-2.3 2.6-2.3 4a2.3 2.3 0 0 0 4.6 0c0-1.4-.9-2.4-2.3-4z'],
wall:[B,'M1.5 3.500h9.500v4.700H1.500zM12.7 3.500h9.800v4.700h-9.800zM1.5 9.800h5v4.700h-5zM8.2 9.800H17v4.700H8.200zM18.7 9.800h3.800v4.700h-3.800zM1.5 16.100h9.500v4.700H1.500zM12.7 16.100h9.800v4.700h-9.800z'],
castle:[S,'M3 22.500V8.500H1V3h2.500v2H5.500V3H8v5.500h-.500V11h2V6H8.500V1h2v1.800h3V1h2v5h-1v5h2V8.500H16V3h2.500v2h2V3H23v5.500h-2v14h-6.300V17a2.7 2.7 0 0 0-5.4 0v5.500z'],
aim:[R,'M10.9.800h2.200v4.300a7 7 0 0 1 5.8 5.800h4.300v2.200h-4.300a7 7 0 0 1-5.8 5.800v4.300h-2.200v-4.300a7 7 0 0 1-5.8-5.800H.800v-2.200h4.300a7 7 0 0 1 5.8-5.800zM12 7.200a4.8 4.8 0 1 0 0 9.600a4.8 4.8 0 0 0 0-9.600zm0 3a1.8 1.8 0 1 1 0 3.600a1.8 1.8 0 0 1 0-3.600z'],
turn:[S,'M12 3.500A9 9 0 1 0 21 12.500h-3.200A5.8 5.8 0 1 1 12 6.700V10l7.5-5L12 0z'],
glass:[G,'M5 1h14v2.800h-1.300c0 4-1.7 6.2-3.9 8.2 2.2 2 3.9 4.2 3.9 8.200H19V23H5v-2.800h1.300c0-4 1.7-6.2 3.9-8.200C8 10 6.3 7.8 6.3 3.800H5zM12 13.500c-1.8 1.6-3 3-3.3 5h6.600c-.3-2-1.5-3.4-3.3-5z'],
chest:[B,'M4.5 4h15A3 3 0 0 1 22.5 7v4.200H14.300V9.800H9.700v1.400H1.500V7A3 3 0 0 1 4.5 4zM1.5 13h8.200v2.500h4.600V13h8.200v7.500h-21z'],
play:[G,'M5 2.500l16 9.500L5 21.500z'],pause:[S,'M4.5 3h5v18h-5zM14.5 3h5v18h-5z'],
drone:[I,'M12 7.500a4.5 4.5 0 0 1 4.5 4.500v1.300h-9V12A4.5 4.5 0 0 1 12 7.500zM.8 7.500h7.400v1.800H5.500V12h-2V9.300H.800zM15.8 7.500h7.400v1.800h-2.700V12h-2V9.300h-2.700zM9.7 14.800h4.600L12 21z'],
burst:[R,'M12 .500l2 6.3 5.8-3.100L17.3 9.500l6.2 2.5-6.2 2.5 2.5 5.8-5.8-3.1-2 6.3-2-6.3-5.8 3.1 2.5-5.800L.5 12l6.2-2.5-2.5-5.800L10 6.800z'],
mag:[S,'M8 .800h8L17.2 5v14L15 23.200H9L6.8 19V5zM9.3 6.500v2h5.400v-2zM9.3 10.500v2h5.400v-2zM9.3 14.500v2h5.400v-2z'],
frost:[I,,0,st('M12 1.500v21M3 6.800l18 10.400M21 6.800L3 17.200M9 3.500l3 3 3-3M9 20.500l3-3 3 3M3.2 11l3.8-1.1-1-3.800M20.8 13l-3.8 1.1 1 3.800M20.8 11L17 9.900l1-3.800M3.2 13l3.8 1.1-1 3.8')],
blood:[R,'M12 .800c3 5.2 7.3 9.2 7.3 14.200a7.3 7.3 0 0 1-14.6 0C4.7 10 9 6 12 .800zM8 14.500a4 4 0 0 0 3.5 4.400v-1.800a2.3 2.3 0 0 1-1.8-2.600z'],
boot:[B,'M6.5 1h7.800l.7 9.8 6.5 4.400c1.2.9 1.4 3.7 1.2 5.800H15l-2-1.7-1.5 1.700H4V9z'],
shield:[S,'M12 .800l9.3 3v7.400c0 6-4 10-9.3 12-5.3-2-9.3-6-9.3-12V3.800zm0 3.400v15.300c3.7-1.8 6.2-4.6 6.2-8.500V6.200z'],
wrench:[S,'M21.7 5.200l-4 4-3.2-.7-.7-3.2 4-4a6.7 6.7 0 0 0-8.3 8.300L1.5 17.500l5 5 8-8a6.7 6.7 0 0 0 7.2-9.300z'],
gear:[S,,0,`<circle cx='12' cy='12' r='5.8' fill='none' stroke='#000' stroke-width='4.2'/><circle cx='12' cy='12' r='9.5' fill='none' stroke='#000' stroke-width='4' stroke-dasharray='3.730'/>`],
crown:[G,'M1.5 5.500l5.5 5L12 2l5 8.5 5.5-5-2.2 12H3.700zM3.7 19h16.600v2.500H3.700z'],
eye:[R,'M12 5.500C6 5.5 2.3 9.3.5 12c1.8 2.7 5.5 6.5 11.5 6.500S21.7 14.7 23.5 12C21.7 9.3 18 5.5 12 5.500zm0 2a4.5 4.5 0 1 1 0 9a4.5 4.5 0 0 1 0-9zM12 8.500l1.2 3.5-1.2 3.5-1.2-3.500z'],
orb:[V,'M12 1.500a8.3 8.3 0 0 1 5.3 14.700l2.2 6.300h-15l2.2-6.300A8.3 8.3 0 0 1 12 1.500zM9.3 5.400a5.3 5.3 0 0 0-2.5 4.200l1.9.2a3.4 3.4 0 0 1 1.6-2.800zM12 7l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z'],
bag:[G,'M8.3 1h7.400l-1.7 4C18.7 7.2 21.5 11.8 21.5 16c0 4.3-3.3 6.8-9.5 6.800S2.5 20.3 2.5 16C2.5 11.8 5.3 7.2 10 5zM8 17.200h8v1.500H8zM7.3 11l2.6 2.200L12 9.400l2.1 3.8 2.6-2.2-.7 5.200H8z'],
skull:[B,'M12 1.200C6.3 1.2 2.7 5.1 2.7 10.200c0 3 1.5 5.1 3.6 6.400v3.700a2 2 0 0 0 2 2h1.200v-2.500h1.400v2.500h2.200v-2.500h1.400v2.500h1.200a2 2 0 0 0 2-2v-3.700c2.1-1.3 3.6-3.4 3.6-6.4 0-5.1-3.6-9-9.3-9zM8.2 8.500a2.6 2.6 0 1 1 0 5.200a2.6 2.6 0 0 1 0-5.200zm7.6 0a2.6 2.6 0 1 1 0 5.200a2.6 2.6 0 0 1 0-5.200zM12 13.200l1.6 3.200h-3.200z'],
wind:[I,,0,st('M2 8.500h12.500a3 3 0 1 0-3-3M2 12.500h17a3 3 0 1 1-3 3M2 16.500h8.500a2.7 2.7 0 1 1-2.7 2.7')],
moon:[S,'M15.5 1.500A10.7 10.7 0 1 0 22.5 16 9.5 9.5 0 0 1 15.5 1.500z'],heart:[R,'M12 22.300C5 16.4 1 12.6 1 8a5.8 5.8 0 0 1 11-2.600A5.8 5.8 0 0 1 23 8c0 4.6-4 8.4-11 14.300z']};
P.up=[G,'M12 1.5l9.8 9.6h-6v11.4H8.2V11.1h-6zM12 5.4L7.4 9.9h3v10.4h3.2V9.9h3z'];P.down=[S,'M12 22.5L2.2 12.9h6V1.5h7.6v11.4h6zM12 18.6l4.6-4.5h-3V3.7h-3.2v10.4h-3z'];P.zoom=[S,'M10 1.8a8.2 8.2 0 1 0 5 14.7l5.6 5.7 2.2-2.2-5.7-5.6A8.2 8.2 0 0 0 10 1.8zm0 2.7a5.5 5.5 0 1 1 0 11a5.5 5.5 0 0 1 0-11z'];
P.bow=[R,'M5 1.500C14 3 21 10 22.5 19l-2.6.6C18.600 12 12.500 5.600 4.500 4.100zM3.600 4.500l1.500-.9L21 19.200l-1.200 1.200zM2 22l1.500-6 1.600 1.600L14.500 8.200l1.500 1.500-9.400 9.400L8 20.600z'];P.essence=[V,'M12 1.500l5.500 8.200L12 22.500 6.500 9.700zM12 5.300L9.300 9.700 12 16zM3 4l1 2.500L6.500 7.500 4 8.500 3 11 2 8.500-.5 7.500 2 6.500zM20.500 14l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z'];P.dagger=[S,'M12 .500l2.6 4.300v9h-5.200v-9zM6 14.600h12v2.400h-4.300v3.600a1.7 1.7 0 1 1-3.4 0V17H6z'];
const MAP={'🏹':'bow','🔮':'essence','⛓️':'swords','🗡️':'dagger','🪙':'coin','🥷':'helm','🪖':'helm','⚔️':'swords','✦':'star4','✔':'ok','✕':'no','💃':'note','🔨':'hammer','💣':'bomb','★':'star','☆':'starx','✈':'meteor','⇄':'swap','⚡':'bolt','🔥':'fire','🌋':'fire','🧱':'wall','🏰':'castle','⌖':'aim','🎯':'aim','↻':'turn','⏳':'glass','🛒':'chest','▶':'play','❚❚':'pause','🛸':'drone','💥':'burst','🧨':'burst','🔋':'mag','❄️':'frost','🩸':'blood','👟':'boot','🛡️':'shield','🔧':'wrench','⚙️':'gear','🏆':'crown','👑':'crown','👁️':'eye','🎁':'orb','💰':'bag','🧟':'skull','☠️':'skull','💨':'wind','🕊️':'moon','❤':'heart','⬆':'up','⬇':'down','🔍':'zoom','🛠️':'wrench','🛠':'wrench'};
// the outline of a sign, for a stone or a picture: w is the width of the line when it is drawn with a stroke
export const iconPath=k=>{const [,d,one,raw]=P[k]||P.star,m=raw&&/d='([^']+)'/.exec(raw);return m?{d:m[1],w:2.2}:{d,one}};
const css=Object.entries(P).map(([k,[c,d,one,raw]])=>`.ic-${k}{--m:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${raw||`<path fill-rule='${one?'nonzero':'evenodd'}' d='${d}'/>`}</svg>`)}");background:${c}}`).join('');
const el=document.createElement('style');el.textContent='.ic{display:inline-block;width:1.16em;height:1.16em;vertical-align:-.22em;font-style:normal;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;flex:none}'+css;document.head.appendChild(el);
const keys=Object.keys(MAP).sort((a,b)=>b.length-a.length),re=new RegExp('('+keys.map(k=>k.replace('\ufe0f','\ufe0f?')).join('|')+')\ufe0f?','u');
const name=t=>MAP[t]||MAP[t+'\ufe0f']||MAP[t.replace('\ufe0f','')];
function fix(n){let t=n.nodeValue,m;if(!t||!(m=re.exec(t)))return;const p=n.parentNode;if(!p||/^(STYLE|SCRIPT|TEXTAREA)$/.test(p.nodeName))return;const f=document.createDocumentFragment();while(m){if(m.index)f.append(t.slice(0,m.index));const i=document.createElement('ic-on');i.className='ic ic-'+name(m[1]);i.setAttribute('aria-hidden','true');f.append(i);t=t.slice(m.index+m[0].length);m=re.exec(t)}if(t)f.append(t);p.replaceChild(f,n)}
const walk=n=>{if(n.nodeType===3)fix(n);else if(n.nodeType===1){const w=document.createTreeWalker(n,4),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(fix)}};
walk(document.body);new MutationObserver(l=>{for(const r of l)if(r.type==='characterData')fix(r.target);else r.addedNodes.forEach(walk)}).observe(document.body,{childList:true,subtree:true,characterData:true});

// ===== hammered iron, stone, blood leather and old parchment, painted once at the start
let sd=77;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
function tex(n,fn,q){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);document.documentElement.style.setProperty('--'+q,`url(${c.toDataURL('image/jpeg',.82)})`)}
const spots=(c,n,k,a,b,col,o)=>{for(let i=0;i<k;i++){const x=r()*n,y=r()*n,R2=a+r()*b;for(const X of[-n,0,n])for(const Y of[-n,0,n]){if(x+X+R2<0||x+X-R2>n||y+Y+R2<0||y+Y-R2>n)continue;const g=c.createRadialGradient(x+X,y+Y,0,x+X,y+Y,R2);g.addColorStop(0,`rgba(${col},${o})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x+X-R2,y+Y-R2,R2*2,R2*2)}}};
tex(256,(c,n)=>{c.fillStyle='#1b1c22';c.fillRect(0,0,n,n);spots(c,n,90,8,26,'86,90,104',.17);spots(c,n,90,6,22,'0,0,0',.34);spots(c,n,16,8,20,'96,44,22',.12);for(let i=0;i<150;i++){c.strokeStyle=`rgba(${r()<.5?'190,196,212':'0,0,0'},${r()*.13})`;c.lineWidth=.5+r();c.beginPath();const x=r()*n,y=r()*n;c.moveTo(x,y);c.lineTo(x+r()*44-22,y+r()*20-10);c.stroke()}},'iron');
tex(256,(c,n)=>{c.fillStyle='#3a070c';c.fillRect(0,0,n,n);spots(c,n,70,10,30,'140,20,26',.2);spots(c,n,70,8,26,'0,0,0',.32);for(let i=0;i<1300;i++){c.fillStyle=`rgba(${r()<.5?'0,0,0':'220,90,80'},${r()*.12})`;c.fillRect(r()*n,r()*n,1.5,1.5)}},'blood');
tex(256,(c,n)=>{c.fillStyle='#c9b184';c.fillRect(0,0,n,n);spots(c,n,60,12,40,'236,216,170',.34);spots(c,n,50,8,34,'110,74,34',.17);for(let i=0;i<260;i++){c.strokeStyle=`rgba(90,58,26,${r()*.15})`;c.lineWidth=.6;c.beginPath();const x=r()*n,y=r()*n;c.moveTo(x,y);c.lineTo(x+r()*24-12,y+r()*5);c.stroke()}},'parch');
