// ===== the caves behind Solvik: a labyrinth of low passages between chambers, cut out of the rock by one distance function.
// The same function gives the walls, the floor under the elbows, the place for the camera and the shade in the corners
import * as THREE from 'three';
import {Kit,B,C,SP,K,planar,rockTex,rockN,stoneTex,stoneN,woodTex,woodB,flameG,flameM,dotTex,phone} from './world.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,PI,abs,max,min,hypot,sqrt,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
// name: x, z, floor, radius of the chamber, height of its vault
export const NODE={S:[0,0,0,2.9,3.2],A:[6,6.5,-.5,1.9,2],B:[14.5,4,-.2,2.2,2],C:[4.5,17,-1.7,4.6,4.4],D:[-5.5,21.5,-1.2,1.3,1.5],E:[-13,16,-1.6,2.8,2.6],F:[13,23.5,-1.2,1.7,1.8],G:[20.5,17.5,-.7,1.9,2],H:[25.5,9.5,.6,1.8,1.9],I:[28,24.5,-1.9,3.9,3.6],J:[22.5,33.5,-2.2,2,2.3],K:[12,36,-2.5,2,2.2],L:[3.5,31.5,-1.9,1.7,1.7],M:[10.5,46.5,-3,4.4,5],N:[19.5,51.5,-1.3,1.6,2.4]};
// from, to, radius, a bend to the side; cat: the passages people once cut and laid with stone
const WAY=[['S','A',.95,.8],['A','B',.8,-1.4],['A','C',.9,1.6],['C','D',.62,-.8],['D','E',.95,.9],['C','F',.85,-1.2],['F','G',.78,1.1],['G','H',.68,-.9],['G','I',.95,1.5],['I','J',.95,-1,1],['J','K',1.05,.6,1],['K','L',.7,1.1],['L','C',.6,-1.6],['K','M',1.1,-.9,1],['M','N',1.0,.7]];
export const LINKS=WAY.map(w=>[w[0],w[1]]);
const SEG=[],CH=[];for(const k in NODE){const [x,z,y,r,h]=NODE[k];CH.push({x,z,y,r,h,k})}
export const CURVE={};for(const [a,b,r,w,cat] of WAY){const A=NODE[a],D=NODE[b],dx=D[0]-A[0],dz=D[1]-A[1],l=hypot(dx,dz),nx=-dz/l,nz=dx/l,n=6,pt=u=>{const s=sin(u*PI)*w+sin(u*PI*2)*w*.45;return[A[0]+dx*u+nx*s,A[2]+(D[2]-A[2])*sm(u)+.16*sin(u*9+l),A[1]+dz*u+nz*s]};const P=[];for(let i=0;i<=n*2;i++)P.push(pt(i/(n*2)));CURVE[a+b]=P;for(let i=0;i<n;i++){const p=pt(i/n),q=pt((i+1)/n),m=1+.16*sin(i*2.1+l);SEG.push([...p,...q,r*m,cat?1:0])}}
export const EXIT=[25,54.5,1.6];SEG.push([19.5,-1.3,51.5,23,.1,53.4,.95,0],[23,.1,53.4,27.5,2.6,55.6,.9,0]);
const HOLE={x:0,z:0,r:1.15,top:9};
const mx=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25},mn=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
// below zero: air. n: how rough the walls are
const nz_=(x,y,z)=>.5*sin(x*1.7+z*.6)*sin(y*1.9+x*.4)+.32*sin(z*2.9-y*1.3)*sin(x*2.7+1.3)+.2*sin(x*5.1+y*4.3)*sin(z*4.7-x*1.1)+.11*sin(y*9.3+z*3.1)*sin(x*8.7+z*7.9);
export function air(x,y,z,rough=1){let d=9;
 for(const q of CH){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz>(q.r+3)*(q.r+3))continue;const c=q.y+q.h*.42,e=(sqrt((dx*dx+dz*dz)/(q.r*q.r)+((y-c)*(y-c))/(q.h*q.h*.36))-1)*min(q.r,q.h*.6);d=mn(d,mx(e,q.y-y+.05*sin(x*2.3)*sin(z*2.1),.35),.7)}
 for(const s of SEG){const ax=s[0],ay=s[1],az=s[2],bx=s[3]-ax,by=s[4]-ay,bz=s[5]-az,px=x-ax,py=y-ay,pz=z-az;const t=cl((px*bx+pz*bz)/(bx*bx+bz*bz)),r=s[6],cx=px-bx*t,cz=pz-bz*t,h=cx*cx+cz*cz;if(h>(r+2.4)*(r+2.4))continue;const fy=ay+by*t,cy=fy+r*.62;let e;if(s[7]){const u=max(sqrt(h)-r*.92,abs(y-fy-r*.95)-r*.95);const v=sqrt(h+max(0,y-fy-r*1.1)*max(0,y-fy-r*1.1))-r*.92;e=max(min(u,9),v)}else e=sqrt(h+(y-cy)*(y-cy)*1.12)-r;d=mn(d,mx(e,fy-y,.22),.55)}
 {const dx=x-HOLE.x,dz=z-HOLE.z,h=hypot(dx,dz);if(h<4&&y>1.2){const e=max(h-HOLE.r*(1.05+.14*sin(y*1.7)+.1*sin(Math.atan2(dx,dz)*3+y)),1.2-y);d=mn(d,e,.8)}}
 if(rough&&d>-1.6&&d<1.6)d+=nz_(x,y,z)*.17*rough*(y<floorAt(x,z)+.12?.25:1);return d}
let fa=[0,0,0];
// height of the bare floor at a place: the lowest passage or chamber that covers it
export function floorAt(x,z){let b=1e9,f=0;for(const q of CH){const e=hypot(x-q.x,z-q.z)-q.r;if(e<b){b=e;f=q.y}}for(const s of SEG){const bx=s[3]-s[0],bz=s[5]-s[2],px=x-s[0],pz=z-s[2],t=cl((px*bx+pz*bz)/(bx*bx+bz*bz)),e=hypot(px-bx*t,pz-bz*t)-s[6];if(e<b-.05){b=e;f=s[1]+(s[4]-s[1])*t}}return f}
export function floorY(x,z,y0){let y=y0;for(let i=0;i<26;i++){const d=air(x,y,z,.25);if(d>-.03)return y;y-=max(.04,min(.3,-d*.7))}return y}
// ---- the mesh: one vertex in every cell that the wall crosses
function nets(x0,y0,z0,nx,ny,nz,c){const F=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){for(let j=0;j<ny;j++)F[I(i,j,k)]=air(x0+i*c,y0+j*c,z0+k*c)}
 const id=new Int32Array(nx*ny*nz).fill(-1),P=[],T=[];const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],co=q=>[q&1,q>>1&1,q>>2&1];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const f=[];for(let q=0;q<8;q++){const [a,b,d]=co(q),v=F[I(i+a,j+b,k+d)];f.push(v);if(v<0)m|=1<<q}if(!m||m===255)continue;let X=0,Y=0,Z=0,n=0;for(const [a,b] of E){if((m>>a&1)===(m>>b&1))continue;const t=f[a]/(f[a]-f[b]),p=co(a),q=co(b);X+=p[0]+(q[0]-p[0])*t;Y+=p[1]+(q[1]-p[1])*t;Z+=p[2]+(q[2]-p[2])*t;n++}id[I(i,j,k)]=P.length/3;P.push(x0+(i+X/n)*c,y0+(j+Y/n)*c,z0+(k+Z/n)*c)}
 const quad=(a,b,d,e,f)=>{if(a<0||b<0||d<0||e<0)return;f?T.push(a,d,b,a,e,d):T.push(a,b,d,a,d,e)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[I(i,j,k)]<0;if(s!==F[I(i+1,j,k)]<0)quad(id[I(i,j-1,k-1)],id[I(i,j,k-1)],id[I(i,j,k)],id[I(i,j-1,k)],s);if(s!==F[I(i,j+1,k)]<0)quad(id[I(i-1,j,k-1)],id[I(i-1,j,k)],id[I(i,j,k)],id[I(i,j,k-1)],s);if(s!==F[I(i,j,k+1)]<0)quad(id[I(i-1,j-1,k)],id[I(i,j-1,k)],id[I(i,j,k)],id[I(i-1,j,k)],s)}
 return[P,T]}
// rock from three sides at once: no stretched stones and no seams; the wet places shine
const TRI=(m,k,wet)=>{m.onBeforeCompile=q=>{q.vertexShader='varying vec3 tP,tN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntP=position;tN=normal;');q.fragmentShader='varying vec3 tP,tN;vec3 tW;\n'+q.fragmentShader
 .replace('#include <map_fragment>',`vec3 tn=normalize(tN);tW=pow(abs(tn),vec3(4.));tW/=tW.x+tW.y+tW.z;vec3 tq=tP*${k.toFixed(3)};vec3 tc=texture2D(map,tq.zy).rgb*tW.x+texture2D(map,tq.xz).rgb*tW.y+texture2D(map,tq.xy).rgb*tW.z;vec3 tb=texture2D(map,tP.xz*${(k*.23).toFixed(3)}+tP.y*.05).rgb;diffuseColor.rgb*=tc*(.55+.9*tb);`)
 .replace('#include <normal_fragment_maps>',`{vec3 a=texture2D(normalMap,tq.zy).xyz*2.-1.,b=texture2D(normalMap,tq.xz).xyz*2.-1.,c=texture2D(normalMap,tq.xy).xyz*2.-1.;vec3 d=vec3(0.,a.y,a.x)*tW.x+vec3(b.x,0.,b.y)*tW.y+vec3(c.x,c.y,0.)*tW.z;normal=normalize(normal+(viewMatrix*vec4(d*1.15,0.)).xyz*faceDirection);}`)
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;{float w=smoothstep(.45,.75,sin(tP.x*.9+tP.z*.5)*.5+.5+.25*sin(tP.y*3.+tP.x*2.));roughnessFactor=mix(roughness,.24,w*${wet.toFixed(2)});}`)};m.customProgramCacheKey=()=>'tri'+k+wet;return m};
export function buildCave(){const g=new THREE.Group(),c=phone?.34:.27,rockM=TRI(new THREE.MeshStandardMaterial({vertexColors:true,map:rockTex,normalMap:rockN,roughness:.93,envMapIntensity:.12}),.42,.75);
 // the caves are cut into boxes along the way, so that only what is near is drawn
 const boxes=[],bx=11;for(let x=-17;x<33;x+=bx)for(let z=-5;z<60;z+=bx)boxes.push([x,z]);const parts=[];
 const cut=function*(){for(const [x,z] of boxes){let near=false;for(const q of CH)if(hypot(cl(q.x,x,x+bx)-q.x,cl(q.z,z,z+bx)-q.z)<q.r+1)near=true;for(const s of SEG)for(let u=0;u<=4&&!near;u++){const a=s[0]+(s[3]-s[0])*u/4,b=s[2]+(s[5]-s[2])*u/4;if(hypot(cl(a,x,x+bx)-a,cl(b,z,z+bx)-b)<s[6]+.8)near=true}if(!near)continue;
   const m=Math.ceil(bx/c)+3,y0=-4.2,top=hypot(cl(0,x,x+bx),cl(0,z,z+bx))<2.5?9.6:4.4,[P,T]=nets(x-c,y0,z-c,m,Math.ceil((top-y0)/c)+1,m,c);if(!T.length){yield;continue}
   const n=P.length/3,N=new Float32Array(n*3),Cq=new Float32Array(n*3),e=.12;for(let i=0;i<n;i++){const X=P[i*3],Y=P[i*3+1],Z=P[i*3+2],d=air(X,Y,Z);let a=air(X+e,Y,Z)-d,b=air(X,Y+e,Z)-d,f=air(X,Y,Z+e)-d;const l=-1/(hypot(a,b,f)||1);a*=l;b*=l;f*=l;N[i*3]=a;N[i*3+1]=b;N[i*3+2]=f;const o=cl(.22+.95*max(0,-air(X+a*.7,Y+b*.7,Z+f*.7,0))/.7),v=.5+.5*sin(X*.31+Z*.23+Y*.9),dirt=b>.7?.72:1;Cq[i*3]=(.62+.2*v)*o*dirt;Cq[i*3+1]=(.6+.15*v)*o*dirt;Cq[i*3+2]=(.62+.05*v)*o*dirt*(b>.7?.86:1)}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(Cq,3));G.setIndex(T);G.computeBoundingSphere();const o=new THREE.Mesh(G,rockM);o.receiveShadow=true;g.add(o);parts.push(o);yield}};
 return{g,cut,parts,rockM}}
