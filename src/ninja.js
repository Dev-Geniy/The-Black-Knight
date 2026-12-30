// ===== the warriors who serve the king: one skinned body of many separate parts (foes/ninja.py), drawn in a call for each distance.
// Nothing here is a recording: a warrior is posed from how he moves, what he aims at and what weighs on him.  +x is his left hand, he looks along +z
import * as THREE from 'three';
import {decode,aside,ground,even} from './foes.js';
import {cam} from './world.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import DATA from './foes/ninja.json';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const N=DATA.names,NB=N.length,W=NB*3+1,B={};N.forEach((n,i)=>B[n]=i);
// the size of some parts against the clay: a smaller head in a tighter hood and flatter shoulders make him look like a man, not a toy (the first ninja of the game)
const BS=N.map(n=>n==='head'?.9:n==='pauL'||n==='pauR'?.93:1);const J=DATA.J,PAR=DATA.par,OFF=J.map((q,i)=>PAR[i]<0?q:q.map((x,j)=>x-J[PAR[i]][j]));
const {hips:HIP,spine:SPI,chest:CHE,neck:NEC,head:HEA,kat:KAT,sc1:SC1,sc2:SC2,sd1:SD1,sd2:SD2,gun:GUN}=B,SIDE=['L','R'].map((n,i)=>({q:i?-1:1,cla:B['cla'+n],ua:B['ua'+n],fa:B['fa'+n],ha:B['ha'+n],fg:B['fg'+n],pau:B['pau'+n],pa2:B['pa2'+n],th:B['th'+n],sh:B['sh'+n],ft:B['ft'+n],toe:B['toe'+n],kc:B['kc'+n],tas:B['tas'+n]}));
// ---- turns in plain numbers
const qm=(o,a,b)=>{const ax=a[0],ay=a[1],az=a[2],aw=a[3],bx=b[0],by=b[1],bz=b[2],bw=b[3];o[0]=ax*bw+aw*bx+ay*bz-az*by;o[1]=ay*bw+aw*by+az*bx-ax*bz;o[2]=az*bw+aw*bz+ax*by-ay*bx;o[3]=aw*bw-ax*bx-ay*by-az*bz;return o};
const qe=(o,x,y,z)=>{const a=sin(x/2),b=sin(y/2),c=sin(z/2),A=cos(x/2),D=cos(y/2),C=cos(z/2);o[0]=a*D*C+A*b*c;o[1]=A*b*C-a*D*c;o[2]=A*D*c+a*b*C;o[3]=A*D*C-a*b*c;return o};
const rv=(o,q,x,y,z)=>{const a=q[0],b=q[1],c=q[2],w=q[3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx;return o};
const nl=(o,a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;let l=0;for(let i=0;i<4;i++){o[i]=a[i]+(b[i]*d-a[i])*t;l+=o[i]*o[i]}l=1/sqrt(l||1);for(let i=0;i<4;i++)o[i]*=l;return o};
const cp=(o,q)=>{o[0]=q[0];o[1]=q[1];o[2]=q[2];o[3]=q[3];return o};
// the turn whose z looks along d and whose y leans to p
const look=(o,dx,dy,dz,px,py,pz)=>{let l=1/(hypot(dx,dy,dz)||1);dx*=l;dy*=l;dz*=l;let x0=py*dz-pz*dy,x1=pz*dx-px*dz,x2=px*dy-py*dx;l=1/(hypot(x0,x1,x2)||1);x0*=l;x1*=l;x2*=l;const y0=dy*x2-dz*x1,y1=dz*x0-dx*x2,y2=dx*x1-dy*x0,t=x0+y1+dz;let s;
  if(t>0){s=.5/sqrt(t+1);o[3]=.25/s;o[0]=(y2-dy)*s;o[1]=(dx-x2)*s;o[2]=(x1-y0)*s}else if(x0>y1&&x0>dz){s=2*sqrt(1+x0-y1-dz);o[3]=(y2-dy)/s;o[0]=.25*s;o[1]=(y0+x1)/s;o[2]=(dx+x2)/s}else if(y1>dz){s=2*sqrt(1+y1-x0-dz);o[3]=(dx-x2)/s;o[0]=(y0+x1)/s;o[1]=.25*s;o[2]=(dy+y2)/s}else{s=2*sqrt(1+dz-x0-y1);o[3]=(x1-y0)/s;o[0]=(dx+x2)/s;o[1]=(dy+y2)/s;o[2]=.25*s}return o};
const inv=q=>[-q[0],-q[1],-q[2],q[3]],unit=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d);return d.map(x=>x/l)},span=(a,b)=>hypot(J[a][0]-J[b][0],J[a][1]-J[b][1],J[a][2]-J[b][2]);
for(const s of SIDE){// how the limbs lie in the clay: elbows look back, knees look ahead, the palm is turned to the body
  const D=unit(J[s.ua],J[s.fa]),F=unit(J[s.fa],J[s.ha]);s.ua0=inv(look([0,0,0,1],...D,0,0,-1));s.fa0=inv(look([0,0,0,1],...F,0,0,-1));s.ha0=inv(look([0,0,0,1],...D,0,0,1));s.th0=inv(look([0,0,0,1],...unit(J[s.th],J[s.sh]),0,0,1));s.sh0=inv(look([0,0,0,1],...unit(J[s.sh],J[s.ft]),0,0,1));s.a1=span(s.ua,s.fa);s.a2=span(s.fa,s.ha);s.l1=span(s.th,s.sh);s.l2=span(s.sh,s.ft);s.D=D;s.I=[-s.q*-D[1],-abs(D[0]),0]}
const cw=[0,0],Q=Array.from({length:NB},()=>[0,0,0,1]),P=Array.from({length:NB},()=>[0,0,0]),t0=[0,0,0,1],t1=[0,0,0,1],t2=[0,0,0,1],v0=[0,0,0],v1=[0,0,0],gq=[0,0,0,1],gp=[0,0,0],hq=[0,0,0,1];
const place=i=>{const p=PAR[i],f=OFF[i];rv(P[i],Q[p],f[0],f[1],f[2]);P[i][0]+=P[p][0];P[i][1]+=P[p][1];P[i][2]+=P[p][2]};
// a bone turned against the one that holds it
const bend=(i,x,y,z)=>{qm(Q[i],Q[PAR[i]],qe(t0,x,y,z));place(i)};
// two bones reach for a point, the joint between them looks at the pole
function reach(a,b,c,a0,b0,l1,l2,x,y,z,px,py,pz){const o=P[a];let dx=x-o[0],dy=y-o[1],dz=z-o[2];const d=hypot(dx,dy,dz)||1e-4,D=min(d,(l1+l2)*.9965);dx/=d;dy/=d;dz/=d;const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),sa=sqrt(1-ca*ca),k=px*dx+py*dy+pz*dz;let qx=px-dx*k,qy=py-dy*k,qz=pz-dz*k;const l=1/(hypot(qx,qy,qz)||1);qx*=l;qy*=l;qz*=l;const ux=dx*ca+qx*sa,uy=dy*ca+qy*sa,uz=dz*ca+qz*sa,e=P[b],w=P[c];e[0]=o[0]+ux*l1;e[1]=o[1]+uy*l1;e[2]=o[2]+uz*l1;w[0]=o[0]+dx*D;w[1]=o[1]+dy*D;w[2]=o[2]+dz*D;qm(Q[a],look(t0,ux,uy,uz,qx,qy,qz),a0);qm(Q[b],look(t0,w[0]-e[0],w[1]-e[1],w[2]-e[2],qx,qy,qz),b0)}
// a hand on a thing: f where the fingers point, th where the thumb is
const palm=(s,q,fx,fy,fz,tx,ty,tz)=>{rv(v0,q,fx,fy,fz);rv(v1,q,tx,ty,tz);qm(Q[s.ha],look(t0,v0[0],v0[1],v0[2],v1[0],v1[1],v1[2]),s.ha0)};

// for those who pose him themselves (fighters.js): o.rig(LIMBS) in place of pose()
const LIMBS={Q,P,J,B,SIDE,OFF,place,bend,reach,palm,nl,cp,qm,qe,rv};
// ===== the look: colour, relief, roughness, metal and light come from one packed picture for all
const tA={value:null},tN={value:null},uSelf={value:1};let ready=null,GEO=null;
const HEAD=`attribute vec4 skI,skW;attribute float iR;uniform highp sampler2D uB;mat4 bn(float i){int r=int(iR),c=int(i)*3;vec4 a=texelFetch(uB,ivec2(c,r),0),b=texelFetch(uB,ivec2(c+1,r),0),d=texelFetch(uB,ivec2(c+2,r),0);return mat4(a.x,b.x,d.x,0.,a.y,b.y,d.y,0.,a.z,b.z,d.z,0.,a.w,b.w,d.w,1.);}
`,SK='mat4 sk=bn(skI.x)*skW.x+bn(skI.y)*skW.y+bn(skI.z)*skW.z+bn(skI.w)*skW.w;';
function cloth(uB){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:1.05});m.defines={...m.defines,USE_UV:''};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB,tA,tN,uSelf});
    s.vertexShader=HEAD+'flat varying vec4 vTint;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',SK+'vTint=texelFetch(uB,ivec2('+NB*3+',int(iR)),0);vec3 objectNormal=normalize(mat3(sk)*normal);').replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(position,1.)).xyz;');
    s.fragmentShader=`uniform sampler2D tA,tN;uniform float uSelf;flat varying vec4 vTint;vec4 qA,qN;float lit,oc,mt,wv,gr;
mat3 tfr(vec3 e,vec3 N,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),c=d==0.?0.:inversesqrt(d);return mat3(T*c,B*c,N);}
`+s.fragmentShader.replace('#include <map_fragment>','qA=texture2D(tA,vUv);qN=texture2D(tN,vUv);lit=smoothstep(.62,.9,qA.a);oc=min(1.,qA.a*2.);mt=qN.a;{vec2 w=vUv*2048.;float fw=1.-smoothstep(.35,1.1,max(fwidth(w.x),fwidth(w.y)));wv=(sin(w.x*2.1)*sin(w.y*2.1)*.5+.5)*fw;gr=(fract(sin(dot(floor(vUv*4096.),vec2(12.9898,78.233)))*43758.5453)-.5)*fw;}vec3 cc=min(vec3(1.),qA.rgb*1.18);cc=mix(vec3(dot(cc,vec3(.299,.587,.114))),cc,.86);diffuseColor.rgb*=cc*vTint.rgb*mix(.42,1.,oc)*mix(1.,.9+.18*wv,(1.-mt)*.85)*(1.+.08*gr);')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(max(mix(.5,.13,mt),qN.b)+(1.-mt)*.06*wv+mt*.1*gr,.1,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=qN.a*.8;')
      .replace('#include <normal_fragment_maps>','{vec3 q=vec3(qN.xy*2.-1.,0.);q.z=sqrt(max(.02,1.-dot(q.xy,q.xy)));normal=normalize(tfr(-vViewPosition,normal,vUv)*q);}')
      .replace('#include <emissivemap_fragment>','{float r=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.2);totalEmissiveRadiance+=(1.-lit)*vTint.rgb*(qA.rgb*.085*uSelf*oc+vec3(.012,.018,.03)*r*oc);totalEmissiveRadiance+=lit*vTint.a*mix(vec3(.16,.85,1.5),vec3(1.5,.13,.03),step(vTint.g,.45))*1.7;}')};
  m.customProgramCacheKey=()=>'ninja';return m}
function shade(uB){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.uB=uB;s.vertexShader=HEAD+s.vertexShader.replace('#include <begin_vertex>',SK+'vec3 transformed=(sk*vec4(position,1.)).xyz;')};m.customProgramCacheKey=()=>'ninjad';return m}
// the parts and the pictures are unpacked once, while the game loads
export const dressArmy=size=>ready||(ready=(async()=>{await MeshoptDecoder.ready;if(!GEO)unpack();const S=size,[A,M]=await aside(DATA,S),t=(D,srgb)=>{const q=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.generateMipmaps=true;q.minFilter=THREE.LinearMipmapLinearFilter;q.magFilter=THREE.LinearFilter;q.anisotropy=4;q.needsUpdate=true;return q};tA.value=t(A,true);tN.value=t(M,false);DATA.a=DATA.m=DATA.r=null})());
function unpack(){const d=decode(DATA);GEO={at:{position:new THREE.BufferAttribute(d.pos,3),normal:new THREE.BufferAttribute(d.nor,4,true),uv:new THREE.BufferAttribute(d.U,2,true),skI:new THREE.BufferAttribute(d.I,4),skW:new THREE.BufferAttribute(d.S,4,true)},ix:[]};let a=0;for(const c of DATA.lod){GEO.ix.push(new THREE.BufferAttribute(d.X.slice(a,a+c),1));a+=c}DATA.g=null}

// ===== a crowd: up to `cap` warriors, who are named by whoever holds them (id) and remembered between frames
const fru=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere(new THREE.Vector3(),3.4);let seeds=0;
export function buildArmy(parent,cap=64,far=()=>16){
  const buf=new Float32Array(W*cap*4),tex=new THREE.DataTexture(buf,W,cap,THREE.RGBAFormat,THREE.FloatType),uB={value:tex};tex.needsUpdate=true;const mat=cloth(uB),dm=shade(uB);
  // three bodies for three distances, and the fourth that only throws the shadows: a plain one is enough for them
  const inst=[0,1,2,3].map(i=>{const g=new THREE.InstancedBufferGeometry(),r=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));r.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',r);g.instanceCount=0;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.castShadow=i>2;m.receiveShadow=i<2;if(i>2){m.onBeforeShadow=()=>{g.instanceCount=m.c};m.onBeforeRender=()=>{g.instanceCount=0};m.onAfterShadow=()=>{g.instanceCount=0}}m.customDepthMaterial=dm;m.matrixAutoUpdate=false;m.visible=false;m.userData.foe=m.userData.keep=1;m.r=r;m.c=0;parent.add(m);return m});
  let n=0,hung=false,now=0;const hang=()=>{if(!GEO)return false;if(!hung){hung=true;inst.forEach((m,i)=>{Object.assign(m.geometry.attributes,GEO.at);m.geometry.setIndex(GEO.ix[min(i,2)])})}return true};
  const KEEP=new WeakMap(),SLOT=new Map(),made=()=>({x:NaN,y:0,z:0,ry:0,t:0,v:0,fw:1,sd:0,go:0,rk:0,tw:0,tp:0,ph:Math.random(),aim:0,kn:0,ln:0,lv:0,a0:0,sw:0,swv:0,up:[0,0,0,0],uv:[0,0,0,0],kt:0,ktv:0,ft:0,side:0,gx:0,sd0:(seeds+=1.618)%10,lk:0,run:0});
  const who=(id,x,z)=>{if(id&&typeof id==='object'){let s=KEEP.get(id);if(!s)KEEP.set(id,s=made());return s}/* those who stand at their posts have no name: they are known by the place */const k=id??`${Math.round(x*2)},${Math.round(z*2)}`;let s=SLOT.get(k);if(!s){if(SLOT.size>400)SLOT.clear();SLOT.set(k,s=made())}return s};
  const A={inst,mat,cap,get ready(){return !!tA.value},self:v=>uSelf.value=v,
    begin(){n=0;now=performance.now()/1000;for(const m of inst)m.c=0;pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fru.setFromProjectionMatrix(pm)},
    // place, turn, (step, kept for those who call it), how fast he runs, whether he aims, falling 0..1, size, on his knee 0..1, the push of a shot 0..1, who he is, his colour (o.show: he stands on a show stand, apart from the world: always near, on even ground)
    put(x,y,z,ry,w,run,aim,fall=0,scale=1,kneel=0,kick=0,id=null,o=null){if(n>=cap||!hang()||!tA.value)return -1;const s=who(id,x,z);let dt=now-s.t;s.t=now;const d2=cam.position.distanceToSquared(sp.center.set(x,y+1,z));if(s.x!==s.x||dt>.6||hypot(x-s.x,z-s.z)>2.5){s.x=x;s.y=y;s.z=z;s.ry=ry;s.aim=aim?1:0;s.kn=kneel;s.v=0;s.fresh=1;if(fall>=1)s.ft=9;dt=max(0,min(dt,.05))}dt=min(dt,.05);
      if(!(o&&o.show)&&!fru.intersectsSphere(sp)&&d2>9){s.x=x;s.y=y;s.z=z;s.ry=ry;s.ft=fall>0?s.ft+dt:0;return -1}
      if(o&&o.rig)o.rig(LIMBS);else pose(s,dt,x,y,z,ry,run,aim?1:0,fall,scale,kneel,kick,o||{});write(n,x,y,z,ry,scale*(o&&o.h||1),o);const d=o&&o.show?0:sqrt(d2)/max(1,scale*.9),f=far(),m=inst[d<f?0:d<max(11,f*2.8)?1:2],sh=inst[3];m.r.array[m.c++]=n;sh.r.array[sh.c++]=n;return n++},
    end(){const q=far()<8?2:1;if(hung&&inst[3].geometry.index!==GEO.ix[q])inst[3].geometry.setIndex(GEO.ix[q]);for(const m of inst){m.geometry.instanceCount=m.c;m.visible=m.c>0&&hung;if(m.c)m.r.needsUpdate=true}if(n)tex.needsUpdate=true},
    // where a part of the n-th one is now: a thing made in the measures of the clay is put on him by this
    at(k,bone,out){const e=(k*W+B[bone]*3)*4;return out.set(buf[e],buf[e+1],buf[e+2],buf[e+3],buf[e+4],buf[e+5],buf[e+6],buf[e+7],buf[e+8],buf[e+9],buf[e+10],buf[e+11],0,0,0,1)},
    J:bone=>J[B[bone]],
    // another crowd of the same people, with a table of its own
    twin:(p,c)=>buildArmy(p,c,far),/* the parts belong to all the crowds, so they are taken off first */drop(){for(const m of inst){if(GEO)for(const k in GEO.at)delete m.geometry.attributes[k];m.geometry.index=null;m.geometry.dispose()}tex.dispose();mat.dispose();dm.dispose()}};
  function write(k,x,y,z,ry,s,o){const c=cos(ry),q=sin(ry);for(let i=0;i<NB;i++){const [a,b,d,w]=Q[i],j=J[i],p=P[i],u=(o&&o.no&&o.no.includes(N[i])?0:1)*BS[i],m0=u*(1-2*(b*b+d*d)),m1=u*2*(a*b-d*w),m2=u*2*(a*d+b*w),m3=u*2*(a*b+d*w),m4=u*(1-2*(a*a+d*d)),m5=u*2*(b*d-a*w),m6=u*2*(a*d-b*w),m7=u*2*(b*d+a*w),m8=u*(1-2*(a*a+b*b)),e0=p[0]-(m0*j[0]+m1*j[1]+m2*j[2]),e1=p[1]-(m3*j[0]+m4*j[1]+m5*j[2]),e2=p[2]-(m6*j[0]+m7*j[1]+m8*j[2]),h=(k*W+i*3)*4;
      buf[h]=s*(c*m0+q*m6);buf[h+1]=s*(c*m1+q*m7);buf[h+2]=s*(c*m2+q*m8);buf[h+3]=s*(c*e0+q*e2)+x;buf[h+4]=s*m3;buf[h+5]=s*m4;buf[h+6]=s*m5;buf[h+7]=s*e1+y;buf[h+8]=s*(c*m6-q*m0);buf[h+9]=s*(c*m7-q*m1);buf[h+10]=s*(c*m8-q*m2);buf[h+11]=s*(c*e2-q*e0)+z}
    const h=(k*W+NB*3)*4,t=o&&o.tint;buf[h]=t?t[0]:1;buf[h+1]=t?t[1]:1;buf[h+2]=t?t[2]:1;buf[h+3]=o&&o.glow!==undefined?o.glow:1}
  return A}

// ===== the pose
function pose(s,dt,x,y,z,ry,run,aim,fall,scale,kneel,kick,o){const t=performance.now()/1000+s.sd0*9,h=max(dt,1e-3),ease=k=>s.fresh?1:1-exp(-dt*k);
  // how he really moves: speed, and which way against where he looks
  const mx=x-s.x,mz=z-s.z,mv=hypot(mx,mz),sp_=dt>0?min(9,mv/h)/scale:s.v,sy=sin(ry),cy=cos(ry);const still=fall>0||kneel>.5&&sp_<.3;s.v+=((still?0:sp_)-s.v)*ease(9);if(mv>1e-4){s.fw+=((mx*sy+mz*cy)/mv-s.fw)*ease(8);s.sd+=((mx*cy-mz*sy)/mv-s.sd)*ease(8)}const turn=dt>0?wr(ry-s.ry)/h:0;s.x=x;s.y=y;s.z=z;s.ry=ry;
  s.go+=(cl(s.v/.8)-s.go)*ease(10);const go=s.go,rk=s.rk+=(sm((s.v-2)/1.4)-s.rk)*ease(8);s.tw+=(cl(turn*.05,-.4,.4)-s.tw)*ease(7);s.tp+=(cl(abs(turn)*.45-.15)*(1-go)-s.tp)*ease(9);
  const ai=sm(s.aim+=(aim-s.aim)*ease(aim?13:5)),kn=sm(s.kn+=(kneel-s.kn)*ease(9)),C=mix(1.3,2.62,rk);s.ph=(s.ph+dt*(s.v/C*(s.fw<-.35?-1:1)+s.tp*1.5))%1;if(s.ph<0)s.ph+=1;const ph=s.ph*2*PI,SW=cos(ph),RL=sin(ph);
  // a body has weight: it leans into a start, hangs back at a stop, and settles
  {const a=(s.v-s.a0)/h;s.a0=s.v;s.lv+=((cl(a*.03,-.16,.18)*(s.fw>0?1:-1)-s.ln)*120-s.lv*11)*min(dt,.033);s.ln=cl(s.ln+s.lv*min(dt,.033),-.25,.25)}
  if(fall>0){if(!s.ft){s.side=(s.sd0*7.3|0)%2;s.gx=(s.sd0*3.7)%1-.5}s.ft+=dt}else s.ft=0;const F=fall>0?max(s.ft,fall>=1&&s.ft>8?9:0):0,id=(1-go)*(1-ai)*(1-kn);
  const br=sin(t*1.55),wt=sin(t*.42+sin(t*.17)*2),/* what he does with his head while nothing happens */gl=sm(sin(t*.31+1)*2.2-.6)*1.0-sm(sin(t*.23+4)*2.2-.7)*.9,cast=o.look||0;
  // ---- hips: the height comes from the legs, the turn from the stride
  let hy=-.012-.055*rk*go-.02*go*(1-rk)-.062*ai*(1-kn)-.018*id,hz=0,hx=wt*.022*id+RL*.022*go*(1-rk*.5),px=.05*go+mix(.03,.31,rk)*go*max(0,s.fw)+s.ln*.7+.05*ai,py=-.1*SW*go*(1-.3*rk),pz=-RL*.045*go*(1-rk*.4)-wt*.03*id-s.sd*.07*go-s.tw*.3*go;
  hy+=(rk>.5?.035*(.5-.5*cos(2*ph-.55)):-.022*(.5-.5*cos(2*ph+.5)))*go+.004*br*id;const stand=-.44*ai*(1-kn)*(1-go*.6);py+=stand;
  hy=mix(hy,-.452+.004*br,kn);hz=mix(hz,-.03,kn);hx=mix(hx,0,kn);px=mix(px,.06+.05*ai,kn);py=mix(py,-.12*(ai>.5?2:1),kn);pz=mix(pz,0,kn);px-=kick*.03;
  // ---- the fall: he is thrown on his back, or his knees give way and he goes down on his face
  let dead=0,k1=0,k2=0;if(F>0){dead=1;if(s.side){k1=sm(F/.34);k2=sm((F-.3)/.42);hy=mix(mix(hy,-.5,k1),-.862,k2*k2);hz=mix(hz,.12,k1)+.2*k2;px=mix(mix(px,.12,k1),1.47,k2*k2);py=mix(py,s.gx*.5,k2);pz=mix(pz,s.gx*.25*k1*(1-k2),1);hx*=1-k1}else{k1=sm(F/.26);k2=cl(F/.62);k2*=k2;hy=mix(hy,-.885,k2)-.09*sin(k1*PI)*(1-k2);hz=mix(hz,-.42,sm(F/.6));px=mix(px,-1.5,k2);py=mix(py,s.gx*.6,k2);pz=mix(pz,s.gx*.3*k1*(1-k2),1);hx*=1-k2}const b=F-.62;if(b>0&&b<.3){hy+=.035*sin(b/.3*PI)}}
  // ---- the weight behind a shot and a cut: four springs (the bend, the turn, the lean, the height). A shot knocks the right shoulder back and he rocks on his
  // legs before he is steady again; before a cut the trunk winds up to the side of the blade, goes through with it and swings out
  const wq=s.wq||(s.wq={x:[0,0,0,0],v:[0,0,0,0],pk:0}),wx=wq.x,wv=wq.v;{if(kick>wq.pk+.25&&!dead){const f=(1-.35*kn)*(.85+.3*Math.random());wv[0]-=1.5*f;wv[1]-=1.25*f;wv[2]+=(Math.random()-.5)*.7;wv[3]-=.42*f}wq.pk=kick;
    const c=dead?0:o.cut||0,dr=c?o.cs===0?-1:o.cs===1?1:0:0,wi=c?sm(c/.12)*(1-sm((c-.2)/.14)):0,th=c?sm((c-.26)/.16)*(1-sm((c-.62)/.3)):0,to=[-.13*wi+.24*th,dr*(-.42*wi+.5*th),dr*(.09*wi-.1*th),-.045*wi-.075*th],w0=c?17:8.2,ze=c?.7:.26,m=Math.ceil(min(dt,.05)/.012)||1,h_=min(dt,.05)/m;
    for(let i=0;i<m;i++)for(let j=0;j<4;j++){wv[j]+=((to[j]-wx[j])*w0*w0-wv[j]*2*ze*w0)*h_;wx[j]=cl(wx[j]+wv[j]*h_,j===3?-.12:-.5,j===3?.05:.5)}
    if(!dead){px+=wx[0]*.45;py+=wx[1]*.35;pz+=wx[2]*.6;hy+=wx[3]*(1-kn);hx+=wt*.012*ai*(1-kn)*(1-go)-wx[1]*.03}}
  P[HIP][0]=J[HIP][0]+hx;P[HIP][1]=J[HIP][1]+hy;P[HIP][2]=J[HIP][2]+hz;qe(Q[HIP],px,py,pz);
  // ---- trunk: the waist answers the hips, the breast turns against them
  const live=1-dead,lean=px,tx=.05*go*rk+.02*br*id+.07*ai+s.ln*.4+(dead?0:wx[0]*.35),yaw=-py+(dead?0:wx[1])+.13*SW*go*(1-ai)*(1-kn)+s.tw*.5+(o.twist||0);
  bend(SPI,mix(tx+.07*id*.5,s.side?.16*(1-k2):-.12*(1-k2)+.05,dead),live*(yaw*.45+(stand*.6)*.55),live*(-pz*.6+.02*wt*id));bend(CHE,mix(tx+.02+.02*br*(1-go)-kick*.045+.12*kn*(1-ai),s.side?.1:.06-.22*sin(cl(F/.4)*PI),dead),live*(yaw*.55+stand*.45),live*(-pz*.5+.025*RL*go));
  const cq=Q[CHE],down=lean+tx*2,cy_=py+yaw+stand*.78;// what the breast has turned to
  const bow=.52*kn*(1-ai);bend(NEC,mix(-down*.42+bow*.5+.10*ai,s.side?-.2*k2+.25*(1-k2):-.3+.35*sm((F-.5)/.2),dead),mix(-cy_*.45+gl*.35*id+cast*.4,s.gx*1.1*k2,dead),live*(.06*ai));bend(HEA,mix(-down*.4+bow*.5+.07*ai+.05*id+.02*sin(t*.9)*id,s.side?-.15:-.05,dead),mix(-cy_*.5+gl*.45*id+cast*.6-.03*ai,s.gx*1.0*k2,dead),mix(.15*ai+.03*wt*id,s.gx*.5,dead));
  // ---- legs: the foot stays where it was put, the ground may rise and fall under it
  for(let i=0;i<2;i++){const e=SIDE[i],q=e.q,F0=J[e.ft],u=(s.ph+(i?.5:0))%1,du=mix(.62,.36,rk),L=min(.5,C*du*.5)*go;let fx=F0[0],fy=F0[1],fz=F0[2],pit=0,out=q*.16,to=0;place(e.th);
    // standing: the left foot ahead, the right one behind; in a stance wider still
    const st=(1-go);fx+=q*(.03+.035*ai)*st;fz+=(i?-.075-.13*ai:.05+.14*ai)*st;out+=st*(i?-.35*ai-.12:0);if(i)to+=.1*ai*st;
    if(u<du){const w=u/du,v=mix(L,-L,w);fz+=v*s.fw;fx+=v*s.sd;const l=max(0,w-.6)/.4;pit=l*l*.75*go-max(0,.16-w)*2.2*go*(1-rk);fy+=l*l*.085*go;to+=l*l*.7*go}else{const w=(u-du)/(1-du),a=sm(w),v=mix(-L,L,a),up=sin(w*PI);fz+=v*s.fw-.05*rk*up*go;fx+=v*s.sd*.9;fy+=(mix(.1,.3,rk)*sin(PI*Math.pow(w,.8))+.085*(1-w)**2)*go+s.tp*.055*up;pit=(mix(.75,1.15,rk)*Math.pow(1-w,1.4)-.32*w*w)*go;to+=.35*(1-w)*go}
    if(kn>0){const K=i?[F0[0]+.02,.115,-.43,1.12,1.0]:[F0[0]+.025,F0[1],.27,0,0];fx=mix(fx,K[0],kn);fy=mix(fy,K[1],kn);fz=mix(fz,K[2],kn);pit=mix(pit,K[3],kn);to=mix(to,K[4],kn)}
    if(!o.show&&!even()&&!dead&&go+kn<1.6){const X=x+(fx*cy+fz*sy)*scale,Z=z+(-fx*sy+fz*cy)*scale,g=ground(X,Z),g0=ground(x,z);if(abs(g0-y)<.3)fy+=cl((g-y)/scale,-.22,.3)}
    if(dead){const a=s.side?sm((F-.25)/.4):sm((F-.2)/.45),lie=s.side?[q*.13+s.gx*.05,.1,-.72-.05*i,1.45,.1]:[q*.17,.075,i?.36:.27,-.75,-.1];if(s.side){fx=mix(fx,F0[0]+q*.04,k1);fz=mix(fz,-.42,k1);fy=mix(fy,.11,k1);pit=mix(pit,1.2,k1);to=mix(to,.9,k1)}fx=mix(fx,lie[0],a);fy=mix(fy,lie[1],a)+(s.side?0:.16*sin(cl((F-.3)/.45)*PI)*(i?1:.5));fz=mix(fz,lie[2],a);pit=mix(pit,lie[3],a);to=mix(to,lie[4],a)}
    const kx=q*(.16+.1*ai+.2*kn*(i?0:1)),dd=dead?(s.side?k2:0):0;reach(e.th,e.sh,e.ft,e.th0,e.sh0,e.l1,e.l2,fx,fy,fz,kx,dd?-dd:dead?.8*k2:.1,1-dd);qe(Q[e.ft],pit,out,0);place(e.toe);qm(Q[e.toe],Q[e.ft],qe(t0,-cl(to,0,1.1),0,0));
    // the knee cop looks between the thigh and the shin; the plate of the hip is pushed up by the thigh
    nl(Q[e.kc],Q[e.th],Q[e.sh],.45);P[e.kc][0]=P[e.sh][0];P[e.kc][1]=P[e.sh][1];P[e.kc][2]=P[e.sh][2];nl(Q[e.tas],Q[HIP],Q[e.th],.46);place(e.tas)}
  // ---- the gun: across the breast while he runs, low while he waits, at the shoulder when he aims, upright beside a kneeling one
  for(const e of SIDE){const q=e.q;bend(e.cla,-.04*ai+.02*br*id,q*(-.12-.1*ai)*live,q*(.05*rk*go+.06*ai+.015*br*id));place(e.ua)}
  const S=P[SIDE[1].ua];
  // low: in the frame of the breast
  const lo=1-rk*go;rv(v0,cq,mix(-.125,-.15,lo),mix(-.185,-.27,lo)+.012*sin(2*ph)*go,mix(.225,.19,lo));gp[0]=P[CHE][0]+v0[0];gp[1]=P[CHE][1]+v0[1];gp[2]=P[CHE][2]+v0[2];rv(v0,cq,mix(.74,.66,lo)+.05*SW*go,mix(.34,-.5,lo)+.04*sin(2*ph)*go,mix(.58,.56,lo));rv(v1,cq,-.25,1,.12);look(gq,v0[0],v0[1],v0[2],v1[0],v1[1],v1[2]);
  if(kn>0&&ai<1){const w=kn*(1-ai);gp[0]=mix(gp[0],.255,w);gp[1]=mix(gp[1],.30,w);gp[2]=mix(gp[2],.2,w);nl(gq,gq,look(t2,-.06,1,.05,0,-.05,1),w)}
  if(ai>0){const w=ai,bx=S[0]+.035+.015*sin(t*1.1)*.3,by=S[1]-.045+.003*br,bz=S[2]+.33-kick*.055;gp[0]=mix(gp[0],bx,w);gp[1]=mix(gp[1],by-.01*(1-w),w);gp[2]=mix(gp[2],bz,w);nl(gq,gq,look(t2,.006*sin(t*.9),kick*.06+.006*br,1,-.04,1,0),w)}
  if(dead){const a=sm(F/.5);gp[0]=mix(gp[0],-.42-.2*s.gx,a);gp[1]=mix(gp[1],.03,cl(F/.45)**2);gp[2]=mix(gp[2],s.side?.55:-.1,a);nl(gq,gq,look(t2,-.5+s.gx,.0,1,1,.12,.4),a)}
  cp(Q[GUN],gq);P[GUN][0]=gp[0];P[GUN][1]=gp[1];P[GUN][2]=gp[2];
  // ---- hands on it
  const hold=1-dead,free=kn*(1-ai);for(let i=0;i<2;i++){const e=SIDE[i],q=e.q;let gx,gy,gz;/* the wrist lies behind the palm */
    if(i){rv(v0,gq,-.034,-.012,-.088);gx=gp[0]+v0[0];gy=gp[1]+v0[1];gz=gp[2]+v0[2];if(free>0){/* the right fist goes to the heart */rv(v0,cq,-.02,.07,.235);gx=mix(gx,P[CHE][0]+v0[0],free);gy=mix(gy,P[CHE][1]+v0[1],free);gz=mix(gz,P[CHE][2]+v0[2],free)}}
    else{rv(v0,gq,.012,.0,.155);gx=gp[0]+v0[0];gy=gp[1]+v0[1];gz=gp[2]+v0[2]}
    if(dead){const a=sm(F/.45),A_=P[e.ua],l=s.side?[A_[0]+q*(.2+.1*i),mix(A_[1]-.3,.05,k2),A_[2]+(i?.42:.16)*k2+.1]:[A_[0]+q*(.36+.08*i),mix(A_[1]+.12*(1-k2),.05,k2),A_[2]+(i?.24:-.12)];gx=mix(gx,l[0],a);gy=mix(gy,max(l[1],.05),a);gz=mix(gz,l[2],a)}
    // a blade in each hand: they wait low, or are ready before him
    const bl=o.blades&&hold?o.blades:0;if(bl){const w=sm(bl);rv(v0,cq,q*mix(.36,.27,w),mix(-.33,-.16,w)+.012*br,mix(.1,.34,w)+(i?.05:-.03)*w+q*.2*SW*go);gx=P[CHE][0]+v0[0];gy=P[CHE][1]+v0[1];gz=P[CHE][2]+v0[2];
      /* a cut (o.cut 0..1, o.cs: 0 the left hand, 1 the right, 2 both): the hand goes from high at its own side across the body, low and far ahead */const c=o.cut&&(o.cs===2||o.cs===i)?o.cut:0;if(c>0){const k=sm(min(1,c*5))*sm(min(1,(1-c)*4)),u=sm(c);cw[i]=k;rv(v0,cq,q*mix(.52,-.32,u),mix(.2,-.24,u)+.06*sin(PI*u),.18+.46*sin(PI*u));gx=mix(gx,P[CHE][0]+v0[0],k);gy=mix(gy,P[CHE][1]+v0[1],k);gz=mix(gz,P[CHE][2]+v0[2],k)}else cw[i]=0}
    const low=i?1:.75;reach(e.ua,e.fa,e.ha,e.ua0,e.fa0,e.a1,e.a2,gx,gy,gz,q*(.75+.15*ai*i),dead?(s.side?.5:.15):-low-.15*ai+.75*free*i,-.55+.35*ai*i);
    if(bl){rv(v0,cq,q*-.15,mix(-.75,-.1,sm(bl)),mix(.6,1,sm(bl)));rv(v1,cq,q*-.25,mix(.35,.9,sm(bl)),mix(.9,.35,sm(bl)));qm(Q[e.ha],look(t0,v0[0],v0[1],v0[2],v1[0],v1[1],v1[2]),e.ha0);/* in a cut the blade lies along its way, the edge first */if(cw[i]>0){const u=sm(o.cut);rv(v0,cq,q*mix(.9,-.4,u),-.15,.75);rv(v1,cq,-q*.6,-.55*u+.25,.3);qm(t1,look(t0,v0[0],v0[1],v0[2],v1[0],v1[1],v1[2]),e.ha0);nl(Q[e.ha],Q[e.ha],t1,cw[i])}}else if(hold){cp(hq,gq);if(i){palm(e,hq,.05,-.2,1,0,1,.2);if(free>0){rv(v0,cq,.95,.3,.1);rv(v1,cq,-.3,.95,0);qm(t1,look(t0,v0[0],v0[1],v0[2],v1[0],v1[1],v1[2]),e.ha0);nl(Q[e.ha],Q[e.ha],t1,free)}}else palm(e,hq,-.42,.12,.9,.9,.1,.35)}else{qm(t1,Q[e.fa],qe(t0,-.2,0,0));cp(Q[e.ha],t1)}
    place(e.fg);qm(Q[e.fg],Q[e.ha],qe(t0,0,0,q*(dead?-.35*k2:i?(free>0?.35*free:.08):.1)));
    // the plates of the shoulder ride on the arm, each by its own share
    nl(Q[e.pau],Q[e.cla],Q[e.ua],.42);place(e.pau);nl(Q[e.pa2],Q[e.cla],Q[e.ua],.72);place(e.pa2)}
  // ---- what hangs on him comes after him: the sword on his back, the tails of the scarf
  {const d=min(dt,.033),bob=(s.go*.1*cos(2*ph)*(.4+rk)+s.tw*.8-s.ln*.8);s.ktv+=((bob-s.kt)*170-s.ktv*12)*d;s.kt=cl(s.kt+s.ktv*d,-.3,.3);bend(KAT,s.kt*.28,0,s.kt*.42);
    const air=cl(s.v/5),gust=.5+.5*sin(t*.7+x*.15),lie=dead&&!s.side?k2:0;[[SC1,.0,.22],[SC2,.9,.5],[SD1,1.7,.3],[SD2,2.6,.62]].forEach(([b,o_,a],j)=>{const tip=j&1,wave=sin(t*(2+5.2*air)-o_*1.5)*(.05+.13*air*(1+tip)+.035*gust),tg=air*air*(tip?1.25:1.0)+air*.25+.05*gust-min(0,s.ln)*1.2+wave;s.uv[j]+=((tg-s.up[j])*(tip?70:110)-s.uv[j]*(tip?8:11))*d;s.up[j]=cl(s.up[j]+s.uv[j]*d,-.12,1.75);place(b);
      /* it hangs down by itself, but never through his back */const back=dead?px:max(0,lean+tx*2),r=max(back+.04,s.up[j]);qe(t0,dead?mix(r,back+(s.side?.1:0),k2):r,cy_*.8,sin(t*(1.6+3.4*air)-o_*1.9)*(.05+.13*air)-s.tw*1.3*(1+tip)+(b===SD1||b===SD2?-.1:.08)*air);cp(Q[b],t0);if(lie)nl(Q[b],Q[b],Q[CHE],lie)})}
  s.fresh=0}
