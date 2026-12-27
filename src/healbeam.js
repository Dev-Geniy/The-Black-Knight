// ===== the shaman's healing line: a living thread of green-gold light from his raised hand to the one he heals.
// A bright core with a soft halo arches over the ground and sways; two thin gold strands wind round it like a spiral;
// motes run from him to the wounded one; a glowing orb burns in his hand, light gathers on the healed one's chest and a ring of light rises round him.
// It follows both while they move and fades when either falls. No lamp of its own: a new light would make every
// material compile again (lamps.js keeps three). game.js calls link() when a shaman heals and step() once a frame.
import * as THREE from 'three';
const N=64,MAX=10;
const VS=`attribute float aT;attribute float aS;varying float vT;varying float vS;void main(){vT=aT;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// the main line: uStrand 0; a spiral strand: uStrand 1 (thin, gold, beads of light running along)
const FS=`uniform float uTime;uniform float uLife;uniform float uStrand;varying float vT;varying float vS;
void main(){float edge=1.-abs(vS);float ends=smoothstep(0.,.07,vT)*smoothstep(1.,.95,vT);
 float flow=.6+.4*sin(vT*26.-uTime*9.)*sin(vT*9.-uTime*4.3);float knots=smoothstep(.8,1.,sin(vT*34.-uTime*13.));
 vec3 green=vec3(.3,1.,.5),gold=vec3(1.,.82,.36),white=vec3(1.,1.,.9);float a;vec3 c;
 if(uStrand<.5){float core=pow(edge,7.)*1.6,halo=pow(edge,1.5)*.85;c=mix(green,gold,.35+.35*sin(vT*6.-uTime*2.));c=mix(c,white,pow(edge,10.)*.85+knots*.4);a=(core*(.7+.5*flow)+halo*flow+knots*pow(edge,3.)*.9)*ends;}
 else{float beads=.35+.65*smoothstep(.55,1.,sin(vT*60.-uTime*18.));c=mix(gold,white,pow(edge,6.)*.6);a=pow(edge,3.)*beads*ends*.9;}
 a*=uLife;gl_FragColor=vec4(c*a,a);}`;
const PV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// the ring round the healed one: waves rising out, a steady rim, slow rays
const RFS=`uniform float uTime;uniform float uLife;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p);float k=fract(uTime*.9),k2=fract(uTime*.9+.5);
 float ring=smoothstep(.08,0.,abs(r-k*.9))*(1.-k)+smoothstep(.08,0.,abs(r-k2*.9))*(1.-k2)+smoothstep(.06,0.,abs(r-.92))*.6;
 float rays=pow(max(0.,sin(atan(p.y,p.x)*8.+uTime*2.)),10.)*smoothstep(1.,.25,r)*.35;float fill=smoothstep(.95,.0,r)*.12;
 float a=(ring+rays+fill)*uLife;gl_FragColor=vec4(vec3(.4,1.,.6)*(ring+fill)*uLife+vec3(1.,.88,.5)*rays*uLife,a);}`;
// the orb in his hand: a soft glow that breathes
const OFS=`uniform float uTime;uniform float uLife;varying vec2 vUv;void main(){float r=length(vUv*2.-1.);float b=.85+.15*sin(uTime*7.);
 float a=(pow(max(0.,1.-r),3.)*1.3+smoothstep(.25,0.,r)*.9)*b*uLife;gl_FragColor=vec4(mix(vec3(.4,1.,.55),vec3(1.,1.,.85),smoothstep(.3,0.,r))*a,a);}`;
export function makeHealBeams({scene,cam,rich=()=>true}){
 const B=[],pool=[],up=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),m=new THREE.Vector3(),side=new THREE.Vector3(),lift=new THREE.Vector3(),q=new THREE.Vector3(),q2=new THREE.Vector3(),q3=new THREE.Vector3();
 const add=x=>{x.frustumCulled=false;x.renderOrder=5;scene.add(x);return x};
 const glowMat=(fs,u)=>new THREE.ShaderMaterial({vertexShader:PV,fragmentShader:fs,uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 function ribbon(u){const g=new THREE.BufferGeometry(),pos=new Float32Array((N+1)*2*3),t=new Float32Array((N+1)*2),s=new Float32Array((N+1)*2),ix=[];
  for(let i=0;i<=N;i++){t[i*2]=t[i*2+1]=i/N;s[i*2]=-1;s[i*2+1]=1;if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aT',new THREE.BufferAttribute(t,1));g.setAttribute('aS',new THREE.BufferAttribute(s,1));g.setIndex(ix);
  return add(new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})))}
 function make(){const T={value:0},L={value:0},u0={uTime:T,uLife:L,uStrand:{value:0}},u1={uTime:T,uLife:L,uStrand:{value:1}};
  const lines=[ribbon(u0),ribbon(u1),ribbon(u1)];
  const mg=new THREE.BufferGeometry(),mp=new Float32Array(12*3);mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
  const mm=new THREE.PointsMaterial({color:0xe4ffc8,size:.18,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});const motes=add(new THREE.Points(mg,mm));
  const ru={uTime:T,uLife:L},ring=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat(RFS,ru)));ring.rotation.x=-Math.PI/2;
  const orb=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat(OFS,ru))),orb2=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat(OFS,ru)));
  return {lines,T,L,motes,mp,mm,ring,orb,orb2,on:false}}
 const parts=o=>[...o.lines,o.motes,o.ring,o.orb,o.orb2];
 function hide(o){o.on=false;for(const x of parts(o))x.visible=false}
 // from, to: where his hand and the healed one's chest are now; alive: both still stand; foot: where the healed one stands; key: the healed one
 function link(from,to,alive,foot,key,dur=1.2){let o=B.find(x=>x.on&&x.key===key);if(!o){o=pool.pop()||(B.length<MAX?make():null);if(!o){o=B.shift()}B.push(o);o.t=0;o.seed=Math.random()*9}
  Object.assign(o,{from,to,alive,foot,key,dur,on:true,t:Math.min(o.t||0,.25),fade:0});for(const x of parts(o))x.visible=true;o.motes.visible=rich();o.lines[1].visible=o.lines[2].visible=rich();return o}
 // a point of the arch at t in 0..1, swaying with time; k: which strand (0 the line, 1 and 2 the spiral round it)
 function at(o,t,time,k,out){out.copy(a).lerp(b,t);const len=a.distanceTo(b),h=Math.sin(Math.PI*t)*(.35+len*.18);out.y+=h;out.addScaledVector(side,Math.sin(t*Math.PI*2+time*3+o.seed)*Math.sin(Math.PI*t)*.12);
  if(k){const f=t*Math.PI*2*Math.max(2,len*1.4)-time*7+(k===2?Math.PI:0),r=.1*Math.sin(Math.PI*t)+.02;out.addScaledVector(side,Math.cos(f)*r).addScaledVector(lift,Math.sin(f)*r)}return out}
 function strip(o,k,time,W){const g=o.lines[k].geometry,P=g.attributes.position.array;
  for(let i=0;i<=N;i++){const t=i/N;at(o,t,time,k,q);if(i<N)at(o,(i+1)/N,time,k,q2).sub(q);else q2.subVectors(q,at(o,(i-1)/N,time,k,q3));
   m.subVectors(cam.position,q).cross(q2);if(m.lengthSq()<1e-9)m.copy(up);m.normalize().multiplyScalar(W(t));P.set([q.x-m.x,q.y-m.y,q.z-m.z,q.x+m.x,q.y+m.y,q.z+m.z],i*6)}
  g.attributes.position.needsUpdate=true}
 function step(dt){const time=performance.now()/1000;
  for(let k=B.length-1;k>=0;k--){const o=B[k];if(!o.on)continue;o.t+=dt;if(!o.alive()||o.t>o.dur)o.fade+=dt*4;if(o.fade>=1){hide(o);B.splice(k,1);pool.push(o);continue}
   a.copy(o.from());b.copy(o.to());side.subVectors(b,a).cross(up);if(side.lengthSq()<1e-6)side.set(1,0,0);side.normalize();lift.subVectors(b,a).cross(side).normalize();
   const life=Math.min(1,o.t/.18)*(1-o.fade);o.L.value=life;o.T.value=time+o.seed;
   strip(o,0,time,t=>.17+.08*Math.sin(Math.PI*t));if(o.lines[1].visible){strip(o,1,time,()=>.028);strip(o,2,time,()=>.028)}
   if(o.motes.visible){for(let j=0;j<12;j++){const t=(time*.85+j/12+o.seed)%1;at(o,t,time,0,q);o.mp.set([q.x,q.y,q.z],j*3)}o.motes.geometry.attributes.position.needsUpdate=true;o.mm.opacity=.95*life}
   if(o.foot){const f=o.foot();o.ring.position.set(f.x,f.y+.06,f.z)}else o.ring.position.set(b.x,b.y-.95,b.z);o.ring.scale.setScalar(1.7);
   o.orb.position.copy(a);o.orb.quaternion.copy(cam.quaternion);o.orb.scale.setScalar(.8+.08*Math.sin(time*7));o.orb2.position.copy(b);o.orb2.quaternion.copy(cam.quaternion);o.orb2.scale.setScalar(1.1+.15*Math.sin(time*5+1))}}
 function clear(){for(const o of B){hide(o);pool.push(o)}B.length=0}
 return{link,step,clear}}
