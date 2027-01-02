// ===== the bats under the vault of the big cave: hundreds of them hang there folded up, a few eyes catch the light; then all of them fall off the rock at once,
// fill the whole cave for a few seconds and are gone through the crack where the moon comes in. One picture call for all of them, the wings beat in the video card
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,PI,min,max,abs,random,hypot,atan2,sqrt}=Math,rnd=(a,b)=>a+random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>atan2(sin(a),cos(a));
// a small furry body with ears, and on each side a wing of skin on three fingers. wg: how far out on the wing a point is, with the side
const batG=(()=>{const P=[],W=[],I=[],R=[[-.085,.006],[-.05,.026],[0,.034],[.045,.026],[.07,.024],[.095,.004]],n=5;R.forEach(([z,r],j)=>{for(let i=0;i<n;i++){const a=i/n*2*PI;P.push(sin(a)*r,cos(a)*r*.9,z);W.push(0)}if(j)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}});
 const fan=L=>{const o=P.length/3;for(const [x,y,z] of L){P.push(x,y,z);W.push(cl(abs(x)/.3)*Math.sign(x))}for(let i=1;i<L.length-1;i++)I.push(o,o+i,o+i+1)};
 for(const s of[-1,1]){fan([[s*.01,.018,.06],[s*.03,.06,.062],[s*.026,.016,.05]]);fan([[s*.022,.012,.05],[s*.12,.012,.085],[s*.13,.0,-.03],[s*.1,0,-.06],[s*.065,0,-.045],[s*.02,0,-.075]]);fan([[s*.12,.012,.085],[s*.22,.01,.06],[s*.3,0,-.02],[s*.245,0,-.03],[s*.215,0,-.075],[s*.165,0,-.045],[s*.13,0,-.03]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('wg',new THREE.Float32BufferAttribute(W,1));g.setIndex(I);g.computeVertexNormals();return g})();
// X.air(x,y,z) below zero where there is no rock; C centre of the cave [x,z,floor,radius,height]; out: the crack
export function makeBats(X,parent,C,out,few){const N=few?280:1000,c=V(C[0],C[2]+C[4]*.42,C[1]),RX=C[3]*.86,RY=C[4]*.5,B=[],O=new THREE.Object3D(),v=V(),w=V();let t=-1,gone=0,near_=0;
 const mat=new THREE.MeshLambertMaterial({color:0x4a3a34,side:THREE.DoubleSide,emissive:0x242b44});mat.onBeforeCompile=s=>{s.vertexShader='attribute vec2 iA;attribute float wg;varying float vW;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;{float a=abs(wg),o=iA.y,f=sin(iA.x)*.95+a*.75*sin(iA.x-1.);/* folded: the wings lie round the body like a cloak */float r=abs(position.x);if(a>0.){vec2 op=vec2(r*cos(f),r*sin(f)),fo=vec2(.034*cos(a*2.6),-.03+.034*sin(a*2.6)-.02*a);vec2 q=mix(fo,op,o);transformed.x=sign(wg)*q.x;transformed.y=position.y*o+q.y;transformed.z=position.z-(1.-o)*a*.03;}}vW=abs(wg);');s.fragmentShader='varying float vW;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(1.,.55+.5*abs(sin(vW*15.)),step(.05,vW));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.45,.8+.3*abs(sin(vW*15.)),step(.05,vW));')};mat.customProgramCacheKey=()=>'bats2';
 const geo=batG.clone(),iA=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);iA.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('iA',iA);const mesh=new THREE.InstancedMesh(geo,mat,N);mesh.frustumCulled=false;parent.add(mesh);
 // they hang in heaps, shoulder to shoulder, between the stone teeth
 const heaps=[];for(let i=0;i<19;i++){const a=i*2.4+.6,r=sqrt((i+.6)/19)*C[3]*.7;heaps.push([C[0]+sin(a)*r,C[1]+cos(a)*r,.55+.55*((i*.37)%1)])}
 const roof=(x,z)=>{let y=C[2]+1.2;for(let i=0;i<40;i++){const q=X.air(x,y,z);if(q>-.02)break;y+=max(.05,min(.5,-q*.7))}return y};
 for(let i=0;i<N;i++){const h=heaps[i%heaps.length],a=i*2.4,r=sqrt(random())*h[2],x=h[0]+sin(a)*r,z=h[1]+cos(a)*r,p=V(x,roof(x,z)-.05,z);B.push({p,v:V(),f:rnd(0,6),w:rnd(26,36),s:rnd(1.05,1.8)*(i%9?1:1.35),y:rnd(0,6.28),rl:PI,o:0,at:0,R:rnd(.35,.98),h:rnd(-.75,.8),d:i%6?1:-1,n:rnd(0,9),st:0,leave:0,eye:i%5===0})}
 // eyes: two sparks each, only while they hang
 const E=B.filter(b=>b.eye),eg=new THREE.BufferGeometry(),ep=new Float32Array(E.length*6);eg.setAttribute('position',new THREE.BufferAttribute(ep,3));const em=new THREE.PointsMaterial({color:0xffb070,size:.022,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),eyes=new THREE.Points(eg,em);eyes.frustumCulled=false;parent.add(eyes);E.forEach((b,i)=>{const a=b.y;for(const q of[0,1]){const s=q?.012:-.012,j=i*6+q*3;ep[j]=b.p.x+cos(a)*s+sin(a)*.03;ep[j+1]=b.p.y-.11;ep[j+2]=b.p.z-sin(a)*s+cos(a)*.03}});
 const put=(b,i,pit,yaw,rl,op,sc)=>{O.position.copy(b.p);O.rotation.set(pit,yaw,rl,'YXZ');O.scale.setScalar(max(.001,sc));O.updateMatrix();mesh.setMatrixAt(i,O.matrix);iA.setXY(i,b.f,op)};
 B.forEach((b,i)=>put(b,i,PI/2,b.y,0,0,b.s));
 return{mesh,get t(){return t},get left(){return N-gone},get near(){return near_},
  // from: who frightened them. The nearest let go first and the fear runs over the vault
  burst(from){t=0;for(const b of B)b.at=.1+hypot(b.p.x-from.x,b.p.z-from.z)*.085+random()*.22;for(const b of B)b.leave=3.4+random()*3.1},
  // cam and look in the cave's own metres: some of them always fly through what he sees
  step(dt,cam,look,glint=0){if(gone>=N)return false;em.opacity+=(max(0,glint)*(t<0?1:0)-em.opacity)*min(1,dt*6);if(dt<=0)return true;if(t>=0)t+=dt;near_=0;
   for(let i=0;i<N;i++){const b=B[i];if(b.st===2)continue;if(t<b.at||t<0){/* asleep: one stretches, one scratches */const q=max(0,sin(b.n+performance.now()/1000*(.5+.1*(i%5))))**24;b.f=b.n;put(b,i,PI/2+.16*q*sin(performance.now()/37),b.y+(t>=0?.12*sin(t*50+i):0),0,.3*q+(t>=0?.25:0),b.s);continue}
    if(!b.st){b.st=1;b.v.set(rnd(-1,1),-rnd(1.6,3.4),rnd(-1,1))}b.o=min(1,b.o+dt*7);b.f+=dt*b.w*(.8+.35*sin(b.n+t*2));
    const p=b.p,dx=p.x-c.x,dz=p.z-c.z,r=hypot(dx,dz)||.01,out_=t>b.leave;
    if(out_){w.set(out[0]-p.x,out[1]-p.y,out[2]-p.z);const l=w.length();if(l<.55||out[1]-p.y<.1&&l<1){b.st=2;gone++;put(b,i,0,0,0,1,0);continue}w.multiplyScalar(8.5/l);w.x+=dz/r*3.2*cl(l-1);w.z-=dx/r*3.2*cl(l-1)}
    else{const sp=6.4+1.6*sin(b.n);w.set(dz/r*b.d*sp,((c.y+b.h*RY)-p.y)*3.2,-dx/r*b.d*sp);const e=(b.R*RX-r)*3;w.x+=dx/r*e;w.z+=dz/r*e;
     if((i+(t*1.3|0))%3===0){/* at his face and past it */{const e=sin(b.n*7.3)*1.5,f=1.9+1.1*sin(b.n*3);v.copy(cam).addScaledVector(look,f);v.x+=look.z*e*f*.5;v.z-=look.x*e*f*.5;v.y+=.42*f*sin(b.n*5)}v.sub(p);const l=v.length()||1;w.lerp(v.multiplyScalar(7.5/l),cl(1.4-l*.12)*.8)}
     w.x+=3*sin(t*5+b.n*7);w.y+=2.6*sin(t*6.3+b.n*3);w.z+=3*cos(t*4.6+b.n*5)}
    b.v.lerp(w,min(1,dt*(out_?4.5:5.5)));p.addScaledVector(b.v,dt);
    // the rock: an egg of air, they turn before they touch it
    if(!out_||p.y<c.y+RY*.7){const ex=(p.x-c.x)/RX,ey=(p.y-c.y)/RY,ez=(p.z-c.z)/RX,m=sqrt(ex*ex+ey*ey+ez*ez);if(m>1){p.x=c.x+ex/m*RX;p.y=c.y+ey/m*RY;p.z=c.z+ez/m*RX;b.v.multiplyScalar(.7)}}if(p.y<C[2]+.3)p.y=C[2]+.3;
    const yw=atan2(b.v.x,b.v.z),dy=wrap(yw-b.y);b.y+=dy*min(1,dt*14);b.rl+=(cl(-dy*1.6,-1.2,1.2)-b.rl)*min(1,dt*9);const d=p.distanceTo(cam);if(d<1.8)near_++;put(b,i,cl(-b.v.y*.1,-.8,.8),b.y,b.rl,b.o,b.s*cl((d-.16)/.5))}
   mesh.instanceMatrix.needsUpdate=true;iA.needsUpdate=true;return true},
  drop(){parent.remove(mesh,eyes);geo.dispose();mat.dispose();mesh.dispose();eg.dispose();em.dispose()}}}
