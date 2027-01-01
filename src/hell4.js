// ===== the fourth circle, «Обман». White fog, and in it Solvik as it was. Nobody here leaves a track in the ash, and even the goal on the screen lies.
// 240: the village. Those who are glad to see him strike when he turns his back; the one true thing is a row of small footprints. 242: where they end, the stranger comes out of the fog with two blades.
// 244: she walks beside him; Плакальщица hangs in her chains. 246: a door without a house, and little Liv on its threshold, who begs to be taken home
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid} from './act5.js';
import {seg,wob,join,hellRock} from './hell.js';
import {foeAnim,zombieModel,boneAt,BONE} from './foes.js';
import {HOUSES} from './village.js';
import {boulder} from './rock.js';
import {U} from './isle.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random,floor,round,ceil}=Math;
export function makeHell4(E){const {X,A,S,h,st,FX,fx,H,TXT}=E,T4=TXT.c4,TL=TXT.liv;let Q=null,step=0;const v=V(),LV=()=>E.liv;
 const WHITE={hemi:3.1,hc:[.86,.88,.92],hg:[.6,.58,.56],fog:[.56,.575,.59],near:3,far:30,sun:1.3,sc:[1,.98,.94],sd:[20,44,-16],sky:[[.56,.575,.59],[.66,.675,.69]]};
 // ---- tracks in the ash: his own, hers, and the small ones that lead on
 let pt=null;const printT=()=>{if(pt)return pt;const c=document.createElement('canvas');c.width=48;c.height=96;const x=c.getContext('2d');x.fillStyle='#fff';x.filter='blur(2px)';x.beginPath();x.ellipse(24,30,13,22,0,0,7);x.fill();x.beginPath();x.ellipse(24,74,10,13,0,0,7);x.fill();pt=new THREE.CanvasTexture(c);return pt};
 function prints(N,op=.55){const g=new THREE.PlaneGeometry(.17,.34).rotateX(-PI/2),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0x2a2622,alphaMap:printT(),transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),N),o=new THREE.Object3D();m.frustumCulled=false;m.count=0;m.renderOrder=1;st.put(own(m));let n=0;
  return{m,add(x,z,a,s=1){o.position.set(x,H(x,z)+.05,z);o.rotation.set(0,a+PI,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(n%N,o.matrix);n++;m.count=min(n,N);m.instanceMatrix.needsUpdate=true}}}
 function kingPrints(){const q=Q;if(S.air)return;const d=hypot(h.x-(q.px??h.x),h.z-(q.pz??h.z));if(q.px===undefined||d>.72){if(q.px!==undefined&&d<4){const a=atan2(h.x-q.px,h.z-q.pz),s=q.ps=-(q.ps||1);q.P.add(h.x+cos(a)*.14*s,h.z-sin(a)*.14*s,a,1)}q.px=h.x;q.pz=h.z}}
 const ashM=()=>{const m=hellRock(.3,{color:0xffffff,rough:1,env:.15,bump:.22,grey:1,soft:.72});m.color.setRGB(2.3,2.25,2.2);return m};
 const ground=(fy,x0,x1,z0,z1,s)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0,round((x1-x0)/s),round((z1-z0)/s)).rotateX(-PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,fy(P.getX(i),P.getZ(i)));g.computeVertexNormals();const m=st.put(own(new THREE.Mesh(g,ashM())));m.position.set(E.C[0],E.CY,E.C[1]);m.receiveShadow=true;m.frustumCulled=false;return m};
 // ash goes on falling, slowly, and never lies thicker
 const fall=dt=>{if(random()<dt*12)fx.push({o:X.puff(V(h.x+rnd(-9,9),h.y+rnd(2,6),h.z+rnd(-9,9)),0xf4f2ee,rnd(.03,.07),.8),t:rnd(2,4),s:0,mat:1,v:V(rnd(-.3,.3),-rnd(.4,.8),rnd(-.3,.3))})};
 // the houses are painted with the air of the island: here that air is white
 let uf=null;const islandAir=()=>{const q=Q;if(!q||!q.vil){return}if(uf===null)uf=U.uFog.value;const a=E.airNow.fog;U.uFog.value=1/mix(15,2.2,q.fog||0);U.uHor.value.setRGB(...a);U.uZen.value.setRGB(...a);U.uGlow.value.setRGB(0,0,0)},airBack=()=>{if(uf!==null){U.uFog.value=uf;uf=null}};
 const body=(k,u,w,a,s=1)=>{const o=zombieModel(k,null,false),p=E.at(u,w);o.g.scale.setScalar(s);o.g.position.copy(p);o.g.rotation.y=a;E.scene.add(o.g);o.c3=1;A.list().push(o);return o},unbody=o=>{const l=A.list(),i=l.indexOf(o);if(i>=0)l.splice(i,1);E.scene.remove(o.g);for(const m of o.own)m.dispose()};

 // ================= 240 and 242: Solvik that never burnt
 const SQ=[2.5,1.5],RV=37,rimV=(u,w)=>hypot(u,w)-RV;let hv=null;
 const vh=()=>{if(hv)return hv;const p=X.pl().vilP,x=-p.e,z=p.n,Y=X.ISL.H0(x,z);return hv=(u,w)=>{const r=hypot(u,w);return mix(max(-1.4,X.ISL.H0(x+u,z+w)-Y),0,sm((r-27)/8))}};
 const FOLKS=[['ulf',-6.5,-9.5,1.09],['ingrid',6.4,-4.6,.97],['gunnar',-9.2,3.8,1.07],['astrid',8.8,8.4,.95],['brand',-1.2,13.2,1.1]];
 // the small tracks: in at the gate, round the houses, to the square
 const TRAIL=[[-1.2,-33],[.4,-26],[3.4,-21],[2.2,-14],[-1.6,-9],[-3.4,-3],[-.6,.2],[2.5,1.5]];
 function village(phase){const lite=X.lite();Q={phase,t:0,men:[],did:{},w:0,n:0};const q=Q,f=vh(),P=X.pl();E.space({rim:rimV,floor:f,bx:[-44,44],bz:[-44,44],mesh:false,cols:[]});E.air({...WHITE,far:phase?17:27});ground(f,-46,46,-46,46,lite?1.5:1);
  // the houses are those of the island: the same stones and straw, only the place is another
  if(!phase){const g=q.vil=(P.looks?P.looks[0]:P.vilG).clone();g.position.set(E.C[0],E.CY,E.C[1]);g.rotation.set(0,0,0);g.visible=true;g.traverse(o=>{o.userData={...o.userData,keep:1,own:0};o.matrixAutoUpdate=true;o.visible=true});st.put(g);g.updateMatrixWorld(true);if(P.vil){E.sp.boxes=[...P.vil.walls.map(([x,z,a,b,r])=>[E.C[0]+x,E.C[1]+z,a,b,r])];for(const F of P.vil.fences)for(let i=0;i<F.length-1;i++){const [a,b]=F[i],[c,d]=F[i+1],l=hypot(c-a,d-b);if(l>.05)E.sp.boxes.push([E.C[0]+(a+c)/2,E.C[1]+(b+d)/2,l/2+.06,.14,atan2(-(d-b),c-a)])}for(const [x,z,r] of P.vil.posts)E.sp.cols.push([E.C[0]+x,E.C[1]+z,r])}}
  q.P=prints(240);q.K=prints(200,.9);E.print=(x,z,a,s)=>q.P.add(x,z,a,s);let s=1;for(let i=0;i<TRAIL.length-1;i++){const [a,b]=TRAIL[i],[c,d]=TRAIL[i+1],l=hypot(c-a,d-b),y=atan2(c-a,d-b);for(let k=0;k<l;k+=.48){s=-s;const u=a+(c-a)*k/l+.25*sin((i*7+k)*.9),w=b+(d-b)*k/l;q.K.add(E.C[0]+u+cos(y)*.09*s,E.C[1]+w-sin(y)*.09*s,y+.2*sin(k),.62)}}
  const n0=E.sp.cols.length;E.notch(-3.4,-32.6,2.4,{cm:152,look:.05,lines:['У НИХ НЕТ','СЛЕДОВ.','у меня есть'],ty:350,say:T4.n8});E.notch(6.6,-1.2,-1.5,{cm:152,look:-PI/2,lines:['бей, когда','бьют'],ty:360});for(const c of E.sp.cols.slice(n0))c.keep=1;
  for(const u of[-14,14])E.lamp(E.C[0]+u,E.CY+3,E.C[1]+4,10,0xffc890,16,.05);E.toMark();S.dist=5.2;
  if(!phase){for(const [k,u,w,s] of FOLKS){const z=E.demons.small('p_'+k,E.C[0]+u,E.C[1]+w,{now:1,prey:0});z.cine=1;z.name=k;z.bar.visible=false;z.g.scale.setScalar(s);z.g.rotation.y=atan2(SQ[0]-u,SQ[1]-w)+rnd(-.6,.6);z.home=[u,w];z.st='stand';q.men.push(z)}E.goal('Ты дома. Поздоровайся с Ульфом',{now:1});E.say(...T4.home)}else duelStart()}
 const lieAt=()=>Q.men.find(z=>z.st==='stand');
 // what stands in the clothes of a man
 function bare(z){if(z.st==='foe')return;z.st='foe';z.cine=0;z.cp=null;z.prey=X.prey;z.keep=13;z.hitCd=.9;for(const m of z.own)m.color.setRGB(.16,.15,.17);const p=z.g.position;for(let i=0;i<12;i++)fx.push({o:X.puff(V(p.x+rnd(-.4,.4),p.y+rnd(.2,1.9),p.z+rnd(-.4,.4)),i%3?0xe8e6e2:0x1a1618,rnd(.25,.6),.7),t:rnd(.4,.9),s:1.4,mat:1,v:V(rnd(-1.4,1.4),rnd(0,1),rnd(-1.4,1.4))});X.sfx('roar',.5,1.5,.1);Q.n++}
 function folkStep(dt){const q=Q;for(const z of q.men){if(z.dead||z.st==='foe')continue;const p=z.g.position,d=hypot(h.x-p.x,h.z-p.z),a=atan2(h.x-p.x,h.z-p.z);let sp=0,cp={w:.8,ax:[-.15,-.15],az:[-.08,.08],el:[-.3,-.3],tilt:.03,hx:.02,jaw:.02,soft:1};z.hx_=z.hx_??z.hp;
   if(z.hp<z.hx_){bare(z);continue}
   if(z.st==='stand'){if(d<8.5&&!z.told){z.told=1;E.say(T4[z.name]);if(!q.did.name){q.did.name=1;st.calm(()=>E.say(T4.name),1.2)}}if(d<6&&z.told){z.st='come';z.t=0}}
   // he comes closer and closer, with open arms
   if(z.st==='come'){z.t+=dt;z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*5);if(d>1.55)sp=1.7;const back=abs(wrap(a+PI-E.hero.rotation.y))>1.7;const u=sm((4-d)/2);cp={w:.9,ax:[-1.1*u,-1.1*u],az:[-.55*u,.55*u],el:[-.3,-.3],tilt:.06,hx:-.05,jaw:.12+.1*abs(sin(E.t*7)),soft:1};if(d<2&&(back&&z.t>.6||z.t>3.6)&&E.up()){z.st='stab';z.t=0}if(d>15)z.st='stand'}
   if(z.st==='stab'){z.t+=dt;cp={w:1,ax:[-.3,-2.6+2.4*sm((z.t-.32)/.1)],az:[-.2,.2],el:[-.4,-.5],tilt:.2+.4*sm((z.t-.32)/.1),hx:-.1,jaw:.9};if(z.t>.4){if(d<2.3&&E.hit(.16,p.x,p.z,0,.2)){X.sfx('hit',.7,1.1,.1);if(!q.did.bite){q.did.bite=1;E.say(T4.bite)}}bare(z);continue}}
   if(sp){p.x+=sin(a)*sp*dt;p.z+=cos(a)*sp*dt;E.wall(p,.35)}p.y=H(p.x,p.z);z.fy=p.y;z.cp=cp;foeAnim(z,dt,d<10?{at:[h.x,h.y,h.z]}:{})}}
 function crumble(z){const p=z.g.position;E.bits(V(p.x,p.y+1,p.z),20,[0xd8d4ce,0x8a8680],3,.16);st.smoke(p,8,0xe4e2de,1,1);X.gone(z);const i=E.demons.list.indexOf(z);if(i>=0)E.demons.list.splice(i,1)}
 function duelStart(){const q=Q;q.phase=2;q.w=0;S.hell.in=242;S.hell.mark=1;for(const z of q.men)if(!z.dead)crumble(z);q.men=[];E.noGoal();E.say(TL.come[0]);st.after(1.6,()=>{if(q!==Q)return;q.phase=3;LV().fight(()=>{q.phase=4;E.noGoal();E.say(TL.knee[0]);S.hell.row=0});E.goal('Смотри на пепел: он взлетает у неё под ногами',{now:1})});X.save()}
 function villageTick(dt){const q=Q;q.t+=dt;fall(dt);kingPrints();
  if(q.phase===0){folkStep(dt);const u=E.u,w=E.w,left=q.men.filter(z=>!z.dead).length;if(!q.did.trail&&(q.n>0||q.t>24)){q.did.trail=1;st.calm(()=>{E.say(T4.trail);E.goal('Иди по маленьким следам',{now:1})},.6)}else if(!q.did.trail&&!q.did.lie2&&q.men[0]&&q.men[0].st!=='stand'){q.did.lie2=1;const z=lieAt();z&&E.goal('Тебя зовёт '+({ingrid:'Ингрид',gunnar:'Гуннар',astrid:'Астрид',brand:'Бранд'}[z.name]||'Ульф')+'. Подойди ближе',{now:1})}
   if(hypot(u-SQ[0],w-SQ[1])<4.2&&E.up()&&(q.men.filter(z=>z.st==='foe'&&!z.dead).length===0)){q.phase=1;q.w=0;E.say(T4.melt[0]);X.sfx('wraith',.5,.6,.1)}else if(!left){q.phase=1;q.w=0;E.say(T4.melt[0])}}
  // the houses go out like breath on glass
  if(q.phase===1){q.w+=dt;const a=E.airNow;if(q.vil){q.fog=sm(q.w/2.4);a.far=mix(27,6,q.fog);a.near=mix(3,.5,q.fog);if(q.w>2.5){E.sp.boxes=[];E.sp.cols=E.sp.cols.filter(c=>c.keep);st.drop(q.vil);q.vil=null}}else{const k=sm((q.w-2.6)/1.8);a.far=mix(6,18,k);a.near=mix(.5,3,k);if(k>=1)duelStart()}}
  if(q.phase===4&&q.ask){/* she is silent for a long time */}
  if(q.phase===5){q.w+=dt;const l=LV();if(q.w>2.4&&l.mode==='rise'){l.join();l.stand([E.C[0]+2,E.C[1]+30],0);E.goal('Иди за незнакомкой',{now:1});S.hell.liv=1;E.say(TL.walk[0]);X.save()}if(l.mode==='with'&&hypot(E.u-2,E.w-30)<6.5&&E.up()){q.phase=6;E.go(244)}}}
 function spare(){const q=Q;if(q.ask)return;q.ask=1;E.say(...TL.offer);st.calm(()=>{st.after(2.6,()=>{E.say(TL.yes[0]);st.calm(()=>{q.phase=5;q.w=0;LV().spare()},.3)})},.4)}

 // ================= 244 and 246: the road through the white
 const CW=[0,2],PIL=[[-9,-6],[9.5,-5],[-11,6],[11,7.5],[0,13.5],[-3.5,-11],[5,-12.5]],rimW=(u,w)=>min(hypot(u,w+52)-8,seg(u,w,0,-50,2,-16,5.5),hypot(u-CW[0],w-CW[1])-19,seg(u,w,0,18,3,46,5.5),hypot(u-3,w-54)-10,seg(u,w,3,60,1,78,4))+wob(u,w)*.9,floorW=(u,w)=>.16*sin(u*.35+w*.2)+.1*sin(w*.5-u*.4)+max(0,rimW(u,w)+.6)*.55-.55*sm(1-hypot(u-CW[0],w-CW[1])/17);
 function road(){const lite=X.lite();Q={phase:0,t:0,did:{},w:0,stone:0,men:[]};const q=Q,late=step>=246;E.space({rim:rimW,floor:floorW,bx:[-34,34],bz:[-66,84],mesh:false,cols:[]});E.air({...WHITE,far:late?25:31});ground((u,w)=>min(6,floorW(u,w)),-36,36,-68,86,lite?1.5:1.1);
  const rk=hellRock(.24,{color:0xb8b6b4,rough:.95,env:.2,grey:1}),bg=[boulder(1,3,3),boulder(1,8,3)],o=new THREE.Object3D();bg.forEach((g,j)=>{const N=100,I=new THREE.InstancedMesh(g,rk,N);let k=0;for(let i=0;i<1400&&k<N;i++){const u=34*sin(i*12.9+j),w=9+75*sin(i*7.23+j*2),d=rimW(u,w);if(d<1.1||d>5)continue;const s=1.1+1.9*abs(sin(i*3.1));if(d<s*.8+.2)continue;o.position.set(E.C[0]+u,E.CY+min(5,floorW(u,w))+s*.1,E.C[1]+w);o.rotation.set(sin(i),i,cos(i)*.3);o.scale.set(s,s*(1+abs(cos(i*1.7))),s);o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.count=k;I.frustumCulled=false;I.castShadow=I.receiveShadow=true;st.put(own(I))});
  q.P=prints(260);E.print=(x,z,a,s)=>q.P.add(x,z,a,s);
  // pillars of some hall that stood here: they break the scream
  const pm=hellRock(.4,{color:0xc8c6c2,rough:.9,env:.2,grey:1});for(const [u,w] of PIL){const p=E.at(u,w),a=u*w,b=solid(new THREE.CylinderGeometry(.72,.85,4.6+1.4*sin(a),9,6),pm,p.x,p.y+2,p.z);b.rotation.y=a;const P=b.geometry.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>2)P.setY(i,y+.5*sin(P.getX(i)*5+a))}b.geometry.computeVertexNormals();st.put(own(b));const c=[p.x,p.z,.85];c.pil=1;E.sp.cols.push(c)}
  q.stones=[];if(!late)for(let i=0;i<7;i++){const a=i/7*6.283+.4,r=7+4*(i%2),p=E.at(CW[0]+sin(a)*r,CW[1]+cos(a)*r),m=st.put(own(solid(boulder(1,20+i%3,2),hellRock(.9,{color:0x54504c,rough:.9,env:.2}))));m.scale.setScalar(.3);m.position.set(p.x,p.y+.18,p.z);q.stones.push({m,x:p.x,z:p.z,off:0})}
  q.hand=st.put(own(solid(boulder(1,21,2),hellRock(.9,{color:0x54504c,rough:.9,env:.2}))));q.hand.scale.setScalar(.2);q.hand.visible=false;q.fly=[];
  E.notch(-3.4,-55,2.4,{cm:152,look:0,lines:['ОНА ПЛАЧЕТ','чтобы ты','подошёл'],ty:350});E.notch(-3.2,-17.5,2.1,{cm:152,look:.05,lines:['камень в рот','или за столб'],ty:360});E.notch(4.6,26,-2.3,{cm:152,look:0,lines:['ЭТО НЕ Я'],ty:360});
  // the door without a house
  {const p=E.at(3,56),w=std(0x5a4632,{roughness:1}),g=st.put(new THREE.Group());for(const s of[-1,1])g.add(solid(new THREE.BoxGeometry(.24,2.7,.26),w,s*.78,1.35,0));g.add(solid(new THREE.BoxGeometry(2.1,.26,.3),w,0,2.72,0),solid(new THREE.BoxGeometry(1.5,.14,.5),w,0,.07,0));const d=solid(new THREE.BoxGeometry(1.3,2.5,.08),std(0x6a523a,{roughness:1}),-.1,1.3,.6);d.rotation.y=1.2;d.position.x=-.95;g.add(d);g.position.copy(p);g.rotation.y=.12;own(g);E.lamp(p.x,p.y+1.6,p.z+.8,26,0xffb060,13,.08);for(const s of[-1,1])E.sp.cols.push([p.x+s*.78,p.z,.2])}
  E.toMark();S.dist=5.4;LV().join(h.x+1.8,h.z-.6);if(late){S.hell.mark=max(S.hell.mark||0,2);q.phase=4;childMake();E.goal('Найди сестру',{now:1})}else{E.goal('Иди рядом с незнакомкой',{now:1});
   // those who stand along the road do not wait for her
   for(const [k,u,w] of[['kari',-3.4,-38],['signe',4.6,-32],['hakon',-2.6,-25]]){const o=body('p_'+k,u,w,u<0?1.2:-1.2);o.home=[u,w];q.men.push(o)}}}
 function childMake(){const q=Q,p=E.at(3,55.4),c=q.child=body('p_liv',3,55.3,PI,.66);c.lamp=E.lamp(p.x,p.y+1.4,p.z-1.2,3,0xffd8a0,7,.05)}
 function menStep(dt){const q=Q,l=LV().p;for(const o of[...q.men]){const p=o.g.position,d=min(hypot(l.x-p.x,l.z-p.z),hypot(h.x-p.x,h.z-p.z)+2);if(!o.run&&d<8.5){o.run=.01;X.sfx('wraith',.3,1.6,.1)}if(o.run){o.run+=dt;const a=atan2(p.x-l.x,p.z-l.z);p.x+=sin(a)*5.5*dt;p.z+=cos(a)*5.5*dt;E.wall(p,.3);o.g.rotation.y+=wrap(a-o.g.rotation.y)*min(1,dt*9);o.cp={w:1,ax:[-1.4+.5*sin(E.t*12),-1.4-.5*sin(E.t*12)],az:[-.3,.3],el:[-.7,-.7],tilt:.35,hx:-.2,jaw:.8};if(random()<dt*30)E.bits(V(p.x,p.y+1,p.z),1,[0xd8d4ce],2,.14);if(o.run>1.5){E.bits(V(p.x,p.y+1,p.z),18,[0xd8d4ce,0x8a8680],3,.16);unbody(o);q.men.splice(q.men.indexOf(o),1);continue}}else o.cp={w:.8,ax:[-.15,-.15],az:[-.08,.08],el:[-.3,-.3],tilt:.04,hx:.1,jaw:.02,soft:1};p.y=H(p.x,p.z);foeAnim(o,dt,{at:[h.x,h.y,h.z]})}}
 function stoneStep(dt){const q=Q;for(const s of q.stones){if(s.off>0){s.off-=dt;s.m.visible=s.off<=0}}const g=q.hand;g.visible=!!q.stone&&!E.dying&&E.hero.visible;if(g.visible){const A_=X.king.armL;A_.hand.updateWorldMatrix(true,false);A_.hand.localToWorld(g.position.copy(A_.palm))}
  for(const b of[...q.fly]){b.t+=dt;const k=min(1,b.t/b.T);if(b.z&&!b.z.dead)b.b.copy(b.z.mouth());b.o.position.lerpVectors(b.a,b.b,k);b.o.position.y+=sin(k*PI)*b.up;b.o.rotation.x+=dt*14;if(k>=1){q.fly.splice(q.fly.indexOf(b),1);E.scene.remove(b.o);b.o.geometry.dispose();b.o.material.dispose();if(b.z&&!b.z.dead&&b.z.choke())continue;E.bits(b.b,8,[0x6a6660],4,.1);X.sfx('hit',.4,.8,.1)}}}
 function throwStone(){const q=Q,z=q.z;if(!q.stone)return;q.stone=0;const o=solid(boulder(1,21,2),hellRock(.9,{color:0x54504c,rough:.9,env:.2}));own(o);o.scale.setScalar(.24);E.scene.add(o);const a=V(h.x,h.y+1.7,h.z),hit=z&&!z.dead,b=hit?z.mouth():a.clone().add(V(sin(S.camYaw)*9,-1.4,cos(S.camYaw)*9)),d=a.distanceTo(b);q.fly.push({o,a,b,t:0,T:.16+d*.024,up:.25+d*.02,z:hit?z:null});if(hit)E.hero.rotation.y=S.face=atan2(z.g.position.x-h.x,z.g.position.z-h.z);X.sfx('sword',.5,.9,.1)}
 function roadTick(dt){const q=Q,w=E.w,u=E.u,l=LV();q.t+=dt;fall(dt);kingPrints();menStep(dt);stoneStep(dt);
  if(q.phase===0){if(w>-44&&!q.did.a){q.did.a=1;E.say(T4.t1[0])}if(w>-29&&!q.did.b){q.did.b=1;st.calm(()=>E.say(...T4.t2),.3)}if(w>-20&&!q.did.c){q.did.c=1;st.calm(()=>E.say(T4.t3[0]),.3)}
   if(hypot(u-CW[0],w-CW[1])<15.5&&E.up()){q.phase=1;const p=E.at(CW[0],CW[1]+6);q.z=E.demons.add('weeper',p.x,p.z,{c:CW,hp:1});q.z.g.rotation.y=PI;q.z.hell.on=true;E.say(T4.weep[0]);X.sfx('wraith',.8,.5,.05);E.goal('Брось камень ей в рот перед криком',{now:1})}}
  if(q.phase===1){const z=q.z;if(E.up()){const d=hypot(u-CW[0],w-CW[1]);if(d>17.6&&(w<-14||w>17)){h.x+=(E.C[0]+CW[0]-h.x)*.02;h.z+=(E.C[1]+CW[1]-h.z)*.02}}
   if(z.dead){q.phase=2;q.w=0;st.after(1.2,()=>{E.say(T4.weepEnd[0]);for(let i=0;i<26;i++){const a=rnd(0,6.28);E.bits(V(z.g.position.x+sin(a),h.y+.3,z.g.position.z+cos(a)),2,[0xa8d8ff],3,.14,1)}});st.after(4,()=>{q.phase=3;E.goal('Иди дальше с незнакомкой',{now:1});X.save()})}}
  if(q.phase===3&&w>24){q.phase=4;S.hell.in=246;S.hell.mark=max(S.hell.mark||0,2);childMake();X.save();st.calm(()=>E.say(...T4.t4),.2)}
  // little Liv, as he remembers her
  if(q.phase>=4&&q.child){const c=q.child,p=c.g.position,d=hypot(h.x-p.x,h.z-p.z),a=atan2(h.x-p.x,h.z-p.z);c.cp=c.grip?{w:1,ax:[-1.6,-1.6],az:[.1,-.1],el:[-.1,-.1],tilt:.3,hx:-.4,jaw:1}:{w:1,seat:1,ax:[-.75,-.75],az:[-.05,.05],el:[-.9,-.9],tilt:.2,hx:d<8?-.2:.35,jaw:q.talk>0?.12+.1*abs(sin(E.t*8)):.02,soft:1};q.talk=max(0,(q.talk||0)-dt);if(abs(wrap(a-PI))<1.9||c.grip)c.g.rotation.y+=wrap((d<8?a:PI)-c.g.rotation.y)*min(1,dt*3);p.y=H(p.x,p.z)+(c.grip?0:.12);foeAnim(c,dt,d<11?{at:[h.x,h.y,h.z]}:{});
   if(q.phase===4&&d<13&&!q.did.ch){q.did.ch=1;E.say(T4.child[0]);E.goal('Лив здесь. Возьми её за руку',{now:1})}if(q.phase===4&&d<8.5&&q.did.ch&&!q.did.beg){q.did.beg=1;q.talk=6;E.say(T4.beg[0]);st.calm(()=>{E.say(T4.not[0]);q.did.not=1;E.goal('Иди мимо',{now:1})},.4);l.stand([p.x+3.4,p.z-3.2],atan2(-3.4,3.2))}
   if(c.grip){c.grip+=dt;if(random()<dt*40)st.smoke(p,1,0x0c0a0c,.8,1);if(c.grip>1.3){c.grip=0;for(const m of c.own)m.color.setRGB(1,1,1)}}
   if(q.phase===4&&w>59&&E.up()){q.phase=5;q.w=0;q.talk=3;l.stand(null);E.say(T4.past[0]);X.sfx('wraith',.7,1.1,.05)}
   if(q.phase===5){q.w+=dt;if(q.w>1.6&&!q.did.dust){q.did.dust=1;E.bits(V(p.x,p.y+.6,p.z),40,[0xd8d4ce,0x1a1618,0x8a8680],4,.18);st.smoke(p,16,0x141014,1.1,1.6);X.sfx('wraith',1,.5,.05);X.sfx('groan',.6,.5,.1);E.unlamp(c.lamp);unbody(c);q.child=null;S.hell.wisp=1;st.after(1.2,()=>{E.say(T4.dust[0]);st.calm(()=>E.say(T4.after[0]),.5);q.phase=6;E.goal('Спускайся глубже',{now:1});X.save()})}}}
  if(q.phase===6&&w>73&&E.up()){q.phase=7;E.go(250)}}
 function takeHand(){const q=Q,c=q.child;if(!c||c.grip)return;c.grip=.01;q.took=(q.took||0)+1;for(const m of c.own)m.color.setRGB(.1,.09,.11);E.say(T4.hand[0]);X.sfx('wraith',.9,.6,.05);X.sfx('roar',.6,1.8,.1);S.shake=max(S.shake,.6);E.hit(.3,c.g.position.x,c.g.position.z,7,.5);st.after(2.2,()=>{if(q===Q&&q.phase===4)E.goal('Иди мимо',{now:1})})}
 return{from:240,to:250,
  start(n){step=n;st.black(1,0);hv=null;n<244?E.load(['liv','p_ulf','p_ingrid','p_gunnar','p_astrid','p_brand'],()=>village(n>=242?1:0)):E.load(['liv','weeper','p_kari','p_signe','p_hakon','p_liv'],road)},
  draw(){if(Q&&!Q.vil)airBack();islandAir()},tick(dt){if(!Q)return;step<244?villageTick(dt):roadTick(dt)},
  end(){airBack();if(!Q)return;const q=Q;for(const b of q.fly||[])E.scene.remove(b.o);if(step>=244){for(const o of q.men)unbody(o);if(q.child)unbody(q.child)}Q=null},
  fell(){const q=Q;if(!q)return;q.stone=0;if(step<244)for(const z of q.men)if(!z.dead&&z.st!=='foe')z.st='stand'},
  direct:()=>step<244?'Следы есть только у живых и у неё. Иди по маленьким следам.':'Незнакомка: «Подними камень. Бросай, когда свет дойдёт до горла».',
  near(add){const q=Q;if(!q||!E.up())return;if(step<244){if(q.phase===4&&!q.ask){const p=LV().p;add(p.x,p.z,4,'Пощадить',spare)}return}
   if(q.phase===1){const z=q.z;if(q.stone)add(h.x,h.z,1,z.s==='inhale'?'Бросить камень в рот':'Бросить камень',throwStone);else for(const s of q.stones)if(!(s.off>0))add(s.x,s.z,2.2,'Поднять камень',()=>{q.stone=1;s.off=11;s.m.visible=false;X.sfx('hit',.25,.7,.1)})}
   if(q.phase===4&&q.child&&q.did.ch&&!q.child.grip){const p=q.child.g.position;add(p.x,p.z,2.8,'Взять Лив за руку',takeHand)}},
  q(){const q=Q;if(!q)return'';if(step<244)return q.phase===0?q.did.trail?'<b>Иди по маленьким следам</b><span></span>':'<b>Ты дома</b><span>Поздоровайся с людьми</span>':q.phase===3?'<b>Выстои против незнакомки</b><span>Бей, когда она открыта</span>':q.phase===4?'<b>Она на колене</b><span></span>':q.phase===5?'<b>Иди за незнакомкой</b><span></span>':'<b>Кто здесь?</b><span></span>';
   return q.phase===1?`<b>Одолей Плакальщицу</b><span>${q.stone?'Бросай, когда откроет рот':'Подними камень'}</span>`:q.phase===4&&q.did.ch?q.did.not?'<b>Иди мимо</b><span></span>':'<b>Лив здесь</b><span>Возьми её за руку</span>':q.phase>=5?'<b>Спускайся глубже</b><span></span>':'<b>Иди рядом с незнакомкой</b><span></span>'},
  at(){const q=Q;if(!q)return null;const g=(u,w)=>[E.C[0]+u,E.C[1]+w];if(step<244){if(q.phase===0){if(q.did.trail)return g(...SQ);/* the lie */const z=lieAt();return z?[z.g.position.x,z.g.position.z]:g(...SQ)}return q.phase===4&&!q.ask?[LV().p.x,LV().p.z]:q.phase===5?g(2,30):null}
   return q.phase===0?g(...CW):q.phase===1?[q.z.g.position.x,q.z.g.position.z]:q.phase===3?g(2,40):q.phase===4?q.child&&!q.did.not?[q.child.g.position.x,q.child.g.position.z]:g(2,70):q.phase>=5?g(1,76):null},
  get Q(){return Q}}}
