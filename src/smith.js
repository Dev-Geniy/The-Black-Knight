// ===== the hired smith. He lives by the hearth in the arch under the stairs: between the blows he makes magazines for the store,
// and when a gate or a wall is hurt he takes his hammer and walks to it. An enemy inside the yard will hunt him, and he falls like anybody else
import * as THREE from 'three';
import * as HM from './hammer.js';
import {zombieModel,foeAnim,foeDead,dressOne,palmAt,BONE} from './foes.js';
const {hypot,sin,cos,min,max,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wrap=a=>Math.atan2(sin(a),cos(a));
export const HOME=[13.35,-1.55],MAKE=16,EVERY=1.12;
export function makeSmith(X){const {S,scene,FX}=X,T={unit:true,smith:1,hp:0,max:1,x:HOME[0],z:HOME[1]},v=V();let m=null,ham=null,hammer=null,job=null,look=0,beat=0,made=0,at=0,st=0,net=null,t=0;
 function build(){dressOne('p_kari');m=zombieModel('p_kari');Object.assign(m,{type:'folk',T:{size:1,hp:1},hp:1,max:1,bar:{visible:true},hit:0,fk:0,fs:0,stun:0,hitCd:1,kv:[0,0],die:0,dead:0,act:null,p:m.g.position,ry:0});m.g.position.set(T.x,0,T.z);m.g.scale.setScalar(1.12);m.g.rotation.y=m.ry=-Math.PI/2;scene.add(m.g);ham=HM.makeHammer();if(!hammer){hammer=HM.hammerMesh();scene.add(hammer)}hammer.visible=true}
 function drop(){if(!m)return;scene.remove(m.g);m=null;job=null;if(hammer)hammer.visible=false}
 function swing(k,fn){HM.strike(ham,k);at=HM.BLOWS[k].T*HM.BLOWS[k].hit;swing.fn=fn}
 function pick(){let b=null,bs=.965;for(const q of X.parts()){if(!(q.hp>0))continue;const k=q.hp/q.max-(q.type==='gate'?.12:0);if(k<bs&&q.hp<q.max*.97){bs=k;b=q}}return b}
 const inside=(z,r)=>X.near(m.p.x,m.p.z,r);
 const API={T,get z(){return m&&!m.b.gone?m:null},get job(){return job},get left(){return Math.max(0,MAKE-made)},
  hire(){T.max=X.max();T.hp=S.smith=T.max;T.x=HOME[0];T.z=HOME[1];made=0;drop()},
  // an old battle is taken up again
  wake(){T.max=X.max();T.hp=S.smith=S.smith>0?min(S.smith,T.max):0;T.x=HOME[0];T.z=HOME[1];made=0;drop()},
  off(){T.hp=0;drop()},
  out:()=>S.smith>0&&m?[Math.ceil(T.hp),+m.p.x.toFixed(1),+m.p.z.toFixed(1),st,T.max]:0,
  in(a){if(!a){if(m&&!m.dead)fall();S.smith=T.hp=0;return}net=a;S.smith=T.hp=a[0];T.max=a[4]},
  step(dt){t+=dt;if(!(S.smith>0)&&!m)return;if(!m){build();m.p.set(T.x,0,T.z)}
   if(m.dead){if(foeDead(m,dt,false))drop();else if(hammer)hammer.visible=false;return}
   let go=0,ready=0;m.hit=max(0,m.hit-dt);
   if(X.guest()){if(net){const dx=net[1]-m.p.x,dz=net[2]-m.p.z,d=hypot(dx,dz);if(d>6)m.p.set(net[1],0,net[2]);else if(d>.1){const q=min(d,3.6*dt);m.p.x+=dx/d*q;m.p.z+=dz/d*q;m.ry+=wrap(Math.atan2(dx,dz)-m.ry)*min(1,dt*9);go=1}st=net[3]}ready=st;if(!go&&st&&(beat-=dt)<=0){beat=EVERY;swing(st===2?'anvil':'over',()=>X.ring(m.p,.2))}}
   else{if(T.hp<S.smith-.01)m.hit=.2;S.smith=T.hp;if(T.hp<=0){fall();X.died();return}if(!S.active)T.hp=min(T.max,T.hp+T.max*.05*dt);
    beat-=dt;const foe=S.active?inside(2.3):null;st=0;
    if(foe){const p=foe.g.position;m.ry+=wrap(Math.atan2(p.x-m.p.x,p.z-m.p.z)-m.ry)*min(1,dt*10);ready=1;st=1;if(beat<=0){beat=1.25;swing('over',()=>{if(!foe.dead&&hypot(foe.g.position.x-m.p.x,foe.g.position.z-m.p.z)<2.9)X.hurt(foe)})}}
    else{if((look-=dt)<=0){look=1.2;job=pick()}
     let x=HOME[0],z=HOME[1],fy=-Math.PI/2;if(job){[x,z,fy]=X.stand(job)}
     if(!X.walk(m,x,z,3.5,dt)){go=1}else{m.ry+=wrap(fy-m.ry)*min(1,dt*8);const full=!job&&S.forged>=X.cap();if(!full){ready=1;st=job?1:2;if(beat<=0){beat=EVERY;const j=job;swing(j?(j.type==='gate'?'over':'side'):'anvil',()=>{if(j){if(j.hp>0){j.hp=min(j.max,j.hp+j.max*.024);const q=V(m.p.x+sin(m.ry)*.95,1.05,m.p.z+cos(m.ry)*.95);FX.sparks(q,9,[2.4,1.3,.4],4,.07,.35);X.ring(m.p,.16)}}else X.anvil(m.p)})}
       if(!job&&(made+=dt)>=MAKE){made=0;S.forged=(S.forged||0)+1;X.gave(m.p)}}}}
    T.x=m.p.x;T.z=m.p.z}
   if(at>0&&(at-=dt)<=0&&swing.fn)swing.fn();
   m.p.y=0;m.g.rotation.y=m.ry;m.hp=T.hp;m.max=T.max;m.cp=HM.hold(ham,dt,{ready,sp:m.b.v||0,ph:m.b.ph||0});foeAnim(m,dt,{});HM.place(hammer,ham,m.p,m.g.rotation.y,m.g.scale.x,palmAt(m,BONE.HAR,v));hammer.visible=true}};
 function fall(){m.dead=.001;m.bar.visible=false;m.kv=[random()*2-1,random()*2-1];m.cp=null}
 return API}
