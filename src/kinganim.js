import * as THREE from 'three';
import {scene,basic} from './world.js';
import {makeBow} from './bow.js';
import {makeSteps,spring} from './steps.js';
// The sword leads and the hands follow it: poses describe where the grip is and where the blade points, the arms are solved from that.
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,k)=>a+(b-a)*k,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},cl=(x,a,b)=>Math.max(a,Math.min(b,x));
// p grip, d blade direction, x cutting edge, l left hand on the grip, r right hand
const POSE={
 plant:{p:[0,1.31,.4],d:[0,-1,.02],x:[1,0,0],l:1,r:1},
 lift:{p:[0,1.64,.42],d:[0,-1,.05],x:[1,0,0],l:1,r:1},
 side:{p:[-.44,1.29,.26],d:[.05,-1,.04],x:[1,0,.3],l:0,r:1},
 run:{p:[-.43,.95,-.02],d:[-.2,-.5,-.84],x:[0,.86,-.5],l:0,r:1},
 drag:{p:[-.47,1.02,.08],d:[-.3,-.665,-.685],x:[0,.7,-.66],l:0,r:1},
 rest:{p:[-.41,1.31,.42],d:[0,-1,.02],x:[1,0,0],l:0,r:1,hip:1},
 visor:{p:[-.43,.99,.1],d:[-.14,-.74,.66],x:[0,.66,.74],l:1,r:1,solo:1,lh:[.075,1.85,.235]},
 carry:{p:[-.34,1.27,.34],d:[-.1,.82,-.54],x:[1,0,0],l:0,r:1},
 guard:{p:[-.1,1.13,.4],d:[.2,.78,.58],x:[0,-.5,.8],l:1,r:1},
 draw:{p:[.44,.98,.1],d:[.14,-.74,.66],x:[0,.66,.74],l:1,r:1},

 // while waiting: at ease first, then long poses that take turns
 rise:{p:[0,2.03,.02],d:[0,.34,-.94],x:[0,.94,.34],l:1,r:1},
 ease:{p:[-.43,.99,.1],d:[-.14,-.74,.66],x:[0,.66,.74],l:0,r:1},
 shoulder:{p:[-.33,1.29,.36],d:[-.1,.82,-.54],x:[1,0,0],l:1,r:1,hip:1},
 inspect:{p:[-.32,1.27,.33],d:[.96,.13,.24],x:[0,1,0],l:1,r:1,blade:.78},
 vigil:{p:[0,1.33,.36],d:[0,1,.05],x:[1,0,0],l:1,r:1},
 point:{p:[-.25,1.6,.7],d:[.04,.07,1],x:[0,1,0],l:1,r:1,hip:1},
 bow:{p:[.36,1.0,-.16],d:[-.16,-.84,-.52],x:[1,0,0],l:1,r:1},
 sit:{p:[0,1.3,.62],d:[0,-1,.03],x:[1,0,0],l:1,r:1},
 sit1:{p:[.62,1.2,.5],d:[.1,-.98,.18],x:[1,0,.2],l:1,r:1,rh:[-.15,1.7,.17],lh:[.58,1.22,.48],rp:[-1,-.75,.1]},
 sit2:{p:[-.52,1.13,.36],d:[1,.05,.02],x:[0,0,1],l:1,r:1,rh:[-.46,1.16,.36],lh:[.36,1.2,.38],rp:[-.9,-.5,-.2]},
 /* he holds somebody up by the throat, the arm straight before him */throat:{p:[-.1,1.92,.74],d:[-.05,.75,.65],x:[1,0,0],l:0,r:1},
 up:{p:[-.24,2.02,.2],d:[-.12,1,.1],x:[1,0,0],l:0,r:1}};
// attacks: [time, grip, blade, body turn, lean, tilt, crouch]; ff: which foot steps in (1 right, 0 left); tr: when the blade leaves light
export const SWING=[
 {n:'right',T:.52,hit:.47,reach:.1,ff:1,tr:[.3,.74],v:[1,-.1],k:[[.3,[-.52,1.44,-.04],[-.5,.5,-.7],-1.02,-.06,.07,.05],[.41,[-.42,1.34,.36],[-.93,.16,.34],-.5,.08,.03,.12],[.49,[-.02,1.22,.6],[-.12,.02,1],.16,.17,-.03,.16],[.58,[.38,1.1,.38],[.95,-.12,.3],.78,.15,-.07,.16],[.74,[.47,1.08,.12],[.76,-.06,-.64],1.02,.09,-.06,.12],[1,[.38,1.12,.16],[.84,.24,-.44],.74,.04,-.02,.05]]},
 {n:'left',T:.52,hit:.47,reach:.1,ff:0,tr:[.27,.74],v:[-1,.2],k:[[.27,[.48,1.02,.02],[.7,-.2,-.68],1.02,.1,-.07,.1],[.39,[.38,1.1,.4],[.94,-.14,.36],.5,.14,-.04,.15],[.48,[.02,1.26,.6],[.08,.06,1],-.12,.13,.03,.14],[.58,[-.36,1.46,.38],[-.88,.36,.32],-.72,.02,.07,.08],[.74,[-.5,1.58,.08],[-.7,.56,-.44],-.96,-.05,.07,.04],[1,[-.42,1.5,.06],[-.56,.72,-.4],-.6,-.02,.02,.02]]},
 {n:'cross',T:.58,hit:.5,reach:.2,power:1.15,ff:1,tr:[.32,.72],v:[.75,-.75],k:[[.33,[-.36,1.94,-.04],[-.3,.52,-.8],-.88,-.18,.1,0],[.43,[-.32,1.86,.36],[-.62,.76,.2],-.5,-.02,.05,.04],[.51,[.02,1.44,.62],[.04,.12,1],.14,.26,-.05,.18],[.59,[.32,1.02,.46],[.58,-.6,.55],.66,.38,-.12,.26],[.8,[.42,.96,.22],[.76,-.62,-.16],.86,.36,-.12,.25],[1,[.3,1.08,.26],[.8,.1,.3],.5,.12,-.03,.08]]},
 {n:'rise',T:.58,hit:.5,reach:.15,power:1.1,ff:1,tr:[.32,.74],v:[.5,.85],up:1,k:[[.32,[-.5,.94,-.06],[-.3,-.5,-.8],-.9,.28,.08,.28],[.42,[-.38,.98,.36],[-.42,-.72,.55],-.48,.24,.06,.27],[.5,[.0,1.24,.64],[.06,-.04,1],.1,.06,0,.12],[.59,[.26,1.78,.46],[.42,.82,.38],.56,-.16,-.07,0],[.78,[.32,1.98,.16],[.4,.72,-.56],.76,-.24,-.09,0],[1,[.12,1.36,.36],[.3,.86,.1],.3,-.02,0,.02]]},
 {n:'chop',T:.68,hit:.56,reach:.4,power:1.4,ff:0,tr:[.4,.68],v:[0,-1],k:[[.38,[-.03,2.08,.02],[-.05,.22,-.97],-.12,-.27,0,0],[.47,[-.02,2.02,.36],[0,.9,.3],-.04,-.08,0,0],[.54,[0,1.56,.64],[0,.32,.95],0,.24,0,.14],[.6,[0,1.02,.58],[0,-.42,.9],0,.48,0,.3],[.82,[0,.98,.55],[0,-.52,.85],0,.46,0,.3],[1,[-.05,1.12,.42],[.1,.5,.85],0,.12,0,.06]]},
 {n:'spin',T:.76,hit:.5,reach:.55,all:1,spin:1,ff:1,tr:[.2,.84],v:[1,0],k:[[.22,[-.46,1.24,.02],[-.78,.16,-.6],-.85,.04,.06,.16],[.36,[-.4,1.16,.4],[-.86,-.04,.5],-.1,.12,.1,.24],[.8,[-.38,1.14,.42],[-.8,-.06,.6],0,.13,-.08,.2],[.9,[-.1,1.12,.5],[.1,.1,.99],.2,.1,0,.1],[1,[.05,1.13,.42],[.4,.5,.75],.1,.04,0,.05]]},
 {n:'thrust',T:.54,hit:.48,reach:1.15,narrow:1,power:1.25,ff:1,tr:[.36,.62],k:[[.34,[-.42,1.24,-.2],[.16,.04,.98],-.95,-.08,.03,.12],[.47,[.02,1.32,.72],[0,-.02,1],.62,.3,0,.26],[.52,[.03,1.33,.74],[0,0,1],.68,.33,0,.28],[.74,[.02,1.31,.7],[.02,.02,1],.62,.3,0,.26],[1,[-.1,1.15,.42],[.1,.6,.75],0,.05,0,.05]]},
 {n:'leap',T:1.02,hit:.64,reach:1.1,all:1,power:1.9,spin:1,hop:.95,ff:0,tr:[.2,.72],v:[0,-1],k:[[.18,[.42,1.0,.06],[.7,-.3,-.62],.95,.3,0,.36],[.34,[-.3,1.6,.2],[-.75,.5,.2],.1,-.05,.06,0],[.5,[-.03,2.06,.04],[0,.28,-.95],0,-.3,0,0],[.58,[0,1.94,.42],[0,.86,.5],0,-.02,0,0],[.64,[0,1.18,.64],[0,-.1,1],0,.44,0,.22],[.69,[0,.9,.58],[0,-.62,.78],0,.54,0,.26],[.87,[0,.9,.58],[0,-.64,.77],0,.52,0,.25],[1,[-.05,1.12,.42],[.1,.45,.88],0,.12,0,.08]]}];
export const SLAM={n:'slam',T:.8,hit:.36,reach:3.2,all:1,power:2.6,ff:0,tr:[.08,.46],v:[0,-1],k:[[.08,[0,2.07,.0],[0,.2,-.97],0,-.32],[.24,[0,2.04,.4],[0,.85,.52],0,-.02],[.33,[0,1.3,.66],[0,-.1,1],0,.4,0,.12],[.4,[0,.9,.58],[0,-.7,.72],0,.56,0,.22],[.8,[0,.9,.58],[0,-.7,.72],0,.53,0,.21],[1,[-.05,1.12,.42],[.1,.4,.9],0,.1,0,.05]]};
// after the last enemy falls: a short flick throws the blood off the blade
export const FLICK={n:'flick',T:.95,hit:2,reach:0,l:0,ff:1,tr:[.3,.46],k:[[.28,[-.3,1.5,.34],[.5,.8,.3],.3,-.02,0,0],[.36,[-.44,1.24,.36],[-.5,.1,.85],-.1,.08,0,.05],[.45,[-.55,1.04,.16],[-.84,-.52,.1],-.4,.12,.04,.08],[.72,[-.55,1.03,.14],[-.82,-.56,.05],-.42,.1,.04,.07],[1,[-.45,1.0,.1],[-.2,-.72,.6],-.1,.02,0,.02]]};
// bare fists: a straight right, a wide hook, both hands together from above
export const FIST=[
 {n:'fist',T:.46,hit:.48,reach:0,l:0,ff:1,tr:[2,3],k:[[.3,[-.4,1.36,-.12],[.1,.7,.6],-.85,-.05,.03,.1],[.44,[-.2,1.5,.6],[.05,.3,.95],.25,.18,0,.16],[.52,[-.02,1.52,.86],[0,.2,1],.72,.26,0,.18],[.68,[-.06,1.5,.78],[0,.3,.95],.62,.22,0,.16],[1,[-.36,1.24,.34],[.1,.8,.5],0,.05,0,.04]]},
 {n:'hook',T:.52,hit:.5,reach:0,l:0,ff:0,tr:[2,3],k:[[.32,[-.72,1.42,-.02],[-.4,.7,.3],-1.05,-.02,.08,.1],[.44,[-.62,1.52,.46],[-.2,.5,.8],-.35,.12,.04,.14],[.53,[.04,1.56,.72],[.6,.2,.75],.6,.18,-.06,.17],[.7,[.42,1.46,.44],[.9,.1,.3],1.02,.14,-.08,.13],[1,[-.3,1.24,.34],[.1,.8,.5],.05,.04,0,.04]]},
 {n:'smash',T:.7,hit:.56,reach:.2,power:1.7,l:1,ff:1,tr:[2,3],k:[[.38,[0,2.12,.06],[0,.5,-.85],0,-.28,0,0],[.48,[0,2.02,.42],[0,.95,.3],0,-.06,0,.02],[.57,[0,1.3,.68],[0,.1,1],0,.36,0,.2],[.64,[0,.98,.6],[0,-.4,.9],0,.5,0,.28],[.82,[0,.98,.56],[0,-.45,.88],0,.46,0,.27],[1,[-.05,1.16,.42],[.1,.6,.75],0,.1,0,.05]]}];
for(const s of[...SWING,...FIST,SLAM,FLICK]){s.f=s.k.map(q=>[...q[1],...V(...q[2]).normalize().toArray(),q[3],q[4],q[5]||0,q[6]||0]);
  // slope at every key: runs through where the motion goes on, rests where it turns or holds
  s.m=s.f.map((v,i)=>v.map((x,c)=>{const a=s.f[i-1],b=s.f[i+1];if(!a||!b||(b[c]-x)*(x-a[c])<=0)return 0;const m=(b[c]-a[c])/(s.k[i+1][0]-s.k[i-1][0]),l=3*Math.min(Math.abs((b[c]-x)/(s.k[i+1][0]-s.k[i][0])),Math.abs((x-a[c])/(s.k[i][0]-s.k[i-1][0])));return Math.sign(m)*Math.min(Math.abs(m),l)}))}
const flow=(s,t,o)=>{const K=s.k;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=cl((t-K[i][0])/h,0,1),u2=u*u,u3=u2*u,A=s.f[i],B=s.f[i+1],m=s.m[i],n=s.m[i+1];for(let c=0;c<10;c++)o[c]=(2*u3-3*u2+1)*A[c]+(u3-2*u2+u)*h*m[c]+(3*u2-2*u3)*B[c]+(u3-u2)*h*n[c];return o};
const pose1={p:[-.3,1.6,.6],d:[0,.5,.8],x:[0,1,.2],l:0,r:1};
const tP=V(0,0,0),tN=V(0,0,0),tH=V(0,0,0),q3=new THREE.Quaternion(),q4=new THREE.Quaternion(),tV=V(0,0,0),tA=V(0,0,0),tB=V(0,0,0),tC=V(0,0,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),qf=new THREE.Quaternion(),m4=new THREE.Matrix4();
function reach(arm,target,pole,w){if(w<=.001)return;const R=arm.rest||(arm.rest=(()=>{const a=arm.joint.position.clone(),b=V(arm.end[0],arm.end[1],0);return{L1:a.length(),L2:b.length()-.03,a:a.normalize(),b:b.normalize()}})());
  tV.copy(target).sub(arm.position);const d=cl(tV.length(),.2,R.L1+R.L2-.004);tV.normalize();const c=(R.L1*R.L1+d*d-R.L2*R.L2)/(2*R.L1*d),s=Math.sqrt(Math.max(0,1-c*c));
  tA.copy(pole).addScaledVector(tV,-pole.dot(tV)).normalize();tB.copy(tV).multiplyScalar(R.L1*c).addScaledVector(tA,R.L1*s); // elbow
  tC.copy(tV).multiplyScalar(d).sub(tB).normalize();tB.normalize();q1.setFromUnitVectors(R.a,tB);q2.setFromUnitVectors(R.b,tC);q2.premultiply(qf.copy(q1).invert());arm.quaternion.slerp(q1,w);arm.joint.quaternion.slerp(q2,w)}
const basis=(d,x,out)=>{const Y=tA.copy(d).normalize(),X=tB.copy(x).addScaledVector(Y,-x.dot(Y));if(X.lengthSq()<1e-5)X.set(Y.y,-Y.x,.01);X.normalize();tC.crossVectors(X,Y);m4.makeBasis(X,Y,tC);return out.setFromRotationMatrix(m4)};
// light trail drawn from the real path of the blade
// ---- a limb with a real hinge: the roll of the upper part comes from the plane in which the joint bends
const frm=(y,h,out)=>{const Y=tA.copy(y).negate().normalize(),X=tB.copy(h).addScaledVector(Y,-h.dot(Y)).normalize();tC.crossVectors(X,Y);m4.makeBasis(X,Y,tC);return out.setFromRotationMatrix(m4)};
const limb=(o,sg)=>o.rest2||(o.rest2=(()=>{const a=o.joint.position.clone(),b=(o.hand||o.foot).position.clone(),x=V(1,0,0);return{L1:a.length(),L2:b.length(),qa:frm(a,x,new THREE.Quaternion()).invert(),qb:frm(b,x,new THREE.Quaternion()).invert(),a:a.normalize(),b:b.normalize(),sg}})());
// target: where the wrist or the ankle has to be, in the space of the parent
function bend(o,target,pole,w,sg){if(w<=.001)return;const R=limb(o,sg);tV.copy(target).sub(o.position);const d=cl(tV.length(),.16,R.L1+R.L2-.0015);tV.normalize();const c=cl((R.L1*R.L1+d*d-R.L2*R.L2)/(2*R.L1*d),-1,1),s=Math.sqrt(1-c*c);
  tP.copy(pole).addScaledVector(tV,-pole.dot(tV));if(tP.lengthSq()<1e-6)tP.set(0,0,sg).addScaledVector(tV,-tV.z*sg);tP.normalize();tN.crossVectors(tP,tV).multiplyScalar(sg);
  tH.copy(tV).multiplyScalar(R.L1*c).addScaledVector(tP,R.L1*s);const fx=tV.x*d-tH.x,fy=tV.y*d-tH.y,fz=tV.z*d-tH.z;frm(tH,tN,q1).multiply(R.qa);frm(tH.set(fx,fy,fz),tN,q2).multiply(R.qb);q2.premultiply(qf.copy(q1).invert());o.quaternion.slerp(q1,w);o.joint.quaternion.slerp(q2,w)}
const angle=(q,a)=>{if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const t=2*Math.acos(Math.min(1,q.w));if(t>a)q.slerp(IQ,1-a/t);return q},IQ=new THREE.Quaternion();
export function makeKing(king){const STEPS=makeSteps(king);const TN=96,tg=new THREE.BufferGeometry(),tp=new Float32Array(TN*12),tc=new Float32Array(TN*12);tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('color',new THREE.BufferAttribute(tc,3));{const ix=[];for(let i=0;i<TN-1;i++)for(let j=0;j<3;j++){const q=i*4+j;ix.push(q,q+1,q+4,q+1,q+5,q+4)}tg.setIndex(ix)}const trail=new THREE.Mesh(tg,basic(0xffffff,{vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));trail.frustumCulled=false;trail.visible=false;scene.add(trail);const path=[];const {body,hips,armL,armR,legL,legR,head,sword}=king,shP=V(.27,1.62,-.362),shQ=(()=>{const y=V(-.5,-.86,-.03).normalize(),x=V(0,0,1).addScaledVector(y,-V(0,0,1).dot(y)).normalize(),z=x.clone().cross(y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))})();body.add(sword);const bow=makeBow(body);king.bow=bow;
  const st={bo:[0,0,0,0],p:V(...POSE.guard.p),q:new THREE.Quaternion(),l:1,r:1,still:0,half:0,aim:0,bag:[],long:'',longT:0,hl:V(.1,1.1,.3),dash:0,fly:0,lead:1,was:false,plant:0,planted:false,alert:0,lean:0,yaw:0,look:0,nod:0,gaze:0,gazeT:3,step:0,side:0,phase:0,vx:0,vz:0,yr:0,sp1:0,sp_:{px:{a:0,v:0},pz:{a:0,v:0},yw:{a:0,v:0},ws:{a:0,v:0},b0:{a:0,v:0},b1:{a:0,v:0},b2:{a:0,v:0},b3:{a:0,v:0}},va:[0,0,0]},gp=V(0,0,0),hR2=V(0,0,0),hL2=V(0,0,0),gq=new THREE.Quaternion(),pv=V(0,0,0),dv=V(0,0,0),xv=V(0,0,0),pole=V(0,0,0),hR=V(0,0,0),hL=V(0,0,0),ft=V(0,0,0);basis(V(...POSE.guard.d),V(...POSE.guard.x),st.q);
  const bd=V(0,0,1),bA=V(0,0,0),bB=V(0,0,0),bqA=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,.62)),bqB=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)));
  const im=new THREE.Matrix4(),plant=v=>{body.updateMatrix();return v.applyMatrix4(im.copy(body.matrix).invert())};
  const go=(P,k,dt)=>{st.pose=P;pv.set(...P.p);basis(dv.set(...P.d),xv.set(...P.x),gq);const e=1-Math.exp(-k*dt);st.p.lerp(pv,e);st.q.slerp(gq,e);st.l+=(P.l-st.l)*e;st.r+=(P.r-st.r)*e};
  const at=(k,t)=>{let i=0;while(i<k.length-1&&t>k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)];return[a,b,b===a?0:cl((t-a[0])/(b[0]-a[0]),0,1)]};
  // o: dt, speed, yaw, grounded state from the game; returns what happened this frame
  return{st,update(o){const {dt,speed,yaw,S,time}=o,ev={};let dy=yaw-st.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));st.yaw=yaw;st.lean+=(cl(dy/Math.max(dt,.001)*.045,-.2,.2)-st.lean)*Math.min(1,dt*7);
    // the pace: feet stay where they are put, the body glides level above them
    const v=speed/1.2,walk=speed>.4&&!(S.dash>0),amt=walk?Math.min(1,speed/1.7):0;S.amp+=(amt-S.amp)*Math.min(1,dt*(walk?8:6));const rn=sm((v-4.1)/2.6);st.rn=(st.rn||0)+(rn-(st.rn||0))*Math.min(1,dt*5);const f0=Math.min(2.6,.74+.355*v)*(1+.14*(1-st.rn)*Math.abs(st.mx||0))*(S.swim?.55:1);if(walk&&!st.wk&&S.amp<.2){/* the first step is taken by the foot that is ready for it */S.walk=(st.first=-(st.first||1))>0?Math.PI*2*.58:Math.PI*2*.08}st.wk=walk;if(walk)st.f=f0;S.walk+=dt*Math.PI*2*(walk?f0:(st.f||1)*S.amp*.6);
    // which way the king really goes, seen from himself: he can step back and sideways
    {const p=king.g.parent?king.g.parent.position:king.g.position;if(st.px!==undefined&&dt>.001){const dx=p.x-st.px,dz=p.z-st.pz,l=Math.hypot(dx,dz);if(l>.004&&l<3){const c=Math.cos(yaw),n=Math.sin(yaw),k=Math.min(1,dt*12),mx=(dx*c-dz*n)/l,mz=(dx*n+dz*c)/l;st.mx=(st.mx||0)+(mx-(st.mx||0))*k;st.mz=(st.mz??1)+(mz-(st.mz??1))*k}}st.px=p.x;st.pz=p.z;if(!walk&&S.amp<.05){st.mx=0;st.mz=1}}
    const duty=Math.min(lerp(.62-.045*Math.min(2.6,v),.32,st.rn),v>.5?lerp(.85,.94,st.rn)*f0/v:1);st.duty=duty;
    const a=S.amp,w=S.walk,s=Math.sin(w),c=Math.cos(w),half=Math.min(.47,v*duty/f0/2);st.half+=(half-st.half)*Math.min(1,dt*10);
    const cn=S.cine&&S.cine.K||null,hk=!cn&&S.hk||null/* bare hands: the pose comes from hands.js, in places round the king */,swing=!cn&&!hk&&S.slash>0&&S.swing?S.swing:null,t=swing?1-S.slash/swing.T:0;st.alert=swing?1.6:Math.max(0,st.alert-dt);st.gait=walk?(st.gait||0)+dt:0;
    const breath=Math.sin(time*1.35);
    [[legL,0],[legR,Math.PI]].forEach(([l],i)=>{const side=i?-1:1;l.rotation.set(0,0,-l.spread*.45+side*.035*(1-a));l.joint.rotation.set(0,0,0)});
    // weight: the body sinks into every step, rolls over the standing leg, the shoulders turn against the hips, the helm stays level and a little lowered
    const sp_=st.sp_;let px_,pz_,yw_;{// he is heavy: the trunk hangs back at a start, runs on at a stop, leans into a turn and settles; the head and the shoulders turn first
      const g=speed>.05&&!(S.dash>0)?Math.min(speed,12)/1.2:0,ux=(st.mx||0)*g,uz=(st.mz??1)*g,k=1-Math.exp(-dt*5.5);st.vx+=(ux-st.vx)*k;st.vz+=(uz-st.vz)*k;px_=spring(sp_.px,cl((uz-st.vz)*.062,-.15,.2),dt,95,11);pz_=spring(sp_.pz,cl((st.vx-ux)*.05,-.13,.13),dt,95,11);
      st.yr+=(cl(dy/Math.max(dt,.004),-7,7)-st.yr)*(1-Math.exp(-dt*9));yw_=spring(sp_.yw,cl(st.yr*.055,-.32,.32),dt,80,11);st.tire=Math.max(0,(st.tire||0)-dt*.14)}
    const R_=st.rn*a,slow=a*(1-R_),cp=((w/Math.PI)%1+1)%1,dip=Math.exp(-cp*4.2)*Math.sin(Math.min(1,cp*2.4)*Math.PI),pant=Math.sin(time*3.5)*(st.tire||0)*(1-a),fly=Math.sin(cp*Math.PI*2-2.2),mz_=st.mz??1,bob=.5-.5*Math.cos(cp*Math.PI*2-.35);
    body.position.set(s*(.036*slow+.014*R_),(bob-.75)*.034*slow-dip*.016*slow+R_*(.040*fly-.03)+breath*.006*(1-a)+pant*.008,0);
    body.rotation.set(.055*slow+.27*R_*Math.max(.2,mz_)+dip*.024*slow+px_+pant*.022+breath*.007*(1-a),(c*.15*slow+c*.27*R_)*mz_+yw_,-st.lean*(.16*a+.3*R_)-s*(.03*slow+.03*R_)+pz_);
    head.rotation.set(.03*a-.21*R_-dip*.02*slow-pant*.03-px_*.55,-(c*.13*slow+c*.24*R_)*mz_+cl(st.yr*.05,-.3,.3),s*(.02*slow+.02*R_)+st.lean*.14*R_-pz_*.5);
    {const dr=Math.sign(mz_+.3),sw=(c*.31*slow+c*.72*R_)*dr,c1=Math.cos(w-.42)*dr,fw=Math.max(0,-c1),bk=Math.max(0,c1);{// the free arm: the elbow comes after the shoulder, a runner pumps with a fist and brings it before his breast
      armL.rotation.set(sw+breath*.01+pant*.05-.06*a+.12*R_,-.22*fw*R_,-armL.spread*.42+.05*slow+pant*.03+.09*R_-.24*fw*R_);armL.joint.rotation.set(-.16-.18*slow-1.16*R_-fw*(.34*slow+.42*R_)+bk*.2*R_,-.12*a-.25*fw*R_,0)}if(hk){const s2=-sw,q=hk.claw||0;armR.rotation.set(s2+breath*.01-.08*a-.1*q,0,armR.spread*.42-.05*a-.05*R_-.16*q);armR.joint.rotation.set(-.16-.2*slow-.95*R_+Math.min(0,s2)*.45-.32*q,.12*a,0);armL.rotation.x-=.1*q;armL.rotation.z+=.16*q;armL.joint.rotation.x-=.32*q}else{armR.rotation.set(0,0,0);armR.joint.rotation.set(0,0,0)}}
    const ph=((w/(Math.PI*2))%1+1)%1,f=ph<.5?1:0;if(a>.5&&f!==st.step){st.step=f;ev.step=true;king.jolt=.35+.65*Math.min(1,v/6)}
    // soles: a stance that slides back exactly as fast as the king moves, then a clear lift forward
    st.foot=(off,o)=>{const p=((ph+off)%1+1)%1,H=st.half,D=st.duty;let z,y=0,t=0,g=1;if(p<D){const q=p/D;z=H-2*H*q;t=q<.16?-.3*slow*(1-q/.16):q>.62?(.62+.35*R_)*Math.pow((q-.62)/.38,1.5):0}else{const q=(p-D)/(1-D),m=-2*H*(1-D)/D,q2=q*q,q3=q2*q;z=(2*q3-3*q2+1)*-H+(q3-2*q2+q)*m+(3*q2-2*q3)*H+(q3-q2)*m;const e=Math.sin(Math.pow(q,.82)*Math.PI);y=e*(.075+.05*Math.min(1,v/3)+.27*R_)*(1-.35*q*R_);t=q<.55?lerp(.62+.35*R_,.12,q/.55):lerp(.12,-.3*slow,(q-.55)/.45);g=0}o.z=z-.03*R_;o.y=y;o.t=t;o.g=g;return o};
    const N=S.nuke,bw=!!N&&!S.room&&(N.st==='aim'||N.st==='draw'||N.st==='fly'&&N.t<.5);st.bw=(st.bw||0)+((bw?1:0)-(st.bw||0))*Math.min(1,dt*(bw?11:7));st.el=(st.el||.5)+((N&&N.st!=='aim'?1.13:.62)-(st.el||.5))*Math.min(1,dt*7);st.pull=N&&N.st==='draw'?Math.max(st.pull||0,sm(N.t/.52)):N&&N.st==='aim'?(st.pull||0)+(.3-(st.pull||0))*Math.min(1,dt*6):(st.pull||0)*Math.exp(-dt*38);
    st.cn=!!cn;if(cn){// a finishing scene leads the king: every number of the pose comes from it
      st.pose=POSE.guard;st.still=0;st.planted=false;st.long='';st.alert=.8;if(!cn.on){cn.on=1;cn.p0=st.p.clone();cn.q0=st.q.clone();cn.b0=[...st.bo]}const e=sm(cn.in);if(cn.spin){pv.set(...cn.p);basis(dv.set(...cn.d),xv.set(...cn.x),gq);st.p.lerpVectors(cn.p0,pv,e);st.q.copy(cn.q0).slerp(gq,e)}st.l=lerp(st.l,cn.l,e);st.r=1;for(let c=0;c<4;c++)st.bo[c]=lerp(cn.b0[c],cn.bo[c],e);
      const [Y,L,Z,C]=st.bo;body.rotation.set(L,Y,Z);head.rotation.set(-L*.55+cn.hn,-Y*.75*(cn.spin?0:1)+cn.ht,-Z*.6);body.position.set(0,-C*.8+cn.up,0);armL.rotation.set(.12-L,0,-armL.spread*.42+.12);armL.joint.rotation.set(-.45,0,0);if(cn.up>.04){const u=Math.min(1,cn.up*3);legL.rotation.x-=1.15*u;legL.joint.rotation.x+=1.35*u;legR.rotation.x-=.35*u;legR.joint.rotation.x+=1.05*u}st.lun=0;st.air=cn.up>.04?Math.min(1,cn.up*2.2):0}
    else if(hk){st.still=0;st.planted=false;st.long='';st.alert=0;st.pose=POSE.guard;st.l=0;st.r=1;const [Y,L,Z,C]=hk.bo;for(let c=0;c<4;c++)st.bo[c]=hk.bo[c]*.6;
      body.rotation.y=body.rotation.y*(1-hk.rw*.6)+Y;body.rotation.x+=L;body.rotation.z=body.rotation.z*(1-hk.rw*.6)+Z;head.rotation.y+=-Y*.8+hk.ht;head.rotation.x+=-L*.6+hk.hn;head.rotation.z-=Z*.6;body.position.y+=-C*.8+hk.up;st.lun=0;st.air=hk.up>.04?Math.min(1,hk.up*2.2):0;
      if(hk.up>.04){const u=Math.min(1,hk.up*3);legL.rotation.x-=1.15*u;legL.joint.rotation.x+=1.35*u;legR.rotation.x-=.35*u;legR.joint.rotation.x+=1.05*u}
      if(hk.leg&&hk.leg[0]>.001){const [w,a1,b1,a2,b2]=hk.leg;for(const [l,x,y] of[[legL,a1,b1],[legR,a2,b2]]){l.rotation.x=lerp(l.rotation.x,x,w);l.joint.rotation.x=lerp(l.joint.rotation.x,y,w)}}}
    else if(bw){// the left shoulder turns to the target, the string comes to the cheek
      st.still=0;st.planted=false;st.long='';const k=sm(st.bw),e=st.el,Yw=-.98,L=armL.position,q=.6;bd.set(Math.cos(e)*Math.sin(.98),Math.sin(e),Math.cos(e)*Math.cos(.98));go(POSE.bow,13,dt);const lh=[L.x+bd.x*q-.03,L.y+bd.y*q-.04,L.z+bd.z*q],rr=.16+.52*st.pull;st.pose={...POSE.bow,lh,rh:[lh[0]-bd.x*rr,lh[1]-bd.y*rr,lh[2]-bd.z*rr],rp:[-1,.25,-.5]};
      body.rotation.set(-.12*k*st.pull,Yw*k,0);head.rotation.set(-.42*k*(e/1.13),.86*k,0);body.position.set(0,-.05*k,0);legL.rotation.x-=.3*k;legL.joint.rotation.x+=.24*k;legR.rotation.x+=.3*k;legR.joint.rotation.x+=.1*k;legL.rotation.z+=.06*k;legR.rotation.z-=.08*k}
    else if(S.vk>0||S.aim){// the sword goes to the left hand, the right one reaches over the shoulder
      st.still=0;st.planted=false;st.long='';go(POSE.draw,16,dt);const k=S.vk;body.rotation.y+=-.16*Math.sin(Math.min(1,k*1.3)*Math.PI);head.rotation.y+=.12*Math.sin(Math.min(1,k)*Math.PI)}
    else if(S.down>0){// wounded: down on one knee, holding on to the sword
      st.still=0;st.planted=false;const kn=sm((6-S.down)*3)*sm(S.down*2.2);legL.rotation.set(-1.72*kn,0,.08);legL.joint.rotation.set(1.5*kn,0,0);legR.rotation.set(-.1*kn,0,-.06);legR.joint.rotation.set(1.62*kn,0,0);body.position.set(0,-.43*kn+breath*.012,-.04*kn);body.rotation.set(.3*kn+breath*.02,0,0);go({...POSE.plant,p:[0,1.02+.12*kn,.5-.06*kn],d:[0,-1,-.28*kn]},12,dt);head.rotation.set(.34*kn,0,.05*kn)}
    else if(S.sit){st.still=0;st.planted=false;const n=S.sitPose||0,T=[// lean, turn, tilt, then left leg: hip, open, knee; right leg the same; head: nod, turn, tilt
        [.04,0,0, -1.42,.13,1.36, -1.42,-.13,1.36, .05,0,0],
        [-.17,-.1,.12, -1.36,.24,.7, -1.56,-.36,1.5, .13,.12,-.16],
        [.1,.05,-.02, -1.4,.36,1.3, -1.46,-.3,1.52, -.06,-.08,.05]][n],e=1-Math.exp(-dt*4.5);st.sp=st.sp||[...T];for(let i=0;i<T.length;i++)st.sp[i]+=(T[i]-st.sp[i])*e;const s=st.sp;
      const look=n===0?.22*Math.sin(time*.31):n===1?.12*Math.sin(time*.4):.3*Math.sin(time*.27);
      body.rotation.set(s[0]+breath*.012,s[1],s[2]);body.position.set(Math.sin(s[2])*.95,breath*.006-.12,-Math.sin(s[0])*.95);legL.rotation.set(s[3]-s[0],0,s[4]);legL.joint.rotation.set(s[5],0,0);legR.rotation.set(s[6]-s[0],0,s[7]);legR.joint.rotation.set(s[8]+(n===1?.05*Math.max(0,Math.sin(time*2.1)):0),0,0);head.rotation.set(s[9]-s[0]*.6+breath*.01,s[10]+look,s[11]);go([POSE.sit,POSE.sit1,POSE.sit2][n],6,dt)}
    else if(swing){st.pose=POSE.guard;st.still=0;st.planted=false;if(st.sw!==swing||t<st.pt){st.sw=swing;st.p0=st.p.clone();st.q0=st.q.clone();st.b0=[...st.bo];st.E=st.E||V(0,1,0);const R1=()=>Math.random()*2-1,big=swing===SLAM||swing.narrow||swing===FLICK;st.va=[big?.05*R1():swing.n==='chop'||swing.hop?.17*R1():.19*R1(),big?0:.045*R1(),.05*R1()]}st.pt=t;
      const o=st.o=st.o||new Array(10).fill(0),t0=swing.k[0][0],fr=1-.5*a;
      if(t<t0){const u=t/t0,e=u*u*(3-2*u),K=swing.f[0];pv.set(K[0],K[1],K[2]);st.p.lerpVectors(st.p0,pv,e);st.p.z+=Math.sin(e*Math.PI)*.1;dv.set(K[3],K[4],K[5]);const N1=swing.f[1];xv.set(N1[3]-K[3],N1[4]-K[4],N1[5]-K[5]);basis(dv,xv,gq);st.q.slerpQuaternions(st.q0,gq,e);const e2=sm(Math.min(1,u*1.18));for(let c=0;c<4;c++)st.bo[c]=lerp(st.b0[c],K[6+c],e2);st.hl_=0;st.E.copy(xv).normalize()}
      else{const x0=dv.set(0,1,0).applyQuaternion(st.q).clone();flow(swing,t,o);st.p.set(o[0],o[1],o[2]);dv.set(o[3],o[4],o[5]).normalize();const E=xv.copy(dv).sub(x0),l=E.length();if(l>.02)st.E.lerp(E.multiplyScalar(1/l),.5).normalize();basis(dv,xv.copy(st.E),gq);st.q.slerp(gq,1-Math.exp(-dt*60));const k=sm((t-t0)/.07),o1=st.o1=st.o1||new Array(10).fill(0);flow(swing,Math.min(1,t+.035*k),o1);for(let c=0;c<4;c++)st.bo[c]=o1[6+c];const Y0=o1[6];flow(swing,Math.min(1,t+.085*k),o1);st.hl_=swing.spin?0:(o1[6]-Y0)*.5}
      {const k=sm(t/.22)*(1-sm((t-.8)/.2)),d=k-(t<t0||!st.vk?0:0);st.vk=k}const [Y,L,Z,C]=st.bo;st.l+=((swing.l??1)-st.l)*Math.min(1,dt*16);st.r=1;let turn=Y;if(swing.spin)turn+=(swing.hop?sm((t-.16)/.4):sm((t-.22)/.56))*Math.PI*2;
      body.rotation.y=turn+s*.05*a;body.rotation.x+=L;body.rotation.z=body.rotation.z*.4+Z;head.rotation.y=swing.spin&&t>.2&&t<.8?0:-Y*.75;head.rotation.x-=L*.55;head.rotation.z=-Z*.6;
      const lun=sm(t/(swing.hit>1?.4:swing.hit*.95))*(1-sm((t-.78)/.22))*fr*({slam:1.3,chop:1.2,thrust:1.35,leap:1.15,flick:.45}[swing.n]||1);st.air=swing.hop?Math.max(0,Math.sin(Math.PI*cl((t-.19)/.45,0,1))):0;
      body.position.y+=-C*(.55+.45*fr)-.05*lun+st.air*(swing.hop||0);body.position.z+=.13*lun*(swing.narrow?1.7:1)-.075*sm(t/(t0*.8))*(1-sm((t-t0)/.12))*(1-.6*a)-Math.sin(Math.max(0,L))*.7*Math.min(1,lun);st.lun=lun;st.sp1=t;body.rotation.z+=(st.va[0]||0)*.35*st.vk}
    else if(S.dash>0||st.dash>.02){// a lunge: one long low stride, the sword trails behind
      st.still=0;st.planted=false;const on=S.dash>0;st.dash+=((on?1:0)-st.dash)*Math.min(1,dt*(on?17:4.6));const d=st.dash;if(on&&!st.was){st.lead=-(st.lead||1);ev.lunge=true}st.fly+=((on&&S.dash>.07?1:0)-st.fly)*Math.min(1,dt*(on?22:12));const F=sm(st.fly);
      // right shoulder, right arm, right knee follow the point of the sword; the left leg and arm stretch out behind
      const T=.46*F+.2*Math.max(0,d-F),Yw=.52*F+.3*Math.max(0,d-F);if(on||F>.4){pose1.d[0]=-Math.cos(.46)*Math.sin(.52);pose1.d[1]=Math.sin(.46)+.015;pose1.d[2]=Math.cos(.46)*Math.cos(.52);const e=.735;pose1.p[0]=armR.position.x+pose1.d[0]*e+.05;pose1.p[1]=armR.position.y+pose1.d[1]*e-.05;pose1.p[2]=armR.position.z+pose1.d[2]*e;go(pose1,26,dt)}else go(POSE.guard,7,dt);
      body.rotation.set(T,Yw,0);body.position.set(0,.03*F-.27*Math.max(0,d-F),-.34*F-.02);head.rotation.set(-T*.8,-Yw*.92,0);
      const wv=Math.sin(time*11)*.03;st.lg=[legR,legL];
      for(const [l,x,j,z0] of[[legR,-1.95,1.62,-.05],[legL,.5,.16,.08]]){l.rotation.x=lerp(l.rotation.x,x+wv,F);l.rotation.z=lerp(l.rotation.z,z0,F);l.joint.rotation.x=lerp(l.joint.rotation.x,j-wv,F)}
      const q=sm(d);armL.rotation.set(lerp(armL.rotation.x,1.02,q),0,lerp(armL.rotation.z,.42,q));armL.joint.rotation.x=lerp(armL.joint.rotation.x,-.32,q)}
    else if(S.slamT>.12){st.still=0;st.planted=false;st.alert=1.6;const e=sm((S.slamT-.1)/.35),tr=S.slamT>.5?Math.sin(time*46)*.006:0;go(POSE.rise,13,dt);body.rotation.x-=.2*e;body.position.y+=.03*e+tr;head.rotation.x+=.1*e;const b=1-a;legL.rotation.x-=.34*e*b;legL.joint.rotation.x+=.3*e*b;legR.rotation.x+=.26*e*b;legR.joint.rotation.x+=.1*e*b}
    else if(a>.12||speed>.5){st.still=0;st.planted=false;const P=st.alert>0?POSE.guard:v>5.2?POSE.run:st.gait%30>16&&st.gait%30<26?POSE.carry:POSE.drag;go(P,P===POSE.guard?8:4.5,dt);if(P===POSE.drag&&st.gait>.9&&a>.6&&Math.random()<dt*(3+16*Math.max(0,.5-cp)))ev.scrape=true}
    else if(st.alert>0){st.still=0;st.planted=false;go(POSE.guard,9,dt);const b=1-a;legL.rotation.x-=.24*b;legL.joint.rotation.x+=.26*b;legR.rotation.x+=.2*b;legR.joint.rotation.x+=.12*b;body.position.y-=.035*b;body.rotation.y=-.18*b;head.rotation.y=.18*b}
    else{const n0=()=>/shoulder|side|rest|point/.test(st.long);// standing: raise the sword, drive it into the ground, rest both hands on it
      st.still+=dt;const b=1-a;if(S.cheer>0&&!S.room){st.planted=false;st.still=0;go(S.cheer>1.75?POSE.throat:POSE.up,11,dt);armL.rotation.z+=.2;head.rotation.set(-.22,0,0);body.rotation.x-=.06}
      else{const wait=S.inMenu?.5:7;if(st.still<wait){st.long='';st.planted=false;go(POSE.ease,6,dt);const sway=Math.sin(time*.55);body.position.x=sway*.014*b;body.rotation.z=-sway*.012*b;body.rotation.y=.12*b;head.rotation.y=-.1*b}
      else{if(!st.long||(st.longT-=dt)<=0){// the sword in the ground comes back between all other poses
          if(st.long!=='plant'){st.long='plant';st.longT=13+Math.random()*7}else{if(!st.bag.length)st.bag=['rest','shoulder','inspect','visor','side','rest','vigil','point'].sort(()=>Math.random()-.5);st.long=st.bag.shift();st.longT={rest:11,visor:3.2,point:3.6,inspect:7.5,vigil:8,shoulder:12,side:12}[st.long]}st.t0=st.still;if(st.long!=='side')st.planted=false}
        const n=st.long,t=st.still-st.t0;
        if(n==='plant'){if(!st.planted){if(t<.5)go(POSE.lift,8,dt);else{go({...POSE.plant,p:[0,1.25,.4]},30,dt);if(st.p.y<1.35){st.planted=true;ev.plant=true;st.nod=1}}}else go(POSE.plant,10,dt)}
        else go(n==='side'&&t<.35?{...POSE.side,p:[-.25,1.56,.36]}:n==='rest'&&t<.45?{...POSE.rest,p:[-.36,1.64,.42]}:n==='visor'&&t>2.4?POSE.ease:POSE[n],n==='point'?7:5,dt);
        const e=sm(t/.8);if(n==='shoulder'){body.rotation.y=.16*e;body.position.x=.03*e;head.rotation.y=-.1*e;legL.rotation.z+=.06*e}
        if(n==='inspect'){st.gaze=.55*Math.sin(t*.8);st.gazeT=1;st.p.y+=Math.sin(t*.8)*.0006;body.rotation.x+=.05*e}
        if(n==='side'){armL.rotation.x+=.1*e;armL.rotation.z+=.16*e;armL.joint.rotation.x-=.5*e;body.position.x=-.03*e;body.rotation.z=.025*e}
        if(n==='rest'){if(!st.rested&&t>.62){st.rested=1;ev.plant=true;st.nod=.8}body.rotation.y=-.1*e;body.position.x=-.035*e;body.rotation.z=.028*e;head.rotation.y=.16*e;legL.rotation.x-=.26*e;legL.joint.rotation.x+=.3*e;legL.rotation.z+=.07*e;legR.rotation.x+=.05*e}else st.rested=0;
        if(n==='visor'){st.gaze=.1;st.gazeT=1;st.bow=.22*e*(t>2.4?0:1);body.rotation.y=.08*e}
        if(n==='vigil'){st.gaze=0;st.gazeT=1}if(n==='point'){st.gaze=0;st.gazeT=1;body.rotation.y=.3*e;head.rotation.y=-.2*e;legL.rotation.x-=.22*e;legL.joint.rotation.x+=.2*e;legR.rotation.x+=.14*e}
        st.bow=(st.bow||0)+((n==='inspect'?.3:n==='vigil'?.2:n==='plant'?.04:0)-(st.bow||0))*Math.min(1,dt*3)}
        {if((st.wsT=(st.wsT??2)-dt)<0){st.wsT=4.5+Math.random()*5;st.ws=st.ws?0:Math.random()<.5?1:-1}}if((st.gazeT-=dt)<0){st.gazeT=2.4+Math.random()*3.6;st.gaze=Math.random()<.4?0:(Math.random()-.5)*1.1}
      st.nod=Math.max(0,st.nod-dt*3);st.look+=(st.gaze-st.look)*Math.min(1,dt*2);for(const [l,q] of[[legL,1],[legR,-1]]){l.rotation.z+=q*.075*b;l.rotation.x-=.02*b}
      {const k=spring(sp_.ws,n0()?0:st.ws||0,dt,13,6.6)*b;body.position.x+=.042*k;body.rotation.z-=.022*k;st.wz=.05*k;head.rotation.z+=.012*k}body.position.y+=-.012-Math.sin(st.nod*Math.PI)*.05;body.rotation.x+=-.03*b+Math.sin(st.nod*Math.PI)*.12;head.rotation.set(.04+(st.bow||0)+Math.sin(st.nod*Math.PI)*.08+breath*.008,st.look+head.rotation.y,0)}}
    if(st.still<.02){st.bow=0;st.wz=(st.wz||0)*Math.exp(-dt*8);sp_.ws.a*=Math.exp(-dt*8)}if(st.still<.02)st.bow=0;if(st.still<.02)st.look*=Math.exp(-dt*4);
    st.was=S.dash>0;
    if(!swing&&!cn&&!hk){const b=st.bo;for(let c=0;c<4;c++)b[c]=spring(sp_['b'+c],0,dt,105,13);if(Math.abs(b[0])+Math.abs(b[1])>.004){body.rotation.y+=b[0];body.rotation.x+=b[1];body.rotation.z+=b[2];body.position.y-=b[3]*.5;head.rotation.y-=b[0]*.75;head.rotation.x-=b[1]*.5}}
    else for(let c=0;c<4;c++){const q=sp_['b'+c],x=st.bo[c];q.v=dt>.002?cl((x-q.a)/dt,-5,5):q.v;q.a=x}
    // from one manner to another: what the trunk and the helm did a moment ago fades into what they do now
    {const id=cn?1:hk?2:bw?3:S.vk>0||S.aim?4:S.down>0?5:S.sit?6:swing?7:S.dash>0||st.dash>.02?8:S.slamT>.12?9:a>.12||speed>.5?10:st.alert>0?11:S.cheer>0?12:st.still<7&&!S.inMenu?13:14,O=st.O=st.O||{n:new Float64Array(9),l:new Float64Array(9),o:new Float64Array(9),id:-1},N=O.n;
      N[0]=body.rotation.x;N[1]=body.rotation.y;N[2]=body.rotation.z;N[3]=body.position.x;N[4]=body.position.y;N[5]=body.position.z;N[6]=head.rotation.x;N[7]=head.rotation.y;N[8]=head.rotation.z;
      const e=Math.exp(-dt*(id===7||id===8?16:9.5));for(let i=0;i<9;i++)O.o[i]*=e;if(id!==O.id){if(O.id>=0&&id!==1)for(let i=0;i<9;i++){let d=O.l[i]-N[i];if(i===1||i===7)d=Math.atan2(Math.sin(d),Math.cos(d));O.o[i]=cl(d,-.7,.7)}else O.o.fill(0);O.id=id}
      const q=O.o;for(let i=0;i<9;i++)O.l[i]=N[i]+q[i];body.rotation.x+=q[0];body.rotation.y+=q[1];body.rotation.z+=q[2];body.position.x+=q[3];body.position.y+=q[4];body.position.z+=q[5];head.rotation.x+=q[6];head.rotation.y+=q[7];head.rotation.z+=q[8]}
    // ---- from the waist down: the trunk bends at the belt, the hips keep level over the feet
    const free0=S.sit||S.down>0,F=S.sit?1:Math.max(sm(st.fly),st.air>0?sm(st.air*1.6)*.8:0,S.air||S.swim?.75:0,hk&&hk.leg?hk.leg[0]*.75:0);st.full=(st.full||0)+(F-(st.full||0))*Math.min(1,dt*(F>st.full?30:12));const fl_=S.sit?1:st.full;
    if(!free0){// the lean turns round the belt, not round the heels
      const k=1-fl_,sx=Math.sin(body.rotation.x)*1.1,sz=Math.sin(body.rotation.z)*1.1;body.position.z-=sx*.72*k;body.position.x+=sz*.72*k;body.position.y+=(1-Math.cos(body.rotation.x))*.6*k}
    hips.rotation.set(lerp(body.rotation.x*.32,body.rotation.x,fl_),lerp(body.rotation.y*(swing&&swing.spin||cn&&cn.spin?1:.45)-(c*.2*slow+c*.30*R_)*mz_+(st.hl_||0),body.rotation.y,fl_),lerp(body.rotation.z*.3+s*(.06*slow+.045*R_)+(st.wz||0),body.rotation.z,fl_));
    const seat=()=>{hips.position.set(0,1.1,0).applyQuaternion(body.quaternion).add(body.position);hips.position.sub(gp.set(0,1.1,0).applyQuaternion(hips.quaternion))};seat();
    const foot=st.ft||(st.ft=[0,1].map(i=>({x:0,z:0,y:0,t:0,g:1,yaw:0,h:0,o:{}}))),W0=S.sit||S.down>0?0:(1-sm(st.fly))*(st.air>0?1-sm(st.air*2.4):1)*(S.air?0:1)*(S.swim?0:1)*(hk&&hk.leg?1-hk.leg[0]:1);
    if(W0<.5)STEPS.drop();STEPS.frame(yaw);if(W0>.01){const A=sm(a),hy=king.g.parent?king.g.parent.position:null,cy=STEPS.W.c,sy=STEPS.W.s,turnH=hips.rotation.y,G=STEPS.W.G,spin=swing&&swing.spin,go=walk&&!(swing&&speed<3.2),mx=st.mx||0,mz=st.mz??1;let low=9;
      [[legL,0,1],[legR,.5,-1]].forEach(([l,off,q],i)=>{const f=foot[i];
        // where the pose itself would put this foot
        gp.copy(l.joint.position).applyQuaternion(l.quaternion);ft.copy(l.foot.position).applyQuaternion(l.joint.quaternion).applyQuaternion(l.quaternion).add(gp).add(l.position);let x=ft.x+q*.012,z=ft.z,y=0,t=0,yw=q*.16,far=st.alert>0?.09:.07,T=st.alert>0?.22:.32,lift=.03,keep=0,turn;if(!go&&a>.05){x=lerp(x,l.position.x*1.12+q*.012,sm(a*1.5));z*=1-sm(a*1.5)}{const k=spin?1:.55,ca=Math.cos(turnH*k),sa=Math.sin(turnH*k),x1=x*ca+z*sa;z=z*ca-x*sa;x=x1;yw+=turnH*k}
        if(st.bw>.3){z+=q*.12;yw-=.35}
        // a strike steps in with one foot, the other pushes off
        if(swing){const f1=(swing.ff||0)===i,on=st.sp1>.06&&st.sp1<.8,u=on?({slam:1.25,chop:1.15,thrust:1.3,leap:1.1,flick:.4}[swing.n]||1)*(1-.45*a):0,left=(Math.min(.6,swing.hit)-st.sp1)*swing.T;if(!spin){x=lerp(x,l.position.x*(1.05+.5*u),Math.min(1,u*2));z=lerp(z,(f1?.40:-.34)*u,Math.min(1,u*2));yw+=(f1?0:q*.3)*u}if(!f1)t+=.55*(st.lun||0);far=spin?.17:f1?.08:.27;T=spin?.12:on?cl(left*.8,.1,.19):.2;lift=f1?.05:.03;turn=spin?.5:.6}
        const lg=cn||hk;if(lg){const cn=lg,u=cn.lun*(hk?1-A:sm(cn.in)),f1=cn.ff===i;x=lerp(x,l.position.x*(1.1+.75*Math.min(1,u)),Math.min(1,u*2));z=lerp(z,(f1?.42:-.38)*u,Math.min(1,u*2));t+=f1?0:.4*u;yw+=(f1?0:q*.35)*u;T=.19;far=.1}
        if(!go&&speed>.3){const k=Math.min(.34,speed/G*(T*.5+.05));x+=mx*k;z+=mz*k}
        let g=null;if(go){const o=st.foot(off,f.o);y=o.y*A;t=o.t*A*(mz<-.2?-.4:1);yw=q*.09;g={p:((ph+off)%1+1)%1,D:st.duty,H:st.half,v,f:f0,mx,mz,lx:l.position.x*lerp(.92,.62,st.rn)}}
        if(st.dash>.02&&st.lg){const d=sm(st.dash*2.2)*(1-sm(st.fly*1.4)),lead=st.lg[0]===l;if(d>.05){STEPS.F[i].ok=false;x=lerp(x,l.position.x*.85,d);z=lerp(z,lead?.42:-.46,d);t=lerp(t,lead?0:.8,d);g=null}}
        const w=STEPS.foot(i,x,z,yw,g,{dt,far,T,lift,turn,sl:swing?45:15,hx:l.position.x,max:swing||cn?.66:.6});x=w.x;z=w.z;let gr=w.g;if(!g){y=w.y;if(w.st)t+=.3*Math.sin(Math.PI*Math.min(1,w.k*1.5))*(w.k<.67?1:0)}
        if(lg&&lg.kick&&i===(lg.kick[4]??1)){const k=lg.kick[0];x=lerp(x,lg.kick[1],k);y=lerp(y,lg.kick[2],k);z=lerp(z,lg.kick[3],k);t=lerp(t,-.75,k);if(k>.05)gr=0}
        f.x=x;f.z=z;f.y=y;f.t+=(t-f.t)*(1-Math.exp(-dt*28));f.g=gr;f.yaw=w.yaw;
        // the ground under this very foot
        let h=0;f.sl=f.sl||0;let sl=0;if(o.ground&&hy){const wx=hy.x+(f.x*cy+f.z*sy)*G,wz=hy.z+(f.z*cy-f.x*sy)*G;h=cl((o.ground(wx,wz)-hy.y)/G,-.34,.34);sl=cl(Math.atan2(o.ground(wx+sy*.16,wz+cy*.16)-o.ground(wx-sy*.12,wz-cy*.12),.28),-.6,.6)}f.h+=(h-f.h)*Math.min(1,dt*20);f.sl+=(sl-f.sl)*Math.min(1,dt*14);if(gr)low=Math.min(low,f.h)});
      st.low=(st.low||0)+((low>8?0:Math.min(0,low))-(st.low||0))*Math.min(1,dt*9);body.position.y+=st.low*W0;seat();
      // ankles: the foot rolls from the heel to the toes; the hips come down as far as the legs need
      let need=0;foot.forEach((f,i)=>{const l=i?legR:legL,t=f.t,py=t>0?-.062:-king.ank,pz=t>0?.135:-.06,cs=Math.cos(t),sn=Math.sin(t);f.ay=king.ank+f.y+f.h+py-(py*cs-pz*sn);f.az=f.z+pz-(py*sn+pz*cs);
        gp.copy(l.position).applyQuaternion(hips.quaternion).add(hips.position);const dx=gp.x-f.x,dz=gp.z-f.az,R=limb(l,1),Lm=(R.L1+R.L2)*(f.g?.988:.997),rr=Math.max(.02,Lm*Lm-dx*dx-dz*dz);need=Math.max(need,(gp.y-(f.ay+Math.sqrt(rr)))*(f.g?1:.6))});
      st.need=st.need===undefined?need:need>st.need?st.need+(need-st.need)*Math.min(1,dt*40):st.need+(need-st.need)*Math.min(1,dt*14);const dn=Math.max(need*.9,st.need)*W0;if(dn>0)body.position.y-=dn;seat();
      hips.updateMatrix();im.copy(hips.matrix).invert();q4.copy(hips.quaternion).invert();
      foot.forEach((f,i)=>{const l=i?legR:legL,q=i?-1:1;ft.set(f.x,f.ay,f.az).applyMatrix4(im);pole.set(Math.sin(f.yaw)*.8+q*.05,.12,1).applyQuaternion(q4);bend(l,ft,pole,W0,1);
        q3.setFromEuler(new THREE.Euler(f.t-f.sl*(f.g?1:.4),f.yaw,0,'YXZ')).premultiply(q4);qf.copy(l.quaternion).multiply(l.joint.quaternion).invert();q3.premultiply(qf);angle(q3,1.15);l.foot.quaternion.copy(IQ).slerp(q3,W0);l.toe.rotation.set(-Math.max(0,f.t)*.85*W0,0,0)})}
    else{st.need=0;for(const l of[legL,legR]){const k=S.sit?0:.5;l.foot.quaternion.slerp(q3.setFromEuler(new THREE.Euler(k,0,0)),1-Math.exp(-dt*12));l.toe.rotation.x*=Math.exp(-dt*9)}
      if(S.air||S.swim){const t=time*5,sw_=S.swim?1:0;[[legL,0],[legR,Math.PI]].forEach(([l,p],i)=>{l.rotation.set(sw_?Math.sin(t+p)*.42-.1:i?.35:-.75,0,(i?-1:1)*.06);l.joint.rotation.set(sw_?.35+.25*Math.sin(t+p+1.4):i?.9:1.15,0,0)})}
      if(st.air>0&&swing){const A=sm(st.air*1.6);[[legL,0],[legR,1]].forEach(([l,i])=>{const f=(swing.ff||0)===i;l.rotation.x=lerp(l.rotation.x,f?-1.25:.1,A);l.joint.rotation.x=lerp(l.joint.rotation.x,f?1.5:1.25,A)})}
      if(S.sit)for(const l of[legL,legR]){hips.updateMatrix();q4.copy(hips.quaternion).multiply(l.quaternion).multiply(l.joint.quaternion).invert();l.foot.quaternion.copy(angle(q3.setFromEuler(new THREE.Euler(0,l===legL?.14:-.14,0)).premultiply(q4),.9))}}
    if(S.down>0){// on one knee: the left foot is flat, the right shin lies on the ground
      const kn=sm((6-S.down)*3)*sm(S.down*2.2);hips.rotation.set(body.rotation.x*.25,0,0);seat();hips.updateMatrix();im.copy(hips.matrix).invert();q4.copy(hips.quaternion).invert();
      bend(legL,ft.set(.15,king.ank,.36*kn).applyMatrix4(im),pole.set(.18,.2,1),1,1);qf.copy(legL.quaternion).multiply(legL.joint.quaternion).invert();legL.foot.quaternion.copy(q3.copy(q4).premultiply(qf));legL.toe.rotation.set(0,0,0);
      bend(legR,ft.set(-.13,lerp(king.ank,.125,kn),-.5*kn).applyMatrix4(im),pole.set(-.1,-.35,1),1,1);q3.setFromEuler(new THREE.Euler(1.35*kn,0,0)).premultiply(q4);qf.copy(legR.quaternion).multiply(legR.joint.quaternion).invert();legR.foot.quaternion.copy(angle(q3.premultiply(qf),1.1));legR.toe.rotation.set(-1.2*kn,0,0)}
    // the helm turns to whoever comes closer
    {const want=cn||o.look==null||S.aim||S.sit||S.down>0||S.nuke||S.dash>0?0:cl(o.look,-.95,.95);st.tr=(st.tr||0)+(want-(st.tr||0))*(1-Math.exp(-dt*5));if(!swing||!swing.spin)head.rotation.y+=st.tr*(swing?.3:1);if(swing)st.tire=Math.min(1,(st.tire||0)+dt*.22)}
    // ---- the sword and the arms
    if(cn&&!cn.spin){// the scene speaks of places around the king, not of places on his chest
      const e=sm(cn.in);plant(pv.set(...cn.p));q4.copy(body.quaternion).invert();basis(dv.set(...cn.d).normalize().applyQuaternion(q4),xv.set(...cn.x).applyQuaternion(q4),gq);st.p.lerpVectors(cn.p0,pv,e);st.q.copy(cn.q0).slerp(gq,e)}
    if(hk)st.p.copy(plant(pv.set(...hk.R)));
    // the arm with the sword lives with the step; a blow is laid a little higher or lower, steeper or flatter each time. All this is put on for the picture and taken off after it
    const p0_=st.p0_=st.p0_||V(0,0,0),q0_=st.q0_=st.q0_||new THREE.Quaternion();p0_.copy(st.p);q0_.copy(st.q);st.cr=(st.cr||0)+((swing||cn||hk||bw||S.vk>0||S.sit||S.down>0?0:st.alert>0?.55:1)-(st.cr||0))*(1-Math.exp(-dt*9));
    if(st.cr>.01){const k=st.cr,c2=Math.cos(w-.3)*mz_;st.p.z+=c2*(.045*slow+.085*R_)*k;st.p.y+=(.012*Math.cos(cp*Math.PI*2-.9)*slow+.022*fly*R_)*k+breath*.005*(1-a)*k*(st.planted?0:1);st.p.x+=.012*s*slow*k;q3.setFromAxisAngle(tH.set(1,0,0),(-c2*(.05*slow+.10*R_)-px_*.35)*k*(st.planted?0:1));st.q.premultiply(q3)}
    if(swing&&st.vk>.001){const k=st.vk,A=st.va;q3.setFromAxisAngle(tH.set(0,0,1),A[0]*k);tH.set(0,1.32,.3);st.p.sub(tH).applyQuaternion(q3).add(tH);st.p.y+=A[1]*k;st.q.premultiply(q3);q3.setFromAxisAngle(tH.set(1,0,0),A[2]*k);st.q.premultiply(q3)}
    sword.position.copy(st.p);sword.quaternion.copy(st.q);const free=S.throwT>0&&!hk;
    dv.set(0,1,0).applyQuaternion(st.q);const down=dv.y<-.7;hR.copy(st.p).addScaledVector(dv,down?-.1:.05);hL.copy(st.p).addScaledVector(dv,down?-.03:-.11);if(down){hR.x-=.03;hL.x+=.035;hR.z-=.02;hL.z-=.02}
    // the free hand: on the hip, along the blade, or on the grip
    if(st.pose.hip)xv.set(.33,1.0,.1);else if(st.pose.blade)xv.copy(st.p).addScaledVector(dv,st.pose.blade).add(gp.set(0,-.05,.02));else xv.copy(hL);if(hk){hR.copy(st.p);st.hl.copy(plant(gp.set(...hk.L)))}else if(cn){st.hl.copy(xv);if(cn.lw>0)st.hl.lerp(plant(gp.set(...cn.lh)),cn.lw)}else if(st.pose.solo||st.pose.lh)0;else if(swing||a>.2||down&&!st.pose.hip)st.hl.copy(xv);else st.hl.lerp(xv,1-Math.exp(-dt*7));const pz=st.pose.hip?-.9:-.35;if(st.pose.lh)st.hl.lerp(xv.set(...st.pose.lh),1-Math.exp(-dt*9));st.hr=st.hr||V(0,1.1,.3);st.rw=(st.rw||0)+((st.pose.rh?1:0)-(st.rw||0))*(1-Math.exp(-dt*7));if(st.pose.rh)st.hr.set(...st.pose.rh);if(st.rw>.01)hR.lerp(st.hr,st.rw);
    const dk=cn&&cn.gun?0:S.vk||0;{const b=sm((dk-.42)/.5),g2=king.back;bA.set(.012,1.225,-.285);if(king.belt)king.belt.visible=king.slung&&dk<.42;bB.set(-.2,1.47,.4);const up=Math.sin(b*Math.PI);g2.position.lerpVectors(bA,bB,b);g2.position.x-=.2*up;g2.position.y+=.34*up;g2.quaternion.copy(bqA).slerp(bqB,b);if(dk>0){const a2=sm(dk/.38);gp.set(0,.2,.09).applyQuaternion(g2.quaternion).add(g2.position);hR.lerp(gp,a2);}}
    // the hands close on the grip: the wrist turns with the sword, the shoulders reach after far targets, and the sword never leaves the palm
    const gR=dk>0||st.rw>.5&&st.pose.rh&&!st.pose.solo?dk>.35&&dk<.6?.6:.85:1,onL=!st.pose.hip&&!st.pose.lh&&!st.pose.blade&&!free&&dk<=0&&!hk&&!(cn&&cn.lw>.03),poseR=hk?pole.set(...hk.Rp).applyQuaternion(q4.copy(body.quaternion).invert()):st.pose.rp?pole.set(...st.pose.rp):pole.set(-.9,-.45,-.45);
    const hold=(arm,T,P,w,sgn,wrist,ax)=>{const R=limb(arm,-1),q=arm===armL?1:-1;arm.position.copy(arm.home);
      gp.copy(T).sub(arm.home);const far=gp.length(),Lx=R.L1+R.L2+.055;if(w>.3){const up=cl((far-Lx*.86)/.12,0,1)*w;arm.position.addScaledVector(gp.normalize(),.062*up);arm.position.y+=.012*up}
      const over=T.distanceTo(arm.position)-Lx;if(w<=.001){arm.hand.quaternion.slerp(q3.setFromEuler(new THREE.Euler(-.05,0,q*-.06)),1-Math.exp(-dt*10));return 0}
      // first the arm reaches for the palm, then the wrist settles round the grip
      {// the elbow has a place of its own: where the wish says nothing (the arm points along it) it stays as it was
        const u=gp.copy(T).sub(arm.position).normalize(),E=arm.ep||(arm.ep=P.clone());tC.copy(P).normalize();const n=tC.dot(u);tC.addScaledVector(u,-n);const m=tC.length();E.addScaledVector(u,-E.dot(u));if(E.lengthSq()<1e-4)E.copy(tC);E.normalize();if(m>1e-3){tC.multiplyScalar(1/m);const c=cl(E.dot(tC),-1,1),A=Math.acos(c),st1=Math.min(A,A*(1-Math.exp(-dt*(3+34*m*m))),dt*17);if(A>.001){tA.crossVectors(E,tC);if(tA.lengthSq()<1e-6)tA.copy(u);tA.normalize();E.applyAxisAngle(tA,st1).normalize()}}P=E}
      bend(arm,xv.copy(T).addScaledVector(gp.copy(T).sub(arm.position).normalize(),-.08),P,1,-1);const wq=arm.wq||(arm.wq=new THREE.Quaternion());
      if(wrist){for(let n=0;n<2;n++){q4.copy(arm.quaternion).multiply(arm.joint.quaternion);// the forearm
          gp.copy(R.b).applyQuaternion(q4);if(ax)dv.set(...ax).applyQuaternion(qf.copy(body.quaternion).invert());else dv.set(0,1,0).applyQuaternion(st.q);if(sgn<0)dv.negate();const z=hR2.copy(dv),y=hL2.copy(gp).negate().addScaledVector(z,gp.dot(z));if(y.lengthSq()<.02)y.set(0,1,0).applyQuaternion(q4).addScaledVector(z,-y.dot(z));y.normalize();tC.crossVectors(y,z);m4.makeBasis(tC,y,z);q3.setFromRotationMatrix(m4);
          qf.copy(q4).invert().multiply(q3);
          // the turn of the palm round the forearm and the bend of the wrist are told apart; the turn is never taken over the back
          {const ax_=gp.copy(R.b).negate();if(qf.w<0)qf.set(-qf.x,-qf.y,-qf.z,-qf.w);let tw=2*Math.atan2(qf.x*ax_.x+qf.y*ax_.y+qf.z*ax_.z,qf.w);const t0=arm.tw??tw;tw=t0+Math.atan2(Math.sin(tw-t0),Math.cos(tw-t0));q3.setFromAxisAngle(ax_,tw);qf.multiply(q3.invert());if(qf.w<0)qf.set(-qf.x,-qf.y,-qf.z,-qf.w);angle(qf,.95);if(tw>2.5)tw=tw>3.6?tw-Math.PI*2:2.5;if(tw<-2.5)tw=tw<-3.6?tw+Math.PI*2:-2.5;
           if(!n){const k=1-Math.exp(-dt*24);arm.tw1=t0+cl((tw-t0)*k,-dt*20,dt*20);(arm.sw_||(arm.sw_=qf.clone())).slerp(qf,k)}wq.copy(arm.sw_).multiply(q3.setFromAxisAngle(ax_,arm.tw1))}q3.copy(q4).multiply(wq);
          bend(arm,xv.copy(T).sub(gp.copy(arm.palm).applyQuaternion(q3)),P,1,-1)}arm.tw=arm.tw1;(arm.lastW||(arm.lastW=new THREE.Quaternion())).copy(wq)}
      else{arm.tw=undefined;arm.sw_=null;wq.copy(arm.lastW||IQ).slerp(q3.setFromEuler(new THREE.Euler(st.pose.hip?.5:-.12,st.pose.hip?q*-.9:0,0)),1-Math.exp(-dt*12));(arm.lastW||(arm.lastW=new THREE.Quaternion())).copy(wq)}
      // half of the roll of the hand belongs to the forearm
      const tw=2*Math.atan2(wq.y,wq.w),tr=Math.atan2(Math.sin(tw),Math.cos(tw))*.55;q3.setFromAxisAngle(gp.copy(R.b).negate(),tr);arm.joint.quaternion.multiply(q3);arm.hand.quaternion.copy(q3.invert().multiply(wq));return over};
    // pull the sword in when one of the palms would not reach it
    const sg=hk?1:down?-1:1,wL=hk?hk.lw:sm(st.l);let ex=0;for(let n=0;n<(hk?0:2);n++){ex=0;const L1=.355+.325+.055+.05;gp.copy(hR).sub(armR.home);const a1=gp.length()-L1;if(a1>0&&dk<=0&&st.rw<.5){xv.copy(gp).normalize().multiplyScalar(-a1);st.p.add(xv);hR.add(xv);hL.add(xv);st.hl.add(xv);ex=1}if(onL&&wL>.5){gp.copy(st.hl).sub(armL.home);const a2=gp.length()-L1;if(a2>0){xv.copy(gp).normalize().multiplyScalar(-a2);st.p.add(xv);hR.add(xv);st.hl.add(xv);ex=1}}if(!ex)break}sword.position.copy(st.p);
    const kR=dk>0?1:hk?hk.rw:st.r,a0=armR.quaternion.clone(),a1=armR.joint.quaternion.clone();hold(armR,hR,poseR,kR,sg,hk?kR>.05:dk<=0&&st.rw<.5,hk&&hk.Rd);if(kR<.98){armR.quaternion.slerpQuaternions(a0,armR.quaternion.clone(),sm(kR));armR.joint.quaternion.slerpQuaternions(a1,armR.joint.quaternion.clone(),sm(kR))}
    if(!free){const b0=armL.quaternion.clone(),b1=armL.joint.quaternion.clone();hk?hold(armL,st.hl,pole.set(...hk.Lp).applyQuaternion(q4.copy(body.quaternion).invert()),wL,1,wL>.05,hk.Ld):hold(armL,st.hl,pole.set(.9,-.45*(st.pose.hip?-.2:1),pz),wL,sg,onL);if(wL<.98){armL.quaternion.slerpQuaternions(b0,armL.quaternion.clone(),wL);armL.joint.quaternion.slerpQuaternions(b1,armL.joint.quaternion.clone(),wL)}}else{const k=S.throwT/.3;armL.position.copy(armL.home);armL.rotation.set(-.3-2.3*k,0,-.1);armL.joint.rotation.set(-1.4*k,0,0)}
    {const e=1-Math.exp(-dt*14),fist=king.grip;fist.L+=((hk?hk.fL:cn&&cn.lw>.03?cn.fist:st.bw>.3?wL:onL?Math.max(wL,(lerp(.5,.98,sm(R_*1.6))+.12*slow)*(1-wL)):st.pose.lh?.35:lerp(.44,.98,sm(R_*1.6))+.1*slow)-fist.L)*e;fist.R+=((hk?hk.fR:dk>.2&&dk<.4?.3:1)-fist.R)*e;king.wear=st;
     // the sword goes over the shoulder to his back while he fights with his hands
     if(king.shk>0){const k=sm(king.shk);sword.position.lerp(shP,k);sword.position.y+=.22*Math.sin(k*Math.PI);sword.quaternion.slerp(shQ,k)}king.dress(dt)}
    sword.visible=!hk||S.bareH||king.shk>0;bow.g.visible=st.bw>.04;if(bow.g.visible){bow.g.position.copy(st.hl);basis(bA.set(0,-bd.z,bd.y).addScaledVector(bd,-(bA.dot(bd))).normalize(),bB.set(1,0,0),gq);im.lookAt(bd,bA.set(0,0,0),bB.set(0,1,0));bow.g.quaternion.setFromRotationMatrix(im);bow.g.scale.setScalar(.4+.6*sm(st.bw));bow.pull(st.pull||0,bw&&N.st!=='fly')}if(!hk){st.p.copy(p0_);st.q.copy(q0_)}return ev},
   // after the matrices are final: leave a trail behind the blade
   trail(dt,on,hot=0){const dk=hot?4.6:6;sword.updateWorldMatrix(true,false);const wp=V(0,0,0),wq=new THREE.Quaternion(),ws=V(1,1,1);sword.matrixWorld.decompose(wp,wq,ws);for(const q of path)q[2]-=dt*dk;if(on){const n=st.lp&&path.length?7:1,p0=st.lp||wp,q0=st.lq||wq;for(let i=1;i<=n;i++){const k=i/n,p=p0.clone().lerp(wp,k),q=q0.clone().slerp(wq,k);path.unshift([V(0,(hot?.34:.5)*ws.y,0).applyQuaternion(q).add(p),V(0,(hot?1.5:1.4)*ws.y,0).applyQuaternion(q).add(p),1-dt*dk*(1-k)]);if(path.length>TN)path.pop()}}st.lp=wp;st.lq=wq;while(path.length&&path[path.length-1][2]<=0)path.pop();trail.visible=path.length>1;if(!trail.visible)return;trail.material.opacity=st.cn?.25:1;
    for(let i=0;i<TN;i++){const q=path[Math.min(i,path.length-1)],age=1-cl(q[2],0,1),k=i<path.length?q[2]*q[2]:0,w=k*k*k,o=i*12,A=q[0],B=q[1],g=k*(hot?1.25:1);
      // what is older is thinner: it draws together towards the way of the tip
      for(let j=0;j<4;j++){const u=j===3?1:j===2?.93-.05*age:j===1?.62+.24*age:.12+.6*age;for(const [n,c] of[[0,'x'],[1,'y'],[2,'z']])tp[o+j*3+n]=A[c]+(B[c]-A[c])*u}
      tc[o]=tc[o+1]=tc[o+2]=0;tc[o+3]=.20*g+.10*w;tc[o+4]=(hot?.05:.015)*g+.04*w;tc[o+5]=.01*g+.02*w;tc[o+6]=(hot?1.0:.62)*g+.5*w;tc[o+7]=(hot?.32:.09)*g+.42*w;tc[o+8]=.03*g+.30*w;tc[o+9]=.75*g+.9*w;tc[o+10]=.42*g+.85*w;tc[o+11]=.22*g+.75*w}tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true}}}
