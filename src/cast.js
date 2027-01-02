// ===== the people of Solvik as actors: who stands where, how they walk between the houses, the little mark over a head that waits for a word,
// and a talk: the picture is on the one who speaks, a press goes to the next words. Both the day before the Night of Ash and the three days after it use it.
import * as THREE from 'three';
import {zombieModel,foeAnim,boneAt,BONE} from './foes.js';
import {way} from './guide.js';
const {sin,cos,atan2,hypot,PI,min,max,ceil,abs}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},wrap=a=>atan2(sin(a),cos(a));
export const NAME={ulf:'Ульф',gunnar:'Гуннар',torstein:'Торстейн',tora:'Тора',hakon:'Хакон',arne:'Арне',solveig:'Сольвейг',astrid:'Астрид',kari:'Кари',brand:'Бранд',ingrid:'Ингрид',eyvind:'Эйвинд',signe:'Сигне',bjorn:'Бьорн',halli:'Халли',frida:'Фрида',eirik:'Эйрик',asne:'Асне',liv:'Лив',sven:'Свен',orm:'Орм',tord:'Торд',leif:'Лейф',vigi:'Вигги',roald:'Роальд'};
export const SIZE={ulf:1.09,gunnar:1.07,torstein:.97,tora:.92,hakon:1.05,arne:.72,solveig:.7,astrid:.95,kari:.96,brand:1.1,ingrid:.97,eyvind:1.02,signe:.96,bjorn:.99,halli:.94,frida:.97,asne:.97,liv:.66,sven:1.01,orm:1.03,tord:1.06,leif:.98,vigi:1.06,roald:1.02};
// four of them have no body of their own: the cloth is another colour
export const BODY={halli:'p_sven',frida:'p_ranveig',tord:'p_bjorn',leif:'p_geir',vigi:'p_brand',roald:'p_sven'},TINT={halli:[.72,.86,1.12],frida:[1.12,.82,.72],tord:[1.3,1.26,1.16],leif:[.82,.9,1.1],vigi:[.62,.6,.7],roald:[.6,.62,.78]};
export const dressed=k=>{const o=zombieModel(BODY[k]||'p_'+k,null,false);if(TINT[k])o.own[1].color.setRGB(...TINT[k]);return o};
// sitting by the fire or at rest: on the ground, knees up, forearms on the knees. Kneeling and raised hands belong to the scenes that ask for them (KN, the oath, mourning), never to an ordinary rest
export const SIT={w:1,seat:1,ax:[-.5,-.5],az:[-.14,.14],el:[-.55,-.55],tilt:.12,hx:.06,jaw:.02,soft:1};
let MK=null;const markTex=()=>{if(MK)return MK;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.beginPath();x.ellipse(48,42,38,30,0,0,7);x.moveTo(34,66);x.lineTo(30,90);x.lineTo(56,70);x.fillStyle='#15171ce0';x.fill();x.lineWidth=4;x.strokeStyle='#d8a24a';x.beginPath();x.ellipse(48,42,38,30,0,0,7);x.stroke();x.fillStyle='#f0e4c8';for(const q of[-1,0,1]){x.beginPath();x.arc(48+q*17,42,5.5,0,7);x.fill()}MK=new THREE.CanvasTexture(c);MK.colorSpace=THREE.SRGBColorSpace;return MK};

// O: talks, met [ids], told(k) the kept answers, busy(on) a talk begins or ends, tools(o,dt), light(), picked(k,n), hidden() no marks now
export function makeCast(X,A,O){const {S,hero,scene,cam}=X,H=A.H,h=hero.position,men=[],v=V(),w=V();let T=0,choice=null;
 const who=k=>men.find(o=>o.id===k),dist=(p,x,z)=>hypot(p.x-x,p.z-z);
 function add(k,x,z){const o=dressed(k);o.g.scale.setScalar(SIZE[k]||1);o.g.position.set(x,H(x,z),z);scene.add(o.g);Object.assign(o,{id:k,n:NAME[k],c3:1,tx:x,tz:z,sp:1.2,wait:Math.random()*3,cd:0,hp:6});men.push(o);A.join(o);return o}
 function drop(o){scene.remove(o.g);for(const q of[o.sp_,o.ax,o.mk,o.lg])if(q)scene.remove(q);o.own.forEach(m=>m.dispose());const i=men.indexOf(o);if(i>=0)men.splice(i,1);A.leave(o)}
 function mark(o,on,dt=0){T+=dt;if(on&&!o.mk){o.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:markTex(),depthWrite:false,transparent:true,fog:false}));o.mk.scale.setScalar(.46);scene.add(o.mk)}if(o.mk){o.mk.visible=!!on&&o.g.visible&&!O.hidden();const p=o.g.position;o.mk.position.set(p.x,p.y+(o.sit?1.35:1.95)*o.g.scale.x+.28+.04*sin(performance.now()/385+p.x),p.z)}}
 function put(o,x,z,ry){o.g.position.set(x,H(x,z),z);o.tx=x;o.tz=z;if(ry!==undefined)o.g.rotation.y=ry;o.g.visible=true}
 // the way round the houses: worked out once for each goal (again when he is stuck), then he walks from bend to bend
 const Q={x:0,z:0},free=(x,z)=>{Q.x=x;Q.z=z;return !X.pl().push(Q,.32)};
 function bend(o,p){const n=performance.now();if((o.wtx===undefined||hypot(o.tx-o.wtx,o.tz-o.wtz)>1.5||o.lost)&&n-(o.wn||0)>900){o.wtx=o.tx;o.wtz=o.tz;o.wn=n;o.lost=0;o.way=hypot(o.tx-p.x,o.tz-p.z)>1.6?X.round?X.round.route(p,{x:o.tx,z:o.tz}):way(p,{x:o.tx,z:o.tz},free,.7):null;o.wi=1}
  const W=o.way;if(!W)return null;while(o.wi<W.length-1&&hypot(W[o.wi][0]-p.x,W[o.wi][1]-p.z)<.7)o.wi++;/* there is no way yet: he stops where it ends and looks again in a while, he does not push against the wall */if(W.cut&&o.wi===W.length-1&&hypot(W[o.wi][0]-p.x,W[o.wi][1]-p.z)<.8){if(n-o.wn>2200)o.lost=1;return 0}return W[o.wi]}
 function walk(o,dt,sp=1.2){const p=o.g.position,d=hypot(o.tx-p.x,o.tz-p.z),b=d>.3&&sp?bend(o,p):null,go=b!==0&&d>.3&&sp,dx=(b?b[0]:o.tx)-p.x,dz=(b?b[1]:o.tz)-p.z;/* people do not start or stop at once: they gather speed over a step or two, ease off as they arrive, slow down to turn, and always go where the body faces */if(go){let a=atan2(dx,dz);if((o.rt=(o.rt||0)-dt)>0)a+=o.rs*1.35;/* whoever stands in the way is passed on the right */for(const q of men){if(q===o||!q.g.visible||q.dead_||q.sit)continue;const ex=q.g.position.x-p.x,ez=q.g.position.z-p.z,l=hypot(ex,ez);if(l<1.5&&l>.01&&d>1.2){const f=wrap(atan2(ex,ez)-a);if(abs(f)<.9)a-=(f>=0?1:-1)*(1.5-l)*.8}}const er=wrap(a-o.g.rotation.y);o.g.rotation.y+=er*min(1,dt*(4+1.5/(.5+(o.vs||0))));const want=min(sp,.45+d*1.4)*max(.3,cos(min(1.5,abs(er))));o.vs=(o.vs||0)+(want-(o.vs||0))*min(1,dt*(want>(o.vs||0)?2.6:4.5));const y_=o.g.rotation.y,s=min(d,o.vs*dt),x0=p.x,z0=p.z;p.x+=sin(y_)*s;p.z+=cos(y_)*s;X.pl().push(p,.3);if(hypot(p.x-x0,p.z-z0)<s*.4){o.sk=(o.sk||0)+dt;if(o.sk>.3){o.sk=0;o.rs=-(o.rs||1);o.rt=.25+Math.random()*.35;o.lost=1}}else o.sk=0}else o.vs=0;p.y=H(p.x,p.z);return d}
 const turn=(o,x,z,dt,k=5)=>{const p=o.g.position;o.g.rotation.y+=wrap(atan2(x-p.x,z-p.z)-o.g.rotation.y)*min(1,dt*k)};
 // ---- a talk while he plays: the words go one after another, whoever speaks stops his work or walks beside him, and the player keeps his eye and his legs.
 // then: called at once, so the next task begins under the words; wait:1 calls it after the last word. along:1 the first of them keeps up with him.
 // What comes next waits for its turn, whoever begins it
 let now=null,deep=0;const line=[],CALM={w:.7,ax:[-.1,-.13],az:[-.05,.06],el:[-.3,-.34],tilt:.03,hx:.04,jaw:.02,soft:1};
 const text=l=>({t:l[0]?`${NAME[l[0]]}: «${l[1]}»`:l[1],s:1.7+l[1].length*.056});
 // those who stand and listen are not statues: now and then one nods, folds his arms, rubs his hands or puts them on his belt, shifts his weight
 const GEST=[{ax:[-.55,-.6],az:[.28,-.3],el:[-1.35,-1.3],tilt:.06},{ax:[-.1,-.1],az:[.55,-.55],el:[-1.5,-1.5],tilt:-.02},{ax:[-.65,-.6],az:[.12,-.12],el:[-1.45,-1.45],tilt:.08},{nod:1},{lean:1}];
 function listen(o,dt,p){const t=performance.now()/1000;let c={...CALM,jaw:jawOf(o),hx:.04+.04*sin(t/.9+p.x)};if(o.gT===undefined){o.gT=2+Math.random()*6;o.gU=0}
  if(o.gU>0){o.gU-=dt;const u=1-o.gU/2.4,k=sin(PI*Math.min(1,u))**.7,G=o.gG;if(G.nod)c.hx+=.18*k*Math.abs(sin(u*PI*3));else if(G.lean)c.tilt+=-.05*k;else{const L=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k);c={...c,ax:L(c.ax,G.ax),az:L(c.az,G.az),el:L(c.el,G.el),tilt:c.tilt+(G.tilt-c.tilt)*k,w:.7+.2*k}}}
  else if((o.gT-=dt)<=0){o.gT=4+Math.random()*7;o.gU=2.4;o.gG=GEST[Math.random()*GEST.length|0]}return c}
 const then_=q=>{const f=q.then;q.then=null;if(!f)return;deep++;try{f()}finally{deep--}};
 /* whoever speaks is heard out: what is begun meanwhile waits for him. If the story waits on him too, what has to follow the new words waits as well, so that nothing changes places */
 function live(q){if(q.k&&[now,...line].some(e=>e&&e.k===q.k&&e.i<e.L.length))return;if(now||line.length){if([now,...line].some(e=>e&&(e.then||e.ask)))q.wait=1;line.push(q);if(!q.wait)then_(q);return}now=q;if(!q.wait)then_(q)}
 function fin(q){for(const o of q.cast){o.cp=null;if(o.g.visible&&!o.sit){o.tx=o.g.position.x;o.tz=o.g.position.z}}if(q.ask){choice={k:q.k,go:()=>{X.save();then_(q)},Q:{ask:q.ask}};X.offer(q.ask.t,q.ask.o.map((e,j)=>({i:(q.ask.i||['🤝','✋'])[j],n:e[0],d:e[1],f:'',k:j+1})),'tale')}else then_(q)}
 function tick(dt){if(!now){if(line.length)now=line.shift();else return}const q=now;/* a talk the story waits on holds the king where he stands; it lets go by itself half a second after the ticks stop */if(q.lock&&q.i<q.L.length&&!(S.fightT>0))S.talkLock=performance.now()+500;/* never while something hunts him */q.lt+=dt;q.step&&q.step(dt,max(0,q.i));if(now!==q)return;if(S.talkOn&&(q.i>=0||q.late))q.lt=0;if(q.i<0&&S.talkOn&&(q.late||X.telling&&X.telling()))return;if(q.i<0||q.lt>.35){q.i++;q.lt=0;if(q.i>=q.L.length){now=null;fin(q);return}q.on&&q.on(q.i);X.talk(text(q.L[q.i]))}}
 const speaks=o=>!!now&&now.i>=0&&now.i<now.L.length&&S.talkOn&&now.L[now.i][0]===o.id,jawOf=o=>speaks(o)?.05+.16*max(0,sin(performance.now()/110))*max(0,sin(performance.now()/430+.4)):.02;
 // the body of one who takes part. False: he is not in the talk, or he goes on with his work and only his lips move
 function body(o,dt,busy){const q=now;if(!q||q.stay||!q.cast.includes(o)||!o.g.visible||busy&&o!==q.lead)return false;const p=o.g.position,d=dist(h,p.x,p.z);
  if(q.along&&o===q.lead&&!o.sit&&d>2.3){const a=atan2(p.x-h.x,p.z-h.z);o.tx=h.x+sin(a)*1.6;o.tz=h.z+cos(a)*1.6;walk(o,dt,cl(d*1.5,1.6,7));o.cp=null}
  else{if(!o.sit&&d<14)turn(o,h.x,h.z,dt,4);if(!o.sit)p.y=H(p.x,p.z);o.cp=o.sit?{...SIT,jaw:jawOf(o),hx:.02}:listen(o,dt,p)}
  foeAnim(o,dt,d<9?{at:[h.x,h.y,h.z]}:{});O.tools(o,dt);return true}
 const say=(...l)=>{const L=l.filter(Boolean);if(!L.length)return;if(!now&&!line.length)return X.talk(...L);const m=now&&now.words?now:line.find(q=>q.words);if(m)m.L.push(...L.map(t=>['',t]));else line.push({words:1,L:L.map(t=>['',t]),cast:[],i:-1,lt:0})};
 // the words that are left are not said, but what had to follow them follows
 function hush(){S.talkLock=0;while(now||line.length){const q=now||line.shift();now=null;q.i=q.L.length;if(q.then||q.ask)fin(q)}}
 function quiet(){now=null;line.length=0;S.talkLock=0}
 // E: pose(o,i,lt) and view(i,lt) of its own, where the words are said lying or running
 function talk(k,then,E_={}){const Q=O.talks[k];if(!Q)return then&&then();O.met.includes(k)||O.met.push(k);const L=[...Q.l,...(E_.more||[])],cast=[...new Set(L.map(q=>q[0]).filter(q=>q!=='eirik'&&q))].map(who).filter(Boolean),lead=who(E_.lead||Q.lead||k)||cast[0];if(lead&&!cast.includes(lead))cast.push(lead);
  const W=!!(E_.wait||Q.wait||Q.ask),along=E_.along||Q.along;
  // control: 'locked' the king stands and listens (what the story waits on), 'free' he goes on; unsaid, a talk the story waits on is locked unless its speaker walks with him
  live({k,L,cast,lead,then,wait:W,lock:(E_.control||Q.control||(W&&!along?'locked':'free'))==='locked',ask:Q.ask,stay:E_.stay,along:E_.along||Q.along,keep:E_.keep,late:E_.late,on:E_.on,step:E_.step,i:-1,lt:0});}
 function pick(k){const q=choice;choice=null;if(!q)return;O.picked(q.k,k);const r=q.Q.ask.r&&q.Q.ask.r[k-1];if(r)X.talk(r);q.go()}
 return{men,who,add,drop,mark,put,walk,turn,talk,pick,dist,tick,body,say,hush,quiet,jaw:jawOf,speaks,/* something important has to follow these words */get waits(){return !!now&&!!(now.then||now.ask)},get talking(){return !!now||line.length>0}}}
