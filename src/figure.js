import * as THREE from 'three';
import {PARTS as NP,CF as NCF,CB as NCB,AX as NAX,S as NS,TEX as NTEX} from './ninjadata.js';
import {scene} from './world.js';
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
