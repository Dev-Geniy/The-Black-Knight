// ===== lamps of the campaign. The video card builds every material anew whenever the number of real lights in the scene changes, and each of
// them costs something in every point of the picture, near or far. So a scene hangs up as many lamps as it likes, they are only marks with a
// colour and a power, and a few real lights, always the same number, go before each picture to those lamps that matter most to the eye
import * as THREE from 'three';
const all=[],real=[],at=new THREE.Vector3(),eye=new THREE.Vector3(),dir=new THREE.Vector3();
export class Lamp extends THREE.Object3D{constructor(color,intensity=1,distance=0,decay=2){super();this.color=new THREE.Color(color);this.intensity=intensity;this.distance=distance;this.decay=decay;this.w=0;this.of=null;all.push(new WeakRef(this))}}
let wide=()=>false,many=()=>0;
// how many more lamps the level of the picture can bear: -1, 0 or 2
export const lampsMany=f=>{many=f};
// f tells whether the campaign is on: then there is one light more
export const lampsWide=f=>{wide=f};
export function hangLamps(scene){for(let i=0;i<5;i++){const l=new THREE.PointLight(0,0,10,1.6);l.matrixAutoUpdate=l.matrixWorldAutoUpdate=false;l.own=null;l.visible=i<2;scene.add(l);real.push(l)}
  const was=scene.onBeforeRender;scene.onBeforeRender=(r,s,c)=>{was.call(scene,r,s,c);share(scene,c)}}
const lit=(o,scene)=>{for(;o;o=o.parent){if(!o.visible)return false;if(o===scene)return true}return false};
export function share(scene,cam){const n=Math.max(1,(wide()?3:2)+many());for(let i=1;i<5;i++)real[i].visible=i<n;dir.set(0,0,-1).transformDirection(cam.matrixWorld);eye.setFromMatrixPosition(cam.matrixWorld).addScaledVector(dir,3);
  const on=[];for(let i=all.length;i--;){const o=all[i].deref();if(!o){all.splice(i,1);continue}if(!(o.intensity>0)||!lit(o,scene)){if(o.of){o.of.own=null;o.of=null}continue}
    o.updateWorldMatrix(true,false);at.setFromMatrixPosition(o.matrixWorld);const d=at.distanceTo(eye),r=o.distance||30,c=o.color;
    // a lamp that already has a light keeps it until another one is clearly stronger
    o.w=o.intensity*(.1+Math.max(c.r,c.g,c.b))*Math.min(1,r/12)/(4+Math.max(0,d-r*.3)**2)*(o.of?1.5:1);on.push(o)}
  if(on.length>n){on.sort((a,b)=>b.w-a.w);for(const o of on.splice(n))if(o.of){o.of.own=null;o.of=null}}
  for(const o of on)if(o.of&&!o.of.visible){o.of.own=null;o.of=null}
  for(const o of on)if(!o.of){const l=real.find((l,i)=>i<n&&!l.own);l.own=o;o.of=l}
  for(const l of real){const o=l.own;if(!o){l.intensity=0;continue}l.color.copy(o.color);l.intensity=o.intensity;l.distance=o.distance;l.decay=o.decay;l.matrixWorld.copy(o.matrixWorld)}}
