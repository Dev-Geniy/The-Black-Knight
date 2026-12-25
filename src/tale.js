// ===== the beginning: a prologue in a dark throne room, then one ordinary day of Eirik, seventeen, apprentice to
// Ulf the smith in Solvik, and the Night of Ash that ends it. The king's armour is not on him yet: he is a boy with a
// hammer, and the people he meets that day are the ones he will lose or keep.
import * as THREE from 'three';
import {zombieModel,foeAnim,boneAt,BONE} from './foes.js';
import {trophyModel} from './trophy.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
const KNEEL={w:1,kneel:1,ax:[-.35,-.35],az:[-.15,.15],el:[-.5,-.5],tilt:.55,hx:.45,jaw:.1},SWING={w:1,ax:[-.4,-2.9],az:[-.2,.25],el:[-.3,-.2],tilt:-.15,hx:-.1,jaw:.3},DOWN={w:1,ax:[-.4,-1.3],az:[-.2,.3],el:[-.5,-.3],tilt:.45,hx:.2,jaw:.3},FALL={w:1,kneel:1,ax:[-.1,-.1],az:[-.5,.5],el:[-.2,-.2],tilt:1.1,hx:.7,jaw:.6},HUG={w:1,ax:[-1.3,-1.3],az:[-.5,.5],el:[-1,-1],tilt:.1,hx:.1,jaw:.2};
// the people of this one day who will not live through its night
const KIN={ulf:{n:'Ульф',k:'folk',s:1.12,c:[.62,.5,.42]},asne:{n:'Асне',k:'folkw',s:1,c:[.7,.42,.36]},liv:{n:'Лив',k:'folkw',s:.66,c:[.95,.78,.5]},sven:{n:'Свен',k:'folk',s:1,c:[.55,.6,.48]},orm:{n:'Орм',k:'folk',s:1.02,c:[.45,.55,.7]}};
export function makeTale(X){const {S,hero,scene,FX,fx,cam}=X,H=(x,z)=>X.ISL.H(x,z);
 const VC=()=>X.isleP('village'),at=(dx,dz)=>{const c=VC();return[c[0]+dx,c[1]+dz]};
 const PL={forge:[-8,-3],anvil:[-6.6,-1.6],wood:[-10.5,-6.5],home:[-15.4,12.8],stable:[13,4],shore:[24,-8],fire:[2,2],hatch:[-9.2,-3.6]};const P=k=>at(...PL[k]);
 let list=[],me=null,hammer=null,props=null,stage=null,cine=null,step_=0,t=0,iron=null,glowT=0,good=0,lastSlash=0,night=null,beat=0;const v=V(),w=V();
 // ---- the figures
 function fig(k,x,z){const D=KIN[k]||{k:'folk',s:1,c:[.6,.5,.4]},o=zombieModel(D.k,null,false);o.g.position.set(x,H(x,z),z);o.g.scale.setScalar(D.s);scene.add(o.g);o.own[1].color.setRGB(...D.c);o.id=k;o.n=D.n;o.tx=x;o.tz=z;list.push(o);return o}
 function drop(o){scene.remove(o.g);o.own.forEach(m=>m.dispose());list=list.filter(q=>q!==o)}
 const who=k=>list.find(o=>o.id===k);
 function walk(o,dt,sp=1.2){const p=o.g.position,dx=o.tx-p.x,dz=o.tz-p.z,d=hypot(dx,dz);if(d>.3){const a=Math.atan2(dx,dz);o.g.rotation.y+=wrap(a-o.g.rotation.y)*min(1,dt*4);const s=min(d,sp*dt);p.x+=sin(a)*s;p.z+=cos(a)*s}p.y=H(p.x,p.z);foeAnim(o,dt,{})}
 function face(o,dt){const h=hero.position,p=o.g.position;o.g.rotation.y+=wrap(Math.atan2(h.x-p.x,h.z-p.z)-o.g.rotation.y)*min(1,dt*3)}
 // ---- the smithy of Ulf: a hearth, an anvil, a woodpile, a hatch under the hearth
 function build(){if(props)return;props=new THREE.Group();scene.add(props);const st=new THREE.MeshStandardMaterial({color:0x5a524a,roughness:1,flatShading:true}),ir=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.5,metalness:.7}),wd=new THREE.MeshStandardMaterial({color:0x6a4a2c,roughness:1});
  const put=(m,s,k,p,r)=>{const [x,z]=P(k),o=new THREE.Mesh(m,s);o.position.set(x+(p[0]||0),H(x,z)+p[1],z+(p[2]||0));if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;props.add(o);return o};
  put(new THREE.BoxGeometry(2.4,1.2,2),st,'forge',[0,.6,0]);put(new THREE.BoxGeometry(1.6,2.6,.6),st,'forge',[0,1.6,-.8]);const coal=put(new THREE.BoxGeometry(1.5,.15,1.1),new THREE.MeshBasicMaterial({color:0xff6a18}),'forge',[0,1.24,.2]);props.coal=coal;
  put(new THREE.BoxGeometry(1,.7,.5),ir,'anvil',[0,.85,0]);put(new THREE.BoxGeometry(.5,.6,.4),ir,'anvil',[0,.3,0]);iron=put(new THREE.BoxGeometry(.5,.08,.16),new THREE.MeshBasicMaterial({color:0x331a10}),'anvil',[0,1.24,0]);
  for(let i=0;i<7;i++)put(new THREE.CylinderGeometry(.18,.18,1.4,7),wd,'wood',[(i%3-1)*.38,.2+Math.floor(i/3)*.34,0],[0,0,PI/2]);
  props.hatch=put(new THREE.BoxGeometry(1.4,.12,1.4),wd,'hatch',[0,.08,0]);
  const l=new THREE.PointLight(0xff7a2a,0,14,1.6);const [fx_,fz]=P('forge');l.position.set(fx_,H(fx_,fz)+2.2,fz);props.add(l);props.light=l;
  // the bonfire in the square
  for(let i=0;i<6;i++)put(new THREE.CylinderGeometry(.12,.12,1.3,6),wd,'fire',[0,.25,0],[PI/2.6,i/6*PI*2,0]);const fl=new THREE.PointLight(0xff8a3a,0,16,1.6);const [bx,bz]=P('fire');fl.position.set(bx,H(bx,bz)+1.6,bz);props.add(fl);props.fire=fl}
 function tool(){if(hammer)return;hammer=new THREE.Group();const h=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.8,6),new THREE.MeshStandardMaterial({color:0x5a3a22,roughness:1}));h.position.y=.1;hammer.add(h);const hd=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.16),new THREE.MeshStandardMaterial({color:0x3a3a40,metalness:.7,roughness:.4}));hd.position.y=.5;hammer.add(hd);scene.add(hammer)}
 // ---- the prologue: kneeling ranks in the dark, a king on a throne, red eye, a wooden dragon among the trophies
 function prologue(){const O=V(-2100,620,-2100),g=new THREE.Group();g.position.copy(O);scene.add(g);const blk=new THREE.MeshBasicMaterial({color:0x020101,side:THREE.BackSide});g.add(new THREE.Mesh(new THREE.SphereGeometry(70,24,16),blk));
  const fl=new THREE.Mesh(new THREE.CircleGeometry(60,40),new THREE.MeshStandardMaterial({color:0x14100e,roughness:1}));fl.rotation.x=-PI/2;g.add(fl);const st=new THREE.MeshStandardMaterial({color:0x1c1816,roughness:.9,flatShading:true});
  const box=(w_,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w_,h,d),st);m.position.set(x,y,z);g.add(m);return m};box(9,1,5,0,.5,-16);box(3.4,1.2,2,0,1.6,-16);box(3.6,5.5,.7,0,3.7,-17);for(const q of[-1,1])box(.7,2.2,2,q*1.6,2.6,-16),box(.5,9,.5,q*5,4.5,-17.5);
  const K=X.buildKing(),rig=X.makeKing(K);K.carry(0);const kg=new THREE.Group();kg.add(K.g);kg.scale.setScalar(1.25);kg.position.set(0,2.18,-15.9);g.add(kg);const f={amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:true,sitPose:0,nuke:null,room:true,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0};
  const eye=new THREE.PointLight(0xff1a08,30,12,1.6);eye.position.set(0,5.2,-14.6);g.add(eye);const amb=new THREE.PointLight(0xff5a20,150,50,1.4);amb.position.set(0,9,-8);g.add(amb);const fill=new THREE.PointLight(0x8a6aff,14,40,1.4);fill.position.set(0,6,8);g.add(fill);const L0=[X.sun.intensity,X.hemi.intensity];X.sun.intensity=0;X.hemi.intensity=.04;
  // the trophies on the wall, and the wooden dragon hanging among them
  ['troll','queen','raven','sand','siren','root','dragon'].forEach((id,i)=>{const o=trophyModel(id);o.position.set(-4.5+i*1.5,7.4+(i%2)*.4,-17.2);o.scale.setScalar(.9);g.add(o)});
  const toy=new THREE.Group(),wd=new THREE.MeshStandardMaterial({color:0x8a5a32,roughness:1,flatShading:true});const b=new THREE.Mesh(new THREE.BoxGeometry(.32,.26,.9),wd);toy.add(b);const n=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.5),wd);n.position.set(0,.2,.55);n.rotation.x=-.6;toy.add(n);const hd=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.3),wd);hd.position.set(0,.4,.78);toy.add(hd);for(const q of[-1,1]){const wg=new THREE.Mesh(new THREE.BoxGeometry(.7,.03,.4),wd);wg.position.set(q*.45,.14,0);wg.rotation.z=q*.4;toy.add(wg)}const tl=new THREE.Mesh(new THREE.ConeGeometry(.08,.6,5),wd);tl.rotation.x=-PI/2;tl.position.z=-.7;toy.add(tl);
  const str=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,2.4,4),new THREE.MeshBasicMaterial({color:0x6a5a4a}));str.position.y=1.3;toy.add(str);toy.position.set(0,8.6,-16.4);g.add(toy);
  const men=[];for(let r=0;r<4;r++)for(let i=0;i<11;i++){const o=zombieModel('skel',null,false),x=(i-5)*2.2+(r%2)*1.1,z=-3+r*3.4;o.g.position.set(O.x+x,O.y,O.z+z);o.g.rotation.y=0;o.g.scale.setScalar(1.1);scene.add(o.g);o.cp=KNEEL;men.push(o);list.push(o)}
  cine={g,K,rig,f,eye,toy,men,O,t:0,T:26,said:0,L0};X.banner('Пролог. Enter, чтобы пропустить');X.talk('Тысячи воинов в тени преклоняют колено. На троне король в шипастых доспехах.','Тора, слепая сказительница: «Он не всегда был королём. Когда-то он ковал подковы».')}
 const shot=[[0,[0,14,26],[0,2,-6]],[7,[6,4,8],[0,2,-12]],[13,[-3,4.5,-4],[0,4,-16]],[18,[1.2,8.4,-12.4],[0,8.4,-16.4]],[24,[.6,8.4,-14.4],[0,8.5,-16.4]],[26,[.6,8.4,-14.4],[0,8.5,-16.4]]];
 function cineStep(dt){const c=cine;c.t+=dt;c.g.visible=true;X.sun.intensity=0;X.hemi.intensity=.04;const T=c.t;let i=0;while(i<shot.length-2&&T>shot[i+1][0])i++;const a=shot[i],b=shot[i+1],k=sm((T-a[0])/(b[0]-a[0]));v.set(...a[1]).lerp(w.set(...b[1]),k).add(c.O);const lk=V(...a[2]).lerp(V(...b[2]),k).add(c.O);cam.position.copy(v);cam.lookAt(lk);cam.updateMatrixWorld();
  c.rig.update({look:null,dt,speed:0,yaw:0,S:c.f,time:performance.now()/1000});c.toy.rotation.y=sin(T*.6)*.3;c.toy.rotation.z=sin(T*1.1)*.05;c.eye.intensity=T<21?30+8*sin(T*3):max(0,30-(T-21)*20);for(const m of c.men){m.g.visible=true;foeAnim(m,dt,{})}
  if(Math.random()<dt*10)fx.push({o:X.puff(V(c.O.x+rnd(-4,4),c.O.y+rnd(.5,3),c.O.z-15+rnd(-2,2)),0x1a1416,rnd(1,2.4),.5),t:rnd(1.5,3),s:.6,mat:1,v:V(rnd(-.3,.3),rnd(.3,.8),rnd(-.3,.3))});
  if(T>22.5&&!c.fire){c.fire=1;X.sfx('clang',.7,.7,.1)}if(T>c.T)endCine()}
 function endCine(){if(!cine)return;X.sun.intensity=cine.L0[0];X.hemi.intensity=cine.L0[1];scene.remove(cine.g);for(const m of cine.men)drop(m);cine=null;X.fade();setStep(2)}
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
  if(step_===10)return{...d('hatch'),r:3,t:'Спуститься в люк под горном',go:hatch};return null}
 function strike(){const k=.5+.5*sin(glowT*2.4);if(k>.6){good++;X.sfx('clang',.7,1.5,.05);FX.sparks(V(...[P('anvil')[0],H(...P('anvil'))+1.3,P('anvil')[1]]),26,[3,1.4,.4],6,.1,.6);if(good>=5){S.taleShoe=1;setStep(3)}}else{X.sfx('hit',.5,.6,.05);X.banner('Железо остыло: бей, пока светится')}me&&(me.sw=.45)}
 function evening(){X.fade();S.clock=Math.floor(S.clock)+.66;step_=8.5;t=0;X.talk('У костра Ингрид поёт про море, которое помнит имена всех, кто в нём утонул.','«Спи, рыбак, у тёмной воды, утро вернёт тебе сети...»','Тора слушает, закрыв слепые глаза. Ярл Гуннар смотрит на холмы.')}
 function hatch(){X.fade();X.sfx('door',.8,.5,.2);step_=11;t=0;nightEnd();X.talk('Под горном катакомбы. На троне из корней сидят пустые шипастые доспехи в цепях. На печати клеймо ворона.','В нише лежит тёплое чёрное яйцо.','Ульф: «Не трогай их. Он ждёт тебя. Он всегда ждал». Эйрик: «Кто?» Ульф не отвечает.')}

 // ===== act three, played: a hundred metres on his belly to the hatch under Ulf's forge, through a yard that is the Horde's now
 const CR={w:1,kneel:1,tilt:1.5,hx:1.1,ax:[-2.4,-2.9],az:[-.4,.4],el:[-.2,-.3],jaw:.3,y:-.35},STILL={w:1,kneel:1,tilt:1.55,hx:1.2,ax:[-.2,-.3],az:[-.7,.7],el:[-.1,-.1],jaw:.5,y:-.45},SNIFF={w:1,ax:[-.3,-.3],az:[-.2,.2],el:[-.4,-.4],tilt:.3,hx:-.5,jaw:.8};
 let C3=null;
 function route(){const [hx,hz]=P('hatch');let best=null;for(let i=0;i<16;i++){const a=i/16*2*PI,sx=hx+sin(a)*92,sz=hz+cos(a)*92;let ok=1,rough=0,last=H(hx,hz);for(let k=1;k<=12;k++){const x=hx+sin(a)*92*k/12,z=hz+cos(a)*92*k/12,g=H(x,z);if(X.ISL.water(x,z)>g-.2){ok=0;break}rough+=Math.abs(g-last);last=g}if(ok&&(!best||rough<best.r))best={a,r:rough,sx,sz}}return best||{a:0,sx:hx,sz:hz+92}}
 function crawl(){const R0=route(),[hx,hz]=P('hatch'),ux=(hx-R0.sx)/92,uz=(hz-R0.sz)/92,nx=-uz,nz=ux,pt=(k,o)=>[R0.sx+ux*92*k+nx*o,R0.sz+uz*92*k+nz*o];
  S.clock=Math.floor(S.clock)+.9;S.taleNight=1;step_=13;S.tale0=13;t=0;for(const k of['asne','liv','sven','orm','ulf']){const o=who(k);if(o)drop(o)}
  C3={u:[ux,uz],pt,walkers:[],covers:[],water:[],blood:[],E:1,still:0,mv:0,last:V(),cp:pt(0,0),dragT:0,houndT:0,gun:0};
  const h=hero.position;h.set(...[pt(0,0)[0],0,pt(0,0)[1]]);h.y=H(h.x,h.z);C3.last.copy(h);
  // the dead on patrol: they walk, stop, turn their heads and sniff, then turn
  [[.18,-7],[.32,6],[.47,-5],[.6,7],[.74,-6],[.86,5]].forEach(([k,o],i)=>{const [x,z]=pt(k,o),m=zombieModel(i===2?'brute':'walk',null,false);m.g.position.set(x,H(x,z),z);m.g.scale.setScalar(i===2?1.8:1);scene.add(m.g);m.home=[x,z];m.a=Math.atan2(-nx*Math.sign(o),-nz*Math.sign(o));m.g.rotation.y=m.a;m.w=rnd(2,5);m.st='walk';m.alert=0;m.k=k;m.c3=1;list.push(m);C3.walkers.push(m);if(i%2===0){const l=new THREE.PointLight(0xff8a3a,6,12,1.6);scene.add(l);m.torch=l}});
  // the bodies, a cart on its side, smoke from a burning house: places to lie still
  const wd=new THREE.MeshStandardMaterial({color:0x4a3626,roughness:1});[[.1,2.5],[.24,-2],[.38,1.5],[.52,-2.5],[.66,2],[.8,-1.5],[.93,1.8]].forEach(([k,o],i)=>{const [x,z]=pt(k,o);if(i===2){const c=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.2,1.4),wd);c.position.set(x,H(x,z)+.6,z);c.rotation.set(0,rnd(0,3),.3);c.castShadow=true;scene.add(c);C3.covers.push({x,z,r:2.4,o:c})}else if(i===4){C3.covers.push({x,z,r:3.4,smoke:1})}else{const b=zombieModel(i%2?'folkw':'folk',null,false);b.g.position.set(x,H(x,z),z);b.g.rotation.y=rnd(0,6.28);b.cp=FALL;b.c3=1;b.g.position.y=H(x,z)-.5;scene.add(b.g);list.push(b);C3.covers.push({x,z,r:2,b})}});
  // two water troughs that wash the blood trail away
  for(const k of[.36,.7]){const [x,z]=pt(k,k<.5?-3.5:3.5),o=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,.9),wd);o.position.set(x,H(x,z)+.25,z);scene.add(o);const w_=new THREE.Mesh(new THREE.BoxGeometry(1.9,.05,.7),new THREE.MeshStandardMaterial({color:0x2a5a7a,roughness:.1}));w_.position.set(x,H(x,z)+.47,z);scene.add(w_);C3.water.push({x,z,o,w:w_})}
  // the traitor at his feast with the chiefs of the Horde
  {const [x,z]=pt(.55,15);const gu=fig('sven',x,z);gu.id='gunnar';gu.own[1].color.setRGB(.5,.3,.6);gu.cp={w:1,kneel:1,ax:[-1.2,-.4],az:[-.2,.2],el:[-1,-.2],tilt:-.1,hx:-.2,jaw:.6};const l=new THREE.PointLight(0xff7a2a,10,16,1.6);l.position.set(x+1.5,H(x,z)+1.5,z);scene.add(l);C3.feast={x,z,l};for(const q of[-1,1]){const b=zombieModel('brute',null,false);b.g.position.set(x+q*2.4,H(x+q*2.4,z+1.5),z+1.5);b.g.scale.setScalar(1.7);b.g.rotation.y=Math.atan2(-q,-.5);b.cp=gu.cp;b.c3=1;scene.add(b.g);list.push(b)}}
  // the hound, at first asleep by the gate
  {const [x,z]=pt(-.05,0),d=zombieModel('hound',null,false);d.g.position.set(x,H(x,z),z);d.c3=1;scene.add(d.g);list.push(d);C3.hound=d;d.i=0;d.on=0}
  const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 35%,#000 100%);opacity:0;transition:opacity .4s';document.body.appendChild(vg);C3.vg=vg;
  X.fade();X.banner('Ползком к люку под горном');X.talk('Он не может встать. Пока держишь шаг, он ползёт. Отпустишь, и он замирает, как мёртвый.','Мертвецы во дворе добивают раненых. Прежде чем обернуться, они нюхают воздух.','За ним тянется кровь. Гончая пойдёт по следу, а корыто с водой его смоет.')}
 function caught(why){const c=C3,h=hero.position;X.fade();X.sfx('roar',.4,1.4,.1);X.banner(why);h.set(c.cp[0],0,c.cp[1]);h.y=H(h.x,h.z);c.last.copy(h);for(const b of c.blood)scene.remove(b);c.blood=[];c.E=max(c.E,.55);const d=c.hound;if(d.on){const [x,z]=c.pt(-.05,0);d.g.position.set(x,H(x,z),z);d.i=0;d.on=0;d.wait=6}for(const m of c.walkers){m.alert=0;m.st='walk'}}
 const bloodG=new THREE.CircleGeometry(.32,8);bloodG.rotateX(-PI/2);const bloodM=new THREE.MeshBasicMaterial({color:0x4a0404,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 function crawlStep(dt){const c=C3,h=hero.position,[hx,hz]=P('hatch');S.dash=0;S.slash=0;if(S.air){S.air=false;S.vy=0}
  // a boy with three spears in him moves at a crawl
  const dx=h.x-c.last.x,dz=h.z-c.last.z,d=hypot(dx,dz),mx=1.15*dt;if(d>mx){h.x=c.last.x+dx/d*mx;h.z=c.last.z+dz/d*mx}h.y=H(h.x,h.z);const moved=hypot(h.x-c.last.x,h.z-c.last.z);c.last.copy(h);
  c.mv=moved>.002?.35:max(0,c.mv-dt);const moving=c.mv>0;c.still=moving?0:c.still+dt;c.E-=dt*(moving?.006:.024);c.vg.style.opacity=cl(1.15-c.E*1.3,0,.95);
  if((c.beat=(c.beat||0)-dt)<=0){c.beat=.7+1.6*(1-c.E);X.beep(50,.16,'sine',.25*(1.2-c.E),.6)}
  if(c.E<=0){c.E=.7;caught('Силы оставили его. Он очнулся у последнего укрытия')}
  // the trail of blood, and the water that washes it away
  if(moving&&(!c.blood.length||c.blood[c.blood.length-1].position.distanceTo(h)>.9)){const b=new THREE.Mesh(bloodG,bloodM);b.position.set(h.x+rnd(-.15,.15),H(h.x,h.z)+.05,h.z+rnd(-.15,.15));b.rotation.y=rnd(0,6);scene.add(b);c.blood.push(b);if(c.blood.length>400&&!c.hound.on)scene.remove(c.blood.shift())}
  for(const w of c.water)if(hypot(h.x-w.x,h.z-w.z)<1.8&&c.blood.length){for(const b of c.blood)scene.remove(b);c.blood=[];X.sfx('splash',.4,1.1,.2);X.banner('Вода смыла кровавый след');if(c.hound.on){c.hound.lost=3}}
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
  const d_=c.hound;if(!d_.on&&(c.houndT+=dt)>18&&!(d_.wait>0)){d_.on=1;d_.i=0;X.sfx('roar',.6,1.6,.1);X.banner('Гончая взяла кровавый след')}if(d_.wait>0)d_.wait-=dt;
  if(d_.on){const p=d_.g.position;if(d_.lost>0){d_.lost-=dt;if(Math.random()<dt*2)X.sfx('wraith',.2,1.8,.3);d_.cp=null}else{const tgt=c.blood[min(d_.i,c.blood.length-1)];if(tgt){const ex=tgt.position.x-p.x,ez=tgt.position.z-p.z,ed=hypot(ex,ez);if(ed<.6)d_.i++;else{p.x+=ex/ed*2*dt;p.z+=ez/ed*2*dt;d_.g.rotation.y=Math.atan2(ex,ez)}}if(hypot(h.x-p.x,h.z-p.z)<1.4)caught('Гончая нашла его по крови')}p.y=H(p.x,p.z);foeAnim(d_,dt,{})}
  for(const o of list)if(o.c3&&o!==d_&&!c.walkers.includes(o)){o.g.visible=true;foeAnim(o,dt,{})}for(const m of c.walkers)m.g.visible=true;d_.g.visible=true;
  // the feast
  if(c.feast){c.feast.l.intensity=8+3*sin(t*9);if(!c.feastSeen&&hypot(h.x-c.feast.x,h.z-c.feast.z)<22){c.feastSeen=1;X.talk('У костра пирует Гуннар с вожаками Орды. Он смеётся.','Эйрик запоминает его лицо. Это месть, которую придётся донести.')}}
  if(hypot(h.x-hx,h.z-hz)<2.2)armour()}
 function crawlEnd(){const c=C3;if(!c)return;for(const b of c.blood)scene.remove(b);for(const m of c.walkers)if(m.torch)scene.remove(m.torch);for(const q of c.covers)if(q.o)scene.remove(q.o);for(const w of c.water){scene.remove(w.o);scene.remove(w.w)}if(c.feast)scene.remove(c.feast.l);c.vg.remove();C3=null;S.taleNight=0}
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
  if(T>c.T){c.blk.remove();scene.remove(c.g);cine=null;X.fade();done()}}
 // ---- the bridge to the rest, until the second and third acts are their own: the fort, the prince, the betrayal
 function bridge(){const el=document.createElement('div');el.id='taleCard';el.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(6,3,2,.94);color:#e8dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:6vh 8vw;font:18px/1.5 Georgia,serif;text-align:center';
  const L=['Утром из сотни жителей Сольвика живы четырнадцать. Среди них Ингрид, слепая Тора и странно нетронутый ярл Гуннар.','Из четырнадцати Эйрик поднял частокол на дворе Ульфа. Люди назвали его молодым князем и поклялись ему.','А потом, в самую большую волну, Гуннар перерубил канат и открыл ворота: «Тьма обещала мне жизнь без конца. Ей нужен только ты».','Ингрид с детьми успела в погреб. В Эйрика вонзились три копья, и он упал.'];
  el.innerHTML=L.map((l,i)=>`<p style="margin:0;max-width:720px;opacity:0;transition:opacity 1.2s ${.6+i*1.6}s">${l}</p>`).join('')+`<button style="margin-top:18px;padding:10px 26px;font:16px Georgia,serif;background:#2a120a;color:#f0d8b8;border:1px solid #8a4a2a;border-radius:6px;cursor:pointer;opacity:0;transition:opacity 1s ${1+L.length*1.6}s">Продолжить</button>`;document.body.appendChild(el);requestAnimationFrame(()=>el.querySelectorAll('p,button').forEach(q=>q.style.opacity=1));X.exitLock();el.querySelector('button').onclick=()=>{el.remove();crawl()}}
 function done(){step_=0;S.tale0=99;S.human=0;hero.visible=true;for(const o of[...list])drop(o);if(hammer){scene.remove(hammer);hammer=null}if(props){scene.remove(props);props=null}me=null;S.clock=Math.floor(S.clock)+1.08;X.home();X.save();X.quest();X.deed0()}
 // ---- start: a fresh island game begins here
 function start(fromStep){build();tool();S.human=1;const [x,z]=P('anvil');hero.position.set(x+2,H(x+2,z+2),z+2);S.clock=Math.floor(S.clock)+.12;
  me=zombieModel('folk',null,false);me.g.scale.setScalar(1.02);scene.add(me.g);me.own[1].color.setRGB(.42,.32,.24);me.id='eirik';list.push(me);
  fig('ulf',...P('forge').map((q,i)=>q+(i?1.6:1.8)));fig('asne',...P('home'));fig('liv',P('home')[0]+1.4,P('home')[1]+.6);fig('sven',...P('stable'));fig('orm',...P('shore'));
  if(fromStep===13||fromStep===14){setStep(8);step_=12;crawl()}else if(fromStep>=2)setStep(min(8,fromStep));else{setStep(1);prologue()}}
 // ---- every frame of the game
 function tick(dt){if(!S.isle)return;if(!step_){if(S.deed===0&&!S.tale0&&!S.bossOn&&X.ready())start();else if(S.tale0>=1&&S.tale0<20&&!list.length&&X.ready())start(S.tale0);return}t+=dt;glowT+=dt;S.human=1;const h=hero.position;
  if(hammer)hammer.visible=!C3;if(props){props.visible=true;props.light.intensity=6+2*sin(t*7);props.coal.material.color.setHSL(.06,1,.45+.1*sin(t*5));props.fire.intensity=step_>=8&&step_<9?10+3*sin(t*9):0;if(iron){const k=step_===2?.5+.5*sin(glowT*2.4):0;iron.material.color.setRGB(.2+1.4*k,.1+.5*k*k,.06)}}
  if(step_===8.5&&t>11)nightStart();if(step_===11&&t>9){step_=12;bridge()}
  if(night)nightStep(dt);if(C3&&step_===13)crawlStep(dt);
  for(const o of list){if(o===me||o.c3||cine&&cine.men.includes(o))continue;o.g.visible=true;if(o.cp===FALL){o.fall=(o.fall||0)+dt;o.g.position.y=H(o.g.position.x,o.g.position.z)-sm((o.fall-2)/3)*.6;foeAnim(o,dt,{});continue}
   if(o.hug>0){o.hug-=dt;if(o.hug<=0)o.cp=null}const d=hypot(h.x-o.g.position.x,h.z-o.g.position.z);if(o.id==='liv'&&step_<9&&!o.hug){o.tx=P('home')[0]+1.4+sin(t*.4)*2;o.tz=P('home')[1]+1.5+cos(t*.5)*1.5}if(o.id==='ulf'&&step_<9){const [ax,az]=P('anvil');o.tx=ax+1.4;o.tz=az+1.2}walk(o,dt,1);if(d<6&&o.cp!==DOWN)face(o,dt)}}
 // ---- before each picture: the boy stands where the king is, the prologue holds the camera
 let lt=0;function draw(){const n=performance.now(),dt=lt?min(.05,(n-lt)/1000):.016;lt=n;if(cine){if(cine.armour)armourStep(dt);else cineStep(dt);hero.visible=false;return}if(!S.human||!me)return;hero.visible=false;me.g.visible=true;const p=me.g.position;p.copy(hero.position);me.g.rotation.y=hero.rotation.y;if(C3){me.cp=C3.mv>0?CR:STILL;foeAnim(me,dt,{});if(hammer)hammer.visible=false;return}if(S.slash>0&&lastSlash<=0)me.sw=.45;lastSlash=S.slash;if(me.sw>0){me.sw-=dt;me.cp=SWING}else me.cp=null;foeAnim(me,dt,{});
  if(hammer){const q=boneAt(me,BONE.HAR,v);hammer.position.copy(q);hammer.rotation.set(me.sw>0?-1.6+3*(1-me.sw/.45):-.4,me.g.rotation.y,0)}}
 return{tick,draw,near,start,get list(){return list},get step(){return step_},get cine(){return !!cine},get C(){return cine},skip:()=>{if(cine){cine.t=cine.T;if(cine.armour)armourStep(0);else endCine()}},get C3(){return C3},q(){const D=STEPS[step_];if(step_===8.5)return'<b>Вечер у костра</b><span>Ингрид поёт</span>';if(step_===13)return'<b>Ползком к люку под горном</b><span>Держи шаг, чтобы ползти. Отпусти, чтобы замереть</span>';if(step_===14)return'<b>Зал с доспехами</b><span></span>';if(step_>=11)return'<b>Катакомбы под кузницей</b><span>Ульф умирает</span>';if(!D)return null;return`<b>${D.q}</b><span>${step_===2?D.p+good+' из 5':''}</span>`},at(){if(step_===13)return P('hatch');const D=STEPS[step_];return D&&D.at?D.at():null},clear(){for(const o of[...list])drop(o);if(cine){X.sun.intensity=cine.L0[0];X.hemi.intensity=cine.L0[1];scene.remove(cine.g);cine=null}if(hammer){scene.remove(hammer);hammer=null}if(props){scene.remove(props);props=null}if(night)nightEnd();if(C3)crawlEnd();step_=0;me=null;S.human=0}}}
