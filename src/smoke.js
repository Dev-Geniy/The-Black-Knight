import * as THREE from 'three';
import {scene,R as REN} from './world.js';
// ===== sulphur smoke that seeps out of every gap of the armour: it is born hot and yellow in the seam, cools to soot, curls and trails behind the king
const N=340,F=(n,k)=>new THREE.BufferAttribute(new Float32Array(n*k),k),pos=F(N,3),col=F(N,4),dat=F(N,4),P=[];for(let i=0;i<N;i++)P.push({t:9,l:1,v:new THREE.Vector3(),s:0,g:0,a:0,h:0,q:0,w:0,d:0});
const g=new THREE.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('tint',col);g.setAttribute('dat',dat);
// four billows drawn once: soft lumps of smoke, light on the upper side
const sheet=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n*2;const x=c.getContext('2d'),im=x.createImageData(n*2,n*2);let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let k=0;k<4;k++){const B=[...Array(26)].map((_,i)=>{const a=r()*6.283,d=Math.sqrt(r())*.27;return[.5+Math.cos(a)*d,.5+Math.sin(a)*d,.07+r()*.13]}),ox=k%2*n,oy=(k>>1)*n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n;let den=0,li=0;for(const [a,b,R] of B){const q=1-((u-a)**2+(v-b)**2)/(R*R);if(q>0){den+=q*q*.2;li+=q*(b-v)/R*q}}
      const e=Math.max(0,1-Math.hypot(u-.5,v-.5)*2.05),A=(1-Math.exp(-den*3.4))*Math.pow(Math.min(1,e*1.35),1.6),L=Math.max(0,Math.min(1,.5+li*.55)),o=((j+oy)*n*2+i+ox)*4;im.data[o]=L*255;im.data[o+1]=im.data[o+2]=L*255;im.data[o+3]=A*255}}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=false;return t})();
const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600},t:{value:sheet}},
 vertexShader:'attribute vec4 tint;attribute vec4 dat;varying vec4 c;varying vec4 d;uniform float h;void main(){c=tint;d=dat;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,dat.x*h/max(.35,-q.z));c.a*=smoothstep(.5,1.6,-q.z);gl_Position=projectionMatrix*q;}',
 fragmentShader:'uniform sampler2D t;varying vec4 c;varying vec4 d;void main(){vec2 u=gl_PointCoord-.5;float s=sin(d.y),k=cos(d.y);u=vec2(u.x*k-u.y*s,u.x*s+u.y*k);if(max(abs(u.x),abs(u.y))>.5)discard;vec2 o=vec2(mod(d.z,2.),floor(d.z*.5))*.5;vec4 e=texture2D(t,vec2(o.x,.5-o.y)+(vec2(u.x,-u.y)+.5)*.496+.002);float a=c.a*e.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*(.45+1.15*e.r),a);\n#include <colorspace_fragment>\n}'});
export const billow=m;const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=4;scene.add(pts);export const smokePts=pts;let next=0,acc=0,T=0,heat=0;
const add=(x,y,z,o)=>{const i=next;next=(next+1)%N;Object.assign(P[i],{t:0,q:Math.random()*6.28,w:(Math.random()-.5)*1.4,d:Math.floor(Math.random()*4),hot:0},o);pos.setXYZ(i,x,y,z)};
const v=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),old=new THREE.Vector3(),vel=new THREE.Vector3(),R=(a,b)=>a+Math.random()*(b-a);
// every seam: [bone, centre, half width, half depth, how much, size]; the smoke leaves around the ring
let SEAM=null;const seams=k=>[[k.body,0,1.69,0,.1,.1,3,1.1],[k.body,0,1.66,-.12,.12,.03,2,1.4],[k.body,0,1.24,0,.16,.14,1.4,.9],[k.hips,0,1.05,0,.18,.15,1,.8],[k.armR,-.02,-.02,0,.1,.1,1.4,1],[k.armL,.02,-.02,0,.1,.1,1.4,1],[k.armR.joint,0,0,0,.07,.07,1.2,.8],[k.armL.joint,0,0,0,.07,.07,1.2,.8],[k.armR.hand,0,0,0,.05,.05,.5,.6],[k.armL.hand,0,0,0,.05,.05,.5,.6],[k.legR.joint,0,0,-.02,.07,.07,1,.8],[k.legL.joint,0,0,-.02,.07,.07,1,.8],[k.legR.foot,0,.03,0,.05,.05,.5,.6],[k.legL.foot,0,.03,0,.05,.05,.5,.6],[k.head,0,.05,.13,.05,.015,1.1,.5]];
let sum=0;const pick=()=>{let r=Math.random()*sum;for(const s of SEAM)if((r-=s[6])<=0)return s;return SEAM[0]};
function seep(k,fast,big=1){const s=pick(),a=R(0,6.283),c=Math.cos(a),e=Math.sin(a);v.set(s[1]+e*s[4],s[2]+R(-.012,.012),s[3]+c*s[5]);n.set(e,.25,c);s[0].localToWorld(v);s[0].getWorldQuaternion(q);n.applyQuaternion(q);
  const sp=R(.1,.24),L=R(1.4,2.7)*(fast?.75:1);add(v.x,v.y,v.z,{l:L,s:.19*s[7]*big,g:R(.55,.95)*s[7]*big,a:R(.5,.8)*(fast?1.15:1),v:new THREE.Vector3(n.x*sp+vel.x*.66,R(.12,.3)+n.y*.1,n.z*sp+vel.z*.66)})}
// one heavy breath out: after a crushing blow or when the king starts to move
export function smokeBurst(king,k=16,big=1.25){if(!SEAM)return;for(let i=0;i<k;i++)seep(king,true,big)}
// fight: 0 calm .. 1 in the middle of a battle
export function kingSmoke(king,dt,on,fast,fight=0,q1=1){T+=dt;if(!SEAM){SEAM=seams(king);sum=SEAM.reduce((s,x)=>s+x[6],0)}m.uniforms.h.value=REN.domElement.height*.88;pts.visible=on||P.some(p=>p.t<p.l);
  king.body.getWorldPosition(v);const d=v.distanceTo(old);if(dt>0&&d<3)vel.lerp(n.copy(v).sub(old).divideScalar(Math.max(dt,.004)),Math.min(1,dt*8));else vel.set(0,0,0);old.copy(v);
  heat+=((fast?1:fight)-heat)*Math.min(1,dt*(fight>heat?4:.6));
  if(king.core){const w=.72+.16*Math.sin(T*2.3)+.12*Math.sin(T*7.1+1)*Math.sin(T*3.7);king.core.color.setRGB((.62+1.1*heat)*w,(.13+.24*heat)*w,(.012+.03*heat)*w);if(king.sword.rune){/* on his back the sword is plain steel */const o=1-Math.min(1,king.shk||0),a=heat*o,b=w*(.12+.88*o);king.sword.rune.color.setRGB((.75+1.1*a)*b,(.17+.22*a)*b,(.04+.05*a)*b)}}
  if(on){acc+=dt*(fast?120:40+heat*62)*q1;let c=0;while(acc>1&&c++<16){acc--;seep(king,fast)}}
  for(let i=0;i<N;i++){const p=P[i];if(p.t>=p.l){if(dat.getX(i)){dat.setX(i,0);col.setW(i,0)}continue}p.t+=dt;const k=Math.min(1,p.t/p.l),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),e=Math.exp(-dt*1.7);
    if(p.hot){p.v.y-=5.5*dt;pos.setXYZ(i,x+p.v.x*dt,Math.max(.02,y+p.v.y*dt),z+p.v.z*dt);dat.setXYZW(i,p.s,0,p.d,0);col.setXYZW(i,3.4,1.5*(1-k*.6),.35*(1-k),1-k*k);continue}
    // slow curls of the air
    const A=.55*dt;p.v.x=p.v.x*e+Math.sin(y*5.1+T*.9+i)*A;p.v.z=p.v.z*e+Math.cos(y*4.3-T*.8+i*1.7)*A;p.v.y=p.v.y*Math.exp(-dt*.35)+.05*dt;pos.setXYZ(i,x+p.v.x*dt,y+p.v.y*dt,z+p.v.z*dt);
    const ho=Math.exp(-k*17)*(.3+.5*heat),so=Math.min(1,k*2.2);dat.setXYZW(i,p.s+p.g*Math.pow(k,.62),p.q+=p.w*dt*(1-k*.6),p.d,0);col.setXYZW(i,.10+.6*ho+.03*so,.097+.38*ho+.03*so,.115+.02*ho+.036*so,p.a*Math.min(1,k*9)*Math.pow(1-k,1.25))}
  pos.needsUpdate=col.needsUpdate=dat.needsUpdate=true}
// sparks from the point of the sword that drags over stone
export function scrape(p,k=3){for(let i=0;i<k;i++)add(p.x,p.y,p.z,{l:R(.16,.42),s:R(.012,.026),g:-.008,a:1,hot:1,v:new THREE.Vector3(R(-1.1,1.1)+vel.x*.35,R(.4,1.9),R(-1.1,1.1)+vel.z*.35)})}
