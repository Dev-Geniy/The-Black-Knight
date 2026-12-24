// ===== marks of danger and shock waves: living ground instead of thin circles. The mark lies on the real relief, fills with power and cracks open when the blow comes
import * as THREE from 'three';
const GL=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.3+vn(p*4.3+1.9)*.15;}
float crk(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
`;
const VS='attribute vec2 q;varying vec2 vQ,vW;void main(){vQ=q;vW=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS='uniform float t,k,a,R,th,mode,asp;uniform vec3 tint;varying vec2 vQ,vW;\n'+GL+`
void main(){
 float n=fb(vW*1.4),e=0.,dk=0.,dn;vec3 hot,cold;
 if(th<.5){cold=vec3(1.,.13,.015);hot=vec3(1.6,.78,.26);}else if(th<1.5){cold=vec3(.09,.3,.02);hot=vec3(.62,.95,.18);}else if(th<2.5){cold=vec3(.3,.08,.85);hot=vec3(1.15,.75,1.9);}else{cold=tint*.75;hot=tint*1.25+vec3(.35);}
 vec3 c;float mixh;
 if(mode<.5){ // ---- a circle that is about to be struck
  float r=length(vQ),an=atan(vQ.y,vQ.x),rr=r+(n-.5)*.05;
  if(th>1.5&&th<2.5)rr+=.045*abs(sin(an*9.+t*.6));
  float d=(1.-rr)*R,in_=smoothstep(-.02,.06,d),fd=(k-rr)*R,fill=smoothstep(-.02,.35,fd),line=exp(-d*d*(R<2.?260.:120.))*(.35+1.1*smoothstep(.3,.62,vn(vec2(an*5.+3.,t*.5))+.25*k)),glow=exp(-max(d,0.)*(R<2.?4.5:2.6))*in_,fr=exp(-abs(fd)*4.5)*in_;
  float b=0.;
  if(th<.5||th>2.5){float v=crk(vW*(R<2.?1.7:.8)+vec2(n,fb(vW*1.1+9.))*1.5);b=smoothstep(.1,.0,v)*(.14+1.35*fill)*(.35+1.1*n)+fill*fb(vW*2.3-t*.5)*.28;dk=.42+.4*fill;}
  else if(th<1.5){vec2 w=vW*.8;float f=fb(w+fb(w*1.3+t*.22)*1.8-t*.1);vec2 g=vW*1.5,i=floor(g);vec2 o=h2(i);float ph=fract(t*.75+o.x*3.),bd=length(fract(g)-.3-.4*o)*2.,bb=exp(-pow((bd-ph*.55)*13.,2.))*(1.-ph);b=pow(f,3.2)*(.55+1.8*fill)+bb*(.35+.9*fill);b+=smoothstep(.72,.95,sin(an*7.+n*5.+r*3.))*.16;dk=.6+.28*fill;}
  else{float s=an*5.+log(r+.12)*6.-t*(2.+5.*k),f=pow(.5+.5*sin(s+n*2.6),7.);b=f*(.25+1.1*fill)*smoothstep(.02,.4,r)+pow(.5+.5*sin(-s*1.6+n*4.),14.)*.35*fill;dk=.5+.34*(1.-r);}
  float warn=k>.72?.75+.6*sin(t*34.):1.;
  e=(b*in_+line*1.15*warn+glow*(.12+.38*k)+fr*.5);dk*=in_;dk=max(dk,line*.5);mixh=clamp(b*.8+line*.65+fr*.5,0.,1.);
 }else if(mode<1.5){ // ---- a wave running outwards
  float r=length(vQ),an=atan(vQ.y,vQ.x),d=(1.-r)*R,w=vn(vec2(an*(3.+R),R*.7))*.6+vn(vec2(an*17.,2.))*.4;d+=(w-.5)*min(1.,R*.22);
  float wd=.35+R*.05,lead=exp(-pow(d/wd*(d<0.?4.:1.5),2.)),tr=step(0.,d)*exp(-d/(R*.24+.25)),v=smoothstep(.1,.0,crk(vW*.9+vec2(n,fb(vW*1.2+4.))*1.7))*smoothstep(.45,.75,n+w*.3);
  e=lead*(.25+1.1*w*w)+tr*(v*.6+.18*pow(w,2.)+.06);dk=tr*.4+lead*.2;mixh=clamp(lead*.75+v*.4,0.,1.);e*=smoothstep(1.12,1.02,r);dk*=smoothstep(1.12,1.02,r);
 }else{ // ---- a lane: something heavy will run or fall here
  float x=abs(vQ.x),y=vQ.y,ex=(1.-x)*R+(n-.5)*.35,ey=min(y,1.-y)*asp,d=min(ex,ey),in_=smoothstep(-.02,.08,d),fd=(k-y)*asp,fill=smoothstep(-.05,.6,fd+(n-.5));
  float ar=fract((y*asp+x*R*.75)/3.2-t*.9),ch=smoothstep(.62,.8,ar)*smoothstep(1.,.86,ar)*smoothstep(1.,.35,x),v=smoothstep(.1,.0,crk(vW*.7+vec2(n,fb(vW*1.1+9.))*1.6)),line=exp(-d*d*90.)*(.3+1.1*n);
  e=(line+exp(-max(d,0.)*1.7)*.3+ch*(.1+.3*n*n)+v*(.1+1.2*fill)+exp(-abs(fd)*1.4)*.7*step(0.02,k)*step(k,.98))*in_;dk=(.42+.36*fill)*in_;mixh=clamp(v*fill+line*.6+ch*.25,0.,1.);
 }
 c=mix(cold,hot,mixh)*e;gl_FragColor=vec4(c*a,dk*a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const TH={fire:0,bog:1,raven:2,own:3};
export function makeZones(X){const {scene,S,H}=X,A=56,RR=[0,.2,.4,.58,.74,.87,.95,1,1.1],all=[],time={value:0};
 const mat=(th,mode)=>new THREE.ShaderMaterial({uniforms:{t:time,k:{value:0},a:{value:1},R:{value:1},th:{value:th},mode:{value:mode},asp:{value:1},tint:{value:new THREE.Color(1,.5,.2)}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const IX=[];for(let r=0;r<RR.length-1;r++)for(let i=0;i<A;i++){const j=(i+1)%A,a=r*A+i,b=r*A+j,c=a+A,d=b+A;IX.push(a,c,b,b,c,d)}
 const Q=new Float32Array(RR.length*A*2);RR.forEach((r,n)=>{for(let i=0;i<A;i++){const a=i/A*Math.PI*2;Q[(n*A+i)*2]=Math.sin(a)*r;Q[(n*A+i)*2+1]=Math.cos(a)*r}});
 const base=(x,z,m)=>m.flat?m.position.y:S.isle||S.site?H(x,z):Math.max(0,m.position.y-.6);
 // it behaves like an ordinary mesh: place it, scale it, set the opacity; t and T count down to the blow
 function disc(th=0,mode=0,color){const g=new THREE.BufferGeometry(),P=new Float32Array(RR.length*A*3);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(Q,2));g.setIndex(IX);const m=new THREE.Mesh(g,mat(th,mode)),u=m.material.uniforms;if(color!==undefined)u.tint.value.set(color);
  m.frustumCulled=false;m.renderOrder=6;m.castShadow=false;m.visible=false;m.k=0;let ox=NaN,oz=0,os=0,oy=0;
  m.updateMatrixWorld=()=>{if(m.parent)m.matrixWorld.copy(m.parent.matrixWorld);if(!m.visible)return;const p=m.position,s=m.scale.x;u.R.value=s;u.a.value=m.material.opacity;u.k.value=m.T?Math.min(1,1-Math.max(0,m.t)/m.T):m.k;if(p.x===ox&&p.z===oz&&s===os&&p.y===oy)return;ox=p.x;oz=p.z;os=s;oy=p.y;for(let i=0;i<Q.length/2;i++){const x=p.x+Q[i*2]*s,z=p.z+Q[i*2+1]*s;P[i*3]=x;P[i*3+1]=base(x,z,m)+(m.flat?0:.13);P[i*3+2]=z}g.attributes.position.needsUpdate=true};
  all.push(m);scene.add(m);return m}
 // a lane w wide and L long round its middle
 const NX=6,NL=40;const SI=[],SQ=new Float32Array((NX+1)*(NL+1)*2);for(let l=0;l<=NL;l++)for(let x=0;x<=NX;x++){const i=l*(NX+1)+x;SQ[i*2]=x/NX*2-1;SQ[i*2+1]=l/NL;if(l<NL&&x<NX)SI.push(i,i+1,i+NX+1,i+1,i+NX+2,i+NX+1)}
 function lane(th=0){const g=new THREE.BufferGeometry(),P=new Float32Array(SQ.length/2*3);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(SQ,2));g.setIndex(SI);const m=new THREE.Mesh(g,mat(th,2)),u=m.material.uniforms;m.frustumCulled=false;m.renderOrder=6;m.castShadow=false;m.visible=false;m.k=0;
  m.updateMatrixWorld=()=>{if(m.parent)m.matrixWorld.copy(m.parent.matrixWorld);u.a.value=m.material.opacity;u.k.value=m.k};
  m.lay=(x,z,ux,uz,w,L)=>{u.R.value=w/2;u.asp.value=L;m.k=0;for(let i=0;i<SQ.length/2;i++){const c=SQ[i*2]*w/2,l=(SQ[i*2+1]-.5)*L,X_=x+uz*c+ux*l,Z_=z-ux*c+uz*l;P[i*3]=X_;P[i*3+1]=(S.isle||S.site?H(X_,Z_):0)+.17;P[i*3+2]=Z_}g.attributes.position.needsUpdate=true;m.visible=true;return m};
  all.push(m);scene.add(m);return m}
 // waves: a pool of rings that run out by themselves
 let lane0=null;const run=[],col=new THREE.Color();function wave(p,r,color,T=.4,flat){let w=run.find(q=>!q.m.visible);if(!w){if(run.length>23)w=run.sort((a,b)=>a.t-b.t)[0];else{w={m:disc(3,1,color)};run.push(w)}}const u=w.m.material.uniforms,g=S.isle||S.site?H(p.x,p.z):0;u.tint.value.copy(col.set(color));w.m.flat=flat??p.y-g>.55;w.m.position.set(p.x,p.y+(w.m.flat?.1:0),p.z);w.r=r;w.t=w.T=T;w.m.scale.setScalar(.05);w.m.visible=true;w.m.material.opacity=1}
 function step(dt){for(const w of run)if(w.m.visible){w.t-=dt;const k=1-Math.max(0,w.t)/w.T,e=1-(1-k)*(1-k)*(1-k);w.m.scale.setScalar(Math.max(.05,w.r*e));w.m.material.opacity=1.15*Math.pow(1-k,.8);if(w.t<=0)w.m.visible=false}
  // sparks, bubbles and feathers over the marks
  if(X.puff&&dt>0)for(const m of all)if(m.visible&&m.material.uniforms.mode.value<.5&&m.scale.x>1.1&&Math.random()<dt*m.scale.x*4){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*m.scale.x*.95,x=m.position.x+Math.sin(a)*r,z=m.position.z+Math.cos(a)*r,th=m.material.uniforms.th.value,c=th<.5?0xff7a2a:th<1.5?0x9cff4a:th<2.5?(Math.random()<.5?0x14101f:0xa070ff):0xffa050,dark=c===0x14101f;X.fx.push({o:X.puff(new THREE.Vector3(x,base(x,z,m)+.15,z),c,.05+Math.random()*(dark?.22:.1),.95,!dark),t:.5+Math.random()*.7,s:-.05,mat:1,v:new THREE.Vector3((Math.random()-.5)*.6,3.2+Math.random()*3,(Math.random()-.5)*.6)})}}
 return{disc,lane,wave,step,all,tick:()=>time.value=performance.now()/1000%1000,show(x,y,z){for(const m of[...all.slice(0,1),lane0||(lane0=lane(0))])if(m.lay)m.lay(x,z,0,1,3,6);else{m.position.set(x,y,z);m.scale.setScalar(2);m.material.opacity=1;m.visible=true}wave({x,y,z},3,0xff7030,.5)},hide(){for(const m of all)m.visible=false}}}
