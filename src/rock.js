// ===== broken stone and a torn-out trunk: the things giants throw and carry. Cut by planes, covered with the rock itself
import * as THREE from 'three';
import {planar,rockTex,rockN,woodTex,woodB} from './world.js';
const {sin,cos,PI,abs}=Math;
export function boulder(r=1,seed=1,det=4){let sd=seed*7919%2147483647;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,cut=[];for(let i=0;i<13;i++){const v=new THREE.Vector3(rn()-.5,rn()-.5,rn()-.5).normalize();cut.push([v,.7+rn()*.22])}
 const v=new THREE.Vector3(),c=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const [n,d] of cut){const k=v.dot(n);if(k>d)v.addScaledVector(n,(d-k)*.92)}const w=.022*(sin(v.x*9+seed)+sin(v.y*11+seed*2)+sin(v.z*10+seed*3))+.012*sin((v.x+v.y*1.3)*23);v.multiplyScalar((1+w)*r);p.setXYZ(i,v.x,v.y,v.z);const q=.78+.24*sin(v.y/r*3+seed)*.5+w*3;c.push(q,q*.97,q*.93)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return planar(g,.42/r)}
let RM=null,WM=null;
export const rockMat=()=>RM||(RM=new THREE.MeshStandardMaterial({color:0xb4aca2,map:rockTex,normalMap:rockN,roughness:.94,vertexColors:true,envMapIntensity:.4}));
export const barkMat=()=>WM||(WM=new THREE.MeshStandardMaterial({color:0x8a6a4c,map:woodTex,normalMap:woodB,roughness:.95,envMapIntensity:.3}));
// a trunk along Y with stubs of branches and a ragged end
export function trunk(len=7,r=.46){const n=14,m=18,P=[],N=[],U=[],I=[],add=(a,b,r0,r1,wob)=>{const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),L=D.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.clone().normalize()),o=P.length/3,v=new THREE.Vector3();for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m,an=j/n*2*PI,R=(r0+(r1-r0)*t)*(1+wob*(sin(an*5+t*4)*.5+sin(an*3-t*9)*.4)),e=(i===m||i===0)?sin(an*4)*r0*.35:0;v.set(cos(an)*R,L*t+e,sin(an)*R).applyQuaternion(q).add(A);P.push(v.x,v.y,v.z);U.push(j/n*2,L*t*.35);if(i<m&&j<n){const k=o+i*(n+1)+j;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
  for(const i of[0,m]){const k=P.length/3,t=i/m;v.set(0,L*t,0).applyQuaternion(q).add(A);P.push(v.x,v.y,v.z);U.push(.5,.5);for(let j=0;j<n;j++){const x=o+i*(n+1)+j;i?I.push(k,x+1,x):I.push(k,x,x+1)}}};
 add([0,-len/2,0],[0,len/2,0],r*1.12,r*.88,.09);for(let i=0;i<7;i++){const a=i*2.4,y=-len/2+len*(.14+i*.12);add([cos(a)*r*.6,y,sin(a)*r*.6],[cos(a)*(r+.32+.1*(i%3)),y+.3,sin(a)*(r+.32+.1*(i%3))],.12,.06,.05)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
