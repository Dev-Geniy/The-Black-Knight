// ===== raids on the king's castle in the campaign: when they come, what they cost and how the castle is won back.
// A day before the raid ravens gather over the towers: time to strengthen a side of the wall and to hire guards. At dusk the alarm sounds and the time runs.
// He comes in time: the whole battle is his. He is late: the garrison has beaten back some waves, but the walls are worn. He does not come: a strong
// garrison holds by itself, a weak one falls. A castle that has fallen stands in the hands of the dead, with no forge, no hall and no rest, until he drives them out
import * as THREE from 'three';
import {Kit,B,C,SP,K,M,planar,dotTex,toW} from './world.js';
import {atmo} from './isle.js';
import {least,levels,PLACES,FORGEAT} from './kingkeep.js';
const {sin,cos,min,max,round,floor,random}=Math,DUSK=.68,KEY='bk-raid',BASE='bk-raid-base';
export const KEEPS=21,MEN=6;
// who holds a castle that has fallen: kind, x, z, from which raid on he is there
const HOLD=[['chief',0,17.5,0],['walk',-6.5,20,0],['walk',7,15.5,0],['shield',-3.2,30,0],['shield',3.2,30,0],['skel',-12,37,0],['skel',12,37,0],['run',-16,2,1],['walk',16,-3,1],['armor',0,34,2],['run',9,42,2],['brute',-8,43,3],['skel',-14,-14,4],['armor',14,21,5]];
const VAN=[['walk',-7,46],['walk',6,45],['run',-2,50],['skel',10,53],['shield',2,44],['walk',-12,51]];
export function makeRaid(X){const {S,hero}=X;let r=null,band=[],g=null,sm=[],fl=[],bd=[],tro=null,saveT=0,said=0,T0=0;
 const R=()=>r||(r=X.store(KEY)||{n:0,d:0,on:0}),keep=()=>X.store(KEY,R()),at=()=>X.at(),far=()=>{const c=at();return Math.hypot(hero.position.x-c[0],hero.position.z-c[1])};
 // the castle as it stands; before the first raid it is the one he sees on the island
 const base=()=>{const o=X.store(BASE)||{v:6,map:0,s:{diff:1,gold:X.DIFF[1].gold+160},pads:[],slots:[],traps:[],kegs:[],squad:0},L=levels(o.slots.map(q=>q[0]));o.slots=L.map(l=>[l,1e9]);return o};
 const power=(b=base())=>{let n=0;b.slots.forEach(([l],i)=>n+=PLACES[i].t==='hq'?l*6:PLACES[i].t==='corner'?l*1.5:l);for(const p of b.pads)n+=2+1.5*p[3];for(const c of b.s.cats||[])n+=c*3;for(const c of b.s.tops||[])n+=c*2;return round(n+(b.squad||0)*2+/* the outer wall and the people of Solvik on it */(X.outer&&X.outer()?16:0))},need=(n=R().n)=>26+12*n;
 // never while the story leads him by the hand; after the armour he first gets used to his new strength: the village must be saved, and then two more quiet days pass
 const may=()=>!S.human&&(!S.tale0||S.tale0>=99)&&S.deed>=4,calm=()=>!S.cine&&!S.bossOn&&!S.ev&&!S.campOn&&!X.busy()&&!S.room&&S.down<=0&&!S.taleNight;
 const omen=()=>!R().on&&R().d>0&&S.clock>=R().d-.2,left=()=>(R().d+DUSK-S.clock)*24;
 const gate=()=>{const c=at();return[c[0],c[1]+34]},mmss=t=>`${floor(t/60)}:${String(floor(t%60)).padStart(2,'0')}`;
 function drop(){for(const q of band)X.gone(q.z);band=[]}
 // the men of the dead stand there only while he is near; those he has killed stay killed
 function people(L,seen){const d=far(),c=at(),k=seen.kl=seen.kl||[];if(d>235||S.room){if(band.length)drop();return}if(!band.length&&d<190)L.forEach(([t,x,z,n=0],i)=>{if(n<=R().n&&!k.includes(i)){/* the outer yard (burg.js) keeps their vanguard before its own gate */const q=X.foe(t,c[0]+x,c[1]+z+(L===VAN&&X.outer&&X.outer()?34:0),{keep:KEEPS,gr:KEEPS,now:1});band.push({i,z:q})}});
  let ch=0;for(const q of band)if(q.z.dead&&!k.includes(q.i)){k.push(q.i);ch=1}if(ch)keep()}
 const count=L=>L.filter(([,,,n=0],i)=>n<=R().n&&!(R().kl||[]).includes(i)).length;
 // what the people of the island see: the walls as they were built, the guns, the men, the spoils at the gate
 function look(){const P=X.pl();if(!P||!P.castleSet)return;const b=base(),q=R();P.castleSet(b.slots.map(s=>s[0]));P.castleGuns(b.pads.map(p=>[p[0],p[1],p[2],p[3],p[4]||0,X.high(p[1],p[2])]));X.court({at:[at()[0],X.y(),at()[1]],lv:b.slots[16][0],cats:b.s.cats||[],tops:b.s.tops||(b.slots[16][0]>1?[1,1,1,1]:[]),held:S.raid===2});spoils(min(8,q.n))}
 function spoils(n){const G=X.pl().castleG;if(!G)return;if(!tro){tro=new THREE.Group();const m=atmo(M(0xffffff,{vertexColors:true,roughness:.9,envMapIntensity:.2,side:THREE.DoubleSide}));for(let i=0;i<8;i++){const s=i%2?1:-1,a=new Kit(),h=3+i%3*.35;
   a.a(C(.05,.08,h,7),0x4a3626,[0,h/2,0]).a(B(.9,.07,.07),0x4a3626,[0,h-.55,0]).a(SP(.19,10,8),0xd8cfb8,[0,h+.1,.02],[0,0,0],[.9,1.1,1]).a(B(.17,.12,.16),0xcabfa5,[0,h-.07,.07]);for(const e of[-1,1])a.a(SP(.045,6,5),0x140d0a,[e*.07,h+.12,.17]).a(K(.05,.42,5),0x2a2422,[e*.2,h+.3,0],[0,0,-e*.6]);
   for(let j=0;j<4;j++)a.a(B(.19,.95+(j*7+i*3)%5*.16,.03),j%2?0x5a1414:0x2c1a1a,[-.3+j*.2,h-1.08-(j*7+i*3)%5*.08,.02],[.04*(j%3),0,.03*(j-1.5)]);
   const o=new THREE.Mesh(planar(a.geo(),.6),m);o.castShadow=true;o.position.set(s*(7.1+i%3*.3),0,29.6+(i>>1)*3.1);o.rotation.set(.04*s,-s*.35,s*.05);tro.add(o)}}
  if(tro.parent!==G)G.add(tro);tro.children.forEach((o,i)=>o.visible=i<n)}
 // smoke over the castle is seen from every shore; ravens the day before
 function sky(dt){const on=S.raid,c=at(),land=X.land();if(!land)return;const om=may()&&omen();if(!g){if(!on&&!om)return;g=new THREE.Group();const mk=(col,add)=>new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:col,transparent:true,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
   for(let i=0;i<18;i++){const s=mk(i%3?0x15110f:0x2a211c);s.k=i/18;s.a=random()*6.3;sm.push(s);g.add(s)}for(const [x,y,z] of[[-14,3,25],[12,3,25.5],[-25.5,3,8],[25.5,3,-9],[3,9,8],[-6,1.5,19],[8,1.5,14]]){const s=mk(0xff7a28,1);s.p=[x,y,z];fl.push(s);g.add(s)}
   const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.45,0,0,-.35,1.25,0,-.1,0,0,.45,-1.25,0,-.1,0,0,-.35],3));const bm=new THREE.MeshBasicMaterial({color:0x07070a,side:THREE.DoubleSide,fog:false});for(let i=0;i<11;i++){const o=new THREE.Mesh(w,bm);o.k=random()*6.3;o.q=8+random()*16;o.h=24+random()*16;bd.push(o);g.add(o)}}
  if(g.parent!==land)land.add(g);g.visible=!!on||om;if(!g.visible)return;g.position.set(c[0],X.y(),c[1]);const t=performance.now()/1000;
  for(const s of sm){s.visible=!!on;if(!on)continue;s.k=(s.k+dt*.035)%1;const k=s.k;s.position.set(sin(s.a)*4+k*k*38,6+k*105,cos(s.a)*4-k*14);s.scale.setScalar(16+k*62);const w=max(0,1-k*4.5);s.material.color.setRGB(.13+.85*w,.10+.22*w,.10+.03*w);s.material.opacity=.8*min(1,k*9)*(1-k)}
  fl.forEach((s,i)=>{s.visible=!!on;s.position.set(...s.p);const f=.75+.25*sin(t*9+i*2)*sin(t*5.3+i);s.position.y+=f*.6;s.scale.set(7*f,10.5*f,1);s.material.opacity=.75*f});
  for(const o of bd){const a=t*.32*(18/o.q)+o.k;o.position.set(sin(a)*o.q,o.h+sin(t*.7+o.k)*2,cos(a)*o.q);o.rotation.set(0,a+1.57,.25);o.scale.y=1;o.rotation.z=.25+.35*sin(t*8+o.k)}}
 function reward(souls,wood=0,stone=0){S.souls+=souls;S.wood+=wood;S.stone+=stone;X.pop(`+${souls} душ`)}
 const next=()=>{const q=R();q.on=0;q.d=floor(S.clock)+3;q.om=q.t=q.cut=q.told=0;q.kl=[];S.raid=0};
 // the walls and the purse of a castle that has been taken
 function fall(){const q=R();q.on=2;q.kl=[];q.t=0;S.raid=2;q.loot=floor(S.souls*.5);S.souls-=q.loot;const b=base();b.s.gold=round((b.s.gold||0)*.6);b.squad=floor((b.squad||0)/2);b.slots=b.slots.map(([l],i)=>[max(least(i),PLACES[i].t==='hq'?l:l-1),1e9]);X.store(BASE,b);keep();drop();look();X.save()}
 // time is up and he is not there
 function alone(){const q=R(),g=power(),n=need(),name=q.n+1;drop();if(g>=n){q.n++;const s=15+5*q.n;next();const b=base();if(b.squad)b.squad--;b.s.gold=(b.s.gold||0)+40;X.store(BASE,b);keep();reward(s);look();X.banner('ГАРНИЗОН ВЫСТОЯЛ');X.tip(`Набег ${name} отбит без тебя. Стены выдержали, но награда меньше. Следующий будет сильнее: укрепляй замок заранее.`,8);X.sfx('horn',.4,1,1)}
  else{fall();X.banner('ЗАМОК ПАЛ');X.tip(`Гарнизон не удержал стены. Горн и тронный зал в руках мёртвых${q.loot?`, они унесли ${q.loot} душ`:''}. Перебей их вожака и всех, кто с ним, и вернёшь своё.`,10);X.sfx('roar',.6,.6,1)}}
 // ---- five times a second
 function tick(dt){if(!S.isle)return;const q=R();if(!may()){if(q.on===1||S.raid===1){q.on=0;q.d=0;S.raid=0;drop();keep()}return}S.raid=q.on;
  if(!q.on){if(!q.d||!q.n&&!q.ok){q.ok=1;q.d=floor(S.clock)+(q.n?3:2);q.om=0;keep();return}if(!calm()||S.fightT>0||S.talkOn)return;
   if(omen()&&!q.om){q.om=1;keep();const m=max(1,round(left()));if(m>2){X.banner('ВОРОНЫ НАД ЗАМКОМ');const ok=power()>=need();X.tip(`Разведчики видели мёртвых на дороге. В сумерках они придут к замку, осталось около ${m} мин. ${ok?'Гарнизон силён, но с тобой потерь будет меньше.':'Гарнизон слаб: укрепи стены у ворот и найми стражу у командира.'}`,10);X.sfx('raven',.4,.8,.5)}}
   if(S.clock>=q.d+DUSK&&(S.clock%1)>DUSK){q.on=1;S.raid=1;q.T=round(240+180*min(1,power()/need()));q.t=q.T;q.kl=[];q.cut=0;keep();X.banner('ЗАМОК АТАКУЮТ!');X.tip(`Мёртвые у ворот замка! Гарнизон продержится ${mmss(q.T)}. Чем раньше придёшь, тем целее стены. Огонь у замка погас: по карте туда не попасть.`,8);X.horn()}return}
  if(q.on===1){if(q.t===undefined||!q.T){q.T=300;q.t=300}people(VAN,q);const near=far()<(X.outer&&X.outer()?140:120);if(!q.cut&&(q.kl||[]).length>=VAN.length){q.cut=1;keep();X.banner('Передовой отряд разбит');X.tip('Одной волной меньше. Становись на оборону у ворот.',5)}
   if(calm()){const was=q.t;q.t=near?max(5,q.t-dt):q.t-dt;for(const m of[120,60])if(was>m&&q.t<=m&&!near){X.banner(m>60?'Замок держится: 2 минуты':'Ворота трещат: 1 минута');X.horn(.6)}if((saveT-=dt)<0){saveT=4;keep()}if(q.t<=0)alone()}return}
  people(HOLD,q);if(band.length&&!q.told){q.told=1;keep();X.banner('ЗАМОК В РУКАХ МЁРТВЫХ')}
  if(!count(HOLD)){const back=q.loot||0,s=30+10*q.n;q.loot=0;next();keep();band=[];reward(back+s);S.hp=X.maxHp();look();X.save();X.banner('ЗАМОК ОТБИТ');X.tip(`Флаг снова над башней.${back?` Ты вернул ${back} душ, и ещё ${s} взял с мёртвых.`:''} Горн и тронный зал открыты.`,8);X.sfx('horn',.6,1,1)}}
 // ---- the words under the compass. Taken castle: in the way of the story it is only a line, unless he is near or the story needs the forge
 function quest(){const q=R();if(S.raid===1){const k=power()>=need();return{t:`<b>Замок атакуют! ${mmss(max(0,q.t||0))}</b><span>${far()<120?q.cut?'Встань на оборону у ворот':'Разбей передовой отряд или встань на оборону у ворот':k?'Гарнизон выстоит и один, но с потерями':'Гарнизон один не удержит. Успей к воротам'}</span>`,at:gate()}}
  if(S.raid===2&&(far()<220||S.deed===5&&S.giants))return{t:`<b>Замок захвачен</b><span>Перебей мёртвых во дворе и у ворот: осталось ${count(HOLD)}</span>`,at:gate()};return null}
 const line=()=>!may()?'':S.raid===2?'<i>Замок захвачен мёртвыми: отбей его</i>':omen()?`<i>Набег в сумерках, через ${max(1,round(left()))} мин. Гарнизон ${power()} из ${need()}</i>`:'';
 // ---- what he can do for his castle: a side of the wall for wood and stone, a guard for souls
 function acts(add){if(S.raid===1){add(gate(),9,'Встать на оборону замка',go);return}if(S.raid||!may())return;const c=at(),b=base();
  for(let s=0;s<4;s++){const I=[s*3,s*3+1,s*3+2,12+s],l=min(...I.slice(0,3).map(i=>b.slots[i][0]));if(l>3)continue;const w=10*l,t=6*l,[x,z]=toW(s,-4.6,21.4);add([c[0]+x,c[1]+z],2.4,`Укрепить ${X.side(s)} стену: ${w} дерева, ${t} камня`,()=>{if(S.wood<w||S.stone<t){X.no(`Нужно ${w} дерева и ${t} камня, у тебя ${S.wood} и ${S.stone}`);return}S.wood-=w;S.stone-=t;const o=base();for(const i of I)o.slots[i][0]=max(o.slots[i][0],l+1);X.store(BASE,o);look();X.built(toW(s,0,25));X.banner(`Стена укреплена. Гарнизон ${power(o)} из ${need()}`);X.save()})}
  if((b.squad||0)<MEN){const e=30+10*(b.squad||0),k=X.cap();add([c[0]+k[0],c[1]+k[1]],3.2,`Нанять стражника: ${e} душ (${b.squad||0} из ${MEN})`,()=>{if(S.souls<e){X.no(`Нужно ${e} душ, у тебя ${S.souls}`);return}S.souls-=e;const o=base();o.squad=(o.squad||0)+1;X.store(BASE,o);X.sfx('clang',.4,1.1,.1);X.banner(`Стражник на стене. Гарнизон ${power(o)} из ${need()}`);X.save()})}}
 // ---- to the walls: what the garrison did before him and what it cost
 function go(){const q=R(),n=q.n+1,k=min(1,max(0,1-(q.t||0)/(q.T||300))),W=min(30,4+2*q.n)-(q.cut?1:0),done=min(W-2,floor(W*k*.6)),b=base(),d=X.diff(q.n),is={sword:S.sword,wp:{...S.perks},she:S.she||S.herB?1:0,mate:S.mate?1:0};
  if(g)g.visible=false;q.late=k;keep();band=[];S.raid=0;Object.assign(b.s,{diff:d,wave:max(0,done),lives:max(6,X.DIFF[d].lives+(b.s.giftL||0)+6*(b.slots[16][0]-1)-round(8*k)),sword:max(b.s.sword||0,is.sword),she:is.she,mate:is.mate,sis:S.sis||null,gold:(b.s.gold||0)+60*max(0,done)});const p=b.s.perks=b.s.perks||{};for(const i in is.wp)p[i]=max(p[i]||0,is.wp[i]);
  X.fight({b,n,W,wear:k,done:max(0,done)})}
 // the battle is over; b: the castle as it was saved
 function end(win,n){const q=st0();q.res=win?1:2;if(win)q.n=n;q.on=0;q.kl=[];q.t=0;X.store(KEY,q);r=null}const st0=()=>{r=null;return R()};
 // he is on the island again
 function back(){r=null;band=[];const q=R(),res=q.res;delete q.res;S.raid=q.on;if(res===1){const k=1-.35*(q.late||0),s=round((40+20*q.n)*k),w=round((6+2*q.n)*k),t=round((4+q.n)*k);next();keep();setTimeout(()=>{if(!S.isle)return;X.banner('ЗАМОК ВЫСТОЯЛ');reward(s,w,t);X.tip(`Набег ${q.n} отбит. Награда: ${s} душ, ${w} дерева, ${t} камня. У ворот появился новый трофей.`,8);X.save()},900)}
  else if(res===2){fall();const c=at();hero.position.set(c[0],X.H(c[0],c[1]+74),c[1]+74);setTimeout(()=>{if(!S.isle)return;X.banner('ЗАМОК ПАЛ');X.tip(`Мёртвые заняли двор${q.loot?` и забрали ${q.loot} душ`:''}. Горн и тронный зал закрыты. Перебей их всех, и замок снова твой.`,9)},900)}look()}
 return{tick,sky,quest,line,acts,back,end,look,BASE,base,power,need,gate,get r(){return R()},set:o=>{Object.assign(R(),o);keep();S.raid=R().on;look()},hush(){if(g)g.visible=false;band=[]}}}
