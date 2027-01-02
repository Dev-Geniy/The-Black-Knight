// ===== Eirik without the armour. His body is a file of its own (models/eirikc.json, models/eirika.json) that comes when the island opens; until it has come, or if it never comes, he is p_eirik as before.
// What he wears lives here: single hairs over the locks, and the leather apron, a real cloth that hangs from the belt and lies over the thighs. z.apron = false takes it off.
// His hands are open; they close by themselves round whatever is put into them (palmAt and gripAt of foes.js say so), z.shut = [left, right] tells them from outside
import * as THREE from 'three';
import {zombieModel,newBody,foeAnim,bring,dressedAs,bodyOf,looseCloth,boneAt,boneDir,gripAt,inFist,palmAt,BONE} from './foes.js';
import {hairStuff} from './ladyhair.js';
const {sin,cos,PI,min,max,abs,floor,hypot,sqrt,ceil,atan2}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const MAN='eirikc',OLD='p_eirik',APRON='eirika';
let asked=null;export const eirikComes=()=>asked||(asked=Promise.all([bring(MAN,window.BK_TIGHT?512:2048),bring(APRON,window.BK_TIGHT?512:1024)]).then(()=>{if(!here())asked=null}));
const here=()=>dressedAs(MAN)&&dressedAs(APRON);
export function eirikModel(apron=true){const z=zombieModel(here()?MAN:OLD,null,false);z.apron=apron;z.worn=(cam,far)=>{if(z.b.k.n===OLD){if(!here())return;const b=z.b;z.b=newBody(MAN);z.b.ph=b.ph;foeAnim(z,.016,{})}if(!z.wear)z.wear=clothes(z);z.wear(cam,far)};if(!here())eirikComes();return z}
// ---- the hairs: narrow ribbons that end in a point, laid along the locks of the body. Nothing is cut out of them by dots, so their ends are clean from near and from afar
let HG=null,HM_=null;function hairs(D){if(HG)return;let s_=77;const R=()=>{s_=s_+0x6D2B79F5|0;let t=Math.imul(s_^s_>>>15,1|s_);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},SEG=8,C0=V(0,.041,-.012),RR=[.08,.0885,.1],cards=[];
  for(const l of D.L){const q=[];for(let i=0;i<12;i++)q.push(V(l.p[i*3],l.p[i*3+1],l.p[i*3+2]));const c=new THREE.CatmullRomCurve3(q,false,'centripetal');c.getLength();const thinL=l.k==='strand'||l.k==='tuft',core=thinL?2:3,n=core+(thinL?4:max(5,Math.round(l.w*640)));for(let j=0;j<n;j++){const q=j<core?0:j>=n-2?2:1;/* first what fills the lock, then its hairs, then those that fall out of it */cards.push({c,lw:l.w,tf:l.k==='tuft',side:q?(R()*2-1)*(q>1?1.15:.95):(j-(core-1)/2)*(thinL?.5:.62),out:q?.20+.40*R()+(q>1?.25*R():0):.06+.05*j,t0:q?.16*R():0,t1:q>1?.86+.18*R():q?.88+.12*R():.93,w:q>1?.0010+.0007*R():q?.0021+.0016*R():l.w*(thinL?.44:.52),col:q>1?3:floor(R()*3),r:l.r*.55+.45*R(),roll:q?(R()*2-1)*(q>1?.5:.35):(j-(core-1)/2)*-.55,wv:q?.0010+.0022*R():.0006,wf:4+5*R(),wp:R()*6.3,cn:q>1?.70:q?.95:.9})}}
  const N=cards.length*(SEG+1)*2,p=new Float32Array(N*3),nn=new Float32Array(N*3),tn=new Float32Array(N*3),uv=new Float32Array(N*2),hs=new Float32Array(N*3),fl=new Float32Array(N),ix=[];let v=0;const P=V(),T=V(),O=V(),S=V(),X=V(),Y=V();
  for(const c of cards){const v0=v;for(let i=0;i<=SEG;i++){const s=i/SEG,t=min(1,mix(c.t0,c.t1,s));c.c.getPointAt(t,P);c.c.getTangentAt(t,T);O.set((P.x-C0.x)/RR[0]**2,(P.y-C0.y)/RR[1]**2*.6,(P.z-C0.z)/RR[2]**2).normalize();O.addScaledVector(T,-O.dot(T)).normalize();S.crossVectors(T,O).normalize();const sp=(.45+.55*sin(min(1,t*2.2+.1)*PI/2))*(1-c.cn*max(0,(t-.30)/.70)**1.5);/* the hairs of a lock come together at its point */
    P.addScaledVector(O,c.lw*c.out*min(1,.4+t*3)+.0006).addScaledVector(S,c.lw*c.side*sp+c.wv*t*t*sin(t*c.wf+c.wp)).addScaledVector(O,c.wv*t*t*cos(t*c.wf*.9+c.wp));const fr=sm((t-.3)/.5),ro=c.roll*mix(.15,1,fr);X.copy(S).multiplyScalar(cos(ro)).addScaledVector(O,sin(ro));Y.crossVectors(X,T).normalize();if(Y.dot(O)<0)Y.negate();const w=c.w*(c.tf?.04+.96*sm(s*2.4):.45+.55*sm(s*5))*(1-s**2.6)+.00004;
    for(let e=0;e<2;e++,v++){const g=e?1:-1;p.set([P.x+X.x*w*g,P.y+X.y*w*g,P.z+X.z*w*g],v*3);const nx=g*mix(.12,.45,fr),ny=mix(.03,.25,fr);nn.set([O.x*(1-ny)+Y.x*ny+X.x*nx,O.y*(1-ny)+Y.y*ny+X.y*nx,O.z*(1-ny)+Y.z*ny+X.z*nx],v*3);tn.set([T.x,T.y,T.z],v*3);uv.set([(c.col+(e?.80:.20))/4,s*.72+.06],v*2);hs.set([t,c.r,min(1.9,.6+c.out)],v*3);fl[v]=fr}
    if(i){const o=v0+(i-1)*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}}}
  HG=new THREE.BufferGeometry();for(const [n,a,k] of[['position',p,3],['normal',nn,3],['tn',tn,3],['uv',uv,2],['hs',hs,3],['fl',fl,1]])HG.setAttribute(n,new THREE.BufferAttribute(a,k));HG.setIndex(ix);
  HM_=hairStuff(false,[[.0048,.0060,.0090],[.0115,.0145,.0215],[.027,.034,.050]]);const f=HM_.onBeforeCompile;HM_.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('if(hq.a<.42)discard;','hq.a=1.;')/* a soft long gleam, no bright bars across the locks */.replace('(hq.b-.5)*.22','(hq.b-.5)*.5+(vH.y-.5)*.35').replace('),70.)','),22.)').replace('s1*.055','s1*.014').replace('s2*.42','s2*.40')};HM_.customProgramCacheKey=()=>'eirikhair'}
// ---- the apron
const TICK=1/90,LAG=.16,ROW=.055,TOP=.95,HALF=1.5;let REST=null;
function rest(){if(REST)return REST;const k=bodyOf(APRON),C=k.d.cloth,{pos,nor,I,S}=k.rest,nx=C.nx,ny=C.ny,G=C.p,N=pos.length/3,on=[],cell=new Uint16Array(N),K=new Float32Array(N*8);
  const at=(i,j)=>(j*nx+i)*3;for(let v=0;v<N;v++){let c=0;for(let j=0;j<4;j++)if(I[v*4+j]>=18)c+=S[v*4+j];if(c<3)continue;const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],u=cl((atan2(x,(z+.02)/.84)+HALF)/(2*HALF)*(nx-1),-.3,nx-.7),w=cl((TOP-y)/ROW,0,ny-.5),i=cl(floor(u),0,nx-2),j=cl(floor(w),0,ny-2);cell[v]=j*nx+i;const f=frame(G,at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1),u-i,w-j),d=[x-f.p[0],y-f.p[1],z-f.p[2]],n=[nor[v*4]/127,nor[v*4+1]/127,nor[v*4+2]/127],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];K.set([u-i,w-j,dt(d,f.a),dt(d,f.b),dt(d,f.c),dt(n,f.a),dt(n,f.b),dt(n,f.c)],v*8);on[v]=1}
  const L=[],len=(a,b)=>hypot(G[a]-G[b],G[a+1]-G[b+1],G[a+2]-G[b+2]),add=(i,j,I_,J,s)=>{if(I_<0||I_>=nx||J>=ny||J<2&&j<2)return;const a=at(i,j),b=at(I_,J);L.push([a,b,len(a,b),s,j<2?0:1,J<2?0:1])};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){add(i,j,i+1,j,1);add(i,j,i,j+1,1);add(i,j,i+1,j+1,.35);add(i,j,i-1,j+1,.35);add(i,j,i+2,j,.22);add(i,j,i,j+2,.12)}
  // how the body under each knot is turned outward
  const out=G.map(()=>0);for(let q=0;q<nx*ny;q++){const x=G[q*3],z=(G[q*3+2]+.02)/.84/.84,l=1/hypot(x,z);out[q*3]=x*l;out[q*3+2]=z*l}
  const ends=k.L.map(l=>{let m=0;for(const i of l.g.index.array)m=max(m,i);return m+1});return REST={k,G,nx,ny,N,on,cell,K,L,out,w:C.w,pos,nor,I,S,ends}}
const F_={p:[0,0,0],a:[0,0,0],b:[0,0,0],c:[0,0,0]};
// the place in a square of the net, and how it lies there: a outward, b down, c across
function frame(G,o,x,y,d,u,w){const {p,a,b,c}=F_;let ux=0,uy=0,uz=0,vx=0,vy=0,vz=0;{const q=[0,0,0],r=[0,0,0];for(let k=0;k<3;k++){const A=G[o+k],B=G[x+k],C=G[y+k],D=G[d+k];p[k]=(A*(1-u)+B*u)*(1-w)+(C*(1-u)+D*u)*w;q[k]=(B-A)*(1-w)+(D-C)*w;r[k]=(C-A)*(1-u)+(D-B)*u}ux=q[0];uy=q[1];uz=q[2];vx=r[0];vy=r[1];vz=r[2]}
  let nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux,l=1/(hypot(nx,ny,nz)||1);a[0]=nx*l;a[1]=ny*l;a[2]=nz*l;l=1/(hypot(vx,vy,vz)||1);b[0]=vx*l;b[1]=vy*l;b[2]=vz*l;c[0]=a[1]*b[2]-a[2]*b[1];c[1]=a[2]*b[0]-a[0]*b[2];c[2]=a[0]*b[1]-a[1]*b[0];return F_}
function apronOf(z){const R=rest(),{G,nx,ny,N,on,cell,K,L,out,w,pos,nor,I,S}=R,n=nx*ny,P=new Float64Array(n*3),O=new Float64Array(n*3),Q=new Float64Array(n*3),U=new Float64Array(n*3),vp=new Float32Array(N*3),vn=new Float32Array(N*3),C=looseCloth(APRON,vp,vn),o=C.mesh;o.matrixAutoUpdate=false;let ox=0,oy=0,oz=0,oa=0,age=0,acc=0,last=0,lod=-1;
  const LG=[[BONE.THL,BONE.SHL,.096,.116],[BONE.THR,BONE.SHR,.096,.116],[BONE.SHL,BONE.FTL,.116,.072],[BONE.SHR,BONE.FTR,.116,.072]],CP=LG.map(()=>new Float64Array(6)),B_=new Float64Array(n*3),C_=new Float64Array(n*3),F=[0,0,1],X_=[1,0,0];
  // a point of the resting figure, moved by one bone
  const by=(M,b,x,y,q,r,o,k)=>{const m=b*12;r[o]+=k*(M[m]*x+M[m+1]*y+M[m+2]*q+M[m+3]);r[o+1]+=k*(M[m+4]*x+M[m+5]*y+M[m+6]*q+M[m+7]);r[o+2]+=k*(M[m+8]*x+M[m+9]*y+M[m+10]*q+M[m+11])},turn=(M,b,x,y,q,r,o,k)=>{const m=b*12;r[o]+=k*(M[m]*x+M[m+1]*y+M[m+2]*q);r[o+1]+=k*(M[m+4]*x+M[m+5]*y+M[m+6]*q);r[o+2]+=k*(M[m+8]*x+M[m+9]*y+M[m+10]*q)};
  function step(h,s,gy){const g=9.8*h*h,drag=.984;for(let i=nx*2;i<n;i++){const a=i*3;for(let k=0;k<3;k++){const x=P[a+k],v=cl((x-O[a+k])*drag,-.12,.12);O[a+k]=x;P[a+k]=x+v-(k===1?g:0)}}
    for(let t=0;t<6;t++){for(const [a,b,l,e,ma,mb] of L){const x=P[b]-P[a],y=P[b+1]-P[a+1],q=P[b+2]-P[a+2],d=hypot(x,y,q)||1e-6,m=ma+mb;if(!m)continue;const f=(d-l*s)/d*e/m,A=f*ma,B=f*mb;P[a]+=x*A;P[a+1]+=y*A;P[a+2]+=q*A;P[b]-=x*B;P[b+1]-=y*B;P[b+2]-=q*B}
      if(t%2===0)for(let i=nx*2;i<n;i++){const a=i*3;
        // the shirt and the hips under it
        if(G[a+1]>.69){const d=(P[a]-Q[a])*U[a]+(P[a+1]-Q[a+1])*U[a+1]+(P[a+2]-Q[a+2])*U[a+2];if(d<0){for(let k=0;k<3;k++){P[a+k]-=U[a+k]*d;O[a+k]+=(P[a+k]-O[a+k])*.12}}}
        for(let c=0;c<4;c++){const q=CP[c],dx=q[3]-q[0],dy=q[4]-q[1],dz=q[5]-q[2],x=P[a]-q[0],y=P[a+1]-q[1],w_=P[a+2]-q[2],u=cl((x*dx+y*dy+w_*dz)/(dx*dx+dy*dy+dz*dz)),r=(mix(LG[c][2],LG[c][3],u)+.008)*s,ex=x-dx*u,ey=y-dy*u,ez=w_-dz*u,d=hypot(ex,ey,ez)||1e-6;if(d<r){const f=(r-d)/d;P[a]+=ex*f;P[a+1]+=ey*f;P[a+2]+=ez*f;for(let k=0;k<3;k++)O[a+k]+=(P[a+k]-O[a+k])*.12}}
        // never behind the legs, nor between them: from there it would not come back
        {const d=(P[a]-B_[a])*F[0]+(P[a+1]-B_[a+1])*F[1]+(P[a+2]-B_[a+2])*F[2]-(min(G[a+2],.05)-.03)*s;if(d<0)for(let k=0;k<3;k++){P[a+k]-=F[k]*d;O[a+k]-=F[k]*d*.8}}
        // every thread keeps to its own side: a twisted apron untwists itself
        {const d=(P[a]-C_[a])*X_[0]+(P[a+1]-C_[a+1])*X_[1]+(P[a+2]-C_[a+2])*X_[2],q=G[a]*s,f=d>q+.10*s?q+.10*s-d:d<q-.10*s?q-.10*s-d:0;if(f)for(let k=0;k<3;k++){P[a+k]+=X_[k]*f;O[a+k]+=X_[k]*f*.9}}
        // and hangs down: a heap of it on the hips falls open
        {const d=P[a+1]-B_[a+1]-(.13+.2*(TOP-G[a+1]))*s;if(d>0){P[a+1]-=d;O[a+1]-=d*.9}}
        if(P[a+1]<gy)P[a+1]=gy}}}
  return{o,hide(){o.visible=false},draw(far,d){const b=z.b,M=b.M,p=z.g.position,s=z.g.scale.x,now=performance.now()/1000,dt=now-last;last=now;o.visible=true;
    // everything is counted from a place that moves with him, so that numbers stay small
    const sx=p.x-ox,sy=p.y-oy,sz=p.z-oz,ry=z.g.rotation.y,dr=atan2(sin(ry-oa),cos(ry-oa))*(1-LAG),cr=cos(dr),sr=sin(dr);oa=ry;/* the cloth goes with him, only a part of his way does it feel as a pull: at a run it must not be left behind */for(const X of[P,O])for(let i=0;i<n*3;i+=3){const x=X[i],q=X[i+2];X[i]=x*cr+q*sr-sx*LAG;X[i+1]-=sy*LAG;X[i+2]=-x*sr+q*cr-sz*LAG}ox=p.x;oy=p.y;oz=p.z;
    Q.fill(0);U.fill(0);for(let i=0;i<n;i++){const a=i*3,x=G[a]-out[a]*.005,y=G[a+1],q=G[a+2]-out[a+2]*.005;[BONE.PEL,BONE.THL,BONE.THR].forEach((e,j)=>{const k=w[a+j];if(k>.002){by(M,e,x,y,q,Q,a,k);turn(M,e,out[a],0,out[a+2],U,a,k)}});const l=1/(hypot(U[a],U[a+1],U[a+2])||1);for(let k=0;k<3;k++)U[a+k]*=l;Q[a]-=p.x;Q[a+1]-=p.y;Q[a+2]-=p.z}
    const J=b.k.J;LG.forEach(([e,f],i)=>{const q=CP[i];q.fill(0);by(M,e,...J[e],q,0,1);by(M,e,...J[f],q,3,1);for(let k=0;k<6;k++)q[k]-=[p.x,p.y,p.z][k%3]});
    /* for every knot the place between the two legs that is as far down them as the knot is down the apron */F.fill(0);turn(M,BONE.PEL,0,0,1,F,0,1);X_.fill(0);turn(M,BONE.PEL,1,0,0,X_,0,1);for(const A of[F,X_]){const l=1/(hypot(...A)||1);for(let k=0;k<3;k++)A[k]*=l}const l1=J[BONE.THL][1]-J[BONE.SHL][1],l2=J[BONE.SHL][1]-J[BONE.FTL][1];for(let i=nx*2;i<n;i++){const a=i*3,e=max(0,J[BONE.THL][1]-G[a+1]),t=cl(G[a]/.24+.5);for(let k=0;k<3;k++){const q=c=>e<l1?mix(CP[c][k],CP[c][k+3],e/l1):mix(CP[c+2][k],CP[c+2][k+3],cl((e-l1)/l2));B_[a+k]=mix(q(0),q(1),t);C_[a+k]=(q(0)+q(1))/2}}
    const pin=(i,A)=>{const a=i*3;A[a]=-p.x;A[a+1]=-p.y;A[a+2]=-p.z;by(M,BONE.PEL,G[a],G[a+1],G[a+2],A,a,1)};
    age=dt>.4?0:age+dt;if(age<.4||hypot(sx,sy,sz)>1.2){for(let i=0;i<n;i++)for(let k=0;k<3;k++)O[i*3+k]=P[i*3+k]=Q[i*3+k]+U[i*3+k]*.006*s}
    for(let i=0;i<nx*2;i++){pin(i,P);pin(i,O)}/* always the same step of time, as many as have passed */acc=min(.06,acc+dt);while(acc>=TICK){acc-=TICK;step(TICK,s,.02)}
    // the skin of the apron
    const l=far<10?(d<far*1.3?1:2):d<far?0:d<far*2.6?1:2;if(l!==lod){C.g.setIndex(C.ix[l]);lod=l}const e=R.ends[l];
    for(let v=0;v<e;v++){const a=v*3;if(on[v]){const q=v*8,i=cell[v],f=frame(P,i*3,i*3+3,(i+nx)*3,(i+nx)*3+3,K[q],K[q+1]),x=K[q+2]*s,y=K[q+3]*s,t=K[q+4]*s,A=K[q+5],B=K[q+6],D=K[q+7];for(let k=0;k<3;k++){vp[a+k]=f.p[k]+f.a[k]*x+f.b[k]*y+f.c[k]*t;vn[a+k]=f.a[k]*A+f.b[k]*B+f.c[k]*D}}
      else{vp[a]=-p.x;vp[a+1]=-p.y;vp[a+2]=-p.z;vn[a]=vn[a+1]=vn[a+2]=0;for(let j=0;j<4;j++){const k=S[v*4+j]/255;if(k){by(M,I[v*4+j],pos[a],pos[a+1],pos[a+2],vp,a,k);turn(M,I[v*4+j],nor[v*4]/127,nor[v*4+1]/127,nor[v*4+2]/127,vn,a,k)}}}}
    o.matrixWorld.makeTranslation(p.x,p.y,p.z);C.flush(b)}}}
// ---- what goes with him every frame
const h_=V(),a_=V(),b_=V(),c_=V(),m4=new THREE.Matrix4(),m5=new THREE.Matrix4();
function clothes(z){const k=z.b.k,D=k.d.hair;k.sway=k.sway||{value:V()};k.fine=k.fine||{value:0};hairs(D);const H=new THREE.Mesh(HG,HM_),A=apronOf(z),J=k.J[BONE.HEA],vis=o=>{o.updateMatrixWorld=o.updateWorldMatrix=()=>{};/* they know themselves where they are */o.matrixAutoUpdate=false;o.frustumCulled=false;z.g.add(o)};H.castShadow=false;H.receiveShadow=true;vis(H);vis(A.o);H.visible=A.o.visible=false;m5.makeTranslation(D.c[0]-J[0],D.c[1]-J[1],D.c[2]-J[2]).multiply(new THREE.Matrix4().makeScale(D.g,D.g,D.g));const own=m5.clone(),lag=V(),was=V(NaN);let t0=0;const sw=V(),sv=V(),lp=V(NaN);
  return(cam,far)=>{const b=z.b,p=z.g.position,d=cam.position.distanceTo(p),now=performance.now()/1000,dt=min(.05,max(.001,now-t0));t0=now;k.fine.value=far>=10&&d<5?1:0;
    // the tails of the shirt, the end of the belt and the lace: a weight on a spring, left behind by a start, thrown on by a stop, rocked by every step
    {const A=z.g.rotation.y,c=cos(A),n=sin(A),h=min(dt,.03),go=b.go||0,w=(b.ph||0)*2*PI;let vx=0,vz=0;if(lp.x===lp.x&&lp.distanceTo(p)<1){const dx=(p.x-lp.x)/dt,dz=(p.z-lp.z)/dt;vx=dx*c-dz*n;vz=dx*n+dz*c}lp.copy(p);sv.x+=((cl(-vx*.012,-.05,.05)+.016*sin(w)*go-sw.x)*130-sv.x*8)*h;sv.z+=((cl(-vz*.012,-.06,.06)+.014*cos(w*2)*go-sw.z)*130-sv.z*8)*h;sw.x+=sv.x*h;sw.z+=sv.z*h;sw.clampLength(0,.085);k.sway.value.set(sw.x,(abs(sw.x)+abs(sw.z))*.25,sw.z)}
    // the hands: closed round what was put into them in this picture, half closed when he runs or pulls, open when he leans on them
    const q=b.shut||(b.shut=[0,0]),c=z.cp,hold=c&&c.hold&&(c.hold.w??1)>.3?(c.hold.mir?.3:.52):0,base=c&&c.prone?0:hold||.10+.32*cl(((b.v||0)-2)/2);for(const i of[0,1]){const u=z.shut?z.shut[i]:z.held&&z.held[i?BONE.HAR:BONE.HAL]?1:base;q[i]+=(u-q[i])*min(1,dt*14)}if(z.held)z.held={};
    const on=z.g.visible&&b.M&&b.k.ready;if(!on){H.visible=false;A.hide();return}
    if(z.apron&&d<90)A.draw(far,d);else A.hide();
    if(far<10||d>=far||z.bald){H.visible=false;return}H.visible=true;const s=z.g.scale.x;boneAt(z,BONE.HEA,h_);boneDir(z,BONE.HEA,1,0,0,a_);boneDir(z,BONE.HEA,0,1,0,b_);boneDir(z,BONE.HEA,0,0,1,c_);
    // the hair stays a little behind the head
    if(was.x===was.x&&was.distanceTo(h_)<1){const v=was.sub(h_).multiplyScalar(1/dt*.0032);v.clampLength(0,.022);lag.lerp(v,min(1,dt*9))}was.copy(h_);HM_.U.uG.value.set(lag.dot(a_),lag.dot(b_),lag.dot(c_)).divideScalar(D.g);HM_.U.uT.value=now%1000;
    m4.makeBasis(a_.multiplyScalar(s),b_.multiplyScalar(s),c_.multiplyScalar(s)).setPosition(h_);H.matrixWorld.multiplyMatrices(m4,own)}}
// ---- a thing with a haft in both his fists: it is laid into the right one, and the left one is led to where the haft has come (what was missing in this picture is added in the next)
const g_=V(),y_=V();
export const leadHand=(z,cp)=>{if(z.b.k.n===MAN&&z.ca&&cp&&cp.hold&&cp.hold.a)cp={...cp,hold:{...cp.hold,a:cp.hold.a.map((v,i)=>v+z.ca[i])}};return cp};
export const inHand=(z,out)=>(z.b.k.n===MAN?gripAt:palmAt)(z,BONE.HAR,out);
export function haft(z,tool,slide,both){if(z.b.k.n!==MAN)return;const s=z.g.scale.x;inFist(z,BONE.HAR,tool,slide*s);if(!both){z.ca=null;return}gripAt(z,BONE.HAL,g_);y_.set(0,1,0).applyQuaternion(tool.quaternion);const o=tool.position,t=cl((g_.x-o.x)*y_.x+(g_.y-o.y)*y_.y+(g_.z-o.z)*y_.z,.06,.9),ex=o.x+y_.x*t-g_.x,ey=o.y+y_.y*t-g_.y,ez=o.z+y_.z*t-g_.z,A=z.g.rotation.y,c=cos(A),n=sin(A),L=[ex*c-ez*n,ey,ex*n+ez*c];z.ca=(z.ca||[0,0,0]).map((v,i)=>cl(v+L[i]/s*.6,-.09,.09))}
