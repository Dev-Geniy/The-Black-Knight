// ===== the mind of the horde. Every kind of enemy fights in its own way; the harder the battle, the more of it they use.
// w: how clever they are; the rest is taken from it. Only the host thinks, guests see the result
export const WIT=[{w:.3,adapt:0,gather:0,cover:.18,jam:.5,side:.15},{w:.6,adapt:.1,gather:.6,cover:.3,jam:.75,side:.4},{w:.88,adapt:.24,gather:1,cover:.42,jam:1,side:.75},{w:1,adapt:.36,gather:1,cover:.55,jam:1.3,side:1}];
const RANK={ram:-1.5,shield:-2,armor:-1.2,brute:-.6,walk:0,run:.2,bomber:1,blob:0,blobs:0,ghost:.6,hound:.4,skel:2.2,spit:2.4,shaman:3.2,boss:.8},ROLE={run:1,hound:1,ghost:1,bomber:1,flyer:1,brute:2,ram:2,boss:2},GUNNER={brute:9,ghost:7,run:7,spit:10.5,bomber:8,boss:7,blob:4};
export function makeMind(X){const {S,V,rand,clamp,zombies,pads,traps,sides,toW,toL,KING,hero,hopTo,removeTrap,strike,FX,HOLD}=X;let squad=null,tick=0,now=0,vx=0,vz=0,lx=0,lz=0,hunters=[],ht=0;
 const W=()=>S.isle?ISLE:WIT[S.diff]||WIT[1],ISLE={...WIT[0],w:.45},chance=k=>Math.random()<k,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const reset=()=>{squad=null;hunters=[];vx=vz=0};
 // ---- who comes, from where and with whom
 function side(open){const q=W();if(squad&&squad.left>0)return squad.side;if(open.length>1&&chance(q.side)){const b=X.weakSide();if(b!==null&&b!==undefined&&(!squad||squad.side!==b||chance(.55)))return b}return null}
 function enlist(z){if(z.type==='gold')return;if(!squad||squad.left<=0||squad.side!==z.side||squad.wave!==S.wave){const n=5+Math.min(7,S.wave>>1);squad={side:z.side,wave:S.wave,left:n,m:[],st:'march',t:0,fd:900,pick:null,n}}squad.left--;squad.m.push(z);z.sq=squad;z.role=W().w>.5?ROLE[z.type]||0:z.type==='run'||z.type==='hound'?1:z.type==='brute'||z.type==='ram'?2:0}
 // the weakest place of the wall is chosen for the whole squad
 function pickWall(q){const B=sides[q.side],l=['gate','L','R'].map(n=>[n,B[n]]);const s=([n,b])=>b.hp*(1+.25*pads.filter(p=>p.slot===b&&!(p.tower.off>0)).length)*(n==='gate'?.9:1);return l.sort((a,b)=>s(a)-s(b))[0][0]}
 // ---- once in a while the whole horde is looked over
 function think(dt){now+=dt;if(dt>0){const k=Math.min(1,dt*6);vx+=((hero.position.x-lx)/dt-vx)*k;vz+=((hero.position.z-lz)/dt-vz)*k;if(Math.hypot(vx,vz)>14)vx=vz=0}lx=hero.position.x;lz=hero.position.z;if((ht-=dt)<=0){ht=.35;ring()}if((tick-=dt)>0)return;tick=.4;const q=W(),seen=new Set();
  for(const z of zombies){const s=z.sq;if(!s||seen.has(s))continue;seen.add(s);s.m=s.m.filter(o=>!o.dead);const a=s.m.filter(o=>!o.in&&!o.alt&&o.fd<1e6).map(o=>o.fd0??o.fd??900).sort((a,b)=>a-b);if(!a.length)continue;s.fd=a[a.length>>1];s.t+=.4;if(!s.pick||s.m.length&&sides[s.side][s.pick].hp<=0||chance(.1))s.pick=chance(q.w)?pickWall(s):s.pick||['gate','gate','L','R'][Math.random()*4|0];
   // they come together out of reach of the guns and go in as one wave
   if(q.gather&&X.site()&&s.st==='march'&&s.left<=0&&s.m.length>3&&!s.done){const e=X.edge(s.side);if(e&&s.fd<e+16){s.st='gather';s.hold=e+3;s.t=0}}
   if(s.st==='gather'){const near=s.m.filter(o=>(o.fd0??900)<s.hold+9).length;if(near>=s.m.length*.8||s.t>4+7*q.gather){s.st='storm';s.t=0;s.done=1;const c=s.m.reduce((a,b)=>(b.T.hp>(a?a.T.hp:0)?b:a),null);if(c){X.cry(c);if(!c.act&&!c.prey)hopTo(c,'roar')}}}else if(s.st==='storm'&&s.t>7)s.st='go'}
  // shields and heavy armour cover those who walk behind them
  for(const z of zombies)if(!z.dead&&(z.type==='shield'||z.type==='armor'&&q.w>.8))for(const o of zombies)if(o!==z&&!o.dead&&o.type!=='shield'&&dist(o.g.position,z.g.position)<3.4)o.cov=now+.6}
 const guard=(z,by)=>z.cov>now&&(by==='tower'||by==='gun')?1-W().cover:1;
 // ---- everyone who hunts the king gets a place of his own around him
 function ring(){hunters=zombies.filter(z=>!z.dead&&z.prey===KING);const n=hunters.length;if(n<2){for(const z of hunters)z.sa=undefined;return}const h=hero.position,A=z=>Math.atan2(z.g.position.x-h.x,z.g.position.z-h.z);hunters.sort((a,b)=>A(a)-A(b));const a0=A(hunters[0]);hunters.forEach((z,i)=>{const want=a0+i*Math.PI*2/n,me=A(z),d=X.wrap(want-me);z.sa=me+clamp(d,-1.25,1.25)*W().w})}
 // ---- on the way to the castle. Returns a place to go, a thing to break or nothing
 const out={x:0,z:0,k:1,hit:null,face:0};
 function gunNear(z,p,r){let b=null,bd=r;for(const q of pads){if(q.slot||q.tower.off>0)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd&&(q.foes||0)<3&&!X.blocked(q.x,q.z)){bd=d;b=q}}return b}
 function march(z,p,dt){const q=W(),ty=z.type;out.x=undefined;out.k=1;out.hit=null;if(z.born<1||ty==='gold')return null;z.mt=(z.mt||0)-dt;const s=z.sq,re=z.mt<=0;if(re)z.mt=rand(.25,.5);
  // the wounded look for a healer
  if(re&&q.w>.55&&ty!=='boss'&&ty!=='bomber'&&ty!=='ram'&&z.hp<z.max*.38&&!z.healed){z.doc=zombies.find(o=>o.type==='shaman'&&!o.dead&&!o.prey&&dist(o.g.position,p)<20)||null;z.healed=z.doc?0:1}
  if(z.doc){if(z.doc.dead||z.hp>z.max*.7||(z.docT=(z.docT||0)+dt)>9){z.doc=null;z.healed=1}else{const o=z.doc.g.position;if(dist(o,p)>2.6){out.x=o.x;out.z=o.z;out.k=1.15;return out}out.x=p.x;out.z=p.z;out.k=0;return out}}
  // slime swallows what is laid on the ground
  if(ty==='blob'&&re&&q.w>.5){const t=traps.find(t=>!HOLD[t.k]&&Math.hypot(t.x-p.x,t.z-p.z)<2.4);if(t){removeTrap(t);z.hp=Math.min(z.max,z.hp+z.max*.2);X.word(z,'ПОГЛОТИЛ ЛОВУШКУ','crit');if(!z.act)hopTo(z,'smash')}}
  if(ty==='shaman'&&re)shaman(z,p,q);
  // guns that stand in the open are worth a detour
  if(GUNNER[ty]&&q.w>.5&&!z.in){if(re){const g=z.gun;if(g&&(!pads.includes(g)||g.tower.off>0||Math.hypot(g.x-p.x,g.z-p.z)>16)){z.gun=null;z.gunT=rand(5,9)}if(!z.gun&&(z.gunT=(z.gunT||0)-.4)<=0){const b=gunNear(z,p,GUNNER[ty]*(.6+.5*q.w));if(b){z.gun=b;b.foes=(b.foes||0)+1;b.foeT=now}}}
   const g=z.gun;if(g){const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz)||1,R=ty==='spit'?8.5:1.35+.45*z.g.scale.x;z.gunS=(z.gunS||0)+dt;if(z.gunS>14){z.gun=null;z.gunS=0;z.gunT=12}else if(d<R){out.hit=g.tgt||(g.tgt={pad:g,hp:1,max:1,get x(){return g.x},get z(){return g.z}});z.far=ty==='spit';return out}else if(d<14){out.x=g.x;out.z=g.z;out.k=ty==='run'?1.15:1;return out}}}
  if(ty==='brute'||ty==='boss')if(re&&(z.rockT=(z.rockT??rand(3,8))-.4)<=0&&q.w>.5&&!z.act)rock(z,p,q);
  if(!s||z.in)return null;const fd=z.fd0??z.fd??900;
  if(s.st==='gather'&&fd<s.hold+5&&ty!=='flyer'){// waiting: they stand in a crowd, shaking and looking at the walls
   out.x=p.x+Math.sin(now*.7+z.t*3)*.6;out.z=p.z+Math.cos(now*.6+z.t*5)*.6;out.k=fd<s.hold-3?.6:.22;out.face=1;return out}
  if(s.st==='storm')out.k=1.22;else if(q.w>.5&&fd<800&&s.m.length>2){const want=s.fd+(RANK[ty]||0)*2.4;if(fd<want-2.5)out.k=.58;else if(fd>want+4)out.k=1.16}
  if(ty==='bomber'&&fd<14)out.k*=1.35;return out.k!==1?out:null}
 function shaman(z,p,q){if(z.act||q.w<.5)return;if((z.wardT=(z.wardT??rand(2,5))-.4)<=0){let b=null,bs=0;for(const o of zombies)if(o!==z&&!o.dead&&o.type!=='shaman'&&!(o.ward>0)&&dist(o.g.position,p)<8){const v=o.max*(o.type==='ram'||o.type==='brute'||o.type==='boss'?1.5:1);if(v>bs){bs=v;b=o}}if(b){z.wardT=9-3*q.w;b.ward=Math.min(900,b.max*.16*q.w);hopTo(z,'cast');X.beam(z,b);X.word(b,'ЩИТ ШАМАНА','heal')}}
  if(q.w>.8&&(z.raiseT=(z.raiseT??rand(7,12))-.4)<=0&&zombies.length<100){const d=zombies.filter(o=>o.dead&&!o.raised&&dist(o.g.position,p)<11).slice(0,q.w>.95?3:2);if(d.length){z.raiseT=13;hopTo(z,'cast');for(const o of d){o.raised=1;X.raise(z,o.g.position)}X.word(z,'ВОССТАНЬТЕ!','crit')}}}
 // giants pull a stone out of the ground and throw it at a gun, at soldiers or at the king
 function rock(z,p,q){const far=z.T.rock||17;let to=null,bd=far;const seeK=S.down<=0&&!S.room&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z);if(seeK>5.5&&seeK<far-1){to={x:hero.position.x+vx*.9*q.w,z:hero.position.z+vz*.9*q.w};bd=0}if(!to)for(const g of pads){if(g.slot||g.tower.off>0)continue;const d=Math.hypot(g.x-p.x,g.z-p.z);if(d>5&&d<bd){bd=d;to=g}}if(!to){z.rockT=2;return}z.rockT=rand(8,13)-3*q.w;hopTo(z,'smash');z.g.rotation.y=Math.atan2(to.x-p.x,to.z-p.z);X.rock(z,to,q)}
 // ---- near the king: what the old habits did not know. Runs before them; true when it has chosen an action
 function duel(z,p,T,gd){const q=W(),ty=z.type,h=hero.position;if(T!==KING||z.act||z.stun>0||z.slow>0)return false;
  // a heavy blow is being prepared: away from it
  if(S.slamT>.45&&gd<5.2&&!z.sawM){z.sawM=1;if(ty!=='brute'&&ty!=='boss'&&ty!=='blob'&&chance(q.w*.75)){hopTo(z,'back');return true}}else if(!(S.slamT>0))z.sawM=0;
  // somebody aims at him: he jumps aside
  if(S.aim&&gd>3.5&&gd<26&&now>(z.dodT||0)&&(ty==='run'||ty==='hound'||ty==='skel'||ty==='ghost'||ty==='bomber')){const a=Math.abs(X.wrap(Math.atan2(p.x-h.x,p.z-h.z)-S.yaw));if(a<.07){z.dodT=now+rand(1.6,3.2)/q.w;if(chance(q.w*.6)){hopTo(z,'back',{ang:Math.atan2(h.x-p.x,h.z-p.z)+(chance(.5)?1.45:-1.45)});return true}}}
  // hounds wait for the pack and jump together, from behind first
  if(ty==='hound'&&q.w>.5&&gd<7.5&&gd>2){const l=hunters.filter(o=>o.type==='hound'&&dist(o.g.position,h)<8);if(l.length<3&&now-(z.packT=z.packT||now)<3.5)z.mc=Math.max(z.mc,.3);else if(l.length>2&&z.mc<=0)for(const o of l)if(o!==z&&!o.act)o.mc=Math.min(o.mc,rand(0,.22))}
  return false}
 // where a hunter stands while it is not his turn; null: the old way
 function stand(z,p,T,gd,near){const q=W();if(T!==KING||q.w<.5&&!S.isle)return null;const ty=z.type,h=hero.position;
  if(ty==='skel'||ty==='spit'||ty==='shaman'){const far=ty==='skel'?8.4:ty==='spit'?6.8:9.5;if(gd<far*.72){const a=Math.atan2(p.x-h.x,p.z-h.z)+.5*(z.off>0?1:-1);return{x:h.x+Math.sin(a)*(far+1.5),z:h.z+Math.cos(a)*(far+1.5),face:1,k:.95}}if(gd<far+2&&!(z.hitCd<.35)){const a=Math.atan2(p.x-h.x,p.z-h.z)+(z.off>0?.4:-.4);return{x:h.x+Math.sin(a)*far,z:h.z+Math.cos(a)*far,face:1,k:.55}}return null}
  // a bodyguard stands between the king and the healer
  if((ty==='armor'||ty==='shield')&&!z.tok&&gd>2.2){const o=hunters.find(o=>o.type==='shaman'||o.type==='skel'||o.type==='spit');if(o&&dist(o.g.position,h)<12){const c=o.g.position;return{x:h.x+(c.x-h.x)*.45,z:h.z+(c.z-h.z)*.45,face:1,k:1}}}
  if(z.sa!==undefined&&gd<8&&gd>near&&!z.tok&&hunters.length>2){const R=ty==='hound'?3.8:ty==='brute'||ty==='boss'?near:Math.min(3.1,near+1.3);return{x:h.x+Math.sin(z.sa)*R,z:h.z+Math.cos(z.sa)*R,face:gd<4.5?1:0,k:gd<4.5?.85:1.08}}return null}
 // after his own blow the quick one steps back, so that the answer hits the air
 function after(z){const q=W();if((z.type==='run'||z.type==='hound'||z.type==='walk'&&q.w>.95)&&!z.act&&chance((q.w-.3)*.8))hopTo(z,'back')}
 // the blow comes when the king is open: his swing is over, he aims or reloads
 const haste=z=>{const q=W().w;return z.tok&&(S.slash<=0||S.aim||S.reload>0)?1+.55*Math.max(0,q-.4):1};
 // ---- the great one chooses the moment for his gift
 function gift(z,p,k){const q=W();if(q.w<.5)return k;const g=pads.filter(o=>!(o.tower.off>0)&&Math.hypot(o.x-p.x,o.z-p.z)<(k===2?8.5:17)).length,D=Math.hypot(hero.position.x-p.x,hero.position.z-p.z),ok={0:D>4&&D<16||z.fd0<40,1:zombies.length<70,2:g>0||D<6,3:g>0,4:D<6.5||sides[z.side].gate.hp>0&&(z.fd0??99)<8,5:1};if(z.kind===5){const l=[0,1,2,3,4].filter(i=>i===2?pads.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<8.5)||D<6:i===3?g>0:i===4?D<6.5:i===0?D>4&&D<16:zombies.length<70);return l.length?l[Math.random()*l.length|0]:1}if(ok[k])return k;return(z.giftT=(z.giftT||0)+1)>8?(z.giftT=0,k):-1}
 // ---- the next wave answers to the guns the player likes most
 const AGAINST={0:[['shield',8],['skel',9],['ghost',11],['armor',4]],1:[['run',3],['hound',6],['flyer',9]],2:[['run',3],['skel',9],['hound',6]],3:[['armor',4],['brute',6],['skel',9]],4:[['hound',6],['run',3],['blob',14]],f:[['ghost',11],['flyer',9],['brute',6]]},WHY=['пулемётов','пушек','мороза','Теслы','снайперов'],WHO={shield:'щитоносцы',skel:'скелеты-лучники',ghost:'призраки',armor:'бронированные',run:'бегуны',hound:'гончие',flyer:'летуны',brute:'громилы',blob:'слизни'};
 function adapt(l,w){const q=W();S.learn='';if(!q.adapt||w<4||S.isle||pads.length<3)return l;const c=[0,0,0,0,0];for(const p of pads)c[p.tower.k]+=p.tower.lv;const all=c.reduce((a,b)=>a+b,0),k=c.indexOf(Math.max(...c)),share=c[k]/all,fence=traps.filter(t=>HOLD[t.k]).length>=8;if(share<.34&&!fence)return l;const key=fence&&share<.6?'f':k,can=AGAINST[key].filter(a=>w>=a[1]).map(a=>a[0]);if(!can.length)return l;const t=can[(w*7+k)%can.length];let n=Math.round(l.length*q.adapt*(.5+share));const o=l.map(x=>x);for(let i=1;i<o.length&&n>0;i+=2)if(o[i]==='walk'||o[i]==='run'&&t!=='run'){o[i]=t;n--}if(t==='brute'){let b=0;for(let i=0;i<o.length;i++)if(o[i]==='brute'&&++b>3+w/4)o[i]='armor'}S.learn=key==='f'?`Враг изучил твои преграды: идут ${WHO[t]}`:`Враг приспособился: против ${WHY[k]} идут ${WHO[t]}`;return o}
 return{W,reset,side,enlist,think,guard,march,duel,stand,after,haste,gift,adapt,get v(){return[vx,vz]},get now(){return now},hunters:()=>hunters}}
