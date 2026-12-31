// ===== the three sons of the Troll King. One fight, three trades, one head between them.
// Камнерук throws. A stone over his head is his weak moment: strike then and it falls on him.
// Бревнолом has the trunk under his arm. From the front it covers him; when he strikes past, it is stuck and his back is open.
// Мохобород mends and raises. He kneels for it; strike him down and a gourd bursts. Without gourds he is nobody's healer.
// They never strike all at once: one has the word (tok), the others take places round the hero. Now and then they do one thing together (PLAY), and then all of them are out of breath.
// Whoever is badly hurt is covered by a brother. Each death changes what the others do.
import * as THREE from 'three';
import {boulder,rockMat} from './rock.js';
import {foeAnim,boneAt,BONE,bring} from './foes.js';
import {MOVE,DEATH,under,LOGL,LOGR,sm,cl} from './brothers.js';
import {hide,shape,oak,oakMat} from './gianthide.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),{sin,cos,hypot,PI,min,max,abs,atan2}=Math,wrap=a=>atan2(sin(a),cos(a)),lerp=(a,b,k)=>a+(b-a)*k;
export const WHO={throw:{n:'Камнерук',s:3.55,r:1.3,hp:1.55,col:[.94,.97,1]},ram:{n:'Бревнолом',s:3.75,r:1.6,hp:1.85,col:[1,.97,.94]},lift:{n:'Мохобород',s:3.0,r:1.45,hp:1.5,col:[.97,1,.92]}};
// what is said once, when the hero has found it out himself
const HINT={drop:'Камень рухнул на Камнерука!',stuck:'Бревно застряло. Спина Бревнолома открыта!',burst:'Тыква лопнула! Без тыкв Мохобород не лечит'};
export function makeGiants(X){const {S,hero,scene,FX,fx,ISL}=X,H=(x,z)=>ISL.H(x,z),h=hero.position;
 let tok2=null,tokT2=0;let gs=[],on=false,dead=[],revived={},rocks=[],clouds=[],ended=false,log=null,tok=null,tokT=0,want=0,play=null,playT=9,met=0,vx=0,vz=0,lx=0,lz=0,now=0,raisedN=0,said={};
 const C0=()=>X.isleP('village'),D=(z,x=h.x,q=h.z)=>hypot(z.g.position.x-x,z.g.position.z-q),A=z=>atan2(h.x-z.g.position.x,h.z-z.g.position.z),alive=r=>gs.find(z=>z.role===r&&!z.dead),up=()=>S.down<=0&&!S.crow;
 const hint=k=>{if(said[k])return;said[k]=1;X.banner(HINT[k])};
 const hitKing=(n,x,q,upv=6,push=.24)=>{if(!X.kingUp()||S.dash>0||S.cine)return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.7);X.thud(.9,42);const f=atan2(h.x-x,h.z-q);S.vy=upv;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=f;S.dashHit=S.dashHit||new Set();return true};
 const vol=(x,q,r=70)=>cl(1.2-hypot(h.x-x,h.z-q)/r),few=()=>X.touch&&X.touch()?.5:1;
 const dust=(x,q,n,r,c=0x8a7a62,sz=1)=>{const y=H(x,q);n=max(2,n*few()|0);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(0,.4),k=r*rnd(.4,1.1);fx.push({o:X.puff(V(x+sin(a)*k,y+.4,q+cos(a)*k),i%3?c:0x6a5c48,rnd(.8,1.9)*sz,.45),t:rnd(.5,1.1),s:2.2,mat:1,v:V(sin(a)*2.4,rnd(.3,1.4),cos(a)*2.4)})}};
 const bits=(p,n,c,sp=5,s=.12)=>{n=max(2,n*few()|0);for(let i=0;i<n;i++)fx.push({o:X.puff(V(p.x+rnd(-.5,.5),p.y+rnd(0,.6),p.z+rnd(-.5,.5)),c[i%c.length],rnd(.5,1.4)*s,.95),t:rnd(.4,.9),s:.05,mat:1,v:V(rnd(-sp,sp)*.6,rnd(.4,1)*sp,rnd(-sp,sp)*.6)})};
 const quake=(x,q,r,n=14)=>{const p=V(x,H(x,q),q);S.shake=max(S.shake,cl(1.1-p.distanceTo(h)/50,0,.85));X.thud(1,30);X.sfx('cannon',.4*vol(x,q),.5,.1);dust(x,q,n,r);bits(V(x,p.y+.3,q),8,[0x5a4a3a,0x8a857a],6,.16);X.Z.wave(p,r*1.3,0xffa050,.45);if(r>=3.4)X.Z.crack(p,r*.95,{hot:.35})};
 // ---- marks on the ground: every blow is seen before it comes
 const discs=[],lanes=[];
 const disc=(x,q,r,T,kind='earth')=>{let m=discs.find(m=>!m.visible&&!m.busy);if(!m){m=X.Z.disc(3,0,0xff8a3a,kind);discs.push(m)}m.as(kind);m.position.set(x,H(x,q),q);m.scale.setScalar(r);m.T=T;m.t=T;m.material.opacity=1;m.visible=true;m.live=1;return m};
 const lane=(x,q,a,w,L,T,kind='earth')=>{let m=lanes.find(m=>!m.visible);if(!m){m=X.Z.lane(3,kind);lanes.push(m)}const ux=sin(a),uz=cos(a);m.lay(x+ux*L/2,q+uz*L/2,ux,uz,w,L).as(kind);m.T=T;m.t=T;m.material.opacity=1;return m};
 const inLane=(m,g=.45,hgt=2.2)=>{const l=m.L,x=h.x-l.x,y=h.z-l.z;return abs(x*l.ux+y*l.uz)<l.L/2+g&&abs(x*l.uz-y*l.ux)<l.w/2+g&&h.y-H(h.x,h.z)<hgt};
 const inDisc=(x,q,r,hgt=2.2)=>hypot(h.x-x,h.z-q)<r+.3&&h.y-H(h.x,h.z)<hgt;
 const free=z=>{if(z.m){for(const m of[].concat(z.m))m.visible=false;z.m=null}};

 // ---- the bodies
 const rockG=boulder(1,5),rockG2=boulder(1,11),rockM=rockMat();let logG=null,logM=null;
 function hill(){const c=C0();let best=null;for(let i=0;i<16;i++){const a=i/16*6.283,x=c[0]+sin(a)*62,q=c[1]+cos(a)*62,g=H(x,q);if(ISL.water(x,q)>g-.3)continue;const s=g-H(c[0],c[1]);if(!best||s>best.s)best={a,x,q,s}}return best||{a:0,x:c[0],q:c[1]+62}}
 function make(role,x,q,hp=1){const z=X.foe('giant',x,q,{now:1,keep:11}),R=WHO[role];z.g.scale.setScalar(R.s);z.T={...z.T,size:R.s,n:R.n};z.b.bare=1;z.role=role;z.max=Math.round(z.max*R.hp);z.hp=z.max*hp;z.st='walk';z.t=0;z.cd=rnd(.5,1.5);z.cp=null;z.rage=0;z.took=0;z.poi=0;z.kn=hp<1?9:0;z.bar.visible=false;z.own[1].color.setRGB(...R.col);z.lw=0;
  if(z.b.k.n==='giant'){shape(z,role);z.wear=hide(z,role,scene)}else z.gourds=role==='lift'?3:0;
  if(role==='throw'){const o=new THREE.Mesh(rockG,rockM);o.castShadow=true;o.visible=false;scene.add(o);z.stone=o}
  z.dying=dying;gs.push(z);return z}
 const strip=z=>{if(z.wear){z.wear.off();z.wear=null}if(z.stone){scene.remove(z.stone);z.stone=null}free(z)};
 function start(){if(on||ended)return;const g=hill(),c=C0();on=true;dead=[];revived={};raisedN=0;met=0;play=null;playT=7;tok=tok2=null;S.giantsOn=1;
  ['throw','ram','lift'].forEach((r,i)=>{const a=g.a+(i-1)*.25,d=62+(r==='throw'?10:0);make(r,c[0]+sin(a)*d,c[1]+cos(a)*d)});
  if(!logG){logG=oak(LOGL,LOGR);logM=oakMat()}log={m:new THREE.Mesh(logG,logM),z:alive('ram'),x:0,y:0,q:0,v:0};log.m.castShadow=log.m.receiveShadow=true;scene.add(log.m);log.z.log=log;
  X.sfx('roar',.8,.55);X.banner('Сыновья Тролля');X.talk('Князь! С холмов идут великаны, их трое. Это сыновья Тролля!','Камнерук бросает валуны, Бревнолом несёт бревно к стене, Мохобород лечит обоих и поднимает павших. Они прикрывают друг друга, князь: разделите их.')}
 function stop(){for(const z of gs)gone(z);for(const d of dead)if(d.z)gone(d.z);gs=[];dead=[];for(const m of discs)m.visible=false;for(const m of lanes)m.visible=false;for(const r of rocks)scene.remove(r.o);rocks=[];clouds=[];if(log){scene.remove(log.m);log=null}tok=tok2=play=null;on=false;S.giantsOn=0}
 function gone(z){strip(z);scene.remove(z.g);z.own.forEach(m=>m.dispose());const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1)}

 // ---- stones in the air. arc: high and slow, flat: struck by the trunk
 function hurl(from,tx,tq,o={}){const T=o.T||1.35,s=o.s||1,r=o.r||3,e=new THREE.Mesh(o.g||rockG,rockM);e.scale.setScalar(s);e.castShadow=true;e.position.copy(from);scene.add(e);const m=o.quiet?null:disc(tx,tq,r,T,'shadow');rocks.push({o:e,a:from.clone(),b:V(tx,H(tx,tq)+.35*s,tq),t:0,T,m,r,n:o.n||22,h:o.h??11,end:o.end,by:o.by});return rocks[rocks.length-1]}
 function rockStep(dt){for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];
   if(r.roll){r.t+=dt;const v=r.v*(1-.55*cl(r.t/r.T));r.x+=sin(r.a)*v*dt;r.q+=cos(r.a)*v*dt;const y=H(r.x,r.q);r.o.position.set(r.x,y+r.s*.82,r.q);r.o.rotateOnWorldAxis(V(cos(r.a),0,-sin(r.a)),v*dt/r.s);if(Math.random()<dt*22*few())dust(r.x,r.q,2,r.s*.8,0x8a7a62,.7);if((r.th=(r.th||0)-dt)<0){r.th=.16;X.thud(.5*vol(r.x,r.q,40),38)}if(!r.bit&&hypot(h.x-r.x,h.z-r.q)<r.s+.55&&h.y-y<r.s*1.5)r.bit=hitKing(42,r.x-sin(r.a)*2,r.q-cos(r.a)*2,8,.35);
    const end=r.t>=r.T||ISL.water(r.x,r.q)>y+.5;if(end){r.m.visible=false;scene.remove(r.o);rocks.splice(i,1);quake(r.x,r.q,2.6,10);bits(V(r.x,y+1,r.q),18,[0x8a857a,0x6a6660,0xa8a29a],7,.3)}continue}
   r.t+=dt;if(r.m)r.m.t=r.T-r.t;const k=min(1,r.t/r.T);r.o.position.lerpVectors(r.a,r.b,k);r.o.position.y+=sin(k*PI)*r.h;r.o.rotation.x+=dt*(r.h<3?14:4);r.o.rotation.z+=dt*3;if(r.h<3&&Math.random()<dt*50)fx.push({o:X.puff(r.o.position.clone(),0x9a9084,rnd(.3,.7),.5),t:.4,s:1,mat:1});
   if(k>=1){rocks.splice(i,1);if(r.m)r.m.visible=false;scene.remove(r.o);if(r.end){r.end(r);continue}
    if(r.spore){cloud(r.b.x,r.b.z,r.r);continue}quake(r.b.x,r.b.z,r.r,10);bits(r.b,10,[0x8a857a,0x6a6660],6,.22);if(inDisc(r.b.x,r.b.z,r.r,2.5))hitKing(r.n,r.b.x,r.b.z,7,.3)}}}
 // spores hang over the ground for a while and eat at whoever stands in them
 function cloud(x,q,r){clouds.push({x,q,r,t:0,T:4.2,b:0,m:disc(x,q,r,4.2,'earth')});X.sfx('wraith',.25*vol(x,q),1.5,.1);bits(V(x,H(x,q)+.3,q),14,[0x8aa030,0xc8d060,0x5a6a1c],5,.14)}
 function cloudStep(dt){for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];c.t+=dt;c.m.t=c.T*.5;if(Math.random()<dt*26*few()){const a=rnd(0,6.28),k=c.r*Math.sqrt(Math.random());fx.push({o:X.puff(V(c.x+sin(a)*k,H(c.x,c.q)+rnd(.2,1.8),c.q+cos(a)*k),i%2?0x7a8a2c:0xa4b04a,rnd(.7,1.5),.34),t:rnd(.7,1.4),s:.7,mat:1,v:V(rnd(-.4,.4),rnd(.1,.6),rnd(-.4,.4))})}
   if((c.b-=dt)<=0&&inDisc(c.x,c.q,c.r-.4,2)&&X.kingUp()&&S.dash<=0){c.b=.7;S.hp-=5*X.DF().d;X.hurt();bits(V(h.x,h.y+1.2,h.z),4,[0xa4c040],2,.1)}if(c.t>=c.T){c.m.visible=false;clouds.splice(i,1)}}}

 // ---- the trunk: in the hands (its place is told in the measure of the body), or on the ground
 const Y=V(0,1,0),qa=new THREE.Quaternion(),va=V();
 function logTo(z,L){const s=z.g.scale.x,a=z.g.rotation.y,c=cos(a),n=sin(a),p=z.g.position,m=log.m;m.position.set(p.x+(L.c[0]*c+L.c[2]*n)*s,p.y+L.c[1]*s,p.z+(-L.c[0]*n+L.c[2]*c)*s);va.set(L.d[0]*c+L.d[2]*n,L.d[1],-L.d[0]*n+L.d[2]*c).normalize();m.quaternion.setFromUnitVectors(Y,va)}
 const tip=(z,k=1)=>{const m=log.m;va.set(0,LOGL/2*k,0).applyQuaternion(m.quaternion);return V(m.position.x+va.x,m.position.y+va.y,m.position.z+va.z)};
 function logFree(){const m=log.m,z=log.z;if(z)z.log=null;log.z=null;va.set(0,1,0).applyQuaternion(m.quaternion);log.a=atan2(va.x,va.z);log.el=Math.asin(cl(va.y,-1,1));log.v=0;log.fall=1}
 function logLie(dt){if(!log||log.z)return;const m=log.m;if(log.fall){log.v-=16*dt;m.position.y+=log.v*dt;const x=m.position.x,q=m.position.z,ux=sin(log.a),uz=cos(log.a),e=LOGL*.4,ya=H(x+ux*e,q+uz*e),yb=H(x-ux*e,q-uz*e),y=(ya+yb)/2+LOGR,sl=atan2(ya-yb,2*e);log.el+=(sl-log.el)*min(1,dt*7);if(m.position.y<=y){m.position.y=y;if(log.v<-3){quake(x,q,1.8,8);log.v*=-.22}else log.v=0;if(abs(sl-log.el)<.02&&log.v<1&&log.v>-1)log.fall=0}va.set(ux*cos(log.el),sin(log.el),uz*cos(log.el));m.quaternion.setFromUnitVectors(Y,va)}}
 const grab=z=>{if(log&&!log.z){log.z=z;z.log=log;z.lw=0;z.lf={p:log.m.position.clone(),q:log.m.quaternion.clone(),t:.35};X.sfx('sword',.4,.6,.1)}};

 // ---- the pose of this moment. The trunk is carried under the arm unless a move takes it in both hands
 function pose(z,dt){const a=z.a,M=a&&MOVE[a.k];let cp=M?M.K(a.t,z):null,L=null,w=0;z.fin=min(1,(z.fin??1)+dt*5);
  if(M&&z.pc!==a){z.pc=a;z.fin=0;z.cf=z.cl}/* one move flows into the next */
  if(z.log){const u=under(z,now),m=M&&M.L?M.L(a.t,z):null,e=m?sm(a.t/.3)*(1-sm((a.t-(M.T-.35))/.35)):0;if(m){m.d=[lerp(u.d[0],m.d[0],e),lerp(u.d[1],m.d[1],e),lerp(u.d[2],m.d[2],e)];const l=1/(hypot(...m.d)||1);m.d=m.d.map(x=>x*l);m.c=m.c.map((x,i)=>lerp(u.c[i],x,e));m.b=m.b.map((x,i)=>lerp(u.b[i],x,e))}L=m||u;z.L=L;const hb=[L.b[0],L.b[1],L.b[2]];cp=cp||{w:0};cp.hold={a:L.a,b:hb,d:L.d,w:1};if(cp.w===undefined)cp.w=1;if(L.a&&e<1)cp.hold.a=L.a.map((x,i)=>x)}
  if(z.st==='die'&&z.log){}
  z.cp=cp;z.b.dt=dt;foeAnim(z,dt,{at:[h.x,h.y,h.z]});
  if(z.log){logTo(z,L);if(z.lf){z.lf.t-=dt;const k=sm(z.lf.t/.35);log.m.position.lerp(z.lf.p,k);log.m.quaternion.slerp(z.lf.q,k);if(z.lf.t<=0)z.lf=null}}
  if(z.stone){const v=M&&M.R&&a.t>M.hold[0]-.2&&a.t<M.hold[1]&&!a.lost;z.stone.visible=!!v;if(v){const r=M.R(a.t),s=z.g.scale.x,f=z.g.rotation.y,p=z.g.position;z.stone.position.set(p.x+(r[0]*cos(f)+r[2]*sin(f))*s,p.y+r[1]*s-(a.t<.62?(.62-a.t)*3:0),p.z+(-r[0]*sin(f)+r[2]*cos(f))*s);z.stone.scale.setScalar(1.12);z.stone.rotation.set(a.t*.4,f,0)}}
  const F=z.b.face;if(F){F[1]=lerp(F[1],1-z.hp/z.max,min(1,dt*3));F[2]=z.rage}
  // heavy feet: dust, a thud, the ground answers
  const g=z.b.go,ph=z.b.ph*2%1;if(g>.4&&z.ph0!==undefined&&ph<z.ph0-.5){const p=z.g.position,i=z.b.ph<.5?BONE.FTL:BONE.FTR;boneAt(z,i,va);const k=cl(1.15-D(z)/34);X.thud(.55*k*g,44);S.shake=max(S.shake,.2*k*g*(z.role==='ram'?1.35:1));if(D(z)<60)dust(va.x,va.z,3,.7,0x8a7a62,.55)}z.ph0=ph}

 // ---- the way: round trees, houses and each other, never into deep water or over the wall
 const pr=V();function can(z,x,q){const y=H(x,q),p=z.g.position;if(ISL.water(x,q)>y+.7)return false;const c=C0();if(hypot(x-c[0],q-c[1])<26.5&&hypot(p.x-c[0],p.z-c[1])>=26.5)return false;if((y-H(p.x,p.z))/max(.5,hypot(x-p.x,q-p.z))>1.5)return false;pr.set(x,y,q);X.push(pr,WHO[z.role].r*.8);return hypot(pr.x-x,pr.z-q)<.35}
 function walk(z,gx,gq,sp,dt,face){const p=z.g.position,dx=gx-p.x,dq=gq-p.z,d=hypot(dx,dq);let a=atan2(dx,dq),mv=d>.7;
  if(mv){if((z.wt2=(z.wt2||0)-dt)<=0){z.wt2=.18;z.side=0;const s0=z.sd0||1;for(const o of[0,.45,-.45,.95,-.95,1.5,-1.5,2.2,-2.2]){const b=a+o*s0;if(can(z,p.x+sin(b)*2.6,p.z+cos(b)*2.6)){z.side=o*s0;if(o)z.sd0=o*s0>0?1:-1;break}}}a+=z.side;const v=min(d*2,sp);z.vv=(z.vv||0)+(v-(z.vv||0))*min(1,dt*3);p.x+=sin(a)*z.vv*dt;p.z+=cos(a)*z.vv*dt}else z.vv=0;
  apart(z,dt);turn(z,face!==undefined?face:mv?a:A(z),dt,2.6);return d}
 function apart(z,dt){const p=z.g.position,r=WHO[z.role].r;for(const o of gs)if(o!==z&&!o.dead){const b=o.g.position,x=p.x-b.x,q=p.z-b.z,l=hypot(x,q)||.01,m=(r+WHO[o.role].r)*1.25;if(l<m){const k=(m-l)*min(1,dt*4);p.x+=x/l*k;p.z+=q/l*k}}pr.copy(p);X.push(pr,r*.8);const e=hypot(pr.x-p.x,pr.z-p.z);if(e>.001){const k=min(1,3*dt/e*2);p.x+=(pr.x-p.x)*k;p.z+=(pr.z-p.z)*k}}
 const turn=(z,a,dt,k=3)=>{z.g.rotation.y+=cl(wrap(a-z.g.rotation.y)*min(1,dt*k*1.6),-dt*k,dt*k)};

 // ---- who may strike. One at a time; the more of them are dead, the shorter the pause
 const pace=()=>[0,.3,.4,.55][gs.length]||1,far=z=>(z.role==='throw'&&!z.log&&D(z)>6)||z.role==='lift'&&D(z)>7,eta=z=>{const M=z.a&&MOVE[z.a.k];return z.r?.4:!M?9:z.a.k==='pelt'?max(0,1.1-z.a.t):z.a.k==='ready'?M.T-z.a.t+.5:M.at<9&&z.a.t<M.at?M.at-z.a.t:9},claim=z=>{if(play||want)return false;const f=far(z);if(f?tok2||tokT2>0:tok||tokT>0)return false;const o=f?tok:tok2;if(o&&o!==z){const e=eta(o);if(e<9&&e>.25&&e<1.75)return false}if(f)tok2=z;else tok=z;return true},pass=z=>{if(tok===z){tok=null;tokT=pace()*rnd(.8,1.3)}if(tok2===z){tok2=null;tokT2=pace()*rnd(1.6,2.8)}};
 function go(z,k,o={}){free(z);z.st='act';z.a={k,t:0,hit:0,...o};z.t=0;z.vv=0;const p=z.g.position,f=z.g.rotation.y,M=MOVE[k];
  if(k==='stomp')z.m=disc(p.x+sin(f)*1.6,p.z+cos(f)*1.6,4.6,M.at,'earth');
  if(k==='pound')z.m=disc(p.x+sin(f)*3.2,p.z+cos(f)*3.2,3.6,M.at,'earth');
  if(k==='sweep'){z.a.f=f;z.m=disc(p.x+sin(f)*4.6,p.z+cos(f)*4.6,5.2,M.at,'shadow')}
  if(k==='slam'){z.a.f=f;z.m=lane(p.x+sin(f)*2,p.z+cos(f)*2,f,2.6,8.2,M.at,'shadow')}
  if(k==='butt'){z.m=lane(p.x,p.z,f,2.4,6.6,M.at,'earth')}
  if(k==='kick')z.m=lane(p.x+sin(f)*.5,p.z+cos(f)*.5,f,4.2,6.4,M.at,'earth');
  if(k==='flop')z.m=disc(p.x+sin(f)*3.4,p.z+cos(f)*3.4,4.4,M.at,'shadow');
  if(k==='ready'){z.a.f=f}
  if(k==='roots'){const L=min(26,max(14,D(z)+7));z.m=lane(p.x+sin(f)*2,p.z+cos(f)*2,f,2.6,L,M.at+.12,'earth')}
  if(k==='call'){X.sfx('roar',.5*vol(p.x,p.z),z.role==='lift'?1.1:.8,.15)}
  if(k==='stomp'||k==='slam'||k==='sweep'||k==='pound'||k==='flop')X.sfx('roar',.32*vol(p.x,p.z),z.role==='throw'?1:.8,.2);
  if(k==='raise'||k==='mend'){z.took=0;X.sfx('wraith',.3,.8,.1);X.banner(k==='raise'?`${WHO.lift.n} поднимает брата: ${WHO[o.o.role].n}. Помешай ему!`:`${WHO.lift.n} лечит брата`)}
  if(k==='reel'){X.sfx('roar',.6,.75,.15);z.open=2.4}if(k==='rest')z.open=2.6;if(k==='daze')z.open=3.8;if(k==='burst')z.open=3.6;if(k==='stuck')z.open=3.5;
  if(k==='rise'){z.st='act'}}
 const rest=z=>{if(z.dead||z.st==='act'&&/reel|daze|burst|stuck|mend|raise|rise/.test(z.a.k))return;go(z,'rest')};
 // the end of a move
 function done(z){const k=z.a&&z.a.k,th=z.a&&z.a.then;free(z);if(th){pass(z);z.pc=null;go(z,th,{f:A(z)});return}z.st='walk';z.a=null;z.cp=null;z.pc=null;z.open=0;pass(z);z.cd=k==='hop'?.1:k==='call'?0:rnd(.35,.8)*(z.rage?.7:1);if(k==='reel')z.cd=.3}

 // ---- the blows land
 const strike=(z,n,x,q,u,p)=>hitKing(n*1.25,x,q,u,p);
 function act(z,dt){const a=z.a,k=a.k,M=MOVE[k],p=z.g.position,f=z.g.rotation.y,was=a.t;a.t+=dt*(z.rage&&!/reel|rest|daze|burst|stuck/.test(k)?1.12:1);const t=a.t,cross=x=>was<x&&t>=x;
  if(z.m&&z.m.T&&M.at<9)z.m.t=max(0,M.at-t);z.open=max(0,(z.open||0)-dt);if((tok===z||tok2===z)&&(M.at<9&&t>M.at+.5||k==='pelt'&&t>2.1))pass(z);
  if(k==='stomp'&&cross(M.at)){const m=z.m.position,x=m.x,q=m.z;z.m.visible=false;quake(x,q,4.6,14);if(inDisc(x,q,4.6,1.4))strike(z,18,x,q,7,.3)}
  else if(k==='pound'&&cross(M.at)){const m=z.m.position,x=m.x,q=m.z;z.m.visible=false;quake(x,q,3.8,14);if(inDisc(x,q,3.6))strike(z,24,p.x,p.z,7,.34)}
  else if(k==='kick'&&cross(M.at)){const m=z.m;m.visible=false;X.sfx('sword',.5,.55,.1);for(let i=0;i<12*few();i++){const r=rnd(1,6),s=rnd(-1.6,1.6);fx.push({o:X.puff(V(p.x+sin(f)*r+cos(f)*s,p.y+rnd(.2,1.4),p.z+cos(f)*r-sin(f)*s),i%2?0x6a5a44:0x4a4034,rnd(.3,1),.7),t:rnd(.4,.8),s:.9,mat:1,v:V(sin(f)*9,rnd(2,5),cos(f)*9)})}if(inLane(m))strike(z,16,p.x,p.z,8,.45)}
  else if(k==='hop'){if(t>.26&&t<.8){const v=11*(1-sm((t-.62)/.18));let x=p.x-sin(a.f)*v*dt,q=p.z-cos(a.f)*v*dt;if(can(z,x-sin(a.f)*1.2,q-cos(a.f)*1.2)){p.x=x;p.z=q}z.ly2=sin(cl((t-.26)/.54)*PI)*1.5}else z.ly2=0;if(cross(.8))quake(p.x,p.z,2.2,9)}
  else if(k==='heave'){turn(z,A(z),dt,t<1.75?2:0);if(cross(.5)){dust(p.x+sin(f)*2.2,p.z+cos(f)*2.2,10,1.4);X.sfx('cannon',.25*vol(p.x,p.z),1.1,.1)}if(cross(M.at)&&!a.lost){boneAt(z,BONE.HAR,va);va.y+=.8;const T=cl(D(z)/20,.95,1.6);const [x,q]=aim(T*.75);hurl(va,x,q,{T,r:3.3,n:32,s:1.12,h:6+D(z)*.16});X.sfx('roar',.3*vol(p.x,p.z),1.3,.2)}}
  else if(k==='pelt'){turn(z,A(z),dt,2.4);M.shots.forEach((s,i)=>{if(cross(s)){boneAt(z,BONE.HAR,va);const [x,q]=aim(i===1?.9:i?.35:.1),j=i?rnd(-1.2,1.2):0;hurl(va,x+j,q-j,{T:1.02,r:2.1,n:20,s:.6,g:rockG2,h:3.2+D(z)*.06});X.sfx('sword',.4*vol(p.x,p.z),.7,.1)}})}
  else if(k==='roll'){if(t<1.5)turn(z,A(z),dt,1.6);if(cross(.55)){a.o=new THREE.Mesh(rockG,rockM);a.o.castShadow=true;scene.add(a.o);z.big=a.o}if(a.o&&t<M.at){const s=2.1*sm((t-.5)/.5);a.o.scale.setScalar(max(.01,s));const x=p.x+sin(f)*4,q=p.z+cos(f)*4;a.o.position.set(x,H(x,q)+s*.8-1.6*(1-sm((t-.5)/.5)),q);a.o.rotation.y=f;if(Math.random()<dt*20)dust(x,q,2,1.6)}if(cross(1.05)&&!z.m)z.m=lane(p.x+sin(f)*4,p.z+cos(f)*4,f,4,34,.7,'earth'),a.f=f;if(a.f!==undefined)z.g.rotation.y=a.f;if(z.m)z.m.t=max(0,M.at-t);if(cross(M.at)&&a.o){const m=z.m;z.m=null;z.big=null;rocks.push({roll:1,o:a.o,x:a.o.position.x,q:a.o.position.z,a:a.f,v:17,s:2.1,t:0,T:2.4,m});X.sfx('roar',.5,.9,.1)}}
  // ---- the trunk
  else if(k==='sweep'){if(cross(M.at-.1))X.sfx('sword',.7,.4,.08);if(cross(M.at)){z.m.visible=false;const m=z.m.position;dust(p.x+sin(f)*5,p.z+cos(f)*5,9,3);if(inDisc(m.x,m.z,5.2,1.5)){strike(z,26,p.x,p.z,8,.42);a.got=1}}if(cross(M.miss)&&!a.got&&!a.soft&&wallAt(z)){stick(z)}}
  else if(k==='slam'){if(cross(M.at)){const m=z.m;m.visible=false;const l=m.L;X.sfx('cannon',.6*vol(p.x,p.z),.42,.05);for(const e of[-.3,.05,.4])dust(l.x+l.ux*l.L*e,l.z+l.uz*l.L*e,7,1.6);const e=tip(z,.85);quake(e.x,e.z,3,10);if(inLane(m)){strike(z,30,p.x,p.z,8,.36);a.got=1}}if(cross(M.miss)&&!a.got&&!a.soft)stick(z)}
  else if(k==='butt'&&cross(M.at)){const m=z.m;m.visible=false;X.sfx('sword',.5,.5,.1);dust(p.x+sin(f)*4,p.z+cos(f)*4,5,1);if(inLane(m))strike(z,17,p.x,p.z,6,.5)}
  else if(k==='ready'){if(t<.7){turn(z,A(z),dt,2.6);a.f=z.g.rotation.y}else{z.g.rotation.y=a.f;if(!z.m){a.L=cl(D(z)+11,16,34);z.m=lane(p.x,p.z,a.f,3.6,a.L,.5,'earth')}if(z.m)z.m.t=max(0,M.T-t)}if(Math.random()<dt*12)dust(p.x-sin(f)*1.5,p.z-cos(f)*1.5,2,.7)}
  else if(k==='bat'){if(t<1.5)turn(z,A(z),dt,2.6);else if(a.f===undefined){a.f=z.g.rotation.y;const L=min(38,D(z)+8);z.m=lane(p.x+sin(a.f)*3,p.z+cos(a.f)*3,a.f,2.8,L,M.at+.2-1.5,'shadow')}else{z.g.rotation.y=a.f;if(z.m)z.m.t=max(0,M.at+.2-t)}
   if(cross(M.at)){const r=a.ball;if(r&&rocks.includes(r)){rocks.splice(rocks.indexOf(r),1);const l=z.m.L,x=l.x+l.ux*l.L/2,q=l.z+l.uz*l.L/2,m=z.m;z.m=null;X.sfx('clang',.7,.4,.05);X.sfx('cannon',.6,.8,.05);S.shake=max(S.shake,.45);bits(r.o.position,12,[0xc8a470,0x8a857a],7,.18);S.stop=max(S.stop||0,.04);rocks.push({o:r.o,a:r.o.position.clone(),b:V(x,H(x,q)+.5,q),t:0,T:.5,h:.6,r:2.6,n:0,bl:m,end:e=>{m.visible=false;quake(x,q,2.6,10);bits(e.b,12,[0x8a857a,0x6a6660],7,.22)}});a.fly=.5}}
   if(a.fly>0){a.fly-=dt;const r=rocks.find(r=>r.bl);if(r&&!a.got&&hypot(r.o.position.x-h.x,r.o.position.z-h.z)<2&&inLane(r.bl,.5,3))a.got=strike(z,32,p.x,p.z,8,.5)}}
  else if(k==='whirl'){if(t>.9&&t<4.4){const w=7.4*sm((t-.9)/.5)*(1-sm((t-3.9)/.5));z.g.rotation.y+=w*dt;const d=D(z),v=5.4*(t<4?1:0);const an=A(z),x=p.x+sin(an)*v*dt,q=p.z+cos(an)*v*dt;if(d>2.5&&can(z,p.x+sin(an)*1.5,p.z+cos(an)*1.5)){p.x=x;p.z=q}if((a.sw=(a.sw||0)-w*dt)<0){a.sw=PI*1.1;X.sfx('sword',.6,.45,.08)}const e=tip(z,.95);if(Math.random()<dt*24)dust(e.x,e.z,2,.7);a.bi=(a.bi||0)-dt;if(z.m)z.m.position.set(p.x,p.y,p.z);if(a.bi<=0&&d<7.6&&h.y-p.y<2.6){const dl=abs(wrap(atan2(e.x-p.x,e.z-p.z)-atan2(h.x-p.x,h.z-p.z)));if(dl<.42){a.bi=.9;strike(z,24,p.x,p.z,8,.4)}}}else if(t<.9&&!z.m){z.m=disc(p.x,p.z,7.6,.9,'shadow')}if(z.m)z.m.t=max(.05,.9-t);if(cross(4.4))free(z)}
  else if(k==='pick'){if(cross(M.at))grab(z)}
  // ---- roots, spores, water
  else if(k==='roots'){if(cross(M.at)){quake(p.x+sin(f)*2,p.z+cos(f)*2,2.2,10);a.run=0;X.sfx('hit',.5,.4,.1)}if(a.run!==undefined&&a.run<1&&z.m){const l=z.m.L,r0=a.run;a.run=min(1,a.run+dt*2.6);for(let r=r0;r<a.run;r+=.07){const x=l.x+l.ux*(r-.5)*l.L,q=l.z+l.uz*(r-.5)*l.L;root(x+rnd(-.7,.7),q+rnd(-.7,.7));if(!a.got&&inLane(z.m,.4,1.2)&&hypot(h.x-x,h.z-q)<2.6)a.got=strike(z,20,x-l.ux,q-l.uz,7.5,.16)}if(a.run>=1)z.m.visible=false}}
  else if(k==='spore'){if(t<.85)turn(z,A(z),dt,2.4);if(cross(M.at)){boneAt(z,BONE.HAR,va);const [x,q]=aim(.7);const r=hurl(va,x,q,{T:1.25,r:3.2,s:.42,n:0,h:7});r.spore=1;X.sfx('sword',.35,.8,.1)}}
  else if(k==='flop'){if(t>.44&&t<.95){const v=6;p.x+=sin(f)*v*dt;p.z+=cos(f)*v*dt;z.ly2=sin(cl((t-.44)/.52)*PI)*1.9}else z.ly2=0;if(cross(M.at)){const m=z.m.position,x=m.x,q=m.z;z.m.visible=false;quake(x,q,4.6,18);if(inDisc(x,q,4.4,1.6))strike(z,25,p.x,p.z,8,.36);z.open=1.4}}
  else if(k==='mend'||k==='raise'){const q=k==='raise'?V(a.o.x,H(a.o.x,a.o.q)+.4,a.o.q):boneAt(a.o,BONE.CHE,V());turn(z,atan2(q.x-p.x,q.z-p.z),dt,2.5);stream(z,q,dt);z.open=.2;if(k==='mend'){if(a.o.dead||D(z,q.x,q.z)>13)a.t=max(a.t,M.T-.5);else if(t>.5&&t<4.9)a.o.hp=min(a.o.max,a.o.hp+a.o.max*.05*dt)}
   if(z.took>z.max*.055){z.gourds=max(0,z.gourds-1);boneAt(z,BONE.HAL,va);bits(va,22,[0xa4d020,0x6a9a18,0x8a7a34],7,.16);FX.sparks(va,24,[1.2,2.4,.4],7,.12,.6);X.sfx('hit',.6,.7,.1);hint('burst');if(!z.gourds)X.banner(`${WHO.lift.n} остался без тыкв`);go(z,'burst')}
   else if(k==='raise'&&cross(6.3))raise(a.o)}
  else if(k==='rise'){const u=t/2.8;z.sink=1.5*(1-sm(u/.7));z.pit=.55*(1-sm(u/.6));if(Math.random()<dt*20)dust(p.x+rnd(-1.5,1.5),p.z+rnd(-1.5,1.5),2,1.2);if(cross(2)){X.banner(`${z.T.n} поднялся!`);X.sfx('roar',.8,.55,.1);S.shake=max(S.shake,.6);if(z.role==='ram'&&log&&!log.z)grab(z)}}
  else if(k==='call'){turn(z,A(z),dt,3)}
  else if(k==='guard'){turn(z,A(z),dt,1.9);const w=a.w;if(!w||w.dead||w.hp>w.max*.62)a.t=max(a.t,M.T-.45);else{const o=w.g.position,l=hypot(h.x-o.x,h.z-o.z)||1,x=o.x+(h.x-o.x)/l*min(5,l*.5),q=o.z+(h.z-o.z)/l*min(5,l*.5),d=hypot(x-p.x,q-p.z);if(d>.6){const v=min(3.4,d*3)*dt;p.x+=(x-p.x)/d*v;p.z+=(q-p.z)/d*v}}if(t>1&&D(z)<4.6&&t<4.6&&Math.random()<dt*1.5&&claim(z))go(z,'butt')}
  if(z.a===a&&a.t>=M.T){z.ly2=0;z.sink=0;z.pit=0;if(k==='ready'){charge(z);return}done(z)}}
 const aim=k=>{const vol_=hypot(vx,vz),m=min(1,11/(vol_||1));return[h.x+vx*k*m,h.z+vz*k*m]};
 // something for the trunk to stick in when it goes round: a tree or a rock near its end
 const wallAt=z=>{const e=tip(z,.8);pr.copy(e);X.push(pr,.5);return hypot(pr.x-e.x,pr.z-e.z)>.05||Math.random()<.45};
 function stick(z){const e=tip(z,.9);bits(V(e.x,H(e.x,e.z)+.3,e.z),12,[0x5a4a3a,0xc8a470],6,.16);X.sfx('door',.6,.6,.1);hint('stuck');go(z,'stuck')}
 function charge(z){const f=z.a.f,L=z.a.L,m=z.m;z.m=null;z.st='run';z.a=null;z.r={f,L,d:0,m,got:0};z.t=0;X.sfx('roar',.6,.7,.1)}
 function run(z,dt){const r=z.r,p=z.g.position,v=15.5*sm(z.t/.25+.2)*(1-.6*sm((r.d-r.L+4)/4));z.t+=dt;z.g.rotation.y=r.f;const x=p.x+sin(r.f)*v*dt,q=p.z+cos(r.f)*v*dt;let wall=!can(z,x+sin(r.f)*3.2,q+cos(r.f)*3.2)&&z.t>.25;p.x=x;p.z=q;r.d+=v*dt;r.m.t=0;
  const dx=h.x-p.x,dq=h.z-p.z,al=dx*sin(r.f)+dq*cos(r.f),ac=abs(dx*cos(r.f)-dq*sin(r.f));if(!r.got&&al>-1&&al<6&&ac<1.9&&h.y-p.y<2.4)r.got=strike(z,30,p.x,p.z,8,.45);
  /* a brother in the way gets it too: the hero may use it */for(const o of gs)if(o!==z&&!o.dead&&!r.bro&&D(o,p.x+sin(r.f)*4,p.z+cos(r.f)*4)<2.4&&!(o.a&&/reel|raise|mend|rest/.test(o.a.k))){r.bro=1;o.hp=max(o.max*.05,o.hp-o.max*.05);X.sfx('hit',.6,.5,.1);tok===o&&pass(o);go(o,'reel')}
  if(wall||r.d>=r.L||ISL.water(p.x+sin(r.f)*3,p.z+cos(r.f)*3)>H(p.x,p.z)+.6){r.m.visible=false;z.r=null;z.st='walk';if(wall){quake(p.x+sin(r.f)*4,p.z+cos(r.f)*4,3,12);stick(z)}else if(z.rage&&!r.two&&up()&&D(z)>7&&Math.random()<.6&&!play){go(z,'ready')}else if(!r.got){stick(z)}else{z.cd=1;pass(z)}}}
 // roots come out of the ground and sink back
 let rootG=null,rootM=null;const rootsL=[];function root(x,q){if(!rootG){const c=new THREE.CatmullRomCurve3([V(0,-.4,0),V(.1,.5,.05),V(-.12,1.1,.2),V(.2,1.65,.45)]);rootG=new THREE.TubeGeometry(c,8,.13,6);const p=rootG.attributes.position;for(let i=0;i<p.count;i++){const r=i/7|0,u=min(1,r/8),a=c.getPoint(u),k=1-.85*u;p.setXYZ(i,a.x+(p.getX(i)-a.x)*k,a.y+(p.getY(i)-a.y)*k,a.z+(p.getZ(i)-a.z)*k)}rootG.computeVertexNormals();rootM=new THREE.MeshStandardMaterial({color:0x4a3a24,roughness:.95})}
  let e=rootsL.find(e=>e.t<=0);if(!e){if(rootsL.length>40)return;e={m:new THREE.Mesh(rootG,rootM)};e.m.castShadow=true;scene.add(e.m);rootsL.push(e)}e.t=1.3;e.y=H(x,q);e.m.position.set(x,e.y-2,q);e.m.rotation.y=rnd(0,6.28);e.m.scale.setScalar(rnd(.8,1.5));e.m.visible=true;bits(V(x,e.y+.2,q),2,[0x4a3a2a],4,.16)}
 const rootStep=dt=>{for(const e of rootsL)if(e.t>0){e.t-=dt;e.m.position.y=e.y-2.2*(1-min(sm((1.3-e.t)/.14),sm(e.t/.5)));if(e.t<=0)e.m.visible=false}};
 // the living water goes over in drops
 function stream(z,to,dt){if(Math.random()>dt*30*few()||z.a.t<.4)return;boneAt(z,BONE.HAL,va);const T=rnd(.5,.8);fx.push({o:X.puff(V(va.x+rnd(-.3,.3),va.y+rnd(0,.5),va.z+rnd(-.3,.3)),Math.random()<.5?0xb8e040:0x7ac020,rnd(.12,.28),.95,true),t:T,s:-.1,mat:1,v:V((to.x-va.x)/T,(to.y-va.y)/T+1.6,(to.z-va.z)/T)})}
 function raise(d){revived[d.role]=1;raisedN++;dead=dead.filter(e=>e!==d);const x=d.x,q=d.q;if(d.z){d.z.stay=0;d.z.dead=2;gone(d.z)}const b=make(d.role,x,q,.45);b.g.rotation.y=atan2(h.x-x,h.z-q);b.rage=0;go(b,'rise');b.sink=1.5;b.pit=.55;quake(x,q,3,14);for(const z of gs)if(z!==b&&gs.length===3)z.rage=0}

 // ================= the common mind
 // together: the stone is thrown up for the trunk; stones behind the hero and the trunk from the front; roots and a stone
 const PLAY={
  // Камнерук throws a stone to Бревнолом, who sends it into the hero. Whoever strikes Бревнолом before it, gets him under his own stone
  bat:{who:['throw','ram'],ok:(a,b)=>b.log&&D(b)>9&&D(b)<30&&hypot(a.g.position.x-b.g.position.x,a.g.position.z-b.g.position.z)<34&&hypot(a.g.position.x-b.g.position.x,a.g.position.z-b.g.position.z)>7,T:4.4,say:'Камнерук бросает камень под бревно!',run(P,a,b){if(!P.s&&P.t>.9){P.s=1;go(b,'bat');go(a,'heave',{soft:1,lost:0,feed:1})}if(P.s===1&&P.t>1.75){P.s=2;const z=a;if(z.a&&z.a.k==='heave'){z.a.t=max(z.a.t,2.06);z.a.lost=1;boneAt(z,BONE.HAR,va);const f=b.g.rotation.y,p=b.g.position,e=V(p.x+sin(f)*3.4+cos(f)*1.2,0,p.z+cos(f)*3.4-sin(f)*1.2);const r=hurl(va,e.x,e.z,{T:1.05,r:1,n:0,s:.95,h:5,quiet:1,end:()=>{}});r.b.y=p.y+4;if(b.a&&b.a.k==='bat')b.a.ball=r}}}},
  // the retreat is cut off by three stones, then the trunk comes
  vise:{who:['throw','ram'],ok:(a,b)=>b.log&&D(b)>10&&D(b)<34&&D(a)<50,T:4.6,say:'Братья берут тебя в клещи!',run(P,a,b){if(!P.s&&P.t>.9){P.s=1;const f=A(b);boneAt(a,BONE.HAR,va);for(const e of[-1,0,1]){const x=h.x+sin(f+e*.62)*6.4,q=h.z+cos(f+e*.62)*6.4;hurl(va,x,q,{T:1.55+.12*abs(e),r:2.7,n:26,s:.9,h:9})}go(a,'pelt',{t:1.6});go(b,'ready')}}},
  // roots hold the ground on one side, the stone comes from the other
  pin:{who:['lift','throw'],ok:(a,b)=>D(a)<26&&D(b)<45,T:4.4,say:'Корни гонят тебя под камень!',run(P,a,b){if(!P.s&&P.t>.9){P.s=1;go(a,'roots')}if(P.s===1&&P.t>1.5){P.s=2;const f=A(a),s=Math.random()<.5?1:-1;boneAt(b,BONE.HAR,va);for(const e of[s*4.2,-s*6.8])hurl(va,h.x+cos(f)*e,h.z-sin(f)*e,{T:1.5,r:2.9,n:26,s:.9,h:9});go(b,'pelt',{t:2})}}},
  // the trunk comes down, and while he looks at it the belly comes
  drum:{who:['ram','lift'],ok:(a,b)=>a.log&&D(a)<13&&D(b)<20,T:4.8,say:'Бревнолом и Мохобород бьют по очереди!',run(P,a,b){if(!P.s&&P.t>.7){P.s=1;go(a,'slam',{soft:1})}if(P.s===1&&P.t>2.3){P.s=2;if(D(b)<9)go(b,'flop');else go(b,'roots')}}}};
 function director(dt){const L=gs.filter(z=>!z.dead);if(tokT>0)tokT-=dt;if(tokT2>0)tokT2-=dt;if(tok2&&(tok2.dead||tok2.st==='walk'&&!tok2.a))tok2=null;if(tok&&(tok.dead||tok.st==='walk'&&!tok.a&&!tok.r))tok=null;
  if(play){play.t+=dt;const [a,b]=play.z,bad=z=>z.dead||z.a&&/reel|daze|burst/.test(z.a.k);if(!up()||play.z.some(z=>z.dead)||play.t<.8&&play.z.some(bad)){end();return}play.P.run(play,a,b);if(play.t>=play.P.T&&!play.z.some(z=>z.r||z.a&&/sweep|slam|bat|roots|flop|ready/.test(z.a.k)))end();return}
  playT-=dt;want=playT<=0&&L.length>1&&met&&up()&&playT>-3.5?1:0;if(playT<-3.5)playT=3;if(!want||tok||tok2)return;const ready=z=>z.st==='walk'&&!z.job;const can_=Object.values(PLAY).filter(P=>{const z=P.who.map(alive);return z.every(q=>q&&ready(q))&&P.ok(...z)&&P!==lastP});if(!can_.length)return;want=0;
  const P=can_[Math.random()*can_.length|0];lastP=P;const z=P.who.map(alive);play={P,z,t:0,s:0};go(z[0],'call');turnAll(z);z[1].st='wait';z[1].t=0;X.banner(P.say)}
 let lastP=null;const turnAll=()=>{};
 function end(){const z=play.z;play=null;playT=rnd(6,9)*(gs.length<3?.8:1);tokT=tokT2=2.4;want=0;for(const o of gs)if(!o.dead&&(z.includes(o)||o.st==='walk')&&o.st!=='run'&&!o.r)rest(o);for(const o of z)if(o.st==='wait')o.st='walk'}

 // ---- places round the hero: the trunk before him, the stones across from it, the healer behind the trunk
 function post(z){const R=alive('ram'),T=alive('throw');let a,r;if(z.role==='ram'){a=atan2(z.g.position.x-h.x,z.g.position.z-h.z);r=7.5}
  else if(z.role==='throw'){r=z.log?7.5:19;const b=R?atan2(R.g.position.x-h.x,R.g.position.z-h.z)+2.3*(z.sd1=z.sd1||(Math.random()<.5?1:-1)):atan2(z.g.position.x-h.x,z.g.position.z-h.z);const me=atan2(z.g.position.x-h.x,z.g.position.z-h.z),w=wrap(b-me);if(abs(w)>2.6)z.sd1*=-1;a=me+cl(w,-.45,.45)}
  else{const o=R||T;if(o){a=atan2(o.g.position.x-h.x,o.g.position.z-h.z)+.3;r=D(o)+7}else{a=atan2(z.g.position.x-h.x,z.g.position.z-h.z);r=8}}
  a+=.12*sin(now*.4+z.off*5);return[h.x+sin(a)*r,h.z+cos(a)*r]}
 function step(dt,Dk,z){if(!on||!z||z.dead)return;const p=z.g.position,c=C0(),dh=D(z);z.hx=p.x;z.hz=p.z;z.t+=dt;z.cd-=dt;z.poi=max(0,z.poi-z.max*.03*dt);z.hit-=dt;z.own[0].emissive.setHex(z.hit>0?0x1a0503:0);
  z.rage=gs.length<3&&dead.length?1:0;
  if(z.st==='run')run(z,dt);else if(z.st==='act')act(z,dt);else if(z.st==='wait'){turn(z,A(z),dt,3);if(!play||z.t>2.5)z.st='walk'}else think(z,dt,p,c,dh);
  if(z.dead)return;p.y=H(p.x,p.z);const y=p.y;p.y=y+(z.ly2||0)-(z.sink||0);pose(z,dt);p.y=y+(z.ly2||0)-(z.sink||0)}
 function think(z,dt,p,c,dh){const rg=z.rage?1.18:1,sees=met&&up()&&dh<60;
  if(!met&&up()&&(dh<27||gs.some(q=>q.hp<q.max*.985))){met=1;playT=4.5;X.sfx('roar',.7,.7,.15)}
  // ---- before he has come: the old plan. The trunk goes to the wall, stones fly into the village, the healer walks behind
  if(!sees){const ax=p.x-c[0],aq=p.z-c[1],ad=hypot(ax,aq)||1;if(z.role==='ram'&&z.log){const gx=c[0]+ax/ad*30,gq=c[1]+aq/ad*30;if(hypot(p.x-gx,p.z-gq)<3.5){turn(z,atan2(-ax,-aq),dt);if(z.cd<=0){go(z,'butt',{wall:1});z.cd=2;X.sfx('door',.7*vol(p.x,p.z,90),.5,.1);S.palisade=(S.palisade||0)+1;if(S.palisade===6)X.banner('Бревнолом ломает стену!')}}else walk(z,gx,gq,2.2,dt)}
   else if(z.role==='throw'){if(ad<52)walk(z,p.x+ax/ad*6,p.z+aq/ad*6,2.2,dt);else if(ad>70)walk(z,c[0]+ax/ad*58,c[1]+aq/ad*58,2.2,dt);else{turn(z,atan2(-ax,-aq),dt);if(z.cd<=0){z.cd=4;const r=rnd(4,22),a=rnd(0,6.28);boneAt(z,BONE.HAR,va);hurl(va,c[0]+sin(a)*r,c[1]+cos(a)*r,{T:1.9,r:3.3,h:14});go(z,'pelt',{t:1.9,far:1})}}}
   else{const o=alive('ram')||alive('throw')||z,q=o.g.position;walk(z,q.x+ax/ad*6,q.z+aq/ad*6,2.4,dt)}return}
  // ---- a brother is down or badly hurt
  if(z.role==='lift'&&z.gourds>0){const fall=dead.find(d=>!revived[d.role]&&d.z);if(fall){z.job=1;const d=hypot(p.x-fall.x,p.z-fall.q);if(d<5&&!play){tok===z&&pass(z);go(z,'raise',{o:fall})}else walk(z,fall.x,fall.q,5*rg,dt);return}
   const w=gs.filter(q=>q!==z&&!q.dead&&q.hp<q.max*.5&&!(q.healT>now)).sort((a,b)=>a.hp-b.hp)[0];if(w){z.job=1;const q=w.g.position,d=hypot(p.x-q.x,p.z-q.z),l=hypot(q.x-h.x,q.z-h.z)||1;if(d<8.5&&!play){w.healT=now+14;go(z,'mend',{o:w});const g=gs.find(o=>o!==z&&!o.dead&&o.log&&o.st==='walk');if(g)go(g,'guard',{w:w===g?z:w})}else walk(z,q.x+(q.x-h.x)/l*6,q.z+(q.z-h.z)/l*6,4.6*rg,dt);return}}z.job=0;
  // the one who has lost the trunk or has never had it takes it from the ground
  if(log&&!log.z&&!log.fall&&!play&&(z.role==='ram'||z.role==='throw'&&!alive('ram')&&(revived.ram||!alive('lift')||!alive('lift').gourds))){const m=log.m.position;z.job=1;if(hypot(m.x-p.x,m.z-p.z)<3.4){z.g.rotation.y=lerp(z.g.rotation.y,z.g.rotation.y+wrap(atan2(m.x-p.x,m.z-p.z)-z.g.rotation.y),.5);go(z,'pick');if(z.role==='throw')X.banner(`${WHO.throw.n} поднял бревно брата`)}else walk(z,m.x,m.z,5*rg,dt);return}
  const last=gs.length===1;
  // ---- his own trade
  if(z.log){const front=abs(wrap(A(z)-z.g.rotation.y))<.4;
   if(dh<4.4&&z.cd<=.2&&claim(z)){go(z,Math.random()<.6?'butt':'stomp');return}
   if(z.cd<=0&&front){if(last&&(z.wh=(z.wh||0)-dt)<=0&&dh<16&&claim(z)){z.wh=9;go(z,'whirl');return}if(dh>10.5&&dh<30&&Math.random()<dt*1.1&&claim(z)){go(z,'ready');return}if(dh<9.6&&claim(z)){go(z,Math.random()<.5?'sweep':'slam');return}}
   const [x,q]=post(z);walk(z,x,q,(dh>14?5.6:3.4)*rg,dt,dh<16?A(z):undefined);return}
  if(z.role==='throw'){if(dh<5.2&&z.cd<=.4&&claim(z)){go(z,Math.random()<.65?'kick':'stomp');return}if(dh<8.5&&(z.hopT=(z.hopT||0))<now){z.hopT=now+(last?6:3.6);go(z,'hop',{f:A(z)});return}
   if(z.cd<=0&&abs(wrap(A(z)-z.g.rotation.y))<.5&&dh<55&&claim(z)){if((last||z.rage&&Math.random()<.35)&&dh>9){go(z,'roll');return}go(z,Math.random()<.55?'heave':'pelt');return}
   const [x,q]=post(z);walk(z,x,q,(dh<12?4.6:3.6)*rg,dt,A(z));return}
  if(z.role==='lift'){if(dh<6.4&&z.cd<=.2&&claim(z)){go(z,Math.random()<.5?'flop':'pound');return}if(z.cd<=0&&dh<26&&abs(wrap(A(z)-z.g.rotation.y))<.4&&claim(z)){go(z,(dh>7&&Math.random()<.5)?'spore':'roots');z.cd=1.5;return}
   const [x,q]=post(z);walk(z,x,q,3.7*rg,dt,dh<24?A(z):undefined);return}
  // no trunk in his hands: fists
  if(dh<6.8&&z.cd<=0&&claim(z)){go(z,Math.random()<.6?'pound':'stomp');return}walk(z,h.x,h.z,dh>6?5*rg:0,dt,A(z))}

 // ---- his blows are taken. What helps is told by sound, sparks and by what they do
 function hurt(n,by,z){if(!z||!on)return n;const a=z.a,k=a&&a.k,mine=by!=='burn'&&by!=='tower'&&by!=='mate',p=z.g.position;if(k==='rise')return n*.35;if(!met)met=1,playT=4;let m=1;
  const back=abs(wrap(atan2(h.x-p.x,h.z-p.z)-z.g.rotation.y))>1.75;
  if(z.log&&!(z.open>0)){if(back)m=1;else if(mine){m=k==='guard'?.2:.42;if((z.ck||0)<now){z.ck=now+.3;const e=log.m.position;bits(V(lerp(e.x,h.x,.35),h.y+1.5,lerp(e.z,h.z,.35)),5,[0xc8a470,0x8a6a44],4,.12);X.sfx('door',.3,1.5,.2)}}}
  if(!z.log&&!(z.open>0))m=z.role==='throw'?.62:.68;if(k==='reel')m=.8;else if(z.open>0)m=k==='stuck'?(back?1.7:1.1):k==='rest'?1.2:1.45;if(k==='mend'||k==='raise'){m=1.3;z.took+=n*m}
  // a stone over his head
  if(k==='heave'&&!a.lost&&a.t>MOVE.heave.hold[0]+.1&&a.t<MOVE.heave.at){m=1.5;z.stk=(z.stk||0)+n;if(z.stk>z.max*.05){z.stk=0;a.lost=1;const e=z.stone.position.clone();z.stone.visible=false;bits(e,16,[0x8a857a,0x6a6660,0xa8a29a],6,.3);X.sfx('cannon',.6,.9,.05);S.shake=max(S.shake,.5);z.hp-=z.max*.05;hint('drop');X.sfx('roar',.6,1.3,.1);pass(z);go(z,'daze')}}
  // the trunk is up for the stone of the brother: a good blow and he misses it
  if(k==='bat'&&a.t<MOVE.bat.at){z.bk=(z.bk||0)+n;if(z.bk>z.max*.045){z.bk=0;const r=a.ball;if(r&&rocks.includes(r)){r.a.copy(r.o.position);r.b.copy(p).setY(p.y+4.6);r.t=0;r.T=.25;r.h=.4;r.end=e=>{bits(e.b,16,[0x8a857a,0x6a6660],6,.3);X.sfx('cannon',.6,.9,.05);z.hp-=z.max*.04}}go(z,'daze')}}
  n*=m;z.poi+=n;
  // twice in the fight he goes down on a knee; a brother covers him
  const q=(z.hp-n)/z.max,st=q<.34?2:q<.67?1:0;if(z.kn<st&&q>0&&!/daze|burst|stuck|reel/.test(k||'')&&z.st!=='run'){z.kn=st;pass(z);free(z);if(z.big){scene.remove(z.big);z.big=null}go(z,'reel');z.ly2=0;const g=gs.find(o=>o!==z&&!o.dead&&o.log&&o.st==='walk');if(g&&!play)go(g,'guard',{w:z});else{const t=gs.find(o=>o!==z&&o.role==='throw'&&!o.dead&&o.st==='walk'&&!o.log);if(t&&!play){pass(t);go(t,'pelt')}}}
  else if(z.poi>z.max*.075&&!a&&z.st==='walk'&&!play&&(z.ans||0)<now){z.poi=0;z.ans=now+3.2;if(tok&&tok!==z&&tok.a&&MOVE[tok.a.k].at<9&&tok.a.t<MOVE[tok.a.k].at)go(z,'flinch');else{if(tok)pass(tok);tok=z;if(z.log)go(z,back?'stomp':Math.random()<.5?'butt':'stomp');else if(z.role==='throw'){z.hopT=now+3;go(z,'kick');z.a.then='hop'}else go(z,Math.random()<.5?'flop':'stomp')}}
  return n}

 // ---- each dies in his own way; the body stays until all is over: it can be raised
 function dying(z,dt){/* a finishing blow has thrown him already */if(z.b.rag){if(z.log)logFree();free(z);if(z.stone)z.stone.visible=false;return false}if(!z.dt0){z.dt0=1;z.dt=0;z.dead=.01;z.act=null;z.st='die';z.a=null;free(z);z.ly2=0;z.sink=0;if(z.big){scene.remove(z.big);z.big=null}if(z.stone)z.stone.visible=false;z.fy0=z.g.rotation.y;if(z.role==='lift')z.gourds=min(z.gourds,3);X.sfx('roar',.7,z.role==='lift'?1.1:.7,.1)}
  const K=DEATH[z.role],t=z.dt+=dt,L=z.log&&K.L?K.L(t):null;if(z.cine)return true;z.dead=.01;const p=z.g.position,f=z.g.rotation.y;if(z.role==='throw'&&t<1.1){const v=1.6*abs(sin(t*6))*dt;p.x-=sin(f)*v;p.z-=cos(f)*v;p.y=H(p.x,p.z)}
  if(z.role==='lift'&&z.gourds>0&&t>.25+.32*(3-z.gourds)){z.gourds--;boneAt(z,BONE.PEL,va);bits(va,14,[0xa4d020,0x6a9a18],6,.15);X.sfx('hit',.4,1.1,.1)}
  z.cp=K.K(t);if(z.log){const u=under(z,now),e=L?sm(t/.4):0;const g=L?{c:u.c.map((x,i)=>lerp(x,L.c[i],e)),d:u.d.map((x,i)=>lerp(x,L.d[i],e)),a:L.a,b:u.b.map((x,i)=>lerp(x,L.b[i],e))}:u;z.cp.hold={a:g.a,b:g.b,d:g.d,w:1};logTo(z,g)}
  foeAnim(z,dt,{});if(t<K.T)return true;
  const s=K.side||0,[v,uu]=K.push,dir=K.back===-1||s?1:1;z.kv=[(sin(f)*v+cos(f)*s)/1.15,(cos(f)*v-sin(f)*s)/1.15];if(z.log)logFree();
  if(z.role==='lift')setTimeout(()=>{if(on||ended){const p=z.g.position;bits(V(p.x,p.y+1,p.z),20,[0xc8d060,0x8aa030],5,.14)}},500);quakeLater(z);z.dead=.02;return false}
 const quakeLater=z=>{z.thump=.55};

 // ---- the whole fight, every frame
 let asked=0,late=0;function tick(dt){now+=dt;if(dt>0){const k=min(1,dt*6);vx+=((h.x-lx)/dt-vx)*k;vz+=((h.z-lz)/dt-vz)*k;if(hypot(vx,vz)>18)vx=vz=0}lx=h.x;lz=h.z;
  if(!asked&&S.isle&&!S.giants&&(S.deed===4||S.deed===5)){asked=1;bring('giant').then(()=>late=9)}/* the fight waits for their bodies, but not for long */if(asked&&late<6)late+=dt;const c=C0(),Dv=hypot(h.x-c[0],h.z-c[1]);if(rocks.length)rockStep(dt);if(clouds.length)cloudStep(dt);rootStep(dt);logLie(dt);
  if(!on&&!ended&&S.isle&&S.deed===5&&!S.giants&&!(X.hold&&X.hold())&&Dv<95&&!S.ev&&!S.cine&&!S.bossOn&&late>=6)start();
  if(!on)return;if(Dv>220||!S.isle){stop();return}
  for(let i=gs.length-1;i>=0;i--){const z=gs[i];if(z.dead){gs.splice(i,1);pass(z);if(play&&play.z.includes(z)&&play.t<99){end()}const d={role:z.role,x:z.g.position.x,q:z.g.position.z,z};dead.push(d);z.stay=1;const left=gs.filter(q=>!q.dead);
    if(left.length){const L=alive('lift'),can=L&&L.gourds>0&&!revived[z.role];X.sfx('roar',.9,.5,.1);playT=min(playT,5);for(const q of left)if(q.st==='act'&&/mend|guard/.test(q.a.k))q.a.t=max(q.a.t,MOVE[q.a.k].T-.4);
     X.banner(left.length===1?`${left[0].T.n} остался один`:can?'Мохобород идёт поднимать брата!':z.role==='lift'?'Лечить больше некому. Братья в ярости!':z.role==='throw'?'Камни больше не летят. Братья идут напролом':'Бревно упало. Камнерук тянется к нему')}}}
  for(const d of dead){const z=d.z;if(!z)continue;const p=z.g.position;d.x=p.x;d.q=p.z;if(z.thump>0&&(z.thump-=dt)<=0)quake(p.x,p.z,3.4,18);if(!X.zombies.includes(z)){strip(z);d.z=null}}
  /* the king has got hold of one of them: whatever he was doing is over */for(const z of gs)if(z.cine&&(z.a||z.r||z.log)){free(z);if(z.r){z.r.m.visible=false;z.r=null}if(z.big){scene.remove(z.big);z.big=null}if(z.stone)z.stone.visible=false;if(z.log)logFree();z.a=null;z.st='walk';z.ly2=z.sink=0;z.cp=null;pass(z)}
  if(gs.length)director(dt);
  if(!gs.length&&dead.every(d=>!d.z||d.z.fell)){on=false;ended=true;S.giantsOn=0;S.giants=1;for(const m of discs)m.visible=false;for(const m of lanes)m.visible=false;for(const d of dead)if(d.z){d.z.stay=0;left.push(d.z)}dead=[];tok=play=null;X.save();X.quest&&X.quest();X.banner('Сыновья Тролля мертвы');X.talk('Три великана мертвы, и камни больше не летят.','Но у них есть отец, князь. Король-Тролль узнает, кто убил его детей.')}}
 const left=[];function after(dt){for(let i=left.length-1;i>=0;i--){const z=left[i];if(!X.zombies.includes(z)){strip(z);left.splice(i,1)}else if(z.wear&&z.b.burn>.5)z.wear.show(false)}}
 return{tick(dt){tick(dt);if(left.length)after(dt)},step,hurt,start,clear(){stop();for(const z of left)gone(z);left.length=0;ended=false;S.palisade=0},get on(){return on},get list(){return gs},get play(){return play},go,make,MOVE,get log(){return log},frac(){let a=0,m=1;for(const z of gs){a+=max(0,z.hp);m=z.max}return a/(m*3)}}}
