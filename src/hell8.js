// ===== the eighth circle, «Глотка». A well without a bottom, and the whole of it is one fall. The wind holds him, so the fight goes on in the air, back to back with her.
// 280: flocks, stones that come from below, two islands that fall with them: on one the Cauldron and those sewn together, on the other the one who carries.
// 285: on the nape of the Mute. Whoever steps aside on her neck turns her; she breaks floor after floor, if she is led to the thin place
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid} from './act5.js';
import {wob,hellRock} from './hell.js';
import {zombieModel} from './foes.js';import {foeAnim} from './limber.js';
import {boulder} from './rock.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math;
export function makeHell8(E){const {X,A,S,h,st,FX,fx,H,TXT}=E,T8=TXT.c8;let Q=null,step=0;const LV=()=>E.liv;
 const AIR={hemi:5.4,hc:[.72,.46,.42],hg:[1,.4,.16],fog:[.16,.036,.018],near:14,far:120,sun:1.6,sc:[1,.5,.2],sd:[-16,-9,10],sky:{embers:.8}};
 const HOV=1.4,G=1.4;
 // flames that turn: one cloth for the whirl below and for what breaks through the floors
 const fireM=(o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:E.TIME,k:{value:1},s:{value:new THREE.Vector2(...(o.s||[3,2]))},v:{value:new THREE.Vector2(...(o.v||[.1,.5]))}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t,k;uniform vec2 s,v;varying vec2 u;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float w=s.x*4.;return mix(mix(h(vec2(mod(i.x,w),i.y)),h(vec2(mod(i.x+1.,w),i.y)),f.x),mix(h(vec2(mod(i.x,w),i.y+1.)),h(vec2(mod(i.x+1.,w),i.y+1.)),f.x),f.y);}
  void main(){vec2 q=vec2(u.x*s.x*4.,u.y*s.y*4.)-v*t*4.;q.x+=u.y*${(o.tw||0).toFixed(1)};float a=n(q)*.6+n(q*vec2(1.,2.)+3.)*.3+n(q*vec2(1.,4.)+7.)*.1;a=smoothstep(${(o.lo||.42).toFixed(2)},.85,a)*${o.edge||'smoothstep(0.,.25,u.y)*smoothstep(1.,.6,u.y)'};vec3 c=mix(vec3(.7,.08,.01),vec3(1.9,.8,.22),a);gl_FragColor=vec4(c*a*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 // what rushes past: sparks drawn out into threads. ax: the axis of the flight, y in the fall, z on her neck
 function rush(n,ax,R,L){const I=own(new THREE.InstancedMesh(new THREE.BoxGeometry(...(ax==='y'?[.035,1,.035]:[.035,.035,1])),new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),n)),o=new THREE.Object3D(),P=Array.from({length:n},()=>{const a=rnd(0,6.28),r=R*Math.sqrt(rnd(.03,1));return{a:cos(a)*r,b:sin(a)*r,c:rnd(0,L),k:rnd(.7,1.35),l:rnd(.5,1.7)}});I.frustumCulled=false;st.put(I);return{I,step(d,v,x0=0){/* d: how far they have gone */const l=.15+v*.045;P.forEach((p,i)=>{const c=((p.c+d*p.k)%L+L)%L;if(ax==='y')o.position.set(E.C[0]+p.a,E.CY-L*.5+c,E.C[1]+p.b);else o.position.set(E.C[0]+p.a-x0,E.CY+2+p.b,E.C[1]+L*.75-c);o.scale.set(1,ax==='y'?l*p.l:1,ax==='y'?1:l*p.l);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.instanceMatrix.needsUpdate=true}}}
 // the wall of the well, and the ledges on it that go by
 const swirl=(x,w)=>0;
 function shaft(ax,R,a,b){const q=Q,lite=X.lite(),L=b-a,fl=q.fl={value:new THREE.Vector3()},g=new THREE.CylinderGeometry(R,R,L,lite?40:64,lite?36:60,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),t=atan2(x,z),k=1+.07*sin(t*3+1)+.05*sin(t*7)+.03*sin(t*13+2);P.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();
  const mt=hellRock(.1,{color:0xa89088,grey:1,crack:0xff3c08,amt:1.3,scale:.16,rough:.8,env:.3,flow:fl});mt.side=1;const m=st.put(own(new THREE.Mesh(g,mt)));m.frustumCulled=false;if(ax==='z')m.rotation.x=PI/2;m.position.set(E.C[0],E.CY+(ax==='y'?(a+b)/2:2),E.C[1]+(ax==='y'?0:(a+b)/2));q.wall=m;
  const N=lite?70:150,I=own(new THREE.InstancedMesh(boulder(1,17,2),hellRock(.16,{color:0x968680,grey:1,crack:0xff3c08,amt:.7,scale:.2}),N)),o=new THREE.Object3D(),D=Array.from({length:N},(_,i)=>({a:rnd(0,6.28),y:i/N*L,s:rnd(1.6,5.4),r:rnd(-.5,1.6),f:rnd(.35,.8),t:rnd(0,6)}));I.frustumCulled=false;st.put(I);
  q.led=(d,x0=0,keep=0)=>{D.forEach((e,i)=>{const y=((e.y+d)%L+L)%L,r=R+e.r+(keep&&sin(e.a)<-.6?2:0),c=cos(e.a)*r,s=sin(e.a)*r;if(ax==='y')o.position.set(E.C[0]+c,E.CY+a+y,E.C[1]+s);else o.position.set(E.C[0]+c-x0,E.CY+2+s,E.C[1]+b-y);o.rotation.set(e.t,-e.a,e.t*.3);o.scale.set(e.s,e.s*e.f,e.s);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.instanceMatrix.needsUpdate=true}}
 // an island: flat on top, torn below
 function isle(R,seed,c=0x968680){const g=new THREE.CylinderGeometry(R,R*.2,R*1.1,56,14),P=g.attributes.position,cap=new THREE.CircleGeometry(R,56);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),t=atan2(x,z),d=(R*.55-y)/(R*1.1),w=1+.06*sin(t*3+seed)+.05*sin(t*7+seed*2),j=1+d*(.28*sin(t*5+y*.8+seed)+.16*sin(t*11+y*1.7));P.setXYZ(i,x*w*j,y-R*.55-d*1.5*sin(t*4+seed),z*w*j)}g.computeVertexNormals();
  const G_=new THREE.Group(),mt=hellRock(.16,{color:c,grey:1,crack:0xff3c08,amt:.6,scale:.24,env:.3}),b=own(solid(g,mt));G_.add(b);b.receiveShadow=true;for(let i=0;i<22;i++){const a=i*.2856+rnd(0,.1),r=R*(1+.06*sin(a*3+seed)+.05*sin(a*7+seed*2))+rnd(-.5,.1),s=rnd(.35,1.1),m=own(solid(boulder(1,i%5+2,2),mt,sin(a)*r,-.15*s,cos(a)*r));m.scale.set(s,s*rnd(.5,.9),s);m.rotation.set(i,i*2,0);G_.add(m)}
  G_.position.set(E.C[0],E.CY-90,E.C[1]);G_.visible=false;st.put(G_);return{g:G_,R,mt,seed}}
 const place=(n,on)=>{const q=Q,m=q.nt[n];m.g.visible=on;m.col.off=!on;m.on=on?0:1;if(on)m.g.position.set(m.x,E.CY,m.z)};
 const rim0=(u,w)=>hypot(u,w)-Q.R;
 // ================= 280
 function fall(){const lite=X.lite(),mk=S.hell.mark||0;Q={did:{},phase:mk>1?6:mk?3:0,t:0,R:mk?15:8.5,gy:0,d:0,v:0,vt:0,wind:0,rocks:[],list:[],T:0,nt:[]};const q=Q;E.space({mesh:false,rim:rim0,floor:()=>Q?Q.gy:0,bx:[-26,26],bz:[-26,26],cols:[]});E.air({...AIR,far:lite?95:120});
  shaft('y',29,-130,46);q.led(0);q.em=rush(lite?140:320,'y',22,90);
  // deep below the fire goes round, and it never comes nearer
  for(const [r0,r1,y0,y1,o] of[[27,5,-44,-112,{s:[3,3],v:[.22,-.34],tw:9,lo:.36}],[20,3,-60,-116,{s:[2,2],v:[.4,-.5],tw:12,lo:.34}]]){const g=new THREE.CylinderGeometry(r0,r1,y0-y1,48,20,true),m=st.put(own(new THREE.Mesh(g,fireM(o))));m.position.set(E.C[0],E.CY+(y0+y1)/2,E.C[1]);m.frustumCulled=false;m.renderOrder=3}
  {const m=st.put(own(new THREE.Mesh(new THREE.CircleGeometry(26,40).rotateX(-PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=exp(-dot(u,u)*16.);gl_FragColor=vec4(vec3(1.9,.72,.2)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}))));m.position.set(E.C[0],E.CY-108,E.C[1]);m.renderOrder=3}
  q.is=[isle(8.5,1),isle(15,2.3,0xa47c68),isle(15.5,4.1,0x947068)];
  for(const o of[{count:50,look:.02,ty:430,lines:['не ПАДАЙ.','ЛЕТИ'],say:T8.n21},{count:50,look:.05,ty:440,lines:['ПРОБКА','на спине']},{count:50,look:.05,ty:440,lines:['он хромает']}]){const n=E.notch(-2.8,-6.4,.35,o);n.col=E.sp.cols[E.sp.cols.length-1];q.nt.push(n)}q.nt.forEach((_,i)=>place(i,i===mk));
  E.lamp(E.C[0],E.CY+5,E.C[1],46,0xff8a40,26,.1);E.toMark();S.dist=7;LV().join(h.x+1.6,h.z-.4);const I=q.is[mk];I.g.visible=true;I.g.position.y=E.CY;q.cur=I;if(mk){q.vt=16;q.v=16}
  if(!mk)E.goal('Прыгай в Глотку',{now:1});else if(mk===1)kettle();else beast()}
 function jump(){const q=Q;if(q.phase!==0)return;q.phase=1;q.pt=0;q.did.in=1;S.vy=6;S.air=true;S.airT=0;take();q.look=1.6;X.sfx('wraith',.8,.5,.05);E.goal('Держись спиной к незнакомке',{now:1});st.after(2.4,()=>E.say(T8.wind));st.after(4.2,()=>{if(Q!==q)return;E.flock.call({n:X.lite()?22:40,m:24,r:6.8,y:1.7,w:.7,k:.035,every:1.25,low:1,at:below});E.say(...T8.back)})}
 // the wind takes them: the island goes up and away, for they fall faster
 function take(){const q=Q;q.wind=1;q.vt=42;q.R=16;q.gy=-G;S.windy=1;q.up=q.cur;q.cur=null;q.uv=0;q.nt.forEach((_,i)=>place(i,false));LV().back(1)}
 const below=()=>{const a=rnd(0,6.28);return[E.C[0]+sin(a)*13,E.C[1]+cos(a)*13,E.CY+rnd(-9,7)]};
 // the next one comes up from the dark
 function bring(n,f){const q=Q,I=q.is[n];I.g.visible=true;q.in={I,t:0,n,f};E.say(...T8.isle)}
 function landed(n){const q=Q;q.wind=0;q.vt=16;q.gy=0;q.R=q.is[n].R;S.windy=0;q.cur=q.is[n];q.in=null;S.hell.mark=max(S.hell.mark||0,n);place(n,true);LV().back(0);LV().lift=0;S.shake=.5;E.dust(h.x,h.z,14,2.2);X.thud(.9,36);X.save()}
 const add=(k,u,w,o={})=>{const p=E.at(u,w),z=E.demons.add(k,p.x,p.z,o);z.g.rotation.y=atan2(-u,-w);Q.list.push(z);return z};
 function kettle(){const q=Q;q.phase=3;q.list=[];add('cauldron',0,8);add('stitched',-7,5.5).seen=1;add('stitched',7,5.5).seen=1;add('stitched',0,12).seen=1;E.goal('Одолей Котёл',{now:1});st.calm(()=>E.say(...T8.cauldron),.3)}
 function beast(){const q=Q;q.phase=6;q.list=[];const p=E.at(1,9);q.z=E.demons.add('carrier',p.x,p.z,{n:X.lite()?7:10,call:(z,i)=>E.demons.add('spark',z.g.position.x,z.g.position.z,{ride:[z,i]})});q.z.g.rotation.y=PI;E.goal('Одолей Носильщика',{now:1});st.calm(()=>E.say(...T8.carrier),.3)}
 // it cracks, and they fall again
 function crack(f){const q=Q;q.ck=.01;q.cf=f;E.noGoal();S.shake=.7;X.sfx('cannon',.8,.5,.05);X.Z.crack(V(E.C[0],E.CY,E.C[1]),9,{hot:1})}
 // stones from below: where one will come the air glows
 function stones(dt,k){const q=Q;q.rt=(q.rt??2.5)-dt;if(q.rt<=0&&E.up()){q.rt=k*rnd(.8,1.3);const n=1+(random()*2|0);for(let i=0;i<n;i++){const a=rnd(0,6.28),r=i?rnd(4,9):0,x=h.x+sin(a)*r,z=h.z+cos(a)*r;if(hypot(x-E.C[0],z-E.C[1])>15)continue;const s=rnd(1.1,1.7),m=q.rm||(q.rm=hellRock(.3,{color:0x8a6456,crack:0xff6a18,amt:1,scale:.5})),g=own(solid(boulder(1,1+(random()*6|0),3),m));g.scale.set(s,s*rnd(.8,1.1),s);g.position.set(x,E.CY-70,z);st.put(g);E.disc(x,z,s*1.25,1.35,'earth');q.rocks.push({g,x,z,s,t:-1.35,w:V(rnd(-2,2),rnd(-2,2),rnd(-2,2))})}if(E.hint('rocks'))E.say(T8.rocks)}
  for(const o of[...q.rocks]){const t0=o.t;o.t+=dt;o.g.position.y=E.CY+o.t*46;o.g.rotation.x+=o.w.x*dt;o.g.rotation.z+=o.w.z*dt;if(t0<0&&o.t>=0){X.sfx('sword',.8*E.vol(o.x,o.z,20),.45,.1);if(E.up()&&E.inDisc(o.x,o.z,o.s*1.05,1.75))E.hit(.13,o.x,o.z,9,.22);for(const z of E.flock.alive())if(hypot(z.g.position.x-o.x,z.g.position.z-o.z)<o.s+.7&&abs(z.g.position.y-E.CY)<2.5)X.hitFoe(z,500)}if(random()<dt*30)fx.push({o:X.puff(V(o.x+rnd(-.5,.5),o.g.position.y-o.s,o.z+rnd(-.5,.5)),random()<.4?0xff8a30:0x3a2a24,rnd(.2,.6),.6),t:.5,s:1,mat:1,v:V(0,-3,0)});if(o.t>1.6){st.drop(o.g);q.rocks.splice(q.rocks.indexOf(o),1)}}}
 // the wind under him: it lifts him to one height; the jump is a gust
 function wind(dt){const q=Q,l=LV();if(!q.wind){return}if(E.up()){S.air=true;S.airT=.3;const y=E.CY+.12*sin(E.t*1.9)+.06*sin(E.t*4.3);S.vy+=21*dt+((y-h.y)*17-S.vy*(S.vy>0&&h.y<y+.4?2.2:5))*dt;S.vy=cl(S.vy,-9,10)}l.lift=max(.1,E.CY+.1*sin(E.t*1.7+2)-E.CY-q.gy);
  if(random()<dt*26){const a=rnd(0,6.28),r=rnd(.3,2);fx.push({o:X.puff(V(h.x+sin(a)*r,h.y-2.5,h.z+cos(a)*r),random()<.5?0xff8a40:0x6a5448,rnd(.05,.22),.5,random()<.5),t:rnd(.25,.5),s:.3,mat:1,v:V(0,rnd(13,22),0)})}
  if((q.ws=(q.ws||0)-dt)<0){q.ws=rnd(1.1,1.9);X.sfx('breath',.22,.45,.1)}}
 const HUM=[392,440,466,440,392,349,392,0,392,466,523,466,440,392,370,392];
 function fallTick(dt){const q=Q,l=LV(),F=E.flock;q.t+=dt;q.v+=(q.vt-q.v)*min(1,dt*1.3);q.d+=q.v*dt;q.fl.value.y=-q.d;q.led(q.d);q.em.step(q.d*1.25,q.v);wind(dt);
  /* once, as he leaps, the eye is turned down into the well */if(q.look>0){q.look-=dt;S.camPitch+=(.62-S.camPitch)*min(1,dt*2.6)}
  if(q.up){q.uv+=dt*26;q.up.g.position.y+=q.uv*dt;q.up.g.rotation.x+=dt*.07;if(q.up.g.position.y>E.CY+60){q.up.g.visible=false;q.up=null}}
  if(q.in){const a=q.in;a.t+=dt;const k=cl(a.t/3.4);a.I.g.position.y=E.CY-78*(1-k)**2.2;q.vt=mix(42,16,k);if(k>=1&&E.up()){const f=a.f;landed(a.n);f()}}
  if(q.ck){q.ck+=dt;const a=q.ck;q.cur.g.position.x=E.C[0]+.07*sin(a*50)*min(1,a);q.cur.mt.emissiveIntensity=1+a;if(random()<dt*14)E.bits(V(h.x+rnd(-9,9),E.CY+.1,h.z+rnd(-9,9)),4,[0x8a6456,0xff6a18],5,.2);S.shake=max(S.shake,.16);if(a>2.6&&E.up()){q.ck=0;S.shake=1;X.sfx('cannon',1,.6,.05);X.thud(1,30);E.bits(V(h.x,E.CY,h.z),26,[0x8a6456,0xff6a18],9,.5);S.vy=5;S.air=true;take();q.cf()}}
  if(q.phase===0){if(!q.did.say){q.did.say=1;st.after(1.2,()=>E.say(...T8.in))}const r=hypot(E.u,E.w);if(r>7.5&&E.w>-3&&E.up()&&q.t>1)jump();return}
  // the first flock
  if(q.phase===1){q.pt+=dt;if(q.pt>7){stones(dt,2.7);if(!F.n&&!q.rocks.length||F.n===0){q.phase=2;S.hell.back=1;st.after(1,()=>Q===q&&bring(1,kettle))}}}
  if(q.phase===2)stones(dt,1e9);
  if(q.phase===3&&q.list.every(z=>z.dead)){q.phase=4;st.after(1,()=>{if(Q!==q)return;E.say(...T8.cauldronEnd);crack(()=>{q.phase=4.5;q.pt=0;S.hell.mark=max(S.hell.mark||0,1);X.save()})})}
  // the wind falls silent; she hums
  if(q.phase===4.5){q.pt+=dt;q.vt=18;const i=q.pt/.52-3|0;if(i>=0&&i<HUM.length&&i!==q.hm){q.hm=i;HUM[i]&&X.beep(HUM[i],.5,'sine',.045,1)}if(q.pt>2.4&&!q.did.hum){q.did.hum=1;S.hell.song=1;E.say(...T8.song)}if(q.pt>11.5&&!q.did.sw){q.did.sw=1;q.vt=42;E.say(...T8.swallow);F.call({n:X.lite()?32:60,m:40,r:6.9,y:1.9,w:.85,k:.035,every:1.15,low:1,at:below});E.goal('Отбейся от стаи',{now:1})}
   if(q.did.sw&&q.pt>15){stones(dt,2.4);if(F.n===0){q.phase=5;st.after(1,()=>Q===q&&bring(2,beast))}}}
  if(q.phase===5)stones(dt,1e9);
  if(q.phase===6&&q.z.dead&&!E.demons.alive().length){q.phase=7;st.after(.8,()=>{if(Q!==q)return;E.say(...T8.carrierEnd);crack(()=>{q.phase=8;q.pt=0;q.vt=30;E.goal('Прыгай на загривок Немой',{now:1});
    const o=q.mu=zombieModel('mute',null,false);o.g.scale.setScalar(11);E.scene.add(o.g);o.c3=1;A.list().push(o);X.sfx('roar',1,.28,.02);X.sfx('groan',1,.3,.02)})})}
  if(q.phase===8){q.pt+=dt;const o=q.mu,k=sm(q.pt/4.6);o.g.position.set(E.C[0]+mix(-7,0,k),E.CY+mix(-74,-16.2,k),E.C[1]+mix(26,9,k));o.g.rotation.set(mix(-1.15,-.05,k),mix(.5,0,k),.1*sin(q.pt*2),'YXZ');o.cp={w:1,tilt:.1*sin(q.pt*1.4),ty:.3*sin(q.pt*.9),tz:0,hx:-.15,jaw:.1};foeAnim(o,dt,{});S.shake=max(S.shake,.12+.2*k);if(q.pt>1&&!q.did.mu){q.did.mu=1;E.say(...T8.mute)}if(q.pt>5&&!q.did.end){q.did.end=1;S.hell.seen8=1;st.black(1,.5)}if(q.pt>5.7)E.go(285)}}

 // ================= 285: her neck is a road, and the road is alive
 const NR=4.5,WN=3.7,rimN=(u,w)=>max(abs(u)-WN,w-5.2,-8.5-w),neckY=u=>abs(u)<NR-.05?Math.sqrt(NR*NR-u*u)-NR:-NR;
 const NEED=6,GAP=190,HEAD=20;
 function ride(){const lite=X.lite();Q={did:{},phase:1,t:0,X:0,vx:0,d:0,v:0,vt:30,R:0,n:0,fl_:null,br:[],sh:{s:'rest',t:0,n:6.5},roll:0};const q=Q;E.space({mesh:false,rim:rimN,floor:u=>neckY(u),bx:[-30,30],bz:[-30,30],cols:[]});E.sp.fly=(u,w)=>hypot(u,w)-14;E.air({...AIR,far:lite?150:205,near:30,sd:[-10,6,20]});
  shaft('z',31,-44,210);q.led(0);q.em=rush(lite?140:300,'z',24,110);
  {const m=st.put(own(new THREE.Mesh(new THREE.PlaneGeometry(150,150).rotateY(PI),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=exp(-dot(u,u)*22.);gl_FragColor=vec4(vec3(1.2,.42,.1)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}))));m.position.set(E.C[0],E.CY,E.C[1]+205);q.glow=m}
  // the neck: rings of hide, a comb along the ridge
  {const g=q.neck=st.put(new THREE.Group()),L=40,c=new THREE.CylinderGeometry(NR,NR,L,40,60,true).rotateX(PI/2),P=c.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),t=atan2(x,y),top=sm((cos(t)-.35)/.3),b=.16*abs(sin(z*1.15+.3*sin(t*3)))+.05*sin(t*9+z),k=1+b*(1-top*.72)-.02*top;P.setXYZ(i,x*k,y*k,z)}c.computeVertexNormals();const m=own(solid(c,hellRock(.3,{color:0x9a6a6c,soft:.25,bump:1,rough:.55,env:.5,crack:0xff4a10,amt:.25,scale:.5}),0,-NR,-10));m.receiveShadow=true;g.add(m);
   const bm=std(0xc8b48c,{roughness:.6}),cg=new THREE.ConeGeometry(.3,1,5).translate(0,.4,0);for(let i=0;i<34;i++){const z=-28+i*1.13,near=z>-9,s=near?.34+.1*sin(i*2):1.5+.6*sin(i*1.7),a=own(solid(cg,bm,near?(i%2?.1:-.1):0,-.1,z));a.scale.set(s*.9,s*(near?1.2:1.9),s*1.5);a.rotation.x=-.45;g.add(a)}for(const s of[-1,1])for(let i=0;i<9;i++){const a=own(solid(cg,bm,s*(NR*.99),-NR+.6,-22+i*4.1));a.scale.set(1.5,4.2,1.5);a.rotation.set(-.5,0,-s*1.25);g.add(a)}g.position.set(E.C[0],E.CY,E.C[1])}
  const o=q.mu=zombieModel('mute',null,false);o.g.scale.setScalar(11);E.scene.add(o.g);o.c3=1;A.list().push(o);
  const n=E.notch(0,-3,0,{look:.001});n.g.visible=false;n.on=1;E.sp.cols.pop();E.lamp(E.C[0],E.CY+6,E.C[1]+2,60,0xff8a40,26,.1);st.stand(E.C[0]+.4,E.C[1]-1,0);S.camYaw=0;S.camPitch=.3;S.dist=8.5;LV().join(h.x,h.z-1);LV().back(1);E.goal('Держись за Немую и веди её вниз',{now:1});E.say(...T8.n22);next();st.after(3.2,()=>E.say(T8.steer));st.after(8,()=>Q===q&&E.flock.call({n:999,m:7,r:8.2,y:3.4,w:.6,k:.04,every:2.6}))}
 // a floor of hell across the way, and one place in it is thin
 function next(){const q=Q,g=new THREE.Group(),side=q.n%2?1:-1,sx=q.fl_&&q.fl_.miss?q.X+side*rnd(5,7):cl(q.X+side*rnd(8,12),-15,15),m=own(new THREE.Mesh(new THREE.CircleGeometry(54,48,0,6.29).rotateY(PI),hellRock(.07,{color:0x6a463a,crack:0xff4a08,amt:.8,scale:.11})));m.frustumCulled=false;g.add(m);
  const sp=own(new THREE.Mesh(new THREE.CircleGeometry(7.5,40).rotateY(PI),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:E.TIME},vertexShader:'varying vec2 u;void main(){u=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x),k=exp(-r*r*3.)*1.3+.9*smoothstep(.1,.0,abs(r-.62-.04*sin(a*7.+t*2.)))+.5*smoothstep(.06,.0,abs(sin(a*4.+r*5.)))*smoothstep(1.,.2,r);k*=.8+.2*sin(t*6.);gl_FragColor=vec4(vec3(2.1,1.15,.4)*k*smoothstep(1.,.8,r),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})));sp.position.set(sx,-1,-.5);sp.renderOrder=3;sp.frustumCulled=false;g.add(sp);st.put(g);q.fl_={g,sp,sx,z:GAP,pc:0}}
 function smash(ok){const q=Q,f=q.fl_;st.drop(f.g);const N=X.lite()?26:54,I=own(new THREE.InstancedMesh(boulder(1,23,2),hellRock(.16,{color:0x6a463a,crack:0xff5a10,amt:1,scale:.3}),N)),P=Array.from({length:N},(_,i)=>{const a=i*2.4,r=3+Math.sqrt(i/N)*24;return{x:cos(a)*r+(ok?f.sx-q.X:0),y:sin(a)*r-2,z:HEAD+rnd(0,7),s:rnd(.8,3.2)*(r<7?.6:1),v:V(cos(a)*rnd(5,14),sin(a)*rnd(4,12)+3,rnd(-4,16)),r:rnd(0,6)}});I.frustumCulled=false;st.put(I);q.br.push({I,P,t:0});
  S.shake=1;S.stop=max(S.stop||0,.1);X.sfx('cannon',1,ok?.45:.6,.05);X.thud(1,28);X.sfx('clang',.5,.4,.05);X.flashAt(V(h.x,h.y+2,h.z+12),90,0xff8a40);for(let i=0;i<40;i++)fx.push({o:X.puff(V(E.C[0]+rnd(-9,9),E.CY+rnd(-4,10),E.C[1]+HEAD),i%3?0xff8a30:0x4a3428,rnd(.5,1.8),.8,!!(i%3)),t:rnd(.5,1.1),s:1.2,mat:1,v:V(rnd(-9,9),rnd(-4,10),rnd(-26,-8))});
  if(ok){q.n++;S.hp=min(X.maxHp(),S.hp+X.maxHp()*.14);if(q.n<NEED)E.say(T8.through[q.n-1])}else{S.stop=.14;E.hit(.2,h.x,h.z+2,5,.16);f.miss=1;if(E.hint('miss8'))E.say(T8.miss)}
  if(q.n>=NEED){q.phase=2;q.pt=0;E.flock.clear();E.noGoal();S.hell.mute=1;E.say(...T8.bottom);X.save()}else next()}
 function rideTick(dt){const q=Q,l=LV(),s=q.sh,u=E.u;q.t+=dt;if(q.phase===1)q.vt=27+1.6*q.n;q.v+=(q.vt-q.v)*min(1,dt*1.2);q.d+=q.v*dt;
  // whoever stands aside turns her
  const want=q.phase===1&&E.up()?cl(u/2.9,-1.1,1.1):0;q.vx+=(want*8.6-q.vx)*min(1,dt*2.1);q.X=cl(q.X+q.vx*dt,-17,17);if(abs(q.X)>=17)q.vx=0;q.fl.value.set(q.X,0,q.d);q.wall.position.x=E.C[0]-q.X;q.glow.position.x=E.C[0]-q.X*.3;q.led(q.d,q.X);q.em.step(q.d*1.3,q.v,q.X*.5);
  // she shakes them off
  s.t+=dt;let sh=0;if(q.phase===1&&E.up()){if(s.s==='rest'&&s.t>s.n){s.s='warn';s.t=0;s.h=0;X.sfx('groan',1,.35,.05);if(E.hint('shake')||random()<.5)E.say(T8.shake);X.banner('К гребню!')}else if(s.s==='warn'&&s.t>1.15){s.s='shake';s.t=0;X.sfx('roar',.8,.4,.05)}else if(s.s==='shake'){sh=sm(s.t/.15)*(1-sm((s.t-1)/.3));S.shake=max(S.shake,.3*sh);if(!s.h&&s.t>.2&&abs(u)>1.15){s.h=1;E.hit(.13,h.x-u*.5,h.z,7,.2);if(E.hint('slip'))E.say(T8.slip)}if(s.t>1.4){s.s='rest';s.t=0;s.n=rnd(6.5,9.5)}}}
  const warn=s.s==='warn'?sm(s.t/.6):0;q.roll+=(-q.vx*.018+sh*.16*sin(E.t*19)+warn*.03*sin(E.t*30)-q.roll)*min(1,dt*12);q.neck.rotation.z=q.roll;q.neck.position.y=E.CY+.1*sin(E.t*1.6);
  const o=q.mu;o.g.position.set(E.C[0]+.12*q.vx,E.CY-14.9+.1*sin(E.t*1.6),E.C[1]+18.5);o.g.rotation.set(0,.035*q.vx,q.roll*1.2);o.cp={w:1,tilt:.05*sin(E.t*1.6),ty:cl(q.vx*.05,-.4,.4)+sh*.3*sin(E.t*15),tz:sh*.2*sin(E.t*13),hx:.06-.25*warn,jaw:.2*warn+.3*sh};foeAnim(o,dt,{});
  // the comb gives light when one has to hold on to it
  if((warn||sh)&&random()<dt*40)fx.push({o:X.puff(V(E.C[0]+rnd(-.3,.3),h.y+.2,h.z+rnd(-3,3)),0xffd080,rnd(.06,.16),.9,true),t:.5,s:.2,mat:1,v:V(0,1.2,0)});
  const f=q.fl_;if(q.phase===1&&f){if(E.up())f.z-=q.v*dt;f.g.position.set(E.C[0]-q.X,E.CY+1,E.C[1]+f.z);f.sp.position.x=f.sx;const k=1+.06*sin(E.t*5);f.sp.scale.setScalar(k);if(f.z<46)S.shake=max(S.shake,.18*(1-(f.z-HEAD)/26));if(f.z<HEAD)smash(abs(f.sx-q.X)<4.4)}
  for(const b of[...q.br]){b.t+=dt;const d=q.dm||(q.dm=new THREE.Object3D());b.P.forEach((p,i)=>{p.x+=p.v.x*dt;p.y+=p.v.y*dt;p.z+=(p.v.z-q.v*1.25)*dt;d.position.set(E.C[0]+p.x,E.CY+p.y+(abs(p.x)<5&&abs(p.y)<5?7:0),E.C[1]+p.z);d.rotation.set(p.r+b.t*2,p.r,b.t);d.scale.setScalar(p.s);d.updateMatrix();b.I.setMatrixAt(i,d.matrix)});b.I.instanceMatrix.needsUpdate=true;if(b.t>2.6){st.drop(b.I);q.br.splice(q.br.indexOf(b),1)}}
  if(random()<dt*16)fx.push({o:X.puff(V(h.x+rnd(-4,4),h.y+rnd(0,4),h.z+12),0xff8a40,rnd(.05,.16),.7,true),t:.5,s:.2,mat:1,v:V(0,0,-30)});
  if((q.ws=(q.ws||0)-dt)<0){q.ws=rnd(1,1.8);X.sfx('breath',.2,.4,.1)}
  if(q.phase===2){q.pt+=dt;q.vt=54;if(q.pt>3&&!q.did.end){q.did.end=1;st.black(1,1)}if(q.pt>4.4){q.phase=9;E.go(290)}}}
 const drop1=o=>{const l=A.list(),i=l.indexOf(o);if(i>=0)l.splice(i,1);E.scene.remove(o.g);for(const m of o.own)m.dispose()};
 return{from:280,to:290,
  hop(){const q=Q;if(!q||!q.wind||S.dash>0||q.hc>E.t)return;q.hc=E.t+.55;S.vy=9.5;X.sfx('sword',.2,.5,.1);for(let i=0;i<8;i++)fx.push({o:X.puff(V(h.x+rnd(-.6,.6),h.y-.4,h.z+rnd(-.6,.6)),0xe0b090,rnd(.2,.5),.5),t:.5,s:1.5,mat:1,v:V(rnd(-1,1),-5,rnd(-1,1))})},
  start(n){step=n;st.black(1,0);n<285?E.load(['liv','cauldron','stitched','carrier','spark','mute'],fall):E.load(['liv','mute'],ride)},
  tick(dt){if(!Q)return;step<285?fallTick(dt):rideTick(dt)},
  end(){if(!Q)return;S.windy=0;S.air=false;S.vy=0;if(Q.mu)drop1(Q.mu);Q=null},
  fell(){const q=Q;if(!q)return;LV().back(q.wind||step>=285?1:0);if(step>=285){st.stand(E.C[0]+.3,E.C[1]-1,0);q.sh={s:'rest',t:0,n:7};q.vx=0;if(q.fl_)q.fl_.z=max(q.fl_.z,GAP*.8);return}for(const o of q.rocks)st.drop(o.g);q.rocks=[];q.rt=4},
  direct:()=>step>=285?'Незнакомка: «Пятно слева, шагай влево. Справа, вправо. А когда она трясёт, стой у самого гребня».':Q&&Q.wind?'Незнакомка: «Светится воздух под ногами, уходи. А летунов бей рывком, они не успевают».':null,
  near(add){const q=Q;if(q&&step<285&&q.phase===0)add(E.C[0],E.C[1]+6.6,3.4,'Прыгнуть в Глотку',jump)},
  q(){const q=Q;if(!q)return'';if(step>=285){if(q.phase>1)return'<b>Держись!</b><span></span>';const d=q.fl_?q.fl_.sx-q.X:0;return`<b>Держись за Немую и веди её вниз</b><span>${q.sh.s!=='rest'?'К гребню, она сбрасывает!':abs(d)<3.4?'Так держать, пятно впереди':d>0?'Пятно слева: шагни влево':'Пятно справа: шагни вправо'}. Пробито ${q.n} из ${NEED}</span>`}
   return q.phase===0?'<b>Прыгай в Глотку</b><span></span>':q.phase===1||q.did.sw&&q.phase===4.5?`<b>Отбейся от стаи</b><span>Осталось: ${E.flock.n}</span>`:q.phase===3?'<b>Одолей Котёл</b><span>Пробка у него на спине</span>':q.phase===6?'<b>Одолей Носильщика</b><span>Бей в хромое колено</span>':'<b>Падай вместе с незнакомкой</b><span></span>'},
  at(){const q=Q;if(!q)return null;if(step>=285)return null;const z=q.phase===3?q.list.find(z=>!z.dead):q.phase===6&&!q.z.dead?q.z:null;return z?[z.g.position.x,z.g.position.z]:q.phase===0?[E.C[0],E.C[1]+6.6]:null},
  get Q(){return Q},debug:{jump,bring,kettle,beast,crack,smash,landed}}}
