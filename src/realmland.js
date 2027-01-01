// ===== «Два королевства»: the land of a match, in numbers only (no picture, no three.js), so that two computers build the same island from one seed.
// A round island of its own, 500 metres across. Two castles lie on its two ends, a ridge runs between them with three passes, every castle has its own
// wood, stone and gold. u runs along x, w along z, from the middle of the island; realms.js lays it into the sea of the campaign's world.
const {sin,cos,hypot,PI,min,max,atan2,abs,floor,ceil,round,sqrt}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const N=200,CELL=3,HALF=N*CELL/2,G=4,GN=150,GH=GN*G/2;// the net of heights; the net of ways: cells of 4 metres
export const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// where the castle's own things are, in its own measure: the gate looks along +v
export const KEEP={wall:26,gate:26.5,door:13.2,yard:19};
export function makeLandOf(seed){const R=rng(seed),rnd=(a,b)=>a+R()*(b-a);
 // soft noise of two sizes
 const T=new Float32Array(4096);for(let i=0;i<4096;i++)T[i]=R();const n1=(x,y)=>{const X=floor(x),Y=floor(y),a=ss(0,1,x-X),b=ss(0,1,y-Y),p=(i,j)=>T[((Y+j&63)<<6)+(X+i&63)];return mix(mix(p(0,0),p(1,0),a),mix(p(0,1),p(1,1),a),b)},noise=(x,y)=>n1(x,y)*.6+n1(x*2.1+9,y*2.1+5)*.28+n1(x*4.3+3,y*4.3+17)*.12;
 // ---- the two castles: opposite one another, but never quite; their middles stand on both nets
 const a0=rnd(0,2*PI),a1=a0+PI+rnd(-.5,.5),sn=v=>round(v/12)*12,home=[a0,a1].map(a=>{const x=sn(sin(a)*146),z=sn(cos(a)*146);return{x,z}});
 const mid=[(home[0].x+home[1].x)/2,(home[0].z+home[1].z)/2],dx=home[1].x-home[0].x,dz=home[1].z-home[0].z,L=hypot(dx,dz),ux=dx/L,uz=dz/L;
 // along the ridge: k=(x,z)*(−uz,ux); across it: q
 const K=(x,z)=>(x-mid[0])*-uz+(z-mid[1])*ux,Q=(x,z)=>(x-mid[0])*ux+(z-mid[1])*uz,at=(k,q)=>[mid[0]-uz*k+ux*q,mid[1]+ux*k+uz*q];
 const PASS=[-122,rnd(-12,12),122].map((k,i)=>{const [x,z]=at(k,0);return{x,z,k,w:i===1?17:21,n:['north','mid','south'][i]}});
 // a castle looks to one of the four sides of the world: the one nearest to the other castle. rot: how many quarter turns its +v is turned from +z
 home.forEach((c,i)=>{const o=home[1-i],a=atan2(o.x-c.x,o.z-c.z);c.rot=((round(a/(PI/2))%4)+4)%4;c.a=c.rot*PI/2;c.y=9;
  const to=(r,d)=>{const b=a+r;return[c.x+sin(b)*d,c.z+cos(b)*d]},s=i?-1:1,spot=(r,d,rad)=>{let [x,z]=to(r,d);const e=hypot(x,z);if(e>196){x*=196/e;z*=196/e}return{x,z,r:rad}};c.site={w:spot(1.75*s,74,15),s:spot(-1.75*s,74,12),g:spot(-.78*s,84,10)}});
 // from the castle's measure to the island's and back
 const turn=(r,u,v)=>r===0?[u,v]:r===1?[v,-u]:r===2?[-u,-v]:[-v,u];
 const out=(c,u,v)=>{const [x,z]=turn(c.rot,u,v);return[c.x+x,c.z+z]},into=(c,x,z)=>turn((4-c.rot)%4,x-c.x,z-c.z);
 for(const c of home){c.gate=out(c,0,KEEP.gate);c.out=out(c,0,38);c.door=out(c,0,KEEP.door);c.yard=out(c,0,KEEP.yard)}
 // ---- roads: bent a little, so that nothing is drawn by a ruler
 const ROAD=[];const road=(a,b,w,bend)=>{const P=[],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(4,ceil(l/5)),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,k=bend??rnd(-.1,.1);for(let i=0;i<=n;i++){const t=i/n,o=sin(t*PI)*l*k+(noise(a[0]*.05+t*5,b[1]*.05)-.5)*7*sin(t*PI);P.push([mix(a[0],b[0],t)+nx*o,mix(a[1],b[1],t)+nz*o])}ROAD.push({P,w});return P};
 home.forEach((c,i)=>{road(c.gate,c.out,3.4,0);PASS.forEach((p,j)=>{const q=at(p.k,(i?1:-1)*24);road(c.out,q,2.6,(j-1)*(i?-1:1)*.1);road(q,[p.x,p.z],2.6,0)});for(const k in c.site)road(c.out,[c.site[k].x,c.site[k].z],2,rnd(-.16,.16))});
 const dRoad=(x,z)=>{let b=1e9;for(const r of ROAD){for(let i=1;i<r.P.length;i++){const [ax,az]=r.P[i-1],[bx,bz]=r.P[i];if(abs(x-ax)>40||abs(z-az)>40)continue;const ex=bx-ax,ez=bz-az,t=cl(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)),d=hypot(x-ax-ex*t,z-az-ez*t)-r.w;if(d<b)b=d}}return b};
 // ---- heights
 const shore=(x,z)=>{const r=hypot(x,z),a=atan2(x,z);return 232+26*(noise(sin(a)*2.2+7,cos(a)*2.2+7)-.5)*2-r};
 const ridge=(x,z)=>{const k=K(x,z),q=Q(x,z)+(noise(k*.02+3,5)-.5)*30,w=30+16*(noise(k*.03,11)-.5);let h=34+34*noise(k*.028+20,2.5);/* the passes */for(const p of PASS)h*=1-Math.exp(-(((k-p.k)/p.w)**4));return h*Math.exp(-((q/w*1.5)**2))*(.82+.36*noise(x*.07,z*.07))};
 const raw=(x,z)=>{const d=shore(x,z);if(d<-4)return max(-26,-1.4+(d+4)*.19);const s=ss(-4,30,d);return -1.4+s*(8.4+7*(noise(x*.014+30,z*.014+30)-.4)+1.4*(noise(x*.06,z*.06)-.5))+ridge(x,z)*ss(4,46,d)};
 const flat=[];for(const c of home){c.y=max(6,raw(c.x,c.z));flat.push([c.x,c.z,31,58,c.y,1]);for(const k in c.site){const s=c.site[k];s.y=max(3,mix(raw(s.x,s.z),c.y,.3));flat.push([s.x,s.z,s.r,s.r+20,s.y,0])}}for(const p of PASS){p.y=max(5,raw(p.x,p.z));flat.push([p.x,p.z,12,30,p.y,0])}
 const hg=new Float32Array(N*N),way=new Uint8Array(N*N),slope=new Float32Array(N*N),X=i=>(i-N/2)*CELL;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X(i),z=X(j),o=j*N+i;let h=raw(x,z);for(const [a,b,r0,r1,y,sq] of flat){const d=sq?max(abs(x-a),abs(z-b))*.85+hypot(x-a,z-b)*.15:hypot(x-a,z-b);if(d<r1)h=mix(y,h,ss(r0,r1,d))}hg[o]=h}
 // the ground of the roads is worn and even: what lies under them is smoothed along with its neighbours
 const dr=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)dr[j*N+i]=dRoad(X(i),X(j));
 for(let n=0;n<6;n++){const was=hg.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const o=j*N+i,k=ss(9,1,dr[o]);if(k>0){let s=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)s+=was[o+b*N+a];hg[o]=mix(was[o],s/9,k)}}}
 const pad=(x,z)=>{let k=0;for(const c of home)k=max(k,ss(40,27,max(abs(x-c.x),abs(z-c.z))));return k};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i,x=X(i),z=X(j);let e=ss(2.2,-.8,dr[o]+(noise(x*.2,z*.2)-.5)*2.4);e=max(e,pad(x,z));for(const c of home)for(const k in c.site){const s=c.site[k];e=max(e,.8*ss(s.r,s.r*.45,hypot(x-s.x,z-s.z)))}way[o]=round(15*e);const a=(hg[o+(i<N-1?1:0)]-hg[o-(i?1:0)])/6,b=(hg[o+(j<N-1?N:0)]-hg[o-(j?N:0)])/6;slope[o]=hypot(a,b)}
 const grid=(A,x,z)=>{const fx=cl(x/CELL+N/2,0,N-1.001),fz=cl(z/CELL+N/2,0,N-1.001),i=fx|0,j=fz|0,a=fx-i,b=fz-j,o=j*N+i;return(A[o]*(1-a)+A[o+1]*a)*(1-b)+(A[o+N]*(1-a)+A[o+N+1]*a)*b},Y=(x,z)=>grid(hg,x,z),slopeAt=(x,z)=>grid(slope,x,z);
 // ---- what grows and what lies on the ground, at a point: parts from 0 to 1
 const clear=(x,z)=>{let k=1;for(const c of home){k=min(k,ss(36,48,max(abs(x-c.x),abs(z-c.z))));for(const n of'sg'){const s=c.site[n];k=min(k,ss(s.r,s.r+7,hypot(x-s.x,z-s.z)))}}for(const p of PASS)k=min(k,ss(13,24,hypot(x-p.x,z-p.z)));return k};
 const cover=(x,z)=>{const d=shore(x,z),h=Y(x,z),sl=slopeAt(x,z),cr=clear(x,z),hill=ss(70,26,abs(Q(x,z)));let near=0;for(const c of home)near=max(near,ss(40,14,hypot(x-c.site.w.x,z-c.site.w.z)));
  const a=noise(x*.016+50,z*.016+3),b=noise(x*.018+12,z*.018+44);let fir=cl(ss(.47,.62,a)*(.55+.45*hill)+near*.95),oak=ss(.52,.66,b)*(1-hill*.6)*(1-near);const k=cr*ss(10,30,d)*ss(1,2.6,h);fir*=k;oak*=k*(1-fir);
  return{fir,oak,needles:cl(fir*1.1),leaves:cl(oak*1.05),sand:ss(3.4,1.4,h)*ss(40,18,d),scree:cl(ss(.55,1.1,sl)*.7+ss(24,44,h)*.6),snow:ss(48,60,h)*.8}};
 // ---- the net of ways. 0 open, 1 never; a castle's gate is open to its own people, to the others when it lies in ruins: cell -> whose gate it is
 const no=new Uint8Array(GN*GN),gateOf=new Int8Array(GN*GN).fill(-1),C=(x,z)=>{const i=round(x/G)+GN/2,j=round(z/G)+GN/2;return i<0||j<0||i>=GN||j>=GN?-1:j*GN+i},cx=c=>((c%GN)-GN/2)*G,cz=c=>(floor(c/GN)-GN/2)*G;
 for(let c=0;c<GN*GN;c++){const x=cx(c),z=cz(c);if(Y(x,z)<.5||slopeAt(x,z)>.78)no[c]=1;home.forEach((q,i)=>{const [u,v]=into(q,x,z),m=max(abs(u),abs(v));if(m<30&&m>22){if(abs(u)<2&&v>0){no[c]=0;gateOf[c]=i}else no[c]=1}else if(abs(u)<13&&abs(v)<13)no[c]=1;else if(m<=22||m<44&&slopeAt(x,z)<1.2)no[c]=0})}
 const cost=new Float32Array(GN*GN);for(let c=0;c<GN*GN;c++)cost[c]=1+(grid(way,cx(c),cz(c))>5?0:.55)+slopeAt(cx(c),cz(c))*1.2;
 // how far every cell is from a goal. mask: whose gates are open to him who walks (1 | 2). Kept for the last goals
 const MEM=new Map();function field(x,z,mask){let g=C(x,z);if(g<0)return null;if(no[g]){/* the nearest open cell */let b=-1,bd=1e9;const i0=g%GN,j0=floor(g/GN);for(let j=max(0,j0-6);j<=min(GN-1,j0+6);j++)for(let i=max(0,i0-6);i<=min(GN-1,i0+6);i++){const c=j*GN+i,d=(i-i0)**2+(j-j0)**2;if(!no[c]&&d<bd){bd=d;b=c}}if(b<0)return null;g=b}const key=g*4+mask;let F=MEM.get(key);if(F){MEM.delete(key);MEM.set(key,F);return F}
  F=new Float32Array(GN*GN).fill(1e9);const Hq=[[0,g]];F[g]=0;const push=(d,c)=>{let i=Hq.length;Hq.push([d,c]);while(i){const p=i-1>>1;if(Hq[p][0]<=d)break;Hq[i]=Hq[p];i=p}Hq[i]=[d,c]},pop=()=>{const t=Hq[0],e=Hq.pop();if(Hq.length){let i=0;for(;;){let k=2*i+1;if(k>=Hq.length)break;if(k+1<Hq.length&&Hq[k+1][0]<Hq[k][0])k++;if(Hq[k][0]>=e[0])break;Hq[i]=Hq[k];i=k}Hq[i]=e}return t};
  const ok=c=>!no[c]&&(gateOf[c]<0||mask>>gateOf[c]&1);while(Hq.length){const [d,c]=pop();if(d>F[c])continue;const i=c%GN,j=floor(c/GN);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const I=i+a,J=j+b;if(I<0||J<0||I>=GN||J>=GN)continue;const e=J*GN+I;if(!ok(e)||a&&b&&(!ok(j*GN+I)||!ok(J*GN+i)))continue;const q=Math.fround(d+(a&&b?1.414:1)*(cost[c]+cost[e])/2);if(q<F[e]){F[e]=q;push(q,e)}}}
  MEM.set(key,F);if(MEM.size>40)MEM.delete(MEM.keys().next().value);return F}
 // the next point on the way; null when he may walk straight on (or there is no way)
 function step(F,x,z){const c=C(x,z);if(!F||c<0)return null;const i=c%GN,j=floor(c/GN);let b=-1,bd=F[c]<1e8?F[c]-.01:1e8;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const I=i+p,J=j+q;if(I<0||J<0||I>=GN||J>=GN||!p&&!q)continue;const e=J*GN+I;if(p&&q&&(F[j*GN+I]>1e8||F[J*GN+i]>1e8)&&F[c]<1e8)continue;if(F[e]<bd){bd=F[e];b=e}}return b<0?null:[cx(b),cz(b)]}
 const open=(x,z,mask)=>{const c=C(x,z);return c>=0&&!no[c]&&(gateOf[c]<0||!!(mask>>gateOf[c]&1))};
 // nothing between two points
 const straight=(x,z,a,b,mask)=>{const l=hypot(a-x,b-z),n=ceil(l/2);for(let i=1;i<=n;i++)if(!open(x+(a-x)*i/n,z+(b-z)*i/n,mask))return false;return true};
 return{N,seed,hg,way,slope,home,PASS,ROAD,Y,slopeAt,wayAt:(x,z)=>grid(way,x,z)/15,cover,shore,out,into,field,step,open,straight,cell:C,mid,L}}
