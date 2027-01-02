// ===== what stands behind walls, houses and mountains is not drawn. The card itself is asked: after the picture is done, the boxes round the things are tried against its depth,
// and the answer comes a frame or two later, without any wait. Whoever is not seen twice in a row is left out of the picture (his shadow stays), and his box is asked again in every second frame.
// Nothing pops out from behind a corner: the faster the camera goes, the wider the boxes are, and whatever comes in from the side of the screen is always drawn first and asked later
import * as THREE from 'three';
export function makeHidden(R,scene,cam){const gl=R.getContext();if(!gl.createQuery)return null;
  const ASK=gl.ANY_SAMPLES_PASSED_CONSERVATIVE,DONE=gl.QUERY_RESULT_AVAILABLE,RES=gl.QUERY_RESULT;
  const geo=new THREE.BoxGeometry(2,2,2),mat=new THREE.RawShaderMaterial({uniforms:{},vertexShader:'precision highp float;attribute vec3 position;uniform mat4 bM,bV;void main(){gl_Position=bV*(bM*vec4(position,1.));}',fragmentShader:'precision lowp float;void main(){gl_FragColor=vec4(0.);}',transparent:true,depthWrite:false,colorWrite:false,side:THREE.DoubleSide});
  for(const k of['normal','uv'])geo.deleteAttribute(k);const probe=new THREE.Mesh(geo,mat);probe.frustumCulled=false;probe.renderOrder=1e7;probe.matrixAutoUpdate=false;probe.name='probe';/* the lists that put the world away by its children pass him by */probe.type='Object3D';scene.add(probe);
  const deep=new WeakMap(),api={on:true,n:0,hid:0,asked:0,probe},book=new WeakMap(),free=[],wait=[],eye=new THREE.Vector3(1e9,0,0),VP=new THREE.Matrix4(),M=new THREE.Matrix4(),box=new THREE.Box3(),c=new THREE.Vector3(),e=new THREE.Vector3(),p=new THREE.Vector3();
  let F=0,live=false,now=[],speed=0,locM=null,locV=null,prog=null,shown=0,left=0;
  // only things whose size is known: what the game never leaves out at the side of the screen has no true size
  // A shape that is written anew (the land under his feet) is measured anew. When the game itself has given a wider ball than the points take, they are moved by the card: then the ball counts
  const size=(o,q)=>{const g=o.geometry,a=g.attributes.position,v=a.version+(o.isInstancedMesh?o.instanceMatrix.version*1e3+o.count*1e7:0);if(q.g===g&&q.v===v)return;q.g=g;q.v=v;let s=g.boundingSphere;
    if(o.isInstancedMesh){const was=g.boundingBox;g.boundingBox=null;o.computeBoundingBox();g.boundingBox=was;box.copy(o.boundingBox);s=o.boundingSphere}else if(!o.isSkinnedMesh&&!o.morphTargetInfluences)box.setFromBufferAttribute(a);else{s=o.boundingSphere||s;if(!s){g.computeBoundingSphere();s=g.boundingSphere}box.makeEmpty()}
    box.getCenter(q.c);box.getSize(q.e).multiplyScalar(.5);if(s&&(box.isEmpty()||s.radius>q.e.length()*1.03+.01||s.center.distanceTo(q.c)>s.radius*.3+.01)){q.c.copy(s.center);q.e.setScalar(s.radius*(box.isEmpty()?1.15:1))}};
  const entry=o=>{let q=null;if(o.isMesh&&o.frustumCulled&&!o.isBatchedMesh&&!o.geometry.isInstancedBufferGeometry&&!(o.material.isShaderMaterial&&!o.geometry.boundingSphere)&&o.geometry.attributes.position)q={o,c:new THREE.Vector3(),e:new THREE.Vector3(),g:null,v:-1,f:-9,t:-9,n:0,hid:false,ask:null};book.set(o,q);return q};
  const full=R.renderBufferDirect;R.renderBufferDirect=function(k,s,g,m,o,gr){if(live&&k===cam&&s!==null){let q=book.get(o);if(q===undefined)q=entry(o);if(q){if(q.f!==F){/* he was not in the picture a frame ago: seen until the card says otherwise */if(q.f!==F-1){q.hid=false;q.n=0}q.f=F;now.push(q);if(q.hid&&F-q.t<10)left++;else shown++}if(q.hid&&F-q.t<10)return}}return full.call(this,k,s,g,m,o,gr)};
  // the picture of the game begins: the answers that have come are read
  api.begin=()=>{if(!api.on)return;F++;now=[];shown=left=0;live=true;p.setFromMatrixPosition(cam.matrixWorld);const d=eye.distanceTo(p);eye.copy(p);const jump=d>5;speed=Math.max(jump?0:d,speed*.8);
    for(let i=wait.length;i--;){const q=wait[i];if(gl.getQueryParameter(q.ask,DONE)){const r=gl.getQueryParameter(q.ask,RES);free.push(q.ask);q.ask=null;if(r||jump){q.n=0;q.hid=false}else if(++q.n>(speed<.02?1:5))q.hid=true;wait[i]=wait[wait.length-1];wait.pop()}else if(jump||F-q.t>8){q.hid=false;q.n=0;/* a card that never answers is not asked any more */if(F-q.t>240)api.on=false}}if(jump)api.jump=F};
  api.end=()=>{live=false;api.n=shown;api.hid=left};
  const cols=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
  probe.onAfterRender=(r,s,k)=>{if(!live||k!==cam)return;const P=R.properties.get(mat).currentProgram;if(!P)return;if(prog!==P.program){prog=P.program;locM=gl.getUniformLocation(prog,'bM');locV=gl.getUniformLocation(prog,'bV')}
    gl.uniformMatrix4fv(locV,false,VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements);/* how fine the depth of this picture is: far away a coarse one cannot tell a box from the thing in it */const tg=R.getRenderTarget()||R;let fine=deep.get(tg);if(!fine)deep.set(tg,fine=cam.near*2**Math.min(24,Math.max(15,gl.getParameter(gl.DEPTH_BITS)||16)));let n=0;const a=Math.min(.6,speed*.7),calm=speed<.02?3:2,near=cam.near*2;
    for(let i=0,L=now.length,j=F*37%(L||1);i<L&&n<220;i++){const q=now[(i+j)%L],o=q.o;if(q.ask||F-q.t<(q.hid?calm:q.n?2:7))continue;size(o,q);const W=o.matrixWorld.elements;c.copy(q.c).applyMatrix4(o.matrixWorld);p.setFromMatrixPosition(cam.matrixWorld).sub(c);const dist=p.length(),step=dist*dist/fine,room=.2+dist*(.015+a)+step*3;let out=false;
      for(let x=0;x<3;x++){const v=cols[x].fromArray(W,x*4),l=v.length()||1e-6,h=q.e.getComponent(x)+room/l;e.setComponent(x,h);if(Math.abs(p.dot(v)/(l*l))>h+near/l)out=true}
      q.t=F;if(!out||step>2.5){q.hid=false;q.n=0;continue}
      const m=M.elements;for(let x=0;x<3;x++){const v=cols[x],h=e.getComponent(x);m[x*4]=v.x*h;m[x*4+1]=v.y*h;m[x*4+2]=v.z*h;m[x*4+3]=0}m[12]=c.x;m[13]=c.y;m[14]=c.z;m[15]=1;
      gl.uniformMatrix4fv(locM,false,m);q.ask=free.pop()||gl.createQuery();gl.beginQuery(ASK,q.ask);gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0);gl.endQuery(ASK);wait.push(q);n++}
    api.asked=n};
  api.full=full;
  // the card lost everything
  api.reset=()=>{free.length=0;for(const q of wait){q.ask=null;q.hid=false;q.n=0}wait.length=0;prog=null;deep.delete(R)};
  return api}
