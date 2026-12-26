// ===== what the arenas are made of: stone with moss, snow or fire in it, soft moss of many layers, water, lava. And the trick with the wall:
// what stands between the eye and the kings falls apart into points, as the trees of the island do.
import * as THREE from 'three';
import {tx,rockTex,noiseTex} from './world.js';
import {fine,fineKey} from './detail.js';
// see: the place the eye looks at, cone: x how wide the hole is there, y 1 when the eye is behind the wall; t: time; red: the last round; k0, k1: the kings
export const AU={uSee:{value:new THREE.Vector3()},uCone:{value:new THREE.Vector2(3,0)},uTime:{value:0},uRed:{value:0},uPulse:{value:0},uK0:{value:new THREE.Vector3()},uK1:{value:new THREE.Vector3()},tRock:{value:null},tNo:{value:null}};
const arm=()=>{if(!AU.tNo.value){AU.tNo.value=noiseTex;AU.tRock.value=rockTex}};
export const CUTF=`uniform vec3 uSee;uniform vec2 uCone;float cutAt(vec3 w){vec3 q=w-cameraPosition,k=uSee-cameraPosition;float L=length(k);k/=L;float a=dot(q,k),r=length(q-k*a),d=length(q),n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
float R=1.9+uCone.x*clamp(a/L,0.,1.),c=max(uCone.y*smoothstep(R,R*.66,r)*step(a,L)*.975,1.01*smoothstep(mix(2.1,5.4,uCone.y),mix(1.1,3.7,uCone.y),d));return n-c;}`;
const vary='attribute vec2 aE;varying vec2 vAe;varying vec3 vAw;\n',world='#include <project_vertex>\nvAe=aE;vAw=(modelMatrix*vec4(transformed,1.)).xyz;';
// o: tone, moss [colour, colour, how much on level places, how much on walls], snow, carve (a picture of what is cut into the floor), cut, wet (up to what height), ember: fire that shines out of the joints
export function stoneMat(o={}){arm();const m=new THREE.MeshStandardMaterial({color:o.color??0xffffff,map:o.map||tx(o.tex||'rock',1),normalMap:o.nor||tx((o.tex||'rock')+'_n'),vertexColors:true,roughness:o.rough??.92,metalness:0,envMapIntensity:o.env??.34});m.normalScale.setScalar(o.bump??.8);
 const own={uM0:{value:new THREE.Color(o.moss?o.moss[0]:0)},uM1:{value:new THREE.Color(o.moss?o.moss[1]:0)},uMk:{value:new THREE.Vector2(o.moss?o.moss[2]:0,o.moss?o.moss[3]:0)},tCarve:{value:o.carve||null},uCr:{value:o.carveR||7},uRune:{value:new THREE.Color(o.rune??0xff3a14)},uWet:{value:o.wet??-9},uEmb:{value:new THREE.Color(o.ember||0)}};m.u=own;
 const key=['ar',o.moss?1:0,o.snow?1:0,o.carve?1:0,o.cut?1:0,o.wet!==undefined?1:0,o.ember?1:0,o.pool?1:0].join('');
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU,own);s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',world);
  s.fragmentShader=`varying vec2 vAe;varying vec3 vAw;uniform sampler2D tRock,tNo${o.carve?',tCarve':''};uniform vec3 uM0,uM1,uRune,uEmb;uniform vec2 uMk;uniform float uCr,uWet,uTime,uRed,uPulse;float aMs=0.,aSn=0.,aCv=0.;vec2 aCd=vec2(0.);\n${o.cut?CUTF:''}\n`+s.fragmentShader.replace('#include <map_fragment>',`${o.cut?'if(cutAt(vAw)<0.)discard;\n':''}#include <map_fragment>
{vec3 gn=inverseTransformDirection(normalize(vNormal),viewMatrix);float up=clamp(gn.y,0.,1.);vec2 p=vAw.xz*vec2(.31,.27)+vAw.y*vec2(.23,.41);
float a=texture2D(tNo,p*.19).g,b=texture2D(tNo,p*.83+.3).g;
{/* the picture of the rock gives light and dark, the colour comes from the stone itself */vec3 tc=texture2D(map,vMapUv).rgb;float l=dot(tc,vec3(.3,.5,.2)),big=dot(texture2D(tRock,p*.52).rgb,vec3(.34));diffuseColor.rgb=diffuse*vColor.rgb*(l*3.1+.16)*mix(vec3(1.),tc/max(l,.02),.10)*(.55+1.7*big);}diffuseColor.rgb*=.66+.6*a;diffuseColor.rgb*=1.-.45*vAe.x*vAe.x;
// rain has run down the walls
diffuseColor.rgb*=1.-.4*(1.-up)*smoothstep(.5,.7,texture2D(tNo,vec2(p.x*2.3+p.y*.2,vAw.y*.05)).g)*smoothstep(.1,1.6,vAw.y);
${o.carve?`{vec2 q=vAw.xz/(2.*uCr)+.5;if(max(abs(q.x-.5),abs(q.y-.5))<.499&&up>.4){float e=.0011;float c0=texture2D(tCarve,q).r;aCd=vec2(texture2D(tCarve,q+vec2(e,0.)).r-c0,texture2D(tCarve,q+vec2(0.,e)).r-c0);aCv=c0;diffuseColor.rgb*=1.-.6*c0;}}`:''}
${o.pool?`{float w=smoothstep(.35,.62,-vAe.y+(texture2D(tNo,p*1.9).g-.5)*.35)*smoothstep(.4,.8,up);aSn=-w;diffuseColor.rgb*=1.-.55*w;}`:''}
${o.moss?`{float w=smoothstep(.50,.80,a*.55+b*.45+vAe.x*.17+(1.-up)*smoothstep(1.7,.0,vAw.y)*.16-.06*step(up,.3));aMs=clamp(max(max(vAe.y,0.)*(.55+.9*b),w*mix(uMk.y,uMk.x,up)),0.,1.);float g=texture2D(tNo,p*5.1).g*.6+texture2D(tNo,p*13.7).g*.4;aMs*=smoothstep(.12,.55,g+aMs*.6)*(1.+min(aSn,0.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(uM0,uM1,smoothstep(.3,.75,g*.7+b*.4))*(.6+1.3*g),aMs*.94);}`:''}
${o.snow?`{aSn=smoothstep(.52,.86,up+b*.42-.2)*max(vAe.y,smoothstep(.36,.62,a*.6+b*.4+.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.96)*(.86+.2*b),aSn);}`:''}
${o.wet!==undefined?`{float w=smoothstep(.22,.0,vAw.y-uWet-b*.12);diffuseColor.rgb*=1.-.5*w;aSn=-w;}`:''}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,max(aMs,0.));if(aSn<0.)roughnessFactor=mix(roughnessFactor,.07,-aSn);')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 wd=vec3(-aCd.x,0.,-aCd.y)*${o.carve?'2.6':'0.'};normal=normalize(normal-(viewMatrix*vec4(wd,0.)).xyz);if(aSn<0.)normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,min(1.,-aSn*1.2)));
${o.carve?'totalEmissiveRadiance+=uRune*aCv*aCv*(.35+.65*texture2D(tNo,vAw.xz*.7).g)*(1.-aMs)*(uRed*(.55+.2*sin(uTime*2.2+vAw.x*.7))+uPulse*.22);':''}
${o.ember?'{float d=vAe.x*vAe.x*smoothstep(1.,-.1,vAw.y*.7);float f=.6+.4*sin(uTime*1.3+vAw.x*1.1+sin(vAw.z*.9+uTime*.5)*2.);totalEmissiveRadiance+=uEmb*d*f*(1.+.6*uRed+uPulse*.8);}':''}}`);
  fine(s,m)};m.customProgramCacheKey=()=>key+fineKey(m);return m}
// any plain material may learn to fall apart
export function cutMat(m){const key='cut'+(m.customProgramCacheKey?fineKey(m):'')+m.type;m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU);s.vertexShader='varying vec3 vAw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAw=(modelMatrix*q).xyz;}');s.fragmentShader='varying vec3 vAw;\n'+CUTF+'\n'+s.fragmentShader.replace('#include <map_fragment>','if(cutAt(vAw)<0.)discard;\n#include <map_fragment>');fine(s,m)};m.customProgramCacheKey=()=>key;return m}
// ---- moss (or snow) that lies on the stones: one soft sheet drawn in many thin layers, each layer with fewer and thinner hairs
export function mossMat(o){arm();const m=new THREE.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,AU,{uM0:{value:new THREE.Color(o.c0)},uM1:{value:new THREE.Color(o.c1)},uM2:{value:new THREE.Color(o.c2)},uLen:{value:o.len},uHair:{value:o.hair}});
 s.vertexShader='attribute float aM,aL;uniform float uLen;varying float vM,vL;varying vec3 vAw;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vM=aM;vL=aL;transformed.y+=aL*uLen*smoothstep(.25,.8,aM);transformed.x+=aL*aL*uLen*.35;vAw=transformed;');
 s.fragmentShader='uniform vec3 uM0,uM1,uM2;uniform float uHair;uniform sampler2D tNo;varying float vM,vL;varying vec3 vAw;\nfloat h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <map_fragment>',`float g=texture2D(tNo,vAw.xz*.9).g,g2=texture2D(tNo,vAw.xz*.21+.4).g;float keep=vM+(g-.5)*.55+(g2-.5)*.3;if(keep<.30)discard;
vec2 u=vAw.xz*uHair,i=floor(u);float fw=max(fwidth(u.x),fwidth(u.y)),near=smoothstep(.9,.35,fw);float r=h2(i),d=length(fract(u)-.5-(vec2(h2(i+7.),h2(i+3.))-.5)*.5);
float tall=mix(.55+.5*g,r*.75+.35*g,near)*smoothstep(.30,.62,keep);if(vL>tall)discard;if(vL>.02&&near>.05&&d>mix(.9,(1.-vL/tall)*.62+.08,near))discard;
diffuseColor.rgb=mix(mix(uM0,uM1,smoothstep(.28,.72,g2*.7+g*.3+(r-.5)*.3*near)),uM2,smoothstep(.72,.95,g*.6+r*.4*near+.12)*.5)*(.30+.80*(vL/max(tall,.1)))*(.62+.42*g+.5*g2);`)};
 m.customProgramCacheKey=()=>'shell';return m}
