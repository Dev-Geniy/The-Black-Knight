import {propMesh} from './props.js';
import {skyEnv} from './skyenv.js';
import {fine,fineKey,DET,PLAIN} from './detail.js';
import {CRISP} from './shade.js';import {Quick} from './quick.js';import {SteadyPass} from './steady.js';
export {DET};
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z),rand=(a,b)=>a+Math.random()*(b-a);
const canvas=document.getElementById('c');
export const R=new THREE.WebGLRenderer({antialias:matchMedia('(pointer:coarse)').matches,canvas,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;R.shadowMap.type=matchMedia('(pointer:coarse)').matches?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
if(!matchMedia('(pointer:coarse)').matches){
  // textures seen at a slant stay clean far away, and they may be a touch sharper since many frames are blended
  const g=R.getContext(),e=g.getExtension('EXT_texture_filter_anisotropic');if(e){const f=g.texParameterf.bind(g),m=g.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT);g.texParameterf=(t,p,v)=>f(t,p,p===e.TEXTURE_MAX_ANISOTROPY_EXT?Math.min(m,Math.max(8,v*2)):v)}
  const C=THREE.ShaderChunk;
  // shadows: the picture of shadows has no hard border far away, and on the highest level (its picture is larger than 4000) a shadow is sharp
  // where it begins and soft far from what throws it. shadowRadius carries the number of the frame and, after the point, the width of the sun
  {const p='shadowmap_pars_fragment',a='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',i=C[p].indexOf(a),j=C[p].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'),old=C[p].slice(i+a.length,j);if(i<0||j<0||!C[p].includes('return shadow;'))console.warn('shadow chunk');else C[p]=C[p].slice(0,i+a.length)+`
if(shadowMapSize.x>4000.){float k=fract(shadowRadius),a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(shadowRadius)*5.588238,vec2(.06711056,.00583715)))),R=k*.06,s=0.,w=0.,g=.012/k,m=1.3/shadowMapSize.x;
for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*R,h=a0+float(i)*2.39996;vec2 o=vec2(cos(h),sin(h))*r;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o));if(d<shadowCoord.z-r*g){s+=d;w+=1.;}}
if(w>0.){float pen=clamp((shadowCoord.z-s/w)*k,m,R);shadow=0.;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*pen,h=a0+float(i)*2.39996;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(h),sin(h))*r,shadowCoord.z-r*g);}shadow/=16.;}}else{
`+old+'}\n'+C[p].slice(j);C[p]=C[p].replace(/\}\s*return shadow;/,'vec2 far_=min(shadowCoord.xy,1.-shadowCoord.xy);shadow=mix(1.,shadow,smoothstep(0.,.045,min(far_.x,far_.y)));\n}\nreturn shadow;')}
  C.map_fragment='#ifndef MTEX\n#define MTEX(s,u) texture2D(s,u,-.5)\n#endif\n'+C.map_fragment.replace('texture2D( map, vMapUv )','MTEX( map, vMapUv )');
  // gloss smaller than a point of the screen sparkles in motion: there the surface is made a little rougher
  // the fastest level draws straight to the screen, and only there a shader knows TONE_MAPPING: by this word it leaves out what costs much
  C.lights_fragment_maps=C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','vec3 soft_=getIBLIrradiance(geometryNormal);iblIrradiance+=soft_;').replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','\n#if defined(TONE_MAPPING)&&defined(RE_IndirectDiffuse)&&defined(STANDARD)&&defined(ENVMAP_TYPE_CUBE_UV)\nif(material.roughness>.5)radiance+=soft_*RECIPROCAL_PI;else\n#endif\nradiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );');
  C.lights_physical_fragment=C.lights_physical_fragment.replace('material.roughness = min( material.roughness, 1.0 );','\n#ifndef TONE_MAPPING\n{vec3 gx=dFdx(normal),gy=dFdy(normal);float a=material.roughness*material.roughness;material.roughness=sqrt(sqrt(min(1.,a*a+min(.22,.5*(dot(gx,gx)+dot(gy,gy))))));}\n#endif\nmaterial.roughness = min( material.roughness, 1.0 );')}
export const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x141d31,45,130);
export const cam=new THREE.PerspectiveCamera(60,1,.08,420);scene.add(cam);
const envs=[];{const p=new THREE.PMREMGenerator(R);scene.environment=p.fromScene(new RoomEnvironment(),.04).texture;const s=new THREE.Scene(),box=(x,y,z,a,b,c,col,k)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);s.add(m)};
  box(0,2,0,20,10,20,0x5a4a48,.5);box(0,6.4,0,7,.2,7,0xffd0a0,3.4);for(const [x,z] of[[-9,-5],[-9,5],[9,-5],[9,5],[-4,-9.5],[4,-9.5],[-4,9.5],[4,9.5]])box(x,2.6,z,.9,2.2,.9,0xff9a50,5);box(-9.7,4.4,0,.2,2.6,2,0xff5a40,3);box(9.7,4.4,0,.2,2.6,2,0x8090ff,3);
  envs.push(scene.environment,p.fromScene(s,.03).texture);p.dispose()}
// inside the castle metal and marble mirror the hall, outside the open sky
export const roomEnv=on=>{scene.environment=envs[on?1:0];MENV.room=!!on;if(on)MENV.v=null;else MENV.k=null};
// the mirror for the king's steel under the open sky; src gives the sky of the island when the hero is there
export const MENV={v:null,src:null,room:false,k:null,t:0,rt:null};
const hemi=new THREE.HemisphereLight(0xffffff,0x333040,1);scene.add(hemi);
export const sun=new THREE.DirectionalLight(0xffffff,2);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:5,far:190});sun.shadow.mapSize.set(2048,2048);
export const flare=new THREE.PointLight(0xffa050,0,16,1.6);scene.add(flare);

// ===== helpers
export const M=(c,o={})=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:.15,...o});m.envMapIntensity=o.envMapIntensity??.35;return m};
export const basic=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
export const glow=M(0x35d8ff,{emissive:0x22c4ff,emissiveIntensity:1.8});
export function mesh(g,m,x=0,y=0,z=0,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(m.isMeshStandardMaterial&&!m.transparent)o.castShadow=o.receiveShadow=true;(p||scene).add(o);return o}
export const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
// many coloured pieces merged into one geometry: one draw call per part
class Kit{constructor(){this.l=[]}
  a(g,c,p=[0,0,0],r=[0,0,0],s=1){const P=g.parameters,R=P&&g.type==='CylinderGeometry'?Math.max(P.radiusTop,P.radiusBottom):P&&g.type==='ConeGeometry'?P.radius:0;g=g.index?g.toNonIndexed():g;const S=Array.isArray(s)?s:[s,s,s];let cy=null;if(R*(S[0]+S[2])/2>.16&&!P.thetaStart){const u=(g.index?g.toNonIndexed():g).attributes.uv,n=g.attributes.normal,W=Math.max(2,Math.round(R*(S[0]+S[2])*Math.PI/2)*2);cy=new Float32Array(u.count*2);for(let i=0;i<u.count;i++){const cap=Math.abs(n.getY(i))>.93;cy[i*2]=cap?NaN:u.getX(i)*W;cy[i*2+1]=u.getY(i)*P.height*S[1]}}
    g.applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...S)));
    const n=g.attributes.position.count,k=new THREE.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.cy=cy;this.l.push(g);return this}
  geo(){if(!this.l.length)return null;const m=mergeGeometries(this.l);if(this.l.some(g=>g.cy)){const a=m.cy=new Float32Array(m.attributes.position.count*2).fill(NaN);let o=0;for(const g of this.l){if(g.cy)a.set(g.cy,o);o+=g.attributes.position.count*2}}return m}}
let LQ=false;const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),lq=(n,m)=>LQ?Math.max(m,Math.round(n*.5)):n,C=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,lq(n,4)),SP=(r,a=12,b=9)=>new THREE.SphereGeometry(r,lq(a,5),lq(b,3)),K=(r,h,n=8)=>new THREE.ConeGeometry(r,h,lq(n,3)),T=(r,t,a=6,b=20)=>new THREE.TorusGeometry(r,t,lq(a,3),lq(b,8)),CP=(r,h)=>new THREE.CapsuleGeometry(r,h,LQ?1:4,lq(9,5)),O=r=>new THREE.OctahedronGeometry(r),D=r=>new THREE.DodecahedronGeometry(r);
const H=Math.PI/2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

// ===== textures painted on a canvas
const css=(c,a=1)=>{const k=new THREE.Color(c);return `rgba(${Math.round(k.r**(1/2.2)*255)},${Math.round(k.g**(1/2.2)*255)},${Math.round(k.b**(1/2.2)*255)},${a})`};
function sheet(size,fn,color=true){const c=document.createElement('canvas');c.width=c.height=size;fn(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const wrapDraw=(x,y,r,n,fn)=>{for(const i of[-n,0,n])for(const j of[-n,0,n])if(x+i>-r&&x+i<n+r&&y+j>-r&&y+j<n+r)fn(x+i,y+j)};
const TX=window.TX||{};
// a baked picture: colour, normals or roughness; made in advance, so it is as detailed as we like
function tx(n,color){const i=TX[n],t=i?new THREE.Texture(i):sheet(4,c=>{c.fillStyle=/_n$/.test(n)?'#8080ff':'#c8c8c8';c.fillRect(0,0,4,4)},!!color);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.name=n;t.needsUpdate=true;return t}
// grey tone pictures take the colours of the map: from deep shade through base to light
function toned(n,stops){const i=TX[n];if(!i)return sheet(4,c=>{c.fillStyle=css(stops[2][1]);c.fillRect(0,0,4,4)});const L=new Uint8Array(768),q=stops.map(([p,c,k=1])=>{const o=new THREE.Color(c);return[p,...[o.r,o.g,o.b].map(v=>Math.min(255,v**(1/2.2)*255*k))]});
  for(let v=0;v<256;v++){const f=v/255;let j=0;while(j<q.length-2&&f>q[j+1][0])j++;const u=Math.min(1,Math.max(0,(f-q[j][0])/(q[j+1][0]-q[j][0])));for(let k=0;k<3;k++)L[v*3+k]=q[j][k+1]+(q[j+1][k+1]-q[j][k+1])*u}
  return sheet(i.width,(c,n)=>{c.drawImage(i,0,0,n,n);const d=c.getImageData(0,0,n,n),a=d.data;for(let p=0;p<a.length;p+=4){const v=a[p]*3;a[p]=L[v];a[p+1]=L[v+1];a[p+2]=L[v+2]}c.putImageData(d,0,0)})}
const GTILE={grass:6.5,sand:12,snow:14,metal:14,moon:16,lava:15};
// the same tile never lies twice the same way: a second turned layer and large spots of light and shade
const terrain=(m,mixed)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vWp;float hz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}`).replace('#include <map_fragment>',`vec4 tA=texture2D(map,vMapUv);float z1=vz(vWp*.085)*.6+vz(vWp*.23+7.)*.28+vz(vWp*.7+3.)*.12;${mixed?'tA=mix(tA,texture2D(map,mat2(.62,.52,-.52,.62)*vMapUv+.37),smoothstep(.36,.62,vz(vWp*.16+11.)));':''}tA.rgb*=${mixed?'.58+.84*z1':'.78+.44*z1'};diffuseColor*=tA;`)};return m};
function groundTex(th){const g=th.ground,k=g.kind==='snow'?.8:.94;return toned('g_'+g.kind,[[0,g.dark,.42*k],[.24,g.dark,k],[.5,g.base,k],[.8,g.light,k],[1,g.light,1.2*k]])}
// glowing cracks (lava) or circuit lines (city)
function glowTex(th){const g=th.ground;return sheet(1024,(c,n)=>{c.fillStyle='#000';c.fillRect(0,0,n,n);c.lineCap='round';
  if(g.kind==='metal'){const q=n/8;for(let i=0;i<9;i++){c.strokeStyle=rnd()<.6?'rgba(30,190,255,.65)':'rgba(255,40,170,.6)';c.lineWidth=3;const v=rnd()<.5,k=Math.floor(rnd()*8)*q+q/2,l=(1+Math.floor(rnd()*3))*q,s=Math.floor(rnd()*5)*q+q/2;c.beginPath();c.moveTo(v?k:s,v?s:k);c.lineTo(v?k:s+l,v?s+l:k);c.stroke()}}})}
function roadTex(th){const r=th.road;return toned('road',[[0,r.gap,.55],[.13,r.gap],[.3,r.dark],[.54,r.base],[.82,r.light],[1,r.light,1.15]])}
const dotTex=sheet(64,(c,n)=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,n,n)});
const noiseTex=tx('grit',1),gritN=tx('grit_n'),weaveTex=tx('cloth',1),weaveN=tx('cloth_n'),skinTex=tx('skin',1),skinN=tx('skin_n'),metalTex=tx('metal',1),metalN=tx('metal_n'),metalR=tx('metal_r'),stoneTex=tx('stone',1),stoneN=tx('stone_n'),rockTex=tx('rock',1),rockN=tx('rock_n');
const winTex=on=>{seed=31;return sheet(128,(c,n)=>{c.fillStyle=on?'#000':'#1b2338';c.fillRect(0,0,n,n);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const s=rnd(),k=rnd();c.fillStyle=on?(s<.45?(k<.5?'#ffcf80':k<.8?'#6fd8ff':'#ff5ac0'):'#000'):'#0c1120';c.fillRect(i*16+3,j*16+3,10,9)}})};

// ===== themes and maps
const TH={
 forest:{sky:[0x0a1430,0x24405a],hemi:[0xaecbff,0x2c3a30,1.5],sun:[0xc4d8ff,2.2],moon:0xe8f0ff,stars:1,hill:0x16283a,lamp:0xffb45a,weather:'fly',decor:'pine',
  ground:{kind:'grass',base:0x2f5238,dark:0x1c3626,light:0x4d7a48},road:{base:0x8a7a62,dark:0x5a4c3c,light:0xb8a684,gap:0x3a3026},edge:0x4a3f33},
 canyon:{sky:[0x4a2350,0xf08a4a],hemi:[0xffd0a8,0x5a3524,1.5],sun:[0xffc080,2.9],moon:0xffd9a0,hill:0x8a4430,lamp:0xff9a4a,weather:'dust',decor:'cactus',
  ground:{kind:'sand',base:0xb8743f,dark:0x8a4c28,light:0xdca068},road:{base:0xd6b083,dark:0xa07a52,light:0xf2d6a8,gap:0x7a5232},edge:0x7a4326},
 snow:{sky:[0x1c3a6a,0x9cc4e0],hemi:[0xd8ecff,0x6a7c98,1.5],sun:[0xfff0dc,2.1],moon:0xffffff,hill:0x8aa8c8,lamp:0x6fd8ff,weather:'snow',decor:'snowpine',
  ground:{kind:'snow',base:0xb9cbdd,dark:0x8ea8c4,light:0xdfeaf4},road:{base:0x6d7f96,dark:0x4a5a72,light:0x9fb2c8,gap:0x35435a},edge:0x586a84},
 lava:{sky:[0x12060a,0x6a1c10],hemi:[0xffb090,0x40100a,1.3],sun:[0xff9a6a,2.1],moon:0xff6a3a,stars:1,hill:0x2a0f0e,lamp:0xff5a1a,weather:'ember',decor:'lava',
  ground:{kind:'lava',base:0x2c2224,dark:0x171012,light:0x4a383a},road:{base:0x75686a,dark:0x4a4042,light:0x9c8c8a,gap:0x1e1414},edge:0x3a2624},
 neon:{sky:[0x070716,0x2c1650],hemi:[0xb8b0ff,0x201838,1.5],sun:[0xb0b8ff,1.7],moon:0xff8ad8,stars:1,hill:0x160f30,lamp:0xff3ab0,weather:'data',decor:'city',
  ground:{kind:'metal',base:0x23293c,dark:0x141828,light:0x39425e},road:{base:0x59617a,dark:0x3a4058,light:0x818ba8,gap:0x12162a},edge:0x1d7fa0},
 grave:{sky:[0x0c1420,0x3a4a44],hemi:[0xb8d8c0,0x28302a,1.4],sun:[0xb8f0c8,1.8],moon:0xc8ffc8,stars:1,hill:0x1a2624,lamp:0x7dff8a,weather:'fly',decor:'grave',
  ground:{kind:'grass',base:0x3b4636,dark:0x232c24,light:0x5c6650},road:{base:0x726f68,dark:0x4a4844,light:0x989488,gap:0x2a2a28},edge:0x35332f},
 moon:{sky:[0x020308,0x10162c],hemi:[0xc8d0ff,0x20222c,1.1],sun:[0xffffff,3.2],moon:0x4a8aff,stars:1,hill:0x4a4d58,lamp:0x8a7aff,weather:'',decor:'moon',
  ground:{kind:'moon',base:0x777a84,dark:0x4a4d56,light:0xa4a8b2},road:{base:0x434c66,dark:0x2c3348,light:0x6a769a,gap:0x181c2c},edge:0x5a6480},
 autumn:{sky:[0x3a3a6a,0xe8a878],hemi:[0xffe4c8,0x4a3420,1.5],sun:[0xffd09a,2.6],moon:0xffe8c0,hill:0x8a5a3a,lamp:0xffb45a,weather:'fall',decor:'autumn',
  ground:{kind:'grass',base:0x8a7238,dark:0x5e4a24,light:0xc09a44},road:{base:0x8f8272,dark:0x5e5448,light:0xb8aa98,gap:0x40382e},edge:0x54402c},
 mars:{sky:[0x5a2a20,0xe0906a],hemi:[0xffc8a8,0x58281a,1.4],sun:[0xffd8b8,2.8],moon:0xfff0e0,hill:0x7a3a28,lamp:0x6fe0ff,weather:'dust',decor:'mars',
  ground:{kind:'moon',base:0xa8502e,dark:0x743018,light:0xd07a4c},road:{base:0x6a6e78,dark:0x484c56,light:0x949aa6,gap:0x2a2c34},edge:0x4a3230},
 swamp:{sky:[0x0c1c1a,0x4a6a48],hemi:[0xc0e8c0,0x24382a,1.4],sun:[0xd0ffc0,1.7],moon:0xe0ffb0,stars:1,hill:0x20382e,lamp:0xa0ff5a,weather:'fly',decor:'swamp',
  ground:{kind:'grass',base:0x34523a,dark:0x1c3024,light:0x5a7a40},road:{base:0x7a6648,dark:0x4e3e2a,light:0xa08a64,gap:0x2a2218},edge:0x3a2e1e},
 cave:{sky:[0x0a0620,0x3a2068],hemi:[0xd0c0ff,0x281c48,1.5],sun:[0xc8b0ff,2],moon:0xc090ff,stars:1,hill:0x2a1a50,lamp:0xc07aff,weather:'data',decor:'cave',
  ground:{kind:'moon',base:0x3e3460,dark:0x241c40,light:0x645690},road:{base:0x7a76a0,dark:0x524e78,light:0xa49ec8,gap:0x201c38},edge:0x5a3a9a},
 jungle:{sky:[0x2a7ab8,0xbfe8d8],hemi:[0xe0ffe8,0x3a5a30,1.5],sun:[0xfff2c8,3],moon:0xfff4c0,hill:0x4a8a6a,lamp:0xffd35a,weather:'leaf',decor:'palm',
  ground:{kind:'grass',base:0x4a8a3a,dark:0x2c6428,light:0x86b84a},road:{base:0xc0a070,dark:0x8a6c44,light:0xe4cc98,gap:0x5a4428},edge:0x6a5232}};
// roads: a pattern is drawn for the northern side and turned for the other three; all of them end at the base in the middle
export const YD=26,YO=YD-9,YD0=14;
const PT={
 snake:[[20,42],[20,33],[-18,33],[-18,24],[9,24],[9,15],[0,15],[0,3]],
 step:[[0,42],[0,30],[-16,30],[-16,22],[0,22],[0,3]],
 loop:[[12,42],[12,22],[-12,22],[-12,34],[0,34],[0,3]],
 stairs:[[24,42],[24,34],[16,34],[16,26],[8,26],[8,18],[0,18],[0,3]],
 bend:[[-20,42],[-20,28],[-8,28],[-8,37],[6,37],[6,20],[0,20],[0,3]],
 wide:[[0,42],[0,36],[20,36],[20,27],[-14,27],[-14,20],[0,20],[0,3]],
 hook:[[-24,42],[-24,34],[14,34],[14,22],[-10,22],[-10,15],[0,15],[0,3]]};
// side 0 north (z+), 1 east, 2 south, 3 west; u runs along the wall, v outwards
export const toW=(s,u,v)=>s===0?[u,v]:s===1?[-v,u]:s===2?[-u,-v]:[v,-u];
export const toL=(s,x,z)=>s===0?[x,z]:s===1?[z,-x]:s===2?[-x,-z]:[-z,x];
export const ROT=[0,-H,Math.PI,H];
const mk=l=>l.map((q,s)=>{const m=q[0]==='-';return PT[m?q.slice(1):q].map(([u,v])=>toW(s,m?-u:u,v>5?v+YO:v))});
export const MAPS=[
 {at:[420,-370,0.6],n:'Чёрная чаща',th:'forest',lvl:1,d:'Ели стоят стеной, туман и волчьи тропы',r:['snake','snake','snake','snake']},
 {at:[-740,-250,0.52],n:'Каменные врата',th:'canyon',lvl:2,d:'Песок и скалы, старая арка на горизонте',r:['bend','wide','-bend','-wide']},
 {at:[-100,-530,0.3],n:'Круг молчащих',th:'autumn',lvl:1,d:'Открытые луга под каменным кругом',r:['wide','-snake','wide','-snake']},
 {at:[55,426,0.56],n:'Пепельная тропа',th:'lava',lvl:3,d:'Вулкан дымит над самым замком',r:['loop','-loop','loop','-loop']},
 {at:[-1100,-90,0.2],n:'Берег левиафана',th:'canyon',lvl:3,d:'Дюны, кости чудовища и море',r:['hook','bend','hook','-bend']},
 {at:[732,-529,0.61],n:'Утонувшее кладбище',th:'swamp',lvl:4,d:'Топь, коряги и мёртвая вода',r:['-loop','hook','snake','loop']},
 {at:[-726,835,0.74],n:'Вороний склон',th:'lava',hp:.95,lvl:4,d:'Крутой чёрный склон, пепел и ветер',r:['stairs','wide','-stairs','snake']},
 {at:[-580,-770,0.25],n:'Чёрные джунгли',th:'jungle',hp:.85,lvl:5,d:'Густая зелень прячет врага до последнего',r:['step','stairs','-step','-stairs']},
 {at:[-420,-170,0.5],n:'Красный лес',th:'autumn',lvl:2,d:'Дубы, листва и мягкие холмы',r:['hook','-snake','-hook','snake']},
 {at:[-980,270,0.42],n:'Пустыня королей',th:'canyon',lvl:3,d:'Голый песок, врага видно издалека',r:['bend','loop','bend','loop']},
 {at:[996,-727,0.05],n:'Гиблая топь',th:'swamp',lvl:4,d:'Мелкая вода и болотный туман',r:['wide','stairs','snake','-bend']},
 {at:[-820,430,0.8],n:'Чёрный орган',th:'grave',hp:.85,lvl:5,d:'Ночь среди базальтовых столбов',r:['snake','step','-stairs','-step']}];
export function roadDist(way,x,z,from=1){let b=1e9;for(let k=from;k<way.length;k++){const [ax,az]=way[k-1],[bx,bz]=way[k],dx=Math.max(Math.min(ax,bx)-x,0,x-Math.max(ax,bx)),dz=Math.max(Math.min(az,bz)-z,0,z-Math.max(az,bz));b=Math.min(b,Math.max(dx,dz))}return b}
export function along(way,step){const p=[];let rest=step/2;for(let k=1;k<way.length;k++){const [ax,az]=way[k-1],[bx,bz]=way[k],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;let d=rest;for(;d<l;d+=step)p.push([ax+ux*d,az+uz*d,ux,uz,k]);rest=d-l}return p}
export const allDist=(m,x,z)=>Math.min(...m.routes.map(w=>roadDist(w,x,z)));
MAPS.forEach((m,i)=>{seed=50+i*7;m.routes=mk(m.r);
  m.barrels=m.routes.map(w=>{const p=along(w,1).filter(q=>Math.max(Math.abs(q[0]),Math.abs(q[1]))>14+YO);return[.2,.5,.8].map(f=>p[Math.floor(p.length*f)].slice(0,2).map(Math.round))});
  m.crystals=[];for(let t=0;t<9000&&m.crystals.length<9;t++){const x=Math.round(rnd()*80-40),z=Math.round(rnd()*80-40),d=allDist(m,x,z);if(d>=4&&d<7&&Math.max(Math.abs(x),Math.abs(z))>14+YO&&m.crystals.every(c=>Math.hypot(c[0]-x,c[1]-z)>12))m.crystals.push([x,z])}});

// ===== sky, hills, weather: one set, recoloured for each map
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const sky=new THREE.Mesh(SP(300,24,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,bot;varying vec3 p;void main(){float h=clamp(p.y*1.7,0.,1.);gl_FragColor=vec4(mix(bot,top,pow(h,.55)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));sky.renderOrder=-10;scene.add(sky);
const stars=(()=>{const p=[];for(let i=0;i<700;i++){const a=rnd()*6.28,e=.08+rnd()*1.35;p.push(Math.cos(a)*Math.cos(e)*250,Math.sin(e)*250,Math.sin(a)*Math.cos(e)*250)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xdfeaff,size:1.7,sizeAttenuation:false,fog:false,transparent:true}));scene.add(o);return o})();
const moonTex=sheet(256,(c,n)=>{c.fillStyle='#fff';c.fillRect(0,0,n,n);for(let i=0;i<40;i++){const r=4+rnd()*26;c.fillStyle=`rgba(120,130,150,${.12+rnd()*.25})`;c.beginPath();c.arc(rnd()*n,rnd()*n,r,0,7);c.fill()}});
export const moon=mesh(SP(9,24,18),basic(0xffffff,{fog:false,map:moonTex}),70,75,190);
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,transparent:true,opacity:.35,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(70);halo.position.copy(moon.position);scene.add(halo);
let hills;const hillMat=basic(0,{fog:false});{const k=new Kit();for(let i=0;i<46;i++){const a=i/46*6.28+rnd()*.1,r=150+rnd()*30,h=16+rnd()*30;k.a(K(20+rnd()*18,h,5),0xffffff,[Math.cos(a)*r,h/2-5,Math.sin(a)*r],[0,rnd()*3,0])}hills=mesh(k.geo(),hillMat);hills.renderOrder=-5}
const WN=260,wp=new Float32Array(WN*3),wv=Array.from({length:WN},()=>[rnd()*6.28,.6+rnd()*.8]);for(let i=0;i<WN;i++){wp[i*3]=(rnd()-.5)*60;wp[i*3+1]=rnd()*22;wp[i*3+2]=(rnd()-.5)*60}
const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(wp,3));
const flakes=new THREE.Points(wg,new THREE.PointsMaterial({map:dotTex,size:.3,transparent:true,depthWrite:false}));flakes.frustumCulled=false;scene.add(flakes);
const WE={snow:[0xffffff,.3,-2.4,.8,0],ember:[0xff8a2a,.26,1.8,.7,1],fly:[0xc8ff7a,.28,0,.9,1],dust:[0xffd9a8,.2,-.15,3,0],data:[0x5ae0ff,.18,1.2,0,1],leaf:[0xb8e05a,.26,-1.1,1.6,0],fall:[0xff9a3a,.34,-1.3,1.7,0]};
let theme,lampMat,time=0;
export function ambience(dt,event,disco,site){time+=dt;flagT.value=time;if(site){lampMat.color.set(0xffc070).multiplyScalar(1.5);shieldU.t.value=time;holoU.t.value=time;portalStep(dt);for(const c of flags)c.rotation.y=Math.sin(time*2+c.id)*.3;return}const w=WE[theme.weather];
  if(w){const x0=cam.position.x,z0=cam.position.z;for(let i=0;i<WN;i++){const q=wv[i],j=i*3;wp[j]+=(Math.sin(time*q[1]+q[0])*w[3]+(theme.weather==='dust'?2.5:0))*dt;wp[j+1]+=w[2]*q[1]*dt+(theme.weather==='fly'?Math.sin(time*2*q[1]+q[0])*.5*dt:0);wp[j+2]+=Math.cos(time*q[1]*.8+q[0])*w[3]*dt;
      if(wp[j+1]<0)wp[j+1]+=22;if(wp[j+1]>22)wp[j+1]-=22;for(const [k,c] of[[j,x0],[j+2,z0]]){if(wp[k]-c>30)wp[k]-=60;if(wp[k]-c<-30)wp[k]+=60}}wg.attributes.position.needsUpdate=true}
  const top=new THREE.Color(theme.sky[0]),bot=new THREE.Color(theme.sky[1]);
  if(event==='blood'){top.set(0x2a0410);bot.set(0x7a1420)}if(event==='fog'){top.lerp(bot,.5);bot.lerp(new THREE.Color(0x8a9aa8),.4)}
  if(disco>0){top.setHSL((disco*.6)%1,.7,.2);bot.setHSL((disco*.9+.3)%1,.7,.35)}
  const k=Math.min(1,dt*4);skyU.top.value.lerp(top,k);skyU.bot.value.lerp(bot,k);scene.fog.color.copy(skyU.bot.value);hillMat.color.set(theme.hill).lerp(skyU.bot.value,.45);
  moon.material.color.lerp(new THREE.Color(event==='blood'?0xff4a3a:theme.moon),k);halo.material.color.copy(moon.material.color);
  lampMat.color.set(theme.lamp).multiplyScalar(1.5+.18*Math.sin(time*7)+.1*Math.sin(time*13));
  shieldU.t.value=time;holoU.t.value=time;portalStep(dt);for(const c of flags)c.rotation.y=Math.sin(time*2+c.id)*.3;flare.intensity*=Math.exp(-dt*9)}
export function flashAt(p,power=60,color=0xffa050){flare.position.copy(p);flare.color.set(color);flare.intensity=power*Math.max(.3,Math.min(1,1.75-sun.intensity*.42))}

// ===== base and portal
// ===== the gates of the dead: an obsidian arch with horns, a demon skull and a living vortex inside
const flags=[];const PY=3.05,PR=2.62,portalU={t:{value:0},p:{value:0},n:{value:4}},pulses=[0,0,0,0];
export function portalPulse(s,k=1){pulses[s]=Math.max(pulses[s],k)}
const NOISE='float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}\n';
const portal=new THREE.Group();
{const k=new Kit(),e=new Kit(),mt=new Kit(),heads=[],ob=[0x5c5668,0x77707f,0x464152,0x8a8290],YU=V(0,1,0);
 const seg=(K0,a,b,r0,r1,c,n=8)=>{const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(YU,d.normalize()));K0.a(C(r1,r0,l*1.06,n),c,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[q.x,q.y,q.z])};
 const horn=(K0,pts,r,c,n=8)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),N=12;let a=cv.getPoint(0);for(let i=1;i<=N;i++){const b=cv.getPoint(i/N),f=t=>r*Math.pow(1-t,.8)+.012;seg(K0,a.toArray(),b.toArray(),f((i-1)/N),f(i/N),Array.isArray(c)?c[i%2]:c,n);a=b}};
 // two low steps and a broken floor
 k.a(B(9.6,.12,3.6),ob[2],[0,.06,0]).a(B(8.6,.12,2.7),ob[0],[0,.16,0]);for(let i=0;i<9;i++)e.a(B(.5,.03,.07),0xffffff,[-3.6+i*.9,.125,1.62]).a(B(.5,.03,.07),0xffffff,[-3.6+i*.9,.125,-1.62]);
 // the ring: wedges, every second one is taller and carries a rune
 for(let i=0;i<26;i++){const a=i/26*6.2832+.12,s=Math.sin(a),big=i%2===0,h=big?1.05:.8,R0=PR+h/2-.06;k.a(B(.80,h,big?1.35:1.12),ob[(i*7)%4],[Math.cos(a)*R0,PY+s*R0,0],[0,0,a-H],[1+(i%3)*.03,1,1]);
   if(big)for(const z of[-1,1]){const x=Math.cos(a)*(PR+.5),y=PY+s*(PR+.5),g=(i/2)%4;const rn=[[0,0,.07,.44,0],[g%2?.09:-.09,.1,.05,.24,g<2?.7:-.7],[g<2?-.09:.09,-.09,.05,.22,g%2?.8:-.8]];for(const [u,v,w,l,t] of rn)e.a(B(w,l,.05),0xffffff,[x+Math.cos(a-H)*u-Math.sin(a-H)*v,y+Math.sin(a-H)*u+Math.cos(a-H)*v,z*.69],[0,0,a-H+t])}
   if(s>-.25){const l=(.55+Math.max(0,s)*1.25)*(big?1:.6),q=PR+h-.1+l/2;for(const z of big?[-.32,.32]:[0])k.a(K(.19,l,5),big?ob[2]:ob[0],[Math.cos(a)*q,PY+s*q,z],[z*.5,0,a-H],[1,1,.8])}}
 mt.a(T(PR+.02,.13,8,60),0xc89048,[0,PY,.5]).a(T(PR+.02,.13,8,60),0xc89048,[0,PY,-.5]);e.a(T(PR-.07,.055,6,60),0xffffff,[0,PY,.42]).a(T(PR-.07,.055,6,60),0xffffff,[0,PY,-.42]);
 // side towers with claws that close over the arch
 for(const s of[-1,1]){const X=s*4.15;k.a(B(1.7,.5,1.9),ob[1],[X,.35,0]).a(B(1.4,.35,1.6),ob[2],[X,.76,0]).a(C(.48,.62,3.5,8),ob[0],[X,2.6,0],[0,H/4,0]).a(C(.72,.5,.36,8),ob[1],[X,4.45,0],[0,H/4,0]).a(C(.62,.7,.24,8),ob[2],[X,4.72,0],[0,H/4,0]);
   for(let i=0;i<8;i++){const t=i*H/2+H/4;k.a(B(.15,3.3,.15),ob[3],[X+Math.sin(t)*.54,2.6,Math.cos(t)*.54],[0,t,0]);if(i%2)e.a(B(.05,2.2,.03),0xffffff,[X+Math.sin(t)*.625,2.6,Math.cos(t)*.625],[0,t,0]);k.a(K(.1,.42,5),ob[2],[X+Math.sin(t)*.66,4.98,Math.cos(t)*.66],[Math.cos(t)*.35,0,-Math.sin(t)*.35])}
   for(const y of[1.25,3.95])mt.a(T(.62,.07,6,24),0xb8803c,[X,y,0],[H,0,0]);
   horn(k,[[X,4.7,0],[X+s*.75,5.8,0],[X+s*.55,7.2,0],[X-s*.7,8.35,.1],[X-s*2.05,8.75,.2]],.5,[ob[2],ob[0]]);horn(k,[[X+s*.35,4.4,.1],[X+s*1.35,4.9,.2],[X+s*1.75,5.9,.25],[X+s*1.45,6.8,.2]],.27,[ob[0],ob[2]]);horn(k,[[X+s*.4,.7,.3],[X+s*1.3,.95,.6],[X+s*1.75,1.7,.7],[X+s*1.7,2.5,.6]],.24,ob[2]);
   for(let i=0;i<5;i++)k.a(O(.42+(i%3)*.16),ob[(i+1)%4],[X+s*(.3+(i*.37)%1.1),.25,(i%2?1:-1)*(.8+.2*i)],[i,i*1.3,.4],[.7,1.7,.7]);
   // chains to the ring
   for(const z of[-.5,.5])for(let i=0;i<11;i++){const u=i/10,x=X-s*(.5+u*1.0),y=4.15+u*.55-Math.sin(u*Math.PI)*.55;mt.a(T(.11,.03,5,12),0x8a8c98,[x,y,z],[i%2?H:0,.2,.6*s+(u-.5)],[1,1.4,1])}
   // a skull on each tower
   heads.push([X,4.84,.12,-s*.25,.72])}
 // the great skull over the arch
 {const Y=PY+PR+1.35;for(const s of[-1,1])e.a(SP(.085,10,8),0xffffff,[s*.235,Y+.06,.70]);horn(k,[[0,Y+.75,.1],[0,Y+1.5,-.1],[0,Y+2.4,.05]],.24,ob[2]);
 k.a(B(1.9,.6,1.2),ob[1],[0,PY+PR+.75,-.1]).a(B(1.4,.9,1),ob[2],[0,PY+PR+1.2,-.35])}
 const tn=o=>{for(const n in o)if(o[n]&&o[n].isTexture&&n!=='map')o[n].colorSpace=THREE.NoColorSpace;return o};
 mesh(planar(k.geo(),.42),M(0xffffff,{vertexColors:true,map:tx('deco',1),normalMap:tx('deco_n'),roughness:.66,metalness:.2,envMapIntensity:.6}),0,0,0,portal);mesh(mt.geo(),M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,roughness:.7,metalness:.85,envMapIntensity:1.1}),0,0,0,portal);portal.add(propMesh('skull',heads),propMesh('horned',[[0,PY+PR+.32,.12,0,2.2]]));
 portal.userData.rune=mesh(e.geo(),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.26,.16)}),0,0,0,portal)}
const pShader=(o,f)=>new THREE.ShaderMaterial({uniforms:portalU,side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 v;void main(){u=uv*2.-1.;vec4 q=modelViewMatrix*vec4(position,1.);v=normalize((vec4(normalize(-q.xyz),0.)*modelViewMatrix).xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float t,p,n0;varying vec2 u;varying vec3 v;\n'.replace('n0','n')+NOISE+f,...o});
const vortexM=pShader({},`void main(){float r=length(u);vec3 c=vec3(.012,.0,.02);
 for(int i=0;i<4;i++){float f=float(i);if(f>=n)break;vec2 s=(u-v.xy*f*.16)*(1.+f*.42);float R=length(s),a=atan(s.y,s.x),w=2.5*log(R+.09)+t*(1.15-.16*f)+p*.6;
  float cs=cos(w),sn=sin(w);vec2 d=mat2(cs,-sn,sn,cs)*s;float q=fbm(d*2.6+f*9.+t*.12),m=fbm(d*5.4-q*2.4-t*.22);float arm=.5+.5*sin(3.*(a+w)+q*5.);
  float g=smoothstep(.25,.95,arm*.55+m*.7)*smoothstep(1.35,.1,R);c+=(mix(vec3(.20,.0,.24),vec3(.95,.015,.05),m)+vec3(1.,.28,.04)*pow(max(m,0.),4.)*2.)*g*(.62-.1*f);
  float l=abs(fbm(d*3.+vec2(t*.9,-t*.7)+f*3.)-.5);c+=vec3(1.,.16,.20)*(.009/(l+.012))*step(.52,vn(vec2(t*3.+f*5.,f)))*.32*smoothstep(1.,.3,R);}
 float core=exp(-r*r*(11.-p*2.6));c+=vec3(1.5,.40,.16)*core*(.85+.25*sin(t*5.)+p*.5);float e=pow(r,9.);c+=vec3(1.7,.20,.07)*e*(.6+.8*fbm(vec2(atan(u.y,u.x)*4.,t*1.6)));
 c*=1.+p*.28;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`);
const auraM=pShader({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},`void main(){float r=length(u);if(r>1.)discard;float a=atan(u.y,u.x),k=smoothstep(1.,.42,r)*smoothstep(.30,.50,r);float q=fbm(vec2(a*3.,r*4.-t*1.1)),y=fbm(vec2(cos(a),sin(a))*4.+t*.25);float ray=pow(max(0.,y*1.5-.25),2.);gl_FragColor=vec4(vec3(1.,.07,.07)*k*(ray*.75+q*.22)*(.8+p*.45),1.);\n#include <colorspace_fragment>\n}`);
const beamP=pShader({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},`void main(){float y=u.y*.5+.5,f=pow(1.-y,2.2);float q=vn(vec2(u.x*9.,y*7.-t*1.4)),h=(u.x+1.)*3.14159;f*=pow(abs(dot(vec2(sin(h),cos(h)),normalize(v.xz+1e-4))),2.6);gl_FragColor=vec4(vec3(1.,.09,.09)*f*(.045+.075*q)*(1.+p*.8),1.);\n#include <colorspace_fragment>\n}`);
const runeRing=sheet(512,(c,n)=>{c.clearRect(0,0,n,n);c.translate(n/2,n/2);c.strokeStyle=c.fillStyle='#fff';for(const [r,w] of[[246,5],[222,2],[164,3],[92,4]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}seed=77;for(let i=0;i<30;i++){c.save();c.rotate(i/30*6.283);c.translate(0,-193);c.lineWidth=4;c.beginPath();c.moveTo(0,-17);c.lineTo(0,17);for(let j=0;j<3;j++){const y=-14+j*12;if(rnd()>.3){c.moveTo(0,y);c.lineTo((rnd()<.5?-1:1)*(7+rnd()*7),y+rnd()*12-4)}}c.stroke();c.restore()}for(let q=0;q<2;q++){c.lineWidth=3;c.beginPath();for(let i=0;i<=7;i++){const a=i*3*6.2832/7+q*.45;c.lineTo(Math.sin(a)*162,Math.cos(a)*162)}c.stroke()}});
{mesh(new THREE.CircleGeometry(PR,56),vortexM,0,PY,0,portal);const au=mesh(new THREE.PlaneGeometry(13,13),auraM,0,PY,-.75,portal);au.renderOrder=2;
 const bm=mesh(new THREE.CylinderGeometry(3.4,2.4,46,20,1,true),beamP,0,26,0,portal);bm.userData.far=1;bm.renderOrder=2;
 const gr=mesh(new THREE.PlaneGeometry(12.5,12.5),new THREE.MeshBasicMaterial({map:runeRing,color:new THREE.Color(1.3,.10,.08),transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}),0,.085,0,portal);gr.rotation.x=-H;gr.userData.spin=.16;gr.renderOrder=1;
 const gl=mesh(new THREE.PlaneGeometry(17,17),new THREE.MeshBasicMaterial({map:dotTex,color:0xff2030,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}),0,.08,0,portal);gl.rotation.x=-H;
 // splinters of the broken gate hang in the air around it
 const s=new Kit(),e=new Kit();seed=91;for(let i=0;i<16;i++){const a=i/16*6.283,r=4.5+rnd()*1.3,q=.2+rnd()*.28,p=[Math.cos(a)*r,Math.sin(a)*r,-.9+rnd()*1.2],o=[rnd()*6,rnd()*6,rnd()*6];s.a(O(q),[0x5c5668,0x464152,0x77707f][i%3],p,o,[.7,1.8,.6]);if(i%3===0)e.a(O(q*.45),0xffffff,[p[0],p[1],p[2]+.12],o,[.7,1.8,.9])}
 const G2=new THREE.Group();G2.position.y=PY;G2.userData.orbit=1;portal.add(G2);mesh(planar(s.geo(),.5),portal.children[0].material,0,0,0,G2);mesh(e.geo(),portal.userData.rune.material,0,0,0,G2);
 // embers rise from the threshold
 const N=110,pp=[],pr=[];for(let i=0;i<N;i++){pp.push((rnd()-.5)*8.5,0,(rnd()-.5)*3.4);pr.push(rnd(),.5+rnd(),rnd()*6.28)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('q',new THREE.Float32BufferAttribute(pr,3));g.boundingSphere=new THREE.Sphere(V(0,4,0),9);
 portal.add(new THREE.Points(g,new THREE.ShaderMaterial({uniforms:portalU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float t,p;attribute vec3 q;varying float o;void main(){float k=fract(q.x+t*.11*q.y);vec3 s=position;s.y=k*8.5;s.x+=sin(t*q.y+q.z)*.5*k-position.x*k*.35;s.z+=cos(t*.8*q.y+q.z)*.4;o=smoothstep(0.,.08,k)*(1.-k);vec4 m=modelViewMatrix*vec4(s,1.);gl_PointSize=min(26.,(1.+p)*(60.+50.*q.y)/-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(vec3(1.6,.42,.2)*a*a*o,1.);\n#include <colorspace_fragment>\n}'})))}
delete portal.userData.rune;
export const portals=[0,1,2,3].map(i=>{const p=portal.clone();p.traverse(o=>{if(o.material&&o.material.uniforms===portalU){o.onBeforeRender=()=>{portalU.p.value=pulses[i];o.material.uniformsNeedUpdate=true}}});scene.add(p);return p});
function portalStep(dt){portalU.t.value=time;portalU.n.value=2+quality;portals.forEach((p,i)=>{pulses[i]*=Math.exp(-dt*2.4);if(p.visible)for(const c of p.children){if(c.userData.spin)c.rotation.z+=dt*(c.userData.spin+pulses[i]*.8);if(c.userData.orbit){c.rotation.z=time*.07+i;c.position.y=PY+Math.sin(time*.7+i)*.14;c.scale.setScalar(1+pulses[i]*.09)}}})}
const base=new THREE.Group();scene.add(base);
const shieldU={t:{value:0},a:{value:1},c:{value:new THREE.Color(0x35d8ff)}};
const dome=mesh(new THREE.SphereGeometry(18,48,20,0,6.283,0,H),new THREE.ShaderMaterial({uniforms:shieldU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float t,a;uniform vec3 c;varying vec3 n,v,p;void main(){float f=pow(max(0.,1.-abs(dot(n,v))),2.6);float h=.5+.5*sin(p.y*7.-t*3.);gl_FragColor=vec4(c,(f*.36+h*.025)*a);\n#include <colorspace_fragment>\n}'}),0,0,0,base);
export function shield(f,near,dark,pulse=1){dome.visible=pulse>.01;shieldU.a.value=(.25+.75*f)*(near?.3:.8)*pulse;shieldU.c.value.set(0xff3a3a).lerp(new THREE.Color(dark?0xff5a2a:0x35d8ff),Math.min(1,f*1.3))}

// ===== scenery
const deco=M(0xffffff,{vertexColors:true,map:tx('leaf',1),normalMap:tx('leaf_n'),roughness:.92}),decoRock=M(0xffffff,{vertexColors:true,map:tx('deco',1),normalMap:tx('deco_n'),roughness:.9}),decoMetal=M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,roughness:.8,metalness:.45});
// a round crown with bumps
function crown(r){const g=new THREE.SphereGeometry(r,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,f=1+.13*Math.sin(x*5.1+z*2.3)*Math.sin(y*6.2+1)+.10*Math.sin(z*7.3+y*3.7)-(y<-.4?.18*(-.4-y):0);p.setXYZ(i,x*r*f,y*r*f*.9,z*r*f)}g.computeVertexNormals();return g}
// a skirt of fir branches: the rim goes in and out and hangs down
function skirt(r,h,n=9){const g=new THREE.ConeGeometry(r,h,n*2,3,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=Math.round(a/Math.PI*n),f=.5-y/h,o=((k%2)+2)%2;const s=o?1+.16*f:1-.34*f*f;p.setXYZ(i,x*s,y-(o?.2:-.1)*f*f*h*.55,z*s)}g.computeVertexNormals();return g}
const G={
 pine:(a,b,w)=>{const k=new Kit().a(C(.18,.32,1.6,6),0x4a372c,[0,.8,0]);[[1.72,1.7,1.75],[1.45,1.6,2.55],[1.15,1.5,3.35],[.84,1.4,4.1],[.5,1.2,4.85]].forEach(([r,h,y],i)=>{k.a(skirt(r,h),i%2?a:b,[0,y,0],[0,i,0]);if(w)k.a(skirt(r*.86,h*.72),0xf2f8ff,[0,y+h*.2,0],[0,i,0])});return k.geo()},
 rock:(a,b)=>new Kit().a(D(1),a,[0,.5,0],[.4,.2,.1],[1.3,.9,1]).a(D(.6),b,[1,.3,.4],[1,.5,0]).a(D(.4),a,[-1,.2,.6]).geo(),
 mesa:()=>{const k=new Kit();for(let i=0;i<5;i++)k.a(C(2.2-i*.18,2.4-i*.18,1.3,8),i%2?0xa8552e:0xc97a48,[0,.65+i*1.25,0],[0,i*.4,0]);return k.geo()},
 cactus:()=>new Kit().a(CP(.3,2.2),0x4a7a3a,[0,1.4,0]).a(CP(.2,.7),0x5a8a44,[.75,1.9,0]).a(CP(.18,.4),0x4a7a3a,[.45,1.45,0],[0,0,H]).a(CP(.2,.5),0x5a8a44,[-.7,1.5,0]).a(CP(.18,.35),0x4a7a3a,[-.42,1.15,0],[0,0,H]).a(SP(.14),0xff6a8a,[0,2.85,0]).geo(),
 palm:()=>{const k=new Kit();for(let i=0;i<6;i++)k.a(C(.17,.22,.85,7),i%2?0x8a6a44:0x75583a,[i*i*.035,.4+i*.8,0],[0,0,-.06*i]);for(let i=0;i<8;i++){const a=i*H/2;k.a(K(.42,2.6,4),i%2?0x3f9a3a:0x5ab84a,[1.2+Math.cos(a)*1.15,5-.35,Math.sin(a)*1.15],[Math.sin(a)*2,0,-Math.cos(a)*2],[1,1,.25])}return k.a(SP(.2),0x6a4a2a,[1.1,4.7,.2]).geo()},
 tree:()=>new Kit().a(C(.25,.42,2.6,7),0x6a4c34,[0,1.3,0]).a(crown(1.5),0x3f8a38,[0,3.5,0]).a(crown(1.1),0x5aa844,[1,3,.4]).a(crown(1),0x357a30,[-.9,3.1,-.3]).geo(),
 oak:(a,b,c)=>new Kit().a(C(.25,.42,2.6,7),0x5a4030,[0,1.3,0]).a(crown(1.5),a,[0,3.5,0]).a(crown(1.1),b,[1,3,.4]).a(crown(1),c,[-.9,3.1,-.3]).a(crown(.8),b,[.1,4.6,.1]).geo(),
 gem:()=>new Kit().a(K(.7,4,6),0xb07aff,[0,2,0],[0,0,.08]).a(K(.5,2.8,6),0x7ad8ff,[.8,1.3,.2],[0,0,-.3]).a(K(.4,2,6),0xff8ae0,[-.7,.9,-.2],[0,0,.35]).a(D(.7),0x4a3e74,[.1,.2,.4]).geo(),
 dead:()=>{const k=new Kit().a(C(.12,.3,3,6),0x3a322e,[0,1.5,0],[0,0,.06]);for(const [y,r,s] of[[1.8,.9,1],[2.4,-.8,.8],[2.9,.5,.7]])k.a(C(.03,.1,1.6*s,5),0x453b35,[-Math.sin(r)*.7*s,y+.5*s,0],[r*.3,0,r]);return k.geo()},
 tomb:()=>new Kit().a(B(.9,1,.22),0x8a8f8a,[0,.6,0]).a(C(.45,.45,.22,14),0x8a8f8a,[0,1.1,0],[H,0,0]).a(B(1.15,.2,.5),0x6a6f6a,[0,.1,0]).a(B(.08,.5,.04),0x4a4f4a,[0,.95,.12]).a(B(.32,.08,.04),0x4a4f4a,[0,1.05,.12]).geo(),
 cross:()=>new Kit().a(B(.2,1.7,.2),0x757a75,[0,.85,0]).a(B(.95,.2,.2),0x757a75,[0,1.2,0]).a(B(.8,.2,.6),0x5a5f5a,[0,.1,0]).geo(),
 spike:()=>new Kit().a(K(.8,3.4,5),0x32262a,[0,1.7,0],[0,0,.1]).a(K(.5,2.2,5),0x45343a,[.8,1.1,.3],[0,0,-.25]).a(K(.4,1.5,5),0x32262a,[-.7,.7,-.2],[0,0,.3]).geo(),
 dome:()=>new Kit().a(new THREE.SphereGeometry(2.2,14,8,0,6.283,0,H),0xc8d0e0,[0,.3,0]).a(C(2.3,2.4,.5,14),0x5a6480,[0,.25,0]).a(B(1,1.2,1.2),0x5a6480,[0,.6,2]).a(C(.05,.05,2.4,5),0x9aa4b8,[0,3.4,0]).geo(),
 tuft:c=>{const k=new Kit();for(let i=0;i<5;i++)k.a(K(.05,.45+.1*(i%3),3),c,[(i-2)*.08,.2,((i*7)%5-2)*.06],[((i*3)%5-2)*.12,0,(i-2)*-.16]);return k.geo()},
 pebble:c=>new Kit().a(D(.16),c,[0,.07,0],[.3,.4,0],[1.3,.7,1]).a(D(.09),c,[.22,.04,.1]).geo(),
 mush:()=>new Kit().a(C(.04,.06,.2,6),0xe8dcc8,[0,.1,0]).a(new THREE.SphereGeometry(.14,8,5,0,6.283,0,H),0xd84a3a,[0,.18,0]).geo()};
// stone things get the rock material, plants the leaves
for(const n in G){const o=G[n],st=/^(rock|mesa|tomb|cross|spike|pebble|gem)$/.test(n);G[n]=(...a)=>{const q=planar(o(...a),st?.45:.55);q.userData.rock=st;return q}}
const decoOf=q=>q.userData.rock?decoRock:deco;
const DEC={
 pine:[[()=>G.pine(0x24523e,0x2f6a4a),150,.8,1.5],[()=>G.rock(0x55606a,0x46505a),26,.6,1.4]],snowpine:[[()=>G.pine(0x2c5a5a,0x35686a,1),140,.8,1.5],[()=>G.rock(0xc8d8e8,0x9ab0c8),30,.7,1.7]],
 cactus:[[G.mesa,26,.9,2],[G.cactus,60,.8,1.4],[()=>G.rock(0xb0653a,0x8a4a2a),44,.7,1.6]],lava:[[G.spike,80,.9,2.4],[()=>G.rock(0x3a2c30,0x281e22),60,.8,2]],
 grave:[[G.dead,70,1,1.7],[G.tomb,70,.8,1.2],[G.cross,40,.8,1.2]],moon:[[()=>G.rock(0x8a8d98,0x6a6d78),110,.6,2.4],[G.dome,12,.9,1.6]],autumn:[[()=>G.oak(0xd8782a,0xf0a83a,0xb84a22),110,.9,1.7],[()=>G.oak(0xe8b83a,0xf4d45a,0xc88a24),50,.8,1.4],[()=>G.rock(0x7a7068,0x5e564e),26,.6,1.3]],
 mars:[[()=>G.rock(0x9a4a2c,0x74341e),110,.8,3],[G.dome,14,1,1.7],[()=>G.mesa(),10,1,2]],swamp:[[G.dead,80,1.1,2],[()=>G.oak(0x3a6a3a,0x4e7e3e,0x2a5230),60,.9,1.7],[()=>G.rock(0x4a5a44,0x38463a),30,.6,1.4]],
 cave:[[G.gem,90,.9,2.4],[()=>G.rock(0x4a3e74,0x382e5c),60,.8,2.4]],palm:[[G.palm,80,.9,1.5],[G.tree,70,.9,1.6],[()=>G.rock(0x6a7a5a,0x55664a),24,.6,1.3]],city:[]};
const FLD={forest:[[()=>G.tuft(0x5a9a4c),420],[()=>G.pebble(0x7a8088),70],[G.mush,46]],canyon:[[()=>G.tuft(0xc8a050),110],[()=>G.pebble(0x9a5a34),190]],snow:[[()=>G.pebble(0x8aa0ba),120],[()=>G.tuft(0x7a9ab0),90]],lava:[[()=>G.pebble(0x4a3a3e),220]],neon:[],grave:[[()=>G.tuft(0x6a7a54),260],[()=>G.pebble(0x7a7a74),90],[G.tomb,16]],moon:[[()=>G.pebble(0xa0a4b0),240]],autumn:[[()=>G.tuft(0xd8a83a),380],[G.mush,80],[()=>G.pebble(0xd8702a),200]],mars:[[()=>G.pebble(0xc86a40),260]],swamp:[[()=>G.tuft(0x7a9a4a),420],[G.mush,120]],cave:[[()=>G.pebble(0xb08aff),200],[()=>G.tuft(0x7ad8ff),120]],jungle:[[()=>G.tuft(0x9ad04a),460],[G.mush,60],[()=>G.pebble(0x8a8a70),50]]};
function inst(geo,mat,ms,p,cast=true){const o=new THREE.InstancedMesh(geo,mat,ms.length);ms.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=cast;o.receiveShadow=cast;o.frustumCulled=false;p.add(o);return o}
const mat4=(x,y,z,s=1,ry=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),V(s,s,s));
function flat(w,d,x,z,y,m,tile,p){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-H);const a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,(a.getX(i)+x)/tile,(a.getZ(i)+z)/tile);const o=mesh(g,m,x,y,z,p);o.castShadow=false;return o}
let group;const cache={};
export const POSTS=[];
// the island under the castle: while the picture is drawn, the whole battle stands at this place of the island
export const SHIFT={on:false,v:V(),y:null};
export function buildWorld(i,site){const m=MAPS[i],th=theme=TH[site?'forest':m.th],w=m.routes;
  if(group){scene.remove(group);group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});for(const x of cache.list||[])x.dispose();}
  const own=cache.list=[];const keep=x=>(own.push(x),x);group=new THREE.Group();scene.add(group);
  hemi.color.set(th.hemi[0]);hemi.groundColor.set(th.hemi[1]);hemi.intensity=th.hemi[2];sun.color.set(th.sun[0]);sun.intensity=th.sun[1];sun.position.set(30,58,-28);sun.target.position.set(0,0,0);sun.shadow.needsUpdate=true;
  stars.visible=!!th.stars;skyU.top.value.set(th.sky[0]);skyU.bot.value.set(th.sky[1]);moon.material.color.set(th.moon);
  seed=11+i;const gt=keep(groundTex(th)),lit=th.ground.kind==='lava'||th.ground.kind==='metal',rough=th.ground.kind==='metal'?.75:.97;
  const gk=th.ground.kind,gr=t=>{t.repeat.setScalar(18/GTILE[gk]);return keep(t)};gr(gt);
  const gm=keep(terrain(M(0xffffff,{map:gt,normalMap:gr(tx('g_'+gk+'_n')),roughness:rough,metalness:gk==='metal'?.25:0,...(lit?{emissive:0xffffff,emissiveMap:gr(gk==='lava'?tx('g_lava_e',1):glowTex(th)),emissiveIntensity:gk==='lava'?1.25:.9}:{})}),!lit&&gk!=='snow'));
  if(!site)flat(340,340,0,0,0,gm,18,group);sky.visible=moon.visible=halo.visible=hills.visible=!site;if(site)stars.visible=false;
  const rm=keep(terrain(M(0xffffff,{map:keep(roadTex(th)),normalMap:keep(tx('road_n')),roughness:.78,envMapIntensity:.5}))),em=keep(M(th.edge,{roughness:.95,map:noiseTex,normalMap:gritN})),cm=keep(M(0xffffff,{map:decoRock.map,normalMap:decoRock.normalMap,roughness:.88})),cg=keep(planar(new Kit().a(C(.40,.47,.24,4),0xffffff,[0,.1,0],[0,H/2,0],[1,1,.62]).geo(),.6)),ca=new THREE.Color(th.road.base).lerp(new THREE.Color(th.road.dark),.35),cb=new THREE.Color(th.road.light).lerp(ca,.55);
  const plan=keep(basic(th.road.light,{transparent:true,opacity:.08,depthWrite:false}));routes=[];
  w.forEach((w,s)=>{const G=new THREE.Group(),PL=new THREE.Group();group.add(G,PL);routes.push({road:G,plan:PL});if(site){lampMat=lampMat||basic(0xffffff);POSTS.length=0;const [x,z]=w[0];portals[s].position.set(x,site(x,z),z);portals[s].rotation.y=Math.atan2(-x,-z);return}portals[s].position.set(w[0][0],0,w[0][1]);portals[s].rotation.y=ROT[s]+Math.PI;
  for(let k=1;k<w.length;k++){const [ax,az]=w[k-1],[bx,bz]=w[k],W=Math.abs(bx-ax),D=Math.abs(bz-az),x=(ax+bx)/2,z=(az+bz)/2;flat(W+4.6,D+4.6,x,z,.02,em,3,G);flat(W+4,D+4,x,z,.045,rm,4,G);flat(W+4,D+4,x,z,.03,plan,4,PL)}
  // uneven curb stones on both sides
  {const cs=[];for(let k=1;k<w.length;k++){const [ax,az]=w[k-1],[bx,bz]=w[k],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;for(const sd of[-1,1])for(let d=-2.1;d<l+2.1;d+=.7){const X=ax+ux*d+uz*2.16*sd,Z=az+uz*d-ux*2.16*sd,M0=Math.max(Math.abs(X),Math.abs(Z));if(allDist(m,X,Z)<2.1||M0<YD+1.4||Math.hypot(X-w[0][0],Z-w[0][1])<4.4||cs.some(q=>Math.abs(q[0]-X)+Math.abs(q[1]-Z)<.4))continue;cs.push([X,Z,Math.atan2(-uz,ux)])}}
   const o=inst(cg,cm,cs.map(([X,Z,a])=>mat4(X,rnd()*.07-.04,Z,.9+rnd()*.2,a+rnd()*.24-.12)),G);cs.forEach((_,i)=>o.setColorAt(i,new THREE.Color().copy(ca).lerp(cb,rnd())))}
  // lamps along the road
  lampMat=lampMat||basic(0xffffff);if(!s)POSTS.length=0;const L=[],P=[],Q=[];let side=1;
  for(const [x,z,ux,uz] of along(w,8.5)){side=-side;const X=x+uz*2.5*side,Z=z-ux*2.5*side;if(allDist(m,X,Z)<2.35||Math.max(Math.abs(X),Math.abs(Z))>41+YO||Math.max(Math.abs(X),Math.abs(Z))<13+YO)continue;L.push(mat4(X,0,Z,1,Math.atan2(-uz*side,ux*side)));POSTS.push([X,Z]);P.push(X,2.15,Z);Q.push(mat4(X,.07,Z))}
  {const k=new Kit().a(C(.045,.075,1.5,8),0x24272d,[0,1.12,0]).a(C(.2,.27,.14,8),0x4a4c50,[0,.07,0]).a(C(.12,.18,.16,8),0x3c3e44,[0,.22,0]).a(C(.085,.085,.05,8),0x34363c,[0,.62,0]).a(C(.08,.08,.05,8),0x34363c,[0,1.5,0]).a(C(.17,.07,.12,6),0x24272d,[0,1.9,0]).a(C(.19,.19,.03,6),0x34363c,[0,1.98,0]).a(C(.2,.2,.03,6),0x34363c,[0,2.34,0]).a(K(.25,.24,6),0x24272d,[0,2.47,0]).a(K(.035,.2,5),0x34363c,[0,2.66,0]);for(let i=0;i<6;i++){const a=i/6*6.283;k.a(C(.012,.012,.36,4),0x24272d,[Math.sin(a)*.165,2.16,Math.cos(a)*.165]);if(i%2)k.a(K(.022,.16,4),0x34363c,[Math.sin(a)*.2,2.42,Math.cos(a)*.2])}inst(k.geo(),decoMetal,L,G)}
  inst(O(.1),lampMat,L.map(q=>q.clone().multiply(new THREE.Matrix4().makeTranslation(0,2.16,0))),G,false);
  const pg=new THREE.PlaneGeometry(7,7);pg.rotateX(-H);inst(pg,keep(basic(th.lamp,{map:dotTex,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending})),Q,G,false);
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.add(new THREE.Points(hg,keep(new THREE.PointsMaterial({map:dotTex,color:th.lamp,size:2.2,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}))))});
  if(site){flakes.visible=false;/* the stone floor of the yard: a slab with a rim of blocks */const S0=YD*2+2.6,sl=mesh(new THREE.BoxGeometry(S0,1.2,S0),em,0,-.606,0,group);sl.castShadow=false;const bl=[];for(let s=0;s<4;s++)for(let u=-YD-1;u<=YD+1;u+=.92){if(Math.abs(u)<1.9)continue;const [x,z]=toW(s,u,YD+1.3);bl.push(mat4(x,-.02+rnd()*.05,z,1.05+rnd()*.25,ROT[s]+rnd()*.16-.08))}const o=inst(cg,cm,bl,group);bl.forEach((_,i)=>o.setColorAt(i,new THREE.Color().copy(ca).lerp(cb,rnd())));
    flat(YD*2+1.8,YD*2+1.8,0,0,.012,rm,4,group);for(let s=0;s<4;s++)openRoute(s,s===0);ambience(1,null,0,1);return group}
  // big scenery outside the field, small plants inside
  const ring=()=>{for(;;){const x=(rnd()-.5)*170,z=(rnd()-.5)*170;if(Math.max(Math.abs(x),Math.abs(z))>45.5+YO&&Math.abs(x)+Math.abs(z)<140&&w.every(q=>Math.hypot(x-q[0][0],z-q[0][1])>9))return[x,z]}};
  for(const [f,n,a,b] of DEC[th.decor]){const l=[];for(let k=0;k<n;k++){const [x,z]=ring();l.push(mat4(x,0,z,a+rnd()*(b-a),rnd()*6.28))}const q=f();inst(q,th.decor==='moon'&&!q.userData.rock?decoMetal:decoOf(q),l,group)}
  if(th.decor==='city'){const wm=keep(M(0xffffff,{map:keep(winTex(false)),emissive:0xffffff,emissiveMap:keep(winTex(true)),emissiveIntensity:1.1,roughness:.5}));
    for(const [W,Hh,D,n] of[[5,12,5,22],[6,20,6,18],[4,8,7,24],[7,28,6,10]]){const g=B(W,Hh,D),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*W/13,u.getY(k)*Hh/14);g.translate(0,Hh/2,0);const l=[];for(let k=0;k<n;k++){let [x,z]=ring();if(Math.max(Math.abs(x),Math.abs(z))<50+YO){x*=1.14;z*=1.14}l.push(mat4(x,0,z,1,Math.floor(rnd()*4)*H))}inst(g,wm,l,group)}}
  for(const [f,n] of FLD[m.th]){const l=[];for(let t=0;l.length<n&&t<n*12;t++){const x=(rnd()-.5)*98,z=(rnd()-.5)*98;if(allDist(m,x,z)<2.6||Math.max(Math.abs(x),Math.abs(z))<11+YO)continue;l.push(mat4(x,0,z,.7+rnd()*.8,rnd()*6.28))}const q=f();inst(q,decoOf(q),l,group,false).receiveShadow=true}
  flakes.visible=!!WE[th.weather];if(flakes.visible){const q=WE[th.weather];Object.assign(flakes.material,{size:q[1],blending:q[4]?THREE.AdditiveBlending:THREE.NormalBlending});flakes.material.color.set(q[0]);flakes.material.needsUpdate=true}
  // paved yard of the base
  flat(YD*2+2.6,YD*2+2.6,0,0,.016,em,3,group);flat(YD*2+1.6,YD*2+1.6,0,0,.024,rm,4,group);for(let s=0;s<4;s++)openRoute(s,s===0);
  ambience(1,null,0);return group}
let routes=[];export function openRoute(s,on){routes[s].road.visible=portals[s].visible=on;routes[s].plan.visible=!on}

// ===== towers: every kind has its own shape, more detail with each level
const tMat=M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,metalness:.6,roughness:.85,envMapIntensity:.8});
const tGlow=[0xffc04a,0xff7a2a,0x5ad8ff,0xb47cff,0x7dff8a].map((c,i)=>M(c,{emissive:c,emissiveIntensity:i===2?.8:1.4}));
const tc={};
export function towerParts(k,lv,mod=0){const key=k+'-'+lv+'-'+mod;if(tc[key])return tc[key];
  const b=new Kit(),bg=new Kit(),h=new Kit(),hg=new Kit(),dk=0x4a5466,md=0x76839a,lt=0xb4c0d2,ac=[0x6f8aa8,0xc06a30,0x4aa8d0,0x8a5ad0,0x4a9a58][k],W=0xffffff;
  b.a(C(1.05,1.2,.22,8),dk,[0,.11,0]).a(C(.78,.98,.5,8),md,[0,.45,0]).a(C(.62,.74,.2,16),dk,[0,.8,0]);
  for(let i=0;i<4;i++){const a=i*H+H/2;b.a(B(.26,.3,.26),lt,[Math.cos(a)*.98,.26,Math.sin(a)*.98],[0,-a,0])}
  for(let i=0;i<lv;i++)bg.a(B(.17,.17,.08),W,[(i-(lv-1)/2)*.25,.48,-.9],[.36,0,0]);bg.a(T(.68,.035,5,20),W,[0,.72,0],[H,0,0]);
  if(k===0){const r=[.06,.095,.1,.115][lv-1],n=lv,big=lv>2;h.a(B(.5+lv*.07,.46+lv*.03,.8),ac,[0,.12,0]).a(B(.4+lv*.05,.14,.6),lt,[0,.42+lv*.02,-.05]).a(C(.2+lv*.04,.2+lv*.04,.34,12),dk,[.38+lv*.05,.05,-.05],[0,0,H]).a(B(.6+lv*.13,.55+lv*.04,.07),md,[0,.16,.42]);
    // one barrel per level, thicker each time; from level 3 they sit in a rotary ring
    for(let i=0;i<n;i++){const a=i/n*6.283+(n===3?H:H/2),x=big?Math.cos(a)*.17:(i-(n-1)/2)*.27,y=.14+(big?Math.sin(a)*.17:0);h.a(C(r,r*1.1,1.1+lv*.08,10),dk,[x,y,.9],[H,0,0]).a(C(r*1.45,r*1.45,.18,10),lt,[x,y,1.42+lv*.04],[H,0,0])}
    if(big)for(const z of[.75,1.2])h.a(C(.31,.31,.07,16),md,[0,.14,z],[H,0,0]);if(lv>3)for(const s of[-1,1])h.a(B(.2,.42,.5),dk,[s*.62,.1,-.15]);hg.a(B(.36,.06,.05),W,[0,.38,.46])}
  if(k===1){const r=[.2,.3,.27,.3][lv-1],n=[1,1,2,3][lv-1];h.a(SP(.5+lv*.03,14,10),ac,[0,.08,0],[0,0,0],[n>1?1.25:1,1,1]);
    for(let i=0;i<n;i++){const x=n===3?[-.36,.36,0][i]:(i-(n-1)/2)*.62,y=n===3&&i===2?.55:.16;h.a(C(r,r+.08,1.25+lv*.06,12),dk,[x,y,.72],[H-.1,0,0]).a(T(r+.04,.07,6,16),lt,[x,y+.07,1.36+lv*.02],[-.1,0,0]).a(T(r+.09,.05,6,16),lt,[x,y,.52],[-.1,0,0])}
    for(const s of[-1,1])h.a(B(.16,.7,.7),md,[s*(.52+n*.1),0,0]).a(C(.14,.14,.12,10),lt,[s*(.62+n*.1),.1,0],[0,0,H]);hg.a(T(.3,.04,5,16),W,[0,.42,-.28],[.8,0,0])}
  if(k===2){const n=[1,2,3,4][lv-1];h.a(C(.2+lv*.03,.42,.5,6),md,[0,0,0]).a(T(.5+lv*.03,.05,5,6),lt,[0,.15,0],[H,0,0]);if(lv>3)h.a(T(.85,.05,5,24),lt,[0,.75,0],[H,0,0]);
    for(let i=0;i<n;i++){const a=i/n*6.283,d=n>1?.32:0;hg.a(O(.38+lv*.02),W,[Math.cos(a)*d,.8+(i%2)*.18,Math.sin(a)*d],[0,a,0],[.75,1.4+lv*.08,.75])}for(let i=0;i<2+lv;i++){const a=i/(2+lv)*6.283;hg.a(K(.1,.5,5),W,[Math.cos(a)*.52,.35,Math.sin(a)*.52],[Math.sin(a)*.5,0,-Math.cos(a)*.5])}}
  if(k===3){const n=[1,1,2,3][lv-1],hh=lv>1?1.55:1.2;for(let c=0;c<n;c++){const x=n>1?Math.cos(c/n*6.283)*.42:0,z=n>1?Math.sin(c/n*6.283)*.42:0,q=n>1?.72:1;h.a(C(.12*q,.32*q,hh,8),dk,[x,hh/2-.2,z]);for(let i=0;i<2+Math.min(2,lv);i++)h.a(T((.46-i*.07)*q,.075*q,7,20),ac,[x,.05+i*.28,z],[H,0,0]);hg.a(SP(.2+lv*.02,14,10),W,[x,hh-.05,z])}}
  if(k===4){const n=[1,1,2,1][lv-1],L=[1.8,2.2,2.2,2.6][lv-1],r=[.06,.085,.075,.12][lv-1];h.a(C(.12,.2,.9,8),md,[0,.1,0]).a(B(.34+(n-1)*.26,.36,.95),ac,[0,.62,0]);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.3;h.a(C(r,r*1.2,L,8),dk,[x,.62,.35+L/2],[H,0,0]).a(B(r*2.8,r*2.8,.3),lt,[x,.62,.35+L])}
    if(lv>3){for(const s of[-1,1])h.a(B(.06,.3,L*.8),md,[s*.2,.62,.4+L*.4]);for(let i=0;i<5;i++)hg.a(T(.17,.03,5,14),W,[0,.62,.7+i*.45])}
    h.a(C(.09,.09,.55,10),dk,[0,.93,.05],[H,0,0]).a(B(.1,.1,.3),md,[0,.82,.05]);for(const s of[-1,1])h.a(B(.05,.5,.5),md,[s*(.24+(n-1)*.13),.55,-.2]);hg.a(C(.08,.08,.02,12),W,[0,.93,.33],[H,0,0]).a(B(.03,.04,1),W,[0,.82,.9])}
  if(mod){const s=mod===1?0xffd35a:0xff5a7a;for(let i=0;i<4;i++){const a=i*H;b.a(K(.13,.55,4),s,[Math.cos(a)*1.02,.75,Math.sin(a)*1.02])}bg.a(T(1.08,.05,5,24),W,[0,.28,0],[H,0,0])}
  return tc[key]={base:b.geo(),bg:bg.geo(),head:h.geo(),hg:hg.geo()}}
export function buildTower(k,lv,mod,mat){const q=towerParts(k,lv,mod),g=new THREE.Group(),head=new THREE.Group(),inner=new THREE.Group();head.position.y=1.05;head.add(inner);
  mesh(q.base,mat||tMat,0,0,0,g);mesh(q.bg,mat||tGlow[k],0,0,0,g);mesh(q.head,mat||tMat,0,0,0,inner);mesh(q.hg,mat||tGlow[k],0,0,0,inner);g.add(head);g.scale.setScalar(1+(lv-1)*.09);return{g,head,inner}}
// hologram
const holoU={t:{value:0},c:{value:new THREE.Color(0x45e0ff)}};export const holoColor=holoU.c.value;
export const holoMat=new THREE.ShaderMaterial({uniforms:holoU,transparent:true,depthWrite:true,
  vertexShader:'uniform float t;varying vec3 n,v;varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;w.x+=.05*step(.985,sin(t*2.3+floor(w.y*5.)))*sin(t*70.);n=normalize(normalMatrix*normal);vec4 q=viewMatrix*w;v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float t;uniform vec3 c;varying vec3 n,v;varying float y;void main(){float f=pow(max(0.,1.-abs(dot(n,v))),1.6);float l=.55+.45*step(.4,fract(y*9.-t*1.4));float s=smoothstep(.12,0.,abs(fract(t*.45)*2.6-y));vec3 k=mix(c*.38,c*1.15,f)+vec3(s*.45);gl_FragColor=vec4(k,min(.92,(.42+f*.6)*l+s*.4));\n#include <colorspace_fragment>\n}'});
export const beamMat=new THREE.ShaderMaterial({uniforms:holoU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float y;void main(){gl_FragColor=vec4(c,.13*(1.-y)*(1.-y));\n#include <colorspace_fragment>\n}'});

// the same look for parts of the base that are not built yet, always blue
export const holoBase=holoMat.clone();holoBase.uniforms={t:holoU.t,c:{value:new THREE.Color(0x45e0ff)}};
// ===== zombies
const zc={};const eyes=basic(0xff5a3a),eyesB=basic(0xffe04a),eyesC=basic(new THREE.Color(.7,2.2,2.6));
// enemies that are not built like a man in rags
const SPEC={
 skel(s,b){const body=new Kit(),skin=new Kit(),head=new Kit(),leg=new Kit(),arm=new Kit(),ey=new Kit(),d=0xb0a486;for(let i=0;i<5;i++)skin.a(T(.19-Math.abs(i-1.4)*.018,.022,5,14),i%2?s:d,[0,1.44-i*.09,.0],[H+.12,0,0],[1,.72,1]);for(let i=0;i<9;i++)skin.a(SP(.034,6,5),d,[0,.88+i*.077,-.05]);skin.a(SP(.15,10,7),s,[0,.88,0],[0,0,0],[1.15,.6,.8]).a(CP(.03,.5),s,[0,1.47,.0],[0,0,H]);
   body.a(C(.27,.36,.2,10,1,true),b,[0,1.5,-.02],[0,0,0],[1,1,.8]);for(let i=0;i<8;i++){const a=i*.785;body.a(K(.09,.3,4),i%2?b:0x3a3226,[Math.sin(a)*.2,.72,Math.cos(a)*.14],[Math.PI,0,0])}body.a(C(.09,.075,.55,8),0x5a3a24,[-.12,1.35,-.26],[.2,0,.35]);for(let i=0;i<4;i++)body.a(C(.01,.01,.24,4),0x8a6a44,[-.25+i*.03,1.7,-.26+i*.02],[.2,0,.35]).a(B(.02,.09,.03),0x8a1c1c,[-.28+i*.03,1.78,-.27+i*.02],[.2,0,.35]);
   // the bow
   for(let i=-5;i<5;i++){const a=i*.2,c=(i+1)*.2,x0=Math.cos(a)*.62-.62,y0=Math.sin(a)*.62,x1=Math.cos(c)*.62-.62,y1=Math.sin(c)*.62;body.a(CP(.022,Math.hypot(x1-x0,y1-y0)),0x4a2e1a,[.36,1.24+(y0+y1)/2,.62+(x0+x1)/2],[-Math.atan2(x1-x0,y1-y0)*-1,0,0])}body.a(C(.006,.006,1.04,4),0xe8e0c8,[.36,1.24,.34]);
   head.a(SP(.19,14,10),s,[0,.07,0],[0,0,0],[.92,1,1.02]).a(B(.2,.1,.14),s,[0,-.09,.08]).a(K(.03,.06,4),0x1a1210,[0,.0,.19]);for(const q of[-1,1]){head.a(SP(.055,8,6),0x140c0a,[q*.075,.07,.155]);ey.a(SP(.022,7,6),0xffffff,[q*.075,.07,.2])}for(let i=0;i<5;i++)head.a(B(.022,.05,.02),0xf0e8d0,[(i-2)*.036,-.1,.155]);head.a(new THREE.SphereGeometry(.235,12,7,0,6.283,0,1.5),b,[0,.09,-.03],[-.35,0,0]);
   leg.a(CP(.042,.32),s,[0,-.22,0]).a(SP(.06,7,6),d,[0,-.43,.01]).a(CP(.036,.3),s,[0,-.62,0]).a(B(.1,.05,.24),d,[0,-.83,.05]);arm.a(CP(.034,.22),s,[0,-.02,.1],[H-.2,0,0]).a(SP(.045,6,5),d,[0,-.03,.25]).a(CP(.028,.28),s,[0,-.03,.42],[H,0,0]).a(B(.08,.04,.12),d,[0,-.02,.62]);return[body,skin,head,leg,arm,ey]},
 hound(s,b){const body=new Kit(),skin=new Kit(),head=new Kit(),leg=new Kit(),arm=new Kit(),ey=new Kit();body.a(SP(.27,14,10),b,[0,.82,.3],[0,0,0],[.92,1,1.35]).a(SP(.21,12,9),b,[0,.84,-.28],[0,0,0],[.85,.95,1.5]).a(SP(.16,10,8),b,[0,.95,.62],[-.5,0,0],[.9,.9,1.4]);for(let i=0;i<8;i++)body.a(K(.05,.24-Math.abs(i-3)*.02,5),0xd8c8a0,[0,1.1-Math.abs(i-2)*.028,.5-i*.16],[-.45,0,0]);for(let i=0;i<5;i++)for(const q of[-1,1])skin.a(T(.2,.017,5,12,),0xb8a888,[q*.05,.8,.16-i*.12],[0,H*.0,0],[.95,1.05,1]);for(let i=0;i<6;i++)skin.a(C(.03-i*.004,.034-i*.004,.15,6),s,[0,.92+i*.05,-.62-i*.11],[-1.15+i*.06,0,0]);
   head.a(SP(.17,12,9),b,[0,.02,.0],[0,0,0],[.95,.95,1.1]).a(B(.17,.1,.3),b,[0,-.0,.24],[.12,0,0]).a(B(.14,.05,.26),s,[0,-.11,.2],[.42,0,0]).a(SP(.04,7,6),0x0c0808,[0,.03,.39]);for(const q of[-1,1]){head.a(K(.06,.24,4),b,[q*.11,.2,-.06],[-.4,0,-q*.25]);ey.a(SP(.032,8,6),0xffffff,[q*.085,.07,.14]);for(let i=0;i<4;i++)head.a(K(.014,.07,4),0xf0e6cc,[q*.065,-.055,.14+i*.065],[Math.PI,0,0])}
   for(const k of[leg,arm])k.a(CP(.075,.2),b,[0,-.12,0],[k===leg?.35:-.12,0,0]).a(CP(.045,.24),s,[0,-.4,k===leg?-.06:.02],[k===leg?-.45:.12,0,0]).a(B(.1,.06,.16),0x1a1412,[0,-.6,.05]).a(K(.02,.07,4),0xd8c8a0,[.03,-.6,.15],[H,0,0]).a(K(.02,.07,4),0xd8c8a0,[-.03,-.6,.15],[H,0,0]);return[body,skin,head,leg,arm,ey]},
 ghost(s,b){const body=new Kit(),skin=new Kit(),head=new Kit(),leg=new Kit(),arm=new Kit(),ey=new Kit();const r=new THREE.CylinderGeometry(.2,.52,1.35,16,6,true),p=r.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i),k=(.67-y)/1.35;p.setX(i,p.getX(i)*(1+.16*k*Math.sin(a*5)));p.setZ(i,p.getZ(i)*(1+.16*k*Math.sin(a*5+1)));p.setY(i,y-(y<-.6?.22*Math.sin(a*6)+.1:0))}r.computeVertexNormals();body.a(r,b,[0,.92,0]).a(SP(.3,14,10),b,[0,1.42,-.02],[0,0,0],[1.1,.8,.8]);skin.a(C(.05,.09,.2,8),s,[0,1.55,.02]);
   head.a(new THREE.SphereGeometry(.27,16,12,2.2,5.03),b,[0,.04,-.03],[0,0,0],[.95,1.12,1]).a(K(.16,.34,9),b,[0,.26,-.14],[-.7,0,0]).a(SP(.17,12,9),0x0a0c12,[0,.02,.03],[0,0,0],[.9,1.1,.8]);for(const q of[-1,1])ey.a(SP(.038,8,6),0xffffff,[q*.07,.05,.17],[0,0,q*.4],[1.4,.7,.5]);leg.a(K(.05,.2,5),b,[0,-.3,0],[Math.PI,0,0]);arm.a(C(.15,.07,.4,9,1,true),b,[0,-.02,.18],[-H,0,0]).a(CP(.03,.18),s,[0,-.02,.4],[H,0,0]);for(let i=-1;i<2;i++)arm.a(K(.018,.2,5),s,[i*.045,-.02,.58],[H,0,i*.2]);return[body,skin,head,leg,arm,ey]},
 blob(s,b){const body=new Kit(),skin=new Kit(),head=new Kit(),leg=new Kit(),arm=new Kit(),ey=new Kit();const m=(r,sy)=>{const q=new THREE.SphereGeometry(r,20,14),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,f=1+.08*Math.sin(x*4+z*3)+.07*Math.sin(y*5+x*2);p.setXYZ(i,x*r*f,y*r*f*sy,z*r*f)}q.computeVertexNormals();return q};body.a(m(.56,.85),b,[0,.62,0]).a(m(.42,.9),b,[.05,1.15,.02]);for(let i=0;i<9;i++)skin.a(SP(.05+(i%3)*.025,8,6),0xe8f8a0,[Math.sin(i*2.3)*.46,.5+(i%5)*.2,Math.cos(i*2.3)*.44]);skin.a(CP(.035,.28),0xe0d8c0,[.2,.75,.46],[.3,0,1.1]).a(SP(.1,8,6),0xe0d8c0,[-.24,.95,.36]);
   head.a(m(.26,.8),s,[0,-.22,.02]).a(B(.26,.06,.06),0x20380c,[0,-.32,.22]);for(const q of[-1,1]){head.a(SP(.07,8,6),0x10200a,[q*.1,-.16,.2]);ey.a(SP(.036,8,6),0xffffff,[q*.1,-.15,.26])}leg.a(m(.2,.6),b,[0,-.74,0]);arm.a(CP(.1,.26),b,[0,-.12,.2],[H-.4,0,0]).a(SP(.14,9,7),s,[0,-.06,.44]);return[body,skin,head,leg,arm,ey]}};
SPEC.blobs=SPEC.blob;
function zGeo(type,t){if(zc[type])return zc[type];if(SPEC[type]){const [q,s,h,l,a,e]=SPEC[type](t.skin,t.body).map(k=>k.geo());return zc[type]={body:q,skin:s,head:h,leg:l,arm:a,eyes:e}}const s=t.skin,b=t.body,b2=new THREE.Color(b).multiplyScalar(.6).getHex(),s2=new THREE.Color(s).multiplyScalar(.7).getHex(),blood=0x6a1414,big=type==='brute'||type==='boss'||type==='ram';
  const body=new Kit(),skin=new Kit(),head=new Kit(),leg=new Kit(),ey=new Kit(),arm=new Kit();
  body.a(C(.31,.25,.62,10),b,[0,1.2,0],[.12,0,0],[1,1,.68]).a(C(.255,.27,.1,10),0x2a2220,[0,.9,0],[0,0,0],[1,1,.7]).a(B(.09,.07,.03),0xb8a060,[0,.9,.19]);
  for(let i=0;i<7;i++){const a=i*.9;body.a(K(.075,.2,4),b2,[Math.cos(a)*.23,.83,Math.sin(a)*.15],[Math.PI,0,0])}
  body.a(B(.2,.16,.02),blood,[.07,1.28,.23],[.1,0,.4]).a(B(.03,.5,.02),b2,[0,1.2,.215],[.12,0,0]);
  for(const q of[-1,1]){body.a(SP(.14,9,7),b,[q*.33,1.45,0]);if(q>0)continue;arm.a(CP(.09,.18),b,[0,-.02,.1],[H-.2,0,0]).a(CP(.095,.06),b2,[0,-.03,.24],[H,0,0]);
    arm.a(CP(.068,.32),s,[0,-.03,.38],[H+.08,0,0]).a(SP(.075,7,6),s,[0,-.05,.27]).a(B(.13,.07,.15),s2,[0,-.01,.62]);for(let i=-1;i<2;i++)arm.a(B(.03,.03,.12),s2,[i*.045,-.02,.74],[.3,i*.12,0]).a(K(.014,.06,4),0x2a2420,[i*.05,-.045,.82],[H+.4,0,0]);arm.a(B(.03,.03,.09),s2,[.075,-.01,.64],[0,.6,0])}
  skin.a(C(.09,.11,.16,8),s2,[0,1.55,.03]).a(B(.16,.13,.02),0x8a2a2a,[-.12,1.08,.2],[.1,0,.2]);for(let i=0;i<3;i++)skin.a(B(.14,.02,.03),0xd8ceb0,[-.12,1.04+i*.04,.205],[.1,0,.2]);
  head.a(SP(.2,12,10),s,[0,.05,.02],[0,0,0],[.92,1.08,.98]).a(B(.22,.09,.16),s2,[0,-.12,.09],[.25,0,.05]).a(B(.17,.04,.03),0x2a0f10,[0,-.055,.2]).a(K(.035,.09,4),s2,[0,.02,.22],[H,0,0]).a(B(.26,.045,.06),s2,[0,.115,.175],[0,0,.08]);
  for(let i=0;i<5;i++)head.a(B(.025,.035,.02),0xe8dfc0,[(i-2)*.034,-.045-(i%2)*.03,.212]);for(const q of[-1,1]){head.a(SP(.045,6,5),s2,[q*.19,.03,0]);head.a(SP(.05,7,6),0x1c1416,[q*.075,.06,.175]);ey.a(SP(.03,7,6),0xffffff,[q*.075,.06,.212])}
  if(!t.plate&&type!=='boss'){head.a(new THREE.SphereGeometry(.21,10,6,0,6.283,0,1.25),type==='run'?b:0x2a2422,[0,.07,-.01],[-.25,0,0]);if(type==='run')head.a(T(.16,.05,6,12),b2,[0,-.12,-.02],[H,0,0])}
  leg.a(CP(.105,.3),type==='walk'?0x3a4660:b2,[0,-.24,0]).a(CP(.088,.26),type==='walk'?0x33405a:b2,[0,-.58,.01]).a(B(.17,.13,.3),0x241d1b,[0,-.81,.06]).a(B(.1,.1,.02),s,[.02,-.42,.1]);
  if(type==='walk')body.a(B(.09,.3,.02),0xa8322e,[0,1.32,.225],[.15,0,.1]);
  if(t.plate){body.a(B(.62,.46,.44),0x8d99aa,[0,1.3,.02],[.1,0,0]).a(B(.4,.3,.05),0x5d6878,[0,1.3,.26],[.1,0,0]);for(const q of[-1,1])body.a(new THREE.SphereGeometry(.2,9,5,0,6.283,0,H),0x8d99aa,[q*.38,1.45,0],[0,0,-q*.3]);head.a(new THREE.SphereGeometry(.245,12,7,0,6.283,0,1.7),0x7d899a,[0,.07,0]).a(B(.4,.05,.12),0x5d6878,[0,.1,.18]);leg.a(B(.2,.3,.08),0x8d99aa,[0,-.55,.1])}
  if(big){body.a(SP(.33,10,8),b,[0,1.1,.07],[0,0,0],[1.1,.95,.9]);for(const q of[-1,1]){body.a(D(.25),b2,[q*.42,1.52,0]);for(let i=0;i<3;i++)body.a(K(.05,.22,5),0xd8c8a0,[q*(.36+i*.08),1.72-i*.05,0],[0,0,-q*(.2+i*.3)]);if(q<0)arm.a(CP(.1,.3),s,[0,-.03,.38],[H,0,0]).a(D(.15),s2,[0,-.02,.68])}body.a(T(.3,.035,5,14),0x9aa0a8,[0,1.3,.06],[1.9,0,0])}
  if(type==='boss'){for(const q of[-1,1])head.a(K(.07,.4,7),0xe8d8b0,[q*.17,.28,0],[0,0,-q*.6]).a(K(.045,.22,6),0xe8d8b0,[q*.27,.43,0],[0,0,q*.35]);head.a(C(.17,.2,.12,8,1,true),0xffc84a,[0,.21,0]);for(let i=0;i<6;i++)head.a(K(.04,.12,4),0xffc84a,[Math.cos(i*1.047)*.18,.32,Math.sin(i*1.047)*.18]);body.a(B(.75,1,.05),0x6a1030,[0,.98,-.3],[.12,0,0])}
  if(type==='bomber'){for(let i=0;i<6;i++){const a=(i-2.5)*.42;body.a(C(.05,.05,.3,7),0xd8281e,[Math.sin(a)*.3,1.15,Math.cos(a)*.21+.03]).a(C(.01,.01,.1,4),0xffe08a,[Math.sin(a)*.3,1.34,Math.cos(a)*.21+.03])}body.a(SP(.22,10,8),0x26282e,[0,1.3,-.3]).a(C(.05,.05,.1,6),0x8a8a8a,[0,1.54,-.3])}
  if(type==='flyer'){for(const q of[-1,1]){body.a(B(.9,.03,.5),0x5a2a4a,[q*.75,1.5,-.2],[.2,0,q*.35]).a(B(.7,.03,.34),0x7a3a5a,[q*1.4,1.7,-.25],[.2,0,-q*.2]).a(C(.03,.05,1.2,5),0x2a1a24,[q*.8,1.56,0],[0,0,H+q*.35]);head.a(K(.05,.24,5),0x2a1a24,[q*.13,.27,0],[0,0,-q*.3])}}
  if(type==='spit'){body.a(SP(.36,12,9),0x7ac83a,[0,1.05,.14],[0,0,0],[1,1,.9]);for(let i=0;i<7;i++)body.a(SP(.08,7,6),0xc8ff5a,[Math.sin(i*2.1)*.27,1+Math.cos(i*1.7)*.2,.4]);head.a(SP(.13,8,6),0xc8ff5a,[0,-.1,.16])}
  if(type==='ram'){body.a(C(.24,.24,2.1,10),0x7a5434,[0,1.25,.75],[H,0,0]).a(K(.3,.5,8),0xb8c0cc,[0,1.25,2.02],[H,0,0]);for(const z of[.1,.8,1.5])body.a(T(.25,.04,6,14),0x5d6878,[0,1.25,z]);head.a(new THREE.SphereGeometry(.25,12,7,0,6.283,0,1.7),0x5d6878,[0,.07,0]);for(const q of[-1,1])head.a(K(.06,.34,6),0xe8d8b0,[q*.27,.16,0],[0,0,-q*1.2])}
  if(type==='shaman'){head.a(K(.24,.5,8),0x4a2a6a,[0,.34,-.03],[-.2,0,0]).a(T(.2,.035,5,14),0xb47cff,[0,.14,0],[H,0,0]);body.a(K(.42,.8,10),b2,[0,.62,0],[0,0,0],[1,1,.8]);skin.a(C(.03,.03,1.7,6),0x6a4a2a,[.4,1.2,.72]);ey.a(O(.13),0xffffff,[.4,.4,.65])}
  if(type==='shield'){const S0=[];for(let i=-3;i<4;i++){const a=i*.2;body.a(B(.2,1.42-Math.abs(i)*.07,.07),i%2?0x3a3f4a:0x4c525f,[Math.sin(a)*.95,1.02,.72-(1-Math.cos(a))*.95],[0,a,0])}for(const y of[.45,1.02,1.6])for(let i=-3;i<4;i++){const a=i*.2;body.a(B(.21,.07,.1),0x9a7a3a,[Math.sin(a)*.95,y,.73-(1-Math.cos(a))*.95],[0,a,0])}body.a(SP(.17,12,9),0xb8904a,[0,1.05,.78],[0,0,0],[1,1,.6]).a(K(.09,.34,8),0xd0d6e0,[0,1.05,1.0],[H,0,0]);for(const q of[-1,1]){body.a(SP(.055,8,6),0x140808,[q*.09,1.32,.79]);for(let i=0;i<3;i++)body.a(K(.05,.26,5),0xd0d6e0,[q*(.12+i*.2),1.8-i*.05,.72-i*.05])}head.a(K(.08,.3,6),0x8d99aa,[0,.34,0])}
  return zc[type]={body:body.geo(),skin:skin.geo(),head:head.geo(),leg:leg.geo(),arm:arm.geo(),eyes:ey.geo()}}
const twins=new Map();export const lowOf=g=>twins.get(g);
function twin(type,t,q){if(twins.has(q.body))return;delete zc[type];LQ=true;const l=zGeo(type,t);LQ=false;zc[type]=q;for(const k in q)twins.set(q[k],l[k])}
export function zombieModel(type,t,bighead){const q=zGeo(type,t),g0=twin(type,t,q),g=new THREE.Group(),rig=new THREE.Group();g.add(rig);const gold=type==='gold';
  const own=[M(0xffffff,{vertexColors:true,map:gold?metalTex:skinTex,normalMap:gold?metalN:skinN,roughness:gold?.25:.72,metalness:gold?.8:0}),M(0xffffff,{vertexColors:true,map:t.plate||gold?metalTex:weaveTex,normalMap:t.plate||gold?metalN:weaveN,roughness:gold||t.plate?.35:.95,metalness:gold?.8:t.plate?.55:0})];
  mesh(q.body,own[1],0,0,0,rig);mesh(q.skin,own[0],0,0,0,rig);const head=mesh(q.head,own[0],0,1.73,.07,rig);mesh(q.eyes,type==='ghost'?eyesC:type==='boss'||type==='shaman'?eyesB:eyes,0,0,0,head);if(bighead)head.scale.setScalar(1.9);
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.14,.88,0);rig.add(l);mesh(q.leg,own[1],0,0,0,l);return l}),arms=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*(type==='boss'||type==='brute'||type==='ram'?.41:.37),1.42,.04);rig.add(l);mesh(q.arm,own[0],0,0,0,l);return l});
  if(type==='skel'){own[0].map=noiseTex;own[0].normalMap=gritN;own[0].roughness=.8}
  if(type==='hound'){head.position.set(0,1.02,.84);legs.forEach((l,i)=>l.position.set(i?.15:-.15,.66,-.42));arms.forEach((l,i)=>{l.position.set(i?.17:-.17,.68,.34);l.children[0].material=own[1]})}
  if(type==='ghost'){for(const m of own){m.transparent=true;m.opacity=.62;m.roughness=.4}rig.position.y=.3}
  if(type==='blob'||type==='blobs')for(const m of own){m.map=null;m.roughness=.08;m.normalMap=skinN;m.normalScale.setScalar(.28);m.envMapIntensity=1.3;m.transparent=true;m.opacity=.88;m.color.set(0xb8c8a0)}
  return{g,rig,head,legs,arms,own}}

// ---- what years do to a wall: uneven tone, streaks of rain, dirt at the foot, moss where water stays
const AGE='varying vec4 vAg;float agh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float agn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(agh(i),agh(i+vec3(1,0,0)),f.x),mix(agh(i+vec3(0,1,0)),agh(i+vec3(1,1,0)),f.x),f.y),mix(mix(agh(i+vec3(0,0,1)),agh(i+vec3(1,0,1)),f.x),mix(agh(i+vec3(0,1,1)),agh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
export function aged(m,moss=0,dirt=.5,base=1){const prev=m.onBeforeCompile,key=m.customProgramCacheKey(),had=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile');m.onBeforeCompile=(s,r)=>{if(had)prev.call(m,s,r);s.vertexShader='varying vec4 vAg;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 ag=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nag=instanceMatrix*ag;\n#endif\nvAg=vec4((modelMatrix*ag).xyz,ag.y);}');
  s.fragmentShader=AGE+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 q=vAg.xyz;vec3 gn=inverseTransformDirection(normalize(vNormal),viewMatrix);
#if ${PLAIN}
float a=agn(q*.45),b=a,st=0.;
#else
float a=agn(q*.45),b=agn(q*1.9),st=agn(vec3(q.x*2.6,q.y*.22,q.z*2.6));
#endif
diffuseColor.rgb*=.74+.38*a+.16*b;diffuseColor.rgb*=1.-.34*smoothstep(.55,.85,st)*(1.-abs(gn.y));
diffuseColor.rgb*=1.-${dirt.toFixed(2)}*smoothstep(${base.toFixed(2)},0.,vAg.w+.5*b-.2);${moss?`float ms=smoothstep(.35,.95,gn.y*.55+a*.5+b*.35)*${moss.toFixed(2)}+smoothstep(.8,0.,vAg.w)*smoothstep(.4,.7,b)*${(moss*.6).toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.105,.03)*(.6+.9*b),clamp(ms,0.,.85));`:''}}`);if(!had)fine(s,m)};m.customProgramCacheKey=()=>'aged'+moss+dirt+base+(had?key:fineKey(m));return m}
// ===== the base: headquarters, walls, gates and corner towers, four levels each
const soft=(c,n,k,R0,R1,col,a)=>{for(let i=0;i<k;i++){const x=rnd()*n,y=rnd()*n,R=R0+rnd()*R1;wrapDraw(x,y,R,n,(X,Y)=>{const q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,`rgba(${col},${a*(.4+rnd()*.6)})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(X-R,Y-R,R*2,R*2)})}};
const brickTex=tx('brick',1),brickB=tx('brick_n'),plateTex=tx('plate',1),plateB=tx('plate_n'),plateR=tx('plate_r'),woodTex=tx('wood',1),woodB=tx('wood_n');
// texture coordinates from position, so that merged pieces are covered evenly
function planar(g,k=.5){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){if(g.cy&&g.cy[i*2]===g.cy[i*2]){u.setXY(i,g.cy[i*2]*k,g.cy[i*2+1]*k);continue}const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));Y>X&&Y>Z?u.setXY(i,p.getX(i)*k,p.getZ(i)*k):X>Z?u.setXY(i,p.getZ(i)*k,p.getY(i)*k):u.setXY(i,p.getX(i)*k,p.getY(i)*k)}return g}
const partMat=[M(0xffffff,{vertexColors:true,map:woodTex,normalMap:woodB,roughness:.95}),M(0xffffff,{vertexColors:true,map:brickTex,normalMap:brickB,roughness:.9}),M(0xffffff,{vertexColors:true,map:plateTex,normalMap:plateB,roughnessMap:plateR,roughness:0.95,metalness:.55,envMapIntensity:.6}),M(0xffffff,{vertexColors:true,map:plateTex,normalMap:plateB,roughnessMap:plateR,roughness:0.92,metalness:.68,envMapIntensity:.75})];
const cyan=M(0x35d8ff,{emissive:0x22c4ff,emissiveIntensity:1.3});
const pcache={},STAIR=-2.2;
export const MOUNT=2.975,WALLK=.862,WY=1.6;
// cloth flags on the gates move by themselves
const flagT={value:0},flagTex=tx('flag',1),flagN=tx('flag_n'),dropTex=tx('drop',1),dropN=tx('drop_n');
// cloth that the wind moves: folds bend the light too
export function clothMat(drop,wrap){const m=M(0xffffff,{map:drop?dropTex:flagTex,normalMap:drop?dropN:flagN,side:THREE.DoubleSide,roughness:.9,alphaTest:.5,envMapIntensity:.25});if(wrap)wrap(m);const prev=m.onBeforeCompile,had=!!wrap;m.onBeforeCompile=(s,r)=>{if(had)prev.call(m,s,r);s.uniforms.ft=flagT;s.vertexShader=`uniform float ft;
float fzF(vec2 u,float t){${drop?'float k=1.-u.y;return k*(.075*sin(k*4.-t*1.9+u.x*2.)+.03*sin(k*9.-t*3.1-u.x*4.))+.030*sin(u.x*15.+k*1.5)*(.55+k*.6);':'float k=u.x;return k*(.15*sin(k*6.3-t*5.+u.y*1.3)+.055*sin(k*12.5-t*8.3-u.y*2.6))+.035*k*sin(u.y*8.+k*3.);'}}
`+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
float fT=ft+modelMatrix[3].x*1.7+modelMatrix[3].z*2.3;{float h0=fzF(uv,fT);objectNormal=normalize(vec3(-(fzF(uv+vec2(.03,0.),fT)-h0)/(.03*${drop?'.85':'1.2'}),-(fzF(uv+vec2(0.,.03),fT)-h0)/(.03*${drop?'1.7':'.8'}),1.));}`).replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.z+=fzF(uv,fT);${drop?'':'transformed.y-=uv.x*uv.x*.13+sin(uv.x*5.-fT*4.)*.03*uv.x;transformed.x-=uv.x*.05;'}`)};m.customProgramCacheKey=()=>'cloth'+(drop?1:0)+(had?1:0);return m}
const flagM=clothMat(false);const flagG=new THREE.PlaneGeometry(1.2,.8,18,5);flagG.translate(.62,0,0);
// the palace: ground floor R1, second floor R2, a balcony around it at height Y, a curved flight of steps from angle A0 to A1
export const HQ={R1:3.1,R2:2.4,RB:4.35,Y:3,A0:.8,A1:2.62,COL:[-.42,.42,-1.15,-1.9,3.55,2.95]};
const t3=lv=>[0,2.2,3.6,5][Math.min(3,Math.max(0,lv-4))],HQTOP=lv=>lv>4?6.6+t3(lv)+3.5+Math.min(3,lv-4)*.8:lv===1?8.6:9.7;export {HQTOP};
// round things: the picture goes around instead of being pressed through
function cylUV(g,R=1.45,k=.5){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,W=Math.PI*2;for(let i=0;i<p.count;i+=3){let a0=0;for(let j=i;j<i+3;j++){if(Math.abs(n.getY(j))>.75){u.setXY(j,p.getX(j)*k,p.getZ(j)*k);continue}let a=Math.atan2(p.getX(j),p.getZ(j));if(j===i)a0=a;else a-=Math.round((a-a0)/W)*W;u.setXY(j,a*R*k,p.getY(j)*k)}}return g}
function partGeo(type,lv,big){if(type==='corner')lv=Math.min(4,lv);const key=type+lv+(big?'b':'');if(pcache[key])return pcache[key];const a=new Kit(),g=new Kit(),d=new Kit(),W=0xffffff,li=Math.min(4,lv)-1,c=[0x9a7048,0x9aa0a8,0x7f8da2,0x6c7ea0][li],c2=[0x6e4c30,0x767c86,0x56647a,0x465470][li],c3=[0xb88a5a,0xb8bec8,0xa4b2c8,0x9ab0d8][li];
  if(type==='wall'){if(lv===1){for(let i=0;i<14;i++){const x=-3.2+i*.49,h=1.75+((i*7)%4)*.09;a.a(C(.23,.25,h,7),i%3?c:c3,[x,h/2,.05]).a(K(.23,.4,7),c3,[x,h+.2,.05])}for(const y of[.6,1.4])a.a(B(6.9,.16,.14),c2,[0,y,-.24])}
    else{a.a(B(6.9,1.75,1.05),c,[0,.875,0]).a(B(7,.3,1.3),c2,[0,.15,0]).a(B(7,.16,1.25),c2,[0,1.75,0]);for(let i=0;i<7;i++)a.a(B(.55,.5,.34),i%2?c:c3,[-3.1+i*1.033,2.05,.44]);
      if(lv>2){for(let i=0;i<6;i++)a.a(B(.22,1.6,.18),c2,[-3+i*1.2,.85,.6]);for(let i=0;i<9;i++)a.a(K(.11,.7,6),0xd0d8e4,[-3.1+i*.78,.95,.85],[H,0,0])}if(lv>3){g.a(B(6.8,.07,.05),W,[0,1.45,.55]).a(B(6.8,.07,.05),W,[0,.45,.55]);for(let i=0;i<4;i++)g.a(O(.14),W,[-2.6+i*1.73,2.5,.44])}}
    a.a(B(6.8,.14,1.6),c2,[0,1.43,-1.25]);for(let i=0;i<4;i++)a.a(B(.16,1.4,.16),c2,[-3.1+i*2.07,.7,-1.95]);for(let i=0;i<3;i++){const x=-2.065+i*2.07;for(const q of[-1,1])a.a(B(.09,1.35,.09),c2,[x+q*.42,.93,-1.95],[0,0,q*.88])}a.a(B(6.8,.12,.1),c3,[0,1.36,-2.06]);
    for(let i=0;i<9;i++)a.a(B(.7,.03,1.56),i%2?c:c3,[-3.02+i*.755,1.505,-1.25]);
    // five steps down to the yard, two beams under them and a handrail
    if(big)for(let i=0;i<9;i++){const h=1.5-(i+1)*.15,z=-2.2-i*.29;a.a(B(1.24,.05,.34),i%2?c:c3,[STAIR,h,z]).a(B(1.1,.11,.05),c2,[STAIR,h-.08,z-.12])}else for(let i=0;i<5;i++){const h=1.5-(i+1)*.25,z=-2.2-i*.3;a.a(B(1.24,.07,.36),i%2?c:c3,[STAIR,h,z]).a(B(1.1,.2,.05),c2,[STAIR,h-.12,z-.13])}
    if(big)for(const q of[-1,1]){a.a(B(.1,.24,3.05),c2,[STAIR+q*.6,.7,-3.36],[-.52,0,0]).a(B(.09,.8,.09),c2,[STAIR+q*.64,1.86,-2.02]).a(B(.09,.62,.09),c2,[STAIR+q*.64,.5,-4.75]).a(B(.08,.06,3.05),c3,[STAIR+q*.64,1.5,-3.36],[-.52,0,0])}else for(const q of[-1,1]){a.a(B(.1,.24,2.1),c2,[STAIR+q*.6,.68,-2.86],[-.695,0,0]).a(B(.09,.95,.09),c2,[STAIR+q*.64,1.93,-2.02]).a(B(.09,.95,.09),c2,[STAIR+q*.64,.72,-3.42]).a(B(.08,.08,1.86),c3,[STAIR+q*.64,1.78,-2.72],[-.71,0,0])}
    a.a(C(1.05,1.15,.22,8),c3,[0,1.92,-.05])}
  if(type==='gate'){for(const q of[-1,1]){a.a(B(.8,3.3,1.3),c,[q*2.15,1.65,0]).a(B(1,.3,1.5),c2,[q*2.15,.15,0]).a(B(1,.25,1.5),c3,[q*2.15,3.35,0]).a(K(.6,.8,lv===1?7:4),c2,[q*2.15,3.85,0],[0,H/2,0]);if(lv>2)for(let i=0;i<3;i++)a.a(K(.1,.5,6),0xd0d8e4,[q*2.15,.8+i*.7,.85],[H,0,0]);g.a(B(.24,.5,.05),W,[q*2.15,2.4,.68])}
    a.a(B(3.6,.5,.9),c2,[0,3.15,0]).a(B(3.6,.14,1),c3,[0,3.45,0]);if(lv>3)g.a(B(3.4,.08,.06),W,[0,3.15,.48]);
    const wc=lv===2?0x8a6448:c,wd=lv===2?0x4c5058:c2;if(lv===1)for(let i=0;i<8;i++)d.a(B(.42,2.75,.16),i%2?c:c3,[-1.5+i*.43,1.4,0]);else{d.a(B(3.5,2.75,.24),wc,[0,1.4,0]);for(let i=0;i<5;i++)d.a(B(.12,2.7,.34),wd,[-1.5+i*.75,1.4,0])}for(const y of[.6,1.5,2.4])d.a(B(3.5,.15,.32),wd,[0,y,0]);if(lv>2)for(let i=0;i<8;i++)d.a(K(.09,.45,5),0xd0d8e4,[-1.4+(i%4)*.93,i<4?1:2,.35],[H,0,0]);d.a(T(.22,.05,6,14),c3,[0,1.5,.22])}
  if(type==='corner'){const at=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r],P2=Math.PI*2;
    if(lv===1){for(let i=0;i<20;i++){const t=i/20*P2,q=2.72+((i*7)%4)*.05;a.a(C(.215,.24,q,7),i%3?c:c3,at(t,1.26,q/2))}for(const y of[.55,1.65,2.5])a.a(C(1.52,1.54,.15,20),c2,[0,y,0]);for(let i=0;i<8;i++){const t=(i+.5)/8*P2;a.a(B(.14,.95,.14),c2,at(t,1.56,2.48),[-.5,t,0])}
      a.a(C(1.72,1.66,.16,20),c2,[0,2.94,0]).a(C(1.6,1.6,.1,20),c3,[0,3.05,0]);for(let i=0;i<16;i++){const t=i/16*P2;if(i%2)a.a(C(.13,.14,.62,6),c,at(t,1.56,3.3)).a(K(.13,.26,6),c3,at(t,1.56,3.74));else a.a(B(.62,.1,.09),c2,at(t,1.6,3.34),[0,t,0])}}
    else{a.a(C(1.34,1.5,2.35,24),c,[0,1.45,0]).a(C(1.52,1.86,.55,24),c2,[0,.27,0]).a(C(1.56,1.56,.12,24),c3,[0,.6,0]).a(C(1.5,1.5,.14,24),c3,[0,2.1,0]).a(C(1.74,1.4,.42,24),c2,[0,2.78,0]).a(C(1.76,1.76,.16,24),c3,[0,3.05,0]);
      for(let i=0;i<12;i++){const t=i/12*P2;a.a(B(.2,.4,.34),c2,at(t,1.56,2.52),[.35,t,0]);a.a(B(.5,.5,.28),i%2?c:c3,at(t,1.61,3.36),[0,t,0]);if(lv<4)a.a(B(.56,.08,.34),c2,at(t,1.61,3.64),[0,t,0])}
      for(let i=0;i<4;i++){const t=i*H;a.a(B(.36,.95,.14),c2,at(t,1.42,1.45),[0,t,0]).a(B(.12,.7,.04),0x0a0a0e,at(t,1.5,1.45),[0,t,0]);if(lv<3)g.a(B(.05,.5,.02),W,at(t,1.525,1.45),[0,t,0])}
      if(lv>2){for(let i=0;i<8;i++){const t=(i+.5)/8*P2;a.a(B(.2,2.1,.16),c2,at(t,1.46,1.45),[-.05,t,0]);for(const y of[.95,1.75])a.a(K(.1,.6,6),0xd0d8e4,at(t,1.78,y),[H,0,-t]);a.a(K(.085,.5,6),0xd0d8e4,at(t,1.72,3.78))}for(const y of[1.0,1.85])a.a(T(1.49,.05,6,28),c3,[0,y,0],[H,0,0])}
      if(lv>3){g.a(T(1.53,.045,6,36),W,[0,1.42,0],[H,0,0]).a(T(1.79,.04,6,36),W,[0,2.98,0],[H,0,0]);for(let i=0;i<4;i++){const t=i*H;g.a(B(.09,.68,.05),W,at(t,1.51,1.45),[0,t,0]);g.a(O(.15),W,at(t+H/2,1.61,3.95),[0,t,0],[.8,1.7,.8])}}}}
  if(type==='hq'){const T0=Math.max(0,lv-4),dkm=T0>0,A=dkm?0x4c515f:c,E=dkm?0x868ea2:c3,F=dkm?0x343843:c2,GD=0xc8963c,{R1,R2,RB,Y,A0,A1,COL}=HQ,P2=Math.PI*2,at=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];
    const bar=(p,r,wd,h,col)=>{const x=r[0]-p[0],y=r[1]-p[1],z=r[2]-p[2],l=Math.hypot(x,y,z),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(x/l,y/l,z/l)));a.a(B(wd,h,l*1.03),col,[(p[0]+r[0])/2,(p[1]+r[1])/2,(p[2]+r[2])/2],[e.x,e.y,e.z])};
    // ground floor
    a.a(C(R1+.22,R1+.4,.5,24),F,[0,.25,0]).a(C(R1,R1+.08,Y-.3,24),A,[0,.4+(Y-.3)/2,0]).a(C(R1+.12,R1+.12,.16,24),E,[0,1.95,0]);
    for(let i=0;i<14;i++){const t=.72+i*.38;if(t>P2-.7)break;a.a(B(.3,Y-.3,.26),F,at(t,R1+.03,Y/2),[0,t,0]);if(i%2){const u=t+.19;if(u<P2-.75&&(u<A0-.1||u>A1+.1)){a.a(B(.62,1.1,.12),F,at(u,R1+.02,1.35),[0,u,0]).a(K(.42,.5,4),F,at(u,R1+.02,2.1),[0,u+H/2,0],[1,1,.3]);g.a(B(.36,.86,.1),W,at(u,R1+.06,1.32),[0,u,0])}}}
    // the great gate with a porch
    for(const s of[-1,1]){a.a(C(.2,.25,2.5,10),E,[s*1.08,1.35,R1+.22]).a(B(.56,.3,.56),F,[s*1.08,.15,R1+.22]).a(C(.33,.2,.26,10),E,[s*1.08,2.62,R1+.22]).a(K(.09,.5,6),GD,[s*1.08,3.05,R1+.42]);g.a(B(.14,.24,.14),W,[s*1.08,1.9,R1+.52]);a.a(B(.2,.05,.2),GD,[s*1.08,2.05,R1+.52]).a(B(.2,.05,.2),GD,[s*1.08,1.75,R1+.52]).a(B(.05,.05,.3),F,[s*1.08,2.1,R1+.38])}
    for(let i=0;i<8;i++){const f=u=>[-Math.cos(u)*.92,1.75+Math.sin(u)*.85,R1+.14];bar(f(i/8*Math.PI),f((i+1)/8*Math.PI),.34,.26,E)}
    a.a(B(1.75,2.1,.2),0x07070a,[0,1.2,R1-.1]).a(new THREE.CylinderGeometry(.86,.86,.2,16,1,false,-H,Math.PI),0x07070a,[0,1.76,R1-.1],[H,0,0]);
    a.a(B(2.6,.12,1),E,[0,.06,R1+.75]).a(B(2.2,.12,.7),F,[0,.18,R1+.55]).a(O(.2),GD,[0,2.62,R1+.36],[0,0,0],[1,1.4,.5]);
    // balcony of the second floor
    const n=26,span=P2-(A1-A0),ds=span/n;for(let i=0;i<n;i++){const t=A1+(i+.5)*ds,l=RB*ds*1.06;a.a(B(l,.2,RB-R2+.15),i%2?E:A,at(t,(RB+R2)/2,Y-.1),[0,t,0]).a(B(l,.34,.14),F,at(t,RB+.03,Y-.14),[0,t,0]).a(B(l,.05,.17),GD,at(t,RB+.04,Y+.04),[0,t,0]).a(B(l,.1,.18),E,at(t,RB-.06,Y+.86),[0,t,0]);
      for(const k of[-.25,.25])a.a(C(.035,.035,.72,6),E,at(t+k*ds,RB-.06,Y+.44)).a(SP(.07,7,5),E,at(t+k*ds,RB-.06,Y+.36),[0,0,0],[1,1.5,1]);
      if(i%2===0)a.a(B(.14,.62,.16),F,at(t,R1+.3,Y-.44),[0,t,0]).a(B(.14,.16,1.1),F,at(t,R1+.62,Y-.36),[-.5,t,0]);
      if(i%4===0||i===n-1){a.a(B(.26,1.12,.26),F,at(t,RB-.06,Y+.5),[0,t,0]).a(B(.34,.1,.34),E,at(t,RB-.06,Y+1.08),[0,t,0]).a(K(.1,dkm?.8+T0*.12:.42,4),E,at(t,RB-.06,Y+(dkm?1.55:1.32)))}}
    for(const t of COL)a.a(C(.17,.21,Y-.5,10),E,at(t,RB-.2,Y/2-.1)).a(B(.5,.24,.5),F,at(t,RB-.2,.12),[0,t,0]).a(C(.32,.17,.3,10),E,at(t,RB-.2,Y-.38));
    // the end of the balcony over the foot of the stairs is closed
    for(const y of[.4,.86])a.a(B(.1,.1,RB-R2-.3),E,at(A0-.02,(RB+R2)/2+.1,Y+y),[0,A0-.02,0]);for(let i=0;i<4;i++)a.a(C(.035,.035,.8,6),E,at(A0-.02,R2+.55+i*.42,Y+.44));
    // curved stairs
    const m=18,da=(A1-A0)/m,mid=(R1+RB)/2+.02,wd=RB-R1-.02;for(let i=0;i<m;i++){const t=A0+(i+.5)*da,h=Y*(i+1)/m-.02,l=RB*da*1.05;a.a(B(l,Math.max(.1,h-.1),wd-.1),F,at(t,mid,(h-.1)/2),[0,t,0]).a(B(l,.12,wd+.06),i%2?E:A,at(t,mid,h-.06),[0,t,0]);
      a.a(C(.035,.04,.82,6),E,at(t,RB-.07,h+.4));if(i%4===0)a.a(B(.2,1,.2),F,at(t,RB-.07,h+.45),[0,t,0]).a(SP(.11,8,6),GD,at(t,RB-.07,h+1.02));if(i<m-1)bar(at(t,RB-.07,h+.84),at(t+da,RB-.07,h+.84+Y/m),.13,.1,E)}
    for(const r of[R1+.16,RB-.05]){a.a(B(.34,1.3,.34),F,at(A0-.1,r,.65),[0,A0,0]).a(B(.44,.1,.44),E,at(A0-.1,r,1.32),[0,A0,0]);g.a(O(.16),W,at(A0-.1,r,1.58))}
    // second floor with its own door to the balcony
    const H2=dkm?3.3:2.6,y2=Y+H2;a.a(C(R2-.12,R2,H2,20),A,[0,Y+H2/2,0]).a(C(R2+.1,R2+.1,.3,20),F,[0,Y+.15,0]).a(C(R2+.34,R2-.08,.42,20),E,[0,y2,0]).a(C(R2+.3,R2+.3,.1,20),GD,[0,y2+.24,0]);
    for(let i=1;i<9;i++){const t=i*P2/9;a.a(B(.24,H2,.22),F,at(t-.35,R2,Y+H2/2),[0,t-.35,0]);a.a(B(.72,1.7,.12),F,at(t,R2-.02,Y+1.5),[0,t,0]).a(K(.48,.66,4),F,at(t,R2-.02,Y+2.6),[0,t+H/2,0],[1,1,.3]);g.a(B(.4,1.35,.1),W,at(t,R2+.02,Y+1.42),[0,t,0]).a(K(.27,.42,4),W,at(t,R2+.03,Y+2.28),[0,t+H/2,0],[1,1,.2])}
    for(const s of[-1,1])a.a(C(.12,.15,2.1,8),E,[s*.78,Y+1.05,R2+.12]).a(C(.2,.12,.18,8),E,[s*.78,Y+2.15,R2+.12]);for(let i=0;i<7;i++){const f=u=>[-Math.cos(u)*.7,Y+1.62+Math.sin(u)*.72,R2+.08];bar(f(i/7*Math.PI),f((i+1)/7*Math.PI),.22,.2,E)}a.a(B(1.24,2.1,.16),0x07070a,[0,Y+1.05,R2-.06]).a(new THREE.CylinderGeometry(.62,.62,.16,14,1,false,-H,Math.PI),0x07070a,[0,Y+1.62,R2-.06],[H,0,0]).a(K(.5,.7,4),E,[0,Y+2.75,R2+.06],[0,H/2,0],[1,1,.3]);
    for(let i=0;i<12;i++){const t=(i+.5)*P2/12;a.a(B(.52,.5,.26),i%2?E:A,at(t,R2+.14,y2+.5),[0,t,0]);if(dkm)a.a(K(.13,.8,4),E,at(t,R2+.14,y2+1.1))}
    if(!dkm){if(lv===1){a.a(K(R2+.35,2.3,18),0x4a2c1c,[0,y2+1.35,0]).a(C(.05,.07,1.7,6),F,[0,y2+3,0])}
      else{a.a(C(1.5,1.7,1.5,14),A,[0,y2+.75,0]).a(C(1.75,1.5,.3,14),E,[0,y2+1.55,0]).a(K(1.8,1.9,14),0x2a3a4e,[0,y2+2.6,0]).a(C(.05,.07,1.3,6),F,[0,y2+4,0]);for(let i=0;i<6;i++)g.a(B(.3,.7,.1),W,at(i*P2/6,1.62,y2+.8),[0,i*P2/6,0])}
      if(lv>2)for(const t of[1.05,-1.05,2.35,-2.35]){const X=at(t,R2-.05,0);a.a(C(.4,.46,H2+1.5,9),E,[X[0],Y+(H2+1.5)/2,X[2]]).a(C(.54,.4,.24,9),F,[X[0],y2+1.55,X[2]]).a(K(.56,1.2,9),0x2a3a4e,[X[0],y2+2.25,X[2]]);g.a(B(.14,.5,.06),W,at(t,R2+.4,y2+.7),[0,t,0])}
      g.a(SP(.15,10,8),W,[0,HQTOP(lv)-.05,0]);if(lv>3)g.a(T(R2+.4,.05,6,44),W,[0,y2+.12,0],[H,0,0]).a(T(1.85,.04,6,34),W,[0,y2+1.72,0],[H,0,0])}
    else{const h3=t3(lv),y3=y2+h3;
      // third tier, spire, crown
      a.a(C(1.5,1.95,h3,12),A,[0,y2+h3/2,0]).a(C(2,1.5,.5,12),E,[0,y3+.1,0]).a(C(1.95,1.95,.08,12),GD,[0,y3+.38,0]).a(K(1.5,3.2+T0*.8,12),F,[0,y3+2+T0*.4,0]);
      for(let i=0;i<8;i++){const t=i*P2/8;a.a(B(.18,h3,.24),F,at(t+.39,1.76,y2+h3/2),[-.09,t+.39,0]).a(K(.15,1.5+T0*.25,4),E,at(t,1.86,y3+1),[Math.cos(t)*.22,0,-Math.sin(t)*.22]);g.a(B(.26,h3*.55,.08),W,at(t,1.72,y2+h3*.5),[-.1,t,0]).a(K(.18,.4,4),W,at(t,1.69,y2+h3*.5+h3*.275+.18),[0,t+H/2,0],[1,1,.2])}
      for(let i=0;i<4;i++){const q=y3+1+i*(1+T0*.2),r=1.42-(q-y3)*1.5/(3.6+T0*.8);if(r>.2)a.a(T(r,.045,5,24),E,[0,q,0],[H,0,0])}
      // corner spires stand on the balcony, arches carry them
      const cs=[1.02,-1.02,2.2,-2.2];cs.forEach((t,i)=>{const h=[4.6,6.6,8.6][T0-1]+(i%2)*.8,X=at(t,R2+.02,0);a.a(C(.4,.5,h,9),A,[X[0],Y+h/2,X[2]]).a(C(.6,.4,.32,9),E,[X[0],Y+h,X[2]]).a(C(.52,.52,.12,9),GD,[X[0],Y+h*.55,X[2]]).a(K(.52,2.2+T0*.5,9),F,[X[0],Y+h+1.25+T0*.25,X[2]]);for(let j=0;j<5;j++)a.a(K(.07,.65,4),E,[X[0]+Math.sin(j*1.257)*.52,Y+h+.4,X[2]+Math.cos(j*1.257)*.52]);g.a(B(.13,.9,.06),W,at(t,R2+.52,Y+h*.75),[0,t,0]).a(SP(.09,8,6),W,[X[0],Y+h+2.4+T0*.5,X[2]]);
        bar(at(t,R2+.2,Y+h*.62),at(t,1.6,y2+h3*.72),.2,.26,F)});
      if(T0>1)for(const t of[.0,1.57,3.14,4.71]){bar(at(t+.45,RB-.1,Y+1.1),at(t+.45,R2+.05,y2-.3),.16,.2,F)}
      if(T0>2)for(let i=0;i<6;i++){const t=i*P2/6+.3;a.a(K(.13,2.8,5),E,at(t,1.1,y3+2.9),[Math.cos(t)*.2,0,-Math.sin(t)*.2])}
      g.a(O(.34+T0*.08),W,[0,HQTOP(lv)-.05,0],[0,0,0],[.8,1.6,.8]).a(T(2.08,.045,6,44),W,[0,y3+.46,0],[H,0,0]).a(T(R2+.4,.035,6,48),W,[0,y2+.14,0],[H,0,0])}}
  const up=g=>{if(big&&g){if(type==='corner')g.scale(1.3,WY,1.3);else g.scale(1,WY,1)}return g};if(type==='wall'){const dbl=g0=>{up(g0);const L=(big?[-3,-1,1,3]:[-1,1]).map(s=>{const q=g0.clone();q.scale(WALLK,1,1);q.translate(s*MOUNT,0,0);return q});return mergeGeometries(L)};const gl=g.geo();return pcache[key]={a:planar(dbl(a.geo())),g:gl&&dbl(gl),d:null}}
  return pcache[key]={a:(type==='corner'?cylUV:planar)(up(a.geo())),g:up(g.geo()),d:d.geo()&&planar(up(d.geo()))}}
const blackMetal=M(0x7c7c88,{vertexColors:true,map:brickTex,normalMap:brickB,roughness:.55,metalness:.15,envMapIntensity:1.1}),leafM=aged(M(0xffffff,{vertexColors:true,map:woodTex,normalMap:woodB,roughness:.85}),0,.3),leafOwn=()=>aged(M(0xffffff,{vertexColors:true,map:woodTex,normalMap:woodB,roughness:.85}),0,.3),leafD=M(0x9a9aa4,{vertexColors:true,map:plateTex,normalMap:plateB,roughnessMap:plateR,roughness:.9,metalness:.7,envMapIntensity:.9}),ember=M(0xff3018,{emissive:0xff2410,emissiveIntensity:2.2});
const poleG=new Kit().a(C(.035,.05,1.9,6),0x4a4038,[0,0,0]).a(SP(.075,8,6),0xe0b050,[0,.96,0]).geo();
const leafC={};function leaf(wd,h,dark,s){const k=[wd,h,dark,s].join();if(leafC[k])return leafC[k];const q=new Kit(),c=dark?0x2c2024:0x5a3a24,e=dark?0x8a8f9c:0x6a6e78;q.a(B(wd,h,.09),c,[s*wd/2,h/2,0]);for(let i=0;i<4;i++)q.a(B(wd*.96,.08,.13),e,[s*wd/2,h*(.12+i*.25),0]).a(D(.045),0xd0a040,[s*wd*.25,h*(.12+i*.25),.07]).a(D(.045),0xd0a040,[s*wd*.75,h*(.12+i*.25),.07]);for(let i=1;i<3;i++)q.a(B(.03,h,.11),0x120c0c,[s*wd*i/3,h/2,0]);q.a(T(.09,.02,6,14),0xd0a040,[s*(wd-.12),h*.48,.09]);return leafC[k]=planar(q.geo())}
const dropM=clothMat(true);const dropG=new THREE.PlaneGeometry(.85,1.7,8,12);dropG.translate(0,-.85,0);
let KEEPER=null;export const setKeeper=f=>{KEEPER=f};export const buildLeaf=(...a)=>leaf(...a);
function palace(g,m,lv,mat,m2){const dark=lv>4,{R1,R2,RB,Y}=HQ,L=[];if(!mat){for(const [wd,h,y,z,up] of[[.78,2.28,.24,R1+.09,0],[.55,1.95,Y+.02,R2+.1,1]])for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*wd,y,z);g.add(p);mesh(leaf(wd,h,dark,-s),m2,0,0,0,p);L.push({p,s,up})}
    const soft=o=>{o.userData.soft=1;o.castShadow=false;return o},gl=basic(dark?0xff6a34:0xffb060,{map:dotTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});soft(mesh(new THREE.PlaneGeometry(2.1,2.9),gl,0,1.2,R1+.02,g));soft(mesh(new THREE.PlaneGeometry(1.5,2.4),gl,0,Y+1,R2+.04,g));if(lv>1)for(const t of lv>4?[-.8,.62,-1.5,-2.3]:[-.8,.62]){const b=soft(mesh(dropG,dropM,Math.sin(t)*(RB+.13),Y-.02,Math.cos(t)*(RB+.13),g));b.rotation.y=t}
    if(lv<5){soft(mesh(flagG,flagM,0,HQTOP(lv)-.75,0,g)).scale.setScalar(1.15)}}return L}
export function buildPart(type,lv,mat,old){if(type==='hq'&&!old)return KEEPER(lv,mat);const big=!old,dark=type==='hq'&&lv>4,q=partGeo(type,Math.min(type==='hq'?7:4,lv),big),g=new THREE.Group(),m=mat||aged((dark?blackMetal:partMat[Math.min(4,lv)-1]).clone(),lv===2&&!dark?.35:0,.45,1.1);mesh(q.a,m,0,0,0,g);if(q.g)mesh(q.g,mat||(dark?ember:cyan),0,0,0,g);/* the doors have a skin of their own: they fade together with the wall they stand in */const m2=mat||type!=='hq'&&!(q.d&&lv===2)?null:type==='hq'&&lv>2&&!dark?leafD.clone():leafOwn(),door=q.d?mesh(q.d,mat||(lv===2?m2:m),0,0,0,g):null;if(type==='gate'&&!mat)for(const w of[-1,1]){mesh(poleG,m,w*2.15,big?7.4:4.75,0,g);const f=mesh(flagG,flagM,w*2.15,big?7.85:5.2,0,g);f.castShadow=false;f.rotation.y=.35}const leaves=type==='hq'?palace(g,m,lv,mat,m2):null;return{g,door,leaves,mat:mat?null:m,mat2:m2}}

// ===== things to put on a road
const trapMat=M(0xffffff,{vertexColors:true,map:noiseTex,normalMap:gritN,roughness:.72,metalness:.25});
// a powder keg of the dark army: a bulging red barrel in iron hoops with a skull and a burning fuse
function kegKit(){const R0=y=>.46+.13*Math.sin(Math.PI*(y-.06)/1.16),k=new Kit().a(new THREE.LatheGeometry(Array.from({length:11},(_,i)=>{const y=.06+i*.116;return new THREE.Vector2(R0(y),y)}),20),0xb02418).a(C(.44,.44,.05,20),0x5a1a12,[0,1.19,0]).a(C(.09,.11,.12,10),0x3a3c44,[0,1.26,0]);for(const y of[.1,.4,.9,1.18])k.a(C(R0(y)+.028,R0(y)+.028,.085,20,),0x3c4048,[0,y,0]);for(let i=0;i<10;i++)for(const y of[.4,.9])k.a(SP(.026,6,5),0x9aa0ac,[Math.sin(i*.628)*(R0(y)+.035),y,Math.cos(i*.628)*(R0(y)+.035)]);
  for(const q of[0,Math.PI]){const s=Math.sin(q),c=Math.cos(q),P=(x,y,z)=>[x*c+z*s,y,z*c-x*s];k.a(SP(.17,12,9),0xe2d8ba,P(0,.71,.535),[0,q,0],[1,.92,.45]).a(B(.18,.1,.08),0xd4c8a6,P(0,.565,.575),[0,q,0]);for(const e of[-1,1])k.a(SP(.048,8,6),0x140606,P(e*.068,.71,.605),[0,q,0],[1,1.1,.6]).a(CP(.028,.42),0xd4c8a6,P(0,.52,.57),[0,q,e*1.0]);for(let i=0;i<3;i++)k.a(B(.012,.08,.01),0x140606,P(-.045+i*.045,.56,.618),[0,q,0])}return k}
const kegG={};export function buildKeg(){kegG.a=kegG.a||cylUV(kegKit().geo(),.55,.8);kegG.b=kegG.b||new Kit().a(SP(.05,8,6),0xffffff,[.05,1.42,0]).a(C(.014,.014,.13,5),0xffffff,[.02,1.35,0],[0,0,-.3]).geo();const g=new THREE.Group();mesh(kegG.a,kegM,0,0,0,g);mesh(kegG.b,kegE,0,0,0,g).castShadow=false;const s=new THREE.Sprite(kegS);s.position.set(.05,1.42,0);s.scale.setScalar(.75);g.add(s);return g}
const kegM=M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,roughness:.85,metalness:.45,envMapIntensity:.7}),kegE=basic(new THREE.Color(3,1.3,.35)),kegS=new THREE.SpriteMaterial({map:dotTex,color:0xff8a30,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending});
const tgeo={};const TG=[
 ()=>{const k=new Kit();for(let i=0;i<6;i++)k.a(C(.12,.15,1.9,6),i%2?0x8a6440:0xa27a50,[-1.75+i*.7,.7,0],[(i%2?1:-1)*.75,0,0]).a(K(.12,.3,6),0xc8a070,[-1.75+i*.7,1.42,(i%2?1:-1)*.72],[(i%2?1:-1)*.75,0,0]);k.a(C(.13,.13,4.1,7),0x6e4c30,[0,.75,0],[0,0,H]).a(B(4,.3,.5),0x8a9098,[0,.15,0]);for(let i=0;i<5;i++)k.a(D(.28),0x7a8088,[-1.6+i*.8,.2,.3],[i,i,0]);return k},
 ()=>kegKit(),
 ()=>{const k=new Kit().a(B(3.8,.12,1.7),0x4a505c,[0,.08,0]);for(let i=0;i<8;i++)for(let j=0;j<3;j++)k.a(K(.09,.55,5),0xd4dce8,[-1.65+i*.47,.4,-.55+j*.55]);return k},
 ()=>{const k=new Kit();for(const [x,z,r] of[[0,0,1],[-1,.2,.75],[1.05,-.15,.8],[.4,.5,.6],[-.5,-.5,.6]])k.a(C(r,r,.04,18),0x141014,[x,.075+r*.01,z]);for(const [x,z] of[[.3,.1],[-.9,.3],[1.2,-.3]])k.a(SP(.14,8,5),0x2c2430,[x,.09,z],[0,0,0],[1,.6,1]);return k},
 ()=>{const k=new Kit().a(C(.42,.5,.16,14),0x4a5a3c,[0,.13,0]).a(C(.2,.24,.12,10),0x2f3a28,[0,.25,0]).a(SP(.07,8,6),0xff4a3a,[0,.34,0]);for(let i=0;i<6;i++)k.a(C(.025,.025,.14,5),0xb8c0a8,[Math.cos(i*1.05)*.33,.27,Math.sin(i*1.05)*.33]);return k},
 // a fence of split logs
 ()=>{const k=new Kit();for(const x of[-1.9,0,1.9])k.a(C(.11,.14,1.75,7),0x5a4028,[x,.75,0],[0,x,x*.02]).a(K(.12,.2,7),0x6a4c30,[x,1.7,0]);for(let i=0;i<3;i++)k.a(C(.07,.085,4,6),i%2?0x7a5a38:0x6a4a2e,[0,.42+i*.42,(i%2?1:-1)*.1],[0,i*.6,H+(i-1)*.02]);for(let i=0;i<9;i++)k.a(B(.24,1.25+.18*((i*7)%4),.05),i%3?0x7c6040:0x684c30,[-1.72+i*.43,.72,.15],[0,0,((i*5)%3-1)*.03]);return k},
 // a low wall of wild stones
 ()=>{const k=new Kit(),c=[0x767c86,0x676d76,0x858a90,0x5c626c];for(let r=0;r<5;r++)for(let i=0;i<8;i++){const w=.56,x=-1.95+i*w+(r%2?.28:0)+.02*((i*7+r*3)%5);if(x>2.05)continue;k.a(D(.36),c[(i*3+r*5)%4],[x,.18+r*.38,((i*5+r*3)%3-1)*.05],[i*1.3,r*1.7,i+r],[.98,.66,1.05-.05*r])}for(let i=0;i<7;i++)k.a(B(.6,.16,.74),c[(i*3)%4],[-1.8+i*.6,2.0,0],[0,((i*7)%5-2)*.05,((i*3)%3-1)*.04]);return k},
 // sharpened stakes that look at the enemy from both sides
 ()=>{const k=new Kit().a(C(.12,.13,4,7),0x5a4028,[0,.5,0],[0,0,H]);for(let i=0;i<11;i++){const a=(i%2?1:-1)*.92,x=-1.8+i*.36;k.a(C(.045,.085,1.9,6),i%3?0x8a6a44:0x765634,[x,.72,Math.sin(a)*.2],[a,0,0]).a(K(.05,.34,6),0xd8c8a0,[x,.72+Math.cos(a)*1.1,Math.sin(a)*1.3],[a,0,0]).a(T(.1,.025,5,10),0x8a8f98,[x,.52,0],[H,0,0])}for(const x of[-1.7,1.7])k.a(C(.08,.1,1,6),0x4a3420,[x,.45,0]);return k}];
export function buildTrap(k,mat){tgeo[k]=tgeo[k]||TG[k]().geo();const g=new THREE.Group();mesh(tgeo[k],mat||trapMat.clone(),0,0,0,g);return g}

export function armyGun(){return new Kit().a(B(.06,.1,.5),0x2a2f38,[0,0,.05]).a(C(.018,.018,.3,7),0x9aa4b4,[0,.015,.43],[H,0,0]).a(C(.028,.028,.1,9,1,true),0x5a6270,[0,.015,.6],[H,0,0]).a(C(.026,.026,.004,9),0x040404,[0,.015,.61],[H,0,0]).a(B(.045,.16,.07),0x1c2028,[0,-.11,.08],[.2,0,0]).a(B(.05,.1,.18),0x3a4250,[0,-.02,-.26]).a(B(.03,.04,.14),0x46d8ff,[0,.07,.06]).geo()}
export const armyGunMat=trapMat;

// ===== first-person weapons with their own textures
const camoTex=sheet(256,(c,n)=>{c.fillStyle='#4a5340';c.fillRect(0,0,n,n);for(const col of['#2c3329','#6d7355','#1c211c','#5a5f48'])for(let i=0;i<16;i++){const x=rnd()*n,y=rnd()*n;c.fillStyle=col;c.beginPath();for(let k=0;k<9;k++){const a=k/9*6.28,r=10+rnd()*24;c.lineTo(x+Math.cos(a)*r*1.5,y+Math.sin(a)*r)}c.fill()}for(let i=0;i<120;i++){c.strokeStyle=`rgba(210,215,200,${rnd()*.25})`;c.beginPath();const x=rnd()*n,y=rnd()*n;c.moveTo(x,y);c.lineTo(x+rnd()*18,y+rnd()*5);c.stroke()}});
const carbonTex=sheet(64,(c,n)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){const g=c.createLinearGradient(i*8,j*8,i*8+8,j*8+8),a=(i+j)%2;g.addColorStop(0,a?'#1a1d24':'#3c424e');g.addColorStop(1,a?'#3c424e':'#1a1d24');c.fillStyle=g;c.fillRect(i*8,j*8,8,8)}});
const hazardTex=sheet(128,(c,n)=>{c.fillStyle='#5a6a3e';c.fillRect(0,0,n,n);for(let i=0;i<60;i++){c.fillStyle=`rgba(${rnd()<.5?'30,36,20':'140,150,100'},${rnd()*.4})`;c.fillRect(rnd()*n,rnd()*n,rnd()*22,rnd()*8)}});
const gm=(map,o)=>M(0xffffff,{map,vertexColors:true,envMapIntensity:1,...o});
const GM={steel:gm(metalTex,{normalMap:metalN,roughnessMap:metalR,metalness:.88,roughness:.75}),camo:gm(camoTex,{normalMap:gritN,metalness:.25,roughness:.6}),carbon:gm(carbonTex,{metalness:.5,roughness:.35}),wood:gm(woodTex,{normalMap:woodB,metalness:.05,roughness:.5}),olive:gm(hazardTex,{normalMap:metalN,metalness:.3,roughness:.6}),glove:gm(weaveTex,{normalMap:weaveN,roughness:.9,metalness:.1})};
// an open muzzle: a ring with a black hole
const hole=(k,[x,y,z],R0,r,l,c)=>{const L=(a,b,q)=>k.a(new THREE.LatheGeometry([new THREE.Vector2(...a),new THREE.Vector2(...b)],14),q,[x,y,z],[-H,0,0]);L([R0,-l],[R0,l],c);L([R0,l],[r,l],0xa8b0bc);L([r,l],[r,-l],0x0a0a0c);L([r,-l*.9],[0,-l*.9],0x020202)};
export function buildGun(i,bare){const k={steel:new Kit(),camo:new Kit(),carbon:new Kit(),wood:new Kit(),olive:new Kit(),glove:new Kit()},g=new THREE.Group(),lum=new Kit(),D0=0x4a5058,D1=0x8a929e,D2=0x2c3036,W=0xffffff;
  const rail=(z0,n,y)=>{for(let q=0;q<n;q++)k.steel.a(B(.045,.014,.018),D0,[0,y,z0-q*.032])};
  if(i===0){k.camo.a(B(.075,.1,.36),W,[0,.01,-.02]).a(B(.07,.07,.26),W,[0,.015,-.33]).a(B(.06,.12,.24),W,[0,-.02,.3]).a(B(.055,.05,.12),W,[0,.035,.3]);k.steel.a(C(.016,.016,.34,10),D0,[0,.022,-.6],[H,0,0]).a(B(.05,.02,.62),D0,[0,.07,-.13]).a(C(.018,.018,.14,8),D1,[0,.02,.2],[H,0,0]).a(B(.045,.19,.085),D2,[0,-.13,-.1],[.18,0,0]).a(B(.045,.12,.055),D2,[0,-.1,.12],[-.35,0,0]).a(B(.012,.03,.05),D1,[.043,.03,.04]);rail(.12,17,.084);hole(k.steel,[0,.022,-.79],.028,.013,.05,D2);
    // under-barrel grenade launcher
    k.steel.a(C(.036,.036,.3,14),D1,[0,-.062,-.42],[H,0,0]).a(C(.041,.041,.04,14),D2,[0,-.062,-.565],[H,0,0]).a(C(.041,.041,.05,14),D2,[0,-.062,-.29],[H,0,0]).a(B(.03,.05,.05),D0,[0,-.09,-.24]);k.camo.a(B(.066,.03,.16),W,[0,-.098,-.41]);k.olive.a(C(.029,.029,.03,12),0xffd35a,[0,-.062,-.575],[H,0,0]);
    // red dot sight
    k.steel.a(B(.055,.02,.1),D2,[0,.1,-.02]).a(T(.03,.007,6,16),D2,[0,.135,-.04]).a(T(.03,.007,6,16),D2,[0,.135,.01]);lum.a(B(.006,.008,.2),W,[.041,.035,-.08]).a(B(.006,.008,.2),W,[-.041,.035,-.08])}
  if(i===1){hole(k.steel,[0,.035,-.735],.033,.021,.03,D2);hole(k.steel,[0,-.02,-.675],.024,.016,.02,D1);k.wood.a(B(.065,.085,.3),0xa86a3a,[0,-.045,.3],[.12,0,0]).a(B(.075,.07,.24),0xa86a3a,[0,-.045,-.38]).a(B(.045,.12,.055),0x8a5228,[0,-.11,.13],[-.4,0,0]);k.steel.a(B(.075,.1,.3),D1,[0,.005,.03]).a(C(.026,.026,.62,12),D0,[0,.035,-.42],[H,0,0]).a(C(.021,.021,.54,12),D1,[0,-.02,-.4],[H,0,0]).a(B(.01,.03,.012),D1,[0,.07,-.7]);for(let q=0;q<5;q++){k.olive.a(C(.013,.013,.055,8),0xff5a3a,[.052,.03,.12-q*.035]);k.steel.a(C(.014,.014,.018,8),0xe0b050,[.052,-.002,.12-q*.035])}for(let q=0;q<6;q++)k.wood.a(B(.078,.008,.012),0x5a3418,[0,-.045,-.29-q*.034])}
  if(i===2){k.carbon.a(B(.095,.12,.4),W,[0,0,.05]).a(B(.075,.13,.24),W,[0,-.03,.32]).a(B(.045,.12,.055),W,[0,-.1,.12],[-.35,0,0]);for(const q of[-1,1])k.steel.a(B(.022,.1,.78),D1,[q*.045,.01,-.5]).a(B(.03,.03,.8),D2,[q*.045,.055,-.5]);for(let q=0;q<7;q++)lum.a(T(.05,.009,6,16),W,[0,.01,-.2-q*.1]);lum.a(C(.018,.018,.78,8),W,[0,.01,-.48],[H,0,0]).a(B(.1,.02,.16),W,[0,.03,.05]);k.steel.a(C(.026,.026,.2,12),D2,[0,.1,.02],[H,0,0]);lum.a(C(.02,.02,.005,12),W,[0,.1,.122],[H,0,0])}
  if(i===3){hole(k.steel,[0,.03,-.72],.104,.082,.05,D0);k.olive.a(C(.085,.085,.95,16),W,[0,.03,-.2],[H,0,0]).a(B(.05,.14,.06),0xb0b89a,[0,-.11,.02],[-.3,0,0]).a(B(.05,.12,.05),0xb0b89a,[0,-.1,-.32]);k.steel.a(C(.1,.092,.12,16),D0,[0,.03,-.68],[H,0,0]).a(C(.1,.088,.14,16),D0,[0,.03,.3],[H,0,0]).a(T(.09,.012,6,20),0xffc83a,[0,.03,-.52]).a(T(.09,.012,6,20),0xffc83a,[0,.03,.14]).a(B(.05,.09,.13),D2,[-.1,.1,-.1]);k.olive.a(K(.062,.17,14),0xff5a3a,[0,.03,-.70],[-H,0,0]);lum.a(B(.035,.05,.005),W,[-.1,.11,-.033])}
  // gloved hands
  if(!bare){  for(let q=0;q<3;q++)k.steel.a(K(.012,.07,5),0x9aa2b0,[.075,-.07-q*.012,.2+q*.06],[-.5,0,-.5]).a(K(.012,.07,5),0x9aa2b0,[-.135,-.1-q*.01,-.08-q*.05],[-.5,0,.7]);
  k.glove.a(CP(.042,.3),0x24272e,[.05,-.15,.3],[H-.35,0,.2]).a(B(.075,.075,.09),0x1a1c22,[.005,-.11,.13]).a(B(.085,.03,.12),0x565c68,[.055,-.1,.28],[-.35,0,0]).a(CP(.042,.3),0x24272e,[-.12,-.17,-.12],[H-.3,0,-.5]).a(B(.075,.07,.1),0x2a2e36,[-.02,-.115,i===3?-.32:-.36]).a(B(.085,.03,.12),0x565c68,[-.11,-.13,-.14],[-.3,.4,0]);for(let q=0;q<4;q++)k.glove.a(CP(.012,.04),0x1f2228,[.036,-.085,(i===3?-.29:-.33)-q*.024],[0,0,.3]);}
  for(const n in k)if(k[n].l.length)mesh(planar(k[n].geo(),n==='carbon'?10:n==='steel'?3:2.4),GM[n],0,0,0,g);const c=[0x35d8ff,0,0x5a9cff,0x8dff5a][i];if(lum.l.length)mesh(lum.geo(),M(c,{emissive:c,emissiveIntensity:1.8}),0,0,0,g);g.traverse(o=>o.castShadow=false);return g}

// ===== stains on the ground
const SN=70,splatTex=sheet(128,(c,n)=>{c.clearRect(0,0,n,n);c.fillStyle='#fff';for(let i=0;i<26;i++){const a=rnd()*6.28,d=rnd()*44,r=(50-d)*.42*rnd()+3;c.beginPath();c.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,r,0,7);c.fill()}});
const sg=new THREE.PlaneGeometry(1.8,1.8);sg.rotateX(-H);const splats=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({map:splatTex,transparent:true,opacity:.6,depthWrite:false,color:0xffffff}),SN);splats.frustumCulled=false;scene.add(splats);let sn=0;
export function splat(p,color=0x35501c,s=1){splats.setMatrixAt(sn,mat4(p.x,(SHIFT.y?SHIFT.y(p.x,p.z)+.03:0)+.075+sn*.0004,p.z,s*rand(.8,1.3),rand(0,6)));splats.setColorAt(sn,new THREE.Color(color));splats.instanceMatrix.needsUpdate=true;splats.instanceColor.needsUpdate=true;sn=(sn+1)%SN}
export function clearSplats(){for(let i=0;i<SN;i++){splats.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));splats.setColorAt(i,new THREE.Color(0))}splats.instanceMatrix.needsUpdate=true;splats.instanceColor.needsUpdate=true}clearSplats();
const smokes={};export function puff(p,color,size,o=.6,add=false){const key=color+(add?'a':'');const m=(smokes[key]=smokes[key]||new THREE.SpriteMaterial({map:dotTex,color,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending})).clone();m.opacity=o;const s=new THREE.Sprite(m);s.position.copy(p);s.scale.setScalar(size);scene.add(s);return s}

// ===== picture quality: 3 = everything there is, 2 = bloom, fine shadows and four looks at every edge, 1 = shadows,
// 0 = fastest: on a computer it is drawn straight to the screen, smaller, with plain materials, and only its edges are smoothed (quick.js)
// the lens of the finishing scenes: soft edges round the place of the blow, a breath of colour fringe, deeper contrast
export const LENS={on:false,blur:0,ab:0,x:.5,y:.5,v:0};let lens;let comp,bloom,crisp,shadowDirty=2;export let quality=1,steady=null;export const freshShadow=()=>shadowDirty=2;
export const moving=[];const heard=[];export const onQuality=f=>{heard.push(f)};
// ease: what a high level gives up first when the video card is late: 1 = no extra points, 2 = half the looks at every edge
// lean: the share of points drawn afresh in a frame from the middle level up; the picture is still built up to every point of the screen
let ease=0,lean=1,quick=null;const post=()=>phone?quality>1:quality>0;
export function relax(back,k=.75){if(back==='up'){if(lean>=1)return false;lean=Math.min(1,lean*1.18);stale=true;return true}if(back){ease=0;lean=1;stale=true;return true}if(phone||!quality)return false;if(quality>1&&ease<2){ease++;setQuality(quality,true);if(k>.7)return true}if(lean<.36)return false;lean=Math.max(.34,lean*k);stale=true;return true}
export function setQuality(q,still){if(q!==quality)ease=q<quality&&q===2?1:0;quality=q;if(!still)for(const f of heard)f(q);DET.grain.value=q>0?1:0;DET.depth.value=q>2?1:q>1?.8:0;sun.castShadow=q>0;const s=q>2?ease||R.capabilities.maxTextureSize<8192?4096:6144:q>1?2048:1024;sun.shadow.normalBias=q>2?.03:.05;if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  shadowDirty=2;if(post()&&!comp){comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,phone?{type:THREE.HalfFloatType,samples:4}:{type:THREE.HalfFloatType,depthBuffer:false}));if(phone)comp.addPass(new RenderPass(scene,cam));else{steady=new SteadyPass(scene,cam,R);steady.movers=()=>moving;steady.sun=sunNow;comp.addPass(steady)}bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.42,.6,.86);
    // one broken pixel must not be spread over the whole screen by the glow
    {const m=bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace('vec3 luma =','if(!(texel.r>=0.&&texel.r<1e4&&texel.g>=0.&&texel.g<1e4&&texel.b>=0.&&texel.b<1e4))texel=vec4(0.,0.,0.,1.);texel.rgb=min(texel.rgb,vec3(40.));vec3 luma =');m.needsUpdate=true}comp.addPass(bloom);comp.addPass(new OutputPass());crisp=new ShaderPass(CRISP);comp.addPass(crisp);lens=new ShaderPass({uniforms:{tDiffuse:{value:null},b:{value:0},a:{value:0},p:{value:new THREE.Vector2(.5,.5)},v:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float b,a,v;uniform vec2 p;varying vec2 u;void main(){vec2 d=u-p;float r=length(d),m=smoothstep(.16,.75,r);vec3 c=vec3(0.);float w=0.;for(int i=0;i<9;i++){float f=float(i)/8.;vec2 q=u-d*f*b*m*2.4;vec2 s=d*a*m*2.;c+=vec3(texture2D(tDiffuse,q+s).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q-s).b);w+=1.;}c/=w;c=mix(c,c*c*(3.-2.*c),.35*v);c*=mix(vec3(1.),vec3(1.05,1.,.95),v);c*=1.-.55*v*smoothstep(.45,1.05,length((u-.5)*vec2(1.,1.15))*1.25);gl_FragColor=vec4(c,1.);}'});lens.enabled=false;comp.addPass(lens)}if(comp&&!post()&&!phone){comp._pixelRatio=1;comp.setSize(4,4);comp.cw=0}if(comp&&post()){if(steady)steady.level(q>1?ease>1?2:4:0,q>1,q>2?26:q>1?12:9,q>2&&ease<2);bloom.enabled=q>1;crisp.enabled=!phone;crisp.uniforms.k.value=q>2?.6:.3}fit()}
export const phone=matchMedia('(pointer:coarse)').matches;let sharp=1,roof=1;
// a new size wipes the canvas, so it is only noted here and set in draw(), just before the next frame
// On a computer the finished picture always has every point of the screen. What changes with the level is how many points are drawn afresh in each frame:
// all of them from the middle level up, more than all on the highest, and only the fastest level may draw fewer when the computer is late
let stale=true,cw=0,ch=0,cr=0,alone=0;
// the shop and the choice of the map draw a small picture of their own straight to the screen: how many points it may have. 0 gives the screen back to the game
export const solo=n=>{if(n!==alone){alone=n;stale=true}},sized=()=>{if(stale)resize()},smooth=()=>{if(!phone)(quick||(quick=new Quick(R))).draw()};
const MOST=[1.15e6,2.7e6,4.2e6,8.4e6];
function ratio(){const px=innerWidth*innerHeight;if(alone)return Math.min(devicePixelRatio*1.5,Math.sqrt(alone/px));return phone?Math.min(devicePixelRatio,Math.max(.9,Math.sqrt([.75e6,1.25e6,1.5e6][quality]*sharp/px))):Math.min(devicePixelRatio,Math.sqrt((quality?8.4e6:MOST[0]*sharp)/px))}
function grain(){const all=innerWidth*innerHeight*cr*cr;return Math.min(quality>2&&!ease?Math.min(1.4,Math.max(1,Math.sqrt(6.2e6/all))):1,Math.sqrt(MOST[quality]/all))*Math.sqrt(quality?lean:1)}
// what the menu may tell: the size of the screen, the size that is drawn in every frame and their ratio
export const picture=()=>{const S=[innerWidth,innerHeight].map(v=>Math.round(v*devicePixelRatio)),d=phone||!quality?[innerWidth,innerHeight].map(v=>Math.round(v*cr)):steady?[steady.iw,steady.ih]:S;return{screen:S,drawn:d,percent:Math.round(d[0]/S[0]*100)}};
function resize(){stale=false;const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),r=ratio();if(w!==cw||h!==ch||Math.abs(r-cr)>.001){cw=w;ch=h;cr=r;R.setDrawingBufferSize(w,h,r)}if(comp&&post()&&!alone&&(comp.cw!==w||comp.ch!==h||comp.cr!==r)){comp.cw=w;comp.ch=h;comp.cr=r;comp._pixelRatio=r;comp.setSize(w,h);crisp.uniforms.px.value.set(1/(w*r),1/(h*r))}if(steady&&post()&&!alone)steady.zoom(grain());cam.aspect=w/h;cam.updateProjectionMatrix()}
// sharpness follows the speed of the device: down at once when frames are late, back up slowly while there is room
export function soften(k=.8){const lo=phone?.41:.3;if(sharp<lo*1.09)return false;roof=phone?Math.max(.4,sharp*.96):1;sharp=Math.max(lo,sharp*k);fit();return true}
export function sharpen(){const n=Math.min(1,sharp*1.12);if(sharp>=1||n>roof)return false;sharp=n;fit();return true}
let half=false;export const lazy=v=>v===undefined?half:(half=v);
export function resharp(full){if(full){sharp=roof=1;fit();return}sharp=Math.min(1,sharp/.8);if(sharp>.97)sharp=1;roof=sharp;fit()}
export const sharpness=()=>sharp;
export function fit(){stale=true;cam.aspect=Math.max(1,innerWidth)/Math.max(1,innerHeight);cam.updateProjectionMatrix()}
addEventListener('resize',fit);
// a new mirror is painted when the sky has changed enough to be seen, never more often than once in a while
const mz=new THREE.Color(),mh=new THREE.Color(),mg=new THREE.Color(),ms=new THREE.Color(),md=V(0,1,0);function mirror(){if(MENV.room)return;const now=performance.now();if(MENV.k&&now<MENV.t)return;const u=MENV.src&&MENV.src();mz.copy(u?u.uZen.value:skyU.top.value);mh.copy(u?u.uHor.value:skyU.bot.value);mg.copy(hemi.groundColor).lerp(mh,.25).multiplyScalar(.55);ms.copy(sun.color).multiplyScalar(sun.intensity);md.copy(sun.position).sub(sun.target.position).normalize();
  const k=[mz.r,mz.g,mz.b,mh.r,mh.g,mh.b,ms.r*.25,ms.g*.25,ms.b*.25,md.x,md.y,md.z],o=MENV.k;if(o){let d=0;for(let i=0;i<12;i++)d=Math.max(d,Math.abs(k[i]-o[i])/(i<9?.05+Math.max(k[i],o[i])*.6:1));if(d<(phone?.16:.07)){MENV.t=now+400;return}}
  MENV.k=k;MENV.t=now+(phone?5000:1200);const r=skyEnv(R,{top:mz,bot:mh,gnd:mg,sunC:ms,sunD:md});MENV.v=r.texture;if(MENV.rt)MENV.rt.dispose();MENV.rt=r}
// what the finishing passes of the highest level know about the sun; inside the castle there is none
const sunI={d:V(0,1,0),c:new THREE.Color(),k:0,ray:0};function sunNow(){if(MENV.room||!sun.castShadow)return null;const u=MENV.src&&MENV.src(),d=sunI.d.copy(sun.position).sub(sun.target.position).normalize(),day=u?1-u.uNight.value:.4;sunI.k=Math.min(1,sun.intensity*.4)*(.35+.65*day);sunI.ray=u?(.035+.1*Math.max(0,1-Math.abs(d.y)*1.5))*(.25+.75*day):0;sunI.c.copy(sun.color).multiplyScalar(sun.intensity*.5);return sunI}
let turn=0;const ZERO=V(),shiftWas=V();const before=[];export const onDraw=f=>before.push(f);let odd=0;
// the last good camera: a single broken number must never leave the screen empty
const okP=cam.position.clone(),okQ=cam.quaternion.clone();let okF=60,lost=false;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});canvas.addEventListener('webglcontextrestored',()=>{lost=false;MENV.k=null;cw=0;if(comp)comp.cw=0;stale=true;shadowDirty=2});
export const draw=()=>{if(lost)return;const p=cam.position,q=cam.quaternion;
  if(isFinite(p.x+p.y+p.z+q.x+q.y+q.z+q.w)&&cam.fov>1&&cam.fov<170){okP.copy(p);okQ.copy(q);okF=cam.fov}else{p.copy(okP);q.copy(okQ);cam.fov=okF;cam.updateProjectionMatrix()}
  if(stale)resize();mirror();cam.updateMatrixWorld();for(const f of before)f();R.shadowMap.autoUpdate=!(phone||half);if(phone||half){odd^=1;if(odd||shadowDirty>0){R.shadowMap.needsUpdate=true;shadowDirty--}}LENS.v+=((LENS.on?1:0)-LENS.v)*.14;R.toneMappingExposure=1.15-.1*LENS.v;/* by day a flame does not blind like at night */if(bloom)bloom.strength=(.42-.24*Math.min(1,mh.g*1.6))*(1-.69*LENS.v);if(lens){lens.enabled=LENS.v>.02;if(lens.enabled){const u=lens.uniforms;u.b.value=LENS.blur*LENS.v;u.a.value=LENS.ab*LENS.v;u.v.value=LENS.v;u.p.value.set(LENS.x,LENS.y)}}if(quality>2){const c=sun.shadow.camera;turn=(turn+1)%16;sun.shadow.radius=turn+Math.min(.9,(c.far-c.near)*.022/(c.right-c.left))}if(SHIFT.on){scene.position.copy(SHIFT.v)}if(post()){const v=SHIFT.on?SHIFT.v:ZERO;if(!v.equals(shiftWas)){shiftWas.copy(v);if(steady)steady.cut=1}comp.render()}else{R.render(scene,cam);if(!phone)(quick||(quick=new Quick(R))).draw()}if(SHIFT.on){scene.position.set(0,0,0);scene.updateMatrix();scene.matrixWorld.identity();cam.updateMatrixWorld()}};
const gemM=new THREE.ShaderMaterial({uniforms:portalU,vertexShader:'varying vec3 n,v,o;void main(){o=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float t;varying vec3 n,v,o;\n'+NOISE+'void main(){float d=max(0.,dot(normalize(n),v)),f=pow(1.-d,2.2);vec3 r=reflect(-v,normalize(n));float s=pow(max(0.,r.y*.8+r.x*.35+.1),9.);float k=fbm(o.xy*3.4+o.z*2.+v.xy*1.6),w=smoothstep(.05,0.,abs(k-.5));vec3 c=mix(vec3(.30,.11,.01),vec3(.82,.36,.04),k*.6+d*.3);c+=vec3(1.,.72,.28)*(f*.62+w*.26*(.7+.3*sin(t*2.+o.y*3.)))+vec3(1.,.95,.8)*s*1.3;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const gemC={};export function buildCrystal(){const shard=(k,r,h,p,q)=>{const m=new THREE.Euler(...q),up=V(0,h*.36+r*.9,0).applyEuler(m);k.a(new THREE.CylinderGeometry(r,r*.82,h*.72,6),0xffffff,p,q).a(new THREE.ConeGeometry(r,r*1.8,6),0xffffff,[p[0]+up.x,p[1]+up.y,p[2]+up.z],q)};
  const flatN=g=>{g.deleteAttribute('normal');g.computeVertexNormals();return g};if(!gemC.a){const a=new Kit();a.a(new THREE.CylinderGeometry(.34,.34,.8,6),0xffffff,[0,0,0]).a(new THREE.ConeGeometry(.34,.72,6),0xffffff,[0,.76,0]).a(new THREE.ConeGeometry(.34,.72,6),0xffffff,[0,-.76,0],[Math.PI,0,0]);gemC.a=flatN(a.geo());const b=new Kit();for(const [x,z,r,h,u,w] of[[.55,.2,.17,1.1,.25,-.45],[-.45,.4,.15,.9,.45,.4],[-.2,-.55,.19,1.3,-.4,.2],[.4,-.45,.13,.7,-.45,-.4],[-.7,-.15,.11,.6,-.1,.7],[.15,.7,.1,.55,.7,-.1]])shard(b,r,h,[x,h*.33,z],[u,0,w]);gemC.b=flatN(b.geo());const s=new Kit();for(let i=0;i<9;i++){const t=i*.7;s.a(D(.26+(i%3)*.1),i%2?0x6a6460:0x55504e,[Math.sin(t)*(.45+(i%2)*.4),.06,Math.cos(t)*(.45+(i%2)*.4)],[i,i*2,0],[1,.7,1])}gemC.s=planar(s.geo(),.6)}
  const g=new THREE.Group(),c=mesh(gemC.a,gemM,0,1.65,0,g);c.castShadow=true;mesh(gemC.b,gemM,0,0,0,g);mesh(gemC.s,decoRock,0,0,0,g);const l=mesh(new THREE.PlaneGeometry(4.6,4.6),gemL,0,.07,0,g);l.rotation.x=-H;return{g,c}}
const gemL=new THREE.MeshBasicMaterial({map:dotTex,color:0xffa830,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending});
export {metalTex as _mt,flagG,dropG,brickTex as _bt,portalU,NOISE,tx,plateB,plateR,metalN,metalR,gritN,weaveTex,weaveN,stoneTex,stoneN,rockTex,rockN,brickTex,brickB,woodB,Kit,B,C,SP,K,T,CP,O,D,H,rnd,sheet,planar,plateTex,noiseTex,woodTex,metalTex,dotTex,ember,hemi};

let shk='';export const shadowReset=()=>{shk=''};export function shadowAt(x,z,wide){const s=wide?62:40,X=wide?0:Math.round(x/4)*4,Z=wide?0:Math.round(z/4)*4,k=X+','+Z+s;if(k===shk)return;shk=k;const c=sun.shadow.camera;if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix()}sun.target.position.set(X,0,Z);sun.position.set(X+36,70,Z-34);sun.target.updateMatrixWorld()}

// ===== the royal yard: a stone emblem, lanes to the gates, fires, banners and four corners with their own life
export const flameG=new THREE.PlaneGeometry(1,1.5,1,1);flameG.translate(0,.7,0);
// thick at the heart and thin at the tips: by day the fire stays orange instead of going white
export const flameM=new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 u;varying float h;void main(){u=uv;\n#ifdef USE_INSTANCING\nmat4 M=modelMatrix*instanceMatrix;\n#else\nmat4 M=modelMatrix;\n#endif\nvec4 w=M*vec4(0.,0.,0.,1.);h=w.x*1.7+w.z*2.3;float s=length(M[0].xyz);vec4 c=viewMatrix*(w+vec4(0.,position.y*s,0.,0.));c.x+=position.x*s;gl_Position=projectionMatrix*c;}',
  fragmentShader:'uniform float t;varying vec2 u;varying float h;float n(vec2 p){return sin(p.x*3.1+sin(p.y*2.3))*sin(p.y*2.7+sin(p.x*1.9));}void main(){float y=u.y,T=t*2.6+h;float x=(u.x-.5)*2.+n(vec2(y*2.6-T*1.7,h))*.34*y+n(vec2(y*6.-T*3.,h+4.))*.14*y;float w=.62*pow(1.-y,.75)*smoothstep(0.,.12,y);float f=1.-smoothstep(w*.35,w,abs(x));f*=.78+.22*n(vec2(x*5.,y*7.-T*4.));float k=clamp(f*(1.25-y),0.,1.);gl_FragColor=vec4(mix(vec3(1.1,.16,.02),vec3(2.1,1.05,.3),k*k)*k,k*.72);\n#include <colorspace_fragment>\n}'});
export const PROPS=[];
{const Y=new THREE.Group();base.add(Y);const flameAt=[],k=new Kit(),e=new Kit(),st=0x5a5e68,dk=0x2e3138,wd=0x6a4a2e,wl=0x8a6440,gd=0xb8873a,ir=0x7c8290;
 const tex=sheet(1024,(c,n)=>{c.clearRect(0,0,n,n);const m=n/2,q=n/28;c.translate(m,m);
   for(let s=0;s<4;s++){c.save();c.rotate(s*Math.PI/2);c.fillStyle='rgba(18,14,18,.62)';c.fillRect(-1.95*q,4.6*q,3.9*q,9.4*q);for(let i=0;i<10;i++)for(let j=-1;j<2;j++){c.fillStyle=`rgba(${(i+j)%2?'74,66,72':'52,46,54'},.55)`;c.fillRect((j*1.2-.56)*q,(4.7+i*.93)*q,1.12*q,.86*q)}c.fillStyle='rgba(190,138,56,.75)';for(const x of[-1.93,1.83])c.fillRect(x*q,4.6*q,.1*q,9.4*q);c.restore()}
   const ring=(r,w,col)=>{c.strokeStyle=col;c.lineWidth=w*q;c.beginPath();c.arc(0,0,r*q,0,7);c.stroke()};c.fillStyle='rgba(20,15,19,.72)';c.beginPath();c.arc(0,0,7.1*q,0,7);c.fill();ring(6.95,.16,'rgba(200,146,60,.85)');ring(6.05,.07,'rgba(200,146,60,.7)');ring(5,.1,'rgba(150,26,30,.8)');
   c.fillStyle='rgba(206,152,64,.8)';for(let i=0;i<48;i++){c.save();c.rotate(i/48*Math.PI*2);c.translate(0,6.5*q);if(i%6===0){c.beginPath();c.moveTo(0,-.38*q);c.lineTo(.26*q,0);c.lineTo(0,.38*q);c.lineTo(-.26*q,0);c.fill()}else{const h=(.2+(i*7%5)*.05)*q;c.fillRect(-.03*q,-h,.06*q,h*2);if(i%2)c.fillRect(-.12*q,-h,.24*q,.06*q);else c.fillRect(-.12*q,h-.06*q,.24*q,.06*q);if(i%3===1)c.fillRect(0,-.03*q,.14*q,.06*q)}c.restore()}
   c.strokeStyle='rgba(170,30,34,.75)';c.lineWidth=.09*q;for(const o of[0,Math.PI/8]){c.beginPath();for(let i=0;i<=8;i++){const a=o+i*3*Math.PI/4;c.lineTo(Math.cos(a)*5.9*q,Math.sin(a)*5.9*q)}c.stroke()}});
 tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.anisotropy=8;const pl=new THREE.PlaneGeometry(YD*2,YD*2);pl.rotateX(-H);const em=mesh(pl,M(0xffffff,{map:tex,transparent:true,depthWrite:false,roughness:.7,metalness:.15}),0,.05,0,Y);em.castShadow=false;em.renderOrder=-1;
 // eight iron fire bowls and eight banners beside the lanes
 const poles=[];for(let s=0;s<4;s++)for(const q of[-1,1]){const [x,z]=toW(s,q*3.1,17);k.a(C(.34,.42,.18,8),st,[x,.09,z]).a(C(.09,.13,1,8),dk,[x,.65,z]).a(C(.46,.2,.34,10),ir,[x,1.28,z]).a(T(.46,.045,6,16),gd,[x,1.45,z],[H,0,0]);for(let i=0;i<4;i++)k.a(K(.05,.34,4),ir,[x+Math.sin(i*H+.78)*.46,1.58,z+Math.cos(i*H+.78)*.46]);for(let i=0;i<15;i++){const t=i*2.4,q=.1*Math.sqrt(i);(i%3?e:k).a(D(.075+(i%4)*.012),i%3?0xffffff:0x1c1512,[x+Math.sin(t)*q,1.43+(i%2)*.03-q*.06,z+Math.cos(t)*q],[t,t*2,0])}flameAt.push([x,1.4,z,1]);PROPS.push({x,z,r:.5});
   /* between two flights of steps, not in one of them */const [a,b]=toW(s,q*6.2,22.6);k.a(C(.2,.26,.2,6),st,[a,.1,b]).a(C(.045,.06,3.7,6),dk,[a,1.9,b]).a(O(.13),gd,[a,3.85,b],[0,0,0],[1,1.6,1]);poles.push(mat4(a,3.3,b,1.05,ROT[s]+(q>0?0:Math.PI)));PROPS.push({x:a,z:b,r:.28})}
 // training ground
 {const X=17.6,Z=17.6;for(const [x,z,r] of[[X-.9,Z+.7,.6],[X+.9,Z-.7,-.5]]){k.a(C(.07,.09,1.5,6),wd,[x,.75,z]).a(CP(.24,.5),0xb09060,[x,1.15,z]).a(SP(.19,9,7),0xb09060,[x,1.78,z]).a(B(1.15,.1,.1),wd,[x,1.38,z],[0,r,0]).a(C(.33,.38,.1,8),wd,[x,.05,z]).a(T(.15,.025,5,14),0x9a2020,[x+Math.sin(r)*.24,1.18,z+Math.cos(r)*.24],[0,r,0]);PROPS.push({x,z,r:.42})}
  k.a(B(1.7,.1,.12),wd,[X+.2,1.15,Z+1.5]).a(B(1.7,.1,.12),wd,[X+.2,.4,Z+1.5]);for(const q of[-1,1])k.a(B(.12,1.3,.4),wd,[X+.2+q*.82,.65,Z+1.5]);for(let i=0;i<5;i++)k.a(B(.07,1.25,.025),ir,[X-.45+i*.33,.95,Z+1.42],[.1,0,(i-2)*.03]).a(B(.22,.05,.06),gd,[X-.45+i*.33,.48,Z+1.38]);PROPS.push({x:X+.2,z:Z+1.5,r:.7})}
 // stores
 {const X=-17.6,Z=17.6;for(const [x,y,z,s,r] of[[0,.42,0,.84,.2],[.95,.36,.2,.72,-.3],[.3,1.14,.05,.6,.5],[-.2,.35,.95,.7,.1]]){k.a(B(s,s,s),wl,[X+x,y,Z+z],[0,r,0]);for(const q of[-1,1])k.a(B(s*1.04,s*.12,s*1.04),wd,[X+x,y+q*s*.42,Z+z],[0,r,0])}
  for(const [x,z] of[[-1,-.1],[-.95,-.85],[-.25,-.95]]){k.a(C(.3,.3,.85,10),wl,[X+x,.43,Z+z]).a(C(.35,.35,.3,10),wl,[X+x,.43,Z+z]);for(const y of[.16,.7])k.a(T(.325,.025,5,16),ir,[X+x,y,Z+z],[H,0,0])}PROPS.push({x:X,z:Z,r:1.25})}
 // open forge
 {const X=17.6,Z=-17.6;k.a(B(1.5,.9,1.1),st,[X,.45,Z]).a(B(1.65,.14,1.25),dk,[X,.93,Z]).a(B(1.1,1.7,.3),st,[X,1.75,Z-.5]).a(C(.2,.42,.9,4),dk,[X,2.9,Z-.5],[0,H/2,0]);e.a(B(1.05,.08,.6),0xffffff,[X,1.02,Z+.12]);flameAt.push([X,1.02,Z+.1,.75]);k.a(C(.26,.32,.5,8),wd,[X-1.4,.25,Z+.5]).a(B(.62,.2,.26),ir,[X-1.4,.68,Z+.5]).a(B(.36,.16,.18),ir,[X-1.4,.54,Z+.5]).a(K(.12,.36,6),ir,[X-1.86,.7,Z+.5],[0,0,H]).a(C(.36,.32,.6,10),wl,[X+1.25,.3,Z+.6]);PROPS.push({x:X,z:Z,r:1},{x:X-1.45,z:Z+.5,r:.45},{x:X+1.25,z:Z+.6,r:.42})}
 // a giant sword in the stone, the mark of the king
 {const X=-17.6,Z=-17.6;for(let i=0;i<7;i++)k.a(D(.55-(i%3)*.1),i%2?st:0x454952,[X+Math.sin(i*.9)*.72,.18,Z+Math.cos(i*.9)*.72],[i,i*2,0],[1,.8,1]);k.a(D(.85),0x4c505a,[X,.35,Z],[.3,.2,0],[1,.8,1]).a(B(.46,3,.13),0x9aa2b4,[X,2.1,Z],[.05,.5,.04]).a(B(.2,2.7,.17),0x3a3d48,[X,2.05,Z],[.05,.5,.04]).a(B(1.5,.2,.24),gd,[X+.02,3.66,Z],[.05,.5,.04]).a(C(.09,.1,.85,8),0x4a1418,[X,4.15,Z],[.05,.5,.04]).a(O(.2),gd,[X,4.7,Z]);e.a(B(.07,2.3,.19),0xffffff,[X,2.1,Z],[.05,.5,.04]);PROPS.push({x:X,z:Z,r:1.15})}
 mesh(planar(k.geo(),.55),M(0xffffff,{vertexColors:true,map:decoRock.map,normalMap:decoRock.normalMap,roughness:.72,metalness:.25}),0,0,0,Y);const E=mesh(e.geo(),ember,0,0,0,Y);E.castShadow=false;
 const fl=inst(flagG,flagM,poles,Y,false);fl.receiveShadow=true;
 const dg=new THREE.PlaneGeometry(6.4,6.4);dg.rotateX(-H);inst(dg,basic(0xff7a30,{map:dotTex,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}),flameAt.map(([x,,z])=>mat4(x,.07,z)),Y,false);
 // living fire
 const fg=new THREE.PlaneGeometry(1,1.5,1,1);fg.translate(0,.7,0);inst(fg,new THREE.ShaderMaterial({uniforms:{t:flagT},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 u;varying float h;void main(){u=uv;vec4 w=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);h=w.x*1.7+w.z*2.3;float s=length(instanceMatrix[0].xyz);vec4 c=viewMatrix*(w+vec4(0.,position.y*s,0.,0.));c.x+=position.x*s;gl_Position=projectionMatrix*c;}',
  fragmentShader:'uniform float t;varying vec2 u;varying float h;float n(vec2 p){return sin(p.x*3.1+sin(p.y*2.3))*sin(p.y*2.7+sin(p.x*1.9));}void main(){float y=u.y,T=t*2.6+h;float x=(u.x-.5)*2.+n(vec2(y*2.6-T*1.7,h))*.34*y+n(vec2(y*6.-T*3.,h+4.))*.14*y;float w=.62*pow(1.-y,.75)*smoothstep(0.,.12,y);float f=1.-smoothstep(w*.35,w,abs(x));f*=.78+.22*n(vec2(x*5.,y*7.-T*4.));float k=clamp(f*(1.25-y),0.,1.);gl_FragColor=vec4(mix(vec3(.9,.12,.02),vec3(1.,.78,.3),k*k)*k*1.7,k);\n#include <colorspace_fragment>\n}'}),flameAt.map(([x,y,z,s])=>mat4(x,y,z,s)),Y,false).renderOrder=4;
}
