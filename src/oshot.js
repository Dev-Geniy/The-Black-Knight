// ===== Olga's finishing shot: a shot in the head that kills, seen from close by. The world almost stands; the camera flies beside the bullet,
// sees it go in and out of the head with what it takes along, and steps back while the body begins to fall. About three seconds of the player's time.
// Nothing of the fight changes here: the foe is already dead when the scene begins (olga.js tells it), and the scene can always be skipped.
import * as THREE from 'three';
const {sin,cos,min,max,PI,random,atan2,hypot}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a);
// [the end of the part in seconds]: the flight beside the bullet, the head, the step back
const T=[1.0,1.75,2.9];
const CSS=`#hshot{position:fixed;inset:0;pointer-events:none;z-index:15;display:none}#hshot.on{display:block}#hshot::before,#hshot::after{content:'';position:absolute;left:0;right:0;height:9%;background:#000}#hshot::before{top:0}#hshot::after{bottom:0}
#hshot b{position:absolute;left:0;right:0;top:63%;text-align:center;font:400 clamp(40px,7vw,92px)/1 Forum,serif;color:#ffe6b0;letter-spacing:.06em;text-shadow:0 3px 0 #000,0 0 34px #b01018;opacity:0;transform:scale(1.4);transition:opacity .25s,transform .35s}#hshot b.on{opacity:1;transform:none}
#hshot small{position:absolute;left:0;right:0;top:calc(63% + clamp(48px,8vw,100px));text-align:center;font:400 clamp(15px,1.6vw,20px) Philosopher,serif;color:#e8dcc4;opacity:0;transition:opacity .4s .15s;text-shadow:0 1px 3px #000}#hshot b.on+small{opacity:1}`;
// X: S, scene, cam, sfx(k,v,p,r), mode() 0 often 1 seldom 2 never, net(), shake(v), flash(p,i,c), say()
export function makeHeadshot(X){const {S,scene,cam}=X;let Q=null,ready=0,box=null,fov0=0;const bits=[],g0=new THREE.IcosahedronGeometry(1,0),cyl=new THREE.CylinderGeometry(1,1,1,10,1,true),ring=new THREE.TorusGeometry(1,.06,6,28);
 const mats={blood:new THREE.MeshBasicMaterial({color:0x7a0606}),dark:new THREE.MeshStandardMaterial({color:0x4a0808,roughness:.4}),bone:new THREE.MeshStandardMaterial({color:0xe0d6c0,roughness:.7}),pink:new THREE.MeshStandardMaterial({color:0xb05a64,roughness:.5}),
   lead:new THREE.MeshStandardMaterial({color:0xc08a4a,metalness:.9,roughness:.25,emissive:0x3a1a06}),heat:new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}),air:new THREE.MeshBasicMaterial({color:0xdde4ff,transparent:true,opacity:.35,depthWrite:false})};
 function ui(){if(box)return;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);box=document.createElement('div');box.id='hshot';box.innerHTML='<b></b><small></small>';document.body.appendChild(box)}
 const piece=(geo,mat,p,s,v,life,o={})=>{const m=new THREE.Mesh(geo,o.own?mat.clone():mat);m.position.copy(p);m.scale.setScalar(s);m.frustumCulled=false;scene.add(m);bits.push({m,v,life,t:0,g:o.g??9.8,spin:o.spin||0,fade:o.fade});return m};
 // the bullet: a short copper body with a point, and the line of heat behind it
 function bullet(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.018,12),mats.lead),p=new THREE.Mesh(new THREE.ConeGeometry(.0045,.009,12),mats.lead),h=new THREE.Mesh(cyl,mats.heat);b.rotation.x=p.rotation.x=PI/2;p.position.z=.013;h.rotation.x=PI/2;h.scale.set(.0028,.6,.0028);h.position.z=-.3;g.add(b,p,h);g.h=h;scene.add(g);return g}
 const A={get on(){return!!Q},
   // dead: the foe killed by a shot in the head; from: the muzzle; d: the way of the shot
   start(z,from,d){if(Q||X.net()||!z||z.type==='boss')return false;const mode=X.mode()|0;if(mode>=2||ready>performance.now())return false;ready=performance.now()+(mode?45000:14000);ui();
     const c=X.chest(z),head=V(c.x,c.y+.42*max(.8,z.g.scale.y||1),c.z),dir=d.clone().normalize(),start=from.clone(),L=start.distanceTo(head),side=V(dir.z,0,-dir.x).normalize();
     Q={t:0,z,head,dir,start,L,side,b:bullet(),hit:false,out:false,rings:0,cap:0};fov0=cam.fov;box.classList.add('on');S.hshot=1;X.sfx('shot',.6,.45,.05);X.sfx('rune',.16,.6,.08);return true},
   skip(){if(!Q)return false;Q.t=max(Q.t,T[2]-.15);return true},
   // every frame in the time of the player
   step(rdt){if(!Q)return;const q=Q,dt=min(rdt,.05);q.t+=dt;const t=q.t;
     // the world: nearly still while the bullet flies and goes through, then it comes back
     S.stop=.05;S.stopK=t<T[1]?.025:mix(.025,.5,sm((t-T[1])/(T[2]-T[1])));
     // the bullet: slow along the way, and through the head on to the far side
     const k=t<T[0]?.86*sm(t/T[0])*.5+.86*t/T[0]*.5:t<T[1]?mix(.86,1.35,(t-T[0])/(T[1]-T[0])):1.35+(t-T[1])*.8,at=q.start.clone().addScaledVector(q.dir,q.L*k);q.b.position.copy(at);q.b.lookAt(at.clone().add(q.dir));q.b.h.scale.y=min(.6,q.L*k*.5);q.b.h.position.z=-q.b.h.scale.y/2;
     // rings of pushed air behind it
     if(t<T[1]&&t*14>q.rings){q.rings++;const r=piece(ring,mats.air,at,.02,V(),.5,{own:1,g:0,fade:1});r.lookAt(at.clone().add(q.dir));r.grow=.18}
     if(!q.hit&&k>=1-.05/q.L){q.hit=true;burst(q.head,q.dir,-1);X.flash(q.head,10,0xff3a2a);X.sfx('sword',.4,.42,.05);X.shake(.25)}
     if(!q.out&&k>=1+.18/q.L){q.out=true;burst(q.head,q.dir,1);X.sfx('cannon',.25,1.7,.05);const s=box.querySelector('b');s.textContent=random()<.5?'Навылет':'Пуля в голову';box.querySelector('small').textContent='Ольга не промахивается';s.classList.add('on')}
     for(let i=bits.length-1;i>=0;i--){const p=bits[i],sd=dt*(t<T[1]?.18:mix(.18,1,sm((t-T[1])/.8)));p.t+=sd;p.v.y-=p.g*sd;p.m.position.addScaledVector(p.v,sd);if(p.spin)p.m.rotation.x+=p.spin*sd;if(p.m.grow)p.m.scale.addScalar(p.m.grow*dt);if(p.fade)p.m.material.opacity=max(0,.35*(1-p.t/p.life)*(p.m.grow?1:1));if(p.t>p.life){scene.remove(p.m);if(p.fade)p.m.material.dispose();bits.splice(i,1)}}
     if(t>=T[2])A.end()},
   // the camera of the scene, after the game has set its own
   camera(){if(!Q)return;const q=Q,t=q.t,up=V(0,1,0);let eye,look,fov;
     if(t<T[0]){const k=q.L*(t<T[0]?.86*sm(t/T[0])*.5+.86*t/T[0]*.5:.86),b=q.start.clone().addScaledVector(q.dir,k);eye=b.clone().addScaledVector(q.side,.32+.1*sin(t*2)).addScaledVector(q.dir,-.18).add(V(0,.07,0));look=b.clone().addScaledVector(q.dir,.08);fov=34}
     else if(t<T[1]){const u=sm((t-T[0])/(T[1]-T[0])),a=mix(.9,-.4,u);eye=q.head.clone().addScaledVector(q.side,cos(a)*.95).addScaledVector(q.dir,sin(a)*.95).add(V(0,.08,0));look=q.head.clone().addScaledVector(q.dir,.1*u);fov=mix(30,38,u)}
     else{const u=sm((t-T[1])/(T[2]-T[1]));eye=q.head.clone().addScaledVector(q.side,mix(1.2,3.6,u)).addScaledVector(q.dir,mix(.2,-1.6,u)).add(V(0,mix(.1,1.1,u),0));look=q.head.clone().add(V(0,mix(0,-.7,u),0));fov=mix(38,52,u)}
     cam.position.copy(eye);cam.up.copy(up);cam.lookAt(look);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}},
   end(){if(!Q)return;scene.remove(Q.b);Q=null;S.hshot=0;S.stop=0;S.stopK=0;box.classList.remove('on');box.querySelector('b').classList.remove('on');if(fov0){cam.fov=fov0;cam.updateProjectionMatrix()}for(const p of bits){scene.remove(p.m);if(p.fade)p.m.material.dispose()}bits.length=0},
   reset(){A.end()}};
 // what a bullet takes in and out of a head. way: -1 the way in (a little back toward her), 1 the way out (a cone ahead)
 function burst(p,dir,way){const n=way>0?46:12;for(let i=0;i<n;i++){const sp=way>0?rnd(2.5,7):rnd(.8,2.2),dv=dir.clone().multiplyScalar(way*sp).add(V(rnd(-1,1),rnd(-.6,1.2),rnd(-1,1)).multiplyScalar(way>0?sp*.38:sp*.6)),r=random();
     if(way>0&&r<.2)piece(new THREE.BoxGeometry(1,.4,.7),mats.bone,p,rnd(.008,.02),dv,1.6,{spin:rnd(-14,14)});else if(way>0&&r<.3)piece(g0,mats.pink,p,rnd(.008,.018),dv,1.6,{spin:rnd(-8,8)});else piece(g0,r<.7?mats.blood:mats.dark,p,rnd(.005,.016),dv,1.4)}
   if(way>0)for(let i=0;i<10;i++){const m=piece(g0,mats.blood,p.clone().addScaledVector(dir,.05*i),.03+.012*i,dir.clone().multiplyScalar(rnd(.6,1.6)).add(V(0,rnd(-.1,.3),0)),1.2,{own:1,g:.6,fade:1});m.material.transparent=true;m.material.depthWrite=false;m.grow=.25}}
 return A}
