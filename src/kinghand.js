// ===== the king's hands: leather gloves under steel, every finger with three joints of its own
import * as THREE from 'three';
import {MENV} from './world.js';
const lite=matchMedia('(pointer:coarse)').matches,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>(x=cl(x))*x*(3-2*x),lerp=(a,b,k)=>a+(b-a)*k,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// The left hand; the right one is its mirror. From the wrist the fingers go down (-y), the back of the hand looks out (+x), the thumb is in front (+z).
// a finger: where its knuckle is, how long its three parts are, how thick it is
const FING=[[.031,-.089,.0335,[.042,.031,.027],.0112],[.034,-.093,.0115,[.046,.034,.029],.0116],[.033,-.091,-.0105,[.043,.032,.028],.0112],[.029,-.085,-.0315,[.035,.026,.024],.0100]],THUMB=[.020,-.026,.030,[.042,.034,.028],.0128];
// bones of one hand: 0 the palm, 1-12 the fingers, 13-15 the thumb
const NB=16;
// ---- the shape. m: 1 steel, 0 leather; e: how worn an edge is
function shape(low){const P=[],N=[],C=[],I=[],W=[],X=[],a=V(),b=V(),n=V();
 const grid=(u,v,f,bone,m,col,edge=()=>0,flip=false)=>{const o=P.length/3,q=[];for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){const p=f(i/u,j/v);P.push(...p);C.push(m,edge(i/u,j/v),col);q.push(p);I.push(bone)}
  const at=(i,j)=>q[i*(v+1)+j];for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){a.set(...at(Math.min(u,i+1),j)).sub(b.set(...at(Math.max(0,i-1),j)));const c=V(...at(i,Math.min(v,j+1))).sub(b.set(...at(i,Math.max(0,j-1))));n.crossVectors(a,c);if(n.lengthSq()<1e-16)n.set(0,-1,0);n.normalize();if(flip)n.negate();N.push(n.x,n.y,n.z)}
  for(let i=0;i<u;i++)for(let j=0;j<v;j++){const k=o+i*(v+1)+j,w=k+v+1;flip?X.push(k,k+1,w,w,k+1,w+1):X.push(k,w,k+1,w,w+1,k+1)}};
 // a round leather part along -y
 const rod=(bone,y0,y1,r0,r1,o=[0,0],cap=.6)=>grid(low?6:10,low?4:7,(u,v)=>{const t=u*2*PI,k=v<.16?Math.sqrt(1-(1-v/.16)**2):v>.84?Math.sqrt(1-((v-.84)/.16)**2):1,r=lerp(r0,r1,v)*Math.max(.02,k)*(1+(low?0:.05*Math.sin(v*PI*5)));return[o[0]+Math.cos(t)*r,lerp(y0,y1,v)+(v<.16?1:-1)*(v<.16||v>.84?(1-k)*-cap*0:0),o[1]+Math.sin(t)*r]},bone,0,.5);
 // a steel plate bent over the back of a part: a ridge along the middle, the lower edge turned up, its rim has thickness
 const plate=(bone,y0,y1,r0,r1,half,o,{ridge=.0,flare=0,point=0,sz=1,col=1}={})=>grid(low?6:12,low?3:6,(u,v)=>{const rim=u<.001||u>.999||v<.001||v>.999,uu=cl((u-.05)/.9),vv=cl((v-.06)/.88),t=(uu*2-1)*half,c=1-Math.abs(uu*2-1),r=lerp(r0,r1,vv)+flare*vv*vv*vv+ridge*c**4-(rim?.0028:0);return[o[0]+Math.cos(t)*r,lerp(y0,y1,vv)-point*c*c*vv,o[1]+Math.sin(t)*r*sz]},bone,1,col,(u,v)=>Math.max(sm((Math.abs(u*2-1)-.76)*7),sm((v-.76)*7),sm((.16-v)*8)*.6,sm((1-Math.abs(u*2-1)-.86)*8)*(ridge?.75:0)));
 const cone=(bone,p,d,r,l)=>{const up=V(0,1,0),q=new THREE.Quaternion().setFromUnitVectors(up,V(...d).normalize());grid(low?4:7,3,(u,v)=>{const t=u*2*PI,k=(1-v)**1.15,w=V(Math.cos(t)*r*k,v*l,Math.sin(t)*r*k).applyQuaternion(q);return[p[0]+w.x,p[1]+w.y,p[2]+w.z]},bone,1,1,(u,v)=>.25+.75*v,true)};
 // palm: a flat rounded block with a mound under the thumb and one opposite
 grid(low?10:18,low?6:10,(u,v)=>{const t=u*2*PI,k=v<.1?Math.sqrt(1-(1-v/.1)**2):v>.88?Math.sqrt(1-((v-.88)/.12)**2):1,wz=lerp(.029,.0425,sm(v*1.4))*Math.max(.05,k),wx=.0135*Math.max(.05,k),c=Math.cos(t),s=Math.sin(t),pw=x=>Math.sign(x)*Math.abs(x)**.72,ins=c<0?1:0,mo=ins*(.010*Math.exp(-(((v-.38)/.3)**2+((s-.7)/.45)**2))+.007*Math.exp(-(((v-.42)/.34)**2+((s+.75)/.4)**2))+.005*Math.exp(-(((v-.88)/.12)**2)));return[.0265+pw(c)*wx-mo,lerp(.012,-.099,v),pw(s)*wz]},0,0,.5);
 // a sleeve of leather goes up under the forearm
 grid(low?9:16,3,(u,v)=>{const t=u*2*PI,r=lerp(.0345,.041,v);return[.010+Math.cos(t)*r*.92,lerp(-.012,.088,v),Math.sin(t)*r]},0,0,.35,()=>0,true);
 // back of the hand: three plates, one over another, the last one runs out to the knuckles; a band round the wrist
 plate(0,.004,-.036,.0355,.0405,1.02,[.0035,0],{ridge:.002,flare:.002,point:.004});plate(0,-.028,-.064,.0405,.0425,.98,[.0055,0],{ridge:.002,flare:.002,point:.004});plate(0,-.056,-.092,.0425,.0425,.98,[.0065,0],{ridge:.0015,flare:.0015,point:.005});
 grid(low?10:18,4,(u,v)=>{const t=u*2*PI,r=lerp(.0425,.056,v)+(v<.01||v>.99?-.003:0)+.0025*Math.cos(t*2)**2;return[.010+Math.cos(t)*r*.97,lerp(-.004,.050,v)+.012*Math.max(0,Math.cos(t))*v,Math.sin(t)*r]},0,1,1,(u,v)=>v<.2||v>.8?1:0,true);
 grid(low?10:18,3,(u,v)=>{const t=u*2*PI,r=lerp(.0555,.068,v)+(v<.01||v>.99?-.003:0);return[.010+Math.cos(t)*r*.98,lerp(.034,.112,v),Math.sin(t)*r]},0,1,1,(u,v)=>v<.3?1:0,true);
 // a strap with a buckle holds the plates on the inner side
 grid(low?4:8,2,(u,v)=>{const t=PI*.66+u*PI*.68;return[.010+Math.cos(t)*.0445,.004+v*.014,Math.sin(t)*.0465]},0,0,.12,()=>0,true);
 FING.forEach(([x,y,z,l,r],f)=>{const b0=1+f*3;
  // a steel cap with a spike over the knuckle belongs to the hand
  for(let k=0;k<3;k++){const b=b0+k,L=l[k],q=r*(1-.1*k);rod(b,.35*q,-L-.25*q,q,q*(k>1?.72:.93));if(k<2){plate(b,-.002,-L*.56,q*1.17,q*1.2,1.42,[0,0],{ridge:.0016,flare:.0012});plate(b,-L*.46,-L-.001,q*1.12,q*1.16,1.38,[0,0],{ridge:.0016,flare:.0016,point:.002});}
   else{plate(b,-.001,-L*.9,q*1.17,q*.92,1.5,[0,0],{ridge:.0014,point:.003});cone(b,[q*.30,-L*.72,0],[-.10,-1,0],q*.72,L*.72)}
   // round steel over each joint
   grid(low?6:10,low?3:5,(u,v)=>{const t=u*2*PI,w=v*PI*.5,R=q*(k?.92:1.12);return[q*(k?.62:.52)+Math.cos(w)*R*.86,R*(k?.0:.10)+Math.sin(w)*Math.cos(t)*R*1.02,Math.sin(w)*Math.sin(t)*R*1.05]},b,1,1,(u,v)=>v<.3?.8:v>.85?.5:0,true)}
  cone(b0,[r*1.2,.001,0],[1,.10,0],r*.5,r*1.05)});
 {const [x,y,z,l,r]=THUMB;for(let k=0;k<3;k++){const b=13+k,L=l[k],q=r*(1.06-.1*k);rod(b,.45*q,-L-.25*q,q*(k?1:1.12),q*(k>1?.74:.95));if(k<2)plate(b,-.001,-L*.96,q*1.17,q*1.14,1.45,[0,0],{ridge:.0018,flare:.0016,point:.002});else{plate(b,0,-L*.88,q*1.17,q*.92,1.5,[0,0],{ridge:.0014,point:.003});cone(b,[q*.30,-L*.72,0],[-.12,-1,0],q*.72,L*.70)}if(k)grid(low?6:10,low?3:5,(u,v)=>{const t=u*2*PI,w=v*PI*.5,R=q*.95;return[q*.6+Math.cos(w)*R*.86,Math.sin(w)*Math.cos(t)*R,Math.sin(w)*Math.sin(t)*R*1.05]},b,1,1,(u,v)=>v<.3?.8:0,true)}}
 return{P,N,C,I,X}}
// both hands in one body: the second one is turned inside out by the mirror
let GEO=null;function geoOf(){if(GEO)return GEO;const s=shape(lite),n=s.P.length/3,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),q=new Float32Array(n*6),c=new Float32Array(n*6),k=new Uint8Array(n*8),w=new Float32Array(n*8),ix=[];
 for(let h=0;h<2;h++)for(let i=0;i<n;i++){const o=(h*n+i)*3,m=h?-1:1;p[o]=s.P[i*3]*m;p[o+1]=s.P[i*3+1];p[o+2]=s.P[i*3+2];q[o]=s.N[i*3]*m;q[o+1]=s.N[i*3+1];q[o+2]=s.N[i*3+2];c.set(s.C.slice(i*3,i*3+3),o);k[(h*n+i)*4]=s.I[i]+h*NB;w[(h*n+i)*4]=1}
 // a surface looks away from its own middle: the winding is put right by the normals
 for(let h=0;h<2;h++)for(let i=0;i<s.X.length;i+=3){const [a,b,d]=[s.X[i],s.X[i+1],s.X[i+2]].map(x=>x+h*n);h?ix.push(a,d,b):ix.push(a,b,d)}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('hm',new THREE.BufferAttribute(c,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(k,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));g.setIndex(ix);return GEO=g}
const NOISE='float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
function skin(core){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:1.25});m.onBeforeCompile=s=>{s.uniforms.uFrost=core.frost;s.uniforms.uBld=core.bld;s.vertexShader='attribute vec3 hm;varying vec3 vM,vP;varying float vI;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position+vec3(0.,skinIndex.x*.37,0.);vM=hm;');
  s.fragmentShader='varying vec3 vM,vP;uniform vec4 uBld;uniform float uFrost;float bb_=0.;\n'+NOISE+s.fragmentShader
   .replace('#include <map_fragment>','float g_=n3(vP*420.),s_=n3(vP*vec3(900.,90.,900.)),d_=n3(vP*70.),st_=step(.5,vM.x),ed_=vM.y*smoothstep(.18,.62,vM.y*.6+s_*.45+d_*.2);\nvec3 steel=mix(vec3(.030,.031,.036),vec3(.060,.062,.070),d_)+ed_*vec3(.30,.31,.34),hide=mix(vec3(.018,.013,.011),vec3(.042,.029,.022),g_*.6+d_*.4)*(.6+vM.z);\ndiffuseColor.rgb=mix(hide,steel,st_);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.62+.25*g_,.40-.14*ed_+.20*d_*s_+.06*g_,st_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=st_*.96;')
   .replace('#include <normal_fragment_maps>',`{vec3 e=vec3(.0016,0.,0.);float k=mix(.22,.09,st_),f=mix(620.,560.,st_);vec3 g=vec3(n3((vP+e.xyy)*f)-n3((vP-e.xyy)*f),n3((vP+e.yxy)*f)-n3((vP-e.yxy)*f),n3((vP+e.yyx)*f)-n3((vP-e.yyx)*f));normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*k);}
if(uFrost>.01){float z=uFrost*.7*smoothstep(.45,.8,d_*.6+g_*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.42,.52),z);roughnessFactor=mix(roughnessFactor,.8,z);metalnessFactor*=1.-z;}
if(uBld.y>.01){float am=uBld.y*.86,q=n3(vP*52.)*.5+n3(vP*vec3(190.,60.,190.))*.3+g_*.2,lm=.90-am*.46,tip=.10*smoothstep(-.02,-.09,vP.y-floor(vP.y/.37+.5)*.37);bb_=smoothstep(lm,lm+.05,q+.16*am+tip*am);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.075,.002,.0015),vec3(.032,.005,.004),uBld.w)*(.7+.6*q),bb_*.94);roughnessFactor=mix(roughnessFactor,mix(.22,.66,uBld.w),bb_);metalnessFactor*=1.-bb_;}`)
   .replace('#include <emissivemap_fragment>','{float r=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=vec3(.040,.054,.088)*r+diffuseColor.rgb*.045;}')};m.customProgramCacheKey=()=>'kinghand2';return m}
// ---- how the fingers lie. Turns of the three joints: open, round a hilt, a hard fist
const OPEN=[.16,.20,.14],HILT=[.74,1.10,1.05],FIST=[1.28,1.50,1.02];
const Q=(x,y,z,tw=0)=>{const d=V(x,y,z).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),d);return new THREE.Quaternion().setFromAxisAngle(d,tw).multiply(q)};
// the thumb: its first part stands away from the palm, the other two bend after it
const TH={open:[Q(-.18,-.72,.62,-1.0),.18,.16],hilt:[Q(-.80,-.52,.34,-.55),.62,.55],fist:[Q(-.86,-.62,.16,-.55),.80,.70]};
export function kingHands(o,g){const bones=[],mesh=new THREE.SkinnedMesh(geoOf(),skin(o.core));for(let i=0;i<NB*2;i++){const b=new THREE.Bone();b.matrixAutoUpdate=false;g.add(b);bones.push(b)}mesh.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4());mesh.frustumCulled=false;mesh.castShadow=!lite;mesh.receiveShadow=true;mesh.onBeforeRender=()=>{mesh.material.envMap=MENV.v};g.add(mesh);o.fingers=mesh;
 const st={L:{c:[1,1,1,1,1],h:1},R:{c:[1,1,1,1,1],h:1}},one=V(1,1,1),none=V(1e-4,1e-4,1e-4),AZ=V(0,0,1),AX=V(1,0,0),p=V(),q=new THREE.Quaternion(),a=new THREE.Quaternion(),b=new THREE.Quaternion(),t=V(),v=V(),v2=V();let time=0;const put=(i,p,q,off)=>{const B=bones[i];B.matrix.compose(p,q,off?none:one);B.matrixWorldNeedsUpdate=true};
 // the mirror of a turn
 const mir=(q,m)=>m<0?q.set(q.x,-q.y,-q.z,q.w):q;
 return(s,ph,qh,dt,off)=>{const h=s==='L'?0:NB,m=h?-1:1,S=st[s];time+=dt*.5;const G=o.grip[s],hold=o.tight&&o.tight[s]!=null?o.tight[s]:o.sword.visible||o.holds?0:1,k=dt>0?1-Math.exp(-dt*26):1;S.h+=(hold-S.h)*k;put(h,ph,qh,off);
  for(let f=0;f<4;f++){
   // the fingers do not close all at once: the little one goes first, the first finger last
   const e=cl(G*1.24-.08*(3-f)*(1-G)*3+(G<.9?.035*Math.sin(time*1.3+f*1.1):0));S.c[f]+=(e-S.c[f])*k;const c=S.c[f],[x,y,z,l]=FING[f],b0=h+1+f*3;p.set(x*m,y,z).applyQuaternion(qh).add(ph);q.copy(qh).multiply(a.setFromAxisAngle(AX,(1.5-f)*-.075*(1-c)));for(let j=0;j<3;j++){const w=lerp(lerp(OPEN[j]+.03*f,HILT[j],c),lerp(OPEN[j]+.03*f,FIST[j],c),S.h);q.multiply(a.setFromAxisAngle(AZ,-w*m));put(b0+j,p,q,off);p.add(t.set(0,-l[j],0).applyQuaternion(q))}}
  {const e=cl(G*1.15-.05);S.c[4]+=(e-S.c[4])*k;const c=S.c[4],[x,y,z,l]=THUMB;a.copy(TH.hilt[0]).slerp(TH.fist[0],S.h);b.copy(TH.open[0]).slerp(a,c);p.set(x*m,y,z).applyQuaternion(qh).add(ph);q.copy(qh).multiply(mir(b,m));for(let j=0;j<3;j++){if(j)q.multiply(a.setFromAxisAngle(AZ,-m*lerp(TH.open[j],lerp(TH.hilt[j],TH.fist[j],S.h),c)));put(h+13+j,p,q,off);p.add(t.set(0,-l[j],0).applyQuaternion(q))}}}}
