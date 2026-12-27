// ===== the woman by the throne: one skinned body of separate parts (foes/lady.py).  Nothing here is a recording: every frame she is posed anew from
// where the king is, what she is doing and what weighs on her.  +x is her left hand, she looks along +z; everything is in the measures of the clay
import * as THREE from 'three';
import {decode,aside} from './foes.js';
import {cam} from './world.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import DATA from './foes/lady.json';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),E_=new THREE.Euler(),qe=(o,x,y,z)=>o.setFromEuler(E_.set(x,y,z,'YXZ'));
const N=DATA.names,NB=N.length,B={};N.forEach((n,i)=>B[n]=i);const PAR=DATA.par,J=DATA.J.map(p=>V(...p)),OFF=J.map((q,i)=>PAR[i]<0?q.clone():q.clone().sub(J[PAR[i]]));
const SIDE=['L','R'].map((n,i)=>{const o={s:i?-1:1};for(const k of['cla','ua','fa','ha','pau','pa2','sw','th','sh','ft','toe','ey','lid'])o[k]=B[k+n];return o});
// a turn whose z looks along d and whose y leans to p
const M_=new THREE.Matrix4(),X_=V(),Y_=V(),Z_=V();const look=(o,d,p)=>{Z_.copy(d).normalize();X_.crossVectors(p,Z_).normalize();Y_.crossVectors(Z_,X_);return o.setFromRotationMatrix(M_.makeBasis(X_,Y_,Z_))};
const rest=(a,b,p)=>look(QT(),J[b].clone().sub(J[a]),p).invert(),BACK=V(0,0,-1),FORE=V(0,0,1);
for(const e of SIDE){e.D=J[e.fa].clone().sub(J[e.ua]).normalize();e.ua0=rest(e.ua,e.fa,BACK);e.fa0=rest(e.fa,e.ha,BACK);e.ha0=look(QT(),e.D,FORE).invert();e.th0=rest(e.th,e.sh,FORE);e.sh0=rest(e.sh,e.ft,FORE);e.a1=J[e.ua].distanceTo(J[e.fa]);e.a2=J[e.fa].distanceTo(J[e.ha]);e.l1=J[e.th].distanceTo(J[e.sh]);e.l2=J[e.sh].distanceTo(J[e.ft]);e.palm=V(-e.s*.907,-.42,0)}

// ---- the look: the pictures are packed like those of the warriors; k says what a point is made of: 1 skin, 2 hair, 3 eye
const tA={value:null},tN={value:null};let GEO=null,ready=null;
function stuff(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:.9});m.defines={...m.defines,USE_UV:''};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA,tN});s.vertexShader='attribute float kd;varying vec3 vK,vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=vec3(abs(kd-1.)<.5,abs(kd-2.)<.5,kd>2.5);vP=position;');
    s.fragmentShader=`uniform sampler2D tA,tN;varying vec3 vK,vP;vec4 qA,qN;float oc,hs;float h1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 q=fract(sin(vec2(i,i+1.)*12.9898)*43758.547);return mix(q.x,q.y,f)-.5;}
mat3 tfr(vec3 e,vec3 N,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),c=d==0.?0.:inversesqrt(d);return mat3(T*c,B*c,N);}
`+s.fragmentShader.replace('#include <map_fragment>','qA=texture2D(tA,vUv);qN=texture2D(tN,vUv);oc=min(1.,qA.a*2.);diffuseColor.rgb*=qA.rgb*mix(mix(.5,1.,oc),1.,vK.z);hs=0.;if(vK.y>.5){vec2 c=vP.xz-vec2(.012,-.018);float a=atan(c.x,c.y)+.015*sin(vP.y*21.),w=fwidth(a);if(w<.5)hs=h1(a*70.)*.9*smoothstep(.6,.15,w*70.)+h1(a*190.+7.)*.8*smoothstep(.6,.15,w*190.)+h1(a*430.)*.6*smoothstep(.6,.15,w*430.);diffuseColor.rgb*=1.+.7*hs;}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(max(.12,qN.b)+vK.y*(.12+.12*hs),.07,vK.z);').replace('#include <metalnessmap_fragment>','float metalnessFactor=qN.a*.85*(1.-max(vK.x,max(vK.y,vK.z)));')
      .replace('#include <normal_fragment_maps>','{vec3 q=vec3(qN.xy*2.-1.,0.);q.xy*=1.-vK.z;q.z=sqrt(max(.02,1.-dot(q.xy,q.xy)));normal=normalize(tfr(-vViewPosition,normal,vUv)*q);if(vK.y>.5){vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),a=cross(Y,normal),b=cross(normal,X);float D=dot(X,a);normal=normalize(abs(D)*normal+sign(D)*.0009*(dFdx(hs)*a+dFdy(hs)*b));}}')
      // light goes a little way into the skin and comes out red; hair catches it on its edge
      .replace('#include <emissivemap_fragment>','{float f=1.-max(0.,dot(normalize(vViewPosition),normal)),r=f*f*f;totalEmissiveRadiance+=qA.rgb*oc*(.13+vK.x*(vec3(.075,.045,.035)+vec3(.30,.13,.08)*r)+vK.y*vec3(.45,.30,.24)*r+vK.z*.35);}')};
  m.customProgramCacheKey=()=>'lady';return m}
// unpacked once, while the game loads
export const dressLady=S=>ready||(ready=(async()=>{await MeshoptDecoder.ready;const d=decode(DATA),k=new Float32Array(d.N);for(let i=0;i<d.N;i++)k[i]=+DATA.k[i];
  GEO={at:{position:new THREE.BufferAttribute(d.pos,3),normal:new THREE.BufferAttribute(d.nor,4,true),uv:new THREE.BufferAttribute(d.U,2,true),skinIndex:new THREE.BufferAttribute(d.I,4),skinWeight:new THREE.BufferAttribute(d.S,4,true),kd:new THREE.BufferAttribute(k,1)},ix:[]};let a=0;for(const c of DATA.lod){GEO.ix.push(new THREE.BufferAttribute(d.X.slice(a,a+c),1));a+=c}
  const [A,M]=await aside(DATA,S),t=(D,srgb)=>{const q=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.generateMipmaps=true;q.minFilter=THREE.LinearMipmapLinearFilter;q.magFilter=THREE.LinearFilter;q.anisotropy=8;q.needsUpdate=true;return q};tA.value=t(A,true);tN.value=t(M,false);DATA.a=DATA.m=DATA.r=DATA.g=DATA.k=null;for(const f of WAIT)f()})());const WAIT=[];

// ---- what she does with her arms: for each hand where the wrist is (from the joint of the breast; x to her own side), where the blade and the fingers point, where the elbow looks
const H=(p,b,f,e)=>[...p,...b,...f,...e];
const POSE={
 // as in the picture: the left blade stands before her, the right one waits low and aside
 guard:[H([.235,-.205,.235],[.10,.97,.22],[-.25,-.10,.96],[.75,-.65,-.35]),H([.345,-.335,.03],[.38,-.30,.87],[.30,-.90,-.25],[.80,-.10,-.60])],
 calm:[H([.285,-.385,.075],[.10,-.62,.78],[.10,-.86,-.50],[.70,-.10,-.70]),H([.30,-.38,.055],[.14,-.60,.79],[.12,-.86,-.48],[.75,-.10,-.65])],
 // the right blade lies on the shoulder
 shoulder:[H([.285,-.385,.075],[.10,-.62,.78],[.10,-.86,-.50],[.70,-.10,-.70]),H([.195,.035,.215],[.10,.50,-.86],[.02,.84,.54],[.75,-.80,-.05])],
 // both blades are crossed before the breast: so she greets the king
 cross:[H([.075,.085,.255],[-.55,.83,.08],[-.42,-.10,.90],[.85,-.60,-.10]),H([.075,.065,.290],[-.55,.83,.08],[-.42,-.10,.90],[.85,-.60,-.10])]};
const IDLE=['guard','calm','guard','shoulder','calm'];
const sp=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},S_=(x=0)=>({x,v:0});

export function makeLady(parent,{x=0,y=0,z=0,ry=0,scale=1,far=()=>[4.5,11]}={}){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(scale);parent.add(g);const bones=N.map((n,i)=>{const b=new THREE.Bone();b.position.copy(J[i]);g.add(b);return b});
  const Q=N.map(()=>QT()),P=J.map(p=>p.clone()),mat=stuff();let L=[],off=false;
  const hang=()=>{if(L.length||!GEO)return;const inv=J.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)),sk=new THREE.Skeleton(bones,inv);L=GEO.ix.map((ix,i)=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,GEO.at);q.setIndex(ix);q.boundingSphere=new THREE.Sphere(V(0,.95,0),1.5);const m=new THREE.SkinnedMesh(q,mat);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=i===0;m.bind(sk,new THREE.Matrix4());g.add(m);return m});pose(0)};WAIT.push(hang);if(GEO)hang();
  // ---- what is remembered between frames
  let t=random()*50,name='guard',till=7,n=0,greet=0,cool=0,sat=false,near=false,twT=9,tw=0,blink=2,bl=0,sac=0,sx=0,sy=0;
  const arm=[0,1].map(i=>POSE.guard[i].map(v=>S_(v))),yaw=S_(),pit=S_(),tor=S_(),hip=S_(),bow=S_(),hair=[0,1,2,3,4,5,6].map(()=>[S_(),S_()]),cloth=[0,1,2,3,4,5].map(()=>[S_(),S_()]);let hy0=0,hv=0,px0=0,pv=0;
  const q0=QT(),q1=QT(),v0=V(),v1=V(),v2=V(),d=V(),pl=V(),w=V(),kp=V();
  const place=i=>{const p=PAR[i];P[i].copy(OFF[i]).applyQuaternion(Q[p]).add(P[p])},bend=(i,a,b,c)=>{Q[i].copy(Q[PAR[i]]).multiply(qe(q0,a,b,c));place(i)};
  // two bones reach for a point, the joint between them looks at the pole
  const reach=(a,b,c,a0,b0,l1,l2,to,pole)=>{d.copy(to).sub(P[a]);const r=d.length()||1e-4,D=min(r,(l1+l2)*.997);d.multiplyScalar(1/r);const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),sa=sqrt(1-ca*ca);pl.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();P[b].copy(P[a]).addScaledVector(d,l1*ca).addScaledVector(pl,l1*sa);P[c].copy(P[a]).addScaledVector(d,D);look(Q[a],v1.copy(P[b]).sub(P[a]),pl).multiply(a0);look(Q[b],v1.copy(P[c]).sub(P[b]),pl).multiply(b0)};
  const go=(k,T)=>{name=k;till=T};
  function mind(dt,king,sit){// what she is doing now
    t+=dt;till-=dt;cool-=dt;twT-=dt;const far_=king?hypot(king.x-x,king.z-z):99,hi=far_<5.2;
    // the king comes to the throne or sits down on it: she crosses the blades and bows her head
    if((hi&&!near&&cool<=0)||(sit&&!sat)){greet=2.7;cool=30;tw=0;go('cross',2.7)}near=hi||near&&far_<7;sat=sit;if(greet>0)greet-=dt;
    if(till<=0){const was=name;name=IDLE[++n%IDLE.length];if(name===was)name=IDLE[++n%IDLE.length];till=was==='cross'?6:9+random()*7}
    // now and then the right blade makes a turn in her hand
    if(twT<=0&&greet<=0&&(name==='calm'||name==='guard')&&till>2.2){tw=1.15;twT=14+random()*14}if(tw>0)tw=max(0,tw-dt);
    blink-=dt;if(blink<=0){blink=random()<.16?.28:2.2+random()*3.6;bl=.2}bl=max(0,bl-dt);sac-=dt;if(sac<=0){sac=.7+random()*2.2;sx=(random()-.5)*.16;sy=(random()-.5)*.07}}
  function pose(dt,king,sit){const br=sin(t*1.45),br2=sin(t*1.45-.7),wt=sin(t*.37+sin(t*.13)*1.7),G=sm(min(greet,2.7-greet)*2.2);
    // ---- where she looks: the eyes go first, the head follows, then the breast
    let ty=.42*sin(t*.19)+.22*sin(t*.31+2),tp=.02*sin(t*.4);if(king){const dx=king.x-x,dz=king.z-z,l=hypot(dx,dz);if(l<11&&l>.3){const a=wr(atan2(dx,dz)-ry);if(abs(a)<1.95){ty=cl(a,-1.35,1.35);tp=cl(atan2(y+1.62*scale-(king.y+(sit?1.35:1.75)),l),-.4,.5)}}}
    sp(yaw,ty,26,9.5,dt);sp(pit,tp,26,9.5,dt);sp(tor,cl(ty*.30,-.34,.34),9,5.6,dt);sp(bow,G,34,10,dt);
    const kn=name==='shoulder'?-1:1;sp(hip,(name==='guard'?.25:.95*kn)+wt*.35,3.2,3.3,dt);const h=hip.x,ey=cl(ty-yaw.x,-.45,.45)+sx,ep=cl(tp-pit.x,-.25,.25)+sy;
    // ---- hips: the weight lies on one leg, the waist and the shoulders answer it
    P[B.hips].set(h*.026,J[B.hips].y-.036-.006*abs(h)+.0025*br,-.012*bow.x);qe(Q[B.hips],.03+.05*bow.x,tor.x*.35-.10,-h*.062);const T=tor.x*.65+.10;
    bend(B.spine,-.045+.012*br+.09*bow.x,T*.45,h*.055);bend(B.chest,-.03-.018*br+.10*bow.x,T*.55,h*.040);const sum=tor.x;
    const hy=yaw.x-sum,nod=bow.x*.30;bend(B.neck,.05+pit.x*.35-.10*bow.x+nod*.6,hy*.42,-h*.02+.02*sin(t*.5));bend(B.head,-.01+pit.x*.6-.06*bow.x+nod*.7+.006*br2,hy*.56,-h*.025-hy*.06);bend(B.jaw,0,0,0);
    // ---- eyes and lids
    const shut=bl>0?sm(1-abs(bl-.1)/.1):0;for(const e of SIDE){bend(e.ey,ep*.8,ey*.8,0);bend(e.lid,mix(.10+cl(ep,-.1,.25)*.3+.02*bow.x,.74,shut),0,0)}
    // ---- legs: the feet stay where they stand
    SIDE.forEach((e,i)=>{const s=e.s;place(e.th);v0.set(s*(i?.215:.195),J[e.ft].y,i?-.085:.075);v2.set(s*(i?.55:.22),0,1);reach(e.th,e.sh,e.ft,e.th0,e.sh0,e.l1,e.l2,v0,v2);qe(Q[e.ft],0,s*(i?.42:.16),0);bend(e.toe,0,0,0)});
    // ---- arms: every number of the pose is a spring, so a new pose grows out of the old one
    const PZ=POSE[name],cq=Q[B.chest],k=name==='cross'||greet>0?46:19,c=k>30?11.2:7.4;SIDE.forEach((e,i)=>{const s=e.s,a=arm[i],p=PZ[i];for(let j=0;j<12;j++)sp(a[j],p[j],i?k*.88:k,c,dt);
      bend(e.cla,0,s*(.03-.10*bow.x),s*(.012*br+.05*cl(a[1].x+.3)*1.2));place(e.ua);
      // the hands breathe with her and are never quite still
      w.set(s*(a[0].x+.004*sin(t*.8+i*2)),a[1].x+.006*br2,a[2].x+.005*sin(t*.63+i)).applyQuaternion(cq).add(P[B.chest]);v2.set(s*a[9].x,a[10].x,a[11].x).applyQuaternion(cq);reach(e.ua,e.fa,e.ha,e.ua0,e.fa0,e.a1,e.a2,w,v2);
      v0.set(s*a[6].x,a[7].x,a[8].x).applyQuaternion(cq);v2.set(s*a[3].x,a[4].x+.012*sin(t*.9+i),a[5].x).applyQuaternion(cq).normalize();v0.addScaledVector(v2,-v0.dot(v2)).normalize();look(Q[e.ha],v0,v2).multiply(e.ha0);
      place(e.sw);Q[e.sw].copy(Q[e.ha]);if(i&&tw>0){const u=1-tw/1.15;Q[e.sw].multiply(q0.setFromAxisAngle(e.palm,-2*PI*sm(u)));}
      // the plates of the shoulder ride on the arm, each by its own share
      Q[e.pau].copy(Q[e.cla]).slerp(Q[e.ua],.36);place(e.pau);Q[e.pa2].copy(Q[e.cla]).slerp(Q[e.ua],.72);place(e.pa2)});
    // ---- hair and cloth hang by themselves and come after her
    if(dt>0){const nv=(yaw.x-hy0)/dt;hv=nv;hy0=yaw.x;pv=(P[B.hips].x-px0)/dt;px0=P[B.hips].x}const air=.5+.5*sin(t*.53),hp=pit.x+nod*1.3;
    const hang1=(b,s,ax,ay,az)=>{sp(s[0],ax,b===B.hb1?80:46,b===B.hb1?10:6.2,dt);sp(s[1],az,b===B.hb1?80:46,b===B.hb1?10:6.2,dt);Q[b].copy(qe(q1,s[0].x,ay,s[1].x));place(b)};
    const Y=yaw.x,cY=sum;hang1(B.hb1,hair[0],hp*.45,Y*.92,-hv*.03);hang1(B.hb2,hair[1],.02+.012*sin(t*1.1)+max(0,.05*bow.x),mix(cY,Y,.45),-hv*.07+.012*sin(t*.9)*air);hang1(B.hb3,hair[2],.03+.02*sin(t*1.1-.8),mix(cY,Y,.2),-hv*.12+.02*sin(t*.9-.7)*air);
    [[B.hfL,B.hgL,3],[B.hfR,B.hgR,5]].forEach(([a,b,i])=>{hang1(a,hair[i],(pit.x+nod*1.45)*.97,Y*.97,-hv*.02);hang1(b,hair[i+1],-.05-.02*sin(t*1.05+i)-.10*bow.x,mix(cY,Y,.35),-hv*.08+.014*sin(t*.85+i)*air)});
    const hq=tor.x*.35-.10,lift=i=>{const e=SIDE[i];v0.copy(P[e.sh]).sub(P[e.th]);return atan2(v0.z,-v0.y)},f=max(lift(0),lift(1),0),r=max(-lift(0),-lift(1),0);
    [[B.lf1,0,-f*.9-.01,.4],[B.lf2,1,-f*.45,.9],[B.lf3,2,-f*.2,1.3],[B.lb1,3,r*.7+.01,.4],[B.lb2,4,r*.35,.9],[B.lb3,5,r*.15,1.3]].forEach(([b,i,a,m])=>{const s=cloth[i];sp(s[0],a+m*(.014*sin(t*1.3-i*.7)*air),60,7,dt);sp(s[1],m*(-pv*.7+.014*sin(t*.8-i*.6)),60,7,dt);qe(q1,s[0].x,hq,s[1].x);Q[b].copy(q1);place(b)});
    for(let i=0;i<NB;i++){bones[i].position.copy(P[i]);bones[i].quaternion.copy(Q[i])}const cb=bones[B.chest].scale;cb.set(1+.004*br,1,1+.010*br)}
  const A={g,arm,POSE,get name(){return name},get ready(){return!!L.length&&!!tA.value},set off(v){off=v;g.visible=!v},get off(){return off},do(k,T=8){if(k==='greet'){greet=2.7;go('cross',2.7)}else if(k==='twirl'){tw=1.15}else{greet=0;go(k,T)}},
    // king: where the hero stands, in the measures of the hall; sit: he is on the throne
    tick(dt,king,sit){if(off||!L.length)return;dt=min(dt,.1);const D=cam.position.distanceTo(g.getWorldPosition(kp))/scale,f=far(),q=D<f[0]?0:D<f[1]?1:2;L.forEach((m,i)=>m.visible=i===q);mind(dt,king,sit);for(let r=dt;r>1e-5;r-=1/60)pose(min(r,1/60),king,sit)}};
  return A}
