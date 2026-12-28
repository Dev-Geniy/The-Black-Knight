// ===== the mouth of the old cave at the cliff behind Solvik: a shaft among boulders. The ground is not cut: the picture inside
// the ring is worked out for every pixel, so that the walls go down as one looks from the side
import * as THREE from 'three';
import {boulder,rockMat} from './rock.js';
import {rockTex} from './world.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI}=Math;
// the hole is the way into the old barrow behind Solvik (dawn.js MOUND), in front of the hill: one entrance, shut by a hatch that Ulf barred twenty years ago
export const PIT=[-7.8,-45.8];
export function makePit(x,z,H){const g=new THREE.Group(),y=H(x,z),R=1.25;g.position.set(x,y,z);
 const top=.34,m=new THREE.ShaderMaterial({uniforms:{t:{value:rockTex},c:{value:new THREE.Vector3(x,y+top,z)},l:{value:new THREE.Color(.5,.5,.55)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform sampler2D t;uniform vec3 c,l;varying vec3 w;void main(){vec3 o=w-c,d=normalize(w-cameraPosition);float R=${(R*1.12).toFixed(2)};float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz),q=dot(o.xz,o.xz)-R*R,s=(-b+sqrt(max(0.,b*b-a*q)))/max(a,1e-4);vec3 p=o+d*s;float dep=-p.y,an=atan(p.x,p.z);vec3 k=texture2D(t,vec2(an*.8,dep*.35)).rgb*(.7+.3*sin(an*5.+dep*2.));float e=exp(-dep*.85);gl_FragColor=vec4(k*l*e*(.75+.5*sin(an+1.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const disc=new THREE.Mesh(new THREE.CircleGeometry(R*1.12,28),m);disc.rotation.x=-PI/2;disc.position.y=top;g.add(disc);
 // the ring: broken stones that lean into the hole, bigger behind, and a few that rolled away
 const L=[],add=(r,a,d,h,s,sx=1,sy=1)=>{const px=sin(a)*d,pz=cos(a)*d,o=new THREE.Mesh(boulder(r,s,r>.3?2:1));o.position.set(px,H(x+px,z+pz)-y+h,pz);o.rotation.set(s*.7,a+s,s*.4);o.scale.set(sx,sy,1);o.updateMatrix();L.push(o.geometry.applyMatrix4(o.matrix))};
 for(let i=0;i<13;i++){const a=i/13*2*PI+.12*sin(i*5),b=.5+.5*cos(a-4.3);add(.42+.42*b+.08*sin(i*3),a,R+.32+.3*b,.02+.2*b,i+1,1,.72+.5*b)}
 for(let i=0;i<9;i++){const a=4.3+sin(i*2.7)*1.3;add(.5+.5*Math.abs(sin(i*1.9)),a,R+1.3+.9*Math.abs(cos(i*3.1)),.1,i+20,1.1,1.25)}
 for(let i=0;i<8;i++)add(.13+.1*Math.abs(sin(i*7)),i*2.4,2.4+1.8*Math.abs(cos(i*4)),.02,i+40);
 {const o=new THREE.Mesh(mergeGeometries(L),rockMat());o.castShadow=o.receiveShadow=true;g.add(o)}
 // ---- the hatch: a frame of logs round the hole and a lid of oak planks with two iron bands and a ring; it hangs on the far side.
 // shut until Ulf opens it; open, it stands up and leans back over its hinge
 const wd=new THREE.MeshStandardMaterial({color:0x4a3524,roughness:.95}),ir=new THREE.MeshStandardMaterial({color:0x2c2a28,roughness:.5,metalness:.75}),S_=R*1.25,hy=top+.12;
 for(const [x,z,ry] of[[0,S_,PI/2],[0,-S_,PI/2],[S_,0,0],[-S_,0,0]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,S_*2+.4,8),wd);o.rotation.set(PI/2,ry,0);o.rotation.order='YXZ';o.position.set(x,hy-.04,z);o.castShadow=o.receiveShadow=true;g.add(o)}
 const lid=new THREE.Group();lid.position.set(-S_,hy+.02,0);g.add(lid);const LL=S_*2;
 for(let i=0;i<6;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(LL,.08,LL/6-.02),wd);o.position.set(LL/2,.0+.01*((i*7)%3),-LL/2+LL/12+i*LL/6);o.castShadow=o.receiveShadow=true;lid.add(o)}
 for(const x of[.5,LL-.5]){const o=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,LL+.04),ir);o.position.set(x,.055,0);lid.add(o)}
 {const o=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,6,16),ir);o.rotation.x=PI/2;o.position.set(LL-.35,.07,0);lid.add(o)}
 let open=0,want=0;const hatch=v=>{want=v?1:0},step=dt=>{if(open===want)return;open+=(want-open)*Math.min(1,dt*2.4);if(Math.abs(open-want)<.01)open=want;lid.rotation.z=1.95*open};lid.rotation.z=0;
 return{g,m,hatch,step,get open(){return want},now(v){want=open=v?1:0;lid.rotation.z=1.95*open},light(v){m.uniforms.l.value.setRGB(v*.9,v*.9,v)},drop(){g.parent&&g.parent.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());m.dispose()}}}
