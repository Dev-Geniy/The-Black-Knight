// ===== the way down after Liv. Nine circles of hell, each a place of its own with its own trade. tale.js hands the story over here (S.hell.in, 200..299) when the king has drowned
// in the quiet pool behind the volcano; S.tale0 is never touched, so the campaign goes on from where he left it.
// Here are the things all circles share: the ground of a circle from three functions, its light, the marks on the stones, and the rule of this place:
// nobody dies here. The armour falls apart, the smoke gathers at the last mark, and whoever struck him down has got some of his strength back.
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid,makeStage} from './act5.js';
import {goal,noGoal} from './goal.js';
import {rock} from './gps.js';
import {rockTex,rockN} from './world.js';
import {bring,groundIs,dressOne} from './foes.js';import {foeAnim} from './limber.js';
import {LADY} from './lady.js';
import {boulder} from './rock.js';
import {makeDemons} from './demons.js';
import {makeFlock} from './hellfly.js';
import {makeHell1} from './hell1.js';
import {makeHellPass} from './hellpass.js';
import {makeHell2} from './hell2.js';
import {makeHell3} from './hell3.js';
import {makeHell4} from './hell4.js';
import {makeHell5} from './hell5.js';
import {makeHell6} from './hell6.js';
import {makeHell7} from './hell7.js';
import {makeHell8} from './hell8.js';
import {makeHell9} from './hell9.js';
import {makeLiv} from './hellliv.js';
import {makeLand} from './hellland.js';
import {TXT} from './helltalk.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,sqrt,random,ceil}=Math;
// all of it lies over the far corner of the sea, high above the water: nothing of the island is near
export const C=[1150,1150],CY=420;
export const seg=(x,z,a,b,c,d,r)=>{const dx=c-a,dz=d-b,t=cl(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));return hypot(x-a-dx*t,z-b-dz*t)-r},
 wob=(x,z)=>.42*sin(x*.61+1.7*sin(z*.33))+.36*sin(z*.72+1.3*sin(x*.41))+.16*sin(x*1.9+z*1.3),
 // a ditch along the foot of the walls: d how far inside the wall, mask over zero where there is none; cut: how deep the floor goes down for it
 moat=(d,mask,at=1.5,hw=.75)=>Math.max(Math.abs(d+at)-hw,mask),cut=(s,dp=.5)=>-dp*(1-sm((s+.1)/.7)),
 // two shapes flow into one another
 join=(a,b,k=3)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)},
 arch=d=>sqrt(max(0,1-(1-cl(d))**2));
// ---- rock seen from three sides at once, so no wall is smeared; crack: a second colour that shines out of the clefts and breathes
const TIME={value:0};
export function hellRock(k,{color=0x8d8078,crack=null,amt=1,rough=.88,scale=.4,env=.2,map=rockTex,bump=.7,grey=0,soft=0,flow=null}={}){const m=new THREE.MeshStandardMaterial({color,map,normalMap:rockN,roughness:rough,envMapIntensity:env}),c=new THREE.Color(crack||0);
 m.onBeforeCompile=s=>{s.uniforms.uT=TIME;if(flow)s.uniforms.uFl=flow;s.vertexShader='attribute float lit;varying float vL;varying vec3 vP,vN3;\n'+(flow?'uniform vec3 uFl;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp0=vec4(position,1.);vec3 wn0=normal;\n#ifdef USE_INSTANCING\nwp0=instanceMatrix*wp0;wn0=mat3(instanceMatrix)*wn0;\n#endif\nvL=lit;vP=(modelMatrix*wp0).xyz'+(flow?'+uFl':'')+';vN3=mat3(modelMatrix)*wn0;');
 s.fragmentShader='uniform float uT;varying float vL;varying vec3 vP,vN3;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 tw=pow(abs(normalize(vN3)),vec3(4.));tw/=tw.x+tw.y+tw.z;vec3 tq=vP*${k.toFixed(3)};vec3 tc=texture2D(map,tq.zy).rgb*tw.x+texture2D(map,tq.xz).rgb*tw.y+texture2D(map,tq.xy).rgb*tw.z;${grey?'tc=vec3(dot(tc,vec3(.4,.4,.2)))*1.25;':''}${soft?`tc=mix(vec3(.3),tc,${(1-soft).toFixed(2)});`:''}diffuseColor.rgb*=tc*(.6+.8*texture2D(map,tq.xz*.21+tq.y*.1).g);`)
 .replace('#include <normal_fragment_maps>',`{vec3 a=texture2D(normalMap,tq.zy).xyz*2.-1.,b=texture2D(normalMap,tq.xz).xyz*2.-1.,c=texture2D(normalMap,tq.xy).xyz*2.-1.;vec3 d=vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z;normal=normalize(normal+(viewMatrix*vec4(d*${bump.toFixed(2)},0.)).xyz*faceDirection);}`)
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(3.4,.62,.09)*vL*(.88+.12*sin(uT*1.1+vP.x*.3+vP.z*.27));'+(crack?`{vec3 p=vP*${scale.toFixed(3)};float f=abs(sin(p.x+1.4*sin(p.z*.73+p.y*.55))+sin(p.z*1.13+1.2*sin(p.x*.85)+p.y*1.15)+.22*sin(p.x*4.2+p.z*3.2+p.y*5.2))+(texture2D(map,tq.xz*.9+tq.y*.7).g-.3)*.42,q=smoothstep(.1,.32,texture2D(map,tq.zx*.13+tq.y*.11).g+.12*sin(p.x*.9)*sin(p.z*1.1+p.y)),b=(.55+.45*sin(uT*1.3+p.x*.4+p.z*.3))*q;totalEmissiveRadiance+=vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})*${amt.toFixed(2)}*(smoothstep(.05,.0,f)*b*1.8+smoothstep(.42,.0,f)*.13*b);}`:''))};
 m.customProgramCacheKey=()=>'hell'+[k,crack,amt,scale,bump,grey,soft,flow?1:0].join();return m}

export function makeHell(X,A){const {S,hero,scene,cam,FX,fx}=X,st=makeStage(X,A),h=hero.position,H=(x,z)=>X.ISL.H(x,z),say=(...l)=>X.talk(...l);
 let step=0,cur=null,t=0,sp=null,LL=[],notches=[],marks=[],lanes=[],air=null,dying=null,wait=null,shards=null,mist=null,burnT=0;const v=V();
 const E={X,A,S,hero,h,scene,cam,FX,fx,st,H,say,C,CY,TIME,goal,noGoal,TXT,rand:rnd,anim:foeAnim,get t(){return t},get step(){return step},get dying(){return !!dying},get sp(){return sp},get falls(){return S.hell.falls||0},get LL(){return LL},
  // his place in the measure of the circle
  get u(){return h.x-C[0]},get w(){return h.z-C[1]},
  at:(u,w,y=0)=>V(C[0]+u,H(C[0]+u,C[1]+w)+y,C[1]+w),
  up:()=>S.down<=0&&!dying&&!S.choosing,
  // ---- the ground: rim(u,w) under zero is inside, floor and roof tell the height there; without a roof the place is open
  space(o){sp=o;const [x0,x1]=o.bx,[z0,z1]=o.bz;X.ISL.HO.f=(x,z)=>{const u=x-C[0],w=z-C[1];if(u<x0-30||u>x1+30||w<z0-30||w>z1+30)return undefined;const d=o.rim(u,w);return d<0||!o.roof?CY+o.floor(u,w,min(d,0)):CY+o.floor(u,w,0)+min(1,d)*14};
   groundIs(X.ISL.H);o.lava=(o.lava||[]).map(l=>({bx:o.bx,bz:o.bz,...l}));if(o.pools){const P=o.pools,f=(u,w)=>{let d=99;for(const p of P)d=min(d,hypot(u-p[0],w-p[1])-p[2]*(1+.16*sin(atan2(u-p[0],w-p[1])*3+p[0])+.09*sin(atan2(u-p[0],w-p[1])*5+p[1])));return d};o.lava.push({sdf:f,bx:[min(...P.map(p=>p[0]-p[2]))-2,max(...P.map(p=>p[0]+p[2]))+2],bz:[min(...P.map(p=>p[1]-p[2]))-2,max(...P.map(p=>p[1]+p[2]))+2],y:(u,w)=>(o.skin||o.floor)(u,w,min(0,o.rim(u,w)))+.05,step:.42,pad:.05,flow:[.05,.03],scale:.2,blood:.35,burn:.055,pool:1,gl:1.2,lh:3})}
   // clefts in the ground: [u, w, turn, half the length, half the width]
   for(const [u0,w0,a,L,b] of o.cracks||[]){const c=cos(a),s=sin(a);o.lava.push({sdf:(u,w)=>{const x=u-u0,z=w-w0,k=(x*s+z*c)/L,q=x*c-z*s+.35*sin(k*5+u0)+.12*sin(k*17+w0);return abs(q)-(b||.3)*(1-k*k)*(1+.3*sin(k*23))+(abs(k)>1?9:0)},bx:[u0-abs(s)*L-abs(c)-.6,u0+abs(s)*L+abs(c)+.6],bz:[w0-abs(c)*L-abs(s)-.6,w0+abs(c)*L+abs(s)+.6],step:.26,pad:.03,y:(u,w)=>(o.skin||o.floor)(u,w,min(0,o.rim(u,w)))+.045,flow:[.02,.02],scale:.3,blood:.2,heat:1.15,burn:.04,pool:1,gl:.9,lh:2.5,lum:.8})}
   if(o.mesh!==false)st.put(shell(o));for(const l of o.lava)l.lake=LD.lake(l);X.world(false)},
  // how the fire below lights a place: y is its height
  litAt(u,w,y){let k=0;for(const l of sp.lava||[]){const d=l.sdf(u,w);k+=(l.lum??1)*Math.exp(-max(0,d)/(l.gl||2.6))*Math.exp(-max(0,y-(l.y?l.y(u,w):0))/(l.lh||5))}return min(1.6,k)},
  lit(G,du=0,dw=0,dy=0){const P=G.attributes.position,a=new Float32Array(P.count);for(let i=0;i<P.count;i++)a[i]=E.litAt(P.getX(i)+du,P.getZ(i)+dw,P.getY(i)+dy);G.setAttribute('lit',new THREE.BufferAttribute(a,1));return G},
  get land(){return LD},
  // the walls: nobody goes through them, nor through what stands in cols
  wall(p,r=.5){if(!sp)return false;let hit=false;const u=p.x-C[0],w=p.z-C[1],d=sp.rim(u,w);if(d>-r){const a=sp.rim(u+.1,w)-sp.rim(u-.1,w),b=sp.rim(u,w+.1)-sp.rim(u,w-.1),l=hypot(a,b)||1;p.x-=a/l*(d+r);p.z-=b/l*(d+r);hit=true}for(const c of sp.cols||[]){if(c.off||S.crow&&p===h&&h.y-H(h.x,h.z)>4)continue;const dx=p.x-c[0],dz=p.z-c[1],q=hypot(dx,dz),m=r+c[2];if(q<m&&q>.001){p.x=c[0]+dx/q*m;p.z=c[1]+dz/q*m;hit=c}}
   // walls that stand at an angle: [x, z, half the length, half the width, turn]
   for(const b of sp.boxes||[]){const c=cos(b[4]),s=sin(b[4]),dx=p.x-b[0],dz=p.z-b[1],a=dx*c-dz*s,e=dx*s+dz*c,ma=b[2]+r,me=b[3]+r;if(abs(a)<ma&&abs(e)<me){let na=a,ne=e;if(ma-abs(a)<me-abs(e))na=a<0?-ma:ma;else ne=e<0?-me:me;p.x=b[0]+na*c+ne*s;p.z=b[1]-na*s+ne*c;hit=true}}return hit},
  // a lamp: the two that are nearest to him are lit
  lamp(x,y,z,k,c=0xff7a30,d=20,fl=.1){const l={x,y,z,k,c,d,fl,s:rnd(0,9)};LL.push(l);return l},unlamp(l){LL=LL.filter(q=>q!==l)},
  fire(x,z,k=1,y=H(x,z)){st.fire(x,y,z,k);return E.lamp(x,y+1.5*k,z,64*k,0xff8a3a,28)},
  // the light of the whole place
  air(o){air={hemi:.42,hc:[.55,.45,.5],hg:[.4,.12,.09],fog:[.012,.005,.006],near:8,far:52,sun:0,...o};LD.sky(o.sky||{})},
  get airNow(){return air},
  // ---- what the ground shows before a blow
  disc(x,z,r,T,kind='earth'){let m=marks.find(m=>!m.visible);if(!m){m=X.Z.disc(3,0,0xff5a2a,kind);marks.push(m)}m.as(kind);m.position.set(x,H(x,z),z);m.scale.setScalar(r);m.T=m.t=T;m.r=r;m.material.opacity=1;m.visible=true;return m},
  lane(x,z,a,w,L,T,kind='earth'){let m=lanes.find(m=>!m.visible);if(!m){m=X.Z.lane(3,kind);lanes.push(m)}const ux=sin(a),uz=cos(a);m.lay(x+ux*L/2,z+uz*L/2,ux,uz,w,L).as(kind);m.T=m.t=T;m.material.opacity=1;return m},
  inDisc:(x,z,r,hg=1.6)=>hypot(h.x-x,h.z-z)<r+.3&&h.y-H(h.x,h.z)<hg,
  inLane(m,g=.45,hg=2.2){const l=m.L,x=h.x-l.x,y=h.z-l.z;return abs(x*l.ux+y*l.uz)<l.L/2+g&&abs(x*l.uz-y*l.ux)<l.w/2+g&&h.y-H(h.x,h.z)<hg},
  // a blow reaches the king: k is a part of his whole life, so an early and a late king are hurt alike
  hit(k,x,z,upv=5,push=.24){if(!E.up()||S.dash>0||S.cine||S.inv>0||S.hp<=0)return false;S.hp-=X.maxHp()*k*(E.falls>5?.8:1);X.hurt();S.shake=max(S.shake,.35+k);X.thud(.8,44);if(upv){S.vy=upv;S.air=true;S.airT=0}if(push){S.dash=push;S.dashAll=push;S.dashDir=atan2(h.x-x,h.z-z);S.dashHit=S.dashHit||new Set()}return true},
  vol:(x,z,r=46)=>cl(1.15-hypot(h.x-x,h.z-z)/r),
  dust(x,z,n,r,c=0x5a4a44,s=1){const y=H(x,z);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(0,.4),k=r*rnd(.4,1.1);fx.push({o:X.puff(V(x+sin(a)*k,y+.35,z+cos(a)*k),c,rnd(.6,1.5)*s,.45),t:rnd(.5,1.1),s:2,mat:1,v:V(sin(a)*2.2,rnd(.3,1.4),cos(a)*2.2)})}},
  bits(p,n,c,sp_=5,s=.12,glow){for(let i=0;i<n;i++)fx.push({o:X.puff(V(p.x+rnd(-.5,.5),p.y+rnd(0,.6),p.z+rnd(-.5,.5)),c[i%c.length],rnd(.5,1.4)*s,.95,!!glow),t:rnd(.4,.9),s:.05,mat:1,v:V(rnd(-sp_,sp_)*.6,rnd(.4,1)*sp_,rnd(-sp_,sp_)*.6)})},
  quake(x,z,r,n=12,k=1){const p=V(x,H(x,z),z);S.shake=max(S.shake,cl(1.1-p.distanceTo(h)/44,0,.85)*k);X.thud(k*E.vol(x,z),30);X.sfx('cannon',.42*k*E.vol(x,z),.5,.1);E.dust(x,z,n,r);X.Z.wave(p,r*1.3,0xff7a40,.45);if(r>=3.2)X.Z.crack(p,r*.95,{hot:.5})},
  // ---- marks of Liv: her height on the stone, a word how to live here. The smoke gathers at the last one he has passed
  notch(u,w,ry,o){const p=E.at(u,w),i=notches.length,g=st.put(slab(o));g.position.copy(p);g.rotation.y=ry;const n={x:p.x,z:p.z,ry,o,i,g,on:0,glow:0};notches.push(n);(sp.cols=sp.cols||[]).push([p.x,p.z,.55]);n.l=E.lamp(p.x+sin(ry)*1.2,p.y+1.6,p.z+cos(ry)*1.2,0,0xffb070,9,.06);return n},
  get mark(){return notches[S.hell.mark||0]||notches[0]},
  // the king at the last mark
  toMark(){const n=E.mark;if(!n)return;const x=n.x+sin(n.ry)*2,z=n.z+cos(n.ry)*2;st.stand(x,z,n.o.look??n.ry);S.camYaw=n.o.look??n.ry;S.camPitch=.16},
  // bodies that come over the net, then the scene goes on
  load(names,f){wait={n:0,f};st.black(1,0);Promise.all(names.map(n=>n==='liv'?LADY.ready()?0:new Promise(r=>{const i=setInterval(()=>{if(LADY.ready()||++k_>90){clearInterval(i);r()}},300);let k_=0}):n[0]==='p'&&n[1]==='_'?dressOne(n).catch(()=>{}):bring(n,n==='counter'||n==='grebun'||n==='smolyan'||n==='spark'||n==='stitched'||n==='imp'?1024:2048))).then(()=>{if(wait)wait.n=1}).catch(()=>{if(wait)wait.n=1})},
  go(n){leave();start(n)},
  get demons(){return D},get flock(){return FL},get liv(){return LV},print:null,
  hint(k){S.hell.said=S.hell.said||[];if(S.hell.said.includes(k))return false;S.hell.said.push(k);return true},
  out,
  // two come up where he went down alone: owl.js shows it
  saved(){const H_=S.hell;H_.saved=1;/* her lost blade too is back in her hand */H_.one=H_.sec=H_.left=H_.mark=0;out(0);X.rise()}};
 // ---- a chain of real links from a to b. sag: how deep it hangs, hot: 0..1 how it glows
 E.chain=({link=.3,n=60,thick=1,c=0x4c4642,hot=0xff6a20}={})=>{const g=new THREE.TorusGeometry(link*.42,link*.11*thick,5,9);g.scale(.72,1.32,1);const mt=new THREE.MeshStandardMaterial({color:c,metalness:.75,roughness:.45,emissive:hot,emissiveIntensity:0}),m=new THREE.InstancedMesh(g,mt,n),o=new THREE.Object3D(),p=V(),q=V(),up=V(0,1,0),d=V(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion();m.frustumCulled=false;m.castShadow=true;m.count=0;st.put(own(m));
  return{m,mt,lay(a,b,sag=0,wave=0,floor=0){const L=hypot(b.x-a.x,b.y-a.y,b.z-a.z)+sag*1.6,N=max(1,min(n,ceil(L/link)));for(let i=0;i<N;i++){const at=(k,w)=>{w.lerpVectors(a,b,k);w.y-=sag*4*k*(1-k);if(wave){const s=sin(k*9-t*16)*wave*sin(k*PI);w.y+=s;w.x+=s*.5}if(floor){const y=H(w.x,w.z)+.06;if(w.y<y)w.y=y}return w};at((i+.5)/N,p);at((i+.9)/N,q);d.subVectors(q,p).normalize();Q1.setFromUnitVectors(up,d);Q2.setFromAxisAngle(up,i%2?1.57:0);o.position.copy(p);o.quaternion.copy(Q1).multiply(Q2);o.scale.set(1,L/N/link,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.count=N;m.instanceMatrix.needsUpdate=true},hide(){m.count=0},glow(k){mt.emissiveIntensity=k}}};
 // the nearest place of a line: [x, z, how far it is from the king, where along it]
 E.seg=(a,b,x=h.x,z=h.z)=>{const dx=b.x-a.x,dz=b.z-a.z,k=cl(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)),X_=a.x+dx*k,Z_=a.z+dz*k;return[X_,Z_,hypot(X_-x,Z_-z),k]};
 E.looks=(x,z,w=1.15)=>abs(wrap(atan2(x-h.x,z-h.z)-hero.rotation.y))<w;
 // the moment when his own blow lands, by sword or by fist: E.blow is 1 for one frame, E.blowAt tells when it was
 let bl0=-1;E.blow=0;E.blowAt=-9;const blowStep=()=>{let u=-1,hit=.5;const f=S.bareH&&X.fist&&X.fist();/* the sword strikes by itself too; only his own will counts here */if(S.slash>0&&S.swing&&S.own&&!S.bareH){u=1-S.slash/S.swing.T;hit=S.swing.hit||.45}else if(f&&f.Q){u=f.t/f.Q.T;hit=f.Q.hit||.5}E.blow=u>=hit&&(bl0<hit||u<bl0)?1:0;bl0=u;if(E.blow)E.blowAt=t;/* the blow is in the air: the moment to meet another one */E.swinging=u>.1&&u<.88}; E.swinging=false;
 const LD=makeLand(E);const D=makeDemons(E),FL=makeFlock(E),LV=makeLiv(E),CIR=[makeHell1(E),makeHellPass(E),makeHell2(E),makeHell3(E),makeHell4(E),makeHell5(E),makeHell6(E),makeHell7(E),makeHell8(E),makeHell9(E)],of=n=>CIR.find(c=>n>=c.from&&n<c.to);

 // ---- the shell of a circle: floor and roof from one net of points; those near the wall are drawn onto it, so the foot of the rock is not a saw
 function shell(o){const g=new THREE.Group(),s=o.step||.9,[x0,x1]=o.bx,[z0,z1]=o.bz,nx=ceil((x1-x0)/s)+1,nz=ceil((z1-z0)/s)+1,rim=o.rim,N=nx*nz,px=new Float32Array(N),pz=new Float32Array(N),pd=new Float32Array(N);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=j*nx+i;let x=x0+i*s,z=z0+j*s,d=rim(x,z);if(abs(d)<s*.72)for(let k=0;k<3;k++){const gx=(rim(x+.05,z)-rim(x-.05,z))*10,gz=(rim(x,z+.05)-rim(x,z-.05))*10,l=gx*gx+gz*gz||1;x-=gx*d/l;z-=gz*d/l;d=rim(x,z)}px[n]=x;pz[n]=z;pd[n]=abs(d)<.12?0:d}
  for(const up of o.roof?[0,1]:[0]){const id=new Int32Array(N).fill(-1),P=[],I=[],hx=o.hole&&up?[Float32Array.from(px),Float32Array.from(pz)]:null,hd=hx&&new Float32Array(N),ho=hx&&((x,z)=>max(o.hole(x,z),rim(x,z)+1.7));/* the edge of a break in the vault is drawn smooth like the foot of the walls */if(hx)for(let n=0;n<N;n++){let d=ho(px[n],pz[n]);if(abs(d)<s*.72&&pd[n]<-.5){let x=px[n],z=pz[n];for(let k=0;k<3;k++){const gx=(ho(x+.05,z)-ho(x-.05,z))*10,gz=(ho(x,z+.05)-ho(x,z-.05))*10,l=gx*gx+gz*gz||1;x-=gx*d/l;z-=gz*d/l;d=ho(x,z)}hx[0][n]=x;hx[1][n]=z;d=0}hd[n]=d}const at=n=>{if(id[n]<0){id[n]=P.length/3;const d=min(0,pd[n]);const x=hx?hx[0][n]:px[n],z=hx?hx[1][n]:pz[n];P.push(x,up?o.roof(x,z,d)+(hx?(7*Math.exp(-max(0,hd[n])/1.5)+.7*sin(x*2.3+z)*Math.exp(-max(0,hd[n])))*sm(-d/1.4):0):(o.skin||o.floor)(x,z,d),z)}return id[n]};
   for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;for(const q of[[a,c,b],[b,c,d]])if(q.every(n=>pd[n]<=0)&&q.some(n=>pd[n]<0)&&!(hd&&q.some(n=>hd[n]<-.01))){const e=q.map(at);up?I.push(e[0],e[2],e[1]):I.push(...e)}}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(I);G.computeVertexNormals();if(o.lava&&o.lava.length)E.lit(G);const m=new THREE.Mesh(G,up&&o.mat2||o.mat);m.receiveShadow=true;m.frustumCulled=false;g.add(m)}
  // where the net could not be drawn onto the wall, floor and roof do not meet: a strip closes the slit
  if(o.roof){const E_=new Map(),T=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;for(const q of[[a,c,b],[b,c,d]])if(q.every(n=>pd[n]<=0)&&q.some(n=>pd[n]<0))for(let k=0;k<3;k++){const m=q[k],n=q[(k+1)%3],r=n*N+m;if(E_.has(r))E_.delete(r);else E_.set(m*N+n,1)}}
   const F=n=>(o.skin||o.floor)(px[n],pz[n],min(0,pd[n])),R=n=>o.roof(px[n],pz[n],min(0,pd[n]));for(const e of E_.keys()){const a=Math.floor(e/N),b=e-a*N,fa=F(a)-.03,fb=F(b)-.03,ra=R(a)+.03,rb=R(b)+.03;if(ra-fa<.07&&rb-fb<.07)continue;T.push(px[a],fa,pz[a],px[a],ra,pz[a],px[b],rb,pz[b],px[a],fa,pz[a],px[b],rb,pz[b],px[b],fb,pz[b])}
   if(T.length){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(T,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(T.length/3*2),2));G.computeVertexNormals();const m=new THREE.Mesh(G,o.mat);m.frustumCulled=false;g.add(m)}}
  g.position.set(C[0],CY,C[1]);return own(g)}
 // a standing stone; what is scratched into it is drawn by a child's hand
 let slabG=null;function slab(o){if(!slabG){slabG=boulder(1,41,3);slabG.scale(.72,1.32,.3);slabG.translate(0,1.02,0)}const g=new THREE.Group(),b=solid(slabG,hellRock(.5,{color:0xa49a92}));b.userData.keep=1;g.add(b);
  const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineWidth=5;
  const L=(...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)x[i?'lineTo':'moveTo'](p[i]+rnd(-2,2),p[i+1]+rnd(-2,2));x.stroke()},Y=m=>500-m*225;
  if(o.cm){const y=Y(o.cm/100);L(40,y,150,y);for(let k=0;k<(o.old||0);k++)L(52,y+16+k*14,96,y+16+k*14);x.font='34px Forum,Georgia,serif';x.fillText('Лив',158,y+10)}
  if(o.count)for(let k=0;k<o.count;k++){const a=36+(k%10)*18+(k%10>4?14:0),b=130+(k/10|0)*46;L(a,b,a+2,b+30);if(k%5===4)L(a-76,b+24,a+8,b+6)}
  (o.draw||(()=>{}))(L,x);x.font='33px Forum,Georgia,serif';x.textAlign='center';(o.lines||[]).forEach((q,i)=>x.fillText(q,128,(o.ty||400)-12+i*34));
  const T=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({alphaMap:T,color:0xe8d8c0,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2}),q=new THREE.Mesh(new THREE.PlaneGeometry(1,2.05,8,12),m);
  // the scratches lie on the stone itself
  {const P=q.geometry.attributes.position,ray=new THREE.Raycaster(),bb=new THREE.Mesh(slabG);bb.updateMatrixWorld();for(let i=0;i<P.count;i++){const a=P.getX(i),y=P.getY(i)+1.12;ray.set(V(a,y,3),V(0,0,-1));const r=ray.intersectObject(bb)[0];P.setXYZ(i,a,y,(r?r.point.z:.05)+.012)}q.geometry.computeVertexNormals()}
  q.renderOrder=3;q.userData.own=1;g.add(q);g.userData.m=m;return g}
 function notchStep(dt){for(const n of notches){const d=hypot(h.x-n.x,h.z-n.z),on=n.i===(S.hell.mark||0)&&n.on;n.glow+=((d<9?1:on?.5:.25)-n.glow)*min(1,dt*3);n.g.userData.m.opacity=.35+.6*n.glow;n.l.k=on||d<9?9*n.glow:0;
   if(d<3.4&&!dying&&!n.on){n.on=1;if(n.i>=(S.hell.mark||0)){S.hell.mark=n.i;X.save()}X.sfx('rune',.3,1.1,.1);S.hp=max(S.hp,X.maxHp()*.8);for(let i=0;i<14;i++)fx.push({o:X.puff(V(n.x+rnd(-.5,.5),h.y+rnd(.2,2),n.z+rnd(-.5,.5)),0xffc080,rnd(.05,.12),.9,true),t:rnd(.5,1.2),s:.1,mat:1,v:V(rnd(-.3,.3),rnd(.3,1),rnd(-.3,.3))});if(n.o.say&&E.hint('n'+step+n.i))say(...[].concat(n.o.say))}}}

 // ---- the fall. Plates fly apart, the smoke runs along the ground to the mark, the plates close over it
 function shardsMake(){const g=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,.22,.05),std(0x15161a,{metalness:.8,roughness:.45}),16);g.frustumCulled=false;g.castShadow=true;g.visible=false;scene.add(g);g.p=Array.from({length:16},()=>({p:V(),v:V(),r:V(),w:V()}));return g}
 const M4=new THREE.Object3D();
 function fell(){if(dying)return true;if(!shards)shards=shardsMake();dying={t:0,x:h.x,y:h.y,z:h.z,s:0};S.hell.falls=(S.hell.falls||0)+1;S.hell.row=(S.hell.row||0)+1;S.hp=1;S.slash=0;S.dash=0;S.want=false;X.sfx('cannon',.4,.6,.1);X.sfx('clang',.6,.5,.1);X.thud(1,34);S.shake=.7;st.smoke(h,22,0x0c0a0c,1.1,2);
  shards.visible=true;shards.p.forEach((q,i)=>{const a=i*2.4;q.p.set(h.x+sin(a)*.25,h.y+.3+i/16*1.6,h.z+cos(a)*.25);q.v.set(sin(a)*rnd(1.5,4),rnd(1.5,5),cos(a)*rnd(1.5,4));q.r.set(a,a*2,0);q.w.set(rnd(-8,8),rnd(-8,8),rnd(-8,8))});return true}
 function dieStep(dt){const d=dying;d.t+=dt;S.hp=max(1,S.hp);S.pace=0;S.heavy=.01;S.vy=0;S.air=false;
  if(shards.visible){shards.p.forEach((q,i)=>{q.v.y-=14*dt;q.p.addScaledVector(q.v,dt);const g=H(q.p.x,q.p.z)+.05;if(q.p.y<g){q.p.y=g;q.v.set(q.v.x*.4,-q.v.y*.3,q.v.z*.4);q.w.multiplyScalar(.4)}q.r.addScaledVector(q.w,dt);M4.position.copy(q.p);M4.rotation.set(q.r.x,q.r.y,q.r.z);M4.scale.setScalar(1);M4.updateMatrix();shards.setMatrixAt(i,M4.matrix)});shards.instanceMatrix.needsUpdate=true}
  if(d.t<1.1){h.set(d.x,d.y,d.z);if(random()<dt*40)fx.push({o:X.puff(V(d.x+rnd(-.5,.5),d.y+rnd(.1,.7),d.z+rnd(-.5,.5)),0x0c0a0e,rnd(.4,.9),.7),t:.8,s:1.6,mat:1,v:V(rnd(-1,1),rnd(.2,.8),rnd(-1,1))});if(d.t>.75&&!d.s){d.s=1;st.black(1,.32)}return}
  if(d.s<2){d.s=2;shards.visible=false;D.heal(S.hell.row>=2?.2:.35);FL.calm();E.toMark();LV.again();d.x=h.x;d.y=h.y;d.z=h.z;S.hp=X.maxHp();cur&&cur.fell&&cur.fell();st.black(0,.7);X.sfx('wraith',.35,.6,.1)}
  h.set(d.x,d.y,d.z);const k=(d.t-1.1)/1;if(random()<dt*70*(1-k)){const a=rnd(0,6.28),r=rnd(1.5,3);fx.push({o:X.puff(V(h.x+sin(a)*r,h.y+rnd(.1,.6),h.z+cos(a)*r),0x0c0a0e,rnd(.5,1),.75),t:.5,s:-.6,mat:1,v:V(-sin(a)*r*1.8,rnd(.8,2.2),-cos(a)*r*1.8)})}
  if(k>.75&&d.s<3){d.s=3;X.sfx('clang',.5,.8,.1);X.eyes&&X.eyes.flare&&X.eyes.flare(1)}
  if(k>=1){dying=null;X.save();S.heavy=0;S.hp=X.maxHp();S.inv=max(S.inv||0,0);if(E.hint('twice'))say(TXT.twice);else if(S.hell.row===2||S.hell.row%4===0){const l=D.direct()||cur&&cur.direct&&cur.direct();l&&say(l)}}}

 // ---- who steps into the fire pays for every moment there; the ravens above it pay nothing
 function burns(dt){burnT-=dt;if(!E.up()||S.smoke||S.crow)return;const u=h.x-C[0],w=h.z-C[1];for(const l of sp.lava||[])if(l.burn&&l.sdf(u,w)<-.15&&h.y-CY-(l.y?l.y(u,w):0)<.35){S.hp-=X.maxHp()*l.burn*dt;if(random()<dt*26)fx.push({o:X.puff(V(h.x+rnd(-.35,.35),h.y+rnd(0,.5),h.z+rnd(-.35,.35)),random()<.6?0xff7a20:0x1a0c0a,rnd(.15,.4),.85,random()<.6),t:rnd(.3,.7),s:1,mat:1,v:V(rnd(-.4,.4),rnd(1,2.6),rnd(-.4,.4))});if(burnT<0){burnT=.5;S.hp-=X.maxHp()*.012;X.hurt();X.sfx('flame',.4,1,.1)}return}}

 // ---- the light, before each picture
 function gloom(){if(!air)return;X.world(false);X.sun.intensity=air.sun;if(air.sun){X.sun.color.setRGB(...(air.sc||[1,1,1]));const o=air.sd||[30,60,20];X.sun.position.set(h.x+o[0],h.y+o[1],h.z+o[2]);if(X.sun.target){X.sun.target.position.copy(h);X.sun.target.updateMatrixWorld()}}
  X.hemi.intensity=air.hemi;X.hemi.color.setRGB(...air.hc);X.hemi.groundColor.setRGB(...air.hg);scene.fog.color.setRGB(...air.fog);scene.fog.near=air.near;scene.fog.far=air.far;LD.look(cam,air);
  if(sp&&sp.roof&&!st.film){const q=cam.position,u=q.x-C[0],w=q.z-C[1],d=sp.rim(u,w),r=CY+(d<0?sp.roof(u,w,d):sp.floor(u,w,0)+2)-.35;if(q.y>r){q.y=max(r,h.y+.7);cam.lookAt(h.x,h.y+1.7,h.z);cam.updateMatrixWorld()}}
  hero.visible=dying&&dying.t<2.0&&dying.t>.02?false:S.smoke?false:hero.visible}
 function lights(){const q=h;LL.sort((a,b)=>(b.k>0)-(a.k>0)||hypot(a.x-q.x,a.z-q.z)-a.k*.12-hypot(b.x-q.x,b.z-q.z)+b.k*.12);for(const i of[0,1]){const l=LL[i];if(l&&l.k>0)st.light(i,l.x,l.y,l.z,l.c,l.k*(1+l.fl*sin(t*9+l.s)+l.fl*.5*sin(t*23+l.s)),l.d);else st.light(i,h.x,h.y+3,h.z,0xff8a3a,0)}}

 // ---- in and out
 function start(n){step=n;const H_=S.hell||(S.hell={});if(H_.in!==n){H_.mark=0;H_.row=0}H_.in=n;H_.top=max(H_.top||0,n);t=0;S.human=0;S.heavy=0;S.ev=null;S.hp=X.maxHp();if(H_.clock===undefined)H_.clock=S.clock;X.king&&X.king.sword&&(X.king.sword.visible=true);cur=of(n);if(!cur){out(1);return}cur.start(n);X.save();X.quest()}
 function leave(){wait=null;S.smoke=0;S.windy=0;if(cur&&cur.end)cur.end();LV.clear();D.clear();FL.clear();E.print=null;st.wipe();for(const m of marks)m.visible=false;for(const m of lanes)m.visible=false;LD.wipe();LL=[];notches=[];sp=null;dying=null;S.heavy=0;if(shards)shards.visible=false;X.ISL.HO.f=null;groundIs(X.ISL.Hq);noGoal()}
 // back to the island, to the pool he came from
 function out(soon){const H_=S.hell;leave();H_.in=0;X.fade();clear();const x=H_.x??-300,z=H_.z??1010;h.set(x,H(x,z)+.02,z);S.clock=H_.clock??S.clock;S.down=0;S.air=false;S.vy=0;S.hp=X.maxHp();if(soon){st.black(0,1);X.banner(TXT.soon)}left=1;A.quit()}
 function clear(){leave();step=0;cur=null;air=null;st.gone();LD.gone();if(shards){scene.remove(shards);shards.geometry.dispose();shards.material.dispose();shards=null}for(const m of[...marks,...lanes])scene.remove(m);marks=[];lanes=[];X.world(true);scene.fog&&(scene.fog.near=60)}
 function tick(dt){t+=dt;TIME.value+=dt;S.human=0;S.regT=1;S.clock=S.hell.clock??S.clock;if(wait){S.heavy=.01;S.hp=X.maxHp();if(wait.n&&t>.3){const f=wait.f;wait=null;S.heavy=0;f();st.black(0,1.2);X.save()}return}
  st.tick(dt);if(!cur)return;for(const m of[...marks,...lanes])if(m.visible&&m.T){m.t-=dt;if(m.t<-.05)m.visible=false}
  if(dying)dieStep(dt);else if(sp){E.wall(h,.55);if(!cur||!cur.sky)rock((x,z)=>sp&&sp.rim(x-C[0],z-C[1])<-.8&&!(sp.cols||[]).some(c=>hypot(x-c[0],z-c[1])<c[2]+.55))}
  if(!dying&&sp)burns(dt);LD.step(dt);blowStep();notchStep(dt);FL.tick(dt);D.tick(dt);if(cur)cur.tick(dt);LV.tick(dt);lights()}
 function draw(dt){gloom();if(cur&&cur.draw&&!wait)cur.draw(dt);st.draw(dt)}
 function near(){if(!cur||wait||dying||S.choosing)return null;const L=[];cur.near((x,z,r,tx,go)=>{const d=hypot(h.x-x,h.z-z);if(d<r)L.push([d,{x,z,r,t:tx,go}])});L.sort((a,b)=>a[0]-b[0]);return L.length?L[0][1]:null}
 let left=0;return{E,strike(){if(E.up()&&cur&&cur.strike)cur.strike()},hop(){if(E.up()&&cur&&cur.hop)cur.hop()},over(){const l=left;left=0;return !!l},start(n){start(n)},tick,draw,near,fell,/* where the flock may fly, where it may not come down, and how high it goes */get sky(){return !!(cur&&cur.sky&&!wait&&!dying)},hot(x,z){const u=x-C[0],w=z-C[1];return !sp||sp.rim(u,w)>-.8||(sp.cols||[]).some(c=>!c.off&&hypot(x-c[0],z-c[1])<c[2]+.6)||!!(cur&&cur.hot&&cur.hot(u,w))||(sp.lava||[]).some(l=>l.burn&&l.sdf(u,w)<.5)},get top(){return CY+(cur&&cur.top||6)},rise:()=>false,clear,q:()=>cur&&cur.q&&cur.q()||'<b>Ад</b><span></span>',at:()=>cur&&cur.at?cur.at():null,pick:k=>cur&&cur.pick&&cur.pick(k),skip(){},cut(){st.cut()},get step(){return step},get film(){return !!st.film},get bare(){return false},get hard(){return !!dying||!!wait||!!(cur&&cur.hard)},get cur(){return cur}}}
