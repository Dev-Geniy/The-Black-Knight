// ===== how the people of the island find their way: round houses, fences, trees and stones, and through a gate when there is no other way.
// One map of small squares round the place where they live. It is drawn anew only when something has changed there (a stake driven, a tree felled), so a way costs next to nothing.
// The closed gate is a door for them: whoever opens it sees them coming. A way goes wide round a corner when there is room for it.
// X: pl() the places with their boxes, fl() the trees and stones, ISL the land, KIND the kinds of trees
const {hypot,min,max,floor,abs,ceil,SQRT2}=Math,C=.6,N=352,R=.44,SOFT=.5,BL=255,INF=1e9;
export function makeRound(X){
 const K=new Uint8Array(N*N),W=new Uint8Array(N*N),G=new Float32Array(N*N),F=new Int32Array(N*N),M=new Uint32Array(N*N),Hk=new Float32Array(N*N*2),Hv=new Int32Array(N*N*2);let x0=0,z0=0,sig='',gen=0,nh=0,ready=false,extra=[];
 const ix=x=>floor(x/C)-x0,iz=z=>floor(z/C)-z0,cx=i=>(x0+i%N+.5)*C,cz=i=>(z0+floor(i/N)+.5)*C,at=(x,z)=>{const i=ix(x),j=iz(z);return i<1||j<1||i>N-2||j>N-2?-1:j*N+i};
 const push=(k,v)=>{let i=nh++;while(i){const p=i-1>>1;if(Hk[p]<=k)break;Hk[i]=Hk[p];Hv[i]=Hv[p];i=p}Hk[i]=k;Hv[i]=v},pop=()=>{const v=Hv[0],k=Hk[--nh],w=Hv[nh];let i=0;for(;;){let m=2*i+1;if(m>=nh)break;if(m+1<nh&&Hk[m+1]<Hk[m])m++;if(Hk[m]>=k)break;Hk[i]=Hk[m];Hv[i]=Hv[m];i=m}Hk[i]=k;Hv[i]=w;return v};
 function stamp(x,z,ext,dist){const e=ext+R+SOFT,i0=max(0,ix(x-e)),i1=min(N-1,ix(x+e)),j0=max(0,iz(z-e)),j1=min(N-1,iz(z+e));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*N+i;if(K[o]===BL)continue;const d=dist((x0+i+.5)*C,(z0+j+.5)*C)-R;if(d<=0)K[o]=BL;else if(d<SOFT)K[o]=max(K[o],1+ceil(5*(1-d/SOFT)))}}
 const disc=(x,z,r)=>stamp(x,z,r,(a,b)=>hypot(a-x,b-z)-r),box=([x,z,hx,hz,c,s])=>stamp(x,z,hypot(hx,hz),(a,q)=>{const u=abs(c*(a-x)-s*(q-z))-hx,v=abs(s*(a-x)+c*(q-z))-hz;return u<0&&v<0?max(u,v):hypot(max(u,0),max(v,0))});
 const sign=()=>{const pl=X.pl(),fl=X.fl();let s=0;for(const b of pl.box)if(!b.door)s+=b[2]+b[0]*.01;return pl.box.length+'/'+s.toFixed(1)+'/'+fl.dead.size+'/'+fl.solid.length+'/'+extra.length};
 function draw(mx,mz){const a=floor(mx/C)-N/2,b=floor(mz/C)-N/2;if(a!==x0||b!==z0)W.fill(0);x0=a;z0=b;K.fill(0);const pl=X.pl(),fl=X.fl(),w=N*C/2,near=(x,z,r)=>abs(x-mx)<w+r&&abs(z-mz)<w+r;
  for(const q of pl.box)if(!q.door&&q[2]>0&&near(q[0],q[1],max(q[2],q[3])))box(q);
  for(const [x,z,r,top] of fl.solid)if(r>0&&near(x,z,r)&&X.ISL.H(x,z)<top)disc(x,z,r);for(const [x,z,r] of extra)if(near(x,z,r))disc(x,z,r);
  const CS=48;for(let i=floor((mx-w)/CS);i<=floor((mx+w)/CS);i++)for(let j=floor((mz-w)/CS);j<=floor((mz+w)/CS);j++){const k=(i+64)*256+j+64,c=fl.cell(k),t=c.t;for(let q=0;q<t.length;q+=8)if(!fl.dead.has(k*128+t[q+7]))disc(t[q],t[q+2],X.KIND[t[q+6]].r*t[q+3]*.85);for(const s of c.r)if(s[5]*(s[0]===2?1.6:1)>.75)disc(s[1],s[3],min(s[4],s[6])*.78)}
  ready=true}
 // water he would have to swim and slopes he would have to climb. Asked only where somebody wants to go
 const land=i=>{let v=W[i];if(v)return v-1;const x=cx(i),z=cz(i),h=X.ISL.H(x,z),d=X.ISL.water(x,z)-h,s=max(abs(X.ISL.H(x+C,z)-h),abs(X.ISL.H(x,z+C)-h))/C;v=d>.9||s>1.9?BL-1:min(200,(d>.25?14:0)+(s>.7?(s-.7)*26:0)|0);W[i]=v+1;return v},cost=i=>{const k=K[i];if(k===BL)return BL;const l=land(i);return l>=BL-1?BL:k+l};
 // the free square nearest to a place, and never one on the other side of a wall
 function free(x,z,out=3){const o=at(x,z);if(o<0)return -1;if(cost(o)<BL)return o;let b=-1,bd=INF,b2=-1,d2=INF;const m=ceil(out/C),i0=o%N,j0=floor(o/N);for(let j=max(1,j0-m);j<=min(N-2,j0+m);j++)for(let i=max(1,i0-m);i<=min(N-2,i0+m);i++){const q=j*N+i;if(K[q]===BL)continue;const d=hypot(cx(q)-x,cz(q)-z);if(d>=bd||cost(q)>=BL)continue;if(X.pl().between({x,z},{x:cx(q),z:cz(q)},1)){if(d<d2){d2=d;b2=q}continue}bd=d;b=q}return b<0?b2:b}
 const open=(x,z)=>{const o=at(x,z);return o>=0&&cost(o)<BL};
 // straight on from p to q: nothing in between, and no dearer than the way round
 function see(p,q,most){const d=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,ceil(d/(C*.45)));let s=0;for(let k=1;k<n;k++){const o=at(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n),c=o<0?BL:cost(o);if(c>=BL)return false;s+=c}return s/n*d*.1<=most+.4}
 // the way from a to b: [[x,z],...] with b at the end. It carries cut:1 when b cannot be reached: then it ends at the nearest place that can
 function route(a,b){const s_=sign(),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(!ready||s_!==sig||at(a.x,a.z)<0||at(b.x,b.z)<0||min(ix(a.x),iz(a.z),ix(b.x),iz(b.z))<14||max(ix(a.x),iz(a.z),ix(b.x),iz(b.z))>N-15){const keep=ready&&s_!==sig&&min(ix(a.x),iz(a.z),ix(b.x),iz(b.z))>24&&max(ix(a.x),iz(a.z),ix(b.x),iz(b.z))<N-25;draw(keep?(x0+N/2)*C:mx,keep?(z0+N/2)*C:mz);sig=s_}
  const s=free(a.x,a.z),e=free(b.x,b.z);if(s<0||e<0)return[[a.x,a.z],[b.x,b.z]];gen++;nh=0;const ei=e%N,ej=floor(e/N),est=i=>{const u=abs(i%N-ei),v=abs(floor(i/N)-ej);return(max(u,v)+(SQRT2-1)*min(u,v))*C};
  G[s]=0;F[s]=-1;M[s]=gen;push(est(s),s);let best=s,bd=est(s),n=0,ok=false;
  while(nh&&n++<60000){const i=pop(),g=G[i],d=est(i);if(i===e){best=e;ok=true;break}if(d<bd){bd=d;best=i}const x=i%N,y=floor(i/N);if(x<1||y<1||x>N-2||y>N-2)continue;const ci=cost(i);
   for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){if(!q&&!r)continue;const j=i+r*N+q,c=cost(j);if(c>=BL)continue;if(q&&r&&(K[i+q]===BL||K[i+r*N]===BL))continue;const l=(q&&r?SQRT2:1)*C,w=g+l*(1+(ci+c)*.05);if(M[j]!==gen||w<G[j]-1e-4){M[j]=gen;G[j]=w;F[j]=i;push(w+est(j),j)}}}
  const P=[],T=[];for(let i=best;i>=0;i=F[i]){P.push([cx(i),cz(i)]);T.push(G[i])}P.reverse();T.reverse();P[0]=[a.x,a.z];if(ok&&hypot(cx(e)-b.x,cz(e)-b.z)<1.6)P.push([b.x,b.z]),T.push(T[T.length-1]+hypot(cx(e)-b.x,cz(e)-b.z));
  const O=[P[0]];let i=0;while(i<P.length-1){let j=min(P.length-1,i+70);while(j>i+1&&!see(P[i],P[j],max(0,T[j]-T[i]-hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]))))j--;O.push(P[j]);i=j}if(!ok)O.cut=1;return O}
 return{route,open,cost:(x,z)=>{const o=at(x,z);return o<0?BL:cost(o)},/* what stands there and is no wall for the king: a pile of wood, a trestle [x,z,r] */stand(l){extra=l||[];},reset(){ready=false;extra=[];sig=''}}}
