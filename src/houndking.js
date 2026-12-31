// ===== the black hound of the king, alive: a body sculpted in foes/hound.py (models/hound.bin and three pictures), hair in thin shells over it, and what moves him.
// His bones lie flat side by side (none is the child of another): every step the place and the turn of each is worked out from the hips on, and the legs are bent
// so that a paw that stands stays where it stands. He looks along +z. Who he is and what he wants is at the end (mind)
import * as THREE from 'three';import {foley,warm} from './foley.js';
const PI=Math.PI,{sin,cos,abs,min,max,hypot,sqrt,exp,atan2,floor,random}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,turn=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
const TIP=V(0,-.06,-.065),XX=V(1,0,0),YY=V(0,1,0),ZZ=V(0,0,1);
let plain=false;export const houndPlain=f=>{plain=f;};const SH=12;
let had=null;const pic=(n,srgb)=>new THREE.TextureLoader().loadAsync(new URL('models/'+n+'?v=2',document.baseURI).href).then(t=>{t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t});
export const fetchHound=()=>had=had||Promise.all([fetch(new URL('models/hound.bin',document.baseURI)).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}),pic('hound_c.webp',1),pic('hound_n.webp'),pic('hound_m.webp')]).then(([b,c,n,m])=>{const l=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)));let o=4+l;const B={};for(const [k,t,s]of h.bufs){const T={uint16:Uint16Array,int8:Int8Array,uint8:Uint8Array}[t];B[k]=new T(b,o,s);o+=s*T.BYTES_PER_ELEMENT;o=(o+3)&~3}return{h,B,c,n,m}}).catch(()=>{had=null;return null});
// ---- hair: a small sheet of strands, each with its own height
const strands=()=>{const n=128,d=new Uint8Array(n*n*4);for(let i=0;i<n*n*4;i+=4){d[i]=60+random()*195;d[i+1]=random()*255;d[i+3]=255}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
function skins(d){const U={br:{value:0},st:{value:null},sn:{value:SH}},o={map:d.c,normalMap:d.n,roughnessMap:d.m,aoMap:d.m,metalness:0,roughness:1};
  const breath=`vec3 bq=(position-vec3(0.,.60,.03))/vec3(.30,.22,.26);transformed+=objectNormal*br*exp(-dot(bq,bq))*smoothstep(.02,.07,abs(position.x)+max(0.,.5-position.y));`;
  // the light that catches in the ends of the hair, seen against the edge of the body
  const rim=`{float fz=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*pow(fz,2.5)*1.4;}\n#include <opaque_fragment>`;
  const body=new THREE.MeshStandardMaterial(o);body.envMapIntensity=.35;body.onBeforeCompile=s=>{s.uniforms.br=U.br;s.vertexShader='uniform float br;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+breath);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',rim)};body.customProgramCacheKey=()=>'hound';
  const fur=new THREE.MeshStandardMaterial(o);fur.envMapIntensity=.35;fur.onBeforeCompile=s=>{U.st.value=U.st.value||strands();s.uniforms.br=U.br;s.uniforms.st=U.st;s.uniforms.sn=U.sn;s.uniforms.lm={value:d.m};
    s.vertexShader='uniform float br,sn;uniform sampler2D lm;attribute float shell;attribute vec3 comb;varying float vS;varying float vL;varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+breath+`float sl=shell/sn;vS=sl;vF=uv*vec2(17.);vL=texture2D(lm,uv).b;transformed+=(normalize(objectNormal)*sl*.62+comb*sl*sl*1.15)*vL*.0100;`);
    s.fragmentShader='uniform sampler2D st;varying float vS;varying float vL;varying vec2 vF;\n'+s.fragmentShader.replace('#include <map_fragment>',`if(vL<.04)discard;vec4 fs=texture2D(st,vF);if(fs.r*(1.-.0)<vS*.93+.05)discard;\n#include <map_fragment>\ndiffuseColor.rgb*=mix(.62,1.5,vS)*mix(.75,1.25,fs.g);`).replace('#include <opaque_fragment>',rim)};fur.customProgramCacheKey=()=>'houndfur';
  return{body,fur,U}}
// ---------------- how he holds himself. Turns are from the drawn pose, nose down is plus: hips, loin, back, chest, neck, neck, head. f: a fore paw, h: a hind paw (aside, ahead, turn of the pastern, height)
const POSE={
  stand:{hy:.70,hz:-.33,a:[0,0,0,0,.04,.02,0],roll:0,f:[.10,.24,0,.062],h:[.10,-.40,0,.060],sc:0,gt:1,curl:0},
  sit:{hy:.262,hz:-.27,a:[-.98,-.86,-.74,-.60,-.42,-.12,0],roll:0,f:[.095,.175,-.06,.062],h:[.150,-.045,-1.38,.040],sc:.12,gt:0,curl:0},
  lie:{hy:.172,hz:-.33,a:[-.20,-.20,-.16,-.04,.02,.02,0],roll:.10,f:[.115,.50,-1.36,.032],h:[.185,-.125,-1.40,.032],sc:.10,gt:0,curl:.10},
  sleep:{hy:.158,hz:-.33,a:[-.18,-.14,-.02,.12,1.12,1.42,.10],roll:.30,f:[.095,.52,-1.36,.030],h:[.200,-.11,-1.42,.030],sc:.12,gt:0,curl:.16},
  bow:{hy:.715,hz:-.40,a:[.30,.44,.55,.46,.02,-.18,-.12],roll:0,f:[.125,.46,-1.05,.045],h:[.11,-.42,-.06,.060],sc:.45,gt:0,curl:0}};
const LEG=[['L',1,0],['R',-1,0],['L',1,1],['R',-1,1]];// fore left, fore right, hind left, hind right
// one living hound. gold: the metal of his collar
export function beast(d,gold){const {h,B}=d,I={},b=h.bones.map(([n,p,x,y,z],i)=>(I[n]=i,V(x,y,z))),par=h.bones.map(q=>q[1]),off=b.map((q,i)=>par[i]<0?q.clone():q.clone().sub(b[par[i]])),N=b.length,g=new THREE.Group(),gp=b.map(q=>q.clone()),gq=b.map(Q);
  // ---- the body
  const S=skins(d),geo=new THREE.BufferGeometry(),span=h.hi.map((q,i)=>q-h.lo[i]),P=new Float32Array(h.n*3);for(let i=0;i<h.n;i++)for(let k=0;k<3;k++)P[i*3+k]=h.lo[k]+B.p[i*4+k]/65535*span[k];
  geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(B.n,4,true));geo.setAttribute('uv',new THREE.BufferAttribute(B.u,2,true));geo.setAttribute('skinIndex',new THREE.BufferAttribute(B.i,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(B.w,4,true));geo.setIndex(new THREE.BufferAttribute(B.t,1));
  const bones=b.map(q=>{const o=new THREE.Bone();o.position.copy(q);g.add(o);return o}),sk=new THREE.Skeleton(bones,b.map(q=>new THREE.Matrix4().makeTranslation(-q.x,-q.y,-q.z)));
  const mk=(G,m)=>{const o=new THREE.SkinnedMesh(G,m);o.bind(sk,new THREE.Matrix4());o.frustumCulled=false;g.add(o);return o},body=mk(geo,S.body);body.castShadow=body.receiveShadow=true;
  // the hair: the same skin, twelve times, only where hair grows
  const G2=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)G2.setAttribute(k,geo.attributes[k]);G2.setAttribute('comb',new THREE.BufferAttribute(B.c,4,true));const nf=h.parts.slice(0,2).reduce((q,p)=>q+p[1],0),ears=h.parts.slice(3,5).reduce((q,p)=>q+p[1],0),e0=h.parts.slice(0,3).reduce((q,p)=>q+p[1],0),ix=new Uint16Array(nf+ears);ix.set(B.t.subarray(0,nf));ix.set(B.t.subarray(e0,e0+ears),nf);G2.setIndex(new THREE.BufferAttribute(ix,1));
  G2.setAttribute('shell',new THREE.InstancedBufferAttribute(Float32Array.from({length:SH},(_,i)=>i+1),1));G2.instanceCount=plain?0:SH;const fur=mk(G2,S.fur);fur.castShadow=false;fur.receiveShadow=true;
  // the farther the eye, the fewer shells: across the room the painted hair is enough
  fur.onBeforeRender=(_,__,c)=>{const q=plain?0:hypot(c.position.x-g.matrixWorld.elements[12],c.position.z-g.matrixWorld.elements[14]),n=plain||q>5.2?0:q>3.6?4:q>2.4?8:SH;G2.instanceCount=n;S.U.sn.value=max(1,n)};
  // ---- eyes of amber with lids over them
  const hang=(n,o,p)=>{o.position.set(p[0]-b[I[n]].x,p[1]-b[I[n]].y,p[2]-b[I[n]].z);bones[I[n]].add(o);return o},eyes=[],lids=[];
  {const e=new THREE.SphereGeometry(.0160,28,22);e.rotateX(PI/2);const p=e.attributes.position,c=new Float32Array(p.count*3),K=new THREE.Color();for(let i=0;i<p.count;i++){const a=Math.acos(cl(p.getZ(i)/.0160,-1,1))*180/PI;K.set(a<22?0x040303:a<30?0x8a4e16:a<43?0x552a0a:a<50?0x140a06:0x2a201c);c.set([K.r,K.g,K.b],i*3)}e.setAttribute('color',new THREE.BufferAttribute(c,3));
   const em=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:0,envMapIntensity:1.4,emissive:0x6a2c06,emissiveIntensity:.10}),lm=new THREE.MeshStandardMaterial({color:0x1c1516,roughness:.55,envMapIntensity:.3,side:THREE.DoubleSide}),lg=new THREE.SphereGeometry(.0172,20,10,0,2*PI,0,PI*.5);
   for(const q of h.eyes){const s=q[0]>0?1:-1,o=hang('head',new THREE.Group(),q);o.rotation.y=s*.62;const y=new THREE.Mesh(e,em);o.add(y);eyes.push(y);const l=new THREE.Mesh(lg,lm);o.add(l);lids.push(l)}}
  // ---- whiskers: stiff hairs in rows on the lips, a few over the eyes and under the chin
  {const p=[],ii=[],W=(a,d,l,r=.00055)=>{const u=V(...d).normalize(),s=V(0,0,0).crossVectors(u,YY).normalize(),w=V(0,0,0).crossVectors(s,u),n0=p.length/3;for(let k=0;k<5;k++){const t=k/4,o=V(...a).addScaledVector(u,l*t);o.y-=l*.22*t*t;o.z-=l*.18*t*t;for(let e=0;e<3;e++){const f=e*2.094,q=r*(1.02-t);const v=o.clone().addScaledVector(s,cos(f)*q).addScaledVector(w,sin(f)*q);p.push(v.x-b[I.head].x,v.y-b[I.head].y,v.z-b[I.head].z)}if(k)for(let e=0;e<3;e++){const i=n0+k*3+e,j=n0+k*3+(e+1)%3;ii.push(i-3,j-3,i,i,j-3,j)}}};
   const hit=(x,y,z)=>{let k=-1,m=1e9;for(let i=0;i<h.n;i++){const q=(P[i*3]-x)**2+(P[i*3+1]-y)**2+(P[i*3+2]-z)**2;if(q<m){m=q;k=i}}return[P[k*3],P[k*3+1],P[k*3+2]]};
   const e=h.eyes[0],mz=h.hi[2];for(const s of[-1,1]){for(let r=0;r<3;r++)for(let i=0;i<4;i++)W(hit(s*.06,e[1]-.050-r*.013,mz-.040-i*.017),[s*(1.0+.1*i),-.10-.12*r,.42-.20*i],.034+.008*i-.003*r);for(let i=0;i<3;i++)W(hit(s*(.030+i*.009),e[1]+.026,e[2]+.004),[s*(.35+.25*i),.75,.55],.024)}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ii);G.computeVertexNormals();const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:0x2a2422,roughness:.35}));m.castShadow=false;bones[I.head].add(m)}
  // ---- the collar: it follows the neck as it was sculpted
  const tag=new THREE.Group();{const n0=b[I.nk1],ax=V(0,.79,.61),c=V(0,.806,.322),fw=V(0,-.61,.79),W=48,rr=new Float32Array(W),v=V(0,0,0);for(let i=0;i<h.n;i++){v.set(P[i*3],P[i*3+1],P[i*3+2]).sub(c);if(abs(v.dot(ax))>.016||v.lengthSq()>.03)continue;const x=v.x,z=v.dot(fw),a=atan2(x,z),k=((Math.round(a/(2*PI)*W)%W)+W)%W;rr[k]=max(rr[k],hypot(x,z))}
   for(let i=0;i<W;i++)if(!rr[i])rr[i]=rr[(i+W-1)%W]||.09;const r=k=>{let q=0;for(let j=-2;j<3;j++)q+=rr[(k+j+W)%W];return q/5+.006},at=(k,u,o)=>{const a=k/W*2*PI,R=r(k%W)+o;return c.clone().addScaledVector(XX,sin(a)*R).addScaledVector(fw,cos(a)*R).addScaledVector(ax,u).sub(n0)};
   const pr=[[-.019,-.004],[-.022,.003],[-.017,.007],[-.013,.0045],[.013,.0045],[.017,.007],[.022,.003],[.019,-.004]],p=[],ii=[];for(let k=0;k<=W;k++)for(const [u,o]of pr){const q=at(k%W,u,o);p.push(q.x,q.y,q.z)}const M=pr.length;for(let k=0;k<W;k++)for(let j=0;j<M-1;j++){const a=k*M+j;ii.push(a,a+M,a+1,a+1,a+M,a+M+1)}
   const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));cg.setIndex(ii);cg.computeVertexNormals();const gm=gold.clone();gm.vertexColors=false;gm.color.set(0xe8a838);gm.side=THREE.DoubleSide;gm.map=null;const add=(G,o=bones[I.nk1])=>{const m=new THREE.Mesh(G,gm);m.castShadow=true;o.add(m);return m};add(cg);
   for(let i=0;i<14;i++){const k=(i+.5)/14*W|0;if(k<3||k>W-4)continue;const s=add(new THREE.ConeGeometry(.0085,.030,8)),q=at(k,0,.017);s.position.copy(q);s.quaternion.setFromUnitVectors(YY,at(k,0,1).sub(at(k,0,0)).normalize())}
   tag.position.copy(at(0,-.006,.010));bones[I.nk1].add(tag);const ring=add(new THREE.TorusGeometry(.011,.0026,8,20),tag);ring.position.y=-.008;const co=add(new THREE.CylinderGeometry(.024,.024,.005,28),tag);co.rotation.x=PI/2;co.position.y=-.040;const st=add(new THREE.OctahedronGeometry(.010),tag);st.position.set(0,-.040,.003);st.material=new THREE.MeshStandardMaterial({color:0xb01020,roughness:.08,emissive:0x500408,emissiveIntensity:.5});st.scale.z=.5}
  // ---------------- the working out of a pose
  const q1=Q(),q2=Q(),v1=V(0,0,0),v2=V(0,0,0),v3=V(0,0,0),m4=new THREE.Matrix4(),E=new THREE.Euler(0,0,0,'YXZ'),
    from=(q,p,y,r)=>q.setFromEuler(E.set(p,y,r)),place=i=>gp[i].copy(off[i]).applyQuaternion(gq[par[i]]).add(gp[par[i]]);
  // the turn that carries a bone from its drawn line to the line a->t; side: which way its left looks
  const fr=(q,y,side)=>{const Y=v1.copy(y).normalize(),X=v2.copy(side).addScaledVector(Y,-side.dot(Y)).normalize(),Z=v3.crossVectors(X,Y);return q.setFromRotationMatrix(m4.makeBasis(X,Y,Z))},rest={};
  const aim=(i,j,a,t,side)=>{const k=i*64+j;if(!rest[k])rest[k]=fr(Q(),b[j].clone().sub(b[i]),XX).invert();fr(gq[i],AT_.copy(t).sub(a),side).multiply(rest[k])},AT_=V(0,0,0);
  const L=LEG.map(([n,s,hd])=>{const c=hd?['fe','ti','mt','bt']:['hu','ra','mc','ft'],i=c.map(q=>I[q+n]);return{s,hd,i,sc:hd?-1:I['sc'+n],l1:b[i[0]].distanceTo(b[i[1]]),l2:b[i[1]].distanceTo(b[i[2]]),mv:b[i[3]].clone().sub(b[i[2]]),
    ph:0,sw:0,gy:0,p:V(0,0,0),from:V(0,0,0),y:0,mp:0,tp:0,foot:V(0,0,0),w:1}});
  const T=[];for(let i=0;i<6;i++)T.push({i:I['tl'+i],y:0,vy:0,p:0,vp:0});const ear=['L','R'].map((n,k)=>({a:I['ear'+n],b:I['er2'+n],s:k?-1:1,f:0,vf:0,p:0,vp:0,f2:0,v2:0}));
  // ---- what he is told: where he is, how fast, which pose, where he looks, his mood
  const A={x:0,z:0,ry:0,v:0,w:0,pose:'stand',look:null,wag:0,carry:.25,perk:0,pant:0,shut:0,yawn:0,shake:0,sniff:0,slow:1,dream:0,/* the height of the floor and how it rises before him; a bark, a growl, a whine */y:0,slope:0,bk:0,snarl:0,whine:0};
  const M_={sniff:0,yawn:0,perk:0,pant:0};// moods come and go softly
  const cur=JSON.parse(JSON.stringify(POSE.stand)),vel=JSON.parse(JSON.stringify(POSE.stand));const zero=o=>{for(const k in o)if(typeof o[k]==='object')zero(o[k]);else o[k]=0};zero(vel);
  // each number of the pose goes to its goal like a weight on a spring
  const go=(c,v,t,dt,w)=>{for(const k in t){if(typeof t[k]==='object'){go(c[k],v[k],t[k],dt,w);continue}const a=w*w*(t[k]-c[k])-2*w*v[k];v[k]+=a*dt;c[k]+=v[k]*dt}};
  const spr=(o,a,va,t,dt,w,z=1)=>{o[va]+=(w*w*(t-o[a])-2*z*w*o[va])*dt;o[a]+=o[va]*dt},Y={ph:0,sx:0,vx:0,by:0,vb:0,hy:0,vh:0,hp:0,vp:0,ly:0,vl:0,lp:0,vq:0,lr:0,vr:0,wt:0,br:0,blink:2,bl:0,cv:0,vc:0,ln:0,vn:0,tg:0,vt:0,jaw:0,vj:0,ay:0,lastw:0,lv:0,ac:0,va:0,t:0};
  const toW=(x,z)=>[A.x+cos(A.ry)*x+sin(A.ry)*z,A.z-sin(A.ry)*x+cos(A.ry)*z],off4=(i,tr,ga)=>i===2?0:i===3?mix(.5,.16,ga):i===0?mix(mix(.25,.5,tr),.52,ga):mix(mix(.75,1,tr),.68,ga);
  const setFeet=()=>{const c=POSE[A.pose];for(const l of L){const q=l.hd?c.h:c.f,[x,z]=toW(l.s*q[0],q[1]);l.p.set(x,0,z);l.gy=A.fy?A.fy(x,z):0;l.sw=0;l.y=0}};
  // set him down at once, already in the pose
  const put=(x,z,ry,pose)=>{A.x=x;A.z=z;A.ry=ry;A.v=A.w=0;A.pose=pose;Object.assign(cur,JSON.parse(JSON.stringify(POSE[pose])));zero(vel);setFeet()};
  function step(dt){Y.t+=dt;{const k=1-exp(-dt*5.5);for(const q of['sniff','yawn','perk','pant'])M_[q]=mix(M_[q],A[q],k)}const t=Y.t,c=cur,SL=A.slope,TI=Math.atan(SL)*.85;if(A.bk>0)A.bk=max(0,A.bk-dt/.30);A.snarl=max(0,A.snarl-dt);A.whine=max(0,A.whine-dt);const BK=sin(PI*A.bk**1.6),SN=sm(0,.25,A.snarl);
    const w=A.pose==='stand'?5.2:A.pose==='bow'?4.2:3.6;go(c,vel,POSE[A.pose],dt,w*A.slow);const gt=cl(c.gt),v=A.v,tr=sm(1.5,2.2,v),ga=sm(3.1,4.2,v),mv=sm(.03,.35,abs(v)+abs(A.w)*.25);
    // ---- the paws. ph runs round once in a stride; a paw stands for a share of it (duty) and swings for the rest
    const duty=mix(mix(.66,.50,tr),.36,ga),rate=max(mix(mix(.66+.44*v,1.80+.24*(v-2.2),tr),2.25+.16*(v-4),ga),abs(A.w)*.80,.95),Ts=(1-duty)/rate;let need=mv>.05;
    if(!need&&gt>.9)for(const l of L){const q=l.hd?POSE.stand.h:POSE.stand.f,[x,z]=toW(l.s*q[0],q[1]);if(l.sw||hypot(l.p.x-x,l.p.z-z)>.055)need=true}
    if(need&&gt>.3)Y.ph=(Y.ph+rate*dt)%1;let sup=0,sx=0;
    L.forEach((l,i)=>{const q=l.hd?c.h:c.f,e=(Y.ph+off4(i,tr,ga))%1,st=e<duty;
      if(gt<.55){const [x,z]=toW(l.s*q[0],q[1]);const k=1-exp(-dt*9);l.p.x+=(x-l.p.x)*k;l.p.z+=(z-l.p.z)*k;l.gy+=((A.fy?A.fy(l.p.x,l.p.z):0)-l.gy)*k;l.sw=0;l.y=l.mp=l.tp=0;l.w=1}
      else{const [hx,hz]=[l.s*mix(q[0],q[0]*.72,tr),q[1]];
        if(need&&!st){const u=(e-duty)/(1-duty);if(!l.sw){l.sw=1;l.from.copy(l.p);l.from.y=l.gy}// it lands ahead of its place by half of what the body goes while it stands
          const lead=(1-u)*Ts+duty/rate*.5,r2=A.ry+A.w*lead,cx=A.x+sin(A.ry+A.w*lead*.5)*v*lead,cz=A.z+cos(A.ry+A.w*lead*.5)*v*lead,x=cx+cos(r2)*hx+sin(r2)*hz,z=cz-sin(r2)*hx+cos(r2)*hz,k=u*u*(3-2*u),lift=mix(mix(.062,.105,tr),.13,ga)*sm(0,.4,hypot(x-l.from.x,z-l.from.z)*3+mv*.3);
          l.p.x=mix(l.from.x,x,k);l.p.z=mix(l.from.z,z,k);{const e=A.fy?A.fy(x,z):0,o=e-l.from.y;/* up a step the paw rises first, down it falls last */l.gy=mix(l.from.y,e,o>0?sm(0,.55,u):sm(.4,1,u))}l.y=lift*sin(PI*u**.85);const f=sin(PI*min(1,u*1.12)**.8);l.mp=(l.hd?mix(.42,-.16,u)+.62*f:mix(.40,-.10,u)+(1.15+.25*tr)*f)*cl(lift*14);l.tp=(mix(.75,-.22,sm(.35,1,u))+.35*f)*cl(lift*14)}
        else{if(l.sw){l.sw=0}l.y=0;const u=need?cl(e/duty):.35,o=sm(.55,1,u)*mv;l.mp=need?mix(l.hd?-.14:-.10,l.hd?.42:.40,u*u)*mv:l.mp*exp(-dt*8);l.tp=need?.62*o*o:l.tp*exp(-dt*8);l.y=.050*sin(cl(l.tp,0,1))}
        l.w=st||!need?1:0}
      const fx=l.p.x-A.x,fz=l.p.z-A.z,cs=cos(A.ry),sn=sin(A.ry);{const z=sn*fx+cs*fz;l.foot.set(cs*fx-sn*fz,q[3]+l.y+l.gy-A.y,z)};sup+=l.w;sx+=l.w*l.foot.x});
    // ---- the weight goes over the paws that stand; the body rises and falls twice in a stride
    spr(Y,'sx','vx',(sup?sx/sup:0)*.42*gt*mix(1,.35,tr),dt,9,.8);const w2=4*PI*Y.ph,bob=(mix(.010*cos(w2+1.2),.021*cos(w2+PI*.9),tr)*(1-ga)+ga*.045*sin(2*PI*Y.ph+2.2))*mv*gt;const acc=(v-Y.lv)/max(dt,1e-4);Y.lv=v;spr(Y,'ac','va',cl(acc,-5,5),dt,7);
    const br=A.pose==='sleep'?.95+.12*sin(t*.2):mix(1.7,3,sm(0,3,v)),bs=sin(Y.br+=br*dt*(1+M_.pant*2.2)*1.6);S.U.br.value=(A.pose==='sleep'?.0085:.0055)*bs+M_.pant*.003;
    const lead=cl(A.w,-2.5,2.5);spr(Y,'cv','vc',lead,dt,6);/* he leans into a quick turn */spr(Y,'ln','vn',cl(-A.w*v*.055,-.16,.16)*gt,dt,7);const idle=(1-mv)*gt,wh=idle*.013*sin(t*.47)+idle*.006*sin(t*1.13+1),tw=A.wag*.055*sin(Y.wt+.7)*gt*(1-mv*.6);const yh=.060*sin(2*PI*Y.ph+.6)*mv*gt*(1-ga),fl=ga*.20*sin(2*PI*Y.ph+1.1),rl=.030*sin(2*PI*Y.ph-.4)*mv*gt*(1-ga*.7),sk=A.shake>0?sin(t*38)*A.shake:0;
    const pc=[0,1,2,3].map(i=>c.a[i]+[-.02,0,.01,.02][i]*Y.ac*.5*gt),cy=Y.cv*mix(.150,.095,sm(1,3,v))*gt+c.curl;
    gp[0].set(Y.sx*1.1+wh,c.hy+bob-.016*mv*gt-.03*ga+SL*c.hz-abs(SL)*.03,c.hz);from(gq[0],pc[0]+fl-TI-.03*BK,-cy*1.4+yh+tw,c.roll+rl+sk*.10+Y.ln+wh*1.6);const pt=[pc[1]+fl*.4-TI,pc[2]-TI-.05*BK+M_.sniff*.14*gt-fl*.5,pc[3]-TI-.07*BK+M_.sniff*.24*gt-fl*.9+.020*cos(w2+2.6)*mv*gt],yw=[-cy*.5+yh*.3+tw*.4,cy*.5-yh*.5,cy*1.4-yh*1.05],ro=[c.roll*.75+rl*.4+sk*.16+Y.ln,c.roll*.40-rl*.3+sk*.22+Y.ln*.9,c.roll*.12-rl*.8+sk*.28+Y.ln*.7];
    ['sp1','sp2','chest'].forEach((n,k)=>{const i=I[n];place(i);from(gq[i],pt[k],yw[k],ro[k])});
    // when the belly breathes against the floor the back goes up a little
    if(gt<.5)gp[I.chest].y+=.0025*bs;
    // ---- where he looks: the neck gives a part, the head the rest; it comes late and settles
    let ly=0,lp=0;const hb=gp[I.head];if(A.look){const fx=A.look.x-A.x,fz=A.look.z-A.z,lx=cos(A.ry)*fx-sin(A.ry)*fz,lz=sin(A.ry)*fx+cos(A.ry)*fz-.5;ly=atan2(lx,lz);if(abs(ly)>2.3)ly=0;ly=cl(ly,-1.35,1.35);lp=cl(-atan2(A.look.y-hb.y,max(.4,hypot(lx,lz))),-.42,.6)}/* the head goes into a turn first, the body after it */ly+=cl((A.aim||0)*.55+Y.cv*.14,-.8,.8)*gt*(A.look?.35:1);
    const hw=A.pose==='sleep'?3:6.5;spr(Y,'ly','vl',ly,dt,hw,.9);spr(Y,'lp','vq',lp,dt,hw,.9);spr(Y,'lr','vr',A.tilt||0,dt,7,.7);const nod=(mix(.050*sin(w2+.4),.014*sin(w2),tr)*(1-ga)+ga*.10*sin(2*PI*Y.ph+.2))*mv*gt,low=.20*mv*gt*(1-tr*.5)+M_.sniff*1.30,sn_=M_.sniff*.05*sin(t*17);
    const na=[c.a[4]-TI*.5-.20*BK+.16*SN+low+nod+Y.lp*.35-.10*M_.perk,c.a[5]-TI*.2-.16*BK+.10*SN+low*1.20+nod*1.3+Y.lp*.55-.12*M_.perk],ha=c.a[6]-.12*BK-.08*sm(0,.3,A.whine)+Y.lp+nod*.5+low*.55+sn_-M_.yawn*.35;
    let i=I.nk1;place(i);from(gq[i],na[0],Y.ly*.30+yw[2]*.5,-rl*.3-sk*.45);i=I.nk2;place(i);from(gq[i],na[1],Y.ly*.62,-sk*.7);i=I.head;place(i);from(gq[i],ha,Y.ly,Y.lr-sk*1.05);
    // ---- the jaw and the tongue
    const pa=M_.pant*(.75+.25*sin(t*21));spr(Y,'jaw','vj',pa*.30+M_.yawn*.95+M_.sniff*.02,dt,16,.8);const JW=Y.jaw+.62*BK+.10*SN;i=I.jaw;place(i);gq[i].copy(gq[I.head]).multiply(q1.setFromAxisAngle(XX,JW));const to=M_.pant*.8+M_.yawn*.35;i=I.tg1;place(i);gp[i].add(v1.set(0,.004*to,.030*to).applyQuaternion(gq[I.jaw]));gq[i].copy(gq[I.jaw]).multiply(q1.setFromAxisAngle(XX,.10*to+.05*M_.pant*sin(t*21)-.35*M_.yawn));i=I.tg2;place(i);gq[i].copy(gq[I.tg1]).multiply(q1.setFromAxisAngle(XX,.95*M_.pant+.14*M_.pant*sin(t*21+.7)-.7*M_.yawn));
    // ---- ears: thin leaves on springs, they lag behind the head, flap in a trot, lie back when he is gentle
    const hv=Y.vl,ud=(gp[I.head].y-(Y.oy??gp[I.head].y))/max(dt,1e-4);Y.oy=gp[I.head].y;Y.ua=mix(Y.ua||0,cl(ud,-.8,.9),.35);for(const e of ear){const s=e.s;spr(e,'f','vf',.10+.22*M_.perk-.55*Y.ua+s*hv*.05+abs(sk)*1.3+s*sk*.6-(A.pose==='sleep'?.12:0)+(e.tw||0),dt,15,.35);spr(e,'p','vp',.30*SN-.14*BK-.22*M_.perk+.16*A.wag+.12*sm(2,4,v),dt,11,.5);spr(e,'f2','v2',e.f*.8-.7*Y.ua,dt,12,.28);
      place(e.a);gq[e.a].copy(gq[I.head]).multiply(from(q1,cl(e.p,-.4,.5),0,s*cl(e.f,-.12,1.5)));place(e.b);gq[e.b].copy(gq[e.a]).multiply(from(q1,0,0,s*cl(e.f2-.1,-.12,1.1)));e.tw=(e.tw||0)*exp(-dt*9)}
    // ---- the tail: every joint follows the one before it a little later
    Y.wt+=dt*(7.5+6.5*A.wag);const cr=A.carry;T.forEach((q,k)=>{const am=A.wag*(.34+.05*k)+.05*mv,ty=am*sin(Y.wt-k*.62)+(gt>.5?.07*sin(2*PI*Y.ph-k*.5)*mv:0)-Y.cv*.10+(gt<.5&&A.pose!=='bow'?(.10+c.roll*.5):0),tp=gt>.5||A.pose==='bow'?-cr*(k?.62:.70)*(k>2?1.15:1)-.10*tr:A.pose==='sit'?[.60,.10,-.42,-.45,-.40,-.18][k]:[.42,-.35,-.50,-.32,-.18,0][k];spr(q,'y','vy',ty-Y.sx*.6,dt,17-k*1.1,.55);spr(q,'p','vp',tp-Y.vb*0+bob*1.6*k*.3,dt,13-k,.6);
      place(q.i);from(q1,cl(q.p,-1.2,1.2),q.y,0);gq[q.i].copy(gq[k?T[k-1].i:0]).multiply(q1)});
    // the tail lies on the floor, never in it
    T.forEach((q,k)=>{if(k)place(q.i);const o=k<5?off[T[k+1].i]:TIP;v1.copy(o).applyQuaternion(gq[q.i]);const ln=v1.length(),lo=.030-k*.003+SL*(gp[q.i].z+v1.z),y=gp[q.i].y+v1.y;if(y<lo){v2.copy(v1).normalize();const ny=cl(lo-gp[q.i].y,-ln*.95,ln*.95),f=sqrt(ln*ln-ny*ny)/max(1e-4,hypot(v1.x,v1.z));v3.set(v1.x*f,ny,v1.z*f).normalize();gq[q.i].premultiply(q1.setFromUnitVectors(v2,v3))}if(k<5){gq[T[k+1].i].copy(gq[q.i]).multiply(from(q1,cl(T[k+1].p,-1.2,1.2),T[k+1].y,0))}});
    // ---- the legs, from the paw up
    for(const l of L){const [a,m,e,f]=l.i;let root;if(l.hd){place(a);root=gp[a]}else{place(l.sc);const ch=gp[I.chest],r=(l.foot.z-(ch.z+.10))*.75;gq[l.sc].copy(gq[I.chest]).multiply(from(q1,cl(-r,-.45,.45)*gt+c.sc*(1-gt)*1,0,0));place(a);root=gp[a]}
      const q=l.hd?c.h:c.f,mp=q[2]+l.mp;from(q2,mp,0,0);const hk=l.hk=l.hk||V(0,0,0);hk.copy(l.mv).applyQuaternion(q2).negate().add(l.foot);
      // a leg too short for its place lifts the heel first
      const D=v1.copy(hk).sub(root),R=(l.l1+l.l2)*.985,dl=D.length();if(dl>R)hk.copy(root).addScaledVector(D,R/dl);const lo=abs(l.l1-l.l2)*1.12+.01;if(dl<lo)hk.copy(root).addScaledVector(D.normalize(),lo);
      const dv=l.dv=l.dv||V(0,0,0);dv.copy(hk).sub(root);const ds=dv.length();dv.divideScalar(ds);const aa=(l.l1*l.l1-l.l2*l.l2+ds*ds)/(2*ds),hh=sqrt(max(0,l.l1*l.l1-aa*aa)),pole=l.po=l.po||V(0,0,0);pole.set(l.s*(l.hd?.12+.55*(1-gt):.02+.25*(1-gt)),l.hd?.15:-.1,l.hd?1:-1);pole.addScaledVector(dv,-pole.dot(dv)).normalize();
      const kn=l.kn=l.kn||V(0,0,0);kn.copy(root).addScaledVector(dv,aa).addScaledVector(pole,hh);{const y=.05+SL*kn.z;if(kn.y<y)kn.y=y}const side=l.si=l.si||V(0,0,0);side.crossVectors(pole,dv).multiplyScalar(l.hd?-1:1);if(side.x<0)side.negate();
      aim(a,m,root,kn,side);gp[m].copy(kn);aim(m,e,kn,hk,side);gp[e].copy(hk);const ft=l.ft=l.ft||V(0,0,0);ft.copy(l.foot);aim(e,f,hk,ft,XX);gp[f].copy(hk).add(v1.copy(l.mv).applyQuaternion(gq[e]));from(gq[f],l.tp+(q[2]<-.7?.10:0),0,0)}
    // ---- lids: he blinks, half shuts his eyes when he is content
    Y.blink-=dt;if(Y.blink<0){Y.blink=2+random()*4.5;Y.bl=1}Y.bl=max(0,Y.bl-dt*6.5);const sh=max(A.shut,sin(PI*Y.bl)*.98,M_.yawn*.9);Y.sh=mix(Y.sh||0,sh,1-exp(-dt*(Y.bl>0?60:7)));for(const l of lids)l.rotation.x=mix(-.16,.98,Y.sh);const gx=cl(ly-Y.ly,-.3,.3),gy=cl(lp-Y.lp,-.2,.2);for(const y of eyes){y.rotation.y=gx;y.rotation.x=gy}
    Y.tg=Y.tg;spr(Y,'tg','vt',cl(-(na[0])*.0-Y.va*.012+Y.vx*1.2,-.5,.5),dt,13,.16);tag.rotation.set(-na[0]+.0-Y.ac*.03,0,Y.tg);
    for(let k=0;k<N;k++){bones[k].position.copy(gp[k]);bones[k].quaternion.copy(gq[k])}g.position.set(A.x,A.y,A.z);g.rotation.y=A.ry}
  return{g,A,step,put,cur,I,gp,L,body,fur,Y,ear,POSE}}

// ===================================================================== the mind of him. He goes with the king through the whole castle: room (hall.js) says where one may stand and how high the floor is there.
// at: {bed, spots} of the king's chambers in metres of the castle; bed: where he sleeps and which way he looks; spots: places he likes to go to: [x, z, what he looks at (x, y, z), what he does there: sniff, watch, guard]
// lit: is this hall drawn now; ready: gives his materials to the video card before he is seen
export function hound(room,{bed,spots=[],s=1,lit,ready}){const wrap=new THREE.Group();wrap.scale.setScalar(s);wrap.visible=false;room.g.add(wrap);let D=null,A=null,py=0,sl=0,asked=false,men=[],folk=[],pend=null;
  // ---- may he go there from the height y? The floor of the place, or null
  const walk=(x,z,y)=>{if(!room.free(x,z,y))return null;for(const q of men)if(hypot(x-q[0],z-q[1])<.55&&abs(y-q[2])<1.5)return null;const f=room.floorY(x,z,y);return abs(f-y)<.5?f:null},
    clear=(a,b)=>{const n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.24));let y=a[2];for(let i=1;i<=n;i++){y=walk(mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),y);if(y===null)return false}return abs(y-b[2])<.7};
  // the way: squares of the floor are opened from him to the goal, over stairs too, so two halls one above the other are never mixed up
  const C=.42;function way(a,b){if(clear(a,b))return[b];const key=(i,j,y)=>((i+500)*1000+j+500)*16+Math.round(y/2.4)+6,N=[],H_=[],seen=new Map(),h=(x,z,y)=>hypot(x-b[0],z-b[1])+abs(y-b[2])*1.6,
      up=q=>{let i=H_.length;H_.push(q);while(i){const p=i-1>>1;if(H_[p].f<=q.f)break;H_[i]=H_[p];i=p}H_[i]=q},pop=()=>{const r=H_[0],q=H_.pop();if(H_.length){let i=0;for(;;){let c=2*i+1;if(c>=H_.length)break;if(c+1<H_.length&&H_[c+1].f<H_[c].f)c++;if(H_[c].f>=q.f)break;H_[i]=H_[c];i=c}H_[i]=q}return r};
    const i0=Math.round(a[0]/C),j0=Math.round(a[1]/C),n0={i:i0,j:j0,x:a[0],z:a[1],y:a[2],g:0,p:null};n0.f=h(a[0],a[1],a[2]);let best=n0,bh=n0.f,cnt=0;seen.set(key(i0,j0,a[2]),n0);up(n0);
    while(H_.length&&cnt++<3200){const q=pop();if(q.d)continue;q.d=1;const l=h(q.x,q.z,q.y);if(l<bh){bh=l;best=q}if(l<.5)break;const o=[];for(let e=0;e<8;e++){const u=[1,0,-1,0,1,1,-1,-1][e],v=[0,1,0,-1,1,-1,1,-1][e];if(e>3&&!(o[u>0?0:2]&&o[v>0?1:3]))continue;const i=q.i+u,j=q.j+v,x=i*C,z=j*C,y=walk(x,z,q.y);if(y===null)continue;o[e]=1;const k=key(i,j,y),g=q.g+hypot(u,v)*C;let w=seen.get(k);if(w&&w.g<=g+1e-6)continue;w={i,j,x,z,y,g,p:q,f:g+h(x,z,y)};seen.set(k,w);up(w)}}
    if(bh>1.6)return null;const L=[];for(let q=best;q.p;q=q.p)L.unshift([q.x,q.z,q.y]);if(L.length&&clear(L[L.length-1],b))L.push(b);const O=[];let p=a;for(let i=0;i<L.length;){let j=min(L.length-1,i+24);while(j>i&&!clear(p,L[j]))j--;O.push(p=L[j]);i=j+1}return O}
  // ---- legs that carry the wish: goTo comes nearer to a place, face turns him; both say true when it is done
  let P=null,goal=null,tp=0,lost=0;const drive=(dt,v,w)=>{A.v+=cl(v-A.v,-4.6*dt,3.2*dt);A.w+=cl(w-A.w,-7.5*dt,7.5*dt);A.ry=turn(A.ry+A.w*dt);A.x+=sin(A.ry)*A.v*dt;A.z+=cos(A.ry)*A.v*dt},stay=dt=>drive(dt,0,0),pos=()=>[A.x*s,A.z*s,py];
  function goTo(dt,x,z,y,v,stop=.22){A.pose='stand';const me=pos(),[px,pz]=me;tp-=dt;if(!P||!goal||tp<0||hypot(goal[0]-x,goal[1]-z)>.5&&tp<.9){P=way(me,[x,z,y]);goal=[x,z];tp=1.2;lost=P?0:lost+1;P=P||[]}
    while(P.length>1&&(hypot(P[0][0]-px,P[0][1]-pz)<.40||hypot(P[1][0]-px,P[1][1]-pz)<hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])))P.shift();const e=P[P.length-1];if(!e||hypot(e[0]-px,e[1]-pz)<stop&&P.length<2){P=null;tp=0;drive(dt,0,A.w*.8);return A.v<.15||!e}
    let left=hypot(P[0][0]-px,P[0][1]-pz);for(let i=1;i<P.length;i++)left+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const a=turn(atan2(P[0][0]-px,P[0][1]-pz)-A.ry),c=cos(a);
    // on a stair he is careful, at a sharp corner too
    let V_=min(v*(1-.35*cl(abs(sl)*1.6)),sqrt(2*1.7*max(0,left-stop*.5))+.18+(st==='follow'?kv*.95:0))*mix(.24,1,sm(-.1,.95,c));V_=max(V_,min(v,.42)*(c<.3?1:0));A.aim=a;drive(dt,V_/s,cl(a*3.6,-2.9,2.9));return false}
  const face=(dt,a)=>{const d=turn(a-A.ry);A.aim=abs(d)<.12?0:d;drive(dt,abs(d)>.9?.16:0,abs(d)<.12?0:cl(d*3,-2.1,2.1));return abs(d)<.16},at=(x,y,z)=>({x:x/s,y:(y-py)/s,z:z/s});
  // ---- his voice: recorded barks, growls and whines that the game already had. He speaks seldom: every reason has its own long silence after it, and all of them one in common
  const said={};let clock=0,quiet=0,talk=[],zone='',war=false,seat=false,K=[0,9,9,0],eye=null;
  const loud=()=>{const d=hypot(A.x*s-K[0],A.z*s-K[1]);return cl(1.15-d/22,.12,1)},pan=()=>{if(!eye)return 0;const e=eye.matrixWorld.elements,x=A.x*s-e[12],z=A.z*s-e[14];return cl((x*e[0]+z*e[2])/max(2,hypot(x,z)),-.7,.7)},
    voice=(why,gap,l)=>{if(clock<quiet-(why==='war'?10:0)||said[why]&&clock-said[why]<gap)return false;said[why]=clock;quiet=clock+14;talk=l.map(([t,k,v,r])=>[clock+t,k,v,r]);return true},
    speak=dt=>{clock+=dt;while(talk.length&&talk[0][0]<=clock){const [,k,v,r=1]=talk.shift();foley(k,v*loud(),r*.88,.05,pan());if(k==='bark')A.bk=1;else if(k==='hgrowl')A.snarl=1.1;else if(k==='hwhine')A.whine=.6}};
  // ---- what he wants. T: how long he has wanted it
  let st='wait',T=0,k0=[0,0,0],kv=0,kd=0,side=1,still=0,cnt=0,spot=null,tired=0,tilt=0,ang=0,first=true,plan=0,warn=null;const want=n=>{st=n;T=0;P=null;cnt=0;tp=0},flat=()=>abs(sl)<.12,
    // a place to look at, not far from the king and in sight of both
    pick=()=>{const me=pos();if(zone==='king'&&spots.length&&random()<.8){const q=spots[(random()*spots.length)|0];return{x:q[0],z:q[1],y:room.floorY(q[0],q[1],py),l:q[2],how:q[3]}}for(let i=0;i<9;i++){const a=random()*6.283,r=2+random()*3.6,x=K[0]+sin(a)*r,z=K[1]+cos(a)*r,y=walk(x,z,K[3]);if(y===null||abs(y-K[3])>.05||!clear([K[0],K[1],K[3]],[x,z,y]))continue;const b=random()*6.283;return{x,z,y,l:[x+sin(b)*3,y+1.2,z+cos(b)*3],how:random()<.62?'sniff':'watch'}}return null};
  const DO={
    // he waits for the king: by the throne the first time, later by the gate, where the king went out
    wait(dt,k,d){stay(dt);A.pose=first?'lie':'sit';A.look=d<17?k:null;A.wag=d<13?.6:.1;A.perk=d<13?1:.2;A.shut=0;if(T>1.1&&d<12.5||T>4&&d<22)want(first?'rise':'greet')},
    rise(dt,k){stay(dt);A.look=T<1.3?k:null;A.pose=T<.5?'stand':T<1.9?'bow':'stand';A.wag=.5;A.carry=.3;A.yawn=T>.8&&T<1.7?1:0;if(T>2.4){first=false;want('greet')}},
    sleep(dt,k,d){A.pose='sleep';A.look=null;A.shut=T>.5?1:.6;stay(dt);for(const e of D.ear)if(random()<dt*.22)e.tw=.5+random()*.4;A.dream=max(0,A.dream-dt*.5);if(random()<dt*.05)A.dream=1;A.wag=.12*A.dream;// a step near him wakes him, and so does an empty room
      if(T>9&&d<5.5&&still<.4||zone!=='king'&&d>6&&T>1)want('wake')},
    wake(dt,k){A.pose='lie';A.look=k;A.shut=T<.5?.6:0;A.perk=1;A.wag=T>.8?.6:0;stay(dt);if(T>1.3)want('stretch')},
    stretch(dt,k,d){stay(dt);A.look=T<2.4?null:k;A.pose=T<.7?'stand':T<2.5?'bow':'stand';A.carry=.2;A.wag=.25;A.yawn=T>1.0&&T<2.1?1:0;A.shut=T>1.0&&T<2.2?.8:0;A.shake=T>3.0&&T<3.9?sin((T-3)/.9*PI):0;if(T>4.1||d>9&&T>2.4)want(d>4?'follow':'greet')},
    greet(dt,k,d){A.look=k;A.wag=1;A.carry=.75;A.perk=.4;if(T>.35&&!cnt){cnt=1;voice('greet',150,random()<.5?[[0,'bark',.5],[.42,'bark',.42,1.06]]:[[0,'bark',.5]])}if(come(dt,k,d,min(4.8,2.6+kv*.6))||d<1.6&&T>1)want('court');else if(kv>1&&d<5&&T>1.5)want('follow')},
    court(dt,k,d){A.look=k;A.wag=1;A.carry=.7;A.perk=.2;face(dt,atan2(k.x-A.x,k.z-A.z));A.pose='stand';if(d>2.7||kv>1&&d>1.7)want('follow');else if(T>2.6&&still>1.2&&flat())want('sit')},
    sit(dt,k,d){const a=face(dt,atan2(k.x-A.x,k.z-A.z));if(T<.6&&!a){T=min(T,.4);A.pose='stand'}else A.pose='sit';A.look=plan>.5&&T>5&&T%9<2.2?at(A.x*s+sin(A.ry+.8)*4,py+1.2,A.z*s+cos(A.ry+.8)*4):k;A.wag=d<2.5?.45:.2;A.carry=.2;A.perk=.35;if(A.pose==='sit'&&abs(turn(atan2(k.x-A.x,k.z-A.z)-A.ry))>1.1)T=0;
      if(d>3||kv>1&&d>2)want('follow');else if(still>9&&T>12){tired++;want(tired%3===2&&zone==='king'?'home':random()<.6?'roam':'rest')}},
    rest(dt,k,d){stay(dt);A.pose='lie';A.look=T%11<5?k:null;A.wag=.12;A.perk=.1;A.pant=0;A.shut=T>14&&T%7>5?.7:0;A.yawn=T>8&&T<9.2?1:0;if(d>4.2&&T>1.2)want('follow');else if(T>30)want(zone==='king'?'home':'roam')},
    // at the king's side when there is room for him, behind him in a narrow way
    follow(dt,k,d){A.look=T%5<1.6?k:null;A.wag=.35;A.carry=.55;A.perk=.35;if(come(dt,k,d,cl((d-.7)*1.5+kv*.9,1.0,5.6))&&d<3)want(seat?'throne':still>.8&&flat()?'sit':'court')},
    // the king sits on his throne: he lies down at the foot of it, his face to the door
    throne(dt,k,d){A.wag=.15;A.carry=.3;A.perk=.2;if(!seat){want('follow');return}if(!cnt){A.look=null;if(goTo(dt,-1.9,-7.6,0,1.5)||T>14){cnt=1;T=0}return}if(cnt===1){A.pose='stand';if(face(dt,.12)||T>4)cnt=2;return}stay(dt);A.pose='lie';A.look=T%13<4?k:null;A.shut=T>20&&T%9>6?.7:0;A.yawn=T>9&&T<10.2?1:0},
    roam(dt,k,d){if(!spot){spot=pick();cnt=0;if(!spot){want('rest');return}}const {x,z,y,l,how}=spot;A.wag=.12;A.carry=.4;A.perk=.2;if(d>6.5&&zone!=='king'||kv>1&&d>4&&zone!=='king'){spot=null;want('follow');return}
      if(!cnt){A.look=null;A.sniff=how==='sniff'?.35*sm(0,2,sin(T*1.1)+.6):0;if(goTo(dt,x,z,y,1.05)){cnt=1;T=0}else if(T>25){spot=null;want('follow')}return}
      const a=face(dt,atan2(l[0]/s-A.x,l[2]/s-A.z));if(how==='sniff'){A.sniff=T<4.5?1:0;A.look=null;A.pose='stand';if(cnt<2&&T>.8){cnt=2;foley('hsniff',.22*loud(),.95,.5,pan())}}else{A.sniff=0;A.look=at(...l);A.pose=a||A.pose!=='stand'?(how==='guard'?'lie':'sit'):'stand';A.perk=.8}if(T>(how==='sniff'?5:13)||d>11&&T>3){spot=null;want(zone==='king'&&random()<.45?'home':d>4?'follow':'court')}},
    // before he lies down he goes round once, like every dog
    home(dt,k,d){A.look=null;A.wag=.08;A.carry=.25;A.perk=0;if(zone!=='king'&&d>6){want('follow');return}if(!cnt){if(goTo(dt,bed[0],bed[1],bed[3],1.0,.3)){cnt=1;ang=0;T=0}else if(T>30)want('rest');return}if(cnt===1){A.pose='stand';const g=ang<2*PI?2.0:cl(turn(bed[2]-A.ry)*3,-2,2);A.sniff=.55;drive(dt,ang<2*PI?.34:.05,g);ang+=abs(A.w)*dt;if(ang>=2*PI&&abs(turn(bed[2]-A.ry))<.2||T>9){cnt=2;T=0}return}
      stay(dt);A.sniff=0;A.pose='lie';A.look=T<3?null:k;A.yawn=T>3&&T<4.2?1:0;A.shut=T>5?.5:0;if(T>7){want('sleep')}else if(d>7&&still<.3&&T>4)want('follow')},
    // something is wrong: he stands still, ears up, and looks there
    alarm(dt,k,d){if(!warn){want('follow');return}A.pose='stand';A.look=at(...warn.l);A.wag=0;A.carry=.72;A.perk=1;face(dt,atan2(warn.l[0]/s-A.x,warn.l[2]/s-A.z));if(T>warn.T||d>5.5){warn=null;want('follow')}}};
  const come=(dt,k,d,v)=>{if(d<1.7&&kv<.5&&d>.95){drive(dt,0,0);return A.v<.3}if(kv>.6){const px=cos(kd)*(A.x*s-K[0])-sin(kd)*(A.z*s-K[1]);if(abs(px)>.5)side=px>0?1:-1;for(const [a,b]of[[side*1.15,.35],[-side*1.15,.35]]){const x=K[0]+cos(kd)*a+sin(kd)*b,z=K[1]-sin(kd)*a+cos(kd)*b,y=walk(x,z,K[3]);if(y!==null&&clear([K[0],K[1],K[3]],[x,z,y])){goTo(dt,x,z,y,v,.3);return false}}}
    const [px,pz]=pos(),a=atan2(px-K[0],pz-K[1]),x=K[0]+sin(a)*1.35,z=K[1]+cos(a)*1.35,y=d<5?walk(x,z,K[3]):null;return y!==null?goTo(dt,x,z,y,v,.25):goTo(dt,K[0],K[1],K[3],v,1.3)};
  const alert=(why,gap,l,look,T_)=>{if(['sleep','wait','rise'].includes(st)||!voice(why,gap,l))return;warn={l:look,T:T_};want('alarm')};
  // he is far behind, or the way is shut: he comes from where the king has passed and nobody looks
  const track=[];function behind(){for(let i=track.length-1;i>=0;i--){const q=track[i],d=hypot(q[0]-K[0],q[1]-K[1]);if(d<4.5)continue;if(d>13)break;if(eye){const e=eye.matrixWorld.elements,x=q[0]-e[12],z=q[1]-e[14];if(-(e[8]*x+e[10]*z)>.35*hypot(x,z))continue}set(q[0],q[1],q[2],atan2(K[0]-q[0],K[1]-q[1]),'stand');want('follow');return true}return false}
  const set=(x,z,y,ry,pose)=>{py=y;sl=0;rise=0;A.y=y/s;A.slope=0;D.put(x/s,z/s,ry,pose);P=null};let farT=0;
  function mind(dt){const h=K,[px,pz]=pos(),d=hypot(h[0]-px,h[1]-pz)+max(0,abs(h[3]-py)-1.5)*2;T+=dt;const k=at(h[0],h[3]+1.75,h[1]);A.yawn=A.sniff=A.shut=A.pant=A.shake=A.aim=0;plan=(plan+dt*.013)%1;
    Y_=mix(Y_,A.v>2.4?1:0,1-exp(-dt*(A.v>2.4?.22:.12)));if(st!=='sleep')A.pant=Y_>.3&&A.v<3?sm(.3,.6,Y_):0;tilt-=dt;if(tilt<0){tilt=3+random()*6;A.tilt=(st==='sit'||st==='court')&&random()<.6?(random()<.5?-1:1)*.32:0}if(st==='sleep')A.tilt=.18;
    if(seat&&['sit','rest','court','roam'].includes(st))want('throne');
    DO[st](dt,k,d);speak(dt);
    // nobody walks through him: he gives way
    for(const q of folk){const x=A.x*s-q.x,z=A.z*s-q.z,l=hypot(x,z),r=.66;if(l>r||l<.001||abs(q.y-py)>1.4)continue;const m=min(r-l,2.6*dt);let nx=x/l,nz=z/l;if(q===folk[0]&&kv>.6){const c=nx*cos(kd)-nz*sin(kd)>0?1:-1;nx=nx*.4+cos(kd)*c*.8;nz=nz*.4-sin(kd)*c*.8}if(walk(A.x*s+nx*m,A.z*s+nz*m,py)!==null){A.x+=nx*m/s;A.z+=nz*m/s}if(kv>.6&&q===folk[0]&&['sit','rest','court'].includes(st))want('follow')}
    // the floor under him
    const f=room.floorY(A.x*s,A.z*s,py),e=(1-exp(-dt*16));if(abs(f-py)<1)py+=(f-py)*e;const u=room.floorY((A.x+sin(A.ry)*.34)*s,(A.z+cos(A.ry)*.34)*s,py),w=room.floorY((A.x-sin(A.ry)*.34)*s,(A.z-cos(A.ry)*.34)*s,py);sl+=((abs(u-w)<.75?(u-w)/(.68*s):0)-sl)*(1-exp(-dt*9));{let o=0;for(const l of D.L)o+=l.gy;o=o/4-py/s;rise+=(cl(o,-.2,.3)-rise)*(1-exp(-dt*8))}A.y=py/s+(abs(sl)>.08||abs(rise)>.01?rise:0);A.slope=cl(sl,-.8,.8);
    farT=d>15||lost>2?farT+dt:0;if(farT>1&&st!=='wait'&&behind()){farT=0;lost=0;voice('lost',200,[[1.2,'hwhine',.3]])}
    const lw=D.cur.hy;shade.position.set(A.x-sin(A.ry)*.04,A.y+.034/s,A.z-cos(A.ry)*.04);shade.rotation.set(-PI/2-Math.atan(A.slope),A.ry,0);shade.scale.set(mix(.95,.72,cl((lw-.17)/.5)),mix(1.75,1.45,cl((lw-.17)/.5)),1);shade.material.opacity=mix(.80,.50,cl((lw-.17)/.5))}
  // a soft shade under him: the rooms have no shadows of their own
  const sd=document.createElement('canvas');sd.width=sd.height=64;{const c=sd.getContext('2d'),q=c.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}
  const shade=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sd),transparent:true,depthWrite:false,color:0,toneMapped:false}));shade.rotation.order='YXZ';shade.rotation.x=-PI/2;shade.renderOrder=1;wrap.add(shade);
  let Y_=0,rise=0;
  // the king has come in through a door: by the gate he is met, elsewhere the hound comes up behind him
  function meet(h){track.length=0;warn=null;spot=null;seat=false;lost=0;farT=0;k0=[h.x,h.z];talk=[];Y_=0;K=[h.x,h.z,0,h.y];
    if(h.y>-1&&h.y<1&&h.z>8){if(first)set(-1.9,-7.6,0,.12,'lie');else set(1.7,6.6,0,atan2(h.x-1.7,h.z-6.6),'sit');want('wait')}
    else{let b=null;for(const r of[4,3,2.2,1.5])for(let i=0;i<10&&!b;i++){const a=i*.628,x=h.x+sin(a)*r,z=h.z+cos(a)*r,y=walk(x,z,h.y);if(y!==null&&clear([h.x,h.z,h.y],[x,z,y]))b=[x,z,y]}b=b||[h.x,h.z,h.y];first=false;set(...b,atan2(h.x-b[0],h.z-b[1]),'stand');want('greet')}D.step(1/60)}
  const api={get dog(){return D},get st(){return st},get y(){return py},get P(){return P},want,way,walk,said,wrap,set,spots,bed,voice,
    // guards that stand in the halls: [x, z, y]
    men(l){men=l},
    enter(h){warm('wild');if(D)return meet(h);pend=h;if(asked)return;asked=true;const gold=new THREE.MeshStandardMaterial({color:0xe8a838,metalness:.95,roughness:.28});fetchHound().then(d=>{if(!d)return;D=beast(d,gold);A=D.A;A.fy=(x,z)=>room.tread(x*s,z*s,py)/s;wrap.add(D.g);meet(pend);ready&&ready(wrap)})},
    // f: who stands near him (the king first); o: {war, sit, egg, caps, cam}
    tick(dt,h,f,o){if(!D||dt<=0)return;eye=o.cam;folk=f;seat=o.sit;dt=min(dt,.1);{const x=h.x-k0[0],z=h.z-k0[1],m=hypot(x,z);if(m>2.5){track.length=0;kv=0}else{kv=mix(kv,m/dt,1-exp(-dt*9));if(m>.004)kd=turn(kd+turn(atan2(x,z)-kd)*(1-exp(-dt*7)))}still=m/dt>.25?0:still+dt;k0=[h.x,h.z]}K=[h.x,h.z,1,seat?0:h.y];const l=track[track.length-1];if(!l||hypot(l[0]-h.x,l[1]-h.z)>.6){track.push([h.x,h.z,h.y]);if(track.length>60)track.shift()}
      const z=room.zone(h.x,h.z,h.y);if(z!==zone){zone=z}
      // reasons to speak: the horn of a wave, the thing in the catacombs, the dead behind the bars
      const here=room.zone(A.x*s,A.z*s,py);if(o.war&&!war)alert('war',90,[[.5,'hgrowl',.4],[1.5,'bark',.55,.95],[1.95,'bark',.55]],here==='hall'?[0,1.6,15]:[h.x,h.y+1.4,h.z+6],3.6);war=o.war;
      if(here==='cave'&&o.egg&&hypot(A.x*s-23.6,A.z*s-1)<7.4)alert('egg',300,[[.4,'hgrowl',.36]],[23.6,-2.6,1],3);
      if(here==='dun'&&o.caps&&A.x*s<-19)alert('dead',240,[[.3,'hgrowl',.38],[1.6,'bark',.5,.92]],[A.x*s-1,py+1.1,py<0&&A.z*s>-27.5?-24.6:-30.4],3.2);
      // small steps, so a slow computer moves him as smoothly
      const n=Math.ceil(dt/.0251);for(let i=0;i<n;i++){mind(dt/n);D.step(dt/n)}wrap.visible=here===zone||lit(here)}};
  return api}
