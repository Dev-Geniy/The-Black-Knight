import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {puff,scene} from './world.js';
// ===== forged plates over the painted body: every plate is a real curved shell with a raised rim, laid one over another so that dark gaps stay between them
const lite=matchMedia('(pointer:coarse)').matches,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,TX=window.TX||{},cos=Math.cos,sin=Math.sin,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const tex=(k,srgb)=>{const t=new THREE.Texture(TX[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=!!TX[k];return t};
export function rimmed(m,rim,p=3.2){m.onBeforeCompile=s=>{s.uniforms.rim={value:new THREE.Color(rim)};s.fragmentShader='uniform vec3 rim;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),${p.toFixed(2)});totalEmissiveRadiance+=rim*fr;}`)};return m}
const at=(rows,y)=>{let i=0;while(i<rows.length-2&&y<rows[i+1][3])i++;const a=rows[i],b=rows[i+1],k=cl((a[3]-y)/(a[3]-b[3]||1),0,1),L=j=>a[j]+(b[j]-a[j])*k;return{x0:L(4),x1:L(5),z:L(6),rz:L(7)}};
const E=.82,sp=v=>Math.sign(v)*Math.pow(Math.abs(v),E),f=q=>typeof q==='function'?q:()=>q;
function tube(pts,r,closed){const c=new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.4);return new THREE.TubeGeometry(c,Math.max(4,Math.round(pts.length*(lite?.9:1.3))),r,lite?3:5,closed)}
// angle 0 looks forward, growing towards +x; top and bottom edges and the distance from the body are functions of it
function shell(rows,o){const na=o.na||22,nt=o.nt||5,full=o.a1-o.a0>6.28,y0=f(o.y0),y1=f(o.y1),off=f(o.off),pos=[],uv=[],ix=[],[u0,u1]=o.vine?[.01,.49]:[.5+.01,.99],P=(i,j)=>{const a=o.a0+(o.a1-o.a0)*i/na,t=j/nt,y=y0(a)+(y1(a)-y0(a))*t,q=at(rows,y),d=off(t,a),X=sp(sin(a)),Z=sp(cos(a));return V((q.x0+q.x1)/2+X*((q.x1-q.x0)/2+d),y+(o.lift?o.lift(t,a):0),q.z+Z*(q.rz+d))};
  for(let j=0;j<=nt;j++)for(let i=0;i<=na;i++){const p=P(i,j);pos.push(p.x,p.y,p.z);const s=i/na,r=o.rep||1;uv.push(u0+(u1-u0)*(r>1?Math.abs(((s*r)%2)-1):s),1-(o.v0??0)-((o.v1??1)-(o.v0??0))*j/nt)}
  const W=na+1;for(let j=0;j<nt;j++)for(let i=0;i<na;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(full){const n=g.attributes.normal;for(let j=0;j<=nt;j++){const a=j*W,b=a+na,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
  const T=[],r=(o.r||.0042)*.78,row=j=>[...Array(full?na:na+1)].map((_,i)=>P(i,j));T.push(tube(row(nt),r,full));if(o.top)T.push(tube(row(0),r*.8,full));if(!full&&o.sides!==0)for(const i of[0,na])T.push(tube([...Array(nt+1)].map((_,j)=>P(i,j)),r*.8,false));return[g,T]}
// the metals of the king and of his sword
export function kingMetals(){
  const steel=rimmed(new THREE.MeshStandardMaterial({map:tex('karm',1),normalMap:tex('karm_n'),roughnessMap:tex('karm_r'),metalness:.86,roughness:1,envMapIntensity:1.5,side:THREE.DoubleSide,color:0xb2b6c2,emissive:0x9aa2b8,emissiveIntensity:.16}),0x26344e);steel.normalScale.set(1.15,1.15);steel.emissiveMap=steel.map;
  const edge=rimmed(new THREE.MeshStandardMaterial({color:0x4e5058,metalness:.95,roughness:.42,envMapIntensity:1.15,emissive:0x07080b}),0x1c2638),gold=rimmed(new THREE.MeshStandardMaterial({color:0x5e4826,metalness:.95,roughness:.46,envMapIntensity:1.1,emissive:0x080502}),0x2a1c0c),
    dark=new THREE.MeshStandardMaterial({color:0x07070a,roughness:.95,metalness:0,envMapIntensity:.1,side:THREE.DoubleSide}),wool=rimmed(new THREE.MeshStandardMaterial({color:0x17151a,roughness:1,metalness:0,envMapIntensity:.25,side:THREE.DoubleSide,vertexColors:false}),0x1c1e2a,2.2),lea=new THREE.MeshStandardMaterial({color:0x2c1a12,roughness:.7,metalness:.1,envMapIntensity:.5}),core=new THREE.MeshBasicMaterial({color:0xb8420e,fog:false});
  return{steel,edge,gold,lea,core}}
// one mesh for every material of a bone: fewer calls to the video card
export function fuse(bone,keep){const by=new Map();for(const c of[...bone.children])if(c.isMesh&&!c.children.length&&!keep.has(c)&&!Array.isArray(c.material)){(by.get(c.material)||by.set(c.material,[]).get(c.material)).push(c)}
  for(const [m,l] of by){if(l.length<2)continue;const G=mergeGeometries(l.map(c=>{c.updateMatrix();const g=(c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone()).applyMatrix4(c.matrix);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g}));if(!G)continue;const h=new THREE.Mesh(G,m);h.castShadow=l[0].castShadow;for(const c of l)bone.remove(c);bone.add(h)}}
// ===== the sword: a diamond blade with a deep fuller, runes that smoulder in it, a thorned guard
export function forgeSword(mt){const sw=new THREE.Group(),L=1.24,S=26,pos=[],uv=[],ix=[];
  const W=t=>t<.03?.05+.012*(t/.03):t<.86?.062-.016*t:(.048)*(1-Math.pow((t-.86)/.14,1.35)),nick=t=>.0022*Math.max(0,sin(t*173)*sin(t*61+1)-.55);
  for(let j=0;j<=S;j++){const t=j/S,w=Math.max(.0006,W(t)-nick(t)),e=.013*(1-.45*t)*(t>.97?(1-t)/.03:1),fu=t<.72?w*.3:w*.3*Math.max(0,1-(t-.72)/.06),d=t<.72?.55:.55+.45*Math.min(1,(t-.72)/.06),y=.17+t*L;
    // around the blade: edge, bevel, lip of the fuller, floor of the fuller, and back on the other face
    for(const [x,z] of[[-w,0],[-w*.55,e*.8],[-fu,e],[-fu*.8,e*d],[fu*.8,e*d],[fu,e],[w*.55,e*.8],[w,0],[w*.55,-e*.8],[fu,-e],[fu*.8,-e*d],[-fu*.8,-e*d],[-fu,-e],[-w*.55,-e*.8],[-w,0]]){pos.push(x,y,z);uv.push(.75+x*1.6,.02+t*.96)}}
  const n=15;for(let j=0;j<S;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
  const cv=document.createElement('canvas');cv.width=64;cv.height=1024;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,64,1024);c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='square';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<13;i++){const y=90+i*66;c.shadowColor='#f40';c.shadowBlur=9;c.beginPath();c.moveTo(32,y);c.lineTo(32,y+42);const k=1+Math.floor(r()*3);for(let q=0;q<=k;q++){const h=y+r()*36,d=r()<.5?-1:1;c.moveTo(32,h);c.lineTo(32+d*15,h+(r()-.4)*22);if(r()<.4)c.lineTo(32+d*2,h+16)}c.stroke()}
  const rt=new THREE.CanvasTexture(cv);rt.colorSpace=THREE.SRGBColorSpace;const rune=new THREE.MeshBasicMaterial({map:rt,color:0xff4a18,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
  const blade=rimmed(new THREE.MeshStandardMaterial({map:mt.steel.map,normalMap:mt.steel.normalMap,color:0xffffff,metalness:.95,roughness:.3,envMapIntensity:1.9,emissive:0x2a2e38}),0x3a4860,2.6);blade.normalScale.set(.5,.5);
  const add=(G,m,x=0,y=0,z=0)=>{const h=new THREE.Mesh(G,m);h.position.set(x,y,z);sw.add(h);return h};add(g,blade);for(const z of[1,-1]){const p=new THREE.PlaneGeometry(.044,.86);const h=add(p,rune,0,.64,z*.0088);if(z<0)h.rotation.y=PI}
  // guard: two arms that dip towards the blade and end in claws
  for(const q of[-1,1]){const cu=new THREE.CatmullRomCurve3([V(0,.155,0),V(q*.06,.15,0),V(q*.125,.165,0),V(q*.165,.205,0),V(q*.172,.25,0)]),T=new THREE.TubeGeometry(cu,14,.017,6,false),p=T.attributes.position;for(let i=0;i<p.count;i++){const k=Math.min(1,Math.abs(p.getX(i))/.172),c0=cu.getPoint(Math.min(1,k*.92)),w=1-.8*Math.pow(k,2.2);p.setY(i,c0.y+(p.getY(i)-c0.y)*w);p.setZ(i,p.getZ(i)*w*.85)}T.computeVertexNormals();add(T,mt.edge);const th=new THREE.ConeGeometry(.0075,.05,5);const a=add(th,mt.edge,q*.1,.135,0);a.rotation.z=q*2.7;const b=add(new THREE.ConeGeometry(.007,.045,5),mt.gold,q*.062,.185,0);b.rotation.z=-q*.35}
  add(new THREE.OctahedronGeometry(.034),mt.gold,0,.158,0).scale.set(1,1.25,.75);add(new THREE.OctahedronGeometry(.0165),mt.core,0,.158,.021);add(new THREE.OctahedronGeometry(.0165),mt.core,0,.158,-.021);
  add(new THREE.CylinderGeometry(.0165,.0185,.27,8),mt.lea,0,.005,0);for(let i=0;i<9;i++){const t=add(new THREE.TorusGeometry(.0185,.0028,4,10),i%4===0?mt.gold:mt.lea,0,-.115+i*.03,0);t.rotation.set(PI/2+.22,0,0)}
  add(new THREE.SphereGeometry(.026,10,8),mt.edge,0,-.152,0).scale.y=.8;for(let i=0;i<5;i++){const a=i/5*PI*2,t=add(new THREE.ConeGeometry(.0065,.036,4),mt.gold,sin(a)*.021,-.166,cos(a)*.021);t.rotation.set(-cos(a)*-2.4,0,sin(a)*2.4)}add(new THREE.OctahedronGeometry(.017),mt.core,0,-.178,0);
  fuse(sw,new Set());sw.rune=rune;return sw}
