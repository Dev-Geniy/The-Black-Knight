// ===== the fastest level: no half-float pictures and no memory of past frames. The world is drawn straight to the screen,
// then the finished picture is copied once and only its edges are smoothed
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
const FS=`uniform sampler2D t;uniform vec2 px;varying vec2 u;float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 c=texture2D(t,u).rgb;float m=l(c),a=l(texture2D(t,u+vec2(-.5,-.5)*px).rgb),b=l(texture2D(t,u+vec2(.5,-.5)*px).rgb),d=l(texture2D(t,u+vec2(-.5,.5)*px).rgb),e=l(texture2D(t,u+vec2(.5,.5)*px).rgb);
 float lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));if(hi-lo<max(.035,hi*.1)){gl_FragColor=vec4(c,1.);return;}
 vec2 g=vec2((d+e)-(a+b),(a+d)-(b+e));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+d+e)*.03,.004)),-6.,6.)*px;
 vec3 A=.5*(texture2D(t,u-g/6.).rgb+texture2D(t,u+g/6.).rgb),B=A*.5+.25*(texture2D(t,u-g*.5).rgb+texture2D(t,u+g*.5).rgb);float k=l(B);gl_FragColor=vec4(k<lo||k>hi?A:B,1.);}`;
export class Quick{constructor(R){this.R=R;this.t=null;this.s=new THREE.Vector2();this.o=new THREE.Vector2();
  this.m=new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,depthTest:false,depthWrite:false,toneMapped:false});this.q=new FullScreenQuad(this.m)}
 draw(){const R=this.R,s=R.getDrawingBufferSize(this.s);if(!this.t||this.t.image.width!==s.x||this.t.image.height!==s.y){if(this.t)this.t.dispose();const t=this.t=new THREE.FramebufferTexture(s.x,s.y);t.minFilter=t.magFilter=THREE.LinearFilter;this.m.uniforms.t.value=t;this.m.uniforms.px.value.set(1/s.x,1/s.y)}
  R.copyFramebufferToTexture(this.o,this.t);const a=R.autoClear;R.autoClear=false;this.q.render(R);R.autoClear=a}}
