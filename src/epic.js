// ===== the showy moves seen from close by. In the fight the camera glides nearer and to the side for as long as the move lasts and glides back;
// with the scenes switched on the ends that he makes with his bare hands get shots, bars and slow time of their own, like the scenes with the sword.
import * as THREE from 'three';
import {boneAt,BONE} from './foes.js';
const {sin,cos,atan2,hypot,min,max,abs,PI,asin,exp}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},wrap=a=>atan2(sin(a),cos(a));
// how near: [how much of it, distance, turn to the side, height of the eye, whose place: 0 the king .. 1 the other one]
const NEAR={grab:[.45,4.2,.35,.16,.35],hold:[.45,4.2,.35,.16,.35],gut:[.6,3.8,.5,.12,.45],face:[.6,3.8,.5,.08,.45],knee:[.6,3.8,.5,.12,.45],
 toss:[.7,4.2,.45,.12,.3],over:[.85,4.2,.6,.02,.25],whirl:[.7,5,.3,.22,.2],slam:[.85,4,.7,.12,.35],flail:[.8,4.4,.6,.14,.3],
 head:[1,3.1,.85,.05,.45],half:[1,3.7,.75,-.06,.4],arm:[1,3.3,-.8,.06,.45],back:[1,3.5,.85,.02,.4],heart:[1,3.0,.9,.05,.45],bhead:[1,4.0,.8,.04,.5],bheart:[1,3.9,.85,.02,.5],bhurl:[1,5.0,.7,.0,.35],drink:[.95,3.5,.55,-.02,.12]};
const LIVE={half:[1,3.5,.8,.02,.45],boot:[1,3.8,.8,.04,.35],muzzle:[1,3.0,.8,.05,.45],throat:[1,3.3,.8,.04,.45],head:[1,3.2,.85,.06,.45],impale:[1,3.8,.75,.0,.45],verdict:[1,3.8,.75,.08,.45],blind:[1,3.4,.8,.05,.4],giant:[1,4.8,.7,.04,.5],whirl:[.7,5,.3,.24,.1],geri:[1,4.4,.8,.03,.4],scissors:[1,4.4,.8,.02,.35],dance:[.6,6,.3,.3,.1]};
// ---- the shots of the hands: [from what moment, what it looks at, angle, to angle, height, distance, lens]; key: when time almost stands
const SHOT={
 head:{key:[.36,.75],n:'Голова с плеч',s:[[0,'two',1.25,1.02,.06,3.2,46],[.19,'neck',1.9,1.62,.0,2.0,38],[.345,'neck',1.3,1.5,.1,1.75,37],[.47,'kface',.55,.28,-.14,2.4,42],[.7,'palm',.5,.85,-.04,1.7,38]]},
 half:{key:[.51,.72],n:'Надвое',s:[[0,'two',1.2,1,.0,3.7,48],[.27,'two',.55,.35,-.2,4.2,50],[.475,'belly',.3,.1,-.26,3.1,46],[.535,'belly',.75,.5,-.08,2.0,42],[.62,'kface',.2,-.12,-.16,2.6,42],[.74,'two',.6,.9,.06,4.4,50]]},
 arm:{key:[.3,.53],n:'Его же рукой',s:[[0,'two',-1.1,-.9,.05,3.2,46],[.16,'arm',-1.5,-1.25,.05,2.1,38],[.37,'two',-.7,-1.0,-.05,3.3,46],[.49,'face',-1.4,-1.62,.0,2.1,38],[.66,'kface',-.5,-.2,-.12,2.5,42]]},
 back:{key:[.57],n:'Хребет',s:[[0,'two',1.2,1.0,.0,3.7,48],[.29,'kface',.5,.3,-.24,3.1,46],[.5,'chest',.75,.45,.42,2.0,40],[.68,'two',.8,.5,.12,3.5,46]]},
 heart:{key:[.26,.46,.77],n:'Вырванное сердце',s:[[0,'two',1.3,1.1,.05,3.1,46],[.19,'chest',.85,.42,.1,1.25,34],[.44,'chest',.46,.7,.06,1.3,37],[.55,'palm',.55,.32,-.08,1.6,36],[.73,'kface',.4,.14,-.1,2.0,40]]},
 bhead:{key:[.15,.55,.82],n:'Голова великана',s:[[0,'two',1.35,1.15,.02,4.4,48],[.12,'belly',1.4,1.6,-.02,2.8,42],[.24,'face',2.2,1.9,.02,2.6,40],[.5,'neck',1.2,1.5,.0,2.6,40],[.62,'kface',1.65,1.25,-.1,3.0,46]]},
 bheart:{key:[.15,.36,.55,.82],n:'Сердце великана',s:[[0,'two',1.35,1.15,.02,4.4,48],[.12,'belly',1.4,1.6,-.02,2.8,42],[.27,'chest',1.5,1.75,-.02,2.5,40],[.5,'chest',.95,.7,.08,2.6,40],[.62,'palmR',1.75,1.45,-.04,2.1,40],[.78,'kface',.55,.2,-.12,2.3,42]]},
 bhurl:{key:[.27,.68],n:'Бросок исполина',s:[[0,'two',1.35,1.15,.04,4.4,48],[.24,'two',1.0,.8,-.12,4.6,50],[.42,'two',.6,.35,-.2,4.6,52],[.63,'two',1.4,1.75,.0,6.2,52]]},
 drink:{key:[],s:[[0,'kchest',.62,-.35,-.1,3.5,48]]}};
export function makeEpic(X){const {S,hero,king,cam,zombies}=X,P0=V(),P1=V(),A=V(),O=V(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),t0=V(),t1=V(),a4=[0,0,0,0,0];
 let k=0,k1=0,side=1,was='',cur=null,lens=0,fov=0,keep=1,lift=0,orb=1,F=null,cool=4,back=0,tips=0,slowT=0,victim=null;const bp=V(),bq=new THREE.Quaternion();
 const bars=()=>document.getElementById('cinebars'),pt=(z,i,o)=>{const r=z.b&&z.b.rag;return r&&r.P&&r.P[i]?o.set(...r.P[i]):z.b&&z.b.M?boneAt(z,[BONE.PEL,BONE.CHE,BONE.HEA][i]??BONE.CHE,o):o.copy(z.g.position).setY(z.g.position.y+1.2*z.g.scale.x)};
 // what goes on right now: the name of the move, the row of numbers for it and the other one in it
 const what=()=>{const H=X.HANDS(),C=X.CINE();if(S.down>0||S.aim||S.vk>0&&C.kind!=='muzzle'||S.room||S.map||S.nuke)return null;if(C.live)return[C.kind,LIVE[C.kind],C.foe];if(S.cine)return null;const g=H.hold;if(g)return[g.n,NEAR[g.n],g.z];if(H.DR.live.length&&S.hk)return['drink',NEAR.drink,H.DR.live[0].z];const m=H.move;if(m&&m.end&&(m.n==='smash'||m.Q.hop))return['blow',[.5,4.4,.4,.12,.3],m.o];if(S.clb)return['wall',[.45,4.6,.35,.1,0],null];return null};
 const free=(yw,el,d)=>{for(const q of[.45,.75,1]){const w=d*q;t1.set(A.x+sin(yw)*cos(el)*w,A.y+sin(el)*w,A.z+cos(yw)*cos(el)*w);if(X.solid(t1.x,t1.y,t1.z)||q>.5&&X.post(t1))return q*.78}return 1};
 const crowd=(yw,d)=>{let n=0;const x=A.x+sin(yw)*d,z=A.z+cos(yw)*d;for(const o of zombies)if(!o.dead&&o!==victim){const p=o.g.position,l=hypot(p.x-x,p.z-z);if(l<1.6*max(1,o.g.scale.x))n+=1.6-l/max(1,o.g.scale.x)}return n};
 // ---- the scene of the hands
 const film=()=>X.mode()<2&&!X.net();
 function roll(n,z){F={n,z,D:SHOT[n],f:hero.rotation.y,i:-1,mir:1,look:V(),t:0,fed:0,ko:0};A.copy(hero.position).setY(hero.position.y+1.6);let l=0,r=0;for(const s of F.D.s)for(const e of[s[2],s[3]]){l+=1-free(F.f+e,s[4],s[5]);r+=1-free(F.f-e,s[4],s[5])}if(r<l)F.mir=-1;S.film=F;document.body.classList.add('cine');const b=bars();b.className='on';b.querySelector('em').textContent=!X.touch()&&tips++<3?'Пробел — пропустить':''}
 function cut(){if(!F)return;F=S.film=null;cool=X.mode()?40:13;back=1;bp.copy(cam.position);bq.copy(cam.quaternion);document.body.classList.remove('cine');bars().className=''}
 const spot=(n,o)=>{const z=F.z,h=hero.position;if(n==='kface')return king.head.localToWorld(o.set(0,.16,.05));if(n==='kchest')return o.set(h.x,h.y+1.75,h.z);if(n==='palm'||n==='palmR'){const a=n==='palm'?king.armL:king.armR;return a.hand.localToWorld(o.copy(a.palm))}if(!z||!z.b)return o.set(h.x,h.y+1.6,h.z);if(n==='two'){pt(z,1,o);t0.set(h.x,h.y+1.6,h.z);return o.lerp(t0,.5)}if(n==='face')return pt(z,2,o);if(n==='neck'){pt(z,2,o);return o.lerp(pt(z,1,t0),.35)}if(n==='belly'){pt(z,0,o);return o.lerp(pt(z,1,t0),.4)}if(n==='arm'){const r=z.b.rag;return r&&r.P&&r.P[6]?o.set(...r.P[6]):pt(z,1,o)}return pt(z,1,o)};
 function shoot(dt){const g=X.HANDS().hold;if(!g||!SHOT[g.n]||g.n==='drink'&&g.u>.86||S.down>0){cut();return}if(g.n!==F.n){F.n=g.n;F.D=SHOT[g.n];F.i=-1}F.t+=dt;const L=F.D.s;let i=0;while(i<L.length-1&&g.u>=L[i+1][0])i++;const s=L[i],new_=i!==F.i,e=i<L.length-1?L[i+1][0]:1,u=cl((g.u-s[0])/(e-s[0]));F.i=i;
  if(F.D.n&&g.u>F.D.key[F.D.key.length>1?F.D.key.length-2:0]&&!F.ko){F.ko=1;const b=bars();b.querySelector('b').textContent=F.D.n;b.classList.add('t')}
  spot(s[1],t0.set(0,0,0));const w=spot(s[1],V());if(new_)F.look.copy(w);else F.look.lerp(w,1-exp(-dt*(s[1]==='two'?10:20)));A.copy(F.look);const yw=F.f+(s[2]+(s[3]-s[2])*(u*.55+sm(u)*.45))*F.mir,el=s[4],D=s[5]*(cam.aspect<1?1.35:1)*(F.z&&/^b/.test(F.n)?max(1,F.z.g.scale.x/1.7):1);if(new_)F.dk=free(yw,el,D);const d=D*max(.5,F.dk)*(1-.09*u),n=performance.now()/1000,sh=S.shake*S.shake*.2*(X.shake()??1);
  O.set(A.x+sin(yw)*cos(el)*d,A.y+sin(el)*d,A.z+cos(yw)*cos(el)*d);O.y=max(O.y,X.ground(O.x,O.z)+.25);cam.position.set(O.x+sin(n*1.7)*.01+(Math.random()-.5)*2*sh,O.y+sin(n*2.1)*.01+(Math.random()-.5)*2*sh,O.z);cam.lookAt(A);cam.rotateZ((i%2?.03:-.025)*F.mir);
  if(i===0&&F.t<.25&&F.n!=='drink'){const q=sm(F.t/.25);cam.position.lerpVectors(P0,O,q);q1.copy(cam.quaternion);cam.quaternion.copy(q0).slerp(q1,q)}
  cam.fov=(s[6]-3*u-3*X.CINE().punch)*(cam.aspect<1?1.12:1);cam.updateProjectionMatrix();hero.visible=true;if(F.z&&F.z.bar)F.z.bar.visible=false;
  // nobody stands between the eye and the king: on a cut they are simply elsewhere
  if(new_)for(const o of zombies)if(!o.dead&&o!==F.z&&!o.cine&&!o.alt){const p=o.g.position,x=A.x-cam.position.x,z=A.z-cam.position.z,l=hypot(x,z)||1,a=((p.x-cam.position.x)*x+(p.z-cam.position.z)*z)/l,b=((p.x-cam.position.x)*z-(p.z-cam.position.z)*x)/l,w=1+.45*o.g.scale.x;if(a>-1.2&&a<l+.6&&abs(b)<w){const m=(b<0?-1:1)*(w+.3)-b;p.x+=z/l*m;p.z-=x/l*m}}
  // the others hold back and watch
  const h=hero.position;for(const o of zombies)if(!o.dead&&o!==F.z&&!o.cine){const p=o.g.position,x=p.x-h.x,z=p.z-h.z,l=hypot(x,z)||1,R=2.7+.5*o.g.scale.x;o.hitCd=max(o.hitCd||0,.7);if(l<R&&!o.alt){const m=min(R-l,dt*3);p.x+=x/l*m;p.z+=z/l*m}}}
 return{get film(){return !!F},get k(){return k},skip(){if(F&&F.t>.2)cut()},coolDown(){cool=0},off(){if(F)cut();back=k=k1=0;slowT=0},
  // the moment that has to be seen: time slows down for a blink
  slow(t=.2){if(!X.net()&&!F)slowT=max(slowT,t)},
  // real time in, the share of it that passes in the fight out
  rate(dt){cool-=dt;if(F){const g=X.HANDS().hold;let w=.82;if(g&&F.D)for(const q of F.D.key)if(g.u>q-.015&&g.u<q+.1)w=min(w,.2+.45*sm((g.u-q-.03)/.07));return w}if(slowT>0){slowT-=dt;return 1-.66*sm(slowT/.1)}return 1},
  before(){if(lens){cam.fov=fov;lens=0;cam.updateProjectionMatrix()}},
  // the camera of the fight has taken its place: now nearer
  camera(dt){const w=what();P0.copy(cam.position);q0.copy(cam.quaternion);fov=cam.fov;lens=1;
   if(!F&&w&&w[0]!==was&&SHOT[w[0]]&&w[0]!=='drink'&&film()&&X.HANDS().hold&&(cool<=0||/^b/.test(w[0])&&cool<9))roll(w[0],w[2]);
   if(F){was=w?w[0]:'';k=k1=0;shoot(dt);if(F)return;return}
   if(back>0){back=max(0,back-dt*2.2);const e=sm(back);cam.position.lerp(bp,e);cam.quaternion.slerp(bq,e)}
   if(w){if(w[1]){if(!cur)for(let i=0;i<5;i++)a4[i]=w[1][i];if(w[2])victim=w[2];
     // the freer side, chosen once when it begins
     if(!cur||w[0]!==was&&k<.25){A.copy(hero.position).setY(hero.position.y+1.7);O.copy(cam.position).sub(A);const y=atan2(O.x,O.z),t=abs(w[1][2]);const sc=q=>free(y+q*t,.1,w[1][1])*3-crowd(y+q*t,w[1][1])*.8+(q*w[1][2]>0?.2:0);side=sc(1)>=sc(-1)?1:-1;if(k<.05)orb=1,keep=1}
     cur=w[1]}was=w[0]}else{was='';cur=null}
   // two filters one after the other: it starts softly and ends softly
   const T=cur?cur[0]:0;k1+=(T-k1)*(1-exp(-dt*(T>k1?9.5:3.4)));k+=(k1-k)*(1-exp(-dt*(T>k?10:5)));if(k<.004&&!cur){k=0;return}
   if(cur){const e=1-exp(-dt*5);for(let i=1;i<5;i++)a4[i]+=(cur[i]-a4[i])*e}
   const h=hero.position;king.head.getWorldPosition(t1);A.set(h.x,h.y+1.75+min(2,max(0,t1.y-h.y-2.12)),h.z);if(victim&&victim.b&&a4[4]>.01&&cur){const p=pt(victim,1,t0);if(p.distanceToSquared(A)<30)A.lerp(p,a4[4])}if(!this.A)this.A=A.clone();else if(this.A.distanceToSquared(A)>16)this.A.copy(A);else this.A.lerp(A,1-exp(-dt*12));A.copy(this.A);
   O.copy(P0).sub(A);const d0=O.length(),y0=atan2(O.x,O.z),e0=asin(cl(O.y/d0,-1,1)),big=victim&&cur?max(1,victim.g.scale.x*.72):1,dm=a4[1]*big*(cam.aspect<1?1.25:1),el=e0+(a4[3]+lift-e0)*k*.85;let d=d0+(min(d0,dm)-d0)*k;
   // a wall at that side: he turns less, and only then comes closer
   let fr=0,ob=0;for(const q of[1,.7,.4,.15,0]){const f_=free(y0+side*abs(a4[2])*q,el,d);if(f_>fr+.08){fr=f_;ob=q}if(fr>.95)break}orb+=(ob-orb)*(1-exp(-dt*5));const yw=y0+side*abs(a4[2])*k*orb;fr=max(.5,free(yw,el,d));keep+=(fr-keep)*(1-exp(-dt*(fr<keep?16:3)));d=max(1.5,d*keep);
   // somebody else's back right before the eye: rise over it
   const cr=crowd(yw,d*cos(el));lift+=((cr>.5?.42:0)-lift)*min(1,dt*4);
   cam.position.set(A.x+sin(yw)*cos(el)*d,A.y+sin(el)*d,A.z+cos(yw)*cos(el)*d);cam.position.y=max(cam.position.y,X.ground(cam.position.x,cam.position.z)+.3);const sh=S.shake*S.shake*.3*(X.shake()??1);cam.position.x+=(Math.random()-.5)*2*sh*k;cam.position.y+=(Math.random()-.5)*2*sh*k;
   P1.copy(cam.position);cam.lookAt(A);q1.copy(cam.quaternion);cam.quaternion.copy(q0).slerp(q1,min(1,k*1.25));cam.fov=fov-(7+3*X.CINE().punch)*k;cam.updateProjectionMatrix();if(k>.25&&S.vk<=0)hero.visible=true}}}
