// ===== the shock of a blow. The wave does not lie on the ground: it is a shell of pressed air that runs outwards through space, clear in its middle and seen only
// where the eye looks along it. All the waves are one picture for the video card (one instanced shell), all the cracks another one.
// Cracks are for the heaviest blows only: they run out from the place as the ground lies, stay for a few seconds and close again
import * as THREE from 'three';
const {sin,cos,min,max,hypot,random,PI,sqrt,exp,abs}=Math,N=14,U=36,V=9,RA=18,NC=8,CA=22,CR=[0,.1,.22,.36,.52,.68,.84,1],cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
const NOISE='float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*7.13);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}\n';
// iA: middle and reach; iB: how thick the front is, how high, from which to which angle of its cut; iC: colour and strength; iD: seed, how far it has run, its line in the table of heights, kind
const WVS=`attribute vec4 iA,iB,iC,iD;uniform highp sampler2D hT;varying vec3 vN,vE;varying vec4 vC,vP;
void main(){float a=position.x,v=mix(iB.z,iB.w,position.y),c=cos(v),s=sin(v),R=iA.w*(1.+(.022*sin(a*3.+iD.x)+.014*sin(a*7.-iD.x*2.))*iD.w);vec3 d=vec3(sin(a),0.,cos(a));
 float w=min(iB.x,R),r=R-w+w*c,k=clamp(r/max(R,.01),0.,1.);vec3 p=vec3(iA.x,iA.y,iA.z)+d*r;p.y+=iB.y*s;if(iD.w>.5)p.y+=texture2D(hT,vec2(a/6.2831853,(iD.z+.5)/${N}.)).r*k*k;
 vN=d*c+vec3(0.,s,0.);vec3 e=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;float l=length(e);vE=e/vec3(max(w,.01),max(iB.y,.01),max(w,.01));vC=iC;vC.a*=smoothstep(.8,3.2,l);vP=vec4(a,position.y,iD.x,iD.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);if(iC.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const WFS=`varying vec3 vN,vE;varying vec4 vC,vP;\n#ifdef FINE\n#define THIN 1.\n${NOISE}#else\n#define THIN .62\n#endif
void main(){float q=abs(dot(normalize(vN),normalize(vE)));
 // how long the way of the eye is inside the pressed layer: a soft band near the edge, nothing at the very edge, little in the middle. The layer swells and thins out as it runs
 float d=mix(.16,.42,vP.w),b=1.-d,p2=1.-q*q,a=(q-sqrt(max(0.,b*b-p2)))/sqrt(1.-b*b);a*=a*.9+.1;
 a*=smoothstep(0.,.22,vP.y)*(1.-smoothstep(.6,1.,vP.y));
 #ifdef FINE
 vec2 f=vec2(sin(vP.x),cos(vP.x));float n=vn(f*2.6+vP.z+vP.y*1.2),m=vn(vec2(vn(f*9.+vP.z)*9.+vP.z,vP.y*2.5-vP.w*4.));a*=.16+1.15*n*n+.85*m*m*(.3+n);
 #endif
  a*=vC.a;/* the light is brought to the screen first and only then thinned: on the fastest level the world is drawn straight to the screen, and there thin light would turn into a glare */gl_FragColor=vec4(vC.rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a*THIN,a*.26);
}`;
const CVS=`attribute vec4 q;uniform vec4 cA[${NC}],cB[${NC}];varying vec2 vU;varying vec4 vA,vB;varying float vR,vE;
void main(){int i=int(q.z+.5);vA=cA[i];vB=cB[i];vR=length(q.xy);vE=q.w;float c=cos(vB.x),s=sin(vB.x);vU=(q.xy*mat2(c,-s,s,c))*.5+.5;gl_Position=vA.x>0.?projectionMatrix*modelViewMatrix*vec4(position,1.):vec4(2.,2.,2.,1.);}`;
// vA: how far they have run, how wide they stand open, how much they glow, how strong; vB: turn, which of the two pictures
const CFS=`uniform sampler2D m;uniform vec3 hot;varying vec2 vU;varying vec4 vA,vB;varying float vR,vE;
float g(vec2 p){vec4 t=texture2D(m,p);return mix(t.r,t.g,vB.y);}
void main(){if(vR>vA.x)discard;float o=vA.y*(1.-.35*vR),d=g(vU),w=mix(1.02,.3,o),b=smoothstep(w,w+.22,d),run=smoothstep(vA.x,vA.x-.12,vR)*vE*vA.w;
 float r=smoothstep(w-.2,w,d)*(1.-b),up=clamp((g(vU+vec2(.006,.006))-d)*2.2,0.,1.)*step(.001,vA.y);
 float a=(b*.94+r*.38)*run;vec3 c=vec3(.006,.005,.004)*a+vec3(.17,.14,.105)*up*r*run+hot*vA.z*run*smoothstep(.62,1.05,d)*smoothstep(.75,.0,vR);
 gl_FragColor=vec4(c/max(a,.002),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a);
}`;
// two sets of cracks in one picture, one red and one green. The brighter a point the deeper it lies, so they can open and close
let crackT=null;function crackMap(){if(crackT)return crackT;const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,S,S);let q=71;const rn=(a=0,b=1)=>{q=q*16807%2147483647;return a+q/2147483647*(b-a)};
 for(const ch of[0,1]){const L=[],main=[],/* earth breaks in straight pieces with sharp corners: every piece leans to the other side of the way the crack goes */grow=(x,y,a,w,len,dep)=>{const P=[[x,y,w]];let l=0,z=rn()<.5?1:-1;while(l<len){const s=rn(9,26)*(dep?.8:1),h=dep?a:Math.atan2(y,x),d=h+z*rn(.12,.75);z=rn()<.82?-z:z;l+=s;x+=cos(d)*s;y+=sin(d)*s;const k=1-l/len;if(k<=0||hypot(x,y)>250)break;P.push([x,y,w*(.12+.88*k**.8)]);if(dep<2&&rn()<(dep?.2:.5)&&k>.1)grow(x,y,h-z*rn(.5,1.15),w*k*.6,(dep?.6:1)*rn(22,80),dep+1)}P.push([x,y,.6]);L.push(P);return P};
  const n=ch?9:8;for(let i=0;i<n;i++){const a=i/n*6.283+rn(-.26,.26);main.push(grow(cos(a)*4,sin(a)*4,a,rn(9,14),i%3?rn(150,215):rn(230,262),0))}
  // from one long crack to its neighbour: the ground breaks into slabs
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){if(rn()<.25+.12*j)continue;const A=main[i],B=main[(i+1)%n],p=A[min(A.length-2,1+j*2+(rn()*2|0))],q=B[min(B.length-2,1+j*2+(rn()*2|0))];if(!p||!q||hypot(p[0]-q[0],p[1]-q[1])>150)continue;const P=[[p[0],p[1],rn(4,6)]];for(const k of[.33,.68]){const e=1+rn(-.05,.14);P.push([(p[0]+(q[0]-p[0])*k)*e+rn(-7,7),(p[1]+(q[1]-p[1])*k)*e+rn(-7,7),rn(3,5)])}P.push([q[0],q[1],2]);L.push(P)}
  g.globalCompositeOperation='lighter';const col=v=>ch?`rgb(0,${v},0)`:`rgb(${v},0,0)`;g.save();g.translate(S/2,S/2);
  // one pass over another: narrow and deep in the middle, wide and shallow at the sides
  for(const [k,v] of[[2.3,26],[1.7,38],[1.25,46],[.85,60],[.5,85]]){const tmp=document.createElement('canvas');tmp.width=tmp.height=S;const t=tmp.getContext('2d');t.translate(S/2,S/2);t.lineCap='round';t.strokeStyle=col(v);for(const P of L)for(let i=1;i<P.length;i++){t.lineWidth=max(1,P[i][2]*k);t.beginPath();t.moveTo(P[i-1][0],P[i-1][1]);t.lineTo(P[i][0],P[i][1]);t.stroke()}g.drawImage(tmp,-S/2,-S/2)}g.restore()}
 crackT=new THREE.CanvasTexture(c);crackT.colorSpace=THREE.NoColorSpace;crackT.anisotropy=4;return crackT}
// what the last pass over the picture knows of the waves: it bends the light behind the nearest of them (shade.js)
export const WARP={wN:{value:0},wO:{value:[0,1,2].map(()=>new THREE.Vector4())},w0:{value:[0,1,2].map(()=>new THREE.Vector4())},wX:{value:[0,1,2].map(()=>new THREE.Vector3())},wY:{value:[0,1,2].map(()=>new THREE.Vector3())}};
// H(x,z): the ground or the water over it, flat(): the field is level, no need to ask; dry(x,z): may the ground crack here; lv(): the level of the effects 0..3
export function makeShock({scene,cam,H,flat,dry,lv}){const run=[],own=[],col=new THREE.Color(),v0=new THREE.Vector3(),v1=new THREE.Vector3(),v2=new THREE.Vector3();let W=null,C=null;
 // ---- the shells
 function build(){const g=new THREE.InstancedBufferGeometry(),P=[],I=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){P.push(i/U*2*PI,j/V,0);if(i<U&&j<V){const a=i*(V+1)+j,b=a+V+1;I.push(a,b,a+1,a+1,b,b+1)}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const A={};for(const k of['iA','iB','iC','iD']){A[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k])}
  const h=new Float32Array((RA+1)*N),hT=new THREE.DataTexture(h,RA+1,N,THREE.RedFormat,THREE.FloatType);hT.minFilter=hT.magFilter=THREE.NearestFilter;hT.needsUpdate=true;
  const mk=fine=>new THREE.ShaderMaterial({uniforms:{hT:{value:hT}},defines:fine?{FINE:1}:{},vertexShader:WVS,fragmentShader:WFS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}),M=[mk(0),mk(1)],m=new THREE.Mesh(g,M[1]);m.frustumCulled=false;m.renderOrder=7;m.castShadow=false;m.visible=false;m.matrixAutoUpdate=false;scene.add(m);W={g,A,h,hT,M,m}}
 // the ground under the foot of the wave, in eighteen directions
 const ringH=new Float32Array(RA+1);function foot(w,i){const o=i*(RA+1),h=W.h;if(w.air||w.lev||flat()){h.fill(0,o,o+RA+1);return}for(let j=0;j<RA;j++){const a=j/RA*2*PI,y=H(w.x+sin(a)*w.R,w.z+cos(a)*w.R)-w.y,m=.55*w.R+.4;ringH[j]=cl(y,-m,m)}for(let j=0;j<RA;j++)h[o+j]=(ringH[(j+RA-1)%RA]+2*ringH[j]+ringH[(j+1)%RA])/4;h[o+RA]=h[o]}
 // almost the colour of air, with a breath of the colour of its master
 const tone=m=>[.24+.05*col.r/m,.24+.05*col.g/m,.24+.05*col.b/m];
 const cap=()=>[5,8,11,N][lv()]??N;
 // p: where, r: how far it runs, T: how long; y: a level floor of its own; low: it rolls along the floor, only this high; air: it hangs in the air at the height of p and does not touch the ground
 function wave(p,r,color,T=.5,air=false,y,low=0){const c=cam.position,D=hypot(p.x-c.x,p.y-c.y,p.z-c.z);if(D>95+r*2)return null;let k=1;for(const w of run)if(w.t<.07&&hypot(w.x-p.x,w.z-p.z)<1.4){/* two at once from one blow: the lesser one is only a second skin */if(w.r>=r)k=.45;else w.k*=.45}
  const w={x:p.x,y:p.y,z:p.z,r,T:max(.18,T),t:0,air,k,low,R:.1,a:0,s:random()*50};col.set(color);const m=max(col.r,col.g,col.b,.01);w.c=tone(m);w.lev=y!==undefined;if(w.lev)w.y=y;else if(!air)w.y=flat()?p.y:H(p.x,p.z);
  if(run.length>=cap()){let j=0;run.forEach((q,i)=>{if(q.t/q.T>run[j].t/run[j].T)j=i});run.splice(j,1)}run.push(w);return w}
 // a wave that somebody else leads: he sets position, scale and strength as of an ordinary mesh, and it is exactly as wide as he says (a wave to be jumped over)
 function roller(color=0xffa060){const o={position:new THREE.Vector3(),scale:new THREE.Vector3(1,1,1),material:{opacity:1},visible:false,s:random()*50};col.set(color);o.c=tone(1);own.push(o);return o}
 function put(i,x,y,z,R,w,h,a0,a1,c,a,s,k,air){const A=W.A;A.iA.setXYZW(i,x,y,z,R);A.iB.setXYZW(i,w,h,a0,a1);A.iC.setXYZW(i,c[0],c[1],c[2],a);A.iD.setXYZW(i,s,k,i,air?0:1)}
 function shells(dt){for(let i=run.length-1;i>=0;i--){const w=run[i];w.t+=dt;if(w.t>=w.T)run.splice(i,1)}let n=0;const any=run.length||own.some(o=>o.visible);if(!any){if(W&&W.m.visible){W.m.visible=false;WARP.wN.value=0}return}if(!W)build();
  for(const o of own)if(o.visible&&n<N){const R=o.scale.x,w={x:o.position.x,z:o.position.z,R};w.y=flat()?0:H(w.x,w.z);foot(w,n);const h=.5+min(1,R*.12);put(n,w.x,w.y,w.z,R+.35,min(R,1.1+R*.05),h,0,2.5,o.c,cl(o.material.opacity)*1.5,o.s,R*.05,false);n++}
  for(const w of run){if(n>=N)break;const u=w.t/w.T,e=1-(1-u)**3;w.R=max(.15,w.r*e);w.a=w.k*min(1,u*9)*(1-u)**1.15;w.h=w.air?min(.9,w.R*.3)*(1-.4*u):w.R*(.62-.2*u);w.w=w.air?w.R*.5:w.R;if(w.low){w.h=w.low;w.w=min(w.R,1+w.R*.06)}foot(w,n);put(n,w.x,w.y,w.z,w.R,w.w,w.h,w.air?-1.5:0,w.air?1.5:w.low?2.5:1.62,w.c,w.a,w.s,u,w.air);n++}
  W.g.instanceCount=n;for(const k in W.A)W.A[k].needsUpdate=true;W.hT.needsUpdate=true;W.m.material=W.M[lv()>0?1:0];W.m.visible=true}
 // ---- the light behind the nearest three waves bends: told to the last pass just before the picture
 function bend(){let n=0;if(run.length&&lv()>0){const L=run.filter(w=>w.r>2.2&&!w.low).map(w=>[w.a*min(1,w.R*.25)*cl(1.4-hypot(w.x-cam.position.x,w.z-cam.position.z)/38),w]).filter(q=>q[0]>.03).sort((a,b)=>b[0]-a[0]).slice(0,3),t=Math.tan(cam.fov*PI/360),e=cam.matrixWorld.elements;for(const [a,w] of L){const ix=1/w.R,iy=1/max(.2,w.h),O=WARP.wO.value[n],D=WARP.w0.value[n];O.set((cam.position.x-w.x)*ix,(cam.position.y-w.y)*iy,(cam.position.z-w.z)*ix,w.air?1:0);v0.set(e[0],e[1],e[2]).multiplyScalar(2*t*cam.aspect);v1.set(e[4],e[5],e[6]).multiplyScalar(2*t);v2.set(-e[8],-e[9],-e[10]).addScaledVector(v0,-.5).addScaledVector(v1,-.5);D.set(v2.x*ix,v2.y*iy,v2.z*ix,a);WARP.wX.value[n].set(v0.x*ix,v0.y*iy,v0.z*ix);WARP.wY.value[n].set(v1.x*ix,v1.y*iy,v1.z*ix);n++}}WARP.wN.value=n}
 // ---- the cracks
 function buildC(){const n=CR.length*CA,g=new THREE.BufferGeometry(),P=new Float32Array(NC*n*3),Q=new Float32Array(NC*n*4),I=[];for(let k=0;k<NC;k++)for(let r=0;r<CR.length;r++)for(let i=0;i<CA;i++){const o=k*n+r*CA+i,a=i/CA*2*PI;Q[o*4]=sin(a)*CR[r];Q[o*4+1]=cos(a)*CR[r];Q[o*4+2]=k;Q[o*4+3]=1;if(r<CR.length-1){const j=k*n+r*CA+(i+1)%CA;I.push(o,o+CA,j,j,o+CA,j+CA)}}
  const p=new THREE.BufferAttribute(P,3),q=new THREE.BufferAttribute(Q,4);g.setAttribute('position',p);g.setAttribute('q',q);g.setIndex(I);const z=()=>({value:Array.from({length:NC},()=>new THREE.Vector4())}),m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{m:{value:crackMap()},cA:z(),cB:z(),hot:{value:new THREE.Color(1.3,.27,.04)}},vertexShader:CVS,fragmentShader:CFS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.frustumCulled=false;m.renderOrder=4;m.castShadow=false;m.visible=false;m.matrixAutoUpdate=false;scene.add(m);C={m,p,q,P,Q,n,L:Array(NC).fill(null),k:0}}
 // p: where, r: how long they are, o.hot: they glow for a moment, o.T: how long they stay, o.y: a floor that is level at this height
 function crack(p,r,o={}){const y0=o.y??(flat()?p.y:H(p.x,p.z));if(o.y===undefined&&(abs(p.y-y0)>.75||!dry(p.x,p.z)))return false;const c=cam.position;if(hypot(p.x-c.x,p.z-c.z)>75)return false;if(!C)buildC();const most=[3,5,7,NC][lv()]??NC;
  // the same place struck again: the old ones only open anew
  let k=-1;for(let i=0;i<NC;i++){const q=C.L[i];if(q&&hypot(q.x-p.x,q.z-p.z)<r*.3&&abs(q.r-r)<r*.35){q.t=min(q.t,.25);q.hot=o.hot||0;return true}}for(let i=0;i<most;i++)if(!C.L[i]){k=i;break}if(k<0){k=0;for(let i=1;i<most;i++)if(C.L[i].t/C.L[i].T>C.L[k].t/C.L[k].T)k=i}
  let lo=9e9,hi=-9e9;const b=k*C.n;for(let i=0;i<C.n;i++){const j=b+i,x=p.x+C.Q[j*4]*r,z=p.z+C.Q[j*4+1]*r,y=o.y!==undefined?o.y:flat()?p.y:H(x,z);lo=min(lo,y);hi=max(hi,y);C.P[j*3]=x;C.P[j*3+1]=y+.07;C.P[j*3+2]=z;/* they do not hang over an edge and do not run into the water */C.Q[j*4+3]=abs(y-y0)>.4+.75*r*hypot(C.Q[j*4],C.Q[j*4+1])||o.y===undefined&&!flat()&&!dry(x,z)?0:1}
  C.p.needsUpdate=C.q.needsUpdate=true;
  C.L[k]={x:p.x,z:p.z,r,t:0,T:o.T||6.5,hot:o.hot||0};C.m.material.uniforms.cB.value[k].set(random()*6.283,random()<.5?0:1,0,0);return true}
 function cracks(dt){if(!C||!C.L.some(Boolean)){if(C)C.m.visible=false;return}const A=C.m.material.uniforms.cA.value;for(let k=0;k<NC;k++){const q=C.L[k];if(!q){A[k].set(0,0,0,0);continue}q.t+=dt;if(q.t>=q.T){C.L[k]=null;A[k].set(0,0,0,0);continue}const go=1-(1-cl(q.t/.2))**2,end=cl((q.T-q.t)/2.6);A[k].set(.02+1.1*go,(.72+.28*exp(-q.t*4))*sm(end),q.hot*exp(-q.t*2.4)*go,sm(end*2.2))}C.m.visible=true}
 return{wave,roller,crack,bend,step(dt){shells(dt);cracks(dt)},clear(){run.length=0;for(const o of own)o.visible=false;if(W)W.m.visible=false;if(C){C.L.fill(null);C.m.visible=false}WARP.wN.value=0},get count(){return{waves:run.length,cracks:C?C.L.filter(Boolean).length:0}}}}
