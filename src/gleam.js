// ===== what a blade leaves in the air and on the stone, one for every mode: the flash of a cut, sparks where steel drags along the ground, cracks under a heavy landing
import * as THREE from 'three';
const {sin,cos,atan2,min,random,PI}=Math,rnd=(a,b)=>a+random()*(b-a);
// a thin crescent, bright in the middle and nothing at its edges
const cutG=(()=>{const n=16,p=[],x=[],l=[];for(let i=0;i<=n;i++){const u=i/n*2-1,b=1-u*u,w=.1*b,y=.16*b,h=b**.7;p.push(u,y+w*.6,0,u,y,0,u,y-w,0);l.push(0,0,0,h,h,h,0,0,0);if(i<n)for(const q of[i*3,i*3+1])x.push(q,q+1,q+3,q+1,q+4,q+3)}const g=new THREE.BufferGeometry();g.setAttribute('color',new THREE.Float32BufferAttribute(l,3));g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(x);return g})(),discG=new THREE.CircleGeometry(1,24);
let crackT=null;const crackMap=()=>{if(crackT)return crackT;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.lineCap='round';for(let i=0;i<13;i++){let a=i*.483+rnd(-.2,.2),r=8,px=cos(a)*r,py=sin(a)*r;const n=rnd(60,122);while(r<n){const w=5.2*(1-r/n)+.7;r+=rnd(9,18);a+=rnd(-.22,.22);const qx=cos(a)*r,qy=sin(a)*r;for(const [s,q,o]of[['rgba(6,4,4,.92)',w,0],['rgba(210,190,160,.28)',w*.4,1.6]]){g.strokeStyle=s;g.lineWidth=q;g.beginPath();g.moveTo(px+o,py+o);g.lineTo(qx+o,qy+o);g.stroke()}px=qx;py=qy}}return crackT=new THREE.CanvasTexture(c)};
export function makeGleam({scene,cam,FX}){const cuts=[],cracks=[],tip=new THREE.Vector3(),qz=new THREE.Quaternion(),ax=new THREE.Vector3(0,0,1);let n=0,m=0;
 const free=o=>{o.t=1;if(o.parent)scene.remove(o)};
 return{
  // p: where, v: which way the blade went as the king sees it [to his left, up], yaw: where he looks, c: colour, s: size
  cut(p,v,yaw,c,s=1){let o=cuts[n];if(!o){o=cuts[n]=new THREE.Mesh(cutG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));o.renderOrder=9}n=(n+1)%8;const e=cam.matrixWorld.elements,w=cos(yaw)*e[0]-sin(yaw)*e[2]<0?-1:1;o.position.copy(p).lerp(cam.position,.12);o.quaternion.copy(cam.quaternion).multiply(qz.setFromAxisAngle(ax,atan2(v[1],w*v[0])+rnd(-.12,.12)));o.material.color.setRGB(c[0]*2.4,c[1]*2,c[2]*1.8);o.s=s;o.t=0;scene.add(o)},
  crack(x,y,z,s){let o=cracks[m];if(!o){o=cracks[m]=new THREE.Mesh(discG,new THREE.MeshBasicMaterial({map:crackMap(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));o.rotation.x=-PI/2}m=(m+1)%4;o.rotation.z=rnd(0,6.28);o.position.set(x,y,z);o.scale.setScalar(s);o.material.opacity=1;o.t=0;scene.add(o)},
  // steel that touches the ground
  scrape(sword,y,dt){if(random()>dt*70)return;sword.localToWorld(tip.set(0,1.3,0));if(tip.y-y<.34&&tip.y-y>-.4){tip.y=y+.08;FX.sparks(tip,3,[2.8,1.5,.5],2.6,.05,.3)}},
  step(dt){for(const o of cuts)if(o.t<1){o.t+=dt/.17;if(o.t>=1){free(o);continue}const q=o.t;o.scale.set((.6+.75*Math.sqrt(q))*o.s,(1.25-q*.8)*o.s,1);o.material.opacity=1-q*q}for(const o of cracks)if(o.t<1){o.t+=dt/9;if(o.t>=1)free(o);else o.material.opacity=min(1,(1-o.t)*3)}},
  clear(){cuts.forEach(free);cracks.forEach(free)}}}
