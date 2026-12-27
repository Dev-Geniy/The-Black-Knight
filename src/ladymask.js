// ===== the cloth over the mouth of the warrior woman, tied at the nape under her hair, like that of a robber. The net was thrown over her face once (foes/ladymask.py);
// it goes with the head and breathes with her. The two ends of it are real cloth: they live in the world, lie on the hair and fly behind her
import * as THREE from 'three';
import DATA from './foes/ladymask.json';
const {min,max,abs,sin,cos,exp,sqrt,ceil,floor,PI}=Math,mix=(a,b,t)=>a+(b-a)*t,sm=x=>{x=min(1,max(0,x));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const U={uB:{value:0}};
// uv: along and across the cloth in centimetres, so that threads are of one size everywhere; ed: how near the edge is, 0 at the hem, and what the breath moves
function stuff(){const m=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,metalness:0,roughness:.92,envMapIntensity:.55});m.defines={...m.defines,USE_UV:''};
  m.onBeforeCompile=s=>{s.uniforms.uB=U.uB;s.vertexShader='attribute vec2 ed;varying vec2 vE;uniform float uB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=ed;transformed+=normal*ed.y*uB;');
    s.fragmentShader=`varying vec2 vE;float mh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float mn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+1.),f.x),f.y);}
float mb;\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec2 p=vUv;float n=mn(p*.55)*.6+mn(p*1.9)*.4;vec3 c=mix(vec3(.034,.0065,.0070),vec3(.098,.0165,.0150),n);
      // torn a little at the hem, threads, a sewn hem
      float e=vE.x-.10*mn(vec2(p.x*2.3,3.))*mn(p*vec2(7.,2.));if(e<.012)discard;
      vec2 w=p*16.,z=fwidth(w);float k=1.-smoothstep(.22,.6,max(z.x,z.y)),t=(sin(w.x*6.2832)*.5+.5)*(sin(w.y*6.2832+3.1416*floor(w.x))*.5+.5);c*=mix(1.,.55+1.0*t+.22*mh(floor(w)),k);
      float h=smoothstep(.50,.44,vE.x);c*=1.-.35*smoothstep(.06,.0,abs(vE.x-.50));float q=1.-smoothstep(.15,.5,fwidth(p.x*2.6));c=mix(c,vec3(.17,.060,.040),q*smoothstep(.05,.02,abs(vE.x-.42))*step(.38,fract(p.x*2.6))*.7);c=mix(c,vec3(.150,.050,.038),smoothstep(.13,.02,vE.x)*.55);
      mb=n*.5+t*k*.10-h*.0;diffuseColor.rgb=c*(gl_FrontFacing?1.:.5);}`)
      .replace('#include <normal_fragment_maps>','{vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),a=cross(Y,normal),b=cross(normal,X);float D=dot(X,a);normal=normalize(abs(D)*normal+sign(D)*.0016*(dFdx(mb)*a+dFdy(mb)*b));}')
      .replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.13+.9*f*f*f);}')};
  m.customProgramCacheKey=()=>'ladymask';return m}
function net(){/* whole on weak machines too: with fewer knots the chin comes through */const na=DATA.na,nv=DATA.nv,ia=Array.from({length:na},(_,i)=>i),iv=Array.from({length:nv},(_,i)=>i);
  const cols=[...ia.slice(1).reverse().map(i=>[-1,i]),...ia.map(i=>[1,i])],W=cols.length,H=iv.length,p=[],uv=[],ed=[],ix=[],at=(i,j,s)=>{const o=(j*na+i)*3;return[s*DATA.p[o]/1e5,DATA.p[o+1]/1e5,DATA.p[o+2]/1e5]};let U0=0,last=null;
  cols.forEach(([s,i],c)=>{const m=at(i,nv>>1,s);if(last)U0+=Math.hypot(m[0]-last[0],m[1]-last[1],m[2]-last[2]);last=m;let L=0,a=null;const col=iv.map(j=>{const q=at(i,j,s);if(a)L+=Math.hypot(q[0]-a[0],q[1]-a[1],q[2]-a[2]);a=q;return[q,L]});
    for(const [q,l]of col){p.push(...q);uv.push(U0*100,l*100);const y=(q[1]+.0-(.083-.066))/.022,x=q[0]/.026;ed.push(min(l,L-l)*100,q[2]>.02?exp(-x*x-y*y):0)}});
  for(let c=0;c<W-1;c++)for(let j=0;j<H-1;j++){const a=c*H+j,b=a+H;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('ed',new THREE.Float32BufferAttribute(ed,2));g.setIndex(ix);g.computeVertexNormals();return g}
// the knot: two loops and the tight middle
function knot(){const G=[[0,0,0,.0115,.0125,.010,0],[.014,.003,-.001,.013,.0085,.0070,.35],[-.014,.003,-.001,.013,.0085,.0070,-.35]].map(([x,y,z,a,b,c,r])=>new THREE.SphereGeometry(1,12,9).scale(a,b,c).rotateZ(r).translate(x,y,z)),p=[],n=[],uv=[],ed=[],ix=[];
  for(const g of G){const o=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.uv.count;i++){uv.push(g.attributes.uv.getX(i)*6,g.attributes.uv.getY(i)*3);ed.push(1,0)}for(const i of g.index.array)ix.push(i+o)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('ed',new THREE.Float32BufferAttribute(ed,2));g.setIndex(ix);return g}

let NET=null,KNOT=null,MAT=null;
const KN=V(0,.040,-.098);// the knot, from the joint of the head
export function makeMask(O,{B,J},low){NET=NET||net();KNOT=KNOT||knot();MAT=MAT||stuff();const {P,Q}=O,hd=B.head,ch=B.chest,f=new THREE.Mesh(NET,MAT),k_=new THREE.Mesh(KNOT,MAT);k_.position.copy(KN);for(const m of[f,k_]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;O.bones[hd].add(m)}
  const ny=low?8:12,nx=2,W=nx+1,C=W*(ny+1),mw=new THREE.Matrix4(),mi=new THREE.Matrix4(),a=V(),b=V(),v=V(),h0=V(),HB=[V(),V(),V()],qc=new THREE.Quaternion();let old=null,T=0,wet=false;
  const TAIL=[{x:1,L:.40,w:.019},{x:-1,L:.33,w:.017}].map(o=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),m=new THREE.Mesh(g,MAT),L=[],dy=o.L/ny,wd=j=>o.w*mix(.55,1,sm(j/ny*4))*(1-.35*sm((j/ny-.75)/.25)),ed=new Float32Array(C*2);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;O.g.add(m);
    const rx=i=>(i%W-1)*wd(i/W|0),uv=g.attributes.uv;for(let i=0;i<C;i++){const j=i/W|0;uv.setXY(i,j*dy*100,rx(i)*100+3*o.x);ed[i*2]=min(i%W===1?wd(j)*100:0,(ny-j)*dy*100)+.0}g.setAttribute('ed',new THREE.BufferAttribute(ed,2));
    const len=(p,q)=>Math.hypot(rx(p)-rx(q),((p/W|0)-(q/W|0))*dy);for(let j=0;j<=ny;j++)for(let i=0;i<W;i++){const p=j*W+i;if(i<nx)L.push([p,p+1,len(p,p+1),.9]);if(j<ny)L.push([p,p+W,len(p,p+W),1]);if(i<nx&&j<ny){L.push([p,p+W+1,len(p,p+W+1),.4]);L.push([p+1,p+W,len(p+1,p+W),.4])}if(j<ny-1)L.push([p,p+2*W,len(p,p+2*W),.12])}
    return{o,m,g,dy,L,rx,p:new Float32Array(C*3),q:new Float32Array(C*3)}});
  const pin=(r,i,out)=>out.set(KN.x+r.o.x*.012+r.rx(i%W)*.9,KN.y-.006-abs(i%W-1)*.001,KN.z-.006).applyQuaternion(Q[hd]).add(P[hd]);
  return{meshes:[f,k_,...TAIL.map(r=>r.m)],reset(){wet=false},
    step(dt,br=1){T+=dt*br;U.uB.value=.0011*sin(T*2.1)-.0004;O.g.updateWorldMatrix(true,false);mw.copy(O.g.matrixWorld);mi.copy(mw).invert();const S=O.g.getWorldScale(a).x;h0.copy(P[hd]).applyMatrix4(mw);qc.copy(Q[ch]).invert();
      const go=wet&&old?h0.distanceTo(old):9;if(go>1.8){wet=true;for(const r of TAIL)for(let i=0;i<C;i++){pin(r,i,v);const j=i/W|0;b.set(r.rx(i)-r.rx(i%W)+r.o.x*.02*j/ny,-j*r.dy*.96,-.05*sm(j/ny*3)).applyQuaternion(Q[ch]);v.add(b).applyMatrix4(mw);v.toArray(r.p,i*3);v.toArray(r.q,i*3)}}
      else if(dt>0){const sp=go/dt,k=sp>6.5?1-6.5/sp:0;if(k>0){a.copy(h0).sub(old).multiplyScalar(k);for(const r of TAIL)for(let i=0;i<C*3;i+=3){r.p[i]+=a.x;r.p[i+1]+=a.y;r.p[i+2]+=a.z;r.q[i]+=a.x;r.q[i+1]+=a.y;r.q[i+2]+=a.z}}}
      for(let e=0;e<3;e++)HB[e].copy(P[B['hb'+(e+1)]]).sub(P[ch]).applyQuaternion(qc);old=(old||V()).copy(h0);const n=dt>0?min(4,ceil(dt/.0085)):0,h=n?min(dt,.045)/n:0,dr=exp(-h*1.6),wy=min(1,go/max(dt,.004)/4);
      for(let s=0;s<n;s++)for(const r of TAIL){const p=r.p,q=r.q;for(let i=0;i<W;i++){pin(r,i,v).applyMatrix4(mw);v.toArray(p,i*3);v.toArray(q,i*3)}
        for(let i=W;i<C;i++){const k=i*3,j=i/W|0,ph=T*(3+9*wy)-j*.75+r.o.x*1.3,am=(.35+3.2*wy)*j/ny;for(let e=0;e<3;e++){const x=p[k+e];p[k+e]=x+(x-q[k+e])*dr+(e===1?-5.4+am*sin(ph*1.3+i%W):e?am*sin(ph):am*cos(ph*.9))*h*h;q[k+e]=x}}
        for(let it=0;it<3;it++)for(const l of r.L){const i=l[0]*3,j=l[1]*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],D=sqrt(x*x+y*y+z*z)||1e-5,pa=l[0]<W,pb=l[1]<W;if(pa&&pb)continue;const L=l[2]*S;if(l[3]<.2&&D>L)continue;const k=(D-L)/D*l[3],ka=pa?0:pb?1:.5,kb=1-ka;p[i]+=x*k*ka;p[i+1]+=y*k*ka;p[i+2]+=z*k*ka;p[j]-=x*k*kb;p[j+1]-=y*k*kb;p[j+2]-=z*k*kb}
        for(let i=W;i<C;i++){const k=i*3,j=i/W|0;v.fromArray(p,k).applyMatrix4(mi);
          // out of the hair and over it: the head is a ball, the back with its hair is a wall
          a.copy(P[hd]);b.set(0,.085,-.01).applyQuaternion(Q[hd]).add(a);a.copy(v).sub(b);const d=a.length(),R=mix(.10,.140,sm(j/2));if(d<R)v.addScaledVector(a,(R-d)/(d||1e-4));
          // the hair hangs where its own joints are: the ends lie on it
          b.copy(v).sub(P[ch]).applyQuaternion(qc);if(b.y<.34&&b.y>-.40&&b.z<.08&&abs(b.x)<.24){let y1=HB[0].y,z1=HB[0].z,z=HB[2].z;if(b.y>=y1)z=z1;else for(let e=1;e<3;e++){const y2=HB[e].y,z2=HB[e].z;if(b.y>y2){z=mix(z2,z1,(b.y-y2)/max(.01,y1-y2));break}y1=y2;z1=z2}
            const w=z-mix(.026,.074,sm(j/3))+1.1*max(0,abs(b.x)-.10);if(b.z>w){b.z=w;v.copy(b).applyQuaternion(Q[ch]).add(P[ch])}}
          v.applyMatrix4(mw);a.fromArray(p,k-W*3);b.copy(v).sub(a);const ln=b.length(),mxl=r.dy*S*1.1;if(ln>mxl)v.copy(a).addScaledVector(b,mxl/ln);const x=v.x-p[k],y=v.y-p[k+1],z=v.z-p[k+2];v.toArray(p,k);q[k]+=x*.9;q[k+1]+=y*.9;q[k+2]+=z*.9}}
      for(const r of TAIL){const A=r.g.attributes.position;for(let i=0;i<C;i++){v.fromArray(r.p,i*3).applyMatrix4(mi);A.setXYZ(i,v.x,v.y,v.z)}A.needsUpdate=true;r.g.computeVertexNormals()}}}}
