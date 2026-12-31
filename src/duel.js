// ===== the rules of a duel of two kings. Nothing is drawn here: the same fight runs in the game (pvp.js) and in a test without a screen
// (duel.test.mjs). A fighter is moved only by an input {mx,mz,hit,heavy,block,dash,shoot,power}, whoever gives it: fingers, a bot, later a friend.
const {sin,cos,atan2,hypot,min,max,abs,PI,sign}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>atan2(sin(a),cos(a));
export const TICK=1/60,RING=11.5,ROUND=120,WINS=2;
// the three ways. rate: how fast the light blows are, guard: what a caught blow costs him
export const WAYS={
 blade:{n:'Меч',bot:'Сигурд Семь Ран',t:'Быстрые удары, четыре в серии. Ответ после парирования сильнее.',pn:'Выпад',hp:99,sp:1.05,rate:1.13,guard:1,chain:['l1','l2','l3','l4'],arrows:3},
 fire:{n:'Огонь',bot:'Ивар Уголёк',t:'Пять горящих стрел. Тяжёлый удар поджигает врага и землю.',pn:'Кольцо огня',hp:100,sp:1,rate:1,guard:1,chain:['l1','l2','l3'],arrows:5},
 stone:{n:'Стойкость',bot:'Торгрим Скала',t:'Больше здоровья и крепче блок. Тяжёлый удар нельзя сбить.',pn:'Каменная кожа',hp:109,sp:.95,rate:.95,guard:.6,chain:['l1','l2','l3'],arrows:3}};
// the ways of those who are not kings: the guard of the castle, the sister with two blades, the queen with a revolver. gun: he strikes from afar only, mag: how many rounds
export const OTHERS={
 guard:{n:'Тень',t:'Катана, ноги и ножи веером. Исчезает и падает на врага сверху или бьёт из-за спины.',pn:'Шаг в тень',hp:98,sp:1.12,rate:1.12,guard:1.1,chain:['l1','l2','l3','n4'],arrows:4},
 liv:{n:'Два клинка',t:'Самые быстрые удары, четыре в серии. Перелетает через врага и кружится вихрем двух клинков.',pn:'Вихрь клинков',hp:95,sp:1.08,rate:1.2,guard:1.1,chain:['l1','l2','l3','l4'],arrows:3},
 olga:{n:'Револьвер',t:'Шесть выстрелов: с разворота, с колена, веером и вальсом. Вблизи бьёт рукоятью и каблуком.',pn:'Две копии',hp:95,sp:.86,rate:1,guard:1.35,chain:['r1','r2','r3'],arrows:0,gun:1,mag:6}};
export const EVERY={...WAYS,...OTHERS};
// what a fighter has learned (skills.js turns his tree into these numbers); nothing learned: all zeros and the fight is the one it always was
export const NONE={hp:0,vit:0,might:0,sp:0,light:0,reach:0,combo:0,rate:0,bleed:0,end:0,chip:0,heavy:0,breaker:0,quake:0,leap:0,stagger:0,kick:0,rage:0,armor:0,guard:0,steady:0,mend:0,thorn:0,last:0,dash:0,breath:0,ghost:0,dcut:0,edge:0,gust:0,quiver:0,arrow:0,burn:0,draw:0,frost:0,ash:0,rain:0,pow:0,start:0,power:0,drain:0,parry:0,answer:0,crown:0};
// the blows. T: seconds, hit: when it lands (the time before it is what the other one sees), step: how far he strides, arc: half of the angle
export const MOVES={
 l1:{T:.76,hit:.36,dmg:6,reach:2.65,arc:.8,step:1.1,guard:10,stun:.3,cost:8},
 l2:{T:.74,hit:.35,dmg:6,reach:2.65,arc:.8,step:1,guard:10,stun:.3,cost:8},
 l3:{T:.92,hit:.44,dmg:10,reach:2.75,arc:.75,step:1.3,guard:20,stun:.38,cost:11,push:1.3},
 l4:{T:1,hit:.5,dmg:10,reach:2.75,arc:3.2,step:.8,guard:22,stun:.38,cost:12,push:1.6},
 heavy:{T:1.32,hit:.8,dmg:20,reach:2.95,arc:.6,step:1.7,guard:52,stun:.6,cost:22,push:2,big:1},
 f1:{T:.52,hit:.27,dmg:4,reach:2,arc:.8,step:.9,guard:6,stun:.24,cost:5},
 f2:{T:.54,hit:.28,dmg:4,reach:2,arc:.8,step:.9,guard:6,stun:.24,cost:5},
 f3:{T:.66,hit:.34,dmg:7,reach:2,arc:.9,step:.9,guard:10,stun:.36,cost:7,push:1.2},
 fheavy:{T:1.05,hit:.6,dmg:13,reach:2.15,arc:.8,step:1.2,guard:30,stun:.5,cost:16,push:1.8,big:1},
 shoot:{T:1.02,hit:.64,cost:8},
 lunge:{T:1.15,hit:.68,dmg:24,reach:2.9,arc:.6,step:7,guard:55,stun:.6,cost:0,push:2,big:1},
 ring:{T:1.15,hit:.6,cost:0},skin:{T:.8,hit:.45,cost:0},
 // the guard goes into the shadow and comes out behind the other one; the sister turns with both blades; the queen calls her two copies
 shadow:{T:1.2,hit:.72,dmg:22,reach:2.8,arc:.7,step:1.2,guard:50,stun:.55,cost:0,push:1.8,big:1,tele:.34},
 storm:{T:1.72,hit:.36,hits:[.36,.72,1.08,1.44],dmg:7.5,reach:2.8,arc:3.2,step:1,guard:14,stun:.26,cost:0,run:2.6},
 copies:{T:.8,hit:.4,cost:0},
 // the revolver: a shot, a shot with care, a step back with a shot, a new drum
 r1:{T:.5,hit:.12,dmg:5,guard:9,stun:.2,cost:3,gun:1},aim:{T:1.25,hit:.8,dmg:17,guard:52,stun:.55,cost:16,push:2,big:1,gun:1},hop:{T:.78,hit:.3,dmg:6,guard:14,stun:.34,cost:15,push:1.6,gun:1,away:6.4},load:{T:1.35,hit:1.2,cost:0},
 // the second quick shot and the third, out of a full turn; a shot from the knee out of a dash; the grip of the gun in his temple after a caught blow; three shots in a waltz round him
 r2:{T:.5,hit:.12,dmg:5,guard:9,stun:.2,cost:3,gun:1},r3:{T:.78,hit:.36,dmg:7,guard:15,stun:.34,cost:5,push:.8,gun:1},slide:{T:.72,hit:.2,dmg:8,guard:16,stun:.34,cost:7,push:.8,gun:1,side:3},whip:{T:.74,hit:.26,dmg:9,reach:2.5,arc:.9,step:1,guard:16,stun:.5,cost:4,push:2.2},dance:{T:1.3,hit:.22,hits:[.22,.62,1.04],dmg:6,guard:12,stun:.26,cost:15,push:.5,gun:1,side:2.6},
 // her two answers to the blade: the fan, three shots off the hip with the palm on the hammer after two quick ones; and the shot in the face of one who has come too close
 fan:{T:.86,hit:.16,hits:[.16,.33,.5],dmg:5.2,guard:9,stun:.22,cost:12,gun:1},blank:{T:.82,hit:.3,dmg:13,guard:34,stun:.62,cost:12,push:2.8,gun:1,big:1},
 // what grows out of the other moves: a cut and a leap out of a dash, the answer after a parry, a kick, and the end of a row, his own for each way
 dcut:{T:.8,hit:.32,dmg:9,reach:2.8,arc:.9,step:2.4,guard:18,stun:.34,cost:8,push:1.1},
 leap:{T:1.34,hit:.76,dmg:18,reach:2.7,arc:.9,step:3,guard:48,stun:.55,cost:20,push:1.8,big:1},
 answer:{T:.72,hit:.24,dmg:8,reach:3,arc:.6,step:1.4,guard:18,stun:.42,cost:4,push:1.3},
 kick:{T:.88,hit:.38,dmg:3,reach:2.1,arc:.6,step:.7,guard:0,stun:.3,cost:13,push:2.4},
 twin:{T:1.2,hit:.48,hit2:.78,dmg:6.5,reach:2.75,arc:.85,step:1.3,guard:16,stun:.36,cost:17,push:.7},
 sweep:{T:1.18,hit:.6,dmg:11,reach:3,arc:1.5,step:.9,guard:26,stun:.42,cost:18,push:1},
 ram:{T:1.14,hit:.62,dmg:11,reach:2.15,arc:.75,step:2.4,guard:50,stun:.55,cost:18,push:2.8,big:1},
 // the sister's end of a row: the scissors, three crossing cuts of both blades in a breath; the guard's: a cut that runs straight through him and comes out behind
 scissor:{T:1.05,hit:.32,hits:[.32,.48,.64],dmg:6,reach:2.75,arc:1,step:1.2,guard:14,stun:.3,cost:17,push:.6},
 flash:{T:1.1,hit:.46,dmg:16,reach:2.8,arc:.8,step:4.2,guard:40,stun:.5,cost:17,push:1.6,big:1},
 // the guard's fourth blow, a heel out of a turn; after three quick ones he is gone and falls on him from above; three knives out of one hand after a quick blow
 n4:{T:.9,hit:.46,dmg:6,reach:2.35,arc:.9,step:1,guard:16,stun:.42,cost:10,push:2.2},fall:{T:1.24,hit:.76,dmg:15,reach:2.8,arc:.9,step:.5,guard:44,stun:.55,cost:18,push:1.6,big:1,tele:.34},kunai:{T:.84,hit:.42,cost:9},
 // the sister after three quick ones: over his shoulders, two cuts out of the air and both blades down behind him
 rose:{T:1.3,hit:.42,hits:[.42,.62,.93],dmg:5.6,reach:2.9,arc:3.2,step:.6,guard:15,stun:.3,cost:18,push:.5,over:[.2,.84]},
 // a jump on command: up and forward; in the air a quick blow is a cut on the way down, a heavy one is the leap with the blade from above
 jump:{T:.66,hit:.64,cost:10,step:1.6,air:1},jcut:{T:.78,hit:.34,dmg:11,reach:2.7,arc:.9,step:1.6,guard:24,stun:.42,cost:6,push:1.3,air:1},
 // the last strike, once the bar of the ultimate is full: twice a fight at most
 ublade:{T:1.9,hit:.3,hits:[.3,.55,.8,1.05,1.5],dmg:9,reach:3.1,arc:1.2,step:1,run:3,guard:30,stun:.45,cost:0,push:.6,big:1,ult:1},
 ufire:{T:1.45,hit:.62,dmg:26,reach:4.4,arc:3.2,step:.5,guard:60,stun:.8,cost:0,push:3,big:1,ult:1},
 ustone:{T:1.5,hit:.76,dmg:28,reach:4.2,arc:3.2,step:.6,guard:70,stun:1,cost:0,push:3.2,big:1,ult:1},
 uguard:{T:1.8,hit:.42,hits:[.42,.92,1.42],dmg:11,reach:3.2,arc:3.2,step:.2,guard:40,stun:.5,cost:0,push:1,big:1,ult:1,tele3:1},
 uliv:{T:2.2,hit:.3,hits:[.3,.55,.8,1.05,1.3,1.55,1.8],dmg:6,reach:3.1,arc:3.2,step:1,run:2.8,guard:16,stun:.28,cost:0,ult:1},
 uolga:{T:1.6,hit:.3,hits:[.3,.48,.66,.84,1.02,1.2],dmg:5,guard:20,stun:.3,cost:0,gun:1,ult:1}};
export const ULT={blade:'ublade',fire:'ufire',stone:'ustone',guard:'uguard',liv:'uliv',olga:'uolga'};
const FRESH={rose:1,storm:1,fall:1,n4:1,dcut:1,leap:1,kick:1,twin:1,sweep:1,ram:1,scissor:1,flash:1,jcut:1,ublade:1,ufire:1,ustone:1,uguard:1,uliv:1};
export const ENDS={blade:'twin',fire:'sweep',stone:'ram',guard:'flash',liv:'scissor'};/* the heavy blow after two quick ones */
const LIGHT=/^[lfrn]\d/,GUN=k=>!!(MOVES[k]&&MOVES[k].gun),AFAR=k=>k==='shoot'||k==='kunai'||GUN(k);
export const ENDS3={guard:'fall',liv:'rose'};/* and after three */
const FCH=['f1','f2','f3'],PW={blade:'lunge',fire:'ring',stone:'skin',guard:'shadow',liv:'storm',olga:'copies'},DASH={T:.3,len:4.3,from:.02,to:.25,cost:24};
export const LOOK=.14;// this long before the blow lands he can no longer turn after the other one
export const attack=k=>!!MOVES[k]&&k!=='skin'&&k!=='copies'&&k!=='load'&&k!=='jump';
const POWER={lunge:1,ring:1,shadow:1,storm:1},PART={dcut:'dcut',slide:'dcut',whip:'answer',dance:'end',leap:'leap',ram:'leap',twin:'end',sweep:'end',scissor:'end',flash:'end',fall:'end',rose:'end',kunai:'arrow',heavy:'heavy',fheavy:'heavy',aim:'heavy',fan:'end',blank:'heavy',shoot:'arrow',answer:'answer'};
export const LOCK={T:1.7,step:.13};// two blades caught in each other: how long, and what one push is worth
export function makeFight(wa,wb,rnd=Math.random){const F={t:0,state:'fight',left:ROUND,win:-1,wins:[0,0],round:0,ev:[],arrows:[],fires:[],men:[wa,wb].map((w,i)=>{const q=typeof w==='string'?{way:w}:w,k={...NONE,...q.k},W=EVERY[q.way];return{i,way:q.way,k,id:0,saved:false,ult:0,ultN:0,W:{...W,hp:Math.round((W.hp+k.hp)*(1+k.vit)),sp:W.sp*(1+k.sp),rate:W.rate*(1+k.rate),guard:W.guard*(1-k.guard),arrows:W.arrows+(W.gun?0:k.quiver),mag:(W.mag||0)+(W.gun?k.quiver:0)}}})};
 const say=(k,o)=>F.ev.push({k,...o});
 F.start=()=>{F.t=0;F.left=ROUND;F.state='fight';F.win=-1;F.round++;F.arrows=[];F.fires=[];F.lock=null;F.men.forEach((m,i)=>Object.assign(m,{x:0,z:i?-3:3,yaw:i?0:PI,hp:m.W.hp,max:m.W.hp,st:100,sd:0,pow:min(100,min(50,m.pow||0)+m.k.start),arrows:m.W.arrows,act:'',at:0,id:m.id+1,dx:0,dz:0,vx:0,vz:0,stun:0,imm:0,row:0,rowT:0,ch:0,chT:0,rr:0,rrT:0,want:'',wantT:0,block:false,bt:9,pc:0,sword:true,sx:0,sz:0,sT:0,burn:0,skin:0,sharp:0,edge:0,wb:false,weak:0,run:0,done:false,done2:false,ans:0,mag:m.W.mag,hn:0,rage:0,rageT:0,line:0,lineT:0,cold:0,ck:0,gust:0,calm:0,bleed:0,bk:0,twins:0,tw:0,hid:0}))};
 const foe=m=>F.men[1-m.i],dir=(a,b)=>atan2(b.x-a.x,b.z-a.z),far=(a,b)=>hypot(b.x-a.x,b.z-a.z);
 const begin=(m,k)=>{const M=MOVES[k];m.act=k;m.at=0;m.id++;m.done=m.done2=false;m.held=false;m.want='';m.block=false;m.hn=0;m.rate=(LIGHT.test(k)?m.W.rate:k==='shoot'||k==='kunai'||k==='load'?1+m.k.draw:1)*(m.cold>0?1-m.ck:1)*(m.gust>0?1+m.k.gust:1);m.st=max(0,m.st-(M?M.cost:0));m.sd=.55;say('act',{who:m.i,move:k})};
 const lose=m=>{if(!m.sword)return;if(m.W.gun){m.mag=0;return}m.sword=false;const a=rnd()*6.283;let x=m.x+sin(a)*3.4,z=m.z+cos(a)*3.4;const l=hypot(x,z);if(l>RING-1.5){x*=(RING-1.5)/l;z*=(RING-1.5)/l}m.sx=x;m.sz=z;m.sT=10;say('disarm',{who:m.i})};
 // a man can not be held in a daze: the third blow in a row, or a long daze, makes him steady for a while
 const daze=(m,s,hard)=>{if(m.skin>0||m.imm>0||(m.act==='heavy'||m.act==='ram')&&m.way==='stone'&&!hard)return false;s*=1-m.k.steady;m.row=m.rowT>0?m.row+1:1;m.rowT=1.3;m.stun=s;m.act='';m.block=false;m.want='';if(m.row>2||s>.5){m.imm=s+1.4;m.row=0}return true};
 // the last will: his power gathers faster when little life is left
 const will=m=>(m.hp<m.max*.25?1.5:1)*(1+m.k.pow);
 // what his skills add to a blow
 const might=(by,k)=>{const q=by.k;let f=1+q.might+(LIGHT.test(k)?q.light+q.combo*min(4,by.line):0)+(PART[k]?q[PART[k]]:0)+(/^r\d/.test(k)||k==='hop'||k==='slide'?q.arrow*.5:0)+(POWER[k]||k==='copy'?q.power:0)+q.rage*by.rage;if(by.hp<by.max*.3)f+=q.crown;return f};
 const hurt=(m,by,n,k,a,o={})=>{if(by&&!(MOVES[k]&&MOVES[k].ult))by.ult=min(100,by.ult+n*(o.blocked?.6:1.5));m.ult=min(100,m.ult+n*.5);if(m.skin>0)n*=.6;if(m.imm>0)n*=.8;n*=1-m.k.armor;m.calm=0;const o2=foe(m);if(o2.burn>0||o2.cold>0)n*=1-m.k.ash;m.hp=max(0,m.hp-n);if(!o.blocked){m.line=0;if(m.k.rage){m.rage=min(5,m.rage+1);m.rageT=5}if(by){by.line++;by.lineT=1.9;if(by.k.drain)by.hp=min(by.max,by.hp+n*by.k.drain)}}
  if(m.hp<=0&&m.k.last&&!m.saved){/* the last breath, once in a fight */m.saved=true;m.hp=m.k.last;m.imm=1.2;say('last',{who:m.i})}m.pow=min(100,m.pow+n*.65*will(m));if(by)by.pow=min(100,by.pow+n*.95*will(by));say('hit',{who:m.i,move:k,n,a,...o})};
 // what comes of a blow that has reached him: caught in time, taken on the blade, or let through
 function meet(m,by,k,M,a){if(m.act==='dash'&&m.at>DASH.from&&m.at<DASH.to+m.k.ghost){const late=m.at<.15+m.k.ghost;if(late){/* gone at the last moment: breath comes back and the answer is stronger */m.st=min(100,m.st+16);m.pow=min(100,m.pow+10);m.edge=1.3;if(m.k.gust)m.gust=3}say('miss',{who:m.i,move:k,late});return 'miss'}
  const back=abs(wrap(a+PI-m.yaw))>1.5;
  // a kick goes under the blade: he who hides behind it is thrown open
  if(k==='kick'&&m.block&&!back){m.st=max(4,m.st-24);m.sd=.8;hurt(m,by,M.dmg+by.k.kick,k,a);daze(m,.5,1);m.vx+=sin(a)*M.push*4;m.vz+=cos(a)*M.push*4;by.edge=1.2;say('open',{who:m.i,a});return}const rip=k!=='shoot'&&k!=='ring'&&k!=='copy'&&(by.sharp>0||by.edge>0);let n=(M.dmg+(k==='kick'?by.k.kick:0))*might(by,k)*(rip?(by.sharp>0?1.5:1.25)+by.k.edge:1);const away=AFAR(k)||k==='copy';if(rip)by.sharp=by.edge=0;
  if(m.block&&!back){if(m.sword&&m.bt<(m.W.gun?.1:.17)+m.k.parry){m.st=min(100,m.st+18);m.pow=min(100,m.pow+14);if(m.way==='blade')m.sharp=2.5;else m.edge=1.5;if(!away)m.ans=1;say('parry',{who:m.i,move:k,a});if(!away){if(daze(by,.8,1)&&M.big&&k!=='lunge')lose(by)}return 'parry'}
   if(!away&&k!=='ring')by.held=true;/* a blade that was met comes back slower: he who blocks gets his turn */m.st-=M.guard*m.W.guard*(1+by.k.breaker)*(m.sword?1:1.5);m.sd=.8;hurt(m,null,n*(m.W.gun?.4:m.sword?.14+(LIGHT.test(k)?by.k.chip:0):.55),k,a,{blocked:1});if(m.k.thorn&&!away&&by.hp>m.k.thorn){by.hp-=m.k.thorn;say('thorn',{who:by.i})}if(m.st<=0){m.st=12;daze(m,.9,1);lose(m);say('break',{who:m.i,a})}return}
  hurt(m,by,n,k,a,{rip});if(by.way==='fire'&&(k==='heavy'||k==='shoot'||k==='sweep'||k==='leap'))m.burn=max(m.burn,k==='heavy'?2.5:2);if(by.k.burn&&M.big)m.burn=max(m.burn,by.k.burn);if(by.k.frost&&away&&k!=='copy'){m.cold=2.5;m.ck=by.k.frost}if(by.k.bleed&&(by.line>2||PART[k]==='end')){m.bleed=3;m.bk=by.k.bleed}if(daze(m,(M.stun||.25)*(1+by.k.stagger))&&M.push){m.vx+=sin(a)*M.push*5;m.vz+=cos(a)*M.push*5}}
 // what falls from the sky when a power is used
 const rain=m=>{const o=foe(m);for(let i=0;i<m.k.rain;i++){const a=rnd()*6.283,l=.4+rnd()*2.4;F.fires.push({by:m.i,x:o.x+sin(a)*l,z:o.z+cos(a)*l,t:0,r:1.2});say('ember',{x:o.x+sin(a)*l,z:o.z+cos(a)*l})}};
 const bullet=(m,k,M,x,z,a,by=0)=>F.arrows.push({by:m.i,x,z,a,t:0,gun:1,v:46,move:k,M,copy:by});
 function land(m,k){const M=MOVES[k],o=foe(m),a=dir(m,o),d=far(m,o);if(k in FRESH)say('blow',{who:m.i,move:k,two:m.done2});
  if(k===PW[m.way]&&(!M.hits||m.hn===1)&&m.k.rain)rain(m);
  if(k==='jump')return;if(k==='ufire')F.fires.push({ring:1,by:m.i,x:m.x,z:m.z,t:0,r:.8});if(k==='ustone')say('quake',{who:m.i});
  if(k==='load'){m.mag=m.W.mag;say('load',{who:m.i});return}
  if(k==='copies'){m.twins=7.5;m.tw=.3;say('copies',{who:m.i});return}
  if(M.gun){if(!M.ult){if(m.mag<=0){say('dry',{who:m.i});return}m.mag--}bullet(m,k,M,m.x+sin(m.yaw)*.8,m.z+cos(m.yaw)*.8,m.yaw);say('shot',{who:m.i,move:k});return}
  if(k==='skin'){m.skin=6;m.hp=min(m.max,m.hp+9);say('skin',{who:m.i});return}
  if(k==='ring'){F.fires.push({ring:1,by:m.i,x:m.x,z:m.z,t:0,r:.8});say('ring',{who:m.i,x:m.x,z:m.z});return}
  if(k==='kunai'){for(const s of[-1,0,1])F.arrows.push({by:m.i,x:m.x+sin(m.yaw)*.9,z:m.z+cos(m.yaw)*.9,a:m.yaw+s*.15,t:0,M:{dmg:s?5:7,guard:9,stun:.24}});say('arrow',{who:m.i});return}
  if(k==='shoot'){F.arrows.push({by:m.i,x:m.x+sin(m.yaw)*.9,z:m.z+cos(m.yaw)*.9,a:m.yaw,t:0});say('arrow',{who:m.i});return}
  if(k==='heavy'&&m.way==='fire'){const x=m.x+sin(m.yaw)*2,z=m.z+cos(m.yaw)*2;F.fires.push({by:m.i,x,z,t:0,r:1.7});say('ember',{x,z})}
  // two blades that come down at the same moment meet in the air: nobody is hurt, both are thrown back. A heavy one is not stopped by a quick one
  const O=MOVES[o.act];if(O&&O.reach&&M.reach&&!o.done&&m.sword&&o.sword&&d<M.reach+.2&&abs(o.at-O.hit)<.075&&k!=='kick'&&o.act!=='kick'&&!!O.big===!!M.big){const lock=k!=='kick'&&o.act!=='kick'&&m.skin<=0&&o.skin<=0&&(M.big||rnd()<.5);if(lock){/* neither gives way: now it is a matter of strength */F.lock={t:0,k:0,n:[0,0],gap:[0,0]};for(const q of[m,o]){q.act='';q.done=q.done2=true;q.want='';q.stun=0;q.block=false;q.vx=q.vz=0}say('lock',{x:(m.x+o.x)/2,z:(m.z+o.z)/2});return}
   for(const [q,b] of[[m,a+PI],[o,a]]){q.act='';q.done=true;q.want='';q.stun=M.big?.34:.24;q.pow=min(100,q.pow+8);q.vx+=sin(b)*(M.big?9:6);q.vz+=cos(b)*(M.big?9:6)}say('clash',{x:(m.x+o.x)/2,z:(m.z+o.z)/2,big:!!M.big});return}
  const R=M.reach*(1+m.k.reach);if(d<R&&abs(wrap(a-m.yaw))<M.arc){if(meet(o,m,k,M,a)!=='miss')return}else say('air',{who:m.i,move:k});if(M.big&&m.k.quake&&d<R+1.4&&o.act!=='dash'){hurt(o,m,m.k.quake,'quake',a);say('quake',{who:m.i})}}
 function man(m,I,dt){const o=foe(m),a=dir(m,o),d=far(m,o);
  for(const k of['imm','skin','sharp','ans','rowT','chT','rrT','pc','sd','wantT','edge','weak'])m[k]=max(0,m[k]-dt);if(m.burn>0){m.burn-=dt;m.hp=max(0,m.hp-2.4*dt)}for(const k of['rageT','lineT','cold','gust'])m[k]=max(0,m[k]-dt);if(m.rageT<=0)m.rage=0;if(m.lineT<=0)m.line=0;if(m.bleed>0){m.bleed-=dt;m.hp=max(0,m.hp-m.bk*dt)}if(m.st>=99&&!m.act&&m.ult<100)m.ult=min(100,m.ult+dt*2.2);/* breath full and nothing to do: the bar creeps up by itself */m.calm+=dt;if(m.k.mend&&m.calm>4&&m.hp>0)m.hp=min(m.max,m.hp+m.k.mend*dt);
  if(m.twins>0){m.twins-=dt;if((m.tw-=dt)<=0){m.tw=.46;m.ts=-(m.ts||1);const s=m.ts*1.7,x=m.x+cos(m.yaw)*s,z=m.z-sin(m.yaw)*s;bullet(m,'copy',{dmg:3.7,guard:5,stun:.12},x,z,atan2(o.x-x,o.z-z)+(rnd()-.5)*.12,m.ts);say('shot',{who:m.i,move:'copy',s:m.ts})}}
  if(!m.sword&&((m.sT-=dt)<=0||hypot(m.x-m.sx,m.z-m.sz)<1.1&&m.stun<=0&&!m.act&&m.sT<9.3)){m.sword=true;say('pick',{who:m.i})}
  if(m.sd<=0)m.st=min(100,m.st+(m.block?9:27)*(1+m.k.breath)*dt);
  let vx=0,vz=0,turn=0;
  // what was pressed a moment too early is kept for a moment
  for(const k of['hit','heavy','dash','shoot','power','kick','ult','jump'])if(I[k]){m.want=k;m.wantT=.28}if(m.wantT<=0)m.want='';
  if(m.stun>0){m.stun-=dt;m.block=false}
  // out of a dash straight into a blow
  else if(m.act==='dash'&&!m.W.gun&&m.at>.13&&m.sword&&(m.want==='hit'||m.want==='heavy')&&d<5.6&&m.st>5){begin(m,m.want==='hit'?'dcut':'leap')}
  else if(m.act==='dash'&&m.W.gun&&m.at>.16&&m.want==='hit'&&m.mag>0&&m.st>5){begin(m,'slide');m.ss=m.dx*cos(a)-m.dz*sin(a)<0?-1:1}
  else{const M=MOVES[m.act];let free=!m.act;
   // a heavy blow may be only shown: the block pressed early takes it back
   if((m.act==='heavy'||m.act==='fheavy'||m.act==='aim'||m.act==='blank')&&m.at>.08&&m.at<M.hit*.58&&I.block&&!m.wb){m.act='';m.at=0;m.st=max(0,m.st-4);free=true;say('feint',{who:m.i})}if(M){const t=m.at;if(t>M.hit+.2&&(m.want==='dash'||I.block))free=true;if(t>M.hit+(m.held?.34:.17)&&(m.want==='hit'||m.want==='shoot'&&m.way==='guard'&&m.arrows>0||m.want==='heavy'&&(m.ch>1||m.rr>2)&&m.sword)&&LIGHT.test(m.act)&&(m.ch||m.rr>2&&m.want==='heavy'))free=true}
   if(m.act==='jump'&&m.at>.06&&m.at<.5&&m.sword&&(m.want==='hit'||m.want==='heavy')&&m.st>5){begin(m,m.want==='hit'?'jcut':'leap');m.want=''}
   if(free){const w=m.want,C=m.sword?m.W.chain:FCH;
    if(w==='ult'&&m.ult>=100&&m.ultN<2&&ULT[m.way]){m.ult=0;m.ultN++;m.want='';begin(m,ULT[m.way]);say('ult',{who:m.i,move:ULT[m.way],n:m.ultN})}
    else if(w==='jump'&&m.st>=10)begin(m,m.W.gun?'hop':'jump');
    else     if(w==='dash'&&m.st>=DASH.cost*(1-m.k.dash)*.6){begin(m,'dash');m.st=max(0,m.st-DASH.cost*(1-m.k.dash));const l=hypot(I.mx,I.mz);[m.dx,m.dz]=l>.2?[I.mx/l,I.mz/l]:[-sin(a),-cos(a)];if(m.W.gun&&m.dx*sin(a)+m.dz*cos(a)>.3){/* she never rushes at him */const s=m.dx*cos(a)-m.dz*sin(a)<0?-1:1;m.dx=cos(a)*s;m.dz=-sin(a)*s}}
    else if(m.W.gun&&(m.mag<=0||w==='shoot'&&m.mag<m.W.mag)&&(w!=='power'||m.pow<100)){begin(m,'load')}
    else if(w==='power'&&m.pow>=100&&(m.sword||m.way==='fire'||m.way==='stone')){m.pow=0;begin(m,PW[m.way])}
    else if(w==='shoot'&&m.arrows>0){m.arrows--;const f=m.way==='guard'&&m.ch>0&&(m.chT>0||m.act)&&m.st>9;begin(m,f?'kunai':'shoot');if(f){m.ch=0;m.chT=0}}
    else if(w==='kick'&&m.st>8)begin(m,m.W.gun&&d>2.4?'hop':'kick');
    else if(w==='heavy'&&m.W.gun&&m.st>8){begin(m,d<2.5?'blank':m.rr>=3&&m.rrT>0&&m.mag>=3?'dance':m.rr>=2&&m.rrT>0&&m.mag>=2?'fan':'aim');m.rr=0}
    else if(w==='heavy'&&m.st>8){const e=m.sword&&m.ch>1&&(m.chT>0||m.act);begin(m,e?m.ch>2&&ENDS3[m.way]||ENDS[m.way]:m.sword?'heavy':'fheavy');if(e){m.ch=0;m.chT=0}}
    else if(w==='hit'&&m.ans>0&&m.W.gun&&d<3.2){m.ans=0;begin(m,'whip')}
    else if(w==='hit'&&m.st>4&&m.ans>0&&m.sword&&!m.W.gun&&d<4.2){m.ans=0;begin(m,'answer');m.ch=1;m.chT=1.1}
    else if(w==='hit'&&m.st>4){const n=m.chT>0||m.act?m.ch%C.length:0;begin(m,C[n]);if(m.W.gun){m.rr=(m.rrT>0?m.rr||0:0)+1;m.rrT=1.4}m.ch=n+1;m.chT=1.1;if(m.ch>=C.length){m.ch=0;m.chT=0}}
    else if(w&&w!=='power'&&!(m.weak>0)&&(w!=='shoot'||!m.arrows)){m.weak=.6;m.want='';say('weak',{who:m.i,what:w})}
    else if(m.act&&MOVES[m.act]&&I.block)m.act=''}}m.wb=!!I.block;
  const bl=!m.act&&m.stun<=0&&!!I.block&&m.st>0;if(bl&&!m.block){m.bt=m.pc>0?1:0;m.pc=.85/* tapping the block again and again catches nothing */}if(bl)m.bt+=dt;m.block=bl;
  if(m.act==='dash'){m.at+=dt;const v=DASH.len/DASH.T*(1.35-.7*m.at/DASH.T);vx=m.dx*v;vz=m.dz*v;turn=9;if(m.at>=DASH.T){m.act='';m.at=0}}
  else if(m.act){const M=MOVES[m.act];m.at+=dt*m.rate;const t=m.at;turn=t<M.hit-(M.gun?.05:LOOK)?9:M.hit2&&t>M.hit+.04&&t<M.hit2-.1||M.hits&&t<1.4?6:0;if(M.tele){const h=t>M.tele-.14&&t<M.tele+.12;m.hid=h?1:0;if(t>=M.tele&&!m.done2){m.done2=true;m.x=o.x-sin(o.yaw)*1.9;m.z=o.z-cos(o.yaw)*1.9;m.yaw=dir(m,o);say('blink',{who:m.i})}}if(M.run&&t<1.5&&d>1.7){vx=sin(m.yaw)*M.run;vz=cos(m.yaw)*M.run}if(M.side&&t<(M.hits?1:.3)){const s=(m.ss||1)*M.side;vx=cos(m.yaw)*s;vz=-sin(m.yaw)*s}if(M.over&&d<4.6){/* half a circle round him while she is in the air */const [u0,u1]=M.over;if(t>=u0&&t<u1){if(!m.done2){m.done2=true;m.oa=atan2(m.x-o.x,m.z-o.z);m.or=d}const k=(t-u0)/(u1-u0),e=k*k*(3-2*k),b=m.oa+PI*e,r=m.or+(1.75-m.or)*min(1,k*2);m.x=o.x+sin(b)*r;m.z=o.z+cos(b)*r;m.yaw=dir(m,o)}}if(M.away&&t<.42){vx=-sin(m.yaw)*M.away;vz=-cos(m.yaw)*M.away}if(M.step&&t>M.hit*.35&&t<M.hit&&d>1.65){const v=M.step/(M.hit*.65)*m.rate;vx=sin(m.yaw)*v;vz=cos(m.yaw)*v}if(M.hits){while(m.act&&m.hn<M.hits.length&&t>=M.hits[m.hn]){if(M.tele3){const s_=m.hn%2?1:-1,b=o.yaw+PI+s_*.9;m.x=o.x+sin(b)*1.8;m.z=o.z+cos(b)*1.8;m.yaw=dir(m,o);say('blink',{who:m.i})}m.hn++;land(m,m.act)}m.done=m.hn>=M.hits.length}else if(!m.done&&t>=M.hit){m.done=true;land(m,m.act)}if(M.hit2&&!m.done2&&m.act&&t>=M.hit2){m.done2=true;land(m,m.act)}if(t>=M.T){m.act='';m.at=0;m.hid=0}}
  else if(m.stun<=0){turn=12;const l=hypot(I.mx,I.mz);if(l>.08){const k=min(1,l),f=(I.mx*sin(a)+I.mz*cos(a))/l,v=(f>.5?4.5:f<-.5?3.3:3.8)*m.W.sp*(m.block?.45:1)*(m.cold>0?1-m.ck:1)*(m.gust>0?1+m.k.gust:1)*k;vx=I.mx/l*v;vz=I.mz/l*v}}
  if(turn)m.yaw+=wrap(a-m.yaw)*min(1,dt*turn);m.vx*=Math.exp(-dt*9);m.vz*=Math.exp(-dt*9);m.run=hypot(vx,vz);m.x+=(vx+m.vx)*dt;m.z+=(vz+m.vz)*dt}
 // the blades are locked: every push counts, breath runs out, and the one who gives way is thrown open
 function strain(ia,ib,dt){const L=F.lock,[A,B]=F.men,a=dir(A,B),mx=(A.x+B.x)/2,mz=(A.z+B.z)/2;L.t+=dt;[ia,ib].forEach((I,i)=>{L.gap[i]-=dt;if((I.hit||I.heavy)&&L.gap[i]<=0){L.gap[i]=.075;L.n[i]++;const m=F.men[i],w=m.st>8?1:.6;m.st=max(0,m.st-1.6);m.sd=.5;L.k+=(i?-1:1)*LOCK.step*w;say('push',{who:i,p:L.k})}});const v=cl(L.k,-1,1)*.75*dt,g=.86;A.yaw=a;B.yaw=a+PI;A.x+=(mx-sin(a)*g-A.x)*.2+sin(a)*v;A.z+=(mz-cos(a)*g-A.z)*.2+cos(a)*v;B.x+=(mx+sin(a)*g-B.x)*.2+sin(a)*v;B.z+=(mz+cos(a)*g-B.z)*.2+cos(a)*v;
  for(const m of F.men){m.run=0;if(m.burn>0){m.burn-=dt;m.hp=max(0,m.hp-2.4*dt)}}
  if(abs(L.k)<1&&L.t<LOCK.T)return;F.lock=null;const w=abs(L.k)<.08?-1:L.k>0?0:1;for(const m of F.men){const b=m.i?a:a+PI;m.vx=sin(b)*(w===m.i?1.5:w<0?8:11);m.vz=cos(b)*(w===m.i?1.5:w<0?8:11);if(w<0)m.stun=.25;else if(m.i!==w){const o=F.men[w];hurt(m,o,4,'lock',b);m.imm=0;daze(m,.62,1);o.edge=1.4;o.pow=min(100,o.pow+8)}}say('unlock',{win:w,x:mx,z:mz})}
 F.step=(ia,ib)=>{const dt=TICK,[A,B]=F.men;if(F.state!=='fight')return;F.t+=dt;F.left-=dt;if(F.lock)strain(ia,ib,dt);else{man(A,ia,dt);man(B,ib,dt)}
  // two bodies do not go through each other, nobody leaves the ring
  const d=far(A,B),g=1.5;if(d<g){const a=d>.01?dir(A,B):0,k=(g-d)/2;A.x-=sin(a)*k;A.z-=cos(a)*k;B.x+=sin(a)*k;B.z+=cos(a)*k}for(const m of F.men){const l=hypot(m.x,m.z);if(l>RING){m.x*=RING/l;m.z*=RING/l}}
  for(let i=F.arrows.length-1;i>=0;i--){const q=F.arrows[i],o=F.men[1-q.by],v=(q.v||25)*dt;q.t+=dt;q.x+=sin(q.a)*v;q.z+=cos(q.a)*v;if(hypot(o.x-q.x,o.z-q.z)<.72*(1+(q.gun?F.men[q.by].k.reach*2:0))){const M=q.M||{dmg:10,guard:20,stun:.25};if(meet(o,F.men[q.by],q.move||'shoot',M,q.a)==='parry'&&!q.back){/* caught in time it flies back */const b=F.men[q.by];Object.assign(q,{by:o.i,a:atan2(b.x-q.x,b.z-q.z),t:0,back:1});say('back',{who:o.i})}else F.arrows.splice(i,1)}else if(hypot(q.x,q.z)>RING+5)F.arrows.splice(i,1)}
  for(let i=F.fires.length-1;i>=0;i--){const q=F.fires[i],o=F.men[1-q.by],l=hypot(o.x-q.x,o.z-q.z);q.t+=dt;if(q.ring){q.r=.8+q.t*11;if(!q.hit&&abs(l-q.r)<.5){q.hit=1;const was=o.hp;meet(o,F.men[q.by],'ring',{dmg:15,guard:30,stun:.4,push:1.5},atan2(o.x-q.x,o.z-q.z));if(was-o.hp>8)o.burn=max(o.burn,3)}if(q.t>.62)F.fires.splice(i,1)}else{if(l<q.r&&!(o.act==='dash'))o.burn=max(o.burn,.6);if(q.t>3)F.fires.splice(i,1)}}
  if(A.hp<=0||B.hp<=0||F.left<=0){const a=A.hp/A.max,b=B.hp/B.max;F.win=abs(a-b)<.005?-1:a>b?0:1;F.state=F.win>=0&&++F.wins[F.win]>=WINS?'end':'over';say('over',{win:F.win,time:A.hp>0&&B.hp>0})}};
 F.start();return F}

// ===== the king who is led by the game. He knows himself at once, but the other one only as he was a while ago: never less than a quarter of a second.
// He never looks at the input of the other side. He errs, and he changes his manner when the same blow gets through again and again.
// The levels change only his head and hands, never the strength of a blow. rt: how late he sees, wit: how often he finds an answer, pace: the rest between his blows,
// push: how fast he presses when the blades are locked, tr: how gladly he uses the moves that grow out of others,
// err: how far he misses the moment, rest: how often he stands and thinks, bite: how readily he uses an opening
export const LEVELS={easy:{n:'Легко',rt:[.38,.56],wit:.55,pace:1.4,err:1.4,rest:2,bite:.5,push:3.2,tr:.25},even:{n:'Нормально',rt:[.26,.39],wit:.8,pace:1,err:1,rest:1,bite:1,push:4.8,tr:.6},hard:{n:'Сложно',rt:[.25,.31],wit:.86,pace:.88,err:.75,rest:.6,bite:1.25,push:5.8,tr:.85},mad:{n:'Безумно',rt:[.25,.27],wit:1.15,pace:.6,err:.3,rest:0,bite:2.4,push:7,tr:1.15}};
const MANNER={blade:{press:.55,wait:.35,far:.1},fire:{press:.3,wait:.25,far:.45},stone:{press:.42,wait:.5,far:.08},guard:{press:.5,wait:.25,far:.25},liv:{press:.65,wait:.25,far:.1},olga:{press:.05,wait:.15,far:.8}};
// how he answers a blow: weights of [take it on the blade, catch it in time, dash aside, dash away]
const REPLY={blade:[.3,.3,.3,.1],fire:[.2,.1,.35,.35],stone:[.6,.22,.13,.05],guard:[.15,.2,.45,.2],liv:[.25,.25,.4,.1],olga:[.15,.05,.5,.3]};
export function makeBot(F,i,level='even',rnd=Math.random){const L=LEVELS[level]||LEVELS.even,me=F.men[i],o=F.men[1-i],R=(a,b)=>a+rnd()*(b-a),pick=w=>{let s=0;for(const k in w)s+=w[k];s*=rnd();for(const k in w)if((s-=w[k])<=0)return k;return Object.keys(w)[0]};
 const buf=[];let rt=R(...L.rt),rtT=0,seenId=-1,mood='press',moodT=0,plan=null,chain=0,cd=.4,side=1,sideT=0,idle=0,guard=0,got=[],caught=0,wary='',sore=0,cover=0,back=0,shut=0,fake=0,after='',mash=0;const B={rt:9};
 const change=not=>{const w={...MANNER[me.way]};if(not)w[not]*=.15;if(!me.arrows)w.far*=.15;mood=pick(w);moodT=R(3.5,7.5)};
 // told by the fight what has just happened to him: this he feels himself, there is no delay
 B.feel=e=>{if(e.k==='open'&&e.who!==i){chain=2;cd=0;guard=0}if(e.k==='parry'&&e.who===i&&e.move!=='shoot'&&rnd()<.5*min(1.4,L.bite)+.2){guard=0;back=F.t+R(.03,.14)}if(e.k==='hit'&&e.who===i&&LIGHT.test(e.move)){/* struck by a quick blow he covers himself, for the next one may come; caught it: he may answer */sore=min(3,sore+1);if(e.blocked){guard=R(.3,.7);if(rnd()<.8*min(1.2,L.bite)&&me.st>20)back=F.t+R(.25,.31)}else if(rnd()<.3+.2*sore){cover=F.t+R(.25,.36);chain=0}}if(e.k==='hit'&&e.who===i&&!e.blocked){got.push(LIGHT.test(e.move)?'light':e.move);if(got.length>5)got.shift();if(got.filter(k=>k===got[got.length-1]).length>=3){change(mood);wary=got[got.length-1];got=[];B.shift=(B.shift||0)+1}}if(e.k==='hit'&&e.who!==i&&e.blocked&&++caught>2){caught=0;chain=0;change(mood)}};
 B.think=()=>{const I={mx:0,mz:0,hit:false,heavy:false,block:false,dash:false,shoot:false,power:false,kick:false},dt=TICK;
  if(F.lock){if((mash-=dt)<=0){mash=R(.7,1.3)/L.push;I.hit=F.lock.t>.22}chain=0;guard=0;plan=null;return I}
  buf.push({x:o.x,z:o.z,act:o.act,at:o.at,id:o.id,block:o.block,sword:o.sword,stun:o.stun,t:F.t});if(buf.length>50)buf.shift();if(F.t<.03){buf.splice(0,buf.length-1);seenId=-1;plan=null;chain=0;cd=R(.3,.8);got=[];wary='';sore=cover=back=shut=fake=0;change()}
  if((rtT-=dt)<=0){rtT=R(.6,1.4);rt=R(...L.rt)}const S=buf[max(0,buf.length-1-Math.ceil(rt/dt))],age=F.t-S.t;cd-=dt/L.pace;moodT-=dt;shut=cl(shut+(S.block?dt:-dt*.8),0,1.6);/* how long the other one has been hiding behind his blade */idle-=dt;guard-=dt;if((sideT-=dt)<0){sideT=R(.8,2.6);side=rnd()<.5?-1:1}if(moodT<0)change();if(shut>1&&mood!=='press'&&me.st>45){mood='press';moodT=2.5}
  const dx=S.x-me.x,dz=S.z-me.z,d=hypot(dx,dz)||.01,ux=dx/d,uz=dz/d,go=(f,s)=>{const l=max(1,hypot(f,s));I.mx=(ux*f+uz*s)/l;I.mz=(uz*f-ux*s)/l};
  // ---- a blow is seen: one answer to one blow, and not always a good one
  if(S.id!==seenId&&age>=.25){seenId=S.id;const k=S.act;if(attack(k)&&k!=='dash'){B.rt=min(B.rt,age+S.at);const M=MOVES[k],kind=LIGHT.test(k)?'light':k,known=got.filter(q=>q===kind).length+(wary===kind?3:0),near=AFAR(k)||k==='ring'&&d<7||k==='lunge'&&d<9||d<(M.reach||0)+(M.step||0)+.4;
    const left=M.hit-S.at-age+(k==='shoot'||k==='kunai'?d/25:GUN(k)?d/46:k==='ring'?max(0,d-.8)/11:0);if(near&&!me.act&&me.stun<=0&&left>-.05&&rnd()<min(L.wit>1?.98:.93,L.wit*(kind==='light'?.8:1)+.13*known)){const w=REPLY[me.way],q=pick({block:w[0]*(k==='kick'?.05:M.big?.35:1)*(me.st>35?1:.2),parry:w[1]*(me.sword&&k!=='kick'?GUN(k)?.45:1:0)*(1+.25*known),side:w[2]*(kind==='light'?.5:1.6)*(me.st>25?1:.1),back:w[3]*(AFAR(k)?.1:1)*(me.st>25?1:.1)});
     // he feels for the moment and misses it by a tenth of a second or so
     plan={q,at:F.t+(q==='block'?0:q==='parry'?max(0,left-.09+L.err*R(-.12,.12)):max(0,left-.16+L.err*R(-.1,.1))),s:rnd()<.5?-1:1};chain=0}}}
  if(plan&&F.t>=plan.at){const q=plan.q,s=plan.s;plan=null;if(q==='block'||q==='parry'){guard=q==='block'?R(.45,.9):.3;if(rnd()<.45)cd=min(cd,guard)}else{if(q==='side')go(.15,s);else go(-1,.3*s);I.dash=true;cd=min(cd,.28);after=q==='side'&&rnd()<.38*L.tr?'hit':'';return I}}
  if(me.act==='dash'){if(after&&me.at>.12&&d<4.6){I[after]=true;after='';cd=max(cd,.3)}return I}after='';
  sore=max(0,sore-dt*.45);if(cover&&F.t>=cover){cover=0;guard=R(.35,.8)}if(back&&F.t>=back){back=0;if(me.stun<=0&&d<3.4){guard=0;cd=0;chain=2+(rnd()*2|0)}}
  if(guard>0){I.block=true;go(0,.4*side);return I}
  if(idle>0)return I;if(rnd()<dt*.16*L.rest)idle=R(.15,.45);
  if(!me.act&&me.stun<=0&&me.ult>=100&&me.ultN<2&&d<(me.W.gun?9:3.2)&&rnd()<dt*1.6){I.ult=true;return I}
  // ---- the queen: from afar, aside, and a step back when he is near
  if(me.W.gun){if(me.act||me.stun>0){go(-.2,side);return I}if(me.pow>=100&&cd<=0&&rnd()<dt*4){I.power=true;cd=.3;return I}if(d<2.9&&me.st>20&&rnd()<dt*4.5*min(1.5,L.bite)){I.kick=true;cd=.25;return I}go(d<5?-1:d>8.5?.7:0,side*.85);
   if(cd<=0){if(me.st>30&&(shut>.45&&rnd()<.5||S.stun>.25&&rnd()<.6||rnd()<.1)){I.heavy=true;cd=R(.4,.8)}else if(me.rr>=2&&me.rrT>.3&&me.mag>=2&&me.st>35&&rnd()<.3*L.tr){I.heavy=true;cd=R(.4,.8)}else{I.hit=true;cd=R(.1,.38)}}if(d<3.2&&rnd()<dt*1.2)guard=R(.2,.45);return I}
  // against the queen there is no use in standing off
  if(o.W.gun&&mood!=='press'&&me.st>25){mood='press';moodT=3}
  // ---- the sword is on the ground
  if(!me.sword&&!me.act){const sx=me.sx-me.x,sz=me.sz-me.z,l=hypot(sx,sz)||1;if(mood!=='press'||d>2.6){I.mx=sx/l;I.mz=sz/l;return I}}
  // ---- now and then a heavy blow is only a threat
  if(me.act==='heavy'){if(me.id!==fake){fake=me.id;B.lie=rnd()<(shut>.5?.06:.13)}if(B.lie&&me.at>.3){B.lie=false;I.block=true;chain=1+(rnd()*2|0);cd=.12;return I}}
  // ---- a row of blows goes on
  if(chain>0){if(MOVES[me.act]){if(me.at>MOVES[me.act].hit+.1){if(me.ch>1&&me.st>30&&LIGHT.test(me.act)&&B.end!==me.id&&(B.end=me.id,rnd()<(me.way==='blade'?.3:.42)*L.tr)){I.heavy=true;chain=0;return I}I.hit=me.want!=='heavy';if(me.way==='guard'&&me.arrows&&me.ch===2&&d>2&&rnd()<.1*L.tr){I.hit=false;I.shoot=true;chain=0;return I}if(rnd()<.4)chain--;}}else if(cd<=0&&me.stun<=0){I.hit=true;chain--;cd=.2}if(d>3.6||me.st<12)chain=0;go(1,0);return I}
  if(me.act==='jump'){go(1,0);if(me.at>.2&&d<3.7)I[rnd()<.7?'hit':'heavy']=true;return I}
  if(me.act||me.stun>0){go(.4,side);return I}
  if(mood==='press'&&cd<=.1&&d>2.7&&d<4.6&&me.st>50&&me.sword&&rnd()<dt*.55*L.tr){go(1,0);I.jump=true;cd=.35;return I}
  const tired=me.st<30,open=S.stun>0||MOVES[S.act]&&S.at>MOVES[S.act].hit&&d<3.4,start=(n,c)=>{chain=n;cd=c};
  if(me.pow>=100&&cd<=0&&rnd()<dt*2.2&&(me.way==='blade'?d>2.4&&d<6.5:me.way==='fire'?d<4.6:me.way==='guard'?d>1.8&&d<9:me.way==='liv'?d<3.4:me.hp<me.max*.75||d<3.4)){I.power=true;cd=.6;return I}
  if(open&&!tired&&d<3.6&&cd<.25&&rnd()<dt*9*L.bite){if(rnd()<.24&&S.stun>.3)I.heavy=true;else start(1+(rnd()*me.W.chain.length|0),0);cd=.35;return I}
  if(tired){go(d<4.5?-1:0,side*.8);if(d<2.7&&rnd()<dt*1.5)guard=R(.3,.7);return I}
  if(mood==='press'){if(d>2.9)go(1,.25*side);else{go(.2,side*.6);if(cd<=0&&S.block&&d<2.35&&me.st>30&&rnd()<.45*L.tr){I.kick=true;cd=R(.3,.6)}else if(cd<=0&&sore>.9&&rnd()<.5){guard=R(.4,.9);cd=guard}else if(cd<=0){if(shut>.45&&rnd()<.85||S.block&&rnd()<.6||rnd()<.17)I.heavy=true;else start(1+(rnd()*me.W.chain.length|0),0);cd=shut>.45?R(.15,.4):R(.45,1.15)}else if(rnd()<dt*(wary==='light'?2.4:1))guard=R(.25,.6)}if(d>4.4&&d<(o.W.gun?9:7.5)&&me.st>(o.W.gun?45:65)&&rnd()<dt*(o.W.gun?2.2:.9)){go(1,.2*side);I.dash=true;after=me.sword&&rnd()<.75*L.tr?rnd()<.5?'hit':'heavy':''}}
  else if(mood==='wait'){go(d>4?1:d<3.1?-.8:.05,side*.8);if(cd<=0&&d<4.3){if(rnd()<(shut>.45?.8:.3))I.heavy=true;else start(1+(rnd()*3|0),0);cd=shut>.45?R(.3,.7):R(1,2.1)}if(d<3.2&&rnd()<dt*(wary==='light'?3:1.6))guard=R(.3,.8);if(d>5&&me.arrows&&cd<=0&&rnd()<dt*.7){I.shoot=true;cd=1}}
  else{go(d<6?-1:d>9?.6:0,side*.8);if(cd<=0&&d>4.2){if(me.arrows){I.shoot=true;cd=R(1.1,2.1)}else change('far')}else if(d<3.1&&cd<=0){if(rnd()<.45&&me.st>45){go(-1,side*.4);I.dash=true}else start(1+(rnd()*2|0),0);cd=R(.5,1)}}
  return I};
 change();return B}
