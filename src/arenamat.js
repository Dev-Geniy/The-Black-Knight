// ===== what the arenas are made of: stone with moss, snow or fire in it, soft moss of many layers, water, lava. And the trick with the wall:
// what stands between the eye and the kings falls apart into points, as the trees of the island do.
import * as THREE from 'three';
import {tx,noiseTex} from './world.js';
import {fine,fineKey} from './detail.js';
// see: the place the eye looks at, cone: x how wide the hole is there, y 1 when the eye is behind the wall; t: time; red: the last round; k0, k1: the kings
export const AU={uSee:{value:new THREE.Vector3()},uCone:{value:new THREE.Vector2(3,0)},uTime:{value:0},uRed:{value:0},uPulse:{value:0},uK0:{value:new THREE.Vector3()},uK1:{value:new THREE.Vector3()},tNo:{value:null}};
const arm=()=>{if(!AU.tNo.value){/* spots and stains need no sharpness at a low angle: copies without it cost a fraction */const f=t=>{const q=t.clone();q.anisotropy=1;q.needsUpdate=true;return q};AU.tNo.value=f(noiseTex);}};
export const CUTF=`uniform vec3 uSee;uniform vec2 uCone;float cutAt(vec3 w){vec3 q=w-cameraPosition,k=uSee-cameraPosition;float L=length(k);k/=L;float a=dot(q,k),r=length(q-k*a),d=length(q),n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
float R=1.9+uCone.x*clamp(a/L,0.,1.),c=max(uCone.y*smoothstep(R,R*.66,r)*step(a,L)*.975,1.01*smoothstep(mix(2.1,5.4,uCone.y),mix(1.1,3.7,uCone.y),d));return n-c;}`;
// aE of every point: how deep in a joint it lies, how much moss, snow (or, below 0, a puddle) there is, and two slow noises. They are worked out once,
// when the arena is built, so that a point of the picture asks only for the picture of the rock and its relief
const vary='attribute vec4 aE;varying vec4 vAe;varying vec3 vAw;\n',world='#include <project_vertex>\nvAe=aE;vAw=(modelMatrix*vec4(transformed,1.)).xyz;';
// o: tone, moss [colour, colour, how much on level places, how much on walls], snow, carve (a picture of what is cut into the floor), cut, wet (up to what height), ember: fire that shines out of the joints
// low: no gloss at all, the cheapest light
export function stoneMat(o={}){arm();const map=o.map||tx(o.tex||'rock',1),normalMap=o.nor||tx((o.tex||'rock')+'_n'),col=o.color??0xffffff,m=o.low?new THREE.MeshLambertMaterial({color:new THREE.Color(col).multiplyScalar(o.lift??1.34),map,normalMap:o.plain?null:normalMap,vertexColors:true}):new THREE.MeshStandardMaterial({color:col,map,normalMap,vertexColors:true,roughness:o.rough??.92,metalness:0,envMapIntensity:o.env??.34});m.normalScale.setScalar(o.bump??.8);
 const own={uM0:{value:new THREE.Color(o.moss?o.moss[0]:0)},uM1:{value:new THREE.Color(o.moss?o.moss[1]:0)},uMk:{value:new THREE.Vector2(o.moss?o.moss[2]:0,o.moss?o.moss[3]:0)},tCarve:{value:o.carve||null},uCr:{value:o.carveR||7},uRune:{value:new THREE.Color(o.rune??0xff3a14)},uWet:{value:o.wet??-9},uEmb:{value:new THREE.Color(o.ember||0)},uSk:{value:new THREE.Vector3(...(o.sky||[.1,.12,.16]))}};
 const key=['ar',o.moss?1:0,o.snow?1:0,o.carve?1:0,o.cut?1:0,o.wet!==undefined?1:0,o.ember?1:0,o.pool?1:0,o.low?1:0,o.plain?1:0].join('');
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU,own);s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',world);
  s.fragmentShader=`varying vec4 vAe;varying vec3 vAw;uniform vec3 uM0,uM1,uRune,uEmb,uSk;uniform vec2 uMk;uniform float uCr,uWet,uTime,uRed,uPulse;${o.carve?'uniform sampler2D tCarve;':''}float aMs=0.,aSn=0.,aCv=0.;vec2 aCd=vec2(0.);\n${o.cut?CUTF:''}\n`+s.fragmentShader.replace('#include <map_fragment>',`${o.cut?'if(cutAt(vAw)<0.)discard;\n':''}#include <map_fragment>
{float up=clamp(inverseTransformDirection(normalize(vNormal),viewMatrix).y,0.,1.),a=vAe.z,b=vAe.w;vec3 tc=sampledDiffuseColor.rgb;float l=dot(tc,vec3(.3,.5,.2)),g=clamp(l*2.1,0.,1.);
// the picture of the rock gives light and dark, the colour comes from the stone itself
diffuseColor.rgb=diffuse*vColor.rgb*(l*3.1+.16)*mix(vec3(1.),tc/max(l,.02),.10);diffuseColor.rgb*=(.62+.72*a)*(.84+.32*b)*(1.-.45*vAe.x*vAe.x);
${o.carve?`{vec2 q=vAw.xz/(2.*uCr)+.5;if(max(abs(q.x-.5),abs(q.y-.5))<.499){float c0=textureLod(tCarve,q,${o.low?'1.':'0.'}).r;if(c0>.0){${o.low?'':'float e=.0011;aCd=vec2(textureLod(tCarve,q+vec2(e,0.),0.).r-c0,textureLod(tCarve,q+vec2(0.,e),0.).r-c0);'}aCv=c0;diffuseColor.rgb*=1.-.74*c0;}}}`:''}
${o.pool?`{float w=smoothstep(.40,.60,-vAe.y+(g-.5)*.16)*smoothstep(.4,.8,up);aSn=-w;diffuseColor.rgb*=(1.-.44*smoothstep(-.02,.46,-vAe.y+(g-.5)*.2))*(1.-.26*w);${o.low?'float fr=pow(1.-abs(normalize(cameraPosition-vAw).y),3.);diffuseColor.rgb+=uSk*w*(.6+2.2*fr);':''}}`:''}
${o.moss?`{float w=smoothstep(.50,.80,a*.55+b*.45+vAe.x*.17+(1.-up)*smoothstep(1.7,.0,vAw.y)*.16-.06*step(up,.3));aMs=clamp(max(max(vAe.y,0.)*(.55+.9*b),w*mix(uMk.y,uMk.x,up)),0.,1.);aMs*=smoothstep(.12,.55,1.-g+aMs*.6)*(1.+min(aSn,0.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(uM0,uM1,smoothstep(.3,.75,g*.6+b*.5))*(.6+1.3*g),aMs*.94);}`:''}
${o.snow?`{aSn=min(aSn,0.)+smoothstep(.52,.86,up+b*.42-.2+(g-.5)*.2)*max(vAe.y,smoothstep(.36,.62,a*.6+b*.4+.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.62,.70)*(.86+.2*b),max(aSn,0.));}`:''}
${o.wet!==undefined?`{float w=smoothstep(.20,.0,vAw.y-uWet-b*.12);diffuseColor.rgb*=1.-.42*w;aSn=-w*.6;${o.low?'':'float u=smoothstep(.03,-.01,vAw.y-uWet);if(u>0.){vec2 q=vAw.xz*1.5;float t=uTime*.7;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.7+t),cos(q.x*1.5-t*1.1))*.55;}float c=pow(1.-abs(sin(q.x+q.y)*cos(q.x-q.y)),7.);diffuseColor.rgb*=vec3(.77,.92,.89)*(1.+c*.9*u);}'}}`:''}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,max(aMs,0.));if(aSn<-.55)roughnessFactor=.09;/* no half gloss at the rim: it would shine as a white thread */')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{${o.carve&&!o.low?'normal=normalize(normal-(viewMatrix*vec4(vec3(-aCd.x,0.,-aCd.y)*2.6,0.)).xyz);':''}${o.pool&&!o.low?'if(aSn<0.)normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,smoothstep(0.,.55,-aSn)));':''}
${o.carve?'totalEmissiveRadiance+=uRune*aCv*aCv*(.4+.5*vAe.w)*(1.-aMs)*(uRed*(.55+.2*sin(uTime*2.2+vAw.x*.7))+uPulse*.22);':''}
${o.ember?'{float d=pow(vAe.x,3.)*smoothstep(.16,-.10,vAw.y);float f=.55+.45*sin(uTime*1.3+vAw.x*1.1+sin(vAw.z*.9+uTime*.5)*2.);totalEmissiveRadiance+=uEmb*d*f*(1.+.6*uRed+uPulse*.8);}':''}}`);
  fine(s,m)};m.customProgramCacheKey=()=>key+fineKey(m);return m}
// any plain material may learn to fall apart
export function cutMat(m){const key='cut'+(m.customProgramCacheKey?fineKey(m):'')+m.type;m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU);s.vertexShader='varying vec3 vAw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAw=(modelMatrix*q).xyz;}');s.fragmentShader='varying vec3 vAw;\n'+CUTF+'\n'+s.fragmentShader.replace('#include <map_fragment>','if(cutAt(vAw)<0.)discard;\n#include <map_fragment>');fine(s,m)};m.customProgramCacheKey=()=>key;return m}
// ---- moss (or snow) that lies on the stones: one soft sheet drawn in many thin layers, each layer with fewer and thinner hairs
export function mossMat(o){arm();const m=new THREE.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU,{uM0:{value:new THREE.Color(o.c0)},uM1:{value:new THREE.Color(o.c1)},uM2:{value:new THREE.Color(o.c2)},uLen:{value:o.len},uHair:{value:o.hair},uBase:{value:o.base}});
 s.vertexShader='attribute float aM,aL;uniform float uLen;varying float vM,vL;varying vec3 vAw;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vM=aM;vL=aL;transformed.y+=aL*uLen*smoothstep(.25,.8,aM);transformed.x+=aL*aL*uLen*.35;vAw=transformed;');
 s.fragmentShader='uniform vec3 uM0,uM1,uM2;uniform float uHair,uBase;uniform sampler2D tNo;varying float vM,vL;varying vec3 vAw;\nfloat h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <map_fragment>',`float g=texture2D(tNo,vAw.xz*.9).g,g2=.5+.3*sin(vAw.x*1.3+sin(vAw.z*1.9)*1.2)*sin(vAw.z*1.1+sin(vAw.x*1.6));float keep=vM+(g-.5)*.55+(g2-.5)*.2;if(keep<.30)discard;
vec2 u=vAw.xz*uHair,i=floor(u);float fw=max(fwidth(u.x),fwidth(u.y)),near=smoothstep(.9,.35,fw);float r=h2(i),d=length(fract(u)-.5-(vec2(h2(i+7.),h2(i+3.))-.5)*.5);
float tall=mix(.55+.5*g,r*.75+.35*g,near)*smoothstep(.30,.62,keep);if(vL>tall)discard;if(vL>.02&&near>.05&&d>mix(.9,(1.-vL/tall)*.62+.08,near))discard;
diffuseColor.rgb=mix(mix(uM0,uM1,smoothstep(.28,.72,g2*.7+g*.3+(r-.5)*.3*near)),uM2,smoothstep(.72,.95,g*.6+r*.4*near+.12)*.5)*(uBase+(1.1-uBase)*(vL/max(tall,.1)))*(.62+.42*g+.5*g2);`)};
 m.customProgramCacheKey=()=>'shell';return m}
// ---- snow: soft, white, blue in the shade, with points that glitter as the eye moves
export function snowMat(){arm();const m=new THREE.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU);s.vertexShader='attribute float aM,aL;varying float vM;varying vec3 vAw;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vM=aM+aL*0.;vAw=transformed;');
 s.fragmentShader='uniform sampler2D tNo;varying float vM;varying vec3 vAw;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <map_fragment>',`float g=texture2D(tNo,vAw.xz*.7).g,g2=texture2D(tNo,vAw.xz*3.1).g;if(vM+(g-.5)*.5+(g2-.5)*.22<.30)discard;float edge=smoothstep(.30,.48,vM+(g-.5)*.5);diffuseColor.rgb=mix(vec3(.34,.41,.52),vec3(.60,.66,.74),edge)*(.84+.32*g*g2+.1*g2);
vec3 v=normalize(cameraPosition-vAw);vec3 c=floor(vec3(vAw.xz*70.,dot(v,vec3(9.,7.,5.))*2.));float k=h3(c);diffuseColor.rgb+=vec3(1.4,1.6,2.)*step(.9965,k)*smoothstep(9.,2.,distance(cameraPosition,vAw));`)};m.customProgramCacheKey=()=>'snowy';return m}
const NOI=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
// ---- lava: slow plates of crust with light between them. fall: it runs down a wall
export function lavaMat(fall){const m=new THREE.ShaderMaterial({uniforms:{...AU},side:THREE.DoubleSide,vertexShader:'varying vec3 vAw;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vAw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform float uTime,uRed,uPulse;varying vec3 vAw;varying vec2 u;${CUTF}
${NOI}
void main(){${fall?'if(cutAt(vAw)<0.)discard;vec2 p=vec2(u.x*2.6,u.y*2.6+uTime*.42);float ed=smoothstep(.02,.16,min(u.x,1.-u.x)+.10*(nn(vec2(u.y*7.,u.x*3.))-.5));if(ed<.30)discard;ed=smoothstep(.24,.75,ed);':'vec2 p=vAw.xz*.9;float ed=1.;'}
float t=uTime*.16;vec2 q=p+vec2(nn(p*1.3+t),nn(p*1.3-t+4.))*1.1;float a=nn(q*1.6),b=nn(q*4.1+a*2.);float hot=smoothstep(.30,.75,1.-abs(a-.5)*2.6+.35*b-.15)*ed;hot*=.8+.25*sin(uTime*1.1+a*7.);
vec3 c=mix(vec3(.05,.008,.004),vec3(.95,.13,.015),smoothstep(.05,.5,hot));c=mix(c,vec3(2.3,.95,.18),smoothstep(.5,1.,hot));gl_FragColor=vec4(c*(1.+uPulse*.5+uRed*.25),1.);
#include <colorspace_fragment>
}`});return m}
// ---- shallow water: the sky and the fires in it, rings where the kings walk. D: the arena, fires: where they burn
export function waterMat(D,fires,low){const v=a=>({value:new THREE.Vector3(...a)}),K=D.sky;return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...AU,uTop:v(K.top),uHor:v(K.hor),uM:v(K.moon),uMc:v(K.mc),uF:{value:fires.map(f=>new THREE.Vector3(...f))},uFc:{value:new THREE.Color(D.fire)}},vertexShader:'varying vec3 vAw;void main(){vec4 w=modelMatrix*vec4(position,1.);vAw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform vec3 uTop,uHor,uM,uMc,uK0,uK1,uFc,uF[${fires.length}];uniform float uTime,uRed,uPulse;varying vec3 vAw;
${NOI}
vec2 ring(vec3 k){vec2 d=vAw.xz-k.xz;float r=length(d)+.001,a=smoothstep(3.6,.3,r)*sin(r*9.-uTime*7.);return d/r*a*.16;}
void main(){vec3 V=cameraPosition-vAw;float L=length(V);V/=L;vec2 p=vAw.xz;float t=uTime,f=smoothstep(26.,4.,L);vec2 n=vec2(nn(p*2.1+t*.5)-nn(p*2.1+vec2(.35,0.)+t*.5),nn(p*2.1+t*.5)-nn(p*2.1+vec2(0.,.35)+t*.5))*.35*(.4+.6*f)+vec2(nn(p*6.-t*.8)-.5,nn(p*6.3+t*.7+9.)-.5)*.07*f+ring(uK0)+ring(uK1);
vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(-V,N);R.y=abs(R.y);float fr=.04+.96*pow(1.-max(dot(N,V),0.),4.);vec3 sk=mix(uHor*1.05,uTop,smoothstep(.0,.55,R.y));float s=max(dot(R,normalize(uM)),0.);sk+=uMc*(pow(s,320.)*5.+pow(s,24.)*.35);
/* the dark wall stands in the water too */sk=mix(vec3(.13,.10,.08),sk,smoothstep(.10,.24,R.y+.03*nn(p*3.)));
vec3 g=vec3(0.);${low?'':`for(int i=0;i<${fires.length};i++){vec3 q=normalize(uF[i]-vAw);float k=max(dot(normalize(R*vec3(1.,.55,1.)),normalize(q*vec3(1.,.55,1.))),0.);g+=uFc*pow(k,260.)*.75;}`}
sk=mix(sk,sk*vec3(1.7,.45,.4),uRed);float a=clamp(fr*1.15+.26,0.,.93);vec3 c=mix(vec3(.05,.13,.12),sk,clamp(fr*1.5,0.,1.))+g*(1.+uPulse);gl_FragColor=vec4(c,clamp(a+dot(g,vec3(.4)),0.,1.));
#include <colorspace_fragment>
}`})}
