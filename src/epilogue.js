// ===== the last pictures: what became of the king and of Solvik. Each of the three ends has a place of its own,
// and the words come one by one under it
import * as THREE from 'three';
import {zombieModel,foeAnim,palmAt,BONE} from './foes.js';
import {makePrologue,woodDragon} from './throne.js';
import * as HM from './hammer.js';import {being} from './glb.js';
import {trunk,barkMat} from './rock.js';
import {blossomTree,flowers,petals} from './garden.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=x=>x<0?0:x>1?1:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,max,min,random}=Math;
const STEP=4.7,NAME=['','Тёмный король','Князь Сольвика','Сад Сигрид'];
// seven trophies grown together: a black ring, a tooth of every king with its own light in it
function crown(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x1c1815,roughness:.45,metalness:.7}),r=new THREE.Mesh(new THREE.TorusGeometry(.135,.02,8,32),m);r.rotation.x=PI/2;g.add(r);[0x9a8a72,0x9adf3a,0x5a6aa0,0xffc850,0x4ab8d8,0xc83a4a,0xff6a1a].forEach((c,i)=>{const a=i/7*2*PI,h=.17+.07*((i*3)%4)/3,s=new THREE.Mesh(new THREE.ConeGeometry(.026,h,5),m),e=new THREE.Mesh(new THREE.OctahedronGeometry(.02),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.5)}));s.position.set(sin(a)*.137,h/2,cos(a)*.137);s.rotation.set(cos(a)*.2,0,-sin(a)*.2);e.position.set(sin(a)*.158,.03,cos(a)*.158);g.add(s,e)});return g}
export function makeEpilogue(k,X,lines){const {scene,cam,S,hero}=X,el=document.createElement('div');el.id='epilog';el.innerHTML=`<b>${NAME[k]}</b><p></p>`;document.body.appendChild(el);const pe=el.querySelector('p');requestAnimationFrame(()=>el.classList.add('on'));
 const T=lines.length*STEP+2.6,men=[],g=new THREE.Group(),v=V();scene.add(g);let t=0,li=-1,step;const H=(x,z)=>X.ISL.H(x,z);
 const say=()=>{const i=Math.floor((t-.8)/STEP);if(t<.8||i===li)return;li=i;pe.classList.remove('on');const s=lines[i];setTimeout(()=>{if(s&&pe.isConnected){pe.textContent=s;pe.classList.add('on')}},380)};
 let off=()=>{};
 if(k===1){const pr=makePrologue(X);for(const m of pr.men)men.push(m);const c=crown();c.position.y=.2;(pr.K.head||pr.K.g).add(c);step=dt=>{const q=t/T;pr.t=min(34.3,q*34.5)-dt;pr.step(dt,X.fx)};off=()=>pr.end()}
 else{const C=X.isleP('village'),P=(x,z)=>[C[0]+x,C[1]+z],at=(x,y,z)=>V(C[0]+x,H(C[0]+x,C[1]+z)+y,C[1]+z),day=k===2?.2:.16;hero.position.set(...P(3,3).flatMap((q,i)=>i?[0,q]:[q]));hero.position.y=H(hero.position.x,hero.position.z);S.clock=Math.floor(S.clock)+day;S.taleNight=0;
  const A=X.anvil(),mk=(n,s,x,z,ry)=>{const o=zombieModel('p_'+n,null,false);o.g.position.set(x,H(x,z),z);o.g.scale.setScalar(s);o.g.rotation.y=ry;o.bt=1;o.id2=n;scene.add(o.g);men.push(o);return o};
  const tree=blossomTree(k===3?6.4:4.2),tp=k===3?P(-5.5,5.5):P(-5,5);tree.position.set(tp[0],H(...tp)-.1,tp[1]);g.add(tree);let pl=null;if(k===3){g.add(flowers(C[0],C[1],H,1500,19,(x,z)=>!X.blocked||!X.blocked(x,z)));pl=petals(200,10);pl.position.set(C[0]-1,H(...C),C[1]+2);g.add(pl)}
  const smith=mk(k===2?'eirik':'ulf',k===2?1.06:1.05,A[0]+.35,A[1]-1.24,Math.atan2(-.35,1.24)),hm=HM.hammerMesh(),ham=HM.makeHammer();scene.add(hm);const toy=woodDragon();toy.scale.setScalar(.42);g.add(toy);let nx=1.2,hot=null,pet=null;const iron=new THREE.Mesh(new THREE.BoxGeometry(.34,.045,.075),new THREE.MeshBasicMaterial({color:0xff7a2a}));iron.position.set(A[0],H(...A)+.9,A[1]);g.add(iron);
  let asne=null,liv=null;if(k===3){const h=X.home();asne=mk('asne',1,h[0]+.2,h[1]+.9,0);liv=mk('liv',.68,h[0]+1.1,h[1]+1.5,0);const f=.4;asne.g.rotation.y=f;liv.g.rotation.y=f}else{const a=Math.atan2(A[0]-C[0],A[1]-C[1]);toy.position.set(A[0]+1.25,H(A[0]+1.25,A[1]+.5)+.52,A[1]+.5);const st=new THREE.Mesh(new THREE.CylinderGeometry(.24,.29,.5,18),barkMat());st.position.set(A[0]+1.25,H(A[0]+1.25,A[1]+.5)+.25,A[1]+.5);st.castShadow=true;g.add(st);toy.rotation.y=.8;/* the hatchling warms its side by the forge */pet=being('dragon_hatchling',{s:.95});const hx=A[0]+2.75,hz=A[1]-.15;pet.g.position.set(hx,H(hx,hz),hz);pet.g.rotation.y=.5;scene.add(pet.g)}
  const hp=k===3?X.home():null,ha=.4,hs=(r,o,y)=>{const x=hp[0]+sin(ha)*r+cos(ha)*o,z=hp[1]+cos(ha)*r-sin(ha)*o;return V(x,H(x,z)+y,z)},as=(x,y,z)=>V(A[0]+x,H(A[0]+x,A[1]+z)+y,A[1]+z);
  // [from, to, eye, eye, look, look], parts of the whole time
  const SH=k===2?[[0,.3,at(-11,4.6,13),at(-6,3.2,11),at(3,1.5,-4),at(2,1.4,-3)],[.3,.68,as(3.2,1.7,2.6),as(2.2,1.6,2.9),as(.1,1.1,-.6),as(.1,1.15,-.8)],[.68,1,as(4.3,.95,1.75),as(3.85,.7,1.35),as(2.1,.62,-.4),as(2.5,.42,-.25)]]:[[0,.34,at(-11,.7,12),at(-9,2.2,10.4),at(-4,2.6,4),at(-4.5,3,4.5)],[.34,.6,as(3.4,1.5,2.8),as(2.4,1.6,3),as(.1,1.1,-.6),as(.1,1.2,-.8)],[.6,1,hs(6.2,1.6,1.3),hs(3.7,.6,1.15),hs(1,.4,.9),hs(1.2,.55,.8)]];const w=V();
  step=dt=>{pet&&pet.step(dt);const q=cl(t/T);let s=SH[SH.length-1];for(const e of SH)if(q<e[1]){s=e;break}const u=cl((q-s[0])/(s[1]-s[0])),e=u*.5+sm(u)*.5;cam.position.lerpVectors(s[2],s[3],e);cam.position.y+=.012*sin(t*.9);cam.lookAt(w.lerpVectors(s[4],s[5],e));cam.updateMatrixWorld();
   nx-=dt;if(nx<=0){nx=1.9;const B=HM.strike(ham,'anvil');hot=B.T*B.hit}if(hot!==null&&(hot-=dt)<=0){hot=null;if(Math.abs(q-.5)<.3){X.hammerSnd&&X.hammerSnd('anvil',.3);X.FX.sparks(iron.position.clone(),16,[3,1.4,.4],4,.08,.5)}}
   for(const m of men){m.g.visible=true;if(m===smith)m.cp=HM.hold(ham,dt,{ready:1,sp:0,ph:0});else if(m===liv)m.cp={w:1,ax:[-1.1,-2.5-.25*sin(t*6)],az:[-.1,.35],el:[-1.2,-.4-.35*sin(t*6)],tilt:.03*sin(t*3),hx:-.12,jaw:.25,soft:1};else if(m===asne)m.cp={w:.8,ax:[-.55,-.55],az:[.25,-.25],el:[-1.1,-1.1],tilt:.04,hx:.06,jaw:.05,soft:1};foeAnim(m,dt,{})}
   HM.place(hm,ham,smith.g.position,smith.g.rotation.y,smith.g.scale.x,palmAt(smith,BONE.HAR,v));if(liv){palmAt(liv,BONE.HAL,v);toy.position.copy(v);toy.position.y+=.03;toy.scale.setScalar(.3);toy.rotation.y=liv.g.rotation.y+.5}if(pl)pl.step(dt,t)};
  off=()=>{scene.remove(hm);pet&&pet.end()}}
 return{T,men,get t(){return t},set t(x){t=x},step(dt){t+=dt;say();step(dt);return t<T},end(){el.classList.remove('on');setTimeout(()=>el.remove(),700);off();for(const m of men){scene.remove(m.g);m.own&&m.own.forEach(q=>q.dispose())}scene.remove(g)}}}
