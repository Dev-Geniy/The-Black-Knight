// ===== what stands behind the king on the title screen: the real island at night, a wide picture taken in the game from the very place where the camera of the menu stands.
// It is thrown like a slide onto a floor and a round wall around that place, so the ground keeps under the feet when the camera sways. The island itself is not loaded for it
import * as THREE from 'three';
import {dotTex} from './world.js';
const TX=1.75,TY=.7,EY=1.15,YAW=Math.atan2(1.75,5.2),UP=.155,D=34;
// the picture has already been through the tone curve of the game, here it is taken back out of it: afterwards it meets the king in the same light
const FS=`uniform sampler2D m;uniform mat4 v;uniform float k,on;varying vec3 w;
const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
void main(){vec3 q=(v*vec4(w,1.)).xyz;vec2 u=vec2(q.x/${TX},q.y/${TY})/max(.02,-q.z)*.5+.5;vec3 c=on>.5?texture2D(m,u).rgb:vec3(.004,.007,.016)*smoothstep(-4.,30.,w.y+6.);
c=min(c,vec3(.985));vec3 y=clamp(inverse(O)*c,0.,.99),a=1.-.983729*y,b=.0245786-.4329510*y,g=-(.000090537+.238081*y);c=max(vec3(0.),inverse(I)*((-b+sqrt(max(vec3(0.),b*b-4.*a*g)))/(2.*a)))*.6/1.15;
gl_FragColor=vec4(c*k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function makeTitle({scene}){let g=new THREE.Group(),U=null,ok=false;g.visible=false;scene.add(g);
 function make(){U={m:{value:null},v:{value:new THREE.Matrix4()},k:{value:0},on:{value:0}};const mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:FS,side:THREE.DoubleSide,fog:false});
  const f=new THREE.CircleGeometry(D+.2,64);f.rotateX(-Math.PI/2);const w=new THREE.CylinderGeometry(D,D,90,64,1,true);w.translate(0,45,0);for(const q of[f,w]){const o=new THREE.Mesh(q,mat);o.frustumCulled=false;g.add(o)}
  // the king and his guard throw their shadows on that ground
  const s=new THREE.PlaneGeometry(26,20);s.rotateX(-Math.PI/2);const sh=new THREE.Mesh(s,new THREE.ShadowMaterial({opacity:.62,fog:false}));sh.position.set(0,.02,-7);sh.receiveShadow=true;g.add(sh);
  const b=new THREE.PlaneGeometry(1,1);b.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({map:dotTex,color:0x000000,transparent:true,opacity:.8,depthWrite:false,fog:false});for(const [x,z,r] of [[0,0,2],...[0,1,2,3].flatMap(i=>[-1,1].map(q=>[q*(1.9+i*.95),-1.6-i*1.1,1.5]))]){const o=new THREE.Mesh(b,m);o.position.set(x,.025,z-5.2);o.scale.set(r,1,r);g.add(o)}
  new THREE.TextureLoader().load('img/title.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;U.m.value=t;U.on.value=1;ok=true},undefined,()=>{ok=true})}
 return{g,
  // h: where the king stands
  show(on,h){g.visible=on;if(!on)return;if(!U)make();const c=new THREE.PerspectiveCamera();g.position.set(h.x,h.y,h.z+5.2);c.position.set(h.x,h.y+EY,h.z+5.2);c.lookAt(h.x-Math.sin(YAW)*20,h.y+EY+UP*20,h.z+5.2-Math.cos(YAW)*20);c.updateMatrixWorld();U.v.value.copy(c.matrixWorld).invert()},
  step(dt){if(U&&ok)U.k.value+=(1-U.k.value)*Math.min(1,dt*3)}}}
