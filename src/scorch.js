// ===== the burnt earth behind the leap of the king: a ragged strip that glows in its cracks, goes out from its beginning and grows over again.
// It lies on the ground as the ground is, on grass it takes the grass with it, on stone it is only soot, in snow a melted track
import * as THREE from 'three';
const {sin,cos,min,max,hypot,random}=Math,N=4,NX=4,NL=34,LIFE=7.5,W=.56;
const VS='attribute vec2 q;attribute float b;varying vec2 vQ;varying float vB;void main(){vQ=q;vB=b;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);/* in the battle for the castle the whole scene is moved to its place on the island */}';
const FS=`uniform float t,L,sd,kind;varying vec2 vQ;varying float vB;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=vec2(vQ.y*2.1+sd,vQ.x*1.5);float n=.6*vn(p)+.4*vn(p*2.7+5.),age=max(0.,t-vB);
 float e=abs(vQ.x)+(n-.5)*.85+.9*(1.-clamp(min(vQ.y/1.5,(L-vQ.y)/1.1),0.,1.));if(e>1.)discard;
 vec2 w=vec2(vQ.y*3.3+sd,vQ.x*2.1);w+=1.9*vec2(vn(w*.8+3.),vn(w*.8+17.));float c=.68*vn(w)+.32*vn(w*2.9+9.),pt=smoothstep(.34,.66,vn(w*.55+31.));
 float m=1.-smoothstep(.6,.96,e),fade=1.-smoothstep(4.2,${LIFE.toFixed(1)},age+n*.8),st=step(.5,kind)*(1.-step(1.5,kind)),sn=step(1.5,kind);
 float cr=pow(1.-abs(2.*c-1.),11.)*m*(.25+.75*pt),rim=smoothstep(.45,.72,e)*(1.-smoothstep(.72,.96,e)),fl=.82+.18*sin(t*11.+vQ.y*6.+c*9.);
 float ho=(cr*1.15*exp(-age*.8)+rim*(.18+.5*pt)*exp(-age*2.1)+m*.34*exp(-age*8.))*fl*(1.-.55*st-.85*sn);
 vec3 g=mix(vec3(1.,.13,.015),vec3(1.,.55,.16),clamp(ho*.9,0.,1.))*ho*1.9;float a=m*fade*(.78+.22*n)*(1.-.45*st-.3*sn);
 vec3 d=mix(vec3(.012,.009,.007),vec3(.05,.036,.026),sn);gl_FragColor=vec4(d*a+g*fade,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// H(x,z): the height of the ground, U: what the grass is told, at(): how far the field lies from the island, puff/fx: smoke, sparks(p,n)
export function makeScorch({scene,H,U,at,puff,fx,sparks,lite,off}){const all=[];let cur=null,T=0,smoke=0;const v=new THREE.Vector3(),IX=[];for(let l=0;l<NL;l++)for(let x=0;x<NX;x++){const i=l*(NX+1)+x;IX.push(i,i+NX+1,i+1,i+1,i+NX+1,i+NX+2)}
 function make(){const g=new THREE.BufferGeometry(),n=(NX+1)*(NL+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('b',new THREE.BufferAttribute(new Float32Array(n),1));g.setIndex(IX);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:{value:0},L:{value:1},sd:{value:0},kind:{value:0}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.userData.own=1;scene.add(m);return{m,P:[],end:0,t0:0}}
 // the strip is laid anew along the whole path while he flies: at most a dozen points
 function lay(o){const P=o.P,g=o.m.geometry,p=g.attributes.position,q=g.attributes.q,b=g.attributes.b,L=P[P.length-1][3];o.m.material.uniforms.L.value=max(.01,L);let k=1;
  for(let l=0;l<=NL;l++){const s=L*l/NL;while(k<P.length-1&&P[k][3]<s)k++;const A=P[k-1],B=P[k],d=max(1e-4,B[3]-A[3]),u=min(1,max(0,(s-A[3])/d)),x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u,nx=(B[1]-A[1])/d,nz=-(B[0]-A[0])/d,bt=A[2]+(B[2]-A[2])*u;
   for(let i=0;i<=NX;i++){const e=i/NX*2-1,j=l*(NX+1)+i,X=x+nx*e*W,Z=z+nz*e*W;p.setXYZ(j,X,H(X,Z)+.055,Z);q.setXY(j,e,s);b.setX(j,bt)}}p.needsUpdate=q.needsUpdate=b.needsUpdate=true;o.m.visible=L>.3}
 return{
  // he is here now, on the ground, in a leap; kind: 0 earth, 1 stone, 2 snow
  burn(x,z,kind=0){if(!cur){cur=all.find(o=>!o.m.visible)||(all.length<N?(all.push(make()),all[all.length-1]):all.slice().sort((a,b)=>a.t0-b.t0)[0]);cur.P=[[x,z,T,0]];cur.t0=T;cur.m.visible=false;cur.m.material.uniforms.kind.value=kind;cur.m.material.uniforms.sd.value=random()*50;return}
   const l=cur.P[cur.P.length-1],d=hypot(x-l[0],z-l[1]);if(d<.3)return;cur.P.push([x,z,T,l[3]+d]);lay(cur)},
  stop(){if(cur&&cur.P.length<2)cur.m.visible=false;cur=null},
  step(dt){if(!all.length)return;if(off()){this.clear();return}T+=dt;const K=U&&U.uBurnK.value,o0=at();for(let i=0;i<N;i++){const o=all[i];let k=0;if(o&&o.m.visible){const age=T-o.t0;o.m.material.uniforms.t.value=T;if(age>LIFE+.5&&o!==cur)o.m.visible=false;else{k=min(1,age*9)*min(1,max(0,(LIFE-age)/2.2));if(o.m.material.uniforms.kind.value)k*=.5;const A=o.P[0],B=o.P[o.P.length-1];if(U)U.uBurn.value[i].set(A[0]+o0[0],A[1]+o0[1],B[0]+o0[0],B[1]+o0[1]);
     if(age<2.6&&(smoke-=dt)<0){smoke=lite()?.3:.12;const s=random(),p=o.P[min(o.P.length-1,random()*o.P.length|0)],x=p[0]+(random()-.5)*.8,z=p[1]+(random()-.5)*.8;v.set(x,H(x,z)+.15,z);fx.push({o:puff(v,o.m.material.uniforms.kind.value>1.5?0xd8dce0:0x1c1816,.25+.3*s,.34),t:.7+.6*random(),s:.9,mat:1,v:new THREE.Vector3((random()-.5)*.3,.7+.5*random(),(random()-.5)*.3)});if(age<1.1&&!lite()&&o.m.material.uniforms.kind.value<1.5)sparks(v,1)}}}
    if(K)K.setComponent(i,k)}},
  clear(){cur=null;for(const o of all)o.m.visible=false;if(U)U.uBurnK.value.set(0,0,0,0)}}}
