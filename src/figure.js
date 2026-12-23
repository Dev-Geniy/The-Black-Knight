import * as THREE from 'three';
import {makeCloth} from './cloth.js';
import {KING,KTEX,KCAPE,KTAB} from './kingdata.js';
import {PARTS as NP,CF as NCF,CB as NCB,AX as NAX,S as NS,TEX as NTEX} from './ninjadata.js';
import {dressKing,fuse,forgeSword} from './armor.js';
import {scene,mesh,basic,M,puff,buildGun} from './world.js';
const load=u=>{const t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// a body part from image rows: each row is a rounded cross-section, painted with the front, back and side views
function partGeo(rows,pivotY,D,N=18){const pos=[],uv=[],{AX,S:PX,CF,CB}=D;
  const ring=r=>{const [v,u0,u1,y,x0,x1,zc,rz]=r,out=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),q=Math.sin(a),ex=Math.sign(c)*Math.pow(Math.abs(c),.8),ez=Math.sign(q)*Math.pow(Math.abs(q),.8),u=(u0+u1)/2+ex*(u1-u0)/2;
    out.push({p:[(x0+x1)/2+ex*(x1-x0)/2,y-pivotY,zc+ez*rz],f:[u/3600,1-v/1200],b:[(1200+CB+CF-u)/3600,1-v/1200],s:[(2400+AX-(zc+ez*rz)/PX)/3600,1-v/1200],side:Math.abs(c)})}return out};
  const tri=(front,...p)=>{const sd=p.reduce((t,o)=>t+(o.side||0),0)/p.length>.8;for(const o of p){pos.push(...o.p);uv.push(...(sd?o.s:front?o.f:o.b))}};
  const Q=rows.map(ring);for(let k=0;k+1<Q.length;k++)for(let i=0;i<N;i++){const a=Q[k][i],b=Q[k][i+1],c=Q[k+1][i],d=Q[k+1][i+1];tri(i<N/2,a,c,b);tri(i<N/2,b,c,d)}
  for(const [r,flip] of[[Q[0],false],[Q[Q.length-1],true]]){const mid={};for(const k of['p','f','b','s'])mid[k]=r[0][k].map((_,j)=>r.slice(0,N).reduce((t,o)=>t+o[k][j],0)/N);for(let i=0;i<N;i++)flip?tri(i<N/2,mid,r[i+1],r[i]):tri(i<N/2,mid,r[i],r[i+1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return smooth(g)}
// one normal for every place, so that the armour is round under the light
function smooth(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>`${Math.round(p.getX(i)*2e3)},${Math.round(p.getY(i)*2e3)},${Math.round(p.getZ(i)*2e3)}`;for(let i=0;i<p.count;i++){const q=k(i),v=m.get(q)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);m.set(q,v)}for(let i=0;i<p.count;i++){const v=m.get(k(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g}
// painted armour that also answers to real light: relief and shine come from the picture, a thin rim glows at the edges
function lit(map,o){const m=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:o.bump,emissive:0xffffff,emissiveMap:map,emissiveIntensity:o.self,metalness:o.metal,roughness:o.rough,side:THREE.DoubleSide,envMapIntensity:o.env,...o.x});m.color.set(o.tint||0xffffff);m.onBeforeCompile=s=>{s.uniforms.rim={value:new THREE.Color(o.rim||0)};s.fragmentShader='uniform vec3 rim;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(1.35-1.5*dot(diffuseColor.rgb,vec3(.33))),.16,1.);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.4);totalEmissiveRadiance+=rim*fr;}')};return m}
function limb(body,rows,joint,D,mat,N){const up=rows.filter(r=>r[0]<=joint+9),low=rows.filter(r=>r[0]>=joint-9),g=new THREE.Group(),py=rows[0][3]-.07,jy=low[0][3]-.03,jx=(low[0][4]+low[0][5])/2,z=low[0][6],px=(rows[0][4]+rows[0][5])/2,end=rows[rows.length-1];
  g.spread=Math.atan(((end[4]+end[5])/2-px)/(py-end[3]));g.position.set(px,py,0);const um=new THREE.Mesh(partGeo(up,py,D,N),mat);um.position.x=-px;g.add(um);
  const j=new THREE.Group();j.position.set(jx-px,jy-py,z);const m=new THREE.Mesh(partGeo(low,jy,D,N),mat);m.position.set(-jx,0,-z);j.add(m);g.add(j);g.joint=j;g.end=[(end[4]+end[5])/2-jx,end[3]-jy];body.add(g);return g}

// ===== the dark king
export function buildKing(){const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const mat=lit(load(KTEX),{bump:5,self:.62,metal:.72,rough:.5,env:1.35,tint:0xa4a8b6,rim:0x1e2a44}),P=KING.PARTS,s=KING.S*1.75; // s = metres in one pixel of the artwork
  body.add(new THREE.Mesh(partGeo(P.torso,0,KING,22),mat));const head=new THREE.Group();head.position.set(0,1.72,0);head.add(new THREE.Mesh(partGeo(P.head,1.72,KING,22),mat));body.add(head);
  const V=v=>(v-50)*1.75,o={body,head,mat,armL:limb(body,P.armL,V(303),KING,mat,14),armR:limb(body,P.armR,V(303),KING,mat,14),legL:limb(body,P.legL,V(532),KING,mat,14),legR:limb(body,P.legR,V(532),KING,mat,14)};
  // crown and shoulder spikes are real cones, painted with a bright strip of the breastplate
  const spike=(parent,x,y,z,dx,dy,dz,h,r)=>{const c=new THREE.ConeGeometry(r,h,6),u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(560+u.getX(i)*70)/3600,1-(300+(1-u.getY(i))*150)/1200);c.translate(0,h/2,0);const m=new THREE.Mesh(c,mat);m.position.set(x,y,z);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx,dy,dz).normalize());parent.add(m)};
  for(const [arm,q] of[[o.armR,-1],[o.armL,1]]){const X=arm.position.x,Y=arm.position.y;for(const [u,v,z,dx,dy,dz,h] of[[52,203,0,.35,1,0,34],[72,196,.02,.7,1,.1,36],[90,206,.02,1,.75,.1,36],[100,222,0,1,.25,0,24],[70,206,.12,.3,.8,1,24],[70,206,-.12,.3,.8,-1,26],[90,214,.09,1,.4,.8,20],[90,214,-.09,1,.4,-.8,20]])spike(arm,q*u*s-X,(703-v)*s-Y,z,q*dx,dy,dz,h*s,4.6*s)
    spike(arm.joint,q*118*s-X-arm.joint.position.x,(703-318)*s-Y-arm.joint.position.y,0,q*.8,.7,0,24*s,4*s)}
  // eyes that burn deep in the slit
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.0105,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,.34,.08),fog:false})),gl=puff(new THREE.Vector3(),0xff3a14,.11,.2,true);scene.remove(gl);o.eyes=[];
  for(const q of[1,-1]){const e=q>0?eye:eye.clone();e.scale.set(1.9,.55,.6);e.rotation.z=q*.24;e.position.set(q*.041,.149,.117);head.add(e);o.eyes.push(e)}gl.position.set(0,.149,.155);gl.scale.set(.15,.06,1);head.add(gl);o.glow=gl;
  // cape and tabard: cloth grids that follow the running
  const cloth=(uri,x0,y0,x1,y1,c,back,nx,ny)=>{const w=(x1-x0)*s,h=(y1-y0)*s,c0=new THREE.PlaneGeometry(w,h,nx,ny),m=new THREE.Mesh(c0,lit(load(uri),{bump:3,self:back?.62:.7,metal:0,rough:.95,env:.25,tint:back?0xb8b4ba:0xb0403c,rim:back?0x281418:0x3a0a0a,x:{alphaTest:.5}}));
    c0.translate(((x0+x1)/2-c)*s,(703-(y0+y1)/2)*s,0);if(back){const u=c0.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));const p=c0.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-0)}m.rest=c0.attributes.position.array.slice();m.frustumCulled=false;m.top=(703-y0)*s;m.len=h;body.add(m);return m};
  o.cape=cloth(KCAPE,450,220,705,662,577.5,true,12,18);o.tab=cloth(KTAB,165,390,235,606,199,false,4,9);
  let sim=null;o.wave=(t,run,dt=0,floor=0)=>{gl.material.opacity=.15+.05*Math.sin(t*2.1)+.02*Math.sin(t*7.3);if(!sim)sim=[makeCloth(o.cape,12,18,-1,body,o),makeCloth(o.tab,4,9,1,body,o)];const q={wx:Math.sin(t*.23)*1.1,wz:Math.cos(t*.31)*.9,floor};for(const c of sim)c.step(dt,q)};o.resetCloth=()=>sim&&sim.forEach(c=>c.reset());
  // gauntlets: a cuff with spikes and fingers closed around a grip
  const gm=M(0x24262c,{metalness:.85,roughness:.55,envMapIntensity:.9}),ge=M(0x4a4d56,{metalness:.9,roughness:.5,envMapIntensity:.9});
  for(const [arm,q] of[[o.armR,-1],[o.armL,1]]){const h=new THREE.Group(),e=arm.end;h.position.set(e[0],e[1]+.035,0);const dir=new THREE.Vector3(e[0],e[1],0).normalize();h.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);arm.joint.add(h);
    const cuff=mesh(new THREE.CylinderGeometry(.05,.036,.085,10),gm,0,.065,0,h);cuff.scale.z=.9;mesh(new THREE.TorusGeometry(.05,.006,6,16),ge,0,.107,0,h).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const s1=mesh(new THREE.ConeGeometry(.009,.055,5),ge,q*.045,.05+i*.024,(i-1)*.02,h);s1.rotation.z=-q*1.1}
    const palm=mesh(new THREE.BoxGeometry(.066,.062,.05),gm,0,0,.004,h);palm.rotation.x=.1;mesh(new THREE.BoxGeometry(.058,.046,.014),ge,0,.004,.032,h);
    for(let i=0;i<4;i++){const x=(i-1.5)*.0165,a=mesh(new THREE.CapsuleGeometry(.0088,.03,3,7),ge,x,-.034,.03,h);a.rotation.x=1.15;const b=mesh(new THREE.CapsuleGeometry(.0082,.026,3,7),gm,x,-.05,.004,h);b.rotation.x=1.75}const th=mesh(new THREE.CapsuleGeometry(.0095,.036,3,7),ge,-q*.034,-.016,.022,h);th.rotation.set(.9,0,q*.5);arm.hand=h}
  // the firearm rests across the back on a strap; it is the one the king uses
  const back=new THREE.Group();back.position.set(.0,1.3,-.25);back.rotation.set(0,0,.62);body.add(back);const hold=new THREE.Group();hold.rotation.set(-Math.PI/2,0,0);hold.scale.setScalar(.92);back.add(hold);const kept=[];
  const lea=M(0x2a1c14,{roughness:.8,metalness:.1}),st1=mesh(new THREE.TorusGeometry(.19,.013,6,40),lea,0,1.4,-.005,body);st1.scale.set(1.12,1.32,2.1);st1.rotation.set(Math.PI/2-.12,-.62,0);st1.scale.set(1.08,1,1.0);const bk=mesh(new THREE.BoxGeometry(.042,.05,.014),M(0xb08a40,{metalness:1,roughness:.3,envMapIntensity:1.3}),.02,1.415,.176,body);bk.rotation.z=-.6;
  o.back=back;o.carry=i=>{if(!kept[i]){kept[i]=buildGun(i,true);kept[i].position.set(0,0,.12);hold.add(kept[i]);const mm=new Map();kept[i].traverse(q=>{if(q.isMesh){q.castShadow=true;const m=q.material;if(m.isMeshStandardMaterial){let k=mm.get(m);if(!k){k=m.clone();k.color.multiply(new THREE.Color(.42,.4,.42));mm.set(m,k)}q.material=k}}})}kept.forEach((k,j)=>k&&(k.visible=j===i))};
  const mt=dressKing(o,P),sw=forgeSword(mt);for(const b of[body,head,o.armL,o.armR,o.armL.joint,o.armR.joint,o.legL,o.legR,o.legL.joint,o.legR.joint,o.armL.hand,o.armR.hand])fuse(b,new Set([o.cape,o.tab,gl,...o.eyes]));
  sw.position.set(o.armR.end[0]-.01,o.armR.end[1]+.05,.03);sw.rotation.set(1.95,0,.1);o.armR.joint.add(sw);o.sword=sw;
  // on phones only the body, the helm, the shoulders and the sword throw a shadow
  const lite=matchMedia('(pointer:coarse)').matches;g.traverse(q=>{if(q.isMesh)q.castShadow=!lite||q.castShadow||q.material===mat||q===o.cape});for(const e of o.eyes)e.castShadow=false;return Object.assign(o,{g})}

// ===== the army: many ninjas drawn from one posed skeleton, a few draw calls for all of them
const MAXU=64;
export function buildArmy(gunGeo,gunMat){const D={AX:NAX,S:NS,CF:NCF,CB:NCB},mat=lit(load(NTEX),{bump:3.5,self:.55,metal:.45,rough:.6,env:.9,tint:0xd4dae8,rim:0x1c2c44}),thin=r=>r.filter((_,i)=>i%4===0||i===r.length-1);
  const rig=new THREE.Group(),body=new THREE.Group();rig.add(body);body.add(new THREE.Mesh(partGeo(thin(NP.torso),0,D,12),mat));
  const armL=limb(body,thin(NP.armL),575,D,mat,8),armR=limb(body,thin(NP.armR),575,D,mat,8),legL=limb(body,thin(NP.legL),885,D,mat,8),legR=limb(body,thin(NP.legR),885,D,mat,8);
  const gun=new THREE.Mesh(gunGeo,gunMat);gun.position.set(.03,1.22,.3);body.add(gun);const src=[];rig.traverse(o=>o.isMesh&&src.push(o));
  const inst=src.map(o=>{const i=new THREE.InstancedMesh(o.geometry,o.material,MAXU);i.count=0;i.frustumCulled=false;i.castShadow=true;scene.add(i);return i});let n=0;
  return{inst,begin(){n=0},
    // u: position, turn, step phase, how fast it runs, whether it aims, falling 0..1
    put(x,y,z,ry,w,run,aim,fall=0,scale=1,kneel=0,kick=0){if(n>=MAXU)return;const T=performance.now()/1000+n*1.7,still=(1-run)*(1-kneel);rig.position.set(x,y,z);rig.rotation.set(-fall*1.5,ry,0,'YXZ');rig.scale.setScalar(scale);
      [[legL,0],[legR,Math.PI]].forEach(([l,o])=>{l.rotation.z=-l.spread*(.45+.55*Math.min(1,run*2));l.rotation.x=-Math.sin(w+o)*.85*run-.1*run;l.joint.rotation.x=(Math.max(0,Math.cos(w+o))*1.3+.1)*run});
      armR.rotation.set(aim?-.95:-.55,0,-armR.spread*.4+(aim?.12:.1));armR.joint.rotation.set(aim?-.62:-1,0,.3);armL.rotation.set(aim?-1.12:-.75,0,-armL.spread*.4-(aim?.42:.3));armL.joint.rotation.set(aim?-.4:-.85,0,-.35);
      gun.rotation.set(aim?-kick*.09:.35+kneel*.5,0,kneel*.2);gun.position.set(.03,(aim?1.33:1.18)-kneel*.12,.3-kick*.09);body.rotation.set(.15*run+.3*kneel-kick*.05,Math.sin(w)*.13*run+Math.sin(T*.6)*.05*still,Math.sin(w)*.035*run);body.position.y=Math.abs(Math.cos(w))*.07*run+Math.sin(T*1.9)*.008*still-.44*kneel;body.position.z=-.05*kneel;
      if(aim&&!run){legL.rotation.x-=.24;legL.joint.rotation.x=.2;legR.rotation.x+=.2;legR.joint.rotation.x=.12;body.position.y-=.03}
      if(kneel>0){const L=(a,b)=>a+(b-a)*kneel;legL.rotation.x=L(legL.rotation.x,-1.75);legL.joint.rotation.x=L(legL.joint.rotation.x,1.5);legR.rotation.x=L(legR.rotation.x,-.12);legR.joint.rotation.x=L(legR.joint.rotation.x,1.62)}
      armL.rotation.x-=kick*.06;armR.rotation.x+=kick*.08;rig.updateMatrixWorld(true);src.forEach((o,i)=>inst[i].setMatrixAt(n,o.matrixWorld));n++},
    end(){for(const i of inst){i.count=n;i.instanceMatrix.needsUpdate=true}}}}
