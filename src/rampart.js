// ===== a square wall of stone one walks on along the top, like the Great Wall: round towers at the corners with a catapult on each, gates with leaves that swing,
// stairs inside by every tower, places for guns. It stands round Solvik when it is built again (town.js) and round the king's outer yard (burg.js).
// Everything is laid out in the metres of its owner: x and z from the point [ox,oz], the ground is Hl(x,z).
import * as THREE from 'three';
import {Places} from './isleplaces.js';
const {sin,cos,hypot,atan2,min,max,abs,PI,floor,ceil,round}=Math;
// the four sides: which way each looks. A place u along the side runs from -HS to HS
export const N=[[0,1],[1,0],[0,-1],[-1,0]];
const TONE=[0xa9a397,0x9c968b,0xb3ada0,0x948e84];
export function makeRampart({Hl,CX=0,CZ=0,HS=36,TH=4,HW=8.4,TR=4.6,GW=7,GE=3,gates=[0],names=['южной','восточной','северной','западной']}){
 const at=(i,u,v=0)=>{const [nx,nz]=N[i],d=HS+v;return[CX+nx*d-nz*u,CZ+nz*d+nx*u]},ry=i=>i%2?PI/2:0,parts=[],HALF=['левая','правая'],tw=GW/2+3.2;/* the gate with its two square towers takes the wall as far as this */
 // the ground under a block: the lowest and the highest point of it, so that its foot never hangs in the air on a slope or over water
 const under=(i,u,L)=>{let lo=1e9,hi=-1e9;for(const a of[-L/2,0,L/2])for(const v of[-TH/2,TH/2]){const h=Hl(...at(i,u+a,v));lo=min(lo,h);hi=max(hi,h)}return[lo-1,hi]};
 for(let i=0;i<4;i++){const G=gates.includes(i);for(const h of[0,1]){const u0=h?(G?tw:0):-HS+TR-.5,u1=h?HS-TR+.5:(G?-tw:0),n=max(1,round((u1-u0)/4)),L=(u1-u0)/n,B=[];
   for(let j=0;j<n;j++){const u=u0+(j+.5)*L,[x,z]=at(i,u),[base]=under(i,u,L);B.push({x,z,u,L,base,top:Hl(x,z)+HW})}
   const e=h?u1:u0,dir=h?-1:1,Ls=min(15,abs(u1-u0)-2),b0=B[h?B.length-1:0];let stairs=null;if(Ls>6){const f=e+dir*Ls,lo=Hl(...at(i,f,-TH/2-1.15));stairs={i,from:f,to:e+dir*2.6,b0,lo}}
   parts.push({k:'half',side:i,h,n:`Стена, ${names[i]} стороны ${HALF[h]} половина`,B,stairs,a:at(i,(u0+u1)/2,-TH/2-3),ry:ry(i)})}}
 for(let i=0;i<4;i++){const [x,z]=at(i,-HS),g=Hl(x,z);let lo=g;for(let j=0;j<8;j++)lo=min(lo,Hl(x+sin(j*.785)*TR,z+cos(j*.785)*TR));parts.push({k:'tower',i,n:`Башня с катапультой, ${['юго-западная','юго-восточная','северо-восточная','северо-западная'][i]}`,x,z,base:lo-1,top:g+HW,a:at(i,-HS+TR+3,-TH/2-3)})}
 for(const s of gates){const [x,z]=at(s,0),g=Hl(x,z);let lo=g;for(const u of[-tw,tw])for(const v of[-3,3])lo=min(lo,Hl(...at(s,u,v)));parts.push({k:'gate',side:s,n:'Большие ворота',x,z,g,base:lo-1,top:g+HW,ry:ry(s),a:at(s,0,-TH/2-4)})}
 // the walk never steps up or down by more than half a metre from one block, tower or gate to the next: on a steep place the lower ones are built higher
 const line=[0,1,2,3].flatMap(i=>{const T=j=>parts.find(p=>p.k==='tower'&&p.i===j),Hf=h=>parts.find(p=>p.k==='half'&&p.side===i&&p.h===h).B,g=parts.find(p=>p.k==='gate'&&p.side===i),q=[T(i),...Hf(0),...(g?[g]:[]),...Hf(1),T((i+3)%4)];return q.slice(1).map((b,j)=>[q[j],b])});
 for(let k=0,on=true;on&&k<60;k++){on=false;for(const [a,b] of line){if(a.top<b.top-.501){a.top=b.top-.5;on=true}else if(b.top<a.top-.501){b.top=a.top-.5;on=true}}}
 for(const p of parts)if(p.stairs)p.stairs.n=ceil((p.stairs.b0.top-p.stairs.lo)/.42);
 // ---- the stones of one part, all of the island's own materials, so they go into one mesh of each
 function shape(p,s){const {B,C,K,D}=Places.VD,co=j=>TONE[(j*7+(p.side||p.i||0)*3)&3];
  if(p.k==='half'){const r=p.ry,[nx,nz]=N[p.side],tx=-nz,tz=nx,q=(b,u,v)=>[b.x+tx*u+nx*v,b.z+tz*u+nz*v],bx=(b,L,h,d,u,y,v,c,m='stone')=>{const [x,z]=q(b,u,v);s.a(m,B(L,h,d),c,[x,y,z],[0,r,0])};
   p.B.forEach((b,j)=>{const h=b.top-b.base,g=Hl(b.x,b.z);bx(b,b.L+.02,h,TH,0,b.base+h/2,0,co(j));/* the foot is wider, a belt of darker stone runs under the walk */bx(b,b.L+.02,g+1.1-b.base,TH+.5,0,(b.base+g+1.1)/2,0,0x7f7a72);bx(b,b.L+.02,.3,TH+.32,0,b.top-.3,0,0x857f76);bx(b,b.L+.02,.06,TH-.9,0,b.top+.03,-.05,0x8c867c);
    const m=max(1,round(b.L/2.1));for(let i=0;i<m;i++){const u=((i+.5)/m-.5)*b.L;bx(b,1.15,1.15,.55,u,b.top+.57,TH/2-.28,co(j+i))}bx(b,b.L+.02,.5,.55,0,b.top+.25,TH/2-.28,co(j+1));bx(b,b.L+.02,.62,.36,0,b.top+.31,-TH/2+.18,co(j+2));
    /* slits to look and shoot through, and a pier against the wall every third block */if(j%3!==1)bx(b,.16,1,.06,0,g+HW*.55,TH/2+.02,0,'dark');else bx(b,1.3,HW*.72,.8,0,g+HW*.36,TH/2+.35,0x8f897f);
    /* a round floor of planks for a gun on every GE-th block */if(j%GE===1){const [x,z]=q(b,0,.45);s.a('wood',C(1.15,1.15,.12,14),0x6a4e34,[x,b.top+.1,z]);s.a('metal',new THREE.TorusGeometry(1.12,.045,5,20),0x3a3a40,[x,b.top+.15,z],[PI/2,0,0])}});
   if(p.stairs)for(const t of steps(p))s.a('stone',B(t.L+.04,t.y-t.y0,2.3),t.j%2?0x9a948a:0x8c867c,[t.x,(t.y+t.y0)/2,t.z],[0,r,0]);}
  else if(p.k==='tower'){const h=p.top-p.base;s.a('stone',C(TR,TR*1.1,h,22),0xa39d92,[p.x,p.base+h/2,p.z]).a('stone',C(TR*1.13,TR*1.16,1.9,22),0x7f7a72,[p.x,p.base+1,p.z]).a('stone',C(TR+.35,TR+.05,.7,22),0x857f76,[p.x,p.top-.35,p.z]);
   for(let j=0;j<14;j++){const a=(j+.5)/14*PI*2;s.a('stone',B(1.25,j%2?1.25:.5,.6),co(j),[p.x+sin(a)*(TR-.02),p.top+(j%2?.62:.25),p.z+cos(a)*(TR-.02)],[0,a,0])}for(let j=0;j<6;j++){const a=j*1.047;s.a('dark',B(.16,1.1,.06),0,[p.x+sin(a)*(TR*1.05+.02),p.top-3.4,p.z+cos(a)*(TR*1.05+.02)],[0,a,0])}
   s.a('wood',C(1.9,1.9,.1,16),0x6a4e34,[p.x,p.top+.05,p.z])}
  else if(p.k==='gate'){const r=p.ry,[nx,nz]=N[p.side],tx=-nz,tz=nx,bx=(m,L,h,d,u,y,v,c,rz=0)=>s.a(m,B(L,h,d),c,[p.x+tx*u+nx*v,y,p.z+tz*u+nz*v],[0,r,rz*(p.side<2?-1:1)]);
   for(const q of[-1,1]){const u=q*(GW/2+1.6),h=p.top-p.base;bx('stone',3.3,h,TH+1.6,u,p.base+h/2,.2,0xa39d92);bx('stone',3.6,2,TH+2,u,p.base+1,.2,0x7f7a72);bx('stone',3.6,.35,TH+1.9,u,p.top-.3,.2,0x857f76);for(const e of[-1,0,1])bx('stone',.8,1.2,.6,u+e*1.15,p.top+.6,TH/2+.75,co(e+2));
     bx('dark',.16,1.1,.06,u,p.g+HW*.55,TH/2+1.02,0);/* a bowl of fire and a flag on each tower of the gate */const [x,z]=[p.x+tx*q*(GW/2+.2)+nx*(TH/2+1.35),p.z+tz*q*(GW/2+.2)+nz*(TH/2+1.35)];s.a('metal',C(.42,.2,.35,10),0x3a3a40,[x,p.g+3.6,z]).a('metal',B(.08,.08,.9),0x3a3a40,[x-nx*.4,p.g+3.4,z-nz*.4],[0,r,0]).a('fire',C(.3,.36,.12,9),0xff7a24,[x,p.g+3.8,z]);
     s.a('wood',C(.06,.08,4.6,7),0x4a3626,[p.x+tx*u+nx*1.6,p.top+2.3,p.z+tz*u+nz*1.6]);s.flag(p.x+tx*u+nx*1.6,p.top+4.1,p.z+tz*u+nz*1.6,r,1.15)}
   /* the beam of stone over the way, its arch and the walk across it */const yb=p.g+5.6;bx('stone',GW+.2,p.top-yb,TH,0,(p.top+yb)/2,0,0xa9a397);for(let j=0;j<9;j++){const e=(j+.5)/9*PI,R=GW/2+.1;bx('stone',1.35,.6,TH+.24,-cos(e)*R,yb-1.15+sin(e)*1.3,0,j%2?0xb3ada0:0x948e84,atan2(1.3*cos(e),R*sin(e)))}
   bx('stone',GW+.2,.06,TH-.9,0,p.top+.03,-.05,0x8c867c);const m=round((GW+.4)/2.1);for(let j=0;j<m;j++)bx('stone',1.15,1.15,.55,((j+.5)/m-.5)*(GW+.4),p.top+.57,TH/2-.28,co(j));bx('stone',GW+.2,.5,.55,0,p.top+.25,TH/2-.28,co(1));bx('stone',GW+.2,.62,.36,0,p.top+.31,-TH/2+.18,co(2));
   /* the roller of the bars in the vault */bx('metal',GW-.4,.12,.1,0,yb-.05,.8,0x3a3a40)}
  return s}
 // the steps of a stair: [middle, half length, top, foot]
 function steps(p){if(p.st)return p.st;const q=p.stairs,n=q.n,b=p.B[p.h?p.B.length-1:0],o=[],lo=Hl(...at(q.i,q.from,-TH/2-1.15));for(let j=0;j<n;j++){const u=q.from+(q.to-q.from)*(j+.5)/n,[x,z]=at(q.i,u,-TH/2-1.15);o.push({j,x,z,L:abs(q.to-q.from)/n,y:lo+(b.top-lo)*(j+1)/n,y0:min(lo,Hl(x,z))-.7})}/* and a landing at the top, from which he steps onto the wall */{const d=Math.sign(q.to-q.from),[x,z]=at(q.i,q.to+d*1.1,-TH/2-1.15);o.push({j:n,x,z,L:2.2,y:b.top,y0:min(lo,Hl(x,z))-.7})}return p.st=o}
 // the two leaves of a gate, on their hinges; set(k): 0 wide open, 1 shut
 function leaves(p){const {B,Set_}=Places.VD,[nx,nz]=N[p.side],tx=-nz,tz=nx,L=GW/2,h=5.3,o=[-1,1].map(q=>{const s=new Set_();for(let j=0;j<5;j++)s.a('wood',B(L/5-.02,h-.12*(j%2),.24),j%2?0x5c432c:0x6a4e34,[q*(j+.5)*L/5,h/2,0]);for(const y of[.6,h*.5,h-.6])s.a('metal',B(L-.1,.16,.34),0x33353c,[q*L/2,y,0]);for(let j=0;j<8;j++)s.a('metal',new THREE.SphereGeometry(.07,6,5),0x55565e,[q*(.3+(j%4)*L/4.4),j<4?.6:h-.6,.18]);const g=s.group();g.position.set(p.x+tx*q*L-nx*(TH/2-.3),p.g+.05,p.z+tz*q*L-nz*(TH/2-.3));return g});
  const box=[];/* one box across the way when shut */return{o,box,k:-1,set(k){if(k===this.k)return;this.k=k;o.forEach((g,i)=>{const q=i?1:-1;g.rotation.y=atan2(nx,nz)-q*(k-1)*1.75})}}}
 // the arm of a catapult: it lies drawn back, is let go and drawn again; set(k): 0 drawn, 1 thrown
 function catapult(p){const {B,C,Set_}=Places.VD,f=new Set_(),m=new Set_(),g=new THREE.Group();for(const q of[-1,1]){f.a('wood',B(.24,.26,3.2),0x5a4230,[q*.75,.3,0]);for(const e of[-1,1])f.a('wood',C(.34,.34,.14,14),0x4a3626,[q*.95,.34,e*1.15],[0,0,PI/2]);f.a('wood',B(.22,1.75,.24),0x6a4e34,[q*.75,1.15,.35]).a('wood',B(.16,1.5,.16),0x5a4230,[q*.75,.95,-.25],[.7,0,0])}f.a('wood',B(1.75,.24,.3),0x6a4e34,[0,2,.35]).a('wood',B(1.7,.2,.2),0x5a4230,[0,.35,-1.3]).a('hide',C(.17,.17,1.3,10),0xa88a5c,[0,.75,.35],[0,0,PI/2]);
  m.a('wood',C(.1,.13,3.2,8),0x7a5a3a,[0,1.5,0]).a('wood',C(.42,.3,.3,12),0x5a4230,[0,3.1,.1],[PI/2,0,0]).a('rock',new THREE.DodecahedronGeometry(.3),0x8a857c,[0,3.1,.32]);const a=m.group();a.position.set(0,.75,.35);g.add(f.group(),a);g.position.set(p.x,p.top+.1,p.z);g.scale.setScalar(1.05);const w={g,a,cd:0,t:9,set(k){a.rotation.x=-1.35+1.5*k}};w.set(0);return w}
 // ---- what stops a man from below; who stands on the top walks over it. bag: see Places.bag
 function collide(p,bag,ox,oz){if(p.k==='half'){const w=(q,L,top)=>bag.wall(ox+q.x,oz+q.z,L/2+.02,TH/2,p.ry,top);for(const b of p.B)w(b,b.L,b.top);
   /* the stair from its sides: in pieces, each as high as its lower end */if(p.stairs){const t=steps(p),n=t.length,m=5;for(let k=0;k<m;k++){const i0=floor(k*n/m),i1=floor((k+1)*n/m)-1,a=t[i0],b=t[i1],y=a.y;if(y-a.y0<1.4)continue;bag.wall(ox+(a.x+b.x)/2,oz+(a.z+b.z)/2,(hypot(b.x-a.x,b.z-a.z)+a.L)/2,1.05,p.ry,y-.3)}}}
  else if(p.k==='tower')for(const r of[0,PI/4])bag.wall(ox+p.x,oz+p.z,TR*.88,TR*.88,r,p.top);
  else if(p.k==='gate')for(const q of[-1,1]){const [x,z]=at(p.side,q*(GW/2+1.6),.2);bag.wall(ox+x,oz+z,1.65,TH/2+.8,p.ry,p.top)}}
 // ---- where he can stand up there, by the parts that are built; y: how high he is now
 function deck(built,lx,lz,y){const r=max(abs(lx-CX),abs(lz-CZ));if(r<HS-TH/2-2.9||r>HS+TR+.8)return -1e9;let best=-1e9;for(const p of built){
   if(p.k==='half'){const v=p.side%2;if(abs((v?lx-CX:lz-CZ)-(v?N[p.side][0]:N[p.side][1])*HS)>TH/2+2.6)continue;for(const b of p.B){const du=abs(v?lz-b.z:lx-b.x),dv=abs(v?lx-b.x:lz-b.z);if(du<=b.L/2+.05&&dv<=TH/2+.05&&y>b.top-1.7&&b.top>best)best=b.top}if(p.stairs)for(const t of steps(p)){const du=abs(v?lz-t.z:lx-t.x),dv=abs(v?lx-t.x:lz-t.z);if(du<=t.L/2+.04&&dv<=1.2&&y>t.y-1.1&&t.y>best)best=t.y}}
   else if(p.k==='tower'){if(hypot(lx-p.x,lz-p.z)<TR+.1&&y>p.top-1.7&&p.top>best)best=p.top}
   else{const v=p.side%2,du=abs(v?lz-p.z:lx-p.x),dv=abs(v?lx-p.x:lz-p.z);if((du<=GW/2&&dv<=TH/2+.05||du<=tw+.1&&dv<=TH/2+.9)&&y>p.top-1.7&&p.top>best)best=p.top}}
  return best}
 // the parapets hold him: who walks on the top does not step off it by accident, only the stairs lead down (and a leap, which is not asked about here). Gives the place moved back, or null
 function rail(built,lx,lz,y){const r=max(abs(lx-CX),abs(lz-CZ));if(r<HS-TH/2-1||r>HS+TR+1)return null;const O=TH/2-.8,I=-TH/2+.45;for(const p of built){if(abs(y-(p.top??p.B[0].top))>4)continue;
   if(p.k==='tower'){const dx=lx-p.x,dz=lz-p.z,d=hypot(dx,dz);if(d>TR+1.2||y<p.top-.9)continue;/* open where the two walls come in */const ix=(lx-p.x)*Math.sign(CX-p.x),iz=(lz-p.z)*Math.sign(CZ-p.z);if(ix>TR*.6&&abs(iz)<TH/2||iz>TR*.6&&abs(ix)<TH/2)continue;if(d>TR-.75){const k=(TR-.75)/d;return[p.x+dx*k,p.z+dz*k]}return null}
   const s=p.side,[nx,nz]=N[s],v=(lx-CX)*nx+(lz-CZ)*nz-HS,u=-(lx-CX)*nz+(lz-CZ)*nx;if(abs(v)>TH/2+1.4)continue;const out=p.k==='gate'?O+(abs(u)>GW/2?.8:0):O;
   if(p.k==='gate'){if(abs(u)>tw+.05||y<p.top-.9)continue}else{const b=p.B.find(b=>abs(u-b.u)<=b.L/2+.05);if(!b||y<b.top-.9)continue;if(v<I&&p.stairs){const t=steps(p),e=t[t.length-1],ue=-(e.x-CX)*nz+(e.z-CZ)*nx;if(abs(u-ue)<1.3)return null}}
   const w=min(out,max(I,v));if(w!==v)return[lx+nx*(w-v),lz+nz*(w-v)];return null}return null}
 // the places for guns on a half of a wall
 const guns=p=>p.k==='half'?p.B.filter((b,j)=>j%GE===1).map(b=>{const [nx,nz]=N[p.side];return{x:b.x+nx*.45,z:b.z+nz*.45,y:b.top+.16,side:p.side,u:b.u}}):[];
 return{parts,at,N,HS,TH,HW,TR,GW,CX,CZ,shape,leaves,catapult,collide,deck,rail,guns,steps}}
