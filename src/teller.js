// ===== what a played scene of the later acts needs: the stage of act five (films, lights, things that are swept away), the people of Solvik
// as actors, and talks where the king in his armour is one of the two. Act four and the troubles of act seven are told with it.
import * as THREE from 'three';
import {foeAnim} from './foes.js';
import {makeStage,V,sm,wrap} from './act5.js';
import {makeCast} from './cast.js';
import {noGoal} from './goal.js';
const {sin,cos,hypot,PI,min,max,atan2,random}=Math;
export const LIE={prone:{u:0}},LIMP={w:1,ax:[.25,.3],az:[-.2,.2],el:[-.3,-.3],tilt:.45,hx:.7,jaw:.2,y:0},SAD={w:1,ax:[-.25,-.25],az:[-.05,.05],el:[-.35,-.35],tilt:.12,hx:.42,jaw:.02,soft:1},ARMS={w:1,ax:[-.62,-.6],az:[.18,-.16],el:[-1.5,-1.45],tilt:.03,hx:.08,jaw:.03,soft:1},TIED={w:1,ax:[.35,.35],az:[.28,-.28],el:[-.5,-.5],tilt:.14,hx:.3,jaw:.05,soft:1},LIFT={w:1,ax:[-1.5,-1.5],az:[-.3,.3],el:[-.5,-.5],tilt:.02,hx:-.2,jaw:.1,soft:1};
export function makeTeller(X,A,TALKS,O={}){const {S,hero,scene,cam,fx}=X,st=makeStage(X,A),H=st.H,h=hero.position;let cn=null;const c=()=>A.VC();
 const me={g:hero,king:1,id:'eirik',n:'Эйрик'},met=[],CAST=makeCast(X,{H,get me(){return me},/* the picture of a clay body is laid out only for those the tale knows of */join(o){A.list().push(o)},leave(o){const l=A.list(),i=l.indexOf(o);if(i>=0)l.splice(i,1)},noHammer(){},play(q){cn=q;S.pace=0;S.dash=0;return q},stop(q){if(cn===q)cn=null;S.camL=0;S.ct=null}},{talks:TALKS,met,busy(){},tools(){},live:O.live,hidden:()=>!!cn||!!st.film,light(){O.light&&O.light()},picked:(k,n)=>O.picked&&O.picked(k,n)});
 const {men,who,add,put,walk,turn,mark}=CAST,loc=(x,z)=>{const q=c();return[q[0]+x,q[1]+z]},dist=CAST.dist,flown=()=>hypot(h.x-c()[0],h.z-c()[1]);
 const E={st,H,h,me,men,who,add,put,walk,turn,mark,loc,dist,met,flown,say:(...l)=>O.live?CAST.say(...l):X.talk(...l),CAST,get film(){return !!cn||!!st.film},/* the hour stands still while a scene is played */abs:null,hour(k){S.clock=Math.floor(S.clock)+k;E.abs=S.clock},get talking(){return !!cn||!!O.live&&CAST.talking},
  talk:(k,then,o)=>CAST.talk(k,then,o),pick:k=>CAST.pick(k),
  // the people who are still here, each at a place in the village (from its middle), turned to a point
  folk(L,from){for(const [k,x,z,ry,cp] of L){if(O.gone&&O.gone(k))continue;const was=who(k),o=was||add(k,...loc(x,z));if(from){/* they come out of the houses on their own feet */if(!was)put(o,...from(k,x,z));[o.tx,o.tz]=loc(x,z);o.cp0=cp||null;o.cp=null;o.home=loc(x,z);o.sp=1.7;continue}put(o,...loc(x,z),ry??atan2(-x,-z));o.cp0=cp||null;o.cp=null;o.home=loc(x,z)}},
  // every frame: whoever has no work of his own stands, shifts, looks at the king; near:how close he may come before they step back
  people(dt,near=0){for(const o of men){if(CAST.body(o,dt)){mark(o,0,dt);continue}if(o.job||cn&&cn.men.includes(o))continue;const p=o.g.position,d=dist(p,h.x,h.z);if(!o.g.visible){mark(o,0);continue}
    if(near&&d<near&&!o.brave){const a=atan2(p.x-h.x,p.z-h.z);o.tx=p.x+sin(a)*1.4;o.tz=p.z+cos(a)*1.4;o.back=.6}if((o.back=(o.back||0)-dt)>0){const a=atan2(p.x-h.x,p.z-h.z);p.x+=sin(a)*dt*1.5;p.z+=cos(a)*dt*1.5;X.push&&X.push(p,.35);p.y=H(p.x,p.z);o.tx=p.x;o.tz=p.z;turn(o,h.x,h.z,dt,8);o.cp=ARMS;foeAnim(o,dt,{});continue}
    if(o.sit)o.cp=o.cp0;else{const w=walk(o,dt,o.sp||1.2);o.cp=w<.5?o.cp0:null;if(w<.5&&d<9&&!o.still)turn(o,h.x,h.z,dt,2.4)}if(o.sit)p.y=H(p.x,p.z);foeAnim(o,dt,{});mark(o,O.wants&&O.wants(o),dt)}},
  // a shot over somebody: from a turn a off his face, r away, at a height, looking at his head or lower
  on(o,a,r,y,ly=1.5){const p=o.g?o.g.position:o,f=o.g?o.g.rotation.y+a:a,x=p.x+sin(f)*r,z=p.z+cos(f)*r;return[V(x,H(p.x,p.z)+y,z),V(p.x,H(p.x,p.z)+ly,p.z)]},
  shot:(a,b,p,q)=>[a,b,p[0],q[0],p[1],q[1]],
  carry(o,dt){const f=hero.rotation.y,p=o.g.position,s=.05*sin(performance.now()/150)*min(1,(S.pace||0));p.set(h.x+cos(f)*-.42+sin(f)*.1,h.y+1.42+s,h.z-sin(f)*-.42+cos(f)*.1);o.g.rotation.y=f;o.cp=LIE;foeAnim(o,dt,{})},
  // a thing that is made ready by presses: each press moves it, it sinks back by itself
  pull(k){return{n:0,need:k,v:0,press(){this.v=min(1,this.v+1/k);this.n++;X.shake(.12);return this.v>=1},step(dt){if(this.v<1)this.v=max(0,this.v-dt*.1);return this.v}}},
  puff(x,y,z,n,c_,r=.6,up=1){for(let i=0;i<n;i++)fx.push({o:X.puff(V(x+(random()-.5)*r*2,y+random()*r,z+(random()-.5)*r*2),c_,.15+random()*.3*r,.6),t:.6+random()*.9,s:1.4,mat:1,v:V((random()-.5)*1.6,random()*up,(random()-.5)*1.6)})},
  tick(dt){if(E.abs!==null)S.clock=E.abs;if(O.live)CAST.tick(dt);st.tick(dt)},draw(dt){if(E.abs!==null)S.clock=E.abs;if(cn){cn.run(dt)}else st.draw(dt)},skip(){if(cn)cn.end();else if(st.film)st.end()},
  clean(){cn=null;CAST.quiet();E.abs=null;for(const o of[...men])CAST.drop(o);st.wipe();S.cheer=0;S.fightT=0;noGoal()},gone(){E.clean();st.gone()}};
 return E}
