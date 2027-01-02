// ===== the woman by the throne: one skinned body of separate parts (foes/lady.py).  Nothing here is a recording: every frame she is posed anew from
// where the king is, what she is doing and what weighs on her.  +x is her left hand, she looks along +z; everything is in the measures of the clay
import * as THREE from 'three';
import {decode,aside,fill} from './foes.js';
import {cam} from './world.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import DATA from './foes/lady.json';
import {hairGeo,hairStuff,CARD} from './ladyhair.js';
import {makeRags} from './ladycloth.js';
import {makeMask} from './ladymask.js';
const floor_=Math.floor;const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),E_=new THREE.Euler(),qe=(o,x,y,z)=>o.setFromEuler(E_.set(x,y,z,'YXZ'));
const N=DATA.names,NB=N.length,B={};N.forEach((n,i)=>B[n]=i);const PAR=DATA.par,J=DATA.J.map(p=>V(...p)),OFF=J.map((q,i)=>PAR[i]<0?q.clone():q.clone().sub(J[PAR[i]]));
const SIDE=['L','R'].map((n,i)=>{const o={s:i?-1:1};for(const k of['cla','ua','fa','ha','pau','pa2','sw','th','gl','sh','ft','toe','ey','lid','fi','fj','tb'])o[k]=B[k+n];return o});
// a turn whose z looks along d and whose y leans to p
const M_=new THREE.Matrix4(),X_=V(),Y_=V(),Z_=V();const look=(o,d,p)=>{Z_.copy(d).normalize();X_.crossVectors(p,Z_).normalize();Y_.crossVectors(Z_,X_);return o.setFromRotationMatrix(M_.makeBasis(X_,Y_,Z_))};
const rest=(a,b,p)=>look(QT(),J[b].clone().sub(J[a]),p).invert(),BACK=V(0,0,-1),FORE=V(0,0,1);
for(const e of SIDE){e.D=J[e.fa].clone().sub(J[e.ua]).normalize();e.ua0=rest(e.ua,e.fa,BACK);e.fa0=rest(e.fa,e.ha,BACK);e.ha0=look(QT(),e.D,FORE).invert();e.th0=rest(e.th,e.sh,FORE);e.sh0=rest(e.sh,e.ft,FORE);e.a1=J[e.ua].distanceTo(J[e.fa]);e.a2=J[e.fa].distanceTo(J[e.ha]);e.l1=J[e.th].distanceTo(J[e.sh]);e.l2=J[e.sh].distanceTo(J[e.ft]);e.palm=V(-e.s*.907,-.42,0);e.F=J[e.ha].clone().sub(J[e.fa]).normalize()}

// a look of its own on the same bones: the woman by the throne, the queen (consort.js). hair, nape: colours for the skin shader; locks: the three colours of the ribbons, root, end, light lock
export const makeKit=(DATA,o={})=>({DATA,GEO:null,ready:null,WAIT:[],tA:{value:null},tN:{value:null},hair:[.24,.176,.137],nape:[.022,.011,.008],locks:null,...o});const LK=makeKit(DATA);
// the queen borrows the leather of the woman by the throne (wardrobe.js)
export const ladyKit=LK;

// ---- the look: the pictures are packed like those of the warriors; k says what a point is made of: 1 skin, 2 hair, 3 eye
const tD={value:null},uEy={value:J[B.eyL]};
// the smallest things, too small for the big picture: the grain of hide (r, g) and the pores of skin (b, a), as slopes; it repeats
const grain=()=>{const n=256,H=[new Float32Array(n*n),new Float32Array(n*n)];let s=5;const R=()=>(s=Math.imul(s,1103515245)+12345&0x7fffffff)/0x7fffffff;
  for(const [h,cells,f]of[[H[0],30,(a,b)=>min(.42,b-a)*1.5+.10*a],[H[0],64,(a,b)=>min(.4,b-a)*.45],[H[1],58,(a,b)=>-exp(-a*a*26)*1.1+.12*a],[H[1],24,(a,b)=>.45*min(.22,b-a)]]){const c=n/cells,P_=Array.from({length:cells*cells},()=>[R(),R()]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const gx=floor_(x/c),gy=floor_(y/c);let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P_[((gy+j+cells)%cells)*cells+(gx+i+cells)%cells],d=hypot(gx+i+q[0]-x/c,gy+j+q[1]-y/c);if(d<a){b=a;a=d}else if(d<b)b=d}h[y*n+x]+=f(a,b)}}
  const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<2;k++){const h=H[k],q=(i,j)=>h[((y+j+n)%n)*n+(x+i+n)%n];D[(y*n+x)*4+k*2]=128+cl((q(-1,0)-q(1,0))*1.6,-1,1)*127;D[(y*n+x)*4+k*2+1]=128+cl((q(0,-1)-q(0,1))*1.6,-1,1)*127}
  const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t};
// skin: light goes in, wanders and comes out red beyond the edge of the shadow
const FLESH=`
void RE_Direct_Lady(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(L,gp,gn,gv,gc,m,r);
  if(vK.x>.5){float nl=dot(gn,L.direction);vec3 k=vec3(.42,.17,.10),w=clamp((nl+k)/(1.+k),0.,1.);r.directDiffuse+=(w*w*(1.+k*.3)-clamp(nl,0.,1.)*vec3(.92,1.,1.))*L.color*BRDF_Lambert(m.diffuseColor)*.85;}}
#undef RE_Direct
#define RE_Direct RE_Direct_Lady
`;let THRIFT=false;
function stuff(K){const {tA,tN}=K,uH={value:V(...K.hair)},uN={value:V(...K.nape)},m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:.9});m.defines={...m.defines,USE_UV:''};if(!THRIFT)m.defines.FINE='';const live=!THRIFT&&!K.paint;if(live)m.defines.LIVE='';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA,tN,tD,uH,uN,uEy,uSw:m.sweat=m.sweat||{value:0}});s.vertexShader='attribute float kd;varying vec3 vK,vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=vec3(abs(kd-1.)<.5,abs(kd-2.)<.5,kd>2.5);vP=position;');
    s.fragmentShader=`uniform sampler2D tA,tN,tD;uniform vec3 uH,uN;varying vec3 vK,vP;vec4 qA,qN,qD;float oc,hs;float h1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 q=fract(sin(vec2(i,i+1.)*12.9898)*43758.547);return mix(q.x,q.y,f)-.5;}
mat3 tfr(vec3 e,vec3 N,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),c=d==0.?0.:inversesqrt(d);return mat3(T*c,B*c,N);}
uniform vec3 uEy;uniform float uSw;float vh(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 q=vec4(0.,157.,113.,270.)+dot(i,vec3(1.,157.,113.));vec4 a=fract(sin(mod(q,6283.18))*43758.547),b=fract(sin(mod(q+1.,6283.18))*43758.547),c=mix(a,b,f.x);return mix(mix(c.x,c.y,f.y),mix(c.z,c.w,f.y),f.z);}float mo,mw_;
`+s.fragmentShader.replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n#ifdef FINE\n'+FLESH+'#endif\n').replace('#include <map_fragment>','qD=vec4(.5);\n#ifdef FINE\nqD=texture2D(tD,vUv*30.);\n#endif\nqA=texture2D(tA,vUv);qN=texture2D(tN,vUv);oc=min(1.,qA.a*2.);diffuseColor.rgb*=qA.rgb*mix(mix(.5,1.,oc),1.,vK.z)*mix(vec3(1.),uH,vK.y);if(vK.x>.5)diffuseColor.rgb*=1.-.6*smoothstep(.005,-.04,vP.z)*smoothstep(1.44,1.50,vP.y);/* the nape lies in the shade of the hair */if(vK.x>.5)diffuseColor.rgb=mix(diffuseColor.rgb,uN,smoothstep(-.035,-.055,vP.z)*smoothstep(1.525,1.56,vP.y));/* and the back of the head is no bare skin when the lock swings away */mo=mw_=0.;\n#ifdef LIVE\nif(vK.x>.5){/* blood under the skin, a few freckles where the sun gets at her, fine down */float a=vh(vP*34.)-.5,b=vh(vP*95.+7.)-.5,c=vh(vP*230.);mo=a*.6+b*.4;diffuseColor.rgb*=1.+vec3(.05,.13,.15)*mo;float fr=smoothstep(.80,.93,vh(vP*vec3(330.)))*smoothstep(.42,.62,vh(vP*21.+3.))*smoothstep(1.30,1.42,vP.y);diffuseColor.rgb*=1.-vec3(.16,.27,.32)*fr;diffuseColor.rgb*=.975+.05*c;}\nelse if(vK.y<.5&&vK.z<.5&&qN.a<.35){/* hide: stains, and the light colour of the edge where it is rubbed */float a=vh(vP*26.),b=vh(vP*vec3(120.,60.,120.)),lum=dot(qA.rgb,vec3(.3,.6,.1));mw_=smoothstep(.55,.95,b)*smoothstep(.35,.75,a);diffuseColor.rgb*=.80+.42*a;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.55+vec3(.016,.010,.006),mw_*.55);}\nif(vK.z>.5){vec3 q=vec3(abs(vP.x),vP.yz)-uEy;float d=length(q.xy)/.0066,a=atan(q.y,q.x);if(q.z>.005){float fb=.5+.5*sin(a*46.+sin(a*13.)*2.),f2=vh(vec3(a*9.,d*5.,2.));vec3 c0=diffuseColor.rgb,ir=c0*mix(1.1,3.6,smoothstep(.42,.95,d)*(.45+.55*fb*f2)+.25*f2*(1.-d));ir=mix(c0*2.+vec3(.07,.035,0.),ir,smoothstep(.42,.66,d+.12*(f2-.5)));ir*=1.-.86*smoothstep(.80,1.0,d);/* the pupil */ir*=smoothstep(.36,.43,d);diffuseColor.rgb=mix(ir,diffuseColor.rgb*vec3(1.,.94,.91)*(1.-.35*smoothstep(1.5,2.1,d)),smoothstep(.97,1.05,d));}}\n#endif\nhs=0.;if(vK.y>.5){vec2 c=vP.xz-vec2(.012,-.018);float a=atan(c.x,c.y)+.015*sin(vP.y*21.),w=fwidth(a);if(w<.5)hs=h1(a*70.)*.9*smoothstep(.6,.15,w*70.)+h1(a*190.+7.)*.8*smoothstep(.6,.15,w*190.)+h1(a*430.)*.6*smoothstep(.6,.15,w*430.);diffuseColor.rgb*=1.+.7*hs;}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(max(.12,qN.b)+vK.y*(.12+.12*hs),.07,vK.z);').replace('#include <metalnessmap_fragment>','float metalnessFactor=qN.a*.85*(1.-max(vK.x,max(vK.y,vK.z)));')
      .replace('#include <normal_fragment_maps>','{vec3 q=vec3(qN.xy*2.-1.,0.);q.xy+=vK.x>.5?(qD.zw-.5)*.15:vK.y<.5&&vK.z<.5?(qD.xy-.5)*(.9-.7*qN.a):vec2(0.);q.xy*=1.-vK.z;q.z=sqrt(max(.02,1.-dot(q.xy,q.xy)));normal=normalize(tfr(-vViewPosition,normal,vUv)*q);if(vK.y>.5){vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),a=cross(Y,normal),b=cross(normal,X);float D=dot(X,a);normal=normalize(abs(D)*normal+sign(D)*.0009*(dFdx(hs)*a+dFdy(hs)*b));}}')
      // light goes a little way into the skin and comes out red; hair catches it on its edge
      .replace('#include <emissivemap_fragment>','{float f=1.-max(0.,dot(normalize(vViewPosition),normal)),r=f*f*f;totalEmissiveRadiance+=qA.rgb*oc*(.13+vK.x*(vec3(.075,.045,.035)+vec3(.30,.13,.08)*r)+vK.y*vec3(.26,.15,.10)*r+vK.z*.35);\n#ifdef LIVE\nif(vK.z>.5){/* the light that lives in an eye */vec3 q=vec3(abs(vP.x),vP.yz)-uEy;float h=smoothstep(.0016,.0009,length(q.xy-vec2(vP.x>0.?-.0021:.0021,.0024)))+.35*smoothstep(.0009,.0004,length(q.xy-vec2(vP.x>0.?.0024:-.0024,-.0020)));totalEmissiveRadiance+=vec3(.95,.97,1.)*h*.8*step(.005,q.z);}\n#endif\n}')};
  {const f0=m.onBeforeCompile;if(live)m.onBeforeCompile=s=>{f0(s);for(const [a,b] of[['+vK.y*vec3(.26,.15,.10)*r+vK.z*.35);','+vK.y*vec3(.08,.05,.035)*r+vK.z*.12);'],['(qD.zw-.5)*.15:','(qD.zw-.5)*.26:'],['vK.y*(.12+.12*hs),.07,vK.z)','vK.y*(.38+.12*hs)+vK.x*(mo*.10-uSw*.10)-mw_*.12,.05,vK.z)']]){if(!s.fragmentShader.includes(a))throw Error('lady '+a);s.fragmentShader=s.fragmentShader.replace(a,b)}}}{const f=m.onBeforeCompile;if(K.paint)m.onBeforeCompile=s=>{f(s);K.paint(s)}}m.customProgramCacheKey=()=>K.paint?'ladypaint':'lady';return m}
LK.stuff=stuff;
// unpacked once, while the game loads
export const dressLady=S=>dressKit(LK,S);
export const dressKit=(K,S)=>K.ready||(K.ready=(async()=>{const DATA=K.DATA;await MeshoptDecoder.ready;await fill(DATA).catch(e=>{K.ready=null;throw e});THRIFT=S<2048;K.hg=hairGeo(DATA.hair,B,THRIFT);const d=decode(DATA),k=new Float32Array(d.N);const pt=K.paint?new Float32Array(d.N):null;for(let i=0;i<d.N;i++){const q=parseInt(DATA.k[i],32);k[i]=q&3;if(pt)pt[i]=q>>2}
  // the hair on the skull goes with the head and not with the lock behind it, else it comes up through the ribbons when she bows
  for(let i=0;i<d.N;i++){const y=d.pos[i*3+1];if(k[i]!==2||y<1.6)continue;const f=min(1,(y-1.6)/.06),I=d.I,S=d.S,o=i*4;for(let j=0;j<4;j++)if(I[o+j]===B.hb1&&S[o+j]){const q=Math.round(S[o+j]*f*f*(3-2*f));let h=-1,l=-1;for(let n=0;n<4;n++){if(I[o+n]===B.head&&S[o+n])h=n;else if(!S[o+n])l=n}if(h<0&&l<0)break;if(h<0){h=l;I[o+h]=B.head;S[o+h]=0}S[o+j]-=q;S[o+h]+=q;break}}
  const GEO=K.GEO={at:{position:new THREE.BufferAttribute(d.pos,3),normal:new THREE.BufferAttribute(d.nor,4,true),uv:new THREE.BufferAttribute(d.U,2,true),skinIndex:new THREE.BufferAttribute(d.I,4),skinWeight:new THREE.BufferAttribute(d.S,4,true),kd:new THREE.BufferAttribute(k,1)},ix:[]};if(pt)GEO.at.pt=new THREE.BufferAttribute(pt,1);
  // how a living face moves (olga.py): a smile, the brows, the mouth that speaks; only the points that move are kept
  if(DATA.mv){const raw=s=>{if(typeof s!=='string')return s.slice().buffer;const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o.buffer};K.mk=DATA.mv.map((m,j)=>{const i=new Uint16Array(raw(m.i)),q=new Int8Array(raw(m.d)),a=new Int8Array(d.N*4);for(let n=0;n<i.length;n++)for(let c=0;c<3;c++)a[i[n]*4+c]=q[n*3+c];GEO.at['mv'+j]=new THREE.BufferAttribute(a,4,true);return m.k});DATA.mv=null}let a=0;for(const c of DATA.lod){GEO.ix.push(new THREE.BufferAttribute(d.X.slice(a,a+c),1));a+=c}
  const [A,M]=await aside(DATA,S),t=(D,srgb)=>{const q=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.generateMipmaps=true;q.minFilter=THREE.LinearMipmapLinearFilter;q.magFilter=THREE.LinearFilter;q.anisotropy=8;q.needsUpdate=true;return q};K.tA.value=t(A,true);K.tN.value=t(M,false);if(!THRIFT&&!tD.value)tD.value=grain();DATA.a=DATA.m=DATA.r=DATA.g=DATA.k=null;for(const f of K.WAIT)f()})());

// ---- one body: bones, the meshes of three distances and the ways to put a hand, a foot, a lock of hair in its place. The woman by the throne and the one the king plays share all of it
export function makeBody(parent,{scale=1,far=()=>[4.5,11],hung=()=>{},kit:K=LK}={}){
  const g=new THREE.Group();g.scale.setScalar(scale);parent.add(g);const bones=N.map((n,i)=>{const b=new THREE.Bone();b.position.copy(J[i]);g.add(b);return b}),Q=N.map(()=>QT()),P=J.map(p=>p.clone()),mat=stuff(K);let L=[],off=false,wide=1,HM=null;
  const q0=QT(),d=V(),pl=V(),v1=V(),kp=V(),v2=V(),v3=V(),kf=V(),kq=V();
  const place=i=>{const p=PAR[i];P[i].copy(OFF[i]).applyQuaternion(Q[p]).add(P[p])},bend=(i,a,b,c)=>{Q[i].copy(Q[PAR[i]]).multiply(qe(q0,a,b,c));place(i)};
  // two bones reach for a point, the joint between them looks at the pole
  const reach=(a,b,c,a0,b0,l1,l2,to,pole)=>{d.copy(to).sub(P[a]);const r=d.length()||1e-4,D=max(abs(l1-l2)+.02,min(r,(l1+l2)*.997));d.multiplyScalar(1/r);const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),sa=sqrt(1-ca*ca);pl.copy(pole).addScaledVector(d,-pole.dot(d));if(pl.lengthSq()<1e-6)pl.set(0,0,1).addScaledVector(d,-d.z);pl.normalize();P[b].copy(P[a]).addScaledVector(d,l1*ca).addScaledVector(pl,l1*sa);P[c].copy(P[a]).addScaledVector(d,D);look(Q[a],v1.copy(P[b]).sub(P[a]),pl).multiply(a0);look(Q[b],v1.copy(P[c]).sub(P[b]),pl).multiply(b0)};
  const O={g,P,Q,bones,mat,place,bend,reach,scale,arm:(i,to,pole)=>{const e=SIDE[i];reach(e.ua,e.fa,e.ha,e.ua0,e.fa0,e.a1,e.a2,to,pole)},leg:(i,to,pole)=>{const e=SIDE[i];
      // a knee bends one way only: its front is the front of the hips, swung along with the thigh. Whatever the pose asks for, the knee does not leave that side
      v2.copy(to).sub(P[e.th]).normalize();v3.set(0,-1,0).applyQuaternion(Q[B.hips]);kf.set(0,0,1).applyQuaternion(Q[B.hips]).applyQuaternion(q0.setFromUnitVectors(v3,v2));kq.copy(pole).addScaledVector(v2,-pole.dot(v2));if(kq.lengthSq()>1e-6)kq.normalize();const k=kq.dot(kf);if(k<.8)kq.addScaledVector(kf,(.8-k)*2.2).normalize();pole=kq;
      reach(e.th,e.sh,e.ft,e.th0,e.sh0,e.l1,e.l2,to,pole)},
    // the plates of the shoulder ride on the arm, each by its own share
    pads(i){const e=SIDE[i];Q[e.pau].copy(Q[e.cla]).slerp(Q[e.ua],.36);place(e.pau);Q[e.pa2].copy(Q[e.cla]).slerp(Q[e.ua],.72);place(e.pa2)},
    // how far the fingers of each hand are open: 0 a closed grip, 1 a flat palm
    fin:[0,0],gale:V(),
    write(br=0){SIDE.forEach((e,i)=>{/* the muscle behind goes half the way with the thigh, else the hip goes flat when she runs */Q[e.gl].copy(Q[B.hips]).slerp(Q[e.th],.5);place(e.gl);const s=e.s,k=O.fin[i];Q[e.fi].copy(Q[e.ha]).multiply(q0.setFromAxisAngle(FORE,s*k*.62));place(e.fi);Q[e.fj].copy(Q[e.fi]).multiply(q0.setFromAxisAngle(FORE,s*k*1.05));place(e.fj);Q[e.tb].copy(Q[e.ha]).multiply(q0.setFromAxisAngle(FORE,s*k*.45));place(e.tb)});for(let i=0;i<NB;i++){bones[i].position.copy(P[i]);bones[i].quaternion.copy(Q[i])}bones[B.chest].scale.set(1+.004*br,1,1+.010*br)},
    lod(){const D=cam.position.distanceTo(g.getWorldPosition(kp))/scale*(cam.fov/60),f=far(),q=D<f[0]?0:D<f[1]?1:2;L.forEach((m,i)=>m.visible=i===q);if(HM){const n=HM.geometry.cards,k=q===0?THRIFT?.42:1:q===1?THRIFT?.27:.47:THRIFT?.11:.18;HM.visible=k>0;HM.count_=floor_(n*k)*CARD}return D},
    get ready(){return!!L.length&&!!K.tA.value},get meshes(){return L},set off(v){off=v;g.visible=!v},get off(){return off}};
  const hang=()=>{const GEO=K.GEO;if(L.length||!GEO)return;const inv=J.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)),sk=new THREE.Skeleton(bones,inv);L=GEO.ix.map((ix,i)=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,GEO.at);q.setIndex(ix);q.boundingSphere=new THREE.Sphere(V(0,.95,0),2.2);const m=new THREE.SkinnedMesh(q,mat);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=i===0;m.bind(sk,new THREE.Matrix4());g.add(m);return m});
    const hg=new THREE.BufferGeometry(),G0=K.hg;Object.assign(hg.attributes,G0.attributes);hg.setIndex(G0.index);hg.boundingSphere=G0.boundingSphere;hg.cards=G0.cards;const hm=hairStuff(THRIFT,K.locks);HM=new THREE.SkinnedMesh(hg,hm);HM.boundingSphere=hg.boundingSphere;HM.receiveShadow=true;HM.count_=hg.cards*CARD;HM.onBeforeRender=()=>{hg.setDrawRange(0,HM.count_);hm.U.uT.value=performance.now()/1000%1000;hm.U.uG.value.copy(O.gale)};HM.bind(sk,new THREE.Matrix4());g.add(HM);O.hairMesh=HM;if(K.wear)K.wear(O,LADY,THRIFT);else{O.rags=makeRags(O,LADY,THRIFT);O.mask=makeMask(O,LADY,THRIFT)}hung()};O.hang=()=>{if(K.GEO)hang();else K.WAIT.push(hang)};return O}
export const LADY={B,J,OFF,SIDE,PAR,look,qe,ready:()=>!!LK.GEO&&!!LK.tA.value};

// ---- what she does while she stands. For each hand where the wrist is (from the joint of the breast; x to her own side), where the blade and the fingers point, where the elbow looks
const H=(p,b,f,e)=>[...p,...b,...f,...e];
const HIPL=H([.232,-.205,-.045],[.10,-.50,-.86],[-.66,-.72,.22],[.98,.02,-.22]),LOW=H([.285,-.385,.075],[.10,-.62,.78],[.10,-.86,-.50],[.70,-.10,-.70]);
export const POSE={
 // as in the picture: the left blade stands before her, the right one waits low and aside
 guard:[H([.235,-.205,.235],[.10,.97,.22],[-.25,-.10,.96],[.75,-.65,-.35]),H([.345,-.335,.03],[.38,-.30,.87],[.30,-.90,-.25],[.80,-.10,-.60])],
 calm:[LOW,H([.30,-.38,.055],[.14,-.60,.79],[.12,-.86,-.48],[.75,-.10,-.65])],
 // the right blade lies on the shoulder, the left hand on the hip
 shoulder:[HIPL,H([.195,.035,.215],[.10,.50,-.86],[.02,.84,.54],[.75,-.80,-.05])],
 // the left hand rests on the hip, the right blade hangs along the leg
 hip:[HIPL,H([.275,-.40,.045],[.06,-.80,.60],[.10,-.92,-.36],[.70,-.10,-.70])],
 // one foot before the other, both blades low and a little apart
 line:[H([.315,-.355,.02],[.42,-.55,.72],[.22,-.90,-.36],[.75,-.05,-.66]),H([.29,-.375,.085],[.05,-.66,.75],[.10,-.86,-.50],[.72,-.10,-.68])],
 // the right hand puts a lock of hair behind the shoulder, the blade lies along the arm
 hair:[HIPL,H([.150,.262,.150],[.50,-.62,-.60],[-.42,.86,-.28],[.90,-.10,.42])],
 // she looks at the edge of the right blade
 edge:[H([.10,-.115,.235],[-.80,.12,.58],[-.72,.10,.55],[.80,-.60,-.20]),H([.105,-.045,.305],[-.42,.88,.20],[-.55,-.05,.82],[.80,-.62,-.10])],
 // half turned away, looking back over the shoulder
 away:[H([.30,-.375,.06],[.18,-.62,.76],[.14,-.86,-.48],[.72,-.10,-.68]),HIPL],
 // the right arm keeps the light from her eyes (owl.js)
 sun:[HIPL,H([.045,.435,.235],[-.86,.30,.10],[-.80,.10,.30],[.90,.35,.25])],
 // both blades are crossed before the breast: so she greets the king
 cross:[H([.075,.085,.255],[-.55,.83,.08],[-.42,-.10,.90],[.85,-.60,-.10]),H([.075,.065,.290],[-.55,.83,.08],[-.42,-.10,.90],[.85,-.60,-.10])]};
// how the body carries itself in each of them: h the weight (1 on the left leg, -1 on the right), y the turn of the hips, t the turn of the shoulders against them, l the lean, k the tilt of the head;
// feet: where they stand (side, forward), the toe turned out, the heel lifted
const ST={guard:{h:-.55,y:-.12,t:.12,l:0,k:.03,f:[[.17,.13,.30,.10],[.115,-.05,.42,0]]},
 calm:{h:.9,y:-.16,t:.14,l:-.02,k:-.06,f:[[.05,-.02,.26,0],[.115,.17,.34,.34]]},
 shoulder:{h:-.95,y:.14,t:-.12,l:-.03,k:.07,f:[[.215,.10,.62,.10],[.055,-.02,.22,0]]},
 hip:{h:-1,y:.24,t:-.24,l:-.02,k:.07,f:[[.10,.19,.30,.30],[.045,-.04,.24,0]]},
 line:{h:.8,y:-.26,t:.24,l:-.03,k:-.05,f:[[.05,-.05,.34,0],[-.045,.17,.10,.22]]},
 sun:{h:-.6,y:.10,t:-.06,l:.02,k:-.04,f:[[.13,.10,.34,.1],[.05,-.03,.24,0]]},
 hair:{h:-.95,y:.18,t:-.08,l:-.05,k:.15,f:[[.13,.16,.42,.34],[.05,-.03,.22,0]]},
 edge:{h:.7,y:.16,t:-.24,l:.02,k:-.10,f:[[.085,-.02,.26,0],[.15,.09,.46,.20]]},
 away:{h:.9,y:-.58,t:-.02,l:-.04,k:-.06,f:[[.085,.02,-.34,0],[.10,.13,.85,.26]]},
 cross:{h:.15,y:0,t:0,l:.02,k:0,f:[[.10,.03,.24,0],[.105,-.03,.30,0]]}};
const LONG={hair:3.4,edge:5.2,away:6.5};
const sp=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},S_=(x=0)=>({x,v:0});

// she stands: at(): where she is and where she looks, in the measures of whoever carries her
// W: poses and stances of another woman, the bag they are drawn from, how she greets. o.step(i): where a foot is while she walks, o.walk: how much of it counts; o.sway, o.dy, o.dz: what walking, a curtsey or a seat does to her hips
export function makeStand(O,W={}){const {P,Q,place,bend}=O,POSE_=W.pose||POSE,ST_=W.st||ST,LONG_=W.long||LONG,HAIL=W.hail||'cross',BAG=W.bag||['hip','calm','shoulder','line','hair','guard','edge','calm','away','hip','line'];
  let t=random()*50,name=W.first||'guard',till=6,bag=[],greet=0,cool=0,sat=false,near=false,twT=9,tw=0,blink=2,bl=0,sac=0,sx=0,sy=0,shift=0;
  const arm=[0,1].map(i=>POSE_[name][i].map(v=>S_(v))),yaw=S_(),pit=S_(),tor=S_(),hip=S_(-.5),bow=S_(),hy=S_(-.1),st=S_(.1),ln=S_(),kt=S_(),hair=[0,1,2,3,4,5,6].map(()=>[S_(),S_()]);let hy0=0,hv=0,px0=0,pv=0;
  const feet=ST_[name].f.map(f=>({c:[...f],a:[...f],b:[...f],u:1})),q0=QT(),q1=QT(),v0=V(),v2=V(),w=V();
  const go=(k,T)=>{name=k;till=T;shift=1};
  function mind(dt,o){// what she is doing now
    t+=dt;till-=dt;cool-=dt;twT-=dt;const hi=o.far<5.2;
    // the king comes to the throne or sits down on it: she crosses the blades and bows her head
    if(!o.own&&((hi&&!near&&cool<=0)||(o.sit&&!sat))){greet=2.7;cool=30;tw=0;go(HAIL,2.7)}near=hi||near&&o.far<7;sat=o.sit;if(greet>0)greet-=dt;
    // the poses take turns; the weight goes from one leg to the other each time
    if(till<=0){const was=name;if(!bag.length)bag=[...BAG].sort(()=>random()-.5);let k=0;while(k<bag.length-1&&(bag[k]===was||ST_[bag[k]].h*ST_[was].h>0&&random()<.7||bag[k]==='away'&&(near||o.own)))k++;const n=bag.splice(k,1)[0];go(n,was===HAIL?6:LONG_[n]||6.5+random()*5)}
    // now and then the right blade makes a turn in her hand
    if(twT<=0&&greet<=0&&(name==='calm'||name==='guard'||name==='line'||name==='hip')&&till>2.2&&till<5){tw=1.15;twT=11+random()*12}if(tw>0)tw=max(0,tw-dt);
    blink-=dt;if(blink<=0){blink=random()<.16?.28:2.2+random()*3.6;bl=.2}bl=max(0,bl-dt);sac-=dt;if(sac<=0){sac=.7+random()*2.2;sx=(random()-.5)*.16;sy=(random()-.5)*.07}shift=max(0,shift-dt*.8)}
  function pose(dt,o){const Z=ST_[name],wk=o.walk||0,br=sin(t*1.45),br2=sin(t*1.45-.7),wt=sin(t*.37+sin(t*.13)*1.7),G=sm(min(greet,2.7-greet)*2.2);
    // ---- where she looks: the eyes go first, the head follows, then the breast
    let ty=.42*sin(t*.19)+.22*sin(t*.31+2),tp=.02*sin(t*.4);if(o.look){ty=o.look[0];tp=o.look[1]}if(name==='edge'&&till>1){ty=-.10;tp=.20+.05*sin(t*1.1)}if(name==='hair'){ty=ty*.4-.22;tp=tp*.5+.05}if(name==='away'&&!o.look)ty=.55+.2*sin(t*.4);
    sp(hy,Z.y,5,4.2,dt);sp(st,Z.t,6,4.4,dt);sp(ln,Z.l,7,4.6,dt);sp(kt,Z.k+.03*sin(t*.23),7,4.6,dt);sp(yaw,cl(ty-hy.x,-1.3,1.3),26,9.5,dt);sp(pit,tp,26,9.5,dt);sp(tor,cl(yaw.x*.30,-.34,.34),9,5.6,dt);sp(bow,G,34,10,dt);
    sp(hip,Z.h*(1-.10*G)+wt*.13,6.5,4.3,dt);const h=mix(hip.x,o.sway||0,wk),ey=cl(ty-hy.x-yaw.x,-.45,.45)+sx,ep=cl(tp-pit.x,-.25,.25)+sy;
    // ---- hips: the weight lies on one leg and that side of the hips is higher; the waist and the shoulders lean the other way
    P[B.hips].set(h*.074,J[B.hips].y-(W.drop??.030)-.012*abs(h)*(W.drop?.5:1)+.0025*br+(o.dy||0),-.012*bow.x-.012+.010*sin(t*.29)+(o.dz||0));qe(Q[B.hips],.05+.05*bow.x+ln.x*.4,hy.x+tor.x*.25+(o.tw||0)*wk,h*.165);/* what rocks the trunk from outside (a heavy shot): the bend and the turn */const r0=o.rk?o.rk[0]:0,T=st.x+tor.x*.75+(o.rk?o.rk[1]:0),tw_=(o.tw||0)*wk*.9;
    bend(B.spine,-.075+.012*br+.09*bow.x+ln.x*.5+r0*.45,T*.45-tw_,-h*.17);bend(B.chest,-.045-.018*br+.10*bow.x+ln.x*.6+r0*.55,T*.55-tw_,-h*.115);const sum=T+hy.x-tw_*.89;
    const Y=yaw.x+hy.x-sum,nod=bow.x*.30;bend(B.neck,.06+pit.x*.35-.10*bow.x+nod*.6-r0*.35,Y*.42,h*.045+kt.x*.5+.02*sin(t*.5));bend(B.head,-.01+pit.x*.6-.06*bow.x+nod*.7+.006*br2,Y*.56,h*.035+kt.x*.7-Y*.06);bend(B.jaw,0,0,0);
    // ---- eyes and lids
    const shut=bl>0?sm(1-abs(bl-.1)/.1):0;for(const e of SIDE){bend(e.ey,ep*.8,ey*.8,0);bend(e.lid,mix((W.lid??.10)+cl(ep,-.1,.25)*.3+.02*bow.x+(o.lid||0),W.shut||.74,max(shut,o.sleep||0)),0,0)}
    // ---- legs: a foot stands where it stands until another pose asks it to step, and only while the other one carries her
    SIDE.forEach((e,i)=>{const s=e.s,f=feet[i],b=Z.f[i],o2=feet[1-i];if(f.u>=1&&o2.u>=1&&hypot(f.c[0]-b[0],f.c[1]-b[1])>.012&&h*s<.25){f.a=[...f.c];f.b=[...b];f.u=0}if(f.u<1){f.u=min(1,f.u+dt/.55);const k=sm(f.u);for(let j=0;j<3;j++)f.c[j]=mix(f.a[j],f.b[j],k)}
      const gw=wk>0&&o.step?o.step(i):null;if(gw){f.u=1;f.c[0]=mix(f.c[0],gw[0],wk);f.c[1]=mix(f.c[1],gw[1],wk);f.c[2]=mix(f.c[2],.10,wk)}const up=gw?gw[2]*wk:f.u<1?sin(PI*f.u):0,free=sm(-h*s*1.6),heel=gw?gw[3]*wk:b[3]*free+.45*up;f.h=(f.h||0)+(heel-(f.h||0))*(1-exp(-dt*(gw?16:7)));place(e.th);const hl=f.h,cy=cos(s*f.c[2]),sy=sin(s*f.c[2]),az=.115*(1-cos(hl)),ay=.115*sin(hl)*.82+.035*up;
      v0.set(s*f.c[0]+sy*az,J[e.ft].y+ay,f.c[1]+cy*az);if(o.kick&&i&&o.kick[1]>0){/* a leg thrown at somebody */v2.set(s*o.kick[2],J[e.ft].y+o.kick[3],o.kick[4]);v0.lerp(v2,o.kick[1])}v2.set(s*(.10+f.c[2]*.75)-s*.10*free,o.kick&&i?.6*o.kick[1]:0,1);O.leg(i,v0,v2);qe(Q[e.ft],o.kick&&i?hl-1.15*o.kick[1]:hl,s*f.c[2],0);bend(e.toe,-hl*.8,0,0)});
    // ---- arms: every number of the pose is a spring, so a new pose grows out of the old one
    const PZ=POSE_[name],cq=Q[B.chest],k=o.snap||(name===HAIL||greet>0?46:name==='hair'?17:13),c=o.snap?1.5*Math.sqrt(k):k>30?11.2:k>15?7.4:6.6;SIDE.forEach((e,i)=>{const s=e.s,a=arm[i],p=PZ[i],stroke=name==='hair'&&i?sm((LONG.hair-till-1.1)/1.2):0;for(let j=0;j<12;j++)sp(a[j],p[j]+(stroke&&j<3?[.03,-.09,-.10][j]*stroke:0),i?k*.88:k,c,dt);
      bend(e.cla,0,s*(.03-.10*bow.x),s*(.012*br+.05*cl(a[1].x+.3)*1.2));place(e.ua);
      // the hands breathe with her and are never quite still
      w.set(s*(a[0].x+.004*sin(t*.8+i*2)),a[1].x+.006*br2,a[2].x+.005*sin(t*.63+i)+(o.swing?o.swing[i]*wk:0)).applyQuaternion(cq).add(P[B.chest]);v2.set(s*a[9].x,a[10].x,a[11].x).applyQuaternion(cq);O.arm(i,w,v2);
      v0.set(s*a[6].x,a[7].x,a[8].x).applyQuaternion(cq);v2.set(s*a[3].x,a[4].x+.012*sin(t*.9+i),a[5].x).applyQuaternion(cq).normalize();v0.addScaledVector(v2,-v0.dot(v2)).normalize();look(Q[e.ha],v0,v2).multiply(e.ha0);
      place(e.sw);Q[e.sw].copy(Q[e.ha]);if(i&&tw>0){const u=1-tw/1.15;Q[e.sw].multiply(q0.setFromAxisAngle(e.palm,-2*PI*sm(u)))}O.pads(i)});
    if(o.nohair)return br;
    // ---- the hair hangs by itself and comes after her
    const Yw=yaw.x+hy.x;if(dt>0){hv=(Yw-hy0)/dt;hy0=Yw;pv=(P[B.hips].x-px0)/dt;px0=P[B.hips].x}const air=.5+.5*sin(t*.53),hp=pit.x+nod*1.3,rl=(h*.05+kt.x)*.7;
    const hang1=(b,s,ax,ay,az)=>{sp(s[0],ax,b===B.hb1?80:46,b===B.hb1?10:6.2,dt);sp(s[1],az,b===B.hb1?80:46,b===B.hb1?10:6.2,dt);Q[b].copy(qe(q1,s[0].x,ay,s[1].x));place(b)};
    const cY=sum;hang1(B.hb1,hair[0],hp*.45,mix(cY,Yw,.92),-hv*.03+rl);hang1(B.hb2,hair[1],.02+.012*sin(t*1.1)+max(0,.05*bow.x),mix(cY,Yw,.45),-hv*.07+.012*sin(t*.9)*air);hang1(B.hb3,hair[2],.03+.02*sin(t*1.1-.8),mix(cY,Yw,.2),-hv*.12+.02*sin(t*.9-.7)*air);
    [[B.hfL,B.hgL,3],[B.hfR,B.hgR,5]].forEach(([a,b,i])=>{hang1(a,hair[i],(pit.x+nod*1.45)*.97,Yw*.97,-hv*.02+rl);hang1(b,hair[i+1],-.05-.02*sin(t*1.05+i)-.10*bow.x,mix(cY,Yw,.35),-hv*.08+.014*sin(t*.85+i)*air)});
    return br}
  return{mind,pose,arm,feet,get name(){return name},do(k,T=8){if(k==='greet'){greet=2.7;go(HAIL,2.7)}else if(k==='twirl'){tw=1.15}else{greet=0;go(k,T)}}}}

export function makeLady(parent,{x=0,y=0,z=0,ry=0,scale=1,far}={}){
  let A=null,fq=null,fp=null,fk=0;const O=makeBody(parent,{scale,far,hung:()=>{O.write(M.pose(0,{far:99}))}}),M=makeStand(O),g=O.g,{P,Q}=O,o={far:99,sit:false,look:null,own:false},lk=[0,0];g.position.set(x,y,z);g.rotation.y=ry;O.hang();
  A={g,O,arm:M.arm,POSE,get name(){return M.name},get ready(){return O.ready},set off(v){O.off=v},get off(){return O.off},do:M.do,
    // she comes out of another body of the same build (possess.js) and goes over into her own stance
    from(o2){fq=o2.Q.map(q=>q.clone());fp=o2.P[B.hips].clone();fk=1},
    // king: where the hero stands, in the measures of the hall; sit: he is on the throne
    tick(dt,king,sit){if(O.off||!O.meshes.length)return;dt=min(dt,.1);O.lod();o.far=king?hypot(king.x-x,king.z-z):99;o.sit=sit;o.look=null;if(king){const dx=king.x-x,dz=king.z-z,l=o.far;if(l<11&&l>.3){const a=wr(atan2(dx,dz)-ry);if(abs(a)<1.95){lk[0]=cl(a,-1.35,1.35);lk[1]=cl(atan2(y+1.62*scale-(king.y+(sit?1.35:1.75)),l),-.4,.5);o.look=lk}}}
      M.mind(dt,o);let b=0;for(let r=dt;r>1e-5;r-=1/60)b=M.pose(min(r,1/60),o);if(fk>0){fk=max(0,fk-dt/.7);const k=sm(fk);for(let i=0;i<Q.length;i++)Q[i].slerp(fq[i],k);P[B.hips].lerp(fp,k);for(let i=1;i<Q.length;i++)O.place(i)}O.write(b);O.rags.step(dt);O.mask.step(dt)}};
  return A}
