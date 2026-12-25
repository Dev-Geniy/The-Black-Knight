// ===== the beginning: a prologue in a dark throne room, then one ordinary day of Eirik, seventeen, apprentice to
// Ulf the smith in Solvik, and the Night of Ash that ends it. The king's armour is not on him yet: he is a boy with a
// hammer, and the people he meets that day are the ones he will lose or keep.
import * as THREE from 'three';
import {zombieModel,foeAnim,boneAt,boneDir,palmAt,BONE} from './foes.js';
import * as HM from './hammer.js';
import {makeTrail} from './blood.js';
import {makePrologue} from './throne.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
const KNEEL={w:1,kneel:1,ax:[-.35,-.35],az:[-.15,.15],el:[-.5,-.5],tilt:.55,hx:.45,jaw:.1},SWING={w:1,ax:[-.4,-2.9],az:[-.2,.25],el:[-.3,-.2],tilt:-.15,hx:-.1,jaw:.3},DOWN={w:1,ax:[-.4,-1.3],az:[-.2,.3],el:[-.5,-.3],tilt:.45,hx:.2,jaw:.3},FALL={w:1,kneel:1,ax:[-.1,-.1],az:[-.5,.5],el:[-.2,-.2],tilt:1.1,hx:.7,jaw:.6},HUG={w:1,ax:[-1.3,-1.3],az:[-.5,.5],el:[-1,-1],tilt:.1,hx:.1,jaw:.2};
// the people of this one day who will not live through its night
const KIN={ulf:{n:'Ульф',s:1.09},asne:{n:'Асне',s:.97},liv:{n:'Лив',s:.66},sven:{n:'Свен',s:1.01},orm:{n:'Орм',s:1.03},gunnar:{n:'Гуннар',s:1.07},ingrid:{n:'Ингрид',s:.97},velgar:{n:'Незнакомец',s:.98}};
export function makeTale(X){const {S,hero,scene,FX,fx,cam}=X,H=(x,z)=>X.ISL.H(x,z);
 const VC=()=>X.isleP('village'),at=(dx,dz)=>{const c=VC();return[c[0]+dx,c[1]+dz]};
 const PL={forge:[-8,-3],anvil:[-6.6,-1.6],wood:[-10.5,-6.5],home:[-15.4,12.8],stable:[13,4],shore:[24,-8],fire:[2,7.2],hatch:[-9.7,-1.5]};const P=k=>at(...PL[k]);
 let list=[],me=null,hammer=null,props=null,stage=null,cine=null,step_=0,t=0,iron=null,glowT=0,good=0,night=null,beat=0;const v=V(),w=V();
 // ---- the figures
 function fig(k,x,z){const D=KIN[k]||{n:k,s:1},o=zombieModel('p_'+k,null,false);o.g.position.set(x,H(x,z),z);o.g.scale.setScalar(D.s);scene.add(o.g);o.id=k;o.n=D.n;o.tx=x;o.tz=z;list.push(o);return o}
 function drop(o){scene.remove(o.g);o.own.forEach(m=>m.dispose());list=list.filter(q=>q!==o)}
 const who=k=>list.find(o=>o.id===k);
 function walk(o,dt,sp=1.2){const p=o.g.position,dx=o.tx-p.x,dz=o.tz-p.z,d=hypot(dx,dz);if(d>.3){const a=Math.atan2(dx,dz);o.g.rotation.y+=wrap(a-o.g.rotation.y)*min(1,dt*4);const s=min(d,sp*dt);p.x+=sin(a)*s;p.z+=cos(a)*s}p.y=H(p.x,p.z);foeAnim(o,dt,{})}
 function face(o,dt){const h=hero.position,p=o.g.position;o.g.rotation.y+=wrap(Math.atan2(h.x-p.x,h.z-p.z)-o.g.rotation.y)*min(1,dt*3)}
 // ---- the smithy of Ulf: a hearth, an anvil, a woodpile, a hatch under the hearth
 function build(){if(props)return;props=new THREE.Group();scene.add(props);const st=new THREE.MeshStandardMaterial({color:0x5a524a,roughness:1,flatShading:true}),ir=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.5,metalness:.7}),wd=new THREE.MeshStandardMaterial({color:0x6a4a2c,roughness:1});
  const put=(m,s,k,p,r)=>{const [x,z]=P(k),o=new THREE.Mesh(m,s);o.position.set(x+(p[0]||0),H(x,z)+p[1],z+(p[2]||0));if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;props.add(o);return o};
  // the smithy itself stands in the village; here is only what lives: the breath of the coals, the iron on the anvil, the hatch
  const coal=put(new THREE.CircleGeometry(.5,14),new THREE.MeshBasicMaterial({color:0xff6a18,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),'forge',[-.85,1.0,-.85],[-PI/2,0,0]);props.coal=coal;
  iron=put(new THREE.BoxGeometry(.34,.045,.075),new THREE.MeshBasicMaterial({color:0x331a10}),'anvil',[0,.885,0]);
  props.hatch=new THREE.Group();{const [x,z]=P('hatch');props.hatch.position.set(x,H(x,z)+.05,z);props.hatch.rotation.y=PI/4;const add=(g,m,p)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.castShadow=o.receiveShadow=true;props.hatch.add(o)};for(let i=0;i<5;i++)add(new THREE.BoxGeometry(1.2,.07,.22),wd,[0,.05,(i-2)*.235]);for(const q of[-1,1])add(new THREE.BoxGeometry(.09,.03,1.2),ir,[q*.42,.1,0]),add(new THREE.BoxGeometry(.12,.1,1.42),st,[q*.68,.03,0]),add(new THREE.BoxGeometry(1.48,.1,.12),st,[0,.03,q*.68]);const r=new THREE.TorusGeometry(.1,.018,6,16);r.rotateX(PI/2);add(r,ir,[0,.115,.36])}props.add(props.hatch);
  const l=new THREE.PointLight(0xff7a2a,0,14,1.6);const [fx_,fz]=P('forge');l.position.set(fx_,H(fx_,fz)+2.2,fz);props.add(l);props.light=l;
  const fl=new THREE.PointLight(0xff8a3a,0,16,1.6);const [bx,bz]=P('fire');fl.position.set(bx,H(bx,bz)+1.6,bz);props.add(fl);props.fire=fl}
 function tool(){if(hammer)return;hammer=HM.hammerMesh();ham=HM.makeHammer();scene.add(hammer)}
 // ---- the prologue: kneeling ranks in the dark, a king on a throne, red eye, a wooden dragon among the trophies
 function prologue(){const pr=makePrologue(X);for(const o of pr.men)list.push(o);cine={pr,men:pr.men,t:0,T:pr.T};X.banner('Пролог. Enter, чтобы пропустить');X.talk('Ряды мёртвых воинов преклоняют колено. На троне король в шипастых доспехах.','Тора, слепая сказительница: «Он не всегда был королём. Когда-то он ковал подковы».')}
 function cineStep(dt){const c=cine;c.t+=dt;c.pr.t=c.t-dt;c.pr.step(dt,fx);if(c.t>18.4&&!c.said){c.said=1;X.talk('Рядом с головами чудовищ он хранит детскую игрушку. Спросить о ней не смеет никто.')}if(c.t>25&&!c.fire){c.fire=1;X.hammerSnd?X.hammerSnd('anvil',.6):X.sfx('clang',.7,.7,.1)}if(c.t>c.T)endCine()}
 function endCine(){if(!cine)return;cine.pr.end();for(const m of cine.men)drop(m);cine=null;X.fade();setStep(2)}
 // ---- the day, step by step
 const STEPS={2:{q:'Скуй подкову у Ульфа',p:'Бей молотом, пока железо светится. Хороших ударов: ',at:()=>P('anvil')},3:{q:'Отнеси подкову конюху Свену',at:()=>{const o=who('sven');return o?[o.g.position.x,o.g.position.z]:P('stable')}},4:{q:'Зайди домой к матери и Лив',at:()=>P('home')},5:{q:'Возьми полено у кузницы',at:()=>P('wood')},6:{q:'Вырежи деревянного дракончика у горна',at:()=>P('forge')},7:{q:'Подари дракончика Лив',at:()=>{const o=who('liv');return o?[o.g.position.x,o.g.position.z]:P('home')}},8:{q:'Вечер. Сядь у костра, Ингрид будет петь',at:()=>P('fire')},
  9:{q:'Ночь пепла. Беги домой, к матери и Лив',at:()=>P('home')},10:{q:'Ульф зовёт к кузнице',at:()=>P('hatch')}};
 function setStep(n){step_=n;t=0;S.tale0=n;X.save();const D=STEPS[n];if(D)X.banner(D.q);
  if(n===2){X.talk('Сольвик, раннее утро. Эйрику семнадцать, он ученик кузнеца.','Ульф: «Подкова должна звенеть, Эйрик, а не стучать. Бей, пока железо светится».')}
  if(n===3)X.talk('Ульф: «Хорошая. Отнеси Свену на конюшню, его кобыла хромает».');
  if(n===4)X.talk('Свен: «Звенит! Ульф тебя хорошо учит. Передай матери поклон».');
  if(n===5)X.talk('Лив: «Эйрик! Сделай мне дракона. Настоящего, с крыльями!»','Асне: «Сначала поешь. Потом делай ей хоть сто драконов».');
  if(n===7)X.talk('Дракончик вышел кривой, но с крыльями. Лив будет рада.');
  if(n===8)X.talk('Лив: «Он мой! Я буду с ним спать». Асне улыбается в дверях.','Солнце садится. На площади разводят костёр.');
  if(n===10)X.talk('Ульф, весь в крови, машет ему от кузницы: «Сюда, мальчик! Под горн!»')}
 // ---- the night: bells, fire on the roofs, the Horde from the hills, the deaths
 function nightStart(){S.clock=Math.floor(S.clock)+.86;X.sfx('clang',.9,.32,.1);setTimeout(()=>X.sfx('clang',.8,.32,.1),700);setTimeout(()=>X.sfx('clang',.7,.32,.1),1400);X.banner('Ночь пепла');S.taleNight=1;
  night={t:0,n:0,fires:[],dead:{}};const c=VC();for(let i=0;i<7;i++){const a=rnd(0,6.28),r=rnd(6,22),l=new THREE.PointLight(0xff5a1a,9,18,1.6);l.position.set(c[0]+sin(a)*r,H(c[0]+sin(a)*r,c[1]+cos(a)*r)+3,c[1]+cos(a)*r);scene.add(l);night.fires.push(l)}
  X.talk('Колокол! С холмов идёт Орда с факелами.','Эйрик бежит домой, к матери и Лив.');setStep(9)}
 function nightStep(dt){const N=night,c=VC(),h=hero.position;N.t+=dt;for(const l of N.fires){l.intensity=7+4*sin(N.t*9+l.position.x);if(Math.random()<dt*6)fx.push({o:X.puff(V(l.position.x+rnd(-1.5,1.5),l.position.y+rnd(0,2),l.position.z+rnd(-1.5,1.5)),Math.random()<.4?0xff6a1a:0x1a1412,rnd(.8,2),.7,Math.random()<.4),t:rnd(.8,1.6),s:1.6,mat:1,v:V(rnd(-.5,.5),rnd(2,4),rnd(-.5,.5))})}
  // the Horde keeps coming: you cannot win tonight
  const live=X.zombies.filter(z=>z.night&&!z.dead).length;if(live<9&&(N.sp=(N.sp||0)-dt)<=0){N.sp=rnd(1.2,2.4);const a=rnd(0,6.28),x=c[0]+sin(a)*rnd(46,60),q=c[1]+cos(a)*rnd(46,60);const z=X.foe(Math.random()<.2?'brute':'walk',x,q,{now:1,keep:12});z.night=1;z.prey=X.prey;N.n++}
  if(S.hp<X.maxHp()*.35)S.hp=X.maxHp()*.35;
  // the groom and the fisherman fall where the king can see them
  for(const k of['sven','orm']){const o=who(k);if(o&&!N.dead[k]&&N.t>(k==='sven'?6:14)&&hypot(h.x-o.g.position.x,h.z-o.g.position.z)<40){N.dead[k]=1;o.cp=FALL;o.fall=0;X.banner(k==='sven'?'Конюх Свен погиб':'Рыбак Орм погиб');X.sfx('hit',.6,.6,.1)}}
  // the mother and the sister, at their door
  if(step_===9){const a=who('asne'),l=who('liv'),[hx,hz]=P('home');if(a&&l&&hypot(h.x-hx,h.z-hz)<12&&!N.home){N.home=1;N.ht=0;const b=X.foe('brute',hx+2,hz+3,{now:1,keep:12});b.night=1;N.killer=b;X.sfx('roar',.8,.8,.1)}
   if(N.home){N.ht+=dt;if(N.ht>1.4&&!N.gone){N.gone=1;a.cp=FALL;l.cp=FALL;a.fall=l.fall=0;S.hush=1;X.banner('Асне и Лив');X.talk('Мать и Лив падают у порога. Звук пропадает. Слышно только сердце.')}if(N.gone&&N.ht>6){S.hush=0;setStep(10);const u=who('ulf'),[fx_,fz]=P('hatch');if(u){u.g.position.set(fx_+1.5,H(fx_,fz),fz+1);u.tx=fx_+1.2;u.tz=fz+.8;u.cp=DOWN}}}}
  if(S.hush&&(beat-=dt)<=0){beat=.95;X.beep(52,.18,'sine',.35,.6);setTimeout(()=>X.beep(46,.16,'sine',.28,.6),180)}}
 function nightEnd(){for(const l of night.fires)scene.remove(l);for(const z of X.zombies)if(z.night&&!z.dead){z.dead=true;z.hp=0}night=null;S.taleNight=0;S.hush=0}
 // ---- what the boy can do with K
 function near(h){if(!S.isle||!step_||step_<2||cine)return null;const d=k=>{const [x,z]=P(k);return{x,z}};
  if(step_===2)return{...d('anvil'),r:3,t:'Ударить молотом по железу',go:strike};
  if(step_===3){const o=who('sven');if(o)return{x:o.g.position.x,z:o.g.position.z,r:3,t:'Отдать подкову Свену',go:()=>setStep(4)}}
  if(step_===4){const o=who('asne');if(o)return{x:o.g.position.x,z:o.g.position.z,r:3.5,t:'Поздороваться с матерью',go:()=>setStep(5)}}
  if(step_===5)return{...d('wood'),r:3,t:'Взять полено',go:()=>{X.sfx('door',.3,1.4,.1);setStep(6)}};
  if(step_===6)return{...d('forge'),r:3.4,t:'Вырезать дракончика',go:()=>{for(let i=0;i<20;i++)fx.push({o:X.puff(V(h.x+rnd(-.5,.5),h.y+1.2,h.z+rnd(-.5,.5)),0xc89a62,rnd(.05,.12),.9),t:rnd(.5,1),s:.1,mat:1,v:V(rnd(-1,1),rnd(1,2.5),rnd(-1,1))});X.sfx('sword',.2,1.6,.1);setStep(7)}};
  if(step_===7){const o=who('liv');if(o)return{x:o.g.position.x,z:o.g.position.z,r:3,t:'Подарить дракончика Лив',go:()=>{S.toy=1;o.cp=HUG;o.hug=2;setStep(8)}}}
  if(step_===8)return{...d('fire'),r:4,t:'Сесть у костра',go:evening};
  if(step_===10)return{...d('hatch'),r:3,t:'Спуститься в люк под горном',go:hatch};
  if(step_===15){let b=null,bd=3.2;for(const z of A4.foes)if(!z.dead&&!z.held&&X.zombies.includes(z)){const q=z.g.position,dd=hypot(q.x-h.x,q.z-h.z);if(dd<bd&&(!z.exec||z.hp<z.max*.45)){b=z;bd=dd}}if(b)return{x:b.g.position.x,z:b.g.position.z,r:3.4,t:b.exec?'Схватить палача и бросить на колья':'Схватить за горло',go:()=>grab(b)}}
  if(step_===16){const o=who('ingrid');if(o)return{x:o.g.position.x,z:o.g.position.z,r:3.5,t:'Подойти к Ингрид',go:()=>{X.talk('Ингрид поднимает нож: «Эйрик? Это ты?»','«То, что от меня осталось».','Ингрид: «Гуннар на стене. Он открыл им ворота».');step_=17;S.tale0=17;const c=VC(),g_=fig('gunnar',c[0]+18,c[1]+16);g_.id='gunnar';g_.cp=SNIFF;g_.c3=1;g_.tx=g_.g.position.x;g_.tz=g_.g.position.z;A4.gun=g_;const w_=new THREE.Mesh(new THREE.BoxGeometry(4,2.2,2),new THREE.MeshStandardMaterial({color:0x5a4430,roughness:1}));w_.position.set(g_.g.position.x,H(g_.g.position.x,g_.g.position.z)+1.1,g_.g.position.z);scene.add(w_);A4.wall=w_}}}
  if(step_===17&&A4.gun){const o=A4.gun;return{x:o.g.position.x,z:o.g.position.z,r:4,t:'Схватить Гуннара за горло',go:()=>{X.talk('Он поднимает Гуннара за горло над стеной. «Ты должен был умереть!» — «Я умер».');X.offer('Гуннар',[{i:'🩸',n:'Поглотить',d:'Забрать то, что от него осталось',f:'',k:1},{i:'⬇',n:'Сбросить со стены',d:'Разжать руку',f:'',k:2}],'tale')}}}
  if(step_===18){const o=who('velgar');if(o)return{x:o.g.position.x,z:o.g.position.z,r:4,t:'Говорить с незнакомцем',go:()=>{X.talk('Вельгар: «Слух прошёл, что чёрные доспехи снова ходят. Я служил тому, кто носил их раньше».','Имени он не называет.');X.after(7,act4End)}}}
  return null}
 // the hammer is a weapon of its own: no sword, no gun until the armour is on him. It is heavy: a full swing, a step, a blow that throws a dead man back
 let ham=null,bl=null,combo=0;
 const bound=()=>!!cine||!!C3||step_===14||step_===11||step_===12;// he sits, he crawls, he watches: nothing to jump or to swing with
 const byAnvil=()=>step_===2&&hypot(hero.position.x-P('anvil')[0],hero.position.z-P('anvil')[1])<3.4;
 function act(click){if(!step_||cine||C3)return;if(step_===15){const n=near(hero.position);if(n&&n.go)n.go();return}if(step_>10||!S.human)return;byAnvil()?strike():heave()}
 function swing(n,o){const B=HM.strike(ham,n);bl={n,B,o,T:B.T,at:B.T*B.hit,t:0};X.after(max(0,bl.at-.3),()=>X.hammerSnd('swing',n==='over'?.42:.34));return true}
 // blows follow one another: from the right, back from the left, then down from above. A click during a swing is remembered
 function heave(o){if(bl){if(bl.t>bl.T*.45)bl.more=1;return false}const now=performance.now();if(now-(heave.t||0)>1500)combo=0;heave.t=now+700;const n=['side','back','over'][combo++%3];return swing(n,o)}
 function arms(dt){if(!S.human||cine||C3||step_>10)return;const h=hero.position,f=X.zombies.filter(z=>!z.dead&&z.night&&hypot(z.g.position.x-h.x,z.g.position.z-h.z)<2.5+.4*z.g.scale.x).sort((a,b)=>a.g.position.distanceToSquared(h)-b.g.position.distanceToSquared(h));
  if(f.length&&!bl)heave(f[0]);if(!bl)return;bl.t+=dt;
  if(bl.anvil){const [ax,az]=P('anvil'),dx=ax-h.x,dz=az-h.z,d=hypot(dx,dz)||1,k=min(1,dt*7);hero.rotation.y+=wrap(Math.atan2(dx,dz)-hero.rotation.y)*min(1,dt*12);if(bl.t<bl.at){h.x+=dx/d*(d-1.24)*k;h.z+=dz/d*(d-1.24)*k}}
  else if(bl.t<bl.at&&f.length){const q=(bl.o&&!bl.o.dead?bl.o:f[0]).g.position;hero.rotation.y+=wrap(Math.atan2(q.x-h.x,q.z-h.z)-hero.rotation.y)*min(1,dt*14)}
  if(!bl.d&&bl.t>=bl.at){bl.d=1;if(bl.anvil)bl.anvil();else blow(f)}
  if(bl.t>=bl.T*(bl.more?.82:.97)){const m=bl.more;bl=null;if(m)byAnvil()?strike():heave()}}
 function blow(f){const h=hero.position,a=hero.rotation.y,B=bl.B,p=HM.headAt(hammer,V());let n=0;
  for(const z of f){const q=z.g.position,dx=q.x-h.x,dz=q.z-h.z,d=hypot(dx,dz)||1;if(d>B.reach+.4*z.g.scale.x||Math.abs(wrap(Math.atan2(dx,dz)-a))>B.arc&&d>.8)continue;X.hitFoe(z,105*(B.dmg||1)*(n?.6:1));n++;const sd=bl.n==='side'?-1:bl.n==='back'?1:0,c=cos(a),s_=sin(a),w=X.chest(z);FX.sparks(w,5,[1.2,.5,.2],3,.07,.3);
   for(let i=0;i<5;i++)fx.push({o:X.puff(w,0x3a0a08,rnd(.12,.3),.8),t:rnd(.25,.5),s:.4,mat:1,v:V(dx/d*3+c*sd*3+rnd(-1,1),rnd(.5,2.5),dz/d*3-s_*sd*3+rnd(-1,1))});
   if(z.dead){z.kv=[(dx/d*.7+c*sd*.7)*9,(dz/d*.7-s_*sd*.7)*9];z.hv=bl.n==='over'?1:4;z.die=3}else{const K=(bl.n==='over'?.35:.95)/max(1,z.T.size);q.x+=(dx/d*.7+c*sd*.7)*K;q.z+=(dz/d*.7-s_*sd*.7)*K;z.fk=.34;z.fs=sd;z.sst=0;z.stun=max(z.stun||0,B.stun||.7);z.hitCd=max(z.hitCd||0,.7)}if(n>=3)break}
  if(n){X.hammerSnd('flesh',.65);X.shake(bl.n==='over'?.5:.34);S.stop=max(S.stop||0,bl.n==='over'?.075:.055)}
  if(bl.n==='over'){const y=H(p.x,p.z);X.hammerSnd('ground',n?.3:.5);X.shake(.26);for(let i=0;i<9;i++){const q=i/9*6.28;fx.push({o:X.puff(V(p.x+sin(q)*.35,y+.15,p.z+cos(q)*.35),0x8a7a62,rnd(.35,.7),.42),t:rnd(.35,.7),s:1.5,mat:1,v:V(sin(q)*1.6,rnd(.3,1),cos(q)*1.6)})}}}
 // the iron: it glows and cools, a good blow shapes it
 function strike(){if(bl){if(bl.t>bl.T*.45)bl.more=1;return}swing('anvil');bl.anvil=()=>{if(step_!==2)return;const k=.5+.5*sin(glowT*2.4),[ax,az]=P('anvil'),p=V(ax,H(ax,az)+.93,az);
   if(k>.45){good++;X.hammerSnd('anvil',.55);X.shake(.12);FX.sparks(p,34,[3,1.4,.4],6,.1,.6);X.flashAt(p,14,0xff8a3a);if(iron)iron.scale.set(1+good*.1,max(.5,1-good*.09),1+good*.05);if(good>=5){S.taleShoe=1;X.after(.5,()=>setStep(3))}}else{X.hammerSnd('dull',.5);X.shake(.05);X.banner('Железо остыло: бей, пока светится')}}}
 function evening(){X.fade();S.clock=Math.floor(S.clock)+.66;step_=8.5;t=0;X.talk('У костра Ингрид поёт про море, которое помнит имена всех, кто в нём утонул.','«Спи, рыбак, у тёмной воды, утро вернёт тебе сети...»','Тора слушает, закрыв слепые глаза. Ярл Гуннар смотрит на холмы.')}
 function hatch(){X.fade();X.sfx('door',.8,.5,.2);step_=11;t=0;nightEnd();X.talk('Под горном катакомбы. На троне из корней сидят пустые шипастые доспехи в цепях. На печати клеймо ворона.','В нише лежит тёплое чёрное яйцо.','Ульф: «Не трогай их. Он ждёт тебя. Он всегда ждал». Эйрик: «Кто?» Ульф не отвечает.')}

 // ===== act three, played: a hundred metres on his belly to the hatch under Ulf's forge, through a yard that is the Horde's now
 const CR={w:1,kneel:1,tilt:1.5,hx:1.1,ax:[-2.4,-2.9],az:[-.4,.4],el:[-.2,-.3],jaw:.3,y:-.35},STILL={w:1,kneel:1,tilt:1.55,hx:1.2,ax:[-.2,-.3],az:[-.7,.7],el:[-.1,-.1],jaw:.5,y:-.45},SNIFF={w:1,ax:[-.3,-.3],az:[-.2,.2],el:[-.4,-.4],tilt:.3,hx:-.5,jaw:.8};
 let C3=null,spears=[];
 // three spears, broken off, stand in his back and move with every breath
 function stabbed(){for(const q of spears)scene.remove(q);const wd=new THREE.MeshStandardMaterial({color:0x6a4a2c,roughness:.95}),cl_=new THREE.MeshStandardMaterial({color:0x4a0806,roughness:.35});spears=[[BONE.CHE,.09,.1,.62,-.28,.1],[BONE.CHE,-.1,-.02,.5,.2,-.24],[BONE.SPI,.04,.02,.78,.1,.3]].map(([b,x,y,L,tx,ty])=>{const g=new THREE.Group(),s_=new THREE.Mesh(new THREE.CylinderGeometry(.013,.015,L,7),wd);s_.position.y=L/2-.06;s_.castShadow=true;g.add(s_);for(let i=0;i<4;i++){const q=new THREE.Mesh(new THREE.ConeGeometry(.006,.07+i*.012,4),wd);q.position.set(cos(i*1.6)*.007,L-.06+.03,sin(i*1.6)*.007);q.rotation.set(rnd(-.25,.25),0,rnd(-.25,.25));g.add(q)}const bl_=new THREE.Mesh(new THREE.SphereGeometry(.036,10,6),cl_);bl_.scale.set(1,.35,1);g.add(bl_);g.userData={b,x,y,tx,ty};g.visible=false;scene.add(g);return g})}
 const u1=V(),u2=V(),Up=V(0,1,0);function spearStep(){if(!me)return;for(const g of spears){const q=g.userData;boneAt(me,q.b,u1);u1.add(boneDir(me,q.b,q.x,q.y,-.1,u2));g.position.copy(u1);boneDir(me,q.b,q.tx,q.ty,-1,u2).normalize();g.quaternion.setFromUnitVectors(Up,u2);g.visible=me.g.visible}}
 function route(){const [hx,hz]=P('hatch');let best=null;for(let i=0;i<16;i++){const a=i/16*2*PI,sx=hx+sin(a)*92,sz=hz+cos(a)*92;let ok=1,rough=0,last=H(hx,hz);for(let k=1;k<=12;k++){const x=hx+sin(a)*92*k/12,z=hz+cos(a)*92*k/12,g=H(x,z);if(X.ISL.water(x,z)>g-.2){ok=0;break}rough+=Math.abs(g-last);last=g}if(ok&&(!best||rough<best.r))best={a,r:rough,sx,sz}}return best||{a:0,sx:hx,sz:hz+92}}
 function crawl(){const R0=route(),[hx,hz]=P('hatch'),ux=(hx-R0.sx)/92,uz=(hz-R0.sz)/92,nx=-uz,nz=ux,pt=(k,o)=>[R0.sx+ux*92*k+nx*o,R0.sz+uz*92*k+nz*o];
  S.clock=Math.floor(S.clock)+.9;S.taleNight=1;step_=13;S.tale0=13;t=0;for(const k of['asne','liv','sven','orm','ulf']){const o=who(k);if(o)drop(o)}
  C3={u:[ux,uz],pt,walkers:[],covers:[],water:[],blood:[],E:1,still:0,mv:0,last:V(),cp:pt(0,0),dragT:0,houndT:0,gun:0,trail:makeTrail(scene,H)};stabbed();
  const h=hero.position;h.set(...[pt(0,0)[0],0,pt(0,0)[1]]);h.y=H(h.x,h.z);C3.last.copy(h);S.dist=5.4;S.camPitch=.44;
  // the dead on patrol: they walk, stop, turn their heads and sniff, then turn
  [[.18,-7],[.32,6],[.47,-5],[.6,7],[.74,-6],[.86,5]].forEach(([k,o],i)=>{const [x,z]=pt(k,o),m=zombieModel(i===2?'brute':'walk',null,false);m.g.position.set(x,H(x,z),z);m.g.scale.setScalar(i===2?1.8:1);scene.add(m.g);m.home=[x,z];m.a=Math.atan2(-nx*Math.sign(o),-nz*Math.sign(o));m.g.rotation.y=m.a;m.w=rnd(2,5);m.st='walk';m.alert=0;m.k=k;m.c3=1;list.push(m);C3.walkers.push(m);if(i%2===0){const l=new THREE.PointLight(0xff8a3a,6,12,1.6);scene.add(l);m.torch=l}});
  // the bodies, a cart on its side, smoke from a burning house: places to lie still
  const wd=new THREE.MeshStandardMaterial({color:0x4a3626,roughness:1});[[.1,2.5],[.24,-2],[.38,1.5],[.52,-2.5],[.66,2],[.8,-1.5],[.93,1.8]].forEach(([k,o],i)=>{const [x,z]=pt(k,o);if(i===2){const c=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.2,1.4),wd);c.position.set(x,H(x,z)+.6,z);c.rotation.set(0,rnd(0,3),.3);c.castShadow=true;scene.add(c);C3.covers.push({x,z,r:2.4,o:c})}else if(i===4){C3.covers.push({x,z,r:3.4,smoke:1})}else{const b=zombieModel(['p_hakon','p_oddny','p_geir','p_signe','p_orm','p_astrid','p_sven'][i],null,false);b.g.position.set(x,H(x,z),z);b.g.rotation.y=rnd(0,6.28);b.cp=FALL;b.c3=1;b.g.position.y=H(x,z)-.5;scene.add(b.g);list.push(b);C3.covers.push({x,z,r:2,b})}});
  // two water troughs that wash the blood trail away
  for(const k of[.36,.7]){const [x,z]=pt(k,k<.5?-3.5:3.5),o=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,.9),wd);o.position.set(x,H(x,z)+.25,z);scene.add(o);const w_=new THREE.Mesh(new THREE.BoxGeometry(1.9,.05,.7),new THREE.MeshStandardMaterial({color:0x2a5a7a,roughness:.1}));w_.position.set(x,H(x,z)+.47,z);scene.add(w_);C3.water.push({x,z,o,w:w_})}
  // the traitor at his feast with the chiefs of the Horde
  {const [x,z]=pt(.55,15);const gu=fig('gunnar',x,z);gu.id='gunnar';gu.cp={w:1,kneel:1,ax:[-1.2,-.4],az:[-.2,.2],el:[-1,-.2],tilt:-.1,hx:-.2,jaw:.6};const l=new THREE.PointLight(0xff7a2a,10,16,1.6);l.position.set(x+1.5,H(x,z)+1.5,z);scene.add(l);C3.feast={x,z,l};for(const q of[-1,1]){const b=zombieModel('brute',null,false);b.g.position.set(x+q*2.4,H(x+q*2.4,z+1.5),z+1.5);b.g.scale.setScalar(1.7);b.g.rotation.y=Math.atan2(-q,-.5);b.cp=gu.cp;b.c3=1;scene.add(b.g);list.push(b)}}
  // the hound, at first asleep by the gate
  {const [x,z]=pt(-.05,0),d=zombieModel('hound',null,false);d.g.position.set(x,H(x,z),z);d.c3=1;scene.add(d.g);list.push(d);C3.hound=d;d.i=0;d.on=0}
  const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 35%,#000 100%);opacity:0;transition:opacity .4s';document.body.appendChild(vg);C3.vg=vg;
  X.fade();X.banner('Ползком к люку под горном');X.talk('Он не может встать. Пока держишь шаг, он ползёт. Отпустишь, и он замирает, как мёртвый.','Мертвецы во дворе добивают раненых. Прежде чем обернуться, они нюхают воздух.','За ним тянется кровь. Гончая пойдёт по следу, а корыто с водой его смоет.')}
 function caught(why){const c=C3,h=hero.position;X.fade();X.sfx('roar',.4,1.4,.1);X.banner(why);h.set(c.cp[0],0,c.cp[1]);h.y=H(h.x,h.z);c.last.copy(h);c.trail.clear();c.blood=[];c.E=max(c.E,.55);const d=c.hound;if(d.on){const [x,z]=c.pt(-.05,0);d.g.position.set(x,H(x,z),z);d.i=0;d.on=0;d.near=0}c.houndT=0;for(const m of c.walkers){m.alert=0;m.st='walk'}}
 function crawlStep(dt){const c=C3,h=hero.position,[hx,hz]=P('hatch');S.dash=0;S.slash=0;if(S.air){S.air=false;S.vy=0}
  // a boy with three spears in him moves at a crawl
  const dx=h.x-c.last.x,dz=h.z-c.last.z,d=hypot(dx,dz),mx=1.15*dt;if(d>mx){h.x=c.last.x+dx/d*mx;h.z=c.last.z+dz/d*mx}h.y=H(h.x,h.z);const moved=hypot(h.x-c.last.x,h.z-c.last.z);c.last.copy(h);
  c.mv=moved>.002?.35:max(0,c.mv-dt);const moving=c.mv>0;c.still=moving?0:c.still+dt;c.E-=dt*(moving?.006:.024);c.vg.style.opacity=cl(1.15-c.E*1.3,0,.95);
  if((c.beat=(c.beat||0)-dt)<=0){c.beat=.7+1.6*(1-c.E);X.beep(50,.16,'sine',.25*(1.2-c.E),.6)}
  if(c.E<=0){c.E=.7;caught('Силы оставили его. Он очнулся у последнего укрытия')}
  // the trail of blood, and the water that washes it away
  if(moving&&(!c.blood.length||hypot(c.blood[c.blood.length-1].x-h.x+sin(me?me.g.rotation.y:0)*.25,c.blood[c.blood.length-1].z-h.z+cos(me?me.g.rotation.y:0)*.25)>.3)){const a=me?me.g.rotation.y:0;c.blood.push(c.trail.add(h.x-sin(a)*.25,h.z-cos(a)*.25))}
  for(const w of c.water)if(hypot(h.x-w.x,h.z-w.z)<1.8&&c.blood.length){c.trail.clear();c.blood=[];X.sfx('splash',.4,1.1,.2);X.banner('Вода смыла кровавый след');const d=c.hound;if(d.on){d.on=0;d.i=0;d.lost=0;d.near=0;const [x,z]=c.pt(-.05,0);d.g.position.set(x,H(x,z),z)}c.houndT=0}
  // cover: the places where he can lie and wait
  const cov=c.covers.find(q=>hypot(h.x-q.x,h.z-q.z)<q.r);if(cov&&(c.cp[0]!==cov.x||c.cp[1]!==cov.z)){c.cp=[cov.x,cov.z];c.E=max(c.E,.5)}
  for(const q of c.covers)if(q.smoke&&Math.random()<dt*14)fx.push({o:X.puff(V(q.x+rnd(-3,3),H(q.x,q.z)+rnd(.3,2.5),q.z+rnd(-3,3)),0x2a2624,rnd(1.4,2.8),.7),t:rnd(1.5,2.5),s:1.2,mat:1,v:V(rnd(-.4,.4),rnd(.5,1.2),rnd(-.4,.4))});
  // the dead: walk their beat, stop, sniff, turn; whoever sees him moving drags him back by the leg
  for(const m of c.walkers){const p=m.g.position;m.w-=dt;if(m.st==='walk'){const tx=m.home[0]+sin(m.a)*4,tz=m.home[1]+cos(m.a)*4,ddx=tx-p.x,ddz=tz-p.z,dd=hypot(ddx,ddz);if(dd>.3){p.x+=ddx/dd*.7*dt;p.z+=ddz/dd*.7*dt}m.g.rotation.y+=wrap(Math.atan2(ddx,ddz)-m.g.rotation.y)*min(1,dt*2);m.cp=null;if(m.w<=0){m.st='sniff';m.w=1.3;X.sfx('wraith',.25*cl(1.4-hypot(h.x-p.x,h.z-p.z)/30),.55,.3)}}
   else if(m.st==='sniff'){m.cp=SNIFF;if(Math.random()<dt*6)fx.push({o:X.puff(V(p.x,p.y+1.7*m.g.scale.x,p.z),0x5a5a52,.25,.5),t:.6,s:.2,mat:1,v:V(0,.4,0)});if(m.w<=0){m.st='turn';m.w=1;m.na=m.a+PI+rnd(-.7,.7)}}
   else if(m.st==='turn'){m.cp=null;m.g.rotation.y+=wrap(m.na-m.g.rotation.y)*min(1,dt*2.5);if(m.w<=0){m.a=m.na;m.st='walk';m.w=rnd(4,8)}}
   p.y=H(p.x,p.z);foeAnim(m,dt,{});if(m.torch)m.torch.position.set(p.x,p.y+2.4,p.z);
   const ex=h.x-p.x,ez=h.z-p.z,ed=hypot(ex,ez),ang=Math.abs(wrap(Math.atan2(ex,ez)-m.g.rotation.y)),see=ed<10&&ang<.65&&m.st!=='sniff'&&!(cov&&!moving)&&!(cov&&cov.smoke);
   if(see&&moving)m.alert+=dt*1.6*(1.2-ed/10);else if(see&&ed<3.2)m.alert+=dt*.7;else m.alert=max(0,m.alert-dt*.5);if(m.alert>.45&&!m.warn){m.warn=1;m.g.rotation.y+=wrap(Math.atan2(ex,ez)-m.g.rotation.y)*.3;X.sfx('wraith',.4,.8,.2)}if(m.alert<.2)m.warn=0;if(m.alert>1)caught('Мертвец заметил его и утащил за ногу назад')}
  // the hound wakes after a while and follows the blood
  const d_=c.hound;if(!d_.on&&(c.houndT+=dt)>28&&c.blood.length>10){d_.on=1;d_.i=0;d_.sn=0;X.sfx('roar',.6,1.6,.1);X.banner('Гончая взяла кровавый след. Ползи к корыту с водой')}
  if(d_.on){const p=d_.g.position;if(d_.lost>0){d_.lost-=dt;if(Math.random()<dt*2)X.sfx('wraith',.2,1.8,.3);d_.cp=null}else if(d_.sn>0){d_.sn-=dt;d_.cp=SNIFF}else{d_.cp=null;const tgt=c.blood[min(d_.i,c.blood.length-1)];if(tgt){const ex=tgt.position.x-p.x,ez=tgt.position.z-p.z,ed=hypot(ex,ez);if(ed<.35){d_.i++;if(d_.i%21===0){d_.sn=1.4;if(Math.random()<.5)X.sfx('wraith',.25,1.9,.3)}}else{p.x+=ex/ed*.95*dt;p.z+=ez/ed*.95*dt;d_.g.rotation.y=Math.atan2(ex,ez)}}const hd=hypot(h.x-p.x,h.z-p.z);if(hd<9&&!d_.near){d_.near=1;X.banner('Гончая совсем рядом')}if(hd>14)d_.near=0;if(hd<1.4)caught('Гончая нашла его по крови')}p.y=H(p.x,p.z);foeAnim(d_,dt,{})}
  for(const o of list)if(o.c3&&o!==d_&&!c.walkers.includes(o)){o.g.visible=true;foeAnim(o,dt,{})}for(const m of c.walkers)m.g.visible=true;d_.g.visible=true;
  // the feast
  if(c.feast){c.feast.l.intensity=8+3*sin(t*9);if(!c.feastSeen&&hypot(h.x-c.feast.x,h.z-c.feast.z)<22){c.feastSeen=1;X.talk('У костра пирует Гуннар с вожаками Орды. Он смеётся.','Эйрик запоминает его лицо. Это месть, которую придётся донести.')}}
  if(hypot(h.x-hx,h.z-hz)<2.2)armour()}
 function crawlEnd(){const c=C3;if(!c)return;c.trail.drop();for(const q of spears)scene.remove(q);spears=[];for(const m of c.walkers)if(m.torch)scene.remove(m.torch);for(const q of c.covers)if(q.o)scene.remove(q.o);for(const w of c.water){scene.remove(w.o);scene.remove(w.w)}if(c.feast)scene.remove(c.feast.l);c.vg.remove();C3=null;S.taleNight=0}

 // ===== act four: bare hands. No weapon: he takes them by the throat, throws them, tears them and drinks what is left
 let A4=null;const VOICE=['Голос в доспехах: «Ещё».','«Ещё. Ты голоден, как и я».','«Чувствуешь? Они слабые. Ты нет».','«Их было больше, чем тебя. Теперь меньше».','«Ты знаешь, кем был тот, кто носил меня до тебя?»','«Ещё, Хальвдан. Ещё»'];
 function act4(){step_=15;S.tale0=15;t=0;S.human=0;hero.visible=true;const [hx,hz]=P('hatch'),h=hero.position;h.set(hx+1.5,0,hz+1.5);h.y=H(h.x,h.z);S.clock=Math.floor(S.clock)+.9;S.taleNight=1;
  A4={n:0,foes:[],stage:15};const c=VC();for(let i=0;i<9;i++){const a=i/9*2*PI+rnd(-.2,.2),r=rnd(9,20),z=X.foe('walk',c[0]+sin(a)*r,c[1]+cos(a)*r,{now:1,keep:12});z.tale4=1;z.prey=X.prey;A4.foes.push(z)}
  {const z=X.foe('brute',c[0]+6,c[1]+12,{now:1,keep:12,hp:2.4});z.g.scale.setScalar(z.T.size*1.35);z.T={...z.T,size:z.T.size*1.35};z.tale4=1;z.exec=1;z.prey=X.prey;A4.foes.push(z);A4.exec=z}
  X.fade();X.banner('Голые руки');X.talk('Он выходит из люка в захваченный двор. Оружия нет.','Подойди к мертвецу и хватай его за горло. Каждое поглощение лечит.','Голос в доспехах: «Ты голоден, как и я».')}
 function grab(z){const h=hero.position,p=z.g.position;z.held=1;S.shake=.5;X.sfx('hit',.7,.6,.05);const big=z.exec;
  X.after(.15,()=>{p.y+=1.4;X.sfx('roar',.4,big?.5:1.3,.05)});
  X.after(.65,()=>{if(z.dead)return;if(big){X.banner('Палач Орды падает на колья собственного частокола');for(let i=0;i<3;i++){const s_=new THREE.Mesh(new THREE.ConeGeometry(.18,3,5),new THREE.MeshStandardMaterial({color:0x4a3626,roughness:1}));s_.position.set(p.x+rnd(-1,1),H(p.x,p.z)+1.4,p.z+rnd(-1,1));scene.add(s_);A4.stakes=(A4.stakes||[]).concat(s_)}}
   X.kill(z);for(let i=0;i<24;i++){const q=V(p.x+rnd(-1,1),p.y+rnd(.5,2),p.z+rnd(-1,1));fx.push({o:X.puff(q,0x120608,rnd(.3,.7),.8),t:.9,s:.3,mat:1,v:V(h.x-q.x,h.y+1.6-q.y,h.z-q.z).multiplyScalar(1.1)})}
   S.hp=min(X.maxHp(),S.hp+X.maxHp()*.22);A4.n++;X.flashAt(V(h.x,h.y+1.5,h.z),30,0x8a1020);X.talk(VOICE[min(VOICE.length-1,A4.n-1)])})}
 function act4Step(dt){const A=A4,h=hero.position;if(X.king&&X.king.sword)X.king.sword.visible=false;
  if(step_===15){for(let i=0;i<A.foes.length;i++){const z=A.foes[i];if(!z.dead&&!X.zombies.includes(z)){const q=X.foe(z.exec?'brute':'walk',z.g.position.x,z.g.position.z,{now:1,keep:12,hp:z.exec?2.4:1});q.tale4=1;q.exec=z.exec;q.prey=X.prey;if(z.exec){q.g.scale.setScalar(q.T.size*1.35);q.T={...q.T,size:q.T.size*1.35};A.exec=q}A.foes[i]=q}}const live=A.foes.filter(z=>!z.dead&&X.zombies.includes(z));if(!live.length){step_=16;t=0;const c=VC(),[x,z]=[c[0]-15.4+440-440,c[1]];const ig=fig('ingrid',...P('home'));ig.tx=ig.g.position.x+1;ig.tz=ig.g.position.z+2;X.banner('Двор чист');X.talk('Из погреба выходит Ингрид с детьми. В руке у неё нож.')}}
  if(step_===17&&A.gun){const o=A.gun;o.g.position.y=H(o.g.position.x,o.g.position.z)+2.2;foeAnim(o,dt,{})}}
 function pick(k){const A=A4,o=A.gun;if(!o)return;if(k===1){X.flashAt(V(o.g.position.x,o.g.position.y+1.5,o.g.position.z),40,0x8a1020);for(let i=0;i<20;i++){const q=o.g.position.clone().add(V(rnd(-.5,.5),rnd(.5,2),rnd(-.5,.5))),h=hero.position;fx.push({o:X.puff(q,0x120608,rnd(.3,.6),.8),t:.9,s:.3,mat:1,v:V(h.x-q.x,h.y+1.6-q.y,h.z-q.z).multiplyScalar(1.1)})}X.talk('Гуннар: «Я умер». Эйрик забирает то, что от него осталось.','Голос в доспехах доволен. Жители смотрят издалека.')}
  else{o.fall=1;X.talk('Эйрик разжимает руку. Гуннар падает со стены на камни двора.','«Ты должен был умереть!» — «Я умер». Жители смотрят издалека.')}drop(o);A.gun=null;step_=18;t=0;S.tale0=18;
  const c=VC(),ve=fig('velgar',c[0]+20,c[1]-14);ve.tx=ve.g.position.x;ve.tz=ve.g.position.z;X.after(4,()=>X.talk('Жители по-прежнему зовут его князем, но больше не подходят близко. Дети прячутся.','У ворот стоит незнакомец в тёмном плаще.'))}
 // ===== the hall with the armour: the chains break on their own, the voice, the oath, three seconds of black, the red eye
 function armour(){crawlEnd();step_=14;S.tale0=14;t=0;X.fade();const O=V(-2100,620,-2060),g=new THREE.Group();g.position.copy(O);scene.add(g);g.add(new THREE.Mesh(new THREE.SphereGeometry(40,20,14),new THREE.MeshBasicMaterial({color:0x010101,side:THREE.BackSide})));
  const fl=new THREE.Mesh(new THREE.CircleGeometry(30,30),new THREE.MeshStandardMaterial({color:0x16110e,roughness:1}));fl.rotation.x=-PI/2;g.add(fl);
  const rt=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:1,flatShading:true});for(let i=0;i<14;i++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.08+rnd(0,.1),.25,rnd(2.5,5),5),rt);const a=rnd(-1.3,1.3);r.position.set(sin(a)*1.6,rnd(.8,2.2),-6+cos(a)*.6-1.2);r.rotation.set(rnd(-.5,.5),0,rnd(-.6,.6));g.add(r)}const seat=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.1,1.8),rt);seat.position.set(0,.55,-6);g.add(seat);
  const K=X.buildKing(),rig=X.makeKing(K);K.carry(0);const kg=new THREE.Group();kg.add(K.g);kg.scale.setScalar(1.15);kg.position.set(0,1.16,-5.95);g.add(kg);for(const e of K.eyes||[])e.material.color.setRGB(0,0,0);
  const f={amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:true,sitPose:0,nuke:null,room:true,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0};
  const lm=new THREE.MeshStandardMaterial({color:0x3a3a40,metalness:.8,roughness:.4}),links=[];for(let i=0;i<22;i++){const l=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,5,10),lm);const side=i<11?-1:1,k=(i%11)/10;l.position.set(side*(.6+k*2.4),1.6+sin(k*PI)*.5-k*1.2,-5.8+k*.6);l.rotation.set(i%2?PI/2:0,0,i*.4);g.add(l);links.push(l)}
  const eye=new THREE.PointLight(0xff1a08,0,8,1.6);eye.position.set(0,3.1,-5.3);g.add(eye);const amb=new THREE.PointLight(0xffa060,60,30,1.4);amb.position.set(0,6,0);g.add(amb);const egg=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),new THREE.MeshStandardMaterial({color:0x0a0806,roughness:.3,emissive:0x2a0804}));egg.scale.y=1.3;egg.position.set(3.6,.6,-6.6);g.add(egg);
  const blk=document.createElement('div');blk.style.cssText='position:fixed;inset:0;background:#000;z-index:45;pointer-events:none;opacity:0;transition:opacity .5s';document.body.appendChild(blk);
  cine={g,K,rig,f,eye,toy:egg,men:[],O,t:0,T:22,armour:1,links,blk,amb,said:0,L0:[X.sun.intensity,X.hemi.intensity]};
  X.talk('Зал под кузницей. Цепи на доспехах трескаются сами.','Голос из доспехов: «Я ждал тебя двадцать лет, Хальвдан. Надень меня. Или умри напрасно».','Эйрик вспоминает «Не трогай их». Смотрит на люк, где остались его люди. И выбирает клятву.')}
 const shot2=[[0,[0,2.2,4],[0,1.8,-6]],[6,[1.6,2.6,-1.5],[0,2.2,-6]],[12,[.6,3,-3.4],[0,3,-6]],[22,[.4,3.1,-3.9],[0,3.05,-6]]];
 function armourStep(dt){const c=cine;c.t+=dt;const T=c.t;X.sun.intensity=0;X.hemi.intensity=.04;c.g.visible=true;let i=0;while(i<shot2.length-2&&T>shot2[i+1][0])i++;const a=shot2[i],b=shot2[i+1],k=sm((T-a[0])/(b[0]-a[0]));cam.position.copy(v.set(...a[1]).lerp(w.set(...b[1]),k).add(c.O));cam.lookAt(V(...a[2]).lerp(V(...b[2]),k).add(c.O));cam.updateMatrixWorld();
  c.rig.update({look:null,dt,speed:0,yaw:0,S:c.f,time:performance.now()/1000});
  if(T>4.5&&!c.broke){c.broke=1;X.sfx('clang',.9,.5,.05);X.sfx('chain',.8,.8,.1);for(const l of c.links)l.userData.v=V(rnd(-3,3),rnd(1,5),rnd(-2,3))}if(c.broke)for(const l of c.links){const u=l.userData.v;u.y-=9.8*dt;l.position.addScaledVector(u,dt);if(l.position.y<.05){l.position.y=.05;u.set(0,0,0)}l.rotation.x+=dt*4}
  if(T>11&&!c.beat){c.beat=1;X.beep(46,.4,'sine',.4,.6);X.banner('Он надевает доспехи по частям')}if(T>14&&!c.dark){c.dark=1;c.blk.style.opacity=1;X.beep(40,.6,'sine',.35,.5)}
  if(T>17.2&&!c.lit){c.lit=1;c.blk.style.opacity=0;c.f.sit=false;for(const e of c.K.eyes||[])e.material.color.setRGB(3,.2,.05);X.sfx('roar',.5,.5,.1);X.talk('Из-под шлема идёт дым. Вспыхивает красный глаз.','«Я не чувствую ничего. Кроме клятвы».')}
  if(c.lit){c.eye.intensity=14+4*sin(T*5);if(Math.random()<dt*16)fx.push({o:X.puff(V(c.O.x+rnd(-.2,.2),c.O.y+3.2,c.O.z-5.6),0x2a2626,rnd(.3,.7),.6),t:rnd(1,1.8),s:.6,mat:1,v:V(rnd(-.2,.2),rnd(.6,1.2),rnd(-.2,.2))})}
  if(T>c.T){c.blk.remove();scene.remove(c.g);cine=null;X.fade();act4()}}
 // ---- the bridge to the rest, until the second and third acts are their own: the fort, the prince, the betrayal
 function bridge(){const el=document.createElement('div');el.id='taleCard';el.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(6,3,2,.94);color:#e8dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:6vh 8vw;font:18px/1.5 Georgia,serif;text-align:center';
  const L=['Утром из сотни жителей Сольвика живы четырнадцать. Среди них Ингрид, слепая Тора и странно нетронутый ярл Гуннар.','Из четырнадцати Эйрик поднял частокол на дворе Ульфа. Люди назвали его молодым князем и поклялись ему.','А потом, в самую большую волну, Гуннар перерубил канат и открыл ворота: «Тьма обещала мне жизнь без конца. Ей нужен только ты».','Ингрид с детьми успела в погреб. В Эйрика вонзились три копья, и он упал.'];
  el.innerHTML=L.map((l,i)=>`<p style="margin:0;max-width:720px;opacity:0;transition:opacity 1.2s ${.6+i*1.6}s">${l}</p>`).join('')+`<button style="margin-top:18px;padding:10px 26px;font:16px Georgia,serif;background:#2a120a;color:#f0d8b8;border:1px solid #8a4a2a;border-radius:6px;cursor:pointer;opacity:0;transition:opacity 1s ${1+L.length*1.6}s">Продолжить</button>`;document.body.appendChild(el);requestAnimationFrame(()=>el.querySelectorAll('p,button').forEach(q=>q.style.opacity=1));X.exitLock();el.querySelector('button').onclick=()=>{el.remove();crawl()}}
 function act4End(){if(!A4)return;for(const s_ of A4.stakes||[])scene.remove(s_);if(A4.wall)scene.remove(A4.wall);if(X.king&&X.king.sword)X.king.sword.visible=true;A4=null;S.taleNight=0;done()}
 function done(){step_=0;S.tale0=99;S.human=0;hero.visible=true;for(const o of[...list])drop(o);if(hammer){scene.remove(hammer);hammer=null}if(props){scene.remove(props);props=null}me=null;S.clock=Math.floor(S.clock)+1.08;X.home();X.save();X.quest();X.deed0()}
 // ---- start: a fresh island game begins here
 function start(fromStep){build();tool();S.human=1;const [x,z]=P('anvil');hero.position.set(x+2,H(x+2,z+2),z+2);S.clock=Math.floor(S.clock)+.12;
  me=zombieModel('p_eirik',null,false);me.g.scale.setScalar(1.02);scene.add(me.g);me.id='eirik';list.push(me);
  fig('ulf',...P('forge').map((q,i)=>q+(i?1.6:1.8)));fig('asne',...P('home'));fig('liv',P('home')[0]+1.4,P('home')[1]+.6);fig('sven',...P('stable'));fig('orm',...P('shore'));
  if(fromStep>=15&&fromStep<20){setStep(8);step_=14;act4()}else if(fromStep===13||fromStep===14){setStep(8);step_=12;crawl()}else if(fromStep>=2)setStep(min(8,fromStep));else{setStep(1);prologue()}}
 // ---- every frame of the game
 function tick(dt){if(!S.isle)return;if(!step_){if(S.deed===0&&!S.tale0&&!S.bossOn&&X.ready())start();else if(S.tale0>=1&&S.tale0<20&&!list.length&&X.ready())start(S.tale0);return}t+=dt;glowT+=dt;S.human=step_<15?1:0;const h=hero.position;
  if(hammer)hammer.visible=!C3;if(props){props.visible=true;props.light.intensity=6+2*sin(t*7);props.coal.material.color.setHSL(.06,1,.45+.1*sin(t*5));props.fire.intensity=step_>=8&&step_<9?10+3*sin(t*9):0;if(iron){const k=step_===2?.5+.5*sin(glowT*2.4):0;iron.material.color.setRGB(.2+1.4*k,.1+.5*k*k,.06)}}
  if(step_===8.5&&t>11)nightStart();if(step_===11&&t>9){step_=12;bridge()}
  if(night)nightStep(dt);if(C3&&step_===13)crawlStep(dt);if(A4)act4Step(dt);
  for(const o of list){if(o===me||o.c3||cine&&cine.men.includes(o))continue;o.g.visible=true;if(o.cp===FALL){o.fall=(o.fall||0)+dt;o.g.position.y=H(o.g.position.x,o.g.position.z)-sm((o.fall-2)/3)*.6;foeAnim(o,dt,{});continue}
   if(o.hug>0){o.hug-=dt;if(o.hug<=0)o.cp=null}const d=hypot(h.x-o.g.position.x,h.z-o.g.position.z);if(o.id==='liv'&&step_<9&&!o.hug){o.tx=P('home')[0]+1.4+sin(t*.4)*2;o.tz=P('home')[1]+1.5+cos(t*.5)*1.5}if(o.id==='ulf'&&step_<9){const [ax,az]=P('anvil');o.tx=ax+1.4;o.tz=az+1.2}walk(o,dt,1);if(d<6&&o.cp!==DOWN)face(o,dt)}}
 // ---- before each picture: the boy stands where the king is, the prologue holds the camera
 let lt=0;function draw(){const n=performance.now(),dt=lt?min(.05,(n-lt)/1000):.016;lt=n;if(A4&&!cine){if(X.king&&X.king.sword)X.king.sword.visible=false;if(me)me.g.visible=false;return}if(cine){if(cine.armour)armourStep(dt);else cineStep(dt);hero.visible=false;return}if(!S.human||!me)return;hero.visible=false;me.g.visible=true;const p=me.g.position;p.copy(hero.position);const yw=hero.rotation.y,ph0=me.b.ph;
  if(C3){me.g.rotation.y+=wrap(yw-me.g.rotation.y)*min(1,dt*2.6);me.cp={prone:{u:C3.mv>0?1:0}};foeAnim(me,dt,{});if(hammer)hammer.visible=false;spearStep();return}
  me.g.rotation.y=yw;const ready=!!bl||byAnvil()||!!(night&&X.zombies.some(z=>z.night&&!z.dead&&hypot(z.g.position.x-p.x,z.g.position.z-p.z)<7));me.cp=ham&&hammer?HM.hold(ham,dt,{ready,sp:me.b.v||0,ph:ph0}):null;foeAnim(me,dt,{});
  if(hammer){hammer.visible=me.g.visible;HM.place(hammer,ham,p,me.g.rotation.y,me.g.scale.x,palmAt(me,BONE.HAR,v))}}
 return{tick,draw,near,act,arms,bound,start,get list(){return list},get step(){return step_},get cine(){return !!cine},get C(){return cine},skip:()=>{if(cine){cine.t=cine.T;if(cine.armour)armourStep(0);else endCine()}},get C3(){return C3},get A4(){return A4},pick,q(){const D=STEPS[step_];if(step_===8.5)return'<b>Вечер у костра</b><span>Ингрид поёт</span>';if(step_===15)return`<b>Голые руки</b><span>Очисти двор. Поглощено: ${A4?A4.n:0}</span>`;if(step_===16)return'<b>Двор чист</b><span>Подойди к Ингрид</span>';if(step_===17)return'<b>Гуннар на стене</b><span>Схвати предателя</span>';if(step_===18)return'<b>Незнакомец у ворот</b><span>Поговори с ним</span>';if(step_===13)return'<b>Ползком к люку под горном</b><span>Держи шаг, чтобы ползти. Отпусти, чтобы замереть</span>';if(step_===14)return'<b>Зал с доспехами</b><span></span>';if(step_>=11)return'<b>Катакомбы под кузницей</b><span>Ульф умирает</span>';if(!D)return null;return`<b>${D.q}</b><span>${step_===2?D.p+good+' из 5':''}</span>`},at(){if(step_===13)return P('hatch');if(step_>=16&&step_<=18){const o=who(step_===16?'ingrid':step_===17?'gunnar':'velgar');return o?[o.g.position.x,o.g.position.z]:null}if(step_===15)return null;const D=STEPS[step_];return D&&D.at?D.at():null},clear(){for(const o of[...list])drop(o);if(cine){if(cine.pr)cine.pr.end();else{X.sun.intensity=cine.L0[0];X.hemi.intensity=cine.L0[1];scene.remove(cine.g)}cine=null}if(hammer){scene.remove(hammer);hammer=null}if(props){scene.remove(props);props=null}if(night)nightEnd();if(C3)crawlEnd();if(A4){for(const s_ of A4.stakes||[])scene.remove(s_);if(A4.wall)scene.remove(A4.wall);A4=null}step_=0;me=null;S.human=0}}}
