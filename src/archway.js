// ===== a doorway of cut stone. Between the arch and the square hole in the wall everything is filled with masonry, so no corner stays open
// archway(k,o): k the kits of hall.js; the place is x,y,z and ry (0 the way goes along z, 1 along x), +w looks along +z or +x
//   a,s,r   half of the way, the height where the arch begins, how much it rises
//   W,H,b   the hole in the wall: half of its width, its height, where its foot is; d: [from,to] the depth of the filling. No d: only the stones of the face
//   f       faces: [[w,side,p]] where a ring of stones stands, which way it looks and how far it comes out
//   th,n    the width of the ring, the number of its stones; j: 0 no posts
import * as THREE from 'three';import {B} from './world.js';
const PI=Math.PI,{sin,cos,max,round}=Math,TONE=[0xaea69c,0x928b83,0xa29b92,0x857f78,0xb6aea4];
const hs=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5;return v-Math.floor(v)};
const poly=(pts,d,e=.018)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:max(.01,d-e),bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:1,steps:1});return g};
const placer=(x,y,z,ry)=>{const m=new THREE.Matrix4().makeRotationY(ry?PI/2:0).setPosition(x,y,z);return g=>g.applyMatrix4(m)};
export function archway(k,o){const {x,y,z,ry=0,a,s,r,b=0,th=.3,n=11,f=[],j=1}=o,P=placer(x,y,z,ry),kt=k.trim||k.wallM,A=o.d&&o.d[1]-o.d[0];
  if(o.d){const {W,H}=o,c=[[-W,b],[-a,b],[-a,s]];for(let i=1;i<24;i++)c.push([-cos(i/24*PI)*a,s+sin(i/24*PI)*r]);c.push([a,s],[a,b],[W,b],[W,H],[-W,H]);const g=poly(c,A,0);g.translate(0,0,o.d[0]);k.wallM.a(P(g),o.c||0xffffff)}
  f.forEach(([w,side,p=.12],q)=>{const add=(g,c)=>{if(side<0){g.rotateY(PI)}g.translate(0,0,w);kt.a(P(g),c)},back=.06,seed=x*3+z+q;
    // the stones that lean on one another, the middle one larger
    for(let i=0;i<n;i++){const key=i===(n-1)/2,t0=i/n*PI,t1=(i+1)/n*PI,e=.004,R=th*(key?1.32:1+.1*hs(i,seed)),d=p*(key?1.45:.9+.25*hs(i,seed+1)),v=(t,h)=>[-cos(t)*(a-.02+h),s+sin(t)*(r-.02+h)];const g=poly([v(t0+e,0),v((t0+t1)/2,0),v(t1-e,0),v(t1-e,R),v((t0+t1)/2,R),v(t0+e,R)],d+back);g.translate(0,0,-back);add(g,TONE[(i*2+q)%5])}
    if(!j)return;
    // the posts: a foot, blocks long and short in turn, a moulded cap under the arch
    const h=s-b,m=max(1,round((h-.46)/.36)),hh=(h-.46)/m;for(const u of[-1,1]){const blk=(yy,hy,wd,dp,c)=>{const l=a-.02,g=poly([[u*l,yy+.004],[u*(l+wd),yy+.004],[u*(l+wd),yy+hy-.004],[u*l,yy+hy-.004]].slice()[u>0?'slice':'reverse'](),dp+back);g.translate(0,0,-back);add(g,c)};
      blk(b,.28,th*1.35,p*1.7,TONE[3]);for(let i=0;i<m;i++)blk(b+.28+i*hh,hh,th*(i%2?.86:1.16),p*(.92+.2*hs(i,seed+u)),TONE[(i+q+(u>0?2:0))%5]);blk(s-.18,.08,th*1.12,p*1.25,TONE[1]);blk(s-.1,.1,th*1.3,p*1.6,TONE[0])}})}
// the old way of calling it, for a door that stands in a wall of its own: the stones of the face and nothing more
export const archFace=(k,x,y,z,w,hh,ry=0,p=.2)=>archway(k,{x,y,z,ry,a:w-.18,s:hh,r:w*.8-.18,f:[[-.12,1,p]],th:.32});
