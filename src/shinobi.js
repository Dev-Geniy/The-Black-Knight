// ===== the ninja: one of the king's own warriors, the third body he can go into after Liv and Olga. Castle defence only, not with friends over the net.
// He waits by the door of the barracks. R beside him: the king goes into him, the empty armour stays where it stood; R once more, or a fall, and the king is back in it.
// His way of fighting is his own: two short blades in a fast row of four, the fourth a turn that cuts all round; a step through the shadow that cuts
// whoever stands on the way; three stars at once; a cloud of smoke that blinds those near and makes the next blow from it heavy;
// and the breath of the blades (ki): kills fill it, and when it is full the Dance of blades goes from one foe to the next in slowed time.
// The body is drawn by ninja.js (a crowd of one), the blades in his hands here.
import * as THREE from 'three';
import {grip} from './ninja.js';
import {ninjaBlade,bladeStuff} from './ninjablade.js';
import {NINJA} from './arts.js';
import {ready} from './kinganim.js';
import {makeGuard} from './fighters.js';
const {sin,cos,abs,min,max,hypot,PI,atan2,random}=Math,mix_=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wr=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+random()*(b-a);
// ---- his numbers. One blow is DMG times the share of it in ROW; everything that makes the king's blow grow makes his grow (game.js, hit)
export const N={SPEED:1.25,DMG:62,
 // the row: [seconds, when it lands, share, reach, half the angle, the blow of the arena]. Out of the hip, down the slope, the heel, and the mill that cuts all round.
 // They are longer than the quick cuts that were here before and as much heavier: in a second he does what he did
 ROW:[[.42,.18,1.1,2.7,1.05,'iai'],[.46,.21,1.25,2.7,1.05,'kesa'],[.58,.37,1.3,2.8,1.1,'heel'],[.58,.29,1.95,3.2,PI,'mill']],KEEP:.55,
 // the first blow out of the smoke: he comes down on the helmet
 HELM:[.70,.42,1.4,3,1.1,'helm'],
 // the step through the shadow: how far, how wide its cut, its share; it takes the dashes of the king
 STEP:6.5,WIDE:1.1,SCUT:.9,
 // the stars: three in a fan, how far they fly, the share of each, the rest between
 STARS:3,FAN:.21,FAR:20,SSH:.42,SGAP:.75,
 // the smoke: how wide, how long the foes in it are blind, how long the next blow is heavy and how heavy, how long it takes again
 SMOKE:5.5,BLIND:2.6,VEIL:5,VEILK:2.5,SREST:18,
 // the breath of the blades: what a kill and a blow give, how many the dance reaches, how far, the share of a cut in the dance
 KILL:11,BLOW:1.5,DANCE:7,DFAR:15,DCUT:5,DGAP:.17};
// X: S, hero, scene, army (buildArmy, for twin), zombies, chest(z), hit(z,n,dir,by), buildKing(), makeKing(k), free(x,z), ground(x,z), post() [x,z,ry],
// king, rig: the skeleton of the king, which shows the blows of the arena while he is in the ninja, offer(z,n): the last blow on a great one may become a scene, cut(z,v): the mark of a blade,
// can() he may go into him now, sfx(k,v,p,r), puff(p,c,s,o), flash(p,i,c), sparks(p,n,c), slow(t), shake(v), banner(t), touch
export function makeShinobi(X){const {S,hero}=X;let film=null,capE=null,broke=0,seen=0,kin=null,blades=null,hold=null,husk=null,on=false,me={},bones=null,ps=null,mix=0,keep=null,cut=0,cs=1,row=0,rowT=0,next=false,busy=0,spin=0,veil=0,smokeT=0,starT=0,ki=0,dance=null,tip=0,hand=[0,0];
 const M=new THREE.Matrix4(),L=new THREE.Matrix4(),v=V(),w=V();
 const good=z=>!z.dead&&!z.hide&&!z.cine&&!(z.born<1)&&z.g.visible;
 function build(){if(kin)return;kin=X.army.twin(X.scene,2);const g=new THREE.Group();X.scene.add(g);
   const bl=ninjaBlade(.60),st=bladeStuff();blades=[0,1].map(()=>{const o=new THREE.InstancedMesh(bl,st,2);o.frustumCulled=false;o.castShadow=true;o.count=0;g.add(o);return o});hold=[0,1].map(grip)}
 // ---- what the skeleton of the king does for him now: a blow of the arena, from one part of it to another in so many seconds
 const act_=(n,T,a=0,b=1)=>{const s=NINJA[n];if(!s.f)ready(s);ps={s,T,a,b,t:0}};
 // ---- the empty armour of the king, standing where he left it
 function mkHusk(){if(husk)return husk;const g=new THREE.Group();g.scale.setScalar(1.2);const k=X.buildKing();g.add(k.g);const r=X.makeKing(k);k.eyes.set(0,0);k.back.visible=false;X.scene.add(g);g.visible=false;
   husk={g,k,r,f:{amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:1,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0}};return husk}
 const near=()=>{if(!X.can())return false;const p=X.post(),h=hero.position;return hypot(p[0]-h.x,p[1]-h.z)<2.4};
 function into(){if(on||!near())return false;build();const h=mkHusk(),p=hero.position,q=X.post();h.g.position.copy(p);h.g.rotation.y=hero.rotation.y;h.g.visible=true;h.k.resetCloth&&h.k.resetCloth();
   X.puff(p,0x140c10,1.1,.6);X.flash(V(p.x,p.y+1.3,p.z),12,0xff6a30);hero.position.set(q[0],X.ground(q[0],q[1]),q[1]);hero.rotation.y=q[2];on=true;S.she=3;row=0;cut=0;busy=0;veil=0;dance=null;S.ct=null;
   X.sfx('rune',.3,1.25,.08);X.shake(.15);if(!tip++)X.banner(X.touch?'Ты в теле ниндзя. Удар: клинки, рывок: шаг тени, бросок: звёзды, ☁ дым, ⚔ танец клинков, ⇄ обратно в доспехи':'Ты в теле ниндзя. [ЛКМ] клинки, [Shift] шаг тени, [1–3] звёзды, [F] дым, [E] танец клинков, [R] обратно в доспехи');return true}
 function out(quiet){if(!on)return false;const h=husk,p=hero.position;on=false;S.she=0;dance=null;veil=0;X.puff(p,0x140c10,1,.55);if(h){hero.position.copy(h.g.position);hero.rotation.y=h.g.rotation.y;h.g.visible=false}S.ct=null;if(!quiet){X.sfx('rune',.26,.7,.08);X.flash(V(hero.position.x,hero.position.y+1.3,hero.position.z),10,0xff6a30)}return true}
 // ---- whom a blow reaches: everyone in front within reach, or all round
 function reach(R,arc,mul,by){const h=hero.position,yaw=hero.rotation.y;let n=0;for(const z of X.zombies){if(!good(z))continue;const q=z.g.position,dx=q.x-h.x,dz=q.z-h.z,d=hypot(dx,dz);if(d>R*max(1,z.g.scale.x*.8)||abs(q.y-h.y)>2.2)continue;if(arc<PI&&abs(wr(atan2(dx,dz)-yaw))>arc)continue;land(z,mul,v.set(dx,0,dz).normalize(),by,n);n++}return n}
 function land(z,mul,d,by='gun',n=0){const k=veil>0?N.VEILK:1;if(veil>0){veil=0;X.flash(X.chest(z),10,0x8a5aff);X.sfx('clang',.3,.6,.05)}if(by==='gun'&&n<2&&me.v)X.cut(z,me.v);/* the heel throws him off his feet */const heel=me.R&&me.R[5]==='heel'&&busy>0&&!dance;if(X.hit(z,N.DMG*mul*k,d,by,heel))return;if(heel&&!z.dead&&z.type!=='boss')z.stun=max(z.stun||0,.7);X.sparks(X.chest(z),6,[2.2,.7,.4]);if(z.dead)gain(N.KILL);else gain(N.BLOW)}
 const gain=n=>{const was=ki;ki=min(100,ki+n);if(was<100&&ki>=100){X.sfx('rune',.3,1.6,.05);X.banner(X.touch?'Танец клинков готов':'Танец клинков готов: [E]')}};
 // nearest foe in front, for the turn of the body before a blow
 function face(){const h=hero.position;let b=null,bs=4.5;for(const z of X.zombies){if(!good(z))continue;const q=z.g.position,d=hypot(q.x-h.x,q.z-h.z);if(d<bs&&abs(wr(atan2(q.x-h.x,q.z-h.z)-hero.rotation.y))<1.3){bs=d;b=z}}if(b){const q=b.g.position;hero.rotation.y=atan2(q.x-h.x,q.z-h.z)}}
 function begin(){const R=me.R=veil>0?N.HELM:N.ROW[row];busy=R[0];cut=0;cs=row===3?2:row%2?0:1;me.hit=false;face();act_(R[5],R[0]);me.v=R[5]==='heel'?null:NINJA[R[5]].v;X.sfx('sword',.2,row===3?.55:rnd(.9,1.15),.06)}
 const A={N,get on(){return on},get ki(){return ki},get veil(){return veil},/* time until the smoke is ready again; the move itself is smoke() below, and a getter of the same name was hidden by it */get smokeLeft(){return max(0,smokeT)},near,into,out,
   press(){if(on)return out();return into()},
   strike(){if(!on||dance)return;if(busy>0){next=true;return}if(rowT<=0)row=0;begin()},
   // the step through the shadow: he is gone and is there, and those on the way are cut
   blink(dir){if(!on||dance)return;const h=hero.position;let l=N.STEP;for(;l>.5;l-=.5)if(X.free(h.x+sin(dir)*l,h.z+cos(dir)*l))break;const a=h.clone(),b=V(h.x+sin(dir)*l,0,h.z+cos(dir)*l);b.y=X.ground(b.x,b.z);
     X.puff(a,0x0c0a12,1,.6);let cut3=0;for(const z of X.zombies){if(!good(z))continue;const q=z.g.position;v.set(q.x-a.x,0,q.z-a.z);const t=cl((v.x*sin(dir)+v.z*cos(dir))/l);w.set(a.x+sin(dir)*l*t,0,a.z+cos(dir)*l*t);if(hypot(q.x-w.x,q.z-w.z)<N.WIDE*max(1,z.g.scale.x*.8)&&abs(q.y-a.y)<2.2){land(z,N.SCUT,v.set(sin(dir),0,cos(dir)));z.stun=max(z.stun||0,.35);cut3++}}if(cut3>=3&&X.award)X.award('shadow');
     h.copy(b);hero.rotation.y=dir;X.puff(b,0x0c0a12,.9,.55);X.sfx('sword',.22,.45,.1);X.shake(.08);cut=.01;cs=2;busy=.22;me.R=null;me.hit=true;act_('slip',.34,.30,.95)},
   // three stars in a fan; each stops in the first one it meets
   stars(){if(!on||dance||starT>0)return;starT=N.SGAP;if(!(busy>0))act_('fan',.52,.28,1);const h=hero.position,o=V(h.x,h.y+1.35,h.z);X.sfx('sword',.18,1.7,.05);for(let i=0;i<N.STARS;i++){const a=hero.rotation.y+(i-(N.STARS-1)/2)*N.FAN;let b=null,bt=N.FAR;for(const z of X.zombies){if(!good(z))continue;const c=X.chest(z);v.copy(c).sub(o);const t=v.x*sin(a)+v.z*cos(a);if(t<.3||t>bt)continue;if(hypot(v.x-sin(a)*t,v.z-cos(a)*t)<.55*max(1,z.g.scale.x)){bt=t;b=z}}
     const end=b?X.chest(b):V(o.x+sin(a)*N.FAR,o.y,o.z+cos(a)*N.FAR);X.star(o,end);if(b)land(b,N.SSH,v.set(sin(a),0,cos(a)),'star')}},
   // the cloud: those in it stand blind, and the next blow out of it is heavy
   smoke(){if(!on||dance)return;if(smokeT>0){X.beep();X.banner(`Дым будет готов через ${Math.ceil(smokeT)} с`);return}smokeT=N.SREST;veil=N.VEIL;const h=hero.position;for(let i=0;i<26;i++){const a=random()*6.283,r=random()*N.SMOKE*.8;X.puff(V(h.x+sin(a)*r,h.y+rnd(.1,1.4),h.z+cos(a)*r),0x2a2830,rnd(1.2,2.4),.55,4)}
     for(const z of X.zombies){if(!good(z)||z.type==='boss')continue;const q=z.g.position;if(hypot(q.x-h.x,q.z-h.z)<N.SMOKE)z.stun=max(z.stun||0,N.BLIND)}X.sfx('cannon',.18,1.6,.1)},
   // the dance of blades: from one to the next, the world slowed; he ends where the last one stood
   dance(){if(!on||dance)return;if(ki<100){X.beep();X.banner(`Танец клинков: дыхание ${Math.floor(ki)} из 100`);return}const h=hero.position,L=X.zombies.filter(z=>good(z)&&hypot(z.g.position.x-h.x,z.g.position.z-h.z)<N.DFAR).sort((a,b)=>a.g.position.distanceToSquared(h)-b.g.position.distanceToSquared(h)).slice(0,N.DANCE);
     if(!L.length){X.banner('Рядом некого рубить');return}ki=0;dance={L,i:0,t:0,n:0};film={t:0,out:-1,eye:null,side:1,n:0,L:L.length};cap('Танец клинков','');X.award&&X.award('dance');X.slow(1.6);X.sfx('rune',.34,.8,.08);X.shake(.2)},
   // the hands of the player every frame, in place of the sword. held: the button is down
   _p(dt,held){if(!on)return;if(S.down>0){out(true);return}starT-=dt;smokeT-=dt;veil=max(0,veil-dt);rowT-=dt;
     if(dance){dance.t-=dt;if(dance.t<=0){const z=dance.L[dance.i++];if(!z){dance=null;busy=0;if(film){film.out=0;cap('Танец клинков',film.n?`повержено: ${film.n}`:'')}return}if(good(z)){const q=z.g.position,a=atan2(q.x-hero.position.x,q.z-hero.position.z);X.puff(hero.position,0x0c0a12,.8,.5);hero.position.set(q.x-sin(a)*1.1,X.ground(q.x-sin(a)*1.1,q.z-cos(a)*1.1),q.z-cos(a)*1.1);hero.rotation.y=a;cut=.01;cs=dance.i%2;busy=N.DGAP;me.hit=true;{const n=['iai','kesa','mill'][dance.i%3];me.v=NINJA[n].v;act_(n,N.DGAP*2.1,.30,.92)}land(z,z.type==='boss'?N.DCUT*.4:N.DCUT,v.set(sin(a),0,cos(a)));if(film){film.side=-film.side;film.cut=performance.now();if(z.dead)film.n++}X.flash(X.chest(z),14,0xff3a2a);X.shake(.12)}dance.t=N.DGAP}}
     if(busy>0){const R=me.R||N.ROW[row],T=R[0];busy-=dt;cut=cl(1-busy/T);if(!me.hit&&cut*T>=R[1]&&!dance){me.hit=true;reach(R[3],R[4],R[2]);if(S.cine){busy=0;cut=0;next=false;return}if(row===3||R===N.HELM){X.shake(.12);X.sfx('sword',.25,.5,.05)}}
       if(busy<=0){cut=0;spin=0;if(!dance){rowT=N.KEEP;row=(row+1)%4;if(next||held){next=false;begin()}}}}else if(held&&!dance){if(rowT<=0)row=0;begin()}},
   // before the skeleton of the king is moved it is told what the ninja does, and after that the king has his own again
   pre(dt){if(!on)return;keep=[S.swing,S.slash];if(ps&&!S.cine){ps.t+=dt;const k=ps.t/ps.T;if(k>=1)ps=null;else{S.swing=ps.s;S.slash=max(.001,(1-ps.a-(ps.b-ps.a)*k)*ps.s.T)}}else if(S.cine)ps=null;const to=S.cine?S.cine.D.nin?1:0:ps?cl((1-ps.t/ps.T)/.22):0;mix+=(to-mix)*(1-Math.exp(-dt*(to>mix?30:14)));if(!(to>0)&&mix<.01)mix=0},
   post_(){if(keep){S.swing=keep[0];S.slash=keep[1];keep=null}},get act(){return ps?ps.s.n:''},get dancing(){return !!dance},get mix(){return mix},get row(){return row},
   // the picture: him at the hero (or at his post when nobody is in him), the empty armour, the blades
   frame(dt){try{draw(dt)}catch(e){if(!broke){broke=1;console.warn('ninja',e)}}},
   play(dt,held){try{act(dt,held)}catch(e){if(!broke){broke=1;console.warn('ninja',e)}}},
   _f(dt){const p=X.post(),show=on||!!p;if(!on&&!seen&&near()){seen=1;X.banner(X.touch?'Вселиться в ниндзя: кнопка ⇄':'Вселиться в ниндзя: [R]')}if(!show&&!husk)return;if(!kin){if(!p)return;build()}
     if(husk&&husk.g.visible){const h=husk;h.r.update({look:null,dt,speed:0,yaw:h.g.rotation.y,S:h.f,time:performance.now()/1000});h.k.head.rotation.x+=.22;h.g.updateMatrixWorld();h.k.wave(performance.now()/1000,0,dt,h.g.position.y);if(random()<dt*2){h.k.head.getWorldPosition(v);v.y+=.1;X.puff(v,0x2a2224,.16,.3)}}
     kin.begin();let k=0;if(on&&!bones&&X.king)bones=makeGuard({crowd:()=>kin},{g:hero,k:X.king,f:S,rig:X.rig,two:true});const put=(x,y,z,ry,run,o,id)=>{const r=kin.put(x,y,z,ry,0,run,false,0,1.12,0,0,id,o);if(r<0)return;blades.forEach((b,i)=>b.setMatrixAt(k,L.multiplyMatrices(kin.at(r,i?'haR':'haL',M),hold[i])));k++};
     if(on&&!(S.cine&&S.cine.hide)){const h=hero.position,K=X.king.g;put(h.x,h.y+(mix>0?K.position.y*1.12*mix:0),h.z,hero.rotation.y+(mix>0?K.rotation.y*mix:0),S.cine?0:cl((S.pace||0)/4.5),{rig:bones.rig,mix,blades:1,cut,cs,twist:cut>0&&cs<2?(cs?-1:1)*.35*sin(PI*cut):0,no:['gun','kat']},me)}
     else if(!on&&p&&!S.room&&!S.isle){put(p[0],X.ground(p[0],p[1]),p[1],p[2],0,{blades:.35,no:['gun','kat']},A)}
     kin.end();for(const b of blades){b.count=k;b.instanceMatrix.needsUpdate=true}},
   // the camera of the dance: close beside him after every cut, from the other side each time; at the end it steps back and up
   camera(cam){if(!film)return;const now=performance.now()/1000,dt=min(.05,now-(film.last||now));film.last=now;film.t+=dt;if(film.out>=0){film.out+=dt;if(film.out>1.2){film=null;cap('');return}}
     const h=hero.position,a=hero.rotation.y+film.side*(film.out>=0?.9:1.15),R=film.out>=0?mix_(2.6,5.2,min(1,film.out/1.2)):2.35,up=film.out>=0?mix_(1.4,2.8,min(1,film.out/1.2)):1.25,want=V(h.x+sin(a)*R,h.y+up,h.z+cos(a)*R);
     if(!film.eye)film.eye=want.clone();else film.eye.lerp(want,1-Math.exp(-dt*(film.out>=0?3:9)));cam.position.copy(film.eye);cam.lookAt(h.x,h.y+1.15,h.z)},
   reset(){film=null;ps=null;mix=0;cap('');if(on)out(true);ki=0;smokeT=starT=0;if(husk)husk.g.visible=false}};
const draw=A._f,act=A._p;
 // the words over the scene of the dance
 function cap(t,sub){if(!capE){if(typeof document==='undefined')return;const st=document.createElement('style');st.textContent='#ndance{position:fixed;left:0;right:0;top:14%;text-align:center;pointer-events:none;z-index:15;opacity:0;transition:opacity .3s}#ndance.on{opacity:1}#ndance b{display:block;font:400 clamp(36px,6vw,80px)/1 Forum,serif;color:#e8f0ff;letter-spacing:.05em;text-shadow:0 3px 0 #000,0 0 30px #3a6aff}#ndance small{display:block;margin-top:8px;font:400 clamp(15px,1.6vw,20px) Philosopher,serif;color:#e8dcc4;text-shadow:0 1px 3px #000}';document.head.appendChild(st);capE=document.createElement('div');capE.id='ndance';capE.innerHTML='<b></b><small></small>';document.body.appendChild(capE)}
   capE.firstChild.textContent=t;capE.lastChild.textContent=sub||'';capE.classList.toggle('on',!!t)}
 return A}
