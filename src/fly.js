// ===== a flight over the chosen place: a picture of the real island taken from the game together with how far every point of it is.
// The picture is bent by these distances and the camera glides through it. This costs a video card next to nothing, and no board has to be built for it
import * as THREE from 'three';
import {R,sized} from './world.js';
const NEAR=20,FOV=58;// as the pictures were taken, see game.shoot
const VS='uniform sampler2D tZ;uniform vec2 ray;varying vec2 u;varying float f;void main(){u=uv;float d=max(.075,texture2D(tZ,uv).r),z=min(2600.,'+NEAR.toFixed(1)+'/(d*d));vec3 p=vec3((uv*2.-1.)*ray,-1.)*z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 FS='uniform sampler2D tC;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(tC,u).rgb;gl_FragColor=vec4(c*k,1.);\n#include <colorspace_fragment>\n}';
const load=u=>new Promise((r,x)=>new THREE.TextureLoader().load(u,r,undefined,x));
// url(i): the picture; flat: the plain element that shows it where the browser won't let a picture into 3D (a game opened as a file)
export function makeFly({url,flat}){let sc,cam,m,want=-1,cur=-1,next=null,k=0,t=0,ok=location.protocol!=='file:';const got={};
 const ready=()=>{if(sc)return;sc=new THREE.Scene();sc.background=new THREE.Color(0x040507);cam=new THREE.PerspectiveCamera(44,1,.5,4000);m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,toneMapped:false,side:THREE.DoubleSide,uniforms:{tC:{value:null},tZ:{value:null},ray:{value:new THREE.Vector2()},k:{value:0}}});const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1,240,135),m);o.frustumCulled=false;o.visible=false;sc.add(o);sc.o=o};
 const get=i=>got[i]||(got[i]=Promise.all([load(url(i)),load(url(i,'z'))]).then(([c,z])=>{c.colorSpace=THREE.SRGBColorSpace;c.anisotropy=4;z.generateMipmaps=false;z.minFilter=THREE.LinearFilter;return{c,z}}).catch(e=>{delete got[i];throw e}));
 return{get ok(){return ok},
  show(i){if(i===want)return;want=i;flat.style.backgroundImage=`url("${url(i)}")`;flat.classList.toggle('on',!ok);if(ok)get(i).then(q=>{if(want===i){next=q;next.i=i}}).catch(()=>{if(want===i){ok=false;flat.classList.add('on')}})},
  // the neighbours are fetched while nobody waits for them
  near(i){if(ok&&url(i))get(i).catch(()=>{})},
  frame(dt){ready();sized();t+=dt;const U=m.uniforms;k+=((next?0:1)-k)*Math.min(1,dt*(next?9:3));if(next&&(k<.04||cur<0)){U.tC.value=next.c;U.tZ.value=next.z;const a=next.c.image.width/next.c.image.height,h=Math.tan(FOV*Math.PI/360);U.ray.value.set(h*a,h);sc.o.visible=true;cur=next.i;next=null;k=0;t=0}U.k.value=k*.92;
   const A=innerWidth/innerHeight;cam.aspect=A;cam.fov=A<1.2?50:Math.min(46,2*Math.atan(Math.tan(23*Math.PI/180)*1.72/A)*180/Math.PI);cam.updateProjectionMatrix();
   // forward and aside, slowly, there and back again
   const a=t*.13;cam.position.set(Math.sin(a)*5.5,Math.sin(a*.7+.4)*2-.6,1.5-6.5*(1-Math.cos(a*.8)));cam.rotation.set(-.012+.012*Math.sin(a*.6),-Math.sin(a)*.045,-Math.sin(a)*.012);R.setRenderTarget(null);R.autoClear=true;R.render(sc,cam)}}}
