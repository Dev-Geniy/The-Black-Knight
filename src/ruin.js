// ===== Solvik is sacked. After he has held the castle once, a boy's dog runs off into the woods and Eirik goes after it by the compass.
// While he is away the dead come with logs, break the fence and burn the houses; the people go down into the cellar by the well and all of them live.
// He comes back to ruins, smoke and fire, kills those who are still there, and the people come out. What they do next is chosen after (stage three).
// What is kept in the save (S.sack): p, the stage; dog, where the dog is; kl, which of the band are dead; d0, the day it may begin on;
// how: who decided (self, vote); votes: [castle, Solvik]; choice: castle or stay.
import * as THREE from 'three';
import {fetchHound,beast} from './houndking.js';
import {foeAnim} from './foes.js';
import {Places} from './isleplaces.js';
import {holdLog,logOf,logPose} from './arms.js';
import {trunk,barkMat} from './rock.js';
import {foley} from './foley.js';
const {sin,cos,hypot,atan2,min,max,abs,PI,random,floor,ceil,exp}=Math,rnd=(a,b)=>a+random()*(b-a),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wr=a=>atan2(sin(a),cos(a)),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
// who is still in the village when he comes back: kind, where from the middle of the square, a log in the hands
/* how each of them votes, as they are: those with children and the old want walls round them, those of the sea, the wood and the fields stay.
   The last three think it over and go either way */
const VOTE={hakon:['castle','Хакон: «У меня двое детей. В замке они будут спать спокойно».'],arne:['castle','Арне: «Я с отцом. И Клык со мной».'],solveig:['castle','Сольвейг: «В замке есть башни. Оттуда видно, кто идёт».'],astrid:['castle','Астрид: «Печь я и в замке сложу. А хлеб людям нужен живым».'],tora:['castle','Тора: «Я не вижу стен, но хочу их чувствовать за спиной».'],
 torstein:['stay','Торстейн: «Я строил эти дома. Построю и стену, какой ещё не было».'],kari:['stay','Кари: «Горн Ульфа здесь. Я его не брошу».'],brand:['stay','Бранд: «Лес рядом, дерево будет. Остаюсь».'],eyvind:['stay','Эйвинд: «Из замка моря не видно. Рыбак без моря не рыбак».'],signe:['stay','Сигне: «Сети, лодки, берег. Всё здесь».'],ingrid:['stay','Ингрид: «Здесь могила моей матери».'],geir:['stay','Гейр: «Я охотник. В каменном дворе я пропаду».'],
 ranveig:['?','Ранвейг: «Травы растут здесь. Но и раненых в замке лечить проще…»'],oddny:['?','Оддни: «Знамя я соткала для этих стен. Но стены сгорели…»'],bjorn:['?','Бьорн: «Овцам нужен луг. Людям нужна стена. Что важнее?»']};
/* the fourth: a log in the hands, the fifth: what he is busy with until he notices Eirik: a place he rams, or the doors of the cellar */
const BAND=[['brute',-11.5,5.5,1,[-14.4,6.2]],['brute',7.5,-10.5,1,[9.6,-13.3]],['brute',17.4,-9,1,[20.6,-10.7]],['walk',-1.5,-9,0,'hatch'],['walk',4,-9,0,'hatch'],['walk',4.4,-4.5,0,'hatch'],['run',-13,-3],['run',7,13],['walk',-3,14],['shield',-1.8,-4,0,'hatch']];
// the doors of the cellar, from the middle of the square; those who may speak for all: they lived through every chapter
const HATCH=[1.2,-6.6],TURN=.12;
export function makeSack(X){const {S,hero,scene}=X,H=(x,z)=>X.ISL.H(x,z);
 const st=()=>S.sack||(S.sack={p:0}),C=()=>{const c=X.VC();return[c[0]+1.2,c[1]+2]},far=(x,z)=>hypot(hero.position.x-x,hero.position.z-z),fromC=()=>far(...C());
 let T=0,chk=0,band=[],logs=[],dog=null,pl0=null,on0=0,vents=[],fl=0,said={};
 const say=(...l)=>X.say(...l);
 // ---- when it may begin: the castle has been held once, a whole day has passed since, it is morning, he is in the village and nothing else is going on
 const raid=()=>X.raid()||{},calm=()=>S.isle&&!S.human&&(!S.tale0||S.tale0>=99)&&S.deed>=6&&!S.townRaid&&!S.ev&&!S.cine&&!S.bossOn&&!S.room&&!S.taleNight&&!S.campOn&&S.down<=0&&!X.story()&&!X.film()&&!X.woe()&&hero.visible;
 function arm(){const s=st(),r=raid();if(s.p||!S.isle)return;if((r.n||0)<1)return;if(s.d0==null){s.d0=floor(S.clock||0)+1;X.save();return}
  const day=floor(S.clock||0),h=(S.clock||0)-day;if(day<s.d0||h<.2||h>.5)return;/* a raid is on its way: then later */if(r.on||r.d>0&&(S.clock||0)>r.d-1.1)return;if(!calm()||fromC()>60)return;begin()}
 // ---- the cellar by the well: a frame of stones in the ground, two doors of planks over dark steps
 const cell=()=>{const [x,z]=C();return[x+HATCH[0],z+HATCH[1]]};let hatch=null,hop=0,hwant=0;
 const hatchDrop=()=>{if(!hatch)return;scene.remove(hatch.g);hatch.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});hatch=null};
 function hatchMake(){const {Set_,B}=Places.VD,s=new Set_(),g=new THREE.Group();for(const q of[-1,1])s.a('gran',B(.34,.5,2.5),0x8a857c,[q*1.05,.05,0]).a('gran',B(2.44,.5,.34),0x7f7a72,[0,.05,q*1.12]);s.a('dark',B(1.8,.04,2),0,[0,.13,0]);for(let i=0;i<3;i++)s.a('wood',B(1.7,.05,.3),0x4a3626,[0,.24-.05*i,.75-i*.42]);g.add(s.group());
  const leaf=[-1,1].map(q=>{const l=new Set_();for(let j=0;j<4;j++)l.a('wood',B(.22,.07,2.02),j%2?0x5c432c:0x6f5236,[-q*(.11+j*.225),0,0]);for(const e of[-.7,.7])l.a('metal',B(.84,.03,.1),0x3a3a40,[-q*.45,.05,e]);l.a('metal',new THREE.TorusGeometry(.09,.018,5,12),0x4a4a50,[-q*.74,.08,0],[PI/2,0,0]);const o=l.group();o.position.set(q*.92,.34,0);g.add(o);return o});
  const [x,z]=cell();g.position.set(x,H(x,z),z);g.rotation.y=TURN;scene.add(g);hatch={g,leaf,set(k){leaf.forEach((l,i)=>l.rotation.z=(i?-1:1)*2.0*k)}};hop=hwant;hatch.set(hop)}
 function hatchStep(dt){const s=st(),want=S.isle&&s.p>=1&&!S.past&&fromC()<200;if(!want){hatchDrop();return}if(!hatch)hatchMake();if(hop!==hwant){hop=cl(hop+(hwant>hop?1.5:-1.2)*dt);hatch.set(hop*hop*(3-2*hop))}/* the dead beat on the doors: they jump */const j=hatch.jit=max(0,(hatch.jit||0)-dt);for(const l of hatch.leaf)l.position.y=.34+(j?abs(sin(j*40))*.09*j*4:0)}
 // ---- a place in the woods two hundred metres off: dry, not steep, away from the castle and from him
 function spot(){const [cx,cz]=C(),k=X.castle(),L=[];for(let i=0;i<32;i++)for(const R of[185,205,228]){const a=i/32*PI*2+.1,x=cx+sin(a)*R,z=cz+cos(a)*R,y=H(x,z);if(y-X.ISL.water(x,z)<1.2||abs(H(x+2,z)-H(x-2,z))>1.6||abs(H(x,z+2)-H(x,z-2))>1.6)continue;if(hypot(x-k[0],z-k[1])<120)continue;L.push([x,z])}return L.length?L[(random()*L.length)|0]:[cx+190,cz]}
 function begin(){const s=st();s.p=1;s.dog=spot();s.free=0;X.save();say('Арне: «Князь! Клык сорвался с верёвки и убежал в лес. Он там один пропадёт!»','Хакон: «Сходите за ним, князь. Мальчишка весь извёлся, а мы тут сами управимся».');X.banner('Найди Клыка');X.quest()}
 // ---- the dog: the king's hound body, with a leather collar. Lives in a wrap that stands on the ground under him; when he has gone far from it, it moves after him
 let D=null,A=null,wrap=null,loading=0,ax=0,az=0;const drive=(dt,v,w)=>{A.v+=cl(v-A.v,-4.2*dt,2.6*dt);A.w+=cl(w-A.w,-11*dt,11*dt);A.ry=wr(A.ry+A.w*dt);A.x+=sin(A.ry)*A.v*dt;A.z+=cos(A.ry)*A.v*dt};
 const dpos=()=>[ax+A.x,az+A.z];
 function dogMake(x,z,ry,pose){if(D){put(x,z,ry,pose);return}if(loading)return;loading=1;let f;try{f=fetchHound()}catch(e){f=Promise.resolve(null)}f.then(d=>{loading=0;if(!d||!st().p)return;D=beast(d,new THREE.MeshStandardMaterial({color:0x5a3a22,roughness:.8}));A=D.A;D.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){const c=o.material.color.getHex();if(c===0xe8a838){o.material=o.material.clone();o.material.color.set(0x4a3020);o.material.metalness=0;o.material.roughness=.85}if(c===0xb01020)o.visible=false}});wrap=new THREE.Group();wrap.add(D.g);scene.add(wrap);put(x,z,ry,pose)}).catch(()=>{loading=0})}
 function put(x,z,ry,pose){if(!D)return;ax=x;az=z;D.put(0,0,ry,pose);wrap.position.set(x,H(x,z),z);D.step(1/60)}
 function dogDrop(){if(roots){scene.remove(roots);roots=null}if(wrap){scene.remove(wrap);wrap=null;D=null;A=null}}
 function goTo(dt,x,z,v,stop=.6){const [px,pz]=dpos(),d=hypot(x-px,z-pz);A.pose='stand';if(d<stop){drive(dt,0,0);return true}const a=wr(atan2(x-px,z-pz)-A.ry);drive(dt,min(v,d*1.2)*(cos(a)>.2?1:.2),cl(a*3.4,-2.6,2.6));return false}
 /* the roots that hold him: thick loops that come out of the ground over his back and legs. Cut, they sink away */let roots=null;function rootStep(dt){const s=st(),want=s.p===1&&!s.free&&D&&s.dog;if(want&&!roots){roots=new THREE.Group();const m=barkMat(),[x,z]=s.dog;for(const [dx,dz,a,R,t] of[[.05,.1,.2,.52,.055],[-.1,-.28,-.35,.6,.07],[.3,.45,1.1,.42,.045],[-.4,.3,2.2,.5,.05],[.35,-.5,.8,.66,.06]]){const o=new THREE.Mesh(new THREE.TorusGeometry(R,t,6,14,PI*1.1),m);o.position.set(dx,-.06,dz);o.rotation.set(.12,a,-.05*PI);o.castShadow=true;roots.add(o)}roots.position.set(x,H(x,z),z);roots.rotation.y=D.A.ry||0;roots.scale.y=.82;scene.add(roots)}
  if(!want&&roots){roots.k=(roots.k||0)+dt;for(const o of roots.children)o.position.y-=dt*.9;if(roots.k>1.2||!S.isle){for(const o of roots.children)o.geometry.dispose();scene.remove(roots);roots=null}}}
 function dogStep(dt){rootStep(dt);if(!D)return;const s=st(),h=hero.position,[px,pz]=dpos(),d=hypot(h.x-px,h.z-pz),look={x:h.x-ax,y:h.y+1.6-wrap.position.y,z:h.z-az};A.look=null;A.wag=0;A.perk=0;A.pant=0;A.shut=0;A.sniff=0;
  if(s.p===1&&!s.free){/* stuck in the roots: he lies, whines, barks when he hears someone */drive(dt,0,0);A.pose='lie';A.look=d<20?look:null;A.perk=d<30?1:.3;if((said.w=(said.w||0)-dt)<0){said.w=rnd(2.2,4);if(d<70)foley(d<30&&random()<.5?'bark':'hwhine',cl(1.1-d/70,.1,.9),1.15)}}
  else if(s.p===1||s.p===2){/* at his heel, a little behind; he runs when Eirik runs */if(d>40){const a=hero.rotation.y+PI;put(h.x+sin(a)*3,h.z+cos(a)*3,hero.rotation.y,'stand');return}A.look=d<3?look:null;A.wag=.5;A.pant=1;A.carry=.6;const a=atan2(px-h.x,pz-h.z);if(d>3)goTo(dt,h.x+sin(a)*2,h.z+cos(a)*2,cl((d-1.5)*1.6,1,6.5));else{drive(dt,0,0);A.pose=d<2.2?'sit':'stand'}if(s.p===2&&(said.b=(said.b||0)-dt)<0){said.b=rnd(3,6);foley('bark',.5,1.1)}}
  else if(s.p===3){/* he stays at the edge and growls at the dead */const [x,z]=s.wait||[px,pz];if(goTo(dt,x,z,3.5,1)){A.pose='stand';A.perk=1;const q=near(px,pz);if(q){A.look={x:q.x-ax,y:q.y+1-wrap.position.y,z:q.z-az};const a=wr(atan2(q.x-px,q.z-pz)-A.ry);drive(dt,0,cl(a*3,-2,2))}if((said.g=(said.g||0)-dt)<0){said.g=rnd(1.5,3.5);foley(random()<.4?'bark':'hgrowl',.6,1)}}}
  else{/* to the cellar by the well, barking, and then he lies down there */const [hx,hz]=cell(),wx=hx+2.6,wz=hz+1.6;if(goTo(dt,wx,wz,4,1)){A.pose=T%14<9?'sit':'lie';A.wag=.8;A.look=d<8?look:null;if((said.b=(said.b||0)-dt)<0&&s.p===4&&T<40){said.b=rnd(2,4);foley('bark',.5,1.2)}}if(d>90)dogDrop()}
  if(hypot(A.x,A.z)>20){const ry=A.ry,p=A.pose,[x,z]=dpos();put(x,z,ry,p)}
  const n=ceil(dt/.025);for(let i=0;i<n;i++)D.step(dt/n);const [qx,qz]=dpos();wrap.position.y=H(qx,qz)}
 // ---- the band: the dead who stayed; the big ones hold logs like clubs. A log falls where its bearer falls and stays there
 const logG=()=>trunk(2.7,.17);
 function bandUp(){const s=st(),[cx,cz]=C(),kl=s.kl||(s.kl=[]);BAND.forEach(([t,x,z,lg,job],i)=>{if(kl.includes(i))return;const q=X.foe(t,cx+x,cz+z,{keep:1,now:1,gr:31});let m=null;if(lg){m=logOf();scene.add(m)}const b={i,z:q,log:m};if(job)busyWith(b,job);band.push(b)})}
 // what each of them does before he sees Eirik. Struck, or with him near, he leaves it for good
 function busyWith(b,job){const [cx,cz]=C(),k=job==='hatch',[hx,hz]=cell(),a=b.i*2.1,x=k?hx+sin(a)*1.1:cx+job[0],z=k?hz+cos(a)*1.1:cz+job[1];b.goal={g:{position:V(x,H(x,z),z)},struck:q=>{q.hitCd=k?.9:1.15;const v=cl(1.15-far(x,z)/60,0,1);if(k){if(hatch)hatch.jit=.25;foley(random()<.4?'creak':'chop',.5*v,rnd(.7,.9));return}
   foley('rockfall',.45*v,rnd(.8,1.1));X.thud(.6*v,46);if(v>.05)X.dust(x,z,7,1)}};b.g0=b.goal;
  b.z.lead=q=>{if(b.off){/* he ran away: back to work */if(q.prey||b.log&&q.hp<q.max*.5||fromC()<48)return null;b.off=0;b.goal=b.g0}const d=hypot(q.g.position.x-hero.position.x,q.g.position.z-hero.position.z);if(d<13&&S.down<=0||q.hp<q.max){for(const o of band)if(!o.off&&hypot(o.z.g.position.x-q.g.position.x,o.z.g.position.z-q.g.position.z)<14)rouse(o);return null}return b.goal}}
 function rouse(b){b.off=1;b.goal=null;b.z.prey=null;b.z.look=0;b.z.sight=26;b.z.det=0}
 function bandDrop(){for(const b of band){b.z.lead=null;if(b.log)scene.remove(b.log);if(!b.z.dead)X.gone(b.z)}band=[];for(const m of logs)scene.remove(m);logs=[]}
 function logStep(b){const z=b.z,m=b.log;if(!m)return;if(z.dead){if(!b.down){b.down=1;z.cp=null;const p=z.g.position,a=random()*PI;m.position.set(p.x+sin(a)*.9,H(p.x,p.z)+.2,p.z+cos(a)*.9);m.quaternion.setFromAxisAngle(V(cos(a),0,-sin(a)),PI/2);logs.push(m);foley('drop',.5,.7)}return}
  m.visible=z.g.visible;holdLog(z,m);logPose(z,b.goal&&b.goal.g.position,hero.position)}
 const near=(x,z)=>{let b=null,bd=1e9;for(const q of band){if(q.z.dead)continue;const p=q.z.g.position,d=hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=p}}return b};
 // ---- fire and smoke over the ruins
 function burnOn(on){const P=X.pl();if(!P)return;for(const e of vents){const i=P.vents.indexOf(e);if(i>=0)P.vents.splice(i,1)}vents=[];if(!on)return;const r=P.rvil;if(!r)return;const [ox,oz]=X.VC(),oy=H(ox,oz);for(const [x,y,z] of r.burn){const e=[ox+x,oy+y+.6,oz+z,'smoke'];P.vents.push(e);vents.push(e)}}
 function fire(dt){const P=X.pl(),r=P&&P.rvil;if(!r)return;const s=st(),k=s.p===2||s.p===3?1:s.p===4?max(0,1-(s.t4||0)/90):0;if(k<=0||fromC()>130)return;const [ox,oz]=X.VC(),oy=H(ox,oz);fl+=dt*k*(fromC()<60?60:24);while(fl>1){fl--;const [x,y,z,w]=r.burn[(random()*r.burn.length)|0];X.flame(ox+x+rnd(-w,w),oy+y+rnd(0,.6),oz+z+rnd(-w,w),rnd(-.3,.3),rnd(1.2,2.8),rnd(-.3,.3),rnd(.5,1.05),rnd(.5,.95),.9,.4)}
  if(fromC()<45&&(said.c=(said.c||0)-dt)<0){said.c=rnd(.6,1.8);foley(random()<.7?'flame':'creak',.25,rnd(.7,1.1))}}
 // ---- the ruins stand from the moment it burns until it is chosen what to do with Solvik
 function ruinStep(){const P=X.pl();if(!P||!P.ruin)return;const s=st(),want=!(s.p>=2)?0:s.built?2:s.mend?0:1;if(P!==pl0||want!==on0){pl0=P;on0=want;P.ruin(want);burnOn(want===1&&!s.calm)}}
 /* they live at the castle now, but the old Solvik is not left to rot: a day later its houses stand again. People work there by day, and what the story has to tell there finds a village */
 function mend(){const s=st();if(s.p!==5||s.choice!=='castle'||!s.moved||s.mend)return;if(!s.old){s.old=1;X.save()}if((S.clock||0)<(s.mv||0)+.9&&!X.story()&&!X.woe())return;if(fromC()<130&&!X.story())return;s.mend=1;X.save()}
 // ---- the stages
 function free(){const s=st();s.free=1;foley('chop',.8,.9);X.dust(...s.dog,8,1);s.p=2;s.t2=0;X.save();foley('bark',.8,1.2);say('Эйрик: «Тише, тише. Вот так. Пойдём домой».');X.banner('Клык свободен')}
 function alarm(){const s=st();s.alarm=1;X.save();ruinStep();X.horn(.9);setTimeout(()=>foley('bell',.7,.9),600);setTimeout(()=>foley('bell',.6,.9),2100);X.banner('Над Сольвиком дым! Беги назад');say('Голос в доспехах: «Слышишь колокол? Сольвик горит. Беги!»');X.quest()}
 function arrive(){const s=st();s.p=3;s.wait=(()=>{const [cx,cz]=C(),a=atan2(hero.position.x-cx,hero.position.z-cz);return[cx+sin(a)*34,cz+cos(a)*34]})();X.save();bandUp();X.banner('Мертвецы в Сольвике! Перебей их');say('Эйрик: «Где люди? Где все?»');X.quest()}
 let cry=0;const call=()=>{if(cry||fromC()>42)return;cry=1;say('Из-под земли, у колодца: «Мы здесь! В погребе! Они ломают двери!»')};
 function clear(){const s=st();s.p=4;s.t4=0;s.out=0;X.save();for(const b of band)if(b.log&&!b.down){logs.push(b.log)}band=[];X.banner('Сольвик отбит');setTimeout(()=>{if(st().p<4)return;hwant=1;foley('creak',.7,.8);say('Хакон: «Мы ушли под землю, как только ударил колокол. Все тут, князь, все до одного».','Арне: «Клык! Клык нашёлся!»','Тора: «Я считала шаги на лестнице. Никто не остался внизу».','Торстейн: «Брёвна им не преграда. И камень в один ряд не преграда».')},1800);X.quest()}
 // ---- they climb out of the cellar one after another and stand about the square
 const _p=V();function comeOut(){const s=st(),L=X.folk()||[];if(s.out||!L.length)return;s.out=1;X.save();hwant=1;const [cx,cz]=C(),[hx,hz]=cell(),fx=sin(TURN),fz=cos(TURN);
  L.forEach((z,i)=>{const e=i/L.length*PI*1.7+.9,r=5.4+(i%2)*1.5,to=[cx+sin(e)*r,cz+cos(e)*r];let t=-2.6-i*.95;z.home=0;z.fear=0;z.act=(q,dt)=>{t+=dt;const p=q.g.position;q.cp=null;if(t<0){q.g.visible=false;p.set(hx-fx*.7,H(hx,hz)-1.6,hz-fz*.7);return}q.g.visible=true;
    if(t<1.7){/* up the steps */const u=t/1.7,x=hx+fx*(-.7+2.3*u),k=hz+fz*(-.7+2.3*u);p.set(x,H(x,k)-1.5*(1-min(1,u*1.35)),k);q.g.rotation.y=TURN;foeAnim(q,dt,{});return}
    const dx=to[0]-p.x,dz=to[1]-p.z,d=hypot(dx,dz);if(d<.3||t>16){q.act=null;q.tx=p.x;q.tz=p.z;q.wait=rnd(5,12);p.y=H(p.x,p.z);return}const a=atan2(dx,dz),v=min(d,2.1*dt);q.g.rotation.y+=wr(a-q.g.rotation.y)*min(1,dt*6);p.x+=dx/d*v;p.z+=dz/d*v;_p.copy(p);const P=X.pl();if(P&&hypot(p.x-hx,p.z-hz)>2)P.push(_p,.35);p.x=_p.x;p.z=_p.z;p.y=H(p.x,p.z);foeAnim(q,dt,{})}})}
 // ---- stage three: by the well they ask him what now. He decides himself, or lets them vote: each one says a word and goes to a fire, the one for the castle or the one for Solvik
 const well=()=>{const [cx,cz]=C();return[cx-.2,cz+1.6]},fires=()=>{const [cx,cz]=C();return[[cx-4.2,cz+1.4],[cx+4.2,cz+1.4]]};let pyre=null,vote=null;
 function pyres(on){if(pyre){scene.remove(pyre);pyre=null}if(!on)return;pyre=new THREE.Group();const m=barkMat();for(const [x,z] of fires())for(let i=0;i<5;i++){const l=new THREE.Mesh(logG(),m);l.scale.set(.55,.42,.55);l.position.set(x+sin(i*1.26)*.35,H(x,z)+.25,z+cos(i*1.26)*.35);l.rotation.set(.9*cos(i*1.26),0,-.9*sin(i*1.26));pyre.add(l)}scene.add(pyre)}
 function ask(){if(S.talkOn)return;X.offer('Как решить судьбу Сольвика?',[{i:'👑',n:'Решу сам',d:'Эйрик выбирает, жители примут его слово',f:'Твоё слово',k:'self'},{i:'✋',n:'Пусть решат люди',d:'Каждый скажет своё и встанет к своему костру',f:'Голосование',k:'vote'}])}
 function fate(t){X.offer(t||'Что будет с Сольвиком?',[{i:'🏰',n:'Уйти в замок',d:'Люди живут под твоей защитой. Двор замка вырастет вдвое, внутри встанет городок со своей стеной',f:'Безопасно и надолго',k:'castle'},{i:'🪵',n:'Отстроить Сольвик',d:'Стена вдвое выше и крепче, город вдвое больше, пушки и катапульты. Но набеги вернутся, и обещать никто не может',f:'Свой дом, свой риск',k:'stay'}])}
 function pick(k){const s=st();if(k==='self'){s.how='self';X.save();fate();return}if(k==='vote'){s.how='vote';X.save();voteGo();return}if(k==='castle'||k==='stay')decide(k)}
 function voteGo(){const L=(X.folk()||[]).filter(z=>z.g.visible&&!z.sleep&&!z.grab&&!z.carry),[wx,wz]=well(),[cx,cz]=C();vote={L,i:-1,t:0,a:0,b:0,n:[0,0]};pyres(true);
  L.forEach((z,i)=>{const e=i/L.length*PI*2;z.vt=[cx+sin(e)*5.5,cz+cos(e)*5.5];z.wait=99});say('Голос в доспехах: «Пусть каждый скажет своё и встанет к своему костру. Левый за замок, правый за Сольвик».');X.banner('Замок 0 : Сольвик 0')}
 function voteStep(dt){const v=vote;if(!v)return;v.t+=dt;for(const [x,z] of fires())if(fromC()<70&&random()<dt*30)X.flame(x+rnd(-.3,.3),H(x,z)+.4,z+rnd(-.3,.3),rnd(-.2,.2),rnd(1.4,2.4),rnd(-.2,.2),rnd(.4,.7),rnd(.4,.7),.9,.4);
  for(const z of v.L)if(z.vt){z.tx=z.vt[0];z.tz=z.vt[1];z.wait=99}if(v.done){if(v.t>3){vote=null;const [a,b]=v.n;if(a===b)fate('Голоса разделились поровну. Решай, князь');else decide(a>b?'castle':'stay')}return}
  if(v.t<(v.i<0?5:2.4)||S.talkOn)return;v.t=0;v.i++;if(v.i>=v.L.length){v.done=1;const [a,b]=v.n;st().votes=[a,b];X.save();X.banner(a===b?`Поровну: ${a} и ${b}`:a>b?`Замок: ${a} против ${b}`:`Сольвик: ${b} против ${a}`);return}
  const z=v.L[v.i],id=z.p.id,q=VOTE[id]||['?',`${z.p.n}: «Я пойду туда, куда пойдут все»`];let k=q[0];if(k==='?')k=random()<.5?'castle':'stay';const j=k==='castle'?0:1;v.n[j]++;say(q[1]);const [fx,fz]=fires()[j],r=v.n[j]-1;z.vt=[fx+(j?1:-1)*(1+(r%3)*1),fz-1.4+floor(r/3)*1.05];X.banner(`Замок ${v.n[0]} : Сольвик ${v.n[1]}`)}
 function decide(k){const s=st();s.choice=k;s.p=5;s.t5=0;X.save();for(const z of X.folk()||[])if(z.vt){z.vt=null;z.wait=1}setTimeout(()=>pyres(false),20000);
  if(k==='castle')say('Голос в доспехах: «Решено. Сольвик уходит за стены твоего замка».','Хакон: «В замке дети будут спать спокойно».','Тора: «Первый дом здесь ставил мой дед… Что ж. Дом там, где люди».','Торстейн: «Камни заберём с собой. Пригодятся».');
  else say('Голос в доспехах: «Решено. Сольвик будет стоять, и стена его будет вдвое выше».','Торстейн: «Камень найдём. Стену поставим такую, что бревном не прошибёшь».','Хакон: «Хоть бы на этот раз устояла».','Кари: «Сольвик стоял и будет стоять».');X.banner(k==='castle'?'Жители уходят в замок':'Сольвик отстроят');X.quest()}
 function tick(dt){T+=dt;const s=st();hatchStep(dt);if(!S.isle){bandDrop();dogDrop();return}if((chk-=dt)<0){chk=.5;if(!s.p)arm();mend();ruinStep();if(s.mend===1&&fromC()<45&&calm()){s.mend=2;X.save();X.banner('Старый Сольвик');say('Кари: «Дома подлатали, князь. Днём работаем здесь, у горна и в поле, а ночуем за вашей стеной».')}}if(!s.p)return;
  if(s.p>=1&&s.p<=3&&!D&&!loading&&(s.p>1||far(...s.dog)<160)){const h=hero.position;if(s.p===1&&!s.free)dogMake(s.dog[0],s.dog[1],rnd(0,6),'lie');else{const a=hero.rotation.y+PI;dogMake(h.x+sin(a)*3,h.z+cos(a)*3,hero.rotation.y,'stand')}}
  if(s.p===4&&!D&&!loading&&!s.dg&&fromC()<60){const [hx,hz]=cell();dogMake(hx+2.6,hz+1.6,1,'lie')}
  dogStep(dt);fire(dt);voteStep(dt);
  if(s.p===2){s.t2=(s.t2||0)+dt;if(!s.alarm&&(s.t2>5||fromC()<140))alarm();if(s.alarm&&fromC()<105)arrive()}
  if(s.p===3){call();if(!band.length&&!(s.kl&&s.kl.length>=BAND.length))bandUp();let ch=0;for(const b of band){logStep(b);if(b.z.dead&&!(s.kl||[]).includes(b.i)){(s.kl=s.kl||[]).push(b.i);ch=1}}if(ch){X.save();X.quest()}if((s.kl||[]).length>=BAND.length)clear()}
  if(s.p===4){if(s.out===0)comeOut();s.t4=(s.t4||0)+dt;if(s.t4>120&&fromC()>120&&!s.dg){s.dg=1;dogDrop();X.save()}}}
 // ---- what the line at the top says, and where the compass points
 function quest(){const s=st();if(!S.isle)return null;if(s.p===1){if(s.free)return null;const d=far(...s.dog);return d>40?{t:'<b>Найди Клыка</b><span>Пёс Арне убежал в лес</span>',at:s.dog}:{t:'<b>Найди Клыка</b><span>Он где-то рядом. Слушай лай</span>',at:null}}
  if(s.p===2)return s.alarm?{t:'<b>Сольвик горит!</b><span>Беги назад</span>',at:C()}:{t:'<b>Веди Клыка домой</b><span>В Сольвик</span>',at:C()};
  if(s.p===3){const n=BAND.length-(s.kl||[]).length,p=near(hero.position.x,hero.position.z);return{t:`<b>Отбей Сольвик</b><span>Мертвецов в деревне: ${n}</span>`,at:p?[p.x,p.z]:C()}}
  if(s.p===4&&(s.t4||0)<=14)return{t:'<b>Сольвик отбит</b><span>Люди выходят из погреба</span>',at:cell()};if(s.p===4)return vote?{t:'<b>Голосование</b><span>Жители встают к кострам</span>',at:null}:{t:'<b>Сольвик разорён</b><span>Жители ждут твоего слова у колодца</span>',at:well()};return null}
 function acts(add){const s=st();if(s.p===1&&!s.free&&s.dog){const [x,z]=D?dpos():s.dog;add([x,z],2.6,'Освободить Клыка',free)}if(s.p===4&&(s.t4||0)>14&&!vote&&!S.talkOn)add(well(),5,'Говорить с жителями',ask)}
 return{tick,quest,acts,pick,get busy(){const p=st().p;return p>=1&&p<=3},hide:()=>{const p=st().p;return p===2||p===3},get p(){return st().p},get dog(){return D},clear:()=>{bandDrop();dogDrop();pyres(false);vote=null;hatchDrop();cry=0},cell}}
