// ===== what the hired women wear: strips, straps, buckles, folds, plates, sewn by foes/gear.py over the sculpture. All of it is one mesh that goes with the bones of the body;
// what hangs (the strips of a skirt, a loincloth, bags, a scabbard, the ends of straps) has joints of its own: they have weight, stay behind, swing on, lie on the thigh when it is lifted
// and do not go into the body. Furs grow out of roots that gear.py has set
import * as THREE from 'three';
import {unpackMesh,BONE} from './foes.js';
import {hairStuff} from './ladyhair.js';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,floor,atan2}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,NB=22;
const b64=s=>{if(typeof s!=='string')return s;const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o};
let STUFF=null;function stuff(low){if(STUFF)return STUFF;const T=window.TX||{},t=(n,srgb)=>{const i=T[n],q=new THREE.Texture(i||undefined);if(i){q.image=i;q.needsUpdate=true}q.flipY=false;q.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;q.anisotropy=low?2:8;return q};
  const r=t('mercgear_r');const m=new THREE.MeshStandardMaterial({map:t('mercgear',1),normalMap:low?null:t('mercgear_n'),roughnessMap:r,metalnessMap:r,roughness:1,metalness:.85,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:1.1});if(m.normalScale)m.normalScale.set(1.1,1.1);
  // a little light from behind the edge, as on the body itself
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','{float r=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=diffuseColor.rgb*(r*.25+.03);}')};
  return STUFF=m}
const GEO={};
function build(n,d){if(GEO[n])return GEO[n];const G=d.gear,q=unpackMesh(G),C=b64(G.c),col=new Float32Array(q.N*3),lin=x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);
  for(let i=0;i<q.N;i++){const a=C[i*4+3]/255;for(let j=0;j<3;j++)col[i*3+j]=lin(C[i*4+j]/255)*a*1.32}
  const w=new Float32Array(q.N*4);for(let i=0;i<w.length;i++)w[i]=q.S[i]/255;
  const at={position:new THREE.BufferAttribute(q.pos,3),normal:new THREE.BufferAttribute(q.nor,4,true),uv:new THREE.BufferAttribute(q.U,2,true),color:new THREE.BufferAttribute(col,3),skinIndex:new THREE.BufferAttribute(q.I,4),skinWeight:new THREE.BufferAttribute(w,4)};let a=0;
  const geos=G.lod.map(c=>{const g=new THREE.BufferGeometry();Object.assign(g.attributes,at);g.setIndex(new THREE.BufferAttribute(q.X.slice(a,a+c),1));a+=c;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),3);return g});
  // the chains: where the joints are at rest, the frame of each piece, how long it is
  let bone=NB;const V3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nm=v=>{const l=1/(hypot(...v)||1);return[v[0]*l,v[1]*l,v[2]*l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const ch=G.ch.map(c=>{const J=c.j,seg=[];for(let i=0;i<J.length-1;i++){const e=V3(J[i],J[i+1]),l=hypot(...e),y=nm(e);const x=nm(cr(y,c.n)),z=cr(x,y);seg.push({l,x,y,z})}const o={...c,seg,first:bone};bone+=seg.length;return o});
  const ring=ch.map((c,i)=>c.ring?i:-1).filter(i=>i>=0);G.g=G.c=null;
  return GEO[n]={geos,ch,ring,bones:bone,hip:G.col.hip,leg:G.col.leg,fur:[0,1].map(k=>{const F=(G.fur||[]).filter(f=>(f[14]|0)===k);return F.length?furs(F,k):null})}}
// ---- furs: every root gives a few locks of hair
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function furs(F,kd){const R=dice(41+kd),SG=4,PER=kd?4:3,n=F.length*PER,N=n*(SG+1)*2,p=new Float32Array(N*3),nn=new Float32Array(N*3),tn=new Float32Array(N*3),uv=new Float32Array(N*2),hs=new Float32Array(N*3),si=new Uint8Array(N*4),sw=new Float32Array(N*4),fl=new Float32Array(N),ix=new Uint16Array(n*SG*6),O=F.map((_,i)=>i);for(let i=O.length;i-->1;){const j=floor(R()*(i+1));[O[i],O[j]]=[O[j],O[i]]}
  let v=0,m=0;const N3=new THREE.Vector3(),D=new THREE.Vector3(),X=new THREE.Vector3(),P=new THREE.Vector3(),Q=new THREE.Vector3(),T=new THREE.Vector3(),Y=new THREE.Vector3();
  for(let c=0;c<n;c++){const f=F[O[c%F.length]],o=c>=F.length;N3.set(f[3],f[4],f[5]);D.set(f[6],f[7],f[8]);const J=o?.42:.14;D.x+=(R()-.5)*J;D.y+=(R()-.5)*J;D.z+=(R()-.5)*J;D.addScaledVector(N3,.10*R()).normalize();P.set(f[0]+(o?(R()-.5)*.016:0),f[1]+(o?(R()-.5)*.016:0),f[2]+(o?(R()-.5)*.016:0));const L=f[9]*(.8+.4*R()),v0=v,ro=(R()-.5)*1.5,col=floor(R()*3);X.crossVectors(D,N3).normalize();Y.crossVectors(X,D);X.multiplyScalar(cos(ro)).addScaledVector(Y,sin(ro));const w=kd?.0030+.0022*R():.0052+.0034*R(),r=cl(f[10]*.75+.25*R());
   for(let i=0;i<=SG;i++){const t=i/SG;Q.copy(P).addScaledVector(D,L*t).addScaledVector(N3,.010*sin(t*2.2)-.012*t*t);Q.y-=.010*t*t;T.copy(D).addScaledVector(N3,-.2*t).normalize();for(let e=0;e<2;e++,v++){const s=e?1:-1,k=w*(1-.55*t)*s;p[v*3]=Q.x+X.x*k;p[v*3+1]=Q.y+X.y*k;p[v*3+2]=Q.z+X.z*k;nn[v*3]=N3.x+X.x*s*.4;nn[v*3+1]=N3.y+X.y*s*.4;nn[v*3+2]=N3.z+X.z*s*.4;tn[v*3]=T.x;tn[v*3+1]=T.y;tn[v*3+2]=T.z;uv[v*2]=(col+(e?.985:.015))/4;uv[v*2+1]=.10+.88*t;hs[v*3]=.15+.85*t;hs[v*3+1]=r;hs[v*3+2]=.5+t;fl[v]=.7;si[v*4]=f[11];si[v*4+1]=f[12];sw[v*4]=1-f[13];sw[v*4+1]=f[13]}
    if(i){const o=v0+(i-1)*2;ix.set([o,o+1,o+2,o+1,o+3,o+2],m);m+=6}}}
  const g=new THREE.BufferGeometry(),A=(q,a,z)=>g.setAttribute(q,new THREE.BufferAttribute(a,z));A('position',p,3);A('normal',nn,3);A('tn',tn,3);A('uv',uv,2);A('hs',hs,3);A('skinIndex',si,4);A('skinWeight',sw,4);A('fl',fl,1);g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),3);g.n=n;g.per=SG*6;return g}
const PELT={m_shield:[[.085,.055,.034],[.260,.185,.115],[.400,.310,.200]],m_spear:[[.045,.029,.018],[.150,.102,.062],[.290,.215,.140]],m_axe:[[.060,.026,.012],[.200,.095,.045],[.320,.170,.085]],m_shield1:[[.090,.006,.005],[.330,.024,.016],[.520,.060,.035]]/* the crest: red horsehair */},FUR={};
// z: the body of foes.js that wears it
export function mercGear(scene,z,low){const n=z.b.k.n,d=z.b.k.d;if(!d.gear)return null;const G=build(n,d),mat=stuff(low),nb=G.bones,sk=new THREE.Skeleton(Array.from({length:nb},()=>new THREE.Bone()),Array.from({length:nb},()=>new THREE.Matrix4())),BM=(sk.computeBoneTexture(),sk.boneMatrices)/* the texture takes an array of its own: ask for it after */;sk.update=()=>{}/* step() says itself when the joints have moved: once a frame, whatever is drawn how often */;
  const mk=(g,m)=>{const o=new THREE.SkinnedMesh(g,m);o.bindMode='detached';/* see merchair.js: the scene may stand aside */o.bind(sk,new THREE.Matrix4());o.frustumCulled=false;o.matrixAutoUpdate=false;o.castShadow=!low;o.receiveShadow=!low;scene.add(o);return o};
  const o=mk(G.geos[low?1:0],mat);const f=[];G.fur.forEach((g,k)=>{if(!g)return;const id=n+(k||''),m=FUR[id]||(FUR[id]=hairStuff(low,PELT[id]||PELT[n])),q=mk(g,m);q.receiveShadow=false;q.castShadow=false;q.kd=k;f.push(q)});
  const S=G.ch.map(c=>({c,P:c.j.map(()=>new Float64Array(9))}));// place 0-2, where it was 3-5, where it would hang 6-8
  let fresh=true;const t0=performance.now()/1000,H=G.hip,LG=G.leg,Hy=H.y,Hn=Hy.length,q=[0,0,0];
  const inv=(M,k,x,y,z,s2)=>{const a=x-M[k+3],b=y-M[k+7],c=z-M[k+11];q[0]=(M[k]*a+M[k+4]*b+M[k+8]*c)/s2;q[1]=(M[k+1]*a+M[k+5]*b+M[k+9]*c)/s2;q[2]=(M[k+2]*a+M[k+6]*b+M[k+10]*c)/s2};
  const fwd=(M,k,p,x,y,z)=>{p[0]=M[k]*x+M[k+1]*y+M[k+2]*z+M[k+3];p[1]=M[k+4]*x+M[k+5]*y+M[k+6]*z+M[k+7];p[2]=M[k+8]*x+M[k+9]*y+M[k+10]*z+M[k+11]};
  // out of the hips and out of the legs, whichever it is in; e: how far off it stays
  const dodge=(M,p,e,s2)=>{let hit=0;inv(M,BONE.PEL*12,p[0],p[1],p[2],s2);const y=q[1];if(y>Hy[0]-.03&&y<Hy[Hn-1]){const v=cl((y-Hy[0])/(Hy[1]-Hy[0]),0,Hn-1.001),i=floor(v),f=v-i,a=((atan2(q[0],q[2])/(2*PI)+1)%1)*24,j=floor(a)%24,g=a-floor(a),j2=(j+1)%24,A=H.r[i],B=H.r[i+1];let R=(A[j]*(1-g)+A[j2]*g)*(1-f)+(B[j]*(1-g)+B[j2]*g)*f;if(y<Hy[0])R*=1-(Hy[0]-y)/.03;const r=hypot(q[0],q[2]);if(r<R+e){const k=(R+e)/(r||1e-4);fwd(M,BONE.PEL*12,p,q[0]*k,y,q[2]*k);hit=1}}
    const n_=LG.length;for(const sd of[-1,1]){for(const up of[1,0]){const b=(up?(sd<0?12:15):(sd<0?13:16))*12;inv(M,b,p[0],p[1],p[2],s2);const y=q[1];if(up?y>1.09||y<.55:y>.60||y<.2)continue;let i=1;while(i<n_-1&&LG[i][0]>y)i++;const A=LG[i-1],B=LG[i],t=cl((A[0]-y)/(A[0]-B[0])),cx=A[1]+(B[1]-A[1])*t,cz=A[2]+(B[2]-A[2])*t,rx=A[3]+(B[3]-A[3])*t+e,rz=A[4]+(B[4]-A[4])*t+e,u=(q[0]*sd-cx)/rx,v=(q[2]-cz)/rz,E=u*u+v*v;if(E<1){const k=1/(sqrt(E)||1e-3);fwd(M,b,p,sd*(cx+u*k*rx),y,cz+v*k*rz);hit=1}}}
    return hit};
  const X=[0,0,0],Y=[0,0,0],Z=[0,0,0];
  return{o,f,S,step(dt,far){const B=z.b,M=B.M;if(!M)return;const s=z.g.scale.x||1,s2=s*s,t=performance.now()/1000-t0,gy=z.g.position.y-(z.air||0);
    const vis=far<70;o.visible=vis;for(const q of f)q.visible=far<(q.kd?70:45);if(!vis){fresh=true;return}o.castShadow=!low&&far<4.5;
    o.geometry=G.geos[low?(far<6.5?1:2):far<4.5?0:far<12?1:2];for(const q of f){const g=G.fur[q.kd];g.setDrawRange(0,floor(g.n*(low?far<6.5?.45:.28:1)*(far>18?.4:far>9?.65:1))*g.per)}
    for(let i=0;i<NB;i++){const a=i*12,b=i*16;BM[b]=M[a];BM[b+1]=M[a+4];BM[b+2]=M[a+8];BM[b+3]=0;BM[b+4]=M[a+1];BM[b+5]=M[a+5];BM[b+6]=M[a+9];BM[b+7]=0;BM[b+8]=M[a+2];BM[b+9]=M[a+6];BM[b+10]=M[a+10];BM[b+11]=0;BM[b+12]=M[a+3];BM[b+13]=M[a+7];BM[b+14]=M[a+11];BM[b+15]=1}
    // where everything would hang
    for(const C of S){const c=C.c,k=c.b*12;for(let i=0;i<C.P.length;i++){const P=C.P[i],r=c.j[i];X[0]=X[1]=X[2]=0;fwd(M,k,X,r[0],r[1],r[2]);P[6]=X[0];P[7]=X[1];P[8]=X[2];if(!i&&hypot(P[0]-X[0],P[1]-X[1],P[2]-X[2])>.9*s)fresh=true}}
    if(fresh)for(const C of S)for(const P of C.P)for(let j=0;j<3;j++)P[j]=P[j+3]=P[j+6];
    const h=min(dt,.05),ns=far>26||low&&far>6.5&&h<.022?1:low||h<=.022?2:3,e=h/ns,w=B.sway||[0,0,0,0];
    for(let it=0;it<ns;it++){const u=(it+1)/ns;
      for(const C of S){const c=C.c,K=c.k||30,P=C.P,D=exp(-e*(c.rigid?3.5:4.4)),A=exp(-e*1.3),r0=P[0],mx=3.2*s*e;
        for(let i=0;i<P.length;i++){const p=P[i];if(!i){for(let j=0;j<3;j++){p[3+j]=p[j];p[j]+=(p[6+j]-p[j])*(1/(ns-it))}continue}
          const g=c.rigid?1:i/(P.length-1),wx=sin(t*1.7+c.first*.9+i)*.5+sin(t*.6)*.6,wz=cos(t*1.3+c.first*1.3);let vv=0;for(let j=0;j<3;j++){const rj=r0[j]-r0[3+j],v=(p[j]-p[3+j]-rj)*D;Z[j]=v;vv+=v*v}vv=sqrt(vv);vv=vv>mx?mx/vv:1;for(let j=0;j<3;j++){const rj=r0[j]-r0[3+j],v=(rj+Z[j]*vv)*A;p[3+j]=p[j];p[j]+=v+(p[6+j]-p[j])*K*e*e}
          p[1]-=9*e*e;p[0]+=wx*.5*g*e*e;p[2]+=wz*.4*g*e*e}}
      for(let r=0;r<2;r++){
        const R=G.ring,nR=R.length;if(nR>2)for(let k=1;k<S[R[0]].P.length;k++)for(let i=0;i<nR;i++){const A=S[R[i]],B_=S[R[(i+1)%nR]],a=A.P[k],b=B_.P[k],ra=A.c.j[k],rb=B_.c.j[k],l0=hypot(ra[0]-rb[0],ra[2]-rb[2])*s,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1e-4,L=l<l0*.80?l0*.80:l>l0*1.32?l0*1.32:l;if(L!==l){const f=(L-l)/l*.5,g=f*.8;a[0]-=dx*f;a[1]-=dy*f;a[2]-=dz*f;b[0]+=dx*f;b[1]+=dy*f;b[2]+=dz*f;a[3]-=dx*g;a[4]-=dy*g;a[5]-=dz*g;b[3]+=dx*g;b[4]+=dy*g;b[5]+=dz*g}}
        for(const C of S)if(C.c.mate!==undefined){/* the two sides of one cloth */const E=S[C.c.mate];for(let i=1;i<C.P.length;i++){const p=C.P[i],q_=E.P[i],r1=C.c.j[i],r2=E.c.j[i],l0=hypot(r1[0]-r2[0],r1[1]-r2[1],r1[2]-r2[2])*s,dx=q_[0]-p[0],dy=q_[1]-p[1],dz=q_[2]-p[2],l=hypot(dx,dy,dz)||1e-4,L=l<l0*.86?l0*.86:l>l0*1.04?l0*1.04:l;if(L!==l){const f=(L-l)/l*.5,g=f*.8;p[0]-=dx*f;p[1]-=dy*f;p[2]-=dz*f;q_[0]+=dx*f;q_[1]+=dy*f;q_[2]+=dz*f;p[3]-=dx*g;p[4]-=dy*g;p[5]-=dz*g;q_[3]+=dx*g;q_[4]+=dy*g;q_[5]+=dz*g}}}
        for(const C of S){const c=C.c,P=C.P;for(let i=1;i<P.length;i++){const p=P[i],a=P[i-1],l0=c.seg[i-1].l*s,cl_=(c.out||.010);Y[0]=p[0];Y[1]=p[1];Y[2]=p[2];if(dodge(M,p,cl_,s2)|(p[1]<gy+.014)){if(p[1]<gy+.014)p[1]=gy+.014;for(let j=0;j<3;j++)p[3+j]+=(p[j]-Y[j])*.92}
          if(c.long){X[0]=(p[0]+a[0])/2;X[1]=(p[1]+a[1])/2;X[2]=(p[2]+a[2])/2;const x=X[0],y=X[1],z_=X[2];if(dodge(M,X,cl_,s2)){p[0]+=(X[0]-x)*1.8;p[1]+=(X[1]-y)*1.8;p[2]+=(X[2]-z_)*1.8}}
          const dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2],l=hypot(dx,dy,dz)||1e-4,f=l0/l;p[0]=a[0]+dx*f;p[1]=a[1]+dy*f;p[2]=a[2]+dz*f}}}}
    fresh=false;
    // the pieces between the joints
    const nR=G.ring.length;for(let ci=0;ci<S.length;ci++){const C=S[ci],c=C.c,k=c.b*12,ri=c.ring?G.ring.indexOf(ci):-1;for(let i=0;i<c.seg.length;i++){const g=c.seg[i],a=C.P[i],b=C.P[i+1];let l=0;for(let j=0;j<3;j++){Y[j]=a[j]-b[j];l+=Y[j]*Y[j]}l=1/(sqrt(l)||1);for(let j=0;j<3;j++)Y[j]*=l;
      for(let j=0;j<3;j++)X[j]=(M[k+j*4]*g.x[0]+M[k+j*4+1]*g.x[1]+M[k+j*4+2]*g.x[2])/s;
      if(ri>=0){const A=S[G.ring[(ri+nR-1)%nR]].P[i+1],D=S[G.ring[(ri+1)%nR]].P[i+1];let m=0;for(let j=0;j<3;j++)m+=(D[j]-A[j])**2;m=.65*(i+1)/c.seg.length/(sqrt(m)||1);for(let j=0;j<3;j++)X[j]=X[j]*.6+(D[j]-A[j])*m}
      const xy=X[0]*Y[0]+X[1]*Y[1]+X[2]*Y[2];l=0;for(let j=0;j<3;j++){X[j]-=Y[j]*xy;l+=X[j]*X[j]}l=1/(sqrt(l)||1);for(let j=0;j<3;j++)X[j]*=l;Z[0]=X[1]*Y[2]-X[2]*Y[1];Z[1]=X[2]*Y[0]-X[0]*Y[2];Z[2]=X[0]*Y[1]-X[1]*Y[0];
      const o_=(c.first+i)*16,r=c.j[i];for(let u=0;u<3;u++)for(let v=0;v<3;v++)BM[o_+u*4+v]=s*(X[v]*g.x[u]+Y[v]*g.y[u]+Z[v]*g.z[u]);BM[o_+3]=BM[o_+7]=BM[o_+11]=0;for(let v=0;v<3;v++)BM[o_+12+v]=a[v]-(BM[o_+v]*r[0]+BM[o_+4+v]*r[1]+BM[o_+8+v]*r[2]);BM[o_+15]=1}}
    sk.boneTexture.needsUpdate=true;
   },gone(){scene.remove(o,...f);sk.dispose()}}}
