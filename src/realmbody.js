// ===== «Два королевства»: the bodies of those who live and fight in a match. The rules (realmrule.js) say where each of them stands, this file gives him a body and moves it.
// Warriors are the hired women of the castle defence (mercs.js: PUP), shooters and scouts are ninja (ninja.js), workers and masons are the villagers of the island (folk.js). Both kings have the same people: one's shields and pennants are blue, the other's red.
import * as THREE from 'three';
import {zombieModel,foeAnim,foeDead,womenMany} from './foes.js';
import {PEOPLE} from './folk.js';
import {makeMercs} from './mercs.js';
import {weapon,pose,holdWeapon} from './arms.js';
import {KIND,war} from './realmrule.js';
import {SIDE} from './realmyard.js';
const {hypot,atan2,sin,cos,min,max,random,PI,exp,abs}=Math,wrap=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+random()*(b-a),N0=()=>{};
const FOLKS=PEOPLE.filter(p=>p.id!=='tora'&&(p.s||1)>.9),WOMAN={axe:'m_axe',spear:'m_spear',shield:'m_shield'},TALL=.965,RED=[.75,.4,.4],NIN=u=>u.k==='bow'||u.k==='ninja';
// D: X (the game), G, wx, gy(x,z), uy(u), H, hurt(z,u) makes a strange body something a sword can strike, thing(k,side), snd, low, sees(u)
export function makeBodies(D){const {X}=D,{scene,hero,zombies,army}=X,all=new Map(),gone=[],T_={size:TALL,n:''};let pup=null,who=0,clock=0,flags=null,fineT=0,later=[];
 const PUP=()=>{if(!pup){const M=makeMercs({scene,troops:[],zombies:[],cam:X.cam,low:D.low,ROT:[0],YO:0,toW:()=>[0,0],toL:()=>[0,0],way:()=>[0,0],sides:()=>[0],hp:n=>n,dmg:()=>0,gy:(x,z)=>D.gy(x-D.wx(0),z-D.wx(0)),free:()=>false,near:N0,damage:N0,burst:N0,sfx:N0,shake:N0,push:N0,S:{active:false}});pup=M.PUP}return pup};
 // a small flag on the back of every warrior: whose she is must be seen from afar and from above
 const flagsOn=()=>{if(flags)return flags;const g=new THREE.BufferGeometry(),p=[],c=[],tri=(a,b,d,k)=>{p.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(...k)},quad=(a,b,d,e,k)=>{tri(a,b,d,k);tri(a,d,e,k)},wood=[.16,.1,.06];
  quad([-.018,1,0],[.018,1,0],[.018,2.5,0],[-.018,2.5,0],wood);quad([0,1,-.018],[0,1,.018],[0,2.5,.018],[0,2.5,-.018],wood);tri([0,2.44,0],[0,1.98,0],[.5,2.24,.05],[1,1,1]);tri([0,2.34,.006],[0,2.1,.006],[.2,2.23,.026],[2.2,1.9,1.1]);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  flags=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:2}),160);flags.frustumCulled=false;flags.count=0;flags.setColorAt(0,new THREE.Color());return flags};
 const O=new THREE.Object3D(),CO=SIDE.map(s=>new THREE.Color(s.c).multiplyScalar(.8));
 // ---- a body for one of them
 const model=(body,x,z,a,size)=>{const q=zombieModel(body,null,false);q.T=T_;q.g.scale.setScalar(size);q.type=q.tt=body;q.hp=q.max=1;q.kv=[0,0];q.hitCd=1;q.stun=q.slow=q.hit=0;q.dead=0;q.die=1;q.t=rnd(0,9);q.g.position.set(D.wx(x),D.gy(x,z),D.wx(z));q.g.rotation.y=a;scene.add(q.g);return q};
 // an enemy has to be found by the sword of the king, so his body stands among the foes of the game. He makes no sounds of the Horde, does not bleed and is not cut in pieces
 const foe=(u,body,size)=>{const q=X.foe('ghost',D.wx(u.x),D.wx(u.z),{now:1,keep:77,body});q.T={...q.T,size,soul:0,em:0,n:KIND[u.k].n};q.tt='gold';q.g.scale.setScalar(size);q.g.rotation.y=u.a;q.bar.visible=false;q.kvb=1;q.u=u;D.hurt(q,u);return q};
 function born(u){const own=!u.s,o={u,own,T:0,x:u.x,zz:u.z,a:u.a,t:rnd(0,9),sp:0,y:D.gy(u.x,u.z)};all.set(u.id,o);
  if(u.k==='ram'){o.cart=new THREE.Group();const c=D.thing('ramc',u.s),t=D.thing('ramt',u.s);o.trunk=t.g;t.g.position.y=1.5;o.cart.add(c.g,t.g);scene.add(o.cart);o.men=[-1,1].map(q=>{const m=model(q>0?'m_axe':'m_spear',u.x+q*.6,u.z,u.a,TALL);m.side=q;return m});if(!own)o.q=hollow(u,1.7)}
  else if(NIN(u)){o.kick=0;o.fall=0;o.o={id:u.id};if(!own){o.o.tint=RED;o.q=hollow(u,1.05)}}
  else if(WOMAN[u.k]){o.z=own?model(WOMAN[u.k],u.x,u.z,u.a,TALL):foe(u,WOMAN[u.k],TALL);if(!own)o.q=o.z;o.m=PUP().make(u.k,o.z,D.wx(u.x),D.wx(u.z),u.a,own?0x24508c:0x8a1a14)}
  else{const P=FOLKS[who++%FOLKS.length],s=(P.s||1)*1.06;o.z=own?model('p_'+P.id,u.x,u.z,u.a,s):foe(u,'p_'+P.id,s);if(!own){o.q=o.z;o.z.own[1].color.setHex(0xffb8a8)}}
  return o}
 // a place where he can be struck, without a picture of its own
 const hollow=(u,size)=>{const q=foe(u,undefined,size);q.hollow=1;return q};
 const unfoe=q=>{const i=zombies.indexOf(q);if(i>=0)zombies.splice(i,1)},wipe=q=>{scene.remove(q.g);q.own.forEach(m=>m.dispose())};
 function free(o){if(o.m)PUP().gone(o.m);for(const q of[o.w,o.ld])if(q)scene.remove(q);if(o.q){unfoe(o.q);wipe(o.q)}if(o.z&&o.z!==o.q)wipe(o.z);if(o.men)for(const m of o.men){if(m.dr)PUP().gone(m.dr);wipe(m)}if(o.cart)scene.remove(o.cart)}
 function die(id){const o=all.get(id);if(!o)return;all.delete(id);o.T=0;if(o.q){unfoe(o.q);o.q.hell=null;if(o.q.hollow){wipe(o.q);o.q=null}}for(const q of[o.w,o.ld])if(q)q.visible=false;if(o.z){o.z.hit=0;o.z.own[0].emissive.setHex(0);o.z.cp=null}gone.push(o);return o}
 // ---- every frame
 function step(dt){clock+=dt;{let n=0;for(const o of all.values())if(o.m&&o.seen)n++;womenMany(n>4)}const h=hero.position,lo=D.low(),F=lo?2:6;for(let i=later.length-1;i>=0;i--)if((later[i].t-=dt)<=0)later.splice(i,1)[0].f();
  /* hair and cloth that move are for the nearest few */if((fineT-=dt)<=0){fineT=.4;const L=[];for(const o of all.values())if(o.m){o.fine=0;if(o.d<22)L.push(o)}L.sort((a,b)=>a.d-b.d).slice(0,F).forEach(o=>o.fine=23)}
  let n=0;const fl=flagsOn();if(!fl.parent)scene.add(fl);army.begin();
  for(const o of all.values()){move(o,dt);if(o.vis&&war(o.u)&&o.u.k!=='ninja'&&o.u.k!=='ram'&&o.d<170&&n<160){O.position.set(D.wx(o.x)-sin(o.a)*.17,o.y,D.wx(o.zz)-cos(o.a)*.17);O.rotation.set(0,o.a+.5,0);O.scale.setScalar(1);O.updateMatrix();fl.setMatrixAt(n,O.matrix);fl.setColorAt(n++,CO[o.u.s])}}
  for(let i=gone.length-1;i>=0;i--){const o=gone[i];o.T+=dt;if(rot(o,dt)){free(o);gone.splice(i,1)}}
  army.end();fl.count=n;fl.instanceMatrix.needsUpdate=true;if(fl.instanceColor)fl.instanceColor.needsUpdate=true;if(pup)pup.tick(dt)}
 function move(o,dt){const u=o.u,k=1-exp(-dt*9),x0=o.x,z0=o.zz;o.x+=(u.x-o.x)*k;o.zz+=(u.z-o.zz)*k;o.a+=wrap(u.a-o.a)*min(1,dt*9);{const y=D.uy(u);o.y=!u.up&&o.y<y+.05?y:o.y+(y-o.y)*k}o.sp+=(hypot(o.x-x0,o.zz-z0)/max(dt,.004)-o.sp)*min(1,dt*10);
  const X_=D.wx(o.x),Z_=D.wx(o.zz),d=o.d=hypot(X_-hero.position.x,Z_-hero.position.z),f=D.G().st.t-(u.f??-9)<.35,v=o.vis=d<(o.own?300:280)&&(o.own||D.sees(u,d));if(o.hitT>0)o.hitT-=dt;
  if(o.q){const q=o.q;q.hp=max(1,u.hp);q.max=u.max;q.bar.visible=false;q.hit-=dt;q.fy=o.y;if(q.hollow){q.g.position.set(X_,o.y,Z_);q.b.M=null}q.g.visible=v}
  if(NIN(u)){o.t+=dt*(u.v>1?6:1);o.kick=max(0,o.kick-dt*6);if(v)army.put(X_,o.y,Z_,o.a,o.t,u.v>1?1:0,f||o.aimT>0,0,1.12,0,o.kick,o,o.o);if(o.aimT>0)o.aimT-=dt;return}
  if(o.cart)return ram(o,v,d,f,dt);
  const z=o.z;z.g.visible=v;if(!v&&!o.m){for(const q of[o.w,o.ld])if(q)q.visible=false;return}
  if(o.m){/* a woman of the squad */if(!v){o.m.vis_=false;if(o.seen!==0){o.seen=0;for(const q of o.m.all)q.visible=false;for(const q of[o.m.hair,o.m.gear])if(q)q===o.m.hair?q.step(dt,o.z.b,999):q.step(dt,999)}return}o.seen=1;z.own[0].emissive.setHex(z.hit>0?0x4a0f0c:0);const strike=o.blow;o.blow=0;if((o.foeT=(o.foeT||0)-dt)<=0)o.foe=null;PUP().step(o.m,dt,{x:X_,z:Z_,ry:o.a,v:o.sp,hp:u.hp/u.max,foe:o.foe,hit:!!strike,near:strike===2,fine:o.fine||0,see:D.low()?42:75},d);if(u.up)z.g.position.y=o.y;return}
  // workers and masons
  z.g.position.set(X_,o.y,Z_);z.g.rotation.y=o.a;if(!o.own)z.own[0].emissive.setHex(z.hit>0?0x4a0f0c:0);const work=u.w==='work'&&!(u.fear>0);z.cp=work?pose.chop((D.G().st.t*.9+u.id*.37)%1):null;if(work){if(!o.w){o.w=weapon('axe');scene.add(o.w)}o.w.visible=d<80}else if(o.w)o.w.visible=false;foeAnim(z,dt,{hit:false,at:null});if(work&&d<80)holdWeapon(z,o.w,'axe');
  const ld=u.load?{w:'logs',s:'block',g:'sack'}[u.has]:'';if(ld!==(o.lk||'')){if(o.ld)scene.remove(o.ld);o.lk=ld;o.ld=ld?D.thing(ld,u.s).g:null;if(o.ld)scene.add(o.ld)}if(o.ld){o.ld.visible=d<110;o.ld.position.set(X_-sin(o.a)*.32,o.y+1.42,Z_-cos(o.a)*.32);o.ld.rotation.y=o.a}}
 // the ram: two women push it, the trunk swings on its chains
 function ram(o,v,d,f,dt){const u=o.u,c=o.cart,X_=D.wx(o.x),Z_=D.wx(o.zz);c.visible=v;for(const m of o.men)m.g.visible=v;if(!v)return;c.position.set(X_,o.y,Z_);c.rotation.y=o.a;o.t+=dt*o.sp;c.rotation.z=.012*sin(o.t*3.1);const T=KIND.ram.cd,q=f?1-max(0,min(1,u.cd/T)):-1;/* it strikes at the moment when the count begins anew */const s=q<0?0:q<.12?1-q/.12*.6:q<.4?.4-(q-.12)/.28*.4:-(1-cos((q-.4)/.6*PI))*.5;o.sw=(o.sw||0)+(s-(o.sw||0))*min(1,dt*(s>.3?30:7));o.trunk.position.z=o.sw*.95;o.trunk.position.y=1.5+.12*abs(o.sw);
  for(const m of o.men){const x=m.side*.62,z=-2.45,X1=X_+x*cos(o.a)+z*sin(o.a),Z1=Z_-x*sin(o.a)+z*cos(o.a);m.g.position.set(X1,D.gy(X1-D.wx(0),Z1-D.wx(0)),Z1);m.g.rotation.y=o.a;m.cp={w:1,ax:[-1.3,-1.3],az:[-.08,.08],el:[-.5,-.5],tilt:.3,hx:-.25};if(d<90||(m.k_=(m.k_||0)+1)%3===0){foeAnim(m,dt,{hit:false,at:null});PUP().dress(m,dt,d)}}}
 // ---- those who have fallen
 function rot(o,dt){const d=hypot(D.wx(o.x)-hero.position.x,D.wx(o.zz)-hero.position.z);if(NIN(o.u)){if(o.vis)army.put(D.wx(o.x),o.y-max(0,o.T-3)*.4,D.wx(o.zz),o.a,o.t,0,false,min(1,o.T*1.6),1.12,0,0,o,o.o);return o.T>4}
  if(o.cart){if(!o.brk){o.brk=1;o.ry=o.cart.rotation.y}const k=min(1,o.T*1.4);o.cart.rotation.z=.5*k*k;o.cart.position.y=o.y-.25*k-max(0,o.T-5)*.6;o.trunk.position.y=1.5-.9*k;for(const m of o.men){foeDead(m,dt);PUP().dress(m,dt,d)}return o.T>7.5}
  if(o.m)PUP().dead(o.m,dt,d);return foeDead(o.z,dt)}
 // ---- what the picture of a blow needs
 const at=id=>{const o=all.get(id);if(!o)return null;return V(D.wx(o.x),o.y+(o.cart?1.5:1.3),D.wx(o.zz))};
 return{born,die,step,at,get:id=>all.get(id),all,
  // she strikes: b is where the blow goes; far: she throws or shoots. wait: after how long what she throws has left her hand
  blow(id,b,far,f){const o=all.get(id);if(!o)return;if(o.m){o.blow=far?1:2;o.foe=[b.x,b.y,b.z];o.foeT=1.7;if(far){later.push({t:.4,f});return}}else if(NIN(o.u)){o.kick=1;o.aimT=.6}f()},
  get list(){const L=[];for(const o of all.values())if(o.own){if(o.z&&o.z.g.visible)L.push(o.z);if(o.men&&o.vis)L.push(...o.men)}else if(o.men&&o.vis)L.push(...o.men);for(const o of gone){if(o.z&&o.z.g.visible)L.push(o.z);if(o.men&&o.vis)L.push(...o.men)}return L},
  clear(){womenMany(false);for(const o of[...all.values(),...gone])free(o);all.clear();gone.length=0;later=[];if(flags){scene.remove(flags);flags.count=0}army.begin();army.end()}}}
