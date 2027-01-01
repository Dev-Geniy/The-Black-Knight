// ===== the rival of «Два королевства»: he sees the same numbers and gives the same orders as a player, through cmd(). No gifts, no hidden sight.
// He sees only what his people, his raven and his ninja see (know, vis in realmrule.js) and remembers it, as a player does.
// make a bot for a side, call think() once a second. MIND: how he likes to play; the first release has one even temper
import {KIND,popCap,kingMax,war,MATCH,BLOOD} from './realmrule.js';
const {hypot,min,max,floor}=Math;
// eco: how many workers he wants by the houses; first: when the first raid goes out (s); push: how strong he must be against the other to storm; slow: how long he thinks (s)
export const MIND={even:{eco:[7,9,10,11,12,12],first:330,war:600,push:1.45,slow:1,mix:{axe:4,bow:3,shield:2},guns:2}};
// the level: gap between two thoughts (s), how many hands he keeps, how many warriors he teaches at once, how sure he must be to storm, and with what part of the squad he turns back. Never more goods than a player gets
export const SKILL={easy:{gap:5,eco:.6,q:-1,push:0,back:.12},even:{gap:2,eco:1,q:1,push:0,back:.3},hard:{gap:1,eco:1,q:2,push:.5,back:.5}};
export function makeRealmBot(G,i,o={}){const M=MIND[o.mind||'even'],L0={...SKILL[o.level||'even'],...o.tune},land=G.land,c=land.home[i],ec=land.home[1-i];const mix=L0.mix||M.mix;let next=0,mode='grow',since=0,raid=0,best=0,moved=0,tries=0,spyT=0;
 const S=()=>G.st.sides[i],E=()=>G.st.sides[1-i],pow=L=>L.reduce((n,u)=>n+(u.hp/u.max)*({axe:1,bow:1.05,shield:1.7,ram:1.2}[u.k]),0);
 function think(){const st=G.st,t=st.t;if(st.over||t<next)return;next=t+L0.gap;const s=S(),e=E(),A=G.army(i),k_=s.know,B=Object.values(k_.mem),men=st.units.filter(u=>u.s===i&&u.k==='man').length+s.train.filter(q=>q.k==='man').length,lv=s.lv,cmd=c=>G.cmd(i,c);
  // ---- hands: what is missing for the next thing on the list gets more of them
  const want=plan(t,s,men,A),cost=want.b?G.price(i,want.b):want.u?KIND[want.u].cost:null;
  {const n=s.job.w+s.job.s+s.job.g,need={w:.9,s:.3+(lv.barr>1?.25:0),g:.95};if(cost)for(const r in cost)need[r]+=1.1*max(0,cost[r]-s.res[r])/60;for(const r in need)need[r]/=1+max(0,s.res[r]-120)/140;const sum=need.w+need.s+need.g,L=['w','s','g'].sort((a,b)=>(s.job[a]-need[a]/sum*n)-(s.job[b]-need[b]/sum*n)),off=r=>s.job[r]-need[r]/sum*n;if(off(L[2])>.8&&off(L[0])<-.6&&t-moved>6){moved=t;cmd({k:'job',from:L[2],to:L[0]})}}
  if(want.b&&!s.build)cmd({k:'build',b:want.b});
  // ---- people
  if(men<M.eco[lv.house]*L0.eco&&s.train.filter(q=>q.k==='man').length<2)cmd({k:'hire',u:'man'});
  if(lv.barr&&s.train.filter(q=>q.k!=='man').length<max(1,lv.barr+L0.q)){const saving=want.b&&!s.build&&t>200&&cost&&Object.keys(cost).some(r=>s.res[r]<cost[r])&&A.length>=4+t/150&&A.length>=B.length*.8;if(!saving){const n={axe:0,bow:0,shield:0,ram:0};for(const u of A)n[u.k]++;for(const q of s.train)if(q.k in n)n[q.k]++;let u=Object.keys(mix).filter(k=>KIND[k].lv<=lv.barr).sort((a,b)=>n[a]/mix[a]-n[b]/mix[b])[0];if(lv.barr>1&&n.ram<(A.length>9?2:1)&&A.length>6)u='ram';cmd({k:'hire',u})||cmd({k:'hire',u:'axe'})}}
  // ---- eyes: the raven goes where the other castle may be, later over its yard; the ninja lies near it from the sixth minute
  const age=k_.found?t-k_.t:999;if(s.raven.st==='home'&&s.raven.cd<=0&&t>40&&age>55){const q=k_.found?[ec.out[0],ec.out[1]]:(tries++,[-c.x*(.9+.3*Math.sin(tries*2.4)),-c.z*(.9+.3*Math.cos(tries*1.7))]);cmd({k:'raven',x:q[0],z:q[1]})}
  const spy=st.units.find(u=>u.s===i&&u.k==='scout');if(lv.barr&&t>360&&!spy&&A.length>5&&!s.train.some(q=>q.k==='scout')&&t>spyT){spyT=t+150;cmd({k:'hire',u:'scout'})}
  if(spy&&!(spy.saw>0)){const q=k_.found&&(mode==='storm'||t>M.war&&A.length>7&&k_.gate>.5)?ec.gate:k_.found?[ec.x+(c.x-ec.x)*.27+(c.z-ec.z)*.12,ec.z+(c.z-ec.z)*.27-(c.x-ec.x)*.12]:[-c.x*.6,-c.z*.6];if(!spy.go||hypot(spy.go[0]-q[0],spy.go[1]-q[1])>9)cmd({k:'scout',x:q[0],z:q[1]})}
  // ---- war. What he has not seen for long he fears a little
  const a=pow(A),b=B.reduce((n,m)=>n+m.q*({axe:1,bow:1.05,shield:1.7,ram:1.2}[m.k]),0)+min(5,max(0,age-70)/50),home=(x,z,r)=>hypot(x-c.x,z-c.z)<r,danger=st.units.filter(u=>u.s!==i&&war(u)&&home(u.x,u.z,105)&&G.vis(i,u.x,u.z)===2),K=s.king,kingNear=!e.king.down&&home(e.king.x,e.king.z,90)&&G.vis(i,e.king.x,e.king.z)===2,go=(o,x,z)=>{if(s.order.o!==o||x!==undefined&&hypot(s.order.x-x,s.order.z-z)>6)cmd({k:'order',o,x,z})};
  const set=m=>{if(mode!==m){mode=m;since=t;best=a}};
  const room=G.pop(i)>=popCap(s)-2,late=t>MATCH*.55;
  if(mode!=='storm'&&(danger.length||kingNear))set('guard');else if(mode==='guard'&&!danger.length&&!kingNear)set('grow');
  if(mode==='grow'){if(k_.found&&t>M.first&&!raid&&a>=3.5){raid=1;set('raid')}else if(k_.found&&A.length>=8&&(a>b*(M.push+L0.push)+2||room&&a>b*.9||late&&a>b*.95&&A.length>10||st.blood&&A.length>6&&a>b*.8)&&t>M.war&&t-since>25)set('storm')}
  const site=ec.site.g;
  if(mode==='raid'){if(a<best*.45||t-since>110||B.some(u=>t-u.t<4&&hypot(u.x-site.x,u.z-site.z)<26)&&b>a*1.3)set('grow');else go('hold',site.x,site.z)}
  if(mode==='storm'){const over=E().gate<=0;if(a<best*(over?.18:L0.back||.3)&&!(st.blood&&a>b)||danger.length>A.length)set('grow');else if(since&&t-since<22&&hypot(avg(A)[0]-c.x,avg(A)[1]-c.z)<70&&t-since<14)go('hold',...land.out(c,0,60));else go('attack')}
  if(mode==='guard'){const d=danger[0]||e.king,far=hypot(d.x-c.x,d.z-c.z);if(a>=pow(danger)*.75||far<45)go('hold',...(far<44?land.out(c,0,34):[d.x,d.z]));else go('home')}
  if(mode==='grow')go('hold',...land.out(c,0,40));
  // the king goes with the squad, and stays behind its back while he is hurt
  if(!K.down&&!K.human){const k=K.hp/kingMax(s),[x,z]=avg(A);if(k<.35)cmd({k:'kingGo',x:c.yard[0],z:c.yard[1]});else if(mode==='storm'&&A.length){const g=e.gate>0?ec.gate:ec.door,q=hypot(x-g[0],z-g[1])<26?g:[x,z];cmd({k:'kingGo',x:q[0],z:q[1]})}else if(mode==='raid'&&A.length)cmd({k:'kingGo',x,z});else if(mode==='guard'){const d=danger[0]||e.king;cmd({k:'kingGo',x:d.x,z:d.z})}else{const [X,Z]=land.out(c,3,38);cmd({k:'kingGo',x:X,z:Z})}}}
 const avg=A=>{if(!A.length)return[c.x,c.z];let x=0,z=0;for(const u of A){x+=u.x;z+=u.z}return[x/A.length,z/A.length]};
 // what comes next: a thing to build, or a warrior
 function plan(t,s,men,A){const l=s.lv,full=G.pop(i)>=popCap(s)-2;if(!l.barr)return{b:'barr'};if(l.house<1||full&&l.house<5)return{b:'house'};if(l.tower<1)return{b:'tower'};if(l.barr<2)return{b:'barr'};if(!l.forge)return{b:'forge'};if(l.house<3)return{b:'house'};if(l.wall<2)return{b:'wall'};if(l.tower<(L0.guns||M.guns))return{b:'tower'};if(l.forge<2)return{b:'forge'};if(l.barr<3)return{b:'barr'};if(l.house<5)return{b:'house'};if(l.wall<4)return{b:'wall'};if(l.forge<3)return{b:'forge'};if(l.tower<4)return{b:'tower'};return{u:'shield'}}
 return{think,get mode(){return mode}}}
