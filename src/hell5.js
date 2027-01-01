// ===== the fifth circle, «Злоба». Red rocks in thorns, chains up to where nobody sees. From here on the two of them walk together.
// 250: the tormentors are chained to souls, and a blow at the demon falls on the soul: first the chain, then he. Then Шестирукий alone, then the first pair: Рогач and Горнило,
// and one may throw the other down. 255: Злорада with nine chains; she is not struck at all: nine are set free, and they drag her into the thorns themselves
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid} from './act5.js';
import {moat,cut,seg,wob,arch,hellRock} from './hell.js';
import {foeAnim,zombieModel,boneAt,BONE} from './foes.js';
import {boulder} from './rock.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random,round}=Math;
export function makeHell5(E){const {X,A,S,h,st,FX,fx,H,TXT}=E,T5=TXT.c5;let Q=null,step=0;const LV=()=>E.liv,SOULS=['p_kari','p_signe','p_hakon'];
 const AIR={hemi:3.7,hc:[.92,.72,.64],hg:[.6,.36,.3],fog:[.125,.028,.02],near:11,far:74,sky:{light:1.05}};
 // ---- the ground: three wide places on one road
 const P1=[0,-46],P2=[5,-19],P3=[0,16],P4=[-4,63],CR=[[...P1,11],[...P2,13],[...P3,17],[...P4,18.5]];
 const rimA=(u,w)=>min(hypot(u,w+70)-6,seg(u,w,0,-70,P2[0],P2[1],4.2),...CR.map(c=>hypot(u-c[0],w-c[1])-c[2]),seg(u,w,P2[0],P2[1],P4[0],P4[1],4.4),seg(u,w,P4[0],P4[1],0,98,4))+wob(u,w)*1.1;
 const flat=(u,w)=>min(...CR.slice(2).map(c=>hypot(u-c[0],w-c[1])/c[2])),lev=w=>2.4*(1-sm((w+66)/22))-2.5*sm((w-82)/14);
 const rd=(u,w)=>min(seg(u,w,0,-76,P2[0],P2[1],0),seg(u,w,P2[0],P2[1],P4[0],P4[1],0),seg(u,w,P4[0],P4[1],0,98,0)),DA=(u,w,d)=>moat(d,max(5.2-rd(u,w),-.9-.9*sin(u*.19+w*.13)),1.55,.85),openA=(u,w)=>min(...CR.map(c=>hypot(u-c[0],w-c[1])-c[2]+1.6),seg(u,w,P1[0],P1[1],P4[0],P4[1],2.2))+.7*sin(u*.7+w*.4);
 const floorA=(u,w,d)=>lev(w)+cut(DA(u,w,d))+1.5*(1-arch(-d/2.6))+(.2*sin(u*.5+w*.3)+.12*sin(w*.8-u*.6))*sm((flat(u,w)-.75)/.3),roofA=(u,w,d)=>{const b=sm((w+62)/10)*(1-sm((w-84)/8)),m=mix(6,26,b);return lev(w)+1.5+(m-1.5)*arch(-d/mix(3.4,9,b))};
 const rimZ=(u,w)=>min(hypot(u,w)-22,seg(u,w,0,-18,0,-46,3.4),seg(u,w,13,14,24,32,3.2))+wob(u,w)*.9,levZ=w=>2*sm((-24-w)/16),DZ=(u,w,d)=>moat(d,max(4.8-abs(u)+(w>0?4.6:0),5-seg(u,w,13,14,24,32,0)),1.55,.85),floorZ=(u,w,d)=>levZ(w)+cut(DZ(u,w,d))-2.4*sm((hypot(u,w)-22)/10)*(w>0)+1.4*(1-arch(-d/2.4)),roofZ=(u,w,d)=>{const b=sm((w+28)/6);return levZ(w)+1.4+(mix(6,26,b)-1.4)*arch(-d/mix(3.2,9,b))};
 // thorns that grow out of the rock, and chains that come down from nowhere
 function dress(rim,floor,roof,x0,x1,z0,z1,NT,NC,clear){const rk=hellRock(.34,{color:0x6a5c58,grey:1,env:.4,crack:0xff3408,amt:.2,scale:.6}),th=new THREE.ConeGeometry(1,1,6,4);{const P=th.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+.5;P.setX(i,P.getX(i)+y*y*.9);P.setY(i,y)}th.computeVertexNormals()}const I=new THREE.InstancedMesh(th,rk,NT),o=new THREE.Object3D(),q=new THREE.Quaternion(),up=V(0,1,0),n=V();let k=0;
  for(let i=0;i<9000&&k<NT;i++){const u=mix(x0,x1,(i*.754877)%1),w=mix(z0,z1,(i*.569840)%1),d=rim(u,w);if(d>-.1||d<-2)continue;const gx=rim(u+.2,w)-rim(u-.2,w),gz=rim(u,w+.2)-rim(u,w-.2),l=hypot(gx,gz)||1,hg=(i*.3819)%1,y=floor(u,w,d)+hg*hg*5,s=rnd(1.1,3.4)*(hg<.2?.5:1),r=s*rnd(.09,.17);n.set(-gx/l*(hg>.2?1:.5),rnd(.1,1.1),-gz/l*(hg>.2?1:.5)).normalize();const wl=hg>.2,k_=wl?-d+.12:0;o.position.set(E.C[0]+u+gx/l*k_,E.CY+(wl?1.2+hg*hg*6+floor(u,w,0)-1.5:floor(u,w,d))-.15,E.C[1]+w+gz/l*k_);o.quaternion.setFromUnitVectors(up,n).multiply(q.setFromAxisAngle(up,i));o.scale.set(r,s,r);o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.count=k;I.frustumCulled=false;I.castShadow=true;st.put(own(I));
  // the chains: one cylinder each, the links are a picture with holes
  const T=E.chainT().clone();T.needsUpdate=true;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(2,34);const cm=new THREE.MeshStandardMaterial({color:0x6a5a54,metalness:.6,roughness:.5,alphaMap:T,alphaTest:.35,bumpMap:T,bumpScale:5,side:2}),cg=new THREE.CylinderGeometry(.13,.13,1,6,1,true).translate(0,.5,0),J=new THREE.InstancedMesh(cg,cm,NC);let c=0;for(let i=0;i<2000&&c<NC;i++){const u=mix(x0,x1,(i*.7548+.3)%1),w=mix(z0,z1,(i*.5698+.1)%1),d=rim(u,w);if(d>-1.4||clear(u,w))continue;const y0=floor(u,w,d),y1=roof(u,w,d),low=i%3===0?0:rnd(3.2,7);if(y1-y0<low+2)continue;o.position.set(E.C[0]+u,E.CY+y0+low,E.C[1]+w);o.quaternion.identity();o.rotation.set(rnd(-.05,.05),i,rnd(-.05,.05));o.scale.set(1,y1-y0-low+1,1);o.updateMatrix();J.setMatrixAt(c++,o.matrix);}J.count=c;J.frustumCulled=false;st.put(own(J))}
 const post=(u,w,hgt=3,lean=0)=>{const p=E.at(u,w),b=st.put(own(solid(new THREE.CylinderGeometry(.13,.2,hgt,7),std(0x2c2422,{metalness:.55,roughness:.6}),p.x,p.y+hgt/2-.2,p.z)));b.rotation.z=lean;const r=st.put(own(solid(new THREE.TorusGeometry(.2,.05,6,12),std(0x5a5250,{metalness:.7,roughness:.4}),p.x,p.y+hgt*.62,p.z+.2)));r.rotation.x=.3;E.sp.cols.push([p.x,p.z,.3]);return p};

 // ================= a soul in chains
 function soul(k,u,w,face){const o=zombieModel(SOULS[k%3],null,false),p=E.at(u,w);o.g.scale.setScalar(rnd(.94,1.06));o.g.position.copy(p);o.g.rotation.y=face;E.scene.add(o.g);o.c3=1;A.list().push(o);for(const m of o.own)m.color.setRGB(.8,1.15,1.7);o.p=p;o.l=E.lamp(p.x,p.y+1.5,p.z,11,0x7ab8ff,8,.1);o.hurt=0;o.hp=2;o.st='held';o.i=k;o.gl=.4;const s={o,p:o.g.position,get held(){return o.st==='held'},
   cry(){o.hurt=1;X.sfx('wraith',.5*E.vol(p.x,p.z,30),1.5+.1*(k%3),.08);FX.sparks(V(o.g.position.x,o.g.position.y+1.1,o.g.position.z),8,[1.2,1.8,3],3,.07,.4);if(E.hint('soul'))E.say(T5.cry)}};Q.souls.push(s);return s}
 const unsoul=s=>{E.unlamp(s.o.l);const l=A.list(),i=l.indexOf(s.o);if(i>=0)l.splice(i,1);E.scene.remove(s.o.g);for(const m of s.o.own)m.dispose()};
 const neck=(o,out)=>{boneAt(o,BONE.CHE,out);out.y+=.12;return out};
 function soulStep(s,dt){const o=s.o,p=o.g.position,t=E.t+o.i*1.7;o.hurt=max(0,o.hurt-dt*1.6);o.t=(o.t||0)+dt;let cp;
   if(o.st==='held')cp={w:1,kneel:.92,ax:[-.6-.9*o.hurt,-.6-.9*o.hurt],az:[.15,-.15],el:[-1.2,-1.2],tilt:.42+.1*sin(t*1.3)-.7*o.hurt,hx:.45-1.1*o.hurt,jaw:o.hurt,ty:.3*sin(t*22)*o.hurt,soft:1};
   else if(o.st==='rise'){const k=sm(o.t/1.2);cp={w:1,kneel:.92*(1-k),ax:[-.4,-1.5*k-.3],az:[-.1,.1-.35*k],el:[-.3,-1.6*k-.2],tilt:.3*(1-k),hx:-.15*k,jaw:.05,soft:1};const a=atan2(h.x-p.x,h.z-p.z);o.g.rotation.y+=wrap(a-o.g.rotation.y)*min(1,dt*3);if(o.t>2.6){o.st=s.pull?'pull':'go';o.t=0}}
   // it turns into light and goes up along the chains
   else if(o.st==='go'){const k=sm(o.t/2.4);p.y=H(p.x,p.z)+k*k*7;cp={w:1,ax:[-.2,-.2],az:[-.35,.35],el:[-.2,-.2],tilt:-.1,hx:-.4,jaw:.02,soft:1};for(const m of o.own)m.color.setRGB(.8+k,1.15+k*1.2,1.7+k*1.6);o.g.scale.setScalar(max(.02,1-sm((o.t-1.5)/.9)));if(random()<dt*50)fx.push({o:X.puff(V(p.x+rnd(-.3,.3),p.y+rnd(0,1.7),p.z+rnd(-.3,.3)),0xbfd8ff,rnd(.06,.16),.9,true),t:rnd(.5,1.1),s:.1,mat:1,v:V(0,rnd(.6,2),0)});if(o.t>2.5){unsoul(s);Q.souls.splice(Q.souls.indexOf(s),1);return}}
   else if(s.pull)cp=s.pull(dt,o,p);
   o.l.x=p.x;o.l.y=p.y+1.5;o.l.z=p.z;if(o.st!=='go')p.y=H(p.x,p.z);o.cp=cp;foeAnim(o,dt,o.st==='rise'?{at:[h.x,h.y,h.z]}:{})}
 // a chain from a soul to somebody. It can be torn by hand or cut with two blows
 function bond(s,z){const c=E.chain({link:.3,n:40,c:0x5a4a44}),b={s,z,c,hp:2,w:0,off:0};Q.bonds.push(b);return b}
 const a1=V(),a2=V();
 function bondStep(b,dt,end){if(b.off){b.off+=dt;const k=min(1,b.off*2);neck(b.s.o,a1);a2.set(b.m.x,mix(b.m.y,H(b.m.x,b.m.z)+.06,k*k),b.m.z);if(b.s.o.st==='held'||b.off<1.5)b.c.lay(a1,a2,.3*k,.1*(1-k),1);else b.c.hide();return}
  neck(b.s.o,a1);end(a2);b.w=max(0,b.w-dt*2);const d=a1.distanceTo(a2);b.c.lay(a1,a2,max(.05,(7-d)*.16),.06*b.w+.3*(b.tug||0),1);b.c.glow(b.tug?.6*b.tug:0);b.q=E.seg(a1,a2);
  const nr=step<255||hypot(b.s.p.x-h.x,b.s.p.z-h.z)<3.4;if(!nr)b.q[2]=9;if(E.blow&&E.up()&&b.q[2]<2.2&&E.looks(b.q[0],b.q[1],1.3)){b.hp--;b.w=1;const c=V(b.q[0],h.y+1,b.q[1]);FX.sparks(c,18,[3.2,2,.9],6,.07,.4);X.sfx('clang',.85,.8,.06);S.stop=max(S.stop||0,.06);if(b.hp<=0)snap(b)}
  if(b.tug){b.tug=min(1,b.tug+dt*(step>=255?1.05:1.5));S.heavy=.05;S.hell.tug=1;if(random()<dt*30)FX.sparks(V(b.q[0],h.y+1,b.q[1]),1,[3,1.6,.6],3,.06,.3);if(b.q[2]>2.8||S.dash>0){b.tug=0;S.heavy=0}else if(b.tug>=1){b.tug=0;S.heavy=0;snap(b)}}}
 const tugNear=(add,b)=>{if(b.off||b.tug||!b.q)return;if(b.q[2]<2)add(b.q[0],b.q[1],2.2,'Разорвать цепь',()=>{b.tug=.01;if(Q.z&&Q.z.hell&&step>=255)Q.z.cd=min(Q.z.cd,.05);X.sfx('clang',.5,.5,.05);X.sfx('groan',.3,1.4,.1)})};
 function snap(b){if(b.off)return;b.off=.001;b.m=V(b.q?b.q[0]:b.s.p.x,h.y+1,b.q?b.q[1]:b.s.p.z);E.bits(b.m,14,[0x6a5a54,0xff9a50],6,.12);FX.sparks(b.m.clone(),22,[3.6,2,.8],8,.08,.45);X.sfx('clang',1,.6,.05);X.sfx('cannon',.35,1.3,.05);S.shake=max(S.shake,.4);const o=b.s.o;o.st='rise';o.t=0;b.c.glow(0);S.hell.souls=(S.hell.souls||0)+1;b.done&&b.done()}

 // ================= 250
 const TZ=[[[-4,-45],[1.5,-42.5]],[[-2,-22],[2,-19]],[[12,-24],[9,-20]],[[8,-10],[6,-14]]];
 function roadStart(){const lite=X.lite();Q={souls:[],bonds:[],did:{},phase:0,t:0,w:0};const q=Q,mk=S.hell.mark||0;E.space({rim:rimA,floor:floorA,roof:roofA,bx:[-27,27],bz:[-80,102],step:lite?1.05:.85,mat:hellRock(.26,{color:0xa8908a,grey:1,env:.3,rough:.8,crack:0xff3408,amt:.55,scale:.26}),cols:[],hole:openA,lava:[{sdf:(u,w)=>DA(u,w,rimA(u,w)),step:.75,y:(u,w)=>lev(w)-.07,dir:(u,w)=>{const a=rimA(u+.3,w)-rimA(u-.3,w),b=rimA(u,w+.3)-rimA(u,w-.3),l=hypot(a,b)||1;return[-b/l*.22,a/l*.22]},flow:[0,0],blood:.7,bodies:22,burn:.06,gl:2.4,lh:6}],cracks:[[2.5,-58,.3,4,.34],[-6,-40,1,4,.3],[9,-24,.2,4,.32],[-7,10,.9,5,.36],[9,22,-.5,5,.34],[-11,57,.4,5,.36],[5,68,-.9,5,.34]]});E.air({...AIR,far:lite?56:74});
  dress(rimA,floorA,roofA,-27,27,-76,98,lite?260:520,lite?16:30,(u,w)=>openA(u,w)<2||CR.some(c=>hypot(u-c[0],w-c[1])<c[2]-2.6)||abs(rimA(u,w))<1.5||seg(u,w,0,-70,P2[0],P2[1],1.8)<0||seg(u,w,P2[0],P2[1],P4[0],P4[1],1.8)<0);
  for(const c of CR){const n=c[2]>15?5:3;for(let i=0;i<n;i++){const a=i/n*6.283+.5,p=E.at(c[0]+sin(a)*(c[2]-2.2),c[1]+cos(a)*(c[2]-2.2));brazier(p)}}E.lamp(E.C[0],E.CY+4.6,E.C[1]-70,16,0xff5a2a,14);
  E.notch(-2.6,-65,2.6,{count:17,look:.02,lines:['сначала ЦЕПЬ','потом он'],ty:420,say:T5.n9});E.notch(-3.4,-2.6,2.3,{count:38,look:-.1,lines:['бей навстречу'],ty:440,say:T5.n10});E.notch(2.9,40,-2.4,{count:45,look:-.1,ty:452,lines:['встань между'],say:T5.n11});
  // her own post: the chain on it ends in the air
  {const p=q.post=post(1.1,-32.5,3.2,.06),c=E.chain({link:.3,n:14,c:0x5a4a44});c.lay(V(p.x,p.y+1.9,p.z+.2),V(p.x+.5,p.y+.05,p.z+.7),.1,0,1)}
  E.land.litter(40,[-20,20],[-66,80],(u,w)=>rimA(u,w)<-2.8&&E.litAt(u,w,floorA(u,w,-3))<.5);E.toMark();S.dist=5.6;LV().join(h.x+1.8,h.z-.6);
  if(mk<1){TZ.forEach(([a,b],i)=>{const s=soul(i,a[0],a[1],atan2(b[0]-a[0],b[1]-a[1]));post(a[0]-.5,a[1]-.3,2.2);const p=E.at(...b),z=E.demons.add('terz',p.x,p.z,{soul:s});z.g.rotation.y=PI;const k=bond(s,z);k.done=()=>{z.hell.loose();if(!q.did.free){q.did.free=1;E.say(T5.free)}else E.say(T5.thanks[i])};z.bond=k});E.goal('Разорви цепь. Потом бей',{now:1})}
  else{q.phase=mk>1?4:2;E.goal(mk>1?'Иди дальше с незнакомкой':'Иди дальше с незнакомкой',{now:1})}}
 const brazier=p=>{const b=st.put(own(solid(new THREE.CylinderGeometry(.42,.26,.34,9),std(0x1c1614,{metalness:.5,roughness:.7}),p.x,p.y+1,p.z))),l=st.put(own(solid(new THREE.CylinderGeometry(.06,.14,1,6),std(0x1c1614,{metalness:.5,roughness:.7}),p.x,p.y+.45,p.z)));E.sp.cols.push([p.x,p.z,.45]);return E.fire(p.x,p.z,.75,p.y+1.1)};
 function roadTick(dt){const q=Q,w=E.w,u=E.u,l=LV();q.t+=dt;ash(dt);for(const s of[...q.souls])soulStep(s,dt);for(const b of q.bonds)bondStep(b,dt,out=>{if(b.z.dead)out.copy(a1);else{boneAt(b.z,BONE.PEL,out)}});
  if(q.phase===0){if(w>-60&&!q.did.in){q.did.in=1;E.say(T5.in[0])}if(w>-54&&!q.did.first){q.did.first=1;st.calm(()=>E.say(T5.first),.2)}
   if(w>-36&&!q.did.post){q.did.post=1;l.stand([q.post.x+1.3,q.post.z+.6],atan2(-1.3,-.6));E.say(...T5.post);st.after(9,()=>l.stand(null))}
   // whoever goes by without freeing them is not let through: the way on is shut by their whips only, so nobody is forced
   if(q.bonds.every(b=>b.off)&&q.bonds.every(b=>b.z.dead)){q.phase=2;E.goal('Иди дальше с незнакомкой',{now:1});X.save()}else if(w>-1){q.phase=2;E.goal('Иди дальше с незнакомкой',{now:1})}}
  if(q.phase===2&&hypot(u-P3[0],w-P3[1])<14.5&&E.up()){q.phase=3;S.hell.mark=max(S.hell.mark||0,1);const p=E.at(P3[0],P3[1]+6);q.z=E.demons.add('sixarm',p.x,p.z);q.z.g.rotation.y=PI;X.sfx('roar',.9,.6,.05);X.sfx('clang',.7,.5,.05);S.shake=.5;E.say(T5.six[0]);E.goal('Одолей Шестирукого',{now:1})}
  if(q.phase===3){hold(P3,16.4);if(q.z.dead){q.phase=4;S.hell.six=1;X.save();st.after(1.4,()=>E.say(T5.sixEnd[0]));E.goal('Иди дальше с незнакомкой',{now:1})}}
  if(q.phase===4&&hypot(u-P4[0],w-P4[1])<15&&E.up()){q.phase=5;S.hell.mark=max(S.hell.mark||0,2);const p=E.at(P4[0]-6,P4[1]+9),g=E.at(P4[0]+8,P4[1]+5);q.R=E.demons.add('rogach',p.x,p.z,{hp:.5,cd:2.4});q.G=E.demons.add('gornilo',g.x,g.z,{hp:.5});q.R.g.rotation.y=q.G.g.rotation.y=PI;q.bt=0;X.sfx('roar',1,.6,.05);S.shake=.6;E.say(T5.pair[0]);E.goal('Одолей Рогача и Горнило',{now:1})}
  if(q.phase===5){hold(P4,17.6);q.bt+=dt;const R=q.R,G=q.G;
   // the name that he has never told her
   if(!q.did.back&&E.up()&&q.bt>7){const z=!R.dead&&R.s==='paw'?R:!G.dead&&(G.s==='slam'||G.s==='leap')&&q.bt>16?G:null;if(z&&(abs(wrap(atan2(z.g.position.x-h.x,z.g.position.z-h.z)-S.camYaw))>1.5||q.bt>15)){q.did.back=1;E.say(T5.back);X.sfx('breath',.5,1.8,.05)}}
   if(R.dead&&G.dead){if(!q.did.back){q.did.back=1;E.say(T5.back);}q.phase=6;S.hell.pair=1;X.save();st.after(1.6,()=>{E.say(...T5.name);S.hell.name=1});st.after(3,()=>E.goal('Спускайся глубже',{now:1}))}}
  if(q.phase===6&&w>93&&E.up()){q.phase=7;E.go(255)}}
 const hold=(c,r)=>{const dx=E.u-c[0],dz=E.w-c[1],d=hypot(dx,dz);if(d>r&&E.up()){h.x-=dx/d*(d-r);h.z-=dz/d*(d-r)}};
 const ash=dt=>{if(random()<dt*9)fx.push({o:X.puff(V(h.x+rnd(-10,10),h.y+rnd(.2,6),h.z+rnd(-10,10)),random()<.3?0xff6a30:0x2a1210,rnd(.03,.07),.9,random()<.3),t:rnd(1.5,3),s:0,mat:1,v:V(rnd(-.5,.5),rnd(.2,.8),rnd(-.5,.5))})};

 // ================= 255: Злорада
 const RS=15.8,SPK=[0,20.4];
 function mistress(z){const K=E.demons;z.R=1;z.cd=2;K.set(z,'look');let n=0;const P0=o=>({w:1,ax:[-.35,-.35],ay:[0,0],az:[-.35,.35],el:[-.7,-.7],tilt:.06,ty:0,tz:0,hx:0,jaw:.1,y:0,...o}),sw=E.chain({link:.34,n:56,thick:1.1,c:0x3a2420,hot:0xff3a10}),tip=V(),va=V(),vb=V();let out=0,sa=0;
  return{on:true,step(dt){const q=Q;if(!q)return;z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,f=q.free,cx=E.C[0]+SPK[0]*.5*f/9,cz=E.C[1]+SPK[1]*.55*f/9,R0=10.5-f*.85,d=hypot(h.x-p.x,h.z-p.z),a=atan2(h.x-p.x,h.z-p.z),up=E.up()&&q.phase===1,slow=1-f*.07;let cp=null;const turn=k=>{z.g.rotation.y+=cl(wrap(a-z.g.rotation.y)*min(1,dt*k*1.7),-dt*k,dt*k)},go=(x,y,v)=>{const l=hypot(x-p.x,y-p.z);if(l>.4){const m=min(l,v*dt);p.x+=(x-p.x)/l*m;p.z+=(y-p.z)/l*m;z.vv=v}};
    if(s==='look'){turn(2.4*slow);/* she goes after him as far as the chains let her */let gx=h.x-sin(a)*3.4,gz=h.z-cos(a)*3.4;const l=hypot(gx-cx,gz-cz);if(l>R0){gx=cx+(gx-cx)/l*R0;gz=cz+(gz-cz)/l*R0}go(gx,gz,(q.tug?4.6:3)*slow);cp=P0({ax:[-.5+.1*sin(E.t*1.7),-.7],az:[-.5,.5],jaw:.2+.2*max(0,sin(E.t*6))*(q.laugh>0)});
      if(up&&z.cd<=0&&abs(wrap(a-z.g.rotation.y))<.5){n++;if(d<4.4)K.set(z,'spin');else if(d<15&&(n%2||f<2))K.set(z,'whip');else K.set(z,'thorn')}}
    else if(s==='whip'){const T=f>4?.85:.95;if(t<T*.5){turn(3);z.a=z.g.rotation.y}if(!z.m&&t>=T*.5){z.L=min(16,d+3);z.m=E.lane(p.x,p.z,z.a,1.7,z.L,T*.5,'earth')}const u=sm(t/(T*.75))*(1-sm((t-T+.1)/.1)),k=sm((t-T+.08)/.12)*(1-sm((t-T-.35)/.35));out=k;cp=P0({ax:[-.4,-.6-2.3*u-.6*k],ay:[0,.4*u],az:[-.6,.5*u],el:[-.5,-.9*u-.05],tilt:-.15*u+.4*k,ty:.4*u-.4*k,jaw:.6});
      if(t>=T&&!z.k){z.k=1;tip.set(p.x+sin(z.a)*z.L,0,p.z+cos(z.a)*z.L);tip.y=H(tip.x,tip.z)+.2;X.sfx('sword',.8,1.3,.05);X.sfx('clang',.5,1.6,.05);X.thud(.5,46);for(let i=2;i<z.L;i+=2)E.dust(p.x+sin(z.a)*i,p.z+cos(z.a)*i,1,.4,0x6a3a30,.7);if(up&&E.inLane(z.m,.35,1.4))E.hit(.14,p.x,p.z,4,.26)}if(t>T+.7){K.set(z,'look');z.cd=rnd(.3,.9)}}
    // thorns run through the floor to him
    else if(s==='thorn'){const N=6,T=.55;cp=P0({ax:[-2.2*sm(t/.4)+1.4*sm((t-T)/.15),-2.2*sm(t/.4)+1.4*sm((t-T)/.15)],az:[-.3,.3],el:[-.3,-.3],tilt:-.2*sm(t/.4)+.55*sm((t-T)/.15)*(1-sm((t-1.6)/.4)),jaw:.8});if(!z.k){z.k=1;z.a=a;z.th=[];for(let i=0;i<N;i++){const r=2.6+i*max(1.6,(d+1.5)/N),x=p.x+sin(a)*r,y=p.z+cos(a)*r;if(E.sp.rim(x-E.C[0],y-E.C[1])>-.3)break;z.th.push([x,y,T+.14*i+.2]);E.disc(x,y,1.35,T+.14*i+.2,'earth')}}
      for(const q_ of z.th)if(!q_[3]&&t>q_[2]){q_[3]=1;thorn(q_[0],q_[1]);if(up&&E.inDisc(q_[0],q_[1],1.25,1.5))E.hit(.13,q_[0],q_[1],7,.1)}if(t>2.2){K.set(z,'look');z.cd=rnd(.6,1.1)}}
    else if(s==='spin'){const T=.95;if(!z.m)z.m=E.disc(p.x,p.z,4.4,T,'shadow');const u=sm(t/(T*.8))*(1-sm((t-T+.05)/.1)),k=cl((t-T)/.5);if(t>=T&&t<T+.5)z.g.rotation.y+=dt*12.6;cp=P0({ax:[-1.4,-1.4],az:[-1.1*max(u*.5,k>0?1:0),1.1*max(u*.5,k>0?1:0)],el:[-.1,-.1],tilt:.1,ty:-.5*u,jaw:.7});if(t>=T&&!z.k){z.k=1;X.sfx('sword',.9,.6,.05);X.sfx('clang',.6,.9,.05);if(up&&E.inDisc(p.x,p.z,4.2,1.2))E.hit(.16,p.x,p.z,7,.42)}if(t>T+1){K.set(z,'look');z.cd=rnd(.5,1)}}
    // nine hands on nine chains
    else if(s==='drag'){const k=sm(t/3.1),x=E.C[0]+SPK[0],y=E.C[1]+SPK[1]-.6;p.x=mix(z.x0,x,k*k);p.z=mix(z.z0,y,k*k);z.g.rotation.y+=wrap(PI-z.g.rotation.y)*min(1,dt*3);cp=P0({ax:[-1.9-.5*sin(t*9),-1.9+.5*sin(t*11)],az:[-.9,.9],el:[-.4,-.4],tilt:-.45,hx:-.5,jaw:1,ty:.2*sin(t*8)});if(random()<dt*30)E.dust(p.x,p.z-1,2,.8,0x6a3a30);S.shake=max(S.shake,.25)}
    else cp=P0({kneel:.3,tilt:.2});
    if(s!=='drag'){const l=hypot(p.x-cx,p.z-cz);if(l>R0+.3){const m=min(l-R0,dt*3.4);p.x-=(p.x-cx)/l*m;p.z-=(p.z-cz)/l*m}}
    q.laugh=max(0,(q.laugh||0)-dt);p.y=H(p.x,p.z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});
    boneAt(z,BONE.HAR,va);if(out>.05&&s==='whip'){vb.lerpVectors(va,tip,out);sw.lay(va,vb,.5*(1-out),.3*(1-out));sw.glow(1.2*out)}else{const g=z.g.rotation.y;vb.set(va.x+sin(g+2.4)*1.9,H(va.x,va.z)+.08,va.z+cos(g+2.4)*1.9);sw.lay(va,vb,.5,.05,1);sw.glow(0)}},
   hurt(n,by){const q=Q;if(!q||by==='burn')return 0;if(z.s==='fin')return n;if((z.nk||0)<E.t){z.nk=E.t+.35;FX.sparks(X.chest(z),9,[2.6,1,.6],5,.07,.3);X.sfx('clang',.4,.7,.08);X.sfx('wraith',.35,1.9,.1);q.laugh=1.2;const c=q.souls.filter(s=>s.held);for(const s of c.slice(0,3))s.o.hurt=1;if(E.hint('zlno'))E.say(T5.zlno)}return 0},
   calm(){K.set(z,'look');z.cd=2.4},floor(){},off(){sw.hide()}}}
 const thorn=(x,z)=>{const q=Q;if(!q.tg){q.tg=new THREE.ConeGeometry(.26,2.4,6).translate(0,1.1,0);q.tm=hellRock(.5,{color:0xa07c70,soft:.3,crack:0xff3a10,amt:.3,scale:1.2})}const g=new THREE.Group();for(let i=0;i<5;i++){const m=solid(q.tg,q.tm),a=i*1.257;m.userData.keep=1;if(i){m.position.set(sin(a)*.6,0,cos(a)*.6);m.rotation.set(cos(a)*.35,0,-sin(a)*.35);m.scale.setScalar(.7)}g.add(m)}g.position.set(x,H(x,z)-2.4,z);st.put(g);q.ths.push({g,t:0,y:H(x,z)});X.sfx('hit',.4*E.vol(x,z,26),.5,.1);E.dust(x,z,5,.9,0x5a2a22)};
 function queenStart(){const lite=X.lite();Q={souls:[],bonds:[],did:{},phase:0,t:0,free:0,ths:[]};const q=Q;E.space({rim:rimZ,floor:floorZ,roof:roofZ,bx:[-27,30],bz:[-54,38],step:lite?1.05:.85,mat:hellRock(.26,{color:0xa8908a,grey:1,env:.3,rough:.8,crack:0xff3408,amt:.55,scale:.26}),cols:[],hole:(u,w)=>hypot(u,w)-20.2-1.2*sin(atan2(u,w)*6),lava:[{sdf:(u,w)=>DZ(u,w,rimZ(u,w)),step:.75,y:(u,w)=>levZ(w)-.07,dir:(u,w)=>{const r=hypot(u,w)||1;return[w/r*.22,-u/r*.22]},flow:[0,0],blood:.8,bodies:14,burn:.06,gl:2.4,lh:6}],cracks:[[-8,-8,.6,5,.36],[9,5,-.7,5,.36],[-1,9,1.4,4,.3]]});E.air({...AIR,far:lite?54:72});
  dress(rimZ,floorZ,roofZ,-27,30,-50,36,lite?240:420,lite?12:26,(u,w)=>hypot(u,w)<23||abs(u)<2.4);
  // the wall of thorns where she will end
  {const rk=hellRock(.34,{color:0x6a5c58,grey:1,env:.4,crack:0xff3408,amt:.2,scale:.6}),g=new THREE.ConeGeometry(.3,1,7).translate(0,.5,0),I=new THREE.InstancedMesh(g,rk,40),o=new THREE.Object3D(),up=V(0,1,0);for(let i=0;i<40;i++){const a=(i%10-4.5)*.1,y=.3+1.35*(i/10|0)+.3*sin(i*3),p=E.at(sin(a)*22.6,cos(a)*22.6);o.position.set(p.x,E.CY+y,p.z);o.quaternion.setFromUnitVectors(up,V(-sin(a)+.3*sin(i*5),.1+.2*cos(i*7),-cos(a)).normalize());o.scale.set(1,rnd(1.8,3.4),1);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.frustumCulled=false;I.castShadow=true;st.put(own(I))}
  for(let i=0;i<5;i++){const a=[.95,2.05,-2.4,-1.5,-.75][i],p=E.at(sin(a)*19.4,cos(a)*19.4);brazier(p)}E.lamp(E.C[0],E.CY+5,E.C[1]-40,16,0xff5a2a,14);E.lamp(E.C[0],E.CY+3.4,E.C[1]+17,38,0xff4a20,16,.12);
  E.notch(-2.4,-38,2.7,{count:10,look:.02,lines:['НЕ БЕЙ ЕЁ','рви цепи'],ty:400,say:T5.n12});E.toMark();S.dist=6;LV().join(h.x+1.8,h.z-.6);
  const p=E.at(0,2),z=q.z=E.demons.add('zlorada',p.x,p.z,{mind:mistress,name:'zlorada'});z.g.rotation.y=PI;
  for(let i=0;i<9;i++){const a=(i+.5)/9*5.3+PI-2.65+.0,u=sin(a)*RS,w=cos(a)*RS,s=soul(i,u,w,a+PI);s.a=a;post(u+sin(a)*.6,w+cos(a)*.6,2.3);const b=bond(s,z);b.i=i;b.c.m.count=0;b.done=()=>{q.free++;b.off=0;b.kept=1;s.pull=(dt,o,p)=>haul(s,dt,o,p);if(q.free===1)E.say(T5.hold);if(q.free===5)E.say(T5.half);X.save();if(q.free>=9)finish()}}
  E.goal('Разорви девять цепей',{now:1})}
 // the one who is free takes the end of the chain and goes to the thorns
 function haul(s,dt,o,p){const q=Q,i=q.souls.indexOf(s),a=(i-4)*.24,tx=E.C[0]+sin(a)*21-sin(a)*2.2+(i-4)*.12,tz=E.C[1]+cos(a)*18.6,l=hypot(tx-p.x,tz-p.z);if(l>.4&&!q.end){/* along the wall, not across the floor */const c=atan2(p.x-E.C[0],p.z-E.C[1]),t=atan2(tx-E.C[0],tz-E.C[1]),dc=wrap(t-c),v=3.4*dt;if(abs(dc)>.1){const n=c+cl(dc,-v/RS,v/RS),r=mix(hypot(p.x-E.C[0],p.z-E.C[1]),18.4,min(1,dt));p.x=E.C[0]+sin(n)*r;p.z=E.C[1]+cos(n)*r;o.g.rotation.y+=wrap(n+(dc>0?PI/2:-PI/2)-o.g.rotation.y)*min(1,dt*6)}else{const m=min(l,v);p.x+=(tx-p.x)/l*m;p.z+=(tz-p.z)/l*m}}else{const z=q.z.g.position,b=atan2(p.x-z.x,p.z-z.z);o.g.rotation.y+=wrap(b-o.g.rotation.y)*min(1,dt*4);if(q.end&&l<9){p.x+=sin(b)*dt*.3}}
  const e=.06*sin(E.t*5+i);return{w:1,ax:[-1.3+e,-1.1-e],az:[.25,-.25],el:[-.5,-.5],tilt:.38+.1*sin(E.t*2.5+i)*(q.end?2:1),hx:-.1,jaw:.1,soft:1}}
 function finish(){const q=Q,z=q.z;q.phase=2;q.end=1;E.noGoal();E.demons.set(z,'drag');z.x0=z.g.position.x;z.z0=z.g.position.z;E.say(T5.pull);X.sfx('wraith',1,.7,.05);X.sfx('groan',.8,.6,.05);
  st.after(3.1,()=>{if(Q!==q)return;S.shake=1.1;S.stop=max(S.stop||0,.18);X.sfx('hit',1,.45,.05);X.sfx('roar',1,1.3,.05);X.sfx('cannon',.6,.6,.05);X.thud(1,26);E.bits(X.chest(z),34,[0x5a0a06,0x2a0806],7,.24);z.s='fin';z.stay=1;X.kill(z);S.hell.zlo=1;E.noGoal();for(const s of q.souls)s.o.st='rise',s.o.t=0,s.pull=null;for(const b of q.bonds){b.c.hide();b.gone=1}
   st.after(1.2,()=>E.say(...T5.zlEnd));st.after(6.4,()=>{q.phase=3;E.say(...T5.ten);E.goal('Спускайся глубже',{now:1});X.save()})})}
 const girdle=(z,i,out)=>{const a=z.g.rotation.y+i/9*6.283,k=z.g.scale.x*.2;boneAt(z,BONE.PEL,out);out.x+=sin(a)*k;out.z+=cos(a)*k;return out};
 function queenTick(dt){const q=Q,w=E.w;q.t+=dt;ash(dt);for(const s of[...q.souls])soulStep(s,dt);q.tug=0;
  for(const b of q.bonds){if(b.gone)continue;if(b.tug)q.tug=1;if(b.kept){/* in the hands of the one who was on it */const o=b.s.o;boneAt(o,BONE.HAL,a1);girdle(q.z,b.i,a2);const d=a1.distanceTo(a2);b.c.lay(a1,a2,q.end?.05:max(.1,(18-d)*.05),q.end?.06:.03,1);continue}bondStep(b,dt,out=>girdle(q.z,b.i,out));}
  for(const t of[...q.ths]){t.t+=dt;const k=sm(t.t/.12)*(1-sm((t.t-1.1)/.5));t.g.position.y=t.y-2.5*(1-k);if(t.t>1.7){q.ths.splice(q.ths.indexOf(t),1);st.drop(t.g)}}
  if(q.phase===0&&w>-21&&E.up()){q.phase=1;q.z.cd=1.6;E.say(T5.zl[0]);X.sfx('wraith',.9,1.7,.05)}
  if(q.phase===1&&w<-25&&q.t>4&&q.did.inside&&E.up())h.z=E.C[1]-25;if(w>-18)q.did.inside=1;
  if(q.phase<3&&hypot(E.u,w)>20.6&&E.u>4&&w>0){const k=20.6/hypot(E.u,w);h.x=E.C[0]+E.u*k;h.z=E.C[1]+w*k}
  if(q.phase===3&&E.u>21&&w>26&&E.up()){q.phase=4;E.go(260)}}
 return{from:250,to:260,
  start(n){step=n;st.black(1,0);n<255?E.load(['liv','terz','sixarm','rogach','gornilo',...SOULS],roadStart):E.load(['liv','zlorada',...SOULS],queenStart)},
  tick(dt){if(!Q)return;step<255?roadTick(dt):queenTick(dt)},
  end(){if(!Q)return;const q=Q;for(const s of q.souls)unsoul(s);if(q.tg){q.tg.dispose();q.tm.dispose()}S.heavy=0;Q=null},
  fell(){const q=Q;if(!q)return;for(const b of q.bonds)if(b.tug){b.tug=0}S.heavy=0},
  direct(){const q=Q;return step>=255?'Незнакомка: «Не бей её. Рви цепи у столбов, все девять».':q&&q.phase<2?'Незнакомка: «Цепь. Сначала цепь!»':null},
  near(add){const q=Q;if(!q||!E.up()||q.end)return;for(const b of q.bonds)if(!b.kept)tugNear(add,b)},
  q(){const q=Q;if(!q)return'';if(step>=255)return q.phase===3?'<b>Спускайся глубже</b><span></span>':`<b>Разорви девять цепей</b><span>Свободны ${q.free} из 9</span>`;
   if(q.phase===0){const n=q.bonds.filter(b=>!b.off).length,m=q.bonds.filter(b=>!b.z.dead).length;return n?`<b>Разорви цепь. Потом бей</b><span>Осталось цепей: ${n}</span>`:m?'<b>Теперь бей</b><span></span>':'<b>Иди дальше</b><span></span>'}
   return q.phase===3?`<b>Одолей Шестирукого</b><span>Осталось рук: ${q.z.arms?q.z.arms.length:0}</span>`:q.phase===5?'<b>Одолей Рогача и Горнило</b><span>Встань между ними</span>':q.phase>=6?'<b>Спускайся глубже</b><span></span>':'<b>Иди дальше с незнакомкой</b><span></span>'},
  at(){const q=Q;if(!q)return null;const g=(u,w)=>[E.C[0]+u,E.C[1]+w],nr=l=>l.length?l.sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))[0]:null;if(step>=255){if(q.phase===3)return g(24,32);const s=nr(q.souls.filter(s=>s.held).map(s=>s.p));return s?[s.x,s.z]:null}
   if(q.phase===0){const b=nr(q.bonds.filter(b=>!b.off).map(b=>b.s.p))||nr(q.bonds.filter(b=>!b.z.dead).map(b=>b.z.g.position));return b?[b.x,b.z]:g(...P3)}return q.phase===2?g(...P3):q.phase===3?[q.z.g.position.x,q.z.g.position.z]:q.phase===4?g(...P4):q.phase===5?(z=>z?[z.g.position.x,z.g.position.z]:null)([q.R,q.G].find(z=>!z.dead)):g(0,96)},
  get Q(){return Q}}}
