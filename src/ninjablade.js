// the short blades of the ninja: forged steel with a bend and an edge, a groove with light in it, a square guard, a hilt wound with cord, a ring at its end.
// One geometry for all of them (shinobi.js, act6.js). y runs from the hilt to the point, the hilt lies round zero, the edge looks to +z: so it lies in the hand by ninja.js grip()
import * as THREE from 'three';
const {sin,cos,PI,max,min,abs}=Math;
export function ninjaBlade(L=.56,W=.036){const p=[],c=[],ix=[];let v=0;
  // rings of points round a line: at(i) gives [y, z of the middle, points [[x,z],..], colours]
  const skin=(R,close)=>{const n=R[0].q.length,o=v;for(const r of R)for(let i=0;i<n;i++){const [x,z]=r.q[i];p.push(x,r.y,z+(r.z||0));const k=Array.isArray(r.c[0])?r.c[i]:r.c;c.push(...k);v++}for(let j=0;j+1<R.length;j++)for(let i=0;i<n;i++){const a=o+j*n+i,b=o+j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}if(close)for(const [j,f] of[[0,0],[R.length-1,1]]){const a=o+j*n;for(let i=1;i+1<n;i++)f?ix.push(a,a+i+1,a+i):ix.push(a,a+i,a+i+1)}};
  const st=[.66,.69,.75],dk=[.30,.32,.36],ed=[1.05,1.08,1.14],lt=[.2,1.5,2.6],bz=[.42,.27,.12],cd=[.035,.033,.036],cl=[.09,.012,.016];
  // the blade: back, flank, groove, bevel, edge, and the same on the other side
  const N=16,B=[];for(let i=0;i<=N;i++){const t=i/N,y=.088+L*t,w=W*(1-.10*t)*(t>.86?max(.03,1-((t-.86)/.14)**1.6):1),h=.0042*(1-.45*t)*(t>.9?max(.25,1-(t-.9)*5):1),z=-.030*t*t,g=t>.05&&t<.62?1:0,b=-w*.5,e=w*.5,G=g?lt:dk;
    B.push({y:y,z,q:[[0,b],[h,b+w*.10],[h*.96,b+w*.24],[h*(g?.40:.95),b+w*.31],[h*.95,b+w*.38],[h*.90,b+w*.62],[0,e],[-h*.90,b+w*.62],[-h*.95,b+w*.38],[-h*(g?.40:.95),b+w*.31],[-h*.96,b+w*.24],[-h,b+w*.10]],c:[dk,dk,dk,G,dk,st,ed,st,dk,G,dk,dk]})}skin(B,1);
  const box=(y0,y1,a,b,k,z=0,r=.75)=>{const q=[];for(let i=0;i<8;i++){const u=i/8*2*PI+PI/8;q.push([a*max(-1,min(1,sin(u)*1.35)),b*max(-1,min(1,cos(u)*1.35))])}skin([{y:y0,z,q:q.map(x=>[x[0]*r,x[1]*r]),c:k},{y:y0+.002,z,q,c:k},{y:y1-.002,z,q,c:k},{y:y1,z,q:q.map(x=>[x[0]*r,x[1]*r]),c:k}],1)};
  box(.076,.084,.0170,.0300,dk);box(.0835,.089,.0110,.0215,bz);box(.0835,.098,.0070,.0190,st,-.0004);// guard, washer, collar
  // the hilt, wound crosswise: diamonds of dark red show between the cords
  const H=[];for(let i=0;i<=26;i++){const t=i/26,y=-.078+.152*t,q=[],k=[];for(let j=0;j<10;j++){const u=j/10*2*PI,cr=abs(sin(t*PI*6.5+(j%5-2)*.55)),up=cr>.42;q.push([sin(u)*(.0098+(up?.0014:0)),cos(u)*(.0142+(up?.0016:0))]);k.push(up?cd:cl)}H.push({y,q,c:k})}skin(H,1);
  box(-.092,-.076,.0112,.0158,bz);{const o=[];for(let i=0;i<=10;i++){const a=i/10*2*PI;const q=[];for(let j=0;j<6;j++){const u=j/6*2*PI,r=.0085+.0026*cos(u);q.push([.0026*sin(u),cos(a)*r])}o.push({a,q,s:sin(a),r:0})}// a ring at the end
    const n=6,o0=v;for(let i=0;i<=10;i++){const a=i/10*2*PI;for(let j=0;j<n;j++){const u=j/n*2*PI,r=.0085+.0026*cos(u);p.push(.0026*sin(u),-.100+sin(a)*r,cos(a)*r);c.push(...dk);v++}}for(let i=0;i<10;i++)for(let j=0;j<n;j++){const a=o0+i*n+j,b=o0+i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();return f}
// steel, cord and the light in the groove come from the colour of the points; hue: what the light is like
export function bladeStuff(hue=0x2ab4ff){const u={value:new THREE.Color(hue)},m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:1,roughness:.22,envMapIntensity:1.35});
  m.onBeforeCompile=s=>{s.uniforms.uHue=u;s.fragmentShader='uniform vec3 uHue;\n'+s.fragmentShader.replace('#include <color_fragment>','float lit_=step(1.6,vColor.b),cord_=1.-step(.11,max(vColor.r,vColor.b));diffuseColor.rgb*=min(vColor.rgb,vec3(1.));diffuseColor.rgb*=1.-lit_;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.82,cord_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-cord_);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uHue*lit_*2.2;')};m.customProgramCacheKey=()=>'nblade';return m}
