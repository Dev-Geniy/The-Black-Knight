// ===== the rival of «Два королевства»: he sees the same numbers and gives the same orders as a player, through cmd(). No gifts, no hidden sight.
// He sees only what his king and his people see (know, vis in realmrule.js) and remembers it, as a player does. He looks for the other castle himself: his king walks the island,
// place after place where a castle could stand, while the squad keeps the house.
// make a bot for a side, call think() once a second. MIND: how he likes to play; the first release has one even temper
import {rng} from './realmland.js';
import {KIND,popCap,kingMax,war,EYES} from './realmrule.js';
const {hypot,min,max,floor}=Math;
// eco: how many workers he wants by the houses; first, war: how long after the other castle is found the first raid and the storm may go out (s); push: how strong he must be against the other to storm; slow: how long he thinks (s)
const WEIGHT={axe:1,bow:1.05,shield:1.7,ram:1.2,ninja:1.1,giant:6};
export const MIND={even:{eco:[7,9,10,11,12,12],first:60,war:150,push:1.45,slow:1,mix:{axe:4,bow:3,shield:2},guns:2}};
// the level: pace: how fast his king walks when he searches (m/s), gap between two thoughts (s), how many hands he keeps, how many warriors he teaches at once, how sure he must be to storm, and with what part of the squad he turns back. Never more goods than a player gets
export const SKILL={easy:{pace:7,gap:5,eco:.6,q:-1,push:0,back:.12},even:{pace:9,gap:2,eco:1,q:1,push:0,back:.3},hard:{pace:10.5,gap:1,eco:1,q:2,push:.5,back:.3}};
export function makeRealmBot(G,i,o={}){const M=MIND[o.mind||'even'],L0={...SKILL[o.level||'even'],...o.tune},land=G.land,c=land.home[i],ec=land.home[1-i];const mix=L0.mix||M.mix,rnd=rng(land.seed*17+i*5+3);let foundT=0,next=0,mode='grow',since=0,raid=0,best=0,moved=0,aim=null,left=null,goal=null;
 const S=()=>G.st.sides[i],E=()=>G.st.sides[1-i],pow=L=>L.reduce((n,u)=>n+(u.hp/u.max)*(WEIGHT[u.k]),0);
 function think(){const st=G.st,t=st.t;if(st.over||t<next)return;next=t+L0.gap;const s=S(),e=E(),A=G.army(i),k_=s.know,B=Object.values(k_.mem),men=st.units.filter(u=>u.s===i&&u.k==='man').length+s.train.filter(q=>q.k==='man').length,lv=s.lv,cmd=c=>G.cmd(i,c);
  // ---- hands: what is missing for the next thing on the list gets more of them
  const want=plan(t,s,men,A),cost=want.b?G.price(i,want.b):want.u?KIND[want.u].cost:null;
  {const n=s.job.w+s.job.s+s.job.g,need={w:.9,s:.3+(lv.barr>1?.25:0),g:.95};if(cost)for(const r in cost)need[r]+=1.1*max(0,cost[r]-s.res[r])/60;for(const r in need)need[r]/=1+max(0,s.res[r]-120)/140;const sum=need.w+need.s+need.g,L=['w','s','g'].sort((a,b)=>(s.job[a]-need[a]/sum*n)-(s.job[b]-need[b]/sum*n)),off=r=>s.job[r]-need[r]/sum*n;if(off(L[2])>.8&&off(L[0])<-.6&&t-moved>6){moved=t;cmd({k:'job',from:L[2],to:L[0]})}}
  if(want.b&&!s.build)cmd({k:'build',b:want.b});
  // ---- people
  if(men<M.eco[lv.house]*L0.eco&&s.train.filter(q=>q.k==='man').length<2)cmd({k:'hire',u:'man'});
  if(lv.barr&&s.train.filter(q=>q.k!=='man').length<max(1,lv.barr+L0.q)){const saving=want.b&&!s.build&&t>200&&cost&&Object.keys(cost).some(r=>s.res[r]<cost[r])&&A.length>=4+t/150&&A.length>=B.length*.8;if(!saving){const n={axe:0,bow:0,shield:0,ram:0,giant:0,ninja:0};for(const u of A)n[u.k]++;for(const q of s.train)if(q.k in n)n[q.k]++;let u=Object.keys(mix).filter(k=>KIND[k].lv<=lv.barr).sort((a,b)=>n[a]/mix[a]-n[b]/mix[b])[0];if(!n.ninja&&A.length>5)u='ninja';if(lv.barr>1&&n.ram<(A.length>9?2:1)&&A.length>6)u='ram';cmd({k:'hire',u})||cmd({k:'hire',u:'axe'})}}
  const K=s.king,age=k_.found?t-k_.t:0;if(k_.found&&!foundT)foundT=t;
  // ---- war. What he has not seen for long he fears a little
  const a=pow(A),b=B.reduce((n,m)=>n+m.q*(WEIGHT[m.k]),0)+min(6,max(0,age-90)/60),home=(x,z,r)=>hypot(x-c.x,z-c.z)<r,danger=st.units.filter(u=>u.s!==i&&war(u)&&home(u.x,u.z,105)&&G.vis(i,u.x,u.z)===2),kingNear=!e.king.down&&home(e.king.x,e.king.z,90)&&G.vis(i,e.king.x,e.king.z)===2,go=(o,x,z)=>{if(s.order.o!==o||x!==undefined&&hypot(s.order.x-x,s.order.z-z)>6)cmd({k:'order',o,x,z})};
  const set=m=>{if(mode!==m){mode=m;since=t;best=a}};
  const cost_=p=>hypot(p.x-c.x,p.z-c.z)*(p.own>=0?1.25:1)*(p.k==='lair'?1.3:1);
  const room=G.pop(i)>=popCap(s)-2,late=foundT&&t-foundT>660,since_=foundT?t-foundT:-1;
  if(mode!=='storm'&&(danger.length||kingNear))set('guard');else if(mode==='guard'&&!danger.length&&!kingNear)set('grow');
  if(mode==='grow'){if(k_.found&&since_>M.first&&!raid&&a>=3.5){raid=1;set('raid')}else if(k_.found&&A.length>=8&&(a>b*(M.push+L0.push)+2||room&&a>b*.9||late&&a>b*.95&&A.length>10||st.blood&&A.length>6&&a>b*.8)&&since_>M.war&&t-since>25)set('storm')}
  // ---- the three places between the castles: the nearest one that is not his, if he is strong enough for those who were seen there; the giant wants a whole squad
  const seen=(x,z,r)=>B.reduce((n,m)=>n+(hypot(m.x-x,m.z-z)<r?m.q*WEIGHT[m.k]:0),0),fit=p=>p.own!==i&&(p.k==='lair'?st.giant.st==='home'&&a>=7.5&&!K.down&&K.hp>kingMax(s)*.6:a>=2.8&&a>seen(p.x,p.z,40)*1.1);
  if(mode==='grow'&&t>150&&(a>=2.8||st.spots.some(p=>p.own===i))&&!(st.blood&&A.length>6)){const L=st.spots.filter(fit).sort((p,q)=>cost_(p)-cost_(q));if(L.length){aim=L[0];set('seize')}}
  if(mode==='seize'){if(!aim||!fit(aim)||t-since>240||a<best*.4){aim=null;set('grow')}else go('hold',aim.x,aim.z)}
  const site=ec.site.g;
  if(mode==='raid'){if(a<best*.45||t-since>260||B.some(u=>t-u.t<4&&hypot(u.x-site.x,u.z-site.z)<26)&&b>a*1.3)set('grow');else go('hold',site.x,site.z)}
  if(mode==='storm'){const over=E().gate<=0;if(a<best*(over?.18:L0.back||.3)&&!(st.blood&&a>b)||danger.length>A.length)set('grow');else if(since&&t-since<22&&hypot(avg(A)[0]-c.x,avg(A)[1]-c.z)<70&&t-since<14)go('hold',...land.out(c,0,60));else go('attack')}
  if(mode==='guard'){const d=danger[0]||e.king,far=hypot(d.x-c.x,d.z-c.z);if(a>=pow(danger)*.75||far<45)go('hold',...(far<44?land.out(c,0,34):[d.x,d.z]));else go('home')}
  if(mode==='grow'){/* between two deeds he stands by the place that lies nearest to the other castle, or at home */const L=st.spots.filter(p=>p.own===i&&p.k!=='lair'),p=L[0];if(p&&a>=3&&a>b*.7)go('hold',p.x,p.z);else go('hold',...land.out(c,0,40))}
  // the king goes with the squad, and stays behind its back while he is hurt
  if(!K.down&&!K.human){const k=K.hp/kingMax(s),[x,z]=avg(A);if(k<.35)cmd({k:'kingGo',x:c.yard[0],z:c.yard[1]});else if(mode==='storm'&&A.length){const g=e.gate>0?ec.gate:ec.door,q=hypot(x-g[0],z-g[1])<26?g:[x,z];cmd({k:'kingGo',x:q[0],z:q[1]})}else if((mode==='raid'||mode==='seize')&&A.length)cmd({k:'kingGo',x,z});else if(mode==='guard'){const d=danger[0]||e.king;cmd({k:'kingGo',x:d.x,z:d.z,v:10})}else if(!k_.found&&t>30)search(K);else{const [X,Z]=land.out(c,3,38);cmd({k:'kingGo',x:X,z:Z})}}}
 // ---- the search: what he has passed is crossed out; the next place is a near one, not always the nearest. Where he was born is no secret to him
 function search(K){if(!left)left=land.could.filter(([x,z])=>hypot(x-c.x,z-c.z)>300);if(!left.length)left=land.could.slice();const R=EYES.keep-12;left=left.filter(([x,z])=>hypot(x-K.x,z-K.z)>R);if(!goal||hypot(goal[0]-K.x,goal[1]-K.z)<=R||G.st.t>goal[2]){let b=null,bd=1e9;for(const [x,z] of left){const d=hypot(x-K.x,z-K.z)*(.6+.8*rnd());if(d<bd){bd=d;b=[x,z]}}goal=b&&[...b,G.st.t+150]}if(goal)G.cmd(i,{k:'kingGo',x:goal[0],z:goal[1],v:L0.pace})}
 const avg=A=>{if(!A.length)return[c.x,c.z];let x=0,z=0;for(const u of A){x+=u.x;z+=u.z}return[x/A.length,z/A.length]};
 // what comes next: a thing to build, or a warrior
 function plan(t,s,men,A){const l=s.lv,full=G.pop(i)>=popCap(s)-2;if(!l.barr)return{b:'barr'};if(l.house<1||full&&l.house<5)return{b:'house'};if(l.tower<1)return{b:'tower'};if(l.barr<2)return{b:'barr'};if(!l.forge)return{b:'forge'};if(l.house<3)return{b:'house'};if(l.wall<2)return{b:'wall'};if(l.tower<(L0.guns||M.guns))return{b:'tower'};if(l.forge<2)return{b:'forge'};if(l.barr<3)return{b:'barr'};if(l.house<5)return{b:'house'};if(l.wall<4)return{b:'wall'};if(l.forge<3)return{b:'forge'};if(l.tower<4)return{b:'tower'};return{u:'shield'}}
 return{think,get mode(){return mode}}}
