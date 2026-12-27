// ===== the two rags at the belt of the warrior woman: real cloth, torn like the cloak of the king (his own picture of holes and rents, dyed brown).
// Every knot lives in the world: her walk blows the cloth back, the thighs push it aside, so that it falls in between them; it cannot swing out to her sides
import * as THREE from 'three';
const {min,max,abs,sin,exp,sqrt,hypot,ceil}=Math,mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
let MAT=null;
function stuff(){if(MAT)return MAT;const t=new THREE.TextureLoader().load(window.KHERO.tab);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=MAT=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,metalness:0,roughness:.94,envMapIntensity:.5});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec4 q=texture2D(map,vMapUv);diffuseColor.a*=q.a;float l=clamp(dot(q.rgb,vec3(9.)),0.,1.),e=1.-texture2D(map,vMapUv,3.).a;vec3 c=mix(vec3(.040,.022,.0135),vec3(.210,.118,.070),l);
    // the threads, seen from near, and the worn light edge of every hole
    vec2 w=vMapUv*vec2(75.,330.),z=fwidth(w);float k=1.-smoothstep(.2,.55,max(z.x,z.y));c*=mix(1.,.62+.55*(sin(w.x*6.2832)*.5+.5)*(sin(w.y*6.2832+3.14*floor(w.x))*.5+.5)+.18*fract(sin(dot(floor(w),vec2(12.9,78.2)))*43758.5),k);
    c=mix(c,vec3(.27,.175,.110),clamp(e*1.5,0.,.55));diffuseColor.rgb=c*mix(.72,1.,smoothstep(1.,.86,vMapUv.y));}`)};m.customProgramCacheKey=()=>'ladyrag';return m}

// O: her body (lady.js); each rag: which side, half width above and below, how high and how far out it is held, how long it is
const RAGS=[{z:1,w0:.058,w1:.068,y:.922,d:.134,c:.020,L:.56},{z:-1,w0:.078,w1:.088,y:.952,d:.134,c:.034,L:.56}];
export function makeRags(O,{B,J,SIDE},low){const nx=low?6:8,ny=low?10:15,W=nx+1,C=W*(ny+1),{P,Q}=O,mw=new THREE.Matrix4(),mi=new THREE.Matrix4(),a=V(),b=V(),c=V(),v=V(),h0=V(),iq=new THREE.Quaternion(),hy=J[B.hips],ms=[];let old=null;
  const R=RAGS.map(o=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),m=new THREE.Mesh(g,stuff()),rx=new Float32Array(C),L=[];if(o.z<0){const u=g.attributes.uv;for(let i=0;i<C;i++)u.setX(i,1-u.getX(i))}m.frustumCulled=false;m.castShadow=m.receiveShadow=true;O.g.add(m);ms.push(m);
    for(let i=0;i<C;i++){const t=(i/W|0)/ny;rx[i]=((i%W)/nx*2-1)*mix(o.w0,o.w1,t)}const dy=o.L/ny,len=(p,q)=>hypot(rx[p]-rx[q],((p/W|0)-(q/W|0))*dy);
    for(let j=0;j<=ny;j++)for(let i=0;i<W;i++){const p=j*W+i;if(i<nx)L.push([p,p+1,len(p,p+1),.8]);if(j<ny)L.push([p,p+W,len(p,p+W),1]);if(i<nx&&j<ny){L.push([p,p+W+1,len(p,p+W+1),.3]);L.push([p+1,p+W,len(p+1,p+W),.3])}if(j<ny-1)L.push([p,p+2*W,len(p,p+2*W),.10]);/* it does not stay folded in two */if(j<ny-4)L.push([p,p+5*W,len(p,p+5*W)*.72,.16])}
    return{o,m,g,rx,dy,L,p:new Float32Array(C*3),q:new Float32Array(C*3)}});
  // where a knot of the upper edge is held, in the measures of her body
  const pin=(r,i,out)=>{const x=(i%W)/nx*2-1,o=r.o;return out.set(r.rx[i%W],o.y+.003*sin(i*2.3)-hy.y,o.z*(o.d-abs(x)**2.2*o.c)-hy.z).applyQuaternion(Q[B.hips]).add(P[B.hips])};
  let T=0,wet=false;
  return{meshes:ms,reset(){wet=false},step(dt){O.g.updateWorldMatrix(true,false);mw.copy(O.g.matrixWorld);mi.copy(mw).invert();const S=O.g.getWorldScale(a).x;h0.copy(P[B.hips]).applyMatrix4(mw);iq.copy(Q[B.hips]).invert();
    const go=wet&&old?h0.distanceTo(old):9;if(go>1.8){wet=true;for(const r of R)for(let i=0;i<C;i++){pin(r,i,v);b.set(r.rx[i]-r.rx[i%W],-(i/W|0)*r.dy,r.o.z*.02).applyQuaternion(Q[B.hips]);v.add(b).applyMatrix4(mw);v.toArray(r.p,i*3);v.toArray(r.q,i*3)}}
    else if(dt>0){// what is faster than a run is not felt as wind
      const sp=go/dt,k=sp>5.5?1-5.5/sp:0;if(k>0){a.copy(h0).sub(old).multiplyScalar(k);for(const r of R)for(let i=0;i<C*3;i+=3){r.p[i]+=a.x;r.p[i+1]+=a.y;r.p[i+2]+=a.z;r.q[i]+=a.x;r.q[i+1]+=a.y;r.q[i+2]+=a.z}}}
    old=(old||V()).copy(h0);const n=dt>0?min(4,ceil(dt/.0085)):0,h=n?min(dt,.045)/n:0,dr=[exp(-h*.5),exp(-h*1.1)],side=1-exp(-h*16);
    for(let s=0;s<n;s++){T+=h;for(const r of R){const p=r.p,q=r.q,o=r.o;for(let i=0;i<W;i++){pin(r,i,v).applyMatrix4(mw);v.toArray(p,i*3);v.toArray(q,i*3)}
      const gs=.5+.5*sin(T*.9+o.z);for(let i=W;i<C;i++){const k=i*3,j=i/W|0,u=(i%W)*.5;for(let e=0;e<3;e++){const x=p[k+e];p[k+e]=x+(x-q[k+e])*dr[o.z>0?0:1]+(e===1?-9.2:(e?sin(T*2.3+u+j*.3):sin(T*1.9+j*.4))*.55*gs)*h*h;q[k+e]=x}}
      for(let it=0;it<3;it++)for(const l of r.L){const i=l[0]*3,j=l[1]*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],D=sqrt(x*x+y*y+z*z)||1e-5,pa=l[0]<W,pb=l[1]<W;if(pa&&pb)continue;const L=l[2]*S;let k=(D-L)/D*l[3];if(l[3]<.2&&D>L)k=0;const ka=pa?0:pb?1:.5,kb=1-ka;p[i]+=x*k*ka;p[i+1]+=y*k*ka;p[i+2]+=z*k*ka;p[j]-=x*k*kb;p[j+1]-=y*k*kb;p[j+2]-=z*k*kb}
      for(let i=W;i<C;i++){const k=i*3,t=(i/W|0)/ny;v.fromArray(p,k).applyMatrix4(mi);
        // in the measures of the hips: it keeps to its own line, lies over the belly and never goes through to the other side
        b.copy(v).sub(P[B.hips]).applyQuaternion(iq);const rx=r.rx[i],lim=.012+.045*t;b.x+=(rx*(1-.25*t)-b.x)*side;b.x=min(rx+lim,max(rx-lim,b.x));b.y=min(b.y,o.y-hy.y-.22*t*o.L);/* and never folds up over the belt */const yb=b.y+hy.y-(o.z>0?.905:.892),f=1-(yb/.135)**2-(b.x/.18)**2,lo=o.z>0?max(-.02,.134-.6*max(0,-yb)-abs(rx/o.w0)**2.2*.018):f>0?.158*sqrt(f):-.05;if((b.z+hy.z)*o.z<lo)b.z=lo*o.z-hy.z;v.copy(b).applyQuaternion(Q[B.hips]).add(P[B.hips]);
        for(const e of SIDE)for(let g=0;g<2;g++){const A=P[g?e.sh:e.th],D=P[g?e.ft:e.sh];a.copy(D).sub(A);const u=min(1,max(0,b.copy(v).sub(A).dot(a)/a.lengthSq()));b.copy(A).addScaledVector(a,u);c.copy(v).sub(b);const d=c.length(),rr=g?mix(.070,.056,u):mix(.110,.076,u);if(d<rr)v.addScaledVector(c,(rr-d)/(d||1e-4))}
        v.applyMatrix4(mw);/* and it does not stretch */a.fromArray(p,k-W*3);b.copy(v).sub(a);const ln=b.length(),mxl=r.dy*S*1.12;if(ln>mxl)v.copy(a).addScaledVector(b,mxl/ln);const mx=v.x-p[k],my=v.y-p[k+1],mz=v.z-p[k+2];v.toArray(p,k);q[k]+=mx*.92;q[k+1]+=my*.92;q[k+2]+=mz*.92}}}
    for(const r of R){const A=r.g.attributes.position;for(let i=0;i<C;i++){v.fromArray(r.p,i*3).applyMatrix4(mi);A.setXYZ(i,v.x,v.y,v.z)}A.needsUpdate=true;r.g.computeVertexNormals()}}}}
