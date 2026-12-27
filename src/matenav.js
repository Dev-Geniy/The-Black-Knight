// ===== the ways of the companion: through the gates of the yard, round its walls, up the flight of steps of the castle and round the hall on its terrace.
// local(x,z) and world(x,z) turn a place of the world into the metres of the castle and back (on the island the castle is larger and stands elsewhere)
import {castleFloor,CASTLE as Q} from './keep.js';
const {abs,hypot,max,ceil}=Math;
// the foot of the steps stands on the ground, the rest above it
const FOOT=[11.25,Q.S0+.9],UP=[[11.25,Q.S0-.7],[11.25,Q.S1+.6],[9.55,Q.S1+.45],[8.4,-5.6],[7.7,7.02],[-7.7,7.02],[-7.7,-7.02],[7.7,-7.02],[2,7.4],[-2,7.4],[0,8.4],[0,10.2]];
const clearUp=(a,b)=>{const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/.3));let y=castleFloor(a[0],a[1],.3);if(y===null)return false;for(let i=1;i<=n;i++){const q=castleFloor(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,.3);if(q===null||abs(q-y)>.6)return false;y=q}return true};
// the next step of the shortest way over a few places: see(a,b) says whether a straight line is free
function next(P,W,see,a,b){if(see(a,b))return b;const n=P.length,d=P.map(p=>see(p,b)?hypot(p[0]-b[0],p[1]-b[1]):1e9),done=new Uint8Array(n);for(let k=0;k<n;k++){let i=-1;for(let j=0;j<n;j++)if(!done[j]&&(i<0||d[j]<d[i]))i=j;if(i<0||d[i]>1e8)break;done[i]=1;for(let j=0;j<n;j++)if(W[i][j]+d[i]<d[j])d[j]=W[i][j]+d[i]}
  let r=null,bd=1e8;for(let i=0;i<n;i++){const l=hypot(P[i][0]-a[0],P[i][1]-a[1]);if(d[i]+l<bd&&l>.35&&see(a,P[i])){bd=d[i]+l;r=P[i]}}return r}
const table=(P,see)=>P.map((p,i)=>P.map((q,j)=>i===j?0:see(p,q)?hypot(p[0]-q[0],p[1]-q[1]):1e9));
export function makeNav(X){let WU=null,WG=null,PG=null,key='';
  // the walls of the yard: solid(x,z) knows what stands now, the opening of every gate is free
  const seeG=(a,b)=>{const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/.7));for(let i=1;i<n;i++)if(X.solid(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
  function yard(a,b){if(!X.walls())return b;const k=X.walls();if(k!==key){key=k;PG=[];const y=X.YD;for(let s=0;s<4;s++){PG.push(X.toW(s,0,y-2),X.toW(s,0,y+2.3));const c=y+4.6;PG.push(s===0?[c,c]:s===1?[-c,c]:s===2?[-c,-c]:[c,-c])}WG=table(PG,seeG)}
    return next(PG,WG,seeG,a,b)||b}
  // from p (up: she is above the ground) to x,z; tup: the aim is above the ground
  return{floor:(x,z,r)=>{const q=X.local(x,z);return q?castleFloor(q[0],q[1],r):null},foot:()=>X.world(...FOOT),
    way(px,pz,up,x,z,tup){const a=X.local(px,pz),b=X.local(x,z);
      if(a&&(up||tup)){WU=WU||table(UP,clearUp);if(up){if(tup&&b){const q=next(UP,WU,clearUp,a,b);return q?X.world(q[0],q[1]):[x,z]}
          if(castleFloor(a[0],a[1],.3)<.75)return X.world(...FOOT);const q=next(UP,WU,clearUp,a,UP[0]);return X.world(...(q||UP[0]))}
        if(hypot(a[0]-FOOT[0],a[1]-FOOT[1])<.55||abs(a[0]-FOOT[0])<.5&&a[1]<FOOT[1]&&a[1]>Q.S0-1)return X.world(...UP[0]);[x,z]=X.world(...FOOT)}
      const q=yard([px,pz],[x,z]);return X.round(px,pz,q[0],q[1])}}}
