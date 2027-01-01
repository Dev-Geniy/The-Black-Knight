// ===== what the kings do in the arena, in the open war: the blade held before him, the answer to a blow caught in time, two blades locked, the last blow by the scale of strength.
// Nobody who never presses the key feels anything of it: by himself he turns blows aside by chance as before (bite in game.js).
import * as THREE from 'three';
import {GUARD,GUARDS,STRAIN,DAZE} from './pvp.js';
import {boneAt,pose,BONE} from './foes.js';
const {sin,cos,min,max,abs,hypot,atan2,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),sm=k=>{k=cl(k);return k*k*(3-2*k)};
// PERF: how long after the raising of the blade a blow is caught clean. GAP: he who only taps the key has no such luck
const PERF=.26,GAP=.35,NEAR=5.2,ANS=1.9,KEEP=['l1','l2','heavy','l3'];
const CSS=`#grd{position:fixed;left:50%;bottom:calc(19% + env(safe-area-inset-bottom));width:168px;height:7px;margin-left:-84px;border-radius:4px;background:#0b0a0dcc;border:1px solid #c9a15a88;opacity:0;transition:opacity .25s;pointer-events:none;z-index:6;overflow:hidden}#grd.on{opacity:1}#grd i{display:block;height:100%;width:100%;transform-origin:0 50%;background:linear-gradient(90deg,#7c8598,#e6ecf7)}#grd.low i{background:#e0442c}#grd.ans{border-color:#ffce6a;box-shadow:0 0 14px #ffb640aa}#grd.ans i{background:linear-gradient(90deg,#ffb640,#ffe9ad)}
#clash{position:fixed;left:50%;bottom:calc(27% + env(safe-area-inset-bottom));width:min(320px,70vw);transform:translateX(-50%) scale(.94);opacity:0;transition:opacity .15s,transform .15s;pointer-events:none;z-index:6;text-align:center;color:#f5ead2;font-weight:700;font-size:17px;text-shadow:0 1px 3px #000,0 0 10px #000}#clash.on{opacity:1;transform:translateX(-50%)}#clash div{position:relative;height:14px;margin-top:7px;border-radius:7px;border:1px solid #c9a15a;background:#0b0a0ddd;overflow:hidden}#clash u{position:absolute;top:0;bottom:0;left:0;background:linear-gradient(90deg,#8f97a8,#eef2fa)}#clash u+u{left:auto;right:0;background:linear-gradient(90deg,#d8402a,#7a1410)}#clash i{position:absolute;top:-3px;bottom:-3px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 10px #ffd27a}#clash b{position:absolute;top:0;bottom:0;background:#c9862a88}#clash b+b{background:#ffd860}#clash.fin u{display:none}#clash:not(.fin) b{display:none}
body.inmenu #grd,body.inmenu #clash,body.cine #grd,body.cine #clash,body.inroom #grd{display:none}`;
const SHIELD='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l7 2.5v5.6c0 4.6-3 8-7 9.9-4-1.9-7-5.3-7-9.9V5.5zM12 7v9M9 9.5h6"/></svg>';
export function makeGuard(X){const {S,hero,king,FX}=X,st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const bar=document.createElement('div');bar.id='grd';bar.innerHTML='<i></i>';const box=document.createElement('div');box.id='clash';box.innerHTML='<span></span><div><u></u><u></u><b></b><b></b><i></i></div>';document.body.append(bar,box);const fill=bar.firstChild,[lab,tr]=box.children,[u0,u1,b0,b1,mk]=tr.children,btn=document.getElementById('duck'),own=btn?btn.innerHTML:'';
  const G={on:false,t:0,st:100,off:9,brk:0,ans:0,mul:1,k:GUARD,jar:0,cl:null,fin:null,clT:14,finT:0,held:false,near:null,nT:0,rest:0,n:{block:0,parry:0,clash:0,won:0,last:0}};let P=null,K0=null,told={},icon=false;
  const can=()=>S.started&&!S.over&&!S.paused&&!S.choosing&&!S.room&&!S.she&&!S.human&&!S.smoke&&!S.poss&&!X.unarmed()&&!S.fists&&!S.bareH&&!S.aim&&S.build<0&&!S.nuke&&!S.cine&&!S.film&&!S.crow&&!S.air&&!S.swim&&!S.map&&!S.sit&&!S.clb&&!S.mini&&!S.tut&&S.down<=0&&!X.net()&&!X.bound();
  const up=()=>{if(!G.on)return;G.on=false;G.off=0};
  const raise=()=>{if(G.on||G.brk>0||G.cl||G.fin||S.dash>0)return;G.clean=G.off>GAP;G.on=true;G.t=0;S.duck=false;S.slash=0;S.cut=S.two=S.want=false;S.slamT=0;G.k=GUARD;X.sfx('sword',.22,1.5,.1)};
  const say=(k,t)=>{if(told[k])return;told[k]=1;X.banner(t)},mid=z=>{const h=hero.position,c=boneAt(z,BONE.CHE,V());return V((h.x*1.25+c.x*.75)/2,h.y+1.5,(h.z*1.25+c.z*.75)/2)};
  const face=p=>abs(wrap(atan2(p.x-hero.position.x,p.z-hero.position.z)-hero.rotation.y));
  const scan=ok=>{G.near=null;G.nD=99;if(ok)for(const z of X.foes(6)){const d=hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)-.4*z.g.scale.x;if(d<G.nD){G.nD=d;G.near=z}}};
  const spark=(p,n,big)=>{FX.sparks(p,n,[3,2.3,1.1],big?7:4.5,.08,big?.45:.3);X.flash(p,big?30:12,0xffe0a0)};
  const show=(on,fin)=>{box.className=(on?'on':'')+(fin?' fin':'')};
  function unlock(){const c=G.cl;G.cl=null;show(false);if(c){c.z.cine=null;c.z.cp=null}return c}
  function lock(z,dmg){G.cl={z,k:0,t:0,dmg,f:(z.type==='boss'?.56:z.chief?.5:.42)*(.9+.12*(X.mode()))};G.on=false;G.clT=22;G.n.clash++;z.cine=G;z.act=null;z.stun=0;z.bar.visible=false;show(true);lab.textContent=X.touch()?'Жми по врагу, дави!':'Жми удар, дави!';spark(mid(z),34,1);X.sfx('clang',.6,.7,.05);X.thud(.6,60);S.shake=max(S.shake,.4);S.stop=max(S.stop||0,.08)}
  function settle(win){const c=unlock(),z=c.z,h=hero.position,p=z.g.position,m=mid(z),d=hypot(p.x-h.x,p.z-h.z)||1;spark(m,46,1);X.ring(h.clone(),3,0xffe0a0,.35);X.sfx('clang',.7,1.1,.05);X.thud(.9,44);S.shake=max(S.shake,.55);S.stop=max(S.stop||0,.08);
    if(win){G.n.won++;z.stun=max(z.stun||0,z.type==='boss'?1.4:2);z.sst=z.stun;z.fk=.34;z.kx=(z.kx||0)+(p.x-h.x)/d*1.6;z.kz=(z.kz||0)+(p.z-h.z)/d*1.6;G.ans=1.8;G.mul=ANS+.3;X.pop(p,'Пересилил!','good')}
    else{G.brk=.85;S.hp-=c.dmg*.8;X.hurt();h.x+=(h.x-p.x)/d*.8;h.z+=(h.z-p.z)/d*.8;X.collide(h);X.pop(h,'Отбросил','crit');z.hitCd=max(z.hitCd,1.1)}}
  // the scale: a mark runs along it, the gold is the middle of his strength
  function last(z){G.fin={z,t:0,c:.5+rnd(-.22,.26),w:rnd(3.6,4.6)};G.on=false;show(true,true);const c=G.fin.c*100;b0.style.left=c-14+'%';b0.style.width='28%';b1.style.left=c-5+'%';b1.style.width='10%';lab.textContent=X.touch()?'Последний удар: жми на золоте':'Последний удар: бей на золоте';X.sfx('rune',.3,.6,.1)}
  const mark=f=>.5+.5*sin(f.t*f.w-1.57);
  function blow(){const f=G.fin,z=f.z,q=abs(mark(f)-f.c);G.fin=null;G.finT=14;show(false);if(z.dead||z.cine)return;if(q<.06){G.n.last++;X.pop(z.g.position,'Точно!','good');if(X.end(z))return;G.ans=1.2;G.mul=6}else{G.ans=1.2;G.mul=q<.15?2.4:1.1}S.want=true}
  return{G,can,get on(){return G.on},
    // the key that sits him down: with an enemy before him he raises the blade instead
    down(any){G.held=true;if(!can()||S.duck)return false;scan(true);if(!any&&!(G.near&&G.nD<NEAR))return false;raise();return true},
    up(){G.held=false;up()},
    // his hands are busy: no blow of his own now. A blow asked for after a clean catch comes at once
    busy(){if(G.cl||G.fin||G.brk>0)return true;if(!G.on)return false;if(S.want&&G.ans>0){up();return false}return true},
    press(){if(G.cl){G.cl.k+=.125;G.cl.n=(G.cl.n||0)+1;X.sfx('clang',.14,rnd(1.2,1.6),.05);S.shake=max(S.shake,.16);return true}if(G.fin){if(G.fin.t>.3)blow();return true}return false},
    answer(){if(!(G.ans>0))return 1;G.ans=0;const m=G.mul;G.mul=1;X.flash(hero.position.clone().setY(hero.position.y+1.4),16,0xffc060);S.stop=max(S.stop||0,.07);return m},get ready(){return G.ans>0},
    // an arrow from the front breaks on the blade
    arrow(p){if(!G.on||face(p)>1.3)return false;G.st-=4;G.jar=max(G.jar,.5);X.sfx('clang',.26,1.5,.05);return true},
    // a blow comes down on him. true: it is dealt with here
    take(z,heavy,dmg){if(G.cl||G.fin&&G.fin.z===z)return true;if(!G.on||face(z.g.position)>1.4)return false;const p=mid(z);z.hitCd=max(z.hitCd,1.3);G.k=GUARDS[heavy?'heavy':KEEP[random()*2|0]];G.kT=.5;G.rest=.8;
      if(G.clean&&G.t<PERF){G.n.parry++;G.st=min(100,G.st+14);G.ans=1.15;G.mul=ANS;z.stun=max(z.stun||0,z.type==='boss'?.55:heavy?.8:1);z.sst=max(z.sst||0,.9);z.fk=.34;z.fs=rnd(-1,1);if(z.act&&!heavy)z.act=null;spark(p,28,1);X.ring(hero.position.clone(),2.2,0xffd080,.3);X.sfx('clang',.55,1.25,.05);X.pop(p,'Отбил!','good');S.shake=max(S.shake,.28);S.stop=max(S.stop||0,.07);X.slow(.14);say('ans','Отбил вовремя: бей сразу, ответный удар вдвое сильнее');if(X.perk('parry'))S.hp=min(X.maxHp(),S.hp+3*X.perk('parry'));return true}
      if(heavy&&G.clT<=0&&G.st>25&&z.g.scale.x>1.3&&!z.act&&random()<.45){lock(z,dmg);return true}
      G.n.block++;G.st-=8+dmg*.95;G.jar=heavy?1.5:1;S.hp-=dmg*(heavy?.2:.08);spark(p,heavy?16:9,heavy);X.sfx('clang',heavy?.5:.32,heavy?.8:rnd(.95,1.2),.05);X.thud(heavy?.6:.3,60);S.shake=max(S.shake,heavy?.36:.16);
      if(G.st<=0){G.st=14;G.on=false;G.brk=1;S.hp-=dmg*.3;X.hurt();X.pop(hero.position,'Защита пробита','crit');X.sfx('shield',.5,.7,.1)}return true},
    step(dt,rdt){const ok=can();G.t+=dt;G.off+=dt;G.clT-=dt;G.finT-=dt;G.ans-=dt;G.brk-=dt;G.rest-=dt;G.kT=(G.kT||0)-dt;G.jar*=Math.exp(-dt*9);if(G.kT<=0)G.k=GUARD;
      if((G.nT-=dt)<=0){G.nT=.15;scan(ok);
        const want=!!(ok&&G.near&&G.nD<NEAR)||G.on;if(btn&&want!==icon){icon=want;btn.innerHTML=want?SHIELD:own;btn.setAttribute('aria-label',want?'Закрыться мечом':'Присесть и встать')}
        if(ok&&G.near&&G.nD<2.6&&S.hp<X.maxHp()*.7)say('hint',X.touch()?'Держи кнопку со щитом: король закроется мечом':`Держи ${X.key('KeyC')} рядом с врагом: король закроется мечом`);
        // a chief or a boss on his last breath
        if(ok&&G.finT<=0&&!G.fin&&!G.cl&&G.brk<=0&&S.dash<=0)for(const z of X.foes(2.6))if((z.type==='boss'||z.chief)&&z.born>=1&&!z.cine&&!z.scene&&z.hp>0&&z.hp<z.max*.14&&!(z.act&&z.act.k==='leap')){last(z);break}}
      if(!ok){if(G.cl)unlock();if(G.fin){G.fin=null;show(false)}up()}
      if(G.on&&!G.held&&G.t>.12)up();/* the key is held and the enemy is here now, or he has just answered: the blade goes up again */if(G.held&&!G.on&&ok&&G.brk<=0&&G.off>.12&&G.near&&G.nD<NEAR-1&&!(S.slash>0&&S.cut)&&G.ans<=0)raise();
      G.st=min(100,G.st+dt*(G.on?4:G.rest>0?8:24));
      /* while the two stand blade to blade the eye comes nearer, and goes back where it was */if(G.cl||G.fin){G.d0=G.d0??S.dist;S.dist+=(min(7,G.d0)-S.dist)*min(1,rdt*5)}else if(G.d0!==undefined){S.dist+=(G.d0-S.dist)*min(1,rdt*3);if(abs(S.dist-G.d0)<.06){S.dist=G.d0;G.d0=undefined}}
      const h=hero.position;let tz=null,pose_=null;
      if(G.cl){const c=G.cl,z=c.z;c.t+=dt;c.k-=(c.f+.1*c.t)*dt;tz=z;pose_=STRAIN;const p=z.g.position,d=hypot(p.x-h.x,p.z-h.z)||1,R=.95+.34*z.g.scale.x,e=(R-d)*min(1,dt*8);h.x-=(p.x-h.x)/d*e;h.z-=(p.z-h.z)/d*e;X.collide(h);z.g.rotation.y+=wrap(atan2(h.x-p.x,h.z-p.z)-z.g.rotation.y)*min(1,dt*10);z.cp={w:sm(c.t/.18),ax:[-1.5,-1.55],el:[-.75,-.8],az:[-.16,.16],tilt:.16-.14*c.k,hx:.1,jaw:.7+.2*sin(c.t*13),tz:.03*sin(c.t*31),y:-.02+.012*sin(c.t*27)};pose(z,dt,{});for(const o of X.foes(7))if(o!==z)o.hitCd=max(o.hitCd,.35);
        u0.style.width=cl(50+50*c.k,0,100)+'%';u1.style.width=cl(50-50*c.k,0,100)+'%';mk.style.left=cl(50+50*c.k,1,99)+'%';if(random()<rdt*30)FX.sparks(mid(z),2,[3,2,1],3.4,.06,.35);S.shake=max(S.shake,.1);if(z.dead)unlock();else if(abs(c.k)>=1||c.t>3.6)settle(c.k>0)}
      else if(G.fin){const f=G.fin,z=f.z;f.t+=rdt;tz=z;mk.style.left=100*mark(f)+'%';for(const o of X.foes(7))o.hitCd=max(o.hitCd,.4);X.slow(.05);if(z.dead||z.cine||hypot(z.g.position.x-h.x,z.g.position.z-h.z)>4.4){G.fin=null;G.finT=6;show(false)}else if(f.t>2.8){G.fin=null;G.finT=14;show(false)}}
      else if(G.brk>0)pose_=DAZE;else if(G.on){pose_=G.k;tz=G.near}
      if(tz&&!tz.dead){const a=atan2(tz.g.position.x-h.x,tz.g.position.z-h.z);hero.rotation.y+=wrap(a-hero.rotation.y)*min(1,dt*12);S.face=hero.rotation.y}
      // the pose: the same road into it as in the arena
      if(pose_){if(K0!==pose_){K0=pose_;P={...pose_,on:0,in:0}}P.in=min(1,P.in+dt*12);const b=pose_.bo,j=G.jar,s=G.cl?.02*sin(G.cl.t*40):0;P.bo=[b[0]+.08*j,b[1]-.15*j-(G.cl?.14*G.cl.k-s:0),b[2],b[3]+.09*j];P.hn=(pose_.hn||0)+.1*j;S.gK=P}else{S.gK=null;K0=null}
      const vis=ok&&(G.on||G.st<99||G.ans>0);bar.className=(vis?'on':'')+(G.st<28?' low':'')+(G.ans>0?' ans':'');if(vis)fill.style.transform=`scaleX(${cl(G.ans>0?G.ans/1.2:G.st/100).toFixed(3)})`},
    reset(){if(G.cl)unlock();G.fin=null;G.on=G.held=false;if(G.d0!==undefined){S.dist=G.d0;G.d0=undefined}G.st=100;G.brk=G.ans=0;G.clT=14;G.finT=0;S.gK=null;K0=null;show(false);bar.className=''}}}
