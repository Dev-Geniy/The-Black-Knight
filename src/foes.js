// ===== the enemies: skinned bodies drawn in one call for each kind, posed by rules and not by recordings
import * as THREE from 'three';
import {scene} from './world.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
const NB=22,W=NB*3+2,[PEL,SPI,CHE,NEC,HEA,JAW,UAL,FAL,HAL,UAR,FAR,HAR,THL,SHL,FTL,THR,SHR,FTR,E0,E1,E2,E3]=Array.from({length:NB},(_,i)=>i);
const {sin,cos,abs,min,max,hypot,PI,exp,sign}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wr=a=>Math.atan2(sin(a),cos(a));
export const KINDSF={},LOW={v:false};
// ---- quaternions in plain numbers
const qm=(o,a,b)=>{const ax=a[0],ay=a[1],az=a[2],aw=a[3],bx=b[0],by=b[1],bz=b[2],bw=b[3];o[0]=ax*bw+aw*bx+ay*bz-az*by;o[1]=ay*bw+aw*by+az*bx-ax*bz;o[2]=az*bw+aw*bz+ax*by-ay*bx;o[3]=aw*bw-ax*bx-ay*by-az*bz;return o};
const rotv=(o,q,x,y,z)=>{const a=q[0],b=q[1],c=q[2],w=q[3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx;return o};
const qe=(o,x,y,z)=>{const a=sin(x/2),b=sin(y/2),c=sin(z/2),A=cos(x/2),B=cos(y/2),C=cos(z/2);o[0]=a*B*C+A*b*c;o[1]=A*b*C-a*B*c;o[2]=A*B*c+a*b*C;o[3]=A*B*C-a*b*c;return o};
const conj=(o,q)=>{o[0]=-q[0];o[1]=-q[1];o[2]=-q[2];o[3]=q[3];return o};
const arc=(o,ax,ay,az,bx,by,bz)=>{const d=ax*bx+ay*by+az*bz;if(d<-.9999){o[0]=1;o[1]=o[2]=o[3]=0;return o}o[0]=ay*bz-az*by;o[1]=az*bx-ax*bz;o[2]=ax*by-ay*bx;o[3]=1+d;const l=1/hypot(o[0],o[1],o[2],o[3]);for(let i=0;i<4;i++)o[i]*=l;return o};
// a frame whose −y looks along d and whose z leans to the pole p
const fr=(o,dx,dy,dz,px,py,pz)=>{const Yx=-dx,Yy=-dy,Yz=-dz,k=px*Yx+py*Yy+pz*Yz;let zx=px-Yx*k,zy=py-Yy*k,zz=pz-Yz*k;const l=1/(hypot(zx,zy,zz)||1);zx*=l;zy*=l;zz*=l;const xx=Yy*zz-Yz*zy,xy=Yz*zx-Yx*zz,xz=Yx*zy-Yy*zx,t=xx+Yy+zz;let s;
  if(t>0){s=.5/Math.sqrt(t+1);o[3]=.25/s;o[0]=(Yz-zy)*s;o[1]=(zx-xz)*s;o[2]=(xy-Yx)*s}else if(xx>Yy&&xx>zz){s=2*Math.sqrt(1+xx-Yy-zz);o[3]=(Yz-zy)/s;o[0]=.25*s;o[1]=(Yx+xy)/s;o[2]=(zx+xz)/s}else if(Yy>zz){s=2*Math.sqrt(1+Yy-xx-zz);o[3]=(zx-xz)/s;o[0]=(Yx+xy)/s;o[1]=.25*s;o[2]=(zy+Yz)/s}else{s=2*Math.sqrt(1+zz-xx-Yy);o[3]=(xy-Yx)/s;o[0]=(zx+xz)/s;o[1]=(zy+Yz)/s;o[2]=.25*s}return o};
const T0=[0,0,0,1],T1=[0,0,0,1],T2=[0,0,0,1],v0=[0,0,0],v1=[0,0,0];
// ---- the bones of everyone on the field live in one picture
let ROWS=64,buf=new Float32Array(W*ROWS*4),tex;const uB={value:null},uTime={value:0},uTex={value:1/W};
function table(){tex=new THREE.DataTexture(buf,W,ROWS,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;uB.value=tex}table();
function grow(){const b=new Float32Array(W*ROWS*2*4);b.set(buf);buf=b;ROWS*=2;tex.dispose();table()}
const VH=`attribute vec4 skI,skW;attribute float iR;uniform highp sampler2D uB;varying float vNk,vSd;varying vec3 vRest;flat varying vec4 vHit;flat varying vec4 vTint;
mat4 bn(float i){int r=int(iR),c=int(i)*3;vec4 a=texelFetch(uB,ivec2(c,r),0),b=texelFetch(uB,ivec2(c+1,r),0),d=texelFetch(uB,ivec2(c+2,r),0);return mat4(a.x,b.x,d.x,0.,a.y,b.y,d.y,0.,a.z,b.z,d.z,0.,a.w,b.w,d.w,1.);}
`,VB=`mat4 sk=bn(skI.x)*skW.x+bn(skI.y)*skW.y+bn(skI.z)*skW.z+bn(skI.w)*skW.w;vRest=position;vNk=dot(skW,step(vec4(3.5),skI)*step(skI,vec4(5.5)));vSd=step(.5,vNk);if(texelFetch(uB,ivec2(66,int(iR)),0).a>1.5){if(vNk>=.5)sk=vNk>.985?sk:bn(4.);else if(vNk>.02)sk=bn(3.);}`;
function material(k){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:k.env||.8});m.transparent=!!k.alpha;if(k.alpha)m.opacity=k.alpha;m.defines={...m.defines,USE_UV:''};
  m.onBeforeCompile=s=>{s.uniforms.uB=uB;s.uniforms.uTime=uTime;const wet=k.n==='siren',oak=k.n==='rootk',dry=k.n==='sandk'||wet||oak;s.uniforms.tA=k.tA;s.uniforms.tN=k.tN;s.uniforms.uGlow={value:k.glow||1};
    s.vertexShader=VH+s.vertexShader.replace('#include <beginnormal_vertex>',VB+'vHit=texelFetch(uB,ivec2('+(NB*3)+',int(iR)),0);vTint=texelFetch(uB,ivec2('+(NB*3+1)+',int(iR)),0);vec3 objectNormal=normalize(mat3(sk)*normal);').replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(position,1.)).xyz;');
    s.fragmentShader=`uniform sampler2D tA,tN;uniform float uTime,uGlow;varying float vNk,vSd;varying vec3 vRest;flat varying vec4 vHit;flat varying vec4 vTint;vec4 qA,qN;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat3 tfr(vec3 e,vec3 N,vec2 uv){vec3 q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),c=d==0.?0.:inversesqrt(d);return mat3(T*c,B*c,N);}
`+s.fragmentShader.replace('#include <map_fragment>',`float burn=0.,hb=vHit.a;if(hb>1.5){hb-=2.;if(vSd>.004&&vSd<.996)discard;burn=smoothstep(.3,.02,abs(vNk-.5))*.8;}if(hb>0.){float q=n3(vRest*13.)*.6+n3(vRest*31.)*.4;if(q<hb*1.15-.08)discard;burn=max(burn,smoothstep(.08,0.,q-(hb*1.15-.08)));}qA=texture2D(tA,vUv);qN=texture2D(tN,vUv);diffuseColor.rgb*=min(vec3(1.),qA.rgb*1.38)*mix(vec3(1.),vTint.rgb,.62);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.06,qN.b);').replace('#include <metalnessmap_fragment>','float metalnessFactor=qN.a*.82;')
      .replace('#include <normal_fragment_maps>','{vec3 q=vec3(qN.xy*2.-1.,0.);q.xy*=1.15;q.z=sqrt(max(.02,1.-dot(q.xy,q.xy)));normal=normalize(tfr(-vViewPosition,normal,vUv)*q);}')
      .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=qA.rgb*qA.a*uGlow*vTint.a+vHit.rgb*(.35+.65*pow(1.-abs(dot(normalize(vViewPosition),normal)),1.5))+burn*vec3(3.2,.9,.16);{float r=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=qA.rgb*(r*.3+.035);}`);
    if(dry){const U_=oak?ROOTU:wet?WETU:SANDU;s.uniforms.uCut=U_.cut;s.uniforms.uDry=U_.dry;s.vertexShader='varying float vWy;\n'+s.vertexShader.replace('vec3 transformed=(sk*vec4(position,1.)).xyz;','vec3 transformed=(sk*vec4(position,1.)).xyz;vWy=transformed.y;');s.fragmentShader='varying float vWy;uniform float uCut,uDry;\n'+s.fragmentShader.replace('float burn=0.','if(vWy>uCut+(n3(vRest*7.)-.5)*1.3+(n3(vRest*40.)-.5)*.35)discard;float dk_=clamp(uDry*1.5-n3(vRest*5.)*.5,0.,1.);float burn=0.').replace('float roughnessFactor=max(.06,qN.b);',oak?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.165,.125)*(.45+.9*n3(vRest*vec3(60.,7.,60.)))*(.6+dot(qA.rgb,vec3(.6))),dk_);float roughnessFactor=mix(max(.06,qN.b),1.,dk_);':wet?'diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.03,.13,.15),vec3(.16,.42,.44),dot(qA.rgb,vec3(.6))+.35*n3(vRest*14.)),dk_);float roughnessFactor=mix(max(.06,qN.b),.05,dk_);':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.34,.17)*(.62+.5*n3(vRest*90.))*(.55+dot(qA.rgb,vec3(.5))),dk_);float roughnessFactor=mix(max(.06,qN.b),1.,dk_);').replace('float metalnessFactor=qN.a*.82;','float metalnessFactor=qN.a*.82*(1.-dk_);').replace('qA.rgb*qA.a*uGlow*vTint.a','qA.rgb*qA.a*uGlow*vTint.a*(1.-dk_)')}};
  m.customProgramCacheKey=()=>'foe'+(k.alpha?1:0)+(k.n==='sandk'?'s':k.n==='siren'?'w':k.n==='rootk'?'o':'');return m}
const depthM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});depthM.onBeforeCompile=s=>{s.uniforms.uB=uB;s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>',VB+'vHit=texelFetch(uB,ivec2('+(NB*3)+',int(iR)),0);vTint=vec4(1.);vec3 transformed=(sk*vec4(position,1.)).xyz;');s.fragmentShader='varying float vNk,vSd;varying vec3 vRest;flat varying vec4 vHit;flat varying vec4 vTint;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vHit.a>1.5?vSd>.004&&vSd<.996||vHit.a>2.45:vHit.a>.45)discard;')};
// ---- a kind of enemy: its body, its look, how it moves
const LOOK={ghost:{alpha:.8,glow:1.5,env:.4},blob:{env:1.1,glow:.22},hound:{glow:3.2},gold:{env:1.5,glow:2.4},shaman:{glow:2.8},boss:{glow:2.6},stump:{glow:2.6},bomber:{glow:2.6},spit:{glow:1},skel:{glow:3},walk:{glow:2.2},run:{glow:2.4},armor:{glow:2.6},brute:{glow:2.2},flyer:{glow:1.6},ram:{glow:2.6},shield:{glow:2.6},chief:{glow:2.6},troll:{glow:3.2},queen:{glow:3.4},raven:{glow:3.4,env:1.15},sandk:{glow:3.2,env:1.1},siren:{glow:3,env:1.15},rootk:{glow:3,env:.7}};
// the King of Sand turns to sand (dry 0..1) and the wind takes him from the crown down (all above cut is gone)
export const SANDU={cut:{value:1e9},dry:{value:0}};// the drowned queen becomes water in the same way
export const WETU={cut:{value:1e9},dry:{value:0}};// and the king of the forest becomes plain wood
export const ROOTU={cut:{value:1e9},dry:{value:0}};
const b64=s=>{const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o.buffer};
function kind(n){const d=window.FOES&&window.FOES[n];if(!d)return null;const B=new Uint8Array(b64(d.g)),N=d.n,vl=B[0]|B[1]<<8|B[2]<<16|B[3]<<24,ni=d.lod.reduce((a,b)=>a+b,0),VB_=new Uint8Array(N*20),IB=new Uint8Array(ni*2);MeshoptDecoder.decodeVertexBuffer(VB_,N,20,B.subarray(4,4+vl));MeshoptDecoder.decodeIndexBuffer(IB,ni,2,B.subarray(4+vl));const X=new Uint16Array(IB.buffer),dv=new DataView(VB_.buffer),P=new Uint16Array(N*3),U=new Uint16Array(N*2),O=new Int8Array(N*2),I=new Uint8Array(N*4),S=new Uint8Array(N*4);for(let i=0;i<N;i++){const o=i*20;for(let j=0;j<3;j++)P[i*3+j]=dv.getUint16(o+j*2,true);U[i*2]=dv.getUint16(o+6,true);U[i*2+1]=dv.getUint16(o+8,true);O[i*2]=dv.getInt8(o+10);O[i*2+1]=dv.getInt8(o+11);for(let j=0;j<4;j++){I[i*4+j]=VB_[o+12+j];S[i*4+j]=VB_[o+16+j]}}
  const pos=new Float32Array(N*3),nor=new Int8Array(N*4);for(let i=0;i<N;i++){for(let j=0;j<3;j++)pos[i*3+j]=d.lo[j]+(d.hi[j]-d.lo[j])*P[i*3+j]/65535;let x=O[i*2]/127,y=O[i*2+1]/127,z=1-abs(x)-abs(y);if(z<0){const a=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(a))*(y<0?-1:1)}const l=127/hypot(x,y,z);nor[i*4]=x*l;nor[i*4+1]=y*l;nor[i*4+2]=z*l}
  const k={n,...LOOK[n],d,tA:{value:null},tN:{value:null},J:d.J,par:d.par,L:[],ready:false,h:d.hi[1]};
  k.Qb=d.D.map((q,i)=>i>5&&i<18?arc([0,0,0,1],0,-1,0,...q):[0,0,0,1]);k.Qc=k.Qb.map(q=>conj([0,0,0,1],q));k.off=d.J.map((q,i)=>{const p=d.par[i];return p<0?q.slice():rotv([0,0,0],k.Qc[p],q[0]-d.J[p][0],q[1]-d.J[p][1],q[2]-d.J[p][2])});k.rest=k.Qb.map((q,i)=>{const p=d.par[i];return p<0?q:qm([0,0,0,1],k.Qc[p],q)});
  k.len=(a,b)=>hypot(d.J[a][0]-d.J[b][0],d.J[a][1]-d.J[b][1],d.J[a][2]-d.J[b][2]);k.l1=k.len(THL,SHL);k.l2=k.len(SHL,FTL);k.a1=k.len(UAL,FAL);k.a2=k.len(FAL,HAL);k.order=[];{const done=new Set();while(k.order.length<NB)for(let i=0;i<NB;i++)if(!done.has(i)&&(d.par[i]<0||done.has(d.par[i]))){done.add(i);k.order.push(i)}}
  const base={position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(nor,4,true),uv:new THREE.BufferAttribute(U,2,true),skI:new THREE.BufferAttribute(I,4),skW:new THREE.BufferAttribute(S,4,true)};k.mat=material(k);let a=0;
  d.lod.forEach((c,i)=>{const g=new THREE.InstancedBufferGeometry();Object.assign(g.attributes,base);g.setIndex(new THREE.BufferAttribute(X.slice(a,a+c),1));a+=c;const r=new THREE.InstancedBufferAttribute(new Float32Array(256),1);r.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',r);g.instanceCount=0;const m=new THREE.Mesh(g,k.mat);m.frustumCulled=false;m.visible=false;m.castShadow=i<2;m.receiveShadow=i<2;m.customDepthMaterial=depthM;m.matrixAutoUpdate=false;m.userData.foe=1;scene.add(m);k.L.push({m,g,r,c:0})});d.g=null;return KINDSF[n]=k}
const cv=document.createElement('canvas');async function dress(k,S){const pic=async(u,w,h)=>{const i=new Image();i.src=u;await i.decode();cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingQuality='high';c.drawImage(i,0,0,w,h);return c.getImageData(0,0,w,h).data},d=k.d,n=S*S;
  const a=await pic(d.a,S,S),A=new Uint8Array(a),m=await pic(d.m,S*2,S),N=new Uint8Array(n*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4,q=y*S*2+x;N[o]=m[q*4];N[o+1]=m[(q+S)*4]}
  const r=await pic(d.r,S*3,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4,q=y*S*3+x;N[o+2]=r[q*4];N[o+3]=r[(q+S)*4];A[o+3]=r[(q+S*2)*4]}
  const t=(D,srgb)=>{const q=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.generateMipmaps=true;q.minFilter=THREE.LinearMipmapLinearFilter;q.magFilter=THREE.LinearFilter;q.anisotropy=4;q.needsUpdate=true;return q};k.tA.value=t(A,true);k.tN.value=t(N,false);k.ready=true;d.a=d.m=d.r=null}
// called once while the game loads
export async function dressAll(small,nap,say){await MeshoptDecoder.ready;const L=Object.keys(window.FOES||{});let i=0;for(const n of L){const k=KINDSF[n]||kind(n);await dress(k,(small?512:1024)*(n==='troll'||n==='queen'||n==='raven'||n==='sandk'||n==='siren'||n==='rootk'?2:1));say&&say(++i/L.length);await nap()}}
export const kindOf=n=>KINDSF[n==='blobs'?'blob':n]||kind(n==='blobs'?'blob':n);
// ===== how each one walks: length of a step, crouch, lean forward, swing of the arms, lift of the feet, how it rolls from side to side
const GAIT={walk:{st:.62,cr:.05,ln:.2,arm:.2,lift:.07,roll:.09,limp:1,up:-.35},run:{st:1.5,cr:.13,ln:.55,arm:.85,lift:.24,roll:.04,up:-.3,duty:.38},armor:{st:.72,cr:.03,ln:.06,arm:.35,lift:.09,roll:.05,up:-.12},brute:{st:.8,cr:.07,ln:.2,arm:.45,lift:.11,roll:.13,up:-.1,wide:.05},bomber:{st:.95,cr:.08,ln:.3,arm:.5,lift:.14,roll:.06,up:-.4,duty:.5},gold:{st:1.6,cr:.1,ln:.35,arm:.95,lift:.26,roll:.05,up:-.5,duty:.36},shaman:{st:.6,cr:.05,ln:.2,arm:.12,lift:.06,roll:.04,up:-.3},flyer:{st:1,cr:0,ln:.7,arm:.1,lift:0,roll:0,up:-.3,fly:1},spit:{st:.6,cr:.1,ln:.0,arm:.3,lift:.09,roll:.14,up:-.35,wide:.04},ram:{st:.72,cr:.09,ln:.1,arm:0,lift:.1,roll:.08,up:0,wide:.05},skel:{st:.85,cr:.03,ln:.08,arm:.3,lift:.12,roll:.05,up:-.15},shield:{st:.66,cr:.09,ln:.12,arm:.1,lift:.08,roll:.05,up:0,wide:.02},rootk:{st:.8,cr:.05,ln:.14,arm:.25,lift:.1,roll:.1,up:-.15,wide:.06},siren:{st:.8,cr:.02,ln:.06,arm:.15,lift:.05,roll:.05,up:-.15,wide:.04},sandk:{st:.9,cr:.04,ln:.12,arm:.3,lift:.12,roll:.08,up:-.15,wide:.05},raven:{st:1.05,cr:.05,ln:.22,arm:.2,lift:.17,roll:.06,up:-.25},queen:{st:2,cr:0,ln:.12,arm:.1,lift:0,roll:0,up:-.7,ghost:1},ghost:{st:2,cr:0,ln:.25,arm:.1,lift:0,roll:0,up:-.7,ghost:1},boss:{st:.85,cr:.05,ln:.1,arm:.35,lift:.12,roll:.09,up:-.1,wide:.04},chief:{st:.82,cr:.08,ln:.22,arm:.45,lift:.12,roll:.12,up:-.1,wide:.05},troll:{st:.95,cr:.06,ln:.34,arm:.4,lift:.13,roll:.11,up:-.2,wide:.07},stump:{st:.42,cr:0,ln:.05,arm:.3,lift:.12,roll:.16,up:-.2,wide:.03},hound:{st:1.7,quad:1},blob:{st:.9,blob:1}};
export const flat=()=>0;let hOf=flat;export const groundIs=f=>hOf=f;
// ---- the working body: turns of the bones here, then all of them are carried over in one go
const Q=Array.from({length:NB},()=>[0,0,0,1]),QW=Array.from({length:NB},()=>[0,0,0,1]),PW=Array.from({length:NB},()=>[0,0,0]),SETQ=new Array(NB).fill(null),SETP=new Array(NB).fill(null),RT={y:0,x:0,z:0,sx:1,sy:1};
const E=(b,x,y=0,z=0)=>qe(Q[b],x,y,z),A2=(b,x,y=0,z=0)=>{qe(T1,x,y,z);const c=Q[b].slice();qm(Q[b],c,T1)};
function carry(k){for(const b of k.order){const p=k.par[b];if(p<0){QW[b][0]=Q[b][0];QW[b][1]=Q[b][1];QW[b][2]=Q[b][2];QW[b][3]=Q[b][3];PW[b][0]=k.J[b][0]+RT.x;PW[b][1]=k.J[b][1]+RT.y;PW[b][2]=k.J[b][2]+RT.z}
    else{const f=k.off[b];rotv(PW[b],QW[p],f[0],f[1],f[2]);PW[b][0]+=PW[p][0];PW[b][1]+=PW[p][1];PW[b][2]+=PW[p][2];if(SETQ[b]){for(let i=0;i<4;i++)QW[b][i]=SETQ[b][i]}else qm(QW[b],QW[p],Q[b])}
    if(SETP[b]){PW[b][0]=SETP[b][0];PW[b][1]=SETP[b][1];PW[b][2]=SETP[b][2]}}}
// two bones reach for a point; the joint bends towards the pole
function reach(k,a,b,c,l1,l2,x,y,z,px,py,pz,soft=.995){const o=PW[a];let dx=x-o[0],dy=y-o[1],dz=z-o[2],d=hypot(dx,dy,dz)||1e-4;const m=(l1+l2)*soft,D=min(d,m);dx/=d;dy/=d;dz/=d;const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),sa=Math.sqrt(1-ca*ca);let k0=px*dx+py*dy+pz*dz,qx=px-dx*k0,qy=py-dy*k0,qz=pz-dz*k0;const l=1/(hypot(qx,qy,qz)||1);qx*=l;qy*=l;qz*=l;
  const ux=dx*ca+qx*sa,uy=dy*ca+qy*sa,uz=dz*ca+qz*sa,ex=o[0]+ux*l1,ey=o[1]+uy*l1,ez=o[2]+uz*l1,wx=o[0]+dx*D,wy=o[1]+dy*D,wz=o[2]+dz*D;let gx=wx-ex,gy=wy-ey,gz=wz-ez;const g=1/(hypot(gx,gy,gz)||1);gx*=g;gy*=g;gz*=g;fr(QW[a],ux,uy,uz,px,py,pz);fr(QW[b],gx,gy,gz,px,py,pz);PW[b][0]=ex;PW[b][1]=ey;PW[b][2]=ez;PW[c][0]=wx;PW[c][1]=wy;PW[c][2]=wz}
function sub(k,b){const p=k.par[b],f=k.off[b];rotv(PW[b],QW[p],f[0],f[1],f[2]);for(let i=0;i<3;i++)PW[b][i]+=PW[p][i]}
const kidsOf=(k,b)=>k.kids?.[b]||((k.kids=k.kids||{})[b]=k.order.filter(i=>{for(let p=k.par[i];p>=0;p=k.par[p])if(p===b)return true;return false}));
const after=(k,b)=>{for(const i of kidsOf(k,b)){sub(k,i);if(SETQ[i])for(let j=0;j<4;j++)QW[i][j]=SETQ[i][j];else qm(QW[i],QW[k.par[i]],Q[i]);if(SETP[i])for(let j=0;j<3;j++)PW[i][j]=SETP[i][j]}};
let seedN=0;
export function newBody(type){const k=kindOf(type);return{k,ph:Math.random(),go:0,look:0,lookY:0,sx:0,sz:0,vx:0,vz:0,tw:0,cape:0,cv:0,px:NaN,pz:0,yaw:0,sd:(seedN+=1.618)%10,Q:null,rag:null,tint:[1,1,1],glow:1,burn:0,hit:[0,0,0],jaw:0,row:-1,hurt:0,flap:0}}
const HITC=[0,0,0];
// ---- the pose of a living one. o: target [x,y,z] to look at, hit: it strikes, cd: time to the blow, act: a special move
export function pose(z,dt,o={}){const b=z.b,k=b.k,n=k.n,G=GAIT[n],p=z.g.position,s=z.g.scale.x||1,yaw=z.g.rotation.y,t=performance.now()/1000+b.sd*7;if(b.px!==b.px){b.px=p.x;b.pz=p.z;b.yaw=yaw}
  const mx=p.x-b.px,mz=p.z-b.pz,mv=hypot(mx,mz);b.px=p.x;b.pz=p.z;const spd=dt>0?min(12,mv/dt)/s:0,fw=mv>1e-5?(mx*sin(yaw)+mz*cos(yaw))/mv:1,sd=mv>1e-5?(mx*cos(yaw)-mz*sin(yaw))/mv:0;b.go+=(cl(spd/.9)-b.go)*min(1,dt*9);b.v=(b.v||0)+(spd-(b.v||0))*min(1,dt*8);b.fw=(b.fw??1)+(fw-(b.fw??1))*min(1,dt*8);b.sd2=(b.sd2||0)+(sd-(b.sd2||0))*min(1,dt*8);const turn=wr(yaw-b.yaw)/max(dt,.001);b.yaw=yaw;b.tw+=(cl(turn*.06,-.35,.35)-b.tw)*min(1,dt*7);
  // what it looks at, with the head and not with the whole body
  let ly=0,lx=0;if(o.at){const dx=o.at[0]-p.x,dz=o.at[2]-p.z,d=hypot(dx,dz);if(d<18){ly=cl(wr(Math.atan2(dx,dz)-yaw),-1.15,1.15);if(abs(wr(Math.atan2(dx,dz)-yaw))>2.2)ly=0;lx=cl(Math.atan2((p.y+1.6*s)-(o.at[1]+1.5),d+.6),-.7,.7)}}else{ly=sin(t*.37)*sin(t*.23+1)*.8;lx=.05*sin(t*.5)}b.look+=(ly-b.look)*min(1,dt*(o.at?6:2));b.lookY+=(lx-b.lookY)*min(1,dt*5);
  // a blow shakes the body: a spring that comes to rest
  if(z.hit>b.hurt+.02){const a=z.fk>0?(z.fs||0):Math.random()*1.6-.8,f=z.fk>0?9:4.5;b.vx-=f*(.8+.4*Math.random());b.vz-=a*f*1.1}b.hurt=z.hit;{const K=190,C=15;b.vx+=(-K*b.sx-C*b.vx)*dt;b.vz+=(-K*b.sz-C*b.vz)*dt;b.sx+=b.vx*dt;b.sz+=b.vz*dt;b.sx=cl(b.sx,-.9,.9);b.sz=cl(b.sz,-.8,.8)}
  for(let i=0;i<NB;i++){SETQ[i]=SETP[i]=null;Q[i][0]=Q[i][1]=Q[i][2]=0;Q[i][3]=1}RT.x=RT.y=RT.z=0;RT.sx=RT.sy=1;const go=b.go,hit=o.hit,big=n==='brute'||n==='boss'||n==='chief'||n==='ram'||n==='stump'||n==='troll'||n==='queen'||n==='raven'||n==='sandk'||n==='siren'||n==='rootk';
  // one blow: slow draw back, fast strike, rest
  const c=1-cl(z.hitCd??1),up=hit?(c>.8?1-sm((c-.8)/.2):sm((c-.3)/.45)):0,dn=hit?(c>.8?sm((c-.8)/.2):1-sm(c/.3)):0,act=z.act,ak=act?act.k:'',au=act?cl(act.t/act.T):0,stun=z.stun>0&&!(z.sst>0)?1:0,roar=z.roar>0&&z.prey&&!hit?1:0;
  const st=G.st*(1+.25*cl(b.v-1.5,0,3)*(G.quad?1:.5));b.ph=(b.ph+(b.v*dt/st)*(b.fw<-.3?-1:1)*(stun?0:1)+1)%1;const ph=b.ph*2*PI;
  if(G.quad)hound();else if(G.blob)blob();else man();
  function man(){const run=G.duty&&go>.3?1:0,fly=G.fly||0,gh=G.ghost||0,br=sin(t*(1.6+.3*run))*.018,H=k.J[THL][1],ank=k.J[FTL][1],lean=G.ln*(.45+.55*go*(b.fw>0?1:-.4));let cr=G.cr*(.6+.4*go)+.012*sin(t*1.6),tilt=lean;
    const hop=run?abs(sin(ph))*.05*go:0,bob=(abs(cos(ph))*-.03+.0)*go*(big?1.4:1);RT.y=-cr+bob+hop;RT.x=sin(ph)*G.roll*.35*go;
    let ax=[G.up,G.up],ay=[.0,.0],az=[-.1,.1],el=[-.35,-.35],tx=0,ty=0,tz=0,hx=0,jaw=.12+.06*sin(t*1.9)+(run?.15:0);
    // the arms swing against the legs
    for(const i of[0,1]){const q=sin(ph+(i?0:PI))*go;ax[i]+=-q*G.arm;el[i]-=G.arm*.5*go*(1+q*.5)+(run?.55*go:0)}
    if(n==='walk'){ax[0]-=.45+.15*sin(t*.9);ax[1]-=.12;az[0]=-.02;hx+=.12*sin(t*.7);tz+=.06;if(z.prey){ax[0]-=.55;ax[1]-=.75;el[0]=-.3;el[1]=-.2}}
    if(n==='run'&&z.prey){ax[0]+=.1;jaw+=.3}
    if(fly){tilt=.75+.2*go;RT.y=sin(t*4.2-1)*.06;cr=0;ax=[-.5,-.5];el=[-.8,-.8]}
    if(gh){RT.y=.24+.09*sin(t*1.5);tilt=.16+.3*go;ax=[-.75+.14*sin(t*1.1),-.75+.14*sin(t*1.1+1.3)];el=[-.55,-.55];az=[-.16,.16]}
    if(n==='gold'&&go>.5)hx-=.15;
    if(stun){tilt+=.25+.08*sin(t*5);tx+=.1*sin(t*3.1);tz+=.16*sin(t*2.3);ax=[-.1,-.2];hx+=.45;jaw=.5;cr+=.06;RT.y-=.06}
    // blows
    let lung=0,step=0;if(hit&&!o.far&&n!=='spit'&&n!=='skel'){const mv=z.mv||0;jaw=.2+.5*up+.35*dn;
      if(n==='shield'){if(mv===1){ax[0]=-1.1-.5*dn+.5*up;el[0]=-1.2*up-.1;ty=.55*up-.7*dn;lung=.3*dn}else{ax[1]=-.4-2.3*up-.7*dn;el[1]=-.5-1.1*up+.4*dn;ty=-.35*up+.45*dn;tilt+=-.12*up+.3*dn;lung=.14*dn}}
      else if(n==='boss'){if(mv===2){ax[1]=-.7-.3*up-.6*dn;ay[1]=1.1*up-1.4*dn;el[1]=-.7*up;ty=-.75*up+.95*dn;tilt+=.15*dn}else{ax[1]=-.3-2.7*up-.9*dn;el[1]=-.5-1.0*up+.4*dn;az[1]=.1-.25*up;ax[0]=-.3-1.6*up-.2*dn;tilt+=-.28*up+.55*dn;ty=-.3*up+.3*dn}lung=-.1*up+.22*dn}
      else if(n==='ram'){tilt+=-.2*up+.2*dn;lung=-.32*up+.55*dn}
      else if(big||mv===0){for(const i of[0,1]){ax[i]=-.35-2.45*up-1.05*dn;el[i]=-.3-1.1*up+.15*dn;az[i]=(i?1:-1)*(-.05-.12*up)}tilt+=-.34*up+.62*dn;hx=.2*up-.25*dn;lung=-.14*up+.34*dn;cr+=.1*dn;RT.y-=.09*dn-.03*up}
      else{const i=mv-1,q=i?1:-1;ax[i]=-.75-.65*up-.75*dn;ay[i]=q*(.95*up-1.05*dn);az[i]=q*(.6*up+.05);el[i]=-.4-.8*up+.2*dn;ax[1-i]=-.35+.25*dn;el[1-i]=-.9;ty=q*(-.6*up+.75*dn);tilt+=-.1*up+.3*dn;tz=q*.12*(dn-up);lung=-.1*up+.32*dn}
      if(gh)lung*=1.4;step=dn}
    // bow and acid
    if(n==='skel'){const cd=z.hitCd??2,dr=hit?sm((1.05-cd)/.6):0,rl=hit&&cd>1.45?1:0;ax[0]=lerp(-.45,-1.5,hit?1:0);b.dr=dr;b.rl=rl;ty=hit?-.5:0;if(hit)tilt=.02}
    if(n==='spit'&&hit){const cd=z.hitCd??1,u=sm((.75-cd)/.6),f=cd>1.2?sm((cd-1.2)/.4):0;tilt+=-.35*u+.5*f;hx=-.35*u+.35*f;jaw=.25+1.0*f+.2*u;ax=[-.3+.7*u,-.3+.7*u];az=[-.5*u,.5*u];b.sw=1+.12*u-.1*f}else b.sw=1;
    if(roar){const u=sin(cl(1-z.roar/.6)*PI);tilt+=-.34*u;hx-=.55*u;jaw=.95*u;ax=[-.55,-.55];az=[-.95*u-.1,.95*u+.1];el=[-.7,-.7];tx+=.03*sin(t*50)*u}
    // special moves
    if(ak==='leap'){const u=au;tilt+=u<.25?.55*sm(u*4):.35;ax=[-1.9,-1.9];el=[-.5-.5*(1-u),-.5-.5*(1-u)];az=[-.3,.3];jaw=.9;cr+=u<.25?.24*sm(u*4):0;RT.y-=u<.25?.22*sm(u*4):0}
    if(ak==='charge'){tilt+=u0(au,.2)*.6;ax=n==='shield'?[-1.0,-.4]:[-.5,-.5];el=[-1.3,-1.3];az=[-.35,.35];hx-=.5;jaw=.7}
    if(ak==='smash'){const u=sm(au/.72),d=sm((au-.76)/.12);for(const i of[0,1]){ax[i]=-.4-2.5*u+1.7*d;el[i]=-.4-.9*u+.8*d;az[i]=(i?1:-1)*(-.12*u)}tilt+=-.4*u+1.25*d;hx=.3*u-.5*d;cr+=.05*u+.18*d;RT.y+=.05*u-.24*d;jaw=.4+.5*u}
    if(ak==='roar'){const u=sin(min(1,au*1.2)*PI);tilt-=.42*u;hx-=.6*u;jaw=1.1*u;ax=[-.7*u,-.7*u];az=[-1.15*u,1.15*u];el=[-.8,-.8];tx+=.05*sin(t*44)*u}
    if(ak==='cast'){const u=sin(cl(au)*PI);ax=[-1.9*u,-1.6*u];az=[-.5*u,.35*u];el=[-.5,-.4];tilt-=.2*u;hx-=.35*u;jaw=.6*u;RT.y+=.05*u}
    if(o.cage!==undefined){const q=o.cage;ax=[-.2-1.25*q+.1*sin(t*2.1),-.2-1.15*q+.1*sin(t*1.9+1)];el=[-.3-.5*q,-.3-.5*q];az=[.1*q,-.1*q];tilt+=.12+.12*q;jaw=.15+.3*q*abs(sin(t*2.3))}
    if(ak==='back'){tilt-=.25;ax=[-.9,-.9]}
    if(ak==='block'){ax[0]=-1.35;el[0]=-.7;cr+=.1;RT.y-=.08;tilt+=.18;hx+=.2}
    if(z.hy>0){tilt-=.75;ax=[-2,-1.7];az=[-.7,.7];hx=-.4;jaw=.8}
    const cp=z.cp;if(cp){// held, on its knees, run through: the scene says how
      const w=cp.w??1,m=(a,q)=>lerp(a,q||0,w);if(cp.ax){ax=ax.map((q,i)=>m(q,cp.ax[i]));ay=ay.map((q,i)=>m(q,cp.ay?cp.ay[i]:0));az=az.map((q,i)=>m(q,cp.az?cp.az[i]:0));el=el.map((q,i)=>m(q,cp.el[i]))}tilt=m(tilt,cp.tilt);tx=m(tx,cp.tx);ty=m(ty,cp.ty);tz=m(tz,cp.tz);hx=m(hx,cp.hx);jaw=m(jaw,cp.jaw);lung=0;RT.x*=1-w;RT.y=cp.kneel?lerp(RT.y,-(H-k.l1-.07)*cp.kneel,w):m(RT.y,cp.y)}
    RT.z+=lung*.55;tilt-=b.sx*.55;tz+=b.sz*.6;
    E(PEL,tilt*(fly?1:.35),b.tw*.3-sin(ph)*.1*go*(run?1.3:1),sin(ph)*G.roll*.5*go+tz*.3+b.sd2*-.08*go);E(SPI,tilt*.35+br+tx,ty*.4+b.tw*.4+sin(ph)*.07*go,-sin(ph)*G.roll*.5*go+tz*.4);E(CHE,tilt*.3-b.sx*.5+tx,ty*.6+b.tw*.5+sin(ph)*.1*go,-sin(ph)*G.roll*.3*go+tz*.4);
    const hl=b.look-ty*.7;E(NEC,-tilt*(fly?.6:.45)+hx*.4+b.lookY*.4+b.sx*.6,hl*.45,sin(t*.71)*.05*(n==='walk'?2.2:1)+b.sz*.4);E(HEA,-tilt*(fly?.5:.4)+hx*.6+b.lookY*.6+b.sx*.5+.03*sin(t*2.3),hl*.55,(n==='walk'?.22*sin(t*.53)+.1:.05*sin(t*.8))+b.sz*.5);b.jaw+=(jaw-b.jaw)*min(1,dt*16);E(JAW,cl(b.jaw,0,1.1)*.55);
    for(const i of[0,1]){const q=i?1:-1,U=i?UAR:UAL,F=i?FAR:FAL;E(U,ax[i]+b.sx*.4,ay[i],az[i]+q*(.16+(big?.13:0)));E(F,el[i],0,0);const wr=i&&cp&&cp.wr;E(i?HAR:HAL,-.15-.2*up+.3*dn+(wr?wr[0]:0),wr?wr[1]:0,wr?wr[2]:0)}
    // things in the hands and on the back
    if(n==='shaman'){SETQ[E0]=qe([0,0,0,1],-.06+.1*sin(t*1.3)+(ak==='cast'?-.25:0),0,-.05)}
    if(n==='shield')SETQ[E0]=qe([0,0,0,1],-.06-.2*(ak==='block'?1:0)+.2*dn,(hit?-.05:.12),0);
    if(n==='flyer'){const f=ak==='leap'?.6:sin(t*9),g=sin(t*9-.9);E(E0,0,-.15*f,.55*f+.1);E(E1,0,-.2*g,.5*g-.1);E(E2,0,.15*f,-.55*f-.1);E(E3,0,.2*g,-.5*g+.1)}
    if(n==='raven'){const g=cp&&cp.wg||[.14+.05*sin(t*1.3),.04*sin(t*1.3),0],W=b.wg||(b.wg=g.slice()),kk=min(1,dt*16);for(let i=0;i<3;i++)W[i]+=(g[i]-W[i])*kk;const a=1-W[0];for(const i of[0,1]){const q=i?1:-1;E(i?E2:E0,.1*a,q*a*1.12,-q*(W[1]*.95+a*.42));E(i?E3:E1,0,q*a*.55,-q*(W[2]*.7+a*1.05))}}
    if(gh){for(const [a,q,e] of[[E0,0,1],[E1,.8,1],[E2,0,-1],[E3,.8,-1]])E(a,.18*sin(t*1.7-q+e)+.28*go*(e>0?1.2:1),0,.12*sin(t*1.3-q))}
    if(n==='boss'||n==='sandk'||n==='siren'||n==='rootk'){b.cv+=((.12+.5*go+lung*.5)-b.cape)*60*dt-b.cv*7*dt;b.cape+=b.cv*dt;E(E0,.04-tilt*.7+b.cape*.45+.03*sin(t*2.1),0,.03*sin(t*1.3));E(E1,.1+b.cape*.7+.07*sin(t*2.1-1),0,.05*sin(t*1.7))}
    if(n==='troll')E(E2,cp&&cp.club!==undefined?lerp(.5,cp.club,cp.w??1):.5+.05*sin(ph),0,0);
    if(n==='ram')E(E0,-tilt*.55+.04*sin(ph*2)*go,0,0);
    carry(k);
    if(cp&&cp.grab){const c0=cos(yaw),s0=sin(yaw),w=cp.gw??1;for(const i of[0,1]){const g=cp.grab,dx=g.x-p.x,dz=g.z-p.z,q=i?1:-1,U=i?UAR:UAL,F=i?FAR:FAL,D=i?HAR:HAL,o=PW[D].slice(),x=(dx*c0-dz*s0)/s+q*.055,y=(g.y-p.y)/s+(i?.05:-.04),zz=(dx*s0+dz*c0)/s;reach(k,U,F,D,k.a1,k.a2,lerp(o[0],x,w),lerp(o[1],y,w),lerp(o[2],zz,w),q*.9,-.55,-.2);fr(QW[D],-q*.45,.75,.5,0,.3,1);after(k,D)}}
    // the feet stay where they were put; the ground may rise and fall under them
    if(!gh)for(const i of[0,1]){const TH=i?THR:THL,SK=i?SHR:SHL,FT=i?FTR:FTL,q=i?1:-1,u=(b.ph+(i?.5:0))%1,du=G.duty?lerp(.6,G.duty,go):.62,L=min(st*du*.5,.52)*go;let fx=k.J[FT][0]+q*(G.wide||0),fy=ank,fz=k.J[FT][2],pit=0;
      if(fly){fx*=.6;fy=RT.y+.42+.05*sin(t*4.2+i);fz=-.62-.06*i;pit=1.2}
      else{if(u<du){const w=u/du;fz+=lerp(L,-L,w)*b.fw;fx+=lerp(L,-L,w)*b.sd2;pit=w>.72?(w-.72)*2.2*go:w<.12?-(.12-w)*3*go:0;fy+=max(0,w-.72)*.16*go}else{const w=(u-du)/(1-du),e=sm(w);fz+=lerp(-L,L,e)*b.fw;fx+=lerp(-L,L,e)*b.sd2;fy+=sin(w*PI)*G.lift*go+(1-w)*.045*go;pit=(.62*(1-w)-.3*w)*go}
        if(n==='walk'&&i){fy=ank+(fy-ank)*.35;pit*=.4}if(step&&i===(z.mv===1?0:1)){fz+=.3*step;fy+=.05*sin(step*PI)}if(ak==='leap'&&au>.2){fy+=.28;fz-=.25-.35*au;pit=.6}if(z.hy>0){fy+=.18+.1*i;fz+=.15*q;pit=.7}
        if(hOf!==flat){const c0=cos(yaw),s0=sin(yaw),X=p.x+(fx*c0+fz*s0)*s,Z=p.z+(-fx*s0+fz*c0)*s;fy+=cl((hOf(X,Z)-(p.y-(z.hy||0)-(z.alt||0)))/s,-.32,.4)*(1-cl((z.hy||0)*2))}}
      if(cp&&cp.lift&&cp.lift[0]===i){const w=cp.w??1;fy+=cp.lift[1]*w;fz+=cp.lift[2]*w;pit-=.25*cp.lift[1]*w}
      if(cp&&(cp.hang||cp.kneel)){const h=cp.hang||0,kn=cp.kneel||0,A=PW[TH],L=k.l1+k.l2,sw=(cp.kick||0)*sin(t*(cp.kf||9)+(i?2.6:0));if(h){fx=lerp(fx,A[0]+q*.03,h);fy=lerp(fy,A[1]-L*(.965-.09*abs(sw)),h);fz=lerp(fz,A[2]-.05+.3*sw,h);pit=lerp(pit,.95,h)}if(kn){fx=lerp(fx,A[0]+q*.05,kn);fy=lerp(fy,.1,kn);fz=lerp(fz,A[2]-k.l2*.97,kn);pit=lerp(pit,1.35,kn)}}
      if(n==='stump'){fr(QW[TH],...nz(fx-PW[TH][0],fy-PW[TH][1],fz-PW[TH][2]),0,0,1);sub(k,SK);fr(QW[SK],...nz(fx-PW[SK][0],fy-.02-PW[SK][1],fz-PW[SK][2]),0,0,1);qm(QW[TH],QW[TH],k.Qb[TH]);qm(QW[SK],QW[SK],k.Qb[SK]);sub(k,SK);sub(k,FT);qe(QW[FT],pit*.5,0,0);continue}
      reach(k,TH,SK,FT,k.l1,k.l2,fx,fy,fz,q*.18,fly?-.3:0,1);qe(T1,pit,q*.12,0);for(let j=0;j<4;j++)QW[FT][j]=T1[j];qe(T2,.0,0,0)}
    if(n==='ram'){const e=PW[E0],r=QW[E0];for(const i of[0,1]){const q=i?1:-1;rotv(v0,r,q*.19,-.06+.05*i,-.12+.24*i);reach(k,i?UAR:UAL,i?FAR:FAL,i?HAR:HAL,k.a1,k.a2,e[0]+v0[0],e[1]+v0[1],e[2]+v0[2],q*.9,-.5,-.35);fr(QW[i?HAR:HAL],-q*.5,-.6,.6,0,.5,1);after(k,i?HAR:HAL)}}
    if(n==='skel'&&hit){const C=PW[CHE],a=-(b.lookY||0),dy=sin(a),dz=cos(a),hx_=-.1,h0=[C[0]+hx_,C[1]+.17+dy*.5,C[2]+.5*dz],dr=b.dr;reach(k,UAL,FAL,HAL,k.a1,k.a2,h0[0],h0[1],h0[2],-.6,-.9,0);fr(QW[HAL],-.2,-.95,.25,0,.2,1);after(k,HAL);SETQ[E0]=qe([0,0,0,1],-a,.08,-.12);sub(k,E0);for(let j=0;j<4;j++)QW[E0][j]=SETQ[E0][j];const e=PW[E0];rotv(v0,QW[E0],0,0,-.17-.34*dr);const sx=e[0]+v0[0],sy=e[1]+v0[1],sz=e[2]+v0[2];for(let j=0;j<4;j++)QW[E1][j]=QW[E0][j];PW[E1][0]=sx;PW[E1][1]=sy;PW[E1][2]=sz;
      const hx2=b.rl?C[0]+.16:sx,hy2=b.rl?C[1]+.3:sy,hz2=b.rl?C[2]-.22:sz;reach(k,UAR,FAR,HAR,k.a1,k.a2,hx2,hy2,hz2-.05,.9,.05,-.6);fr(QW[HAR],-.35,.0,.95,0,1,0)}
    else if(n==='skel'){SETQ[E0]=null}}
  function u0(a,e){return sm(a/e)}
  // ---- on four legs: a trot at a walk, a gallop at speed
  function hound(){const gal=cl((b.v-2.4)/2),F=ph,br=sin(t*3.2)*.012,air=ak==='leap'?1:0;let pit=sin(F+.6)*.2*gal*go,y=(-.03+.05*gal*sin(F*1+2.2)*go)+br,cr=0,hx=0,jaw=.25+.12*sin(t*7),fz=[0,0,0,0],lie=0;
    if(hit){pit-=.42*up-.1*dn;cr=.12*up;RT.z=-.18*up+.42*dn;hx=-.45*up+.35*dn;jaw=.3+.9*up*(1-dn)}
    if(air){const u=au;pit=u<.22?.22*sm(u/.22):lerp(-.5,.42,sm((u-.22)/.78));cr=u<.22?.2*sm(u/.22):0;jaw=1}
    if(roar){const u=sin(cl(1-z.roar/.5)*PI);hx=.25*u;cr=.09*u;jaw=.8;pit=.1*u}if(stun){hx=.5;cr=.12;y-=.04}
    RT.y=y-cr;RT.x=0;E(PEL,pit-b.sx*.4,b.tw*.6,b.sz*.4);E(SPI,(sin(F+1.4)*.2*gal*go)+.0,b.tw*.7+b.sd2*.1,b.sz*.2);E(CHE,(-sin(F+1.4)*.24*gal*go)-b.sx*.3,b.tw*.7,b.sz*.2);E(NEC,.12-pit*.7+hx*.5+b.lookY*.3-sin(F)*.08*go,b.look*.5+b.tw,0);E(HEA,.12-pit*.4+hx*.5+b.lookY*.5+b.sx*.5,b.look*.5+b.tw*.6,.12*sin(t*1.1)*(1-go));b.jaw+=(jaw-b.jaw)*min(1,dt*18);E(JAW,cl(b.jaw,0,1)*.62);E(E0,.25-.3*gal+.1*sin(t*2.3),.35*sin(t*3.1)*(1-gal*.6)-b.tw*2,0);E(E1,.12+.15*sin(F)*go,.45*sin(t*3.1-.8)-b.tw*2,0);
    carry(k);const L=min(st*.3,.5)*go,off=[lerp(0,.02,gal),lerp(.5,.17,gal),lerp(.5,.52,gal),lerp(0,.66,gal)];
    [[UAL,FAL,HAL,0],[UAR,FAR,HAR,1],[THL,SHL,FTL,2],[THR,SHR,FTR,3]].forEach(([a,c_,f,i])=>{const hind=i>1,J=k.J[f],u=(b.ph+off[i])%1,du=lerp(.6,.42,gal);let x=J[0]*.92,y=J[1],zz=J[2]+(hind?.06:-.02),r=0;if(u<du){const w=u/du;zz+=lerp(L,-L,w)*b.fw;x+=lerp(L,-L,w)*b.sd2;r=w>.75?(w-.75)*2*go:0}else{const w=(u-du)/(1-du);zz+=lerp(-L,L,sm(w))*b.fw;x+=lerp(-L,L,sm(w))*b.sd2;y+=sin(w*PI)*lerp(.12,.24,gal)*go;r=(.9*(1-w)-.25*w)*go}
      if(air){const e=au<.22?0:1;if(e){zz+=hind?lerp(-.35,.3,au):lerp(.42,.2,au);y+=hind?lerp(.05,.22,au):lerp(.5,.12,au);r=.5}}if(hit&&!hind){y+=.3*up;zz+=.2*up+.25*dn}
      if(hOf!==flat){const c0=cos(yaw),s0=sin(yaw),X=p.x+(x*c0+zz*s0)*s,Z=p.z+(-x*s0+zz*c0)*s;y+=cl((hOf(X,Z)-(p.y-(z.hy||0)))/s,-.3,.35)}
      reach(k,a,c_,f,hypot(k.J[a][1]-k.J[c_][1],k.J[a][2]-k.J[c_][2]),hypot(k.J[c_][1]-J[1],k.J[c_][2]-J[2]),x,y,zz,0,0,hind?1:-1,.99);qm(QW[a],QW[a],[0,0,0,1]);qe(T1,r+(hind?.15:0),0,0);for(let j=0;j<4;j++)QW[f][j]=T1[j]})}
  // ---- a drop that hops: squeezed, thrown up, spread
  function blob(){const f=sin(ph),q=go*f,idle=sin(t*2.1)*.045,sq=1+idle+.17*q-(hit?.24*dn-.22*up:0)-(ak==='smash'?(au<.5?.35*sm(au*2):-.4*sin((au-.5)*2*PI)):0)+b.sx*.4;RT.sy=cl(sq,.5,1.5);RT.sx=1/Math.sqrt(RT.sy);RT.y=max(0,f)*.13*go;if(hit)RT.z=.35*dn;E(SPI,.1*q+(hit?.4*dn-.3*up:0)-b.sx*.4,b.tw+.08*sin(t*1.3),.09*sin(t*1.7)+b.sz*.4);E(CHE,.08*sin(t*2-.6)+(hit?.3*dn:0),0,.1*sin(t*1.7-.7)+b.sz*.4);E(NEC,.05*sin(t*2.4),b.look*.5,0);E(HEA,b.lookY*.5,b.look*.5,.12*sin(t*1.4));b.jaw+=((hit?.4+.6*up:.25+.2*sin(t*2.6))-b.jaw)*min(1,dt*12);E(JAW,b.jaw*.5);
    for(const i of[0,1]){const w=i?1:-1,U=i?UAR:UAL,F=i?FAR:FAL;const r=k.rest;qe(T1,(hit?-1.6*up-.6*dn:-.25*sin(ph+i*PI)*go)+.1*sin(t*1.9+i),0,w*(.12*sin(t*1.6+i)));qm(Q[U],T1,r[U]);qe(T1,hit?-.7*up:-.15,0,0);qm(Q[F],T1,r[F]);for(let j=0;j<4;j++){Q[i?HAR:HAL][j]=r[i?HAR:HAL][j];Q[i?THR:THL][j]=r[i?THR:THL][j];Q[i?SHR:SHL][j]=r[i?SHR:SHL][j];Q[i?FTR:FTL][j]=r[i?FTR:FTL][j]}}carry(k)}
  write(b,p,yaw,s,z.g.rotation)}
const nzv=[0,0,0],nz=(x,y,z)=>{const l=1/(hypot(x,y,z)||1);nzv[0]=x*l;nzv[1]=y*l;nzv[2]=z*l;return nzv};
// ---- body space → world, smoothed between moves, into the memory of the body
const Rp4=[0,0,0,1],R0=[0,0,0,1],Rq=[0,0,0,1],Rp=[0,0,0];
function write(b,p,yaw,s){const M=b.M||(b.M=new Float32Array(NB*12)),k=b.k;qe(R0,0,yaw,0);if(!b.W){b.W=Array.from({length:NB},()=>[0,0,0,1]);b.P=Array.from({length:NB},()=>[0,0,0]);b.fresh=true}const f=b.fresh?1:min(1,(b.dt||.016)*17);b.fresh=false;
  for(let i=0;i<NB;i++){const w=b.W[i],q=QW[i],o=b.P[i],e=PW[i];let d=w[0]*q[0]+w[1]*q[1]+w[2]*q[2]+w[3]*q[3]<0?-1:1,l=0;for(let j=0;j<4;j++){w[j]+=(q[j]*d-w[j])*f;l+=w[j]*w[j]}l=1/Math.sqrt(l);for(let j=0;j<4;j++)w[j]*=l;for(let j=0;j<3;j++)o[j]+=(e[j]-o[j])*f}
  // the joints must not come apart while they catch up
  for(const i of k.order){const pr=k.par[i];if(pr<0||i===E1&&k.n==='skel')continue;const o=k.off[i];rotv(v0,b.W[pr],o[0],o[1],o[2]);for(let j=0;j<3;j++)b.P[i][j]=b.P[pr][j]+v0[j]}
  bake(b,p,yaw,s)}
function bake(b,p,yaw,s){const k=b.k,M=b.M,X=RT.sx*s,Y=RT.sy*s,c=cos(yaw),n=sin(yaw);for(let i=0;i<NB;i++){qm(Rq,b.W[i],k.Qc[i]);const x=Rq[0],y=Rq[1],z=Rq[2],w=Rq[3],J=k.J[i],P=b.P[i],u=b.big&&(i===HEA||i===JAW)?1.75:1,a=u*(1-2*(y*y+z*z)),d=u*2*(x*y-z*w),e=u*2*(x*z+y*w),f=u*2*(x*y+z*w),g=u*(1-2*(x*x+z*z)),h=u*2*(y*z-x*w),l=u*2*(x*z-y*w),m=u*2*(y*z+x*w),q=u*(1-2*(x*x+y*y)),t0=P[0]-(a*J[0]+d*J[1]+e*J[2]),t1=P[1]-(f*J[0]+g*J[1]+h*J[2]),t2=P[2]-(l*J[0]+m*J[1]+q*J[2]),o=i*12;
    M[o]=X*(c*a+n*l);M[o+1]=X*(c*d+n*m);M[o+2]=X*(c*e+n*q);M[o+3]=X*(c*t0+n*t2)+p.x;M[o+4]=Y*f;M[o+5]=Y*g;M[o+6]=Y*h;M[o+7]=Y*t1+p.y;M[o+8]=X*(-n*a+c*l);M[o+9]=X*(-n*d+c*m);M[o+10]=X*(-n*e+c*q);M[o+11]=X*(-n*t0+c*t2)+p.z}}
// ===== falling: joints thrown by the blow, tied to one another, lying down on whatever is below
const RJ=[PEL,CHE,HEA,UAL,FAL,HAL,UAR,FAR,HAR,THL,SHL,FTL,THR,SHR,FTR],LK=[[0,1],[1,2],[1,3],[1,6],[3,6],[3,4],[4,5],[6,7],[7,8],[0,9],[0,12],[9,12],[9,10],[10,11],[12,13],[13,14],[3,9],[6,12],[3,12],[6,9],[0,3],[0,6],[2,3],[2,6],[1,9],[1,12]];
export function fall(z,vx,vy,vz,hard=1){const b=z.b,k=b.k,s=z.g.scale.x;if(!b.M)pose(z,.016,{});const g=z.g.position,yaw=z.g.rotation.y,c=cos(yaw),n=sin(yaw),w=i=>{const P=b.P[i];return[g.x+(P[0]*c+P[2]*n)*s,g.y+P[1]*s,g.z+(-P[0]*n+P[2]*c)*s]};b.t=0;qe(R0,0,yaw,0);
  if(k.n==='blob'||k.n==='ghost'){b.rag={soft:1,vx,vz};return}
  if(k.n==='skel'){// bones fly apart
    b.rag={bones:RJ.concat([JAW,E0,E1,NEC,SPI]).map(i=>{const P=w(i),q=[0,0,0,1];qm(q,R0,b.W[i]);const up=.5+Math.random();return{i,p:P,q,v:[vx*(.35+up*.4)+(Math.random()-.5)*2.4,vy*.6+.4+2.2*Math.random(),vz*(.35+up*.4)+(Math.random()-.5)*2.4],w:[(Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14]}})};return}
  const kn=(1.6+1.8*Math.random())*(k.n==='hound'?.3:1),side=(Math.random()-.5)*3,P=RJ.map(w),O=P.map((q,i)=>{const h=cl((q[1]-g.y)/(1.6*s)),f=(i===2?1.2:.25+h*.85),K=i===10||i===13?kn*(i===10?1:.55):i===5||i===8||i===4||i===7?-.6*kn:0,W=i===4||i===5?-1.6:i===7||i===8?1.6:0,x=vx*f+n*K+c*(W+side*h),z_=vz*f+c*K-n*(W+side*h);return[q[0]-x*.016,q[1]-(vy*(.4+.6*h)-(i===0||i===9||i===12?1.2:0)+.5*Math.random())*.016,q[2]-z_*.016]}),L=LK.map(([a,d])=>hypot(P[a][0]-P[d][0],P[a][1]-P[d][1],P[a][2]-P[d][2])),Wq=Array.from({length:NB},(_,i)=>qm([0,0,0,1],R0,b.W[i]));b.rag={P,O,L,Wq,s,rest:0,d:{},pad:PAD[k.n]||1,loose:(LOOSE[k.n]||[]).map(i=>({i,ax:AXIS[k.n+i]||[0,0,1,0],p:w(i),q:Wq[i].slice(),v:[vx*.5+(Math.random()-.5)*3,vy+1.2+1.6*Math.random(),vz*.5+(Math.random()-.5)*3],w:[(Math.random()-.5)*8,(Math.random()-.5)*6,(Math.random()-.5)*8]}))}}
const PAD={stump:3,hound:1.25,brute:1.5,ram:1.5,chief:1.5,boss:1.4,troll:2.2,queen:1.3},LOOSE={troll:[E2],ram:[E0],shaman:[E0],shield:[E0,E1],boss:[E2]},AXIS={['troll'+E2]:[0,0,1,0],['ram'+E0]:[0,0,1,0],['shaman'+E0]:[0,1,0,0],['shield'+E0]:[0,0,1,1],['shield'+E1]:[0,0,1,0],['boss'+E2]:[1,0,0,1]};
// a thing without an owner: flies, hits the ground, lies down flat
function toss(e,dt,s){e.v[1]-=15*dt;for(let j=0;j<3;j++)e.p[j]+=e.v[j]*dt;const gy=hOf(e.p[0],e.p[2])+.06*s;let on=0;if(e.p[1]<gy){e.p[1]=gy;on=1;e.v[1]*=-.3;e.v[0]*=.6;e.v[2]*=.6;for(let j=0;j<3;j++)e.w[j]*=.5}const w=e.w,a=hypot(w[0],w[1],w[2])*dt;if(a>1e-4){const h=sin(a/2)/a*dt;T0[0]=w[0]*h;T0[1]=w[1]*h;T0[2]=w[2]*h;T0[3]=cos(a/2);const c=e.q.slice();qm(e.q,T0,c)}
  if(e.ax){if(on)e.on=1;if(e.on){rotv(v0,e.q,e.ax[0],e.ax[1],e.ax[2]);const f=min(1,dt*9),flat_=e.ax[3]?[v0[0]*(1-f),v0[1]+(sign(v0[1])||1)*f,v0[2]*(1-f)]:[v0[0],v0[1]*(1-f),v0[2]],l=hypot(...flat_)||1;arc(T0,v0[0],v0[1],v0[2],flat_[0]/l,flat_[1]/l,flat_[2]/l);const c=e.q.slice();qm(e.q,T0,c)}}}
const N3=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=1/(hypot(x,y,z)||1);return[x*l,y*l,z*l]},SEG=[[UAL,3,4],[FAL,4,5],[UAR,6,7],[FAR,7,8],[THL,9,10],[SHL,10,11],[THR,12,13],[SHR,13,14]];
export function lie(z,dt){const b=z.b,k=b.k,r=b.rag,p=z.g.position,s=z.g.scale.x,M=b.M;b.t+=dt;if(!r)return;dt=min(dt,.033);
  if(r.soft){p.x+=r.vx*dt*exp(-b.t*4);p.z+=r.vz*dt*exp(-b.t*4);if(k.n==='blob'){const u=sm(b.t*2.2);RT.sy=lerp(1,.16,u)*(1+.1*sin(b.t*18)*exp(-b.t*3));RT.sx=lerp(1,1.75,u)}else{RT.sy=1+b.t*.5;RT.sx=1-.25*cl(b.t);p.y+=dt*.9}bake(b,p,z.g.rotation.y,s);RT.sx=RT.sy=1;return}
  const put=(i,q,P)=>{qm(Rq,q,k.Qc[i]);const x=Rq[0],y=Rq[1],zz=Rq[2],w=Rq[3],J=k.J[i],o=i*12,a=s*(1-2*(y*y+zz*zz)),d=s*2*(x*y-zz*w),e=s*2*(x*zz+y*w),f=s*2*(x*y+zz*w),g=s*(1-2*(x*x+zz*zz)),h=s*2*(y*zz-x*w),l=s*2*(x*zz-y*w),m=s*2*(y*zz+x*w),n=s*(1-2*(x*x+y*y));M[o]=a;M[o+1]=d;M[o+2]=e;M[o+3]=P[0]-(a*J[0]+d*J[1]+e*J[2]);M[o+4]=f;M[o+5]=g;M[o+6]=h;M[o+7]=P[1]-(f*J[0]+g*J[1]+h*J[2]);M[o+8]=l;M[o+9]=m;M[o+10]=n;M[o+11]=P[2]-(l*J[0]+m*J[1]+n*J[2])};
  if(r.bones){const done=new Set();for(const e of r.bones){done.add(e.i);toss(e,dt,s);put(e.i,e.q,e.p)}
    for(const i of k.order)if(!done.has(i)){let q=k.par[i];const src=r.bones.find(e=>e.i===q)||r.bones[0];for(let j=0;j<12;j++)M[i*12+j]=M[src.i*12+j]}p.x=r.bones[0].p[0];p.z=r.bones[0].p[2];return}
  const {P,O,L}=r;if(r.rest<.5){const tk=min(3,dt/(r.pd||.016)),dq=Math.pow(r.pin?.95:.992,dt*60)*tk;r.pd=dt;for(let i=0;i<P.length;i++){const a=P[i],o=O[i],vx=(a[0]-o[0])*dq,vy=(a[1]-o[1])*dq,vz=(a[2]-o[2])*dq;o[0]=a[0];o[1]=a[1];o[2]=a[2];a[0]+=vx;a[1]+=vy-15*dt*dt;a[2]+=vz}
    let mo=0;for(let n=0;n<7;n++){if(r.pin)for(const q of r.pin){const a=P[q.i];a[0]=q.p[0];a[1]=q.p[1];a[2]=q.p[2]}for(let i=0;i<LK.length;i++){const [u,v]=LK[i],a=P[u],c=P[v],x=c[0]-a[0],y=c[1]-a[1],z_=c[2]-a[2],l=hypot(x,y,z_)||1e-5,e=(l-L[i])/l*.5;a[0]+=x*e;a[1]+=y*e;a[2]+=z_*e;c[0]-=x*e;c[1]-=y*e;c[2]-=z_*e}
      // knees and elbows do not fold all the way
      for(const [u,v,m] of[[9,11,.55],[12,14,.55],[3,5,.42],[6,8,.42],[2,0,.62]]){const a=P[u],c=P[v],x=c[0]-a[0],y=c[1]-a[1],z_=c[2]-a[2],l=hypot(x,y,z_)||1e-5,w=m*s*(u===2?.62/.62:.8);if(l<w){const e=(l-w)/l*.35;a[0]+=x*e;a[1]+=y*e;a[2]+=z_*e;c[0]-=x*e;c[1]-=y*e;c[2]-=z_*e}}
      for(let i=0;i<P.length;i++){const a=P[i],gy=hOf(a[0],a[2])+(i===0||i===1?.13*r.pad:i===2?.11*r.pad:i===3||i===6||i===9||i===12?.1*r.pad:.055)*s;if(a[1]<gy){a[1]=gy;const o=O[i];o[0]+=(a[0]-o[0])*.45;o[2]+=(a[2]-o[2])*.45;o[1]=min(o[1],gy)}}}
    for(let i=0;i<P.length;i++)mo+=hypot(P[i][0]-O[i][0],P[i][2]-O[i][2],P[i][1]-O[i][1]);r.rest=!r.pin&&mo/P.length<.0016*min(1,dt*60)?r.rest+dt:0}
  // turns of the bones follow the points
  const turn=(i,d)=>{const o=r.d[i];if(o){arc(T0,...o,...d);const c=r.Wq[i].slice();qm(r.Wq[i],T0,c)}r.d[i]=d},spin=(i,d)=>{const key='s'+i,o=r.d[key],q=r.Wq[i];if(o){arc(T0,...o,...d);const c=q.slice();qm(q,T0,c)}r.d[key]=d};
  const mid=(a,b_)=>[(a[0]+b_[0])/2,(a[1]+b_[1])/2,(a[2]+b_[2])/2],up=N3(mid(P[9],P[12]),P[1]),hh=N3(P[9],P[12]),sh=N3(P[3],P[6]),face=(o,U,X)=>{const zx=X[1]*U[2]-X[2]*U[1],zy=X[2]*U[0]-X[0]*U[2],zz=X[0]*U[1]-X[1]*U[0];fr(o,-U[0],-U[1],-U[2],zx,zy,zz)};
  const tq=(i,U,X)=>{const key='t'+i;const n=[0,0,0,1];face(n,U,X);if(!r.d[key]){conj(T0,n);r.d[key]=qm([0,0,0,1],T0,r.Wq[i])}qm(r.Wq[i],n,r.d[key])};
  tq(PEL,up,hh);tq(CHE,up,sh);{const w=r.Wq[SPI],a=r.Wq[PEL],c=r.Wq[CHE],d=a[0]*c[0]+a[1]*c[1]+a[2]*c[2]+a[3]*c[3]<0?-1:1;let l=0;for(let j=0;j<4;j++){w[j]=a[j]+c[j]*d;l+=w[j]*w[j]}l=1/Math.sqrt(l);for(let j=0;j<4;j++)w[j]*=l}
  turn(HEA,N3(P[1],P[2]));for(let j=0;j<4;j++)r.Wq[NEC][j]=lerp(r.Wq[HEA][j],r.Wq[CHE][j],r.Wq[HEA][0]*r.Wq[CHE][0]+r.Wq[HEA][1]*r.Wq[CHE][1]+r.Wq[HEA][2]*r.Wq[CHE][2]+r.Wq[HEA][3]*r.Wq[CHE][3]<0?0:.5);{let l=0;const w=r.Wq[NEC];for(let j=0;j<4;j++)l+=w[j]*w[j];l=1/Math.sqrt(l);for(let j=0;j<4;j++)w[j]*=l}
  for(const [i,a,c] of SEG)turn(i,N3(P[a],P[c]));
  const pos=[];RJ.forEach((i,j)=>pos[i]=P[j]);for(const i of k.order){let q=pos[i];const pr=k.par[i];if(!q||i===CHE||i===HEA){const o=k.off[i],w=r.Wq[pr];rotv(v0,w,o[0],o[1],o[2]);q=[pos[pr][0]+v0[0]*s,pos[pr][1]+v0[1]*s,pos[pr][2]+v0[2]*s];if(i>=E0||i===JAW||i===HAL||i===HAR||i===FTL||i===FTR){// hands, feet, cloaks follow what holds them
          const key='r'+i;if(!r.d[key]){conj(T0,w);r.d[key]=qm([0,0,0,1],T0,r.Wq[i])}qm(r.Wq[i],w,r.d[key]);const gy=hOf(q[0],q[2])+.03*s;if(q[1]<gy)q[1]=gy}}
      else if(i===HAL||i===HAR||i===FTL||i===FTR){const w=r.Wq[pr],key='r'+i;if(!r.d[key]){conj(T0,w);r.d[key]=qm([0,0,0,1],T0,r.Wq[i])}qm(r.Wq[i],w,r.d[key])}pos[i]=q;put(i,r.Wq[i],q)}
  for(const e of r.loose){toss(e,dt,s);put(e.i,e.q,e.p)}
  if(r.sev){const e=r.sev;if(!e.held)toss(e,dt,s);put(HEA,e.q,e.p);const o=k.off[JAW];rotv(v0,e.q,o[0],o[1],o[2]);qe(T1,(e.jaw??.4)*.55,0,0);qm(Rp4,e.q,T1);put(JAW,Rp4,[e.p[0]+v0[0]*s,e.p[1]+v0[1]*s,e.p[2]+v0[2]*s])}
  p.x=P[0][0];p.z=P[0][2]}
// ===== drawing: everyone who is seen gets a row in the picture and a place in one of three crowds
const fru=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere(new THREE.Vector3(),2);
const barM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({fog:false}),320);barM.frustumCulled=false;const cW=new THREE.Color(1,1,1),dkC=new THREE.Color(0x14060a),rdC=new THREE.Color(0xff5544),ylC=new THREE.Color(0xffb02e),bx=new THREE.Matrix4(),by=new THREE.Matrix4(),bq=new THREE.Quaternion(),bs=new THREE.Vector3(),bp=new THREE.Vector3();barM.setColorAt(0,cW);barM.count=0;scene.add(barM);
export function foeCrowd(list,cam,far,bars=true){let row=0,n=0;for(const q in KINDSF)for(const l of KINDSF[q].L)l.c=0;uTime.value=performance.now()/1000;pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fru.setFromProjectionMatrix(pm);bq.copy(cam.quaternion);
  for(const z of list){const b=z.b;if(!b||!b.M||!b.k.ready||!z.g.visible)continue;const p=z.g.position,s=z.g.scale.x,d2=cam.position.distanceToSquared(p);sp.center.set(p.x,p.y+1.1*s,p.z);sp.radius=2.1*s+(d2<1600?5:0);if(!fru.intersectsSphere(sp))continue;while(row>=ROWS)grow();buf.set(b.M,row*W*4);const o=(row*W+NB*3)*4,h=b.hit;buf[o]=h[0];buf[o+1]=h[1];buf[o+2]=h[2];buf[o+3]=b.burn;const c=b.tint;buf[o+4]=c[0];buf[o+5]=c[1];buf[o+6]=c[2];buf[o+7]=b.glow;
    const d=Math.sqrt(d2)/max(1,s*.9),l=b.k.L[d<far?0:d<far*2.6?1:2];if(l.c>=l.r.array.length)continue;l.r.array[l.c++]=row++;
    if(bars&&!z.dead&&z.hp<z.max&&n<318&&z.bar&&z.bar.visible){const k=max(.02,z.hp/z.max),y=p.y+(z.T.quad?1.65:z.barY||b.k.h+.18)*s;bs.set(.74*s,.11*s,1);bp.set(p.x,y,p.z);by.compose(bp,bq,bs);barM.setMatrixAt(n,by);barM.setColorAt(n++,dkC);bx.makeScale(.7*k/.74,.64,1).setPosition(-.473*(1-k),0,.02);barM.setMatrixAt(n,by.multiply(bx));barM.setColorAt(n++,z.type==='boss'||z.chief?ylC:rdC)}}
  for(const q in KINDSF)for(const l of KINDSF[q].L){l.m.visible=l.c>0;l.g.instanceCount=l.c;if(l.c)l.r.needsUpdate=true}if(row)tex.needsUpdate=true;barM.count=n;barM.visible=n>0;if(n){barM.instanceMatrix.needsUpdate=true;barM.instanceColor.needsUpdate=true}}

// the rest of the game holds an enemy by this: a place, two "materials" that carry its colours, and the body
const own1=()=>({color:new THREE.Color(1,1,1),emissive:new THREE.Color(0),emissiveIntensity:1,dispose(){}});
export function zombieModel(type,t,big){const b=newBody(type),g=new THREE.Group(),N=()=>new THREE.Group();b.big=!!big;return{b,g,rig:N(),head:N(),legs:[N(),N()],arms:[N(),N()],own:[own1(),own1()]}}
// what a move lasts
export const ACTS={leap:.66,charge:1.9,smash:1.25,roar:1.1,cast:.9,back:.42,block:1.1,phase:.95};
// one enemy, one moment
export function foeAnim(z,dt,o){const b=z.b,e=z.own[0].emissive,c=z.own[1].color,h=b.hit;b.dt=dt;h[0]=e.r*2.2;h[1]=e.g*2.2;h[2]=e.b*2.2;b.tint[0]=c.r;b.tint[1]=c.g;b.tint[2]=c.b;if(z.act&&(z.act.t+=dt)>=z.act.T){z.act=null}
  z.fk=(z.fk||0)-dt;const a=z.act,u=a?a.t/a.T:0;b.burn=a&&a.k==='phase'?sm(1-abs(u*2-1))*.95:0;z.ly=a&&a.k==='leap'&&u>.24?sin((u-.24)/.76*PI)*(a.h||.9):a&&a.k==='back'?sin(u*PI)*.35:0;const y=z.g.position.y;z.g.position.y=y+z.ly;pose(z,dt,o);z.g.position.y=y}
// a fallen one: true when nothing is left of it
export function foeDead(z,dt,crowded){const b=z.b;if(!z.fell){z.fell=1;z.act=null;const f=1.15;fall(z,z.kv[0]*f,z.hv>0?z.hv*.8:1.1+Math.random(),z.kv[1]*f)}z.dead+=dt;b.hit[0]=b.hit[1]=b.hit[2]=0;const T=crowded?.7:b.k.n==='ghost'?.05:b.k.n==='skel'?1.7:1.5;b.glow=max(0,1-z.dead*1.6);b.burn=cl((z.dead-T)/.95)+(b.rag&&b.rag.sev?2:0);lie(z,dt);return z.dead>T+1}

// ===== what a finishing scene needs to know about a body: where a bone is, how to move the whole body, how to let it fly
export const BONE={E2,FTL,FTR,JAW,PEL,SPI,CHE,NEC,HEA,UAL,HAL,HAR,FAL,FAR,UAR};
export function boneAt(z,i,out){const b=z.b,p=z.g.position;if(!b.M){out.copy(p);out.y+=1.2;return out}if(b.rag&&b.rag.P){const j=RJ.indexOf(i);if(j>=0){const q=b.rag.P[j];return out.set(q[0],q[1],q[2])}}const s=z.g.scale.x,P=b.P[i],a=z.g.rotation.y,c=cos(a),n=sin(a);return out.set(p.x+(P[0]*c+P[2]*n)*s,p.y+P[1]*s,p.z+(-P[0]*n+P[2]*c)*s)}
export const rebake=z=>bake(z.b,z.g.position,z.g.rotation.y,z.g.scale.x);
export function throwBody(z,x,y,w,spin=0){const r=z.b.rag;if(!r||!r.P)return;r.pin=null;r.rest=0;const d=r.pd||.016,g=r.P[0];r.O=r.P.map((q,i)=>{const e=spin*(q[1]-g[1]);return[q[0]-(x*(1+e))*d,q[1]-y*d,q[2]-(w*(1+e))*d]})}
// the head comes off: it is a thing of its own from now on
export function sever(z,v){const r=z.b.rag,p=new THREE.Vector3();if(!r||!r.P)return null;boneAt(z,HEA,p);return r.sev={p:[p.x,p.y,p.z],q:(r.Wq[HEA]||[0,0,0,1]).slice(),v,w:[(Math.random()-.5)*6,5,(Math.random()-.5)*6],jaw:.8}}
// where a thing on a bone points, in the world
export function boneDir(z,i,x,y,w,out){const W=z.b.W;if(!W)return out.set(0,0,1);rotv(v0,W[i],x,y,w);const a=z.g.rotation.y,c=cos(a),n=sin(a);return out.set(v0[0]*c+v0[2]*n,v0[1],-v0[0]*n+v0[2]*c)}
