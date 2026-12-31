// ===== act six, the League of Shadows: now he is the hunter. The wood at night, the ship in the clearing, Khaez who is never where he seems to be,
// the oath in the dark, and the light that comes to Solvik. The story comes here from act five; every scene is a step of its own (S.tale0 41..46).
import * as THREE from 'three';
import {foeAnim} from './foes.js';
import {goal,noGoal} from './goal.js';
import {makeStage,target,V,cl,sm,rnd,wrap,mix,std,ADD,own,solid,COWER,HANDSUP} from './act5.js';
import {Kit,B,C,SP,K,T,planar,rockTex,woodTex,stoneTex,metalTex,dotTex} from './world.js';import {told} from './narr.js';import {grip} from './ninja.js';import {ninjaBlade,bladeStuff} from './ninjablade.js';import {boulder} from './rock.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,sqrt,random}=Math,UP=V(0,1,0),COLD=0xa8d4ff,LOYAL=0xff4a30;
// the wood lies west of the clearing: the trail goes through it to the ship
const W0=-168,ZL=-461,trail=d=>[W0+d,ZL+3.2*sin(d*.055)],CAMP=[-30,-460];

export function makeAct6(X,A){const {S,hero,scene,cam,FX,fx,army}=X,st=makeStage(X,A),H=st.H;let step=0,Q=null,t=0;
 const say=(...l)=>X.talk(...l),armed=on=>{if(X.king&&X.king.sword)X.king.sword.visible=!!on},gun=on=>{if(X.king&&X.king.carry)X.king.carry(on?S.weapon||0:-1)},clock=k=>{S.clock=Math.floor(S.clock)+k},free=(x,z,r=.6)=>{const p=V(x,H(x,z),z);X.push&&X.push(p,r);return[p.x,p.z]};
 function clean(){A.ring.stop();if(Q&&Q.kh)Q.kh.drop();st.wipe();if(Q&&Q.off)Q.off();Q=null;for(const o of[...A.list()])A.drop(o);S.cheer=0;S.fightT=0;S.down=0}
 function go(n){clean();step=n;S.tale0=n;t=0;S.human=0;S.taleNight=1;hero.visible=true;S.fists=false;if(S.hp<=0||n===43)S.hp=X.maxHp();gun(n===46);armed(1);X.fade();st.black(0,.3);({41:hunt,42:camp,43:duel,44:oath,45:home,46:guest}[n]||hunt)();X.save();X.quest()}
 // ---- a warrior of the League: a figure of the army, its light, its place
 const men=(l,dt)=>{for(const m of l){if(m.gone)continue;m.w=(m.w||0)+dt*7*(m.v||0);army.put(m.x,(m.y??H(m.x,m.z))+(m.up||0),m.z,m.a,m.w,cl((m.v||0)/2.6),!!m.aim,m.fall||0,m.s||1.08,m.kneel||0,m.kick||0,m);if(m.kick)m.kick=max(0,m.kick-dt*5)}};
 const lampOf=(c=COLD,s=.55)=>{const g=new THREE.Group(),k=solid(new THREE.BoxGeometry(.13,.2,.13),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.6)})),h=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:c,...ADD,opacity:.5}));k.castShadow=false;h.scale.setScalar(s*3);h.renderOrder=6;g.add(k,h);k.userData.own=1;h.userData.own=1;return st.put(g)};
 const walkTo=(m,x,z,sp,dt)=>{const dx=x-m.x,dz=z-m.z,d=hypot(dx,dz);if(d<.35){m.v=0;return true}m.a+=wrap(atan2(dx,dz)-m.a)*min(1,dt*5);const s=min(d,sp*dt),p=free(m.x+dx/d*s,m.z+dz/d*s,.35);m.x=p[0];m.z=p[1];m.v=sp;return false};
 const turn=(m,x,z,dt,k=5)=>{m.a+=wrap(atan2(x-m.x,z-m.z)-m.a)*min(1,dt*k)};
 // prints on the ground: they are warm, and the armour sees warmth
 function prints(n,c=0x7a2008){const g=new THREE.CircleGeometry(.1,10);g.scale(.62,1.5,1);g.rotateX(-PI/2);const I=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:c,...ADD,polygonOffset:true,polygonOffsetFactor:-4}),n),M=new THREE.Object3D();I.count=0;I.frustumCulled=false;I.renderOrder=2;own(I);st.put(I);let k=0,sd=1;return{I,add(x,z,a){sd=-sd;const X_=x+cos(a)*.15*sd,Z_=z-sin(a)*.15*sd;M.position.set(X_,H(X_,Z_)+.045,Z_);M.rotation.set(-atan2(H(X_+sin(a)*.4,Z_+cos(a)*.4)-H(X_-sin(a)*.4,Z_-cos(a)*.4),.8),a+.12*sd,0,'YXZ');M.updateMatrix();I.setMatrixAt(k%n,M.matrix);k++;I.count=min(n,k);I.instanceMatrix.needsUpdate=true},wipe(){k=0;I.count=0}}}
 const shot=(m,hitK,sp=.25)=>{const h=hero.position,a=V(m.x+sin(m.a)*.93-cos(m.a)*.17,H(m.x,m.z)+(m.kneel>.4?1.1:1.54),m.z+cos(m.a)*.93+sin(m.a)*.17);m.kick=1;X.sfx('shot',.4,rnd(.8,.95),.03);X.flashAt(a,14,0xffb060);const e=V(h.x+rnd(-sp,sp),h.y+rnd(.9,1.7),h.z+rnd(-sp,sp));FX.shoot('tracer',{a,to:()=>e,c:[2.6,.7,.3],hit:p=>{FX.sparks(p,7,[2.6,1.3,.5],5,.07,.3);if(!step||S.dash>0||S.down>0||st.film||hero.position.distanceTo(p)>2.2)return;S.hp=max(X.maxHp()*.12,S.hp-X.maxHp()*hitK);S.shake=max(S.shake,.25);X.sfx('clang',.3,rnd(.8,1.1),.05)}})};

 // ===== 41: the hunt. One by one, from behind, by the lights. A lantern that has gone out calls the nearest of them
 function hunt(){clock(.92);const q=Q={men:[],hung:[],n:0,alarm:0,off(){}},[x0,z0]=trail(0),[sx,sz]=free(x0,z0,.8);st.stand(sx,sz,PI/2);S.camYaw=PI/2;S.camPitch=.2;S.dist=5.6;q.pr=prints(150);
  for(let d=3;d<112;d+=.8){const [x,z]=trail(d),[x2,z2]=trail(d+.8);q.pr.add(x+.5*sin(d*.4),z+.5*cos(d*.31),atan2(x2-x,z2-z))}
  // where they walk: along the trail, off to a side, how far the beat goes, whom he talks to
  [[24,3,6],[43,-4,7],[61,1.5,0],[63.5,-1.5,0],[82,4.5,7],[100,-2,6]].forEach(([d,o,r],i)=>{const [x,z]=trail(d),a=free(x-r*.4,z+o,.8),b=free(x+r*.6,z+o+(i%2?-r:r)*.8,.8);const m={i,x:a[0],z:a[1],a:i===2?0:PI/2,from:a,to:r?b:a,s_:'walk',st:rnd(0,2),see:0,k:0,lamp:lampOf()};if(i===2||i===3)m.pair=i===2?3:2;q.men.push(m)});
  const post=new Kit();for(const [d,o] of[[31,-3.5],[57,5.5],[90,-1]]){const [x,z]=trail(d),[a,b]=free(x,z+o,.7),y=H(a,b);post.a(C(.045,.06,2.3,7),0x2a2c30,[a,y+1.15,b]).a(C(.03,.03,.5,6),0x2a2c30,[a+.2,y+2.25,b],[0,0,PI/2]);const l=lampOf(COLD,.7);l.position.set(a+.42,y+2.02,b);q.hung.push({x:a+.42,z:b,y:y+2.02,on:1,l})}st.put(own(solid(post.geo(),std(0xffffff,{vertexColors:true,metalness:.6,roughness:.5}))));
  goal('Выследи Лигу Теней',{now:1});st.live({T:11,lk:3,look:[x0+24,z0+3],cues:told(say,'hunt',.5,6),end(){st.calm(()=>step===41&&!q.n&&say('Иди шагом. Бег они услышат. Подходи со спины.'))}})}
 // does a trunk stand between them
 const p0=V(),p1=V();function hidden(m){const h=hero.position;for(let i=1;i<7;i++){const k=i/7;p0.set(mix(m.x,h.x,k),0,mix(m.z,h.z,k));p0.y=H(p0.x,p0.z);p1.copy(p0);X.push(p1,.05);if(p1.distanceToSquared(p0)>.0004)return true}return false}
 function huntTick(dt){const q=Q,h=hero.position;q.alarm-=dt;S.regT=1;
  // he does not leave the wood
  {const x=cl(h.x,W0-9,W0+122),z=cl(h.z,ZL-30,ZL+30);if(x!==h.x||z!==h.z){h.x=x;h.z=z}}
  const run=S.pace>7||S.dash>0;q.ck=(q.ck||0)-dt;const look=q.ck<=0;if(look)q.ck=.2;
  for(const m of q.men){if(m.dead)continue;m.st+=dt;const D=hypot(h.x-m.x,h.z-m.z),to=atan2(h.x-m.x,h.z-m.z),off=abs(wrap(to-m.a));
   if(m.s_==='walk'){if(m.pair!==undefined&&!q.men[m.pair].dead&&q.men[m.pair].s_==='walk'){const o=q.men[m.pair];m.v=0;turn(m,o.x,o.z,dt)}else{const g=m.k?m.to:m.from;if(m.from===m.to){m.v=0;m.a+=.5*sin(t*.5+m.i)*dt}else if(m.wait>0){m.wait-=dt;m.v=0;m.a+=.7*sin(m.st*1.3)*dt}else if(walkTo(m,...g,1.15,dt)){m.k^=1;m.wait=rnd(2,3.4)}}}
   else if(m.s_==='hear'){m.v=0;turn(m,m.hx,m.hz,dt,4);if(m.st>3){m.s_='walk'}}
   else if(m.s_==='check'){if(walkTo(m,m.L.x-.5,m.L.z,1.7,dt)||m.st>14){m.s_='light';m.st=0;m.v=0}}
   else if(m.s_==='light'){turn(m,m.L.x+.4,m.L.z,dt);if(m.st>5.5){m.L.on=1;m.s_='walk';m.st=0;X.sfx('chip',.3,1.6,.1)}}
   if(q.kill||q.alarm>0)continue;
   if(run&&D<10&&m.s_==='walk'){m.s_='hear';m.st=0;m.hx=h.x;m.hz=h.z;if(!m.hd){m.hd=1;X.sfx('hsniff',.3,1.5,.1)}}
   if(look){const lit=q.hung.some(l=>l.on&&hypot(l.x-h.x,l.z-h.z)<5),R=(run?14:S.pace>1?9:5.5)*(lit?1.35:1);m.eye=D<R&&off<(D<3?1.25:.95)&&m.s_!=='light'&&!hidden(m)}
   m.see=cl(m.see+dt*(m.eye?(D<4?2:1.05):-.6),0,1);if(m.eye&&m.see>.25){m.v=0;turn(m,h.x,h.z,dt,3);if(!m.wn){m.wn=1;X.beep(900,.08,'sine',.05,1)}}else if(!m.eye)m.wn=0;if(m.see>=1){alarm(m);break}}
  // two of them talk, and he may hear it
  {const a=q.men[2],b=q.men[3];if(!q.heard&&!a.dead&&!b.dead&&hypot(h.x-a.x,h.z-a.z)<17&&!S.talkOn){q.heard=1;say('Воин Лиги: «Кхаэз отрубил ему руку за один промах».','Воин Лиги: «Тише. Он узнает».')}}
  if(q.n>=2&&!q.v1&&!S.talkOn){q.v1=1;say('Голос в доспехах: «Погаси фонарь, и он придёт его зажечь».')}
  if(q.n>=6&&!q.v2&&!S.talkOn){q.v2=1;say('Лес чист. Впереди чужой свет.')}
  lights(dt)}
 function lights(dt){const q=Q,h=hero.position,L=[];for(const m of q.men){const o=m.lamp;if(!o)continue;o.visible=!m.dead&&!(q.alarm>0)||!!m.roll;if(!o.visible)continue;if(!m.roll){const a=m.a-.9;o.position.set(m.x+sin(a)*.5,H(m.x,m.z)+.78+.03*sin((m.w||0)*2),m.z+cos(a)*.5)}L.push([o.position.x,o.position.y+.35,o.position.z,m.roll||1])}
  for(const l of q.hung){l.l.visible=!!l.on;if(l.on)L.push([l.x,l.y,l.z,1])}L.sort((a,b)=>hypot(a[0]-h.x,a[2]-h.z)-hypot(b[0]-h.x,b[2]-h.z));for(const i of[0,1]){const l=L[i];if(l)st.light(i,l[0],l[1],l[2],COLD,15*l[3],13);else st.light(i,h.x,h.y+3,h.z,COLD,0)}}
 function alarm(m){const q=Q,h=hero.position;q.alarm=5;X.beep(1900,.35,'sine',.12,1.25);X.beep(2300,.5,'sine',.1,.8);X.banner('Он свистнул. Огни погасли');for(const o of q.men){if(o.dead)continue;o.see=0;o.eye=false;o.wn=0;if(hypot(o.x-h.x,o.z-h.z)<34){o.v=0;o.a=atan2(h.x-o.x,h.z-o.z);o.aim=1;for(let i=0;i<3;i++)st.after(.5+i*.5+rnd(0,.3),()=>{if(!o.dead){o.a=atan2(h.x-o.x,h.z-o.z);shot(o,.05)}});st.after(2.6,()=>{if(o.dead)return;st.smoke(V(o.x,H(o.x,o.z),o.z),12,0x1c1a1e,1);const f=free(o.from[0]+rnd(-3,3),o.from[1]+rnd(-3,3),.8);o.x=f[0];o.z=f[1];o.aim=0;o.s_='walk';o.st=0})}}st.after(3,()=>{for(const l of q.hung)l.on=1;if(!q.v3){q.v3=1;say('Голос в доспехах: «Спрячься за деревом. Они устанут искать».')}})}
 // the last thing he sees is one red eye
 function quiet(m){const q=Q,a=m.a,x=m.x,z=m.z,y=H(x,z),bx=x-sin(a)*1.1+cos(a)*.42,bz=z-cos(a)*1.1-sin(a)*.42,L=m.lamp;m.v=0;q.kill=m;const lx=x+sin(a-.6)*.9,lz=z+cos(a-.6)*.9,p=[bx,H(bx,bz),bz,a];
  // he steps up from behind, one grip, and the light rolls away over the ground. The next step is his own again
  st.live({T:3.4,pin:T=>T<.95?p:null,cues:[[.02,()=>{X.king.eyes&&X.king.eyes.flare&&X.king.eyes.flare(4);X.beep(60,.4,'sine',.25,.6)}],[.5,()=>{X.sfx('hit',.6,.6,.05);X.thud(.6,60);S.shake=.25;m.dead=1;m.roll=1;L.position.set(lx,H(lx,lz)+.1,lz);L.rotation.z=1.4;st.smoke(V(x,y,z),8,0x18161c,.8)}],[.95,()=>{q.kill=null;q.n++;X.quest();if(q.n===1)say('Голос в доспехах: «Один».')}],[2.9,()=>X.sfx('breath',.25,.6,.05)]],run(T,dt){S.cheer=T<.9?2:0;if(T>.5){m.fall=min(1,(m.fall||0)+dt*2.6);m.roll=max(.06,(1-sm((T-1)/1.8))*(.7+.3*sin(T*37)))}},end(){m.dead=1;m.fall=1;m.roll=0}})}

 // ===== the clearing: the ship lies where it fell
 function ship(){const [cx,cz]=[CAMP[0]+30,CAMP[1]],y=H(cx,cz),g=st.put(new THREE.Group()),hull=std(0x1c2028,{map:metalTex,metalness:.85,roughness:.42}),lit=new THREE.MeshBasicMaterial({color:0x4aa8e0}),hot=new THREE.MeshBasicMaterial({color:0xff5a20});g.position.set(cx,y,cz);
  const k=new Kit(),b=new THREE.CylinderGeometry(1,6.2,34,8,6);{const p=b.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/34+.5;p.setX(i,p.getX(i)*(1+.35*sin(v*3)));p.setZ(i,p.getZ(i)*.62)}}b.rotateX(PI/2);b.computeVertexNormals();k.a(b,0xffffff,[0,2.4,0]);
  for(const s of[-1,1]){k.a(B(7,.35,9),0x4a505a,[s*6.4,2.4,-10],[0,s*.5,s*-.22]).a(C(1.25,1.5,7,10),0x5c626c,[s*4.4,2.6,-14],[PI/2,0,0]).a(B(.3,3.6,5),0x4a505a,[s*3.4,5.6,-12],[.4,0,s*.35])}for(let i=0;i<9;i++)k.a(T(5.6-i*.45,.09,5,20),0x8a8e98,[0,2.4,-13+i*3],[0,0,0],[1.18,.66,1]);k.a(C(.06,.1,5,6),0xa0a4ac,[1,8,-4],[.2,0,.25]).a(C(.05,.08,3.6,6),0xa0a4ac,[-.8,7.5,-6],[-.3,0,-.2]);
  // the ramp towards the clearing
  k.a(B(7.5,.22,3.6),0x50565f,[-8.4,.95,0],[0,0,.2]).a(B(.6,4,.5),0x5c626c,[-5.3,3,2.1]).a(B(.6,4,.5),0x5c626c,[-5.3,3,-2.1]).a(B(.7,.5,4.7),0x5c626c,[-5.3,5,0]);const m=solid(planar(k.geo(),.3),Object.assign(hull,{vertexColors:true}));m.rotation.z=.05;g.add(m);
  const l=new Kit().a(B(.1,3.3,3.5),0xffffff,[-5.42,2.7,0]);for(let i=0;i<7;i++)l.a(B(.08,.09,1.7),0xffffff,[-5.9+.36*abs(i-3),1.6,-9+i*3.1+(i>3?1:0)*1.2],[0,.1*(i-3),0]);g.add(new THREE.Mesh(l.geo(),lit));const r=new Kit();for(const s of[-1,1])r.a(new THREE.CircleGeometry(1.2,18),0xffffff,[s*4.4,2.6,-17.55],[0,PI,0]);g.add(new THREE.Mesh(r.geo(),hot));
  // the earth it has thrown up, and the scorched ground
  const rk=std(0x4a4038,{map:rockTex,roughness:1});for(let i=0;i<22;i++){const a=i/22*2*PI;if(abs(wrap(a+PI/2))<.35)continue;const X_=sin(a)*8.6,Z_=cos(a)*17,o=solid(boulder(.9+.8*abs(sin(i*2.3)),40+i,2),rk);o.position.set(X_,H(cx+X_,cz+Z_)-y+.1,Z_);g.add(o)}
  const sc=new THREE.PlaneGeometry(56,50,34,30);sc.rotateX(-PI/2);{const p=sc.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(cx-14+p.getX(i),cz+p.getZ(i))-y+.05)}const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),gr=c.createRadialGradient(64,64,8,64,64,63);gr.addColorStop(0,'#fff');gr.addColorStop(.65,'#bbb');gr.addColorStop(1,'#000');c.fillStyle=gr;c.fillRect(0,0,128,128);const s=new THREE.Mesh(sc,std(0x0c0a09,{alphaMap:new THREE.CanvasTexture(cv),transparent:true,opacity:.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));s.position.x=-14;s.receiveShadow=true;s.renderOrder=1;g.add(s);own(g);
  return{lit,hot,x:cx,z:cz,y}}
 const keepOut=()=>{const h=hero.position;if(h.x>CAMP[0]+20.6&&abs(h.z-CAMP[1])<19)h.x=CAMP[0]+20.6;const dx=h.x-CAMP[0],dz=h.z-CAMP[1],d=hypot(dx,dz);if(d>19.5){h.x=CAMP[0]+dx/d*19.5;h.z=CAMP[1]+dz/d*19.5}};

 // ---- Khaez: the leader. One set of meshes draws him and his false shadows alike
 function makeKhaez(n){const g=st.put(new THREE.Group()),M=new THREE.Matrix4(),L=new THREE.Matrix4(),mk=(G,m)=>{const o=new THREE.InstancedMesh(G,m,n);o.frustumCulled=false;o.castShadow=true;o.count=0;o.userData.own=1;g.add(o);return o};
  const kin=army.twin(g,n),rest={tint:[.62,.3,.3],glow:1.35,no:['gun','sc1','sc2','sd1','sd2','kat'],blades:.35},bare={...rest,blades:1};
  const bl=ninjaBlade(.66,.046),bm=bladeStuff(0xff2a10),blades=[0,1].map(()=>mk(bl.clone(),bm));
  const mask=mk(new Kit().a(K(.032,.42,6),0xffffff,[.11,1.97,.02],[-.35,0,-.42]).a(K(.032,.42,6),0xffffff,[-.11,1.97,.02],[-.35,0,.42]).a(K(.085,.24,5),0xffffff,[0,1.63,.12],[3.0,0,0]).a(K(.02,.12,4),0xffffff,[.05,1.63,.18],[3.4,0,.2]).a(K(.02,.12,4),0xffffff,[-.05,1.63,.18],[3.4,0,-.2]).geo(),std(0x34100e,{metalness:.75,roughness:.45}));const horn=mk(new Kit().a(SP(.14,10,6),0xffffff,[.27,1.5,0],[0,0,-.5],[1.2,.5,1]).a(SP(.14,10,6),0xffffff,[-.27,1.5,0],[0,0,.5],[1.2,.5,1]).a(K(.035,.26,5),0xffffff,[.38,1.58,0],[0,0,-.9]).a(K(.035,.26,5),0xffffff,[-.38,1.58,0],[0,0,.9]).geo(),mask.material);
  const cp=new THREE.PlaneGeometry(.75,1.25,6,8);{const p=cp.attributes.position;for(let i=0;i<p.count;i++){const v=.625-p.getY(i),x=p.getX(i);p.setXYZ(i,x*(.7+.5*v),1.5-v,-.17-.28*v*v-.05*sin(x*16)*v)}cp.computeVertexNormals()}const cape=mk(cp,std(0x2a0c0c,{side:THREE.DoubleSide,roughness:1}));
  const hold=[0,1].map(grip);
  return{drop:()=>kin.drop(),draw(L_){kin.begin();let k=0;for(const f of L_){if(f.gone)continue;const r=kin.put(f.x,H(f.x,f.z)+(f.up||0),f.z,f.a,f.w||0,cl((f.v||0)/3),false,f.fall||0,1.22,f.kneel||0,0,f,f.aim!==0?bare:rest);if(r<0)continue;kin.at(r,'head',M);mask.setMatrixAt(k,M);kin.at(r,'chest',M);cape.setMatrixAt(k,M);horn.setMatrixAt(k,M);blades.forEach((b,i)=>b.setMatrixAt(k,L.multiplyMatrices(kin.at(r,i?'haR':'haL',M),hold[i])));k++}kin.end();for(const o of[mask,cape,horn,...blades]){o.count=k;o.instanceMatrix.needsUpdate=true}}}}

 // the people of the camp: ten who are afraid, four who love the whip
 function crowd(){const L=[];for(let i=0;i<10;i++){const s=i<5?-1:1,k=i%5;L.push({x:CAMP[0]-6+k*3.1,z:CAMP[1]+s*(5.6+.5*(k%2)),a:s<0?0:PI,s:1.05})}for(let i=0;i<4;i++)L.push({x:CAMP[0]+15+(i%2)*1.6,z:CAMP[1]+[-5,-3.6,3.6,5][i],a:-PI/2,loyal:1,s:1.12});return L}
 const campLights=(k=1)=>{st.light(0,CAMP[0]+21,H(CAMP[0]+21,CAMP[1])+4.2,CAMP[1],0x7ac0f0,62*k,32);st.light(1,CAMP[0]-3,H(...CAMP)+4.5,CAMP[1]-1,0xffa060,(26+5*sin(t*9))*k,24)};
 function setCamp(q){q.ship=ship();q.men=crowd();q.pr=prints(90,0x9a2a0a);q.kh=makeKhaez(6);const [x,z]=CAMP;/* a fire that burns blue at the root */q.f=st.fire(x-3,H(x-3,z),z,1.1);clock(.94)}

 // ===== 42: he looks from the dark. The chief punishes one of his own
 function camp(){const q=Q={phase:0,off(){}};setCamp(q);const [x,z]=CAMP,y=H(x,z),kx=x+3,K_=q.k={x:x+17,z,a:-PI/2,aim:0};q.bad={x:kx-3.2,z,a:PI/2,kneel:1,s:1.05};q.men.push(q.bad);const e=free(x-27,z+2,.8);st.here(e[0],e[1],atan2(x-e[0],z-e[1]),16);S.camYaw=atan2(x-hero.position.x,z-hero.position.z);q.edge=e;q.phase=1;goal('Посмотри, кто там',{now:1});
  // it all goes on before his eyes, and he may step into the light whenever he wants
  q.show=st.live({T:27,lk:3,look:[x+3,z],cues:[...told(say,'camp',.6,6,13,21),[3.4,()=>X.sfx('clang',.3,.5,.1)],[15.8,()=>{X.sfx('sword',.6,1.2,.05)}],[16.3,()=>{X.sfx('hit',.6,.8,.05);S.shake=.25;q.bad.kneel=0;q.cut=1;FX.sparks(V(q.bad.x,H(q.bad.x,z)+1.2,z),14,[1.6,.1,.05],3,.07,.5)}]],
   run(T,dt){K_.w=(K_.w||0)+dt*5*(K_.v||0);if(T>.6&&K_.x>kx){K_.v=2.4;K_.x=max(kx,K_.x-2.4*dt);if(K_.x<=kx)K_.v=0}K_.aim=T>14.4&&T<18.4?1:0;if(q.cut){q.bad.fall=min(1,(q.bad.fall||0)+dt*1.6)}
    // the afraid step back, the four do not move
    if(T>16.6&&T<18.4)for(const m of q.men)if(!m.loyal&&m!==q.bad){const s=m.z<z?-1:1;m.z+=s*dt*.7;m.v=.7}if(T>=18.4)for(const m of q.men){m.v=0;if(!m.loyal&&m!==q.bad)m.kneel=.22*sm((T-19)/2)}},
   end(){q.bad.fall=1;q.bad.kneel=0;K_.x=kx;K_.v=0;K_.aim=0;for(const m of q.men)m.v=0;q.seen_=1;if(q.phase===1)goal('Выйди к ним на свет',{now:1})}})}
 function step42(dt){const q=Q,h=hero.position;campLights();if(q.phase!==1)return;const d=hypot(h.x-CAMP[0],h.z-CAMP[1]);if(h.x<CAMP[0]-52||abs(h.z-CAMP[1])>40){st.stand(q.edge[0],q.edge[1],PI/2);X.fade()}if(d<20.5)light42()}
 // he comes into their light. Fourteen barrels go up, and only four of them fire
 function light42(){const q=Q;if(q.phase!==1)return;q.phase=2;noGoal();if(q.show)st.finish(q.show);const [x,z]=CAMP,y=H(x,z),K_=q.k;st.live({T:12.6,lk:2.4,look:[x+3,z],cues:[[.3,()=>{for(const m of q.men)if(m!==q.bad){m.kneel=0;m.aim=1}X.sfx('reload',.5,.9,.1);X.sfx('clang',.3,1.4,.1)}],[2,()=>{for(const m of q.men)if(m.loyal)for(let i=0;i<3;i++)st.after(i*.35+rnd(0,.2),()=>shot(m,.02))}],...told(say,'light',3,7),[4.4,()=>{for(const m of q.men)if(!m.loyal)m.aim=0}],[10.2,()=>{X.sfx('sword',.7,1.1,.05);K_.aim=1}],[11.8,()=>st.smoke(V(K_.x,y,z),40,0x141216,1.5,2.4)]],run(T,dt){const h=hero.position;for(const m of q.men)if(m!==q.bad)turn(m,h.x,h.z,dt,4);K_.a+=wrap(atan2(h.x-K_.x,h.z-K_.z)-K_.a)*dt*4;if(T>7.4&&hypot(h.x-K_.x,h.z-K_.z)>4){K_.v=1.4;K_.w=(K_.w||0)+dt*7;K_.x+=sin(K_.a)*dt*1.4;K_.z+=cos(K_.a)*dt*1.4}else K_.v=0},
   end(){go(43)}})}

 // ===== 43: Khaez. Five of him go round; only one of them has weight
 function duel(){const q=Q={phase:0,off(){for(const f of q.F||[])if(f.z_&&X.zombies.includes(f.z_))X.gone(f.z_)}};setCamp(q);const [x,z]=CAMP;for(const m of q.men){const a=atan2(m.x-x,m.z-z);if(!m.loyal){m.x=x+sin(a)*17.6;m.z=z+cos(a)*17.6;if(m.x>x+12)m.x=x+12;m.a=a+PI;m.kneel=.2}}st.here(x-7,z,PI/2,15);S.camPitch=.24;S.dist=6.6;S.shuf=0;
  q.F=[];q.real=0;const cut=(i,d)=>{const q=Q;if(!q||q.over)return 0;const f=q.F[i];if(f.gone)return 0;if(i===q.real){const n=(q.s==='open'?64:46)*cl(d/90,.7,1.6);X.hammerSnd('flesh',.5);FX.sparks(V(f.x,H(f.x,f.z)+1.3,f.z),10,[2.2,.3,.1],4,.08,.35);if(q.s==='circle'){q.s='open';q.st=0;pop(1);X.sfx('groan',.5,1.2,.05)}return n}if(q.s==='circle')wrong(i);return 0};
  for(let i=0;i<5;i++){const f={x,z,a:0,gone:1,w:0};f.z_=target(X,x,z,{n:i?null:'Кхаэз',hp:1000,size:1.15,hit:d=>cut(i,d)});q.F.push(f)}q.real=0;q.blades=[];q.s='wait';q.st=0;q.snd=0;
  goal('Одолей Кхаэза',{now:1,then:()=>{if(step===43)say('Голос в доспехах: «Тень не оставляет следов. Смотри на землю и слушай».')}});st.after(1.2,()=>{if(step===43)round()})}
 const pop=all=>{const q=Q;q.F.forEach((f,i)=>{if(f.gone||i===q.real&&all)return;f.gone=1;st.smoke(V(f.x,H(f.x,f.z),f.z),9,0x18161c,.8)})};
 // the smoke closes round the king and opens on five shapes. The life of all of them is one, so the bar is always his
 function round(){const q=Q,h=hero.position,rl=q.F[0].z_;q.s='smoke';q.st=0;pop(0);st.smoke(V(h.x,h.y,h.z),46,0x121015,1.7,3);X.sfx('wraith',.5,.7,.1);const low=rl.hp<520;st.after(1,()=>{if(step!==43||q.over)return;const a0=rnd(0,6.28);q.slot=[0,1,2,3,4].sort(()=>random()-.5);q.F.forEach((f,i)=>{f.off=a0+q.slot[i]*2*PI/5;f.r=6.6;f.gone=0;f.pop=0});q.dir=random()<.5?-1:1;q.s='circle';q.st=0;q.T=low?6:7.6;q.pr.wipe()})}
 function wrong(i){const q=Q,f=q.F[i],r=q.F[q.real];f.gone=1;st.smoke(V(f.x,H(f.x,f.z),f.z),18,0x18161c,1.1,2);X.sfx('wraith',.6,1.6,.05);r.z_.hp=min(r.z_.max,r.z_.hp+28);q.wr=(q.wr||0)+1;if(q.wr===1||q.wr%4===0)X.banner('Обманка. Пока ты бил дым, он отдышался');throwB(q.real,3);q.s='after';q.st=0}
 // blades that fly slowly enough to be stepped out of
 function throwB(i,n){const q=Q,f=q.F[i],h=hero.position,a=atan2(h.x-f.x,h.z-f.z);X.sfx('swing',.6,1.5,.05);for(let k=0;k<n;k++){const an=a+(k-(n-1)/2)*.24,o=new THREE.Mesh(q.bg||(q.bg=new Kit().a(B(.5,.02,.07),0xffffff).a(B(.07,.02,.5),0xffffff).geo()),q.bm||(q.bm=std(0xd8dce8,{metalness:.9,roughness:.2,emissive:0x6a1408})));o.userData.keep=1;o.scale.setScalar(1.3);o.position.set(f.x,H(f.x,f.z)+1.25,f.z);st.put(o);q.blades.push({o,a:an,t:0})}}
 function duelTick(dt){const q=Q,h=hero.position,rl=q.F[0],z0=rl.z_,low=z0.hp<520,last=z0.hp<230;q.st+=dt;S.fightT=2;keepOut();const dim=q.over?1:low?.28:1;q.dim=(q.dim??1)+(dim-(q.dim??1))*min(1,dt*2);campLights(q.dim);st.light(1,h.x-1.6,h.y+4.4,h.z+1.8,0xffb888,30*mix(.45,1,q.dim),20);if(low&&!q.v1){q.v1=1;say('Кхаэз: «Гасите свет!»');X.sfx('flame',.4,.6,.1)}if(q.over)return;
  if(z0.hp<=1){fall();return}
  const T_=q.st;
  if(q.s==='circle'){const k=T_/q.T;q.F.forEach((f,i)=>{if(f.gone)return;f.off+=q.dir*dt*(low?1.05:.8);const r=f.r=mix(6.6,2.7,sm(k*1.5))+.4*sin(t*1.7+i*2);const tx=h.x+sin(f.off)*r,tz=h.z+cos(f.off)*r;const mv=hypot(tx-f.x,tz-f.z);if(T_<.05||mv>9){f.x=tx;f.z=tz}else{const s=min(mv,dt*8.5);if(mv>.01){f.x+=(tx-f.x)/mv*s;f.z+=(tz-f.z)/mv*s}}f.v=3;f.w+=dt*11;f.a=atan2(h.x-f.x,h.z-f.z)+.5*q.dir});
   // he alone has weight: a print, a breath of dust, a sound under the foot
   if((q.snd-=dt)<=0){q.snd=.26;q.pr.add(rl.x,rl.z,atan2(cos(rl.off)*q.dir,-sin(rl.off)*q.dir));st.dust(V(rl.x,H(rl.x,rl.z)-.1,rl.z),1,0x5a5048,.4);const pan=cl(sin(atan2(rl.x-h.x,rl.z-h.z)-S.camYaw)*-1,-1,1);X.sfx('st_wood',.34,1.5,.02,pan)}
   if(k>=1){throwB(0,low?5:3);q.s='after';q.st=0}}
  else if(q.s==='after'){for(const f of q.F){f.v=0;f.a+=wrap(atan2(h.x-f.x,h.z-f.z)-f.a)*min(1,dt*8)}if(T_>.8){last?lunge0():round()}}
  else if(q.s==='open'){rl.v=0;rl.kneel=.55*sm(T_*5);rl.aim=0;if(T_>(low?2.3:2.8)){rl.kneel=0;rl.aim=1;last?lunge0():round()}}
  // the last of it: no shadows left, he comes himself
  else if(q.s==='aim'){rl.v=0;rl.a+=wrap(atan2(h.x-rl.x,h.z-rl.z)-rl.a)*min(1,dt*9);rl.kneel=.4*sm(T_*3);if(T_>.75){q.s='lunge';q.st=0;q.la=rl.a;rl.kneel=0;X.sfx('sword',.8,1.3,.03);q.lh=0}}
  else if(q.s==='lunge'){const s=26*dt;rl.x+=sin(q.la)*s;rl.z+=cos(q.la)*s;rl.v=5;rl.w+=dt*22;rl.fall=-.16;q.pr.add(rl.x,rl.z,q.la);if(random()<.7)st.smoke(V(rl.x,H(rl.x,rl.z),rl.z),1,0x18161c,.8);if(!q.lh&&hypot(rl.x-h.x,rl.z-h.z)<1.5){q.lh=1;hurt(.18,rl.x,rl.z)}const dx=rl.x-CAMP[0],dz=rl.z-CAMP[1],d=hypot(dx,dz);if(T_>.5||d>18.4){rl.fall=0;q.s='open';q.st=0;X.sfx('chip',.5,.8,.05)}}
  // the four who are loyal fire out of the dark in the second half; a red point tells where
  if(low&&!last&&(q.sn=(q.sn??3)-dt)<=0){q.sn=4.4;const m=q.men.filter(m=>m.loyal)[random()*4|0];m.a=atan2(h.x-m.x,h.z-m.z);m.aim=1;q.dot=m;q.dt=1.15;X.beep(1500,.05,'sine',.05,1)}
  if(q.dot){q.dt-=dt;q.dot.a=atan2(h.x-q.dot.x,h.z-q.dot.z);if(q.dt<=0){shot(q.dot,.07,.1);q.dot=null}}
  for(const b of[...q.blades]){b.t+=dt;const p=b.o.position;p.x+=sin(b.a)*11*dt;p.z+=cos(b.a)*11*dt;p.y=H(p.x,p.z)+1.2;b.o.rotation.y+=dt*24;if(!b.hit&&hypot(p.x-h.x,p.z-h.z)<.7&&S.dash<=0&&h.y-H(h.x,h.z)<.9){b.hit=1;S.hp-=X.maxHp()*.06;X.sfx('clang',.4,1.1,.03);S.shake=max(S.shake,.3);FX.sparks(p,10,[2.6,1.2,.4],5,.08,.3);b.t=9}if(b.t>2.2){q.blades.splice(q.blades.indexOf(b),1);scene.remove(b.o)}}
  q.F.forEach(f=>{f.z_.g.position.set(f.x,H(f.x,f.z)+(f.gone?40:0),f.z);f.z_.fy=f.z_.g.position.y})}
 function lunge0(){const q=Q,h=hero.position,rl=q.F[0];pop(1);rl.gone=0;const a=rnd(0,6.28);st.smoke(V(rl.x,H(rl.x,rl.z),rl.z),16,0x18161c,1.1);let x=h.x+sin(a)*8.5,z=h.z+cos(a)*8.5;const d=hypot(x-CAMP[0],z-CAMP[1]);if(d>16){x=CAMP[0]+(x-CAMP[0])*16/d;z=CAMP[1]+(z-CAMP[1])*16/d}rl.x=x;rl.z=z;rl.aim=1;st.smoke(V(x,H(x,z),z),16,0x18161c,1.1);q.s='aim';q.st=0;if(!q.v2){q.v2=1;say('Кхаэз: «Тогда лицом к лицу».')}}
 function hurt(k,x,z){const h=hero.position;if(S.dash>0||S.down>0||S.hp<=0)return;S.hp-=X.maxHp()*k;X.hurt&&X.hurt();S.shake=max(S.shake,.7);X.thud(.9,42);X.sfx('hit',.7,.8,.05);S.dash=.2;S.dashAll=.2;S.dashDir=atan2(h.x-x,h.z-z)}
 let last_=null;function fall(){const q=Q;q.over=1;last_=[q.F[0].x,q.F[0].z];S.shake=.6;st.after(.7,()=>go(44));pop(1);q.F[0].kneel=1;q.F[0].aim=0;X.sfx('groan',.6,.8,.05);S.slash=0}

 // ===== 44: what he says before he dies, the silence, and the knees that bend one after another
 function oath(){const q=Q={phase:0,off(){}};setCamp(q);const [x,z]=CAMP,y=H(x,z);clock(.95);st.here(x-1,z,PI/2,19);const h=hero.position,f0=last_||[x+1.6,z],K_=q.k={x:f0[0],z:f0[1],a:atan2(h.x-f0[0],h.z-f0[1]),kneel:1,aim:0};last_=null;/* they come together round the place where he stands */const cx=cl(h.x,x-7,x+4),cz=cl(h.z,z-6,z+6);q.men.forEach((m,i)=>{const a=-1.3+i/13*2.6+(i%2?.06:0),r=9.4+(i%2)*2;m.a0=PI/2+a*1.15;m.hx=cx+sin(m.a0)*r*.8;m.hz=cz+cos(m.a0)*r;m.x=cx+sin(m.a0)*(r+9);m.z=cz+cos(m.a0)*(r+9);if(m.x>x+19)m.x=x+19;m.a=m.a0+PI;m.vis=0;m.gone=1;m.at=9.6+i*.25;m.kn=14+[3,0,7,1,9,4,11,2,6,12,5,8,13,10][i]*.62});
  st.live({T:27,lk:2.4,look:[K_.x,K_.z],cues:[[.4,()=>X.sfx('breath',.4,.6,.05)],...told(say,'league',1,13.4,21),[7,()=>{X.sfx('drop',.5,.8,.05);q.f0=1}],[7.8,()=>{st.smoke(V(K_.x,y,K_.z),30,0x0c0a0e,1.5,1);K_.gone=1}]],
   run(T,dt){const h=hero.position;if(q.f0)K_.fall=min(1,(K_.fall||0)+dt*2);for(const m of q.men){if(T>m.at){m.gone=0;const d=hypot(m.hx-m.x,m.hz-m.z);if(d>.2){m.v=1.9;const s=min(d,1.9*dt);m.x+=(m.hx-m.x)/d*s;m.z+=(m.hz-m.z)/d*s}else{m.v=0;turn(m,h.x,h.z,dt,3)}}if(T>m.kn){if(!m.k_){m.k_=1;X.sfx('clang',.16,rnd(.5,.7),.02);X.thud(.18,70)}m.v=0;m.kneel=min(1,(m.kneel||0)+dt*2.2)}}},
   end(){q.phase=1;K_.gone=1;for(const m of q.men){m.gone=0;m.x=m.hx;m.z=m.hz;m.v=0;m.kneel=1}X.offer('Они ждут твоего слова',[{i:'🗡',n:'Принять их клятву',d:'Они встанут рядом с тобой',f:'',k:1},{i:'🚪',n:'Отпустить тех, кто хочет уйти',d:'Никто не останется из страха',f:'',k:2}],'tale')}})}
 function answer(k){const q=Q;if(step!==44||!q||q.phase!==1)return;q.phase=2;q.t=0;say(...(k===1?['Эйрик: «Встаньте. У меня служат стоя».','Сай-Рэн: «Он держал нас в клетке. Ты сломал клетку. Лига служит тому, кто сильнее страха».']:['Эйрик: «Кто хочет уйти, пусть идёт. Я не держу».','Никто не двигается.','Сай-Рэн: «Нам впервые дали выбрать. Лига служит тому, кто сильнее страха. Мы остаёмся».']));st.after(3.4,()=>{q.up=1})}
 function step44(dt){const q=Q;campLights(.6);keepOut();if(q.up)for(const m of q.men){m.kneel=max(0,m.kneel-dt*rnd(.5,1.4))}if(q.phase===2){q.t+=dt;if(q.t>5&&!S.talkOn)go(45)}}

 // ===== 45: light without smoke, and stone where the stakes stood
 // the ring of stakes stands round them as the player built it (ring.js); here is only what the League has brought
 function yard(q){const c=A.VC();
  // lamps of the League on thin posts
  const p=new Kit();q.lamps=[[-1.5,22.4],[4.9,22.8],[-2.3,13.4],[4.8,12.4],[-6.5,13],[9,8.6]].map(([a,b])=>{const x=c[0]+a,z=c[1]+b,y=H(x,z);p.a(C(.05,.08,3.4,8),0x3a3e46,[x,y+1.7,z]).a(B(.7,.06,.16),0x3a3e46,[x+.3,y+3.4,z]);const l=lampOf(0xe4f0ff,1.1);l.position.set(x+.55,y+3.26,z);l.children[0].scale.set(2.4,.5,1);l.visible=false;return l});
  // three crates
  q.cr=[[-.7,18.6],[1.4,19.2],[3.5,18.6]].map(([a,b],i)=>{const x=c[0]+a,z=c[1]+b,y=H(x,z);p.a(B(1.25,.6,.8),0x2a3038,[x,y+.3,z],[0,.12*(i-1),0]).a(B(1.3,.07,.85),0x4a525e,[x,y+.62,z],[0,.12*(i-1),0]);return{x,z,y,on:1}});st.put(own(solid(p.geo(),std(0xffffff,{vertexColors:true,metalness:.55,roughness:.5}))));
  const m=std(0x22262e,{metalness:.8,roughness:.35}),gl=new THREE.MeshBasicMaterial({color:0x4ac0ff}),item=[new Kit().a(B(.9,.12,.08),0xffffff,[0,.08,0]).a(B(.34,.2,.07),0xffffff,[-.34,.03,0]).a(C(.025,.025,.5,8),0xffffff,[.62,.1,0],[0,0,PI/2]).a(B(.09,.26,.06),0xffffff,[.08,-.08,0],[0,0,.2]).a(C(.03,.03,.3,8),0xffffff,[.05,.19,0],[0,0,PI/2]),new Kit(),new Kit()];for(let i=0;i<4;i++)for(let j=0;j<2;j++)item[1].a(B(.34,.02,.06),0xffffff,[-.36+i*.24,.02,j*.2-.1],[0,j*1.57+i,0]).a(B(.06,.02,.34),0xffffff,[-.36+i*.24,.02,j*.2-.1],[0,j*1.57+i,0]);for(let i=0;i<4;i++)item[2].a(SP(.1,10,8),0xffffff,[-.33+i*.22,.1,0]).a(C(.03,.03,.08,6),0xffffff,[-.33+i*.22,.22,0]);q.cr.forEach((o,i)=>{o.o=own(solid(item[i].geo(),m.clone(),o.x,o.y+.7,o.z));st.put(o.o);const b=new THREE.Mesh(new THREE.BoxGeometry(1,.03,.03),gl);b.position.set(o.x,o.y+.5,o.z-.43);own(b);st.put(b)});
  q.men=[[-2.1,21.4],[-1.1,23.2],[4.9,21.2],[4.1,23.4],[-2.2,19.4],[5,19.2],[-1.5,11],[5.2,10.8]].map(([a,b])=>({x:c[0]+a,z:c[1]+b,a:PI,s:1.05}));q.c=c}
 const VILL=[['ingrid',.6,14.6,.97],['torstein',-1.5,15.3,.97],['arne',2.5,13.9,.72],['solveig',3.3,14.4,.7],['hakon',4.7,15.2,1.05],['bjorn',-2.2,12.8,1.03],['tora',-.5,12.9,.92]];
 function people(q){const c=q.c;q.pl=VILL.map(([k,a,b,s])=>{const o=A.fig(k,c[0]+a,c[1]+b);o.g.scale.setScalar(s);o.g.rotation.y=0;return o})}
 function peopleTick(dt,face=1){const q=Q,h=hero.position;for(const o of q.pl){if(face&&hypot(h.x-o.g.position.x,h.z-o.g.position.z)<11)A.face(o,dt);o.g.position.y=H(o.g.position.x,o.g.position.z);foeAnim(o,dt,{})}}
 const yardLights=()=>{const q=Q,h=st.film?cam.position:hero.position,L=q.lamps.filter(l=>l.visible).sort((a,b)=>a.position.distanceToSquared(h)-b.position.distanceToSquared(h));for(const i of[0,1]){const l=L[i];if(l)st.light(i,l.position.x,l.position.y-.25,l.position.z,0xdcebff,34,19);else st.light(i,h.x,h.y+3,h.z,0xdcebff,0)}};
 function home(){noGoal();clock(.93);S.taleNight=0;const q=Q={got:[0,0,0],phase:0,off(){}};yard(q);people(q);const c=q.c;st.stand(c[0]+1.4,c[1]+22.4,PI);S.camYaw=PI;S.camPitch=.2;S.dist=6;let n=0;
  /* he left in the middle of the work: the gifts are his, the work goes on */if(A.ring.D.ph>0&&A.ring.D.ph<9){q.got=[1,1,1];for(const o of q.cr)o.o.visible=false;for(const l of q.lamps)l.visible=true;gun(1);build(q);return}
  for(const o of q.pl)o.cp={...COWER,kneel:0,ax:[-.6,-.6],el:[-1.2,-1.2],tilt:.08,hx:.05};
  q.phase=1;goal('Возьми оружие Лиги',{now:1});st.live({T:16,lk:3,look:[c[0],c[1]+17],cues:[...told(say,'solvik',.6,9),...q.lamps.map((l,i)=>[2+i*.9,()=>{l.visible=true;X.beep(330+i*55,.5,'sine',.05,1.2);X.sfx('rune',.12,1.8,.05);n++}]),[6.4,()=>{for(const o of q.pl)o.cp=null}]],
   end(){for(const l of q.lamps)l.visible=true;for(const o of q.pl)o.cp=null;if(!q.got.some(Boolean))say('Воин Лиги: «Это теперь твоё, князь».')}})}
 const GIFT=[['Взять автомат','Воин Лиги: «Автомат. Он достаёт дальше стрелы».'],['Взять сюрикены','Воин Лиги: «Сюрикены. Их не слышно».'],['Взять гранаты','Воин Лиги: «Гранаты. Бросай и не стой рядом».']];
 function take(i){const q=Q;q.got[i]=1;q.cr[i].o.visible=false;X.sfx('reload',.6,[.9,1.3,.7][i],.05);X.sfx('clang',.25,1.2,.05);say(GIFT[i][1]);if(i===0)gun(1);X.quest();if(q.got.every(Boolean)){q.phase=2;st.after(3.2,()=>{if(step!==45||Q!==q)return;if(S.stoneW){go(46);return}build(q)})}}
 // ---- the wall of stone: the whole of the work is in ring.js. By day they build, at night the dead come to try it
 function build(q){q.phase=3;if(A.ring.D.ph<4){X.fade();clock(.3)}A.ring.work({st,say,men:q.men,hide:on=>{for(const o of q.pl)o.g.visible=!on},over(){if(step===45&&Q===q)go(46)}})}
 function step45(dt){const q=Q,h=hero.position,c=q.c,R_=A.ring;if(R_.on)R_.step(dt);if(Q!==q)return;/* at night the torches of the gate take both lamps */if(!R_.on||R_.D.ph!==4)yardLights();peopleTick(dt);if(hypot(h.x-c[0],h.z-c[1])>(R_.on?100:45)){X.fade();st.stand(c[0]+1.4,c[1]+22,PI)}q.cr.forEach((o,i)=>{if(!q.got[i])o.o.position.y=o.y+.76+.04*sin(t*2+i)})}

 // ===== 46: the stranger at the gate gives his name
 function guest(){noGoal();clock(1.02);S.taleNight=0;const q=Q={phase:0,off(){}};yard(q);people(q);for(const l of q.lamps)l.visible=true;const c=q.c,x=c[0]+2.6,z=c[1]+30.6,o=q.ve=A.fig('velgar',x,z);o.g.rotation.y=PI;if(hypot(hero.position.x-c[0]-1.6,hero.position.z-c[1]-20.6)>9)X.fade();st.here(c[0]+1.6,c[1]+20.6,.1,9);S.camYaw=atan2(x-hero.position.x,z-hero.position.z);S.camPitch=.18;S.dist=6;goal('Поговори с незнакомцем',{now:1});say('Светает. В южном проходе снова стоит незнакомец в тёмном плаще.')}
 function step46(dt){const q=Q,h=hero.position,c=q.c;yardLights();peopleTick(dt);const o=q.ve;if(hypot(h.x-o.g.position.x,h.z-o.g.position.z)<14)A.face(o,dt);o.cp=S.talkOn&&q.phase?{w:1,ax:[-.3,-.25],az:[-.1,.1],el:[-.7,-.6],tilt:.05,hx:.02,jaw:.04+.16*max(0,sin(t*9)),soft:1}:null;foeAnim(o,dt,{});if(hypot(h.x-c[0],h.z-c[1])>60)st.stand(c[0]+1.6,c[1]+20.6,.1)}
 function name(){const q=Q;q.phase=1;noGoal();const p=q.ve.g.position;st.live({T:33,look:[p.x,p.z],cues:told(say,'velgar',.4,7,14.6,23),end(){leave();A.next()}})}

 // ---- what the rest of the game asks
 const TICK={41:huntTick,42:step42,43:duelTick,44:step44,45:step45,46:step46};
 function tick(dt){t+=dt;S.human=0;st.tick(dt);if(S.down>0||!step)return;TICK[step](dt)}
 function draw(dt){st.draw(dt);const q=Q;if(!step||!q)return;if(S.paused)dt=0;if(step>41&&step<45&&q.kh)q.kh.draw(step===43?q.F:[q.k]);if(q.men){army.begin();men(q.men,dt);army.end()}if(st.film&&(step===41))lights(0)}
 function near(h){const q=Q;if(!q||st.film||S.choosing)return null;const L=[],add=(x,z,r,t_,g)=>{const d=hypot(h.x-x,h.z-z);if(d<r)L.push([d,{x,z,r,t:t_,go:g}])};
  if(step===41){for(const m of q.men)if(!m.dead&&!(q.alarm>0)&&(m.s_==='light'||abs(wrap(atan2(h.x-m.x,h.z-m.z)-m.a))>1.75))add(m.x,m.z,2.5,'Убрать тихо',()=>quiet(m));for(const l of q.hung)if(l.on)add(l.x,l.z,2.4,'Погасить фонарь',()=>{l.on=0;X.sfx('breath',.3,1.4,.05);let b=null,bd=30;for(const m of q.men){if(m.dead||m.s_==='check'||m.s_==='light')continue;const d=hypot(m.x-l.x,m.z-l.z);if(d<bd){bd=d;b=m}}if(b)st.after(1.6,()=>{if(!b.dead&&!l.on){b.s_='check';b.st=0;b.L=l}});else st.after(20,()=>{l.on=1})});if(q.n>=6)add(...trail(117),9,'Смотреть из темноты',()=>go(42))}
  if(step===45&&q.phase===1)q.cr.forEach((o,i)=>{if(!q.got[i])add(o.x,o.z,2.3,GIFT[i][0],()=>take(i))});
  if(step===45)A.ring.acts(add);
  if(step===46&&!q.phase)add(q.ve.g.position.x,q.ve.g.position.z,4.2,'Говорить с незнакомцем',name);
  L.sort((a,b)=>a[0]-b[0]);return L[0]?L[0][1]:null}
 function text(){const q=Q;if(!q)return'<b></b><span></span>';return{41:q.n<6?`<b>Выследи Лигу Теней</b><span>Подходи к огонькам со спины: ${q.n} из 6</span>`:'<b>Иди к чужому свету</b><span>Лес чист</span>',42:q.phase>1?'<b>Лагерь Лиги</b><span></span>':q.seen_?'<b>Выйди к ним на свет</b><span></span>':'<b>Посмотри, кто там</b><span>Из темноты тебя не видно. Свет выдаст</span>',43:'<b>Одолей Кхаэза</b><span>Бей того, кто оставляет следы</span>',44:q.phase===1?'<b>Дай им ответ</b><span></span>':'<b>Лига Теней</b><span></span>',45:step===45&&A.ring.text()||`<b>Возьми оружие Лиги</b><span>Ящики стоят во дворе: ${(q.got||[]).filter(Boolean).length} из 3</span>`,46:q.phase?'<b>Вельгар</b><span></span>':'<b>Поговори с незнакомцем</b><span>Он ждёт у южного прохода</span>'}[step]||'<b></b><span></span>'}
 function at(){const q=Q;if(!q||st.film)return null;const h=hero.position;if(step===41){if(q.n>=6)return trail(117);let b=null,bd=1e9;for(const m of q.men){if(m.dead)continue;const d=hypot(m.x-h.x,m.z-h.z);if(d<bd){bd=d;b=[m.x,m.z]}}return b}if(step===42)return q.phase===1?/* while he watches, the mark stops at the edge of the dark; then it calls him into the light */[CAMP[0]-(q.seen_?17:22.5),CAMP[1]]:null;if(step===45){if(A.ring.on)return A.ring.mark();const i=q.got.indexOf(0);return i<0?null:[q.cr[i].x,q.cr[i].z]}if(step===46)return[q.ve.g.position.x,q.ve.g.position.z];return null}
 function rise(){S.hp=X.maxHp();S.down=0;const s=step;go(s);if(s===41&&st.film)st.end();if(s===43)say('Голос в доспехах: «Вставай, Хальвдан. Он ещё смеётся».');return true}
 function leave(){clean();st.gone();step=0;gun(1);armed(1);S.taleNight=0}
 return{start:go,tick,draw,near,rise,q:text,at,pick:answer,skip(){if(st.film)st.end()},cut(){st.cut()},clear(){if(step)leave()},get step(){return step},get film(){return !!st.film},get bare(){return false},get armed(){return step!==44},get arsenal(){return step===46||step===45&&!!Q&&!!Q.got[0]},get Q(){return Q},st}}
