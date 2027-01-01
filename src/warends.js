// ===== the executions of the arena in the open war: castle defence and the campaign. Nobody is asked anything: now and then, where it fits, the last blow becomes one of them.
// The clock, the camera and the tools are those of finish.js; these three scenes are written anew for the bodies of the horde (foes.js), which are not built like a king
import * as THREE from 'three';
import {SC,NAMES,tk} from './finish.js';
import {BONE,TWIN,VSKIN,boneAt,fall,lie,rebake,tear,throwBody} from './foes.js';
import {lens} from './gore.js';
const {sin,cos,min,max,PI,random,hypot,sqrt}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),B=(Y,L=0,Z=0,C=0)=>[Y,L,Z,C];
let X=null;
// ---- from the crown to the heel: two copies of one body, each shows only its own side, and the cut is filled with what is inside
const HN='float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const capM=()=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uB:VSKIN.uB,uI:{value:new THREE.Matrix4()},uE:{value:V()},uS:{value:1},uK:{value:0},uD:{value:0},uH:{value:V()},uC:{value:V()},uP:{value:V()}},
  vertexShader:VSKIN.head+'varying vec3 vL;void main(){'+VSKIN.body+'vHit=vec4(0.);vTint=vec4(0.);vCs=vec4(skI.x>17.5?1.:0.);vec4 q=sk*vec4(position,1.);vL=q.xyz;gl_Position=projectionMatrix*modelViewMatrix*q;}',
  // the eye looks along a ray through the open side: where it meets the plane of the cut, there is the picture
  fragmentShader:'varying vec3 vRest,vL;varying vec4 vCs;uniform mat4 uI;uniform vec3 uE,uH,uC,uP;uniform float uS,uK,uD;'+HN+`
void main(){if(vCs.x>.5||vRest.x*uS<-.002)discard;if(uD>0.&&n3(vRest*13.)*.6+n3(vRest*31.)*.4<uD*1.15-.08)discard;
 vec3 o=(uI*vec4(uE,1.)).xyz,d=(uI*vec4(vL,1.)).xyz-o;if(o.x*uS>0.)discard;float k=-o.x/d.x;if(k<0.||k>1.02)discard;vec2 q=(o+d*k).zy;
 float n=n3(vec3(q*26.,1.)),m=n3(vec3(q*70.,4.));vec3 c=mix(vec3(.16,.012,.010),vec3(.40,.045,.03),n)*(.55+.75*m);
 vec2 ax=uC.xy-uP.xy;float L=length(ax);ax/=L;vec2 w=q-uP.xy;float u=dot(w,ax),v=dot(w,vec2(ax.y,-ax.x));
 /* the bowels, the lungs, the spine, the ribs, the skull and what it kept */
 if(u>-.1*L&&u<.62*L){float g=sin(u*95.+4.*sin(v*40.+n*5.))*.5+.5;c=mix(c,vec3(.50,.17,.12)*(.35+.8*g),smoothstep(.10,.05,abs(v-.03))*.85);}
 if(u>.62*L&&u<1.25*L)c=mix(c,vec3(.20,.03,.04)*(.5+m),smoothstep(.10,.06,abs(v-.02))*.8);
 float sp=smoothstep(.026,.018,abs(v+.055))*smoothstep(-.16*L,-.1*L,u)*smoothstep(1.75*L,1.6*L,u);c=mix(c,mix(vec3(.25,.05,.03),vec3(.66,.56,.42),smoothstep(.12,.3,fract(u*17.))),sp);
 if(u>.55*L&&u<1.3*L){vec2 r=vec2((fract(u*15.)-.5)/15.,abs(v-.02)-.105);c=mix(c,vec3(.62,.52,.40),smoothstep(.014,.009,length(r)));}
 vec2 h=(q-uH.xy)/vec2(.092,.112);float e=length(h);if(e<1.15){float f=sin(h.x*17.+5.*n3(vec3(h*3.,2.)))*sin(h.y*15.+4.*n);c=mix(c,vec3(.48,.24,.21)*(.55+.45*f),smoothstep(.84,.78,e)*step(-.35,h.y));c=mix(c,vec3(.68,.58,.45),smoothstep(.76,.82,e)*smoothstep(1.02,.94,e));}
 c*=.52;c+=uK*vec3(1.5,.34,.05)*smoothstep(.5,.72,n3(vec3(q*34.,9.)));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
const caps=[],mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),q4=new THREE.Quaternion(),eye=V();let who=null;
function halve(z){const b=z.b,k=b.k,s=z.g.scale.x,yaw=z.g.rotation.y,g=z.g.position.clone();z.cutIn=1;z.fell=1;
  const F=[sin(yaw),0,cos(yaw)],J=i=>{const M=b.M,o=i*12,q=k.J[i];return[0,1,2].map(r=>M[o+r*4]*q[0]+M[o+r*4+1]*q[1]+M[o+r*4+2]*q[2]+M[o+r*4+3])},fr=p=>V(((p[0]-g.x)*F[0]+(p[2]-g.z)*F[2])/s,(p[1]-g.y)/s,0);
  const H={M0:b.M.slice(),A:b.M,B:b.M.slice(),g,s,F,t:0,a:[.012,.012],v:[.3,.24],hit:[0,0],burn:0,eyes:{H:fr(J(BONE.HEA)).add(V(.01,.07,0)),C:fr(J(BONE.CHE)),P:fr(J(BONE.PEL))}};z.halves=H;b.twin=H.B;b.burn=64;
  for(const i of[0,1]){let m=caps[i];if(!m){m=caps[i]=new THREE.Mesh(new THREE.BufferGeometry(),capM());m.frustumCulled=false;m.castShadow=false;X.scene.add(m)}const l=k.L[0],G=new THREE.InstancedBufferGeometry();G.index=l.g.index;for(const n in l.g.attributes)if(n!=='iR')G.setAttribute(n,l.g.attributes[n]);m.ir=new THREE.InstancedBufferAttribute(new l.r.array.constructor(1),1);m.ir.setUsage(THREE.DynamicDrawUsage);G.setAttribute('iR',m.ir);G.instanceCount=1;m.geometry=G;const u=m.material.uniforms;u.uS.value=i?-1:1;u.uH.value.copy(H.eyes.H);u.uC.value.copy(H.eyes.C);u.uP.value.copy(H.eyes.P);m.visible=false}
  who=z;
  z.dying=(z,dt)=>{halfStep(z,dt);if(H.t>H.end+1.2){drop(z);z.dead=99;return false}return true}}
function drop(z){z.b.twin=null;if(who===z){who=null;for(const m of caps)m.visible=false}}
// each side falls like the leaf of a gate: round the outer edge of its own foot
function halfStep(z,dt){const H=z.halves,s=H.s,b=z.b;H.t+=dt;H.go=H.go??.55;const open=H.t>H.go;
  for(const i of[0,1]){const sd=i?-1:1;if(open&&!H.hit[i]){H.v[i]+=dt*(13/s)*max(.05,sin(H.a[i]))*(i?1:.86);H.a[i]+=H.v[i]*dt;const top=PI/2-.07;if(H.a[i]>top){H.a[i]=top;if(H.v[i]>1.2){H.v[i]*=-.16;X.sfx('hit',.4,.5,.05);X.thud(.85,40);const p=V(H.g.x+H.F[2]*sd*s,H.g.y,H.g.z-H.F[0]*sd*s);X.dust(p,7,s);X.S.shake=max(X.S.shake,.3);const G=X.gore();if(G&&G.bloody(z))for(let j=0;j<3;j++)G.stain(p.x+rnd(-.5,.5)*s,p.z+rnd(-.5,.5)*s,rnd(.2,.42)*s,3,rnd(0,6),1.2)}else H.hit[i]=1}}
    // turned about the line of his look through the foot, and a hand's breadth away from the other
    const a=-sd*H.a[i],slide=sd*.05*s*sm(H.t/.5),w=sd*.17*s,px=H.g.x+H.F[2]*w,pz=H.g.z-H.F[0]*w;mA.makeTranslation(px+H.F[2]*slide,H.g.y,pz-H.F[0]*slide).multiply(mB.makeRotationAxis(eye.set(...H.F),a)).multiply(mB.makeTranslation(-px,-H.g.y,-pz));const e=mA.elements,I=H.M0,O=i?H.B:H.A;
    for(let o=0;o<I.length;o+=12)for(let c=0;c<4;c++){const x=I[o+c],y=I[o+4+c],q=I[o+8+c],t=c===3?1:0;O[o+c]=e[0]*x+e[4]*y+e[8]*q+e[12]*t;O[o+4+c]=e[1]*x+e[5]*y+e[9]*q+e[13]*t;O[o+8+c]=e[2]*x+e[6]*y+e[10]*q+e[14]*t}
    // the plane of the cut, for the picture in it: z along his look, y up, x to his left
    if(who===z){const F=H.F,u=caps[i].material.uniforms;mB.set(F[2]*s,0,F[0]*s,H.g.x,0,s,0,H.g.y,-F[0]*s,0,F[2]*s,H.g.z,0,0,0,1);u.uI.value.multiplyMatrices(mA,mB).invert()}}
  H.end=H.end||H.go+2.6;const f=cl((H.t-H.end)/1.1)*.98;b.glow=max(0,b.glow-dt*1.2);b.burn=64+f;b.hit[0]=b.hit[1]=b.hit[2]=0;H.f=f}
TWIN.draw=()=>{if(!who)return;const b=who.b,on=b.rows&&b.rowAt===TWIN.shot;for(const i of[0,1]){const m=caps[i],u=m.material.uniforms;m.visible=!!on;if(!on)continue;m.ir.array[0]=b.rows[i];m.ir.needsUpdate=true;u.uD.value=who.halves.f||0;u.uK.value=max(0,1-who.halves.t/1.6);X.cam.getWorldPosition(u.uE.value);m.worldToLocal(u.uE.value)}};

// ---- the bow: the king is led by his own drawing of it (kinganim.js), the scene only turns the clock
const bow=(st,t)=>{const S=X.S;if(!S.nuke||!S.nuke.cine)S.nuke={cine:1,yaw:0,p:V()};S.nuke.st=st;S.nuke.t=t};
const unbow=()=>{const S=X.S;if(S.nuke&&S.nuke.cine){S.nuke=null}};
const GU=[[-.42,1.05,.2],[-.2,-.7,.68]];
const crownUp=c=>cl(1.5*c.s/1.2-1.05,.55,2.3),CD=c=>.78+.42*c.s;
const OWN={
 // he leaps, and the blade goes the whole way down
 crown:{T:4.7,warp:[[0,1.25],[.4,.9],[.62,1.1],[.9,.3],[1.0,1.5],[1.07,.05],[1.13,.06],[1.24,.3],[1.9,.55],[2.3,.75],[3.1,1],[4.7,1.15]],
  K:(t,c)=>{const H=crownUp(c);return{p:tk(t,[[0,[-.42,1.1,.15]],[.42,[-.4,.86,.1]],[.72,[-.1,1.9,.02]],[.94,[0,2.06,-.04]],[1.03,[0,1.7,.5],'i'],[1.1,[0,.86,.62],'l'],[2.3,[0,.84,.62]],[2.9,[-.3,1.1,.45]],[3.3,[-.5,1.16,.1]],[4.0,GU[0]],[4.7,GU[0]]]),d:tk(t,[[0,[-.1,-.5,.8]],[.42,[-.5,.1,-.8]],[.72,[-.1,.7,-.7]],[.94,[0,.42,-.92]],[1.0,[0,1,.2],'i'],[1.045,[0,.4,1],'l'],[1.1,[0,-.52,.86],'l'],[2.3,[0,-.55,.84]],[2.9,[-.5,-.1,.85]],[3.3,[-.85,.2,-.3]],[4.0,GU[1]],[4.7,GU[1]]]),x:[1,0,0],l:tk(t,[[0,1],[2.4,1],[2.8,0]]),lh:[.45,1.15,.25],lw:0,
    bo:tk(t,[[0,B(0)],[.42,B(-.3,.3,0,.36)],[.72,B(0,-.1,0,0)],[.94,B(0,-.34,0,0)],[1.1,B(0,.44,0,.3),'i'],[2.2,B(0,.42,0,.32)],[2.9,B(.1,.1,0,.1)],[4.7,B(0)]]),up:tk(t,[[0,0],[.44,0],[.84,H,'o'],[.96,H],[1.1,0,'i'],[4.7,0]]),lun:tk(t,[[0,0],[.4,.5],[1.1,1],[2.2,1],[3.0,.3],[3.6,0]]),ff:1,hn:tk(t,[[0,0],[.9,.2],[1.1,-.25],[2.2,-.3],[2.8,0]])}},
  V:(t,c)=>{const z=c.z;if(c.rag)return;c.cp={w:sm(t/.2),ax:[-1.5-.9*sm((t-.5)/.3),-1.4-.9*sm((t-.5)/.3)],el:[-.9,-.8],az:[-.1,.1],tilt:-.05-.12*sm((t-.5)/.3),hx:-.2-.4*sm((t-.5)/.3),jaw:.9,tz:.04*sin(t*15)};c.near(CD(c),sm(t/.45))},
  ev:[[.14,c=>c.roar(.3,1.1)],[.45,c=>{c.snd('sword',.4,.55);c.dust(c.h,5)}],[.95,c=>c.snd('sword',.7,.6)],[1.065,c=>{const z=c.z,h=c.chest();c.kill();halve(z);c.rag={};c.cp=null;c.after=()=>halfStep(z,c.dt);const G=X.gore(),f=V(c.sf,0,c.cf);if(G&&G.bloody(z)){const y0=z.g.position.y;for(const k of[1.75,1.45,1.15,.85]){const p=V(h.x,y0+k*c.s,h.z);G.slash(p,V(c.cf*rnd(-.3,.3)-f.x*.4,.7,-c.sf*rnd(-.3,.3)-f.z*.4).normalize(),1.2,z);G.fine(p,V(-f.x,.6,-f.z).normalize(),26,3.6,.5,1,.045)}G.wet('pin',V(h.x,y0+1.2*c.s,h.z),f.clone().setY(.5).normalize(),1.3);for(let i=0;i<4;i++)G.stain(z.g.position.x+rnd(-.5,.5),z.g.position.z+rnd(-.5,.5),rnd(.2,.4)*c.s,3,rnd(0,6),1.4);lens(.9)}
     c.hitFx(h,1.5);X.flash(h,26,0xff7040);X.FX.sparks(c.toWorld(0,.1,1.5),40,[3,1.2,.3],7,.1,.6);c.snd('hit',.6,.55);c.snd('cannon',.34,.7);c.thud(1,34);c.shake(.85);c.ring(4,c.toWorld(0,.05,1.3));c.dust(c.toWorld(0,0,1.3),12);X.crack(c.toWorld(0,0,1.35),1.5+.5*c.s);c.stop(.1)}],[1.62,c=>c.snd('hit',.3,1.5)],[3.15,c=>c.snd('sword',.4,.75)],[3.3,c=>c.flick(12)]],
  cam:[[0,'two',1.3,1.05,-.08,-.16,3.6,3.2,48,48],[.5,'two',1.75,1.55,-.3,-.36,3.9,3.5,54,54],[.97,'two',1.3,1.2,.0,.03,3.6,2.9,46,40],[1.3,'two',.34,.22,.05,.03,3.4,3.1,44,42],[1.72,'two',-.2,.12,-.02,.08,3.7,4.3,48,50],[3.25,'kface',.5,.2,-.14,-.2,2.5,2.1,42,40]]},
 // without the sword: over the head, and down on the knee
 spine:{T:4.5,warp:[[0,1.3],[.5,1],[1.3,.9],[1.7,.55],[2.2,.7],[2.34,1.6],[2.41,.05],[2.47,.08],[2.65,.35],[3.1,.9],[4.5,1.15]],
  K:(t,c)=>{const g=.33;return{p:tk(t,[[0,[-.4,1.2,.3]],[.3,[-g,1.14,.6]],[.55,[-g,1.12,.6]],[.95,[-g,1.78,.5]],[1.3,[-g,2.2,.1]],[2.22,[-g,2.22,.04]],[2.41,[-.36,1.14,.5],'i'],[3.0,[-.36,1.12,.5]],[3.35,[-.5,1.3,.66]],[3.9,GU[0]],[4.5,GU[0]]]),d:tk(t,[[0,[0,1,.2]],[3.3,[0,1,.2]],[3.9,GU[1]],[4.5,GU[1]]]),x:[1,0,0],l:tk(t,[[0,.2],[.2,1],[3.4,1],[3.9,0]]),lh:tk(t,[[0,[.4,1.2,.3]],[.3,[g,1.14,.6]],[.55,[g,1.12,.6]],[.95,[g,1.78,.5]],[1.3,[g,2.2,.1]],[2.22,[g,2.22,.04]],[2.41,[.36,1.14,.5],'i'],[3.0,[.36,1.12,.5]],[3.35,[.5,1.3,.66]],[3.9,[.4,1.05,.2]],[4.5,[.4,1.05,.2]]]),lw:tk(t,[[0,0],[.2,1],[3.4,1],[3.9,0]]),fist:.6,
    bo:tk(t,[[0,B(0)],[.42,B(0,.34,0,.3)],[.95,B(0,.05,0,.14)],[1.3,B(0,-.18,0,.02)],[2.2,B(0,-.26,0,.08)],[2.41,B(0,.3,0,.2),'i'],[3.0,B(0,.28,0,.2)],[3.9,B(0)],[4.5,B(0)]]),lun:tk(t,[[0,0],[.5,.5],[1.3,.35],[2.2,.4],[3.8,0]]),ff:0,hn:tk(t,[[0,0],[1.3,-.2],[2.2,-.2],[2.45,.12],[3.8,0]]),kick:[...tk(t,[[2.18,[0,-.08,.3,.44]],[2.38,[.92,-.08,.52,.44],'i'],[3.0,[.9,-.08,.52,.44]],[3.35,[0,-.08,.2,.44]]]),1]}},
  V:(t,c)=>{const z=c.z;X.king.shk=sm(t/.3)*(1-sm((t-3.4)/.4));if(!c.haul){c.cp={w:sm(t/.16),ax:[-.9,-1],el:[-.6,-.6],az:[-.3,.3],tilt:.1*sm(t/.25),hx:-.1,jaw:.8};c.near(.72+.1*c.s,sm(t/.26))}},
  ev:[[.1,c=>{c.snd('sword',.3,.6)}],[.3,c=>{const z=c.z;c.haul=1;c.cp=null;c.snd('hit',.35,.7);c.thud(.4,70);c.shake(.18);fall(z,0,0,0);z.fell=1;const r=c.rag=z.b.rag;c.P0=[0,1,3,6].map(i=>r.P[i].slice());c.after=()=>hold(c)}],[.62,c=>c.roar(.45,.75)],[1.3,c=>{c.thud(.8,36);c.dust(c.h,8);c.shake(.3);c.snd('roar',.3,.55)}],
      [2.405,c=>{const z=c.z;c.kill();c.broke=1;const r=z.b.rag;tear(z,2);z.b.cut=0;r.T=null;r.K.push([15,16]);r.L.push(.07*c.s);c.snd('hit',.7,.45);c.snd('hit',.5,1.3);X.bone();c.thud(1,34);c.shake(.7);const p=c.toWorld(0,.95,.55),G=X.gore();if(G&&G.bloody(z)){G.wet('pin',p,V(0,-1,0),.8);G.fine(p,V(c.sf*.4,.5,c.cf*.4),30,2.6,.8,1,.04);for(let i=0;i<4;i++)G.stain(p.x+rnd(-.4,.4),p.z+rnd(-.4,.4),rnd(.12,.3),2,rnd(0,6),1.2);lens(.5)}c.hitFx(p,1.1,0xc8d0dc,1);c.ring(3,c.toWorld(0,.05,.4));c.dust(c.h,9);X.crack(c.toWorld(0,0,.3),1.5);c.stop(.08)}],
      [3.02,c=>{c.haul=0;throwBody(c.z,c.sf*2.4,1.0,c.cf*2.4,.2);c.after=()=>lie(c.z,c.dt)}],[3.45,c=>{c.thud(.6,46);c.snd('sword',.35,.7)}]],
  cam:[[0,'two',1.25,1.05,.05,.0,3.6,3.0,46,44],[.45,'two',.75,.5,-.1,-.24,4.2,4.8,48,50],[1.25,'kface',.35,.08,-.3,-.36,3.2,2.8,48,46],[1.85,'two',.66,.5,-.14,-.06,4.6,4.0,46,44],[2.33,'belly',.55,.38,.05,.0,3.2,2.5,42,38],[2.75,'two',1.0,1.2,.06,.1,3.4,3.9,46,46],[3.4,'kface',.5,.25,-.14,-.2,2.5,2.2,42,40]]},
 // the bow: an arrow goes up into the sky and comes back as a sun. Only under an open sky, and only for the great ones
 sky:{T:6.6,big:1,max:13,warp:[[0,1.4],[.5,1.4],[.58,.08],[.66,.12],[.8,.8],[1.3,1.1],[1.9,.5],[2.06,.4],[2.1,1],[3.0,1],[3.9,1.1],[4.22,1],[4.27,.12],[4.33,.3],[4.45,.75],[5.4,.95],[6.6,1.1]],
  K:(t,c)=>t<1.05?SC.boot.K(t*.98,c):{free:1,p:GU[0],d:GU[1],x:[1,0,0],l:0,bo:B(0),lun:0},
  V:(t,c)=>{const z=c.z,s=c.s;if(t>1.05){if(t<2.06)bow('draw',(t-1.05)*.75);else if(t<2.6)bow('fly',t-2.06);else unbow()}
    if(t>3.0){const k=sm((t-3.0)/.55);c.turn(PI*k);c.walk=t>3.5?.62:0;if(t>3.5){const d=(t-3.5)*.95;c.go(c.h0.x-c.sf*d,c.h0.z-c.cf*d,1)}}
    if(c.free)return;const far=tk(t,[[0,1.2+.1*s],[.34,1.2+.1*s],[.58,1.2+.1*s],[1.15,c.far||6.2,'o'],[6,c.far||6.2]]),kn=sm((t-1.0)/.4);c.cp={w:sm(t/.18),kneel:kn,ax:[-1.1+.5*kn-.9*sm((t-3.2)/.4),-1.2+.5*kn-.7*sm((t-3.2)/.4)],el:[-.5,-.6],az:[-.3,.3],tilt:.12*kn-.3*sm((t-3.1)/.5),hx:.3*kn-1.0*sm((t-3.0)/.6),jaw:.5+.4*sm((t-3.3)/.3),tz:.03*sin(t*11)};c.nw=far;const p=z.g.position,k=sm(t/.34);p.x=c.v00.x+(c.h0.x+far*c.sf-c.v00.x)*k;p.z=c.v00.z+(c.h0.z+far*c.cf-c.v00.z)*k;p.y=X.ground(p.x,p.z);z.g.rotation.y+=X.wrap(c.f+PI-z.g.rotation.y)*min(1,k*1.2);c.vp.copy(p)},
  ev:[[.1,c=>c.roar(.28,1.2)],[.59,c=>{c.snd('hit',.6,.55);c.thud(.95,42);c.shake(.5);c.dust(c.z.g.position,8);c.hitFx(c.chest(),1.1,0xc8d0dc,1)}],[1.15,c=>{c.thud(.9,34);c.dust(c.z.g.position,10);c.shake(.3)}],[1.2,c=>c.snd('sword',.2,.45)],
      [2.06,c=>{const a=X.king.bow.arrow.localToWorld(V(0,0,.5)),d=V(c.sf*.42,1,c.cf*.42).normalize();X.arrows().fly(a,a.clone().addScaledVector(d,95),1.05);X.flash(a,30,0xc0ff70);c.shake(.3);c.snd('bow',.95,1)}],[2.7,c=>c.snd('horn',.3,.5)],[3.15,c=>c.roar(.35,.8)],
      [3.78,c=>{const p=c.z.g.position.clone();X.arrows().fly(p.clone().add(V(-16,78,-9)),p,.45)}],
      [4.25,c=>{const z=c.z,p=z.g.position.clone();c.kill();fall(z,0,0,0);z.fell=1;c.rag=z.b.rag;c.free=1;c.cp=null;throwBody(z,c.sf*rnd(1,4),13,c.cf*rnd(1,4),.7);z.b.tint=[.16,.12,.11];z.b.glow=0;c.after=()=>{lie(z,c.dt);if(c.t>5.1)z.b.burn=cl((c.t-5.1)/1.1)*.98};c.gone=1;X.blast(p,R_);for(const q of X.foes(40)){if(q===z||q.cine)continue;const o=q.g.position,d=hypot(o.x-p.x,o.z-p.z);if(d<R_+.4){X.damage(q,c.dmg*(1.5-.8*d/R_),'star');if(q.dead){q.kv=[(o.x-p.x)/(d||1)*7,(o.z-p.z)/(d||1)*7];q.hv=4}else q.stun=max(q.stun||0,1.2)}}c.stop(.12)}]],
  cam:[[0,'two',1.3,1.15,.02,-.05,3.4,2.8,46,42],[.66,'two',.75,.55,.0,.06,5.6,7.0,50,54],[1.2,'kface',.9,.65,-.3,-.38,2.8,2.4,46,44],[2.02,2.75,2.9,-.5,4.2,0,3.0,62],[2.75,'face',.42,.3,-.05,-.1,2.3,1.9,42,38],[3.66,1.9,2.06,.1,16,.66,4.2,60],[4.95,PI-.3,PI-.16,-.1,4.6,0,2.1,54]]}};
const R_=5.2;
Object.assign(SC,OWN);Object.assign(NAMES,{crown:'От короны до пят',spine:'Хребет горы',sky:'Ядерная стрела'});
// he lies across both hands, face to the sky: the hips over the right, the breast over the left
const a1=V(),a2=V();function hold(c){const z=c.z,r=z.b.rag,K=X.king,s=c.s;if(!r||!r.P)return;K.armL.hand.localToWorld(a1.copy(K.armL.palm));K.armR.hand.localToWorld(a2.copy(K.armR.palm));const m=a1.clone().add(a2).multiplyScalar(.5),x=a1.sub(a2).setY(0).normalize(),f=V(c.sf,0,c.cf),L=c.L0||(c.L0=hypot(...[0,1,2].map(i=>c.P0[0][i]-c.P0[1][i]))),W=c.W0||(c.W0=hypot(...[0,1,2].map(i=>c.P0[2][i]-c.P0[3][i]))*.5);
  const k=sm((c.t-.3)/.6),e=c.broke?sm((c.t-2.4)/.09):0,y=.13*s+.05;m.y+=y;const hip=m.clone().addScaledVector(x,-L*(.52+.1*e)).add(V(0,-.30*s*e,0)),ch=m.clone().addScaledVector(x,L*(.48+.12*e)).add(V(0,-.24*s*e,0)),sh=ch.clone().addScaledVector(x,L*.28*(1-e*.4)).add(V(0,-.12*s*e,0)),to=[hip,ch,sh.clone().addScaledVector(f,W),sh.clone().addScaledVector(f,-W)];
  r.pin=[0,1,3,6].map((i,j)=>({i,p:[to[j].x,to[j].y,to[j].z].map((v,n)=>c.P0[j][n]+(v-c.P0[j][n])*k)}));r.rest=0;lie(z,c.dt)}

// ===== when: a chief, a boss, the last one of a wave, now and then a strong one who stands alone. Never in a crowd, never when the king himself is half dead, and not soon again
export function makeWarEnds(x){X=x;const {S}=X;let wait=25,last=null,n=0;
  const strong=/^(brute|armor|shield|gold|shaman|ram)$/,two=/^(walk|run|armor|brute|shaman|gold|shield|spit|bomber)$/;
  const fits=z=>{const s=z.g.scale.x,t=z.type,l=[];if(s>2.7||!z.b||!z.b.k.L||!z.b.M||z.T.fly)return l;if(two.test(t)&&t!=='bomber'&&s<1.7&&t!=='shield')l.push('spine');if(two.test(t)||t==='boss'||t==='ram')l.push('crown');if((t==='boss'||z.chief||s>1.4)&&X.open(z))l.push('sky');return l};
  return{fits,
    // z: the one who is about to fall. null: an ordinary finisher
    pick(z){if(S.she||S.human||S.fists||S.bareH||RAGE(z))return null;const big=z.type==='boss'||z.chief,lastOne=X.lastOne(),near=X.foes(7).length,lone=strong.test(z.type)&&near<3;if(!big&&!lastOne&&!lone)return null;if(S.hp<X.maxHp()*.35||near>(big?8:4)||wait>0&&!(big&&wait<25))return null;
      const p=(big?.75:lastOne?.5:.22)*(X.mode()===1?.5:1);if(random()>p)return null;let l=fits(z);if(l.length>1)l=l.filter(k=>k!==last);if(!l.length)return null;last=l[random()*l.length|0];wait=50+random()*30;n++;return last},
    force:k=>{last=k;return k},get n(){return n},get wait(){return wait},set wait(v){wait=v},
    step(dt,on){wait-=dt;/* on the island nobody else turns the clock of the arrows */if(X.isle()&&(X.arrows().arrows.length||X.arrows().busy()))X.arrows().step(dt);if(!on){unbow();if(X.king.shk>0&&wasOn)X.king.shk=S.bareH?1:0}wasOn=on&&X.S.cine&&X.S.cine.kind==='spine'},
    reset(){wait=25;last=null;if(who){drop(who);}unbow()}}}
let wasOn=false;const RAGE=z=>!!z.scene;
