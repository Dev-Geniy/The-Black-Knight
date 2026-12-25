// ===== soft shade where things meet: under plates, in corners, between stones. Read from the depth of the finished picture, at half size
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 DP='uniform sampler2D tD;uniform vec2 nf,tk,px;varying vec2 u;\nfloat zz(vec2 p){float d=textureLod(tD,p,0.).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\nvec3 at(vec2 p,float z){return vec3((p*2.-1.)*tk*z,-z);}\n';
const AO=DP+`uniform float rad;uniform int num;
void main(){float z=zz(u);if(z>90.){gl_FragColor=vec4(1.);return;}vec3 P=at(u,z);
 // the turn of the surface: from the nearer of the two neighbours on each side, so that edges stay clean
 vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);float l=zz(u-a),r=zz(u+a),d=zz(u-b),t=zz(u+b);vec3 dx=abs(l-z)<abs(r-z)?P-at(u-a,l):at(u+a,r)-P,dy=abs(d-z)<abs(t-z)?P-at(u-b,d):at(u+b,t)-P,N=normalize(cross(dx,dy));
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),R=rad*(.6+.4*smoothstep(1.,8.,z)),s=0.,sr=min(.18,R/(z*tk.y)*.5);
 for(int i=0;i<num;i++){float k=(float(i)+n)/float(num),g=(float(i)+n)*2.39996323;vec2 q=u+vec2(cos(g)*tk.y/tk.x,sin(g))*sr*(k*k*.9+.02);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=at(q,zz(q))-P;float m=length(v);s+=max(0.,dot(v,N)/max(m,1e-4)-.09-.0012*z/max(m,.02))*(1.-smoothstep(R*.15,R*1.3,m));}
 float ao=pow(clamp(1.-s*2.3/float(num),0.,1.),1.25);gl_FragColor=vec4(mix(ao,1.,smoothstep(45.,90.,z)),0.,0.,1.);}`,
 BL=DP+`uniform sampler2D tA;uniform vec2 dir;void main(){float z=zz(u),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=u+dir*float(i);float k=exp(-float(i*i)*.16)*max(0.,1.-abs(zz(q)-z)/(.05+z*.02));s+=textureLod(tA,q,0.).r*k;w+=k;}gl_FragColor=vec4(w>0.?s/w:1.,0.,0.,1.);}`,
 MX='uniform sampler2D tC,tA;uniform float k;varying vec2 u;void main(){vec4 c=texture2D(tC,u);float a=texture2D(tA,u).r,l=dot(c.rgb,vec3(.3,.5,.2));gl_FragColor=vec4(c.rgb*mix(1.,a,k*(1.-smoothstep(1.2,4.,l))),c.a);}';
export class ShadePass extends Pass{constructor(cam){super();this.cam=cam;const o={depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};this.a=new THREE.WebGLRenderTarget(4,4,o);this.b=new THREE.WebGLRenderTarget(4,4,o);const U=()=>({tD:{value:null},nf:{value:new THREE.Vector2()},tk:{value:new THREE.Vector2()},px:{value:new THREE.Vector2()}}),M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
  this.mA=M(AO,{...U(),rad:{value:.55},num:{value:9}});this.mB=M(BL,{...U(),tA:{value:null},dir:{value:new THREE.Vector2()}});this.mC=M(MX,{tC:{value:null},tA:{value:null},k:{value:.85}});this.q=new FullScreenQuad(this.mA)}
 set samples(n){this.mA.uniforms.num.value=n}
 setSize(w,h){this.w=Math.max(2,w>>1);this.h=Math.max(2,h>>1);this.a.setSize(this.w,this.h);this.b.setSize(this.w,this.h)}
 render(R,write,read){const c=this.cam,t=Math.tan(c.fov*Math.PI/360)/(c.zoom||1),go=(m,to)=>{this.q.material=m;R.setRenderTarget(to);this.q.render(R)};
  for(const m of[this.mA,this.mB]){const u=m.uniforms;u.tD.value=read.depthTexture;u.nf.value.set(c.near,c.far);u.tk.value.set(t*c.aspect,t);u.px.value.set(1/read.width,1/read.height)}
  go(this.mA,this.a);const b=this.mB.uniforms;b.tA.value=this.a.texture;b.dir.value.set(1/this.w,0);go(this.mB,this.b);b.tA.value=this.b.texture;b.dir.value.set(0,1/this.h);go(this.mB,this.a);
  const u=this.mC.uniforms;u.tC.value=read.texture;u.tA.value=this.a.texture;go(this.mC,this.renderToScreen?null:write)}
 dispose(){for(const x of[this.a,this.b,this.mA,this.mB,this.mC])x.dispose();this.q.dispose()}}
// the last touch for the strongest computers: a crisper picture without halos
export const CRISP={uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2(1/1280,1/720)},k:{value:.35}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 px;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb,a=texture2D(tDiffuse,u+vec2(0.,px.y)).rgb,b=texture2D(tDiffuse,u-vec2(0.,px.y)).rgb,d=texture2D(tDiffuse,u+vec2(px.x,0.)).rgb,e=texture2D(tDiffuse,u-vec2(px.x,0.)).rgb;vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e))),w=-sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(.001)),0.,1.))*mix(.125,.2,k);gl_FragColor=vec4(clamp((c+(a+b+d+e)*w)/(1.+4.*w),0.,1.),1.);}'};
