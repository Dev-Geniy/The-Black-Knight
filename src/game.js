import './icons.js';
import * as THREE from 'three';
import {buildArmy} from './figure.js';import {buildKing,fillKing} from './khero.js';import {fillProps} from './props.js';
import {V,rand,R,scene,cam,M,basic,glow,mesh,box,MAPS,buildWorld,splat,clearSplats,puff,ambience,flashAt,shield,holoMat,holoColor,beamMat,setQuality,draw,roadDist,allDist,toW,toL,ROT,openRoute,buildPart,buildTrap,buildGun,armyGun,armyGunMat,HQTOP,HQ,YD,YO,PROPS,MOUNT,shadowAt,holoBase} from './world.js';
import * as W3 from './world.js';
import {portals,portalPulse,buildKeg,buildCrystal} from './world.js';
import {makeNuke} from './bow.js';
import {buildTower,towerParts} from './turret.js';
import {makeShells} from './shells.js';
import {lazy,quality,soften,sharpen,resharp,sharpness,onDraw,phone} from './world.js';import {zombieModel,foeAnim,foeDead,foeCrowd,ACTS,groundIs,flat,dressAll,KINDSF,newBody,boneAt,boneDir,BONE} from './foes.js';import {guide,guideOff,way} from './guide.js';import * as net from './net.js';import {makeZones} from './zones.js';import {makeSiege} from './siege.js';const {NET}=net;
// who acts right now: 0 is this king, otherwise a friend whose order is being carried out
let ACT=0,CTX=null;

import {buildRoom,ROOM,roomLight,hallMood,NEST} from './hall.js';
import {makeKing,SWING,SLAM,FLICK} from './kinganim.js';import {makeFinish,trollHands} from './finish.js';import {makeTroll} from './troll.js';import {makeQueen} from './queen.js';import {makeRaven} from './raven.js';
import {kingSmoke,smokeBurst,scrape} from './smoke.js';
import * as ISL from './isle.js';import {Flora,KIND as TREES} from './isleflora.js';import {Places} from './isleplaces.js';import {Life,airSound} from './islelife.js';import {smokePts} from './smoke.js';import {sun,hemi,flare} from './world.js';
import {gunSfx,initSound,thud,sfx,say,voiceStep,hush,track,has,_dbg} from './sound.js';
const $=id=>document.getElementById(id),clamp=THREE.MathUtils.clamp;
let LIM=42+YO;const WH=5.95,STAIRS=[8.1-MOUNT-1.9,8.1+MOUNT-1.9];
// ---- the place of the battle on the island: SITE is [x, y, z] there, WAY knows the land and the ways of the enemy
let SITE=null,WAY=null;const GY=(x,z)=>SITE?WAY.Y(x,z):0,G_=(x,y,z)=>V(x,GY(x,z)+y,z),atY=(p,y)=>(p.y=GY(p.x,p.z)+y,p),py=p=>p.slot||p.y?p.y||0:GY(p.x,p.z),off=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>YD+2.6;
let mapId=-1,mapGroup;const routes=()=>MAPS[Math.max(0,mapId)].routes;
const pads=[],barrels=[],crystals=[],links=[]; // pads = built towers
function crystal(x,z){const {g,c}=buildCrystal();g.position.set(x,GY(x,z),z);mapGroup.add(g);
  const r=mesh(new THREE.RingGeometry(3.9,4,48),basic(0xffd35a,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),0,.09,0,g);r.rotation.x=-Math.PI/2;crystals.push({x,z,c})}
function barrel(x,z){const g=buildKeg();g.position.set(x,GY(x,z),z);g.rotation.y=(x*7+z*3)%6.28;mapGroup.add(g);barrels.push({g,on:true})}

// ===== hero from the artwork, with knees and elbows
const hero=new THREE.Group();hero.scale.setScalar(1.2);scene.add(hero);
const king=buildKing(),{body,armL,armR,legL,legR}=king;hero.add(king.g);
const rn0=scene.children.length,rig=makeKing(king),rigObj=scene.children.slice(rn0);
// torn air around the point of the sword while it pulls him forward
const spear=mesh(new THREE.ConeGeometry(.3,1.5,18,1,true),basic(0xff4a26,{transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),0,.86,0,king.sword);spear.visible=false;spear.castShadow=false;
const army=buildArmy(armyGun(),armyGunMat),room=buildRoom();

// ===== first-person rifle
const strap=M(0x4a4136),armor=M(0x66707f,{metalness:.45,roughness:.45});
const gun=new THREE.Group();cam.add(gun);const guns=[];function showGun(i){if(!guns[i]){guns[i]=buildGun(i);gun.add(guns[i])}guns.forEach((g,j)=>g&&(g.visible=j===i));king.carry(i)}
const flash=mesh(new THREE.OctahedronGeometry(.07),basic(new THREE.Color(3,2,.9)),0,.025,-.86,gun);flash.visible=false;gun.visible=false;

// ===== sound
let ac,muted=false;
const wake=()=>{try{ac=ac||new AudioContext();ac.resume();initSound(ac,{muted:()=>muted,guns:()=>[0,.5,1,1.8][settings.guns??2]*(S.room?.22:1),voice:()=>settings.voice!==false,music:()=>settings.music&&!document.hidden,room:()=>S.room,sub:(who,t)=>{if(who==='Советник')return;const el=$('sub');el.innerHTML=who?`<b>${who}</b>${t}`:'';el.className=who?'show '+(who==='Король'?'king':''):''}})}catch(e){}};
function beep(f,d,type='square',v=.06,to=.3,delay=0){if(!ac||muted||ACT)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f*to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const coinSound=big=>{if(big&&sfx('coins',.4,1,.3))return;beep(880,.08,'square',.04,1);beep(1320,.12,'square',.04,1,.07);if(big)beep(1760,.2,'square',.05,1,.15)};

// ===== data
const KINDS=[
 {n:'Пулемёт',cost:60,range:9,rate:.18,dmg:8,col:0xffd08a,tip:'быстро',lv:[{n:'1 дуло',m:1,shots:1},{n:'2 толстых дула',m:2,shots:2,d:'мощность ×2, бьёт двоих'},{n:'Роторный, 3 дула',m:3.6,shots:3,d:'бьёт троих'},{n:'Вулкан, 4 дула',m:6.4,shots:4,d:'бьёт четверых'}],
  mods:[{n:'Огненные пули',d:'поджигают врагов',burn:1},{n:'Шквал',d:'темп стрельбы ×1.6',rate:1.6}]},
 {n:'Пушка',cost:100,range:10,rate:1.4,dmg:42,col:0xff9a4a,splash:2.6,tip:'взрыв',lv:[{n:'1 ствол',m:1,shots:1},{n:'Крупный калибр',m:2,shots:1,splash:1.25,d:'мощность ×2, взрыв шире'},{n:'Двустволка',m:3.6,shots:2,splash:1.3,d:'два взрыва за залп'},{n:'Тройной залп',m:6.4,shots:3,splash:1.35,d:'три взрыва за залп'}],
  mods:[{n:'Мегабомба',d:'взрыв в 1.6 раза шире',splash:1.6},{n:'Напалм',d:'горят все, кого задело',burn:1.6}]},
 {n:'Мороз',cost:80,range:8,rate:.7,dmg:6,col:0x6fd8ff,slow:1.6,tip:'тормозит',lv:[{n:'1 кристалл',m:1,shots:1},{n:'2 кристалла',m:2,shots:2,d:'морозит двоих'},{n:'3 кристалла',m:4,shots:3,area:1.8,d:'морозит вокруг цели'},{n:'Ледяная корона',m:8,shots:4,area:2.2,d:'морозит толпу'}],
  mods:[{n:'Вьюга',d:'морозит всех в радиусе',all:1},{n:'Глыба',d:'враг замирает на 0.6 с',stun:.6}]},
 {n:'Тесла',cost:130,range:8,rate:.9,dmg:24,col:0xc090ff,chain:3,tip:'цепь',lv:[{n:'1 катушка',m:1,chain:0},{n:'Высокая катушка',m:1.8,chain:2,d:'цепь на 5 врагов'},{n:'2 катушки',m:3.1,chain:4,d:'цепь на 7 врагов'},{n:'3 катушки',m:5.2,chain:6,d:'цепь на 9 врагов'}],
  mods:[{n:'Гроза',d:'цепь ещё на 6 врагов',chain:6},{n:'Перегрузка',d:'оглушает на 0.4 с',stun:.4}]},
 {n:'Снайпер',cost:140,range:20,rate:2.1,dmg:160,col:0x9fff9f,tip:'мощный',lv:[{n:'Винтовка',m:1,shots:1},{n:'Тяжёлый ствол',m:2,shots:1,d:'мощность ×2'},{n:'Спаренная',m:3.6,shots:2,d:'бьёт двоих'},{n:'Рельса',m:6.4,shots:1,pierce:1,d:'пробивает всех на линии'}],
  mods:[{n:'Казнь',d:'добивает врагов ниже 25%',exec:.25},{n:'Скорострел',d:'темп стрельбы ×1.6',rate:1.6}]}];
const TYPES={
 walk:{n:'Зомби',hp:70,sp:2,size:1,pay:4,xp:6,cost:1,charge:3,body:0x3d3342,skin:0x6f8f5c},
 run:{n:'Бегун',hp:48,sp:3.8,size:.82,pay:5,xp:7,cost:1,charge:3,body:0x8a2f2f,skin:0x8fa060},
 armor:{n:'Бронированный',hp:190,sp:1.7,size:1.1,pay:11,xp:14,cost:1,charge:6,body:0x66707f,skin:0x6f7f6c,plate:true},
 brute:{n:'Громила',hp:420,sp:1.35,size:1.55,pay:28,xp:30,cost:3,charge:12,body:0x4a3a28,skin:0x8a8f5c},
 bomber:{n:'Подрывник',hp:110,sp:2.3,size:1.05,pay:9,xp:12,cost:1,charge:5,body:0xd86a1e,skin:0x9aa04a},
 gold:{n:'Золотой зомби',hp:150,sp:4.4,size:.95,pay:60,xp:40,cost:0,charge:10,body:0xd9a520,skin:0xffd35a},
 shaman:{n:'Шаман',hp:150,sp:1.8,size:1.1,pay:16,xp:18,cost:1,charge:7,body:0x5a3a7a,skin:0x7a9a6a},
 flyer:{n:'Летун',hp:95,sp:2.7,size:.95,pay:12,xp:13,cost:1,charge:5,body:0x4a2a44,skin:0x9a6a8a,fly:2.3},
 spit:{n:'Плевака',hp:170,sp:1.8,size:1.1,pay:14,xp:16,cost:1,charge:6,body:0x4a6a2a,skin:0x9ac85a},
 ram:{n:'Таран',hp:760,sp:1.25,size:1.5,pay:40,xp:40,cost:4,charge:14,body:0x4a4440,skin:0x7a7a62},
 // res: how well each kind of gun works: machine gun, cannon, frost, tesla, sniper
 hound:{n:'Адская гончая',hp:62,sp:5,size:.95,pay:6,xp:8,cost:1,charge:3,body:0x3a1c1a,skin:0x8a3a2a,quad:1,res:[1.15,.8,1.4,1,.8]},
 skel:{n:'Скелет-лучник',hp:105,sp:2,size:1.02,pay:11,xp:12,cost:1,charge:5,body:0x4a3a2c,skin:0xe0d6ba,res:[.6,1.5,.6,1,.7]},
 shield:{n:'Щитоносец',hp:250,sp:1.55,size:1.18,pay:19,xp:20,cost:1,charge:8,body:0x3e424c,skin:0x6f7f6c,shield:1,res:[1,1.15,1,1.25,1]},
 ghost:{n:'Призрак',hp:135,sp:2.1,size:1.12,pay:18,xp:18,cost:1,charge:7,body:0x6a86a8,skin:0xbfe0f0,em:0x0c2a3c,res:[.25,.45,1.35,2,.3]},
 blob:{n:'Слизень',hp:330,sp:1.45,size:1.3,pay:18,xp:20,cost:2,charge:8,body:0x5a9a2a,skin:0x8acc3a,em:0x0c2204,res:[.6,1.35,1.5,.9,.45]},
 blobs:{n:'Слизнёнок',hp:70,sp:2.5,size:.72,pay:4,xp:5,cost:1,charge:2,body:0x6aae34,skin:0x9adc4a,em:0x0c2204,res:[.8,1.2,1.4,1,.7]},
 boss:{n:'БОСС',hp:1200,sp:1.05,size:2.4,pay:200,xp:120,cost:6,charge:35,body:0x241830,skin:0x9c4a70}};
// every bonus can come again and always adds up; f shows the total for n bonuses
const pc=v=>n=>`+${n*v}%`;
const PERKS=[
 {id:'drone',i:'🛸',n:'Дрон-напарник',d:'Сам стреляет по врагам: рядом с тобой или над замком (клавиша 8)',f:n=>`${n} шт.`},
 {id:'dmg',i:'💥',n:'Бронебойные пули',d:'Урон героя, лучше пробивает броню',f:pc(25)},
 {id:'rate',i:'🔥',n:'Скорострельность',d:'Темп стрельбы героя',f:pc(25)},
 {id:'mag',i:'🔋',n:'Большой магазин',d:'Патроны и скорость перезарядки',f:pc(40)},
 {id:'crit',i:'🎯',n:'Критический удар',d:'Шанс нанести двойной урон',f:pc(12)},
 {id:'burn',i:'🌋',n:'Зажигательные пули',d:'Враги горят 3 секунды',f:n=>`жар ×${n}`},
 {id:'frost',i:'❄️',n:'Ледяные пули',d:'Шанс заморозить врага',f:pc(15)},
 {id:'blast',i:'🧨',n:'Взрывной финал',d:'Шанс взрыва при убийстве',f:pc(15)},
 {id:'vamp',i:'🩸',n:'Вампир',d:'Здоровье за каждое убийство',f:n=>`+${n*3} за убийство`},
 {id:'speed',i:'👟',n:'Сапоги короля',d:'Скорость бега',f:pc(12)},
 {id:'star',i:'🗡️',n:'Двойной бросок',d:'Q бросает больше за раз: гранаты, клинки или сюрикены, что выбрано',f:n=>`×${Math.min(4,n+1)}`},
 {id:'hp',i:'🛡️',n:'Крепкая броня',d:'Здоровье и лечение сразу',f:n=>`+${n*40}`},
 {id:'gold',i:'🪙',n:'Охотник за наградой',d:'Монеты за монстров',f:pc(15)},
 {id:'tower',i:'🔧',n:'Инженер',d:'Урон всех пушек',f:pc(20)},
 {id:'trate',i:'⚙️',n:'Смазка',d:'Темп стрельбы всех пушек',f:pc(15)},
 {id:'gren',i:'💣',n:'Гранатомётчик',d:'Больше гранат в запасе, и копятся быстрее',f:n=>`${3+n} шт.`},
 {id:'squad',i:'🪖',n:'Инструктор',d:'Урон всего войска',f:pc(25)},
 {id:'wall',i:'🧱',n:'Каменщик',d:'Прочность стен, ворот и баррикад',f:pc(25)},
 {id:'base',i:'🏰',n:'Ремонт базы',d:'Прочность базы',f:n=>`+${n*5}`}];
// hp: lives of every enemy, n: how many come, d: how hard they hit, tok: how many strike the king at once, par: his chance to parry
const DIFF=[{n:'Легко',hp:2,cnt:.8,d:.8,sp:1,tok:3,par:.65,gold:640,lives:25,mult:1},{n:'Нормально',hp:3,cnt:1,d:1,sp:1,tok:4,par:.55,gold:540,lives:20,mult:1.5},{n:'Сложно',hp:3.7,cnt:1.2,d:1.3,sp:1.04,tok:5,par:.45,gold:480,lives:12,mult:2.5},{n:'Безумно',hp:5,cnt:1.35,d:1.7,sp:1.1,tok:6,par:.3,gold:420,lives:5,mult:5}];
const DF=()=>DIFF[S.diff]||DIFF[1],crowdB=w=>(8+w*2.2+w*w*CQ)*DF().cnt,crowdN=w=>crowdB(w)*(1+.55*((S.np||1)-1)),waveT=w=>15+w*3,
  // coins, experience and rage of one enemy: a longer wave pays more, but not as many times more as it has enemies
  worth=w=>Math.min(1,(8+w*2.6)/crowdB(w)),
  // the king and his men grow with his level, not by themselves with every wave
  RK=()=>(Math.min(S.level||1,45)-1)*RKQ,EDM=()=>(1+(S.wave-1)*.035)*DF().d,BOSSHP=[3000,4800,7500,11000,15500,21000],bossHp=w=>{const r=Math.max(1,Math.round(w/5));return r<=6?BOSSHP[r-1]:21000*(1+(r-6)*.2)};
let RKQ=.4,CQ=.3;
const WAVES=30;
const WEAPONS=[
 {n:'Автомат',price:0,mag:30,rate:.11,dmg:16,pellets:1,spread:.006,reload:1.5,color:0x3a414c,snd:300},
 {n:'Дробовик',price:250,mag:8,rate:.55,dmg:12,pellets:9,spread:.065,reload:1.8,color:0x7a4a2a,snd:130,d:'9 дробин, страшен вблизи'},
 {n:'Рельсотрон',price:450,mag:6,rate:.75,dmg:120,pellets:1,spread:0,reload:2,color:0x2a5a8a,snd:900,pierce:true,d:'Пробивает всех насквозь'},
 {n:'Ракетница',price:700,mag:4,rate:.9,dmg:110,pellets:1,spread:.004,reload:2.4,color:0x3f6a3a,snd:90,blast:3.8,d:'Взрыв по толпе'}];
const S={};const zombies=[],stars=[],fx=[],drops=[];
const range=(k,l,high)=>KINDS[k].range*(1+(l-1)*.08)*(high||1);
const upCost=t=>Math.round(KINDS[t.k].cost*(t.mod?1.7*(1+.4*(t.star||0)):t.lv>3?3:[.9,1.6,2.6][t.lv-1])/5)*5;
const STARS=10;
const perk=id=>S.perks[id]||0;
const trophyMul=()=>1+.04*S.troph.length;
const heroMul=()=>(1+.25*perk('dmg'))*(S.boost>0?2:1)*trophyMul()*(S.brewOn==='blood'?1.5:1);
const weapon=()=>WEAPONS[S.weapon||0];
const wm=()=>S.wmod[S.weapon]||(S.wmod[S.weapon]=[0,0,0]);
const magSize=()=>Math.round(weapon().mag*(1+.4*perk('mag')+.25*wm()[2])), maxHp=()=>100+40*perk('hp');

// ===== floating text, particles
const pops=[];
function pop(p,text,cls=''){if(S.room)return;const el=document.createElement('i');el.className='pop '+cls;el.textContent=text;$('pops').appendChild(el);pops.push({el,p:p.clone(),t:1.1});if(pops.length>30)pops.shift().el.remove()}
const bitGeo=new THREE.TetrahedronGeometry(.12*.85,1),bitMats={};
function burst(p,color,n=6,sp=4,life=.5){if(S.cine)return;const mt=bitMats[color]||(bitMats[color]=basic(color));
  for(let i=0;i<n&&fx.length<220;i++){const o=mesh(bitGeo,mt,p.x,p.y,p.z);fx.push({o,t:rand(life*.5,life),v:V(rand(-1,1),rand(0,1.4),rand(-1,1)).multiplyScalar(sp)})}}
const beamGeo=new THREE.BoxGeometry(1,1,1),beamMats={};
function line(a,b,color,life,w=.05){const m=beamMats[color]||(beamMats[color]=basic(new THREE.Color(color).multiplyScalar(1.6),{transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  const o=mesh(beamGeo,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.scale.set(w,w,Math.max(.01,a.distanceTo(b)));o.lookAt(b);fx.push({o,t:life})}
function zap(a,b,color){let p=a;const n=5;for(let i=1;i<=n;i++){const q=a.clone().lerp(b,i/n);if(i<n)q.add(V(rand(-.35,.35),rand(-.35,.35),rand(-.35,.35)));line(p,q,color,.12,.06);p=q}}
function boom(p,r,color,t=.18){const m=mesh(new THREE.SphereGeometry(r,14,10),basic(color,{transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),p.x,p.y,p.z);fx.push({o:m,t,own:1,b:t})}
function smoke(p,n,size){if(fx.length>190)return;for(let i=0;i<n;i++)fx.push({o:puff(p.clone().add(V(rand(-.8,.8),rand(0,.8),rand(-.8,.8))),i%3?0x4a4648:0x8a7a70,size*rand(.7,1.2),.55),t:rand(.6,1.1),s:1.1,mat:1})}
// shells, smoke, fire and lightning; the voice of a gun comes from where it stands
const fn0=scene.children.length,FX=makeShells(scene,()=>quality),fxObj=scene.children.slice(fn0),gsV=new THREE.Vector3();
function gs(k,p,v,rate=1,gap=.06){gsV.subVectors(p,cam.position);const d=gsV.length();gunSfx(k,v,rate,gap,d,d<1?0:.75*gsV.dot(new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion))/d)}
function banner(t){if(ACT){evtTo(ACT,['ban',t]);return}$('banner').textContent=t;$('banner').classList.remove('show');void $('banner').offsetWidth;$('banner').classList.add('show')}

// ===== zombies
let HPM=1;
function spawn(type='walk',wave=1){
  const side=ORDER[Math.floor(rand(0,S.sides||1))],way=routes()[side],T=TYPES[type],x=way[0][0]+rand(-1,1),z=way[0][1]+rand(-1,1),hp=Math.round((type==='boss'?bossHp(wave)/2.1:T.hp)*DF().hp*HPM*(MAPS[mapId].hp||1)*(S.con&&S.con.hp||1));
  const {g,rig,head,legs,arms,own,b:body}=zombieModel(type,T,S.event==='bighead');g.position.set(x,GY(x,z),z);g.scale.setScalar(T.size);scene.add(g);portalPulse(side,type==='boss'?1.6:T.size>1.2?.8:.45);
  const bar=new THREE.Group();bar.position.y=T.quad?1.65:2.3;g.add(bar);if(type==='hound')gs('hound',V(x,1,z),.4,rand(.9,1.1),3);if(type==='ghost')gs('wraith',V(x,1,z),.45,1,5);
  const fill=new THREE.Object3D();
  const zz={b:body,way,side,pick:type==='gold'?'gate':['gate','gate','L','R'][Math.floor(rand(0,4))],in:0,hitCd:rand(0,.6),g,rig,head,arms,born:0,die:Math.floor(rand(0,4)),kv:[0,0],burn:0,burnD:0,stun:0,healT:2,legs,bar,fill,own,type,T,hp,max:hp,off:rand(-.9,.9),w:1,prog:0,slow:0,hit:0,cd:0,dead:0,alt:T.fly||0,kind:type==='boss'?Math.max(0,Math.round(wave/5)-1+Math.floor(rand(0,wave>=20?3:1)))%BOSS.length:0,skill:6,rage:0,wt:worth(wave),sp:T.sp*DF().sp*(S.con&&S.con.sp||1)*rand(.92,1.08)*(S.event==='blood'?1.22:1),big:S.event==='bighead',t:rand(0,9)};zombies.push(zz);if(HOST()){zz.id=zid=zid%65000+1;ZM.set(zid,zz)}if(type==='boss'){own[1].color.set(BOSS[zz.kind].c);if(BOSS[zz.kind].c2)own[0].color.set(BOSS[zz.kind].c2);sfx('roar',.75,.9,2)}if(type==='flyer'&&S.airW!==S.wave){S.airW=S.wave;S.airT=6}return zz}
// by: 'tower' | 'gun' | 'star' | 'air'
const mineBy=by=>by==='gun'||by==='star';
function damage(z,n,by,head){if(by==='fx'||z.cine&&!z.cineKill)return;{const B=BOF(z);if(B&&!z.cineKill){n=B.hurt(n,by,z);if(!n)return}}if(GUEST()){guestHit(z,n,by,head);return}if(z.dead||z.born<.7&&by==='star')return;let crit=false;if(!ACT)n*=1+.15*(S.know[z.type]||0);
  if(z.T.plate&&n<20&&by==='tower')n*=.45;if(z.act&&z.act.k==='block'&&by==='star'){n*=.35;FX.sparks(chest(z),14,[2.4,1.6,.7],5,.08,.35);sfx('clang',.4,rand(.8,1),.05)}
  if(mineBy(by)&&!ACT){if(z.T.plate)n*=Math.min(1,.7+.15*perk('dmg'));
    const c=.12*perk('crit');if(c&&Math.random()<c){n*=2+Math.max(0,c-1);crit=true}
    if(perk('burn')){z.burn=3;z.burnD=Math.max(z.burnD,(7+RK()*3)*perk('burn'))}
    if(perk('frost')&&Math.random()<.15*perk('frost'))z.slow=Math.max(z.slow,1.6)}
  z.hp-=n;if(by!=='burn')z.hit=.1;z.fill.scale.x=Math.max(.01,z.hp/z.max);
  if(by!=='tower'&&by!=='burn'&&!ACT){pop(chest(z).add(V(rand(-.3,.3),.5,0)),Math.round(n)+(head||crit?' ✦':''),head||crit?'crit':'dmg')}
  if(z.hp<=0)kill(z,by,head)}
// what the great ones leave behind: essence, trophies, prisoners
const CAPS=6,essence=n=>{S.ess+=n;pop(atY(hero.position.clone(),3.7),`+${n} 🔮`,'big')};
function spoils(z,by){if(z.type==='boss'){essence(3);if(!S.troph.includes(z.kind)){S.troph.push(z.kind);setTimeout(()=>S.started&&banner(`Трофей: голова «${BOSS[z.kind].n}». Весь урон +4%`),1500)}}else if((z.type==='brute'||z.type==='ram'||z.type==='shaman')&&Math.random()<.35*z.wt)essence(1);
  if(z.type!=='gold'&&S.cap.length<CAPS&&(z.type==='boss'||mineBy(by)&&(S.capN<1||Math.random()<.07*z.wt))){S.capN++;S.cap.push({t:z.type,k:z.kind||0,id:S.capN});pop(chest(z).add(V(0,1.7,0)),'В ТЕМНИЦУ!','big');sfx('chain',.4,1,1);if(S.capN===1)setTimeout(()=>S.started&&!S.over&&banner('Первый пленник! Темница под замком, левый ход за троном'),1800)}}
function kill(z,by,head){z.dead=.001;{const p=z.g.position,h=ACT&&REM.get(ACT)||hero.position,far=mineBy(by)?Math.atan2(p.x-h.x,p.z-h.z):Math.atan2(p.x,p.z),f=by==='blast'||by==='air'?7:mineBy(by)?4:1.6;z.kv=[Math.sin(far)*f/z.T.size,Math.cos(far)*f/z.T.size];if(head)z.die=0}if(S.isle){isleKill(z,by);return}z.bar.visible=false;S.kills++;const T=z.T,any=by!=='tower'&&by!=='drone'&&by!=='burn',mine=any&&!ACT,big=T.size>1.3||z.type==='gold';
  let pay=T.pay*1.5*(S.con&&S.con.pay||1)*(1+.15*perk('gold'))*(S.event==='blood'?2:1)*(S.brewOn==='gold'?1.5:1);
  if(mine){S.heroKills++;S.combo=S.comboT>0?S.combo+1:1;S.comboT=4;S.bestCombo=Math.max(S.bestCombo,S.combo);pay*=1.5*(1+Math.min(S.combo-1,10)*.08)*(head?1.3:1)}else if(any)pay*=1.65*(head?1.3:1)
  if(z.type!=='gold'&&z.type!=='boss'){pay*=z.wt;pay=Math.max(1,Math.floor(pay+Math.random()))}pay=Math.round(pay);S.gold+=pay;S.earned+=pay;evt(['k',z.id,by,any?ACT:-1,pay,head?1:0]);S.score+=Math.round((T.xp*10+(head?30:0)+(mine?S.combo*5:0))*DIFF[S.diff].mult);
  pop(chest(z).add(V(0,1,0)),'+'+pay+' 🪙',big?'big':'coin');coinSound(big);
  burst(chest(z),big?0xffd35a:0x9acb6a,big?26:7,big?6:3.5,big?.9:.45);
  S.charge=Math.min(100,S.charge+T.charge*z.wt*(mine?1.6:.8)*(1+.2*S.rune[1]));spoils(z,by);
  gainXp(T.xp*z.wt*(mine?1.5:.7));
  if(mine){S.multi=S.multiT>0?S.multi+1:1;S.multiT=.9;
    if(S.multi>=2){banner(['ДВОЙНОЕ!','ТРОЙНОЕ!','МЕГА-УБИЙСТВО!','ЯРОСТЬ КОРОЛЯ!'][Math.min(S.multi-2,3)]);beep(300+S.multi*120,.25,'square',.07,2)}
    if(head)award('head');if(S.combo>=10)award('combo')}
  if(!z.cine)splat(z.g.position,z.type==='gold'?0x8a6a10:0x4a1412,z.g.scale.x);
  if(perk('vamp')&&S.down<=0)S.hp=Math.min(maxHp(),S.hp+3*perk('vamp'));
  if(mineBy(by)&&!ACT&&Math.random()<.15*perk('blast'))explode(z.g.position,2.8,40+RK()*16,'blast');
  if(S.kills>=100)award('hundred');if(z.type==='gold')award('golden');if(z.type==='boss')award('boss');
  if(z.type==='blob')for(let i=0;i<2;i++){const n=spawn('blobs',S.wave);n.side=z.side;n.way=z.way;n.w=z.w;n.in=z.in;n.born=.3;n.g.position.set(z.g.position.x+(i?.7:-.7),0,z.g.position.z+(i?.4:-.4))}
  if(z.type==='ghost')FX.nova&&FX.sparks(chest(z),14,[.5,1.4,1.8],4,.16,.7);
  if(z.type==='bomber')explode(z.g.position,3.8,70+RK()*16,by)
  if(z.type==='boss'){bannerAll('БОСС ПОВЕРЖЕН!  +'+pay+' 🪙');setTimeout(()=>S.started&&say('bossdown',2,10),900);S.shake=.6;drop(z.g.position,true);drop(z.g.position.clone().add(V(2,0,0)),true)}
  else if(z.type==='brute'&&Math.random()<.4*z.wt||z.type==='armor'&&Math.random()<.08*z.wt)drop(z.g.position,false)}
const chest=z=>z.g.position.clone().setY((z.T.quad?.8:1.25)*z.g.scale.y+(SITE?z.g.position.y:z.alt+(S.isle?z.g.position.y:0)));
function explode(p,r,dmg,by){if(NET.on&&by!=='fx'){if(GUEST())rpc('boom',r1(p.x),r1(p.y),r1(p.z),r);else evt(['x',r1(p.x),r1(p.y),r1(p.z),r])}FX.blast(p.clone().setY(Math.max(.3,p.y)),r*.7);gs('blast',p,.3,rand(.85,1),.05);for(const t of traps)if(t.k===3&&Math.hypot(t.x-p.x,t.z-p.z)<r+2)t.fire=7;const q=atY(p.clone(),1);smoke(q,r>3?6:3,r*.8);flashAt(q,90);splat(p,0x15100e,r*.8);boom(q,r*.7,0xff8a30,.28);burst(q,0xffc060,20,8,.7);S.shake=Math.max(S.shake,.45);sfx('cannon',r>3?.6:.4,r>3?.85:1.1,.07)||beep(80,.5,'sawtooth',.18,.4);
  let n=0;for(const z of zombies)if(!z.dead&&z.g.position.distanceTo(p)<r){damage(z,dmg,by);if(z.dead)n++}return n}
const AWARDS={head:['Меткий глаз: первый выстрел в голову',30],combo:['Комбо-мастер: ×10',80],hundred:['Сотня зомби',100],golden:['Охотник за золотом',60],boss:['Гроза боссов',120],barrel:['Бум! Трое одной бочкой',90],dash:['Сквозь толпу: трое одним рывком',90],disco:['Диджей апокалипсиса',40],fort:['Крепость: закрыты все четыре стороны',200]};
function award(id){if(S.awards[id])return;S.awards[id]=1;const [t,n]=AWARDS[id];earn(n);S.score+=n*5;const el=$('toast');el.innerHTML=`🏆 ${t} <b>+${n} 🪙</b>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');coinSound(true)}
function setMap(i){unsite();mapId=i;const m=MAPS[i],here=I&&I.fl&&!S.inMenu&&!S.isle&&m.at;if(here)toSite(m);for(const p of pads){scene.remove(p.tower.g);if(p.tower.holo)scene.remove(p.tower.holo)}pads.length=barrels.length=crystals.length=0;relink();
  mapGroup=buildWorld(i,here?GY:null);for(const c of m.crystals)crystal(...c);if(S.started)resetBase();else demoBase(3);openSide(0)}
function openSide(s){openRoute(s,true);for(const b of MAPS[mapId].barrels[s])barrel(...b)}
function blow(b){if(!b.on)return;if(GUEST()){b.on=false;b.g.visible=false;rpc('blow',b.g.position.x,b.g.position.z);return}b.on=false;b.g.visible=false;if(b.once)barrels.splice(barrels.indexOf(b),1);if(explode(b.g.position,5,220*(1+RK()*.22),'gun')>=3)award('barrel')}
const DASHN=3,DASHT=2;
function dash(){if(S.cine){CINE.skip();return}if(!canAct()||S.dash>0||S.dashN<1){if(canAct()&&S.dashN<1)beep(110,.08,'square',.03);return}setAim(false);S.aimToggle=false;
  let ix=move.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iy=move.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  S.dashDir=Math.hypot(ix,iy)>.12?S.camYaw+Math.atan2(-ix,-iy):hero.rotation.y;hero.rotation.y=S.dashDir;S.dash=S.dashAll=.4;S.dashN--;S.dashGap=.2;S.dashHit=new Set();S.dashBack=0;sfx('sword',.16,.5,.1);thud(.28,52);
  const p=hero.position;for(let i=0;i<5;i++)fx.push({o:puff(V(p.x+rand(-.5,.5),p.y+rand(.1,.9),p.z+rand(-.5,.5)),0x0c0a10,rand(.7,1.3),.5),t:rand(.35,.6),s:1.6,mat:1});burst(V(p.x,p.y+.1,p.z),0x7a6a5a,7,3,.4)}
function ringAt(p,r,color,t=.4){if(SITE&&p.y<.3&&off(p.x,p.z))p=G_(p.x,0,p.z);Z.wave(p,r,color,t*1.25)}
// every ring and every warning is drawn by zones.js
{const sp=FX.sparks;FX.sparks=(p,n,c,v=6,q=.1,l=.35)=>S.cine?sp(p,Math.ceil(n*.6),c?c.map(x=>x*.45+.55):c,v*1.15,q*.3,l*.7):sp(p,n,c,v,q,l)}
const Z=makeZones({scene,S,H:(x,z)=>SITE?GY(x,z):Math.max(ISL.H(x,z),ISL.water(x,z)),fx,puff});function waveStep(dt){Z.step(dt)}
function landed(){const p=hero.position,a=S.dashDir,f=V(p.x+Math.sin(a)*.6,p.y+.12,p.z+Math.cos(a)*.6);thud(.34,58);S.shake=Math.max(S.shake,.2);if(p.y<.3&&!S.isle)splat(f,0x14100e,.55);for(let i=0;i<4;i++)fx.push({o:puff(V(f.x+rand(-.6,.6),f.y,f.z+rand(-.6,.6)),0x9a8a78,rand(.5,.9),.36),t:rand(.35,.55),s:1.7,mat:1});burst(f,0xffa050,5,3.2,.3);ringAt(f,S.dashHit&&S.dashHit.size?2.6:1.5,0xff5a2a,.32)}
function disco(){if(!canAct()||S.discoCd>0)return;S.disco=6;S.discoCd=45;S.beat=0;if(GUEST())rpc('disco');else evt(['disco']);banner('ЗОМБИ-ДИСКОТЕКА! 💃');award('disco')}
const drones=[],ORIGIN=V(0,0,0);
const dronM=M(0x23252e,{metalness:.6,roughness:.4,transparent:true,opacity:.42,depthWrite:false}),dronE=basic(0xff5a36,{transparent:true,opacity:.5,depthWrite:false}),dronW=basic(0xb8c0d0,{transparent:true,opacity:.13,depthWrite:false});
function droneMode(){if(!perk('drone')){banner('Дронов пока нет: их дают в награду за уровень');return}settings.drone=settings.drone?0:1;saveSet();beep(620,.12,'triangle',.05,settings.drone?1.5:.7);banner(settings.drone?'Дроны патрулируют над замком':'Дроны летят с королём')}
function addDrone(){const g=new THREE.Group();scene.add(g);mesh(new THREE.OctahedronGeometry(.22),dronM,0,0,0,g).scale.set(1,.55,1.5);mesh(new THREE.SphereGeometry(.045,8,6),dronE,0,-.01,.27,g);
  const r=[];for(const [x,z] of[[-.36,-.26],[.36,-.26],[-.36,.26],[.36,.26]]){const q=box(.05,.03,.42,dronM,x*.5,.03,z*.5,g);q.rotation.y=Math.atan2(x,z);r.push(mesh(new THREE.BoxGeometry(.32,.008,.035),dronW,x,.07,z,g))}g.scale.setScalar(.72);g.traverse(o=>o.castShadow=false);g.position.set(hero.position.x,9,hero.position.z);drones.push({g,r,cd:rand(0,.8)})}
const TALK=['Мозгиии…','Я только спросить!','Где тут столовая?','Пустите, я с понедельника на диете','А вайфай на базе есть?','Мне бы поспать…','Кто последний?','Ваше величество, автограф!'];
function extras(dt){S.dashGap-=dt;if(S.dashN<DASHN){S.dashR+=dt;if(S.dashR>=DASHT){S.dashR=0;S.dashN++}}S.discoCd-=dt;S.multiT-=dt;
  if(S.disco>0){S.disco-=dt;if((S.beat-=dt)<=0){S.beat=.25;const n=[262,330,392,523,392,330][Math.floor(S.disco*4)%6];beep(n,.18,'square',.05,1);beep(70,.12,'sine',.2,.5);
      burst(V(rand(-18,18),rand(3,6),rand(-18,18)),[0xff4ad0,0x4affd0,0xffe04a,0x6a7aff][Math.floor(rand(0,4))],8,4,.7)}}
  if(S.dash>0&&!S.room){S.dash-=dt;{const k=clamp(S.dash/S.dashAll,0,1),v=7+34*k*k*(1.6-k*.6);for(let i=0;i<3;i++){hero.position.x+=Math.sin(S.dashDir)*v*dt/3;hero.position.z+=Math.cos(S.dashDir)*v*dt/3;collide(hero.position,.4)}if(S.dash<=0){S.dashGap=.16;landed()}fx.push({o:puff(V(hero.position.x,hero.position.y+rand(.3,1.5),hero.position.z),0x0a080e,rand(.6,1.1),.38),t:rand(.25,.45),s:1.3,mat:1})}
    
    for(const z of zombies)if(!z.dead&&!S.dashHit.has(z)&&Math.hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)<1.9){S.dashHit.add(z);damage(z,(60+RK()*16)*heroMul()*(1+.15*S.sword),'star');S.stop=Math.max(S.stop||0,.035);burst(chest(z),0xff4a26,7,5,.35);if(z.dead){if(!S.dashBack&&S.dashN<DASHN){S.dashBack=1;S.dashN++;pop(atY(hero.position.clone(),3),'РЫВОК ВЕРНУЛСЯ','big')}}else if(z.type!=='boss'){z.stun=Math.max(z.stun,.7);const a=S.dashDir+(Math.sin(Math.atan2(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)-S.dashDir)>0?1.1:-1.1);if(!z.in&&z.w<z.way.length){z.g.position.x+=Math.sin(a)*.8/z.T.size;z.g.position.z+=Math.cos(a)*.8/z.T.size}}}
    for(const b of [...barrels])if(b.on&&Math.hypot(b.g.position.x-hero.position.x,b.g.position.z-hero.position.z)<1.6)blow(b);
    if(S.dashHit.size>=3)award('dash')}
  const dn=perk('drone');while(drones.length<dn)addDrone();
  drones.forEach((d,i)=>{const home=!!settings.drone||S.room,on=d.g.visible=i<dn&&(home||S.down<=0&&!S.aim);if(i>=dn||S.down>0&&!home)return;
    const t=performance.now()/(home?2600:1100)+i/dn*6.283,r=home?6.2+i%2*1.1:1.9+Math.floor(i/6)*.8,c=home?ORIGIN:hero.position,y=home?8+i%3*.7:hero.position.y+3.5,q=V(c.x+Math.cos(t)*r,y+Math.sin(t*3)*.15,c.z+Math.sin(t)*r),far=q.distanceTo(d.g.position);
    if(far>60)d.g.position.copy(q);else d.g.position.lerp(q,1-Math.exp(-dt*(home?2.4:6)));if((d.hold=(d.hold||0)-dt)<=0)d.g.rotation.set(0,-t,0);d.r.forEach(q=>q.rotation.y+=dt*40);
    if((d.cd-=dt)<=0){const near=zombies.filter(z=>!z.dead&&z.type!=='gold').map(z=>[Math.hypot(z.g.position.x-c.x,z.g.position.z-c.z),z]).filter(q=>q[0]<(home?24:13)).sort((a,b)=>a[0]-b[0]);
      if(near.length){d.cd=.75;const z=near[i%near.length][1],to=chest(z);d.g.lookAt(to);d.hold=.35;if(on)FX.shoot('tracer',{a:d.g.position.clone(),to:()=>to,c:[2.4,.7,.3],len:1.1,w:.035});damage(z,12+RK()*4,'drone')}}});
  if((S.talkT-=dt)<=0){S.talkT=rand(3.5,7);const live=zombies.filter(z=>!z.dead);if(live.length){const z=live[Math.floor(rand(0,live.length))];pop(chest(z).add(V(0,1.3,0)),TALK[Math.floor(rand(0,TALK.length))],'talk')}}}
function gainXp(n){S.xp+=n;while(S.xp>=S.need){S.xp-=S.need;S.level++;S.need=Math.round(S.need*1.28+25);S.levelups++}}

// ===== chests
const LOOT=[
 ()=>{const n=Math.round(rand(50,90)+S.wave*5);earn(n);return `+${n} 🪙`},
 ()=>{S.hp=maxHp();addLives(2);return 'Лечение и +2 к базе'},
 ()=>{S.boost=Math.max(0,S.boost)+15;return 'Двойной урон +15 с'},
 ()=>{const L=PERKS.filter(p=>p.id!=='star'||perk('star')<3),p=L[Math.floor(rand(0,L.length))];addPerk(p);return `${p.i} ${p.n}: ${p.f(perk(p.id))}`},
 ()=>{S.charge=100;return 'Ядерная стрела готова'}];
const chestK={};function chestKit(gold){const k=gold?1:0;if(chestK[k])return chestK[k];const box_=(w,h,d)=>new THREE.BoxGeometry(w,h,d),lid=new THREE.CylinderGeometry(.27,.27,.86,18,1,false,0,Math.PI),arc=new THREE.TorusGeometry(.278,.022,6,14,Math.PI);return chestK[k]={body:box_(.86,.42,.54),lid,arc,strap:box_(.055,.43,.57),rim:box_(.9,.05,.58),lock:box_(.15,.17,.05),hole:box_(.03,.07,.02),slit:box_(.84,.012,.565),wood:new THREE.MeshStandardMaterial({color:gold?0x9a6a48:0xb08a66,map:W3.woodTex,normalMap:W3.woodB,roughness:.8}),iron:new THREE.MeshStandardMaterial({color:gold?0xc8963a:0x6a6a70,metalness:gold?.95:.8,roughness:gold?.34:.5}),glow:basic(gold?0xffd35a:0xff8a3a)}}
function drop(p,gold){const g=new THREE.Group();g.position.set(clamp(p.x,-LIM,LIM),0,clamp(p.z,-LIM,LIM));atY(g.position,0);scene.add(g);
  {const c=chestKit(gold),q=new THREE.Group();q.position.y=.02;g.add(q);const add=(ge,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=mesh(ge,m,x,y,z,q);o.rotation.set(rx,ry,rz);return o};add(c.body,c.wood,0,.24,0);add(c.lid,c.wood,0,.44,0,0,0,Math.PI/2);for(const x of[-.36,-.13,.13,.36]){add(c.strap,c.iron,x,.24,0);add(c.arc,c.iron,x,.44,0,0,Math.PI/2,0)}add(c.rim,c.iron,0,.44,0);add(c.rim,c.iron,0,.035,0);add(c.lock,c.iron,0,.42,.295);add(c.hole,c.glow,0,.42,.337);add(c.slit,c.glow,0,.447,0)}
  mesh(new THREE.CylinderGeometry(.03,.05,7,6,1,true),basic(0xffc060,{transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}),0,3.9,0,g);drops.push({g,t:30,gold,id:++dropN})}let dropN=0;

// ===== towers
function model(t){const p=t.pad;if(t.g)scene.remove(t.g);if(t.holo)scene.remove(t.holo);const old=t.head?t.head.rotation.y:0;
  Object.assign(t,buildTower(t.k,t.lv,t.mod||0));clearLand(p.x,p.z,1.1);t.g.position.set(p.x,py(p),p.z);t.head.rotation.y=old;scene.add(t.g);
  // it is printed from the hologram, bottom to top
  t.holo=buildTower(t.k,t.lv,t.mod||0,holoMat).g;t.holo.position.copy(t.g.position);scene.add(t.holo);t.born=.6;t.size=t.g.scale.x;t.g.scale.y=.02}
const rangeRing=mesh(new THREE.RingGeometry(.975,1,64),basic(0xffffff,{transparent:true,opacity:.5,side:THREE.DoubleSide}),0,.12,0);rangeRing.rotation.x=-Math.PI/2;
function towers(dt){const boostT=(1+.2*perk('tower'))*trophyMul()*(S.decree==='tower'?1.35:1),fast=1+.15*perk('trate');for(const p of pads){const t=p.tower,K=KINDS[t.k],L=K.lv[t.lv-1],X=t.mod?K.mods[t.mod-1]:{},r=range(t.k,t.lv,p.high);if(p.slot){if(p.slot.hp<=0)continue;t.g.visible=!(S.aim&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<2.8)}
  if(t.born>0){t.born-=dt;t.g.scale.y=t.size*clamp(1-t.born/.6,.02,1);if(t.born<=0){scene.remove(t.holo);t.holo=null;t.g.scale.y=t.size}continue}
  const yaw=t.k!==2&&t.k!==3,HD=t.head.rotation;t.kick=Math.max(0,(t.kick||0)-dt*7);t.heat=Math.max(0,t.heat-dt*.5);t.recs.forEach((m,i)=>{t.rk[i]=Math.max(0,t.rk[i]-dt*(t.k===0?11:t.k===1?2.3:2.8));const e=t.rk[i];m.position.z=-(t.k===0?.12:t.k===1?.42:.34)*e*e*(3-2*e)});
  if(t.spin){t.sv=(t.sv||0)+((t.kick>0||t.hotT>0?26:0)-(t.sv||0))*Math.min(1,dt*2.6);t.hotT=(t.hotT||0)-dt;t.spin.rotation.z+=t.sv*dt}if(t.k===2){t.crystals.rotation.y+=dt*(.5+t.kick*5);t.crystals.position.y=Math.sin(performance.now()/900+p.x)*.05+t.kick*.12;t.crystals.scale.setScalar(1+t.kick*.12)}
  if(t.off>0){t.off-=dt;if(Math.random()<dt*9)burst(V(p.x,py(p)+1.6,p.z),0x8ac0ff,1,2,.3);continue}
  // idle life: cold mist, sparks on the coil, a smoking barrel
  const at=i=>{t.inner.updateWorldMatrix(true,false);return t.inner.localToWorld(V(...t.mz[i%t.mz.length]))};
  if(!S.room){if(t.k===2&&Math.random()<dt*2.2)FX.dust.add(at(0).add(V(rand(-.5,.5),-.7,rand(-.5,.5))),V(0,-.25,0),[.62,.78,.9],[.62,.78,.9],.4,1.1,.2,1.2,0,.6);if(t.k===3&&Math.random()<dt*1.5){const a=at(Math.floor(rand(0,3)));FX.bolt(a,a.clone().add(V(rand(-.7,.7),rand(-.9,.2),rand(-.7,.7))),[.7,.4,2],.35,.1,1)}if(t.heat>.55&&Math.random()<dt*7*t.heat)FX.dust.add(at(Math.floor(rand(0,4))),V(0,.7,0),[.3,.29,.28],[.2,.2,.2],.1,.55,.3,1.1,-.2,.7)}
  t.cd-=dt;const seen=[];for(const z of zombies)if(!z.dead&&Math.hypot(z.g.position.x-p.x,z.g.position.z-p.z)<=r)seen.push(z);if(!seen.length){if(yaw){HD.y+=Math.sin(performance.now()/2100+p.x*3+p.z)*dt*.4;t.inner.rotation.x*=Math.exp(-dt*2)}continue}
  // whom to hit first is the player's choice
  const dist=z=>Math.hypot(z.g.position.x-p.x,z.g.position.z-p.z);seen.sort([(a,b)=>b.prog-a.prog,(a,b)=>b.hp-a.hp,(a,b)=>dist(a)-dist(b),(a,b)=>(b.alt?1:0)-(a.alt?1:0)||(b.slow>0?0:1)-(a.slow>0?0:1)||b.prog-a.prog][t.aim||0]);const best=seen[0];
  if(yaw){const c=chest(best),dx=c.x-p.x,dz=c.z-p.z,D0=Math.hypot(dx,dz)||1,dy=c.y-(py(p)+1.5*t.size),df=wrap(Math.atan2(dx,dz)-HD.y),sp=dt*(t.k===1?7:10);HD.y+=clamp(df,-sp,sp);const el=clamp(Math.atan2(dy,D0)+(t.k===1?.16+D0*.014:0),-.62,.75);t.inner.rotation.x+=(-el-t.inner.rotation.x)*Math.min(1,dt*9);if(Math.abs(df)>.3+sp)continue}
  if(t.cd>0)continue;t.cd=K.rate/fast/(X.rate||1);t.kick=1;t.hotT=.5;t.heat=Math.min(1,t.heat+(t.k===0?.05:.3));t.n=(t.n||0)+1;
  const total=K.dmg*L.m*boostT*(p.slot&&p.slot.type==='corner'?1+.08*(p.slot.lv-1):1)*(1+p.link)*(1+.2*(t.star||0)),n=L.shots||1,one=total/n,big=1+(t.lv-1)*.12,fwd=()=>V(0,0,1).transformDirection(t.inner.matrixWorld),side=()=>V(-1,.25,0).transformDirection(t.inner.matrixWorld);
  // where the enemy is weak or strong, and what works together: ice breaks under a shell, carries lightning, holds still for the sniper
  const hurtBy=(z,d,from=p)=>{if(z.dead)return;let m=z.T.res?z.T.res[t.k]:1;
    if(z.T.shield&&(t.k===0||t.k===4)&&!L.pierce&&Math.cos(z.g.rotation.y-Math.atan2(from.x-z.g.position.x,from.z-z.g.position.z))>.25){m*=t.k===0?.22:.5;const c=chest(z).add(V(Math.sin(z.g.rotation.y)*.9,0,Math.cos(z.g.rotation.y)*.9));FX.sparks(c,5,[2.4,1.7,.7],5,.08,.25);gs('clang',c,.13,rand(.9,1.2),.09)}
    if(t.k===1&&z.slow>0){m*=1.45;FX.frost(chest(z),1,14);gs('icehit',chest(z),.24,rand(.8,.95),.12);if(Math.random()<.4)pop(chest(z).add(V(0,.8,0)),'РАСКОЛ!','crit')}
    if(t.k===3&&z.slow>0)m*=1.3;if(t.k===4&&(z.stun>0||z.slow>0))m*=1.25;
    if(X.burn){z.burn=3;z.burnD=Math.max(z.burnD,total*(t.k===0?1.4:.16)*X.burn)}if(X.stun&&z.type!=='boss'){z.stun=Math.max(z.stun,X.stun);if(t.k===2)z.frz=X.stun}damage(z,d*m,'tower');if(X.exec&&!z.dead&&z.type!=='boss'&&z.hp<z.max*X.exec)damage(z,z.hp+1,'tower')};
  // the shot follows a living target; if it falls, the shell still lands where it stood
  const track=(z,ox=0,oz=0)=>{const q=chest(z).add(V(ox,0,oz));return()=>{if(!z.dead)q.copy(chest(z)).add(V(ox,0,oz));return q}};
  if(K.splash){const R0=K.splash*(L.splash||1)*(X.splash||1),kd=t.mod===2?'fire':t.lv>1?'shell':'ball',m0=at(0);gs('siege',m0,.3,[1.12,.95,1.04,.92][t.lv-1],.09);
    for(let i=0;i<n;i++){const z=seen[i%seen.length],m=at(i),d=fwd(),to=track(z,i?rand(-.5,.5):0,i?rand(-.5,.5):0);t.rk[i]=1;FX.flash(m,d,1.25*big);FX.smoke(m,d,6,.8*big);if(!i)flashAt(m,22,0xffa050);
      FX.shoot(kd,{a:m,to,arc:.35+dist(z)*.085,s:big*(t.mod===1?1.5:1),speed:25+i*1.5,hit:q=>{const c=V(q.x,Math.max(.15,z.alt?q.y:.35),q.z);FX.blast(c,R0*.62,t.mod===2?[2.4,.8,.2]:undefined);ringAt(G_(c.x,0,c.z),R0*1.1,0xffa050,.32);splat(G_(c.x,0,c.z),0x15100e,R0*.42);gs('blast',c,.26,rand(.9,1.15),.08);if(cam.position.distanceTo(c)<16)S.shake=Math.max(S.shake,.09);
        for(const e of [...zombies])if(!e.dead&&Math.hypot(e.g.position.x-q.x,e.g.position.z-q.z)<=R0&&Math.abs(chest(e).y-q.y)<3.2)hurtBy(e,one);for(const b of [...barrels])if(b.on&&Math.hypot(b.g.position.x-q.x,b.g.position.z-q.z)<R0*.7)blow(b)}})}}
  else if(K.chain){let prev=at(t.n%t.mz.length),cur=best;const a0=prev.clone(),done=new Set(),c=K.chain+L.chain+(X.chain||0),hot=t.mod===2?[2.2,1.2,.6]:[.95,.5,2.5];FX.flash(a0,V(0,1,0),.9,[1.2,.8,2.4]);flashAt(a0,16,0xa070ff);gs('tesla',a0,.3,rand(.9,1.15)*(1.12-t.lv*.05),.1);
    for(let i=0;i<c&&cur;i++){done.add(cur);const q=chest(cur),g0=cur.g.position.clone();FX.bolt(prev,q,hot,(i?.8:1.25)*big,i?.17:.24,i?1:3);FX.sparks(q,5,[1.2,.9,2.4],5,.09,.3);hurtBy(cur,total);prev=q;let nx=null,nd=4.8;for(const z of zombies){if(z.dead||done.has(z))continue;const d=z.g.position.distanceTo(g0);if(d<nd){nd=d;nx=z}}cur=nx}}
  else if(K.slow){const cold=(z,d)=>{z.slow=K.slow;hurtBy(z,d)};if(X.all){const o=V(p.x,py(p)+.4,p.z);FX.nova(o,r);ringAt(G_(p.x,.1,p.z),r,0x9fe8ff,.6);gs('icego',o,.24,.7,.15);for(const z of seen)cold(z,one)}
    else{gs('icego',at(0),.2,rand(.9,1.15),.08);seen.slice(0,n).forEach((z,i)=>{const m=at(i);m.x+=rand(-.25,.25);m.z+=rand(-.25,.25);FX.frost(m,.2,4);FX.shoot('ice',{a:m,to:track(z),arc:.5,s:big*(t.mod===2?1.7:1.1),speed:26+i*3,hit:q=>{FX.frost(q,L.area||.5,t.mod===2?16:9);gs('icehit',q,.13,rand(1,1.3),.09);if(Math.random()<.45)splat(G_(q.x,0,q.z),0x9fd4ea,.55);if(!z.dead)cold(z,one);if(L.area)for(const e of [...zombies])if(!e.dead&&e!==z&&e.g.position.distanceTo(z.g.position)<L.area)cold(e,one*.5)}})})}}
  else for(let i=0;i<n;i++){const z=seen[i%seen.length],m=at(t.spin?0:i),d=fwd(),sn=t.k===4;if(t.rk.length)t.rk[i%t.rk.length]=1;
    if(L.pierce){const e=track(z)().sub(m).normalize(),far=m.clone().addScaledVector(e,r+5);FX.beam(m,far,t.mod?[1.8,2.2,.5]:[.35,2.2,1.3],1.1,.42);FX.flash(m,e,1.3,[.5,2.2,1.5]);flashAt(m,20,0x7dffb0);gs('rail',m,.3,rand(.95,1.05),.12);for(const q of [...zombies]){if(q.dead)continue;const c=chest(q).sub(m),k=c.dot(e);if(k>0&&k<r+5&&c.lengthSq()-k*k<1){FX.sparks(chest(q),7,[.6,2.2,1.5],6,.1,.35);hurtBy(q,one)}}continue}
    if(sn){FX.flash(m,d,1.05*big,[2.2,1.8,1]);FX.smoke(m,d,4,.55);if(!i)gs('snipe',m,.27,[1.1,.92,1.02][t.lv-1]||1,.1);FX.casing(t.inner.localToWorld(V(.3,.66,-.2)),side().negate(),1.7,py(p)>0?.03:.03);FX.shoot('slug',{a:m,to:track(z),s:big,hit:q=>{FX.trail(m,q,20);FX.sparks(q,9,[2,1.6,.8],7,.1,.35);hurtBy(z,one)}})}
    else{const inc=X.burn;FX.flash(m,d,.5+t.lv*.09,inc?[2.4,.8,.2]:undefined);if(!i)gs('mg',m,.17,[1.12,.92,1.16,1][t.lv-1]*rand(.96,1.04),.055);if(t.n%2===0||t.lv<3)FX.casing(t.inner.localToWorld(V(.3,.45,-.1)),side().negate(),.9);const off=rand(-.2,.2);FX.shoot('tracer',{a:m,to:track(z,off,-off),w:.045+t.lv*.012,len:1.7+t.lv*.35,c:inc?[2.6,.7,.12]:[2.4,1.6,.55],hit:q=>{FX.sparks(q,2,inc?[2.4,.8,.2]:[1.8,1.3,.6],3.4,.07,.2);if(Math.random()<.12)FX.dust.add(G_(q.x,.1,q.z),V(0,.8,0),[.3,.25,.2],[.2,.18,.16],.12,.5,.4,.5,0,1);hurtBy(z,one)}})}}}}
const AIMS=['первый','сильный','ближний','летун, быстрый'];
function aimMode(){if(GUEST())return canAct()&&nearPad()&&rpc('aimMode');const p=nearPad(),t=p&&p.tower;if(!t||!canAct())return;t.aim=((t.aim||0)+1)%4;shown='';beep(460+t.aim*60,.07,'triangle',.05,1);banner(`${KINDS[t.k].n}: цель ${AIMS[t.aim]}`)}
// ===== free building
const priceOf=k=>Math.round(KINDS[k].cost*(1+.045*pads.length)/5)*5; // every standing tower makes the next one dearer
const nearCrystal=(x,z)=>crystals.some(c=>Math.hypot(c.x-x,c.z-z)<4)?1.25:1;
const reach=(x,z,q)=>nearCrystal(x,z)*(q?q.type==='corner'?1.4+.04*(Math.max(1,(q.slot||q).lv||1)-1):1.3:1);
function why(x,z){const q=mountAt(x,z);if(q)return taken(q)?'Место на стене занято':'';
  const m=Math.max(Math.abs(x),Math.abs(z));if(m>(SITE?150:40+YO))return 'Край карты';
  if(SITE){if(off(x,z)){if(WAY.blocked(x,z))return 'Здесь не построить';if(traps.some(t=>HOLD[t.k]&&Math.hypot(t.x-x,t.z-z)<1.7))return 'Здесь стоит преграда'}if(m>YD-3&&m<YD+6&&sides.some(q=>{const [u,v]=toL(q.gate.side,x,z);return v>0&&Math.abs(u)<2.9}))return 'Проход к воротам'}else if(allDist(MAPS[mapId],x,z)<2.9)return m<12+YO?'Проход к воротам':'Здесь идут враги: ставь ловушки';
  if(Math.hypot(x,z)<5.4)return 'Здесь замок';if(m>6.2+YO-1&&m<(SITE?YD+2.6:11.6+YO))return 'Построй стену и ставь на неё';if(PROPS.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+1.15))return 'Здесь уже что-то стоит';
  for(const w of routes())if(Math.hypot(x-w[0][0],z-w[0][1])<(SITE?9:5))return 'Слишком близко к порталу';
  if(crystals.some(c=>Math.hypot(c.x-x,c.z-z)<1.6))return 'Занято кристаллом';
  if(pads.some(p=>Math.hypot(p.x-x,p.z-z)<2.6))return 'Слишком близко к пушке';
  return ''}
// different kinds of towers side by side help each other
const linkOf=(x,z,k,skip)=>Math.min(3,new Set(pads.filter(q=>q!==skip&&q.tower.k!==k&&Math.hypot(q.x-x,q.z-z)<5.5).map(q=>q.tower.k)).size)*.1;
const linkMat=new THREE.LineBasicMaterial({color:0x7dffb0,transparent:true,opacity:.55});
function relink(){waysOld();for(const l of links){scene.remove(l);l.geometry.dispose()}links.length=0;
  pads.forEach((p,i)=>{p.link=linkOf(p.x,p.z,p.tower.k,p);for(const q of pads.slice(i+1))if(q.tower.k!==p.tower.k&&Math.hypot(q.x-p.x,q.z-p.z)<5.5){
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(p.x,py(p)+.45,p.z),V(q.x,py(q)+.45,q.z)]),linkMat);scene.add(l);links.push(l)}})}
function spot(){if(touch&&S.bs)return{x:S.bs.x,z:S.bs.z};const a=S.camYaw,f=v=>Math.round(v*2)/2;return snapTo({x:f(hero.position.x+Math.sin(a)*3.2),z:f(hero.position.z+Math.cos(a)*3.2)})}
// in the training a gun set near the pillar of light goes exactly there
function snapTo(o){if(!S.tut||S.tab||!S.fr||LESSON[S.tut-1]?.n!=='Мороз на пути врага')return o;return Math.hypot(o.x-S.fr.x,o.z-S.fr.z)<3.4?{x:S.fr.x,z:S.fr.z}:o}
function nearPad(raw){if(ACT)return CTX.pad;if(S.build>=0||clean()&&!(touch&&!raw))return null;if(touch&&!raw)return S.sel&&S.sel.p&&pads.includes(S.sel.p)?S.sel.p:null;let best=null,bd=3.7;for(const p of pads){const d=Math.hypot(p.x-hero.position.x,p.z-hero.position.z);if(d<bd){bd=d;best=p}}return best}
const canAct=()=>ACT>0&&S.started&&!S.over||!S.room&&!S.cine&&!S.nuke&&S.started&&!S.over&&!S.paused&&!S.choosing&&S.down<=0;
function place(k,x,z){if(GUEST())return canAct()&&!why(x,z)&&S.gold>=priceOf(k)&&rpc('place',k,x,z);if(!canAct()||why(x,z))return false;const cost=priceOf(k);if(S.gold<cost){beep(120,.15,'square',.05);return false}
  const q=mountAt(x,z);if(q){x=q.x;z=q.z}S.gold-=cost;const p={x,z,y:q?q.y:0,slot:q&&q.slot,high:reach(x,z,q),tower:null,link:0};p.tower={k,lv:1,pad:p,cd:0,spent:cost};pads.push(p);model(p.tower);if(q)p.tower.head.rotation.y=Math.atan2(x,z);relink();burst(V(x,py(p)+1,z),0x6fd8ff,14);beep(500,.2,'triangle',.1,2);note(`ставит пушку: ${KINDS[k].n}`);return true}
// first press shows where the tower will stand, the second one puts it there
function confirmBuild(){if(S.build<0)return;const c=spot();if(!(S.tab?placeTrap:place)(S.build,c.x,c.z))beep(120,.15,'square',.05);else S.bs=null}
function build(k){if(!canAct()||S.aim||S.map)return;if(S.build!==k){S.build=k;shown='';beep(420,.06,'triangle',.05);return}confirmBuild()}
function setTab(t){if(!canAct()||S.map)return;if(S.build<0)buildMode();S.tab=t??1-S.tab;S.build=0;shown='';beep(360,.06,'triangle',.05)}

// 0 guns, 1 traps, 2 cards of what can be built or improved nearby, 3 nothing on the screen but the game
const clean=()=>!!settings.clean&&S.build<0,modeNow=()=>S.build>=0?(S.tab?1:0):settings.clean?3:2;
const MODES=['Пушки','Ловушки','Улучшения рядом','Чистый вид'];let modeT=0;
function showMode(){const o=$('modes');o.innerHTML=MODES.map((n,i)=>`<i class="${i===modeNow()?'on':''}">${n}</i>`).join('');o.classList.add('show');clearTimeout(modeT);modeT=setTimeout(()=>o.classList.remove('show'),1700);const e=$('eye');if(e)e.classList.toggle('sel',!!settings.clean)}
function setClean(v){settings.clean=v;S.sel=null;shown='~';saveSet();showMode()}
function cycleBuild(){if(!canAct()||S.map)return;const m=modeNow();if(m===3){S.tab=0;buildMode()}else if(m===0)setTab(1);else if(m===1){settings.clean=false;buildMode();saveSet()}else{settings.clean=true;S.sel=null;shown='~';saveSet()}showMode();beep(S.build<0?260:S.tab?460:380,.06,'triangle',.05)}
function buildMode(){if(!canAct()||S.map)return;setAim(false);S.aimToggle=false;S.build=S.build>=0?-1:0;S.bs=null;S.sel=null;shown='~';$('hammer').classList.toggle('sel',S.build>=0)}
function upgrade(mod){if(GUEST()){const q=nearPad();if(canAct()&&q&&(q.tower.star||0)<STARS&&S.gold>=upCost(q.tower))return rpc('upgrade',mod);beep(120,.15,'square',.05);return}const p=nearPad(),t=p&&p.tower;if(!canAct()||!t||(t.star||0)>=STARS||S.gold<upCost(t)){beep(120,.15,'square',.05);return}const c=upCost(t);S.gold-=c;t.spent+=c;const over=!!t.mod;if(over)t.star=(t.star||0)+1;else if(t.lv>3)t.mod=mod===2?2:1;else t.lv++;banner(over?`${KINDS[t.k].n}: разгон ${t.star}, урон +${t.star*20}%`:t.mod?`${KINDS[t.k].n}: ${KINDS[t.k].mods[t.mod-1].n}`:`${KINDS[t.k].n}: ${KINDS[t.k].lv[t.lv-1].n}`);model(t);shown='';note(`усиливает пушку: ${KINDS[t.k].n}`);{const y=p.y||0;burst(V(p.x,y+1.4,p.z),0xffd35a,18);ringAt(V(p.x,y,p.z),2.2,0xffb850,.5);ringAt(V(p.x,y+.9,p.z),1.5,0xffe0a0,.36);flashAt(V(p.x,y+1.6,p.z),16,0xffb050);FX.sparks(V(p.x,y+.5,p.z),26,[2.6,1.7,.5],5,.08,.7)}beep(500,.3,'triangle',.1,3)}
function sell(){if(GUEST())return canAct()&&nearPad()&&rpc('sell');const p=nearPad(),t=p&&p.tower;if(!canAct()||!t)return;S.gold+=Math.round(t.spent*.65);scene.remove(t.g);if(t.holo)scene.remove(t.holo);pads.splice(pads.indexOf(p),1);relink();shown='';coinSound()}

// ===== the base: walls, gates and corner towers are built by the hero before the first wave and between waves
const SN=['СЕВЕР','ВОСТОК','ЮГ','ЗАПАД'],SG=['севера','востока','юга','запада'],ORDER=[0,2,1,3],sidesAt=w=>w>=20?4:w>=15?3:w>=10?2:1;
const PARTN={wall:'Стена',gate:'Ворота',corner:'Угловая башня',hq:'Замок'},HQN=['','деревянный форт','каменная башня','стальная цитадель','энергокрепость','чёрный замок','тёмный дворец','дворец тёмного короля'],hqn=l=>l>7?`дворец тёмного короля +${l-7}`:HQN[l],LVN=['','дерево','камень','сталь','энергощит'];
const PCOST={wall:[25,45,85,160],gate:[35,60,110,200],corner:[60,55,95,170],hq:[0,110,190,300]},PHP={wall:[380,900,1950,3900],gate:[300,700,1500,3000],corner:[1],hq:[1,1,1,1]};
const slots=[],sides=[0,1,2,3].map(s=>{const o={};for(const [n,type,u] of[['gate','gate',0],['L','wall',8.1],['R','wall',-8.1]]){const [x,z]=toW(s,u,YD);o[n]={type,side:s,u,x,z,y:2.03,rot:ROT[s],lv:0,hp:0,max:1};slots.push(o[n])}return o});
for(const [x,z] of[[YD+.6,YD+.6],[-YD-.6,YD+.6],[-YD-.6,-YD-.6],[YD+.6,-YD-.6]])slots.push({type:'corner',x,z,y:3.16,rot:Math.PI/4,lv:0,hp:0,max:1});
const hq={type:'hq',x:0,z:0,y:0,rot:0,lv:1,hp:1,max:1};slots.push(hq);
// a wall carries two guns, a corner tower one
const mounts=slots.flatMap(q=>q.type==='wall'?[-1,1].map(s=>{const [x,z]=toW(q.side,q.u+s*MOUNT,YD);return{slot:q,x,z,y:q.y,type:'wall'}}):q.type==='corner'?[{slot:q,x:q.x,z:q.z,y:q.y,type:'corner'}]:[]),taken=m=>pads.some(p=>p.slot===m.slot&&Math.hypot(p.x-m.x,p.z-m.z)<1);
const WMAX=9,lvn=l=>l>4?`энергощит +${l-4}`:LVN[l];
const slotMax=(q,lv=q.lv)=>Math.round((PHP[q.type][Math.min(lv,4)-1]||1)*(q.type==='hq'||q.type==='corner'?1:Math.pow(1.35,Math.max(0,lv-4)))*(1+.25*perk('wall')));
const slotCost=q=>q.type==='hq'?(PCOST.hq[q.lv]||300+(q.lv-3)*160):q.lv>3&&q.type!=='hq'?(q.lv<WMAX?Math.round(PCOST[q.type][3]*Math.pow(1.3,q.lv-3)/5)*5:undefined):PCOST[q.type][q.lv];
const fixCost=q=>Math.max(5,Math.ceil((1-q.hp/q.max)*PCOST[q.type].slice(0,q.lv).reduce((a,b)=>a+b,0)*.45));
const barBack=basic(0x101820,{transparent:true,opacity:.8,depthTest:false}),barA=basic(0x5aff9a,{depthTest:false}),barB=basic(0xffb03a,{depthTest:false}),barC=basic(0xff4a3a,{depthTest:false});
const stairFlip=q=>{const [x,z]=toW(q.side,q.u,YD),c=Math.cos(q.rot),n=Math.sin(q.rot),[u]=toL(q.side,x+c*-2.2,z-n*-2.2);return Math.abs(u)>Math.abs(q.u)};
const twin=q=>{const a=q.mat,b=q.mat2;if(!b||!a)return;b.opacity=a.opacity;if(b.transparent!==a.transparent){b.transparent=a.transparent;b.depthWrite=a.depthWrite;b.needsUpdate=true}};
function slotModel(q){if(q.g){scene.remove(q.g);q.mat&&q.mat.dispose();q.mat2&&q.mat2.dispose();q.mat2=null;q.g=null}if(!q.lv)return;const r=buildPart(q.type,q.lv);Object.assign(q,r);q.g.position.set(q.x,0,q.z);q.g.rotation.y=q.rot;scene.add(q.g);if(q.type==='wall'&&stairFlip(q))q.g.scale.x=-1;
  if(q.type==='wall'||q.type==='gate'){const b=q.bar=new THREE.Group();b.position.set(q.x,q.type==='gate'?4.6:3.4,q.z);if(q.barOld)scene.remove(q.barOld);q.barOld=b;scene.add(b);mesh(new THREE.PlaneGeometry(2.3,.26),barBack,0,0,0,b).renderOrder=5;q.fill=mesh(new THREE.PlaneGeometry(2.2,.16),barA,0,0,.01,b);q.fill.renderOrder=6}
  q.rise=.5;for(const p of pads)if(p.slot===q)p.tower.g.visible=true}
function resetBase(){for(const q of slots){if(q.g)scene.remove(q.g);if(q.barOld)scene.remove(q.barOld);if(q.holo)scene.remove(q.holo);Object.assign(q,{g:null,barOld:null,holo:null,lv:q.type==='hq'?1:0,hp:q.type==='hq'?1:0,max:1,hit:0,rise:0})}slotModel(hq);for(const t of traps)scene.remove(t.g);traps.length=0;S.sides=1}
function demoBase(lv){resetBase();for(const q of slots){q.lv=q.type==='hq'?7:lv;q.hp=q.max=1;slotModel(q);q.rise=0;if(q.barOld)q.barOld.visible=false}}
function raise(q,free){const c=slotCost(q);if(c===undefined)return false;if(!free){if(S.gold<c){beep(120,.15,'square',.05);return false}S.gold-=c;{const w=q.type==='wall'?3.6:q.type==='hq'?5.4:2.8;ringAt(G_(q.x,.05,q.z),w,0xffb850,.55);FX.sparks(G_(q.x,1,q.z),30,[2.6,1.7,.5],6,.09,.8);flashAt(G_(q.x,2.6,q.z),18,0xffb050)}}
  q.lv++;if(q.type==='corner')for(const p of pads)if(p.slot===q)p.high=reach(p.x,p.z,q);q.max=slotMax(q);q.hp=q.max;if(q.type==='hq'&&q.lv>1)S.lives+=6;slotModel(q);shown='';burst(G_(q.x,1.6,q.z),0x6fd8ff,16,5,.6);smoke(G_(q.x,.4,q.z),3,1.6);beep(180,.18,'square',.07,1.6);beep(420,.2,'triangle',.08,1.6,.1);
  if(sides.every(s=>s.gate.hp>0&&s.L.hp>0&&s.R.hp>0))award('fort');return true}
// the towers at both ends rise together with their side, if they are built
const cornersOf=s=>slots.filter(q=>q.type==='corner'&&toL(s,q.x,q.z)[1]>0);
const sideParts=s=>{const l=[sides[s].gate,sides[s].L,sides[s].R],m=Math.min(...l.map(q=>q.lv));return m>=WMAX?[]:[...l.filter(q=>q.lv===m),...cornersOf(s).filter(q=>q.lv>0&&q.lv<=m)]};
const sideCost=s=>sideParts(s).reduce((a,q)=>a+slotCost(q),0);
function slotUp(){if(GUEST())return canAct()&&nearSlot()&&rpc('slotUp');const q=nearSlot();if(!canAct()||!q)return;if(!raise(q))return;banner(q.lv===1?`${PARTN[q.type]}: построено`:q.type==='hq'?`${hqn(q.lv).toUpperCase()}! Прочность +6`:`${PARTN[q.type]}: ${lvn(q.lv)}`);if(q.type==='hq'&&q.lv>=5)say('castle',2,60);note(q.type==='hq'?'улучшает замок':q.lv===1?`строит: ${PARTN[q.type].toLowerCase()}`:`укрепляет: ${PARTN[q.type].toLowerCase()}`)}
function sideUp(){if(GUEST())return canAct()&&nearSlot()&&rpc('sideUp');const q=nearSlot();if(!canAct()||!q||q.side===undefined)return;const l=sideParts(q.side),c=sideCost(q.side);if(!l.length||S.gold<c){beep(120,.15,'square',.05);return}l.forEach(p=>raise(p));note(`строит сторону ${SG[q.side]}`);banner(`Сторона ${SG[q.side]}: ${lvn(sides[q.side].gate.lv)}`)}
function fix(){if(GUEST())return canAct()&&nearSlot()&&rpc('fix');const q=nearSlot();if(!canAct()||!q||!q.lv||q.hp>=q.max)return;const c=fixCost(q);if(S.gold<c){beep(120,.15,'square',.05);return}S.gold-=c;q.hp=q.max;shown='';burst(G_(q.x,1.5,q.z),0x5aff9a,14);beep(500,.2,'triangle',.08,1.5)}
function nearSlot(raw){if(ACT)return CTX.slot;if(clean()&&raw!==2&&!(touch&&!raw))return null;if(touch&&!raw)return S.sel&&S.sel.q||null;let b=null,bd=2.7;const h=hero.position;for(const q of slots){let d;if(q.side!==undefined){const [u,v]=toL(q.side,h.x,h.z);d=Math.hypot(Math.max(Math.abs(u-q.u)-(q.type==='gate'?1.6:5.1),0),Math.max(Math.abs(v-YD)-.6,0))}else {d=Math.hypot(h.x-q.x,h.z-q.z)-(q.type==='hq'?4:1.6);if(q.type==='corner'&&d<2.9)d-=3}if(d<bd){bd=d;b=q}}return b}
const mountAt=(x,z)=>{let b=null,bd=2.5;for(const m of mounts)if(m.slot.hp>0){let d=Math.hypot(m.x-x,m.z-z);if(d>.8&&taken(m))d+=1.2;if(d<bd){bd=d;b=m}}return b};
// zombies break a part of the wall or a barricade
function strike(q,n){if(GUEST())return;q.hp-=n;q.hit=.14;if(q.unit){burst(G_(q.x,1.2,q.z),0x8ab0d0,2,3,.3);if(q.hp<=0){q.hp=0;q.fall=0;S.lost=(S.lost||0)+1;if(S.lost%3===0)say('loss',1,40);splat(G_(q.x,0,q.z),0x10141c,1);beep(140,.3,'sawtooth',.08,.4)}return}if(Math.random()<.5){burst(G_(q.x+rand(-1,1),rand(.6,1.8),q.z+rand(-1,1)),0x9a8468,3,3,.4)}if((S.knock=(S.knock||0)-1)<=0){S.knock=3;sfx('gate',.34,rand(.85,1.15),.16)||beep(rand(70,110),.1,'square',.05,.6)}if(q.type&&n>0&&q.hp>0){const men=squad.length||troops.some(m=>m.hp>0);if(q.hp<q.max*.35){if(S.gate2W!==S.wave){S.gate2W=S.wave;men&&say('gate2',2)}}else if(S.gateW!==S.wave){S.gateW=S.wave;men&&say('gate',2)}}
  if(q.hp<=0){q.hp=0;const p=G_(q.x,.8,q.z);smoke(p,6,2.2);burst(p,0x8a7458,24,7,.9);S.shake=Math.max(S.shake,.4);sfx('gate',.95,.6,.2)||beep(60,.6,'sawtooth',.2,.4);if(q.type)say(squad.length||troops.length?'breach':'ready',3,12);
    if(q.type){q.lv=0;slotModel(q);if(q.barOld){scene.remove(q.barOld);q.barOld=null}for(const o of pads)if(o.slot===q)o.tower.g.visible=false;shown='';bannerAll(`${q.type==='gate'?'Ворота':'Стена'} ${SG[q.side]}: ПРОРЫВ!`)}else removeTrap(q)}}
const FAR=V(0,-900,900);
function baseStep(dt){const h=S.room?FAR:hero.position;for(const q of slots){
    if(q.rise>0&&q.g){q.rise-=dt;q.g.scale.y=clamp(1-q.rise/.5,.03,1)}
    if(!q.lv&&q.hp<=0){const near=!S.aim&&!S.map&&S.build<0&&S.down<=0&&!settings.clean&&Math.hypot(h.x-q.x,h.z-q.z)<15;if(near&&!q.holo){q.holo=buildPart(q.type,1,holoBase).g;q.holo.position.set(q.x,0,q.z);q.holo.rotation.y=q.rot;if(q.type==='wall'&&stairFlip(q))q.holo.scale.x=-1;scene.add(q.holo)}if(q.holo)q.holo.visible=near}else if(q.holo){scene.remove(q.holo);q.holo=null}
    if(q.door){const open=q.lv&&(Math.hypot(h.x-q.x,h.z-q.z)<4||troops.some(m=>m.hp>0&&Math.hypot(m.x-q.x,m.z-q.z)<3));q.door.position.y+=((open?2.5:0)-q.door.position.y)*Math.min(1,dt*7)}
    if(q.lv&&q.side!==undefined&&q.hp<q.max*.45&&Math.random()<dt*(q.hp<q.max*.2?7:3)){const u=rand(-1,1)*(q.type==='gate'?1.6:5),[x,z]=toW(q.side,q.u+u,YD),hot=Math.random()<.4;fx.push({o:puff(V(x,rand(.6,1.9),z),hot?0xff7a2a:0x2a2624,hot?rand(.3,.6):rand(.8,1.4),hot?.8:.42,hot),t:hot?.45:1.1,s:hot?.5:1,mat:1})}
    if(q.mat){q.hit-=dt;q.mat.emissive.setHex(q.hit>0?0x552010:0)}
    if(q.barOld){const f=q.hp/q.max;q.barOld.visible=f<.999&&!S.aim;if(q.barOld.visible){q.barOld.quaternion.copy(cam.quaternion);q.fill.scale.x=Math.max(.01,f);q.fill.position.x=-(1-f)*1.1;q.fill.material=f>.6?barA:f>.3?barB:barC}}}
  for(const q of slots)if(q.mat&&q.side!==undefined&&q.lv){const c=cam.position,[cu,cv]=toL(q.side,c.x,c.z),[hu,hv]=toL(q.side,h.x,h.z);let hide=false;if(!S.room&&!S.aim&&!S.map&&!S.nuke&&!(S.vk>0)){for(const e of[-.6,0,.6]){const f=(YD+e-cv)/((hv-cv)||1e-6);if(f>-.02&&f<.97){const u=cu+(hu-cu)*f,y=c.y+(h.y+1.4-c.y)*f;if(Math.abs(u-q.u)<(q.type==='gate'?2.9:WH+.3)&&y<(q.type==='gate'?4.9:2.9))hide=true}}}
    const o=q.mat.opacity,n=o+((hide?.16:1)-o)*Math.min(1,dt*10);if(Math.abs(n-o)>.0005||n<.99){q.mat.opacity=n;const tr=n<.97;if(tr!==q.mat.transparent){q.mat.transparent=tr;q.mat.depthWrite=!tr;q.mat.needsUpdate=true}}twin(q)}
  if(hq.mat&&!S.room){const c=cam.position,cy=h.y+1.6,dx=h.x-c.x,dy=cy-c.y,dz=h.z-c.z,pt=u=>[Math.hypot(c.x+dx*u,c.z+dz*u),c.y+dy*u];let hide=false;if(!S.aim&&!S.map&&!(S.vk>0))for(let i=2;i<30&&!hide;i++){const [R0,y]=pt(i/30);if(R0<HQ.R1&&y<HQ.Y+.1||R0<HQ.R2+.15-Math.max(0,y-6.3)*(hq.lv>4?.2:.72)&&y<HQTOP(hq.lv)||!S.up&&R0<HQ.RB&&y>HQ.Y-.25&&y<HQ.Y+.15)hide=true}
    const o=hq.mat.opacity;{const inn=!S.aim&&!S.map&&Math.hypot(c.x,c.z)<HQ.R1+.7&&c.y<HQTOP(hq.lv)+.5&&!(S.up&&c.y>h.y&&Math.hypot(c.x,c.z)>HQ.R2+.3);hq.mat.opacity=o+((inn&&hide?0:hide?.12:1)-o)*Math.min(1,dt*9);const vis=hq.mat.opacity>.03;hq.g.children[0].visible=vis;if(hq.leaves)for(const q of hq.leaves)q.p.visible=vis}const full=hq.mat.opacity>.6;if(hq.g.children[1])hq.g.children[1].visible=full;for(const q of hq.g.children)if(q.userData.soft)q.visible=full;
    if(hq.leaves)for(const q of hq.leaves){const near=S.down<=0&&(q.up?above()&&Math.hypot(h.x,h.z-3)<2:!S.up&&Math.hypot(h.x,h.z-4.2)<2.6);q.a=(q.a||0)+((near?1.75:0)-(q.a||0))*Math.min(1,dt*4.5);q.p.rotation.y=q.s*q.a}const tr=hq.mat.opacity<.97;if(tr!==hq.mat.transparent){hq.mat.transparent=tr;hq.mat.depthWrite=!tr;hq.mat.needsUpdate=true}twin(hq)}
  // the castle shoots by itself from level 2
  if(hq.lv>1&&(S.hqCd=(S.hqCd||0)-dt)<=0){let b=null,bd=15+YO+hq.lv;for(const z of zombies){if(z.dead)continue;const d=Math.hypot(z.g.position.x,z.g.position.z);if(d<bd){bd=d;b=z}}if(b){S.hqCd=.9;const a=V(0,HQTOP(hq.lv),0),to=chest(b);const n=(16+hq.lv*14)*(1.4+RK()*.16)*(1+.5*eggPart());gs('icego',a,.12,.55,.2);FX.flash(a,V(0,1,0),1.4,[2.4,.6,.2]);FX.shoot('orb',{a,to:()=>b.dead?to:to.copy(chest(b)),arc:1.5,s:1+Math.min(6,hq.lv)*.08,hit:q=>{FX.blast(q,.8,[2.4,.6,.2]);gs('blast',q,.12,1.5,.1);if(!b.dead)damage(b,n,'tower')}})}}}

// ===== barricades and traps on the roads
const TRAPS=[{n:'Баррикада',cost:30,tip:'держит',hp:260},{n:'Бочка',cost:35,tip:'взрыв'},{n:'Шипы',cost:45,tip:'3 волны',life:3},{n:'Смола',cost:30,tip:'вязнут',life:3},{n:'Мина',cost:35,tip:'взрыв'},{n:'Забор',cost:15,tip:'путь в обход',hp:170},{n:'Каменная стена',cost:45,tip:'лабиринт',hp:900},{n:'Колья',cost:40,tip:'держат и ранят',hp:320}],HOLD=[1,0,0,0,0,1,1,1],SEG=3.9;
// does the way of the enemy go through this piece of fence?
function crosses(t,p,ux,uz,far){const c=Math.cos(t.rot),s=Math.sin(t.rot),x=p.x-t.x,z=p.z-t.z;if(Math.abs(x)>5||Math.abs(z)>5)return false;const v=x*s+z*c,w=ux*s+uz*c,u=x*c-z*s,q=ux*c-uz*s;if(v*w>=0||Math.abs(v)>far)return false;return Math.abs(u+q*(-v/w))<2.15}
function waysOld(){if(SITE)SITE.old=.25}
const traps=[];const trapPrice=k=>Math.round(TRAPS[k].cost*(1+.04*(traps.length+barrels.filter(b=>b.once&&b.on).length)+.05*Math.max(0,S.wave-1))/5)*5;
function removeTrap(t){waysOld();scene.remove(t.g);const i=traps.indexOf(t);if(i>=0)traps.splice(i,1)}
// the item is centred on the nearest road and turned across it
function roadSpot(k,x,z){if(SITE){// free ground: the piece stands across the look of the king; the end of a near piece draws it to itself
    let rot=Math.round((ACT?0:S.camYaw)/(Math.PI/12))*Math.PI/12;if(S.trot!==undefined&&ACT)rot=S.trot;if(!HOLD[k])return{x,z,rot};let b=null,bd=1.7;for(const t of traps)if(HOLD[t.k]){const c=Math.cos(t.rot),s=Math.sin(t.rot);for(const e of[-1,1]){const ax=t.x+c*SEG/2*e,az=t.z-s*SEG/2*e;for(const f of[-1,1]){const X=ax+Math.cos(rot)*SEG/2*f,Z=az-Math.sin(rot)*SEG/2*f,d=Math.hypot(X-x,Z-z);if(d<bd&&!traps.some(q=>Math.hypot(q.x-X,q.z-Z)<1.1)){bd=d;b={x:Math.round(X*10)/10,z:Math.round(Z*10)/10,rot}}}}}return b||{x,z,rot}}
  let b=null,bd=2.6;for(const w of routes())for(let i=1;i<w.length;i++){const [ax,az]=w[i-1],[bx,bz]=w[i],hor=az===bz,px=clamp(x,Math.min(ax,bx),Math.max(ax,bx)),pz=clamp(z,Math.min(az,bz),Math.max(az,bz)),d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;b={x:px,z:pz,rot:hor?Math.PI/2:0}}}
  if(b&&(k===1||k===4)&&bd<1.5){b.x=x;b.z=z}return b||{x,z,rot:0,off:true}}
function whyTrap(k,x,z){const c=roadSpot(k,x,z);if(SITE){if(!off(c.x,c.z)||Math.max(Math.abs(c.x),Math.abs(c.z))<YD+3.4)return 'Слишком близко к стене замка';if(Math.max(Math.abs(c.x),Math.abs(c.z))>150)return 'Слишком далеко';if(HOLD[k]&&sides.some(q=>{const [u,v]=toL(q.gate.side,c.x,c.z);return Math.abs(u)<4&&v>0&&v<YD+6}))return 'Проход к воротам: здесь можно только ловушку';if(WAY.blocked(c.x,c.z))return 'Здесь не построить';if(routes().some(w=>Math.hypot(w[0][0]-c.x,w[0][1]-c.z)<9))return 'Слишком близко к порталу';if(traps.length>=90)return 'Больше преград не построить';if(pads.some(p=>!p.slot&&Math.hypot(p.x-c.x,p.z-c.z)<1.7))return 'Здесь стоит пушка';if(traps.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<(HOLD[k]&&HOLD[t.k]?1.1:2)))return 'Здесь уже занято';return ''}if(c.off)return 'Ловушки ставят за стеной';if(Math.max(Math.abs(c.x),Math.abs(c.z))<12.4+YO)return 'Слишком близко к воротам';if(routes().some(w=>Math.hypot(w[0][0]-c.x,w[0][1]-c.z)<6))return 'Слишком близко к порталу';
  if(traps.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<2)||barrels.some(b=>b.on&&Math.hypot(b.g.position.x-c.x,b.g.position.z-c.z)<1.3))return 'Здесь уже занято';return ''}
function placeTrap(k,x,z,rot){S.trot=rot;if(GUEST())return canAct()&&!whyTrap(k,x,z)&&S.gold>=trapPrice(k)&&(S.trapped=true,rpc('placeTrap',k,x,z,roadSpot(k,x,z).rot));if(!canAct()||whyTrap(k,x,z))return false;const c=trapPrice(k);if(S.gold<c)return false;S.gold-=c;const q=roadSpot(k,x,z);S.trapped=true;beep(300,.15,'square',.07,1.5);burst(G_(q.x,.6,q.z),0x6fd8ff,10);
  if(k===1){barrel(q.x,q.z);barrels[barrels.length-1].once=true;return true}
  const g=buildTrap(k);standTrap(g,q);scene.add(g);waysOld();const hp=!TRAPS[k].hp?1:Math.round(TRAPS[k].hp*(1+S.wave*.1)*(1+.25*perk('wall')));traps.push({k,x:q.x,z:q.z,rot:q.rot,g,hp,max:hp,life:TRAPS[k].life||99,fire:0});return true}
// a long piece leans with the slope it stands on
function standTrap(g,q){{const c=Math.cos(q.rot)*1.3,s=Math.sin(q.rot)*1.3;for(const e of[-1,0,1])clearLand(q.x+c*e,q.z-s*e,.7)}const y=GY(q.x,q.z);g.position.set(q.x,y,q.z);g.rotation.set(0,q.rot,0,'YXZ');if(SITE&&off(q.x,q.z)){const c=Math.cos(q.rot),s=Math.sin(q.rot);g.rotation.z=Math.atan2(GY(q.x+c*1.9,q.z-s*1.9)-GY(q.x-c*1.9,q.z+s*1.9),3.8);g.position.y=(GY(q.x+c*1.9,q.z-s*1.9)+GY(q.x-c*1.9,q.z+s*1.9))/2*.5+y*.5}}
const onTrap=(t,p,w,l)=>{if(SITE){const c=Math.cos(t.rot),s=Math.sin(t.rot),x=p.x-t.x,z=p.z-t.z;return Math.abs(x*c-z*s)<w&&Math.abs(x*s+z*c)<l}const dx=Math.abs(p.x-t.x),dz=Math.abs(p.z-t.z);return t.rot?dz<w&&dx<l:dx<w&&dz<l};
function trapStep(dt){for(const t of[...traps]){t.fire-=dt;
    if(HOLD[t.k]){const m=t.g.children[0].material;t.hit=(t.hit||0)-dt;m.emissive.setHex(t.hit>0?0x552010:0);t.g.scale.y=.45+.55*t.hp/t.max;continue}
    if(t.k===3&&t.fire>0&&Math.random()<dt*14)fx.push({o:puff(G_(t.x+rand(-1.6,1.6),.4,t.z+rand(-1,1)),0xff8a2a,rand(.7,1.4),.8,true),t:.4,s:.6,mat:1});
    for(const z of zombies){if(z.dead||z.alt||z.type==='gold')continue;const p=z.g.position;
      if(t.k===2&&onTrap(t,p,2,1)){z.slow=Math.max(z.slow,.2);damage(z,(30+z.max*.06)*(1+RK()*.1)*dt,'burn')}
      if(t.k===3&&onTrap(t,p,2,1.2)){z.slow=Math.max(z.slow,.6);if(t.fire>0){z.burn=2.5;z.burnD=Math.max(z.burnD,26+RK()*9)}}
      if(t.k===4&&!z.dead&&!GUEST()&&Math.hypot(p.x-t.x,p.z-t.z)<1.3){removeTrap(t);explode(G_(t.x,0,t.z),3.8,300*(1+RK()*.2),'blast');break}}}}

// ===== everything that is thrown with one key: a short press throws, holding it changes what
const THROW=[{i:'💣',n:'Граната',d:'взрыв по толпе, 3 в запасе'},{i:'🗡️',n:'Клинки',d:'летят прямо и пробивают всех насквозь'},{i:'✦',n:'Сюрикены',d:'сами находят врага'}],mult=()=>Math.min(4,1+perk('star')),thr=()=>THROW[settings.thr]?settings.thr:0;
const knives=[],knifeM=M(0x2a2c36,{metalness:.85,roughness:.28}),knifeR=basic(0xff3a22),knifeG=new THREE.ConeGeometry(.075,.62,4);knifeG.rotateX(Math.PI/2);knifeG.scale(1,.34,1);
function throwKnives(){if(!canAct()||S.knifeCd>0)return;let o,d;
  if(S.aim){d=dirOf(S.yaw,S.pitch);o=eyePos().addScaledVector(d,.7);o.y-=.16}
  else{const f=hero.rotation.y;let b=null,bs=99;for(const z of zombies){if(z.dead)continue;const dx=z.g.position.x-hero.position.x,dz=z.g.position.z-hero.position.z,l=Math.hypot(dx,dz),a=Math.abs(wrap(Math.atan2(dx,dz)-f)),s=l+a*6;if(l<24&&(a<1.3||l<6)&&s<bs){bs=s;b=z}}
    o=hero.position.clone();o.y+=1.75;d=b?chest(b).sub(o).normalize():dirOf(f,-.03);if(b)hero.rotation.y=Math.atan2(d.x,d.z);S.throwT=.3}
  S.knifeCd=.95;sfx('sword',.12,1.9,.05);const n=mult(),r=V(-d.z,0,d.x).normalize();
  for(let i=0;i<n;i++){const g=new THREE.Group();mesh(knifeG,knifeM,0,0,.12,g);box(.2,.03,.05,knifeR,0,0,-.2,g);box(.045,.045,.22,knifeM,0,0,-.32,g);g.position.copy(o).addScaledVector(r,(i-(n-1)/2)*.5);g.lookAt(g.position.clone().add(d));scene.add(g);knives.push({g,d:d.clone(),life:.85,hit:new Set()})}}
function knifeStep(dt){S.knifeCd-=dt;for(let i=knives.length-1;i>=0;i--){const k=knives[i],p=k.g.position,a=p.clone();k.life-=dt;for(let q=0;q<3;q++){p.addScaledVector(k.d,36*dt/3);for(const z of zombies)if(!z.dead&&!k.hit.has(z)&&chest(z).distanceToSquared(p)<(.85*z.g.scale.x)**2){k.hit.add(z);damage(z,(85+RK()*13)*heroMul(),'star');burst(p.clone(),0xff5030,3,3,.3)}
      for(const b of [...barrels])if(b.on&&Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z)<.7&&p.y<1.5)blow(b)}
    if(a.distanceTo(cam.position)>5)line(a.addScaledVector(k.d,-.5),p.clone(),0xff3a22,.09,.025);if(k.life<0||p.y<GY(p.x,p.z)+.06){scene.remove(k.g);knives.splice(i,1)}}}
function fling(){[grenade,throwKnives,throwStar][thr()]();if(!S.thrHint){S.thrHint=1;pick(2.6)}}
let pickT=0;function pick(t=1.5){$('pick').innerHTML=THROW.map((q,i)=>`<span class="${i===thr()?'sel':''}"><u>${q.i}</u><b>${q.n}${mult()>1?' ×'+mult():''}</b></span>`).join('')+`<p>${THROW[thr()].n}: ${THROW[thr()].d}<br><small>${touch?'Держи кнопку':'Держи Q'}, чтобы сменить</small></p>`;$('pick').classList.add('on');clearTimeout(pickT);pickT=setTimeout(()=>$('pick').classList.remove('on'),t*1000)}
function nextThrow(d=1){settings.thr=(thr()+d+3)%3;saveSet();S.thrHint=1;beep(420,.07,'triangle',.06,1.6);pick()}
let holdT=0,held=false;function thrDown(){if(!canAct()||holdT)return;held=false;const go=()=>{held=true;nextThrow();holdT=setTimeout(go,620)};holdT=setTimeout(go,270)}
function thrUp(){if(!holdT)return;clearTimeout(holdT);holdT=0;if(!held)fling()}function thrStop(){clearTimeout(holdT);holdT=0}
// ===== grenades
const grenades=[],grenMax=()=>3+perk('gren'),grenMat=M(0x5a6a3e,{metalness:.4}),grenGeo=new THREE.CapsuleGeometry(.09,.14,4,8);
function grenade(){if(!canAct()||S.gren<1||S.grenCd>0){if(canAct())beep(120,.1,'square',.04);return}let o,v;
  if(S.aim){o=gun.localToWorld(V(0,-.06,-.6));v=dirOf(S.yaw,S.pitch).multiplyScalar(25);v.y+=2.5}
  else{let b=null,bd=24;for(const z of zombies){if(z.dead)continue;const d=z.g.position.distanceTo(hero.position);if(d<bd){bd=d;b=z}}if(!b){banner('Рядом нет врагов');return}
    o=hero.position.clone();o.y+=2;const to=b.g.position.clone().sub(o),t=Math.max(.5,Math.hypot(to.x,to.z)/17);v=V(to.x/t,to.y/t+8*t,to.z/t);hero.rotation.y=Math.atan2(to.x,to.z);S.throwT=.3}
  S.gren--;S.grenCd=.6;S.recoil=1.8;beep(140,.22,'square',.12,.4);for(let i=0,n=mult();i<n;i++){const a=i-(n-1)/2,w=v.clone().applyAxisAngle(V(0,1,0),-a*.17);grenades.push({g:mesh(grenGeo,grenMat,o.x+Math.cos(S.aim?S.yaw:hero.rotation.y)*-a*.3,o.y,o.z+Math.sin(S.aim?S.yaw:hero.rotation.y)*a*.3),v:w})}fx.push({o:puff(o,0xffc070,.5,.9,true),t:.08,mat:1})}
function grenStep(dt){S.grenCd-=dt;if(S.gren<grenMax()){S.grenT-=dt*(1+.3*perk('gren'));if(S.grenT<=0){S.gren++;S.grenT=9}}
  for(let i=grenades.length-1;i>=0;i--){const q=grenades[i],p=q.g.position;q.v.y-=16*dt;p.addScaledVector(q.v,dt);q.g.rotation.x+=dt*9;if(Math.random()<.5)fx.push({o:puff(p,0x9a9a9a,.25,.5),t:.3,s:.5,mat:1});
    if(p.y<GY(p.x,p.z)+.15||zombies.some(z=>!z.dead&&chest(z).distanceToSquared(p)<.9*z.g.scale.x)){scene.remove(q.g);grenades.splice(i,1);explode(atY(p.clone(),0),4.3,190*(1+RK()*.2)*heroMul(),'gun')}}}

// ===== bosses: each has a skill it repeats
const BOSS=[{n:'МЯСНИК',c:0xffffff,s:'рывок'},{n:'НЕКРОМАНТ',c:0xa070ff,c2:0xb0ffb0,s:'призыв'},{n:'ГОЛЕМ',c:0xb0b8c8,c2:0x9aa0a8,s:'удар по земле'},{n:'ГРОМОВЕРЖЕЦ',c:0x70c0ff,c2:0xb0d8ff,s:'молния по пушкам'},{n:'ОГНЕННЫЙ ЛОРД',c:0xff7a3a,c2:0xffb060,s:'пламя'},{n:'КОРОЛЬ МЁРТВЫХ',c:0xffd860,c2:0xe0a0ff,s:'всё сразу'}];
function bossSkill(z,p,dt,kk){if(kk===undefined&&((z.skill-=dt)>0||z.stun>0))return;z.skill=9;const k=kk??(z.kind===5?Math.floor(rand(0,5)):z.kind),q=chest(z),pw=EDM();
  evt(['s',z.id,k]);
  if(!z.act)hopTo(z,k===2||k===4?'smash':'roar');if(k===0){z.rage=2.6;pop(q,'РЫВОК!','crit');beep(90,.5,'sawtooth',.12,2)}
  if(k===1){pop(q,'ВОССТАНЬТЕ!','crit');if(!GUEST())for(let i=0;i<4;i++){const n=spawn(i%2?'run':'walk',S.wave);n.side=z.side;n.way=z.way;n.w=z.w;n.in=z.in;n.T={...n.T,pay:1,xp:2};n.g.position.set(p.x+rand(-1.6,1.6),0,p.z+rand(-1.6,1.6));smoke(n.g.position.clone(),1,1.2)}beep(160,.7,'sine',.14,.5)}
  if(k===2||k===4)for(const m of troops)if(m.hp>0&&Math.hypot(m.x-p.x,m.z-p.z)<6)strike(m,70*pw);
  if(k===2){S.shake=.6;boom(p.clone(),6.5,0xc0b090,.4);smoke(p.clone(),6,2);beep(45,.7,'sawtooth',.25,.5);for(const o of pads)if(Math.hypot(o.x-p.x,o.z-p.z)<8.5)o.tower.off=3;for(const t of[...traps])if(HOLD[t.k]&&Math.hypot(t.x-p.x,t.z-p.z)<7)strike(t,160*pw)}
  if(k===3){const l=pads.map(o=>[Math.hypot(o.x-p.x,o.z-p.z),o]).filter(o=>o[0]<17).sort((a,b)=>a[0]-b[0]).slice(0,3);for(const [,o] of l){o.tower.off=4.5;zap(q,V(o.x,(o.y||0)+1.4,o.z),0x8ac8ff)}flashAt(q,60,0x8ac8ff);beep(1200,.35,'sawtooth',.1,.1)}
  if(k===4){boom(p.clone(),5.5,0xff6a1a,.45);flashAt(q,110);for(let i=0;i<10;i++)fx.push({o:puff(p.clone().add(V(rand(-4,4),rand(.3,1.5),rand(-4,4))),0xff8a2a,rand(1,2),.9,true),t:rand(.3,.7),s:1,mat:1});beep(70,.6,'sawtooth',.2,.4);
    for(const o of slots)if(o.lv&&o.hp>0&&o.side!==undefined&&Math.hypot(o.x-p.x,o.z-p.z)<7)strike(o,110*pw);for(const t of[...traps])if(HOLD[t.k]&&Math.hypot(t.x-p.x,t.z-p.z)<6)strike(t,110*pw);if(S.down<=0&&hero.position.distanceTo(p)<6){S.hp-=30;hurt()}}}

// ===== the sword cuts everyone who comes close, by itself
const BY=n=>SWING.find(q=>q.n===n),CHAINS=[['right','left','cross','leap'],['right','rise','chop'],['left','right','spin'],['cross','left','thrust'],['left','rise','leap'],['right','left','spin','chop'],['thrust','left','right','spin'],['cross','rise','left','chop']];
const reachOf=q=>2.3+.12*S.sword+(q?q.reach+(q.n==='slam'?.5*S.rune[0]+(S.shards&&S.shards.includes('troll')?2.2:0):0):0),foes=r=>{if(S.room)return[];const h=hero.position;return zombies.filter(z=>!z.dead&&!z.alt&&Math.hypot(z.g.position.x-h.x,z.g.position.z-h.z)<r+.5*z.g.scale.x)};
function nextSwing(l,h){if(!l.length)l=[{g:{position:G_(h.x+Math.sin(hero.rotation.y),0,h.z+Math.cos(hero.rotation.y))},T:{size:1}}];if(!S.chain||!S.chain.length||S.chainT<=0){const o=CHAINS.filter(c=>c!==S.lastChain);S.lastChain=o[Math.floor(rand(0,o.length))];S.chain=[...S.lastChain]}S.chainT=1.9;let n=S.chain.shift();S.fin=!S.chain.length;
  // the situation can change the plan: surrounded, one big enemy, or one that is still a step away
  const f=Math.atan2(l[0].g.position.x-h.x,l[0].g.position.z-h.z),behind=l.filter(z=>Math.abs(wrap(Math.atan2(z.g.position.x-h.x,z.g.position.z-h.z)-f))>1.7).length;if(behind&&l.length>2&&S.lastSwing!=='spin'&&n!=='leap')n='spin';else if(l.length===1&&l[0].T.size>1.3&&Math.random()<.4&&S.lastSwing!=='chop')n='chop';if(n==='leap'&&(S.room||h.y-GY(h.x,h.z)>.3||S.isle))n='chop';if(n===S.lastSwing)n=n==='right'?'left':'right';S.fin=S.fin&&!['right','left'].includes(n);S.lastSwing=n;return BY(n)}
// a click strikes at once, and a little harder than the king does by himself
function strikeNow(){if(S.cine||!S.started||S.over||S.paused||S.choosing||S.sit||S.aim||S.down>0||S.dash>0||S.map)return;if(S.slash>.36&&S.swing!==FLICK)return;S.want=true;if(S.tut&&Math.hypot(hero.position.x-DUMMY.x,hero.position.z-DUMMY.z)<4){S.hits++;setTimeout(()=>{if(!S.tut)return;const p=G_(DUMMY.x,1.25,DUMMY.z);FX.sparks(p,16,[1.6,1.2,.6],4,.08,.5);for(let i=0;i<6;i++)fx.push({o:puff(p,0xc8a868,.35,.7),t:.5,s:.8,mat:1,v:V(rand(-2,2),rand(1,3),rand(-2,2))});sfx('hit',.4,1)||beep(120,.1,'square',.08);S.shake=Math.max(S.shake,.16)},190)}}
let lmb=false;
function slamStep(dt){S.slamCd=(S.slamCd||0)-dt;const h=hero.position,free=!S.aim&&S.down<=0&&S.dash<=0&&S.slash<=0&&(h.y<.8||S.isle&&!S.air&&!S.swim)&&!S.sit;
  if(touch&&free&&S.slamCd<=0&&!S.room&&foes(4.2).length>4)return slam();
  if(lmb&&free&&S.slamCd<=0&&S.build<0){const a=S.slamT||0;S.slamT=a+dt;if(a<.5&&S.slamT>=.5){beep(180,.3,'sawtooth',.05,2.4);const p=king.sword.localToWorld(V(0,1.2,0));burst(p,0xff5a2a,10,3,.4);flashAt(p,18,0xff5a2a)}if(S.slamT>.2&&Math.random()<dt*26){const a=rand(0,6.28),p=V(h.x+Math.sin(a)*rand(.8,1.7),h.y+.1,h.z+Math.cos(a)*rand(.8,1.7));fx.push({o:puff(p,0xff5a2a,.22,.8,true),t:.5,s:.1,mat:1})}return true}
  if(S.slamT>0){const t=S.slamT;S.slamT=0;if(!lmb&&t>=.42&&free)return slam()}return false}
function slam(){S.slamT=0;S.slamCd=4.5-.45*S.rune[0];S.swing=SLAM;S.slash=SLAM.T;S.cut=true;S.own=true;S.slashCd=SLAM.T+.2;S.want=false;S.face=S.room||touch?hero.rotation.y:S.camYaw;sfx('sword',.6,.62,.1);return true}
function slamHit(f){smokeBurst(king,settings.gfx?34:12,1.5);const h=hero.position,p=V(h.x+Math.sin(f)*1.1,h.y,h.z+Math.cos(f)*1.1);S.shake=Math.max(S.shake,.75);S.stop=.09;thud(1,36);sfx('cannon',.3,.62,.1);if(S.shards&&S.shards.includes('troll')){ringAt(p,8.4,0xffa050,.65);S.shake=1}ringAt(p,5.6+.5*S.rune[0],0xff5a2a,.5);ringAt(p,3.6,0xffc070,.34);flashAt(atY(p.clone(),1.6),20,0xff6a30);
  if(!S.room&&!S.isle){splat(p,0x0c0908,.95);for(let i=0;i<9;i++){const a=i/9*6.283+rand(-.2,.2),r=rand(1.4,4.4);splat(G_(p.x+Math.sin(a)*r,0,p.z+Math.cos(a)*r),0x1a1210,rand(.25,.5))}}for(let i=0;i<12;i++){const a=i/12*6.283;fx.push({o:puff(V(p.x+Math.sin(a)*2.2,p.y+.3,p.z+Math.cos(a)*2.2),i%3?0x8a7a68:0xff7a30,rand(1,1.7),i%3?.4:.7,!(i%3)),t:rand(.4,.75),s:2.1,mat:1})}FX.sparks(p.clone().setY(p.y+.2),44,[2.8,1.2,.35],9,.11,.7);burst(p.clone().setY(p.y+.2),0x4a443e,14,6.5,.8)}
// a bright cut across the body, along the way the blade went
const slitG=new THREE.OctahedronGeometry(1);function slit(a,b,c,t,w){line(a,b,c,t,w);const o=fx[fx.length-1].o,l=a.distanceTo(b)/2;if(fx[fx.length-1].own)o.geometry.dispose();o.geometry=slitG;o.scale.set(w,w,l)}
function cutMark(c,Q,f,big){const L=big?1.25:.85,v=Q.v,j=rand(-.18,.18),d=v?V(v[0]*Math.cos(f),v[1]+j,-v[0]*Math.sin(f)).normalize():V(Math.sin(f),0,Math.cos(f)),a=c.clone().addScaledVector(d,-L),b=c.clone().addScaledVector(d,L);slit(a,b,0xffe8c8,big?.14:.1,.03);slit(a,b,0xff3a14,big?.22:.15,.075);
  for(let i=0;i<(big?9:5);i++){const q=puff(c,i%2?0xffb060:0xff4020,.13,.95,true);fx.push({o:q,t:rand(.18,.34),mat:1,v:d.clone().multiplyScalar(rand(3,7)).add(V(rand(-1.6,1.6),rand(.4,2.6),rand(-1.6,1.6)))})}}
function slashStep(dt){if(!S.room||S.slash>0)waveStep(dt);if(S.nuke||S.cine){S.want=false;return}const charging=slamStep(dt)&&S.slash<=0;S.slash-=dt;S.chainT=(S.chainT||0)-dt;const h=hero.position,Q=S.swing;
  if(S.slash>0&&S.cut&&S.tz&&!S.tz.dead){const p=S.tz.g.position;if(Math.hypot(p.x-h.x,p.z-h.z)<5)S.face=Math.atan2(p.x-h.x,p.z-h.z)}
  if(S.slash>0&&S.cut&&Q&&1-S.slash/Q.T>=Q.hit){S.cut=false;const f=hero.rotation.y,fin=S.fin&&Q.n!=='slam',pw=(Q===SLAM&&S.shards&&S.shards.includes('troll')?1.4:1)*(Q.power||1)*(S.own?1.3:1)*(fin?1.15:1),base=(46+RK()*12.4)*heroMul()*(1+.25*S.sword+.12*S.rune[0])*pw,ang=p=>Math.abs(wrap(Math.atan2(p.x-h.x,p.z-h.z)-f)),l=foes(reachOf(Q)).filter(z=>{const p=z.g.position,d=Math.hypot(p.x-h.x,p.z-h.z);return Q.all||d<.9||ang(p)<(Q.narrow?.55:1.35)}).sort((a,b)=>a.g.position.distanceToSquared(h)-b.g.position.distanceToSquared(h));let dead=0,metal=false,hitN=0;const full=Q.all?5:3;
    const cf=Math.cos(f),sf=Math.sin(f),v=Q.v,side=v?v[0]:0;
    // a blow that would end it may become a scene of its own
    if(Q!==FLICK&&l.length){if(fin&&Q.n!=='leap'&&CINE.offerWhirl(foes(3.6).length,base))return;const cz=CINE.offer(l,Q,base,l.length);if(cz){l.splice(l.indexOf(cz),1);hitN=1}}
    for(const z of l){const p=z.g.position,c=chest(z),big=z.T.size>1.35||z.type==='boss';damage(z,base*(hitN<full?1:hitN<full*2?.6:.4),'star');hitN++;metal=metal||!!(z.T.plate||z.T.shield||z.type==='skel');cutMark(c,Q,f,fin||big);
      const d=Math.hypot(p.x-h.x,p.z-h.z)||1,ux=(p.x-h.x)/d,uz=(p.z-h.z)/d;
      if(z.dead){dead++;const F=(fin?8.5:Q.n==='slam'?9:5)/z.T.size;z.kv=[(ux*.8+cf*side*.6)*F,(uz*.8-sf*side*.6)*F];z.die=Q.n==='chop'||Q.n==='leap'?3-3*Math.round(Math.random()):side>0?3:side<0?2:0;if(Q.up)z.hv=6.5;burst(c,0x7a1410,fin?12:7,5,.55)}
      else{z.fk=.34;z.sst=1.6;z.fs=side||rand(-.6,.6);if(z.type!=='boss'){const K=({chop:.25,slam:1.5,spin:.8,leap:1.1,thrust:.9}[Q.n]||.5)*(fin?1.4:1)/z.T.size;if(!z.in&&z.w<z.way.length){p.x+=(ux+cf*side*.4)*K;p.z+=(uz-sf*side*.4)*K}if(Q.up&&!big){z.hv=5.4;z.hy=.01;z.stun=Math.max(z.stun,.75)}if(Q.n==='chop')z.stun=Math.max(z.stun,.6);if(Q.n==='slam')z.stun=Math.max(z.stun,1.3);if(Q.n==='leap')z.stun=Math.max(z.stun,.9);z.hitCd=Math.max(z.hitCd,.5)}}}
    for(const b of [...barrels])if(b.on){const p=b.g.position,d=Math.hypot(p.x-h.x,p.z-h.z);if(d<reachOf(Q)+.7&&(Q.all||d<1.3||ang(p)<(Q.narrow?.7:1.45))){S.shake=Math.max(S.shake,.3);blow(b)}}
    if(S.isle){isleHit(Q,f,fin);if(l.length&&S.shards&&S.shards.includes('queen')&&S.down<=0){const n=Math.min(3,l.length)*(fin?4:2.5);if(S.hp<maxHp()-1){S.hp=Math.min(maxHp(),S.hp+n);pop(V(h.x,h.y+2.5,h.z),'+'+Math.round(n),'heal')}}}
    const tip=(r,y=.1)=>V(h.x+sf*r,h.y+y,h.z+cf*r);
    if(Q.n==='slam')slamHit(f);
    if(Q.n==='chop'){const p=tip(1.5);FX.sparks(p,22,[2.6,1.2,.35],6,.09,.45);if(!S.room&&!S.isle)splat(p,0x15100e,.7);S.shake=Math.max(S.shake,.36);thud(.7,48);
      // a finishing blow splits the ground ahead
      if(fin&&!S.room&&!S.isle){for(let i=1;i<7;i++){const q=tip(1.2+i*.72,.05),w=(i%2?1:-1)*.16;q.x+=cf*w;q.z-=sf*w;splat(q,0x0c0807,.62-.05*i);i%2?FX.sparks(q.setY(.2),9,[2.6,1.1,.3],5,.08,.45):burst(q.setY(.2),0x4a443e,4,3.4,.5);fx.push({o:puff(q,i%2?0x8a7a68:0xff6a2a,.8,i%2?.35:.7,!(i%2)),t:.25+.07*i,s:1.6,mat:1})}flashAt(tip(2.4,1),14,0xff6a30);for(const z of foes(5.8))if(!l.includes(z)){const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,al=dx*sf+dz*cf,ac=Math.abs(dx*cf-dz*sf);if(al>0&&ac<1){damage(z,base*.6,'star');z.fk=.34;z.fs=0;if(z.dead)dead++;else if(z.type!=='boss')z.stun=Math.max(z.stun,.5)}}}}
    if(Q.n==='leap'){const p=tip(.9);S.shake=Math.max(S.shake,.55);thud(.95,40);sfx('cannon',.2,.75,.1);ringAt(p,4.2,0xff6a2a,.42);ringAt(p,2.6,0xffd08a,.3);flashAt(tip(.9,1.3),18,0xff7a38);FX.sparks(tip(.9,.2),34,[2.8,1.3,.4],8,.1,.55);burst(tip(.9,.2),0x4a443e,9,5,.7);if(!S.room)splat(p,0x0c0908,.8);for(let i=0;i<8;i++){const a=i/8*6.283;fx.push({o:puff(V(p.x+Math.sin(a)*1.5,p.y+.2,p.z+Math.cos(a)*1.5),0x8a7a68,rand(.8,1.3),.36),t:rand(.35,.6),s:1.8,mat:1})}}
    if(Q.n==='spin'){ringAt(V(h.x,h.y+.9,h.z),reachOf(Q)+(fin?1.1:.3),0xff4a24,fin?.34:.2);if(fin)for(let i=0;i<10;i++){const a=i/10*6.283;fx.push({o:puff(V(h.x+Math.sin(a)*1.3,h.y+.2,h.z+Math.cos(a)*1.3),0x8a7a68,.7,.3),t:.4,s:1.5,mat:1})}}
    if(Q.n==='thrust'){const a=tip(1.9,1.06),b=tip(fin?4.4:3.1,1.06);slit(a,b,0xffc890,.1,.03);slit(a,b,0xff3a18,.16,.08);if(fin)flashAt(b,10,0xff7a38)}
    if(l.length){const n=Math.min(4,l.length);if(fin||Q.n==='leap')CINE.hitFx(chest(l[0]),Q.n==='leap'?1.1:.8);S.shake=Math.max(S.shake,(fin?.34:.17)+.04*n);S.stop=Math.max(S.stop||0,fin?.085:.03+.008*n);S.pn=Math.max(S.pn||0,fin?1:.4);if(fin)smokeBurst(king,settings.gfx?18:7);metal&&sfx('clang',.22,rand(.9,1.2),.08);thud(fin?.75:.4,fin?46:70);sfx('sword',.3,rand(.52,.62),.05);if(dead)S.flk=true}
    if(dead&&(Q.power>1.2||dead>2))S.stop=Math.max(S.stop,.1);if(dead>1||dead&&Math.random()<.12)say('fury',1,18)}
  // the last enemy is down: throw the blood off the blade
  if(S.flk&&Q&&S.slash<=0&&S.chainT<1.05&&!S.aim&&S.down<=0&&S.dash<=0&&!lmb){S.flk=false;if(!foes(7).length&&(S.pace||0)<.6&&!S.want){S.swing=FLICK;S.slash=FLICK.T;S.cut=S.own=S.fin=false;S.tz=null;S.face=hero.rotation.y;S.slashCd=0;sfx('sword',.2,1.35,.1)}}
  // a new strike may grow out of the end of the last one
  if(S.slash>0){S.slashCd-=dt;const t=1-S.slash/Q.T;if(Q===FLICK){if(!S.want&&!foes(reachOf(null)).length)return}else if(!S.want||S.cut||t<.74)return}
  const want=S.want;S.want=false;if(charging&&S.slamT>.12)return;if((S.slashCd-=dt)>0&&!want||S.aim||S.down>0||S.dash>0||h.y-GY(h.x,h.z)>.8&&!S.isle||S.isle&&S.swim)return;const it=S.isle&&want?isleTarget():null;const l=foes(reachOf(null)).sort((p,q)=>p.g.position.distanceToSquared(h)-q.g.position.distanceToSquared(h));if(!l.length&&!want)return;S.own=want;
  const q=S.swing=nextSwing(l,h);S.slash=q.T;S.cut=true;S.slashCd=q.T+.05;S.tz=l[0]||null;const kg=!l.length&&!S.room&&barrels.filter(b=>b.on).map(b=>b.g.position).filter(p=>Math.hypot(p.x-h.x,p.z-h.z)<reachOf(null)+.8).sort((p,q)=>p.distanceToSquared(h)-q.distanceToSquared(h))[0];S.face=it?Math.atan2(it.x-h.x,it.z-h.z):l.length?Math.atan2(l[0].g.position.x-h.x,l[0].g.position.z-h.z):kg?Math.atan2(kg.x-h.x,kg.z-h.z):S.room?hero.rotation.y:S.camYaw;const v=.5;sfx('sword',v,{right:1,left:1.1,cross:.92,rise:1.16,chop:.8,spin:.9,thrust:1.24,leap:.72}[q.n],.1)||beep(({right:420,left:470,chop:300,spin:380,thrust:560}[q.n]||400),.16,'sawtooth',.06,.25)}

// ===== hired soldiers stand on the walkway of the open sides and shoot
const squad=[],SQMAX=10,squadCost=()=>Math.round((110+70*squad.length)/5)*5;
function addSoldier(oath){const m={p:V(rand(-1,1),0,5),ry:0,cd:rand(0,.5),t:rand(0,9),run:0,aim:0,kick:0,oath:0,post:0};
  if(oath){const h=hero.position,a=Math.atan2(h.x,h.z)+.55*squad.filter(q=>q.oath>0).length;m.p.set(h.x+Math.sin(a)*1.9,0,h.z+Math.cos(a)*1.9);m.ry=Math.atan2(h.x-m.p.x,h.z-m.p.z);m.oath=4.4;m.post=1}squad.push(m);return m}
function hire(){if(GUEST())return canAct()&&nearSlot()&&rpc('hire');const q=nearSlot();if(!canAct()||!q||q.type!=='hq'||squad.length>=SQMAX)return;const c=squadCost();if(S.gold<c){beep(120,.15,'square',.05);return}S.gold-=c;const m=addSoldier(!S.up&&!ACT);if(!S.up&&!ACT)hero.rotation.y=m.ry+Math.PI;shown='';burst(atY(m.p.clone(),.3),0xff5a3a,14,3,.6);beep(440,.2,'triangle',.06,1.5);say('oath',2,0)}
// the king nearby makes his men braver
const aura=(x,z)=>{const on=!S.room&&S.down<=0&&Math.hypot(hero.position.x-x,hero.position.z-z)<(above()?26:10);if(on&&S.active&&(S.auraT||0)<performance.now()){S.auraT=performance.now()+7e4;if(Math.random()<.6)say('aura',1,60)}return on?1.3:1};
const armyMul=()=>trophyMul()*(1+.25*perk('squad'))*(1+.25*S.army);
const nearestFoe=(x,z,r)=>{let b=null,bd=r;for(const e of zombies){if(e.dead||e.type==='gold')continue;const d=Math.hypot(e.g.position.x-x,e.g.position.z-z);if(d<bd){bd=d;b=e}}return b};
function squadStep(dt){squad.forEach((m,i)=>{m.kick=Math.max(0,m.kick-dt*7);if(m.oath>0){m.oath-=dt;if(S.active&&m.oath>.6&&zombies.length)m.oath=Math.min(m.oath,1.4);return}const s=ORDER[i%S.sides],n=Math.floor(i/S.sides),u=[4,-4,9.8,-9.8,6.6,-6.6,12.6,-12.6,8.2,-8.2][n%10],q=sides[s][u>0?'L':'R'],p=m.p,[pu,pv]=toL(s,p.x,p.z),sg=Math.sign(u),SU=Math.abs(u)>7?STAIRS[1]:STAIRS[0],onDeck=pv>6.95+YO&&Math.abs(pu-q.u)<WH+.05,onStep=Math.abs(pu-sg*SU)<.4&&pv>4.7+YO&&pv<=6.95+YO,[x,z]=q.hp<=0?toW(s,u,6.2+YO):onDeck?toW(s,u,7.5+YO):onStep?toW(s,sg*SU,7.5+YO):toW(s,sg*SU,5+YO),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),go=d>.15;
    if(go){const v=Math.min(d,(onStep?2.6:5)*dt);p.x+=dx/d*v;p.z+=dz/d*v;const h=Math.hypot(p.x,p.z);if(h<4.75&&h>0){p.x*=4.75/h;p.z*=4.75/h}m.ry=Math.atan2(dx,dz);m.t+=dt*8}
    m.run+=((go?1:0)-m.run)*Math.min(1,dt*9);p.y+=(deckY(p)-p.y)*Math.min(1,dt*12);m.aim-=dt;if(!go&&m.post){m.post=0;if(!S.active)say('post',1,25)}
    if((m.cd-=dt)<=0){const b=nearestFoe(p.x,p.z,15+Math.min(7,hq.lv));
      if(b){m.cd=.45;m.aim=1.2;const to=chest(b);m.ry=Math.atan2(to.x-p.x,to.z-p.z);{const e=to.clone();FX.shoot('tracer',{a:p.clone().add(V(Math.sin(m.ry)*.95,1.45,Math.cos(m.ry)*.95)),to:()=>e,c:[.5,1.7,2.4],len:1.4,w:.045,hit:q=>FX.sparks(q,2,[.5,1.5,2],3,.06,.15)})}m.kick=1;fx.push({o:puff(p.clone().add(V(Math.sin(m.ry)*.95,1.45,Math.cos(m.ry)*.95)),0xffd080,.5,.9,true),t:.05,mat:1});damage(b,(9+hq.lv*4)*(1.3+RK()*.17)*armyMul()*aura(p.x,p.z),'tower')}else if(!go&&m.aim<0)m.ry+=wrap(ROT[s]+Math.sin(performance.now()/2300+i*2)*.5-m.ry)*Math.min(1,dt*3)}})}

// ===== squads sent down the road: they march towards the portal, shoot and hold the enemy
const troops=[],TMAX=24,troopCost=()=>S.freeSquad>0?0:Math.round((60+S.wave*11)/5)*5;
const drill=()=>.28+.5*Math.min(1,S.wave/16),troopHp=n=>n*(1+RK()*.22)*armyMul()*drill();
const orders=()=>S.room&&S.zone==='war'&&canRoom();
function sendSquad(){if(GUEST())return (canAct()||orders())&&S.sendCd<=0&&rpc('sendSquad');if(!canAct()&&!orders())return;if(S.sendCd>0||troops.length+4>TMAX){beep(120,.12,'square',.05);if(troops.length+4>TMAX)banner('Войско в поле: больше не поместится');return}
  const c=troopCost();if(S.gold<c){beep(120,.15,'square',.05);banner(`Отряд стоит ${c} 🪙`);return}
  // the road with most enemies, otherwise the one the king is closest to
  const open=ORDER.slice(0,S.sides),cnt=s=>zombies.filter(z=>!z.dead&&z.side===s).length,look=s=>toL(s,hero.position.x,hero.position.z)[1];const s=[...open].sort((a,b)=>cnt(b)-cnt(a)||look(b)-look(a))[0];
  if(S.freeSquad>0)S.freeSquad--;else S.gold-=c;S.sendCd=9;const hp=troopHp(130),way=routes()[s];
  for(let i=0;i<4;i++){const [x,z]=toW(s,(i%2?1:-1)*.8,5.4-Math.floor(i/2)*1.3);troops.push({unit:true,x,z,off:(i%2?1:-1)*(.7+.25*Math.floor(i/2)),lag:Math.floor(i/2)*1.5,side:s,way,i:way.length-1,hp,max:hp,cd:rand(0,.4),t:rand(0,6),run:0,aim:0,ry:ROT[s],fall:0})}
  bannerAll(`Отряд ниндзя выступил на ${['СЕВЕР','ВОСТОК','ЮГ','ЗАПАД'][s]}!`);sfx('horn',.3,1.25,2)||(beep(220,.3,'square',.07,1.5),beep(330,.3,'square',.07,1.5,.15));say('go',2,6);S.sent=true}
function callThralls(){const o=ORDER.slice(0,S.sides);for(let i=0;i<S.thr;i++){const s=o[i%o.length],n=Math.floor(i/o.length),[x,z]=toW(s,(n%2?1:-1)*.8,6.4-n*.9),hp=troopHp(170);troops.push({unit:true,thr:1,x,z,off:(n%2?1:-1)*(.8+.2*n),lag:n*1.4,side:s,way:routes()[s],i:routes()[s].length-1,hp,max:hp,cd:rand(0,.4),t:rand(0,6),run:0,aim:0,ry:ROT[s],fall:0})}}
function troopStep(dt){if(GUEST()){troopNet(dt);return}S.sendCd-=dt;for(let i=troops.length-1;i>=0;i--){const m=troops[i];
    if(m.hp<=0){m.fall+=dt*2.4;if(m.fall>3)troops.splice(i,1);continue}
    m.kick=Math.max(0,(m.kick||0)-dt*7);m.aim-=dt;if(!S.active)m.hp=Math.min(m.max,m.hp+m.max*.05*dt);
    const b=nearestFoe(m.x,m.z,8);let go=!b;
    if(b){const to=chest(b),d=Math.hypot(to.x-m.x,to.z-m.z);m.ry=Math.atan2(to.x-m.x,to.z-m.z);m.aim=.8;if((m.cd-=dt)<=0){m.cd=.5;{const e=to.clone();FX.shoot('tracer',{a:G_(m.x+Math.sin(m.ry)*.95,1.4,m.z+Math.cos(m.ry)*.95),to:()=>e,c:[.5,2.2,1.3],len:1.4,w:.045,hit:q=>FX.sparks(q,2,[.5,2,1.2],3,.06,.15)})}m.kick=1;fx.push({o:puff(G_(m.x+Math.sin(m.ry)*.95,1.4,m.z+Math.cos(m.ry)*.95),0xffd080,.5,.9,true),t:.05,mat:1});damage(b,(16+RK()*3.6)*(.1+drill())*armyMul()*aura(m.x,m.z),'tower')}}
    if(go){let tx,tz;if(m.i===m.way.length-1){[tx,tz]=toW(m.side,m.off*.8,12.5+YO);if(Math.hypot(tx-m.x,tz-m.z)<.5)m.i--}
      else if(m.i>0){const [ax,az]=m.way[m.i],[bx,bz]=m.way[m.i-1],hor=az===bz;tx=ax+(hor?0:m.off);tz=az+(hor?m.off:0);if(m.i===m.way.length-2||true){if(Math.hypot(tx-m.x,tz-m.z)<.5){m.i--}}}
      else{const [ax,az]=m.way[0],[bx,bz]=m.way[1],l=Math.hypot(bx-ax,bz-az),k=(5.5+m.lag)/l;tx=ax+(bx-ax)*k+(az===bz?0:m.off);tz=az+(bz-az)*k+(az===bz?m.off:0);if(Math.hypot(tx-m.x,tz-m.z)<.4)go=false}
      if(go){const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||1,v=Math.min(d,3.6*dt);m.x+=dx/d*v;m.z+=dz/d*v;m.ry+=wrap(Math.atan2(dx,dz)-m.ry)*Math.min(1,dt*9);m.t+=dt*7}}
    m.run+=((go?1:0)-m.run)*Math.min(1,dt*9)}}
function armyDraw(){{const h=hero.position,near=!S.active&&S.down<=0&&!S.up&&h.z>2.5&&Math.hypot(h.x,h.z-4.6)<3.4;S.bow=(S.bow||0)+((near?1:0)-(S.bow||0))*.07}const c=cam.position,hid=(x,z)=>S.aim&&Math.hypot(x-c.x,z-c.z)<1.5;army.begin();for(const m of squad)if(!hid(m.p.x,m.p.z))army.put(m.p.x,m.p.y,m.p.z,m.ry,m.t,m.run,m.aim>0,0,1.12,m.oath>0?clamp(Math.min((4.4-m.oath)*3,m.oath*2),0,1):0,m.kick);for(const m of troops)if(!hid(m.x,m.z))army.put(m.x,GY(m.x,m.z)+(m.hp>0?0:.12-Math.max(0,m.fall-1.6)*.4),m.z,m.ry,m.t,m.run,m.aim>0,Math.min(1,m.fall),1.12,0,m.kick||0);if(hq.lv>1&&(!hq.mat||hq.mat.opacity>.6)){for(const x of[-1.75,1.75])if(!hid(x,4.05))army.put(x,0,4.05,0,0,0,false,0,1.12,S.bow);if(hq.lv>4)for(const x of[-1.12,1.12])if(!hid(x,2.95))army.put(x,HQ.Y,2.95,0,0,0,false,0,1.12)}army.end()}

// ===== the throne room
const DECREES=[{i:'🪙',n:'Королевский налог',d:'Подданные несут монеты',f:()=>`+${90+S.wave*22} монет`,go(){const g=90+S.wave*22;S.gold+=g;S.earned+=g}},{i:'🥷',n:'Мобилизация',d:'Два отряда выступят бесплатно',f:()=>'2 отряда',go(){S.freeSquad+=2}},{i:'🔥',n:'Огонь изо всех орудий',d:'Все пушки сильнее всю волну',f:()=>'урон +35%',go(){S.decree='tower'}},{i:'🧱',n:'Приказ каменщикам',d:'Стены и ворота как новые',f:()=>'ремонт, база +3',go(){slots.forEach(q=>{if(q.lv)q.hp=q.max});S.lives+=3}},{i:'👁️',n:'Гнев короля',d:'Твой урон удвоен',f:()=>'60 секунд боя',go(){S.boost=Math.max(0,S.boost)+60}},{i:'🎁',n:'Дар тьмы',d:'Случайный бонус навсегда',f:()=>'1 бонус',go(){const t=gift();setTimeout(()=>banner(t),300)}}];
const goldCost=()=>Math.round(140*(1+.65*S.treasury)/5)*5,armCost=()=>Math.round(130*(1+.65*S.army)/5)*5;
const swordCost=()=>Math.round(160*(1+.6*S.sword)/5)*5;
// the dragon egg belongs to the player, not to one battle, and grows by the real clock
const EGGS=[{n:'Огненное',c:400,h:30},{n:'Ледяное',c:500,h:39},{n:'Теневое',c:650,h:48}];let nowShift=0,dragon=store('bk-dragon');const clock=()=>Date.now()+nowShift;
if(!dragon||!EGGS[dragon.k]||!dragon.t0)dragon=null;
const eggPart=()=>dragon?clamp((clock()-dragon.t0+(dragon.warm||0))/(EGGS[dragon.k].h*36e5),0,1):0;
const eggLeft=()=>{const m=Math.max(0,Math.ceil((1-eggPart())*EGGS[dragon.k].h*60)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d} д ${h} ч`:h?`${h} ч ${m%60} мин`:`${m} мин`};
const eggWord=p=>p>=1?'яйцо созрело, дракон готов проснуться':p>.75?'яйцо качается, внутри кто-то скребётся':p>.45?'по скорлупе пошли светящиеся трещины':p>.2?'внутри бьётся сердце':'яйцо спит в тепле лавы';
function buyEgg(i){if(!canRoom()||!S.room||dragon)return;const e=EGGS[i];if(S.gold<e.c){beep(120,.15,'square',.05);banner('Не хватает монет');return}spend(e.c,()=>{dragon={k:i,t0:clock(),warm:0};store('bk-dragon',dragon);shown='';sfx('dragon',.5,.8);beep(90,.9,'sine',.15,1.6);banner('Яйцо дракона в гнезде');say('egg',3,0);save()})}
const warmCap=()=>EGGS[dragon.k].h*36e5*.2,WARM=60;
function warmEgg(){if(!canRoom()||!S.room||!dragon||eggPart()>=1)return;if(S.warmW===S.wave||dragon.warm>=warmCap()||S.gold<WARM){beep(120,.15,'square',.05);return}spend(WARM,()=>{S.warmW=S.wave;dragon.warm=Math.min(warmCap(),(dragon.warm||0)+6e5);store('bk-dragon',dragon);shown='';sfx('dragon',.35,1.25);save()})}
function grab(i){if(!canRoom()||!S.room)return;const w=WEAPONS[i];if(!S.owned.includes(i)){if(S.gold<w.price){beep(120,.15,'square',.05);banner('Не хватает монет');return}spend(w.price,()=>{S.owned.push(i);coinSound(true);grab(i)});return}useWeapon(i);gun.visible=false;sfx('sword',.3,1.5);banner(w.n+' в руках');shown='';save()}
function forge(){if(GUEST()){S.spark=1;return orderable()&&rpc('forge')}if(!orderable())return;const c=swordCost();if(S.sword>=10||S.gold<c){beep(120,.15,'square',.05);return}S.gold-=c;S.sword++;shown='';for(let i=0;i<3;i++)setTimeout(()=>sfx('sword',.4,1.35),i*260)||0;S.spark=1;banner(`Меч короля: закалка ${S.sword}`);say('steel',2,20);save()}
let hidden=[],at='';const canRoom=()=>S.started&&!S.over&&!S.paused&&!S.choosing;
function enterRoom(){if(!canAct()||S.map)return;if(Math.hypot(hero.position.x,hero.position.z)>7.2)return;
  if(S.active&&ready())waveCleared();S.up=0;setAim(false);for(const q of slots)if(q.mat&&q.g){q.mat.opacity=1;q.mat.transparent=false;q.mat.depthWrite=true;q.mat.needsUpdate=true;twin(q);for(const o of q.g.children)o.visible=true}S.aimToggle=false;S.build=-1;$('hammer').classList.remove('sel');S.room=true;S.sit=false;S.slash=0;S.dash=0;S.dashGap=0;S.vk=0;gun.visible=false;hero.visible=true;S.back=hero.position.clone();S.backYaw=S.camYaw;S.backDist=S.dist;S.backPitch=S.camPitch;for(const m of squad)m.oath=0;
  const keep=new Set([cam,hero,room.g,...army.inst]);hidden=scene.children.filter(o=>o.visible&&!o.isLight&&!keep.has(o)&&o.type!=='Object3D');hidden.forEach(o=>o.visible=false);room.g.visible=true;roomLight(true);room.setEgg(dragon&&{k:dragon.k,p:eggPart()});
  hero.position.set(0,0,13.4);hero.rotation.y=Math.PI;S.camYaw=Math.PI;S.camPitch=.12;S.dist=6.2;S.zone='hall';scene.fog.near=20;scene.fog.far=78;scene.fog.color.set(0x12060a);shown='';document.body.classList.add('inroom');fade();sfx('door',.7,1,1)||(beep(90,1.1,'sine',.2,.6),beep(180,.9,'triangle',.06,.7,.15));banner(S.active?'Бой продолжается! Карта боя за троном':'ТРОННЫЙ ЗАЛ');S.tableV=false;S.tv=0;room.table.reset();say('room',2,15)}
const fade=()=>{$('fade').classList.remove('go');void $('fade').offsetWidth;$('fade').classList.add('go')};
function leaveRoom(){$('hint').style.removeProperty('bottom');S.room=S.sit=S.tableV=false;tellOff();hidden.forEach(o=>o.visible=true);hidden=[];room.g.visible=false;roomLight(false);if(S.back)hero.position.copy(S.back);S.camYaw=S.backYaw||0;S.camPitch=S.backPitch||.82;S.dist=S.backDist||13;hero.position.y=0;hx=hero.position.x;hz=hero.position.z;shown='';document.body.classList.remove('inroom');fade();sfx('door',.4,1.3,1)}
const door=()=>{if(S.room){if(canRoom())leaveRoom()}else enterRoom()};
function nextPose(){S.sitPose=((S.sitPose||0)+1)%3;S.poseT=0;shown='';sfx('sword',.05,.7,.3)}
function sit(){if(!canRoom()||!S.room||S.sit)return;S.sit=true;nextPose();S.sitT=1.5;hero.position.set(0,1.02,-12.98);hero.rotation.y=0;shown='';beep(70,.8,'sine',.2,.7);if(S.decreeW!==S.wave)say('decree',2,0)}
function decree(){S.decreeW=S.wave;S.offer=[...DECREES].sort(()=>Math.random()-.5).slice(0,3).map(d=>({...d,f:d.f()}));S.choosing=S.picking='decree';if(locked())document.exitPointerLock();$('levelup').dataset.kind='decree';$('lvtitle').textContent='Королевский указ';$('cards').innerHTML='';S.offer.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<u>${p.i}</u><b>${p.n}</b><span>${p.d}</span><i>${p.f}</i>`;b.onclick=()=>choose(i);b.insertAdjacentHTML('beforeend','<em class="hit"></em>');$('cards').appendChild(b)});$('levelup').style.display='flex';beep(330,.4,'triangle',.08,1.5)}
function invest(k){if(GUEST())return orderable()&&rpc('invest',k);if(!orderable())return;const c=k==='army'?armCost():goldCost();if(S[k]>=12||S.gold<c){beep(120,.15,'square',.05);return}S.gold-=c;S[k]++;shown='';coinSound(true);if(k==='treasury')say('coins',2,30);save()}
const FOG={steps:[0x140a08,20,70],tower:[0x0c0818,18,64],dun:[0x0a0f08,8,34],war:[0x140a08,18,70],hall:[0x12060a,20,78],arm:[0x140c08,16,60],cave:[0x1c0806,9,38]},fogC=new THREE.Color();
const DEEP=['war','steps','tower','dun'],GUARDS=[[4.7,-7,0],[-4.7,-7,0],[5.2,-1.6,1],[-5.2,-1.6,1],[5.2,3.6,1],[-5.2,3.6,1],[5.2,8.8,1],[-5.2,8.8,1],[5.2,13.4,1],[-5.2,13.4,1],[-10.9,-1.6,2],[-10.9,3.6,2],[-22.4,7.9,3],[20.4,-5.8,4],[20.4,7.8,4],[3.9,-29.3,5],[10.5,-29.3,5],[-19.2,-30.2,6],[-19.2,-24.8,6],[-6.4,-29.6,7],[-12,-30,7]];
function roomStep(dt){const h=hero.position;let ix=move.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iy=move.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);const len=FROZE()?0:Math.min(1,Math.hypot(ix,iy));let sp=0;
  if(S.tableV){if(len>.3){S.tableV=false;shown=''}else{hero.rotation.y+=wrap(Math.atan2(7.2-h.x,-25.2-h.z)-hero.rotation.y)*Math.min(1,dt*6)}}
  if(S.sit){S.poseT=(S.poseT||0)+dt;if(S.poseT>17)nextPose();if(S.sitT>0&&(S.sitT-=dt)<=0&&S.decreeW!==S.wave){decree();return}if(len>.3&&S.sitT<=0){S.sit=false;h.set(0,1.3,-11.5);S.camYaw=Math.PI;S.ct=null;shown=''}}
  else if(!S.tableV){if(len>.12){const dir=S.camYaw+Math.atan2(-ix,-iy);if((keys.ShiftLeft||keys.ShiftRight||S.wantDash)&&S.dash<=0&&S.dashGap<=0&&len>.3){S.dash=S.dashAll=.36;S.dashDir=dir;sfx('sword',.12,.5,.1)}S.wantDash=false;S.pace=S.dash>0?5+15*(S.dash/S.dashAll):(S.pace||0)+(3.8*len-(S.pace||0))*Math.min(1,dt*8);sp=S.pace;const nx=h.x+Math.sin(dir)*sp*dt,nz=h.z+Math.cos(dir)*sp*dt;if(room.free(nx,nz)){h.x=nx;h.z=nz}else if(room.free(nx,h.z))h.x=nx;else if(room.free(h.x,nz))h.z=nz;else for(const q of[.7,-.7,1.3,-1.3]){const ax=h.x+Math.sin(dir+q)*sp*.6*dt,az=h.z+Math.cos(dir+q)*sp*.6*dt;if(room.free(ax,az)){h.x=ax;h.z=az;break}}if(S.slash<=0)hero.rotation.y+=wrap(dir-hero.rotation.y)*Math.min(1,dt*10)}
    h.y+=(room.floorY(h.x,h.z)-h.y)*Math.min(1,dt*14)}
  if(S.active||NET.on){inWorld(()=>{baseStep(dt);trapStep(dt);squadStep(dt);troopStep(dt);battle(dt)});if(!S.started||S.choosing&&!NET.on)return;if(GUEST()){}else if(S.lives<=0){finish(false);return}else if(S.wave>=WAVES&&!S.endless&&!S.queue.length&&!zombies.length&&!S.active){finish(true);return}}
  const z=room.zone(h.x,h.z);if(z!==S.zone){if(z==='war'&&!S.met){S.met=1;tell(true)}if(z==='dun'){room.setCaps(S.cap,cageModel);sfx('chain',.35,.9,4)}if(z==='steps')room.trophies.forEach((q,i)=>q.visible=S.troph.includes(i));if(z==='tower'){room.setRunes(S.rune);sfx('rune',.18,.8,6)}S.zone=z;banner({steps:'ЗАЛ ЛЕСТНИЦ',tower:'БАШНЯ РУН',dun:'ТЕМНИЦА',war:'ШТАБ КОРОЛЯ',hall:'ТРОННЫЙ ЗАЛ',arm:'ЗАЛ ОРУЖИЯ',cave:'КАТАКОМБЫ'}[z]);if(z==='cave'&&dragon){sfx('dragon',.45,.85,5);if(eggPart()>=1)say('wake',2,60)}}
  const k=Math.min(1,dt*2.5);hallMood(z,k);scene.fog.color.lerp(fogC.set(FOG[z][0]),k);scene.fog.near+=(FOG[z][1]-scene.fog.near)*k;scene.fog.far+=(FOG[z][2]-scene.fog.far)*k;
  slashStep(dt);S.dashGap-=dt;if(S.dash>0&&(S.dash-=dt)<=0)S.dashGap=.3;animate(dt,sp,false);if(dragon&&(S.eggT=(S.eggT||0)-dt)<=0){S.eggT=1;room.setEgg({k:dragon.k,p:eggPart()})}room.tick(dt,h,S.owned);if(z==='war'||z==='hall'&&h.z<-14)room.table.tick(tableData(),dt,performance.now()/1000);tellStep(dt);
  if(z==='cave'&&dragon&&room.beat>.9&&!S.beatOn){S.beatOn=true;const n=clamp(1-Math.hypot(h.x-NEST[0],h.z-NEST[2])/11,0,1);beep(58,.16,'sine',.5*n,.6);beep(48,.2,'sine',.4*n,.6,.17)}else if(!(room.beat>.3))S.beatOn=false;
  // guards turn their heads to the king; those he passes kneel
  army.begin();for(const [x,gz,m] of GUARDS){if(m>4?!(m===5?z==='war'||z==='hall'&&h.z<-14:m===6?z==='dun'||z==='steps'&&h.x<-9:z==='steps'||z==='hall'&&h.z<-14):m===4?z!=='cave':DEEP.includes(z)&&gz>-9||m>1&&z==='cave')continue;const d=Math.hypot(h.x-x,h.z-gz),kn=m<2&&!S.sit?clamp((3.1-d)*1.6,0,1):0,look=m===1?-Math.sign(x)*Math.PI/2:m===2?-Math.PI/2:m===3?.6:m===4?(gz<0?.9:2.2):m===6?Math.PI/2:0;army.put(x,m===4?-4:m===6?-4.8:0,gz,look+(d<5&&m<3?clamp(wrap(Math.atan2(h.x-x,h.z-gz)-look),-.6,.6)*.6:0),0,0,false,0,1.12,kn,0)}army.end();
  if(S.sit){const t=performance.now()/1000,e=Math.sin(t*.22),p=[V(e*2.2,2.3,-7.3),V(2.9+e*.7,2.7,-9),V(-2.6+e*.7,3.5,-8.7)][S.sitPose||0];cam.position.lerp(p,Math.min(1,dt*2));S.lk=S.lk||V(0,2.9,-13.4);S.lk.lerp(V(0,[3,3.05,2.9][S.sitPose||0],-13.3),Math.min(1,dt*3));cam.lookAt(S.lk)}
  else{const sh=S.shoulder=(S.shoulder||0)+((at==='egg'?1.25:at.startsWith('gun')?.7:0)-(S.shoulder||0))*Math.min(1,dt*4),t=V(h.x-Math.cos(S.camYaw)*sh,h.y+2,h.z+Math.sin(S.camYaw)*sh),d=dirOf(S.camYaw,-S.camPitch);let l=.3;while(l<(at==='egg'?Math.min(S.dist,4.1):S.dist)&&room.inside(t.x-d.x*(l+.15),t.y-d.y*(l+.15),t.z-d.z*(l+.15)))l+=.15;S.camL=l<(S.camL||9)?l:S.camL+(l-S.camL)*Math.min(1,dt*5);cam.position.copy(t).addScaledVector(d,-S.camL);hero.visible=S.camL>1.1;cam.lookAt(t);
    // leaning over the table: the whole field at a glance
    S.tv=clamp((S.tv||0)+(S.tableV?dt*1.7:-dt*2.4),0,1);if(S.tv>0){const e=S.tv*S.tv*(3-2*S.tv),q0=cam.quaternion.clone(),tall=Math.max(1,1.25/cam.aspect);cam.position.lerp(V(7.2,1.1+3.75*Math.min(1.12,tall),-25.2+3.15*Math.min(1.25,tall)),e);cam.lookAt(7.2,1.1,-24.95);const q1=cam.quaternion.clone();cam.quaternion.copy(q0).slerp(q1,e);hero.visible=hero.visible&&e<.5}}
  cam.updateMatrixWorld();set('ess',S.ess);set('gold',S.gold);set('lives',S.lives);set('lv',S.level);set('wn',S.endless?S.wave+' ∞':S.wave+'/'+WAVES);set('score',S.score);set('quest','');roomPanel()}
function spotAt(){if(S.sit)return'sit';const h=hero.position,near=([x,z,r])=>Math.hypot(h.x-x,h.z-z)<r;for(const k of['advisor','table','throne','gold','exit','forge','arms','egg'])if(near(ROOM[k]))return k;for(const k of['rune','eye','brew','troph'])if(near(ROOM[k])&&Math.abs(h.y-{rune:4.8,eye:4.8,brew:-4.8,troph:0}[k])<1.2)return k;if(h.y<-3){const c=ROOM.cells.findIndex(([x,z])=>Math.hypot(h.x-x,h.z-z)<1.9);if(c>=0)return'cell'+c}const i=ROOM.guns.findIndex(near);return i<0?'':'gun'+i}
function roomPanel(){at=spotAt();const gi=at.startsWith('gun')?+at[3]:-1,W=WEAPONS[gi],p=eggPart();
  set('hint',gi>=0?`${W.n}: ${W.d||'быстрый и точный'}`:{sit:S.decreeW===S.wave?'Указ на эту волну уже издан. Шагни, чтобы встать':'Король на троне',throne:'Трон тёмного короля. За ним два хода: справа штаб, слева башня и темница',table:tableNote(),advisor:'Вельгар, советник короля. Видит то, что ты мог упустить',gold:`Казна: ${S.treasury?`+${S.treasury*(22+(S.wave+1)*2)} 🪙 за волну`:'пока пуста'}`,arms:`Доспехи войска: +${S.army*25}% урона и здоровья`,forge:`Меч короля: урон +${S.sword*25}%`,rune:`Алтарь рун. Эссенция: ${S.ess} 🔮`,eye:at==='eye'&&eyeNote(),brew:S.brew?`В котле готово: ${BREWS.find(q=>q.k===S.brew).n}. Выпьешь в начале волны`:`Котёл пуст. Зелье действует всю следующую волну. Эссенция: ${S.ess} 🔮`,troph:`Трофеи: ${S.troph.length} из 6. Весь урон +${S.troph.length*4}%${S.troph.length?` (${S.troph.map(i=>BOSS[i].n).join(', ')})`:'. Победи великана, и его голова повиснет здесь'}`,...Object.fromEntries(ROOM.cells.map((_,i)=>['cell'+i,S.cap[i]?`${capName(S.cap[i])}. ${S.know[S.cap[i].t]?`Урон по таким уже +${15*S.know[S.cap[i].t]}%`:'Слабость таких врагов ещё не известна'}`:'Пустая камера. Пленных берут мечом, выпадом и клинками'])),exit:'Выход во двор',egg:dragon?`${EGGS[dragon.k].n} яйцо, ${Math.floor(p*100)}%: ${eggWord(p)}${p<1?`. Осталось ${eggLeft()}`:''}`:'Пустое гнездо. Яйцо растёт 1–2 настоящих дня, даже когда игра закрыта'}[at]||{steps:'Вверх: башня рун и звёзд. Вниз: темница и котёл',tower:'Алтарь рун в центре, звёздное око у окна',dun:`Пленники: ${S.cap.length} из ${CAPS}. Котёл в конце коридора`,war:'Штаб короля: карта боя и советник',hall:S.active||NET.on?'Бой идёт без тебя! Карта боя в штабе за троном':'Время остановлено. Слева зал оружия, справа катакомбы, за троном два хода: справа штаб, слева башня и темница',arm:'Оружие на постаментах, доспехи у стены, кузница в углу',cave:dragon?'Гнездо дракона за мостом':'Пройди по мосту к гнезду дракона'}[S.zone]);
  if(S.ropen!==at)S.ropen=null;const fold=touch&&!S.ropen&&at&&at!=='sit'&&at!=='exit';if(fold)set('hint','');
  const RC=repairCost(),WK=at==='table'?weakSide():null,UC=WK===null?0:sideCost(WK);const key=['r',fold,at,S.ess,S.rune.join(),S.brew,S.fate,S.cap.length,S.thr,JSON.stringify(S.know),S.tableV,S.active,S.sitPose,S.sendCd<=0,S.gold>=troopCost(),troopCost(),S.charge>=100,RC,S.gold>=RC,WK,UC,S.gold>=UC,S.gold>=goldCost(),S.gold>=armCost(),S.gold>=swordCost(),gi>=0&&S.gold>=W.price,S.weapon,S.owned.length,S.treasury,S.army,S.sword,S.decreeW===S.wave,at==='egg'&&[!!dragon,Math.floor(p*100),S.warmW===S.wave,...EGGS.map(e=>S.gold>=e.c)]].join();if(key===shown)return;shown=key;const el=$('panel');el.innerHTML='';
  const btn=(html,cls,fn)=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.addEventListener('pointerdown',e=>{e.preventDefault();wake();fn()});el.appendChild(b)};
  if(fold)btn(`<b>${gi>=0?W.n:({throne:'Трон',table:'Стол битвы',advisor:'Советник',gold:'Казна',arms:'Войско',forge:'Кузница',egg:'Гнездо дракона',rune:'Алтарь рун',eye:'Око судьбы',brew:'Зелья',troph:'Трофеи'}[at]||'Темница')}</b><small>нажми, чтобы открыть</small>`,'wide fort',()=>{S.ropen=at;shown=''});
  else{
  if(at==='throne')btn(`<b>Сесть на трон</b><small>${S.decreeW===S.wave?'указ уже издан':'издать указ'}</small><em>K</em>`,'wide fort',sit);
  if(at==='sit')btn(`<b>Сменить позу</b><small>${['меч перед собой','властный отдых','суд короля'][S.sitPose||0]}</small><em>K</em>`,'wide fort',nextPose);
  if(at==='rune')RUNES.forEach((q,i)=>{const l=S.rune[i];btn(`<b>${q.n} ${l||''}</b><small>${q.d}</small>${l>=5?'предел':'🔮'+runeCost(i)}<em>${i+1}</em>`,'wide door '+(l>=5||S.ess<runeCost(i)?'off':''),()=>carve(i))});
  if(at==='brew')BREWS.forEach((q,i)=>btn(`<b>${q.n}</b><small>${q.d}</small>🔮2<em>${i+1}</em>`,'wide fort '+(S.brew||S.ess<2?'off':''),()=>brew(i)));
  if(at==='eye')btn(`<b>Изменить судьбу</b><small>${fateName(nextFate())}</small>🔮1<em>K</em>`,'wide door '+(S.ess<1||(S.wave+1)%5===0?'off':''),fate);
  if(at.startsWith('cell')){const q=S.cap[+at[4]];if(q){const kn=S.know[q.t]||0,b=q.t==='boss';btn(`<b>Допросить</b><small>${kn>=3?'всё уже известно':'урон по таким +15% навсегда'}</small><em>K</em>`,'wide fort '+(kn>=3?'off':''),()=>captive('know'));btn(`<b>Обратить</b><small>${S.thr>=8?'строй полон':`+${b?2:1} к вечной страже, уже ${S.thr}`}</small><em>J</em>`,'wide fort '+(S.thr>=8?'off':''),()=>captive('turn'));btn(`<b>Отдать котлу</b><small>+${b?5:2} 🔮 эссенции</small><em>L</em>`,'wide door',()=>captive('melt'))}}
  if(at==='advisor')btn('<b>Спросить совета</b><small>что улучшить сейчас</small><em>K</em>','wide door',()=>tell());
  if(at==='table'){btn(`<b>${S.tableV?'Отойти':'Изучить карту'}</b><small>${S.tableV?'от стола':'склониться над столом'}</small><em>K</em>`,'wide fort',lean);
    btn(`<b>Отряд в бой</b><small>4 ниндзя навстречу врагу</small>${troopCost()?'🪙'+troopCost():'бесплатно'}<em>6</em>`,'wide door '+(S.sendCd>0||S.gold<troopCost()?'off':''),()=>sendSquad());
    if(S.active)btn(`<b>Ядерная стрела</b><small>по самой большой толпе</small>${Math.round(S.charge)}%<em>F</em>`,'wide door '+(S.charge<100?'off':''),()=>inWorld(airstrike));
    if(RC)btn(`<b>Ремонт всего</b><small>стены и ворота</small>🪙${RC}<em>L</em>`,'wide fort '+(S.gold<RC?'off':''),repairAll);
    if(UC)btn(`<b>Усилить ${['север','восток','юг','запад'][WK]}</b><small>самая слабая сторона</small>🪙${UC}<em>J</em>`,'wide fort '+(S.gold<UC?'off':''),()=>strengthen(WK))}
  if(at==='gold')btn(`<b>Вложить в казну</b><small>доход каждую волну</small>🪙${goldCost()}<em>K</em>`,'wide fort '+(S.gold<goldCost()?'off':''),()=>invest('treasury'));
  if(at==='arms')btn(`<b>Вооружить войско</b><small>+25% всем ниндзя</small>🪙${armCost()}<em>K</em>`,'wide fort '+(S.gold<armCost()?'off':''),()=>invest('army'));
  if(at==='forge')btn(`<b>Закалить меч</b><small>${S.sword>=10?'предел':'урон +25%, взмах шире'}</small>🪙${swordCost()}<em>K</em>`,'wide fort '+(S.sword>=10||S.gold<swordCost()?'off':''),forge);
  if(gi>=0){const own=S.owned.includes(gi);btn(`<b>${own?S.weapon===gi?'В руках':'Взять':'Купить'}</b><small>${W.n}</small>${own?'✔':'🪙'+W.price}<em>K</em>`,'wide fort '+(own?S.weapon===gi?'off':'':S.gold<W.price?'off':''),()=>grab(gi))}
  if(at==='egg'){if(!dragon)EGGS.forEach((e,i)=>btn(`<b>${e.n} яйцо</b><small>растёт ${e.h} ч</small>🪙${e.c}<em>${i+1}</em>`,'wide door '+(S.gold<e.c?'off':''),()=>buyEgg(i)));
    else if(p<1){const full=dragon.warm>=warmCap();btn(`<b>Согреть яйцо</b><small>${full?'теплее нельзя':S.warmW===S.wave?'снова после волны':'на 10 минут быстрее'}</small>🪙${WARM}<em>K</em>`,'wide fort '+(full||S.warmW===S.wave||S.gold<WARM?'off':''),warmEgg)}}
  }btn('<b>Выйти</b><small>во двор</small><em>O</em>','fort',door);if(touch)document.body.style.setProperty('--ph',el.offsetHeight+'px');$('hint').style.setProperty('bottom',Math.round(innerHeight-el.getBoundingClientRect().top+8)+'px','important')}
// ===== the tower and the dungeon
const RUNES=[{n:'Руна стали',d:'удар по земле шире и чаще, меч +12%'},{n:'Руна пламени',d:'ядерная стрела шире, копится на 20% быстрее'},{n:'Руна стражи',d:'стены и ворота жгут тех, кто их ломает'}],runeCost=i=>2+S.rune[i]*2;
const BREWS=[{k:'blood',n:'Кровь великана',d:'твой урон ×1.5 и быстрое лечение'},{k:'frost',n:'Ледяной туман',d:'все враги на 28% медленнее'},{k:'gold',n:'Золотая желчь',d:'монет в полтора раза больше'}];
const FATES=[null,'blood','bighead','fog','calm'],fateName=k=>({null:'как решат звёзды',blood:'кровавая луна: монеты ×2',bighead:'большеголовые: лёгкие цели',fog:'туман',calm:'тихая ночь без событий'})[k],nextFate=()=>FATES[(FATES.indexOf(S.fate)+1)%FATES.length];
const bad=()=>{beep(120,.15,'square',.05)},capName=q=>q.t==='boss'?`Пленник: ${BOSS[q.k].n}`:`Пленник: ${TYPES[q.t].n.toLowerCase()}`;
function carve(i){if(GUEST())return orderable()&&rpc('carve',i);if(!orderable()||S.rune[i]>=5||S.ess<runeCost(i))return bad();S.ess-=runeCost(i);S.rune[i]++;room.setRunes(S.rune);sfx('rune',.7,1,.2);shown='';banner(`${RUNES[i].n}: ступень ${S.rune[i]}`);save()}
function brew(i){if(GUEST())return orderable()&&rpc('brew',i);if(!orderable()||S.brew||S.ess<2)return bad();S.ess-=2;S.brew=BREWS[i].k;sfx('rune',.6,.75,.2);shown='';banner(`${BREWS[i].n}: зелье готово`);save()}
function fate(){if(GUEST())return orderable()&&rpc('fate');if(!orderable()||S.ess<1||(S.wave+1)%5===0)return bad();S.ess--;S.fate=nextFate();sfx('rune',.4,1.3,.2);shown='';banner(`Судьба волны ${S.wave+1}: ${fateName(S.fate)}`);save()}
function captive(how){if(GUEST())return orderable()&&rpc('captive',how);const i=+(ACT?CTX.at:at)[4],q=S.cap[i];if(!orderable()||!q)return bad();const b=q.t==='boss';if(how==='know'){if((S.know[q.t]||0)>=3)return bad();S.know[q.t]=(S.know[q.t]||0)+1;banner(`Слабость найдена: ${TYPES[q.t].n.toLowerCase()}, урон +${15*S.know[q.t]}%`)}else if(how==='turn'){if(S.thr>=8)return bad();S.thr=Math.min(8,S.thr+(b?2:1));banner(`Вечная стража: ${S.thr}. Она выходит каждую волну бесплатно`)}else{S.ess+=b?5:2;banner(`Котёл принял дар: +${b?5:2} 🔮`)}
  S.cap.splice(i,1);sfx(how==='melt'?'rune':'chain',.6,1,.1);room.setCaps(S.cap,cageModel);shown='';save()}
const orderable=()=>ACT>0||S.room&&canRoom();
function cageModel(n){const T=TYPES[n.t],m=zombieModel(n.t,T,false);if(n.t==='boss'){m.own[1].color.set(BOSS[n.k].c);if(BOSS[n.k].c2)m.own[0].color.set(BOSS[n.k].c2)}m.g.scale.setScalar(Math.min(1.75,T.size*1.05));cages.push({m,b:m.b,own:m.own,g:new THREE.Object3D(),type:n.t,T,hp:1,max:1,hit:0,fk:0,hitCd:1});return m}
function eyeNote(){const l=[];for(let d=1;d<=3;d++){const w=S.wave+d;if(w>WAVES&&!S.endless)break;const c={};for(const t of plan(w))c[t]=(c[t]||0)+1;l.push(`Волна ${w}: ${w%5===0?BOSS[(w/5-1)%BOSS.length].n+', ':''}${Object.entries(c).filter(([t])=>t!=='boss'&&t!=='gold').sort((a,b)=>b[1]-a[1]).slice(0,4).map(([t,n])=>`${TYPES[t].n.toLowerCase()} ${n}`).join(', ')}`)}return l.join('<br>')+(S.fate?`<br>Судьба: ${fateName(S.fate)}`:'')}
const lean=()=>{S.tableV=!S.tableV;$('adv').classList.toggle('top',S.tableV);shown='';beep(S.tableV?260:200,.12,'triangle',.05,1.4)};
// ===== the war room: orders from the table and the adviser who really looks at the base
const repairCost=()=>slots.reduce((a,q)=>a+(q.lv&&q.side!==undefined&&q.hp<q.max*.99?fixCost(q):0),0);
function repairAll(){if(GUEST())return rpc('repairAll');const c=repairCost();if(!c||S.gold<c){beep(120,.15,'square',.05);return}S.gold-=c;for(const q of slots)if(q.lv)q.hp=q.max;shown='';coinSound();banner('Стены и ворота как новые');save()}
function strengthen(s){if(GUEST())return rpc('strengthen',s);const l=sideParts(s),c=sideCost(s);if(!l.length||S.gold<c){beep(120,.15,'square',.05);return}inWorld(()=>l.forEach(p=>raise(p)));shown='';banner(`Сторона ${SG[s]}: ${lvn(sides[s].gate.lv)}`);if(!S.active)save()}
const openSides=()=>ORDER.slice(0,S.sides);
// how much fire covers each open road
function fireOn(s){const w=routes()[s];let sum=0,n=0;for(let i=1;i<w.length;i++){const [ax,az]=w[i-1],[bx,bz]=w[i],l=Math.hypot(bx-ax,bz-az);for(let d=0;d<l;d+=2){const x=ax+(bx-ax)*d/l,z=az+(bz-az)*d/l;if(Math.max(Math.abs(x),Math.abs(z))<YD)continue;n++;for(const p of pads){const t=p.tower,K=KINDS[t.k];if(p.slot&&p.slot.hp<=0)continue;if(Math.hypot(p.x-x,p.z-z)<=range(t.k,t.lv,p.high))sum+=K.dmg*K.lv[t.lv-1].m/K.rate*(1+.2*(t.star||0))*(t.mod?1.5:1)}}}return sum/Math.max(1,n)}
function weakSide(){let b=null,bs=1e9;for(const s of openSides()){const q=sides[s],m=Math.min(q.gate.hp>0?q.gate.lv:0,q.L.hp>0?q.L.lv:0,q.R.hp>0?q.R.lv:0),v=(fireOn(s)+6)*(1+m*.35);if(v<bs){bs=v;b=s}}return b}
// far things of the island battle are drawn closer on the table of war
const sq=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z)),f=m<=22?1:(22+(m-22)*.19)/m;return[x*f,z*f]},near2=z=>{const p=z.g.position,[x,w]=sq(p.x,p.z);return Object.create(z,{g:{value:{position:{x,y:p.y-GY(p.x,p.z),z:w},rotation:z.g.rotation,scale:z.g.scale}}})};
let tdT=0,tdW=null;function tableData(){if(SITE){const d=tableData0();return{...d,sq,gy:GY,zombies:zombies.map(near2),troops:troops.map(m=>{const[x,z]=sq(m.x,m.z);return Object.create(m,{x:{value:x},z:{value:z}})}),routes:d.routes.map(w=>w.map(([x,z])=>sq(x,z)))}}return tableData0()}function tableData0(){const n=performance.now();if(n-tdT>900||n<tdT){tdT=n;tdW=S.sides>1||S.wave?weakSide():null}return{S,mapId,mapGroup,slots,hq,pads,traps,barrels,zombies,troops,squad,routes:routes(),open:openSides(),TYPES,weak:tdW,next:()=>S.nx&&S.nxW===S.wave?S.nx:(S.nxW=S.wave,S.nx=plan(S.wave+1))}}
function tableNote(){const z=zombies.filter(q=>!q.dead);if(!z.length)return S.wave>=WAVES&&!S.endless?'Поле чисто':`Красные тени: так пойдёт волна ${S.wave+1}. ${preview()}`;const by=openSides().map(s=>[s,z.filter(q=>q.side===s).length]).filter(q=>q[1]);return `Волна ${S.wave}, врагов в поле ${z.length}${S.queue.length?`, ещё идут ${S.queue.length}`:''}: ${by.map(([s,n])=>`${SN[s].toLowerCase()} ${n}`).join(', ')}`}
// real advice, the most urgent first: [weight, text, voice]
function advice(){const l=[],add=(w,t,v)=>l.push([w,t,v]),NW=S.wave+1,open=openSides(),side=s=>SG[s],kinds=k=>pads.filter(p=>p.tower.k===k).length,W=plan(NW),cnt=t=>W.filter(q=>q===t).length,on=s=>['На севере','На востоке','На юге','На западе'][s];
  const live=zombies.filter(z=>!z.dead);if(live.length){const by=open.map(s=>[live.filter(z=>z.side===s).length,s]).sort((a,b)=>b[0]-a[0])[0];add(97,`Больше всего врагов идёт с ${side(by[1])}: ${by[0]}. ${S.charge>=100?'Ядерная стрела готова, бейте по ним!':S.sendCd<=0&&S.gold>=troopCost()?`Отправьте отряд, он стоит ${troopCost()||'ноль'} монет.`:'Держите ворота и чините стены.'}`,'battle');const inn=live.filter(z=>z.in).length;if(inn)add(99,`Во двор прорвались: ${inn}. Возвращайтесь и защищайте замок сами!`,'battle')}
  for(const s of open){const q=sides[s],m=[];if(q.gate.hp<=0)m.push('ворот');if(q.L.hp<=0||q.R.hp<=0)m.push(q.L.hp<=0&&q.R.hp<=0?'обеих стен':'одной стены');if(m.length)add(95-open.indexOf(s),`${on(s)} нет ${m.join(' и ')}. Враг войдёт прямо в эту дыру.`,'hole');else{const f=Math.min(q.gate.hp/q.gate.max,q.L.hp/q.L.max,q.R.hp/q.R.max);if(f<.6)add(88,`${on(s)} укрепления держатся на ${Math.round(f*100)}%. Ремонт всего обойдётся в ${repairCost()} монет.`,'walls');const lv=Math.min(q.gate.lv,q.L.lv,q.R.lv),need=Math.min(9,1+Math.floor(NW/5));if(lv<need)add(58+need-lv,`${on(s)} всё ещё ${lvn(lv)}. К волне ${NW} я бы укрепил сторону: ${sideCost(s)} монет.`,'walls')}}
  const next=[1,2,3].find(d=>sidesAt(S.wave+d)>S.sides);if(next&&S.sides<4){const s=ORDER[S.sides],q=sides[s];if(!q.gate.lv||!q.L.lv||!q.R.lv||fireOn(s)<4)add(next<2?90:72,`С волны ${S.wave+next} пойдут и с ${side(s)}. Поставьте там ворота, стены и хотя бы две пушки.`,'road')}
  if(cnt('boss')){const b=BOSS[Math.max(0,Math.round(NW/5)-1)%BOSS.length];add(84,`Волна ${NW} ведёт великана: ${b.n}. Он умеет: ${b.s}. ${kinds(4)<2?'Снайперы пробьют его лучше всех.':'Снайперы у вас есть, усильте их.'}`,'boss')}else{const d=5-S.wave%5;if(d<=2)add(50,`Через ${d===1?'одну волну':'две волны'} придёт великан. Копите на снайперов и берегите ядерную стрелу.`,'boss')}
  if(cnt('flyer')&&NW<14)add(66,`В волне ${NW} летуны: ${cnt('flyer')}. Они летят прямо к замку мимо стен, поставьте пушки у самого двора.`,'air');
  if(cnt('bomber')&&NW<9)add(52,`Подрывники, ${cnt('bomber')} штук, разносят стены. Ставьте забор на их пути, пусть взрываются там.`,'walls');
  const needG=Math.min(24,3+Math.floor(NW*.9));if(pads.length<needG)add(80-Math.min(20,pads.length*2),`У вас ${pads.length} пушек, а к волне ${NW} нужно около ${needG}.${mounts.some(m=>m.slot.hp>0&&open.includes(m.slot.side)&&!taken(m))?' На стенах есть свободные места, оттуда бьют на 30% дальше.':''}`,'guns');
  if(open.length>1){const s=weakSide(),a=open.map(fireOn),mx=Math.max(...a);if(fireOn(s)<mx*.55)add(78,`Слабее всего прикрыт ${['север','восток','юг','запад'][s]}: огня там ${Math.round(fireOn(s)/Math.max(1,mx)*100)}% от сильнейшей стороны. Следующую пушку ставьте туда.`,'weak')}
  if(pads.length>4&&!kinds(2))add(64,'У вас нет ни одной ледяной пушки. Замедленный враг стоит под огнём вдвое дольше.','slow');
  if(pads.length>5){const low=pads.filter(p=>!p.tower.mod),old=low.length/pads.length;if(NW>7&&old>.6)add(62,`${low.length} из ${pads.length} пушек не доведены до конца. Одна пушка с модификацией бьёт как ${Math.round(KINDS[0].lv[3].m)} новых.`,'upg');const lone=pads.filter(p=>!p.link).length;if(lone>pads.length*.6)add(44,`${lone} пушек стоят поодиночке. Разные пушки рядом усиливают друг друга до 30%.`,'upg')}
  if(squad.length<Math.min(10,1+Math.floor(NW/3)))add(56,`На стенах ${squad.length?`только ${squad.length}`:'нет ни одного'} из 10 воинов. Следующий стоит ${squadCost()} монет.`,'men');
  if(S.gold>450+NW*25)add(70,`В казне лежит ${S.gold} монет. ${hq.lv<5?`Замок можно улучшить за ${slotCost(hq)}: он стреляет сам и даёт прочность.`:'Усильте пушки или закалите меч.'}`,'gold');
  if(S.decreeW!==S.wave)add(60,'Указ на эту волну ещё не издан. Он бесплатный, просто сядьте на трон.','decree');
  if(S.treasury<3&&NW<16&&S.gold>=goldCost())add(48,`Вложите ${goldCost()} монет в казну: она платит каждую волну до самого конца.`,'gold');
  if(cnt('shield'))add(63,`Идут щитоносцы: ${cnt('shield')}. Щит держит пули спереди. Ставьте пушку, Теслу или бейте сзади.`,'guns');if(cnt('ghost'))add(64,`Идут призраки: ${cnt('ghost')}. Пули их почти не берут. Нужны Тесла, мороз или ваш меч.`,'guns');if(cnt('skel'))add(55,`Лучников-скелетов: ${cnt('skel')}. Они бьют по стенам издалека, рассыпаются от взрыва.`,'walls');
  if(S.cap.length)add(S.cap.length>=CAPS?76:57,`В темнице ${S.cap.length} из ${CAPS} пленников. Допросите их, обратите в стражу или отдайте котлу.`,'men');if(S.ess>=2)add(61,`У вас ${S.ess} эссенции. Хватит на руну в башне или на зелье в темнице.`,'upg');
  if(!dragon&&S.gold>900)add(40,'Гнездо в катакомбах пустует. Драконье яйцо растёт, даже когда вы спите.','gold');
  if(S.sword<Math.floor(NW/5))add(42,`${S.sword?`Ваш меч закалён только ${S.sword} раз.`:"Ваш меч ещё ни разу не закаляли."} В кузнице каждый удар станет на 25% сильнее.`,'upg');
  if(!l.length)add(1,'Я не вижу слабых мест. Такую оборону строят короли.','good');return l.sort((a,b)=>b[0]-a[0])}
let told=[],tellT=0;function tell(first){const L=advice(),q=L.find(a=>!told.includes(a[1]))||(told=[],L[0]);told.push(q[1]);const n=L.length;showTip(first?`Мой король. ${q[1]}`:q[1],Math.max(5,q[1].length*.075),n>1&&n-told.length>0?`Есть ещё советов: ${Math.max(0,n-told.length)}`:'');room.talk=Math.min(6,1.5+q[1].length*.04);if(first)say('v_hi',3,0);else say('v_'+q[2],3,0);shown=''}
function showTip(text,sec,more=''){$('adv').innerHTML=`<b>Вельгар, советник</b>${text}${more?`<small>${more}</small>`:''}`;$('adv').className='on'+(S.tableV?' top':'');tellT=sec}
function tellStep(dt){if(tellT>0&&(tellT-=dt)<=0)tellOff()}function tellOff(){tellT=0;$('adv').classList.remove('on')}
const roomKey=()=>{const a=spotAt();if(a==='sit')nextPose();else if(a==='eye')fate();else if(a.startsWith('cell'))captive('know');else if(a==='advisor')tell();else if(a==='table')lean();else if(a==='throne')sit();else if(a==='gold')invest('treasury');else if(a==='arms')invest('army');else if(a==='forge')forge();else if(a==='egg')dragon?warmEgg():0;else if(a.startsWith('gun'))grab(+a[3])};

// ===== contracts: an optional risk for the next wave
const CONTRACTS=[{i:'💰',n:'Жадность',d:'Враги на 40% крепче',f:'монеты ×1.8',hp:1.4,pay:1.8},{i:'🧟',n:'Орда',d:'Врагов в полтора раза больше',f:'+1 бонус',mult:1.5,gift:1},{i:'💨',n:'Спринт',d:'Враги на 30% быстрее',f:'монеты ×1.5',sp:1.3,pay:1.5},{i:'☠️',n:'Элита',d:'Крепче на 80% и быстрее на 15%',f:'2 случайных бонуса',hp:1.8,sp:1.15,gift:2},{i:'🕊️',n:'Спокойно',d:'Обычная волна',f:'+60 монет сейчас',cash:60}];
function contract(){const l=CONTRACTS.slice(0,4).sort(()=>Math.random()-.5).slice(0,2);S.offer=[...l,CONTRACTS[4]];S.choosing=S.picking=true;setAim(false);fireHeld=false;if(locked())document.exitPointerLock();$('levelup').dataset.kind='contract';$('lvtitle').textContent=`Контракт на волну ${S.wave+1}`;$('cards').innerHTML='';
  S.offer.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<u>${p.i}</u><b>${p.n}</b><span>${p.d}</span><i>${p.f}</i>`;b.onclick=()=>choose(i);b.insertAdjacentHTML('beforeend','<em class="hit"></em>');$('cards').appendChild(b)});$('levelup').style.display='flex';beep(330,.3,'triangle',.08,1.4)}
const gift=()=>{const L=PERKS.filter(p=>p.id!=='star'||perk('star')<3),p=L[Math.floor(rand(0,L.length))];addPerk(p);return `${p.i} ${p.n}: ${p.f(perk(p.id))}`};

// ===== saving after every wave
const KEEP=['diff','gold','earned','lives','wave','kills','heroKills','score','bestCombo','xp','need','level','levelups','perks','charge','boost','weapon','owned','ammoBy','bought','awards','gren','quest','trapped','endless','sides','wmod','con','freeSquad','treasury','army','decreeW','decree','sword','warmW','ess','cap','capN','thr','know','brew','brewOn','rune','troph','fate'];
function save(){if(S.tut||GUEST()||S.isle)return;const o={v:SITE?4:3,map:mapId,s:{},pads:pads.map(p=>[p.tower.k,p.x,p.z,p.tower.lv,p.tower.mod||0,p.tower.star||0,p.tower.spent,p.tower.aim||0]),slots:slots.map(q=>[q.lv,q.hp]),traps:traps.map(t=>[t.k,t.x,t.z,t.rot,t.max,t.life]),kegs:barrels.filter(b=>b.once&&b.on).map(b=>[b.g.position.x,b.g.position.z]),squad:squad.length};for(const k of KEEP)o.s[k]=S[k];store(saveKey(),o)}
function resume(key=saveKey()){const o=store(key);if(!o||!MAPS[o.map])return;S.mapPick=o.map;start(o.s.diff);Object.assign(S,o.s);/* a battle saved before the maps moved to the island: what stood outside the yard is paid back */if(SITE&&(o.v||1)<4){const inY=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<YD+2;for(const p of o.pads)if(!inY(p[1],p[2]))S.gold+=p[6]||0;o.pads=o.pads.filter(p=>inY(p[1],p[2]));for(const t of o.traps)S.gold+=TRAPS[t[0]].cost;o.traps=[];o.kegs=[]}const mv=(x,z)=>{if(o.v>1)return[x,z];const a=Math.abs(x),b=Math.abs(z),m=Math.max(a,b);if(m<8.5)return[x,z];return[a>=m-.05?x+Math.sign(x)*YO:x,b>=m-.05?z+Math.sign(z)*YO:z]};S.sword=S.sword||0;for(let i=1;i<S.sides;i++)openSide(ORDER[i]);
  o.slots.forEach(([lv,hp],i)=>{const q=slots[i];if(!q||!lv)return;q.lv=lv;q.max=slotMax(q);q.hp=Math.min(q.max,hp);slotModel(q);q.rise=0});
  // older saves knew only one kind of corner tower: it takes the look of the walls beside it
  if((o.v||1)<3)for(const q of slots)if(q.type==='corner'&&q.lv){const l=sides.flatMap((d,s)=>toL(s,q.x,q.z)[1]>0?[d.L.lv,d.R.lv]:[]).filter(v=>v>0);q.lv=Math.max(1,...l);q.hp=q.max=slotMax(q);slotModel(q);q.rise=0}
  for(const [k,x0,z0,lv,mod,star,spent,aim] of o.pads){let [x,z]=mv(x0,z0);const q=mountAt(x,z);if(q){x=q.x;z=q.z}const p={x,z,y:q?q.y:0,slot:q&&q.slot,high:reach(x,z,q),link:0};p.tower={k,lv,mod,star,aim:aim||0,pad:p,cd:0,spent};pads.push(p);model(p.tower)}relink();
  for(const [k,x0,z0,rot,max,life] of o.traps){const [x,z]=mv(x0,z0),g=buildTrap(k);standTrap(g,{x,z,rot});scene.add(g);waysOld();traps.push({k,x,z,rot,g,hp:max,max,life,fire:0})}for(const [x0,z0] of o.kegs){barrel(...mv(x0,z0));barrels[barrels.length-1].once=true}
  for(let i=0;i<o.squad;i++)addSoldier();S.next=60;showGun(S.weapon);S.ammo=magSize();drawBuffs();banner(`Продолжаем: волна ${S.wave+1}`)}

// ===== waves
function plan(w){if(S.tut&&w<3)return tutPlan(w);const q=[],n=Math.round(crowdN(w)*(S.con&&S.con.mult||1));for(let i=0;i<n;i++){let t='walk';
    if(w>=3&&i%3===1)t='run';if(w>=4&&i%5===3)t='armor';if(w>=6&&i%7===5)t='brute';if(w>=4&&i%9===4)t='bomber';if(w>=7&&i%11===6)t='shaman';if(w>=9&&i%8===2)t='flyer';if(w>=12&&i%10===7)t='spit';if(w>=14&&i%17===9)t='ram';if(w>=6&&i%8===6)t='hound';if(w>=8&&i%13===8)t='shield';if(w>=9&&i%12===10)t='skel';if(w>=11&&i%14===12)t='ghost';if(w>=14&&i%16===14)t='blob';if(w>=22&&t==='walk')t=i%2?'armor':'run';q.push(t);if(t==='hound')q.push('hound')}
  if(w>=2)q.splice(Math.floor(q.length/2),0,'gold');
  if(w%5===0)for(let i=0;i<(w<20?1:w<30?2:3);i++)q.splice(Math.min(q.length,Math.floor(q.length*(.5+i*.2))),0,'boss');return q}
const ready=()=>!S.queue.length&&(S.wave<WAVES||S.endless)&&!zombies.some(z=>!z.dead);
const holding=()=>GUEST()?!!S.hd:!!settings.hold||S.tut>0||NET.on&&!S.wave;
function toggleHold(){if(S.tut||GUEST())return;settings.hold=!settings.hold;saveSet();banner(settings.hold?'Пауза: строй сколько хочешь':'Таймер волн снова идёт');beep(settings.hold?300:500,.12,'triangle',.07,1.3)}
function nextWave(){if(GUEST()){speak('Готов к бою');banner('Глава рода видит, что ты готов');return}if(!S.started||S.over||!NET.on&&(S.paused||S.choosing||S.room)||!ready())return;if(S.tut&&S.tut<99&&!['Первая волна','Вторая волна'].includes(LESSON[S.tut-1].n)){banner('Сначала закончи задание');return}
  if(S.wave&&S.next>1&&!holding()){const b=Math.round(Math.min(S.next,30)*1.5);S.gold+=b;S.earned+=b;bannerAll(`Досрочно: +${b} 🪙`)}
  S.build=-1;$('hammer').classList.remove('sel');const w=++S.wave;S.queue=plan(w);S.spawnT=0;S.next=0;S.leaked=0;S.active=true;
  sfx('horn',.6,.9,2);S.seen=false;S.wT=0;S.warn=null;if(w%5===0)setTimeout(()=>S.started&&!S.over&&say(squad.length&&w%10?'boss':'foe',2,20),2600);else if(w===1||w%4===1||!squad.length&&w%2)say(w%2?'arms':'ready',1,20);
  S.event=({3:'bighead',7:'blood',9:'fog',12:'blood',13:'bighead'})[w]||(w>15?[null,'blood','bighead','fog'][w%4]:null);
  if(S.fate&&w%5){S.event=S.fate==='calm'?null:S.fate}S.fate=null;S.brewOn=S.brew;S.brew=null;if(S.brewOn)setTimeout(()=>S.started&&bannerAll(`Зелье действует: ${BREWS.find(q=>q.k===S.brewOn).n}`),2500);callThralls();
  if(w%5===0){bannerAll(`Волна ${w}: идёт ${BOSS[(w/5-1)%BOSS.length].n}!`);beep(70,1,'sawtooth',.15,.6)}else{bannerAll(S.event?{bighead:`Волна ${w}: БОЛЬШЕГОЛОВЫЕ! Бей в голову`,blood:`Волна ${w}: КРОВАВАЯ ЛУНА! Монеты ×2`,fog:`Волна ${w}: ТУМАН`}[S.event]:'Волна '+w);beep(300,.3,'square',.05,2)}}
function waveCleared(){S.cheer=1.7;S.decree=null;S.brewOn=null;for(let i=troops.length-1;i>=0;i--)if(troops[i].thr)troops.splice(i,1);if(!S.leaked)essence(1);if(S.treasury){const g=S.treasury*(22+S.wave*2);S.gold+=g;S.earned+=g;pop(V(0,6,0),`Казна +${g} 🪙`,'big')}if(S.con&&S.con.gift){const l=[];for(let i=0;i<S.con.gift;i++)l.push(gift());setTimeout(()=>S.started&&bannerAll('Контракт выполнен! '+l.join(', ')),4600)}S.con=null;S.active=false;S.event=null;for(const b of barrels){b.on=true;b.g.visible=true}
  for(const t of[...traps]){t.hp=t.max;if(--t.life<=0)removeTrap(t)}for(const q of slots)if(q.lv&&q.max>1)q.hp=Math.min(q.max,q.hp+q.max*(.35+.1*perk('wall')));
  S.next=30;const n=S.endless?4:sidesAt(S.wave+1);if(n>S.sides){const s=ORDER[S.sides];S.sides=n;openSide(s);S.next=90;setTimeout(()=>S.started&&bannerAll(`НОВАЯ ДОРОГА: атака будет и с ${['СЕВЕРА','ВОСТОКА','ЮГА','ЗАПАДА'][s]}!`),2300);S.warn=s;beep(110,1.2,'sawtooth',.12,2)}
  const clean=!S.leaked,b=40+S.wave*12+(clean?20+S.wave*5:0),interest=Math.min(30,Math.floor(S.gold*.05));
  S.gold+=b+interest;S.earned+=b+interest;S.score+=Math.round((clean?300:100)*DIFF[S.diff].mult);
  bannerAll(`Волна ${S.wave} отбита! +${b}${clean?' (без прорывов)':''}${interest?`, проценты +${interest}`:''} 🪙`);coinSound(true);if(S.wave===1&&!touch&&!S.tut)setTimeout(()=>S.started&&bannerAll('Зажми ЛКМ и отпусти: удар, который раскалывает землю'),6200);setTimeout(()=>{if(!S.started||S.over||S.room||S.active||S.choosing)return;const q=advice()[0];if(q&&q[0]>60&&!settings.clean&&!S.tut)showTip(q[1],7)},5200);save();if(n>S.sides||S.warn!==null&&S.next===90)setTimeout(()=>S.started&&say('road',2,5),2400);setTimeout(()=>S.started&&!S.over&&!S.room&&say((squad.length||troops.length)&&(S.turn=!S.turn)?'clear':'won',1,6),500);if(S.wave%3===0&&S.wave<WAVES)S.wantCon=1.6}
const preview=()=>{const c={};for(const t of plan(S.wave+1))c[t]=(c[t]||0)+1;return Object.entries(c).map(([t,n])=>`${TYPES[t].n} ×${n}`).join(', ')};

// ===== hero combat
const eyePos=()=>V(hero.position.x,hero.position.y+2.15,hero.position.z);
const dirOf=(yaw,pitch)=>V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
// ray against a head sphere and a body capsule
function trace(o,d,max=60){let best=null,bt=max,head=false;const q=V();
  for(const z of zombies){if(z.dead)continue;const s=z.g.scale.x,p=z.g.position;
    const spheres=z.T.quad?[[1.02,.3,true],[.75,.5,false],[.35,.35,false]]:[[1.75,.27,true],[1.3,.45,false],[.85,.38,false],[.4,.3,false]];
    for(const [y,r,h] of spheres){q.set(p.x,y*s+(SITE?p.y:z.alt+(S.isle?p.y:0)),p.z).sub(o);const t=q.dot(d);if(t<0||t>bt)continue;if(q.lengthSq()-t*t<(r*s)**2){best=z;bt=t;head=h;break}}}
  return {z:best,t:bt,head}}
const caseGeo=new THREE.CylinderGeometry(.007,.007,.035,6),caseMat=M(0xe0b050,{metalness:.9,roughness:.25,envMapIntensity:1});
function fireGun(){if(S.reload>0||S.fire>0)return;if(S.ammo<=0){startReload();return}
  const W=weapon();S.ammo--;S.fire=W.rate/(1+.25*perk('rate')+.15*wm()[1]);S.recoil=1;
  const o=eyePos(),from=gun.localToWorld(V(0,.02,-.7)),base=W.dmg*(1+.25*wm()[0])*(1+.14*(S.level-1))*heroMul();flashAt(from,18,W.pierce?0x5ad8ff:0xffb060);
  const total=new Map();let marked=false;sfx('shot',W.pellets>1?.5:W.pierce?.42:.34,W.pellets>1?.62:W.blast?.5:W.pierce?.8:1.05,.03)||beep(W.snd*rand(.93,1.07),W.pellets>1||W.blast?.2:.08,'square',.06);fx.push({o:puff(from,W.pierce?0x7ad8ff:0xffc070,W.pellets>1?.7:.42,.95,true),t:.045,mat:1});if(!W.pierce&&!W.blast){const c=mesh(caseGeo,caseMat,0,0,0);gun.localToWorld(c.position.set(.05,.03,-.02));fx.push({o:c,t:.7,v:dirOf(S.yaw-1.5,.5).multiplyScalar(rand(2,3.2))})}
  for(let n=0;n<W.pellets;n++){
    const d=dirOf(S.yaw+rand(-W.spread,W.spread),S.pitch+rand(-W.spread,W.spread));
    let hit=trace(o,d,W.pellets>1?26:60),barrelHit=null;const isl=S.isle?isleRay(o,d):SITE?siteRay(o,d):0;
    for(const b of barrels){if(!b.on)continue;const q=atY(b.g.position.clone(),.65).sub(o),t=q.dot(d);if(t>0&&t<hit.t&&q.lengthSq()-t*t<.55){hit={z:null,t};barrelHit=b}}
    if(d.y<0||isl){const tg=isl||-o.y/d.y;if(tg<hit.t){hit={z:null,t:tg};barrelHit=null}}
    const to=o.clone().addScaledVector(d,hit.t);
    if(W.pierce){const far=o.clone().addScaledVector(d,60);FX.beam(from.clone(),far,[.4,1.5,2.6],.8,.3);
      for(const z of zombies){if(z.dead)continue;const c=chest(z).sub(o),t=c.dot(d);if(t>0&&c.lengthSq()-t*t<(.75*z.g.scale.x)**2){const head=hit.z===z&&hit.head;total.set(z,{dmg:base*(head?2.5:1),head});}}
      for(const b of [...barrels]){const c=atY(b.g.position.clone(),.65).sub(o),t=c.dot(d);if(b.on&&t>0&&c.lengthSq()-t*t<.7)blow(b)}continue}
    if(W.blast){const e=to.clone(),bh=barrelHit;FX.smoke(from,d,5,.5);FX.shoot('rocket',{a:from.clone(),to:()=>e,hit:q=>{if(bh)blow(bh);explode(q.clone(),W.blast,base,'gun')}});continue}
    {const e=to.clone();FX.shoot('tracer',{a:from.clone(),to:()=>e,speed:120,len:W.pellets>1?1:2.4,w:W.pellets>1?.03:.045})}
    if(barrelHit)blow(barrelHit);
    if(hit.z){const e=total.get(hit.z)||{dmg:0,head:false};e.dmg+=base*(hit.head?2.5:1);e.head=e.head||hit.head;total.set(hit.z,e);burst(to,hit.head?0xffd35a:0x8fd060,2,3,.3)}
    else if(isl)burst(to,0x9a805c,4,2.4,.4);else if(to.y<.3)burst(to.setY(.1),0x9a805c,2,2,.3)}
  for(const [z,e] of total){{let q=e.dmg;if(z.T.shield&&!W.pierce&&!e.head&&Math.cos(z.g.rotation.y-Math.atan2(o.x-z.g.position.x,o.z-z.g.position.z))>.25){q*=.25;gs('clang',chest(z),.3,rand(.9,1.2),.05);FX.sparks(chest(z),6,[2.4,1.7,.7],5,.08,.25)}if(z.type==='ghost')q*=.4;damage(z,q,'gun',e.head)}marked=true;S.markerHead=e.head}
  if(marked){S.marker=.12;if(S.markerHead)beep(1500,.06,'triangle',.07,.7)}
  if(S.ammo<=0)startReload()}
function useWeapon(i){S.ammoBy[S.weapon]=S.ammo;S.weapon=i;S.ammo=S.ammoBy[i]??magSize();S.reload=0;S.fire=.2;showGun(i);beep(240,.1,'square',.05,2)}
function swap(dir=1){if(!canAct()||S.owned.length<2)return;const k=S.owned.indexOf(S.weapon);useWeapon(S.owned[(k+dir+S.owned.length)%S.owned.length]);banner(weapon().n)}
function startReload(){if(S.reload>0||S.ammo>=magSize())return;S.reload=S.reloadTime=weapon().reload/(1+.4*perk('mag'));beep(200,.12,'square',.04);beep(400,.1,'square',.04,1,S.reloadTime-.15)}
function throwStar(){if(!canAct()||S.starCd>0)return;
  const f=S.aim?S.yaw:hero.rotation.y,cand=[];
  for(const z of zombies){if(z.dead)continue;const dx=z.g.position.x-hero.position.x,dz=z.g.position.z-hero.position.z,d=Math.hypot(dx,dz),a=Math.abs(wrap(Math.atan2(dx,dz)-f));
    if(d<18&&(a<1.1||d<5))cand.push([d+a*6,z])}
  if(!cand.length){banner('Рядом нет врагов');return}
  cand.sort((a,b)=>a[0]-b[0]);S.starCd=1.1;S.throwT=.3;const n=mult();
  if(!S.aim){const t=cand[0][1].g.position;hero.rotation.y=Math.atan2(t.x-hero.position.x,t.z-hero.position.z)}
  for(let i=0;i<n;i++){const t=cand[i%cand.length][1],g=new THREE.Group(),m=M(0xdde8f0,{metalness:.8,emissive:0x2288aa});
    box(.44,.04,.1,m,0,0,0,g);box(.1,.04,.44,m,0,0,0,g);box(.2,.05,.2,glow,0,0,0,g);
    g.position.set(hero.position.x+(i-(n-1)/2)*.5,hero.position.y+1.8,hero.position.z);scene.add(g);stars.push({g,t,life:2})}
  beep(900,.12,'triangle',.07)}
const nuke=makeNuke(scene),burnt=[],falling=[],nukeR=()=>8.5+.9*S.rune[1];
function crowd(){let best=0,t=null;for(const z of zombies){if(z.dead)continue;const p=z.g.position,n=zombies.reduce((s,q)=>s+(!q.dead&&q.g.position.distanceTo(p)<nukeR()?q.T.cost+.2:0),0);if(n>best){best=n;t=atY(p.clone(),0)}}return t}
// F: first the king points at the place, then he shoots
function airstrike(){if(S.nuke){if(S.nuke.st==='aim')loose();return}if(S.charge<100||!canAct()&&!orders())return;const c=crowd();
  if(S.room){if(!c){banner('Поле чисто');return}S.charge=0;fallAt(c,1.1);sfx('bow',.35,1.1);banner('Стрела короля упадёт на толпу!');return}
  setAim(false);S.aimToggle=false;if(S.build>=0)buildMode();if(S.map)toggleMap();const h=hero.position,dx=c?c.x-h.x:0,dz=c?c.z-h.z:0;S.nuke={st:'aim',t:0,yaw:c?Math.atan2(dx,dz):S.camYaw,R:c?clamp(Math.hypot(dx,dz),7,52):20,p:V()};S.slash=0;beep(150,.5,'sawtooth',.06,1.7);banner(touch?'Веди пальцем: зона удара. 🏹: выстрел':'Мышь: зона удара. ЛКМ: выстрел. ПКМ: отмена')}
function cancelNuke(){if(S.nuke&&S.nuke.st==='aim'){S.nuke=null;nuke.hide();beep(200,.15,'triangle',.05,.6)}}
function loose(){const N=S.nuke;S.charge=0;N.st='draw';N.t=0;beep(70,.7,'sawtooth',.07,2.6);beep(210,.7,'triangle',.05,3);if(Math.random()<.5)say('fury',3,6)}
function fallAt(p,wait=0){const q={p:atY(p.clone(),0),t:-wait};if(GUEST()){q.fx=1;rpc('nuke',r1(p.x),r1(p.z),wait,Math.round(560*(1+RK()*.2)*trophyMul()))}else evt(['n',r1(p.x),r1(p.z),wait]);falling.push(q)}
// the shot itself, in real time even when the world is slowed down
function nukeStep(dt){const N=S.nuke;nuke.step(dt);if(!N)return;if(S.down>0&&N.st!=='boom'){S.nuke=null;nuke.hide();return}N.t+=dt;const h=hero.position,f=dirOf(N.yaw,0);
  if(N.st==='aim'){N.p.set(clamp(h.x+f.x*N.R,-LIM,LIM),0,clamp(h.z+f.z*N.R,-LIM,LIM));atY(N.p,0);nuke.show(N.p,nukeR());S.camYaw=N.yaw;hero.rotation.y+=wrap(N.yaw-hero.rotation.y)*Math.min(1,dt*9);if(N.t>14)cancelNuke()}
  else if(N.st==='draw'){hero.rotation.y+=wrap(N.yaw-hero.rotation.y)*Math.min(1,dt*12);nuke.show(N.p,nukeR(),true);if(Math.random()<dt*40){const q=king.bow.arrow.localToWorld(V(0,0,.98));fx.push({o:puff(q.add(V(rand(-.4,.4),rand(-.4,.4),rand(-.4,.4))),0xb4ff5a,.09,.9,true),t:.3,s:.2,mat:1})}
    if(N.t>.72){N.st='fly';N.t=0;sfx('bow',.95,1,.2)||beep(420,.3,'sawtooth',.1,.3);const a=king.bow.arrow.localToWorld(V(0,0,.5)),d=dirOf(N.yaw,1.13);N.g=nuke.fly(a,a.clone().addScaledVector(d,95),1.05);N.a=a;flashAt(a,40,0xc0ff70);S.shake=Math.max(S.shake,.35);burst(a,0xb4ff5a,14,6,.4);ringAt(h.clone().setY(h.y+.1),3,0xb4ff5a,.4)}}
  else if(N.st==='fly'){if(N.t<1.3)nuke.show(N.p,nukeR(),true);if(N.t>.7&&!N.sent){N.sent=1;fallAt(N.p,.35)}if(N.t>1.5){nuke.hide();N.st='boom';N.t=0}}
  else if(N.t>1.5)S.nuke=null}
function fallStep(dt){for(let i=falling.length-1;i>=0;i--){const q=falling[i];q.t+=dt;if(q.t<0)continue;if(!q.g){q.g=1;const a=q.p.clone().add(V(-16,78,-9));nuke.fly(a,q.p.clone(),.45);beep(1900,.45,'sawtooth',.05,.12)}if(q.t>=.45){falling.splice(i,1);nukeHit(q.p,q)}}
  for(let i=burnt.length-1;i>=0;i--){const b=burnt[i];b.t-=dt;b.m.material.opacity=.5*Math.min(1,b.t/2);for(const z of zombies)if(!z.dead&&!z.alt&&Math.hypot(z.g.position.x-b.p.x,z.g.position.z-b.p.z)<b.r){z.burn=1.2;z.burnD=Math.max(z.burnD,30+RK()*9)}if(Math.random()<dt*9)fx.push({o:puff(G_(b.p.x+rand(-.7,.7)*b.r,.4,b.p.z+rand(-.7,.7)*b.r),0xff7a2a,rand(.7,1.4),.75,true),t:.5,s:.6,mat:1});if(b.t<=0){scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();burnt.splice(i,1)}}}
function nukeHit(p,o={}){const r=nukeR();nuke.hide();nuke.boom(p,r);S.shake=1.15;S.stop=.06;sfx('nuke',1,1,.3)||(beep(55,1.6,'sawtooth',.3,.3),beep(90,.7,'square',.2,.3));flashAt(atY(p.clone(),5),520,0xffd090);if(!S.room){const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
  ringAt(p,r*1.15,0xffd080,.5);ringAt(p,r*2.4,0xff7a30,.9);burst(atY(p.clone(),1),0xffa040,30,13,1.1);burst(atY(p.clone(),1),0x4a4038,30,11,1.3);
  const dmg=o.dmg||560*(1+RK()*.2)*trophyMul();if(!o.fx){const was=ACT;ACT=o.pid||0;try{for(const z of [...zombies]){if(z.dead)continue;const d=Math.hypot(z.g.position.x-p.x,z.g.position.z-p.z);if(d<r+.4)damage(z,dmg*(1-.4*d/r),'air')}}finally{ACT=was}for(const b of [...barrels])if(b.on&&Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z)<r)blow(b)}
  splat(p,0x070504,r*.62);for(let i=0;i<8;i++){const a=i*.785;splat(G_(p.x+Math.sin(a)*r*.55,0,p.z+Math.cos(a)*r*.55),0x0e0a08,r*.3)}
  const m=mesh(new THREE.CircleGeometry(r*.72,40),basic(0xff5a1a,{map:glowSpot,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}),p.x,.12,p.z);m.rotation.x=-Math.PI/2;m.castShadow=false;burnt.push({p:p.clone(),r:r*.8,t:6,m})}

// ===== input
const keys={},move={x:0,y:0,id:null},aimStick={x:0,y:0,id:null};let fireHeld=false;
const touch=matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('touch',touch);
const settings={sens:1,gfx:touch?1:2,music:true,nohelp:false};try{Object.assign(settings,JSON.parse(localStorage.getItem('ninja-settings')||'{}'))}catch(e){}
function stick(zone,st,onStart,onEnd){
  const base=zone.querySelector('.base'),knob=zone.querySelector('.knob');
  let ox=0,oy=0;const upd=e=>{const r=base.getBoundingClientRect(),m=r.width/2;let x=(e.clientX-r.left-m)/m,y=(e.clientY-r.top-m)/m;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st.x=x;st.y=y;knob.style.transform=`translate(${ox+x*m*.6}px,${oy+y*m*.6}px)`};
  zone.addEventListener('pointerdown',e=>{e.preventDefault();if(st.id!==null)return;wake();st.id=e.pointerId;zone.setPointerCapture(e.pointerId);{const r=base.getBoundingClientRect(),q=r.width*.42;ox=clamp(e.clientX-r.left-r.width/2,-q,q);oy=clamp(e.clientY-r.top-r.height/2,-q,q);base.style.transform=`translate(${ox}px,${oy}px)`;zone.classList.add('on')}upd(e);onStart&&onStart()});
  zone.addEventListener('pointermove',e=>{if(e.pointerId===st.id)upd(e)});
  const end=e=>{if(e.pointerId!==st.id)return;st.id=null;st.x=st.y=0;knob.style.transform=base.style.transform='';zone.classList.remove('on');onEnd&&onEnd()};
  for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,end)}
function setAim(on){if(!on)S.zoom=0;if(on&&!canAct())return;if(on===S.aim)return;
  if(on){if(S.map)toggleMap();S.aim=true;S.yaw=S.camYaw;S.pitch=-.08;
    // on phones, start facing the closest enemy ahead
    if(aimStick.id!==null){let b=null,bd=25;for(const z of zombies){if(z.dead)continue;const d=Math.hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z);if(d<bd){bd=d;b=z}}
      if(b){const p=chest(b).sub(eyePos());S.yaw=Math.atan2(p.x,p.z);S.pitch=Math.atan2(p.y,Math.hypot(p.x,p.z))}}}
  else{S.aim=false;S.camYaw=S.yaw;hero.rotation.y=S.yaw}
  $('cross').style.display=$('ammo').style.display=on?'block':'none';if(on)sfx('sword',.07,1.7,.2);
  }
const ZOOM=[1,1.5,2.2,3.4];
function look(dx,dy){const k=.0026*settings.sens/(S.aim?1+(ZOOM[S.zoom||0]-1)*.85:1);if(S.nuke){if(S.nuke.st==='aim'){S.nuke.yaw=wrap(S.nuke.yaw-dx*.0019*settings.sens);S.nuke.R=clamp(S.nuke.R-dy*.055*settings.sens,6,54)}return}S.swx=clamp((S.swx||0)+dx*.0012,-.09,.09);S.swy=clamp((S.swy||0)+dy*.0012,-.07,.07);
  if(S.aim){S.yaw=wrap(S.yaw-dx*k);S.pitch=clamp(S.pitch-dy*k,-1.2,1.2)}
  else{S.camYaw=wrap(S.camYaw-dx*k*1.4);S.camPitch=clamp(S.camPitch+dy*k,S.isle?-.62:.12,1.35)}}
const canvas=$('c');let drag=null;
const locked=()=>document.pointerLockElement===canvas;
function lock(){if(touch||locked()||!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
const fing=new Map();let pin=0;const span=()=>{const[a,b]=[...fing.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;f.x=e.clientX;f.y=e.clientY;if(fing.size!==2)return;const d=Math.max(20,span());if(S.nuke){if(S.nuke.st==='aim')S.nuke.R=clamp(S.nuke.R*d/pin,6,54)}else S.dist=clamp(S.dist*pin/d,5,24);pin=d});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>fing.delete(e.pointerId));
canvas.addEventListener('pointerdown',e=>{wake();if(!S.started||S.over)return;if(e.pointerType==='touch'){fing.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fing.size===2){pin=Math.max(20,span());drag=null;return}if(fing.size>2)return}
  if(e.pointerType==='mouse'){
    if(!S.map)lock();
    if(e.button===2&&!S.map&&!S.nuke)setAim(true);
    if(e.button===0&&S.aim)fireHeld=true}
  if(!locked()){drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,tch:e.pointerType==='touch'};try{canvas.setPointerCapture(e.pointerId)}catch(_){}}});
addEventListener('pointermove',e=>{if(locked())return;if(!drag||e.pointerId!==drag.id)return;
  if(drag.tch&&!drag.far){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<9)return;drag.far=1;drag.x=e.clientX;drag.y=e.clientY}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  if(S.map)S.pan=clamp(S.pan+dx*.1,-26,26);else look(dx*(e.pointerType==='mouse'?1:1.6),dy*(e.pointerType==='mouse'?1:1.6))});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(drag&&e.pointerId===drag.id){const d=drag;drag=null;if(touch&&n==='pointerup'&&d.tch&&!d.far&&e.timeStamp-d.t<420)tapAt(e.clientX,e.clientY)}});
// mouse buttons are read here so that pressing both at once works
addEventListener('mousedown',e=>{if(e.target!==canvas)return;if(S.nuke){if(e.button===0)airstrike();if(e.button===2)cancelNuke();return}if(e.button===1){e.preventDefault();fling();return}if(e.button===0&&S.build>=0&&!S.aim&&(locked()||touch===false)){build(S.build);return}if(e.button===0&&!S.aim&&!S.map&&locked()){lmb=true;strikeNow();return}if(e.button===2&&!S.map)setAim(true);if(e.button===0&&S.aim)fireHeld=true});
addEventListener('mouseup',e=>{if(e.button===0){fireHeld=false;lmb=false}if(e.button===2&&!S.aimToggle&&aimStick.id===null)setAim(false)});
addEventListener('mousemove',e=>{if(locked()&&!S.paused)look(e.movementX,e.movementY)});
// building: the wheel turns the list over, after the guns come the traps
let wheelT=0;function pickBuild(d){let k=S.build+d;if(k>=(S.tab?TRAPS:KINDS).length){S.tab=1-S.tab;k=0}else if(k<0){S.tab=1-S.tab;k=(S.tab?TRAPS:KINDS).length-1}S.build=k;shown='';beep(400+k*30,.04,'triangle',.04)}
addEventListener('wheel',e=>{if(holdT){held=true;clearTimeout(holdT);nextThrow(Math.sign(e.deltaY)||1);holdT=setTimeout(()=>{},9e5);return}const up=Math.sign(e.deltaY);if(!up)return;if(S.nuke){if(S.nuke.st==='aim')S.nuke.R=clamp(S.nuke.R-up*2.5,6,54);return}if(S.aim){if(e.timeStamp-wheelT<70)return;wheelT=e.timeStamp;const z=clamp((S.zoom||0)-up,0,ZOOM.length-1);if(z!==S.zoom){S.zoom=z;beep(700+z*140,.04,'triangle',.03,1)}return}
  if(S.build>=0&&!S.room){if(e.timeStamp-wheelT<70)return;wheelT=e.timeStamp;pickBuild(up);return}S.dist=clamp(S.dist+Math.sign(e.deltaY)*1.2,5,24)},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!S.started)return;if(e.code==='Tab'){e.preventDefault();if(!e.repeat&&!S.room&&!S.shop)cycleBuild();return}keys[e.code]=1;if(e.repeat)return;const n=+e.key;if(S.isle){isleKey(e);return}
  if(S.room&&!S.choosing){if(e.code==='Enter'&&NET.on){e.preventDefault();chat(true);return}if(e.code==='KeyO')door();else if(e.code==='KeyK')roomKey();else if(e.code==='KeyC')S.wantDash=true;else if(at==='rune'&&n>0&&n<4)carve(n-1);else if(at==='brew'&&n>0&&n<4)brew(n-1);else if(at.startsWith('cell')&&e.code==='KeyJ')captive('turn');else if(at.startsWith('cell')&&e.code==='KeyL')captive('melt');else if(at==='table'&&n===6)sendSquad();else if(at==='table'&&e.code==='KeyF'){if(S.active)inWorld(airstrike)}else if(at==='table'&&e.code==='KeyL')repairAll();else if(at==='table'&&e.code==='KeyJ')strengthen(weakSide());else if(n>=1&&n<=3&&at==='egg')buyEgg(n-1);else if(e.code==='KeyP')pause(!S.paused);return}
  if(S.shop){if(e.code==='KeyB'||e.code==='Escape')openShop();return}
  if(e.code==='KeyB')openShop();if(e.code==='KeyT')buildMode();if(e.code==='Escape'&&S.build>=0)buildMode();if(e.code==='KeyZ')swap();
  if(n>=1&&n<=5){if(S.choosing){if(n<=3&&!S.shop)choose(n-1)}else build(n-1)}
  if(e.code==='KeyQ')thrDown();if(n===8)droneMode();if(e.code==='KeyK')slotUp();if(e.code==='KeyJ')sideUp();if(e.code==='KeyL')fix();if(e.code==='KeyN')hire();if(e.code==='KeyO')door();if(n===6)sendSquad();if(n===7)toggleHold();if(e.code==='KeyY')setTab();
  if(e.code==='Space'){e.preventDefault();if(S.cine){CINE.skip();return}fling()}
  if(e.code==='KeyE'){S.aimToggle=!S.aim;setAim(S.aimToggle)}
  if(e.code==='KeyC')dash();if(e.code==='KeyV')disco();if(e.code==='KeyR'){if(S.aim)startReload();else finish1()}if(e.code==='KeyF')airstrike();
  if(n===9)aimMode();if(e.code==='KeyU')upgrade(1);if(e.code==='KeyI')upgrade(2);if(e.code==='KeyH')help(true);if(e.code==='KeyX')sell();if(e.code==='KeyM')toggleMap();
  if(e.code==='KeyP')pause(!S.paused);if(e.code==='Enter'&&NET.on){e.preventDefault();chat(true);return}if(e.code==='Enter'||e.code==='KeyG'){e.preventDefault();nextWave()}});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='KeyQ')thrUp()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;fireHeld=false;lmb=false;thrStop()});
const keepBuild=()=>{if(S.isle){saveIsle();return}if(S.started&&!S.over&&!S.active&&!S.queue.length&&(S.wave>0||slots.some(q=>q.side!==undefined&&q.lv)||pads.length))save()};addEventListener('pagehide',keepBuild);
document.addEventListener('visibilitychange',()=>{if(document.hidden)keepBuild();if(document.hidden&&S.started&&!S.over&&!S.choosing&&!NET.on)pause(true)});addEventListener('pagehide',()=>{if(NET.on){keepMe();net.quit()}});
function toggleMap(){if(S.isle){isleMap();return}if(!S.started||S.room)return;setAim(false);S.map=!S.map;S.pan=0;$('map').textContent=S.map?'✕':'Карта';if(S.map&&locked())document.exitPointerLock()}
function pause(on){if(!S.started||S.over||S.choosing)return;if(on)netBox();S.paused=on;fireHeld=false;$('pause').style.display=on?'flex':'none';$('tutskip').style.display=S.tut?'':'none';$('callfriend').style.display=HOST()?'':'none';if(on&&locked())document.exitPointerLock()}
const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();wake();fn()});
$('gren').addEventListener('pointerdown',e=>{e.preventDefault();wake();thrDown()});for(const n of['pointerup','pointerleave','pointercancel'])$('gren').addEventListener(n,()=>n==='pointerup'?thrUp():thrStop());tap('dronebtn',droneMode);tap('army',sendSquad);tap('hold',toggleHold);tap('dash',()=>S.room?S.wantDash=true:dash());tap('swap',()=>swap());tap('shopbtn',openShop);tap('hammer',buildMode);$('leave').onclick=openShop;tap('disco',disco);tap('air',airstrike);tap('reload',startReload);tap('wave',nextWave);tap('map',toggleMap);tap('pbtn',()=>pause(true));
tap('mark',()=>{const o=$('mark').o;if(o)choosePart(o)});tap('zoomb',()=>{S.zoom=((S.zoom||0)+1)%ZOOM.length;beep(700+S.zoom*140,.04,'triangle',.03,1)});if(touch){tap('mini',toggleMap);tap('adv',()=>tellOff());tap('quest',()=>$('quest').classList.toggle('min'))}
tap('eye',()=>{setClean(!settings.clean);beep(settings.clean?300:520,.06,'triangle',.05)});tap('speed',()=>{if(NET.on)return;S.speed=S.speed%3+1;$('speed').textContent='×'+S.speed});
$('resume').onclick=()=>pause(false);$('restart').onclick=()=>menu();$('again').onclick=()=>menu();
$('sens').value=settings.sens;$('sens').oninput=e=>{settings.sens=+e.target.value;try{localStorage.setItem('ninja-settings',JSON.stringify(settings))}catch(_){}};
stick($('left'),move);
stick($('right'),aimStick,()=>setAim(true),()=>setAim(false));

// ===== shop (the game waits while it is open)
const WARES=[
 {n:'Аптечка',d:'Полное здоровье',price:50,ok:()=>S.hp<maxHp(),buy:()=>S.hp=maxHp()},
 {n:'Ремонт базы',d:'+3 к прочности',price:120,grow:60,buy:()=>addLives(3)},
 {n:'Починить все стены',d:'Стены и ворота как новые',price:90,grow:20,ok:()=>slots.some(q=>q.lv&&q.hp<q.max),buy:()=>mendAll()},
 {n:'Гранаты',d:'Полный запас',price:40,ok:()=>S.gren<grenMax(),buy:()=>S.gren=grenMax()},
 {n:'Ядерная стрела',d:'Готов сразу',price:150,grow:50,ok:()=>S.charge<100,buy:()=>S.charge=100},
 {n:'Случайный бонус',d:'Навсегда, складывается с прежними',price:180,grow:90,buy:()=>{const L=PERKS.filter(p=>p.id!=='star'||perk('star')<3),p=L[Math.floor(rand(0,L.length))];addPerk(p);banner(`${p.i} ${p.n}: ${p.f(perk(p.id))}`)}},
 {n:'Ярость',d:'Двойной урон, +40 с к запасу',price:140,grow:40,buy:()=>S.boost=Math.max(0,S.boost)+40}];
function shop(){const el=$('wares');el.innerHTML='';$('purse').textContent=S.gold;
  const card=(name,desc,label,off,fn)=>{const b=document.createElement('button');b.innerHTML=`<b>${name}</b><span>${desc}</span><i>${label}</i>`;if(off)b.className='off';else b.onclick=()=>{wake();fn();coinSound();shop()};el.appendChild(b)};
  const head=t=>{const h=document.createElement('h3');h.textContent=t;el.appendChild(h)};head('Оружие');
  WEAPONS.forEach((w,i)=>{if(!i&&S.owned.length<2)return;const has=S.owned.includes(i);card(w.n,w.d||'Быстрый и точный',has?(S.weapon===i?'В руках':'Взять'):`🪙${w.price}`,has?S.weapon===i:S.gold<w.price,()=>has?useWeapon(i):spend(w.price,()=>{S.owned.push(i);useWeapon(i)}))});
  head(`Мастерская: ${weapon().n}`);[['Тяжёлые патроны','урон',25],['Лёгкий затвор','темп',15],['Большой магазин','патроны',25]].forEach(([n,d,v],i)=>{const l=wm()[i],price=Math.round(80*(1+.55*l)/5)*5;card(`${n} ${l+1}`,l?`${d} +${l*v}% → +${(l+1)*v}%`:`${d} +${v}%`,`🪙${price}`,S.gold<price,()=>spend(price,()=>{wm()[i]++;if(i===2)S.ammo=magSize()}))});
  head('Снаряжение');
  WARES.forEach((w,i)=>{const price=w.price+(w.grow||0)*(S.bought[i]||0);card(w.n,w.d,`🪙${price}`,S.gold<price||w.ok&&!w.ok(),()=>spend(price,()=>{S.bought[i]=(S.bought[i]||0)+1;w.buy()}))})}
function openShop(){if(S.shop){S.shop=S.choosing=false;$('shop').style.display='none';for(const k in keys)keys[k]=0;hud(0);return}
  if(!canAct())return;setAim(false);S.aimToggle=false;S.shop=S.choosing=true;fireHeld=false;if(locked())document.exitPointerLock();$('shop').style.display='flex';shop()}

// ===== level up
function offer(){tellOff();S.choosing=true;S.levelups--;fireHeld=false;if(locked())document.exitPointerLock();
  const pool=PERKS.filter(p=>p.id!=='star'||perk('star')<3).sort(()=>Math.random()-.5).slice(0,3);S.offer=pool;
  $('cards').innerHTML='';pool.forEach((p,i)=>{const n=perk(p.id),b=document.createElement('button');b.innerHTML=`<u>${p.i}</u><b>${p.n}</b><span>${p.d}</span><i>${n?`<s>${p.f(n)}</s> → `:''}${p.f(n+1)}</i><small>${n?`уже есть ${n}, станет сильнее`:'новое умение'}</small>`;b.onclick=()=>choose(i);b.insertAdjacentHTML('beforeend','<em class="hit"></em>');$('cards').appendChild(b)});
  $('levelup').dataset.kind='level';$('lvtitle').textContent=`Уровень ${S.level}! Выбери улучшение`;$('levelup').style.display='flex';beep(520,.15,'square',.06,1);beep(660,.15,'square',.06,1,.12);beep(880,.3,'square',.06,1,.24)}
function addPerk(p){if(GUEST()&&TEAM.includes(p.id)){rpc('perk',p.id);return}S.perks[p.id]=perk(p.id)+1;if(p.id==='hp')S.hp=maxHp();if(p.id==='base')S.lives+=5;if(p.id==='gren')S.gren++;if(p.id==='wall')for(const q of slots)if(q.lv&&q.side!==undefined){const f=q.hp/q.max;q.max=slotMax(q);q.hp=q.max*f}if(p.id==='mag')S.ammo=magSize();
  drawBuffs()}
function drawBuffs(){$('buffs').innerHTML=PERKS.filter(q=>perk(q.id)).map(q=>`<span data-tip="${q.n}: ${q.d.toLowerCase()}">${q.i} ${q.f(perk(q.id)).replace(/^[а-яё ]+: /i,'×').replace(' за убийство','')}</span>`).join('')}
function choose(i){if(!S.choosing||S.shop||!S.offer[i])return;if(S.picking==='decree'){S.picking=false;decreeGo(S.offer[i]);coinSound(true);save()}
  else if(S.picking){const c=S.offer[i];S.picking=false;if(c.cash){S.gold+=c.cash;coinSound()}else S.con=c;save()}else addPerk(S.offer[i]);
  S.choosing=false;$('levelup').style.display='none';for(const k in keys)keys[k]=0}

// ===== flow
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function clearAll(){for(const z of zombies){scene.remove(z.g);z.own.forEach(m=>m.dispose())}for(const s of stars)scene.remove(s.g);for(const d of drops)scene.remove(d.g);for(const f of fx)scene.remove(f.o);for(const b of barrels){b.on=true;b.g.visible=true}drones.forEach(d=>d.g.visible=false);clearSplats();squad.length=troops.length=0;for(const g of grenades)scene.remove(g.g);grenades.length=0;FX.clear();nuke.clear();falling.length=0;for(const b of burnt)scene.remove(b.m);burnt.length=0;Z.hide();for(const k of knives)scene.remove(k.g);knives.length=0;
  zombies.length=stars.length=drops.length=fx.length=0;pops.forEach(p=>p.el.remove());pops.length=0;for(const p of pads)(scene.remove(p.tower.g),p.tower.holo&&scene.remove(p.tower.holo));pads.length=0;relink()}
function init(diff){if(S.room)leaveRoom();clearAll();setMap(S.mapPick??Math.max(0,mapId));const D=DIFF[diff];
  Object.assign(S,{diff,started:false,over:false,paused:false,choosing:false,aim:false,aimToggle:false,map:false,pan:0,speed:1,hp:100,gold:D.gold,earned:0,lives:D.lives,wave:0,queue:[],next:300,sides:1,tab:0,gren:3,grenT:9,grenCd:0,quest:0,trapped:false,hqCd:0,warn:null,slash:0,slashCd:0,swing:null,cut:false,chain:null,chainT:0,lastSwing:'',face:0,stop:0,sendCd:0,sent:false,freeSquad:0,treasury:0,army:0,sword:0,warmW:-1,lost:0,airT:0,airW:0,gateW:0,gate2W:0,seen:false,decreeW:-1,decree:null,room:false,sit:false,sitT:0,wmod:{},con:null,wantCon:0,picking:false,offer:[],spawnT:0,leaked:0,active:false,down:0,
    kills:0,heroKills:0,score:0,combo:0,comboT:0,bestCombo:0,xp:0,need:60,level:1,levelups:0,perks:{},charge:35,boost:0,strike:null,shake:0,ammo:30,reload:0,fire:0,recoil:0,marker:0,
    up:0,hy:0,vk:0,weapon:0,owned:[0],ammoBy:{},bought:{},shop:false,endless:false,build:-1,sel:null,selT:0,bs:null,near:99,ropen:null,dash:0,dashAll:.4,dashN:3,dashR:0,dashGap:0,pace:0,disco:0,discoCd:0,droneCd:0,talkT:5,multi:0,multiT:0,event:null,awards:{},yaw:0,pitch:0,camYaw:0,camPitch:.62,dist:11,walk:0,amp:0,throwT:0,starCd:0,nuke:null,nk:0,zoom:0,ess:0,cap:[],capN:0,thr:0,know:{},brew:null,brewOn:null,rune:[0,0,0],troph:[],fate:null,met:0,tut:0,tutT:0,hits:0,np:1,hd:0,seenWorld:false,speedNow:0,spdA:0,sitPose:2,poseT:0,tableV:false,tv:0,nx:null,nxW:-1,knifeCd:0,slamT:0,slamCd:0,bow:0,ct:null});
  hero.position.set(0,0,S.inMenu?15+YO:9.4);hero.rotation.set(0,0,0);hero.visible=true;gun.visible=false;fireHeld=false;shown='';showGun(0);$('hammer').classList.remove('sel');
  $('cross').style.display=$('ammo').style.display='none';$('map').textContent='Карта';$('speed').textContent='×1';
  guideOff($('gps'));$('tut').style.display='none';for(const id of['over','pause','levelup','shop','help','tutend','first'])$(id).style.display='none';$('buffs').innerHTML=$('panel').innerHTML='';cam.position.set(-3,11,0)}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
let best=store('ninja-maps2')||{};
const record=()=>Math.max(+store('ninja-best')||0,...Object.values(best).map(b=>b.s||0));
let page='home',helpFor='';
function show(p){page=p;$('start').dataset.page=p;if(p==='maps')cards();if(p==='clan')clanPage();{const o=store('ninja-save'),b=$('resumeRun');b.style.display=o&&MAPS[o.map]?'block':'none';if(o&&MAPS[o.map])b.textContent=`Продолжить: ${MAPS[o.map].n}, волна ${o.s.wave+1}`}$('record').textContent=record()?'Рекорд: '+record():''}
function cards(){const el=$('mapcards');el.innerHTML='';MAPS.forEach((m,i)=>{const b=document.createElement('button'),r=best[i];b.className='mapcard'+(i===mapId?' sel':'');
    b.innerHTML=`<img alt="" src="${(window.PREV||[])[i]||''}"><span class="st">${r&&r.m?'★'.repeat(r.m)+'☆'.repeat(3-r.m):''}</span><b>${m.n}</b><small>${m.d}</small><em>Сложность <i>${'■'.repeat(m.lvl)}</i><i class="dim">${'■'.repeat(5-m.lvl)}</i></em>${r?`<em>Рекорд ${r.s}</em>`:''}`;
    b.onclick=()=>{wake();if(mapId!==i){S.mapPick=i;setMap(i)}[...el.children].forEach((x,j)=>x.classList.toggle('sel',j===i))};el.appendChild(b)});const s=el.querySelector('.sel');s&&s.scrollIntoView({block:'nearest',inline:'center'})}
function menu(){if(S.isle)leaveIsle();else keepBuild();if(NET.on)leaveNet();$('gone').style.display=$('invite').style.display='none';hush();S.inMenu=true;S.started=false;init(S.diff??1);if(locked())document.exitPointerLock();$('start').style.display='flex';document.body.classList.add('inmenu');show('home')}
function start(diff=S.diff){S.inMenu=false;init(diff);resetBase();S.started=true;$('start').style.display='none';document.body.classList.remove('inmenu');banner('Строй базу! Атака будет с СЕВЕРА');if(HOST()){NETS.wtext='';NET.info.map=mapId;NET.info.diff=S.diff;for(const p of NET.peers.values())if(p.open)net.send(p,['init',{you:p.pid,map:mapId,diff:S.diff,info:NET.info,men:roster()}])}}
const KEYS={pc:[['Герой',[['W A S D','шаг короля'],['Shift','длинные рывки, пока держишь'],['Мышь','крутит камеру'],['Колесо','камера, зум прицела, выбор постройки'],['C','один рывок сквозь врагов'],['R','казнь ослабленного врага, когда над ним горит знак'],['Пробел','пропустить сцену добивания']]],
  ['Бой',[['ПКМ или E','прицел от первого лица'],['ЛКМ','удар мечом, а в прицеле огонь'],['Держать ЛКМ','поднять меч и расколоть землю вокруг'],['Q','бросок: граната, клинки или сюрикены'],['Держать Q','сменить, что бросаешь'],['6','отправить отряд ниндзя'],['8','дроны: с королём или над замком'],['R','перезарядка'],['Z','сменить оружие']]],
  ['Стройка',[['K','построить или укрепить стену, ворота'],['J','вся сторона сразу'],['L','ремонт'],['N','нанять воина у замка'],['O','войти в замок и выйти, даже во время боя (внутри K: действие)'],['7','пауза между волнами'],['Tab','пушки → ловушки → улучшения рядом → чистый вид'],['T / Y','сразу пушки или ловушки'],['1 – 5','выбрать, клик: поставить'],['U / I','улучшить пушку'],['X','продать']]],
  ['Умения и меню',[['F','лук: выбери зону и пусти ядерную стрелу'],['V','дискотека для зомби'],['B','магазин'],['G','начать волну раньше'],['Enter','сообщение друзьям в битве рода'],['M','вся карта'],['P / H','пауза, это окно']]]],
 tel:[['Бой',[['⌖','правый джойстик: прицел, огонь сам'],['💣','бросок, а если держать: граната, клинки, сюрикены'],['🥷','отправить отряд ниндзя'],['🛸','дроны: с королём или над замком'],['🏹','ядерная стрела: выбери зону, нажми ещё раз'],['↻','перезарядка'],['⇄','сменить оружие']]],
  ['Стройка',[['Нажми','на пушку, стену, ворота или замок: откроется карточка'],['🔨','пушки: нажми, куда ставить, и ещё раз, чтобы поставить'],['Ловушки','заборы, стены, колья, бочки на пути врага'],['Удар','нажми на экран рядом с врагом'],['⏳','пауза между волнами'],['✔','поставить']]],
  ['Умения',[['⚡','рывок сквозь врагов'],['💃','зомби танцуют 6 секунд'],['🛒','магазин'],['Два пальца','ближе и дальше'],['Миникарта','нажми: вся карта'],['Начать','бой раньше срока']]]]};
function helpBody(k){helpFor=k;document.querySelectorAll('[data-dev]').forEach(b=>b.classList.toggle('sel',b.dataset.dev===k));
  $('keys').innerHTML=(k==='tel'?'<div class="phone"><span class="l">Бег</span><span class="m">Веди пальцем:<br>камера</span><span class="r">Прицел</span><u>⚡</u><u>💣</u><u>🏹</u><u>🥷</u></div>':'')+KEYS[k].map(([t,l])=>`<section><h3>${t}</h3>${l.map(([a,b])=>`<p><kbd>${a}</kbd>${b}</p>`).join('')}</section>`).join('')+`<section><h3>Сколько живут враги</h3>${Object.entries(TYPES).filter(([k])=>k!=='boss').map(([k,t])=>`<p><kbd>${Math.round(t.hp*DF().hp)}</kbd>${t.n}</p>`).join('')}<p><kbd>${Math.round(BOSSHP[0]/2.1*DF().hp)}+</kbd>Боссы</p></section>`}
let afterHelp=null;
function help(on,then){if(on){if(S.started&&(S.over||S.choosing))return;afterHelp=then||null;S.helpPause=S.started&&!S.paused;if(S.helpPause)S.paused=true;fireHeld=false;if(locked())document.exitPointerLock();helpBody(helpFor||(touch?'tel':'pc'));$('helpok').textContent=then?'Понятно, в бой!':'Понятно';$('nohelp').checked=!!settings.nohelp;$('helpnote').style.display=then?'flex':'none';$('help').style.display='flex'}
  else{$('help').style.display='none';settings.nohelp=$('nohelp').checked;saveSet();if(S.helpPause)S.paused=false;S.helpPause=false;const f=afterHelp;afterHelp=null;f&&f()}}
const saveSet=()=>store('ninja-settings',settings);
const GFX=['Быстрая','Средняя','Высокая'];
function applySet(){setQuality(settings.gfx);room.setQuality(settings.gfx);document.querySelectorAll('[data-set=gfx]').forEach(b=>b.textContent='Графика: '+(settings.gfxPick?GFX[settings.gfx]:`Авто, сейчас ${GFX[settings.gfx].toLowerCase()}`));document.querySelectorAll('[data-set=fps]').forEach(b=>b.textContent='Счётчик кадров: '+(settings.fps?'вкл':'выкл'));document.querySelectorAll('[data-set=music]').forEach(b=>b.textContent='Музыка: '+(settings.music?'вкл':'выкл'));document.querySelectorAll('[data-set=voice]').forEach(b=>b.textContent='Голоса: '+(settings.voice!==false?'вкл':'выкл'));document.querySelectorAll('[data-set=guns]').forEach(b=>b.textContent='Орудия: '+['выкл','тихо','средне','громко'][settings.guns??2]);document.querySelectorAll('[data-set=cine]').forEach(b=>b.textContent='Сцены добивания: '+['часто','редко','выкл'][settings.cine||0]);document.querySelectorAll('[data-set=mute]').forEach(b=>b.textContent='Звук: '+(muted?'выкл':'вкл'));saveSet()}
document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{wake();const k=b.dataset.set;if(k==='gfx'){if(!settings.gfxPick){settings.gfxPick=1;settings.gfx=0}else if(settings.gfx<2)settings.gfx++;else{settings.gfxPick=0;settings.gfx=touch?1:2}}if(k==='cine')settings.cine=((settings.cine||0)+1)%3;if(k==='fps')settings.fps=!settings.fps;if(k==='music')settings.music=!settings.music;if(k==='voice')settings.voice=settings.voice===false;if(k==='guns'){settings.guns=((settings.guns??2)+1)%4;wake();gunSfx('siege',.3,1,0,6,0)}if(k==='mute')muted=!muted;applySet()});
const newbie=()=>!settings.trained&&!store('ninja-save')&&!record();
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{wake();if(b.dataset.go==='isle'){openIsle();return}if(b.dataset.go==='maps'&&page!=='maps'&&newbie()){$('first').style.display='flex';return}show(b.dataset.go)});
document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{wake();$('first').style.display='none';$('pause').style.display='none';train()});
$('knows').onclick=()=>{wake();settings.trained=1;saveSet();$('first').style.display='none';show('maps')};
$('tutgo').onclick=()=>{wake();S.tut=0;$('tutend').style.display='none';S.choosing=false;for(const k in keys)keys[k]=0;S.next=90;save();banner('Битва продолжается: волна 3')};$('tutmap').onclick=()=>{wake();menu();show('maps')};$('tutskip').onclick=$('tutx').onclick=()=>{wake();tutQuit()};
document.querySelectorAll('[data-help]').forEach(b=>b.onclick=()=>{wake();help(true)});document.querySelectorAll('[data-dev]').forEach(b=>b.onclick=()=>helpBody(b.dataset.dev));$('helpok').onclick=()=>{wake();help(false)};
document.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{S.diff=+b.dataset.diff;document.querySelectorAll('[data-diff]').forEach(x=>x.classList.toggle('sel',x===b))});
$('retry').onclick=async()=>{wake();if(await needIsle())resume()};$('resumeRun').onclick=async()=>{wake();if(await needIsle())resume()};
$('go').onclick=async()=>{wake();if(!await needIsle())return;settings.nohelp?start():help(true,()=>start())};
$('peace').onclick=()=>menu();
$('endless').onclick=()=>{S.over=false;S.endless=true;S.next=22;S.active=false;$('over').style.display='none';save();banner('БЕСКОНЕЧНАЯ БИТВА')};
// ===== the hall of clans: current battles, joining, founding a clan
const CREST=['M12 1l3 9v8h3v2h-4v3h-4v-3H6v-2h3v-8z','M2 20h20v-2H2zM2 6l5 5 5-8 5 8 5-5-2 10H4z','M12 2a9 9 0 0 0-5 16.4V22h10v-3.6A9 9 0 0 0 12 2zM8.5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 14l1.4 3h-2.8z','M5 22V9H4V3h3v2h3V3h4v2h3V3h3v6h-1v13h-5v-6h-4v6z','M12 1c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 0 2 1 3 2 3 1-3 0-6 2-9z','M15 2A10.5 10.5 0 1 0 22 17 9 9 0 0 1 15 2z','M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4zM12 5v13c3-1.500 5-4 5-7.500V6.700z','M11 1h2v22h-2zM14 3c5 0 8 3 8 8-3-2-5-2-8-1zM10 3C5 3 2 6 2 11c3-2 5-2 8-1z'];
const crest=(i,c)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="#${(COLORS[c]||COLORS[0]).toString(16).padStart(6,'0')}"><path fill-rule="evenodd" d="${CREST[i]||CREST[0]}"/></svg>`,safe=s=>String(s??'').replace(/[&<>"']/g,q=>'&#'+q.charCodeAt(0)+';');
let roomsT=0,found=null,wanted=new URLSearchParams(location.search).get('room')||'';const NEWC=Object.assign({clan:'',crest:0,max:4,diff:1,map:0,pass:''},store('bk-clan')||{});
const link=()=>location.origin+location.pathname.replace(/index\.html$/,'')+'?room='+NET.id;
function who(id='nick'){const n=cleanName($(id).value);if(!n)return'';settings.nick=n;saveSet();return n}
// a row of cloak colours
function colorRow(id,now,pick){const el=$(id);el.innerHTML='';COLORS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('background','#'+c.toString(16).padStart(6,'0'),'important');b.className=i===now?'sel':'';b.setAttribute('aria-label','Цвет '+(i+1));b.onclick=()=>{[...el.children].forEach((x,j)=>x.classList.toggle('sel',j===i));pick(i)};el.appendChild(b)})}
async function lookRooms(){if(!net.online()){$('rooms').innerHTML='<p class="none">Игра с друзьями работает на сайте игры. Здесь доступна одиночная битва.</p>';$('found').disabled=true;return}
  const l=await net.rooms();if(page!=='clan')return;found=l;if(wanted&&!l&&(NETS.tries=(NETS.tries||0)+1)<4){setTimeout(lookRooms,1500);return}if(!l){if(wanted){wanted='';$('wait').style.display='none'}$('rooms').innerHTML='<p class="none">Сервер не отвечает. Проверь интернет, список обновится сам.</p>';return}
  $('rooms').innerHTML=l.length?'':'<p class="none">Сейчас никто не сражается. Создай свой род и позови друзей.</p>';l.forEach(r=>{const b=document.createElement('button'),full=r.players>=r.max;b.className='roomrow'+(full?' off':'');b.innerHTML=`${crest(r.crest,r.color)}<b>${safe(r.clan)}</b><span>${safe(r.chief)}, ${MAPS[r.map]?MAPS[r.map].n:'карта'}, ${(DIFF[r.diff]||DIFF[1]).n.toLowerCase()}, ${r.wave?'волна '+r.wave:'готовится к бою'}</span><i>${r.players} из ${r.max}</i><em>${full?'Мест нет':r.locked?'Войти с паролем':'Войти'}</em>`;if(!full)b.onclick=()=>{wake();enter(r)};$('rooms').appendChild(b)});
  if(wanted){const r=l.find(r=>r.id===wanted);wanted='';$('wait').style.display='none';if(!r)sayAsk('Эта битва уже закончилась. Выбери другую или создай свой род.');else if(r.players>=r.max)sayAsk(`В роду «${r.clan}» все места заняты. Попроси главу добавить место или выбери другую битву.`);else enter(r)}}
function sayAsk(t){$('clannote').textContent=t;$('clannote').style.display=t?'block':'none'}
// the invitation: who calls, and who are you
function enter(r,err=''){const n=(settings.nick&&settings.nick!=='Король')?settings.nick:cleanName($('nick').value)==='Король'?'':cleanName($('nick').value);$('askcrest').innerHTML=crest(r.crest,r.color);$('asktitle').textContent=r.clan;$('askinfo').textContent=`${r.chief} зовёт тебя в бой. ${MAPS[r.map]?MAPS[r.map].n:'Карта'}, ${(DIFF[r.diff]||DIFF[1]).n.toLowerCase()}, ${r.wave?'волна '+r.wave:'бой ещё не начался'}. Игроков: ${r.players} из ${r.max}.`;$('askname').value=n;$('askpassl').style.display=r.locked?'':'none';$('askpass').value=err===net.ERR.pass?'':(NETS.typed||'');$('askerr').textContent=err;colorRow('askcolors',settings.color||0,c=>{settings.color=c;saveSet()});$('clanask').style.display='flex';(n?r.locked?$('askpass'):$('askgo'):$('askname')).focus();
  $('askgo').onclick=()=>{wake();if(!who('askname')){$('askerr').textContent=net.ERR.name;$('askname').focus();return}if(r.locked&&!$('askpass').value){$('askerr').textContent='Напиши пароль. Его знает глава рода';$('askpass').focus();return}NETS.typed=$('askpass').value;$('clanask').style.display='none';goIn(r,r.locked?$('askpass').value:'')}}
async function goIn(r,pass){if(!await needIsle())return;sayAsk('');saving++;$('wait').style.display='flex';$('waitt').textContent='Ищу дорогу к замку…';if(NET.on)leaveNet();const q=await net.joinRoom(r.id,pass,settings.nick||'Гость',settings.color||0,t=>$('waitt').textContent=t);if(q.ok){NET.pass=pass;return}$('wait').style.display='none';net.quit();if(NETS.halt){NETS.halt=false;return}if(q.err==='pass'){enter({...r,locked:1},net.ERR.pass);return}sayAsk(net.ERR[q.err]||net.ERR.link);lookRooms()}
async function foundClan(old){if(!who()){sayAsk(net.ERR.name);$('nick').focus();return}saving++;NET.nick=NET.color=undefined;BAN.clear();const pass=$('cpass').value.slice(0,40),info={clan:$('cname').value.trim().slice(0,24)||'Безымянный род',chief:settings.nick,crest:NEWC.crest,color:settings.color||0,map:old?old.map:+$('cmap').value,diff:old?old.s.diff:+$('cdiff').value,max:+$('cmax').value,players:1,wave:old?old.s.wave:0};Object.assign(NEWC,info,{pass:''});store('bk-clan',{clan:info.clan,crest:info.crest,max:info.max,diff:info.diff,map:info.map});
  $('wait').style.display='flex';$('waitt').textContent='Поднимаю знамя рода…';if(!await needIsle()){$('wait').style.display='none';return}const r=await net.openRoom(info,pass);$('wait').style.display='none';if(r.err){net.quit();sayAsk(net.ERR[r.err]||net.ERR.net);return}netUp();S.tut=0;if(old)resume('bk-clan-save');else{S.mapPick=info.map;start(info.diff)}S.quest=S.quest||0;banner(`Род «${info.clan}» собирается. Позови друзей!`);$('invite').style.display='flex';$('invlink').value=link();S.choosing=true}
function clanPage(){$('nick').value=settings.nick&&settings.nick!=='Король'?settings.nick:'';$('cname').value=NEWC.clan;$('cmax').value=NEWC.max;$('cdiff').value=NEWC.diff;if(!$('cmap').options.length)MAPS.forEach((m,i)=>$('cmap').add(new Option(m.n,i)));$('cmap').value=NEWC.map;
  const cr=()=>{$('crests').innerHTML='';CREST.forEach((_,i)=>{const b=document.createElement('button');b.innerHTML=crest(i,settings.color||0);b.className=i===NEWC.crest?'sel':'';b.setAttribute('aria-label','Герб '+(i+1));b.onclick=()=>{NEWC.crest=i;cr()};$('crests').appendChild(b)});colorRow('colors',settings.color||0,i=>{settings.color=i;saveSet();cr()})};cr();
  const o=store('bk-clan-save');$('clanold').style.display=o&&MAPS[o.map]&&net.online()?'':'none';if(o&&MAPS[o.map]){$('clanold').textContent=`Продолжить битву рода: ${MAPS[o.map].n}, волна ${o.s.wave+1}`;$('clanold').onclick=()=>{wake();foundClan(o)}}
  sayAsk('');$('rooms').innerHTML=net.online()?'<p class="none">Смотрю, кто сейчас сражается…</p>':'';lookRooms()}
$('found').onclick=()=>{wake();foundClan()};$('waitno').onclick=()=>{saving++;$('wait').style.display='none';NETS.halt=true;if(S.started&&!S.inMenu){for(const p of[...NET.peers.values()])net.drop(p,'left');net.quit();netDown();menu();NETS.halt=false;return}for(const p of[...NET.peers.values()])net.drop(p,'left');net.quit();netDown()};$('askno').onclick=()=>$('clanask').style.display='none';for(const id of['askpass','askname'])$(id).addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('askgo').click()});
for(const id of['nick','cname','cpass','invlink'])$(id).addEventListener('keydown',e=>e.stopPropagation());
const copyLink=async b=>{const t=link();try{await navigator.clipboard.writeText(t);b.textContent='Ссылка скопирована'}catch(e){$('invlink').select();try{document.execCommand('copy');b.textContent='Ссылка скопирована'}catch(x){}}setTimeout(()=>b.textContent='Скопировать ссылку',2200)};
$('invcopy').onclick=()=>copyLink($('invcopy'));$('invgo').onclick=()=>{wake();$('invite').style.display='none';S.choosing=false;for(const k in keys)keys[k]=0};
$('callfriend').onclick=()=>{$('invlink').value=link();$('pause').style.display='none';S.paused=false;$('invite').style.display='flex';S.choosing=true};
$('gonealone').onclick=()=>{wake();if($('levelup').style.display==='flex'){$('levelup').style.display='none';if(!S.picking)S.levelups++;S.picking=false}$('gone').style.display='none';S.choosing=false;S.hd=0;S.quest=99;calm();S.next=45;save();banner('Теперь замок держишь ты один')};$('gonemenu').onclick=()=>{wake();$('gone').style.display='none';S.choosing=false;S.started=false;menu()};
setInterval(()=>{if(page==='clan'&&S.inMenu&&!NET.on&&!wanted&&!document.hidden&&$('wait').style.display!=='flex'&&$('clanask').style.display!=='flex')lookRooms()},7000);
// only the recorded music: silence until it is unpacked
function music(){if(!ac)return;voiceStep();const war=S.started&&(S.active||S.isle&&S.fightT>0&&(S.hunt>2||S.ev||S.campOn||S.bossOn))&&!S.over&&!S.room;track(war?'battle':'hall',war?.34:S.room?.4:.22)}
function finish(win){evt(['end',win?1:0]);if(win&&!GUEST())store(saveKey(),null);{const o=GUEST()?null:store(saveKey());$('retry').style.display=!win&&o?'block':'none';if(o)$('retry').textContent=`Повторить с волны ${o.s.wave+1}`}setAim(false);S.over=true;if(locked())document.exitPointerLock();
  if(win)S.score+=Math.round(S.lives*150*DIFF[S.diff].mult);const was=best[mapId]||{s:0,m:0},isNew=S.score>was.s;
  const n=win?(S.lives>=DIFF[S.diff].lives*.9?3:S.lives>=DIFF[S.diff].lives*.5?2:1):0;
  best[mapId]={s:Math.max(was.s,S.score),m:Math.max(was.m,n)};store('ninja-maps2',best);$('choice').style.display=win&&!S.endless&&!GUEST()?'flex':'none';$('again').style.display=win&&!S.endless&&!GUEST()?'none':'';hush();say(win?'win':'lose',4,0);
  $('title').textContent=S.endless?`Бесконечный режим: волна ${S.wave}`:win?'Победа! База выстояла':'Зомби прорвались на базу';$('medals').textContent='★'.repeat(n)+'☆'.repeat(3-n);
  $('stats').innerHTML=`Счёт: <b>${S.score}</b>${isNew?' — новый рекорд!':''}<br>Карта: ${MAPS[mapId].n}<br>Волна ${S.wave}${S.endless?'':' из '+WAVES}<br>Уничтожено: ${S.kills}, лично героем: ${S.heroKills}<br>Лучшее комбо: ×${S.bestCombo}<br>Заработано монет: ${S.earned}<br>Уровень героя: ${S.level}`;
  $('over').style.display='flex';(win?[523,659,784,1046]:[300,240,180]).forEach((f,i)=>beep(f,.3,'square',.08,1,i*.18))}

// the palace has a ground floor, a curved flight of steps and a balcony; S.up says that the king is above the ground
let hx=0,hz=6;const above=()=>S.up&&S.hy>2.4;
function hqMove(p){const {R1,R2,RB,Y,A0,A1,COL}=HQ;let R0=Math.hypot(p.x,p.z)||.01,t=Math.atan2(p.x,p.z);if(t<0)t+=Math.PI*2;const put=v=>{p.x*=v/R0;p.z*=v/R0;R0=v},back=()=>{p.x=hx;p.z=hz},inS=t>A0&&t<A1,hs=inS?Y*(t-A0)/(A1-A0):0;
  if(R0>RB+.45)S.up=0;
  else if(!S.up){if(R0<R1+.45)put(R1+.45);if(inS&&R0<RB+.4){if(hs<.6){S.up=1;S.hy=hs}else if(Math.hypot(hx,hz)>=RB+.36)put(RB+.42);else back()}
    else for(const c of COL){const x=Math.sin(c)*(RB-.2),z=Math.cos(c)*(RB-.2),dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<.5&&d>0){p.x=x+dx/d*.5;p.z=z+dz/d*.5}}}
  if(S.up){const lo=inS?R1+.36:R2+.62,hi=RB-.36;if(R0>hi&&inS&&hs<.45&&R0>RB+.1)S.up=0;else{if(R0<lo)put(lo);if(R0>hi)put(hi);const hc=inS?hs:Y;if(!inS&&S.hy<.7)S.up=0;else if(Math.abs(hc-S.hy)>.75)back();else S.hy=hc}}
  hx=p.x;hz=p.z}
// trunks, stones and houses of the island push aside everyone who walks outside the yard
const iv=V();function landPush(p,r){iv.set(p.x+SITE.x,p.y+SITE.y,p.z+SITE.z);I.fl.push(iv,r);I.pl.push(iv,r);p.x=iv.x-SITE.x;p.z=iv.z-SITE.z}
// steep rocks and deep water stop the king
const hit0=z=>z.eng;let okx=0,okz=0;function landStop(p){const X=p.x+SITE.x,Z=p.z+SITE.z,bad=(x,z)=>ISL.slopeAt(x,z)>1.2&&ISL.pathAt(x,z)<.25||ISL.water(x,z)-ISL.Hq(x,z)>1.25;if(bad(X,Z)&&Math.hypot(p.x-okx,p.z-okz)<3){if(!bad(X,okz+SITE.z))p.z=okz;else if(!bad(okx+SITE.x,Z))p.x=okx;else{p.x=okx;p.z=okz}}okx=p.x;okz=p.z}
function fencePush(p,r){for(const t of traps)if(HOLD[t.k]&&Math.abs(t.x-p.x)<4&&Math.abs(t.z-p.z)<4){const c=Math.cos(t.rot),s=Math.sin(t.rot),dx=p.x-t.x,dz=p.z-t.z,u=dx*c-dz*s,v=dx*s+dz*c,L=2.05,W=.35+r;if(Math.abs(u)<L+r*.6&&Math.abs(v)<W){if(Math.abs(u)>L){const q=Math.sign(u)*(L+r*.6);p.x=t.x+q*c+v*s;p.z=t.z-q*s+v*c}else{const q=(v<0?-1:1)*W;p.x=t.x+u*c+q*s;p.z=t.z-u*s+q*c}}}}
function collide(p,r){if(S.isle)return;if(SITE&&off(p.x,p.z)){if(!(p===hero.position&&S.dash>0))fencePush(p,r);landPush(p,r);if(p===hero.position)landStop(p);for(const q of pads){if(q.slot)continue;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),m=.8+r;if(d<m&&d>0){p.x=q.x+dx/d*m;p.z=q.z+dz/d*m}}p.x=clamp(p.x,-LIM,LIM);p.z=clamp(p.z,-LIM,LIM);return}hqMove(p);for(const q of pads){if(q.slot)continue;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),m=.55+r;if(d<m&&d>0){p.x=q.x+dx/d*m;p.z=q.z+dz/d*m}}
  if(p.y<1)for(const q of PROPS){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),m=q.r+r;if(d<m&&d>0){p.x=q.x+dx/d*m;p.z=q.z+dz/d*m}}
  for(const q of slots){if(q.hp<=0)continue;if(q.type==='hq')continue;if(q.type==='corner'){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),m=1.35+r;if(d<m&&d>0){p.x=q.x+dx/d*m;p.z=q.z+dz/d*m}continue}
    const [u,v]=toL(q.side,p.x,p.z),A=YD-.65-r,B=YD+.75+r;const hits=q.type==='wall'?Math.abs(u-q.u)<WH+r:Math.abs(Math.abs(u)-2.15)<.4+r;if(hits&&v>A&&v<B){const [x,z]=toW(q.side,u,v<YD?A:B);p.x=x;p.z=z}}
  p.x=clamp(p.x,-LIM,LIM);p.z=clamp(p.z,-LIM,LIM)}
// behind a wall the hero climbs onto the walkway and shoots over it
function deckY(p){for(const s of sides)for(const q of[s.L,s.R])if(q.hp>0){const [u,v]=toL(q.side,p.x,p.z);if(Math.abs(u-q.u)<WH-.05&&v>6.9+YO&&v<8.7+YO)return 1.5;if(Math.sign(u)===Math.sign(q.u)&&v>5.35+YO&&v<=6.9+YO&&STAIRS.some(a=>Math.abs(Math.abs(u)-a)<.6))return 1.5*clamp((v-5.4-YO)/1.5,0,1)}return 0}
const walkway=deckY;
let lkT=0,lkS=0,lkZ=null;const slotA=V();function animate(dt,speed){if(S.cine){dt=S.cdt;speed=(S.cine.walk||0)*1.7}if((lkT-=dt)<=0){lkT=.25;lkZ=null;let bd=15;if(!S.room)for(const z of zombies)if(!z.dead){const d=z.g.position.distanceTo(hero.position);if(d<bd){bd=d;lkZ=z}}S.near=lkZ?bd:99}
  let look=null;if(lkZ&&!lkZ.dead){look=wrap(Math.atan2(lkZ.g.position.x-hero.position.x,lkZ.g.position.z-hero.position.z)-hero.rotation.y);if(Math.abs(look)>1.9)look=null}
  const isl=S.isle&&!S.room;if(isl){if((lkS-=dt)<=0){lkS=.4;king.snow=clamp((ISL.lay(4,hero.position.x,hero.position.z)-.12)*2.6,0,1)}}else king.snow=0;const ev=rig.update({look,dt,speed,yaw:hero.rotation.y,S,time:performance.now()/1000,ground:isl&&!S.air?ISL.H:null}),p=hero.position,inside=S.room;
  if(ev.step&&S.started&&!S.aim){const v=Math.min(1,speed/8);thud(.012+.01*v,inside?150:95);if(ev.scrape)0;if(!inside&&v>.35&&settings.gfx)fx.push({o:puff(V(p.x-Math.sin(hero.rotation.y)*.35,p.y+.12,p.z-Math.cos(hero.rotation.y)*.35),0x9a8a78,.3+.25*v,.2+.1*v),t:.4,s:.9,mat:1})}
  if(ev.lunge)smokeBurst(king,settings.gfx?14:6,1.1);
  if(ev.scrape&&!S.aim&&hero.visible){king.sword.localToWorld(slotA.set(0,1.41,0));if(slotA.y<p.y+.28)scrape(slotA.setY(p.y+.05),2+Math.floor(Math.random()*4))}
  if(ev.plant&&S.started&&!S.aim){const q=V(p.x+Math.sin(hero.rotation.y)*.5,p.y+.08,p.z+Math.cos(hero.rotation.y)*.5);thud(.22,60);sfx('sword',.05,.62,.5);if(!inside){burst(q,0xffa050,7,2.2,.35);burst(q,0x8a7a68,8,1.8,.45);fx.push({o:puff(q,0x9a8a78,.8,.4),t:.5,s:1.4,mat:1});S.shake=Math.max(S.shake,.12)}}
  hero.updateMatrixWorld();if(S.cine)CINE.after();if(hero.visible)king.wave(performance.now()/1000,0,dt,p.y);spear.visible=S.dash>0;if(spear.visible){const k=clamp(S.dash/S.dashAll,0,1);spear.material.opacity=.34*Math.sin(Math.PI*Math.min(1,k*1.05));spear.scale.set(1,1.1+.5*k,1);spear.rotation.y+=dt*9}rig.trail(dt,S.cine?CINE.hot():S.slash>0&&S.swing&&(k=>k>S.swing.tr[0]&&k<S.swing.tr[1])(1-S.slash/S.swing.T),S.cine||S.slash>0&&(S.fin||S.swing===SLAM)?1:0);kingSmoke(king,dt,hero.visible&&!S.aim&&!S.map,S.dash>0,S.cine?.09:S.slash>0&&S.swing!==FLICK?1:S.near<7?.7:S.near<15?.3:0,[.45,.85,1][settings.gfx])}

const glowSpot=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.6,'#888');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
// ===== what an enemy does next to its prey: rounds it, leaps, charges, steps back, covers itself
const foeTarget=[0,0,0],hopTo=(z,k,o)=>{z.act={k,t:0,T:ACTS[k],...o};z.tok=k==='back'||k==='block'?0:z.tok;if(HOST()&&z.id)evt(['m',z.id,k])};
function foePose(z,dt,hit,T){const h=hero.position;let at=null;if(T){foeTarget[0]=T.x;foeTarget[1]=T.king&&!T.remote?h.y:0;foeTarget[2]=T.z;at=foeTarget}else if((z.type!=='gold')&&!S.room&&Math.hypot(h.x-z.g.position.x,h.z-z.g.position.z)<13){foeTarget[0]=h.x;foeTarget[1]=h.y;foeTarget[2]=h.z;at=foeTarget}
  z.bar.visible=cam.position.distanceToSquared(z.g.position)>9;z.b.glow=z.type==='bomber'&&(hit||T&&Math.hypot(T.x-z.g.position.x,T.z-z.g.position.z)<6)?1+2.2*(Math.sin(performance.now()/45)>0?1:0):z.hide?0:1;foeAnim(z,dt,{hit:!!hit,at,far:z.far})}
const dusty=(p,n,r=1)=>{for(let i=0;i<n;i++)fx.push({o:puff(V(p.x+rand(-r,r),p.y+.25,p.z+rand(-r,r)),0x8a7a68,rand(.6,1.2)*Math.max(1,r*.7),.36),t:rand(.35,.6),s:1.8,mat:1})};
// returns where to go: null means "as usual"
function wits(z,p,dt,T,gd,go){const s=z.g.scale.x,n=z.tt||z.type,ty=z.type;z.mc=(z.mc??rand(.6,2.6))-dt;const a=z.act;
  if(a){const u=a.t/a.T;z.hitCd=Math.max(z.hitCd,.45);const face=k=>{z.g.rotation.y+=wrap(Math.atan2(T.x-p.x,T.z-p.z)-z.g.rotation.y)*Math.min(1,dt*k)};
    if(a.k==='leap'){if(u<.24)face(12);else{if(!a.v){const d=Math.max(.2,gd-.7),ta=Math.atan2(T.x-p.x,T.z-p.z);a.v=Math.min(d,7)/(a.T*.74);a.a=ta;if(!a.s){a.s=1;gs(z.T.quad?'hound':'roar',V(p.x,p.y+1,p.z),.4,z.T.quad?rand(.95,1.15):1.5,.2)}}go(Math.sin(a.a)*a.v*dt,Math.cos(a.a)*a.v*dt);if(u>.72&&!a.d&&gd<1+.6*s){a.d=1;bite(z,T)}if(u>.93&&!a.l){a.l=1;dusty(p,3,.4)}}}
    else if(a.k==='charge'){if(u<.2)face(9);else if(!a.d){if(a.a===undefined)a.a=Math.atan2(T.x-p.x,T.z-p.z);a.a+=clamp(wrap(Math.atan2(T.x-p.x,T.z-p.z)-a.a),-.9*dt,.9*dt);z.g.rotation.y=a.a;const v=(ty==='boss'||ty==='ram'?6.4:7.4)*dt;if(go(Math.sin(a.a)*v,Math.cos(a.a)*v)===false){a.t=a.T;z.stun=Math.max(z.stun,.9);z.sst=0;S.shake=Math.max(S.shake,.2);thud(.6,60)}if((a.q=(a.q||0)-dt)<0){a.q=.13;dusty(p,1,.3*s)}if(gd<.75+.62*s){a.d=1;a.t=Math.max(a.t,a.T-.3);bite(z,T);S.shake=Math.max(S.shake,.5);thud(.8,46);if(T===KING&&S.dash<=0){const f=a.a;S.dash=.16;S.dashAll=.16;S.dashDir=f;S.dashHit=new Set(zombies)}}}}
    else if(a.k==='smash'){if(u<.6)face(4);if(!z.chief&&s>1.3){const m=z.zn||(z.zn=smashZ.find(m=>!m.visible));if(m){const w=clamp(u/.8,0,1);m.visible=u<.8;m.position.set(p.x,p.y,p.z);m.scale.setScalar(1.5+1.05*s);m.k=w;m.material.opacity=Math.min(1,w*4)}if(u>=.8&&m){m.visible=false;z.zn=null}}if(u>.8&&!a.d){a.d=1;const R=1.5+1.05*s;ringAt(V(p.x,p.y+.12,p.z),R,0xff6a2a,.34);dusty(p,7,R*.6);S.shake=Math.max(S.shake,.45);thud(.9,42);sfx('cannon',.22,.7,.1);if(gd<R&&!(T===KING&&S.air))bite(z,T,R)}}
    else if(a.k==='back')go(-Math.sin(z.g.rotation.y)*4.6*dt,-Math.cos(z.g.rotation.y)*4.6*dt);
    else if(a.k==='phase'){if(u>.5&&!a.d){a.d=1;const r=1.9,b=(T===KING?hero.rotation.y:0)+Math.PI,x=T.x+Math.sin(b)*r-p.x,q=T.z+Math.cos(b)*r-p.z;go(x,q,1);z.g.rotation.y=Math.atan2(T.x-p.x,T.z-p.z);z.hitCd=.5;gs('wraith',V(p.x,p.y+1,p.z),.4,1.2,.5)}}
    else if(a.k==='block'||a.k==='roar'||a.k==='cast')face(6);
    return{busy:1}}
  if(z.stun>0||z.roar>0||z.slow>0&&ty!=='boss')return null;
  const wait=z.mc<=0;
  if(wait&&(ty==='hound'&&gd>2.4&&gd<6.5||ty==='run'&&gd>2.6&&gd<5.6&&Math.random()<.5||n==='stump'&&gd>2&&gd<4.4)){z.mc=rand(3,5.5);hopTo(z,'leap',{h:z.T.quad?.95:1.05});return{busy:1}}
  if(wait&&(ty==='brute'&&!z.chief||ty==='boss'||ty==='ram')&&gd>3.6&&gd<11){z.mc=rand(6,10);hopTo(z,'charge');gs('roar',V(p.x,p.y+1,p.z),.5,ty==='boss'?.7:.95,.3);return{busy:1}}
  if(wait&&(ty==='brute'&&!z.chief||ty==='boss'||ty==='blob')&&gd<1.7+.8*s&&Math.random()<.6){z.mc=rand(4,7);hopTo(z,'smash');return{busy:1}}
  if(wait&&ty==='ghost'&&gd<6&&gd>1.6){z.mc=rand(6,9);hopTo(z,'phase');return{busy:1}}
  if(wait&&(ty==='skel'||ty==='spit')&&gd<3.4){z.mc=rand(2.2,3.6);hopTo(z,'back');return{busy:1}}
  // sees the sword coming
  if(T===KING&&S.slash>0&&S.cut&&gd<3.2&&gd>1.1&&!z.sawS){z.sawS=1;if(ty==='shield'&&!z.act&&Math.random()<.6){hopTo(z,'block');return{busy:1}}if((ty==='run'||ty==='hound')&&!z.tok&&Math.random()<.4){hopTo(z,'back');return{busy:1}}}else if(S.slash<=0)z.sawS=0;
  // those who wait for their turn walk round the prey and do not take their eyes off it
  if(!z.tok&&gd<(ty==='hound'?6:3.6)&&gd>1&&(ty==='hound'||ty==='run'||ty==='armor'||ty==='shield'||ty==='flyer')){const w=ty==='hound'?3.9:2.4,b=Math.atan2(p.x-T.x,p.z-T.z)+(z.off>0?.55:-.55);return{x:T.x+Math.sin(b)*w*Math.max(1,s*.8),z:T.z+Math.cos(b)*w*Math.max(1,s*.8),face:1,k:ty==='hound'?.62:.7}}
  return null}
// everything that fights by itself: guns, waves, enemies
function fxStep(dt){
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(f.b){const k=1-f.t/f.b;f.o.scale.setScalar(.45+.75*k);f.o.material.opacity=.6*(1-k)}if(f.s){f.o.position.y+=dt*1.6;f.o.scale.addScalar(dt*f.s);f.o.material.opacity*=Math.exp(-dt*2.6)}if(f.v){f.v.y-=14*dt;f.o.position.addScaledVector(f.v,dt);const fy=S.isle?ISL.Hq(f.o.position.x,f.o.position.z)+.05:GY(f.o.position.x,f.o.position.z)+.06;if(f.o.position.y<fy){f.o.position.y=fy;f.v.set(0,0,0)}f.o.rotation.x+=dt*9}
    if((f.t-=dt)<0){scene.remove(f.o);if(f.own){f.o.geometry.dispose();f.o.material.dispose()}else if(f.mat)f.o.material.dispose();fx.splice(i,1)}}}
function battle(dt){
  towers(dt);extras(dt);FX.step(dt);for(const z of zombies)if(z.frz>0)z.frz-=dt;FX.crust(S.room?[]:zombies.filter(z=>!z.dead&&(z.slow>0||z.frz>0)));
  fallStep(dt);
  fxStep(dt);
  for(let i=stars.length-1;i>=0;i--){const s=stars[i];s.life-=dt;s.g.rotation.y+=dt*25;const v=chest(s.t).sub(s.g.position),d=v.length();
    if(d<.6||s.life<0||s.t.dead){if(d<.6)damage(s.t,(60+RK()*7)*heroMul(),'star');scene.remove(s.g);stars.splice(i,1);continue}
    s.g.position.addScaledVector(v.normalize(),Math.min(d,26*dt))}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t-=dt;d.g.rotation.y+=dt*1.5;
    const got=!S.room&&S.down<=0&&Math.hypot(d.g.position.x-hero.position.x,d.g.position.z-hero.position.z)<1.7;
    if(got&&GUEST()){if(!d.asked){d.asked=1;rpc('take',d.id)}continue}if(d.t<0&&GUEST())continue;
    if(got){const text=LOOT[Math.floor(Math.random()*LOOT.length)]();banner('Сундук: '+text);coinSound(true);burst(atY(d.g.position.clone(),1),0xffd35a,24,6,.8)}
    if(got||d.t<0){scene.remove(d.g);drops.splice(i,1)}}
  // the lookouts notice the enemy, the horde can be heard
  if(S.active){if(!S.seen&&(S.seenT=(S.seenT||0)-dt)<=0){S.seenT=.3;if(zombies.some(z=>!z.dead&&!z.alt&&Math.hypot(z.g.position.x,z.g.position.z)<30+YO)){S.seen=true;if(squad.length||troops.length){say('see',1,10);if(Math.random()<.4)say('arms',1,30)}}}
    if(S.airT>0&&(S.airT-=dt)<=0&&squad.length)say('air',2,20);const near=zombies.reduce((n,z)=>n+(!z.dead&&z.g.position.distanceToSquared(hero.position)<340?1:0),0);if(near>2)sfx('horde',Math.min(.3,.05+near*.016),rand(.9,1.1),4.2)}
  // waves
  // nobody may simply wait at the gates of the dead: their heat burns
  if(S.active&&!S.room&&S.down<=0){let near=false;for(const s of ORDER.slice(0,S.sides)){const [x,z]=routes()[s][0];if(Math.hypot(x-hero.position.x,z-hero.position.z)<9.5)near=true}S.hot=Math.max(0,Math.min(3,(S.hot||0)+(near?dt:-dt*2)));
    if(near&&S.hot>.7){S.hp-=15*DF().d*dt;if((S.hotT=(S.hotT||0)-dt)<=0){S.hotT=.55;hurt();fx.push({o:puff(G_(hero.position.x+rand(-.5,.5),1,hero.position.z+rand(-.5,.5)),0xff5a2a,1.1,.6,true),t:.5,s:1.3,mat:1})}if((S.hotB||0)<S.wave){S.hotB=S.wave;banner('Жар врат сжигает тебя! Отойди от портала')}}}
  if(GUEST()){}else if(S.queue.length){if((S.spawnT-=dt)<=0&&zombies.length<(touch?85:130)){const size=3+Math.floor(S.wave/4),mean=waveT(S.wave)/crowdN(S.wave);if((S.pk=(S.pk||size)-1)>0)S.spawnT=Math.min(mean,rand(.2,.45));else{S.pk=size;S.spawnT=Math.max(.7,(mean-.33)*size)}spawn(S.queue.shift(),S.wave)}}
  else if(ready()){if(!S.active&&squad.length&&S.wave&&(S.idleT=(S.idleT||25)-dt)<=0){S.idleT=rand(45,80);say('idle',0,40)}if(S.active)waveCleared();if(S.next<=0)S.next=22;if(!holding())S.next-=dt;if(S.next<=0){S.next=0;nextWave()}}
  for(let i=zombies.length-1;i>=0;i--){const z=zombies[i],p=z.g.position;
    const gone=()=>{scene.remove(z.g);z.own.forEach(m=>m.dispose());zombies.splice(i,1)};
    if(z.cine)continue;if(z.dead){if(foeDead(z,dt,zombies.length>70))gone();continue}
    if(z.born<1){z.born=Math.min(1,z.born+dt*2.2);z.g.scale.setScalar(z.T.size*(.25+.75*z.born))}
    z.hit-=dt;z.slow-=dt;z.stun-=dt;z.sst=(z.sst||0)-dt;
    if(z.burn>0){z.burn-=dt;if(Math.random()<dt*5)burst(chest(z),0xff8a2a,1,2,.5);damage(z,z.burnD*dt,'burn');if(z.dead)continue}else z.burnD=0;
    if(z.type==='shaman'&&!GUEST()&&(z.healT-=dt)<=0){z.healT=2.2;if(!z.act&&zombies.some(q=>!q.dead&&q!==z&&q.hp<q.max&&q.g.position.distanceTo(p)<5))hopTo(z,'cast');for(const q of zombies)if(!q.dead&&q!==z&&q.hp<q.max&&q.g.position.distanceTo(p)<5){q.hp=Math.min(q.max,q.hp+q.max*(q.type==='boss'?.02:.1));q.fill.scale.x=q.hp/q.max;line(chest(z).add(V(.4,.8,0)),chest(q),0xb47cff,.2,.05)}}
    z.own.forEach(m=>m.emissive.setHex(z.hit>0?0x4a0f0c:z.stun>0&&!(z.sst>0)?0x5a4a90:z.slow>0?0x103850:z.burn>0?0x7a2a00:z.T.em||0));
    if(S.disco>0&&z.type!=='boss'){const b=S.disco*12+z.t;p.y=GY(p.x,p.z)+Math.abs(Math.sin(b))*.5;z.g.rotation.y+=dt*5*(z.off>0?1:-1);z.own[1].emissive.setHSL((b*.1)%1,.8,.25);if(!z.act)z.act={k:Math.floor(b)%2?'cast':'roar',t:0,T:.7};foePose(z,dt,null,null);continue}
    const gy=SITE?GY(p.x,p.z):0,ox=p.x,oz=p.z;p.y=gy+(z.alt?z.alt+Math.sin(z.t*1.4)*.25:0);if(z.type==='boss'&&!GUEST())bossSkill(z,p,dt);z.rage-=dt;
    const way=z.way,k=z.stun>0?0:z.slow>0?(z.type==='boss'?.75:.5):z.rage>0?2.3:1,sp=z.sp*k*dt*(S.brewOn==='frost'?.72:1)*(z.prey?z.roar>0?0:1.28:1),[u,v]=toL(z.side,p.x,p.z),lastLeg=z.w>=way.length-1;let tx,tz,hit=null,wit=null;const G=GUEST(),T=G?null:hunt(z,p,dt);z.far=false;
    if(z.hv||z.hy>0){z.hv-=17*dt;z.hy=Math.max(0,(z.hy||0)+z.hv*dt);if(!z.hy){z.hv=0;burst(G_(p.x,.1,p.z),0x8a7a68,4,2,.3)}p.y+=z.hy}
    if(G){guestMove(z,p,dt);tx=p.x+Math.sin(z.nry);tz=p.z+Math.cos(z.nry);hit=z.nf&1?DUM:null;z.far=!!(z.nf&64)}
    else if(T){const gx=T.x-p.x,gz=T.z-p.z,gd=Math.hypot(gx,gz)||1,s=z.g.scale.x,go=(x,q,jump)=>{const nx=p.x+x,nz=p.z+q;if(yardIn(nx,nz)!==yardIn(p.x,p.z)||Math.hypot(nx,nz)<4.6||!SITE&&!jump&&!yardIn(p.x,p.z)&&roadDist(z.way,nx,nz)>6.5||SITE&&off(nx,nz)&&WAY.blocked(nx,nz))return false;p.x=nx;p.z=nz},W=wits(z,p,dt,T,gd,go);wit=W;const ra=z.type==='spit'?7.5:z.type==='skel'?9:0,near=ra||(T.king?.62+.5*s:.75+.5*s);tx=T.x;tz=T.z;
      if(W){if(W.busy){tx=p.x+Math.sin(z.g.rotation.y);tz=p.z+Math.cos(z.g.rotation.y)}else{tx=W.x;tz=W.z}}
      else if(gd<near){if(T.king&&!ra&&!z.tok&&z.type!=='boss'&&z.type!=='brute'&&zombies.reduce((n,q)=>n+(q.tok&&!q.dead?1:0),0)>=DF().tok){const a=Math.atan2(-gx,-gz)+(z.off>0?.5:-.5);tx=T.x+Math.sin(a)*(near+.7);tz=T.z+Math.cos(a)*(near+.7);z.hitCd=Math.max(z.hitCd,.6)}else{hit=T;z.tok=T.king?1:0}}
      else if(gd<9&&gd>4&&!ra){const w=Math.min(2.6,(gd-3)*.6)*z.off;tx=T.x+gz/gd*w;tz=T.z-gx/gd*w}
      else if(gd<4&&!ra){// they spread around the victim instead of standing in a line
        const a=Math.atan2(-gx,-gz)+z.off*1.3;tx=T.x+Math.sin(a)*near*.85;tz=T.z+Math.cos(a)*near*.85}
      for(const q of zombies)if(q!==z&&q.prey&&!q.dead){const o=q.g.position,ax=p.x-o.x,az=p.z-o.z,l=Math.hypot(ax,az),m=.42*(s+q.g.scale.x);if(l<m&&l>.001){p.x+=ax/l*(m-l)*Math.min(1,dt*5);p.z+=az/l*(m-l)*Math.min(1,dt*5)}}}
    else if(z.alt){tx=tz=0;if(Math.hypot(p.x,p.z)<4.2){S.lives=Math.max(0,S.lives-z.T.cost);S.leaked++;pop(V(0,5,0),'−'+z.T.cost,'crit');gone();beep(60,.4,'square',.15);S.shake=.35;hurt();continue}}
    else if(!lastLeg&&SITE){const n=z.nx||(z.nx=[p.x,p.z]);if((z.nt=(z.nt||0)-dt)<=0){z.nt=rand(.2,.4);WAY.next(z.side,p.x,p.z,3,n);z.fd=WAY.at(z.side,p.x,p.z);/* caught between stones: he forces his way */if(hit0(z)||z.stun>0||z.fd<(z.fb??1e9)-1){z.fb=z.fd;z.fbT=0}else if((z.fbT=(z.fbT||0)+.3)>2.1){z.gh=2.6;z.fbT=0;z.fb=z.fd}if(z.fd<5||z.fd>1e8&&Math.hypot(p.x,p.z)<24+YO)z.w=way.length-1}const ex=n[0]-p.x,ez=n[1]-p.z,l=Math.hypot(ex,ez)||1,w=z.gh>0?0:z.fd>16?z.off*1.9:z.off*.6;z.gh=(z.gh||0)-dt;tx=n[0]+ez/l*w;tz=n[1]-ex/l*w}
    else if(!lastLeg){const [wx,wz]=way[z.w],hor=wz===way[z.w-1][1];tx=wx+(hor?0:z.off);tz=wz+(hor?z.off:0)}
    else if(z.in){tx=tz=0;if(Math.hypot(p.x,p.z)<4.2){S.lives=Math.max(0,S.lives-z.T.cost);S.leaked++;pop(V(0,5,0),'−'+z.T.cost,'crit');gone();beep(60,.4,'square',.15);S.shake=.35;hurt();continue}}
    else{if(SITE&&v>24+YO){z.w=1;continue}if(z.type==='gold'&&v<12+YO){banner('Золотой зомби сбежал!');gone();continue}
      // the first gap in this side lets everyone in; otherwise they break what is in front of them
      const B=sides[z.side],name=['gate','L','R'].find(n=>B[n].hp<=0)||(z.type==='ram'?'gate':z.pick),q=B[name],tu=q.u+z.off*(name==='gate'?1:4);
      if((z.type==='spit'&&v<17+YO||z.type==='skel'&&v<19.5+YO)&&q.hp>0&&v>11+YO){hit=q;z.far=true}
      else if(v>14.5+YO)[tx,tz]=toW(z.side,z.off,13+YO);else if(v>8+YO&&(v>10.75+YO||Math.abs(u-tu)>.7))[tx,tz]=toW(z.side,tu,10.4+YO);else if(q.hp>0&&v>8+YO)hit=q;else if(v>6.7+YO)[tx,tz]=toW(z.side,tu,6+YO);else{z.in=1;tx=tz=0}}
    if(hit&&!T&&!G){const [a,b]=toW(z.side,u,8+YO);tx=a;tz=b}if(hit){if(!z.eng){z.eng=1;z.hitCd=Math.max(z.hitCd,.62)}}else z.eng=0;
    const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)||1;
    if(!G&&!hit&&!z.alt&&z.type!=='gold'&&z.type!=='ghost'&&v>11+YO)for(const t of traps)if(SITE?HOLD[t.k]&&crosses(t,p,dx/d,dz/d,.75+.45*z.g.scale.x):t.k===0){if(SITE){hit=t;if(t.k===7&&(t.pr=(t.pr||0)-dt)<=0){t.pr=.5;damage(z,10+z.max*.03,'burn')}break}const ax=t.x-p.x,az=t.z-p.z,f=(ax*dx+az*dz)/d;if(f>-.2&&f<1.25&&Math.abs(ax*dz-az*dx)/d<2.3){hit=t;break}}
    if(!G&&!hit&&!z.alt&&z.type!=='gold')for(const m of troops)if(m.hp>0&&Math.hypot(m.x-p.x,m.z-p.z)<.75+.5*z.g.scale.x){hit=m;break}
    {const a=hit&&(hit.unit||hit.king)?Math.atan2(hit.x-p.x,hit.z-p.z):wit&&wit.face?Math.atan2(T.x-p.x,T.z-p.z):Math.atan2(dx,dz);if(!(wit&&wit.busy))z.g.rotation.y+=wrap(a-z.g.rotation.y)*(z.prey||z.turnT>0?Math.min(1,dt*11):1);z.turnT=z.prey?.5:(z.turnT||0)-dt}
    foePose(z,dt,hit,T||(G&&z.nf&2?KING:null));
    if(G){if(hit)z.hitCd=Math.max(0,z.hitCd-dt)}
    else if(hit){if(k&&(z.hitCd-=dt)<=0){z.hitCd=1;if(hit.king&&z.type!=='spit'&&z.type!=='skel'){bite(z,hit);if(z.type!=='bomber')continue;damage(z,z.hp+1,'tower');continue}z.mv=Math.floor(rand(0,3));if(z.type==='spit'||z.type==='skel'){const sk=z.type==='skel',a=chest(z).add(V(0,sk?.1:.4,0)),n=(sk?13:22)*EDM(),e=G_(hit.x+rand(-1.5,1.5),rand(1,1.8),hit.z+rand(-.4,.4)),u=hit.unit;evt(['a',z.id,r1(e.x),r1(e.y),r1(e.z),sk?1:0]);z.hitCd=sk?1.9:1.6;if(sk)gs('sword',a,.16,2.3,.12);FX.shoot(sk?'arrow':'acid',{a,to:()=>u?e.set(hit.x,1.1,hit.z):e,arc:sk?1.6:2.4,hit:p=>{if(!sk){FX.sparks(p,9,[.7,1.5,.15],3,.16,.5);splat(atY(p.clone(),0),0x5a8a1a,1)}else FX.sparks(p,3,[.8,.7,.5],2,.07,.2);if(hit.king){if(kingUp()&&S.dash<=0&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<1.1){if(S.slash>0&&S.swing!==FLICK&&Math.random()<.7){sfx('clang',.22,1.4,.08);FX.sparks(p,6,[2,1.4,.5],4,.08,.2)}else{S.hp-=(sk?6:9)*DF().d;hurt();S.shake=Math.max(S.shake,.18)}}}else if(hit.hp>0)strike(hit,n)}});continue}if(z.type==='bomber'){strike(hit,130*EDM());damage(z,z.hp+1,'tower');continue}if(S.rune[2]&&hit.side!==undefined&&hit.type){damage(z,(24+RK()*7)*S.rune[2],'tower');line(G_(hit.x,1.2,hit.z),chest(z),0x5ab4ff,.12,.05);if(z.dead)continue}strike(hit,({run:6,hound:7,shield:18,ghost:15,blob:20,blobs:7,armor:13,brute:36,boss:90,shaman:6,spit:22,ram:125}[z.type]||9)*EDM())}}
    else if(wit&&wit.busy){}
    else if(T){const v=Math.min(sp*(wit&&wit.k||1),d),nx=p.x+dx/d*v,nz=p.z+dz/d*v;if(yardIn(nx,nz)!==yardIn(p.x,p.z)||Math.hypot(nx,nz)<4.6){z.tired=3;lose(z)}else{p.x=nx;p.z=nz}}
    else if(d<=sp+.1&&!lastLeg&&!z.alt&&!SITE)z.w++;
    else{p.x+=dx/d*Math.min(sp,d);p.z+=dz/d*Math.min(sp,d)}
    if(SITE&&!z.alt&&!G&&!(z.gh>0)&&off(p.x,p.z)){landPush(p,.3*z.g.scale.x);if(WAY.blocked(p.x,p.z)&&!WAY.blocked(ox,oz)){if(!WAY.blocked(p.x,oz))p.z=oz;else if(!WAY.blocked(ox,p.z))p.x=ox;else{p.x=ox;p.z=oz;z.off*=-.8}}}
    if(SITE)z.prog=1000-(lastLeg||z.alt?Math.hypot(p.x,p.z):Math.min(900,z.fd||900));else{let left=lastLeg||z.alt?Math.hypot(p.x,p.z):d;if(!z.alt)for(let i=z.w+1;i<way.length;i++)left+=Math.abs(way[i][0]-way[i-1][0])+Math.abs(way[i][1]-way[i-1][1]);z.prog=1000-left}z.cd-=dt;
    if(!S.room&&S.down<=0&&S.dash<=0&&z.type!=='gold'&&!z.prey&&z.cd<=0&&hero.position.y-GY(hero.position.x,hero.position.z)<.8&&!z.alt&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<.6+.45*z.g.scale.x){z.cd=1;S.hp-=z.type==='boss'?30:z.type==='brute'?18:8;hurt();S.shake=Math.max(S.shake,.3);beep(80,.2,'sawtooth',.12)}}
}
// the world outside is hidden while the king is in the castle; this lets it live for a moment
function inWorld(fn){if(!S.room)return fn();const own=new Set(scene.children.filter(o=>o.visible));for(const o of hidden)o.visible=true;try{fn()}finally{hidden=scene.children.filter(o=>o.visible&&!own.has(o)&&!o.isLight&&o.type!=='Object3D');for(const o of hidden)o.visible=false}}
// ===== hunters: whoever stands on the road or next to it is attacked first, then the march goes on
const KING={king:true,hp:1,get x(){return hero.position.x},get z(){return hero.position.z}},SIGHT={hound:11,run:9.5,boss:9,spit:10,skel:11,ghost:7.5,brute:7,shield:7,blob:6,blobs:7,shaman:6},yardIn=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<7.4+YO;
const kingUp=()=>!S.room&&S.down<=0&&(S.isle||hero.position.y-GY(hero.position.x,hero.position.z)<.8)&&!S.nuke&&!FROZE();
function canHunt(z,T,r){const p=z.g.position;if(T.king?!(T.remote?T.up&&REM.has(T.remote):kingUp())||z.tired>0:T.hp<=0)return false;const x=T.x,y=T.z;if(Math.hypot(x-p.x,y-p.z)>r)return false;const me=yardIn(p.x,p.z);if(yardIn(x,y)!==me)return false;
  if(!me)return SITE?!WAY.blocked(x,y):roadDist(z.way,x,y)<5.5;
  // inside the yard the castle must not stand between them
  const dx=x-p.x,dy=y-p.z,l=dx*dx+dy*dy||1,k=clamp(-(p.x*dx+p.z*dy)/l,0,1);return Math.hypot(p.x+dx*k,p.z+dy*k)>4.9}
function lose(z){z.prey=null;z.tok=0;z.chase=0;if(SITE){z.nt=0;if(!z.in&&off(z.g.position.x,z.g.position.z)&&toL(z.side,z.g.position.x,z.g.position.z)[1]>18+YO)z.w=1;return}
  // back to the road: the nearest of this stretch and the next one
  if(!z.in&&z.w<z.way.length-1){const p=z.g.position,D=k=>roadDist([z.way[k-1],z.way[k]],p.x,p.z);if(D(z.w+1)<D(z.w))z.w++}}
function hunt(z,p,dt){if(z.alt||z.type==='gold'||z.type==='ram'||z.born<1)return null;z.tired=(z.tired||0)-dt;z.roar=(z.roar||0)-dt;const R=SIGHT[z.type]||7.5;
  if(z.prey&&!canHunt(z,z.prey,R+3.5))lose(z);
  if((z.look=(z.look||0)-dt)<=0){z.look=rand(.2,.4);let b=null,bd=z.prey?Math.hypot(z.prey.x-p.x,z.prey.z-p.z)-1.6:R;for(const T of[KING,...remotes(),...troops]){if(T===z.prey)continue;const d=Math.hypot(T.x-p.x,T.z-p.z);if(d<bd&&canHunt(z,T,R)){bd=d;b=T}}
    if(b){if(!z.prey){z.roar=z.type==='boss'?.7:rand(.25,.45);if((S.growlT||0)<performance.now()){S.growlT=performance.now()+2600;sfx(z.T.quad?'hound':'roar',z.type==='boss'?.5:.13,z.T.quad?rand(.9,1.1):rand(1.35,1.75),1)}}z.prey=b;z.tok=0;z.chase=0}}
  const T=z.prey;if(!T)return null;if(T.king){z.chase=Math.hypot(T.x-p.x,T.z-p.z)>2.6?(z.chase||0)+dt:0;if(z.chase>7){z.tired=6;lose(z);return null}}return T}
// the blow lands: the king can dash away from it, or turn it aside with a moving sword
function bite(z,T,wide=0){if(T&&T.remote){z.tok=0;z.mv=Math.floor(rand(0,3));evtTo(T.remote,['b',z.id]);return}const h=hero.position,p=z.g.position,d=Math.hypot(h.x-p.x,h.z-p.z);z.tok=0;z.mv=Math.floor(rand(0,3));if(S.cine||!kingUp()||S.dash>0||d>Math.max(wide,1.1+.6*z.g.scale.x+(GUEST()?.8:0)))return;
  const heavy=z.type==='boss'||z.type==='brute',face=Math.abs(wrap(Math.atan2(p.x-h.x,p.z-h.z)-hero.rotation.y))<1.5;
  if(!heavy&&S.slash>0&&S.swing!==FLICK&&face&&Math.random()<DF().par){const c=V((h.x+p.x)/2,h.y+1.35,(h.z+p.z)/2);for(let i=0;i<8;i++)fx.push({o:puff(c,i%2?0xffe0a0:0xffa040,.1,1,true),t:rand(.15,.3),mat:1,v:V(rand(-4,4),rand(1,4.5),rand(-4,4))});flashAt(c,8,0xffc070);sfx('clang',.3,rand(1,1.3),.08);z.stun=Math.max(z.stun,.55);z.sst=.7;z.fk=.34;z.fs=rand(-1,1);return}
  S.hp-=({boss:30,brute:18,shield:12,hound:7,blobs:5,run:7}[z.type]||8)*DF().d;hurt();S.shake=Math.max(S.shake,heavy?.42:.26);beep(80,.2,'sawtooth',.12);if(heavy){const f=Math.atan2(h.x-p.x,h.z-p.z);h.x+=Math.sin(f)*.7;h.z+=Math.cos(f)*.7;collide(h,.4);burst(G_(h.x,.2,h.z),0x8a7a68,10,4,.5);thud(.7,50)}}
function step(dt){
  if(!S.started||S.over||!NET.on&&(S.paused||S.choosing))return;stepIn(dt);tutStep(dt);hintStep(dt)}
function stepIn(dt){
  if(S.isle){isleStep(dt);return}
  if(S.levelups>0&&!S.cine&&!S.choosing&&!S.paused&&!S.nuke&&!nuke.busy()&&!falling.length){offer();return}
  if(S.wantCon>0&&!S.cine&&!S.choosing&&!S.nuke&&(S.wantCon-=dt)<=0){S.wantCon=0;contract();return}
  if(S.room){roomStep(dt);return}
  nukeStep(dt);if(S.nuke&&S.nuke.st==='aim'&&S.nuke.t<7&&!NET.on)dt*=.28;if(NET.on)S.stop=0;
  if(S.cine)dt=CINE.step(dt)*.6;else CINE.tickCool(dt);
  if(S.stop>0){S.stop-=dt;dt*=.12}
  if(S.down>0){S.down-=dt;if(S.down<=0){S.hp=maxHp();S.up=0;hero.position.set(0,0,8);hero.visible=true;say('undead',2,10)}}
  S.cheer=Math.max(0,(S.cheer||0)-dt);S.comboT-=dt;if(S.comboT<=0)S.combo=0;S.boost-=dt;
  // movement, relative to where the camera looks
  let ix=move.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  let iy=move.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  if(S.cine||S.nuke&&(S.nuke.st!=='boom')&&!(S.nuke.st==='fly'&&S.nuke.t>.5))ix=iy=0;
  const len=FROZE()?0:Math.min(1,Math.hypot(ix,iy));let speed=0;
  const sprint=keys.ShiftLeft||keys.ShiftRight;
  if(sprint&&len>.3&&S.dash<=0&&S.dashGap<=0&&S.slash<=0&&!S.aim&&S.down<=0&&S.dashN>=1)dash();
  if(S.dash>0)speed=14;
  if(!(len>.12))S.pace=0;if(len>.12&&S.down<=0&&S.dash<=0){const base=S.aim?S.yaw:S.camYaw,dir=base+Math.atan2(-ix,-iy);
    S.pace=(S.pace||0)+((S.aim?3.5:SITE&&S.near>6&&off(hero.position.x,hero.position.z)?7.6:4.8)*(S.slamT>.12?.35:1)*len*(1+.12*perk('speed'))-(S.pace||0))*Math.min(1,dt*8);speed=S.pace;
    hero.position.x+=Math.sin(dir)*speed*dt;hero.position.z+=Math.cos(dir)*speed*dt;collide(hero.position,.4);
    if(!S.aim&&S.slash<=0)hero.rotation.y+=wrap(dir-hero.rotation.y)*Math.min(1,dt*8)}
  if(S.slash>0&&S.swing&&!S.aim&&S.cut&&S.swing.n!=='slam'){const l=foes(S.own?4:3).sort((a,b)=>a.g.position.distanceToSquared(hero.position)-b.g.position.distanceToSquared(hero.position))[0];if(l){const p=l.g.position,d=Math.hypot(p.x-hero.position.x,p.z-hero.position.z);if(d>1.25+.4*l.T.size){const v=Math.min(d-1.2,(S.own?6.5:3.6)*dt);hero.position.x+=(p.x-hero.position.x)/d*v;hero.position.z+=(p.z-hero.position.z)/d*v;collide(hero.position,.4)}}else if(S.own&&1-S.slash/S.swing.T>.15){hero.position.x+=Math.sin(S.face)*1.7*dt;hero.position.z+=Math.cos(S.face)*1.7*dt;collide(hero.position,.4)}}
  if(S.swing===FLICK&&S.slash>0&&len>.12)S.slash=0;
  if(S.slash>0&&S.swing&&!S.aim)hero.rotation.y+=wrap(S.face-hero.rotation.y)*Math.min(1,dt*18);
  if(S.aim){const x=aimStick.x,y=aimStick.y;
    // stick: slow near the centre, fast at the edge; slows down over an enemy
    const slow=trace(eyePos(),dirOf(S.yaw,S.pitch)).z&&aimStick.id!==null?.45:1;
    S.yaw=wrap(S.yaw-(x*Math.abs(x)*2.2+x*.3)*dt*slow*settings.sens);S.pitch=clamp(S.pitch-(y*Math.abs(y)*1.2+y*.2)*dt*slow*settings.sens,-1.2,1.2);
    if(S.vk>=.72)hero.rotation.y=S.yaw}
  if(Math.hypot(hero.position.x-hx,hero.position.z-hz)>1.5){hx=hero.position.x;hz=hero.position.z;if(Math.hypot(hx,hz)>HQ.RB||hero.position.y<1)S.up=0}hero.position.y+=((S.up?S.hy:walkway(hero.position)+GY(hero.position.x,hero.position.z))-hero.position.y)*Math.min(1,dt*(S.up?16:SITE&&off(hero.position.x,hero.position.z)?20:10));baseStep(dt);trapStep(dt);knifeStep(dt);grenStep(dt);squadStep(dt);troopStep(dt);armyDraw();slashStep(dt);quest();
  animate(dt,speed,false);S.throwT=Math.max(0,S.throwT-dt);
  // camera
  S.shake=Math.max(0,S.shake-dt*1.6);const sh=S.shake*S.shake*.5;
  S.vk=clamp((S.vk||0)+(S.aim?dt/.36:-dt/(S.dash>0?.12:.4)),0,1);hero.visible=S.vk<.72;gun.visible=S.vk>=.72;
  if(S.aim&&S.vk>=.72){cam.position.copy(eyePos());cam.position.y+=Math.sin(S.walk*2)*.012*S.amp;cam.lookAt(cam.position.clone().add(dirOf(S.yaw,S.pitch+S.recoil*.012)))}
  else if(S.map){const k=Math.max(1,1.5/cam.aspect);const q=SITE?2.1:1;cam.position.set(S.pan*q,101*k*q,-50*k*q);cam.lookAt(S.pan*q,0,-2)}
  else{const t0=V(hero.position.x,hero.position.y+1.9,hero.position.z),d=dirOf(S.camYaw,-S.camPitch);if(!S.ct||S.ct.distanceTo(t0)>7)S.ct=t0.clone();else S.ct.lerp(t0,1-Math.exp(-dt*(S.dash>0?11:S.vk>0?40:17)));const t=S.ct.clone();
    {let l=S.dist;if(SITE)for(let q=.8;q<S.dist;q+=.5){const x=t.x-d.x*q,z=t.z-d.z*q;if(off(x,z)&&t.y-d.y*q<GY(x,z)+.45){l=Math.max(1.2,q-.4);break}}S.camS=SITE?l<(S.camS||l)?l:(S.camS||l)+(l-(S.camS||l))*Math.min(1,dt*3):l;cam.position.copy(t).addScaledVector(d,-S.camS)}cam.lookAt(t);if(S.vk>0){const k=(q=>q*q*(3-2*q))(Math.min(1,S.vk/.72)),yw=S.aim?S.yaw:S.camYaw,ph=S.aim?S.pitch:-.08,q0=cam.quaternion.clone();cam.position.lerp(eyePos().addScaledVector(dirOf(yw,0),-.12*(1-k)),k);cam.position.addScaledVector(dirOf(yw-Math.PI/2,0),.5*Math.sin(Math.PI*k));if(cam.position.distanceTo(eyePos())<.95)hero.visible=false;const T=cam.position.clone().add(dirOf(yw,ph));cam.lookAt(T);const q1=cam.quaternion.clone();cam.quaternion.copy(q0).slerp(q1,k);if(S.aim)hero.rotation.y+=wrap(S.yaw-hero.rotation.y)*Math.min(1,dt*22)}const F=(S.vk>0?62:60)+(S.dash>0?9*Math.sin(Math.PI*(1-S.dash/S.dashAll)):0)-4.5*(S.pn=(S.pn||0)*Math.exp(-dt*6));if(Math.abs(F-cam.fov)>.05){cam.fov+=(F-cam.fov)*Math.min(1,dt*12);cam.updateProjectionMatrix()}}
  {const N=S.nuke;S.nk=clamp((S.nk||0)+(N&&!(N.st==='boom'&&N.t>1.1)?dt*(N.st==='aim'&&dt<.012?9:3.2):-dt*1.7),0,1);if(N){const h=hero.position,f=dirOf(N.yaw,0),rt=V(-f.z,0,f.x),C=S.nc||(S.nc={p:cam.position.clone(),l:h.clone()});let P,Lk,cut=N.st!==S.ncs,rate=7;const far=N.st==='fly'&&N.t>.72||N.st==='boom';
      if(N.st==='aim'){P=V(h.x,h.y+7+N.R*.17,h.z).addScaledVector(f,-7-N.R*.05);Lk=h.clone().addScaledVector(f,N.R*.66);cut=false}
      else if(!far){P=V(h.x,h.y+1.15,h.z).addScaledVector(f,3.5).addScaledVector(rt,2.3);Lk=V(h.x,h.y+2.35,h.z).addScaledVector(f,.35);if(N.st==='fly'){Lk.addScaledVector(dirOf(N.yaw,1.13),Math.min(40,N.t*N.t*60));cut=false}}
      else{const q=nukeR();P=N.p.clone().addScaledVector(f,-q*3.1).addScaledVector(rt,q*.9).setY(q*1.05);Lk=N.p.clone().setY(N.st==='boom'?q*.75:2);if(!N.far){N.far=1;cut=true}else cut=false;rate=3}
      if(cut&&S.nk>.6){C.p.copy(P);C.l.copy(Lk)}else{const e=1-Math.exp(-Math.max(dt,.006)*rate);C.p.lerp(P,e);C.l.lerp(Lk,e)}S.ncs=N.st}
    if(S.nk>0&&S.nc){const e=S.nk*S.nk*(3-2*S.nk),q0=cam.quaternion.clone();if(S.nk>=1)cam.position.copy(S.nc.p);else cam.position.lerp(S.nc.p,e);cam.lookAt(S.nc.l);if(S.nk<1){const q1=cam.quaternion.clone();cam.quaternion.copy(q0).slerp(q1,e)}hero.visible=true}else if(!N){S.nc=null;S.ncs=''}}
  {const z=ZOOM[S.aim?S.zoom||0:0],want=S.aim&&S.vk>=.72?2*Math.atan(Math.tan(31*Math.PI/180)/z)*180/Math.PI:0;if(want&&Math.abs(want-cam.fov)>.04){cam.fov+=(want-cam.fov)*Math.min(1,dt*13);cam.updateProjectionMatrix()}}
  cam.position.x+=rand(-sh,sh);cam.position.y+=rand(-sh,sh);
  CINE.camera(dt);finMark();
  if(SITE)siteStep(dt);else shadowAt(hero.position.x,hero.position.z,S.map);if(!SITE)scene.fog.near=S.map?170:S.event==='fog'?12:50;if(!SITE)scene.fog.far=S.map?420:S.event==='fog'?46:150;
  shield(Math.min(1,S.lives/DIFF[S.diff].lives),!S.map&&Math.hypot(hero.position.x,hero.position.z)<13,hq.lv>4);ambience(dt,S.event,S.disco,SITE);cam.updateMatrixWorld();
  // weapon
  S.fire-=dt;S.starCd-=dt;S.marker-=dt;S.recoil=Math.max(0,S.recoil-dt*9);
  if(S.reload>0){S.reload-=dt;if(S.reload<=0){S.ammo=magSize();S.reload=0}}
  let hot=false;if(S.aim&&S.vk>=.98){hot=!!trace(eyePos(),dirOf(S.yaw,S.pitch),45).z;if(hot||fireHeld)fireGun()}
  $('cross').className=(hot?'hot ':'')+(S.marker>0?(S.markerHead?'mark head':'mark'):'');
  gun.position.set(.2,-.22+Math.sin(S.walk*2)*.012*S.amp-(S.reload>0?.18*Math.sin(Math.PI*(1-S.reload/S.reloadTime)):0),-.55+S.recoil*.05);
  gun.rotation.x=S.reload>0?-.7*Math.sin(Math.PI*(1-S.reload/S.reloadTime)):S.recoil*.04;S.swx=(S.swx||0)*Math.exp(-dt*9);S.swy=(S.swy||0)*Math.exp(-dt*9);gun.rotation.y=S.swx;gun.rotation.x+=S.swy;gun.rotation.z=-S.swx*.8+Math.sin(S.walk)*.012*S.amp;gun.position.x=.2+Math.cos(S.walk)*.012*S.amp-S.swx*.25;{const g=clamp((1-S.vk)/.28,0,1),e=g*g*(3-2*g);gun.position.y-=e*.42;gun.position.x+=e*.1;gun.rotation.x-=e*.95;gun.rotation.z-=e*.35}{const z=clamp((62-cam.fov)/34,0,1);if(S.aim){gun.position.x-=.13*z;gun.position.y+=.035*z;gun.position.z+=.1*z}}flash.visible=S.recoil>.6;flash.rotation.z+=1;
  battle(dt);
  if(FROZE())S.hp=Math.max(1,S.hp);
  if(S.down<=0&&S.hp<=0&&!S.cine){S.hp=0;setAim(false);S.down=6;S.slash=0;S.combo=0;thud(.8,45)}
  if(S.down<=0)S.hp=Math.min(maxHp(),S.hp+(S.brewOn==='blood'?9:2.5)*dt);
  tellStep(dt);hud(dt);$('low').style.opacity=S.down>0?.9:clamp(1-S.hp/maxHp()/.35,0,1)*(.6+.25*Math.sin(performance.now()/260));
  if(GUEST()){}else if(S.lives<=0)finish(false);else if(S.wave>=WAVES&&!S.endless&&!S.queue.length&&!zombies.length)finish(true)}
let hurtT;function hurt(){$('hurt').style.opacity=1;clearTimeout(hurtT);hurtT=setTimeout(()=>$('hurt').style.opacity=0,160)}

// ===== friends in one castle. The head of the clan counts the battle; the guests see it, move their own kings and send their deeds
const HOST=()=>NET.on&&NET.role==='host',GUEST=()=>NET.on&&NET.role==='guest',FROZE=()=>NET.on&&(S.choosing||S.paused);
const TK=Object.keys(TYPES),SW=[...SWING,SLAM,FLICK],TEAM=['tower','trate','squad','wall','base','gold'];
const COLORS=[0xe8b04a,0xd8383a,0x4a9cf0,0x58c070,0xa878f0,0xd8dce8,0xf08038,0x40c8c0];
const REM=new Map(),ZM=new Map(),EV=[],HITS=[],PAY=[],DUM={},NETS={snap:0,world:0,ev:0,own:0,seq:0,last:0,wtext:'',team:0,tag:''};
let zid=0;const r1=v=>Math.round(v*10)/10,saveKey=()=>HOST()?'bk-clan-save':'ninja-save',remotes=()=>HOST()?[...REM.values()].filter(r=>r.up&&r.fresh):[];
// news for everyone, or for all but one, or for one
const evt=(e,but=-1)=>{if(HOST()&&NET.peers.size)EV.push([0,but,e])},evtTo=(pid,e)=>{if(HOST())EV.push([1,pid,e])};
const bannerAll=t=>{const a=ACT;ACT=0;banner(t);evt(['ban',t]);ACT=a};
// a guest asks, the head of the clan does it as if the guest stood there himself
function rpc(name,...a){const s=nearSlot(),p=nearPad(),h=hero.position,q=NET.peers.get(0);if(q)net.send(q,['do',name,a,{s:s?slots.indexOf(s):-1,p:p?[p.x,p.z]:0,x:r1(h.x),z:r1(h.z),at}]);return true}
function spend(c,fn){if(GUEST()){PAY.push(fn);rpc('pay',c);return}S.gold-=c;fn()}
function earn(n){if(GUEST())return rpc('earn',n);S.gold+=n;S.earned+=n}
function addLives(n){if(GUEST())return rpc('lives',n);S.lives+=n}
function mendAll(){if(GUEST())return rpc('mendAll');slots.forEach(q=>{if(q.lv)q.hp=q.max})}
const pname=pid=>pid?REM.get(pid)?.name||'Гость':myName();
function decreeGo(d){const i=DECREES.findIndex(q=>q.n===d.n);if(!GUEST()){if(NET.on)evt(['ban',`${pname(0)} издал указ: ${d.n}`]);d.go();return}if(i===4||i===5){d.go();rpc('decreed',-1)}else rpc('decreed',i)}
const API={slotUp,sideUp,fix,hire,sell,upgrade,aimMode,place,placeTrap,sendSquad,repairAll,strengthen,invest,forge,carve,brew,fate,captive,mendAll,
  pay(c){const ok=c>=0&&S.gold>=c;if(ok)S.gold-=c;evtTo(ACT,['paid',ok?1:0])},earn(n){S.gold+=clamp(n|0,0,2000);S.earned+=clamp(n|0,0,2000)},lives(n){S.lives+=clamp(n|0,0,10)},
  perk(id){const p=PERKS.find(q=>q.id===id);if(p&&TEAM.includes(id)){addPerk(p);bannerAll(`${pname(ACT)}: ${p.n} для всех`)}},
  decreed(i){if(S.decreeW===S.wave)return;S.decreeW=S.wave;if(i>=0&&DECREES[i]){DECREES[i].go();bannerAll(`${pname(ACT)} издал указ: ${DECREES[i].n}`)}},
  blow(x,z){const b=barrels.find(b=>b.on&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<.6);if(b)blow(b)},boom(x,y,z,r){explode(V(x,y,z),r,0,'fx');evt(['x',x,y,z,r],ACT)},
  nuke(x,z,w,dmg){falling.push({p:V(x,0,z),t:-w,pid:ACT,dmg:clamp(+dmg||0,0,3e4)});evt(['n',x,z,w],ACT)},disco(){S.disco=6;S.beat=0;evt(['disco'],ACT);bannerAll(`${pname(ACT)}: ЗОМБИ-ДИСКОТЕКА!`)},
  me(n,c){renamed(ACT,n,c)},lift(pid){if(pid===0)lifted(pname(ACT));else evtTo(pid,['lift',pname(ACT)])},take(id){const i=drops.findIndex(d=>d.id===id);if(i<0)return;scene.remove(drops[i].g);drops.splice(i,1);evtTo(ACT,['loot'])},stun(id,t){const z=ZM.get(id);if(z&&!z.dead){z.stun=Math.max(z.stun,Math.min(1,t));z.sst=.7}}};
function runFor(pid,[,name,a,c]){const f=Object.prototype.hasOwnProperty.call(API,name)&&API[name];if(!f||!Array.isArray(a)||!S.started||S.over)return;ACT=pid;CTX={slot:slots[c.s]||null,pad:c.p?pads.find(p=>Math.hypot(p.x-c.p[0],p.z-c.p[1])<.3)||null:null,at:String(c.at||'')};try{S.room?inWorld(()=>f(...a)):f(...a)}catch(e){console.error(e)}finally{ACT=0;CTX=null;shown=''}}
// blows of the guests: they are counted here, so that nobody kills the same enemy twice
function takeHits(pid,l){const R=REM.get(pid);if(!R||!S.started||S.over||!Array.isArray(l))return;const go=()=>{ACT=pid;try{for(const [id,n,by,head,burn,slow,stun,hv] of l){const z=ZM.get(id);if(!z||z.dead||!['star','gun','blast','drone'].includes(by))continue;
      if(burn){z.burn=3;z.burnD=Math.max(z.burnD,Math.min(burn,2e3))}if(slow)z.slow=Math.max(z.slow,Math.min(slow,3));if(stun){z.stun=Math.max(z.stun,Math.min(stun,2));z.sst=1.6}
      const p=z.g.position,d=Math.hypot(p.x-R.x,p.z-R.z)||1;if(by==='star'){z.fk=.34;z.fs=rand(-.6,.6);if(d<6&&z.type!=='boss'){if(hv){z.hv=5.4;z.hy=.01}if(!z.in&&z.w<z.way.length){p.x+=(p.x-R.x)/d*.45/z.T.size;p.z+=(p.z-R.z)/d*.45/z.T.size}z.hitCd=Math.max(z.hitCd,.5)}}
      damage(z,clamp(+n||0,0,5e4),by,!!head)}}finally{ACT=0}};S.room?inWorld(go):go()}
function guestHit(z,n,by,head){if(z.dead||!['star','gun','blast','drone'].includes(by)||z.born<.7&&by==='star')return;let crit=false,burn=0,slow=0;n*=1+.15*(S.know[z.type]||0);
  if(mineBy(by)){if(z.T.plate)n*=Math.min(1,.7+.15*perk('dmg'));const c=.12*perk('crit');if(c&&Math.random()<c){n*=2+Math.max(0,c-1);crit=true}if(perk('burn'))burn=Math.round((7+RK()*3)*perk('burn'));if(perk('frost')&&Math.random()<.15*perk('frost'))slow=1.6}
  z.hit=.1;z.hp=Math.max(1,z.hp-n);z.pred=performance.now()+260;if(by!=='drone')pop(chest(z).add(V(rand(-.3,.3),.5,0)),Math.round(n)+(head||crit?' ✦':''),head||crit?'crit':'dmg');HITS.push([z,Math.round(n),by,head?1:0,burn,slow])}
// ===== everything that can be built, bought or counted, in one letter
function worldOut(){return JSON.stringify({g:S.gold,l:S.lives,w:S.wave,a:S.active?1:0,n:Math.ceil(S.next),hd:holding()?1:0,q:S.queue.length,s:S.sides,np:S.np,ev:S.event,dc:S.decree,dw:S.decreeW,tr:S.treasury,ar:S.army,sw:S.sword,es:S.ess,cp:S.cap,th:S.thr,kn:S.know,bw:S.brew,bo:S.brewOn,ru:S.rune,tf:S.troph,ft:S.fate,fs:S.freeSquad,sc:S.sendCd>0?1:0,en:S.endless?1:0,sr:S.score,kl:S.kills,er:S.earned,pk:TEAM.map(perk),
  sl:slots.map(q=>[q.lv,Math.ceil(q.hp),q.max]),pd:pads.map(p=>[p.tower.k,p.x,p.z,p.tower.lv,p.tower.mod||0,p.tower.star||0,p.tower.aim||0,p.tower.spent]),tp:traps.map(t=>[t.k,t.x,t.z,r1(t.rot),Math.ceil(t.hp),t.max]),kg:barrels.filter(b=>b.on).map(b=>[r1(b.g.position.x),r1(b.g.position.z),b.once?1:0]),sq:squad.length,dr:drops.map(d=>[d.id,r1(d.g.position.x),r1(d.g.position.z),d.gold?1:0])})}
function worldIn(w){const go=()=>{const was=S.wave;if(w.l<S.lives&&S.seenWorld){S.shake=Math.max(S.shake,.35);hurt();beep(60,.4,'square',.15)}
    Object.assign(S,{gold:w.g,lives:w.l,wave:w.w,active:!!w.a,next:w.n,hd:w.hd,sides:Math.max(1,S.sides),np:w.np,event:w.ev,decree:w.dc,decreeW:Math.max(S.decreeW,w.dw),treasury:w.tr,army:w.ar,sword:w.sw,ess:w.es,thr:w.th,know:w.kn,brew:w.bw,brewOn:w.bo,troph:w.tf,fate:w.ft,freeSquad:w.fs,sendCd:w.sc?1:0,endless:!!w.en,score:w.sr,kills:w.kl,earned:w.er});S.queue.length=0;S.queue=Array(w.q).fill('walk');
    if(S.over&&w.en){S.over=false;$('over').style.display='none'}
    if(w.w>was&&S.seenWorld){sfx('horn',.6,.9,2);S.seen=false;S.build=-1;$('hammer').classList.remove('sel')}S.seenWorld=true;
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);if(!same(S.rune,w.ru)){S.rune=w.ru;if(S.room)room.setRunes(S.rune)}if(!same(S.cap,w.cp)){S.cap=w.cp;if(S.room&&S.zone==='dun')room.setCaps(S.cap,cageModel)}
    let buffs=false;TEAM.forEach((id,i)=>{if((S.perks[id]||0)!==w.pk[i]){S.perks[id]=w.pk[i];buffs=true}});if(buffs)drawBuffs();
    for(let i=S.sides;i<w.s;i++)openSide(ORDER[i]);S.sides=w.s;
    w.sl.forEach(([lv,hp,max],i)=>{const q=slots[i];if(hp<q.hp&&q.lv===lv)q.hit=.14;const ch=q.lv!==lv;if(ch){const up=lv>q.lv;q.lv=lv;q.max=max;q.hp=hp;slotModel(q);if(!lv&&q.barOld){scene.remove(q.barOld);q.barOld=null}for(const o of pads)if(o.slot===q){o.tower.g.visible=hp>0;o.high=reach(o.x,o.z,q)}if(up&&NETS.live){burst(G_(q.x,1.6,q.z),0x6fd8ff,16,5,.6);smoke(G_(q.x,.4,q.z),3,1.6)}else if(!up&&NETS.live){smoke(G_(q.x,.8,q.z),6,2.2);sfx('gate',.95,.6,.2)}else q.rise=0;shown=''}q.max=max;q.hp=hp});
    const key=(k,x,z)=>k+','+x+','+z,P=new Map(w.pd.map(p=>[key(p[0],p[1],p[2]),p]));let link=false;for(let i=pads.length-1;i>=0;i--){const p=pads[i],t=p.tower;if(!P.has(key(t.k,p.x,p.z))){scene.remove(t.g);if(t.holo)scene.remove(t.holo);pads.splice(i,1);link=true}}
    for(const [k,x,z,lv,mod,star,aim,spent] of w.pd){let p=pads.find(p=>p.tower.k===k&&p.x===x&&p.z===z);if(!p){const q=mountAt(x,z),on=q&&Math.hypot(q.x-x,q.z-z)<.1?q:null;p={x,z,y:on?on.y:0,slot:on&&on.slot,high:reach(x,z,on),link:0};p.tower={k,lv,mod,star,aim,pad:p,cd:0,spent};pads.push(p);model(p.tower);link=true;continue}const t=p.tower;if(t.lv!==lv||(t.mod||0)!==mod){t.lv=lv;t.mod=mod;model(t);ringAt(V(x,py(p),z),2.2,0xffb850,.5);shown=''}if((t.star||0)!==star)shown='';t.star=star;t.aim=aim;t.spent=spent}if(link){relink();shown=''}
    const T=new Set(w.tp.map(t=>key(t[0],t[1],t[2])));for(const t of[...traps])if(!T.has(key(t.k,t.x,t.z)))removeTrap(t);for(const [k,x,z,rot,hp,max] of w.tp){let t=traps.find(t=>t.k===k&&t.x===x&&t.z===z);if(!t){const g=buildTrap(k);standTrap(g,{x,z,rot});scene.add(g);waysOld();t={k,x,z,rot,g,hp,max,life:9,fire:0};traps.push(t)}if(hp<t.hp)t.hit=.14;t.hp=hp;t.max=max}
    const near=(b,x,z)=>Math.hypot(b.g.position.x-x,b.g.position.z-z)<.2;for(let i=barrels.length-1;i>=0;i--){const b=barrels[i],on=w.kg.some(k=>near(b,k[0],k[1]));if(b.once&&!on){mapGroup.remove(b.g);barrels.splice(i,1);continue}b.on=on;b.g.visible=on}for(const [x,z,once] of w.kg)if(!barrels.some(b=>near(b,x,z))){barrel(x,z);barrels[barrels.length-1].once=!!once}
    while(squad.length<w.sq)addSoldier();squad.length=w.sq;
    for(let i=drops.length-1;i>=0;i--)if(!w.dr.some(d=>d[0]===drops[i].id)){scene.remove(drops[i].g);drops.splice(i,1)}for(const [id,x,z,gold] of w.dr)if(!drops.some(d=>d.id===id)){drop(V(x,0,z),!!gold);drops[drops.length-1].id=id}
    NETS.live=true};S.room?inWorld(go):go()}
// ===== where everyone is, fifteen times a second
const dv=new DataView(new ArrayBuffer(16384));let dn=0;const w8=v=>dv.setUint8(dn++,clamp(Math.round(v),0,255)),w16=v=>{dv.setUint16(dn,clamp(Math.round(v),0,65535));dn+=2},wi=v=>{dv.setInt16(dn,clamp(Math.round(v),-32767,32767));dn+=2};
const NK=['','aim','draw','fly','boom'];
function putMe(){const h=hero.position,N=S.nuke;w8(NET.me);wi(h.x*200);wi(h.y*200);wi(h.z*200);wi(wrap(hero.rotation.y)*5000);w8((S.speedNow||0)*10);
  w16((S.aim?1:0)|(S.down>0?2:0)|(S.room?4:0)|((N?NK.indexOf(N.st):0)<<3)|(S.sit?64:0)|(S.recoil>.5?128:0)|(kingUp()?256:0)|(S.fin?512:0)|(S.cheer>0?1024:0)|(S.slamT>.12?2048:0));
  w8(S.slash>0&&S.swing?SW.indexOf(S.swing):255);w8(Math.max(0,S.slash)*100);w8(Math.max(0,S.dash)*100);w8((S.vk||0)*200);wi(wrap(S.aim?S.yaw:hero.rotation.y)*5000);wi((S.pitch||0)*5000);w8(S.hp/maxHp()*100);w8(S.level);w8(S.weapon||0);w8(S.sitPose||0);w8(Math.max(0,S.throwT)*100)}
function putRem(r){w8(r.pid);wi(r.nx*200);wi(r.ny*200);wi(r.nz*200);wi(r.nry*5000);w8(r.spd*10);w16(r.fl);w8(r.sw);w8(r.sl*100);w8(r.da*100);w8(r.vk*200);wi(r.yaw*5000);wi(r.pi*5000);w8(r.hpp);w8(r.lv);w8(r.we);w8(r.sp);w8(r.th*100)}
function readMan(d,o){const u=()=>d.getUint8(o.i++),s=()=>{const v=d.getInt16(o.i);o.i+=2;return v},r={pid:u(),nx:s()/200,ny:s()/200,nz:s()/200,nry:s()/5000,spd:u()/10};r.fl=d.getUint16(o.i);o.i+=2;return Object.assign(r,{sw:u(),sl:u()/100,da:u()/100,vk:u()/200,yaw:s()/5000,pi:s()/5000,hpp:u(),lv:u(),we:u(),sp:u(),th:u()/100})}
function takeMan(r){const R=REM.get(r.pid);if(!R||r.pid===NET.me)return;Object.assign(R,r);R.up=!!(r.fl&256);R.fresh=true;const f=R.fs;f.room=!!(r.fl&4);if(R.sw<SW.length){const q=SW[R.sw];if(f.swing!==q||r.sl>f.slash+.12||f.slash<=0)f.slash=r.sl;f.swing=q}else if(f.slash<.15)f.slash=0;f.dash=r.da;f.aim=!!(r.fl&1);f.vk=r.vk;f.down=r.fl&2?1:0;f.sit=!!(r.fl&64);f.sitPose=r.sp;f.fin=!!(r.fl&512);f.cheer=r.fl&1024?1:0;f.slamT=r.fl&2048?.4:0;f.throwT=r.th;const n=NK[(r.fl>>3)&7];if(!n)f.nuke=null;else if(!f.nuke||f.nuke.st!==n)f.nuke={st:n,t:0};R.fire=!!(r.fl&128);
  if(HOST()&&!f.room){R.x=R.nx;R.z=R.nz}}
function snapOut(){dn=0;w8(1);NETS.seq=(NETS.seq+1)&65535;dv.setUint16(dn,NETS.seq);dn+=2;const L=[...REM.values()].filter(r=>r.fresh),T=troops.slice(0,40),Z=zombies.filter(z=>!z.dead&&z.id).slice(0,250);w8(1+L.length);w8(T.length);w8(Z.length);putMe();L.forEach(putRem);
  for(const m of T){wi(m.x*200);wi(m.z*200);w8((wrap(m.ry)+Math.PI)*40);w8((m.run>.5?1:0)|(m.aim>0?2:0)|(m.hp<=0?4:0)|(m.thr?8:0)|(m.side<<4))}
  for(const z of Z){const p=z.g.position,hit=z.eng&&!(z.stun>0);w16(z.id);wi(p.x*200);wi(p.z*200);w8((wrap(z.g.rotation.y)+Math.PI)*40);w16(z.hp/z.max*1000);w16((hit?1:0)|(z.prey?2:0)|(z.slow>0?4:0)|(z.stun>0?8:0)|(z.burn>0?16:0)|(z.in?32:0)|(z.far?64:0)|(z.roar>0?128:0)|(z.side<<8)|(z.hit>0?1024:0)|(z.rage>0?2048:0)|(z.sst>0?4096:0));w8(clamp(z.hitCd,0,2)*100);w8(TK.indexOf(z.type));w8(z.kind);w8((z.off+1)*100)}
  return dv.buffer.slice(0,dn)}
function snapIn(buf){const d=new DataView(buf),o={i:3},seq=d.getUint16(1);if(((seq-NETS.last)&65535)>32768&&NETS.last)return;NETS.last=seq;const np=d.getUint8(o.i++),nt=d.getUint8(o.i++),nz=d.getUint8(o.i++);for(let i=0;i<np;i++)takeMan(readMan(d,o));if(!S.started||!NETS.live)return;
  const go=()=>{for(let i=0;i<nt;i++){const x=d.getInt16(o.i)/200,z=d.getInt16(o.i+2)/200,ry=d.getUint8(o.i+4)/40-Math.PI,f=d.getUint8(o.i+5);o.i+=6;let m=troops[i];if(!m||Math.hypot(m.x-x,m.z-z)>5){m=troops[i]={unit:true,x,z,ry,t:rand(0,6),run:0,aim:0,fall:0,cd:0,kick:0,side:0,max:100};}Object.assign(m,{nx:x,nz:z,nry:ry,go:f&1,shoot:f&2,hp:f&4?0:100,thr:f&8,side:f>>4})}troops.length=nt;
    const seen=NETS.seq=seq;for(let i=0;i<nz;i++){const id=d.getUint16(o.i),x=d.getInt16(o.i+2)/200,zz=d.getInt16(o.i+4)/200,ry=d.getUint8(o.i+6)/40-Math.PI,hp=d.getUint16(o.i+7)/1000,f=d.getUint16(o.i+9),cd=d.getUint8(o.i+11)/100,type=TK[d.getUint8(o.i+12)],kind=d.getUint8(o.i+13),off=d.getUint8(o.i+14)/100-1;o.i+=15;
      let z=ZM.get(id);if(!z){if(!type)continue;z=spawn(type,S.wave||1);z.id=id;z.off=off;z.side=(f>>8)&3;z.way=routes()[z.side];z.kind=kind;if(type==='boss'){z.own[1].color.set(BOSS[kind].c);if(BOSS[kind].c2)z.own[0].color.set(BOSS[kind].c2)}z.g.position.set(x,0,zz);z.g.rotation.y=ry;if(hp<.98)z.born=1;ZM.set(id,z)}
      if(z.dead)continue;z.nx=x;z.nz=zz;z.nry=ry;z.nf=f;z.seen=seen;z.in=f&32?1:0;if(!(z.pred>performance.now()&&hp*z.max>z.hp)){z.hp=Math.max(1,hp*z.max);z.fill.scale.x=Math.max(.01,hp)}z.hitCd=cd;if(f&4)z.slow=Math.max(z.slow,.12);if(f&8)z.stun=Math.max(z.stun,.12);else if(z.stun>0&&!(z.pred>performance.now()))z.stun=0;if(f&16)z.burn=.15;if(f&1024)z.hit=Math.max(z.hit,.08);z.rage=f&2048?.2:0;if(f&4096)z.sst=.2;z.roar=f&128?.15:0;z.prey=f&2?DUM:null}
    for(const z of[...zombies])if(!z.dead&&((seen-z.seen)&65535)>3){scene.remove(z.g);z.own.forEach(m=>m.dispose());zombies.splice(zombies.indexOf(z),1);ZM.delete(z.id)}};S.room?inWorld(go):go()}
function guestMove(z,p,dt){const e=1-Math.exp(-dt*12);if(Math.hypot(z.nx-p.x,z.nz-p.z)>6){p.x=z.nx;p.z=z.nz}p.x+=(z.nx-p.x)*e;p.z+=(z.nz-p.z)*e}
function troopNet(dt){for(const m of troops){if(m.hp<=0){m.fall=(m.fall||0)+dt*2.4;continue}const e=1-Math.exp(-dt*10);m.x+=(m.nx-m.x)*e;m.z+=(m.nz-m.z)*e;m.ry+=wrap(m.nry-m.ry)*e;m.t+=m.go?dt*7:0;m.run+=((m.go?1:0)-m.run)*Math.min(1,dt*9);m.kick=Math.max(0,(m.kick||0)-dt*7);m.aim=m.shoot?.5:0;
    if(m.shoot&&(m.cd-=dt)<=0){m.cd=.5;m.kick=1;const b=nearestFoe(m.x,m.z,9);if(b){const q=chest(b);FX.shoot('tracer',{a:G_(m.x+Math.sin(m.ry)*.95,1.4,m.z+Math.cos(m.ry)*.95),to:()=>q,c:[.5,2.2,1.3],len:1.4,w:.045})}}}}
// an enemy fell somewhere: everyone sees it and gets his share
function guestKill([,id,by,pid,pay,head]){const z=ZM.get(id);if(!z||z.dead)return;ZM.delete(id);const T=z.T,p=z.g.position,mine=pid===NET.me,big=T.size>1.3||z.type==='gold',h=mine?hero.position:REM.get(pid)||{x:0,z:0},far=Math.atan2(p.x-h.x,p.z-h.z),f=by==='blast'||by==='air'?7:mineBy(by)?4:1.6;z.dead=.001;z.kv=[Math.sin(far)*f/T.size,Math.cos(far)*f/T.size];if(head)z.die=0;z.bar.visible=false;
  if(mine){S.heroKills++;S.combo=S.comboT>0?S.combo+1:1;S.comboT=4;S.bestCombo=Math.max(S.bestCombo,S.combo);S.multi=S.multiT>0?S.multi+1:1;S.multiT=.9;if(S.swing)S.flk=true;if(S.multi>=2){banner(['ДВОЙНОЕ!','ТРОЙНОЕ!','МЕГА-УБИЙСТВО!','ЯРОСТЬ КОРОЛЯ!'][Math.min(S.multi-2,3)]);beep(300+S.multi*120,.25,'square',.07,2)}if(head)award('head');if(S.combo>=10)award('combo');if(mineBy(by)&&Math.random()<.15*perk('blast'))explode(p,2.8,40+RK()*16,'blast')}
  if(mine||big){pop(chest(z).add(V(0,1,0)),'+'+pay+' 🪙',big?'big':'coin');coinSound(big)}burst(chest(z),big?0xffd35a:0x9acb6a,big?26:7,big?6:3.5,big?.9:.45);splat(p,z.type==='gold'?0x8a6a10:0x4a1412,z.g.scale.x);
  S.charge=Math.min(100,S.charge+T.charge*z.wt*(mine?1.6:.8)*(1+.2*S.rune[1]));gainXp(T.xp*z.wt*(mine?1.5:.7));if(perk('vamp')&&S.down<=0)S.hp=Math.min(maxHp(),S.hp+3*perk('vamp'));if(z.type==='boss'){S.shake=.6;setTimeout(()=>S.started&&say('bossdown',2,10),900)}}
function guestShot(z,x,y,w,sk){const a=chest(z).add(V(0,sk?.1:.4,0)),e=V(x,y,w);if(sk)gs('sword',a,.16,2.3,.12);FX.shoot(sk?'arrow':'acid',{a,to:()=>e,arc:sk?1.6:2.4,hit:p=>{if(!sk){FX.sparks(p,9,[.7,1.5,.15],3,.16,.5);splat(atY(p.clone(),0),0x5a8a1a,1)}else FX.sparks(p,3,[.8,.7,.5],2,.07,.2);if(kingUp()&&S.dash<=0&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<1.2){if(S.slash>0&&S.swing!==FLICK&&Math.random()<.7){sfx('clang',.22,1.4,.08);FX.sparks(p,6,[2,1.4,.5],4,.08,.2)}else{S.hp-=(sk?6:9)*DF().d;hurt();S.shake=Math.max(S.shake,.18)}}}})}
function news(l){for(const e of l)try{switch(e[0]){case'k':guestKill(e);break;case'ban':banner(e[1]);break;case'b':{const z=ZM.get(e[1]);if(z&&!z.dead){const st=z.stun;bite(z);if(z.stun>st+.1)rpc('stun',e[1],.55)}break}case'a':{const z=ZM.get(e[1]);if(z&&!z.dead)guestShot(z,e[2],e[3],e[4],e[5]);break}
    case'm':{const z=ZM.get(e[1]);if(z&&!z.dead&&ACTS[e[2]])z.act={k:e[2],t:0,T:ACTS[e[2]]};break}case's':{const z=ZM.get(e[1]);if(z&&!z.dead)bossSkill(z,z.g.position,0,e[2]);break}case'x':explode(V(e[1],e[2],e[3]),e[4],0,'fx');break;case'n':falling.push({p:V(e[1],0,e[2]),t:-e[3],fx:1});break;case'disco':S.disco=6;S.beat=0;break;case'loot':{const t=LOOT[Math.floor(Math.random()*LOOT.length)]();banner('Сундук: '+t);coinSound(true);break}
    case'paid':{const f=PAY.shift();if(f&&e[1]){f();shown='';if(S.shop)shop()}else if(f){beep(120,.15,'square',.05);banner('Не хватает монет')}break}case'end':finish(!!e[1]);break;case'f':feed(e[1],e[2]);break;case'lift':lifted(e[1]);break}}catch(x){console.error(x)}}
// ===== the other kings
function tint(k,c){const q=new THREE.Color(COLORS[c]||COLORS[0]);for(const m of[k.cape,k.tab]){m.material.color.copy(q).multiplyScalar(1.5);m.material.emissive&&m.material.emissive.copy(q).multiplyScalar(2.2)}for(const e of k.eyes)e.material.color.copy(q).multiplyScalar(1.9)}
function addMan(pid,name,color){if(REM.has(pid)){const R=REM.get(pid);R.name=name;if(R.color!==color&&R.k)tint(R.k,color);R.color=color;R.el.querySelector('b').textContent=name;R.el.style.setProperty('--c','#'+(COLORS[color]||COLORS[0]).toString(16).padStart(6,'0'));return R}const el=document.createElement('div');el.className='tag';el.innerHTML='<q></q><b></b><i><u></u></i>';el.querySelector('b').textContent=name;el.style.setProperty('--c','#'+(COLORS[color]||COLORS[0]).toString(16).padStart(6,'0'));$('tags').appendChild(el);
  const R={king:true,remote:pid,pid,name,color,hp:1,up:false,fresh:false,x:0,z:0,nx:0,ny:0,nz:9,nry:0,spd:0,fl:0,sw:255,sl:0,da:0,vk:0,yaw:0,pi:0,hpp:100,lv:1,we:0,sp:0,th:0,el,g:null,fireT:0,fs:{amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:0,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0}};REM.set(pid,R);return R}
function dropMan(pid){const R=REM.get(pid);if(!R)return;REM.delete(pid);R.el.remove();if(R.g){scene.remove(R.g);if(hidden)hidden=hidden.filter(o=>o!==R.g)}for(const z of zombies)if(z.prey===R)lose(z)}
function menStep(dt){for(const R of REM.values()){if(!R.fresh)continue;if(!R.g){const g=R.g=new THREE.Group();g.scale.setScalar(1.2);R.k=buildKing();g.add(R.k.g);R.rig=makeKing(R.k);R.k.carry(R.we);R.gun=R.we;tint(R.k,R.color);if(phone)g.traverse(q=>{q.castShadow=false});g.position.set(R.nx,R.ny,R.nz);scene.add(g)}
    const g=R.g,p=g.position,f=R.fs,on=S.started&&!!f.room===!!S.room&&!S.inMenu;g.visible=on;R.el.style.display='none';if(!on){f.slash=Math.max(0,f.slash-dt);p.set(R.nx,R.ny,R.nz);continue}
    const d=Math.hypot(R.nx-p.x,R.nz-p.z),e=1-Math.exp(-dt*(f.dash>0?22:13));if(d>9){p.set(R.nx,R.ny,R.nz);R.k.resetCloth()}else{p.x+=(R.nx-p.x)*e;p.z+=(R.nz-p.z)*e;p.y+=(R.ny-p.y)*Math.min(1,dt*16)}g.rotation.y+=wrap(R.nry-g.rotation.y)*Math.min(1,dt*16);if(R.gun!==R.we){R.k.carry(R.we);R.gun=R.we}
    f.slash=Math.max(0,f.slash-dt);if(f.nuke)f.nuke.t+=dt;const far=cam.position.distanceTo(p);R.rig.update({look:null,dt,speed:R.spd,yaw:g.rotation.y,S:f,time:performance.now()/1000+R.pid*3});g.updateMatrixWorld();if(far<34)R.k.wave(performance.now()/1000+R.pid,0,dt,p.y);R.rig.trail(dt,f.slash>0&&f.swing&&(k=>k>f.swing.tr[0]&&k<f.swing.tr[1])(1-f.slash/f.swing.T),f.slash>0&&(f.fin||f.swing===SLAM)?1:0);
    if(R.fire&&f.aim&&(R.fireT-=dt)<=0){R.fireT=.11;const dir=dirOf(R.yaw,R.pi),a=V(p.x,p.y+2,p.z).addScaledVector(dir,.9),b=a.clone().addScaledVector(dir,30);FX.shoot('tracer',{a,to:()=>b,speed:120,len:2.4,w:.045});FX.flash(a,dir,.5);gs('mg',a,.1,1.05,.09)}
    slotA.set(p.x,p.y+(f.down?1.2:3.05),p.z);const v=scr(slotA.x,slotA.y,slotA.z);if(v&&!S.map&&!S.nuke&&far<60){R.el.style.display='block';R.el.style.transform=`translate(${v[0].toFixed(1)}px,${v[1].toFixed(1)}px) translate(-50%,-100%)`;R.el.querySelector('u').style.width=R.hpp+'%';R.el.classList.toggle('far',far>26);R.el.classList.toggle('fell',!!f.down);const q=R.el.firstChild,tx=R.wordsT>performance.now()?R.words:f.down?'Помоги встать!':'';if(q.textContent!==tx)q.textContent=tx}}}
// ===== the heart of it: called every frame while friends are together
function coopStep(dt){if(!NET.on)return;net.checkAlive();if(!NET.on)return;menStep(dt);liftStep(dt);const n=performance.now();if(n-(NETS.fd||0)>700){NETS.fd=n;feedDraw()}S.speedNow=hero.userData.lx===undefined||dt<=0?0:Math.min(20,Math.hypot(hero.position.x-hero.userData.lx,hero.position.z-hero.userData.lz)/dt);hero.userData.lx=hero.position.x;hero.userData.lz=hero.position.z;S.spdA=(S.spdA||0)+(S.speedNow-(S.spdA||0))*.35;S.speedNow=S.spdA;
  if(HOST()){for(const z of ZM.values())if(z.dead||!zombies.includes(z))ZM.delete(z.id);
    if(EV.length&&n-NETS.ev>45){NETS.ev=n;const l=EV.splice(0);for(const p of NET.peers.values()){const m=l.filter(q=>q[0]?q[1]===p.pid:q[1]!==p.pid).map(q=>q[2]);if(m.length&&p.open)net.send(p,['e',m])}}
    if(n-NETS.world>220&&S.started){NETS.world=n;const w=worldOut();if(w!==NETS.wtext){NETS.wtext=w;net.all('["w",'+w+']')}}
    if(n-NETS.snap>(zombies.length>90?95:64)&&S.started){NETS.snap=n;if(NET.peers.size){const b=snapOut();for(const p of NET.peers.values())if(p.open)net.sendBin(p,b)}}
    const c=1+[...NET.peers.values()].filter(p=>p.open).length;if(!S.active)S.np=c;if(NET.info.players!==c||NET.info.wave!==S.wave){NET.info.players=c;NET.info.wave=S.wave;NET.poke=true}}
  else{const h=NET.peers.get(0);if(h&&HITS.length&&n-NETS.ev>40){NETS.ev=n;net.send(h,['h',HITS.splice(0).map(([z,k,by,hd,bu,sl])=>[z.id,k,by,hd,bu,sl,z.stun>.15?r1(z.stun):0,z.hv>0?1:0])])}
    if(h&&n-NETS.own>64){NETS.own=n;dn=0;w8(2);putMe();net.sendBin(h,dv.buffer.slice(0,dn))}if(n-NETS.keep>4000||!NETS.keep){NETS.keep=n;keepMe()}}
  if(n-NETS.team>250){NETS.team=n;teamHud()}}
function teamHud(){const row=(name,c,hp,lv,me)=>`<p style="--c:#${(COLORS[c]||COLORS[0]).toString(16).padStart(6,'0')}"><b>${name}</b><small>ур. ${lv}</small><i><u style="width:${clamp(hp,0,100)}%"></u></i></p>`,esc=s=>String(s).replace(/[<>&"]/g,'');
  set('team',`<h4>${esc(NET.info?.clan||'')}${HOST()&&NET.srv==='bad'?'<em>сервер не отвечает</em>':''}</h4>`+row(esc(myName()),myColor(),Math.round(S.hp/maxHp()*100),S.level)+[...REM.values()].map(R=>row(esc(R.name),R.color,R.hpp,R.lv)).join(''))}
// what a guest has earned stays with him if the connection breaks
const MINE=['perks','xp','need','level','levelups','charge','weapon','owned','ammoBy','bought','wmod','heroKills','bestCombo','awards','gren'];
function keepMe(){if(!GUEST()||!S.started)return;const o={};for(const k of MINE)o[k]=S[k];try{sessionStorage.setItem('bk-me-'+NET.id,JSON.stringify(o))}catch(e){}}
let ticker=null;function netUp(){document.body.classList.add('net');hero.userData.lx=undefined;tint(king,myColor());Object.assign(NETS,{live:false,last:0,wtext:'',keep:0});EV.length=HITS.length=PAY.length=0;ZM.clear();
  // a hidden tab does not draw, but the battle of the others must go on
  if(!ticker)try{ticker=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'],{type:'text/javascript'})));ticker.onmessage=()=>{if(document.hidden&&NET.on&&!window.__pause)tick(performance.now())}}catch(e){}}
function netDown(){if(ticker){ticker.terminate();ticker=null}for(const pid of[...REM.keys()])dropMan(pid);ZM.clear();document.body.classList.remove('net');set('team','');NETS.live=false}
function leaveNet(){keepMe();net.quit();netDown()}
const roster=()=>[[0,myName(),myColor()],...[...REM.values()].map(R=>[R.pid,R.name,R.color])];
NET.onOpen=p=>{if(GUEST())net.send(p,['hi',settings.uid]);if(HOST()){[p.name,p.color]=unique(p.pid,p.name,p.color);addMan(p.pid,p.name,p.color);net.send(p,['init',{you:p.pid,map:mapId,diff:S.diff,info:NET.info,men:roster()}]);if(S.started)net.send(p,'["w",'+worldOut()+']');net.all(['men',roster()],p.pid);banner(`${p.name} вступает в род!`);evt(['ban',`${p.name} вступает в род!`],p.pid);sfx('horn',.4,1.3,2)}};
NET.onClose=(p,why)=>{if(!NET.on)return;if(HOST()){if(!p.open)return;dropMan(p.pid);net.all(['men',roster()]);bannerAll(`${p.name} покинул битву`);NET.poke=true;return}
  keepMe();const can=S.started&&!S.over&&NETS.live,id=NET.id,info=NET.info,pass=NET.pass||'',men=[[0,'',0],[NET.me,myName(),myColor()],...[...REM.values()].filter(R=>R.pid).map(R=>[R.pid,R.name,R.color])],me=NET.me,w=NETS.bye?'bye':why;NETS.bye=false;net.quit();netDown();if(!S.started||S.inMenu)return;if(S.over){$('goneback').style.display='none';return}saveClan(w,id,info,pass,men,me,can)};
NET.onBin=(p,b)=>{const t=new DataView(b).getUint8(0);if(GUEST()&&t===1)snapIn(b);else if(HOST()&&t===2){const r=readMan(new DataView(b),{i:1});r.pid=p.pid;takeMan(r)}};
NET.onMsg=(p,m)=>{if(!Array.isArray(m))return;if(HOST()){if(m[0]==='hi'){const R=REM.get(p.pid);if(BAN.has(m[1])){net.send(p,['bye']);setTimeout(()=>net.drop(p,'left'),250)}else if(R)R.uid=m[1];return}if(m[0]==='say'){const t=String(m[2]||'').slice(0,90),R=REM.get(p.pid);if(!R||performance.now()-(R.sayT||-1e9)<500)return;R.sayT=performance.now();heard(p.pid,t);net.all(['say',p.pid,t],p.pid);return}if(m[0]==='h')takeHits(p.pid,m[1]);else if(m[0]==='do')runFor(p.pid,m);return}
  if(m[0]==='say'){heard(m[1],m[2]);return}if(m[0]==='bye'){NETS.bye=true;net.drop(p,'left');return}if(m[0]==='init'){const i=m[1],mine=i.men.find(q=>q[0]===i.you);NET.me=i.you;NET.info=i.info;if(mine){NET.nick=mine[1];NET.color=mine[2]}netUp();NETS.typed='';S.mapPick=i.map;start(i.diff);S.quest=99;S.tut=0;for(const [pid,n,c] of i.men)if(pid!==NET.me)addMan(pid,n,c);try{const o=JSON.parse(sessionStorage.getItem('bk-me-'+NET.id)||'null');if(o)Object.assign(S,o)}catch(e){}drawBuffs();showGun(S.weapon);S.ammo=magSize();hero.position.set((NET.me%2?1:-1)*(1.4+NET.me*.5),0,9.6);for(const id of['wait','clanask','gone'])$(id).style.display='none';S.choosing=false;S.paused=false;$('pause').style.display='none';banner(`Ты в роду «${i.info.clan}»`)}
  else if(m[0]==='w'){if(S.started)worldIn(m[1])}else if(m[0]==='men'){const mine=m[1].find(q=>q[0]===NET.me);if(mine){NET.nick=mine[1];NET.color=mine[2];tint(king,NET.color)}const ids=m[1].map(q=>q[0]);for(const pid of[...REM.keys()])if(!ids.includes(pid))dropMan(pid);for(const [pid,n,c] of m[1])if(pid!==NET.me)addMan(pid,n,c)}else if(m[0]==='e')news(m[1])};
// ===== the training battle: one short task at a time, a golden trail shows the way, two small waves
const kb=s=>s.replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>');
const outFree=(x,z)=>{if(Math.hypot(x,z)<HQ.RB+.45)return false;const p=V(x,0,z);collide(p,.45);return Math.hypot(p.x-x,p.z-z)<.06},roomFree=(x,z)=>room.free(x,z);
const roadAt=k=>{const w=routes()[0];let L=0;for(let i=1;i<w.length;i++)L+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);let d=L*k;for(let i=1;i<w.length;i++){const [ax,az]=w[i-1],[bx,bz]=w[i],l=Math.hypot(bx-ax,bz-az);if(d<=l)return{x:ax+(bx-ax)*d/l,z:az+(bz-az)*d/l};d-=l}return{x:0,z:20}};
// a free place beside the middle of the road, close enough for frost to reach it
const frostAt=()=>{for(const k of[.5,.45,.55,.6,.4,.65]){const o=roadAt(k);for(const r of[3.5,4,4.6,5.2])for(let a=0;a<16;a++){const x=Math.round((o.x+Math.sin(a*Math.PI/8)*r)*2)/2,z=Math.round((o.z+Math.cos(a*Math.PI/8)*r)*2)/2;if(!why(x,z)&&outFree(x,z)&&![[1,0],[-1,0],[0,1],[0,-1]].some(q=>why(x+q[0],z+q[1])))return{x,z,h:2.2}}}return roadAt(.5)};
const barAt=()=>{for(let k=.97;k>.3;k-=.01){const o=roadAt(k);if(!whyTrap(0,o.x,o.z))return{...o,h:1.8}}return roadAt(.7)};
const wallSpot=()=>{const q=sides[0].L.lv?sides[0].R:sides[0].L,[x,z]=toW(0,q.u,YD-1.9);return{x,z,h:2.6}},left=()=>zombies.filter(z=>!z.dead).length+S.queue.length;
const mountSpot=()=>{const m=mounts.find(m=>m.type==='wall'&&m.slot.side===0&&m.slot.hp>0&&!taken(m));if(!m)return wallSpot();const [wx,wz]=toW(0,toL(0,m.x,m.z)[0],YD-2.3);return{x:m.x,z:m.z,y:m.y,h:1.9,wx,wz}};
const DUMMY={x:7,z:8.6,h:2.5};
// n: title, pc and tel: what to do, at: where to, on: when the task begins, ok: when it is done
const LESSON=[
 {n:'Осмотрись',pc:'Иди по золотым стрелкам к столбу света. [W A S D] шаг, мышь крутит камеру, [Shift] рывок',tel:'Иди по золотым стрелкам. Левый джойстик: шаг. Веди пальцем по экрану: камера',at:()=>({x:-7.4,z:1,h:2.4}),ok:()=>Math.hypot(hero.position.x+7.4,hero.position.z-1)<1.6},
 {n:'Первый удар',pc:'Ударь чучело мечом три раза: [ЛКМ]',tel:'Ударь чучело мечом три раза: нажимай на экран',at:()=>DUMMY,on(){S.hits=0},say:()=>`${S.hits} из 3`,ok:()=>S.hits>=3},
 {n:'Дорога к трону',pc:'Подойди к замку и нажми [O], чтобы войти',tel:'Нажми на замок и войди в него',at:()=>({x:0,z:HQ.RB+1,h:2.6}),ok:()=>S.room},
 {n:'Первый приказ',pc:'Иди к трону и нажми [K]. Потом выбери указ',tel:'Иди к трону, нажми «Трон», сядь и выбери указ',at:()=>S.sit?null:{x:ROOM.throne[0],z:ROOM.throne[1]+.9,h:2.4},ok:()=>S.decreeW===S.wave&&!S.choosing},
 {n:'Дар короны',pc:'Корона даёт тебе первый навык. Выбери любой',tel:'Корона даёт тебе первый навык. Выбери любой',on(){S.pk=Object.values(S.perks).reduce((a,b)=>a+b,0);S.levelups++},ok:()=>!S.choosing&&Object.values(S.perks).reduce((a,b)=>a+b,0)>S.pk},
 {n:'Штаб короля',pc:'Встань шагом и иди за трон, в штаб. У стола нажми [6]: отряд выйдет навстречу врагу',tel:'Шагни и иди за трон, в штаб. Нажми «Стол битвы», затем «Отряд в бой»',on(){S.sent=false;S.freeSquad=Math.max(1,S.freeSquad);S.sendCd=0},at:()=>({x:ROOM.table[0]-3.6,z:ROOM.table[1]+.6,h:2.2}),ok:()=>S.sent},
 {n:'Назад во двор',pc:'Отряд уже в поле. Нажми [O], чтобы выйти во двор',tel:'Отряд уже в поле. Нажми «Выйти»',ok:()=>!S.room},
 {n:'Первая стена',pc:'Подойди к голограмме стены и нажми [K]',tel:'Подойди и нажми на голограмму стены, затем «Построить»',at:wallSpot,ok:()=>sides[0].L.lv+sides[0].R.lv>0},
 {n:'Пушка на стене',pc:'Нажми [T], подойди к столбу света и поставь пулемёт: [ЛКМ]',tel:'Нажми 🔨, затем два раза на верх стены',at:mountSpot,ok:()=>pads.some(p=>p.slot)},
 {n:'Баррикада на пути врага',pc:'Выйди за ворота. [Y] ловушки, баррикада уже выбрана, [ЛКМ] поставить',tel:'Выйди за ворота. 🔨, «Ловушки», затем два раза на землю',on(){S.trapped=false},at:barAt,ok:()=>S.trapped},
 {n:'Первая волна',pc:'Всё готово. Начни бой: [G]',tel:'Всё готово. Нажми «Начать бой»',ok:()=>S.wave>0},
 {n:'Отбей атаку',pc:'[ЛКМ] меч, [ПКМ] прицел и огонь, [C] рывок сквозь врагов',tel:'Нажимай рядом с врагом: меч. Правый джойстик: огонь. ⚡ рывок',say:()=>`врагов: ${left()}`,ok:()=>!S.active&&S.wave>0},
 {n:'Мороз на пути врага',pc:'Враги шли слишком быстро. [T], затем [3], и поставь Мороз у столба света: [ЛКМ]',tel:'Враги шли слишком быстро. 🔨, «Мороз», затем два раза у столба света',at:()=>S.fr||(S.fr=frostAt()),ok:()=>pads.some(p=>p.tower.k===2)},
 {n:'Сделай её сильнее',pc:'Стоя рядом с пушкой, нажми [U]',tel:'Нажми на пушку, затем «Улучшить»',at:()=>{const p=pads.find(p=>p.tower.k===2);return p&&{x:p.x,z:p.z,h:3.2}},ok:()=>pads.some(p=>p.tower.lv>1)},
 {n:'Вторая волна',pc:'Теперь серьёзнее. Начни бой: [G]',tel:'Теперь серьёзнее. Нажми «Начать волну»',ok:()=>S.wave>1},
 {n:'Сразись!',pc:'Зажми [ЛКМ] и отпусти: удар, который раскалывает землю',tel:'Врывайся в толпу: король сам расколет землю мечом',say:()=>`врагов: ${left()}`,ok:()=>!S.active&&S.wave>1}];
const NUKE_L={pc:'Ядерная стрела готова! [F], наведи мышью на врагов, [ЛКМ] пуск',tel:'Ядерная стрела готова! Нажми 🏹, выбери зону и нажми ещё раз'};
function train(){settings.nohelp=true;settings.clean=false;settings.trained=1;saveSet();S.mapPick=0;start(0);S.fr=null;S.nukeL=false;S.tut=1;lesson();banner('ОБУЧАЮЩИЙ БОЙ')}
function lesson(){const q=LESSON[S.tut-1];if(!q)return;S.gold=Math.max(S.gold,320);S.lives=Math.max(S.lives,20);if(S.build>=0){S.build=-1;$('hammer').classList.remove('sel')}S.tab=0;S.sel=null;shown='~';S.tutT=0;q.on&&q.on()}
function tutPlan(w){const q=Array(w===1?6:10).fill('walk');if(w===2)q.push('run','run','run','shield','brute');return q}
function tutStep(dt){const el=$('tut'),q=LESSON[S.tut-1];if(!S.tut||!q||!S.started||S.over||S.map||S.nuke){guideOff($('gps'));if(el.style.display!=='none')el.style.display='none';return}
  S.tutT+=dt;S.lives=Math.max(S.lives,5);if(q.n==='Сразись!'&&!S.nukeL&&left()<=8){S.nukeL=true;S.charge=100;beep(520,.3,'triangle',.1,1.6)}
  const body=S.nukeL&&S.charge>=100&&S.active?NUKE_L:q,html=`<i style="width:${(S.tut-1)/LESSON.length*100}%"></i><b>${q.n}</b><span>${q.say?q.say():`${S.tut} / ${LESSON.length}`}</span><p>${kb(touch?body.tel:body.pc)}</p>`;if(el.style.display!=='block')el.style.display='block';set('tuttext',html);
  const to=S.choosing||S.paused?null:q.at&&q.at();guide(dt,hero.position,to||null,S.room?roomFree:outFree,S.room?room.floorY:(x,z)=>walkway({x,z}),$('gps'));
  if(S.tutT>.35&&q.ok()){coinSound(true);pop(hero.position.clone().setY(hero.position.y+3.2),'Готово!','big');S.tut++;if(S.tut>LESSON.length)tutDone();else lesson()}}
function tutDone(){S.tut=99;guideOff($('gps'));$('tut').style.display='none';S.choosing=true;fireHeld=false;setAim(false);S.gold+=200;S.earned+=200;if(locked())document.exitPointerLock();$('tutend').style.display='flex';$('tutold').style.display=store('ninja-save')?'':'none';sfx('horn',.6,.9,2)}
function tutQuit(){if(!S.tut)return;S.tut=0;guideOff($('gps'));$('tut').style.display='none';pause(false);S.next=Math.max(60,S.next);banner('Обучение закончено. Дальше сам!')}
// ===== short hints for the first real battles: each is shown once in a lifetime and never two in a row
const HINTS=[['hurt',()=>S.hp<maxHp()*.4,'Раны короля затягиваются сами. Отскочите рывком [C] и вернитесь в бой.','Раны короля затягиваются сами. Отскочите рывком ⚡ и вернитесь в бой.'],
 ['nuke',()=>S.active&&S.charge>=100&&left()>6,'Ядерная стрела готова. Нажмите [F] и выберите самую густую толпу.','Ядерная стрела готова. Нажмите 🏹 и выберите самую густую толпу.'],
 ['gren',()=>S.active&&S.gren>1&&foes(9).length>4,'Они идут плотно. Бросьте гранату: [Q], а если держать, можно выбрать клинки.','Они идут плотно. Бросьте гранату: 💣, а если держать, можно выбрать клинки.'],
 ['up',()=>!S.active&&pads.some(p=>p.tower.lv<2)&&pads.length>2&&S.gold>260,'Одна сильная пушка лучше трёх слабых. Подойдите к ней и нажмите [U].','Одна сильная пушка лучше трёх слабых. Нажмите на неё и улучшите.'],
 ['send',()=>S.active&&S.wave>1&&!troops.length&&S.sendCd<=0&&S.gold>=troopCost()+60,'Отряд ниндзя задержит врага в поле: [6].','Отряд ниндзя задержит врага в поле: 🥷.'],
 ['ess',()=>!S.active&&S.ess>=2,'Накопилась эссенция. В замке, за троном слева, на неё вырезают руны и варят зелья.','Накопилась эссенция. В замке, за троном слева, на неё вырезают руны и варят зелья.']];
let hintT=0;function hintStep(dt){if((hintT-=dt)>0)return;hintT=1;if(S.tut||S.wave>8||S.room||S.choosing||S.aim||S.map||S.nuke||S.build>=0||tellT>0||settings.clean||S.down>0)return;const seen=settings.seen||(settings.seen={}),q=HINTS.find(q=>!seen[q[0]]&&q[1]());if(!q)return;seen[q[0]]=1;saveSet();showTip(kb(touch?q[3]:q[2]),6);hintT=25}

// ===== first tasks, one at a time, each pays
const QUESTS=[['Подойди к голограмме и построй ворота',()=>sides.some(s=>s.gate.lv)],['Построй две стены рядом с воротами',()=>sides.some(s=>s.L.lv&&s.R.lv)],['Поставь пушку на стену: 🔨, подойди к стене, ✔',()=>pads.some(p=>p.slot)],['Поставь ловушку на пути врага: 🔨, «Ловушки»',()=>S.trapped],['Укрепи любую часть базы до камня',()=>slots.some(q=>q.side!==undefined&&q.lv>1)],['Подойди к замку и найми воина',()=>squad.length>0],['Войди в замок и сядь на трон',()=>S.decreeW>=0],['Отправь отряд ниндзя: кнопка 🥷',()=>S.sent]];
const QT=['Нажми на голограмму ворот и построй их','Нажми на голограммы стен и построй две','Поставь пушку: 🔨, нажми на стену, ✔','Поставь ловушку: 🔨, «Ловушки», нажми на землю','Нажми на стену и укрепи до камня','Нажми на замок и найми воина','Нажми на замок, войди и сядь на трон','Отправь отряд ниндзя: кнопка 🥷'];
function quest(){const q=QUESTS[S.quest];if(!S.tut&&!GUEST()&&q&&q[1]()){S.quest++;S.gold+=30;S.earned+=30;coinSound(true);pop(atY(hero.position.clone(),3.4),'Задание: +30 🪙','big')}}
// ===== HUD
let shown='';const last_={};
const set=(id,v)=>{if(last_[id]!==v){last_[id]=v;$(id).innerHTML=v}};
const ghost=new THREE.Group();scene.add(ghost);let ghostKey='';
const beam=mesh(new THREE.CylinderGeometry(1.5,1,3.4,24,1,true),beamMat,0,1.7,0,ghost),disc=mesh(new THREE.RingGeometry(1.05,1.2,40),holoMat,0,.12,0,ghost);disc.rotation.x=-Math.PI/2;let ghostT=null;
function showGhost(k,lv,mod,x,y,z,scale,yaw,bad){const key=k+'-'+lv+'-'+mod;if(key!==ghostKey){if(ghostT)ghost.remove(ghostT.g);ghostT=k==='t'?{g:buildTrap(lv,holoMat)}:buildTower(k,lv,mod,holoMat);ghost.add(ghostT.g);ghostKey=key}
  ghost.visible=true;ghost.position.set(x,y,z);ghost.scale.setScalar(scale);ghostT.g.rotation.y=yaw;beam.visible=disc.visible=scale===1&&k!=='t';holoColor.set(bad?0xff4030:0x45e0ff)}
function panel(){badge(1/60);const off=!S.started||S.over||S.aim||S.down>0||S.map;const p=off?null:nearPad(),t=p&&p.tower,placing=!off&&!p&&S.build>=0,sl=off||placing?null:nearSlot();
  ghost.visible=false;rangeRing.visible=!!p||placing;document.body.classList.toggle('building',placing);let note='';
  let bad='';
  if(placing&&S.tab){const c=spot(),k=S.build,q=roadSpot(k,c.x,c.z);bad=whyTrap(k,c.x,c.z)||(S.gold<trapPrice(k)?'Не хватает монет':'');showGhost('t',k,0,q.x,GY(q.x,q.z),q.z,1,q.rot,bad);rangeRing.visible=false;note=bad||`Голограмма: ${TRAPS[k].n}, ${TRAPS[k].tip}`}
  else if(placing){const c=spot(),k=S.build,q=mountAt(c.x,c.z),x=q?q.x:c.x,z=q?q.z:c.z,high=reach(x,z,q),y=q?q.y:GY(x,z),ln=linkOf(x,z,k);bad=why(c.x,c.z)||(S.gold<priceOf(k)?'Не хватает монет':'');
    showGhost(k,1,0,x,y,z,1,S.camYaw+Math.sin(performance.now()/900)*.5,bad);rangeRing.position.set(x,.14,z);rangeRing.scale.setScalar(range(k,1,high));rangeRing.material.color.set(bad?0xff5a4a:0x6fe4ff);
    note=bad||[`Голограмма: ${KINDS[k].n}, ${KINDS[k].lv[0].n}`,q?'На стене':'',high>1?`Дальность +${Math.round((high-1)*100)}%`:'',ln?`Связка: урон +${Math.round(ln*100)}%`:''].filter(Boolean).join(' · ')}
  else if(p){rangeRing.position.set(p.x,.14,p.z);rangeRing.scale.setScalar(range(t.k,t.lv,p.high));rangeRing.material.color.set(0xffffff);
    if(!t.mod&&t.born<=0)showGhost(t.k,Math.min(4,t.lv+1),t.lv>3?1:0,p.x,py(p)+2.9,p.z,.62,performance.now()/900,S.gold<upCost(t));
    note=[t.mod?KINDS[t.k].mods[t.mod-1].n+(t.star?`, разгон ${'★'.repeat(t.star)}`:''):t.lv<4?`Дальше: ${KINDS[t.k].lv[t.lv].n}, ${KINDS[t.k].lv[t.lv].d}. Урон ${Math.round(KINDS[t.k].dmg*KINDS[t.k].lv[t.lv-1].m)} → ${Math.round(KINDS[t.k].dmg*KINDS[t.k].lv[t.lv].m)}`:'Выбери модификацию',p.high>1?`Дальность +${Math.round((p.high-1)*100)}%`:'',p.link?`Связка +${Math.round(p.link*100)}% урона`:''].filter(Boolean).join(' · ')}
  if(sl&&!p)note=sl.type==='hq'?above()?'Королевский балкон: воины на всей базе сражаются на 30% сильнее':`Замок: ${hqn(sl.lv)}${sl.lv>1?', стреляет сам':''}`:sl.lv?`${PARTN[sl.type]}${sl.side!==undefined?`: ${lvn(sl.lv)}, прочность ${Math.ceil(sl.hp)} из ${sl.max}${slotCost(sl)!==undefined&&sl.hp>=sl.max?` → ${slotMax(sl,sl.lv+1)}`:''}`:`: ${lvn(sl.lv)}. Пушка на ней: дальность +${Math.round((reach(sl.x,sl.z,sl)-1)*100)}%, урон +${8*(sl.lv-1)}%`}`:`Голограмма: ${PARTN[sl.type]}${sl.side!==undefined?`, ${SN[sl.side].toLowerCase()}`:', дальность пушки +40%'}`;
  set('hint',note);
  const sc=sl&&slotCost(sl),sd=sl&&sl.side!==undefined?sideCost(sl.side):0,worn=sl&&sl.lv&&sl.side!==undefined&&sl.hp<sl.max*.99;
  const key=placing?['b',S.tab,S.build,pads.length,traps.length,barrels.length,S.wave,(S.tab?TRAPS:KINDS).map((k,i)=>S.gold>=(S.tab?trapPrice(i):priceOf(i))),!!bad].join():p||sl?[p?pads.indexOf(p)+'-'+t.lv+'-'+t.mod+'-'+t.aim+'-'+t.star+(S.gold>=upCost(t)):'',sl?slots.indexOf(sl)+'-'+ready()+squad.length+(S.gold>=squadCost())+sl.lv+(S.gold>=sc)+(S.gold>=sd)+sd+(worn?fixCost(sl)+(S.gold>=fixCost(sl)):''):''].join():'';
  document.body.classList.toggle('haspanel',!!key);if(key===shown)return;shown=key;const el=$('panel');el.innerHTML='';if(!key)return;if(touch)setTimeout(()=>document.body.style.setProperty('--ph',el.offsetHeight+'px'));
  const btn=(html,cls,fn)=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.addEventListener('pointerdown',e=>{e.preventDefault();wake();S.selT=11;const c=/off/.test(cls)&&/🪙(\d+)/.exec(html);if(c&&S.gold<+c[1])pop(atY(hero.position.clone(),3.2),`Не хватает ${+c[1]-S.gold} 🪙`,'crit');fn()});el.appendChild(b)};
  if(touch&&!placing){btn('✕','no shut',()=>choosePart(null));const k=p&&p.slot?{q:p.slot}:sl&&!p&&pads.find(o=>o.slot===sl)?{p:pads.filter(o=>o.slot===sl).sort((a,b)=>Math.hypot(a.x-hero.position.x,a.z-hero.position.z)-Math.hypot(b.x-hero.position.x,b.z-hero.position.z))[0]}:null;if(k)btn(k.q?`<b>${PARTN[k.q.type]}</b><small>под пушкой</small>`:'<b>Пушка</b><small>наверху</small>','',()=>choosePart(k))}
  if(placing){const T=S.tab?TRAPS:KINDS,pr=S.tab?trapPrice:priceOf;btn('✕<small>Отмена</small>','no',buildMode);btn(`⇄<small>${S.tab?'Пушки':'Ловушки'}</small>`,'tab',()=>setTab());T.forEach((k,i)=>btn(`<b>${k.n}</b><small>${k.tip}</small>🪙${pr(i)}<em>${i+1}</em>`,(S.gold<pr(i)?'off ':'')+(S.build===i?'sel':''),()=>build(i)));
    btn('✔<small>Поставить</small>','ok'+(bad?' off':''),confirmBuild);return}
  if(sl&&sc!==undefined)btn(`<b>${sl.type==='hq'?'Улучшить':sl.lv?'Укрепить: '+lvn(sl.lv+1):'Построить'}</b><small>${sl.type==='hq'?hqn(sl.lv+1):PARTN[sl.type]}</small>🪙${sc}<em>K</em>`,'wide fort '+(S.gold<sc?'off':''),slotUp);
  if(sl&&sl.type==='hq')btn(`<b>Войти в замок</b><small>${ready()?'тронный зал':'бой не остановится'}</small><em>O</em>`,'wide door',door);
  if(sl&&sl.type==='hq'&&squad.length<SQMAX)btn(`<b>Нанять воина</b><small>на стенах ${squad.length} из ${SQMAX}</small>🪙${squadCost()}<em>N</em>`,'wide fort '+(S.gold<squadCost()?'off':''),hire);
  if(sd)btn(`<b>Вся сторона</b><small>${lvn(Math.min(sides[sl.side].gate.lv,sides[sl.side].L.lv,sides[sl.side].R.lv)+1)}, ворота, стены, башни</small>🪙${sd}<em>J</em>`,'wide fort '+(S.gold<sd?'off':''),sideUp);
  if(worn)btn(`<b>Ремонт</b><small>${PARTN[sl.type]}</small>🪙${fixCost(sl)}<em>L</em>`,'fort '+(S.gold<fixCost(sl)?'off':''),fix);
  if(!p)return;
  {const poor=S.gold<upCost(t)?'off':'';if(t.lv<4)btn(`<b>Улучшить</b><small>${KINDS[t.k].lv[t.lv].n}</small>🪙${upCost(t)}<em>U</em>`,'wide '+poor,()=>upgrade(1));
    else if(!t.mod)KINDS[t.k].mods.forEach((m,i)=>btn(`<b>${m.n}</b><small>${m.d}</small>🪙${upCost(t)}<em>${'UI'[i]}</em>`,'wide '+poor,()=>upgrade(i+1)));
    else if((t.star||0)<STARS)btn(`<b>Разгон ${(t.star||0)+1}</b><small>урон +${((t.star||0)+1)*20}%</small>🪙${upCost(t)}<em>U</em>`,'wide '+poor,()=>upgrade(1));
    btn(`<b>Цель</b><small>${AIMS[t.aim||0]}</small><em>9</em>`,'',aimMode);
    btn(`<b>Продать</b><small>${KINDS[t.k].n}</small>+${Math.round(t.spent*.65)}<em>X</em>`,'',sell)}}
// ===== touch: tap a gun, a wall or the castle to open its card; a small badge shows what is close
const scr=(x,y,z)=>{const v=slotA.set(x,y,z).project(cam);return v.z<1&&v.z>-1?[(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]:null},worldPx=(x,z)=>innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(1,Math.hypot(cam.position.x-x,cam.position.y,cam.position.z-z)));
function pickAt(X,Y){let b=null,bd=20;const see=(o,x,y,z,r,plus)=>{const s=scr(x,y,z);if(!s)return;const d=Math.hypot(s[0]-X,s[1]-Y)-r*worldPx(x,z)+plus+.25*Math.hypot(cam.position.x-x,cam.position.z-z);if(d<bd){bd=d;b=o}};
  for(const p of pads){const o={p},y=p.y||0;see(o,p.x,y+.5,p.z,.7,-6);see(o,p.x,y+1.4,p.z,.7,-6)}
  for(const q of slots){const o={q};if(q.type==='hq'){for(let y=1;y<8;y+=1.5)see(o,q.x,y,q.z,2.6,4)}else if(q.type==='corner'){see(o,q.x,1,q.z,1.2,2);see(o,q.x,2.4,q.z,1.2,2)}else for(let u=-(q.type==='gate'?1.6:3);u<=3;u+=1.5){if(q.type==='gate'&&u>1.7)break;const [x,z]=toW(q.side,q.u+u,YD);for(const y of[.5,1.4,2.2])see(o,x,y,z,.55,0)}}return b}
const farOf=s=>{const x=s.p?s.p.x:s.q.x,z=s.p?s.p.z:s.q.z;return Math.hypot(x-hero.position.x,z-hero.position.z)-(s.q&&s.q.type==='hq'?5:0)};
function choosePart(o){if(o&&farOf(o)>17){banner('Слишком далеко, подойди ближе');return}S.sel=o;S.selT=11;shown='~';if(o)beep(620,.05,'triangle',.04,1.2);else beep(300,.05,'triangle',.03,.8)}
function tapAt(X,Y){if(S.isle){if(S.started&&!S.paused&&!S.aim)strikeNow();return}if(!S.started||S.over||S.paused||S.choosing||S.aim||S.nuke||S.map||S.room||S.down>0)return;
  if(S.build>=0){let b=null,bd=34;if(!S.tab)for(const m of mounts)if(m.slot.hp>0)for(const y of[m.y-.4,m.y+.3,m.y+1.2]){const s=scr(m.x,y,m.z);if(s){const d=Math.hypot(s[0]-X,s[1]-Y);if(d<bd){bd=d;b={x:m.x,z:m.z}}}}
    if(!b){const d=slotA.set(X/innerWidth*2-1,1-Y/innerHeight*2,.5).unproject(cam).sub(cam.position);if(d.y>=-.01)return;const k=-cam.position.y/d.y,r=v=>Math.round(v*2)/2;b={x:r(cam.position.x+d.x*k),z:r(cam.position.z+d.z*k)};b=snapTo(b)}
    if(Math.hypot(b.x-hero.position.x,b.z-hero.position.z)>24){banner('Слишком далеко, подойди ближе');return}
    const o=spot();if(S.bs&&Math.hypot(o.x-b.x,o.z-b.z)<1.3){confirmBuild();return}S.bs={...b,hx:hero.position.x,hz:hero.position.z};beep(520,.05,'triangle',.04,1.1);shown='';return}
  // in the thick of a fight a tap is a blow
  if((S.near||99)<4.2&&!S.sel||S.tut&&LESSON[S.tut-1]?.n==='Первый удар'){strikeNow();return}
  const o=pickAt(X,Y);if(o&&S.sel&&(o.p?o.p===S.sel.p:o.q===S.sel.q)){choosePart(null);return}if(o)choosePart(o);else if(S.sel)choosePart(null);else if((S.near||99)<9)strikeNow()}
const selM=new THREE.LineBasicMaterial({color:0xffc860,transparent:true,opacity:.9,depthWrite:false,fog:false}),selB=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),selM);selB.visible=false;selB.frustumCulled=false;scene.add(selB);
function badge(dt){const M=$('mark');if(!touch)return;const idle=S.started&&!S.over&&!S.room&&!S.aim&&!S.map&&!S.nuke&&S.build<0&&S.down<=0&&!S.choosing&&!S.paused;
  if(S.build>=0&&S.bs&&Math.hypot(S.bs.hx-hero.position.x,S.bs.hz-hero.position.z)>3.5)S.bs=null;
  if(S.sel){S.selT-=dt;if(!idle||S.selT<=0||farOf(S.sel)>19||S.sel.p&&!pads.includes(S.sel.p)||S.selT<8&&(S.near||99)<3.4)S.sel=null,shown='~'}
  selB.visible=!!S.sel&&idle;if(selB.visible){const {p,q}=S.sel,t=performance.now()/1000;selM.opacity=.55+.35*Math.sin(t*5);if(p){selB.position.set(p.x,py(p)+1,p.z);selB.scale.set(2,2.3,2);selB.rotation.y=0}else{const [w,H,d,v]=q.type==='gate'?[4.4,4,1.8,0]:q.type==='wall'?[7,2.8,1.7,0]:q.type==='corner'?[3.4,4.4,3.4,0]:[9,HQTOP(q.lv)+.6,9,0];selB.position.set(q.x,H/2+.05,q.z);selB.scale.set(w,H,d);selB.rotation.y=q.side!==undefined?ROT[q.side]:0}}
  let o=null;if(idle&&!S.sel&&S.dash<=0){const p=nearPad(true),q=p?null:nearSlot(true);o=p?{p}:q?{q}:null}M.o=o;if(!o){M.style.display='none';return}
  let ic='⬆',cls='';if(o.p){const t=o.p.tower;if((t.star||0)>=STARS)ic='🎯';else if(S.gold>=upCost(t))cls='go'}else{const q=o.q,cost=slotCost(q);if(q.type==='hq'){ic='🏰';cls='go'}else if(q.lv&&q.hp<q.max*.99){ic='🛠️';cls='hurt'}else if(!q.lv){ic='🔨';if(S.gold>=cost)cls='go'}else if(cost!==undefined&&S.gold>=cost)cls='go'}
  const s=o.p?scr(o.p.x,py(o.p)+2.7,o.p.z):o.q.type==='hq'?scr(o.q.x+Math.sin(S.camYaw+Math.PI)*4.4,3.2,o.q.z+Math.cos(S.camYaw+Math.PI)*4.4):scr(o.q.x,o.q.type==='wall'?2.7:3.6,o.q.z);if(!s){M.style.display='none';return}
  set('mark',ic);M.className=cls;M.style.display='block';const W=innerWidth,L=W>innerHeight;M.style.transform=`translate(${clamp(s[0],L?150:26,W-(L?190:26))-20}px,${clamp(s[1],L?104:215,innerHeight-(L?120:215))-20}px)`}
const TIPS={wave:['Начать волну, не дожидаясь таймера','G'],hold:['Пауза между волнами: строй сколько хочешь','7'],speed:['Скорость игры: ×1, ×2, ×3'],hammer:['Стройка: пушки и ловушки','Tab'],eye:['Чистый вид: спрятать карточки и голограммы улучшений','Tab'],shopbtn:['Магазин: оружие, ремонт, припасы','B'],dronebtn:['Дроны: летают с королём или стерегут замок','8'],map:['Вся карта сверху','M'],pbtn:['Пауза и настройки','P'],reload:['Перезарядить оружие','R'],air:['Ядерная стрела: выбери зону и стреляй из лука. Копится за убийства','F'],swap:['Следующее оружие','Z'],gren:['Бросок. Держи, чтобы сменить: граната, клинки, сюрикены','Q'],army:['Отправить отряд ниндзя в атаку за монеты','6'],dash:['Рывок мечом вперёд сквозь врагов','Shift'],disco:['Все зомби танцуют 6 секунд','V'],
  resumeRun:['Вернуться в сохранённую игру'],go:['Начать игру на выбранной карте'],leave:['Закрыть магазин','B'],resume:['Вернуться в бой','P'],restart:['Выйти в меню. База сохранится между волнами'],retry:['Начать с последнего сохранения'],again:['Главное меню'],helpok:['Закрыть это окно']},
 SETT={fps:'Показывает скорость игры на твоём устройстве',gfx:'Если игра тормозит, выбери «Быстрая»',music:'Музыка в бою и в замке',voice:'Голос короля и рассказчика',guns:'Громкость пушек, взрывов и пуль',mute:'Весь звук сразу'},DIFT=['Больше монет и 25 жизней, но зомби всё равно крепкие','Как задумано: 20 жизней, волны растут долго','Зомби вдвое крепче, чем на лёгком, жизней 12, счёт в 2.5 раза выше','5 жизней, зомби почти не остановить, каждая монета на счету. Счёт в 5 раз выше'],
 PTIP=[[/Построить/,'Построить на месте голограммы','K'],[/Укрепить/,'Прочнее стены и новый вид','K'],[/<b>Улучшить.*🏰|hq/,'','K'],[/Войти в замок/,'Трон, штаб, башня рун, темница, оружейная и катакомбы','O'],[/Нанять воина/,'Стрелок встанет на стену и будет биться сам','N'],[/Вся сторона/,'Ворота, стены и построенные угловые башни этой стороны одной кнопкой','J'],[/Ремонт/,'Вернуть полную прочность','L'],[/<b>Цель/,'Кого бить первым: ближе к замку, самого крепкого, ближнего или летунов и быстрых','9'],[/Продать/,'Вернёт 65% потраченных монет','X'],[/Разгон/,'Ещё больше урона этой пушке','U'],[/Отмена/,'Закрыть стройку','Tab'],[/^⇄/,'Переключить: пушки или ловушки','Tab'],[/Поставить/,'Поставить туда, где голограмма','ЛКМ'],[/Улучшить/,'Следующий уровень: сильнее и с новым видом']];
let tipEl=null,tipT=0;function tipOf(b){if(b.dataset.tip)return[b.dataset.tip,b.dataset.key];if(TIPS[b.id])return TIPS[b.id];const d=b.dataset;if(d.set)return[SETT[d.set]];if(d.diff)return[DIFT[d.diff]];if(d.help!==undefined)return['Все клавиши и советы','H'];if(d.go)return[{maps:'Выбрать карту и сложность',set:'Графика и звук',home:'Назад в меню'}[d.go]];
  if(b.parentNode.id==='panel'){for(const k of S.tab?TRAPS:KINDS)if(b.innerHTML.includes(`<b>${k.n}</b>`)&&S.build>=0)return[TRAPT[k.n]||`${k.n}: ${k.lv?k.lv[0].d||k.tip:k.tip}`,b.querySelector('em')&&b.querySelector('em').textContent];const h=b.innerHTML;for(const q of PTIP)if(q[1]&&q[0].test(h))return[q[1],q[2]]}return null}
const TRAPT={'Баррикада':'Враги останавливаются и ломают её','Бочка':'Взрывается от удара мечом, выстрела, клинка или рывка','Шипы':'Ранят и замедляют всех, кто идёт сверху','Смола':'Враги вязнут, а от огня смола загорается','Мина':'Взрывается под первым же врагом','Забор':'Дёшево. Враги обходят его, а если прохода нет, ломают','Каменная стена':'Крепкая. Ставь одну к другой и строй лабиринт','Колья':'Держат врагов и ранят тех, кто их ломает'};
function tipHide(){clearTimeout(tipT);tipEl=null;$('tip').classList.remove('on')}
function tipShow(b){const q=tipOf(b);if(!q||!q[0]||!b.isConnected||b!==tipEl)return;const T=$('tip');T.innerHTML=q[0]+(q[1]?`<kbd>${q[1]}</kbd>`:'');const r=b.getBoundingClientRect(),w=T.offsetWidth,hh=T.offsetHeight,up=r.top>hh+16;T.style.left=clamp(r.left+r.width/2-w/2,8,innerWidth-w-8)+'px';T.style.top=(up?r.top-hh-10:Math.min(innerHeight-hh-8,r.bottom+10))+'px';T.classList.add('on')}
if(!touch){addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('button,[data-tip]');if(b===tipEl)return;tipHide();if(b&&!locked()){tipEl=b;tipT=setTimeout(()=>tipShow(b),260)}});addEventListener('pointerdown',tipHide,true);addEventListener('keydown',tipHide,true);document.addEventListener('pointerlockchange',tipHide);document.documentElement.addEventListener('pointerleave',tipHide);setInterval(()=>{if(tipEl&&!tipEl.getClientRects().length)tipHide()},200)}
const mini=$('mini'),mc=mini.getContext('2d');
function minimap(){const W=mini.width,H=mini.height,q=W/(SITE?306:100),X=x=>W/2-x*q,Y=z=>H/2-z*q;mc.clearRect(0,0,W,H);
  const open=ORDER.slice(0,S.sides);routes().forEach((w,s)=>{const on=open.includes(s);mc.strokeStyle=on?'#b09468':'#ffffff22';mc.lineWidth=SITE?on?2.5:1:on?5:2;mc.beginPath();w.forEach(([x,z],i)=>i?mc.lineTo(X(x),Y(z)):mc.moveTo(X(x),Y(z)));mc.stroke();if(on){mc.fillStyle='#ff3d5e';mc.beginPath();mc.arc(X(w[0][0]),Y(w[0][1]),4+(S.warn===s?2*Math.sin(performance.now()/150)+2:0),0,7);mc.fill()}});
  const dot=(x,z,r,c)=>{mc.fillStyle=c;mc.beginPath();mc.arc(X(x),Y(z),SITE?r*.8:r,0,7);mc.fill()};mc.fillStyle='#0c1830';mc.fillRect(X(YD),Y(YD),YD*2*q,YD*2*q);
  for(const p of slots){if(p.side===undefined)continue;const h=p.type==='gate'?2:WH,[a,b]=toW(p.side,p.u-h,YD),[c,d]=toW(p.side,p.u+h,YD),f=p.hp/p.max;mc.strokeStyle=p.hp<=0?'#ffffff30':f>.6?'#5aff9a':f>.3?'#ffb03a':'#ff4a3a';mc.lineWidth=(p.type==='gate'?4:2.5)*(SITE?.6:1);mc.beginPath();mc.moveTo(X(a),Y(b));mc.lineTo(X(c),Y(d));mc.stroke()}
  for(const b of barrels)if(b.on)dot(b.g.position.x,b.g.position.z,2,'#ff7a1a');for(const t of traps)dot(t.x,t.z,2,'#e8d8b0');
  for(const c of crystals)dot(c.x,c.z,2,'#ffd35a');for(const p of pads)dot(p.x,p.z,2.6,'#6fd8ff');for(const m of troops)if(m.hp>0)dot(m.x,m.z,2.2,'#7dffb0');
  for(const z of zombies)if(!z.dead)dot(z.g.position.x,z.g.position.z,z.type==='boss'?5:z.type==='brute'?3.5:2.2,z.type==='boss'?'#ffb02e':z.type==='gold'?'#ffe14a':'#ff5544');
  for(const d of drops)dot(d.g.position.x,d.g.position.z,3,'#ffd35a');dot(0,0,4,'#35d8ff');
  for(const R of REM.values())if(R.fresh&&!R.fs.room)dot(R.nx,R.nz,3.6,'#'+COLORS[R.color].toString(16).padStart(6,'0'));dot(hero.position.x,hero.position.z,3.5,'#fff');const a=S.aim?S.yaw:S.camYaw;mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.beginPath();mc.moveTo(X(hero.position.x),Y(hero.position.z));mc.lineTo(X(hero.position.x+Math.sin(a)*6),Y(hero.position.z+Math.cos(a)*6));mc.stroke()}
function popStep(dt){
  for(let i=pops.length-1;i>=0;i--){const q=pops[i];q.t-=dt;q.p.y+=dt*1.2;const v=q.p.clone().project(cam);
    if(q.t<0){q.el.remove();pops.splice(i,1);continue}
    q.el.style.display=v.z<1?'block':'none';q.el.style.transform=`translate(${(v.x+1)/2*innerWidth}px,${(1-v.y)/2*innerHeight}px) translate(-50%,-50%)`;q.el.style.opacity=Math.min(1,q.t*2)}}
function hud(dt){
  {const b=document.body.classList;b.toggle('tuting',S.tut>0);b.toggle('aiming',!!S.aim);b.toggle('mapopen',!!S.map);b.toggle('nuking',!!S.nuke);b.toggle('fight',!!S.active);b.toggle('advon',tellT>0);b.toggle('hasquest',!!last_.quest)}
  $('hp').style.width=Math.max(0,S.hp/maxHp()*100)+'%';$('xp').style.width=S.xp/S.need*100+'%';
  set('lives',S.lives);set('ess',S.ess);set('gold',S.gold);set('wn',S.endless?S.wave+' ∞':S.wave+'/'+WAVES);set('score',S.score);set('lv',S.level);
  set('ammo',S.reload>0?'Перезарядка…':`${weapon().n}: ${S.ammo} / ${magSize()}${S.zoom?` · ×${ZOOM[S.zoom]}`:''}`);
  $('air').style.setProperty('--p',S.charge+'%');$('air').classList.toggle('ready',S.charge>=100);
  $('reload').style.display=S.aim?'block':'none';$('swap').style.display=S.owned.length>1?'block':'none';
  for(const [id,cd,max] of[['dash',S.dashN>=DASHN?0:DASHT-S.dashR,DASHT],['disco',S.discoCd,45]]){$(id).style.setProperty('--p',(100-Math.max(0,cd)/max*100)+'%');$(id).classList.toggle('ready',id==='dash'?S.dashN>0:cd<=0)}set('dcount',S.dashN);
  const r=ready();$('wave').style.display=r?'block':'none';{const n=Math.ceil(S.next),tm=holding()?'по кнопке':S.wave?n:`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;$('wave').classList.toggle('prep',!S.wave||holding());if(r)set('wave',GUEST()&&holding()?'Ждём главу рода':holding()?(S.wave?`НАЧАТЬ ВОЛНУ ${S.wave+1}`:'НАЧАТЬ БОЙ'):S.wave?`Волна ${S.wave+1} ▶ ${tm}`:`НАЧАТЬ БОЙ ▶ ${tm}`);$('hold').style.display=r&&!S.tut&&!GUEST()?'block':'none';$('hold').classList.toggle('sel',!!settings.hold)}
  set('acount',troopCost()?`${troopCost()}`:'0');$('army').classList.toggle('ready',S.sendCd<=0&&S.gold>=troopCost());
  const qq=QUESTS[S.quest];if(last_.qn!==S.quest){last_.qn=S.quest;last_.qt=9;$('quest').classList.remove('min')}if(touch&&last_.qt>0&&(last_.qt-=dt)<=0)$('quest').classList.add('min');document.body.classList.toggle('clean',clean());set('quest',!clean()&&!S.tut&&qq&&S.wave<8&&r?`Задание ${S.quest+1} из ${QUESTS.length}: ${touch?QT[S.quest]:qq[0]} <b>+30 🪙</b>`:'');
  {const k=thr(),m=mult();set('gicon',THROW[k].i);set('gcount',k?'∞':S.gren);set('gmult',m>1?'×'+m:'');$('gren').classList.toggle('ready',k===0?S.gren>0:k===1?S.knifeCd<=0:S.starCd<=0)}{const n=perk('drone');$('dronebtn').style.display=n?'':'none';$('dronebtn').classList.toggle('sel',!!settings.drone);set('dronebtn',settings.drone?'🛸 🏰':'🛸 👑')}
  set('next',r?'Дальше: '+preview():'');
  set('combo',S.combo>1?`Комбо ×${S.combo}`:'');
  set('msg',S.down>0?`Ты ранен. Возвращение через ${Math.ceil(S.down)} с${REM.size?'. Друг рядом поднимет раньше':''}`:S.boost>0?`Двойной урон: ${Math.ceil(S.boost)} с`:'');
  const boss=zombies.find(z=>z.type==='boss'&&!z.dead);$('boss').style.display=boss?'block':'none';if(boss)$('bossname').textContent=`${BOSS[boss.kind].n}: ${BOSS[boss.kind].s}`;if(boss)$('bossfill').style.width=boss.hp/boss.max*100+'%';
  popStep(dt);
  for(const c of crystals)c.c.rotation.y+=dt;panel();minimap()}

// menu: the hero stands on the chosen map, on the map page the camera flies over it
let mt=0;const menuPos=V(),menuAt=V(0,2,0);
function menuStep(dt){mt+=dt;const tall=cam.aspect<1;let p,at;
  if(page==='maps'){const a=mt*.08;p=V(Math.sin(a)*68,48,-Math.cos(a)*68);at=V(0,0,0)}
  else{const h=hero.position,a=Math.sin(mt*.25)*.25;p=G_(h.x+Math.sin(a)*5.2,1.15,h.z+Math.cos(a)*5.2);at=V(h.x-(tall?0:1.75),tall?1.5:2,h.z)}
  army.begin();if(page!=='maps')for(let i=0;i<4;i++)for(const q of[-1,1])army.put(q*(1.9+i*.95),0,13.4+YO-i*1.1,q*.12,0,0,false,0,1.12);army.end();
  const k=Math.min(1,dt*2.4);if(menuPos.lengthSq()<1){menuPos.copy(p);menuAt.copy(at)}menuPos.lerp(p,k);menuAt.lerp(at,k);cam.position.copy(menuPos);cam.lookAt(menuAt);hero.rotation.y=0;animate(dt,0,false);
  shadowAt(0,0,true);scene.fog.near=60;scene.fog.far=200;ambience(dt,null,0);shield(.4,false,true);ghost.visible=rangeRing.visible=false;for(const c of crystals)c.c.rotation.y+=dt;cam.updateMatrixWorld()}
for(let i=0;i<1;i++)menu();applySet();if((wanted||/[?&]clan/.test(location.search))&&net.online()){show('clan');if(wanted){$('wait').style.display='flex';$('waitt').textContent='Читаю приглашение…'}}
const cages=[];function cageDraw(){const L=[];for(let i=cages.length-1;i>=0;i--){const m=cages[i];if(!m.m.g.parent){cages.splice(i,1);continue}m.m.g.getWorldPosition(m.g.position);const q=clamp(-(m.m.arms[0].rotation.x+.2)/1.25,0,1);m.g.rotation.y=m.m.g.rotation.y;m.g.scale.copy(m.m.g.scale);const n=performance.now(),dt=Math.min(.05,(n-(m.n||n))/1000);m.n=n;if(Math.hypot(m.g.position.x-hero.position.x,m.g.position.z-hero.position.z)<22){foeAnim(m,dt,{cage:q,at:q>.05?[hero.position.x,hero.position.y,hero.position.z]:null});L.push(m)}}return L}
onDraw(()=>Z.tick());onDraw(()=>S.room?foeCrowd(cageDraw(),cam,phone?9:14,false):foeCrowd(zombies,cam,phone?9:settings.gfx>1?16:12,!S.cine));
$('eye').classList.toggle('sel',!!settings.clean);
let last=performance.now(),slowT=0,easyT=0,keepT=0,was=0,ft=16;
// the counter: frames a second, the slowest one in a hundred, how sharp the picture is, calls to the video card
const FR=[];let frT=0;function speedo(raw){const o=$('fps');if(!settings.fps){if(o.style.display!=='none')o.style.display='none';return}FR.push(raw);if(FR.length>600)FR.shift();if((frT+=raw)<500)return;frT=0;const l=[...FR].sort((a,b)=>b-a),m=FR.slice(-90).reduce((a,b)=>a+b,0)/Math.min(90,FR.length),w=l[Math.floor(l.length*.01)];o.style.display='block';o.textContent=`${Math.round(1000/m)} к/с · худшие ${Math.round(1000/w)} · чёткость ${Math.round(sharpness()*100)}% · ${R.info.render.calls} · врагов ${zombies.length}`;o.className=m<20?'ok':m<34?'mid':'bad'}

let oops=0;function tick(t){const raw=t-last;let left=Math.min(NET.on?.2:.05,Math.max(0,raw)/1000);last=t;do{const dt=Math.min(.05,left);left-=dt;try{if(S.started)for(let i=0;i<(NET.on?1:S.speed||1);i++)step(dt);else menuStep(dt)}catch(e){if(oops++<5)console.error(e)}if(NET.on)try{coopStep(dt)}catch(e){if(oops++<5)console.error(e)}}while(left>.001);return raw}
function loop(t){requestAnimationFrame(loop);if(!window.__pause){const raw=tick(t);music(Math.min(.05,Math.max(0,raw)/1000));draw();
    // if the device cannot keep up, lower the picture quality once by itself
    if(raw<400&&!document.hidden){ft+=(raw-ft)*.05;speedo(raw);
      if(S.started&&!S.paused){slowT=ft>27?slowT+raw*(ft>36?1.6:1):Math.max(0,slowT-raw*2);easyT=ft<18.5?easyT+raw:0;
        if((keepT-=raw)>0)slowT=0;
        // the phone itself may hold 30 frames (power saving): a softer picture does not help then, so give the sharpness back
        if(slowT>1600&&was&&ft<36&&ft>was*.94){resharp();was=0;slowT=0;keepT=60000}
        if(slowT>1600&&!settings.gfxPick&&settings.gfx===2&&sharpness()<.7){slowT=0;was=0;settings.gfx=1;applySet();resharp(1);keepT=2500}
        if(ft>24!==lazy())lazy(ft>24);if(slowT>1600){slowT=0;was=ft;if(!soften()&&ft>36&&settings.gfx>0&&!settings.gfxPick){settings.gfx--;applySet()}}
        if(easyT>9000){easyT=was=0;sharpen()}}}}}
// ===== while the loading screen stands: everything is shown to the video card once, so that nothing stutters later
async function warmUp(say){if(window.__pause)return;window.__pause=true;const t0=performance.now(),top=phone?3500:6000,nap=()=>new Promise(r=>setTimeout(r,4)),junk=[],cp=cam.position.clone(),cq=cam.quaternion.clone(),add=(o,x,y,z)=>{o.position.set(x,y,z);scene.add(o);junk.push(o)},look=()=>{cam.position.set(0,5,46);cam.lookAt(0,1,30);cam.updateMatrixWorld()};
  const L=[],names=Object.keys(TYPES);S.sides=1;for(let i=0;i<names.length;i+=3)L.push(()=>{for(const [j,t] of names.slice(i,i+3).entries()){const z=spawn(t,5);z.g.position.set((j-1)*3,0,33);z.g.scale.setScalar(z.T.size);z.hp=z.max*.5}});
  for(let k=0;k<KINDS.length;k++)L.push(()=>{for(let l=1;l<5;l++)add(buildTower(k,l,0).g,(l-2.5)*3,0,31)});if(!phone)for(let k=0;k<KINDS.length;k++)L.push(()=>{for(const m of[1,2])add(buildTower(k,4,m).g,m*4-6,0,31)});
  L.push(()=>{Z.show(0,0,30)});L.push(()=>Z.hide());
  L.push(()=>{for(let l=1;l<5;l++)add(buildPart('wall',l).g,(l-2.5)*8,0,24);add(buildPart('gate',1).g,0,0,27);add(buildPart('corner',2).g,6,0,29);add(buildPart('wall',1,holoBase).g,-6,0,29);for(let k=0;k<TRAPS.length;k++)if(k!==1)add(buildTrap(k),k*2-4,0,34);drop(V(0,0,35),true)},
    ()=>{const a=V(-2,1.5,32),b=V(2,1.5,32),up=V(0,1,0);FX.blast(b,1.5);FX.flash(a,up,1);FX.smoke(a,up,5,1);FX.sparks(b,9,[2,1,.4],4,.1,.5);FX.bolt(a,b,[1,.5,2.4],1,.2,2);FX.beam(a,b,[.4,1.5,2.6],.8,.3);FX.frost(b,1,8);FX.nova(b,3);for(const k of['tracer','shell','ball','ice','orb','arrow','acid','rocket','slug'])try{FX.shoot(k,{a,to:()=>b})}catch(e){}FX.step(.03);splat(V(0,0,33),0x401010,1);burst(b,0xffc060,8,3,.6);smoke(b,3,1.4);ringAt(b,2,0xffb050,.4);flashAt(b,20,0xffa050)},
    ()=>{nuke.show(V(0,0,30),8);nuke.boom(V(0,0,26),8);nuke.step(.02)},()=>{gun.visible=true;showGun(0)});
  let i=0;for(const f of L){if(performance.now()-t0>top)break;try{f();look();draw()}catch(e){console.warn(e)}say(++i/(L.length+2),i>L.length*.6?'Враг у ворот':'Просыпается войско');await nap()}
  gun.visible=false;nuke.clear();FX.clear();for(const o of junk)scene.remove(o);clearAll();S.sides=1;
  if(performance.now()-t0<top)try{room.g.visible=true;roomLight(true);cam.position.set(0,3,15);cam.lookAt(0,2,-10);draw();await nap();cam.position.set(6,4,-19);cam.lookAt(7,1,-27);draw()}catch(e){console.warn(e)}finally{room.g.visible=false;roomLight(false)}say(1);
  cam.position.copy(cp);cam.quaternion.copy(cq);cam.updateMatrixWorld();menuPos.set(0,0,0);last=performance.now();window.__pause=false;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}
window.WARM=warmUp;window.DRESS=async(nap,say)=>{await fillKing(phone||settings.gfx<2);await fillProps();await dressAll(phone||settings.gfx<1,nap,say)};
// ===== talk: Enter opens a line, ready phrases are one tap away
const PHRASES=['Ко мне!','Враги прорвались!','Копим монеты','Я у портала','Готов к бою','Отлично!'],FEED=[];
function feed(t,c){FEED.push([t,c,performance.now()]);if(FEED.length>6)FEED.shift();feedDraw()}
const hexOf=c=>'#'+(COLORS[c]||COLORS[0]).toString(16).padStart(6,'0');
function feedDraw(){const n=performance.now();while(FEED.length&&n-FEED[0][2]>9000)FEED.shift();set('feed',FEED.map(([t,c])=>`<p${c===undefined?'':` style="--c:${hexOf(c)}"`}>${t}</p>`).join(''));if(FEED.length&&!phone&&innerHeight){const r=$('team').getBoundingClientRect(),f=$('feed'),tall=f.offsetHeight||110,side=r.bottom+tall+26>innerHeight;f.style.left=(side?r.right+16:14)+'px';f.style.bottom=side?Math.max(18,innerHeight-r.bottom)+'px':''}}
const note=t=>{if(!HOST())return;const s=`<b>${safe(pname(ACT))}</b> ${t}`,c=ACT?REM.get(ACT)?.color:myColor();feed(s,c);evt(['f',s,c])};
let sayT=0;function heard(pid,t){const R=pid===NET.me?null:REM.get(pid),name=R?R.name:myName(),c=R?R.color:myColor();feed(`<b>${safe(name)}:</b> ${safe(t)}`,c);beep(740,.07,'triangle',.05,1.3);if(R){R.words=t;R.wordsT=performance.now()+5000}}
function speak(t){t=String(t).trim().slice(0,90);if(!t||!NET.on||performance.now()<sayT)return;sayT=performance.now()+600;heard(NET.me,t);if(HOST())net.all(['say',0,t]);else{const h=NET.peers.get(0);if(h)net.send(h,['say',0,t])}}
function chat(on){const c=$('chat');if(on&&(!NET.on||!S.started||S.over))return;c.style.display=on?'flex':'none';for(const k in keys)keys[k]=0;lmb=fireHeld=false;if(on){$('chatin').value='';$('chatin').focus()}else $('chatin').blur()}
$('chatin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){speak($('chatin').value);chat(false)}if(e.key==='Escape')chat(false)});$('chatin').addEventListener('keyup',e=>e.stopPropagation());
PHRASES.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.addEventListener('pointerdown',e=>{e.preventDefault();wake();speak(t);chat(false)});$('phrases').appendChild(b)});tap('chatb',()=>chat($('chat').style.display!=='flex'));
// ===== a fallen king can be lifted by a friend who stays beside him
let liftT=0;function liftStep(dt){let near=null;if(S.down<=0&&!S.room&&!S.nuke)for(const R of REM.values())if(R.fresh&&R.fs.down&&!R.fs.room&&Math.hypot(R.nx-hero.position.x,R.nz-hero.position.z)<2.3)near=R;if(!near){liftT=0;return}if(!liftT)pop(V(near.nx,2.2,near.nz),'Поднимаю…','big');liftT+=dt;if(liftT>1.5){liftT=-3;if(HOST())evtTo(near.pid,['lift',myName()]);else rpc('lift',near.pid)}}
function lifted(who){if(S.down<=0)return;S.down=0;S.hp=maxHp()*.6;S.up=0;hero.visible=true;banner(`${who} поднимает тебя!`);sfx('horn',.35,1.4,1);ringAt(hero.position.clone(),2.4,0xffd080,.5)}
// ===== who plays with us: shown in the pause menu
function netBox(){const b=$('netbox');b.style.display=NET.on?'':'none';$('ptitle').textContent=NET.on?'Меню рода':'Пауза';$('pnote').style.display=NET.on?'':'none';if(!NET.on)return;$('mynick').value=myName();colorRow('mycolors',myColor(),c=>{NETS.pick=c});NETS.pick=myColor();const l=$('men');l.innerHTML='';for(const R of REM.values()){const p=document.createElement('p');p.style.setProperty('--c',hexOf(R.color));p.innerHTML=`<b>${safe(R.name)}</b>`;if(HOST()){const k=document.createElement('button');k.textContent='Выгнать';k.onclick=()=>{const q=NET.peers.get(R.pid);if(q){if(R.uid)BAN.add(R.uid);net.send(q,['bye']);setTimeout(()=>net.drop(q,'left'),250)}p.remove()};p.appendChild(k)}l.appendChild(p)}if(!REM.size)l.innerHTML='<p>Пока ты здесь один. Позови друзей.</p>'}
$('mysave').onclick=()=>{const n=cleanName($('mynick').value);if(!n)return;settings.nick=n;settings.color=NETS.pick;saveSet();if(HOST()){renamed(0,n,NETS.pick)}else rpc('me',n,NETS.pick);$('mysave').textContent='Сохранено';setTimeout(()=>$('mysave').textContent='Сохранить',1500)};$('mynick').addEventListener('keydown',e=>e.stopPropagation());
// one name and one colour for one king
const cleanName=v=>String(v||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
const myName=()=>NET.on&&NET.nick||settings.nick||"Король",myColor=()=>NET.on&&NET.color!==undefined?NET.color:settings.color||0;
function unique(pid,name,color){const o=[...(pid?[[myName(),myColor()]]:[]),...[...REM.values()].filter(R=>R.pid!==pid).map(R=>[R.name,R.color])];let n=cleanName(name)||'Гость',c=clamp(color|0,0,COLORS.length-1);for(let i=2;o.some(q=>q[0].toLowerCase()===n.toLowerCase());i++)n=(cleanName(name)||'Гость').slice(0,13)+' '+i;if(o.some(q=>q[1]===c))for(let i=0;i<COLORS.length;i++)if(!o.some(q=>q[1]===i)){c=i;break}return[n,c]}
function renamed(pid,name,color){const [n,c]=unique(pid,name,color);if(pid){const R=REM.get(pid);if(!R)return;R.name=n;R.color=c;R.el.querySelector('b').textContent=n;R.el.style.setProperty('--c',hexOf(c));if(R.k)tint(R.k,c)}else{NET.nick=n;NET.color=c;NET.info.chief=n;NET.info.color=c;tint(king,c);NET.poke=true}net.all(['men',roster()])}
const BAN=new Set();if(!settings.uid)settings.uid=Math.random().toString(36).slice(2,12);
// ===== the head of the clan is gone: the next in line raises the banner, the others find him by themselves
const heirRoom=(id,pid)=>{let h=2166136261;for(const c of id+':'+pid)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;let s='';const a='abcdefghijkmnpqrstuvwxyz23456789';for(let i=0;i<6;i++){s+=a[h%a.length];h=Math.imul(h^(h>>>13),16777619)>>>0}return s};
const rndTok=()=>{let s='';const a='abcdefghijkmnpqrstuvwxyz23456789',b=crypto.getRandomValues(new Uint8Array(24));for(const v of b)s+=a[v%a.length];return s};
const holdOn=t=>{$('wait').style.display='flex';$('waitt').textContent=t},later=ms=>new Promise(r=>setTimeout(r,ms));let saving=0;
async function saveClan(why,id,info,pass,men,me,can){const my=++saving,on=()=>my===saving;S.choosing=true;fireHeld=false;setAim(false);chat(false);if(locked())document.exitPointerLock();
  const last=t=>{if(!on())return;$('wait').style.display='none';$('gonewhy').textContent=t;$('gonealone').style.display=can?'':'none';$('goneback').style.display=why==='lost'?'':'none';$('goneback').onclick=()=>{$('gone').style.display='none';saveClan(why,id,info,pass,men,me,can)};$('gone').style.display='flex'};
  if(why==='bye')return last('Глава рода попросил тебя уйти.');
  if(why==='lost'){holdOn('Связь оборвалась. Возвращаюсь в замок…');for(let i=0,miss=0;i<9&&miss<2&&on();i++){const l=await net.rooms();if(!on())return;if(l&&!l.some(r=>r.id===id))break;if(l){const q=await net.joinRoom(id,pass,settings.nick,settings.color||0,()=>{},10000);miss++;if(!on())return;if(q.ok){NET.pass=pass;return}net.quit();if(q.err==='full'||q.err==='pass')return last(net.ERR[q.err])}await later(3500)}if(!on())return}
  const heirs=men.map(q=>q[0]).filter(p=>p>0).sort((a,b)=>a-b);if(heirs.length<2)return last(why==='lost'?'Связь с главой рода оборвалась.':'Глава рода закончил битву.');
  for(const h of heirs){const nid=heirRoom(id,h);if(!on())return;if(h===me){if(!can)return last('Глава рода закончил битву.');holdOn('Знамя рода переходит к тебе…');calm();const r=await net.openRoom({...info,chief:settings.nick,color:settings.color||0,players:1,wave:S.wave},pass,{id:nid,token:rndTok()});if(!on())return;if(r.err){net.quit();return last('Не удалось собрать род заново.')}NET.nick=NET.color=undefined;netUp();S.hd=0;$('wait').style.display='none';S.choosing=false;for(const k in keys)keys[k]=0;save();banner('Теперь ты глава рода');return}
    const n=men.find(q=>q[0]===h);holdOn(`${n?n[1]:'Новый глава'} поднимает знамя рода…`);for(let i=0;i<7&&on();i++){await later(2600);const q=await net.joinRoom(nid,pass,settings.nick,settings.color||0,()=>{},15000);if(!on())return;if(q.ok){NET.pass=pass;return}net.quit()}}
  last('Род не собрался снова.')}
// the enemies vanish with the head of the clan: the wave begins anew
function calm(){for(const z of[...zombies]){scene.remove(z.g);z.own.forEach(m=>m.dispose())}zombies.length=troops.length=0;S.queue=[];S.np=1;const again=S.active;S.active=false;if(again&&S.wave>0)S.wave--;S.next=30;S.hd=0}
// ===== the campaign: the king walks the island
let I=null,isleHid=[],isleOld=null;const DAY=1440,ISEEN=64;
const REG=[['castle','Королевский берег',210],['geyser','Поле гейзеров',70],['oasis','Оазис',60]];
function regionAt(x,z){for(const [id,n,r] of REG){const p=ISL.placeOf(id);if(Math.hypot(x+p.e,z-p.n)<r)return n}const h=ISL.Hq(x,z);if(h<-3)return'Море Забвения';if(Math.hypot(x+300,z-770)<120&&h<230)return'Жерло';const L=ISL.INFO.lake;if(Math.hypot(x+L[0],z-L[1])<150)return'Озеро Слёз';const g=ISL.ground(x,z),f=[0,1,2,3].map(i=>ISL.wood(i,x,z));if(h>150&&x>150)return'Драконий хребет';if(g.ash>.5)return'Пепельные земли';if(g.sand>.6&&x<-450&&z>-450&&z<420&&h>6)return'Пустыня забытых королей';if(Math.hypot(x+850,z-860)<260)return'Вороний берег';if(Math.hypot(x-800,z+640)<250)return'Гиблая топь';if(g.jungle>.5&&x<-300)return'Чёрные джунгли';if(f[1]>.35&&x<-120)return'Красный лес';if(f[0]>.3||g.needles>.55)return'Еловая чаща';if(h<3.5)return null;return'Вольные луга'}
// ---- the way there
async function openIsle(only){if(I===1)return false;const L=$('isleload'),bar=$('islebar'),tx=$('isletx'),say=(k,t)=>{bar.style.transform=`scaleX(${k})`;if(t)tx.textContent=t},nap=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));L.style.display='flex';L.classList.remove('bad');say(.02,'Корабль выходит в море');
  try{if(!I){I=1;if(!window.ISLE)await new Promise((r,x)=>{const V0=window.ISLEV||'',s=document.createElement('script');if(location.protocol==='file:'){s.src='isle.js';s.onload=r;s.onerror=x;document.body.appendChild(s);return}fetch('isle.js'+(V0?'?v='+V0:'')).then(async q=>{if(!q.ok)throw Error(q.status);const all=window.ISLEN||6e6,d=q.body.getReader(),l=[];let n=0;for(;;){const {done,value}=await d.read();if(done)break;l.push(value);n+=value.length;say(.02+.38*Math.min(1,n/all))}const u=URL.createObjectURL(new Blob(l,{type:'text/javascript'}));s.src=u;s.onload=()=>{URL.revokeObjectURL(u);r()};s.onerror=x;document.body.appendChild(s)}).catch(()=>{const q=document.createElement('script');q.src='isle.js'+(V0?'?v='+V0:'');q.onload=r;q.onerror=x;document.body.appendChild(q)})});
      say(.42,'Из тумана поднимаются горы');await nap();await ISL.decode(k=>say(.42+.28*k));say(.66,'Растут леса');await nap();
      ISL.low(settings.gfx<1);const g=new THREE.Group(),gr=new ISL.Ground(),fl=new Flora(settings.gfx),pl=new Places(fl);g.add(gr.g,fl.g,pl.g);for(const _ of fl.make())await nap();say(.76,'Камни вспоминают свои имена');let n=0;for(const t of pl.make()){if(++n%4===0){say(.76+.12*n/27);await nap()}}
      const wa=ISL.waters(),sky=ISL.dome(),li=new Life(pl);g.add(wa,sky,li.g);if(pl.extra){const p=ISL.placeOf('oasis');for(let o=0;o<pl.extra.length;o+=8){const k=fl.key(pl.extra[o],pl.extra[o+2]),c=fl.cell(k),e=pl.extra.slice(o,o+8);e[7]=90+(o/8)%37;c.t=new Float32Array([...c.t,...e])}}
      I={g,gr,fl,pl,wa,sky,li};fl.down=treeDown}
    if(only){say(1);await nap();L.style.display='none';return true}
    say(.9,'Туман расходится');await nap();enterIsle();while(I.gr.update(hero.position,30)>0)await nap();isleStep(.016);draw();await nap();say(1);isleStep(.016);draw();await nap();last=performance.now();L.style.display='none';fade();if(!touch)lock()}
  catch(e){console.error(e);if(I===1)I=null;if(S.isle)menu();L.classList.add('bad');tx.textContent='Остров не загрузился. Проверь интернет и попробуй ещё раз.';return false}}
const needIsle=()=>I&&I.fl?Promise.resolve(true):openIsle(true);
// ---- a battle on the island. The land under the yard is made even, the gates of the dead stand far away, the island is moved under the castle
function freshLand(dead){const f=I.fl;f.thin=SITE0?(x,z,q)=>{const d=Math.hypot(x-SITE0.x,z-SITE0.z);return d<YD+13||d<125&&q>.2+.65*clamp((d-42)/80,0,1)}:null;f.dead=new Set(dead||[]);f.act.clear();f.cells.clear();f.pl.clear();f.gc.clear();f.cutP=new Set();if(I.pl.extra)for(let i=0;i<I.pl.extra.length;i+=8){const c=f.cell(f.key(I.pl.extra[i],I.pl.extra[i+2])),e=I.pl.extra.slice(i,i+8);e[7]=90+(i/8)%37;c.t=new Float32Array([...c.t,...e])}f.dirty=2;for(const q of[f.at,f.ap,f.ag])q.set(1e9,0,0)}
let SITE0=null;
// what is built makes room for itself among trees and stones
function clearLand(x,z,r){if(!SITE||!off(x,z))return;const p={x:x+SITE.x,y:GY(x,z)+SITE.y,z:z+SITE.z};for(const e of I.fl.reach(p,r,()=>true)){if(e.tree){I.fl.dead.add(e.id)}else if(e.s0<1.6)I.fl.gone(e);I.fl.dirty=2}}
function toSite(m){const [x,z]=m.at;let s=0;for(let a=0;a<24;a++)for(const r of[4,11,18])s+=ISL.Hq(x+Math.sin(a*.262)*r,z+Math.cos(a*.262)*r)/72;const P={x,z,y:Math.max(2.4,s,ISL.water(x,z)+1.1)};
  SITE0=P;ISL.level([[x,z,YD+3,YD+27,P.y-.1,15,1]],I.gr);freshLand();WAY=makeSiege({YD,YO,toW,fl:I.fl,pl:I.pl});let q=WAY.open(P);if(!q){ISL.unlevel(I.gr);WAY=SITE0=null;freshLand();return}
  ISL.level(q.portals.map(([a,b])=>[x+a,z+b,6,15,undefined,11]),I.gr);freshLand();q=WAY.settle(q.portals);m.was=m.was||{routes:m.routes,barrels:m.barrels,crystals:m.crystals};Object.assign(m,{routes:q.routes,barrels:q.barrels,crystals:q.crystals});
  SITE=S.site=Object.assign(P,{m,old:0,t:0});LIM=158;W3.SHIFT.on=true;W3.SHIFT.v.set(P.x,P.y,P.z);W3.SHIFT.y=GY;groundIs(GY);I.g.position.set(-P.x,-P.y,-P.z);scene.add(I.g);
  P.look={f:cam.far,n:cam.near,sc:sun.color.clone(),si:sun.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity};cam.near=.14;cam.far=5200;cam.updateProjectionMatrix();S.clock=m.at[2];S.mist=[0,0,0];S.gloom=0;if(settings.isleK)I.fl.scale(settings.isleK);if(ac&&!I.snd)I.snd=airSound(ac);
  const c=new THREE.Vector3(x,P.y+6,z);for(let i=0;i<40&&I.gr.update(c,400)>0;i++);}
function unsite(){if(!SITE)return;const P=SITE,m=P.m,q=P.look;SITE=S.site=SITE0=null;WAY=null;LIM=42+YO;W3.SHIFT.on=false;W3.SHIFT.y=null;groundIs(flat);Object.assign(m,m.was);ISL.unlevel(I.gr);I.g.position.set(0,0,0);scene.remove(I.g);freshLand();cam.far=q.f;cam.near=q.n;cam.fov=60;cam.updateProjectionMatrix();sun.color.copy(q.sc);sun.intensity=q.si;hemi.color.copy(q.hc);hemi.groundColor.copy(q.hg);hemi.intensity=q.hi;sun.shadow.camera.near=5;sun.shadow.camera.far=190;W3.shadowReset();if(I.snd){I.snd.stop();I.snd=null}}
function siteRay(o,d){for(let t=.5;t<140;t+=.5+t*.02){const x=o.x+d.x*t,z=o.z+d.z*t;if(o.y+d.y*t<GY(x,z))return t}return 1e9}
const siteH=V(),siteE=V();function siteStep(dt){const P=SITE,h=siteH.set(hero.position.x+P.x,hero.position.y+P.y,hero.position.z+P.z),c=siteE.set(cam.position.x+P.x,cam.position.y+P.y,cam.position.z+P.z);
  if(P.old>0&&(P.old-=dt)<=0){P.old=0;WAY.rebuild(traps,pads,ORDER.slice(0,S.sides));P.m.routes=P.m.routes.map((w,s)=>s in ORDER&&ORDER.slice(0,S.sides).includes(s)?WAY.trail(s,w[0][0],w[0][1]):w);for(const z of zombies)z.nt=0}
  S.clock+=dt/DAY*.35;const cl_=ISL.clock(S.clock);{const X=P.x,Z=P.z,sw=clamp(1.25-Math.hypot(X-800,Z+640)/290,0,1),jg=ISL.wood(2,h.x,h.z),as=ISL.ground(h.x,h.z).ash||0,k=Math.min(1,dt*.7),M_=S.mist;M_[0]+=(sw-M_[0])*k;M_[1]+=(jg-M_[1])*k;M_[2]+=(as-M_[2])*k;const n=1-cl_.night*.85,ev=S.event;ISL.U.uFog.value*=(1+M_[0]*2.6+M_[1]*1.2+M_[2]*.6)*(ev==='fog'?9:1)*(S.map?.25:1);ISL.U.uHor.value.lerp(mistC.setRGB(.30*n,.36*n,.22*n),M_[0]*.6).lerp(mistC.setRGB(.42*n,.56*n,.40*n),M_[1]*.3).lerp(mistC.setRGB(.42*n,.30*n,.25*n),M_[2]*.5);if(ev==='blood'){ISL.U.uHor.value.lerp(mistC.setRGB(.5,.05,.04),.6);ISL.U.uZen.value.lerp(mistC.setRGB(.16,.01,.02),.6);sun.color.lerp(mistC.setRGB(1,.3,.2),.5)}
    // the night is a moonlit one: the enemy must be seen
    {const n=cl_.night;hemi.intensity=Math.max(hemi.intensity,2.3)+n*4.2;hemi.color.lerp(mistC.setRGB(.42,.56,.86),n*.6);hemi.groundColor.lerp(mistC.setRGB(.14,.17,.24),n*.6);sun.intensity+=n*1.5}}
  ISL.U.uT.value+=dt;ISL.U.uKing.value.copy(h);ISL.U.uEye.value.copy(c);I.gr.update(c,phone?3:5);I.fl.step(c,dt);I.pl.step(c);I.li.step(dt,h,cl_.night);I.wa.sea.position.set(Math.round(c.x/8)*8,0,Math.round(c.z/8)*8);I.sky.position.copy(c);scene.fog.color.copy(ISL.U.uHor.value);scene.fog.near=S.event==='fog'?14:140;scene.fog.far=S.event==='fog'?70:2600;ISL.shade(hero.position,S.map?170:settings.gfx>1?80:62);
  if(I.snd){const m=muted||S.paused||S.room?0:1;let sea=0;for(let a=0;a<6;a++)if(ISL.Hq(h.x+Math.sin(a*1.047)*70,h.z+Math.cos(a*1.047)*70)<-.3)sea+=.06;I.snd.set(m*.07,m*sea,performance.now()/1000)}
  if(!window.__pause&&!document.hidden){const k=I.fl.k||1;S.lateT=ft>25?(S.lateT||0)+dt:0;S.okT=ft<17.6?(S.okT||0)+dt:0;if(S.lateT>2.5&&k>.42){S.lateT=0;I.fl.scale(Math.max(.4,k*.82));settings.isleK=I.fl.k;saveSet()}else if(S.okT>14&&k<1){S.okT=0;I.fl.scale(Math.min(1,k*1.12));settings.isleK=I.fl.k;saveSet()}}}
{const o=$('islecomp').firstElementChild;for(let i=0;i<3;i++)[['С',0,'n'],['СВ',45],['В',90],['ЮВ',135],['Ю',180],['ЮЗ',225],['З',270],['СЗ',315]].forEach(([t,d,k])=>{const e=document.createElement('span');e.textContent=t;if(k)e.className=k;e.style.left=(i*720+d*2)+'px';if(d%90)e.style.fontSize='13px';o.appendChild(e)});$('isletip').innerHTML=touch?'Веди левый стик до края, чтобы бежать. Нажми на экран, чтобы ударить мечом. Дерево падает от нескольких ударов.':'<kbd>Shift</kbd>рывок<kbd>CapsLock</kbd>шаг или бег<kbd>Пробел</kbd>прыжок<kbd>ЛКМ</kbd>удар: руби деревья и камни<kbd>M</kbd>карта'}
if(!touch&&/Mac/.test(navigator.platform||''))addEventListener('keyup',e=>{if(e.code==='CapsLock'&&S.isle&&S.started){S.runOn=!S.runOn;banner(S.runOn?'Бег':'Шаг')}});
$('isleno').onclick=()=>{$('isleload').style.display='none'};
function enterIsle(){groundIs(ISL.Hq);init(1);S.started=true;S.inMenu=false;S.isle=true;$('start').style.display='none';document.body.classList.remove('inmenu');document.body.classList.add('isle');gun.visible=false;hero.visible=true;
  const keep=new Set([cam,hero,smokePts,...rigObj,...fxObj,...army.inst]);isleHid=scene.children.filter(o=>o.visible&&!o.isLight&&!keep.has(o)&&o.type!=='Object3D');isleHid.forEach(o=>o.visible=false);
  isleOld={f:cam.far,n:cam.near,sc:sun.color.clone(),si:sun.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity,ei:scene.environment};cam.near=.14;cam.far=5200;cam.updateProjectionMatrix();scene.add(I.g);
  const o=store('bk-isle')||{},p=ISL.placeOf('castle');S.wood=o.wood||0;S.stone=o.stone||0;S.souls=o.souls||0;S.sword=o.sword||0;S.perks.hp=o.armor||0;S.deed=o.deed||0;S.tph=o.tph||0;S.shards=o.shards||[];S.shardAt=o.shardAt||null;S.tale=[].concat(o.tale??[]);S.ravenDead=S.deed>=18||S.shards.includes('raven');S.rph=o.rph||0;S.fir=o.fir||0;S.trollDead=S.deed>=8||S.shards.includes('troll');S.tphT=S.tph>0?1:0;S.qph=o.qph||0;S.coc=o.coc||0;TROLL.clear();QUEEN.clear();RAVEN.clear();S.bossOn=0;S.fires=o.fires||[];S.lost=o.lost||null;S.hp=o.hp>5?o.hp:maxHp();S.ev=null;S.campOn=0;S.roamT=18;S.hunt=0;S.fightT=0;S.act=null;S.forge=false;S.down=0;talkQ.length=0;S.talkOn=0;for(const f of I.pl.own)f.on(S.fires.includes(f.id));S.found=new Set(o.found||[]);S.seenI=new Uint8Array(ISEEN*ISEEN);if(o.seen)for(let i=0;i<o.seen.length;i++)S.seenI[i]=+o.seen[i];I.fl.dead=new Set(o.dead||[]);I.fl.cells.clear();if(I.pl.extra)for(let i=0;i<I.pl.extra.length;i+=8){const c=I.fl.cell(I.fl.key(I.pl.extra[i],I.pl.extra[i+2])),e=I.pl.extra.slice(i,i+8);e[7]=90+(i/8)%37;c.t=new Float32Array([...c.t,...e])}I.fl.dirty=2;I.fl.at.set(1e9,0,0);I.fl.ap.set(1e9,0,0);I.fl.ag.set(1e9,0,0);S.clock=o.clock??.075;if(settings.isleK)I.fl.scale(settings.isleK);S.okT=S.lateT=0;
  const x=o.x??-p.e,z=o.z??p.n+31;hero.position.set(x,ISL.H(x,z),z);hero.rotation.y=S.camYaw=o.yaw??0;S.camPitch=.16;S.dist=9;S.vy=0;S.air=false;S.swim=false;S.regT=0;S.reg='';S.ct=null;S.shake=S.recoil=S.pace=S.slash=S.dash=S.slamT=S.swx=S.swy=S.stop=0;S.dashN=DASHN;S.dashR=0;S.camL=9;S.camUp=0;if(S.pn===undefined)S.pn=0;S.mapI=false;S.saveT=8;S.vk=0;if(ac&&!I.snd)I.snd=airSound(ac);setTimeout(()=>{if(S.isle){if(!S.deed)deed(0);else questText()}},o.x?300:9500);setTimeout(()=>S.isle&&!o.x&&$('isletip').classList.add('on'),2600);setTimeout(()=>$('isletip').classList.remove('on'),12500)}
function saveIsle(){if(!S.isle||!I||!I.fl)return;const h=hero.position;store('bk-isle',{x:+h.x.toFixed(1),z:+h.z.toFixed(1),yaw:+S.camYaw.toFixed(2),wood:S.wood,stone:S.stone,found:[...S.found],seen:S.seenI.join(''),tale:S.tale||[],rph:S.rph||0,fir:S.fir||0,dead:[...I.fl.dead].filter(k=>S.trollDead||!TROLL.broken.has(k)).slice(-4000),souls:S.souls,sword:S.sword,tph:S.tph||0,qph:S.qph||0,coc:S.coc||0,shards:S.shards||[],shardAt:S.shardAt||null,armor:S.perks.hp||0,deed:S.deed,fires:S.fires,lost:S.lost,hp:Math.round(S.hp),clock:+S.clock.toFixed(4)})}
function leaveIsle(){TROLL.clear();QUEEN.clear();RAVEN.clear();S.shards=[];shardG.visible=false;groundIs(flat);saveIsle();for(const z of zombies){scene.remove(z.g);z.own.forEach(m=>m.dispose())}zombies.length=0;slamRing.visible=lostM.visible=beamO.visible=false;$('isleforge').style.display=$('islejour').style.display='none';$('isledead').classList.remove('on');tellOff();S.isle=false;isleMap(false);document.body.classList.remove('isle');$('isletip').classList.remove('on');scene.remove(I.g);for(const o of isleHid)o.visible=true;isleHid=[];const q=isleOld;cam.far=q.f;cam.near=q.n;cam.fov=60;cam.updateProjectionMatrix();sun.color.copy(q.sc);sun.intensity=q.si;hemi.color.copy(q.hc);hemi.groundColor.copy(q.hg);hemi.intensity=q.hi;sun.shadow.camera.near=5;sun.shadow.camera.far=190;W3.shadowReset();if(I.snd){I.snd.stop();I.snd=null}hero.visible=true;gun.visible=false;hero.position.set(0,0,8)}
// ---- the blade against wood and stone
const isleAng=(x,z,f)=>Math.abs(wrap(Math.atan2(x-hero.position.x,z-hero.position.z)-f));
function isleTarget(){const l=I.fl.reach(hero.position,reachOf(null)+.7,(x,z,d)=>d<1.2||isleAng(x,z,S.camYaw)<1.5||isleAng(x,z,hero.rotation.y)<1.2);return l[0]||null}
function isleHit(Q,f,fin){const h=hero.position,r=reachOf(Q)+.35,ok=(x,z,d)=>Q.all||d<1.1||isleAng(x,z,f)<(Q.narrow?.6:1.25),l=I.fl.reach(h,r,ok).slice(0,Q.all?8:2),pw=Q.n==='slam'?4:(Q.power||1)>1.2||fin?2:1;let any=QUEEN.slash(h,f,r,Q.n==='slam');
  for(const b of I.fl.bushes(h,r,ok)){const c=V(b[0],b[1]+.7,b[2]);for(let i=0;i<7;i++)burst(c,i%2?0x4a6a22:0x2f4a18,1,3.2,.7);any||(any=1)}
  for(const e of l){const dx=e.x-h.x,dz=e.z-h.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;any=2;
    if(e.tree){const R0=e.t.r*e.s,c=V(e.x-ux*R0,h.y+1.15,e.z-uz*R0),q=I.fl.hit(e,ux,uz,pw);burst(c,e.a[e.q+6]===10?0x6a8a3a:0xd0a468,8,4.2,.6);burst(c,0x5a4028,6,3,.7);cutMark(c,Q,f,pw>1);if(e.a[e.q+6]<10)for(let i=0;i<4;i++)burst(V(e.x+rand(-1.6,1.6),h.y+rand(3,5),e.z+rand(-1.6,1.6)),e.a[e.q+6]===8?0x4a4038:0x4a6a22,1,1,1.3);
      thud(.7,q.fall?52:84);sfx('hit',.5,rand(.62,.78),.05);if(q.fall===1&&!q.told){q.told=1;sfx('door',.55,.72,.4);if(e.a[e.q+6]===10)pop(V(e.x,h.y+2,e.z),'Колючий!','')}}
    else{const s=e.s;s.hp=(s.hp??Math.ceil(e.s0*2.2)+1)-pw;const c=V(e.x-ux*e.s0*.7,h.y+1,e.z-uz*e.s0*.7);FX.sparks(c,14,[2.6,1.6,.6],6,.08,.4);burst(c,0x8a8078,7,3.6,.6);sfx('clang',.3,rand(.75,1),.05);thud(.6,70);if(s.hp<=0&&e.s0<3){I.fl.gone(e);const n=Math.max(1,Math.round(e.s0*2));S.stone+=n;pop(V(e.x,h.y+1.7,e.z),`+${n} камня`.replace('+1 камня','+1 камень').replace(/\+([5-9]|\d\d) камня/,'+$1 камней'),'big');for(let i=0;i<16;i++)burst(V(e.x+rand(-1,1)*e.s0,e.y+rand(0,1)*e.s0,e.z+rand(-1,1)*e.s0),0x7a7068,1,4,.9);thud(1,44)}}}
  if(any>1){S.shake=Math.max(S.shake,.16+.05*pw);S.stop=Math.max(S.stop||0,.035)}else if(any)sfx('sword',.12,1.5,.05)}
function treeDown(l){if(l.no)return;const e=l.e,L=e.t.h*e.s,near=Math.hypot(e.x-hero.position.x,e.z-hero.position.z),v=clamp(1-near/60,0,1);thud(1*v,38);sfx('cannon',.22*v,.6,.1);S.shake=Math.max(S.shake,.55*v);for(let i=0;i<9;i++){const k=(i+1)/9*L*.9,x=e.x+l.dx*k,z=e.z+l.dz*k,y=ISL.H(x,z);fx.push({o:puff(V(x+rand(-1,1),y+.4,z+rand(-1,1)),0x8a7a62,rand(1,2),.4),t:rand(.6,1.1),s:2.2,mat:1});if(e.a[e.q+6]!==8)for(let j=0;j<3;j++)burst(V(x+rand(-2,2),y+rand(.5,2),z+rand(-2,2)),0x4a6a22,1,3,1.2)}
  const w=Math.round(e.t.w*Math.max(.8,e.s));if(w){S.wood+=w;pop(V(e.x,hero.position.y+2.2,e.z),`+${w} дерева`,'big')}}
function isleJump(){if(S.isle&&S.air&&touch)S.glT=!S.glT;if(!S.isle||S.paused||S.air||S.aim||S.dash>0||S.down>0)return;if(S.swim){return}S.vy=8.4;S.air=true;S.airT=0;S.glT=0;sfx('sword',.08,.55,.1);thud(.16,70)}
function isleRay(o,d){for(let t=.5;t<140;t+=.5+t*.02){const x=o.x+d.x*t,z=o.z+d.z*t;if(o.y+d.y*t<ISL.Hq(x,z))return t}return 1e9}
// ---- every step
const mistC=new THREE.Color();function isleStep(dt0){let dt=dt0;const h=hero.position,fl=I.fl;if(S.cine)dt=CINE.step(dt0)*.6;else CINE.tickCool(dt0);if(S.stop>0){S.stop-=dt;dt*=.12}
  let ix=move.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iy=move.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);const len=S.down>0||S.cine?0:Math.min(1,Math.hypot(ix,iy));
  S.full=touch&&len>.93?(S.full||0)+dt:0;const run=(S.runOn||S.full>.7)&&!S.aim&&len>.3;if((keys.ShiftLeft||keys.ShiftRight)&&len>.3&&!S.aim&&!S.swim&&S.dash<=0&&S.dashGap<=0&&S.dashN>=1)dash();const x0=h.x,z0=h.z;let speed=0;
  if(S.dash>0){S.dash-=dt;speed=16;h.x+=Math.sin(S.dashDir)*speed*dt;h.z+=Math.cos(S.dashDir)*speed*dt;if(S.dash<=0&&!S.air&&!S.swim)landed()}
  else if(len>.12){const base=S.aim?S.yaw:S.camYaw,dir=base+Math.atan2(-ix,-iy),top=S.swim?(run?5.4:3.4):S.aim?3.5:run?11.5:5;S.pace=(S.pace||0)+(top*(S.slamT>.12?.35:S.slash>0?.45:1)*len-(S.pace||0))*Math.min(1,dt*(run?3.2:7));speed=S.pace;h.x+=Math.sin(dir)*speed*dt;h.z+=Math.cos(dir)*speed*dt;if(!S.aim&&S.slash<=0)hero.rotation.y+=wrap(dir-hero.rotation.y)*Math.min(1,dt*(run?7:9))}else S.pace=0;
  if(S.dashN<DASHN&&(S.dashR+=dt)>=1.6){S.dashR=0;S.dashN++}S.dashGap-=dt;if(S.swing===FLICK&&S.slash>0&&len>.12)S.slash=0;if(S.slash>0&&S.swing&&!S.aim)hero.rotation.y+=wrap(S.face-hero.rotation.y)*Math.min(1,dt*18);
  if(S.aim){const x=aimStick.x,y=aimStick.y;S.yaw=wrap(S.yaw-(x*Math.abs(x)*2.2+x*.3)*dt*settings.sens);S.pitch=clamp(S.pitch-(y*Math.abs(y)*1.2+y*.2)*dt*settings.sens,-1.2,1.2);if(S.vk>=.72)hero.rotation.y=S.yaw}
  fl.push(h,.42);I.pl.push(h,.42);
  // too steep to climb: the king slides along the slope
  let g=ISL.H(h.x,h.z);const mv=Math.hypot(h.x-x0,h.z-z0),lim=S.dash>0?1.9:1.3;if(mv>.0005){const g0=S.air?h.y+.25:ISL.H(x0,z0),e=.55/mv,ga=ISL.H(x0+(h.x-x0)*e,z0+(h.z-z0)*e);if((ga-(S.air?h.y:g0))>.55*lim&&ISL.pathAt(h.x,h.z)<.25){const a=ISL.H(h.x+.6,h.z)-ISL.H(h.x-.6,h.z),b=ISL.H(h.x,h.z+.6)-ISL.H(h.x,h.z-.6),l=Math.hypot(a,b)||1,ux=a/l,uz=b/l,up=(h.x-x0)*ux+(h.z-z0)*uz;let nx=h.x-ux*up,nz=h.z-uz*up;if(ISL.H(nx,nz)-g0>mv*lim+.05){nx=x0;nz=z0}h.x=nx;h.z=nz;g=ISL.H(h.x,h.z);speed*=.5}}
  {const r=Math.max(Math.abs(h.x),Math.abs(h.z));if(r>1490){h.x=clamp(h.x,-1490,1490);h.z=clamp(h.z,-1490,1490);if(!S.edge){S.edge=1;banner('Течение несёт тебя обратно')}}else if(r<1440)S.edge=0}
  // water, falling, standing
  const W=ISL.water(h.x,h.z),dep=W-g,was=S.swim;S.wade=clamp(dep/1.5,0,1);
  S.glide=S.air&&S.shards&&S.shards.includes('raven')&&(keys.Space||S.glT)&&S.airT>.25&&S.vy<2&&S.dash<=0&&!S.cine&&S.down<=0;if(S.glide){const a=S.camYaw,m=13*dt;S.vy=(S.vy<-3.6?S.vy+(-3.6-S.vy)*Math.min(1,dt*6):Math.max(-3.6,S.vy-7*dt))+21*dt;h.x+=Math.sin(a)*m;h.z+=Math.cos(a)*m;hero.rotation.y+=wrap(a-hero.rotation.y)*Math.min(1,dt*4);if(!S.gl0){S.gl0=1;sfx('wraith',.3,1.6,.1);if(RAVEN.fl)for(let i=0;i<10;i++)fx.push({o:puff(V(h.x+rand(-1,1),h.y+rand(.5,2),h.z+rand(-1,1)),0x101018,rand(.15,.35),.85),t:rand(.5,1),s:.3,mat:1,v:V(rand(-3,3),rand(0,3),rand(-3,3))})}if(Math.random()<dt*26)fx.push({o:puff(V(h.x+rand(-1.1,1.1),h.y+rand(.9,1.8),h.z+rand(-1.1,1.1)),Math.random()<.2?0xb070ff:0x101018,rand(.08,.24),.8,false),t:rand(.5,1.1),s:.2,mat:1,v:V(rand(-.6,.6),rand(-.4,.6),rand(-.6,.6))})}else S.gl0=0;
  if(S.air){S.airT+=dt;S.vy-=21*dt;h.y+=S.vy*dt;const f=Math.max(g,dep>1.6?W-1.6:-99);if(h.y<=f){h.y=f;S.air=false;const v=-S.vy;S.vy=0;if(dep>.5)isleSplash(V(h.x,W,h.z),Math.min(3,v/6));else if(v>13){thud(1,42);S.shake=Math.max(S.shake,Math.min(.8,v/26));ringAt(V(h.x,g,h.z),2.6,0xff6a2a,.35);for(let i=0;i<8;i++)fx.push({o:puff(V(h.x+rand(-1,1),g+.3,h.z+rand(-1,1)),0x8a7a68,rand(.8,1.4),.36),t:.6,s:2,mat:1})}else thud(.3,64)}}
  else{S.swim=dep>1.66;const to=S.swim?W-1.62+Math.sin(performance.now()/620)*.05:g;if(!S.swim&&h.y-g>1.3){S.air=true;S.airT=.2;S.vy=-1}else h.y+=(to-h.y)*Math.min(1,dt*(S.swim?6:18));if(h.y<g)h.y=g;if(S.swim&&!was)isleSplash(V(h.x,W,h.z),1)}
  if(dep>.15&&speed>1&&!S.air&&(S.spT=(S.spT||0)-dt*speed)<0){S.spT=1.5;isleSplash(V(h.x,W,h.z),.28+.2*S.wade)}
  // on a wall the king does not stand: he slips
  if(!S.air&&!S.swim&&ISL.pathAt(h.x,h.z)<.25){const a=(ISL.H(h.x+.8,h.z)-ISL.H(h.x-.8,h.z))/1.6,b=(ISL.H(h.x,h.z+.8)-ISL.H(h.x,h.z-.8))/1.6,l=Math.hypot(a,b);if(l>1.75){h.x-=a/l*5*dt;h.z-=b/l*5*dt}}
  if(Math.hypot(h.x+300,h.z-770)<100&&h.y<ISL.INFO.lava+1.5){h.y=ISL.INFO.lava+1;S.air=true;S.vy=17;const a=Math.atan2(h.x+300,h.z-770);S.dash=.75;S.dashAll=.75;S.dashDir=a;S.lavaN=(S.lavaN||0)+1;hurt();FX.sparks(V(h.x,h.y,h.z),40,[4,1.4,.3],11,.14,.9);flashAt(V(h.x,h.y+1,h.z),40,0xff6a20);if(S.lavaN>4){S.lavaN=0;const p=ISL.placeOf('rim');h.set(-p.e+4,0,p.n);h.y=ISL.H(h.x,h.z);S.air=false;S.vy=0;S.dash=0;fade();banner('Лава отпустила тебя')}}
  slashStep(dt);animate(dt,S.swim?Math.min(speed,3):speed,false);S.throwT=0;
  // the picture around
  S.clock+=dt/DAY;const cl_=ISL.clock(S.clock);{const sw=clamp(1.25-Math.hypot(h.x-800,h.z+640)/290,0,1),jg=ISL.wood(2,h.x,h.z),as=ISL.ground(h.x,h.z).ash||0,k=Math.min(1,dt*.7),M_=S.mist||(S.mist=[0,0,0]);M_[0]+=(sw-M_[0])*k;M_[1]+=(jg-M_[1])*k;M_[2]+=(as-M_[2])*k;const n=1-cl_.night*.85;ISL.U.uFog.value*=1+M_[0]*5.5+M_[1]*2.2+M_[2]*.7;ISL.U.uHor.value.lerp(mistC.setRGB(.30*n,.36*n,.22*n),M_[0]*.8).lerp(mistC.setRGB(.42*n,.56*n,.40*n),M_[1]*.35).lerp(mistC.setRGB(.42*n,.30*n,.25*n),M_[2]*.6);sun.intensity*=1-M_[0]*.35;/* the shadow of the flock */const g=S.gloom||0;if(g>.01){ISL.U.uFog.value*=1+g*g*16;ISL.U.uHor.value.lerp(mistC.setRGB(.085*n,.07*n,.125*n),g*.88);ISL.U.uZen.value.lerp(mistC.setRGB(.03*n,.025*n,.06*n),g*.92);ISL.U.uSunC.value.multiplyScalar(1-g*.75);sun.intensity*=1-g*.72;hemi.intensity*=1-g*.38}}ISL.U.uT.value+=dt;ISL.U.uKing.value.copy(h);
  islecam(dt,h);ISL.U.uEye.value.copy(cam.position);I.gr.update(cam.position,phone?3:5);fl.step(cam.position,dt);I.pl.step(cam.position);I.li.step(dt,h,cl_.night);
  I.wa.sea.position.set(Math.round(cam.position.x/8)*8,0,Math.round(cam.position.z/8)*8);I.sky.position.copy(cam.position);scene.fog.color.copy(ISL.U.uHor.value);scene.fog.near=140;scene.fog.far=2600;ISL.shade(h,settings.gfx>1?88:66);
  // fires light the night
  let fd=26,fq=null;for(const q of I.pl.fires){if(q[7]===0)continue;const d=Math.hypot(q[0]-h.x,q[1]-h.z);if(d<fd){fd=d;fq=q}}flare.intensity*=Math.exp(-dt*9);const lit=(fq?22:7)*(.25+.75*cl_.night)*(fq?1:cl_.night)*(1+.12*Math.sin(performance.now()/70));if(flare.intensity<lit){if(fq){flare.position.set(fq[0],fq[3]+fq[2],fq[1]);flare.color.set(fq[4]||0xff9a4a)}else{flare.position.set(h.x+Math.sin(hero.rotation.y)*.9,h.y+2.3,h.z+Math.cos(hero.rotation.y)*.9);flare.color.set(0xff8a50)}flare.intensity=lit}
  FX.step(dt);fxStep(dt);
  if(I.snd){const c=ISL.Hq(h.x,h.z);let sea=0;for(let a=0;a<6;a++)for(const r of[25,70])if(ISL.Hq(h.x+Math.sin(a*1.047)*r,h.z+Math.cos(a*1.047)*r)<-.3)sea+=r<30?.12:.05;const m=muted||S.paused?0:1;I.snd.set(m*(.05+clamp(c/420,0,1)*.22),m*Math.min(1,sea)*.42,performance.now()/1000)}
  deedStep(dt);isleHud(dt)}
function isleSplash(p,k){FX.sparks(p.clone().setY(p.y+.1),Math.round(10+16*k),[.75,.9,1],3+3*k,.07,.5);for(let i=0;i<2+3*k;i++)fx.push({o:puff(V(p.x+rand(-.6,.6),p.y+.15,p.z+rand(-.6,.6)),0xd0e4ee,rand(.5,1)*(.6+k*.5),.4),t:rand(.35,.6),s:1.8,mat:1});if(k>.6)sfx('hit',.14*k,.45,.2)}
function islecam(dt,h){S.shake=Math.max(0,S.shake-dt*1.6);const sh=S.shake*S.shake*.5;S.vk=clamp((S.vk||0)+(S.aim?dt/.36:-dt/.4),0,1);hero.visible=S.vk<.72;gun.visible=S.vk>=.72;
  const t0=V(h.x,h.y+1.95,h.z);if(!S.ct||S.ct.distanceTo(t0)>9)S.ct=t0.clone();else S.ct.lerp(t0,1-Math.exp(-dt*(S.vk>0?40:S.dash>0?12:15)));
  if(S.aim&&S.vk>=.72){cam.position.copy(eyePos());cam.position.y+=Math.sin(S.walk*2)*.012*S.amp;cam.lookAt(cam.position.clone().add(dirOf(S.yaw,S.pitch+S.recoil*.012)))}
  else{/* a giant asks for a longer look */const bz=TROLL.on&&TROLL.z&&TROLL.z.g.position.distanceTo(h)<48?1:RAVEN.on?.75:0;S.lookUp=(S.lookUp||0)+((RAVEN.on?Math.min(4.6,RAVEN.alt*.34):0)-(S.lookUp||0))*Math.min(1,dt*2.4);S.bigK=(S.bigK||0)+(bz-(S.bigK||0))*Math.min(1,dt*1.6);const t=S.ct,Ds=S.dist*(1+.55*S.bigK),far=p=>{const d=dirOf(S.camYaw,-p);for(let q=.6;q<Ds;q+=.45){const x=t.x-d.x*q,y=t.y-d.y*q,z=t.z-d.z*q,w=ISL.water(x,z);if(y<Math.max(ISL.H(x,z)+.4,w>-50?w+.75:-99))return Math.max(.8,q-.35)}return Ds};
    // a hill behind the back: the camera climbs over it before it comes closer
    let l=far(S.camPitch),up=0;if(l<Ds*.8)for(let a=.1;a<1.15&&S.camPitch+a<1.4;a+=.1){const q=far(S.camPitch+a);if(q>l+.5){l=q;up=a}if(l>Ds*.8)break}S.camUp=(S.camUp||0)+(up-(S.camUp||0))*Math.min(1,dt*(up>(S.camUp||0)?7:2));l=far(S.camPitch+S.camUp);const d=dirOf(S.camYaw,-S.camPitch-S.camUp);S.camL=l<(S.camL||9)?l:S.camL+(l-S.camL)*Math.min(1,dt*3);cam.position.copy(t).addScaledVector(d,-S.camL);cam.lookAt(t.x,t.y+.25*Math.min(1,S.camL/6)+(1.7*S.bigK+S.lookUp)*Math.min(1,S.camL/9),t.z);if(S.camL<1.3)hero.visible=false;
    if(S.vk>0){const k=(q=>q*q*(3-2*q))(Math.min(1,S.vk/.72)),yw=S.aim?S.yaw:S.camYaw,ph=S.aim?S.pitch:-.08,q0=cam.quaternion.clone();cam.position.lerp(eyePos(),k);if(cam.position.distanceTo(eyePos())<.95)hero.visible=false;cam.lookAt(cam.position.clone().add(dirOf(yw,ph)));const q1=cam.quaternion.clone();cam.quaternion.copy(q0).slerp(q1,k)}}
  const z=ZOOM[S.aim?S.zoom||0:0],F=S.aim&&S.vk>=.72?2*Math.atan(Math.tan(31*Math.PI/180)/z)*180/Math.PI:62+(S.pace>8?6*clamp((S.pace-8)/3.5,0,1):0)+(S.dash>0?7:0);if(Math.abs(F-cam.fov)>.04){cam.fov+=(F-cam.fov)*Math.min(1,dt*(S.aim?13:4));cam.updateProjectionMatrix()}
  cam.position.x+=rand(-sh,sh);cam.position.y+=rand(-sh,sh);CINE.camera(dt);finMark();cam.updateMatrixWorld();
  S.fire-=dt;S.marker-=dt;S.recoil=Math.max(0,S.recoil-dt*9);if(S.reload>0){S.reload-=dt;if(S.reload<=0){S.ammo=magSize();S.reload=0}}if(S.aim&&S.vk>=.98&&fireHeld)fireGun();$('cross').className='';
  gun.position.set(.2,-.22+Math.sin(S.walk*2)*.012*S.amp-(S.reload>0?.18*Math.sin(Math.PI*(1-S.reload/S.reloadTime)):0),-.55+S.recoil*.05);gun.rotation.x=S.reload>0?-.7*Math.sin(Math.PI*(1-S.reload/S.reloadTime)):S.recoil*.04;S.swx=(S.swx||0)*Math.exp(-dt*9);S.swy=(S.swy||0)*Math.exp(-dt*9);gun.rotation.y=S.swx;gun.rotation.x+=S.swy;gun.rotation.z=-S.swx*.8;flash.visible=S.recoil>.6}
// ---- what the king knows
const NEED={Exp:0};function isleHud(dt){popStep(dt);
  // the crowd of trees and grass follows the speed of the device
  if(!window.__pause&&!document.hidden){const k=I.fl.k||1;S.lateT=ft>25?S.lateT+dt:0;S.okT=ft<17.6?S.okT+dt:0;if(S.lateT>2.5&&k>.42){S.lateT=0;I.fl.scale(Math.max(.4,k*.82));settings.isleK=I.fl.k;saveSet()}else if(S.okT>14&&k<1){S.okT=0;I.fl.scale(Math.min(1,k*1.12));settings.isleK=I.fl.k;saveSet()}}
  const h=hero.position;if((S.hudT=(S.hudT||0)-dt)<=0){S.hudT=.12;const a=(-(S.aim?S.yaw:S.camYaw)*57.2958+720)%360;$('islecomp').style.setProperty('--a',a);const W=$('islecomp').firstElementChild;W.style.transform=`translateX(${-(a/360)*720}px)`;set('islewood',S.wood);set('islestone',S.stone);$('ammo').textContent=S.reload>0?'Перезарядка…':`${weapon().n}: ${S.ammo} / ${magSize()}`;$('reload').style.display=S.aim?'block':'none';$('dash').style.setProperty('--p',(S.dashN>=DASHN?100:S.dashR/1.6*100)+'%');$('dash').classList.toggle('ready',S.dashN>0);set('dcount',S.dashN);$('cross').style.display=$('ammo').style.display=S.aim?'block':'none';document.body.classList.toggle('aiming',!!S.aim)}
  if((S.regT-=dt)<=0){S.regT=.5;const r=regionAt(h.x,h.z);if(r&&r!==S.reg){if(r===S.reg2){S.reg=r;S.told=S.told||{};set('islereg',r);if(!S.told[r]||performance.now()-S.told[r]>150000){S.told[r]=performance.now();$('islebig').textContent=r;$('islebig').classList.remove('on');void $('islebig').offsetWidth;$('islebig').classList.add('on')}}S.reg2=r}
    for(const p of ISL.INFO.places)if(!S.found.has(p.id)&&Math.hypot(h.x+p.e,h.z-p.n)<(p.r||p.flat||10)+20){S.found.add(p.id);banner(`${p.t}. Найдено ${S.found.size} из ${ISL.INFO.places.length}`);sfx('horn',.22,1.3,1)||sfx('rune',.3,1,1);saveIsle()}
    const R0=2.6+clamp(h.y/70,0,4.5),X=h.x/48+32,Z=h.z/48+32;for(let j=Math.floor(Z-R0);j<=Z+R0;j++)for(let i=Math.floor(X-R0);i<=X+R0;i++)if(i>=0&&j>=0&&i<64&&j<64&&Math.hypot(i+.5-X,j+.5-Z)<=R0)S.seenI[j*64+i]=1;if(S.mapI)isleDraw()}
  if((S.saveT-=dt)<=0){S.saveT=8;saveIsle()}}
const mapPic=new Image();function isleMap(on){on=on??!S.mapI;S.mapI=on;$('islemap').style.display=on?'flex':'none';if(on){setAim(false);if(locked())document.exitPointerLock();if(!mapPic.src)mapPic.src=window.ISLE.map;mapPic.complete&&mapPic.width?isleDraw():mapPic.onload=isleDraw}else if(S.isle&&!touch&&S.started&&!S.paused)lock()}
function isleDraw(){const c=$('islecan'),n=Math.min(1024,Math.round(Math.min(innerWidth,innerHeight-60)*Math.min(2,devicePixelRatio)));if(!n)return;c.width=c.height=n;const x=c.getContext('2d'),q=n/1024,X=e=>(e/3+512)*q,Y=m=>(512-m/3)*q;x.drawImage(mapPic,0,0,n,n);
  const f=document.createElement('canvas');f.width=f.height=64;const y=f.getContext('2d'),d=y.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const o=((63-j)*64+63-i)*4;d.data[o]=20;d.data[o+1]=15;d.data[o+2]=14;d.data[o+3]=S.seenI[j*64+i]?0:241}y.putImageData(d,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.filter=`blur(${Math.round(7*q)}px)`;x.drawImage(f,0,0,n,n);x.filter='none';
  x.textAlign='center';const F=Math.max(12,Math.round(19*q));x.font=`${F}px Forum,Philosopher,serif`;for(const p of ISL.INFO.places)if(S.found.has(p.id)){const a=X(p.e),b=Y(p.n);x.fillStyle='#160c08';x.beginPath();x.arc(a,b,6.5*q+1.5,0,7);x.fill();const fire=p.id==='castle'||S.fires.includes(p.id);x.fillStyle=fire?'#ff5a1e':'#ffc45a';x.beginPath();x.arc(a,b,(fire?7.5:4.5)*q+1,0,7);x.fill();if(fire){x.lineWidth=2;x.strokeStyle='#ffe6b0';x.stroke()}x.lineWidth=Math.max(3,4*q);x.strokeStyle='#120a08e0';x.strokeText(p.t,a,b-11*q-2);x.fillStyle='#ffecc8';x.fillText(p.t,a,b-11*q-2)}
  if(S.mark){const a=X(-S.mark[0]),b=Y(S.mark[1]);x.strokeStyle='#ffe08a';x.lineWidth=3;x.beginPath();x.arc(a,b,13*q+3,0,7);x.stroke()}if(S.lost){x.fillStyle='#6ac8ff';x.beginPath();x.arc(X(-S.lost.x),Y(S.lost.z),6*q+2,0,7);x.fill()}
  const h=hero.position,a=X(-h.x),b=Y(h.z);x.save();x.translate(a,b);x.rotate(-S.camYaw);x.fillStyle='#ff3a22';x.strokeStyle='#fff4e0';x.lineWidth=2;x.beginPath();const k=Math.max(9,13*q);x.moveTo(0,-k);x.lineTo(k*.68,k*.8);x.lineTo(0,k*.42);x.lineTo(-k*.68,k*.8);x.closePath();x.fill();x.stroke();x.restore();let n1=0;for(const v of S.seenI)n1+=v;$('islefound').textContent=`Найдено мест: ${S.found.size} из ${ISL.INFO.places.length}`}
// a fire on the map is a way back
$('islecan').onclick=e=>{const r=$('islecan').getBoundingClientRect(),q=r.width/1024;for(const id of['castle',...S.fires]){const p=ISL.placeOf(id);if(Math.hypot(e.clientX-r.left-(p.e/3+512)*q,e.clientY-r.top-(512-p.n/3)*q)<20){if(S.hunt||S.ev){$('islefound').textContent='Рядом враги: сначала бой';return}toFire(id);isleMap(false);banner(p.t);return}}};$('isleclose').onclick=()=>isleMap(false);tap('jump',isleJump);
function isleKey(e){const c=e.code;if(S.cine){if(c==='Space'){e.preventDefault();CINE.skip()}else if(c==='KeyP'||c==='Escape')pause(!S.paused);return}if(S.forge){if(c==='Escape'||c==='KeyK')forgeShut();return}if(c==='KeyK'){if(!S.paused&&!S.mapI&&S.act)S.act[2]();return}if(c==='KeyJ'){journal();return}if(c==='Escape'&&$('islejour').style.display==='flex'){journal(false);return}if($('islejour').style.display==='flex')return;if(c==='KeyM'){isleMap();return}if(S.mapI&&c==='Escape'){isleMap(false);return}if(c==='Space'){e.preventDefault();isleJump()}else if(c==='KeyC'||c==='ShiftLeft'||c==='ShiftRight'){if(!e.repeat&&S.dash<=0)dash()}else if(c==='CapsLock'){e.preventDefault();if(!e.repeat){S.runOn=!S.runOn;banner(S.runOn?'Бег':'Шаг')}}else if(c==='KeyE'){S.aimToggle=!S.aim;setAim(S.aimToggle)}else if(c==='KeyR'){if(S.aim)startReload();else finish1()}else if(c==='KeyZ')swap();else if(c==='KeyP'||c==='Escape')pause(!S.paused);else if(c==='KeyH')$('isletip').classList.toggle('on')}
// ===== the campaign, stage one: who roams the island, the deeds of the king, fires to return to
const IT={stump:{n:'Пень',hp:210,sp:2.3,size:1.15,charge:0,soul:4,body:0x5a4028,skin:0x7a5a3a},chief:{...TYPES.brute,n:'Вожак мертвецов',hp:1900,sp:1.9,size:2.25,soul:60},troll:{...TYPES.brute,n:'Король-Тролль',hp:6000,sp:3.6,size:7.6,soul:300},queen:{...TYPES.brute,n:'Королева Топи',hp:7000,sp:3,size:4.2,soul:360},raven:{...TYPES.brute,n:'Вороний король',hp:7600,sp:4,size:4,soul:420}},SOUL={walk:1,run:1,armor:3,brute:6,bomber:2,shaman:4,spit:3,hound:2,skel:2,shield:4,ghost:4,blob:4,blobs:1,ram:9};
const isleP=id=>{const p=ISL.placeOf(id);return[-p.e,p.n]},dist2=(a,b,x,z)=>Math.hypot(a-x,b-z);
function foe(type,x,z,o={}){const T=IT[type]||TYPES[type],q=zombieModel(type,T,false),hp=Math.round(T.hp*(o.hp||1)*(1+.05*S.sword)),bar=new THREE.Group();q.g.position.set(x,ISL.H(x,z),z);q.g.rotation.y=rand(0,6.28);q.g.scale.setScalar(T.size);scene.add(q.g);bar.position.y=T.quad?1.65:2.3;q.g.add(bar);
  const zz={...q,bar,fill:new THREE.Object3D(),type:type==='chief'?'brute':type,T,tt:type,hp,max:hp,way:[[0,0]],w:1,in:1,side:0,off:rand(-.9,.9),hitCd:rand(0,.6),born:o.now?1:0,die:Math.floor(rand(0,4)),kv:[0,0],burn:0,burnD:0,stun:0,slow:0,hit:0,cd:0,dead:0,alt:0,kind:0,wt:1,rage:0,t:rand(0,9),sp:T.sp*rand(.92,1.08),hx:x,hz:z,gy:0,look:rand(0,.4),wt0:0,gr:o.gr||0,keep:o.keep||0,sight:o.sight||(type==='stump'?4.6:0),hide:type==='stump'&&!o.now,chief:type==='chief',skill:5};if(zz.hide)zz.g.rotation.y=rand(0,6.28);zombies.push(zz);return zz}
// the ways an enemy can go: never up a wall, never into deep water
function foeGo(z,p,a,v,dt){for(const o of[0,.6,-.6,1.25,-1.25,2]){const q=a+o*(z.off>0?1:-1),nx=p.x+Math.sin(q)*v,nz=p.z+Math.cos(q)*v,ax=p.x+Math.sin(q)*.9,az=p.z+Math.cos(q)*.9,g=ISL.H(ax,az);if((g-z.fy)/.9>1.25||ISL.water(ax,az)-g>.85)continue;p.x=nx;p.z=nz;return true}return false}
const foeVol=(p,v)=>v*clamp(1.2-p.distanceTo(hero.position)/34,0,1);
function loseKing(z){z.prey=null;z.tok=0;z.hx=z.g.position.x;z.hz=z.g.position.z;z.tired=3}
function foeStep(dt){const h=hero.position;let hunters=0;for(let i=zombies.length-1;i>=0;i--){const z=zombies[i],p=z.g.position,G0=ISL.H(p.x,p.z),gone=()=>{scene.remove(z.g);z.own.forEach(m=>m.dispose());zombies.splice(i,1)};if(z.fy===undefined)z.fy=G0;
    if(z.cine)continue;if(z.dead){if(foeDead(z,dt))gone();continue}
    const D=Math.hypot(h.x-p.x,h.z-p.z);{const B=BOF(z);if(B){B.step(dt,D);if(B.on)hunters+=3;continue}}if(!z.keep&&D>150){gone();continue}z.g.visible=D<260;if(D>230&&z.keep){if(z.prey)loseKing(z);continue}if(z.born<1){z.born=Math.min(1,z.born+dt*1.6);z.g.scale.setScalar(z.T.size*(.25+.75*z.born))}
    z.hit-=dt;z.slow-=dt;z.stun-=dt;z.tired=(z.tired||0)-dt;z.roar=(z.roar||0)-dt;z.sst=(z.sst||0)-dt;z.own.forEach(m=>m.emissive.setHex(z.hit>0?0x4a0f0c:z.T.em||0));
    if(z.hide){p.y=z.fy=G0-.12;z.bar.visible=false;if(D<70)foeAnim(z,dt,{});z.b.glow=0;if(z.hp<z.max||D<z.sight&&S.down<=0){z.hide=false;z.prey=KING;z.roar=.45;z.hitCd=.5;z.sight=22;burst(V(p.x,p.y+.3,p.z),0x6a5038,16,4.5,.7);thud(.7,54);sfx('roar',.3,1.5,.4);S.shake=Math.max(S.shake,.22);z.g.rotation.y=Math.atan2(h.x-p.x,h.z-p.z)}continue}
    if(z.burn>0){z.burn-=dt;damage(z,z.burnD*dt,'burn');if(z.dead)continue}
    // sees the king, calls the others
    const night=ISL.U.uNight.value,R0=z.sight||({hound:21,skel:20,spit:18,ghost:15,blob:11}[z.type]||16)*(1+.3*night);
    if(!z.prey){if((z.look-=dt)<=0){z.look=rand(.2,.45);if(S.down<=0&&z.tired<0&&D<R0&&Math.abs(h.y-p.y)<16&&!(S.swim&&D>7)){for(const q of zombies)if(q===z||z.gr&&q.gr===z.gr&&!q.hide&&!q.dead&&q.g.position.distanceTo(p)<30){if(!q.prey){q.prey=KING;q.roar=rand(.25,.6);q.tok=0}}if((S.growlT||0)<performance.now()){S.growlT=performance.now()+2400;sfx(z.T.quad?'hound':z.type==='ghost'?'wraith':'roar',foeVol(p,z.chief?.7:.32),z.T.quad?1:z.chief?.8:rand(1.2,1.6),.6)}}}}
    else if(S.down>0||D>(z.keep?60:40)||S.swim&&D>9&&(z.swT=(z.swT||0)+dt)>4)loseKing(z);else if(!S.swim)z.swT=0;
    const k=z.stun>0?0:z.slow>0?.5:1;let tx,tz,hit=null,sp=z.sp*k*dt;const s=z.g.scale.x,ra=z.type==='spit'?9:z.type==='skel'?12:0;
    let wit=null;if(z.prey){hunters++;const gx=h.x-p.x,gz=h.z-p.z,near=ra||.62+.5*s;tx=h.x;tz=h.z;wit=z.sl>0?null:wits(z,p,dt,KING,D,(x,q,jump)=>{const nx=p.x+x,nz=p.z+q,g=ISL.H(nx,nz),l=Math.hypot(x,q)||1;if(!jump&&(g-z.fy)/l>1.6||ISL.water(nx,nz)-g>.9)return false;p.x=nx;p.z=nz});sp*=z.roar>0||wit&&wit.busy?0:(z.chief?1.25:1.5)*(wit&&wit.k||1);if(wit){if(!wit.busy){tx=wit.x;tz=wit.z}}else if(D<near&&Math.abs(h.y-p.y)<(ra?9:1.7*s)){if(!ra&&!z.tok&&!z.chief&&z.type!=='brute'&&zombies.reduce((n,q)=>n+(q.tok&&!q.dead?1:0),0)>=DF().tok){const a=Math.atan2(-gx,-gz)+(z.off>0?.5:-.5);tx=h.x+Math.sin(a)*(near+.8);tz=h.z+Math.cos(a)*(near+.8);z.hitCd=Math.max(z.hitCd,.5)}else{hit=KING;z.tok=1}}else{z.tok=0;if(D<10&&D>4.5&&!ra){const w=Math.min(3,(D-3)*.6)*z.off;tx=h.x+gz/D*w;tz=h.z-gx/D*w}else if(D<4.5&&!ra){const a=Math.atan2(-gx,-gz)+z.off*1.3;tx=h.x+Math.sin(a)*near*.85;tz=h.z+Math.cos(a)*near*.85}}
      for(const q of zombies)if(q!==z&&!q.dead&&!q.hide){const o=q.g.position,ax=p.x-o.x,az=p.z-o.z,l=Math.hypot(ax,az),m=.45*(s+q.g.scale.x);if(l<m&&l>.001){p.x+=ax/l*(m-l)*Math.min(1,dt*5);p.z+=az/l*(m-l)*Math.min(1,dt*5)}}}
    else{// wanders near its place, stands, looks round
      if((z.wt0-=dt)<=0){z.wt0=rand(3,9);z.stay=Math.random()<.45;const a=rand(0,6.28),r=rand(2,z.keep?6:13);z.gx=z.hx+Math.sin(a)*r;z.gz=z.hz+Math.cos(a)*r}tx=z.gx;tz=z.gz;sp*=z.stay?0:.5;if(Math.hypot(tx-p.x,tz-p.z)<.8)sp=0}
    const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)||1,a=hit||wit&&wit.face?Math.atan2(h.x-p.x,h.z-p.z):Math.atan2(dx,dz);
    if(z.chief&&chiefStep(z,p,D,dt)){p.y=z.fy=ISL.H(p.x,p.z);foePose(z,dt,null,KING);continue}
    if((sp>0||hit)&&!(wit&&wit.busy))z.g.rotation.y+=wrap(a-z.g.rotation.y)*Math.min(1,dt*(z.prey?10:3));if(z.prey&&!hit){// a wall in the way: round it, first one side, then the other
      z.det=(z.det||0)-dt;if((z.pT=(z.pT??.9)-dt)<=0){z.pT=.9;if(z.det<=0&&z.roar<=0&&z.pD!==undefined&&Math.hypot(p.x-z.px,p.z-z.pz)<z.sp*k*.45){z.dsd=-(z.dsd||(z.off>0?1:-1));z.det=(z.dn=Math.min(4,(z.dn||0)+1))*1.1}else if(z.det<=0)z.dn=0;z.pD=D;z.px=p.x;z.pz=p.z}}else z.det=0;
    if(!hit&&sp>0){if(!foeGo(z,p,Math.atan2(dx,dz)+(z.det>0?z.dsd*1.4:0),Math.min(sp,d),dt)){z.wt0=0;if(z.prey&&(z.stuck=(z.stuck||0)+dt)>5){z.stuck=0;loseKing(z)}}else z.stuck=0}if(D<50)I.fl.push(p,.4*s);I.pl.push(p,.4*s);
    const g=ISL.H(p.x,p.z);z.fy+=(g-z.fy)*Math.min(1,dt*14);if(z.fy<g-.25)z.fy=g-.25;if(z.hv||z.hy>0){z.hv-=17*dt;z.hy=Math.max(0,(z.hy||0)+z.hv*dt);if(!z.hy)z.hv=0}p.y=z.fy+(z.hy||0);
    z.bar.visible=true;if(D<90)foePose(z,dt,hit,z.prey?KING:null);
    if(hit&&k&&(z.hitCd-=dt)<=0){z.hitCd=1;
      if(ra){const sk=z.type==='skel',o=chest(z).add(V(0,.1,0)),e=V(h.x+rand(-.5,.5),h.y+1.2,h.z+rand(-.5,.5));z.hitCd=sk?2.1:1.9;if(sk)gs('sword',o,.16,2.3,.12);FX.shoot(sk?'arrow':'acid',{a:o,to:()=>e,arc:sk?1.6:2.4,hit:q=>{FX.sparks(q,sk?3:9,sk?[.8,.7,.5]:[.7,1.5,.15],3,.12,.4);if(kingUp()&&S.dash<=0&&hero.position.distanceTo(q)<1.9){if(S.slash>0&&S.swing!==FLICK&&Math.random()<.7){sfx('clang',.22,1.4,.08)}else{S.hp-=(sk?6:10)*DF().d;hurt();S.shake=Math.max(S.shake,.18)}}}})}
      else if(z.type==='bomber'){FX.blast(p.clone().setY(p.y+.8),2.4);sfx('cannon',.45,1,.07);S.shake=Math.max(S.shake,.5);if(kingUp()&&S.dash<=0&&D<3.6){S.hp-=26*DF().d;hurt()}z.kvb=1;damage(z,z.hp+1,'tower')}
      else{const was=S.hp;bite(z,KING);if(z.tt==='stump'&&S.hp<was)S.hp-=4}}}
  S.hunt=hunters;S.fightT=hunters?6:Math.max(0,(S.fightT||0)-dt)}
// the chief strikes the ground: a red ring warns, a jump or a dash saves
const slamRing=Z.disc(0);const smashZ=[0,1,2,3,4].map(()=>Z.disc(0));
function chiefStep(z,p,D,dt){if(z.sl>0){z.sl-=dt;const u=1-z.sl/1.25;if(z.sl>0){slamRing.visible=true;slamRing.position.set(p.x,p.y,p.z);slamRing.scale.setScalar(6.4);slamRing.k=u;slamRing.material.opacity=Math.min(1,u*6);return true}
    slamRing.visible=false;z.stun=.9;z.sst=0;thud(1,36);sfx('cannon',.5,.55,.1);S.shake=Math.max(S.shake,.9);ringAt(p,6.6,0xff5a2a,.5);for(let i=0;i<16;i++){const a=i/16*6.283;fx.push({o:puff(V(p.x+Math.sin(a)*3.4,p.y+.4,p.z+Math.cos(a)*3.4),0x8a7a62,rand(1.2,2),.5),t:rand(.5,.9),s:2.4,mat:1})}FX.sparks(p.clone().setY(p.y+.3),40,[2.8,1.2,.35],10,.12,.7);if(kingUp()&&!S.air&&S.dash<=0&&D<6.4){S.hp-=30*DF().d;hurt();const f=Math.atan2(hero.position.x-p.x,hero.position.z-p.z);S.vy=6;S.air=true;S.airT=0;S.dash=.22;S.dashAll=.22;S.dashDir=f}return true}
  if(!z.prey)return false;if(!z.called&&z.hp<z.max*.5){z.called=1;sfx('roar',.7,.75,.5);sfx('horn',.4,.7,1);banner('Вожак зовёт мёртвых!');for(let i=0;i<5;i++){const a=i*1.257,x=p.x+Math.sin(a)*7,q=p.z+Math.cos(a)*7,n=foe(i%2?'run':'walk',x,q,{keep:1,gr:z.gr});n.prey=KING;fx.push({o:puff(V(x,ISL.H(x,q)+.6,q),0x2a2420,2,.6),t:.9,s:1.5,mat:1})}}
  if((z.skill-=dt)<=0&&D<8.5){z.skill=z.called?4.6:6.2;z.sl=1.25;hopTo(z,'smash',{T:1.62,d:1});sfx('roar',.4,1.05,.5);return true}return false}
function isleKill(z,by){z.bar.visible=false;S.kills++;const T=z.T,c=chest(z),n=T.soul||SOUL[z.tt]||1;if(!z.kvb){S.souls+=n;pop(c.add(V(0,.9,0)),n===1?'+1 душа':n<5?`+${n} души`:`+${n} душ`,n>5?'big':'coin')}burst(chest(z),z.tt==='stump'?0x7a5a3a:0x7a1410,T.size>1.3?20:8,5,.7);FX.sparks(chest(z),10,[.5,1.1,1.6],3,.1,.8);sfx('hit',foeVol(z.g.position,.4),.8,.05);if(z.tt==='stump'){S.wood+=2;pop(chest(z).add(V(0,.3,0)),'+2 дерева','')}
  if(z.type==='blob')for(let i=0;i<2;i++){const q=foe('blobs',z.g.position.x+(i?.8:-.8),z.g.position.z+(i?.4:-.4),{now:1});q.prey=KING}if(z.chief){S.shake=.8;S.stop=.12;slamRing.visible=false;banner('ВОЖАК МЕРТВЕЦОВ ПОВЕРЖЕН')}if(z.tt==='queen'){S.bossOn=0;const q=QUEEN.place().at(0,4);S.shardAt=[+q[0].toFixed(1),+q[1].toFixed(1)];for(const o of zombies)if(!o.dead&&o.keep===8){o.hp=0;kill(o,'tower')}setTimeout(()=>{if(S.isle){deed(13);S.hp=maxHp()}},8000)}if(z.tt==='raven'){S.ravenDead=1;S.bossOn=0;const q=RAVEN.place().at(0,13);S.shardAt=[+q[0].toFixed(1),+q[1].toFixed(1)];if(S.deed<15)S.tale=[...(S.tale||[]),S.deed];setTimeout(()=>{if(S.isle){deed(18);S.hp=maxHp()}},9000)}if(z.tt==='troll'){S.trollDead=1;S.bossOn=0;const q=TROLL.place().at(0,9);S.shardAt=[+q[0].toFixed(1),+q[1].toFixed(1)];for(const o of zombies)if(!o.dead&&o.keep===8){o.hp=0;kill(o,'tower')}if(S.deed<5)S.tale=[...(S.tale||[]),S.deed];setTimeout(()=>{if(S.isle){deed(8);S.hp=maxHp()}},5200)}}
// ---- who is met where
function bandAt(x,z,night){const g=ISL.ground(x,z),w=[0,1,2,3].map(i=>ISL.wood(i,x,z)),h=ISL.H(x,z),r=Math.random(),P=(...l)=>l[Math.random()*l.length|0];if(Math.hypot(x-800,z+640)<240)return P(['blob','blob'],['ghost','ghost'],['blob','ghost','walk']);if(g.ash>.5)return P(['bomber','bomber','run'],['armor','armor'],['brute','bomber']);if(h>140)return P(['shield','shield'],['brute'],['shield','skel','skel']);if(g.sand>.6)return h<5?null:P(['skel','skel','skel'],['skel','skel','shield'],['armor','skel']);if(w[2]>.25)return P(['spit','spit'],['blob','spit'],['spit','walk','walk','run']);if(w[0]>.25)return r<.4?['stump','stump']:P(['hound','hound','hound'],['hound','hound','hound','hound'],['walk','walk','stump']);if(w[1]>.2)return P(['walk','walk','shield'],['skel','skel'],['stump','walk']);return night>.5?P(['walk','walk','run','run'],['ghost','walk','walk'],['hound','hound','hound']):P(['walk','walk'],['walk','run'],['walk','walk','run'])}
const safeAt=(x,z)=>{const c=isleP('castle');if(dist2(...c,x,z)<125)return true;for(const id of S.fires){const q=isleP(id);if(dist2(...q,x,z)<70)return true}return false};
function roam(dt){if(S.down>0||S.ev||S.bossOn)return;if((S.roamT-=dt)>0)return;const n=ISL.U.uNight.value,h=hero.position;S.roamT=rand(5,9);if(zombies.filter(z=>!z.keep&&!z.dead).length>7||S.hunt>3||safeAt(h.x,h.z))return;
  for(let i=0;i<14;i++){const a=rand(0,6.28),front=Math.cos(a-S.camYaw)>.45,r=front?rand(78,100):rand(44,58),x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r,y=ISL.H(x,z);if(y<.8||ISL.slopeAt(x,z)>.75||ISL.water(x,z)>y||safeAt(x,z))continue;const b=bandAt(x,z,n);if(!b)continue;const l=n>.5&&b.length<5&&Math.random()<.5?[...b,b[0]]:b,g=performance.now()|0;l.forEach((t,j)=>{const u=j*2.4;let X=x+Math.sin(u)*(t==='stump'?7:2.6),Z=z+Math.cos(u)*(t==='stump'?7:2.6);if(ISL.slopeAt(X,Z)>.9){X=x;Z=z}const q=foe(t,X,Z,{gr:g});if(t!=='stump'){const k=rand(.72,.86);q.hx+=(h.x-X)*k;q.hz+=(h.z-Z)*k}});S.roamT=n>.5?rand(24,46):rand(38,80);return}}
// ---- the king falls: the souls stay where he fell
const lostM=new THREE.Group();{const s=mesh(new THREE.OctahedronGeometry(.32),basic(new THREE.Color(.5,1.5,2.4)),0,.9,0,lostM);s.castShadow=false;const b=mesh(new THREE.CylinderGeometry(.16,.3,22,10,1,true),basic(0x4ab4ff,{transparent:true,opacity:.2,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),0,11,0,lostM);b.castShadow=false;lostM.visible=false;scene.add(lostM)}
function isleFall(){S.hp=0;setAim(false);S.down=4.2;S.slash=0;S.dash=0;S.combo=0;thud(.8,45);sfx('roar',.25,.6,1);if(S.souls>0){S.lost={x:hero.position.x,z:hero.position.z,n:S.souls};S.souls=0}if(S.ev)evFail();$('isledead').classList.add('on');$('isledead').innerHTML=`<b>Король пал</b><span>${S.lost?'Твои души остались там, где ты упал':'Огонь зовёт тебя обратно'}</span>`}
function nearFire(){let b='castle',bd=1e9;for(const id of['castle',...S.fires]){const q=isleP(id),d=dist2(...q,hero.position.x,hero.position.z);if(d<bd){bd=d;b=id}}return b}
function toFire(id){const q=id==='queen'?QUEEN.place().at(0,30):isleP(id),o={castle:[0,31],village:[3,-4],camp:[4,5],light:[6,7],troll:(q=>[q[0]-isleP('troll')[0],q[1]-isleP('troll')[1]])(TROLL.place().at(12,33)),queen:[0,0],crows:[-13,-33]}[id]||[0,6];hero.position.set(q[0]+o[0],0,q[1]+o[1]);hero.position.y=ISL.H(hero.position.x,hero.position.z);S.air=false;S.vy=0;S.swim=false;S.ct=null;S.dash=0;S.camUp=0;for(let i=zombies.length-1;i>=0;i--){const z=zombies[i];if(z.keep){if(z.prey)loseKing(z);z.g.position.x=z.hx;z.g.position.z=z.hz;continue}scene.remove(z.g);z.own.forEach(m=>m.dispose());zombies.splice(i,1)}fade();S.roamT=22}
// ===== the deeds
const DEEDS=[
 {t:'Следы семи королей',d:'Осмотри Меч великана к северо-востоку от замка',at:()=>isleP('sword'),go:()=>talk('Мы на месте, мой король. До вас здесь правили семеро. Остров никого из них не отпустил.','Каждый просил у острова силу. Каждый стал чудовищем и хранит осколок своей короны.','Начните с Меча великана: на нём семь рун, по одной на каждого. Я отметил путь лучом света.')},
 {t:'Дерево и камень',d:'Сруби деревья и расколи камни',prog:()=>`Дерево ${Math.min(10,S.wood)} из 10, камень ${Math.min(4,S.stone)} из 4`,ok:()=>S.wood>=10&&S.stone>=4,go:()=>talk('Семь рун ещё горят, значит, живы все семеро. С таким клинком к ним не подойти.','У ворот замка стоит горн. Нужны дерево и камень: лес и валуны вокруг, меч у вас в руках.')},
 {t:'Закали меч',d:'Вернись к горну у ворот замка',at:()=>FORGE(),ok:()=>S.sword>=1,go:()=>talk('Этого хватит. Возвращайтесь к горну.')},
 {t:'Колокол деревни',d:'Ударь в колокол и защити сожжённую деревню',at:()=>BELL(),prog:()=>S.ev?`Волна ${S.ev.w} из 3, врагов осталось: ${S.ev.left}`:'',go:()=>talk('В сожжённой деревне к западу отсюда ещё прячутся люди. Они выйдут, только если услышат колокол.','Но колокол услышат и мёртвые. Будьте готовы.')},
 {t:'Лагерь мертвецов',d:'Перебей лагерь в еловой чаще и его вожака',at:()=>isleP('camp'),prog:()=>{const n=zombies.filter(z=>z.keep===2&&!z.dead).length;return S.campOn?`Осталось врагов: ${n}`:''},go:()=>talk('Деревня жива и зажгла огонь: теперь вы можете возвращаться к нему по карте.','Мёртвых ведёт вожак. Его лагерь к северу, в еловой чаще. Когда он поднимает кулаки, прыгайте или уходите рывком.')},
 {t:'Глава первая. Король-Тролль',d:'Закали меч у горна до второй ступени',at:()=>FORGE(),prog:()=>`Меч: ступень ${Math.min(2,S.sword)} из 2`,ok:()=>S.sword>=2,go:()=>talk('Лагерь ваш. Ниндзя поставят здесь пост.','Они слышали храп с западного берега. Там прячется первый из семи: Король-Тролль. У него на спине вырос лес.','Клинок должен прорезать камень. Закалите его до второй ступени.')},
 {t:'Каменные врата',d:'Найди Короля-Тролля у каменных врат на западном берегу',at:()=>TROLL.place().at(0,8),go:()=>talk('Этот клинок возьмёт камень. Каменные врата стоят на западном берегу.','Мечом до его головы не достать, но ноги у него слабые. Подрубим их, он упадёт на колени, и вы взберётесь к короне.','Будьте осторожны: разведчики нашли там только пустую пещеру.')},
 {t:'Лес проснулся',d:'Победи Короля-Тролля у каменных врат',at:()=>TROLL.place().at(0,8),prog:()=>TROLL.on&&TROLL.st!=='omen'?`Трещин на короне: ${S.tph||0} из 3`:'',go:()=>talk('Он ждёт в лесу слева от врат. Да хранит вас тьма, мой король.')},
 {t:'Осколок первой короны',d:'Возьми осколок короны тролля',at:()=>S.shardAt||TROLL.place().at(0,9),go:()=>talk('Гора упала. Первый из семи мёртв!','Смотрите, корона раскололась. Возьмите осколок: в нём его сила.')},
 {t:'Первая руна гаснет',d:'Отнеси осколок к Мечу великана',at:()=>isleP('sword'),go:()=>talk('Сила тролля теперь ваша: удар по земле бьёт дальше и сильнее. Держите левую кнопку мыши и отпустите.','Отнесите осколок к Мечу великана. Посмотрим, что скажут руны.')},
 {t:'Глава вторая. Королева Топи',d:'Осмотри хижину болотной ведьмы на юго-востоке',at:()=>isleP('witch'),go:()=>talk('Одна руна погасла. Вторая светится зелёным: это болота, владения Королевы Топи.','На краю болот стоит хижина ведьмы. Говорят, ведьма знала Королеву, когда та ещё была человеком.')},
 {t:'Три кокона',d:'Разруби коконы, которые кормят Королеву',at:()=>QUEEN.near(hero.position),prog:()=>`Разрублено: ${QUEEN.count()} из 3`,ok:()=>QUEEN.count()>=3,go:()=>talk('В котле записка: «Она попросила у болота вечной красоты. Болото забрало её себе».','Королеву кормят три кокона. Пока они целы, она не поднимется. Рубите их, но берегитесь того, что рядом.')},
 {t:'Омут',d:'Вызови Королеву из омута посреди болота',at:()=>QUEEN.place().at(0,9),prog:()=>QUEEN.on?QUEEN.st==='hid'?`Разруби коконы: осталось ${QUEEN.coc.length}`:`Ран на сердце: ${S.qph||0} из 3`:'',go:()=>talk('Коконы мертвы. Слышите? Она голодна.','Встаньте у омута посреди болота и ударьте мечом по воде. Она выйдет сама.')},
 {t:'Осколок второй короны',d:'Возьми осколок короны Королевы',at:()=>S.shardAt||QUEEN.place().at(0,4),go:()=>talk('Болото вздохнуло. Она свободна, и мы тоже.','Осколок остался в омуте. Возьмите его.')},
 {t:'Вторая руна гаснет',d:'Отнеси осколок к Мечу великана',at:()=>isleP('sword'),go:()=>talk('Жизнь топи теперь в вашем клинке: каждый удар мечом лечит вас.','Отнесите осколок к Мечу великана.')},
 {t:'Глава третья. Вороний король',d:'Найди Воронье дерево на северо-востоке острова',at:()=>RAVEN.place().at(0,30),ok:()=>dist2(-790,870,hero.position.x,hero.position.z)<46,go:()=>talk('Две руны погасли, осталось пять.','Третья чернеет, как перо. Над Вороньим деревом кружит стая, и с каждым днём она больше.','Говорят, был король, который отдал своё лицо птицам, чтобы видеть всё. Найдите его.')},
 {t:'Три костра',d:'Зажги костры вокруг дерева и не дай стае их погасить',at:()=>RAVEN.near(hero.position),prog:()=>`Горит: ${RAVEN.lit()} из 3`,ok:()=>RAVEN.lit()>=3,go:()=>talk('Он прячется в ветвях и боится света.','Зажгите три костра вокруг дерева. Стая будет сбивать пламя, так что стойте рядом, пока не разгорится.')},
 {t:'Король без лица',d:'Победи Вороньего короля у дерева',at:()=>RAVEN.place().at(0,13),prog:()=>RAVEN.on?RAVEN.st==='hunt'?'Ударь мечом, когда он спикирует':`Ран: ${S.rph||0} из 3`:'',go:()=>talk('Костры горят. Ветки пустеют.','Идите к дереву. Когда он взлетит, не бегите: бейте мечом, как только он кинется на вас.')},
 {t:'Осколок третьей короны',d:'Возьми осколок короны Вороньего короля',at:()=>S.shardAt||RAVEN.place().at(0,13),go:()=>talk('Стая улетела. Смотрите, небо снова чистое.','Осколок упал у корней. Возьмите его.')},
 {t:'Третья руна гаснет',d:'Вложи осколок в Меч великана',at:()=>isleP('sword'),go:()=>talk('Плащ ворона теперь ваш. Прыгните с высоты и держите прыжок: он понесёт вас над островом.','Отнесите осколок к Мечу великана.')},
 {t:'Глава четвёртая. Король Песка',d:'Скоро. Попробуй парить с самых высоких гор',go:()=>talk('Три руны погасли, осталось четыре.','Следующая сухая и горячая, как пустыня. Там под дюнами кто-то ворочается.')}];
const FORGE=()=>{const q=isleP('castle');return[q[0]+10.5,q[1]+25]},BELL=()=>{const q=isleP('village');return[q[0]+7,q[1]-3]};
const talkQ=[];function talk(...l){talkQ.length=0;talkQ.push(...l);talkNext()}function talkNext(){const t=talkQ.shift();if(t){showTip(t,3.2+t.length*.062);S.talkOn=1}else S.talkOn=0}
function deed(n){if((n===10||n===20)&&S.tale&&S.tale.length)n=S.tale.pop();if(n>4&&n<8&&S.trollDead)n=10;if(n>14&&n<18&&S.ravenDead)n=20;S.deed=n;const q=DEEDS[n];saveIsle();$('islebig').textContent=q.t;$('islebig').classList.remove('on');void $('islebig').offsetWidth;$('islebig').classList.add('on');sfx('rune',.4,.9,.5);setTimeout(()=>{if(S.isle&&S.deed===n)q.go()},1400);questText()}
function questText(){const q=DEEDS[S.deed];if(!q)return;const at=q.at&&q.at(),d=at?Math.round(dist2(...at,hero.position.x,hero.position.z)):0,p=q.prog&&q.prog();set('isleq',`<b>${q.t}</b><span>${p||q.d}</span>${at&&d>14?`<i>${d} м</i>`:''}`);S.mark=at}
// what can be done here
function acts(){const h=hero.position,L=[],add=(at,r,t,f)=>{const d=dist2(...at,h.x,h.z);if(d<r)L.push([d,t,f])};if(S.down>0||S.swim||S.aim)return null;
  if(S.deed===0)add(isleP('sword'),7,'Прочитать руны',()=>{FX.sparks(V(...[isleP('sword')[0],h.y+4,isleP('sword')[1]]),60,[3,.7,.2],8,.14,1.2);flashAt(V(h.x,h.y+3,h.z),50,0xff4a20);S.shake=.5;thud(1,38);deed(1)});
  add(FORGE(),4.5,'Горн: меч и доспех',forgeOpen);if(S.deed===3&&!S.ev)add(BELL(),4.5,'Ударить в колокол',evStart);
  if(S.deed===8)add(DEEDS[8].at(),5,'Взять осколок короны',()=>{S.shards=[...new Set([...(S.shards||[]),'troll'])];S.shardAt=null;const p=V(h.x,h.y+1.4,h.z);FX.sparks(p,60,[3,1.1,.3],7,.13,1.1);flashAt(p,46,0xff7a2a);ringAt(h,7,0xff7a34,.7);S.shake=.5;thud(1,34);sfx('rune',.7,.6,.1);banner('СИЛА ТРОЛЛЯ: удар по земле сильнее');deed(9)});
  if(S.deed===10)add(isleP('witch'),9,'Осмотреть хижину',()=>{sfx('door',.5,.8,.2);sfx('wraith',.35,.7,.2);const q=isleP('witch');for(let i=0;i<26;i++)fx.push({o:puff(V(q[0]-4+rand(-1,1),h.y+rand(.5,2.5),q[1]+3.4+rand(-1,1)),0x6cff3a,rand(.1,.35),.8,true),t:rand(.6,1.4),s:-.2,mat:1,v:V(0,rand(.6,2),0)});deed(11)});
  if(S.deed===12&&QUEEN.st==='sleep'&&QUEEN.z&&!S.cine)add(QUEEN.place().at(0,8),13,'Ударить мечом по воде',()=>QUEEN.wake());
  {const f=!S.ravenDead&&RAVEN.spark(h);if(f)add([f.x,f.z],5,'Зажечь костёр',f.go)}
  if(S.deed===18)add(DEEDS[18].at(),5,'Взять осколок короны',()=>{S.shards=[...new Set([...(S.shards||[]),'raven'])];S.shardAt=null;const p=V(h.x,h.y+1.4,h.z);FX.sparks(p,60,[1.8,1.1,3],7,.13,1.1);flashAt(p,46,0xb070ff);ringAt(h,7,0xb070ff,.7);S.shake=.5;thud(1,34);sfx('rune',.7,.8,.1);RAVEN.burst(p,40,9);banner('ПЛАЩ ВОРОНА: держи прыжок в воздухе, чтобы парить');deed(19)});
  if(S.deed===19)add(isleP('sword'),7,'Вложить осколок в меч',()=>{const q=isleP('sword'),p=V(q[0],h.y+5,q[1]);FX.sparks(p,90,[1.8,1.1,3],10,.15,1.4);flashAt(V(h.x,h.y+3,h.z),60,0xb070ff);ringAt(V(q[0],ISL.H(q[0],q[1]),q[1]),14,0xb070ff,.9);S.shake=.8;thud(1,28);sfx('horn',.6,.6,.1);S.souls+=180;pop(V(h.x,h.y+2.6,h.z),'+180 душ','big');deed(20)});
  if(S.deed===13)add(DEEDS[13].at(),5,'Взять осколок короны',()=>{S.shards=[...new Set([...(S.shards||[]),'queen'])];S.shardAt=null;const p=V(h.x,h.y+1.4,h.z);FX.sparks(p,60,[.8,2.6,.4],7,.13,1.1);flashAt(p,46,0x7cff40);ringAt(h,7,0x9cff5a,.7);S.shake=.5;thud(1,34);sfx('rune',.7,.8,.1);banner('ЖИЗНЬ ТОПИ: удары мечом лечат');deed(14)});
  if(S.deed===14)add(isleP('sword'),7,'Вложить осколок в меч',()=>{const q=isleP('sword'),p=V(q[0],h.y+5,q[1]);FX.sparks(p,90,[.8,2.6,.4],10,.15,1.4);flashAt(V(h.x,h.y+3,h.z),60,0x7cff40);ringAt(V(q[0],ISL.H(q[0],q[1]),q[1]),14,0x9cff5a,.9);S.shake=.8;thud(1,28);sfx('horn',.6,.6,.1);S.souls+=140;pop(V(h.x,h.y+2.6,h.z),'+140 душ','big');deed(15)});
  if(S.deed===9)add(isleP('sword'),7,'Вложить осколок в меч',()=>{const q=isleP('sword'),p=V(q[0],h.y+5,q[1]);FX.sparks(p,90,[3,.9,.25],10,.15,1.4);flashAt(V(h.x,h.y+3,h.z),60,0xff5a22);ringAt(V(q[0],ISL.H(q[0],q[1]),q[1]),14,0xff5a2a,.9);S.shake=.8;thud(1,28);sfx('horn',.6,.6,.1);S.souls+=100;pop(V(h.x,h.y+2.6,h.z),'+100 душ','big');deed(10)});
  if(!S.fires.includes('light'))add(isleP('light'),10,S.wood>=10?'Зажечь маяк: 10 дерева':'Нужно 10 дерева, чтобы зажечь маяк',()=>{if(S.wood<10)return beepNo();S.wood-=10;claim('light');for(let i=0;i<S.seenI.length;i++){const x=(i%64+.5-32)*48,z=((i>>6)+.5-32)*48,q=isleP('light');if(dist2(...q,x,z)<760)S.seenI[i]=1}banner('Последний свет: маяк снова горит');sfx('horn',.5,.8,1);S.souls+=40;pop(V(h.x,h.y+2.6,h.z),'+40 душ','big')});
  if(S.lost)0;L.sort((a,b)=>a[0]-b[0]);return L[0]||null}
const beepNo=()=>sfx('clang',.12,.6,.2);
function claim(id){if(!S.fires.includes(id))S.fires.push(id);for(const f of I.pl.own)if(f.id===id)f.on(true);saveIsle()}
// ---- the village holds out: three waves from all sides
function evStart(){sfx('clang',.9,.32,.1);setTimeout(()=>sfx('clang',.7,.32,.1),700);setTimeout(()=>sfx('clang',.6,.32,.1),1400);S.shake=.2;S.ev={w:0,left:0,t:3.5};banner('Колокол звучит над лугами. Они идут!')}
function evFail(){for(const z of zombies)if(z.keep===3)z.keep=0;S.ev=null}
function evStep(dt){const E=S.ev,q=isleP('village');if(!E)return;E.left=zombies.filter(z=>z.keep===3&&!z.dead).length;if(dist2(...q,hero.position.x,hero.position.z)>95){evFail();banner('Ты оставил деревню. Ударь в колокол ещё раз');return}if(E.left)return;if((E.t-=dt)>0)return;if(E.w===3){S.ev=null;claim('village');S.souls+=50;pop(V(hero.position.x,hero.position.y+2.6,hero.position.z),'+50 душ','big');banner('Деревня спасена');sfx('horn',.5,1,1);deed(4);return}
  E.w++;E.t=3.5;const L=[['walk','walk','walk','run','run'],['walk','walk','run','run','hound','hound','hound'],['walk','walk','run','run','shield','shield','skel','skel','brute']][E.w-1];banner(`Волна ${E.w} из 3`);sfx('horn',.4,.8,.5);L.forEach((t,i)=>{for(let k=0;k<12;k++){const a=i/L.length*6.283+E.w+k*.5,r=40+k,x=q[0]+Math.sin(a)*r,z=q[1]+Math.cos(a)*r;if(ISL.slopeAt(x,z)>.8||ISL.water(x,z)>ISL.H(x,z))continue;foe(t,x,z,{keep:3,sight:90,gr:7});break}})}
function campStep(){if(S.deed!==4)return;const q=isleP('camp'),d=dist2(...q,hero.position.x,hero.position.z);if(!S.campOn&&d<105){S.campOn=1;[['walk',-6,1],['walk',-8,2],['walk',5,-3],['walk',7,2],['run',-3,-10],['run',4,10],['skel',-13,-6],['skel',13,5],['skel',2,14],['shield',9,12],['shield',-11,8],['spit',12,-11]].forEach(([t,x,z])=>foe(t,q[0]+x,q[1]+z,{keep:2,gr:5,now:1}));foe('chief',q[0]+1,q[1]-9.5,{keep:2,gr:5,now:1})}
  if(S.campOn&&!zombies.some(z=>z.keep===2&&!z.dead)){S.campOn=0;claim('camp');sfx('horn',.6,.9,1);deed(5)}}
// ---- the forge at the gates
const FC={sword:l=>[6+l*6,4+l*4,l*12],armor:l=>[4+l*5,6+l*5,l*14]},can=c=>S.wood>=c[0]&&S.stone>=c[1]&&S.souls>=c[2];
function forgeOpen(){if(S.paused||S.mapI)return;for(const k in keys)keys[k]=0;S.forge=true;S.paused=true;if(locked())document.exitPointerLock();$('isleforge').style.display='flex';forgeDraw()}
function forgeShut(){S.forge=false;S.paused=false;$('isleforge').style.display='none';if(!touch)lock()}
function forgeDraw(){const row=(k,n,d,l,max)=>{const c=FC[k](l),o=can(c),f=l>=max;return`<button data-f="${k}" class="${f||!o?'off':''}"><b>${n}</b><u>${l} из ${max}</u><span>${d}</span><em>${f?'Лучше не сделать':[c[0]+' дерева',c[1]+' камня',c[2]&&c[2]+' душ'].filter(Boolean).join(', ')}</em></button>`};set('fpurse',`Дерево ${S.wood}, камень ${S.stone}, души ${S.souls}`);$('frows').innerHTML=row('sword','Меч','Урон +25 % и длиннее удар',S.sword,8)+row('armor','Доспех','Здоровье +40',S.perks.hp||0,8);$('frows').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.f,l=k==='sword'?S.sword:S.perks.hp||0,c=FC[k](l);if(l>=8||!can(c))return beepNo();S.wood-=c[0];S.stone-=c[1];S.souls-=c[2];if(k==='sword')S.sword++;else{S.perks.hp=l+1;S.hp=maxHp()}sfx('clang',.6,.8,.05);setTimeout(()=>sfx('clang',.5,1,.05),220);thud(.7,60);saveIsle();forgeDraw()})}
$('fshut').onclick=forgeShut;
// ---- the light that shows the way
const beamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a,t;varying vec2 u;void main(){float f=pow(1.-u.y,1.6)*(.75+.25*sin(u.y*60.-t*3.));gl_FragColor=vec4(vec3(1.,.66,.26)*f*a,1.);\n#include <colorspace_fragment>\n}'}),beamO=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,16,1,true),beamM);beamO.frustumCulled=false;beamO.visible=false;beamO.renderOrder=5;scene.add(beamO);
// ===== everything of the stage, every step
function deedStep(dt){Z.tick();const h=hero.position;TROLL.tick(dt);QUEEN.tick(dt);RAVEN.tick(dt);shardStep(dt);foeStep(dt);roam(dt);evStep(dt);campStep();tellStep(dt);if(S.talkOn&&tellT<=0)talkNext();
  if(S.down<=0&&S.hp<=0&&!S.cine)isleFall();if(S.down>0){if((S.down-=dt)<=0){$('isledead').classList.remove('on');toFire(S.deed<8&&!S.trollDead&&dist2(...isleP('troll'),h.x,h.z)<320?'troll':S.deed>10&&S.deed<13&&dist2(850,-672,h.x,h.z)<230?'queen':!S.ravenDead&&(S.fir||0)===7&&dist2(-790,870,h.x,h.z)<240?'crows':nearFire());S.hp=maxHp();S.down=0;saveIsle()}}else{const q=safeAt(h.x,h.z)&&!S.hunt;S.hp=Math.min(maxHp(),S.hp+(q?14:S.fightT>0?.8:4)*dt)}
  if(S.lost){lostM.visible=true;lostM.position.set(S.lost.x,ISL.H(S.lost.x,S.lost.z),S.lost.z);lostM.children[0].rotation.y+=dt*2;lostM.children[0].position.y=.9+.12*Math.sin(performance.now()/400);if(S.down<=0&&dist2(S.lost.x,S.lost.z,h.x,h.z)<1.9){S.souls+=S.lost.n;pop(V(h.x,h.y+2.4,h.z),`+${S.lost.n} душ`,'big');sfx('rune',.4,1.2,.2);S.lost=null;saveIsle()}}else lostM.visible=false;
  const D=DEEDS[S.deed];if(D&&D.ok&&D.ok())deed(S.deed+1);if((S.qT=(S.qT||0)-dt)<=0){S.qT=.2;questText();const a=acts();S.act=a;$('isleact').style.display=a?'block':'none';if(a)set('isleact',(touch?'':'<kbd>K</kbd>')+a[1]);const b=zombies.find(z=>(z.chief&&z.prey||BOF(z)&&BOF(z).on)&&!z.dead&&!z.phan);$('boss').classList.toggle('seg3',!!b&&!!BOF(b));$('boss').style.display=b?'block':'none';if(b){$('bossname').textContent=b.T.n;$('bossfill').style.width=Math.max(0,b.hp/b.max*100)+'%'}$('islehp').firstElementChild.style.transform=`scaleX(${clamp(S.hp/maxHp(),0,1)})`;set('islesoul',S.souls);$('low').style.opacity=S.down>0?.9:clamp(1-S.hp/maxHp()/.35,0,1)*.75}
  // the beam and the mark on the compass
  const m=S.mark,vis=m&&S.down<=0&&!S.ev&&!S.bossOn&&!S.cine;beamO.visible=!!vis;const dot=$('islemk');if(vis){const d=dist2(...m,h.x,h.z);beamO.position.set(m[0],ISL.H(...m)+90,m[1]);const w=clamp(d*.006,.5,4.5);beamO.scale.set(w,180,w);beamM.uniforms.a.value=.55*clamp((d-9)/22,0,1);beamM.uniforms.t.value+=dt;const a=wrap(Math.atan2(m[0]-h.x,m[1]-h.z)-(S.aim?S.yaw:S.camYaw)),W=$('islecomp').clientWidth/2;dot.style.display='block';dot.style.transform=`translateX(${clamp(-a*57.3*2,-W+8,W-8)}px)`}else dot.style.display='none';
  // the watch at the fires
  army.begin();for(const id of['castle',...S.fires]){const q=isleP(id);if(dist2(...q,h.x,h.z)>130)continue;const L=id==='castle'?[[-3.4,27,0],[3.4,27,0],[-7.5,38,.2],[7.5,38,-.2],[12.5,23,-1.2]]:id==='village'?[[9,-1,.6],[-2,8,-.4],[-10,-3,-1.8]]:id==='camp'?[[4,4,.6],[-5,3,-.8],[2,-6,2.6],[10,14,.6],[13,11,.6]]:[[5,6,.7]];for(const [x,z,r] of L){const X=q[0]+x,Z=q[1]+z,dx=h.x-X,dz=h.z-Z,l=Math.hypot(dx,dz),kn=clamp((3.4-l)*1.5,0,1);army.put(X,ISL.H(X,Z),Z,r+(l<9?clamp(wrap(Math.atan2(dx,dz)-r),-.7,.7)*.7:0),0,0,false,0,1.12,kn,0)}}army.end()}
function journal(on){on=on??$('islejour').style.display!=='flex';if(on&&(S.paused||S.mapI))return;S.paused=on;$('islejour').style.display=on?'flex':'none';if(on){for(const k in keys)keys[k]=0;setAim(false);if(locked())document.exitPointerLock();const L=DEEDS.map((q,i)=>i>S.deed?'':`<li class="${i<S.deed?'done':'now'}"><b>${q.t}</b>${i<S.deed?'':`<span>${q.d}</span>`}</li>`).reverse().join(''),li=S.fires.includes('light');$('jlist').innerHTML=`<h3>Путь короля</h3><ul>${L}</ul><h3>Попутные дела</h3><ul><li class="${li?'done':'now'}"><b>Последний свет</b><span>Доплыви до мёртвого маяка на юго-востоке и зажги его. Нужно 10 дерева</span></li></ul>`}else if(S.isle&&!touch&&!S.paused)lock()}
$('jshut').onclick=()=>journal(false);$('isleq').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();journal()});$('isleact').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake();S.act&&S.act[2]()});
requestAnimationFrame(loop);
// ===== finishing scenes
const CINE=makeFinish({S,hero,king,rig,cam,gun,zombies,settings,scene,FX,fx,puff,burst,sfx,thud,kill,damage,ringAt,flashAt,foes,maxHp,net:()=>NET.on,touch:()=>touch,smoke:n=>smokeBurst(king,n,1.3),ground:(x,z)=>S.isle?ISL.H(x,z):GY(x,z),
  blocked:p=>{const x=p.x,z=p.z;if(S.isle){I.fl.push(p,.35);I.pl.push(p,.35);return Math.hypot(p.x-x,p.z-z)>.04||ISL.H(p.x,p.z)>hero.position.y+2.4}collide(p,.35);return Math.hypot(p.x-x,p.z-z)>.04},
  post:(x,z,dx,dz)=>{if(S.isle)return false;const l=dx*dx+dz*dz;for(const [a,b] of W3.POSTS){const k=clamp(((a-x)*dx+(b-z)*dz)/l,0,1);if(Math.hypot(x+dx*k-a,z+dz*k-b)<.42)return true}return false},
  lastOne:()=>S.isle?zombies.filter(z=>!z.dead&&!z.hide&&z.g.position.distanceTo(hero.position)<26).length<2:!S.queue.length&&zombies.filter(z=>!z.dead).length<2});
const finEl=document.createElement('button');finEl.id='finmk';finEl.onpointerdown=e=>{e.stopPropagation();e.preventDefault();finish1()};document.body.appendChild(finEl);let finT=0,finZ=null;
function finMark(){if(--finT<=0){finT=8;finZ=S.cine||S.paused?null:TROLL.ready?TROLL.z:QUEEN.ready?QUEEN.z:RAVEN.ready?RAVEN.z:CINE.mark();if(finZ){const w=finZ.tt==='troll'||finZ.tt==='queen'&&S.qph<2?'Взобраться':finZ.tt==='queen'?'В сердце':finZ.tt==='raven'?'Поймать':'Казнь',l=`<b>${touch?'☠':'R'}</b> ${w}`;if(finEl.l!==l){finEl.l=l;finEl.innerHTML=l}}}const on=!!finZ&&!finZ.dead&&!S.cine;if(on!==finEl.on){finEl.on=on;finEl.className=on?'on':''}if(on){const p=finZ.g.position;cam.updateMatrixWorld();const v=slotA.set(p.x,p.y+(finZ.tt==='troll'?6.4:BOF(finZ)?4.4:2.15*finZ.g.scale.y),p.z).project(cam);finEl.style.transform=`translate(-50%,-100%) translate(${((v.x*.5+.5)*innerWidth).toFixed(1)}px,${((-v.y*.5+.5)*innerHeight).toFixed(1)}px)`}}
const finish1=()=>TROLL.ready?TROLL.climb():QUEEN.ready?QUEEN.climb():RAVEN.ready?RAVEN.climb():CINE.strike(),BOF=z=>z.tt==='troll'?TROLL:z.tt==='queen'?QUEEN:z.tt==='raven'?z.phan?RAVEN.PH:RAVEN:null;
const TROLL=makeTroll({Z,fl:()=>I&&I.fl,kinds:TREES,save:()=>saveIsle(),quest:()=>questText(),touch:()=>touch,S,hero,FX,fx,scene,ISL,zombies,CINE,basic,puff,thud,sfx,ringAt,flashAt:(p,v,c)=>flashAt(p,S.cine?Math.min(9,v*.16):v,c),foe,kill,hurt,kingUp,DF,banner,talk,KING,rockTex:W3.rockTex,rockN:W3.rockN});
const RAVEN=makeRaven({Z,cam,touch:()=>touch,S,hero,FX,fx,scene,ISL,zombies,CINE,basic,puff,thud,sfx,ringAt,flashAt:(p,v,c)=>flashAt(p,S.cine?Math.min(9,v*.16):v,c),foe,kill,hurt,kingUp,DF,banner,talk,KING,save:()=>saveIsle(),woodTex:W3.woodTex,tips:()=>I&&I.pl.crowTips});
const QUEEN=makeQueen({Z,touch:()=>touch,S,hero,FX,fx,scene,ISL,zombies,CINE,basic,puff,thud,sfx,ringAt,flashAt:(p,v,c)=>flashAt(p,S.cine?Math.min(9,v*.16):v,c),foe,kill,hurt,kingUp,DF,banner,talk,KING,splash:isleSplash,save:()=>saveIsle(),woodTex:W3.woodTex,woodN:W3.woodB});
trollHands({floor:(x,z)=>ISL.H(x,z),bubbles:(z,n)=>{const p=z.g.position,y=Math.max(ISL.H(p.x,p.z),ISL.water(p.x,p.z));for(let i=0;i<n;i++)fx.push({o:puff(V(p.x+rand(-2.5,2.5),y+.15,p.z+rand(-2.5,2.5)),Math.random()<.35?0x6cff3a:0x5a6a48,rand(.3,.9),.6,Math.random()<.35),t:rand(.5,1.1),s:1.2,mat:1,v:V(0,rand(.4,1.6),0)})},splash:(z,n)=>QUEEN.splash(z.g.position.x,z.g.position.z,n,3.4),bits:(z,n)=>QUEEN.glowBits(boneAt(z,BONE.SPI,V()),n,1.6),earth:(z,n)=>{const p=z.g.position,y=ISL.H(p.x,p.z);TROLL.puffs(p.x,y,p.z,n,4,1.5);TROLL.chips(p.x,y,p.z,n>>1,9)},crown:(z,n)=>{if(z.tt==='queen'){const p=boneAt(z,n===3?BONE.CHE:BONE.HEA,V());FX.sparks(p,70,[.8,2.6,.4],10,.14,.9);QUEEN.glowBits(p,60,1.2);flashAt(p,60,0x7cff40);ringAt(V(p.x,hero.position.y+.1,p.z),8,0x9cff5a,.6);return}if(n===2)TROLL.ignite();const p=boneAt(z,BONE.HEA,V());p.y+=1.6;FX.sparks(p,60+20*n,[3.2,1.2,.3],11,.15,.9);flashAt(p,60,0xff6a22);TROLL.chips(p.x,p.y,p.z,6+3*n,8)}});
// the piece of the crown that is left of him
const shardG=new THREE.Group();{const m=mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshStandardMaterial({color:0x2a2020,roughness:.35,metalness:.4,emissive:0xff5a1a,emissiveIntensity:1.5}),0,1.5,0,shardG);m.scale.set(.6,1.5,.42);for(let i=0;i<3;i++){const c=mesh(new THREE.ConeGeometry(.12,.7,5),new THREE.MeshStandardMaterial({color:0x34323a,roughness:.6}),(i-1)*.3,1.95-Math.abs(i-1)*.2,0,shardG);c.rotation.z=-(i-1)*.35}const b=mesh(new THREE.CylinderGeometry(.14,.34,20,10,1,true),basic(0xff7a2a,{transparent:true,opacity:.22,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),0,10,0,shardG);b.castShadow=false;shardG.visible=false;scene.add(shardG)}
function shardStep(dt){const q=S.deed===8?!S.cine&&(S.shardAt||TROLL.place().at(0,9)):S.deed===13?!S.cine&&(S.shardAt||QUEEN.place().at(0,4)):S.deed===18&&!S.cine&&(S.shardAt||RAVEN.place().at(0,13));shardG.visible=!!q;if(!q)return;const gr=S.deed===13,vi=S.deed===18;shardG.children[0].material.emissive.setHex(vi?0x9a4aff:gr?0x54e020:0xff5a1a);shardG.children[4].material.color.setHex(vi?0xb070ff:gr?0x6cff3a:0xff7a2a);shardG.position.set(q[0],ISL.H(...q)+.12*Math.sin(performance.now()/500),q[1]);shardG.rotation.y+=dt*1.1;if(Math.random()<dt*16)fx.push({o:puff(V(q[0]+rand(-.6,.6),shardG.position.y+rand(.4,2),q[1]+rand(-.6,.6)),vi?0xb070ff:gr?0x6cff3a:0xff7a2a,rand(.06,.14),.9,true),t:rand(.6,1.2),s:-.2,mat:1,v:V(0,rand(.5,1.4),0)})}
window.game={barAt,frostAt,menu,nextWave,enterRoom,leaveRoom,get SITE(){return SITE},get WAY(){return WAY},needIsle,GY,routes,why,whyTrap,placeTrap,place,makeSiege,Z,slotModel,BONE_:BONE,CINE,TROLL,QUEEN,RAVEN,isleHit,boneAt_:boneAt,boneDir_:boneDir,SWING_:SWING,foe,foeDead,KINDSF,foeAnim,foeCrowd,zombieModel,wits,hopTo,dressAll,DEEDS,deed,claim,isleFall,toFire,talk,evStart,forgeOpen,forgeShut,journal,isle:()=>I,ISL,openIsle,isleStep,enterIsle,isleMap,isleJump,THREE_:THREE,REMadd:addMan,warmUp,speak,feed,saveClan,heirRoom,netBox,unique,NET,net,REM,ZM,NETS,API,coopStep,worldOut,worldIn,snapOut,rpc,tick,foundClan,goIn,lookRooms,menStep,train,LESSON,way,outFree,roomFree,mountSpot,barAt,HINTS,tapAt,pickAt,choosePart,scr,FLICK,SLAM,hunt,KING,showTip,tellOff,drawBuffs,sell,FX,aimMode,towers,TYPES_:TYPES,portalPulse,portals,cornersOf,sideParts,nuke,airstrikeAt:p=>fallAt(p),crowd,nukeHit,pickBuild,cancelNuke,loose,carve,brew,fate,captive,spoils,cageModel,look,at:()=>at,advice,tell,weakSide,fireOn,tableData,lean,nextPose,repairAll,strengthen,inWorld,troops,sendSquad,enterRoom,leaveRoom,sit,invest,door,roomStep,toggleHold,settings,king,army,troopCost,mounts,slam,setLmb:v=>lmb=v,YD,YO,PROPS,STAIRS,fling,nextThrow,thrDown,thrUp,knives,drones,droneMode,mult,room,rig,HQ,hqMove,above,dashNow:dash,cycleBuild,deckY,toL,toW,SWING,slashStep,nextSwing,keepBuild,contracts:CONTRACTS,DECREES,LOOT,WARES,TRAPS,award,drop,kill,explode,ROOM,buyEgg,warmEgg,grab,forge,dragon:()=>dragon,setNow:v=>nowShift=v,eggPart,say,sfx,has,snd:_dbg,finish,waveCleared,squad,addSoldier,hire,squadCost,save,resume,contract,BOSS,bossSkill,plan,upCost,wm,slots,sides,hq,raise,slotUp,sideUp,sideCost,fix,traps,placeTrap,whyTrap,trapPrice,roadSpot,grenade,grenades,setTab,openSide,routes,demoBase,resetBase,mountAt,strike,strikeNow,sidesAt,ORDER,buildPart,buildTrap,place,why,priceOf,buildMode,crystals,range,setMap,openShop,swap,useWeapon,WEAPONS,dash,disco,barrels,blow,S,zombies,stars,drops,pads,hero,cam,scene,R,THREE,keys,move,aimStick,step,spawn,start,build,upgrade,nextWave,choose,setAim,toggleMap,throwStar,airstrike,fire:v=>fireHeld=v,render:draw,W3,menuStep,show,help,addPerk,PERKS,KINDS,TYPES,damage,setHPQ:v=>HPM=v,setRK:v=>RKQ=v,setCQ:v=>CQ=v,DIFF,crowdN,worth,plan_:w=>plan(w),MAPS,snap:i=>{setMap(i);army.begin();army.end();hero.visible=ghost.visible=rangeRing.visible=false;cam.fov=40;cam.updateProjectionMatrix();scene.fog.near=200;scene.fog.far=500;const a=.38;for(let s=1;s<4;s++)openSide(s);for(const q of slots)if(q.barOld)q.barOld.visible=false;cam.position.set(Math.sin(a)*92,88,-Math.cos(a)*92);cam.lookAt(0,0,-3);cam.updateMatrixWorld();ambience(.01,null,0);R.render(scene,cam)}};
