// ===== close to the eye the world gets finer: grains and pores on every wall, board and plate, and real depth between stones.
// It fades out a few steps away. Phones never carry this code.
import * as THREE from 'three';
const TX=window.TX||{},phone=matchMedia('(pointer:coarse)').matches,rep=THREE.RepeatWrapping,pic=n=>{const t=TX[n]?new THREE.Texture(TX[n]):new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.wrapS=t.wrapT=rep;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
// grains: 0 none, 1 full; depth: how many metres the joints go in, as a share of the numbers below
// true in a shader of the fastest level on a computer, the only one that draws straight to the screen there
export const PLAIN=phone?'0':'defined(TONE_MAPPING)';
// far: how much further than on the middle level the grains and the joints can be seen
export const DET={grain:{value:1},depth:{value:0},far:{value:1}};
const PT={dN:{value:null},dC:{value:null}},HT={},DEEP={road:.05,stone:.042,brick:.036,slate:.022,wood:.012};
const deep=m=>{const n=(m.normalMap.name||'').replace(/_n$/,'');return TX[n+'_h']&&DEEP[n]?n:''};
const fits=m=>!phone&&m.isMeshStandardMaterial&&m.map&&m.normalMap&&m.map.wrapS===rep&&m.normalMap.wrapS===rep&&!m.transparent&&!m.alphaTest;
export const fineKey=m=>fits(m)?'fine'+deep(m):'';
const G='#ifndef TONE_MAPPING\n#undef texture2D\n#define texture2D(s,u) textureGrad(s,u,gX_,gY_)\n#define MTEX(s,u) textureGrad(s,u,gX_*.71,gY_*.71)\n#define vMapUv pU_\n#define vNormalMapUv pU_\n#define vRoughnessMapUv pU_\n#endif\n',E='#ifndef TONE_MAPPING\n#undef MTEX\n#undef vMapUv\n#undef vNormalMapUv\n#undef vRoughnessMapUv\n#undef texture2D\n#define texture2D texture\n#endif\n';
export function fine(s,m){if(!fits(m)||s.fragmentShader.includes('uGrain'))return;if(!PT.dN.value){PT.dN.value=pic('grit_n');PT.dC.value=pic('grit')}const d=deep(m);Object.assign(s.uniforms,{uGrain:DET.grain,uDeep:DET.depth,uFar_:DET.far,...PT});if(d)s.uniforms.dH=HT[d]||(HT[d]={value:pic(d+'_h')});
  let f=s.fragmentShader;const wrap=k=>{f=f.replace(`#include <${k}>`,G+`#include <${k}>\n`+E)};if(d)['map_fragment','roughnessmap_fragment','normal_fragment_maps'].forEach(wrap);
  f=f.replace('#include <map_fragment>','#include <map_fragment>\n//GRAIN').replace('#include <normal_fragment_maps>','#ifndef TONE_MAPPING\n#include <normal_fragment_maps>\n#endif\n//FACET').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n#ifndef TONE_MAPPING\nvec2 pU_=vMapUv,gX_=dFdx(vMapUv),gY_=dFdy(vMapUv);float dist_=length(vViewPosition),dK_=uGrain*smoothstep(15.,2.5,dist_/uFar_),dig_=0.;'+(d?`
{float k=uDeep*smoothstep(13.,6.,dist_/uFar_);if(k>.01){vec3 N=normalize(vNormal)*(gl_FrontFacing?1.:-1.),q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),a=cross(q1,N),b=cross(N,q0),D=-vViewPosition/dist_;float det=dot(q0,a),nv=max(.22,-dot(D,N));
 if(abs(det)>1e-12){vec2 st=vec2(dot(a*gX_.x+b*gY_.x,D),dot(a*gX_.y+b*gY_.y,D))/det/nv*k*${DEEP[d].toFixed(4)};float n=floor(mix(22.,10.,nv)),h=0.,ph=0.,l=0.,pl=0.,lo_=.5*log2(max(1e-12,min(dot(gX_,gX_),dot(gY_,gY_))*4.))+log2(float(textureSize(dH,0).x));for(int i=0;i<22;i++){if(float(i)>=n)break;l=(float(i)+1.)/n;h=1.-textureLod(dH,vMapUv+st*l,lo_).r;if(l>=h)break;ph=h;pl=l;}
 float o=(pl-ph)/min(-1e-4,(pl-ph)-(l-h));l=mix(pl,l,clamp(o,0.,1.));pU_=vMapUv+st*l;dig_=l*k;}}}`:'')+'\n#endif\n');
  f=f.replace('//GRAIN','#ifndef TONE_MAPPING\n{vec2 u=mat2(.8,.6,-.6,.8)*pU_*7.3;float a=texture(dC,u).g,b=texture(dC,u*.31+.4).g;diffuseColor.rgb*=(1.+dK_*((a-.5)*.75+(b-.5)*.5))*(1.-.5*dig_);}\n#endif').replace('//FACET','#if defined(USE_NORMALMAP_TANGENTSPACE)&&!defined(TONE_MAPPING)\n{vec2 u=mat2(.8,.6,-.6,.8)*pU_*7.3,a=texture(dN,u).xy*2.-1.,b=texture(dN,u*2.9+.21).xy*2.-1.,d=(a*.7+b*.5)*mat2(.8,.6,-.6,.8);normal=normalize(normal+tbn*vec3(d*dK_*(1.-.55*metalnessFactor),0.));}\n#endif');
  s.fragmentShader='uniform float uGrain,uDeep,uFar_;uniform sampler2D dN,dC'+(d?',dH':'')+';\n'+f}
const own=o=>Object.prototype.hasOwnProperty.call(o,'onBeforeCompile'),P=THREE.MeshStandardMaterial.prototype;
P.onBeforeCompile=function(s){fine(s,this)};P.customProgramCacheKey=function(){return(own(this)?this.onBeforeCompile.toString():'')+fineKey(this)};
