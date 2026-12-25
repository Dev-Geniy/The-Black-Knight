// ===== the mouth of the old cave at the cliff behind Solvik: a shaft among boulders. The ground is not cut: the picture inside
// the ring is worked out for every pixel, so that the walls go down as one looks from the side
import * as THREE from 'three';
import {boulder,rockMat} from './rock.js';
import {rockTex} from './world.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI}=Math;
export const PIT=[-52,-21];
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
 return{g,m,light(v){m.uniforms.l.value.setRGB(v*.9,v*.9,v)},drop(){g.parent&&g.parent.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());m.dispose()}}}
