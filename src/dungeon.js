// ===== the dungeon under the castle: a vaulted passage, six cells behind arched grates with a slit of moonlight in each,
// the warden's corner on the left of the way out, the room of the rack behind a grate on the right. hall.js lights it and lets the king in
import * as THREE from 'three';import {archway} from './archway.js';
import {Kit,B,C,SP,K,T,CP,O,D,H,M,mesh,basic,V,stoneTex,stoneN} from './world.js';
const PI=Math.PI,{sin,cos,sqrt,abs,max,min}=Math,L=(pts,n=12)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n),W=0xffffff;
const Y=-4.8,DZ=-27.5,SZ=-25.2,HW=3.9,SPR=3.36,RISE=1.24,BX=-33.9;
const hs=(i,j)=>{const v=sin(i*91.7+j*47.3)*43758.5;return v-Math.floor(v)};
// how high the vault is over a place in the passage
export const vaultY=z=>Y+SPR+RISE*sqrt(max(0,1-((z-DZ)/HW)**2));
// where the king may walk and the camera may be; the warden's corner is open, the other rooms are not
export const dunFree=(x,z)=>x>-35.5&&x<-17.15&&(abs(z-DZ)<3.35||x>-17.6&&abs(z-SZ)<1.05||z>-24.4&&z<-20.75&&abs(x-BX)<(z<-23.2?1.5:1.75));
export const dunCam=(x,y,z)=>x>-35.6&&y>Y+.3&&(abs(z-DZ)<3.4&&y<vaultY(z)-.42||x>-17.6&&abs(z-SZ)<1.1&&y<Y+2.7||z>-24.4&&z<-19.4&&abs(x-BX)<(z<-23.2?1.6:1.95)&&y<Y+(z<-23.2?2.5:3.4));
export const DUNLAMPS=[[-33.8,Y+2.3,-21.6,0xffb060,16],[-33.4,Y+1.7,-33.4,0xff4a1c,20],...[-20.6,-25,-29.4].flatMap(x=>[-1,1].map(n=>[x,Y+2.2,DZ+n*6,0x9ab8f0,11]))];
export function makeDungeon(R){const {kits,flush,slab,torch,candle,F,put,seg,skull,pool,dun,cellsAt,beamT,rockM,dnM,dk,bk,ed,gd}=R,w=kits(),cells=[],rust=0x6a4a3a,iron=0x565a64;
  slab(-36.4,-17.1,-36.2,-18.8,Y+.004,dun,dnM);
  // ---- walls of dressed stone, a skirting, flat ceilings over the side rooms
  w.wallM.a(B(19.6,5,.8),W,[-26.7,Y+2.4,-36.4]).a(B(19.6,5,.8),W,[-26.7,Y+2.4,-18.6]).a(B(.8,5,17.8),W,[-36.6,Y+2.4,DZ]).a(B(.8,5,9.7),W,[-17,Y+2.4,-31.65]).a(B(.8,5,5.1),W,[-17,Y+2.4,-21.05]);
  for(const n of[-1,1])w.wallM.a(B(19.2,.3,4.8),0x5c5852,[-26.8,Y+3.85,DZ+n*6.4]).a(B(19,.36,.16),0x8c8880,[-26.8,Y+.18,DZ+n*8.44]);w.wallM.a(B(19.6,.3,8.6),0x3a3834,[-26.7,Y+4.95,DZ]);
  // ---- the vault: courses of stone from wall to wall
  {const g=new THREE.PlaneGeometry(1,1,1,24),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;let l=0,oz=0,oy=0;for(let j=0;j<=24;j++){const t=PI*j/24,z=-cos(t)*HW,y=SPR+sin(t)*RISE;if(j)l+=Math.hypot(z-oz,y-oy);oz=z;oy=y;for(let i=0;i<2;i++){const q=j*2+i;p.setXYZ(q,i?-17.35:-36.25,Y+y,DZ+z);u.setXY(q,(i?-17.35:-36.25)*.2,l*.2);const N=V(0,sin(t)/RISE,-cos(t)/HW).normalize();n.setXYZ(q,N.x,N.y,N.z)}}
   const o=mesh(g,M(0xaaa294,{map:stoneTex,normalMap:stoneN,roughness:.9,envMapIntensity:.35,side:THREE.DoubleSide}),0,0,0,dun);o.castShadow=false;
   // a moulding where it begins
   for(const n of[-1,1])w.trim.a(B(18.9,.16,.2),0x8c867f,[-26.8,Y+SPR-.06,DZ+n*(HW-.06)]).a(B(18.9,.07,.28),0xa19b95,[-26.8,Y+SPR+.05,DZ+n*(HW-.09)])}
  // ---- piers and the ribs they carry
  for(let i=0;i<4;i++){const x=-18.4-i*4.4;for(const n of[-1,1]){const z=DZ+n*(HW-.02);w.trim.a(B(.86,.34,.8),0x726c66,[x,Y+.17,z]).a(B(.74,.14,.68),0x948d88,[x,Y+.41,z]);for(let j=0;j<7;j++)w.trim.a(B(.6+(j%2)*.05,.355,.54+(j%2)*.04),[0x948d88,0x827c77,0x9c9690][(i+j)%3],[x,Y+.66+j*.36,z]);w.trim.a(B(.72,.12,.66),0x88827d,[x,Y+3.06,z]).a(B(.86,.18,.8),0xa19b95,[x,Y+3.21,z])}
   archway(w,{x:x+.29,y:Y,z:DZ,ry:1,a:3.42,s:3.26,r:1.02,n:15,th:.32,j:0,f:[[0,1,.02]]});archway(w,{x:x-.29,y:Y,z:DZ,ry:1,a:3.42,s:3.26,r:1.02,n:15,th:.32,j:0,f:[[0,-1,.02]]});
   for(let j=0;j<15;j++){const f=t=>[x,Y+3.26+sin(t)*1.02,DZ-cos(t)*3.42],p0=f(j/15*PI),p1=f((j+1)/15*PI);seg(w.trim,p0,p1,.56,.06,0x7b7570)}
   // a boss in the middle of each rib, with a ring for a lamp
   w.trim.a(C(.3,.2,.22,8),0xa19b95,[x,Y+4.2,DZ]);w.metal.a(T(.11,.022,6,14),ed,[x,Y+4.0,DZ],[0,H,0])}
  // ---- the way to the stairs and the way out
  archway(w,{x:-17.4,y:Y,z:SZ,ry:1,a:1.25,s:2.0,r:1.1,W:1.66,H:4.9,d:[.015,.785],f:[[0,-1,.16]],th:.34});
  archway(w,{x:-36.2,y:Y,z:DZ,ry:1,a:1.25,s:2.2,r:.96,f:[[0,1,.2]],th:.36});
  for(let j=-6;j<7;j++)w.wood.a(B(.14,3.2-abs(j)*.075,.19),j%2?0x5a3c26:0x4a3020,[-36.16,Y+1.6-abs(j)*.0375,DZ+j*.205]);for(const v of[.5,1.5,2.5]){w.metal.a(B(.07,.15,2.42),ed,[-36.06,Y+v,DZ]);for(let j=-5;j<6;j++)w.metal.a(D(.05),0xaab0bc,[-36.0,Y+v,DZ+j*.23])}w.gold.a(T(.15,.03,6,18),gd,[-35.96,Y+1.25,DZ+.75],[0,H,0]);
  const day=basic(new THREE.Color(1.9,1.65,1.2));mesh(B(.03,3.0,.035),day,-36.05,Y+1.55,DZ+.1,dun).castShadow=false;mesh(B(.05,.035,2.4),day,-36.02,Y+.03,DZ,dun).castShadow=false;for(let i=0;i<2;i++)w.trim.a(B(.55-i*.2,.09,2.9-i*.3),0x7b7570,[-35.95-i*.1,Y+.045+i*.09,DZ]);pool(-34.9,DZ,3.6,0xffdca0,.26,dun,Y+.05);
  put(w.bone,skull(0xc8bc9c),[-35.98,Y+3.72,DZ],H,1.5);
  for(const [x,n] of[[-22.8,-1],[-22.8,1],[-27.2,-1],[-27.2,1]])torch(w,x,Y+2.3,DZ+n*3.6,0,-n,dun);torch(w,-36.2,Y+2.5,-25.2,1,0,dun);torch(w,-36.2,Y+2.5,-29.8,1,0,dun);
  torch(w,-13.2,-.75,SZ-1.37,0,1,dun);
  // ---- a grate cut to its arch: uprights, three bands with rivets, a door in the middle with hinges and a lock
  const AW=1.8,AS=1.92,AR=1.0,grate=(x,zf,n,lockd=1)=>{const top=u=>AS+AR*sqrt(max(0,1-(u/AW)**2));for(let j=0;j<13;j++){const u=-1.68+j*.28,h=top(u);w.metal.a(C(.034,.034,h,7),j%3?iron:rust,[x+u,Y+h/2,zf])}for(const y of[.3,1.12,2.06]){const l=y>AS?AW*sqrt(1-((y-AS)/AR)**2):AW;w.metal.a(B(l*2,.085,.1),bk,[x,Y+y,zf]);for(let j=0;j<13;j++)w.metal.a(D(.03),ed,[x-1.68+j*.28,Y+y,zf-n*.06])}
    if(!lockd)return;const q=zf-n*.07;for(const s of[-1,1])w.metal.a(B(.1,2.06,.07),0x33363e,[x+s*.7,Y+1.08,q]);w.metal.a(B(1.5,.1,.07),0x33363e,[x,Y+2.06,q]).a(B(1.5,.1,.07),0x33363e,[x,Y+.1,q]);for(const y of[.4,1.7])w.metal.a(C(.05,.05,.2,8),ed,[x-.78,Y+y,q-n*.03]).a(B(.5,.07,.03),0x33363e,[x-.5,Y+y,q-n*.04]);
    w.metal.a(B(.3,.36,.12),0x2a2d35,[x+.62,Y+1.16,q-n*.05]).a(C(.035,.035,.02,8),0x050505,[x+.62,Y+1.2,q-n*.12],[H,0,0]).a(B(.024,.07,.02),0x050505,[x+.62,Y+1.14,q-n*.12]).a(T(.085,.02,6,16),0xc09038,[x+.46,Y+1.02,q-n*.13])};
  // moonlight: a deep slit high in the back wall, bars in it, a slanting beam and its spot on the floor
  const moon=basic(new THREE.Color(.75,1.0,1.5),{fog:false}),beam=basic(0x86a8e8,{map:beamT,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),
   slit=(x,n)=>{const zb=DZ+n*8.48;const o=mesh(B(.62,.5,.02),moon,x,Y+3.0,zb,dun);o.castShadow=false;for(const s of[-1,1])w.trim.a(B(.2,.86,.18),0x827c77,[x+s*.41,Y+3.0,zb-n*.05]);w.trim.a(B(1.06,.18,.22),0x948d88,[x,Y+3.34,zb-n*.05]).a(B(1.1,.16,.28),0x9c9690,[x,Y+2.68,zb-n*.06]);for(let i=-1;i<2;i++)w.metal.a(C(.024,.024,.56,6),bk,[x+i*.17,Y+3.0,zb-n*.06]);
    const g=new THREE.Group();g.position.set(x,Y+3.15,zb-n*.05);g.rotation.x=n*.72;for(let i=0;i<2;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(i?.5:.7,3.7),beam);b.position.y=-1.85;b.rotation.y=i*H;g.add(b)}dun.add(g);pool(x,zb-n*2.5,1.9,0x6a90e0,.5,dun,Y+.05)};
  // ---- the cells
  const wall2=(x,n)=>w.wallM.a(B(.5,4.7,4.7),0xe0d8cc,[x,Y+2.3,DZ+n*6.3]),chain=(k,x,y,z,m,ax=0)=>{for(let j=0;j<m;j++)k.a(T(.05,.015,5,10),j%3?ed:rust,[x,y-j*.085,z],[0,j%2?H:0,0],[.8,1.15,1])};
  for(const n of[-1,1])for(const x of[-18.4,-22.8,-27.2,-31.6])wall2(x,n);
  cellsAt.forEach(([x,z],i)=>{const n=z<DZ?-1:1,zf=DZ+n*(HW+.14),zb=DZ+n*8.4;archway(w,{x,y:Y,z:DZ+n*HW,a:AW,s:AS,r:AR,W:2.3,H:3.7,d:n>0?[.02,.42]:[-.42,-.02],f:[[0,-n,.07]],th:.26,n:13});grate(x,zf,n);slit(x+(i%2?.35:-.35),n);
    // straw, a plank bed on chains, shackles on the wall, a bucket, a bowl, days scratched into the stone
    for(let j=0;j<46;j++)w.wood.a(B(.028,.016,.4+hs(j,i)*.5),j%2?0xb0904e:0x8a6c3a,[x-1.1+hs(j,i+7)*2.3,Y+.02+hs(j,3)*.06,zb-n*(.5+hs(j,i+3)*1.9)],[hs(j,5)*.2-.1,hs(j,9)*6.3,0]);
    const bx=x-1.2;for(let j=0;j<3;j++)w.wood.a(B(.27,.07,2),[0x5a3e28,0x4a3422,0x54381f][j],[bx-.28+j*.28,Y+.55,zb-n*1.15]);w.cloth.a(B(.74,.07,1.1),[0x4a4034,0x3e4438,0x4a3a34][i%3],[bx,Y+.61,zb-n*.85],[0,.04,0]).a(CP(.13,.42),0x6a6250,[bx,Y+.66,zb-n*.32],[0,0,H],[1,1,.8]);for(const q of[.25,2.05])seg(w.metal,[bx+.4,Y+.58,zb-n*q],[x-1.94,Y+1.5,zb-n*q],.03,.03,rust);
    for(const q of[-1,1]){chain(w.metal,x+.95+q*.32,Y+2.05,zb-n*.12,8);w.metal.a(T(.1,.02,6,14),bk,[x+.95+q*.32,Y+2.12,zb-n*.06]).a(T(.085,.024,6,14),0x3a3230,[x+.95+q*.32,Y+1.3,zb-n*.14],[H*.7,0,0])}
    w.wood.a(L([[0,.02],[.15,.02],[.19,.34],[.17,.34],[.14,.06]],12),0x5a3e28,[x+1.6,Y,zb-n*3.2]);w.metal.a(T(.185,.012,5,18),ed,[x+1.6,Y+.26,zb-n*3.2],[H,0,0]);w.trim.a(L([[0,.01],[.08,.01],[.15,.08],[.135,.08],[.07,.03]],12),0x9a8a74,[x+.5,Y+.02,zb-n*3.4]);
    for(let g=0;g<4+i%3;g++)for(let j=0;j<5;j++)w.bone.a(B(.012,j===4?.34:.2,.014),0xcfc6b4,[x+1.945,Y+1.75-(g>2?.32:0),zb-n*(1.2+(g%3)*.42+(j===4?.12:j*.07))],[j===4?1.0:hs(j,g)*.16-.08,0,0]);
    put(w.bone,skull(0xb8ac8c),[x+1.35,Y,zb-n*.65],i,1);(w.bone.bones=w.bone.bones||[]).push([x+1.0,Y+.02,zb-n*.9,[0,i*1.3,0],.55,0xc8ba98],[x+1.5,Y+.02,zb-n*1.15,[0,i+.8,0],.5,0xb8ac8c]);
    cells.push({x,z:DZ+n*5.7,ry:n<0?0:PI,g:null})});
  // ---- the two rooms by the way out
  for(const n of[-1,1])archway(w,{x:BX,y:Y,z:DZ+n*HW,a:1.95,s:2.0,r:.98,W:2.34,H:3.7,d:n>0?[.02,.62]:[-.62,-.02],f:[[0,-n,.1]].concat(n>0?[[.64,1,.06]]:[]),th:.3,n:13});
  // the warden's corner: a table with the book of prisoners, a board of keys, a stool, a barrel, halberds, an iron cage on a chain
  {const z=-19.55,x=BX-.5;w.wood.a(B(2.1,.1,.86),0x5a3c26,[x,Y+.86,z]).a(B(1.9,.12,.7),0x3a2418,[x,Y+.76,z]);for(const p of[-1,1])for(const q of[-1,1])w.wood.a(B(.12,.8,.12),0x3a2418,[x+p*.9,Y+.4,z+q*.32]);w.wood.a(C(.24,.24,.07,14),0x5a3c26,[x+.1,Y+.52,z-.85]);for(let i=0;i<3;i++){const a=i*2.094;w.wood.a(C(.028,.034,.54,7),0x3a2418,[x+.1+sin(a)*.16,Y+.26,z-.85+cos(a)*.16],[-cos(a)*.16,0,sin(a)*.16])}
   for(const q of[-1,1])w.cloth.a(B(.3,.03,.42),0xd8c8a0,[x+q*.15,Y+.93,z-.08],[0,0,q*.1]);w.cloth.a(B(.64,.02,.46),0x4a1a14,[x,Y+.915,z-.08]);for(let i=0;i<7;i++)for(const q of[-1,1])w.obs.a(B(.2,.003,.012),0x1a1410,[x+q*.15,Y+.95,z-.24+i*.05],[0,0,q*.1]);w.bone.a(K(.02,.34,5),0xe8e0d0,[x+.52,Y+1.08,z-.1],[.5,0,-.5]);w.obs.a(L([[.05,0],[.07,.03],[.05,.09],[.03,.1]],10),0x101014,[x+.52,Y+.91,z-.05]);candle(w,x-.75,Y+.91,z+.1,.24,dun);candle(w,x-.62,Y+.91,z+.2,.15,dun);w.metal.a(L([[.06,0],[.07,.12],[.075,.17],[.06,.17]],12),0x8a8a90,[x+.8,Y+.91,z+.15]);
   // the board of keys
   w.wood.a(B(1.5,.72,.06),0x4a3020,[x+.1,Y+2.02,-19.06]).a(B(1.6,.08,.1),0x5a3c26,[x+.1,Y+2.4,-19.08]).a(B(1.6,.08,.1),0x5a3c26,[x+.1,Y+1.64,-19.08]);for(let i=0;i<6;i++){const X=x-.5+i*.24,c=i%2?0xa88a48:0x8a8f9c;w.metal.a(C(.012,.012,.08,6),bk,[X,Y+2.24,-19.12],[H,0,0]).a(T(.05,.012,6,14),c,[X,Y+2.18,-19.14]).a(C(.012,.012,.24,6),c,[X,Y+2.01,-19.14]).a(B(.06,.035,.014),c,[X+.03,Y+1.92,-19.14]).a(B(.045,.025,.014),c,[X+.025,Y+1.97,-19.14])}
   // a barrel, a chest and two halberds by the wall
   w.wood.a(L([[.28,0],[.34,.25],[.36,.42],[.34,.6],[.28,.84],[0,.84]],16),0x5a3c26,[-32.05,Y,-22.25]);for(const h of[.12,.3,.56,.74])w.metal.a(T(.335-abs(h-.43)*.1,.018,5,22),bk,[-32.05,Y+h,-22.25],[H,0,0]);w.metal.a(L([[.05,0],[.06,.1],[.065,.14],[.05,.14]],10),0x8a8a90,[-32.0,Y+.84,-22.2]);
   for(let i=0;i<2;i++){const X=-36.05,Z=-22.6+i*.6;w.wood.a(C(.026,.026,2.7,7),0x3a2418,[X,Y+1.35,Z],[0,0,-.03]);w.steel.a(K(.045,.42,4),0xa8b0bc,[X-.0,Y+2.9,Z]).a(B(.025,.34,.3),0x9aa2ae,[X,Y+2.5,Z+.18]).a(K(.05,.24,4),0x9aa2ae,[X,Y+2.52,Z-.15],[-H,0,0])}
   torch(w,-36.2,Y+2.25,-21.2,1,0,dun);
   // the cage: hoops and bars, a skull and bones on its floor
   const cx=-32.5,cz=-19.85,y0=Y+1.35;for(const [h,r] of[[0,.42],[.45,.44],[.95,.42]])w.metal.a(T(r,.022,6,22),h?rust:bk,[cx,y0+h,cz],[H,0,0]);w.metal.a(C(.42,.42,.03,18),0x2e2a2a,[cx,y0,cz]);for(let i=0;i<10;i++){const a=i/10*2*PI,p=(r,h)=>[cx+sin(a)*r,y0+h,cz+cos(a)*r];seg(w.metal,p(.42,0),p(.44,.5),.024,.024,iron);seg(w.metal,p(.44,.5),p(.42,.95),.024,.024,iron);seg(w.metal,p(.42,.95),p(.2,1.24),.024,.024,iron);seg(w.metal,p(.2,1.24),p(.02,1.34),.024,.024,iron)}chain(w.metal,cx,Y+3.68,cz,12);put(w.bone,skull(0xc8bc9c),[cx+.08,y0+.02,cz-.12],2.6,1);for(let i=0;i<3;i++)w.bone.bones.push([cx-.1+i*.1,y0+.05+i*.03,cz+.08,[0,i*1.1,.1],.5,0xc8ba98])}
  // the room of the rack: behind a grate, lit by a brazier with irons in the coals
  {const z=-34.1,x=BX-.35;grate(BX,DZ-HW-.3,-1);for(const s of[-1,1])w.wood.a(B(2.7,.16,.14),0x4a3020,[x,Y+.74,z+s*.42]);for(const p of[-1,1]){for(const s of[-1,1])w.wood.a(B(.16,.95,.16),0x3a2418,[x+p*1.25,Y+.47,z+s*.42]);w.wood.a(C(.09,.09,1.0,10),0x5a3c26,[x+p*1.22,Y+.92,z],[H,0,0]);w.metal.a(T(.3,.03,6,18),ed,[x+p*1.22,Y+.92,z+.6]);for(let i=0;i<4;i++)w.metal.a(B(.03,.66,.03),bk,[x+p*1.22,Y+.92,z+.6],[0,0,i*PI/4]);for(const s of[-.2,.2])seg(w.cloth,[x+p*1.18,Y+.98,z+s],[x+p*.7,Y+.9,z+s*.8],.03,.03,0x9a8458)}for(let i=0;i<9;i++)w.wood.a(B(.2,.04,.8),i%3?0x5a3c26:0x4a2e20,[x-.92+i*.23,Y+.82,z]);
   w.cloth.a(C(.5,.5,.004,20),0x2a0806,[x+.2,Y+.012,z+.95],[0,0,0],[1.5,1,.7]).a(C(.2,.2,.004,14),0x2a0806,[x+1.3,Y+.012,z+1.2],[0,0,0],[1.2,1,.8]);
   // brazier
   const X=-32.35,Z=-32.55;w.metal.a(L([[.05,.5],[.2,.55],[.34,.72],[.38,.86],[.34,.86],[.2,.66],[0,.62]],16),bk,[X,Y,Z]);for(let i=0;i<3;i++){const a=i*2.094;seg(w.metal,[X+sin(a)*.24,Y+.66,Z+cos(a)*.24],[X+sin(a)*.36,Y,Z+cos(a)*.36],.04,.04,ed)}for(let i=0;i<24;i++)w.ember.a(D(.05+hs(i,1)*.04),W,[X+(hs(i,2)-.5)*.5,Y+.8+hs(i,3)*.05,Z+(hs(i,4)-.5)*.5]);for(let i=0;i<3;i++){const a=i*.8+2.4;seg(w.metal,[X,Y+.84,Z],[X+sin(a)*.72,Y+1.12,Z+cos(a)*.72],.025,.025,ed);w.wood.a(SP(.045,7,5),0x3a2418,[X+sin(a)*.72,Y+1.12,Z+cos(a)*.72])}F.push([X,Y+1.02,Z,.75,dun]);
   // the iron maiden in the corner, one leaf open, spikes inside
   {const g=new Kit(),e=new Kit(),c=0x4a4e58;g.a(L([[.42,0],[.46,.3],[.4,1.1],[.5,1.45],[.44,1.62],[.16,1.72]],16),0x2a2624,[0,0,-.12],[0,0,0],[1,1,.6]).a(SP(.2,12,9),c,[0,1.88,-.06],[0,0,0],[.9,1.15,.9]).a(B(.95,.08,.7),0x3a3e48,[0,.04,-.05]);const lf=(s,r)=>{const o=new Kit();o.a(new THREE.CylinderGeometry(.47,.47,1.6,10,1,true,s>0?0:-H,H),c,[0,.88,0],[0,0,0],[1,1,.62]);for(const y of[.35,.9,1.4])o.a(B(.44,.05,.03),ed,[s*.22,y,.27],[0,s*.5,0]);for(let i=0;i<8;i++)o.a(K(.018,.16,5),0x9aa0ac,[s*(.12+(i%2)*.18),.4+(i>>1)*.3,.16],[-H,0,0]);for(const q of o.l){q.translate(-s*.47,0,0);q.rotateY(r);q.translate(s*.47,0,0);g.l.push(q)}};lf(-1,0);lf(1,1.5);put(w.metal,g,[-35.35,Y,-35.55],.6)}
   // the wheel, pincers, saws and hooks on the back wall
   const zb=-35.9;w.wood.a(T(.62,.055,7,26),0x4a3020,[BX+.7,Y+2.0,zb+.1]);for(let i=0;i<4;i++)w.wood.a(B(.05,1.2,.05),0x3a2418,[BX+.7,Y+2.0,zb+.1],[0,0,i*PI/4]);w.metal.a(C(.1,.1,.1,12),ed,[BX+.7,Y+2,zb+.12],[H,0,0]);w.wood.a(B(1.3,.1,.08),0x3a2418,[BX-.75,Y+2.35,zb+.06]);for(let i=0;i<5;i++){const u=BX-1.25+i*.25;w.metal.a(C(.012,.012,.1,6),bk,[u,Y+2.33,zb+.12],[H,0,0]);if(i%2)w.metal.a(T(.09,.016,5,14,4.2),ed,[u,Y+1.86,zb+.13]).a(B(.024,.4,.02),ed,[u,Y+2.13,zb+.13]);else w.metal.a(B(.02,.5,.02),ed,[u-.03,Y+2.05,zb+.13],[0,0,.07]).a(B(.02,.5,.02),ed,[u+.03,Y+2.05,zb+.13],[0,0,-.07]).a(T(.05,.014,5,12),rust,[u,Y+1.8,zb+.13])}}
  // ---- the passage: a drain with a grate, wet places, chains from the vault, cobwebs of moss are left to the dirt of the stone
  {w.trim.a(T(.52,.06,6,26),0x726c66,[-27.2,Y+.01,DZ],[H,0,0]);w.obs.a(C(.5,.5,.004,24),0x030303,[-27.2,Y+.012,DZ]);for(let i=-3;i<4;i++)w.metal.a(B(.035,.03,2*sqrt(.25-(i*.14)**2)),i%2?ed:rust,[-27.2+i*.14,Y+.03,DZ]);w.metal.a(B(.96,.03,.035),ed,[-27.2,Y+.032,DZ])}
  const wetM=new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:.14,metalness:.1,transparent:true,opacity:.55,envMapIntensity:.1,depthWrite:false}),ripM=basic(0xaab8cc,{transparent:true,opacity:0,depthWrite:false}),rip=[];
  for(const [x,z,s] of[[-24.3,-29.1,.9],[-30.3,-26.1,1.15],[-20.3,-26.6,.7]]){const g=new THREE.CircleGeometry(1,30),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=(i-1)/30*2*PI,q=.78+.2*sin(a*2+x)+.12*sin(a*3+z)+.05*sin(a*7);p.setXY(i,p.getX(i)*q,p.getY(i)*q*.7)}const o=mesh(g,wetM,x,Y+.012,z,dun);o.rotation.x=-H;o.scale.setScalar(s);o.castShadow=false;const rg=mesh(new THREE.RingGeometry(.9,1,26),ripM.clone(),x+.1,Y+.02,z,dun);rg.rotation.x=-H;rg.castShadow=false;const dr=mesh(SP(.018,6,5),wetM,x+.1,Y+4,z,dun);dr.castShadow=false;rip.push({rg,dr,z,o:rip.length*.37})}
  flush(w,dun);
  // ---- rats: they run along the foot of the wall, stop, and flee from the king
  const ratM=M(0x3a302a,{roughness:.95}),rats=[[-1,-20],[1,-29],[1,-24]].map(([n,x],i)=>{const g=new THREE.Group(),k=new Kit();k.a(SP(.07,10,7),0x4a3e36,[0,.065,0],[0,0,0],[.8,.85,1.6]).a(SP(.042,8,6),0x54463c,[0,.075,.13],[0,0,0],[.85,.85,1.35]).a(SP(.014,6,4),0x8a6a62,[0,.07,.19]);for(const s of[-1,1])k.a(SP(.02,6,5),0x7a5e56,[s*.03,.115,.115],[0,0,0],[1,1,.4]);for(let j=0;j<5;j++)k.a(C(.008-j*.001,.007-j*.001,.07,5),0x8a6a62,[sin(j*.9)*.02,.03,-.13-j*.062],[H,0,sin(j)*.3]);const m=mesh(k.geo(),M(0xffffff,{vertexColors:true,roughness:.95}),0,0,0,g);m.castShadow=false;dun.add(g);return{g,n,x,to:x,v:0,t:i*2}});
  return{cells,tick(dt,t,h){
    rip.forEach(q=>{const u=((t*.42+q.o)%1),top=vaultY(q.z)-.05;q.dr.visible=u<.3;q.dr.position.y=top-(top-Y)*(u/.3)**2;const e=max(0,(u-.3)/.45);q.rg.scale.setScalar(.03+e*.34);q.rg.material.opacity=u<.3?0:max(0,.4*(1-e))});
    for(const r of rats){const d=Math.hypot(h.x-r.x,h.z-(DZ+r.n*3.42));r.t-=dt;if(d<2.6&&h.y<-3){r.to=max(-31,min(-18.9,r.x+(r.x>h.x?1:-1)*5));r.sp=3.2;r.t=1.5}else if(r.t<0){r.t=1.5+hs(t,r.n)*4;r.to=max(-31,min(-18.9,r.x+(hs(t,r.x)-.5)*7));r.sp=1.5}
      const e=r.to-r.x,go=abs(e)>.05;if(go){r.x+=Math.sign(e)*min(abs(e),r.sp*dt);r.g.rotation.y=Math.sign(e)*H}r.g.position.set(r.x,Y+(go?abs(sin(t*22))*.018:0),DZ+r.n*3.42);r.g.rotation.x=go?sin(t*22)*.07:sin(t*3)*.03}}}}
