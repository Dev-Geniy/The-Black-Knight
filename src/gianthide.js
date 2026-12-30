// ===== three sons, three bodies. One body is cut for all of them (models/giant.json); here each gets his own build, his own skin and hair,
// and what he wears: stones, a stump and old arrows, moss and gourds. What he wears is one mesh on the same bones, drawn in one call
import * as THREE from 'three';
import {rockTex,rockN,woodTex,woodB} from './world.js';
import {boulder} from './rock.js';
const {sin,cos,PI,abs,max,min,hypot}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const [PEL,SPI,CHE,NEC,HEA,JAW,UAL,FAL,HAL,UAR,FAR,HAR,THL,SHL,FTL,THR,SHR,FTR]=Array.from({length:18},(_,i)=>i);
export const ID={throw:1,ram:2,lift:3};
// ---- the build. A box for the trunk and the head; for a limb how thick it is across its own line
const box=(x,y,z)=>[x,0,0,0,y,0,0,0,z],limb=(k,x,y,z,l=1)=>{const n=1/hypot(x,y,z);x*=n;y*=n;z*=n;const e=l-k;return[k+e*x*x,e*x*y,e*x*z,e*x*y,k+e*y*y,e*y*z,e*x*z,e*y*z,k+e*z*z]};
const arm=(q,k)=>limb(k,q*.187,-.342,0),fore=(q,k)=>limb(k,q*.168,-.309,.02),leg=k=>limb(k,0,-1,0);
export const MOLD={
 // long and dry, with one arm twice as heavy as the other: he has thrown with it all his life
 throw:{[PEL]:box(.84,1,.84),[SPI]:box(.80,1,.74),[CHE]:box(.92,1.02,.86),[NEC]:box(.9,1.1,.9),[HEA]:box(.86,1.1,.9),[UAR]:arm(1,1.3),[FAR]:fore(1,1.42),[HAR]:box(1.25,1.25,1.25),[UAL]:arm(-1,.82),[FAL]:fore(-1,.84),[THL]:leg(.82),[SHL]:leg(.82),[THR]:leg(.82),[SHR]:leg(.82)},
 // a barn door: wide shoulders, thick neck, small head
 ram:{[PEL]:box(1.1,1,1.12),[SPI]:box(1.12,1,1.08),[CHE]:box(1.2,1.03,1.16),[NEC]:box(1.4,1,1.3),[HEA]:box(.88,.92,.92),[UAL]:arm(-1,1.3),[FAL]:fore(-1,1.32),[HAL]:box(1.2,1.2,1.2),[UAR]:arm(1,1.3),[FAR]:fore(1,1.32),[HAR]:box(1.2,1.2,1.2),[THL]:leg(1.2),[SHL]:leg(1.24),[THR]:leg(1.2),[SHR]:leg(1.24),[FTL]:box(1.15,1,1.15),[FTR]:box(1.15,1,1.15)},
 // a sack of a belly on short legs, thin arms, a big low head
 lift:{[PEL]:box(1.16,1,1.2),[SPI]:box(1.24,1,1.34),[CHE]:box(1.0,.96,1.12),[HEA]:box(1.2,1.12,1.16),[UAL]:arm(-1,.74),[FAL]:fore(-1,.72),[UAR]:arm(1,.74),[FAR]:fore(1,.72),[HAL]:box(1.12,1.12,1.12),[HAR]:box(1.12,1.12,1.12),[SHL]:leg(1.1),[SHR]:leg(1.1)}};
// how each of them walks (see GAIT in foes.js)
export const WALK={throw:{st:1.12,cr:.03,ln:.16,arm:.5,lift:.17,roll:.07,up:-.12,wide:.03},ram:{st:.9,cr:.1,ln:.26,arm:.16,lift:.1,roll:.17,up:-.15,wide:.1},lift:{st:.6,cr:.11,ln:.4,arm:.34,lift:.075,roll:.2,up:-.25,wide:.08}};
// ---- the skin. vGi: who he is, how badly he is hurt (0..1), how hot his anger is
export const PAINT=`if(vGi.x>.5){vec3 c_=diffuseColor.rgb;float l_=dot(c_,vec3(.36,.42,.22)),mx_=max(c_.r,max(c_.g,c_.b)),mn_=min(c_.r,min(c_.g,c_.b)),sa_=(mx_-mn_)/max(mx_,.02),sk_=smoothstep(.075,.14,l_)*(1.-smoothstep(.46,.62,sa_)),hr_=smoothstep(.2,.08,l_)*max(smoothstep(1.56,1.6,vRest.y)*step(abs(vRest.x),.2),step(abs(vRest.x),.115)*smoothstep(.13,.17,vRest.z)*smoothstep(1.16,1.24,vRest.y));
 float a_=n3(vRest*5.),b_=n3(vRest*17.+4.),d_=n3(vRest*46.);
 if(vGi.x<1.5){c_=mix(c_,c_*vec3(.34,.45,.60)*(.75+.5*b_),sk_);/* stone has grown into the heavy arm */float st_=sk_*smoothstep(.36,.6,vRest.x)*smoothstep(.36,.6,a_*.6+b_*.4);c_=mix(c_,vec3(.05,.052,.055)*(.4+1.1*d_),st_);/* white clay on the brow and across the chest */float cl_=max(smoothstep(.018,.006,abs(vRest.y-1.735-.02*b_))*step(1.6,vRest.y),smoothstep(.03,.012,abs(abs(fract(vRest.y*7.+vRest.x*1.4)-.5)-.0))*step(1.16,vRest.y)*step(vRest.y,1.42)*step(.05,vRest.z));c_=mix(c_,vec3(.20,.195,.18)*(.7+.4*d_),cl_*.8*step(.3,b_)*sk_);c_=mix(c_,vec3(.12,.125,.135)*(.35+.9*d_),hr_*.92);}
 else if(vGi.x<2.5){c_=mix(c_,c_*vec3(.86,.42,.25)*(.72+.5*b_),sk_);/* pitch from the trunk on the arms and the side where it lies */float pt_=smoothstep(.34,.62,vRest.x)*smoothstep(.42,.6,b_*.55+a_*.45)+smoothstep(-.52,-.66,vRest.x)*.6*step(.5,b_);c_=mix(c_,vec3(.035,.026,.02)*(.7+.9*d_),clamp(pt_,0.,.85)*sk_);/* a red hand over the eyes, red bars on the breast */float rd_=step(.05,vRest.z)*max(smoothstep(.05,.03,abs(vRest.y-1.72))*step(abs(vRest.x),.16),step(.62,fract(abs(vRest.x)*9.+.2))*smoothstep(1.2,1.26,vRest.y)*smoothstep(1.44,1.38,vRest.y));c_=mix(c_,vec3(.11,.006,.004)*(.6+.7*d_),rd_*.8*smoothstep(.25,.5,b_));c_=mix(c_,vec3(.06,.015,.005)*(.4+1.2*d_),hr_*.92);}
 else{c_=mix(c_,c_*vec3(.43,.55,.20)*(.7+.55*b_),sk_);/* moss lies where rain lies */float up_=smoothstep(.46,.68,a_*.55+b_*.45),ms_=up_*max(smoothstep(1.1,1.5,vRest.y),smoothstep(.05,-.12,vRest.z)*.9);c_=mix(c_,mix(vec3(.03,.06,.008),vec3(.10,.145,.02),d_)*(.6+.7*b_),ms_*.92);c_=mix(c_,mix(vec3(.03,.055,.01),vec3(.11,.15,.03),d_),hr_*.95);}
 float w_=smoothstep(1.02-.62*vGi.y,1.1-.62*vGi.y,a_*.62+b_*.38+.12*sk_);c_=mix(c_,vec3(.10,.005,.004)*(.5+.8*d_),w_*.9*step(.02,vGi.y));diffuseColor.rgb=c_;}`;
// ---- what he wears
class Rig{constructor(){this.P=[];this.N=[];this.U=[];this.C=[];this.S=[];this.I=[]}
 // g: a shape, put at m, belonging to bone b
 add(g,m,b,col,uv=1.4){const p=g.attributes.position,n=g.attributes.normal,o=this.P.length/3,v=V(),q=V(),nm=new THREE.Matrix3().getNormalMatrix(m),c=new THREE.Color(col),vc=g.attributes.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);q.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();this.P.push(v.x,v.y,v.z);this.N.push(q.x,q.y,q.z);const ax=abs(q.x),ay=abs(q.y),az=abs(q.z);ax>ay&&ax>az?this.U.push(v.z*uv,v.y*uv):ay>az?this.U.push(v.x*uv,v.z*uv):this.U.push(v.x*uv,v.y*uv);const k=vc?vc.getX(i):1;this.C.push(c.r*k,c.g*k,c.b*k);this.S.push(b,0,0,0)}if(g.index)for(let i=0;i<g.index.count;i++)this.I.push(o+g.index.getX(i));else for(let i=0;i<p.count;i++)this.I.push(o+i);return this}
 at(g,b,col,x,y,z,s=1,rx=0,ry=0,rz=0,uv){const S=Array.isArray(s)?s:[s,s,s];return this.add(g,new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(...S)),b,col,uv)}
 // a bent horn, a tusk, a branch: through the points, thinner to the end; the colour runs from c0 to c1
 horn(b,L,r0,r1,c0,c1,sd=7,n=9){const cv=new THREE.CatmullRomCurve3(L.map(p=>V(...p))),A=new THREE.Color(c0),B=new THREE.Color(c1),fr=cv.computeFrenetFrames(n),o=this.P.length/3;for(let i=0;i<=n;i++){const u=i/n,p=cv.getPoint(u),r=r0+(r1-r0)*u,c=A.clone().lerp(B,u);for(let j=0;j<=sd;j++){const a=j/sd*2*PI,k=1+.07*sin(a*3+i*1.7),x=cos(a),y=sin(a),N=fr.normals[i],T=fr.binormals[i],q=V(N.x*x+T.x*y,N.y*x+T.y*y,N.z*x+T.z*y);this.P.push(p.x+q.x*r*k,p.y+q.y*r*k,p.z+q.z*r*k);this.N.push(q.x,q.y,q.z);this.U.push(j/sd*.5,u*.6);this.C.push(c.r,c.g,c.b);this.S.push(b,0,0,0);if(i<n&&j<sd){const w=o+i*(sd+1)+j;this.I.push(w,w+1,w+sd+1,w+1,w+sd+2,w+sd+1)}}}const e=this.P.length/3,p=cv.getPoint(1),t=cv.getTangent(1);this.P.push(p.x+t.x*r1,p.y+t.y*r1,p.z+t.z*r1);this.N.push(t.x,t.y,t.z);this.U.push(0,.6);this.C.push(B.r,B.g,B.b);this.S.push(b,0,0,0);for(let j=0;j<sd;j++)this.I.push(o+n*(sd+1)+j,o+n*(sd+1)+j+1,e);return this}
 geo(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.P,3);f('normal',this.N,3);f('uv',this.U,2);f('color',this.C,3);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.S,4));const w=new Float32Array(this.S.length);for(let i=0;i<w.length;i+=4)w[i]=1;g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));g.setIndex(this.I);return g}}
const ring=(r,w,n=20)=>new THREE.TorusGeometry(r,w,6,n),seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const BONEC=0xd8cdb0,BONED=0x7a6a4c;
// clumps of moss: three or four crossed drops with torn ends
const tuft=(R,b,x,y,z,s,col,rn,down=1)=>{for(let i=0;i<4;i++){const a=i*1.57+rn()*.8,l=s*(.8+.6*rn());R.horn(b,[[x,y,z],[x+sin(a)*s*.34,y-l*.45*down,z+cos(a)*s*.34],[x+sin(a)*s*.22,y-l*down,z+cos(a)*s*.24]],s*.24,s*.03,col,i%2?0x5c6e22:0x33431a,5,4)}};
function wear(role){const R=new Rig(),rn=seeded({throw:91,ram:417,lift:733}[role]),st=[1,2,3,4].map(i=>boulder(1,i+3,1)),rk=(b,x,y,z,s,c=0x8c8a86)=>R.at(st[rn()*4|0],b,c,x,y,z,[s*(.8+.5*rn()),s*(.7+.5*rn()),s*(.8+.5*rn())],rn()*3,rn()*3,rn()*3,2.2);
 if(role==='throw'){
  // a glove of stones on the heavy arm: he breaks rock with it
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){const u=.08+i*.25,a=j/6*2*PI+i*.5,x=.543+(.711-.543)*u,y=1.115+(.806-1.115)*u,r=.066+.012*sin(u*PI);const cx=cos(a),cz=sin(a);rk(FAR,x+cx*r*.88,y+cx*r*.48,.0+cz*r,.034+.012*rn(),[0x8c8a86,0x74726f,0xa19d94][rn()*3|0])}
  for(const [x,y,z,s] of[[.40,1.49,.02,.08],[.46,1.43,.07,.055],[.44,1.42,-.07,.06],[.50,1.33,.0,.05],[.35,1.53,-.06,.06]])rk(UAR,x,y,z,s);
  for(const [x,y,z,s] of[[.72,.72,.02,.07],[.70,.66,.06,.05],[.73,.65,-.04,.055],[.68,.72,-.06,.045],[.76,.72,.05,.042],[.69,.61,.01,.05]])rk(HAR,x,y,z,s);
  // stones in a net on his back: he always has the next one
  for(const [x,y,z,s] of[[-.13,1.27,-.33,.15],[.13,1.23,-.35,.16],[.0,1.45,-.33,.14],[.02,1.05,-.33,.12],[-.24,1.42,-.28,.10]])rk(CHE,x,y,z,s,0x96928a);
  for(let i=0;i<4;i++)R.horn(CHE,[[-.27+i*.17,1.52,-.24],[-.2+i*.13,1.3,-.51],[-.13+i*.09,.98,-.4]],.012,.012,0x6e5836,0x5a4629,5,8);for(let i=0;i<3;i++)R.horn(CHE,[[-.3,1.44-i*.16,-.28],[0,1.42-i*.17,-.53+.02*i],[.3,1.44-i*.16,-.28]],.012,.012,0x6e5836,0x5a4629,5,8);
  // a slab for a brow, a horn broken off, one long tusk
  R.at(boulder(1,9,1),HEA,0x7d7b78,0,1.775,.145,[.15,.036,.06],-.12,0,.04,3);R.horn(HEA,[[.105,1.80,.03],[.21,1.87,.01],[.27,1.98,.05]],.038,.026,BONED,BONEC);R.horn(HEA,[[-.105,1.80,.03],[-.19,1.85,.01]],.036,.03,BONED,0x9a8c6c,7,4);R.horn(JAW,[[-.055,1.615,.18],[-.075,1.67,.225],[-.07,1.76,.225]],.02,.006,BONED,BONEC);R.horn(JAW,[[.05,1.615,.18],[.065,1.65,.21]],.018,.012,BONED,BONEC,6,3)}
 else if(role==='ram'){
  // the stump of an oak on his head, with iron round it
  const g=new THREE.CylinderGeometry(.155,.175,.13,14,2);R.at(g,HEA,0x5e452e,0,1.835,.055,1,-.08,0,0,3);R.at(new THREE.CylinderGeometry(.135,.135,.012,14),HEA,0xb08d5c,0,1.905,.05,1,-.08);R.at(ring(.174,.014),HEA,0x4a4846,0,1.80,.058,1,PI/2-.08,0,0,3);for(let i=0;i<7;i++){const a=i/7*2*PI+.3;R.horn(HEA,[[sin(a)*.15,1.85,.055+cos(a)*.15],[sin(a)*.2,1.92+.05*rn(),.055+cos(a)*.2]],.02,.005,0x54402c,0x8a6c48,5,3)}
  // two boar tusks to the cheekbones, an iron ring in the nose
  for(const q of[-1,1])R.horn(JAW,[[q*.06,1.60,.17],[q*.11,1.645,.225],[q*.105,1.755,.21]],.03,.007,BONED,BONEC);R.at(ring(.03,.006,12),HEA,0x55524e,0,1.652,.262,1,.25,0,0,3);
  // a roll of hide where the trunk lies, tied with rope; a yoke of oak across the shoulders
  R.horn(UAR,[[.30,1.56,-.17],[.42,1.55,0],[.36,1.52,.19]],.075,.075,0x6a4a30,0x54381f,8,8);for(const z of[-.09,.03,.13])R.at(ring(.083,.011,12),UAR,0x9a7c4c,.395,1.55,z,1,0,.1,0,3);R.horn(CHE,[[-.42,1.50,-.2],[0,1.62,-.33],[.42,1.50,-.2]],.055,.05,0x4e3a28,0x5e452e,8,10);
  // old arrows and a broken spear in his back: nobody has got further than that
  for(const [x,y,z,a,l] of[[-.16,1.35,-.26,.3,.24],[.1,1.18,-.27,-.2,.2],[.2,1.42,-.25,.5,.26],[-.05,1.05,-.25,-.4,.17]]){R.horn(CHE,[[x,y,z],[x+a*.12,y+.1*l,z-l]],.008,.007,0x8a6c44,0x6a5030,5,2);for(let k=0;k<3;k++)R.at(new THREE.ConeGeometry(.022,.075,3),CHE,0xc9c2b2,x+a*.12,y+.1*l,z-l+.03,[1,1,.25],PI/2,0,k*2.09,3)}R.horn(CHE,[[-.26,1.5,-.2],[-.36,1.66,-.44]],.016,.014,0x7a5c3c,0x9a7a50,6,3);
  for(const [b,q] of[[FAL,-1],[FAR,1]])for(let i=0;i<2;i++)R.at(ring(.112,.02,14),b,0x4a4744,q*(.60+.05*i),1.01-.09*i,.004,1,PI/2,q*.5,0,3)}
 else{// horns of dead branches, moss hanging from them, a beard of moss
  for(const q of[-1,1]){R.horn(HEA,[[q*.09,1.80,.05],[q*.2,1.93,0],[q*.36,1.99,.06],[q*.43,2.12,.04]],.036,.008,0x5a4a34,0x8a7a58);R.horn(HEA,[[q*.2,1.93,0],[q*.22,2.06,-.04],[q*.17,2.16,-.02]],.022,.006,0x5a4a34,0x8a7a58,6,6);R.horn(HEA,[[q*.34,1.985,.06],[q*.42,1.96,.15],[q*.47,2.0,.22]],.016,.005,0x6a583c,0x8a7a58,5,5);for(const [x,y,z,s] of[[.2,1.92,0,.13],[.3,1.97,.04,.1],[.4,2.06,.05,.09],[.21,2.05,-.04,.08]])tuft(R,HEA,q*x,y,z,s,0x4a5a20,rn)}
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.2;tuft(R,JAW,sin(a)*.12,1.60-.02*cos(a),.12+cos(a)*.085,.17+.12*cos(a),i%2?0x4c5c22:0x3a4a1c,rn)}
  // a hump of earth with mushrooms, hides of moss over the shoulders
  for(const [x,y,z,s] of[[0,1.5,-.24,.21],[-.17,1.45,-.2,.15],[.17,1.46,-.2,.15],[0,1.3,-.27,.17]])R.at(st[rn()*4|0],CHE,0x4a5226,x,y,z,[s,s*.7,s*.8],rn(),rn(),rn(),2);for(let i=0;i<10;i++){const a=(i/9-.5)*2.6;tuft(R,CHE,sin(a)*.36,1.47-.05*abs(sin(a)),-.05-cos(a)*.2,.2+.08*rn(),i%2?0x44541e:0x54641f,rn)}
  for(const [x,y,z,s] of[[-.1,1.63,-.24,.075],[.05,1.66,-.27,.1],[.17,1.58,-.2,.06],[-.2,1.55,-.18,.055],[.0,1.45,-.4,.07]]){R.horn(CHE,[[x,y-.07,z],[x+.01,y,z]],s*.3,s*.24,0xd8ceb0,0xe8dec2,6,2);R.at(new THREE.SphereGeometry(1,10,5,0,2*PI,0,PI/2),CHE,s>.07?0x9c3a1e:0xb8763a,x+.01,y-.005,z,[s,s*.62,s])}
  // two blunt teeth, a bone through the nose, a rope for the gourds
  for(const q of[-1,1])R.horn(JAW,[[q*.045,1.62,.19],[q*.05,1.665,.215]],.017,.012,BONED,BONEC,6,2);R.horn(HEA,[[-.09,1.665,.235],[0,1.66,.25],[.09,1.665,.235]],.011,.011,BONEC,BONEC,6,4);R.at(ring(.262,.017,26),PEL,0x8a6c3c,0,1.0,.05,[1.12,1.2,1],PI/2,0,0,3);
  // a rattle of bone and moss in the fist
  R.horn(HAR,[[.70,.70,-.26],[.71,.70,.05],[.70,.72,.42]],.028,.022,BONEC,BONED,7,6);R.at(new THREE.SphereGeometry(1,9,7),HAR,BONEC,.70,.735,.46,[.068,.075,.09]);R.at(new THREE.SphereGeometry(1,7,5),HAR,0x1c1410,.672,.755,.525,.02);R.at(new THREE.SphereGeometry(1,7,5),HAR,0x1c1410,.728,.755,.525,.02);for(let i=0;i<3;i++)tuft(R,HAR,.70,.70,.34-.06*i,.12,0x4a5a20,rn);for(let i=0;i<5;i++)R.at(st[i%4],HAR,0x6a5236,.70+.045*sin(i*1.4),.70+.045*cos(i*1.4),.02,[.034,.034,.05],i,0,0,2)}
 return R.geo()}
// the gourds with the living water: each hangs on a bone of its own (18, 19, 21 are free), so that it can be broken off
export const GOURD=[18,19,21],GAT=[[-.30,.90,.27],[.0,.88,.42],[.30,.90,.27]];
const gourdG=()=>{const R=new Rig(),L=new THREE.LatheGeometry([[0,-.11],[.06,-.1],[.088,-.05],[.075,.0],[.04,.035],[.045,.065],[.028,.1],[.014,.12],[0,.122]].map(p=>new THREE.Vector2(...p)),12);GAT.forEach(([x,y,z],i)=>R.at(L,GOURD[i],0xffffff,x,y,z));return R.geo()};
let MAT=null,GM=null;const mats=()=>{if(!MAT){MAT=new THREE.MeshStandardMaterial({vertexColors:true,map:rockTex,normalMap:rockN,roughness:.9,envMapIntensity:.4});MAT.color.setRGB(3.1,3.0,2.9);GM=new THREE.MeshStandardMaterial({color:0x6e5a1c,roughness:.4,emissive:0x5a8a10,emissiveIntensity:.38})}return[MAT,GM]};
const GEO={};export const NBONE=22;
// the mesh follows the bones of the body at the very moment of drawing, so nothing lags behind
export function hide(z,role,scene){const [m,gm]=mats(),bones=Array.from({length:NBONE},()=>new THREE.Bone()),sk=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4()));z.gourds=role==='lift'?3:0;const gk=[1,1,1];
 sk.update=()=>{const M=z.b.M,B=sk.boneMatrices;if(!M)return;for(let i=0;i<NBONE;i++){let s=i,k=1;if(z.gourds!==undefined&&role==='lift'){const j=GOURD.indexOf(i);if(j>=0){s=PEL;gk[j]+=((j<z.gourds?1:0)-gk[j])*.25;k=max(.001,gk[j])}}const o=s*12,q=i*16,c=k<1?GAT[GOURD.indexOf(i)]:null;for(let r=0;r<3;r++){const a=M[o+r*4],b=M[o+r*4+1],d=M[o+r*4+2];B[q+r]=a*k;B[q+4+r]=b*k;B[q+8+r]=d*k;B[q+12+r]=M[o+r*4+3]+(c?(1-k)*(a*c[0]+b*c[1]+d*c[2]):0)}B[q+3]=B[q+7]=B[q+11]=0;B[q+15]=1}if(sk.boneTexture)sk.boneTexture.needsUpdate=true};
 const L=[[GEO[role]||(GEO[role]=wear(role)),m]];if(role==='lift')L.push([GEO.gourd||(GEO.gourd=gourdG()),gm]);
 const o=L.map(([g,t])=>{const e=new THREE.SkinnedMesh(g,t);e.bindMode='detached';e.bind(sk,new THREE.Matrix4());e.frustumCulled=false;e.castShadow=e.receiveShadow=true;e.matrixAutoUpdate=false;scene.add(e);return e});
 return{o,show(v){for(const e of o)e.visible=v},off(){for(const e of o)scene.remove(e);sk.dispose()}}}
export function shape(z,role){const b=z.b;b.mold=MOLD[role];b.gait=WALK[role];b.face=[ID[role],0,0]}
// ---- the trunk of the second brother: bark, a pale break at one end, a torn root at the other, two ropes where his hands go
export function oak(len,r){const n=16,m=22,P=[],C=[],U=[],I=[],bark=new THREE.Color(0x6a5038),dark=new THREE.Color(0x3c2c1e),pale=new THREE.Color(0xc8a470),c=new THREE.Color();
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m,a=j/n*2*PI,y=-len/2+len*t,R=r*(1.12-.2*t)*(1+.05*sin(a*5+t*5)+.035*sin(a*9-t*13))*(t<.1?1+(.1-t)*4.2*(1+.6*sin(a*4)):1),e=i===m?r*.5*abs(sin(a*4.5)):0;P.push(cos(a)*R,y+e,sin(a)*R);U.push(j/n*2,y*.3);c.copy(bark).lerp(dark,.5+.5*sin(a*7+t*21)*sin(t*31+a*2));if(i===m)c.copy(pale);C.push(c.r,c.g,c.b);if(i<m&&j<n){const k=i*(n+1)+j;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
 for(const i of[0,m]){const k=P.length/3;P.push(0,(i?len/2-.08:-len/2+.05),0);U.push(.5,.5);C.push(...(i?[pale.r,pale.g,pale.b]:[dark.r,dark.g,dark.b]));for(let j=0;j<n;j++){const x=i*(n+1)+j;i?I.push(k,x+1,x):I.push(k,x,x+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const R=new Rig();const M=new THREE.Matrix4();R.add(g,M,0,0xffffff);{/* the colours of the bark are kept */const o=g.attributes.color;for(let i=0;i<o.count;i++){R.C[i*3]=o.getX(i);R.C[i*3+1]=o.getY(i);R.C[i*3+2]=o.getZ(i);R.U[i*2]=U[i*2];R.U[i*2+1]=U[i*2+1]}}
 for(let i=0;i<8;i++){const a=i*2.4,y=-len/2+len*(.2+i*.095);R.horn(0,[[cos(a)*r*.7,y,sin(a)*r*.7],[cos(a)*(r+.3),y+.22,sin(a)*(r+.3)]],.11,.075,0x5a4430,0xb8935f,7,3)}
 for(let i=0;i<6;i++){const a=i/6*2*PI+.3;R.horn(0,[[cos(a)*r*.9,-len/2+.3,sin(a)*r*.9],[cos(a)*r*1.7,-len/2-.05,sin(a)*r*1.7],[cos(a)*r*2,-len/2-.45,sin(a)*r*1.9]],.15,.035,0x4c3826,0x3a2a1c,6,5)}
 for(const y of[-len*.12,-len*.09,len*.06,len*.09])R.at(new THREE.TorusGeometry(r*1.06,.05,6,18),0,0xb09458,0,y,0,1,PI/2,0,0,1);return R.geo()}
export const oakMat=()=>new THREE.MeshStandardMaterial({vertexColors:true,map:woodTex,normalMap:woodB,roughness:.95,envMapIntensity:.3});
