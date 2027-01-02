// ===== the hired women of the castle. Each has a place of her own before the walls and a way of fighting that fits what she carries;
// none of them runs off down the road to the portal. Sigrun with the axe goes face to face and cuts into a crowd, and when she is badly hurt
// she falls back under the wall to get her breath; Hild with the sword and shield stands before the gate, calls them onto herself with a blow
// of the shield and heals her own wounds slowly; Randi stays behind the others and throws spears: one in the hand, two on her back; when they are gone she fights with her little axe and
// afterwards gathers the spears where they fell. Too near, she stabs; a foe nearly dead she finishes with a leap and a blow from above.
// They live among the troops of the castle (the enemy hunts them like any warrior), but they move and fight here
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {indoors,foeCrowd,zombieModel,foeAnim,palmAt,gripAt,inFist,boneAt,boneDir,BONE,slump,fall,lie} from './foes.js';
import * as HM from './hammer.js';
import {mercHair} from './merchair.js';
import {mercGear} from './mercgear.js';
import {axeMesh} from './days.js';
import {makeMercVoice} from './mercvoice.js';
import {cam as CAM0,scene as WORLD,R as REN,flashAt as flash0,flare,woodTex,woodB,metalTex,metalN,metalR,lazy} from './world.js';
const {sin,cos,atan2,hypot,PI,min,max,abs,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// what the barracks offer. hp: against a ninja who goes out on the road; base: the price of the first one
export const KINDS=[
 {k:'ninja',n:'Ниндзя, стрелок на стене',tag:'стена',d:'Стоит на стене и стреляет сверху во всех, кто подходит к замку. Врагу его не достать.'},
 {k:'axe',body:'m_axe',n:'Сигрун, воительница с топором',tag:'ближний бой',hp:1.45,base:150,d:'Бьётся лицом к лицу большим двусторонним топором: широкими ударами рубит нескольких врагов сразу, много физического урона. Когда её окружают трое и больше, раскручивается с топором и рубит всех вокруг. Жизней чуть больше, чем у ниндзя. Тяжело раненая снимает щит со спины и отходит под стену отдышаться, потом возвращается в бой. Добивание: прыжок и удар топором сверху.'},
 {k:'shield',body:'m_shield',n:'Хильд, щитоносица',tag:'танк',hp:3.4,base:180,d:'Держит ворота за круглым щитом со звездой. Коротким мечом бьёт слабее ниндзя, зато очень живучая и сама понемногу залечивает раны. Большую часть ударов принимает на щит. Удар щитом оглушает врагов рядом и заставляет их бить её, а не остальных. Добивание: удар краем щита, потом меч сверху.'},
 {k:'spear',body:'m_spear',n:'Ранди, метательница копий',tag:'дальний бой',hp:1,base:140,d:'Держится за спинами подруг и метает копья: одно в руке, два за спиной. Урон и жизни как у ниндзя. Подошедшего вплотную колет копьём, без копий рубится топориком, а после боя собирает брошенные копья. Добивание: прыжок и удар копьём сверху.'}];
const MAXM=9,SC=.965;// SC: their long legs make them no taller than before
// ---- what they hold
// wood shows its grain, iron and steel their scratches and wear: the textures of the world, shared
const WOODK=new Set(['ash','haft','plank','plank2','star','shaft']),IRONK=new Set(['steel','blade','iron','fuller','brass']);
const TEXK=k=>WOODK.has(k)?{map:woodTex,normalMap:woodB,normalScale:new THREE.Vector2(.8,.8)}:IRONK.has(k)?{map:metalTex,normalMap:metalN,roughnessMap:metalR,normalScale:new THREE.Vector2(.5,.5)}:{};
const MAT={};const mt=(k,c,o={})=>MAT[k]||(MAT[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,...TEXK(k),...o}));
export function swordMesh(){const g=new THREE.Group(),st=mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}),dk=mt('grip',0x3a2414,{roughness:.8}),br=mt('brass',0xc09a4a,{metalness:.9,roughness:.35});
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.016,.018,.17,8),dk);grip.position.y=.09;const pom=new THREE.Mesh(new THREE.SphereGeometry(.026,10,8),br);pom.position.y=0;const gd=new THREE.Mesh(new THREE.BoxGeometry(.2,.026,.04),br);gd.position.y=.185;
 const sh=new THREE.Shape();sh.moveTo(-.028,0);sh.lineTo(-.024,.62);sh.lineTo(0,.7);sh.lineTo(.024,.62);sh.lineTo(.028,0);const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:1}),st);bl.position.set(0,.2,-.004);
 const fu=new THREE.Mesh(new THREE.BoxGeometry(.008,.5,.012),mt('fuller',0x8a909a,{metalness:.9,roughness:.4}));fu.position.set(0,.47,0);g.add(grip,pom,gd,bl,fu);g.traverse(o=>o.castShadow=true);return g}
export function shieldMesh(c=0x8a1e1e){const g=new THREE.Group(),w=mt('sw'+c,c,{roughness:.75}),pl=mt('plank',0x7a5a3a,{roughness:.85}),ir=mt('iron',0x6a6e76,{metalness:.85,roughness:.4});
 const d=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.035,32),pl);d.rotation.x=PI/2;g.add(d);
 for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.037,32,1,false,i*PI/2,PI/4),w);s.rotation.x=PI/2;g.add(s)}
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.4,.016,8,40),ir);g.add(rim);const boss=new THREE.Mesh(new THREE.SphereGeometry(.09,16,10,0,PI*2,0,PI/2),ir);boss.rotation.x=PI/2;boss.position.z=.018;g.add(boss);
 for(let i=0;i<12;i++){const a=i/12*PI*2,r=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),ir);r.position.set(cos(a)*.35,sin(a)*.35,.02);g.add(r)}g.traverse(o=>o.castShadow=true);return g}
export function javelinMesh(){const g=new THREE.Group(),s=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,1.5,6),mt('shaft',0x8a6a40,{roughness:.8})),t=new THREE.Mesh(new THREE.ConeGeometry(.022,.17,6),mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}));s.position.y=.75;t.position.y=1.58;
 const wr=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.16,6),mt('grip',0x3a2414,{roughness:.8}));wr.position.y=.62;g.add(s,t,wr);g.traverse(o=>o.castShadow=true);return g}
// ---- the finer work: steel drawn on a canvas (the ground edge, the fuller, the engraving, scratches and nicks), wood of single planks, wrapped leather.
// what is drawn dark also lies deeper: the picture is its own relief
const TXC={},seeded=n=>()=>(n=(n*16807)%2147483647)/2147483647;
function drawn(k,w,h,f){if(TXC[k])return TXC[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h,seeded(k.length*977+w+h*3));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return TXC[k]=t}
const cut=(k,t,o={})=>MAT[k]||(MAT[k]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.4,metalness:.55,roughness:.36,...o}));
const steelBase=(x,w,h,r,a='#8e949d',b='#6d737c')=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<w*h/170;i++){const q=r();x.fillStyle=q<.5?`rgba(20,22,28,${.05+r()*.1})`:`rgba(230,236,245,${.04+r()*.08})`;const z=1+r()*4;x.fillRect(r()*w,r()*h,z,z*.6)}for(let i=0;i<14;i++){x.fillStyle=`rgba(70,48,34,${r()*.16})`;x.beginPath();x.arc(r()*w,r()*h,3+r()*h*.05,0,7);x.fill()}};
const scratch=(x,w,h,r,n)=>{for(let i=0;i<n;i++){const a=r()*w,b=r()*h,l=8+r()*w*.16,q=r()*6.28;x.strokeStyle=r()<.6?`rgba(235,240,250,${.15+r()*.3})`:`rgba(18,20,26,${.2+r()*.3})`;x.lineWidth=.6+r()*1.1;x.beginPath();x.moveTo(a,b);x.lineTo(a+cos(q)*l,b+sin(q)*l);x.stroke()}};
// the picture is stretched over the shape: u and v go from edge to edge of it
const fit=g=>{g.computeBoundingBox();const b=g.boundingBox,p=g.attributes.position,u=g.attributes.uv,w=b.max.x-b.min.x,h=b.max.y-b.min.y;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-b.min.x)/w,(p.getY(i)-b.min.y)/h);return g};
const lathe=(L,n=12)=>new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(...q)),n);
// on a phone and on low graphics the round pieces have fewer sides
let LIGHT=false;const plain=g=>{const q=g.parameters||{};return g.type==='TorusGeometry'?new THREE.TorusGeometry(q.radius,q.tube,max(3,q.radialSegments>>1),max(6,q.tubularSegments*.6|0),q.arc):g.type==='SphereGeometry'&&q.radius<.05?new THREE.SphereGeometry(q.radius,max(5,q.widthSegments>>1),max(3,q.heightSegments>>1),q.phiStart,q.phiLength,q.thetaStart,q.thetaLength):g};
// many small pieces become one for each material
function pack(g){const by=new Map();g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const G_=LIGHT?plain(o.geometry):o.geometry,q=G_.index?G_.toNonIndexed():G_.clone();q.applyMatrix4(o.matrixWorld);for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(q)});g.clear();for(const [m,l] of by){const o=new THREE.Mesh(mergeGeometries(l),m);o.castShadow=true;g.add(o)}return g}
const put=(g,q,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
const wrapOn=(g,m,y0,y1,r,n)=>{for(let i=0;i<n;i++)put(g,new THREE.TorusGeometry(r,.0048,5,12),m,0,y0+(y1-y0)*(i+.5)/n,0,PI/2+.16*(i%2?1:-1))};
const HAFT=()=>mt('haft',0x6e5138,{roughness:.8}),GRIP=()=>mt('grip2',0x33241a,{roughness:.86}),IRON=()=>mt('iron2',0x5e626a,{metalness:.6,roughness:.46}),BRASS=()=>mt('brass2',0xa9874a,{metalness:.6,roughness:.4});
const bladeTex=(k,runes)=>drawn(k,256,1024,(x,w,h,r)=>{steelBase(x,w,h,r);const e=x.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(240,245,252,.95)');e.addColorStop(.15,'rgba(214,220,230,.8)');e.addColorStop(.19,'rgba(60,64,72,.55)');e.addColorStop(.24,'rgba(0,0,0,0)');e.addColorStop(.76,'rgba(0,0,0,0)');e.addColorStop(.81,'rgba(60,64,72,.55)');e.addColorStop(.85,'rgba(214,220,230,.8)');e.addColorStop(1,'rgba(240,245,252,.95)');x.fillStyle=e;x.fillRect(0,0,w,h);
  const f=x.createLinearGradient(w*.4,0,w*.6,0);f.addColorStop(0,'rgba(20,22,28,.65)');f.addColorStop(.5,'rgba(70,74,82,.35)');f.addColorStop(1,'rgba(225,230,240,.6)');x.fillStyle=f;x.fillRect(w*.4,h*.26,w*.2,h*.74);if(runes){x.strokeStyle='rgba(16,16,20,.85)';x.lineWidth=6;for(let i=0;i<9;i++){const y=h*.93-i*h*.062,a=w*.45,b=w*.55;x.beginPath();x.moveTo(a,y);x.lineTo(a,y-h*.04);const q=i*7%4;if(q<2){x.lineTo(b,y-h*.026);x.lineTo(a,y-h*.013)}else{x.moveTo(b,y);x.lineTo(b,y-h*.04);x.moveTo(a,y-h*.034);x.lineTo(b,y-h*(q===2?.01:.024))}x.stroke()}}scratch(x,w,h,r,46);x.fillStyle='rgba(24,26,32,.8)';for(let i=0;i<9;i++){const y=r()*h*.8,s=r()<.5;x.beginPath();x.moveTo(s?0:w,y);x.lineTo(s?9+r()*9:w-9-r()*9,y+4);x.lineTo(s?0:w,y+9+r()*6);x.fill()}});
const plate=(sh,d,b=.004)=>fit(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b*1.3,bevelSegments:2,curveSegments:14}));
// Hild's short broad sword: a leaf-shaped blade with a fuller and runes, a guard with drooping ends, a leather grip with bands, a pommel of three lobes
export function broadMesh(){const g=new THREE.Group(),dk=GRIP(),br=BRASS();
 put(g,lathe([[0,.012],[.017,.012],[.0205,.05],[.0185,.09],[.0195,.13],[.017,.165],[0,.165]]),dk);wrapOn(g,dk,.025,.155,.0185,8);
 for(const q of[-1,0,1])put(g,new THREE.SphereGeometry(q?.017:.023,12,9),br,q*.021,q?.006:0);put(g,lathe([[0,.012],[.026,.013],[.026,.02],[0,.021]]),br);
 put(g,new THREE.BoxGeometry(.1,.026,.042),br,0,.176);for(const q of[-1,1]){put(g,new THREE.BoxGeometry(.05,.022,.036),br,q*.066,.181,0,0,0,q*.3);put(g,new THREE.SphereGeometry(.0165,10,8),br,q*.091,.19)}
 const sh=new THREE.Shape();sh.moveTo(-.034,0);sh.quadraticCurveTo(-.05,.3,-.036,.44);sh.quadraticCurveTo(-.022,.52,0,.565);sh.quadraticCurveTo(.022,.52,.036,.44);sh.quadraticCurveTo(.05,.3,.034,0);put(g,plate(sh,.006),cut('bladeH',bladeTex('bladeH',1)),0,.19,-.003);return pack(g)}
// a disc cut into planks: each plank ends on the circle, not beside it
function planks(g,m,R,n,d){const w=2*R/n,r=seeded(41);for(let i=0;i<n;i++){const a=-R+w*i+.0025,b=a+w-.005,Y=x=>Math.sqrt(max(1e-5,R*R-x*x)),s=new THREE.Shape();s.moveTo(a,-Y(a));for(let j=1;j<=6;j++){const x=a+(b-a)*j/6;s.lineTo(x,-Y(x))}for(let j=6;j>=0;j--){const x=a+(b-a)*j/6;s.lineTo(x,Y(x))}
  const q=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.003,bevelSize:.002,bevelSegments:1}),u=q.attributes.uv,p=q.attributes.position,o=r();for(let k=0;k<p.count;k++)u.setXY(k,(p.getX(k)-a)/w*.32+o,p.getY(k)*.9+o*3);put(g,q,m,0,0,-d/2+(r()-.5)*.004)}}
const rimOf=(g,R,ir,dk,n)=>{put(g,new THREE.TorusGeometry(R,.017,8,48),ir);for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2;put(g,new THREE.BoxGeometry(.05,.05,.05),dk,cos(a)*(R-.012),sin(a)*(R-.012),0,0,0,a);for(const z of[1,-1])put(g,new THREE.SphereGeometry(.0085,7,5),ir,cos(a)*(R-.03),sin(a)*(R-.03),z*.026)}};
const bossOf=(g,r,ir,z)=>{put(g,lathe([[r*1.45,0],[r*1.45,.006],[r*1.12,.011],[r*1.04,.02],[r*.94,.045],[r*.66,.075],[r*.28,.092],[.012,.096],[.011,.108],[0,.11]],20),ir,0,0,z,PI/2);for(let i=0;i<8;i++){const a=i/8*PI*2;put(g,new THREE.SphereGeometry(.0085,7,5),ir,cos(a)*r*1.29,sin(a)*r*1.29,z+.009)}};
const gashes=(g,m,L,z)=>{for(const [x,y,l,a] of L)put(g,new THREE.BoxGeometry(l,.0055,.004),m,x,y,z,0,0,a)};
// her shield: planks of wood, an eight-pointed star raised on them, an iron rim held by leather clamps, a boss with rivets, and the cuts it has taken
export function starShieldMesh(){const g=new THREE.Group(),pl=mt('plank2',0x8f7657,{roughness:.86}),dk=mt('star',0x4a382a,{roughness:.78}),ir=IRON(),le=GRIP(),gs=mt('gash',0x2a1d12,{roughness:1});
 planks(g,pl,.4,7,.03);const star=(k,z,m,d)=>{const st=new THREE.Shape();for(let i=0;i<16;i++){const a=i/16*PI*2+PI/2,r=(i%2?.075:(i%4?.215:.315))*k;i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r)}put(g,new THREE.ExtrudeGeometry(st,{depth:d,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1}),m,0,0,z)};
 star(1,.015,dk,.006);star(.78,.024,BRASS(),.002);star(.66,.028,dk,.002);rimOf(g,.4,ir,le,10);bossOf(g,.066,ir,.032);
 for(let i=0;i<16;i++){const a=i/16*PI*2;put(g,new THREE.SphereGeometry(.0105,7,5),ir,cos(a)*.335,sin(a)*.335,.02)}
 gashes(g,gs,[[-.2,.17,.12,.7],[-.17,.2,.07,.9],[.21,-.12,.15,-.5],[.12,-.26,.08,.25],[-.24,-.1,.09,-1.1],[.17,.24,.1,2.4]],.0185);
 put(g,new THREE.BoxGeometry(.05,.62,.016),dk,0,0,-.028);put(g,new THREE.CylinderGeometry(.013,.013,.16,8),le,0,0,-.055,0,0,PI/2);return pack(g)}
// Sigrun's own shield, carried on the back: planks under old red paint, rubbed off where it is touched
export function backShieldMesh(){const g=new THREE.Group(),ir=IRON(),le=GRIP(),t=drawn('paintS',512,512,(x,w,h,r)=>{for(let i=0;i<7;i++){const v=84+r()*26|0;x.fillStyle=`rgb(${v+18},${v-4},${v-30})`;x.fillRect(i*w/7,0,w/7,h);for(let k=0;k<26;k++){x.strokeStyle=`rgba(40,24,12,${.1+r()*.2})`;x.lineWidth=.6+r()*1.5;const a=i*w/7+r()*w/7;x.beginPath();x.moveTo(a,0);x.bezierCurveTo(a+r()*10-5,h*.3,a+r()*10-5,h*.7,a,h);x.stroke()}}
  for(let i=0;i<4;i++){x.fillStyle='rgba(104,30,24,.86)';x.beginPath();x.moveTo(w/2,h/2);x.arc(w/2,h/2,w*.5,i*PI/2,i*PI/2+PI/4);x.fill()}x.strokeStyle='rgba(196,168,110,.7)';x.lineWidth=7;x.beginPath();x.arc(w/2,h/2,w*.33,0,7);x.stroke();
  for(let i=0;i<7;i++){x.fillStyle='rgba(18,10,6,.95)';x.fillRect(i*w/7-2,0,4,h)}for(let i=0;i<240;i++){x.fillStyle=`rgba(${120+r()*40|0},${88+r()*24|0},${58+r()*20|0},${.25+r()*.4})`;const a=r()*6.28,q=w*(.2+r()*.3);x.fillRect(w/2+cos(a)*q,h/2+sin(a)*q,2+r()*7,3+r()*18)}scratch(x,w,h,r,22)});
 const wd=cut('paintS',t,{metalness:0,roughness:.82,bumpScale:2});put(g,new THREE.CircleGeometry(.4,40),wd,0,0,.018);put(g,new THREE.CylinderGeometry(.4,.4,.034,40,1,true),mt('plank2',0x8f7657,{roughness:.86}),0,0,0,PI/2);put(g,new THREE.CircleGeometry(.4,40),mt('plank2',0x8f7657,{roughness:.86}),0,0,-.017,0,PI);
 rimOf(g,.4,ir,le,8);bossOf(g,.08,ir,.018);put(g,new THREE.BoxGeometry(.05,.62,.016),le,0,0,-.028);return pack(g)}
// Sigrun's great axe: a long haft that reaches below the hand that holds its end, two broad blades back to back. The edge is ground bright, along it
// runs an engraved line, knots are cut into the cheeks; iron strips hold the head on the haft, leather is wound where the hands go
export function greatAxeMesh(){const g=new THREE.Group(),L=HM.LEN,w=HAFT(),dk=GRIP(),bk=IRON();
 put(g,lathe([[0,-.325],[.026,-.32],[.027,-.27],[.0225,-.2],[.0205,0],[.022,.2],[.0195,.45],[.0205,L-.2],[.022,L+.1],[0,L+.1]],10),w);put(g,lathe([[0,-.352],[.018,-.348],[.0295,-.325],[.0295,-.285],[.027,-.28],[0,-.28]]),bk);wrapOn(g,dk,-.18,-.02,.0225,10);wrapOn(g,dk,.17,.33,.0225,10);
 const e=(q,r)=>{// where the edge runs, in the measures of the picture
  const t=q,X_=(1-t)*(1-t)*.24+2*(1-t)*t*.3+t*t*.24,Y_=(1-t)*(1-t)*-.2+t*t*.2;return[(X_-.03)/.24*r[0],r[1]-(Y_+.2)/.4*r[1]]};
 const tx=drawn('axeS',512,768,(x,W,H,r)=>{steelBase(x,W,H,r,'#7d838c','#5d636c');const run=(d,c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();for(let i=0;i<=24;i++){const p=e(i/24,[W,H]);i?x.lineTo(p[0]-d,p[1]):x.moveTo(p[0]-d,p[1])}x.stroke()};run(0,'rgba(236,241,250,.95)',74);run(38,'rgba(28,30,36,.8)',5);run(62,'rgba(24,26,32,.75)',4);
  x.strokeStyle='rgba(16,17,22,.85)';x.lineWidth=7;for(const d of[-1,1]){x.beginPath();for(let i=0;i<=40;i++){const t=i/40,a=W*(.08+.56*t),b=H/2+d*sin(t*PI*3)*H*(.03+.05*t);i?x.lineTo(a,b):x.moveTo(a,b)}x.stroke()}for(const d of[-1,1]){x.beginPath();x.arc(W*.62,H/2+d*H*.17,H*.05,0,5);x.stroke()}
  scratch(x,W,H,r,60);x.fillStyle='rgba(22,24,30,.85)';for(let i=0;i<8;i++){const p=e(.08+r()*.84,[W,H]);x.beginPath();x.moveTo(p[0]+26,p[1]-6);x.lineTo(p[0]-16-r()*12,p[1]);x.lineTo(p[0]+26,p[1]+7);x.fill()}}),ir=cut('axeS',tx);
 const s=new THREE.Shape();s.moveTo(.03,-.06);s.quadraticCurveTo(.12,-.09,.24,-.2);s.quadraticCurveTo(.3,0,.24,.2);s.quadraticCurveTo(.12,.09,.03,.06);s.lineTo(.03,-.06);
 for(const q of[1,-1])put(g,plate(s,.012,.007),ir,q>0?.006:-.006,L-.05,0,0,q>0?-PI/2:PI/2);
 put(g,lathe([[.03,-.09],[.036,-.088],[.036,-.066],[.031,-.06],[.031,.06],[.036,.066],[.036,.088],[.03,.09]],10),bk,0,L-.05);for(const q of[-1,1]){put(g,new THREE.BoxGeometry(.006,.3,.02),bk,q*.022,L-.26);for(const y of[-.36,-.27,-.18])put(g,new THREE.SphereGeometry(.0085,7,5),bk,q*.026,L+y)}put(g,lathe([[0,.13],[.007,.1],[.021,.03],[.026,.01],[0,.01]],8),bk,0,L+.03);return pack(g)}
// a war spear: the origin is where the hand holds it, a third of the way up; the shaft goes down 0.8 and up 1.15, a long leaf of iron on top
export function spearMesh(){const g=new THREE.Group(),wd=mt('ash2',0x705a40,{roughness:.8}),dk=GRIP(),ir=IRON();
 put(g,lathe([[0,-.8],[.0135,-.8],[.0148,-.5],[.0138,-.2],[.0142,.1],[.0128,.6],[.0122,1.16],[0,1.16]],9),wd);wrapOn(g,dk,-.11,.11,.0145,12);wrapOn(g,dk,1.03,1.12,.0135,6);
 const lf=new THREE.Shape();lf.moveTo(-.006,0);lf.quadraticCurveTo(-.036,.06,-.031,.12);lf.quadraticCurveTo(-.023,.22,0,.31);lf.quadraticCurveTo(.023,.22,.031,.12);lf.quadraticCurveTo(.036,.06,.006,0);put(g,plate(lf,.004,.0035),cut('bladeR',bladeTex('bladeR',0)),0,1.2,-.002);
 put(g,lathe([[0,1.33],[.004,1.32],[.0085,1.22],[.0165,1.13],[.018,1.12],[.018,1.108],[.0145,1.105]],10),ir);put(g,lathe([[0,-.9],[.005,-.875],[.0165,-.8],[.0165,-.76],[.0145,-.755]],9),ir);return pack(g)}
// ---- a figure for the barracks: she herself, alive. She stands in a small studio of her own with her weapon, hair and clothes, takes the same stances as at her post and is drawn into a
// picture that the stand shows; the studio turns round her as the stand turns. Until her shaders are ready the stand shows one of twelve pictures made beforehand (tx/merc_*.webp)
const NOTHING=()=>{};
export function mercFigure(k,low){const img=(window.TX||{})['merc_'+k],t=new THREE.Texture(img||undefined);if(img){t.image=img;t.needsUpdate=true}t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/12,1);t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1.8),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:THREE.DoubleSide,depthWrite:true,fog:false}));m.position.y=.9;const g=new THREE.Group();g.add(m);
 // the picture: PW x PH metres, its middle at the height PY over the stone; TL: how far down the eye looks, as much as the stand leans to the viewer
 const PW=2.5,PH=2.9,PY=1.15,TL=.24,D=9,lo=!!(low&&low()),W=lo?420:720,H=Math.round(W*PH/PW);let L=null,bad=0,on=0,skip=0;
 const start=()=>{const sc=new THREE.Scene(),rig=new THREE.Group(),lamp=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);rig.add(l)};lamp(0xffe2ba,3.4,-3,5,6);lamp(0x86a8ff,3.2,4,3,-5);lamp(0xffb48a,.4,3,-2,4);sc.add(rig,new THREE.HemisphereLight(0xb8c4d8,0x3a2a20,1.1));
  const eye=new THREE.PerspectiveCamera(2*atan2(PH/2,D)*180/PI,PW/PH,1,30);rig.add(eye);eye.position.set(0,PY+sin(TL)*D,cos(TL)*D);eye.lookAt(0,PY,0);
  const who=[],A=makeMercs({scene:sc,troops:who,zombies:[],cam:eye,low:()=>lo,ROT:[0],YO:0,toW:()=>[0,0],toL:()=>[0,0],way:()=>[0,0],sides:()=>[0],hp:n=>n,dmg:()=>0,gy:()=>0,free:()=>false,near:NOTHING,damage:NOTHING,burst:NOTHING,sfx:NOTHING,shake:NOTHING,push:NOTHING,S:{active:false}});A.hire(k);
  const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}),p=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:rt.texture,transparent:true,depthTest:false,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));p.position.y=PY*cos(TL);p.renderOrder=2;p.visible=false;p.geometry.boundingBox=new THREE.Box3(V(),V());g.add(p);
  L={sc,rig,eye,A,m:who[0],rt,p}};
 // the crowd of the game draws her body: for this one picture its meshes stand in the studio
 const draw=f=>{const c0=REN.getClearColor(CC),a0=REN.getClearAlpha(),b=L.m.o.b,M=b.k.L.map(l=>l.m),P=M.map(o=>o.parent);foeCrowd([L.m.o],L.eye,99,false);M.forEach(o=>L.sc.add(o));L.sc.environment=WORLD.environment;REN.setRenderTarget(L.rt);REN.setClearColor(0,0);const r=f();REN.setRenderTarget(null);REN.setClearColor(c0,a0);M.forEach((o,i)=>P[i]?P[i].add(o):L.sc.remove(o));return r};
 const live=(dt,a,c)=>{if(!L)start();L.rig.rotation.y=-a;L.rig.updateMatrixWorld(true);if(on===2&&c<.5&&(skip=!skip)){L.late=(L.late||0)+dt;return}indoors(()=>L.A.step(min(.05,dt+(L.late||0))));/* she stands on an even stone, even when the land of an island lies under the game */L.late=0;const b=L.m.o.b;if(!b.M||!b.k.ready)return;
  if(!on){on=1;const ok=()=>{on=2;L.p.visible=true;m.visible=false};draw(()=>REN.compileAsync?REN.compileAsync(L.sc,L.eye):Promise.resolve()).then(ok,ok)}
  if(on===2)draw(()=>{REN.clear();REN.render(L.sc,L.eye)})};
 g.tick=(dt,c=1)=>{const sp=g.parent&&g.parent.parent;const a=sp?sp.rotation.y:0;m.rotation.y=-a;if(L)L.p.rotation.y=-a;const f=((Math.round(-a/(2*PI)*12)%12)+12)%12;t.offset.x=f/12;if(!bad)try{live(dt,a,c)}catch(e){bad=1;console.warn(e);REN.setRenderTarget(null);if(L)L.p.visible=false;m.visible=true}};
 // hired, she kneels and swears; when the barracks are closed her picture gives its memory back
 g.hail=()=>{if(L)L.m.oath=5.2};g.rest=()=>{if(L)L.rt.dispose()};return g}
// the ninja himself for the first stand, alive: he breathes, looks about, now and then takes aim; the hired one kneels to swear (hail)
export function ninjaFigure(army,tint){const g=new THREE.Group(),kin=army.twin(g,1),id={},o={show:1,tint};let t=0,oath=0;
 const draw=()=>{const c=t%8;kin.begin();kin.put(0,0,0,0,0,0,oath<=0&&c>4&&c<6.6,0,1,oath>0?cl(min((2.4-oath)*3,oath*2)):0,0,id,o);kin.end()};draw();
 // the stand asks for his size: the clay lies with its arms apart, so the size is told
 for(const m of kin.inst)m.geometry.boundingBox=new THREE.Box3(V(-.36,0,-.36),V(.36,1.86,.36));
 g.tick=dt=>{t+=dt;oath=max(0,oath-dt);draw()};g.hail=()=>{oath=2.4;t=0};return g}
// X: scene, troops, zombies, near(x,z,r), chest(z), damage(z,n), hp(n), dmg(), sides(), YO, ROT, toW, puff, burst(p,c,n,sp,sz), sfx, fx, shake(k), S
const CC=new THREE.Color();
export function makeMercs(X){const {scene,troops}=X,cam=X.cam||CAM0,v=V(),w=V();let fly=[];
 const OATH=5.2,count=()=>troops.filter(m=>m.merc&&m.hp>0).length,cost=k=>{const K=KINDS.find(q=>q.k===k);return Math.round((K.base+40*count())/5)*5};
 /* a puppet (see below) knows only the one foe its own game gives it */let pf=null;const foes=()=>pf||X.zombies.filter(z=>!z.dead&&z.type!=='gold');
 const gatePost=m=>{const V0=m.merc==='shield'?11.4:m.merc==='axe'?12.6:10.2;return X.toW(m.side,m.off,V0+X.YO)},out=m=>X.ROT[m.side];
 // ---- «За мной»: the king has called them (A.follow). Each has a place of her own about him: Sigrun at his left hand, Hild at his right and a little ahead, Randi behind; the second
 // and the third of a kind stand further out. The places turn with the way he goes, not with every look of his, so nobody runs round him when he only turns his head
 let follow=false,fy=0,hx0=0,hz0=0,hv=0;const PLACE={axe:[-1.9,-.7],shield:[1.9,.3],spear:[.2,-2.6]};
 const at_={x:0,z:0},led=()=>follow&&X.hero;
 function heroStep(dt){if(!X.hero||!X.free())return;const h=X.hero.position;at_.x=h.x;at_.z=h.z;const dx=h.x-hx0,dz=h.z-hz0,d=hypot(dx,dz);hx0=h.x;hz0=h.z;if(d>4){hv=0;return}hv+=(d/max(dt,1e-3)-hv)*min(1,dt*6);if(d/max(dt,1e-3)>.8)fy+=wrap(atan2(dx,dz)-fy)*min(1,dt*2.4)}
 const post=m=>{if(!led())return gatePost(m);const n=m.nth||0,q=PLACE[m.merc],sx=q[0]*(1+.75*n)*(m.merc==='spear'&&n%2?-1:1)+(m.merc==='spear'?(n?1.7*(n%2?1:-1):0):0),sz=q[1]-1.15*n,h=at_,c=cos(fy),s=sin(fy);return[h.x+sx*c+sz*s,h.z-sx*s+sz*c]};
 // ---- the way there. The castle stands in the middle and a square wall round it with a gate in each side: whoever has to come from the yard out to the field goes through the gate of
 // an open side, and round the corners outside
 const WA=8.2,inY=(x,z)=>max(abs(x),abs(z))<WA+X.YO;
 const cut_=(x0,z0,x1,z1)=>{const R=WA+X.YO+1;for(let i=1;i<12;i++){const k=i/12;if(max(abs(x0+(x1-x0)*k),abs(z0+(z1-z0)*k))<R)return true}return false};
 function outside(x,z,tx,tz){if(!cut_(x,z,tx,tz))return[tx,tz];const R=WA+X.YO+3.2,C=[[R,R],[R,-R],[-R,-R],[-R,R]];let b=null,bd=1e9;for(let i=0;i<4;i++){const c=C[i];if(cut_(x,z,c[0],c[1])||hypot(c[0]-x,c[1]-z)<.8)continue;let r=hypot(c[0]-x,c[1]-z);if(!cut_(c[0],c[1],tx,tz))r+=hypot(tx-c[0],tz-c[1]);else r+=min(...[1,3].map(j=>{const q=C[(i+j)%4];return 2*R+hypot(tx-q[0],tz-q[1])+(cut_(q[0],q[1],tx,tz)?2*R:0)}));if(r<bd){bd=r;b=c}}return b||[tx,tz]}
 function via(m,tx,tz){const a=inY(m.x,m.z),b=inY(tx,tz);if(a&&b)return X.way(m.x,m.z,tx,tz);if(!a&&!b)return outside(m.x,m.z,tx,tz);
  let s=0,bd=1e9;for(const q of X.sides()){const [gx,gz]=X.toW(q,0,WA+X.YO),d=hypot(gx-m.x,gz-m.z)+hypot(gx-tx,gz-tz);if(d<bd){bd=d;s=q}}
  const [u,v]=X.toL(s,m.x,m.z),I=X.toW(s,0,WA+X.YO-3.4),O=X.toW(s,0,WA+X.YO+2.4),near=abs(u)<1.3;if(a)return near&&v>WA+X.YO-4?O:X.way(m.x,m.z,...I);return near&&v<WA+X.YO+3.2?I:outside(m.x,m.z,...O)}
 function equip(m,k){if(k==='axe'){m.W=greatAxeMesh();m.Bs=backShieldMesh();m.Bs.scale.setScalar(.8);scene.add(m.W,m.Bs)}else if(k==='shield'){m.W=broadMesh();m.Sh=starShieldMesh();scene.add(m.W,m.Sh)}else{m.Sp=spearMesh();m.Ax=axeMesh();m.Bk=[spearMesh(),spearMesh()];m.W=m.Sp;m.inHand=true;m.back=2;m.arm='spear';scene.add(m.Sp,m.Ax,...m.Bk)}}
 function hire(k,from){if(count()>=MAXM)return'full';const K=KINDS.find(q=>q.k===k);const open=X.sides(),n=s=>troops.filter(m=>m.merc&&m.hp>0&&m.side===s).length,s=[...open].sort((a,b)=>n(a)-n(b))[0],same=troops.filter(m=>m.merc===k&&m.side===s&&m.hp>0).length;
  const off=k==='shield'?(same?(same%2?1:-1)*1.6:0):(same%2?1:-1)*(k==='axe'?2.4:1.6)*(1+(same>>1)*.8);/* she comes out of the gate of her side, not through the wall */let [x,z]=X.toW(s,off*.25,8.7+X.YO),ry=X.ROT[s];
  /* hired by the king himself she steps out of the barracks beside the ninja, kneels before him and swears; only then she goes to her post */const kn=troops.filter(q=>q.merc&&q.oath>0).length;if(from){/* from: [the door, where the commander stands]; they come out on the other side of the door, one beside the other */const h=X.hero.position,[D,C]=from,dx=D[0]-C[0],dz=D[1]-C[1],l=hypot(dx,dz)||1,o=.75+1.05*kn;x=D[0]+dx/l*o+dz/l*.5*(D[0]*dz<0?1:-1);z=D[1]+dz/l*o-dx/l*.5*(D[0]*dz<0?1:-1);ry=atan2(h.x-x,h.z-z)}
  const o=zombieModel(K.body,null,false);o.g.position.set(x,X.gy(x,z),z);o.g.scale.setScalar(SC);scene.add(o.g);const hp=X.hp(130*K.hp);
  const m={unit:true,merc:k,o,x,z,ry,side:s,off,oath:from?OATH+kn*.35:0,nth:troops.filter(q=>q.merc===k&&q.hp>0).length,slow:from?1:0,hp,max:hp,cd:rnd(.2,.6),t:0,run:0,aim:0,fall:0,st:'go',hd:HM.makeHammer(),tt:0,bash:rnd(2,5),ki:0};o.cp=null;
  LIGHT=!!(X.low&&X.low());equip(m,k);
  troops.push(m);X.burst(V(x,X.gy(x,z)+1,z),0xffc070,16,3,.5);return m}
 // ---- one step of the walk: she turns to where she goes and runs, the legs follow the speed
 function go(m,tx,tz,sp,dt){const D_=hypot(tx-m.x,tz-m.z);if(D_>.5){const q=via(m,tx,tz);if(q[0]!==tx||q[1]!==tz){step1(m,q[0],q[1],sp,dt,1);return D_}}return step1(m,tx,tz,sp,dt,0)}
 // she has weight: the way she goes bends round a corner and does not break, she slows down before a sharp turn, and the body turns like a thing that
 // has to be started and stopped. With m.eye (a place) she keeps her face to it and goes backward or aside if need be
 const turnTo=(m,a,dt,w=9)=>{const h=min(dt,.05),e=wrap(a-m.ry);m.rv=(m.rv||0)+cl((e*w*w-(m.rv||0)*1.9*w)/(1+1.9*w*h*.5),-85,85)*h;m.rv=cl(m.rv,-11,11);m.ry+=m.rv*h};
 function step1(m,tx,tz,sp,dt,on){const dx=tx-m.x,dz=tz-m.z,d=hypot(dx,dz);if(d<.12){m.run+=(0-m.run)*min(1,dt*8);m.spd=(m.spd||0)*max(0,1-dt*9);if(m.eye)turnTo(m,atan2(m.eye.x-m.x,m.eye.z-m.z),dt,10);return d}
  const a=atan2(dx,dz);if(!(m.spd>.25)||m.wh===undefined)m.wh=m.eye?a:m.ry+cl(wrap(a-m.ry),-.9,.9);const e=wrap(a-m.wh),rt=m.eye?14:m.spd>3?5.5:7.5;m.wh+=cl(e*rt,-9,9)*min(dt,.05);if(d<.7)m.wh+=wrap(a-m.wh)*min(1,dt*18);const er=abs(wrap(a-m.wh)),want=min(sp,on?sp:d*3.2)*(er>.35?max(.3,1-er*.75):1);
  m.spd=(m.spd||0)+(want-(m.spd||0))*min(1,dt*(want>(m.spd||0)?4:7.5));const k=min(d,max(m.spd,.4)*dt);m.x+=sin(m.wh)*k;m.z+=cos(m.wh)*k;m.gl=m.spd;m.gw=1;if(X.push)X.push(m);turnTo(m,m.eye?atan2(m.eye.x-m.x,m.eye.z-m.z):m.wh,dt,m.eye?10:9);m.run+=(min(1,m.spd/3.6)-m.run)*min(1,dt*8);return d}
 // near a foe between two blows her feet do not sleep: she keeps the distance of her weapon, goes round him a little, and gives way when he is too near
 function dance(m,q,d,far,dt){if(m.hd&&m.hd.b||m.spin||m.sb>0)return;const t=performance.now()/1000*.55+(m.off||0),ux=(q.x-m.x)/(d||1),uz=(q.z-m.z)/(d||1),r=cl((d-far)*2.4,-1.5,1),s=cl(sin(t)*1.6,-1,1)*.62;m.dv=m.dv||[0,0];const k=min(1,dt*6);m.dv[0]+=(ux*r+uz*s-m.dv[0])*k;m.dv[1]+=(uz*r-ux*s-m.dv[1])*k;m.x+=m.dv[0]*dt;m.z+=m.dv[1]*dt;if(X.push)X.push(m)}
 // nobody to fight: to her place. To the gate she walks, calmly and handsomely, when she has just sworn or the field is quiet; beside the king she keeps his pace
 function home(m,sp,dt){const [x,z]=post(m),d=hypot(x-m.x,z-m.z);
  if(led()){if(!m.off_&&d<.45)m.off_=1;else if(m.off_&&d>(hv>.8?1:1.7))m.off_=0;if(m.off_){m.spd=0;m.run+=(0-m.run)*min(1,dt*8);if(hv<.6)face(m,at_.x+sin(fy)*12,at_.z+cos(fy)*12,dt,2.4);return true}
   go(m,x,z,d>9?7.6:d>3.5?6.4:max(1.7,min(6,hv*1.08+d*.5)),dt);return false}
  m.off_=0;const calm=!X.S.active&&(m.slow||d<14),v=calm?1.55:sp;if(go(m,x,z,v,dt)<.3){m.slow=0;return true}return false}
 const face=(m,x,z,dt,k=9)=>turnTo(m,atan2(x-m.x,z-m.z),dt,k*1.15);
 // the foe she will take: the nearest one inside her ground, or whoever is beating a friend nearby
 function prey(m,leash){const [px,pz]=post(m);let b=null,bd=1e9;for(const z of foes()){const q=z.g.position,dp=hypot(q.x-px,q.z-pz),dm=hypot(q.x-m.x,q.z-m.z);if(dp>leash&&dm>3)continue;const s=dm+(z.prey&&z.prey.merc&&z.prey!==m?-2:0);if(s<bd){bd=s;b=z}}return b}
 // where her blow lands on the foe, so that part of it answers (see foes.js): the sweeps take the chest or the arm, the rising cut the belly, the blows from above the head,
 // the thrusts the belly; the side is the side she stands on
 const PART={gside:[1,3],gback:[1,3],grise:[2,1],gover:[0,0],scut:[1,3],sback:[3,1],sthrust:[2,2],sover:[0,1],side:[1,3],chop:[1,0],over:[0,0]};
 const hzOn=(z,m,f=1)=>{const P=m.stab?[2,2]:m.leap?[1,0]:m.spin?[1,3]:m.hd&&m.hd.b&&PART[m.hd.b.n]||[1,2],q=z.g.position,y=z.g.rotation.y,lx=(m.x-q.x)*cos(y)-(m.z-q.z)*sin(y);z.hz={p:P[random()<.6?0:1],s:lx>0?1:-1,f}};
 // a foe she kills goes the way her blow went: the sweeps throw it sideways along the swing, the rising cut lifts it, the blow from above drives it down,
 // the thrusts push it straight back
 const FLY={gside:[5,-1,1.1],gback:[5,1,1.1],grise:[4.5,0,5.5],gover:[6.5,0,.3],scut:[4,-.6,1],sback:[4,.6,1.4],sthrust:[4.5,0,.8],sover:[5.5,0,.3]};
 const throwOff=(z,m,d,dx,dz)=>{const k=m.spin?[6,-1,1.6]:m.stab?[4.2,0,.8]:m.leap?[5.5,0,2.2]:m.hd&&m.hd.b&&FLY[m.hd.b.n]||[4,0,1.1],sz=z.T&&z.T.size||1,ux=dx/d,uz=dz/d,lx=uz*k[1],lz=-ux*k[1],F=k[0]/sz;z.kv=[(ux*.8+lx*.7)*F,(uz*.8+lz*.7)*F];z.hv=k[2]/sz};
 const hurtAround=(m,r,arc,n,main,kb=0)=>{let k=0;const f=[sin(m.ry),cos(m.ry)];for(const z of foes()){const q=z.g.position,dx=q.x-m.x,dz=q.z-m.z,d=hypot(dx,dz);if(d>r)continue;if(d>.3&&(dx*f[0]+dz*f[1])/d<arc)continue;hzOn(z,m,z===main?1.2:.8);const hs_=m.hd&&m.hd.b&&/over$/.test(m.hd.b.n)||m.spin?.11:.07;z.hs=max(z.hs||0,hs_);m.hs=max(m.hs||0,hs_);X.damage(z,z===main?n:n*.6);if(z.dead&&!z.fell)throwOff(z,m,d||1,dx,dz);if(kb&&z.type!=='boss'&&!z.dead){const e=kb*(z.type==='brute'||z.type==='troll'?.35:1)/(d||1);q.x+=dx*e;q.z+=dz*e}k++}return k};
 function spark(p,c=0xffd080,n=10){X.burst(p,c,n,3.2,.35)}
 function axe(m,dt){if(m.hp<m.max*.28&&m.st!=='back')m.st='back';if(m.st==='back'){const [x,z]=led()?[at_.x-sin(fy)*4,at_.z-cos(fy)*4]:X.toW(m.side,m.off*.6,8.6+X.YO);const nf=nearFoe(m,4.5);m.eye=nf?nf.g.position:null;const d=go(m,x,z,nf?2.7:led()?6:4.2,dt);m.eye=null;if(d<.3){face(m,...post(m),dt,4);if(!foes().some(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<4))m.hp=min(m.max,m.hp+m.max*.05*dt)}if(m.hp>m.max*.8)m.st='go';return}
  const f=prey(m,9);m.cd-=dt;if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.55&&!m.hd.b)go(m,q.x,q.z,4,dt);else{if(!m.spin)face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);m.spd=0;dance(m,q,d,1.3,dt);const crowd=foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.5).length;if(m.cd<=0&&!m.hd.b&&crowd>=3){const D0=X.dmg(),B=HM.strike(m.hd,'gside');m.spin={t:0,T:B.T*.9,r0:m.ry};m.cd=B.T+.5;m.hit={t:B.T*.55,f,n:D0*3.4,all:1}}else if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*4.4;const n=fin?'gover':['gside','gback','grise'][m.ki=(m.ki+1)%3];const B=HM.strike(m.hd,n);m.cd=B.T+.32;m.hit={t:B.T*B.hit,f,n:D0*(fin?5.5:4),fin}}}}
  else if(home(m,3.2,dt)&&!led())face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)
  if(m.spin){const S_=m.spin;S_.t+=dt;const u=min(1,S_.t/S_.T);m.ry=S_.r0+u*u*(3-2*u)*PI*2;if(u>=1)m.spin=null}
  if(m.hit&&m.hit.all&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const k=hurtAround(m,2.6,-1.1,h.n,h.f,1.1);const p=V(m.x,X.gy(m.x,m.z)+1.05,m.z);for(let i=0;i<8;i++){const a=i/8*PI*2;spark(V(m.x+sin(a)*1.5,p.y,m.z+cos(a)*1.5),0xff7040,4)}X.sfx(k?'hit':'swish',.4,.75,.1);if(k>1){X.shake(.18);flashAt(p,26,0xffa060)}}
  if(m.hit&&!m.hit.all&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;puffAt(m.x+sin(m.ry)*.4,m.z+cos(m.ry)*.4,2,h.fin?1:.6);const p=V(m.x+sin(m.ry)*1.1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1.1);const k=hurtAround(m,2.1,.15,h.n,h.f,h.fin?1.4:.5);if(k){spark(p,0xff6040,h.fin?26:10);X.sfx('hit',.35,h.fin?.6:.9,.1);if(h.fin){X.shake(.25);X.burst(p,0xa00808,22,4.5,.6);flashAt(p,30,0xff8040)}}else X.sfx('swish',.2,1,.1)}}
 function shield(m,dt){if(m.lb!==undefined&&m.hp<m.lb-.3&&!m.hd.b&&m.hp>0){const d=m.lb-m.hp;m.hp+=d*.55;m.blk=.34;const a=palmAt(m.o,BONE.HAL,V()).add(V(sin(m.ry)*.3,0,cos(m.ry)*.3));spark(a,0xfff0c0,6);X.sfx('sword',.18,1.7,.1)}m.hp=min(m.max,m.hp+m.max*.012*dt);m.lb=m.hp;const f=prey(m,7.5);m.cd-=dt;m.bash-=dt;
  if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.4&&!m.hd.b)go(m,q.x,q.z,3,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);m.spd=0;dance(m,q,d,1.15,dt);
    const near=foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.7);if(m.bash<=0&&near.length){m.bash=7;m.sb=.35;const p=V(m.x+sin(m.ry)*.8,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*.8);for(const z of near){if(z.type!=='boss')z.stun=max(z.stun||0,1.3);const e=z.g.position,dd=hypot(e.x-m.x,e.z-m.z)||1;e.x+=(e.x-m.x)/dd*.9;e.z+=(e.z-m.z)/dd*.9;X.damage(z,X.dmg()*1.2)}
     // the blow of the shield calls them onto her: for a while they want nobody else
     for(const z of foes()){const e=z.g.position;if(hypot(e.x-m.x,e.z-m.z)<7.5){z.tb=m;z.tbt=performance.now()+6000}}X.burst(p,0xffe0a0,24,4,.45);X.sfx('gate',.3,1.6,.1);X.shake(.15);flashAt(p,22,0xfff0d0)}
    else if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*2;if(fin){m.sb=.35;if(f.type!=='boss')f.stun=max(f.stun||0,.8)}const B=HM.strike(m.hd,fin?'sover':['scut','sback','sthrust'][m.ki=(m.ki+1)%3]);m.cd=B.T+.25;m.hit={t:B.T*B.hit,f,n:D0*(fin?2.6:1.6),fin}}}}
  else if(home(m,2.8,dt)&&!led())face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)
  if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;puffAt(m.x+sin(m.ry)*.4,m.z+cos(m.ry)*.4,2,.55);const p=V(m.x+sin(m.ry)*1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1);if(hurtAround(m,1.9,.35,h.n,h.f)){spark(p,0xfff0c0,h.fin?20:8);X.sfx('sword',.3,h.fin?.8:1.2,.1);if(h.fin){X.burst(p,0xa00808,16,4,.5);flashAt(p,24,0xe0ecff)}}}}
 // Randi: throw from afar; draw the next spear from the back; stab one who comes close, or step away; when no spear is left, the axe;
 // between fights she goes to pick up her spears where they fell
 let lost=[],was=false;const nearFoe=(m,r)=>{let b=null,bd=r;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=z}}return b};
 function spear(m,dt){m.cd-=dt;
  if(m.dodge){const D=m.dodge;D.t+=dt;const k=dt*7.5*(1-D.t/.5);m.x+=D.dx*k;m.z+=D.dz*k;m.run=0;if(D.t>.5){m.dodge=null;m.cd=min(m.cd,.15)}return}
  if(m.draw){const D=m.draw;D.t+=dt;if(D.t>=.26&&!D.got){D.got=1;m.back--;m.inHand=true}if(D.t>.5)m.draw=null;return}
  if(m.pick){const P=m.pick;P.t+=dt;if(P.t>=.32&&!P.got){P.got=1;scene.remove(P.L.mesh);lost=lost.filter(q=>q!==P.L);if(!m.inHand){m.inHand=true;m.arm='spear';m.W=m.Sp;m.hd.b=null}else m.back=min(2,m.back+1)}if(P.t>.6)m.pick=null;return}
  if(m.stab){const T=m.stab;T.t+=dt;if(!T.f.dead)face(m,T.f.g.position.x,T.f.g.position.z,dt,12);if(T.t>=.27&&!T.done){T.done=1;const p=V(m.x+sin(m.ry)*1.5,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1.5);if(hurtAround(m,2.3,.55,T.n,T.f)){spark(p,0xffd080,9);X.sfx('hit',.3,1.2,.1)}else X.sfx('swish',.22,1.3,.1)}if(T.t>.5){m.stab=null;m.cd=.35}return}
  if(m.leap){const T=m.leap;T.t+=dt;if(!T.f.dead&&T.t<.4){const q=T.f.g.position;face(m,q.x,q.z,dt,12);const d=hypot(q.x-m.x,q.z-m.z);if(d>1.1&&T.t>.15){const k=min(d-1.1,dt*5.5);m.x+=(q.x-m.x)/d*k;m.z+=(q.z-m.z)/d*k}}
   if(T.t>=.6&&!T.done){T.done=1;const p=V(m.x+sin(m.ry)*1.1,X.gy(m.x,m.z)+.4,m.z+cos(m.ry)*1.1);if(!T.f.dead)X.damage(T.f,T.n);hurtAround(m,1.6,.3,T.n*.3,null);X.burst(p,0xa00808,22,4.5,.6);spark(p,0xff4020,20);X.sfx('hit',.4,.6,.1);X.shake(.22);flashAt(p,28,0xff7040)}if(T.t>.95){m.leap=null;m.cd=.5}return}
  if(m.thr){const T=m.thr;T.t+=dt;if(!T.f.dead)face(m,T.f.g.position.x,T.f.g.position.z,dt,12);if(T.t>=T.R&&!T.out){T.out=1;m.inHand=false;const D0=X.dmg(),fin=T.f.hp<D0*3.4;throwAt(m,T.f,D0*(fin?4.6:3.4)*(T.k==='jump'?1.15:1),fin);X.sfx('swish',.32,T.k==='low'?1.3:1.05,.1)}if(T.t>T.R+.33){m.thr=null;m.cd=.55;if(!m.inHand&&m.back>0)m.draw={t:0};else if(!m.inHand){m.arm='axe';m.W=m.Ax}}return}
  // no spear left: the little axe, face to face
  if(m.arm==='axe'){const f=prey(m,8);if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.45&&!m.hd.b)go(m,q.x,q.z,4.2,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*3;const B=HM.strike(m.hd,fin?'over':['side','chop'][m.ki=(m.ki+1)%2]);m.cd=B.T+.3;m.hit={t:B.T*B.hit,f,n:D0*(fin?3.4:2.2),fin}}}}
   if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const p=V(m.x+sin(m.ry)*1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1);if(hurtAround(m,1.9,.3,h.n,h.f)){spark(p,0xff6040,h.fin?20:8);X.sfx('hit',.3,h.fin?.7:1,.1)}else X.sfx('swish',.2,1.1,.1)}
   if(!f&&!m.hd.b&&!gather(m,dt)){const [x,z]=post(m);if(go(m,x,z,3,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}return}
  const close=nearFoe(m,3.2);
  if(close&&!m.dodge&&(m.dgT=(m.dgT||0)-dt)<=0&&foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.6).length>=2){let sx=0,sz=0;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<4){sx+=(m.x-q.x)/(d||1);sz+=(m.z-q.z)/(d||1)}}const l=hypot(sx,sz)||1,[px,pz]=post(m);let dx=sx/l,dz=sz/l;if(hypot(m.x+dx*3-px,m.z+dz*3-pz)>8){dx=(px-m.x)/(hypot(px-m.x,pz-m.z)||1);dz=(pz-m.z)/(hypot(px-m.x,pz-m.z)||1)}m.dodge={t:0,dx,dz};m.dgT=2.2;X.sfx('swish',.2,1.5,.1);puffAt(m.x,m.z,3,.8);return}
  if(close){const q=close.g.position,dd=hypot(q.x-m.x,q.z-m.z),D0=X.dmg(),[px,pz]=post(m);
   // nearly dead: a leap and a blow from above
   if(close.hp<D0*2.8&&m.cd<=0){m.leap={t:0,f:close,n:D0*5};return}
   if(dd<1.8||hypot(m.x-px,m.z-pz)>6.5){face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0)m.stab={t:0,f:close,n:D0*2.2};return}
   const dx=m.x-q.x,dz=m.z-q.z,d=dd||1,tx=m.x+dx/d*3,tz=m.z+dz/d*3;m.eye=dd<3?q:null;go(m,hypot(tx-px,tz-pz)<7?tx:px,hypot(tx-px,tz-pz)<7?tz:pz,dd<3?3.3:4.4,dt);m.eye=null;return}
  const f=prey(m,15);if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>15)go(m,q.x,q.z,3.4,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0){const D0=X.dmg(),k=f.hp<D0*3.4||(m.tk=(m.tk||0)+1)%4===3?'jump':m.tk%3===1?'low':'over';m.thr={t:0,f,k,R:k==='jump'?.6:k==='low'?.4:.52}}}}
  else if(!gather(m,dt)&&home(m,3,dt)&&!led())face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
 // the spears that fell near her ground: she walks to the nearest and stoops for it
 function gather(m,dt){if(m.back>=2&&m.inHand)return false;if(nearFoe(m,7))return false;const [px,pz]=post(m);let b=null,bd=1e9;for(const L of lost){if(hypot(L.x-px,L.z-pz)>16)continue;const d=hypot(L.x-m.x,L.z-m.z);if(d<bd){bd=d;b=L}}if(!b)return false;if(go(m,b.x,b.z,3.6,dt)<.75){face(m,b.x,b.z,dt);m.pick={t:0,L:b}}return true}
 // a spear sticks in the ground where it came down: leaning, the head in the earth
 function plant(J,x,z,yaw){const y=X.gy(x,z),a=.35+random()*.25,h=V(sin(yaw)*sin(a),-cos(a),cos(yaw)*sin(a));J.quaternion.setFromUnitVectors(V(0,1,0),h);J.position.set(x,y,z).addScaledVector(h,-1.3);lost.push({mesh:J,x,z})}
 function throwAt(m,f,n,fin){const a=palmAt(m.o,BONE.HAR,V()),to=X.chest(f),J=spearMesh();scene.add(J);const d=a.distanceTo(to);fly.push({J,a,to,f,n,fin,t:0,T:max(.24,d/22),arc:.1*d,yaw:m.ry,m})}
 function flyStep(dt){for(let i=fly.length-1;i>=0;i--){const q=fly[i];q.t+=dt;if(!q.f.dead)q.to.lerp(X.chest(q.f),min(1,dt*6));const k=min(1,q.t/q.T);v.lerpVectors(q.a,q.to,k);v.y+=sin(k*PI)*q.arc;w.lerpVectors(q.a,q.to,min(1,k+.03));w.y+=sin(min(1,k+.03)*PI)*q.arc;q.J.position.copy(v);q.J.quaternion.setFromUnitVectors(V(0,1,0),w.sub(v).normalize());q.J.position.addScaledVector(w,-1.3);if(!q.rib)q.rib=q.m.frib||(q.m.frib=makeRib(0xfff4d8));q.J.updateMatrixWorld();ta.set(0,.3,0).applyMatrix4(q.J.matrixWorld);tb.set(0,1.45,0).applyMatrix4(q.J.matrixWorld);ribPush(q.rib,ta,tb,.7);
   if(k>=1){fly.splice(i,1);const e=q.to;plant(q.J,e.x+sin(q.yaw)*(q.fin?2.2:.7),e.z+cos(q.yaw)*(q.fin?2.2:.7),q.yaw);if(!q.f.dead){q.f.hz={p:random()<.2?0:random()<.6?1:2,s:random()<.5?1:-1,f:q.fin?1.5:1.1};X.damage(q.f,q.n);if(q.f.dead&&!q.f.fell){const sz=q.f.T&&q.f.T.size||1,F=(q.fin?8:5)/sz;q.f.kv=[sin(q.yaw)*F,cos(q.yaw)*F];q.f.hv=(q.fin?2:1)/sz}if(q.fin)for(const z of foes())if(z!==q.f&&hypot(z.g.position.x-e.x-sin(q.yaw)*1.2,z.g.position.z-e.z-cos(q.yaw)*1.2)<1.2)X.damage(z,q.n*.5);spark(q.to.clone(),q.fin?0xff3020:0xffd080,q.fin?22:9);if(q.fin){X.burst(q.to.clone(),0xa00808,18,4,.5);X.shake(.12);flashAt(q.to,22,0xffc080)}X.sfx('hit',.25,1.1,.1)}}}}
 // ---- how Randi stands and moves. Standing: the spear upright at her right side like a staff, the weight on the right leg, the left knee
 // eased and the hip cocked; walking: the spear sloped forward; running: held low and level by the middle. The throw: she turns the right
 // shoulder back and lifts the spear over it, the left arm points at the foe, then the trunk turns through, the left foot steps and the arm whips
 // forward. The stab: pull back, then drive with a step. The leap: down into a crouch, up with the spear overhead, point down
 const KP=(o)=>({w:1,y:0,tilt:0,ty:0,tz:0,hx:0,step:0,soft:1,lf:[0,0,0],a:[-.2,1.15,.3],b:[.22,1.1,.12],d:[0,1,.2],...o});
 const THROW=[[0,KP({})],[.14,KP({lf:[0,.08,.1],y:-.03,tilt:-.05,ty:.35,a:[-.25,1.42,.55],b:[.24,1.45,-.1],d:[0,.25,1]})],[.32,KP({y:-.06,tilt:-.18,ty:.75,tz:-.08,hx:-.05,step:.5,a:[-.22,1.5,.62],b:[.3,1.55,-.38],d:[0,.2,1]})],[.44,KP({y:-.05,tilt:-.05,ty:.3,tz:-.04,step:.9,a:[-.3,1.25,.25],b:[.26,1.68,-.05],d:[0,.3,1]})],[.52,KP({y:-.07,tilt:.3,ty:-.6,tz:.05,step:1.1,a:[-.32,1.1,.05],b:[.18,1.62,.55],d:[0,.05,1]})],[.66,KP({y:-.08,tilt:.42,ty:-.9,tz:.07,step:1.15,lf:[1,.1,.15],a:[-.3,1.05,.0],b:[.02,1.1,.45],d:[-.2,-.6,.8]})],[.85,KP({y:-.03,tilt:.1,ty:-.2,step:.4,b:[.2,1.1,.15],d:[0,.9,.3]})],[1,KP({})]];
 const THROWL=[[0,KP({})],[.16,KP({y:-.1,tilt:.1,ty:.5,tz:-.06,step:-.2,a:[-.3,1.25,.5],b:[.32,1.05,-.15],d:[.1,.1,1]})],[.36,KP({y:-.16,tilt:.14,ty:1.0,tz:-.1,step:.3,a:[-.3,1.3,.58],b:[.4,.95,-.35],d:[.15,.05,1]})],[.46,KP({y:-.15,tilt:.12,ty:.4,step:.8,a:[-.34,1.15,.25],b:[.36,1.0,0],d:[.1,.08,1]})],[.52,KP({y:-.13,tilt:.25,ty:-.7,tz:.06,step:1.0,a:[-.34,1.05,.0],b:[.15,1.08,.5],d:[0,.06,1]})],[.68,KP({y:-.1,tilt:.3,ty:-.95,tz:.08,step:1.05,lf:[1,.08,.12],a:[-.3,1.02,-.02],b:[-.05,1.0,.4],d:[-.4,-.4,.8]})],[.86,KP({y:-.04,tilt:.1,ty:-.2,step:.35,b:[.2,1.08,.15],d:[0,.9,.3]})],[1,KP({})]];
 // the stab: both hands on the shaft, the spear draws back under the arm, waits, the front foot drives in with the point and the body behind it, then she springs back to guard
 const STAB=[[0,KP({})],[.3,KP({y:-.05,tilt:-.04,ty:.45,step:-.35,a:[-.04,1.12,.12],b:[.2,1.1,-.25],d:[0,.06,1]})],[.4,KP({y:-.06,tilt:-.05,ty:.5,step:-.4,a:[-.04,1.12,.1],b:[.2,1.1,-.28],d:[0,.05,1]})],[.56,KP({y:-.12,tilt:.32,ty:-.5,step:1.3,a:[-.04,1.14,.72],b:[.12,1.12,.38],d:[0,.03,1]})],[.68,KP({y:-.12,tilt:.3,ty:-.45,step:1.25,a:[-.04,1.13,.75],b:[.12,1.11,.42],d:[0,.02,1]})],[1,KP({})]];
 // the way through the keys is one smooth line: at a key where the movement goes on it does not stop, at a key where it turns back it does
 const KQ=new Map(),KV=k=>[k.y,k.tilt,k.ty,k.tz,k.hx,k.step,...k.a,...k.b,...k.d,k.lf[0]?0:k.lf[1],k.lf[0]?0:k.lf[2],k.lf[0]?k.lf[1]:0,k.lf[0]?k.lf[2]:0];
 function KF(L,u){let Z=KQ.get(L);if(!Z){const T=L.map(q=>q[0]),P=L.map(q=>KV(q[1])),M=P.map(q=>q.map(()=>0));for(let i=1;i<P.length-1;i++)for(let j=0;j<P[0].length;j++){const h0=T[i]-T[i-1],h1=T[i+1]-T[i],a=(P[i][j]-P[i-1][j])/h0,b=(P[i+1][j]-P[i][j])/h1;if(a*b>0){const w1=2*h1+h0,w2=h1+2*h0;M[i][j]=(w1+w2)/(w1/a+w2/b)}}KQ.set(L,Z={T,P,M})}
  const {T,P,M}=Z;let i=1;while(i<T.length-1&&u>T[i])i++;const h=T[i]-T[i-1],k=cl((u-T[i-1])/h),k2=k*k,k3=k2*k,q=P[i].map((b,j)=>(2*k3-3*k2+1)*P[i-1][j]+(k3-2*k2+k)*h*M[i-1][j]+(3*k2-2*k3)*b+(k3-k2)*h*M[i][j]),r=q[17]>q[15];
  return{w:1,soft:1,y:q[0],tilt:q[1],ty:q[2],tz:q[3],hx:q[4],step:q[5],lift:max(q[15],q[17])>.004?[r?1:0,q[r?17:15],q[r?18:16]]:undefined,hold:{a:q.slice(6,9),b:q.slice(9,12),d:q.slice(12,15),w:1}}}
 function randi(m,dt){const run=m.run,T=m.thr,S_=m.stab,L=m.leap,D=m.draw,P=m.pick,sm=x=>x*x*(3-2*x);
  // three ways of throwing: over the shoulder; low from the side, quick, crouched; a leap with the throw at the top of it, for the strongest one
  if(T){const u=T.t*.52/T.R,lo=T.k==='low'?1:0,jp=T.k==='jump'?1:0,c=KF(lo?THROWL:THROW,cl(u));c.jaw=u<.42?.01:(jp?.9:.45)*sin(cl((u-.42)/.3)*PI);
   if(jp){c.lift=u<.5?[1,.12*sm(cl(u/.3)),-.06]:c.lift;c.step*=.5;c.tilt+=.08*sm(cl((u-.45)/.1))}return c}
  if(S_){const c=KF(STAB,cl(S_.t/.5)),u=S_.t/.5;c.hold.on=1;c.jaw=u<.45?.01:.4*sin(cl((u-.45)/.3)*PI);return c}
  if(L){const t=L.t,c=t<.18?sm(t/.18):t<.4?1-sm((t-.18)/.22):t>.6?cl((t-.6)/.15)*(1-cl((t-.8)/.15)):0,up=t>.6?1-sm(cl((t-.6)/.08)):sm(cl((t-.18)/.25)),dn=t>.6?1:0;
   return{w:1,y:-.32*c,tilt:.2*c+.25*dn-.1*up,hold:{a:[-.05,1.45+.35*up,.3],b:[.14,1.55+.45*up-.55*dn,.25+.25*dn],d:[0,-.9,.45],w:1}}}
  if(m.dodge){const k=sin(cl(m.dodge.t/.5)*PI),sd=m.dodge.s||0;return{w:1,y:-.28*k*(sd?.6:1),tilt:-.15*k*(sd?.3:1),tz:sd*.28*k,lift:sd?[sd>0?0:1,.08*k,0]:undefined,hold:{a:[-.25,1.2,.2],b:[.2,1.1,-.05],d:[0,.3,1],w:1}}}
  if(D){const k=sin(cl(D.t/.5)*PI);return{w:1,ty:.25*k,tilt:-.04*k,hold:{a:null,b:[.2+.02*k,1.15+.6*k,.12-.35*k],d:[0,1,.1-.6*k],w:1}}}
  if(P){const k=sin(cl(P.t/.6)*PI);return{w:1,y:-.42*k,tilt:.5*k,hold:{a:null,b:[.2,1.05-.55*k,.12+.3*k],d:[0,1,.1],w:.9}}}
  if(!m.inHand)return{w:1,tilt:.03,tz:.05,hold:{a:null,b:[.24,1.0,.05],d:[0,1,0],w:.3}};
  if(m.oath>0)return stance(m,dt);if(run>.55)return{w:1,tilt:.08,hold:{a:null,b:[.2,1.02,.1],d:[0,.15,1],w:.85}};
  if(run>.08)return{w:1,tilt:.03,hold:{a:null,b:[.21,1.08,.12],d:[0,1,.35],w:.8}};
  if(m.rest)return stance(m,dt);m.sn=null;
  return{w:1,tilt:.02,tz:.07,lift:[0,.025,.05],hold:{a:null,b:[.22,1.07,.1],d:[0,1,.04],w:.85}}}
 // what she carries: the spear in the right hand, the little axe hanging in the left, the spears left on her back across the sling
 const q0=new THREE.Quaternion(),Y=V(0,1,0);
 function randiGear(m,o,p){const sc=o.g.scale.x,dead=m.hp<=0;q0.identity();
  if(m.arm==='axe'){m.Sp.visible=false;const a=gripAt(o,BONE.HAR,v);m.Ax.visible=!dead;m.Ax.scale.setScalar(1);HM.place(m.Ax,m.hd,p,m.ry,sc,a);inFist(o,BONE.HAR,m.Ax,(HM.LEN*(m.hd.P?m.hd.P.s:.5)-slid(m))*sc)}
  else{m.Sp.visible=m.inHand&&!dead;if(m.Sp.visible){const a=gripAt(o,BONE.HAR,v),T=m.thr,run=m.run;
    if(T&&T.t<T.R)w.set(sin(m.ry),.25,cos(m.ry));else if(m.stab)w.set(sin(m.ry),.05,cos(m.ry));else if(m.leap)w.set(sin(m.ry)*.45,-.9,cos(m.ry)*.45);else if(m.rest&&m.cp0&&m.cp0.hold&&m.cp0.hold.d){const d=m.cp0.hold.d,c=cos(m.ry),n=sin(m.ry);w.set(d[0]*c+d[2]*n,d[1],-d[0]*n+d[2]*c)}else{const f=run>.55?1:run>.08?.35:.04;w.set(sin(m.ry)*f,run>.55?.15:1,cos(m.ry)*f)}
    m.Sp.quaternion.setFromUnitVectors(Y,w.normalize());m.Sp.scale.setScalar(sc);const gs=m.rest&&m.cp0&&m.cp0.hold&&m.cp0.hold.g||0;m.spg=(m.spg||0)+(gs-(m.spg||0))*min(1,(m.dt||1/60)*6);inFist(o,BONE.HAR,m.Sp,(m.spg-slid(m))*sc);aloft(m,m.Sp,a)}else m.spOk=0
   // the axe hangs from the left hand, its head down
   // when the left hand is wanted for something else (the spear, the hip, the hair), the axe goes under the belt at the left hip, its head up behind the hip
   const L_=o.cp&&o.cp.hold&&o.cp.hold.a||m.thr||m.draw||m.pick||m.dodge||m.leap?1:0;m.axh=(m.axh??L_)+(L_-(m.axh??L_))*min(1,(m.dt||1/60)*7);const k_=m.axh*m.axh*(3-2*m.axh),b=gripAt(o,BONE.HAL,V()),e=boneDir(o,BONE.HAL,0,0,1,V()).normalize(),e2=boneDir(o,BONE.PEL,-.10,.96,-.26,V()).normalize(),b2=boneAt(o,BONE.PEL,V()).add(boneDir(o,BONE.PEL,-.178,.02,-.035,V()).multiplyScalar(sc));
   m.Ax.visible=!dead;q0.setFromUnitVectors(Y,e);m.Ax.quaternion.copy(q0);q0.setFromUnitVectors(Y,e2);m.Ax.quaternion.slerp(q0,k_);b.addScaledVector(e,-.3*sc);b2.addScaledVector(e2,-.62*sc);m.Ax.position.lerpVectors(b,b2,k_);m.Ax.scale.setScalar(sc*.8)}
  const c=boneAt(o,BONE.CHE,V()),dir=boneDir(o,BONE.CHE,.54,.84,0,V()).normalize();
  m.Bk.forEach((J,i)=>{J.visible=!dead&&i<m.back;if(!J.visible)return;const off=boneDir(o,BONE.CHE,-.02-.025*i,-.05,-.17-.03*i,V()).multiplyScalar(sc);J.quaternion.setFromUnitVectors(Y,dir);J.position.copy(c).add(off).addScaledVector(dir,-.15*sc);J.scale.setScalar(sc)})}
 // ---- the pose: walking or standing with the weapon ready, the blows of the hammer rig; Randi's own throw; Hild's shield on the left forearm
 // ---- what makes a blow seen: a ribbon of light behind the edge while it cuts, a short streak behind a flying spear, dust where a foot
 // strikes the ground hard (a leap, a landing, a start, a sudden stop, the steps of a run)
 const RN=18,ribs=[];let fT=0;const flashAt=(p,k,c)=>{flash0(p,k,c);fT=.45};
 function makeRib(col){const pos=new Float32Array(RN*2*3),cl_=new Float32Array(RN*2*4),ix=[];for(let i=0;i<RN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(cl_,4).setUsage(THREE.DynamicDrawUsage));g.setIndex(ix);g.setDrawRange(0,0);
  const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.renderOrder=3;scene.add(o);
  const c=new THREE.Color(col),R={o,L:[],c};ribs.push(R);return R}
 function ribPush(R,a,b,k=1){R.L.unshift({a:a.clone(),b:b.clone(),t:0,k});if(R.L.length>RN)R.L.pop()}
 function ribStep(dt){for(const R of ribs){for(const q of R.L)q.t+=dt;while(R.L.length&&R.L[R.L.length-1].t>.16)R.L.pop();const n=R.L.length,P=R.o.geometry.attributes.position,C=R.o.geometry.attributes.color;
   for(let i=0;i<n;i++){const q=R.L[i],f=(1-q.t/.16)*(1-i/RN)*q.k;P.setXYZ(i*2,q.a.x,q.a.y,q.a.z);P.setXYZ(i*2+1,q.b.x,q.b.y,q.b.z);C.setXYZW(i*2,R.c.r*f,R.c.g*f,R.c.b*f,f*.15);C.setXYZW(i*2+1,R.c.r*f,R.c.g*f,R.c.b*f,f)}
   P.needsUpdate=C.needsUpdate=true;R.o.geometry.setDrawRange(0,n>1?(n-1)*6:0)}}
 const TIP={axe:[V(0,HM.LEN-.24,0),V(0,HM.LEN+.12,0)],shield:[V(0,.42,0),V(0,.75,0)],spear:[V(0,1.05,0),V(0,1.5,0)],hand:[V(0,HM.LEN-.2,0),V(0,HM.LEN+.05,0)]},ta=V(),tb=V();
 function edge(m){const W=m.merc==='spear'?(m.arm==='axe'?m.Ax:m.Sp):m.W;if(!W||!W.visible)return;const T=m.merc==='spear'?(m.arm==='axe'?TIP.hand:TIP.spear):TIP[m.merc];
  const swing=m.hd&&m.hd.b&&m.hd.b.u>.4&&m.hd.b.u<.76,cut=swing||m.spin||m.stab&&m.stab.t>.18&&m.stab.t<.4||m.leap&&m.leap.t>.5&&m.leap.t<.72;
  if(!m.rib)m.rib=makeRib(m.merc==='axe'?0xffb070:m.merc==='shield'?0xd8e4ff:0xfff0c8);if(cut){W.updateMatrixWorld();ta.copy(T[0]).applyMatrix4(W.matrixWorld);tb.copy(T[1]).applyMatrix4(W.matrixWorld);ribPush(m.rib,ta,tb,m.spin?1.3:1)}}
 // dust: soft brown clouds that swell and fade
 let dustT=null;const dust=[];
 function puffAt(x,z,n=3,s=1){if(X.S.cine||X.S.film)return;if(!dustT){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(150,130,104,.55)');r.addColorStop(.6,'rgba(130,112,90,.2)');r.addColorStop(1,'rgba(120,100,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64);dustT=new THREE.CanvasTexture(c)}
  for(let i=0;i<n;i++){let d=dust.find(q=>q.t>=q.T);if(!d){if(dust.length>=40)return;d={s:new THREE.Sprite(new THREE.SpriteMaterial({map:dustT,transparent:true,depthWrite:false,fog:true})),t:1,T:1};scene.add(d.s);dust.push(d)}
   const a=random()*PI*2,r=random()*.25*s;d.s.position.set(x+cos(a)*r,X.gy(x,z)+.12,z+sin(a)*r);d.v=V(cos(a)*.5*s,.25+random()*.3,sin(a)*.5*s);d.t=0;d.T=.6+random()*.5;d.z=.35*s+random()*.2;d.s.visible=true}}
 function dustStep(dt){for(const d of dust){if(d.t>=d.T){d.s.visible=false;continue}d.t+=dt;const u=d.t/d.T;d.s.position.addScaledVector(d.v,dt);d.v.multiplyScalar(1-dt*2.5);d.s.scale.setScalar(d.z*(1+u*1.6));d.s.material.opacity=(1-u)*(1-u)*.9}}
 function feet(m,dt){const sp=m.spd||0,pv=m.psp??sp;m.psp=sp;if(abs(sp-pv)/max(dt,1e-3)>14&&(sp>2.5||pv>2.5))puffAt(m.x,m.z,2,.8);const ph=m.o.b.ph||0,s=Math.floor(ph*2);if(sp>3&&s!==m.fs){m.fs=s;puffAt(m.x-sin(m.ry)*.15,m.z-cos(m.ry)*.15,1,.55)}
  const air=(m.leap&&m.leap.t>.18&&m.leap.t<.62)||(m.thr&&m.thr.k==='jump'&&m.thr.t>m.thr.R*.55&&m.thr.t<m.thr.R+.18)||(m.merc==='axe'&&m.hd.b&&m.hd.b.n==='gover'&&m.hd.b.u>.3&&m.hd.b.u<.58&&m.hit&&m.hit.fin);if(m.air&&!air){puffAt(m.x,m.z,5,1.2);m.ld=.34}m.air=air}
 // ---- at rest each woman has her own ways of standing, like the warrior woman by the throne: they take turns, the weight goes from one leg to
 // the other, the eyes wander; when a foe comes in sight or she has to move, the stance lets go. A stance gives the pose (the hands in the
 // measures of her body, x to her right, y up, z forward; d where the weapon points; g how far the hand holds from the end of the weapon)
 // and where she looks: f(t) with t the seconds since it began
 const STANCE={
  spear:{
   staff:{T:[6,10],f:t=>({tilt:.02,tz:.07,lift:[0,.025,.05],hold:{a:null,b:[.24,1.07,.12],d:[0,1,.02],g:.27,w:.85}})},
   lean:{T:[5,8],f:t=>({tilt:.07,tz:-.06,ty:.12,lift:[1,.035,-.05],hold:{a:[.05,1.24,.27],b:[.13,1.33,.25],d:[0,1,.01],g:.53,w:1}})},
   yoke:{T:[5,8],f:t=>({tilt:-.03,tz:.04+.02*sin(t*1.1),hx:-.05,hold:{a:[-.46,1.475,-.075],b:[.46,1.475,-.075],d:[1,0,0],g:.34,w:1}})},
   scan:{T:[4,6],look:t=>[.5*sin(t*.5),-.06],f:t=>({tilt:-.04,tz:.05,hx:-.08,hold:{a:[-.05,1.63,.14],b:[.24,1.07,.12],d:[0,1,.02],g:.27,w:.9}})},
   hip:{T:[5,8],f:t=>({tilt:.0,tz:.1+.025*sin(t*.6),hx:.04,ty:-.08,lift:[0,.03,.06],hold:{a:[-.17,1.0,.0],b:[.24,1.07,.12],d:[0,1,.02],g:.27,w:1}})},
   tuck:{T:[2.4,2.4],f:t=>{const u=sin(cl(t/2.4)*PI);return{tz:.06,hx:.12*u,ty:.1*u,hold:{a:[-.09+.02*u,1.25+.36*u,.06+.04*u],b:[.24,1.07,.12],d:[0,1,.02],g:.27,w:1}}}},
   both:{T:[6,9],f:t=>({tilt:.09,tz:.09,ty:-.1,hx:.05,lift:[0,.03,.06],hold:{a:[-.02,1.36+.01*sin(t*.8),.27],b:[.05,1.24+.01*sin(t*.8),.27],d:[0,1,.01],g:.44,w:1}})},
   point:{T:[4,5.5],look:t=>[-.35,-.05],f:t=>{const u=sm(cl(t/.8))*(1-sm(cl((t-3.6)/.7)));return{tilt:.04*u,tz:.05,ty:.2*u,hx:.16*u,lift:[0,.03,.05],hold:{a:[-.24+.04*sin(t*2.4)*u,1.34,.30],b:[.17,1.10,.20],d:[-.85*u,1-.55*u,.35*u],w:1}}}},
   twirl:{T:[1.6,1.6],f:t=>{const a=sm(cl(t/1.4))*PI*4;const u=cl((t-.4)/.62);return{tilt:.03-.05*u*(1-u)*4,ty:-.1,hx:-.5*u*(1-u),hold:{a:null,b:[.24,1.16-.10*sin(cl(t/.4)*PI)+.10*sin(u*PI)-.08*sin(cl((t-1.02)/.35)*PI),.27],d:[.05,1,.05],w:1,fly:[1.9*u*(1-u),0]}}}},
   // the shaft goes round before her like a wheel, twice, and stops upright in the palm
   wheel:{T:[2.6,2.6],f:t=>{const u=cl((t-.55)/1.25),k=u*u*(3-2*u),o=sm(cl(t/.45))*(1-sm(cl((t-1.95)/.5)));return{tilt:-.04*o,ty:-.12*o,hx:.05*o,tz:.05,lift:[0,.03,.05],hold:{a:[-.17,1.0,.0],b:[.24+.05*o,1.07+.17*o+.03*sin(u*PI*4)*o,.12+.24*o],d:[0,1,.02],g:.27+.05*o,w:1,fly:[.05*sin(u*PI),2*k,'z']}}}}},
  axe:{
   carry:{T:[6,10],f:t=>({tilt:.02,tz:-.06,lift:[1,.02,.04],hold:{a:null,b:[.2,1.25,.17],d:[.02,.86,-.50],g:.18,w:1}})},
   hip:{T:[5,8],f:t=>({tilt:.0,tz:-.1+.02*sin(t*.5),hx:.03,lift:[1,.03,.06],hold:{a:[-.17,1.0,.0],b:[.2,1.25,.17],d:[.02,.86,-.50],g:.18,w:1}})},
   rest:{T:[7,10],f:t=>({tilt:.13,ty:.1,tz:.06,hx:-.02,lift:[0,.03,.06],hold:{a:[.0,1.035,.31],b:[.045,1.0,.31],d:[0,-1,.03],g:0,w:1,fly:[0,.16*sin(t*.8)+.05*sin(t*2.1),'y']}})},
   yoke:{T:[6,9],look:t=>[.4*sin(t*.55),-.03],f:t=>({tilt:-.02,tz:-.05+.03*sin(t*.7),ty:.09*sin(t*.55),lift:[1,.03,.06],hold:{a:[-.42,1.475,-.075],b:[.42,1.475,-.075],d:[1,.0,.0],g:.52,w:1}})},
   edge:{T:[4.5,6],look:t=>[-.25,-.55],f:t=>{const u=sm(cl(t/.9));return{tilt:.03,tz:.05,hx:.24*u,ty:.08,lift:[0,.03,.06],hold:{a:[-.17+.07*sin(t*1.7)*u,1.30+.05*sin(t*1.7)*u,.34],b:[.20,1.06,.20],d:[-.72,.62,.34],g:.30,w:1}}}},
   toss:{T:[1.7,1.7],f:t=>{const u=cl((t-.45)/.64);return{tilt:.02,ty:-.12,tz:-.04,hx:-.5*u*(1-u),hold:{a:null,b:[.37,1.14-.12*sin(cl(t/.45)*PI)+.10*sin(u*PI)-.10*sin(cl((t-1.09)/.4)*PI),.28],d:[.12,1,.1],g:.44,w:1,fly:[2*u*(1-u),u]}}}},
   // upright before her, turned round its own haft between the fingers: the edges flash
   whirl:{T:[2.8,2.8],f:t=>{const u=cl((t-.6)/1.5),k=u*u*(3-2*u),o=sm(cl(t/.5))*(1-sm(cl((t-2.2)/.5)));return{tilt:.02,ty:-.1*o,tz:-.05,hx:.10*o,lift:[1,.02,.04],hold:{a:null,b:[.24+.04*o,1.14-.05*sin(u*PI),.20+.13*o],d:[.05*o,1,.02-.35*(1-o)],g:.24,w:1,fly:[.02*sin(u*PI),2*k,'y']}}}},
   stretch:{T:[3,3],f:t=>{const u=sin(cl(t/3)*PI);return{tilt:-.05*u,hx:-.25*u+.15*sin(t*2.2)*u,ty:.3*sin(t*2.1)*u,hold:{a:[-.06,1.55+.05*u,-.08],b:[.24,1.0,.08],d:[0,-1,.12],g:.1,w:1}}}},
   swing:{T:[3.2,3.2],f:t=>{const s=sin(t*2.6);return{ty:-.35*s,tilt:.06,tz:.04*s,hold:{a:null,b:[.22+.08*s,1.0,.27],d:[.42*s,-.70,.70],g:-.06,w:1}}}}},
  // sy: how far the shield is turned from her front to her side
  shield:{
   hang:{T:[7,10],f:t=>({tilt:.0,tz:-.07,sy:-1.15,lift:[1,.03,.05],hold:{a:[-.31,.99,.05],b:[.27,.98,.10],d:[.04,-.8,.6],g:.09,w:1}})},
   shoulder:{T:[6,9],look:t=>[.45*sin(t*.5),-.04],f:t=>({tilt:-.02,tz:.08+.02*sin(t*.5),ty:.08,sy:-1.2,lift:[0,.03,.06],hold:{a:[-.31,.98,.04],b:[.21,1.16,.18],d:[.12,.70,-.70],g:.09,w:1}})},
   guard:{T:[5,7],f:t=>({tilt:.04,tz:-.05,sy:-.25,lift:[1,.03,.05],hold:{a:[-.2,1.22,.33],b:[.27,1.02,.16],d:[0,.3,1],g:.09,w:1}})},
   blade:{T:[5,6.5],look:t=>[.12,-.35],f:t=>{const u=sm(cl(t/.9))*(1-sm(cl((t-4.4)/.7)));return{tilt:.02,tz:.05,sy:-1.1,hx:.14*u,ty:-.1*u,lift:[0,.03,.05],hold:{a:[-.30,1.0,.05],b:[.24-.10*u,1.0+.28*u,.10+.20*u],d:[.04-.75*u,-.8+1.15*u,.6-.1*u+.12*sin(t*1.3)*u],g:.09,w:1}}}},
   spin:{T:[1.8,1.8],f:t=>{const u=cl((t-.5)/.60),k=sm(cl(t/.3))*(1-sm(cl((t-1.4)/.4)));return{tilt:.01,ty:-.08,sy:-1.1,hx:-.5*u*(1-u),hold:{a:[-.30,1.0,.05],b:[.27,1.06+.08*k-.09*sin(cl((t-.1)/.4)*PI)+.10*sin(u*PI)-.08*sin(cl((t-1.1)/.35)*PI),.24],d:[.1,-.8+1.6*k,.6],g:.09,w:1,fly:[1.76*u*(1-u),u]}}}},
   // the blade draws two circles beside her out of the wrist
   circle:{T:[2.4,2.4],look:t=>[.25,-.2],f:t=>{const u=cl((t-.45)/1.2),k=u*u*(3-2*u),o=sm(cl(t/.4))*(1-sm(cl((t-1.75)/.5)));return{tilt:.02,tz:.05,ty:.06*o,sy:-1.15,lift:[0,.03,.05],hold:{a:[-.31,.99,.05],b:[.27+.09*o,.98+.12*o+.03*sin(u*PI*4)*o,.10+.16*o],d:[.04,-.8+.95*o,.6+.4*o],g:.09,w:1,fly:[0,2*k,'x']}}}},
   salute:{T:[2.8,2.8],f:t=>{const u=sin(cl(t/2.8)*PI);return{tilt:-.03*u,hx:-.05,sy:-1.0,hold:{a:[-.29,1.02,.08],b:[.24-.14*u,1.0+.42*u,.12+.12*u],d:[0,-.8+1.75*u,.6-.55*u],g:.09,w:1}}}},
   tap:{T:[3,3],f:t=>{const k=max(0,sin(t*7));return{tilt:.05,sy:0,hold:{a:[-.18,1.2,.32],b:[.12-.08*k,1.2,.28+.04*k],d:[-.6,.5,.6],g:.09,w:1}}}}}};
 const sm=x=>x*x*(3-2*x);
 // the cry after a wave: the weapon goes up high, the head goes back; each in her own way, with a pump of the arm
 const CHEER={spear:t=>{const u=sin(min(1,t/.4)*PI/2),p=.05*sin(t*7)*u;return{tilt:-.08*u,hx:-.22*u,hold:{a:[-.2,1.42+.36*u+p,.14],b:[.18,1.55+.45*u+p,.1],d:[0,1,.15],w:1}}},
  axe:t=>{const u=sin(min(1,t/.45)*PI/2),p=.06*sin(t*6)*u;return{tilt:-.1*u,hx:-.25*u,hold:{a:[-.12,1.5+.38*u+p,.12],b:[.1,1.5+.38*u+p,.12],d:[1,.3,0],g:.32,w:1}}},
  shield:t=>{const u=sin(min(1,t/.4)*PI/2),p=.05*sin(t*7)*u;return{tilt:-.07*u,hx:-.2*u,hold:{a:[-.24,1.2+.25*u,.28],b:[.22,1.5+.45*u+p,.12],d:[0,1,.1],g:.09,w:1}}}};
 // the oath: down with the weapon set on the ground before her, the head bowed, a moment of stillness, up again, and a salute with what she carries
 const SWEAR={axe:{a:[-.05,.78,.36],b:[.06,.86,.36],d:[0,-1,.03],g:0},spear:{a:[-.12,.92,.2],b:[.24,.98,.16],d:[0,1,.02],g:undefined},shield:{a:[-.3,.72,.24],b:[.12,.72,.36],d:[0,-1,.06],g:.09}};
 function swear(m){const t=OATH-m.oath,k=sm(cl(t/.75))*(1-sm(cl((t-3.1)/.8))),u=sm(cl((t-3.7)/.45))*(1-sm(cl((t-4.75)/.4))),Q=SWEAR[m.merc],up=m.merc==='axe'?{hold:{a:[.05,1.3,.2],b:[.2,1.25,.17],d:[.02,.86,-.50]}}:CHEER[m.merc](.5),mixv=(a,b,q)=>a&&b?a.map((x,i)=>x+(b[i]-x)*q):a||b;
  return{w:1,kneel:.86*k,tilt:.16*k-.05*u,hx:.42*k-.1*u,tz:0,jaw:t>1.3&&t<2.7?.1+.1*abs(sin(t*9)):.02,hold:{a:mixv(Q.a,up.hold.a,u*(m.merc==='axe'?1:.7)),b:mixv(Q.b,up.hold.b,u*(m.merc==='axe'?1:.8)),d:mixv(Q.d,m.merc==='axe'?[-.6,.1,.6]:up.hold.d,u),g:m.merc==='axe'?.18*u:Q.g,w:1}}}
 function stance(m,dt){if(m.oath>0){m.sl=null;m.sn=null;return swear(m)}if(m.cheer>0){m.cheer-=dt;const c=CHEER[m.merc](2.4-m.cheer);c.w=1;{const t_=2.4-m.cheer;c.jaw=t_<1.3?.75*sin(cl(t_/1.3)*PI):.04}m.sl=null;return c}const L=STANCE[m.merc];if(!m.sn||(m.sT-=dt)<=0){const ks=Object.keys(L).filter(k=>k!==m.sn);const play=ks.filter(k=>L[k].T[1]<3.3),calm=ks.filter(k=>L[k].T[1]>=3.3),was=m.sn&&L[m.sn].T[1]<3.3,Q_=!was&&play.length&&random()<.55?play:calm.length?calm:ks,k=m.sn?Q_[(random()*Q_.length)|0]:Object.keys(L)[0],S_=L[k];m.sn=k;m.sT=was===undefined?S_.T[0]:(S_.T[0]+random()*(S_.T[1]-S_.T[0]))*(S_.T[1]<3.3?1:.72);m.st0=0}m.st0+=dt;const S_=L[m.sn];const c=S_.f(m.st0);c.w=1;if(S_.look){const q=S_.look(m.st0);m.sl=[m.x+sin(m.ry+q[0])*6,X.gy(m.x,m.z)+q[1]*6,m.z+cos(m.ry+q[0])*6]}else m.sl=null;return c}
 // she is at rest when nobody is near, she is not walking and not busy
 const atRest=m=>m.hp>0&&m.run<.12&&m.st!=='back'&&!(m.thr||m.stab||m.leap||m.draw||m.pick||m.spin||m.dodge||m.hit||m.hd&&m.hd.b)&&!foes().some(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<11);
 // the weapon where a stance puts it: in the hand, along d turned with her body, held g from its end; it turns there smoothly
 const qT=new THREE.Quaternion();
 // where the end of the haft would go into her in a wide swing, the haft slides through the fists (valmoves.js says how far)
 const slid=m=>m.o.b.wm&&m.o.b.wm.sl||0;
 // thrown up from the hand and caught again: how high, and how much of a full turn
 function aloft(m,W,a){const f=m.rest&&m.cp0&&m.cp0.hold&&m.cp0.hold.fly;if(!f||f[0]<=0&&!f[1])return;W.position.y+=f[0];if(f[1]){/* round her side (as it is thrown), before her like a wheel, or round its own haft */const n=sin(m.ry),c_=cos(m.ry);if(f[2]==='y')w.set(0,1,0).applyQuaternion(W.quaternion);else if(f[2]==='z')w.set(n,0,c_);else w.set(c_,0,-n);qA.setFromAxisAngle(w,f[1]*2*PI);const c=V(a.x,a.y+f[0],a.z);W.position.sub(c).applyQuaternion(qA).add(c);W.quaternion.premultiply(qA)}}
 // how far what she holds reaches behind the hand and ahead of it, how thick her clothes are there: the pose keeps it out of the body; and how the handle of the shield lies
 function reachOf(m,c){const h=c&&c.hold;if(!h)return c;const s_=m.hd&&m.hd.P?m.hd.P.s:.5,o={...h};if(m.merc==='spear'){if(m.arm==='axe')o.ext=[-HM.LEN*s_,HM.LEN*(1-s_)+.1,.012];else if(m.inHand){const g_=m.spg||0;o.ext=[-.88-g_,1.45-g_,.014]}}else if(m.merc==='axe'){const g=(m.rest||m.pw>.05)&&m.cp0&&m.cp0.hold?m.cp0.hold.g??.1:HM.LEN*s_;o.ext=[-.34-g,HM.LEN+.1-g,.016]}
  else{o.ext=[-.10,.66,.026];const y=(m.shy||0)+(m.wq?m.wq.x[0]:0)*.55;o.da=[cos(y),0,-sin(y)];if(m.sb>0&&o.a){const b=sin(cl(m.sb/.35)*PI);o.a=[o.a[0]+.06*b,o.a[1]+.04*b,o.a[2]+.30*b]}}{const S_=m.Sh||m.Bs;if(S_&&S_.visible&&m.hp>0&&m.dkOk){const s=m.o.g.scale.x,p=m.o.g.position,n=sin(m.ry),c_=cos(m.ry),x=S_.position.x-p.x,y=S_.position.y-p.y+(m.o.air||0),z=S_.position.z-p.z;w.set(0,0,1).applyQuaternion(S_.quaternion);o.dk=[(x*c_-z*n)/s,y/s,(x*n+z*c_)/s,w.x*c_-w.z*n,w.y,w.x*n+w.z*c_,.42*S_.scale.x/s+.01,.034]}m.dkOk=1}
  return{...c,hold:o}}
 function holdAt(W,a,d,g,m,sc,k){const c=cos(m.ry),n=sin(m.ry);w.set(d[0]*c+d[2]*n,d[1],-d[0]*n+d[2]*c).normalize();qT.setFromUnitVectors(V(0,1,0),w);W.quaternion.slerp(qT,k);w.set(0,1,0).applyQuaternion(W.quaternion);W.position.copy(a).addScaledVector(w,-g*sc)}
 // a pose does not jump from one shape to the next: every number of it is drawn towards the new value, fast in a blow, softer at rest
 const NUM=['tilt','ty','tz','tx','hx','y','step'];
 function ease(m,c,dt,k){const P=m.cs||(m.cs={}),a=min(1,dt*k),o={...c};for(const n of NUM){P[n]=(P[n]??0)+((c[n]||0)-(P[n]??0))*a;o[n]=P[n]}
  const L=c.lift||[0,0,0];P.lf=P.lf||[0,0,0];for(const i of[1,2])P.lf[i]+=(L[i]-P.lf[i])*a;o.lift=[L[0],P.lf[1],P.lf[2]];
  if(c.hold){const h={...c.hold};for(const n of['a','b','d']){const T=c.hold[n];if(!T){P[n]=null;continue}const q=P[n]||(P[n]=T.slice());for(let i=0;i<3;i++)q[i]+=(T[i]-q[i])*a;h[n]=q.slice()}P.hw=(P.hw??h.w??1)+((h.w??1)-(P.hw??1))*a;h.w=P.hw;o.hold=h}return o}
 // alive at rest: the breath lifts the chest, the weight drifts from foot to foot; in a turn the body leans into it
 const GUARD={axe:{f:1.5,a:.018,d:.04,t:.06,e:.03},shield:{f:2.3,a:.012,d:.05,t:.08,e:.018},spear:{f:2.7,a:.02,d:.03,t:.04,e:.022}};
 const sm3=x=>x*x*(3-2*x),lerp_=(a,b,k)=>a+(b-a)*k;
 function blendCp(c,p,k){if(!c||!p)return c;const o={...c};for(const n of NUM){if(typeof c[n]==='number'||typeof p[n]==='number')o[n]=(c[n]||0)+((p[n]||0)-(c[n]||0))*k}
  if(c.hold&&p.hold){const h={...c.hold};for(const n of['a','b','d']){const A=c.hold[n],B=p.hold[n];if(A&&B)h[n]=A.map((x,i)=>x+(B[i]-x)*k)}o.hold=h}return o}
 function life(m,c,dt){const t=performance.now()/1000+(m.off||0)*3.1,still=1-cl(m.run*4),busy=m.thr||m.stab||m.leap||m.draw||m.pick||m.hd&&m.hd.b;const dy=wrap(m.ry-(m.pry??m.ry))/max(dt,1e-3);m.pry=m.ry;m.yr=(m.yr||0)+(dy-(m.yr||0))*min(1,dt*6);
  if(!busy){c.tilt=(c.tilt||0)+.014*sin(t*1.55)*still;c.tz=(c.tz||0)+(.045*sin(t*.42)+.015*sin(t*1.1+2))*still;c.hx=(c.hx||0)+(.03*sin(t*.31+1)+.02*sin(t*.73))*still;c.ty=(c.ty||0)+.04*sin(t*.27+.5)*still}c.tz=(c.tz||0)-cl(m.yr*.035*m.run,-.12,.12);
  // between blows, a foe close: she does not stand stiff. Springy knees, the weight shifting, the blade never quite still, and after a few blows the breath comes hard
  // (each in her own way: Sigrun slow and heavy with the axe head drawing a small figure of eight, Hild short and tight behind the shield, Randi light on her toes)
  const b_=!!busy;if(b_&&!m.wb)m.fat=min(1,(m.fat||0)+.2);m.wb=b_;m.fat=max(0,(m.fat||0)-dt*.05);const F=m.fat;
  if(!busy&&!m.rest&&m.hp>0&&m.run<.3&&nearFoe(m,6.5)){const G_=GUARD[m.merc]||GUARD.axe,k=m.gk=min(1,(m.gk||0)+dt*3),w_=t*G_.f*PI*2;c.gd=1;
   c.y=(c.y||0)+(-G_.d+G_.a*sin(w_))*k;c.tz=(c.tz||0)+.05*sin(t*.7+m.off)*k;c.hx=(c.hx||0)+(.03*sin(t*1.3)-.04)*k;c.tilt=(c.tilt||0)+(G_.t+.025*F*sin(t*2.8))*k;c.jaw=max(c.jaw||0,(.06+.22*F*abs(sin(t*2.8)))*k);
   {const g_=t*(m.merc==='axe'?.62:m.merc==='shield'?.8:1.05)+m.off,f_=g_%1,i_=Math.floor(g_)&1,e_=f_<.3?sin(f_/.3*PI):0,si=i_?-1:1;m.gs=(m.gs||0)+(si-(m.gs||0))*min(1,dt*4.5);c.tz-=.055*m.gs*k;c.ty=(c.ty||0)+.07*m.gs*k;if(!c.lift&&e_>.01)c.lift=[i_,.035*e_*k,.03*e_*k]}
   if(c.hold&&c.hold.b){const h={...c.hold},m8=G_.e;h.b=[c.hold.b[0]+m8*sin(t*1.6)*k,c.hold.b[1]+m8*.8*sin(t*3.2)*k+G_.a*.5*sin(w_)*k,c.hold.b[2]+m8*.6*cos(t*1.6)*k];if(c.hold.d)h.d=[c.hold.d[0]+.06*sin(t*1.1)*k,c.hold.d[1],c.hold.d[2]];c.hold=h}}else m.gk=max(0,(m.gk||0)-dt*3);return c}
 // ---- the weight of the body, on top of every blow and throw. The pose says where the body is; five springs (the turn, the bend, the lean to the side,
 // the head, the height) say how heavy it is: they gather the other way before the blow, are thrown after it when it lands and swing out when it is over.
 // How much and which way is read once from the blow's own keys: the change of the body from 0.17 s before the hit to 0.12 s after it
 const WC=['ty','tilt','tz','hx','y'],WL=[.46,.32,.21,.2,.1],GATHER=[.3,.3,.36,.4,.4],THROWN=[.6,.58,.6,.42,.6],WT={},AXY=V(0,1,0),AXX=V(1,0,0),qA=new THREE.Quaternion(),qB=new THREE.Quaternion();
 const impulse=(key,h,T,f)=>{if(WT[key])return WT[key];const a=f(cl(h-.17/T)),b=f(cl(h+.12/T));const d=WC.map(n=>cl((b[n]||0)-(a[n]||0),-1.5,1.5));d[2]-=d[0]*.1;return WT[key]=d};
 // what she is doing now: which change of the body, and how many seconds are left to the hit (below 0) or gone since it
 function blowNow(m){if(m.hd&&m.hd.b){const n=m.hd.b.n,B=HM.BLOWS[n];return[impulse(n,B.hit,B.T,u=>HM.at(n,u)),(m.hd.b.u-B.hit)*B.T,/over$/.test(n)?1.15:1]}
  if(m.thr){const T=m.thr,lo=T.k==='low';return[impulse(lo?'tl':'th',.5,.9,u=>KF(lo?THROWL:THROW,u)),T.t-T.R,T.k==='jump'?1.25:1]}
  if(m.stab)return[impulse('st',.54,.5,u=>KF(STAB,u)),m.stab.t-.27,1];
  if(m.leap)return[[-.25,.7,.05,.25,-.12],m.leap.t-.6,1.1];return null}
 function weigh(m,c,dt){const Q=m.wq||(m.wq={x:[0,0,0,0,0],v:[0,0,0,0,0],k:0}),{x,v:s}=Q,N=blowNow(m),to=[0,0,0,0,0];Q.k*=Math.exp(-dt*13);
  if(N){const [D,y,f]=N,k=sm3(cl((y+.34)/.12))*(1-sm3(cl((y+.105)/.035)))*f,g=sm3(cl((y+.1)/.035))*(1-sm3(cl((y-.06)/.07)))*f;for(let j=0;j<5;j++)to[j]=D[j]*(THROWN[j]*g-GATHER[j]*k);to[4]-=.03*k;Q.k=max(Q.k,g,k*.4)}
  const n=Math.ceil(min(dt,.1)/.009),h=min(dt,.1)/n,heavy=m.merc==='axe'?.88:m.merc==='shield'?1:1.1;for(let i=0;i<n;i++)for(let j=0;j<5;j++){const w_=lerp_(j===4?10:7.2*heavy,23,Q.k),z=lerp_(j===4?.45:.24,.86,Q.k);s[j]+=((to[j]-x[j])*w_*w_-s[j]*2*z*w_)*h;x[j]=cl(x[j]+s[j]*h,-WL[j],WL[j])}
  // the thing in the hands is heavy too: it lags behind the turn and swings past it
  Q.a=cl(x[0]*.4-s[0]*.014,-.22,.22);Q.b=cl(x[1]*.3-s[1]*.011,-.15,.15);
  const o={...c};WC.forEach((n_,j)=>o[n_]=(c[n_]||0)+x[j]);
  // a blow is struck from a wide, sunk stance
  Q.w=(Q.w||0)+((N?1:0)-(Q.w||0))*min(1,dt*7);o.y-=.045*Q.w;if(o.step)o.step*=1+.3*Q.w;
  if(c.hold){const H=c.hold,ca=cos(Q.a),sa=sin(Q.a),cb=cos(Q.b),sb=sin(Q.b),R=q=>{const y=q[1]*cb-q[2]*sb,z=q[1]*sb+q[2]*cb;return[q[0]*ca+z*sa,y,-q[0]*sa+z*ca]},b=H.b||[.22,1.1,.12],mv=q=>[q[0]+x[0]*.16,q[1]+x[4]*.7-x[1]*.05,q[2]+x[1]*.22],h_={...H};
   if(H.b)h_.b=mv(b);if(H.d)h_.d=R(H.d);if(H.a){if(m.Sh||!H.b)h_.a=mv(H.a);else{const r=R(H.a.map((q,i)=>q-b[i]));h_.a=mv(r.map((q,i)=>q+b[i]))}}o.hold=h_}
  return o}
 // the same lag for the thing itself: turned about the palm that holds it
 function lag(W,a,m){const Q=m.wq;if(!Q||!W||abs(Q.a)+abs(Q.b)<.002)return;qA.setFromAxisAngle(AXX,Q.b);qB.setFromAxisAngle(AXY,m.ry);qA.premultiply(qB).multiply(qB.invert());qB.setFromAxisAngle(AXY,Q.a);qA.premultiply(qB);W.position.sub(a).applyQuaternion(qA).add(a);W.quaternion.premultiply(qA)}
 function pose(m,dt){const o=m.o,p=o.g.position;p.set(m.x,X.gy(m.x,m.z),m.z);o.g.rotation.y=m.ry;const y0_=p.y;
  if(m.merc==='axe'&&m.hd.b&&m.hd.b.n==='gover'&&m.hit&&m.hit.fin){const u=m.hd.b.u;if(u>.3&&u<.58)p.y+=.36*sin((u-.3)/.28*PI)}
  if(m.thr&&m.thr.k==='jump'){const T=m.thr,a=T.R*.55,b=T.R+.18;if(T.t>a&&T.t<b)p.y+=.42*sin((T.t-a)/(b-a)*PI)}
  if(m.leap){const t=m.leap.t;if(t>.18&&t<.62)p.y+=.55*sin((t-.18)/.44*PI)}
  if(m.dodge){const u=cl(m.dodge.t/.4);p.y+=(m.dodge.s?.1:.2)*sin(u*PI)}o.air=p.y-y0_;
  m.rest=m.oath>0||atRest(m)||m.cheer>0&&m.hp>0&&!(m.thr||m.stab||m.leap||m.hd&&m.hd.b);
  if(m.merc==='spear'&&m.arm!=='axe'){const c=randi(m,dt);m.cp0=c;o.cp=ease(m,life(m,c,dt),dt,m.thr||m.stab||m.leap||m.dodge?18:m.rest?5:9)}
  else if(m.merc==='shield'&&(m.march=!m.rest&&m.hp>0&&!m.hd.b&&!(m.sb>0)&&m.st!=='back'&&m.run>.08&&!nearFoe(m,7))){const r=sm3(cl((m.run-.5)/.35)),c={w:1,tilt:.02,sy:-1.2+.3*r,hold:{a:[-.31+.03*r,.99+.10*r,.05+.10*r],b:[.27+.01*r,.99+.05*r,.09-.05*r],d:[.05,-.62+.35*r,.78-1.6*r],g:.09,w:1}};m.cp0=c;o.cp=ease(m,life(m,c,dt),dt,7);m.hd.r=0;m.sn=null}
  else if(m.rest&&m.merc!=='spear'){const c=stance(m,dt);m.cp0=c;o.cp=ease(m,life(m,c,dt),dt,5);m.hd.r=0}
  else{m.sn=null;m.cp0=null;m.hs=max(0,(m.hs||0)-dt);const c=HM.hold(m.hd,m.hs>0?dt*.08:dt,{ready:m.run<.4,sp:m.run*3.6,ph:o.b.ph});if(m.hd.b){const B_=HM.BLOWS[m.hd.b.n],u=m.hd.b.u,h=B_.hit,fin=m.hit&&m.hit.fin||/over$/.test(m.hd.b.n);c.jaw=u<h-.1?.01:u<h+.2?(fin?.95:.42)*sin(cl((u-h+.1)/.3)*PI):.08}if(m.merc==='shield'&&c.hold){if(m.hd.b){/* she opens: the shield goes aside while the blade passes */const u=m.hd.b.u,h=HM.BLOWS[m.hd.b.n].hit,o_=sm3(cl(u/.18))*(1-sm3(cl((u-h-.22)/.3))),A=c.sa||[-.3,1.16,.3];c.hold.a=[lerp_(A[0]-.08,-.43,o_),lerp_(A[1],1.10,o_),lerp_(A[2],.10,o_)];c.sy=-.75*o_}else{c.hold.a=m.run>.5?[-.26,1.3,.36]:[-.33,1.16,.3];{const r_=sm3(cl((m.run-.3)/.4));c.hold.b=[.27+.04*r_,1.10-.05*r_,.20-.12*r_];c.hold.d=[-.12+.12*r_,.62-.35*r_,.76]}c.sy=0}m.sy_=c.sy;if(m.blk>0){m.blk-=dt;const u=1-m.blk/.34,e=sin(cl(u)*PI)*(1-.5*u),a=c.hold.a;c.hold.a=[a[0]+.03*e,a[1]+.06*e,a[2]-.16*e];c.tilt=(c.tilt||0)-.14*e;c.y=(c.y||0)-.06*e;c.step=(c.step||0)-.35*e;c.hx=(c.hx||0)+.12*e}}if(m.merc==='axe'&&m.st==='back'&&c.hold)c.hold.a=[-.2,1.25,.32];if(m.merc==='axe'&&m.pry_>0&&c.hold){m.pry_-=dt;const u=1-m.pry_/.34,e=sin(cl(u/.35)*PI/2)*(1-sm3(cl((u-.6)/.4)));c.hold={a:[-.26,1.32+.04*e,.36-.06*e],b:[.24,1.36+.04*e,.34-.06*e],d:[1,.08,0],w:1,g:.42};c.tilt=lerp_(c.tilt||0,-.1,e);c.y=(c.y||0)-.06*e;c.step=lerp_(c.step||0,-.3,e);c.ty=lerp_(c.ty||0,.1,e);m.cp0=c;m.pw=e}else m.pw=0;if(c.hold&&c.hold.a){const P=m.cs||(m.cs={}),q=P.sa||(P.sa=c.hold.a.slice()),k=min(1,dt*8);for(let i=0;i<3;i++)q[i]+=(c.hold.a[i]-q[i])*k;c.hold={...c.hold,a:q.slice()}}o.cp=life(m,c,dt)}
  // when what drives the pose changes (rest, fight, the spear's own moves) the body does not jump to the new pose: for a quarter of a second it goes over from the old one
  {const br=m.merc==='spear'&&m.arm!=='axe'?'r':(m.rest||m.march)&&m.merc!=='spear'?'s':'h';if(m.br&&br!==m.br&&m.lc){m.pc=m.lc;m.bx=1;if(br==='s'||br==='r')m.cs=null}m.br=br;if(m.bx>0&&m.pc){m.bx=max(0,m.bx-dt*4);o.cp=blendCp(o.cp,m.pc,m.bx*m.bx*(3-2*m.bx))}m.lc=o.cp}
  if(o.cp)o.cp=weigh(m,o.cp,dt);
  o.cp=reachOf(m,o.cp);
  // badly hurt she shows it: a limp on the wounded side, the trunk bent a little over the wound, the head lower, a free hand held to the side
  {const hu=cl((.42-m.hp/m.max)/.3);m.hu=(m.hu||0)+(hu-(m.hu||0))*min(1,dt*2);if(m.hu>.02&&o.cp){const h_={...o.cp,hurt:m.hu,ws:m.off>0?1:-1};if(o.cp.hold&&!o.cp.hold.a&&!(m.thr||m.stab||m.leap)){h_.hold={...o.cp.hold,a:[-.13,1.04,.13]}}o.cp=h_}}
  // the brows: knitted hard while she gathers a blow or a throw, half knitted with a foe near, smooth at rest
  if(o.cp){const kn=m.hd&&m.hd.b||m.thr||m.stab||m.leap?1:m.rest?0:nearFoe(m,7)?.5:.1;if(o.cp.knit!==kn)o.cp={...o.cp,knit:kn}}
  if(m.ld>0&&o.cp){m.ld-=dt;const u=1-m.ld/.34,e=sin(cl(u)*PI)*(1-.35*u);o.cp={...o.cp,y:(o.cp.y||0)-.16*e,tilt:(o.cp.tilt||0)+.14*e,hx:(o.cp.hx||0)+.1*e}}
  // a blow that lands on her shakes her body; she turns her head to the foe she watches
  o.hit=max(0,(o.hit||0)-dt);if(m.lh!==undefined&&m.hp<m.lh-.5&&m.hp>0){o.hit=.14;let b=null,bz=null,bd=3.2;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q;bz=z}}
   // sometimes the blow does not land: Sigrun catches it on the haft of her axe, Randi slips aside from it
   const lost_=m.lh-m.hp,free=!(m.hd&&m.hd.b)&&!(m.thr||m.stab||m.leap||m.spin||m.dodge);
   if(free&&m.merc==='axe'&&random()<.25){m.hp+=lost_*.65;m.pry_=.34;o.hz={p:1,s:1,f:.4};const a=palmAt(o,BONE.HAR,V()).add(V(sin(m.ry)*.25,.15,cos(m.ry)*.25));spark(a,0xfff0c0,7);X.sfx('sword',.2,1.4,.1);m.lh=m.hp;b=null}
   else if(free&&m.merc==='spear'&&b&&random()<.22){m.hp+=lost_;const sd=random()<.5?1:-1;m.dodge={t:0,dx:cos(m.ry)*sd*.42,dz:-sin(m.ry)*sd*.42,s:sd};o.hit=0;X.sfx('swish',.15,1.4,.1);m.lh=m.hp;b=null}
   // where it lands depends on who strikes: the low beasts go for the legs and the belly, the big ones strike from above at the head and the shoulders
   if(m.lh!==m.hp){const n=bz&&bz.b&&bz.b.k?bz.b.k.n:'',low=/hound|blob|stump|spit/.test(n),big=/brute|giant|troll|boss|chief|ram|queen/.test(n),W=low?[0,.15,.25,.0,.6]:big?[.3,.38,.1,.22,0]:[.17,.32,.2,.18,.13];let r=random(),p_=0;while(p_<4&&(r-=W[p_])>0)p_++;
    const lx=b?(b.x-m.x)*cos(m.ry)-(b.z-m.z)*sin(m.ry):random()-.5;o.hz={p:p_,s:lx>0?1:-1,f:min(1.6,.7+(m.lh-m.hp)/(m.max*.12))}}
   if(b&&!(m.thr||m.leap||m.spin)){const a=atan2(b.x-m.x,b.z-m.z);if(abs(wrap(a-m.ry))>1.3)m.rv=(m.rv||0)+wrap(a-m.ry)*7}}m.lh=m.hp;
  {let b=null,bd=14;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q}}const L=m.lk||(m.lk=[m.x+sin(m.ry)*5,p.y,m.z+cos(m.ry)*5]),T=b?[b.x,b.y,b.z]:m.sl&&m.rest?m.sl:[m.x+sin(m.ry)*5,p.y,m.z+cos(m.ry)*5];if((m.glT=(m.glT||0)-dt)<=0){const r=b?.35:1.6;m.glT=b?.5+random()*1.1:1.2+random()*2.6;m.gl=[(random()-.5)*r*2,(random()-.5)*(b?.6:.8),(random()-.5)*r*2]}const G=m.gl||[0,0,0],k=min(1,dt*(b?7:4));for(let i=0;i<3;i++)L[i]+=(T[i]+G[i]-L[i])*k}
  // the wear of battle: it comes with the wounds and goes slowly once they heal; the body's shader reads it from the tint
  m.wear=max((m.wear||0)-dt*.025,1-m.hp/m.max);if(o.own&&o.own[1]){const w_=cl(m.wear*1.15);o.own[1].color.setRGB(1,1-.04*w_,1-.25*w_)}
  m.ad=(m.ad||0)+dt;const far=hypot(cam.position.x-m.x,cam.position.z-m.z)>26;if(!far||(m.af=!m.af)){foeAnim(o,m.ad,{at:m.lk});m.ad=0}
  m.dt=dt;if(m.merc==='spear')randiGear(m,o,p);
  else if((m.rest||m.march||m.pw>.05)&&m.cp0&&m.cp0.hold){const a=gripAt(o,BONE.HAR,v),h=m.cp0.hold,sc=o.g.scale.x;m.wg=(m.wg??(h.g??.1))+((h.g??.1)-(m.wg??(h.g??.1)))*min(1,dt*6);holdAt(m.W,a,h.d,m.wg,m,sc,min(1,dt*6));inFist(o,BONE.HAR,m.W,(m.wg-slid(m))*sc);aloft(m,m.W,a);m.wr=1}
  else{const a=gripAt(o,BONE.HAR,v),sc=o.g.scale.x,q_=m.wr?m.W.quaternion.clone():null,g=m.merc==='shield'?.09:HM.LEN*(m.hd.P?m.hd.P.s:.5);HM.place(m.W,m.hd,p,m.ry,sc,a);if(q_){const t_=m.W.quaternion.clone();m.W.quaternion.copy(q_).slerp(t_,min(1,dt*8));if(q_.angleTo(t_)<.05)m.wr=0}m.wg=(m.wg??g)+(g-(m.wg??g))*(m.wr?min(1,dt*10):1);inFist(o,BONE.HAR,m.W,(m.wg-slid(m))*sc)}
  if(m.Bs){const want=m.st==='back'&&m.hp>0?1:0;m.bsb=(m.bsb||0)+(want-(m.bsb||0))*min(1,dt*5);const k=m.bsb*m.bsb*(3-2*m.bsb);const A_=gripAt(o,BONE.HAL,V()).add(V(sin(m.ry)*.06,0,cos(m.ry)*.06)),c=boneAt(o,BONE.CHE,V()).add(boneDir(o,BONE.CHE,.0,-.235,-.262,V()).multiplyScalar(o.g.scale.x)),n=boneDir(o,BONE.CHE,0,.10,-1,V());m.Bs.position.lerpVectors(c,A_,k);m.Bs.lookAt(m.Bs.position.clone().add(n));const qa=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,m.ry,0));m.Bs.quaternion.slerp(qa,k);m.Bs.visible=m.hp>0||m.fall<.2}
  if(m.Sh){const a=gripAt(o,BONE.HAL,w),b=(m.sb=max(0,(m.sb||0)-dt))>0?sin(m.sb/.35*PI):0;// it hangs on her forearm: before her in a fight, at her side when she walks; it turns with her trunk and swings with the step
   const sy=(m.rest||m.march)&&m.cp0?m.cp0.sy||0:m.sy_||0;m.shy=(m.shy||0)+(sy-(m.shy||0))*min(1,dt*(sy?4.5:9));const q_=o.b.sway||[0,0,0,0],W_=m.wq?m.wq.x:[0,0],yw=m.ry+m.shy+W_[0]*.55,sd=cl(-m.shy),of=.055*o.g.scale.x;
   m.Sh.position.copy(a);m.Sh.position.x+=sin(yw)*of;m.Sh.position.z+=cos(yw)*of;m.shr=m.shr||{a:0,v:0,b:0,w:0};{const h=min(dt,.03),ph=(o.b.ph||0)*2*PI,tp=.05*sin(ph)*sd*cl(m.run*3)-W_[1]*.35-.35*b,tr=.05*sin(ph*2)*cl(m.run*3)+q_[1]*.12;m.shr.v+=((tp-m.shr.a)*120-m.shr.v*13)*h;m.shr.a+=m.shr.v*h;m.shr.w+=((tr-m.shr.b)*110-m.shr.w*11)*h;m.shr.b+=m.shr.w*h}
   m.Sh.rotation.order='YXZ';m.Sh.rotation.set(m.shr.a+.08*sd,yw,m.shr.b)}}
 // she falls at length and does not roll up into a ball: the knees and the hips keep some of their opening
 const loose=m=>{const r=m.o.b.rag;if(r&&r.P)r.F=[[9,11,.88],[12,14,.80],[3,5,.50],[6,8,.46],[2,0,.62],[1,10,.86],[1,13,.74]]};
 // what falls out of the hands: it drops, touches the ground with its edge, tips over and lies flat, with a small ring at the end
 const cast=(m,W,flat,x,z)=>{(m.drops=m.drops||[]).push({W,flat,x,z,v:.6,w:0,a:0,q:W.quaternion.clone(),t:0})};
 function drops(m,dt){for(const D of m.drops){if(D.done)continue;const p=D.W.position,g=X.gy(p.x,p.z);D.t+=dt;const R_=.4*D.flat,e=cos(D.a),h=max(.05,R_*abs(e));D.v-=9.8*dt;p.y+=D.v*dt;p.x+=D.x*dt;p.z+=D.z*dt;if(p.y<g+h){p.y=g+h;if(D.v<-1.2)X.sfx('hit',.12,2,.1);D.v=D.v<-1?-D.v*.18:0;D.on=1;D.x*=.6;D.z*=.6}if(D.on){D.w+=(9+22*sin(min(PI/2,D.a)))*dt;D.a+=D.w*dt;if(D.a>=PI/2){D.a=PI/2;if(D.w>1.6){D.w=-D.w*.28;X.sfx('hit',.1,2.4,.1);puffAt(p.x,p.z,2,.6)}else{D.done=1;p.y=g+.05}}}
   w.set(1,0,0).applyQuaternion(D.q);w.y=0;w.normalize();qA.setFromAxisAngle(w,-D.a);D.W.quaternion.copy(D.q).premultiply(qA)}}
 const VOX=X.line?makeMercVoice({line:X.line,ear:X.ear,gates:X.gates}):null;
 function step(dt){if(VOX)VOX.step(dt,troops,foes(),X.S,X.hero&&X.free()?X.hero.position:null);heroStep(dt);flyStep(dt);ribStep(dt);dustStep(dt);if(fT>0){fT-=dt;flare.intensity*=Math.exp(-dt*9);if(fT<=0)flare.intensity=0}const act=!!X.S.active;if(was&&!act)for(const m of troops)if(m.merc&&m.hp>0)m.cheer=2.4;was=act;for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;
   if(m.hp<=0){m.fall+=dt;if(!m.dead_){m.dead_=1;const H_=m.merc==='spear'?(m.arm==='axe'?m.Ax:m.inHand?m.Sp:null):m.W;if(m.W)m.W.visible=m.merc!=='spear';if(m.merc==='spear'){m.Sp.visible=m.Ax.visible=false;m.Bk.forEach(J=>J.visible=false)}if(H_){H_.visible=true;m.dropW={W:H_,v:0,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2,m.ry+(random()-.5)*1.2,0)),dx:sin(m.ry+PI/2)*(random()<.5?.4:-.4),dz:cos(m.ry+PI/2)*(random()<.5?.4:-.4)}}if(m.hd)m.hd.b=null;{if(m.Sh)cast(m,m.Sh,1,sin(m.ry)*.4-cos(m.ry)*.3,cos(m.ry)*.4+sin(m.ry)*.3);if(m.Bs){m.Bs.visible=true;cast(m,m.Bs,.8,-sin(m.ry)*.9,-cos(m.ry)*.9)}}{let b=null,bd=6;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q}}const a=b?atan2(m.x-b.x,m.z-b.z):m.ry+PI,sp=1.6+random()*1.2,big=m.lh!==undefined&&m.lh>m.max*.3||random()<.25;if(big){m.o.b.face=[.85,.4,0];try{fall(m.o,sin(a)*sp,1+random()*.8,cos(a)*sp);m.rag=1;loose(m)}catch(e){m.rag=0}}else m.dk={t:0,a,sp:sp*.35,T:.75+random()*.3,s:random()<.5?1:-1,w:random()<.5?1:0}}}
     if(m.dropW){const D=m.dropW,W_=D.W,g_=X.gy(W_.position.x,W_.position.z)+.04;if(W_.position.y>g_){D.v+=9.8*dt;W_.position.y=max(g_,W_.position.y-D.v*dt);W_.position.x+=D.dx*dt;W_.position.z+=D.dz*dt;W_.quaternion.slerp(D.q,min(1,dt*5))}else if(!D.hit){D.hit=1;W_.quaternion.copy(D.q);X.sfx('hit',.2,1.8,.1);puffAt(W_.position.x,W_.position.z,2,.6)}}if(m.rag)lie(m.o,dt);else if(m.dk){const D=m.dk;D.t+=dt;const u=cl(D.t/D.T),e=u*u*(3-2*u),sh=sin(cl(u/.25)*PI),kn=cl((u-.18)/.82),k=kn*kn*(3-2*kn),i=D.w;const ax=[-.25,-.25],el=[-.35,-.35],az=[-.18,.18];ax[i]=-.85*e;el[i]=-1.7*e;az[i]=(i?1:-1)*-.25*e;ax[1-i]=-.1+.25*k;az[1-i]=(i?-1:1)*(.2+.35*k);m.o.cp={w:1,lids:.3+.4*k,kneel:.82*k,tilt:-.18*sh+.55*k,hx:-.25*sh+.65*k,tz:D.s*(.08*sh+.22*k),ty:D.s*.2*e,jaw:.45*sh+.25*k,ax,ay:[0,0],az,el};foeAnim(m.o,dt,{});if(D.t>=D.T){m.dk=null;m.o.b.face=[.85,0,0];try{fall(m.o,sin(D.a)*D.sp+cos(D.a)*D.s*.4,.25,cos(D.a)*D.sp-sin(D.a)*D.s*.4);m.rag=1;loose(m)}catch(e){m.rag=0}}}else{slump(m.o,m.fall);foeAnim(m.o,dt,{})}{const p=m.o.g.position,far=hypot(cam.position.x-p.x,cam.position.z-p.z);if(m.hair)m.hair.step(dt,m.o.b,far);if(m.gear)m.gear.step(dt,far)}if(m.drops)drops(m,dt);if(m.fall>7){if(m.hair)m.hair.gone();if(m.gear)m.gear.gone();scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Bs)scene.remove(m.Bs);if(m.Sp)scene.remove(m.Sp,m.Ax,...m.Bk);if(m.Sh)scene.remove(m.Sh);for(const R of[m.rib,m.frib])if(R){scene.remove(R.o);ribs.splice(ribs.indexOf(R),1)}troops.splice(i,1)}continue}
   if(!X.S.active)m.hp=min(m.max,m.hp+m.max*.05*dt);
   if(m.oath>0){m.oath-=dt;if(X.S.active&&m.oath>.9&&nearFoe(m,9))m.oath=min(m.oath,1.2);m.run+=(0-m.run)*min(1,dt*8);m.spd=0;pose(m,dt);strands(m,dt);edge(m);continue}
   m.gw=0;if(m.merc==='axe')axe(m,dt);else if(m.merc==='shield')shield(m,dt);else spear(m,dt);
   // two of them do not walk in one another: near a friend she gives way a little to the side
   for(const q of troops)if(q!==m&&q.merc&&q.hp>0&&!(q.oath>0)){const dx=m.x-q.x,dz=m.z-q.z,d=hypot(dx,dz);if(d<.95){const e=(.95-d)*min(1,dt*3.2),g=d<.02?(m.off||0)+troops.indexOf(m):atan2(dx,dz);m.x+=sin(g)*e;m.z+=cos(g)*e}}
   // she cannot stop dead: what is left of her speed carries her on for a step
   if(!m.gw&&m.gl>.05&&!m.dodge){m.gl*=Math.exp(-dt*9);m.x+=sin(m.wh)*m.gl*dt;m.z+=cos(m.wh)*m.gl*dt;if(X.push)X.push(m)}
   pose(m,dt);strands(m,dt);edge(m);feet(m,dt)}}
 function clear(){follow=false;for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;if(m.hair)m.hair.gone();if(m.gear)m.gear.gone();scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Bs)scene.remove(m.Bs);if(m.Sp)scene.remove(m.Sp,m.Ax,...m.Bk);if(m.Sh)scene.remove(m.Sh);troops.splice(i,1)}for(const q of fly)scene.remove(q.J);fly=[];for(const R of ribs){scene.remove(R.o);R.o.geometry.dispose()}ribs.length=0;for(const d of dust)scene.remove(d.s);dust.length=0;for(const L of lost)scene.remove(L.mesh);lost=[]}
 const strands=(m,dt,FAR=0)=>{const o=m.o;if(!o.b.M||!o.b.k.ready)return;if(m.hair===undefined)m.hair=mercHair(scene,o,!!(X.low&&X.low()));const f0=hypot(cam.position.x-m.x,cam.position.y-m.o.g.position.y-1,cam.position.z-m.z),far=FAR?FAR:f0>3.5&&!X.cam&&lazy()?f0*2.2:f0;/* when the frames are late, only the nearest one has all her hair and seams */if(m.hair)m.hair.step(dt,o.b,far);if(m.gear===undefined)m.gear=mercGear(scene,o,!!(X.low&&X.low()));if(m.gear)m.gear.step(dt,m.glim&&m.D>m.glim?999:far)};
 // ---- puppets: women of another game («Два королевства», realms.js). There the rules say where each of them stands, whom she looks at and when she strikes; from here she has her body,
 // her weapon, her hair and clothes and the way she moves. o: her body, sh: the colour of her king on the shield
 const copy=g=>{const q=g.clone();q.visible=true;return q},KEPT={};/* the shapes are made once, the others are copies of them */const made=(k,f)=>{const q=copy(KEPT[k]||(KEPT[k]=f()));q.sort_=k;return q};
 function puppet(k,o,x,z,ry,sh){const m={merc:k,pup:1,o,x,z,ry,side:0,off:rnd(-2,2),oath:0,nth:floor_(random()*6),slow:0,hp:1,max:1,cd:1,t:0,run:0,aim:0,fall:0,st:'go',hd:HM.makeHammer(),tt:0,bash:9,ki:floor_(random()*3),hu:0};o.cp=null;LIGHT=!!(X.low&&X.low());
  if(k==='axe')m.W=made('axe',greatAxeMesh);else if(k==='shield'){m.W=made('broad',broadMesh);m.Sh=made('sh'+sh,()=>pack(shieldMesh(sh)))}else if(k==='spear'){m.Sp=made('spear',spearMesh);m.Ax=made('ax',()=>pack(axeMesh()));m.Bk=[made('spear',spearMesh),made('spear',spearMesh)];m.W=m.Sp;m.inHand=true;m.back=2;m.arm='spear'}
  m.all=[m.W,m.Sh,m.Ax,...(m.Bk||[])].filter(Boolean);for(const w of m.all)scene.add(w);PUPS.add(m);return m}
 // w: {x,z,ry,v: her speed, hp: 0..1, foe: [x,y,z] or nothing, hit: she strikes now, near: face to face}, D: how far from the eye
 function puppetStep(m,dt,w_,D){const o=m.o;m.vis_=o.g.visible;m.x=w_.x;m.z=w_.z;m.ry=w_.ry;m.spd=w_.v;m.run+=(min(1,w_.v/3.6)-m.run)*min(1,dt*8);m.hp=w_.hp;m.off=m.off||.1;
  if(w_.hit){if(m.merc==='spear'){if(w_.near&&!m.thr)m.stab={t:0};else{m.draw=m.stab=null;m.inHand=true;m.thr={t:0,f:{dead:1,g:o.g},k:(m.tk=(m.tk||0)+1)%3===1?'low':'over',R:m.tk%3===1?.4:.5}}}else HM.strike(m.hd,m.merc==='axe'?['gside','gback','grise'][m.ki=(m.ki+1)%3]:['scut','sback','sthrust'][m.ki=(m.ki+1)%3])}
  if(m.thr){const T=m.thr;T.t+=dt;if(T.t>=T.R)m.inHand=false;if(T.t>T.R+.33){m.thr=null;m.draw={t:0}}}else if(m.stab&&(m.stab.t+=dt)>.5)m.stab=null;else if(m.draw){m.draw.t+=dt;if(m.draw.t>.26)m.inHand=true;if(m.draw.t>.5)m.draw=null}
  const lo=!!(X.low&&X.low());m.glim=lo?16:75;const S_=lo?60:100,nr=lo?6:PUPS.size>6?8:13,see=D<S_;m.D=D;m.lod=see&&D>nr;/* near by every weapon has its own stuffs, from some steps on all of one sort are drawn at once (puppetFar) */const show=()=>{for(const q of m.all)q.visible=D<=nr};show();/* far away she moves by every second or third picture */m.lt=(m.lt||0)+dt;if(D>(lo?8:20)&&!w_.hit&&(m.sk=((m.sk||0)+1)%(D>(lo?60:90)?4:D>(lo?34:55)?3:2))){o.g.position.set(m.x,X.gy(m.x,m.z),m.z);o.g.rotation.y=m.ry;return}dt=min(.1,m.lt);m.lt=0;
  pf=w_.foe?[{g:{position:PV_.set(...w_.foe)},type:'run',dead:0}]:NONE;try{pose(m,dt);m.lh=m.hp;if(!(D<=nr))show();/* the nearest few have all their hair and furs, the others the simple cut of both: nobody goes about without her clothes. Very far away they are only dark like leather */const fine=w_.fine?D<w_.fine:false;strands(m,dt,fine?0:farK(D,lo?24:75));if(m.hair&&D>(lo?8:16))m.hair.o.visible=false;if(D>m.glim){const t=o.b.tint;t[0]*=.55;t[1]*=.42;t[2]*=.36}if(D<30)edge(m)}finally{pf=null}}
 const NONE=[],PV_=V(),floor_=Math.floor,farK=(D,lim)=>D>lim?999:min(59,max(X.low&&X.low()?46:13,D*(PUPS.size>6?2.6:1.6)));
 // she is dead: what she held lies beside her; at last she is taken away
 function puppetDead(m,dt,D){if(!m.dead_){m.dead_=1;m.all.forEach((q,i)=>{q.visible=i<2&&D<75;const a=m.ry+1.3+i*2.1;q.position.set(m.x+sin(a)*.6,X.gy(m.x,m.z)+.05,m.z+cos(a)*.6);q.quaternion.setFromEuler(new THREE.Euler(PI/2,a,0,'YXZ'));if(q===m.Sh)q.quaternion.setFromEuler(new THREE.Euler(-PI/2,0,a))})}strands(m,dt,D<10?0:farK(D,110));if(m.hair&&D>16)m.hair.o.visible=false}
 function puppetGone(m){PUPS.delete(m);if(m.hair)m.hair.gone();if(m.gear)m.gear.gone();for(const q of m.all)scene.remove(q);if(m.rib){scene.remove(m.rib.o);m.rib.o.geometry.dispose();const i=ribs.indexOf(m.rib);if(i>=0)ribs.splice(i,1)}}
 /* one who only pushes: clothes and hair without a weapon */const dress=(o,dt,D)=>{const m=o.dr||(o.dr={merc:o.b.k.n==='m_axe'?'axe':'spear',o,all:[]});m.x=o.g.position.x;m.z=o.g.position.z;strands(m,dt,farK(D,90));if(m.hair&&D>16)m.hair.o.visible=false};
 // the weapons that are not near: for each sort one mesh in plain colours, many times
 const FAR={},PUPS=new Set(),O3=new THREE.Object3D();function plainOf(g){const P=[],N=[],C_=[],p=V(),n=V(),mi=new THREE.Matrix4(),nm=new THREE.Matrix3();g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();g.traverse(q=>{if(!q.isMesh)return;const a=q.geometry,at=a.attributes,ix=a.index,c=(Array.isArray(q.material)?q.material[0]:q.material).color||new THREE.Color(1,1,1),K=at.color,mp=(Array.isArray(q.material)?q.material[0]:q.material).map?.5:1;mi.multiplyMatrices(inv,q.matrixWorld);nm.getNormalMatrix(mi);const L=ix?ix.count:at.position.count;for(let i=0;i<L;i++){const j=ix?ix.getX(i):i;p.fromBufferAttribute(at.position,j).applyMatrix4(mi);n.fromBufferAttribute(at.normal,j).applyMatrix3(nm).normalize();P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C_.push(c.r*mp*(K?K.getX(j):1),c.g*mp*(K?K.getY(j):1),c.b*mp*(K?K.getZ(j):1))}});const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));return o}
 let farM=null;function puppetFar(){for(const k in FAR)FAR[k].n=0;for(const m of PUPS){if(!m.lod||m.dead_||!m.vis_)continue;for(const q of m.all){const k=q.sort_;if(m.D>34&&(q===m.Ax||m.Bk&&m.Bk.includes(q)))continue;let f=FAR[k];if(!f){const g=plainOf(q);farM=farM||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.25,side:2,envMapIntensity:.7});f=FAR[k]={o:new THREE.InstancedMesh(g,farM,140),n:0};f.o.frustumCulled=false;scene.add(f.o)}if(f.n>=140)continue;q.updateMatrix();f.o.setMatrixAt(f.n++,q.matrix)}}for(const k in FAR){const f=FAR[k];f.o.count=f.n;f.o.visible=f.n>0;f.o.instanceMatrix.needsUpdate=true;if(!f.o.parent)scene.add(f.o)}}
 const PUP={dress,make:puppet,step:puppetStep,dead:puppetDead,gone:puppetGone,tick(dt){puppetFar();ribStep(dt);if(fT>0){fT-=dt;flare.intensity*=Math.exp(-dt*9);if(fT<=0)flare.intensity=0}}};
 const bodies=()=>{const L=[];for(const m of troops)if(m.merc)L.push(m.o);return L};
 return{PUP,hire,step,clear,cost,count,bodies,stances:k=>Object.keys(STANCE[k]),short:(k,n)=>STANCE[k][n].T[0]<3.2,get follow(){return follow},call(on=!follow){follow=!!on&&count()>0;if(X.hero){fy=X.hero.rotation.y;at_.x=hx0=X.hero.position.x;at_.z=hz0=X.hero.position.z}for(const m of troops)if(m.merc){m.slow=0;m.off_=0}if(VOX)VOX.order(troops,follow);return follow},any:()=>troops.some(m=>m.merc),max:MAXM}}
