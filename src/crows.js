// ===== the gift of the Raven King: while the key is held, the king is a small flock of ravens. Two and a half times as fast as his run, over water, past the trees,
// unseen by the dead; it is paid for with his life and lets go of him by itself at the last twentieth of it. Here is the flock, the way it looks for a place to come together, the key, the button and the bar
import * as THREE from 'three';
import {ROCK} from './gps.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,PI,min,max,abs,random,hypot,atan2,ceil}=Math,rnd=(a,b)=>a+random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},wrap=a=>atan2(sin(a),cos(a)),now=()=>performance.now();
/* so high over the ground no house and no tree is in the way */const OVER=17,CEIL=60;
export const CROW={COST:.05,OUT:.05,NEED:.1,HOLD:300,K:2.5,HI:2.3};
// ---- a raven of few faces: a round breast, a bill, a wedge of a tail, wings of an arm and a hand. s says how solid a point is: the edges melt into the air
export const birdG=(()=>{const P=[],N=[],A=[],I=[],R=[[-.3,.02,.015,0],[-.14,.09,.075,0],[.08,.11,.105,0],[.24,.07,.075,.03],[.36,.045,.045,.045],[.54,.004,.005,.0]],n=6;
 R.forEach(([w,rx,ry,y],j)=>{for(let i=0;i<n;i++){const a=i/n*2*PI;P.push(sin(a)*rx,y+cos(a)*ry,w);N.push(sin(a),cos(a),0);A.push(j&&j<5?1:.55)}if(j)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}});
 const tri=L=>{const o=P.length/3;for(const [x,y,z,s] of L){P.push(x,y,z);N.push(0,1,0);A.push(s)}for(let i=1;i<L.length-1;i++)I.push(o,o+i,o+i+1)};
 tri([[0,.01,-.18,1],[-.14,-.01,-.5,0],[0,-.01,-.62,.05],[.14,-.01,-.5,0]]);
 for(const s of[-1,1]){tri([[s*.05,.045,.05,1],[s*.05,.045,.19,.9],[s*.42,.07,.24,.75],[s*.44,.04,-.22,0],[s*.24,.03,-.3,0],[s*.06,.02,-.2,.6]]);
  tri([[s*.42,.06,.04,1],[s*.42,.07,.24,.75],[s*.74,.06,.15,.55],[s*1.1,.05,.0,0],[s*1.0,.05,-.2,.02],[s*.72,.045,-.3,0],[s*.44,.04,-.22,0]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('sf',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);return g})();
// ---- the king as a cloud of points: from them the birds fly out and into them they come back
const BODY=(()=>{const o=[],w=y=>y>1.7?.13:y>1.35?.4:y>.95?.26:.2;for(let i=0;i<40;i++){const y=.12+1.85*((i*.618)%1),s=i%2?1:-1;o.push([s*w(y)*(.35+.65*((i*.367)%1)),y,(((i*.271)%1)-.6)*.4])}return o})();
const EYE=[.05,1.78,.12];
export function makeFlock(X){const {scene,small}=X,NB=small?15:26,B=[],O=new THREE.Object3D();let mode=0,t=0,yaw=0,yv=0,spd=0,T=.3,cry=0,trail=0;const c0=V(),cv=V(),v=V(),acc=V();
 const mat=new THREE.MeshLambertMaterial({color:0x0b0b11,side:THREE.DoubleSide,transparent:true,depthWrite:false,emissive:0x7c86a4,emissiveIntensity:0});/* at night the moon lies on their backs, or nobody would see where he flies */
 mat.onBeforeCompile=s=>{s.vertexShader='attribute vec2 iA;attribute float sf;varying float vS;varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vS=sf;vW=position.xz;{float w=max(0.,abs(position.x)-.05),o=max(0.,abs(position.x)-.44),f=sin(iA.x);transformed.y+=iA.y*(w*f*.95+o*sin(iA.x-1.1)*1.05)+(1.-iA.y)*w*.16;transformed.x*=1.-.24*iA.y*max(0.,cos(iA.x))*step(.05,abs(position.x));transformed.z-=.24*iA.y*max(0.,cos(iA.x))*o;}');
  // soft: the edge of the wing is worn away along the feathers, the back takes a cold sheen
  s.fragmentShader='varying float vS;varying vec2 vW;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float q=.5+.5*sin(abs(vW.x)*38.+vW.y*9.),a=smoothstep(.02,.52,vS+(q-.5)*.22);if(a<.03)discard;diffuseColor.a*=a*.96;diffuseColor.rgb+=vec3(.012,.016,.045)*q*vS;}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.35+.65*fract(abs(vW.x)*2.6+vW.y);')};mat.customProgramCacheKey=()=>'crows1';
 const geo=birdG.clone(),iA=new THREE.InstancedBufferAttribute(new Float32Array(NB*2),2);iA.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('iA',iA);
 const mesh=new THREE.InstancedMesh(geo,mat,NB);mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=!small;mesh.renderOrder=3;scene.add(mesh);
 // the bird that leads carries his burning eye
 const eye=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff0d8');g.addColorStop(.2,'#ff5a30');g.addColorStop(.55,'#a0140a66');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,32,32);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.visible=false;s.renderOrder=4;scene.add(s);return s})();
 for(let i=0;i<NB;i++){const a=i*2.4,r=Math.sqrt((i+.5)/NB);B.push({i,p:V(),q:V(),v:V(),s0:V(),a,r,side:sin(a)*r,back:i?cos(a)*r:1.25,h:i?((i*.618)%1)*2-1:.15,f:rnd(0,6),w:rnd(12,17),gl:rnd(0,6),s:i?rnd(.5,.72):.8,y:0,rl:0,k:0})}
 const at=(b,c,ry,o)=>{const [x,y,z]=b.i?BODY[b.i%BODY.length]:EYE;return o.set(c.x+cos(ry)*x+sin(ry)*z,c.y+y,c.z-sin(ry)*x+cos(ry)*z)};
 function start(c,ry,go){mode=1;t=0;yaw=ry;yv=0;c0.copy(c);cv.set(0,0,0);acc.set(0,0,0);mesh.visible=eye.visible=true;for(const b of B){at(b,c,ry,b.p);b.q.copy(b.p).sub(c);const a=atan2(b.q.x,b.q.z)+rnd(-.5,.5);b.v.set(sin(a)*rnd(2,6)-sin(ry)*go*.35,rnd(1,6),cos(a)*rnd(2,6)-cos(ry)*go*.35);b.y=ry+rnd(-1,1);b.rl=rnd(-1,1);b.k=.22}}
 // they come together in the shape of him
 function stop(T_=.3){if(mode!==1)return;mode=2;t=0;T=T_;for(const b of B)b.s0.copy(b.p)}
 function off(){mode=0;mesh.visible=eye.visible=false}
 function step(dt,c,ry,cam){if(!mode||dt<=0)return;t+=dt;const k1=min(1,dt*9),nt=X.night();mat.emissiveIntensity=.085*nt;v.copy(c).sub(c0).divideScalar(dt);if(v.lengthSq()>3600)v.set(0,0,0);acc.copy(v).sub(cv).multiplyScalar(k1/dt);cv.lerp(v,k1);c0.copy(c);spd=hypot(cv.x,cv.z);
  const y0=yaw,to=spd>1.5?atan2(cv.x,cv.z):ry;yaw+=wrap(to-yaw)*min(1,dt*7);yv+=(wrap(yaw-y0)/dt-yv)*min(1,dt*8);const go=sm(spd/11),fw=[sin(yaw),cos(yaw)],bank=cl(-yv*.42,-1.05,1.05),open=min(1,t*3.2);
  for(const b of B){const i=b.i,q=b.q;b.f+=dt*b.w*(1.12-.3*go);b.gl+=dt*(1.1+.5*b.r);let amp=1,yb,pit=0,sc=1,rl=bank;
   if(mode===1){b.a+=dt*(1.5+.6*b.r)*(1-go);/* he stands: they wheel round the place. He goes: a stretched flock, the leader before the rest */
    const wob=.22*sin(b.gl*1.7+i),cx=sin(b.a)*(.75+1.1*b.r),cz=cos(b.a)*(.75+1.1*b.r),lx=(b.side*1.75+wob)*(1-.12*go),lz=b.back*2.1-.35+.25*sin(b.gl*1.3+i*2),x=cx*(1-go)+(fw[1]*lx+fw[0]*lz)*go,z=cz*(1-go)+(fw[0]*-lx+fw[1]*lz)*go,y=.75+b.h*(.75-.15*go)+lx*sin(bank)*.55*go+.16*sin(b.gl*2.1+i*1.7);
    const K=20+22*open;b.v.x+=((x-q.x)*K-acc.x*.16)*dt;b.v.y+=((y-q.y)*K-acc.y*.1)*dt;b.v.z+=((z-q.z)*K-acc.z*.16)*dt;b.v.multiplyScalar(max(0,1-dt*(4+4*open)));q.addScaledVector(b.v,dt);b.p.copy(c).add(q);b.k=min(1,b.k+dt*4.5);
    const sx=cv.x+b.v.x*.8,sz=cv.z+b.v.z*.8;yb=hypot(sx,sz)>.6?atan2(sx,sz):yaw;pit=-atan2(cv.y+b.v.y*.7,spd+3)*.8;/* now and then one glides on open wings */amp=cl(.55+1.1*sin(b.gl*.9+i*1.3),.12,1);amp=max(amp,1-open,1-go);if(!i)amp=max(amp,.7)}
   else{const u=cl(t/T*(1.05+.35*((i*.367)%1))),e=u*u*(3-2*u);at(b,c,ry,v);const r=sin(PI*u)*.55,a=b.a+u*5;b.p.set(b.s0.x+(v.x-b.s0.x)*e+sin(a)*r,b.s0.y+(v.y-b.s0.y)*e+r*.5,b.s0.z+(v.z-b.s0.z)*e+cos(a)*r);sc=1-.82*sm((u-.55)/.45);yb=atan2(v.x-b.p.x,v.z-b.p.z)}
   const dy=wrap(yb-b.y);b.y+=dy*min(1,dt*12);b.rl+=(cl(rl-dy*1.4,-1.2,1.2)-b.rl)*min(1,dt*8);O.position.copy(b.p);O.rotation.set(cl(pit,-.9,.9),b.y,b.rl,'YXZ');O.scale.setScalar(b.s*b.k*sc*cl((b.p.distanceTo(cam)-.7)/1.6,.001,1));O.updateMatrix();mesh.setMatrixAt(i,O.matrix);iA.setXY(i,b.f,amp)}
  mesh.instanceMatrix.needsUpdate=true;iA.needsUpdate=true;const l=B[0];eye.position.set(l.p.x+sin(l.y)*.3,l.p.y+.05,l.p.z+cos(l.y)*.3);eye.scale.setScalar((.34+.05*sin(t*23)+.2*nt)*(mode===2?1-.4*cl(t/T):open));
  if(mode===1){if((trail-=dt)<=0){trail=small?.16:.07;X.wisp(B[1+(random()*(NB-1)|0)].p,cv,l.p)}if((cry-=dt)<=0){cry=rnd(.55,.95)-.2*go;X.beat(go)}}
  else if(t>=T)off()}
 return{start,stop,off,step,mesh,B,get mode(){return mode},get bank(){return yv},get speed(){return spd}}}

// ===== the key, the price, the place where he becomes himself again
const CSS=`#crowb{display:none}body.isle.touch.cancrow:not(.mapopen):not(.aiming):not(.film):not(.inroom):not(.inmenu):not(.bound) #crowb{display:grid!important;place-items:center;right:calc(20px + env(safe-area-inset-right))!important;bottom:calc(248px*var(--ts,1) + env(safe-area-inset-bottom))!important;touch-action:none}body.touch.cancrow:not(.isle):not(.mapopen):not(.aiming):not(.film):not(.inroom):not(.inmenu):not(.building):not(.nuking) #crowb{display:grid!important;place-items:center;right:auto!important;left:calc(var(--e) + (var(--b) + 8px)*2 + var(--sl))!important;bottom:var(--row)!important;touch-action:none}body.touch.haspanel:not(.isle):not(.fight) #crowb{display:none!important}@media (orientation:portrait) and (max-width:430px){body.touch:not(.isle) #crowb{left:calc(var(--e) + var(--sl))!important;bottom:calc(var(--row) + (var(--b) + 8px)*2 + 10px)!important}}#crowb svg{width:62%;height:62%}#crowb.on{background:radial-gradient(circle at 50% 45%,#ff5a3055,#0000 60%),#1a1020!important;box-shadow:0 0 0 2px #b890ff,0 0 16px #8a50ffaa}
:is(#islehp,#hud .bar){transition:box-shadow .25s,filter .25s,border-color .25s}:is(#islehp,#hud .bar).cr{border-color:#a98adf;box-shadow:0 0 8px #7a50c066}
:is(#islehp,#hud .bar).l25{border-color:#ff9a70;filter:brightness(1.4) saturate(1.15);box-shadow:0 0 10px 1px #ff4a2a99}
:is(#islehp,#hud .bar).l20{border-color:#ffb08a;animation:crowp .8s ease-in-out infinite}:is(#islehp,#hud .bar).l15{border-color:#ffe0c0;animation:crowq .42s ease-in-out infinite}
@keyframes crowp{0%,100%{filter:brightness(1.35) saturate(1.1);box-shadow:0 0 8px 1px #ff4a2a88}50%{filter:brightness(1.95) saturate(1.2);box-shadow:0 0 18px 4px #ff5a30dd}}
@keyframes crowq{0%,100%{filter:brightness(1.7) saturate(1.2);box-shadow:0 0 14px 3px #ff3a1acc}50%{filter:brightness(2.7) saturate(1.3);box-shadow:0 0 30px 9px #ff6a3a}}`;
export function makeCrows(X){const {S,hero,ISL,fx,puff,maxHp,banner,touch,mac,W}=X,I=()=>X.isle();/* W: the battle for the castle, where the ground, the walls and the roofs are others (crowwar in game.js) */let FL=null,hold=0,by='',told='',tellT=0,flown=0,cool=0,land=null,last=null,lastT=0,fall=0,cls='',beatT=0,want=0,shoves=[],hintT=0,alt=0,climb=0,warT=0;
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);const btn=document.createElement('button');btn.className='round';btn.id='crowb';btn.setAttribute('aria-label','Лететь стаей воронов, пока держишь');btn.innerHTML='<svg viewBox="0 0 32 32" fill="currentColor"><path d="M2 9c5-1 9 0 12 4l2 2 2-2c3-4 7-5 12-4-3 1-4 3-5 5l-3 .3-1.4 2.6-3-.4L17 21l1.600 5L16 24.500 13.400 26l1.600-5-.6-4.500-3 .4L10 14.300 7 14C6 12 5 10 2 9z"/></svg>';document.getElementById('jump').after(btn);
 const has=()=>S.isle?!!S.ravenDead||W.realm():W.on()&&W.has(),name=()=>touch()?'кнопку с вороном':X.key(mac?'Tab':'CapsLock');
 const flock=()=>FL||(FL=makeFlock({scene:X.scene,small:X.small(),
  night:()=>ISL.U.uNight.value,wisp:(p,v,l)=>{if(ISL.U.uNight.value<.5)fx.push({o:puff(V(p.x,p.y,p.z),random()<.2?0x2a1c40:0x0c0b10,rnd(.12,.3),.6),t:rnd(.35,.7),s:.9,mat:1,v:V(v.x*.18+rnd(-.5,.5),rnd(-.8,.2),v.z*.18+rnd(-.5,.5))});if(random()<.5)fx.push({o:puff(V(l.x,l.y,l.z),0xff4a24,.06,.8,true),t:.4,s:-.1,mat:1,v:V(0,.2,0)})},
  beat:go=>{X.foley('flock',.1+.1*go,1.5+.5*go)||X.sfx('swish',.07,.55,.2);if(random()<.12)X.foley('caw',.16,1.25)}}));
 // nothing else holds him: no scene, no talk that is a film, no load in his hands, no roof of rock
 const rock=()=>!!ROCK.f&&now()-ROCK.t<600,air=()=>S.isle&&X.hell&&X.hell(),free=()=>(S.isle||W.on()&&W.free())&&!S.human&&S.down<=0&&!S.cine&&!S.room&&!S.film&&!S.forge&&!S.choosing&&!X.tied();
 const can=()=>has()&&free()&&!S.she&&!S.aim&&!rock();
 const why=()=>!S.isle&&W.net()?'В бою с друзьями стая пока не поднимается':S.she?'Стаей летает только сам король':rock()||S.hell&&S.hell.in?'Под сводом стае тесно':S.hp<=maxHp()*CROW.NEED?'Мало жизни: стая тебя не поднимет':'';
 // ---- a place to stand: not in a wall, a tree, a house, deep water, fire or on a sheer slope
 const good=(x,z)=>{if(!S.isle)return W.good(x,z);const A=air();if(A)return !A.hot(x,z);const g=ISL.H(x,z),q=V(x,g,z),i=I();if(i.pl.push(q,.4)||hypot(q.x-x,q.z-z)>.01)return false;i.fl.push(q,.42);if(hypot(q.x-x,q.z-z)>.05)return false;if(ISL.water(x,z)-g>1&&!X.onWater())return false;if(i.pl.under(x,g+1,z)||X.lava(x,z,9))return false;return abs(ISL.H(x+.8,z)-ISL.H(x-.8,z))<2.2&&abs(ISL.H(x,z+.8)-ISL.H(x,z-.8))<2.2};
 // and nothing stands between: he never comes out behind a wall or a gate
 const clear=(x0,z0,x,z)=>{if(!S.isle||air())return true;const l=hypot(x-x0,z-z0),n=ceil(l/.4),q=V();for(let i=1;i<=n;i++){const a=x0+(x-x0)*i/n,b=z0+(z-z0)*i/n;q.set(a,ISL.H(a,b)+1,b);if(I().pl.push(q,.12)||X.lava(a,b))return false}return true};
 const spot=()=>{const h=hero.position;if(good(h.x,h.z))return null;for(let r=1;r<=15;r+=r<5?1:2)for(let i=0;i<12;i++){const a=hero.rotation.y+(i%2?1:-1)*ceil(i/2)*PI/6,x=h.x+sin(a)*r,z=h.z+cos(a)*r;if(good(x,z)&&clear(h.x,h.z,x,z))return{x,z}}if(last&&hypot(last.x-h.x,last.z-h.z)<60)return{x:last.x,z:last.z};return null};
 const cloud=(n,k)=>{const h=hero.position;if(ISL.U.uNight.value>.5)n=ceil(n*.25);for(let i=0;i<n;i++)fx.push({o:puff(V(h.x+rnd(-.5,.5),h.y+rnd(.2,1.9),h.z+rnd(-.5,.5)),i%4?0x0d0b12:0x2c1e44,rnd(.35,.85),.66),t:rnd(.25,.6),s:1.7,mat:1,v:V(rnd(-k,k),rnd(0,k),rnd(-k,k))})};
 function on(){alt=CROW.HI;climb=0;S.crow=1;flown=0;land=null;fall=0;last=null;lastT=0;want=0;S.dash=0;S.slash=0;S.slamT=0;S.want=false;S.duck=false;S.air=false;S.vy=0;S.glT=0;hero.visible=false;flock().start(hero.position,hero.rotation.y,S.pace||0);cloud(X.small()?7:14,2.4);X.foley('flock',.45,1.5)||X.sfx('wraith',.3,1.7);X.sfx('swish',.4,.5,.1);btn.classList.add('on');if(!S.crowTip||S.crowTip<3){S.crowTip=(S.crowTip||0)+1;banner(`Отпусти ${name()}, чтобы снова стать собой`)}}
 // he lets go: first the birds find the place, then they are him
 function drop(){if(S.crow!==1)return;const q=spot(),h=hero.position;if(q){const l=hypot(q.x-h.x,q.z-h.z);const hi=S.isle?h.y-ISL.H(q.x,q.z):0;land={x0:h.x,z0:h.z,y0:h.y,x:q.x,z:q.z,t:0,T:max(.12,l/34,hi/34)};S.crow=2}else if(S.isle&&h.y-ISL.H(h.x,h.z)>4){land={x0:h.x,z0:h.z,y0:h.y,x:h.x,z:h.z,t:0,T:(h.y-ISL.H(h.x,h.z))/34};S.crow=2}else body()}
 function body(){S.crow=0;land=null;cool=.35;hold=0;btn.classList.remove('on');S.pace=min(S.pace||0,11.5);S.air=true;S.airT=.3;S.vy=-5;fall=flown>.9?1:-1;if(!S.isle)W.seat();flock().stop(.24);cloud(X.small()?5:10,1.8);X.foley('flock',.3,1.2)||X.sfx('wraith',.2,1.9);X.sfx('sword',.16,.6,.1);X.eye()}
 // a scene, a door, a fall: at once and without a search
 function cut(){if(!S.crow)return;S.crow=0;land=null;fall=0;cool=.35;hold=0;want=0;btn.classList.remove('on');S.pace=min(S.pace||0,11.5);hero.visible=true;if(FL)FL.off();const h=hero.position;if(!S.isle){if(W.on()&&!S.room){const q=spot();if(q){h.x=q.x;h.z=q.z}W.seat();S.air=true;S.vy=-2}return}if(S.isle&&!S.room&&!S.cine&&h.y-ISL.H(h.x,h.z)>.5){S.air=true;S.airT=.3;S.vy=-2}}
 // the last beat of the wings throws back whoever stands near
 function gust(){const h=hero.position,g=h.y;X.ringAt(V(h.x,g+.15,h.z),5.4,0x8a6ac0,.4);X.thud(.7,48);S.shake=max(S.shake,.3);const n=X.small()?8:16;for(let i=0;i<n;i++){const a=i/n*6.283;fx.push({o:puff(V(h.x+sin(a)*.9,g+.3,h.z+cos(a)*.9),i%3?0x0e0c14:0x6a6058,rnd(.4,.9),.5),t:rnd(.3,.6),s:2,mat:1,v:V(sin(a)*7,rnd(.4,1.4),cos(a)*7)})}
  for(const z of X.zombies){if(z.dead||z.cine||z.hide||z.phan||X.boss(z))continue;const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz)||.01;if(d>5.6||abs(p.y-h.y)>3)continue;const big=z.g.scale.x>1.6?.45:1;z.stun=max(z.stun||0,.95*big);z.tok=0;if(!S.isle){W.shove(z,dx/d,dz/d,big*(1.25-d/8));continue}shoves.push({z,x:dx/d*20*big*(1.25-d/8),z_:dz/d*20*big*(1.25-d/8),t:.34})}}
 function shove(dt){for(let i=shoves.length-1;i>=0;i--){const o=shoves[i];o.t-=dt;if(o.t<=0||o.z.dead){shoves.splice(i,1);continue}const p=o.z.g.position,k=o.t/.34*dt;p.x+=o.x*k;p.z+=o.z_*k;I().pl.push(p,.4,0,1)}}
 const press=n=>{if(hold)return;hold=now();by=n;told=''},let_=n=>{if(!hold||by!==n)return 0;const l=now()-hold;hold=0;return l};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();X.wake();btn.setPointerCapture(e.pointerId);press('btn')});for(const n of['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(n,()=>let_('btn'));btn.addEventListener('contextmenu',e=>e.preventDefault());
 const quiet=()=>{hold=0};addEventListener('blur',quiet);document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
 return{get on(){return S.crow},get falling(){return fall!==0},get flock(){return FL},has,good,spot,cut,drop,quiet,
  // true: the key is his. Caps Lock taken shortly changes the step, held it lifts him; on a Mac the browser never hears it let go, so there he flies on Tab
  down(c,e){if(c==='Tab'&&(S.isle||mac)){e.preventDefault();if(!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!S.paused&&!S.mapI)press('Tab');return true}if(c==='CapsLock'&&!mac){if(!e.repeat&&!S.paused&&!S.mapI)press('CapsLock');return true}
   if(S.crow){/* a deed or a blow from the air: he comes down first */if(c==='Space'||/^(Key[QERZFXOC]|Shift(Left|Right)|(Digit|Numpad)[123])$/.test(c)){e.preventDefault();drop();return true}}return false},
  up(c){if(c==='MetaLeft'||c==='MetaRight'){hold=0;return}if(c==='Tab'){const was=S.crow,l=let_('Tab');/* in the battle a short Tab still opens the lists of the building */if(l&&!was&&l<CROW.HOLD&&!S.isle)W.tab()}else if(c==='CapsLock'&&!mac){const was=S.crow,l=let_('CapsLock');if(l&&!was&&(l<CROW.HOLD||!has())&&S.isle&&S.started)X.gait()}},
  // a blow while he flies: he falls out of the flock on the enemy
  blow(){if(!S.crow)return false;want=S.crow===1?1:want;drop();return true},
  gift(){try{localStorage.setItem('bk-crow','1')}catch(e){}hintT=0;X.big('КРЫЛЬЯ ВОРОНА');banner(`Держи ${name()}, чтобы лететь стаей. Полёт тратит жизнь`);X.sfx('rune',.7,.6,.1)},
  // in the battle for the castle the flock is his from the first minute: he is told once, when nothing else speaks
  tell(dt){if(warT<0||!has()||!free()||S.talkOn)return;if(warT===0){let k=0;try{k=localStorage.getItem('bk-crow-war')}catch(e){}warT=k?-1:9}else if((warT-=dt)<=0){warT=-1;try{localStorage.setItem('bk-crow-war','1')}catch(e){}banner(`Держи ${name()}, чтобы лететь стаей воронов. Полёт тратит жизнь`)}},
  warKeys:()=>!S.isle&&W.on()&&has()&&!S.tut,
  fresh(){cut();shoves.length=0;last=null;S.crowTip=0;let k=0;try{k=localStorage.getItem('bk-crow')}catch(e){}hintT=has()&&!k?7:0},
  // moves him while the birds look for the place; the walk itself is in isleStep
  carry(dt){const o=land;o.t+=dt;const u=sm(o.t/o.T),h=hero.position;h.x=o.x0+(o.x-o.x0)*u;h.z=o.z0+(o.z-o.z0)*u;if(o.t>=o.T)body()},
  // through the air in short steps: nothing thin is jumped over. Trees let him pass, the rail of a village fence too
  walk(dx,dz){const h=hero.position,l=hypot(dx,dz),n=max(1,ceil(l/.4)),i=I();for(let k=0;k<n;k++){const x=h.x,z=h.z;h.x+=dx/n;h.z+=dz/n;if(air())continue;if(h.y-ISL.H(h.x,h.z)<OVER)i.pl.push(h,.42,0,1);if(X.lava(h.x,h.z)){h.x=x;h.z=z;return}}},
  // over the yard, the walls and the roofs of the castle: what is too high to rise over he goes round
  warWalk(dx,dz){const h=hero.position,n=max(1,ceil(hypot(dx,dz)/.4)),solid=(x,z)=>W.solid(x,h.y,z),in0=flown<.7&&solid(h.x,h.z);for(let k=0;k<n;k++){const x=h.x,z=h.z,a=x+dx/n,b=z+dz/n;if(in0||!solid(a,b)){h.x=a;h.z=b}else if(!solid(a,z))h.x=a;else if(!solid(x,b))h.z=b;W.push(h)}},
  warHeight(dt){const h=hero.position,a=hero.rotation.y,k=(S.pace||0)*.3,w=.12*sin(now()/420),to=W.top(h.x,h.z)+w,q=max(W.top(h.x+sin(a)*k,h.z+cos(a)*k),W.top(h.x+sin(a)*k*.5,h.z+cos(a)*k*.5))+w;h.y+=(max(to,q)-h.y)*min(1,dt*(max(to,q)>h.y?8:5));h.y=max(h.y,W.floor(h.x,h.z)+.45);S.vy=0;S.air=false},
  // the mouse leads him: he looks up, the flock climbs, he looks down, it dives. In between it keeps its height; near the ground it follows the ground
  height(h,g,W,dt){const A=air(),base=A&&A.base!==undefined?max(g,A.base):max(g,W),lo=!A&&I().pl.under(h.x,g+3.4,h.z)?.7:.9,t=now();
   if(S.crow===2&&land){/* he lets go high up: the birds come down with him */const u=sm(land.t/land.T);h.y=land.y0+(g+.6-land.y0)*u;S.vy=0;S.air=S.swim=false;return}
   const p=S.camPitch,up=cl((.02-p)/.5),dn=cl((p-.42)/.55),v=(up*(9+.34*(S.pace||0))-dn*(11+.42*(S.pace||0)));climb+=(v-climb)*min(1,dt*(v?5:7));const top=A?A.top-base:CEIL;
   const a=hero.rotation.y,k=(S.pace||0)*.16,q=max(ISL.H(h.x+sin(a)*k,h.z+cos(a)*k),A?base:ISL.water(h.x+sin(a)*k,h.z+cos(a)*k));
   if(alt<=CROW.HI+.3&&climb<=.4){/* low: as he always flew, close over the ground */alt=cl(alt+climb*dt,lo,CROW.HI);const to=base+min(alt,lo<.8?.7:9)+.12*sin(t/420);h.y+=(max(to,min(q+alt*.8,to+5))-h.y)*min(1,dt*6.5)}
   else{let y=h.y+climb*dt+.05*sin(t/420)*dt*4;const m=max(base,min(q,base+9))+CROW.HI*.8;if(y<m)y+=(m-y)*min(1,dt*(climb<0?2:7));y=min(y,base+top+(h.y-base-top>0?(h.y-base-top)*(1-min(1,dt*2)):0));h.y=y;alt=h.y-base;if(alt<CROW.HI+.3)alt=max(lo,min(alt,CROW.HI))}
   if(h.y<base+.45)h.y=base+.45;S.vy=0;S.air=S.swim=false;S.onW=false},
  step(dt){cool-=dt;const M=maxHp();if(S.mapI||S.talkOn&&S.choosing)hold=0;if(hintT>0&&S.isle&&free()&&!S.talkOn&&(hintT-=dt)<=0)this.gift();if(!S.isle&&W.on())this.tell(dt);
   if(S.crow){if(!free()||S.she||S.aim)cut();else if(S.crow===1){flown+=dt;S.hp-=M*CROW.COST*dt;if((lastT-=dt)<=0){lastT=.2;const h=hero.position;if(good(h.x,h.z))last={x:h.x,z:h.z}}if(S.hp<=M*CROW.OUT){S.hp=M*CROW.OUT;hold=0;banner('Стая больше не держит тебя');drop()}else if(!hold&&flown>.12||rock())drop()}}
   else if(hold&&cool<=0&&!S.paused&&(by==='btn'||by==='Tab'&&S.isle||now()-hold>=CROW.HOLD)){if(can()&&S.hp>M*CROW.NEED)on();else if((has()&&free()||!S.isle&&W.net())&&told!=='x'){const w=why();told='x';if(w)banner(w)}}
   if(fall&&!S.crow&&!S.air){if(fall>0)gust();fall=0;if(want){want=0;X.strike()}}
   shove(dt);
   // the bar speaks up while he pays with it
   const f=S.hp/M,c=!S.crow?'':f<=.15?'l15':f<=.2?'l20':f<=.25?'l25':'cr';if(c!==cls){cls=c;for(const e of[document.getElementById('islehp'),document.getElementById('hp').parentNode])if(e){e.classList.remove('cr','l25','l20','l15');if(c)e.classList.add(c)}}if(S.crow===1&&f<=.2&&(beatT-=dt)<=0){beatT=f<=.15?.42:.8;X.thud(f<=.15?.4:.25,f<=.15?52:44)}
   if((tellT-=dt)<=0){tellT=.3;document.body.classList.toggle('cancrow',has()&&!S.she&&!S.human)}
   if(FL&&FL.mode)FL.step(dt,hero.position,hero.rotation.y,X.cam.position)},
  // the last word on whether the king himself is seen
  hide(){if(S.crow||FL&&FL.mode===2&&now()-this.tb<130)hero.visible=false;else this.tb=0;if(S.crow)this.tb=now()}}}
