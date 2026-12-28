// ===== the story is told while he plays. A scene of the story runs in the world round the player: people go, fall, open a gate, and the eye and the
// legs stay his own. So whatever a scene does with the eye or with the king is put back after every frame
import * as THREE from 'three';
const p=new THREE.Vector3(),q=new THREE.Quaternion(),h=new THREE.Vector3(),r=new THREE.Euler();
export function aside(cam,hero,S,f){p.copy(cam.position);q.copy(cam.quaternion);h.copy(hero.position);r.copy(hero.rotation);const v=hero.visible,a=S.face,b=S.camYaw;f();cam.position.copy(p);cam.quaternion.copy(q);cam.updateMatrixWorld();hero.position.copy(h);hero.rotation.copy(r);hero.visible=v;S.face=a;S.camYaw=b}
// the scenes that go on beside the play. run(dt) every frame, off() when it is over or left
export function makeLives(cam,hero,S){let L=[];return{get on(){return L.length>0},add(c){c.t=0;c.live=1;L.push(c);return c},drop(c){const i=L.indexOf(c);if(i<0)return;L.splice(i,1);c.off&&c.off()},owns:o=>L.some(c=>c.men&&c.men.includes(o)),step(dt){for(const c of [...L])if(L.includes(c)){if(c.look&&c.t<2.4){const p=c.look();p&&heed(S,hero,p[0],p[1],dt,1.5)}aside(cam,hero,S,()=>{c.t+=dt;c.run(dt)})}},clear(){for(const c of L.splice(0))c.off&&c.off()}}}
// the eye turns gently to what must be seen, as long as the player does not turn it himself
export function heed(S,hero,x,z,dt,k=1.6){const a=Math.atan2(x-hero.position.x,z-hero.position.z),d=Math.atan2(Math.sin(a-S.camYaw),Math.cos(a-S.camYaw));S.camYaw+=d*Math.min(1,dt*k)}
