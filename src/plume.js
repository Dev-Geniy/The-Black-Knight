// ===== the feathers of the King of Ravens: every long feather is a leaf of its own, hung on a bone of his body (foes.js draws the body itself).
// All of them are one mesh and one draw call. They lag behind the bones, bristle, fold with the wing, and one by one they tear off when he falls apart into birds
import * as THREE from 'three';
const {sin,cos,abs,min,max,PI,hypot,exp}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const [PEL,SPI,CHE,NEC,HEA,JAW,UAL,FAL,HAL,UAR,FAR,HAR,THL,SHL,FTL,THR,SHR,FTR,E0,E1,E2,E3]=Array.from({length:22},(_,i)=>i);
export const G_={crest:0,ruff:1,mantle:2,armL:3,handL:4,armR:5,handR:6,skirt:7,tail:8,sleeve:9,thigh:10};const NG=11;
// how he goes to pieces: the wave runs over him, t of a place at rest = y*a + |x|*b + c, all that has t below p is gone. RAVU is read by the body too (foes.js)
export const RAVU={wave:{value:new THREE.Vector4(1/2.1,.1,0,-9)},hot:{value:0}};
const nz=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],lp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},U=(a,b)=>a+rn()*(b-a);
// where each feather grows, which way it lies and how long it is: in the body at rest
function coat(J){const F=[],put=(b,g,p,d,n,L,w,o={})=>{d=nz(d);n=nz(add(n,d,-dt3(n,d)));F.push({b,g,p,d,n,L,w,c:o.c??.1,fold:o.fold||0,v:o.v??.13,k:o.k||0,s:rn()})},hd=J[HEA];sd=7;
 for(const s of[-1,1]){const A=s<0?E0:E2,B=s<0?E1:E3,ga=s<0?G_.armL:G_.armR,gh=ga+1,S0=J[A],S1=J[B],S2=add(S1,[s*.48,.06,.02]),S3=add(S2,[s*.2,-.02,.01]);
  // the wing: ten long quills at the hand, then a row down the forearm and one down the arm. When it folds they shut like a fan and hang as a cloak
  for(let i=0;i<10;i++){const t=i/9,a=.06-1.3*t;put(B,gh,add(lp(S3,S2,t),[0,0,-.012-.007*i]),[s*cos(a),sin(a),0],[0,0,1],[.8,.92,1,1.02,1,.96,.9,.84,.79,.75][i],.046+.004*min(1,i/4),{c:-.1,fold:s*(-.06-.1*t-a),v:.16,k:1})}
  for(let i=0;i<10;i++){const t=(i+.4)/10,a=-1.3-.22*t;put(B,gh,add(lp(S2,S1,t),[0,0,-.03-.006*(i%2)]),[s*cos(a),sin(a),0],[0,0,1],.76-.05*t+U(-.02,.02),.056,{c:-.08,fold:s*(-.2-.5*t-a),v:.16,k:1})}
  for(let i=0;i<8;i++){const t=(i+.3)/8,a=-1.52-.1*t;put(A,ga,add(lp(S1,S0,t),[0,0,-.03-.006*(i%2)]),[s*cos(a),sin(a),0],[0,0,1],.74+.05*t+U(-.02,.02),.06,{c:-.08,fold:s*.36,v:.16,k:1})}
  // two rows of coverts before the quills and one behind
  for(const [n,L,w,z,g2] of[[18,.36,.042,.012,0],[20,.2,.034,.026,1],[15,.34,.042,-.05,2]])for(let i=0;i<n;i++){const t=(i+.5)/n,out=t<.62,q=out?lp(S3,S1,t/.62):lp(S1,S0,(t-.62)/.38),a=out?-.35-1.0*(t/.62):-1.5;put(out?B:A,out?gh:ga,add(q,[0,.01-.012*g2,z]),[s*cos(a),sin(a),g2<2?.05:-.05],[0,0,g2<2?1:-1],L*(out?1:.95)+U(-.02,.02),w,{c:.06,fold:out?s*(-.12-a)*.8:s*.3})}
  // the sleeve: long feathers from the upper arm and the elbow
  const Ua=s<0?UAL:UAR,Fa=s<0?FAL:FAR,u0=J[Ua],u1=J[Fa],D=nz(add(u1,u0,-1)),ot=nz(cr([0,0,1],D)).map(x=>-x*1);
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){const f=(i/6-.5)*3.7+PI,q=add([ot[0]*cos(f),ot[1]*cos(f),0],[0,0,sin(f)]);put(Ua,G_.sleeve,add(add(u0,D,.02+.065*j),q,.06),add(D,q,.3-.03*j),q,.2+.028*j,.032,{c:.14})}
  for(let i=0;i<8;i++){const t=.06+.1*i,p=lp(u1,J[s<0?HAL:HAR],t);put(Fa,G_.sleeve,add(p,[0,0,-.03]),[-s*.05,-1,-.75],[0,.6,-1],.27-.018*i,.03,{c:.12})}
  const T=J[s<0?THL:THR];for(let i=0;i<11;i++){const f=i/11*2*PI,q=[sin(f),0,cos(f)];put(s<0?THL:THR,G_.thigh,add(T,[q[0]*.085,-.12-.05*(i%2),q[2]*.09]),[q[0]*.12,-1,q[2]*.12-.05],q,.26+.04*(i%3),.034,{c:.1})}}
 // the ruff: four rows of narrow hackles that make the neck as thick as the shoulders
 for(let j=0;j<4;j++){const n=19;for(let i=0;i<n;i++){const f=(i+.5*(j%2))/n*2*PI,q=[sin(f),0,cos(f)],r=.128+.031*j;put(j<2?NEC:CHE,G_.ruff,[q[0]*r,1.63-.056*j,.012+q[2]*r*1.05],[q[0]*(.62-.06*j),-1,q[2]*(.62-.06*j)],add(q,[0,.5,0]),  .2+.04*j+U(-.02,.03),.027,{c:.1,v:.1,k:2})}}
 // the mantle of a king: five rows over the shoulders and down the back, the lowest are long
 for(let j=0;j<5;j++){const n=[15,16,15,13,11][j],w=[2.75,2.6,2.2,1.8,1.45][j];for(let i=0;i<n;i++){const f=PI+(i/(n-1)-.5)*2*w,q=[sin(f),0,cos(f)],back=max(0,-q[2]);put(j<3?CHE:SPI,G_.mantle,[q[0]*(.232+.004*j),1.47-.085*j-.02*(1-back),.0+q[2]*(.215+.004*j)],[q[0]*.3,-1,q[2]*.32],add(q,[0,.25,0]),.27+.06*j*(.5+.5*back)+U(-.02,.03),.044,{c:.09})}}
 // skirts and the tail
 for(let j=0;j<3;j++)for(let i=0;i<17;i++){const f=(i+.5*(j%2))/17*2*PI,q=[sin(f),0,cos(f)],fr=max(0,q[2]);put(PEL,G_.skirt,[q[0]*(.15+.012*j),.99-.045*j,-.015+q[2]*(.145+.012*j)],[q[0]*.42,-1,q[2]*.3-.12],q,((j<2?.5:.34)+.1*max(0,-q[2]))*(1-.42*fr)+U(-.03,.03),.042,{c:.08})}
 for(let i=0;i<13;i++){const x=(i-6)/6,X=abs(x);put(PEL,G_.tail,[x*.09,.95-.03*X,-.14-.02*(1-X)],[x*.62,-.72-.34*X,-1],[x*1.15,1,-.6],.94-.26*X*X,.072,{c:-.12,v:.12,k:1})}
 // the crest behind the crown: it lies flat while he is calm and stands up when he is not
 for(let j=0;j<2;j++)for(let i=0;i<8-j;i++){const x=(i-(7-j)/2)/3.5;put(HEA,G_.crest,add(hd,[x*.085,.185-.05*j-.03*x*x,-.115-.02*j]),[x*.5,-.12-.25*j,-1],[x*.4,1,-.25],  .32-.05*abs(x)+.05*j,.034,{c:.12,v:.1,k:2})}
 return F}
const ROW=[0,.2,.45,.72,1],PRO=[[.45,.95,1,.8,.1],[.42,.85,1,.92,.22],[.6,1,.82,.5,.04]];
export function makePlume(k,{shadow=true}={}){const F=coat(k.J),n=F.length,R=ROW.length,P=[],N=[],A=[],Q=[],V_=[],C=[],I=[];
 F.forEach((f,i)=>{const x=nz(cr(f.d,f.n)),pr=PRO[f.k],o=P.length/3;for(let r=0;r<R;r++){const v=ROW[r],w=f.w*pr[r],bend=f.c*f.L*v*v;for(const u of[-1,0,1]){const q=add(add(add(f.p,f.d,f.L*v),x,u*w),f.n,(u?0:f.w*f.v*2)-bend+.0006*(i%7));P.push(...q);const nn=nz(add(add(f.n,x,u*.38),f.d,2*f.c*v));N.push(...nn);A.push(...f.p);Q.push(f.b,f.g,f.s,v);V_.push(u,f.L,f.fold,f.k);C.push(...f.n)}}
  for(let r=0;r<R-1;r++)for(let c=0;c<2;c++){const a=o+r*3+c;I.push(a,a+1,a+3,a+1,a+4,a+3)}});
 const g=new THREE.BufferGeometry(),S=(m,a,c)=>g.setAttribute(m,new THREE.Float32BufferAttribute(a,c));S('position',P,3);S('normal',N,3);S('aB',A,3);S('aQ',Q,4);S('aU',V_,4);S('aN',C,3);g.setIndex(I);
 const uM={value:new Float32Array(22*12)},uL={value:Array.from({length:NG},()=>new THREE.Vector4())},uF={value:new THREE.Vector2(1,1)},uT={value:0},uH={value:new THREE.Color(0)},uS={value:3};
 const HEAD=`attribute vec3 aB,aN;attribute vec4 aQ,aU;uniform vec4 uM[66];uniform vec4 uL[${NG}];uniform vec2 uF;uniform float uT,uS;uniform vec4 uW;varying vec4 vQ;varying vec3 vK;
vec3 bn(vec3 p,int b,float w){vec4 q=vec4(p,w);return vec3(dot(uM[b],q),dot(uM[b+1],q),dot(uM[b+2],q));}
vec3 plume(out vec3 no){int b=int(aQ.x+.5)*3,g=int(aQ.y+.5);float v=aQ.w,L=aU.y,s=aQ.z,v2=v*v;vec4 lg=uL[g];vec3 q=position-aB,m=normal;
 float t=aB.y*uW.x+abs(aB.x)*uW.y+uW.z+(s-.5)*.14,e=smoothstep(t,t+.2,uW.w);
 float fa=aU.z*(aB.x<0.?uF.x:uF.y);if(aU.z!=0.){float c=cos(fa),d=sin(fa);q.xy=vec2(c*q.x-d*q.y,d*q.x+c*q.y);m.xy=vec2(c*m.x-d*m.y,d*m.x+c*m.y);}
 q+=aN*lg.w*(v*.35+v2)*L*(.8+.5*s);
 if(e>0.){float r=e*(5.+9.*s),c=cos(r),d=sin(r);vec3 ax=normalize(aN+vec3(s-.5,.3,.5-s));q=q*c+cross(ax,q)*d+ax*dot(ax,q)*(1.-c);m=m*c+cross(ax,m)*d+ax*dot(ax,m)*(1.-c);q*=1.-e;}
 no=normalize(bn(m,b,0.));vec3 w=bn(aB+q,b,1.);
 w+=lg.xyz*v2*L+(vec3(sin(uT*1.7+s*20.),.4*sin(uT*2.3+s*31.),cos(uT*1.4+s*17.))*.016+vec3(sin(uT*6.+s*50.+v*3.),0.,cos(uT*5.3+s*40.))*.004)*v2*L*uS;
 if(e>0.){vec3 o=normalize(bn(aN,b,0.));w+=(o*(.5+.9*s)+vec3(sin(s*40.),.5+s,cos(s*40.))*.6)*e*e*uS*.5;}
 vQ=vec4(aU.x,v,s,L);vK=vec3(e,aU.w,float(g));return w;}
`;
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.3,side:THREE.DoubleSide,envMapIntensity:.42}),bind=s=>{Object.assign(s.uniforms,{uM,uL,uF,uT,uS,uW:RAVU.wave});s.vertexShader=HEAD+s.vertexShader};
 // the picture of a feather: the quill, the barbs that run off it, gaps where they came apart, and the oil that is blue, violet or green as it turns
 const CUT=`float u_=vQ.x,v_=vQ.y,s_=vQ.z,a_=abs(u_);float h1=fract(s_*71.3),h2=fract(s_*137.7),h3=fract(s_*311.1);if(vK.x>.995)discard;
 if(vK.y<1.5){float sg=h1>.5?1.:-1.;if(u_*sg>.16&&abs(v_-(.45+.32*h2)+a_*.10)<.011*(a_+.2))discard;if(-u_*sg>.3&&abs(v_-(.62+.3*h3)+a_*.12)<.012*a_)discard;}
 if(a_>.8+.2*sin(v_*90.*vQ.w+s_*60.)*sin(v_*37.*vQ.w+s_*9.)&&v_>.12)discard;`;
 m.onBeforeCompile=s=>{bind(s);s.uniforms.uH=uH;s.uniforms.uHot=RAVU.hot;s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 pn_;vec3 pw_=plume(pn_);vec3 objectNormal=pn_;').replace('#include <begin_vertex>','vec3 transformed=pw_;');
  s.fragmentShader='varying vec4 vQ;varying vec3 vK;uniform vec3 uH;uniform float uHot;\n'+s.fragmentShader.replace('#include <map_fragment>',CUT+`float fw_=fwidth(v_*vQ.w*64.),ba_=sin((v_*vQ.w-a_*.05)*400.)*clamp(1.2-fw_*.5,0.,1.),qu_=smoothstep(.09,.03,a_)*(1.-v_*.75);
 vec3 bs_=mix(vec3(.0085,.0095,.017),vec3(.020,.022,.040),h1*.6+.4*v_)*.55*(1.+.28*ba_)*(.45+.55*smoothstep(.0,.22,v_));bs_*=1.-.35*smoothstep(.55,1.,a_);bs_=mix(bs_,vec3(.07,.068,.08),qu_*.8);diffuseColor.rgb=bs_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(.40+.12*ba_+.18*(1.-v_)-.1*qu_,.2,1.);')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=vec3(.15,.20,.46)*(abs(vK.z-8.)<.5?.35:1.);')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+vec3(0.,ba_*.10,0.)+dFdx(vViewPosition)*0.);')
   .replace('#include <emissivemap_fragment>',`{float nv_=abs(dot(normalize(vViewPosition),normal)),fr_=pow(1.-nv_,1.6);vec3 oil_=mix(mix(vec3(.05,.13,.42),vec3(.24,.08,.46),smoothstep(.15,.6,fr_+.25*h2)),vec3(.03,.30,.27),smoothstep(.55,.95,fr_+.2*h3));diffuseColor.rgb+=oil_*(.04+.13*fr_)*(.35+.65*v_)*(1.-qu_);totalEmissiveRadiance+=uH*(.35+.65*fr_)+vec3(.55,.22,1.15)*(1.5*vK.x*(1.-vK.x)+uHot*step(2.5,vK.z)*step(vK.z,6.5)*(.12*v_+.9*smoothstep(.55,1.,a_)*v_*v_)*(.4+.6*h1));}`)};
 m.customProgramCacheKey=()=>'plume';
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});d.onBeforeCompile=s=>{bind(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 pn_;vec3 transformed=plume(pn_);');s.fragmentShader='varying vec4 vQ;varying vec3 vK;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vK.x>.6)discard;')};d.customProgramCacheKey=()=>'plumed';
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.customDepthMaterial=d;mesh.matrixAutoUpdate=false;mesh.visible=false;
 // each group of feathers is pulled by a weight on a spring: at(bone, place) is where its tips would be if they did not lag
 const Y=k.J,TIP=[[HEA,add(Y[HEA],[0,.17,-.42])],[NEC,add(Y[NEC],[0,-.1,.12])],[CHE,[0,1.05,-.25]],[E0,add(Y[E1],[.2,-.7,-.03])],[E1,add(Y[E1],[-.75,-.55,0])],[E2,add(Y[E3],[-.2,-.7,-.03])],[E3,add(Y[E3],[.75,-.55,0])],[PEL,[0,.5,-.05]],[PEL,[0,.35,-1.0]],[CHE,[0,1.1,0]],[PEL,[0,.6,0]]],LL=[.3,.24,.4,.7,.8,.7,.8,.5,.95,.25,.28],KK=[190,170,95,75,60,75,60,85,60,170,170],CC=[15,14,9,8,7,8,7,9,7.5,14,14];
 const W=TIP.map(()=>({x:[0,0,0],v:[0,0,0],o:[0,0,0]}));let fresh=true;
 const at=(M,b,p,o)=>{const i=b*12;o[0]=M[i]*p[0]+M[i+1]*p[1]+M[i+2]*p[2]+M[i+3];o[1]=M[i+4]*p[0]+M[i+5]*p[1]+M[i+6]*p[2]+M[i+7];o[2]=M[i+8]*p[0]+M[i+9]*p[1]+M[i+10]*p[2]+M[i+11];return o},tt=[0,0,0];
 return{mesh,F,n,at,reset(){fresh=true},
  // t of the wave for a feather, and where it sits now
  when:i=>{const f=F[i],w=RAVU.wave.value;return f.p[1]*w.x+abs(f.p[0])*w.y+w.z+(f.s-.5)*.14},seat:(M,i,o)=>at(M,F[i].b,F[i].p,o),
  update(z,dt,fl=0,crest=0){const b=z.b,M=b.M;if(!M)return;if(uM.src!==M){uM.src=M;uM.value=M.subarray?M.subarray(0,264):M}uT.value=performance.now()/1000;uS.value=z.g.scale.x;const wg=b.wg;if(wg){const r=b.wgR||wg;uF.value.set(cl(1-wg[0]),cl(1-r[0]))}
   uH.value.setRGB(b.hit[0],b.hit[1],b.hit[2]);const h0=min(dt,.05),st=max(1,Math.ceil(h0/.012)),h=h0/st,mx=.62;
   TIP.forEach(([bo,p],i)=>{const w=W[i];at(M,bo,p,tt);if(fresh||hypot(tt[0]-w.x[0],tt[1]-w.x[1],tt[2]-w.x[2])>7){w.x=tt.slice();w.v=[0,0,0];w.o=tt.slice()}
    const o0=w.o.slice();for(let q=1;q<=st;q++)for(let j=0;j<3;j++){const T=o0[j]+(tt[j]-o0[j])*q/st;w.v[j]+=((T-w.x[j])*KK[i]-w.v[j]*CC[i]-(j===1?0:0))*h;w.x[j]+=w.v[j]*h}w.o=tt.slice();
    let x=w.x[0]-tt[0],y=w.x[1]-tt[1],c=w.x[2]-tt[2];const L=LL[i]*uS.value,l=hypot(x,y,c)/L,k_=l>1e-4?mx*(1-exp(-l/mx))/l/LL[i]:0;uL.value[i].set(x*k_,y*k_,c*k_,(i===0?crest:i===1?fl*1.15:i===2?fl*.55:i===9?fl*.7:i===8?.12*fl:i===7?fl*.3:i===10?fl*.4:.1*fl))});fresh=false},
  dispose(){g.dispose();m.dispose();d.dispose()}}}
