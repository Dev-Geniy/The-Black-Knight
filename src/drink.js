// ===== the king drinks: a torn body turns to black smoke and flesh, long dark strands tie it to his chest, everything goes in under the armour
import * as THREE from 'three';
import {billow} from './smoke.js';
const {sin,cos,PI,random,hypot,min,max,exp,abs}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
const NS=24,SG=14,NP=300;
export function makeDrink(X){const {scene,cam,gore}=X,live=[];
 // ---- the strands
 const n=NS*SG*2,pos=new THREE.BufferAttribute(new Float32Array(n*3),3),dat=new THREE.BufferAttribute(new Float32Array(n*4),4),ix=[];for(let s=0;s<NS;s++)for(let i=0;i<SG-1;i++){const a=(s*SG+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('dat',dat);g.setIndex(ix);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute vec4 dat;varying vec4 d;void main(){d=dat;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 d;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float e=1.-abs(d.y),q=n(vec2(d.x*7.-t*7.+d.w*9.,d.y*2.2+d.w*5.)),r=n(vec2(d.x*17.-t*12.,d.y*5.+d.w*3.));float a=smoothstep(0.,.75,e*(.55+.9*q))*d.z;if(a<.01)discard;vec3 c=mix(vec3(.007,.005,.007),vec3(.17,.006,.004),smoothstep(.55,1.,q*.6+r*.5));c+=vec3(.06,.055,.07)*smoothstep(.6,.0,e)*q;c+=vec3(.42,.022,.008)*pow(smoothstep(.5,1.,e*(.45+.75*r)),2.)*(.25+.75*q);gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}'});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=4;scene.add(o);const str=Array.from({length:NS},()=>null);
 // ---- the smoke that knows where to go
 const F=k=>new THREE.BufferAttribute(new Float32Array(NP*k),k),pp=F(3),pt=F(4),pd=F(4),pg=new THREE.BufferGeometry();pg.setAttribute('position',pp);pg.setAttribute('tint',pt);pg.setAttribute('dat',pd);const pts=new THREE.Points(pg,billow);pts.frustumCulled=false;pts.visible=false;pts.renderOrder=4;scene.add(pts);const P=Array.from({length:NP},()=>({t:9,l:1,v:V(),s:0,q:0,w:0,k:0}));let nx=0;
 const puff=(p,k)=>{const i=nx;nx=(nx+1)%NP;Object.assign(P[i],{t:0,l:rnd(.7,1.2),s:rnd(.16,.4)*k,q:rnd(0,6),w:rnd(-3,3),k:rnd(9,15),red:random()<.3});P[i].v.set(rnd(-1.6,1.6),rnd(.2,2.4),rnd(-1.6,1.6));pp.setXYZ(i,p.x+rnd(-.22,.22),p.y+rnd(-.15,.2),p.z+rnd(-.22,.22));pd.setXYZW(i,.1,0,Math.floor(random()*4),0)};
 const C=V(),A=V(),a=V(),b=V(),c=V(),d=V();let T=0;
 // where the pieces of this body are
 const spots=z=>{const r=z.b&&z.b.rag;if(r&&r.P){const l=[0,1,1,4,7,10,13,3,6].map(i=>r.P[i]);if(r.sev)l.push(r.sev.p);return l}if(r&&r.bones)return r.bones.slice(0,9).map(q=>q.p);const p=z.g.position;return[[p.x,p.y+.9,p.z],[p.x,p.y+.5,p.z]]};
 function step(dt){T+=dt;m.uniforms.t.value=T;X.chest(C);let any=false;
  for(let k=live.length-1;k>=0;k--){const L=live[k],z=L.z;L.t+=dt;const u=L.t/L.T,S=spots(z);if(u<.8){L.p+=dt*120*L.k;while(L.p>1){L.p--;const q=S[Math.floor(random()*S.length)];puff(a.set(...q),L.big?1.7:1)}L.f+=dt*30*L.k;while(L.f>1){L.f--;const q=S[Math.floor(random()*S.length)];gore.suck(a.set(...q),1,L.big?1.6:1)}}
   // the body itself is dragged to him, dries up and is gone
   z.eat=max(.001,cl((u-.28)/.62));const r=z.b&&z.b.rag;if(r&&r.P){r.rest=0;const f=dt*dt*(5+30*u*u);for(let i=0;i<r.P.length;i++){const q=r.P[i],O=r.O[i],x=C.x-q[0],y=C.y-.5-q[1],w=C.z-q[2],l=hypot(x,y,w)||1;if(l<.8)continue;O[0]-=x/l*f;O[1]-=(y/l+.45*u)*f;O[2]-=w/l*f}const e=exp(-dt*.55);for(let i=0;i<r.L.length;i++)r.L[i]*=e}
   if(r&&r.sev&&!r.sev.held){const q=r.sev.p;r.sev.v[0]+=(C.x-q[0])*dt*9*u;r.sev.v[1]+=((C.y-q[1])*9*u+9*u)*dt;r.sev.v[2]+=(C.z-q[2])*dt*9*u}
   L.b-=dt;if(L.b<=0&&u<1){L.b=.16;X.pulse&&X.pulse(u,L.k)}
   if(u>=1.02){z.eat=1;live.splice(k,1);L.done&&L.done()}}
  for(let s=0;s<NS;s++){const q=str[s],o0=s*SG*2;if(!q){if(dat.getZ(o0+2)){for(let i=0;i<SG*2;i++)dat.setZ(o0+i,0);any=true}continue}any=true;q.t+=dt;const u=q.t/q.T;if(u>=1){str[s]=null;continue}
   const S=spots(q.z),e=S[q.i%S.length];if(e&&q.z.eat<.98)q.A.set(...e);A.copy(q.A);const hd=sm(u/.24),tl=sm((u-.62)/.38);a.copy(C).sub(A);const l=a.length()||1;b.set(-a.z,0,a.x).normalize();
   for(let i=0;i<SG;i++){const v=tl+(hd-tl)*i/(SG-1),w=sin(v*PI);const pt_=(x,o_)=>{const W=sin(x*PI);o_.copy(A).addScaledVector(a,x).addScaledVector(b,W*(q.sx*l*.34+.09*sin(x*9-T*8+q.sd)));o_.y+=W*(q.sy*l*.3+.07*cos(x*8-T*9+q.sd*2))};pt_(v,c);pt_(min(1,v+.03),d);d.sub(c);const wd=q.w*(.35+.65*w)*(1-.35*v)*(.8+.3*sin(v*22-T*16+q.sd));d.cross(A.copy(cam.position).sub(c)).normalize().multiplyScalar(wd);A.copy(q.A);const j=o0+i*2,al=min(1,i/2,(SG-1-i)/1.2+.45)*.94;pos.setXYZ(j,c.x+d.x,c.y+d.y,c.z+d.z);pos.setXYZ(j+1,c.x-d.x,c.y-d.y,c.z-d.z);dat.setXYZW(j,v*l*.4,1,al,q.sd);dat.setXYZW(j+1,v*l*.4,-1,al,q.sd)}}
  o.visible=any;if(any)pos.needsUpdate=dat.needsUpdate=true;
  let on=false;for(let i=0;i<NP;i++){const p=P[i];if(p.t>=p.l){if(pd.getX(i)){pd.setX(i,0);pt.setW(i,0);on=true}continue}on=true;p.t+=dt;const k=min(1,p.t/p.l);a.set(pp.getX(i),pp.getY(i),pp.getZ(i));b.copy(C).sub(a);const l=b.length()||1;if(l<.2&&k>.2){p.t=p.l;continue}const f=min(1,dt*(1+k*11)),sp=p.k*(.25+k*1.1);b.multiplyScalar(1/l);c.set(-b.z,.15,b.x).multiplyScalar(2.6*(1-k));p.v.x+=(b.x*sp+c.x-p.v.x)*f;p.v.y+=(b.y*sp+c.y-p.v.y)*f;p.v.z+=(b.z*sp+c.z-p.v.z)*f;a.addScaledVector(p.v,dt);pp.setXYZ(i,a.x,a.y,a.z);const z_=min(1,l/.9);pd.setXYZW(i,p.s*(1+1.3*k)*(.35+.65*z_),p.q+=p.w*dt,pd.getZ(i),0);const h=p.red?.10:.0;pt.setXYZW(i,.03+h*.6,.026+h*.04,.034+h*.03,.95*min(1,k*8)*min(1,(1-k)*5))}
  pts.visible=on;if(on)pp.needsUpdate=pt.needsUpdate=pd.needsUpdate=true}
 return{step,live,
  start(z,k=1,big=false,done){if(z.eat)return;z.eat=.001;live.push({z,k,big,t:0,T:big?2.2:1.6,p:0,f:0,b:0,done});let q=big?14:9;for(let s=0;s<NS&&q>0;s++)if(!str[s]){q--;const S=spots(z),i=Math.floor(random()*9);str[s]={z,i,A:V(...S[i%S.length]),t:-rnd(0,.35),T:(big?2:1.5)*rnd(.8,1),sx:rnd(-1,1),sy:rnd(-.2,1),w:rnd(.06,.15)*(big?1.7:1),sd:rnd(0,9)}}},
  clear(){live.length=0;str.fill(null);for(const p of P)p.t=9;o.visible=pts.visible=false}}}
