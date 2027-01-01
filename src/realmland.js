// ===== «Два королевства»: where a match is played, in numbers only (no picture, no three.js), so that two computers find the same places from one seed.
// The island is that of the campaign. From the seed two castles get places anywhere on it, each with wood, stone and gold of its own near by. Nothing leads from one to the other:
// no road is laid, and which way a gate looks says nothing. isl: the numbers of the island (isle.js nums(); realm.test.mjs reads them from isle/data.json)
const {sin,cos,hypot,PI,min,max,atan2,abs,floor,ceil,round,sqrt}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const N=1024,CELL=3,G=4,Q=12,M=256;// the net of heights, the net of ways, the coarse net on which places are looked for
export const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// where the castle's own things are, in its own measure: the gate looks along +v
export const KEEP={wall:26,gate:26.5,door:13.2,yard:19},NEAR=600,FAR=1700;// how many metres of way lie between the castles
const DEEP=1.15,STEEP=.8,bil=(A,x,z,k=1)=>{const fx=cl(x/CELL+N/2,1,N-2.001),fz=cl(z/CELL+N/2,1,N-2.001),i=fx|0,j=fz|0,a=fx-i,b=fz-j,o=j*N+i;return((A[o]*(1-a)+A[o+1]*a)*(1-b)+(A[o+N]*(1-a)+A[o+N+1]*a)*b)*k};
const heap=()=>{const D=[],C=[];return{get n(){return D.length},get top(){return D[0]},push(d,c){let i=D.length;D.push(d);C.push(c);while(i){const p=i-1>>1;if(D[p]<=d)break;D[i]=D[p];C[i]=C[p];i=p}D[i]=d;C[i]=c},pop(){const c=C[0],d=D.pop(),e=C.pop(),n=D.length;if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&D[k+1]<D[k])k++;if(D[k]>=d)break;D[i]=D[k];C[i]=C[k];i=k}D[i]=d;C[i]=e}return c}}};
// the net of ways: the whole island in cells of 4 metres. 1 in `no`: nobody walks there; cost: how dear a step is
const W=738,X0=-1476,C=(x,z)=>{const i=round((x-X0)/G),j=round((z-X0)/G);return i<0||j<0||i>=W||j>=W?-1:j*W+i},cx=c=>c%W*G+X0,cz=c=>floor(c/W)*G+X0;
function net(isl,Y,c,no,cost){const x=cx(c),z=cz(c),y=Y(x,z),s=hypot(Y(x+G,z)-Y(x-G,z),Y(x,z+G)-Y(x,z-G))/(2*G);no[c]=s>STEEP||y<-1.2||y<60&&isl.water(x,z)-y>DEEP||hypot(x+300,z-770)<112?1:0;cost[c]=1+(bil(isl.P,x,z)>5?0:.3)+s*1.4}
// ---- what is the same for every match: where one can walk, and where a castle could stand
const KNOWN=new WeakMap();function survey(isl){let V=KNOWN.get(isl.hg);if(V)return V;const X=c=>(c%M-M/2)*Q,Z=c=>(floor(c/M)-M/2)*Q,h=new Float32Array(M*M),walk=new Uint8Array(M*M),slope=(x,z)=>hypot(bil(isl.hg,x+CELL,z)-bil(isl.hg,x-CELL,z),bil(isl.hg,x,z+CELL)-bil(isl.hg,x,z-CELL))/(2*CELL);
 const wet=(x,z)=>isl.water(x,z)-bil(isl.hg,x,z);for(let c=0;c<M*M;c++){const x=X(c),z=Z(c);h[c]=bil(isl.hg,x,z);if(h[c]<-3||max(abs(x),abs(z))>1470)continue;walk[c]=wet(x,z)<DEEP&&slope(x,z)<STEEP&&hypot(x+300,z-770)>112?1:0}
 // the greatest piece of land that can be walked without swimming
 const part=new Int32Array(M*M);let best=0,bn=0,id=0;for(let s=0;s<M*M;s++){if(!walk[s]||part[s])continue;id++;const S=[s];part[s]=id;let n=0;while(S.length){const c=S.pop();n++;for(const e of[c-1,c+1,c-M,c+M])if(walk[e]&&!part[e]){part[e]=id;S.push(e)}}if(n>bn){bn=n;best=id}}
 // flat enough for a castle with its yard, dry, and away from every place of the campaign
 const good=[];for(let j=8;j<M-8;j+=2)for(let i=8;i<M-8;i+=2){const c=j*M+i;if(part[c]!==best||h[c]<3.5||h[c]>190)continue;const x=X(c),z=Z(c);if(isl.places.some(p=>hypot(x+p.e,z-p.n)<(p.id==='castle'?300:p.id==='village'?170:(p.flat||p.r||20)+78))||hypot(x-800,z+640)<190)continue;let lo=1e9,hi=-1e9,dry=1;for(let b=-36;b<=36&&dry;b+=9)for(let a=-36;a<=36;a+=9){const y=bil(isl.hg,x+a,z+b);lo=min(lo,y);hi=max(hi,y);if(y<2.4||isl.water(x+a,z+b)>y-.9){dry=0;break}}if(!dry||hi-lo>13)continue;good.push({x,z,c})}
 const no=new Uint8Array(W*W),cost=new Float32Array(W*W),Y=(x,z)=>bil(isl.hg,x,z);for(let c=0;c<W*W;c++)net(isl,Y,c,no,cost);
 /* what stands on the island already: nobody walks through the houses and the stones of the campaign's places */for(const p of isl.places){const r=(p.flat||p.r||20)*.8;for(let b=-r;b<=r;b+=G)for(let a=-r;a<=r;a+=G){const c=C(-p.e+a,p.n+b);if(c>=0&&hypot(a,b)<r)no[c]=1}}
  /* 1: a wood, 2: rocks or scree beside which one can stand */const rich=new Uint8Array(M*M),rock=[];for(let c=M+1;c<M*M-M-1;c++){if(part[c]!==best)continue;const x=X(c),z=Z(c);if(isl.places.some(p=>hypot(x+p.e,z-p.n)<(p.flat||p.r||20)+20)||no[C(x,z)])continue;if(isl.wood(0,x,z)+isl.wood(1,x,z)+isl.wood(2,x,z)>.42)rich[c]=1;if(h[c]>1.5&&(isl.scree(x,z)>.5||[c-1,c+1,c-M,c+M].some(e=>h[e]>h[c]+5&&slope(X(e),Z(e))>.95))){rich[c]|=2;rock.push(c)}}
 V={rich,rock,no,cost,X,Z,h,walk,part,best,good,slope,wet,bn};KNOWN.set(isl.hg,V);return V}
// how long the way is from a cell to all the others, on the coarse net
function ways(V,g,lim){const D=new Float32Array(M*M).fill(1e9),q=heap();D[g]=0;q.push(0,g);while(q.n){const d=q.top,c=q.pop();if(d>D[c]||d>lim)continue;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=c+a+b*M;if(e===c||!V.walk[e]||a&&b&&(!V.walk[c+a]||!V.walk[c+b*M]))continue;const n=Math.fround(d+Q*(a&&b?1.414:1)*(1+.6*abs(V.h[e]-V.h[c])/Q));if(n<D[e]){D[e]=n;q.push(n,e)}}}return D}
export function makeLandOf(seed,isl){const R=rng(seed*7919+13),rnd=(a,b)=>a+R()*(b-a),V=survey(isl),any=A=>A[floor(R()*A.length)];
 const turn=(r,u,v)=>r===0?[u,v]:r===1?[v,-u]:r===2?[-u,-v]:[-v,u],out=(c,u,v)=>{const [x,z]=turn(c.rot,u,v);return[c.x+x,c.z+z]},into=(c,x,z)=>turn((4-c.rot)%4,x-c.x,z-c.z);
 const hgt=(x,z)=>bil(isl.hg,x,z),cell=(x,z)=>(round(z/Q)+M/2)*M+round(x/Q)+M/2;
 // ---- veins of gold come out of the rocks all over the island, a few hundred metres from one another: they say nothing of where somebody lives
 const vein=[];for(let n=0;n<900&&vein.length<60;n++){const c=any(V.rock),x=V.X(c),z=V.Z(c);if(vein.every(q=>hypot(q.x-x,q.z-z)>190))vein.push({x,z})}
 // ---- a castle: which side its gate looks to (any one from which people can walk away), and what lies round it
 function settle(p){const c={x:p.x,z:p.z},side=[0,1,2,3].filter(r=>{c.rot=r;for(const v of[42,54,66,78]){const [x,z]=out(c,0,v);if(!V.walk[cell(x,z)]||V.slope(x,z)>.6)return false}return true});if(!side.length)return null;c.rot=any(side);c.a=c.rot*PI/2;
  let s=0;for(let a=0;a<24;a++)for(const r of[0,14,26])s+=hgt(c.x+sin(a*.262)*r,c.z+cos(a*.262)*r)/72;c.y=s;
  // wood, stone and gold are where the island has them: the nearest wood, the nearest rocks, the nearest vein. A place from which nobody could walk to one of them is no place
  const D=ways(V,cell(...out(c,0,48)),560),b={w:0,s:0,g:0},bd={w:1e9,s:1e9,g:1e9};for(let m=0;m<M*M;m++){const d=D[m];if(d>560)continue;const x=V.X(m),z=V.Z(m),[u,v]=into(c,x,z);if(max(abs(u),abs(v))<56)continue;if(V.rich[m]&1&&d<bd.w){bd.w=d;b.w=m}if(V.rich[m]&2&&d<bd.s){bd.s=d;b.s=m}}
  for(const q of vein){const m=cell(q.x,q.z);if(D[m]<bd.g){bd.g=D[m];b.g=m}}if(bd.w>420||bd.s>420||bd.g>560)return null;
  c.site={};for(const k in b)c.site[k]={x:V.X(b[k]),z:V.Z(b[k]),r:k==='w'?13:9,d:bd[k]};
  c.gate=out(c,0,KEEP.gate);c.out=out(c,0,38);c.door=out(c,0,KEEP.door);c.yard=out(c,0,KEEP.yard);return c}
 // ---- the two places: the first anywhere, the second anywhere so far from it that the match fits its time
 let home=null,L=0;for(let n=0;n<60&&!home;n++){const A=settle(any(V.good));if(!A)continue;const D=ways(V,cell(...A.out),FAR+60),near=V.good.filter(p=>D[p.c]>=NEAR&&D[p.c]<=FAR&&hypot(p.x-A.x,p.z-A.z)>NEAR*.72);for(let k=0;k<14&&near.length&&!home;k++){const p=any(near),B=settle(p);if(B){home=[A,B];L=D[p.c]}}}
 if(!home)throw Error('no places for two castles');
 // ---- what is made even: [x, z, half, fade, height, worn earth 0..15, square], for isle.js level()
 const flat=[];for(const c of home){flat.push([c.x,c.z,31,58,c.y,15,1])}
 const bend=(x,z,y)=>{for(const [a,b,half,end,y0,,sq] of flat){const dx=abs(x-a),dz=abs(z-b);if(dx>end||dz>end)continue;const d=sq?max(dx,dz)*.82+hypot(dx,dz)*.15:hypot(dx,dz);y+=(y0-y)*(1-ss(half,end,d))}return y},Y=(x,z)=>bend(x,z,hgt(x,z));
 // ---- the net of ways round both. 0 open, 1 never; a castle's gate is open to its own people, to the others when it lies in ruins: cell -> whose gate it is
 const no=V.no.slice(),cost=V.cost.slice(),gateOf=new Int8Array(W*W).fill(-1);for(const [x,z,,end] of flat)for(let b=-end-G;b<=end+G;b+=G)for(let a=-end-G;a<=end+G;a+=G){const c=C(x+a,z+b);if(c>=0)net(isl,Y,c,no,cost)}
 for(const [i,q] of home.entries())for(let b=-44;b<=44;b+=G)for(let a=-44;a<=44;a+=G){const x=q.x+a,z=q.z+b,c=C(x,z);if(c<0)continue;const [u,v]=into(q,x,z),m=max(abs(u),abs(v));if(m<30&&m>22){if(abs(u)<2&&v>0){no[c]=0;gateOf[c]=i}else no[c]=1}else if(abs(u)<13&&abs(v)<13)no[c]=1;else if(m<=22)no[c]=0}
 // how far every cell is from a goal. It is counted only as far as somebody asks. mask: whose gates are open to him who walks (1 | 2). Kept for the last goals
 const ok=(c,m)=>!no[c]&&(gateOf[c]<0||m>>gateOf[c]&1),MEM=new Map();function field(x,z,mask){let g=C(x,z);if(g<0)return null;if(no[g]){/* the nearest open cell */let b=-1,bd=1e9;const i0=g%W,j0=floor(g/W);for(let j=max(0,j0-7);j<=min(W-1,j0+7);j++)for(let i=max(0,i0-7);i<=min(W-1,i0+7);i++){const c=j*W+i,d=(i-i0)**2+(j-j0)**2;if(!no[c]&&d<bd){bd=d;b=c}}if(b<0)return null;g=b}const key=g*4+mask;let F=MEM.get(key);if(F){MEM.delete(key);MEM.set(key,F);return F}
  F={d:new Float32Array(W*W).fill(1e9),q:heap(),mask};F.d[g]=0;F.q.push(0,g);MEM.set(key,F);if(MEM.size>24)MEM.delete(MEM.keys().next().value);return F}
 const reach=(F,t)=>{const D=F.d,q=F.q,m=F.mask;while(q.n&&q.top<=D[t]){const d=q.top,c=q.pop();if(d>D[c])continue;const i=c%W,j=(c-i)/W;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||i+a<0||j+b<0||i+a>=W||j+b>=W)continue;const e=c+a+b*W;if(!ok(e,m)||a&&b&&(!ok(c+a,m)||!ok(c+b*W,m)))continue;const n=Math.fround(d+(a&&b?1.414:1)*(cost[c]+cost[e])/2);if(n<D[e]){D[e]=n;q.push(n,e)}}}return D[t]};
 // the next point on the way; null when he may walk straight on (or there is no way)
 function step(F,x,z){const c=C(x,z);if(!F||c<0)return null;const i=c%W,j=(c-i)/W;let t=c;if(no[c]||!ok(c,F.mask)){/* he stands where nobody can: the nearest open cell beside him */t=-1;for(let r=1;r<4&&t<0;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const e=c+p+q*W;if(t<0&&i+p>=0&&j+q>=0&&i+p<W&&j+q<W&&ok(e,F.mask))t=e}return t<0?null:[cx(t),cz(t)]}
  const D=F.d,here=reach(F,c);let b=-1,bd=here<1e8?here-.01:1e8;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const I=i+p,K=j+q;if(I<0||K<0||I>=W||K>=W||!p&&!q)continue;if(p&&q&&(!ok(c+p,F.mask)||!ok(c+q*W,F.mask)))continue;const e=K*W+I;if(D[e]<bd){bd=D[e];b=e}}return b<0?null:[cx(b),cz(b)]}
 const open=(x,z,mask)=>{const c=C(x,z);return c>=0&&!no[c]&&(gateOf[c]<0||!!(mask>>gateOf[c]&1))};
 // nothing between two points
 const straight=(x,z,a,b,mask)=>{const l=hypot(a-x,b-z),n=ceil(l/2);for(let i=1;i<=n;i++)if(!open(x+(a-x)*i/n,z+(b-z)*i/n,mask))return false;return true};
 // where a strange castle could stand, for him who looks for it: the same for both sides, and no better than a look at the island
 const could=V.good.map(p=>[p.x,p.z]),dist=(a,b,m=3)=>{const F=field(...a,m),c=C(...b);return F&&c>=0?reach(F,c)*G:1e9};
 return{seed,home,vein,SPOT:[],flat,Y,out,into,field,step,open,straight,cell:C,dist,could,L,depth:(x,z)=>isl.water(x,z)-Y(x,z)}}
