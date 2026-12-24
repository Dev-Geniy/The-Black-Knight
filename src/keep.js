// ===== the castle of the king in its true size: a walled base with four round towers, a gatehouse with a balcony over it,
// a great hall under slate and the high tower. Front looks to z+. One unit is one metre
import * as THREE from 'three';
import {V,M,Kit,B,C,SP,K,T,O,D,basic,planar,aged,clothMat,flagG,dropG,brickTex,brickB,stoneTex,stoneN,woodTex,woodB,metalTex,metalN,metalR,dotTex,tx,mesh,buildLeaf} from './world.js';
const H=Math.PI/2,P2=Math.PI*2;
// where a man can stand: BX,BZ - half sizes of the base; Y - height of the terrace; KX,KZ - the hall on it; GX,GZ - the gatehouse; the flight of steps runs along the east wall
export const CASTLE={BX:10,BZ:9,Y:6,KX:6.8,KZ:6,GX:3.3,GZ:11.6,SX:12.5,S0:5,S1:-6,TR:2.5,DOOR:12.6};
const Q=CASTLE,TOW=[[Q.BX,Q.BZ],[-Q.BX,Q.BZ],[-Q.BX,-Q.BZ],[Q.BX,-Q.BZ]];
// circles that stand on the ground: corner towers, the turrets of the gate, the apse behind
const RND=[...TOW.map(([x,z])=>[x,z,Q.TR+.45]),[3.55,11.5,1.35],[-3.55,11.5,1.35],[0,-9.4,3.45]];
const rectD=(x,z,x0,x1,z0,z1)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1));
// distance from a point on the ground to the walls of the castle; 0 inside
export const castleD=(x,z)=>{let d=Math.min(rectD(x,z,-Q.BX,Q.BX,-Q.BZ,Q.BZ),rectD(x,z,-Q.GX,Q.GX,0,Q.GZ),rectD(x,z,Q.BX,Q.SX,Q.S1-.5,Q.S0));for(const [a,b,r] of RND)d=Math.min(d,Math.max(0,Math.hypot(x-a,z-b)-r));return d};
// does a straight line go past the castle?
export const castleClear=(x0,z0,x1,z1,m=.4)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,z1-z0)/1.2));for(let i=0;i<=n;i++)if(castleD(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)<m)return false;return true};
const outRect=(p,r,x0,x1,z0,z1)=>{x0-=r;x1+=r;z0-=r;z1+=r;if(p.x<=x0||p.x>=x1||p.z<=z0||p.z>=z1)return false;const l=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],m=Math.min(...l);if(m===l[0])p.x=x0;else if(m===l[1])p.x=x1;else if(m===l[2])p.z=z0;else p.z=z1;return true};
const outRound=(p,r)=>{for(const [x,z,R] of RND){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||.01,m=R+r;if(d<m){p.x=x+dx/d*m;p.z=z+dz/d*m}}};
export function castlePush(p,r){if(Math.abs(p.x)>Q.SX+2||Math.abs(p.z)>15)return;for(let i=0;i<2;i++){outRect(p,r,-Q.BX,Q.SX,Q.S1-.5,Q.S0);outRect(p,r,-Q.BX,Q.BX,-Q.BZ,Q.BZ);outRect(p,r,-Q.GX,Q.GX,0,Q.GZ);outRound(p,r)}}
const stairY=z=>Math.min(1,Math.max(0,(Q.S0-z)/(Q.S0-Q.S1)))*Q.Y;
// the floor above the ground: height, or null where there is no floor
export function castleFloor(x,z,r=.4){if(x>Q.BX-.05+r*.5&&x<Q.SX-.25-r*.5&&z<Q.S0+1&&z>Q.S1-.45)return stairY(z);
 const Yt=Q.Y;if(x>Q.BX-1&&x<=Q.BX+.3&&z<Q.S1+1.15&&z>Q.S1-.35)return Yt;for(const [a,b] of TOW)if(Math.hypot(x-a,z-b)<Q.TR+.15+r)return null;
 if(Math.abs(x)<Q.GX-.35-r&&z>0&&z<Q.GZ-.35-r||Math.abs(x)<Q.BX-.35-r&&Math.abs(z)<Q.BZ-.35-r){if(Math.abs(x)<Q.KX+.25+r&&Math.abs(z)<Q.KZ+.25+r)return null;return Yt}return null}
// is a point of the air inside the stone? for the camera
export function castleSolid(x,y,z,lv){if(Math.abs(x)>13.8||Math.abs(z)>14)return false;const m=.55;if(y<Q.Y+1&&(Math.abs(x)<Q.BX+m&&Math.abs(z)<Q.BZ+m||Math.abs(x)<Q.GX+m&&z>0&&z<Q.GZ+m))return !(y>Q.Y-.2&&castleFloor(x,z,-.2)!==null);if(x>0&&x<Q.SX+m&&z<Q.S0+m&&z>Q.S1-.8&&y<stairY(z)+.1)return true;
 const S=SZ(lv);for(const [a,b] of TOW)if(Math.hypot(x-a,z-b)<Q.TR+m&&y<S.ht+1.5)return true;for(const s of[-1,1])if(Math.hypot(x-s*3.55,z-11.5)<1.8&&y<9.5)return true;
 const top=Q.Y+S.hk;if(Math.abs(x)<Q.KX+m&&Math.abs(z)<Q.KZ+m&&y<top+.4)return true;if(y>=top&&y<top+S.kr&&Math.abs(z)<(Q.KZ+.6)*(1-(y-top)/S.kr)&&Math.abs(x)<Q.KX+.5)return true;return Math.abs(x)<3.7&&Math.abs(z+1.6)<3.7&&y<S.yt||Math.hypot(x,z+9.4)<3.6&&y<8.5}
const SZ=lv=>{const i=Math.min(7,Math.max(1,lv))-1;return{ht:[10.5,13.5,14.5,15.5,17.5,19,21][i],hr:[4.2,5.4,6,6.6,9,10.5,12][i],hk:[4.6,6.6,7.2,7.8,8.6,9.2,10][i],kr:[4.4,5,5.2,5.4,6.4,6.8,7.2][i],yt:[15.5,21,23,25,27.5,30,33][i],sp:[4,5.4,6.2,7,11,13.5,16][i]}};
export const castleTop=lv=>{const s=SZ(lv);return s.yt+s.sp+1.6};
// ---- materials
const mk=(k,o,moss,dirt)=>{const m=aged(M(0xffffff,{vertexColors:true,...o}),moss,dirt,2.4);m.userData.k=k;return m};
const slate=tx('slate',1),slateN=tx('slate_n'),gran=tx('gran',1),granN=tx('gran_n');
const STONE=mk(.3,{map:brickTex,normalMap:brickB,roughness:.93,envMapIntensity:.3},.5,.45),DSTONE=mk(.26,{map:stoneTex,normalMap:stoneN,roughness:.8,envMapIntensity:.55},.22,.35),TRIM=mk(.34,{map:gran,normalMap:granN,roughness:.88,envMapIntensity:.3},.4,.4),
 SLATE=mk(.42,{map:slate,normalMap:slateN,roughness:.68,envMapIntensity:.55},.35,0),WOOD=mk(.45,{map:woodTex,normalMap:woodB,roughness:.9,envMapIntensity:.25},.15,.35),IRON=M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughnessMap:metalR,roughness:.8,metalness:.8,envMapIntensity:.8}),
 GLASS=M(0xffffff,{vertexColors:true,roughness:.16,metalness:.3,envMapIntensity:1.5}),PLAST=mk(.34,{map:gran,normalMap:granN,roughness:.96,envMapIntensity:.2},.1,.5),DARK=basic(0x030304),
 WARM=new THREE.MeshBasicMaterial({vertexColors:true}),FM=clothMat(false),DM=clothMat(true),HALO=[0xffb060,0xff5a2a].map(c=>basic(c,{map:dotTex,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));
IRON.userData.k=.5;
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const cache={};
function make(lv){sd=41;const S=SZ(lv),dark=lv>4,wood=lv===1,k={},add=(m,g,c,p,r,s)=>{(k[m]=k[m]||new Kit()).a(g,c,p,r,s)},GD=0xc99a3e,
  A=dark?0xb4b8c6:[0xb7ab98,0xc2b8a6,0xb4b2ac,0xa6acb6][lv-1],E=dark?0x6d707c:[0xc9bda6,0xd4cab6,0xc6c4bc,0xb8bec8][lv-1],F=dark?0x4a4d58:[0x9a907e,0xa69b88,0x8f8d88,0x7e848e][lv-1],R=dark?0x5a5c6a:wood?0x8a6a48:[0,0xb8c0cc,0x9fb0c8,0x90a4c4][lv-1],ST=dark?'dstone':'stone',RF=wood?'wood':'slate',lit=dark?[4.2,.95,.22]:[3.4,1.75,.62],litC=new THREE.Color(...lit);
  const vc=()=>{const f=.82+rnd()*.3;return new THREE.Color(A).multiplyScalar(f).getHex()},ec=()=>new THREE.Color(E).multiplyScalar(.84+rnd()*.24).getHex();
  // pieces placed in front of a wall: P=[x,y,z,turn]; a along the wall, b up, o outwards
  const put=(P,m,g,c,a,b,o,rz=0,s=1,rx=0)=>{const q=Math.cos(P[3]),n=Math.sin(P[3]);if(rx){g=g.clone();g.rotateX(rx)}add(m,g,c,[P[0]+a*q+o*n,P[1]+b,P[2]-a*n+o*q],[0,P[3],rz],s)};
  // a window: a dark or a glowing pane in a frame of cut stone with a pointed or a round head
  const win=(P,w,h,o={})=>{const on=o.on??rnd()<.68,d=o.d??.26,j=o.j??.2,g=o.g||0;put(P,on?'warm':'glass',B(w,h,.06),on?0xffffff:0x26303c,0,h/2,.03);const rr=w/2,hd=o.head??1.15;/* the head */const tri=new THREE.CylinderGeometry(rr,rr,.06,14,1,false,-H,Math.PI);tri.rotateX(-H);tri.scale(1,hd,1);const q=tri.toNonIndexed();put(P,on?'warm':'glass',q,on?0xffffff:0x26303c,0,h,.03);
    for(const s of[-1,1]){const nb=Math.max(2,Math.round(h/.42));for(let i=0;i<nb;i++)put(P,'trim',B(j*(i%2?1:1.35),h/nb*.97,d),ec(),s*(w/2+j*(i%2?.5:.675)),h/nb*(i+.5),d/2)}
    const n=w>1.4?11:7;for(let i=0;i<n;i++){const u=(i+.5)/n*Math.PI,cx=Math.cos(u)*(rr+j*.55),cy=Math.sin(u)*(rr*hd+j*.55);put(P,'trim',B(j*1.15,Math.PI*(rr+j)/n*1.04,d),ec(),cx,h+cy,d/2,Math.atan2(cy,cx*hd*hd))}
    put(P,'trim',B(w+j*3.2,.16,d+.14),E,0,-.08,(d+.14)/2);if(w>.5){const m=w>1?2:1;for(let i=1;i<=m;i++)put(P,'trim',B(.07,h+rr*hd*(m===1?.95:.8),.12),F,(i/(m+1)-.5)*w,(h+rr*hd*.8)/2,.08);for(let y=.55;y<h;y+=.62)put(P,'iron',B(w,.035,.05),0x30323a,0,y,.08)}
    if(g){put(P,'trim',B(w+j*3.4,.12,d+.16),F,0,h+rr*hd+j*1.4,(d+.16)/2)}};
  const slit=(P,h=1.1)=>{put(P,'dark',B(.13,h,.05),0,0,0,.02);for(const s of[-1,1])put(P,'trim',B(.22,h+.34,.12),ec(),s*.19,0,.05);put(P,'trim',B(.62,.18,.14),E,0,h/2+.14,.06);put(P,'dark',B(.4,.12,.05),0,0,.05,.025)};
  // four faces of a box
  const face=(cx,cz,hx,hz,s,u,y,o=0)=>{const r=[0,H,Math.PI,-H][s],w=(s%2?hx:hz)+o,q=Math.cos(r),n=Math.sin(r);return[cx+u*q+w*n,y,cz-u*n+w*q,r]};
  // blocks at the corners of a box, long and short in turn
  const quoins=(cx,cz,hx,hz,y0,y1)=>{const n=Math.round((y1-y0)/.5);for(let i=0;i<n;i++)for(const [a,b] of[[1,1],[-1,1],[-1,-1],[1,-1]]){const l=i%2;add('trim',B(l?.95:.6,.47,l?.6:.95),ec(),[cx+a*(hx-(l?.42:.24)),y0+(i+.5)*(y1-y0)/n,cz+b*(hz-(l?.24:.42))])}};
  // corbels, an overhanging wall-walk, teeth with coping
  const tooth=(P,w,i,big)=>{const h=big?1.15:.95;put(P,ST,B(w,h,.42),vc(),0,h/2+.55,-.2);put(P,'trim',B(w+.14,.13,.56),ec(),0,h+.6,-.2);if(i%2===0&&w>.7)put(P,'dark',B(.09,.6,.03),0,0,.95,.015);if(dark){put(P,'trim',K(.17,1.1,4),F,0,h+1.15,-.2,0,1)}};
  const crown=(cx,cz,hx,hz,y,skip,gap=1.62)=>{for(let s=0;s<4;s++){const L=(s%2?hz:hx)+.5,n=Math.max(2,Math.round(L*2/.82));for(let i=0;i<n;i++){const u=-L+(i+.5)*2*L/n;if(skip&&skip(s,u))continue;const P=face(cx,cz,hx,hz,s,u,y);put(P,'trim',B(.34,.3,.42),ec(),0,-.62,.2);put(P,'trim',B(.34,.3,.72),ec(),0,-.32,.3)}
     const m=Math.max(2,Math.round(L*2/gap));const seg=2*L/m;for(let i=0;i<m;i++){const u=-L+(i+.5)*seg;if(skip&&skip(s,u))continue;const P=face(cx,cz,hx,hz,s,u,y,.62);put(P,'trim',B(seg*1.01,.26,1.1),E,0,-.06,-.5);put(P,ST,B(seg*1.01,.5,.42),vc(),0,.32,-.2);tooth(P,seg*.6,i,1)}}};
  const ringCrown=(cx,cz,r,y,n)=>{for(let i=0;i<n*2;i++){const t=i/n/2*P2,P=[cx+Math.sin(t)*r,y,cz+Math.cos(t)*r,t];put(P,'trim',B(.3,.3,.4),ec(),0,-.62,.16);put(P,'trim',B(.3,.3,.7),ec(),0,-.32,.26)}add('trim',C(r+.62,r+.62,.26,32),E,[cx,y-.06,cz]);add(ST,C(r+.6,r+.6,.5,32),A,[cx,y+.3,cz]);const w=P2*(r+.5)/n*.6;for(let i=0;i<n;i++){const t=(i+.5)/n*P2;tooth([cx+Math.sin(t)*(r+.6),y,cz+Math.cos(t)*(r+.6),t],w,i)}};
  const cone=(cx,cz,r,y,h,n=28)=>{if(wood){add('wood',K(r,h,14),R,[cx,y+h/2,cz])}else{add('slate',C(r*.62,r*.8,h*.18,n),R,[cx,y+h*.2,cz]);add('slate',C(r*.8,r*1.08,h*.11,n),R,[cx,y+h*.055,cz]);add('slate',K(r*.62,h*.71,n),R,[cx,y+h*.29+h*.355,cz])}add('wood',C(r*1.06,r*1.0,.12,n),0x5a4634,[cx,y-.05,cz]);add('iron',C(.04,.07,1.3,6),0x34363e,[cx,y+h+.45,cz]);add('gold',SP(.15,10,8),GD,[cx,y+h+.25,cz]);add('gold',K(.07,.42,6),GD,[cx,y+h+1.25,cz])};
  const hip=(cx,cz,hx,hz,y,h,rl)=>{const e=.55,a=hx+e,b=hz+e,p=[],tri=(...v)=>v.forEach(q=>p.push(cx+q[0],y+q[1],cz+q[2])),l=[-rl,h,0],r=[rl,h,0],q=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b]];tri(q[0],q[1],r);tri(q[0],r,l);tri(q[2],q[3],l);tri(q[2],l,r);tri(q[1],q[2],r);tri(q[3],q[0],l);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();add(RF,g,R);add('wood',B(a*2,.2,b*2),0x5a4634,[cx,y-.1,cz]);
    // ridge and hips are covered with lead
    const bar=(m,n)=>{const d=V(n[0]-m[0],n[1]-m[1],n[2]-m[2]),L=d.length(),e_=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.normalize()));add('iron',B(.24,.24,L),0x5a606c,[cx+(m[0]+n[0])/2,y+(m[1]+n[1])/2,cz+(m[2]+n[2])/2],[e_.x,e_.y,e_.z])};bar(l,r);bar(q[0],l);bar(q[3],l);bar(q[1],r);bar(q[2],r);for(const s of[-1,1]){add('gold',SP(.18,10,8),GD,[cx+s*rl,y+h+.3,cz]);add('iron',K(.09,1.5,6),0x3a3d46,[cx+s*rl,y+h+1,cz])}};
  const gable=(P,w,h,d,rf=RF)=>{const p=[],t=(...v)=>v.forEach(q=>p.push(...q)),a=w/2;t([-a,0,0],[a,0,0],[0,h,0]);t([a,0,0],[a,0,-d],[0,h,-d]);t([a,0,0],[0,h,-d],[0,h,0]);t([-a,0,-d],[-a,0,0],[0,h,0]);t([-a,0,-d],[0,h,0],[0,h,-d]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();put(P,rf,g,R,0,0,0)};
  const buttress=(P,h)=>{let y=0;[[1.25,1.5,.42],[1.05,1.05,.34],[.85,.62,.24]].forEach(([w,d,f])=>{const q=h*f;put(P,ST,B(w,q,d),vc(),0,y+q/2,d/2-.05);put(P,'trim',B(w+.12,.14,d+.12),ec(),0,y+q,d/2-.02);const s=new THREE.CylinderGeometry(.01,d*.72,.5,4,1);y+=q})};
  const flags=[],drops=[],lamps=[];
  // ---- the base
  const {BX,BZ,Y,KX,KZ,GX,GZ}=Q;add(ST,B(BX*2,Y,BZ*2),A,[0,Y/2,0]);{const g=new THREE.CylinderGeometry(1,1.075,1.7,4,1);g.rotateY(Math.PI/4);g.scale(BX*Math.SQRT2+.02,1,BZ*Math.SQRT2+.02);add(ST,g.toNonIndexed(),F,[0,.85,0])}for(const y of[1.72,4.55])add('trim',B(BX*2+.36,.2,BZ*2+.36),E,[0,y,0]);add('trim',B(BX*2-.4,.16,BZ*2-.4),F,[0,Y-.06,0]);
  for(const x of[-6.6,-3.3])buttress(face(0,0,BX,BZ,2,x,0),4.4);for(const x of[6.6,3.9])buttress(face(0,0,BX,BZ,2,x,0),4.4);for(const u of[-4.4,0,4.4])buttress(face(0,0,BX,BZ,3,u,0),4.4);
  for(const u of[-2.2,2.2,-5.9,5.9])win(face(0,0,BX,BZ,3,u,2.5),.62,1.1);for(const u of[-5.2,5.2])win(face(0,0,BX,BZ,0,u,2.4),.8,1.3,{on:1});for(const u of[-5,5.3])win(face(0,0,BX,BZ,2,u,2.5),.62,1.1);
  crown(0,0,BX,BZ,Y,(s,u)=>s===1&&u>4.6&&u<7||s===0&&Math.abs(u)<GX+.7);
  // ---- steps along the east wall, a solid flight with a parapet
  {const n=36,l=(Q.S0-Q.S1)/n,w=Q.SX-BX;for(let i=0;i<n;i++){const h=Y*(i+1)/n,z=Q.S0-(i+.5)*l;add('trim',B(w,.1,l*1.25),ec(),[BX+w/2,h-.05,z]);if(i%3===1)add(ST,B(w-.04,Math.max(.12,h-.24),l*3.02),A,[BX+w/2,Math.max(.12,h-.24)/2,z])}
   add(ST,B(w+.02,Y,.9),A,[BX+w/2,Y/2-.05,Q.S1-.4]);add('trim',B(w,.12,.95),E,[BX+w/2,Y-.03,Q.S1-.4]);const a=Math.atan2(Y,Q.S0-Q.S1),L=Math.hypot(Y,Q.S0-Q.S1);add(ST,B(.3,.95,L),A,[Q.SX-.13,Y/2+.42,(Q.S0+Q.S1)/2],[a,0,0]);add('trim',B(.46,.14,L+.1),E,[Q.SX-.13,Y/2+.95,(Q.S0+Q.S1)/2],[a,0,0]);add(ST,B(.3,1.05,1.0),A,[Q.SX-.13,Y+.5,Q.S1-.4]);add('trim',B(.46,.14,1.1),E,[Q.SX-.13,Y+1.06,Q.S1-.4]);add(ST,B(w,1.05,.3),A,[BX+w/2,Y+.5,Q.S1-.76]);add('trim',B(w+.1,.14,.46),E,[BX+w/2,Y+1.06,Q.S1-.76]);
   add(ST,B(.62,1.7,.62),A,[Q.SX-.1,.85,Q.S0+.15]);add('trim',B(.8,.18,.8),E,[Q.SX-.1,1.78,Q.S0+.15]);lamps.push([Q.SX-.1,2.1,Q.S0+.15,.8]);
   for(const [z,h] of[[.2,1.9],[-2.4,3.1],[-4.9,4.3]]){const P=[Q.SX,0,z,H];put(P,'dark',B(1.5,h*.62,.05),0,0,h*.31,.01);const t=new THREE.CylinderGeometry(.75,.75,.05,14,1,false,-H,Math.PI);t.rotateX(-H);put(P,'dark',t.toNonIndexed(),0,0,h*.62,.01);for(let i=0;i<8;i++){const u=(i+.5)/8*Math.PI;put(P,'trim',B(.3,.36,.2),ec(),Math.cos(u)*.9,h*.62+Math.sin(u)*.9,.06,u)}for(const s of[-1,1])put(P,'trim',B(.28,h*.62,.2),E,s*.89,h*.31,.06)}}
  // ---- corner towers
  TOW.forEach(([x,z],i)=>{const r=Q.TR,h=S.ht+(i%2?.0:.9)*(dark?1.4:1),col=A;add(ST,C(r*.96,r,h,32),col,[x,h/2,z]);add(ST,C(r*1.01,r+.45,2.4,32),F,[x,1.2,z]);for(const y of[2.42,Y+.1,h-2.2])add('trim',C(r+.13,r+.13,.2,32),E,[x,y,z]);
    const fr=Math.atan2(x,z);for(const [t,y] of[[0,3.6],[.75,Y+2.2],[-.75,Y+2.2],[0,h-4],[.9,h-1.9],[-.9,h-1.9]]){const u=fr+t;slit([x+Math.sin(u)*r*.985,y,z+Math.cos(u)*r*.985,u],1.2)}for(const t of[-.45,.45]){const u=fr+t;win([x+Math.sin(u)*(r*.965),h-5.6,z+Math.cos(u)*(r*.965),u],.5,1.05,{d:.22})}
    ringCrown(x,z,r*.96,h,13);if(wood){for(const [a,b] of[[1,1],[1,-1],[-1,1],[-1,-1]])add('wood',B(.2,2.3,.2),0x6a4c32,[x+a*1.5,h+1.1,z+b*1.5]);cone(x,z,r*1.15,h+2.3,S.hr)}else{add(ST,C(r*.72,r*.74,2.5,26),A,[x,h+1.25,z]);add('trim',C(r*.8,r*.74,.24,26),E,[x,h+2.45,z]);for(let j=0;j<6;j++){const u=j/6*P2+.3;win([x+Math.sin(u)*r*.715,h+.95,z+Math.cos(u)*r*.715,u],.34,.6,{d:.14,j:.12,on:j%2})}cone(x,z,r*.88,h+2.6,S.hr)}
    flags.push([x,h+(wood?2.3:2.6)+S.hr+.85,z,1.5]);if(dark)for(let j=0;j<4;j++){const u=j*H+.78;add('trim',K(.2,2.6,4),F,[x+Math.sin(u)*r*1.12,h+2.3,z+Math.cos(u)*r*1.12])}});
  // ---- the gatehouse, its balcony carries the king
  add(ST,B(GX*2,Y,GZ-BZ),A,[0,Y/2,(GZ+BZ)/2]);add(ST,B(GX*2+.3,1.5,GZ-BZ+.15),F,[0,.75,(GZ+BZ)/2+.08]);add('trim',B(GX*2-.3,.16,GZ-4),F,[0,Y-.06,(GZ+4)/2]);
  {const P=[0,0,GZ,0];/* the portal: three orders of arches, one inside another */put(P,'dark',B(3,3.3,.06),0,0,1.65,.02);{const t=new THREE.CylinderGeometry(1.5,1.5,.06,20,1,false,-H,Math.PI);t.rotateX(-H);t.scale(1,1.12,1);put(P,'dark',t.toNonIndexed(),0,0,3.3,.02)}
   [[1.5,.34,.75],[1.84,.34,.5],[2.18,.38,.28]].forEach(([r,j,d],o)=>{for(const s of[-1,1]){for(let i=0;i<7;i++)put(P,'trim',B(j*.98,.46,d),ec(),s*(r+j/2),.24+i*.471,d/2);if(o<2){put(P,'trim',C(.1,.1,2.9,10),E,s*(r+j*.98),1.75,d+.02);put(P,'trim',B(.32,.2,.32),E,s*(r+j*.98),3.3,d);put(P,'trim',B(.32,.24,.32),F,s*(r+j*.98),.16,d)}}const n=13+o*2;for(let i=0;i<n;i++){const u=(i+.5)/n*Math.PI,cx=Math.cos(u)*(r+j/2),cy=Math.sin(u)*(r*1.12+j/2);put(P,'trim',B(j*.98,Math.PI*(r+j)/n*1.06,d),ec(),cx,3.3+cy,d/2,Math.atan2(cy,cx*1.25))}});
   // teeth of the raised portcullis
   for(let i=0;i<9;i++){put(P,'iron',B(.09,1,.09),0x44474f,-1.3+i*.325,3.9,.14);put(P,'iron',K(.08,.3,4),0x6a6e78,-1.3+i*.325,3.28,.14,Math.PI)}for(const y of[3.7,4.2])put(P,'iron',B(2.8,.08,.07),0x44474f,0,y,.14);
   // steps, the coat of arms
   for(let i=0;i<3;i++)put(P,'trim',B(6.4-i*.7,.17,1.5-i*.4),ec(),0,.085+i*.17,.75-i*.2);
   const cr=(y,k)=>{put(P,'gold',B(1.15*k,.16*k,.16),GD,0,y+.62*k,.34);for(let i=-2;i<3;i++)put(P,'gold',K(.11*k,.5*k,5),GD,i*.25*k,y+(.95-Math.abs(i)*.05)*k,.34);const g=new THREE.CylinderGeometry(.62*k,.1*k,1.1*k,6,1);g.scale(1,1,.22);put(P,'iron',g.toNonIndexed(),dark?0x5a1014:0x7a1a20,0,y-.1*k,.3);put(P,'gold',B(.1*k,.8*k,.1),GD,0,y-.05*k,.42);put(P,'gold',B(.5*k,.1*k,.1),GD,0,y+.16*k,.42)};cr(6.1-.3,.62)}
  crown(0,(GZ)/2,GX,GZ/2,Y,(s,u)=>s===2||s%2&&(s===1?-u:u)+GZ/2<BZ+.9,1.3);
  for(const s of[-1,1]){const x=s*3.55,z=11.5,r=1.12,h=Y+2.4;add(ST,C(r*.96,r,h,20),A,[x,h/2,z]);add(ST,C(r,r+.24,1.6,20),F,[x,.8,z]);for(const y of[1.62,4.55,h-.1])add('trim',C(r+.13,r+.13,.18,20),E,[x,y,z]);slit([x,3.1,z+r*.98,0],1.2);slit([x+s*r*.98,3.1,z,s*H],1.2);for(let j=0;j<5;j++){const t=j/5*P2;win([x+Math.sin(t)*r*.95,h-1.55,z+Math.cos(t)*r*.95,t],.3,.7,{d:.13,j:.11,on:j%2===0})}cone(x,z,r*1.12,h+.05,S.hr*.55,20);drops.push([s*4.95,5.35,9.35,0,1.55]);
    /* fire bowls at the gate */add('trim',C(.34,.46,.9,10),F,[s*3.9,.45,14]);add('iron',C(.5,.2,.42,12),0x3c3e46,[s*3.9,1.1,14]);lamps.push([s*3.9,1.45,14,1.2]);const L=[s*2.95,3.05,GZ+.62];add('iron',B(.07,.07,.6),0x34363e,[L[0],L[1]+.3,GZ+.35]);add('iron',C(.16,.12,.4,6),0x34363e,L);lamps.push([L[0],L[1]+.02,L[2],.5])}
  // ---- the great hall on the terrace
  const y1=Y+S.hk;if(wood){add('stone',B(KX*2,1.2,KZ*2),F,[0,Y+.6,0]);add('plast',B(KX*2-.1,S.hk-1.2,KZ*2-.1),0xd8ccb0,[0,Y+1.2+(S.hk-1.2)/2,0]);
    for(let s=0;s<4;s++){const W=s%2?KZ:KX,n=Math.round(W*2/1.9);for(let i=0;i<=n;i++){const P=face(0,0,KX,KZ,s,-W+i*2*W/n,Y+1.2);put(P,'wood',B(.26,S.hk-1.2,.2),0x5a402a,0,(S.hk-1.2)/2,.02);if(i<n&&i%2===(s%2))put(P,'wood',B(.18,2.3,.14),0x5a402a,W/n,(S.hk-1.2)/2,.01,.75)}for(const y of[0,1.7,S.hk-1.35]){put(face(0,0,KX,KZ,s,0,Y+1.2+y),'wood',B(W*2+.1,.26,.24),0x5a402a,0,0,.02)}}}
  else{add(ST,B(KX*2,S.hk,KZ*2),A,[0,Y+S.hk/2,0]);add('trim',B(KX*2+.3,.5,KZ*2+.3),F,[0,Y+.25,0]);add('trim',B(KX*2+.24,.2,KZ*2+.24),E,[0,Y+3.9,0]);quoins(0,0,KX,KZ,Y+.5,y1-.3)}
  for(let s=0;s<4;s++){const W=s%2?KZ:KX,l=s%2?[-3.7,0,3.7]:s?[-4.9,4.9]:[-4.8,4.8];for(const u of l)win(face(0,0,KX,KZ,s,u,Y+1.5),.95,1.35,{g:1});if(S.hk>6)for(const u of s%2?[-4,-1.35,1.35,4]:[-5.2,-3.1,-1.05,1.05,3.1,5.2])win(face(0,0,KX,KZ,s,u,Y+4.6),.72,S.hk>8?1.9:1.25,{g:1});if(!wood)for(const u of s%2?[-2.7,2.7]:[-3.95+(s?.0:0),3.95])if(S.hk>7)put(face(0,0,KX,KZ,s,u,Y+.4),'trim',B(.5,S.hk-1,.3),F,0,(S.hk-1)/2,.12)}
  // the door to the terrace
  {const P=[0,Y,KZ,0];put(P,'dark',B(1.5,2.1,.06),0,0,1.05,.02);const t=new THREE.CylinderGeometry(.75,.75,.06,14,1,false,-H,Math.PI);t.rotateX(-H);put(P,'dark',t.toNonIndexed(),0,0,2.1,.02);for(const s of[-1,1])for(let i=0;i<5;i++)put(P,'trim',B(i%2?.34:.44,.41,.34),ec(),s*(.75+(i%2?.17:.22)),.21+i*.42,.17);for(let i=0;i<9;i++){const u=(i+.5)/9*Math.PI;put(P,'trim',B(.36,.36,.34),ec(),Math.cos(u)*.93,2.1+Math.sin(u)*.93,.17,u)}lamps.push([-1.6,Y+2.2,KZ+.4,.5],[1.6,Y+2.2,KZ+.4,.5])}
  for(let s=0;s<4;s++){const W=s%2?KZ:KX,n=Math.round(W*2/.8);for(let i=0;i<n;i++){const P=face(0,0,KX,KZ,s,-W+(i+.5)*2*W/n,y1);put(P,wood?'wood':'trim',B(.24,.3,.5),wood?0x5a402a:ec(),0,-.3,.2)}}
  hip(0,0,KX,KZ,y1+.1,S.kr,KX-3.3);
  for(const s of[0,2])for(const u of[-4.1,4.1]){const P=face(0,0,KX,KZ,s,u,y1+.55,-1.25);put(P,wood?'plast':ST,B(1.5,1.7,1.9),wood?0xd8ccb0:A,0,.55,-.95);win([P[0],P[1]+.1,P[2],P[3]],.62,.72,{d:.12,j:.13,on:1});gable([P[0]+Math.sin(P[3])*.22,P[1]+1.4,P[2]+Math.cos(P[3])*.22,P[3]],1.95,1.35,2.9)}
  for(const [x,z] of[[5.2,-2.4],[-5.2,2],[4.7,2.6]]){const h=S.kr*.95+1;add(ST,B(.85,h,.85),F,[x,y1+h/2,z]);add('trim',B(1.1,.2,1.1),E,[x,y1+h,z]);for(const q of[-.22,.22])add('trim',C(.14,.17,.5,8),0x7a5a48,[x+q,y1+h+.3,z])}
  // ---- the apse of the chapel behind
  add(ST,C(3,3.05,7.2,12),A,[0,3.6,-9.4]);add(ST,C(3.1,3.42,1.6,12),F,[0,.8,-9.4]);for(const y of[1.7,7.1])add('trim',C(3.2,3.2,.2,12),E,[0,y,-9.4]);if(!wood)cone(0,-9.4,3.1,7.2,3.6,12);else add('wood',K(3.4,3,12),R,[0,8.7,-9.4]);for(const t of[-1,-.5,.0,.5,1]){const u=Math.PI+t*1.05;win([Math.sin(u)*2.93,2.6,-9.4+Math.cos(u)*2.93,u],.55,2.6,{on:1})}
  // ---- the high tower
  {const cx=0,cz=-1.6,w=3.1,yt=S.yt,y0=y1;if(wood){add('stone',B(w*2,yt-Y-3,w*2),A,[cx,Y+(yt-Y-3)/2,cz]);quoins(cx,cz,w,w,y0,yt-3.2);add('wood',B(w*2+1,.3,w*2+1),0x5a402a,[cx,yt-3,cz]);add('wood',B(w*2+.7,2.6,w*2+.7),0x9a7a52,[cx,yt-1.6,cz]);for(let s=0;s<4;s++)for(const u of[-2,0,2]){win(face(cx,cz,w+.35,w+.35,s,u,yt-2.2),.5,.9,{d:.12,on:u===0});put(face(cx,cz,w,w,s,u,yt-3.7),'wood',B(.2,1.5,.2),0x5a402a,0,0,.3,0,1,.5)}hip(cx,cz,w+.35,w+.35,yt-.3,S.sp+.6,.4);flags.push([cx,yt+S.sp+1.2,cz,1.9])}
   else{add(ST,B(w*2,yt-Y,w*2),A,[cx,(yt+Y)/2,cz]);quoins(cx,cz,w,w,y0+1,yt-.9);const bh=Math.min(5.4,(yt-y1)*.36);for(const y of[y1+(yt-y1)*.34,yt-bh-1.5])add('trim',B(w*2+.34,.24,w*2+.34),E,[cx,y,cz]);
    for(let s=0;s<4;s++){for(const u of[-1.15,1.15])win(face(cx,cz,w,w,s,u,yt-bh-.9),1.2,bh-2.2,{g:1,on:1});for(let y=y1+3.4;y<yt-bh-3.4;y+=3.1)for(const u of[-1.2,1.2])win(face(cx,cz,w,w,s,u,y),.5,1.25,{});put(face(cx,cz,w,w,s,0,y0),'trim',B(.5,yt-y0-1,.26),F,0,(yt-y0-1)/2,.1)}
    crown(cx,cz,w,w,yt,null,1.24);
    // hanging turrets at the corners
    for(const [a,b] of[[1,1],[-1,1],[-1,-1],[1,-1]]){const x=cx+a*(w+.2),z=cz+b*(w+.2),h=dark?4.4:3.2;add('trim',C(.95,.12,2,16),E,[x,yt-2.4,z]);add(ST,C(.92,.95,h,16),A,[x,yt-1.4+h/2,z]);add('trim',C(1.04,1.04,.16,16),E,[x,yt-1.4,z]);add('trim',C(1.06,1,.18,16),E,[x,yt-1.45+h,z]);const f=Math.atan2(a,b);for(const t of[-.7,.7])win([x+Math.sin(f+t)*.89,yt-.2,z+Math.cos(f+t)*.89,f+t],.28,.8,{d:.11,j:.1,on:t>0});cone(x,z,1.12,yt-1.36+h,S.sp*.42,16);flags.push([x,yt-1.36+h+S.sp*.42+.7,z,.9])}
    // the spire
    add(ST,C(2.35,2.5,1.5,8),A,[cx,yt+.8,cz],[0,Math.PI/8,0]);add('trim',C(2.65,2.5,.24,8),E,[cx,yt+1.55,cz],[0,Math.PI/8,0]);for(let i=0;i<8;i++){const t=i/8*P2;win([cx+Math.sin(t)*2.26,yt+.35,cz+Math.cos(t)*2.26,t],.42,.5,{d:.12,j:.12,on:i%2})}
    cone(cx,cz,2.75,yt+1.6,S.sp,16);for(let i=0;i<4;i++){const t=i*H,q=S.sp*.2,r=2.75*.62*.98;const P=[cx+Math.sin(t)*r,yt+1.6+q,cz+Math.cos(t)*r,t];put(P,ST,B(.8,1.1,1),A,0,.5,-.1);win([P[0]+Math.sin(t)*.4,P[1]+.1,P[2]+Math.cos(t)*.4,t],.34,.5,{d:.1,j:.1,on:1});gable([P[0]+Math.sin(t)*.55,P[1]+1.02,P[2]+Math.cos(t)*.55,t],1.15,1.3,1.4)}
    flags.push([cx,yt+S.sp+2.5,cz,2.2])}
   if(dark){const n=lv-4;// ribs that hold the tower, thorns, the burning heart at the top
    for(const [a,b] of[[1,1],[-1,1],[-1,-1],[1,-1]]){const p0=V(a*(KX-.5),y1+.4,b*(KZ-.5)),p1=V(cx+a*(w+.1),yt-7,cz+b*(w+.1)),N=9;let q=p0.clone();for(let i=1;i<=N;i++){const u=i/N,r=p0.clone().lerp(p1,u);r.y=p0.y+(p1.y-p0.y)*Math.pow(u,1.7);const d=r.clone().sub(q),L=d.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.normalize()));add('trim',B(.42,.62,L*1.08),F,[(q.x+r.x)/2,(q.y+r.y)/2,(q.z+r.z)/2],[e.x,e.y,e.z]);if(i%2)add('trim',K(.13,1.1,4),F,[r.x,r.y+.7,r.z]);q=r}add(ST,B(1.15,y1-Y+2.4,1.15),F,[p0.x,(Y+y1+2.4)/2,p0.z]);add('trim',K(.75,3.4+n,4),F,[p0.x,y1+4+n/2,p0.z],[0,Math.PI/4,0])}
    for(let i=0;i<8;i++){const t=i/8*P2;add('trim',K(.24,3.2+n*.9,4),F,[cx+Math.sin(t)*2.75,yt+3+n*.4,cz+Math.cos(t)*2.75],[Math.cos(t)*.12,0,-Math.sin(t)*.12])}add('warm',O(.42+n*.08),0xffffff,[cx,yt+S.sp+2.1,cz],[0,0,0],[.8,1.7,.8])}}
  drops.push([-1.9,Y+S.hk-.6,KZ+.16,0,1.5],[1.9,Y+S.hk-.6,KZ+.16,0,1.5]);if(lv>1){drops.push([0,S.yt-6.6,1.5+.14,0,lv>4?2.4:1.8])}
  const out={};for(const m in k){const l=k[m];const g=l.geo();const s={stone:STONE,dstone:DSTONE,trim:TRIM,slate:SLATE,wood:WOOD,iron:IRON,plast:PLAST}[m];out[m]=s?planar(g,s.userData.k):g}
  return cache[lv]={geo:out,flags,drops,lamps,litC}}
const GOLD=M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughness:.34,metalness:.95,envMapIntensity:1.3});
const MATS={stone:STONE,dstone:DSTONE,trim:TRIM,slate:SLATE,wood:WOOD,iron:IRON,plast:PLAST,glass:GLASS,dark:DARK,gold:GOLD};
const flameM=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.6,.4)}),flameG=new THREE.OctahedronGeometry(.24);
export function buildKeep(lv,mat){const L=Math.min(7,lv),q=cache[L]||make(L),g=new THREE.Group(),dark=L>4,leaves=[];for(const m in q.geo){const M_=mat||(m==='warm'?(q.warm=q.warm||new THREE.MeshBasicMaterial({vertexColors:true,color:q.litC})):MATS[m]),o=mesh(q.geo[m],M_,0,0,0,g);if(m==='warm'||m==='dark')o.castShadow=false}if(mat)return{g,door:null,leaves:null,mat:null,mat2:null};
  for(const [x,y,z,s] of q.flags){const f=mesh(flagG,FM,x,y,z,g);f.scale.setScalar(s);f.rotation.y=.35;f.castShadow=false}for(const [x,y,z,r,s] of q.drops){const f=mesh(dropG,DM,x,y,z,g);f.scale.setScalar(s);f.rotation.y=r;f.castShadow=false}
  for(const [x,y,z,s] of q.lamps){const f=mesh(flameG,flameM,x,y,z,g);f.scale.set(s*.8,s*1.5,s*.8);const h=new THREE.Sprite(HALOS[dark?1:0]);h.position.set(x,y,z);h.scale.setScalar(s*3.4);g.add(h)}
  for(const [w,h,y,z,up] of[[1.46,3.25,.34,Q.GZ+.1,0],[.73,2.1,Q.Y+.02,Q.KZ+.06,1]])for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*w,y,z);g.add(p);mesh(buildLeaf(w,h,dark,-s),WOOD,0,0,0,p);leaves.push({p,s,up})}
  return{g,door:null,leaves,mat:null,mat2:null}}
const HALOS=[0xffa050,0xff6a30].map(c=>new THREE.SpriteMaterial({map:dotTex,color:c,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
