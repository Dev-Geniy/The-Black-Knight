// ===== the king's hands: leather gloves under steel, every finger with three joints of its own
import * as THREE from 'three';
import {MENV} from './world.js';
const lite=matchMedia('(pointer:coarse)').matches,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>(x=cl(x))*x*(3-2*x),lerp=(a,b,k)=>a+(b-a)*k,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// The left hand; the right one is its mirror. From the wrist the fingers go down (-y), the back of the hand looks out (+x), the thumb is in front (+z).
// a finger: where its knuckle is, how long its three parts are, how thick it is
const FING=[[.036,-.104,.0390,[.047,.036,.031],.0132],[.0375,-.107,.0135,[.051,.039,.033],.0137],[.036,-.105,-.0120,[.048,.037,.032],.0132],[.032,-.099,-.0365,[.040,.031,.028],.0120]],THUMB=[.018,-.030,.042,[.049,.037,.031],.0148];
// the middle of what lies in the closed hand, and how thick the hilt of his sword is there
export const PALM=[-.0105,-.086,0];const HR=.0195;
// bones of one hand: 0 the palm, 1-12 the fingers, 13-15 the thumb
const NB=16;
// where the bones stand at rest: every finger straight down, the thumb too. A shape is told in places of its own bone and put there
const REST=(()=>{const r=[[0,0,0]];for(const [x,y,z,l] of[...FING,THUMB]){r.push([x,y,z],[x,y-l[0],z],[x,y-l[0]-l[1],z])}return r})();
// ---- the shape. m: 1 steel, 0 leather; e: how worn an edge is
function shape(low){const P=[],N=[],C=[],I=[],J=[],K=[],X=[],a=V(),b=V(),n=V();
 // bone: a number, or a function of v that says [bone, the next one, how much of the next one]
 const grid=(u,v,f,bone,m,col,edge=()=>0,flip=false)=>{const o=P.length/3,q=[];for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){const B=typeof bone==='function'?bone(j/v):[bone,bone,0],p=f(i/u,j/v).map((x,k)=>x+REST[B[0]][k]);P.push(...p);C.push(m,edge(i/u,j/v),col);q.push(p);I.push(B[0]);J.push(B[1]);K.push(B[2])}
  const at=(i,j)=>q[i*(v+1)+j];for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){a.set(...at(Math.min(u,i+1),j)).sub(b.set(...at(Math.max(0,i-1),j)));const c=V(...at(i,Math.min(v,j+1))).sub(b.set(...at(i,Math.max(0,j-1))));n.crossVectors(a,c);if(n.lengthSq()<1e-16)n.set(0,-1,0);n.normalize();if(flip)n.negate();N.push(n.x,n.y,n.z)}
  for(let i=0;i<u;i++)for(let j=0;j<v;j++){const k=o+i*(v+1)+j,w=k+v+1;flip?X.push(k,k+1,w,w,k+1,w+1):X.push(k,w,k+1,w,w+1,k+1)}};
 // one glove of leather for a whole finger: it goes over the joints without a seam. at: the heights of the vertices, told by [bone, height in it, thickness, how much of the next bone]
 const tube=(b0,l,r,thick)=>{const L=[[0,.55*r,.30],[0,.30*r,.86],[0,-.12*l[0],1.04]];for(let k=0;k<3;k++){const w=1-.07*k;L.push([k,-.55*l[k],w*.97]);if(k<2)L.push([k,-l[k]+.42*r,w,.12],[k,-l[k],w*1.03,.5],[k+1,-.42*r,w*.97,-.12]);else L.push([k,-.84*l[k],w*.92],[k,-l[k]*.99,w*.62],[k,-l[k]-.10*r,.06])}
  const n=L.length-1;grid(low?6:10,n,(u,v)=>{const q=L[Math.round(v*n)],t=u*2*PI,R=r*q[2]*(q[0]===0&&q[1]>-.2*l[0]?thick:1);return[Math.cos(t)*R,q[1],Math.sin(t)*R]},v=>{const q=L[Math.round(v*n)],w=q[3]||0;return w<0?[b0+q[0],b0+q[0]-1,-w]:w?[b0+q[0],b0+q[0]+1,w]:[b0+q[0],b0+q[0],0]},0,.5)};
 // a steel plate bent over the back of a part: a ridge along the middle, the lower edge turned up, its rim has thickness
 const plate=(bone,y0,y1,r0,r1,half,o,{ridge=.0,flare=0,point=0,sz=1,col=1,nu=low?6:10,nv=low?3:5}={})=>grid(nu,nv,(u,v)=>{const rim=u<.001||u>.999||v<.001||v>.999,uu=cl((u-.05)/.9),vv=cl((v-.06)/.88),t=(uu*2-1)*half,c=1-Math.abs(uu*2-1),r=lerp(r0,r1,vv)+flare*vv*vv*vv+ridge*c**4-(rim?.0030:0);return[o[0]+Math.cos(t)*r,lerp(y0,y1,vv)-point*c*c*vv,o[1]+Math.sin(t)*r*sz]},bone,1,col,(u,v)=>Math.max(sm((Math.abs(u*2-1)-.76)*7),sm((v-.70)*6),sm((.16-v)*8)*.6,sm((1-Math.abs(u*2-1)-.86)*8)*(ridge?.75:0)));
 const cone=(bone,p,d,r,l,nu=low?4:6)=>{const up=V(0,1,0),q=new THREE.Quaternion().setFromUnitVectors(up,V(...d).normalize());grid(nu,3,(u,v)=>{const t=u*2*PI,k=(1-v)**1.15,w=V(Math.cos(t)*r*k,v*l,Math.sin(t)*r*k).applyQuaternion(q);return[p[0]+w.x,p[1]+w.y,p[2]+w.z]},bone,1,1,(u,v)=>.25+.75*v,true)};
 const dome=(b,x,y,R,h=.86,nu=low?6:10,nv=low?3:4)=>grid(nu,nv,(u,v)=>{const t=u*2*PI,w=v*PI*.5;return[x+Math.cos(w)*R*h,y+Math.sin(w)*Math.cos(t)*R*1.02,Math.sin(w)*Math.sin(t)*R*1.05]},b,1,1,(u,v)=>v<.3?.8:v>.85?.5:0,true);
 // a ring round the wrist: its lower edge is rolled
 const ring=(y0,y1,c0,c1,a0,a1,b0,b1,roll=.0028,dip=0,nu=low?10:20)=>grid(nu,low?3:5,(u,v)=>{const t=u*2*PI,q=cl((v-.08)/.84),e=v<.01||v>.99?-.0032:roll*(1-q)**4;return[lerp(c0,c1,q)+Math.cos(t)*(lerp(a0,a1,q)+e),lerp(y0,y1,q)-dip*Math.max(0,Math.cos(t))**2*(1-q),Math.sin(t)*(lerp(b0,b1,q)+e)]},0,1,1,(u,v)=>v<.3?1:v>.9?.6:0,true);
 // palm: a full block of leather, thick at the root of the thumb and on the other side, with a pad under the fingers
 grid(low?10:18,low?6:9,(u,v)=>{const t=u*2*PI,k=v<.1?Math.sqrt(1-(1-v/.1)**2):v>.90?Math.sqrt(1-((v-.90)/.10)**2):1,wz=lerp(.038,.0500,sm(v*1.5))*Math.max(.05,k),wx=.0175*Math.max(.05,k),c=Math.cos(t),s=Math.sin(t),pw=x=>Math.sign(x)*Math.abs(x)**.66,ins=c<0?1:0,mo=ins*(.012*Math.exp(-(((v-.36)/.24)**2+((s-.8)/.5)**2))+.007*Math.exp(-(((v-.40)/.34)**2+((s+.75)/.4)**2))+.004*Math.exp(-(((v-.90)/.10)**2)));return[.0285+pw(c)*wx-mo,lerp(.012,-.116,v),pw(s)*wz]},0,0,.42);
 // leather between the thumb and the first finger: it goes with the thumb by half
 grid(low?6:10,low?3:5,(u,v)=>{const t=u*2*PI,r=lerp(.019,.0165,v)*(v<.01||v>.99?.3:1);return[lerp(.020,.014,v)+Math.cos(t)*r,lerp(-.052,-.046,v)+Math.sin(t)*r*1.35,lerp(.024,.050,v)]},v=>[0,13,.42*v],0,.42,()=>0,true);
 // a sleeve of leather goes up under the forearm
 grid(low?9:14,2,(u,v)=>{const t=u*2*PI,r=lerp(.036,.043,v);return[.012+Math.cos(t)*r*.92,lerp(.030,.092,v),Math.sin(t)*r]},0,0,.35,()=>0,true);
 // the wrist is shut in iron all round: three rings, one over another, the last one opens like a bell under the bracer
 ring(-.020,.022,.0215,.0170,.0335,.0385,.0480,.0480,.0030,.016);ring(.008,.046,.0170,.0130,.0420,.0475,.0515,.0525,.0030,.008);ring(.034,.112,.0130,.0100,.0510,.0660,.0560,.0680,.0030,.004);
 // back of the hand: plates, one over another, down to the iron over the knuckles
 plate(0,-.004,-.048,.0300,.0325,1.25,[.0190,0],{ridge:.0022,flare:.002,point:.005,sz:1.62});plate(0,-.038,-.078,.0320,.0325,1.22,[.0185,0],{ridge:.0022,flare:.002,point:.005,sz:1.62});plate(0,-.068,-.103,.0325,.0310,1.18,[.0180,0],{ridge:.0016,flare:.0010,point:.002,sz:1.64});
 // the bar over the knuckles: one forged piece, four blunt teeth on it
 grid(low?8:16,low?4:6,(u,v)=>{const z=lerp(.0525,-.0495,u),e=u<.001||u>.999,t=lerp(-1.25,1.75,v),k=Math.abs(((u*4)%1)-.5)*2,y0=-.1045-.0035*Math.cos((u-.42)*4.2),R=(e?.0095:.0168)+.0026*(1-k*k)-(v<.01||v>.99?.0030:0);return[.0345+Math.cos(t)*R*1.12,y0-Math.sin(t)*R*.98,z]},0,1,1,(u,v)=>sm((Math.abs(v-.42)<.12?1:0)*.8+(v>.85||v<.12?.8:0)),true);
 FING.forEach(([x,y,z,l,r],f)=>{const b0=1+f*3;tube(b0,l,r,.94);// the tooth over the knuckle belongs to the hand
  cone(0,[x+r*1.16,y-r*.10,z],[1,-.30,0],r*.66,r*1.25);
  for(let k=0;k<3;k++){const b=b0+k,L=l[k],q=r*(1-.07*k);if(k<2){plate(b,-r*(k?.05:.62),-L*.60,q*1.16,q*1.19,1.40,[0,0],{ridge:.0018,flare:.0014});plate(b,-L*.50,-L+r*.10,q*1.12,q*1.16,1.34,[0,0],{ridge:.0018,flare:.0018,point:.002})}
   else{plate(b,-.001,-L*.92,q*1.17,q*.94,1.46,[0,0],{ridge:.0016,point:.003});cone(b,[q*.34,-L*.70,0],[-.16,-1,0],q*.74,L*.60)}
   if(k)dome(b,q*.50,0,q*.96)}});
 {const [,,,l,r]=THUMB;tube(13,l,r,1.16);for(let k=0;k<3;k++){const b=13+k,L=l[k],q=r*(1.02-.08*k);if(k<2)plate(b,k?-.001:-r*.45,-L*.96,q*1.19,q*1.16,1.42,[0,0],{ridge:.0020,flare:.0018,point:.002});else{plate(b,0,-L*.90,q*1.18,q*.94,1.48,[0,0],{ridge:.0016,point:.003});cone(b,[q*.34,-L*.70,0],[-.16,-1,0],q*.74,L*.58)}if(k)dome(b,q*.52,0,q*.98)}}
 return{P,N,C,I,J,K,X}}
// both hands in one body: the second one is turned inside out by the mirror
let GEO=null;function geoOf(){if(GEO)return GEO;const s=shape(lite),n=s.P.length/3,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),q=new Float32Array(n*6),c=new Float32Array(n*6),k=new Uint8Array(n*8),w=new Float32Array(n*8),ix=[];
 for(let h=0;h<2;h++)for(let i=0;i<n;i++){const o=(h*n+i)*3,m=h?-1:1,e=(h*n+i)*4;p[o]=s.P[i*3]*m;p[o+1]=s.P[i*3+1];p[o+2]=s.P[i*3+2];q[o]=s.N[i*3]*m;q[o+1]=s.N[i*3+1];q[o+2]=s.N[i*3+2];c.set(s.C.slice(i*3,i*3+3),o);k[e]=s.I[i]+h*NB;k[e+1]=s.J[i]+h*NB;w[e]=1-s.K[i];w[e+1]=s.K[i];}
 // a surface looks away from its own middle: the winding is put right by the normals
 for(let h=0;h<2;h++)for(let i=0;i<s.X.length;i+=3){const [a,b,d]=[s.X[i],s.X[i+1],s.X[i+2]].map(x=>x+h*n);h?ix.push(a,d,b):ix.push(a,b,d)}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('hm',new THREE.BufferAttribute(c,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(k,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));g.setIndex(ix);return GEO=g}
const NOISE='float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
function skin(core){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:1.25});m.onBeforeCompile=s=>{s.uniforms.uFrost=core.frost;s.uniforms.uBld=core.bld;s.vertexShader='attribute vec3 hm;varying vec3 vM,vP;varying float vI;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vM=hm;');
  s.fragmentShader='varying vec3 vM,vP;uniform vec4 uBld;uniform float uFrost;float bb_=0.;\n'+NOISE+s.fragmentShader
   .replace('#include <map_fragment>','float g_=n3(vP*420.),s_=n3(vP*vec3(900.,90.,900.)),d_=n3(vP*70.),st_=step(.5,vM.x),ed_=vM.y*smoothstep(.18,.62,vM.y*.6+s_*.45+d_*.2);\nvec3 steel=mix(vec3(.030,.031,.036),vec3(.060,.062,.070),d_)+ed_*vec3(.30,.31,.34),hide=mix(vec3(.010,.008,.0075),vec3(.020,.0135,.0105),g_*.6+d_*.4)*(.6+vM.z);\ndiffuseColor.rgb=mix(hide,steel,st_);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.62+.25*g_,.40-.14*ed_+.20*d_*s_+.06*g_,st_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=st_*.96;')
   .replace('#include <normal_fragment_maps>',`{vec3 e=vec3(.0016,0.,0.);float k=mix(.22,.09,st_),f=mix(620.,560.,st_);vec3 g=vec3(n3((vP+e.xyy)*f)-n3((vP-e.xyy)*f),n3((vP+e.yxy)*f)-n3((vP-e.yxy)*f),n3((vP+e.yyx)*f)-n3((vP-e.yyx)*f));normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*k);}
if(uFrost>.01){float z=uFrost*.7*smoothstep(.45,.8,d_*.6+g_*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.42,.52),z);roughnessFactor=mix(roughnessFactor,.8,z);metalnessFactor*=1.-z;}
if(uBld.y>.01){float am=uBld.y*.86,q=n3(vP*52.)*.5+n3(vP*vec3(190.,60.,190.))*.3+g_*.2,lm=.90-am*.46,tip=.10*smoothstep(-.10,-.19,vP.y);bb_=smoothstep(lm,lm+.05,q+.16*am+tip*am);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.075,.002,.0015),vec3(.032,.005,.004),uBld.w)*(.7+.6*q),bb_*.94);roughnessFactor=mix(roughnessFactor,mix(.22,.66,uBld.w),bb_);metalnessFactor*=1.-bb_;}`)
   .replace('#include <emissivemap_fragment>','{float r=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=vec3(.040,.054,.088)*r+diffuseColor.rgb*.045;}')};m.customProgramCacheKey=()=>'kinghand4';return m}
// ---- how the fingers lie. Turns of the three joints: at ease, round a thing in the hand, a hard fist
const OPEN=[.30,.42,.26],FIST=[1.56,1.66,.98];
// round a thing of any thickness: every part of the finger bends until it touches it. This is what makes a grip and not a row of hooks
const wrapOf=(f,R,tilt=0)=>{const C1=PALM[1]+FING[f][2]*Math.tan(tilt);const [x,y,,l,r]=FING[f];let px=x,py=y,w=0;const o=[];for(let j=0;j<3;j++){const q=R+r*(1-.07*j)-.0006;let b=.15;for(;b<[1.7,1.9,1.45][j];b+=.01){const dx=-Math.sin(w+b),dy=-Math.cos(w+b),vx=PALM[0]-px,vy=C1-py,t=cl(vx*dx+vy*dy,0,l[j]);if(Math.hypot(vx-dx*t,vy-dy*t)<q)break}w+=b;px-=Math.sin(w)*l[j];py-=Math.cos(w)*l[j];o.push(b)}return o};
// the hilt may lie slantwise in the palm: the fingers know how they lie for nine slants from -.55 to .55
const HILT=FING.map((_,f)=>Array.from({length:9},(_,i)=>wrapOf(f,HR,-.55+i*.1375))),hilt=(f,j,s)=>{const x=cl((s+.55)/.1375,0,8),i=Math.min(7,x|0),T=HILT[f];return lerp(T[i][j],T[i+1][j],x-i)};
// a part of the thumb: where it points and where its back looks
const Q=(d,b)=>{const y=V(...d).normalize().negate(),x=V(...b);x.addScaledVector(y,-x.dot(y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};
// at ease it lies along the first finger, on a hilt it comes from the other side and shuts over the fingertips, in a fist it lies across two fingers like a bolt
const TH={open:[Q([-.42,-.80,.42],[.3,.1,1]),Q([-.36,-.92,.10],[-.2,.2,1]),Q([-.34,-.94,-.04],[-.3,.2,1])],
 fist:[Q([-.86,-.30,.34],[.2,.4,1]),Q([-.56,-.70,-.34],[-.9,.1,.8]),Q([.06,-.44,-.88],[-1,.1,.1])]};
// on a hilt the thumb goes round and presses the fingertips. How it bends hangs on the slant of the hilt, so it is laid for nine slants like the fingers: lab/thumb.js bends it until it touches.
// a row: for each part where it points and where its back looks
const THS=[[-.22,-.94,.28,.32,.85,.43,-.98,-.2,.02,-.09,.98,.2,-.39,-.86,.32,-.7,.68,.22],[-.9,-.37,-.22,.03,.9,.44,-.91,-.4,-.04,-.64,.75,.14,-.3,-.89,-.35,-.95,.28,.14],[-.85,-.52,-.12,.06,.86,.5,-.94,-.32,.08,-.7,.7,.16,-.35,-.75,-.56,-.96,.23,.14],[-.89,-.4,-.21,.04,.85,.52,-.93,-.33,.15,-.72,.68,.16,-.27,-.84,-.47,-.96,.22,.14],[-.9,-.3,-.32,.04,.84,.54,-.92,-.31,.25,-.71,.68,.16,-.27,-.88,-.38,-.96,.24,.14],[-.9,-.19,-.39,.04,.84,.54,-.91,-.34,.22,-.7,.69,.16,-.3,-.91,-.28,-.96,.24,.14],[-.92,-.11,-.38,.03,.83,.56,-.93,-.36,.06,-.71,.68,.15,-.3,-.95,-.11,-.97,.22,.14],[-.95,-.04,-.32,.01,.8,.6,-.91,-.37,-.2,-.72,.68,.15,-.32,-.95,-.05,-.96,.25,.13],[-.88,.07,-.47,.05,.8,.59,-.91,-.37,-.18,-.63,.76,.15,-.52,-.85,0,-.93,.36,.13]].map(r=>[0,6,12].map(i=>Q(r.slice(i,i+3),r.slice(i+3,i+6)))),thHilt=(j,s,out)=>{const x=cl((s+.55)/.1375,0,8),i=Math.min(7,x|0);return out.copy(THS[i][j]).slerp(THS[i+1][j],x-i)};
export function kingHands(o,g){const bones=[],mesh=new THREE.SkinnedMesh(geoOf(),skin(o.core));for(let i=0;i<NB*2;i++){const b=new THREE.Bone();b.matrixAutoUpdate=false;g.add(b);bones.push(b)}mesh.bind(new THREE.Skeleton(bones,bones.map((_,i)=>{const r=REST[i%NB];return new THREE.Matrix4().makeTranslation(i<NB?-r[0]:r[0],-r[1],-r[2])})),new THREE.Matrix4());mesh.frustumCulled=false;mesh.castShadow=!lite;mesh.receiveShadow=true;mesh.onBeforeRender=()=>{mesh.material.envMap=MENV.v};g.add(mesh);o.fingers=mesh;
 const st={L:{c:[1,1,1,1,1],h:1},R:{c:[1,1,1,1,1],h:1}},one=V(1,1,1),none=V(1e-4,1e-4,1e-4),AZ=V(0,0,1),AX=V(1,0,0),p=V(),q=new THREE.Quaternion(),a=new THREE.Quaternion(),b=new THREE.Quaternion(),t=V(),v=V(),v2=V();let time=0;const put=(i,p,q,off)=>{const B=bones[i];B.matrix.compose(p,q,off?none:one);B.matrixWorldNeedsUpdate=true};
 // the mirror of a turn
 const mir=(q,m)=>m<0?q.set(q.x,-q.y,-q.z,q.w):q;
 return(s,ph,qh,dt,off)=>{const h=s==='L'?0:NB,m=h?-1:1,S=st[s];time+=dt*.5;const G=o.grip[s],sl=o.tilt?o.tilt[s]:0,hold=o.tight&&o.tight[s]!=null?o.tight[s]:o.sword.visible||o.holds?0:1,k=dt>0?1-Math.exp(-dt*26):1;S.h+=(hold-S.h)*k;put(h,ph,qh,off);
  for(let f=0;f<4;f++){
   // the fingers do not close all at once: the little one goes first, the first finger last. Once shut they stay shut
   const e=cl(G*1.24-.08*(3-f)*(1-G)*3+(G<.9?.012*Math.sin(time*1.3+f*1.1):0));S.c[f]+=(e-S.c[f])*k;const c=S.c[f],[x,y,z,l]=FING[f],b0=h+1+f*3;p.set(x*m,y,z).applyQuaternion(qh).add(ph);q.copy(qh).multiply(a.setFromAxisAngle(AX,(1.5-f)*(-.075*(1-c)+.03*c*S.h)));for(let j=0;j<3;j++){const w=lerp(OPEN[j]+.03*f,lerp(hilt(f,j,sl),FIST[j],S.h),c);q.multiply(a.setFromAxisAngle(AZ,-w*m));put(b0+j,p,q,off);p.add(t.set(0,-l[j],0).applyQuaternion(q))}}
  {const e=cl(G*1.15-.05);S.c[4]+=(e-S.c[4])*k;const c=S.c[4],[x,y,z,l]=THUMB;p.set(x*m,y,z).applyQuaternion(qh).add(ph);for(let j=0;j<3;j++){thHilt(j,sl,a).slerp(TH.fist[j],S.h);b.copy(TH.open[j]).slerp(a,c);q.copy(qh).multiply(mir(b,m));put(h+13+j,p,q,off);p.add(t.set(0,-l[j],0).applyQuaternion(q))}}}}
