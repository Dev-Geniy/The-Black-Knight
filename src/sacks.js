// ===== the two training dummies of the yard: sackcloth full of sand. A blade opens them, a bullet makes a hole, a fist beats the dust out;
// the sand runs from the wounds, lies down in a heap, the body grows thin, and when nobody hits it any more it is filled again
import * as THREE from 'three';import {thru} from './thru.js';
import {Kit,B,C,SP,K,T,CP,H,planar,weaveTex,weaveN,woodTex,metalTex,metalN,M,mesh,yard} from './world.js';
const {sin,cos,min,max,hypot,random,PI,abs}=Math,rnd=(a,b)=>a+random()*(b-a),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wrap=a=>Math.atan2(sin(a),cos(a));
// where they stand; the first one teaches the first blow
export const SACKS=[{x:16.7,z:18.3,ry:-2.2},{x:18.5,z:16.9,ry:-2.5}];
const N=460,BODY=[[.62,.27],[.95,.31],[1.28,.29],[1.72,.2]];
export function makeSacks(X){const {fx,puff,FX}=X,root=new THREE.Group();yard.add(root);
 const cloth=thru(M(0xffffff,{vertexColors:true,map:weaveTex,normalMap:weaveN,roughness:.97,envMapIntensity:.25})),wood=thru(M(0xffffff,{vertexColors:true,map:woodTex,roughness:.85,envMapIntensity:.3})),iron=thru(M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughness:.5,metalness:.8})),sandM=M(0xc9a566,{roughness:1,envMapIntensity:.15}),dark=M(0x1c130b,{roughness:1});
 const list=SACKS.map((p,i)=>{const g=new THREE.Group(),body=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.ry;root.add(g);g.add(body);
  // the post stays, everything on it sways
  const w=new Kit();w.a(C(.5,.56,.1,10),0x7a5838,[0,.05,0]).a(C(.075,.095,.66,8),0x6a4a2e,[0,.36,0]);for(let j=0;j<4;j++)w.a(B(.09,.5,.07),0x5c3f27,[sin(j*H)*.22,.24,cos(j*H)*.22],[cos(j*H)*-.62,0,sin(j*H)*.62]);mesh(planar(w.geo(),.9),wood,0,0,0,g);
  const s=new Kit(),k=new Kit(),m=new Kit(),lt=(q,n=22)=>new THREE.LatheGeometry(q.map(a=>new THREE.Vector2(...a)),n),c0=i?0x9a7a4e:0xb8935c,c1=i?0x82653f:0xa07c4a;
  // the torso is a tied sack, creased where the ropes hold it
  const tg=lt([[.02,0],[.2,.02],[.285,.12],[.3,.26],[.262,.36],[.27,.4],[.315,.54],[.31,.7],[.25,.84],[.12,.92],[.07,.96]],26);{const a=tg.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j),y=a.getY(j),z=a.getZ(j),t=Math.atan2(x,z),f=1+.035*sin(t*7+y*9)+.03*sin(t*3+i*2);a.setXYZ(j,x*f,y,z*f*.86)}tg.computeVertexNormals()}
  s.a(tg,c0,[0,.5,0]).a(SP(.19,16,12),c1,[0,1.69,0],[0,0,0],[1,1.12,.95]).a(C(.1,.13,.12,12),c1,[0,1.48,0]);
  for(const q of[-1,1])s.a(CP(.095,.42),c1,[q*.46,1.32,0],[0,0,q*(H-.12)]).a(SP(.1,10,8),c0,[q*.78,1.28,0]);
  k.a(B(1.75,.075,.075),0x6a4a2e,[0,1.33,0],[0,0,0]);
  for(const [y,r] of[[.86,.275],[.9,.272],[1.47,.12]])m.a(T(r,.016,6,26),0x4a3620,[0,y,0],[H,0,0],[1,.88,1]);for(const q of[-1,1])m.a(T(.1,.013,5,16),0x4a3620,[q*.66,1.29,0],[0,H,0]);
  // the seam with thick stitches, a patch, eyes of thread
  for(let j=0;j<9;j++)m.a(B(.07,.012,.012),0x2a1c10,[.1+.012*sin(j),.62+j*.085,.262-.05*abs(j-4)/4],[0,.2,j%2?.5:-.5]);for(const q of[-1,1])for(const a of[-.78,.78])m.a(B(.07,.014,.012),0x1c120a,[q*.07,1.72,.182],[0,q*.35,a]);
  s.a(B(.16,.15,.02),i?0xb99a68:0x7a5c36,[-.14,1.08,.27],[-.05,-.4,.12]);
  if(i){// the second one is dressed as an enemy: an old helmet and a shield
   m.a(new THREE.SphereGeometry(.222,18,9,0,6.3,0,1.75),0x6a707c,[0,1.75,0],[-.08,0,0],[1,1.05,1]).a(T(.224,.018,6,26),0x8a7040,[0,1.71,0],[H-.08,0,0]).a(B(.04,.2,.03),0x7a808c,[0,1.66,.215]).a(K(.035,.16,6),0x8a7040,[0,2.02,0]);
   k.a(C(.33,.33,.045,22),0x6a2020,[-.74,1.16,.13],[H,0,.12]);m.a(T(.33,.022,6,30),0x7c8290,[-.74,1.16,.13],[0,0,0]).a(SP(.075,12,8),0x9aa0ac,[-.74,1.16,.165],[0,0,0],[1,1,.6]);
  }else{// the first carries a painted target
   for(const [r,c] of[[.2,0xa02424],[.125,0xd8c8a0],[.055,0xa02424]])s.a(new THREE.TorusGeometry(r,.02,4,26),c,[0,1.06,.262-.02],[-.02,0,0],[1,1,.6]);
  }
  mesh(planar(s.geo(),1.7),cloth,0,0,0,body);mesh(planar(k.geo(),.9),wood,0,0,0,body);mesh(planar(m.geo(),1),iron,0,0,0,body);
  const pg=new THREE.CircleGeometry(1,40,0,6.2832);{/* a heap: rounded on top, thin at the edge, no two alike */const R0=new THREE.RingGeometry(.001,1,40,9);R0.rotateX(-Math.PI/2);const a=R0.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j),z=a.getZ(j),q=Math.hypot(x,z),t=Math.atan2(x,z),f=1+.09*sin(t*3+i*2)+.05*sin(t*7+i);a.setXYZ(j,x*f,.42*Math.pow(max(0,1-q*q),1.35)*(1+.07*sin(x*9+i)*sin(z*8)*q*2),z*f)}R0.computeVertexNormals();pg.copy(R0)}
  const pile=mesh(pg,sandM,.06,.0,.26,g);pile.visible=false;pile.castShadow=false;
  const holes=[...Array(7)].map(()=>{const h=mesh(new THREE.CircleGeometry(1,12),dark,0,0,0,body);h.visible=false;h.castShadow=false;return{o:h,t:0,p:V(),d:V(),r:1}});
  return{i,p,g,body,pile,holes,hn:0,ax:0,az:0,vx:0,vz:0,fill:1,sand:0,rest:99,spin:0}});
 // ---- the grains
 const G=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.017),sandM,N),P=new Float32Array(N*7),mt=new THREE.Matrix4(),qt=new THREE.Quaternion(),e=new THREE.Euler(),sv=V(),pv=V();G.frustumCulled=false;G.castShadow=false;G.count=0;root.add(G);let head=0,live=0;
 const grain=(x,y,z,a,b,c,s=1)=>{const o=head*7;head=(head+1)%N;P.set([x,y,z,a,b,c,s],o);live=2.5};
 const out=(s,h,n,v)=>{h.o.getWorldPosition(pv);const a=s.g.rotation.y,x=h.d.x*cos(a)+h.d.z*sin(a),z=-h.d.x*sin(a)+h.d.z*cos(a);for(let i=0;i<n;i++)grain(pv.x+rnd(-.02,.02),pv.y+rnd(-.02,.02),pv.z+rnd(-.02,.02),x*v*rnd(.4,1.2)+rnd(-.25,.25),h.d.y*v+rnd(-.1,.5),z*v*rnd(.4,1.2)+rnd(-.25,.25),rnd(.7,1.35))};
 // at: a place in the world, d: where the blow goes, pw: how heavy it is
 function hit(s,at,d,pw,kind){const a=s.g.rotation.y,L=at.clone().sub(s.g.position),l=V(L.x*cos(a)-L.z*sin(a),0,L.x*sin(a)+L.z*cos(a)),y=min(1.8,max(.62,at.y));let i=0;while(i<2&&BODY[i+1][0]<y)i++;const k=(y-BODY[i][0])/(BODY[i+1][0]-BODY[i][0]),R=BODY[i][1]+(BODY[i+1][1]-BODY[i][1])*k,q=hypot(l.x,l.z)||1,nx=l.x/q,nz=l.z/q;
  const h=s.holes[s.hn=(s.hn+1)%s.holes.length];h.p.set(nx*R*1.01,y,nz*R*.89);h.d.set(nx,.05,nz);h.o.position.copy(h.p);h.o.rotation.set(0,Math.atan2(nx,nz),kind==='cut'?rnd(-.9,.9):0);kind==='cut'?h.o.scale.set(.15,.016,1):kind==='gun'?h.o.scale.set(.021,.021,1):h.o.scale.set(.05,.012,1);h.o.visible=true;h.t=kind==='cut'?3.4:kind==='gun'?2.6:1.5;h.r=kind==='cut'?2.2:kind==='gun'?1:1.3;
  s.body.updateMatrixWorld(true);out(s,h,kind==='cut'?44:kind==='gun'?12:30,kind==='gun'?1.6:2.4);if(kind==='gun'){h.d.x*=-1;h.d.z*=-1;h.o.position.x*=-1;h.o.position.z*=-1;h.o.updateMatrixWorld();out(s,h,10,3);h.d.x*=-1;h.d.z*=-1;h.o.position.copy(h.p)}
  // it is pushed away from the blow and swings back
  const dx=d.x*cos(a)-d.z*sin(a),dz=d.x*sin(a)+d.z*cos(a);s.vx+=dz*pw*3.4;s.vz-=dx*pw*3.4;s.spin+=rnd(-1,1)*pw;s.rest=0;s.fill=max(.3,s.fill-.018*pw);
  for(let j=0;j<(kind==='gun'?2:5);j++)fx.push({o:puff(at.clone().add(V(rnd(-.1,.1),rnd(-.1,.1),rnd(-.1,.1))),j%2?0xc8a868:0xa88a58,rnd(.2,.42),.5),t:rnd(.35,.7),s:1.6,mat:1,v:V(-d.x*rnd(0,1.4)+rnd(-.5,.5),rnd(.1,.9),-d.z*rnd(0,1.4)+rnd(-.5,.5))});X.sound(kind,pw)}
 const top=(s,y)=>V(s.p.x,y,s.p.z);
 return{list,
  sword(h,f,reach,all,v,pw,n){let c=0;for(const s of list){const dx=s.p.x-h.x,dz=s.p.z-h.z,d=hypot(dx,dz);if(d>reach+.35||abs(h.y)>1.2||!all&&d>.9&&abs(wrap(Math.atan2(dx,dz)-f))>1.2)continue;c++;const sd=v?v[0]:0,D=V(sin(f)*.55+cos(f)*sd*.8,0,cos(f)*.55-sin(f)*sd*.8).normalize(),w=V(-dx/d,0,-dz/d);for(let i=0;i<2;i++)hit(s,top(s,rnd(.8,1.35)).addScaledVector(w,.3).addScaledVector(D,-.1+.2*i),D,pw*.6,'cut');X.told(top(s,2.15),n)}return c},
  // a bullet: how far it flies before it meets one of them
  ray(o,d,far){let b=null;for(const s of list)for(const [y,r] of[[.8,.29],[1.12,.3],[1.4,.24],[1.72,.2]]){const x=s.p.x-o.x,q=y-o.y,z=s.p.z-o.z,t=x*d.x+q*d.y+z*d.z;if(t<0||t>far)continue;if(x*x+q*q+z*z-t*t<r*r){far=t-r*.8;b={s,t:far}}}return b},
  shot(b,o,d,n,pw=1){hit(b.s,o.clone().addScaledVector(d,b.t),d,.55*pw,'gun');if(n)X.told(top(b.s,2.15),n)},
  fist(h,f,pw,n){for(const s of list){const dx=s.p.x-h.x,dz=s.p.z-h.z,d=hypot(dx,dz);if(d>1.95||abs(h.y)>1.2||abs(wrap(Math.atan2(dx,dz)-f))>.95)continue;const D=V(dx/d,0,dz/d);hit(s,top(s,rnd(1,1.65)).addScaledVector(D,-.28),D,pw,'fist');X.told(top(s,2.15),n);return true}return false},
  boom(p,r,n){for(const s of list){const dx=s.p.x-p.x,dz=s.p.z-p.z,d=hypot(dx,dz)||1;if(d>r+.3)continue;const D=V(dx/d,0,dz/d);for(let i=0;i<4;i++)hit(s,top(s,rnd(.7,1.7)).addScaledVector(D,-.28).add(V(rnd(-.15,.15),0,rnd(-.15,.15))),D,1-.4*d/r,'cut');n&&X.told(top(s,2.15),n)}},
  reset(){for(const s of list){s.fill=1;s.sand=0;s.ax=s.az=s.vx=s.vz=0;for(const h of s.holes){h.t=0;h.o.visible=false}}live=0;G.count=0},
  step(dt){for(const s of list){s.rest+=dt;if(s.rest>30&&!s.sand&&s.fill>=1)continue;const S0=58,D0=3.6;s.vx+=(-S0*s.ax-D0*s.vx)*dt;s.vz+=(-S0*s.az-D0*s.vz)*dt;s.ax=max(-.55,min(.55,s.ax+s.vx*dt));s.az=max(-.55,min(.55,s.az+s.vz*dt));s.spin*=Math.exp(-dt*3);s.body.rotation.set(s.ax,s.spin*.12*sin(s.rest*9),s.az);
    // while a wound is open the sand runs, the pressure falls
    for(const h of s.holes)if(h.t>0){h.t-=dt;const n=h.r*min(1,h.t)*dt*42*s.fill;let c=Math.floor(n)+(random()<n%1?1:0);if(c)out(s,h,c,.55);s.fill=max(.3,s.fill-dt*.011*h.r);s.sand=min(1,s.sand+dt*.028*h.r);if(h.t<=0)h.o.visible=false}
    if(s.rest>7){s.fill=min(1,s.fill+dt*.09);s.sand=max(0,s.sand-dt*.085)}const f=.62+.38*s.fill;s.body.scale.set(f,.86+.14*s.fill,f);s.pile.visible=s.sand>.01;if(s.pile.visible){const q=Math.sqrt(s.sand);s.pile.scale.set(.25+.62*q,.12+.88*q,.25+.55*q)}}
   if(live>0){live-=dt;let n=0;for(let i=0;i<N;i++){const o=i*7;if(P[o+6]<=0)continue;P[o+4]-=9.4*dt;P[o]+=P[o+3]*dt;P[o+1]+=P[o+4]*dt;P[o+2]+=P[o+5]*dt;if(P[o+1]<.02){P[o+6]=0;continue}qt.setFromEuler(e.set(i,P[o+1]*9,0));sv.setScalar(P[o+6]);mt.compose(pv.set(P[o],P[o+1],P[o+2]),qt,sv);G.setMatrixAt(n++,mt)}G.count=n;G.instanceMatrix.needsUpdate=true}else if(G.count)G.count=0}}}
