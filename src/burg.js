// ===== the king's outer yard: the branch "castle" of the sack of Solvik (ruin.js). When the people chose to live under the castle, a second wall goes round it, far wider
// than the first, with a gate on each side; a street of houses stands inside it before the king's own gate, with a well, gardens and an armoury.
// It belongs to the island, so in a raid of the campaign it is there too: the dead have to come in through its gates (militia.js holds them).
// The game «Защита замка» never sees it. Everything is laid out in the metres of the castle: x to the east, z to the south, the king's gate looks to +z.
// Kept in the save (S.sack): mv the hour the people move in, moved, ob how many houses stand
import * as THREE from 'three';
import {makeVillage} from './village.js';
import {Places} from './isleplaces.js';
import {makeRampart,N} from './rampart.js';
import {foley} from './foley.js';
const {sin,cos,hypot,min,max,abs,PI,random,floor}=Math,H2=PI/2;
export const HALF=60;
// the middle of the street; four houses of the people about it, as folk.js knows them: whose house, place from the middle of the street, turn, width, depth, height, kind
const MID=[0,45],OWN=[[-18,-6.6,H2+.05,7,5.4,2.6,'sea'],[18,-6.6,-H2-.06,7.4,5.4,2.7,'wood'],[-18,6.6,H2-.06,7,5,2.5,'bread'],[18,6.6,-H2+.05,8,5.6,2.9,'jarl']];
// the other houses, along the lane that crosses the street and behind the castle
const MORE=[[-33,-7,.05,6.4,5,2.5,'loom'],[33,-7,-.06,6,5,2.4,'herb'],[-33,7,PI+.05,6.4,5,2.5,'barn'],[33,7,PI-.04,6.6,5,2.6,'wood'],[48,0,-H2,6,5,2.4,'sea'],[-40,-83,.3,6.6,5,2.5,'herb'],[40,-84,-.35,6.4,5,2.5,'barn']];
const ALL=[...OWN,...MORE],WELL=[-8.4,1.5],ARMS=[-48.5,0,H2];
const EXTRA={wells:[WELL],squares:[[0,0,8.6]],lanes:[[[[0,14.5],[.4,4],[-.3,-6],[0,-14]],2.2],[[[-44,.4],[-30,-.4],[-16,.5],[-5,0]],1.15],[[[45,.2],[31,-.4],[17,.4],[5,0]],1.15]],
 gardens:[[-43,-68,.05,9,5],[-43,-60,-.04,9,5],[43,-68,.04,9,5],[43,-60,0,8,4.4]],wattles:[[[-49,-71.6],[-49,-56.4]],[[-49,-56.4],[-37,-56.4]],[[37.4,-56.6],[48.8,-56.6]],[[48.8,-56.6],[48.8,-71.6]]],hay:[[-25,8.5,.9],[-47,-84,1],[47.5,-78,1],[25.6,-8.6,.8]],carts:[[10.5,-12.6,.6],[-26,-2.6,.1]]};
// those too young or too old to fight
export const HIDE=['arne','solveig','tora'];
export function makeBurg(X){const {S,hero,scene}=X,ISL=X.ISL;
 const st=()=>S.sack||{},on=()=>{const s=st();return s.p>=5&&s.choice==='castle'},O=()=>X.castle(),G=()=>{const [a,b]=O();return ISL.H(a,b)};
 let R=null,wall=null,town=null,pl0=null,ups=[],gates=[],cats=[],shown=null;
 const Hl=(x,z)=>{const [a,b]=O();return ISL.H(a+x,b+z)};
 // the ground of the houses: heights are counted from the middle of the street
 const houses=(L,i0,extra)=>{const [a,b]=O(),ox=a+MID[0],oz=b+MID[1],Y=ISL.H(ox,oz);return[makeVillage({...Places.VD,only:L,i0,extra,H:(x,z)=>ISL.H(ox+x,oz+z)-Y}),ox,oz,Y]};
 function build(){const pl=X.pl(),[ox,oz]=O();pl0=pl;R=makeRampart({Hl,HS:HALF,GW:8,gates:[0,1,2,3],names:['южной','восточной','северной','западной']});wall=pl.bag();const s=new Places.VD.Set_();for(const p of R.parts){R.shape(p,s);R.collide(p,wall,ox,oz)}
  armoury(s);const g=wall.add({e:-ox,n:oz,y:0},s,1600);gates=R.parts.filter(p=>p.k==='gate').map(p=>{const l=R.leaves(p);for(const o of l.o)g.add(o);l.set(0);l.side=p.side;return l});cats=R.parts.filter(p=>p.k==='tower').map(p=>{const c=R.catapult(p);g.add(c.g);c.p=p;return c});
  town=pl.bag();const k=st().moved?ALL.length:0;if(k)settled();clear()}
 // the whole town at once: as it is found on coming back
 function settled(){const [v,ox,oz,Y]=houses(ALL,0,EXTRA);town.village(v,ox,oz,Y,900)}
 // no trees and no big stones inside the wall
 function clear(){const [ox,oz]=O(),pl=X.pl();pl.clear=(pl.clear||[]).filter(q=>q.k!=='burg');pl.clear.push({k:'burg',x:ox,z:oz,r:HALF+7})}
 // the armoury: a low house of stone with a roof of planks; spears and axes stand in a rack by its door
 function armoury(s){const {B,C}=Places.VD,[ax,az,r]=ARMS,x0=MID[0]+ax,z0=MID[1]+az,y=Hl(x0,z0),f=(u,v)=>[x0+u*cos(r)+v*sin(r),z0-u*sin(r)+v*cos(r)],b=(m,w,h,d,u,yy,v,c,rx=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);const [x,z]=f(u,v);s.a(m,g,c,[x,y+yy,z],[0,r,0])};
  b('stone',7.4,3.6,5,0,1.5,0,0x9c968b);b('stone',7.8,.7,5.4,0,.1,0,0x7f7a72);for(const q of[-1,1])b('wood',8.2,.16,3.4,0,3.95,q*1.45,0x5a4230,q*.5);b('wood',8.3,.2,.3,0,4.75,0,0x4a3626);b('wood',1.5,2.3,.14,0,1.25,2.53,0x4a3626);for(const q of[-1,1])b('metal',.12,2.3,.1,q*.6,1.25,2.62,0x3a3a40);
  for(const q of[-1,1]){b('wood',2.3,.1,.12,q*2.2,1.35,2.95,0x5a4230);for(let j=0;j<6;j++){const [x,z]=f(q*2.2+(j-2.5)*.36,3),w=(j+(q>0))%2;s.a('wood',C(.028,.032,w?1.15:2.3,6),0x8a6a45,[x,y+(w?.75:1.2),z],[-.14*cos(r),0,.14*sin(r)]);const [tx,tz]=f(q*2.2+(j-2.5)*.36,2.86);if(w)s.a('metal',B(.05,.22,.3),0x9aa0a8,[tx,y+1.22,tz],[0,r,0]);else s.a('metal',new THREE.ConeGeometry(.06,.26,6),0x9aa0a8,[tx,y+2.42,tz])}}
  for(const [u,c] of[[-3.2,0x7a2a20],[3.2,0x2c4488]]){const [x,z]=f(u,2.72);s.a('wood',C(.5,.5,.08,18),c,[x,y+2.4,z],[0,r,0].map((q,i)=>i?q:H2)).a('metal',new THREE.SphereGeometry(.13,8,6),0xa8acb4,[x+.06*sin(r),y+2.4,z+.06*cos(r)])}
  const [cx,cz]=O();wall.wall(cx+x0,cz+z0,3.8,2.6,r)}
 // ---- it stands only for this campaign: on the island and in the raids of it
 function show(v){v=!!v;const pl=X.pl();if(!pl)return;if(v&&(!R||pl!==pl0))build();if(shown===v||!R)return;shown=v;wall.on(v);town.on(v);for(const u of ups)u.b.on(v);for(const q of pl.clear||[])if(q.k==='burg')q.off=!v;X.fresh()}
 // ---- one house after another grows out of the ground in dust and the ring of hammers
 function raise(i){const L=[ALL[i]],[v,ox,oz,Y]=houses(L,i,i?null:EXTRA),b=X.pl().bag(),g=b.village(v,ox,oz,Y,900),[x,z]=[ox+ALL[i][0],oz+ALL[i][1]];ups.push({b,g,y:g.position.y,t:0,x,z})}
 function rise(dt){for(const u of ups){if(u.t>=1)continue;u.t=min(1,u.t+dt/2.4);const k=1-(1-u.t)**3;u.g.position.y=u.y-4.6*(1-k);if((u.d=(u.d||0)-dt)<0){u.d=.35;X.dust(u.x,u.z,5);const v=max(0,1-hypot(hero.position.x-u.x,hero.position.z-u.z)/90);if(v>.05)foley(random()<.6?'chop':'creak',.5*v,.8+random()*.4)}}}
 let next=0;function moving(dt){const s=st();if(s.moved){if(ups.length&&ups.every(u=>u.t>=1)&&hypot(hero.position.x-O()[0],hero.position.z-O()[1])>170){/* he is away: the houses become one thing again, which is lighter to draw */for(const u of ups)u.b.drop();ups=[];settled()}return}
  if(s.mv==null){s.mv=(S.clock||0)+.12;X.save()}if((S.clock||0)<s.mv||S.raid)return;const n=ups.length;if(n<ALL.length){if((next-=dt)<0){next=far()<140?2.2:.05;raise(n)}return}if(ups.some(u=>u.t<1))return;
  s.moved=1;X.save();X.banner('Жители Сольвика теперь живут у замка');X.say('Хакон: «Две стены вокруг, князь. Дети впервые спят до утра».','Торстейн: «Дома стоят вдоль улицы, прямо перед вашими воротами. Так и задумано: ближе к королю, ближе к оружейной».');X.quest()}
 const far=()=>{const [a,b]=O();return hypot(hero.position.x-a,hero.position.z-b)};
 function tick(dt){if(!S.isle||!on()){show(false);return}show(true);rise(dt);moving(dt)}
 function quest(){const s=st();if(!S.isle||!on()||s.seen)return null;if(s.moved&&far()<75){s.seen=1;X.save();return null}const [a,b]=O();return s.moved?{t:'<b>Навести своих людей</b><span>Сольвик живёт за новой стеной замка</span>',at:[a,b+HALF+4]}:{t:'<b>Жители переезжают к замку</b><span>Каменщики короля ставят вторую стену</span>',at:[a,b+HALF+4]}}
 const deck=(x,z,y)=>{if(!R||!shown)return -1e9;const [a,b]=O();return R.deck(R.parts,x-a,z-b,y)};
 // x and z of the island: he keeps to the walk on the top of the wall
 const rail=(x,z,y)=>{if(!R||!shown)return null;const [a,b]=O(),q=R.rail(R.parts,x-a,z-b,y);return q&&[q[0]+a,q[1]+b]};
 // what the people know of their new home (folk.js)
 const home=()=>{if(!on()||!st().moved)return null;const [a,b]=O();return{at:[a+MID[0],b+MID[1]],H:OWN,more:[...MORE.slice(0,5),[ARMS[0],ARMS[1],ARMS[2],7.4,5]],well:WELL,box:[52,12.6]}};
 return{tick,deck,rail,quest,home,show,get on(){return on()},get plan(){return R},get gates(){return gates},get cats(){return cats},half:HALF,arms:()=>[MID[0]+ARMS[0]+4.6,MID[1]+ARMS[1]],guns:()=>R?R.parts.flatMap(p=>R.guns(p)):[],clear:()=>show(false)}}
