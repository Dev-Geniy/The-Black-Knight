import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {puff,scene} from './world.js';
// ===== forged plates over the painted body: every plate is a real curved shell with a raised rim, laid one over another so that dark gaps stay between them
const lite=matchMedia('(pointer:coarse)').matches,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,TX=window.TX||{},cos=Math.cos,sin=Math.sin,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const tex=(k,srgb)=>{const t=new THREE.Texture(TX[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=!!TX[k];return t};
export function rimmed(m,rim,p=3.2){m.onBeforeCompile=s=>{s.uniforms.rim={value:new THREE.Color(rim)};s.fragmentShader='uniform vec3 rim;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),${p.toFixed(2)});totalEmissiveRadiance+=rim*fr;}`)};return m}
const at=(rows,y)=>{let i=0;while(i<rows.length-2&&y<rows[i+1][3])i++;const a=rows[i],b=rows[i+1],k=cl((a[3]-y)/(a[3]-b[3]||1),0,1),L=j=>a[j]+(b[j]-a[j])*k;return{x0:L(4),x1:L(5),z:L(6),rz:L(7)}};
const E=.82,sp=v=>Math.sign(v)*Math.pow(Math.abs(v),E),f=q=>typeof q==='function'?q:()=>q;
function tube(pts,r,closed){const c=new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.4);return new THREE.TubeGeometry(c,Math.max(4,Math.round(pts.length*(lite?.9:1.3))),r,lite?3:5,closed)}
// angle 0 looks forward, growing towards +x; top and bottom edges and the distance from the body are functions of it
function shell(rows,o){const na=o.na||22,nt=o.nt||5,full=o.a1-o.a0>6.28,y0=f(o.y0),y1=f(o.y1),off=f(o.off),pos=[],uv=[],ix=[],[u0,u1]=o.vine?[.01,.49]:[.5+.01,.99],P=(i,j)=>{const a=o.a0+(o.a1-o.a0)*i/na,t=j/nt,y=y0(a)+(y1(a)-y0(a))*t,q=at(rows,y),d=off(t,a),X=sp(sin(a)),Z=sp(cos(a));return V((q.x0+q.x1)/2+X*((q.x1-q.x0)/2+d),y+(o.lift?o.lift(t,a):0),q.z+Z*(q.rz+d))};
  for(let j=0;j<=nt;j++)for(let i=0;i<=na;i++){const p=P(i,j);pos.push(p.x,p.y,p.z);const s=i/na,r=o.rep||1;uv.push(u0+(u1-u0)*(r>1?Math.abs(((s*r)%2)-1):s),1-(o.v0??0)-((o.v1??1)-(o.v0??0))*j/nt)}
  const W=na+1;for(let j=0;j<nt;j++)for(let i=0;i<na;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(full){const n=g.attributes.normal;for(let j=0;j<=nt;j++){const a=j*W,b=a+na,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
  const T=[],r=(o.r||.0042)*.78,row=j=>[...Array(full?na:na+1)].map((_,i)=>P(i,j));T.push(tube(row(nt),r,full));if(o.top)T.push(tube(row(0),r*.8,full));if(!full&&o.sides!==0)for(const i of[0,na])T.push(tube([...Array(nt+1)].map((_,j)=>P(i,j)),r*.8,false));return[g,T]}
export function dressKing(o,ROWS){
  const steel=rimmed(new THREE.MeshStandardMaterial({map:tex('karm',1),normalMap:tex('karm_n'),roughnessMap:tex('karm_r'),metalness:.86,roughness:1,envMapIntensity:1.5,side:THREE.DoubleSide,color:0xb2b6c2,emissive:0x9aa2b8,emissiveIntensity:.16}),0x26344e);steel.normalScale.set(1.15,1.15);steel.emissiveMap=steel.map;
  const edge=rimmed(new THREE.MeshStandardMaterial({color:0x4e5058,metalness:.95,roughness:.42,envMapIntensity:1.15,emissive:0x07080b}),0x1c2638),gold=rimmed(new THREE.MeshStandardMaterial({color:0x5e4826,metalness:.95,roughness:.46,envMapIntensity:1.1,emissive:0x080502}),0x2a1c0c),
    dark=new THREE.MeshStandardMaterial({color:0x07070a,roughness:.95,metalness:0,envMapIntensity:.1,side:THREE.DoubleSide}),wool=rimmed(new THREE.MeshStandardMaterial({color:0x17151a,roughness:1,metalness:0,envMapIntensity:.25,side:THREE.DoubleSide,vertexColors:false}),0x1c1e2a,2.2),lea=new THREE.MeshStandardMaterial({color:0x2c1a12,roughness:.7,metalness:.1,envMapIntensity:.5}),core=new THREE.MeshBasicMaterial({color:0xb8420e,fog:false});
  const B=new Map(),put=(bone,m,g,mx)=>{if(mx)g.applyMatrix4(mx);const k=B.get(bone)||B.set(bone,new Map()).get(bone);(k.get(m)||k.set(m,[]).get(m)).push(g)};
  const O=(p,s=1,d,sc)=>{const m=new THREE.Matrix4(),q=new THREE.Quaternion();if(d)q.setFromUnitVectors(V(0,1,0),d.clone().normalize());return m.compose(p,q,sc||V(s,s,s))};
  const origin=b=>b===o.head?V(0,1.72,0):b===o.body?V(0,0,0):b.joint?b.position.clone():b.parent.position.clone().add(b.position);
  const plate=(bone,rows,p,trim=edge)=>{const b=origin(bone),mv=new THREE.Matrix4().makeTranslation(-b.x,-b.y,-b.z),[g,T]=shell(rows,p);put(bone,p.m||steel,g,mv);if(trim)for(const t of T)put(bone,trim,t,mv)};
  const horn=(bone,m,p,d,h,r,n=5)=>{const b=origin(bone),c=new THREE.ConeGeometry(r,h,n,3);c.translate(0,h/2,0);const q=c.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)/h;q.setZ(i,q.getZ(i)-y*y*h*.12)}c.computeVertexNormals();put(bone,m,c,O(p.clone().sub(b),1,d))};
  const T=ROWS.torso,Hd=ROWS.head;
  // ---- the body
  plate(o.body,T,{a0:-1.68,a1:1.68,sides:0,vine:1,na:34,nt:12,v0:0,v1:.62,y0:a=>1.625-.075*Math.exp(-((a/.5)**2)),y1:a=>1.31-.085*Math.exp(-((a/.42)**2)),off:(t,a)=>.012+.017*Math.exp(-((a/.1)**2))*(t<.95?1:.6)+.014*Math.exp(-(((Math.abs(a)-.55)/.42)**2)-((t-.42)/.35)**2),top:1,r:.005});
  plate(o.body,T,{a0:PI-1.6,a1:PI+1.6,sides:0,vine:1,na:26,nt:8,v0:.1,v1:.7,y0:1.63,y1:a=>1.3-.05*Math.exp(-(((a-PI)/.5)**2)),off:.006});
  for(let i=0;i<3;i++)plate(o.body,T,{a0:-1.62,a1:1.62,na:30,nt:3,rep:3,v0:.1+i*.2,v1:.35+i*.2,y0:a=>1.285-i*.062-.03*cos(a),y1:a=>1.205-i*.062-.052*Math.exp(-((a/.3)**2)),off:(t,a)=>.003+.013*t+.008*Math.exp(-((a/.12)**2)),r:.0036});
  // belt with a crowned medallion
  plate(o.body,T,{a0:0,a1:PI*2+.001,na:40,nt:2,m:lea,y0:1.112,y1:1.066,off:.016,top:1,r:.0034},gold);
  {const z=.176,y=1.088;const d=new THREE.CylinderGeometry(.043,.05,.016,18);d.rotateX(PI/2);put(o.body,gold,d,O(V(0,y,z)));const r=new THREE.TorusGeometry(.046,.005,6,22);put(o.body,edge,r,O(V(0,y,z+.006)));for(let i=0;i<8;i++){const a=i/8*PI*2;horn(o.body,edge,V(sin(a)*.044,y+cos(a)*.044,z),V(sin(a),cos(a),.1),.026,.006,4)}const e=new THREE.OctahedronGeometry(.017);put(o.body,core,e,O(V(0,y,z+.012),1,null,V(1,1.3,.6)))}
  // skirts of plates on the hips, open in front and behind for the cloth
  for(const q of[-1,1])for(let i=0;i<4;i++){const c=q*PI/2,w=.98-i*.05;plate(o.body,T,{a0:c-w,a1:c+w,na:20,nt:4,rep:2,v0:.05+i*.2,v1:.3+i*.2,y0:1.078-i*.05,y1:a=>.99-i*.052-.016*Math.abs(cos((a-c)*3)),off:(t,a)=>.012+i*.008+.02*t,r:.0038})}
  // ---- the cowl: heavy torn wool on the shoulders, a brooch and chains
  {const na=72,nt=9,pos=[],uv=[],ix=[],R=(a,t)=>{const fold=.012*sin(a*5+1.3*sin(a*2))+.008*sin(a*11+t*3),rx=.098+.142*Math.pow(t,.85)+fold*(1-.4*t),rz=.1+.085*Math.pow(t,.7)+fold*.8,rag=t>.99?.022*Math.abs(sin(a*17))+.03*Math.abs(sin(a*6.3+.7)):0,y=1.752-.165*Math.pow(t,1.7)+.014*sin(t*9+a*3)*(1-t)-rag-.03*t*Math.pow(Math.abs(cos(a)),3);return V(sin(a)*rx,y,cos(a)*rz-.012)};
    for(let j=0;j<=nt;j++)for(let i=0;i<=na;i++){const p=R(i/na*PI*2,j/nt);pos.push(p.x,p.y,p.z);uv.push(i/na,j/nt)}for(let j=0;j<nt;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i;ix.push(a,a+na+1,a+1,a+1,a+na+1,a+na+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();put(o.body,wool,g);
    // tufts of black fur along the edge
    let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){const a=rnd()*PI*2,t=.35+rnd()*.65,p=R(a,t*.985),h=.032+rnd()*.045,c=new THREE.ConeGeometry(.006+rnd()*.007,h,4);c.translate(0,h/2,0);put(o.body,wool,c,O(p,1,V(sin(a)*(.8+rnd()*.5),-.55-rnd()*.6+(1-t)*.8,cos(a)*(.7+rnd()*.5))))}
    const b=V(-.088,1.602,.148),n=V(-.25,.35,1);const d=new THREE.CylinderGeometry(.027,.033,.012,20);put(o.body,gold,d,O(b,1,n));const t1=new THREE.TorusGeometry(.03,.0042,6,22);t1.rotateX(PI/2);put(o.body,edge,t1,O(b,1,n));const t2=new THREE.TorusGeometry(.016,.003,5,16);t2.rotateX(PI/2);t2.translate(0,.007,0);put(o.body,edge,t2,O(b,1,n));const e=new THREE.OctahedronGeometry(.01);e.translate(0,.009,0);put(o.body,core,e,O(b,1,n));
    for(const k of[0,1])put(o.body,gold,tube([V(-.07,1.59,.165),V(-.02,1.555-k*.022,.186),V(.045,1.555-k*.022,.186),V(.1,1.6,.16)],.0032,false))}
  // ---- the arms
  for(const [arm,R,q] of[[o.armR,ROWS.armR,-1],[o.armL,ROWS.armL,1]]){const c=q*PI/2;
    // dragon-winged shoulders: four plates, each edge drawn into claws
    for(let i=0;i<4;i++){const w=1.75-i*.16,cusp=a=>Math.pow(Math.abs(cos((a-c)*2.6)),2.2);plate(arm,R,{a0:c-w,a1:c+w,na:44,nt:6,rep:2,v0:.04+i*.22,v1:.28+i*.22,y0:1.752-i*.072,y1:a=>1.655-i*.07-.03*cusp(a),off:(t,a)=>.002+(.012+.024*cusp(a))*t*t+.01*sin(t*PI)+(i?0:.004),top:!i,r:.0044});
      if(i<3)for(const k of[-1,0,1]){const a=c+k*PI/2.6,y=1.632-i*.07,p=at(R,y);horn(arm,edge,V((p.x0+p.x1)/2+sin(a)*((p.x1-p.x0)/2+.03),y,p.z+cos(a)*(p.rz+.03)),V(sin(a)*1.1,.15-.25*i+(k?0:.35),cos(a)*.9),(k?.058:.075)-i*.008,.0085)}}
    // a raised blade guards the neck
    {const g=[],n=9;for(let i=0;i<=n;i++){const a=-1.15+2.3*i/n;g.push([V(q*(.135+.012*cos(a)),1.735-.05*(1-cos(a)),sin(a)*.115),V(q*(.118-.012*cos(a)),1.735-.05*(1-cos(a))+.075*Math.pow(cos(a*1.1),1),sin(a)*.128)])}const pos=[],uv=[],ix=[];g.forEach(([a,b],i)=>{pos.push(a.x,a.y,a.z,b.x,b.y,b.z);uv.push(.52+.45*i/n,.2,.52+.45*i/n,.32);if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();const b=origin(arm),mv=new THREE.Matrix4().makeTranslation(-b.x,-b.y,-b.z);put(arm,steel,G,mv);put(arm,edge,tube(g.map(x=>x[1]),.0045,false),mv)}
    for(let i=0;i<2;i++)plate(arm,R,{a0:0,a1:PI*2+.001,na:22,nt:2,rep:4,v0:.3,v1:.5,y0:1.46-i*.045,y1:1.4-i*.045,off:t=>.003+.01*t,r:.003});
    const J=arm.joint,bk=q*2.2;
    plate(J,R,{a0:bk-1.5,a1:bk+1.5,na:22,nt:7,rep:2,v0:.1,v1:.5,y0:a=>1.405+.012*cos(a-bk),y1:a=>1.262-.02*cos(a-bk),off:(t,a)=>.004+.026*sin(t*PI)*(.6+.4*cos(a-bk)),top:1,r:.0042});
    {const y=1.335,p=at(R,y);for(const [da,h,ry] of[[0,.085,.05],[-.75,.055,.2],[.75,.055,.2]])horn(J,edge,V((p.x0+p.x1)/2+sin(bk+da)*((p.x1-p.x0)/2+.024),y,p.z+cos(bk+da)*(p.rz+.024)),V(sin(bk+da),ry+.35,cos(bk+da)),h,.0125)}
    plate(J,R,{a0:0,a1:PI*2+.001,vine:1,na:30,nt:9,v0:.25,v1:.85,y0:a=>1.262+.03*Math.max(0,cos(a-c)),y1:1.012,off:(t,a)=>.005+.018*Math.pow(1-t,3)+.013*Math.pow(t,5)+.009*Math.exp(-((Math.atan2(sin(a-c),cos(a-c))/.2)**2)),top:1,r:.0042});
    for(let i=0;i<3;i++){const y=1.215-i*.058,p=at(R,y);horn(J,edge,V((p.x0+p.x1)/2+q*((p.x1-p.x0)/2+.008),y,p.z-.01),V(q,.95,-.25),.07-i*.01,.0088,4)}}
  // ---- the legs
  for(const [leg,R,q] of[[o.legR,ROWS.legR,-1],[o.legL,ROWS.legL,1]]){const c=q*.55,J=leg.joint;
    for(let i=0;i<3;i++)plate(leg,R,{a0:c-1.3+i*.06,a1:c+1.3-i*.06,vine:i===0,na:24,nt:5,rep:i?2:1,v0:i?.1+i*.2:.05,v1:i?.4+i*.2:.4,y0:.872-i*.085,y1:a=>.74-i*.078-.03*Math.exp(-(((a-c)/.4)**2)),off:(t,a)=>.005+.018*t+.01*Math.exp(-(((a-c)/.1)**2)),r:.0042});
    plate(J,R,{a0:-1.35,a1:1.35,na:22,nt:8,rep:2,v0:.1,v1:.5,y0:a=>.625+.022*cos(a),y1:a=>.462-.022*cos(a),off:(t,a)=>.004+.03*sin(t*PI)*(.55+.45*cos(a))+.008*Math.exp(-((a/.1)**2)),top:1,r:.0046});
    {const p=at(R,.55),x=(p.x0+p.x1)/2;horn(J,edge,V(x,.56,p.z+p.rz+.026),V(0,.75,1),.075,.014);for(const [dy,dz,h] of[[.03,.35,.06],[0,0,.07],[-.03,-.35,.06]])horn(J,edge,V(x+q*((p.x1-p.x0)/2+.014),.545+dy,p.z+.02+dz*.05),V(q,.35+dy*6,dz),h,.011,4)}
    plate(J,R,{a0:-1.95,a1:1.95,vine:1,na:28,nt:10,v0:.1,v1:.9,y0:a=>.452+.03*Math.exp(-((a/.4)**2)),y1:a=>.142-.02*cos(a),off:(t,a)=>.007+.02*Math.exp(-((a/.13)**2))*(1-.35*t)+.013*Math.pow(t,6)+.008*Math.pow(1-t,4),top:1,r:.0044});
    plate(J,R,{a0:PI-1.3,a1:PI+1.3,na:12,nt:5,rep:2,v0:.2,v1:.8,y0:.42,y1:.15,off:.006,r:.0034});
    // jointed plates of the boot
    const F=at(R,.06),fx=(F.x0+F.x1)/2,b=origin(J),mv=new THREE.Matrix4().makeTranslation(-b.x,-b.y,-b.z),z0=F.z+.01;for(let i=0;i<5;i++){const z=z0+i*.031,w=.079-i*.0075,h=.125-i*.019,A=(k,d)=>{const a=-1.57+3.14*k/12;return V(fx+q*i*.006+sin(a)*(w+d),.012+cos(a)*(h+d),z+d*2+.012*cos(a))},pos=[],uv=[],ix=[];for(let k=0;k<=12;k++){const a=A(k,.002),e=A(k,.009);e.z+=.03;pos.push(a.x,a.y,a.z,e.x,e.y-.012,e.z);uv.push(.52+.45*k/12,.5,.52+.45*k/12,.62);if(k<12){const n=k*2;ix.push(n,n+1,n+2,n+2,n+1,n+3)}}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();put(J,steel,G,mv);put(J,edge,tube([...Array(13)].map((_,k)=>{const e=A(k,.009);e.z+=.03;e.y-=.012;return e}),.0036,false),mv)}
    {const t=new THREE.ConeGeometry(.043,.1,8);t.scale(1,1,.62);t.rotateX(PI/2);put(J,steel,t,new THREE.Matrix4().makeTranslation(fx+q*.03-b.x,.03-b.y,z0+.19-b.z))}}
  // ---- the helm: a black slit between real plates
  {const H=o.head,sl=a=>.02*Math.min(1.2,Math.abs(a));
    plate(H,Hd,{m:dark,a0:-1.05,a1:1.05,na:20,nt:2,y0:a=>1.9+sl(a),y1:a=>1.835+sl(a),off:.004},null);plate(H,Hd,{m:dark,a0:-.2,a1:.2,na:8,nt:4,y0:1.86,y1:1.69,off:.005},null);
    plate(H,Hd,{a0:-1.55,a1:1.55,vine:1,na:36,nt:6,v0:.3,v1:.55,y0:1.965,y1:a=>1.879+sl(a)-.034*Math.exp(-((a/.1)**2)),off:(t,a)=>.012+.009*t*t+.012*Math.exp(-((a/.07)**2)),r:.0038});
    for(const q of[-1,1])plate(H,Hd,{a0:q>0?.1:-1.72,a1:q>0?1.72:-.1,na:26,nt:9,v0:.08,v1:.92,y0:a=>1.849+sl(a),y1:a=>1.705-.045*Math.exp(-(((Math.abs(a)-.1)/.35)**2))+.012*Math.abs(a),off:(t,a)=>.012+.02*Math.exp(-(((Math.abs(a)-.1)/.3)**2))*(.35+t*.85)+.012*t*t,top:1,r:.0038});
    plate(H,Hd,{a0:1.5,a1:PI*2-1.5,na:26,nt:5,rep:2,v0:.1,v1:.5,y0:1.96,y1:1.775,off:(t)=>.008+.006*t,r:.0036});plate(H,Hd,{a0:1.6,a1:PI*2-1.6,na:24,nt:3,rep:2,v0:.5,v1:.7,y0:1.8,y1:1.727,off:t=>.012+.034*t*t,r:.0036});
    for(const q of[-1,1])for(let i=0;i<5;i++){const a=q*(.42+i*.13),y=1.775-(i%2)*.012,p=at(Hd,y),s=new THREE.BoxGeometry(.0045,.034,.006),m=new THREE.Matrix4().makeRotationY(a).setPosition(sin(a)*((p.x1-p.x0)/2+.031-.004*i),y-1.72,p.z+cos(a)*(p.rz+.03-.003*i));put(H,dark,s,m)}
    // the crown: a forged band and tall thorned spires
    plate(H,Hd,{a0:0,a1:PI*2+.001,na:48,nt:3,rep:6,v0:.05,v1:.2,y0:a=>1.992+.012*Math.abs(cos(a*6)),y1:1.94,off:t=>.022-.004*t,top:1,r:.0046},gold);
    for(let i=0;i<12;i++){const a=i/12*PI*2,big=i%2===0,h=i===0?.3:big?[.235,.215,.25,.2,.25,.215][i/2]:.125,x=sin(a)*.128,z=cos(a)*.14-.002,d=V(sin(a)*.2,1,cos(a)*.17),c=new THREE.CylinderGeometry(.0012,.0145,h,4,6);c.rotateY(PI/4);c.scale(1,1,.62);c.translate(0,h/2,0);const p=c.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/h,w=1+.55*Math.exp(-(((y-.3)/.09)**2))-.25*Math.exp(-(((y-.16)/.08)**2));p.setX(k,p.getX(k)*w);p.setZ(k,p.getZ(k)*w)}c.computeVertexNormals();c.applyMatrix4(new THREE.Matrix4().makeRotationY(a));const M=O(V(x,1.985-1.72,z),1,d);put(H,edge,c,M);
      if(big)for(const s of[-1,1])for(const [hy,l] of[[.3,.045],[.5,.03]]){const t=new THREE.ConeGeometry(.0052,l,4);t.translate(0,l/2,0);t.applyMatrix4(O(V(0,h*hy,0),1,V(s*cos(a),.95,-s*sin(a))));put(H,edge,t,M)}}
    const e=new THREE.OctahedronGeometry(.0135);put(H,core,e,O(V(0,1.966-1.72,.158),1,null,V(.9,1.5,.7)));for(let i=0;i<6;i++){const a=(i+.5)/6*PI*2,s=new THREE.SphereGeometry(.0055,6,5);put(H,gold,s,O(V(sin(a)*.131,1.966-1.72,cos(a)*.142)))}}
  // ---- heat that shows between the plates
  const ring=(bone,x,y,z,rx,rz,r=.006)=>{const t=new THREE.TorusGeometry(1,r/rx,5,26);t.rotateX(PI/2);t.scale(rx,rx,rz);const b=origin(bone);put(bone,core,t,new THREE.Matrix4().makeTranslation(x-b.x,y-b.y,z-b.z))};
  ring(o.body,0,1.128,.006,.182,.152,.005);for(const [a,R,q] of[[o.armR,ROWS.armR,-1],[o.armL,ROWS.armL,1]]){const p=at(R,1.43),k=at(R,1.262);ring(a,(p.x0+p.x1)/2,1.425,p.z,(p.x1-p.x0)/2+.002,p.rz+.002);ring(a.joint,(k.x0+k.x1)/2,1.268,k.z,(k.x1-k.x0)/2+.003,k.rz+.003)}
  for(const [l,R] of[[o.legR,ROWS.legR],[o.legL,ROWS.legL]]){const p=at(R,.455);ring(l.joint,(p.x0+p.x1)/2,.458,p.z,(p.x1-p.x0)/2+.003,p.rz+.003)}
  for(const [bone,ms] of B)for(const [m,l] of ms){const G=mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}));const h=new THREE.Mesh(G,m);h.castShadow=lite?m===steel&&(bone===o.head||bone===o.armL||bone===o.armR):m!==core;h.receiveShadow=m!==core;bone.add(h)}
  o.core=core;return{steel,edge,gold,lea,core}}
// one mesh for every material of a bone: fewer calls to the video card
export function fuse(bone,keep){const by=new Map();for(const c of[...bone.children])if(c.isMesh&&!c.children.length&&!keep.has(c)&&!Array.isArray(c.material)){(by.get(c.material)||by.set(c.material,[]).get(c.material)).push(c)}
  for(const [m,l] of by){if(l.length<2)continue;const G=mergeGeometries(l.map(c=>{c.updateMatrix();const g=(c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone()).applyMatrix4(c.matrix);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g}));if(!G)continue;const h=new THREE.Mesh(G,m);h.castShadow=l[0].castShadow;for(const c of l)bone.remove(c);bone.add(h)}}
// ===== the sword: a diamond blade with a deep fuller, runes that smoulder in it, a thorned guard
export function forgeSword(mt){const sw=new THREE.Group(),L=1.24,S=26,pos=[],uv=[],ix=[];
  const W=t=>t<.03?.05+.012*(t/.03):t<.86?.062-.016*t:(.048)*(1-Math.pow((t-.86)/.14,1.35)),nick=t=>.0022*Math.max(0,sin(t*173)*sin(t*61+1)-.55);
  for(let j=0;j<=S;j++){const t=j/S,w=Math.max(.0006,W(t)-nick(t)),e=.013*(1-.45*t)*(t>.97?(1-t)/.03:1),fu=t<.72?w*.3:w*.3*Math.max(0,1-(t-.72)/.06),d=t<.72?.55:.55+.45*Math.min(1,(t-.72)/.06),y=.17+t*L;
    // around the blade: edge, bevel, lip of the fuller, floor of the fuller, and back on the other face
    for(const [x,z] of[[-w,0],[-w*.55,e*.8],[-fu,e],[-fu*.8,e*d],[fu*.8,e*d],[fu,e],[w*.55,e*.8],[w,0],[w*.55,-e*.8],[fu,-e],[fu*.8,-e*d],[-fu*.8,-e*d],[-fu,-e],[-w*.55,-e*.8],[-w,0]]){pos.push(x,y,z);uv.push(.75+x*1.6,.02+t*.96)}}
  const n=15;for(let j=0;j<S;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
  const cv=document.createElement('canvas');cv.width=64;cv.height=1024;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,64,1024);c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='square';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<13;i++){const y=90+i*66;c.shadowColor='#f40';c.shadowBlur=9;c.beginPath();c.moveTo(32,y);c.lineTo(32,y+42);const k=1+Math.floor(r()*3);for(let q=0;q<=k;q++){const h=y+r()*36,d=r()<.5?-1:1;c.moveTo(32,h);c.lineTo(32+d*15,h+(r()-.4)*22);if(r()<.4)c.lineTo(32+d*2,h+16)}c.stroke()}
  const rt=new THREE.CanvasTexture(cv);rt.colorSpace=THREE.SRGBColorSpace;const rune=new THREE.MeshBasicMaterial({map:rt,color:0xff4a18,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
  const blade=rimmed(new THREE.MeshStandardMaterial({map:mt.steel.map,normalMap:mt.steel.normalMap,color:0xffffff,metalness:.95,roughness:.3,envMapIntensity:1.9,emissive:0x2a2e38}),0x3a4860,2.6);blade.normalScale.set(.5,.5);
  const add=(G,m,x=0,y=0,z=0)=>{const h=new THREE.Mesh(G,m);h.position.set(x,y,z);sw.add(h);return h};add(g,blade);for(const z of[1,-1]){const p=new THREE.PlaneGeometry(.044,.86);const h=add(p,rune,0,.64,z*.0088);if(z<0)h.rotation.y=PI}
  // guard: two arms that dip towards the blade and end in claws
  for(const q of[-1,1]){const cu=new THREE.CatmullRomCurve3([V(0,.155,0),V(q*.06,.15,0),V(q*.125,.165,0),V(q*.165,.205,0),V(q*.172,.25,0)]),T=new THREE.TubeGeometry(cu,14,.017,6,false),p=T.attributes.position;for(let i=0;i<p.count;i++){const k=Math.min(1,Math.abs(p.getX(i))/.172),c0=cu.getPoint(Math.min(1,k*.92)),w=1-.8*Math.pow(k,2.2);p.setY(i,c0.y+(p.getY(i)-c0.y)*w);p.setZ(i,p.getZ(i)*w*.85)}T.computeVertexNormals();add(T,mt.edge);const th=new THREE.ConeGeometry(.0075,.05,5);const a=add(th,mt.edge,q*.1,.135,0);a.rotation.z=q*2.7;const b=add(new THREE.ConeGeometry(.007,.045,5),mt.gold,q*.062,.185,0);b.rotation.z=-q*.35}
  add(new THREE.OctahedronGeometry(.034),mt.gold,0,.158,0).scale.set(1,1.25,.75);add(new THREE.OctahedronGeometry(.0165),mt.core,0,.158,.021);add(new THREE.OctahedronGeometry(.0165),mt.core,0,.158,-.021);
  add(new THREE.CylinderGeometry(.0165,.0185,.27,8),mt.lea,0,.005,0);for(let i=0;i<9;i++){const t=add(new THREE.TorusGeometry(.0185,.0028,4,10),i%4===0?mt.gold:mt.lea,0,-.115+i*.03,0);t.rotation.set(PI/2+.22,0,0)}
  add(new THREE.SphereGeometry(.026,10,8),mt.edge,0,-.152,0).scale.y=.8;for(let i=0;i<5;i++){const a=i/5*PI*2,t=add(new THREE.ConeGeometry(.0065,.036,4),mt.gold,sin(a)*.021,-.166,cos(a)*.021);t.rotation.set(-cos(a)*-2.4,0,sin(a)*2.4)}add(new THREE.OctahedronGeometry(.017),mt.core,0,-.178,0);
  fuse(sw,new Set());sw.rune=rune;return sw}
