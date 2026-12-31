// ===== who stands on the Арена: the king himself, a guard of his, his sister with two blades, the queen with a revolver.
// The rules (duel.js) and the control skeleton of the king (kinganim.js) are common to all. The guard and the sister answer the movements of that skeleton with bodies of their own, the queen moves by herself (olga.js).
import * as THREE from 'three';
import {makeShade} from './possess.js';
import {LADY} from './lady.js';
import {makeGunner} from './olga.js';
import {QPOSE,QST,SC} from './consort.js';
import {CAPE,TAB,paintCrest,crestMap} from './crest.js';
const {sin,cos,atan2,hypot,PI,min,max,abs,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),wrap=a=>atan2(sin(a),cos(a));
const UP=V(0,1,0),M4=new THREE.Matrix4();
// ---- the mark of the fighter on his own clothes, not on a cloth of the king: a round plate of dark leather with the crest painted on it.
// spots: [x,y,z,ry,size] in the frame of the bone it rides on (z looks forward); one plate for every spot
// ---- Liv carries her mark as a tattoo in black ink over the whole bare thigh (the right one: the left wears the net of straps).
// A curved patch rides the thigh, from the hip to above the knee, on its outer front side
// The ink lies on her skin itself: the triangles of the thigh are taken out of her own body, a hair above it, and bound to the same bones,
// so the mark bends, stretches and turns with the leg in every move. The picture is wrapped round the thigh from the hip to above the knee
function tattoo(){const m=new THREE.MeshStandardMaterial({color:0x0b0a0a,roughness:.58,metalness:0,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});let o=null,O_=null,crest='';
 function build(O){const base=O.meshes&&O.meshes[0];if(!base||!base.skeleton)return;const G=base.geometry,P=G.attributes.position,N=G.attributes.normal,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,ix=G.index.array,B=LADY.B,J=LADY.J,tb=B.thR,hip=J[tb],knee=J[B.shR];if(!hip||!knee||!P||!SI)return;
  const ax=V().subVectors(knee,hip),len=ax.length();ax.normalize();const out=V(-1,0,.5);out.addScaledVector(ax,-out.dot(ax)).normalize();const side=V().crossVectors(ax,out),r=V(),v=V(),w=(i)=>{let s_=0;for(let k=0;k<4;k++)if(SI.getComponent(i,k)===tb)s_+=SW.getComponent(i,k);return s_};
  const ok=new Map(),uv=i=>{if(ok.has(i))return ok.get(i);v.fromBufferAttribute(P,i);r.subVectors(v,hip);const t=r.dot(ax)/len;r.addScaledVector(ax,-r.dot(ax)*len/len);const a=Math.atan2(r.dot(side),r.dot(out)),res=w(i)>.45&&t>-.02&&t<1.02&&Math.abs(a)<1.35?[.5+a/2.3,1-(t-.1)/.74]:null;ok.set(i,res);return res};
  const pos=[],nor=[],uvs=[],si=[],sw=[];for(let k=0;k<ix.length;k+=3){const a=ix[k],b=ix[k+1],c=ix[k+2],A=uv(a),Bq=uv(b),C=uv(c);if(!A||!Bq||!C)continue;for(const [i,U] of[[a,A],[b,Bq],[c,C]]){v.fromBufferAttribute(P,i);r.fromBufferAttribute(N,i);v.addScaledVector(r,.0016);pos.push(v.x,v.y,v.z);nor.push(r.x,r.y,r.z);uvs.push(U[0],U[1]);for(let q=0;q<4;q++){si.push(SI.getComponent(i,q));sw.push(SW.getComponent(i,q))}}}
  if(!pos.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
  o=new THREE.SkinnedMesh(g,m);o.frustumCulled=false;o.renderOrder=2;o.bind(base.skeleton,base.bindMatrix);base.parent.add(o);O_=O;o.visible=!!crest}
 return{get o(){return o},set(L){crest=L.crest||'';m.alphaMap=crest?crestMap(crest):null;m.needsUpdate=true;if(o)o.visible=!!crest},
  // called every frame: the first time her body is ready the ink is laid on it; after that the bones carry it
  on(O){if(!o||O_!==O)build(O)}}}
function badges(spots,gold){const F=new THREE.Group(),plate=gold?new THREE.MeshStandardMaterial({color:0xb08a3a,roughness:.32,metalness:.95,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({color:0x17120e,roughness:.7,metalness:.25,side:THREE.DoubleSide}),rim=new THREE.MeshStandardMaterial({color:0x9a7a3a,roughness:.35,metalness:.85}),
  paint=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55,metalness:.3,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
 for(const [x,y,z,ry,r] of spots){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;const a=new THREE.Mesh(new THREE.CircleGeometry(r,24),plate),b=new THREE.Mesh(new THREE.TorusGeometry(r,r*.09,5,24),rim),c=new THREE.Mesh(new THREE.PlaneGeometry(r*1.5,r*1.5),paint);c.position.z=.003;b.position.z=.002;for(const o of[a,b,c]){o.frustumCulled=false;g.add(o)}F.add(g)}
 if(gold){/* a pendant: a ring to hang it by and a thin chain up to the neck */const b=new THREE.Mesh(new THREE.TorusGeometry(.009,.0022,5,12),rim),c=new THREE.Mesh(new THREE.CylinderGeometry(.0014,.0014,.13,4),rim);const [x,y,z]=spots[0],r=spots[0][4];b.position.set(x,y+r+.008,z);c.position.set(x,y+r+.07,z-.012);c.rotation.x=-.2;for(const o of[b,c]){o.frustumCulled=false;F.add(o)}}
 return{g:F,set(L){paint.color.set(gold?0xffe6a0:L.hex||0xd8b060);paint.metalness=gold?1:.3;paint.roughness=gold?.25:.55;paint.alphaMap=L.crest?crestMap(L.crest):null;paint.opacity=L.crest?1:0;paint.needsUpdate=true},on(P,Q){F.position.copy(P);F.quaternion.copy(Q)}}}
// the queen has no blade to hide behind: she covers herself with the arms
QPOSE.ward=[[.075,.085,.255,-.55,.83,.08,-.42,-.10,.90,.85,-.60,-.10],[.090,.040,.300,-.40,.90,.10,-.42,-.10,.90,.85,-.60,-.10]];QST.ward={h:.1,y:.1,t:-.05,l:-.05,k:0,f:[[.10,-.12,.30,0],[.07,.12,.08,0]]};

// ---- the blade of the guard: a long curved one, and a small one to throw
function blade(L,w,bend=.05){const n=14,p=[],ix=[];for(let i=0;i<=n;i++){const k=i/n,y=.12+L*k,z=bend*k*k,h=w*(1-.15*k)*(k>.9?max(.02,(1-k)/.1):1);p.push(-.0055*(1-.4*k),y,z-h*.5, .0055*(1-.4*k),y,z-h*.5, 0,y,z+h*.5)}for(let i=0;i<n;i++)for(const [a,b] of[[0,1],[1,2],[2,0]])ix.push(i*3+a,i*3+b,i*3+a+3,i*3+b,i*3+b+3,i*3+a+3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g.toNonIndexed()}
const STEEL=()=>new THREE.MeshStandardMaterial({color:0xaeb6c6,metalness:.92,roughness:.24,side:THREE.DoubleSide,envMapIntensity:1.5}),DARK=()=>new THREE.MeshStandardMaterial({color:0x1b1a20,metalness:.3,roughness:.7});
function katana(){const g=new THREE.Group(),a=(G,m,y=0)=>{G.computeVertexNormals&&G.computeVertexNormals();const o=new THREE.Mesh(G,m);o.position.y=y;o.castShadow=true;o.frustumCulled=false;g.add(o);return o},d=DARK();a(blade(.86,.032,-.07),STEEL());a(new THREE.CylinderGeometry(.014,.016,.27,8),d,-.02);a(new THREE.CylinderGeometry(.040,.040,.008,14),new THREE.MeshStandardMaterial({color:0x8a6a30,metalness:.85,roughness:.4}),.118);return g}
export function knife(){const g=new THREE.Group(),b=new THREE.Mesh(blade(.26,.034,0),STEEL()),h=new THREE.Mesh(new THREE.CylinderGeometry(.010,.012,.12,6),DARK());b.geometry.computeVertexNormals();h.position.y=.06;g.add(b,h);const o=new THREE.Group();g.rotation.x=PI/2;o.add(g);return o}

// ---- the guard: his bones are laid where the armour has its own
function makeGuard(X,m){const k=m.k,crowd=X.crowd(),a=V(),b=V(),c=V(),d=V(),f=V(),kb=QT(),kh=QT(),qa=QT(),qb=QT(),q4=[0,0,0,1],t0=[0,0,0,1],KSH=V(0,1.625,-.005),SH=V(0,1.505,-.01),BS=.80;const sw=katana(),kit=[k.armL,k.armR],leg=[k.legL,k.legR],qe_=q=>[q.x,q.y,q.z,q.w];m.g.add(sw);sw.visible=false;
 const put=(o,v)=>{o[0]=v.x;o[1]=v.y;o[2]=v.z},la=(o,z,y)=>{// z along the first, y leaning to the second
  c.copy(z).normalize();d.crossVectors(y,c).normalize();f.crossVectors(c,d);qb.setFromRotationMatrix(M4.makeBasis(d,f,c));o[0]=qb.x;o[1]=qb.y;o[2]=qb.z;o[3]=qb.w;return o};
 const rig=L=>{const {Q,P,J,B,SIDE,place,bend,reach,nl,cp,qm}=L,Z=(q,o)=>{o[0]=q.x;o[1]=q.y;o[2]=q.z;o[3]=q.w};k.body.updateMatrix();k.hips.updateMatrix();kb.copy(k.body.quaternion);kh.copy(k.hips.quaternion);
  a.set(...J[B.hips]).applyQuaternion(kh).add(k.hips.position);put(P[B.hips],a);Z(kh,Q[B.hips]);qa.copy(kh).slerp(kb,.5);Z(qa,Q[B.spine]);place(B.spine);Z(kb,Q[B.chest]);place(B.chest);
  qa.identity().slerp(k.head.quaternion,.45);qb.copy(kb).multiply(qa);Z(qb,Q[B.neck]);place(B.neck);qb.copy(kb).multiply(k.head.quaternion);Z(qb,Q[B.head]);place(B.head);
  // the legs stand where the king's stand
  SIDE.forEach((e,i)=>{const l=leg[i];place(e.th);a.copy(l.position).applyQuaternion(kh).add(k.hips.position);qa.copy(kh).multiply(l.quaternion);b.copy(l.joint.position).applyQuaternion(qa).add(a);qa.multiply(l.joint.quaternion);c.copy(l.foot.position).applyQuaternion(qa).add(b);const fx=c.x,fy=c.y,fz=c.z;qa.multiply(l.foot.quaternion);b.addScaledVector(a.add(c),-.5);if(b.lengthSq()<1e-4)b.set(0,0,1);b.normalize();b.z+=.25;reach(e.th,e.sh,e.ft,e.th0,e.sh0,e.l1,e.l2,fx,fy,fz,b.x,b.y,b.z);Z(qa,Q[e.ft]);place(e.toe);qb.copy(qa).multiply(l.toe.quaternion);Z(qb,Q[e.toe]);
   nl(Q[e.kc],Q[e.th],Q[e.sh],.45);cp(P[e.kc].length>3?q4:q4,q4);P[e.kc][0]=P[e.sh][0];P[e.kc][1]=P[e.sh][1];P[e.kc][2]=P[e.sh][2];nl(Q[e.tas],Q[B.hips],Q[e.th],.46);place(e.tas)});
  // the hands go to the hilt; the arms are shorter than those of the armour
  const bd=a.set(0,1,0).applyQuaternion(k.sword.quaternion).applyQuaternion(kb).clone(),C=P[B.chest],cj=J[B.chest];
  SIDE.forEach((e,i)=>{const A=kit[i],s=e.q;bend(e.cla,0,0,s*.03);place(e.ua);a.copy(A.palm).applyQuaternion(A.hand.quaternion).add(A.hand.position).applyQuaternion(A.joint.quaternion).add(A.joint.position).applyQuaternion(A.quaternion).add(A.position);// in the space of the trunk
   a.sub(KSH).multiplyScalar(BS).add(SH);a.x-=cj[0];a.y-=cj[1];a.z-=cj[2];a.applyQuaternion(kb);const px=C[0]+a.x,py=C[1]+a.y,pz=C[2]+a.z;const u=P[e.ua];b.set(px-u[0],py-u[1],pz-u[2]).normalize();const x=px-b.x*.075,y=py-b.y*.075,z=pz-b.z*.075;
   d0.copy(d.set(s*.75,-.62,-.5).applyQuaternion(kb));reach(e.ua,e.fa,e.ha,e.ua0,e.fa0,e.a1,e.a2,x,y,z,d.x,d.y,d.z);const w=P[e.fa],h=P[e.ha];b.set(h[0]-w[0],h[1]-w[1],h[2]-w[2]).normalize();const holds=k.sword.visible&&!m.f.hk&&(i||m.rig.st.l>.5);if(holds){// the fingers go round, the thumb looks to the blade
     const g=b.clone().addScaledVector(bd,-b.dot(bd));if(g.lengthSq()<.02)g.set(0,0,1).applyQuaternion(kb);la(t0,g,bd)}else{g_.set(0,1,0).applyQuaternion(kb).addScaledVector(b,-b.y);if(g_.lengthSq()<.02)g_.set(0,0,1);la(t0,b,g_)}qm(Q[e.ha],t0,e.ha0);if(holds){/* now that the hand is turned, the hilt goes into the palm and not to the wrist */L.rv(q4,Q[e.ha],...L.PALM[i]);const m0=Q[e.ha].slice(),qx=q4[0],qy=q4[1],qz=q4[2];reach(e.ua,e.fa,e.ha,e.ua0,e.fa0,e.a1,e.a2,px-qx,py-qy,pz-qz,d0.x,d0.y,d0.z);cp(Q[e.ha],m0)}L.fingers(e,...(holds?L.FIST:[.62,.75,.45]));
   nl(Q[e.pau],Q[e.cla],Q[e.ua],.42);place(e.pau);nl(Q[e.pa2],Q[e.cla],Q[e.ua],.72);place(e.pa2);if(i){sw.visible=k.sword.visible&&!m.f.hk;L.rv(q4,Q[e.ha],...L.PALM[i]);sw.position.set(h[0]+q4[0],h[1]+q4[1],h[2]+q4[2]).addScaledVector(bd,-.05);sw.quaternion.copy(kb).multiply(k.sword.quaternion)}});
  bend(B.kat,0,0,0);for(const n of['sc1','sc2','sd1','sd2'])bend(B[n],0,0,0);cp(Q[B.gun],Q[B.chest])},g_=V(),d0=V();
 const o={rig,no:['gun','sc1','sc2','sd1','sd2'],tint:[1,1,1],glow:1};
 return{sw,tint(c){const q=new THREE.Color(c);o.tint=[.72+q.r*.35,.72+q.g*.35,.72+q.b*.35]},draw(){if(!m.g.visible){sw.visible=false;return}const p=m.g.position;crowd.put(p.x,p.y+k.g.position.y*1.2,p.z,m.g.rotation.y+k.g.rotation.y,0,0,false,0,1.2,0,0,m,o)}}}

// X: scene, army (the warriors of the castle), puff(p,color,size,alpha,add), later(o,T,f), sfx, foley, look(): what the queen wears
export function makeFighters(X){let crowd=null;const CR=()=>crowd=crowd||X.army.twin(X.scene,2),v=V(),w=V();
 const smoke=(p,n,c=0x2a2630)=>{for(let i=0;i<n;i++){const a=random()*6.28,r=random()*.45,o=X.puff(V(p.x+sin(a)*r,.2+random()*1.7,p.z+cos(a)*r),i%4?c:0x6a5a80,.3+random()*.5,.6),s=.4+random();X.later(o,.35+random()*.35,(k,dt)=>{o.position.y+=dt*s;o.scale.addScalar(dt*.9);o.material.opacity=.6*(1-k)})}};
 // the armour is worn by nobody: only its cloth is left, or nothing
 const bare=(k,cloth)=>{k.mesh.visible=k.fingers.visible=k.head.visible=false;k.cape.visible=k.hips.visible=cloth;if(k.links)k.links.mesh.visible=false},full=k=>{k.mesh.visible=k.fingers.visible=k.head.visible=k.cape.visible=k.hips.visible=true};
 // who he is from now on. L: {crest: the path of his mark or '', hex: the colour, color}
 function dress(m,kind,L){const k=m.k;if(m.kind==='liv'&&kind!=='liv')m.she.set(false);if(m.kind==='olga'&&kind!=='olga')m.gun.show(false);if(m.twin)for(const G of m.twin)G.show(false);if(m.guard)m.guard.sw.visible=false;m.kind=kind;m.g.visible=true;m.was='';full(k);
  if(kind==='guard'){m.guard=m.guard||makeGuard({crowd:CR},m);m.guard.tint(L.hex);/* the guard wears no cloth of the king: his mark is a plate on the back of the sash knot */if(!m.bG){m.bG=badges([[0,0,0,0,.085]]);/* it rides on his upper body, not on the frame of the fighter: it bends, turns, falls and leaps with him. Its place is measured once, on the back at the knot of the sash */m.g.updateMatrixWorld(true);const B_=k.body,w=m.g.localToWorld(V(0,1.32,-.19)),qw=new THREE.Quaternion(),qb=new THREE.Quaternion();B_.getWorldQuaternion(qb);m.g.getWorldQuaternion(qw);qw.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),PI));B_.worldToLocal(w);m.bG.g.position.copy(w);m.bG.g.quaternion.copy(qb.invert().multiply(qw));const ws=new THREE.Vector3(),gs=new THREE.Vector3();B_.getWorldScale(ws);m.g.getWorldScale(gs);m.bG.g.scale.set(gs.x/ws.x,gs.y/ws.y,gs.z/ws.z);B_.add(m.bG.g)}m.bG.set(L)}if(m.bG)m.bG.g.visible=kind==='guard';
  if(kind==='liv'){if(!m.she){m.she=makeShade({king:k,rig:m.rig,far:()=>[8,16]})}/* her mark is a tattoo on the bare thigh */if(!m.tL)m.tL=tattoo();m.she.set(true);m.tL.set(L)}
  if(kind==='olga'){m.gun=m.gun||makeGunner(X.scene);/* hers: a gold pendant on her breast, the crest in gold alone */if(!m.bO){m.bO=badges([[0,.0,.128,0,.04]],true);m.gun.O.g.add(m.bO.g)}m.gun.wear(X.look(m.i));m.gun.show(true);m.gun.M.do('clasp',9);m.bO.set(L);k.g.visible=false}else k.g.visible=true;
  paint({cape:k.cape,tab:k.tab},L)}
 const paint=(o,L)=>{if(!L.crest&&!o.cape.material.userData.crest)return;paintCrest(o.cape.material,CAPE,L.crest,L.hex);paintCrest(o.tab.material,TAB,L.crest,L.hex)};
 // a new round, a new place: nothing is dragged after
 const still=m=>{if(m.gun&&m.kind==='olga'){m.gun.pose=null;m.gun.sink=0;m.gun.load=0;m.gun.aim=0}if(m.twin)for(const G of m.twin)G.show(false)};
 const begin=()=>{if(crowd)crowd.begin()},end=()=>{if(crowd)crowd.end()};
 // before and after the control skeleton
 const pre=m=>{if(m.kind==='liv')m.she.pre()};
 function after(m,dt,spd){const k=m.k;/* a body of another hero this fighter wore before never stays inside the new one, whatever way he was changed */if(m.she&&m.kind!=='liv'&&!m.she.O.off)m.she.set(false);if(m.gun&&m.kind!=='olga'&&m.gun.O&&!m.gun.O.off)m.gun.show(false);if(m.kind==='guard'){bare(k,false);m.guard.draw()}else if(m.kind==='liv'){m.she.step(dt,m.f,{speed:spd,look:null});if(m.tL)m.tL.on(m.she.O)}}
 // ---- the queen. q: what the rules say, foe: the other one; film: he is led by a scene: {spd, cheer, down}
 function queen(m,q,dt,film,foe){const G=m.gun,p=m.g.position;m.k.g.visible=false;const down=film&&film.down>0,dash=!film&&q&&q.act==='dash',gone=dash&&q.at<.24;if(gone!==!!m.gone){m.gone=gone;smoke(p,12,0x4a2430);G.show(!gone);if(!gone){G.swirl.start(()=>{});m.sashO.reset()}}else if(!gone)G.show(m.g.visible);
  if(gone){m.px2=p.x;return}let to=null;G.load=q&&q.act==='load'?1:0;G.aim=0;G.pose=null;G.sink+=((down?.30:q&&q.stun>0?.06:0)-G.sink)*min(1,dt*6);
  if(down)G.pose='curtsey';else if(film&&film.cheer)G.pose='heart';else if(q&&!film){G.pose=q.block?'ward':null;if(!q.block&&!G.load){to=v.set(foe.x,1.45,foe.z);G.aim=1}}
  G.draw(dt,p.x,p.y,p.z,m.g.rotation.y,to,null,!!film&&!film.spd);if(q&&q.stun>0&&!film){const s=sm(q.stun/.25);G.O.g.rotation.x=-.16*s;G.O.g.rotation.z=.07*s}if(down){G.O.g.rotation.x=.16*min(1,G.sink/.3)}if(m.bO)m.bO.on(G.O.P[LADY.B.chest],G.O.Q[LADY.B.chest]);
  // her two copies
  const on=q&&q.twins>0&&!film;if(on&&!m.twin)m.twin=[makeGunner(X.scene),makeGunner(X.scene)];if(m.twin)m.twin.forEach((T,i)=>{const s=(i?1:-1)*1.7,y=m.g.rotation.y,x=p.x+cos(y)*s,z=p.z-sin(y)*s;if(on&&T.O.off){T.wear(X.look(m.i));T.show(true);smoke({x,z},9,0x6a5030)}else if(!on&&!T.O.off){smoke(T.at,9,0x6a5030);T.show(false)}if(on){T.aim=1;T.draw(dt,x,0,z,atan2(foe.x-x,foe.z-z),w.set(foe.x,1.4,foe.z),null,false)}})}
 // where a shot comes from
 const shot=(m,k,s)=>{const G=k==='copy'?m.twin&&m.twin[s>0?1:0]:m.gun;if(!G||G.O.off)return null;G.kick=k==='aim'?1.5:1;G.gun.dr.rotation.y+=PI/3;return G.tip(V())};
 function hide(m){if(m.she)m.she.set(false);if(m.gun)m.gun.show(false);if(m.twin)for(const G of m.twin)G.show(false);if(m.guard)m.guard.sw.visible=false;full(m.k);m.kind='';m.g.visible=true;begin();end()}
 return{prime:()=>{CR()},dress,still,begin,end,pre,after,queen,shot,hide,smoke,get ready(){return true}}}
