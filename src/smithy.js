// ===== the anvil of the king: pieces of broken enemies are hammered into his sword or his armour. The king looks down at the work himself.
// A ring closes on a glowing spot; the blow must fall at the moment it closes. The better the blows, the stronger the thing until the battle ends
import * as THREE from 'three';
import {hammerMesh} from './hammer.js';
import {Kit,B,C,SP,CP,H,planar,M,basic,mesh,metalTex,metalN,plateTex,plateB,dotTex} from './world.js';
const {sin,cos,min,max,abs,random,hypot,PI}=Math,rnd=(a,b)=>a+random()*(b-a),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
export const COST=5,BLOWS=10,CAP={sword:100,armor:40};
const AX=-23.6,AY=1.085,AZ=6.9,WORD=[['Мимо','m'],['Слабо','w'],['Хорошо','g'],['Точно!','p']],PTS=[0,.3,.68,1];
const CSS=`
#smithui{position:fixed;inset:0;z-index:32;display:none;touch-action:none;color:#e9dfca;font:400 19px/1.3 Philosopher,Georgia,serif;user-select:none;-webkit-user-select:none;background:radial-gradient(120% 90% at 50% 52%,#0000 40%,#07060acc)}
#smithui.on{display:block}
#smithui>div{position:absolute;left:50%;transform:translateX(-50%);text-align:center;width:min(720px,94vw)}
#smithui h2{margin:0;font:400 34px/1.1 Forum,Philosopher,serif;color:#e9dfca}
#smithui .up{top:calc(16px + env(safe-area-inset-top))}#smithui .up p{margin:6px 0 0;color:#cbbfa8}
#smithui .pips{display:flex;justify-content:center;gap:8px;margin-top:14px}#smithui .pips i{width:26px;height:10px;background:#0a0b0ecc;box-shadow:inset 0 0 0 1px #565d6a}
#smithui .pips i.m{background:#3a1216;box-shadow:inset 0 0 0 1px #7c1520}#smithui .pips i.w{background:#7a4a20}#smithui .pips i.g{background:#d08a30}#smithui .pips i.p{background:#ffe2a0;box-shadow:0 0 12px #ff9a3a}
#smithui .word{top:32%;font:400 44px/1 Forum,serif;opacity:0;text-shadow:0 2px 12px #000}#smithui .word.go{animation:smw .7s ease-out}#smithui .word.p{color:#ffdf90}#smithui .word.g{color:#f0b060}#smithui .word.w{color:#c0a080}#smithui .word.m{color:#e0705a}
@keyframes smw{0%{opacity:0;translate:0 14px}18%{opacity:1;translate:0 0}70%{opacity:1}100%{opacity:0;translate:0 -18px}}
#smithui .dn{bottom:calc(20px + env(safe-area-inset-bottom));display:flex;gap:12px;justify-content:center;flex-wrap:wrap;align-items:center}
#smithui button{min-height:52px;padding:8px 26px;font:400 19px/1.15 Philosopher,serif;color:#e9dfca;background:#1d2027;border:0;box-shadow:inset 0 0 0 1px #565d6a;cursor:pointer}#smithui button:hover,#smithui button:focus-visible{background:#343944;outline:none}
#smithui button.big{font:400 23px/1.1 Forum,serif;color:#fff6e4;padding:8px 46px 8px 28px;background:var(--velvet,none) 0 50%/100% 100%,#4c0f1b;box-shadow:none;clip-path:polygon(0 0,100% 0,calc(100% - 15px) 50%,100% 100%,0 100%)}#smithui button.big:disabled{opacity:.45}
#smithui kbd{font:inherit;color:#fff6e4;background:#0a0b0e;box-shadow:inset 0 0 0 1px #565d6a;padding:1px 8px}
body.mini :is(#hud,#top,#mini,.round,.zone,#next,#hint,#panel,#buffs,#combo,#boss,#quest,#cross,#ammo,#gps,#tut,#modes,#pick,#mark,#adv,#team,#tags,#fps){visibility:hidden!important}
@media (max-height:520px){#smithui h2{font-size:25px}#smithui .up p{font-size:16px;margin:2px 0 0}#smithui .pips{margin-top:6px}#smithui .word{top:36%;font-size:34px}#smithui button{min-height:44px}#smithui .dn{bottom:8px}}
@media (max-width:600px){#smithui .pips i{width:22px}#smithui h2{font-size:28px}}`;
export function makeSmithy(X){const {S,cam,room,sfx,beep,hammerSnd}=X,arm=room.arm;let on=false,kind='sword',ui,T0=0,beats=[],res=[],heat=1,h=null,hit=null,shake=0,done=0,nextTick=0,last=0,combo=0,gain=0,fov=60;
 // ---- the things on the anvil
 const steel=M(0xffffff,{map:metalTex,normalMap:metalN,metalness:.85,roughness:.42,color:0x8a8f9a,emissive:0xff4a10,emissiveIntensity:0}),plate=M(0xffffff,{map:plateTex,normalMap:plateB,metalness:.85,roughness:.45,color:0x747a86,emissive:0xff4a10,emissiveIntensity:0});
 const work={sword:new THREE.Group(),armor:new THREE.Group()};
 {const g=new THREE.BoxGeometry(1.24,.03,.105,40,2,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=cl((x+.62)/1.24),t=k>.86?1-(k-.86)/.14:1,z=p.getZ(i);p.setZ(i,z*t*(1+.04*sin(x*23)));p.setY(i,p.getY(i)*(1-.72*abs(z)/.0525)*(.35+.65*t))}g.computeVertexNormals();mesh(planar(g,1.4),steel,0,.016,0,work.sword);
  const t=new Kit();t.a(B(.2,.022,.036),0xffffff,[-.71,.014,0]);mesh(planar(t.geo(),1),steel,0,0,0,work.sword)}
 {const g=new THREE.SphereGeometry(.33,34,18,0,PI*2,0,1.16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);p.setXYZ(i,x*1.12,(y-.13)*.62+.035*Math.exp(-x*x*180),z*.94)}g.computeVertexNormals();mesh(planar(g,1.5),plate,0,0,0,work.armor);const r=new Kit();r.a(new THREE.TorusGeometry(.305,.014,6,40),0xffffff,[0,.012,0],[H,0,0],[1.12,.94,1]);mesh(planar(r.geo(),1),plate,0,0,0,work.armor)}
 for(const k in work){work[k].position.set(AX,AY,AZ-.02);work[k].visible=false;arm.add(work[k])}
 const SPOT={sword:[-.4,.12,.4,-.2,.3,-.06,.46,-.32,.2,0].map(x=>[x,.034,0]),armor:[[-.16,0,.1],[.15,0,.12],[0,0,-.02],[.2,0,-.08],[-.2,0,-.06],[.02,0,.18],[-.08,0,.02],[.1,0,.04],[-.02,0,-.12],[0,0,.08]].map(([x,,z])=>[x,(Math.sqrt(max(.01,.33*.33-(x/1.12)**2-(z/.94)**2))-.13)*.62+.036,z])};
 // the piece that lies there when nobody works
 const idle=new THREE.Group();mesh(planar(new Kit().a(B(.62,.034,.085),0xffffff,[0,0,0],[0,.3,0]).geo(),1.4),M(0xffffff,{map:metalTex,metalness:.8,roughness:.5,color:0x8a8078,emissive:0xff5a18,emissiveIntensity:.9}),0,.018,0,idle);idle.position.set(AX,AY,AZ-.05);arm.add(idle);
 // ---- the hammer in the mailed fist of the king
 const tool=new THREE.Group();tool.add(hammerMesh());{const k=new Kit(),d=0x3a3f4a,l=0x5c6370;k.a(B(.105,.115,.1),d,[0,.075,.0]).a(CP(.03,.05),l,[.035,.12,.045],[H,0,.2]).a(CP(.03,.05),l,[-.03,.115,.048],[H,0,0]).a(CP(.03,.05),l,[.002,.07,.052],[H,0,0]).a(CP(.03,.05),l,[-.012,.03,.048],[H,0,0]).a(C(.056,.072,.13,12),l,[.01,-.01,-.085],[.8,0,0]).a(C(.072,.094,.36,12),d,[.02,-.175,-.255],[.8,0,0]).a(new THREE.TorusGeometry(.076,.012,6,18),0x9a7a3a,[.012,-.055,-.13],[.8-H,0,0]);for(let i=0;i<3;i++)k.a(new THREE.ConeGeometry(.018,.08,5),l,[-.035+i*.035,.15,-.02]);const o=mesh(planar(k.geo(),2),M(0xffffff,{vertexColors:true,map:plateTex,normalMap:plateB,metalness:.88,roughness:.45,envMapIntensity:1.1}),0,0,0,tool);o.castShadow=false}
 tool.visible=false;arm.add(tool);const HEAD=.885;
 const pose=(Yv,Zv,at)=>{const y=Yv.clone().normalize(),x=y.clone().cross(Zv).normalize(),z=x.clone().cross(y);return{q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)),p:at}};
 const REST=pose(V(.2,.86,-.12),V(.05,-.1,1).negate(),V(AX-.44,1.36,AZ-.72)),HIGH=pose(V(.22,.8,-.62),V(0,.6,1).negate(),V(AX-.34,1.62,AZ-.74));
 const down=w=>{const y=V(.86,-.13,.5+.25*(w.x-AX)).normalize(),z=V(0,-1,0),p=pose(y,z,null);p.p=w.clone().addScaledVector(y,-HEAD).add(V(0,.165,0));return p};
 // ---- light and fire: a ring that closes, a spot that glows, sparks
 const add=o=>({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false,...o}),ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,72),basic(0xffc060,add({opacity:0}))),aim=new THREE.Mesh(new THREE.RingGeometry(.8,1,56),basic(0xfff0c0,add({opacity:0}))),spot=new THREE.Sprite(new THREE.SpriteMaterial(add({map:dotTex,color:0xffa040,opacity:0}))),glow=new THREE.Sprite(new THREE.SpriteMaterial(add({map:dotTex,color:0xff7020,opacity:0})));
 [glow,spot,ring,aim].forEach((o,i)=>{o.renderOrder=20+i;o.visible=false;arm.add(o)});
 const N=240,sp=new Float32Array(N*3),sc=new Float32Array(N*3),sv=[];for(let i=0;i<N;i++){sv.push([0,0,0,0]);sp[i*3+1]=-50}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));const SPK=new THREE.Points(sg,new THREE.PointsMaterial({size:.034,map:dotTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));SPK.frustumCulled=false;SPK.visible=false;arm.add(SPK);let sh=0;
 const burst=(p,n,v)=>{for(let i=0;i<n;i++){const o=sh=(sh+1)%N,a=rnd(0,6.283),u=rnd(.15,1);sp[o*3]=p.x;sp[o*3+1]=p.y+.01;sp[o*3+2]=p.z;sv[o]=[cos(a)*v*u,rnd(.4,1.5)*v*.7,sin(a)*v*u,rnd(.35,.95)]}};
 // ---- the page over it
 function page(){if(ui)return;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);ui=document.createElement('div');ui.id='smithui';ui.innerHTML='<div class="up"><h2></h2><p></p><div class="pips"></div></div><div class="word"></div><div class="dn"></div>';document.body.appendChild(ui);ui.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();blow()})}
 const q=s=>ui.querySelector(s),now=()=>performance.now()/1000;
 function buttons(l){const d=q('.dn');d.innerHTML='';for(const [t,c,fn,off] of l){const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.disabled=!!off;b.onclick=e=>{e.stopPropagation();fn()};d.appendChild(b)}}
 function open(k){if(on||!(S.scrap>=COST)||(k==='sword'?S.honeS:S.honeA)>=CAP[k])return false;page();kind=k;on=S.mini=true;fov=cam.fov;document.body.classList.add('mini');X.unlock();ui.classList.add('on');begin();return true}
 function begin(){X.take(COST);res=[];beats=[];let t=1.7;for(let i=0;i<BLOWS;i++){beats.push(t);t+=max(.6,.98-.042*i)+(i===4||i===7?.22:0)}T0=now();heat=1;hit=null;h=null;done=0;nextTick=0;combo=0;gain=0;last=now();
  for(const k in work)work[k].visible=k===kind;idle.visible=false;tool.visible=SPK.visible=true;for(const o of[glow,spot,ring,aim])o.visible=true;
  q('h2').textContent=kind==='sword'?'Перековать меч':'Перековать доспех';q('p').innerHTML=X.touch()?'Коснись экрана, когда кольцо сомкнётся':'Бей, когда кольцо сомкнётся: <kbd>Пробел</kbd> или <kbd>ЛКМ</kbd>';q('.pips').innerHTML='<i></i>'.repeat(BLOWS);buttons([['Бросить работу','',close]]);sfx('chain',.3,1.2,.3)}
 const world=i=>V(...SPOT[kind][i%10]).add(work[kind].position);
 function tell(i,r){res[i]=r;const [w,c]=WORD[r],e=q('.word');q('.pips').children[i].className=c;e.className='word '+c;e.textContent=combo>2&&r===3?`Точно! ×${combo}`:w;void e.offsetWidth;e.classList.add('go')}
 function blow(){if(!on||done)return;const t=now()-T0;let b=-1,bd=9;beats.forEach((q,i)=>{if(res[i]!==undefined)return;const d=abs(t-q);if(d<bd){bd=d;b=i}});if(h&&h.t<.16)return;h={t:0,i:b,r:-1};
  if(b<0||bd>.42){h.w=world(max(0,res.length));h.r=-1;return}const r=bd<.065?3:bd<.125?2:bd<.21?1:0;combo=r===3?combo+1:0;h.r=r;h.w=world(b).add(r?V():V(rnd(-.08,.08),0,rnd(-.05,.05)));tell(b,r)}
 function land(){const r=h.r,p=h.w;if(r<0){hammerSnd('dull',.3);shake=.2;return}hammerSnd(r?'anvil':'dull',[.4,.42,.55,.7][r]);if(r===3)sfx('clang',.2,1.5,.02);burst(p,[8,20,46,90][r],[1.1,1.6,2.2,3][r]);hit={t:0,p,r};shake=[.25,.35,.55,.85][r];heat=max(.35,heat-.045)}
 function finish(){done=now();const s=res.reduce((a,r)=>a+PTS[r||0],0)/BLOWS,k=kind==='sword'?'honeS':'honeA',a=kind==='sword'?2+10*s:1+4.5*s,was=S[k]||0;S[k]=min(CAP[kind],Math.round((was+a)*10)/10);gain=Math.round((S[k]-was)*10)/10;for(const o of[ring,aim,spot])o.visible=false;sfx('rune',.6,s>.7?1.2:.9,.1);if(s>.9)sfx('horn',.25,1.5,.5);
  const f=x=>String(x).replace('.',',');q('h2').textContent=s>.9?'Королевская работа':s>.65?'Добрая сталь':s>.35?'Сойдёт для боя':'Сталь остыла';q('p').textContent=kind==='sword'?`Урон мечом и кулаками +${f(gain)}%. Всего до конца битвы +${f(S[k])}%`:`Урон по королю −${f(gain)}%. Всего до конца битвы −${f(S[k])}%`;
  buttons([[`Ещё раз, обломков ${S.scrap} из ${COST}`,'big',begin,S.scrap<COST||S[k]>=CAP[kind]],['Готово','',close]]);X.saved()}
 function close(){if(!on)return;on=S.mini=false;cam.fov=fov;cam.updateProjectionMatrix();document.body.classList.remove('mini');ui.classList.remove('on');for(const k in work)work[k].visible=false;idle.visible=true;tool.visible=SPK.visible=false;for(const o of[glow,spot,ring,aim])o.visible=false;X.closed()}
 const tmp=V(),tq=new THREE.Quaternion();
 return{get on(){return on},open,close,blow,
  key(e){if(e.code==='Escape'||e.code==='KeyO'||e.code==='KeyP')close();else if(done){if((e.code==='Enter'||e.code==='Space')&&now()-done>.5){e.preventDefault();close()}}else if(['Space','KeyK','KeyE','Enter','KeyF'].includes(e.code)){e.preventDefault();blow()}},
  // once a frame, by the clock on the wall: the speed of the battle does not hurry the hand
  step(){const n=now(),dt=min(.05,n-last);last=n;const t=n-T0;let i=beats.findIndex((_,i)=>res[i]===undefined);
   if(!done&&i>=0&&t>beats[i]+.24&&!(h&&h.i===i)){combo=0;tell(i,0);hammerSnd('dull',.12);i=beats.findIndex((_,j)=>res[j]===undefined)}
   if(!done&&i<0&&(!h||h.t>.35))finish();
   // the bellows count the time: a low breath before every blow
   if(!done&&nextTick<BLOWS&&t>beats[nextTick]-.42){beep(92,.09,'sine',.09,.8);nextTick++}
   // where the camera stands: the eyes of the king over the anvil
   const tall=max(0,1.1-cam.aspect);shake*=Math.exp(-dt*9);tmp.set(AX+.02+rnd(-1,1)*shake*.012,2.02+tall*.55+rnd(-1,1)*shake*.012,AZ-1.32-tall*.55);cam.position.copy(tmp);cam.lookAt(AX,AY+.03-tall*.05,AZ+.02);if(abs(cam.fov-52)>.05){cam.fov=52;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
   // the ring
   if(!done&&i>=0){const w=world(i),d=beats[i]-t,L=.95,k=cl(1-d/L);ring.position.copy(w);aim.position.copy(w);spot.position.copy(w);ring.quaternion.copy(cam.quaternion);aim.quaternion.copy(cam.quaternion);const r=.058+.3*max(0,d/L);ring.scale.setScalar(d>L?.0001:r);ring.material.opacity=d>L?0:.25+.75*k;ring.material.color.set(abs(d)<.065?0xffffff:0xffb850);aim.scale.setScalar(.058);aim.material.opacity=.35+.4*k;spot.scale.setScalar(.2+.06*sin(n*9));spot.material.opacity=.35+.5*k}
   // the hammer
   let A=REST,Bq=HIGH,k=0;const wait=!done&&i>=0?cl(1-(beats[i]-t)/.7):0;if(h){h.t+=dt;const D=down(h.w),U=.075;if(h.t<U){A=HIGH;Bq=D;k=(h.t/U)**1.6}else{if(!h.l){h.l=1;land()}const u=cl((h.t-U-.03)/.34);A=D;Bq=wait>.4?HIGH:REST;k=u<0?0:sm(u);if(u>=1)h=null}}else k=sm(wait);
   tool.position.lerpVectors(A.p,Bq.p,k);tool.quaternion.copy(tq.copy(A.q).slerp(Bq.q,k));
   if(!h)tool.position.y+=.008*sin(n*2.1);
   // the metal cools and flares where it is struck
   const fl=hit?Math.exp(-(hit.t+=dt)*7):0,m=kind==='sword'?steel:plate;heat=max(done?.08:.35,heat-dt*(done?.35:.012));m.emissiveIntensity=heat*heat*.5+fl*.7;m.emissive.setRGB(1,.14+.22*heat+.2*fl,.02+.08*heat*heat);glow.position.set(AX,AY+.05,AZ);glow.scale.set(1.5,.9,1);glow.material.opacity=.09*heat+.26*fl;
   let live=0;for(let j=0;j<N;j++){const s=sv[j];if(s[3]<=0)continue;live++;s[3]-=dt;s[1]-=7.5*dt;sp[j*3]+=s[0]*dt;sp[j*3+1]+=s[1]*dt;sp[j*3+2]+=s[2]*dt;if(sp[j*3+1]<AY-.02&&hypot(sp[j*3]-AX,(sp[j*3+2]-AZ)*2)<.45&&s[1]<0){s[1]*=-.45;s[0]*=.7;s[2]*=.7}const c=cl(s[3]*2);sc[j*3]=2.6*c;sc[j*3+1]=1.5*c*c;sc[j*3+2]=.5*c*c*c;if(s[3]<=0)sp[j*3+1]=-50}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true}}}
