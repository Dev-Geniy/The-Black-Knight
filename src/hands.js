// ===== bare hands: the king without his sword. Blows that never come twice in a row, a hold by the throat, what he tears and what he drinks.
// Every pose is told in places round the king: x to his left, y up, z ahead, his height is 2. kinganim.js puts the arms and legs there.
import * as THREE from 'three';
import {boneAt,BONE} from './foes.js';
import {makeGore} from './gore.js';
const {sin,cos,PI,random,hypot,min,max,atan2,abs,sign,exp}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a)),pick=l=>l[Math.floor(random()*l.length)];
// ---- a pose as one row of numbers. R L: the fists, Rd Ld: where the thumbs point, Rp Lp: where the elbows look, bo: turn, lean, tilt, crouch,
// lun: how wide the step is, hn ht: nod and turn of the head, spin: the whole king turns, kick: [how much, x, y, z] of a foot, rw lw: how much the hands obey, fR fL: 1 a fist, .3 an open claw
const BASE={R:[-.2,1.44,.42],L:[.18,1.5,.54],Rd:[.45,.85,-.1],Ld:[-.45,.85,-.1],Rp:[-.75,-.75,-.2],Lp:[.75,-.75,-.2],bo:[-.3,.1,0,.05],kick:[0,0,.1,.2],up:0,lun:.45,hn:0,ht:0,spin:0,rw:1,lw:1,fR:1,fL:1};
const KEYS=Object.keys(BASE),OFF={};let SZ=0;for(const k of KEYS){OFF[k]=SZ;SZ+=Array.isArray(BASE[k])?BASE[k].length:1}
const row=o=>{const r=new Array(SZ);for(const k of KEYS){const v=o[k]??BASE[k],i=OFF[k];if(Array.isArray(v))for(let j=0;j<v.length;j++)r[i+j]=v[j];else r[i]=v}return r};
const unrow=(r,o)=>{for(const k of KEYS){const i=OFF[k];if(Array.isArray(BASE[k])){const a=o[k]||(o[k]=[]);for(let j=0;j<BASE[k].length;j++)a[j]=r[i+j]}else o[k]=r[i]}return o};
// the same blow with the other hand
const SW={R:'L',L:'R',Rd:'Ld',Ld:'Rd',Rp:'Lp',Lp:'Rp',rw:'lw',lw:'rw',fR:'fL',fL:'fR'},flip=k=>{const o={};for(const q in{...BASE,...k}){const v=k[q]??BASE[q];if(SW[q])o[SW[q]]=Array.isArray(v)?[-v[0],v[1],v[2]]:v;else if(q==='bo')o.bo=[-v[0],v[1],-v[2],v[3]];else if(q==='kick')o.kick=[v[0],-v[1],v[2],v[3]];else o[q]=q==='ht'||q==='spin'?-v:v}return o};
// slopes at the keys: it runs through where the motion goes on and rests where it turns
function track(k){const t=k.map(q=>q[0]),f=k.map(q=>row(q[1])),m=f.map((v,i)=>v.map((x,c)=>{const a=f[i-1],b=f[i+1];if(!a||!b||(b[c]-x)*(x-a[c])<=0)return 0;const s=(b[c]-a[c])/(t[i+1]-t[i-1]),l=3*min(abs((b[c]-x)/(t[i+1]-t[i])),abs((x-a[c])/(t[i]-t[i-1])));return sign(s)*min(abs(s),l)}));return{t,f,m}}
function sample(T,u,o){const {t,f,m}=T;let i=0;while(i<t.length-2&&u>t[i+1])i++;const h=t[i+1]-t[i],k=cl((u-t[i])/h),k2=k*k,k3=k2*k,a=f[i],b=f[i+1],p=m[i],n=m[i+1];for(let c=0;c<SZ;c++)o[c]=(2*k3-3*k2+1)*a[c]+(k3-2*k2+k)*h*p[c]+(3*k2-2*k3)*b[c]+(k3-k2)*h*n[c];return o}
// ---- the blows. T: seconds, hit: when it lands, on: the fist that lands (R L K both), to: what it looks for, gap: how close he steps, pw: how hard, v: where the body is thrown [side, up, ahead]
const B={
 cross:{T:.5,hit:.47,on:'R',to:'head',gap:.98,pw:1,v:[.1,.15,1],ff:0,k:[[0,{}],[.24,{R:[-.36,1.42,.08],Rp:[-.8,-.5,-.5],L:[.17,1.5,.5],bo:[-.72,.03,.03,.09],lun:.4}],[.4,{R:[-.16,1.46,.66],Rd:[.9,.4,0],bo:[.2,.17,0,.13],lun:.85}],[.48,{R:[.02,1.42,1.06],Rd:[1,0,0],L:[.24,1.42,.3],bo:[.82,.28,-.02,.14],lun:1}],[.62,{R:[.03,1.4,1.0],Rd:[1,0,0],L:[.24,1.42,.3],bo:[.78,.26,-.02,.13],lun:1}],[1,{}]]},
 jab:{T:.38,hit:.46,on:'L',to:'head',gap:1.02,pw:.7,v:[0,.1,1],ff:0,k:[[0,{}],[.2,{L:[.28,1.46,.3],bo:[-.06,.05,.02,.07],lun:.4}],[.46,{L:[.0,1.44,1.08],Ld:[-1,.1,0],Lp:[.7,-.5,0],R:[-.18,1.46,.34],bo:[-.74,.2,.02,.1],lun:.95}],[.6,{L:[.02,1.44,1.0],Ld:[-1,.1,0],R:[-.18,1.46,.34],bo:[-.7,.19,.02,.1],lun:.9}],[1,{}]]},
 hook:{T:.56,hit:.5,on:'R',to:'head',gap:.9,pw:1.15,v:[1,.2,.55],ff:0,k:[[0,{}],[.28,{R:[-.66,1.36,.1],Rp:[-.8,.3,-.6],bo:[-.86,.06,.07,.12],lun:.5}],[.42,{R:[-.6,1.5,.6],Rp:[-1,.5,-.1],Rd:[.3,.95,0],bo:[-.1,.16,.03,.14],lun:.85}],[.51,{R:[-.04,1.47,.93],Rp:[-1,.55,.1],Rd:[.1,1,0],L:[.24,1.44,.26],bo:[.62,.2,-.06,.15],lun:1}],[.66,{R:[.44,1.42,.62],Rp:[-.9,.5,.4],Rd:[-.2,1,0],L:[.28,1.42,.22],bo:[1.05,.17,-.09,.13],lun:.95}],[1,{}]]},
 upper:{T:.58,hit:.5,on:'R',to:'head',gap:.84,pw:1.3,lift:1,v:[0,1,.35],ff:1,k:[[0,{}],[.3,{R:[-.3,.9,.12],Rd:[-.4,.8,.3],Rp:[-.6,-.6,-.6],L:[.2,1.4,.42],bo:[-.62,.4,.1,.34],lun:.6}],[.42,{R:[-.14,1.12,.58],Rd:[-1,.2,0],Rp:[-.4,-1,0],bo:[.1,.22,.04,.2],lun:.8}],[.5,{R:[.0,1.56,.74],Rd:[-1,0,.1],Rp:[-.2,-1,.1],L:[.28,1.3,.3],bo:[.5,-.02,-.04,.02],lun:.8,hn:-.1}],[.66,{R:[.06,2.12,.46],Rd:[-1,0,.2],Rp:[-.3,-.6,.6],L:[.36,1.2,.2],bo:[.8,-.24,-.1,-.05],lun:.6,hn:-.25}],[1,{}]]},
 body:{T:.52,hit:.5,on:'L',to:'belly',gap:.86,pw:1,v:[-.7,.1,.7],ff:0,k:[[0,{}],[.28,{L:[.5,1.02,.12],Lp:[.8,-.2,-.6],R:[-.2,1.22,.46],bo:[.62,.36,.12,.3],lun:.7}],[.5,{L:[.02,1.02,.88],Ld:[-.3,1,0],Lp:[1,-.1,0],R:[-.2,1.1,.52],bo:[-.5,.4,-.08,.34],lun:1}],[.64,{L:[-.16,1.06,.78],Ld:[-.2,1,0],Lp:[1,0,.2],R:[-.2,1.1,.5],bo:[-.74,.36,-.1,.3],lun:1}],[1,{}]]},
 elbow:{T:.5,hit:.5,on:'R',to:'head',near:1,gap:.72,pw:1.2,v:[.8,.15,.6],ff:1,k:[[0,{}],[.28,{R:[-.4,1.5,.22],Rp:[-1,.1,-.6],bo:[-.8,.02,.05,.08],lun:.5}],[.5,{R:[.1,1.52,.3],Rp:[-.25,.25,1],Rd:[0,.6,.8],L:[.24,1.4,.24],bo:[.86,.24,-.05,.14],lun:1}],[.66,{R:[.24,1.5,.2],Rp:[.3,.3,1],Rd:[0,.6,.8],L:[.26,1.4,.2],bo:[1.12,.2,-.07,.12],lun:.95}],[1,{}]]},
 head:{T:.54,hit:.54,on:'H',to:'head',near:1,gap:.72,pw:1.25,v:[0,.1,1],ff:0,k:[[0,{}],[.26,{R:[-.2,1.34,.72],L:[.2,1.34,.72],fR:.5,fL:.5,bo:[0,-.12,0,.02],hn:-.34,lun:.5}],[.42,{R:[-.2,1.32,.62],L:[.2,1.32,.62],fR:.7,fL:.7,bo:[0,-.24,0,0],hn:-.52,lun:.6}],[.54,{R:[-.24,1.2,.5],L:[.24,1.2,.5],bo:[0,.58,0,.14],hn:.62,lun:1}],[.68,{R:[-.26,1.2,.48],L:[.26,1.2,.48],bo:[0,.54,0,.13],hn:.55,lun:1}],[1,{}]]},
 kick:{T:.66,hit:.46,on:'K',to:'belly',gap:.98,pw:1.35,v:[0,.35,1.9],ff:0,k:[[0,{}],[.24,{kick:[1,-.1,.82,.24],R:[-.42,1.3,.2],L:[.3,1.46,.42],bo:[-.1,.04,.04,.1],lun:.2}],[.45,{kick:[1,-.03,.98,1.12],R:[-.62,1.26,.02],L:[.44,1.42,.36],bo:[.22,-.34,.05,.06],lun:.35,hn:.12}],[.58,{kick:[1,-.03,.96,1.06],R:[-.6,1.26,.04],L:[.44,1.42,.36],bo:[.22,-.3,.05,.06],lun:.35,hn:.12}],[.78,{kick:[.7,-.1,.5,.4],bo:[0,.04,0,.1],lun:.5}],[1,{}]]},
 back:{T:.7,hit:.52,on:'R',to:'head',all:1,gap:1,pw:1.3,v:[-1.2,.3,.6],ff:1,k:[[0,{}],[.2,{R:[.16,1.4,.3],Rp:[-.8,.1,.4],L:[.3,1.36,.3],bo:[.5,.14,0,.14],lun:.4,spin:.25}],[.38,{R:[.0,1.42,.42],Rp:[-.8,.2,.6],L:[.36,1.3,.1],bo:[.1,.12,.03,.16],lun:.2,spin:-2.6}],[.52,{R:[-.52,1.48,.86],Rd:[0,1,.2],Rp:[-.4,-.6,-.4],L:[.5,1.2,0],bo:[-.4,.12,.04,.14],lun:.7,spin:-6.0}],[.64,{R:[-.92,1.46,.2],Rd:[0,1,.2],Rp:[-.3,-.6,-.6],L:[.46,1.24,.1],bo:[-.8,.08,.06,.1],lun:.8,spin:-6.283}],[1,{spin:-6.2832}]]},
 smash:{T:.78,hit:.54,on:'both',to:'head',all:1,gap:.95,pw:1.8,v:[0,-1,.5],ff:1,k:[[0,{}],[.32,{R:[-.07,2.18,-.02],L:[.07,2.18,-.02],Rp:[-.9,.3,.4],Lp:[.9,.3,.4],Rd:[.2,0,-1],Ld:[-.2,0,-1],bo:[0,-.32,0,-.04],hn:-.2,lun:.4}],[.44,{R:[-.06,2.1,.5],L:[.06,2.1,.5],Rp:[-.9,.2,.2],Lp:[.9,.2,.2],Rd:[.2,.8,-.6],Ld:[-.2,.8,-.6],bo:[0,-.04,0,0],lun:.8}],[.54,{R:[-.05,1.3,.84],L:[.05,1.3,.84],Rd:[.1,1,0],Ld:[-.1,1,0],bo:[0,.4,0,.18],lun:1}],[.62,{R:[-.06,.86,.7],L:[.06,.86,.7],Rd:[.1,.8,.6],Ld:[-.1,.8,.6],bo:[0,.6,0,.3],lun:1.1,hn:.05}],[.78,{R:[-.06,.88,.68],L:[.06,.88,.68],Rd:[.1,.8,.6],Ld:[-.1,.8,.6],bo:[0,.56,0,.28],lun:1.05}],[1,{}]]},
 claw:{T:.52,hit:.48,on:'R',to:'chest',claw:1,gap:.94,pw:1.05,v:[.7,-.3,.6],ff:1,k:[[0,{}],[.28,{R:[-.5,2.02,.08],fR:.35,Rp:[-1,.1,-.2],Rd:[.6,.2,-.8],bo:[-.8,-.12,.08,0],lun:.5}],[.48,{R:[-.06,1.42,.94],fR:.45,Rd:[.9,-.2,.2],Rp:[-.8,.2,0],L:[.3,1.36,.24],bo:[.4,.26,-.04,.14],lun:1}],[.64,{R:[.4,.92,.56],fR:.5,Rd:[.9,-.4,.1],Rp:[-.4,-.2,.6],L:[.34,1.34,.16],bo:[1,.32,-.1,.2],lun:1}],[1,{}]]},
 // a leap at a big one: the fist comes down with the whole weight
 leap:{T:.86,hit:.62,on:'R',to:'head',gap:1.06,pw:1.9,hop:1,v:[0,-.2,1.2],ff:1,k:[[0,{}],[.2,{R:[-.36,1.2,.1],L:[.26,1.2,.3],bo:[-.3,.4,0,.36],lun:.5}],[.4,{R:[-.4,1.76,-.16],Rp:[-.8,.3,-.6],L:[.3,1.62,.6],bo:[-.95,-.12,.06,0],up:.62,lun:.2}],[.54,{R:[-.36,1.86,.2],Rp:[-.8,.4,-.4],L:[.32,1.5,.4],bo:[-.5,.06,.04,0],up:.74,lun:.4}],[.62,{R:[.0,1.62,1.02],Rd:[1,0,0],L:[.36,1.3,.1],bo:[.86,.34,-.03,0],up:.6,lun:.8}],[.78,{R:[.06,1.2,.84],Rd:[1,0,0],L:[.36,1.3,.1],bo:[.9,.5,-.05,.3],up:0,lun:1.1}],[1,{}]]}};
// the other hand
for(const [n,m] of[['crossL','cross'],['jabR','jab'],['hookL','hook'],['upperL','upper'],['bodyR','body'],['elbowL','elbow'],['kickL','kick'],['clawL','claw'],['backL','back'],['leapL','leap']]){const q=B[m];B[n]={...q,m,on:{R:'L',L:'R',K:'KL'}[q.on],v:[-q.v[0],q.v[1],q.v[2]],ff:1-q.ff,k:q.k.map(e=>[e[0],flip(e[1])])}}
for(const n in B){const q=B[n];q.n=n;q.m=q.m||n;q.tr=track(q.k)}
// what follows what: each row is one thought. The last blow of a row ends it
const ROWS={man:[['jab','cross','hookL','kick'],['cross','hookL','upper'],['jab','jab','cross','back'],['bodyR','hookL','elbow','kickL'],['claw','clawL','head'],['jab','upper','smash'],['hookL','body','upper'],['cross','clawL','back'],['elbow','elbowL','kick'],['jabR','crossL','hook','smash']],
 big:[['body','bodyR','hook','leap'],['kick','cross','crossL','leapL'],['claw','clawL','smash'],['bodyR','upperL','kick'],['cross','body','hook','smash'],['clawL','claw','leap']]};
export function makeHands(X){const {S,hero,king,fx,FX,H}=X,gore=makeGore(X.scene,H),K=unrow(row(BASE),{}),cur=row(BASE),tgt=row(BASE),rest=row({rw:0,lw:0,bo:[0,.05,0,.02],lun:0,fR:.42,fL:.42,R:[-.42,1.05,.2],L:[.42,1.05,.2]});
 const push=[];let m=null,rowNow=[],lastRow=null,lastB='',rowT=0,fight=0,want=0,on=false,yaw=0;const a=V(),b=V(),c=V(),d=V(),prev=[V(),V()];
 // ---- the picture of the speed: a dark band with a hot edge behind each fist
 const TN=16,rib=[0,1].map(()=>{const g=new THREE.BufferGeometry(),p=new THREE.BufferAttribute(new Float32Array(TN*6),3),q=new THREE.BufferAttribute(new Float32Array(TN*8),4);g.setAttribute('position',p);g.setAttribute('color',q);const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.visible=false;o.renderOrder=5;X.scene.add(o);return{o,p,q,l:[]}});
 const palm=(i,o)=>{const A=i?king.armL:king.armR;return A.hand.localToWorld(o.copy(A.palm))},foot=(i,o)=>(i?king.legL:king.legR).foot.getWorldPosition(o);
 function ribbon(dt,hot){for(const i of[0,1]){const r=rib[i],L=r.l;for(const q of L)q.t-=dt*7.5;const kk=hot&&(hot===(i?'KL':'K')),h=hot&&(hot===(i?'L':'R')||hot==='both'||kk);if(h){const p=kk?foot(i,V()):palm(i,V());if(!L.length||p.distanceToSquared(L[0].p)>.0016){L.unshift({p,t:1});if(L.length>TN)L.pop()}}while(L.length&&L[L.length-1].t<=0)L.pop();r.o.visible=L.length>2;if(!r.o.visible)continue;
   for(let j=0;j<TN;j++){const q=L[min(j,L.length-1)],n=L[min(j+1,L.length-1)],w=L[max(0,min(j-1,L.length-2))];a.copy(w.p).sub(n.p);b.copy(X.cam.position).sub(q.p);c.crossVectors(a,b).normalize().multiplyScalar(.095*q.t+.02);r.p.setXYZ(j*2,q.p.x+c.x,q.p.y+c.y,q.p.z+c.z);r.p.setXYZ(j*2+1,q.p.x-c.x,q.p.y-c.y,q.p.z-c.z);const e=j<L.length?q.t*q.t:0,o=sm(j/2);r.q.setXYZW(j*2,1.5*e*e,.26*e*e,.05*e,.62*e*o);r.q.setXYZW(j*2+1,.03,.02,.025,.5*e*o)}r.p.needsUpdate=r.q.needsUpdate=true}}
 // ---- who is in front. The way he is pushed matters more than the distance
 const lead=()=>{const v=X.push();return v?atan2(v[0],v[1]):null};
 const alive=z=>!z.dead&&!z.cine&&!z.held&&!z.hide&&!z.alt&&X.zombies.includes(z);
 function aimAt(r=4.6){const h=hero.position,w=lead(),f=w??S.camYaw;let o=null,bs=1e9;for(const z of X.zombies){if(!alive(z))continue;const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,l=hypot(dx,dz)-.4*z.g.scale.x;if(l>r||abs(p.y-h.y)>2.6)continue;const e=abs(wrap(atan2(dx,dz)-f)),s=l*(1+(w===null?.35:.9)*e)+(w!==null&&e>1.4?4:0);if(s<bs){bs=s;o=z}}return o}
 const near=r=>X.zombies.filter(z=>alive(z)&&hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)<r+.4*z.g.scale.x);
 function next(o){const big=o&&o.g.scale.x>1.32,set=ROWS[big?'big':'man'];if(!rowNow.length||rowT<=0){const l=set.filter(q=>q!==lastRow);lastRow=pick(l);rowNow=[...lastRow]}
  let n=rowNow.shift();const l=near(2.5);// the crowd changes the plan: one behind the back, or a ring of them
  if(l.length>2&&!B[n].all&&random()<.55){const f=o?atan2(o.g.position.x-hero.position.x,o.g.position.z-hero.position.z):hero.rotation.y;if(l.some(z=>abs(wrap(atan2(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)-f))>1.6)||l.length>4)n=random()<.6?pick(['back','backL']):'smash'}
  if(!o&&B[n].near)n='cross';if(o&&B[n].hop&&!big)n='smash';if(B[n].m===lastB)n=pick(['cross','hookL','claw','upper','kick'].filter(q=>B[q].m!==lastB));lastB=B[n].m;return n}
 function begin(n,o){const Q=B[n];m={Q,n,o,t:0,end:!rowNow.length};rowT=1.5;const h=hero.position;m.f=o?atan2(o.g.position.x-h.x,o.g.position.z-h.z):lead()??(X.touch()?hero.rotation.y:S.camYaw);m.big=o?o.g.scale.x>1.32:false;m.air=0;return m}
 const free=()=>on&&S.down<=0&&!S.cine&&!S.swim&&!S.air&&!(S.dash>0);
 function strike(){if(!free())return false;if(m){if(m.t>m.Q.T*.3)want=.35;return false}const o=aimAt();begin(next(o),o);return true}
 // where the blow should land on this very body
 const spot=(z,to,o)=>{const s=z.g.scale.x;if(to==='belly')return boneAt(z,s>2?BONE.PEL:BONE.SPI,o);if(to==='chest'||s>1.9&&!(m&&m.Q.hop))return boneAt(z,BONE.CHE,o);boneAt(z,BONE.HEA,o);o.y+=.07*s;return o};
 const toRoot=p=>{const y=hero.rotation.y+K.spin,h=hero.position,x=p.x-h.x,z=p.z-h.z;return[(x*cos(y)-z*sin(y))/1.2,(p.y-h.y)/1.2,(x*sin(y)+z*cos(y))/1.2]};
 // ---- the blow lands
 function land(){const {Q,o}=m,h=hero.position,f=hero.rotation.y,sf=sin(f),cf=cos(f),l=near(Q.all?2.5:2.2).sort((p,q)=>(q===o)-(p===o)||p.g.position.distanceToSquared(h)-q.g.position.distanceToSquared(h));let n=0,dead=0;const cap=Q.all?6:Q.on.startsWith('K')?2:1;
  for(const z of l){const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,D=hypot(dx,dz)||1,s=z.g.scale.x;if(D>Q.gap*1.2+.62+.5*s||!Q.all&&z!==o&&abs(wrap(atan2(dx,dz)-f))>.9)continue;const side=Q.v[0]*(n?.6:1),u=[(sf*.6+dx/D*.4)*Q.v[2]+cf*side,(cf*.6+dz/D*.4)*Q.v[2]-sf*side],ul=hypot(...u)||1;
   const big=s>1.32,at=spot(z,Q.to,V());n++;z.bh=1;X.hit(z,Q.pw*(m.end?1.2:1)*(n>1?.5:1),Q);if(z.dead)dead++;const pw=Q.pw/max(1,z.T.size*z.T.size*.8);
   // the body answers: it is thrown the way the fist went, the head first
   z.fk=.34;z.sst=0;z.fs=side||rnd(-.5,.5);if(z.b){z.b.vx-=9*min(1.4,Q.pw)/max(1,s);z.b.vz-=side*9/max(1,s)}
   if(z.dead){const F=(Q.on.startsWith('K')?9:6)*min(1.4,Q.pw)/z.T.size;z.kv=[u[0]/ul*F,u[1]/ul*F];z.hv=Q.lift?6.5:Q.v[1]>0?2+3*Q.v[1]:.4;z.die=3}
   else if(!X.boss(z)){const k=.42*pw*(m.end?1.5:1)*(Q.on.startsWith('K')?2:1);push.push({z,x:u[0]*k,y:u[1]*k,t:0});z.stun=max(z.stun||0,big?(m.end?.6:.1):Q.lift?1:.62+.3*(m.end?1:0));z.hitCd=max(z.hitCd||0,big?(m.end?.8:.2):.8);if(Q.lift&&!big){z.hv=5.6;z.hy=.01}}
   a.set(u[0]/ul,Q.v[1]*.8,u[1]/ul);gore.spray(at,a,Q.claw?13:z.dead?12:6+Math.round(3*Q.pw),Q.claw?6:4.6,min(1.7,.8+.25*s));const metal=z.T.plate||z.T.shield||z.type==='skel';if(metal){FX.sparks(at,12,[2.2,1.5,.7],5,.07,.3);X.sfx('clang',.22,rnd(.7,.95),.06)}
   for(let i=0;i<5;i++)fx.push({o:X.puff(at,i%2?0x120808:0x3a0c08,rnd(.14,.34),.7),t:rnd(.22,.45),s:1.3,mat:1,v:V(a.x*rnd(1,4)+rnd(-1,1),rnd(.2,1.8),a.z*rnd(1,4)+rnd(-1,1))});
   if(n===1){X.flashHit(at,(.5+.35*Q.pw)*(m.end?1.25:1));m.at=at}if(n>=cap)break}
  const heavy=Q.pw>=1.3||m.end;if(n){X.snd(heavy?'heavy':'punch',.5+.12*min(3,n));if(heavy&&random()<.6||Q.claw)X.snd(Q.claw?'tear':'bone',.28);S.stop=max(S.stop||0,heavy?.1:.055);X.shake((heavy?.42:.24)+.04*n)}
  if(Q.n==='smash'||Q.hop){const p=V(h.x+sf*1.15,0,h.z+cf*1.15);p.y=H(p.x,p.z)+.05;X.ring(p,Q.hop?4.4:3.6,0x8a5a48,.4);X.thud(.9,38);X.shake(.5);for(let i=0;i<10;i++){const q=i/10*6.283;fx.push({o:X.puff(V(p.x+sin(q)*.8,p.y+.2,p.z+cos(q)*.8),i%3?0x6a6054:0x2a1c18,rnd(.5,1),.4),t:rnd(.35,.7),s:2,mat:1,v:V(sin(q)*2.6,rnd(.3,1.1),cos(q)*2.6)})}X.chips&&X.chips(p,8);if(!n)S.stop=.05}
  X.done&&X.done(n,dead);return n}
 // the body slides away after the blow, it does not jump
 const slide=dt=>{for(let i=push.length-1;i>=0;i--){const q=push[i],a0=q.t,b0=q.t=min(1,q.t+dt*5.5),k=(1-(1-b0)**3)-(1-(1-a0)**3);if(alive(q.z))X.shove(q.z,q.x*k,q.y*k);if(b0>=1)push.splice(i,1)}};
 // ---- every step of the game
 function step(dt){on=X.on();if(!on){if(S.hk){S.hk=null;king.g.rotation.y=0;m=null}S.hkZ=0;gore.step(dt);ribbon(dt,0);return}
  slide(dt);rowT-=dt;if(want>0)want-=dt;const h=hero.position;if(X.held()&&m&&m.t>m.Q.T*.5)want=.1;if(X.held()&&!m)want=.1;
  if(m&&!free()){m=null}
  if(!m&&want>0&&free()){want=0;const o=aimAt();begin(next(o),o)}
  let rate=11;const foe=S.near<9?1:0;S.hkZ=(S.hkZ||0)+((S.near<6||m?1:0)-(S.hkZ||0))*min(1,dt*(S.near<6||m?2.2:.8));fight+=(max(foe,m?1:0)-fight)*min(1,dt*(m?14:foe>fight?6:1.6));
  if(m){const Q=m.Q,u=(m.t+=dt)/Q.T,o=m.o&&!m.o.dead&&X.zombies.includes(m.o)?m.o:null;rate=u<Q.hit*.6?38:60;sample(Q.tr,min(1,u),tgt);
   // he steps to the one he hits: fast before the blow, not at all after it
   if(o&&u<Q.hit){const p=o.g.position,dx=p.x-h.x,dz=p.z-h.z,D=hypot(dx,dz)||1,G=Q.gap+.34*o.g.scale.x-(Q.near?.1:0);m.f=atan2(dx,dz);const go=cl((D-G)*min(1,dt*15),-2.5*dt,(Q.hop?11:8.5)*dt);X.move(dx/D*go,dz/D*go);const y=max(-.4,min(2.4,spotY(o,Q)));m.y=y}
   else if(!o&&u<Q.hit&&u>.2)X.move(sin(m.f)*2.2*dt,cos(m.f)*2.2*dt);
   hero.rotation.y+=wrap(m.f-hero.rotation.y)*min(1,dt*20);S.face=hero.rotation.y;
   // the fist finds the real place on this body
   const w=o?sm((u-Q.hit*.55)/(Q.hit*.4))*(1-sm((u-Q.hit-.06)/.16)):0;if(w>0&&Q.on!=='H'){const q=toRoot(spot(o,Q.to,d)),k=Q.on.startsWith('K');if(Q.hop){const e=cl((q[1]-1.62)*w,-.7,1.2);tgt[OFF.up]=max(0,tgt[OFF.up]+e*sm((u-.2)/.3))}
    const ups=tgt[OFF.up],set=(i,sx,off)=>{const x=cl(q[0]+off,-.35,.35),y=cl(q[1],k?.35:.8+ups,k?1.35:2.15+ups),z=cl(q[2]-.16*o.g.scale.x,.45,k?1.35:1.12),j=sx;tgt[j]+=(x-tgt[j])*w*.8;tgt[j+1]+=(y-tgt[j+1])*w;tgt[j+2]+=(z-tgt[j+2])*w*.8};
    if(k)set(0,OFF.kick+1,0);else if(!Q.near){if(Q.on==='R'||Q.on==='both')set(0,OFF.R,Q.on==='both'?-.07:0);if(Q.on==='L'||Q.on==='both')set(1,OFF.L,Q.on==='both'?.07:0)}
    // a low target bends his back, a high one straightens it
    if(!k&&!Q.hop){const e=cl(1.42-q[1],-.4,.6);tgt[OFF.bo+1]+=e*.42*w;tgt[OFF.bo+3]+=max(0,e)*.3*w}}
   if(!m.snd&&u>Q.hit-.16/Q.T){m.snd=1;X.snd('air',.18+.12*Q.pw)}
   if(!m.hit&&u>=Q.hit){m.hit=1;land()}
   if(m.hit&&u>(Q.hit+.62*(1-Q.hit))&&want>0){want=0;const t=aimAt();begin(next(t),t);const w0=cur[OFF.spin];if(abs(w0)>3)cur[OFF.spin]=wrap(w0)}
   else if(u>=1){m=null;cur[OFF.spin]=wrap(cur[OFF.spin])}}
  if(!m){const sp=X.speed(),run=cl((sp-6)/4),k=sm(fight)*(1-.75*run),t=performance.now()/1000,br=sin(t*2.6);for(let i=0;i<SZ;i++)tgt[i]=rest[i]+((i>=OFF.spin&&i<OFF.spin+1?0:B0[i])-rest[i])*k;tgt[OFF.R+1]+=.018*br*k;tgt[OFF.L+1]+=.018*sin(t*2.6+.7)*k;tgt[OFF.bo+1]+=.012*br;tgt[OFF.lun]*=1-cl(sp/2);if(sp>1)tgt[OFF.bo]*=.35}
  const e=1-exp(-dt*rate);for(let i=0;i<SZ;i++)cur[i]+=(tgt[i]-cur[i])*e;unrow(cur,K);K.claw=(1-K.rw)*(1-cl(X.speed()/9)*.7);K.ff=m?m.Q.ff:0;K.kick[4]=m&&m.Q.on==='KL'?0:1;if(K.kick[0]<.02)K.kick=[0,0,0,0,K.kick[4]];S.hk=K;S.hkB=!!m;king.g.rotation.y=K.spin;
  gore.step(dt)}
 const B0=row(BASE),spotY=(o,Q)=>spot(o,Q.to,d).y-hero.position.y;
 return{K,strike,step,land,B,get busy(){return !!m},get move(){return m},gore,
  // after the king has taken his pose
  after(dt){if(on)ribbon(dt,m&&m.t>m.Q.T*(m.Q.hit-.22)&&m.t<m.Q.T*(m.Q.hit+.2)?m.Q.on:0)},
  // for the tests: one blow by its name
  test(n,o){begin(n,o??aimAt());return m},reset(){m=null;want=0;S.hk=null;S.hkB=false;S.hkZ=0;king.g.rotation.y=0;gore.clear()}}}
