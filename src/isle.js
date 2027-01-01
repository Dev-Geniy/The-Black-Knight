// ===== the island of the campaign: a world of its own, 3 by 3 kilometres. x runs west, z runs north, 1 is one metre
import * as THREE from 'three';import {thru} from './thru.js';
import {fine,fineKey,PLAIN} from './detail.js';
import {R,scene,cam,sun,hemi,NOISE,phone,V,basic,onQuality,quality,part,MINI} from './world.js';
import {PAST,SEEN} from './reflect.js';import {CU,CLOUDS,wake} from './skydome.js';
export const N=1024,CELL=3,SIZE=N*CELL;const cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const nap=()=>new Promise(r=>setTimeout(r,0));
let hg,O,D,P,SL;export let INFO;
async function raw(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())}
const mirror=(a,n)=>{for(let j=0;j<n;j++){const o=j*n;for(let i=1,k=n-1;i<k;i++,k--){const t=a[o+i];a[o+i]=a[o+k];a[o+k]=t}}};
// ---- light and air, shared by everything on the island
export const U={uSun:{value:V(.4,.6,.5)},uSunC:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uNight:{value:0},uT:{value:0},uFog:{value:1/1700},uMoon:{value:V(0,1,0)},uKing:{value:V(0,0,0)},/* burnt strips (scorch.js): from, to; how much of the grass is gone */uBurn:{value:[0,1,2,3].map(()=>new THREE.Vector4())},uBurnK:{value:new THREE.Vector4()},uEye:{value:V(0,0,0)},uWind:{value:1},
  tA:{value:null},tN:{value:null},tO1:{value:null},tO2:{value:null},tG:{value:null},tH:{value:null},tW:{value:null},tL:{value:null},tB:{value:null}};
export const AIR=`uniform vec3 uSun,uSunC,uHor,uZen,uGlow;uniform float uT,uFog,uNight;
vec3 skyc(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);vec3 c=mix(uZen,uHor,pow(1.-h,4.2));return c+uGlow*(pow(s,5.)*.34*pow(1.-h,2.)+pow(s,40.)*.4);}
vec3 air(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);v/=max(d,.01);float f=1.-exp(-pow(d*uFog,1.3));f*=mix(1.,.62,smoothstep(80.,420.,w.y));f+=(1.-f)*.55*(1.-exp(-d*.004))*smoothstep(14.,0.,w.y)*uFog*900.;return mix(c,skyc(normalize(vec3(v.x,max(v.y,0.)*.5+.02,v.z))),clamp(f,0.,1.));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const FOGGED=s=>s.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=air(gl_FragColor.rgb,vW);').replace('#include <fog_fragment>','');
export function wire(s,names){Object.assign(s.uniforms,Object.fromEntries(['uSun','uSunC','uHor','uZen','uGlow','uNight','uT','uFog',...(names||[])].map(k=>[k,U[k]])))}
// any ordinary material can stand in the air of the island
export function atmo(m){thru(m).fog=false;m.onBeforeCompile=s=>{wire(s);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vW;\n'+AIR+FOGGED(s.fragmentShader);fine(s,m)};m.customProgramCacheKey=()=>'atmo'+fineKey(m);return m}

// ---- the ground: numbers
const T8=new Float32Array(65536);{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,g=n=>{const a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=r();return a};for(const [n,k] of[[16,.5],[32,.27],[64,.15],[128,.08]]){const a=g(n),q=n/256;for(let j=0;j<256;j++)for(let i=0;i<256;i++){const x=i*q,y=j*q,X=x|0,Y=y|0,u=ss(0,1,x-X),v=ss(0,1,y-Y),b=(p,o)=>a[((Y+o)%n)*n+(X+p)%n];T8[j*256+i]+=k*((b(0,0)*(1-u)+b(1,0)*u)*(1-v)+(b(0,1)*(1-u)+b(1,1)*u)*v)}}}
const n8=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=X&255,b=(X+1)&255,c=(Y&255)<<8,d=((Y+1)&255)<<8;return(T8[c+a]*(1-u)+T8[c+b]*u)*(1-v)+(T8[d+a]*(1-u)+T8[d+b]*u)*v};
const grid=(a,n,k,x,z)=>{const fx=cl(x/k+n/2,0,n-1.001),fz=cl(z/k+n/2,0,n-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*n+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+n]*(1-u)+a[o+n+1]*u)*v};
export const slopeAt=(x,z)=>grid(SL,N,CELL,x,z)/64,pathAt=(x,z)=>grid(P,N,CELL,x,z)/15;
const c0=t=>((-.5*t+1)*t-.5)*t,c1=t=>(1.5*t-2.5)*t*t+1,c2=t=>((-1.5*t+2)*t+.5)*t,c3=t=>(.5*t-.5)*t*t;
export const HO={f:null};
export function H(x,z){if(HO.f){const r=HO.f(x,z);if(r!==undefined)return r}return H0(x,z)}
export function H0(x,z){const fx=x/CELL+N/2,fz=z/CELL+N/2;if(fx<2||fz<2||fx>N-4||fz>N-4)return -42;const i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=c0(u),b=c1(u),c=c2(u),d=c3(u);let o=(j-1)*N+i,h=(hg[o-1]*a+hg[o]*b+hg[o+1]*c+hg[o+2]*d)*c0(v);o+=N;h+=(hg[o-1]*a+hg[o]*b+hg[o+1]*c+hg[o+2]*d)*c1(v);o+=N;h+=(hg[o-1]*a+hg[o]*b+hg[o+1]*c+hg[o+2]*d)*c2(v);o+=N;h+=(hg[o-1]*a+hg[o]*b+hg[o+1]*c+hg[o+2]*d)*c3(v);
  const s=ss(.55,1.15,slopeAt(x,z)),p=pathAt(x,z);return h+(n8(x*.62,z*.62)-.5)*(.22+1.5*s)*(1-.85*p)+(n8(x*.17+40,z*.17)-.5)*s*2.6*(1-p)}
export const Hq=(x,z)=>grid(hg,N,CELL,x,z);
const LAY=['needles','leaves','sand','scree','snow','ash','jungle'],WOOD=['fir','oak','jungle','swamp'];
export const ground=(x,z)=>{const o={};let s=1;LAY.forEach((k,i)=>s-=o[k]=grid(O[i],512,6,x,z)/15);o.grass=Math.max(0,s);return o},lay=(i,x,z)=>grid(O[i],512,6,x,z)/15,wood=(i,x,z)=>grid(D[i],512,6,x,z)/15;
let RV=new Map();const rk=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24);
// height of the water above this point; the sea is 0
// the sea of the drowned bay can fall and rise
export const tide={v:0};
export function water(x,z){const L=INFO.lake;if(Math.hypot(x+L[0],z-L[1])<150)return L[2];for(const p of INFO.pools)if(Math.hypot(x+p[0],z-p[1])<p[2])return p[3];if(Math.hypot(x+300,z-770)<100)return -99;let b=tide.v,bd=1e9;const l=RV.get(rk(x,z));if(l)for(const [px,pz,y,w] of l){const d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;b=d<w*w*1.9?y:tide.v}}return b}
export const placeOf=id=>INFO.places.find(p=>p.id===id);

// ---- an even place for a castle: the land is changed in numbers and in the picture, and put back afterwards
let was=null;export function unlevel(gr){if(!was)return;const g=U.tG.value.image.data;for(const [k,h,p,s,a,b,c,d] of was.v.reverse()){hg[k]=h;P[k]=p;SL[k]=s;g[k*4]=a;g[k*4+1]=b;g[k*4+2]=c;g[k*4+3]=d}U.tG.value.needsUpdate=true;if(gr)for(const [x,z,r] of was.at)gr.redo(x,z,r);was=null}
// at: [x, z, half size, how far it fades, height or nothing, how much earth is worn: 0..15, square]
export function level(at,gr){const V=new Map(),g=U.tG.value.image.data,box=[];for(const [x,z,half,out,y0,worn,sq] of at){let y=y0;if(y===undefined){let s=0,n=0;for(let a=0;a<16;a++)for(const r of[0,half*.6,half]){s+=Hq(x+Math.sin(a*.393)*r,z+Math.cos(a*.393)*r);n++}y=s/n}
  const i0=Math.floor((x-out)/CELL+N/2),i1=Math.ceil((x+out)/CELL+N/2),j0=Math.floor((z-out)/CELL+N/2),j1=Math.ceil((z+out)/CELL+N/2);box.push([i0,i1,j0,j1]);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,dx=(i-N/2)*CELL-x,dz=(j-N/2)*CELL-z,d=sq?Math.max(Math.abs(dx),Math.abs(dz))*.82+Math.hypot(dx,dz)*.18*(1/1.2):Math.hypot(dx,dz);if(!V.has(k))V.set(k,[k,hg[k],P[k],SL[k],g[k*4],g[k*4+1],g[k*4+2],g[k*4+3]]);const w=1-ss(half,out,d);hg[k]+=(y-hg[k])*w;const e=1-ss(half+2,half+(out-half)*.55,d+(n8(dx*.23+9,dz*.23)-.5)*7);P[k]=Math.max(P[k],Math.round(worn*e))}}
 for(const [i0,i1,j0,j1] of box)for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++){const k=j*N+i,gx=(hg[k+1]-hg[k-1])/6,gz=(hg[k+N]-hg[k-N])/6,l=1/Math.sqrt(1+gx*gx+gz*gz),e=v=>Math.sign(v)*Math.sqrt(Math.abs(v))*.5+.5;if(!V.has(k))V.set(k,[k,hg[k],P[k],SL[k],g[k*4],g[k*4+1],g[k*4+2],g[k*4+3]]);SL[k]=Math.min(255,Math.hypot(gx,gz)*64);g[k*4]=e(-gx*l)*255;g[k*4+1]=e(-gz*l)*255;g[k*4+3]=P[k]*17}
 U.tG.value.needsUpdate=true;was={v:[...(was?was.v:[]),...V.values()],at:[...(was?was.at:[]),...at.map(a=>[a[0],a[1],a[3]+8])]};if(gr)for(const a of at)gr.redo(a[0],a[1],a[3]+8)}
// ---- another land for a while («Два королевства», realmland.js): its numbers are laid into an empty corner of the sea, so the ground, the forest, the grass and the
// water there are drawn as anywhere on the island; ungraft puts the sea back. L: {N, hg, way, cover}, its middle comes to cx, cz (both divisible by 6)
let GR=null;export function ungraft(gr){if(!GR)return;const g=U.tG.value.image.data,t=U.tH.value.image.data,a=U.tO1.value.image.data,b=U.tO2.value.image.data;let n=0;for(const k of GR.K){hg[k]=GR.h[n];P[k]=GR.p[n];SL[k]=GR.s[n];for(let i=0;i<4;i++)g[k*4+i]=GR.g[n*4+i];t[k]=GR.t[n];n++}n=0;for(const k of GR.Q){for(let i=0;i<7;i++)O[i][k]=GR.o[n++];for(let i=0;i<4;i++)D[i][k]=GR.o[n++];for(let i=0;i<4;i++){a[k*4+i]=GR.o[n++];b[k*4+i]=GR.o[n++]}}
 for(const q of['tG','tH','tO1','tO2'])U[q].value.needsUpdate=true;if(gr)gr.redo(GR.x,GR.z,GR.r);GR=null}
export function graft(L,cx,cz,gr){ungraft(gr);const M=L.N,g=U.tG.value.image.data,t=U.tH.value.image.data,i0=cx/CELL+N/2-M/2,j0=cz/CELL+N/2-M/2,m=M*M,K=new Int32Array(m),b={x:cx,z:cz,r:M*CELL/2+8,K,h:new Float32Array(m),p:new Uint8Array(m),s:new Uint8Array(m),g:new Uint8Array(m*4),t:new Uint16Array(m)};
 for(let j=0,n=0;j<M;j++)for(let i=0;i<M;i++,n++){const k=K[n]=(j+j0)*N+i+i0;b.h[n]=hg[k];b.p[n]=P[k];b.s[n]=SL[k];b.t[n]=t[k];for(let q=0;q<4;q++)b.g[n*4+q]=g[k*4+q];const e=ss(0,9,Math.min(i,j,M-1-i,M-1-j));hg[k]+=(L.hg[n]-hg[k])*e;P[k]=Math.round(L.way[n]*e);t[k]=THREE.DataUtils.toHalfFloat(hg[k])}
 const e=v=>Math.sign(v)*Math.sqrt(Math.abs(v))*.5+.5;for(let j=1;j<M-1;j++)for(let i=1;i<M-1;i++){const k=(j+j0)*N+i+i0,gx=(hg[k+1]-hg[k-1])/6,gz=(hg[k+N]-hg[k-N])/6,l=1/Math.sqrt(1+gx*gx+gz*gz),w=Math.min(5,i,j,M-1-i,M-1-j),av=(hg[k-w]+hg[k+w]+hg[k-w*N]+hg[k+w*N]+hg[k])/5;SL[k]=Math.min(255,Math.hypot(gx,gz)*64);g[k*4]=e(-gx*l)*255;g[k*4+1]=e(-gz*l)*255;g[k*4+2]=cl(.62+(hg[k]-av)*.055,0,1)*255;g[k*4+3]=P[k]*17}
 const a1=U.tO1.value.image.data,a2=U.tO2.value.image.data,H2=M/2,I0=cx/6+256-H2/2,J0=cz/6+256-H2/2,Q=b.Q=new Int32Array(H2*H2),o=b.o=new Uint8Array(H2*H2*19);for(let j=0,n=0,q=0;j<H2;j++)for(let i=0;i<H2;i++,q++){const k=Q[q]=(j+J0)*512+i+I0;for(let c=0;c<7;c++)o[n++]=O[c][k];for(let c=0;c<4;c++)o[n++]=D[c][k];for(let c=0;c<4;c++){o[n++]=a1[k*4+c];o[n++]=a2[k*4+c]}
  const c=L.cover((i-H2/2)*6,(j-H2/2)*6),l=[c.needles,c.leaves,c.sand,c.scree,c.snow,0,0],s=Math.max(1,l.reduce((x,y)=>x+y,0));for(let u=0;u<7;u++)O[u][k]=Math.floor(15*l[u]/s);D[0][k]=Math.round(15*c.fir);D[1][k]=Math.round(15*c.oak);D[2][k]=D[3][k]=0;for(let u=0;u<4;u++)a1[k*4+u]=O[u][k]*17;for(let u=0;u<3;u++)a2[k*4+u]=O[4+u][k]*17;a2[k*4+3]=Math.min(255,(D[0][k]+D[1][k])*17)}
 for(const q of['tG','tH','tO1','tO2'])U[q].value.needsUpdate=true;GR=b;if(gr)gr.redo(cx,cz,b.r)}
// ---- the ground: pictures
// keep: the island changes these maps while it stands (a castle site levels the ground), so on a small phone they keep their bytes after upload
const tex=(a,n,f,t,lin=true)=>{const q=new THREE.DataTexture(a,n,n,f,t);q.keep=true;q.magFilter=q.minFilter=lin?THREE.LinearFilter:THREE.NearestFilter;q.needsUpdate=true;return q};
const pic=s=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=s});
function layers(imgs,n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*4*imgs.length);imgs.forEach((m,k)=>{x.drawImage(m,0,0,n,n);d.set(x.getImageData(0,0,n,n).data,k*n*n*4)});const t=new THREE.DataArrayTexture(d,n,n,imgs.length);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=phone?2:4;t.needsUpdate=true;return t}
let LQ=phone;export const low=v=>{LQ=v||phone};
// an island that was opened on the fastest level used to keep its plain ground on the high ones too
onQuality(()=>low(part('nature')<1));
export const ROCKG=`uniform highp sampler2DArray tA,tN;vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
vec4 rockTri(vec3 p,vec3 n,float k,float lay,out vec3 nn){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec4 c=vec4(0.);vec3 m=vec3(0.);
 if(w.x>.05){vec2 u=vec2(p.z,p.y)*k;vec3 q=texture(tN,vec3(u,lay)).xyz;c+=w.x*vec4(lin(texture(tA,vec3(u,lay)).rgb),q.z);q.xy=q.xy*2.-1.;m+=w.x*vec3(0.,q.y,q.x);}
 if(w.y>.05){vec2 u=p.xz*k;vec3 q=texture(tN,vec3(u,lay)).xyz;c+=w.y*vec4(lin(texture(tA,vec3(u,lay)).rgb),q.z);q.xy=q.xy*2.-1.;m+=w.y*vec3(q.x,0.,q.y);}
 if(w.z>.05){vec2 u=vec2(p.x,p.y)*k;vec3 q=texture(tN,vec3(u,lay)).xyz;c+=w.z*vec4(lin(texture(tA,vec3(u,lay)).rgb),q.z);q.xy=q.xy*2.-1.;m+=w.z*vec3(q.x,q.y,0.);}
 nn=m;return c;}
`;
// colour and size of the ten pictures of the ground
const KG=[[1.75,1.7,1.5,.27],[1.7,1.75,1.7,.25],[1.38,1.47,1.36,.24],[.96,.95,.98,.13],[1.5,1.5,1.5,.085],[1.12,1.12,1.12,.24],[.60,.61,.64,.11],[1.9,1.9,1.9,.12],[1.75,1.8,1.7,.2],[2.15,2.1,1.9,.31]].map(a=>new THREE.Vector4(...a));
// where the moss lies, 0 to 1; tw: the red of the noise picture, as the video card sees it
const MOSS=[.505,.545];let tw=null;const twAt=(u,v)=>{const n=tw.n,x=u*n-.5,y=(1-v)*n-.5,X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,p=(i,j)=>tw.d[(((Y+j)%n+n)%n*n+((X+i)%n+n)%n)*4];return((p(0,0)*(1-a)+p(1,0)*a)*(1-b)+(p(0,1)*(1-a)+p(1,1)*a)*b)/255};
// more: how much the noise must be above the usual, for the leaves
export const mossAt=(x,z,more=0)=>tw?ss(MOSS[0]+more,MOSS[1]+more,twAt(x*.0031,z*.0031)*.6+twAt(x*.021+.3,z*.021+.3)*.4):0;
// how light each picture is on the whole, for the grain close to the eye
const KM=new Array(10).fill(.05);
function groundMat(){const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:0});const gq=q=>{m.defines={...m.defines,GQ:q};m.needsUpdate=true};gq(quality);onQuality(gq);m.fog=false;m.onBeforeCompile=s=>{wire(s,['tA','tN','tO1','tO2','tG','tW']);s.uniforms.uKG={value:KG};s.uniforms.uKM={value:KM};
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <project_vertex>','#include <project_vertex>\nvW=transformed;');
  s.fragmentShader=`varying vec3 vW;uniform sampler2D tO1,tO2,tG,tW;
`+AIR+ROCKG+`vec3 gN,gC;float gR;
// GQ: the level of the picture. The two lighter ones look at fewer pictures of the ground: the far one takes over sooner, the grain ends nearer to the eye
#define SZ_ ${phone?'9.':'10.'}
#define MOSS0 ${MOSS[0].toFixed(3)}
#define MOSS1 ${MOSS[1].toFixed(3)}
#define NEAR_ ${phone?'26.':'(GQ<2?17.:GQ<3?30.:42.)'}
#define FAR_ ${LQ?'40.':'(GQ<2?56.:GQ<3?105.:150.)'}
#define BAND_ ${phone?'.405':'(GQ<1?.12:GQ<2?.28:.405)'}
uniform vec4 uKG[10];uniform float uKM[10];
// slow noise needs no walk along the slant of the ground: one look at a level chosen by the distance
// the pictures of the ground are read at a level counted by hand: a look with slopes (textureGrad) costs a video card three or four plain ones.
// The colour takes two looks along the slant instead, so it stays as clean far away; the relief needs one
vec2 aX;float aL,aS;void slant(vec2 dx,vec2 dy){float a=dot(dx,dx),b=dot(dy,dy);aX=a>b?dx:dy;float M=max(max(a,b),1e-12),m=max(min(a,b),1e-12);aS=sqrt(M/m);aL=.5*log2(aS<1.7?sqrt(M*m):max(m,M*(GQ<1?.11:.05)));}
vec3 lookC(vec2 u,vec2 ax,float L,float k){float l=aL+log2(k)+SZ_;if(aS<1.7)return lin(textureLod(tA,vec3(u,L),l).rgb);vec2 o=ax*k*.25;
#ifndef TONE_MAPPING
if(aS>4.)return .25*(lin(textureLod(tA,vec3(u-o*1.5,L),l).rgb)+lin(textureLod(tA,vec3(u-o*.5,L),l).rgb)+lin(textureLod(tA,vec3(u+o*.5,L),l).rgb)+lin(textureLod(tA,vec3(u+o*1.5,L),l).rgb));
#endif
return .5*(lin(textureLod(tA,vec3(u-o,L),l).rgb)+lin(textureLod(tA,vec3(u+o,L),l).rgb));}
vec3 lookN(vec2 u,float L,float k){return textureLod(tN,vec3(u,L),aL+log2(k)+SZ_-1.).xyz;}
float slow(vec2 u,float k,float d){return textureLod(tW,u,max(0.,log2(d*k*3.4))).r;}
void kind(vec2 p,float L,float near,float far,bool grain,out vec3 col,out vec4 nh){vec4 G=uKG[int(L)];float k=G.w;vec2 u=p*k;vec3 q=vec3(.5);col=vec3(0.);
 if(far<.998${phone?'||true':''}){${phone?'q=lookN(u,L,k);':'float f0=GQ<1?.45:.8,f1=GQ<1?.75:.998;if(far<f1){q=lookN(u,L,k);q=mix(q,vec3(.5),smoothstep(f0,f1,far));}'}col=lookC(u,aX,L,k);}
${phone?'':' float f2=GQ<2?far:.35+.65*far;if(f2>.004){vec2 u2=vec2(p.y,-p.x)*k*.137+.37;col=mix(col,lookC(u2,vec2(aX.y,-aX.x),L,k*.137),f2);}'}
${LQ?'':'#ifndef TONE_MAPPING\n if(near>.01&&grain){const mat2 M=mat2(.8,.6,-.6,.8);vec2 u3=M*u*5.3;vec3 d=lin(textureLod(tA,vec3(u3,L),aL+log2(k*5.3)+SZ_).rgb);const vec3 Y=vec3(.3,.55,.15);col*=mix(1.,clamp(dot(d,Y)/uKM[int(L)],.35,2.1),near*.62);q.xy+=(lookN(u3,L,k*5.3).xy*2.-1.)*near*.35;}\n#endif'}
 col*=G.rgb;nh=vec4((q.xy*2.-1.)*(1.-far*.75),q.z*.7+.3,0.);}
void lay9(){vec2 p=vW.xz,uv=(p/3.+512.5)/1024.;vec4 a=texture(tO1,uv),b=texture(tO2,uv),g=texture(tG,uv);vec3 N;N.xz=g.xy*2.-1.;N.xz*=abs(N.xz)*1.0+.0;N.y=sqrt(max(.02,1.-dot(N.xz,N.xz)));N=normalize(N);
 float dist=length(vW-cameraPosition),near=1.-smoothstep(4.,NEAR_,dist),far=smoothstep(${phone?'14.':'(GQ<1?24.:14.)'},FAR_,dist),mac=slow(p*.0031,.0031,dist),mic=slow(p*.021+.3,.021,dist),sl=length(N.xz)/N.y;
 // of the ten kinds of ground only the three strongest can show at one point: they are found first, and only their pictures are read.
 // (a walk over all nine with tables was more than half of the whole frame)
 float w0=max(0.,1.-dot(a,vec4(1.))-dot(b.rgb,vec3(1.)));
 float rk=smoothstep(.72+b.r*.7+a.b*.15,1.02+b.r*.9+a.b*.15,sl+(mic-.5)*.55),pt=g.w*smoothstep(.12,.62,g.w+(mic-.5)*.6),lf=(1.-rk)*(1.-pt);
 // moss lies in patches of its own over the needles and the leaves: the picture of the floor repeats every four metres, the patches never do. mossAt() knows the same patches
 float mo=mac*.6+mic*.4,m1=a.r*smoothstep(MOSS0,MOSS1,mo),m2=a.g*smoothstep(MOSS0+.035,MOSS1+.035,mo);vec3 B3=vec3(0.),K3=vec3(0.);
#define PUT(v,id) {float x=v;if(x>B3.x){B3=vec3(x,B3.xy);K3=vec3(id,K3.xy);}else if(x>B3.y){B3.yz=vec2(x,B3.y);K3.yz=vec2(id,K3.y);}else if(x>B3.z){B3.z=x;K3.z=id;}}
 PUT(w0*lf,0.)PUT((a.r-m1)*lf,1.)PUT((a.g-m2)*lf,2.)PUT((m1+m2)*lf,9.)PUT(a.b*lf,3.)PUT(a.a*lf+pt*(1.-rk),5.)PUT(b.r*lf,6.)PUT(b.g*lf,7.)PUT(b.b*lf,8.)
 // a kind so much weaker than the strongest never shows
 float wm=max(.03,max(B3.x,rk)-BAND_);slant(dFdx(vW).xz,dFdy(vW).xz);vec3 c0=vec3(0.),c1=c0,c2=c0,cr=c0;vec4 q0=vec4(0.),q1=q0,q2=q0;float hr=0.;
 if(B3.x>wm)kind(p,K3.x,near,far,true,c0,q0);if(B3.y>wm)kind(p,K3.y,near,far,GQ>1||B3.y>wm+.1,c1,q1);if(B3.z>wm)kind(p,K3.z,near,far,GQ>1,c2,q2);
 if(rk>.03){vec3 rn=vec3(0.);
#if ${PLAIN}
vec4 r=rockTri(vW,N,.085,4.,rn),q=r;vec3 r2=rn*.4;
#else
vec3 r2;vec4 q=rockTri(vW+7.,N,.019,4.,r2),r=q;if(far<.998)r=rockTri(vW,N,.085,4.,rn);
#endif
cr=mix(r.rgb,q.rgb,.45)*1.5*mix(.8,1.25,mac);cr=mix(cr,cr*vec3(1.9,1.35,.86),smoothstep(.1,.5,a.b));cr=mix(cr,cr*vec3(.5,.45,.47),smoothstep(.1,.6,b.g));hr=r.a*.7+.3;N=normalize(N+(rn*(1.-far*.6)+r2*.9)*rk*.85);}
 vec4 e=vec4(B3.x>wm?B3.x+q0.z*.35:0.,B3.y>wm?B3.y+q1.z*.35:0.,B3.z>wm?B3.z+q2.z*.35:0.,rk>.03?rk+hr*.35:0.);float mx=max(max(e.x,e.y),max(e.z,e.w))-.16;e=max(e-mx,0.);e/=e.x+e.y+e.z+e.w;gC=c0*e.x+c1*e.y+c2*e.z+cr*e.w;vec2 t=q0.xy*e.x+q1.xy*e.y+q2.xy*e.z;
 gC*=mix(.72,1.3,mac)*mix(.86,1.14,mic);gC=mix(gC,gC*vec3(1.22,1.06,.7),w0*lf>.02?smoothstep(.55,.85,slow(p*.0013+.6,.0013,dist))*w0*lf:0.);
 // under the far woods it is dark and green
 float sh=b.a*smoothstep(${LQ?'260.,520.':'620.,1150.'},dist);gC=mix(gC,vec3(.024,.042,.016)*(.7+.9*mic),sh*.85);gC*=mix(1.,.72,b.a*(1.-far));
 gC*=.45+.75*g.z;float wet=smoothstep(.75,.05,vW.y+(mic-.5)*.6);gR=mix(.96,.42,wet);gC*=mix(1.,.52,wet);gN=normalize(vec3(N.x+t.x*.85,N.y,N.z+t.y*.85));}
float cloudS(){vec2 q=vW.xz*.00042+vec2(uT*.0021,uT*.0012);return mix(1.,smoothstep(.36,.62,textureLod(tW,q,0.).r*.65+textureLod(tW,q*2.7,1.).r*.35)*.55+.45,1.-uNight);}
`+FOGGED(s.fragmentShader).replace('#include <map_fragment>','lay9();diffuseColor.rgb=gC*cloudS();').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(gN,0.)).xyz);vec3 nonPerturbedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <normal_fragment_maps>','')};return m}
// ---- tiles of ground: the nearer, the finer
const TS=192,LV=[96,48,24,12],LD=LQ?[150,340,800]:[260,560,1150],IDX=[];
function idx(q){const n=q+1,a=[],e=[];for(let j=0;j<q;j++)for(let i=0;i<q;i++){const o=j*n+i;a.push(o,o+n,o+1,o+1,o+n,o+n+1)}const S0=n*n;let k=S0;const side=(f,flip)=>{for(let i=0;i<q;i++){const A=f(i),B=f(i+1),a1=k+i,b1=k+i+1;flip?e.push(A,B,a1,B,b1,a1):e.push(A,a1,B,B,a1,b1)}k+=n};side(i=>i,false);side(i=>q*n+i,true);side(i=>i*n,true);side(i=>i*n+q,false);return new THREE.BufferAttribute(new Uint16Array(a.concat(e)),1)}
// far land is drawn from fewer pieces on the light levels
const GK=()=>phone?1:MINI.on?.12:[.45,.8,1,1.25][part('nature')];
export class Ground{constructor(){this.g=new THREE.Group();this.m=groundMat();this.t=[];this.q=[];for(let j=0;j<16;j++)for(let i=0;i<16;i++)this.t.push({x:(i-8)*TS,z:(j-8)*TS,l:-1,want:-1,m:null})}
  build(t,l){const q=LV[l],n=q+1,s=TS/q,a=new Float32Array((n*n+4*n)*3);let k=0,lo=1e9,hi=-1e9;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=t.x+i*s,z=t.z+j*s,h=l<2?H(x,z):Hq(x,z);a[k++]=x;a[k++]=h;a[k++]=z;if(h<lo)lo=h;if(h>hi)hi=h}
    const sk=(o,d)=>{a[k++]=a[o*3];a[k++]=a[o*3+1]-d;a[k++]=a[o*3+2]},d=3+s*1.2;for(let i=0;i<n;i++)sk(i,d);for(let i=0;i<n;i++)sk(q*n+i,d);for(let i=0;i<n;i++)sk(i*n,d);for(let i=0;i<n;i++)sk(i*n+q,d);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setIndex(IDX[l]||(IDX[l]=idx(q)));g.boundingSphere=new THREE.Sphere(V(t.x+TS/2,(lo+hi)/2,t.z+TS/2),Math.hypot(TS*.71,(hi-lo)/2+d));if(!t.m){t.m=new THREE.Mesh(g,this.m);t.m.receiveShadow=true;t.m.matrixAutoUpdate=false;this.g.add(t.m)}else{t.m.geometry.dispose();t.m.geometry=g}t.l=l;t.m.castShadow=l<1&&hi-lo>14;t.m.visible=hi>-40}
  redo(x,z,r){for(const t of this.t)if(t.x<x+r&&t.x+TS>x-r&&t.z<z+r&&t.z+TS>z-r)t.l=-1}
  // ms: how long it may work now
  update(p,ms){const t0=performance.now();let b=null,bs=0;for(const t of this.t){const dx=Math.max(t.x-p.x,0,p.x-t.x-TS),dz=Math.max(t.z-p.z,0,p.z-t.z-TS),d=Math.hypot(dx,dz);let w=0;while(w<3&&d>LD[w]*GK()*(t.l>=0&&t.l<=w?1.12:1))w++;t.want=w;t.d=d;if(t.m)t.m.renderOrder=1+d*1e-3}const L=this.t.filter(t=>t.l!==t.want).sort((a,b)=>(a.l<0?-1e5:0)+a.d-(b.l<0?-1e5:0)-b.d);let n=0;for(const t of L){this.build(t,t.want);n++;if(performance.now()-t0>ms)break}return L.length-n}}
// ---- water
const WVS=`attribute vec3 aF;varying vec3 vW;varying vec3 vF;uniform float uT;uniform sampler2D tH;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vF=aF;float d=length(p-cameraPosition),dep=p.y-texture2D(tH,(p.xz/3.+512.5)/1024.).r;if(aF.z<.5){float a=.34*smoothstep(260.,30.,d)*smoothstep(.2,7.,dep);p.y+=a*(sin(p.x*.17+uT*1.1)+sin(p.z*.23-uT*.9+p.x*.08)*.8+sin((p.x+p.z)*.41+uT*1.7)*.35);}vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const waterMat=()=>{const m=waterM0(),f=q=>{const k=q>2&&!phone?1:0;if(m.defines.SEEN!==k){m.defines.SEEN=k;m.needsUpdate=true}};f(quality);onQuality(f);return m};
const waterM0=()=>new THREE.ShaderMaterial({defines:{SEEN:0},uniforms:{...Object.fromEntries(['uSun','uSunC','uHor','uZen','uGlow','uNight','uT','uFog','tH','tW','uKing'].map(k=>[k,U[k]])),...PAST,...CU},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:WVS,fragmentShader:`varying vec3 vW,vF;uniform sampler2D tH,tW;uniform vec3 uKing;
#if SEEN
`+SEEN+`#endif
`+AIR+LIT+`void main(){vec2 p=vW.xz;float dep=vW.y-texture2D(tH,(p/3.+512.5)/1024.).r;if(dep<-.6)discard;dep=max(dep,0.);float dist=length(vW-cameraPosition);vec3 a,b;
 if(vF.z>.5&&vF.z<1.5){float t=uT*.55,f0=fract(t),f1=fract(t+.5),k=abs(f0*2.-1.);vec2 fl=vF.xy*3.4;a=mix(texture2D(tW,(p-fl*f0)*.11).rgb,texture2D(tW,(p-fl*f1)*.11+.4).rgb,k);b=mix(texture2D(tW,(p-fl*f0)*.31).rgb,texture2D(tW,(p-fl*f1)*.31+.2).rgb,k);}
 else{a=texture2D(tW,p*.037+vec2(uT*.012,uT*.008)).rgb;b=texture2D(tW,p*.13-vec2(uT*.021,-uT*.013)).rgb;}
 vec2 n=((a.yz-.5)*1.1+(b.yz-.5)*.9)*mix(1.,.35,smoothstep(40.,900.,dist));
#if SEEN
if(vF.z>.2)n*=.5;
#endif
vec3 N=normalize(vec3(n.x,1.,n.y)),I=normalize(vW-cameraPosition);if(cameraPosition.y<vW.y)N=-N;
 float F=.025+.975*pow(1.-max(dot(N,-I),0.),5.);vec3 rf=reflect(I,N);rf.y=abs(rf.y);vec3 sky=skyc(rf);sky=mix(sky,lit(sky,rf,clouds1(rf),dot(rf,uSun)),.75);float day=1.-uNight*.86;
 vec3 li=uSunC*max(uSun.y,.08)*.34+uZen*.6+uHor*.25;vec3 sh=vF.z>1.5?vec3(.05,.62,.60):vec3(.085,.40,.40),de=vF.z>1.5?vec3(.02,.30,.36):vec3(.010,.075,.125);vec3 body=mix(sh,de,1.-exp(-dep*.21))*li;
 float mk=smoothstep(300.,215.,length(p-vec2(800.,-640.)));body=mix(body,vec3(.035,.050,.018)*li*2.2,mk*.9);{float l=dot(sky,vec3(.3,.6,.1));sky=mix(sky,vec3(.62,.72,.42)*l*.62,mk*.86);F*=1.-.35*mk;}
#if SEEN
{vec3 r2=reflect(I,normalize(vec3(n.x*.3,1.,n.y*.3)*sign(cameraPosition.y-vW.y)));if(r2.y>0.){vec4 q=seen(vW,r2,ign(gl_FragCoord.xy+fract(uT*7.)*61.));sky=mix(sky,q.rgb,q.a);}}
#endif
float foam=smoothstep(1.0,.0,dep)*smoothstep(.52,.80,a.r*.5+b.r*.4+.22*sin(dep*8.-uT*1.5+a.r*5.))*(vF.z<.5?1.-mk:.25);foam=max(foam,smoothstep(.16,.0,dep)*.5*(1.-mk*.7));if(vF.z>.5&&vF.z<1.5)foam=max(foam,smoothstep(.25,1.6,length(vF.xy)-.9)*smoothstep(.3,.6,b.r));
 {float r=length(p-uKing.xz);if(abs(vW.y-uKing.y-1.)<2.2)foam=max(foam,smoothstep(.09,.0,abs(fract(r*.75-uT*.9)-.5)*.32)*smoothstep(3.4,.4,r)*.26);}
 float sp=pow(max(dot(rf,uSun),0.),150.)*1.5+pow(max(dot(rf,uSun),0.),40.)*.12;vec3 c=mix(body,sky,F)+uSunC*sp*day;c=mix(c,vec3(.85,.92,.95)*(uSunC*.22+uHor*.55),foam*.85);
 float al=clamp(1.-exp(-dep*(1.05+3.*mk))+F+foam+sp,0.,1.);gl_FragColor=vec4(air(c,vW),al*smoothstep(0.,.10,dep+foam*.05));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
function disc(x,z,y,r,kind,rings=10,seg=48){const p=[0,0,0],a=[],n=seg;for(let i=1;i<=rings;i++)for(let k=0;k<n;k++){const t=k/n*6.2832,q=r*i/rings;p.push(Math.sin(t)*q,0,Math.cos(t)*q)}for(let k=0;k<n;k++)a.push(0,1+k,1+(k+1)%n);for(let i=0;i<rings-1;i++)for(let k=0;k<n;k++){const o=1+i*n,q=(k+1)%n;a.push(o+k,o+n+k,o+q,o+q,o+n+k,o+n+q)}const g=new THREE.BufferGeometry(),f=new Float32Array(p.length);for(let i=2;i<f.length;i+=3)f[i]=kind;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aF',new THREE.BufferAttribute(f,3));g.setIndex(a);const m=new THREE.Mesh(g);m.position.set(x,y,z);return m}
export function waters(){const g=new THREE.Group(),m=waterMat(),add=o=>{o.material=m;o.renderOrder=2;g.add(o);return o};
  // the sea goes with the king; rings grow with the distance
  {const p=[],a=[],f=[],S=LQ?64:112,L=[];for(let r=0,q=2;r<5200;r+=q,q*=1.115)L.push(r);L.push(5200);for(const r of L)for(let k=0;k<S;k++){const t=k/S*6.2832;p.push(Math.sin(t)*r,0,Math.cos(t)*r);f.push(0,0,0)}for(let i=0;i<L.length-1;i++)for(let k=0;k<S;k++){const o=i*S,n=(k+1)%S;a.push(o+k,o+S+k,o+n,o+n,o+S+k,o+S+n)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('aF',new THREE.Float32BufferAttribute(f,3));q.setIndex(a);g.sea=add(new THREE.Mesh(q));g.sea.frustumCulled=false}
  const L=INFO.lake;add(disc(-L[0],L[1],L[2],152,.6,14,64)).geometry.attributes.aF.array.forEach((v,i,a)=>{if(i%3===2)a[i]=.45});for(const p of INFO.pools)add(disc(-p[0],p[1],p[3],p[2],2,6,40));
  for(const r of INFO.rivers){const p=[],f=[],a=[];r.forEach(([e,z,y,w],i)=>{const A=r[Math.max(0,i-1)],B=r[Math.min(r.length-1,i+1)],dx=-(B[0]-A[0]),dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,W=w*1.35,v=1+Math.min(3,Math.max(0,(A[2]-B[2])/l*9));for(const q of[-1,-.4,.4,1]){p.push(-e+uz*q*W,y-.02,z-ux*q*W);f.push(ux*v,uz*v,1)}if(i)for(let k=0;k<3;k++){const o=(i-1)*4+k;a.push(o,o+1,o+4,o+1,o+5,o+4)}});const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('aF',new THREE.Float32BufferAttribute(f,3));q.setIndex(a);add(new THREE.Mesh(q))}
  const lava=new THREE.Mesh(new THREE.CircleGeometry(98,64),new THREE.ShaderMaterial({uniforms:{uT:U.uT,uSun:U.uSun,uSunC:U.uSunC,uHor:U.uHor,uZen:U.uZen,uGlow:U.uGlow,uFog:U.uFog,uNight:U.uNight,tW:U.tW},vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',fragmentShader:'varying vec3 vW;uniform sampler2D tW;'+AIR+NOISE+`void main(){vec2 p=vW.xz*.045;vec2 q=p+vec2(fbm(p+uT*.03),fbm(p-uT*.024+4.))*1.6;float k=abs(fbm(q*1.5+uT*.05)-.5)*2.,c=smoothstep(.01,.17,k),d=texture2D(tW,vW.xz*.03+q*.1).r;vec3 hot=mix(vec3(2.7,1.05,.16),vec3(1.5,.24,.02),smoothstep(0.,.4,k));vec3 col=mix(hot,vec3(.05,.022,.018)*(.6+d)+vec3(.9,.13,.01)*pow(1.-c,.6)*.6+vec3(.35,.04,0.)*d*d,c*.93);gl_FragColor=vec4(air(col,vW),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));lava.rotation.x=-Math.PI/2;lava.position.set(-300,INFO.lava,770);g.add(lava);g.lava=lava;return g}
// ---- the sky
// what the clouds look like in the light of this hour: c is the clear sky behind them
const LIT=CLOUDS+`vec3 lit(vec3 c,vec3 d,vec4 k,float s){float up=max(d.y,0.),day=1.-uNight,f=smoothstep(.0,.16,up),sun=pow(max(s,0.),6.);
 vec3 dark=mix(uZen,uHor,.50)*(.70+.10*day),lt=(uHor*.60+uSunC*.30)*(.42+.58*day)+uGlow*(sun*.75+.06),cl=mix(dark,lt,smoothstep(.10,.92,k.r));cl+=(uSunC*.55+uGlow*.8)*k.b*(.10+sun*1.5)*day;
 cl=mix(mix(c,cl,.55),cl,smoothstep(.02,.30,up));vec3 ci=c+(uHor*.30+uSunC*.13+uGlow*sun*.5)*k.a*day;c=mix(c,ci,f);return mix(c,cl,k.g*f*(.96-.42*uNight));}
`;
export function dome(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{...Object.fromEntries(['uSun','uSunC','uHor','uZen','uGlow','uNight','uT','uFog','uMoon','tW'].map(k=>[k,U[k]])),...CU},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;}',fragmentShader:`varying vec3 vD;uniform vec3 uMoon;uniform sampler2D tW;
`+AIR+LIT+`void main(){vec3 d=normalize(vD),c=skyc(d);float s=dot(d,uSun);vec4 k=d.y>-.02?clouds(d):vec4(0.);
 // the sun: a disc, a ring of light round it, a wide warm haze
 if(s>0.&&uNight<1.){float o=1.-k.g*.94;c+=uSunC*(smoothstep(.99955,.9998,s)*9.*o+pow(s,900.)*1.3*o+pow(s,140.)*.20+pow(s,18.)*.045)*(1.-uNight);}
 if(uNight>.02&&d.y>0.){float hz=smoothstep(0.,.3,d.y);
  // the milky way: a slanting band of dust, many faint stars in it
  float band=dot(d,normalize(vec3(.62,.38,-.69)));band=exp(-band*band*11.);float dust=texture2D(tW,d.xz/(d.y+.6)*.55).r;c+=vec3(.20,.24,.38)*band*(.12+.55*smoothstep(.35,.75,dust))*uNight*hz*.42;
  for(int j=0;j<2;j++){float J=float(j);vec2 q=d.xz/(d.y+.35)*(90.+J*85.),i=floor(q),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2))+J*4.)*43758.5),e=.93-.10*J*band;vec3 tint=mix(vec3(1.,.82,.64),vec3(.70,.84,1.),fract(r*311.));c+=tint*step(e,r)*smoothstep(.17,.02,length(f-(vec2(fract(r*77.),fract(r*131.))-.5)*.6))*(.45+.55*sin(uT*2.+r*90.)*sin(uT*1.3+r*50.))*uNight*hz*(r*r*(2.2-1.2*J));}
  // northern lights: green at the foot, violet above
  float g=k.a*uNight;c+=(mix(vec3(.05,.95,.42),vec3(.42,.16,.85),smoothstep(.25,.85,d.y+(1.-k.a)*.25))*g*g*.62+vec3(.02,.20,.14)*g*.35)*hz;
  float m=dot(d,uMoon);if(m>.97){vec3 a=normalize(cross(uMoon,vec3(0.,1.,0.))),b=cross(a,uMoon);vec2 u=vec2(dot(d,a),dot(d,b))*34.;float l=length(u),md=smoothstep(1.,.95,l),sea=texture2D(tW,u*.16+.3).r*.6+texture2D(tW,u*.41+.7).r*.4;c=mix(c,vec3(.95,.93,.86)*(.45+.85*smoothstep(.2,.75,sea))*(1.-.22*l*l),md*uNight);}
  c+=vec3(.25,.32,.45)*(pow(max(m,0.),260.)*.5+pow(max(m,0.),24.)*.07)*uNight;}
 if(d.y>.0)c=lit(c,d,k,uNight>.5?dot(d,uMoon):s);
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new THREE.Mesh(new THREE.SphereGeometry(3000,40,24),m);o.frustumCulled=false;o.renderOrder=40;o.onBeforeRender=()=>wake(U);wake(U);return o}
// ---- the clock: one island day lasts 24 minutes, the night is short
const C=h=>new THREE.Color(h),K=[{e:-.22,z:C(0x050914).multiplyScalar(.9),h:C(0x0e1a30),g:C(0x000000),s:C(0x5f80c8),i:.75,a:C(0x2c4268),b:C(0x1c2028),k:2.5,f:1/1250},{e:-.02,z:C(0x141d40),h:C(0xb0522c),g:C(0xff6a2a).multiplyScalar(1.5),s:C(0xff7a3a),i:.5,a:C(0x5a5a88),b:C(0x54403a),k:2.1,f:1/1350},{e:.16,z:C(0x325488),h:C(0xd89a68),g:C(0xffa858).multiplyScalar(1.2),s:C(0xffb870),i:3.6,a:C(0x98aad0),b:C(0x74624c),k:1.75,f:1/1500},{e:.5,z:C(0x2e66a6),h:C(0x9cc4dc),g:C(0xffe0b0).multiplyScalar(.6),s:C(0xffecc8),i:4.2,a:C(0xa8c6f0),b:C(0x7e7662),k:1.72,f:1/1850}];
export function clock(t){t=((t%1)+1)%1;const day=.68,a=t<day?t/day*Math.PI:Math.PI+(t-day)/(1-day)*Math.PI,e=Math.sin(a),x=Math.cos(a);let i=0;while(i<2&&e>K[i+1].e)i++;const A=K[i],B=K[i+1],k=cl((e-A.e)/(B.e-A.e),0,1);
  U.uZen.value.copy(A.z).lerp(B.z,k);U.uHor.value.copy(A.h).lerp(B.h,k);U.uGlow.value.copy(A.g).lerp(B.g,k);U.uNight.value=ss(.04,-.16,e);U.uFog.value=A.f+(B.f-A.f)*k;const night=e<-.05;U.uSun.value.set(x*.86,night?Math.max(.42,-e*.8):Math.max(e,.05)*.92,.42*(night?-1:1)).normalize();U.uMoon.value.set(x*.86,Math.max(.42,-e*.8),-.42).normalize();const dip=Math.min(1,Math.abs(e+.05)*14);
  sun.color.copy(A.s).lerp(B.s,k);sun.intensity=(A.i+(B.i-A.i)*k)*dip;U.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity*.42);hemi.color.copy(A.a).lerp(B.a,k);hemi.groundColor.copy(A.b).lerp(B.b,k);hemi.intensity=A.k+(B.k-A.k)*k;return{e,night:U.uNight.value}}
// the square of shadows lies mostly before the eye, not behind it: so it can be smaller and every shadow is finer at the same price.
// It moves in whole points of its own picture, counted from an anchor near the king, and the edges of shadows stand still
const sA=V(),sP=V(),sX=V(),sY=V(),sF=V();export function shade(p,wide,ahead=0){const s=wide,q=s*2/(sun.shadow.mapSize.x||2048),d=U.uSun.value,c=sun.shadow.camera;if(c.right!==s||c.far!==420){c.left=c.bottom=-s;c.right=c.top=s;c.near=2;c.far=420;c.updateProjectionMatrix()}
  sP.copy(p);if(ahead){cam.getWorldDirection(sF);sF.y=0;sP.addScaledVector(sF,ahead)}if(sA.distanceToSquared(sP)>8100)sA.copy(sP);sX.set(d.z,0,-d.x).normalize();sY.crossVectors(d,sX);sF.subVectors(sP,sA);const a=sF.dot(sX),b=sF.dot(sY);sP.addScaledVector(sX,Math.round(a/q)*q-a).addScaledVector(sY,Math.round(b/q)*q-b);
  sun.target.position.copy(sP);sun.position.copy(sP).addScaledVector(d,190);sun.target.updateMatrixWorld()}

export async function decode(say){const A=window.ISLE;const [h,o,d,p]=await Promise.all([raw(A.h),raw(A.o),raw(A.d),raw(A.p)]);say(.12);await nap();INFO=A.info;if(!INFO.places.some(p=>p.id==='queen'))INFO.places.push({id:'queen',t:'Омут Королевы',e:-850,n:-672,y:0,flat:30,r:30});if(!INFO.places.some(p=>p.id==='sand'))INFO.places.push({id:'sand',t:'Могила без имени',e:884,n:-138,flat:34,r:34});if(!INFO.places.some(p=>p.id==='siren'))INFO.places.push({id:'siren',t:'Поющая отмель',e:1224,n:110,flat:34,r:36});if(!INFO.places.some(p=>p.id==='root'))INFO.places.push({id:'root',t:'Красная поляна',e:335,n:-205,flat:34,r:34});if(!INFO.places.some(p=>p.id==='yard'))INFO.places.push({id:'yard',t:'Двор драконоборцев',e:-496,n:185,flat:28,r:28});hg=new Float32Array(N*N);
  {const n=N*N,q=new Int32Array(n);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){let v=h[k]|h[k+n]<<8;v=(v>>>1)^-(v&1);q[k]=(v<<16>>16)+(i?q[k-1]:0)+(j?q[k-N]:0)-(i&&j?q[k-N-1]:0);hg[k]=q[k]*.015-50}mirror(hg,N)}
  // the singing shoal: flat, knee deep, with three stone islands to climb
  {const X0=-1224,Z0=110,A0=Math.PI/2-.12;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i-N/2)*3,z=(j-N/2)*3,r=Math.hypot(x-X0,z-Z0);if(r>50)continue;const k=ss(50,31,r),q=j*N+i;let y=-.5+.1*Math.sin(x*.31)*Math.cos(z*.27);for(let n=0;n<3;n++){const a=(n+.5)/3*6.2832,u=Math.sin(a)*20,w=Math.cos(a)*20,cx=X0+Math.sin(A0)*w+Math.cos(A0)*u,cz=Z0+Math.cos(A0)*w-Math.sin(A0)*u,d=Math.hypot(x-cx,z-cz);y+=3.6*ss(7.4,2.4,d)}hg[q]+=(y-hg[q])*k}}
  // the red glade by the Tree: level ground, a little higher at the rim
  {const X0=-335,Z0=-205;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i-N/2)*3,z=(j-N/2)*3,r=Math.hypot(x-X0,z-Z0);if(r>52)continue;const k=ss(52,30,r),q=j*N+i,y=19.25+.12*Math.sin(x*.27)*Math.cos(z*.23)+1.1*ss(22,34,r);hg[q]+=(y-hg[q])*k}}
  {const X0=669,Z0=528,X1=496,Z1=185;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i-N/2)*3,z=(j-N/2)*3,q=j*N+i,r=Math.hypot(x-X0,z-Z0),e=Math.hypot(x-X1,z-Z1);
    if(r<52){const a=Math.atan2(x-X0,z-Z0),k=ss(52,35,r),gap=ss(.34,.16,Math.abs(Math.atan2(Math.sin(a+2.5),Math.cos(a+2.5)))),y=486+.16*Math.sin(x*.3)*Math.cos(z*.26)+(1-gap)*(2.6*ss(28.5,33,r)-1.2*ss(33,37,r));hg[q]+=(y-hg[q])*k}
    if(e<48){const k=ss(48,27,e),y=62+.1*Math.sin(x*.3)*Math.cos(z*.26);hg[q]+=(y-hg[q])*k}}}
  O=LAY.map((_,i)=>o.subarray(i*262144,(i+1)*262144));D=WOOD.map((_,i)=>d.subarray(i*262144,(i+1)*262144));P=p;for(const a of[...O,...D])mirror(a,512);mirror(P,N);await nap();
  for(const r of INFO.rivers)for(const [e,z,y,w] of r)for(const i of[-24,0,24])for(const j of[-24,0,24]){const k=rk(-e+i,z+j);let l=RV.get(k);if(!l)RV.set(k,l=[]);l.push([-e,z,y,w])}
  // slopes, hollows, and a picture of both
  SL=new Uint8Array(N*N);const g=new Uint8Array(N*N*4),b=new Float32Array(N*N),t=new Float32Array(N*N),r=5;for(let j=0;j<N;j++){let s=0;for(let i=-r;i<N+r;i++){s+=hg[j*N+cl(i,0,N-1)];if(i>=r*2)s-=hg[j*N+cl(i-2*r-1,0,N-1)];if(i-r>=0&&i-r<N)t[j*N+i-r]=s/(2*r+1)}}for(let i=0;i<N;i++){let s=0;for(let j=-r;j<N+r;j++){s+=t[cl(j,0,N-1)*N+i];if(j>=r*2)s-=t[cl(j-2*r-1,0,N-1)*N+i];if(j-r>=0&&j-r<N)b[(j-r)*N+i]=s/(2*r+1)}}
  await nap();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,gx=(hg[j*N+Math.min(N-1,i+1)]-hg[j*N+Math.max(0,i-1)])/6,gz=(hg[Math.min(N-1,j+1)*N+i]-hg[Math.max(0,j-1)*N+i])/6,l=1/Math.sqrt(1+gx*gx+gz*gz),e=v=>Math.sign(v)*Math.sqrt(Math.abs(v))*.5+.5;SL[k]=Math.min(255,Math.hypot(gx,gz)*64);g[k*4]=e(-gx*l)*255;g[k*4+1]=e(-gz*l)*255;g[k*4+2]=cl(.62+(hg[k]-b[k])*.055,0,1)*255;g[k*4+3]=P[k]*17}
  U.tG.value=tex(g,N,THREE.RGBAFormat,THREE.UnsignedByteType);U.tG.value.generateMipmaps=true;U.tG.value.minFilter=THREE.LinearMipmapLinearFilter;say(.22);await nap();
  const a1=new Uint8Array(1048576),a2=new Uint8Array(1048576);for(let k=0;k<262144;k++){for(let i=0;i<4;i++)a1[k*4+i]=O[i][k]*17;for(let i=0;i<3;i++)a2[k*4+i]=O[4+i][k]*17;a2[k*4+3]=Math.min(255,(D[0][k]+D[1][k]+D[2][k]+D[3][k])*17)}U.tO1.value=tex(a1,512,THREE.RGBAFormat,THREE.UnsignedByteType);U.tO2.value=tex(a2,512,THREE.RGBAFormat,THREE.UnsignedByteType);
  const hf=new Uint16Array(N*N);for(let k=0;k<N*N;k++)hf[k]=THREE.DataUtils.toHalfFloat(hg[k]);U.tH.value=tex(hf,N,THREE.RedFormat,THREE.HalfFloatType);say(.3);await nap();
  const X=A.tx,I=await Promise.all(Object.keys(X).map(async k=>[k,await pic(X[k])])),M=Object.fromEntries(I);say(.5);await nap();U.tA.value=layers([...Array(10)].map((_,i)=>M['t'+i]),phone?512:1024);{const d=U.tA.value.image.data,n=d.length/10,L=v=>{v/=255;return v*v*(v*.305306+.682171)+v*.012523};for(let k=0;k<10;k++){let s=0,c=0;for(let i=k*n;i<(k+1)*n;i+=1996,c++)s+=.3*L(d[i])+.55*L(d[i+1])+.15*L(d[i+2]);KM[k]=Math.max(.004,s/c)}}say(.62);await nap();U.tN.value=layers([...Array(10)].map((_,i)=>M['t'+i+'_n']),phone?256:512);say(.7);await nap();
  const tt=(m,srgb,an=8)=>{const q=new THREE.Texture(m);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.anisotropy=phone?2:an;q.needsUpdate=true;return q};U.tW.value=tt(M.water,false);{const n=M.water.width,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(M.water,0,0);tw={n,d:x.getImageData(0,0,n,n).data}}U.tB.value=tt(M.bark,true);U.tBn={value:tt(M.bark_n,false)};U.tL.value=tt(M.leaves,true);U.tL.value.wrapS=U.tL.value.wrapT=THREE.ClampToEdgeWrapping;window.ISLE.tx=window.ISLE.h=window.ISLE.o=window.ISLE.d=window.ISLE.p=null;say(.75)}
