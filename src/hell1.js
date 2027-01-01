// ===== the first circle, «Перекличка». 210: a grey shore without a sky, the line of the dead goes to the gate. One walks in the line and does not fight:
// whoever runs or strikes is heard by the Counters. At the gate the player himself says «Я умер». 215: the way down under a low vault, the first three birds, and Рогач in his hall
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid} from './act5.js';
import {seg,wob,join,arch,hellRock} from './hell.js';
import {zombieModel,foeAnim,foeDead} from './foes.js';
import {boulder} from './rock.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random,floor,round}=Math;
const GAP=2.5,SP=1.55,GATE=66,px=w=>5*sin(w*.045),pa=w=>Math.atan(5*.045*cos(w*.045));
export function makeHell1(E){const {X,A,S,h,st,FX,fx,H,TXT}=E,L=TXT.c1,B=TXT.c1b;let Q=null,step=0;
 // ================= 210: the shore
 const hollow=(u,w)=>min(hypot(u-29,w+50)-6.4,seg(u,w,24,-50,10,-50,3.4)),shore=(u,w)=>max(abs(u)-17.5,-84-w,w-GATE+2.4),gate=(u,w)=>seg(u,w,px(GATE),GATE-6,px(GATE),GATE+12,2.3);
 const rim1=(u,w)=>min(join(hollow(u,w),shore(u,w),2),gate(u,w))+wob(u,w)*.4;
 const floor1=(u,w)=>{const a=max(0,-u-13),b=max(0,u-15),k=hypot(u-29,w+50)<13?.15:1;return .22*sin(u*.21+w*.13)+.12*sin(w*.37-u*.3)+.05*sin(u*1.7)*sin(w*1.3)-.055*a-.0016*a*a+min(9,.32*b*b*.12)*k};
 const tabletTex=()=>{const c=document.createElement('canvas');c.width=128;c.height=88;const x=c.getContext('2d');x.fillStyle='#b8b0a4';x.fillRect(0,0,128,88);for(let i=0;i<60;i++){x.fillStyle=`rgba(${i%2?40:190},${i%2?36:182},${i%2?32:170},.12)`;x.fillRect(random()*128,random()*88,random()*40,random()*6)}x.strokeStyle='#2a2420';x.lineWidth=2.4;for(let r=0;r<3;r++)for(let i=0;i<9;i++){const a=14+i*11.5,y=16+r*25;x.beginPath();x.moveTo(a,y);x.lineTo(a+rnd(-1,1),y+15);if(random()<.8){x.moveTo(a,y+rnd(0,8));x.lineTo(a+7,y+rnd(2,14))}x.stroke()}x.strokeStyle='#5a5248';x.strokeRect(2,2,124,84);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 // a shape laid out of tablets like a shingled roof: ellipsoids [x,y,z,rx,ry,rz,n]
 function shingle(list,geo,mat,s=1){let n=0;for(const e of list)n+=e[6];const I=new THREE.InstancedMesh(geo,mat,n),o=new THREE.Object3D(),c=new THREE.Color();let k=0;for(const [x,y,z,rx,ry,rz,m] of list)for(let i=0;i<m;i++){const f=(i+.5)/m,b=Math.acos(1-2*f),a=i*2.39996,nx=sin(b)*cos(a),ny=cos(b),nz=sin(b)*sin(a);o.position.set(x+nx*rx,y+ny*ry,z+nz*rz);o.lookAt(x+nx*rx*2,y+ny*ry*2-.6*ry,z+nz*rz*2);o.rotateZ(rnd(-.35,.35));o.scale.setScalar(s*rnd(.75,1.2));o.updateMatrix();I.setMatrixAt(k,o.matrix);c.setScalar(rnd(.45,1));I.setColorAt(k++,c)}I.castShadow=false;I.receiveShadow=true;I.frustumCulled=false;return own(I)}
 // Перечень: a giant of name tablets who sits over the gate
 function giant(u0=px(GATE),w0=GATE+5,bare){const tex=tabletTex(),mat=new THREE.MeshStandardMaterial({map:tex,color:0x9a958c,roughness:.9,envMapIntensity:.15}),geo=new THREE.BoxGeometry(1.15,.8,.1),g=new THREE.Group(),p=E.at(u0,w0);g.position.set(p.x,p.y+7.4,p.z);g.rotation.y=PI;
  const T=new THREE.Group();g.add(T);T.add(shingle([[0,2.6,0,3.5,3.4,2.5,170],[0,5.6,-.1,4.1,1.9,2.2,130],[2.4,-.2,1.9,1.7,1.4,2.6,60],[-2.4,-.2,1.9,1.7,1.4,2.6,60]],geo,mat,1.25));const core=std(0x17181a,{roughness:1}),ball=(p,x,y,z,a,b,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),core);m.position.set(x,y,z);m.scale.set(a,b,c);p.add(own(m))};ball(T,0,2.6,0,3.2,3.2,2.2);ball(T,0,5.6,-.1,3.8,1.6,1.9);ball(T,2.4,-.2,1.9,1.4,1.1,2.3);ball(T,-2.4,-.2,1.9,1.4,1.1,2.3);
  const Hd=new THREE.Group();Hd.position.set(0,7.6,.7);T.add(Hd);Hd.add(shingle([[0,.9,.2,1.35,1.75,1.45,46]],geo,mat,.72));const eye=new THREE.Mesh(new THREE.SphereGeometry(.72,12,10),new THREE.MeshBasicMaterial({color:0xbfd4e6,fog:false}));eye.position.set(0,.95,.75);Hd.add(own(eye));
  const arm=s=>{const a=new THREE.Group(),b=new THREE.Group(),c=new THREE.Group();a.position.set(3.9*s,5.8,.3);a.add(shingle([[0,-2.1,0,1.05,2.6,1.05,56]],geo,mat,.95));ball(a,0,-2.1,0,.8,2.4,.8);ball(b,0,-2,0,.62,2.2,.62);ball(c,0,-.5,0,.7,.6,.4);b.position.set(0,-4.4,0);b.add(shingle([[0,-2,0,.85,2.4,.85,34]],geo,mat,.7));c.position.set(0,-4.3,0);c.add(shingle([[0,-.5,0,.9,.8,.55,16],...[-1.1,-.55,0,.55].map(q=>[q*.75+.1,-1.7,0,.2,.95,.2,6]),[1,-.9,.2,.2,.7,.2,5]],geo,mat,.46));a.add(b);b.add(c);T.add(a);return{a,b,c}};const R=arm(-1),Lf=arm(1);
  if(bare){st.put(g);return{g,T,Hd,eye,R,L:Lf,k:0,want:0,at:null}}
  // the wall and the gate of the same tablets, laid like stones
  const W=new THREE.InstancedMesh(geo,mat,1500),o=new THREE.Object3D(),c=new THREE.Color();let k=0;const gx=px(GATE);for(let i=0;k<1500&&i<6000;i++){const u=rnd(-42,42),y=Math.pow(random(),.85)*(8.2-.14*abs(u)),du=abs(u-gx);if(du<2.9&&y<6.2)continue;const q=E.at(u,GATE+rnd(-.5,.7)+.012*u*u*.3);o.position.set(q.x,E.CY-.3+y,q.z);o.rotation.set(rnd(-.12,.12),PI+rnd(-.35,.35),rnd(-.2,.2));o.scale.set(rnd(1,1.9),rnd(.9,1.6),rnd(1,5));o.updateMatrix();W.setMatrixAt(k,o.matrix);c.setScalar(rnd(.35,.9));W.setColorAt(k++,c)}W.count=k;W.frustumCulled=false;W.receiveShadow=true;st.put(own(W));
  {const s=new THREE.Shape([[-40,-1],[-40,.1],[-28,2.6],[0,7],[28,2.6],[40,.1],[40,-1]].map(p=>new THREE.Vector2(...p)));s.holes.push(new THREE.Path([[gx-2.7,-1],[gx-2.7,6],[gx+2.7,6],[gx+2.7,-1.0]].map(p=>new THREE.Vector2(...p))));const m=st.put(own(new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0x15171a,side:2}))));m.position.set(E.C[0],E.CY,E.C[1]+GATE+.6)}const hole=st.put(own(new THREE.Mesh(new THREE.PlaneGeometry(5.8,6.4),new THREE.MeshBasicMaterial({color:0x030304}))));{const q=E.at(gx,GATE+1);hole.position.set(q.x,E.CY+3,q.z);hole.rotation.y=PI}
  st.put(g);return{g,T,Hd,eye,R,L:Lf,k:0,want:0,at:null}}
 const wr=V();
 /* he sits once more at the end of the way up (hell9.js) */E.ledger=(u,w)=>{const G=giant(u,w,1);return{G,step(dt,k){G.want=k;giantStep(dt,G)}}};
 function giantStep(dt,G=Q.G){const t=E.t;G.k+=((G.want?1:0)-G.k)*min(1,dt*1.7);const k=sm(G.k);G.T.rotation.x=.12+.05*sin(t*.5)+.3*k;G.Hd.rotation.set(.35+.25*k+.05*sin(t*.7),.25*sin(t*.31)*(1-k)-.1*k,.06*sin(t*.43));G.L.a.rotation.set(-.35+.04*sin(t*.6),0,.25);G.L.b.rotation.x=-1.1;
  // the right hand comes down over the one who is asked
  const w=.5+.5*sin(t*2.4);G.R.a.rotation.set(-.3-.75*k,0,-.22+.42*k);G.R.b.rotation.x=-1.2+.75*k;G.R.c.rotation.x=.2+.35*k*w;if(G.rust>0)G.rust-=dt;if(random()<dt*(1.5+8*k)){const p=G.g.position;fx.push({o:X.puff(V(p.x+rnd(-4,4),p.y+rnd(0,7),p.z-rnd(1,3)),0x9a948a,rnd(.06,.16),.8),t:2,s:.05,mat:1,v:V(rnd(-.3,.3),-rnd(1.4,2.6),0)})}}
 // ---- the line. Slot k stands at k*GAP+Q.s; two in a row, the king takes the place of one who is not there any more
 const slotPos=(k,side,out=wr)=>{const w=k*GAP+Q.s,a=pa(w),u=px(w)+cos(a)*1.05*side+.16*sin(k*7.3+side),q=w-sin(a)*1.05*side+.3*sin(k*3.1+side*2);out.set(E.C[0]+u,0,E.C[1]+q);out.y=H(out.x,out.z);out.w=w;out.a=a;return out};
 function shroud(){const P=[[0,0],[.36,0],[.31,.5],[.27,.95],[.33,1.32],[.22,1.45],[.15,1.5],[.17,1.66],[.12,1.8],[0,1.84]].map(p=>new THREE.Vector2(...p));const g=new THREE.LatheGeometry(P,7);g.scale(1,1,.72);return g}
 function lineMake(){const n=X.lite()?24:44;Q.men=Array.from({length:n},(_,i)=>{const z=zombieModel(i%7===3?'skel':'walk',{size:1},false);z.g.scale.setScalar(rnd(.92,1.06));E.scene.add(z.g);z.b.glow=0;z.b.bare=1;{const c=rnd(.5,.75);z.own[1].color.setRGB(c*.86,c*.95,c*1.12)};z.type='walk';z.T={size:1};z.kv=[0,0];z.hv=0;z.die=0;z.k=null;z.hid=1;z.g.visible=false;A.list().push(z);return z});
  const N=X.lite()?260:620;Q.far=st.put(own(new THREE.InstancedMesh(shroud(),new THREE.MeshStandardMaterial({color:0x4c4a48,roughness:1,envMapIntensity:.1}),N)));Q.far.frustumCulled=false;Q.far.castShadow=false}
 // three more lines go far away along the shore, to gates of their own
 const FAR=[[46,.12,-1],[74,-.1,1],[-38,.05,1]];
 function lineStep(dt){const q=Q,go=q.stop>0?0:1;q.stop=max(0,q.stop-dt);q.v+=(go*SP-q.v)*min(1,dt*3);q.s+=q.v*dt;const w0=E.w,R=X.lite()?14:26,k0=Math.ceil((max(-150,w0-R*.75)-q.s)/GAP),k1=floor((min(GATE+3,w0+R)-q.s)/GAP),want=[];for(let k=k0;k<=k1;k++)for(const s of[-1,1])if(!(k===q.hole&&s===1)&&!q.out.has(k*2+(s>0?1:0)))want.push(k*2+(s>0?1:0));
  want.sort((a,b)=>abs((a>>1)*GAP+q.s-w0)-abs((b>>1)*GAP+q.s-w0));want.length=min(want.length,q.men.filter(m=>!m.dead).length);const W=new Set(want);for(const m of q.men)if(m.k!==null&&!W.has(m.k)&&!m.dead)m.k=null;const have=new Set(q.men.map(m=>m.k)),idle=q.men.filter(m=>m.k===null&&!m.dead);
  for(const id of want)if(!have.has(id)){const m=idle.pop();if(!m)break;m.k=id;m.fresh=1}
  for(const m of q.men){if(m.dead){if(foeDead(m,dt)){m.dead=0;m.g.visible=false;m.k=null;m.fell=0;m.b.rag=null;m.b.glow=0;m.b.burn=0;m.b.cut=0;m.cutBy=null;m.eat=0;m.hid=1}continue}if(m.run){runaway(m,dt);continue}if(m.k===null){m.g.visible=false;continue}const p=slotPos(m.k>>1,m.k&1?1:-1),g=m.g.position;if(m.fresh){g.copy(p);m.fresh=0}else{g.x+=(p.x-g.x)*min(1,dt*6);g.z+=(p.z-g.z)*min(1,dt*6)}g.y=H(g.x,g.z);m.g.visible=p.w<GATE+2;const near=hypot(g.x-h.x,g.z-h.z),turn=q.alarm>0&&near<14?atan2(h.x-g.x,h.z-g.z):p.a;m.g.rotation.y+=wrap(turn-m.g.rotation.y)*min(1,dt*(q.alarm?3:5));m.cp={w:.75,ax:[-.05,-.05],az:[-.08,.08],el:[-.15,-.15],tilt:.16+.05*sin(m.k),hx:q.alarm&&near<14?-.1:.45,jaw:m.say>0?.1+.2*abs(sin(E.t*9)):.04,soft:1};if(m.say>0)m.say-=dt;foeAnim(m,dt,q.alarm&&near<14?{at:[h.x,h.y,h.z]}:{});
   // the king is pushed out of the bodies softly
   if(near<.75&&near>.01){const e=(.75-near)*min(1,dt*8);h.x+=(h.x-g.x)/near*e;h.z+=(h.z-g.z)/near*e}}
  const F=q.far,M=F.instanceMatrix.array;let n=0;const put=(x,y,z,a,b)=>{const i=n++*16,c=cos(a),s=sin(a);M[i]=c;M[i+1]=0;M[i+2]=-s;M[i+3]=0;M[i+4]=b*c;M[i+5]=1;M[i+6]=-b*s;M[i+7]=0;M[i+8]=s;M[i+9]=0;M[i+10]=c;M[i+11]=0;M[i+12]=x;M[i+13]=y;M[i+14]=z;M[i+15]=1},max_=F.count0||(F.count0=F.count);
  for(let k=Math.ceil((-150-q.s)/GAP);k*GAP+q.s<GATE&&n<max_*.4;k++)for(const s of[-1,1]){if(W.has(k*2+(s>0?1:0))||k===q.hole&&s===1)continue;const p=slotPos(k,s);if(abs(p.w-w0)<8)continue;const f=(E.t*1.25+k*.37+s*.2)%1*6.283;put(p.x,p.y+.03*abs(sin(f)),p.z,p.a,.06*sin(f)*(q.v/SP))}
  FAR.forEach(([u0,b,d],j)=>{const m=floor(max_*(.6+.4*(j+1)/3));for(let k=0;n<m;k++){let w=((k*2.1+E.t*1.2*d)%210+210)%210-120,u=u0+b*w+5*sin(w*.03+j),f=(E.t*1.2+k*.31)%1*6.283;const x=E.C[0]+u,z=E.C[1]+w;put(x,E.CY+max(-.5,floor1(u,w))+.03*abs(sin(f)),z,d>0?b:PI+b,.06*sin(f))}});F.count=n;F.instanceMatrix.needsUpdate=true}
 // ---- the Counters
 function counters(){Q.C=[[-7.5,-34],[8.5,-14],[-7,8],[8,30],[-6.5,48]].map(([u,w],i)=>{const p=E.at(px(w)+u,w),z=E.demons.small('counter',p.x,p.z,{prey:0});z.cine=1;z.alt=.001;/* his sword does not go for them by itself */z.bar.visible=false;z.post=[p.x,p.z];z.i=i;z.g.rotation.y=u>0?-PI/2:PI/2;return z})}
 function calmCounter(z,dt){const p=z.g.position;let tx=z.post[0],tz=z.post[1],v=1.5,look=Q.stop>0?null:h;
  if(z.job){const j=z.job;j.t+=dt;if(j.run){const r=j.m,q=r.g.position;tx=q.x;tz=q.z;v=13;if(hypot(p.x-tx,p.z-tz)<1.7&&!j.hit){j.hit=1;r.run=0;r.dead=.01;r.g.visible=true;r.hv=4;r.kv=[sin(z.g.rotation.y)*4,cos(z.g.rotation.y)*4];r.cutBy=[random()<.5?1:4,1,cos(z.g.rotation.y),sin(z.g.rotation.y)];r.stun=0;X.sfx('hit',.7,.7,.1);X.hammerSnd('flesh',.7);E.bits(V(q.x,q.y+1.2,q.z),16,[0x3a0c08,0x6a6058],5,.22);S.shake=max(S.shake,.25);X.sfx('roar',.4,1.5,.1);E.st.after(1.2,()=>E.say(L.torn));j.t=0}if(j.hit){v=0;z.hitCd=1-cl(j.t/.5);if(j.t>2)z.job=null}}
   // at the bell he goes along the line and looks into the faces
   else if(j.walk){const w=j.w0+j.t*3.1*j.d;tx=E.C[0]+px(w)+j.side;tz=E.C[1]+w;v=4;look=null;if(j.t>j.T)z.job=null}}
  const d=hypot(tx-p.x,tz-p.z);if(d>.5){const a=atan2(tx-p.x,tz-p.z),m=min(d,v*dt);p.x+=sin(a)*m;p.z+=cos(a)*m;z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*8)}else z.g.rotation.y+=wrap((z.post[0]-E.C[0]>px(p.z-E.C[1])?-PI/2:PI/2)-z.g.rotation.y)*min(1,dt*3);p.y=H(p.x,p.z);z.fy=p.y;
  const nod=sin(E.t*2.2+z.i);z.cp=z.job&&z.job.hit&&z.job.t<.6?{w:1,ax:[-2+3*sm(z.job.t/.3),-1.6],az:[-.2,.2],el:[-.4,-.6],tilt:.5,hx:0,jaw:.3}:d>1&&v>5?{w:1,ax:[-1.2,-1.4],az:[-.2,.2],el:[-.4,-.4],tilt:.6,hx:-.3,jaw:.2}:{w:.8,ax:[-.75,-.12],ay:[.3,0],az:[-.05,.1],el:[-1.1+.12*nod,-.2],tilt:.14,hx:.16+.06*nod,jaw:0,soft:1};foeAnim(z,dt,hypot(p.x-h.x,p.z-h.z)<9?{at:[h.x,h.y,h.z]}:{})}
 const wake=()=>{const q=Q;q.alarm=1;q.freeze=0;q.a=1;const l=q.C.filter(z=>!z.dead).sort((a,b)=>hypot(a.g.position.x-h.x,a.g.position.z-h.z)-hypot(b.g.position.x-h.x,b.g.position.z-h.z));l.slice(0,2).forEach(z=>{z.cine=0;z.alt=0;z.job=null;z.prey=X.prey;z.roar=.5;z.keep=13;z.cp=null;z.hitCd=.7});X.sfx('roar',.6,1.35,.1);X.sfx('clang',.5,.4,.1);E.say(L.seen);S.shake=max(S.shake,.3)},
  calm=(tell=1)=>{const q=Q;q.alarm=0;q.a=0;for(const z of q.C)if(!z.dead){z.cine=1;z.alt=.001;z.prey=null;z.bar.visible=false;z.hp=z.max}if(tell)E.say(L.lost)};
 function runaway(m,dt){const p=m.g.position;m.rt+=dt;const a=m.ra;p.x+=sin(a)*6.4*dt;p.z+=cos(a)*6.4*dt;p.y=H(p.x,p.z);m.g.rotation.y+=wrap(a-m.g.rotation.y)*min(1,dt*9);m.cp={w:1,ax:[-1.3+.5*sin(E.t*12),-1.3-.5*sin(E.t*12)],az:[-.3,.3],el:[-.6,-.6],tilt:.4,hx:-.2,jaw:.8};foeAnim(m,dt,{});if(m.rt>5)m.run=0,m.k=null}
 function mend(){/* the nearest place that is still free of him */const k=round((E.w-Q.s)/GAP);Q.hole=k;Q.out.delete(k*2+1)}
 function shoreStart(){const fresh=S.hell.fresh;S.hell.fresh=0;const lite=X.lite();
  E.space({rim:rim1,floor:floor1,bx:[-160,160],bz:[-170,110],mesh:false,cols:[]});E.air({hemi:2.5,hc:[.62,.66,.72],hg:[.42,.41,.42],fog:[.115,.122,.13],near:6,far:lite?70:105,sun:.85,sc:[.8,.86,.95],sd:[-26,48,-30],sky:[[.1,.105,.112],[.2,.21,.22]]});
  const G=new THREE.PlaneGeometry(330,290,lite?80:120,lite?70:105);G.rotateX(-PI/2);G.translate(0,0,-30);{const P=G.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,floor1(P.getX(i),P.getZ(i)))}G.computeVertexNormals();const m=st.put(own(new THREE.Mesh(G,hellRock(.33,{color:0xc4c6cc,rough:1,env:.1,bump:.6,grey:1}))));m.position.set(E.C[0],E.CY,E.C[1]);m.receiveShadow=true;m.frustumCulled=false;
  const sea=st.put(own(new THREE.Mesh(new THREE.PlaneGeometry(150,330).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x23282c,roughness:.22,metalness:.3,envMapIntensity:.5,transparent:true,opacity:.93}))));sea.position.set(E.C[0]-93,E.CY-.62,E.C[1]-30);
  // the cliffs behind the shore, and stones by the way
  const rk=hellRock(.24,{color:0xa4a6ae,rough:.95,env:.12,grey:1}),bg=[boulder(1,3,3),boulder(1,8,3)],o=new THREE.Object3D(),cols=E.sp.cols;bg.forEach((g,j)=>{const N=70,I=new THREE.InstancedMesh(g,rk,N);let k=0;for(let i=0;i<400&&k<N;i++){const w=rnd(-120,80),u=rnd(20,42);if(hollow(u,w)<2.6||gate(u,w)<4)continue;const s=rnd(2.4,5)*(u>30?1.8:1);if(hollow(u,w)<s*.9+.6||u-s<18.4)continue;o.position.set(E.C[0]+u,E.CY+floor1(u,w)+s*.3,E.C[1]+w);o.rotation.set(rnd(-.4,.4),rnd(0,6),rnd(-.3,.3));o.scale.set(s,s*rnd(1,2.1),s);o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.count=k;I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;own(I);st.put(I)});
  // where he wakes: a hollow of tall stones. And the narrow place, where the line goes between two rocks
  const stone=(u,w,s,y=1.3)=>{const b=solid(bg[abs(round(u))%2],rk);b.userData.keep=1;const p=E.at(u,w);b.position.set(p.x,p.y+s*.35,p.z);b.scale.set(s,s*y,s);b.rotation.y=u*3;st.put(own(b));b.userData.keep=1;return p};
  for(let i=0;i<11;i++){const a=-1.05+i/10*2.1+PI/2;stone(29+sin(a)*8.6,-50+cos(a)*8.6,2.5+.5*(i%3),1.9)}stone(20,-55.6,2,1.5);stone(20,-44.4,2.1,1.6);
  for(const [u,s] of[[-3.9,2.2],[4.1,2.4]]){const p=stone(px(33)+u,33,s,2.2);cols.push([p.x,p.z,s*.82])}
  E.notch(22.6,-54.2,1.5,{cm:128,look:-PI/2+.35,lines:['НЕ БЕГИ','они слышат,','кто бежит'],ty:360,say:L.n0});E.notch(px(4)-5.6,4,2.5,{cm:129,look:.1,lines:['СТОЙ,','когда все','стоят'],ty:360});
  Q={s:0,v:SP,stop:0,hole:null,out:new Set(),a:0,alarm:0,phase:0,did:{},off:0,mv:0};Q.G=giant();lineMake();counters();E.toMark();S.dist=5.4;
  for(let i=0;i<30;i++)lineStep(.03);
  if(fresh)wakeUp();else{E.goal('Дойди в строю до ворот. Не бей никого',{now:1});Q.phase=1}}
 // darkness, the voice, and he stands up without a word
 function wakeUp(){const x=h.x,z=h.z,y=h.y,a=h.a||-PI/2-.1;Q.phase=0;S.camYaw=a+2.5;S.camPitch=.24;S.dist=3.8;st.black(1,0);
  st.live({T:14,cues:[[.4,()=>X.beep(42,.5,'sine',.3,.6)],[1.4,()=>{X.beep(38,.9,'sine',.35,.5);E.say(...E.TXT.voice)}],[3.6,()=>X.beep(42,.5,'sine',.35,.6)],[6.2,()=>st.black(0,2.4)],[8.2,()=>{X.eyes.flare(5);X.sfx('breath',.4,.7,.1)}],[9.4,()=>X.sfx('clang',.3,.7,.05)],[12.6,()=>{S.down=0;E.goal('Найди Лив',{now:1})}]],
   pin(T){if(T>12.6){E.hero.rotation.x=0;return null}const k=sm((T-9)/2.4);E.hero.rotation.x=-1.5*(1-k);return[x,y+.28*(1-k),z,a]},run(T){if(T<12.6)S.hp=X.maxHp()},end(){E.hero.rotation.x=0;S.down=0;Q.phase=1;st.after(9,()=>{if(step===210)E.goal('Дойди в строю до ворот. Не бей никого',{now:1})})}})}
 function bell(T,walk){const q=Q;q.stop=T;q.bell=T;for(const [f,v] of[[98,.5],[147,.3],[233,.18]])X.beep(f,2.6,'sine',v,.7);X.sfx('clang',.7,.24,.02);E.say(L.bell);const z=q.C.filter(z=>!z.dead&&!z.job).sort((a,b)=>hypot(a.g.position.x-h.x,a.g.position.z-h.z)-hypot(b.g.position.x-h.x,b.g.position.z-h.z))[0];if(z)st.after(.9,()=>{if(!q.alarm)z.job={walk:1,t:0,T:T-1.4,w0:E.w+8,d:-1,side:z.post[0]-E.C[0]>px(E.w)?2.4:-2.4}})}
 function shoreTick(dt){const q=Q,w=E.w,u=E.u;lineStep(dt);giantStep(dt);for(const z of q.C)if(!z.dead&&z.cine)calmCounter(z,dt);if(q.phase<1||E.dying)return;q.bell=max(0,(q.bell||0)-dt);
  const mv=S.pace||0,off=u-px(w),inR=w>-84&&abs(off)<4.4&&w<GATE;
  // the way out of the hollow: the line, and the empty place in it
  if(q.phase===1){S.heavy=q.alarm?0:u<16?.62:0;if(u<14&&!q.did.row){q.did.row=1;mend();E.say(L.row)}if(abs(off)<2.6){q.phase=2;mend();if(!q.did.goal){q.did.goal=1;E.goal('Дойди в строю до ворот. Не бей никого',{now:1})}}}
  if(q.phase>=2&&q.phase<5){const p=slotPos(q.hole??0,1),gap=hypot(h.x-p.x,h.z-p.z);if(!q.alarm){S.heavy=.36;
    // what they hear: a run, a leap, a blow. What they see: an empty place in the line, and one who walks when all stand
    const hot=S.dash>0||S.air&&S.vy>2?2.6:S.slash>0||S.hkS||S.recoil>.25?4:mv>2.7?1.5:q.bell>0&&q.bell<6.6&&mv>.5?1.3:gap>3.4?.42:0;q.a=cl(q.a+(hot||-.16)*dt);
    if(gap>3.4){q.off+=dt;if(q.off>1.6&&!q.did.slip){q.did.slip=1;E.say(L.slip)}if(q.off>5.5&&q.a<.7){mend();q.off=0;q.a=.35}}else q.off=0;
    if(q.a>=1&&E.up())wake()}
   else{S.heavy=0;const l=q.C.filter(z=>!z.dead&&!z.cine),near=min(99,...l.map(z=>hypot(z.g.position.x-h.x,z.g.position.z-h.z)));if(gap<3.2||abs(off)<2.2){mend();if(mv<.35&&S.slash<=0&&S.dash<=0&&!S.air){q.freeze+=dt;S.inv=max(S.inv||0,0);if(q.freeze>1.1)for(const z of l){z.hitCd=max(z.hitCd,.6);z.stun=max(z.stun,.2)}if(q.freeze>3)calm()}else q.freeze=0}else q.freeze=0;if(!l.length)calm(0)}
   // what happens on the way
   if(w>-44&&!q.did.wh&&!S.talkOn){q.did.wh=1;E.say(...L.whisper)}
   if(w>-30&&!q.did.run&&!q.alarm&&!q.stop){q.did.run=1;const m=q.men.filter(m=>!m.dead&&m.k!==null&&!(m.k&1)).sort((a,b)=>abs(a.g.position.z-h.z-7)-abs(b.g.position.z-h.z-7))[0];if(m){m.say=2.4;E.say(L.runs[0]);st.after(2.6,()=>{if(m.dead||step!==210||m.k===null)return;q.out.add(m.k);m.run=1;m.rt=0;m.ra=-PI/2+.5;const z=q.C.filter(z=>!z.dead&&z.cine&&!z.job).sort((a,b)=>hypot(a.g.position.x-m.g.position.x,a.g.position.z-m.g.position.z)-hypot(b.g.position.x-m.g.position.x,b.g.position.z-m.g.position.z))[0];if(z)st.after(.9,()=>{if(m.run)z.job={run:1,m,t:0};X.sfx('roar',.5,1.5,.1)});else m.run=0})}}
   if(w>-8&&!q.did.b1&&!q.alarm){q.did.b1=1;bell(7,1)}
   if(w>14&&!q.did.dn&&!S.talkOn&&!q.stop){q.did.dn=1;E.say(...L.down)}
   if(w>40&&!q.did.b2&&!q.alarm){q.did.b2=1;bell(8.5,1)}
   if(w>GATE-13&&q.phase===2&&!q.alarm){q.phase=3;q.t=0;q.G.want=0}}
  // ---- the roll: the line stands, they are asked one by one
  if(q.phase===3){q.stop=.3;q.t+=dt;const T=q.t;q.G.want=T>.6&&T<4.4;if(!q.did.g1&&T>.8){q.did.g1=1;X.sfx('roar',.4,.42,.1);E.say(...L.gate);X.thud(.6,34)}
   if(T>5.4){if(!q.did.g2){q.did.g2=1;X.hammerSnd('dull',.7);X.thud(.6,50)}q.stop=0;S.heavy=.36}if(T>5.4&&E.w>GATE-6.4||T>13){q.phase=4;q.t=0;E.say(L.you);X.sfx('roar',.4,.42,.1)}}
  if(q.phase===4){q.stop=.3;q.t+=dt;q.G.want=1;S.heavy=.5;const m=E.C[1]+GATE-4;if(h.z>m)h.z=m;if(q.t>14){q.t=0;E.say(L.you)}}
  if(q.phase===5){q.stop=.3;S.heavy=.4;const m=E.C[1]+GATE-4;if(h.z>m)h.z=m}
  if(q.phase===6){S.heavy=0;q.G.want=0;if(E.w>GATE+4.5)E.go(215)}
  if(q.phase>2&&q.phase<6&&w<GATE-24){q.phase=2;mend()}}
 function sayDead(){const q=Q;q.phase=5;E.say(L.dead);q.a=0;const [x,z]=[h.x,h.z];st.after(2.6,()=>{X.sfx('roar',.5,.36,.1);X.thud(.9,30);S.shake=.4;E.say(...L.heart);q.G.want=1});for(const t of[4,5.2,6.4])st.after(t,()=>{X.beep(46,.4,'sine',.22,.6)});st.after(7,()=>{X.flashAt(V(h.x,h.y+3,h.z),26,0xbfd4e6);X.sfx('breath',.5,.5,.1);E.bits(V(h.x,h.y+2.4,h.z),10,[0xb8b0a4,0x8a847a],3,.2)});st.after(11,()=>{X.hammerSnd('dull',.8);X.thud(.8,46);q.phase=6;E.goal('Войди в ворота',{now:1})})}

 // ================= 215: down under the low vault; the hall of Рогач
 const HALL=[0,20,25],rim2=(u,w)=>{let d=min(hypot(u,w+72)-6,seg(u,w,0,-72,2,-50,2.7),hypot(u,w+38)-11.5,seg(u,w,0,-38,-2.6,-4,2.8));d=min(d,hypot(u-HALL[0],w-HALL[1])-HALL[2]);if(Q&&Q.open)d=min(d,seg(u,w,0,42,3,66,3));return d+wob(u,w)*.75},rimAll=(u,w)=>min(rim2(u,w),seg(u,w,0,42,3,66,3)+wob(u,w)*.75);
 const lev=w=>-6*sm((w+70)/62)-4*sm((w-44)/24),big=w=>sm((w+9)/9)*(1-sm((w-43)/4)),flr=(u,w,d)=>lev(w)+1.2*(1-arch(-d/2.2))+.06*sin(u*1.3)*sin(w*1.1),rf=(u,w,d)=>{const b=big(w),v=sm((w+50)/5)*(1-sm((w+27)/5)),m=mix(mix(4.4,5.6,v),15,b);return lev(w)+1.2+(m-1.2)*arch(-d/mix(2.7,11,b))-max(0,sin(u*1.7+w*.9)*sin(w*1.5-u*.4))*.6*cl(-d/2)};
 function downStart(){Q={open:0,phase:0,t:0};E.space({rim:rimAll,floor:flr,roof:rf,bx:[-30,30],bz:[-82,72],step:.85,mat:hellRock(.27,{color:0xb09c96,crack:0xff3a10,amt:.8,scale:.34}),cols:[]});E.sp.rim=rim2;E.air({hemi:3.9,hc:[.62,.5,.5],hg:[.52,.28,.22],fog:[.05,.02,.016],near:9,far:62});
  const rk=hellRock(.38,{color:0x86766f,crack:0xff3a10,amt:.35,scale:.6}),cols=E.sp.cols;
  // teeth of the vault
  {const cone=new THREE.ConeGeometry(1,1,8,4),P=cone.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),k=(1+.2*sin(y*13+P.getX(i)*4))*(1.15-.3*y);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}cone.computeVertexNormals();const N=90,I=new THREE.InstancedMesh(cone,rk,N),o=new THREE.Object3D();let k=0;for(let i=0;i<1500&&k<N;i++){const u=28*sin(i*12.9898)*cos(i*.37),w=-6+72*sin(i*7.233+1.7),d=rimAll(u,w);if(d>-.4||d<-4&&w>-10)continue;const up=i%3!==0;if(!up&&(d<-1.1||w<-46||w>-30&&w<-6))continue;const s=(up?1.2:.9)*(1+1.1*abs(sin(i*3.1))),r=.26+.24*abs(cos(i*1.9)),y=up?rf(u,w,d)-s/2+.25:flr(u,w,d)+s/2-.2;if(up&&y-s/2-flr(u,w,d)<2.7)continue;o.position.set(E.C[0]+u,E.CY+y,E.C[1]+w);o.rotation.set(up?PI:0,i,0);o.scale.set(r,s,r);o.updateMatrix();I.setMatrixAt(k++,o.matrix);if(!up)cols.push([E.C[0]+u,E.C[1]+w,r*.8])}I.count=k;I.frustumCulled=false;I.castShadow=true;st.put(own(I))}
  // the pillars of the hall: whoever runs into one breaks it
  const pg=new THREE.CylinderGeometry(1.15,1.55,13,10,8);{const P=pg.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),a=atan2(P.getX(i),P.getZ(i)),k=1+.12*sin(a*3+y*.9)+.1*sin(y*2.1+a);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}pg.computeVertexNormals()}
  Q.pil=[[-11,12],[11,10],[-10,30],[11,31]].map(([u,w])=>{const p=E.at(u,w),m=st.put(own(solid(pg,rk)));m.position.set(p.x,p.y+6.2,p.z);const c=[p.x,p.z,1.45,z=>breakPil(c)];c.m=m;cols.push(c);return c});
  // the furrows of his hooves
  {const g=new THREE.PlaneGeometry(.5,15,2,24).rotateX(-PI/2),M=new THREE.MeshBasicMaterial({color:0x080505,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});for(const [u,w,a] of[[0,16,.25],[-3,22,-.9],[5,25,1.25],[2,10,1.9]])for(const s of[-.55,.55]){const m=new THREE.Mesh(g.clone(),M),P=m.geometry.attributes.position,c=E.at(u,w);for(let i=0;i<P.count;i++){const x=P.getX(i)+s+.12*sin(P.getZ(i)*1.7),z=P.getZ(i),X_=c.x+x*cos(a)+z*sin(a),Z_=c.z-x*sin(a)+z*cos(a);P.setXYZ(i,X_,H(X_,Z_)+.035,Z_)}m.frustumCulled=false;m.renderOrder=2;st.put(own(m))}}
  for(const [u,w,k] of[[-4.4,-70,.8],[7.5,-40,.7],[-21,14,1.3],[21,24,1.3],[4,43,.9]])torch(u,w,k);
  // the way on is shut by fallen stones
  Q.door=st.put(new THREE.Group());for(let i=0;i<8;i++){const b=solid(boulder(1.25+.35*(i%3),i+3,2),rk),p=E.at(.3+((i%3)-1)*2,46.5+.5*(i%2));b.position.set(p.x,p.y+.7+(i/3|0)*1.6,p.z);b.rotation.set(i,i*2,0);Q.door.add(b)}own(Q.door);
  E.notch(-2.9,-66.6,2.5,{cm:134,look:.05,lines:['прыгай им','НАВСТРЕЧУ'],ty:380,draw(L){L(60,150,90,130,110,150,130,130,160,150);L(120,260,120,330);L(120,280,150,230);L(120,330,100,366);L(120,330,142,362)},say:B.n1});E.notch(-.75,-16.4,-2.75,{cm:135,look:.02,lines:['он не умеет','поворачивать'],ty:404,draw(L){L(40,150,70,190,120,190,150,150);L(95,190,95,300);L(190,220,190,310);L(190,250,220,232);L(190,310,175,350);L(190,310,212,345);L(150,260,170,260);L(162,250,172,260,162,270)},say:B.n2});
  E.toMark();S.dist=5.2;E.goal('Спускайся',{now:1});if((S.hell.mark||0)>0)Q.phase=3}
 function torch(u,w,k){const p=E.at(u,w),b=solid(new THREE.CylinderGeometry(.32,.18,.7,8,1,true),std(0x1c1817,{metalness:.6,roughness:.6,side:2}));b.position.set(p.x,p.y+.35,p.z);st.put(own(b));E.fire(p.x,p.z,k,p.y+.6);E.sp.cols.push([p.x,p.z,.45])}
 function breakPil(c){c.off=1;c.m.visible=false;const y=H(c[0],c[1]);X.sfx('cannon',.9,.6,.1);X.thud(1,26);S.shake=1;for(let i=0;i<4;i++)E.dust(c[0],c[1],10,1.2+i*.8,0x6a5a54,1.6);E.bits(V(c[0],y+3,c[1]),34,[0x8a7a72,0x5a4c48,0x3a302e],8,.5)}
 function openDoor(){Q.open=1;Q.door.visible=false;const p=E.at(.3,46);X.sfx('cannon',.8,.6,.1);X.thud(1,30);S.shake=.8;E.dust(p.x,p.z,26,2.6,0x6a5a54,1.6)}
 function downTick(dt){const q=Q,w=E.w;q.t+=dt;
  if(q.phase===0&&w>-52){q.phase=1;E.say(B.few);X.sfx('wraith',.4,1.8,.1);E.flock.call({n:3,m:3,r:5.6,y:2.7,w:.9,every:2.1,k:.05,at:()=>{const p=E.at(rnd(-4,4),-34);return[p.x,p.z,p.y+3.4]}});E.goal('Прыгай навстречу летунам и бей',{now:1})}
  if(q.phase===1&&E.flock.n===0){q.phase=2;E.goal('Спускайся',{now:1})}
  if(q.phase<3&&w>-10){q.phase=3}
  if(q.phase===3&&w>-1){q.phase=4;const p=E.at(0,30);q.z=E.demons.add('rogach',p.x,p.z,{cd:2.6});q.z.g.rotation.y=PI;X.sfx('roar',.9,.6,.05);S.shake=.6;E.say(B.rog);E.goal('Одолей Рогача',{now:1})}
  if(q.phase===4&&q.z.dead){q.phase=5;S.hell.rog=1;X.save();st.after(1.6,()=>E.say(...B.end));st.after(3.4,()=>{openDoor();E.goal('Иди глубже',{now:1})})}
  // while he fights nobody leaves the hall
  if(q.phase===4&&w<-3)h.z=E.C[1]-3;
  if(q.phase===5&&w>61)E.go(220)}
 return{from:200,to:220,
  start(n){step=n;st.black(1,0);if(n<215)E.load(['counter'],()=>shoreStart());else E.load(['rogach'],()=>downStart())},
  tick(dt){if(!Q)return;step<215?shoreTick(dt):downTick(dt)},
  end(){if(Q&&Q.men){for(const m of Q.men){E.scene.remove(m.g);m.own.forEach(o=>o.dispose());const l=A.list(),i=l.indexOf(m);if(i>=0)l.splice(i,1)}}Q=null;S.heavy=0},
  fell(){if(!Q)return;if(step<215){calm(0);for(const z of Q.C)z.job=null;Q.phase=1;Q.did.row=0;Q.stop=0;Q.bell=0;const w=E.w;if(w<-8)Q.did.b1=0;Q.did.b2=0;mend()}else if(Q.z&&Q.z.dead===0)0},
  direct:()=>step<215?'Иди шагом на своём месте. Услышал колокол, замри. Заметили, встань в строй и не двигайся.':E.flock.n?'Прыгни прямо на летуна и ударь в прыжке.':null,
  near(add){if(!Q)return;if(step<215&&Q.phase===4)add(h.x,h.z,1,L.ask,sayDead)},
  q(){if(!Q)return'';if(step<215)return Q.phase<1?'<b>Темнота</b><span></span>':Q.alarm?'<b>Встань в строй и замри</b><span>Счётчики слышат шаги и удары</span>':Q.bell>0?'<b>Замри, пока строй стоит</b><span></span>':Q.phase<2?(Q.did.goal||Q.did.row?'<b>Встань на пустое место в строю</b><span>Шагом. Бежать нельзя</span>':'<b>Найди Лив</b><span></span>'):Q.phase<4?'<b>Дойди в строю до ворот. Не бей никого</b><span>Держись на своём месте, иди шагом</span>':Q.phase===4?'<b>Ответь Перечню</b><span></span>':Q.phase===6?'<b>Войди в ворота</b><span></span>':'<b>Перечень ищет сердце</b><span></span>';
   return Q.phase===1?`<b>Прыгай навстречу летунам и бей</b><span>Осталось: ${E.flock.n}</span>`:Q.phase===4?'<b>Одолей Рогача</b><span>Он не умеет поворачивать</span>':'<b>Спускайся глубже</b><span></span>'},
  at(){if(!Q)return null;const g=(u,w)=>[E.C[0]+u,E.C[1]+w];if(step<215){if(Q.phase===1&&(Q.did.goal||Q.did.row)&&E.u>14)return g(px(-50)+1,-50);return null}return Q.phase===4&&Q.z?[Q.z.g.position.x,Q.z.g.position.z]:Q.phase===5?g(3,64):Q.phase===1?null:g(0,Q.phase<1?-40:0)},
  hard:false,get Q(){return Q}}}
