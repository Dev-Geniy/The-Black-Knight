// ===== the people of Solvik: fourteen who lived through the Night of Ash, and two who came to the bell.
// They have names, homes and work. From the end of the second act the dragon takes one of them at dawn.
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
import {makeRig} from './dragonrig.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
// the houses of the village that still stand: x, z, turn, width, depth, height (as the place builds them)
const HOUSES=[[-17,9,.4,7,5.4,3],[10,17,.9,7.4,5.4,3.2],[13,-14,2.4,7,5,2.8],[-5,-18,3.2,8,5.6,3.3]],RUINS=[[-6,19,-.2,6,5],[19,2,1.7,6,5],[-19,-7,-1.2,5.6,4.8]];
export const PEOPLE=[
 {id:'ingrid',n:'Ингрид',r:'дочь рыбака',k:'folkw',h:0,c:[1,.92,.9],l:['Молодой князь! Вечером у костра я спою, если придёте.','Говорят, вы совсем не спите. Это правда?']},
 {id:'eyvind',n:'Эйвинд',g:'Эйвинда',r:'рыбак',k:'folk',h:0,c:[.9,.95,1],l:['Видел ночью огонь над горами. Это не звёзды.','Лодку я починил, князь. Только плыть некуда.']},
 {id:'signe',n:'Сигне',r:'рыбачка',k:'folkw',h:0,c:[.85,.95,1.05],l:['Сети пустые. Море будто слушает кого-то другого.','Рыба уходит от берега. Не к добру.']},
 {id:'torstein',n:'Торстейн',r:'старый плотник',k:'folk',h:1,c:[.8,.78,.75],sl:.8,l:['Частокол держится, князь. Дерева бы ещё.','Ульф был нашим кузнецом. А вы теперь наш князь.']},
 {id:'kari',n:'Кари',r:'подмастерье кузнеца',k:'folk',h:1,c:[.7,.66,.62],s:.94,l:['Горн у ворот держу горячим, князь.','Ульф учил меня ковать. Теперь буду учиться у вас.']},
 {id:'brand',n:'Бранд',g:'Бранда',r:'лесоруб',k:'folk',h:1,c:[1.05,.9,.8],s:1.06,l:['Ель в чаще нынче тяжёлая, а мертвецы под ней злые.','Срублю вам новую башню, только скажите.']},
 {id:'tora',n:'Тора',r:'слепая сказительница',k:'folkw',h:1,c:[.75,.75,.8],sl:.55,s:.94,l:['Я не вижу вас, князь, но слышу, как звенит ваше железо.','У каждого короля этого острова когда-то был хозяин. Запомните это.']},
 {id:'hakon',n:'Хакон',r:'кожевник',k:'folk',h:2,c:[.95,.85,.75],l:['Дети при мне, а значит, я спокоен. Пока.','Мои ремни выдержат даже ваш доспех.']},
 {id:'arne',n:'Арне',r:'сын Хакона',k:'folk',h:2,c:[1,1,1],s:.72,sl:1.15,l:['Князь, а можно потрогать ваш меч?','Сольвейг говорит, что вы не человек. Я ей не верю.']},
 {id:'solveig',n:'Сольвейг',r:'дочь Хакона',k:'folkw',h:2,c:[1.1,1,.85],s:.74,sl:1.15,l:['Я видела в лесу кукол из веток. Они смотрели на меня.','Арне трус. А я ничего не боюсь.']},
 {id:'astrid',n:'Астрид',r:'пекарша',k:'folkw',h:2,c:[1.1,1.02,.9],l:['Хлеба на всех не хватит, но я стараюсь.','Возьмите лепёшку. Не хотите? Ну, как знаете.']},
 {id:'gunnar',n:'Гуннар',r:'ярл',k:'folk',h:3,c:[.55,.6,.85],s:1.04,l:['Я был ярлом, когда ты ещё ковал подковы.','Мальчишка в железе. Посмотрим, надолго ли тебя хватит.']},
 {id:'bjorn',n:'Бьорн',r:'пастух',k:'folk',h:3,c:[.95,1,.85],l:['Овцы опять пропадают. Я хожу за стены искать их, вы уж не сердитесь.','Собака моя захворала. Я ношу ей еду в лес.']},
 {id:'ranveig',n:'Ранвейг',r:'травница',k:'folkw',h:3,c:[.8,.95,.8],l:['От ран у меня есть мази. От тоски нет.','Пепел на травах. Плохие нынче травы.']},
 {id:'geir',n:'Гейр',g:'Гейра',r:'охотник',k:'folk',h:3,c:[.85,.9,.75],l:['На хребте я видел кости. Большие, как лодки.','Вороны сидят над стеной и смотрят вниз. Не нравится мне это.']},
 {id:'oddny',n:'Оддни',r:'ткачиха',k:'folkw',h:3,c:[.7,.6,.9],l:['Я соткала вам знамя, князь. Чёрное, как вы хотели.','Нитки кончаются, а зима близко.']}];
// whom the dragon takes, in this order; when: after the camp of the dead, then after every king
export const PREY=['brand','eyvind','astrid','ranveig','signe','geir','oddny'],DUE=[6,10,15,20,25,30,35];
const POST={brand:[1,-1.6],eyvind:[0,1.6],astrid:[2,1.6],ranveig:[3,-1.6],signe:[0,-1.6],geir:[3,1.6],oddny:[3,2.9]};
const ITEM={brand:0x6a5a40,eyvind:0x3a5a6a,astrid:0xc8b890,ranveig:0x5a7a3a,signe:0x2a4a6a,geir:0x5a4030,oddny:0x6a2a4a};
export function makeFolk(X){const {S,hero,scene,ISL}=X,H=(x,z)=>ISL.H(x,z);
 const by={};PEOPLE.forEach(p=>by[p.id]=p);let list=[],built=null,dawn=null,lastDay=null,nearT=0,said=null;
 const C0=()=>X.isleP('village'),local=(h,a,b)=>{const [x,z,r]=HOUSES[h],q=cos(r),n=sin(r),c=C0();return[c[0]+x+a*q+b*n,c[1]+z-a*n+b*q]},door=(h,f=1.4)=>local(h,0,HOUSES[h][4]/2+f);
 const st=()=>S.folk||(S.folk={gone:[],news:null});
 const gone=id=>st().gone.includes(id),alive=()=>PEOPLE.filter(p=>!gone(p.id));
 // inside a house or a ruin there is no way
 function blocked(x,z){const c=C0();for(const [hx,hz,r,w,d] of[...HOUSES,...RUINS]){const dx=x-(c[0]+hx),dz=z-(c[1]+hz),q=cos(r),n=sin(r),a=dx*q-dz*n,b=dx*n+dz*q;if(Math.abs(a)<w/2+.5&&Math.abs(b)<d/2+.5)return true}const w=[c[0]+1,c[1]+1];if(hypot(x-w[0],z-w[1])<1.9)return true;return hypot(x-c[0],z-c[1])>27}
 // ---- what stands by their doors: a post, a lamp that burns while they live, their thing hung there when they are gone, then a stone
 const lampM=new THREE.MeshBasicMaterial({color:0xffb050,fog:true}),darkM=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.9});
 function build(){if(built)return;built={g:new THREE.Group(),posts:{}};scene.add(built.g);const wood=new THREE.MeshStandardMaterial({color:0x3a2c20,roughness:.95}),stone=new THREE.MeshStandardMaterial({color:0x7a766e,roughness:1});
  for(const id of PREY){const [h,s]=POST[id],[x,z]=local(h,s,HOUSES[h][4]/2+.8),y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);
   const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,2.1,6),wood);post.position.y=1.05;post.castShadow=true;g.add(post);const arm=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.06),wood);arm.position.set(.22,2.0,0);g.add(arm);
   const lamp=new THREE.Mesh(new THREE.BoxGeometry(.2,.26,.2),lampM);lamp.position.set(.42,1.78,0);g.add(lamp);const item=new THREE.Mesh(new THREE.PlaneGeometry(.34,.62,1,3),new THREE.MeshStandardMaterial({color:ITEM[id],roughness:1,side:THREE.DoubleSide}));item.position.set(0,1.35,.1);item.visible=false;g.add(item);
   const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.42,0),stone);rock.scale.set(1,1.4,.6);rock.position.set(-.55,.3,0);rock.visible=false;rock.castShadow=true;g.add(rock);
   built.g.add(g);built.posts[id]={g,lamp,item,rock}}
  marks()}
 function marks(){if(!built)return;for(const id of PREY){const o=built.posts[id],t=gone(id);o.lamp.material=t?darkM:lampM;o.item.visible=t;o.rock.visible=t&&!!S.dragDead}}
 // ---- the people themselves: bodies from the same clay as the dead, but alive
 function spawn(){const away=X.away?X.away():[];for(const p of alive()){if(away.includes(p.id))continue;const z=zombieModel(p.k,null,false),[x,q]=door(p.h,1.2+rnd(0,2.5));z.g.position.set(x+rnd(-1,1),H(x,q),q+rnd(-1,1));z.g.rotation.y=rnd(0,6.28);z.g.scale.setScalar((p.s||1)*1.0);scene.add(z.g);z.own[1].color.setRGB(...p.c);
   Object.assign(z,{p,tx:x,tz:q,wait:rnd(0,4),talk:0,fear:0,home:0,line:0});list.push(z)}}
 function despawn(){for(const z of list){scene.remove(z.g);z.own.forEach(m=>m.dispose())}list=[]}
 function pick(z){const p=z.p,c=C0();for(let i=0;i<6;i++){let x,q;if(Math.random()<.6){const [dx,dz]=door(p.h,1.5+rnd(0,3.5));x=dx+rnd(-2.5,2.5);q=dz+rnd(-2.5,2.5)}else{const a=rnd(0,6.28),r=rnd(4.5,10);x=c[0]+1+sin(a)*r;q=c[1]+1+cos(a)*r}if(!blocked(x,q)){z.tx=x;z.tz=q;return}}}
 // ---- the dragon over the village at dawn: a body of his own, only for the flight
 let R=null;function rig(){if(!R)R=makeRig(scene,ISL.U,{phone:X.touch()});return R}
 const pk=X.peak||[650,520];
 function startDawn(id,seen){const c=C0(),v=list.find(z=>z.p.id===id),a=Math.atan2(pk[0]-c[0],pk[1]-c[1]);dawn={id,seen,t:0,a,v,c,grab:0};if(!seen)return;
  rig();R.show(true);const C=R.c;Object.assign(C,{fly:1,open:1,jaw:.04,lookK:0,heat:.3});X.roar(.7,2.4,.8);X.banner('На рассвете над Сольвиком тень дракона');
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
  if(d.t>14){take(d.id);R.show(false);for(const z of list){z.fear=0;z.home=0}dawn=null;const p=by[d.id];X.banner(`Дракон унёс ${p.g||p.n}`);setTimeout(()=>X.talk(`${p.n}, ${p.r}. Его больше нет, князь.`.replace('Его',p.k==='folkw'?'Её':'Его'),'Мы ничего не смогли сделать. Он уходит слишком высоко.'),1500)}}
 function take(id){const s=st();if(!s.gone.includes(id))s.gone.push(id);const i=list.findIndex(z=>z.p.id===id);if(i>=0){const z=list[i];scene.remove(z.g);z.own.forEach(m=>m.dispose());list.splice(i,1)}if(!dawn||!dawn.seen)s.news=id;marks();X.save()}
 const due=()=>S.dragDead?0:Math.min(PREY.length,DUE.filter(n=>S.deed>=n).length);
 // ---- what they say
 function words(z){const p=z.p,s=st(),g=s.gone.map(i=>by[i]).filter(Boolean),L=p.l.slice();if(g.length){const q=g[g.length-1];L.push(p.id==='gunnar'?'Пока ты ходишь по острову, он берёт наших людей.':`${q.n} не вернётся. Кто следующий, князь?`)}if(S.dragDead&&g.length)L.push('Мы поставили камни у дверей тех, кого он унёс.');return L[z.line++%L.length]}
 function near(h){if(!list.length||dawn)return null;let b=null,bd=2.8;for(const z of list){if(z.home)continue;const p=z.g.position,d=hypot(p.x-h.x,p.z-h.z);if(d<bd){bd=d;b=z}}if(!b)return null;const p=b.g.position;return{x:p.x,z:p.z,t:`Поговорить: ${b.p.n}, ${b.p.r}`,go:()=>{b.talk=2.6;b.wait=Math.max(b.wait,3);b.tx=p.x;b.tz=p.z;X.talk(words(b))}}}
 function step(dt){const h=hero.position,c=C0(),D=hypot(h.x-c[0],h.z-c[1]),open=S.isle&&S.deed>=4&&!S.ev;
  if(!open||D>210){if(list.length)despawn();if(R&&!dawn)R.show(false)}else{build();if(!list.length&&D<170)spawn()}
  // dawn: the island day turns over
  const day=Math.floor(S.clock||0);if(lastDay===null)lastDay=day;if(day>lastDay&&S.isle){lastDay=day;const s=st(),n=due();if(s.gone.length<n&&!dawn&&!S.cine){const id=PREY[s.gone.length];startDawn(id,open&&D<170&&list.some(z=>z.p.id===id))}}
  if(dawn)dawnStep(dt);
  const s=st();if(s.news&&open&&D<60&&!S.cine&&!S.bossOn&&(nearT-=dt)<0){const p=by[s.news];s.news=null;X.talk(`Князь! Пока вас не было, на рассвете дракон унёс ${p.g||p.n}.`,'Мы стреляли из луков. Он ушёл слишком высоко.');X.save()}
  if(!list.length)return;const night=ISL.U.uNight.value>.55;
  for(const z of list){const p=z.g.position,P=z.p;z.talk=max(0,z.talk-dt);const goHome=(night||z.home||S.giantsOn)&&!(dawn&&z===dawn.v);
   if(goHome){const [x,q]=door(P.h,.2);z.tx=x;z.tz=q}
   const dx=z.tx-p.x,dz=z.tz-p.z,d=hypot(dx,dz),sp=(P.sl||1)*(z.fear?2.6:1.05);
   if(dawn&&z===dawn.v&&dawn.grab){foeAnim(z,dt,{});continue}
   if(d>.25){const a=Math.atan2(dx,dz);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*5);const st_=min(d,sp*dt),nx=p.x+sin(a)*st_,nz=p.z+cos(a)*st_;if(!blocked(nx,nz)||goHome){p.x=nx;p.z=nz}else pick(z)}
   else if(goHome){z.g.visible=false}else if((z.wait-=dt)<0){z.wait=rnd(3,9);pick(z)}
   if(!goHome)z.g.visible=true;p.y=H(p.x,p.z);
   // they turn to the king when he comes close, and step out of his way
   const hx=h.x-p.x,hz=h.z-p.z,hd=hypot(hx,hz);if(hd<6&&d<.3&&!z.fear)z.g.rotation.y+=wrap(Math.atan2(hx,hz)-z.g.rotation.y)*min(1,dt*3);
   if(hd<.7&&hd>.01){h.x=p.x+hx/hd*.7;h.z=p.z+hz/hd*.7}
   if(!z.fear)z.cp=null;foeAnim(z,dt,hd<9&&!z.fear?{at:[h.x,h.y,h.z]}:{})}}
 return{step,near,marks,despawn,get list(){return list},get dawn(){return dawn},due,gone,
  test(id){const c=C0(),h=hero.position;id=id||PREY[st().gone.length];if(!id)return false;startDawn(id,hypot(h.x-c[0],h.z-c[1])<170&&list.some(z=>z.p.id===id));return true},
  clear(){despawn();dawn=null;lastDay=null;if(R)R.show(false)}}}
