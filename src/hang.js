// ===== what was taken from the seven kings hangs high on the columns of the throne hall: a forged collar round the column,
// a black arm with a dish, a drape under it, and a light of its own behind every trophy
import * as THREE from 'three';
import {trophyModel,trophyLive,TROPHY} from './trophy.js';
import {Kit,B,C,K,T,planar,metalTex,metalN,metalR,dotTex} from './world.js';
const {sin,cos,PI}=Math;export const ORDER=['troll','queen','raven','sand','siren','root','dragon'];
// the column of each: side, distance along the hall. The first ones hang nearest to the throne
export const SPOT=[[-1,-6.8],[1,-6.8],[-1,-1.6],[1,-1.6],[-1,3.6],[1,3.6],[-1,8.8]];const Y=4.55,X=6.6;
export const spotOf=i=>[SPOT[i][0]*(X-1.02),Y,SPOT[i][1]];
let drape=null;function drapeT(){if(drape)return drape;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.beginPath();x.moveTo(0,0);x.lineTo(128,0);x.lineTo(128,200);x.lineTo(64,254);x.lineTo(0,200);x.clip();const g=x.createLinearGradient(0,0,128,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?'#7a0e14':'#45070b');x.fillStyle=g;x.fillRect(0,0,128,256);x.strokeStyle='#c89a48';x.lineWidth=6;x.beginPath();x.moveTo(4,0);x.lineTo(4,198);x.lineTo(64,248);x.lineTo(124,198);x.lineTo(124,0);x.stroke();drape=new THREE.CanvasTexture(c);drape.colorSpace=THREE.SRGBColorSpace;return drape}
export function makeHang(parent){const g=new THREE.Group();parent.add(g);const M=o=>new THREE.MeshStandardMaterial({vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,metalness:.9,...o}),iron=M({roughness:.6}),gold=M({roughness:.45,envMapIntensity:1.5}),dm=new THREE.MeshStandardMaterial({map:drapeT(),side:THREE.DoubleSide,roughness:.85,alphaTest:.5}),slots={};
 const mk=id=>{const i=ORDER.indexOf(id),[q,z]=SPOT[i],h=new THREE.Group(),k=new Kit(),a=new Kit(),r=-q*PI/2;h.position.set(q*X,Y,z);h.rotation.y=r;// inside the group +z looks at the carpet
  k.a(C(.49,.49,.34,20),0x3a3c46,[0,-.62,0]);a.a(T(.5,.028,6,28),0xd2a24a,[0,-.46,0],[PI/2,0,0]).a(T(.5,.028,6,28),0xd2a24a,[0,-.78,0],[PI/2,0,0]);for(let j=0;j<10;j++)k.a(K(.045,.2,4),0x6a6e7a,[sin(j*.628)*.55,-.62,cos(j*.628)*.55],[PI/2,0,-j*.628]);
  k.a(B(.12,.16,.75),0x3a3c46,[0,-.6,.78]).a(B(.08,.1,.85),0x3a3c46,[0,-.92,.72],[-.62,0,0]).a(C(.42,.2,.16,18),0x2c2e36,[0,-.44,1.05]).a(C(.05,.09,.3,8),0x3a3c46,[0,-.62,1.05]);a.a(T(.42,.024,6,30),0xd2a24a,[0,-.36,1.05],[PI/2,0,0]);
  const o=new THREE.Mesh(planar(k.geo(),.9),iron),w=new THREE.Mesh(planar(a.geo(),.9),gold);o.castShadow=true;h.add(o,w);const d=new THREE.Mesh(new THREE.PlaneGeometry(.62,1.5,1,1),dm);d.position.set(0,-1.62,.52);h.add(d);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:TROPHY[id].glow,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));gl.scale.setScalar(2.4);gl.position.set(0,.1,.62);h.add(gl);
  const t=trophyModel(id);t.position.set(0,-.22,1.05);t.scale.setScalar(.92);h.add(t);g.add(h);return slots[id]={h,t,gl}};
 return{g,slots,set(ids){for(const id of ORDER){const on=ids.includes(id);if(on&&!slots[id])mk(id);if(slots[id])slots[id].h.visible=on}},tick(t){for(const id in slots){const s=slots[id];if(!s.h.visible)continue;trophyLive(s.t,t);s.gl.material.opacity=.36+.1*sin(t*1.7+id.length)}}}}
