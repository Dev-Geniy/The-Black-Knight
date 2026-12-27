// ===== Olga, the queen, the king's wife. She has the bones of the woman by the throne (lady.js) and a body, a face and clothes of her own (foes/consort.py).
// She lives in the castle by herself and has a day of her own: sleeps and sits by the hearth in the royal chamber (bedroom.js), reads, looks over the maps and the arms, goes up on the roof to the king.
// She never runs and never fights hand to hand. In a battle she goes out on the wall, a revolver appears in her hand, and she shoots from afar; if a foe comes near, she goes in.
// Castle defence only: when she comes into the story of the campaign is for the author to say
import * as THREE from 'three';
import {makeKit,dressKit,makeBody,makeStand,LADY} from './lady.js';
import {CASTLE} from './keep.js';
import {REST,HEARTH,STOOL} from './bedroom.js';
import DATA from './foes/consort.json';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),pick=l=>l[random()*l.length|0];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),SC=1.12;

// ===== the skirt: rings strung on a line that runs from the sash along the thighs and ends above the knee. The legs push the cloth out from inside.
// Standing, walking and sitting are one and the same thing here: when she sits, the line goes forward with the thighs
const NA=72,NR=20,LEN=.445,SLIT=.62;let GM=null;
function cloth(){if(GM)return GM;const m=GM=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.6});m.defines={USE_UV:'',STANDARD:''};
  m.onBeforeCompile=s=>{s.vertexShader='attribute float fd;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fd;');
    s.fragmentShader=`varying float vF;float qh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float qn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+1.),f.x),f.y);}
`+s.fragmentShader.replace('#include <map_fragment>',`{float a=vUv.x,t=vUv.y,n=qn(vec2(a*60.,t*18.))*.6+qn(vec2(a*190.,t*60.))*.4;/* a: from -.5 to .5 round her, 0 in front */
      // the cut over the left thigh, the lace along it and along the hem: small scallops with eyelets
      float d=abs(a-.085)-.030*smoothstep(${SLIT},1.05,t),cut=t>${SLIT}?d:1.,sc=.005*abs(sin(a*188.)),h=1.-t-.012+sc;if(cut<.0004*sin(t*150.)||h<0.)discard;
      vec3 c=mix(vec3(.0225,.0152,.0170),vec3(.0370,.0260,.0290),n);float lace=max(1.-smoothstep(.060,.064,h),t>${SLIT}?1.-smoothstep(.0095,.0110,d):0.);
      if(lace>.5){vec2 q=vec2(a*60.,(1.-t)*34.);float e=smoothstep(.16,.24,length(fract(q)-.5));if(h<.052&&h>.012)c*=mix(1.7,.55,e);else c*=.6;}
      vec2 z=vec2(a*560.,t*220.);float k=1.-smoothstep(.25,.7,max(fwidth(z.x),fwidth(z.y)));c*=mix(1.,.76+.48*(sin(z.x*6.2832)*.5+.5)*(sin(z.y*6.2832)*.5+.5),.7*k);
      c*=mix(.50,1.25,vF);diffuseColor.rgb=c*(gl_FrontFacing?1.:.35);}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=.80;').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.13+.7*f*f*f);}')};
  m.customProgramCacheKey=()=>'olgaskirt';return m}
function makeGown(O,{B,J,SIDE},low){const na=low?48:NA,nr=low?14:NR,W=na+1,g=new THREE.BufferGeometry(),N=W*(nr+1),p=new Float32Array(N*3),uv=new Float32Array(N*2),fd=new Float32Array(N),ix=[],{P,Q}=O;
  const TS=[];for(let j=0;j<=nr;j++)TS.push(Math.pow(j/nr,.92));const nf=11,A_=[],fold=[];for(let i=0;i<=na;i++){const a=(i/na-.5)*2*PI,side=sm((abs(a)-.42)/.35);A_.push([sin(a),cos(a)]);fold.push((sin(a*nf+.9*sin(a*2+1)+.4*sin(a*5))*.7+.3*sin(a*(nf+6)+2))*side)}fold[na]=fold[0];const ruck=(i,t)=>{const a=(i/na-.5)*2*PI;return sin(t*30+1.8*abs(sin(a*.5))*3+.8*sin(a*3))*(.55+.45*sin(a*2+t*5))*(1-.55*t)};
  for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const o=j*W+i;uv[o*2]=i/na-.5;uv[o*2+1]=TS[j];fd[o]=.5+.5*ruck(i,TS[j]);if(j<nr&&i<na)ix.push(o,o+W,o+1,o+1,o+W,o+W+1)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('fd',new THREE.BufferAttribute(fd,1));g.setIndex(ix);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3));
  const m=new THREE.Mesh(g,cloth());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;O.g.add(m);
  const lag=TS.map(()=>[0,0]),H0=V(),Hm=V(),K=V(),F=V(),C=V(),T=V(),X=V(),Z=V(),a=V(),b=V(),d=V(),old=V(),up=V(),LK=[V(),V()];let oy=0,wet=false,T0=0;
  const L1=.10,L2=.41,L3=.49,LL=L1+L2+L3,at=(o,s,h,t,k,f)=>{s*=LL;if(s<L1)return o.lerpVectors(h,t,s/L1);s-=L1;if(s<L2)return o.lerpVectors(t,k,s/L2);return o.lerpVectors(k,f,min(1.02,(s-L2)/L3))};
  return{mesh:m,reset(){wet=false},
    // seat: how much she sits; gy(x,z): the floor under a point, in her own measures
    step(dt,seat,gy){T0+=dt;const s=O.g.scale.x,gx=O.g.position.x,gz=O.g.position.z,ry=O.g.rotation.y,cy=cos(ry),sy=sin(ry);
      // the hem stays behind for a moment when she goes or turns
      if(!wet||hypot(gx-old.x,gz-old.z)>1){wet=true;for(const l of lag)l[0]=l[1]=0}else if(dt>0){const wx=(gx-old.x)/s,wz=(gz-old.z)/s,lx=cy*wx-sy*wz,lz=sy*wx+cy*wz,da=wr(ry-oy);for(let j=0;j<=nr;j++){const l=lag[j],t=TS[j],k=exp(-dt*mix(30,4.2,t)),x=l[0]*cos(da)-l[1]*sin(da),z=l[0]*sin(da)+l[1]*cos(da);l[0]=(x-lx*t)*k;l[1]=(z-lz*t)*k;const q=hypot(l[0],l[1]),mx=.022*t;if(q>mx&&q>0){l[0]*=mx/q;l[1]*=mx/q}}}
      old.set(gx,0,gz);oy=ry;
      up.set(0,1,0).applyQuaternion(Q[B.hips]);H0.copy(P[B.hips]).addScaledVector(up,.058);Hm.copy(P[B.thL]).add(P[B.thR]).multiplyScalar(.5);K.copy(P[B.shL]).add(P[B.shR]).multiplyScalar(.5);F.copy(P[B.ftL]).add(P[B.ftR]).multiplyScalar(.5);F.y=.012;F.z+=.02;X.set(1,0,0).applyQuaternion(Q[B.hips]);X.y=0;X.normalize();
      for(let j=0;j<=nr;j++){const t=TS[j],l=lag[j];at(C,t*LEN,H0,Hm,K,F);at(a,min(1,t+.12)*LEN,H0,Hm,K,F);at(b,max(0,t-.12)*LEN,H0,Hm,K,F);T.subVectors(a,b).normalize();Z.crossVectors(T,X).normalize();C.x+=l[0];C.z+=l[1]-.008*(1-t);
        SIDE.forEach((e,i)=>{b.copy(P[e.ft]);b.y=min(b.y,.05);at(LK[i],t*LEN,H0,P[e.th],P[e.sh],b).sub(C)});const q=Math.pow(t,.7),st=sm(t*3)*seat,rx=.146+.040*sin(PI*min(1,t*1.25))*(1-.3*t)*(1-.35*st)+.006*t,rz=(.112+.030*sin(PI*min(1,t*1.2))*(1-st))*(1-.16*st),rl=mix(.092,.070,t)+.010,on=sm(t*6);
        const x0=LK[0].dot(X),z0=LK[0].dot(Z),x1=LK[1].dot(X),z1=LK[1].dot(Z),fa=.012*t;
        for(let i=0;i<=na;i++){const [u,w]=A_[i];let r=rx*rz/sqrt((rz*u)**2+(rx*w)**2);if(w<0)r+=.020*sin(PI*min(1,t*1.5))*w*w*(1-seat);const sup=max(x0*u+z0*w,x1*u+z1*w)+rl;if(sup>0&&on>0){const v=Math.pow(Math.pow(r,7)+Math.pow(sup,7),1/7);r=mix(r,v,on)}
          r*=1+fa*fold[i]+.016*ruck(i,t);d.copy(C).addScaledVector(X,r*u).addScaledVector(Z,r*w);const o=(j*W+i)*3;p[o]=d.x;p[o+1]=d.y;p[o+2]=d.z}}
      g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=nr;j++){const q=j*W,e=q+na;a.set(n.getX(q)+n.getX(e),n.getY(q)+n.getY(e),n.getZ(q)+n.getZ(e)).normalize();n.setXYZ(q,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}}}}

// ===== her look
const KIT=makeKit(DATA,{hair:[1.0,.95,.86],nape:[.20,.130,.065],locks:[[.200,.125,.055],[.560,.400,.205],[.740,.580,.350]],wear(O,L,low){O.gown=makeGown(O,L,low)}});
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
 // the arms go lightly at her sides
 walk:[SIDEH,SIDEH],
 // a bow of the head, a hand on the heart
 curtsey:[H([.300,-.370,.030],[-.05,.10,.99],[.30,-.94,.10],[.80,.05,-.60]),H([.055,.040,.205],[-.10,.92,.36],[-.90,.12,.40],[.80,-.60,-.05])],
 // an open book before her; she turns a page now and then
 read:[H([.105,-.090,.330],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15]),H([.105,-.085,.330],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15])],
 readsit:[H([.105,-.110,.310],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15]),H([.105,-.105,.310],[.20,.62,.75],[-.55,-.10,.83],[.85,-.50,-.15])],
 // she points at something on the map; she reaches for a thing on the shelf
 point:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.120,-.150,.440],[-.90,.35,.20],[-.12,-.50,.86],[.70,-.70,-.10])],
 take:[SIDEH,H([.110,.150,.400],[-.90,.30,-.20],[-.05,.45,.89],[.70,-.70,-.10])],
 // before the mirror she puts her hair in order
 comb:[H([.060,-.135,.290],[-.45,.70,.55],[-.70,-.35,.62],[.88,-.40,-.25]),H([.150,.230,.130],[-.55,.20,.80],[-.25,.95,-.12],[.85,-.45,.25])],
 // asleep: one hand on her waist, the other along her
 lie:[H([.080,-.150,.150],[-.25,.86,.40],[-.86,-.30,.40],[.95,-.10,-.10]),H([.275,-.400,.030],[-.10,-.10,.98],[.10,-.98,.05],[.85,-.05,-.40])],
 warm:[H([.100,-.050,.370],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15]),H([.100,-.030,.385],[-1,.05,.10],[.05,.42,.90],[.70,-.70,-.15])],
 seat:[H([.060,-.135,.290],[-.45,.70,.55],[-.70,-.35,.62],[.88,-.40,-.25]),H([.050,-.118,.310],[-.45,.70,.55],[-.70,-.35,.60],[.88,-.40,-.25])],
 // a kiss is laid on the fingers and sent to him
 kiss:[SIDEH,H([.015,.215,.215],[-.85,.10,-.50],[-.25,.93,-.26],[.75,-.65,.05])],
 give:[SIDEH,H([.115,.150,.430],[.96,.05,-.25],[.05,.38,.92],[.65,-.75,-.10])],
 // the revolver: she stands half turned like a duellist, the left hand rests on the girdle
 aim:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.085,.185,.455],[0,1,0],[0,0,1],[.55,-.85,0])],
 low:[H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]),H([.135,.02,.265],[0,.80,-.60],[0,.62,.78],[.60,-.80,-.10])]};
const ST={clasp:{h:.55,y:0,t:0,l:0,k:.02,f:[[.075,0,.16,0],[.085,.06,.24,.10]]},rest:{h:-.65,y:.12,t:-.10,l:-.01,k:.04,f:[[.09,.08,.26,.12],[.065,-.02,.16,0]]},heart:{h:.6,y:-.06,t:.06,l:0,k:-.08,f:[[.07,-.01,.16,0],[.09,.07,.24,.10]]},
 lock:{h:-.75,y:.16,t:-.12,l:-.02,k:.15,f:[[.10,.09,.30,.16],[.06,-.02,.16,0]]},read:{h:.6,y:0,t:0,l:.01,k:.02,f:[[.075,0,.16,0],[.085,.06,.24,.10]]},point:{h:-.5,y:.06,t:-.04,l:.05,k:.03,f:[[.09,.06,.26,.12],[.065,-.02,.16,0]]},take:{h:.5,y:0,t:0,l:.02,k:-.04,f:[[.07,0,.16,0],[.085,.05,.24,.1]]},walk:{h:0,y:0,t:0,l:.01,k:0,f:[[.055,0,.10,0],[.055,0,.10,0]]},curtsey:{h:.1,y:0,t:0,l:.02,k:0,f:[[.07,.07,.20,0],[.07,-.08,.28,.35]]},
 warm:{h:.4,y:0,t:0,l:.03,k:.03,f:[[.075,0,.16,0],[.08,.05,.20,0]]},seat:{h:0,y:0,t:0,l:-.02,k:.02,f:[[.05,.10,.08,0],[.055,.05,.10,0]]},readsit:{h:0,y:0,t:0,l:.01,k:.02,f:[[.05,.10,.08,0],[.055,.05,.10,0]]},comb:{h:0,y:0,t:0,l:0,k:.10,f:[[.05,.08,.08,0],[.055,.05,.10,0]]},lie:{h:0,y:0,t:0,l:0,k:.05,f:[[.055,0,.10,0],[.050,0,.12,0]]},kiss:{h:.5,y:0,t:0,l:.02,k:.06,f:[[.07,0,.16,0],[.085,.05,.24,.1]]},give:{h:.5,y:0,t:0,l:.04,k:-.05,f:[[.07,0,.16,0],[.085,.05,.24,.1]]},
 aim:{h:-.35,y:.34,t:-.10,l:0,k:.02,f:[[.11,-.12,.40,0],[.07,.13,.05,0]]},low:{h:.3,y:.12,t:-.05,l:0,k:.03,f:[[.10,-.08,.30,0],[.07,.10,.05,0]]}};

// ===== the revolver: blued steel, a grip of bone, gold on the frame
function revolver(){const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x2c323c,metalness:.92,roughness:.30,envMapIntensity:1.4}),au=new THREE.MeshStandardMaterial({color:0xd0a040,metalness:.95,roughness:.32,envMapIntensity:1.3}),bn=new THREE.MeshStandardMaterial({color:0xe6d8bc,roughness:.5});
  const add=(G,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(G,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;g.add(o);return o},Cy=(a,b,l,n=14)=>new THREE.CylinderGeometry(a,b,l,n);/* +z the barrel, +y up */
  add(Cy(.0085,.0095,.17,10),st,0,.050,.135,PI/2);add(Cy(.0105,.0105,.010,10),au,0,.050,.216,PI/2);add(new THREE.BoxGeometry(.005,.010,.16),st,0,.060,.13);add(new THREE.BoxGeometry(.004,.010,.012),au,0,.067,.205);const dr=add(Cy(.0205,.0205,.044,12),st,0,.045,.030,PI/2);for(let i=0;i<6;i++){const a=i*PI/3,o=new THREE.Mesh(Cy(.0045,.0045,.045,6),au);o.position.set(sin(a)*.0195,0,cos(a)*.0195);dr.add(o)}
  add(new THREE.BoxGeometry(.016,.012,.085),st,0,.070,.015);add(new THREE.BoxGeometry(.018,.022,.075),au,0,.020,.022);add(new THREE.BoxGeometry(.018,.050,.018),st,0,.042,-.012);add(new THREE.BoxGeometry(.007,.024,.010),st,0,.078,-.022,-.5);add(new THREE.TorusGeometry(.0135,.0025,6,14),st,0,.002,.030).rotation.y=PI/2;
  add(new THREE.CapsuleGeometry(.0135,.062,4,10),bn,0,-.018,-.016,.22);add(new THREE.SphereGeometry(.0145,10,8),au,0,-.060,-.026);g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return{g,dr,tip:V(0,.050,.225)}}

// a small book in a red binding, open in her hands
function book(){const g=new THREE.Group(),pg=new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.95}),cv=new THREE.MeshStandardMaterial({color:0x5a1018,roughness:.7});for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.BoxGeometry(.098,.016,.145),pg),c=new THREE.Mesh(new THREE.BoxGeometry(.106,.005,.158),cv);a.position.set(s*.049,.012,0);c.position.set(s*.052,0,0);const h=new THREE.Group();h.rotation.z=s*.20;h.add(a,c);g.add(h)}g.visible=false;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});return g}

// ===== what she says: only on the screen, there is no voice for her yet. A tender wife who likes to tease her husband.
// Every place and every hour has words of its own: the throne hall, the roof, the siege, the lull between the waves, her chamber and what she is busy with
const SAY={
 meet:['А вот и мой король. Замок сразу стал теплее.','Наконец-то. Я уже ревную тебя к войне.','Подойди ближе. Я не кусаюсь. Почти.','Ты вошёл, и свечи загорелись ярче. Или это я?','Орда дрожит, а я жду тебя к ужину.','Опять в доспехах? Впрочем, они тебе к лицу.','Скучал? Не отвечай, по шагам слышу.','Какой мужчина. И весь мой, по закону.'],
 // the throne hall
 hall:['Мой король, трон подождёт. А я не привыкла ждать.','Опять хмуришься? Тебе идёт.','Подданные кланяются. А я просто любуюсь.','Пройдись ещё раз до дверей. Мне понравилось.','Я выбирала платье полдня. Скажи, что заметил.','В этом зале все говорят шёпотом. Подойди, шепну.','Весь зал твой. И я в нём, заметь.','Смотришь на трон или на меня? Подумай хорошо.'],
 throne:['Садись, садись. Корона тяжёлая, я подержу.','Приказывай, мой король. А я подумаю, слушаться ли.','Сидишь так грозно. Я одна знаю, как ты улыбаешься.','Подвинься, владыка. Шучу. Или нет.','С этого места ты страшен. С моего очень мил.','Казни отложим. Сначала комплимент королеве.'],
 near:['Говорят, у тебя каменное сердце. А стучит громко.','Смотри так почаще, и я забуду, зачем пришла.','Если это осада, мой король, я почти сдалась.','Весь мир зовёт тебя тёмным. А краснеешь ты мило.','Ты умеешь брать крепости. Попробуй взять меня за руку.','Не хмурься. Под шлемом я всё равно вижу.','Обещай вернуться. А я обещаю сделать вид, что не ждала.','Стой так. Нет, ближе. Вот теперь стой.','Я опасная женщина. Ты знал и всё равно женился.','У тебя пыль на плече. Нет, показалось. Просто хотела подойти.','Осторожно, я сегодня особенно хороша.','Скажи что-нибудь грозное. Мне нравится твой голос.'],
 kiss:['Лови. И не говори, что доспехи помешали.','На удачу. Вернёшься, получишь ещё.','Воздушный. Настоящий надо заслужить.','Поймал? Верни. С процентами.'],
 fire:['Посиди со мной у огня. Война подождёт.','Огонь хорош, но твои руки теплее. Даже в железе.','Я замёрзла. Это намёк, мой король.'],
 window:['Смотрю на дорогу: не едет ли кто красивый. О, приехал.','Какая луна. Словно нарочно для двоих.','Звёзд много, а король у меня один. Обидно звёздам.'],
 // her own business
 books:['Мудрый король слушает жену. Так написано. Мной, на полях.','Ищу зелье храбрости. Тебе ни к чему, а мне любопытно.','Полка высокая. Подсадишь королеву?'],
 map:['Стрелков я бы поставила сюда. А тебя рядом со мной.','На твоей карте нет ни одного сада. Как ты жил без меня?','Вот тут они пойдут. Женщины такое чувствуют.'],
 arms:['Все клинки блестят. Но ты всё равно заметнее.','Мне нравится вон тот, поменьше. Он подходит к туфлям.','Не показывай приёмы. А впрочем, покажи.'],
 gold:['Считаю казну. Сбилась. Ты слишком красиво вошёл.','Половину на стены, половину на платья. Ладно, стенам чуть больше.','Золото холодное. Ты лучше.'],
 flowers:['Розы не вянут, если с ними говорить. С мужьями так же.','Шипы есть и у меня. Но для тебя я их прячу.','Красивые, правда? Цветы тоже ничего.'],
 dresses:['Что мне надеть к твоей победе? Выбирай, но я не послушаю.','Шесть платьев, и надеть нечего. Осада, а не жизнь.','Это надену, когда победишь. Хороший повод поспешить.'],
 mirror:['Зеркало говорит, что я опасна. Орда подтвердит.','Ещё минуту. Королеву ждут даже враги.','Вижу тебя в зеркале. Хватит любоваться. Ещё чуть-чуть можно.'],
 reading:['Тут король спасает замок. Угадай, на кого похож.','Почитать тебе вслух? Садись ближе, я читаю тихо.','На самом интересном месте. Ты умеешь появиться.'],
 // the royal chamber
 bed:['Наши покои. Меч за дверь, корону можно оставить.','Полцарства за мягкую подушку. Вторую половину оставь себе.','Останься хоть на минуту. Орда никуда не денется.','Отдохни, муж мой. Я посторожу твой сон.','Подушек четыре, и все мои. Но я щедрая.','Здесь приказываю я. Приказ первый: улыбнись.','Стучаться надо. Хотя тебе можно.'],
 wake:['Мм... Это ты. А снился кто-то без шлема. Тоже ты.','Я не спала. Я красиво лежала.','Уже волна? Нет? Тогда ещё минутку.','Тише. Королева отдыхает от того, как она хороша.'],
 // the roof before and between the waves
 roof:['Какой вид. И закат тоже ничего.','Отсюда видно всё королевство. А я смотрю на тебя.','Какой ветер. Держи меня, а то улечу.','С крыши враги такие маленькие. А ты нет.','Постоим ещё? Я скажу, что считала звёзды.','Высоты не боюсь. Боюсь, что ты уйдёшь первым.','Замок большой, а встретились на крыше. Совпадение, честно.'],
 // the lull between the waves
 lull:['Живой? Иди сюда, поправлю плащ.','Прикажу подать вина. Победителям положено.','Передышка? Тогда передохни со мной.','Проверь ворота, проверь пушки. Потом проверь, как я.','Следующих будет больше. Поклонники, что с них взять.','Опять на стену? Сейчас, найду туфли поудобнее.','Пока тихо, скажи мне что-нибудь нежное. Или грозное, я не капризна.'],
 // the siege
 out:['Кто посмел помешать нашему вечеру?','Я только возьму одну вещицу, любовь моя.','Прикрою тебя со стены. Не спорь с женой.','Гости? А я уже одета. Удачно.'],
 siege:['Без приглашения? Как невежливо.','Слева чисто, справа шумно. Как на балу.','Не лезь под удар! У меня на тебя планы.','Господа, запись на приём закрыта!','Не толпитесь, мальчики. Патронов хватит всем.','Целься в больших, милый. Мелких я очарую сама.','Веди счёт. Проигравший целует победителя.'],
 roofwar:['Вместе под стрелами. Ты умеешь выбирать свидания.','Встань чуть ближе. Нет, не из-за врагов.','Ты бьёшь, я стреляю. Идеальный брак.','Не отвлекайся на меня. Ладно, один взгляд.'],
 kill:['Одна пуля, один поклонник.','Прости, милый. Он загораживал мне мужа.','Стой ровно, дружок. Вот так.','Не сватайтесь, я замужем!','Ах, какой ты был настойчивый.','Упал к моим ногам. Почти.','Разбила ещё одно сердце. Метко.'],
 load:['Минутку, господа. Дама перезаряжает.','Шесть комплиментов кончились. Сейчас будут ещё.','Не расходитесь. Я только начала.'],
 hide:['Ближе не подходи, милый. Платье новое.','Фу, как близко. Гости так не делают.','Ближе можно только мужу. Я ухожу.'],
 // the king is badly wounded
 hurt:['Не смей умирать. Я только привыкла быть королевой.','Ты ранен! Назад, ко мне. Это приказ.','Эй, эти шрамы я не заказывала!','Держись. Чёрное мне идёт, но вдовой не хочу.','Береги себя. Второго такого мне не найти.'],
 bye:['Уже уходишь? Я запомню и отомщу. Нежно.','Иди, мой герой. И оглянись, я смотрю.','Не задерживайся. Ждать я умею, но не люблю.','Беги, беги. Со спины ты тоже хорош.'],
 won:['Ты победил. Я и не сомневалась. Почти.','Целый? Дай посмотрю. Нет, ближе.','Мой победитель. Умойся и сразу ко мне.','За такую победу положена награда. Угадай какая.'],
 // he is in the body of his sister: no word of love
 her:['Береги себя в чужом теле, мой король. Доспехи я постерегу.','Возвращайся в доспехи. Мне непривычно говорить с тобой так.']};
export const QSAY=SAY;
function lips(){let el=null,till=0;const bag={},last={};return{
  get on(){return performance.now()/1000<till},
  say(k,gap=0){const n=performance.now()/1000;if(n<till||(last[k]||-99)+gap>n)return false;last[k]=n;if(!bag[k]||!bag[k].length)bag[k]=[...SAY[k]].sort(()=>random()-.5);const s=bag[k].pop();
    if(!el){el=document.createElement('div');el.id='queensay';el.style.cssText='position:fixed;left:0;top:0;max-width:min(320px,70vw);padding:9px 14px;border-radius:10px;border:1px solid rgba(208,160,64,.55);background:rgba(10,22,17,.84);color:#f4ead2;font:italic 16px/1.35 Georgia,serif;text-align:center;pointer-events:none;z-index:6;opacity:0;transition:opacity .35s;will-change:transform';document.body.appendChild(el)}el.textContent='';const nm=document.createElement('div');nm.textContent='Ольга';nm.style.cssText='font:600 12px/1.2 Georgia,serif;letter-spacing:.12em;color:#d8ac58;margin-bottom:3px';el.append(nm,s);till=n+max(3.2,1.6+s.length*.062);return true},
  // over her head, and never off the screen
  put(p,cam,seen){if(!el)return;const q=p.clone().project(cam),on=seen&&performance.now()/1000<till&&q.z<1;el.style.opacity=on?1:0;if(!on)return;const w=el.offsetWidth/2+8,h=el.offsetHeight+8,x=cl((q.x*.5+.5)*innerWidth,w,innerWidth-w),y=cl((.5-q.y*.5)*innerHeight,h+50,innerHeight*.62);el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`},
  off(){till=0;if(el)el.style.opacity=0}}}

// ===== her places in the castle: where she stands, where she looks, what she does there. chair: the seat by the fire of the war room (hall.js)
export const CHAIR=[10.15,-29.3,-1.95];const CH=[CHAIR[0]+sin(CHAIR[2])*.45,CHAIR[1]+cos(CHAIR[2])*.45];
const PLACES=[{id:'throne',x:-2.2,z:-12.35,ry:.16,do:['clasp','rest','heart','clasp'],T:[22,40],say:'hall',w:3},{id:'fire',x:6.5,z:-29.35,ry:PI,do:['warm','clasp'],T:[14,24],say:'fire',w:1.6},{id:'seat',x:CH[0],z:CH[1],ry:CHAIR[2],do:['readsit','seat','readsit'],T:[25,45],say:'reading',seat:1,w:1.6},
 {id:'window',x:-10.6,z:-45.1,ry:PI,do:['clasp','lock','heart'],T:[16,30],say:'window',w:1.6},{id:'balcony',x:-1.95,z:-38.2,ry:PI/2,do:['rest','clasp'],T:[12,22],say:'window',w:1.2},{id:'books',x:-12.2,z:-35.2,ry:-PI/2,do:['read','take','read'],T:[14,24],say:'books',w:1.2},{id:'map',x:3.8,z:-25.2,ry:PI/2,do:['point','rest','point'],T:[12,20],say:'map',w:1.2},{id:'hall',x:1.2,z:2.5,ry:PI,do:['clasp','lock'],T:[8,16],say:'hall',w:1.2},{id:'stele',x:6.6,z:6.2,ry:PI/2,do:['heart','clasp'],T:[9,16],say:'hall',w:.8},
 {id:'gold',x:-4.6,z:-4.4,ry:-PI/2,do:['point','rest'],T:[9,16],say:'gold',w:.8},{id:'arms',x:-15.6,z:2.9,ry:0,do:['take','rest','clasp'],T:[10,18],say:'arms',w:.9},
 // the royal chamber: she sleeps, reads by the hearth, sits before the mirror, looks through her dresses, waters the flowers
 {id:'bed',x:-25.4,z:-39.90,ry:PI,do:['lie'],T:[45,80],say:'wake',seat:1,lie:1,hi:.21,w:2.2},{id:'hearth',x:HEARTH[0]+sin(HEARTH[2])*.45,z:HEARTH[1]+cos(HEARTH[2])*.45,ry:HEARTH[2],do:['readsit','seat','readsit'],T:[28,48],say:'reading',seat:1,w:2},
 {id:'mirror',x:STOOL[0],z:STOOL[1]+.40,ry:0,do:['comb','seat','comb'],T:[20,34],say:'mirror',seat:1,w:1.5},{id:'dresses',x:-23.2,z:-33.0,ry:0,do:['take','rest','take'],T:[12,20],say:'dresses',w:1.1},{id:'flowers',x:-16.25,z:-32.95,ry:1.0,do:['take','heart'],T:[9,15],say:'flowers',w:1},{id:'stars',x:-16.7,z:-44.25,ry:PI,do:['clasp','lock','heart'],T:[14,24],say:'window',w:1}];
// ---- the way from hall to hall, over the floor the king walks on
function makeWays(room){const S=.4,X0=-28.4,Z0=-46,NX=106,NZ=156;let ok=null;const X=i=>X0+i*S,Zc=j=>Z0+j*S;
  const build=()=>{const st=room.stay;room.stay=null;ok=new Float32Array(NX*NZ).fill(NaN);const f=(x,z)=>room.free(x,z);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X(i),z=Zc(j);if(f(x,z)&&f(x+.18,z)&&f(x-.18,z)&&f(x,z+.18)&&f(x,z-.18))ok[j*NX+i]=room.floorY(x,z)}room.stay=st};
  const near=(x,z)=>{let b=-1,bd=9;const ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S);for(let j=max(0,cj-4);j<=min(NZ-1,cj+4);j++)for(let i=max(0,ci-4);i<=min(NX-1,ci+4);i++){const n=j*NX+i;if(ok[n]!==ok[n])continue;const d=hypot(X(i)-x,Zc(j)-z);if(d<bd){bd=d;b=n}}return b};
  const clear=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(d/.2));for(let i=1;i<n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n);if(!room.free(x+.14,z+.14)||!room.free(x-.14,z-.14)||!room.free(x,z))return false}return true};
  return(x0,z0,x1,z1)=>{if(!ok)build();const s=near(x0,z0),e=near(x1,z1);if(s<0||e<0)return null;const G=new Float32Array(NX*NZ).fill(1e9),from=new Int32Array(NX*NZ).fill(-1),done=new Uint8Array(NX*NZ),q=[[0,s]],ex=e%NX,ez=floor(e/NX);G[s]=0;
    while(q.length){let k=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[k][0])k=i;const n=q[k][1];q[k]=q[q.length-1];q.pop();if(done[n])continue;done[n]=1;if(n===e)break;const i=n%NX,j=floor(n/NX);for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=NX||b>=NZ)continue;const m=b*NX+a;if(done[m]||!(abs(ok[m]-ok[n])<.42))continue;if(di&&dj&&(ok[j*NX+a]!==ok[j*NX+a]||ok[b*NX+i]!==ok[b*NX+i]))continue;const c=G[n]+hypot(di,dj);if(c<G[m]){G[m]=c;from[m]=n;q.push([c+hypot(a-ex,b-ez),m])}}}
    if(from[e]<0&&e!==s)return null;const l=[];for(let n=e;n>=0;n=from[n])l.push([X(n%NX),Zc(floor(n/NX))]);l.reverse();l[0]=[x0,z0];l.push([x1,z1]);const o=[l[0]];let i=0;while(i<l.length-1){let j=min(l.length-1,i+14);while(j>i+1&&!clear(l[i],l[j]))j--;o.push(l[j]);i=j}return o.slice(1)}}

const GO=1.05,STEP=1.02,POSTX=5,DOOR=[0,6.5],SEE=34,SHY=5.5;
// X: S, hero, room, scene, cam, zombies, FX, sfx, chest(z), hit(z,n), power(), clear(a,b), on(): may she be here at all, war(): does she go out to shoot
export function makeConsort(X){const {S,hero,room,scene,cam,zombies}=X,L=LADY,{B}=L,O=makeBody(room.g,{scale:SC,kit:KIT,far:()=>[7,15],hung:()=>{O.write(M.pose(0,o));O.gown.step(0,0,null)}}),M=makeStand(O,{pose:POSE,st:ST,long:{lock:7,heart:7},hail:'curtsey',bag:['clasp','rest','clasp','heart','lock'],first:'clasp',shut:.92}),g=O.g,ways=makeWays(room),mouth=lips();
  const o={far:99,sit:false,look:null,own:false,walk:0,swing:[0,0],sway:0,dy:0,dz:0,step:i=>gait[i]},lk=[0,0],gait=[[0,0,0,0],[0,0,0,0]],gun=revolver(),v=V(),w=V();gun.g.visible=false;O.bones[B.swR].add(gun.g);
  // the grip lies across the closed hand, the barrel looks where the fingers of the arm point
  {const e=L.SIDE[1],D=e.D,up=V(0,0,1);gun.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(up,D).normalize(),up,D.clone().normalize()))}
  O.fin[0]=O.fin[1]=.78;O.hang();
  let mode='home',place=null,path=null,ry=0,T=0,sp=0,ph=0,seat=0,want=0,seen=false,was=false,met=0,chat=8,bore=20,gave=0,left=0,shots=6,cd=1,load=0,foe=null,pit=0,kick=0,back=0,hidden=0,kills=0,wonT=0,bySit=false,lay=0,doze=0,side=1,idle=0,stroll=false,upT=0,downT=0,words=20,readT=0,act=8;const qA=new THREE.Quaternion(),qB=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0))),UP=V(0,1,0),bk=book();O.g.add(bk);
  const p=V();p.set(-2.2,1.3,-12.35);place=PLACES[0];T=20;ry=place.ry;g.rotation.y=ry;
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
    o.sway=.52*sin(2*PI*(ph-.05));o.swing[0]=-.085*cos(2*PI*ph);o.swing[1]=.02*cos(2*PI*ph);const sit=place&&place.seat&&!path&&mode==='home',st=sit&&(T>1.4||lay>.01)?1:0;seat+=cl(st-seat,-dt*.85,dt*.85);const down=sit&&place.lie&&T>3.4&&(seat>.98||lay>0)?1:0;lay+=cl(down-lay,-dt*.55,dt*.5);const la=sm(lay),se=sm(seat)*(1-la),hi=place&&place.hi||0,cu=M.name==='curtsey'?1:0;back+=(cu-back)*(1-exp(-dt*3.2));o.dy=(-.355+hi)*se-.012*back-.008*o.walk*(1-cos(4*PI*ph));o.dz=-.40*se;
    g.position.copy(p);g.rotation.set(0,ry,0);if(la>0){g.quaternion.slerp(qB,la);g.position.set(mix(p.x,-24.98,la),mix(p.y,REST.y+.115,la)+.10*sin(PI*la),mix(p.z,REST.lie[1],la))}const h=hero.position;doze+=((lay>=1&&nearKing()>4.5?1:0)-doze)*(1-exp(-dt*(doze>.5?2.5:.6)));o.sleep=doze>.02?doze:0;o.look=null;if(foe){w.copy(X.chest(foe));}else if(S.room===(mode!=='wall')){w.set(h.x,h.y+(S.sit?1.35:1.75)*1.05,h.z)}else w.set(0,-99,0);
    const dx=w.x-p.x,dz=w.z-p.z,l=hypot(dx,dz);if(w.y>-50&&(foe||l<9)&&l>.3&&la<.2&&!(M.name==='read'||M.name==='readsit'&&l>3)){const a=wr(atan2(dx,dz)-ry);if(abs(a)<1.7){lk[0]=cl(a,-1.25,1.25);lk[1]=cl(atan2(p.y+1.62*SC-w.y,l),-.4,.6);o.look=lk}}o.far=99;
    O.lod();M.mind(dt,o);const arm=POSE.aim[1];{const a=pit-kick*.45,c=cos(a),s=sin(a);arm[1]=.185-.455*s;arm[2]=.455*c;arm[4]=c;arm[5]=s;arm[7]=-s;arm[8]=c}kick=max(0,kick-dt*5);
    let b=0;for(let r=min(dt,.1);r>1e-5;r-=1/60)b=M.pose(min(r,1/60),o);const G=gun.g.visible;const rd=(M.name==='read'||M.name==='readsit')&&la<.01;O.fin[0]+=((rd?.45:.78)-O.fin[0])*min(1,dt*9);O.fin[1]+=((G?0:rd?.45:M.name==='warm'||M.name==='give'||M.name==='point'||M.name==='take'?1:.78)-O.fin[1])*min(1,dt*9);O.write(b);readT+=((rd&&!path?1:0)-readT)*min(1,dt*3);bk.visible=readT>.5;if(bk.visible){bk.position.copy(O.P[B.haL]).add(O.P[B.haR]).multiplyScalar(.5);bk.position.add(v.set(0,.045,.085));bk.rotation.set(.62,0,0)}const c=cos(ry),s=sin(ry),fy=floor;O.gown.step(dt,se,abs(fy(p.x+.7,p.z)-p.y)+abs(fy(p.x-.7,p.z)-p.y)+abs(fy(p.x,p.z+.7)-p.y)+abs(fy(p.x,p.z-.7)-p.y)<99?null:(x,z)=>(fy(p.x+(x*c+z*s)*SC,p.z+(z*c-x*s)*SC)-p.y)/SC)}
  // ---- in the castle
  const nearKing=()=>{const h=hero.position;return S.room&&abs(h.y-p.y)<1.4?hypot(h.x-p.x,h.z-p.z):99};
  // the words of a meeting are those of the hall they meet in; between the waves she thinks of the next one
  const where=()=>{const z=room.zone(p.x,p.z);return z==='bed'?'bed':S.wave>0&&!S.active&&random()<.3?'lull':z==='hall'&&random()<.55?'hall':'meet'};
  const speak=(k,gap)=>mouth.say(S.she?'her':k,S.she?90:gap);
  function home(dt){want=0;const d=nearKing();
    if(path)along(dt,room.floorY);else{T-=dt;const q=place;const a=q&&q.ry!==null?q.ry:d<9?atan2(hero.position.x-p.x,hero.position.z-p.z):ry;if(lay<=0)turn(dt,seat>.02||d>3||q&&q.seat?a:a+cl(wr(atan2(hero.position.x-p.x,hero.position.z-p.z)-a),-.9,.9),2.6);if(T<=0&&seat<=.01&&lay<=0)choose()}
    if(path){if(M.name!=='walk'&&M.name!=='curtsey')hold('walk',99)}else if(gave>0){const g0=gave;gave-=dt;if(g0>1.1&&gave<=1.1)hold('give',1.3)}else if(M.name==='walk')hold(pick(place?place.do:['clasp']),rnd(7,12));else if(place&&place.seat){if(lay>0||place.lie&&seat>.98)hold('lie',99);else if(!place.do.includes(M.name)||M.name==='lie')hold(place.lie?'seat':pick(place.do),rnd(9,16));else if((act-=dt)<0){act=rnd(9,16);const n=pick(place.do);if(n!=='lie')hold(n,99)}}else if(place&&(act-=dt)<0){act=rnd(6,11);hold(pick(place.do),act+1)}
    if(!seen){met=max(0,met-dt);return}
    // ---- the king is here
    if(d<6.5&&met<=0){met=75;if(!path&&seat<.02)M.do('greet');if(lay>.9){speak('wake',20);T=min(T,14)}else speak(where(),20);chat=rnd(9,14)}
    else if(d<6.5)met=max(met,28);else met=max(0,met-dt);
    if(S.sit&&!bySit){bySit=true;if(d<9)speak('throne',60);if(!path&&place&&place.id!=='throne'&&random()<.7)T=min(T,2)}else if(!S.sit)bySit=false;
    if(X.low()&&d<8)speak('hurt',60);
    if(wonT>0&&d<8){wonT=0;speak('won',30)}
    if(d<3.4&&!S.tableV){left=2;if((chat-=dt)<=0&&!mouth.on){chat=rnd(13,22);const r=random();if(!S.she&&!path&&seat<.02&&r<.3){gave=2;hold('kiss',.95);speak('kiss',20)}else{if(!path&&seat<.02&&random()<.4)hold(pick(['lock','heart']),6);const k=place&&place.say&&!path&&(r<.55||lay>.5)?place.say:random()<.4?where():'near';speak(k==='meet'?'near':k,12)}}}
    else if(left>0&&d>4.5&&d<12){left=0;if(random()<.6)speak('bye',45)}}
  // ---- on the wall
  const floorOut=()=>CASTLE.Y,far=z=>hypot(z.g.position.x-p.x,z.g.position.z-p.z);
  const post=()=>[side*POSTX,8.2],wayOut=()=>[[side*.6,7.5],[side*(POSTX-.6),7.9],post()],wayIn=()=>[[side*(POSTX-.6),7.9],[side*.6,7.5],[...DOOR]];
  // walk: she only comes out to the king who stands on the roof
  function toWall(walk=false){mode='wall';stroll=walk;hidden=0;foe=null;seat=lay=doze=0;shots=6;load=0;cd=1.6;idle=0;downT=0;words=rnd(14,24);side=walk?hero.position.x<0?-1:1:random()<.5?-1:1;p.set(DOOR[0],CASTLE.Y,DOOR[1]);ry=0;path=wayOut();M.do('walk',99);O.gown&&O.gown.reset();if(!walk)speak('out',20)}
  function toHome(){mode='home';stroll=false;foe=null;gun.g.visible=false;hidden=0;pit=0;seat=lay=0;const q=PLACES.find(q=>q.id==='balcony');p.set(q.x,4.8,q.z);ry=-PI/2;place=q;path=null;T=1.2;met=0;upT=-20;M.do('clasp',4);O.gown&&O.gown.reset()}
  function wall(dt){want=0;let near=99,b=null,bd=SEE;for(const z of zombies){if(z.dead||z.hide||z.born<1||!z.g.visible)continue;const d=far(z);if(z.g.position.y+(z.alt||0)>CASTLE.Y-2.5||d<SHY)near=min(near,hypot(d,max(0,CASTLE.Y-z.g.position.y-(z.alt||0)-1)));if(d<bd+(z===foe?3:0)&&X.clear(p,z)){bd=d;b=z}}
    const war=S.active||zombies.length>0,h=hero.position,kd=X.up()?hypot(h.x-p.x,h.z-p.z):99;if(war)stroll=false;else if(stroll){downT=X.up()?0:downT+dt;if(downT>7)stroll=false}const run=!war&&!stroll;
    if(hidden){hidden-=dt;if(near<SHY+1.5)hidden=max(hidden,2);if(run){toHome();return}if(hidden<=0){hidden=0;g.visible=true;path=wayOut();p.set(DOOR[0],CASTLE.Y,DOOR[1]);O.gown.reset()}else return}
    // whoever comes near is left to the others
    if((near<SHY||run)&&!(path&&path.gone)){if(near<SHY&&!run&&!S.room)speak('hide',30);path=wayIn();if(hypot(p.x-DOOR[0],p.z-DOOR[1])<2)path.splice(0,2);path.gone=true;foe=null}
    if(path){const gone=path.gone;along(dt,floorOut);if(path&&gone)path.gone=true;if(!path&&gone){if(run){toHome();return}hidden=6;g.visible=false;return}if(M.name!=='walk')hold('walk',99);gun.g.visible=false;return}
    if(war&&!S.room&&X.low()&&kd<99)speak('hurt',45);
    // words of the siege, and of a quiet hour on the roof
    if(!S.room&&(words-=dt)<=0){words=rnd(20,36);if(war)speak(kd<8&&random()<.6?'roofwar':'siege',14);else if(kd<9){const r=random();if(!S.she&&r<.2){gave=2;hold('kiss',.95);speak('kiss',20)}else speak(S.wave>0&&r<.5?'lull':'roof',12)}}
    if(load>0&&(load-=dt)<=0)shots=6;foe=b;gun.g.visible=!!b||load>0;cd-=dt;
    if(!b){if(gave>0){const g0=gave;gave-=dt;if(g0>1.1&&gave<=1.1)hold('give',1.3)}else if(M.name==='aim'||M.name==='low'||M.name==='walk')hold(pick(['clasp','rest']),8);turn(dt,stroll&&kd<6?atan2(h.x-p.x,h.z-p.z):.25*side,2);
      // nobody on this side for a while: she looks from the other corner
      if(war&&(idle+=dt)>14){idle=0;const a=side;side=-side;path=[[a*(POSTX-.6),7.9],[0,7.7],[side*(POSTX-.6),7.9],post()]}return}
    idle=0;gave=0;X.chest(b).sub(v.set(p.x,p.y+1.40*SC,p.z));const c=X.chest(b),dx=c.x-p.x,dz=c.z-p.z,e=turn(dt,atan2(dx,dz)-.02,6);pit+=(cl(atan2(p.y+1.40*SC-c.y,hypot(dx,dz)),-.6,1.1)-pit)*min(1,dt*9);
    if(load>0){hold('low',99);return}hold('aim',99);
    if(cd<=0&&e<.12){cd=rnd(1.0,1.45);kick=1;gun.dr.rotation.y+=PI/3;const n=X.power()*(random()<.18?2:1);if(!S.room){g.updateWorldMatrix(true,true);const m=gun.g.localToWorld(gun.tip.clone()),t=c.clone();X.shot(m,t)}X.hit(b,n);if(b.dead&&!S.room&&++kills%4===1)speak('kill',26);if(--shots<=0){load=2.6;if(!S.room&&random()<.5)speak('load',50)}}}
  let live=false;
  return{g,O,M,places:PLACES,get mode(){return mode},get place(){return place&&place.id},get path(){return path},get foe(){return foe},get seat(){return seat},get lay(){return lay},get at(){return p},mouth,say:speak,ways,
    get ready(){return O.ready},goto:id=>{const q=PLACES.find(q=>q.id===id);if(q){goto(q)}},put(x,z,a=0,y){p.set(x,y??room.floorY(x,z),z);ry=a;path=null;O.gown.reset()},come,
    reset(){mode='home';foe=null;path=null;live=false;hidden=seat=sp=pit=lay=doze=0;stroll=false;upT=0;gun.g.visible=false;place=PLACES[0];p.set(place.x,1.3,place.z);ry=place.ry;T=rnd(14,24);met=0;wonT=0;room.stay=null;if(g.parent!==room.g)room.g.add(g);O.off=true;mouth.off()},
    // every frame, in the castle and outside
    step(dt){const on=X.on();if(!on||!O.meshes.length){if(live){this.reset()}O.off=true;room.stay=null;return}live=true;dt=min(dt,.1);
      if(mode==='home'&&X.war()&&(!seen||!S.room)&&zombies.length){toWall()}
      // the king has gone up on the roof in a quiet hour: a little later she comes to him
      if(mode==='home'&&!S.active&&!zombies.length&&!S.room&&!X.net()){upT=X.up()?upT+dt:min(upT,0);if(upT>6){upT=0;toWall(true)}}const out=mode==='wall',par=out?scene:room.g;if(g.parent!==par)par.add(g);const act=S.active;if(was&&!act)wonT=60;was=act;wonT=max(0,wonT-dt);
      // the war begins while they are together: she goes at once, by the door of the balcony
      if(mode==='home'&&seen&&X.war()&&zombies.length&&place&&place.id!=='go'){const l=seat<.02&&lay<=0?ways(p.x,p.z,-1.95,-38.2):null;if(l){speak('out',20);place={...PLACES.find(q=>q.id==='balcony'),id:'go'};path=l;T=.1}else T=min(T,1)}if(mode==='home'&&place&&place.id==='go'&&!path){toWall()}
      if(mode==='wall')wall(dt);else home(dt);const wl=mode==='wall';if((g.parent===scene)!==wl){(wl?scene:room.g).add(g)}
      const vis=wl?!S.room&&!hidden:!!S.room&&room.shows(room.zone(p.x,p.z));O.off=!vis;if(vis&&!seen){sp=0;O.gown.reset()}seen=vis;if(vis)body(dt,wl?floorOut:room.floorY);else{sp=want;seat=place&&place.seat&&!path&&!wl&&T>1.4?1:0;lay=seat&&place.lie&&T>3.4?1:0}
      // the king does not walk through her; one who already stands too close may step away
      const h=hero.position;room.stay=vis&&!wl&&lay<=0&&hypot(h.x-p.x,h.z-p.z)>.62?[p.x,p.z]:null},
    // the words over her head, after the camera has moved
    draw(){mouth.put(v.set(p.x,p.y+2.12*SC-.42*sm(seat),p.z),cam,seen&&!O.off)}}}
