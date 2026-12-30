// ===== what makes the three great rooms live: beasts asleep, coins that pour out of dragon mouths, a harp, a telescope, sconces, dust in the light.
// Every function is called while a room is being built (before flushAll); what moves is put into r.live and runs only while the king is in that room
import * as THREE from 'three';
import {lathe,twisted,GOLD} from './royal.js';
import {taper} from './stag.js';
import {sheet,Kit,B,C,SP,K,T,O,H,M,mesh,V,dotTex} from './world.js';
const PI=Math.PI,{sin,cos,abs,min,max}=Math;
let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
// short soft hair, painted hair by hair
let furM=null;const pelt=()=>furM=furM||M(0xffffff,{vertexColors:true,map:sheet(512,(c,n)=>{c.fillStyle='#d8d4d0';c.fillRect(0,0,n,n);c.lineCap='round';for(let i=0;i<9000;i++){const x=rn()*n,y=rn()*n,l=8+rn()*16,a=(rn()-.5)*.7,v=150+rn()*105|0;c.strokeStyle=`rgba(${v},${v},${v},.5)`;c.lineWidth=.7+rn()*1.2;for(const X of[0,x>n-30?-n:n]){c.beginPath();c.moveTo(x+X,y);c.lineTo(x+X+cos(a)*l,y+sin(a)*l);c.stroke()}}}),roughness:.86,envMapIntensity:.35});
const live=(r,f)=>(r.live=r.live||[]).push(f);
// a kit turned round and set down; add() writes into the kits of the room
const lay=(k,sub,p,ry=0,s=1)=>{const m=new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),V(s,s,s));for(const g of sub.l){const q=g.clone();q.applyMatrix4(m);q.cy=g.cy;k.l.push(q)}};

// a golden branch with three candles on a pilaster; it looks along +z
export function sconce(r,x,y,z,ry,s=1){const G=new Kit(),L=new Kit(),W=new Kit();G.a(lathe([[.12,0],[.10,.03],[.03,.05],[0,.06]],18),GOLD,[0,0,.02],[H,0,0],[1,1,1.7]).a(O(.09),GOLD,[0,.26,.03],[0,0,0],[.7,1.8,.4]).a(K(.05,.24,10),GOLD,[0,-.27,.04],[PI,0,0]);
  for(const i of[-1,0,1]){const X=i*.21,Z=i?.20:.30,h=i?.10:.18;G.a(taper([[0,-.06,.04],[X*.6,-.17,Z*.7],[X,-.05,Z],[X,h-.02,Z]],.022,.013,12,7,0),GOLD).a(lathe([[.015,0],[.055,.03],[.06,.05],[.02,.055]],12),GOLD,[X,h-.02,Z]);W.a(C(.021,.024,.18,8),0xf4ead2,[X,h+.12,Z]);L.a(lathe([[0,0],[.026,.03],[.023,.065],[.009,.12],[0,.155]],8),0xffffff,[X,h+.21,Z])}
  lay(r.k.gold,G,[x,y,z],ry,s);lay(r.k.linen,W,[x,y,z],ry,s);lay(r.k.lit,L,[x,y,z],ry,s);r.flame(x+sin(ry)*.30*s,y+.46*s,z+cos(ry)*.30*s,.17*s)}

// dust that drifts through the light
export function motes(r,n,x0,x1,y0,y1,z0,z1,col=0xffd8a0){const p=new Float32Array(n*3),q=[];for(let i=0;i<n;i++)q.push([rn(),rn(),rn(),rn()*6.3]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({size:.05,map:dotTex,color:col,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;r.g.add(o);
  live(r,t=>{for(let i=0;i<n;i++){const [a,b,c,d]=q[i];p[i*3]=x0+(x1-x0)*a+sin(t*.13+d)*.5;p[i*3+1]=y0+(y1-y0)*((b+t*.006*(1+a))%1);p[i*3+2]=z0+(z1-z0)*c+cos(t*.11+d*2)*.5}g.attributes.position.needsUpdate=true})}

// the black hound of the king asleep before the fire. Its nose looks along +x
export function hound(r,x,z,ry,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);r.g.add(g);const c=0x34302f,c2=0x7a5a40,b=new Kit(),h=new Kit(),d=new Kit(),G=new Kit();
  b.a(taper([[-.52,.20,0],[-.25,.24,0],[.08,.25,0],[.34,.24,0]],.175,.215,18,14,0),c).a(SP(.215,18,12),c,[.32,.24,0],[0,0,.1],[1.1,1.02,.95]).a(SP(.185,18,12),c,[-.50,.19,0],[0,0,0],[1.05,1,1.15]);
  for(const e of[-1,1])b.a(SP(.17,16,10),c,[-.44,.17,e*.13],[0,0,.2],[1.25,1,.62]).a(SP(.13,14,10),c,[.36,.20,e*.13],[0,0,.4],[.8,1.25,.6]);
  for(const e of[-1,1]){d.a(taper([[-.56,.09,e*.20],[-.40,.05,e*.25],[-.18,.045,e*.24]],.055,.036,10,8,0),c).a(SP(.050,10,7),c2,[-.13,.038,e*.24],[0,0,0],[1.5,.7,1]);d.a(taper([[.38,.16,e*.15],[.44,.07,e*.17],[.66,.045,e*.13],[.84,.04,e*.10]],.062,.036,12,8,0),c).a(SP(.052,10,7),c2,[.89,.036,e*.095],[0,0,0],[1.4,.7,1]);for(const j of[-1,0,1])d.a(SP(.014,6,5),0x181010,[.95,.026,e*.095+j*.024])}
  d.a(taper([[-.66,.13,0],[-.84,.05,.06],[-.86,.035,.26],[-.66,.035,.42],[-.44,.035,.44]],.048,.012,18,8,0),c);
  // the head on the paws
  h.a(taper([[.36,.30,0],[.52,.27,0],[.68,.17,0]],.135,.092,12,12,0),c).a(SP(.108,18,12),c,[.74,.165,0],[0,0,-.12],[1.15,.92,1]).a(taper([[.76,.155,0],[.88,.125,0],[1.01,.100,0]],.080,.050,10,12,0),c).a(taper([[.82,.098,0],[.98,.074,0]],.052,.036,6,10,0),c2).a(SP(.026,10,8),0x140c0c,[1.055,.118,0],[0,0,0],[.8,.8,1.1]);
  for(const e of[-1,1])h.a(SP(.056,12,8),c,[.795,.225,e*.045],[0,0,-.3],[1.2,.45,.7]).a(SP(.017,8,6),c2,[.842,.232,e*.045]).a(taper([[.835,.197,e*.076],[.862,.190,e*.070],[.885,.178,e*.055]],.007,.004,6,5,0),0x100808).a(taper([[.69,.235,e*.075],[.685,.20,e*.135],[.72,.10,e*.150]],.050,.030,10,8,0),c,[0,0,0],[0,0,0],[1,1,1]);
  G.a(T(.128,.022,8,30),GOLD,[.53,.262,0],[0,H,0],[1,1,1]);for(let i=0;i<9;i++){const a=i/9*2*PI;G.a(K(.016,.045,7),0xffe090,[.53,.262+cos(a)*.150,sin(a)*.150],[a,0,0])}
  const put=(k,m)=>{const o=mesh(k.geo(),m,0,0,0,g);return o};const bo=put(b,pelt()),he=put(h,pelt());put(d,pelt());put(G,r.Q.q.gold||r.gold);
  live(r,t=>{const q=sin(t*1.7);bo.scale.set(1,1+.022*q,1+.030*q);he.position.y=.004*q;const tw=max(0,sin(t*.37))**40;he.rotation.x=tw*.05*sin(t*22)});r.round.push([x+cos(ry)*.2*s,z-sin(ry)*.2*s,.62*s]);return g}

// the cat of Liv, rolled into a ring on the cushions
export function cat(r,x,y,z,ry,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);r.g.add(g);const c=0xf4ece2,c2=0xb8a898,p=0xe0a098,b=new Kit(),h=new Kit(),ring=[];for(let i=0;i<=9;i++){const a=.5+i/9*4.6;ring.push([cos(a)*.135,.085+.01*sin(i),sin(a)*.115])}
  b.a(taper(ring,.075,.108,26,12,0),c).a(SP(.115,16,10),c,[cos(5)*.13,.085,sin(5)*.11],[0,.4,0],[1.1,.85,1]).a(SP(.10,14,10),c,[0,.06,0],[0,0,0],[1.2,.6,1]);for(let i=0;i<4;i++){const a=1.7+i*.72;b.a(SP(.052,10,7),c2,[cos(a)*.150,.150,sin(a)*.128],[0,-a,0],[.55,.45,1])}
  h.a(SP(.074,18,12),c,[.150,.085,.105],[0,0,0],[1,.88,1.02]).a(SP(.036,12,8),c,[.185,.066,.150],[0,0,0],[1.1,.8,1]).a(SP(.009,7,5),p,[.206,.078,.176]);for(const e of[-1,1]){const u=[cos(.95)*0+e*.040*.78,-e*.040*.62];h.a(K(.030,.062,4),c2,[.140+u[0],.160,.095+u[1]],[0,-.7,-e*.18],[1,1,.55]).a(taper([[.176+u[0]*.9,.098,.160+u[1]*.9],[.190+u[0]*1.2,.092,.158+u[1]*1.2],[.194+u[0]*1.6,.097,.148+u[1]*1.6]],.0035,.003,5,4,0),0x2a1c18)}
  const tl=[];for(let i=0;i<=8;i++){const a=5.4+i/8*2.2;tl.push([cos(a)*(.235),.045,sin(a)*(.215)])}b.a(taper(tl,.036,.022,18,9,0),c2);
  const bo=mesh(b.geo(),pelt(),0,0,0,g),he=mesh(h.geo(),pelt(),0,0,0,g);live(r,t=>{const q=sin(t*2.3);bo.scale.set(1+.012*q,1+.030*q,1+.012*q);he.position.y=.0025*q});return g}

// a golden harp, 1.8 high, its strings in the plane that looks along +z
export function harp(r,R,x,z,ry,s=1){const G=new Kit(),P=new Kit(),J=new Kit(),S=new Kit();P.a(taper([[.34,.12,0],[.02,.62,0],[-.40,1.30,0]],.135,.060,16,12,0),0x7a4a2c,[0,0,0],[0,0,0],[1,1,1.25]);G.a(twisted(.040,1.30,3,5),GOLD,[.44,.80,0]).a(lathe([[.12,0],[.10,.05],[.05,.09],[.07,.14],[.05,.18]],16),GOLD,[.44,.06,0]).a(lathe([[.045,0],[.09,.05],[.05,.10],[.11,.22],[.12,.28],[.04,.34]],18),GOLD,[.44,1.42,0]);
  const nk=[[-.40,1.30,0],[-.30,1.47,0],[-.06,1.42,0],[.16,1.50,0],[.44,1.80,0]];G.a(taper(nk,.050,.060,26,10,0),GOLD);for(let i=0;i<9;i++){const a=i*.55,q=.15*(1-i/10);G.a(SP(.030-.0022*i,8,6),GOLD,[.44+.13+cos(a+PI)*q,1.84+sin(a)*q,0])}G.a(B(1.0,.07,.34),GOLD,[.05,.05,0]);for(const a of[-1,1])for(const b of[-1,1])G.a(SP(.05,10,8),GOLD,[.05+a*.42,.03,b*.15]);
  const cv=new THREE.CatmullRomCurve3(nk.map(p=>V(...p))),top=X=>{let y=1.4;for(let i=0;i<=60;i++){const p=cv.getPoint(i/60);if(p.x<=X)y=p.y}return y};for(let i=0;i<20;i++){const X=-.33+i*.036,y0=X<.02?.62+(-X+.02)*1.62:.62-(X-.02)*1.56;R.seg(S,[X,y0+.06,0],[X,top(X)-.03,0],.0055,.0055,i%7===0?0xd04040:0xf8f0dc);G.a(SP(.010,6,5),0xfff0b0,[X,top(X)+.0,.052])}for(let i=0;i<5;i++)J.a(O(.022),[0x2058e0,0xf4f4ff][i%2],[.44,.34+i*.24,.052]);
  const k=r.k;for(const [a,b]of[[k.gold,G],[k.polish,P],[k.jewel,J],[k.linen,S]])lay(a,b,[x,0,z],ry,s);r.round.push([x,z,.52*s])}

// a brass telescope on three legs; the tube looks along +x and up
export function telescope(r,R,x,z,ry,s=1){const G=new Kit(),P=new Kit(),el=.42,d=[cos(el),sin(el)],at=u=>[u*d[0],1.42+u*d[1],0];for(let i=0;i<3;i++){const a=i*2.094+.5;R.seg(P,[cos(a)*.05,1.26,sin(a)*.05],[cos(a)*.52,.02,sin(a)*.52],.05,.05,0x5a2c16);G.a(SP(.035,8,6),GOLD,[cos(a)*.52,.03,sin(a)*.52]);R.seg(G,[0,.62,0],[cos(a)*.29,.62,sin(a)*.29],.018,.018,GOLD)}G.a(lathe([[.09,0],[.05,.05],[.06,.12],[.03,.18]],14),GOLD,[0,1.22,0]).a(SP(.05,10,8),GOLD,[0,.62,0]);
  const tube=(u0,u1,r0,r1,k,c)=>{const [a,b]=[at(u0),at(u1)];k.a(C(r1,r0,u1-u0,22),c,[(a[0]+b[0])/2,(a[1]+b[1])/2,0],[0,0,el-H])};tube(-.62,-.30,.038,.038,G,GOLD);tube(-.68,-.62,.055,.042,G,0xffe090);tube(-.32,.28,.055,.058,P,0x4a1c14);tube(-.34,-.29,.066,.066,G,GOLD);tube(.26,.31,.074,.074,G,GOLD);tube(.30,.86,.070,.074,P,0x4a1c14);tube(.84,.92,.088,.092,G,GOLD);tube(.0,.03,.063,.063,G,GOLD);r.k.crystal.a(C(.078,.078,.01,20),0x9ad0ff,(()=>{const p=at(.925);return[x+(cos(ry)*p[0])*s,p[1]*s,z-sin(ry)*p[0]*s]})(),[0,0,0],.01);
  lay(r.k.gold,G,[x,0,z],ry,s);lay(r.k.polish,P,[x,0,z],ry,s);r.round.push([x,z,.5*s])}

// a head of a golden dragon on the wall; coins pour out of its mouth on the hill. It looks along +x (side 1) or -x (side -1)
export function spout(r,R,gild,disc,coins,side,x,y,z,land){const o=new Kit(),e=new Kit(),G=new Kit();R.dragonHead(o,0x3a4150,0x6d7688,[0,0,0],0,.10,3.1,e);gild(o,0xf0b840);lay(r.k.gold,o,[x+side*.35,y,z],side*H);lay(r.k.ember,e,[x+side*.35,y,z],side*H);
  G.a(lathe([[.78,0],[.74,.08],[.60,.10],[.56,.05],[0,.05]],40),GOLD,[0,0,0],[H,0,0]).a(T(.78,.05,8,44),0xffe090,[0,0,.03]);for(let i=0;i<20;i++){const a=i/20*2*PI,q=i%2?.98:1.12;G.a(O(.13),i%2?GOLD:0xe0a030,[sin(a)*q,cos(a)*q,.04],[0,0,-a],[.55,1.9,.35])}lay(r.k.gold,G,[x+side*.03,y,z],side*H);for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI;r.k.jewel.a(O(.055),[0xe01830,0x2058e0][i%2],[x+side*.13,y+cos(a)*.67,z+sin(a)*.67])}
  const n=190,m=new THREE.InstancedMesh(C(.080,.080,.020,10),disc,n),q=[],c=new THREE.Color();for(let i=0;i<n;i++){q.push([i/n+rn()*.02,rn()-.5,rn()-.5,rn()*6.3,3+rn()*6]);m.setColorAt(i,c.set(i%9===4?0xd8dce4:[0xffc850,0xf0b038,0xffdc80][i%3]))}m.frustumCulled=false;m.castShadow=false;m.userData.n=n;coins.push(m);r.g.add(m);
  const x0=x+side*1.42,y0=y-.12,X1=land[0]-x0,Y1=land[1]-y0,Tm=1.05,g=8.2,vy=(Y1+g*Tm*Tm/2)/Tm,mt=new THREE.Matrix4(),qu=new THREE.Quaternion(),eu=new THREE.Euler(),P=V(0,0,0),one=V(1,1,1);
  live(r,t=>{for(let i=0;i<m.count;i++){const [a,b,d,w,sp]=q[i],f=((t/Tm+a)%1)*Tm,k=.3+f*.7;P.set(x0+X1*f/Tm+b*.30*k,y0+vy*f-g*f*f/2+d*.16,z+d*.34*k);eu.set(w+t*sp,w*2,t*sp*.7);m.setMatrixAt(i,mt.compose(P,qu.setFromEuler(eu),one))}m.instanceMatrix.needsUpdate=true})}

// a tree of gold with fruits of precious stones
export function goldTree(r,x,y,z,h=3.6,seed=1){sd=seed*77+3;const G=r.k.gold,J=r.k.jewel,GEM=[0xe01830,0x18b050,0x2058e0,0xf4f4ff,0xff9020],tip=[];const br=(p,a,l,w,n)=>{const e=[p[0]+cos(a)*l*.62,p[1]+l*.72,p[2]+sin(a)*l*.42],m=[(p[0]+e[0])/2+(rn()-.5)*.14,(p[1]+e[1])/2-.05,(p[2]+e[2])/2];G.a(taper([p,m,e],w,w*.5,8,6,.1),0xd89a34);if(n)for(let i=0;i<3;i++)br(e,a+(i-1)*1.25+(rn()-.5)*.5,l*.70,w*.52,n-1);else tip.push(e)};G.a(taper([[x,y,z],[x+.07,y+h*.18,z+.03],[x-.03,y+h*.40,z]],.17,.10,14,9,.22),0xd89a34);for(let i=0;i<4;i++)br([x-.03,y+h*.39,z],i*H+.5*seed,h*.27,.075,2);
  tip.forEach(([a,b,c],i)=>{for(let j=0;j<4;j++){const t=j*1.6+i;G.a(O(.10),j%2?0xffd060:0xe8b040,[a+cos(t)*.11,b+(j%3)*.05-.03,c+sin(t)*.11],[.4*j,t,.6],[1.35,.22,.7])}if(i%2)J.a(O(.075),GEM[i%5],[a,b-.13,c],[0,i,0],[.8,1.25,.8])})}

// little lights on a string: from point to point, hanging a little
export function lights(r,pts,n=9,sag=.28){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],p=[];for(let j=0;j<=n;j++){const t=j/n;p.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t])}r.k.velvet.a(taper(p,.008,.008,18,4,0),0x2a1c14);for(let j=1;j<n;j++)r.k.lit.a(SP(.032,8,6),0xffffff,[p[j][0],p[j][1]-.045,p[j][2]])}}
