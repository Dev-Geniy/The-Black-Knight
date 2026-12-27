// ===== the queen, the king's wife. She has the bones of the woman by the throne (lady.js) and a body, a face and clothes of her own (foes/consort.py).
// She lives in the castle by herself: walks from hall to hall, stands by the throne, by the fire and by the window, sits, reads, sees the king and comes to him.
// She never runs and never fights hand to hand. In a battle she goes out on the wall, a revolver appears in her hand, and she shoots from afar; if a foe comes near, she goes in.
// Castle defence only: when she comes into the story of the campaign is for the author to say
import * as THREE from 'three';
import {makeKit,dressKit,makeBody,makeStand,LADY} from './lady.js';
import {CASTLE} from './keep.js';
import DATA from './foes/consort.json';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),pick=l=>l[random()*l.length|0];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),SC=1.12;

// ===== the skirt: rings strung on a line that runs from the girdle between the knees to the floor. The legs push the cloth out from inside, the hem comes after her.
// Standing, walking and sitting are one and the same thing here: when she sits, the line goes forward along the thighs and then down
const NA=72,NR=20;let GM=null;
function velvet(){if(GM)return GM;const m=GM=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.6});m.defines={USE_UV:'',STANDARD:''};
  m.onBeforeCompile=s=>{s.vertexShader='attribute float fd;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fd;');
    s.fragmentShader=`varying float vF;float gd,wv;float qh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float qn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+1.),f.x),f.y);}
float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,abs(d));}
// a flower of the brocade: four leaves and a stone
float leaf(vec2 p){p=abs(p);if(p.y>p.x)p=p.yx;float a=fwidth(p.x);return max(smoothstep(a,-a,abs(p.y)-.16*sin(min(1.,p.x/.42)*3.1416)),smoothstep(a,-a,length(p)-.07));}
`+s.fragmentShader.replace('#include <map_fragment>',`{float a=vUv.x,t=vUv.y,n=qn(vec2(a*60.,t*22.))*.6+qn(vec2(a*190.,t*70.))*.4;/* a: from -.5 to .5 round her, 0 in front */
      vec3 grn=mix(vec3(.0060,.060,.036),vec3(.0105,.112,.066),n),ivo=mix(vec3(.40,.31,.17),vec3(.60,.49,.31),n),au=vec3(.72,.42,.10);
      float w=.052+.050*t,e=abs(a)-w,pn=smoothstep(.003,-.003,e);vec3 c=mix(grn,ivo,pn);gd=0.;
      if(pn>.5){vec2 q=vec2(a*13.,t*7.5);q.x+=.5*mod(floor(q.y),2.);gd=.85*leaf(fract(q)-.5);}
      gd=max(gd,ln(e-.006,.0055));gd=max(gd,.8*ln(e-.021,.0016));
      float h=1.-t;gd=max(gd,ln(h-.012,.010));gd=max(gd,ln(h-.098,.0035));if(h>.026&&h<.092){vec2 q=vec2(a*34.,(h-.026)/.066);gd=max(gd,leaf((vec2(fract(q.x),q.y)-.5)*vec2(1.,.95)));gd=max(gd,.7*ln(q.y-.5-.36*sin(q.x*6.2832),.05));}
      vec2 z=vec2(a*560.,t*460.);float k=1.-smoothstep(.25,.7,max(fwidth(z.x),fwidth(z.y)));wv=(sin(z.x*6.2832)*.5+.5)*(sin(z.y*6.2832)*.5+.5)*k;
      c=mix(c,au,gd);c*=mix(1.,.72+.56*wv,.8);c*=mix(.42,1.12,vF)*mix(.72,1.,smoothstep(0.,.10,t));diffuseColor.rgb=c*(gl_FrontFacing?1.:.22);}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.42,gd);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gd*.75;')
      // velvet is lighter where it turns away
      .replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.13+.85*f*f*f*(1.-gd));}')};
  m.customProgramCacheKey=()=>'consortgown';return m}
function makeGown(O,{B,J,SIDE},low){const na=low?48:NA,nr=low?14:NR,W=na+1,g=new THREE.BufferGeometry(),N=W*(nr+1),p=new Float32Array(N*3),uv=new Float32Array(N*2),fd=new Float32Array(N),ix=[],{P,Q}=O;
  const TS=[];for(let j=0;j<=nr;j++)TS.push(Math.pow(j/nr,.92));const nf=11,A_=[],fold=[];for(let i=0;i<=na;i++){const a=(i/na-.5)*2*PI,side=sm((abs(a)-.42)/.35);A_.push([sin(a),cos(a)]);fold.push((sin(a*nf+.9*sin(a*2+1)+.4*sin(a*5))*.7+.3*sin(a*(nf+6)+2))*side)}fold[na]=fold[0];
  for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const o=j*W+i;uv[o*2]=i/na-.5;uv[o*2+1]=TS[j];fd[o]=.5+.5*fold[i]*sm(TS[j]*2.2)+.5*(1-sm(TS[j]*2.2))*.6;if(j<nr&&i<na)ix.push(o,o+W,o+1,o+1,o+W,o+W+1)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('fd',new THREE.BufferAttribute(fd,1));g.setIndex(ix);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3));
  const m=new THREE.Mesh(g,velvet());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;O.g.add(m);
  const lag=TS.map(()=>[0,0]),H0=V(),Hm=V(),K=V(),F=V(),C=V(),T=V(),X=V(),Z=V(),a=V(),b=V(),d=V(),old=V(),up=V(),LK=[V(),V()];let oy=0,wet=false,T0=0;
  const L1=.10,L2=.41,L3=.49,LL=L1+L2+L3,at=(o,s,h,t,k,f)=>{s*=LL;if(s<L1)return o.lerpVectors(h,t,s/L1);s-=L1;if(s<L2)return o.lerpVectors(t,k,s/L2);return o.lerpVectors(k,f,min(1.02,(s-L2)/L3))};
  return{mesh:m,reset(){wet=false},
    // seat: how much she sits; gy(x,z): the floor under a point, in her own measures
    step(dt,seat,gy){T0+=dt;const s=O.g.scale.x,gx=O.g.position.x,gz=O.g.position.z,ry=O.g.rotation.y,cy=cos(ry),sy=sin(ry);
      // the hem stays behind for a moment when she goes or turns
      if(!wet||hypot(gx-old.x,gz-old.z)>1){wet=true;for(const l of lag)l[0]=l[1]=0}else if(dt>0){const wx=(gx-old.x)/s,wz=(gz-old.z)/s,lx=cy*wx-sy*wz,lz=sy*wx+cy*wz,da=wr(ry-oy);for(let j=0;j<=nr;j++){const l=lag[j],t=TS[j],k=exp(-dt*mix(30,4.2,t)),x=l[0]*cos(da)-l[1]*sin(da),z=l[0]*sin(da)+l[1]*cos(da);l[0]=(x-lx*t)*k;l[1]=(z-lz*t)*k;const q=hypot(l[0],l[1]),mx=.20*t;if(q>mx&&q>0){l[0]*=mx/q;l[1]*=mx/q}}}
      old.set(gx,0,gz);oy=ry;
      up.set(0,1,0).applyQuaternion(Q[B.hips]);H0.copy(P[B.hips]).addScaledVector(up,.058);Hm.copy(P[B.thL]).add(P[B.thR]).multiplyScalar(.5);K.copy(P[B.shL]).add(P[B.shR]).multiplyScalar(.5);F.copy(P[B.ftL]).add(P[B.ftR]).multiplyScalar(.5);F.y=.012;F.z+=.02;X.set(1,0,0).applyQuaternion(Q[B.hips]);X.y=0;X.normalize();
      for(let j=0;j<=nr;j++){const t=TS[j],l=lag[j];at(C,t,H0,Hm,K,F);at(a,min(1,t+.10),H0,Hm,K,F);at(b,max(0,t-.10),H0,Hm,K,F);T.subVectors(a,b).normalize();Z.crossVectors(T,X).normalize();C.x+=l[0];C.z+=l[1]-.008*(1-t);
        SIDE.forEach((e,i)=>{b.copy(P[e.ft]);b.y=min(b.y,.05);at(LK[i],t,H0,P[e.th],P[e.sh],b).sub(C)});const q=Math.pow(t,.7),st=sm(t*3)*seat,rx=(.142+.175*q)*(1-.22*st),rz=(.108+.185*q)*(1-.45*st*(1-.55*t)),rl=mix(.098,.055,t)+.014,on=sm(t*9);
        const x0=LK[0].dot(X),z0=LK[0].dot(Z),x1=LK[1].dot(X),z1=LK[1].dot(Z),fa=Math.pow(t,.85)*.085*(1-.35*seat);
        for(let i=0;i<=na;i++){const [u,w]=A_[i];let r=rx*rz/sqrt((rz*u)**2+(rx*w)**2);if(w<0)r+=.21*t*t*t*w*w*(1-seat);const sup=max(x0*u+z0*w,x1*u+z1*w)+rl;if(sup>0&&on>0){const v=Math.pow(Math.pow(r,7)+Math.pow(sup,7),1/7);r=mix(r,v,on)}
          r*=1+fa*fold[i]+.010*t*sin(T0*1.1+i*.35);d.copy(C).addScaledVector(X,r*u).addScaledVector(Z,r*w);const o=(j*W+i)*3;if(t>.55){const f=gy?gy(d.x,d.z):0;if(d.y<f+.012)d.y=f+.012}p[o]=d.x;p[o+1]=d.y;p[o+2]=d.z}}
      g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=nr;j++){const q=j*W,e=q+na;a.set(n.getX(q)+n.getX(e),n.getY(q)+n.getY(e),n.getZ(q)+n.getZ(e)).normalize();n.setXYZ(q,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}}}}

// ===== her look
const KIT=makeKit(DATA,{hair:[.62,.52,.42],nape:[.12,.070,.030],locks:[[.105,.058,.021],[.330,.205,.085],[.480,.330,.160]],wear(O,L,low){O.gown=makeGown(O,L,low)}});
export const dressConsort=S=>dressKit(KIT,S);

// ---- how she holds herself. For each hand: the wrist from the joint of the breast, where the thumb looks, where the fingers point, where the elbow looks
const H=(p,b,f,e)=>[...p,...b,...f,...e],SIDEH=H([.265,-.405,.045],[-.10,-.10,.98],[.10,-.98,.05],[.75,-.05,-.65]);
const POSE={
 // the hands are folded before the girdle
 clasp:[H([.050,-.190,.215],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.35,-.30]),H([.040,-.172,.235],[-.25,.86,.40],[-.86,-.30,.38],[.88,-.35,-.30])],
 rest:[SIDEH,H([.045,-.170,.225],[-.25,.86,.40],[-.86,-.28,.40],[.88,-.35,-.30])],
 // a hand on the heart
 heart:[SIDEH,H([.055,.045,.200],[-.10,.92,.36],[-.90,.12,.40],[.80,-.60,-.05])],
 // she plays with a lock of her hair
 lock:[H([.060,-.180,.215],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.35,-.30]),H([.140,.190,.160],[-.55,.20,.80],[-.25,.95,-.12],[.85,-.45,.25])],
 // the skirt is taken up a little with the right hand
 walk:[SIDEH,H([.235,-.345,.120],[-.30,.25,.92],[-.10,-.95,.25],[.80,.0,-.60])],
 // a curtsey: the skirt is held on both sides
 curtsey:[H([.315,-.330,.060],[.05,.30,.95],[.35,-.92,.18],[.80,.05,-.60]),H([.315,-.330,.060],[.05,.30,.95],[.35,-.92,.18],[.80,.05,-.60])],
 warm:[H([.100,-.050,.370],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15]),H([.100,-.030,.385],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15])],
 seat:[H([.060,-.135,.290],[-.45,.70,.55],[-.70,-.35,.62],[.88,-.40,-.25]),H([.050,-.118,.310],[-.45,.70,.55],[-.70,-.35,.60],[.88,-.40,-.25])],
 // a kiss is laid on the fingers and sent to him
 kiss:[SIDEH,H([.015,.215,.215],[-.85,.10,-.50],[-.25,.93,-.26],[.75,-.65,.05])],
 give:[SIDEH,H([.115,.150,.430],[.96,.05,-.25],[.05,.38,.92],[.65,-.75,-.10])],
 // the revolver: she stands half turned like a duellist, the left hand rests on the girdle
 aim:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.085,.185,.455],[0,1,0],[0,0,1],[.55,-.85,0])],
 low:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.135,.02,.265],[0,.80,-.60],[0,.62,.78],[.60,-.80,-.10])]};
const ST={clasp:{h:.55,y:0,t:0,l:0,k:.02,f:[[.075,0,.16,0],[.085,.06,.24,.10]]},rest:{h:-.65,y:.12,t:-.10,l:-.01,k:.04,f:[[.09,.08,.26,.12],[.065,-.02,.16,0]]},heart:{h:.6,y:-.06,t:.06,l:0,k:-.08,f:[[.07,-.01,.16,0],[.09,.07,.24,.10]]},
 lock:{h:-.75,y:.16,t:-.12,l:-.02,k:.15,f:[[.10,.09,.30,.16],[.06,-.02,.16,0]]},walk:{h:0,y:0,t:0,l:.01,k:0,f:[[.055,0,.10,0],[.055,0,.10,0]]},curtsey:{h:.1,y:0,t:0,l:.02,k:0,f:[[.07,.07,.20,0],[.07,-.08,.28,.35]]},
 warm:{h:.4,y:0,t:0,l:.03,k:.03,f:[[.075,0,.16,0],[.08,.05,.20,0]]},seat:{h:0,y:0,t:0,l:-.02,k:.02,f:[[.06,.02,.10,0],[.065,-.03,.12,0]]},kiss:{h:.5,y:0,t:0,l:.02,k:.06,f:[[.07,0,.16,0],[.085,.05,.24,.1]]},give:{h:.5,y:0,t:0,l:.04,k:-.05,f:[[.07,0,.16,0],[.085,.05,.24,.1]]},
 aim:{h:-.35,y:.34,t:-.10,l:0,k:.02,f:[[.11,-.12,.40,0],[.07,.13,.05,0]]},low:{h:.3,y:.12,t:-.05,l:0,k:.03,f:[[.10,-.08,.30,0],[.07,.10,.05,0]]}};

// ===== the revolver: blued steel, a grip of bone, gold on the frame
function revolver(){const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x2c323c,metalness:.92,roughness:.30,envMapIntensity:1.4}),au=new THREE.MeshStandardMaterial({color:0xd0a040,metalness:.95,roughness:.32,envMapIntensity:1.3}),bn=new THREE.MeshStandardMaterial({color:0xe6d8bc,roughness:.5});
  const add=(G,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(G,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;g.add(o);return o},Cy=(a,b,l,n=14)=>new THREE.CylinderGeometry(a,b,l,n);/* +z the barrel, +y up */
  add(Cy(.0085,.0095,.17,10),st,0,.050,.135,PI/2);add(Cy(.0105,.0105,.010,10),au,0,.050,.216,PI/2);add(new THREE.BoxGeometry(.005,.010,.16),st,0,.060,.13);add(new THREE.BoxGeometry(.004,.010,.012),au,0,.067,.205);const dr=add(Cy(.0205,.0205,.044,12),st,0,.045,.030,PI/2);for(let i=0;i<6;i++){const a=i*PI/3,o=new THREE.Mesh(Cy(.0045,.0045,.045,6),au);o.position.set(sin(a)*.0195,0,cos(a)*.0195);dr.add(o)}
  add(new THREE.BoxGeometry(.016,.012,.085),st,0,.070,.015);add(new THREE.BoxGeometry(.018,.022,.075),au,0,.020,.022);add(new THREE.BoxGeometry(.018,.050,.018),st,0,.042,-.012);add(new THREE.BoxGeometry(.007,.024,.010),st,0,.078,-.022,-.5);add(new THREE.TorusGeometry(.0135,.0025,6,14),st,0,.002,.030).rotation.y=PI/2;
  add(new THREE.CapsuleGeometry(.0135,.062,4,10),bn,0,-.018,-.016,.22);add(new THREE.SphereGeometry(.0145,10,8),au,0,-.060,-.026);g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return{g,dr,tip:V(0,.050,.225)}}

// ===== what she says: only on the screen, there is no voice for her yet. A tender wife who likes to tease her husband
const SAY={
 meet:['А вот и мой король. Замок сразу стал теплее.','Наконец-то. Я уже собралась ревновать тебя к войне.','Подойди ближе, муж мой. Я не кусаюсь. Почти.','Ты вошёл, и свечи загорелись ярче. Или это я?','Мой страшный рыцарь. Орда дрожит, а я жду тебя к ужину.','Опять в доспехах? Впрочем, они тебе к лицу.'],
 near:['Говорят, у тебя каменное сердце. Странно, я слышу, как оно стучит.','Смотри на меня так почаще, и я забуду, зачем пришла.','Если это осада, мой король, я готова сдаться.','Весь мир зовёт тебя тёмным. А со мной ты такой тихий.','Я велела повару не жалеть перца. Он похож на тебя.','Ты умеешь брать крепости. Моё сердце ты взял без единого выстрела.','Не хмурься. Морщины под шлемом я всё равно найду.','Обещай вернуться. А я обещаю сделать вид, что не волновалась.'],
 kiss:['Лови. Только не говори, что доспехи помешали.','Это тебе на удачу. Вернёшься, получишь ещё.','Воздушный. Настоящий надо заслужить.'],
 throne:['Трон тебе идёт. Но рядом со мной он идёт тебе больше.','Приказывай, мой король. А я подумаю, слушаться ли.','Ты сидишь так грозно. Я одна знаю, как ты улыбаешься.'],
 fire:['Посиди со мной у огня. Война подождёт.','Огонь хорош, но твои руки теплее. Даже в железе.'],
 window:['Отсюда видно всё королевство. А я смотрю на дорогу: не едешь ли ты.','Какая луна сегодня. Словно нарочно для двоих.'],
 bye:['Уже уходишь? Я запомню и отомщу. Нежно.','Иди, мой герой. Оглянись хоть раз, я люблю этот взгляд.','Не задерживайся. Я умею ждать, но не люблю.'],
 out:['Кто посмел помешать нашему вечеру?','Я только возьму одну вещицу, любовь моя.','Прикрою тебя со стены. Не спорь с женой.'],
 kill:['Прости, милый. Он загораживал мне вид на мужа.','Один выстрел, один поклонник меньше.','Стой ровно, дружок. Вот так.','Не сватайтесь, я замужем!','Ах, какой ты был настойчивый.'],
 load:['Минутку, господа. Дама перезаряжает.','Шесть комплиментов кончились. Сейчас будут ещё.'],
 hide:['Фу, как близко. Воспитанные гости так не делают.','Ближе только муж. Я ухожу.'],
 won:['Ты победил. Впрочем, я и не сомневалась. Почти.','Целый? Иди сюда, дай посмотрю. Нет, ближе.','Мой победитель. Кровь смоешь сам, а потом сразу ко мне.'],
 // he is in the body of his sister: no word of love
 her:['Береги себя в чужом теле, мой король. Доспехи я постерегу.','Возвращайся в доспехи. Мне непривычно говорить с тобой так.']};
export const QSAY=SAY;
function lips(){let el=null,till=0;const bag={},last={};return{
  get on(){return performance.now()/1000<till},
  say(k,gap=0){const n=performance.now()/1000;if(n<till||(last[k]||-99)+gap>n)return false;last[k]=n;if(!bag[k]||!bag[k].length)bag[k]=[...SAY[k]].sort(()=>random()-.5);const s=bag[k].pop();
    if(!el){el=document.createElement('div');el.id='queensay';el.style.cssText='position:fixed;left:0;top:0;max-width:min(320px,70vw);padding:9px 14px;border-radius:10px;border:1px solid rgba(208,160,64,.55);background:rgba(10,22,17,.84);color:#f4ead2;font:italic 16px/1.35 Georgia,serif;text-align:center;pointer-events:none;z-index:6;opacity:0;transition:opacity .35s;will-change:transform';document.body.appendChild(el)}el.textContent=s;till=n+max(3.2,1.6+s.length*.062);return true},
  // over her head, and never off the screen
  put(p,cam,seen){if(!el)return;const q=p.clone().project(cam),on=seen&&performance.now()/1000<till&&q.z<1;el.style.opacity=on?1:0;if(!on)return;const w=el.offsetWidth/2+8,h=el.offsetHeight+8,x=cl((q.x*.5+.5)*innerWidth,w,innerWidth-w),y=cl((.5-q.y*.5)*innerHeight,h+50,innerHeight*.62);el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`},
  off(){till=0;if(el)el.style.opacity=0}}}

// ===== her places in the castle: where she stands, where she looks, what she does there. chair: the seat by the fire of the war room (hall.js)
export const CHAIR=[10.15,-29.3,-1.95];const CH=[CHAIR[0]+sin(CHAIR[2])*.45,CHAIR[1]+cos(CHAIR[2])*.45];
const PLACES=[{id:'throne',x:-2.2,z:-12.35,ry:.16,do:['clasp','rest','heart','clasp'],T:[22,40],say:'throne',w:3},{id:'fire',x:6.5,z:-29.35,ry:PI,do:['warm','clasp'],T:[14,24],say:'fire',w:1.6},{id:'seat',x:CH[0],z:CH[1],ry:CHAIR[2],do:['seat'],T:[25,45],say:'fire',seat:1,w:2},
 {id:'window',x:-10.6,z:-45.1,ry:PI,do:['clasp','lock','heart'],T:[16,30],say:'window',w:1.6},{id:'balcony',x:-1.95,z:-38.2,ry:PI/2,do:['rest','clasp'],T:[12,22],say:'window',w:1.2},{id:'books',x:-12.2,z:-36.6,ry:-PI/2,do:['clasp','rest'],T:[12,20],w:.8},{id:'map',x:3.8,z:-25.2,ry:PI/2,do:['rest','lock'],T:[10,18],w:1},{id:'hall',x:1.2,z:2.5,ry:PI,do:['clasp','lock'],T:[8,16],w:1.2},{id:'stele',x:6.6,z:6.2,ry:PI/2,do:['heart','clasp'],T:[9,16],w:.8}];
// ---- the way from hall to hall, over the floor the king walks on
function makeWays(room){const S=.4,X0=-13.2,Z0=-46,NX=68,NZ=156;let ok=null;const X=i=>X0+i*S,Zc=j=>Z0+j*S;
  const build=()=>{ok=new Float32Array(NX*NZ).fill(NaN);const f=(x,z)=>room.free(x,z);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X(i),z=Zc(j);if(f(x,z)&&f(x+.18,z)&&f(x-.18,z)&&f(x,z+.18)&&f(x,z-.18))ok[j*NX+i]=room.floorY(x,z)}};
  const near=(x,z)=>{let b=-1,bd=9;const ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S);for(let j=max(0,cj-4);j<=min(NZ-1,cj+4);j++)for(let i=max(0,ci-4);i<=min(NX-1,ci+4);i++){const n=j*NX+i;if(ok[n]!==ok[n])continue;const d=hypot(X(i)-x,Zc(j)-z);if(d<bd){bd=d;b=n}}return b};
  const clear=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(d/.2));for(let i=1;i<n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);if(!room.free(x+.14,z+.14)||!room.free(x-.14,z-.14)||!room.free(x,z))return false}return true};
  return(x0,z0,x1,z1)=>{if(!ok)build();const s=near(x0,z0),e=near(x1,z1);if(s<0||e<0)return null;const G=new Float32Array(NX*NZ).fill(1e9),from=new Int32Array(NX*NZ).fill(-1),done=new Uint8Array(NX*NZ),q=[[0,s]],ex=e%NX,ez=floor(e/NX);G[s]=0;
    while(q.length){let k=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[k][0])k=i;const n=q[k][1];q[k]=q[q.length-1];q.pop();if(done[n])continue;done[n]=1;if(n===e)break;const i=n%NX,j=floor(n/NX);for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NZ)continue;const m=b*NX+a;if(done[m]||!(abs(ok[m]-ok[n])<.42))continue;if(di&&dj&&(ok[j*NX+a]!==ok[j*NX+a]||ok[b*NX+i]!==ok[b*NX+i]))continue;const c=G[n]+hypot(di,dj);if(c<G[m]){G[m]=c;from[m]=n;q.push([c+hypot(a-ex,b-ez),m])}}}
    if(from[e]<0&&e!==s)return null;const l=[];for(let n=e;n>=0;n=from[n])l.push([X(n%NX),Zc(floor(n/NX))]);l.reverse();l[0]=[x0,z0];l.push([x1,z1]);const o=[l[0]];let i=0;while(i<l.length-1){let j=min(l.length-1,i+14);while(j>i+1&&!clear(l[i],l[j]))j--;o.push(l[j]);i=j}return o.slice(1)}}

const GO=1.05,STEP=1.02,POST=[5,8.2],DOOR=[0,6.5],SEE=27,SHY=5.5;
// X: S, hero, room, scene, cam, zombies, FX, sfx, chest(z), hit(z,n), power(), clear(a,b), on(): may she be here at all, war(): does she go out to shoot
export function makeConsort(X){const {S,hero,room,scene,cam,zombies}=X,L=LADY,{B}=L,O=makeBody(room.g,{scale:SC,kit:KIT,far:()=>[7,15],hung:()=>{O.write(M.pose(0,o));O.gown.step(0,0,null)}}),M=makeStand(O,{pose:POSE,st:ST,long:{lock:7,heart:7},hail:'curtsey',bag:['clasp','rest','clasp','heart','lock'],first:'clasp'}),g=O.g,ways=makeWays(room),mouth=lips();
  const o={far:99,sit:false,look:null,own:false,walk:0,swing:[0,0],sway:0,dy:0,dz:0,step:i=>gait[i]},lk=[0,0],gait=[[0,0,0,0],[0,0,0,0]],gun=revolver(),v=V(),w=V();gun.g.visible=false;O.bones[B.swR].add(gun.g);
  // the grip lies across the closed hand, the barrel looks where the fingers of the arm point
  {const e=L.SIDE[1],D=e.D,up=V(0,0,1);gun.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(up,D).normalize(),up,D.clone().normalize()))}
  O.fin[0]=O.fin[1]=.78;O.hang();
  let mode='home',place=null,path=null,ry=0,T=0,sp=0,ph=0,seat=0,want=0,seen=false,was=false,met=0,chat=8,bore=20,gave=0,left=0,shots=6,cd=1,load=0,foe=null,pit=0,kick=0,back=0,hidden=0,kills=0,wonT=0,bySit=false;
  const p=g.position;p.set(-2.2,1.3,-12.35);place=PLACES[0];T=20;ry=place.ry;g.rotation.y=ry;
  const free=(x,z)=>room.free(x,z);
  function choose(){const h=hero.position,here=S.room&&hypot(h.x-p.x,h.z-p.z)<14;if(here&&seen&&!S.she&&random()<.4){come();if(path)return}
    let sum=0;const l=PLACES.filter(q=>q!==place).map(q=>{let k=q.w/(1+hypot(q.x-p.x,q.z-p.z)/24);if(q.id==='throne'&&S.room&&S.sit)k*=8;return[q,sum+=k]}),r=random()*sum,q=l.find(e=>r<e[1])[0];goto(q)}
  function goto(q){const f=q.seat?[q.x+sin(q.ry)*.55,q.z+cos(q.ry)*.55]:[q.x,q.z],l=ways(p.x,p.z,...f);place=q;if(!l){T=3;return}if(q.seat)l.push([q.x,q.z]);path=l;T=rnd(...q.T)}
  // to the king: she stops a step and a half before him
  function come(){const h=hero.position,a=atan2(p.x-h.x,p.z-h.z);for(const d of[0,.6,-.6,1.2,-1.2]){const x=h.x+sin(a+d)*1.75,z=h.z+cos(a+d)*1.75;if(!free(x,z)||abs(room.floorY(x,z)-h.y)>.4)continue;const l=ways(p.x,p.z,x,z);if(!l)continue;place={id:'king',x,z,ry:null,do:['clasp','lock','heart','rest'],T:[10,18]};path=l;T=rnd(10,18);return}}
  const turn=(dt,a,k)=>{const e=wr(a-ry);ry=wr(ry+e*(1-exp(-dt*k)));return abs(e)};
  // one step along the way; she waits when the king stands before her
  function along(dt,floor){const [x,z]=path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<(path.length>1?.22:.04)){path.shift();if(!path.length)path=null;return}const a=atan2(dx,dz),e=turn(dt,a,4.5),h=hero.position,kx=h.x-p.x,kz=h.z-p.z,kd=hypot(kx,kz),stop=S.room===(mode!=='wall')&&kd<1.15&&(kx*sin(a)+kz*cos(a))/max(.01,kd)>.45;
    want=stop||e>1.1?0:GO*(path.length<2?cl(d/.7,.35,1):1);if(stop&&(bore-=dt*4)<0){/* he does not move: another way */bore=8;path=null;T=rnd(4,9);place={id:'stop',x:p.x,z:p.z,ry:null,do:['clasp','lock'],T:[4,9]};return}const s=min(d,sp*dt);p.x+=dx/max(d,.001)*s;p.z+=dz/max(d,.001)*s;p.y+=(floor(p.x,p.z)-p.y)*min(1,dt*9)}
  function hold(k,T_){if(M.name!==k)M.do(k,T_||9)}
  // ---- the body: the gait, the eyes, the skirt
  function body(dt,floor){sp+=(want-sp)*(1-exp(-dt*4));if(sp<.01)sp=0;const k=cl(sp/.45);o.walk+=(k-o.walk)*(1-exp(-dt*7));if(o.walk<.004)o.walk=0;ph=(ph+sp*dt/SC/STEP)%1;
    for(let i=0;i<2;i++){const u=(ph+i*.5)%1,A=.29*STEP*cl(sp/GO,.35,1),q=gait[i];if(u<.6){const s=u/.6;q[0]=.050;q[1]=A*(1-2*s);q[2]=0;q[3]=.55*sm((s-.72)/.28)}else{const s=(u-.6)/.4;q[0]=.050+.012*sin(PI*s);q[1]=A*(2*sm(s)-1);q[2]=sin(PI*s);q[3]=.55*(1-sm(s*1.6))}}
    // the weight goes over to the foot that stands; the arms answer the legs
    o.sway=.52*sin(2*PI*(ph-.05));o.swing[0]=-.085*cos(2*PI*ph);o.swing[1]=.02*cos(2*PI*ph);const st=place&&place.seat&&!path&&mode==='home'&&T>1.4?1:0;seat+=cl(st-seat,-dt*.85,dt*.85);const se=sm(seat),cu=M.name==='curtsey'?1:0;back+=(cu-back)*(1-exp(-dt*3.2));o.dy=-.355*se-.075*back-.008*o.walk*(1-cos(4*PI*ph));o.dz=-.40*se;
    g.rotation.y=ry;const h=hero.position;o.look=null;if(foe){w.copy(X.chest(foe));}else if(S.room===(mode!=='wall')){w.set(h.x,h.y+(S.sit?1.35:1.75)*1.05,h.z)}else w.set(0,-99,0);
    const dx=w.x-p.x,dz=w.z-p.z,l=hypot(dx,dz);if(w.y>-50&&(foe||l<9)&&l>.3){const a=wr(atan2(dx,dz)-ry);if(abs(a)<1.7){lk[0]=cl(a,-1.25,1.25);lk[1]=cl(atan2(p.y+1.62*SC-w.y,l),-.4,.6);o.look=lk}}o.far=99;
    O.lod();M.mind(dt,o);const arm=POSE.aim[1];{const a=pit-kick*.45,c=cos(a),s=sin(a);arm[1]=.185-.455*s;arm[2]=.455*c;arm[4]=c;arm[5]=s;arm[7]=-s;arm[8]=c}kick=max(0,kick-dt*5);
    let b=0;for(let r=min(dt,.1);r>1e-5;r-=1/60)b=M.pose(min(r,1/60),o);const G=gun.g.visible;O.fin[1]+=((G?0:M.name==='warm'||M.name==='give'?1:.78)-O.fin[1])*min(1,dt*9);O.write(b);const c=cos(ry),s=sin(ry),fy=floor;O.gown.step(dt,se,abs(fy(p.x+.7,p.z)-p.y)+abs(fy(p.x-.7,p.z)-p.y)+abs(fy(p.x,p.z+.7)-p.y)+abs(fy(p.x,p.z-.7)-p.y)<.02?null:(x,z)=>(fy(p.x+(x*c+z*s)*SC,p.z+(z*c-x*s)*SC)-p.y)/SC)}
  // ---- in the castle
  const nearKing=()=>{const h=hero.position;return S.room&&abs(h.y-p.y)<1.4?hypot(h.x-p.x,h.z-p.z):99};
  const speak=(k,gap)=>mouth.say(S.she?'her':k,S.she?90:gap);
  function home(dt){want=0;const d=nearKing();
    if(path)along(dt,room.floorY);else{T-=dt;const q=place;const a=q&&q.ry!==null?q.ry:d<9?atan2(hero.position.x-p.x,hero.position.z-p.z):ry;turn(dt,seat>.02||d>3||q&&q.seat?a:a+cl(wr(atan2(hero.position.x-p.x,hero.position.z-p.z)-a),-.9,.9),2.6);if(T<=0&&seat<=.01)choose()}
    if(path){if(M.name!=='walk'&&M.name!=='curtsey')hold('walk',99)}else if(gave>0){const g0=gave;gave-=dt;if(g0>1.1&&gave<=1.1)hold('give',1.3)}else if(M.name==='walk')hold(place&&place.seat?'seat':pick(place?place.do:['clasp']),rnd(6,11));else if(seat>.05||place&&place.seat)hold('seat',99);
    if(!seen){met=max(0,met-dt);return}
    // ---- the king is here
    if(d<6.5&&met<=0){met=75;if(!path&&seat<.02)M.do('greet');speak('meet',20);chat=rnd(9,14)}
    else if(d<6.5)met=max(met,28);else met=max(0,met-dt);
    if(S.sit&&!bySit){bySit=true;if(d<9)speak('throne',60);if(!path&&place&&place.id!=='throne'&&random()<.7)T=min(T,2)}else if(!S.sit)bySit=false;
    if(wonT>0&&d<8){wonT=0;speak('won',30)}
    if(d<3.4&&!S.tableV){left=2;if((chat-=dt)<=0&&!mouth.on){chat=rnd(13,22);const r=random();if(!S.she&&!path&&seat<.02&&r<.3){gave=2;hold('kiss',.95);speak('kiss',20)}else{if(!path&&seat<.02&&random()<.6)hold(pick(['lock','heart']),6);speak(place&&place.say&&r<.6?place.say:'near',12)}}}
    else if(left>0&&d>4.5&&d<12){left=0;if(random()<.6)speak('bye',45)}}
  // ---- on the wall
  const floorOut=()=>CASTLE.Y,far=z=>hypot(z.g.position.x-p.x,z.g.position.z-p.z);
  function toWall(){mode='wall';hidden=0;foe=null;seat=0;shots=6;load=0;cd=1.6;p.set(DOOR[0],CASTLE.Y,DOOR[1]);ry=0;path=[[.6,7.5],[POST[0]-.6,7.9],[...POST]];M.do('walk',99);O.gown&&O.gown.reset();speak('out',20)}
  function toHome(){mode='home';foe=null;gun.g.visible=false;hidden=0;pit=0;seat=0;const q=PLACES.find(q=>q.id==='balcony');p.set(q.x,4.8,q.z);ry=-PI/2;place=q;path=null;T=1.2;met=0;M.do('clasp',4);O.gown&&O.gown.reset()}
  function wall(dt){want=0;let near=99,b=null,bd=SEE;for(const z of zombies){if(z.dead||z.hide||z.born<1||!z.g.visible)continue;const d=far(z);if(z.g.position.y+(z.alt||0)>CASTLE.Y-2.5||d<SHY)near=min(near,hypot(d,max(0,CASTLE.Y-z.g.position.y-(z.alt||0)-1)));if(d<bd+(z===foe?3:0)&&X.clear(p,z)){bd=d;b=z}}
    const run=!S.active&&!zombies.length;
    if(hidden){hidden-=dt;if(near<SHY+1.5)hidden=max(hidden,2);if(run){toHome();return}if(hidden<=0){hidden=0;g.visible=true;path=[[.6,7.5],[POST[0]-.6,7.9],[...POST]];p.set(DOOR[0],CASTLE.Y,DOOR[1]);O.gown.reset()}else return}
    // whoever comes near is left to the others
    if((near<SHY||run)&&!(path&&path.gone)){if(near<SHY&&!run&&!S.room)speak('hide',30);path=[[POST[0]-.6,7.9],[.6,7.5],[...DOOR]];if(hypot(p.x-DOOR[0],p.z-DOOR[1])<2)path.splice(0,2);path.gone=true;foe=null}
    if(path){const gone=path.gone;along(dt,floorOut);if(path&&gone)path.gone=true;if(!path&&gone){if(run){toHome();return}hidden=6;g.visible=false;return}if(M.name!=='walk')hold('walk',99);gun.g.visible=false;return}
    if(load>0&&(load-=dt)<=0)shots=6;foe=b;gun.g.visible=!!b||load>0;cd-=dt;
    if(!b){if(M.name==='aim'||M.name==='low'||M.name==='walk')hold('clasp',8);turn(dt,.25,2);return}
    X.chest(b).sub(v.set(p.x,p.y+1.40*SC,p.z));const c=X.chest(b),dx=c.x-p.x,dz=c.z-p.z,e=turn(dt,atan2(dx,dz)-.02,6);pit+=(cl(atan2(p.y+1.40*SC-c.y,hypot(dx,dz)),-.6,1.1)-pit)*min(1,dt*9);
    if(load>0){hold('low',99);return}hold('aim',99);
    if(cd<=0&&e<.12){cd=rnd(1.0,1.45);kick=1;gun.dr.rotation.y+=PI/3;const n=X.power()*(random()<.18?2:1);if(!S.room){gun.g.updateWorldMatrix(true,false);const m=gun.g.localToWorld(gun.tip.clone()),t=c.clone();X.shot(m,t)}X.hit(b,n);if(b.dead&&!S.room&&++kills%4===1)speak('kill',26);if(--shots<=0){load=2.6;if(!S.room&&random()<.5)speak('load',50)}}}
  let live=false;
  return{g,O,M,places:PLACES,get mode(){return mode},get place(){return place&&place.id},get path(){return path},get foe(){return foe},get seat(){return seat},mouth,
    get ready(){return O.ready},goto:id=>{const q=PLACES.find(q=>q.id===id);if(q){goto(q)}},put(x,z,a=0,y){p.set(x,y??room.floorY(x,z),z);ry=a;path=null;O.gown.reset()},come,
    reset(){mode='home';foe=null;path=null;live=false;hidden=seat=sp=pit=0;gun.g.visible=false;place=PLACES[0];p.set(place.x,1.3,place.z);ry=place.ry;T=rnd(14,24);met=0;wonT=0;room.stay=null;if(g.parent!==room.g)room.g.add(g);O.off=true;mouth.off()},
    // every frame, in the castle and outside
    step(dt){const on=X.on();if(!on||!O.meshes.length){if(live){this.reset()}O.off=true;room.stay=null;return}live=true;dt=min(dt,.1);
      if(mode==='home'&&X.war()&&(!seen||!S.room)&&zombies.length){toWall()}const out=mode==='wall',par=out?scene:room.g;if(g.parent!==par)par.add(g);const act=S.active;if(was&&!act)wonT=60;was=act;wonT=max(0,wonT-dt);
      // the war begins while they are together: she goes at once, by the door of the balcony
      if(mode==='home'&&seen&&X.war()&&zombies.length&&place&&place.id!=='go'){const l=ways(p.x,p.z,-1.95,-38.2);if(l&&seat<.02){speak('out',20);place={...PLACES.find(q=>q.id==='balcony'),id:'go'};path=l;T=.1}else T=min(T,1)}if(mode==='home'&&place&&place.id==='go'&&!path){toWall()}
      if(mode==='wall')wall(dt);else home(dt);const wl=mode==='wall';if((g.parent===scene)!==wl){(wl?scene:room.g).add(g)}
      const vis=wl?!S.room&&!hidden:!!S.room&&room.shows(room.zone(p.x,p.z));O.off=!vis;if(vis&&!seen){sp=0;O.gown.reset()}seen=vis;if(vis)body(dt,wl?floorOut:room.floorY);else{sp=want;seat=place&&place.seat&&!path&&!wl&&T>1.4?1:0}
      // the king does not walk through her; one who already stands too close may step away
      const h=hero.position;room.stay=vis&&!wl&&hypot(h.x-p.x,h.z-p.z)>.62?[p.x,p.z]:null},
    // the words over her head, after the camera has moved
    draw(){mouth.put(v.set(p.x,p.y+2.12*SC-.42*sm(seat),p.z),cam,seen&&!O.off)}}}
