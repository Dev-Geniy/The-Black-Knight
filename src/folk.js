// ===== the people of Solvik: fourteen who lived through the Night of Ash, and two who came to the bell.
// They have names, homes and work. From the end of the second act the dragon takes one of them at dawn.
import * as THREE from 'three';import {blossomTree} from './garden.js';
import {flameG,flameM} from './world.js';
import {zombieModel,foeAnim,boneAt,BONE,dragonHere} from './foes.js';
import {makeRig} from './dragonrig.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
// the houses of the village that still stand: x, z, turn, width, depth, height (as the place builds them)
const HOUSES=[[-17,9,.4,7,5.4,3],[10,17,-2.55,7.4,5.4,3.2],[13,-14,-.75,7,5,2.8],[-5,-18,.22,8,5.6,3.3]],RUINS=[[-6,19,2.84,6,5],[19,2,-1.5,6,5],[-19,-7,1.25,5.6,4.8]];
export const PEOPLE=[
 {id:'ingrid',n:'Ингрид',r:'дочь рыбака',k:'folkw',h:0,s:0.97,l:['Молодой князь! Вечером у костра я спою, если придёте.','Говорят, вы совсем не спите. Это правда?']},
 {id:'eyvind',n:'Эйвинд',g:'Эйвинда',r:'рыбак',k:'folk',h:0,s:1.02,l:['Видел ночью огонь над горами. Это не звёзды.','Лодку я починил, князь. Только плыть некуда.']},
 {id:'signe',n:'Сигне',r:'рыбачка',k:'folkw',h:0,s:0.96,l:['Сети пустые. Море будто слушает кого-то другого.','Рыба уходит от берега. Не к добру.']},
 {id:'torstein',n:'Торстейн',r:'старый плотник',k:'folk',h:1,s:0.97,sl:.8,l:['Частокол держится, князь. Дерева бы ещё.','Ульф был нашим кузнецом. А вы теперь наш князь.']},
 {id:'kari',n:'Кари',r:'подмастерье кузнеца',k:'folk',h:1,s:0.96,l:['Горн у ворот держу горячим, князь.','Ульф учил меня ковать. Теперь буду учиться у вас.']},
 {id:'brand',n:'Бранд',g:'Бранда',r:'лесоруб',k:'folk',h:1,s:1.1,l:['Ель в чаще нынче тяжёлая, а мертвецы под ней злые.','Срублю вам новую башню, только скажите.']},
 {id:'tora',n:'Тора',r:'слепая сказительница',k:'folkw',h:1,s:0.92,sl:.55,l:['Я не вижу вас, князь, но слышу, как звенит ваше железо.','У каждого короля этого острова когда-то был хозяин. Запомните это.']},
 {id:'hakon',n:'Хакон',r:'кожевник',k:'folk',h:2,s:1.05,l:['Дети при мне, а значит, я спокоен. Пока.','Мои ремни выдержат даже ваш доспех.']},
 {id:'arne',n:'Арне',r:'сын Хакона',k:'folk',h:2,s:0.72,sl:1.15,l:['Князь, а можно потрогать ваш меч?','Сольвейг говорит, что вы не человек. Я ей не верю.']},
 {id:'solveig',n:'Сольвейг',r:'дочь Хакона',k:'folkw',h:2,s:0.7,sl:1.15,l:['Я видела в лесу кукол из веток. Они смотрели на меня.','Арне трус. А я ничего не боюсь.']},
 {id:'astrid',n:'Астрид',r:'пекарша',k:'folkw',h:2,s:0.95,l:['Хлеба на всех не хватит, но я стараюсь.','Возьмите лепёшку. Не хотите? Ну, как знаете.']},
 {id:'gunnar',n:'Гуннар',r:'ярл',k:'folk',h:3,s:1.07,l:['Я был ярлом, когда ты ещё ковал подковы.','Мальчишка в железе. Посмотрим, надолго ли тебя хватит.']},
 {id:'bjorn',n:'Бьорн',r:'пастух',k:'folk',h:3,s:0.99,l:['Овцы опять пропадают. Я хожу за стены искать их, вы уж не сердитесь.','Собака моя захворала. Я ношу ей еду в лес.']},
 {id:'ranveig',n:'Ранвейг',r:'травница',k:'folkw',h:3,s:0.94,l:['От ран у меня есть мази. От тоски нет.','Пепел на травах. Плохие нынче травы.']},
 {id:'geir',n:'Гейр',g:'Гейра',r:'охотник',k:'folk',h:3,s:1.03,l:['На хребте я видел кости. Большие, как лодки.','Вороны сидят над стеной и смотрят вниз. Не нравится мне это.']},
 {id:'oddny',n:'Оддни',r:'ткачиха',k:'folkw',h:3,s:0.98,l:['Я соткала вам знамя, князь. Чёрное, как вы хотели.','Нитки кончаются, а зима близко.']}];
// whom the dragon takes, in this order; when: after the camp of the dead, then after every king
export const PREY=['brand','eyvind','astrid','ranveig','signe','geir','oddny'],DUE=[5,9,14,19,24,29,34];
const POST={brand:[1,-1.6],eyvind:[0,1.6],astrid:[2,1.6],ranveig:[3,-1.6],signe:[0,-1.6],geir:[3,1.6],oddny:[3,2.9]};
export const MEMO={ingrid:'Мою мать звали Хельга. Хельга, да.',eyvind:'Жену мою звали Гудрун. Неужели я её забыл?',signe:'Брата звали Ивар. Он утонул весной.',torstein:'Ульф. Кузнец Ульф. Как я мог забыть его имя?',kari:'Сестру мою звали Альва.',brand:'Отца звали Свейн.',tora:'Асне. Твою мать звали Асне, князь.',hakon:'Мать моих детей звали Сигрун.',arne:'Бабушку звали Рагна. Она пекла мёд.',solveig:'Бабушку звали Фрейя! И мою куклу тоже.',astrid:'Мужа звали Торд.',gunnar:'Моего сына звали Халльдор. Не спрашивай больше.',bjorn:'Пса звали Бран. А людей... Эрленд. Брат.',ranveig:'Учительницу звали Вигдис.',geir:'Друга звали Кетиль. Его забрали волки.',oddny:'Дочку звали Тюра.'};
const WALK=['eyvind','signe','ingrid'],SLEEP={w:1,ax:[-1.45,-1.4],az:[-.1,.1],el:[-.08,-.08],tilt:.05,hx:.3,jaw:.05,y:0},LIMP={w:1,ax:[.25,.3],az:[-.2,.2],el:[-.3,-.3],tilt:.45,hx:.7,jaw:.2,y:0},FEARP={w:1,ax:[-2.4,-2.3],az:[-.5,.5],el:[-.3,-.3],tilt:-.15,hx:-.35,jaw:.7,y:0};
const ITEM={brand:0x6a5a40,eyvind:0x3a5a6a,astrid:0xc8b890,ranveig:0x5a7a3a,signe:0x2a4a6a,geir:0x5a4030,oddny:0x6a2a4a};
export function makeFolk(X){const {S,hero,scene,ISL,FX}=X,H=(x,z)=>ISL.H(x,z);
 const by={};PEOPLE.forEach(p=>by[p.id]=p);let list=[],built=null,dawn=null,lastDay=null,nearT=0,said=null;
 /* where they live: Solvik, as it was or built again (town.js), or the street in the king's outer yard (burg.js). A home may bring its own houses: H the four of theirs, more the others, well, r or box how far they walk */const home=()=>X.home&&X.home()||{},C0=()=>home().at||X.isleP('village'),HS=()=>home().H||HOUSES,local=(h,a,b)=>{const [x,z,r]=HS()[h],q=cos(r),n=sin(r),c=C0();return[c[0]+x+a*q+b*n,c[1]+z-a*n+b*q]},door=(h,f=1.4)=>local(h,0,HS()[h][4]/2+f);
 const st=()=>S.folk||(S.folk={gone:[],news:null});
 /* the jarl opened the gate: he does not live among them any more */const gone=id=>id==='gunnar'||st().gone.includes(id)||(st().dead||[]).includes(id),alive=()=>PEOPLE.filter(p=>!gone(p.id));
 // inside a house or a ruin there is no way
 function blocked(x,z){const o=home(),c=C0();for(const [hx,hz,r,w,d] of[...HS(),...(o.H?[]:RUINS),...(o.more||[])]){const dx=x-(c[0]+hx),dz=z-(c[1]+hz),q=cos(r),n=sin(r),a=dx*q-dz*n,b=dx*n+dz*q;if(Math.abs(a)<w/2+.5&&Math.abs(b)<d/2+.5)return true}const w=o.well?[c[0]+o.well[0],c[1]+o.well[1]]:[c[0]+1,c[1]+1];if(hypot(x-w[0],z-w[1])<1.9)return true;if(o.box)return Math.abs(x-c[0])>o.box[0]||Math.abs(z-c[1])>o.box[1];return hypot(x-c[0],z-c[1])>(o.r||S.wallR||27)}
 // ---- what stands by their doors: a post, a lamp that burns while they live, their thing hung there when they are gone, then a stone
 const lampM=new THREE.MeshBasicMaterial({color:0xffb050,fog:true}),darkM=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.9});
 function build(){if(built)return;built={g:new THREE.Group(),posts:{}};scene.add(built.g);const wood=new THREE.MeshStandardMaterial({color:0x3a2c20,roughness:.95}),stone=new THREE.MeshStandardMaterial({color:0x7a766e,roughness:1});
  for(const id of PREY){const [h,s]=POST[id],[x,z]=local(h,s,HS()[h][4]/2+.8),y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);
   const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,2.1,6),wood);post.position.y=1.05;post.castShadow=true;g.add(post);const arm=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.06),wood);arm.position.set(.22,2.0,0);g.add(arm);
   const lamp=new THREE.Mesh(new THREE.BoxGeometry(.2,.26,.2),lampM);lamp.position.set(.42,1.78,0);g.add(lamp);const item=new THREE.Mesh(new THREE.PlaneGeometry(.34,.62,1,3),new THREE.MeshStandardMaterial({color:ITEM[id],roughness:1,side:THREE.DoubleSide}));item.position.set(0,1.35,.1);item.visible=false;g.add(item);
   const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.42,0),stone);rock.scale.set(1,1.4,.6);rock.position.set(-.55,.3,0);rock.visible=false;rock.castShadow=true;g.add(rock);
   built.g.add(g);built.posts[id]={g,lamp,item,rock}}
  marks()}
 function marks(){if(!built)return;for(const id of PREY){const o=built.posts[id],t=gone(id);o.lamp.material=t?darkM:lampM;o.item.visible=t;o.rock.visible=t&&!!S.dragDead}}
 // ---- the people themselves: bodies from the same clay as the dead, but alive
 function spawn(){const away=X.away?X.away():[];for(const p of alive()){if(away.includes(p.id))continue;const z=zombieModel('p_'+p.id,null,false),[x,q]=door(p.h,1.2+rnd(0,2.5));z.g.position.set(x+rnd(-1,1),H(x,q),q+rnd(-1,1));z.g.rotation.y=rnd(0,6.28);z.g.scale.setScalar((p.s||1)*1.0);scene.add(z.g);
   Object.assign(z,{p,tx:x,tz:q,wait:rnd(0,4),talk:0,fear:0,home:0,line:0});list.push(z)}}
 function despawn(){for(const z of list){if(z.grab)scene.remove(z.grab);scene.remove(z.g);z.own.forEach(m=>m.dispose())}list=[]}
 function pick(z){const p=z.p,c=C0();for(let i=0;i<6;i++){let x,q;if(Math.random()<.6){const [dx,dz]=door(p.h,1.5+rnd(0,3.5));x=dx+rnd(-2.5,2.5);q=dz+rnd(-2.5,2.5)}else{const a=rnd(0,6.28),r=rnd(4.5,10);x=c[0]+1+sin(a)*r;q=c[1]+1+cos(a)*r}if(!blocked(x,q)){z.tx=x;z.tz=q;return}}}
 // ---- the dragon over the village at dawn: a body of his own, only for the flight
 let R=null;function rig(){if(!R)R=makeRig(scene,ISL.U,{phone:X.touch()});return R}
 const pk=X.peak||[650,520];
 function startDawn(id,seen){const c=C0(),v=list.find(z=>z.p.id===id),a=Math.atan2(pk[0]-c[0],pk[1]-c[1]);dawn={id,seen,t:0,a,v,c,grab:0};if(!seen||!dragonHere())return;
  rig();R.show(true);const C=R.c;Object.assign(C,{fly:1,open:1,jaw:.04,lookK:0,heat:.3});X.roar(.7,2.4,.8);X.banner(home().H?'На рассвете над двором замка тень дракона':'На рассвете над Сольвиком тень дракона');
  for(const z of list){z.fear=1;z.home=1;if(z===v){z.home=0;z.tx=c[0]+1+sin(a+1.6)*7;z.tz=c[1]+1+cos(a+1.6)*7}}}
 // the path: from the mountains, down over the one he wants, and back up with him
 const path=(t,d,o)=>{const {c,a}=d,k=t/12,dx=sin(a),dz=cos(a),T=d.v?d.v.g.position:V(c[0],0,c[1]);let x,y,z;
  if(t<6){const u=sm(t/6),s=260*(1-u);x=T.x+dx*s+cos(a)*30*sin(u*PI);z=T.z+dz*s-sin(a)*30*sin(u*PI);y=H(T.x,T.z)+80-68*u}else{const u=(t-6)/6,s=-40*u-180*u*u;x=T.x+dx*s;z=T.z+dz*s;y=H(T.x,T.z)+12+40*u+70*u*u}
  return o.set(x,y,z)};
 const p0=V(),p1=V(),cl0=V();
 function dawnStep(dt){const d=dawn;d.t+=dt;if(!d.seen){take(d.id);dawn=null;return}
  const C=R.c;path(d.t,d,p0);path(d.t+.05,d,p1);const vx=p1.x-p0.x,vz=p1.z-p0.z,vy=p1.y-p0.y;C.x=p0.x;C.z=p0.z;C.alt=p0.y-H(p0.x,p0.z)-3.36;C.yaw+=wrap(Math.atan2(vx,vz)-C.yaw)*min(1,dt*5);C.pitch=-Math.atan2(vy,max(.5,hypot(vx,vz)))*.6;C.fly=1;C.open=1;C.roll=sin(d.t*.9)*.15;C.ground=(x,z)=>H(x,z);
  R.step(dt);R.lod(X.cam.position.distanceTo(R.body.p));
  if(d.t>5.6&&d.t<6.2&&d.v){C.jaw=1;C.hk=.9}else{C.jaw=.06;C.hk=0}
  if(d.v&&!d.grab&&d.t>5.9){d.grab=1;S.shake=Math.max(S.shake,.6);X.thud(1,26);X.sfx('wraith',.6,1.6,.1);for(const z of list)z.fear=1}
  if(d.v&&d.grab){const z=d.v;R.at('HAL',cl0);z.g.position.set(cl0.x,cl0.y-1.1,cl0.z);z.fear=1;z.cp={w:1,ax:[-2.6,-2.5],az:[-.4,.4],el:[-.2,-.2],tilt:-.2,hx:-.4,jaw:.6,y:0}}
  if(d.t>3&&d.t<9&&Math.random()<dt*2)X.sfx('wraith',.12,rnd(1.3,1.9),.4);
  if(d.t>14){take(d.id);R.show(false);for(const z of list){z.fear=0;z.home=0}dawn=null;const p=by[d.id];X.banner(`Дракон унёс ${p.g||p.n}`);setTimeout(()=>X.talk(says('Дозорный',`${p.n}, ${p.r}. Его больше нет, князь.`.replace('Его',p.k==='folkw'?'Её':'Его')),says('Дозорный','Мы ничего не смогли сделать. Он уходит слишком высоко.')),1500)}}
 function take(id){const s=st();if(!s.gone.includes(id))s.gone.push(id);const i=list.findIndex(z=>z.p.id===id);if(i>=0){const z=list[i];scene.remove(z.g);z.own.forEach(m=>m.dispose());list.splice(i,1)}if(!dawn||!dawn.seen)s.news=id;marks();X.save()}
 let crowd=null,marchT=0,gear=[];const KIDS=['arne','solveig','tora','gunnar','ingrid'],TURN=['hakon','astrid','eyvind'],FALL=['oddny','geir','signe','ranveig','astrid','eyvind','brand','bjorn'];
 let sea=null,memoT=0,walkT=0,roots=null,knots=[],grabT=0,stumpT=0;
 const trouble=()=>!S.isle?'':!1?'sand':!1?'sea':S.deed===31&&!S.undroot?'roots':'';
 function seaAt(){if(sea!==null)return sea;const c=C0();sea=false;for(let r=30;r<=400&&!sea;r+=10)for(let i=0;i<24;i++){const a=i/24*6.283,x=c[0]+sin(a)*r,q=c[1]+cos(a)*r;if(ISL.water(x,q)>H(x,q)+.4){sea=[x,q];break}}return sea}
 // ---- pitchforks and torches: the people go up to the dragon with the king
 const stickG=new THREE.CylinderGeometry(.025,.03,1.7,5),woodM=new THREE.MeshStandardMaterial({color:0x5a4430,roughness:1}),prongG=new THREE.CylinderGeometry(.012,.006,.34,4),ironM=new THREE.MeshStandardMaterial({color:0x6a6a70,roughness:.6,metalness:.6});
 function arm(z,i){const g=new THREE.Group(),st_=new THREE.Mesh(stickG,woodM);g.add(st_);if(i%2){const f=new THREE.Mesh(flameG,flameM);f.position.y=.84;f.scale.setScalar(.42);f.renderOrder=4;f.frustumCulled=false;g.add(f);g.fire=f}else for(let k=-1;k<=1;k++){const pr=new THREE.Mesh(prongG,ironM);pr.position.set(k*.06,.98,0);g.add(pr)}scene.add(g);z.gear=g;gear.push(g)}
 function march(){if(crowd)return;crowd=list.filter(z=>!KIDS.includes(z.p.id));crowd.forEach((z,i)=>{z.slot=i;z.back=0;z.dying=0;z.home=0;z.fear=0;arm(z,i)});for(const z of list)if(KIDS.includes(z.p.id)){z.home=1;z.g.visible=false}S.march=1;marchT=0;crowd.d0=null;crowd.turned=0;
  X.banner('Хватит ждать');X.talk('Люди берут вилы и факелы. Ведите их к двору драконоборцев у подножия хребта.');X.save()}
 function endMarch(){if(!crowd)return;for(const g of gear)scene.remove(g);gear=[];crowd=null;despawn();if(S.march===1)S.march=2}
 function marchStep(dt){const h=hero.position,f=hero.rotation.y,y=X.yard||[496,185],Dy=hypot(h.x-y[0],h.z-y[1]),c=C0();marchT+=dt;if(crowd.d0===null)crowd.d0=hypot(c[0]-y[0],c[1]-y[1]);const pr=1-Dy/crowd.d0;
  // on the way some turn back. Nobody blames them
  if(crowd.turned<2&&pr>(crowd.turned?.6:.3)){const z=crowd.find(q=>TURN.includes(q.p.id)&&!q.back)||crowd.find(q=>!q.back&&!FALL.includes(q.p.id)&&q.p.id!=='kari'&&q.p.id!=='torstein');crowd.turned++;if(z){z.back=1;X.talk(`${z.p.n}: «${{hakon:'У меня дети, князь! Простите.',bjorn:'Я пастух, а не воин. Простите меня.',astrid:'Не могу. Ноги не идут. Простите.',eyvind:'Я вернусь к лодке. Простите, князь.'}[z.p.id]||'Простите, князь. Я не могу.'}»`)}}
  // at the foot of the ridge the dragon comes down on the crowd
  if(S.deed===36&&X.dragonSt&&X.dragonSt()==='yard'&&!crowd.hit)crowd.hit=marchT;
  if(crowd.hit){const k=marchT-crowd.hit,who=crowd.filter(q=>!q.back&&!q.dying&&FALL.includes(q.p.id));if((k>1.5&&crowd.burnt!==1&&crowd.burnt!==2||k>4&&crowd.burnt===1)&&who.length){const z=who[0];z.dying=1;crowd.burnt=(crowd.burnt||0)+1;const p=z.g.position;FX.sparks(V(p.x,p.y+1,p.z),90,[3,1.1,.25],9,.16,1.2);for(let i=0;i<14;i++)X.fx&&X.fx.push({o:X.puff(V(p.x+rnd(-1,1),p.y+rnd(0,2),p.z+rnd(-1,1)),0x2a2420,rnd(.6,1.2),.6),t:rnd(1,2),s:1,mat:1,v:V(0,rnd(1,3),0)});X.thud(.9,30);const s_=st();s_.dead=s_.dead||[];s_.dead.push(z.p.id);X.banner(`${z.p.n} ${z.p.k==='folkw'?'погибла':'погиб'} в огне`);X.save()}else if(k>4&&!who.length&&!crowd.burnt)crowd.burnt=2;
   if(k>6.5&&!crowd.told){crowd.told=1;X.talk('Кари отдаёт вам факел: «Дальше мы не пойдём, князь. Мы унесём раненых. А вы... вернитесь».','Наверх вы пойдёте один.');for(const z of crowd)z.back=1}}
  if(S.dragDead||S.deed>37||crowd.told&&marchT-crowd.hit>20)return endMarch();
  for(const z of crowd){const p=z.g.position;if(z.dying){z.dying+=dt;z.cp={w:1,kneel:1,ax:[-1.6,-1.6],az:[-.4,.4],el:[-1,-1],tilt:.7,hx:.6,jaw:.6,y:0};foeAnim(z,dt,{});if(z.dying>2)z.g.visible=false;gearAt(z);continue}
   let tx,tq,sp=6.5;if(z.back){tx=c[0];tq=c[1];sp=2.4;if(hypot(p.x-h.x,p.z-h.z)>45){z.g.visible=false;if(z.gear)z.gear.visible=false;continue}}else{const i=z.slot,row=Math.floor(i/3),col=i%3-1;tx=h.x-sin(f)*(3.2+row*1.6)+cos(f)*col*1.4;tq=h.z-cos(f)*(3.2+row*1.6)-sin(f)*col*1.4}
   const dx=tx-p.x,dq=tq-p.z,d=hypot(dx,dq);if(d>45&&!z.back){p.x=tx;p.z=tq}else if(d>.4){const a=Math.atan2(dx,dq);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*6);const s2=min(d,sp*dt*cl(d/2,.3,1.2));p.x+=sin(a)*s2;p.z+=cos(a)*s2}
   p.y=H(p.x,p.z);z.g.visible=true;z.cp={w:.75,ax:[-.25,-1.25],az:[-.15,.2],el:[-.3,-1.05],tilt:.05,hx:-.05,jaw:0,y:0};foeAnim(z,dt,{});gearAt(z)}}
 function gearAt(z){const g=z.gear;if(!g)return;g.visible=z.g.visible;const p=boneAt(z,BONE.HAR,V());g.position.set(p.x,p.y+.45,p.z);g.rotation.set(.15,z.g.rotation.y,0);if(g.fire){g.fire.scale.setScalar(.42+.05*sin(performance.now()/60+z.slot));if(Math.random()<.08)FX.sparks(V(p.x,p.y+1.4,p.z),2,[2.6,1.2,.3],2,.05,.5)}}
 const due=()=>S.dragDead?0:Math.min(PREY.length,DUE.filter(n=>S.deed>=n).length);
 // ---- what they say
 const says=(n,t)=>`${n}: «${t.replace(/[«»]/g,'')}»`;
 function words(z){if(trouble()==='sand'&&!(S.memo||[]).includes(z.p.id))return'Я... не помню. Песок забрал имена. Даже лица.';const p=z.p,s=st(),g=s.gone.map(i=>by[i]).filter(Boolean),L=p.l.slice();if(g.length){const q=g[g.length-1];L.push(p.id==='gunnar'?'Пока ты ходишь по острову, он берёт наших людей.':`${q.n} не вернётся. Кто следующий, князь?`)}if(S.dragDead&&g.length)L.push('Мы поставили камни у дверей тех, кого он унёс.');return L[z.line++%L.length]}
 function near(h){if(!list.length||dawn)return null;const tr=trouble();
  if(S.deed===35&&(S.woes||{}).fork&&!S.march&&!crowd){const b=X.bell?X.bell():null;if(b&&hypot(h.x-b[0],h.z-b[1])<5)return{x:b[0],z:b[1],t:'Повести людей к Дракону',go:march}}
  // first: one held by roots, then one walking in his sleep
  for(const z of list){const p=z.g.position,d=hypot(p.x-h.x,p.z-h.z);if(z.grab&&d<2.8)return{x:p.x,z:p.z,t:`Вырвать из корней: ${z.p.n}`,go:()=>free(z,1)};if(z.sleep&&!z.carry&&d<2.6)return{x:p.x,z:p.z,t:`Унести домой: ${z.p.n}`,go:()=>{z.carry=1;z.ct=0;X.sfx('door',.2,1.6,.2)}}}
  let b=null,bd=2.8;for(const z of list){if(z.home||z.sleep||z.grab)continue;const p=z.g.position,d=hypot(p.x-h.x,p.z-h.z);if(d<bd){bd=d;b=z}}if(!b)return null;const p=b.g.position;const ask=tr==='sand'&&!(S.memo||[]).includes(b.p.id);return{x:p.x,z:p.z,t:ask?`Спросить имя: ${b.p.n}`:`Поговорить: ${b.p.n}, ${b.p.r}`,go:()=>{b.talk=2.6;b.wait=Math.max(b.wait,3);b.tx=p.x;b.tz=p.z;if(ask)carve(b);else X.talk(says(b.p.n,words(b)))}}}
 // ---- the sand takes the names: every name spoken is cut into the stone in the square
 function carve(z){const m=S.memo=S.memo||[];if(m.includes(z.p.id))return;m.push(z.p.id);stoneGlint();X.sfx('clang',.3,1.4,.1);if(m.length>=8){S.memory=1;X.talk(`${z.p.n}: «${MEMO[z.p.id]}»`,'Восемь имён на камне. Проклятие слабеет: люди вспоминают лица. Даже вы снова видите лица своих.');X.banner('Камень памяти')}else X.talk(`${z.p.n}: «${MEMO[z.p.id]}»`,`Имя вырезано на камне. Имён на камне: ${m.length} из 8.`);X.save()}
 let memo=null;function stoneGlint(){if(!memo)return;const p=memo.position;FX&&FX.sparks(V(p.x,p.y+1.6,p.z),24,[2.6,1.8,.6],5,.08,.8)}
 // ---- roots from below
 function free(z,saved){if(!z.grab)return;const r=z.grab;z.grab=null;z.cp=null;z.fear=1;z.home=0;z.flee=8;scene.remove(r);if(saved){X.banner(`${z.p.n} на свободе`);X.thud(.6,40)}else X.banner(`${z.p.n} ${z.p.k==='folkw'?'ранена':'ранен'} корнями`);const [x,q]=door(z.p.h,.4);z.tx=x;z.tz=q}
 const rootG=new THREE.CylinderGeometry(.08,.5,3,7),rootM=new THREE.MeshStandardMaterial({color:0x4a2a1a,roughness:1});
 function grab(z){const r=new THREE.Group();for(let i=0;i<3;i++){const m=new THREE.Mesh(rootG,rootM),a=i*2.1;m.position.set(sin(a)*.4,0,cos(a)*.4);m.rotation.set(sin(a)*.25,0,cos(a)*.25);m.castShadow=true;r.add(m)}const p=z.g.position;r.position.set(p.x,H(p.x,p.z)-1.5,p.z);scene.add(r);z.grab=r;z.grabT=9;z.fear=1;X.banner(`Корни схватили: ${z.p.n}!`);X.sfx('wraith',.35,1.7,.2);X.thud(.8,36)}
 function rootsStep(dt,D){const c=C0();if(!roots){if(D>100)return;roots=1;knots=[];for(let i=0;i<3;i++){let x,q;for(let k=0;k<20;k++){const a=i*2.094+rnd(-.5,.5),r=rnd(7,15);x=c[0]+1+sin(a)*r;q=c[1]+1+cos(a)*r;if(!blocked(x,q))break}const z=X.foe('knot',x,q,{now:1,keep:13});z.bar.visible=false;z.g.scale.setScalar(2.3);z.own[1].color.setRGB(.8,.55,.45);knots.push(z);S.shake=Math.max(S.shake,.5);X.thud(1,30)}
   X.banner(home().H?'Корни во дворе замка':'Корни под Сольвиком');X.talk('Корни лезут из-под земли, князь! Они ломают колодцы и хватают людей.','Рубите три узла, из которых они растут. И вырывайте из корней тех, кого схватили.')}
  if(D>220){for(const z of knots)if(!z.dead){scene.remove(z.g);const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1)}knots=[];roots=null;for(const z of list)if(z.grab)free(z,0);return}
  for(const z of list)if(z.grab){z.grabT-=dt;const p=z.g.position;z.grab.position.set(p.x,H(p.x,p.z)-1.5+1.6*min(1,(9-z.grabT)/1.2),p.z);if(z.grabT<=0)free(z,0)}
  if((grabT-=dt)<0){grabT=7;const c2=list.filter(z=>z.g.visible&&!z.grab&&!z.home&&!z.flee);if(c2.length)grab(c2[Math.random()*c2.length|0])}
  if((stumpT-=dt)<0){stumpT=12;const live=knots.filter(k=>!k.dead);if(live.length&&X.zombies.filter(q=>q.rtv&&!q.dead).length<5)for(let i=0;i<2;i++){const k=live[Math.random()*live.length|0].g.position,a=rnd(0,6.28),o=X.foe('stump',k.x+sin(a)*3,k.z+cos(a)*3,{now:1});o.rtv=1}}
  if(knots.length&&knots.every(k=>k.dead)){S.undroot=1;roots=null;for(const z of list)if(z.grab)free(z,1);X.save();X.banner('Корни ушли');X.talk('Корни ушли вниз, туда, где их хозяин: на Красную поляну под Древом мира.','Король-Корень там, князь. Он не поднимется к нам сам, значит, мы спустимся к нему.')}}
 const knot={step(dt,D,z){if(!z||z.dead)return;const t=performance.now()/1000;z.cp={w:1,ax:[-2.5+.3*sin(t*1.3),-2.5+.3*cos(t*1.1)],az:[-.6,.6],el:[-.2,-.2],tilt:.1*sin(t*.7),hx:-.3,jaw:.4,y:0};foeAnim(z,dt,{})},hurt:(n)=>n,get on(){return!!roots&&knots.some(k=>!k.dead)},frac(){let a=0;for(const k of knots)a+=k.dead?0:max(0,k.hp)/k.max;return knots.length?a/knots.length:0}};
 const night_=()=>ISL.U.uNight.value>.55;
 let live0=null;
 function step(dt){{const q=C0().join();if(live0!==null&&q!==live0&&!dawn&&!crowd){/* they have moved: their posts and lamps go to the new doors */despawn();if(built){scene.remove(built.g);built=null;memo=null}}live0=q}if(built)built.g.visible=!S.past;const h=hero.position,c=C0(),D=hypot(h.x-c[0],h.z-c[1]),open=S.isle&&S.deed>=4&&!S.ev&&!(X.busy&&X.busy());
  if(!open||D>210&&!crowd){if(list.length)despawn();if(R&&!dawn)R.show(false)}else{build();if(!list.length&&D<170)spawn()}
  // dawn: the island day turns over
  const day=Math.floor(S.clock||0);if(lastDay===null)lastDay=day;if(day>lastDay&&S.isle&&!(X.busy&&X.busy())){lastDay=day;const s=st(),n=due();if(s.gone.length<n&&!dawn&&!S.cine){const id=PREY.find(i=>!gone(i));if(id)startDawn(id,open&&D<170&&list.some(z=>z.p.id===id))}}
  if(dawn)dawnStep(dt);
  {const s=st();if(s.news2&&!night_()&&open&&D<60&&!S.cine){const p=by[s.news2];s.news2=null;X.talk(`${p.n} ушёл ночью к морю. Утром ${p.k==='folkw'?'её':'его'} нашли на берегу без сознания.`.replace('ушёл',p.k==='folkw'?'ушла':'ушёл'))}}
  const s=st();if(s.news&&open&&D<60&&!S.cine&&!S.bossOn&&(nearT-=dt)<0){const p=by[s.news];s.news=null;X.talk(says('Дозорный',`Князь! Пока вас не было, на рассвете дракон унёс ${p.g||p.n}.`),says('Дозорный','Мы стреляли из луков. Он ушёл слишком высоко.'));X.save()}
  if(crowd){marchStep(dt);return}
  if(!1&&S.dragDead&&!S.buried&&open&&D<60&&!S.cine&&list.length){S.buried=1;marks();X.talk('В логове дракона нашли кости и вещи тех, кого он унёс.','Мы похоронили их у их дверей, князь. Под каждым именем теперь камень.');X.save()}
  if(S.deed===35&&(S.woes||{}).fork&&!S.march&&open&&D<60&&!S.cine&&!S.marchTold&&list.length){S.marchTold=1;X.talk('Князь, люди собрались у колокола.','Торстейн говорит за всех: «Хватит ждать. Поведи нас к нему».')}
  const tr=trouble();if(tr==='roots'&&open)rootsStep(dt,D);else if(roots&&tr!=='roots'){roots=null}
  if(built&&!memo&&S.deed>=20){const [x,q]=[c[0]+3.4,c[1]-7.4];memo=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.2,.5),new THREE.MeshStandardMaterial({color:0x5c574e,roughness:1,flatShading:true}));memo.position.set(x,H(x,q)+1,q);memo.castShadow=true;built.g.add(memo)}
  if(built&&!built.tree&&S.rootDead){const [x,q]=[c[0]-5,c[1]+5],g=blossomTree(5);g.position.set(x,H(x,q)-.1,q);built.g.add(g);built.tree=g}
  if(tr==='sand'&&open&&D<60&&!S.sandTold&&!S.cine){S.sandTold=1;X.banner('Песок засыпал имена');X.talk('Тора: «После бури люди забывают имена мёртвых. Сначала имена, потом лица».','«Спросите каждого, князь. Пусть назовёт одно имя, а вы вырежьте его на камне на площади. Пока камень стоит, песок слабее».')}
  if(!list.length)return;const night=ISL.U.uNight.value>.55,sw=tr==='sea'&&night&&seaAt();
  if(sw&&!S.walkTold&&D<70&&!S.cine){S.walkTold=1;X.talk(says('Дозорный','Князь, рыбаки по ночам встают и идут к морю. Глаза открыты, а сами спят.'),says('Дозорный','Будить нельзя и бить нельзя. Только отнести домой на руках.'))}
  // nobody stands inside somebody else
  if(!night)for(let i=0;i<list.length;i++){const a=list[i];if(!a.g.visible||a.carry||a.grab||a.home)continue;for(let j=0;j<i;j++){const b=list[j];if(!b.g.visible||b.carry||b.grab||b.home)continue;const p=a.g.position,q=b.g.position,dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz);if(d<.85){const k=(.85-d)*min(1,dt*4)*.5,ux=d>.01?dx/d:sin(i),uz=d>.01?dz/d:cos(i);if(!blocked(p.x+ux*k,p.z+uz*k)){p.x+=ux*k;p.z+=uz*k}if(!blocked(q.x-ux*k,q.z-uz*k)){q.x-=ux*k;q.z-=uz*k}if(hypot(a.tx-b.tx,a.tz-b.tz)<.8)pick(a)}}}
  for(const z of list){const p=z.g.position,P=z.p;z.talk=max(0,z.talk-dt);if(z.flee>0)z.flee-=dt;
   /* led by a scene or a fight (ruin.js, town.js): it moves and poses him itself */if(z.act){z.act(z,dt);continue}
   if(sw&&WALK.includes(P.id)&&!z.woke&&!z.lost){if(!z.sleep){z.sleep=1;z.g.visible=true;const [x,q]=door(P.h,1);p.set(x,H(x,q),q)}}else if(z.sleep&&!z.carry){z.sleep=0;z.woke=0}
   if(!night){z.woke=0;z.lost=0}
   if(z.carry){const f=hero.rotation.y;p.set(h.x+cos(f)*.9,h.y+.5,h.z-sin(f)*.9);z.g.rotation.y=f;z.cp=LIMP;foeAnim(z,dt,{});const [dx,dq]=door(P.h,.8);z.ct=(z.ct||0)+dt;if(z.ct>1.5&&hypot(p.x-dx,p.z-dq)<3.5){z.carry=0;z.sleep=0;z.woke=1;p.y=H(p.x,p.z);S.walkN=(S.walkN||0)+1;X.banner(`${P.n} ${P.k==='folkw'?'проснулась':'проснулся'} у своей двери`);if(S.walkN>=3){S.walked=1;X.talk('Трое спасены от моря. Утопленница зовёт их по ночам, князь.','Пока она поёт, они будут вставать. Её надо заставить замолчать.')}X.save()}continue}
   if(z.sleep){const [sx,sq]=sea;const dx=sx-p.x,dq=sq-p.z,d=hypot(dx,dq);if(d<3){z.sleep=0;z.lost=1;z.g.visible=false;S.folk.news2=P.id;continue}const a=Math.atan2(dx,dq);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*2);p.x+=sin(a)*.75*dt;p.z+=cos(a)*.75*dt;p.y=H(p.x,p.z);z.cp=SLEEP;foeAnim(z,dt,{});continue}
   if(z.grab){z.cp=FEARP;p.y=H(p.x,p.z);foeAnim(z,dt,{});continue}
   const goHome=(night||z.home||S.giantsOn||S.taleNight||S.raid&&home().H||z.flee>0)&&!(dawn&&z===dawn.v);
   if(goHome){const [x,q]=door(P.h,.2);z.tx=x;z.tz=q}
   const dx=z.tx-p.x,dz=z.tz-p.z,d=hypot(dx,dz),sp=(P.sl||1)*(z.fear?2.6:1.05);
   if(dawn&&z===dawn.v&&dawn.grab){foeAnim(z,dt,{});continue}
   if(d>.25){/* round the houses and the fences, from bend to bend */let gx=z.tx,gz=z.tz;if(X.round&&!home().H&&d>1.5){if(!z.way||hypot(z.wx-z.tx,z.wz-z.tz)>1||(z.wg=(z.wg||0)-dt)<0){z.way=X.round.route(p,{x:z.tx,z:z.tz});z.wx=z.tx;z.wz=z.tz;z.wi=1;z.wg=rnd(5,8)}const W=z.way;while(z.wi<W.length-1&&hypot(W[z.wi][0]-p.x,W[z.wi][1]-p.z)<.6)z.wi++;[gx,gz]=W[z.wi]}
    const a=Math.atan2(gx-p.x,gz-p.z),er=wrap(a-z.g.rotation.y);z.g.rotation.y+=er*min(1,dt*5);const st_=min(d,sp*dt*max(.3,cos(min(1.4,Math.abs(er))))),nx=p.x+sin(a)*st_,nz=p.z+cos(a)*st_;if(z.way||!blocked(nx,nz)||goHome){p.x=nx;p.z=nz}else pick(z)}
   else if(goHome){z.g.visible=false}else if((z.wait-=dt)<0){z.wait=rnd(3,9);pick(z)}
   if(!goHome)z.g.visible=true;p.y=H(p.x,p.z);
   // they turn to the king when he comes close, and step out of his way
   const hx=h.x-p.x,hz=h.z-p.z,hd=hypot(hx,hz);if(hd<6&&d<.3&&!z.fear)z.g.rotation.y+=wrap(Math.atan2(hx,hz)-z.g.rotation.y)*min(1,dt*3);
   if(hd<.7&&hd>.01){h.x=p.x+hx/hd*.7;h.z=p.z+hz/hd*.7}
   if(!z.fear)z.cp=null;foeAnim(z,dt,hd<9&&!z.fear?{at:[h.x,h.y,h.z]}:{})}}
 return{knot,step,near,marks,despawn,trouble,march,get crowd(){return crowd},endMarch,get list(){return list},get dawn(){return dawn},due,gone,
  test(id){const c=C0(),h=hero.position;id=id||PREY.find(i=>!gone(i));if(!id)return false;startDawn(id,hypot(h.x-c[0],h.z-c[1])<170&&list.some(z=>z.p.id===id));return true},
  clear(){if(crowd){for(const g of gear)scene.remove(g);gear=[];crowd=null}despawn();dawn=null;lastDay=null;if(R)R.show(false)}}}
