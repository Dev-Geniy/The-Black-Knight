// ===== the crest of a fighter on his cloth: worn, half gone, seen only when the light is right. And the flag of the career, drawn for the pages.
import * as THREE from 'three';
import {makeCloth} from './cloth.js';
const RAW=new WeakMap(),/* the cloth as it was before the mark */TX=new Map(),BLANK=(()=>{const t=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;return t})();
// the mark as a grey picture: white where the paint is
export function crestMap(path){if(!path)return BLANK;let t=TX.get(path);if(t)return t;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.save();x.translate(20,20);x.scale(9,9);x.fillStyle='#fff';x.fill(new Path2D(path),'evenodd');x.restore();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(128,128,122,0,7);x.stroke();t=new THREE.CanvasTexture(c);t.anisotropy=4;TX.set(path,t);return t}
// box: where the mark lies on the cloth [middle u, middle v, half width, half height]
export function crestOn(m,box){if(m.userData.crest)return m.userData.crest;const U={uCr:{value:BLANK},uCb:{value:new THREE.Vector4(...box)},uCc:{value:new THREE.Color(.8,.7,.5)},uCk:{value:0}},was=m.onBeforeCompile,key=m.customProgramCacheKey;m.userData.crest=U;RAW.set(m,[was,key]);
 m.onBeforeCompile=(q,r)=>{was.call(m,q,r);Object.assign(q.uniforms,U);q.fragmentShader=`uniform sampler2D uCr;uniform vec4 uCb;uniform vec3 uCc;uniform float uCk;float crA;float crh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float crn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(crh(i),crh(i+vec2(1,0)),f.x),mix(crh(i+vec2(0,1)),crh(i+vec2(1,1)),f.x),f.y);}
`+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec2 c=(vMapUv-uCb.xy)/uCb.zw*.5+.5;crA=0.;if(uCk>0.&&c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.){float w=crn(c*7.)*.5+crn(c*19.)*.3+crn(c*vec2(64.,150.))*.2,f=crn(vec2(c.x*46.,c.y*5.));crA=texture2D(uCr,c).r*uCk*smoothstep(.26,.62,w)*(.55+.45*smoothstep(.25,.6,f))*(1.-.35*smoothstep(.5,0.,c.y));}}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uCc*.42,crA);totalEmissiveRadiance=mix(totalEmissiveRadiance,uCc*.07,crA);')};
 m.customProgramCacheKey=()=>(key?key.call(m):'')+'crest';m.needsUpdate=true;return U}
// paint: the path of the mark or nothing, c: the colour of the fighter; the mark is bone-pale with a breath of it
export function paintCrest(m,box,path,c){const U=crestOn(m,box);U.uCr.value=crestMap(path);U.uCk.value=path?.44:0;U.uCc.value.set(c).lerp(new THREE.Color(1,.93,.78),.62)}
export const CAPE=[.5,.6,.31,.163],TAB=[.5,.45,.43,.117];

// ===== the cloth of those who wear no armour of the king: it hangs from the belt, a long one behind and a narrow one before
// O: a body of lady.js, B: the numbers of its bones, J: where they lie; from: a king whose cloth is taken for the picture; o: {s: her size in the world, y, back, front: how far the belt is, w: widths, l: lengths}
export function makeSash(O,B,J,from,o){const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),F=new THREE.Group();O.g.add(F);const d=J[B.ftL].clone().sub(J[B.shL]).toArray(),leg=q=>({position:J[B['th'+q]].clone().sub(J[B.hips]),joint:O.bones[B['sh'+q]],end:d}),K={legL:leg('L'),legR:leg('R')};
 const piece=(src,w,l,nx,ny,back,box)=>{const g=new THREE.PlaneGeometry(w,l,nx,ny),raw=RAW.get(src.material)||[src.material.onBeforeCompile,src.material.customProgramCacheKey],keep=src.material.userData.crest;delete src.material.userData.crest;const m=src.material.clone();if(keep)src.material.userData.crest=keep;m.onBeforeCompile=raw[0];m.customProgramCacheKey=raw[1];g.translate(0,o.y-l/2,0);if(back){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}const q=new THREE.Mesh(g,m);q.rest=g.attributes.position.array.slice();q.top=o.y;q.len=l;q.frustumCulled=false;q.castShadow=back;q.receiveShadow=true;q.box=box;F.add(q);
  const h={s:o.s,w:back?.22:.10,far:back?.7:.42,at(x,i,out){const a=x*(back?.95:.42);return out.set(Math.sin(a)*(back?o.bx:o.bx*.95),o.y+.004*(i%2),(back?-1:1)*Math.cos(a)*(back?o.back:o.front))},lim(x,y,legAt){const e=Math.min(1,Math.abs(x)/o.bx),c=Math.sqrt(1-e*e*.8);return back?-(o.back*c+(o.bell||0)*(o.y-y))+Math.min(0,legAt(x,y)):o.front*c+(o.bell||0)*(o.y-y)+Math.max(0,legAt(x,y))*.95}};
  return{q,c:makeCloth(q,nx,ny,back?-1:1,F,K,h)}};
 const A=piece(from.cape,o.w[0],o.l[0],14,14,true,CAPE),C=piece(from.tab,o.w[1],o.l[1],6,12,false,TAB),at=()=>{F.position.copy(O.P[B.hips]);F.quaternion.copy(O.Q[B.hips])};
 return{g:F,cape:A.q,tab:C.q,step(dt){at();O.g.updateMatrixWorld(true);const t=performance.now()/1000,w={wx:Math.sin(t*.23)*1.1,wz:Math.cos(t*.31)*.9,floor:0};A.c.step(dt,w);C.c.step(dt,w)},reset(){A.c.reset();C.c.reset()}}}
