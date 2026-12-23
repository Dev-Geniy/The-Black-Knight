import * as THREE from 'three';
import {scene,lowOf} from './world.js';
// ===== the whole crowd in a few calls: equal parts of all enemies are drawn together, far ones from simpler parts
const B=new Map(),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere(new THREE.Vector3(),2.6),W=new THREE.Color(1,1,1),K0=new THREE.Color(0,0,0),e=new THREE.Color();
const id=t=>t?t.id:0;
function make(geo,src,cap,own){const m=src.clone();if(own&&m.isMeshStandardMaterial){m.color.set(0xffffff);m.emissive.set(0);m.emissiveIntensity=1;m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 iEm;varying vec3 vEm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEm=iEm;');s.fragmentShader='varying vec3 vEm;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vEm;')};m.customProgramCacheKey=()=>'horde'}
  const g=new THREE.BufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);const em=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);em.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iEm',em);
  const o=new THREE.InstancedMesh(g,m,cap);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);o.instanceColor.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.count=0;o.castShadow=own;o.receiveShadow=own;scene.add(o);return{o,em,cap,geo,src,own}}
function put(geo,mat,mx,own){const k=own?geo.id+'|'+id(mat.map)+'|'+mat.roughness+'|'+mat.metalness:geo.id+'|'+mat.id;let b=B.get(k);if(!b)B.set(k,b=make(geo,mat,24,own));
  if(b.o.count>=b.cap){const n=make(geo,mat,b.cap*2,own);n.o.instanceMatrix.array.set(b.o.instanceMatrix.array);n.o.instanceColor.array.set(b.o.instanceColor.array);n.em.array.set(b.em.array);n.o.count=b.o.count;scene.remove(b.o);b.o.geometry.dispose();b.o.material.dispose();b.o.dispose();B.set(k,b=n)}
  const i=b.o.count++;b.o.setMatrixAt(i,mx);const c=own?mat.color:W;b.o.instanceColor.setXYZ(i,c.r,c.g,c.b);if(own){e.copy(mat.emissive).multiplyScalar(mat.emissiveIntensity);b.em.setXYZ(i,e.r,e.g,e.b)}}
// health bars: one flat mesh for all, only over the wounded
const barM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({fog:false}),320);barM.frustumCulled=false;barM.setColorAt(0,W);barM.count=0;scene.add(barM);const bx=new THREE.Matrix4(),by=new THREE.Matrix4(),dkC=new THREE.Color(0x14060a),rdC=new THREE.Color(0xff5544),ylC=new THREE.Color(0xffb02e);
export function horde(list,cam,far,off){for(const b of B.values())b.o.count=0;let n=0;if(!off){pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
  for(const z of list){const p=z.g.position;sp.center.set(p.x,p.y+1.2,p.z);if(!z.parts)z.parts=[...collect(z)];if(!z.g.visible||!fr.intersectsSphere(sp)){for(const q of z.parts)q.o.visible=false;continue}
    z.g.updateMatrixWorld(true);const low=cam.position.distanceToSquared(p)>far*far;
    for(const q of z.parts){const m=q.o.material;if(q.own&&m.transparent){q.o.visible=true;continue}q.o.visible=false;put(low&&q.low||q.o.geometry,m,q.o.matrixWorld,q.own)}
    if(!z.dead&&z.hp<z.max&&n<318&&z.bar.visible){const k=Math.max(.02,z.hp/z.max);bx.makeScale(.74,.11,1).setPosition(0,0,-.002);barM.setMatrixAt(n,by.multiplyMatrices(z.bar.matrixWorld,bx));barM.setColorAt(n++,dkC);bx.makeScale(.7*k,.07,1).setPosition(-.35*(1-k),0,.004);barM.setMatrixAt(n,by.multiplyMatrices(z.bar.matrixWorld,bx));barM.setColorAt(n++,z.type==='boss'?ylC:rdC)}}}
  barM.count=n;barM.visible=n>0;if(n){barM.instanceMatrix.needsUpdate=true;barM.instanceColor.needsUpdate=true}
  for(const b of B.values()){b.o.visible=b.o.count>0;if(b.o.count){b.o.instanceMatrix.needsUpdate=true;b.o.instanceColor.needsUpdate=true;if(b.own)b.em.needsUpdate=true}}}
function*collect(z){const l=[];z.g.traverse(o=>{if(o.isMesh)l.push(o)});for(const o of l){const own=z.own.includes(o.material);yield{o,own,low:lowOf(o.geometry)}}}
