// ===== 217, «Огненный перевал»: between the first circle and the second hell lies open. A wide road winds over the rocks and grows narrow, in the gorges on both sides lava boils,
// on the road stand pools of fire, the wind comes from the side and wants him down there. Then a river of lava cuts the road. One may run through it and come out half dead,
// and one may think of the ravens: whoever flies over fire pays nothing to it. On the other bank somebody waits
import * as THREE from 'three';
import {V,cl,sm,rnd,mix,std,own,solid} from './act5.js';
import {seg,hellRock} from './hell.js';
import {boulder} from './rock.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,sqrt,random}=Math;
const YL=-13,W0=-152,RA=78,RB=105,SW=127;
const cx0=w=>16*sin(w*.042)+7*sin(w*.091+1),dx0=w=>.672*cos(w*.042)+.637*cos(w*.091+1),SX=cx0(76),cxm=w=>w<76?cx0(w):SX;
export function makeHellPass(E){const {X,S,h,st,FX,fx,H,TXT}=E,L=TXT.pass;let Q=null;
 // ---- the land. Under zero of road() one stands on rock
 const hw=w=>mix(5.8,2.05,sm((w+118)/176))+.45*sin(w*.23)+.25*sin(w*.61+1),CR=[[-66,2.1],[-6,2.3],[38,2]],
  crack=(u,w)=>{let d=9;for(const [c,b] of CR)d=min(d,abs(w-c-.14*(u-cx0(c))-.35*sin(u*1.1+c))-b);return d},
  road=(u,w)=>{const k=sqrt(1+dx0(w)**2),n=.35*sin(u*.9+w*.7)+.2*sin(u*2.1-w*1.3);let d=99;if(w<79)d=max(abs(u-cx0(w))/k-hw(w),-crack(u,w),w-RA-.6*sin(u*.8));d=min(d,hypot(u-cx0(W0)-2,w-W0)-10.5,hypot(u-SX,w-70.5)-7.4,hypot(u-SX,(w-SW))-21,seg(u,w,SX,140,SX,170,4.6));return d+n},
  bed=(u,w)=>max(abs(u-SX-1.5*sin(w*.3))-10,RA-3-w,w-RB-5),
  hgt=w=>{const k=sm((w+30)/104);return mix(2.6*sin(w*.047+.6)+1.4*sin(w*.11),YL+.55,k)+(w>RB?1.5*sm((w-RB-2)/12):0)},
  ridge=(u,w)=>.5+.5*sin(u*.11+1.7*sin(w*.05))*sin(w*.083+u*.03)+.22*sin(u*.31+w*.27)+.12*sin(u*.7-w*.5),
  floor=(u,w)=>{const d=road(u,w),y=hgt(w);if(d<=0)return y+.07*sin(u*1.1+w*.5)*sin(w*.9-u*.4)+.35*(1-sm(-d/1.1))*(.5+.5*sin(u*1.7+w*2.3));const b=1-sm((bed(u,w)+1.5)/3),low=mix(YL-3.4,YL-.72,b),/* out of the river the bank is low: a man who has run through fire must not be stopped by a step */f=sm(d/(1.3+.17*(y-YL)+2.3*b)),m=sm((d-10.5)/17)*(1-.96*(1-sm((abs(w-91-.05*u)-9)/9)));return mix(y+.35,low,f)+(d<5?.5*sin(u*1.3+w*.7)*sin(w*1.9-u*.5)*sin(f*PI)*(1-.9*b):0)+m*(13+21*ridge(u,w))},
  // where fire stands over the rock: near enough to a distance
  sea=(u,w)=>{const d=road(u,w);return max(.55*(1.3+.17*(hgt(w)-YL))-d,d-15.5+(abs(w-91)<11?-60:0))};
 const POOLS=[[-118,-2.4,1.7],[-108,2.6,1.9],[-97,-1.6,1.5],[-88,2.2,1.9],[-83,-3,1.3],[-52,1.7,1.7],[-44,-1.9,1.6],[-34,1.5,1.6],[-25,-1.6,1.5],[-17,1.6,1.3],[6,-1.1,1.3],[14,1.3,1.25],[22,-1.1,1.15],[30,1,1.1],[47,-.8,1.05],[55,.9,1.05],[62,-.7,1]].map(([w,o,r])=>[cx0(w)+o*sqrt(1+dx0(w)**2),w,r]);
 const NOTCH=[-141,-36,28,69.5],at=(w,o=0)=>[cx0(w)+o*sqrt(1+dx0(w)**2),w];
 function land(lite){const W=[],ds=lite?1.7:.95;for(let w=-176;w<=178;w+=ds)W.push(w);const C=[0],add=(to,s)=>{let c=C[C.length-1];while(c<to-.01)C.push(c+=s)};add(8,lite?1.15:.68);add(23,lite?2:1.25);add(41,lite?4:2.8);add(83,lite?9:6);const cols=[...C.slice(1).map(c=>-c).reverse(),...C],nx=cols.length,nz=W.length,P=new Float32Array(nx*nz*3),I=[];let k=0;for(const w of W)for(const c of cols){const u=cxm(w)*(1-sm((abs(c)-40)/40))+c*(w<70?min(1.5,sqrt(1+dx0(w)**2)):1);P[k++]=u;P[k++]=floor(u,w);P[k++]=w}for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;I.push(a,c,b,b,c,d)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nx*nz*2),2));G.setIndex(I);G.computeVertexNormals();E.lit(G);const m=st.put(own(new THREE.Mesh(G,hellRock(.27,{color:0xa4968f,grey:1,rough:.78,env:.35,bump:.95,crack:0xff3408,amt:.55,scale:.21}))));m.position.set(E.C[0],E.CY,E.C[1]);m.receiveShadow=true;m.frustumCulled=false}
 // ---- what stands by the road: ribs of something that was greater than a mountain, its skull in the lava, the dead on stakes
 function bones(lite){const bm=hellRock(.6,{color:0xb09a80,grey:1,rough:.7,env:.3}),o=new THREE.Object3D();
  for(const [w0,n,R] of[[-104,7,8.6],[2,5,6.4]]){const g=new THREE.TorusGeometry(1,.052,7,26,PI*1.16).rotateZ(-PI*.08),I=new THREE.InstancedMesh(g,bm,n);for(let i=0;i<n;i++){const w=w0+i*3.6,[u]=at(w),r=R*(1-.07*abs(i-n/2+.5));o.position.set(E.C[0]+u,E.CY+hgt(w)-.6,E.C[1]+w);o.rotation.set(.16*sin(i*2),Math.atan(dx0(w)),.05*sin(i*3));o.scale.set(r,r*.94,r*1.3);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.castShadow=true;I.frustumCulled=false;st.put(own(I));const a=at(w0-3),b=at(w0+n*3.6),c=new THREE.CatmullRomCurve3(Array.from({length:7},(_,i)=>{const w=mix(w0-3,w0+n*3.6,i/6);return V(E.C[0]+at(w)[0],E.CY+hgt(w)-.6+R*.96+.25*sin(i*2),E.C[1]+w)}));const s=st.put(own(solid(new THREE.TubeGeometry(c,40,.42,7),bm)));s.frustumCulled=false}
  {const s=solid(E.land.shape('skull').clone(),bm),w=-112,[u]=at(w,-25);s.position.set(E.C[0]+u,E.CY+YL+5,E.C[1]+w);s.scale.setScalar(62);s.rotation.set(.34,1.15,-.22);st.put(own(s));const t=solid(E.land.shape('skull').clone(),bm),[a]=at(30,23);t.position.set(E.C[0]+a,E.CY+YL+3,E.C[1]+30);t.scale.setScalar(44);t.rotation.set(-.3,-2.1,.4);st.put(own(t))}
  const L_=[];for(const [w,s] of[[-128,1],[-124,-1],[-112,1],[-93,-1],[-76,1],[-71,-1],[-57,-1],[-48,1],[-29,-1],[-12,1],[10,1],[19,-1],[44,1],[59,-1]])L_.push([...at(w,s*(hw(w)-.35)),.12*sin(w*3),w]);E.land.impale(L_);
  for(const [w,s,k] of[[-134,-1,1],[-60,1,.9],[-22,-1,.9],[34,1,.8],[72,1,1],[72,-1,1]]){const [u]=w>70?[SX+s*5.6]:at(w,s*(hw(w)-.7)),p=E.at(u,w);E.fire(p.x,p.z,k)}
  // rocks along the edge and the stones that shut the way on
  const rk=hellRock(.3,{color:0x8c807b,grey:1,rough:.8,env:.35,crack:0xff3408,amt:.45,scale:.3});for(const j of[0,1]){const N=lite?50:110,I=new THREE.InstancedMesh(boulder(1,3+j*5,3),rk,N);let k=0;for(let i=0;i<4000&&k<N;i++){const w=rnd(-165,160),u=cxm(w)+rnd(-34,34),d=road(u,w),big=d>12;if(!(d>-.9&&d<-.25&&w<74)&&!big||bed(u,w)<3)continue;const s=big?rnd(1.6,5.5):rnd(.3,.75);o.position.set(E.C[0]+u,E.CY+floor(u,w)+s*.2,E.C[1]+w);o.rotation.set(rnd(-.4,.4),rnd(0,6),rnd(-.4,.4));o.scale.set(s,s*rnd(.8,1.9),s);o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.count=k;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;st.put(own(I))}
  Q.door=st.put(new THREE.Group());Q.dcol=[];for(let i=0;i<9;i++){const b=solid(boulder(1.5+.4*(i%3),i+3,2),rk),p=E.at(SX+((i%3)-1)*2.9,149+.5*(i%2));b.position.set(p.x,p.y+.8+(i/3|0)*1.9,p.z);b.rotation.set(i,i*2,0);Q.door.add(b)}own(Q.door);for(const k of[-3.6,-1.8,0,1.8,3.6]){const c=[E.C[0]+SX+k,E.C[1]+149,1.4];Q.dcol.push(c);E.sp.cols.push(c)}
  // lava that comes down from the mountains
  for(const [w,s] of[[-122,1],[-80,-1],[-38,1],[-14,-1],[26,1],[52,-1]]){const d0=hw(w)+22,[u]=at(w,s*d0);E.land.fall(u,w,YL+15,YL-.4,rnd(4,6.5),-s*PI/2+Math.atan(dx0(w)),{lean:8,blood:.45,speed:1.1})}}
 function start_(){const lite=X.lite(),mk=S.hell.mark||0;Q={t:0,did:{},phase:mk>2?3:0,wind:{t:5,k:0,d:1,s:0},safe:null,back:0,z:null,pops:0};const q=Q;
  E.space({rim:(u,w)=>max(abs(u-cxm(w))-(w>112?30:46),W0-8.5-w,w-168,w>140?abs(u-SX)-30+3*(w-140):-9),floor,bx:[-76,90],bz:[-176,178],mesh:false,cols:[],pools:POOLS,lava:[{sdf:sea,bx:[-92,106],bz:[-178,180],step:3.2,pad:4,y:()=>YL,bodies:70,bb:[-34,46],dir:(u,w)=>{const k=sm((abs(w-91)-8)/10),d=dx0(w),l=hypot(1,d);return[mix(.55,d/l*.34,k),mix(0,.34/l,k)]},flow:[0,0],blood:.55,burn:.2,gl:5,lh:8}]});
  for(const p of POOLS)p[3]=1;E.air({hemi:3.1,hc:[.88,.52,.47],hg:[.68,.23,.13],fog:[.19,.038,.026],near:22,far:lite?120:200,sun:1.3,sc:[1,.42,.28],sd:[34,26,20],sky:{light:1.15,embers:.4}});
  land(lite);bones(lite);E.land.litter(40,[-30,40],[-148,72],(u,w)=>road(u,w)<-.8&&POOLS.every(p=>hypot(u-p[0],w-p[1])>p[2]+.8)&&abs(u-cx0(w))>.9,{ember:.4});
  const nt=(w,o,ry,d)=>{const [u]=at(w,o);return E.notch(u,w,ry,d)};nt(NOTCH[0],-3.2,2.6,{cm:136,look:Math.atan(dx0(-120)),lines:['НЕ СТОЙ','на ветру'],ty:360,say:L.n1});nt(NOTCH[1],-2.9,2.5,{cm:136,look:Math.atan(dx0(-20)),lines:['обходи','ОГОНЬ'],ty:360});nt(NOTCH[2],-1.5,2.4,{cm:136,look:Math.atan(dx0(44)),lines:['трещина:','с РАЗБЕГА'],ty:360});
  E.notch(SX-4.4,NOTCH[3],2.5,{cm:137,look:0,lines:['НЕ ИДИ','БЕГИ.','или лети'],ty:330,draw(L){for(const [a,b,k] of[[70,150,1],[150,120,.8],[190,180,.6]]){L(a-30*k,b-12*k,a,b,a+30*k,b-12*k)}},say:L.n4});E.notch(SX-7.5,111,2.2,{cm:137,look:0,lines:['ДАЛЬШЕ','вместе с ним','не иди'],ty:360});
  E.toMark();S.dist=6.6;q.safe=[h.x,h.z];const p=E.at(SX,SW+6);if(!S.hell.glot){guard(p)}else open_(1);E.goal(mk>2?'Переберись через реку лавы':'Иди по дороге через перевал',{now:1});if(mk<1)E.say(L.in)}
 function guard(p){const q=Q;q.z=E.demons.add('maw',p.x,p.z,{wait:1});q.z.g.rotation.y=PI;q.hold=1}
 function open_(now){const q=Q;q.open=1;q.door.visible=false;for(const c of q.dcol)c.off=1;if(now)return;const p=E.at(SX,149);X.sfx('cannon',.8,.6,.1);X.thud(1,30);S.shake=.8;E.dust(p.x,p.z,26,2.6,0x6a5a54,1.6)}
 // the lava throws him back to where he stood last
 function spat(){const q=Q,x=h.x,z=h.z,y=E.CY+YL;X.sfx('flame',.9,.7,.1);X.sfx('cannon',.35,1.2,.1);FX.sparks(V(x,y+.6,z),40,[3.4,1.1,.25],8,.14,.8);X.flashAt(V(x,y+2,z),40,0xff6a20);S.hp-=X.maxHp()*.17;X.hurt();S.shake=max(S.shake,.7);S.dash=0;if(S.hp<=0)return;h.set(q.safe[0],H(q.safe[0],q.safe[1])+2.4,q.safe[1]);S.air=true;S.airT=.2;S.vy=3;S.pace=0;S.inv=max(S.inv||0,.8);st.black(1,0);st.black(0,.5);st.smoke(h,16,0x1a0c0a,1,1.6);if(E.hint('spat'))E.say(L.spat)}
 // ---- the wind: first the ash runs over the road, then it strikes from the side
 function wind(dt){const q=Q,o=q.wind,w=E.w,A=atan2(dx0(w),1),on=E.up()&&w>-132&&w<74&&!S.crow;if(!on&&o.s===0){return}o.t-=dt;const ux=cos(A)*o.d,uz=-sin(A)*o.d;
  if(o.s===0&&o.t<=0){o.s=1;o.t=1.25;o.d=random()<.5?-1:1;X.sfx('wraith',.32,.45,.1);X.sfx('breath',.4,.5,.1);if(E.hint('wind'))E.say(L.wind)}else if(o.s===1&&o.t<=0){o.s=2;o.t=1.5;X.sfx('breath',.8,.35,.05);X.sfx('wraith',.45,.35,.05)}else if(o.s===2&&o.t<=0){o.s=0;o.t=rnd(5,9)}
  const k=o.s===2?sin(cl((1.5-o.t)/1.5)*PI)**.6:0;o.k+=((o.s===1?.35:k)-o.k)*min(1,dt*6);if(E.land.ashWind)E.land.ashWind(.5+ux*16*o.k,.2+uz*16*o.k);
  if(o.s&&random()<dt*(o.s===1?40:90))fx.push({o:X.puff(V(h.x-ux*rnd(3,11)+rnd(-5,5),h.y+rnd(.1,2.6),h.z-uz*rnd(3,11)+rnd(-5,5)),random()<.2?0xff6a24:0x2a1a18,rnd(.08,.3),.75,random()<.2),t:rnd(.5,.9),s:.6,mat:1,v:V(ux*rnd(11,17),rnd(-.4,.6),uz*rnd(11,17))});
  /* who runs against it or stands low is carried less */if(k>0&&!(S.dash>0)){const v=(S.air?5.6:3.3)*k*(S.duck?.35:1)*(1-.35*sm((w-20)/40));h.x+=ux*v*dt;h.z+=uz*v*dt}}
 function tick_(dt){const q=Q,u=E.u,w=E.w;q.t+=dt;const d=road(u,w),y=h.y-E.CY;
  if(!S.crow&&!S.air&&d<-.5&&E.up()&&E.sp.lava.every(l=>l.sdf(u,w)>.3))q.safe=[h.x,h.z];
  // knee deep in fire the legs hardly go
  const in_=bed(u,w)<0,wade=!S.crow&&in_&&y<YL+.1&&d>0;if(!S.hooked)S.heavy=wade?.62:0;if(wade){if(!q.did.river){q.did.river=1;E.say(L.river)}if(random()<dt*30)FX.sparks(V(h.x,E.CY+YL+.2,h.z),3,[3.2,.9,.2],4,.1,.5)}
  if(!S.crow&&!in_&&y<YL+.35&&d>.6&&E.up())return spat();
  wind(dt);
  // the lava breathes: bubbles burst near the road
  if((q.pops-=dt)<0){q.pops=rnd(.35,1);const a=rnd(0,6.28),r=rnd(7,24),x=u+sin(a)*r,z=w+cos(a)*r;if(sea(x,z)<-1){const p=V(E.C[0]+x,E.CY+YL+.3,E.C[1]+z);FX.sparks(p,14,[3.4,1,.22],rnd(4,9),.13,.9);for(let i=0;i<5;i++)fx.push({o:X.puff(V(p.x+rnd(-.5,.5),p.y,p.z+rnd(-.5,.5)),i%2?0xff6a20:0x1a0d0b,rnd(.3,.8),.8,i%2),t:rnd(.4,1),s:1.5,mat:1,v:V(rnd(-1,1),rnd(2,5),rnd(-1,1))});if(r<15)X.sfx('flame',.16*E.vol(p.x,p.z,30),.5,.2)}}
  if(w>-100&&!q.did.view){q.did.view=1;E.say(L.view)}
  if(w>RA-16&&w<RB&&!q.did.bank){q.did.bank=1;E.goal('Переберись через реку лавы',{now:1});if(E.hint('bank'))E.say(L.bank)}
  if(q.phase<4&&w>RB+1&&d<-1&&!S.crow){q.phase=4;if(q.z){q.hold=0;if(q.z.wake)q.z.wake();X.sfx('roar',.9,.5,.05);S.shake=.6;E.say(L.guard);E.goal('Одолей того, кто ждал на берегу',{now:1})}}
  
  if(q.phase===4&&(!q.z||q.z.dead)&&!q.open){q.phase=5;S.hell.glot=1;X.save();st.after(1.6,()=>E.say(...L.end));st.after(3.2,()=>{if(Q!==q)return;/* whom the Maw kept away: the sky over the bank is theirs now */S.hp=max(S.hp,X.maxHp()*.75);X.sfx('wraith',.7,1.7,.05);E.flock.call({n:X.lite()?16:30,m:30,r:7.6,y:3.3,w:.75,k:.03,every:1.6});q.fly=1;E.goal('Отбейся от стаи',{now:1})})}
  if(q.fly===1&&E.flock.n===0){q.fly=2;st.after(.8,()=>{if(Q!==q)return;open_();E.goal('Иди глубже',{now:1})})}
  // while he fights nobody goes back over the river
  if((q.phase===4&&q.z&&!q.z.dead||q.fly===1)&&w<RB-1&&!S.crow)h.z=E.C[1]+RB-1;if(q.open&&w>157&&E.up())E.go(220)}
 return{from:217,to:220,sky:true,hot:(u,w)=>road(u,w)>-.7||POOLS.some(p=>hypot(u-p[0],w-p[1])<p[2]+.8),top:34,road,
  start(n){st.black(1,0);E.load(['maw','imp'],start_)},tick(dt){if(Q)tick_(dt)},end(){Q=null;S.heavy=0},fell(){if(Q){S.heavy=0;Q.wind.s=0;Q.wind.t=4;if(Q.z&&!Q.z.dead&&Q.phase===4){Q.phase=3;Q.hold=1;Q.z.g.position.copy(E.at(SX,SW+6));Q.z.sleep&&Q.z.sleep()}}},
  direct:()=>E.w>RA-20?'Беги через лаву рывками, не останавливайся. Или стань стаей и перелети её.':'Ветер сначала гонит пепел, потом бьёт. Отойди от края заранее.',near(){},q(){const q=Q;return !q?'':q.phase===4?'<b>Одолей того, кто ждал на берегу</b><span></span>':q.fly===1?`<b>Отбейся от стаи</b><span>Осталось: ${E.flock.n}</span>`:q.open?'<b>Иди глубже</b><span></span>':q.did.bank?'<b>Переберись через реку лавы</b><span>Огонь ест жизнь. Птицам он не мешает</span>':'<b>Пройди Огненный перевал</b><span>Обходи лужи, берегись ветра</span>'},get Q(){return Q}}}
