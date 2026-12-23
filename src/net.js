// ===== friends: Apps Script introduces the browsers to each other, then they talk directly (WebRTC)
export const VER=1;
const SERVER=()=>window.BK_SERVER||'',ICE=()=>[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'},...(window.BK_TURN||[])];
export const online=()=>!!SERVER();
export const NET={on:false,role:'',me:0,peers:new Map(),id:'',token:'',info:null,srv:'',onOpen(){},onClose(){},onMsg(){},onBin(){}};
export const ERR={name:'Напиши имя, чтобы друзья тебя узнали',gone:'Эта битва уже закончилась',full:'Все места заняты',pass:'Пароль не подошёл',wait:'Слишком много неверных паролей. Попробуй через десять минут',ver:'У тебя и у главы рода разные версии игры. Обновите страницу оба',crowded:'Сейчас слишком много битв. Попробуй чуть позже',busy:'Сервер занят. Попробуй ещё раз',net:'Нет связи с сервером. Проверь интернет',link:'Не удалось соединиться напрямую. Попробуйте другую сеть: например, домашний интернет вместо мобильного',bad:'Сервер не понял запрос. Обнови страницу'};
export async function api(o,ms=15000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(SERVER(),{method:'POST',body:JSON.stringify(o),signal:c.signal,redirect:'follow'});return JSON.parse(await r.text())}catch(e){return{err:'net'}}finally{clearTimeout(t)}}
export const rooms=async()=>{const r=await api({a:'list'});return r.err?null:r.rooms};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// all addresses are collected first, so that one letter there and one back is enough
const gathered=pc=>new Promise(r=>{let done=false,t=0;const end=()=>{if(!done){done=true;clearTimeout(t);r()}};if(pc.iceGatheringState==='complete')return end();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState==='complete'&&end());pc.addEventListener('icecandidate',e=>{if(e.candidate&&/srflx|relay/.test(e.candidate.candidate)){clearTimeout(t);t=setTimeout(end,500)}});t=setTimeout(end,3500)});
function peer(pid,name,color){const p={pid,name,color,seen:performance.now(),open:false,r:null,u:null,pc:new RTCPeerConnection({iceServers:ICE()})};
  p.wire=ch=>{ch.binaryType='arraybuffer';p[ch.label]=ch;ch.onopen=()=>{if(!p.open&&p.r&&p.r.readyState==='open'&&p.u&&p.u.readyState==='open'){p.open=true;p.seen=performance.now();NET.onOpen(p)}};ch.onmessage=e=>{p.seen=performance.now();if(typeof e.data==='string'){let m;try{m=JSON.parse(e.data)}catch(x){return}NET.onMsg(p,m)}else NET.onBin(p,e.data)};ch.onclose=()=>drop(p,'left')};
  p.pc.addEventListener('connectionstatechange',()=>{if(p.pc.connectionState==='failed')drop(p,p.open?'lost':'link')});return p}
export function drop(p,why){if(p.gone)return;p.gone=true;NET.peers.delete(p.pid);try{p.pc.close()}catch(e){}NET.onClose(p,why)}
export function send(p,m){if(p.r&&p.r.readyState==='open')try{p.r.send(typeof m==='string'?m:JSON.stringify(m))}catch(e){}}
// a late position is worth nothing: if the line is busy, this one is skipped
export function sendBin(p,b){if(p.u&&p.u.readyState==='open'&&p.u.bufferedAmount<6e4)try{p.u.send(b)}catch(e){}}
export function all(m,but){const s=typeof m==='string'?m:JSON.stringify(m);for(const p of NET.peers.values())if(p.open&&p.pid!==but)send(p,s)}
export function checkAlive(){const n=performance.now();for(const p of[...NET.peers.values()])if(n-p.seen>(p.open?16000:30000))drop(p,p.open?'lost':'link')}

// ===== the head of the clan
let loopId=0;
async function admit(j){let pid=1;while(NET.peers.has(pid))pid++;if(pid>=NET.info.max)return;const p=peer(pid,j.name,j.color);NET.peers.set(pid,p);p.pc.addEventListener('datachannel',e=>p.wire(e.channel));
  try{await p.pc.setRemoteDescription({type:'offer',sdp:j.offer});await p.pc.setLocalDescription(await p.pc.createAnswer());await gathered(p.pc);const r=await api({a:'answer',id:NET.id,token:NET.token,jid:j.jid,answer:p.pc.localDescription.sdp});if(r.err)drop(p,'link')}catch(e){drop(p,'link')}}
const talk=pass=>api({a:'host',id:NET.id,token:NET.token,info:{...NET.info,ver:VER},...(pass===undefined?{}:{pass})});
export async function openRoom(info,pass,fix){NET.info=info;NET.id=fix?fix.id:'';NET.token=fix?fix.token:'';const r=await talk(pass||'');if(r.err)return r;Object.assign(NET,{on:true,role:'host',me:0,id:r.id,token:r.token,srv:'ok'});NET.pass=pass||'';const my=++loopId;
  (async()=>{while(my===loopId&&NET.on){const full=NET.info.players>=NET.info.max;for(let i=0;i<(full?40:6)&&my===loopId&&NET.on&&(full?NET.info.players>=NET.info.max:!NET.poke);i++)await wait(500);NET.poke=false;if(my!==loopId||!NET.on)return;const q=await talk(NET.pass);if(my!==loopId||!NET.on)return;NET.srv=q.err?'bad':'ok';if(q.err==='token'){NET.id=NET.token='';continue}if(q.err){await wait(4000);continue}NET.id=q.id;NET.token=q.token;for(const j of q.joins||[])admit(j)}})();return r}

// ===== a guest
export async function joinRoom(id,pass,name,color,step=()=>{},max=40000){const p=peer(0,'',0);NET.peers.clear();NET.peers.set(0,p);p.wire(p.pc.createDataChannel('r',{ordered:true}));p.wire(p.pc.createDataChannel('u',{ordered:false,maxRetransmits:0}));let fin=false;
  const ready=new Promise(r=>{const o=NET.onOpen,c=NET.onClose;NET.onOpen=q=>{fin=true;NET.onOpen=o;NET.onClose=c;Object.assign(NET,{on:true,role:'guest',id});r({ok:1});o(q)};NET.onClose=(q,why)=>{NET.onOpen=o;NET.onClose=c;r({err:why==='left'?'link':why})}});
  step('Ищу дорогу к замку…');try{await p.pc.setLocalDescription(await p.pc.createOffer())}catch(e){drop(p,'link');return ready}await gathered(p.pc);step('Стучусь в ворота…');
  const j=await api({a:'join',id,pass,name,color,ver:VER,offer:p.pc.localDescription.sdp});if(j.err){drop(p,j.err);return ready}
  step('Глава рода открывает ворота…');(async()=>{const t0=performance.now();while(!fin&&!p.gone){await wait(1200);if(performance.now()-t0>max)return drop(p,'link');const a=await api({a:'poll',id,jid:j.jid});if(a.answer){try{await p.pc.setRemoteDescription({type:'answer',sdp:a.answer})}catch(e){return drop(p,'link')}await wait(15000);if(!fin)drop(p,'link');return}}})();return ready}
export function quit(){loopId++;if(!NET.on&&!NET.peers.size)return;const h=NET.role==='host';if(h&&NET.id)try{navigator.sendBeacon(SERVER(),JSON.stringify({a:'close',id:NET.id,token:NET.token}))}catch(e){}NET.on=false;NET.role='';NET.me=0;for(const p of[...NET.peers.values()]){p.gone=true;try{p.pc.close()}catch(e){}}NET.peers.clear();NET.id=NET.token=''}
