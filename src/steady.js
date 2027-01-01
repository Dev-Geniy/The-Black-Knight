// ===== a steady picture: every frame looks at the world from a slightly shifted point, and what the last frames saw is kept.
// Edges, leaves, gloss and thin ornament stop crawling when the camera moves, and a picture drawn smaller than the screen is built up to its full size
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {ShadePass} from './shade.js';
import {PAST} from './reflect.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',NM=8;
const RS=`uniform sampler2D tC,tH,tA;uniform highp sampler2D tD;uniform vec2 jit,isz,osz;uniform mat4 re,iv,mM[${NM}];uniform vec4 mC[${NM}];uniform float mH[${NM}];uniform int mN;uniform float cut;varying vec2 u;
float top(vec3 c){return max(c.r,max(c.g,c.b));}
vec3 yc(vec3 c){c=max(c,0.);c/=1.+top(c);return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 cy(vec3 c){c=max(vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z),0.);return c/max(.004,1.-top(c));}
// the past is read with a sharp filter, or the picture would melt frame by frame
vec3 past(vec2 p){vec2 s=p*osz,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/osz,b=(c+w2/w)/osz,d=(c+2.)/osz;
 vec4 r=vec4(texture(tH,vec2(b.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture(tH,vec2(a.x,b.y)).rgb,1.)*w0.x*w.y+vec4(texture(tH,b).rgb,1.)*w.x*w.y+vec4(texture(tH,vec2(d.x,b.y)).rgb,1.)*w3.x*w.y+vec4(texture(tH,vec2(b.x,d.y)).rgb,1.)*w.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec2 f=(u+jit)*isz-.5;ivec2 I=ivec2(floor(f+.5)),L=ivec2(isz)-1;vec3 s=vec3(0.),a=vec3(0.),b=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float W=0.,near=0.,z=1.;ivec2 Z=I;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(I+ivec2(x,y),ivec2(0),L);vec3 c=texelFetch(tC,q,0).rgb;if(!(top(c)<1e4))c=vec3(0.);c=yc(min(c,vec3(60.)));vec2 e=vec2(I+ivec2(x,y))-f;float w=exp(-2.3*dot(e,e));s+=c*w;W+=w;near=max(near,w);a+=c;b+=c*c;lo=min(lo,c);hi=max(hi,c);float d=texelFetch(tD,q,0).r;if(d<z){z=d;Z=q;}}
 vec3 cur=s/W;vec2 zu=(vec2(Z)+.5)/isz-jit;vec4 C=vec4(zu*2.-1.,z*2.-1.,1.),P=re*C;
 // those who walk by themselves carry their own past: the hero and the nearest foes stand in upright cylinders
 if(z<1.&&mN>0){vec4 g=iv*C;vec3 w=g.xyz/g.w;for(int i=0;i<${NM};i++){if(i>=mN)break;vec3 r=w-mC[i].xyz;if(r.y>.045&&r.y<mH[i]&&dot(r.xz,r.xz)<mC[i].w*mC[i].w){P=mM[i]*vec4(r,1.);break;}}}
 vec2 mv=P.xy/P.w*.5+.5-zu,p=u+mv;if(cut>.5||P.w<=0.||p.x<0.||p.y<0.||p.x>1.||p.y>1.){gl_FragColor=vec4(cy(cur),1.);return;}
 float sp=length(mv*osz);a/=9.;vec3 sd=sqrt(max(b/9.-a*a,0.))*mix(1.5,1.,min(1.,sp*.08));lo=max(lo,a-sd);hi=min(hi,a+sd);vec3 h=yc(past(p)),m=(lo+hi)*.5,e=(hi-lo)*.5+1e-4,v=h-m,t=abs(v/e);float k=max(t.x,max(t.y,t.z));if(k>1.)h=m+v/k;
 // a bright spark that comes and goes weighs less than a calm point
 float al=mix(.075,.15,min(1.,sp*.05))*mix(.35,1.,near);al*=1.-.45*smoothstep(.05,.35,abs(cur.x-h.x)/max(max(cur.x,h.x),.15));
 // leaves in the wind (isleflora.js writes them into the fourth channel) live mostly in the present
 float fl=clamp(2.-2.*texelFetch(tA,Z,0).a,0.,1.);al=mix(al,.55*mix(.5,1.,near),fl);
 gl_FragColor=vec4(cy(mix(h,cur,al)),1.);}`;
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export class SteadyPass extends Pass{constructor(scene,cam,R){super();Object.assign(this,{scene,cam,R,scale:1,on:true,shade:null,n:0,cut:1,W:4,H:4,k:0,movers:null,last:new WeakMap(),pv:new THREE.Matrix4(),pp:new THREE.Vector3(),pq:new THREE.Quaternion(),pf:0,samples:0});const H=THREE.HalfFloatType,L=THREE.LinearFilter;
  this.h=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{type:H,minFilter:L,magFilter:L,depthBuffer:false}));this.mix=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});this.make();
  const U=(n,f)=>({value:Array.from({length:n},f)});this.m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:RS,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{tC:{value:null},tA:{value:null},tH:{value:null},tD:{value:null},jit:{value:new THREE.Vector2()},isz:{value:new THREE.Vector2()},osz:{value:new THREE.Vector2()},re:{value:new THREE.Matrix4()},iv:{value:new THREE.Matrix4()},mM:U(NM,()=>new THREE.Matrix4()),mC:U(NM,()=>new THREE.Vector4()),mH:U(NM,()=>0),mN:{value:0},cut:{value:1}}});
  this.c=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}',uniforms:{t:{value:null}},depthTest:false,depthWrite:false,toneMapped:false});this.q=new FullScreenQuad(this.m)}
 make(){if(this.s){this.s.depthTexture.dispose();this.s.dispose()}this.s=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:this.samples,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});this.iw=0}
 // level: how many looks per point, soft shade or none
 level(samples,shade,looks,rich){if(samples!==this.samples){this.samples=samples;this.make();this.fit()}if(shade&&!this.shade){this.shade=new ShadePass(this.cam);this.iw=0;this.fit()}this.useShade=!!shade;if(shade){this.shade.samples=looks;this.shade.rich=!!rich;this.shade.sun=this.sun;this.shade.lamps=this.lamps}PAST.pOn.value=0;this.rich=!!rich;this.cut=1}
 setSize(w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));this.W=w;this.H=h;for(const x of this.h)x.setSize(w,h);this.iw=0;this.fit()}
 fit(){const w=Math.max(2,Math.round(this.W*this.scale)),h=Math.max(2,Math.round(this.H*this.scale));if(w===this.iw&&h===this.ih)return;this.iw=w;this.ih=h;this.s.setSize(w,h);this.mix.setSize(w,h);if(this.shade)this.shade.setSize(w,h);this.cut=1}
 zoom(k){if(Math.abs(k-this.scale)<.004)return;this.scale=k;this.fit()}
 render(R,write){const cam=this.cam,P=cam.projectionMatrix.elements,e8=P[8],e9=P[9],n=Math.min(32,Math.max(8,Math.ceil(8/(this.scale*this.scale)))),i=this.n=(this.n+1)%n,jx=this.on?(hal(i+1,2)-.5)/this.iw:0,jy=this.on?(hal(i+1,3)-.5)/this.ih:0,go=(m,to)=>{this.q.material=m;R.setRenderTarget(to);this.q.render(R)},ac=R.autoClear;
  P[8]-=jx*2;P[9]-=jy*2;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();R.autoClear=true;R.setRenderTarget(this.s);R.render(this.scene,cam);R.autoClear=ac;P[8]=e8;P[9]=e9;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  let col=this.s.texture;if(this.useShade){this.shade.render(R,this.mix,this.s);col=this.mix.texture}const out=this.renderToScreen?null:write;if(!this.on){this.c.uniforms.t.value=col;go(this.c,out);return}
  const u=this.m.uniforms,vp=A.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),iv=B.copy(vp).invert(),pos=p0.setFromMatrixPosition(cam.matrixWorld),qt=q0.setFromRotationMatrix(cam.matrixWorld);
  // a jump of the camera: the past is worth nothing
  if(pos.distanceTo(this.pp)>3.5||Math.abs(qt.dot(this.pq))<.94||Math.abs(cam.fov-this.pf)>9)this.cut=1;this.pp.copy(pos);this.pq.copy(qt);this.pf=cam.fov;
  u.re.value.multiplyMatrices(this.pv,iv);u.iv.value.makeTranslation(-pos.x,-pos.y,-pos.z).multiply(iv);let c=0;const list=this.movers?this.movers():[];for(const m of list){if(c>=NM)break;const M1=m.o.matrixWorld,old=this.last.get(m.o),b=p1.setFromMatrixPosition(M1);if(old&&!this.cut&&p2.setFromMatrixPosition(old).distanceTo(b)<2.5){u.mM.value[c].copy(this.pv).multiply(old).multiply(C.copy(M1).invert()).multiply(C2.makeTranslation(b.x,b.y,b.z));u.mC.value[c].set(b.x-pos.x,b.y-pos.y,b.z-pos.z,m.r);u.mH.value[c]=m.h;c++}(old||this.last.set(m.o,new THREE.Matrix4()).get(m.o)).copy(M1)}u.mN.value=c;this.pv.copy(vp);
  const cur=this.h[this.k],was=this.h[1-this.k];this.k=1-this.k;u.tC.value=col;u.tA.value=this.s.texture;u.tD.value=this.s.depthTexture;u.tH.value=was.texture;u.jit.value.set(jx,jy);u.isz.value.set(this.iw,this.ih);u.osz.value.set(this.W,this.H);u.cut.value=this.cut;this.cut=0;go(this.m,cur);if(this.rich&&this.useShade){PAST.pC.value=cur.texture;PAST.pD.value=this.shade.z.texture;PAST.pM.value.copy(vp);PAST.pOn.value=1}this.c.uniforms.t.value=cur.texture;go(this.c,out)}
}
const A=new THREE.Matrix4(),B=new THREE.Matrix4(),C=new THREE.Matrix4(),C2=new THREE.Matrix4(),p0=new THREE.Vector3(),p1=new THREE.Vector3(),p2=new THREE.Vector3(),q0=new THREE.Quaternion();
