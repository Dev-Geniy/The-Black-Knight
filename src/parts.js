// ===== a big thing is made of hundreds of small ones: nails, log ends, straps, studs. They are laid in the model from the largest to the smallest,
// so that a house far away can be drawn without what nobody could see at that distance: only the first part of the list goes to the card
import * as THREE from 'three';
const S=new THREE.Sphere(),B=new THREE.Box3();
// L: pieces that will be joined. They are put in order, and the joined model m remembers how large they are
export function sorted(L){let n=0;for(const g of L)n+=g.attributes.position.count;if(n<2400||L.length<12)return null;const q=L.map(g=>{B.setFromBufferAttribute(g.attributes.position);return[g,B.max.distanceTo(B.min)/2]}).sort((a,b)=>b[1]-a[1]),r=new Float32Array(q.length),e=new Uint32Array(q.length);let o=0;q.forEach(([g,s],i)=>{L[i]=g;r[i]=s;e[i]=o+=g.attributes.position.count});return{r,e,n}}
// the same pieces by their place, in squares of s metres
export function squares(L,s){const M=new Map();for(const g of L){B.setFromBufferAttribute(g.attributes.position);const k=Math.floor((B.min.x+B.max.x)/2/s)*4096+Math.floor((B.min.z+B.max.z)/2/s);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(g)}return[...M.values()]}
// dot(): how many points of the screen a thing may take and still be left out
export function makeParts(R,cam,dot){const full=R.renderBufferDirect,api={left:0,all:0,on:true};let f=0,w=-1;
  R.renderBufferDirect=function(k,s,g,m,o,gr){const P=g.parts;if(!P||!api.on||g.index||o.isInstancedMesh||s!==null&&k!==cam||g.drawRange.count!==Infinity||g.attributes.position.count!==P.n)return full.call(this,k,s,g,m,o,gr);
    if(!g.boundingSphere)g.computeBoundingSphere();S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const e=cam.matrixWorld.elements,d=Math.hypot(S.center.x-e[12],S.center.y-e[13],S.center.z-e[14])-S.radius;if(d<6)return full.call(this,k,s,g,m,o,gr);
    // what is that small at this distance, in the measure of the thing itself. A shadow is coarser than the picture
    const c=o.matrixWorld.elements,z=Math.hypot(c[0],c[1],c[2])||1,h=R.getDrawingBufferSize(size).y,lim=d*Math.tan(cam.fov*Math.PI/360)/h*dot()*(s===null?2:1)/z;let a=0,b=P.r.length;while(a<b){const i=a+b>>1;if(P.r[i]>=lim)a=i+1;else b=i}const n=a?P.e[a-1]:0;api.all+=P.n;api.left+=P.n-n;if(!n)return;if(n===P.n)return full.call(this,k,s,g,m,o,gr);g.setDrawRange(0,n);full.call(this,k,s,g,m,o,gr);g.setDrawRange(0,Infinity)};const size=new THREE.Vector2();return api}
