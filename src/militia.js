// ===== the people of Solvik in a siege of the castle: the branch "castle" of the sack (ruin.js). In a raid of the campaign the men and women who live in the king's
// outer yard (burg.js) take spears and axes from the armoury, in their own clothes. Spears are thrown from the top of the outer wall over the gate the dead come to,
// axes wait behind that gate for those who get in; when a gate is lost they fall back to the king's own. One who is struck down is carried away and stands again
// when the wave is over. The children and Tora are in the cellar. Never in the game of the castle alone.
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
import {PEOPLE} from './folk.js';
import {foley} from './foley.js';
import {weapon,pose,holdWeapon,makeFlight} from './arms.js';
import {HIDE,HALF} from './burg.js';
import {N} from './rampart.js';
import {way} from './guide.js';
const {sin,cos,hypot,atan2,min,max,random,PI}=Math,wrap=a=>atan2(sin(a),cos(a));
const SIDE=['северным','восточным','южным','западным'];
export function makeMilitia(X){const {S,scene,troops}=X,fly=makeFlight(scene);let list=[],live=false,wave=-1,sides0=0,told=0;const v1=new THREE.Vector3();
 const want=()=>{const s=S.sack||{};return !!X.raid()&&!S.isle&&s.choice==='castle'&&!!s.moved};
 const gone=id=>{const f=S.folk||{};return id==='gunnar'||(f.gone||[]).includes(id)||(f.dead||[]).includes(id)};
 const foe=(x,z,r)=>{let b=null,bd=r;for(const q of X.zombies){if(q.dead)continue;const p=q.g.position,d=hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=q}}return b};
 // his place: spears on the wall to the left and right of the gate, axes in the yard behind it. n: his number among those of this side
 function post(z,s,n){const sp=z.wpn==='spear',u=(n%2?1:-1)*(sp?2.2+floor2(n)*2.6:1.5+floor2(n)*1.7),v=sp?HALF+.9:HALF-7-floor2(n)*1.2,[x,q]=X.toW(s,u,v);z.side=s;z.hx=x;z.hz=q;z.up=sp}
 const floor2=n=>n>>1;
 function spread(){const L=X.sides(),k={};for(const z of list){const kind=z.wpn,c=k[kind]=(k[kind]||0),s=L[c%L.length];post(z,s,Math.floor(c/L.length));k[kind]++}/* only those below can be reached by the dead */for(const z of list){const i=troops.indexOf(z.m);if(z.up&&i>=0)troops.splice(i,1);if(!z.up&&i<0)troops.push(z.m)}sides0=L.length}
 // ---- on foot from the armoury to his place: round the houses, for a spear up the stair and along the walk. The sides of a raid and those of the wall are counted differently
 const RS=[2,1,0,3];
 function stair(s,x,q){const R=X.plan(),i=RS[s],[nx,nz]=N[i],T=R.parts.filter(p=>p.k==='half'&&p.side===i&&p.stairs).map(p=>R.steps(p)).sort((a,b)=>hypot(a[a.length-1].x-x,a[a.length-1].z-q)-hypot(b[b.length-1].x-x,b[b.length-1].z-q))[0];if(!T)return null;const f=T[0],e=T[T.length-1],l=hypot(e.x-f.x,e.z-f.z),ux=(e.x-f.x)/l,uz=(e.z-f.z)/l;return[[f.x-ux*1.8,f.z-uz*1.8],[f.x,f.z],[e.x,e.z],[e.x+nx*2.05,e.z+nz*2.05]]}
 const lane=(s,x,q)=>{const [nx,nz]=N[RS[s]],d=HALF-1.1-(x*nx+q*nz);return[x+nx*d,q+nz*d]};
 function route(z){const p=z.g.position;let a=[p.x,p.z];const P=[a];if(z.on!==undefined){const t=stair(z.on,p.x,p.z);if(!t)return null;P.push(lane(z.on,p.x,p.z),...t.reverse());a=t[3]}const t=z.up?stair(z.side,z.hx,z.hz):null,b=t?t[0]:[z.hx,z.hz],w=way({x:a[0],z:a[1]},{x:b[0],z:b[1]},X.free,1.2);if(!w||z.up&&!t)return null;P.push(...w.slice(1));if(t)P.push(...t.slice(1),lane(z.side,z.hx,z.hz),[z.hx,z.hz]);return{P,i:1}}
 function go(z,dt){const p=z.g.position,t=z.P.P[z.P.i],dx=t[0]-p.x,dz=t[1]-p.z,d=hypot(dx,dz),k=min(d,4.8*dt);if(d>.05){z.g.rotation.y+=wrap(atan2(dx,dz)-z.g.rotation.y)*min(1,dt*8);p.x+=dx/d*k;p.z+=dz/d*k}p.y+=(max(X.GY(p.x,p.z),X.deck(p.x,p.z,p.y+.7))-p.y)*min(1,dt*14);if(d<.25&&++z.P.i>=z.P.P.length){z.P=null;z.on=z.up?z.side:undefined}}
 // at a changed post he walks to it; where no way is found, he is there at once
 function send(z){z.P=route(z);if(!z.P){z.g.position.set(z.hx,0,z.hz);z.g.position.y=Y(z);z.on=z.up?z.side:undefined}}
 const Y=z=>z.up?X.top(z.side,z.g.position):X.GY(z.g.position.x,z.g.position.z);
 function up(){const L=PEOPLE.filter(p=>!gone(p.id)&&!HIDE.includes(p.id)).slice(0,12);L.forEach((p,i)=>{const z=zombieModel('p_'+p.id,null,false),w=i%2?'axe':'spear',o=weapon(w);z.g.scale.setScalar(p.s||1);scene.add(z.g);scene.add(o);
   /* m: how the dead see him, one of the troops */const hp=(w==='axe'?190:120)*(1+.12*(X.raid()||1)),m={unit:true,folk:1,x:0,z:0,hp,max:hp,side:0,run:0,aim:0,t:0,ry:0,fall:0,cd:0};Object.assign(z,{p,wpn:w,wm:o,m,cd:1+random()*2,hit:0,u:-1,downT:0});list.push(z)});
  /* they have just taken their arms: from the door of the armoury each goes to his place */spread();const [ax,az]=X.arms();list.forEach((z,i)=>{const x=ax+1+(i%3)*1.1,q=az+(floor2(i)-2.5)*1.1;z.g.position.set(x,X.GY(x,q),q);z.g.rotation.y=PI/2;z.send=.4+i*.35});live=true;wave=S.wave;told=0;setTimeout(()=>{if(live&&want())X.say('Торстейн: «Оружие разобрали, король. Копья на стену, топоры к воротам!».')},3500)}
 function down(){for(const z of list){scene.remove(z.g);scene.remove(z.wm);z.own.forEach(m=>m.dispose());const i=troops.indexOf(z.m);if(i>=0)troops.splice(i,1)}list=[];fly.clear();live=false}
 function walk(z,x,q,v,dt){const p=z.g.position,dx=x-p.x,dz=q-p.z,d=hypot(dx,dz);if(d<.12)return true;const a=atan2(dx,dz),k=min(d,v*dt);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*8);let nx=p.x+dx/d*k,nz=p.z+dz/d*k;if(!z.up&&X.blocked(nx,nz)&&!X.blocked(p.x,p.z)){if(!X.blocked(p.x,nz))nx=p.x;else if(!X.blocked(nx,p.z))nz=p.z;else{const e=a+(z.side%2?1.2:-1.2);nx=p.x+sin(e)*k;nz=p.z+cos(e)*k;if(X.blocked(nx,nz)){nx=p.x;nz=p.z}}}p.x=nx;p.z=nz;return false}
 function step(dt){const w=want();if(w!==live){if(live)down();else up()}if(!live)return;
  const L=X.sides();if(L.length!==sides0){spread();list.forEach((z,i)=>z.send=.2+i*.3);if(L.length>1)X.banner(`Жители встают и за ${SIDE[L[L.length-1]]} воротами`)}
  /* the wave is over: the wounded stand again */if(S.wave!==wave||!S.active){wave=S.wave;for(const z of list)if(z.m.hp<=0&&z.downT>4){z.m.hp=z.m.max;z.m.fall=0;z.downT=0;z.g.visible=z.wm.visible=true;const [x,q]=X.toW(z.side,random()*6-3,HALF-20);z.P=null;if(!z.up)z.g.position.set(x,0,q);else if(z.on===undefined){z.g.position.set(z.hx,0,z.hz);z.on=z.side}}else if(!S.active)z.m.hp=min(z.m.max,z.m.hp+z.m.max*.06*dt)}
  for(const z of list){const p=z.g.position,m=z.m;
   if(m.hp<=0){/* struck down: he sinks on his knees, then he is carried to the cellar */if(!z.downT){z.u=-1;z.wm.visible=false;foley('groan',.35,1.3);if(!told||told<performance.now()){told=performance.now()+9000;X.banner(`${z.p.n} ${z.p.k==='folkw'?'ранена':'ранен'}, но жив${z.p.k==='folkw'?'а':''}`)}}z.downT+=dt;const k=min(1,z.downT/.6);z.cp={w:1,kneel:k,ax:[-.5*k,-.3*k],az:[-.2,.25],el:[-.6*k,-.9*k],tilt:.55*k,hx:.5*k,jaw:.3,y:0};if(z.downT>4)z.g.visible=false;if(z.g.visible)foeAnim(z,dt,{});m.x=p.x;m.z=p.z;continue}
   if(z.send>0&&(z.send-=dt)<=0){z.send=0;send(z)}if(z.P){if(z.wpn==='axe'&&foe(p.x,p.z,7)){z.P=null;continue}go(z,dt);z.cp=z.wpn==='axe'?pose.axe():pose.spear();m.x=p.x;m.z=p.z;m.ry=z.g.rotation.y;m.run=1;m.side=z.side;foeAnim(z,dt,{});holdWeapon(z,z.wm,z.wpn);continue}
   z.cd-=dt;let still=true,run=0;const g=z.wpn==='axe';
   if(z.u>=0){/* a blow or a throw goes on */const was=z.u;z.u+=dt/(g?.8:1.15);const e=z.to;if(e&&!e.dead){const q=e.g.position;z.g.rotation.y+=wrap(atan2(q.x-p.x,q.z-p.z)-z.g.rotation.y)*min(1,dt*9)}
     if(was<.5&&z.u>=.5&&e){const q=e.g.position;if(g){if(!e.dead&&hypot(q.x-p.x,q.z-p.z)<2.1+.4*e.g.scale.x){X.hit(e,30);foley('chop',.5*X.near(p),1)}}else{v1.copy(z.wm.position);fly.throw_(v1,new THREE.Vector3(q.x,q.y+.75*e.g.scale.x,q.z),{hit:b=>{const c=e.g.position;if(!e.dead&&hypot(c.x-b.x,c.z-b.z)<2.4)X.hit(e,34)}});foley('swing',.35*X.near(p),.9);z.wm.visible=false}}
     z.cp=g?pose.chop(min(1,z.u)):pose.cast(min(1,z.u));if(z.u>=1){z.u=-1;z.wm.visible=true}}
   else{const e=g?foe(p.x,p.z,11):foe(p.x,p.z,30),d=e?hypot(e.g.position.x-p.x,e.g.position.z-p.z):1e9,r=1.35+.45*(e?e.g.scale.x:1);
     if(g&&e&&d>r&&hypot(e.g.position.x-z.hx,e.g.position.z-z.hz)<13&&m.hp>m.max*.3){still=walk(z,e.g.position.x,e.g.position.z,3.1,dt);run=1}
     else if(g&&(!e||d>r)){/* badly hurt he keeps behind the others */const b=m.hp<m.max*.3?7:0,[bx,bz]=b?X.toW(z.side,(z.hx+z.hz)%3,HALF-7-b):[z.hx,z.hz];still=walk(z,bx,bz,2.4,dt)}
     else if(!g)still=walk(z,z.hx,z.hz,1.8,dt);
     if(still){const a=e?atan2(e.g.position.x-p.x,e.g.position.z-p.z):X.out(z.side);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*4)}
     z.cp=g?pose.axe():pose.spear();if(e&&z.cd<=0&&(g?d<=r+.15:still&&d>2)){z.u=0;z.to=e;z.cd=g?1.3+random()*.5:2.4+random()*1.6}}
   /* nobody stands in another */for(const o of list)if(o!==z&&o.m.hp>0&&o.up===z.up){const q=o.g.position,dx=p.x-q.x,dz=p.z-q.z,l=hypot(dx,dz);if(l<.8&&l>.01){p.x+=dx/l*(.8-l)*.5*min(1,dt*6);p.z+=dz/l*(.8-l)*.5*min(1,dt*6)}}
   const y=Y(z);p.y+=(y-p.y)*min(1,dt*12);m.x=p.x;m.z=p.z;m.ry=z.g.rotation.y;m.run=run;m.side=z.side;foeAnim(z,dt,{});holdWeapon(z,z.wm,z.wpn)}
  fly.step(dt)}
 return{step,get list(){return list.filter(z=>z.g.visible)},get all(){return list},clear:()=>{if(live)down()}}}
