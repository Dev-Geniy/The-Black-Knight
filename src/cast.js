// ===== the people of Solvik as actors: who stands where, how they walk between the houses, the little mark over a head that waits for a word,
// and a talk: the picture is on the one who speaks, a press goes to the next words. Both the day before the Night of Ash and the three days after it use it.
import * as THREE from 'three';
import {zombieModel,foeAnim,boneAt,BONE} from './foes.js';
const {sin,cos,atan2,hypot,PI,min,max,ceil}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},wrap=a=>atan2(sin(a),cos(a));
export const NAME={ulf:'Ульф',gunnar:'Гуннар',torstein:'Торстейн',tora:'Тора',hakon:'Хакон',arne:'Арне',solveig:'Сольвейг',astrid:'Астрид',kari:'Кари',brand:'Бранд',ingrid:'Ингрид',eyvind:'Эйвинд',signe:'Сигне',bjorn:'Бьорн',halli:'Халли',frida:'Фрида',eirik:'Эйрик',asne:'Асне',liv:'Лив',sven:'Свен',orm:'Орм',tord:'Торд',leif:'Лейф',vigi:'Вигги',roald:'Роальд'};
export const SIZE={ulf:1.09,gunnar:1.07,torstein:.97,tora:.92,hakon:1.05,arne:.72,solveig:.7,astrid:.95,kari:.96,brand:1.1,ingrid:.97,eyvind:1.02,signe:.96,bjorn:.99,halli:.94,frida:.97,asne:.97,liv:.66,sven:1.01,orm:1.03,tord:1.06,leif:.98,vigi:1.06,roald:1.02};
// four of them have no body of their own: the cloth is another colour
export const BODY={halli:'p_sven',frida:'p_ranveig',tord:'p_bjorn',leif:'p_geir',vigi:'p_brand',roald:'p_sven'},TINT={halli:[.72,.86,1.12],frida:[1.12,.82,.72],tord:[1.3,1.26,1.16],leif:[.82,.9,1.1],vigi:[.62,.6,.7],roald:[.6,.62,.78]};
export const dressed=k=>{const o=zombieModel(BODY[k]||'p_'+k,null,false);if(TINT[k])o.own[1].color.setRGB(...TINT[k]);return o};
export const SIT={w:1,kneel:1,ax:[-.75,-.75],az:[-.1,.1],el:[-1,-1],tilt:.14,hx:.06,jaw:.02,soft:1};
let MK=null;const markTex=()=>{if(MK)return MK;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.beginPath();x.ellipse(48,42,38,30,0,0,7);x.moveTo(34,66);x.lineTo(30,90);x.lineTo(56,70);x.fillStyle='#15171ce0';x.fill();x.lineWidth=4;x.strokeStyle='#d8a24a';x.beginPath();x.ellipse(48,42,38,30,0,0,7);x.stroke();x.fillStyle='#f0e4c8';for(const q of[-1,0,1]){x.beginPath();x.arc(48+q*17,42,5.5,0,7);x.fill()}MK=new THREE.CanvasTexture(c);MK.colorSpace=THREE.SRGBColorSpace;return MK};

// O: talks, met [ids], told(k) the kept answers, busy(on) a talk begins or ends, tools(o,dt), light(), picked(k,n), hidden() no marks now
export function makeCast(X,A,O){const {S,hero,scene,cam}=X,H=A.H,h=hero.position,men=[],v=V(),w=V();let T=0,choice=null;
 const who=k=>men.find(o=>o.id===k),dist=(p,x,z)=>hypot(p.x-x,p.z-z);
 function add(k,x,z){const o=dressed(k);o.g.scale.setScalar(SIZE[k]||1);o.g.position.set(x,H(x,z),z);scene.add(o.g);Object.assign(o,{id:k,n:NAME[k],c3:1,tx:x,tz:z,sp:1.2,wait:Math.random()*3,cd:0,hp:6});men.push(o);A.join(o);return o}
 function drop(o){scene.remove(o.g);for(const q of[o.sp_,o.ax,o.mk,o.lg])if(q)scene.remove(q);o.own.forEach(m=>m.dispose());const i=men.indexOf(o);if(i>=0)men.splice(i,1);A.leave(o)}
 function mark(o,on,dt=0){T+=dt;if(on&&!o.mk){o.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:markTex(),depthWrite:false,transparent:true,fog:false}));o.mk.scale.setScalar(.46);scene.add(o.mk)}if(o.mk){o.mk.visible=!!on&&o.g.visible&&!O.hidden();const p=o.g.position;o.mk.position.set(p.x,p.y+(o.sit?1.35:1.95)*o.g.scale.x+.28+.04*sin(performance.now()/385+p.x),p.z)}}
 function put(o,x,z,ry){o.g.position.set(x,H(x,z),z);o.tx=x;o.tz=z;if(ry!==undefined)o.g.rotation.y=ry;o.g.visible=true}
 function walk(o,dt,sp=1.2){const p=o.g.position,dx=o.tx-p.x,dz=o.tz-p.z,d=hypot(dx,dz);if(d>.3&&sp){let a=atan2(dx,dz);if((o.rt=(o.rt||0)-dt)>0)a+=o.rs*1.35;o.g.rotation.y+=wrap(a-o.g.rotation.y)*min(1,dt*6);const s=min(d,sp*dt),x0=p.x,z0=p.z;p.x+=sin(a)*s;p.z+=cos(a)*s;X.pl().push(p,.3);if(hypot(p.x-x0,p.z-z0)<s*.4){o.sk=(o.sk||0)+dt;if(o.sk>.3){o.sk=0;o.rs=-(o.rs||1);o.rt=.6+Math.random()*.7}}else o.sk=0}p.y=H(p.x,p.z);return d}
 const turn=(o,x,z,dt,k=5)=>{const p=o.g.position;o.g.rotation.y+=wrap(atan2(x-p.x,z-p.z)-o.g.rotation.y)*min(1,dt*k)};
 // ---- a talk while he plays: the words go one after another, whoever speaks stops his work or walks beside him, and the player keeps his eye and his legs.
 // then: called at once, so the next task begins under the words; wait:1 calls it after the last word. along:1 the first of them keeps up with him.
 // What the story says next waits for its turn; what the player begins himself cuts the talk that is going on
 let now=null,deep=0;const line=[],CALM={w:.7,ax:[-.1,-.13],az:[-.05,.06],el:[-.3,-.34],tilt:.03,hx:.04,jaw:.02,soft:1};
 const text=l=>({t:l[0]?`${NAME[l[0]]}: «${l[1]}»`:l[1],s:1.7+l[1].length*.056});
 const then_=q=>{const f=q.then;q.then=null;if(!f)return;deep++;try{f()}finally{deep--}};
 function live(q){if(!deep&&!(now&&now.keep))hush();if(now||line.length){line.push(q);if(!q.wait)then_(q);return}now=q;if(!q.wait)then_(q)}
 function fin(q){for(const o of q.cast){o.cp=null;if(o.g.visible&&!o.sit){o.tx=o.g.position.x;o.tz=o.g.position.z}}if(q.ask){choice={k:q.k,go:()=>{X.save();then_(q)},Q:{ask:q.ask}};X.offer(q.ask.t,q.ask.o.map((e,j)=>({i:(q.ask.i||['🤝','✋'])[j],n:e[0],d:e[1],f:'',k:j+1})),'tale')}else then_(q)}
 function tick(dt){if(!now){if(line.length)now=line.shift();else return}const q=now;q.lt+=dt;if(S.talkOn&&(q.i>=0||q.late))q.lt=0;if(q.i<0&&q.late&&S.talkOn)return;if(q.i<0||q.lt>.35){q.i++;q.lt=0;if(q.i>=q.L.length){now=null;fin(q);return}q.on&&q.on(q.i);X.talk(text(q.L[q.i]))}}
 const speaks=o=>!!now&&now.i>=0&&now.i<now.L.length&&S.talkOn&&now.L[now.i][0]===o.id,jawOf=o=>speaks(o)?.05+.16*max(0,sin(performance.now()/110))*max(0,sin(performance.now()/430+.4)):.02;
 // the body of one who takes part. False: he is not in the talk, or he goes on with his work and only his lips move
 function body(o,dt,busy){const q=now;if(!q||q.stay||!q.cast.includes(o)||!o.g.visible||busy&&o!==q.lead)return false;const p=o.g.position,d=dist(h,p.x,p.z);
  if(q.along&&o===q.lead&&!o.sit&&d>2.3){const a=atan2(p.x-h.x,p.z-h.z);o.tx=h.x+sin(a)*1.6;o.tz=h.z+cos(a)*1.6;walk(o,dt,cl(d*1.5,1.6,7));o.cp=null}
  else{if(!o.sit&&d<14)turn(o,h.x,h.z,dt,4);if(!o.sit)p.y=H(p.x,p.z);o.cp=o.sit?{...SIT,jaw:jawOf(o),hx:.02}:{...CALM,jaw:jawOf(o),hx:.04+.04*sin(performance.now()/900+p.x)}}
  foeAnim(o,dt,d<9?{at:[h.x,h.y,h.z]}:{});O.tools(o,dt);return true}
 const say=(...l)=>{const L=l.filter(Boolean);if(!L.length)return;if(!now&&!line.length)return X.talk(...L);const m=now&&now.words?now:line.find(q=>q.words);if(deep||now.keep){if(m)m.L.push(...L.map(t=>['',t]));else line.push({words:1,L:L.map(t=>['',t]),cast:[],i:-1,lt:0});return}hush();X.talk(...L)};
 // the words that are left are not said, but what had to follow them follows
 function hush(){while(now||line.length){const q=now||line.shift();now=null;q.i=q.L.length;if(q.then||q.ask)fin(q)}}
 function quiet(){now=null;line.length=0}
 // E: pose(o,i,lt) and view(i,lt) of its own, where the words are said lying or running
 function talk(k,then,E_={}){const Q=O.talks[k];if(!Q)return then&&then();O.met.includes(k)||O.met.push(k);const L=[...Q.l,...(E_.more||[])],cast=[...new Set(L.map(q=>q[0]).filter(q=>q!=='eirik'&&q))].map(who).filter(Boolean),lead=who(E_.lead||Q.lead||k)||cast[0];let i=-1,lt=0;const me=A.me;if(!lead&&!O.live)return then&&then();if(lead&&!cast.includes(lead))cast.push(lead);
  if(O.live)return live({k,L,cast,lead,then,wait:!!(E_.wait||Q.wait||Q.ask),ask:Q.ask,stay:E_.stay,along:E_.along||Q.along,keep:E_.keep,late:E_.late,on:E_.on,i:-1,lt:0});
  const p=lead.g.position;let a=atan2(h.x-p.x,h.z-p.z);if(!E_.stay){const d=dist(h,p.x,p.z);if(d>2.4||d<1.1){let b=null;for(let q=0;q<12;q++){const e=a+(q%2?1:-1)*ceil(q/2)*.5,f=V(p.x+sin(e)*1.75,0,p.z+cos(e)*1.75),x=f.x,z=f.z;X.pl().push(f,.4);if(hypot(f.x-x,f.z-z)<.1){b=[f.x,f.z,e];break}}if(b){h.set(b[0],H(b[0],b[1]),b[1]);a=b[2]}}
   // whoever else has a word stands behind the one he came to, out of the way of the eye
   cast.forEach((o,q)=>{if(o===lead)return;const e=a+(q%2?1:-1)*(1.75+.2*q);if(dist(o.g.position,p.x,p.z)>2.6||dist(o.g.position,h.x,h.z)<1.2||o.sit){o.was=[o.g.position.x,o.g.position.z,o.g.rotation.y];put(o,p.x+sin(e)*1.2,p.z+cos(e)*1.2)}})}hero.rotation.y=a+PI;
  const men_=[me,...cast],E=V(),F=V(),head=(o,out)=>{if(o.king)return out.set(o.g.position.x,o.g.position.y+(o.hy||1.86),o.g.position.z);boneAt(o,BONE.HEA,out);out.y+=.02;return out};
  const next=()=>{i++;lt=0;if(i>=L.length)return fin();X.talk((L[i][0]?`${NAME[L[i][0]]}: «${L[i][1]}»`:L[i][1]))};
  const fin=()=>{A.stop(cn);O.busy(0);for(const o of men)if(o.lens){o.lens=0;o.g.visible=true}me.g.visible=true;for(const o of cast){o.cp=null;o.g.visible=true;if(o.was){if(o.sit)put(o,...o.was);o.was=null}}me.cp=null;X.talk();S.camYaw=hero.rotation.y;const go=()=>{X.save();then&&then()};if(Q.ask){choice={k,go,Q};X.offer(Q.ask.t,Q.ask.o.map((q,j)=>({i:(Q.ask.i||['🤝','✋'])[j],n:q[0],d:q[1],f:'',k:j+1})),'tale')}else go()};
  const cn=A.play({men:men_,talk:k,T:99,run(dt){lt+=dt;T+=dt;if(i<0||lt>1.1&&!S.talkOn)next();if(i>=L.length)return;const [s,,shot]=L[i],sp=s==='eirik'?me:who(s)||lead,to=sp===me?lead:me;me.g.visible=true;if(!me.king)me.g.position.copy(h);if(E_.step)E_.step(dt,i,lt);
    for(const o of men_){const q=o===sp?(o===me?lead:me):sp,b=q.g.position,low=o===lead&&o.sit&&Q.sit;const j=o===sp&&s?.05+.17*max(0,sin(lt*9))*max(0,sin(lt*2.3+.4)):.02,u=.05*sin(T*1.1+o.g.position.x),own=E_.pose&&E_.pose(o,i,lt,j);if(own){if(own!==1)o.cp=own}else{if(!low)turn(o,b.x,b.z,dt,6);o.cp=low?{...SIT,jaw:j,hx:-.12+u}:{w:.7,ax:[-.22+u-(o===sp?.12*max(0,sin(lt*1.7)):0),-.24-(o===sp?.3*max(0,sin(lt*1.3+1)):0)],az:[-.06,.08],el:[-.45,-.5-(o===sp?.4*max(0,sin(lt*1.3+1)):0)],tilt:.05,hx:(s?.0:.22)+u,jaw:j,soft:1}}if(o.king){S.face=o.g.rotation.y;continue}if(!low)o.g.position.y=H(o.g.position.x,o.g.position.z);foeAnim(o,dt,{});o!==me&&O.tools(o,dt)}
    A.noHammer();if(E_.view&&E_.view(i,lt,dt)){if(me.king)me.g.visible=dist(h,cam.position.x,cam.position.z)>1.55;cam.updateMatrixWorld();O.light();return}
    head(sp,E);head(to,F);const dx=F.x-E.x,dz=F.z-E.z,l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,sd=(sp===me)?-1:1,k_=sm(lt/7);
    if(shot==='far'||!s){const r=3.1-.5*k_;cam.position.set((E.x+F.x)/2-uz*r,(E.y+F.y)/2+.12,(E.z+F.z)/2+ux*r);v.set((E.x+F.x)/2,(E.y+F.y)/2-.18,(E.z+F.z)/2)}
    else if(to.king){/* he is as wide as a door: the eye stands before him, not behind his shoulder */const r=min(l-.3,1.45)-.16*k_,o_=.62;cam.position.set(E.x+ux*r-uz*o_*sd,E.y+.1,E.z+uz*r+ux*o_*sd);v.set(E.x+uz*.1*sd,E.y-.1,E.z-ux*.1*sd)}
    else{const kg=sp.king?.55:0,r=l+.95+kg-.3*k_,o_=(F.y>E.y+.3?.95:.62)+kg*.5;cam.position.set(E.x+ux*r-uz*o_*sd,max(E.y,F.y)+.14,E.z+uz*r+ux*o_*sd);v.set(E.x+uz*.12*sd,E.y-.1,E.z-ux*.12*sd)}
    w.copy(cam.position);X.pl().push(w,.25);cam.position.x=w.x;cam.position.z=w.z;cam.position.y=max(cam.position.y,H(w.x,w.z)+.5);cam.lookAt(v);cam.updateMatrixWorld();
    // nobody's shoulder fills the corner of the picture
    for(const o of[sp,to])if(o.lens){o.lens=0;o.g.visible=true}if(me.king)me.g.visible=dist(h,cam.position.x,cam.position.z)>1.55;
    for(const o of men)if(o!==sp&&o!==to&&(o.g.visible||o.lens)){const n=dist(o.g.position,cam.position.x,cam.position.z)<1.7;if(n||o.lens){o.g.visible=!n;o.lens=n}}O.light()},
   off(){},end(){if(i>=L.length)return;next()}});O.busy(1);for(const o of men)if(o.mk)o.mk.visible=false;next()}
 function pick(k){const q=choice;choice=null;if(!q)return;O.picked(q.k,k);const r=q.Q.ask.r&&q.Q.ask.r[k-1];if(r)X.talk(r);q.go()}
 return{men,who,add,drop,mark,put,walk,turn,talk,pick,dist,tick,body,say,hush,quiet,jaw:jawOf,speaks,get talking(){return !!now||line.length>0}}}
