// ===== Solvik built again: the branch "stay" of the sack (ruin.js). A square wall of stone twice as high as a man can reach and four metres thick, walked on along
// the top like the Great Wall, with places for guns; round towers at the four corners with catapults on them; a big open gate towards the castle, the walk going
// over it; stairs inside by every tower. It goes up part by part for stone and wood; four ninjas carry stone from a quarry and logs from a wood.
// When the work begins the people rebuild their houses, and five new houses stand in the new streets along the wall.
// Everything is laid out in the village's own metres (x and z from the village's middle), like village.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {stoneTex,stoneN,woodTex} from './world.js';
import {boulder,rockMat,trunk,barkMat} from './rock.js';
const {sin,cos,hypot,atan2,min,max,abs,PI,floor,ceil,random}=Math,wr=a=>atan2(sin(a),cos(a));
// the square: its middle, half its side, the wall: thickness and height over the ground, the towers, the gate
const CX=1.2,CZ=2,HS=36,TH=4,HW=7.5,TR=4.6,GW=7;
// the five new houses: [x, z, turn, width, depth, height, kind] in village metres, on the new streets inside the wall, their doors to the middle
const NEW=[[40,31],[66,31.5],[126,31],[218,31.5],[322,31]].map(([a,r],i)=>{const t=a*PI/180,x=CX+sin(t)*r,z=CZ+cos(t)*r;return[x,z,atan2(CX-x,CZ-z),[6.4,6,7,5.8,6.6][i],5,[2.5,2.4,2.6,2.4,2.5][i],['wood','sea','loom','herb','bread'][i]]});
// what each part costs
const COST={half:[40,15],tower:[30,25],gate:[30,40]};
export function makeTown(X){const {S,hero,scene}=X,H=(x,z)=>X.ISL.H(x,z);
 const st=()=>S.sack||{},on=()=>{const s=st();return S.isle&&s.p>=5&&s.choice==='stay'},O=()=>X.VC(),Hl=(x,z)=>{const [a,b]=O();return H(a+x,b+z)},Wl=(x,z)=>{const [a,b]=O();return X.ISL.water(a+x,b+z)};
 // ---- the plan: which side looks to the castle has the gate; every side is two halves, cut into blocks four metres long that follow the ground
 let P=null;function plan(){const [ox,oz]=O(),k=X.castle(),dx=k[0]-ox-CX,dz=k[1]-oz-CZ,N=[[0,1],[1,0],[0,-1],[-1,0]];let gate=0,bd=-1e9;N.forEach(([a,b],i)=>{const d=a*dx+b*dz;if(d>bd){bd=d;gate=i}});
  // side i: a point at u along it; u runs from -HS to HS. The inside is towards the middle
  const at=(i,u,v=0)=>{const [nx,nz]=N[i],tx=-nz,tz=nx,d=HS+v;return[CX+nx*d+tx*u,CZ+nz*d+tz*u]},ry=i=>i%2?PI/2:0,parts=[],NAME=['южной','восточной','северной','западной'],HALF=['левая','правая'];
  for(let i=0;i<4;i++)for(const h of[0,1]){const u0=h?(i===gate?GW/2:0):-HS+TR-.4,u1=h?HS-TR+.4:(i===gate?-GW/2:0),n=max(1,round((u1-u0)/4)),L=(u1-u0)/n,B=[];
   for(let j=0;j<n;j++){const u=u0+(j+.5)*L,[x,z]=at(i,u),[xa,za]=at(i,u-L/2),[xb,zb]=at(i,u+L/2),ga=Hl(xa,za),gb=Hl(xb,zb),g=Hl(x,z);if(Wl(x,z)>g-.3)continue;B.push({x,z,u,L,base:min(ga,gb,g)-.9,top:(ga+gb)/2+HW})}
   const e=h?u1:u0,dir=h?-1:1,Ls=min(15,abs(u1-u0)-2),b0=B.length?B[h?B.length-1:0]:null;let stairs=null;if(b0&&Ls>6){const n2=ceil((b0.top-Hl(...at(i,e+dir*Ls,-TH/2-1.15)))/.42);stairs={i,from:e+dir*Ls,to:e,n:n2}}
   parts.push({k:'half',side:i,h,n:`Стена, ${NAME[i]} стороны ${HALF[h]} половина`,B,stairs,a:at(i,(u0+u1)/2,-TH/2-3),ry:ry(i)})}
  for(let i=0;i<4;i++){const [x,z]=at(i,-HS),g=Hl(x,z);parts.push({k:'tower',i,n:`Башня с катапультой, ${['юго-западная','юго-восточная','северо-восточная','северо-западная'][i]}`,x,z,base:g-.9,top:g+HW,a:at(i,-HS+TR+3,-TH/2-3)})}
  {const [x,z]=at(gate,0),ga=Hl(...at(gate,-GW/2)),gb=Hl(...at(gate,GW/2));parts.push({k:'gate',side:gate,n:'Большие ворота',x,z,top:(ga+gb)/2+HW,ry:ry(gate),a:at(gate,0,-TH/2-4)})}
  P={gate,parts,at,N};return P}
 const round=Math.round;
 // ---- the stones, with their pattern laid at its true size on every face
 let MS=null,MW=null,MG=null;const mats=()=>{if(MS)return;MS=new THREE.MeshStandardMaterial({map:stoneTex,normalMap:stoneN,color:0xc4bcb0,roughness:.92,envMapIntensity:.25});MW=new THREE.MeshStandardMaterial({map:woodTex,color:0x8a6a4a,roughness:.9});MG=new THREE.MeshBasicMaterial({color:0x7ad8ff,transparent:true,opacity:.16,depthWrite:false})};
 function box(L,h,d,x,y,z,r=0,k=2.6){const g=new THREE.BoxGeometry(L,h,d),uv=g.attributes.uv,F=[[d,h],[d,h],[L,d],[L,d],[L,h],[L,h]];for(let f=0;f<6;f++)for(let j=0;j<4;j++){const i=f*4+j;uv.setXY(i,uv.getX(i)*F[f][0]/k,uv.getY(i)*F[f][1]/k)}g.rotateY(r);g.translate(x,y,z);return g}
 function cyl(r0,r1,h,x,y,z,n=14){const g=new THREE.CylinderGeometry(r0,r1,h,n,1,true),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r0*6.28/2.6,uv.getY(i)*h/2.6);g.translate(x,y,z);return g}
 // one part: its stones and its wood
 function shape(p){const S_=[],W_=[];if(p.k==='half'){const r=p.ry,[nx,nz]=P.N[p.side];for(const b of p.B){const h=b.top-b.base;S_.push(box(b.L+.02,h,TH,b.x,b.base+h/2,b.z,r));
    // battlements outside, a low parapet inside
    const m=max(1,floor(b.L/2.4));for(let j=0;j<m;j++){const u=(j+.5)/m-.5,tx=-nz,tz=nx;S_.push(box(1.15,1.05,.55,b.x+tx*u*b.L+nx*(TH/2-.28),b.top+.52,b.z+tz*u*b.L+nz*(TH/2-.28),r))}S_.push(box(b.L+.02,.5,.4,b.x-nx*(TH/2-.2),b.top+.25,b.z-nz*(TH/2-.2),r))}
   // a round floor of planks for a gun on every third block
   p.B.forEach((b,j)=>{if(j%3===1)W_.push(cyl(1.1,1.1,.12,b.x-nx*.3,b.top+.06,b.z-nz*.3,12))});
   if(p.stairs){const q=p.stairs,n=q.n;for(let j=0;j<n;j++){const u=q.from+(q.to-q.from)*(j+.5)/n,[x,z]=P.at(q.i,u,-TH/2-1.15),g=Hl(x,z),b=p.B.length?p.B[p.h?p.B.length-1:0]:null,top=b?b.top:g+HW,y=g+(top-g)*(j+1)/n,y0=g-.6;S_.push(box(abs(q.to-q.from)/n+.04,y-y0,2.3,x,(y+y0)/2,z,p.ry))}}}
  else if(p.k==='tower'){const h=p.top+1.6-p.base;S_.push(cyl(TR,TR*1.08,h,p.x,p.base+h/2,p.z,16));S_.push(new THREE.CylinderGeometry(TR-.05,TR-.05,.3,16).translate(p.x,p.top-.15,p.z));for(let j=0;j<12;j++){const a=j/12*PI*2;S_.push(box(1.1,1.1,.6,p.x+sin(a)*(TR-.3),p.top+.55,p.z+cos(a)*(TR-.3),a))}
   /* the catapult on the top: a frame, the arm drawn back, the bucket */const c=new THREE.Vector3(p.x,p.top,p.z);for(const s of[-1,1])W_.push(box(2.8,.25,.25,c.x,c.y+.4,c.z+s*.7),box(.25,1.6,.25,c.x,c.y+1.1,c.z+s*.7));W_.push(box(.3,.3,1.7,c.x,c.y+1.8,c.z));{const g=new THREE.CylinderGeometry(.11,.13,3.4,8);g.rotateZ(1.1);g.translate(c.x-.6,c.y+1.3,c.z);W_.push(g)}W_.push(box(.7,.35,.7,c.x-1.95,c.y+.55,c.z))}
  else{const r=p.ry,[nx,nz]=P.N[p.side],tx=-nz,tz=nx;S_.push(box(GW+1.2,2.2,TH,p.x,p.top-1.1,p.z,r));const m=4;for(let j=0;j<m;j++){const u=((j+.5)/m-.5)*(GW+1);S_.push(box(1.15,1.05,.55,p.x+tx*u+nx*(TH/2-.28),p.top+.52,p.z+tz*u+nz*(TH/2-.28),r))}
   /* the two leaves stand open into the town */for(const s of[-1,1]){const hx=p.x+tx*s*GW/2-nx*(TH/2),hz=p.z+tz*s*GW/2-nz*(TH/2),a=atan2(-nx,-nz),g=Hl(hx,hz),L=GW/2-.2;W_.push(box(.25,p.top-2.2-g,L,hx-nx*L/2,g+(p.top-2.2-g)/2,hz-nz*L/2,a))}}
  return[S_.length?mergeGeometries(S_):null,W_.length?mergeGeometries(W_):null]}
 // ---- what is built (parts by number), what stands of it in the world, the ghosts of what is not built yet
 let G=null,pl0=null,ghost=[],made=new Set(),col=[];const wb=()=>st().wb||(st().wb=[]);
 function put(i){if(made.has(i))return;mats();made.add(i);const [a,b]=shape(P.parts[i]),g=new THREE.Group();if(a){const m=new THREE.Mesh(a,MS);m.castShadow=m.receiveShadow=true;g.add(m)}if(b){const m=new THREE.Mesh(b,MW);m.castShadow=true;g.add(m)}G.add(g);if(ghost[i]){G.remove(ghost[i]);ghost[i]=null}collide(P.parts[i])}
 function ghostOf(i){mats();const [a,b]=shape(P.parts[i]),g=new THREE.Group();for(const q of[a,b])if(q)g.add(new THREE.Mesh(q,MG));return g}
 // walls to bump into from below, and that let him walk on their top
 function collide(p){const pl=X.pl();if(!pl)return;const [ox,oz]=O();if(p.k==='half')for(const b of p.B)pl.wall(ox+b.x,oz+b.z,b.L/2+.02,TH/2,p.ry,b.top);else if(p.k==='tower'){pl.wall(ox+p.x,oz+p.z,TR*.86,TR*.86,0,p.top);pl.wall(ox+p.x,oz+p.z,TR*.86,TR*.86,PI/4,p.top)}}
 function build(){if(G){scene.remove(G);G=null}made=new Set();ghost=[];G=new THREE.Group();const [ox,oz]=O();G.position.set(ox,0,oz);scene.add(G);plan();for(const i of wb())put(i);pl0=X.pl()}
 // ---- where he can stand up there: the tops of the built blocks, the stairs, the towers, the walk over the gate
 function deck(x,z,y){if(!P||!on()||!wb().length)return -1e9;const [ox,oz]=O(),lx=x-ox,lz=z-oz,r=max(abs(lx-CX),abs(lz-CZ));if(r<HS-TH/2-3.6||r>HS+TR+.6)return -1e9;let best=-1e9;const B=wb();
  for(const i of B){const p=P.parts[i];if(p.k==='half'){const vert=p.side%2;for(const b of p.B){const du=vert?abs(lz-b.z):abs(lx-b.x),dv=vert?abs(lx-b.x):abs(lz-b.z);if(du<=b.L/2+.05&&dv<=TH/2-.25&&y>b.top-1.7&&b.top>best)best=b.top}
    if(p.stairs){const q=p.stairs,n=q.n,b=p.B[p.h?p.B.length-1:0];for(let j=0;j<n;j++){const u=q.from+(q.to-q.from)*(j+.5)/n,[sx,sz]=P.at(q.i,u,-TH/2-1.15),l=abs(q.to-q.from)/n/2+.03,g=Hl(sx,sz),t=g+(b.top-g)*(j+1)/n,du=vert?abs(lz-sz):abs(lx-sx),dv=vert?abs(lx-sx):abs(lz-sz);if(du<=l&&dv<=1.15&&y>t-1.1&&t>best)best=t}}}
   else if(p.k==='tower'){if(hypot(lx-p.x,lz-p.z)<TR-.4&&y>p.top-1.7&&p.top>best)best=p.top}else{const vert=p.side%2,du=vert?abs(lz-p.z):abs(lx-p.x),dv=vert?abs(lx-p.x):abs(lz-p.z);if(du<=GW/2+.6&&dv<=TH/2-.25&&y>p.top-1.7&&p.top>best)best=p.top}}
  return best}
 // ---- the four ninjas: from the quarry or the wood to the pile by the gate and back
 const crew=[0,1,2,3].map(i=>({i,k:i%2?'wood':'stone',t:random()*20,leg:0,x:0,z:0,ry:0,w:0,v:0,load:0,wait:i*2.5}));let pile=null,spots=null,loads=null;
 function sites(){const p=P,[ox,oz]=O(),g=p.gate,[nx,nz]=p.N[g],tx=-nz,tz=nx,gx=CX+nx*HS,gz=CZ+nz*HS,w=(x,z)=>[ox+x,oz+z];
  const q=[gx+nx*48+tx*30,gz+nz*48+tz*30],f=[gx+nx*48-tx*32,gz+nz*48-tz*32];spots={stone:w(...q),wood:w(...f),out:w(gx+nx*6,gz+nz*6),in:w(gx-nx*8,gz-nz*8),pile:w(gx-nx*11+tx*7,gz-nz*11+tz*7)};
  // what stands there: boulders and cut blocks at the quarry, a stack of logs at the wood, the pile by the gate
  const s=new THREE.Group();scene.add(s);for(let j=0;j<5;j++){const m=new THREE.Mesh(boulder(1.4+j*.25,j+3),rockMat());const a=j*1.3;m.position.set(spots.stone[0]+sin(a)*3.5,H(spots.stone[0]+sin(a)*3.5,spots.stone[1]+cos(a)*3.5)+.6,spots.stone[1]+cos(a)*3.5);m.castShadow=true;s.add(m)}
  for(let j=0;j<6;j++){const m=new THREE.Mesh(trunk(3.2,.22),barkMat()),x=spots.wood[0]+(j%3-1)*.5,z=spots.wood[1];m.position.set(x,H(x,z)+.25+floor(j/3)*.42,z+(j%3-1)*.2);m.rotation.z=PI/2;s.add(m)}
  mats();{const L=[];const [px,pz]=spots.pile;for(let j=0;j<8;j++)L.push(box(.8,.5,.6,px+(j%4)*.85-1.3,H(px,pz)+.25+floor(j/4)*.5,pz-.6,0,1));const m=new THREE.Mesh(mergeGeometries(L),MS);m.castShadow=true;s.add(m);for(let j=0;j<5;j++){const t=new THREE.Mesh(trunk(2.6,.18),barkMat());t.position.set(px+(j%3-1)*.4,H(px,pz)+.2+floor(j/3)*.36,pz+1.4);t.rotation.z=PI/2;s.add(t)}}
  pile=s;loads=[new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.38,.42),MS,4),new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.18,1.9,8).rotateX(PI/2),barkMat(),4)];for(const m of loads){m.castShadow=true;m.frustumCulled=false;scene.add(m)}}
 const route=k=>[spots[k],spots.out,spots.in,spots.pile];
 function crewStep(dt){if(!spots)return;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s1=new THREE.Vector3(1,1,1),s0=new THREE.Vector3(0,0,0),v=new THREE.Vector3();
  for(const c of crew){const R=route(c.k);if(!c.started){c.started=1;const [x,z]=R[c.i<2?0:3];c.x=x;c.z=z;c.leg=c.i<2?0:3;c.dir=c.i<2?1:-1;c.load=c.i<2?0:0}
   if(c.wait>0){c.wait-=dt;c.v=0}else{const t=R[c.leg+c.dir]||null;if(!t){/* at an end: load up at the quarry or the wood, unload at the pile */if(c.leg===0){c.load=1;c.dir=1;c.wait=2.2}else{if(c.load){c.load=0;const k=c.k==='stone'?'stone':'wood';S[k]=(S[k]||0)+5;if(hypot(hero.position.x-c.x,hero.position.z-c.z)<35)X.pop(c.x,c.z,`+5 ${k==='stone'?'камня':'дерева'}`)}c.dir=-1;c.wait=1.4}}
    else{const dx=t[0]-c.x,dz=t[1]-c.z,d=hypot(dx,dz),sp=c.load?4.4:5.6;if(d<.6)c.leg+=c.dir;else{c.ry=atan2(dx,dz);const k=min(d,sp*dt);c.x+=dx/d*k;c.z+=dz/d*k;c.v=sp}}}
   c.w+=dt*7*(c.v/4)}
  for(const c of crew){const y=H(c.x,c.z),j=c.k==='stone'?0:1;e.set(0,c.ry,0);q.setFromEuler(e);v.set(c.x+sin(c.ry)*.05,y+1.85,c.z+cos(c.ry)*.05);m4.compose(v,q,c.load?s1:s0);loads[j].setMatrixAt(c.i,m4);m4.compose(v,q,s0);loads[1-j].setMatrixAt(c.i,m4)}for(const m of loads)m.instanceMatrix.needsUpdate=true}
 function men(put){if(!spots||!on())return;const h=hero.position;for(const c of crew){if(hypot(h.x-c.x,h.z-c.z)>130)continue;put(c.x,H(c.x,c.z),c.z,c.ry,c.w,cl(c.v/5.6),false,0,1.08,c.wait>0&&c.leg===0?.5:0,0,c)}}
 const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
 // ---- building: the nearest part not yet built, if he has the stone and the wood
 function near(){if(!P)return null;let b=-1,bd=16;const [ox,oz]=O(),h=hero.position;P.parts.forEach((p,i)=>{if(wb().includes(i))return;const d=hypot(h.x-ox-p.a[0],h.z-oz-p.a[1]);if(d<bd){bd=d;b=i}});return b<0?null:b}
 function raise(i){const p=P.parts[i],[cs,cw]=COST[p.k];if((S.stone||0)<cs||(S.wood||0)<cw){X.banner(`Не хватает: ${(S.stone||0)<cs?`камня ${cs-(S.stone||0)} `:''}${(S.wood||0)<cw?`дерева ${cw-(S.wood||0)}`:''}`.trim());return}S.stone-=cs;S.wood-=cw;wb().push(i);put(i);X.save();X.built(...(()=>{const [ox,oz]=O();return[ox+p.a[0],oz+p.a[1]]})());X.banner(wb().length>=P.parts.length?'Стена Сольвика достроена!':`Построено: ${p.n}`);X.quest()}
 function acts(add){if(!on()||!P)return;const i=near();if(i===null)return;const p=P.parts[i],[ox,oz]=O(),[cs,cw]=COST[p.k];add([ox+p.a[0],oz+p.a[1]],12,`Построить: ${p.n} (камень ${cs}, дерево ${cw})`,()=>raise(i))}
 function quest(){if(!on()||!P)return null;const s=st(),n=P.parts.length-wb().length;if(!s.built)return{t:'<b>Сольвик отстраивается</b><span>Жители чинят дома. Ниндзя носят камень и дерево для стены</span>',at:null};if(n<=0)return null;const i=near(),[ox,oz]=O();let b=null,bd=1e9;P.parts.forEach((p,j)=>{if(wb().includes(j))return;const d=hypot(hero.position.x-ox-p.a[0],hero.position.z-oz-p.a[1]);if(d<bd){bd=d;b=[ox+p.a[0],oz+p.a[1]]}});return{t:`<b>Строй стену Сольвика</b><span>Осталось частей: ${n}. Камень ${S.stone||0}, дерево ${S.wood||0}</span>`,at:i!==null?null:b}}
 // ---- every frame
 let chk=0,gh=false;function tick(dt){const s=st();if(!on()){if(G){scene.remove(G);G=null;P=null}if(pile){scene.remove(pile);for(const m of loads)scene.remove(m);pile=null;spots=null}return}
  const pl=X.pl();if(!pl)return;if(!G||pl!==pl0)build();if(!spots)sites();
  if((chk-=dt)<0){chk=.5;/* the people rebuild their houses in half a day */if(s.hb==null){s.hb=(S.clock||0)+.35;X.save()}if(!s.built&&(S.clock||0)>=s.hb){s.built=1;X.save();X.banner('Жители отстроили дома');X.say('Торстейн: «Дома стоят. Теперь стена, князь. Камень ниндзя уже носят».');X.quest()}if(s.built&&!pl.h2G)pl.houses2(NEW);
   /* the ghosts of the parts not built show while he is near the town */const near_=hypot(hero.position.x-O()[0]-CX,hero.position.z-O()[1]-CZ)<110;if(near_!==gh||near_&&ghost.length<P.parts.length){gh=near_;P.parts.forEach((p,i)=>{if(wb().includes(i))return;if(near_&&!ghost[i]){ghost[i]=ghostOf(i);G.add(ghost[i])}else if(!near_&&ghost[i]){G.remove(ghost[i]);ghost[i]=null}})}}
  crewStep(dt)}
 return{tick,deck,acts,quest,men,get on(){return on()}}}
