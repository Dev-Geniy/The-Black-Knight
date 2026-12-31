// ===== the hair of the warrior woman: ribbons of single hairs laid along the locks of the sculpture (foes/lady.py, GUIDES), which stays under them as a dark ground.
// The ribbons are mixed, so that a shorter piece of the list is a thinner head of hair and not a bald one: far away and on weak machines fewer of them are drawn
import * as THREE from 'three';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// the same head of hair every time
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const COLS=4,TW=512,TH=512;let TEX=null;
// one picture for all: four bundles of hairs that begin together and end one by one. r: light and dark hairs, g: how deep a hair lies, b: its own number, a: is there a hair
function picture(){if(TEX)return TEX;const R=dice(7),D=new Uint8Array(TW*TH*4),Z=new Float32Array(TW*TH),W=TW/COLS;for(let i=0;i<TW*TH;i++){D[i*4]=110;D[i*4+1]=90;D[i*4+2]=128}
  for(let c=0;c<COLS;c++){const n=[46,38,28,15][c],K=[0,1,2].map(()=>.2+.6*R());for(let h=0;h<n;h++){const z=h/n*.8+.2*R(),x0=.09+.82*(h+.5*R())/n,k=K[floor(R()*3)],pull=(.25+.5*R())*(c===3?.3:1),f1=1+2*R(),p1=R()*6.3,a1=.012+.03*R(),f2=5+6*R(),p2=R()*6.3,end=.52+.46*Math.pow(R(),.8),br=70+150*R(),id=R()*255,w0=(c===3?1.0:1.25)+.9*R();
      for(let y=0;y<TH;y++){const t=y/TH;if(t>end)break;const x=(mix(x0,k,pull*t*t)+a1*sin(t*f1*6.3+p1)*t+.004*sin(t*f2*6.3+p2))*W,w=w0*(1-.65*sm((t-end+.35)/.35)),a0=t<.03&&c===3?t/.03:1;for(let q=max(1,floor(x-w-1));q<=min(W-2,x+w+1);q++){const d=abs(q+.5-x)/w,a=cl(1.55-d*1.25)*a0;if(a<=0)continue;const i=y*TW+c*W+q,o=i*4,A=a*255;if(A>D[o+3])D[o+3]=A;if(z>=Z[i]||a>.9){const m=z>=Z[i]?min(1,a*1.4):0;if(a>.6)Z[i]=max(Z[i],z);D[o]=mix(D[o],br*(1.12-.35*d*d),m);D[o+1]=mix(D[o+1],60+195*z,m);D[o+2]=mix(D[o+2],id,m)}}}}}
  const t=TEX=new THREE.DataTexture(D,TW,TH,THREE.RGBAFormat,THREE.UnsignedByteType);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;/* the page keeps its copy: sent to the card a second time without it, the picture is empty and every hair goes */t.keep=true;t.needsUpdate=true;return t}

const SEG=13;
export function hairGeo(G,B,fat){const R=dice(23),C=[],HB=B.head;
  // three or four neighbours run together into one lock: below the ears there is air between the locks, and each has a shade of its own
  const LK=[];for(let i=0;i<G.length;){let e=i;while(e<G.length&&G[e][1]===G[i][1])e++;const n=e-i,k=max(1,floor(n/(n>20?4:3)+.4));for(let j=0;j<k;j++){const a=i+floor(j*n/k),b=i+floor((j+1)*n/k),m=new Float32Array(36);for(let g=a;g<b;g++)for(let q=0;q<36;q++)m[q]+=G[g][5][q]/1e4/(b-a);const dx=(R()-.5)*.022,dz=(R()-.5)*.016,sh=R(),dl=.90+.10*R();for(let g=a;g<b;g++)LK[g]={m,dx,dz,sh,dl}}i=e}
  let gi=0;
  for(const [r_,b1,b2,ya,yb,q_]of G){const r0=r_/1e4,q=[],lk=LK[gi++];for(let i=0;i<12;i++){const w=.86*sm((1.60-q_[i*3+1]/1e4)/.20),f=sm((1.55-q_[i*3+1]/1e4)/.30);q.push(V(mix(q_[i*3]/1e4,lk.m[i*3],w)+lk.dx*f,q_[i*3+1]/1e4,mix(q_[i*3+2]/1e4,lk.m[i*3+2],w)+lk.dz*f))}const L=new THREE.CatmullRomCurve3(q,false,'centripetal'),face=b1===HB||b1===B.hfL||b1===B.hfR;L.getLength();
    // how thick each ribbon lies, how far aside it starts, how long it is; the last ones are loose hairs
    const n=8,under=b1===B.hb2;for(let j=0;j<n;j++){const thin=j>=5;C.push({L,r0,b1,b2,ya,yb,face,thin,side:(R()*2-1)*(thin?1.7:1.15),out:under?.25+.3*R():thin?1.05+.7*R():.68+.55*R(),t0:under?.24+.12*R():j<5?0:.05+.28*R(),t1:((thin?.80:.88)+.14*R())*lk.dl,w:(thin?.0075:.0095+.0050*R())*(fat?1.35:1),roll:(R()*2-1)*(thin?1.0:.42),col:thin?3:floor(R()*3),r:lk.sh*.7+.3*R(),wv:.002+.005*R(),wf:4+5*R(),wp:R()*6.3})}}
  for(let i=C.length;i-->1;){const j=floor(R()*(i+1));[C[i],C[j]]=[C[j],C[i]]}
  const N=C.length*(SEG+1)*2,p=new Float32Array(N*3),nn=new Float32Array(N*3),tn=new Float32Array(N*3),uv=new Float32Array(N*2),hs=new Float32Array(N*3),si=new Uint8Array(N*4),sw=new Float32Array(N*4),fl=new Float32Array(N),ix=new Uint16Array(C.length*SEG*6);
  const P=V(),T=V(),O=V(),S=V(),X=V(),Y=V();let v=0,k=0;
  for(const c of C){const v0=v;for(let i=0;i<=SEG;i++){const s=i/SEG,t=mix(c.t0,c.t1,s);c.L.getPointAt(min(1,t),P);c.L.getTangentAt(min(1,t),T);
      const sk=sm((P.y-1.575)/.06);O.set(P.x,(P.y-1.655)*sk,P.z+mix(.022,.016,sk)).normalize();O.addScaledVector(T,-O.dot(T)).normalize();S.crossVectors(T,O).normalize();
      const lay=c.t0>0?min(1,.5+s*3):min(1,.82+t*2),sp=mix(.80,.50,sm((t-.35)/.5))*(c.face&&P.y>1.55&&P.z>.03?.6:1);P.addScaledVector(O,c.r0*c.out*lay+.0006).addScaledVector(S,c.r0*c.side*sp+c.wv*t*t*sin(t*c.wf+c.wp)).addScaledVector(O,c.wv*.8*t*t*cos(t*c.wf*.9+c.wp));
      const free=sm((1.635-P.y)/.075),ro=c.roll*mix(.10,1,free);X.copy(S).multiplyScalar(cos(ro)).addScaledVector(O,sin(ro));Y.crossVectors(X,T).normalize();if(Y.dot(O)<0)Y.negate();const w=c.w*(.82+.18*sm(t*4))*(1-.45*s*s);
      const y=P.y,m=sm((c.ya-y)/(c.ya-c.yb)),lo=c.b2===B.hb2?m*sm((1.33-y)/.15)*.85:0,W=c.b2===B.hb2||c.b1===B.hb1?sm((y-1.60)/.06)*(1-m):0;
      for(let e=0;e<2;e++,v++){const g=e?1:-1;p[v*3]=P.x+X.x*w*g;p[v*3+1]=P.y+X.y*w*g;p[v*3+2]=P.z+X.z*w*g;
        // round like a lock, not flat like paper
        const nx=g*mix(.12,.45,free),ny=mix(.03,.25,free);nn[v*3]=O.x*(1-ny)+Y.x*ny+X.x*nx;nn[v*3+1]=O.y*(1-ny)+Y.y*ny+X.y*nx;nn[v*3+2]=O.z*(1-ny)+Y.z*ny+X.z*nx;tn[v*3]=T.x;tn[v*3+1]=T.y;tn[v*3+2]=T.z;uv[v*2]=(c.col+(e?.985:.015))/COLS;uv[v*2+1]=s*.985+.005;hs[v*3]=t;fl[v]=free;hs[v*3+1]=c.r;hs[v*3+2]=min(1.9,c.out)+(c.t0>0?4:0);
        si[v*4]=c.b1;si[v*4+1]=c.b2;si[v*4+2]=B.hb3;si[v*4+3]=HB;sw[v*4]=(1-m)*(1-W);sw[v*4+1]=m-lo;sw[v*4+2]=lo;sw[v*4+3]=(1-m)*W}
      if(i){const o=v0+(i-1)*2;ix.set([o,o+1,o+2,o+1,o+3,o+2],k);k+=6}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('tn',new THREE.BufferAttribute(tn,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('hs',new THREE.BufferAttribute(hs,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('fl',new THREE.BufferAttribute(fl,1));g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V(0,.95,0),2.2);g.cards=C.length;return g}
export const CARD=SEG*6;

// light on hair: two bands that run across it, a cold one of the lamp's own colour and a warm one of the hair's, and light that comes round and through
const HAIR=`
uniform vec3 uC[3];varying float vF;varying vec3 vT;varying vec3 vH;vec4 hq;vec3 hT;
void RE_Direct_Hair(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){
  float nl=dot(gn,L.direction),tl=dot(hT,L.direction),s=sqrt(max(0.,1.-tl*tl)),w=clamp(nl*.62+.38,0.,1.);vec3 h=L.direction+gv;h/=max(length(h),1e-3);
  float sh=(hq.b-.5)*.22,t1=dot(normalize(hT+gn*(sh-.10)),h),t2=dot(normalize(hT+gn*(sh+.14)),h),s1=pow(max(0.,1.-t1*t1),70.),s2=pow(max(0.,1.-t2*t2),16.);
  vec3 c=L.color*w;r.directDiffuse+=c*s*mix(.55,1.,w)*BRDF_Lambert(m.diffuseColor)*1.15;r.directSpecular+=c*hq.g*(s1*.055*(.5+hq.r)+s2*.42*m.diffuseColor);
  float b=pow(clamp(dot(-gv,L.direction),0.,1.),6.);r.directDiffuse+=L.color*b*s*m.diffuseColor*.9;}
#undef RE_Direct
#define RE_Direct RE_Direct_Hair
`;
// the colours of the root, of the end and of a lighter lock
const DARK=[[.016,.0085,.0066],[.050,.0245,.0160],[.078,.037,.021]];
export function hairStuff(low,locks){const U={uT:{value:0},uG:{value:V()},uC:{value:(locks||DARK).map(c=>V(...c))}},m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:0,side:THREE.DoubleSide,envMapIntensity:.55,map:picture()});m.map.colorSpace=THREE.NoColorSpace;m.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 tn;attribute vec3 hs;attribute float fl;varying float vF;varying vec3 vT;varying vec3 vH;uniform float uT;uniform vec3 uG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float k=hs.x*hs.x;transformed+=(uG*(.35+.9*hs.y)+vec3(sin(uT*1.7+hs.y*41.),0.,cos(uT*1.4+hs.y*67.))*.0035)*k;}vH=hs;vF=fl;')
      .replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\n{vec3 q=tn;\n#ifdef USE_SKINNING\nq=(skinMatrix*vec4(q,0.)).xyz;\n#endif\nvT=normalMatrix*q;}');
    s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+HAIR)
      .replace('#include <map_fragment>',`hq=texture2D(map,vMapUv);{vec2 d=fwidth(vMapUv)*512.;float l=clamp(log2(max(max(d.x,d.y),1.)),0.,8.);/* the step from dot to dot is tiny: made a thousand times larger before it is multiplied, so that no card takes it for nothing */vec3 fn=cross(dFdx(vViewPosition)*1000.,dFdy(vViewPosition)*1000.);float fq=dot(fn,fn);fn=fq>1e-8?fn/sqrt(fq):normalize(vViewPosition);/* a ribbon seen from its edge is only a row of dots: it goes */hq.a*=(1.+l*.75)*smoothstep(.10,.34,abs(dot(fn,normalize(vViewPosition))));}
        float zo=vH.z;if(zo>3.){zo-=4.;hq.a*=smoothstep(0.,.10,vMapUv.y+(hq.b-.5)*.16-.02);}else/* no straight row of roots along the parting: some hairs begin a little later */hq.a*=smoothstep(-.02,.02,vMapUv.y-hq.b*.055);if(hq.a<.42)discard;hT=vT/max(length(vT),1e-4);{float t=vH.x;vec3 c=mix(uC[0],uC[1],smoothstep(.05,.95,t)*.75+.25*hq.r);c=mix(c,uC[2],smoothstep(.45,1.,vH.y)*mix(.2,.6,vF));c*=mix(1.,mix(.62,1.28,vH.y),smoothstep(.12,.5,t)*mix(.35,1.,vF));c*=(.55+.95*hq.r)*mix(mix(.74,.5,vF),1.,hq.g)*mix(mix(.90,.62,vF),1.,clamp(zo*1.1-.2,0.,1.));diffuseColor.rgb=c;diffuseColor.a=clamp((hq.a-.42)*3.,0.,1.);}`)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n{float fd=gl_FrontFacing?1.:-1.;normal*=fd;vec3 sd=cross(hT,normal);sd/=max(length(sd),1e-3);normal=normalize(normal+sd*(hq.b-.5)*.55);nonPerturbedNormal=normal;}')
      .replace('#include <emissivemap_fragment>','{float f=clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*(.10+.55*f*f*f);}')};
  m.customProgramCacheKey=()=>'ladyhair';return m}
