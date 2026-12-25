// ===== the eye of the king: one living human eye in the slit of the helm. Where the other should be, there is only darkness and smoke,
// until the last ending, when the king takes his father in. From then on every king of this player looks with two eyes
import * as THREE from 'three';
import {MENV} from './world.js';
const KEY='bk-father',lite=matchMedia('(pointer:coarse)').matches,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ALL=[];
export let twoEyes=false;try{twoEyes=localStorage.getItem(KEY)==='1'}catch(e){}
// the father is taken in: kept apart from the saves of the campaign, so that a new beginning does not put the eye out
export function fatherEye(show=true){twoEyes=true;try{localStorage.setItem(KEY,'1')}catch(e){}for(const e of ALL)if(!e.own)e.set(e.want.L,1,show?2.6:0)}
const NOI=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n1(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float f1(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const RAD=.0146,EX=.0140;// radius of the ball, half the width of the opening
const upY=(x,k)=>{const u=x/EX,c=Math.max(0,1-u*u);return(-.0052+(.0052+.0060)*k)*Math.pow(c,.62)*(1+.10*u)+.0011*u},loY=x=>{const u=x/EX,c=Math.max(0,1-u*u);return-.0052*Math.pow(c,.85)*(1+.16*u)+.0011*u};
// lids and skin round the eye: rings that start at the wet edge and run out into the dark
function lids(){const A=lite?28:64,Rn=lite?8:22,p=[],c=[],e=[],ix=[];for(let j=0;j<=Rn;j++)for(let i=0;i<A;i++){const a=i/A*6.2832,co=Math.cos(a),si=Math.sin(a),x0=EX*1.02*Math.sign(co)*Math.pow(Math.abs(co),.82),up=si>=0?1:0,r=j/Rn,k=Math.pow(r,1.35),y0=up?upY(x0,1):loY(x0),X=co*.034,Y=si*(up?.021:.019),x=x0+(X-x0)*k,y=y0+(Y-y0)*k,gs=(c,w)=>Math.exp(-(((r-c)/w)**2)),sm=(a,b)=>{const t=Math.min(1,Math.max(0,(r-a)/(b-a)));return t*t*(3-2*t)},on=Math.sqrt(Math.max(0,RAD*RAD-(x*x+y*y)*.94))+.0013*sm(0,.07),far=.0118-.020*r*r+(up?.0036*gs(.66,.24)*Math.abs(si):.0016*gs(.46,.2)*Math.abs(si))-Math.abs(x)*.12,lid=1-sm(.16,.60);
    // the edge lies on the ball, then the lid, the fold above it, the brow, and the skin sinks into the dark
    p.push(x,y,far+(Math.max(on,far*.6)-far)*lid-(up?.0021*gs(.37,.075):.0009*gs(.30,.09))*Math.abs(si));// r, upper lid or lower, along, seed
    c.push(r,up?Math.abs(si):-Math.abs(si),x0,a);if(j<Rn){const n=(i+1)%A,q=j*A;ix.push(q+i,q+n,q+A+i,q+n,q+A+n,q+A+i)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('info',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);g.computeVertexNormals();return g}
// lashes: thin curved blades of hair on both edges
function lashes(){const p=[],c=[],ix=[];const add=(n,up)=>{for(let i=0;i<n;i++){const u=-.80+1.76*(i+.5)/n+.03*Math.sin(i*7.3),x=EX*u,l=(up?.0062:.0030)*(.65+.35*Math.sin(i*3.1)**2)*(up?.75+.45*(u+.8)/1.7:1),a=u*.75+.12*Math.sin(i*5.7),o=p.length/3;for(let k=0;k<4;k++){const t=k/3,w=.00016*(1-t)+.00001,yy=up?l*(.28*t+.62*t*t):-l*(.35*t+.35*t*t),zz=l*(up?.95:.8)*Math.sin(t*1.5);for(const s of[-1,1]){p.push(x+Math.sin(a)*l*t*.75+s*w,yy,zz);c.push(0,up?1:-1,x,t)}if(k<3){const q=o+k*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}}};add(lite?18:46,1);add(lite?10:30,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('info',new THREE.Float32BufferAttribute(c,4));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===2?1:0),3));g.setIndex(ix);return g}
const LID=`uniform float uK;attribute vec4 info;varying vec4 vI;varying vec3 vL;
float upY(float x,float k){float u=x/${EX},c=max(0.,1.-u*u);return(-.0052+.0113*k)*pow(c,.62)*(1.+.10*u)+.0011*u;}
float loY(float x){float u=x/${EX},c=max(0.,1.-u*u);return-.0052*pow(c,.85)*(1.+.16*u)+.0011*u;}
float ball(vec2 p){return sqrt(max(0.,${(RAD*RAD).toExponential(4)}-dot(p,p)));}
`;
const GE={};
const mats=()=>{if(GE.lid)return;GE.lid=lids();GE.lash=lashes();const q=new THREE.SphereGeometry(RAD,lite?20:44,lite?14:30,0,6.2832,0,1.45);q.rotateX(Math.PI/2);GE.ball=q;GE.smoke=new THREE.PlaneGeometry(1,1)};
// make(head): both sides of the helm
export function makeEyes(o,head){mats();const T={value:0},sides={};
 const side=s=>{const g=new THREE.Group();g.position.set(s*.0505,.0885,.0735);g.rotation.set(-.03,s*.30,s*.34);head.add(g);const u={uK:{value:1},uT:T,uL:{value:0},uC:{value:new THREE.Color(1,.045,.010)},uP:{value:1},uM:{value:s}};
  // the ball: white with fine vessels, fibres of the iris, a dark rim, the pupil, a wet surface over all
  const bm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,envMapIntensity:.55,fog:false});bm.onBeforeCompile=S=>{Object.assign(S.uniforms,u);S.vertexShader='varying vec3 vB;\n'+S.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvB=position/${RAD};{float r=length(vB.xy);transformed+=normalize(position)*.00085*smoothstep(.52,.0,r);}`);
   S.fragmentShader='uniform float uT,uL,uP,uM;uniform vec3 uC;varying vec3 vB;vec3 eG;\n'+NOI+S.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vB.xy;float r=length(q)/.425,a=atan(q.y,q.x);vec2 ca=vec2(cos(a),sin(a));
 // white of the eye: never white, warmer to the corners, with vessels
 float ve=abs(f1(q*vec2(9.,15.)+f1(q*7.)*2.2)-.5),v2=abs(f1(q*vec2(21.,30.)+3.)-.5);vec3 sc=vec3(.21,.16,.15)*(1.-.35*smoothstep(.55,1.05,length(q)));sc=mix(sc,vec3(.26,.03,.025),(smoothstep(.045,0.,ve)*.7+smoothstep(.03,0.,v2)*.35)*smoothstep(.45,.95,length(q)));
 // the iris: two layers of fibres that part round small wells
 float pu=.335*uP*(1.+.03*sin(uT*1.7)+.02*sin(uT*4.3)),t=clamp((r-pu)/(1.-pu),0.,1.),w=f1(ca*3.2+r*1.3)*1.6;
 float f=n1(vec2(a*26.+w*2.,r*2.2+1.))*.55+n1(vec2(a*61.+w*3.,r*3.4))*.45,f2=n1(vec2(a*13.+w*3.+5.,r*4.));float wl=smoothstep(.34,.22,abs(t-.42)+.35*n1(ca*5.+9.))*smoothstep(.55,.75,n1(vec2(a*5.+2.,t*3.)));
 float col=smoothstep(.30,.20,t)*.55;// the bright frill round the pupil
 float k=mix(.22,1.25,pow(f,1.6))*(.72+.5*f2)*(1.-.5*wl)+col*(.5+.7*f);k*=smoothstep(1.02,.80,r);k*=.55+.75*smoothstep(1.,.15,t);
 vec3 ir=mix(uC*vec3(.62,.35,.4),uC*vec3(1.3,1.7,1.4)+vec3(.03,.01,0.),smoothstep(.2,1.1,k))*k;float rim=smoothstep(.80,.97,r)*smoothstep(1.10,1.0,r);
 float in_=smoothstep(1.035,.985,r),hole=smoothstep(pu+.035,pu-.02,r);ir*=1.-hole;
 diffuseColor.rgb=mix(sc,ir*.35,in_);diffuseColor.rgb*=1.-.8*rim;
 // the light comes from inside, strongest round the pupil, and reddens the white a little
 eG=ir*in_*(1.9+.35*sin(uT*2.3)*sin(uT*.9+1.))*uL+uC*vec3(1.,1.4,1.4)*exp(-abs(r-pu)*7.)*.16*(1.-hole)*uL+uC*.045*(1.-in_)*exp(-(r-1.)*2.4)*uL;
 // the shadow of the upper lid and of the lashes
 float sh=smoothstep(.62,.12,q.y+.10*q.x)*.8+.2;diffuseColor.rgb*=sh;eG*=mix(.62,1.,smoothstep(.55,.2,q.y));}`).replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=eG*mix(1.15,2.6,smoothstep(.4,2.2,length(vViewPosition)));
 // a window of cold light on the wet surface, cut by the lashes
 {vec3 n=normal;vec2 e=n.xy-vec2(.30,.33);float b=smoothstep(.17,.13,abs(e.x+.25*e.y))*smoothstep(.13,.10,abs(e.y)),l=.55+.45*smoothstep(.2,.6,abs(sin((e.x*1.1+e.y*.5)*70.)));totalEmissiveRadiance+=vec3(.62,.72,.85)*b*mix(1.,l,smoothstep(-.05,.1,e.y))*(.16+.20*uL);vec2 e2=n.xy-vec2(-.20,-.36);totalEmissiveRadiance+=vec3(.5,.45,.45)*smoothstep(.05,.01,length(e2))*.10;}`).replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=.2;reflectedLight.directSpecular*=.2;')};bm.customProgramCacheKey=()=>'kball';
  const ball=new THREE.Mesh(GE.ball,bm);g.add(ball);
  const skin=(lash)=>{const m=new THREE.MeshStandardMaterial({color:lash?0x0a0706:0x5a4038,roughness:lash?.6:.58,metalness:0,envMapIntensity:.32,side:THREE.DoubleSide,fog:false});m.onBeforeCompile=S=>{Object.assign(S.uniforms,u);S.vertexShader=LID+S.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>').replace('#include <begin_vertex>',lash?`vec3 transformed=position;vI=info;{float up=step(0.,info.y),x=info.z,y=mix(loY(x),upY(x,uK),up);transformed.y=position.y*mix(1.,mix(-1.1,1.,uK),up)+y;transformed.z+=ball(vec2(x,y))+.0011;vL=transformed;}`:
`vec3 transformed=position;vI=info;{float r=info.x,up=step(0.,info.y),e=info.z,y1=upY(e,1.),yk=upY(e,uK),w=smoothstep(.46,.0,r),mv=up*(yk-y1)*w;transformed.y+=mv;transformed.z=max(transformed.z,mix(transformed.z,ball(transformed.xy*.97)+.0013,w*(1.-uK)*up));vL=transformed;}`);
   S.fragmentShader='uniform float uT,uL;uniform vec3 uC;varying vec4 vI;varying vec3 vL;\n'+NOI+S.fragmentShader.replace('#include <map_fragment>',lash?'':`{float r=vI.x;vec2 q=vL.xy*1000.;float po=n1(q*4.5),w=f1(q*vec2(.55,1.6)+vI.y*2.);diffuseColor.rgb*=mix(.62,1.12,w)*mix(.9,1.05,po);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.11,.085),smoothstep(.13,.02,r)*.75);
 // tired bluish skin under the brow, soot in the folds, darkness further out
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.075,.085),.55*smoothstep(.15,.6,r));diffuseColor.rgb*=1.-.55*exp(-pow((r-.36)*14.,2.));diffuseColor.rgb*=smoothstep(1.0,.45,r);}`).replace('#include <normal_fragment_maps>',lash?'':`{vec2 q=vL.xy*1000.;float h=f1(q*1.7)*.6+n1(q*vec2(1.2,4.2))*.4,k=1.-smoothstep(.05,.0,vI.x);normal=normalize(normal-normalize(vec3(dFdx(h),dFdy(h),.02))*vec3(.20,.20,0.)*k);}`).replace('#include <roughnessmap_fragment>',lash?'float roughnessFactor=roughness;':'float roughnessFactor=mix(.16,roughness,smoothstep(.02,.12,vI.x));').replace('#include <emissivemap_fragment>',`{float d=length(vL.xy*vec2(1.,1.15));totalEmissiveRadiance+=uC*diffuseColor.rgb*uL*${lash?'2.4':'1.7'}*exp(-d*95.);}`).replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=.2;reflectedLight.directSpecular*=.2;')};m.customProgramCacheKey=()=>'klid'+lash;return m};
  const lid=new THREE.Mesh(GE.lid,skin(false)),lash=new THREE.Mesh(GE.lash,skin(true));g.add(lid,lash);for(const m of[ball,lid,lash]){m.frustumCulled=false;m.receiveShadow=true}
  // the glow that is seen from afar, when the eye itself is smaller than a point of the screen
  const gm=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 q;varying float D;void main(){q=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,.016,1.);D=-c.z;float s=.026*(1.+.10*max(0.,D-3.))*length(modelMatrix[0].xyz);c.xy+=position.xy*s*vec2(2.6,1.5);c.z+=.012;gl_Position=projectionMatrix*c;}',fragmentShader:'uniform vec3 uC;uniform float uL,uK,uT;varying vec2 q;varying float D;void main(){float r=length(q),a=pow(max(0.,1.-r),2.2),c=exp(-dot(q*vec2(2.2,3.4),q*vec2(2.2,3.4))*3.)*smoothstep(1.2,4.5,D);gl_FragColor=vec4((uC*a*mix(.07,1.,smoothstep(.5,3.,D))*(1.+.5*max(0.,uL-1.))+(uC*2.4+vec3(.3,.12,.05))*c)*uL*(.4+.6*uK),1.);\n#include <colorspace_fragment>\n}'});const glow=new THREE.Mesh(GE.smoke,gm);glow.frustumCulled=false;glow.renderOrder=3;g.add(glow);
  // smoke where there is no eye
  const su={uT:T,uA:{value:1}},sm=new THREE.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 q;void main(){q=uv;vec3 p=vec3(position.x*.064,(position.y+.30)*.058,.0165+.016*(position.y+.5)*(position.y+.5));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uT,uA;varying vec2 q;\n'+NOI+'void main(){vec2 p=q*vec2(3.2,2.6);float w=f1(p*1.3+vec2(uT*.10,-uT*.34)),d=f1(p*vec2(1.6,1.1)+vec2(w*1.9-uT*.05,-uT*.42+w));vec2 c=q-vec2(.5,.30);float m=smoothstep(.50,.06,length(c*vec2(1.0,.86-.35*step(0.,c.y))))*smoothstep(1.,.55,q.y);float a=smoothstep(.30,.78,d)*m;gl_FragColor=vec4(mix(vec3(.004,.004,.006),vec3(.055,.058,.07),smoothstep(.45,.85,d)*q.y),min(.93,a*1.25)*uA);\n#include <colorspace_fragment>\n}'});const smoke=new THREE.Mesh(GE.smoke,sm);smoke.frustumCulled=false;smoke.renderOrder=2;g.add(smoke);
  return{g,u,ball,lid,lash,glow,smoke,su,lit:0,boost:0,blink:2+Math.random()*3,k:1}};
 sides.L=side(1);sides.R=side(-1);const wp=V(),cp=V();let gx=0,gy=0,tx=0,ty=0,gt=0,last=0;
 const E={own:false,want:{L:1,R:twoEyes?1:0},sides,
  // l, r: 0 or 1; flare: how hard they blaze up at first
  set(l,r,flare=0){for(const[k,v]of[['L',l],['R',r]]){if(v&&(!E.want[k]||flare)&&flare){sides[k].boost=flare;if(!E.want[k])sides[k].lit=0}E.want[k]=v}},
  // the moment of the first armour: the eye opens and catches fire
  flare(k=2.6){const s=sides.L;s.lit=0;s.k=0;s.blink=9;s.boost=k;E.want.L=1},
  tint(r,g,b){for(const k in sides)sides[k].u.uC.value.setRGB(r,g,b)},
  step(t,far){const dt=Math.min(.05,Math.max(0,t-last));last=t;T.value=t%1000;
   if((gt-=dt)<0){gt=.7+Math.random()*2.6;const q=Math.random()<.55?.25:1;tx=(Math.random()*2-1)*.20*q;ty=(Math.random()*2-1)*.09*q}const f=1-Math.exp(-dt*26);gx+=(tx-gx)*f;gy+=(ty-gy)*f;
   for(const k in sides){const s=sides[k],on=E.want[k],m=k==='L'?1:-1;s.lit+=((on?1:0)-s.lit)*(1-Math.exp(-dt*(on?2.2:5)));s.boost*=Math.exp(-dt*1.1);if((s.blink-=dt)<-.17){s.blink=2.2+Math.random()*4.5}const b=s.blink<0?Math.abs(1+s.blink/.085):1,open=on?Math.min(1,s.lit*1.6)*b:0;s.k+=(open-s.k)*(1-Math.exp(-dt*60));if(E.want.R)sides.R.blink=sides.L.blink;
    const see=s.lit>.02,near=see&&far<(lite?8:9);s.u.uK.value=s.k;s.u.uL.value=s.lit*(1+s.boost)*Math.min(1,s.k*1.5+.1);s.u.uP.value=1-.25*Math.min(1,s.boost);s.ball.visible=s.lid.visible=near;s.lash.visible=near&&far<3.5;s.glow.visible=see&&far<90;s.smoke.visible=!on&&far<12||s.lit<.6&&far<12;s.su.uA.value=1-s.lit;s.ball.rotation.set(-gy-.02,gx-m*.30,0);s.ball.material.envMap=s.lid.material.envMap=MENV.v}}};
 // the clock may start from anywhere
 E.step0=()=>{last=0};ALL.push(E);return E}
