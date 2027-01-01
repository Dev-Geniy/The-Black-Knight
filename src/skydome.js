// ===== the clouds and the northern lights of the island, painted ahead of time.
// The sky used to count its clouds anew at every point of the screen in every frame. Now a picture of the whole dome is painted a small
// piece per frame, and the screen only looks at it: that costs less and leaves room for far finer clouds, with light, shade and bright rims.
// Two finished pictures are shown at once, the older fades into the newer, both drift with the wind; the third is being painted meanwhile.
// r: how much light a cloud gets, g: how thick it is, b: its bright rim against the sun, a: high thin clouds by day, northern lights by night
import * as THREE from 'three';import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {R,phone,quality,onQuality,onDraw,MINI} from './world.js';
const N=()=>phone?640:[MINI.on?512:768,1024,1536,2048][quality],PARTS=8,WIND=[.0042,.0021],BASE=.10;
export const CU={cA:{value:null},cB:{value:null},cK:{value:1},cT:{value:new THREE.Vector2()}};
// the dome lies in the picture as a circle, the horizon is its rim. A direction moves with the wind on a flat layer of clouds: that is how both pictures stay in step
export const CLOUDS=`uniform sampler2D cA,cB;uniform float cK;uniform vec2 cT;
vec2 skyAt(vec2 q){float b=${BASE.toFixed(2)},Q=dot(q,q),y=(-Q*b+sqrt(max(0.,Q*Q*b*b-(1.+Q)*(Q*b*b-1.))))/(1.+Q);y=max(y,0.);vec2 h=q*(y+b);return h/(1.+y)*.496+.5;}
vec4 clouds(vec3 d){vec2 p=d.xz/(max(d.y,0.)+${BASE.toFixed(2)}),w=vec2(${WIND.join(',')});return mix(textureLod(cA,skyAt(p+w*cT.x),0.),textureLod(cB,skyAt(p+w*cT.y),0.),cK);}
vec4 clouds1(vec3 d){vec2 p=d.xz/(max(d.y,0.)+${BASE.toFixed(2)}),w=vec2(${WIND.join(',')});return textureLod(cB,skyAt(p+w*cT.y),0.);}
`;
const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:0},sun:{value:new THREE.Vector2()},ht:{value:.5},night:{value:0},fine:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,ht,night,fine;uniform vec2 sun;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
const mat2 M=mat2(1.6,1.2,-1.2,1.6);
float f3(vec2 p){return .55*n(p)+.29*n(M*p+3.7)+.16*n(M*M*p+9.1);}
// heaps: soft bodies from the slow noise, curls from the folded one
float body(vec2 p,int k){float big=n(p*.42+vec2(t*.0011,3.))*.6+n(p*.9+7.)*.4;vec2 q=p*1.5+(vec2(f3(p*2.1+t*.004),f3(p*2.1+5.-t*.003))-.5)*.55;float a=.5,s=0.,w=0.;for(int i=0;i<7;i++){if(i>=k)break;float v=n(q);float b=1.-abs(v*2.-1.);s+=a*(i<2?v:mix(v,b*.86,.55));w+=a;q=M*q+vec2(3.7,1.9)+t*.0016*float(i);a*=.52;}
 return s/w+(big-.5)*.66-.012;}
float thick(float v){return smoothstep(.485,.80,v);}
void main(){vec2 q=(u-.5)/.496;float r2=dot(q,q);if(r2>1.04){gl_FragColor=vec4(0.);return;}r2=min(r2,1.);float y=(1.-r2)/(1.+r2);vec2 d=q*(1.+y),p=d/(y+${BASE.toFixed(2)});
 float far=smoothstep(.02,.20,y),v=body(p,fine>.5?7:6),g=thick(v);
 // towards the sun: what stands in the way of the light
 float w=0.,s=.045;vec2 o=sun/(.35+ht);for(int i=0;i<5;i++){w+=thick(body(p+o*s,4))*s;s*=1.55;}
 float li=exp(-w*2.5),puff=f3(p*3.1+vec2(f3(p*2.3),f3(p*2.9+4.))*1.4+t*.002)*.7+f3(p*9.+3.)*.3,core=1.-.38*g*g*smoothstep(.75,.25,puff);li=min(1.,li*core+.13*g*smoothstep(.42,.72,puff));float rim=g*(1.-g)*4.*(.4+.6*exp(-w*2.));
 g=1.-pow(1.-g,1.7);
 // feathers high above
 vec2 e=mat2(.86,.5,-.5,.86)*p;e+=(vec2(f3(e*.7),f3(e*.7+4.))-.5)*1.1;float ci=smoothstep(.46,.86,f3(vec2(e.x*.55,e.y*3.4))*.62+n(e*.6+11.)*.45)*.8;
 // curtains of light: folded ribbons, their foot is sharp and they rise in rays. They stand in the north
 vec2 z=p*.62;float fold=(f3(z*.75+t*.006)-.5)*2.6+(n(z*2.1-t*.011)-.5)*.35,L=0.;for(int i=0;i<3;i++){float k=float(i),x=z.y*(.9+.2*k)+fold*(1.+.25*k)-1.1-1.35*k;float ray=n(vec2(z.x*15.+fold*9.,k*7.+t*.05))*.6+n(vec2(z.x*41.+fold*20.,k*3.-t*.07))*.4,c=smoothstep(-.05,.10,x)*exp(-max(x,0.)*(4.6-3.2*ray-.4*k));L+=c*(.25+.95*ray)*(1.-.25*k);}
 L*=smoothstep(.25,.72,n(z*.33+t*.0023+2.))*smoothstep(-.35,.5,d.y);
 gl_FragColor=vec4(clamp(li,0.,1.),g*mix(.75,1.,far),clamp(rim,0.,1.),mix(ci,clamp(L,0.,1.),night));}`});
let T=null,quad=null,at=-1,part=0,born=[0,0,0],nx=2,stamp=0,sunB=new THREE.Vector3(),seen=-99,dirty=true,src=null;
onQuality(()=>{if(T&&T[0].width!==N())drop()});
function drop(){if(T)for(const t of T)t.dispose();T=null}
const mk=()=>new THREE.WebGLRenderTarget(N(),N(),{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
function paint(k,i){const n=T[k].width,s=n/PARTS;T[k].scissorTest=i>=0;if(i>=0)T[k].scissor.set((i%PARTS)*s,Math.floor(i/PARTS)*s,s,s);const was=R.getRenderTarget(),a=R.autoClear;R.autoClear=false;R.setRenderTarget(T[k]);quad.render(R);R.setRenderTarget(was);R.autoClear=a}
function aim(t,U){const u=m.uniforms,s=U.uSun.value;u.t.value=t;u.night.value=U.uNight.value;u.fine.value=quality>1?1:0;const l=Math.hypot(s.x,s.z)||1;u.sun.value.set(s.x/l,s.z/l);u.ht.value=Math.max(0,s.y);sunB.copy(s)}
const show=(a,b)=>{CU.cA.value=T[a].texture;CU.cB.value=T[b].texture};
let A=0,Bt=1;
// what the world tells: U of the island. The picture of the clouds is asked for by the dome itself, so nothing is painted under a roof
export const wake=U=>{src=U;seen=0};
let beat=0;onDraw(()=>{if(!src||seen++>3)return;/* on the lowest step the next picture of the clouds may take its time */if(MINI.on&&T&&!dirty&&(beat=(beat+1)%4))return;const U=src,t=U.uT.value;if(!quad)quad=new FullScreenQuad(m);
  // all at once at the start and after a leap of the clock, otherwise 64 pieces, one per frame
  if(!T||dirty||sunB.dot(U.uSun.value)<.93||Math.abs(m.uniforms.night.value-U.uNight.value)>.35||t<born[Bt]){if(!T)T=[mk(),mk(),mk()];dirty=false;aim(t,U);A=0;Bt=1;nx=2;paint(1,-1);born=[t,t,t];show(1,1);CU.cK.value=1;part=0;stamp=t;aim(t,U)}
  else{if(part===0){stamp=t;aim(t,U)}paint(nx,part);part++;const k=part/(PARTS*PARTS);CU.cK.value=k;if(born[A]===born[Bt])CU.cK.value=1;
    if(part===PARTS*PARTS){born[nx]=stamp;const o=A;A=Bt;Bt=nx;nx=o;part=0;show(A,Bt);CU.cK.value=0}}
  const a=born[A]===born[Bt]?Bt:A;CU.cT.value.set(t-born[a],t-born[Bt])});
export const again=()=>{dirty=true};
