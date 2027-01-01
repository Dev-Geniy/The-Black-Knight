// ===== the last blows of the arena for the three whom the king can enter: the ninja, his sister with two blades, the queen with the revolver.
// The clock, the camera and the tools are those of finish.js. Nobody is asked anything: now and then the last blow on a great one, or on the last one of a wave, becomes one of these.
import * as THREE from 'three';
import {SC,NAMES,tk} from './finish.js';
import {BONE,boneAt} from './foes.js';
import {LINES} from './ladyfin.js';
import {MOVES,beats} from './ladymoves.js';
import {NINJA} from './arts.js';
import {ready} from './kinganim.js';
import {lens} from './gore.js';
const {sin,cos,min,max,PI,random,hypot,atan2,abs}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),UP=V(0,1,0);
let X=null;
const gore=c=>{const G=X.gore();return G&&G.bloody(c.z)?G:null};
// a wound of a blade that went along v (to his left, up) seen from him who strikes, turned a round the foe
const wound=(c,v,a=0,y=0,big=1)=>{const p=c.chest(),f=c.f+a,d=V(v[0]*cos(f),v[1]||0,-v[0]*sin(f)).normalize(),G=gore(c);p.y+=y*c.s;if(G){G.slash(p,d.clone().setY(d.y+.25).normalize(),.9*big,c.z);G.gash(c.z,p,V(-sin(f),0,-cos(f)),{w:.04*big,l:.3*big,turn:atan2(d.y,v[0]||.01),runs:9,len:.4,raw:3,guts:big>1?2:0,jet:big>1?1.8:.8});for(let i=0;i<2;i++)G.stain(p.x+rnd(-.5,.5),p.z+rnd(-.5,.5),rnd(.12,.28),2,rnd(0,6),1.2)}c.hitFx(p,.7*big);c.snd('hit',.45,rnd(.8,1.1));c.shake(.16*big);return p};
const smoke=(p,n=9)=>{for(let i=0;i<n;i++)X.puff(V(p.x,p.y+.1,p.z),i%3?0x0c0a12:0x3a3450,rnd(.5,1),.6)};
const stand=(c,x,z)=>{c.h.x=x;c.h.z=z;c.h.y=X.ground(x,z)};
const along=(c,w,s=0)=>stand(c,c.h0.x+c.sf*w+c.cf*s,c.h0.z+c.cf*w-c.sf*s);
// he sways where he is hit: a (left, right), back
const reel=(c,k,o={})=>{c.cp={w:sm(c.t/.2),ax:[-.6-.5*k,-.5-.4*k],el:[-.7,-.6],az:[-.2-.2*k,.2+.3*k],tilt:.08-.22*k+(o.tilt||0),hx:-.1-.3*k,jaw:.5+.5*k,tz:.05*sin(c.t*14)*(.4+k),kneel:o.kneel||0}};
const die=(c,d,v,up,guts)=>{c.kill();c.limp(d,v,up);const r=c.z.b.rag;if(r&&r.P)c.after=()=>c.lay();if(guts)lens(.5);c.stop(.06)};

// ---- the ninja: his scenes are laid out of the same blows he fights with. The skeleton of the king makes them, his own body answers (shinobi.js)
const o10=new Array(10).fill(0),LOW=[-.34,.98,.22,-.55,-.16,.82,-.2,.16,.04,.24];
const at=(n,u)=>{const s=NINJA[n];if(!s.f)ready(s);const K=s.k,f=s.f,m=s.m;if(u<K[0][0]){const k=sm(u/K[0][0]);for(let c=0;c<10;c++)o10[c]=LOW[c]+(f[0][c]-LOW[c])*k}else{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],q=cl((u-K[i][0])/h),q2=q*q,q3=q2*q;for(let c=0;c<10;c++)o10[c]=(2*q3-3*q2+1)*f[i][c]+(q3-2*q2+q)*h*m[i][c]+(3*q2-2*q3)*f[i+1][c]+(q3-q2)*h*m[i+1][c]}
  const o=o10,lun=sm(u/(s.hit*.95))*(1-sm((u-.78)/.22));return{p:[o[0],o[1],o[2]],d:[o[3],o[4],o[5]],x:abs(o[3])>.8?[0,1,0]:[1,0,0],l:s.l??1,lh:[.42,1.12,.26],lw:s.l===0?1:0,bo:[o[6],o[7],o[8],o[9]],lun:lun*(s.lu||1)*.8,ff:s.ff||0,up:s.hop?s.hop*max(0,sin(PI*cl((u-.19)/.45))):0,spin:s.spin}};
const low=()=>({p:LOW.slice(0,3),d:LOW.slice(3,6),x:[1,0,0],l:0,lh:[.36,.96,.24],lw:1,bo:LOW.slice(6),lun:.5,ff:1});
// a row of blows in the time of the scene: [name, when it lands, how long it is, the part where it begins and ends]
const row=(t,R)=>{let b=null;for(const r of R){const a=r[1]-NINJA[r[0]].hit*r[2];if(t>=a)b=[r,(t-a)/r[2]]}if(!b||b[1]>1.25)return low();return at(b[0][0],cl(b[1],b[0][3]||0,b[0][4]||1))};
const STORM=[['iai',.62,.44],['kesa',1.10,.46],['mill',1.56,.52],['iai',2.02,.44],['helm',2.86,.86]],SA=[.5,2.5,-2.0,1.2,0],SV=[[-.30,.24],[-.28,.24],[-.28,.24],[-.26,.24],[-.52,2]];
const SHOW=(t,i)=>{const v=SV[i],h=STORM[i][1];return t>h+v[0]&&t<h+v[1]};
const OWN={
 // through him: one line, and he still stands there while the blades are wiped
 npass:{T:3.9,nin:1,warp:[[0,1.1],[.5,.9],[.62,.5],[.70,.10],[.80,.14],[.92,.6],[1.5,.8],[2.0,.5],[2.12,.25],[2.4,.7],[3.9,1.1]],
  K:t=>t<1.9?at('iai',t<.55?.28*sm(t/.5):tk(t,[[.55,.28,'l'],[.72,.43,'l'],[.86,.55],[1.9,.74]])):low(),
  V:(t,c)=>{const w=2.1+.3*c.s,far=c.far||w*2+.4;if(!c.rag){reel(c,sm((t-.70)/.1)*.45);c.near(w,sm(t/.3))}const k=tk(t,[[.55,0],[.86,1,'s']]);along(c,far*k,(.52+.16*c.s)*sin(PI*k)*-c.mir)},
  ev:[[.1,c=>c.roar(.25,1.2)],[.5,c=>{smoke(c.h,10);c.snd('sword',.5,1.4)}],[.62,c=>c.snd('air',.6,1.6)],[.72,c=>{wound(c,[1,.1],0,-.1,1.2);c.snd('sword',.6,.8);c.stop(.05)}],[.88,c=>smoke(c.h,6)],[1.9,c=>c.snd('sword',.3,1.3)],
   [2.1,c=>{const z=c.z,two=/^(walk|run|armor|brute|shaman|gold|chief)$/.test(z.type)&&c.s<2.4;if(two){c.kill();c.waist();c.stop(.05)}else{wound(c,[1,.1],0,-.1,1.5);die(c,[-c.cf*.4,0,c.sf*.4],1.5,.6,1)}c.thud(.8,44);c.snd('cannon',.16,1.1)}],[2.6,c=>{c.thud(.6,48);c.dust(c.z.g.position,6)}]],
  cam:[[0,'two',1.25,1.1,.02,-.02,3.6,3.2,46,44],[.56,'two',1.5,1.62,-.06,-.04,3.6,3.3,50,46],[.95,'face',2.5,2.3,.0,.03,2.4,2.0,40,37],[1.95,'two',1.9,1.75,.04,.08,4.4,4.8,46,48]]},
 // he is gone, and the steel comes from behind
 nback:{T:3.9,nin:1,warp:[[0,1.1],[.4,.8],[.9,.9],[1.3,.8],[1.52,.5],[1.62,.07],[1.72,.12],[1.85,.5],[2.6,.9],[3.9,1.1]],
  K:(t,c)=>{if(t<1.02)return low();const K=at('back',tk(t,[[1.02,.14,'l'],[1.40,.40,'s'],[1.62,.505,'i'],[2.35,.72],[3.0,1]]));K.up=(c.s-1)*.95*tk(t,[[1.0,.8],[1.35,1.15,'o'],[1.62,1],[2.2,.9],[2.7,0]]);return K},
  V:(t,c)=>{const w=1.3+.3*c.s,b=.42+.34*c.s;c.hide=t>.42&&t<1.0;if(!c.rag){reel(c,sm((t-1.6)/.08));c.near(w,sm(t/.25));const a=sm((t-.5)/.2)*sin((t-.5)*6.2)*.8*(1-sm((t-1.3)/.15));c.z.g.rotation.y=c.f+PI+a}if(t<.45)stand(c,c.h0.x,c.h0.z);else if(t>.9){along(c,w+b);c.turn(PI)}},
  ev:[[.4,c=>{smoke(c.h,14);c.snd('air',.5,.7)}],[.62,c=>c.roar(.3,1.3)],[.98,c=>{smoke(c.h,12);c.snd('air',.4,1.3)}],[1.4,c=>c.snd('sword',.5,1.1)],
   [1.62,c=>{const p=c.chest(),G=gore(c);c.snd('hit',.6,.6);c.snd('sword',.5,.7);c.thud(.9,42);c.shake(.4);c.hitFx(p,1,0xc8d0dc,1);if(G){G.wet('pin',p,V(-c.sf*.6,-.3,-c.cf*.6).normalize(),1.1,c.z);G.gash(c.z,p,V(c.sf,.2,c.cf).normalize(),{w:.05,l:.16,turn:.2,runs:9,len:.5,raw:3,guts:0,jet:2})}c.kill();c.stop(.07)}],
   [2.3,c=>{die(c,[-c.sf,0,-c.cf],1.9,.2,1);c.snd('sword',.35,1.2)}],[2.85,c=>{c.thud(.8,40);c.dust(c.z.g.position,8)}]],
  cam:[[0,'two',1.25,1.1,.02,.0,3.5,3.1,46,44],[.5,'face',2.4,2.15,.02,.05,2.3,2.0,42,40],[1.02,'face',2.5,2.25,-.02,-.06,3.0,2.5,46,42],[1.58,'two',1.45,1.3,.06,.03,2.7,2.3,42,38],[2.25,'two',1.2,1.0,.05,.1,3.6,4.2,46,48]]},
 // from every side at once, and the last one from the sky. For the great ones
 nstorm:{T:4.8,nin:1,big:1,warp:[[0,1.1],[.35,.9],[.58,.5],[.64,.22],[.72,.9],[1.06,.5],[1.12,.22],[1.2,.9],[1.52,.5],[1.58,.22],[1.66,.9],[1.98,.5],[2.04,.22],[2.14,.9],[2.5,.55],[2.80,.5],[2.87,.06],[2.97,.12],[3.15,.6],[4.8,1.1]],
  K:(t,c)=>{const K=row(t,STORM);if(t>2.3)K.up=(K.up||0)*(1+.5*(c.s-1))+(c.s-1)*.5*(1-sm((t-2.9)/.3))*sm((t-2.3)/.2);return K},
  V:(t,c)=>{const w=1.5+.35*c.s,R=.72+.42*c.s;let i=0;while(i<4&&t>STORM[i+1][1]+SV[i+1][0])i++;const on=t<.3||SHOW(t,i);c.hide=!on;if(!c.rag){let k=0;for(const r of STORM)if(t>r[1])k=max(k,1-(t-r[1])/.3);reel(c,k,{tilt:.14*sm(t/2.4)});c.near(w,sm(t/.25))}
    if(t>=.3){const a=SA[i],ex=c.h0.x+c.sf*w,ez=c.h0.z+c.cf*w,f=c.f+a+PI;stand(c,ex+sin(f)*R,ez+cos(f)*R);const B=NINJA[STORM[i][0]],u=(t-STORM[i][1])/STORM[i][2]+B.hit;c.turn(a+(B.spin?2*PI*sm((u-.22)/.56):0))}},
  ev:[[.1,c=>c.roar(.3,.9)],[.26,c=>{smoke(c.h,14);c.snd('air',.5,.7)}],...STORM.slice(0,4).flatMap((r,i)=>[[r[1]+SV[i][0]+.02,c=>{smoke(c.h,7);c.snd('sword',.35,rnd(1.1,1.5))}],[r[1],c=>{wound(c,NINJA[r[0]].v,SA[i],i===2?-.35:0)}],[r[1]+.22,c=>smoke(c.h,6)]]).sort((a,b)=>a[0]-b[0]),[2.36,c=>{smoke(c.h,10);c.snd('sword',.5,.8)}],
   [2.86,c=>{wound(c,[.05,-1],0,.1,1.6);die(c,[c.sf,0,c.cf],2.4,.8,1);c.snd('cannon',.3,.8);c.thud(1,36);c.shake(.6);c.ring(3.4);c.dust(c.h,10)}],[3.5,c=>{c.thud(.7,42);c.snd('sword',.3,1.2)}]],
  cam:[[0,'two',1.25,1.05,.05,.02,3.8,3.4,48,46],[.34,'two',1.1,.2,.10,.16,4.0,3.7,50,50],[1.30,'two',.2,-.6,.12,.05,3.7,3.5,50,48],[2.22,'two',1.35,1.15,-.22,-.16,4.2,3.5,52,46],[2.95,'two',1.5,1.9,.02,.10,3.3,4.4,44,48]]},

 // ---- the queen. Her body is led by the acts of the arena (arts.js): c.film says which, at what moment of it, and whom she looks at
 // the grip into his temple, and the bullet after it
 oblank:{T:3.7,ol:1,warp:[[0,1.1],[.3,.9],[.50,.9],[.57,.25],[.68,.6],[1.2,.8],[1.45,.6],[1.53,.05],[1.63,.1],[1.8,.55],[2.6,.9],[3.7,1.1]],K:low,
  V:(t,c)=>{c.film={to:c.head(),aim:1,act:t<.30?null:t<1.02?'whip':t<2.0?'blank':t<3.5?'cool':null,at:t<1.02?t-.30:t<2.0?t-1.22:t-2.0};if(t>=1.02&&t<1.22)c.film.at=0;if(!c.rag){const a=sm((t-.56)/.08),b=sm((t-1.1)/.4);reel(c,a*(1-.5*b));c.z.g.rotation.y=c.z.g.rotation.y;c.near(1.02+.22*c.s+.25*a,sm(t/.28));if(a>0)c.z.g.rotation.y+=.5*a*(1-b)*c.mir}},
  ev:[[.1,c=>c.roar(.25,1.2)],[.56,c=>{const p=c.head(),G=gore(c);c.snd('hit',.5,.8);c.snd('clang',.25,1.2);c.thud(.6,60);c.shake(.25);c.hitFx(p,.7,0xc8d0dc,1);if(G)G.fine(p,V(c.cf*c.mir,.2,-c.sf*c.mir),16,2.6,.5,.8,.03)}],
   [1.52,c=>{const p=c.head();X.olga().fire(p);X.head(c,p);die(c,[c.sf,0,c.cf],3.4,1.2,1);c.thud(.9,46);c.shake(.4)}],[2.05,c=>{c.thud(.7,44);c.dust(c.z.g.position,6);X.olga().say()}]],
  cam:[[0,'two',1.25,1.1,.03,.0,3.3,2.9,46,44],[.34,'face',2.3,2.05,.0,.02,2.1,1.7,40,37],[1.05,'face',1.55,1.4,-.02,.0,2.2,1.7,42,38],[1.62,'two',1.25,1.05,.05,.08,3.2,3.8,46,46],[2.2,.55,.35,.05,2.6,0,1.35,38]]},
 // the whole drum: three off the hip, a turn, two with both hands, the last one slowly
 osix:{T:4.9,ol:1,big:1,warp:[[0,1.1],[.5,.9],[.66,.7],[1.1,.8],[1.3,.7],[1.5,.7],[1.66,.4],[1.80,.5],[1.88,.06],[1.98,.12],[2.2,.6],[3,.9],[4.9,1.1]],K:low,
  V:(t,c)=>{const u=t-.42;c.film={to:c.chest(),aim:1,act:u<0?null:u<1.75?'uolga':t<4.4?'cool':null,at:u<1.75?u:t-2.17};if(!c.rag){let k=0;for(const q of SIX)if(t>q)k=max(k,1-(t-q)/.16);const kn=sm((t-1.35)/.35);reel(c,k,{kneel:kn,tilt:.1*kn});c.near(c.w0,sm(t/.25))}},
  ev:[[.1,c=>{c.roar(.3,.9)}],[.36,c=>c.snd('clang',.16,2)],...[.72,.90,1.08,1.34,1.48].map((q,i)=>[q,c=>{const p=c.chest();p.y+=rnd(-.2,.15)*c.s;p.x+=rnd(-.1,.1)*c.s;X.olga().fire(p);const G=gore(c);c.snd('hit',.3,rnd(.8,1.1));c.shake(.14);if(G){G.gash(c.z,p,V(-c.sf,0,-c.cf),{w:.035,l:.07,turn:rnd(-1,1),runs:6,len:.3,raw:3,guts:0,jet:.9});G.fine(p,V(c.sf,.3,c.cf),10,2.4,.4,.8,.03)}c.hitFx(p,.45,0xffd2a0,1)}]),
   [1.87,c=>{const p=c.head();X.olga().fire(p);X.head(c,p);die(c,[c.sf,0,c.cf],2.6,.8,1);c.thud(1,42);c.shake(.45);c.ring(2.6,c.z.g.position.clone())}],[2.6,c=>{c.thud(.8,40);c.dust(c.z.g.position,9);X.olga().say()}]],
  cam:[[0,'two',1.25,1.1,.05,.03,4.6,4.0,46,44],[.60,.85,.6,.02,2.9,0,1.3,42],[1.20,'two',1.65,1.8,.05,.02,4.0,3.6,46,44],[1.72,'face',2.35,2.2,.0,.02,2.9,2.3,40,36],[2.25,'two',1.6,1.35,.10,.16,5.2,5.9,46,48],[3.1,.5,.3,.05,2.6,0,1.35,38]]},
 // three queens, one shot from each
 othree:{T:4.3,ol:1,warp:[[0,1.1],[.3,.9],[.9,.9],[1.3,.6],[1.60,.5],[1.66,.10],[1.76,.16],[1.95,.6],[3,.9],[4.3,1.1]],K:low,
  V:(t,c)=>{const e=c.z.g.position,w=c.w0,tw=[2.1,-2.1].map(a=>{const f=c.f+PI+a,x=c.ex+sin(f)*(w*.8+.3),z=c.ez+cos(f)*(w*.8+.3);return t>.34&&t<2.9?[x,X.ground(x,z),z,f+PI]:null});
    c.film={to:c.chest(),aim:1,twins:tw,act:t>2.05&&t<3.8?'cool':null,at:t-2.05};if(!c.rag){let k=0;for(const q of[1.30,1.46,1.62])if(t>q)k=max(k,1-(t-q)/.18);reel(c,k);c.near(w,sm(t/.25));c.ex=c.h0.x+c.sf*w;c.ez=c.h0.z+c.cf*w;if(t>.45&&t<1.3)c.z.g.rotation.y+=1.1*sin((t-.45)*7)*sm((t-.45)/.2)}},
  ev:[[.1,c=>c.roar(.25,1.2)],[.34,c=>c.snd('rune',.34,1.35)],...[1.30,1.46].map((q,i)=>[q,c=>{const p=c.chest();X.olga().fire(p,i);c.snd('hit',.3,1);c.shake(.15);const G=gore(c);if(G)G.fine(p,V(i?-c.cf:c.cf,.3,i?c.sf:-c.sf),14,2.6,.5,.8,.03);c.hitFx(p,.5,0xffd2a0,1)}]),
   [1.62,c=>{const p=c.head();X.olga().fire(p);X.head(c,p);die(c,[c.sf,0,c.cf],2.2,.9,1);c.thud(.9,46);c.shake(.4)}],[2.2,c=>{c.thud(.7,44);c.dust(c.z.g.position,7);X.olga().say()}]],
  cam:[[0,'two',1.25,1.1,.05,.06,3.9,3.6,46,46],[.42,'two',1.0,.45,.22,.26,5.2,5.0,48,48],[1.22,'face',1.9,1.7,.04,.05,3.2,2.6,44,40],[1.78,'two',1.3,1.0,.14,.2,5.0,5.6,46,48]]}};
const SIX=[.72,.90,1.08,1.34,1.48];

// ---- the sister: her own blows, laid one after another (ladymoves.js). A record there is in parts of a blow, here in seconds of the scene
const back=(R,t0,T)=>{const s=u=>t0+u*T,o={k:R.k.map(q=>[s(q[0]),...q.slice(1)])};if(R.hop)o.hop=[s(R.hop[0]),s(R.hop[1]),R.hop[2]];if(R.tr)o.tr=[s(R.tr[0]),s(R.tr[1])];if(R.tuck)o.tuck=R.tuck.map(s);if(R.hd)o.hd=R.hd.T.map((u,i)=>[s(u),R.hd.F[i][0]]);for(const n of['sp','fl'])if(R[n])o[n]=R[n].T?R[n].T.map((u,i)=>[s(u),R[n].F[i][0]]):[[s(R[n][0]),0],[s(R[n][1]),R[n][2]]];if(R.st)o.st=R.st.map(q=>[q[0],s(q[1]),s(q[2]),...q.slice(3)]);for(const n of['legs','air'])if(R[n])o[n]=R[n].map(([f,L])=>[f,L.T.map((u,i)=>[s(u),...L.F[i]])]);return o};
// [the blow, which way of doing it, when, how long, until which part of it]
const lay=(T,L,o={})=>{const q=u=>u/T,m={k:[],st:[]};let sp=0,fl=0;L.forEach(([n,i,t0,D,end=1],j)=>{const R=back(MOVES[n][i],t0,D),stop=t0+D*end;m.k.push(...R.k.filter(a=>a[0]<=stop));if(R.st)m.st.push(...R.st.filter(a=>a[2]<=stop));for(const a of['hop','tuck'])if(R[a])m[a]=R[a];for(const a of['legs','air'])if(R[a])m[a]=[...(m[a]||[]),...R[a]];if(R.hd)m.hd=[...(m.hd||[]),...R.hd.filter(a=>a[0]<=stop&&(!m.hd||!m.hd.length||a[0]>m.hd[m.hd.length-1][0]))];if(R.sp){const b=sp;m.sp=[...(m.sp||[[0,0]]),...R.sp.filter(a=>a[0]>0).map(a=>{sp=b+a[1];return[a[0],sp]})]}if(R.fl){const b=fl;m.fl=[...(m.fl||[[0,0]]),...R.fl.map(a=>{fl=b+a[1];return[a[0],fl]})]}});
  m.k.sort((a,b)=>a[0]-b[0]);if(m.k[m.k.length-1][0]<T-.05)m.k.push([T,...m.k[m.k.length-1].slice(1)]);const r={T,tr:o.tr.map(q),k:m.k.map(a=>[q(a[0]),...a.slice(1)])};if(m.st.length)r.st=m.st.map(a=>[a[0],q(a[1]),q(a[2]),...a.slice(3)]);if(m.hop)r.hop=[q(m.hop[0]),q(m.hop[1]),m.hop[2]];if(m.tuck)r.tuck=m.tuck.map(q);if(m.hd)r.hd=m.hd.map(a=>[q(a[0]),a[1]]);for(const n of['sp','fl'])if(m[n])r[n]={c:[...m[n],[T,m[n][m[n].length-1][1]]].map(a=>[q(a[0]),a[1]])};for(const n of['legs','air'])if(m[n])r[n]=m[n].map(([f,K])=>[f,K.map(a=>[q(a[0]),...a.slice(1)])]);return beats(r,'her',0)};
const wait=()=>({p:[-.42,1.05,.2],d:[-.2,-.6,.76],x:[0,1,.3],l:0,lh:[.4,1.2,.3],lw:0,bo:[0,0,0,0],lun:0,ff:0});
const BLOOD=[['right',0,.34,.50],['left',0,.78,.50],['right',1,1.22,.50],['left',1,1.66,.50],['spin',0,2.10,.62],['twin',0,2.72,1.0]],BH=[.575,1.015,1.455,1.895,2.41,3.14,3.385],BV=[[1,-.1],[-1,.2],[1,.6],[-1,.6],[1,0],[.7,-.7],[-.7,.8]];
const HERS_={
 // over his shoulders, lying in the air like the thread of a spindle, and both blades in his back
 hrose:{T:3.7,side:0,warp:[[0,1.2],[.45,1],[.7,.8],[.95,.35],[1.15,.32],[1.35,.8],[1.50,.5],[1.56,.05],[1.66,.1],[1.85,.5],[2.6,.9],[3.7,1.1]],K:wait,
  her:lay(3.7,[['rose',0,.50,1.45],['flick',0,2.45,1.1]],{tr:[.7,1.75]}),
  V:(t,c)=>{const s=c.s,w=1.45+.25*s;if(!c.rag){const a=sm((t-.95)/.1);reel(c,a*(1-.4*sm((t-1.2)/.3)));c.near(w,sm(t/.3))}const k=tk(t,[[.66,0,'l'],[1.50,1,'l']]);along(c,(w+.62+.34*s)*sm(k)*.5+(w+.62+.34*s)*k*.5);c.h.y+=max(0,(s-.8)*1.25)*sin(PI*cl((t-.64)/.90));c.turn(PI*sm((t-1.05)/.45))},
  ev:[[.1,c=>c.roar(.28,1.1)],[.62,c=>{c.snd('air',.5,.9);c.dust(c.h0,5)}],[.96,c=>wound(c,[1,-.1],0,.35)],[1.12,c=>wound(c,[-1,-.1],0,.3)],[1.25,c=>wound(c,[1,-.2],PI,.2)],
   [1.56,c=>{wound(c,[.1,-1],PI,0,1.5);die(c,[-c.sf,0,-c.cf],2.2,.5,1);c.thud(1,40);c.snd('cannon',.2,.9);c.shake(.5);c.dust(c.h,8)}],[2.15,c=>{c.thud(.7,44);c.dust(c.z.g.position,8)}],[2.5,c=>{c.snd('sword',.35,1.3);X.her()}]],
  cam:[[0,'two',1.3,1.15,.03,.0,3.9,3.5,46,46],[.58,'two',1.4,1.5,-.20,-.24,4.4,4.0,54,52],[1.30,'two',1.55,1.7,-.02,.02,3.6,2.9,46,42],[1.95,'her',.5,.25,-.08,-.12,3.1,2.5,44,42]]},
 // round him in seven steps, a wound for every one. For the great ones
 hblood:{T:4.9,big:1,side:0,warp:[[0,1.2],[.5,.95],[.58,.45],[.66,.9],[.98,.9],[1.02,.45],[1.1,.9],[1.42,.9],[1.46,.45],[1.54,.9],[1.86,.9],[1.90,.45],[1.98,.9],[2.38,.8],[2.42,.35],[2.52,.8],[3.1,.7],[3.15,.3],[3.24,.6],[3.37,.3],[3.40,.05],[3.50,.1],[3.7,.6],[4.9,1.1]],K:wait,
  her:lay(4.9,BLOOD,{tr:[.45,3.6]}),
  V:(t,c)=>{const s=c.s,w=1.25+.3*s,R=.85+.36*s;if(!c.rag){let k=0;for(const q of BH)if(t>q)k=max(k,1-(t-q)/.28);reel(c,k,{tilt:.16*sm(t/3)});c.near(w,sm(t/.3))}const a=2*PI*tk(t,[[.35,0,'l'],[3.05,1,'l']]),r=w+(R-w)*sm(t/.5),f=c.f+PI+a,ex=c.h0.x+c.sf*w,ez=c.h0.z+c.cf*w;stand(c,ex+sin(f)*r,ez+cos(f)*r);c.turn(a)},
  ev:[[.1,c=>c.roar(.3,.9)],...BH.slice(0,6).map((q,i)=>[q,c=>{wound(c,BV[i],2*PI*cl((q-.35)/2.7),[.1,-.05,.15,-.15,-.3,.1][i],i>3?1.2:.9);c.snd('sword',.35,rnd(1,1.4))}]),
   [3.385,c=>{wound(c,BV[6],0,0,1.6);die(c,[c.sf,0,c.cf],2.2,.9,1);c.snd('cannon',.24,.9);c.thud(1,38);c.shake(.55);c.ring(3)}],[3.95,c=>{c.thud(.8,42);c.dust(c.z.g.position,9);X.her()}]],
  cam:[[0,'two',1.3,1.1,.06,.04,4.0,3.6,48,46],[.5,'two',1.1,-.2,.14,.22,3.9,3.7,50,50],[1.95,'two',-.3,-1.1,.06,.12,3.7,3.5,48,48],[2.95,'two',1.35,1.5,.0,.02,3.4,3.0,46,42],[3.55,'two',1.6,1.25,.10,.18,4.2,4.9,46,48]]}};
Object.assign(SC,OWN,HERS_);
Object.assign(NAMES,{npass:'Росчерк тени',nback:'Из тени',nstorm:'Тысяча теней',oblank:'В упор',osix:'Шесть пуль',othree:'Три королевы',hrose:'Кровавая роза',hblood:'Кровавый танец'});
// they have no words of hers inside (finish.js would let Liv speak for all three)
for(const k in{...OWN,...HERS_})LINES[k]=LINES[k]||['.'];

// ===== when. The same measure as for the king (warends.js): great ones, the last one of a wave, a strong one who stands alone; never in a crowd, never half dead, and not soon again
export function makeTrio(x){X=x;const {S,hero}=X;let wait=20,last=null;const no=/^(blob|blobs|ghost|flyer|hound|ram|troll|queen|raven|sandk|siren|rootk|dragon|serp|harald|spider)$/,strong=/^(brute|armor|shield|gold|shaman)$/;
  const gap=z=>hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z);
  const free=(z,a,d)=>{const p=z.g.position,f=atan2(p.x-hero.position.x,p.z-hero.position.z)+a;for(let q=.6;q<=d;q+=.6)if(!X.free(p.x+sin(f)*q,p.z+cos(f)*q))return false;return true};
  const fits=z=>{const s=z.g.scale.x,l=[],d=gap(z),big=z.type==='boss'||z.chief||s>1.4;if(s>2.7||no.test(z.type)||z.alt||z.hide||z.cine||!z.b||!z.b.M||z.T.fly||z.tt==='stump')return l;const round=()=>[1,2.1,3.14,-2.1,-1].every(a=>free(z,a,1+.45*s));
    if(S.she===1&&d<4){if(big&&round())l.push('hblood');if(free(z,0,1.6+.4*s))l.push('hrose')}
    if(S.she===3&&d<4.5){if(big&&round())l.push('nstorm');if(free(z,0,2.7+.3*s))l.push('npass');if(free(z,0,.8+.4*s))l.push('nback')}
    if(S.she===2){if(d<2.4+.4*s&&s<1.9)l.push('oblank');if(d>2.2&&d<9)l.push('osix');if(d>1.8&&d<6&&X.olga().left<=0&&free(z,1,2)&&free(z,-1,2))l.push('othree')}return l};
  const pick=z=>{if(!S.she||S.isle||X.net())return null;const big=z.type==='boss'||z.chief,end=X.lastOne(),near=X.foes(7).length,lone=strong.test(z.type)&&near<3;if(!big&&!end&&!lone)return null;if(S.hp<X.maxHp()*.3||near>(big?8:4)||wait>0&&!(big&&wait<25))return null;
    if(random()>(big?.8:end?.5:.22)*(X.mode()===1?.5:1))return null;let l=fits(z);if(l.length>1)l=l.filter(k=>k!==last);if(!l.length)return null;last=l[random()*l.length|0];wait=45+random()*25;return last};
  return{fits,pick,
    // for the two who have no blows of the king: n is the harm that is about to be done
    offer(z,n){if(S.she<2||S.cine||S.hshot||z.dead||X.mode()>1||X.shin().dancing)return false;if(z.hp>n*(z.T.plate?.7:1)+(z.type==='boss'||z.chief?z.max*.06:0))return false;if(!X.can())return false;const k=pick(z);return !!k&&this.start(k,z,n)},
    start(k,z,n){const d=gap(z);if(!X.start(k,z,n))return false;const c=S.cine;c.w0=cl(d,2.4+.3*c.s,8.5);c.head=()=>{const p=boneAt(z,BONE.HEA,V());p.y+=.09*c.s;return p};if(S.she===2){X.olga().hush();c.film={to:c.chest(),aim:1}}return true},
    step(dt){wait-=dt},reset(){wait=20;last=null},get wait(){return wait},set wait(v){wait=v}}}
