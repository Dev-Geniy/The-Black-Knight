// ===== the way of the arrows on the island: the shortest one by the roads and round whatever stands there.
// Two fields of distance grow from the goal. The far one has squares of six metres and knows only the land: roads, slopes, water. The near one, 105 metres round the hero, knows every house,
// fence, tree and stone. Whoever stands in the near field only has to go down it, so a turn aside costs nothing, and both fields grow a little every frame (BUDGET ms).
// WALLS: what is a wall for the eye, though nothing stops there (a mesh with userData.line, points of the world). ROCK: a cave that says by itself where one can stand
export const WALLS=new Set(),ROCK={f:null,t:0};
export const rock=f=>{ROCK.f=f;ROCK.t=performance.now()};
const {hypot,min,max,floor,abs,round,ceil}=Math,INF=1e9,HARD=400,BUDGET=1.3,FN=512,FC=6,N=150,C=.7,R=.64,SOFT=.95,GRASS=1.65;
class Heap{constructor(){this.k=[];this.v=[];this.n=0}
  push(k,v){let i=this.n++;while(i){const p=i-1>>1;if(this.k[p]<=k)break;this.k[i]=this.k[p];this.v[i]=this.v[p];i=p}this.k[i]=k;this.v[i]=v}
  pop(){const v=this.v[0],n=--this.n,k=this.k[n],w=this.v[n];let i=0;for(;;){let m=2*i+1;if(m>=n)break;if(m+1<n&&this.k[m+1]<this.k[m])m++;if(this.k[m]>=k)break;this.k[i]=this.k[m];this.v[i]=this.v[m];i=m}this.k[i]=k;this.v[i]=w;return v}}
// the corners of a line become bends, as wide as the place allows. ok(x,z): can one walk there
export function bends(P,ok,T=2.6){const O=[P[0]];for(let i=1;i<P.length-1;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],[cx,cz]=P[i+1],l=hypot(ax-bx,az-bz),m=hypot(cx-bx,cz-bz);if(l<1e-3||m<1e-3)continue;let t=min(T,l*.48,m*.48),Q=null;
    for(let k=0;k<3&&!Q;k++,t/=2){const p=[bx+(ax-bx)/l*t,bz+(az-bz)/l*t],q=[bx+(cx-bx)/m*t,bz+(cz-bz)/m*t],L=[];for(let j=0;j<=6;j++){const u=j/6,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;L.push([p[0]*a+bx*b+q[0]*c,p[1]*a+bz*b+q[1]*c])}if(L.every(o=>ok(o[0],o[1])))Q=L}
    if(Q)O.push(...Q);else O.push(P[i])}O.push(P[P.length-1]);return O}
// X: ISL, KIND, fl() the trees, pl() the places, keep(p,r) the castle pushes
export function makeGps(X){const {ISL,KIND}=X;
  const inRock=()=>ROCK.f&&performance.now()-ROCK.t<600;
  // what a metre of land costs
  const land=(x,z,p)=>{if(ISL.HO.f&&ISL.HO.f(x,z)!==undefined)return GRASS;let c=GRASS-(GRASS-1)*min(1,p*1.7);const s=ISL.slopeAt(x,z),d=ISL.water(x,z)-ISL.Hq(x,z);if(p<.25){c+=s*s*1.6;if(s>1.15)c+=60}if(d>1.5)c+=p>.4?.6:3.2;else if(d>.25&&p<.4)c+=1.1;if(hypot(x+300,z-770)<104)c+=200;return c};
  // ---- the far field
  const FD=new Float32Array(FN*FN),FK=new Float32Array(FN*FN);let far=null;
  const fi=(x,z)=>max(0,min(FN-1,floor(z/FC+FN/2)))*FN+max(0,min(FN-1,floor(x/FC+FN/2))),fx=i=>(i%FN+.5-FN/2)*FC,fz=i=>(floor(i/FN)+.5-FN/2)*FC;
  const fcost=i=>{let c=FK[i];if(c)return c;const x=fx(i),z=fz(i),p=max(ISL.pathAt(x-1.5,z-1.5),ISL.pathAt(x+1.5,z-1.5),ISL.pathAt(x-1.5,z+1.5),ISL.pathAt(x+1.5,z+1.5));c=land(x,z,p);if(p<.3)c+=.35*min(1,ISL.wood(0,x,z)+ISL.wood(1,x,z)+ISL.wood(2,x,z)+ISL.wood(3,x,z));return FK[i]=c+(FW.get(i)||0)};
  // walls as the far field sees them: a square with a wall in it is dear to cross, one with a gate is not
  const FW=new Map();function walls(){for(const i of FW.keys())FK[i]=0;FW.clear();const door=new Set(),pl=X.pl(),seg=(x0,z0,x1,z1,c)=>{const n=max(1,ceil(hypot(x1-x0,z1-z0)/2));for(let k=0;k<=n;k++){const i=fi(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n);FW.set(i,max(FW.get(i)||0,c))}};
    for(const b of pl.box){const [x,z,hx,hz,c,s]=b;if(b.door){door.add(fi(x,z));continue}if(hx<0)continue;const l=max(hx,hz),ux=hx>hz?c:s,uz=hx>hz?-s:c;seg(x-ux*l,z-uz*l,x+ux*l,z+uz*l,l>6||min(hx,hz)<.6?26:7)}
    for(const [P] of pl.fences||[])for(let q=1;q<P.length;q++)seg(...P[q-1],...P[q],12);for(const m of WALLS){let o=m;while(o.parent)o=o.parent;if(o.isScene)for(let q=1,P=m.userData.line;q<P.length;q++)seg(...P[q-1],...P[q],26)}
    const q=X.castle&&X.castle();if(q)for(let a=-18;a<=18;a+=FC)for(let b=-18;b<=18;b+=FC){const p={x:q[0]+a,z:q[1]+b};if(X.keep(p,.5)){const i=fi(q[0]+a,q[1]+b);FW.set(i,26)}}
    for(const i of door)FW.delete(i);for(const i of FW.keys())FK[i]=0}
  function farStart(g){walls();FD.fill(INF);far={x:g[0],z:g[1],h:new Heap(),done:0};const i=fi(...g);FD[i]=0;far.h.push(0,i)}
  // grows until everything up to 60 metres behind the hero is known
  function* farGrow(q){const h=far.h;let n=0;while(h.n){const want=FD[fi(q.x,q.z)];if(h.k[0]>want+110)return;const k=h.k[0],i=h.pop();if(k>FD[i]+1e-3)continue;const x=i%FN,y=floor(i/FN),c=fcost(i);
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b||x+a<0||y+b<0||x+a>=FN||y+b>=FN)continue;const j=i+b*FN+a,d=k+(c+fcost(j))*.5*FC*(a&&b?1.4142:1);if(d<FD[j]-1e-3){FD[j]=d;h.push(d,j)}}
      if(!(++n&31))yield}}
  const farAt=(x,z)=>{const u=x/FC+FN/2-.5,v=z/FC+FN/2-.5,i=floor(u),j=floor(v),a=u-i,b=v-j;if(i<0||j<0||i>FN-2||j>FN-2)return INF;const o=j*FN+i,p=FD[o],q=FD[o+1],r=FD[o+FN],s=FD[o+FN+1];return max(p,q,r,s)>=INF?INF:(p*(1-a)+q*a)*(1-b)+(r*(1-a)+s*a)*b};
  // ---- the near field: two of them, one is read while the other grows
  const mk=()=>({K:new Float32Array(N*N),D:new Float32Array(N*N),F:new Int32Array(N*N),x0:0,z0:0,g:null,ok:false});let A=mk(),B=mk();
  const cx=(f,i)=>(f.x0+i%N+.5)*C,cz=(f,i)=>(f.z0+floor(i/N)+.5)*C,at=(f,x,z)=>{const i=floor(x/C)-f.x0,j=floor(z/C)-f.z0;return i<0||j<0||i>=N||j>=N?-1:j*N+i};
  const costAt=(f,x,z)=>{const i=at(f,x,z);return i<0?HARD:f.K[i]};
  // a mark on the squares nearer than r to something: dist(x,z) is the distance to its side
  function stamp(f,x,z,ext,dist,soft=1){const i0=max(0,floor((x-ext-R-SOFT)/C)-f.x0),i1=min(N-1,floor((x+ext+R+SOFT)/C)-f.x0),j0=max(0,floor((z-ext-R-SOFT)/C)-f.z0),j1=min(N-1,floor((z+ext+R+SOFT)/C)-f.z0);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*N+i,d=dist((f.x0+i+.5)*C,(f.z0+j+.5)*C)-R;if(d<=0)f.K[o]=HARD;else if(d<SOFT&&f.K[o]<HARD)f.K[o]+=soft*(1-d/SOFT)*1.6}}
  const disc=(f,x,z,r,s)=>stamp(f,x,z,r,(a,b)=>hypot(a-x,b-z)-r,s),bar=(f,x0,z0,x1,z1,w)=>{const ux=x1-x0,uz=z1-z0,l=ux*ux+uz*uz||1;stamp(f,(x0+x1)/2,(z0+z1)/2,Math.sqrt(l)/2+w,(a,b)=>{const t=max(0,min(1,((a-x0)*ux+(b-z0)*uz)/l));return hypot(a-x0-ux*t,b-z0-uz*t)-w})};
  const lane=(f,P,w)=>{for(let q=1;q<P.length;q++){const [x0,z0]=P[q-1],[x1,z1]=P[q],n=max(1,ceil(hypot(x1-x0,z1-z0)/.5));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;for(let a=-w;a<=w;a+=C)for(let b=-w;b<=w;b+=C){const o=at(f,x+a,z+b);if(o>=0&&f.K[o]>1&&f.K[o]<4)f.K[o]=1}}}};
  let castle=null,castleT=0;
  function* survey(f,h){const K=f.K,cave=inRock()?ROCK.f:null;if(cave){for(let i=0;i<N*N;i++){K[i]=cave(cx(f,i),cz(f,i))?1:HARD;if(!(i&255))yield}/* keep off the rock a little */for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const o=j*N+i;if(K[o]===1&&max(K[o-1],K[o+1],K[o-N],K[o+N])===HARD)K[o]=2.2}return}
    for(let i=0;i<N*N;i++){const x=cx(f,i),z=cz(f,i);K[i]=land(x,z,ISL.pathAt(x,z));if(!(i&127))yield}
    const pl=X.pl(),fl=X.fl(),mx=(f.x0+N/2)*C,mz=(f.z0+N/2)*C,W=N*C/2+4,near=(x,z,r=0)=>abs(x-mx)<W+r&&abs(z-mz)<W+r;
    for(const [P,w] of pl.lanes||[])if(near(...P[0],30))lane(f,P,w);yield;
    for(const b of pl.box){const [x,z,hx,hz,c,s]=b;if(b.door||hx<0||!near(x,z,max(hx,hz)))continue;stamp(f,x,z,hypot(hx,hz),(a,q)=>{const u=abs(c*(a-x)-s*(q-z))-hx,v=abs(s*(a-x)+c*(q-z))-hz;return u<0&&v<0?max(u,v):hypot(max(u,0),max(v,0))})}yield;
    for(const [P] of pl.fences||[])for(let q=1;q<P.length;q++)if(near(...P[q],6))bar(f,...P[q-1],...P[q],.06);
    for(const m of WALLS){let o=m;while(o.parent)o=o.parent;if(!o.isScene){if(m.userData.stood)WALLS.delete(m);continue}m.userData.stood=1;const P=m.userData.line;for(let q=1;q<P.length;q++)if(near(...P[q],10))bar(f,...P[q-1],...P[q],.22)}yield;
    let n=0;for(const [x,z,r,top] of fl.solid)if(r>0&&near(x,z,r)&&ISL.Hq(x,z)<top)disc(f,x,z,r);yield;
    const CS=48;for(let a=floor((mx-W)/CS);a<=floor((mx+W)/CS);a++)for(let b=floor((mz-W)/CS);b<=floor((mz+W)/CS);b++){const k=(a+64)*256+b+64,c=fl.cell(k),t=c.t;yield;for(let q=0;q<t.length;q+=8)if(!fl.dead.has(k*128+t[q+7])&&near(t[q],t[q+2])){disc(f,t[q],t[q+2],KIND[t[q+6]].r*t[q+3]*.85,.6);if(!(++n&7))yield}
      for(const s of c.r)if(s[5]*(s[0]===2?1.6:1)>.75&&near(s[1],s[3])){disc(f,s[1],s[3],min(s[4],s[6])*.78,.6);if(!(++n&7))yield}}
    // the castle knows its walls and gates itself
    const q=X.castle&&X.castle();if(q&&near(q[0],q[1],22)){if(!castle||performance.now()-castleT>20000){castle=new Map();castleT=performance.now()}const p={x:0,z:0};for(let i=0;i<N*N;i++){const x=cx(f,i),z=cz(f,i);if(abs(x-q[0])>22||abs(z-q[1])>22)continue;const key=(f.x0+i%N)*8192+f.z0+floor(i/N);let v=castle.get(key);if(v===undefined){p.x=x;p.z=z;v=X.keep(p,.5)?1:0;castle.set(key,v);if(!(castle.size&7))yield}if(v)K[i]=HARD}}}
  function* nearGrow(f,g){const {K,D,F}=f;D.fill(INF);F.fill(-1);const H=new Heap(),gi=at(f,...g);
    if(gi>=0){/* a man, a tree or a well stands on the goal itself: the line ends at the nearest free places round it */const L=[];if(K[gi]<HARD)L.push([0,gi]);else{const a=gi%N,b=floor(gi/N);for(let j=max(0,b-12);j<=min(N-1,b+12);j++)for(let i=max(0,a-12);i<=min(N-1,a+12);i++){const o=j*N+i;if(K[o]<HARD)L.push([hypot(i-a,j-b)*C,o])}/* never to the other side of a wall he would stand before: an enemy beats on the stakes from without, so the way leads out through the gate */const G={x:g[0],z:g[1]},S_=X.pl().between&&L.filter(([,o])=>!X.pl().between(G,{x:cx(f,o),z:cz(f,o)},1));if(S_&&S_.length&&S_.length<L.length)L.splice(0,L.length,...S_);L.sort((p,q)=>p[0]-q[0]);const m=L.length?L[0][0]+1.2:0;while(L.length&&L[L.length-1][0]>m)L.pop();if(!L.length)L.push([0,gi])}
      for(const [d,o] of L){D[o]=d*2;F[o]=-2;H.push(d*2,o)}}
    const border=()=>{for(let i=0;i<N;i++)for(const o of[i,(N-1)*N+i,i*N,i*N+N-1]){if(F[o]===-2)continue;const d=farAt(cx(f,o),cz(f,o));if(d<INF&&d<D[o]){D[o]=d;F[o]=-3;H.push(d,o)}}};
    const grow=function*(){let n=0;while(H.n){const k=H.k[0],i=H.pop();if(k>D[i]+1e-3)continue;const x=i%N,y=floor(i/N);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b||x+a<0||y+b<0||x+a>=N||y+b>=N)continue;const j=i+b*N+a;if(a&&b&&(K[i+a]>=HARD||K[i+b*N]>=HARD)&&K[i]<HARD)continue;const d=k+(K[i]+K[j])*.5*C*(a&&b?1.4142:1);if(d<D[j]-1e-4){D[j]=d;F[j]=i;H.push(d,j)}}if(!(++n&63))yield}};
    if(gi<0){border();yield* grow();return}
    // a goal within this square: the near field alone. Only when the way to it is open and yet long (a gorge, a river, a long wall) may the line leave the square
    yield* grow();if(inRock())return;let i=at(f,...f.at);if(D[i]<4.2*hypot(f.at[0]-g[0],f.at[1]-g[1])+30)return;while(F[i]>=0){if(K[i]>=HARD)return;i=F[i]}border();yield* grow()}
  // ---- the line for the eye: down the field, pulled straight where that costs nothing more, bent softly at the corners, and never through a wall
  function line(f,h,g){let i=at(f,h.x,h.z);if(i<0)return null;
    /* he leans on a wall, and his own square counts as rock: the line begins at the nearest free one on his side */if(f.D[i]>=INF||f.K[i]>=HARD){const a=i%N,b=floor(i/N),pl=X.pl();let m=INF,to=-1;for(let y=max(0,b-4);y<=min(N-1,b+4);y++)for(let x=max(0,a-4);x<=min(N-1,a+4);x++){const o=y*N+x,s=hypot(x-a,y-b)*4+f.D[o];if(f.K[o]>=HARD||f.D[o]>=INF||s>=m||pl.between&&pl.between(h,{x:cx(f,o),z:cz(f,o)},1))continue;m=s;to=o}if(to>=0)i=to;else if(f.D[i]>=INF)return null}
const I=[i];let l=0;while(f.F[i]>=0&&l<62){const j=f.F[i];l+=hypot(i%N-j%N,floor(i/N)-floor(j/N))*C;i=j;I.push(i)}const end=f.F[i];
    let n=I.length,cut=false;for(let k=0;k<n;k++)if(f.K[I[k]]>=HARD&&k*C>1.6){n=k;cut=true;break}
    const P=I.slice(0,n).map(o=>[cx(f,o),cz(f,o)]),run=(p,q)=>{const d=hypot(q[0]-p[0],q[1]-p[1]),m=max(1,ceil(d/(C*.5)));let s=0;for(let k=0;k<m;k++){const c=costAt(f,p[0]+(q[0]-p[0])*(k+.5)/m,p[1]+(q[1]-p[1])*(k+.5)/m);if(c>=HARD)return INF;s+=c}return s*d/m};
    if(!P.length)return null;P[0]=[h.x,h.z];const there=end===-2&&!cut;if(there&&hypot(P[n-1][0]-g[0],P[n-1][1]-g[1])<1.2){if(n>1)P[n-1]=[...g];else P.push([...g])}
    const O=[P[0]];let a=0;while(a<P.length-1){let b=min(P.length-1,a+34);for(;b>a+1;b--){if(run(P[a],P[b])<=(f.D[I[a]]-f.D[I[b]])*1.015+.12)break}O.push(P[b]);a=b}
    return{P:bends(O,(x,z)=>costAt(f,x,z)<HARD),there,cut}}
  // ---- frame by frame
  let job=null,goal=null,L=null,old=null,mix=1,trav=0,sig='',sigT=0,T=0,lastG=0;const len=P=>{let l=0;for(let i=1;i<P.length;i++)l+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l};
  const sign=()=>{const pl=X.pl(),fl=X.fl();let s=0;for(const b of pl.box)s+=b[2]+(b.door?.5:0);for(const m of WALLS)if(m.parent)s+=.01;return pl.box.length+'/'+s.toFixed(2)+'/'+fl.dead.size+'/'+fl.solid.length+(inRock()?'r':'')};
  function* build(h,g){if(!far||hypot(far.x-g[0],far.z-g[1])>8)farStart(g);if(!inRock())yield* farGrow(h);const f=B;f.ok=false;f.x0=floor(h.x/C)-N/2;f.z0=floor(h.z/C)-N/2;f.g=[...g];f.at=[h.x,h.z];yield* survey(f,h);yield* nearGrow(f,g);f.ok=true;B=A;A=f;L&&(L.stale=1)}
  function reset(){job=null;goal=null;L=old=null;A.ok=false;far=null;castle=null}
  function path(dt,h,g){T+=dt;const now=performance.now();if(goal&&hypot(goal[0]-g[0],goal[1]-g[1])>8){A.ok=false;job=null;L=old=null}goal=[g[0],g[1]];
    if((sigT-=dt)<=0){sigT=.5;const s=sign();if(s!==sig){sig=s;A.sig=0;far=null}}
    if(!job&&(!A.ok||A.sig===0||hypot(A.at[0]-h.x,A.at[1]-h.z)>11||hypot(A.g[0]-g[0],A.g[1]-g[1])>1.2&&T-lastG>.4)){A.sig=1;lastG=T;job=build(h,goal)}
    if(job){const t=performance.now();do{if(job.next().done){job=null;break}}while(performance.now()-t<BUDGET)}
    if(!A.ok)return null;
    // the line stays where it lies while he walks along it; it is laid anew when he leaves it, when it runs out or when the field has changed
    let off=INF;if(L){const P=L.P;let bi=1,bt=0,s=0;for(let i=1,l=0;i<P.length&&l<9;i++){const [ax,az]=P[i-1],ux=P[i][0]-ax,uz=P[i][1]-az,m=ux*ux+uz*uz||1e-6,t=max(0,min(1,((h.x-ax)*ux+(h.z-az)*uz)/m)),d=hypot(ax+ux*t-h.x,az+uz*t-h.z);if(d<off-1e-4){off=d;bi=i;bt=t;s=l+t*Math.sqrt(m)}l+=Math.sqrt(m)}
      if(off<1.4){const [ax,az]=P[bi-1],[bx,bz]=P[bi];L.P=[[ax+(bx-ax)*bt,az+(bz-az)*bt],...P.slice(bi)];trav+=s;L.l-=s}}
    if(!L||L.stale||off>=1.4||!L.there&&!L.cut&&L.l<40&&hypot(A.at[0]-h.x,A.at[1]-h.z)<12&&T-L.t>.5){const n=line(A,h,g);if(n){n.t=T;n.l=len(n.P);if(L&&off<6){old=L.P;mix=0}else{old=null;mix=1}L=n}else if(L)L.stale=0;else return null}
    // from his feet to the line
    if(mix<1&&(mix+=dt/.4)>=1)old=null;const lay=P=>{const O=[[h.x,h.z]];let l=0;for(let i=1;i<P.length;i++){const m=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);l+=m;if(l>1.6||i===P.length-1)O.push(P[i])}return O};
    return{P:lay(L.P),old:old&&lay(old),mix,trav,there:L.there}}
  return{path,reset,get field(){return A},get far(){return far},costAt:(x,z)=>costAt(A,x,z),HARD}}
