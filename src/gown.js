// ===== the long dresses of Solvik: a skirt with bones of its own. The cloth before and behind hangs from the hips in two parts, as far as the knee and below it,
// and opens just as much as the legs under it need, so that no knee, shin or heel comes through. The four spare bones of a villager carry it: before, behind, and the two below
const {sin,cos,min,max,abs,atan2,hypot}=Math,sst=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const PEL=0,THL=12,THR=15,F0=18,B0=19,F1=20,B1=21,KD=.42,NBIN=14;
export const GOWNS=new Set('asne ingrid signe astrid ranveig oddny liv solveig tora'.split(' ').map(q=>'p_'+q));
// once, when the body is unpacked: which points are cloth, how wide it is at every height, and which bones hold it
export function gownRig(d,pos,I,S){const N=pos.length/3,hy=d.J[THL][1]+.01,L=[],cand=[],near=[];let lo=9;
  for(let i=0;i<N;i++){const y=pos[i*3+1];if(y>hy)continue;let ok=1;for(let j=0;j<4;j++)if(S[i*4+j]&&I[i*4+j]!==PEL&&I[i*4+j]!==THL&&I[i*4+j]!==THR)ok=0;if(ok)cand.push(i);ok=1;for(let j=0;j<4;j++)if(S[i*4+j]&&I[i*4+j]!==PEL&&(I[i*4+j]<THL||I[i*4+j]>THR+2))ok=0;if(ok)near.push(i)}
  const e=i=>hypot(pos[i*3],pos[i*3+2]/.84),R=Array.from({length:NBIN},()=>[]),HI=hy;for(const i of cand)if(e(i)>.19||pos[i*3+1]>.7)lo=min(lo,pos[i*3+1]);const len=HI-lo,bin=y=>min(NBIN-1,max(0,(HI-y)/len*NBIN|0));
  for(const i of cand)R[bin(pos[i*3+1])].push(e(i));const w=R.map(a=>{a.sort((x,y)=>x-y);return a.length?a[a.length*.9|0]:0});for(let i=1;i<NBIN;i++)if(!w[i])w[i]=w[i-1];
  const rf=new Array(NBIN).fill(0),rb=new Array(NBIN).fill(0);
  for(const i of near){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],b=bin(y);if(y<lo-.004||e(i)<w[b]*(HI-y<KD?.62:.68))continue;L.push(i);if(abs(x)>.09&&abs(x)<.16){if(z>0)rf[b]=max(rf[b],z);else rb[b]=max(rb[b],-z)}
    const t=sst(HI,HI-.26,y),f=.5+.5*cos(atan2(x,z/.84)),u=sst(HI-KD+.1,HI-KD-.1,y),q=[[PEL,1-t],[F0,t*f*(1-u)],[B0,t*(1-f)*(1-u)],[F1,t*f*u],[B1,t*(1-f)*u]].sort((a,b)=>b[1]-a[1]).slice(0,4),s=q.reduce((a,c)=>a+c[1],0);let left=255;for(let j=3;j>0;j--){const v=Math.round(q[j][1]/s*255);I[i*4+j]=q[j][0];S[i*4+j]=v;left-=v}I[i*4]=q[0][0];S[i*4]=left}
  for(const r of[rf,rb])for(let i=0;i<NBIN;i++)if(!r[i])r[i]=(i?r[i-1]:.1);
  d.J=d.J.map(q=>q.slice());d.par=d.par.slice();d.J[F0]=[0,HI,0];d.J[B0]=[0,HI,0];d.J[F1]=[0,HI-KD,0];d.J[B1]=[0,HI-KD,0];d.par[F0]=d.par[B0]=PEL;d.par[F1]=F0;d.par[B1]=B0;return{len,rf,rb,dy:HI-d.J[PEL][1],cloth:L,lo,map:null}}
const wide=(g,r,s)=>{const q=max(0,min(NBIN-1.001,s/g.len*NBIN-.5)),i=q|0;return r[i]+(r[i+1]-r[i])*(q-i)};
// every step, when the legs have their place. c: ph the step, go, run, dt, seat, sway
export function gownPose(R,k,b,c){const {QW,PW,qe,rotv}=R,g=k.gown,O=[0,0,0];rotv(O,QW[PEL],0,g.dy,0);const ox=O[0]+PW[PEL][0],oy=O[1]+PW[PEL][1],oz=O[2]+PW[PEL][2],st=b.gw||(b.gw=[0,0,0,0]),v=[0,0,0],LEG=[];
  for(const T of[THL,THR]){const a=PW[T],m=PW[T+1],f=PW[T+2];for(const t of[.55,.8,1])LEG.push([a[1]+(m[1]-a[1])*t,a[2]+(m[2]-a[2])*t,t<.6?.062:.092]);for(const t of[.2,.4,.6,.8,1])LEG.push([m[1]+(f[1]-m[1])*t,m[2]+(f[2]-m[2])*t,.05]);rotv(v,QW[T+2],0,-.05,-.055);LEG.push([f[1]+v[1],f[2]+v[2],.04]);rotv(v,QW[T+2],0,.02,-.075);LEG.push([f[1]+v[1],f[2]+v[2],.04])}
  const se=c.seat||0,sway=.045*sin(c.ph-.9)*c.go+(c.sway||0),tw=.07*cos(c.ph-.5)*c.go;
  for(const i of[0,1]){const s=i?-1:1,r=i?g.rb:g.rf,U=i?B0:F0,D=i?B1:F1,free=(a,y0,z0,d0,l0,l1)=>{const A=cos(a),B=sin(a);for(const p of LEG){const y=y0-p[0],z=s*(p[1]-z0),q=y*A+z*B;if(q<l0||q>l1)continue;if(z*A-y*B+p[2]+(d0?0:.03+max(0,.4-q)*.3)>wide(g,r,d0+q))return false}return true};
    let a=i?.03+.05*c.go+.1*c.run:.02*c.go;while(a<2.2&&!free(a,oy,oz,0,.12,KD))a+=.025;if(i&&se)a+=(-1.42-a)*se;st[i]=a>st[i]||se?a:max(a,st[i]-c.dt*2.2);a=st[i];
    const ky=oy-KD*cos(a),kz=oz+s*KD*sin(a),l=g.len-KD;let e=max(0,a*.55*(1-se));while(e<2.2&&(!free(e,ky,kz,KD,-.03,l+.1)||ky-l*cos(e)+wide(g,r,g.len)*sin(e)*.5<.035&&e<1.5))e+=.025;if(i&&se)e+=(-1.5-e)*se;st[i+2]=e>st[i+2]||se?e:max(e,st[i+2]-c.dt*2.6);e=st[i+2];
    qe(QW[U],-s*a,tw,sway);qe(QW[D],-s*e,tw*1.3,sway*1.5);PW[U][0]=ox;PW[U][1]=oy;PW[U][2]=oz;rotv(v,QW[U],0,-KD,0);PW[D][0]=ox+v[0];PW[D][1]=oy+v[1];PW[D][2]=oz+v[2]}}
// a fallen one: the cloth goes with the thighs, below the knee with the shins
export function gownLie(k,W,pos,qm,put){const mid=(a,b)=>{const p=qm([0,0,0,1],W[a],k.Qc[a]),q=qm([0,0,0,1],W[b],k.Qc[b]),d=p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3]<0?-1:1,o=p.map((x,j)=>x+q[j]*d),l=1/(hypot(...o)||1);return o.map(x=>x*l)},at=(a,b)=>pos[a].map((x,j)=>(x+pos[b][j])/2),t=mid(THL,THR),s=mid(THL+1,THR+1),h=at(THL,THR),n=at(THL+1,THR+1);put(F0,t,h);put(B0,t,h);put(F1,s,n);put(B1,s,n)}
