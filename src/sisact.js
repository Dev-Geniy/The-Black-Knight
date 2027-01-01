// ===== Liv in the scenes of the campaign, after she was brought back from hell (S.hell.saved): the same body as in hellliv.js, without hell round it.
// A scene says where she stands; with no word from it she keeps beside the king
import {makeLiv} from './hellliv.js';
const {hypot,sin,cos,max}=Math;
// she is with him: saved, and not lost again in an end of the tale (act8.js)
export const withSis=S=>!!(S.hell&&S.hell.saved&&!S.hell.lost);
export function makeSisAct(X,low){const {S,hero,scene,FX,fx}=X,h=hero.position,H=(x,z)=>max(X.ISL.H(x,z),low?low(x,z):-999);let L=null,on=false;
 const E={X,S,h,hero,FX,fx,H,scene,C:[0,0],CY:0,sp:null,demons:{alive:()=>[],list:[]},flock:{alive:()=>[]},up:()=>true,wall:()=>false,looks:()=>false,vol:(x,z,r=40)=>max(0,1.1-hypot(x-h.x,z-h.z)/r),dust(){},say(){},hint:()=>false};
 const A={get on(){return on},get p(){return L?L.p:h},get g(){return L&&L.g},
  // dx, dz from the king
  come(dx=1.3,dz=-.5){if(!L)L=makeLiv(E);if(!L.ready())return false;const a=hero.rotation.y;L.join(h.x+cos(a)*dx+sin(a)*dz,h.z-sin(a)*dx+cos(a)*dz);L.g.rotation.y=a;on=true;return true},
  at(x,z,ry){if(on)L.put(x,z,ry)},stand(at,face,v){if(on)L.stand(at,face,v)},blow(a){if(on)L.blow(a)},
  tick(dt,free){if(!on)return;if(!free&&hypot(L.p.x-h.x,L.p.z-h.z)>13){const a=S.camYaw;L.put(h.x-sin(a)*2+cos(a)*1.4,h.z-cos(a)*2-sin(a)*1.4,a)}L.tick(dt)},
  off(){if(on)L.clear();on=false}};return A}
