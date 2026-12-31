// ===== whoever is big does not walk round a tree: the trunk breaks under him and falls the way he goes. The small and the common ones still walk round.
// One rule for the island, for the raids on the castle and for its defence; the king fells trees there with his blade (woodHit in game.js)
import * as THREE from 'three';
const {hypot,min,max,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+random()*(b-a);
// brutes, rams, bosses, chiefs, giants and the kings of the island. The troll has a way of his own to go through a wood (troll.js)
export const big=z=>z.T.size>1.35&&z.type!=='troll'&&z.type!=='flyer';
export function makeTimber(X){const {S,hero,fx,puff,burst,foley,sfx,thud}=X,q=V();let quiet=0,n=0;
 // e: the tree, u: the way he goes, s: how big he is
 function snap(e,x,z,ux,uz,s){const fl=X.fl(),P=X.at();let a=(e.x-x)*.3+ux*1.1,b=(e.z-z)*.3+uz*1.1;const l=hypot(a,b)||1;a/=l;b/=l;const o=fl.hit(e,a,b,99,true);if(o.fall!==1||o.by)return false;o.by=1;o.v=.35+.16*min(4,s)*rnd(.8,1.2);
  const h=hero.position,D=hypot(e.x-P.x-h.x,e.z-P.z-h.z),k=max(0,1-D/70),X0=e.x-P.x,Y0=e.y-P.y,Z0=e.z-P.z,kind=e.a[e.q+6],leaf=kind===8?0x4a4038:kind===10?0x6a8a3a:0x4a6a22;n++;
  if(D<90){const m=X.low()?.5:1;burst(V(X0-ux*.3,Y0+.9,Z0-uz*.3),0xd0a468,8*m|0,5,.7);burst(V(X0,Y0+.7,Z0),0x5a4028,7*m|0,4,.9);if(kind!==8)for(let i=0;i<8*m;i++)burst(V(X0+rnd(-1.8,1.8),Y0+rnd(2.4,6)*e.s,Z0+rnd(-1.8,1.8)),leaf,1,1.6,1.4);
   if(D<45)fx.push({o:puff(V(X0,Y0+.4,Z0),0x8a7a62,rnd(.8,1.4),.35),t:rnd(.5,.8),s:2,mat:1})}
  if(k>0&&quiet<=0){quiet=.16;foley('chop',.9*k,rnd(.62,.78))||sfx('hit',.5*k,rnd(.55,.7),.05);foley('treefall',.8*k,rnd(.9,1.1));thud(.45*k,58);S.shake=max(S.shake||0,.2*k*k)}return true}
 return{big,get n(){return n},
  step(dt){quiet-=dt;const fl=X.fl();if(!fl||!dt||S.room)return;const P=X.at();for(const z of X.zombies){if(z.dead||z.hide||!big(z)||(z.tbT=(z.tbT??random()*.1)-dt)>0)continue;z.tbT=.1;const p=z.g.position,x=p.x+P.x,Z=p.z+P.z,dx=x-(z.tbx??x),dz=Z-(z.tbz??Z),d=hypot(dx,dz);z.tbx=x;z.tbz=Z;
    /* he stands, or has been set down somewhere else */if(d<.02||d>6||X.inside(p.x,p.z))continue;const s=z.T.size,y=X.H(x,Z);if(p.y+P.y-y>2.2)continue;/* in the air */const ux=dx/d,uz=dz/d,r=.6+.55*s;q.set(x+ux*.3*s,y,Z+uz*.3*s);for(const e of fl.reach(q,r,()=>true))if(e.tree)snap(e,x,Z,ux,uz,s)}},snap}}
