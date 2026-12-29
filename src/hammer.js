// ===== the hammer of a smith: a thing with weight, held with two hands. How it is carried, lifted and brought down
// everything is told in the space of the body: x to the right hand, y up, z ahead. B is the end of the shaft, D is where the shaft points,
// s is the place of the right hand on it: it slides towards the head to lift and back to the end to strike
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI,min,max,exp,hypot}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},lp=(a,b,k)=>a+(b-a)*k;
export const LEN=.94;
const N3=v=>{const l=1/(hypot(...v)||1);return v.map(q=>q*l)};
// ---- how it rests: on the shoulder when he walks, across the body when he means to use it
const CARRY={B:[.12,1.17,.35],D:[.24,.66,-.71],s:.17,one:1,tilt:.02,ty:.05,tz:-.02,hx:0,y:0,st:0},READY={B:[-.2,.84,.24],D:[.5,.66,.56],s:.42,tilt:.07,ty:.12,tz:0,hx:0,y:-.025,st:0};
// ---- the blows: [time, key, how it gets there]. in: gathers speed, out: spends it, sm: both
const K=(B,D,s,o={})=>({B,D,s,tilt:0,ty:0,tz:0,hx:0,y:0,st:0,...o});
const over=(hy,dy,tl,yb)=>[[0,READY],[.17,K([-.14,.98,.3],[.36,.86,.2],.56,{tilt:.02,ty:.18,y:-.05}),'sm'],[.33,K([.03,1.63,.08],[.2,.62,-.76],.4,{tilt:-.2,ty:.2,hx:-.12,y:.015,st:-.1}),'sm'],[.4,K([.03,1.66,.04],[.16,.48,-.86],.36,{tilt:-.25,ty:.18,hx:-.12,y:.02,st:-.12}),'out'],[.47,K([.0,1.56,.3],[.06,.96,.28],.3,{tilt:-.02,ty:.06,y:.0,st:.4}),'in'],[.535,K([-.02,hy,.38],[.02,dy,1],.2,{tilt:tl,ty:-.06,hx:-.05,y:yb,st:1}),'in'],[.62,K([-.02,hy+.015,.37],[.03,dy+.26,1],.22,{tilt:tl*.85,ty:-.04,y:yb*.8,st:1}),'out'],[.72,K([-.03,hy,.36],[.06,dy+.06,1],.24,{tilt:tl*.8,ty:0,y:yb*.8,st:.9}),'sm'],[1,READY,'sm']];
export const BLOWS={
 // on the anvil: a full swing, a ring, a small rebound
 anvil:{T:.9,hit:.535,k:over(.96,-.02,.3,-.05),N:'x'},
 // into the ground or onto a head
 over:{T:.86,hit:.535,k:over(.88,-.42,.62,-.15),N:'x',dmg:1.5,stun:1.4,reach:2.5,arc:.6},
 // from the right to the left, the hips lead and the arms come last
 side:{T:.74,hit:.5,N:'y',dmg:1,stun:.7,reach:2.4,arc:1.25,k:[[0,READY],[.24,K([.1,1.12,.17],[.76,.3,-.58],.5,{tilt:.04,ty:.8,tz:-.06,y:-.05,st:-.1}),'sm'],[.33,K([.12,1.13,.14],[.68,.3,-.68],.46,{tilt:.03,ty:.9,tz:-.07,y:-.06,st:-.1}),'out'],[.42,K([.06,1.12,.32],[.86,.14,.48],.34,{tilt:.1,ty:.3,y:-.06,st:.5}),'in'],[.5,K([-.02,1.1,.38],[.12,.02,1],.22,{tilt:.14,ty:-.2,tz:.03,y:-.06,st:1}),'lin'],[.6,K([-.12,1.12,.3],[-.88,.16,.42],.22,{tilt:.1,ty:-.75,tz:.07,y:-.05,st:1}),'out'],[.72,K([-.13,1.16,.24],[-.86,.34,-.2],.24,{tilt:.05,ty:-.85,tz:.06,y:-.03,st:.8}),'out'],[1,READY,'sm']]},
 // the axe into a standing trunk: from over the right shoulder, slanting down to the height of the hips; the blade bites and stops in the wood, then he works it free
 chop:{T:.95,hit:.56,N:'y',dmg:1.2,stun:.8,reach:2.4,arc:1,k:[[0,READY],[.28,K([.2,1.42,.06],[.42,.6,-.68],.46,{tilt:-.1,ty:.6,tz:-.05,y:.01,st:-.15}),'sm'],[.4,K([.22,1.46,.04],[.38,.66,-.65],.44,{tilt:-.12,ty:.65,tz:-.05,y:.015,st:-.15}),'out'],[.49,K([.1,1.27,.3],[.62,.42,.66],.34,{tilt:.05,ty:.25,y:-.02,st:.5}),'in'],[.56,K([-.04,1.0,.42],[.5,-.05,.86],.24,{tilt:.26,ty:-.12,tz:.03,y:-.07,st:1}),'in'],[.7,K([-.04,1.0,.41],[.49,-.08,.87],.24,{tilt:.27,ty:-.13,tz:.03,y:-.075,st:1}),'out'],[.8,K([0,1.06,.34],[.5,.12,.85],.28,{tilt:.16,ty:-.02,y:-.05,st:.8}),'sm'],[1,READY,'sm']]},
 // and the same from the left shoulder, so the notch opens from both sides
 chopb:{T:.95,hit:.56,N:'y',flip:1,dmg:1.2,stun:.8,reach:2.4,arc:1,k:[[0,READY],[.28,K([-.16,1.42,.08],[-.42,.6,-.68],.36,{tilt:-.1,ty:-.6,tz:.05,y:.01,st:-.15}),'sm'],[.4,K([-.18,1.46,.06],[-.38,.66,-.65],.35,{tilt:-.12,ty:-.65,tz:.05,y:.015,st:-.15}),'out'],[.49,K([-.08,1.27,.3],[-.62,.42,.66],.3,{tilt:.05,ty:-.25,y:-.02,st:.5}),'in'],[.56,K([.02,1.0,.42],[-.5,-.05,.86],.24,{tilt:.26,ty:.12,tz:-.03,y:-.07,st:1}),'in'],[.7,K([.02,1.0,.41],[-.49,-.08,.87],.24,{tilt:.27,ty:.13,tz:-.03,y:-.075,st:1}),'out'],[.8,K([0,1.06,.34],[-.5,.12,.85],.26,{tilt:.16,ty:.02,y:-.05,st:.8}),'sm'],[1,READY,'sm']]},
 // and back: the weight that went left is used again
 back:{T:.78,hit:.5,N:'y',flip:1,dmg:1.1,stun:.8,reach:2.4,arc:1.25,k:[[0,READY],[.24,K([-.12,1.16,.22],[-.84,.36,-.28],.3,{tilt:.04,ty:-.82,tz:.06,y:-.05,st:-.1}),'sm'],[.32,K([-.13,1.17,.2],[-.76,.38,-.44],.28,{tilt:.03,ty:-.9,tz:.07,y:-.06,st:-.1}),'out'],[.42,K([-.1,1.12,.32],[-.8,.1,.55],.26,{tilt:.1,ty:-.35,y:-.06,st:.5}),'in'],[.5,K([-.02,1.08,.38],[-.02,.0,1],.24,{tilt:.15,ty:.15,tz:-.03,y:-.07,st:1}),'lin'],[.61,K([.08,1.14,.32],[.84,.3,.35],.3,{tilt:.08,ty:.7,tz:-.06,y:-.05,st:1}),'out'],[1,READY,'sm']]}};
const mix=(a,b,k)=>{const o={};for(const q in b){const x=a[q]??0,y=b[q];o[q]=Array.isArray(y)?y.map((v,i)=>lp(x[i],v,k)):typeof y==='number'?lp(x,y,k):y}return o};
const EASE={in:k=>k*k*(.6+.4*k),out:k=>1-(1-k)*(1-k),sm,lin:k=>k};
export function at(blow,u){const L=BLOWS[blow].k;let i=1;while(i<L.length-1&&u>L[i][0])i++;const a=L[i-1],b=L[i],k=cl((u-a[0])/(b[0]-a[0]));return mix(a[1],b[1],EASE[b[2]||'sm'](k))}
// the plane a slanting blow really goes through: its normal, worked out once from where the head is just before it lands. The edge of an axe has to lead, not its butt
const normal=n=>{const b=BLOWS[n];if(b.n3)return b.n3;const hd=u=>{const p=at(n,u),d=N3(p.D);return[0,1,2].map(i=>p.B[i]+d[i]*LEN*(1-p.s))},p=hd(b.hit-.05),q=hd(b.hit),v=N3(q.map((x,i)=>x-p[i])),d=N3(at(n,b.hit).D);return b.n3=N3([d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]])};
// ---- the state of the hammer in someone's hands
export function makeHammer(){return{w:0,b:null,P:null,sh:0,ring:0}}
// h: state, dt, o: {ready 0..1: he means to use it, sp: how fast he walks, ph: phase of the step}. Gives a pose for foes.js
export function hold(h,dt,o={}){const go=cl((o.sp||0)/3),t=performance.now()/1000;h.r=(h.r||0)+((o.ready?1:0)-(h.r||0))*min(1,dt*(o.ready?7:2.4));
 let q=mix(CARRY,READY,sm(h.r));const c=Math.cos((o.ph||0)*2*PI*2);q.B[1]+=.012*c*go+.006*sin(t*1.7);q.D[0]+=.03*sin(t*.9);q.D[1]+=.05*c*go;let two=h.r;
 if(h.b){h.b.u=min(1,h.b.u+dt/BLOWS[h.b.n].T);const p=at(h.b.n,h.b.u),k=h.b.u<.12?sm(h.b.u/.12):h.b.u>.9&&!o.ready?1:1;q=mix(q,p,k);two=max(two,k);h.r=1;if(h.b.u>=1){h.last=h.b.n;h.b=null}}
 // what is heavy does not follow at once: a spring between the wish and the thing
 const f=min(1,dt*(h.b?38:14));if(!h.P)h.P=q;else h.P=mix(h.P,q,f);const p=h.P;const D=N3(p.D),R=i=>p.B[i]+D[i]*LEN*p.s,Lh=i=>p.B[i]+D[i]*LEN*.1;h.D=D;h.B=p.B;h.two=two;
 return{w:1,tilt:p.tilt,ty:p.ty,tz:p.tz,hx:p.hx,y:p.y,step:p.st,jaw:h.b?.12:.02,soft:h.b?1:0,hold:{a:two>.5?[Lh(0),Lh(1),Lh(2)]:null,b:[R(0),R(1),R(2)],d:D,w:1}}}
export const strike=(h,n)=>{h.b={n,u:0};return BLOWS[n]};
// ---- the thing itself
export function hammerMesh(){const g=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x6b4526,roughness:.82}),dark=new THREE.MeshStandardMaterial({color:0x2e1c10,roughness:.95}),iron=new THREE.MeshStandardMaterial({color:0x4a4c52,roughness:.5,metalness:.55}),worn=new THREE.MeshStandardMaterial({color:0x9a9ea6,roughness:.24,metalness:.95});
 const add=(m,s,y=0,x=0,z=0)=>{const o=new THREE.Mesh(m,s);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o},L=(p,n=12)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
 // the shaft swells where the hands hold it
 add(L([[0,-.015],[.022,-.012],[.027,0],[.024,.03],[.0205,.12],[.0225,.3],[.0215,.5],[.019,.7],[.02,LEN-.02],[.017,LEN+.03],[0,LEN+.035]]),wood);
 for(let i=0;i<7;i++){const r=add(new THREE.TorusGeometry(.0225,.0055,5,12),dark,.05+i*.019);r.rotation.x=PI/2+.12*(i%2?1:-1)}
 // the head: eight faces, narrower at the waist, polished where it strikes. Its long side lies along z
 const oct=(r1,r2,h)=>{const q=new THREE.CylinderGeometry(r1,r2,h,8);q.rotateY(PI/8);q.rotateX(PI/2);return q},hd=new THREE.Group();hd.position.y=LEN-.055;g.add(hd);const h=(m,s,z)=>{const o=new THREE.Mesh(m,s);o.position.z=z;o.castShadow=true;hd.add(o)};
 h(new THREE.BoxGeometry(.088,.094,.13),iron,0);for(const q of[-1,1]){h(oct(q>0?.056:.046,q>0?.046:.056,.05),iron,q*.085);h(oct(.058,.058,.05),iron,q*.132);h(oct(q>0?.053:.058,q>0?.058:.053,.012),worn,q*.162)}
 for(const q of[-1,1])h(new THREE.BoxGeometry(.094,.1,.012),dark,q*.052);add(new THREE.BoxGeometry(.05,.014,.012),worn,LEN+.034);
 // twenty small pieces become four
 const by=new Map();g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry;q.applyMatrix4(o.matrixWorld);(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(q)});g.clear();for(const [m,l] of by){const o=new THREE.Mesh(mergeGeometries(l),m);o.castShadow=true;g.add(o)}
 return g}
const X=new THREE.Vector3(),Y=new THREE.Vector3(),Zv=new THREE.Vector3(),M4=new THREE.Matrix4();
// puts the thing where the hands hold it. p, yaw, s: the body in the world
export function place(m,h,p,yaw,s=1,hand=null){if(!h.D)return;const c=cos(yaw),n=sin(yaw),W=(o,v)=>o.set(v[0]*c+v[2]*n,v[1],-v[0]*n+v[2]*c);W(Y,h.D);// the face looks where the blow goes: in the plane of the swing
 const bl=h.b&&BLOWS[h.b.n],pl=bl&&bl.N==='y'?1:0;h.pl=(h.pl||0)+(pl-(h.pl||0))*.25;if(pl)h.nn=normal(h.b.n);const nn=h.nn||[0,-1,0],kp=h.pl;W(X,[1-kp+nn[0]*kp,nn[1]*kp,nn[2]*kp]);Zv.crossVectors(X,Y).normalize();X.crossVectors(Y,Zv).normalize();M4.makeBasis(X,Y,Zv);m.quaternion.setFromRotationMatrix(M4);m.scale.setScalar(s);
 // it hangs in the right palm: hand is where that palm really is now
 if(hand)m.position.copy(hand).addScaledVector(Y,-LEN*h.P.s*s);else{W(Zv,h.B);m.position.set(p.x+Zv.x*s,p.y+Zv.y*s,p.z+Zv.z*s)}}
export const headAt=(m,o)=>m.localToWorld(o.set(0,LEN-.055,.15));
