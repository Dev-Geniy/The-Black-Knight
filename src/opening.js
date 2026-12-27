// ===== the first picture of the story. Outside: a black castle on its island at dusk, thousands of the dead in ranks before it,
// the king on the roof over the gate; he raises his arms and the ranks go down like a wave. Inside: the throne hall
import * as THREE from 'three';import {Lamp} from './lamps.js';
import {zombieModel,foeAnim} from './foes.js';
import {makeLegion,legionReady} from './legion.js';
import {makePrologue} from './throne.js';
import {dotTex} from './world.js';import {makeComet} from './comet.js';import {N as NARR} from './narr.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=x=>x<0?0:x>1?1:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,max,min,random,hypot}=Math;
const STAND={w:1,ax:[-.12,-.5],az:[-.08,.14],el:[-.25,-1.15],tilt:.02,hx:.02,jaw:.02};
export const OUT=24,ORDER_AT=14.2;
// [from, to, eye, eye, look, look] in metres from the middle of the castle, up from its yard
const SHOT=[[0,7,[112,54,176],[60,30,126],[0,16,20],[0,19,10]],[7,12.4,[0,1.55,122],[0,2.5,68],[0,17,12],[0,19,12]],[12.4,18.6,[2.5,14.6,8.3],[1.35,13.9,9.3],[-1.2,6.5,60],[-.7,5.5,60]],[18.6,24,[-2.9,10.6,19.4],[-.62,13.0,14.75],[0,12.3,12.5],[.04,13.12,12.5]]];
export function makeOpening(X){const {scene,cam,S,ISL,hero}=X,c0=X.isleP('castle'),H0=(x,z)=>ISL.H(x,z),y0=H0(c0[0],c0[1]),phone=X.phone,g=new THREE.Group();scene.add(g);let men=[],t=0,L=null,inn=null,phase='out',K,rig,kg,near=[],said={},beat=0;const v=V(),w=V(),p0=hero.position.clone(),cl0=S.clock,restore=X.castle&&X.castle();
 // even ground only: no water, no slopes, nothing nearer to the walls than their ditch
 const H=(x,z)=>{const h=H0(x,z);return ISL.water(x,z)>h-.15||Math.abs(h-y0)>14?null:h},at=(x,z)=>ORDER_AT+.5+max(0,hypot(x-c0[0],z-c0[1]-12)-36)/40;
 const flat=(x,z)=>{const q=[[-7,-7],[7,-7],[-7,7],[7,7],[0,0]].map(([a,b])=>H(x+a,z+b));return q.every(h=>h!==null)&&max(...q)-min(...q)<5};
 const st=phone?1.75:1.28,N=phone?8:11,W=N*st+3.6,blocks=[];for(let r=0;r<9;r++)for(let c=-6;c<=6;c++){if(!c)continue;const x=c0[0]+(c-Math.sign(c)*.5)*W+Math.sign(c)*3.2,z=c0[1]+58+r*(W+1.2);if(!flat(x,z))continue;blocks.push([x,z,PI,['armor','shield','skel','armor'][(r*3+Math.abs(c))%4],N,N,Math.abs(c)===1&&r<5])}
 // on the flanks and behind the castle, so that it stands in the middle of a sea of men
 for(let r=0;r<7;r++)for(const q of[-1,1])for(let c=0;c<4;c++){const x=c0[0]+q*(38+c*W),z=c0[1]+36-r*(W+1.2);if(flat(x,z))blocks.push([x,z,-q*PI/2,['shield','skel','armor'][(r+c)%3],N,N,false])}
 L=makeLegion({scene,H:(x,z)=>{const h=H(x,z);return h},blocks,at,step:st});
 {const n=L.fires.length,p=new Float32Array(n*3);L.fires.forEach(([x,y,z],i)=>p.set([x,y+2.05,z],i*3));const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));for(const [s,c,o] of[[1.5,0xff7a28,.75],[.5,0xffe0a0,1]]){const q=new THREE.Points(G,new THREE.PointsMaterial({map:dotTex,color:c,size:s,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.frustumCulled=false;q.renderOrder=4;g.add(q)}}
 // the first files along the road are real men
 for(let i=0;i<(phone?12:20);i++)for(const q of[-1,1]){const x=c0[0]+q*2.55,z=c0[1]+54+i*2.4,h=H(x,z);if(h===null)continue;const o=zombieModel(['armor','shield'][i%2],null,false);o.g.position.set(x,h,z);o.g.rotation.y=PI-q*.12;o.g.scale.setScalar(1.06);o.bt=1;o.at=at(x,z);o.cp={...STAND};scene.add(o.g);near.push(o)}men=near;
 // the king over the gate
 K=X.buildKing();rig=X.makeKing(K);K.carry(0);kg=new THREE.Group();kg.add(K.g);kg.scale.setScalar(1.2);kg.position.set(c0[0],y0+10.44,c0[1]+12.5);{const m=new THREE.MeshStandardMaterial({color:0x34343e,roughness:.85}),gd=new THREE.MeshStandardMaterial({color:0xa07c34,roughness:.4,metalness:.85});for(const [w_,h_,d_,y_,q] of[[2.6,2.4,1.7,8.94,m],[2.9,.16,1.95,10.2,m],[2.7,.12,1.8,10.36,gd]]){const o=new THREE.Mesh(new THREE.BoxGeometry(w_,h_,d_),q);o.position.set(c0[0],y0+y_,c0[1]+12.35);o.castShadow=o.receiveShadow=true;g.add(o)}}scene.add(kg);const f={amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:0,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0};
 const rim=new Lamp(0xff8a4a,24,22,1.4);rim.position.set(c0[0]-3.2,y0+14,c0[1]+16.6);const cold=new Lamp(0xb8c8ff,150,22,1.4);cold.position.set(c0[0]+2.6,y0+15.5,c0[1]+9);const eye=new Lamp(0xff2008,0,5,1.6);eye.position.set(c0[0],y0+12.9,c0[1]+13.4);g.add(rim,cold,eye);
 const blk=document.createElement('div');blk.style.cssText='position:fixed;inset:0;background:#000;z-index:5;pointer-events:none;opacity:1;transition:opacity .8s';document.body.appendChild(blk);requestAnimationFrame(()=>requestAnimationFrame(()=>blk.style.opacity=0));
 const comet=makeComet(scene,{turn:PI+.5,up:.2,size:.42,k:.95,tilt:.34});
 const cue=(k,q,fn)=>{if(!said[k]&&t>=q){said[k]=1;fn()}};
 function outside(dt){hero.position.set(c0[0],y0,c0[1]+38);S.clock=Math.floor(S.clock)+.652+t*.0007;let q=SHOT[SHOT.length-1];for(const s of SHOT)if(t<s[1]){q=s;break}const k=cl((t-q[0])/(q[1]-q[0])),e=k*.55+sm(k)*.45,b=(a,y)=>v.set(...a).add(w.set(c0[0],y,c0[1]));const A=b(q[2],y0).clone(),B=b(q[3],y0).clone();cam.position.copy(A).lerp(B,e);if(q[0]===7){const h=H0(cam.position.x,cam.position.z);cam.position.y=h+1.55+1.1*e}cam.position.x+=.05*sin(t*.7);cam.position.y+=.03*sin(t*1.1);const l0=b(q[4],y0).clone(),l1=b(q[5],y0).clone();cam.lookAt(l0.lerp(l1,e));cam.updateMatrixWorld();comet.step(dt,cam);
   L.k=t;L.step(dt);f.cheer=t>13&&t<20?1:0;rig.update({look:null,dt,speed:0,yaw:0,S:f,time:performance.now()/1000});kg.updateMatrixWorld();K.wave&&K.wave(performance.now()/1000,0,dt,kg.position.y);eye.intensity=t>18?2.4+.9*sin(t*4):1.2;rim.intensity=24+5*sin(t*9)+3*sin(t*21);
   for(const m of near){const u=sm((t-m.at)/.9);m.cp=u>.01?{w:1,kneel:u,ax:[-.12-.4*u,-.5-.4*u],az:[-.08,.14],el:[-.25-.65*u,-1.15],tilt:.02+.32*u,hx:.02+.5*u,jaw:.02}:STAND;m.g.visible=true;foeAnim(m,dt,{})}
   cue('a',.3,()=>{X.sfx('horn',.5,.7,.05);X.talk(NARR.open[0])});cue('b',6.8,()=>X.talk(NARR.open[1]));cue('c',13.1,()=>{X.sfx('horn',.7,.5,.05)});cue('d',ORDER_AT+.4,()=>{X.sfx('horde',.8,.7,.05);X.thud&&X.thud(.8,36);X.talk(NARR.open[2])});cue('h',ORDER_AT+6.6,()=>{X.sfx('horde',.55,.55,.05)});
   if(t>1&&t<ORDER_AT&&t-beat>1.5){beat=t;X.beep(46,.35,'sine',.22,.6)}if(t>ORDER_AT+.5&&t<ORDER_AT+4.5&&random()<dt*5)X.beep(52+random()*30,.12,'square',.02,.6)}
 // the doors close behind the camera: from here on it is the hall
 function inside(){phase='in';X.leave(men);for(const m of men){scene.remove(m.g);m.own.forEach(q=>q.dispose())}near=[];L.end();comet.end();scene.remove(g);scene.remove(kg);restore&&restore();hero.position.copy(p0);S.clock=cl0;inn=makePrologue(X,1);men=inn.men;X.join(men)}
 return{get T(){return OUT+(inn?inn.T:36)},get men(){return men},get t(){return t},set t(q){t=q},legion:L,get inn(){return inn},step(dt){t+=dt;if(phase==='out'){cue('z',OUT-.7,()=>blk.style.opacity=1);if(t<OUT){outside(dt);return true}inside();X.fade();blk.style.opacity=0}
   /* the trophies on the pillars, the king on his throne, the toy by his arm */cue('e',OUT+7.4,()=>X.talk(NARR.velgar[3]));cue('e2',OUT+17.6,()=>X.talk(NARR.open[3]));cue('f',OUT+27.1,()=>X.talk(NARR.open[4]));cue('f2',OUT+32.4,()=>X.talk(NARR.open[5]));/* out of the dark comes the forge: the next picture is his childhood */cue('g',OUT+inn.T-1.5,()=>X.hammerSnd&&X.hammerSnd('anvil',.45));cue('g2',OUT+inn.T-.55,()=>X.hammerSnd&&X.hammerSnd('anvil',.75));inn.t=t-OUT-dt;return inn.step(dt,X.fx)},
  end(){blk.style.opacity=0;setTimeout(()=>blk.remove(),900);if(phase==='out'){L.end();comet.end();scene.remove(g);scene.remove(kg);restore&&restore();for(const m of near)scene.remove(m.g);hero.position.copy(p0);S.clock=cl0}else inn.end()}}}
export {legionReady};
