// ===== the window around the hero: whatever stands between the eye and him melts away in points there, right up against him too.
// Trees, houses, fences, rocks and the castle ask for it with thru(m); people, beasts, the ground and the grass never do.
import * as THREE from 'three';
// where his feet are; w: how tall he is, 0: no window at all
export const THRU={value:new THREE.Vector4(0,0,0,0)};
const C=THREE.ShaderChunk;
C.clipping_planes_pars_fragment+='\n#ifdef THRU\nuniform vec4 uThru;\n#endif\n';
// The ray of this point goes on to the hero. h: the place on him it passes closest to, s: how many times further that is than the point itself, g: metres of air between them.
// THRU 1: walls and stones, the window is as wide as he is; 2: leaves and wood, wider near the eye (a leaf may touch him: THRU_LEAF, isleflora.js). What lies lower than his knees stays, or floors would open
C.clipping_planes_fragment+=`
#ifdef THRU
#ifndef THRU_LEAF
#define THRU_LEAF false
#endif
if(uThru.w>0.){vec3 q=(vec4(-vViewPosition,0.)*viewMatrix).xyz,k=uThru.xyz-cameraPosition;float qq=dot(q,q);if(qq<dot(k,k)+9.){
 vec3 h=k;h.y+=clamp(q.y*dot(k.xz,q.xz)/max(dot(q.xz,q.xz),1e-4)-k.y,.35,uThru.w-.25);float s=dot(h,q)/max(qq,1e-6);
 if(s>1.){float g=(s-1.)*sqrt(qq),d=length(h-s*q)/(THRU>1?s:sqrt(s)),c=(1.-smoothstep(.7,THRU>1?2.:1.5,d))*smoothstep(.03,.18,g);if(k.y<0.&&!THRU_LEAF)c*=smoothstep(.1,.4,q.y-k.y);
  if(fract(52.9829189*fract(dot(gl_FragCoord.xy+7.,vec2(.06711056,.00583715))))<c)discard;}}}
#endif
`;
// A lamp that does not reach this point, and a sun that is hidden from it, cost next to nothing: their gloss and glow are not counted at all
{const k='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';C.lights_fragment_begin=C.lights_fragment_begin.split(k).join('if(directLight.color.r+directLight.color.g+directLight.color.b>.0006)'+k)}
export function thru(m,kind=1){if(!m.isShaderMaterial&&!(m.defines&&m.defines.THRU))m.defines={...m.defines,THRU:kind};return m}
THREE.Material.prototype.onBuild=function(o,s){if(!this.defines||!this.defines.THRU)return;s.uniforms.uThru=THRU;
 // the plain materials do not know where their points are
 if(this.isMeshBasicMaterial){s.vertexShader='varying vec3 vViewPosition;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvViewPosition=-mvPosition.xyz;');s.fragmentShader='varying vec3 vViewPosition;\n'+s.fragmentShader}};
// a copy of such a material keeps the window
for(const T of[THREE.MeshStandardMaterial,THREE.MeshLambertMaterial,THREE.MeshBasicMaterial]){const f=T.prototype.copy;T.prototype.copy=function(m){f.call(this,m);if(m.defines&&m.defines.THRU)thru(this,m.defines.THRU);return this}}
