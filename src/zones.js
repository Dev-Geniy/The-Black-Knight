// ===== what the ground does before a blow, and the shock waves after it. No drawn circles, lines or arrows:
// the place of a blow reads as cracking, rising earth, a falling shadow, water drawing in or sand running, with its own sound
import * as THREE from 'three';
const GL=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.3+vn(p*4.3+1.9)*.15;}
float crk(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
`;
const VS='attribute vec2 q;varying vec2 vQ,vW;void main(){vQ=q;vW=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// kind: 0 earth, 1 shadow from above, 2 water or bog, 3 sand, 4 nothing to see
const FS='uniform float t,k,a,R,th,mode,asp,kind,glow;uniform vec3 tint;varying vec2 vQ,vW;\n'+GL+`
void main(){
 float n=fb(vW*1.4),e=0.,dk=0.;vec3 c=vec3(0.);
 vec3 cold,hot;
 if(th<.5){cold=vec3(1.,.13,.015);hot=vec3(1.6,.78,.26);}else if(th<1.5){cold=vec3(.09,.3,.02);hot=vec3(.62,.95,.18);}else if(th<2.5){cold=vec3(.3,.08,.85);hot=vec3(1.15,.75,1.9);}else{cold=tint*.75;hot=tint*1.25+vec3(.35);}
 if(mode>.5&&mode<1.5){ // ---- a wave running outwards after a blow
  float r=length(vQ),an=atan(vQ.y,vQ.x),d=(1.-r)*R,w=vn(vec2(an*(3.+R),R*.7))*.6+vn(vec2(an*17.,2.))*.4;d+=(w-.5)*min(1.,R*.22);
  float wd=.35+R*.05,lead=exp(-pow(d/wd*(d<0.?4.:1.5),2.)),tr=step(0.,d)*exp(-d/(R*.24+.25)),v=smoothstep(.1,.0,crk(vW*.9+vec2(n,fb(vW*1.2+4.))*1.7))*smoothstep(.45,.75,n+w*.3);
  e=lead*(.25+1.1*w*w)+tr*(v*.6+.18*pow(w,2.)+.06);dk=tr*.4+lead*.2;float mixh=clamp(lead*.75+v*.4,0.,1.);e*=smoothstep(1.12,1.02,r);dk*=smoothstep(1.12,1.02,r);
  c=mix(cold,hot,mixh)*e;
 }else{ // ---- what comes before the blow
  if(kind>3.5)discard;
  float ed,fl,r,along;
  if(mode<.5){r=length(vQ);float rr=r+(n-.5)*.55+(fb(vW*.45+3.)-.5)*.3;ed=1.-smoothstep(.35,1.05,rr);fl=smoothstep(k*1.15+.08,k*1.15-.3,rr);along=r;}
  else{float x=abs(vQ.x),y=vQ.y;float rr=x+(n-.5)*.7;ed=(1.-smoothstep(.25,1.1,rr))*smoothstep(0.,.1,y)*smoothstep(1.,.9,y);fl=smoothstep(k*1.05+.06,k*1.05-.22,y+(fb(vW*.5)-.5)*.25);r=x;along=y;}
  if(kind<.5){ // earth: fine cracks run out from the place of the blow and the ground darkens, it glows from below only at the last moment
   float v=crk(vW*(R<2.?1.5:.7)+vec2(n,fb(vW*1.1+9.))*1.5),cr=smoothstep(.085,.0,v)*fl;
   float ch=fb(vW*3.1+7.);
   dk=ed*((.06+.2*k*k)*(.5+.8*ch)+cr*(.5+.3*k));
   e=cr*ed*smoothstep(.7,1.,k)*glow*(.5+.8*n);c=mix(cold,hot,.5+.5*n)*e;
  }else if(kind<1.5){ // shadow of what is falling: wide and pale, then small and black
   float s=(mode<.5?r/mix(1.35,.82,k*k):r/mix(1.3,.9,k*k))+(n-.5)*.12,sh=pow(1.-smoothstep(.0,1.,s),1.7);
   if(mode>1.5)sh*=smoothstep(0.,.12,along)*smoothstep(1.,.88,along);
   dk=sh*(.08+.62*k*k);
  }else if(kind<2.5){ // water draws in: a dark slick, foam and bubbles
   vec2 g=vW*1.6,i=floor(g),o=h2(i);float ph=fract(t*(.6+1.2*k)+o.x*3.),bd=length(fract(g)-.3-.4*o)*2.,bb=exp(-pow((bd-ph*.55)*13.,2.))*(1.-ph)*step(.35,o.y);
   float an=atan(vQ.y,vQ.x),sw=fb(vec2(an*2.+r*3.-t*(.8+2.*k),r*4.+t*.3)),fo=smoothstep(.62,.85,sw)*fl;
   dk=ed*(.1+.3*k)*(.6+.6*sw);
   e=ed*(bb*(.25+.6*k)+fo*.22);c=vec3(.78,.9,.92)*e+mix(cold,hot,.5)*e*.15;
  }else{ // sand runs inwards and sinks
   float an=atan(vQ.y,vQ.x),st=fb(vec2(an*5.+n,r*6.+t*(1.+3.*k))),sl=smoothstep(.55,.8,st)*fl;
   dk=ed*((.08+.25*k)*(1.-r*.6)+sl*.25);
   e=ed*sl*.08;c=vec3(1.,.85,.6)*e;
  }
 }
 gl_FragColor=vec4(c*a,dk*a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const TH={fire:0,bog:1,raven:2,own:3};
const KIND={earth:0,shadow:1,water:2,sand:3,none:4};
export function makeZones(X){const {scene,S,H}=X,A=56,RR=[0,.2,.4,.58,.74,.87,.95,1,1.1],all=[],time={value:0};
 const mat=(th,mode,kind)=>new THREE.ShaderMaterial({uniforms:{t:time,k:{value:0},a:{value:1},R:{value:1},th:{value:th},mode:{value:mode},asp:{value:1},kind:{value:kind},glow:{value:th<.5?1:th>2.5?.55:0},tint:{value:new THREE.Color(1,.5,.2)}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 // m.as('shadow') says what the blow looks like before it lands; when the mark goes away it forgets and is its old self again
 const kindOf=(m,k)=>{m.material.uniforms.kind.value=typeof k==='string'?KIND[k]??0:k;return m};
 const IX=[];for(let r=0;r<RR.length-1;r++)for(let i=0;i<A;i++){const j=(i+1)%A,a=r*A+i,b=r*A+j,c=a+A,d=b+A;IX.push(a,c,b,b,c,d)}
 const Q=new Float32Array(RR.length*A*2);RR.forEach((r,n)=>{for(let i=0;i<A;i++){const a=i/A*Math.PI*2;Q[(n*A+i)*2]=Math.sin(a)*r;Q[(n*A+i)*2+1]=Math.cos(a)*r}});
 const base=(x,z,m)=>m.flat?m.position.y:S.isle||S.site?H(x,z):Math.max(0,m.position.y-.6);
 // it behaves like an ordinary mesh: place it, scale it, set the opacity; t and T count down to the blow
 function disc(th=0,mode=0,color,kind){const g=new THREE.BufferGeometry(),P=new Float32Array(RR.length*A*3);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(Q,2));g.setIndex(IX);
  const k0=kind??(th===1?'water':th===2?'shadow':'earth'),m=new THREE.Mesh(g,mat(th,mode,0)),u=m.material.uniforms;if(color!==undefined)u.tint.value.set(color);m.def=k0;m.as=k=>kindOf(m,k);m.as(k0);
  m.frustumCulled=false;m.renderOrder=6;m.castShadow=false;m.visible=false;m.k=0;let ox=NaN,oz=0,os=0,oy=0;
  m.updateMatrixWorld=()=>{if(m.parent)m.matrixWorld.copy(m.parent.matrixWorld);if(!m.visible)return;const p=m.position,s=m.scale.x;u.R.value=s;u.a.value=m.material.opacity;u.k.value=m.T?Math.min(1,1-Math.max(0,m.t)/m.T):m.k;if(p.x===ox&&p.z===oz&&s===os&&p.y===oy)return;ox=p.x;oz=p.z;os=s;oy=p.y;for(let i=0;i<Q.length/2;i++){const x=p.x+Q[i*2]*s,z=p.z+Q[i*2+1]*s;P[i*3]=x;P[i*3+1]=base(x,z,m)+(m.flat?0:.13);P[i*3+2]=z}g.attributes.position.needsUpdate=true};
  all.push(m);scene.add(m);return m}
 // a strip w wide and L long round its middle: where something heavy will run or fall
 const NX=6,NL=40;const SI=[],SQ=new Float32Array((NX+1)*(NL+1)*2);for(let l=0;l<=NL;l++)for(let x=0;x<=NX;x++){const i=l*(NX+1)+x;SQ[i*2]=x/NX*2-1;SQ[i*2+1]=l/NL;if(l<NL&&x<NX)SI.push(i,i+1,i+NX+1,i+1,i+NX+2,i+NX+1)}
 function lane(th=0,kind='earth'){const g=new THREE.BufferGeometry(),P=new Float32Array(SQ.length/2*3);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(SQ,2));g.setIndex(SI);const m=new THREE.Mesh(g,mat(th,2,0)),u=m.material.uniforms;m.def=kind;m.as=k=>kindOf(m,k);m.as(kind);m.frustumCulled=false;m.renderOrder=6;m.castShadow=false;m.visible=false;m.k=0;
  m.updateMatrixWorld=()=>{if(m.parent)m.matrixWorld.copy(m.parent.matrixWorld);u.a.value=m.material.opacity;u.k.value=m.T?Math.min(1,1-Math.max(0,m.t)/m.T):m.k};
  m.lay=(x,z,ux,uz,w,L)=>{u.R.value=w/2;u.asp.value=L;m.k=0;m.T=0;m.L={x,z,ux,uz,w,L};for(let i=0;i<SQ.length/2;i++){const c=SQ[i*2]*w/2,l=(SQ[i*2+1]-.5)*L,X_=x+uz*c+ux*l,Z_=z-ux*c+uz*l;P[i*3]=X_;P[i*3+1]=(S.isle||S.site?H(X_,Z_):0)+.17;P[i*3+2]=Z_}g.attributes.position.needsUpdate=true;m.visible=true;return m};
  all.push(m);scene.add(m);return m}
 // waves: a pool of rings that run out by themselves after the blow
 let lane0=null;const run=[],col=new THREE.Color();function wave(p,r,color,T=.4,flat){let w=run.find(q=>!q.m.visible);if(!w){if(run.length>23)w=run.sort((a,b)=>a.t-b.t)[0];else{w={m:disc(3,1,color,'earth')};run.push(w)}}const u=w.m.material.uniforms,g=S.isle||S.site?H(p.x,p.z):0;u.tint.value.copy(col.set(color));w.m.flat=flat??p.y-g>.55;w.m.position.set(p.x,p.y+(w.m.flat?.1:0),p.z);w.r=r;w.t=w.T=T;w.m.scale.setScalar(.05);w.m.visible=true;w.m.material.opacity=1}
 // what can be heard and seen above the place of a blow: dust, pebbles, bubbles, running sand
 const DUST=[0x5e5246,0x6e6050,0x4a4038],SND={},V3=new THREE.Vector3();
 const kOf=m=>m.material.uniforms.k.value,isWave=m=>m.material.uniforms.mode.value>.5&&m.material.uniforms.mode.value<1.5;
 function spot(m){if(m.L){const L=m.L,c=(Math.random()*2-1)*L.w/2*.8,l=(Math.random()*Math.min(1,kOf(m)+.1)-.5)*L.L;return[L.x+L.uz*c+L.ux*l,L.z-L.ux*c+L.uz*l,Math.sqrt(L.w*L.L)/2]}const a=Math.random()*6.283,r=Math.sqrt(Math.random())*m.scale.x*.85;return[m.position.x+Math.sin(a)*r,m.position.z+Math.cos(a)*r,m.scale.x]}
 function step(dt){for(const w of run)if(w.m.visible){w.t-=dt;const k=1-Math.max(0,w.t)/w.T,e=1-(1-k)*(1-k)*(1-k);w.m.scale.setScalar(Math.max(.05,w.r*e));w.m.material.opacity=1.15*Math.pow(1-k,.8);if(w.t<=0)w.m.visible=false}
  const now=performance.now()/1000;
  for(const m of all){if(isWave(m))continue;
   if(!m.visible){if(m.on){m.on=0;m.as(m.def)}continue}
   const kind=m.material.uniforms.kind.value;
   if(!m.on){m.on=1;if(kind<4&&X.omen){const L=m.L,p=L?V3.set(L.x,0,L.z):m.position,s=L?Math.sqrt(L.w*L.L)/2:m.scale.x;if(s>1&&!(now-(SND[kind]||0)<.3)){SND[kind]=now;X.omen(kind,Math.max(.35,Math.min(2.5,m.T||.9)),p,Math.min(1,.45+s*.06))}}}
   if(kind>3.5||kind===1||!X.puff||dt<=0)continue;
   const k=kOf(m),[x,z,s]=spot(m);if(Math.random()>dt*Math.min(30,s*(1+6*k*k)))continue;const y=base(x,z,m)+.12;
   if(kind===0){const big=Math.random()<.3;X.fx.push({o:X.puff(new THREE.Vector3(x,y,z),big?0x2e2620:DUST[Math.random()*3|0],big?.07+.06*Math.random():.25+.35*Math.random(),big?1:.55,false),t:.45+Math.random()*.5,s:big?0:.9,mat:1,v:new THREE.Vector3((Math.random()-.5)*.8,(big?2.2:.6)+Math.random()*(big?2.5:1)*(.4+k),(Math.random()-.5)*.8)});
    if(k>.75&&m.material.uniforms.glow.value>0&&Math.random()<.35)X.fx.push({o:X.puff(new THREE.Vector3(x,y,z),m.material.uniforms.th.value<.5?0xff7a2a:0xffa050,.06+Math.random()*.06,.95,true),t:.4+Math.random()*.4,s:-.05,mat:1,v:new THREE.Vector3((Math.random()-.5)*.5,2+Math.random()*2,(Math.random()-.5)*.5)})}
   else if(kind===2)X.fx.push({o:X.puff(new THREE.Vector3(x,y-.05,z),0xcfe6ea,.06+Math.random()*.1,.8,false),t:.3+Math.random()*.4,s:.4,mat:1,v:new THREE.Vector3(0,.5+Math.random()*1.2,0)});
   else X.fx.push({o:X.puff(new THREE.Vector3(x,y,z),0xc8a46c,.3+Math.random()*.4,.5,false),t:.5+Math.random()*.5,s:.8,mat:1,v:new THREE.Vector3((Math.random()-.5)*1.4,.3+Math.random()*.8,(Math.random()-.5)*1.4)})}}
 return{disc,lane,wave,step,all,tick:()=>time.value=performance.now()/1000%1000,show(x,y,z){for(const m of[...all.slice(0,1),lane0||(lane0=lane(0))])if(m.lay)m.lay(x,z,0,1,3,6);else{m.position.set(x,y,z);m.scale.setScalar(2);m.material.opacity=1;m.visible=true}wave({x,y,z},3,0xff7030,.5)},hide(){for(const m of all)m.visible=false}}}
