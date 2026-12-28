// ===== the night of the open gate, played: Gunnar has killed Halli and cuts the rope, Ulf comes too late, the Horde comes in. It all goes on in the
// world while the boy runs there from the smithy. The gate and the wall are the real ones; q is the clock of the scene in seconds
import * as THREE from 'three';
import {zombieModel,foeAnim,palmAt,BONE} from './foes.js';
import {flameG,flameM} from './world.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=x=>x<0?0:x>1?1:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,max,min,random,hypot,atan2}=Math,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
export function makeBetrayal(X,{C,H,a0,lamps,gate:gt}){const {scene,S}=X,g=new THREE.Group();scene.add(g);const men=[],ux=sin(a0),uz=cos(a0),at=(r,o=0)=>[C[0]+ux*r+uz*o,C[1]+uz*r-ux*o],v=V(),R=25,from=17;
 const mk=(k,s,r,o,ry=a0)=>{const z=zombieModel(k,null,false),[x,q]=at(r,o);z.g.position.set(x,H(x,q),q);z.g.scale.setScalar(s);z.g.rotation.y=ry;z.bt=1;scene.add(z.g);men.push(z);z.s0=s;return z};
 // ---- torches along the walk, and in the hands of the dead
 const tw=new THREE.MeshStandardMaterial({color:0x4a3422,roughness:1}),torch=()=>{const t=new THREE.Group(),s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.032,1.1,6),tw);t.add(s);const f=new THREE.Mesh(flameG,flameM);f.position.y=.52;f.scale.setScalar(.42);f.frustumCulled=false;f.renderOrder=4;t.add(f);return t};const wt=[];for(const o of[-3.4,3.4,-8,8]){const [x,z]=at(R-1-Math.abs(o)*.06,o),t=torch();t.position.set(x,H(x,z)+1.9,z);g.add(t);wt.push(t)}
 const L=[0,1].map(i=>{const l=lamps&&lamps[i]||{position:V(),color:new THREE.Color()};l.color.setHex(0xff8a40);l.distance=20;return l});
 const P={gunnar:mk('p_gunnar',1.07,R-2.3,-2.75),halli:mk('p_sven',.94,R-2.2,-1.25,a0+.1),ulf:mk('p_ulf',1.09,R-14,.7)};P.halli.own[1].color.setRGB(.72,.86,1.12);
 const horde=[];for(let i=0;i<17;i++){const big=i%8===3,z=mk(big?'brute':i%5===2?'skel':'walk',big?1.75:1,R+21+(i%6)*1.7+rnd(0,1.2),(i%5-2)*1.25+rnd(-.4,.4),a0+PI);z.r=R+21+(i%6)*1.7;z.o=(i%5-2)*1.25;z.sp=rnd(1.05,1.5);if(i%3===0){z.t=torch();g.add(z.t)}horde.push(z)}
 // ---- the axe of Gunnar
 const axe=new THREE.Group();{const h=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.8,7),tw);h.position.y=.22;const s=new THREE.Shape();s.moveTo(0,-.06);s.lineTo(.12,-.1);s.quadraticCurveTo(.2,-.16,.23,-.16);s.quadraticCurveTo(.28,0,.23,.14);s.quadraticCurveTo(.16,.1,.12,.07);s.lineTo(0,.06);const b=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),new THREE.MeshStandardMaterial({color:0x9aa0aa,roughness:.32,metalness:.9}));b.position.set(-.02,.52,-.015);axe.add(h,b);axe.traverse(o=>o.castShadow=true)}g.add(axe);
 const tor=torch();g.add(tor);let t=from,prev=t-.01;
 const cues=[[21.6,()=>S.hush=1],[23.4,()=>X.sfx('hit',.8,.5,.05)],[26.4,()=>S.hush=0],[45.2,()=>{X.sfx('clang',.5,.6,.05);X.shake(.1)}],[47.1,()=>{gt.userData.cut=1;X.sfx('gate',.9,.8,.05);X.sfx('door',.8,.5,.05);X.shake(.3)}],[48.2,()=>X.sfx('horde',.8,1,.05)]].map(([q,f])=>[17+q,f]);
 const chop=T=>{const q=[[61.2,62.2],[63.1,64.1]];let a=-.5,e=-.6,ti=.05;for(const [s,h] of q){if(T>s&&T<h){const k=sm((T-s)/(h-s-.16));a=-.5-2.3*k;e=-.6-.5*k;ti=-.12*k;if(T>h-.16){const d=(T-h+.16)/.16;a=-2.8+2.1*d;e=-1.1+.9*d;ti=-.12+.5*d}}else if(T>=h&&T<h+.7){const d=sm((T-h)/.7);a=-.7+.2*d;e=-.2-.4*d;ti=.38-.33*d}}return{w:1,ax:[-.45,a],az:[-.15,.06],el:[-.9,e],tilt:ti,hx:.12,jaw:.05}};
 return{men,get q(){return t-17},set q(x){t=17+x;prev=t;S.hush=0},step(dt){t+=dt;for(const [q,f] of cues)if(prev<=q&&t>q)f();prev=t;gt.userData.step(dt);{const q=t-17,G=P.gunnar,B=P.halli,U=P.ulf,W=(z,y)=>z.g.rotation.y+=wrap(y-z.g.rotation.y)*min(1,dt*2.6),talk=.05+.15*max(0,sin(t*9))*max(0,sin(t*2.1));
    // where they look and what their bodies say
    G.cp=q<43.2?{w:1,ax:[-.2,q>20.6&&q<24?-.4-2.3*sm((q-20.8)/1.6)*(1-sm((q-23.2)/.2)):-.35],az:[-.1,.1],el:[-.4,q>20.6&&q<24?-.9:-.75],tilt:q>40?.12:.04,hx:q>38.6?.35*sm((q-39)/2):q>21?.12:0,jaw:q>13.2&&q<18||q>32&&q<37?talk:.02,soft:1}:q<48.6?chop(t):{w:1,ax:[-.2,-.3],az:[-.1,.1],el:[-.3,-.4],tilt:-.04,hx:.2,jaw:.05};
    if(q>7.6&&q<13)W(G,a0-.9);else if(q>13&&q<25)W(G,a0+.9);else if(q>27.6&&q<43)W(G,a0+PI-.35);else if(q>43)W(G,a0-.35);
    if(q<23.35)B.cp={w:1,ax:[-.3,-.95],az:[-.1,.2],el:[-.4,-1.1],tilt:.02,hx:q>17?-.42*sm((q-17)/1.6):0,jaw:q>7.6&&q<12?talk:.02,soft:1};else B.cp={prone:{u:0}};if(q>7&&q<13.6)W(B,a0+.9);else if(q>14)W(B,a0-1.5);
    if(q>42.9){const [x,z]=at(R-1.75,-3.55),p=G.g.position,d=hypot(x-p.x,z-p.z)||1,k=min(1,dt*2.4/d);p.x+=(x-p.x)*k;p.z+=(z-p.z)*k}
    {const far=q<45?R-7.6:R-1.1,o0=q<47.5?.5:-.2;let p=U.g.position,rr=(p.x-C[0])*ux+(p.z-C[1])*uz,oo=(p.x-C[0])*uz-(p.z-C[1])*ux;const dr=far-rr,dq=o0-oo,d=hypot(dr,dq),v_=min(d,(q>47?3.4:.9)*dt);if(d>.05){rr+=dr/d*v_;oo+=dq/d*v_;const [x,z]=at(rr,oo);U.g.position.set(x,H(x,z),z)}W(U,a0);U.cp=q>49.6?{w:1,ax:[-1.2,-1.25],az:[-1.05,1.05],el:[-.25,-.25],tilt:.02,hx:-.12,jaw:.5}:{w:1,ax:[-.2,-.35],az:[-.05,.1],el:[-.5,-.6],tilt:.12,hx:-.05,jaw:q>27.4&&q<31||q>38.6&&q<42?talk:.04,soft:1}}
    // his torch: in his hand, then on the ground
    if(tor){if(q<23.35){palmAt(B,BONE.HAR,v);tor.position.set(v.x,v.y+.2,v.z);tor.rotation.set(.12,0,.08*sin(t*2))}else{const k=min(1,(q-23.35)/.4),[x,z]=at(R-2.9,-.55);tor.position.set(x,H(x,z)+.1+.9*(1-k*k),z);tor.rotation.set(PI/2*k,0,.8*k)}}
    if(q>47.6)for(const z of horde){if(z.r>R+16)z.r=R+6+(z.r-R-16)*.8;const stop=q>52?R-.2+Math.abs(z.o)*.25:R+1.4;if(z.r>stop)z.r-=z.sp*1.3*dt;const n=Math.abs(z.r-R)<2.5?.62:1,[x,o]=at(z.r,z.o*n);z.g.position.set(x,H(x,o),o)}}
   {const [x,z]=at(R-1.6,-4.8);L[0].position.set(x,H(x,z)+2.6,z);L[0].intensity=26+5*sin(t*9);const [a,b]=at(R+3,1.5);L[1].position.set(a,H(a,b)+2.6,b);L[1].color.setHex(0xff5a20);L[1].intensity=(t>64.5?34:6)+6*sin(t*11)}
   for(const z of men){z.g.visible=true;z.g.position.y=H(z.g.position.x,z.g.position.z);foeAnim(z,dt,{});if(z.t){palmAt(z,BONE.HAR,v);z.t.position.set(v.x,v.y+.2,v.z);z.t.rotation.set(.15,0,.1*sin(t*2+z.o))}}
   palmAt(P.gunnar,BONE.HAR,v);const c=P.gunnar.cp,p=(c.ax[1]+c.el[1]);axe.position.copy(v);axe.rotation.set(0,0,0);axe.quaternion.setFromEuler(new THREE.Euler(-(p+1.4)*-1-.2,P.gunnar.g.rotation.y,0,'YXZ'))},
  end(){S.hush=0;for(const z of men){scene.remove(z.g);z.own&&z.own.forEach(m=>m.dispose())}scene.remove(g)}}}
