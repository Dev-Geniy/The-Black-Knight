// ===== concrete under everything that is built on a slope: the top is level with the building, the bottom follows the land
import * as THREE from 'three';
const tex=(()=>{const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const c=cv.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;c.fillStyle='#8b8a85';c.fillRect(0,0,n,n);
 const spot=(x,y,q,col)=>{for(const a of[-n,0,n])for(const b of[-n,0,n]){if(x+a+q<0||x+a-q>n||y+b+q<0||y+b-q>n)continue;const g=c.createRadialGradient(x+a,y+b,0,x+a,y+b,q);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x+a-q,y+b-q,q*2,q*2)}};
 for(let i=0;i<70;i++){const d=r()<.55;spot(r()*n,r()*n,30+r()*90,d?`rgba(58,56,52,${.05+r()*.11})`:`rgba(190,186,176,${.04+r()*.09})`)}
 // pores, grit and long stains left by the rain
 for(let i=0;i<5200;i++){const v=r();c.fillStyle=v<.5?`rgba(40,39,36,${r()*.28})`:`rgba(214,211,202,${r()*.2})`;const q=1+r()*1.6;c.fillRect(r()*n,r()*n,q,q)}for(let i=0;i<60;i++)spot(r()*n,r()*n,2+r()*3.5,'rgba(28,27,25,.75)');
 for(let i=0;i<26;i++){const x=r()*n,w=4+r()*16,y=r()*n;c.fillStyle=`rgba(48,44,38,${.03+r()*.07})`;c.fillRect(x,y,w,80+r()*160)}
 // seams of the boards it was poured between, and the holes of the ties
 for(let i=0;i<4;i++){const y=i*128;c.fillStyle='rgba(30,29,27,.5)';c.fillRect(0,y,n,2.4);c.fillStyle='rgba(220,217,208,.24)';c.fillRect(0,y+2.4,n,1.6)}for(const x of[1,257]){c.fillStyle='rgba(30,29,27,.42)';c.fillRect(x,0,2.2,n)}for(const x of[64,192,320,448])for(const y of[64,320]){c.fillStyle='#3a3936';c.beginPath();c.arc(x,y,5,0,7);c.fill();c.strokeStyle='rgba(205,202,194,.45)';c.lineWidth=1.4;c.stroke()}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
export const concrete=new THREE.MeshStandardMaterial({color:0xc9c3b8,map:tex,bumpMap:tex,bumpScale:1.4,vertexColors:true,roughness:.94,metalness:0,envMapIntensity:.7});
// out: outline [x,z] around 0,0 (counter-clockwise from above), top(x,z): height of the building's sole, land(x,z): height of the ground
export function footing(out,top,land,step=.13){const n=out.length,P=[],U=[],C=[],per=[0];for(let i=0;i<n;i++){const a=out[i],b=out[(i+1)%n];per.push(per[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const T=2.2;
 const grow=(i,d)=>{const a=out[(i+n-1)%n],p=out[i],b=out[(i+1)%n];let nx=-(a[1]-b[1]),nz=a[0]-b[0];nx=b[1]-a[1];nz=a[0]-b[0];const l=Math.hypot(nx,nz)||1,s=nx*p[0]+nz*p[1]<0?-1:1;return[p[0]+nx/l*d*s,p[1]+nz/l*d*s]};
 const tri=(p,q,r)=>{for(const [x,y,z,u,w,c] of[p,r,q]){P.push(x,y,z);U.push(u/T,w/T);C.push(c,c,c)}},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 const col=i=>{const k=i%n,[x,z]=out[k],t=top(x,z),q=per[i],o=(d,y,c)=>{const [X,Z]=grow(k,d);return[X,y,Z,q,y,c]},[gx,gz]=grow(k,step+.05),g=Math.min(land(x,z),land(gx,gz)),h=t-g,has=h>.42,l=g+.2,f=Math.min(.12,h*.05);
  return[o(-.07,t,1),o(0,t-.06,1),o(has?f:0,has?l+.05:t-.07,has?.78:.95),o(has?f+step:.004,has?l:t-.08,has?.86:.95),o(has?f+step:.01,Math.min(g-.4,t-.3),.5)]};
 let a=col(0);const mx=out.reduce((s,p)=>s+p[0],0)/n,mz=out.reduce((s,p)=>s+p[1],0)/n,m=[mx,top(mx,mz),mz,mx,mz,1],cap=v=>[v[0],v[1],v[2],v[0],v[2],1];
 for(let i=1;i<=n;i++){const b=col(i);tri(m,cap(b[0]),cap(a[0]));for(let j=0;j<4;j++)quad(a[j],b[j],b[j+1],a[j+1]);a=b}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.computeVertexNormals();return G}
const sub=(l,d)=>{const o=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let j=0;j<k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])});return o};
export const OCT=sub([...Array(8)].map((_,i)=>[Math.sin(i*Math.PI/4+.3927)*1.46,Math.cos(i*Math.PI/4+.3927)*1.46]),.4);
export const RECT=(a,b)=>sub([[a,b],[a,-b],[-a,-b],[-a,b]],.42);
