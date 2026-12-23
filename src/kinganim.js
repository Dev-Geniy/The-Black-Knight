import * as THREE from 'three';
import {scene,basic} from './world.js';
import {makeBow} from './bow.js';
// The sword leads and the hands follow it: poses describe where the grip is and where the blade points, the arms are solved from that.
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,k)=>a+(b-a)*k,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},cl=(x,a,b)=>Math.max(a,Math.min(b,x));
// p grip, d blade direction, x cutting edge, l left hand on the grip, r right hand
const POSE={
 plant:{p:[0,1.13,.4],d:[0,-1,.02],x:[1,0,0],l:1,r:1},
 lift:{p:[0,1.5,.42],d:[0,-1,.05],x:[1,0,0],l:1,r:1},
 side:{p:[-.44,1.1,.26],d:[.05,-1,.04],x:[1,0,.3],l:0,r:1},
 run:{p:[-.43,.95,-.02],d:[-.2,-.5,-.84],x:[0,.86,-.5],l:0,r:1},
 drag:{p:[-.47,1.02,.08],d:[-.3,-.665,-.685],x:[0,.7,-.66],l:0,r:1},
 rest:{p:[-.41,1.13,.44],d:[0,-1,.02],x:[1,0,0],l:0,r:1,hip:1},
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
for(const s of[...SWING,SLAM,FLICK]){s.f=s.k.map(q=>[...q[1],...V(...q[2]).normalize().toArray(),q[3],q[4],q[5]||0,q[6]||0]);
  // slope at every key: runs through where the motion goes on, rests where it turns or holds
  s.m=s.f.map((v,i)=>v.map((x,c)=>{const a=s.f[i-1],b=s.f[i+1];if(!a||!b||(b[c]-x)*(x-a[c])<=0)return 0;const m=(b[c]-a[c])/(s.k[i+1][0]-s.k[i-1][0]),l=3*Math.min(Math.abs((b[c]-x)/(s.k[i+1][0]-s.k[i][0])),Math.abs((x-a[c])/(s.k[i][0]-s.k[i-1][0])));return Math.sign(m)*Math.min(Math.abs(m),l)}))}
const flow=(s,t,o)=>{const K=s.k;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=cl((t-K[i][0])/h,0,1),u2=u*u,u3=u2*u,A=s.f[i],B=s.f[i+1],m=s.m[i],n=s.m[i+1];for(let c=0;c<10;c++)o[c]=(2*u3-3*u2+1)*A[c]+(u3-2*u2+u)*h*m[c]+(3*u2-2*u3)*B[c]+(u3-u2)*h*n[c];return o};
const pose1={p:[-.3,1.6,.6],d:[0,.5,.8],x:[0,1,.2],l:0,r:1};
const tV=V(0,0,0),tA=V(0,0,0),tB=V(0,0,0),tC=V(0,0,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),qf=new THREE.Quaternion(),m4=new THREE.Matrix4();
function reach(arm,target,pole,w){if(w<=.001)return;const R=arm.rest||(arm.rest=(()=>{const a=arm.joint.position.clone(),b=V(arm.end[0],arm.end[1],0);return{L1:a.length(),L2:b.length()-.03,a:a.normalize(),b:b.normalize()}})());
  tV.copy(target).sub(arm.position);const d=cl(tV.length(),.2,R.L1+R.L2-.004);tV.normalize();const c=(R.L1*R.L1+d*d-R.L2*R.L2)/(2*R.L1*d),s=Math.sqrt(Math.max(0,1-c*c));
  tA.copy(pole).addScaledVector(tV,-pole.dot(tV)).normalize();tB.copy(tV).multiplyScalar(R.L1*c).addScaledVector(tA,R.L1*s); // elbow
  tC.copy(tV).multiplyScalar(d).sub(tB).normalize();tB.normalize();q1.setFromUnitVectors(R.a,tB);q2.setFromUnitVectors(R.b,tC);q2.premultiply(qf.copy(q1).invert());arm.quaternion.slerp(q1,w);arm.joint.quaternion.slerp(q2,w)}
const basis=(d,x,out)=>{const Y=tA.copy(d).normalize(),X=tB.copy(x).addScaledVector(Y,-x.dot(Y));if(X.lengthSq()<1e-5)X.set(Y.y,-Y.x,.01);X.normalize();tC.crossVectors(X,Y);m4.makeBasis(X,Y,tC);return out.setFromRotationMatrix(m4)};
// light trail drawn from the real path of the blade
const TN=96,tg=new THREE.BufferGeometry(),tp=new Float32Array(TN*6),tc=new Float32Array(TN*6);tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('color',new THREE.BufferAttribute(tc,3));{const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix)}
const trail=new THREE.Mesh(tg,basic(0xffffff,{vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));trail.frustumCulled=false;trail.visible=false;scene.add(trail);const path=[];
export function makeKing(king){const {body,armL,armR,legL,legR,head,sword}=king;body.add(sword);const bow=makeBow(body);king.bow=bow;
  const st={bo:[0,0,0,0],p:V(...POSE.guard.p),q:new THREE.Quaternion(),l:1,r:1,still:0,half:0,aim:0,bag:[],long:'',longT:0,hl:V(.1,1.1,.3),dash:0,fly:0,lead:1,was:false,plant:0,planted:false,alert:0,lean:0,yaw:0,look:0,nod:0,gaze:0,gazeT:3,step:0,side:0,phase:0},gp=V(0,0,0),gq=new THREE.Quaternion(),pv=V(0,0,0),dv=V(0,0,0),xv=V(0,0,0),pole=V(0,0,0),hR=V(0,0,0),hL=V(0,0,0),ft=V(0,0,0);basis(V(...POSE.guard.d),V(...POSE.guard.x),st.q);
  const bd=V(0,0,1),bA=V(0,0,0),bB=V(0,0,0),bqA=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,.62)),bqB=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)));
  const im=new THREE.Matrix4(),plant=v=>{body.updateMatrix();return v.applyMatrix4(im.copy(body.matrix).invert())};
  const go=(P,k,dt)=>{st.pose=P;pv.set(...P.p);basis(dv.set(...P.d),xv.set(...P.x),gq);const e=1-Math.exp(-k*dt);st.p.lerp(pv,e);st.q.slerp(gq,e);st.l+=(P.l-st.l)*e;st.r+=(P.r-st.r)*e};
  const at=(k,t)=>{let i=0;while(i<k.length-1&&t>k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)];return[a,b,b===a?0:cl((t-a[0])/(b[0]-a[0]),0,1)]};
  // o: dt, speed, yaw, grounded state from the game; returns what happened this frame
  return{st,update(o){const {dt,speed,yaw,S,time}=o,ev={};let dy=yaw-st.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));st.yaw=yaw;st.lean+=(cl(dy/Math.max(dt,.001)*.045,-.2,.2)-st.lean)*Math.min(1,dt*7);
    // the pace: feet stay where they are put, the body glides level above them
    const v=speed/1.2,walk=speed>.4&&!(S.dash>0),amt=walk?Math.min(1,speed/2.2):0;S.amp+=(amt-S.amp)*Math.min(1,dt*(walk?8:6));const f0=.62+.31*Math.min(v,5);if(walk)st.f=f0;S.walk+=dt*Math.PI*2*(walk?f0:(st.f||1)*S.amp*.6);
    const a=S.amp,w=S.walk,s=Math.sin(w),c=Math.cos(w),half=Math.min(.5,v*.54/f0/2);st.half+=(half-st.half)*Math.min(1,dt*10);
    const swing=S.slash>0&&S.swing?S.swing:null,t=swing?1-S.slash/swing.T:0;st.alert=swing?1.6:Math.max(0,st.alert-dt);st.gait=walk?(st.gait||0)+dt:0;
    const breath=Math.sin(time*1.35);
    [[legL,0],[legR,Math.PI]].forEach(([l],i)=>{const side=i?-1:1;l.rotation.set(0,0,-l.spread*.45+side*.035*(1-a));l.joint.rotation.set(0,0,0)});
    // weight: the body sinks into every step, rolls over the standing leg, the shoulders turn against the hips, the helm stays level and a little lowered
    {const ac=cl((speed-(st.v0??speed))/Math.max(dt,.004),-14,14);st.v0=speed;st.ac=(st.ac||0)+(ac-(st.ac||0))*Math.min(1,dt*6);st.tire=Math.max(0,(st.tire||0)-dt*.14)}
    const slow=a*(1-Math.min(1,Math.max(0,v-4.4)/5)),cp=((w/Math.PI)%1+1)%1,dip=Math.exp(-cp*4.2)*Math.sin(Math.min(1,cp*2.4)*Math.PI),pant=Math.sin(time*3.5)*(st.tire||0)*(1-a);
    body.position.set(s*.026*slow,-.05*a-dip*.034*slow+breath*.007*(1-a)+pant*.008,0);body.rotation.set(.03*a+dip*.022*slow+cl(st.ac*.011,-.09,.12)+pant*.022,s*.02*a+c*.085*slow,-st.lean*.16*a-s*.02*slow);head.rotation.set(.035*a-dip*.02*slow-pant*.03,-s*.02*a-c*.07*slow,s*.014*slow);
    armL.rotation.set(c*.3*a+breath*.01+pant*.05,0,-armL.spread*(.35*a+.25)+.12*a+pant*.03);armL.joint.rotation.set(-.24*a+.14*a*c-.12*(1-a),0,0);armR.rotation.set(0,0,0);armR.joint.rotation.set(0,0,0);
    const ph=((w/(Math.PI*2))%1+1)%1,f=ph<.5?1:0;if(a>.5&&f!==st.step){st.step=f;ev.step=true}
    // soles: a stance that slides back exactly as fast as the king moves, then a clear lift forward
    st.foot=(l,off)=>{const p=((ph+off)%1+1)%1,H=st.half;let zf,y;if(p<.54)zf=H-2*H*p/.54,y=0;else{const q=(p-.54)/.46,e=q*q*(3-2*q);zf=-H+2*H*e;y=Math.sin(q*Math.PI)*(.13+.05*Math.min(1,v/4))*(1-.25*q)}return[zf,y]};
    const N=S.nuke,bw=!!N&&!S.room&&(N.st==='aim'||N.st==='draw'||N.st==='fly'&&N.t<.5);st.bw=(st.bw||0)+((bw?1:0)-(st.bw||0))*Math.min(1,dt*(bw?11:7));st.el=(st.el||.5)+((N&&N.st!=='aim'?1.13:.62)-(st.el||.5))*Math.min(1,dt*7);st.pull=N&&N.st==='draw'?Math.max(st.pull||0,sm(N.t/.52)):N&&N.st==='aim'?(st.pull||0)+(.3-(st.pull||0))*Math.min(1,dt*6):(st.pull||0)*Math.exp(-dt*38);
    if(bw){// the left shoulder turns to the target, the string comes to the cheek
      st.still=0;st.planted=false;st.long='';const k=sm(st.bw),e=st.el,Yw=-.98,L=armL.position,q=.6;bd.set(Math.cos(e)*Math.sin(.98),Math.sin(e),Math.cos(e)*Math.cos(.98));go(POSE.bow,13,dt);const lh=[L.x+bd.x*q-.03,L.y+bd.y*q-.04,L.z+bd.z*q],rr=.16+.52*st.pull;st.pose={...POSE.bow,lh,rh:[lh[0]-bd.x*rr,lh[1]-bd.y*rr,lh[2]-bd.z*rr],rp:[-1,.25,-.5]};
      body.rotation.set(-.12*k*st.pull,Yw*k,0);head.rotation.set(-.42*k*(e/1.13),.86*k,0);body.position.set(0,-.05*k,0);legL.rotation.x-=.3*k;legL.joint.rotation.x+=.24*k;legR.rotation.x+=.3*k;legR.joint.rotation.x+=.1*k;legL.rotation.z+=.06*k;legR.rotation.z-=.08*k}
    else if(S.vk>0||S.aim){// the sword goes to the left hand, the right one reaches over the shoulder
      st.still=0;st.planted=false;st.long='';go(POSE.draw,16,dt);const k=S.vk;body.rotation.y+=-.16*Math.sin(Math.min(1,k*1.3)*Math.PI);head.rotation.y+=.12*Math.sin(Math.min(1,k)*Math.PI)}
    else if(S.down>0){// wounded: down on one knee, holding on to the sword
      st.still=0;st.planted=false;const kn=sm((6-S.down)*3)*sm(S.down*2.2);legL.rotation.set(-1.72*kn,0,.08);legL.joint.rotation.set(1.5*kn,0,0);legR.rotation.set(-.1*kn,0,-.06);legR.joint.rotation.set(1.62*kn,0,0);body.position.set(0,-.45*kn+breath*.012,-.04*kn);body.rotation.set(.3*kn+breath*.02,0,0);go({...POSE.plant,p:[0,1.02+.12*kn,.5-.06*kn],d:[0,-1,-.28*kn]},12,dt);head.rotation.set(.34*kn,0,.05*kn)}
    else if(S.sit){st.still=0;st.planted=false;const n=S.sitPose||0,T=[// lean, turn, tilt, then left leg: hip, open, knee; right leg the same; head: nod, turn, tilt
        [.04,0,0, -1.42,.13,1.36, -1.42,-.13,1.36, .05,0,0],
        [-.17,-.1,.12, -1.36,.24,.7, -1.56,-.36,1.5, .13,.12,-.16],
        [.1,.05,-.02, -1.4,.36,1.3, -1.46,-.3,1.52, -.06,-.08,.05]][n],e=1-Math.exp(-dt*4.5);st.sp=st.sp||[...T];for(let i=0;i<T.length;i++)st.sp[i]+=(T[i]-st.sp[i])*e;const s=st.sp;
      const look=n===0?.22*Math.sin(time*.31):n===1?.12*Math.sin(time*.4):.3*Math.sin(time*.27);
      body.rotation.set(s[0]+breath*.012,s[1],s[2]);body.position.set(Math.sin(s[2])*.95,breath*.006,-Math.sin(s[0])*.95);legL.rotation.set(s[3]-s[0],0,s[4]);legL.joint.rotation.set(s[5],0,0);legR.rotation.set(s[6]-s[0],0,s[7]);legR.joint.rotation.set(s[8]+(n===1?.05*Math.max(0,Math.sin(time*2.1)):0),0,0);head.rotation.set(s[9]-s[0]*.6+breath*.01,s[10]+look,s[11]);go([POSE.sit,POSE.sit1,POSE.sit2][n],6,dt)}
    else if(swing){st.pose=POSE.guard;st.still=0;st.planted=false;if(st.sw!==swing||t<st.pt){st.sw=swing;st.p0=st.p.clone();st.q0=st.q.clone();st.b0=[...st.bo];st.E=st.E||V(0,1,0)}st.pt=t;
      const o=st.o=st.o||new Array(10).fill(0),t0=swing.k[0][0],fr=1-a;
      if(t<t0){const u=t/t0,e=u*u*(3-2*u),K=swing.f[0];pv.set(K[0],K[1],K[2]);st.p.lerpVectors(st.p0,pv,e);st.p.z+=Math.sin(e*Math.PI)*.1;dv.set(K[3],K[4],K[5]);const N1=swing.f[1];xv.set(N1[3]-K[3],N1[4]-K[4],N1[5]-K[5]);basis(dv,xv,gq);st.q.slerpQuaternions(st.q0,gq,e);for(let c=0;c<4;c++)st.bo[c]=lerp(st.b0[c],K[6+c],e);st.E.copy(xv).normalize()}
      else{const x0=dv.set(0,1,0).applyQuaternion(st.q).clone();flow(swing,t,o);st.p.set(o[0],o[1],o[2]);dv.set(o[3],o[4],o[5]).normalize();const E=xv.copy(dv).sub(x0),l=E.length();if(l>.02)st.E.lerp(E.multiplyScalar(1/l),.5).normalize();basis(dv,xv.copy(st.E),gq);st.q.slerp(gq,1-Math.exp(-dt*60));for(let c=0;c<4;c++)st.bo[c]=o[6+c]}
      const [Y,L,Z,C]=st.bo;st.l+=((swing.l??1)-st.l)*Math.min(1,dt*16);st.r=1;let turn=Y;if(swing.spin)turn+=(swing.hop?sm((t-.16)/.4):sm((t-.22)/.56))*Math.PI*2;
      body.rotation.y=turn+s*.05*a;body.rotation.x+=L;body.rotation.z=body.rotation.z*.4+Z;head.rotation.y=swing.spin&&t>.2&&t<.8?0:-Y*.75;head.rotation.x-=L*.55;head.rotation.z=-Z*.6;
      const lun=sm(t/(swing.hit>1?.4:swing.hit*.95))*(1-sm((t-.78)/.22))*fr*({slam:1.3,chop:1.2,thrust:1.35,leap:1.15,flick:.45}[swing.n]||1);st.air=swing.hop?Math.max(0,Math.sin(Math.PI*cl((t-.19)/.45,0,1))):0;
      body.position.y+=-C*(.55+.45*fr)-.05*lun+st.air*(swing.hop||0);body.position.z+=.12*lun*(swing.narrow?1.7:1)-Math.sin(Math.max(0,L))*.7*Math.min(1,lun);st.lun=lun;st.sp1=t}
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
    else{// standing: raise the sword, drive it into the ground, rest both hands on it
      st.still+=dt;const b=1-a;if(S.cheer>0&&!S.room){st.planted=false;st.still=0;go(POSE.up,11,dt);armL.rotation.z+=.2;head.rotation.set(-.22,0,0);body.rotation.x-=.06}
      else{const wait=S.inMenu?.5:7;if(st.still<wait){st.long='';st.planted=false;go(POSE.ease,6,dt);const sway=Math.sin(time*.55);body.position.x=sway*.014*b;body.rotation.z=-sway*.012*b;body.rotation.y=.12*b;head.rotation.y=-.1*b}
      else{if(!st.long||(st.longT-=dt)<=0){// the sword in the ground comes back between all other poses
          if(st.long!=='plant'){st.long='plant';st.longT=13+Math.random()*7}else{if(!st.bag.length)st.bag=['rest','shoulder','inspect','visor','side','rest','vigil','point'].sort(()=>Math.random()-.5);st.long=st.bag.shift();st.longT={rest:11,visor:3.2,point:3.6,inspect:7.5,vigil:8,shoulder:12,side:12}[st.long]}st.t0=st.still;if(st.long!=='side')st.planted=false}
        const n=st.long,t=st.still-st.t0;
        if(n==='plant'){if(!st.planted){if(t<.5)go(POSE.lift,8,dt);else{go({...POSE.plant,p:[0,1.06,.4]},30,dt);if(st.p.y<1.17){st.planted=true;ev.plant=true;st.nod=1}}}else go(POSE.plant,10,dt)}
        else go(n==='side'&&t<.35?{...POSE.side,p:[-.25,1.42,.36]}:n==='rest'&&t<.45?{...POSE.rest,p:[-.36,1.5,.44]}:n==='visor'&&t>2.4?POSE.ease:POSE[n],n==='point'?7:5,dt);
        const e=sm(t/.8);if(n==='shoulder'){body.rotation.y=.16*e;body.position.x=.03*e;head.rotation.y=-.1*e;legL.rotation.z+=.06*e}
        if(n==='inspect'){st.gaze=.55*Math.sin(t*.8);st.gazeT=1;st.p.y+=Math.sin(t*.8)*.0006;body.rotation.x+=.05*e}
        if(n==='side'){armL.rotation.x+=.1*e;armL.rotation.z+=.16*e;armL.joint.rotation.x-=.5*e;body.position.x=-.03*e;body.rotation.z=.025*e}
        if(n==='rest'){if(!st.rested&&t>.62){st.rested=1;ev.plant=true;st.nod=.8}body.rotation.y=-.1*e;body.position.x=-.035*e;body.rotation.z=.028*e;head.rotation.y=.16*e;legL.rotation.x-=.26*e;legL.joint.rotation.x+=.3*e;legL.rotation.z+=.07*e;legR.rotation.x+=.05*e}else st.rested=0;
        if(n==='visor'){st.gaze=.1;st.gazeT=1;st.bow=.22*e*(t>2.4?0:1);body.rotation.y=.08*e}
        if(n==='vigil'){st.gaze=0;st.gazeT=1}if(n==='point'){st.gaze=0;st.gazeT=1;body.rotation.y=.3*e;head.rotation.y=-.2*e;legL.rotation.x-=.22*e;legL.joint.rotation.x+=.2*e;legR.rotation.x+=.14*e}
        st.bow=(st.bow||0)+((n==='inspect'?.3:n==='vigil'?.2:n==='plant'?.04:0)-(st.bow||0))*Math.min(1,dt*3)}
        if((st.gazeT-=dt)<0){st.gazeT=2.4+Math.random()*3.6;st.gaze=Math.random()<.4?0:(Math.random()-.5)*1.1}
      st.nod=Math.max(0,st.nod-dt*3);st.look+=(st.gaze-st.look)*Math.min(1,dt*2);for(const [l,q] of[[legL,1],[legR,-1]]){l.rotation.z+=q*.075*b;l.rotation.x-=.02*b}
      body.position.y+=-.012-Math.sin(st.nod*Math.PI)*.05;body.rotation.x+=-.03*b+Math.sin(st.nod*Math.PI)*.12;head.rotation.set(.04+(st.bow||0)+Math.sin(st.nod*Math.PI)*.08+breath*.008,st.look+head.rotation.y,0)}}
    if(st.still<.02)st.bow=0;if(st.still<.02)st.look*=Math.exp(-dt*4);
    st.was=S.dash>0;
    if(!swing){const e=Math.exp(-dt*10),b=st.bo;for(let c=0;c<4;c++)b[c]*=e;if(Math.abs(b[0])+Math.abs(b[1])>.004){body.rotation.y+=b[0];body.rotation.x+=b[1];body.rotation.z+=b[2];body.position.y-=b[3]*.5;head.rotation.y-=b[0]*.75;head.rotation.x-=b[1]*.5}}
    // legs of the walk are solved last, so the feet do not slide whatever the body does
    if(a>.01&&!S.sit&&!(S.down>0)&&st.dash<.5&&st.fly<.3){const W=sm(a)*(1-st.dash*2>0?1-st.dash*2:0);[[legL,0],[legR,.5]].forEach(([l,o],i)=>{const [zf,y]=st.foot(l,o);plant(ft.set(l.position.x*.82,y+.03,zf));reach(l,ft,pole.set((i?-1:1)*.05,.1,1),W)})}
    if(st.dash>.02&&!S.sit&&!(S.down>0)&&st.lg){const d=sm(st.dash*2.2)*(1-sm(st.fly*1.4));[[st.lg[0],.03,.66],[st.lg[1],.09,-.72]].forEach(([l,y,zz])=>{plant(ft.set(l.position.x*.8,y,zz));reach(l,ft,pole.set(0,.15,1),d)})}
    // the step of a strike: one foot travels forward low over the ground and lands with the blade, the other pushes off
    if(!swing){st.lun=0;st.air=0}else if(st.lun>.01||st.air>0){const u=st.lun,W=Math.min(1,u*2.2)*(1-sm(st.air*3)),q=cl((st.sp1-.12)/Math.max(.1,Math.min(.5,swing.hit)-.14),0,1),lift=Math.sin(q*Math.PI)*.13*(1-a);
      [[legL,0],[legR,1]].forEach(([l,i])=>{const f=(swing.ff||0)===i;plant(ft.set(l.position.x*(.9+.5*u),f?.03+lift:.05+.05*u,(f?.46:-.44)*u));reach(l,ft,pole.set((i?-1:1)*.28,.1,1),W);if(st.air>0){const A=sm(st.air*1.6);l.rotation.x=lerp(l.rotation.x,f?-1.25:-.2,A);l.joint.rotation.x=lerp(l.joint.rotation.x,f?1.5:1.25,A)}})}
    // the helm turns to whoever comes closer
    {const want=o.look==null||S.aim||S.sit||S.down>0||S.nuke||S.dash>0?0:cl(o.look,-.95,.95);st.tr=(st.tr||0)+(want-(st.tr||0))*(1-Math.exp(-dt*5));if(!swing||!swing.spin)head.rotation.y+=st.tr*(swing?.3:1);if(swing)st.tire=Math.min(1,(st.tire||0)+dt*.22)}
    // ---- the sword and the arms
    sword.position.copy(st.p);sword.quaternion.copy(st.q);const free=S.throwT>0;
    dv.set(0,1,0).applyQuaternion(st.q);const down=dv.y<-.7;hR.copy(st.p).addScaledVector(dv,down?-.1:.05);hL.copy(st.p).addScaledVector(dv,down?-.03:-.11);if(down){hR.x-=.03;hL.x+=.035;hR.z-=.02;hL.z-=.02}
    // the free hand: on the hip, along the blade, or on the grip
    if(st.pose.hip)xv.set(.33,1.0,.1);else if(st.pose.blade)xv.copy(st.p).addScaledVector(dv,st.pose.blade).add(gp.set(0,-.05,.02));else xv.copy(hL);if(st.pose.solo)0;else if(swing||a>.2||down&&!st.pose.hip)st.hl.copy(xv);else st.hl.lerp(xv,1-Math.exp(-dt*7));const pz=st.pose.hip?-.9:-.35;if(st.pose.lh)st.hl.lerp(xv.set(...st.pose.lh),1-Math.exp(-dt*9));st.hr=st.hr||V(0,1.1,.3);st.rw=(st.rw||0)+((st.pose.rh?1:0)-(st.rw||0))*(1-Math.exp(-dt*7));if(st.pose.rh)st.hr.set(...st.pose.rh);if(st.rw>.01)hR.lerp(st.hr,st.rw);
    const dk=S.vk||0;{const b=sm((dk-.42)/.5),g2=king.back;bA.set(0,1.3,-.25);bB.set(-.2,1.47,.4);const up=Math.sin(b*Math.PI);g2.position.lerpVectors(bA,bB,b);g2.position.x-=.2*up;g2.position.y+=.34*up;g2.quaternion.copy(bqA).slerp(bqB,b);if(dk>0){const a2=sm(dk/.38);gp.set(0,.2,.09).applyQuaternion(g2.quaternion).add(g2.position);hR.lerp(gp,a2);}}
    reach(armR,hR,st.pose.rp?pole.set(...st.pose.rp):pole.set(-.9,-.35,-.35),dk>0?1:st.r);if(!free)reach(armL,st.hl,pole.set(.9,-.35*(st.pose.hip?-.2:1),pz),sm(st.l));else{const k=S.throwT/.3;armL.rotation.set(-.3-2.3*k,0,-.1);armL.joint.rotation.set(-1.4*k,0,0)}
    sword.visible=true;bow.g.visible=st.bw>.04;if(bow.g.visible){bow.g.position.copy(st.hl);basis(bA.set(0,-bd.z,bd.y).addScaledVector(bd,-(bA.dot(bd))).normalize(),bB.set(1,0,0),gq);im.lookAt(bd,bA.set(0,0,0),bB.set(0,1,0));bow.g.quaternion.setFromRotationMatrix(im);bow.g.scale.setScalar(.4+.6*sm(st.bw));bow.pull(st.pull||0,bw&&N.st!=='fly')}return ev},
   // after the matrices are final: leave a trail behind the blade
   trail(dt,on,hot=0){const dk=hot?4.6:6;sword.updateWorldMatrix(true,false);const wp=V(0,0,0),wq=new THREE.Quaternion(),ws=V(1,1,1);sword.matrixWorld.decompose(wp,wq,ws);for(const q of path)q[2]-=dt*dk;if(on){const n=st.lp&&path.length?7:1,p0=st.lp||wp,q0=st.lq||wq;for(let i=1;i<=n;i++){const k=i/n,p=p0.clone().lerp(wp,k),q=q0.clone().slerp(wq,k);path.unshift([V(0,(hot?.34:.5)*ws.y,0).applyQuaternion(q).add(p),V(0,(hot?1.5:1.4)*ws.y,0).applyQuaternion(q).add(p),1-dt*dk*(1-k)]);if(path.length>TN)path.pop()}}st.lp=wp;st.lq=wq;while(path.length&&path[path.length-1][2]<=0)path.pop();trail.visible=path.length>1;if(!trail.visible)return;
    for(let i=0;i<TN;i++){const q=path[Math.min(i,path.length-1)],k=i<path.length?q[2]*q[2]:0,w=k*k*k;q[0].toArray(tp,i*6);q[1].toArray(tp,i*6+3);tc.set([.06*k+.1*w,.02*w,0,(hot?1.05:.6)*k+.42*w,(hot?.24:.06)*k+(hot?.46:.36)*w,.02*k+.24*w],i*6)}tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true}}}
